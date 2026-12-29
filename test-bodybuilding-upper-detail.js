'use strict';
// v3.711 (BL-38, audit H-4): base Bodybuilding Day 6 becomes "Upper Detail";
// Day 4 gains a second Lateral Raise and Day 5 a Seated Leg Curl; Incline DB
// Curl joins the library. Schema v13 runs BL-37's relocation (shared as
// relocateStampedEntries) over the base d4-d6 keys. Unstamped entries on Day
// 6's changed slots belong to their old exercise at read time
// (legacySlotOwners, LEGACY_SLOT_NAMES in the spec): nothing stored changes.
//
// Real: programs, PROGRAM_DAY_COUNT_VARIANTS, EXERCISE_MUSCLES, parseSetCount,
// buildDetailsHtml; runMigrations, heldSchemaStamp, finishUpperDetailMove,
// relocateStampedEntries over a fixture store; getExLog (markLegacyOwners),
// entriesForExercise, buildPastSessions, analyzeProgressionSignal,
// computeSuggestedSet and buildProgressBadge for criterion 6.
//
// Sabotage: drop legacySlotOwners' 'ex:bodybuilding:d6:0' and criterion 6 fails.
const vm = require('vm');
const crypto = require('crypto');
const { exKeyChunks, readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

// v3.947 (BL-185, BL-191), v3.953 (BL-198): the snapshots predate the appended Bodybuilding and Strength rows (6/7-day and 4-day); those rows are taken out here so the
// snapshot still guards everything else (BL-185's own test covers them).
const src = readIndexSource().replace(/\n\s*\{name:'[^']+', sets:'[^']+', keyByName:true\}, \/\/ v3\.9(?:47|53) \(BL-1(?:85|91|98)[^\n]*/g, '').replace('most muscles twice a week, with different exercises', 'every muscle twice a week, with different exercises');
const { test, run } = makeRunner('test-bodybuilding-upper-detail.js');
const DATA = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MUSCLES'].map(c => extractConst(src, c));
const data = body => runSandbox([...DATA, extractFunction(src, 'parseSetCount')], body)[0];
const day = d => data(`__capture.push(programs.bodybuilding.days.${d});`);

test('criterion 1: Day 6 is Upper Detail; Days 4 and 5 gain one exercise each at the end', (assert)=>{
  const d6 = day('d6');
  assert.strictEqual(d6.sub, 'Upper Detail'); assert.strictEqual(d6.duration, '~65 min');
  assert.deepStrictEqual([d6.label, d6.plate, d6.plateNum], ['Day 6', 'p-off', '5']);
  assert.deepStrictEqual(d6.exercises.map(e => [e.name, e.sets, !!e.noWeight]), [['Incline DB Press', '3×8-12', false], ['Lat Pulldown', '3×10-12', false],
    ['Lateral Raise', '4×12-20', false], ['Overhead Triceps Extension', '3×10-12', false], ['Incline DB Curl', '3×10-12', false],
    ['Standing Calf Raise', '3×10-15', false], ['Incline Walk', '20 min', true]]);
  const d4 = day('d4'), d5 = day('d5');
  assert.deepStrictEqual(d4.exercises.map(e => [e.name, e.sets]), [['Overhead Press', '4×8-10'], ['Lateral Raise', '4×12-15'], ['Rear Delt Fly', '3×12-15'],
    ['Cable Crunch', '3×15'], ['Hanging Leg Raise', '3×12'], ['Lateral Raise', '2×15-20']]);
  assert.strictEqual(d4.duration, '~55 min');
  assert.deepStrictEqual(d5.exercises.map(e => [e.name, e.sets]), [['Squat', '4×8-10'], ['Romanian Deadlift', '3×10-12'], ['Leg Press', '3×12-15'],
    ['Leg Extension', '3×12-15'], ['Leg Curl', '3×12-15'], ['Calf Raise', '4×15'], ['Seated Leg Curl', '3×10-12']]);
  assert.strictEqual(d5.duration, '~65 min');
});

test('criterion 1: Days 1-3 and 7, and every Bodybuilding day-count variant, are unchanged (v3.710 snapshot)', (assert)=>{
  const r = data(`const d = programs.bodybuilding.days; __capture.push({d1: d.d1, d2: d.d2, d3: d.d3, d7: d.d7, variants: PROGRAM_DAY_COUNT_VARIANTS.bodybuilding});`);
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(r)).digest('hex'), '643c37f8cbe43e265991b124400b20bd2c4ff6c6eac33377d14119cdec61dbb3');
});

test('criterion 2: the base week trains the upper body twice; quads and hamstrings once (Day 5)', (assert)=>{
  const l = data(`const out = {};
    for(const [d, dy] of Object.entries(programs.bodybuilding.days)) if(!dy.rest) for(const ex of dy.exercises){
      const m = EXERCISE_MUSCLES[ex.name]; if(!m) continue;
      for(const mu of m.p){ out[mu] = out[mu] || {sets: 0, days: []}; out[mu].sets += parseSetCount(ex.sets) || 0; if(!out[mu].days.includes(d)) out[mu].days.push(d); }
    }
    __capture.push(out);`);
  const at = (mu, sets, days) => assert.ok(l[mu] && l[mu].sets >= sets && l[mu].days.length >= days, `${mu}: ${JSON.stringify(l[mu])} needs ${sets}/${days}`);
  at('chest', 10, 2); at('lats', 7, 2); at('side delts', 10, 2); at('biceps', 9, 2); at('triceps', 9, 2); at('calves', 7, 2);
  assert.deepStrictEqual(l.quads.days, ['d5']);
  assert.deepStrictEqual(l.hamstrings.days, ['d5']);
});

test('criterion 3: the overview says what is true', (assert)=>{
  const ov = data(`__capture.push(programs.bodybuilding.overview);`);
  assert.match(ov, /twice a week/); assert.match(ov, /legs get one big session/); assert.match(ov, /upper-body detail day/);
  assert.doesNotMatch(ov, /Every muscle is trained at least twice a week/);
  assert.ok(ov.split(/\s+/).length <= 70, 'at most 70 words');
});

test('criterion 4: Incline DB Curl renders its 3 cues, with its icon, swaps and muscles', (assert)=>{
  const w = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(src, 'escapeHtml'), extractConst(src, 'exerciseInfo'), extractFunction(src, 'buildDetailsHtml')]).window;
  const host = w.document.getElementById('host');
  host.innerHTML = w.buildDetailsHtml({name: 'Incline DB Curl'});
  assert.strictEqual(host.querySelectorAll('.ex-cues li').length, 3);
  const [r] = runSandbox(['EXERCISE_MOVE', 'EXERCISE_SUBS', 'EXERCISE_MUSCLES', 'exerciseInfo'].map(c => extractConst(src, c)),
    `__capture.push({move: EXERCISE_MOVE['Incline DB Curl'], subs: EXERCISE_SUBS['Incline DB Curl'], mus: EXERCISE_MUSCLES['Incline DB Curl'], cat: exerciseInfo['Incline DB Curl'].category});`);
  assert.deepStrictEqual(r, {move: 'curl', subs: ['DB Curl', 'Cable Curl'], mus: {p: ['biceps'], s: []}, cat: 'arms'});
});

// ---- The v13 move -------------------------------------------------------------
const MIG_TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'EXERCISE_CANONICAL',
  'ACCUMULATION_ACCESSORY_POOL', 'BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'SCHEMA_VERSION', 'MIGRATION_BACKUP_V13_KEY', 'BODYBUILDING_OLD_LAYOUT_V13']
  .map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'relocateStampedEntries', 'finishUpperDetailMove', 'runMigrations']
  .map(f => extractFunction(src, f));
async function migrate(store, pending = ''){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false, upperDetailMovePending = false;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${MIG_TABLES.join('\n')}
    const DAYS_PER_WEEK_ORIGINAL = {bodybuilding: {days: programs.bodybuilding.days}};
    ${MIG_FNS.join('\n')}
    await runMigrations(); ${pending} await finishUpperDetailMove(); __out = upperDetailMovePending; })()`, ctx);
  return ctx.__out;
}
const E = (date, n, w) => n ? {date, n, sets: [{weight: w || 100, reps: 10, rpe: null}]} : {date, sets: [{weight: w || 100, reps: 10, rpe: null}]};
const J = (...e) => JSON.stringify(e);
const fixture = () => ({
  'meta:schemaVersion': '12',
  'ex:bodybuilding:d6:4': J(E('2026-11-15', 'Incline Walk', null)), // (a)
  'ex:bodybuilding:d6:1': J(E('2026-11-15', 'Romanian Deadlift', 185)), // (b)
  'ex:bodybuilding:d6:0': J(E('2026-10-01', null, 120), E('2026-11-15', 'Cable Row', 130)), // (c), and a stamped Cable Row: no slot holds it now
  'ex:bodybuilding:v4:d4:0': J(E('2026-11-16', 'Incline DB Press')), 'ex:bodybuilding:v3:d1:1': J(E('2026-11-17', 'Squat')), // (d)
  'exercise-sub:bodybuilding:d6:0': 'Seated Cable Row', 'exercise-sub:bodybuilding:d5:0': 'Front Squat',
});

test('criterion 5 (a-d): Incline Walk and Romanian Deadlift move to their slots; unstamped, Cable Row and variant keys stay; Day 6\'s changed swaps go', async (assert)=>{
  const s = fixture(), before = fixture();
  assert.strictEqual(await migrate(s), false);
  assert.strictEqual(s['meta:schemaVersion'], '13');
  assert.deepStrictEqual(JSON.parse(s['ex:bodybuilding:d6:6']).map(e => e.n), ['Incline Walk']);
  assert.strictEqual(s['ex:bodybuilding:d6:4'], undefined);
  assert.deepStrictEqual(JSON.parse(s['ex:bodybuilding:d5:1']).map(e => e.n), ['Romanian Deadlift']);
  assert.strictEqual(s['ex:bodybuilding:d6:0'], before['ex:bodybuilding:d6:0'], 'byte-identical');
  for(const k of ['ex:bodybuilding:v4:d4:0', 'ex:bodybuilding:v3:d1:1']) assert.strictEqual(s[k], before[k], k);
  assert.strictEqual(s['exercise-sub:bodybuilding:d6:0'], undefined);
  assert.strictEqual(s['exercise-sub:bodybuilding:d5:0'], 'Front Squat', 'Day 5 slot 0 is still Squat');
  assert.strictEqual(JSON.parse(s['migration-backup-v13'])['ex:bodybuilding:d6:1'], before['ex:bodybuilding:d6:1']);
});

test('criterion 5 (e): a second run leaves the store as it was; the move waits for v12', async (assert)=>{
  const s = fixture();
  await migrate(s);
  const once = JSON.stringify(s);
  s['meta:schemaVersion'] = '12';
  await migrate(s);
  assert.strictEqual(JSON.stringify(s), once);
  const w = fixture();
  assert.strictEqual(await migrate(w, 'lowVariantsMovePending = true;'), true);
  assert.strictEqual(w['ex:bodybuilding:d6:4'], fixture()['ex:bodybuilding:d6:4']);
});

// ---- Criterion 6: the read-time legacy rule ----------------------------------
const ROW_FNS = ['isMissedSet', 'topSetOf', 'sessionTopOf', 'buildPastSessions', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay',
  'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'analyzeProgressionSignal', 'computeSuggestedSet', 'buildProgressBadge',
  'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum', 'fmtWeight',
  'smallestLoadStep', 'capClinicalRpeLoad', 'estimated1RM', 'rpeAdjustedE1RM', 'recentBestE1RM', 'exerciseNameIndex', 'canonicalExerciseName',
  'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'legacyEntriesUnambiguous', 'normalizeExEntry', 'slugifyExerciseName', 'exKey', 'getExLog'];
const ROW_CONSTS = ['DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS',
  'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS', 'exerciseInfo', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS'];
async function row(store, slot, ex, category){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {get: async k => (k in __store ? {key: k, value: __store[k]} : null)}};
    var loadSuggestionMode = 'progression', weightUnit = 'lb', selectedLogDate = '2026-11-30', activeProgram = 'bodybuilding', daysPerWeekPref = null, equipmentProfile = null,
      activeYogaStyle = 'flow', activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null;
    ${ROW_CONSTS.map(c => extractConst(src, c)).join('\n')}
    ${exKeyChunks(src, {declare: false, consts: false}).join('\n')}
    ${ROW_FNS.map(f => extractFunction(src, f)).join('\n')}
    const ex = ${JSON.stringify(ex)};
    const raw = await getExLog('d6', ${JSON.stringify(slot.split(':')[1])} * 1, undefined);
    const log = entriesForExercise(raw, ex.name);
    const past = buildPastSessions(log);
    const prior = log[log.length - 1];
    const signal = log.length ? analyzeProgressionSignal(past, ex, ${JSON.stringify(category)}, 'bodybuilding') : null;
    const sug = prior ? computeSuggestedSet(prior.sets[0], signal, false, ${JSON.stringify(category)}, ex, sessionTopOf(prior), {e1rm: recentBestE1RM(past), week: 2, program: 'bodybuilding', category: ${JSON.stringify(category)}}, prior) : null;
    const badge = buildProgressBadge({ex, signal, inDeloadWeek: false, priorTop: prior ? sessionTopOf(prior) : null, topRep: parseTopRep(ex.sets), rpeCtx: null, sourceNote: '', prior});
    __out = {all: raw.length, own: log.length, signal: signal && signal.type, badge: badge.html, sug, saved: JSON.stringify(raw)}; })()`, ctx);
  return JSON.parse(JSON.stringify(ctx.__out));
}
const LEGACY = J({date: '2026-10-01', sets: [{weight: 120, reps: 12}, {weight: 120, reps: 12}, {weight: 120, reps: 12}]}, {date: '2026-10-08', sets: [{weight: 120, reps: 12}, {weight: 120, reps: 12}, {weight: 120, reps: 12}]});

test('criterion 6: an unstamped legacy log at d6 slot 0 (old Cable Row) gives the Incline DB Press row no badge and no ghost load; nothing stored changes', async (assert)=>{
  const s = {'ex:bodybuilding:d6:0': LEGACY};
  const r = await row(s, 'd6:0', {name: 'Incline DB Press', sets: '3×8-12'}, 'push');
  assert.strictEqual(r.all, 2, 'anchor: the log is there');
  assert.strictEqual(r.own, 0);
  assert.strictEqual(r.badge, '');
  assert.ok(r.sug == null || r.sug.weight == null, JSON.stringify(r.sug));
  assert.strictEqual(r.saved, LEGACY, 'serialising what was read adds nothing (the owner is not enumerable)');
  assert.strictEqual(s['ex:bodybuilding:d6:0'], LEGACY);
});

test('criterion 6: an unstamped entry at a former trailing slot (d6 slot 5) feeds nothing; a stamped Incline DB Press entry still does', async (assert)=>{
  const t = await row({'ex:bodybuilding:d6:5': LEGACY}, 'd6:5', {name: 'Standing Calf Raise', sets: '3×10-15'}, 'squat');
  assert.strictEqual(t.own, 0);
  const st = JSON.stringify([{date: '2026-11-20', n: 'Incline DB Press', sets: [{weight: 50, reps: 12}, {weight: 50, reps: 12}, {weight: 50, reps: 12}]},
    {date: '2026-11-24', n: 'Incline DB Press', sets: [{weight: 50, reps: 12}, {weight: 50, reps: 12}, {weight: 50, reps: 12}]}]);
  const r = await row({'ex:bodybuilding:d6:0': st}, 'd6:0', {name: 'Incline DB Press', sets: '3×8-12'}, 'push');
  assert.strictEqual(r.own, 2);
  assert.strictEqual(r.signal, 'increase');
});

test('the read-time rule reaches the PR check, History\'s label and the cross-program fallback (real source)', (assert)=>{
  assert.match(extractFunction(src, 'saveExSet'), /entryOwnerName\(e\)/);
  assert.match(extractFunction(src, 'buildExerciseHistoryHtml'), /entryOwnerName\(e\)/);
  assert.match(extractFunction(src, 'getFallbackPriorEntry'), /markLegacyOwners\(/);
  assert.match(extractFunction(src, 'getExLog'), /markLegacyOwners\(/);
});

test('init runs the v13 move once, right after the v12 move', (assert)=>{
  const init = src.slice(src.indexOf('(async function init(){'));
  const twelve = init.search(/await finishLowVariantsMove\(\);/), thirteen = init.search(/await finishUpperDetailMove\(\);/);
  assert.ok(twelve > 0 && thirteen > twelve);
});

run();
