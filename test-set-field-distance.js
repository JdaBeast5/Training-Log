'use strict';
// v3.827 (BL-145): distance rows say "m" or "km", not "reps". getSetFieldUnit
// returns the written distance unit ("4×400m" -> m, "1×5km" -> km); a row with
// its own distance field (cardio, isDistanceExercise) keeps "reps" as its rep
// field's label (setFieldLabel); and every place that decided logic from the
// unit counts a distance as it counted reps (setUnitCountsReps), so what's
// logged means what it meant.
//
// Criterion 2's snapshot: v3.798's function is the real one with only the new
// distance branch taken out, run over every prescription in every program.
//
// Sabotage: drop the distance branch, and criterion 1 fails.
const { readIndexSource, extractConst, extractFunction, runSandbox, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-set-field-distance.js');
const src = readIndexSource();

const fn = extractFunction(src, 'getSetFieldUnit');
const BRANCH = "  const dist = /(?:^|×)\\s*\\d+(?:[.,]\\d+)?\\s*(km|mi|yd|m)\\b/i.exec(setsStr); // after the × (or alone): \"2m rest\" isn't a distance\n  if(dist && !/\\breps?\\b/i.test(setsStr)) return dist[1].toLowerCase();\n";
const HELPERS = ['isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel'].map(n => extractFunction(src, n));
const vm = require('vm');
const load = body => { const c = {}; vm.runInNewContext([body, ...HELPERS].join('\n') + '\nthis.f = {getSetFieldUnit, setFieldLabel, setUnitCountsReps};', c); return c.f; };
const now = load(fn);

test('criterion 1: "4×400m" labels its field m, "1×5km" km; yards and miles too; "20 min" stays minutes', (assert)=>{
  assert.deepStrictEqual(['4×400m', '1×5km', '3×20yd', '2×1mi', '4×20 m', '20m', '20 min', '3×8-12', '4×10 reps × 20m', '3×10, 2m rest'].map(now.getSetFieldUnit),
    ['m', 'km', 'yd', 'mi', 'm', 'm', 'min', 'reps', 'reps', 'reps']);
});

test('a row with its own distance field keeps "reps" on its rep field; logic counts a distance as reps', (assert)=>{
  assert.strictEqual(now.setFieldLabel('4×400m', true), 'reps', 'cardio repeats: 400 belongs in the distance field');
  assert.strictEqual(now.setFieldLabel('4×20m', false, false), 'm', 'nothing else to log: the field is the metres');
  assert.strictEqual(now.setFieldLabel('3×30m', false, true), 'reps', 'a weighted row keeps reps unless it is a known carry (owner, 2026-12-14; BL-157 names a known carry\'s distance, see test-carry-strength.js)');
  assert.strictEqual(now.setFieldLabel('3×45s', true), 'sec');
  assert.deepStrictEqual(['reps', 'm', 'km', 'sec', 'min', 'rounds'].map(now.setUnitCountsReps), [true, true, true, false, false, false]);
  // Every logic site reads the unit through setUnitCountsReps (real calls, not comments).
  const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  assert.strictEqual((code.match(/\bsetUnitCountsReps\(/g) || []).length - 1, 4, 'dropSetEligible, the cover fallback and fillSetLogger twice');
  assert.strictEqual((code.match(/getSetFieldUnit\(ex\.sets\) !== 'reps'|coverSetUnit\(target\) !== 'reps'|unit !== 'reps'\)|unit === 'reps' &&/g) || []).length, 0, 'no logic site left on the old comparison');
});

test('criterion 2: every prescription in every program returns v3.798\'s unit, except a written distance', (assert)=>{
  assert.strictEqual(fn.split(BRANCH).length - 1, 1, 'anchor: the distance branch, once');
  const old = load(fn.replace(BRANCH, ''));
  const [all] = runSandbox([extractConst(src, 'programs'), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS'),
    ...['SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */].filter(n => src.includes('const ' + n + ' ')).map(n => extractConst(src, n))],
    `const out = new Set();
     const walk = o => { if(!o || typeof o !== 'object') return; if(Array.isArray(o)) return o.forEach(walk);
       if(typeof o.sets === 'string' && typeof o.name === 'string') out.add(o.sets); Object.values(o).forEach(walk); };
     walk(programs); walk(PROGRAM_DAY_COUNT_VARIANTS); __capture.push([...out]);`);
  assert.ok(all.length > 200, 'anchor: the whole set (' + all.length + ' prescriptions)');
  const changed = all.filter(p => now.getSetFieldUnit(p) !== old.getSetFieldUnit(p));
  assert.ok(changed.length > 0, 'some built-in rows are distances');
  for(const p of changed){
    assert.strictEqual(old.getSetFieldUnit(p), 'reps', p);
    assert.match(now.getSetFieldUnit(p), /^(?:m|km|mi|yd)$/, p);
    assert.match(p, /\d\s*(?:km|mi|yd|m)\b/i, p);
  }
});

test('sabotage: without the distance branch, criterion 1 fails', (assert)=>{
  const old = load(fn.replace(BRANCH, ''));
  assert.notStrictEqual(old.getSetFieldUnit('4×400m'), 'm');
});

run();
