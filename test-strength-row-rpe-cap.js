'use strict';
// v3.941 (BL-183, audit W1): in RPE mode a strength-range row (5 reps or fewer, labelled
// "2–3 RIR (last set 1–2)") stops at RPE 8; weeks 3 and 4 used to ask 8.5 and 9, past its
// own label. Hypertrophy and isolation rows keep the week's target; the clinical cap (7)
// and a row's own RPE (BL-139) are unchanged.
// Sandbox: the real targetRirLabel (and its tables), rpeTargetFor, rpeTargetForDay and
// isStrengthRangeRow from index.html, exerciseInfo stubbed with three lifts.
//  1. Week 4: a 5x5 squat's target is 8, and RPE 8 is inside its label (2–3 RIR = RPE 7–8,
//     the last set 1–2 = RPE 8–9). Week 3: 8 too. Weeks 1–2: unchanged (7.5, 8).
//  2. Week 4: a 3x8-10 squat (hypertrophy) and a curl (isolation) keep RPE 9.
//  3. Medical and Senior keep 7; a deload week keeps its own; a row's own RPE is kept.
//  4. The badge and the load read rpeTargetForDay, and both rpeCtx sites set strengthRow.
//  Sabotage: a copy without the cap gives the week-4 squat RPE 9.
const { makeRunner, readIndexSource, extractFunction, extractConst, runSandbox } = require('./testHelpers.js');
const { test, run } = makeRunner('test-strength-row-rpe-cap.js');
const SRC = readIndexSource();
const CONSTS = ['DELOAD_CYCLE_WEEKS', 'COMPOUND_CATEGORIES', 'RPE_BY_CYCLE_WEEK', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'EASIER_DAY_RPE', 'STRENGTH_ROW_RPE_CAP'];
const FNS = ['cycleWeekOf', 'targetRpeForWeek', 'getRepRangeTier', 'targetRirLabel', 'rpeTargetFor', 'rpeTargetForDay', 'isStrengthRangeRow'];
function chunks(src = SRC){
  return ["var exerciseInfo = {'Back Squat': {category: 'squat'}, 'Barbell Curl': {category: 'arms'}};",
    ...CONSTS.map(n => extractConst(src, n)), ...FNS.map(n => extractFunction(src, n))];
}
const T = (week, ex, program = 'strength', extra = {}) => `(() => { const ex = ${JSON.stringify(ex)}; return rpeTargetForDay(Object.assign({week: ${week}, program: '${program}', category: (exerciseInfo[ex.name] || {}).category, strengthRow: isStrengthRangeRow(ex, '${program}'), rowRpe: null}, ${JSON.stringify(extra)}), ${extra.deload ? 'true' : 'false'}); })()`;
const SQUAT5 = {name: 'Back Squat', sets: '5×5'}, SQUAT8 = {name: 'Back Squat', sets: '3×8-10'}, CURL = {name: 'Barbell Curl', sets: '3×10-12'};

test('1: a strength-range row stops at RPE 8 in weeks 3 and 4, inside its own label; weeks 1-2 unchanged', assert => {
  const r = runSandbox(chunks(), `__capture.push(targetRirLabel(${JSON.stringify(SQUAT5)}, 'strength', false) === RIR_TARGETS.strength, ${T(1, SQUAT5)}, ${T(2, SQUAT5)}, ${T(3, SQUAT5)}, ${T(4, SQUAT5)}, RIR_TARGETS.strength.short);`);
  assert.strictEqual(r[0], true, 'anchor: a 5x5 squat shows the strength band');
  assert.deepStrictEqual(r.slice(1, 5), [7.5, 8, 8, 8], 'weeks 1-4');
  assert.ok(/2[–-]3 RIR/.test(r[5]), 'anchor: the band reads 2–3 RIR: ' + r[5]);
  // 2–3 RIR is RPE 7–8 and the last set 1–2 is RPE 8–9: 8 sits inside both.
  assert.ok(r[4] >= 7 && r[4] <= 9 && 10 - r[4] >= 1 && 10 - r[4] <= 3, 'RPE 8 is inside the label');
});

test('2: hypertrophy and isolation rows keep RPE 9 in week 4', assert => {
  const r = runSandbox(chunks(), `__capture.push(${T(4, SQUAT8)}, ${T(4, CURL)}, isStrengthRangeRow(${JSON.stringify(SQUAT8)}, 'strength'), isStrengthRangeRow(${JSON.stringify(CURL)}, 'strength'));`);
  assert.deepStrictEqual(r, [9, 9, false, false]);
});

test('3: the clinical cap, the deload week and a row\'s own RPE are unchanged', assert => {
  const r = runSandbox(chunks(), `__capture.push(${T(4, SQUAT5, 'medical')}, ${T(4, SQUAT5, 'senior')}, ${T(4, SQUAT5, 'strength', {deload: true})}, ${T(4, SQUAT5, 'strength', {rowRpe: 9})}, RPE_BY_CYCLE_WEEK[DELOAD_CYCLE_WEEKS]);`);
  assert.deepStrictEqual(r.slice(0, 2), [7, 7], 'Medical and Senior: 7');
  assert.strictEqual(r[2], r[4], 'the deload week keeps its own target');
  assert.strictEqual(r[3], 9, 'a row\'s own RPE (its label shows it) is kept');
});

test('4: the badge and the load read rpeTargetForDay; both rpeCtx sites set strengthRow', assert => {
  const badge = extractFunction(SRC, 'buildProgressBadge');
  assert.ok(/const rpeTargetRpe = \(rpeCtx && !techniqueWork\) \? rpeTargetForDay\(rpeCtx, inDeloadWeek\)/.test(badge) && badge.includes('target: <b>RPE ${rpeTargetRpe}</b>'), 'the badge shows rpeTargetForDay\'s number');
  assert.ok(/strengthRow: isStrengthRangeRow\(ex, activeProgram\)/.test(SRC), 'renderWorkout\'s rpeCtx');
  const next = extractFunction(SRC, 'nextTimeSuggestion');
  assert.ok(next.includes("rowRpe: typeof rowRpeShown === 'function' ? rowRpeShown(ex, program) : null, strengthRow: typeof isStrengthRangeRow === 'function' && isStrengthRangeRow(ex, program)"), 'the next-time suggestion carries the row\'s own RPE, so the cap never undercuts it');
});

test('1 (sabotage): a copy without the cap gives the week-4 squat RPE 9', assert => {
  const site = '  if(t != null && rpeCtx.strengthRow && rpeCtx.rowRpe == null && !inDeload && t > STRENGTH_ROW_RPE_CAP) t = STRENGTH_ROW_RPE_CAP;\n';
  assert.strictEqual(SRC.split(site).length - 1, 1, 'anchor: one cap');
  const r = runSandbox(chunks(SRC.replace(site, '')), `__capture.push(${T(4, SQUAT5)});`);
  assert.deepStrictEqual(r, [9]);
});

run();
