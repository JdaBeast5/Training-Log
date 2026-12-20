'use strict';
// v3.840 (BL-153, owner 2026-12-13): Jefferson Curl swaps itself out.
//  - Osteoporosis in the profile: on Hybrid Movement the Jefferson Curl row
//    renders as Single-Leg RDL (render time, nothing stored). A swap the
//    lifter chose themselves still wins.
//  - Lower Back resting: the row's caution offers Bird Dog (its own
//    EXERCISE_SUBSTITUTE_OVERRIDE, with the region override BL-04-4 pairs).
//
// Real invocation: applyExerciseSubs over the real programs.hybrid day with
// a window.storage stub and the real activeConditionKeys; regionsForExercise,
// isReliefForAllHits and suggestSubstitute as renderWorkout's caution runs them.
//
// Sabotage: remove the condition check, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandboxAsync, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-jefferson-swap.js');
const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });

const SUBS = load(['programs', 'exerciseInfo', 'EXERCISE_SUBS', 'HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'HOME_EXERCISE_SUBS_SHARED', 'HOME_EXERCISE_SUBS', 'PROGRAM_DAY_COUNT_VARIANTS',
  'homeSwapPool', 'swapOptionsFor', 'PROGRESSION_LADDERS', 'ladderOf', 'listedSubsFor', 'slotIdOf', 'subSelectionKey', 'exKeyBase', 'dayCountVariantFor', 'exStyleOf',
  'slugifyExerciseName', 'activeConditionKeys', 'CONDITION_ROW_SWAPS', 'applyExerciseSubs']);
async function day(conditions, pick){
  const r = await runSandboxAsync(["var _homeSwapPools = null; var activeProgram = 'hybrid'; var activeMedicalStyle = null; var daysPerWeekPref = null; var activeYogaStyle = 'flow';",
    `var userProfile = {conditions: ${JSON.stringify(conditions)}};`,
    `var __store = {}; var window = {storage: {get: async k => (k in __store ? {value: __store[k]} : null)}};`, ...SUBS],
    `const ex = programs.hybrid.days.d4.exercises.map(e => ({...e}));
     const pick = ${JSON.stringify(pick || null)};
     if(pick){ const at = ex.findIndex(e => e.name === pick.from); __store[subSelectionKey('hybrid', 'd4', slotIdOf(ex[at], at))] = pick.to; }
     await applyExerciseSubs(ex, 'hybrid', 'd4');
     __capture.push(ex.map(e => ({name: e.name, orig: e.__originalName || null, why: e.__conditionSwap || null})));`);
  return r[0];
}

test('criterion 1: with osteoporosis in the profile, Hybrid Day 4 renders Single-Leg RDL in Jefferson Curl\'s place; without it, Jefferson Curl', async (assert)=>{
  const plain = await day([]);
  const at = plain.findIndex(e => e.name === 'Jefferson Curl');
  assert.ok(at > 0, 'anchor: Day 4 holds Jefferson Curl');
  const flagged = await day(['osteoporosis']);
  assert.deepStrictEqual(flagged[at], {name: 'Single-Leg RDL', orig: 'Jefferson Curl', why: 'osteoporosis'});
  assert.deepStrictEqual(flagged.filter((e, i) => i !== at), plain.filter((e, i) => i !== at), 'no other row changes');
  const other = await day(['hypertension']);
  assert.strictEqual(other[at].name, 'Jefferson Curl', 'another condition changes nothing');
});

test('a swap the lifter chose wins: Glute Bridge stored for that slot stays Glute Bridge with osteoporosis flagged', async (assert)=>{
  const plain = await day([]);
  const at = plain.findIndex(e => e.name === 'Jefferson Curl');
  const r = await day(['osteoporosis'], {from: 'Jefferson Curl', to: 'Glute Bridge'});
  assert.strictEqual((await day([], {from: 'Jefferson Curl', to: 'Glute Bridge'}))[at].name, 'Glute Bridge', 'anchor: the stored swap applies');
  assert.strictEqual(r[at].name, 'Glute Bridge');
  assert.strictEqual(r[at].why, null);
});

const CAUTION = load(['SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE',
  'EXERCISE_SUBSTITUTE_OVERRIDE', 'suggestSubstitute', 'REGION_RELIEF', 'isReliefForAllHits', 'exerciseInfo', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'regionsForExercise']);
const caution = (resting) => runSandbox(CAUTION, `const n = 'Jefferson Curl', info = exerciseInfo[n];
  const hits = regionsForExercise(n, info.category).filter(r => ${JSON.stringify(resting)}.includes(r));
  const flagged = hits.length > 0 && !isReliefForAllHits(n, hits);
  __capture.push({flagged, sub: flagged ? (suggestSubstitute(info.category, n, hits, 'hybrid') || {}).name || null : null});`)[0];
test('criterion 2: with Lower Back resting the row offers Bird Dog; with nothing resting there is no caution and no swap', (assert)=>{
  assert.deepStrictEqual(caution(['Lower Back']), {flagged: true, sub: 'Bird Dog'});
  assert.deepStrictEqual(caution([]), {flagged: false, sub: null});
  assert.deepStrictEqual(caution(['Hip']), {flagged: true, sub: null}, 'Bird Dog is a fit for the lower back only');
});

run();
