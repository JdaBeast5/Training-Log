'use strict';
// v3.704 (BL-88, owner choice 1 (a), 2026-11-30): your own program runs as
// written. A custom program takes goal volume, block sets, the ±1 set and the
// scheduled deload only when its blocks field is true (BL-89's switch). The
// manual deload still wins; double progression stays on. Programs made before
// v3.704 keep what they had: schema v10 writes blocks:true on each of them,
// once, and a program made from v3.704 on carries blocks:false.
//
// Real: volumeModifiersApply, customRunsAsWritten, applyGoalVolume,
// applyAccumulation, applyMuscleSetAdjust, getMesocycleWeek, isDeloadWeek,
// mesocyclePhaseTag, makeCustomProgram, runMigrations (with
// read/writeCustomPrograms) and the double-progression pipeline
// (buildPastSessions, analyzeProgressionSignal, computeSuggestedSet), over
// the real programs, exerciseInfo and EXERCISE_MUSCLES.
//
// Sabotage: put `|| isCustomProgramKey(program)` back in volumeModifiersApply
// and criteria 1-3 fail; drop the customRunsAsWritten line from isDeloadWeek
// and criterion 4 fails.
const vm = require('vm');
const { readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-custom-program-as-written.js');

const MOD = [
  ...['exerciseInfo', 'programs', 'CUSTOM_PROGRAM_PREFIX', 'DELOAD_CYCLE_WEEKS', 'ACCUMULATION_ADDS', 'COMPOUND_CATEGORIES',
    'VOLUME_MODIFIER_PROGRAMS', 'EXERCISE_MUSCLES', 'LEDGER_MUSCLES', 'WARMUP_ELIGIBLE_CATEGORIES'].map(c => extractConst(src, c)),
  ...['isCustomProgramKey', 'volumeModifiersApply', 'customRunsAsWritten', 'parseSetCount', 'hasNumericSetPrefix', 'replaceSetCount',
    'goalVolumeAdjustment', 'getRepRangeTier', 'applyGoalVolume', 'cycleWeekOf', 'applyAccumulation', 'applyMuscleSetAdjust',
    'mesocyclePhaseTag'].map(f => extractFunction(src, f)),
  // custom:x is a program made from v3.704 on (blocks:false); custom:old one made before, migrated (blocks:true);
  // custom:bare one with no field at all (never in storage after v10; it still reads as off).
  `programs['custom:x'] = {label: 'Mine', custom: true, blocks: false, days: {}};
   programs['custom:old'] = {label: 'Older', custom: true, blocks: true, days: {}};
   programs['custom:bare'] = {label: 'Bare', custom: true, days: {}};`,
];
const mod = body => runSandbox(MOD, body)[0];
const EXS = [{name: 'Bench Press', sets: '3×8-12'}, {name: 'Squat', sets: '5×8'}, {name: 'Romanian Deadlift', sets: '3×8'}, {name: 'DB Curl', sets: '3×12'}];
const outputs = key => mod(`
  const exs = ${JSON.stringify(EXS)};
  __capture.push({
    gain: applyGoalVolume(exs, 'gain', ${JSON.stringify(key)}).map(e => e.sets),
    perf: applyGoalVolume(exs, 'performance', ${JSON.stringify(key)}).map(e => e.sets),
    acc: applyAccumulation(exs, 3, ${JSON.stringify(key)}).map(e => e.sets),
    adj: applyMuscleSetAdjust(exs, {chest: 1, quads: 1}, ${JSON.stringify(key)}, {}).map(e => e.sets),
  });`);
const WRITTEN = EXS.map(e => e.sets);

test('criteria 1-3: on a program made from v3.704 on, goal volume, block sets and the ±1 set leave the sets as written', (assert)=>{
  const strength = outputs('strength');
  assert.notDeepStrictEqual(strength.gain, WRITTEN, 'anchor: Strength & Size takes goal sets on this input');
  assert.notDeepStrictEqual(strength.acc, WRITTEN, 'anchor: and block sets in week 3');
  assert.notDeepStrictEqual(strength.adj, WRITTEN, 'anchor: and the ±1 set');
  for(const key of ['custom:x', 'custom:bare']){
    const r = outputs(key);
    assert.deepStrictEqual(r.gain, WRITTEN, `${key}: gain`);
    assert.deepStrictEqual(r.perf, WRITTEN, `${key}: performance`);
    assert.deepStrictEqual(r.acc, WRITTEN, `${key}: accumulation`);
    assert.deepStrictEqual(r.adj, WRITTEN, `${key}: muscle ±1`);
  }
});

test('criterion 6: with blocks on (a program from before v3.704), every modifier gives what Strength & Size gives', (assert)=>{
  assert.deepStrictEqual(outputs('custom:old'), outputs('strength'));
});

test('criterion 7: the phase tag names no week without a block; a manual deload says "Deload", not "of 5"', (assert)=>{
  const r = mod(`__capture.push([mesocyclePhaseTag(3, false, 'custom:x'), mesocyclePhaseTag(5, true, 'custom:x'),
    mesocyclePhaseTag(3, false, 'custom:old'), mesocyclePhaseTag(3, false, 'medical')]);`);
  assert.strictEqual(r[0].text, '');
  assert.match(r[1].text, /Deload/);
  assert.doesNotMatch(r[1].text, /of 5/);
  assert.strictEqual(r[2].text, 'Week 3 of 5 · Accumulation', 'blocks on: as before');
  assert.strictEqual(r[3].text, 'Week 3 of 5', 'a built-in program outside the allowlist: as before');
});

// ---- The scheduled deload -------------------------------------------------
function dayKey(daysAgo){
  const d = new Date(); d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
async function deloadFor(program, manual){
  // Started 28 days ago, two sessions in each of the four completed weeks: week 5.
  const store = {'program-cycle-start': dayKey(28), 'activity-dates': JSON.stringify([27, 25, 20, 18, 13, 11, 6, 4].map(dayKey))};
  const { window } = runJsdom('', `
    var manualDeloadEnabled = ${manual};
    var activeProgram = ${JSON.stringify(program)};
    const __s = ${JSON.stringify(store)};
    window.storage = { get: async k => { if(k in __s) return {value: __s[k]}; throw new Error('no key'); } };
    function getTodayKey(){ return ${JSON.stringify(dayKey(0))}; }
  `, [...MOD, (extractFunction(src, 'parseDateKey') + '\n' + extractFunction(src, 'daysBetween') + '\n' + extractFunction(src, 'getMesocycleWeek')) /* v3.860 ENG-6: daysBetween */, extractFunction(src, 'isDeloadWeek'),
    'window.__w = getMesocycleWeek; window.__d = isDeloadWeek;']);
  return { week: await window.__w(), deload: await window.__d() };
}

test('criterion 4: in week 5 of the counter, no scheduled deload on a program run as written; Strength & Size and blocks-on still deload', async (assert)=>{
  const s = await deloadFor('strength', false);
  assert.strictEqual(s.week, 5, 'anchor: the counter says week 5');
  assert.strictEqual(s.deload, true);
  assert.strictEqual((await deloadFor('custom:x', false)).deload, false);
  assert.strictEqual((await deloadFor('custom:bare', false)).deload, false);
  assert.strictEqual((await deloadFor('custom:old', false)).deload, true, 'criterion 6: blocks on, as Strength & Size');
});

test('criterion 5: the manual deload still wins on a program run as written', async (assert)=>{
  assert.strictEqual((await deloadFor('custom:x', true)).deload, true);
});

// ---- Double progression stays on -----------------------------------------
const DP_FNS = ['isMissedSet', 'topSetOf', 'sessionTopOf', 'buildPastSessions', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay',
  'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'analyzeProgressionSignal',
  'computeSuggestedSet', 'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise',
  'toDisplayWeight', 'trimUnitNum', 'fmtWeight', 'smallestLoadStep', 'capClinicalRpeLoad', 'estimated1RM', 'rpeAdjustedE1RM', 'recentBestE1RM'];
const DP_CONSTS = ['RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS',
  'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS'];
test('criterion 8: on a program run as written, two sessions at the top of the range still earn the increase and a heavier next set', (assert)=>{
  const chunks = ["var loadSuggestionMode = 'progression'; var weightUnit = 'lb'; var selectedLogDate = '2026-11-30';",
    ...MOD, ...DP_CONSTS.map(c => extractConst(src, c)), ...DP_FNS.map(f => extractFunction(src, f))];
  const rowFor = program => runSandbox(chunks, `
    const log = [{date: '2026-11-24', sets: [{weight: 135, reps: 12}, {weight: 135, reps: 12}, {weight: 135, reps: 12}]},
                 {date: '2026-11-27', sets: [{weight: 135, reps: 12}, {weight: 135, reps: 12}, {weight: 135, reps: 12}]}];
    const ex = {name: 'Bench Press', sets: '3×8-12'};
    const past = buildPastSessions(log);
    const prior = log[1];
    const signal = analyzeProgressionSignal(past, ex, 'push', ${JSON.stringify(program)});
    const sug = computeSuggestedSet(prior.sets[0], signal, false, 'push', ex, sessionTopOf(prior),
      {e1rm: recentBestE1RM(past), week: 2, program: ${JSON.stringify(program)}, category: 'push'}, prior);
    __capture.push({signal: signal && signal.type, weight: sug && sug.weight});`)[0];
  const mine = rowFor('custom:x');
  assert.strictEqual(mine.signal, 'increase');
  assert.ok(mine.weight > 135, `a heavier next set (${mine.weight})`);
  assert.deepStrictEqual(mine, rowFor('strength'), 'the same as on Strength & Size');
});

// ---- Owner choice 1 (a): existing programs keep their blocks -------------
test('a program made now carries blocks:false', (assert)=>{
  const r = runSandbox([extractConst(src, 'CUSTOM_PROGRAM_MAX_DAYS'), extractConst(src, 'CUSTOM_PLATES'), extractFunction(src, 'makeCustomProgram')],
    `__capture.push(makeCustomProgram('My split', 4));`)[0];
  assert.strictEqual(r.blocks, false);
  assert.strictEqual(Object.keys(r.days).length, 4);
});

async function migrate(store){
  const ctx = vm.createContext({ __store: store, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false;
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${extractConst(src, 'SCHEMA_VERSION')}
    ${extractConst(src, 'CUSTOM_PROGRAM_KEY')}
    ${extractFunction(src, 'readCustomPrograms')}
    ${extractFunction(src, 'writeCustomPrograms')}
    ${extractFunction(src, 'runMigrations')}
    ${extractFunction(src, 'heldSchemaStamp')} // 2026-11-30 (v3.710, BL-37)
    await runMigrations(); })()`, ctx);
  return store;
}

test('migration (v10): every program made before v3.704 gets blocks:true, once; one made after keeps blocks:false; a re-run changes nothing', async (assert)=>{
  const day = {label: 'Day 1', sub: 'Your session', exercises: []};
  const store = {
    'meta:schemaVersion': '9',
    'custom-programs': JSON.stringify({
      'custom:a': {label: 'Push pull', custom: true, days: {d1: day}},
      'custom:b': {label: 'Upper lower', custom: true, days: {d1: day, d2: day}},
    }),
  };
  await migrate(store);
  let map = JSON.parse(store['custom-programs']);
  assert.strictEqual(map['custom:a'].blocks, true);
  assert.strictEqual(map['custom:b'].blocks, true);
  assert.deepStrictEqual(map['custom:b'].days, {d1: day, d2: day}, 'nothing else in the program changes');
  assert.strictEqual(store['meta:schemaVersion'], '10');
  // Made after the update (blocks:false); then a re-run, as when the stamp is held back.
  map['custom:c'] = {label: 'New one', custom: true, blocks: false, days: {d1: day}};
  store['custom-programs'] = JSON.stringify(map);
  store['meta:schemaVersion'] = '9';
  const before = store['custom-programs'];
  await migrate(store);
  assert.strictEqual(store['custom-programs'], before, 'a re-run is a no-op');
  assert.strictEqual(JSON.parse(store['custom-programs'])['custom:c'].blocks, false);
});

test('migration (v10): no custom programs stored, nothing written', async (assert)=>{
  const store = await migrate({'meta:schemaVersion': '9'});
  assert.deepStrictEqual(Object.keys(store).sort(), ['meta:schemaVersion']);
});

run();
