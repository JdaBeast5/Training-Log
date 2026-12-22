'use strict';
// v3.598 (UX-09a): the finish sheet. The completing set of a session opens a
// sheet in place of the "Session complete!" toast: the day, the best set if
// today holds a record (with the one it beat), sets done of planned, lifts
// and minutes (no volume: D15), a "Next time" row per exercise from the same
// suggestion engine the set fields use, Share (MKT-04's sessionShareStats)
// and Done. Clinical programs: no Share.
//
// Real invocation: the real finishSheetModel, nextTimeSuggestion,
// openFinishSheet and closeFinishSheet over the real sheet markup; the real
// reconstructAllPRs chain (readExCorpus, groupCorpusByExercise, topSetOf,
// estimated1RM) over stub storage; the real computeSuggestedSet,
// analyzeProgressionSignal, buildPastSessions and their helpers (the list
// test-rpe-safety-caps.js uses); the real sessionShareStats.
//
// Sabotage: take the session's first set instead of its top set as the best
// (topSetOf) and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { corpusOwnerChunks, readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-finish-sheet.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const FN_NAMES = ['cycleWeekOf', 'mesocyclePhaseTag', 'volumeModifiersApply', 'customRunsAsWritten' /* 2026-11-30 (v3.704, BL-88) */, 'isCustomProgramKey' /* 2026-11-24 (v3.650, BL-78) */, 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay' /* v3.641 (BL-32) */, 'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep',
  'analyzeProgressionSignal', 'computeSuggestedSet', 'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise',
  'toDisplayWeight', 'trimUnitNum', 'fmtWeight', 'smallestLoadStep', 'capClinicalRpeLoad', 'estimated1RM', 'rpeAdjustedE1RM' /* v3.640 (BL-34) */, 'recentBestE1RM',
  'buildPastSessions', 'sessionTopOf', 'topSetOf', 'isMissedSet', 'priorSetForSlot',
  'normalizeExEntry', 'parseExKey', 'canonicalExName', 'groupCorpusByExercise', 'readExCorpus', 'readExCorpusWithImported' /* v3.637 (BL-29) */, 'reconstructAllPRs',
  'sessionShareStats', 'getWorkoutTimeWindow', /* v3.653 (UX-17b): gymElapsedMs went with Gym mode */ 'escapeHtml', 'parseDateKey', 'formatDate', 'fmtDayLabel',
  'finishSheetModel', 'nextTimeSuggestion', 'openFinishSheet', 'closeFinishSheet', 'bestLabel', /* 2026-11-22 (v3.611, UX-30): the shared best labeller */
  // 2026-11-17 (v3.599, UX-09b): the flood and the best set's plate stack.
  'finishPlatesHtml', 'playFinishFlood', 'platesPerSide', 'plateCaption', 'barStackSvg',
  // 2026-11-22 (v3.617, MKT-16): finishSheetModel builds the bib card's data from the same session (test-bib-card.js).
  'entryHasLoggedSet' /* v3.633 (BIZ-19): shared logged-set test */, 'trainingDayNumber', 'bibLeadLift', 'isStepUp' /* 2026-11-24 (v3.648, MKT-23) */, 'liftHistorySteps', 'liftStepToday' /* v3.831 (MKT-28) */, 'receiptItems' /* v3.832 (MKT-29) */, 'bibRunLead' /* v3.834 (MKT-30) */,
  // 2026-11-22 (v3.618, MKT-18): openFinishSheet wires "Pin on a photo" (test-bib-photo.js).
  'wireFinishPhoto',
  // 2026-11-22 (v3.619, MKT-17): the model carries the number and the milestone reached today.
  'numberMilestoneOn', 'dateKeyMinusDays',
  // 2026-11-25 (v3.664, BL-81): the cover's Finish session (logUpNext -> showFinishSheet).
  'showFinishSheet', 'findNextSetRow', 'logUpNext'];
const CONST_NAMES = ['DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS',
  'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS', 'EXERCISE_CANONICAL', 'PLATE_INKS', 'finishFloodsPlayed',
  'NUMBER_MILESTONES', 'ordinalSuffix' /* 2026-11-22 (v3.619, MKT-17) */, 'VOLUME_MODIFIER_PROGRAMS', 'CUSTOM_PROGRAM_PREFIX' /* 2026-11-24 (v3.650, BL-78) */, 'LIFT_STEPS_MAX' /* v3.831 (MKT-28) */];

const TODAY = '2026-11-02';
const BENCH = {name: 'Bench Press', sets: '4×4-6'};
// The last set beats the prior heaviest top set (180 × 5 on Oct 26).
const BENCH_LOG = [
  {date: '2026-10-19', n: 'Bench Press', sets: [{weight: 175, reps: 5}, {weight: 175, reps: 5}]},
  {date: '2026-10-26', n: 'Bench Press', sets: [{weight: 180, reps: 5}, {weight: 180, reps: 4}]},
  {date: TODAY, n: 'Bench Press', sets: [{weight: 180, reps: 5}, {weight: 180, reps: 5}, {weight: 185, reps: 5}]},
];
const ROW_LOG = [
  {date: '2026-10-26', n: 'Barbell Row', sets: [{weight: 135, reps: 8}, {weight: 135, reps: 7}]}, // short of the top: only today's 8, 8 earns the step
  {date: TODAY, n: 'Barbell Row', sets: [{weight: 135, reps: 8}, {weight: 135, reps: 8}]},
];
const ROW = {name: 'Barbell Row', sets: '2×6-8'};

// v3.673 (BL-85): rows carry their lift's data-ex-idx, as renderWorkout draws them (lifts are counted by it).
function list(rows, ex = 0){
  return `<div class="exercise-block">` + rows.map((r, i) => `<div class="set-row" data-set-idx="${i}" data-ex-idx="${ex}"><input class="ex-input ex-weight" value="${r ? 185 : ''}"><input class="ex-input ex-reps" value="${r || ''}"></div>`).join('') + `</div>`;
}

function mount({reduce = false, mode = 'progression', program = 'strength', store = {'ex:strength:d1:0': BENCH_LOG, 'ex:strength:d1:1': ROW_LOG}, inputs = [[BENCH, BENCH_LOG, 'chest'], [ROW, ROW_LOG, 'back']]} = {}){
  const storeJson = {};
  for(const [k, v] of Object.entries(store)) storeJson[k] = JSON.stringify(v);
  storeJson['workout-time:' + TODAY] = JSON.stringify({first: '17:05', last: '18:02'});
  const { window } = runJsdom(extractElementById(src, 'finishSheet') + '<div id="todayView" tabindex="-1"></div><button id="upNextDayBtn"></button>'
    + `<div id="dayTitle">Upper · Strength</div><div id="exerciseList">${list([5, 5, 5, 0], 0)}${list([8, 8], 1)}</div>`, `
    var loadSuggestionMode = ${JSON.stringify(mode)}, activeProgram = ${JSON.stringify(program)}, activeDay = 'd1', weightUnit = 'lb', equipmentProfile = null;
    var selectedLogDate = '${TODAY}';
    var COMBAT_STYLES = {}, CYCLING_STYLES = {};
    var programs = {strength: {label: 'Strength & Size', days: {d1: {exercises: [{name: 'Bench Press'}, {name: 'Barbell Row'}]}}}};
    var exCorpusCache = null, exCorpusCacheGen = -1, exCorpusInflight = null, exCorpusGen = 0;
    const __store = ${JSON.stringify(storeJson)};
    window.storage = { list: async () => ({keys: Object.keys(__store).filter(k => k.startsWith('ex:'))}), get: async k => (k in __store ? {value: __store[k]} : null) };
    window.matchMedia = q => ({matches: ${reduce} && /reduce/.test(q)});
    window.__anims = [];
    Element.prototype.animate = function(frames, opts){ window.__anims.push({el: this, frames, opts}); return {}; };
    async function isDeloadWeek(){ return false; }
    async function getMesocycleWeek(){ return 2; }
    async function readImportedCorpus(){ return []; } // v3.637 (BL-29): no imported archive here
    function preloadShareCardFont(){}
    window.__shared = [];
    async function shareCelebrationCard(data, btn){ window.__shared.push({data, btn}); }
    function openSharePicker(data){ return shareCelebrationCard(data, 'finishShare'); } // v3.829 (MKT-25): the picker has its own suite (test-share-picker.js)
    window.__commits = 0; function commitSet(){ window.__commits++; } function renderUpNext(){} function readSetLogger(){ return {}; } function setCoverAdjust(){}`,
    [...CONST_NAMES.map(n => extractConst(src, n)), ...FN_NAMES.map(n => extractFunction(src, n)), ...corpusOwnerChunks(src) /* v3.716 (BL-107) */,
     `document.getElementById('exerciseList')._finishInputs = ${JSON.stringify(inputs.map(([ex, log, category]) => ({ex, log, category})))};
      window.__model = () => finishSheetModel(document.getElementById('exerciseList'), '${TODAY}', activeProgram);`,
     block("document.getElementById('finishClose').addEventListener('click', closeFinishSheet);"),
     block("document.getElementById('finishDone').addEventListener('click', closeFinishSheet);"),
     block("document.getElementById('finishSheet').addEventListener('click',")]);
  const $ = id => window.document.getElementById(id);
  return { window, $, open: async () => { const m = await window.__model(); window.openFinishSheet(m); return m; } };
}
function block(startText){
  const i = src.indexOf(startText);
  if(i === -1) throw new Error('not found: ' + startText);
  return src.slice(i, src.indexOf('\n', i));
}

test('criterion 1: the last set beat the prior heaviest top set: the sheet shows that set and the record it beat (from reconstructAllPRs)', async (assert)=>{
  const ui = mount();
  const events = await ui.window.reconstructAllPRs();
  const newest = events.find(e => e.date === TODAY);
  const beaten = events.find(e => e.name === newest.name && e.date < TODAY);
  assert.ok(newest && beaten, 'anchor: today holds a record and there is one before it');
  const m = JSON.parse(JSON.stringify(await ui.open()));
  assert.deepStrictEqual({name: m.best.name, weight: m.best.weight, reps: m.best.reps}, {name: newest.name, weight: newest.weight, reps: newest.reps});
  assert.deepStrictEqual(m.best.prior, {weight: beaten.weight, reps: beaten.reps, date: beaten.date});
  assert.strictEqual(m.best.weight, 185, 'the top set, not the first (180)');
  const best = ui.$('finishBest');
  assert.strictEqual(best.hidden, false);
  assert.strictEqual(best.querySelector('.finish-best-w').textContent, String(newest.weight));
  assert.strictEqual(best.querySelector('.finish-best-x').textContent, '×' + newest.reps);
  assert.match(best.textContent, /Heaviest weight yet · Bench Press/);
  assert.match(best.querySelector('.finish-best-was').textContent, new RegExp(`\\+5 lb on your best, ${beaten.weight} lb × ${beaten.reps} on `));
  assert.match(best.querySelector('.finish-best-was').textContent, /Oct 26/);
});

test('BL-85: a superset pair is one block but two lifts: the finish sheet and the share card count both', async (assert)=>{
  const ui = mount();
  // DB Curl + Triceps Pushdown in one block, each with a logged set, as renderWorkout draws a pair.
  ui.window.document.getElementById('exerciseList').insertAdjacentHTML('beforeend', `<div class="exercise-block superset-pair">`
    + `<div class="set-row" data-set-idx="0" data-ex-idx="2"><input class="ex-input ex-weight" value="35"><input class="ex-input ex-reps" value="12"></div>`
    + `<div class="set-row" data-set-idx="0" data-ex-idx="3"><input class="ex-input ex-weight" value="60"><input class="ex-input ex-reps" value="12"></div></div>`);
  const m = await ui.open();
  assert.strictEqual(m.lifts, 4, 'Bench, Row, DB Curl and Triceps Pushdown');
  assert.strictEqual(m.share.stats.find(st => st.label === 'LIFTS').value, '4', 'the share card agrees');
});

test('no record today: no best block; the totals are sets done of planned, lifts and minutes (no volume)', async (assert)=>{
  const ui = mount({store: {'ex:strength:d1:0': [{date: '2026-10-26', n: 'Bench Press', sets: [{weight: 200, reps: 5}]}, {date: TODAY, n: 'Bench Press', sets: [{weight: 185, reps: 5}]}]}});
  const m = await ui.open();
  assert.strictEqual(m.best, null);
  assert.strictEqual(ui.$('finishBest').hidden, true);
  assert.deepStrictEqual([m.sets, m.planned, m.lifts, m.minutes], [5, 6, 2, 57]);
  const labels = [...ui.$('finishTotals').querySelectorAll('.finish-total-l')].map(l => l.textContent);
  assert.deepStrictEqual(labels, ['Sets', 'Lifts', 'Minutes']);
  assert.strictEqual(ui.$('finishTotals').querySelector('.finish-total-v').textContent, '5/6');
  assert.ok(!/volume/i.test(ui.$('finishSheet').textContent), 'no volume');
});

test('criterion 3: each "Next time" row\'s load is what computeSuggestedSet gives that exercise next session (today as the latest session)', async (assert)=>{
  const ui = mount();
  const m = await ui.open();
  assert.strictEqual(m.next.length, 2, 'one row per exercise logged today');
  for(const [ex, log, category] of [[BENCH, BENCH_LOG, 'chest'], [ROW, ROW_LOG, 'back']]){
    const w = ui.window;
    const today = log.find(e => e.date === TODAY);
    const past = w.buildPastSessions(log, null);
    assert.strictEqual(past[0].date, TODAY, 'today counts as the most recent session');
    const signal = w.analyzeProgressionSignal(past, ex, category, 'strength');
    const want = w.computeSuggestedSet(w.priorSetForSlot(today, 0, ex, false), signal, false, category, ex, w.sessionTopOf(today), {e1rm: w.recentBestE1RM(past), week: 2, program: 'strength', category}, today);
    const row = m.next.find(r => r.name === ex.name);
    if(want){
      assert.deepStrictEqual({weight: row.weight, reps: row.reps}, {weight: want.weight, reps: want.reps}, ex.name);
    } else {
      // No change to make: the set fields ghost today's own first set, and so does Next time.
      const basis = w.priorSetForSlot(today, 0, ex, false);
      assert.deepStrictEqual({weight: row.weight, reps: row.reps, reason: row.reason}, {weight: w.toDisplayWeight(basis.weight), reps: basis.reps, reason: 'hold'}, ex.name + ' holds');
    }
  }
  // Barbell Row hit the top (8, 8) twice: an increase, said so.
  const row = m.next.find(r => r.name === 'Barbell Row');
  assert.strictEqual(row.reason, 'increase');
  assert.ok(row.weight > 135);
  const rendered = [...ui.$('finishNext').querySelectorAll('.finish-next-row')].map(r => r.querySelector('.finish-next-load').textContent);
  assert.deepStrictEqual(rendered, JSON.parse(JSON.stringify(m.next.map(r => `${ui.window.trimUnitNum(r.weight)} lb × ${r.reps}`))));
  assert.ok(ui.$('finishNext').querySelector('.finish-next-why').textContent.length > 10, 'each with its one-line reason');
});

test('criterion 3, RPE mode: next time loads from a best that includes today\'s 185 × 5 (leaving today out gives a different load)', async (assert)=>{
  const ui = mount({mode: 'rpe'});
  const w = ui.window;
  const m = await ui.open();
  const row = m.next.find(r => r.name === 'Bench Press');
  const today = BENCH_LOG.find(e => e.date === TODAY);
  const call = (past) => w.computeSuggestedSet(w.priorSetForSlot(today, 0, BENCH, false), w.analyzeProgressionSignal(past, BENCH, 'chest', 'strength'), false, 'chest', BENCH,
    w.sessionTopOf(today), {e1rm: w.recentBestE1RM(past), week: 2, program: 'strength', category: 'chest'}, today);
  const withToday = call(w.buildPastSessions(BENCH_LOG, null)), without = call(w.buildPastSessions(BENCH_LOG));
  assert.ok(withToday && without && withToday.weight !== without.weight, `anchor: today moves the load (${withToday && withToday.weight} vs ${without && without.weight})`);
  assert.strictEqual(row.reason, 'rpe');
  assert.strictEqual(row.weight, withToday.weight, 'today counts');
  assert.match(row.words, /RPE \d/);
});

test('buildPastSessions: called as before (one argument), it still leaves out the day on screen', (assert)=>{
  const ui = mount();
  assert.ok(!ui.window.buildPastSessions(BENCH_LOG).some(s => s.date === TODAY));
  assert.ok(ui.window.buildPastSessions(BENCH_LOG, null).some(s => s.date === TODAY));
});

test('criterion 5: a labelled modal dialog with a labelled close; Done, the close, the backdrop and Escape\'s closer return focus to Today', async (assert)=>{
  const ui = mount();
  const sheet = ui.$('finishSheet');
  assert.strictEqual(sheet.getAttribute('role'), 'dialog');
  assert.strictEqual(sheet.getAttribute('aria-modal'), 'true');
  assert.strictEqual(ui.$(sheet.getAttribute('aria-labelledby')).textContent, 'Session complete');
  assert.ok(ui.$('finishClose').getAttribute('aria-label'), 'the close button is labelled');
  for(const how of ['finishDone', 'finishClose', 'backdrop']){
    await ui.open();
    assert.ok(sheet.classList.contains('active'), 'open');
    if(how === 'backdrop') sheet.dispatchEvent(new ui.window.MouseEvent('click', {bubbles: true}));
    else ui.$(how).click();
    assert.ok(!sheet.classList.contains('active'), how + ' closes it');
    assert.strictEqual(ui.window.document.activeElement, ui.$('upNextDayBtn'), how + ': focus back on Today');
  }
  const closers = new Function(extractConst(src, 'SCROLL_LOCK_OVERLAYS') + '; return SCROLL_LOCK_OVERLAYS;')();
  assert.ok(closers.includes('finishSheet'), 'in the overlay registry (Escape, focus trap, scroll lock)');
  assert.match(extractConst(src, 'OVERLAY_CLOSERS'), /finishSheet:\s*\(\)=> closeFinishSheet\(\)/);
});

test('Share sends MKT-04\'s session data; criterion 6: a clinical program gets no Share button', async (assert)=>{
  const ui = mount();
  await ui.open();
  const share = ui.$('finishShare');
  assert.strictEqual(share.hidden, false);
  share.click();
  assert.strictEqual(ui.window.__shared.length, 1);
  assert.strictEqual(ui.window.__shared[0].btn, 'finishShare');
  assert.strictEqual(ui.window.__shared[0].data.headline, 'SESSION COMPLETE');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ui.window.__shared[0].data.stats.find(s => s.label === 'SETS'))), {value: '5', label: 'SETS'});
  await ui.open();
  ui.$('finishShare').click();
  assert.strictEqual(ui.window.__shared.length, 2, 'reopened: still one listener per tap');
  for(const program of ['medical', 'rehabAcl']){
    const clinical = mount({program});
    const m = await clinical.open();
    assert.strictEqual(m.share, undefined, program);
    assert.strictEqual(clinical.$('finishShare').hidden, true, program + ': no Share');
  }
});

test('MKT-17: the sheet shows the number ("No. N · your Nth training day on the log"), clinical programs included (criterion 5), with no share data there and no countdown', async (assert)=>{
  const ui = mount();
  const m = await ui.open();
  assert.ok(m.number > 0, 'anchor: a number');
  assert.strictEqual(m.share.bib.number, m.number, 'the bib carries the same number');
  const el = ui.$('finishNumber');
  assert.strictEqual(el.hidden, false);
  assert.strictEqual(el.textContent, `No. ${m.number} · your ${m.number}${ui.window.eval('ordinalSuffix')(m.number)} training day on the log`);
  assert.ok(!/\bto (your )?next\b|\d+ (days|sessions) to\b/i.test(ui.$('finishSheet').textContent), 'no countdown on the sheet');
  for(const program of ['medical', 'rehabAcl']){
    const clinical = mount({program});
    const c = await clinical.open();
    assert.strictEqual(c.number, m.number, program + ': the same number');
    assert.strictEqual(c.share, undefined, program + ': no share data');
    assert.strictEqual(clinical.$('finishNumber').hidden, false, program + ': shown');
    assert.match(clinical.$('finishNumber').textContent, new RegExp('^No\\. ' + m.number + ' '));
  }
});

test('MKT-17: on the day the number reaches 10, the real model knows it (milestone 10) but leaves the bib unstamped until checkNumberMilestone allows it', async (assert)=>{
  // Seven earlier dates on a third key, plus the fixture's three: today is the tenth.
  const extra = Array.from({length: 7}, (_, i) => ({date: `2026-09-0${i + 1}`, n: 'Squat', sets: [{weight: 225, reps: 5}]}));
  const ui = mount({store: {'ex:strength:d1:0': BENCH_LOG, 'ex:strength:d1:1': ROW_LOG, 'ex:strength:d1:2': extra}});
  ui.window.eval("programs.strength.days.d1.exercises.push({name: 'Squat'})");
  const m = await ui.open();
  assert.strictEqual(m.number, 10, 'anchor: today is No. 10');
  assert.strictEqual(m.milestone, 10, 'reached today');
  assert.strictEqual(m.dateKey, TODAY, 'the model carries its date (checkNumberMilestone celebrates only today)');
  assert.strictEqual(m.share.bib.number, 10);
  assert.strictEqual(m.share.bib.milestone, 0, 'no stamp from the model itself (the once-only and no-rest gates decide)');
});

test('MKT-18: the real openFinishSheet offers "Pin on a photo" with the bib; a clinical program gets neither it nor Share', async (assert)=>{
  const ui = mount();
  const m = await ui.open();
  assert.ok(m.share && m.share.bib, 'anchor: there is a bib');
  assert.strictEqual(ui.$('finishPhoto').hidden, false);
  assert.strictEqual(ui.$('finishPhoto').textContent, 'Pin on a photo');
  await ui.open();
  assert.strictEqual(ui.window.document.querySelectorAll('#finishPhoto').length, 1, 'reopened: one button');
  for(const program of ['medical', 'rehabAcl']){
    const clinical = mount({program});
    await clinical.open();
    assert.strictEqual(clinical.$('finishPhoto').hidden, true, program + ': no photo bib');
  }
});

// 2026-11-25 (v3.664, BL-81): the completing click and the cover's Finish
// session open the sheet through one helper, showFinishSheet(); it is the only
// caller of openFinishSheet( (test-cover-finish.js covers the cover's side).
test('criterion 7 (BL-81 criterion 4): renderWorkout opens the sheet at exactly one site, the completing click, through showFinishSheet(); openFinishSheet( is called only inside that helper; no "Session complete!" toast (comments stripped)', (assert)=>{
  const strip = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  const body = strip(extractFunction(src, 'renderWorkout'));
  assert.strictEqual((body.match(/\bopenFinishSheet\(/g) || []).length, 0, 'not directly');
  const calls = [...body.matchAll(/\bshowFinishSheet\(/g)];
  assert.strictEqual(calls.length, 1, 'one site');
  const at = body.indexOf('showFinishSheet(');
  const guard = body.lastIndexOf('if(cb.checked && dayNowComplete){', at);
  assert.ok(guard > -1 && body.slice(guard, at).split('{').length - body.slice(guard, at).split('}').length === 1, 'inside the completing-click branch');
  // 2026-11-22 (v3.619, MKT-17): the model is kept in a const so checkNumberMilestone gets the same one.
  assert.match(body.slice(body.lastIndexOf('const finishModel', at), at + 120), /^const finishModel = await showFinishSheet\(\);\s*checkNumberMilestone\(finishModel\)\.catch\(\(\)=>\{\}\);/);
  assert.strictEqual((body.match(/'Session complete!'/g) || []).length, 0, 'the toast is gone from renderWorkout');
  // The helper: the same two calls the click made, and the only openFinishSheet( caller in the app.
  const helper = strip(extractFunction(src, 'showFinishSheet'));
  assert.match(helper, /const model = await finishSheetModel\(document\.getElementById\('exerciseList'\), selectedLogDate, activeProgram\);\s*openFinishSheet\(model\);/);
  // Line-based, as test-gym-mode-removed.js does it (a /* */ regex runs across accept="image/*").
  const scripts = [...require('fs').readFileSync(require('path').join(__dirname, 'index.html'), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n')
    .split('\n').filter(l => !/^\s*(\/\/|\/\*|\*)/.test(l)).map(l => l.replace(/\s\/\/ .*$/, '')).join('\n');
  const all = [...scripts.matchAll(/\bopenFinishSheet\(/g)].length;
  assert.strictEqual(all, 2, 'its definition and the one call inside showFinishSheet');
  const logUp = strip(extractFunction(src, 'logUpNext'));
  assert.strictEqual((logUp.match(/\bshowFinishSheet\(/g) || []).length, 1, 'the cover\'s Finish session is the other way in');
});

// BL-81's spec states this with 38 of 40; the sheet's own fixture has 6 rows (5 logged), and the
// 38-of-40 wording is test-cover-finish.js's. The path is the real one: logUpNext -> showFinishSheet.
test('BL-81 criterion 3: with no next set (the unlogged row\'s lift ticked), the cover\'s Log (the real logUpNext) opens the sheet with the real model: 5 of 6 sets, and commits nothing', async (assert)=>{
  const ui = mount();
  const doc = ui.window.document;
  // Bench (block 1) has one row with no reps; tick Bench, as the lifter did, so nothing is next.
  const bench = doc.querySelectorAll('#exerciseList > .exercise-block')[0];
  bench.querySelectorAll('.set-row').forEach(r => { r.dataset.exIdx = '0'; });
  bench.insertAdjacentHTML('afterbegin', '<div class="exercise"><input type="checkbox" data-idx="0" checked></div>');
  doc.querySelectorAll('#exerciseList > .exercise-block')[1].querySelectorAll('.set-row').forEach(r => { r.dataset.exIdx = '1'; });
  assert.strictEqual(ui.window.findNextSetRow(doc.getElementById('exerciseList')).row, null, 'anchor: nothing is next');
  assert.strictEqual(ui.window.logUpNext(), true);
  for(let i = 0; i < 20 && !ui.$('finishSheet').classList.contains('active'); i++) await new Promise(r => setTimeout(r, 0));
  assert.ok(ui.$('finishSheet').classList.contains('active'), 'the finish sheet opened');
  const m = JSON.parse(JSON.stringify(await ui.window.__model()));
  assert.strictEqual(m.sets, 5); assert.strictEqual(m.planned, 6);
  assert.strictEqual(ui.window.__commits, 0, 'Finish session commits nothing');
});

// ---- v3.599 (UX-09b): the flood and its motion -----------------------------
test('09b criterion 2: with no record today, no element carries the flood class', async (assert)=>{
  const ui = mount({store: {'ex:strength:d1:0': [{date: '2026-10-26', n: 'Bench Press', sets: [{weight: 200, reps: 5}]}, {date: TODAY, n: 'Bench Press', sets: [{weight: 185, reps: 5}]}]}});
  await ui.open();
  assert.strictEqual(ui.window.document.querySelectorAll('.finish-flood').length, 0);
  assert.strictEqual(ui.window.__anims.length, 0, 'nothing plays');
  const rec = mount();
  await rec.open();
  assert.strictEqual(rec.window.document.querySelectorAll('.finish-flood').length, 1, 'anchor: a record does flood');
  assert.strictEqual(rec.$('finishBest').classList.contains('finish-flood'), true);
});

test('09b: the best set carries its plate stack (UX-07\'s drawing): 185 is 45 · 25 each side', async (assert)=>{
  const ui = mount();
  await ui.open();
  const bar = ui.$('finishBest').querySelector('.cover-bar');
  assert.ok(bar && bar.querySelector('svg .bar-plate'), 'drawn');
  assert.strictEqual(bar.querySelector('.cover-bar-cap span').textContent, '45 · 25 each side');
});

test('09b criterion 4: the PR celebration still fires once per PR, at its one site; nothing in the finish sheet raises another', (assert)=>{
  // 2026-11-24 (v3.653, UX-17b): line by line (as test-app-slogan.js does). A
  // regex strip of /* … */ across the whole file eats real code wherever a
  // string holds "/*" (accept="image/*"), and the removal moved where it lands.
  const strip = t => t.split('\n').filter(l => !/^\s*(\/\/|\/\*|\*)/.test(l)).map(l => l.replace(/\s\/\/ .*$/, '')).join('\n');
  const code = strip(src);
  assert.ok(code.includes('function drawStoryCard(') && code.includes('function renderAppFooter('), 'anchor: the stripped source keeps the whole app');
  // 2026-11-22 (v3.611, UX-30): the PR moment's words come from bestLabel now ("Heaviest weight yet", not "New PR!").
  assert.strictEqual((code.match(/triggerCelebration\('trophy', bestLabel\(typeof carryRecordType === 'function' \? carryRecordType\(ex\.name\) : 'weight'\)/g /* v3.856 (BL-157): a carry's record names itself */) || []).length, 1, 'one PR celebration site');
  for(const f of ['finishSheetModel', 'openFinishSheet', 'playFinishFlood', 'finishPlatesHtml', 'closeFinishSheet', 'nextTimeSuggestion']){
    assert.ok(!/\btriggerCelebration\(/.test(strip(extractFunction(src, f))), f + ' raises no celebration');
  }
});

test('09b criterion 6: a clinical program with a record: no flood, no trophy, no Share', async (assert)=>{
  for(const program of ['medical', 'rehabAcl']){
    const ui = mount({program});
    const m = await ui.open();
    assert.ok(m.best, program + ': anchor, there is a record');
    assert.strictEqual(ui.window.document.querySelectorAll('.finish-flood').length, 0, program + ': no flood');
    assert.ok(!/trophy/i.test(ui.$('finishSheet').innerHTML), program + ': no trophy');
    assert.strictEqual(ui.$('finishShare').hidden, true, program + ': no Share');
    assert.strictEqual(ui.window.__anims.length, 0);
  }
});

test('09b motion: the flood opens once as a clip-path circle (700 ms, --ease-out), never on reopen, and is a cut under Reduce Motion', async (assert)=>{
  const ui = mount();
  await ui.open();
  assert.strictEqual(ui.window.__anims.length, 1, 'played once');
  const a = ui.window.__anims[0];
  assert.strictEqual(a.el, ui.$('finishBest'));
  assert.match(a.frames[0].clipPath, /^circle\(0px at /);
  assert.match(a.frames[1].clipPath, /^circle\(\d+(\.\d+)?px at /);
  assert.strictEqual(a.opts.duration, 700);
  assert.strictEqual(a.opts.easing, 'cubic-bezier(.23,1,.32,1)', 'the --ease-out curve');
  ui.$('finishDone').click();
  await ui.open();
  assert.strictEqual(ui.window.__anims.length, 1, 'reopening the same session does not replay it');
  assert.ok(ui.$('finishBest').classList.contains('finish-flood'), 'it is simply there');
  const calm = mount({reduce: true});
  await calm.open();
  assert.strictEqual(calm.window.__anims.length, 0, 'Reduce Motion: a cut');
  const cs = calm.window.getComputedStyle(calm.$('finishBest'));
  assert.ok((!cs.animationName || cs.animationName === 'none') && (!cs.transitionProperty || cs.transitionProperty === 'all' && (!cs.transitionDuration || cs.transitionDuration === '0s')), 'no animation or transition on the flood');
  assert.ok(calm.$('finishBest').classList.contains('finish-flood'), 'the flood is still shown');
});

test('09b: the flood is the day\'s ink with its contrast-checked text ink, and Quiet keeps it quiet (real CSSOM)', (assert)=>{
  const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const { window } = new JSDOM(`<style>${CSS}</style>`);
  const rules = []; const walk = l => { for(const r of l){ if(r.selectorText) rules.push(r); else if(r.cssRules) walk(r.cssRules); } };
  walk(window.document.styleSheets[0].cssRules);
  const get = sel => rules.find(r => r.selectorText === sel);
  assert.match(get('.finish-flood').style.getPropertyValue('background'), /^var\(--spot\b/);
  assert.match(get('.finish-flood').style.getPropertyValue('color'), /^var\(--spot-ink\b/);
  for(const ink of ['red', 'green', 'yellow']){
    const r = rules.find(x => x.selectorText.split(',').map(t => t.trim()).includes(`body.day-${ink} .finish-flood`));
    assert.ok(r && r.style.getPropertyValue('--spot-ink').trim() === `var(--block-on-${ink})`, ink + ': the same checked ink as the rest Log button (test-rest-cover.js)');
  }
  assert.match(get('body.cover-quiet .finish-flood').style.getPropertyValue('background'), /^var\(--surface-2\)/);
});

// v3.603 (UX-22): the finish sheet's Done shows no keyboard ring on a tap.
test('UX-22 criterion 4: no :focus-only ring on the finish sheet\'s Done; it is focused with focusVisible:false; the head\'s Done is in the text ink', async (assert)=>{
  const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const { window } = new JSDOM(`<style>${CSS}</style>`);
  const rules = []; (function walk(l){ for(const r of l){ if(r.selectorText) rules.push(r); else if(r.cssRules) walk(r.cssRules); } })(window.document.styleSheets[0].cssRules);
  const bad = rules.filter(r => /:focus(?!-visible|-within)/.test(r.selectorText) && /finish|save-btn|button:focus\b/.test(r.selectorText) && (r.style.getPropertyValue('outline') || r.style.getPropertyValue('box-shadow')));
  assert.deepStrictEqual(bad.map(r => r.selectorText), []);
  // 2026-11-25 (v3.662, UX-41): every sheet's Done is in the ink now, so the finish
  // sheet's own override went: the base rule carries it (test-ink-affordances.js).
  // 2026-12-22 (v3.854, UX-90): an open-posture rule places Done on the right page (position only), so the check
  // is that no rule colours it.
  const closeRules = rules.filter(r => r.selectorText === '.finish-sheet .sub-modal-close');
  assert.ok(closeRules.every(r => !r.style.getPropertyValue('color')), 'the override is gone: nothing colours the finish sheet\'s Done');
  assert.ok(closeRules.every(r => r.style.getPropertyValue('position') === 'absolute'), 'anchor: the only such rule is UX-90\'s placement (' + closeRules.length + ')');
  assert.strictEqual(rules.find(r => r.selectorText === '.sub-modal-close').style.getPropertyValue('color'), 'var(--text)');
  const ui = mount();
  let opts = null;
  ui.$('finishDone').focus = function(o){ opts = o; };
  await ui.open();
  await new Promise(r => setTimeout(r, 5));
  assert.deepStrictEqual(JSON.parse(JSON.stringify(opts)), {preventScroll: true, focusVisible: false});
  assert.strictEqual(require('child_process').spawnSync('node', ['test-dialog-focus-ring.js'], {cwd: __dirname}).status, 0, 'test-dialog-focus-ring.js still passes');
});

test('MKT-16: the shared session carries the bib card\'s data, from the same session (the real finishSheetModel)', async (assert)=>{
  const ui = mount();
  const m = await ui.open();
  const b = m.share.bib;
  assert.ok(b, 'the bib rides on the session share');
  assert.strictEqual(b.number, 3, 'distinct set dates up to today in the corpus: Oct 19, Oct 26, Nov 2');
  assert.strictEqual(b.sets, '5'); assert.strictEqual(b.lifts, m.share.stats.find(s => s.label === 'LIFTS').value);
  assert.strictEqual(b.lead.name, 'Bench Press', 'the first exercise with a weighted set');
  assert.strictEqual(b.lead.weightLabel, '185 lb', 'its top weight');
  assert.strictEqual(JSON.stringify(b.lead.reps), '["5"]', 'the reps at that weight');
  assert.strictEqual(JSON.stringify(b.lead.plates), '[45,25]', '185 on a 45 bar: 45 · 25 a side');
  assert.strictEqual(b.lead.note, m.next.find(n => n.name === 'Bench Press').words, 'the finish sheet\'s own next-time line');
  assert.ok(!('minutes' in b) || b.minutes === m.share.stats.filter(s => s.label === 'MIN').map(s => s.value)[0] || b.minutes === '', 'minutes only when known');
});

// ---- v3.648 (MKT-23): the bib's cheer, only when next time really goes up ----
// Sabotage: drop the before-today check and the first-session case fails.
const at = (date, reps) => ({date, n: 'Bench Press', sets: reps.map(r => ({weight: 185, reps: r}))});
async function bibLead(log){
  const ui = mount({store: {'ex:strength:d1:0': log}, inputs: [[BENCH, log, 'chest']]});
  const m = await ui.open();
  return {lead: m.share.bib.lead, next: m.next.find(n => n.name === 'Bench Press')};
}
test('MKT-23 criterion 5: Bench at 185 × 6 on every set today, with earlier sessions: the bib carries stepUp, next 190 lb', async (assert)=>{
  const {lead, next} = await bibLead([at('2026-10-26', [6, 5, 5, 5]), at(TODAY, [6, 6, 6, 6])]);
  assert.strictEqual(next.reason, 'increase', 'anchor: the real engine raises it');
  assert.strictEqual(JSON.stringify(lead.stepUp), JSON.stringify({next: '190 lb'}));
});
test('MKT-23 criterion 5: a hold (185 × 5, 5) gives no stepUp', async (assert)=>{
  const {lead, next} = await bibLead([at('2026-10-26', [5, 5]), at(TODAY, [5, 5])]);
  assert.notStrictEqual(next.reason, 'increase', 'anchor: no increase');
  assert.strictEqual(lead.stepUp, null);
});
test('MKT-23 criterion 5: Bench\'s only session is today, at the top: no stepUp, though "Next time" still says up a step', async (assert)=>{
  const {lead, next} = await bibLead([at(TODAY, [6, 6, 6, 6])]);
  assert.strictEqual(next.reason, 'increase', 'anchor: step 4 of computeSuggestedSet raises it');
  assert.match(next.words, /up a step/);
  assert.strictEqual(lead.stepUp, null, 'no last time, no cheer');
});

// ---- v3.650 (BL-78, owner 2026-11-24 (a)): the bib's week is the block week ----
// Sabotage: put the raw program week back and criterion 1 fails.
test('BL-78 criteria 1 and 3: the bib\'s week is the block week Today names (weeks 1, 5 deload, 6 and 9), with the block length', async (assert)=>{
  for(const [week, expect] of [[1, 1], [5, 5], [6, 1], [9, 4]]){
    const ui = mount();
    ui.window.eval(`getMesocycleWeek = async () => ${week};`);
    const m = await ui.open();
    const tag = ui.window.eval(`mesocyclePhaseTag(cycleWeekOf(${week}), ${week} % DELOAD_CYCLE_WEEKS === 0, 'strength').text`);
    const shown = Number(/^Week (\d+) of (\d+)/.exec(tag)[1]), of = Number(/^Week (\d+) of (\d+)/.exec(tag)[2]);
    assert.strictEqual(m.share.bib.week, expect, `program week ${week}`);
    assert.strictEqual(m.share.bib.week, shown, `matches Today's "${tag}"`);
    assert.strictEqual(m.share.bib.weeks, of, 'of 5');
  }
});

run();
