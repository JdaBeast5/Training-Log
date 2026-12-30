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

// v3.942 (BL-184): the snapshots predate the 3-day Powerlifting volume rows' "(about 75%)" notes; those two
// annotations are undone here so the snapshot still guards everything else (BL-184's own test covers them).
// v3.947 (BL-185, BL-191), v3.953 (BL-198): the snapshots predate the appended Bodybuilding and Strength rows; they are taken out here so the
// snapshot still guards everything else (test-bodybuilding-ppl-twice.js covers them).
const src0 = readIndexSource().replace(/ \(about 75%\)'(?:, volumeRow:true)?\}, \/\/ v3\.942 \(BL-184, audit W2\): the day's volume lift,/g, "'},") /* v3.976 (BL-222): the volumeRow flag undone with the note */.replace(/\n\s*\{name:'[^']+', sets:'[^']+', keyByName:true\}, \/\/ v3\.9(?:47|53) \(BL-1(?:85|91|98)[^\n]*/g, '').replace('most muscles twice a week, with different exercises', 'every muscle twice a week, with different exercises');
// v3.946 (BL-192, audit O1): the endurance overviews no longer say polarized; undone here so the
// v3.787 hashes still guard everything else (test-endurance-pyramidal.js covers the new copy).
const BL192_UNDO = [
  [
  "short: 'Pick Road or Mountain below — mostly easy ride training + strength'",
  "short: 'Pick Road or Mountain below — polarized ride training + strength'"
  ],
  [
  "overview: 'Pyramidal running: mostly easy miles, two hard sessions",
  "overview: 'Polarized running: mostly easy miles, two hard sessions"
  ],
  [
  "short: 'Mostly easy pool training — aerobic base, threshold, and speed work'",
  "short: 'Polarized pool training — easy aerobic base, threshold, and speed work'"
  ],
  [
  "overview: 'Pyramidal pool training (mostly easy, some threshold, a little very hard) — easy aerobic swims,",
  "overview: 'Polarized pool training — easy aerobic swims,"
  ],
  [
  "inside a mostly easy week: a pyramidal mix (lots of easy riding, some threshold, a little very hard), which suits most non-elite riders, with a long ride and core work to close. The easy days stay easy so the hard ones can be hard. For structure",
  "inside a mostly easy week, the polarized model endurance research favours, with a long ride and core work to close. One nuance: recreational riders may respond better to a pyramidal distribution, which this doesn\\'t adjust for yet. For structure"
  ],
  [
  "adding tempo work to fill the week would break the mostly easy design.",
  "adding tempo work to fill the week would break the polarized design."
  ],
  [
  "A week of training needs mostly easy riding around a few hard efforts, which one ride can\\'t give, so it stays easy.",
  "Polarized training needs a mostly easy week around a few hard efforts, which one ride can\\'t give, so it stays easy."
  ],
  [
  "the aerobic base plus the one hard effort a mostly easy week calls for.",
  "the aerobic base plus the one hard effort the polarized model calls for."
  ]
  ];
// v3.948 (BL-193, audit O2): Desk Worker's premise lines, undone the same way (test-desk-premise.js covers them).
const BL193_UNDO = [
  ["short: 'Strength and mobility for people who sit a lot'", "short: 'Corrective training for upper/lower crossed syndrome — the postural pattern prolonged sitting produces'", 1],
  ["overview: 'Built around the stiffness many people feel from long sitting — tight hips and chest,", "overview: 'Corrective work for the posture prolonged sitting produces — tight hips and chest,", 1],
  ["Breaking up long sitting every 30–60 minutes is one of the best-supported parts of this plan, for blood sugar and how you feel.'", "Breaking up sitting matters as much as the other six days combined.'", 9],
];
const src1 = BL192_UNDO.reduce((s, [now, was]) => { if(s.split(now).length !== 2) throw new Error('BL-192 undo anchor: ' + now.slice(0, 50)); return s.replace(now, was); }, src0);
// v3.952 (BL-197, audit M1): the Strength 2-day overview's pattern count, undone here so the snapshot still guards the rest.
const src2 = BL193_UNDO.reduce((s, [now, was, n]) => { if(s.split(now).length !== n + 1) throw new Error('BL-193 undo anchor: ' + now.slice(0, 50)); return s.split(now).join(was); }, src1);
// v3.957 (BL-204, audit M8): Hot Yoga's two notes, undone the same way (test-hot-yoga-caution.js covers them).
const src3 = src2.split('Heat can make you feel more flexible than usual; stay inside your normal range.').join('Heat makes muscles feel looser than the ligaments underneath are, which is when overstretching injuries happen. Stay inside your normal range.')
  .split('Slower than the flow days, in the same heat. Heat can make you feel more flexible than usual, so keep each hold inside your normal range.').join('Slower than the flow days, in the same heat. Alignment matters more here, because static holds in heat give overstretched ligaments longer to get hurt.')
  .split('long, deep yin holds feel easier to push too far in full heat,').join('long, deep yin holds in full heat compound the risk to ligaments,');
// v3.961 (BL-208, audit M12): Mobility's overview, undone the same way (test-mobility-range.js covers it).
const src4 = src3.replace('held long enough to improve your range, plus a full-body flow', 'held long enough to change tissue, plus a full-body flow');
const src = src4.replace('so squat, press and pull get two sessions each; the hinge gets one. With two days,', 'so every pattern is trained twice a week. With two days,');
const { test, run } = makeRunner('test-bodyweight-rebuild.js');

const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS'].map(c => extractConst(src, c));
const FNS = ['homeSwapPool', 'parseSetCount', 'parseTopRep', 'parseBottomRep'].map(f => extractFunction(src, f));
const data = body => runSandbox([...TABLES, 'var _homeSwapPools = null;', ...FNS], body)[0];
// Every rebuilt week: the default (5 days) and the variants.
const WEEKS = `const weeks = {5: programs.bodyweight.days}; for(const n of [1, 2, 3, 4, 6, 7 /* v3.788 (BL-126) */]) weeks[n] = PROGRAM_DAY_COUNT_VARIANTS.bodyweight[n].days;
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
    for(const n of [4, 5, 6, 7]) assert.ok(r[n][pat] >= 2, n + ' days: ' + pat + ' ' + r[n][pat]);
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
  for(const n of [3, 4, 5, 6, 7]) for(const pat of Object.keys(PATTERN)) assert.ok(r[n][pat] >= 9 && r[n][pat] <= 12, `${n} days, ${pat}: ${r[n][pat]}`);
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
  'MIGRATION_BACKUP_V16_KEY', 'BODYWEIGHT_OLD_LAYOUTS_V16', 'MIGRATION_BACKUP_V17_KEY', 'BODYWEIGHT_OLD_LAYOUTS_V17' /* v3.788 (BL-126) */].map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'relocateStampedEntries', 'finishWallSquatMove',
  'finishBodyweightRebuildMove', 'finishBodyweight7Move' /* v3.788 (BL-126) */, 'runMigrations'].map(f => extractFunction(src, f));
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
      accessoryAppendsMovePending = false, wallSquatMovePending = false, bodyweightRebuildMovePending = false, bodyweight7MovePending = false;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${MIG_TABLES.join('\n')}
    const DAYS_PER_WEEK_ORIGINAL = {bodyweight: {days: programs.bodyweight.days}};
    ${MIG_FNS.join('\n')}
    await runMigrations(); ${pending} await finishWallSquatMove(); await finishBodyweightRebuildMove(); await finishBodyweight7Move(); __out = bodyweightRebuildMovePending || bodyweight7MovePending; })()`, ctx);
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

test('criterion 5: stamped entries move to the slot now holding their exercise; Pull-ups and unstamped entries stay; backup first; the stamp becomes 16 (then 17 with v3.788\'s move)', async (assert)=>{
  const s = fixture(), before = fixture();
  assert.strictEqual(await migrate(s), false, 'the move completed');
  assert.strictEqual(s['meta:schemaVersion'], '18', 'v16, then v3.788\'s v17 (BL-126), then v3.978\'s v18 (BL-224, a copy with no move of its own)');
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

test('criterion 7: every other program, and Bodyweight\'s default and 1-6 day plans, are byte-identical (v3.787 hashes)', (assert)=>{
  const c = {}; vm.createContext(c);
  vm.runInContext(extractConst(src, 'programs') + ';this.p=programs;' + extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS') + ';this.v=PROGRAM_DAY_COUNT_VARIANTS;', c);
  // 2026-12-08 (v3.788, BL-126): the 7-day plan is rebuilt too, so the hash now covers every other program,
  // and Bodyweight's default and 1-6 day plans have their own (unchanged since v3.778).
  // 2026-12-20 (v3.839, BL-149): Hybrid Movement is new, so it is left out and every other program still hashes the same.
  const p = {...c.p}; delete p.bodyweight; delete p.hybrid; const v = {...c.v}; delete v.bodyweight; delete v.hybrid;
  assert.ok(Object.keys(p).length > 20, 'anchor: the programs table');
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(p) + JSON.stringify(v)).digest('hex'), 'cbb25386f78ddf2302505eba13039386f7f5c52c97303f17405b7897389eb703');
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify({d: c.p.bodyweight, v: [1, 2, 3, 4, 6].map(n => c.v.bodyweight[n])})).digest('hex'), '88ce08600f071bd0fa57bf631b5ae620a13cb0a3e30a3a784ecddd7926a8f489', 'Bodyweight\'s default and 1-6 day plans unchanged');
});

// ---- v3.788 (BL-126, owner 2026-12-08, backup exported): the 7-day plan --------
// The 6-day plan plus an easy walk-and-mobility Day 7; the 11 names only the old
// 7-day plan brought into the home pools join HOME_POOL_EXTRAS; schema 17 runs
// the same relocation over the v7 keys, after the v16 move. Sabotage: move
// unstamped entries too, and BL-126 criterion 3 fails; drop the 11 names, and
// criterion 2 fails.
test('BL-126 criterion 1: the 7-day plan is the 6-day plan\'s d1-d6, plus a rest-tagged easy Day 7', (assert)=>{
  const r = data(`const b = PROGRAM_DAY_COUNT_VARIANTS.bodyweight; __capture.push({same: ['d1','d2','d3','d4','d5','d6'].every(d => JSON.stringify(b[6].days[d]) === JSON.stringify(b[7].days[d])),
    subs6: Object.values(b[6].days).filter(d => !d.rest).map(d => d.sub).sort(), subs7: Object.values(b[7].days).filter(d => !d.rest).map(d => d.sub).sort(), d7: b[7].days.d7, short: b[7].short});`);
  assert.strictEqual(r.same, true);
  assert.deepStrictEqual(r.subs7, r.subs6);
  assert.strictEqual(r.d7.rest, true); assert.strictEqual(r.d7.plateNum, '—'); assert.strictEqual(r.d7.sub, 'Mobility & Easy Cardio');
  assert.strictEqual(r.short, 'The 6-day plan, plus one deliberately easy recovery day', 'its own line, now true');
});
test('BL-126 criterion 2: both home pools keep exactly their v3.787 members; Dip still offers Triceps Dip, Muscle-up still offers Chin-up', (assert)=>{
  const POOLS = {"bw": ["Bicycle Crunch", "Bird Dog", "Bodyweight Squat", "Bulgarian Split Squat", "Burpees", "Calf Raise", "Cat-Cow Mobility", "Chin-up", "Clamshell", "Decline Push-up", "Deep Squat Hold", "Diamond Push-up", "Glute Bridge", "Hollow Body Hold", "Incline Push-up", "Inverted Row", "Jump Squat", "Mountain Climbers", "Nordic Curl", "Pike Push-up", "Plank", "Pull-ups (or assisted)", "Push-up", "Push-up (partial range)", "Push-up to Plank", "Scapular Retraction", "Side Plank", "Single-Leg Calf Raise", "Single-Leg Glute Bridge", "Single-Leg RDL", "Sit-to-Stand", "Sliding Leg Curl", "Split Squat", "Superman Hold", "Table Row", "Table Row (feet raised)", "Table Row (knees bent)", "Towel Door Row", "Triceps Dip", "Wall Push-up"], "ca": ["Band Dislocates", "Bicycle Crunch", "Bird Dog", "Bodyweight Squat", "Bridge Hold", "Bulgarian Split Squat", "Burpees", "Calf Raise", "Cat-Cow Mobility", "Chin-up", "Clamshell", "Decline Push-up", "Deep Squat Hold", "Diamond Push-up", "Dip (Bar/Ring)", "Dragon Flag", "Front Lever Hold", "Glute Bridge", "Handstand Hold (wall)", "Handstand Hold (wall) (Light)", "Hanging Leg Raise", "Hollow Body Hold", "Incline Push-up", "Inverted Row", "Jump Squat", "L-sit Hold", "Mountain Climbers", "Muscle-up", "Nordic Curl", "Pike Push-up", "Pistol Squat", "Planche Lean", "Plank", "Pull-ups (or assisted)", "Push-up", "Push-up (partial range)", "Push-up to Plank", "Scapular Retraction", "Side Plank", "Single-Leg Calf Raise", "Single-Leg Glute Bridge", "Single-Leg RDL", "Sit-to-Stand", "Sliding Leg Curl", "Split Squat", "Superman Hold", "Table Row", "Table Row (feet raised)", "Table Row (knees bent)", "Towel Door Row", "Triceps Dip", "Wall Push-up"]};
  const r = runSandbox([...TABLES, 'var _homeSwapPools = null;', ...FNS, extractConst(src, 'EXERCISE_SUBS'), extractConst(src, 'HOME_EXERCISE_SUBS_SHARED'), extractConst(src, 'HOME_EXERCISE_SUBS'), extractFunction(src, 'swapOptionsFor')],
    `__capture.push({bw: [...homeSwapPool('bodyweight')].sort(), ca: [...homeSwapPool('calisthenics')].sort(), dip: swapOptionsFor('Dip (Bar/Ring)', 'calisthenics'), mu: swapOptionsFor('Muscle-up', 'calisthenics')});`)[0];
  assert.deepStrictEqual(r.bw, POOLS.bw);
  assert.deepStrictEqual(r.ca, POOLS.ca);
  assert.ok((r.dip || []).includes('Triceps Dip'), JSON.stringify(r.dip));
  assert.ok((r.mu || []).includes('Chin-up'), JSON.stringify(r.mu));
});
const E7 = (date, n) => n ? {date, n, sets: [{weight: null, reps: 10, rpe: null}]} : {date, sets: [{weight: null, reps: 10, rpe: null}]};
const fixture7 = () => ({
  'meta:schemaVersion': '16',
  'ex:bodyweight:v7:d4:1': J(E7('2026-11-03', 'Bulgarian Split Squat')),
  'ex:bodyweight:v7:d6:0': J(E7('2026-11-05', 'Hollow Body Hold')),
  'ex:bodyweight:v7:d2:0': J(E7('2026-11-02', 'Pull-ups (or assisted)')),
  'ex:bodyweight:v7:d4:0': J(E7('2026-10-20', null)),
  'ex:bodyweight:v7:d1:1': J(E7('2026-11-09', 'Pike Push-up')),
  'ex:bodyweight:v7:d1:2': J(E7('2026-11-09', 'Decline Push-up')),
  'exercise-sub:bodyweight:v7:d1:0': 'Wall Push-up', 'exercise-sub:bodyweight:v7:d2:0': 'Chin-up',
});
test('BL-126 criteria 3 and 4: stamped v7 entries move to the slot now holding them; Pull-ups, unstamped and the edge-case Pike stay; backup first; the stamp becomes 17; swaps follow the rule', async (assert)=>{
  const s = fixture7(), before = fixture7();
  assert.strictEqual(await migrate(s), false, 'the move completed');
  assert.strictEqual(s['meta:schemaVersion'], '18'); // v3.978 (BL-224): the chain ends at v18
  assert.deepStrictEqual(JSON.parse(s['ex:bodyweight:v7:d5:0']).map(e => e.n), ['Bulgarian Split Squat'], 'old d4:1 -> Lower B d5:0');
  assert.deepStrictEqual(JSON.parse(s['ex:bodyweight:v7:d3:0']).map(e => e.n), ['Hollow Body Hold'], 'old d6:0 -> Core & Mobility d3:0');
  assert.strictEqual(s['ex:bodyweight:v7:d2:0'], before['ex:bodyweight:v7:d2:0'], 'Pull-ups (no longer written) stays');
  assert.strictEqual(s['ex:bodyweight:v7:d4:0'], before['ex:bodyweight:v7:d4:0'], 'unstamped stays');
  assert.strictEqual(s['ex:bodyweight:v7:d1:1'], before['ex:bodyweight:v7:d1:1'], 'edge case 1: Pike stays, as Decline holds its new slot\'s date');
  assert.strictEqual(s['exercise-sub:bodyweight:v7:d1:0'], 'Wall Push-up', 'Push-up is still d1:0: its swap stays');
  assert.strictEqual(s['exercise-sub:bodyweight:v7:d2:0'], undefined, 'a swap at a changed slot goes');
  const backup = JSON.parse(s['migration-backup-v17']);
  assert.strictEqual(backup['ex:bodyweight:v7:d4:1'], before['ex:bodyweight:v7:d4:1']);
  assert.strictEqual(backup['ex:bodyweight:v7:d5:0'], null, 'the destination didn\'t exist');
});
test('BL-126 criterion 5: a failed backup moves nothing and holds the stamp at 16; the next run completes; a second run is a no-op', async (assert)=>{
  const s = fixture7(), before = JSON.stringify(fixture7());
  // The backup key's write fails once: nothing moves, the stamp stays 16, the move stays pending.
  assert.strictEqual(await migrate(s, `{ const set = window.storage.set; let once = true; window.storage.set = async (k, v) => { if(k === 'migration-backup-v17' && once){ once = false; throw new Error('quota'); } return set(k, v); }; }`), true, 'still pending');
  const { ['meta:schemaVersion']: stamp, ...rest } = s; const { ['meta:schemaVersion']: _b, ...restBefore } = JSON.parse(before);
  assert.strictEqual(stamp, '16');
  assert.deepStrictEqual(rest, restBefore, 'nothing moved');
  assert.strictEqual(await migrate(s), false, 'the next launch completes it');
  assert.strictEqual(s['meta:schemaVersion'], '18'); // v3.978 (BL-224): the chain ends at v18
  const once = JSON.stringify(s);
  await migrate(s);
  assert.strictEqual(JSON.stringify(s), once, 'a second run is a no-op');
});
test('BL-126: init runs the v17 move once, right after the v16 move', (assert)=>{
  const init = src.slice(src.indexOf('(async function init(){'));
  const sixteen = init.search(/await finishBodyweightRebuildMove\(\);/), seventeen = init.search(/await finishBodyweight7Move\(\);/);
  assert.ok(sixteen > 0 && seventeen > sixteen);
  assert.strictEqual((init.match(/await finishBodyweight7Move\(\);/g) || []).length, 1);
});

run();
