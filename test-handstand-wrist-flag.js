'use strict';
// v3.836 (BL-154): Handstand Hold (wall) is category `shoulder`, so a resting
// Elbow/Wrist never warned on it, though a handstand loads the wrists hardest.
// It gets a region override (Shoulder, Elbow/Wrist) and, as BL-04-4 requires,
// a matching substitute override: null (no existing swap spares both).
//
// Real invocation: the real regionsForExercise, isReliefForAllHits and
// suggestSubstitute over the real tables, as renderWorkout's row caution runs
// them (hits = regions ∩ resting; flagged unless a relief move for every hit).
//
// Sabotage: drop the override, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-handstand-wrist-flag.js');

const chunks = [
  extractConst(src, 'SUBSTITUTION_MAP'),
  ...['SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */].map(n => extractConst(src, n)),
  extractConst(src, 'EXERCISE_SUBSTITUTE_OVERRIDE'),
  extractFunction(src, 'suggestSubstitute'),
  extractConst(src, 'REGION_RELIEF'),
  extractFunction(src, 'isReliefForAllHits'),
  extractConst(src, 'exerciseInfo'),
  extractConst(src, 'CATEGORY_TO_REGIONS'),
  extractConst(src, 'EXERCISE_REGION_OVERRIDE'),
  extractFunction(src, 'regionsForExercise'),
];
// renderWorkout's row caution for one row and one set of resting areas.
const caution = (name, resting) => runSandbox(chunks, `
  const info = exerciseInfo[${JSON.stringify(name)}];
  const hits = regionsForExercise(${JSON.stringify(name)}, info.category).filter(r=> ${JSON.stringify(resting)}.includes(r));
  const flagged = hits.length > 0 && !isReliefForAllHits(${JSON.stringify(name)}, hits);
  __capture.push({hits, flagged, sub: flagged ? suggestSubstitute(info.category, ${JSON.stringify(name)}, hits, 'calisthenics') : null});`)[0];
const HS = 'Handstand Hold (wall)';

test('criterion 1: with Elbow/Wrist resting, the Handstand Hold row is flagged; with only Knee resting it is not', (assert)=>{
  assert.deepStrictEqual(caution(HS, ['Elbow/Wrist']), {hits: ['Elbow/Wrist'], flagged: true, sub: null});
  assert.deepStrictEqual(caution(HS, ['Knee']), {hits: [], flagged: false, sub: null});
});

test('criterion 2: Shoulder resting still flags it; both resting name both; no category swap is offered (null override)', (assert)=>{
  assert.deepStrictEqual(caution(HS, ['Shoulder']), {hits: ['Shoulder'], flagged: true, sub: null});
  assert.deepStrictEqual(caution(HS, ['Shoulder', 'Elbow/Wrist']).hits, ['Shoulder', 'Elbow/Wrist']);
});

test('review fix: the Light variant (low and technique days) flags the wrist too; Pike Push-up (also `shoulder`) flags the wrist as well since v3.909 (BL-181, audit S1)', (assert)=>{
  assert.deepStrictEqual(caution('Handstand Hold (wall) (Light)', ['Elbow/Wrist']), {hits: ['Elbow/Wrist'], flagged: true, sub: null});
  assert.strictEqual(caution('Pike Push-up', ['Elbow/Wrist']).flagged, true); // v3.909 (BL-181): was false (shoulder only) until the audit
  assert.strictEqual(caution('Pike Push-up', ['Shoulder']).flagged, true);
});

run();
