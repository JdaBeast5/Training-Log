'use strict';
// v3.954 (BL-200, audit M4): two cues promised protection. Nordic Curl said "One of the best
// hamstring-injury-prevention exercises in sports science"; it now says what the trials found
// ("In team-sport trials it roughly halved hamstring strains when done consistently", van Dyk
// et al. 2019). Neck Bridges' fourth cue ("…makes those moments safer to handle") is dropped.
// Real: exerciseInfo (content-exercises.js) rendered by the real buildDetailsHtml in jsdom.
//  1. Neither phrase renders; Nordic Curl renders the trial line; Neck Bridges keeps its
//     coach-only lead and pain-free cue.
//  2. No cue anywhere says "injury-prevention exercise" or "makes those moments safer".
//  Sabotage: the old Nordic cue put back is caught.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runJsdom, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const CONTENT = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');
const { test, run } = makeRunner('test-cue-protection-claims.js');
const CLAIM = /injury-prevention exercises? in sports science|makes those moments safer/i;
const NORDIC = 'In team-sport trials it roughly halved hamstring strains when done consistently.';
const OLD_NORDIC = 'One of the best hamstring-injury-prevention exercises in sports science — brutal but effective.';

function rendered(content, name){
  const { window } = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(SRC, 'escapeHtml'), extractConst(content, 'exerciseInfo'), extractFunction(SRC, 'buildDetailsHtml')]);
  window.eval(`document.getElementById('host').innerHTML = buildDetailsHtml({name: ${JSON.stringify(name)}, sets: '3×5'});`);
  return window.document.getElementById('host').textContent;
}

test('1: neither phrase renders; the Nordic trial line and the Neck Bridges safety cues do', assert => {
  const nordic = rendered(CONTENT, 'Nordic Curl'), neck = rendered(CONTENT, 'Neck Bridges');
  assert.doesNotMatch(nordic + neck, CLAIM);
  assert.ok(nordic.includes(NORDIC), 'the trial line');
  assert.ok(neck.includes('Only with a coach;') && neck.includes('only as far as feels stable and pain-free'), 'Neck Bridges keeps its safety cues');
});

test('2: no cue anywhere makes either claim', assert => {
  const [cues] = runSandbox([extractConst(CONTENT, 'exerciseInfo')], `__capture.push(Object.entries(exerciseInfo).flatMap(([k, v]) => (v.cues || []).map(c => k + ': ' + c)));`);
  assert.ok(cues.length > 900, 'anchor: every cue: ' + cues.length);
  assert.deepStrictEqual(cues.filter(c => CLAIM.test(c)), []);
});

test('1 (sabotage): the old Nordic cue put back is caught', assert => {
  assert.strictEqual(CONTENT.split(NORDIC).length - 1, 1, 'anchor: one Nordic line');
  assert.match(rendered(CONTENT.replace(NORDIC, OLD_NORDIC), 'Nordic Curl'), CLAIM);
});

run();
