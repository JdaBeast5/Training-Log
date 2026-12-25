'use strict';
// Behavioral coverage for the exercise substitution engine — exKey,
// subSelectionKey, applyExerciseSubs, subVariantOf, and a data-integrity
// check over EXERCISE_SUBS itself. Tier 1: this table drives real key
// generation (independent per-substitute history), so a bad entry doesn't
// just look wrong, it can misfile logged data.
const { exKeyChunks, readIndexSource, extractFunction, extractConst, runSandbox, runSandboxAsync, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();

const staticChunks = [
  extractConst(src, 'EXERCISE_SUBS'),
  extractFunction(src, 'slugifyExerciseName'),
  `var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeMedicalStyle = 'diabetes';`,
  ...exKeyChunks(src), /* 2026-11-30 (v3.709, BL-52): exKey's helpers */
  extractFunction(src, 'exKey'),
  extractFunction(src, 'subSelectionKey'),
  extractFunction(src, 'subVariantOf'),
  // 2026-12-07 (v3.766, BL-44): applyExerciseSubs accepts the picker's list (listedSubsFor: BL-111's
  // home lists, then the ladder's rungs) as well as EXERCISE_SUBS.
  ...['PROGRESSION_LADDERS', 'HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'HOME_EXERCISE_SUBS_SHARED', 'HOME_EXERCISE_SUBS'].map(n => extractConst(src, n)), 'var _homeSwapPools = null;',
  ...['homeSwapPool', 'swapOptionsFor', 'ladderOf', 'listedSubsFor'].map(f => extractFunction(src, f)),
];

const { test, run } = makeRunner('test-exercise-substitution.js');

test('exKey with no substitute active returns byte-for-byte the same key as before the feature existed', (assert)=>{
  const [plain, combat, cycling, medical] = runSandbox(staticChunks, `
    __capture.push(exKey('strength', 'd1', 0));
    __capture.push(exKey('combat', 'd1', 2));
    __capture.push(exKey('cycling', 'd1', 1));
    __capture.push(exKey('medical', 'd2', 0));
  `);
  assert.strictEqual(plain, 'ex:strength:d1:0');
  assert.strictEqual(combat, 'ex:combat:boxing:d1:2');
  assert.strictEqual(cycling, 'ex:cycling:road:d1:1');
  assert.strictEqual(medical, 'ex:medical:diabetes:d2:0');
});

test('exKey with a substitute active gets a distinct :sub: suffix, so the two never collide', (assert)=>{
  const [withSub, withoutSub] = runSandbox(staticChunks, `
    __capture.push(exKey('strength', 'd1', 0, 'Front Squat'));
    __capture.push(exKey('strength', 'd1', 0));
  `);
  assert.strictEqual(withSub, 'ex:strength:d1:0:sub:front-squat');
  assert.notStrictEqual(withSub, withoutSub);
});

test('subVariantOf returns the substitute name only when __isSubbed is set', (assert)=>{
  const [subbed, notSubbed] = runSandbox(staticChunks, `
    __capture.push(subVariantOf({name:'Front Squat', __isSubbed:true}));
    __capture.push(subVariantOf({name:'Back Squat'}));
  `);
  assert.strictEqual(subbed, 'Front Squat');
  assert.strictEqual(notSubbed, null); // JSON round-trip turns undefined into null
});

function withMockStorage(selections){
  return `
    var window = {
      storage: {
        get: async (key)=>{
          if(Object.prototype.hasOwnProperty.call(${JSON.stringify(selections)}, key)){
            return { value: ${JSON.stringify(selections)}[key] };
          }
          return null;
        },
      },
    };
  `;
}

test('applyExerciseSubs swaps in the stored substitute and tags __originalName/__isSubbed', async (assert)=>{
  const chunks = [
    withMockStorage({ 'exercise-sub:strength:d1:0': 'Front Squat' }),
    ...staticChunks,
    extractFunction(src, 'slotIdOf') /* v3.561 (BL-72) */, extractFunction(src, 'applyExerciseSubs'),
  ];
  const [exercises] = await runSandboxAsync(chunks, `
    var exercises = [{name:'Back Squat', sets:3}];
    await applyExerciseSubs(exercises, 'strength', 'd1');
    __capture.push(exercises);
  `);
  assert.strictEqual(exercises[0].name, 'Front Squat');
  assert.strictEqual(exercises[0].__originalName, 'Back Squat');
  assert.strictEqual(exercises[0].__isSubbed, true);
  assert.strictEqual(exercises[0].sets, 3, 'other fields on the exercise must survive the swap');
});

test('applyExerciseSubs leaves a slot alone when no substitute is stored', async (assert)=>{
  const chunks = [withMockStorage({}), ...staticChunks, extractFunction(src, 'slotIdOf') /* v3.561 (BL-72) */, extractFunction(src, 'applyExerciseSubs')];
  const [exercises] = await runSandboxAsync(chunks, `
    var exercises = [{name:'Back Squat'}];
    await applyExerciseSubs(exercises, 'strength', 'd1');
    __capture.push(exercises);
  `);
  assert.strictEqual(exercises[0].name, 'Back Squat');
  assert.strictEqual(exercises[0].__isSubbed, undefined);
});

// 2026-11-30 (v3.708, BL-92): custom rows are swapped now (the BL-92 block
// below); this case keeps its fixture: a custom Back Squat keys by c-back-squat,
// so selections stored at :0/:1 are not its own and it stays as it is.
test('applyExerciseSubs never touches body-goal-focus additions, and a custom row only reads its own c- key', async (assert)=>{
  const chunks = [
    withMockStorage({ 'exercise-sub:strength:d1:0': 'Front Squat', 'exercise-sub:strength:d1:1': 'Front Squat' }),
    ...staticChunks,
    extractFunction(src, 'slotIdOf') /* v3.561 (BL-72) */, extractFunction(src, 'applyExerciseSubs'),
  ];
  const [exercises] = await runSandboxAsync(chunks, `
    var exercises = [
      {name:'Back Squat', isCustom:true},
      {name:'Back Squat', isBodyGoalFocus:true},
    ];
    await applyExerciseSubs(exercises, 'strength', 'd1');
    __capture.push(exercises);
  `);
  assert.strictEqual(exercises[0].name, 'Back Squat');
  assert.strictEqual(exercises[1].name, 'Back Squat');
});

test('applyExerciseSubs skips slots whose exercise has no entry in EXERCISE_SUBS at all', async (assert)=>{
  const chunks = [
    withMockStorage({ 'exercise-sub:strength:d1:0': 'Something Else' }),
    ...staticChunks,
    extractFunction(src, 'slotIdOf') /* v3.561 (BL-72) */, extractFunction(src, 'applyExerciseSubs'),
  ];
  const [exercises] = await runSandboxAsync(chunks, `
    var exercises = [{name:'Totally Made Up Exercise'}];
    await applyExerciseSubs(exercises, 'strength', 'd1');
    __capture.push(exercises);
  `);
  assert.strictEqual(exercises[0].name, 'Totally Made Up Exercise');
  assert.strictEqual(exercises[0].__isSubbed, undefined);
});

// --- Data-integrity check over the 88-entry EXERCISE_SUBS table itself ---
test('every EXERCISE_SUBS entry has exactly 2 distinct alternates, and never lists itself', (assert)=>{
  const [entries] = runSandbox(staticChunks, `
    __capture.push(Object.entries(EXERCISE_SUBS).map(([name, alts])=> ({name, alts})));
  `);
  assert.ok(entries.length >= 80, `expected at least 80 entries, got ${entries.length}`);
  for(const {name, alts} of entries){
    assert.strictEqual(alts.length, 2, `${name}: expected exactly 2 alternates, got ${alts.length}`);
    assert.notStrictEqual(alts[0], alts[1], `${name}: the two alternates must be distinct`);
    assert.ok(!alts.includes(name), `${name}: must not list itself as its own alternate`);
  }
});

// ---- v3.534 (BL-73): a stored substitute applies only if it is listed for
// the slot's current exercise (real applyExerciseSubs, real EXERCISE_SUBS).
async function subsRun(store, exercises){
  const [out] = await runSandboxAsync([withMockStorage(store), ...staticChunks, extractFunction(src, 'slotIdOf') /* v3.561 (BL-72) */, extractFunction(src, 'applyExerciseSubs')], `
    var exercises = ${JSON.stringify(exercises)};
    await applyExerciseSubs(exercises, 'strength', 'd1');
    __capture.push(exercises);`);
  return out;
}

test('BL-73 criterion 1: a stored name that is not listed for the slot\'s exercise is not applied (Front Squat on Bench Press)', async (assert)=>{
  const [ex] = await subsRun({ 'exercise-sub:strength:d1:0': 'Front Squat' }, [{name:'Bench Press', sets:'3×8'}]);
  assert.strictEqual(ex.name, 'Bench Press');
  assert.strictEqual(ex.__isSubbed, undefined);
  assert.strictEqual(ex.__originalName, undefined);
});

test('BL-73 criterion 2: a listed substitute still applies exactly as before (Incline DB Press for Bench Press)', async (assert)=>{
  const [ex] = await subsRun({ 'exercise-sub:strength:d1:0': 'Incline DB Press' }, [{name:'Bench Press', sets:'3×8'}]);
  assert.strictEqual(ex.name, 'Incline DB Press');
  assert.strictEqual(ex.__originalName, 'Bench Press');
  assert.strictEqual(ex.__isSubbed, true);
  assert.strictEqual(ex.sets, '3×8');
});

test('BL-73: nothing stored is deleted; the unlisted choice is still in storage after the read', async (assert)=>{
  const [r] = await runSandboxAsync([withMockStorage({ 'exercise-sub:strength:d1:0': 'Front Squat' }), ...staticChunks, extractFunction(src, 'slotIdOf') /* v3.561 (BL-72) */, extractFunction(src, 'applyExerciseSubs')], `
    await applyExerciseSubs([{name:'Bench Press'}], 'strength', 'd1');
    const got = await window.storage.get('exercise-sub:strength:d1:0');
    __capture.push(got && got.value);`);
  assert.strictEqual(r, 'Front Squat');
});

test('BL-73 sabotage anchor: exactly one applyExerciseSubs swap site', (assert)=>{
  const body = extractFunction(src, 'applyExerciseSubs').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  // 2026-12-20 (v3.840, BL-153): + the condition swap (Jefferson Curl -> Single-Leg RDL with osteoporosis), a second, deliberate site after the stored one.
  assert.strictEqual((body.match(/__isSubbed: true/g) || []).length, 2, 'the stored swap and the condition swap');
  assert.strictEqual((body.match(/__conditionSwap: rule\.condition/g) || []).length, 1, 'the second site is the condition swap');
});

// ---- v3.570 (BL-60, audit D-9): substitutes keep the same muscle and joint.
// Real EXERCISE_SUBS, SUBSTITUTION_MAP, MUSCLE_GROUP_MAP, exerciseInfo,
// EXERCISE_REGION_OVERRIDE, CATEGORY_TO_REGIONS, regionsForExercise and
// applyExerciseSubs.
// Sabotage: restore the Tibialis pair and criterion 1 fails; drop the
// region-override lines and criterion 3 fails.
const BL60 = [extractConst(src, 'exerciseInfo'), extractConst(src, 'EXERCISE_SUBS'), extractConst(src, 'SUBSTITUTION_MAP'), extractConst(src, 'MUSCLE_GROUP_MAP'),
  extractConst(src, 'EXERCISE_REGION_OVERRIDE'), extractConst(src, 'CATEGORY_TO_REGIONS'), extractFunction(src, 'regionsForExercise')];
// Every cross-group pair left at v3.528 after this item's three fixes (spec, measured).
const CROSS_ALLOWED = ['Close-Grip Bench Press -> Dip (Bar/Ring)', 'Dip (Bar/Ring) -> Close-Grip Bench Press', 'Skull Crushers -> Close-Grip Bench Press',
  'Clean & Jerk -> Push Press', 'Clean Pull -> Deadlift', 'Snatch Pull -> Deadlift', 'Jerk Dip Squat -> Push Press', 'Jerk Dip Squat -> Front Squat',
  'Overhead Squat -> Front Squat', 'Power Clean -> Front Squat',
  // 2026-11-16 (v3.583, BL-59, D-8): Band Dislocates moves to `core` (the audit's table), so its
  // swaps with the shoulder moves cross groups now. The pairing itself is flagged for the auditor.
  'Band Dislocates -> Face Pull', 'Face Pull -> Band Dislocates', 'Rear Delt Fly -> Band Dislocates',
  // 2026-12-08 (v3.784, BL-122): Dip (Bar/Ring) moves to `push` (Chest & Shoulders), so its swaps with Triceps Dip (arms) cross groups.
  'Dip (Bar/Ring) -> Triceps Dip', 'Triceps Dip -> Dip (Bar/Ring)',
  // 2026-12-14 (v3.816, BL-143): Farmer's Carry (a loaded carry) is the grip and trap work Shrug and Dead Hang stand for.
  "Shrug -> Farmer's Carry", "Dead Hang -> Farmer's Carry",
  // 2026-12-20 (v3.845, BL-156): Plyo Push-up is `throw` (Full Body / Power) now; the card keeps its swap list as it was.
  'Plyo Push-up -> Push-up', 'Plyo Push-up -> Push Press'];

test('BL-60 criterion 1: every EXERCISE_SUBS target shares its original\'s muscle group, except the named allowlist (the sweep prints any other pair)', (assert)=>{
  const [r] = runSandbox(BL60, `
    const g = (n) => MUSCLE_GROUP_MAP[(exerciseInfo[n] || {}).category];
    const cross = []; let n = 0;
    for(const [k, v] of Object.entries(EXERCISE_SUBS)) for(const t of v){ n++; if(g(k) !== g(t)) cross.push(k + ' -> ' + t); }
    __capture.push({n, cross, tib: EXERCISE_SUBS['Tibialis Raise'], calf: EXERCISE_SUBS['Calf Raise'], scalf: EXERCISE_SUBS['Standing Calf Raise'], carry: EXERCISE_SUBS['Farmers Carry (Heavy)']});`);
  assert.ok(r.n > 100, 'anchor: pairs swept ' + r.n);
  assert.deepStrictEqual(r.cross.filter(c => !CROSS_ALLOWED.includes(c)), []);
  assert.deepStrictEqual([r.tib, r.calf, r.scalf, r.carry], [['Heel Walk', 'Banded Dorsiflexion'], ['Standing Calf Raise', 'Single-Leg Calf Raise'], ['Calf Raise', 'Single-Leg Calf Raise'], ['Suitcase Carry', "Farmer's Carry"]]);
});

test('BL-60 criterion 2: every SUBSTITUTION_MAP alternative and every EXERCISE_SUBS target has an exerciseInfo entry with at least 3 cues (Neck Bridges, a v3.564 swap-back, has 4)', (assert)=>{
  const [r] = runSandbox(BL60, `
    const names = new Set();
    for(const v of Object.values(SUBSTITUTION_MAP)) for(const a of v.alts) names.add(a);
    for(const v of Object.values(EXERCISE_SUBS)) for(const t of v) names.add(t);
    __capture.push({n: names.size, bad: [...names].filter(n => !exerciseInfo[n] || (exerciseInfo[n].cues || []).length < 3)});`);
  assert.ok(r.n > 100, 'anchor: names checked ' + r.n);
  assert.deepStrictEqual(r.bad, []);
});

test('BL-60 criterion 3: regionsForExercise flags Ankle/Foot and Shins for Single-Leg Calf Raise, Heel Walk and Banded Dorsiflexion', (assert)=>{
  const [r] = runSandbox(BL60, `__capture.push(['Single-Leg Calf Raise', 'Heel Walk', 'Banded Dorsiflexion'].map(n => regionsForExercise(n, exerciseInfo[n].category)));`);
  for(const regions of r) assert.deepStrictEqual(regions, ['Ankle/Foot', 'Shins']);
});

test('BL-60 criteria 4 and 5: a stored Leg Press on a Calf Raise slot no longer applies (and is not deleted); a stored Single-Leg Calf Raise does', async (assert)=>{
  const [old] = await subsRun({ 'exercise-sub:strength:d1:0': 'Leg Press' }, [{name:'Calf Raise', sets:'3×12-15'}]);
  assert.strictEqual(old.name, 'Calf Raise');
  assert.strictEqual(old.__isSubbed, undefined);
  const [kept] = await runSandboxAsync([withMockStorage({ 'exercise-sub:strength:d1:0': 'Leg Press' }), ...staticChunks, extractFunction(src, 'slotIdOf'), extractFunction(src, 'applyExerciseSubs')], `
    await applyExerciseSubs([{name:'Calf Raise'}], 'strength', 'd1');
    const got = await window.storage.get('exercise-sub:strength:d1:0'); __capture.push(got && got.value);`);
  assert.strictEqual(kept, 'Leg Press', 'the stored value stays');
  const [now] = await subsRun({ 'exercise-sub:strength:d1:0': 'Single-Leg Calf Raise' }, [{name:'Calf Raise', sets:'3×12-15'}]);
  assert.deepStrictEqual([now.name, now.__originalName, now.__isSubbed], ['Single-Leg Calf Raise', 'Calf Raise', true]);
});

// ---- BL-92 custom rows (v3.708) --------------------------------------------
const SUB_CHUNKS = extra => [withMockStorage(extra), ...staticChunks, extractFunction(src, 'slotIdOf'), extractFunction(src, 'applyExerciseSubs')];
const [BENCH_SUBS] = runSandbox(staticChunks, `__capture.push(EXERCISE_SUBS['Bench Press'] || [])`);
const LISTED = BENCH_SUBS[0];

test('BL-92 criterion 1: a custom Bench Press swaps to its stored, listed substitute; its key stays c-bench-press', async (assert)=>{
  assert.ok(LISTED, 'anchor: Bench Press has listed substitutes');
  const [r] = await runSandboxAsync(SUB_CHUNKS({ 'exercise-sub:custom:x:d1:c-bench-press': LISTED }), `
    var exercises = [{name:'Squat'}, {name:'Row'}, {name:'A'}, {name:'B'}, {name:'C'}, {name:'D'}, {name:'Bench Press', sets:'3×8', isCustom:true}];
    await applyExerciseSubs(exercises, 'custom:x', 'd1');
    __capture.push({row: exercises[6], slot: slotIdOf(exercises[6], 6)});
  `);
  assert.strictEqual(r.row.name, LISTED);
  assert.strictEqual(r.row.__originalName, 'Bench Press');
  assert.strictEqual(r.row.__isSubbed, true);
  assert.strictEqual(r.row.isCustom, true, 'still a custom row');
  assert.strictEqual(r.row.sets, '3×8');
  assert.strictEqual(r.slot, 'c-bench-press');
});

test('BL-92 criterion 2: a stored choice not listed for Bench Press leaves the custom row as it is (BL-73)', async (assert)=>{
  const [row] = await runSandboxAsync(SUB_CHUNKS({ 'exercise-sub:custom:x:d1:c-bench-press': 'Back Squat' }), `
    var exercises = [{name:'Bench Press', isCustom:true}];
    await applyExerciseSubs(exercises, 'custom:x', 'd1');
    __capture.push(exercises[0]);
  `);
  assert.ok(!BENCH_SUBS.includes('Back Squat'), 'anchor: not listed');
  assert.strictEqual(row.name, 'Bench Press');
  assert.strictEqual(row.__isSubbed, undefined);
});

test('BL-92 criterion 3: a custom name with no EXERCISE_SUBS entry is unchanged, and storage is never read for it', async (assert)=>{
  const [r] = await runSandboxAsync(SUB_CHUNKS({ 'exercise-sub:custom:x:d1:c-zercher-hold-thing': 'Bench Press' }), `
    var reads = 0; const realGet = window.storage.get; window.storage.get = async k => { reads++; return realGet(k); };
    var exercises = [{name:'Zercher Hold Thing', isCustom:true}];
    await applyExerciseSubs(exercises, 'custom:x', 'd1');
    __capture.push({row: exercises[0], reads});
  `);
  assert.strictEqual(r.row.name, 'Zercher Hold Thing');
  assert.strictEqual(r.reads, 0);
});

test('BL-92 criterion 4: a body-goal focus row is still never swapped, even with its own listed selection', async (assert)=>{
  const [row] = await runSandboxAsync(SUB_CHUNKS({ 'exercise-sub:custom:x:d1:f-bench-press': LISTED }), `
    var exercises = [{name:'Bench Press', isBodyGoalFocus:true}];
    await applyExerciseSubs(exercises, 'custom:x', 'd1');
    __capture.push(exercises[0]);
  `);
  assert.strictEqual(row.name, 'Bench Press');
});

// ---- v3.738 (BL-111): home programs swap to home exercises -------------------
// Real openExerciseSubModal over the real modal markup, swapOptionsFor and
// homeSwapPool over the real programs / PROGRAM_DAY_COUNT_VARIANTS / EXERCISE_SUBS
// tables, applyExerciseSubs, and suggestSubstitute with the real
// SUBSTITUTION_MAP. Sabotage: drop the pool filter in swapOptionsFor, and the
// sweep and the Push-up criterion fail.
const SWAP_CHUNKS = [extractConst(src, 'programs'), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS'), extractConst(src, 'EXERCISE_SUBS'),
  ...['HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'HYBRID_POOL_EXTRAS', 'SUBSTITUTION_MAP' /* 2026-12-20 (v3.842, BL-151) */, 'HOME_EXERCISE_SUBS_SHARED', 'HOME_EXERCISE_SUBS'].map(n => extractConst(src, n)), 'let _homeSwapPools = null;',
  extractConst(src, 'DAYS_PER_WEEK_PROGRAMS'), extractConst(src, 'DAYS_PER_WEEK_STYLE_CONTAINERS'), ...exKeyChunks(src, {consts: false}), ...['homeSwapPool', 'swapOptionsFor', 'slugifyExerciseName', 'slotIdOf', 'exKey', 'subSelectionKey', 'subVariantOf', 'normalizeExEntry', 'getExLog',
    'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'openExerciseSubModal', 'applyExerciseSubs',
    'ladderOf', 'listedSubsFor'].map(f => extractFunction(src, f)), extractConst(src, 'PROGRESSION_LADDERS')]; // ladderOf, listedSubsFor: 2026-12-07 (v3.766, BL-44)
function picker(program, store = {}){
  const { window: w } = runJsdom('<div id="subModalOverlay"><div id="subModalTitle"></div><div id="subModalOptions"></div></div>', `
    var activeProgram = ${JSON.stringify(program)}, activeDay = 'd1', activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    var subModalCurrentIdx = null; var __store = ${JSON.stringify(store)};
    window.storage = {get: async (k) => (k in __store ? {key: k, value: __store[k]} : null), set: async () => {}, delete: async () => {}};
    function icon(){ return ''; } function escapeHtml(t){ return String(t); } function closeExerciseSubModal(){}
    function entriesForExercise(l){ return l; } function formatLastLoggedSummary(){ return ''; }`, SWAP_CHUNKS);
  const options = async (ex, idx = 0) => { w.document.getElementById('subModalOptions').innerHTML = ''; await w.openExerciseSubModal(idx, ex); return [...w.document.querySelectorAll('.sub-option')].map(el => el.dataset.name); };
  return { w, options };
}

test('BL-111 criterion 1 (sweep): on Bodyweight and Calisthenics, every option the real picker lists for every exercise on every day (and day-count variant) is in that program\'s pool', async (assert)=>{
  const counts = {};
  for(const program of ['bodyweight', 'calisthenics']){
    const p = picker(program);
    const days = p.w.eval(`(() => { const out = []; const add = days => Object.values(days || {}).forEach(d => (d.exercises || []).forEach(e => e && e.name && out.push(e))); add(programs[${JSON.stringify(program)}].days); Object.values(PROGRAM_DAY_COUNT_VARIANTS[${JSON.stringify(program)}] || {}).forEach(v => add(v && v.days)); return JSON.stringify(out); })()`);
    const pool = new Set(JSON.parse(p.w.eval(`JSON.stringify([...homeSwapPool(${JSON.stringify(program)})])`)));
    let rows = 0, listed = 0;
    for(const ex of JSON.parse(days)){
      rows++;
      if(!p.w.swapOptionsFor(ex.name, program)) continue;
      const opts = await p.options(ex);
      listed++;
      // 2026-12-07 (v3.766, BL-44): a ladder's rungs follow the home list, pool or not (the amendment's criterion 5).
      const ladder = p.w.eval(`JSON.stringify(ladderOf(${JSON.stringify(ex.name)}) || [])`);
      for(const o of opts) assert.ok(pool.has(o) || JSON.parse(ladder).includes(o), `${program}: ${ex.name} lists ${o}`);
    }
    counts[program] = {rows, listed};
  }
  // The rows checked (each day's rows, default and variants) and the pickers that opened.
  // 2026-12-07 (v3.739, BL-112): Clamshell and Single-Leg Calf Raise joined the pool (the home
  // body-goal rows), so Calf Raise swaps to Single-Leg Calf Raise: 5 more pickers on each (v3.738: 71 / 47).
  // 2026-12-07 (v3.778, BL-119): Bodyweight rebuilt (more rows, fewer of them with listed swaps): 118/76 -> 131/68.
  // 2026-12-08 (v3.788, BL-126): the 7-day plan rebuilt as the 6-day plan plus an easy day: 131/68 -> 135/65.
  assert.deepStrictEqual(counts, {bodyweight: {rows: 135, listed: 65}, calisthenics: {rows: 103, listed: 52}});
});

test('BL-111 criterion 2: Bodyweight Push-up lists Default, Decline Push-up and Wall Push-up, not Bench Press; Pull-ups (or assisted) never lists Lat Pulldown', async (assert)=>{
  const p = picker('bodyweight');
  // 2026-12-07 (v3.766, BL-44): then the push-up ladder's other rungs, easiest first (its amended criterion 5).
  assert.deepStrictEqual(await p.options({name: 'Push-up', sets: '3×10'}), ['Push-up', 'Decline Push-up', 'Wall Push-up', 'Diamond Push-up', 'Knee Push-up', 'Incline Push-up']); // v3.775 (BL-118): + Diamond Push-up
  const pull = await p.options({name: 'Pull-ups (or assisted)', sets: '3×AMRAP'});
  assert.ok(!pull.includes('Lat Pulldown'), pull.join(', '));
  // 2026-12-07 (v3.766, BL-44): then the pull-up ladder's easier rung.
  assert.deepStrictEqual(pull, ['Pull-ups (or assisted)', 'Chin-up', 'Inverted Row', 'Negative Pull-up']);
  assert.deepStrictEqual(await picker('calisthenics').options({name: 'Triceps Dip', sets: '3×10'}), ['Triceps Dip', 'Dip (Bar/Ring)', 'Push-up']);
  // A name left with nothing (Bulgarian Split Squat's swaps are gym moves) has no swap icon there.
  // 2026-12-07 (v3.739, BL-112): Calf Raise now keeps Single-Leg Calf Raise (in the pool since BL-112).
  assert.strictEqual(p.w.swapOptionsFor('Bulgarian Split Squat', 'bodyweight'), null);
  assert.deepStrictEqual([...p.w.swapOptionsFor('Calf Raise', 'bodyweight')], ['Single-Leg Calf Raise']);
});

test('BL-111 criterion 3: on strength, Push-up still lists Bench Press and Decline Push-up (unchanged)', async (assert)=>{
  // 2026-12-07 (v3.766, BL-44): the library swaps are unchanged and lead; the ladder's rungs follow (its criterion 1).
  assert.deepStrictEqual(await picker('strength').options({name: 'Push-up', sets: '3×10'}), ['Push-up', 'Bench Press', 'Decline Push-up', 'Wall Push-up', 'Knee Push-up', 'Incline Push-up']);
});

// ---- v3.842 (BL-151): Hybrid Movement's kit tiers, through BL-111's pools ----
// Sabotage: leave 'hybrid' out of HOME_SWAP_PROGRAMS, and criterion 1 shows the library-wide list.
test('BL-151 criterion 1: on Hybrid, Table Row lists Pull-ups (or assisted) and Inverted Row; on Bodyweight it is unchanged', async (assert)=>{
  const p = picker('hybrid');
  assert.deepStrictEqual([...p.w.swapOptionsFor('Table Row', 'hybrid')], ['Pull-ups (or assisted)', 'Inverted Row']);
  assert.ok([...p.w.swapOptionsFor('Table Row', 'bodyweight')].includes('Towel Door Row'), 'Bodyweight keeps its home list');
  assert.deepStrictEqual([...p.w.swapOptionsFor('Goblet Squat', 'hybrid')], ['Double Kettlebell Front Squat', 'Front Squat']);
  assert.deepStrictEqual([...p.w.swapOptionsFor("Farmer's Carry", 'hybrid')], ['Suitcase Carry']);
  const opts = await p.options({name: 'Kettlebell Row', sets: '4×8-12/side'});
  assert.deepStrictEqual(opts.slice(0, 3), ['Kettlebell Row', 'Chin-up', 'Chest-Supported Row'], 'the real picker');
});

test('BL-151 criterion 2: a stored Pull-ups (or assisted) on the Hybrid Table Row slot applies, under its :sub: key', async (assert)=>{
  const p = picker('hybrid');
  const r = await p.w.eval(`(async () => { const list = programs.hybrid.days.d5.exercises.map(e => ({...e})); const at = list.findIndex(e => e.name === 'Table Row');
    __store[subSelectionKey('hybrid', 'd5', slotIdOf(list[at], at))] = 'Pull-ups (or assisted)';
    await applyExerciseSubs(list, 'hybrid', 'd5'); return JSON.stringify({ex: list[at], at, key: exKey('hybrid', 'd5', at, subVariantOf(list[at]))}); })()`);
  const { ex, at, key } = JSON.parse(r);
  assert.strictEqual(ex.name, 'Pull-ups (or assisted)');
  assert.strictEqual(ex.__isSubbed, true);
  assert.strictEqual(key, `ex:hybrid:d5:${at}:sub:pull-ups-or-assisted`);
});

test('BL-151 criterion 3 (sweep): no Hybrid swap list, on any day of any plan, holds a name outside the Hybrid pool', async (assert)=>{
  const p = picker('hybrid');
  const r = JSON.parse(p.w.eval(`(() => { const pool = homeSwapPool('hybrid'); const out = {rows: 0, listed: 0, bad: []};
    const add = days => Object.values(days || {}).forEach(d => (d.exercises || []).forEach(e => { out.rows++; const l = swapOptionsFor(e.name, 'hybrid'); if(!l) return; out.listed++; l.forEach(n => { if(!pool.has(n)) out.bad.push(e.name + ' -> ' + n); }); }));
    add(programs.hybrid.days); Object.values(PROGRAM_DAY_COUNT_VARIANTS.hybrid || {}).forEach(v => add(v.days));
    return JSON.stringify(out); })()`));
  assert.ok(r.rows > 100 && r.listed > 20, JSON.stringify(r));
  assert.deepStrictEqual(r.bad, []);
});

test('BL-151 review: no Hybrid row that had swaps at v3.841 loses them; Care\'s injury swaps still resolve on Hybrid; the Nordic intro dose is the row as written', async (assert)=>{
  const p = picker('hybrid');
  const r = JSON.parse(p.w.eval(`(() => { const names = new Set(); const add = days => Object.values(days || {}).forEach(d => (d.exercises || []).forEach(e => names.add(e.name)));
    add(programs.hybrid.days); Object.values(PROGRAM_DAY_COUNT_VARIANTS.hybrid || {}).forEach(v => add(v.days));
    const lost = [...names].filter(n => (EXERCISE_SUBS[n] || []).length && !swapOptionsFor(n, 'hybrid'));
    const nordic = []; add(programs.hybrid.days); Object.values(programs.hybrid.days).forEach(d => (d.exercises || []).forEach(e => { if(e.name === 'Nordic Curl') nordic.push(e.sets); }));
    return JSON.stringify({lost, suitcase: swapOptionsFor('Suitcase Carry', 'hybrid'), kbRow: swapOptionsFor('Kettlebell Row', 'hybrid'), nordic}); })()`));
  assert.deepStrictEqual(r.lost, [], 'rows whose swap button would vanish');
  assert.deepStrictEqual(r.suitcase, ["Farmer's Carry"]);
  assert.ok(r.kbRow.includes('Table Row'));
  assert.deepStrictEqual(r.nordic, ['2×3-5'], 'the same as LADDER_INTRO_DOSES (2×3-5), so the intro dose changes nothing on Hybrid');
  // Care's injury swap for every category is the same on Hybrid as with no pool (before BL-151, Hybrid had none).
  const care = JSON.parse(p.w.eval(`JSON.stringify(Object.keys(SUBSTITUTION_MAP).map(c => { const pool = homeSwapPool('hybrid'); const sub = SUBSTITUTION_MAP[c]; return [c, sub.alts.find(a => pool.has(a)) || null, sub.alts[0]]; }))`));
  for(const [c, got, want] of care) assert.strictEqual(got, want, c);
});

test('BL-151 criterion 4: the Bodyweight and Calisthenics pools are unchanged by the Hybrid pool', async (assert)=>{
  const p = picker('bodyweight');
  const sizes = JSON.parse(p.w.eval(`JSON.stringify({bw: homeSwapPool('bodyweight').size, cal: homeSwapPool('calisthenics').size, bwHasKb: homeSwapPool('bodyweight').has('Kettlebell Row'), calHasFront: homeSwapPool('calisthenics').has('Front Squat')})`));
  assert.strictEqual(sizes.bwHasKb, false);
  assert.strictEqual(sizes.calHasFront, false);
  assert.ok(sizes.bw > 0 && sizes.cal > sizes.bw, JSON.stringify(sizes));
});

test('BL-111 criterion 4: a stored "Lat Pulldown" on Bodyweight\'s pull slot still applies, with its :sub: key', async (assert)=>{
  const p = picker('bodyweight', {'exercise-sub:bodyweight:d1:0': 'Lat Pulldown'});
  const r = await p.w.eval(`(async () => { const list = [{name: 'Pull-ups (or assisted)', sets: '3×AMRAP'}]; await applyExerciseSubs(list, 'bodyweight', 'd1'); return JSON.stringify({ex: list[0], key: exKey('bodyweight', 'd1', 0, subVariantOf(list[0]))}); })()`);
  const { ex, key } = JSON.parse(r);
  assert.strictEqual(ex.name, 'Lat Pulldown');
  assert.strictEqual(ex.__isSubbed, true);
  assert.strictEqual(key, 'ex:bodyweight:d1:0:sub:lat-pulldown');
});

test('BL-111 criterion 5: suggestSubstitute: a pull on Bodyweight is Scapular Retraction, on strength Chest-Supported Row; both call sites pass activeProgram', (assert)=>{
  const [home, gym, cal] = runSandbox([extractConst(src, 'programs'), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS'),
    ...['SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */ /* v3.782 (BL-121) */].filter(n => src.includes('const ' + n + ' ')).map(n => extractConst(src, n)),
    ...['HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'SUBSTITUTION_MAP', 'EXERCISE_SUBSTITUTE_OVERRIDE'].map(n => extractConst(src, n)), 'let _homeSwapPools = null;',
    extractFunction(src, 'homeSwapPool'), extractFunction(src, 'suggestSubstitute')], `
    __capture.push(suggestSubstitute('pull', 'Inverted Row', ['Lower Back'], 'bodyweight'));
    __capture.push(suggestSubstitute('pull', 'Inverted Row', ['Lower Back'], 'strength'));
    __capture.push(suggestSubstitute('pull', 'Inverted Row', ['Lower Back'], 'calisthenics'));`);
  assert.strictEqual(home.name, 'Scapular Retraction');
  assert.strictEqual(gym.name, 'Chest-Supported Row');
  assert.strictEqual(cal.name, 'Scapular Retraction');
  const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  const calls = [...code.matchAll(/\bsuggestSubstitute\(([^)]*)\)/g)].map(m => m[1]).filter(a => !/^category,/.test(a.trim()));
  // v3.819 (BL-140): the routine text parser is a third, and passes the program it was handed (ctx.activeProgram).
  // v3.820 (UX-118): the import review's check of the lift picked there is a fourth.
  assert.strictEqual(calls.length, 4, 'four call sites: ' + calls.join(' | '));
  for(const a of calls) assert.match(a, /,\s*(ctx\.)?activeProgram\s*$/);
});

// BL-67 (BL-01 follow-up, test only): applyGoalVolume's jump rule reads the
// AUTHORED name's category, because goal volume runs before applyExerciseSubs.
// So no swap may cross the jump boundary: a jump swapped into a squat slot
// would take a goal set, and a squat swapped into a jump slot would lose one.
// Checked over EXERCISE_SUBS (the spec) and over every list applyExerciseSubs
// accepts since v3.766 (listedSubsFor: home lists and ladder rungs), with the
// real exerciseInfo. Sabotage: add 'Box Jump': ['Back Squat'] to the extracted
// table, and the first case fails naming that pair.
const JUMP_FIX = 'drop the pair, or move applyGoalVolume\'s jump check after substitution (ex.__originalName tells the two apart)';
function jumpCrossings(extra = ''){
  return runSandbox([extractConst(src, 'exerciseInfo'), extractConst(src, 'programs'), ...staticChunks, extra], `
    const J = n => (exerciseInfo[n] || {}).category === 'jump';
    const subs = {pairs: 0, cross: []}, listed = {pairs: 0, cross: []};
    for(const [o, alts] of Object.entries(EXERCISE_SUBS)) for(const a of alts){ subs.pairs++; if(J(o) !== J(a)) subs.cross.push(o + ' -> ' + a); }
    for(const p of ['strength', ...Object.keys(HOME_EXERCISE_SUBS)]) for(const n of Object.keys(exerciseInfo)) for(const a of (listedSubsFor(n, p) || [])){
      listed.pairs++; if(J(n) !== J(a)) listed.cross.push(p + ': ' + n + ' -> ' + a);
    }
    __capture.push({subs, listed, jumps: Object.values(exerciseInfo).filter(i => i.category === 'jump').length});`)[0];
}
test('BL-67: no EXERCISE_SUBS pair crosses the jump category', (assert)=>{
  const r = jumpCrossings();
  assert.ok(r.subs.pairs >= 1, 'anchor: compared ' + r.subs.pairs + ' pairs');
  assert.ok(r.jumps >= 1, 'anchor: ' + r.jumps + ' jump exercises in the library');
  assert.deepStrictEqual(r.subs.cross, [], 'these swaps cross the jump category: ' + JUMP_FIX);
});
test('BL-67: no list the picker offers (home lists, ladder rungs) crosses the jump category', (assert)=>{
  const r = jumpCrossings();
  assert.ok(r.listed.pairs > r.subs.pairs, 'anchor: compared ' + r.listed.pairs + ' listed pairs');
  assert.deepStrictEqual(r.listed.cross, [], 'these swaps cross the jump category: ' + JUMP_FIX);
});
test('BL-67 sabotage anchor: a planted Box Jump -> Back Squat pair is caught and named', (assert)=>{
  const r = jumpCrossings("EXERCISE_SUBS['Box Jump'] = ['Back Squat'];");
  assert.deepStrictEqual(r.subs.cross, ['Box Jump -> Back Squat']);
});

run();
