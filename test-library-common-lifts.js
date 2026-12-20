'use strict';
// v3.816 (BL-143): the library gains the 18 common lifts imported routines
// keep naming (the exercise-auditor's routine-import spec §0).
//   1. Each name resolves exactly through the real matchExerciseNames, and
//      the spec's compare key (§3.1) gives no two library names the same
//      primary key.
//   2. Each has a category, at least 2 cues and a regions list (the real
//      regionsForExercise), plus its substitutes (EXERCISE_SUBS).
//   3. The fixture rows that name these lifts match on §3.1's compare key
//      (they were "unrecognised" at v3.798); the fixture file says so.
// Sabotage: remove one entry from content-exercises.js, and criteria 1-3 fail.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-library-common-lifts.js');
const NEW = ['DB Bench Press', 'Incline Bench Press', 'One-Arm DB Row', 'Walking Lunge', 'Reverse Lunge', 'Goblet Squat', 'Hack Squat',
  'Kettlebell Swing', 'Shrug', 'Crunch', 'Preacher Curl', 'Pec Deck', 'Seated Calf Raise', 'Sumo Deadlift', 'Stiff-Leg Deadlift',
  'T-Bar Row', 'Dead Hang', 'Rowing Machine'];

const [lib] = runSandbox(
  ['exerciseInfo', 'EXERCISE_NAME_ALIASES', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'EXERCISE_SUBS', 'SINGLE_JOINT_EXERCISES'].map(c => extractConst(src, c))
    .concat(['exerciseNameIndex', 'canonicalExerciseName', 'matchExerciseNames', 'regionsForExercise', 'defaultSetsFor'].map(f => extractFunction(src, f))),
  `var _exNameIndex = null;
  const NEW = ${JSON.stringify(NEW)};
  __capture.push({names: Object.keys(exerciseInfo),
    info: Object.fromEntries(NEW.map(n => [n, exerciseInfo[n] ? {category: exerciseInfo[n].category, cues: exerciseInfo[n].cues} : null])),
    exact: Object.fromEntries(NEW.map(n => [n, matchExerciseNames(n, 5)[0] || null])),
    lower: Object.fromEntries(NEW.map(n => [n, matchExerciseNames(n.toLowerCase(), 5)[0] || null])),
    regions: Object.fromEntries(NEW.map(n => [n, exerciseInfo[n] ? regionsForExercise(n, exerciseInfo[n].category) : null])),
    subs: Object.fromEntries(NEW.map(n => [n, EXERCISE_SUBS[n] || null])),
    sets: Object.fromEntries(NEW.map(n => [n, defaultSetsFor(n)]))});`);

// The spec's compare key (§3.1): lower-case; split on spaces, '-' and '/';
// singularise each word; join; keep a-z0-9.
function singular(w){
  if(/^(flies|flyes)$/.test(w)) return 'fly';
  if(/^(triceps|biceps)$/.test(w)) return w.slice(0, -1);
  return (w.length >= 3 && w.endsWith('s') && !w.endsWith('ss')) ? w.slice(0, -1) : w;
}
const compareKey = s => String(s).toLowerCase().split(/[\s\-\/]+/).map(singular).join('').replace(/[^a-z0-9]/g, '');
const secondaryKey = s => compareKey(String(s).replace(/\s*\([^)]*\)\s*$/, ''));
function matchKey(text){
  const k = compareKey(text);
  const primary = lib.names.filter(n => compareKey(n) === k);
  if(primary.length === 1) return primary[0];
  const secondary = lib.names.filter(n => secondaryKey(n) === k);
  return secondary.length === 1 ? secondary[0] : null;
}

test('criterion 1: each new name resolves exactly through the real matchExerciseNames, typed as written or in lower case', (assert)=>{
  assert.strictEqual(lib.names.length, 395, 'anchor: 362 + 18, + BL-148\'s 15 (2026-12-20, v3.838)');
  for(const n of NEW){
    assert.strictEqual(lib.exact[n], n, n);
    assert.strictEqual(lib.lower[n], n, n + ' (lower case)');
  }
});

test('criterion 1: the spec\'s compare key gives no two library names the same primary key', (assert)=>{
  const seen = new Map(), clash = [];
  for(const n of lib.names){ const k = compareKey(n); if(seen.has(k)) clash.push(seen.get(k) + ' / ' + n); else seen.set(k, n); }
  assert.deepStrictEqual(clash, []);
  assert.strictEqual(matchKey('Benchpress'), 'Bench Press', 'anchor: the spec\'s own example');
  assert.strictEqual(matchKey('Push-ups'), 'Push-up', 'anchor: the spec\'s own example');
});

test('criterion 2: each has a category, 2-3 cues of at most 24 words, a regions list and two substitutes in the library', (assert)=>{
  for(const n of NEW){
    const i = lib.info[n];
    assert.ok(i && i.category, n + ': category');
    assert.ok(i.cues.length >= 2 && i.cues.length <= 3, n + ': cues');
    for(const c of i.cues) assert.ok(c.split(/\s+/).length <= 24, n + ': ' + c);
    assert.ok(Array.isArray(lib.regions[n]) && lib.regions[n].length > 0, n + ': regions');
    assert.strictEqual((lib.subs[n] || []).length, 2, n + ': substitutes');
    for(const s of lib.subs[n]) assert.ok(lib.names.includes(s), n + ' -> ' + s + ' is a library name');
  }
  assert.deepStrictEqual(lib.regions['Shrug'], ['Shoulder', 'Neck', 'Upper Back']);
  assert.deepStrictEqual(lib.regions['Dead Hang'], ['Hands/Fingers', 'Elbow/Wrist', 'Shoulder']);
  assert.strictEqual(lib.sets['Preacher Curl'], '3×12-15', 'single-joint: BL-98\'s 3×12-15');
  assert.strictEqual(lib.sets['Sumo Deadlift'], '3×8-12', 'compound: BL-98\'s 3×8-12');
});

test('criterion 3: the fixture rows naming these lifts match on the compare key, and the fixture file records it', (assert)=>{
  const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'planning/specs/routine-parse-fixtures.json'), 'utf8')).fixtures;
  const rows = fx.flatMap(f => (f.expect.days || []).flatMap(d => (d.items || []).map(it => ({id: f.id, ...it}))));
  const want = {'DB Bench Press': 'DB Bench Press', 'Walking lunges': 'Walking Lunge', 'Dead hang': 'Dead Hang', 'Goblet squat': 'Goblet Squat', 'Hack squat': 'Hack Squat'};
  let n = 0;
  for(const r of rows.filter(r => want[r.text])){
    n++;
    assert.strictEqual(matchKey(r.text), want[r.text], r.id + ' ' + r.text);
    assert.strictEqual(r.status, 'matched', r.id + ' ' + r.text + ' is recorded as matched');
    assert.strictEqual(r.match, want[r.text], r.id + ' ' + r.text);
  }
  assert.strictEqual(n, 7, 'anchor: F04, F09, F10, F16, F20, F23, F36');
  // An alias, not the library, matches these (BL-144): still unrecognised.
  for(const t of ['KB swings', 'SLDL', 'Single arm DB row']) assert.strictEqual(matchKey(t), null, t);
});

run();
