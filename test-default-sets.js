'use strict';
// v3.744 (BL-98, owner's choice 3 (a), 2026-11-30): default sets know compound
// from single-joint. The routine builder (UX-74) gives each picked lift
// default sets. COMPOUND_CATEGORIES is movement patterns ('hinge' holds Leg
// Curl, 'push' holds Cable Fly), so it can't decide this. SINGLE_JOINT_EXERCISES
// names the single-joint lifts: 3×12-15 for those, 3×8-12 for every other name,
// in the library or not.
//
// Real: SINGLE_JOINT_EXERCISES, defaultSetsFor and COMPOUND_CATEGORIES from
// index.html; exerciseInfo from content-exercises.js.
//
// Sabotage: derive defaultSetsFor from COMPOUND_CATEGORIES instead, and
// criterion 1 fails on Leg Curl.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractConst, extractFunction, runSandbox, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-default-sets.js');
const src = readIndexSource();
const content = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');
const CHUNKS = [content, extractConst(src, 'COMPOUND_CATEGORIES'), extractConst(src, 'SINGLE_JOINT_EXERCISES'), extractFunction(src, 'defaultSetsFor')];
const sbx = body => runSandbox(CHUNKS, body)[0];

test('criterion 1: Leg Curl, Cable Fly and Lateral Raise get 3×12-15', (assert)=>{
  const r = sbx(`__capture.push(['Leg Curl', 'Cable Fly', 'Lateral Raise'].map(n => [n, defaultSetsFor(n), exerciseInfo[n] && exerciseInfo[n].category]));`);
  for(const [n, sets] of r) assert.strictEqual(sets, '3×12-15', n);
  // Anchor: two of them are in compound categories, so a category rule would get them wrong.
  assert.deepStrictEqual(r.map(x => x[2]), ['hinge', 'push', 'shoulder']);
});

test('criterion 2: Bench Press and Back Squat get 3×8-12; so does a name with no library match', (assert)=>{
  const r = sbx(`__capture.push([defaultSetsFor('Bench Press'), defaultSetsFor('Back Squat'), defaultSetsFor('Zercher Carry (my own)'), 'Zercher Carry (my own)' in exerciseInfo]);`);
  assert.deepStrictEqual(r, ['3×8-12', '3×8-12', '3×8-12', false]);
});

test('criterion 3: every SINGLE_JOINT_EXERCISES name is an exerciseInfo key (no typos)', (assert)=>{
  const r = sbx(`__capture.push({n: SINGLE_JOINT_EXERCISES.size, missing: [...SINGLE_JOINT_EXERCISES].filter(n => !(n in exerciseInfo))});`);
  assert.deepStrictEqual(r.missing, []);
  assert.ok(r.n >= 20, 'anchor: the list is populated (' + r.n + ')');
});

test('every library lift gets one of the two defaults, and only listed names get 3×12-15', (assert)=>{
  const r = sbx(`const all = Object.keys(exerciseInfo).map(n => [n, defaultSetsFor(n)]);
    __capture.push({bad: all.filter(([, s]) => s !== '3×8-12' && s !== '3×12-15'), high: all.filter(([n, s]) => s === '3×12-15' && !SINGLE_JOINT_EXERCISES.has(n)), total: all.length});`);
  assert.deepStrictEqual(r.bad, []);
  assert.deepStrictEqual(r.high, []);
  assert.ok(r.total > 300, 'anchor: the library loaded (' + r.total + ')');
});

run();
