'use strict';
// v3.835 (BL-146): kettlebells load in bell sizes. The app modelled barbells
// and dumbbells only, so a "Kettlebell …" row in a custom routine was told
// "+5 lb next time", given 5 lb set-sheet steps and a percentage warm-up ramp,
// none of which a kettlebell owner can load.
//
// The size list (owner, 2026-12-20, option (a) on PR #468): kg in 2 kg steps
// to 24, then 4 kg; lb in 5 lb steps to 50, then 53/62/70…
//
// Real invocation: snapToLoadable, kettlebellNextSize, loadStepFor, the real
// buildPastSessions → analyzeProgressionSignal → computeSuggestedSet pipeline
// renderWorkout runs, buildGenericWarmupRamp / buildWarmupRamp, and the set
// sheet's real stepSetSheet in jsdom. Stubs: weightUnit and equipmentProfile.
//
// Sabotage: drop the kettlebell branch in snapToLoadable, and criteria 1 and 3
// fail.
const { readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-kettlebell-load.js');

const FNS = ['isMissedSet', 'topSetOf', 'sessionTopOf', 'buildPastSessions', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay',
  'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'analyzeProgressionSignal',
  'computeSuggestedSet', 'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise',
  'isDumbbellExercise', 'isKettlebellExercise', 'kettlebellNextSize', 'loadStepFor', 'toDisplayWeight', 'toCanonicalLb', 'trimUnitNum', 'fmtWeight',
  'smallestLoadStep', 'capClinicalRpeLoad', 'estimated1RM', 'rpeAdjustedE1RM', 'recentBestE1RM',
  'buildWarmupRamp', 'buildGenericWarmupRamp', 'snapRampWeight', 'pruneRampSteps', 'recommendNextSet'];
const CONSTS = ['DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES',
  'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'KETTLEBELL_SIZES', 'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS', 'TOP_SINGLE_BACKOFF'];
const chunks = [
  "var loadSuggestionMode = 'progression'; var selectedLogDate = '2026-11-09';",
  ...CONSTS.map(c => extractConst(src, c)),
  ...FNS.map(f => extractFunction(src, f)),
];
const sandbox = (body, unit) => runSandbox(chunks, `weightUnit = ${JSON.stringify(unit || 'kg')};\n${body}`);

// The pipeline renderWorkout runs for one row, from logged entries (weights in display units here).
function row(sessions, ex, unit){
  return sandbox(`
    const toLb = (w)=> toCanonicalLb(w);
    const log = ${JSON.stringify(sessions)}.map(s=> ({date: s.date, sets: s.sets.map(t=> ({weight: toLb(t[0]), reps: t[1], rpe: t[2] == null ? null : t[2]}))}));
    const ex = ${JSON.stringify(ex)};
    const past = buildPastSessions(log);
    const prior = [...log].sort((a,b)=> b.date < a.date ? -1 : 1)[0];
    const priorTop = sessionTopOf(prior);
    const signal = analyzeProgressionSignal(past, ex, 'hinge', 'strength');
    const rpeCtx = {e1rm: recentBestE1RM(past), stepE1rm: recentBestE1RM(past, {plain: true}), week: 2, program: 'strength', category: 'hinge'};
    const sug = computeSuggestedSet(prior.sets[0], signal, false, 'hinge', ex, priorTop, rpeCtx, prior);
    __capture.push({signal, sug});`, unit)[0];
}
const KB_ROW = {name: 'Kettlebell Row', sets: '4×6-12/side'};
const sess = (date, w, reps, n = 4, rpe = null) => ({date, sets: Array.from({length: n}, () => [w, reps, rpe])});

test('criterion 1 (kg): snapToLoadable(17, Kettlebell Row) up is 18, down is 16; 14 nearest is 14', (assert)=>{
  const [r] = sandbox(`__capture.push([snapToLoadable(17,'Kettlebell Row','up'), snapToLoadable(17,'Kettlebell Row','down'), snapToLoadable(14,'Kettlebell Row','nearest'), snapToLoadable(15.2,'Kettlebell Row','nearest'), snapToLoadable(26,'Kettlebell Row','nearest'), snapToLoadable(25.9,'Kettlebell Row','up'), snapToLoadable(60,'Kettlebell Row','up'), snapToLoadable(3,'Kettlebell Row','down')]);`);
  assert.deepStrictEqual(r, [18, 16, 14, 16, 28, 28, 60, 3]); // outside the list (60, 3): left alone, never moved the wrong way
});

test('criterion 2 (lb): snapToLoadable(52, Kettlebell Swing) up is 53, down is 50; dumbbells and barbells still snap to their own steps', (assert)=>{
  const [r] = sandbox(`__capture.push([snapToLoadable(52,'Kettlebell Swing','up'), snapToLoadable(52,'Kettlebell Swing','down'), snapToLoadable(57,'Kettlebell Swing','nearest'), snapToLoadable(52,'DB Row','up'), snapToLoadable(137,'Back Squat','up')]);`, 'lb');
  assert.deepStrictEqual(r, [53, 50, 53, 55, 140]);
});

test('criterion 3: two sessions of 4×12 at 16 kg on 4×6-12/side → increase naming the 18 kg bell; the ghost is 18 and reps restart at 6', (assert)=>{
  const r = row([sess('2026-11-02', 16, 12), sess('2026-11-05', 16, 12)], KB_ROW);
  assert.strictEqual(r.signal.type, 'increase');
  assert.ok(/move up to the 18 kg bell/.test(r.signal.message), r.signal.message);
  assert.ok(!/\badd\b|\+\s*\d/.test(r.signal.message), 'no "+5 lb"-style step: ' + r.signal.message);
  assert.deepStrictEqual({w: r.sug.weight, reps: r.sug.reps, reason: r.sug.reason}, {w: 18, reps: 6, reason: 'increase'});
});

test('criterion 3 (lb): one session at the top at RPE 8 on a 50 lb bell → the 53 lb bell, badge and ghost agree', (assert)=>{
  const r = row([sess('2026-11-05', 50, 12, 4, 8)], {name: 'Kettlebell Swing', sets: '4×8-12'}, 'lb');
  assert.strictEqual(r.signal.type, 'increase');
  assert.ok(/the 53 lb bell/.test(r.signal.message), r.signal.message);
  assert.strictEqual(r.sug.weight, 53);
});

test('criterion 4: two sessions under the floor at 20 kg → decrease naming the 18 kg bell; the ghost is 18', (assert)=>{
  const r = row([sess('2026-11-02', 20, 5), sess('2026-11-05', 20, 4)], KB_ROW);
  assert.strictEqual(r.signal.type, 'decrease');
  assert.ok(/drop to the 18 kg bell/.test(r.signal.message), r.signal.message);
  assert.strictEqual(r.sug.weight, 18);
});

test('on the heaviest bell (48 kg) the top of the range offers no increase and no heavier ghost', (assert)=>{
  const r = row([sess('2026-11-02', 48, 12), sess('2026-11-05', 48, 12)], KB_ROW);
  assert.strictEqual(r.signal, null);
  assert.strictEqual(r.sug, null);
});

test('review fix: on the lightest bell (4 kg) two short sessions name no lighter bell and ghost no "decrease" at the same weight; a deload never rounds up', (assert)=>{
  const r = row([sess('2026-11-02', 4, 5), sess('2026-11-05', 4, 4)], KB_ROW);
  assert.ok(!r.signal || r.signal.type !== 'decrease', JSON.stringify(r.signal));
  assert.ok(!r.sug || r.sug.reason !== 'decrease', JSON.stringify(r.sug));
  const [d] = sandbox(`__capture.push(computeSuggestedSet({weight: toCanonicalLb(4), reps: 10}, null, true, 'hinge', {name: 'Kettlebell Row', sets: '4×6-12'}, null, null, null).weight);`);
  assert.ok(d <= 4, 'deload ghost ' + d + ' is not heavier than 4 kg');
});

test('criterion 5: loadStepFor(Kettlebell Row) from 16 kg moves to 18 and 14 (not ±2.5); 24 → 28 is a 4 kg step; lb 50 → 53', (assert)=>{
  const [kg] = sandbox(`__capture.push([16 + loadStepFor('Kettlebell Row', 16, 1), 16 - loadStepFor('Kettlebell Row', 16, -1), 24 + loadStepFor('Kettlebell Row', 24, 1), 17 + loadStepFor('Kettlebell Row', 17, 1), loadStepFor('Back Squat'), loadStepFor('Cable Row')]);`);
  assert.deepStrictEqual(kg, [18, 14, 28, 18, 2.5, 2.5]);
  const [lb] = sandbox(`__capture.push([50 + loadStepFor('Kettlebell Swing', 50, 1), 53 - loadStepFor('Kettlebell Swing', 53, -1), loadStepFor('DB Row', 50, 1)]);`, 'lb');
  assert.deepStrictEqual(lb, [53, 50, 5]);
  const [ends] = sandbox(`__capture.push([4 - loadStepFor('Kettlebell Row', 4, -1), loadStepFor('Kettlebell Row', 48, 1), 0 + loadStepFor('Kettlebell Row', 0, 1)]);`);
  assert.deepStrictEqual(ends, [0, 2, 4], '− from the lightest bell empties to 0; + from empty is the lightest bell');
});

test('criterion 5 (set sheet): the real stepSetSheet − / + on a Kettlebell Row at 16 kg reads 18, then back to 16, then 14', (assert)=>{
  const html = `<div class="set-row"><span class="set-row-owner">Kettlebell Row</span></div><input id="setSheetWeight" value="16">`;
  const { window, document } = runJsdom(html, "var weightUnit = 'kg'; var equipmentProfile = null;", [
    extractConst(src, 'KETTLEBELL_SIZES'), extractConst(src, 'BARBELL_STANDARDS'), extractConst(src, 'DUMBBELL_DEFAULTS'), extractConst(src, 'BARBELL_EXERCISES'),
    extractConst(src, 'setSheetState'),
    ...['getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'isKettlebellExercise', 'kettlebellNextSize', 'loadStepFor', 'trimUnitNum', 'setSheetWeightStep', 'stepSetSheet'].map(f => extractFunction(src, f)),
    "setSheetState.row = document.querySelector('.set-row'); window.__step = stepSetSheet;",
  ]);
  const input = document.getElementById('setSheetWeight');
  const seen = [];
  window.__step('weight', 1); seen.push(input.value);
  window.__step('weight', -1); seen.push(input.value);
  window.__step('weight', -1); seen.push(input.value);
  assert.deepStrictEqual(seen, ['18', '16', '14']);
});

test('the in-session "go up" after an easy top set is one bell (16 → 18 kg), and a drop set lands on a real bell (18 → 12 kg: 25% lighter, snapped down)', (assert)=>{
  const [r] = sandbox(`
    const rec = recommendNextSet({weight: '16', reps: '12', rpe: '7'}, '4×6-12', loadStepFor('Kettlebell Row', 16, 1), false);
    const drop = computeSuggestedSet({weight: toCanonicalLb(18), reps: 10}, {type: 'drop', n: 1}, false, 'hinge', {name: 'Kettlebell Row', sets: '4×6-12'}, null, null, null);
    __capture.push([rec.weight, drop && drop.weight]);`);
  assert.deepStrictEqual(r, ['18', 12]);
});

test('criterion 6: no warm-up ramp on Kettlebell Swing at 24 kg; Squat at 225 lb is unchanged (snapshot)', (assert)=>{
  const [kb] = sandbox(`__capture.push(buildGenericWarmupRamp(toCanonicalLb(24), 'Kettlebell Swing').length);`);
  assert.strictEqual(kb, 0);
  const [sq] = sandbox(`__capture.push(buildWarmupRamp(225, 'Squat'));`, 'lb');
  assert.deepStrictEqual(sq, [
    {label: 'Bar only', short: 'Bar', weight: 45, reps: '8-10'},
    {label: '~40%', short: '40%', weight: 90, reps: 5},
    {label: '~60%', short: '60%', weight: 135, reps: 3},
    {label: '~80%', short: '80%', weight: 180, reps: 2},
  ]);
  const [db] = sandbox(`__capture.push(buildGenericWarmupRamp(100, 'DB Bench Press').map(s=> s.weight));`, 'lb');
  assert.deepStrictEqual(db, [30, 55, 75]);
});

test('detector: "Kettlebell" names only; dumbbell, barbell and look-alike names are not kettlebells', (assert)=>{
  const [r] = sandbox(`__capture.push(['Kettlebell Swing', 'Single-Arm kettlebell Row', 'DB Row', 'Back Squat', 'Kettlebells', 'Bell Row'].map(isKettlebellExercise));`);
  assert.deepStrictEqual(r, [true, true, false, false, false, false]);
});

run();
