'use strict';
// v3.747 (BL-101): groups — N exercises in rounds, with rest only after the
// round. A group is declared on its first exercise (group: {kind, size,
// roundRest, itemRest}); exerciseGroups reads them (a superTag pair is
// {kind:'superset', size:2}); assembleGroup weaves the members' rows in round
// order; wireSetsBlock's group context rests after the round's last item.
// Supersets keep their own path, unchanged.
//
// Real: assembleGroup and assembleSupersetPair (renderWorkout's assembly),
// roundGroupTagText, exerciseGroups, findNextSetRow, and the whole row-save
// path (wireSetsBlock, commitSet, writeSetToRow, saveExSet, getExLog) over an
// in-memory window.storage, as test-no-invented-rpe.js drives it;
// groupIntoUnits, unitMinutes, totalMinutesForUnits, applySessionLengthLimit
// and parseEstimatedMinutes for trimming and the estimate. Stubbed: the rest
// timer (counted), and the header wiring (wireExerciseMember).
//
// Sabotage: weave by member instead of by round and criterion 2 fails; start
// the rest after every item and criterion 4 fails; send a superset through the
// group rest path and the superset suites fail (and criterion 1's call check).
const crypto = require('crypto');
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, runSandbox, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-round-groups.js');
const src = readIndexSource();

// sha256 of assembleSupersetPair as v3.709 (f4c2836) wrote it, re-pinned at v3.882
// (QA-9b, owner "Own button at right"): its member header lost role/tabindex/
// aria-expanded/aria-controls to the chevron button, and fills that button's panel id
// (headerInnerHtml.replace('__PANEL__', t)). Nothing else in it changed.
const V3709_PAIR_SHA = 'c4b5ea3c94270e6918cb48bdb096d0260b2b9b4996e2f0f8e112718ff73e8dc5';

const FNS = ['escapeHtml', 'numericPlaceholder', 'writeSetToRow', 'setChipLabel', 'holdTargetText', 'commitSet', 'findNextSetRow', 'readSetLogger', 'logUpNext',
  'setCoverAdjust', 'isBackdating', 'isLiveSessionDay' /* v3.910 (BL-174) */, 'checkAllSetsCompleteAndAutoCheck', 'wireSetsBlock', 'syncUndoToastClearance', 'showUndoToast', 'closeFinishSheet', 'showFinishSheet',
  'renderUpNext', 'renderCoverWarmup', 'pendingWarmupChip', 'setCoverThen', 'supersetThenLine', 'syncStickyDayTitle', 'fillSetLogger', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.827 (BL-145) */, 'coverSetUnit', 'coverTimedValue', 'isBodyweightLoadable',
  'renderCoverNumeral', 'renderCoverChips', 'renderCoverCaution', 'renderCoverSteppers', 'setCoverRepsLeft', 'coverRatedRow', 'triggerCelebration', 'sheetCoversBanner' /* v3.919 (BL-177) */,
  'setChipValues', 'setChipOwnerTag', 'renderSetChips', 'renderAllSetChips', 'renderExerciseLogger', 'renderWarmupChips',
  'trimUnitNum', 'parseTopRep', 'parseBottomRep', 'recommendNextSet', 'setSheetWeightStep', 'loadStepFor',
  'isCoverDropRow', 'renderCoverDrop', 'endCoverDrop', 'noteSetForCoverDrop', 'holdRestForDrop', 'coverDropKey',
  'saveExSet', 'getExLog', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners', 'todayEntryFor', 'isMissedSet', 'sessionShareStats', 'finishSheetModel',
  'parseSetCount', 'exerciseGroups', 'roundGroupTagText', 'assembleGroup', 'assembleSupersetPair'].map(n => extractFunction(src, n));
const CONSTS = ['ROUND_GROUP_KINDS', 'ROUND_GROUP_LABELS'].map(n => extractConst(src, n));
const DECLS = [/^const prCelebrated = new Set\(\);$/m, /^let coverDropOffer = null;$/m, /^let lastLoggedSetRow = null;$/m].map(re => src.match(re)[0]);
const DATE = '2026-12-07';

// A piece as renderWorkout builds it: the header with its box, name and sets, and one row per set.
function piece(i, name, sets){
  const n = Number(/^(\d+)/.exec(sets)[1]);
  const rows = Array.from({length: n}, (_, s) => `<div class="set-row" data-set-idx="${s}" data-ex-idx="${i}"><span class="set-row-owner">${name}</span><input class="ex-input ex-weight" placeholder="20" value=""><input class="ex-input ex-reps" placeholder="12" value=""><input class="ex-input ex-rpe" placeholder="RPE" value=""><span class="set-status"></span></div>`);
  return {i, ex: {name, sets: sets.replace('×', 'x')}, headerInnerHtml: `<input type="checkbox" data-idx="${i}"><div class="ex-name">${name}</div><div class="ex-sets"><span>${sets}</span></div>`,
    cautionHtml: '', warmupHtml: '', sameAsLastHtml: '', setRowHtmlArr: rows, summaryHtml: '', badge: '', detailsHtml: '', fallbackEntry: null, stepUp: null};
}
function mount(extraFns = [], extraGlobals = ''){
  const body = extractElementById(src, 'upNext').replace(' hidden>', '>') + extractElementById(src, 'undoToast') + extractElementById(src, 'finishSheet')
    + extractElementById(src, 'celebrateBanner') + `<div id="exerciseList"></div><div id="dayTitle">Day 1</div>`;
  const { window } = runJsdom(body, `
    var weightUnit = 'lb', distanceUnit = 'km', activeProgram = 'strength', activeDay = 'd1', selectedLogDate = ${JSON.stringify(DATE)}, exerciseDetailPinned = true;
    var logDateFollowsToday = false; // v3.914 (BL-174): a past date here is one picked on purpose
    var restTargetBySlot = {}, SpeechRecognitionCtor = null, undoToastTimeout = null, celebrateTimeout = null, restTimerEndsAt = null, equipmentProfile = null;
    var MEDICAL_STYLES = {}, programs = {strength: {label: 'Strength'}}, DELOAD_CYCLE_WEEKS = 5;
    window.__store = {}; window.__sets = []; window.__rests = []; window.__wired = [];
    window.storage = { get: async k => k in window.__store ? {value: window.__store[k]} : null, set: async (k, v) => { window.__sets.push(k); window.__store[k] = v; } };
    function normalizeExEntry(e){ return e; } function noteRestAchieved(){ return null; } function recordActivity(){ return Promise.resolve(); }
    function renderStreak(){} function markMilestone(){} function recordWorkoutTime(){}
    function getTodayKey(){ return ${JSON.stringify(DATE)}; }
    function startRestTimer(s, label){ window.__rests.push([s, label]); } function getDefaultRestSeconds(){ return 60; } function getRestReasonLabel(){ return 'Rest for this lift'; }
    function exKey(p, d, s, sub){ return 'ex:' + p + ':' + d + ':' + s + (sub ? ':sub:' + sub : ''); } function slotIdOf(ex, i){ return i; } function subVariantOf(){ return undefined; }
    function isDistanceExercise(){ return false; } function getFallbackPriorEntry(){ return null; } async function renderWorkout(){} async function refreshSessionSummary(){}
    function icon(n){ return '<svg data-icon="' + n + '"></svg>'; } function setExerciseBlockOpen(){} function renderCoverBar(){} function renderExerciseDetailBar(){} function firstSetHint(){ return ''; }
    async function isPastPrNotificationWindow(){ return true; } function toCanonicalLb(v){ return Number(v); } function toCanonicalMetres(v){ return Number(v); }
    function prGainDetail(){ return ''; } function bestLabel(){ return ''; } function preloadShareCardFont(){} function shareCelebrationCard(){}
    function fmtWeight(v){ return v + ' lb'; } async function saveExWarmupSkipped(){} function wirePlateButton(){} function wireVoiceLogButton(){}
    function calcPlatesPerSide(){ return null; } function formatPlateResult(){ return ''; } function analyzeProgressionSignal(){ return null; }
    function buildPastSessions(){ return []; } function makeSwipeable(){} function noteWorkoutActivity(){} function deleteSet(){}
    function getEquipment(){ return {bar:45, plates:[45,35,25,10,5,2.5], dbIncrement:5}; } function toDisplayWeight(v){ return v; }
    function isBarbellExercise(){ return false; } function isDumbbellExercise(){ return true; } var exerciseInfo = {};
    async function getWorkoutTimeWindow(){ return null; } async function reconstructAllPRs(){ return []; } async function readExCorpus(){ return []; }
    async function isDeloadWeek(){ return false; } async function getMesocycleWeek(){ return null; } function nextTimeSuggestion(){ return null; }
    function trainingDayNumber(){ return 1; } function fmtDayLabel(d){ return d; } function cycleWeekOf(w){ return w; } function numberMilestoneOn(){ return 0; } function bibLeadLift(){ return null; }
    function openFinishSheet(){}
    var list = document.getElementById('exerciseList');
    function exLoggerHtml(){ return ''; } function wireExerciseMember(){} function watchSetChips(){}
    ${extraGlobals}`,
    [...DECLS, ...CONSTS, ...FNS, ...extraFns.map(n => extractFunction(src, n)), `
      // Records every wireSetsBlock call (its pairLead and group context), then runs the real one.
      const __realWire = wireSetsBlock;
      wireSetsBlock = function(row, exIdx, ex, fb, pairLead, ctx){ window.__wired.push({exIdx, pairLead: pairLead ? pairLead.name : null, ctx: ctx ? JSON.parse(JSON.stringify(ctx)) : null}); return __realWire.apply(this, arguments); };`]);
  const $ = id => window.document.getElementById(id);
  const flush = async () => { for(let i = 0; i < 8; i++) await new Promise(r => setTimeout(r, 0)); };
  const assemble = (pieces, group) => { window.__pieces = pieces; window.__group = group; window.eval('assembleGroup(window.__pieces, window.__group)'); return list(window); };
  return { window, $, flush, assemble };
}
const list = w => w.document.getElementById('exerciseList');
const plain = v => JSON.parse(JSON.stringify(v)); // across the jsdom realm
const order = block => [...block.querySelectorAll('.set-row')].map(r => r.dataset.exIdx).join(',');
const flow = (setsFor = () => '3×30s', extra = {}) => {
  const pieces = ['Mountain', 'Chair', 'Warrior I', 'Warrior II', 'Triangle'].map((n, i) => piece(i, n, setsFor(i)));
  pieces[0].ex.group = {kind: 'flow', size: 5, roundRest: 30, ...extra};
  return pieces;
};
const groupOf = (w, pieces) => JSON.parse(w.eval(`JSON.stringify(exerciseGroups(${JSON.stringify(pieces.map(p => p.ex))})[0])`));

test('criterion 1 (supersets unchanged): assembleSupersetPair is v3.709\'s, byte for byte; a superset group goes through it, wired with pairLead and no group context', (assert)=>{
  assert.strictEqual(crypto.createHash('sha256').update(extractFunction(src, 'assembleSupersetPair')).digest('hex'), V3709_PAIR_SHA);
  const a = mount();
  const pair = [piece(0, 'DB Curl', '3×10'), piece(1, 'Triceps Pushdown', '3×12')];
  pair[0].ex.superTag = 'A';
  const g = groupOf(a.window, pair);
  assert.deepStrictEqual([g.kind, g.size, g.roundRest], ['superset', 2, null]);
  a.assemble(pair, g);
  const b = mount();
  b.window.__p = [piece(0, 'DB Curl', '3×10'), piece(1, 'Triceps Pushdown', '3×12')];
  b.window.eval('window.__p[0].ex.superTag = "A"; assembleSupersetPair(window.__p[0], window.__p[1])');
  assert.strictEqual(list(a.window).innerHTML, list(b.window).innerHTML, 'the same markup as a direct assembleSupersetPair');
  assert.ok(!list(a.window).querySelector('.round-group'), 'no round-group class on a superset');
  assert.deepStrictEqual(plain(a.window.__wired), [{exIdx: 0, pairLead: null, ctx: null}, {exIdx: 1, pairLead: 'DB Curl', ctx: null}]);
});

test('criterion 2 (weave): a 5-pose flow at 3×30s renders one round-group block with 15 rows, 0-4 three times; findNextSetRow walks them in that order', async (assert)=>{
  const ui = mount();
  const pieces = flow();
  const g = groupOf(ui.window, pieces);
  assert.deepStrictEqual([g.kind, g.size, g.rounds, g.roundRest, g.itemRest], ['flow', 5, 3, 30, 0]);
  ui.assemble(pieces, g);
  const blocks = list(ui.window).querySelectorAll('.exercise-block');
  assert.strictEqual(blocks.length, 1);
  const block = blocks[0];
  assert.ok(block.classList.contains('round-group'));
  assert.strictEqual(block.dataset.groupKind, 'flow');
  assert.strictEqual(block.dataset.rounds, '3');
  assert.strictEqual(block.querySelector('.round-group-tag').textContent, 'Flow · 3 rounds · 30 s rest after each round');
  assert.strictEqual(block.querySelectorAll('.set-row').length, 15);
  assert.strictEqual(order(block), '0,1,2,3,4,0,1,2,3,4,0,1,2,3,4');
  const walked = [];
  for(let k = 0; k < 15; k++){
    const next = ui.window.findNextSetRow(list(ui.window)).row;
    walked.push(next.dataset.exIdx);
    next.querySelector('.ex-reps').value = '1';
  }
  assert.strictEqual(walked.join(','), '0,1,2,3,4,0,1,2,3,4,0,1,2,3,4');
});

test('criterion 3 (unequal counts): with pose 3 at 2×30s, 14 rows, and round 3 has no pose 3', (assert)=>{
  const ui = mount();
  const pieces = flow(i => i === 2 ? '2×30s' : '3×30s');
  ui.assemble(pieces, groupOf(ui.window, pieces));
  const block = list(ui.window).querySelector('.round-group');
  assert.strictEqual(order(block), '0,1,2,3,4,0,1,2,3,4,0,1,3,4');
  assert.strictEqual(block.querySelectorAll('.set-row').length, 14);
});

async function logRound(ui, block, r, before){
  for(const row of [...block.querySelectorAll(`.set-row[data-set-idx="${r}"]`)]){
    if(before) before(row);
    ui.window.commitSet(row, {weight: '20', reps: '12'});
    await ui.flush();
  }
}
test('criterion 4 (rest): poses 1-4 of round 1 start no rest; pose 5 starts one 30 s "Rest before round 2"; after round 3, one "Rest"', async (assert)=>{
  const ui = mount();
  const pieces = flow(() => '3×12');
  ui.assemble(pieces, groupOf(ui.window, pieces));
  const block = list(ui.window).querySelector('.round-group');
  const rows = [...block.querySelectorAll('.set-row[data-set-idx="0"]')];
  for(let k = 0; k < 4; k++){ ui.window.commitSet(rows[k], {weight: '20', reps: '12'}); await ui.flush(); }
  assert.deepStrictEqual(plain(ui.window.__rests), [], 'no rest mid-round');
  assert.strictEqual(new Set(ui.window.__sets.filter(k => k.startsWith('ex:'))).size, 4, 'anchor: four poses saved (each commit writes its key per field)');
  ui.window.commitSet(rows[4], {weight: '20', reps: '12'}); await ui.flush();
  assert.deepStrictEqual(plain(ui.window.__rests), [[30, 'Rest before round 2']]);
  await logRound(ui, block, 1);
  assert.deepStrictEqual(plain(ui.window.__rests.slice(1)), [[30, 'Rest before round 3']]);
  await logRound(ui, block, 2);
  assert.deepStrictEqual(plain(ui.window.__rests.slice(2)), [[30, 'Rest']], 'after the final round');
  assert.ok(ui.window.__wired.every(w => w.pairLead === null && w.ctx && w.ctx.kind === 'flow'), 'each member wired with the group context');
});

test('criterion 5 (itemRest): with itemRest 15, each pose before the last in a round starts a 15 s rest', async (assert)=>{
  const ui = mount();
  const pieces = flow(() => '3×12', {itemRest: 15});
  ui.assemble(pieces, groupOf(ui.window, pieces));
  await logRound(ui, list(ui.window).querySelector('.round-group'), 0);
  assert.deepStrictEqual(plain(ui.window.__rests), [[15, 'Rest'], [15, 'Rest'], [15, 'Rest'], [15, 'Rest'], [30, 'Rest before round 2']]);
});

test('criterion 8 (no storage change): a set logged in the flow writes the same exKey and entry shape as the same exercise alone', async (assert)=>{
  const a = mount();
  const pieces = flow(() => '3×12');
  a.assemble(pieces, groupOf(a.window, pieces));
  const row = list(a.window).querySelector('.set-row[data-ex-idx="2"][data-set-idx="0"]');
  a.window.commitSet(row, {weight: '20', reps: '12'}); await a.flush();
  const b = mount();
  b.window.__p = [piece(2, 'Warrior I', '3×12')];
  b.window.eval(`(() => { const row = document.createElement('div'); row.className = 'exercise-block';
    row.innerHTML = '<div class="exercise">' + window.__p[0].headerInnerHtml + '</div><div class="sets-block">' + window.__p[0].setRowHtmlArr.join('') + '<button class="add-set-btn" type="button">+ Add set</button></div>';
    list.appendChild(row); wireSetsBlock(row, 2, window.__p[0].ex, null); })()`);
  b.window.commitSet(list(b.window).querySelector('.set-row[data-set-idx="0"]'), {weight: '20', reps: '12'}); await b.flush();
  assert.deepStrictEqual([...new Set(plain(a.window.__sets).filter(k => k.startsWith('ex:')))], ['ex:strength:d1:2']);
  assert.deepStrictEqual(plain(a.window.__sets), plain(b.window.__sets), 'the same writes, in the same order');
  assert.strictEqual(a.window.__store['ex:strength:d1:2'], b.window.__store['ex:strength:d1:2']);
});

// Trimming and the estimate: the real session-length code.
const TIME = [...['parseSetCount', 'parseEstimatedMinutes', 'groupIntoUnits', 'exerciseGroups', 'unitMinutes', 'exerciseWorkMinutes', 'totalMinutesForUnits',
  'isWarmupOrCooldownUnit', 'hasNumericSetPrefix', 'replaceSetCount', 'applySessionLengthLimit'].map(n => extractFunction(src, n)),
  ...['EXERCISE_TRANSITION_MINUTES', 'WARMUP_RAMP_MINUTES', 'SESSION_LENGTH_SET_FLOOR', 'ROUND_GROUP_KINDS'].map(n => extractConst(src, n)),
  'var exerciseInfo = {}; var WARMUP_ELIGIBLE_CATEGORIES = []; function getDefaultRestSeconds(){ return 90; }'];
const FLOW_EXS = ['Mountain', 'Chair', 'Warrior I', 'Warrior II', 'Triangle'].map((name, i) => ({name, sets: '3×30s', ...(i === 0 ? {group: {kind: 'flow', size: 5, roundRest: 30}} : {})}));

test('criterion 6 (trimming): applySessionLengthLimit keeps or drops the 5-pose group whole; groupIntoUnits agrees with exerciseGroups', (assert)=>{
  const day = [{name: 'Back Squat', sets: '5×5'}, {name: 'Leg Press', sets: '4×10'}, ...FLOW_EXS, {name: 'Calf Raise', sets: '4×15'}];
  const r = runSandbox(TIME, `const day = ${JSON.stringify(day)};
    const units = groupIntoUnits(day).map(u => u.map(e => e.name));
    const groups = exerciseGroups(day).map(g => [g.start, g.size]);
    const out = {units, groups, kept: {}};
    for(const m of [10, 20, 30, 45, 60]) out.kept[m] = applySessionLengthLimit(day, m).exercises.map(e => e.name);
    __capture.push(out);`)[0];
  assert.deepStrictEqual(r.units.map(u => u.length), [1, 1, 5, 1], 'the flow is one unit');
  assert.deepStrictEqual(r.groups, [[2, 5]]);
  const poses = FLOW_EXS.map(e => e.name);
  for(const [m, names] of Object.entries(r.kept)){
    const n = poses.filter(p => names.includes(p)).length;
    assert.ok(n === 0 || n === 5, `${m} min: ${n} of 5 poses kept`);
  }
  assert.ok(Object.values(r.kept).some(names => !names.includes('Mountain')), 'anchor: at some length the group is dropped');
  assert.ok(Object.values(r.kept).some(names => names.includes('Mountain')), 'anchor: at some length it is kept');
});

test('criterion 7 (estimate): the flow\'s unitMinutes is its holds plus 3 × 30 s plus the transition; a superset pair\'s is unchanged', (assert)=>{
  const r = runSandbox(TIME, `__capture.push({flow: unitMinutes(${JSON.stringify(FLOW_EXS)}), t: EXERCISE_TRANSITION_MINUTES,
    pair: unitMinutes([{name: 'DB Curl', sets: '3×10', superTag: 'A'}, {name: 'Triceps Pushdown', sets: '3×12'}]),
    pairOld: [{name: 'DB Curl', sets: '3×10', superTag: 'A'}, {name: 'Triceps Pushdown', sets: '3×12'}].reduce((s, ex) => s + parseEstimatedMinutes(ex, parseSetCount(ex.sets)), 0) + EXERCISE_TRANSITION_MINUTES});`)[0];
  const holds = 5 * 3 * 30 / 60;
  assert.ok(Math.abs(r.flow - (holds + 3 * 30 / 60 + r.t)) < 1e-9, `${r.flow} vs ${holds + 1.5 + r.t}`);
  assert.strictEqual(r.pair, r.pairOld);
});

test('the tag names each kind; a superTag pair and a lone exercise are not round groups', (assert)=>{
  const r = runSandbox([...TIME, ...['ROUND_GROUP_LABELS'].map(n => extractConst(src, n)), extractFunction(src, 'roundGroupTagText')],
    `__capture.push([roundGroupTagText({kind:'circuit', rounds:4, roundRest:60}), roundGroupTagText({kind:'rehab', rounds:2, roundRest:45}), roundGroupTagText({kind:'interval', rounds:1, roundRest:0}),
      exerciseGroups([{name:'A', sets:'3×10'}, {name:'B', sets:'3×10'}]).length, exerciseGroups([{name:'A', sets:'3×10', group:{kind:'flow', size:3, roundRest:30}}, {name:'B', sets:'2×10'}]).map(g => g.size)]);`)[0];
  assert.deepStrictEqual(r, ['Circuit · 4 rounds · 1 min rest after each round', 'Sequence · 2 rounds · 45 s rest after each round', 'Intervals · 1 round · no rest between rounds', 0, [2]]);
});

// test-cover-rounds.js (UX-94) builds on this harness.
module.exports = { mount, piece, list, plain, FNS_NAMES: null };
if(require.main === module) run();
