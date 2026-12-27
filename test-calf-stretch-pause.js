'use strict';
// v3.951 (BL-196, audit O6): Calf Raise and Standing Calf Raise cued a pause at the top;
// calf work in the lengthened (bottom) range grew the gastrocnemius about twice as much as
// full range (Kassiano et al. 2023). Both now cue "Pause 1–2 s in the bottom stretch; don't
// bounce out of it." and keep full extension at the top.
// Real: exerciseInfo (content-exercises.js) rendered by the real buildDetailsHtml in jsdom.
//  1. Both rows cue the bottom pause, keep the top extension, and no calf cue pauses at the top.
//  Sabotage: the old Calf Raise cue put back is caught.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const CONTENT = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');
const { test, run } = makeRunner('test-calf-stretch-pause.js');
const PAUSE = "Pause 1–2 s in the bottom stretch; don't bounce out of it.";
const TOP_PAUSE = /pause[^.]*\bat the top\b/i;

function rendered(content, name){
  const { window } = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(SRC, 'escapeHtml'), extractConst(content, 'exerciseInfo'), extractFunction(SRC, 'buildDetailsHtml')]);
  window.eval(`document.getElementById('host').innerHTML = buildDetailsHtml({name: ${JSON.stringify(name)}, sets: '3×10-15'});`);
  return window.document.getElementById('host').textContent;
}

test('1: Calf Raise and Standing Calf Raise pause in the bottom stretch; none pauses at the top', assert => {
  for(const name of ['Calf Raise', 'Standing Calf Raise']){
    const text = rendered(CONTENT, name);
    assert.ok(text.includes(PAUSE), name + ': the bottom pause');
    assert.match(text, /full (?:extension|squeeze) at the top/i, name + ': the top is kept');
    assert.doesNotMatch(text, TOP_PAUSE, name);
  }
  assert.doesNotMatch(rendered(CONTENT, 'Seated Calf Raise'), TOP_PAUSE, 'Seated Calf Raise (already paused at the bottom)');
});

test('1 (sabotage): the old Calf Raise cue put back is caught', assert => {
  const a = "'Pause 1–2 s in the bottom stretch; don\\'t bounce out of it.','Keep knees soft — don";
  assert.strictEqual(CONTENT.split(a).length - 1, 1, 'anchor: the Calf Raise cue');
  const text = rendered(CONTENT.replace(a, "'Pause briefly at the top squeeze, avoid bouncing.','Keep knees soft — don"), 'Calf Raise');
  assert.match(text, TOP_PAUSE);
});

run();
