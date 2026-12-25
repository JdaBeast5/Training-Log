'use strict';
// v3.767 (BL-45): Athletic's measured sets. Broad Jump stores the day's best
// jump per set (jump, whole cm), Sprint Intervals a hand time (secs), both
// optional and written only when given; qualityCutoff says when to stop;
// metricSessionStats gives the session average against last time;
// countGroundContacts counts today's jump contacts on Athletic days.
//
// Real: saveExSet (with the getExLog / stamp helpers, as
// test-history-name-stamp.js runs it), jumpToCm, qualityCutoff,
// metricSessionStats / jumpSessionStats, countGroundContacts with the real
// programs and exerciseInfo, distanceOf and computeWeeklyCardio (readExCorpus
// stubbed), writeSetToRow in jsdom.
//
// Sabotage: read jumps through distance in saveExSet, and criterion 5 fails;
// drop the /leg doubling, and criterion 4's d4 case fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, runSandboxAsync, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-athletic-metrics.js');

const FNS = ['exerciseNameIndex', 'canonicalExerciseName', 'dayCountVariantFor', 'exStyleOf', 'exKeyBase', 'exKey', 'slugifyExerciseName', 'normalizeExEntry', 'getExLog', 'entryOwnerName',
  'markLegacyOwners', 'legacySlotOwners', 'legacyEntriesUnambiguous', 'todayEntryFor', 'saveExSet', 'getStyleContainerAccessor', 'isMissedSet'];
const CONSTS = ['exerciseInfo', 'MEDICAL_STYLES', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'PROGRAM_DAY_COUNT_VARIANTS'];

test('criterion 1: saveExSet with extra {jump: 245} stores it; without extra the set has no jump or secs key (as before); a later save without the field keeps it', async (assert)=>{
  const [store] = await runSandboxAsync([`var window = {}; var __store = {};
     window.storage = {get: async k => (k in __store) ? {key: k, value: __store[k]} : null, set: async (k, v) => { __store[k] = v; return {key: k, value: v}; }};
     var activeProgram = 'athletic', activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes', activeYogaStyle = 'flow';
     var daysPerWeekPref = null, selectedLogDate = '2026-12-07', weightUnit = 'lb', distanceUnit = 'km';
     var CYCLING_STYLES = {}, COMBAT_STYLES = {}, WATERSPORTS_STYLES = {}, YOGA_STYLES = {}; var restTargetBySlot = {};
     function isBackdating(){ return true; } function noteRestAchieved(){ return null; }
     function recordActivity(){ return Promise.resolve(); } function renderStreak(){} function markMilestone(){} function recordWorkoutTime(){}`,
    ...CONSTS.map(c => extractConst(src, c)), 'let _exNameIndex = null;', ...FNS.map(f => extractFunction(src, f))], `
    await saveExSet('d1', 1, 0, '', '5', '', undefined, undefined, undefined, 'Broad Jump', {jump: 245});
    const first = JSON.parse(__store['ex:athletic:d1:1'])[0].sets[0];
    await saveExSet('d1', 1, 1, '', '5', '', undefined, undefined, undefined, 'Broad Jump');
    await saveExSet('d1', 1, 0, '', '6', '', undefined, undefined, undefined, 'Broad Jump');
    await saveExSet('d6', 0, 0, '', '1', '', undefined, undefined, undefined, 'Sprint Intervals', {secs: '5.104'});
    await saveExSet('d6', 0, 1, '', '1', '', undefined, undefined, undefined, 'Sprint Intervals', {secs: ''});
    const bj = JSON.parse(__store['ex:athletic:d1:1'])[0].sets, sp = JSON.parse(__store['ex:athletic:d6:0'])[0].sets;
    __capture.push({first, plain: bj[1], kept: bj[0], sprint: sp[0], empty: sp[1]});`);
  assert.deepStrictEqual(store.first, {weight: null, reps: 5, rpe: null, jump: 245});
  assert.deepStrictEqual(store.plain, {weight: null, reps: 5, rpe: null}, 'no jump or secs key without extra');
  assert.deepStrictEqual(store.kept, {weight: null, reps: 6, rpe: null, jump: 245}, 'a save without the field keeps the measurement');
  assert.deepStrictEqual(store.sprint, {weight: null, reps: 1, rpe: null, secs: 5.1});
  assert.deepStrictEqual(store.empty, {weight: null, reps: 1, rpe: null}, 'an empty time is not written');
});

const H = ['qualityCutoff', 'metricSessionStats', 'jumpSessionStats', 'countGroundContacts', 'jumpToCm', 'cmToJumpDisplay', 'jumpUnitLabel', 'measureFieldFor'].map(f => extractFunction(src, f));
const help = (body, unit = 'km') => runSandbox([`var distanceUnit = ${JSON.stringify(unit)};`, extractConst(src, 'exerciseInfo'), extractConst(src, 'programs'), extractConst(src, 'SET_METRIC_FIELDS'), extractConst(src, 'GROUND_CONTACT_GUIDE'), ...H], body)[0];

test('criterion 2: qualityCutoff: 218 after 245 stops (under 220.5), 222 does not; 5.40 after 5.10 stops (over 5.355), 5.30 does not', (assert)=>{
  const r = help(`__capture.push([qualityCutoff('jump', [245, 240, 218]), qualityCutoff('jump', [245, 240, 222]), qualityCutoff('sprint', [5.10, 5.20, 5.40]), qualityCutoff('sprint', [5.10, 5.20, 5.30]), qualityCutoff('jump', [245])]);`);
  assert.ok(r[0] && r[0].stop && /That jump was 11% short of today's best: stop jumps for today\./.test(r[0].words), JSON.stringify(r[0]));
  assert.strictEqual(r[1], null);
  assert.ok(r[2] && r[2].stop && /Speed has dropped 6%: stop sprints for today\./.test(r[2].words), JSON.stringify(r[2]));
  assert.deepStrictEqual(r.slice(3), [null, null]);
});

test('criterion 3: jumpSessionStats: 248 now, 240 last time', (assert)=>{
  const r = help(`__capture.push(jumpSessionStats([{date: '2026-11-30', sets: [{reps: 5, jump: 240}, {reps: 5, jump: 236}, {reps: 5, jump: 244}]}, {date: '2026-12-03', sets: [{reps: 5, jump: 246}, {reps: 5, jump: 250}, {reps: 5, jump: 248}]}, {date: '2026-12-05', sets: [{reps: 5}]}]));`);
  assert.deepStrictEqual(r, {now: 248, last: 240});
});

test('criterion 4: countGroundContacts on the real Athletic d1 (47) and d4 (71: 56, the per-leg bound counted twice, plus Drop Landing 3×5 since v3.910)', (assert)=>{
  const r = help(`const rows = d => programs.athletic.days[d].exercises.map(e => { const n = (/^(\\d+)×/.exec(e.sets) || [])[1], reps = (/×(\\d+)/.exec(e.sets) || [])[1]; return {name: e.name, sets: e.sets, reps: Array.from({length: Number(n) || 0}, () => Number(reps) || 0)}; });
    __capture.push({d1: countGroundContacts(rows('d1')), d4: countGroundContacts(rows('d4')), d1ex: programs.athletic.days.d1.exercises.map(e => e.name + ' ' + e.sets), d4ex: programs.athletic.days.d4.exercises.map(e => e.name + ' ' + e.sets)});`);
  assert.ok(r.d1ex.includes('Box Jump 4×5') && r.d1ex.includes('Broad Jump 3×5'), 'anchor: ' + r.d1ex);
  assert.strictEqual(r.d1, 47);
  assert.ok(r.d4ex.some(x => /Single-Leg Bound 3×6\/leg/.test(x)), 'anchor: ' + r.d4ex);
  assert.strictEqual(r.d4, 71); // v3.910 (BL-182): + Drop Landing (stick it) 3×5, real landings, still under the 100 guide
});

test('criterion 5: distanceOf and computeWeeklyCardio are unchanged by Broad Jump sets carrying a jump', async (assert)=>{
  const corpus = j => [{exDef: {name: 'Easy Run', sets: '1×30 min'}, log: [{date: '2026-12-01', sets: [{reps: 1, distance: 5000}]}]},
    {exDef: {name: 'Broad Jump', sets: '3×5'}, log: [{date: '2026-12-01', sets: [{reps: 5, ...(j ? {jump: 245} : {})}, {reps: 5, ...(j ? {jump: 250} : {})}]}]}];
  const fns = ['distanceOf', 'computeWeeklyCardio', 'mondayOf', 'durationMinutesOf', 'computePace', 'parseDateKey', 'dateKeyMinusDays', 'getTodayKey', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.827 (BL-145) */, 'metresPerDisplayUnit'].map(f => { try{ return extractFunction(src, f); }catch(e){ return ''; } });
  const run1 = async j => (await runSandboxAsync([extractConst(src, 'exerciseInfo'), 'var distanceUnit = "km";', extractConst(src, 'M_PER_KM'), extractConst(src, 'M_PER_MI'), ...fns, `async function readExCorpus(){ return ${JSON.stringify(corpus(j))}; }`],
    `__capture.push({d: distanceOf(${JSON.stringify(corpus(j)[1].log[0])}), w: await computeWeeklyCardio(4)});`))[0];
  const a = await run1(false), b = await run1(true);
  assert.strictEqual(b.d, 0, 'a jump is not a distance');
  assert.deepStrictEqual(b, a);
});

test('criterion 6: 96 in from a mi user stores 244 cm; cm users store what they enter; the sheet\'s unit follows', (assert)=>{
  assert.deepStrictEqual(help(`__capture.push([jumpToCm('96'), jumpUnitLabel(), cmToJumpDisplay(244)]);`, 'mi'), [244, 'in', '96']);
  assert.deepStrictEqual(help(`__capture.push([jumpToCm('245.4'), jumpUnitLabel(), jumpToCm(''), jumpToCm('0')]);`), [245, 'cm', '', '']);
});

test('criterion 7: one countGroundContacts in renderWorkout, behind the Athletic check; the row save passes extra', (assert)=>{
  const rw = extractFunction(src, 'renderWorkout').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((rw.match(/\bcountGroundContacts\(/g) || []).length, 1);
  assert.match(rw, /if\(activeProgram === 'athletic'\)\{\s*groundContacts = countGroundContacts\(/);
  assert.match(extractFunction(src, 'wireSetsBlock'), /saveExSet\([^)]*ex\.name, extra\)/);
});

test('the set sheet\'s values reach the row before reps (whose change saves): writeSetToRow writes jump and secs first', (assert)=>{
  const { window, document } = runJsdom('<div class="set-row"><input class="ex-jump" type="hidden"><input class="ex-reps"></div>', '', [extractFunction(src, 'writeSetToRow')]);
  const order = [];
  document.querySelector('.ex-jump').addEventListener('change', () => order.push('jump'));
  document.querySelector('.ex-reps').addEventListener('change', () => order.push('reps:' + document.querySelector('.ex-jump').value));
  window.writeSetToRow(document.querySelector('.set-row'), {jump: '245', reps: '5'}, false);
  assert.deepStrictEqual(order, ['jump', 'reps:245']);
});

run();
