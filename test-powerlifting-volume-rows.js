'use strict';
// v3.942 (BL-184, audit W2): on Powerlifting's 3-day plan each day is one lift heavy and one
// for volume, but in RPE mode the volume rows (Deadlift 3×3 on d3, Squat 3×5 on d5) also
// became top singles, so Deadlift got an RPE-8 single on d3 and again 48 h later on d5. The
// volume rows now carry "(about 75%)" in their sets (BL-76's bracketed note; the key is the
// slot, not the text), are never top singles, and stop at RPE 7.
// Sandbox, the real PROGRAM_DAY_COUNT_VARIANTS and programs tables, with the real
// isTopSingleRow, isVolumeRow, rpeTargetForDay and their parsers, in RPE mode:
//  1. The 3-day plan: each day has at most one top single; d3's Deadlift and d5's Squat are
//     volume rows at RPE 7 in week 4; the heavy rows keep their single.
//  2. The default 5-day plan's top singles are unchanged (the rows that qualified before).
//  3. The note doesn't change the parsed sets (3 sets, top rep 3 / 5).
//  4. A volume row's history from before (a single, then back-offs) still reads the back-offs.
//  5. The finish sheet's Next time (the real nextTimeSuggestion) reads the back-offs too,
//     today's session included. Sabotage: without the strip it reads the old single.
//  Sabotage: a copy without the volume check gives d3 and d5 two top singles each.
const { makeRunner, readIndexSource, extractFunction, extractConst, runSandbox } = require('./testHelpers.js');
const { test, run } = makeRunner('test-powerlifting-volume-rows.js');
const SRC = readIndexSource();
const CONSTS = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'exerciseInfo', 'TOP_SINGLE_LIFTS', 'VOLUME_ROW_NOTE', 'VOLUME_ROW_RPE_CAP', 'DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'EASIER_DAY_RPE', 'STRENGTH_ROW_RPE_CAP'];
const FNS = ['parseSetCount', 'parseTopRep', 'isVolumeRow', 'isTopSingleRow', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay'];
const chunks = (src = SRC) => ["var loadSuggestionMode = 'rpe';", ...CONSTS.map(n => extractConst(src, n)), ...FNS.map(n => extractFunction(src, n))];
const SINGLES = days => `(() => { const out = {}; for(const [d, day] of Object.entries(${days})) if(!day.rest) out[d] = day.exercises.filter(ex => isTopSingleRow(ex, 'powerlifting')).map(ex => ex.name + ' ' + ex.sets); return out; })()`;

test('1: the 3-day plan: at most one top single a day; the volume rows stop at RPE 7', assert => {
  const [singles, vol] = runSandbox(chunks(), `const D = PROGRAM_DAY_COUNT_VARIANTS.powerlifting[3].days;
    __capture.push(${SINGLES('D')}, [D.d3.exercises[1], D.d5.exercises[1]].map(ex => ({name: ex.name, sets: ex.sets, volume: isVolumeRow(ex), rpe: rpeTargetForDay({week: 4, program: 'powerlifting', category: 'hinge', volumeRow: isVolumeRow(ex), rowRpe: null}, false)})));`);
  for(const [d, list] of Object.entries(singles)) assert.ok(list.length <= 1, `${d}: at most one top single (${list})`);
  assert.deepStrictEqual(singles, {d1: ['Squat 5×5'], d3: ['Bench Press 5×5'], d5: ['Deadlift 5×3']}, 'each day\'s heavy lift keeps its single');
  assert.deepStrictEqual(vol.map(v => [v.name, v.volume, v.rpe]), [['Deadlift', true, 7], ['Squat', true, 7]], 'the volume rows: RPE 7 in week 4');
  assert.ok(vol.every(v => /\(about 75%\)$/.test(v.sets)), 'the volume rows say so: ' + vol.map(v => v.sets));
});

test('2: the default 5-day plan\'s top singles are unchanged', assert => {
  const [now] = runSandbox(chunks(), `__capture.push(${SINGLES('programs.powerlifting.days')});`);
  const [old] = runSandbox(chunks(SRC.replace("  if(typeof isVolumeRow === 'function' && isVolumeRow(ex)) return false; // v3.942 (BL-184)\n", '')), `__capture.push(${SINGLES('programs.powerlifting.days')});`);
  assert.ok(Object.values(now).flat().length >= 3, 'anchor: the 5-day plan has top singles: ' + JSON.stringify(now));
  assert.deepStrictEqual(now, old, 'the same rows as without the rule');
});

test('3: the note doesn\'t change the parsed sets', assert => {
  const r = runSandbox(chunks(), `__capture.push([parseSetCount('3×3 (about 75%)'), parseTopRep('3×3 (about 75%)')], [parseSetCount('3×5 (about 75%)'), parseTopRep('3×5 (about 75%)')]);`);
  assert.deepStrictEqual(r, [[3, 3], [3, 5]]);
});

test('4: a volume row\'s history from before (a single, then back-offs) still reads the back-offs', assert => {
  const sig = extractFunction(SRC, 'signalSessionsFor');
  assert.ok(sig.includes("isTopSingleRow(ex, program) || (typeof isVolumeRow === 'function' && isVolumeRow(ex)) ? stripTopSingles(log) : log"), 'signalSessionsFor strips a volume row\'s old singles');
  const rw = extractFunction(SRC, 'renderWorkout');
  assert.ok(rw.includes('analyzeProgressionSignal(topSingleRow || isVolumeRow(ex) ? buildPastSessions(stripTopSingles(ownLogs[i])) : pastSessions'), 'renderWorkout\'s signal too');
  const [stripped] = runSandbox([extractFunction(SRC, 'stripTopSingles')], `__capture.push(stripTopSingles([{date: '2026-12-20', sets: [{weight: 405, reps: 1}, {weight: 365, reps: 3}, {weight: 365, reps: 3}]}])[0].sets.map(x => x.reps));`);
  assert.deepStrictEqual(stripped, [3, 3], 'the old single is left out, the back-offs kept');
});

test('1 (sabotage): without the volume check, d3 and d5 open two top singles each', assert => {
  const site = "  if(typeof isVolumeRow === 'function' && isVolumeRow(ex)) return false; // v3.942 (BL-184)\n";
  assert.strictEqual(SRC.split(site).length - 1, 1, 'anchor: one check');
  const [singles] = runSandbox(chunks(SRC.replace(site, '')), `__capture.push(${SINGLES('PROGRAM_DAY_COUNT_VARIANTS.powerlifting[3].days')});`);
  assert.ok(singles.d3.length === 2 && singles.d5.length === 2, JSON.stringify(singles));
});

const NT_SITE = "analyzeProgressionSignal(volumeRow ? buildPastSessions(stripTopSingles(log), null) : past, ex, category, program)";
const nextTimeSignal = (src) => runSandbox([
  "var selectedLogDate = '2026-12-27';",
  extractConst(src, 'VOLUME_ROW_NOTE'),
  ...['isVolumeRow', 'stripTopSingles', 'buildPastSessions', 'sessionTopOf', 'nextTimeSuggestion'].map(n => extractFunction(src, n)),
  // Stubs at the edges: the signal's input is captured; nothing past it is under test here.
  "function topSetOf(e){ let b = null; (e.sets||[]).forEach(s => { if(s.reps > 0 && (!b || s.weight > b.weight)) b = s; }); return b; }",
  "function isMissedSet(){ return false; }",
  "var seen = null; function analyzeProgressionSignal(p){ seen = p.map(x => [x.date, x.weight, x.minRepsAtTop]); return null; }",
  "function recentBestE1RM(){ return null; } function priorSetForSlot(){ return null; } function computeSuggestedSet(){ return null; }",
  "function toDisplayWeight(w){ return w; }",
], `const log = [
    {date: '2026-12-20', sets: [{weight: 405, reps: 1}, {weight: 365, reps: 3}, {weight: 365, reps: 3}]},
    {date: '2026-12-27', sets: [{weight: 370, reps: 3}, {weight: 370, reps: 3}, {weight: 370, reps: 3}]}];
  nextTimeSuggestion({ex: {name: 'Deadlift', sets: '3×3 (about 75%)'}, log, category: 'hinge'}, '2026-12-27', 'powerlifting', false, 2);
  __capture.push(seen);`)[0];

test('5: the finish sheet\'s Next time reads a volume row\'s back-offs, today included', assert => {
  assert.strictEqual(SRC.split(NT_SITE).length - 1, 1, 'anchor: one strip in nextTimeSuggestion');
  assert.deepStrictEqual(nextTimeSignal(SRC), [['2026-12-27', 370, 3], ['2026-12-20', 365, 3]], 'today, then the old session\'s back-offs');
});

test('5 (sabotage): without the strip, Next time reads the old single', assert => {
  const seen = nextTimeSignal(SRC.replace(NT_SITE, 'analyzeProgressionSignal(past, ex, category, program)'));
  assert.deepStrictEqual(seen[1], ['2026-12-20', 405, 1], JSON.stringify(seen));
});

run();
