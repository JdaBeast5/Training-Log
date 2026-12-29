'use strict';
// v3.963 (BL-213): sets logged on a row you added (c-<slug>), on a body-goal
// focus row (f-<slug>; BL-72) and on a routine of your own
// (ex:custom:<id>:<day>:c-<slug>) reach History, PRs and the weekly volume
// check. parseExKey read the slot after the day as a number, so those keys
// resolved to nothing and readExCorpus dropped them. Now parseExKey returns a
// named slot and readExCorpus names it (namedSlotExDef): that day's custom
// row, else a focus row of that name, else the name its sets were stamped
// with. Read-only: nothing stored is written.
//
// Real: readExCorpus, parseExKey, namedSlotExDef, customExStorageKey,
// groupCorpusByExercise, reconstructAllPRs, computeWeeklyMuscleSets,
// buildDayLog, over the real program tables, BODY_GOAL_FOCUS and
// EXERCISE_MUSCLES, with a stubbed window.storage that records writes.
//
// Sabotage: make parseExKey's named branch return null and criteria 1 to 4
// fail; drop the style argument and criterion 4 fails; drop the review fixes
// (the :sub: rule, the focus-program check, the CSV order, the cache bump on
// custom-ex: and custom-programs writes) and the review-fix test for each fails.
const vm = require('vm');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-named-slot-corpus.js');

const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'MEDICAL_STYLES',
  'YOGA_STYLES', 'EXERCISE_CANONICAL', 'EXERCISE_MUSCLES', 'exerciseInfo', 'CUSTOM_PROGRAM_PREFIX', 'BODY_GOAL_FOCUS', 'HOME_BODY_GOAL_FOCUS',
  'LEDGER_MUSCLES', 'FOCUS_ELIGIBLE_PROGRAMS', 'ACCUMULATION_ACCESSORY_POOL', 'LB_PER_KG', 'M_PER_MI', 'M_PER_KM'].map(c => extractConst(src, c));
const FNS = ['normalizeExEntry', 'parseExKey', 'slugifyExerciseName', 'customExStorageKey', 'namedSlotExDef', 'canonicalExName', 'exerciseNameIndex',
  'canonicalExerciseName', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'readExCorpus', 'readExCorpusWithImported',
  'groupCorpusByExercise', 'isMissedSet', 'topSetOf', 'sessionTopOf', 'estimated1RM', 'reconstructAllPRs', 'setCountOf',
  'computeWeeklyMuscleSets', 'volumeOf', 'dropVolumeOf', 'buildDayLog',
  'isLoggedSet', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel', 'csvField', 'buildWorkoutCsv'].map(f => extractFunction(src, f));

async function sandbox(store, body){
  const ctx = vm.createContext({ __store: store, __out: null, __writes: [], console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
      set: async k => { __writes.push(k); }, delete: async k => { __writes.push(k); },
    }};
    var weightUnit = 'lb', exCorpusCache = null, exCorpusCacheGen = -1, exCorpusInflight = null, exCorpusGen = 0;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'swim', activeMedicalStyle = 'obesity';
    let _exNameIndex = null;
    async function readImportedCorpus(){ return []; }
    async function fetchAllWeightEntries(){ return []; }
    ${TABLES.join('\n')}
    programs['custom:abc'] = {label: 'My Routine', days: {d1: {label: 'Pull Day', exercises: []}, d2: {label: 'Rest', rest: true, exercises: []}}};
    ${FNS.join('\n')}
    ${body} })()`, ctx);
  return {out: JSON.parse(JSON.stringify(ctx.__out)), writes: ctx.__writes};
}
const S = (date, n, sets) => ({date, n, sets: sets.map(([weight, reps]) => ({weight, reps}))});
const CF = 'ex:bodybuilding:d1:c-cable-fly', HT = 'ex:bodybuilding:d1:f-hip-thrust', RDL = 'ex:custom:abc:d1:c-romanian-deadlift';
const store = extra => ({
  'custom-ex:bodybuilding:d1': JSON.stringify([{name: 'Cable Fly', sets: '3×12-15'}]),
  [CF]: JSON.stringify([S('2026-11-17', 'Cable Fly', [[30, 12], [30, 12], [35, 10]]), S('2026-11-10', 'Cable Fly', [[25, 12]])]),
  [HT]: JSON.stringify([S('2026-11-18', 'Hip Thrust', [[185, 12], [185, 12]])]),
  'custom-ex:custom:abc:d1': JSON.stringify([{name: 'Romanian Deadlift', sets: '3×8'}]),
  [RDL]: JSON.stringify([S('2026-11-19', 'Romanian Deadlift', [[155, 8], [165, 8]])]),
  ...extra});
const rows = `const corpus = await readExCorpus();
  const row = k => { const c = corpus.find(c => c.key === k); return c ? {name: c.exDef.name, sets: c.exDef.sets, day: c.parsed.dayLabel, program: c.parsed.program, n: c.log.length} : null; };`;

test('criterion 1: a custom row, a focus row and a routine of your own each give a named corpus row with its prescription and day', async (assert)=>{
  const {out, writes} = await sandbox(store(), `${rows} __out = {cf: row('${CF}'), ht: row('${HT}'), rdl: row('${RDL}')};`);
  assert.deepStrictEqual(out.cf, {name: 'Cable Fly', sets: '3×12-15', day: 'Bodybuilding · Day 1', program: 'bodybuilding', n: 2});
  assert.deepStrictEqual(out.ht, {name: 'Hip Thrust', sets: '3×12-15', day: 'Bodybuilding · Day 1', program: 'bodybuilding', n: 1});
  assert.deepStrictEqual(out.rdl, {name: 'Romanian Deadlift', sets: '3×8', day: 'My Routine · Pull Day', program: 'custom:abc', n: 1});
  assert.deepStrictEqual(writes, [], 'read-only: nothing stored is written');
});

test('criterion 2: those sets reach History (buildDayLog), PRs and the weekly muscle volume', async (assert)=>{
  const {out} = await sandbox(store(), `
    const days = await buildDayLog();
    const day = d => { const x = days[d]; return x ? x.exercises.map(e => e.name + ' @' + e.dayLabel + ' ' + e.topWeight) : []; };
    const prs = await reconstructAllPRs();
    __out = {h17: day('2026-11-17'), h18: day('2026-11-18'), h19: day('2026-11-19'),
      prNames: [...new Set(prs.map(p => p.exercise || p.name))].sort(),
      week: computeWeeklyMuscleSets(await readExCorpus(), '2026-11-16')};`);
  assert.deepStrictEqual(out.h17, ['Cable Fly @Bodybuilding · Day 1 35']);
  assert.deepStrictEqual(out.h18, ['Hip Thrust @Bodybuilding · Day 1 185']);
  assert.deepStrictEqual(out.h19, ['Romanian Deadlift @My Routine · Pull Day 165']);
  assert.deepStrictEqual(out.prNames, ['Cable Fly', 'Hip Thrust', 'Romanian Deadlift']);
  assert.strictEqual(out.week.chest, 3, 'Cable Fly 3 sets this week');
  assert.strictEqual(out.week.glutes, 4, 'Hip Thrust 2 sets and Romanian Deadlift 2 sets, both primary');
  assert.strictEqual(out.week.hamstrings, 2 + 1, 'Romanian Deadlift 2 primary, Hip Thrust 2 halves');
});

test('criterion 3: a custom key no list names is named by its stamp; with neither it stays dropped', async (assert)=>{
  const {out} = await sandbox(store({
    'ex:bodybuilding:d2:c-hammer-curl': JSON.stringify([S('2026-11-18', 'Hammer Curl', [[30, 10]])]),
    'ex:bodybuilding:d2:c-mystery': JSON.stringify([{date: '2026-11-18', sets: [{weight: 30, reps: 10}]}]),
  }), `${rows} __out = {hc: row('ex:bodybuilding:d2:c-hammer-curl'), mystery: row('ex:bodybuilding:d2:c-mystery')};`);
  assert.deepStrictEqual(out.hc, {name: 'Hammer Curl', sets: '', day: 'Bodybuilding · Day 2', program: 'bodybuilding', n: 1});
  assert.strictEqual(out.mystery, null);
});

test('criterion 4: a styled program reads its custom list by the key\'s own style, not the active one', async (assert)=>{
  const {out} = await sandbox(store({
    'custom-ex:medical:hypertension:d1': JSON.stringify([{name: 'Farmer Carry', sets: '3×30s'}]),
    'custom-ex:medical:obesity:d1': JSON.stringify([{name: 'Farmer Carry', sets: '2×20s'}]),
    'ex:medical:hypertension:d1:c-farmer-carry': JSON.stringify([S('2026-11-18', 'Farmer Carry', [[50, 30]])]),
  }), `${rows} __out = row('ex:medical:hypertension:d1:c-farmer-carry');`);
  assert.strictEqual(out.sets, '3×30s');
  assert.strictEqual(out.day, 'Medically Modified (Hypertension / Cardiac-Modified) · Day 1');
});

test('criterion 5: keys that didn\'t resolve still don\'t: a missing day, an unknown program, a bonus a- key on a program without bonus rows, a numeric slot past the day', async (assert)=>{
  const keys = ['ex:bodybuilding:d99:c-cable-fly', 'ex:nosuch:d1:c-cable-fly', 'ex:custom:zzz:d1:c-cable-fly', 'ex:running:d1:a-cable-fly' /* v3.964 (BL-215): a- keys resolve only where a bonus pool exists */, 'ex:bodybuilding:d1:99', 'ex:custom:abc:d1:0'];
  const extra = Object.fromEntries(keys.map(k => [k, JSON.stringify([S('2026-11-18', 'Cable Fly', [[30, 12]])])]));
  const {out} = await sandbox(store(extra), `${rows} __out = {parsed: ${JSON.stringify(keys)}.map(k => parseExKey(k)), inCorpus: ${JSON.stringify(keys)}.filter(k => row(k))};`);
  assert.deepStrictEqual(out.parsed, keys.map(() => null));
  assert.deepStrictEqual(out.inCorpus, []);
});

test('review fixes: a custom row\'s substitute key is named by its stamp, not the custom row; a focus key on a program without focus rows stays dropped', async (assert)=>{
  const {out} = await sandbox(store({
    'ex:bodybuilding:d1:c-cable-fly:sub:pec-deck': JSON.stringify([S('2026-11-18', 'Pec Deck', [[90, 12]])]),
    'ex:running:d1:f-hip-thrust': JSON.stringify([S('2026-11-18', 'Hip Thrust', [[185, 12]])]),
    'ex:bodybuilding:d1:c-cable-fly:sub:cable-crossover': JSON.stringify([{date: '2026-11-18', sets: [{weight: 40, reps: 12}]}]),
  }), `${rows} __out = {unstamped: row('ex:bodybuilding:d1:c-cable-fly:sub:cable-crossover'), sub: row('ex:bodybuilding:d1:c-cable-fly:sub:pec-deck'), run: row('ex:running:d1:f-hip-thrust'), runParsed: parseExKey('ex:running:d1:f-hip-thrust')};`);
  assert.deepStrictEqual(out.sub, {name: 'Pec Deck', sets: '', day: 'Bodybuilding · Day 1', program: 'bodybuilding', n: 1});
  assert.strictEqual(out.unstamped, null, 'an unstamped substitute set is never counted as the custom row');
  assert.strictEqual(out.run, null);
  assert.strictEqual(out.runParsed, null);
});

test('review fix: in the CSV a day\'s named rows follow its numbered ones, in a stable order', async (assert)=>{
  const {out} = await sandbox(store({
    'ex:bodybuilding:d1:0': JSON.stringify([S('2026-11-17', null, [[135, 10]])]),
    'ex:bodybuilding:d1:1': JSON.stringify([S('2026-11-17', null, [[100, 10]])]),
  }), `const csv = buildWorkoutCsv(await readExCorpus(), 'lb', 'mi');
    __out = csv.split('\\n').slice(1).filter(l => l.startsWith('2026-11-17')).map(l => l.split(',')[3]);`);
  const names = [...new Set(out)];
  assert.deepStrictEqual(names.slice(-1), ['Cable Fly'], 'the custom row last: ' + names.join(' | '));
  assert.strictEqual(names.length, 3);
});

test('review fix: writing or deleting a custom list or the routines key starts a fresh corpus read; installing a routine does too', (assert)=>{
  const ctx = vm.createContext({console});
  vm.runInContext(`var localStorage = (()=>{ const m = {}; return {setItem: (k, v)=>{ m[k] = String(v); }, getItem: k => (k in m ? m[k] : null), removeItem: k => { delete m[k]; }, key: i => Object.keys(m)[i], get length(){ return Object.keys(m).length; }}; })();
    var exCorpusGen = 0; function bumpExCorpusGen(){ exCorpusGen++; }
    function bumpWorkoutGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
    ${extractConst(src, 'RAW_PREFIX')}
    ${extractConst(src, 'CUSTOM_PROGRAM_KEY')}
    ${extractFunction(src, 'buildNamespacedStorage')}
    ${extractConst(src, 'CUSTOM_PROGRAM_PREFIX')}
    function isCustomProgramKey(k){ return typeof k === 'string' && k.startsWith(CUSTOM_PROGRAM_PREFIX); }
    var programs = {};
    ${extractFunction(src, 'installCustomPrograms')}`, ctx);
  const r = vm.runInContext(`(async ()=>{
    const st = buildNamespacedStorage(1), seen = [];
    const step = async (label, fn) => { const g = exCorpusGen; await fn(); seen.push(label + ':' + (exCorpusGen - g)); };
    await step('custom-ex set', () => st.set('custom-ex:bodybuilding:d1', '[]'));
    await step('custom-ex delete', () => st.delete('custom-ex:bodybuilding:d1'));
    await step('routines set', () => st.set(CUSTOM_PROGRAM_KEY, '{}'));
    await step('other key', () => st.set('settings:theme', 'dark'));
    await step('install', () => installCustomPrograms({'custom:abc': {label: 'R', days: {d1: {label: 'D', exercises: []}}}}));
    await step('install again', () => installCustomPrograms({'custom:abc': {label: 'R', days: {d1: {label: 'D', exercises: []}}}}));
    return seen; })()`, ctx);
  return r.then(seen => assert.deepStrictEqual(JSON.parse(JSON.stringify(seen)), ['custom-ex set:1', 'custom-ex delete:1', 'routines set:1', 'other key:0', 'install:1', 'install again:0']));
});

// v3.964 (BL-215): the peak-week bonus row (applyAccumulationAccessory) keys as a-<slug>.
test('BL-215 criterion 1: a peak-week bonus row\'s sets reach History, PRs and weekly volume, with the pool row\'s prescription', async (assert)=>{
  const LP = 'ex:powerbuilding:d1:a-leg-press';
  const {out, writes} = await sandbox(store({[LP]: JSON.stringify([S('2026-11-18', 'Leg Press', [[270, 12], [270, 12], [290, 10]])])}), `${rows}
    const days = await buildDayLog();
    const prs = await reconstructAllPRs();
    __out = {lp: row('${LP}'), pool: ACCUMULATION_ACCESSORY_POOL.powerbuilding.d1,
      h18: (days['2026-11-18'] || {exercises: []}).exercises.map(e => e.name + ' ' + e.topWeight),
      pr: prs.some(p => (p.exercise || p.name) === 'Leg Press'),
      quads: computeWeeklyMuscleSets(await readExCorpus(), '2026-11-16').quads};`);
  assert.deepStrictEqual(out.pool, {name: 'Leg Press', sets: '3×12-15'}, 'anchor: the real pool row');
  assert.deepStrictEqual(out.lp, {name: 'Leg Press', sets: '3×12-15', day: 'Powerbuilding · Day 1', program: 'powerbuilding', n: 1});
  assert.ok(out.h18.includes('Leg Press 290'), out.h18.join(' | '));
  assert.strictEqual(out.pr, true);
  assert.strictEqual(out.quads, 3);
  assert.deepStrictEqual(writes, []);
});

test('BL-215 criterion 2: an a- key no pool row names is named by its stamp; with neither it stays dropped', async (assert)=>{
  const {out} = await sandbox(store({
    'ex:bodybuilding:d1:a-cable-fly': JSON.stringify([S('2026-11-18', 'Cable Fly', [[30, 12]])]),
    'ex:bodybuilding:d1:a-mystery': JSON.stringify([{date: '2026-11-18', sets: [{weight: 30, reps: 12}]}]),
  }), `${rows} __out = {cf: row('ex:bodybuilding:d1:a-cable-fly'), mystery: row('ex:bodybuilding:d1:a-mystery')};`);
  assert.deepStrictEqual(out.cf, {name: 'Cable Fly', sets: '', day: 'Bodybuilding · Day 1', program: 'bodybuilding', n: 1});
  assert.strictEqual(out.mystery, null);
});

run();
