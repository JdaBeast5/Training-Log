'use strict';
// v3.959 (BL-206, audit M10): Pause Squat said the pause removes the "stretch-reflex crutch"
// (the bounce is mostly stored elastic energy); it now says "the bounce out of the bottom".
// Leg Press's cue 2 repeated cue 1; it now reads "Lower as deep as you can while your lower
// back stays on the pad."
// Real: exerciseInfo (content-exercises.js) rendered by the real buildDetailsHtml in jsdom.
//  1. Pause Squat renders the new line and not "stretch-reflex"; Leg Press renders the new
//     cue 2, and no two of its cues say the same thing (no cue's words contained in another's).
//  Sabotage: the old Leg Press cue 2 put back is caught as a repeat.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const CONTENT = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');
const { test, run } = makeRunner('test-squat-press-cues.js');
const NEW_CUE2 = 'Lower as deep as you can while your lower back stays on the pad.';

function cues(content, name){
  const { window } = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(SRC, 'escapeHtml'), extractConst(content, 'exerciseInfo'), extractFunction(SRC, 'buildDetailsHtml')]);
  window.eval(`document.getElementById('host').innerHTML = buildDetailsHtml({name: ${JSON.stringify(name)}, sets: '3×8'});`);
  return {text: window.document.getElementById('host').textContent, list: Array.from(window.eval(`exerciseInfo[${JSON.stringify(name)}].cues`), String)};
}
// Two cues repeat each other when one's content words (4+ letters) are at least 60% in the other.
const words = s => new Set(s.toLowerCase().match(/[a-z]{4,}/g) || []);
const repeats = list => list.some((a, i) => list.some((b, j) => { if(i === j) return false; const A = words(a), B = words(b); const shared = [...A].filter(w => B.has(w)).length; return shared / Math.min(A.size, B.size) >= 0.6; }));

test('1: Pause Squat says the bounce; Leg Press has its new cue 2 and no repeat', assert => {
  const ps = cues(CONTENT, 'Pause Squat');
  assert.ok(ps.text.includes('taking away the bounce out of the bottom'), 'Pause Squat');
  assert.doesNotMatch(ps.text, /stretch-reflex/i);
  const lp = cues(CONTENT, 'Leg Press');
  assert.ok(lp.text.includes(NEW_CUE2), 'Leg Press cue 2');
  assert.strictEqual(lp.list.length, 3);
  assert.strictEqual(repeats(lp.list), false, JSON.stringify(lp.list));
});

test('1 (sabotage): the old Leg Press cue 2 is caught as a repeat', assert => {
  assert.strictEqual(CONTENT.split(NEW_CUE2).length - 1, 1, 'anchor: one new cue');
  const lp = cues(CONTENT.replace(NEW_CUE2, 'Lower as deep as your lower back stays flat on the pad.'), 'Leg Press');
  assert.strictEqual(repeats(lp.list), true);
});

run();
