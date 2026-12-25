'use strict';
// v3.909 (BL-181, exercise audit 2026-12-24, S1): programmed moves flag the
// joints they load. Battle Ropes, Burpees, Mountain Climbers, the pop-up drill,
// Pike Push-up, the sun salutations, the rotational throw, Dragon Flag, Calf
// Stretch and Heel-to-Toe Walk each missed a loaded joint, so a resting area
// showed no caution on them.
//
// Real invocation, as test-handstand-wrist-flag.js: the real
// regionsForExercise, isReliefForAllHits and suggestSubstitute over the real
// tables, as renderWorkout's row caution runs them.
//
// Sabotage: drop one entry and its cases fail.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-audit-region-flags.js');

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

// The audit's table (S1).
const TABLE = {
  'Battle Ropes': ['Shoulder', 'Elbow/Wrist', 'Hands/Fingers'],
  'Burpees': ['Shoulder', 'Elbow/Wrist', 'Knee', 'Ankle/Foot'],
  'Burpee Broad Jumps': ['Shoulder', 'Elbow/Wrist', 'Knee', 'Ankle/Foot'],
  'Mountain Climbers': ['Shoulder', 'Elbow/Wrist', 'Hip', 'Lower Back'],
  'Surfboard Pop-Up Drill': ['Shoulder', 'Elbow/Wrist', 'Knee', 'Ankle/Foot'],
  'Pike Push-up': ['Shoulder', 'Elbow/Wrist'],
  'Sun Salutation Flow': ['Shoulder', 'Elbow/Wrist', 'Lower Back'],
  'Synchronized Sun Salutation': ['Shoulder', 'Elbow/Wrist', 'Lower Back'],
  'Med Ball Rotational Throw': ['Shoulder', 'Lower Back', 'Hip'],
  'Dragon Flag': ['Lower Back', 'Shoulder', 'Neck'],
  'Calf Stretch': ['Ankle/Foot'],
  'Heel-to-Toe Walk': ['Ankle/Foot', 'Knee'],
};

test('criterion 1: for each exercise and each area in the audit\'s table, that area resting gives a caution (a relief move keeps its gentle one)', (assert)=>{
  let cases = 0;
  for(const [name, areas] of Object.entries(TABLE)){
    for(const area of areas){
      const c = caution(name, [area]);
      assert.deepStrictEqual(c.hits, [area], `${name} with ${area} resting`);
      // Calf Stretch is one of Care's own ankle moves (REGION_RELIEF): it keeps a "keep it light" caution, not "consider skipping".
      const relief = runSandbox(chunks, `__capture.push(isReliefForAllHits(${JSON.stringify(name)}, [${JSON.stringify(area)}]));`)[0];
      assert.strictEqual(c.flagged, !relief, `${name} / ${area}: flagged unless a relief move`);
      cases++;
    }
  }
  assert.strictEqual(cases, 36, 'anchor: every pair checked');
});

// The full lists: the audit's areas plus the category's areas the move still
// loads (an override replaces its category; review fix: Burpees and the pop-up
// drill kept Shins, Battle Ropes its legs). Calf Stretch and Heel-to-Toe Walk
// drop the lower back, which the audit found they don't load.
const FULL = {
  'Battle Ropes': ['Shoulder', 'Elbow/Wrist', 'Hands/Fingers', 'Ankle/Foot', 'Knee', 'Shins', 'IT Band/Outer Thigh'],
  'Burpees': ['Shoulder', 'Elbow/Wrist', 'Knee', 'Ankle/Foot', 'Shins', 'IT Band/Outer Thigh'],
  'Burpee Broad Jumps': ['Shoulder', 'Elbow/Wrist', 'Knee', 'Ankle/Foot', 'Shins', 'IT Band/Outer Thigh'],
  'Surfboard Pop-Up Drill': ['Shoulder', 'Elbow/Wrist', 'Knee', 'Ankle/Foot', 'Shins'],
};
const regionsOf = name => runSandbox(chunks, `__capture.push(regionsForExercise(${JSON.stringify(name)}, exerciseInfo[${JSON.stringify(name)}].category));`)[0];
const catRegionsOf = name => runSandbox(chunks, `__capture.push(CATEGORY_TO_REGIONS[exerciseInfo[${JSON.stringify(name)}].category] || []);`)[0];

test('criterion 1: each list holds the audit\'s areas and keeps every category area except the two the audit removed', (assert)=>{
  for(const [name, areas] of Object.entries(TABLE)){
    const regions = regionsOf(name);
    assert.deepStrictEqual(regions, FULL[name] || areas, name);
    const dropped = catRegionsOf(name).filter(r => !regions.includes(r));
    assert.deepStrictEqual(dropped, ['Calf Stretch', 'Heel-to-Toe Walk'].includes(name) ? ['Lower Back'] : [], name + ': category areas dropped');
  }
});

test('review fix: each move keeps its category\'s swap where it fits, and Calf Stretch and Heel-to-Toe Walk have none', (assert)=>{
  const sub = (name, area) => { const s = runSandbox(chunks, `__capture.push(suggestSubstitute(exerciseInfo[${JSON.stringify(name)}].category, ${JSON.stringify(name)}, [${JSON.stringify(area)}], 'strength'));`)[0]; return s && s.name; };
  assert.strictEqual(sub('Burpees', 'Knee'), 'Walking');
  assert.strictEqual(sub('Battle Ropes', 'Shoulder'), 'Walking');
  assert.strictEqual(sub('Surfboard Pop-Up Drill', 'Elbow/Wrist'), 'Step-Up (low box)');
  assert.strictEqual(sub('Pike Push-up', 'Shoulder'), 'Isometric Shoulder Hold');
  assert.strictEqual(sub('Pike Push-up', 'Elbow/Wrist'), null, 'a shoulder hold is no swap for a resting wrist');
  assert.strictEqual(sub('Mountain Climbers', 'Lower Back'), 'Bird Dog');
  assert.strictEqual(sub('Mountain Climbers', 'Elbow/Wrist'), null, 'Bird Dog is on the hands');
  assert.strictEqual(sub('Med Ball Rotational Throw', 'Shoulder'), 'Isometric Shoulder Hold');
  assert.strictEqual(sub('Calf Stretch', 'Ankle/Foot'), null);
  assert.strictEqual(sub('Heel-to-Toe Walk', 'Knee'), null);
});

test('review fix: a resting shin still flags Burpee Broad Jumps and the pop-up drill', (assert)=>{
  assert.deepStrictEqual(caution('Burpee Broad Jumps', ['Shins']).hits, ['Shins']);
  assert.strictEqual(caution('Burpee Broad Jumps', ['Shins']).flagged, true);
  assert.deepStrictEqual(caution('Surfboard Pop-Up Drill', ['Shins']).hits, ['Shins']);
});

test('criterion 2: an area the move does not load still gives no caution (Battle Ropes with a neck resting; Calf Stretch with a lower back resting)', (assert)=>{
  assert.deepStrictEqual(caution('Battle Ropes', ['Neck']).hits, []);
  assert.deepStrictEqual(caution('Calf Stretch', ['Lower Back']).hits, []);
  assert.deepStrictEqual(caution('Pike Push-up', ['Knee']).hits, []);
});

test('anchor: every exercise in the table is programmed somewhere (the audit found each on a real day)', (assert)=>{
  const all = src; // programs and the *_STYLES constants all live in index.html
  for(const name of Object.keys(TABLE)) assert.ok(new RegExp(`name:\\s*'${name.replace(/[-]/g, '\\-')}'`).test(all), name + ' appears as a programmed row');
});

run();
