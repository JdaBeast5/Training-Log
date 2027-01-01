'use strict';
// v3.758 (BL-39, audit H-6, M-9): accessories appended to the end of six base
// days (Strength & Size d1, d4, d5; Powerbuilding d4, d6; Powerlifting d5), 8
// rows in all. Schema v14 runs BL-37's relocation (relocateStampedEntries)
// over those base keys, after the v13 move. Unstamped entries at the newly
// built-in indexes have no known owner at read time (legacySlotOwners: null),
// so they never feed the new exercises; nothing stored changes for them.
//
// Real: programs, PROGRAM_DAY_COUNT_VARIANTS, EXERCISE_MUSCLES, parseSetCount,
// ACCUMULATION_ACCESSORY_POOL; runMigrations, heldSchemaStamp,
// finishAccessoryAppendsMove and relocateStampedEntries over a fixture store;
// getExLog (markLegacyOwners), entriesForExercise, buildPastSessions,
// analyzeProgressionSignal, computeSuggestedSet and buildProgressBadge.
//
// Sabotage: drop legacySlotOwners' 'ex:strength:d1:6' and criterion 3's
// unstamped case fails.
const vm = require('vm');
const crypto = require('crypto');
const { exKeyChunks, readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

// v3.942 (BL-184): the snapshots predate the 3-day Powerlifting volume rows' "(about 75%)" notes; those two
// annotations are undone here so the snapshot still guards everything else (BL-184's own test covers them).
// v3.952 (BL-197, audit M1): the Strength 2-day overview's pattern count, undone here so the snapshot still guards the rest.
// v3.953 (BL-198, audit M2): the 5/6/7-day Strength appends are taken out so the v3.757 snapshot still guards every variant (test-strength-variant-appends.js covers them).
const src = readIndexSource().replace(/\n\s*\{name:'[^']+', sets:'[^']+', keyByName:true\}, \/\/ v3\.953 \(BL-198[^\n]*/g, '').replace(/ \(about 75%\)'(?:, volumeRow:true)?\}, \/\/ v3\.942 \(BL-184, audit W2\): the day's volume lift,/g, "'},") /* v3.976 (BL-222): the volumeRow flag undone with the note */.replace('so squat, press and pull get two sessions each; the hinge gets one. With two days,', 'so every pattern is trained twice a week. With two days,');
const { test, run } = makeRunner('test-accessory-appends.js');
const DATA = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MUSCLES', 'ACCUMULATION_ACCESSORY_POOL'].map(c => extractConst(src, c));
const data = body => runSandbox([...DATA, extractFunction(src, 'parseSetCount')], body)[0];

// v3.757's six days, (name, sets) and duration.
const BEFORE = {"strength/d1":{"duration":"~55 min","ex":[["Bench Press","4×4-6"],["Barbell Row","4×6-8"],["Overhead Press","3×8-10"],["Lat Pulldown","3×10-12"],["DB Curl","3×10-12"],["Triceps Pushdown","3×10-12"]]},"strength/d4":{"duration":"~55 min","ex":[["Incline DB Press","4×10-12"],["Cable Row","4×10-12"],["DB Shoulder Press","3×10-12"],["Pull-ups (or assisted)","3×AMRAP"],["Lateral Raise","3×12-15"],["Face Pull","3×15"]]},"strength/d5":{"duration":"~55 min","ex":[["Deadlift","3×5-6"],["Bulgarian Split Squat","3×10-12/leg"],["Leg Extension","3×12-15"],["Hip Thrust","3×10-12"],["Standing Calf Raise","3×12-15"]]},"powerbuilding/d4":{"duration":"~55 min","ex":[["Deadlift","4×5"],["Barbell Row","4×8-10"],["Lat Pulldown","3×10-12"],["Face Pull","3×15"],["EZ Bar Curl","3×10-12"]]},"powerbuilding/d6":{"duration":"~45 min","ex":[["Leg Press","3×12-15"],["Romanian Deadlift","3×10-12"],["Cable Row","3×12-15"],["Rope Pushdown","3×12-15"],["Cable Crunch","3×15"],["Hanging Leg Raise","3×12-15"]]},"powerlifting/d5":{"duration":"~50 min","ex":[["Bench Press","4×8"],["Overhead Press","3×8-10"],["Lat Pulldown","3×10-12"],["DB Curl","3×10-12"]]}};
const APPENDS = {
  'strength/d1': {duration: '~60 min', ex: [['Lateral Raise', '3×12-20']]},
  'strength/d4': {duration: '~65 min', ex: [['Cable Fly', '2×12-15'], ['Overhead Triceps Extension', '3×10-12']]},
  'strength/d5': {duration: '~60 min', ex: [['Seated Leg Curl', '3×10-12']]},
  'powerbuilding/d4': {duration: '~60 min', ex: [['Pull-ups (or assisted)', '3×6-10']]},
  'powerbuilding/d6': {duration: '~55 min', ex: [['Incline DB Press', '3×8-12'], ['Lateral Raise', '3×15-20']]},
  'powerlifting/d5': {duration: '~55 min', ex: [['Face Pull', '3×15']]},
};
const NOW = data(`const o = {}; for(const k of ${JSON.stringify(Object.keys(APPENDS))}){ const [p, d] = k.split('/'); const day = programs[p].days[d];
  o[k] = {duration: day.duration, ex: day.exercises.map(e => [e.name, e.sets])}; } __capture.push(o);`);

test('criterion 1: each of the 6 days ends with its appends, in order, with exactly those sets; 8 in all; everything earlier is unchanged', (assert)=>{
  let appended = 0;
  for(const [k, a] of Object.entries(APPENDS)){
    const before = BEFORE[k].ex, now = NOW[k].ex;
    assert.deepStrictEqual(now.slice(0, before.length), before, k + ': earlier rows and their indexes');
    assert.deepStrictEqual(now.slice(before.length), a.ex, k + ': the appends');
    assert.strictEqual(NOW[k].duration, a.duration, k + ': duration');
    appended += now.length - before.length;
  }
  assert.strictEqual(appended, 8);
});

test('criterion 1: the other days, every variant and the six days\' other fields are unchanged (v3.757 snapshot)', (assert)=>{
  const r = data(`
    const AFF = {strength: ['d1', 'd4', 'd5'], powerbuilding: ['d4', 'd6'], powerlifting: ['d5']}; const out = {};
    for(const p of Object.keys(AFF)){
      for(const [d, day] of Object.entries(programs[p].days)) if(!AFF[p].includes(d)) out[p + '/' + d] = day;
      out[p + '/variants'] = PROGRAM_DAY_COUNT_VARIANTS[p];
      for(const d of AFF[p]){ const {exercises, duration, ...rest} = programs[p].days[d]; out[p + '/' + d + '/meta'] = rest; }
    }
    __capture.push(out);`);
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(r)).digest('hex'), '500069a153af773b6c10bc4249e385baec6609aba5a760a929817ed28e6236fb');
});

// The weekly ledger (primary muscles, parseSetCount sets), now and with the appends taken off.
function ledgers(program){
  return data(`const tails = ${JSON.stringify(Object.fromEntries(Object.entries(APPENDS).filter(([k]) => k.startsWith(program + '/')).map(([k, a]) => [k.split('/')[1], a.ex.length])))};
    const led = (cut) => { const out = {};
      for(const [d, dy] of Object.entries(programs[${JSON.stringify(program)}].days)) if(!dy.rest){
        const ex = cut && tails[d] ? dy.exercises.slice(0, -tails[d]) : dy.exercises;
        for(const e of ex){ const m = EXERCISE_MUSCLES[e.name]; if(!m) continue;
          for(const mu of m.p){ out[mu] = out[mu] || {sets: 0, days: []}; out[mu].sets += parseSetCount(e.sets) || 0; if(!out[mu].days.includes(d)) out[mu].days.push(d); } }
      }
      return out; };
    __capture.push({after: led(false), before: led(true)});`);
}
const delta = (l, mu) => ((l.after[mu] || {}).sets || 0) - ((l.before[mu] || {}).sets || 0);

test('criterion 2: the ledger deltas', (assert)=>{
  const s = ledgers('strength');
  assert.deepStrictEqual({chest: delta(s, 'chest'), side: delta(s, 'side delts'), tri: delta(s, 'triceps'), ham: delta(s, 'hamstrings')}, {chest: 2, side: 3, tri: 3, ham: 3}, 'Strength & Size');
  assert.ok(s.after.hamstrings.days.length >= 2, 'hamstrings on 2+ days: ' + s.after.hamstrings.days);
  assert.ok(s.after.chest.sets >= 10 && s.after.hamstrings.sets >= 9, JSON.stringify({chest: s.after.chest, ham: s.after.hamstrings}));
  const pb = ledgers('powerbuilding');
  assert.deepStrictEqual({lats: delta(pb, 'lats'), chest: delta(pb, 'chest'), side: delta(pb, 'side delts')}, {lats: 3, chest: 3, side: 3}, 'Powerbuilding');
  const pl = ledgers('powerlifting');
  assert.strictEqual(delta(pl, 'rear delts'), 3, 'Powerlifting rear delts');
});

test('criterion 4: no bonus accessory duplicates an exercise now on its day', (assert)=>{
  const dup = data(`const out = []; for(const [p, days] of Object.entries(ACCUMULATION_ACCESSORY_POOL)) for(const [d, b] of Object.entries(days || {})){
    const day = (programs[p] || {}).days && programs[p].days[d]; if(day && b && day.exercises.some(e => e.name === b.name)) out.push(p + '/' + d + ' ' + b.name); }
    __capture.push(out);`);
  assert.deepStrictEqual(dup, []);
  const pool = data(`__capture.push(ACCUMULATION_ACCESSORY_POOL.strength.d1.name);`);
  assert.strictEqual(pool, 'Cable Fly', 'anchor: Strength d1\'s bonus is the Cable Fly that criterion 3 guards against');
});

// ---- Criterion 3: the read-time rule -------------------------------------------
const ROW_FNS = ['isMissedSet', 'topSetOf', 'sessionTopOf', 'buildPastSessions', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay',
  'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'analyzeProgressionSignal', 'computeSuggestedSet', 'buildProgressBadge',
  'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum', 'fmtWeight',
  'smallestLoadStep', 'capClinicalRpeLoad', 'estimated1RM', 'rpeAdjustedE1RM', 'recentBestE1RM', 'exerciseNameIndex', 'canonicalExerciseName',
  'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'legacyEntriesUnambiguous', 'normalizeExEntry', 'slugifyExerciseName', 'exKey', 'getExLog'];
const ROW_CONSTS = ['DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS',
  'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS', 'exerciseInfo', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS'];
async function row(store, program, dayId, idx, ex, category){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {get: async k => (k in __store ? {key: k, value: __store[k]} : null)}};
    var loadSuggestionMode = 'progression', weightUnit = 'lb', selectedLogDate = '2026-12-07', activeProgram = ${JSON.stringify(program)}, daysPerWeekPref = null, equipmentProfile = null,
      activeYogaStyle = 'flow', activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null;
    ${ROW_CONSTS.map(c => extractConst(src, c)).join('\n')}
    ${exKeyChunks(src, {declare: false, consts: false}).join('\n')}
    ${ROW_FNS.map(f => extractFunction(src, f)).join('\n')}
    const ex = ${JSON.stringify(ex)};
    const raw = await getExLog(${JSON.stringify(dayId)}, ${idx}, undefined);
    const log = entriesForExercise(raw, ex.name);
    const past = buildPastSessions(log);
    const prior = log[log.length - 1];
    const signal = log.length ? analyzeProgressionSignal(past, ex, ${JSON.stringify(category)}, activeProgram) : null;
    const sug = prior ? computeSuggestedSet(prior.sets[0], signal, false, ${JSON.stringify(category)}, ex, sessionTopOf(prior), {e1rm: recentBestE1RM(past), week: 2, program: activeProgram, category: ${JSON.stringify(category)}}, prior) : null;
    const badge = buildProgressBadge({ex, signal, inDeloadWeek: false, priorTop: prior ? sessionTopOf(prior) : null, topRep: parseTopRep(ex.sets), rpeCtx: null, sourceNote: '', prior});
    __out = {all: raw.length, own: log.length, signal: signal && signal.type, badge: badge.html, sug, saved: JSON.stringify(raw)}; })()`, ctx);
  return JSON.parse(JSON.stringify(ctx.__out));
}
const S3 = (w) => [0, 1, 2].map(() => ({weight: w, reps: 15}));
const LAT = {name: 'Lateral Raise', sets: '3×12-20'};

test('criterion 3: an unstamped Cable Fly log at ex:strength:d1:6 gives the new Lateral Raise row no badge and no load; nothing stored changes', async (assert)=>{
  const legacy = JSON.stringify([{date: '2026-11-20', sets: S3(40)}, {date: '2026-11-27', sets: S3(40)}]);
  const s = {'ex:strength:d1:6': legacy};
  const r = await row(s, 'strength', 'd1', 6, LAT, 'shoulder');
  assert.strictEqual(r.all, 2, 'anchor: the log is there');
  assert.strictEqual(r.own, 0);
  assert.strictEqual(r.badge, '');
  assert.ok(r.sug == null || r.sug.weight == null, JSON.stringify(r.sug));
  assert.strictEqual(r.saved, legacy, 'serialising what was read adds nothing');
  assert.strictEqual(s['ex:strength:d1:6'], legacy);
});

test('criterion 3: an n:\'Cable Fly\' entry there feeds nothing either; a stamped Lateral Raise entry does', async (assert)=>{
  const fly = JSON.stringify([{date: '2026-11-20', n: 'Cable Fly', sets: S3(40)}, {date: '2026-11-27', n: 'Cable Fly', sets: S3(40)}]);
  const r = await row({'ex:strength:d1:6': fly}, 'strength', 'd1', 6, LAT, 'shoulder');
  assert.strictEqual(r.own, 0);
  assert.strictEqual(r.badge, '');
  const top = () => [0, 1, 2].map(() => ({weight: 20, reps: 20}));
  const lat = JSON.stringify([{date: '2026-12-01', n: 'Lateral Raise', sets: top()}, {date: '2026-12-04', n: 'Lateral Raise', sets: top()}]);
  const ok = await row({'ex:strength:d1:6': lat}, 'strength', 'd1', 6, LAT, 'shoulder');
  assert.strictEqual(ok.own, 2, 'the new exercise\'s own history reads');
  assert.strictEqual(ok.signal, 'increase');
});

test('criterion 3: every appended index is in the read-time table, with no known owner', (assert)=>{
  const [t] = runSandbox([extractFunction(src, 'legacySlotOwners')], `__capture.push(legacySlotOwners());`);
  for(const k of ['ex:strength:d1:6', 'ex:strength:d4:6', 'ex:strength:d4:7', 'ex:strength:d5:5', 'ex:powerbuilding:d4:5', 'ex:powerbuilding:d6:6', 'ex:powerbuilding:d6:7', 'ex:powerlifting:d5:4'])
    assert.ok(k in t && t[k] === null, k);
});

// ---- Criterion 5: the v14 move ---------------------------------------------------
const MIG_TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'EXERCISE_CANONICAL',
  'ACCUMULATION_ACCESSORY_POOL', 'BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'SCHEMA_VERSION', 'MIGRATION_BACKUP_V13_KEY', 'BODYBUILDING_OLD_LAYOUT_V13',
  'MIGRATION_BACKUP_V14_KEY', 'ACCESSORY_APPENDS_OLD_LAYOUT_V14'].map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'relocateStampedEntries', 'finishUpperDetailMove',
  'finishAccessoryAppendsMove', 'runMigrations'].map(f => extractFunction(src, f));
async function migrate(store, pending = ''){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false, upperDetailMovePending = false, accessoryAppendsMovePending = false;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${MIG_TABLES.join('\n')}
    const DAYS_PER_WEEK_ORIGINAL = Object.fromEntries(['bodybuilding', 'strength', 'powerbuilding', 'powerlifting'].map(p => [p, {days: programs[p].days}]));
    ${MIG_FNS.join('\n')}
    await runMigrations(); ${pending} await finishUpperDetailMove(); await finishAccessoryAppendsMove(); __out = accessoryAppendsMovePending; })()`, ctx);
  return ctx.__out;
}
const E = (date, n, w) => n ? {date, n, sets: [{weight: w || 40, reps: 12, rpe: null}]} : {date, sets: [{weight: w || 40, reps: 12, rpe: null}]};
const J = (...e) => JSON.stringify(e);
const fixture = () => ({
  'meta:schemaVersion': '13',
  'ex:strength:d1:6': J(E('2026-10-01', null), E('2026-11-03', 'Cable Fly')),
  'ex:powerlifting:d5:4': J(E('2026-11-05', 'Face Pull', 30)),
  'ex:strength:d4:6': J(E('2026-10-02', null, 25)),
  'ex:strength:d1:0': J(E('2026-11-01', 'Bench Press', 185)),
  'exercise-sub:strength:d1:6': 'Push-up', 'exercise-sub:strength:d1:0': 'Dumbbell Bench Press',
});

test('criterion 5: n:\'Cable Fly\' at ex:strength:d1:6 moves to ex:strength:d1:a-cable-fly; the unstamped entry stays; the stamp becomes 14', async (assert)=>{
  const s = fixture(), before = fixture();
  assert.strictEqual(await migrate(s), false, 'the move completed');
  assert.strictEqual(s['meta:schemaVersion'], '14');
  assert.deepStrictEqual(JSON.parse(s['ex:strength:d1:a-cable-fly']).map(e => [e.date, e.n]), [['2026-11-03', 'Cable Fly']]);
  assert.strictEqual(s['ex:strength:d1:6'], J(E('2026-10-01', null)), 'the unstamped entry, byte-identical, stays');
  assert.strictEqual(s['ex:powerlifting:d5:4'], before['ex:powerlifting:d5:4'], 'a Face Pull entry at the new Face Pull slot stays');
  assert.strictEqual(s['ex:strength:d4:6'], before['ex:strength:d4:6'], 'unstamped: stays');
  assert.strictEqual(s['ex:strength:d1:0'], before['ex:strength:d1:0'], 'built-in rows untouched');
  assert.strictEqual(s['exercise-sub:strength:d1:6'], undefined, 'a stored swap at an appended index goes');
  assert.strictEqual(s['exercise-sub:strength:d1:0'], 'Dumbbell Bench Press', 'a swap at an unchanged index stays');
  const backup = JSON.parse(s['migration-backup-v14']);
  assert.strictEqual(backup['ex:strength:d1:6'], before['ex:strength:d1:6']);
  assert.strictEqual(backup['ex:strength:d1:a-cable-fly'], null, 'the destination didn\'t exist');
});

test('criterion 5: a second run is a no-op; the move waits for the v13 move', async (assert)=>{
  const s = fixture();
  await migrate(s);
  const once = JSON.stringify(s);
  s['meta:schemaVersion'] = '13';
  await migrate(s);
  assert.strictEqual(JSON.stringify(s), once);
  const w = fixture();
  assert.strictEqual(await migrate(w, 'lowVariantsMovePending = true;'), true, 'still pending');
  assert.strictEqual(w['ex:strength:d1:6'], fixture()['ex:strength:d1:6']);
  assert.strictEqual(w['meta:schemaVersion'], '13');
});

test('init runs the v14 move once, right after the v13 move', (assert)=>{
  const init = src.slice(src.indexOf('(async function init(){'));
  const thirteen = init.search(/await finishUpperDetailMove\(\);/), fourteen = init.search(/await finishAccessoryAppendsMove\(\);/);
  assert.ok(thirteen > 0 && fourteen > thirteen);
  assert.strictEqual((init.match(/await finishAccessoryAppendsMove\(\);/g) || []).length, 1);
});

run();
