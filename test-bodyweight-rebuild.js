'use strict';
// v3.778 (BL-119, owner 2026-12-07; the exercise-auditor's home audit, tier (b)
// approved 2026-12-06): Bodyweight rebuilt. Full body at 1-3 days, upper/lower
// at 4+, home equipment only (floor, chair, sturdy table), 3×6-15 or 20-45 s,
// moving up BL-44/BL-118's ladders. Schema v16 runs BL-37's relocation
// (relocateStampedEntries) over Bodyweight's default and 1-, 2-, 3-, 4- and
// 6-day keys, after the v15 move, backup first. The 7-day variant and every
// other program are unchanged.
//
// Real: programs, PROGRAM_DAY_COUNT_VARIANTS, HOME_* pools, parseSetCount /
// parseTopRep / parseBottomRep; runMigrations, heldSchemaStamp,
// finishWallSquatMove, finishBodyweightRebuildMove and relocateStampedEntries
// over a fixture store; legacySlotOwners / markLegacyOwners.
//
// Counting (criterion 3): direct sets per pattern on the working days. The
// low-impact full body day and the core-and-mobility day are easy days (2 sets
// each, not near failure) and Diamond Push-up is the triceps slot, so none of
// them count toward a pattern's direct sets; this is how the spec's own
// figures (12 push, 12 pull at 4-5 days) are counted.
//
// Sabotage: attribute unstamped entries to the old layout (relocate an entry
// with no n) and criterion 5's unstamped case fails.
const vm = require('vm');
const crypto = require('crypto');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-bodyweight-rebuild.js');

const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS'].map(c => extractConst(src, c));
const FNS = ['homeSwapPool', 'parseSetCount', 'parseTopRep', 'parseBottomRep'].map(f => extractFunction(src, f));
const data = body => runSandbox([...TABLES, 'var _homeSwapPools = null;', ...FNS], body)[0];
// Every rebuilt week: the default (5 days) and the variants.
const WEEKS = `const weeks = {5: programs.bodyweight.days}; for(const n of [1, 2, 3, 4, 6]) weeks[n] = PROGRAM_DAY_COUNT_VARIANTS.bodyweight[n].days;
  const working = days => Object.entries(days).filter(([, d]) => d && !d.rest && d.exercises && d.exercises.length);`;
const PATTERN = {
  push: ['Push-up', 'Pike Push-up', 'Incline Push-up'],
  pull: ['Table Row', 'Table Row (knees bent)', 'Table Row (feet raised)', 'Towel Door Row'],
  knee: ['Split Squat', 'Bodyweight Squat', 'Bulgarian Split Squat'],
  hip: ['Glute Bridge', 'Single-Leg Glute Bridge', 'Single-Leg RDL', 'Sliding Leg Curl', 'Nordic Curl'],
};
const EASY_DAYS = ['Low-Impact Full Body', 'Core & Mobility'];

test('criterion 1: every exercise, at every rebuilt day count, is in BL-111\'s bodyweight pool and needs no bar', (assert)=>{
  const r = data(`${WEEKS} const pool = homeSwapPool('bodyweight'); const names = new Set();
    for(const days of Object.values(weeks)) for(const [, d] of working(days)) d.exercises.forEach(e => names.add(e.name));
    __capture.push({names: [...names], missing: [...names].filter(n => !pool.has(n))});`);
  assert.ok(r.names.length >= 20, 'anchor: ' + r.names.length + ' names');
  assert.deepStrictEqual(r.missing, []);
  assert.deepStrictEqual(r.names.filter(n => /Pull-up|Chin-up|\bDip\b|Hanging|Inverted Row|Muscle-up|Toes-to-Bar|Lever|Bar\b/.test(n)), [], 'nothing needs a bar');
});

test('criterion 2: at 3 days every pattern is trained 3× a week; at 4-6 days at least 2×; 1 and 2 days cover every pattern each session', (assert)=>{
  const r = data(`${WEEKS} const P = ${JSON.stringify(PATTERN)}, easy = ${JSON.stringify(EASY_DAYS)};
    const out = {}; for(const [n, days] of Object.entries(weeks)){ out[n] = {};
      for(const [pat, names] of Object.entries(P)) out[n][pat] = working(days).filter(([, d]) => !easy.includes(d.sub) && d.exercises.some(e => names.includes(e.name))).length;
      out[n].days = working(days).length; }
    __capture.push(out);`);
  assert.deepStrictEqual([1, 2, 3, 4, 5, 6].map(n => r[n].days), [1, 2, 3, 4, 5, 6], 'anchor: training days per week');
  for(const pat of Object.keys(PATTERN)){
    assert.strictEqual(r[3][pat], 3, '3 days: ' + pat);
    for(const n of [4, 5, 6]) assert.ok(r[n][pat] >= 2, n + ' days: ' + pat + ' ' + r[n][pat]);
    assert.strictEqual(r[1][pat], 1, '1 day: ' + pat);
    assert.strictEqual(r[2][pat], 2, '2 days: ' + pat);
  }
});

test('criterion 3: weekly direct sets per pattern are 9-12 at 3+ days (parseSetCount, the real tables)', (assert)=>{
  const r = data(`${WEEKS} const P = ${JSON.stringify(PATTERN)}, easy = ${JSON.stringify(EASY_DAYS)};
    const out = {}; for(const [n, days] of Object.entries(weeks)){ out[n] = {};
      for(const [pat, names] of Object.entries(P)) out[n][pat] = working(days).filter(([, d]) => !easy.includes(d.sub))
        .reduce((t, [, d]) => t + d.exercises.filter(e => names.includes(e.name)).reduce((u, e) => u + parseSetCount(e.sets), 0), 0); }
    __capture.push(out);`);
  for(const n of [3, 4, 5, 6]) for(const pat of Object.keys(PATTERN)) assert.ok(r[n][pat] >= 9 && r[n][pat] <= 12, `${n} days, ${pat}: ${r[n][pat]}`);
  assert.deepStrictEqual(r[3], {push: 9, pull: 9, knee: 9, hip: 9}, 'anchor: the 3-day figures');
  assert.deepStrictEqual([r[4].push, r[4].pull], [12, 12], 'anchor: 12 push, 12 pull at 4 days');
});

test('criterion 4: every working row is 2-3 sets of 6-15 reps or 20-45 s, except Nordic Curl\'s 2×3-5 (and Cat-Cow\'s 2×10)', (assert)=>{
  const r = data(`${WEEKS} const rows = [];
    for(const [n, days] of Object.entries(weeks)) for(const [dayId, d] of working(days)) d.exercises.forEach(e => rows.push({n, dayId, name: e.name, sets: e.sets,
      count: parseSetCount(e.sets), top: parseTopRep(e.sets), bottom: parseBottomRep(e.sets), noWeight: e.noWeight}));
    __capture.push(rows);`);
  assert.ok(r.length >= 40, 'anchor: ' + r.length + ' rows');
  for(const row of r){
    const tag = `${row.n}d ${row.dayId} ${row.name} ${row.sets}`;
    assert.ok(row.count >= 2 && row.count <= 3, tag + ': sets');
    assert.strictEqual(row.noWeight, true, tag + ': no weight field');
    if(row.name === 'Nordic Curl'){ assert.strictEqual(row.sets, '2×3-5', tag); continue; }
    if(/s(\/side)?$/.test(row.sets)) assert.match(row.sets, /^[23]×20-45s(\/side)?$/, tag);
    else if(row.name === 'Cat-Cow Mobility') assert.strictEqual(row.sets, '2×10', tag);
    else assert.ok(row.bottom === 6 && row.top === 15, tag + ': 6-15 reps');
  }
  const short = data(`__capture.push(programs.bodyweight.short);`);
  assert.strictEqual(short, 'Floor, chair, table; bar optional.');
});

// ---- Criterion 5 and 6: the v16 move ------------------------------------------
const MIG_TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'EXERCISE_CANONICAL', 'MEDICAL_STYLES',
  'ACCUMULATION_ACCESSORY_POOL', 'BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'SCHEMA_VERSION', 'MIGRATION_BACKUP_V15_KEY', 'HYPERTENSION_OLD_LAYOUT_V15',
  'MIGRATION_BACKUP_V16_KEY', 'BODYWEIGHT_OLD_LAYOUTS_V16'].map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'relocateStampedEntries', 'finishWallSquatMove',
  'finishBodyweightRebuildMove', 'runMigrations'].map(f => extractFunction(src, f));
async function migrate(store, pending = ''){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false, upperDetailMovePending = false,
      accessoryAppendsMovePending = false, wallSquatMovePending = false, bodyweightRebuildMovePending = false;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${MIG_TABLES.join('\n')}
    const DAYS_PER_WEEK_ORIGINAL = {bodyweight: {days: programs.bodyweight.days}};
    ${MIG_FNS.join('\n')}
    await runMigrations(); ${pending} await finishWallSquatMove(); await finishBodyweightRebuildMove(); __out = bodyweightRebuildMovePending; })()`, ctx);
  return ctx.__out;
}
const E = (date, n, reps) => n ? {date, n, sets: [{weight: null, reps: reps || 12, rpe: null}]} : {date, sets: [{weight: null, reps: reps || 12, rpe: null}]};
const J = (...e) => JSON.stringify(e);
// The old 3-day variant: d1 Push (Push-up first), d3 Pull, d5 Legs (Bodyweight Squat first).
// The new 3-day: d1 Full Body A (Push-up at 0), d3 Full Body B (Bodyweight Squat at 1), d5 Full Body C.
const fixture = () => ({
  'meta:schemaVersion': '15',
  'ex:bodyweight:v3:d1:0': J(E('2026-11-02', 'Push-up', 14)),
  'ex:bodyweight:v3:d5:0': J(E('2026-10-20', null, 20), E('2026-11-06', 'Bodyweight Squat', 22)),
  'ex:bodyweight:v3:d3:0': J(E('2026-11-04', 'Pull-ups (or assisted)', 6)),
  'ex:bodyweight:v3:d1:3': J(E('2026-11-02', 'Triceps Dip', 12)),
  'ex:bodyweight:d4:2': J(E('2026-11-12', 'Glute Bridge', 18)),
  'ex:bodyweight:v7:d1:0': J(E('2026-11-01', 'Push-up', 15)),
  'exercise-sub:bodyweight:v3:d1:3': 'Push-up', 'exercise-sub:bodyweight:v3:d1:0': 'Wall Push-up',
});

test('criterion 5: stamped entries move to the slot now holding their exercise; Pull-ups and unstamped entries stay; backup first; the stamp becomes 16', async (assert)=>{
  const s = fixture(), before = fixture();
  assert.strictEqual(await migrate(s), false, 'the move completed');
  assert.strictEqual(s['meta:schemaVersion'], '16');
  assert.deepStrictEqual(JSON.parse(s['ex:bodyweight:v3:d1:0']).map(e => [e.date, e.n]), [['2026-11-02', 'Push-up']], 'Push-up is still d1:0 in the 3-day');
  assert.deepStrictEqual(JSON.parse(s['ex:bodyweight:v3:d3:1']).map(e => [e.date, e.n]), [['2026-11-06', 'Bodyweight Squat']], 'Bodyweight Squat moved to Full Body B (d3:1)');
  assert.strictEqual(s['ex:bodyweight:v3:d5:0'], J(E('2026-10-20', null, 20)), 'the unstamped entry stays, byte-identical');
  assert.strictEqual(s['ex:bodyweight:v3:d3:0'], before['ex:bodyweight:v3:d3:0'], 'Pull-ups (no longer written) stays where it was');
  assert.strictEqual(s['ex:bodyweight:v3:d1:3'], before['ex:bodyweight:v3:d1:3'], 'Triceps Dip stays');
  assert.deepStrictEqual(JSON.parse(s['ex:bodyweight:d2:1']).map(e => e.n), ['Glute Bridge'], 'the default: Glute Bridge moved from d4:2 to Lower A (d2:1)');
  assert.strictEqual(s['ex:bodyweight:d4:2'], undefined, 'its old key had nothing else, so it goes');
  assert.strictEqual(s['ex:bodyweight:v7:d1:0'], before['ex:bodyweight:v7:d1:0'], 'the 7-day variant is not touched');
  assert.strictEqual(s['exercise-sub:bodyweight:v3:d1:3'], undefined, 'a swap at a changed slot goes');
  assert.strictEqual(s['exercise-sub:bodyweight:v3:d1:0'], 'Wall Push-up', 'a swap at an unchanged slot (Push-up) stays');
  const backup = JSON.parse(s['migration-backup-v16']);
  assert.strictEqual(backup['ex:bodyweight:v3:d5:0'], before['ex:bodyweight:v3:d5:0']);
  assert.strictEqual(backup['ex:bodyweight:d4:2'], before['ex:bodyweight:d4:2']);
  assert.strictEqual(backup['ex:bodyweight:v3:d3:1'], null, 'the destination didn\'t exist');
});

test('criterion 6: a second run is a no-op; the move waits for the moves before it (a pending v14 holds v15 and v16), and the stamp stays at 15', async (assert)=>{
  const s = fixture();
  await migrate(s);
  const once = JSON.stringify(s);
  s['meta:schemaVersion'] = '15';
  await migrate(s);
  assert.strictEqual(JSON.stringify(s), once);
  const w = fixture();
  assert.strictEqual(await migrate(w, 'accessoryAppendsMovePending = true;'), true, 'still pending');
  assert.strictEqual(w['ex:bodyweight:v3:d5:0'], fixture()['ex:bodyweight:v3:d5:0']);
  assert.strictEqual(w['meta:schemaVersion'], '15');
});

test('init runs the v16 move once, right after the v15 move', (assert)=>{
  const init = src.slice(src.indexOf('(async function init(){'));
  const fifteen = init.search(/await finishWallSquatMove\(\);/), sixteen = init.search(/await finishBodyweightRebuildMove\(\);/);
  assert.ok(fifteen > 0 && sixteen > fifteen);
  assert.strictEqual((init.match(/await finishBodyweightRebuildMove\(\);/g) || []).length, 1);
});

test('read time: an unstamped entry at a changed default slot keeps its old owner, so it never feeds the new exercise', (assert)=>{
  const r = runSandbox([extractFunction(src, 'legacySlotOwners'), extractFunction(src, 'markLegacyOwners'), extractConst(src, 'BODYWEIGHT_OLD_LAYOUTS_V16')], `
    const t = legacySlotOwners(); const log = markLegacyOwners([{date: '2026-10-01', sets: []}], 'ex:bodyweight:d2:0');
    __capture.push({d2: log[0].__legacyOwner, d1_0: Object.prototype.hasOwnProperty.call(t, 'ex:bodyweight:d1:0'), d2_4: t['ex:bodyweight:d2:4'],
      allChanged: Object.entries(BODYWEIGHT_OLD_LAYOUTS_V16.default).every(([d, names]) => names.every((n, i) => !(('ex:bodyweight:' + d + ':' + i) in t) || t['ex:bodyweight:' + d + ':' + i] === n))});`)[0];
  assert.strictEqual(r.d2, 'Pull-ups (or assisted)');
  assert.strictEqual(r.d1_0, false, 'Push-up is still d1:0: no entry needed');
  assert.strictEqual(r.d2_4, null, 'a new index held custom, focus or bonus rows: unknown');
  assert.ok(r.allChanged);
});

test('criterion 7: the 7-day variant and every other program are byte-identical (v3.777 hash)', (assert)=>{
  const c = {}; vm.createContext(c);
  vm.runInContext(extractConst(src, 'programs') + ';this.p=programs;' + extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS') + ';this.v=PROGRAM_DAY_COUNT_VARIANTS;', c);
  const p = {...c.p}; delete p.bodyweight; const v = {...c.v, bodyweight: {7: c.v.bodyweight[7]}};
  assert.ok(Object.keys(p).length > 20, 'anchor: the programs table');
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(p) + JSON.stringify(v)).digest('hex'), '42eaaf69991ae3ba6dbafb4ef430125d567e0e2479cef96cbab7f3cbf810da4c');
});

run();
