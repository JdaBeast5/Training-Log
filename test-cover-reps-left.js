'use strict';
// v3.733 (BL-108, the tester's r4.js; owner "All recommended", 2026-12-06):
// "Reps left" on the rest screen rates the set just logged. It used to write
// 10 − RIR into the NEXT set's RPE (#upNextRpe), so the rating was saved with
// the next set and the rise it justified (BL-83) came one set late. Now
// setCoverRepsLeft writes it through the logged row's real .ex-rpe and change
// event (saved by saveExSet as an RPE typed in the set sheet), the chips re-run
// recommendNextSet, and the cover's next set takes the new call.
//
// Real: the whole wireSetsBlock save path into saveExSet over an in-memory
// window.storage, logUpNext, commitSet, renderAllSetChips / renderSetChips,
// recommendNextSet, renderUpNext / fillSetLogger / readSetLogger,
// renderCoverSteppers, setCoverRepsLeft and coverRatedRow over the real cover
// markup (the sandbox is test-no-invented-rpe.js's, on Bench 4×4-6 at 185).
//
// Sabotage: point setCoverRepsLeft back at #upNextRpe, and criteria 1 and 2 fail.
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-cover-reps-left.js');
const src = readIndexSource();
const FNS = ['escapeHtml', 'numericPlaceholder', 'writeSetToRow', 'setChipLabel', 'holdTargetText' /* v3.715 (UX-93) */, 'commitSet', 'findNextSetRow', 'readSetLogger', 'logUpNext',
  'setCoverAdjust', 'isBackdating', 'isLiveSessionDay' /* v3.910 (BL-174) */, 'checkAllSetsCompleteAndAutoCheck', 'wireSetsBlock', 'syncUndoToastClearance' /* 2026-12-06 (v3.731, UX-99) */, 'showUndoToast', 'closeFinishSheet', 'showFinishSheet',
  'renderUpNext', 'renderCoverWarmup', 'pendingWarmupChip', 'setCoverThen', 'supersetThenLine', 'syncStickyDayTitle', 'fillSetLogger', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.827 (BL-145) */, 'coverSetUnit', 'coverTimedValue', 'holdTargetText' /* v3.715 (UX-93) */, 'isBodyweightLoadable' /* v3.670 (UX-71): fillSetLogger and renderUpNext read the set's unit */,
  'renderCoverNumeral', 'renderCoverChips', 'renderCoverCaution', 'renderCoverSteppers', 'setCoverRepsLeft', 'coverRatedRow', 'triggerCelebration', 'sheetCoversBanner' /* v3.919 (BL-177) */,
  'setChipValues', 'setChipOwnerTag', 'renderSetChips', 'renderAllSetChips', 'renderExerciseLogger', 'renderWarmupChips',
  'trimUnitNum', 'parseTopRep', 'parseBottomRep', 'recommendNextSet', 'setSheetWeightStep', 'loadStepFor',
  'isCoverDropRow', 'renderCoverDrop', 'endCoverDrop', 'noteSetForCoverDrop', 'holdRestForDrop', 'coverDropKey',
  'saveExSet', 'getExLog', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners' /* v3.711 (BL-38) */, 'todayEntryFor', 'isMissedSet', 'sessionShareStats', 'finishSheetModel'].map(n => extractFunction(src, n));
const DECLS = [/^const prCelebrated = new Set\(\);$/m, /^let coverDropOffer = null;$/m, /^let lastLoggedSetRow = null;$/m].map(re => { const m = src.match(re); if(!m) throw new Error('declaration not found: ' + re); return m[0]; });

const DATE = '2026-11-25';
const NAME = 'Bench Press';
// The row as renderWorkout draws it from last session (185 × 6): numeric placeholders, no RPE.
const setRow = i => `<div class="set-row" data-set-idx="${i}" data-ex-idx="0"><span class="set-row-owner">${NAME}</span>
  <input class="ex-input ex-weight" placeholder="185" value=""><input class="ex-input ex-reps" placeholder="6" value=""><input class="ex-input ex-rpe" placeholder="RPE" value=""><span class="set-status"></span></div>`;
const block = n => `<div class="exercise-block" id="b0"><div class="set-chips"></div><div class="exercise"><input type="checkbox" data-idx="0"><div class="ex-name">${NAME}</div><div class="ex-sets"><span>${n}×4-6</span></div></div>
  <div class="sets-block">${Array.from({length: n}, (_, i) => setRow(i)).join('')}<button class="add-set-btn">Add Set</button></div></div>`;

function mount(n = 5){
  const body = extractElementById(src, 'upNext').replace(' hidden>', '>') + extractElementById(src, 'undoToast') + extractElementById(src, 'finishSheet')
    + extractElementById(src, 'celebrateBanner') + `<div id="exerciseList">${block(n)}</div><div id="dayTitle">Day 1</div>`;
  const { window } = runJsdom(body, `
    var weightUnit = 'lb', distanceUnit = 'km', activeProgram = 'strength', activeDay = 'd1', selectedLogDate = ${JSON.stringify(DATE)}, exerciseDetailPinned = true;
    var logDateFollowsToday = false; // v3.914 (BL-174): a past date here is one picked on purpose
    var restTargetBySlot = {}, SpeechRecognitionCtor = null, undoToastTimeout = null, celebrateTimeout = null, restTimerEndsAt = null, equipmentProfile = null;
    var MEDICAL_STYLES = {}, programs = {strength: {label: 'Strength'}}, DELOAD_CYCLE_WEEKS = 5;
    window.__store = {};
    window.storage = { get: async k => k in window.__store ? {value: window.__store[k]} : null, set: async (k, v) => { window.__store[k] = v; } };
    function normalizeExEntry(e){ return e; } function noteRestAchieved(){ return null; } function recordActivity(){ return Promise.resolve(); }
    function renderStreak(){} function markMilestone(){} function recordWorkoutTime(){}
    function getTodayKey(){ return ${JSON.stringify(DATE)}; }
    function startRestTimer(){} function getDefaultRestSeconds(){ return 60; } function getRestReasonLabel(){ return ''; }
    function exKey(p, d, s, sub){ return 'ex:' + p + ':' + d + ':' + s + (sub ? ':sub:' + sub : ''); } function slotIdOf(ex, i){ return i; } function subVariantOf(){ return undefined; }
    function isDistanceExercise(){ return false; } function getFallbackPriorEntry(){ return null; } async function renderWorkout(){} async function refreshSessionSummary(){}
    function icon(n){ return '<svg data-icon="' + n + '"></svg>'; } function setExerciseBlockOpen(){} function renderCoverBar(){} function renderExerciseDetailBar(){} function firstSetHint(){ return ''; }
    async function isPastPrNotificationWindow(){ return true; } function toCanonicalLb(v){ return Number(v); } function toCanonicalMetres(v){ return Number(v); }
    function prGainDetail(){ return ''; } function bestLabel(){ return ''; } function preloadShareCardFont(){} function shareCelebrationCard(){}
    function fmtWeight(v){ return v + ' lb'; } async function saveExWarmupSkipped(){} function wirePlateButton(){} function wireVoiceLogButton(){}
    function calcPlatesPerSide(){ return null; } function formatPlateResult(){ return ''; } function analyzeProgressionSignal(){ return null; }
    function buildPastSessions(){ return []; } function makeSwipeable(){} function noteWorkoutActivity(){} function deleteSet(){}
    function getEquipment(){ return {bar:45, plates:[45,35,25,10,5,2.5], dbIncrement:5}; } function toDisplayWeight(v){ return v; }
    function isBarbellExercise(n){ return n === ${JSON.stringify(NAME)}; } function isDumbbellExercise(){ return false; } var exerciseInfo = {};
    async function getWorkoutTimeWindow(){ return null; } async function reconstructAllPRs(){ return []; } async function readExCorpus(){ return []; }
    async function isDeloadWeek(){ return false; } async function getMesocycleWeek(){ return null; } function nextTimeSuggestion(){ return null; }
    function trainingDayNumber(){ return 1; } function fmtDayLabel(d){ return d; } function cycleWeekOf(w){ return w; } function numberMilestoneOn(){ return 0; } function bibLeadLift(){ return null; }
    function openFinishSheet(){ document.getElementById('finishSheet').classList.add('active'); }`,
    [...DECLS, ...FNS, `
      wireSetsBlock(document.getElementById('b0'), 0, {name: ${JSON.stringify(NAME)}, sets: '${n}×4-6'});
      renderAllSetChips(); renderUpNext();`]);
  const $ = id => window.document.getElementById(id);
  const flush = async () => { for(let i = 0; i < 8; i++) await new Promise(r => setTimeout(r, 0)); };
  // One set, as the lifter does it: optionally type an RPE, then tap Log. Undo is dismissed (it would hold nothing here).
  const log = async (rpe) => {
    if(rpe != null){ $('upNextRpe').value = String(rpe); $('upNextRpe').dispatchEvent(new window.Event('input', {bubbles: true})); }
    const ok = window.logUpNext(); await flush(); $('undoToast').classList.remove('active'); return ok;
  };
  const stored = () => JSON.parse(window.__store['ex:strength:d1:0'] || '[]').find(e => e.date === DATE).sets;
  const cover = () => ({weight: $('upNextWeight').value, numeral: $('upNextNumeral').querySelector('.cover-w').textContent, why: $('upNextWhy').hidden ? '' : $('upNextWhy').textContent});
  return { window, $, flush, log, stored, cover };
}

const pressed = ui => [...ui.$('coverSteppers').querySelectorAll('.cover-rir [data-rir]')].filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.dataset.rir);

test('criterion 1: Log set 1 at 185×6 with no RPE, then "3+" while resting: the stored set 1 has RPE 7; set 2 is untouched', async (assert)=>{
  const ui = mount(4);
  assert.strictEqual(ui.cover().weight, '185', 'anchor: set 1 at 185');
  await ui.log();
  assert.ok(ui.stored()[0].rpe == null || ui.stored()[0].rpe === '', 'anchor: set 1 logged with no RPE');
  ui.window.setCoverRepsLeft(3); await ui.flush();
  const sets = ui.stored();
  assert.strictEqual(sets.length, 1, 'set 2 is not stored');
  assert.strictEqual(sets[0].rpe, 7);
  assert.strictEqual(sets[0].weight, 185); assert.strictEqual(sets[0].reps, 6);
});

test('criterion 2: in the same rest, the next set goes up one loadable step: #upNextWeight reads 190 before set 2 is logged', async (assert)=>{
  const ui = mount(4);
  await ui.log();
  assert.strictEqual(ui.cover().weight, '185', 'anchor: no RPE, so set 2 holds at 185');
  ui.window.setCoverRepsLeft(3); await ui.flush();
  assert.strictEqual(ui.cover().weight, '190');
  assert.match(ui.cover().why, /^Go up 5/);
});

test('criterion 3: #upNextRpe stays empty after the tap; Log set 2 with one tap stores it with no RPE', async (assert)=>{
  const ui = mount(4);
  await ui.log();
  ui.window.setCoverRepsLeft(3); await ui.flush();
  assert.strictEqual(ui.$('upNextRpe').value, '');
  await ui.log();
  const sets = ui.stored();
  assert.strictEqual(sets.length, 2);
  assert.ok(sets[1].rpe == null || sets[1].rpe === '', `set 2 has no RPE (got ${JSON.stringify(sets[1].rpe)})`);
  assert.strictEqual(sets[1].weight, 190, 'logged at the raised weight');
  assert.strictEqual(sets[0].rpe, 7, 'set 1 keeps its rating');
});

test('criteria 4 and 5: "1" after "3+" replaces set 1\'s RPE with 9 and the call goes back to 185 (same); the pressed button follows', async (assert)=>{
  const ui = mount(4);
  await ui.log();
  ui.window.setCoverRepsLeft(3); await ui.flush();
  assert.deepStrictEqual(pressed(ui), ['3'], '"3+" pressed');
  ui.window.setCoverRepsLeft(1); await ui.flush();
  assert.strictEqual(ui.stored()[0].rpe, 9);
  assert.strictEqual(ui.stored().length, 1, 'no duplicate set');
  assert.strictEqual(ui.cover().weight, '185');
  assert.match(ui.cover().why, /^Stay/);
  assert.deepStrictEqual(pressed(ui), ['1'], '"1" pressed');
});

test('a weight the lifter set on the steppers during rest stays when they then rate the set', async (assert)=>{
  const ui = mount(4);
  await ui.log();
  ui.$('upNextWeight').value = '180';
  ui.window.setCoverRepsLeft(3); await ui.flush();
  assert.strictEqual(ui.stored()[0].rpe, 7, 'still rated');
  assert.strictEqual(ui.cover().weight, '180', 'their 180 kept');
});

run();
