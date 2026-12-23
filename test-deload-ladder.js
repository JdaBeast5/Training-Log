'use strict';
// v3.837 (BL-155): no "try the harder variation" in a deload week. ladderStep
// takes the week's deload state from its caller (isDeloadWeek is async) and
// returns no up step then; down steps still show. renderWorkout passes
// inDeloadWeek, and its next fallback, BL-11's "Ready for a harder variation",
// is held back in a deload week too, or the badge would say the same thing.
//
// Real invocation: the real ladderStep (with suggestRepProgression,
// PROGRESSION_LADDERS and exerciseInfo). renderWorkout is too entangled to
// drive whole (test-region-override.js notes the same), so its two lines are
// checked by counting real call sites with comments stripped.
//
// Sabotage: remove the deload check, and the deload case fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const fs = require('fs');
const path = require('path');

const src = readIndexSource();
const indexOnly = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const { test, run } = makeRunner('test-deload-ladder.js');

const STEP = [extractConst(src, 'PROGRESSION_LADDERS'), extractConst(src, 'exerciseInfo'), "var selectedLogDate = '2026-12-07';",
  ...['parseSetCount', 'parseTopRep', 'parseBottomRep', 'suggestRepProgression', 'ladderOf', 'ladderStep'].map(f => extractFunction(src, f))];
const sessions = (...reps) => reps.map((r, k) => ({date: `2026-12-0${k + 1}`, sets: r.map(x => ({reps: x}))}));
const step = (calls) => runSandbox(STEP, `const s = ${sessions.toString()}; __capture.push([${calls.join(',')}]);`)[0];

const PUSHUP = "{name: 'Push-up', sets: '4×AMRAP', noWeight: true}";
const TOP = 's([16, 16, 16, 16], [17, 16, 16, 16])';
const SHORT = 's([4, 6, 6, 5], [4, 5, 6, 6])';

test('two sessions at the top: {dir:"up"} in a normal week, null in a deload week', (assert)=>{
  const r = step([`ladderStep(${PUSHUP}, ${TOP}, 'bodyweight', false)`, `ladderStep(${PUSHUP}, ${TOP}, 'bodyweight', true)`,
    `ladderStep(${PUSHUP}, ${TOP}, 'bodyweight')`]);
  assert.deepStrictEqual(r[0], {dir: 'up', to: 'Decline Push-up'});
  assert.strictEqual(r[1], null, 'no harder variation in a deload week');
  assert.deepStrictEqual(r[2], {dir: 'up', to: 'Decline Push-up'}, 'an older caller with no deload state is unchanged');
});

test('a down step is unchanged in a deload week', (assert)=>{
  const r = step([`ladderStep(${PUSHUP}, ${SHORT}, 'bodyweight', false)`, `ladderStep(${PUSHUP}, ${SHORT}, 'bodyweight', true)`]);
  assert.deepStrictEqual(r[0], {dir: 'down', to: 'Incline Push-up'});
  assert.deepStrictEqual(r[1], {dir: 'down', to: 'Incline Push-up'});
});

test('Calisthenics holds and the top-rung "add load" words follow the same rule; Medical and Senior still return null', (assert)=>{
  const LEVER = "{name: 'Tuck Front Lever', sets: '4×10-15s', noWeight: true}";
  const r = step([`ladderStep(${LEVER}, s([15, 15, 15, 15], [15, 15, 15, 15]), 'calisthenics', false)`,
    `ladderStep(${LEVER}, s([15, 15, 15, 15], [15, 15, 15, 15]), 'calisthenics', true)`,
    `ladderStep(${PUSHUP}, ${TOP}, 'medical', false)`, `ladderStep(${PUSHUP}, ${TOP}, 'senior', false)`]);
  assert.deepStrictEqual(r[0], {dir: 'up', to: 'Advanced Tuck Front Lever'});
  assert.strictEqual(r[1], null);
  assert.deepStrictEqual(r.slice(2), [null, null]);
});

function stripLineComments(text){
  return text.split('\n').map(l => { const i = l.indexOf('//'); return i >= 0 && !/https?:$/.test(l.slice(0, i)) ? l.slice(0, i) : l; }).join('\n');
}
test('renderWorkout wiring: its one ladderStep call passes inDeloadWeek, and the harder-variation fallback is held back in a deload week', (assert)=>{
  const code = stripLineComments(indexOnly);
  const calls = [...code.matchAll(/(?<!function )\bladderStep\(([^)]*)\)/g)].map(m => m[1].trim());
  assert.deepStrictEqual(calls, ['ex, ownLogs[i], activeProgram, inDeloadWeek']);
  // v3.868 (BL-162): the whole suggestion is held back in a deload week, not only its harder half.
  assert.strictEqual((code.match(/const repSug = inDeloadWeek \? null : suggestRepProgression\(/g) || []).length, 1);
  assert.strictEqual((code.match(/if\(!badge && repSug\) badge =/g) || []).length, 1);
  // (The old 'no unguarded copy left' check is gone: the guard is now on repSug itself, above.)
});

run();
