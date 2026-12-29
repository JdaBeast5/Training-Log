'use strict';
// v3.944 (BL-188, audit W5): the Dip (Bar/Ring) cues disagreed on depth. Cue 1 said
// lower "until your shoulders dip below your elbows"; cue 3 says "until your shoulder is
// level with your elbow, not deeper". Cue 1 now reads "Support yourself on parallel bars
// or rings, then lower under control.", so cue 3's depth is the only one given.
// Real: exerciseInfo from content-exercises.js, rendered by the real buildDetailsHtml in jsdom.
//  1. No Dip cue (rendered) says to go below the elbows; cue 3's level depth is kept.
//  Sabotage: the old cue 1 is caught by the same check.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const CONTENT = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');
const { test, run } = makeRunner('test-dip-depth-cue.js');
const BELOW = /below (?:your|the) elbows?/i;
const OLD_CUE = 'Support yourself on parallel bars or rings, lower until your shoulders dip below your elbows.';
const NEW_CUE = 'Support yourself on parallel bars or rings, then lower under control.';

function renderedCues(content){
  const { window } = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(SRC, 'escapeHtml'), extractConst(content, 'exerciseInfo'), extractFunction(SRC, 'buildDetailsHtml')]);
  window.eval(`document.getElementById('host').innerHTML = buildDetailsHtml({name: 'Dip (Bar/Ring)', sets: '3×6-10'});`);
  return window.document.getElementById('host').textContent;
}

test('1: no Dip cue says to go below the elbows; the level depth is kept', assert => {
  assert.strictEqual(CONTENT.split(NEW_CUE).length - 1, 1, 'anchor: the new cue 1, once');
  const text = renderedCues(CONTENT);
  assert.ok(text.includes(NEW_CUE), 'cue 1 renders');
  assert.ok(text.includes('level with your elbow, not deeper'), 'cue 3\'s depth renders');
  assert.ok(!BELOW.test(text), 'nothing says below the elbows');
});

test('1 (sabotage): the old cue 1 is caught', assert => {
  const text = renderedCues(CONTENT.replace(NEW_CUE, OLD_CUE));
  assert.ok(BELOW.test(text), 'the old cue reads below the elbows');
});

run();
