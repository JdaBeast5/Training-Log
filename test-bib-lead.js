'use strict';
// v3.874 (BL-166): the share cards' lead lift (bibLeadLift, read by the Poster,
// Plates, Steps and Bib cards through share.bib.lead) kept a miss logged as 0 reps
// as the top weight ("235 × 0") and could lead with a carry or a timed hold. Real
// bibLeadLift in a sandbox; nonRepLoad stubbed for Farmer's Carry (the real one is
// test-carry-strength.js's).
const { readIndexSource, extractFunction, runSandbox, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-bib-lead.js');
const src = readIndexSource();
const D = '2026-11-12';
const inp = (name, sets) => ({ex: {name}, log: [{date: D, sets}]});
const S = (weight, reps) => ({weight, reps});
const lead = (inputs, withStub = true) => runSandbox([extractFunction(src, 'bibLeadLift')],
  `${withStub ? 'function nonRepLoad(n){ return n === "Farmer\'s Carry"; }' : ''} __capture.push(bibLeadLift(${JSON.stringify(inputs)}, '${D}'));`)[0];

test('criterion 1: Bench 235×0 then 215×5, 215×5: the lead is 215 × 5, 5, never the miss', (assert)=>{
  assert.deepStrictEqual(lead([inp('Bench Press', [S(235, 0), S(215, 5), S(215, 5)])]), {name: 'Bench Press', topLb: 215, reps: ['5', '5']});
});

test('criterion 2: a lift with only misses gives way to the next lift with a made set, or null', (assert)=>{
  assert.deepStrictEqual(lead([inp('Bench Press', [S(235, 0), S(235, '0')]), inp('Squat', [S(275, 3)])]), {name: 'Squat', topLb: 275, reps: ['3']});
  assert.strictEqual(lead([inp('Bench Press', [S(235, 0)])]), null);
});

test('criterion 3: Farmer\'s Carry logged before Squat: the lead is Squat', (assert)=>{
  assert.deepStrictEqual(lead([inp("Farmer's Carry", [S(70, 40)]), inp('Squat', [S(275, 3)])]), {name: 'Squat', topLb: 275, reps: ['3']});
});

test('criterion 4: no misses and no carries: the same lead as before (the first lift\'s top weight and its reps)', (assert)=>{
  assert.deepStrictEqual(lead([inp('Bench Press', [S(185, 6), S(195, 4), S(195, 3)]), inp('Squat', [S(275, 5)])]), {name: 'Bench Press', topLb: 195, reps: ['4', '3']});
  assert.deepStrictEqual(lead([inp('Bench Press', [S(185, 6)])], false), {name: 'Bench Press', topLb: 185, reps: ['6']}, 'without nonRepLoad (a suite\'s sandbox) it still works');
});

test('review: a carry logged with a distance is not the bib\'s run either (bibRunLead), so a carry-only session has neither', (assert)=>{
  const { extractConst } = require('./testHelpers.js');
  const fns = ['entryHasLoggedSet', 'distanceOf', 'durationMinutesOf', 'getSetFieldUnit', 'isDistanceUnit', 'bibRunLead', 'bibLeadLift'].map(n => extractFunction(src, n));
  const [out] = runSandbox([extractConst(src, 'BIB_RUN_SKIP_RE'), ...fns], `
    var exerciseInfo = {"Farmer's Carry": {category: 'carry'}, 'Easy Run': {category: 'cardio'}}, distanceUnit = 'mi';
    function nonRepLoad(n){ return n === "Farmer's Carry"; } function fmtDistance(m){ return m + ' m'; } function computePace(){ return null; } function fmtPace(p){ return p; }
    function isLoggedSet(st){ return !!st && ((st.reps != null && st.reps !== '') || st.distance != null); }
    const carry = [{ex: {name: "Farmer's Carry"}, log: [{date: '${D}', sets: [{weight: 70, reps: 40, distance: 37}]}]}];
    const run = [{ex: {name: 'Easy Run'}, log: [{date: '${D}', sets: [{distance: 5000, reps: 30}]}]}];
    __capture.push({carryRun: bibRunLead(carry, '${D}'), carryLead: bibLeadLift(carry, '${D}'), run: bibRunLead(run, '${D}') && bibRunLead(run, '${D}').name});`);
  assert.strictEqual(out.carryRun, null, 'no run from the carry');
  assert.strictEqual(out.carryLead, null, 'no lead from the carry');
  assert.strictEqual(out.run, 'Easy Run', 'anchor: a real run is still the run');
});

run();