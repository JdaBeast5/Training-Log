'use strict';
// v3.303 (owner: "integrate the algorithm to show if weight should go up or
// stay the same on the next set"). The progression engine answers "what
// weight today?" between SESSIONS; recommendNextSet answers it between SETS,
// from the set just logged, with the same double-progression model:
//  - UP one loadable step when the set reached the top of the rep range (or
//    beat a single target) and was not a grind: RPE 8 or less (since v3.666,
//    BL-83, an RPE must be entered: none means stay);
//    reps restart at the bottom of the range;
//  - otherwise STAY at the same weight (short of the top: the chip shows the
//    top of the range to build to). Never up in a deload week.
// The call shows on the next set's chip (↑ / =, with the reason spoken), in the
// set sheet's subtitle, and on the Up next card — one call, three places.
// Confirmed in Chromium: after 135×8 at RPE 7 on Barbell Row (4×6-8) the next
// chip read 140×6 ↑, Up next said "Go up 5 — 8 reps at RPE 7 last set" with
// 140 / 6 filled in; after 140×6 the next chip read 140×8 = ("Stay — aim for 8 reps").
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-next-set-recommendation.js');
const src = readIndexSource();
const FNS = ['trimUnitNum', 'parseTopRep', 'parseBottomRep', 'recommendNextSet'].map(n => extractFunction(src, n));
const { window } = runJsdom('', "var weightUnit = 'lb';", [...FNS, 'window.__rec = recommendNextSet;']);
// JSON round trip: objects from the jsdom realm fail deepStrictEqual's prototype check.
const rec = (prev, sets, step = 5, deload = false) => JSON.parse(JSON.stringify(window.__rec(prev, sets, step, deload)));

test('REAL invocation: top of the range and not a grind → up one loadable step, reps back to the bottom', (assert)=>{
  assert.deepStrictEqual(rec({weight:'135', reps:'8', rpe:'7'}, '4×6-8'),
    {dir:'up', weight:'140', reps:'6', why:'Go up 5 — 8 reps at RPE 7 last set'});
  assert.strictEqual(rec({weight:'135', reps:'8', rpe:'8'}, '4×6-8').dir, 'up', 'RPE 8 still counts as not a grind');
  // Re-pinned v3.666 (BL-83, owner 2026-11-25: "if none was entered, weight
  // should not go up"): at the top with no RPE the call is now 'same', asking
  // for the effort. These two expected 'up' with no RPE before.
  assert.deepStrictEqual(rec({weight:'135', reps:'9', rpe:''}, '4×6-8'), {dir:'same', weight:'135', reps:'9', why:'Add how hard it felt to let the weight go up'}, 'beat the range, no RPE: stay');
  assert.deepStrictEqual(rec({weight:'225', reps:'5', rpe:''}, '5×5'), {dir:'same', weight:'225', reps:'5', why:'Add how hard it felt to let the weight go up'}, 'a single target, no RPE: stay');
  assert.deepStrictEqual(rec({weight:'225', reps:'5', rpe:'7'}, '5×5'), {dir:'up', weight:'230', reps:'5', why:'Go up 5 — 5 reps at RPE 7 last set'}, 'a single target with an entered RPE');
  assert.strictEqual(rec({weight:'60', reps:'10', rpe:'7'}, '3×8-10', 2.5).weight, '62.5', 'kg-sized loadable step');
});

test('REAL invocation: a grind or a short set → stay, and says why', (assert)=>{
  assert.deepStrictEqual(rec({weight:'135', reps:'8', rpe:'9'}, '4×6-8'), {dir:'same', weight:'135', reps:'8', why:'Stay — RPE 9 last set'});
  // 2026-12-07 (v3.742, BL-115, owner's ruling 2026-12-06): with no RPE the reps hold too (was reps '8', "Stay — aim for 8 reps").
  assert.deepStrictEqual(rec({weight:'135', reps:'6', rpe:''}, '4×6-8'), {dir:'same', weight:'135', reps:'6', why:'Same again — add how hard it felt to aim higher'}, 'no RPE: the same set again');
  assert.deepStrictEqual(rec({weight:'135', reps:'6', rpe:'8'}, '4×6-8'), {dir:'same', weight:'135', reps:'8', why:'Stay — aim for 8 reps'}, 'with an RPE, the chip shows the reps to build to');
  assert.strictEqual(rec({weight:'135', reps:'7', rpe:'6'}, '4×6-8').dir, 'same', 'an easy set below the top still stays (double progression)');
});

test('REAL invocation: never up in a deload week; nothing to say without a weight and reps', (assert)=>{
  assert.deepStrictEqual(rec({weight:'135', reps:'8', rpe:'6'}, '4×6-8', 5, true), {dir:'same', weight:'135', reps:'8', why:'Deload week — hold the weight'});
  assert.strictEqual(rec({weight:'', reps:'8'}, '4×6-8'), null);
  assert.strictEqual(rec({weight:'135', reps:''}, '4×6-8'), null);
});

test('REAL invocation: the set sheet and Up next show the same call the chip carries', (assert)=>{
  const values = {done:false, weight:'140', reps:'6', trend:'up', why:'Go up 5 — 8 reps at RPE 7 last set'};
  // Set sheet subtitle.
  const sheet = runJsdom(`<div id="exerciseList"><div class="exercise-block"><div class="exercise"><input type="checkbox" data-idx="1"><div class="ex-sets"><span>4×6-8</span></div></div>
      <div class="sets-block"><div class="set-row" data-ex-idx="1" data-set-idx="1"><span class="set-row-owner">Barbell Row</span><input class="ex-weight" placeholder="lb"><input class="ex-reps" placeholder="reps"><input class="ex-rpe"></div></div></div></div>
      ${extractElementById(src, 'setSheetScrim')}${extractElementById(src, 'setSheet')}`,
    "var weightUnit = 'lb', distanceUnit = 'km'; window.requestAnimationFrame = f => f(); const setSheetState = {row:null, chip:null};",
    [extractFunction(src, 'numericPlaceholder'), extractFunction(src, 'setChipValues'), extractFunction(src, 'openSetSheet'),
     `openSetSheet(document.querySelector('.set-row'), {_values: ${JSON.stringify(values)}, dataset:{exIdx:'1', setIdx:'1'}});`]).window;
  assert.strictEqual(sheet.document.getElementById('setSheetSub').textContent, 'Go up 5 — 8 reps at RPE 7 last set');
  assert.strictEqual(sheet.document.getElementById('setSheetWeight').value, '140');
  // Up next card.
  const card = runJsdom(extractElementById(src, 'upNext') + `<div id="exerciseList"><div class="exercise-block"><div class="exercise"><input type="checkbox" data-idx="1"><div class="ex-sets"><span>4×6-8</span></div></div>
      <div class="set-chips"><button class="set-chip" data-ex-idx="1" data-set-idx="1"></button></div>
      <div class="sets-block"><div class="set-row" data-ex-idx="1" data-set-idx="0"><span class="set-row-owner">Barbell Row</span><input class="ex-weight" value="135"><input class="ex-reps" value="8"><input class="ex-rpe" value="7"></div>
      <div class="set-row" data-ex-idx="1" data-set-idx="1"><span class="set-row-owner">Barbell Row</span><input class="ex-weight" placeholder="lb"><input class="ex-reps" placeholder="reps"><input class="ex-rpe" placeholder="RPE"></div></div></div></div>`,
    // 2026-11-17 (v3.593, UX-06a): renderUpNext draws the cover too (its numeral, chips and caution).
    // 2026-11-17 (v3.596, UX-07): the cover's loaded bar is stubbed (test-plate-stack.js drives it).
    "var weightUnit = 'lb', activeProgram = 'p', exerciseDetailPinned = true; function icon(){ return ''; } function renderCoverBar(){}"
      + " function renderExerciseDetailBar(){}", // 2026-11-22 (v3.622, UX-14): the open-screen pane's stack (test-open-screen-2-0.js)
    [extractFunction(src, 'findNextSetRow'), extractFunction(src, 'numericPlaceholder'), extractFunction(src, 'renderUpNext'), extractFunction(src, 'setCoverThen'), extractFunction(src, 'supersetThenLine') /* v3.657 (UX-63) */, extractFunction(src, 'syncStickyDayTitle'), /* 2026-11-17 (v3.605, UX-24): renderUpNext writes the sticky header's set line */ extractFunction(src, 'fillSetLogger'), ...['getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.826 (BL-145) */, 'coverSetUnit', 'coverTimedValue', 'holdTargetText' /* v3.715 (UX-93) */, 'isBodyweightLoadable'].map(n => extractFunction(src, n)) /* v3.670 (UX-71): fillSetLogger and renderUpNext read the set's unit */, // v3.376: shared with the exercise logger
     // 2026-12-08 (v3.792, UX-108): renderUpNext asks pendingWarmupChip before filling (the cover key names a warm-up step).
     ...['readSetLogger', 'renderCoverNumeral', 'renderCoverChips', 'renderCoverCaution', 'escapeHtml', 'pendingWarmupChip', 'renderCoverWarmup'].map(n => extractFunction(src, n)),
     `document.querySelector('.set-chip')._values = ${JSON.stringify(values)}; renderUpNext();`]).window;
  assert.strictEqual(card.document.getElementById('upNextWhy').textContent, 'Go up 5 — 8 reps at RPE 7 last set');
  assert.strictEqual(card.document.getElementById('upNextWhy').hidden, false);
  assert.strictEqual(card.document.getElementById('upNextWeight').value, '140');
  assert.strictEqual(card.document.getElementById('upNextReps').value, '6');
});

run();
