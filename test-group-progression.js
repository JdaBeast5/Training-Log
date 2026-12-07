'use strict';
// v3.750 (BL-102): progression by group kind. Flows hold; circuits add a round
// once every member is at the top two sessions running (up to the written
// rounds + 2); intervals add rounds only, up to maxRounds; rehab, and any
// group on medical or senior, never (cap 0). Members of a round group never
// climb on their own (suggestRepProgression); a lone hold still does (BL-11).
//
// Real: groupProgression, suggestRepProgression, parseTopRep, parseSetCount;
// assembleGroup (test-round-groups.js's harness) for the tag line.
//
// Sabotage: remove the medical/senior gate and criterion 4 fails; let flows
// through and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-group-progression.js');
const src = readIndexSource();
const CHUNKS = ["var selectedLogDate = '2026-12-07'; var exerciseInfo = {};", extractConst(src, 'GROUP_EXTRA_ROUNDS'),
  ...['groupProgression', 'suggestRepProgression', 'parseTopRep', 'parseSetCount'].map(f => extractFunction(src, f))];
const sbx = body => runSandbox(CHUNKS, body)[0];
const sessions = (reps, dates = ['2026-12-01', '2026-12-04']) => dates.map(date => ({date, sets: reps.map(r => ({reps: r}))}));
const call = (group, members, program = 'bodyweight') => sbx(`__capture.push(groupProgression(${JSON.stringify(group)}, ${JSON.stringify(members)}, ${JSON.stringify(program)}));`);

const CIRCUIT = {kind: 'circuit', size: 3, roundRest: 60, rounds: 4};
const circuitMembers = (topFor = () => [12, 12, 12, 12]) => [
  {ex: {name: 'Push-up', sets: '4×8-12'}, log: sessions(topFor(0))},
  {ex: {name: 'Air Squat', sets: '4×15'}, log: sessions([15, 15, 15, 15])},
  {ex: {name: 'Plank', sets: '4×30s'}, log: sessions([30, 30, 30, 30])}];

test('criterion 1 (flow): every hold at the top two sessions running: no round, and no +5 s for a member; the same hold alone still gets +5 s', (assert)=>{
  const flow = {kind: 'flow', size: 2, roundRest: 30, rounds: 3};
  const members = [{ex: {name: 'Tree Pose', sets: '3×30s'}, log: sessions([30, 30, 30])}, {ex: {name: 'Chair Pose', sets: '3×30s'}, log: sessions([30, 30, 30])}];
  assert.strictEqual(call(flow, members), null);
  const r = sbx(`__capture.push([suggestRepProgression(${JSON.stringify(members[0].log)}, ${JSON.stringify(members[0].ex)}, 'yoga', 'flow'),
    suggestRepProgression(${JSON.stringify(members[0].log)}, ${JSON.stringify(members[0].ex)}, 'yoga')]);`);
  assert.strictEqual(r[0], null, 'a flow member holds');
  assert.deepStrictEqual(r[1], {value: 35, unit: 's'}, 'BL-11 unchanged outside a group');
});

test('criterion 2 (circuit): every member at the top twice: 5 rounds; one member short once: none; at written + 2: none', (assert)=>{
  assert.deepStrictEqual(call(CIRCUIT, circuitMembers()), {addRound: true, rounds: 5, words: 'Ready for 5 rounds: tap + Add a round'});
  const short = circuitMembers(); short[0].log[1].sets[2].reps = 10;
  assert.strictEqual(call(CIRCUIT, short), null);
  const six = circuitMembers(() => [12, 12, 12, 12, 12, 12]).map(m => ({...m, log: sessions(Array(6).fill(m.log[0].sets[0].reps))}));
  assert.strictEqual(call(CIRCUIT, six), null, '6 = 4 written + 2');
  const five = circuitMembers().map(m => ({...m, log: sessions(Array(5).fill(m.log[0].sets[0].reps))}));
  assert.strictEqual(call(CIRCUIT, five).rounds, 6, 'anchor: from 5 logged rounds, 6');
  assert.strictEqual(sbx(`__capture.push(suggestRepProgression(${JSON.stringify(sessions([12, 12, 12, 12]))}, {name:'Push-up', sets:'4×8-12'}, 'bodyweight', 'circuit'));`), null, 'a circuit member at the top: the round takes over');
});

test('criterion 3 (interval): a Tabata at 8/8: none (maxRounds 8); maxRounds 10 at 6/6: a seventh round', (assert)=>{
  const tabata = {kind: 'interval', size: 1, work: 20, roundRest: 10, maxRounds: 8, rounds: 8};
  assert.strictEqual(call(tabata, [{ex: {name: 'Jump Rope — Tabata Intervals', sets: '8×20s'}, log: sessions(Array(8).fill(20))}], 'jumprope'), null);
  const ten = {kind: 'interval', size: 1, work: 30, roundRest: 30, maxRounds: 10, rounds: 6};
  assert.deepStrictEqual(call(ten, [{ex: {name: 'Bike Sprints', sets: '6×30s'}, log: sessions(Array(6).fill(30))}], 'cycling'), {addRound: true, rounds: 7, words: 'Ready for 7 rounds: tap + Add a round'});
  assert.strictEqual(call(ten, [{ex: {name: 'Bike Sprints', sets: '6×30s'}, log: sessions([30, 30, 30, 30, 30, 25])}], 'cycling'), null, 'a short round: none');
});

test('criterion 4 (hard cap): the criterion-2 circuit on medical or senior: none; a rehab group anywhere: none', (assert)=>{
  assert.strictEqual(call(CIRCUIT, circuitMembers(), 'medical'), null);
  assert.strictEqual(call(CIRCUIT, circuitMembers(), 'senior'), null);
  assert.strictEqual(call({...CIRCUIT, kind: 'rehab'}, circuitMembers(), 'bodyweight'), null);
  assert.ok(call(CIRCUIT, circuitMembers(), 'bodyweight'), 'anchor: the same circuit elsewhere progresses');
});

test('criterion 5 (not automatic): the group shows the words, and its rows stay as written', (assert)=>{
  const { mount, piece, list } = require('./test-round-groups.js');
  const ui = mount();
  const pieces = ['Push-up', 'Air Squat', 'Plank'].map((n, i) => piece(i, n, '4×12'));
  pieces[0].ex.group = {kind: 'circuit', size: 3, roundRest: 60};
  const g = JSON.parse(ui.window.eval(`JSON.stringify(exerciseGroups(${JSON.stringify(pieces.map(p => p.ex))})[0])`));
  g.ready = {addRound: true, rounds: 5, words: 'Ready for 5 rounds: tap + Add a round'};
  ui.assemble(pieces, g);
  const block = list(ui.window).querySelector('.round-group');
  assert.strictEqual(block.querySelector('.round-group-ready').textContent, 'Ready for 5 rounds: tap + Add a round');
  assert.strictEqual(block.dataset.ready, 'Ready for 5 rounds: tap + Add a round');
  assert.strictEqual(block.querySelectorAll('.set-row').length, 12, 'still 4 rounds of 3');
});

test('renderWorkout passes each exercise\'s group kind and works out each group\'s progression (real source)', (assert)=>{
  const fn = extractFunction(src, 'renderWorkout');
  assert.match(fn, /suggestRepProgression\(ownLogs\[i\], ex, activeProgram, \(roundGroups\.find\(g => i >= g\.start && i < g\.start \+ g\.size\) \|\| \{\}\)\.kind\)/);
  assert.match(fn, /g\.ready = groupProgression\(g, /);
});

run();
