'use strict';
// v3.968 (BL-216, from BL-214's review): the weekly ±1 set check judges each row
// against the rep range you ran: your saved override for that slot. It looked an
// override up at parsed.idx, a row's place in day.exercises, so for a row added to
// a day later (keyByName) it read another row's slot. exOverrideForCorpusRow now
// gives a program row its index as before; an added row its name-keyed override
// (BL-214); and, while a body-goal focus row of the same name shows (they share one
// history key), the focus row's own override at its place after the program's rows.
// Real: exOverrideForCorpusRow, exOverrideSlotIn, getBodyGoalFocusExercises,
// BODY_GOAL_FOCUS and the 6-day Bodybuilding layout; then the real
// loadMuscleSetAdjust and computeMuscleSetAdjust over a logged week.
// Sabotage: the index lookup again, and criteria 1, 2, 4 and the review fixes fail.
const { readIndexSource, extractFunction, extractConst, runSandbox, runSandboxAsync, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-volume-check-added-override.js');
const SITE = "      const ov = pk ? exOverrideForCorpusRow(c, ovs[pk] || {}, layouts[pk]) : null; // v3.968 (BL-216)\n";
if(src.split(SITE).length !== 2) throw new Error('anchor: the BL-216 call, once');
const OLD = src.replace(SITE, "      const ov = pk ? (ovs[pk] || {})[String(c.parsed.idx)] : null;\n")
  .replace(/function exOverrideForCorpusRow\(c, overrides, layout\)\{\n/, "function exOverrideForCorpusRow(c, overrides, layout){\n  return overrides[String(c.parsed.idx)];\n");

const chunks = (s, goal) => [
  ...['exerciseInfo', 'programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'MEDICAL_STYLES', 'CUSTOM_PROGRAM_PREFIX', 'DELOAD_CYCLE_WEEKS', 'ACCUMULATION_ADDS', 'COMPOUND_CATEGORIES',
    'VOLUME_MODIFIER_PROGRAMS', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'LEDGER_MUSCLES', 'EXERCISE_MUSCLES',
    'MUSCLE_ADJ_MIN', 'RIR_BAND_BOTTOM', 'BODY_GOAL_FOCUS', 'HOME_BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'ISOLATION_BY_NAME', 'PIKE_PRESS_NAME'].map(c => extractConst(s, c)),
  ...['isCustomProgramKey', 'volumeModifiersApply', 'parseSetCount', 'hasNumericSetPrefix', 'replaceSetCount', 'cycleWeekOf', 'getRepRangeTier', 'targetRirLabel', 'isMissedSet',
    'topSetOf', 'sessionTopOf', 'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'exerciseNameIndex', 'canonicalExerciseName', 'dateKeyMinusDays',
    'mondayOf', 'muscleRirTier', 'muscleRpeCeiling', 'muscleWeekVerdict', 'computeMuscleSetAdjust', 'loadMuscleSetAdjust', 'exOverrideForCorpusRow', 'exOverrideSlotIn',
    'slotIdOf', 'slugifyExerciseName', 'getBodyGoalFocusExercises', 'focusBodyGoalFor'].map(f => extractFunction(s, f)),
  `let _exNameIndex = null; function legacyEntriesUnambiguous(){ return true; }
   var savedBodyGoal = ${JSON.stringify(goal)};
   programs.bodybuilding.days = PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].days; // the 6-day layout, as applyDaysPerWeekProgramData sets it
   var D1 = programs.bodybuilding.days.d1.exercises, LR = D1.find(e => e.keyByName && e.name === 'Lateral Raise');
   var row = {exDef: LR, parsed: {program: 'bodybuilding', dayId: 'd1', idx: D1.indexOf(LR)}};
   var layoutOf = (custom = []) => ({focus: getBodyGoalFocusExercises(savedBodyGoal, 'bodybuilding', programs.bodybuilding.days.d1), custom});`];
// '4' is the V-Taper focus Lateral Raise's own (it shows right after the 4 program rows; the added row is left out then).
const OVS = {'4': {name: 'Lateral Raise', sets: '3×15'}, 'f-lateral-raise': {name: 'Lateral Raise', sets: '4×25-30'}};

test('anchor: 6-day Bodybuilding d1 has the added Lateral Raise, at its index after the program rows', assert => {
  const [r] = runSandbox(chunks(src, ''), `__capture.push({idx: row.parsed.idx, builtins: D1.filter(e => !e.keyByName).length, sets: LR.sets});`);
  assert.deepStrictEqual(r, {idx: 4, builtins: 4, sets: '3×12-20'});
});

test('1: with no focus row, the added row reads its own name-keyed override', assert => {
  const [r] = runSandbox(chunks(src, ''), `__capture.push(exOverrideForCorpusRow(row, ${JSON.stringify(OVS)}, layoutOf()));`);
  assert.deepStrictEqual(r, {name: 'Lateral Raise', sets: '4×25-30'});
});

test('2: on V-Taper the focus Lateral Raise shows, so its own override (at its place after the program rows) is read', assert => {
  const [r] = runSandbox(chunks(src, 'Classic Muscular'), `__capture.push({focus: getBodyGoalFocusExercises(savedBodyGoal, 'bodybuilding', programs.bodybuilding.days.d1).map(e => e.name), ov: exOverrideForCorpusRow(row, ${JSON.stringify(OVS)}, layoutOf())});`);
  assert.strictEqual(r.focus[0], 'Lateral Raise', 'anchor: the focus row is first');
  assert.deepStrictEqual(r.ov, {name: 'Lateral Raise', sets: '3×15'});
  const [none] = runSandbox(chunks(src, 'Classic Muscular'), `__capture.push({ov: exOverrideForCorpusRow(row, {'f-lateral-raise': {name: 'Lateral Raise', sets: '4×25-30'}}, layoutOf()), focusSets: getBodyGoalFocusExercises(savedBodyGoal, 'bodybuilding', programs.bodybuilding.days.d1)[0].sets});`);
  assert.deepStrictEqual(none.ov, {name: 'Lateral Raise', sets: none.focusSets}, 'review fix: with no focus override, the focus row\'s own prescription, not the added row\'s');
});

test('3: a program row reads its index, as before', assert => {
  const [r] = runSandbox(chunks(src, ''), `__capture.push(exOverrideForCorpusRow({exDef: D1[0], parsed: {program: 'bodybuilding', dayId: 'd1', idx: 0}}, {'0': {name: D1[0].name, sets: '5×5'}}, layoutOf()));`);
  assert.strictEqual(r.sets, '5×5');
});

// A week of Lateral Raise at 20 reps, RPE 7: met against 3×12-20 or 3×15, missed against your 4×25-30.
async function adjust(s){
  const [r] = await runSandboxAsync(chunks(s, ''), `
    const __store = {'program-cycle-start': '2026-09-17'};
    globalThis.window = {storage: {get: async k => k in __store ? {value: __store[k]} : null, set: async (k, v) => { __store[k] = v; }}};
    globalThis.getTodayKey = () => '2026-11-18';
    globalThis.getExOverrides = async (p, d) => p + ':' + d === 'bodybuilding:d1' ? ${JSON.stringify(OVS)} : {};
    globalThis.readExCorpus = async () => [{...row, log: [{date: '2026-11-09', sets: [{weight: 15, reps: 20, rpe: 7}, {weight: 15, reps: 20, rpe: 7}, {weight: 15, reps: 20, rpe: 7}]}]}];
    const r = await loadMuscleSetAdjust(7, 'bodybuilding'); __capture.push(r.adj); /* cycle week 2: week 1 of a block never adjusts */`);
  return r;
}
test('4: through the real loader, the added row\'s week is judged against your 4×25-30, not another slot\'s override', async assert => {
  assert.deepStrictEqual(await adjust(src), {}, 'reps below 25: not met, no set added');
  assert.deepStrictEqual(await adjust(OLD), {'side delts': 1}, 'sabotage: the index lookup misses your override and adds a set');
});

test('review fixes: an added row\'s override saved at its place before v3.967 (with a custom row ahead) still reads; a custom row reads its own at its place', assert => {
  const [r] = runSandbox(chunks(src, ''), `
    const custom = [{name: 'Cable Curl', sets: '3×10-12'}];
    // With one custom row, the added Lateral Raise renders at 4 + 0 + 1 = 5; Cable Curl at 4.
    const ovs = {'4': {name: 'Cable Curl', sets: '3×6-8'}, '5': {name: 'Lateral Raise', sets: '4×25-30'}};
    __capture.push({added: exOverrideForCorpusRow(row, ovs, layoutOf(custom)),
      custom: exOverrideForCorpusRow({exDef: {name: 'Cable Curl', sets: '3×10-12'}, parsed: {program: 'bodybuilding', dayId: 'd1', idx: 'c-cable-curl', named: 'c-cable-curl'}}, ovs, layoutOf(custom))});`);
  assert.deepStrictEqual(r.added, {name: 'Lateral Raise', sets: '4×25-30'});
  assert.deepStrictEqual(r.custom, {name: 'Cable Curl', sets: '3×6-8'});
});

test('review fix: a styled program\'s named row reads no override; its program rows read their index as before', assert => {
  const [r] = runSandbox(chunks(src, ''), `
    const ovs = {'0': {name: 'X', sets: '5×5'}, '4': {name: 'Cable Curl', sets: '3×6-8'}};
    __capture.push({named: exOverrideForCorpusRow({exDef: {name: 'Cable Curl'}, parsed: {program: 'medical', style: 'obesity', dayId: 'd1', idx: 'c-cable-curl', named: 'c-cable-curl'}}, ovs, {focus: [], custom: [{name: 'Cable Curl'}]}) || null,
      prog: exOverrideForCorpusRow({exDef: {name: 'X'}, parsed: {program: 'medical', style: 'obesity', dayId: 'd1', idx: 0}}, ovs, {focus: [], custom: []})});`);
  assert.strictEqual(r.named, null);
  assert.deepStrictEqual(r.prog, {name: 'X', sets: '5×5'});
});

run();
