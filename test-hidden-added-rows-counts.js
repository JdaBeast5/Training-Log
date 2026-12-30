'use strict';
// v3.977 (BL-223, from #639's review): getSessionHeadsUpInsight and computeProgramFitTrend
// looped over the raw day.exercises, which includes rows added later (keyByName, BL-185).
// renderWorkout hides such a row when a body-goal focus row or one of your own rows has its
// name, but these checks still read its f-<slug> log and counted it. addedRowShown is now
// the one rule (renderWorkout uses it too); the checks skip, in place, a row one of your
// own rows stands in for.
// Real: getSessionHeadsUpInsight, computeProgramFitTrend, addedRowShown,
// getBodyGoalFocusExercises, getCustomExercises, slotIdOf and the 6-day Bodybuilding layout;
// the signal pipeline is stubbed at its boundary to flag any row with a logged session.
//  1. With a custom "Lateral Raise" on 6-day Bodybuilding Day 1, the added Lateral Raise
//     isn't counted by either check; without one, it is, as before.
//  2. On V-Taper the focus Lateral Raise stands in and shares the f-<slug> key: that
//     history shows on the day, so it still counts once (review). A malformed stored
//     custom list breaks neither check.
// Sabotage: addedRowShown always true, and criterion 1 counts the hidden row.
const { readIndexSource, extractFunction, extractConst, runSandboxAsync, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-hidden-added-rows-counts.js');

async function counts({custom = [], goal = '', src = SRC} = {}){
  const [r] = await runSandboxAsync([
    ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'exerciseInfo', 'BODY_GOAL_FOCUS', 'HOME_BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'EXERCISE_CANONICAL'].map(c => extractConst(SRC, c)),
    ...['addedRowShown', 'getBodyGoalFocusExercises', 'focusBodyGoalFor', 'getCustomExercises', 'customExStorageKey', 'slotIdOf', 'slugifyExerciseName', 'canonicalExerciseName', 'exerciseNameIndex', 'canonicalExName',
      'getSessionHeadsUpInsight', 'computeProgramFitTrend'].map(f => extractFunction(src, f)),
    `let _exNameIndex = null;
     var savedBodyGoal = ${JSON.stringify(goal)};
     programs.bodybuilding.days = PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].days;
     var dayDefs = programs.bodybuilding.days, activeProgram = 'bodybuilding', activeDay = 'd1';
     var __store = {'custom-ex:bodybuilding:d1': ${JSON.stringify(JSON.stringify(custom))}};
     var window = {storage: {get: async k => k in __store ? {value: __store[k]} : null}};
     // Boundary stubs: one logged session on the added Lateral Raise's key and nothing else;
     // any row with a session reads as a decrease signal.
     var readKeys = [];
     async function getRestingRegions(){ return []; }
     async function applyExerciseSubs(){}
     function subVariantOf(){ return undefined; }
     async function getExLog(dayId, slot){ readKeys.push(dayId + ':' + slot); return slot === 'f-lateral-raise' ? [{date: '2026-11-02', sets: [{weight: 20, reps: 10}]}, {date: '2026-10-30', sets: [{weight: 20, reps: 12}]}] : []; }
     function entriesForExercise(log){ return log; }
     function signalSessionsFor(log){ return log; }
     function buildPastSessions(log){ return log; }
     function analyzeProgressionSignal(s){ return s && s.length ? {type: 'decrease'} : null; }
     function isBackdating(){ return false; }
     function regionsForExercise(){ return []; }
     function isReliefForAllHits(){ return false; }`],
    `const h = await getSessionHeadsUpInsight(); const f = await computeProgramFitTrend();
     __capture.push({heads: h ? Number((/(\\d+) exercise/.exec(h) || [])[1]) : 0, fitDecrease: f.decrease, read: readKeys.filter(k => k.startsWith('d1:'))});`);
  return r;
}

test('anchor: 6-day Bodybuilding d1 has the added Lateral Raise', async assert => {
  const r = await counts();
  assert.ok(r.read.includes('d1:f-lateral-raise'), 'its key is read with nothing standing in: ' + r.read.join(','));
});

test('1: a custom "Lateral Raise" hides the added one: neither check counts it; without one, both do', async assert => {
  const plain = await counts();
  assert.deepStrictEqual([plain.heads, plain.fitDecrease], [1, 1], 'shown: counted, as before');
  const own = await counts({custom: [{name: 'Lateral Raise', sets: '3×15'}]});
  assert.deepStrictEqual([own.heads, own.fitDecrease], [0, 0], 'hidden by your own row: not counted');
  assert.ok(!own.read.includes('d1:f-lateral-raise'), 'its log is not read for the day');
});

test('2 (review): on V-Taper the focus Lateral Raise stands in and shares the key: its history still counts once', async assert => {
  const v = await counts({goal: 'Classic Muscular'});
  assert.deepStrictEqual([v.heads, v.fitDecrease], [1, 1]);
});

test('review: a malformed stored custom list (an object) doesn\'t break either check', async assert => {
  const r = await counts({custom: {name: 'Lateral Raise'}});
  assert.deepStrictEqual([r.heads, r.fitDecrease], [1, 1]);
});

test('sabotage: with addedRowShown always true, the hidden row is counted again', async assert => {
  const site = "function addedRowShown(ex, focusExercises, customExercises){\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor');
  const r = await counts({custom: [{name: 'Lateral Raise', sets: '3×15'}], src: SRC.replace(site, site + "  return true;\n")});
  assert.deepStrictEqual([r.heads, r.fitDecrease], [1, 1]);
});

run();
