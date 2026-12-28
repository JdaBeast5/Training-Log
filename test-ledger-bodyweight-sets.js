'use strict';
// v3.962 (BL-203b, owner 2026-12-28: "Tally only for now, but once the 48
// muscle groups have been added, let's rethink this"). The weekly muscle
// ledger counts a set logged with reps (or a timed hold, which saves its
// seconds as reps) and no weight. Only the ledger: the Weekly Volume group
// rows, muscleWeekVerdict and computeMuscleSetAdjust (muscle-volume-adj) keep
// counting sets with weight and reps.
//
// Real invocation: the real computeWeeklyMuscleSets, EXERCISE_MUSCLES and
// renderMuscleLedgerHtml; the real computeMuscleSetAdjust and its helpers over
// the real programs (the same chunks test-muscle-set-autoreg.js uses).
//
// Sabotage: put back setCountOf in computeWeeklyMuscleSets and criterion 1
// fails; make muscleWeekVerdict count no-weight sets and criterion 4 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-ledger-bodyweight-sets.js');

const MONDAY = '2026-11-16';
const ex = (name, ...entries) => ({exDef: {name}, log: entries});
const LEDGER = [extractConst(src, 'LEDGER_MUSCLES'), extractConst(src, 'EXERCISE_MUSCLES'), 'const LEDGER_FLOOR = 10, LEDGER_PLENTY = 20;',
  extractFunction(src, 'setCountOf'), extractFunction(src, 'computeWeeklyMuscleSets'), extractFunction(src, 'renderMuscleLedgerHtml')];
const weekly = corpus => runSandbox(LEDGER, `__capture.push(computeWeeklyMuscleSets(${JSON.stringify(corpus)}, '${MONDAY}'));`)[0];

test('anchor: the exercises used here have the EXERCISE_MUSCLES entries this test expects', (assert)=>{
  const [m] = runSandbox(LEDGER, `__capture.push({pu: EXERCISE_MUSCLES['Pull-ups (or assisted)'], dp: EXERCISE_MUSCLES['Deficit Push-up']});`);
  assert.deepStrictEqual(m.pu, {p: ['lats'], s: ['biceps', 'upper back']});
  assert.deepStrictEqual(m.dp, {p: ['chest'], s: ['triceps', 'front delts']});
});

test('criterion 1: a week of bodyweight Pull-ups (no weight) counts toward lats, and Deficit Push-ups toward chest', (assert)=>{
  const bw = n => Array.from({length: n}, () => ({weight: null, reps: 8}));
  const r = weekly([ex('Pull-ups (or assisted)', {date: '2026-11-17', sets: bw(3)}, {date: '2026-11-19', sets: bw(2)}),
    ex('Deficit Push-up', {date: '2026-11-18', sets: bw(4)})]);
  assert.deepStrictEqual(r, {lats: 5, biceps: 2.5, 'upper back': 2.5, chest: 4, triceps: 2, 'front delts': 2});
});

test('criterion 2: a timed hold (seconds saved as reps, no weight) counts; a set with no reps does not, weighted or not, nor a no-weight 0 or NaN (review fix)', (assert)=>{
  const r = weekly([ex('Deficit Push-up', {date: '2026-11-17', sets: [{weight: null, reps: 30}, {weight: null, reps: null}, {weight: 20, reps: null}, {}, {weight: null, reps: 0}, {weight: null, reps: NaN}]})]);
  assert.deepStrictEqual(r, {chest: 1, triceps: 0.5, 'front delts': 0.5});
});

test('criterion 3: weighted sets count as before, mixed with bodyweight ones, and only this week counts', (assert)=>{
  const r = weekly([ex('Pull-ups (or assisted)', {date: '2026-11-17', sets: [{weight: 25, reps: 6}, {weight: null, reps: 8}]},
    {date: '2026-11-10', sets: [{weight: null, reps: 8}]}, {date: '2026-11-23', sets: [{weight: null, reps: 8}]})]);
  assert.deepStrictEqual(r, {lats: 2, biceps: 1, 'upper back': 1});
  // and the ledger renders the row
  const [h] = runSandbox(LEDGER, `__capture.push(renderMuscleLedgerHtml(${JSON.stringify(r)}));`);
  const doc = new JSDOM(`<body>${h}</body>`).window.document;
  const names = [...doc.querySelectorAll('.muscle-ledger-row .ml-name')].map(n => n.textContent).sort();
  assert.deepStrictEqual(names, ['Biceps', 'Lats', 'Upper back']);
  const lats = [...doc.querySelectorAll('.muscle-ledger-row')].find(r => r.querySelector('.ml-name').textContent === 'Lats');
  assert.strictEqual(lats.querySelector('.ml-val').textContent.replace(/\s+/g, ' ').trim(), '2.0 / 10+');
});

// The volume adjustment (muscle-volume-adj) is unchanged: bodyweight sets alone decide nothing.
const ADJ = [
  ...['exerciseInfo', 'programs', 'MEDICAL_STYLES', 'CUSTOM_PROGRAM_PREFIX', 'DELOAD_CYCLE_WEEKS', 'ACCUMULATION_ADDS', 'COMPOUND_CATEGORIES',
    'VOLUME_MODIFIER_PROGRAMS', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'LEDGER_MUSCLES', 'EXERCISE_MUSCLES',
    'MUSCLE_ADJ_MIN', 'RIR_BAND_BOTTOM'].map(c => extractConst(src, c)),
  ...['isCustomProgramKey', 'volumeModifiersApply', 'parseSetCount', 'hasNumericSetPrefix', 'replaceSetCount', 'cycleWeekOf', 'applyAccumulation',
    'getRepRangeTier', 'targetRirLabel', 'isMissedSet', 'topSetOf', 'sessionTopOf', 'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners',
    'exerciseNameIndex', 'canonicalExerciseName', 'dateKeyMinusDays', 'mondayOf',
    'muscleRirTier', 'muscleRpeCeiling', 'muscleWeekVerdict', 'computeMuscleSetAdjust'].map(f => extractFunction(src, f)),
  'let _exNameIndex = null; function legacyEntriesUnambiguous(){ return true; }',
];
const LAST = '2026-11-09';
test('criterion 4: the same Pull-up week leaves computeMuscleSetAdjust empty; with weight it does adjust lats (anchor)', (assert)=>{
  const corpus = sets => [{exDef: {name: 'Pull-ups (or assisted)', sets: '3×8-12'}, log: [{date: LAST, sets}]}];
  const [r] = runSandbox(ADJ, `
    const bw = computeMuscleSetAdjust(${JSON.stringify(corpus([{weight: null, reps: 10, rpe: 7}, {weight: null, reps: 10, rpe: 7}, {weight: null, reps: 10, rpe: 7}]))}, '${LAST}', {}, 'strength', {});
    const lb = computeMuscleSetAdjust(${JSON.stringify(corpus([{weight: 25, reps: 10, rpe: 7}, {weight: 25, reps: 10, rpe: 7}, {weight: 25, reps: 10, rpe: 7}]))}, '${LAST}', {}, 'strength', {});
    __capture.push({bw, lb});`);
  assert.deepStrictEqual(r.lb, {lats: 1}, 'anchor: the same week with weight does adjust');
  assert.deepStrictEqual(r.bw, {}, 'no-weight sets do not feed muscle-volume-adj');
});

test('criterion 5: computeWeeklyMuscleSets has one real caller, the Progress lead ledger; setCountOf still needs weight and reps', (assert)=>{
  const code = src.replace(/\/\/[^\n]*/g, '');
  const calls = [...code.matchAll(/computeWeeklyMuscleSets\(/g)].length;
  assert.strictEqual(calls, 2, 'the definition and one call');
  assert.match(code, /renderMuscleLedgerHtml\(computeWeeklyMuscleSets\(corpus, mondayOf\(getTodayKey\(\)\)\)\)/);
  const [n] = runSandbox([extractFunction(src, 'setCountOf')], `__capture.push(setCountOf({sets: [{weight: null, reps: 8}, {weight: 50, reps: 8}]}));`);
  assert.strictEqual(n, 1);
});

run();
