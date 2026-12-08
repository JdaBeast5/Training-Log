'use strict';
// Behavioral coverage for the warm-up ramp / plate-rounding engine —
// buildWarmupRamp, buildGenericWarmupRamp, snapRampWeight, pruneRampSteps,
// calcPlatesPerSide, getEquipment, snapToLoadable. Flagged Tier 1 (highest
// risk, math-heavy) in the stabilization plan because a wrong number here is
// a wrong number on the bar, not a cosmetic bug.
//
// All expected values below were hand-traced against the REAL extracted
// source (see the calculation walkthroughs in the plan/commit history), not
// guessed — e.g. calcPlatesPerSide(225) landing on two 45s per side is the
// well-known "225 = bar + 2x45/side" fact, used here as a sabotage anchor:
// a broken plate-fill loop would not reproduce it by accident.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();

const chunks = [
  extractConst(src, 'BARBELL_STANDARDS'),
  extractConst(src, 'DUMBBELL_DEFAULTS'),
  extractConst(src, 'BARBELL_EXERCISES'),
  extractConst(src, 'LB_PER_KG'),
  extractFunction(src, 'isBarbellExercise'),
  extractFunction(src, 'isDumbbellExercise'),
  extractFunction(src, 'roundToIncrement'),
  extractFunction(src, 'toDisplayWeight'),
  extractFunction(src, 'trimUnitNum'),
  extractFunction(src, 'getEquipment'),
  extractFunction(src, 'snapToLoadable'),
  extractFunction(src, 'snapRampWeight'),
  extractFunction(src, 'pruneRampSteps'),
  extractFunction(src, 'indexRampSteps'),
  extractFunction(src, 'visibleRampSteps'),
  extractFunction(src, 'buildWarmupRamp'),
  extractFunction(src, 'buildGenericWarmupRamp'),
];

const { test, run } = makeRunner('test-warmup-ramp-and-plates.js');

// v3.300 (owner request): the plate calculator and voice set logging were removed with the set chips.
// The three calcPlatesPerSide tests went with the calculator (its only user).
// Loadability is still the job of getEquipment + snapToLoadable, tested below.
test('REMOVED (v3.300): calcPlatesPerSide and formatPlateResult are gone; snapToLoadable remains', (assert)=>{
  assert.ok(!/function calcPlatesPerSide\b|function formatPlateResult\b/.test(src));
  assert.ok(/function snapToLoadable\b/.test(src));
});

test('getEquipment falls back to commercial-gym defaults when no profile is saved', (assert)=>{
  const [eq] = runSandbox(chunks, `__capture.push(getEquipment());`);
  assert.strictEqual(eq.bar, 45);
  assert.deepStrictEqual(eq.plates, [45,35,25,10,5,2.5]);
  assert.strictEqual(eq.dbIncrement, 5);
});

test('a home-gym profile missing the 2.5s changes the smallest loadable jump to 10 lb', (assert)=>{
  const [step] = runSandbox(chunks, `
    equipmentProfile = { lb: { bar: 45, plates: [45,35,25,10,5] } };
    var eq = getEquipment();
    __capture.push(2 * eq.plates[eq.plates.length - 1]);
  `);
  assert.strictEqual(step, 10);
});

test('snapToLoadable never rounds a weight below the bar up to the bar', (assert)=>{
  const [snapped] = runSandbox(chunks, `__capture.push(snapToLoadable(30, 'Back Squat', 'nearest'));`);
  assert.strictEqual(snapped, 30);
});

test('snapToLoadable direction matters: up never rounds down, down never rounds up', (assert)=>{
  const [up, down] = runSandbox(chunks, `
    __capture.push(snapToLoadable(151, 'Back Squat', 'up'));
    __capture.push(snapToLoadable(151, 'Back Squat', 'down'));
  `);
  // step = 2*2.5 = 5, base = 45. 151 -> over=106, k=21.2
  assert.strictEqual(up, 155);
  assert.strictEqual(down, 150);
});

test('buildWarmupRamp at working=95 lb drops the ~40% rung (it would land under the bar)', (assert)=>{
  const [ramp] = runSandbox(chunks, `__capture.push(buildWarmupRamp(95, 'Back Squat'));`);
  assert.strictEqual(ramp.length, 3, 'expected Bar/60%/80% only, ~40% pruned');
  assert.deepStrictEqual(ramp.map(s=> s.label), ['Bar only', '~60%', '~80%']);
  assert.deepStrictEqual(ramp.map(s=> s.weight), [45, 55, 75]);
});

test('buildWarmupRamp at working=115 lb drops ~40% (it would land exactly on the bar, showing 45 twice)', (assert)=>{
  const [ramp] = runSandbox(chunks, `__capture.push(buildWarmupRamp(115, 'Back Squat'));`);
  assert.strictEqual(ramp.length, 3);
  assert.deepStrictEqual(ramp.map(s=> s.label), ['Bar only', '~60%', '~80%']);
  assert.deepStrictEqual(ramp.map(s=> s.weight), [45, 70, 90]);
});

test('buildWarmupRamp ramp always strictly ascends and stays under the working weight', (assert)=>{
  const [ramp] = runSandbox(chunks, `__capture.push(buildWarmupRamp(315, 'Deadlift'));`);
  for(let i = 1; i < ramp.length; i++){
    assert.ok(ramp[i].weight > ramp[i-1].weight, `step ${i} (${ramp[i].weight}) did not strictly increase over step ${i-1} (${ramp[i-1].weight})`);
  }
  for(const step of ramp){
    assert.ok(step.weight < 315, `step ${step.label} (${step.weight}) was not under the working weight`);
  }
});

test('buildGenericWarmupRamp (non-barbell) rounds to flat 5 lb increments and keeps all three rungs when they ascend cleanly', (assert)=>{
  const [ramp] = runSandbox(chunks, `__capture.push(buildGenericWarmupRamp(200, 'Leg Press'));`);
  assert.deepStrictEqual(ramp.map(s=> s.label), ['~30%', '~55%', '~75%']);
  assert.deepStrictEqual(ramp.map(s=> s.weight), [60, 110, 150]);
});

test('pruneRampSteps drops a non-ascending step and anything at/above the working weight (direct unit test, not just via buildWarmupRamp)', (assert)=>{
  const [pruned] = runSandbox(chunks, `
    var steps = [
      {label:'A', weight:45},
      {label:'B', weight:45},  // duplicate of A -> dropped
      {label:'C', weight:60},
      {label:'D', weight:100}, // >= working (95) -> dropped
    ];
    __capture.push(pruneRampSteps(steps, 95));
  `);
  assert.deepStrictEqual(pruned.map(s=> s.label), ['A', 'C']);
});

test('visibleRampSteps hides by label, not by index, so hiding one rung does not misassign the rest', (assert)=>{
  const [visible] = runSandbox(chunks, `
    var indexed = indexRampSteps([{label:'Bar only', weight:45}, {label:'~60%', weight:55}, {label:'~80%', weight:75}]);
    __capture.push(visibleRampSteps(indexed, ['~60%']));
  `);
  assert.strictEqual(visible.length, 2);
  assert.deepStrictEqual(visible.map(s=> s.label), ['Bar only', '~80%']);
  // idx must still reflect original computed position, not post-filter position
  assert.strictEqual(visible[1].idx, 2);
});

test('kg mode: buildGenericWarmupRamp rounds to 2.5 kg increments, not the lb 5 lb rule', (assert)=>{
  // workingWeightLb is always canonical lb regardless of display unit — 90 lb
  // converts to a 40.8 kg display working weight (toDisplayWeight's own
  // rounding), verified numerically before writing this assertion.
  const [ramp] = runSandbox(chunks, `
    weightUnit = 'kg';
    __capture.push(buildGenericWarmupRamp(90, 'Leg Press'));
  `);
  assert.deepStrictEqual(ramp.map(s=> s.weight), [12.5, 22.5, 30]);
});

// v3.791 (BL-127, exercise-auditor): a ~40% step less than 20 lb (9 kg) over
// the bar is hidden by rule. It is marked in buildWarmupRamp and hidden by
// visibleRampSteps AFTER indexRampSteps, so the later steps keep their idx and
// their saved entry.warmups[idx]. Real buildWarmupRamp, indexRampSteps,
// visibleRampSteps and buildWarmupRampRowsHtml (the rendered rows).
// Sabotage: move the rule into pruneRampSteps, and criterion 3 fails (the
// ~60% row reads the ~40% step's saved 55).
const BL127 = [...chunks, extractFunction(src, 'escapeHtml'), extractFunction(src, 'warmupRepsValue'), extractFunction(src, 'buildWarmupRampRowsHtml'), extractFunction(src, 'keepLoggedRampSteps') /* v3.795 (BL-128) */];
function bl127(workingLb, saved, setup = ''){
  const { runJsdom } = require('./testHelpers.js');
  const { window, document } = runJsdom('<div id="r"></div>', "var weightUnit = 'lb'; var equipmentProfile = null;", [...BL127, setup]);
  const ramp = window.eval(`indexRampSteps(buildWarmupRamp(${workingLb}, 'Back Squat'))`);
  // As renderWorkout does since v3.795 (BL-128): a logged step the rule hides shows after all.
  document.getElementById('r').innerHTML = window.eval(`buildWarmupRampRowsHtml(visibleRampSteps(indexRampSteps(keepLoggedRampSteps(buildWarmupRamp(${workingLb}, 'Back Squat'), ${JSON.stringify(saved || [])})), []), ${JSON.stringify(saved || [])})`);
  const rows = [...document.querySelectorAll('#r .warmup-set-row')].map(r => ({label: r.dataset.stepLabel, idx: +r.dataset.stepIdx,
    w: r.querySelector('.warmup-weight').value, reps: r.querySelector('.warmup-reps').value}));
  return {ramp, rows};
}
test('BL-127 criterion 1: at 135 lb on a 45 bar the rows are 45x8, 80x3 and 110x2; the hidden ~40% (55) keeps idx 1', (assert)=>{
  const {ramp, rows} = bl127(135);
  assert.deepStrictEqual(rows.map(r => r.w + 'x' + r.reps), ['45x8', '80x3', '110x2']);
  assert.deepStrictEqual(rows.map(r => r.idx), [0, 2, 3], 'the visible steps keep their computed positions');
  const forty = ramp.find(s => s.label === '~40%');
  assert.ok(forty, 'anchor: the ~40% step is still computed');
  assert.strictEqual(forty.weight, 55);
  assert.strictEqual(forty.idx, 1);
  assert.strictEqual(forty.ruleHidden, true);
});
test('BL-127 criterion 2: at 225 lb all four steps show (~40% is 90, 45 over the bar)', (assert)=>{
  const {ramp, rows} = bl127(225);
  assert.deepStrictEqual(rows.map(r => r.label), ['Bar only', '~40%', '~60%', '~80%']);
  assert.strictEqual(ramp[1].weight, 90);
  assert.ok(!ramp.some(s => s.ruleHidden));
});
test('BL-127 criterion 3: an entry saved under the old ramp (warmups[2] = 80x3) still shows 80x3 on the ~60% row', (assert)=>{
  const saved = [{weight: 45, reps: 8, done: true}, {weight: 55, reps: 5, done: true}, {weight: 80, reps: 3}];
  const {rows} = bl127(135, saved);
  const sixty = rows.find(r => r.label === '~60%');
  assert.ok(sixty, 'anchor: a ~60% row');
  assert.strictEqual(sixty.idx, 2);
  assert.strictEqual(sixty.w + 'x' + sixty.reps, '80x3');
  // 2026-12-08 (v3.795, BL-128): a logged step the rule hides shows after all, so its
  // saved 55 is back, on its own ~40% row only (never on ~60%'s).
  assert.deepStrictEqual(rows.filter(r => r.w === '55').map(r => r.label + '@' + r.idx), ['~40%@1']);
});
test('BL-127 criterion 4: kg mode, 60 kg on a 20 kg bar: ~40% (25 kg, 5 over) is hidden; 100 kg keeps its ~40% (40, 20 over)', (assert)=>{
  const setup = "weightUnit = 'kg';";
  const sixty = bl127(60 / 0.453592, [], setup);
  const forty = sixty.ramp.find(s => s.label === '~40%');
  assert.ok(forty, 'anchor: computed');
  assert.strictEqual(sixty.ramp[0].weight, 20, 'anchor: a 20 kg bar');
  assert.strictEqual(forty.weight, 25);
  assert.strictEqual(forty.ruleHidden, true);
  assert.ok(!sixty.rows.some(r => r.label === '~40%'));
  const hundred = bl127(100 / 0.453592, [], setup);
  assert.ok(hundred.rows.some(r => r.label === '~40%'), 'a 20 kg gap shows');
});
test('BL-127: buildGenericWarmupRamp is unchanged (no step is rule-hidden); one rule site (comments stripped)', (assert)=>{
  const [g] = runSandbox(chunks, `__capture.push(buildGenericWarmupRamp(135, 'Leg Press'));`);
  assert.ok(g.length >= 1 && !g.some(s => s.ruleHidden));
  const strip = f => extractFunction(src, f).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((strip('buildWarmupRamp').match(/ruleHidden: true/g) || []).length, 1, 'the rule is marked once, in buildWarmupRamp');
  const [kept] = runSandbox(chunks, `__capture.push(visibleRampSteps([{label:'a', idx:0}, {label:'b', idx:1, ruleHidden:true}], []).map(s => s.label));`);
  assert.deepStrictEqual(kept, ['a'], 'the real visibleRampSteps drops a ruleHidden step');
  assert.ok(!/ruleHidden/.test(extractFunction(src, 'pruneRampSteps')), 'not in pruneRampSteps');
});

// v3.795 (BL-128, owner "Go with your recommendation"): BL-127's rule applies
// to every step after the bar, not just ~40%. At 95 lb ~40% is already pruned
// (under the bar) and ~60% snapped to 55, 10 over the bar. Sabotage: limit the
// rule to ~40% again, and the 95 lb case fails.
test('BL-128 criterion 1: at 95 lb on a 45 bar the rows are 45x8 and 75x2; the hidden ~60% (55) keeps its idx', (assert)=>{
  const {ramp, rows} = bl127(95);
  assert.deepStrictEqual(rows.map(r => r.w + 'x' + r.reps), ['45x8', '75x2']);
  const sixty = ramp.find(s => s.label === '~60%');
  assert.ok(sixty, 'anchor: ~60% is computed');
  assert.strictEqual(sixty.weight, 55);
  assert.strictEqual(sixty.ruleHidden, true);
  assert.deepStrictEqual(rows.map(r => r.idx), [0, sixty.idx + 1], 'the ~80% row keeps the idx after the hidden step');
  assert.ok(rows.length >= 2, 'something after the bar always shows');
});
test('BL-128 criterion 2: 135 lb and 225 lb are as before (45/80/110; all four)', (assert)=>{
  assert.deepStrictEqual(bl127(135).rows.map(r => r.w), ['45', '80', '110']);
  assert.deepStrictEqual(bl127(225).rows.map(r => r.w), ['45', '90', '135', '180']);
});
test('BL-128 criterion 3: kg, 43 kg on a 20 kg bar: ~60% (25 kg, 5 over) is hidden, ~80% (35 kg) shows', (assert)=>{
  const r = bl127(43 / 0.453592, [], "weightUnit = 'kg';");
  assert.strictEqual(r.ramp[0].weight, 20, 'anchor: a 20 kg bar');
  const sixty = r.ramp.find(s => s.label === '~60%');
  assert.strictEqual(sixty.weight, 25);
  assert.strictEqual(sixty.ruleHidden, true);
  assert.deepStrictEqual(r.rows.map(x => x.w), ['20', '35']);
});

test('BL-128 review: a 65 lb bar at 95 lb keeps its one step after the bar (75, 10 over): the bar is never the whole ramp', (assert)=>{
  const r = bl127(95, [], "equipmentProfile = { lb: { bar: 65, plates: [45,35,25,10,5,2.5] } };");
  assert.strictEqual(r.ramp[0].weight, 65, 'anchor: a 65 lb bar');
  assert.ok(r.rows.length >= 2, 'a step after the bar: ' + r.rows.map(x => x.w).join(', '));
  assert.strictEqual(r.rows[r.rows.length - 1].w, '75');
});
test('BL-128 review: a step logged before the rule hid it still shows, with its logged values (95 lb, ~60% 55x3 done)', (assert)=>{
  const saved = [{weight: 45, reps: 8, done: true}, {weight: 55, reps: 3, done: true}];
  const r = bl127(95, saved);
  assert.deepStrictEqual(r.rows.map(x => x.w + 'x' + x.reps), ['45x8', '55x3', '75x2']);
  assert.deepStrictEqual(bl127(95, [{weight: 45, reps: 8, done: true}]).rows.map(x => x.w), ['45', '75'], 'anchor: not logged, still hidden');
});

test('BL-128 review anchor: renderWorkout keeps logged steps (one real call, comments stripped) and builds the visible rows from them', (assert)=>{
  const rw = extractFunction(src, 'renderWorkout').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((rw.match(/\bkeepLoggedRampSteps\(ramp, saved\)/g) || []).length, 1);
  assert.match(rw, /visibleRampSteps\(indexRampSteps\(shownRamp\), skipped\)/);
});

// v3.791 (BL-127) review fixes, each run from renderWorkout's / the strip
// wiring's own statements (anchored: exactly one slice each).
//  - "Restore N hidden steps" doesn't count a skipped label the rule also
//    hides (nothing would come back); the strip carries data-rule-hidden.
//  - Skip records the rule-hidden labels too, so a heavier basis later that
//    shows ~40% again doesn't bring back a skipped warm-up.
// Sabotage: count skipped.length again, or drop the data-rule-hidden concat
// from Skip, and the matching case fails.
const RW = extractFunction(src, 'renderWorkout');
function rampSlice(){
  const a = RW.indexOf('          const ruleHiddenLabels = ');
  const b = RW.indexOf('${restoreHtml}</div>`;', a);
  return {a, b, text: RW.slice(a, b + '${restoreHtml}</div>`;'.length)};
}
test('BL-127 review: Restore counts only steps that can come back; the strip names the rule-hidden step', (assert)=>{
  const {a, b, text} = rampSlice();
  assert.ok(a > 0 && b > a, 'anchor: the slice exists');
  assert.strictEqual(RW.split('const ruleHiddenLabels = ').length - 1, 1, 'anchor: one slice');
  const strip = (workingLb, skipped) => {
    const { window, document } = require('./testHelpers.js').runJsdom('<div id="r"></div>', "var weightUnit = 'lb'; var equipmentProfile = null;", [...BL127,
      `function run(){ const ramp = buildWarmupRamp(${workingLb}, 'Back Squat'); const skipped = ${JSON.stringify(skipped)};
        const shownRamp = keepLoggedRampSteps(ramp, []); /* v3.795 (BL-128): renderWorkout's line before the slice */
        const visibleSteps = visibleRampSteps(indexRampSteps(shownRamp), skipped); const warmupSetsEnabled = true, isFallback = false;
        const rampBasis = {from: 'logged'}; const rampRows = ''; const ex = {name: 'Back Squat'}, priorSourceLabel = '';
        function buildWarmupNudgeHtml(){ return 'nudge'; } let warmupHtml = '';
        ${text}
        return warmupHtml; }`]);
    document.getElementById('r').innerHTML = window.run();
    return document.querySelector('#r .warmup-strip');
  };
  const ruleOnly = strip(135, ['~40%']);
  assert.strictEqual(ruleOnly.querySelector('.warmup-restore-btn'), null, 'a skipped step the rule hides: no Restore button');
  assert.strictEqual(ruleOnly.dataset.ruleHidden, '~40%');
  const both = strip(135, ['~40%', '~60%']);
  assert.strictEqual(both.querySelector('.warmup-restore-btn').textContent, 'Restore 1 hidden step');
  const heavy = strip(225, ['~40%']);
  assert.strictEqual(heavy.querySelector('.warmup-restore-btn').textContent, 'Restore 1 hidden step', 'at 225 the ~40% step can come back');
  assert.strictEqual(heavy.dataset.ruleHidden, undefined);
});
test('BL-127 review: Skip records the rule-hidden step with the visible ones', async (assert)=>{
  const W = extractFunction(src, 'wireSetsBlock');
  const a = W.indexOf("  const warmupStrip = block.querySelector('.warmup-strip');");
  const b = W.indexOf("  const warmupRestoreBtn = ", a);
  assert.ok(a > 0 && b > a, 'anchor: the slice exists');
  assert.strictEqual(W.split('warmupStrip._skipAll = async').length - 1, 1, 'anchor: one Skip');
  const { window, document } = require('./testHelpers.js').runJsdom(`<div class="exercise-block"><div class="warmup-strip" data-rule-hidden="~40%">
      <div class="warmup-set-row" data-step-label="Bar only"></div><div class="warmup-set-row" data-step-label="~60%"></div><div class="warmup-set-row" data-step-label="~80%"></div></div></div>`,
    `window.storage = {get: async () => null, set: async () => {}}; var activeProgram = 'strength', activeDay = 'd1', selectedLogDate = '2026-12-08';
     function exKey(){ return 'ex:strength:d1:0'; } async function getExLog(){ return []; } async function renderWorkout(){} function showUndoToast(){}
     window.__saved = null; async function saveExWarmupSkipped(d, s, labels){ window.__saved = labels; }
     function wire(block, slot, subVariant, ex){ ${W.slice(a, b)} }`, []);
  const strip = document.querySelector('.warmup-strip');
  window.wire(document.querySelector('.exercise-block'), 0, null, {name: 'Back Squat'});
  await strip._skipAll();
  assert.deepStrictEqual([...window.__saved], ['Bar only', '~60%', '~80%', '~40%']);
});

run();
