'use strict';
// BL-235 (from BL-232's review): the weekly ±1 set check (BL-216) reads each logged day's
// custom list. getCustomExercises returns a damaged stored list as it is ({}) or with null
// entries ([null]), and exOverrideForCorpusRow then called custom.map / findIndex on it and
// threw. renderWorkout awaited loadMuscleSetAdjust with no catch, so on an accumulation
// week the whole day failed to render. The check now reads a damaged list as no custom rows,
// and renderWorkout leaves the day unadjusted if the check ever fails.
// Real: loadMuscleSetAdjust, computeMuscleSetAdjust, exOverrideForCorpusRow, the real
// getCustomExercises and customExStorageKey over a store, the 6-day Bodybuilding layout.
// Sabotage: the old read (custom as returned), and the damaged cases throw.
const { readIndexSource, extractFunction, extractConst, runSandboxAsync, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-volume-check-damaged-custom.js');
const SITE = "        try{ const got = await getCustomExercises(c.parsed.program, c.parsed.dayId); custom = Array.isArray(got) ? got.filter(x => x && typeof x.name === 'string') : []; }catch(e){}\n";
if(src.split(SITE).length !== 2) throw new Error('anchor: the BL-235 read, once');
// 2026-12-30 (v3.996, BL-236): getCustomExercises itself now cleans a damaged list, so the
// sabotage undoes both layers (the reader as it was too) to show the check's own guard.
const READER = "return Array.isArray(list) ? list.filter(ex => ex && typeof ex.name === 'string').map(ex => ({...ex, name: canonicalExerciseName(ex.name)})) : [];";
if(src.split(READER).length !== 2) throw new Error('anchor: the BL-236 reader, once');
const OLD = src.replace(SITE, "        try{ custom = (await getCustomExercises(c.parsed.program, c.parsed.dayId)) || []; }catch(e){}\n")
  .replace(READER, 'return list;');

const chunks = s => [
  ...['exerciseInfo', 'programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'MEDICAL_STYLES', 'CUSTOM_PROGRAM_PREFIX', 'DELOAD_CYCLE_WEEKS', 'ACCUMULATION_ADDS', 'COMPOUND_CATEGORIES',
    'VOLUME_MODIFIER_PROGRAMS', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'LEDGER_MUSCLES', 'EXERCISE_MUSCLES',
    'MUSCLE_ADJ_MIN', 'RIR_BAND_BOTTOM', 'BODY_GOAL_FOCUS', 'HOME_BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'ISOLATION_BY_NAME', 'PIKE_PRESS_NAME', 'EXERCISE_CANONICAL'].map(c => extractConst(s, c)),
  ...['isCustomProgramKey', 'volumeModifiersApply', 'parseSetCount', 'hasNumericSetPrefix', 'replaceSetCount', 'cycleWeekOf', 'getRepRangeTier', 'targetRirLabel', 'isMissedSet',
    'topSetOf', 'sessionTopOf', 'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'exerciseNameIndex', 'canonicalExerciseName', 'canonicalExName', 'dateKeyMinusDays',
    'mondayOf', 'muscleRirTier', 'muscleRpeCeiling', 'muscleWeekVerdict', 'computeMuscleSetAdjust', 'loadMuscleSetAdjust', 'exOverrideForCorpusRow', 'exOverrideSlotIn',
    'slotIdOf', 'slugifyExerciseName', 'getBodyGoalFocusExercises', 'focusBodyGoalFor', 'customExStorageKey', 'getCustomExercises'].map(f => extractFunction(s, f)),
  `let _exNameIndex = null; function legacyEntriesUnambiguous(){ return true; } function exStyleOf(){ return null; }
   var savedBodyGoal = '';
   programs.bodybuilding.days = PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].days;
   var D1 = programs.bodybuilding.days.d1.exercises, LR = D1.find(e => e.keyByName && e.name === 'Lateral Raise');`];

// One week of an added row and a custom row on d1, with the day's custom list stored as `stored`.
async function check(s, stored){
  const [r] = await runSandboxAsync(chunks(s), `
    const __store = {'program-cycle-start': '2026-09-17'};
    if(${JSON.stringify(stored)} !== null) __store['custom-ex:bodybuilding:d1'] = ${JSON.stringify(stored)};
    globalThis.window = {storage: {get: async k => { if(!(k in __store)) throw new Error('not found'); return {value: __store[k]}; }, set: async (k, v) => { __store[k] = v; }}};
    globalThis.getTodayKey = () => '2026-11-18';
    globalThis.getExOverrides = async () => ({'f-lateral-raise': {name: 'Lateral Raise', sets: '4×25-30'}});
    const week = [{date: '2026-11-09', sets: [{weight: 15, reps: 20, rpe: 7}, {weight: 15, reps: 20, rpe: 7}, {weight: 15, reps: 20, rpe: 7}]}];
    globalThis.readExCorpus = async () => [
      {exDef: LR, parsed: {program: 'bodybuilding', dayId: 'd1', idx: D1.indexOf(LR)}, log: week},
      {exDef: {name: 'Cable Curl', sets: '3×10-12'}, parsed: {program: 'bodybuilding', dayId: 'd1', idx: 'c-cable-curl', named: 'c-cable-curl'}, log: week},
    ];
    let out; try{ const r = await loadMuscleSetAdjust(7, 'bodybuilding'); out = {ok: true, adj: r.adj}; }catch(e){ out = {ok: false, error: String(e && e.message)}; }
    __capture.push(out);`);
  return r;
}

test('BL-235: a custom list stored as {} or [null] reads as no custom rows: the check returns, and the added row is still judged against your 4×25-30', async assert => {
  for(const stored of ['{}', '[null]', '"x"', '[{"sets":"3×10"}]']){
    const r = await check(src, stored);
    assert.strictEqual(r.ok, true, stored + ': ' + r.error);
    assert.strictEqual(r.adj['side delts'], undefined, stored + ': 20 reps is under your 25, so no set is added for the added row');
  }
  const good = await check(src, JSON.stringify([{name: 'Cable Curl', sets: '3×10-12'}]));
  assert.strictEqual(good.ok, true, 'anchor: a sound list works as before');
  const none = await check(src, null);
  assert.strictEqual(none.ok, true, 'anchor: no list at all ("not found") works as before');
});

test('BL-235: renderWorkout leaves the day unadjusted if the check ever fails', assert => {
  const body = extractFunction(src, 'renderWorkout');
  assert.match(body, /let muscleAdj = \{adj: \{\}, why: \{\}\};\s*try\{ muscleAdj = await loadMuscleSetAdjust\(mesoWeek, activeProgram\); \}catch\(e\)\{\}/);
  assert.strictEqual((body.match(/\bloadMuscleSetAdjust\(/g) || []).length, 1, 'one call, guarded');
});

test('BL-235 sabotage: with the old read (the list as returned), the damaged lists throw', async assert => {
  for(const stored of ['{}', '[null]']){
    const r = await check(OLD, stored);
    assert.strictEqual(r.ok, false, stored + ' throws without the fix');
  }
});

run();
