'use strict';
// v3.789 (exercise-auditor, planning #411): Lying Leg Raise (floor), the swap
// Care suggests for Hanging Leg Raise, Toes-to-Bar and the two L-sits
// (SUB_LYING_RAISE, SUB_FLOOR_RAISE), had no exerciseInfo entry, so it showed
// no cues or video. It now has one: `core` like the four it stands in for, 3
// cues of 24 words or fewer that keep weight off the hands and the low back
// flat, a video search, and the floor icon (coreCrunch), not the hanging one.
//
// Real: exerciseInfo, EXERCISE_MOVE, MOVEMENT_ICONS, CATEGORY_TO_REGIONS,
// regionsForExercise, getExerciseIcon and buildExerciseSearchResultHtml.
// Sabotage: drop the entry, and the first test fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-care-swap-library.js');
const N = 'Lying Leg Raise (floor)';

test('the entry exists, is core like its four bases, with 3 cues of 24 words or fewer, a video search, and the cues keep weight off the hands and the low back flat', (assert)=>{
  const [r] = runSandbox([extractConst(src, 'exerciseInfo'), ...['SUB_LYING_RAISE', 'SUB_FLOOR_RAISE'].map(n => extractConst(src, n))], `
    __capture.push({info: exerciseInfo[${JSON.stringify(N)}] || null, names: [SUB_LYING_RAISE.name, SUB_FLOOR_RAISE.name],
      bases: ['Hanging Leg Raise', 'Toes-to-Bar', 'L-sit Hold', 'Tuck L-sit Hold'].map(n => exerciseInfo[n].category)});`);
  assert.deepStrictEqual(r.names, [N, N], 'anchor: both Care swaps name it');
  assert.ok(r.info, 'a library entry');
  assert.strictEqual(r.info.category, 'core');
  assert.deepStrictEqual(r.bases, ['core', 'core', 'core', 'core'], 'anchor: the bases are core');
  assert.strictEqual(r.info.cues.length, 3);
  for(const c of r.info.cues) assert.ok(c.trim().split(/\s+/).length <= 24, c);
  assert.ok(r.info.videoQuery);
  assert.match(r.info.cues[0], /don't press through your hands/);
  assert.match(r.info.cues[1], /lower back flat/);
});

test('it flags the lower back (the category\'s region, which SUB_FLOOR_RAISE leaves out) and shows the floor icon, not the hanging one', (assert)=>{
  const [r] = runSandbox([extractConst(src, 'exerciseInfo'), extractConst(src, 'EXERCISE_REGION_OVERRIDE'), extractConst(src, 'CATEGORY_TO_REGIONS'), extractFunction(src, 'regionsForExercise'),
    extractConst(src, 'EXERCISE_MOVE'), extractConst(src, 'MOVEMENT_ICONS'), extractConst(src, 'CAT_TO_ICON'), extractConst(src, 'CATEGORY_ICONS'), extractFunction(src, 'getExerciseIcon')],
    `__capture.push({regions: regionsForExercise(${JSON.stringify(N)}, 'core'), move: EXERCISE_MOVE[${JSON.stringify(N)}],
      icon: getExerciseIcon(${JSON.stringify(N)}, 'core') === MOVEMENT_ICONS.coreCrunch, hanging: getExerciseIcon(${JSON.stringify(N)}, 'core') === MOVEMENT_ICONS.pulldownPullup});`);
  assert.deepStrictEqual(r.regions, ['Lower Back']);
  assert.strictEqual(r.move, 'coreCrunch');
  assert.strictEqual(r.icon, true); assert.strictEqual(r.hanging, false);
});

test('Learn renders its cues and video link (real buildExerciseSearchResultHtml)', (assert)=>{
  const { window, document } = runJsdom('<div id="r"></div>', 'function getExerciseIcon(){ return "<svg></svg>"; } function formVideoAllowed(){ return true; } var activeProgram = "calisthenics";',
    [extractConst(src, 'exerciseInfo'), extractConst(src, 'RB_CATEGORY_LABELS'), extractConst(src, 'EXERCISE_MOVE'), extractConst(src, 'CARE_TYPE_TAG'),
     ...['escapeHtml', 'exerciseCategoryLabel', 'buildExerciseSearchResultHtml'].map(f => extractFunction(src, f))]);
  document.getElementById('r').innerHTML = window.buildExerciseSearchResultHtml(N);
  assert.strictEqual(document.querySelectorAll('#r .ex-cues li').length, 3);
  assert.strictEqual(document.querySelectorAll('#r a.ex-video-link').length, 1);
  assert.strictEqual(document.querySelector('#r .care-type-tag').textContent, 'Core');
});

run();
