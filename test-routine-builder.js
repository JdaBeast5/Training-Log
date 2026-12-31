'use strict';
// v3.745 (UX-74): "I have my own routine" in first run, and a quick routine
// builder. One screen per day (a name chip, a library search where one tap on
// a result adds it at BL-98's default sets, the day's list), a summary, and
// Start, which saves through createCustomProgram (the day names in `sub`, the
// lists where the add form writes them) and enters the routine through
// enterProgram. Settings' empty-program form is replaced by "Your own
// routines" (a row per routine, which opens it in the builder) and "Build a
// new routine". Closing early writes nothing.
//
// Real: renderQuickStartStep / quickStartSteps / showQuickStart /
// closeQuickStart over the real #userPickerOverlay; the builder
// (openRoutineBuilder, its renderers, wireRoutineBuilder, startRoutine,
// updateCustomProgram) over the real #routineBuilder; createCustomProgram,
// makeCustomProgram, saveCustomExercises / getCustomExercises,
// deleteCustomProgram, enterProgram, saveActiveProgram, loadDayOrder,
// loadWeekProgress, renderTabs, saveDaysPerWeekPref, renderCustomProgramList
// and wireCustomProgramUI over the real Settings box; matchExerciseNames,
// defaultSetsFor and the real exerciseInfo (content-exercises.js); a
// Map-backed window.storage. Stubbed: renderWorkout, renderProgramSelector
// (it draws the real list), showView, triggerCelebration and the rail's
// drawing helpers.
//
// Every tap goes through tap(), which counts it; typing is not a tap.
//
// Sabotage: make a result tap open its sets field instead of adding, and the
// tap count (criterion 3) goes past 40; skip enterProgram in startRoutine, and
// criterion 2's tab count fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { extractFunction, extractConst, extractElementById, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-routine-builder.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const content = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');

const box = html.match(/<div class="custom-program-box">[\s\S]*?<div id="customProgList"><\/div>\s*<\/div>/);
const tabsEl = html.match(/<div class="tabs" id="tabs"[^>]*><\/div>/);
if(!box || !tabsEl) throw new Error('real markup not found');

const CONSTS = ['RAW_PREFIX', 'CUSTOM_PROGRAM_MAX', 'CUSTOM_PROGRAM_MAX_DAYS', 'CUSTOM_PROGRAM_KEY', 'CUSTOM_PROGRAM_PREFIX', 'CUSTOM_PLATES', 'GOAL_LABELS',
  'NEW_PROFILE_SESSION_KEY', 'SINGLE_JOINT_EXERCISES', 'EXERCISE_NAME_ALIASES', 'EXERCISE_SUGGEST_LIMIT', 'EXERCISE_SUGGEST_MIN_CHARS', 'ICONS',
  'RB_CHEVRON', 'RB_DAY_NAMES', 'RB_CATEGORY_LABELS',
  // 2026-12-14 (v3.814, UX-116): the week view's constants.
  'RB_WEEKDAYS', 'RB_NEW_WEEK', 'RB_MOON', 'plural', 'RB_SUPERSET_TAG', 'ROUND_GROUP_KINDS'];
const FNS = ['escapeHtml', 'exerciseCategoryLabel' /* v3.771 (UX-105): the result row's category */, 'icon', 'isCustomProgramKey', 'newCustomProgramKey', 'makeCustomProgram', 'validateCustomProgramName', 'readCustomPrograms',
  'writeCustomPrograms', 'installCustomPrograms', 'createCustomProgram', 'deleteCustomProgram', 'saveActiveProgram', 'loadDayOrder', 'loadWeekProgress',
  'renderTabs', 'enterProgram', 'saveDaysPerWeekPref', 'customExStorageKey', 'getCustomExercises', 'saveCustomExercises', 'exerciseNameIndex',
  'canonicalExerciseName', 'matchExerciseNames', 'defaultSetsFor', 'hasNumericSetPrefix', 'quickStartSteps', 'renderQuickStartStep', 'showQuickStart',
  'closeQuickStart', 'renderCustomProgramList', 'wireCustomProgramUI', 'routineSetsCount', 'routineDefaultName', 'routinePlate',
  // 2026-12-14 (v3.814, UX-116): the week replaces the summary (routineSummaryLine is gone); BL-138's schedule helpers save it.
  'routineDayName', 'routineDaySets', 'routineDayMeta', 'routineWeekLine', 'routinePruneWeek', 'routineDot', 'routineCanAddDay', 'routineAddDay',
  'renderRoutineWeek', 'routineCopyName', 'renderRoutineSheet', 'openRoutineSheet', 'closeRoutineSheet', 'routinePut', 'routineRemoveDay', 'routinePlaceUnscheduled', 'routineOrphaned',
  // 2026-12-14 (v3.818, UX-117): the day editor's rows and groups.
  'routineFmtRest', 'routineSpokenRest', 'routineParseRest', 'routineParseRpe', 'routineEffortText', 'routineSpans', 'routineApplySpans', 'routineSpanOf', 'routineGroupWithNext', 'routineUngroup', 'routineRemoveRow', 'routineMoveUp', 'routineRowLine', 'routineRowHtml',
  'cleanRoutineSchedule', 'customRestDay',
  'openRoutineBuilder', 'closeRoutineBuilder', 'renderRoutineBuilder', 'renderRoutineDay', 'renderRoutineList', 'routineMatchHtml', 'renderRoutineResults',
  'routineAddExercise', 'routineReadDayName', 'updateCustomProgram', 'startRoutine', 'wireRoutineBuilder', 'adoptCustomDayIds' /* v4.007 (BL-253) */,
  // 2026-12-14 (v3.821, UX-120): the editor reads the routine's dated history.
  'routineHistory', 'routineDoneThisWeek', 'routineInUseLine', 'routineDraftSnapshot', 'isInCurrentCalendarWeek', 'mondayOf', 'dateKeyMinusDays', 'parseDateKey', 'formatDate'];

function boot(patch){
  let SRC = [content, ...CONSTS.map(n => extractConst(html, n)), ...FNS.map(n => extractFunction(html, n))].join('\n');
  if(patch) SRC = patch(SRC);
  const markup = extractElementById(html, 'userPickerOverlay') + extractElementById(html, 'routineBuilder')
    + `<div class="settings-modal active" id="settingsOverlay"><button id="settingsClose"></button>${box[0]}</div>${tabsEl[0]}`;
  const dom = new JSDOM(`<!DOCTYPE html><body>${markup}</body>`, { runScripts: 'outside-only' });
  const w = dom.window;
  const store = new Map();
  w.storage = {
    async get(k){ return store.has(k) ? { key: k, value: store.get(k) } : null; },
    async set(k, v){ store.set(k, String(v)); return { key: k, value: v }; },
    async delete(k){ store.delete(k); return { key: k, deleted: true }; },
    async list(p){ return { keys: [...store.keys()].filter(k => k.startsWith(p || '')) }; },
  };
  w.calls = [];
  w.eval(`
    var STRENGTH_DAYS = {};
    for(let i = 1; i <= 7; i++) STRENGTH_DAYS['d' + i] = { label: 'Day ' + i, sub: 'Upper', plateNum: i, exercises: [] };
    var programs = { strength: { label: 'Strength & Size', days: STRENGTH_DAYS } };
    var activeProgram = 'strength', dayDefs = programs.strength.days, dayOrder = Object.keys(dayDefs), activeDay = 'd5';
    var reorderMode = false, weekProgress = {}, daysPerWeekPref = null, exerciseLocationIndex = null, _exNameIndex = null, APP_NAME = 'Platestep';
    var routineDraft = null, routineScreen = null, routineSheet = null, routineOpenRow = null, routineImport = null /* v3.820 (UX-118) */, quickStartAnswers = null;
    function getTodayKey(){ return '2026-12-07'; }
    function getDayPlateClass(){ return 'plate-blue'; } function dayGlyphSvg(){ return ''; } function saveActiveDay(){} function moveDay(){}
    function finishQuickStart(){ calls.push('finishQuickStart'); }
    function renderWorkout(){ calls.push('renderWorkout'); }
    async function renderProgramSelector(){ calls.push('renderProgramSelector'); renderCustomProgramList(); }
    function triggerCelebration(){ calls.push('celebrate'); }
    function showView(v){ calls.push('showView:' + v); }
    function confirm(){ return true; }
    document.getElementById('settingsClose').addEventListener('click', ()=>{ calls.push('closeSettings'); document.getElementById('settingsOverlay').classList.remove('active'); });
    HTMLElement.prototype.scrollIntoView = function(){};
    ${SRC}
    // Top-level consts don't cross w.eval calls; the test reads these two.
    window.GOAL_LABELS = GOAL_LABELS; window.exerciseInfo = exerciseInfo;
    wireCustomProgramUI(); wireRoutineBuilder(); renderCustomProgramList();
  `);
  let taps = 0;
  const $ = id => w.document.getElementById(id);
  const tap = el => { if(!el) throw new Error('nothing to tap'); taps++; el.click(); };
  const type = (q) => { const s = $('rbSearch'); s.value = q; s.dispatchEvent(new w.Event('input', {bubbles: true})); };
  const settle = async () => { for(let i = 0; i < 30; i++) await new Promise(r => w.setTimeout(r, 0)); };
  return { w, store, $, tap, type, settle, taps: () => taps, json: code => JSON.parse(w.eval(`JSON.stringify(${code})`)) };
}

// Each day's six 2-4 letter searches; the first result is tapped.
const PLAN = [
  {chip: 'Push', q: ['ben', 'ove', 'inc', 'lat', 'tri', 'dip']},
  {chip: 'Pull', q: ['bar', 'lat', 'fac', 'ez', 'ham', 'chi']},
  {chip: 'Legs', q: ['bac', 'rom', 'leg', 'sta', 'han', 'bul']},
  {chip: 'Upper', q: ['fla', 'che', 'db', 'cab', 'pul', 'cur']},
];
// 2026-12-14 (v3.814, UX-116): the builder opens on the week; Monday's row opens
// Day 1, and Next day goes on to Wed, Fri, then the next free weekday (Sat).
async function build4x6(b, entry){
  b.tap(b.w.document.querySelector('#routineBuilder .rb-wk-open[data-day="0"]'));
  for(let d = 0; d < PLAN.length; d++){
    b.tap(b.w.document.querySelector(`#routineBuilder .rb-chip[data-sub="${PLAN[d].chip}"]`));
    for(const q of PLAN[d].q){
      b.type(q);
      const first = b.w.document.querySelector('#rbResults > button');
      if(!first || !first.classList.contains('rb-result')) throw new Error(`no library result first for "${q}"`);
      // As a person would: tap until the lift is on the day (one tap here; any extra step is counted).
      const rows = () => b.w.document.querySelectorAll('#rbList .rb-row').length, before = rows();
      for(let k = 0; k < 3 && rows() === before; k++) b.tap(first.isConnected ? first : b.w.document.querySelector(`#rbResults .rb-result[data-name="${first.dataset.name}"]`));
      if(rows() === before) throw new Error(`"${first.dataset.name}" was never added`);
    }
    b.tap(b.$(d < PLAN.length - 1 ? 'rbNext' : 'rbFinish'));
  }
}

// 2026-12-14 (v3.814, UX-116): the tap now shows the week, not Day 1 (re-pinned).
test('criterion 1 (the entry): quick-start step 1 ends with "Or" and "I have my own routine", after the last goal; a tap shows the week', (assert)=>{
  const b = boot();
  b.w.eval('showQuickStart()');
  const box = b.$('quickStartOptions');
  const kids = [...box.children];
  const goals = box.querySelectorAll('.quick-start-option').length;
  assert.strictEqual(goals, b.json('Object.keys(GOAL_LABELS).length'), 'anchor: the goals are unchanged');
  assert.strictEqual(kids[kids.length - 2].textContent.trim(), 'Or');
  const own = kids[kids.length - 1];
  assert.strictEqual(own.id, 'quickStartOwn');
  assert.match(own.textContent, /I have my own routine\s*Build it in a minute, or bring it from Strong or Hevy/);
  assert.ok(kids.indexOf(own) > kids.indexOf(box.querySelectorAll('.quick-start-option')[goals - 1]), 'after the last goal');
  assert.strictEqual(b.$('routineBuilder').hidden, true, 'anchor: closed');
  own.click();
  assert.strictEqual(b.$('routineBuilder').hidden, false);
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Your week');
  assert.strictEqual(b.w.document.querySelectorAll('.rb-week .rb-week-row').length, 7);
  b.w.document.querySelector('.rb-wk-open[data-day="0"]').click();
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Mon', 'Monday\'s row opens its day');
  assert.strictEqual(b.w.document.activeElement, b.$('rbSearch'), 'the search takes the focus');
});

test('criteria 2 and 3 (the 4 × 6 build, from first run): one new routine of 4 days, 6 library lifts a day at their default sets, entered, 4 tabs; ≤ 40 taps', async (assert)=>{
  const b = boot();
  b.w.eval('showQuickStart()');
  b.tap(b.$('quickStartOwn'));
  await build4x6(b);
  // 2026-12-14 (v3.814, UX-116): the week's line (re-pinned from "4 days · 24 exercises · 72 sets a week").
  assert.strictEqual(b.$('rbLine').textContent, '4 workouts · 4 training days · 72 sets a week', 'criterion 8');
  b.tap(b.$('rbStart'));
  await b.settle();
  const map = JSON.parse(b.store.get('custom-programs'));
  const keys = Object.keys(map);
  assert.strictEqual(keys.length, 1);
  const key = keys[0];
  // 2026-12-14 (v3.814, UX-116): Mon, Wed, Fri, Sat, plus BL-138's rest day for the other weekdays.
  assert.deepStrictEqual(Object.keys(map[key].days), ['d1', 'd2', 'd3', 'd4', 'd5']);
  assert.deepStrictEqual(map[key].schedule, {mode: 'weekdays', week: ['d1', null, 'd2', null, 'd3', 'd4', null]});
  assert.strictEqual(map[key].label, 'My routine');
  const names = b.json('Object.keys(exerciseInfo)');
  for(let i = 1; i <= 4; i++){
    const list = JSON.parse(b.store.get(`custom-ex:${key}:d${i}`));
    assert.strictEqual(list.length, 6, 'd' + i);
    for(const e of list){
      assert.ok(names.includes(e.name), e.name + ' is a library name');
      assert.strictEqual(e.sets, b.w.eval(`defaultSetsFor(${JSON.stringify(e.name)})`), e.name);
    }
  }
  // 2026-12-14 (v3.816, BL-143): "inc" now finds Incline Bench Press first (was Incline DB Curl), so the anchor reads Pull day's curls.
  assert.ok(JSON.parse(b.store.get('custom-ex:' + key + ':d2')).some(e => e.sets === '3×12-15'), 'anchor: a single-joint lift took 3×12-15');
  assert.strictEqual(b.w.eval('activeProgram'), key);
  assert.strictEqual(b.w.document.querySelectorAll('#tabs .tab').length, 5, '4 workouts and the rest day (v3.814)');
  assert.strictEqual(b.store.get('days-per-week-pref'), '4', 'the days, as finishQuickStart saves them');
  assert.strictEqual(b.$('routineBuilder').hidden, true, 'the builder closed');
  assert.ok(!b.$('userPickerOverlay').classList.contains('active'), 'the quick start closed');
  assert.ok(!b.w.calls.includes('finishQuickStart'), 'the goal is left as Skip leaves it');
  // Criterion 3: the tap count.
  assert.ok(b.taps() <= 40, `taps ${b.taps()} > 40`);
  assert.strictEqual(b.taps(), 35, 'the design-engineer\'s count with the autofocus, plus Monday\'s row (v3.814)');
});

test('criterion 4 (renaming): the Push chip stores days.d1.sub "Push", and the d1 tab\'s aria-label says Push', async (assert)=>{
  const b = boot();
  b.w.eval("openRoutineBuilder('settings')");
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]')); // 2026-12-14 (v3.814, UX-116): from the week
  b.tap(b.w.document.querySelector('.rb-chip[data-sub="Push"]'));
  assert.strictEqual(b.$('rbDayName').value, 'Push');
  b.type('ben'); b.tap(b.w.document.querySelector('#rbResults .rb-result'));
  b.tap(b.$('rbNext'));
  b.$('rbDayName').value = 'Arms & abs'; b.$('rbDayName').dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.$('rbFinish'));
  b.tap(b.$('rbStart'));
  await b.settle();
  const map = JSON.parse(b.store.get('custom-programs'));
  const def = Object.values(map)[0];
  assert.strictEqual(def.days.d1.sub, 'Push');
  assert.strictEqual(def.days.d2.sub, 'Arms & abs', 'a typed name');
  const tab = b.w.document.querySelector('#tabs .tab[data-day-id="d1"]');
  assert.match(tab.getAttribute('aria-label'), /Push/);
});

test('criterion 5 (your own exercise): "Add \'Zercher Hold Thing\' as your own" adds it as typed', async (assert)=>{
  const b = boot();
  b.w.eval("openRoutineBuilder('settings')");
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]')); // 2026-12-14 (v3.814, UX-116): from the week
  b.type('Zercher Hold Thing');
  const own = b.w.document.querySelector('#rbResults .rb-own');
  assert.match(own.textContent, /Not in the list\? Add “Zercher Hold Thing” as your own/);
  b.tap(own);
  assert.deepStrictEqual([...b.w.document.querySelectorAll('#rbList .rb-row-name')].map(e => e.textContent), ['Zercher Hold Thing']);
  assert.strictEqual(b.$('rbSearch').value, '', 'the query clears');
  assert.strictEqual(b.w.document.activeElement, b.$('rbSearch'), 'and keeps the focus');
  b.tap(b.$('rbFinish')); b.tap(b.$('rbStart'));
  await b.settle();
  const key = Object.keys(JSON.parse(b.store.get('custom-programs')))[0];
  assert.deepStrictEqual(JSON.parse(b.store.get(`custom-ex:${key}:d1`)), [{name: 'Zercher Hold Thing', sets: '3×8-12'}]);
});

// 2026-12-14 (v3.814, UX-116): Back from a day goes to the week, and Back from the week closes (re-pinned).
test('criterion 6 (closing early): Back out from day 2, then the week, writes no custom-programs change and no custom-ex: key', async (assert)=>{
  const b = boot();
  b.w.eval("openRoutineBuilder('settings')");
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]'));
  b.type('ben'); b.tap(b.w.document.querySelector('#rbResults .rb-result'));
  b.tap(b.$('rbNext'));
  b.type('row'); b.tap(b.w.document.querySelector('#rbResults .rb-result'));
  b.tap(b.$('rbBack')); // to the week
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Your week');
  b.tap(b.$('rbBack')); // closes
  await b.settle();
  assert.strictEqual(b.$('routineBuilder').hidden, true);
  assert.deepStrictEqual([...b.store.keys()], [], 'nothing written');
  assert.strictEqual(b.w.eval('activeProgram'), 'strength');
});

// 2026-12-14 (v3.814, UX-116): "Build a new routine" opens the week, and a routine's row opens its week (re-pinned from the summary).
test('criterion 7 (Settings): the old form is gone; "Build a new routine" opens the week; a routine\'s row opens its week with its days', async (assert)=>{
  assert.strictEqual((html.match(/id="customProgCreate"/g) || []).length, 0);
  assert.strictEqual((html.match(/id="customProgName"|id="customProgDays"/g) || []).length, 0);
  const b = boot();
  const build = b.$('buildRoutineBtn');
  assert.ok(build && /Build a new routine/.test(build.textContent));
  b.tap(build);
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Your week');
  // Name Mon and Wed (Fri stays an empty Day 3), then open it from its row.
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]'));
  b.tap(b.w.document.querySelector('.rb-chip[data-sub="Upper"]'));
  b.type('ben'); b.tap(b.w.document.querySelector('#rbResults .rb-result'));
  b.tap(b.$('rbNext'));
  b.tap(b.w.document.querySelector('.rb-chip[data-sub="Lower"]'));
  b.type('bac'); b.tap(b.w.document.querySelector('#rbResults .rb-result'));
  b.tap(b.$('rbFinish')); b.tap(b.$('rbStart'));
  await b.settle();
  assert.ok(b.w.calls.includes('closeSettings') && b.w.calls.includes('showView:today'), b.w.calls.join(' '));
  const row = b.w.document.querySelector('#customProgList .rb-routine-row[data-prog-key]');
  assert.match(row.textContent, /My routine\s*3 days · in use/);
  b.tap(row);
  await b.settle();
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Your week', 'its week');
  assert.strictEqual(b.$('rbName').value, 'My routine');
  assert.deepStrictEqual([...b.w.document.querySelectorAll('.rb-wk-open .rb-wk-title')].map(e => e.textContent), ['Upper', 'Lower', 'Day 3']);
  assert.match(b.w.document.querySelector('.rb-wk-open[data-day="0"] .rb-wk-meta').textContent, /^1 exercise · 3 sets/);
  assert.ok(b.$('rbDelete'), 'Delete is in the edit view');
});

// 2026-12-14 (v3.814, UX-116): the week's total replaces the summary line (re-pinned).
test('criterion 8 (the week\'s line): 4 workouts of 6 exercises at 3 sets read "4 workouts · 4 training days · 72 sets a week"', (assert)=>{
  const b = boot();
  const days = JSON.stringify(Array.from({length: 4}, (_, i) => ({sub: '', exercises: Array.from({length: 6}, (_, k) => ({name: 'X' + i + k, sets: '3×10'}))})));
  assert.strictEqual(b.w.eval(`routineWeekLine({mode: 'order', week: [], days: ${days}})`), '4 workouts · 4 training days · 72 sets a week');
  assert.strictEqual(b.w.eval(`routineWeekLine({mode: 'weekdays', week: [0, null, 0, null, null, null, null], days: [{sub:'', exercises:[{name:'A', sets:'1×5'}]}]})`), '1 workout · 2 training days · 2 sets a week');
});

test('editing: change a day\'s sets (BL-91\'s rule), remove a lift, rename, Save; Delete removes the routine and its lists', async (assert)=>{
  const b = boot();
  b.w.eval("openRoutineBuilder('settings')");
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]')); // 2026-12-14 (v3.814, UX-116): from the week
  for(const q of ['ben', 'ove']){ b.type(q); b.tap(b.w.document.querySelector('#rbResults .rb-result')); }
  const sets = b.w.document.querySelector('#rbList .rb-sets');
  sets.value = 'lots'; sets.dispatchEvent(new b.w.Event('change', {bubbles: true}));
  assert.strictEqual(sets.value, '3×8-12', 'an invalid entry goes back');
  sets.value = '5x5'; sets.dispatchEvent(new b.w.Event('change', {bubbles: true}));
  assert.strictEqual(sets.value, '5×5');
  b.tap(b.w.document.querySelectorAll('#rbList .rb-up')[0]);
  assert.deepStrictEqual([...b.w.document.querySelectorAll('#rbList .rb-row-name')].map(e => e.textContent), ['Overhead Press', 'Bench Press'], '↑ reorders');
  b.tap(b.$('rbFinish')); b.tap(b.$('rbStart'));
  await b.settle();
  const key = b.w.eval('activeProgram');
  assert.deepStrictEqual(JSON.parse(b.store.get(`custom-ex:${key}:d1`)).map(e => e.name + ' ' + e.sets), ['Overhead Press 3×8-12', 'Bench Press 5×5']);
  // Edit: rename and remove Bench, Save.
  b.w.eval(`openRoutineBuilder('settings', ${JSON.stringify(key)})`); await b.settle();
  b.$('rbName').value = 'Press day'; b.$('rbName').dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]')); // 2026-12-14 (v3.814, UX-116): the week's row, not the summary's Edit
  b.tap(b.w.document.querySelectorAll('#rbList .rb-remove')[1]);
  b.tap(b.$('rbBack')); // back to the week
  assert.strictEqual(b.$('rbStart').textContent, 'Save changes'); // v3.821 (UX-120): Cancel and Save changes
  b.tap(b.$('rbStart'));
  await b.settle();
  const map = JSON.parse(b.store.get('custom-programs'));
  assert.deepStrictEqual(Object.keys(map), [key], 'the same routine, not a new one');
  assert.strictEqual(map[key].label, 'Press day');
  assert.strictEqual(map[key].blocks, false, 'its switch is kept');
  assert.deepStrictEqual(JSON.parse(b.store.get(`custom-ex:${key}:d1`)).map(e => e.name), ['Overhead Press']);
  // Delete, from the edit view.
  b.w.eval(`openRoutineBuilder('settings', ${JSON.stringify(key)})`); await b.settle();
  b.tap(b.$('rbDelete'));
  await b.settle();
  assert.deepStrictEqual(JSON.parse(b.store.get('custom-programs')), {});
  assert.ok(![...b.store.keys()].some(k => k.startsWith('custom-ex:')), 'its lists go too');
  assert.strictEqual(b.w.eval('activeProgram'), 'strength');
});

test('a result row shows its category and default sets; a lift already on the day is not offered again', (assert)=>{
  const b = boot();
  b.w.eval("openRoutineBuilder('settings')");
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]')); // 2026-12-14 (v3.814, UX-116): from the week
  b.type('lat');
  const rows = [...b.w.document.querySelectorAll('#rbResults .rb-result')];
  const lr = rows.find(r => r.dataset.name === 'Lateral Raise');
  assert.ok(lr, rows.map(r => r.dataset.name).join(', '));
  assert.strictEqual(lr.querySelector('.rb-result-meta').textContent, 'Shoulders · 3×12-15');
  assert.strictEqual(lr.querySelector('.rb-result-name b').textContent, 'Lat', 'the matched word start in bold');
  b.tap(lr);
  b.type('lat');
  assert.ok(![...b.w.document.querySelectorAll('#rbResults .rb-result')].some(r => r.dataset.name === 'Lateral Raise'));
  b.type('l');
  assert.strictEqual(b.$('rbResults').children.length, 0, 'one letter shows nothing (EXERCISE_SUGGEST_MIN_CHARS)');
});

test('sabotage anchors: a result that opens its sets instead of adding pushes the count past 40; no enterProgram, no tabs', async (assert)=>{
  // (1) Each pick costs a second tap (open the sets, then confirm): 1 + 1 + 4 × (1 + 12 + 1) + 1 = 59 (v3.814: + Monday's row).
  const b = boot(src => src.replace("if(t.classList.contains('rb-result') || t.classList.contains('rb-own')) return routineAddExercise(t.dataset.name);",
    "if(t.classList.contains('rb-result') || t.classList.contains('rb-own')){ if(!t.dataset.armed){ t.dataset.armed = '1'; return; } return routineAddExercise(t.dataset.name); }"));
  b.w.eval('showQuickStart()');
  b.tap(b.$('quickStartOwn'));
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]'));
  for(let d = 0; d < PLAN.length; d++){
    b.tap(b.w.document.querySelector(`.rb-chip[data-sub="${PLAN[d].chip}"]`));
    for(const q of PLAN[d].q){ b.type(q); const first = b.w.document.querySelector('#rbResults .rb-result'); b.tap(first); b.tap(first); }
    b.tap(b.$(d < PLAN.length - 1 ? 'rbNext' : 'rbFinish'));
  }
  b.tap(b.$('rbStart'));
  assert.ok(b.taps() > 40, 'the sabotaged path costs ' + b.taps());
  // (2) Without enterProgram the rail keeps the old program's 7 days.
  // v3.820 (UX-118): the line also keeps a clinical program on (keepActive).
  const enterLine = "if((isNew && !d.keepActive) || res.key === activeProgram) await enterProgram(res.key, !isNew && d.mode === 'order' ? activeDay : null);"; // v3.821 (UX-120): an edit in order keeps Today's day; v4.007 (BL-253): isNew
  assert.strictEqual(html.split(enterLine).length - 1, 1, 'anchor: one patch site');
  const c = boot(src => src.replace(enterLine, ''));
  c.w.eval("openRoutineBuilder('settings')");
  await build4x6(c);
  c.tap(c.$('rbStart'));
  await c.settle();
  c.w.eval('renderTabs()');
  assert.notStrictEqual(c.w.document.querySelectorAll('#tabs .tab').length, 5);
});

// ---- v3.818 (UX-117): the day editor's rows -----------------------------------
// A collapsed row reads its stored values; tapping it opens Sets × reps, Rest,
// RPE and a note (BL-139's fields), Move up, Group with next and Remove. Two
// rows grouped are a superset (superTag on the first), three a circuit (BL-101's
// group on the first). Sabotage: store the circuit on the wrong row, and the real
// exerciseGroups finds no group (criterion 2).
const { runSandbox } = require('./testHelpers.js');
function realGroups(list){
  const [r] = runSandbox([extractConst(html, 'ROUND_GROUP_KINDS'), extractFunction(html, 'parseSetCount'), extractFunction(html, 'exerciseGroups')],
    `__capture.push(JSON.parse(JSON.stringify(exerciseGroups(${JSON.stringify(list)}))));`);
  return r;
}
async function dayOfFive(b){
  b.w.eval("openRoutineBuilder('settings')");
  b.tap(b.w.document.querySelector('.rb-wk-open[data-day="0"]'));
  for(const q of ['ben', 'ove', 'lat', 'tri', 'fac']){ b.type(q); b.tap(b.w.document.querySelector('#rbResults .rb-result')); }
}
const field = (b, cls, k, v) => { const el = b.w.document.querySelector(`#rbList .${cls}[data-k="${k}"]`); el.value = v; el.dispatchEvent(new b.w.Event('change', {bubbles: true})); return el; };

test('UX-117 criteria 1 and 4: open a row, set rest 3:00, RPE 8 and a note; the collapsed line reads them; Start saves BL-139\'s fields', async (assert)=>{
  const b = boot();
  await dayOfFive(b);
  const head = b.w.document.querySelector('#rbList .rb-row-head[data-k="0"]');
  assert.strictEqual(head.getAttribute('aria-expanded'), 'false');
  b.tap(head);
  assert.strictEqual(b.w.document.querySelector('#rbList .rb-row-head[data-k="0"]').getAttribute('aria-expanded'), 'true');
  assert.ok(b.w.document.querySelector('#rbRowMore0').classList.contains('open'), 'the expand-wrap opens');
  field(b, 'rb-rest', 0, '3:00');
  field(b, 'rb-rpe', 0, '8');
  field(b, 'rb-note', 0, 'Pause on chest');
  assert.strictEqual(field(b, 'rb-rest', 1, 'lots').getAttribute('aria-invalid'), 'true', 'an unreadable rest goes back');
  b.w.eval('renderRoutineList()');
  assert.strictEqual(b.w.document.querySelector('#rbList .rb-row-head[data-k="0"] .rb-row-meta').textContent, 'Library · 3×8-12 · rest 3:00 · RPE 8', 'criterion 4 (words, no ✓: the glyph rule)');
  assert.strictEqual(b.w.document.querySelector('#rbList .rb-row-head[data-k="1"] .rb-row-meta').textContent, 'Library · 3×8-12', 'no stored rest or RPE: none shown');
  b.tap(b.$('rbFinish')); b.tap(b.$('rbStart'));
  await b.settle();
  const key = b.w.eval('activeProgram');
  const list = JSON.parse(b.store.get(`custom-ex:${key}:d1`));
  assert.strictEqual(list[0].rest, 180);
  assert.deepStrictEqual(list[0].effort, {kind: 'rpe', min: 8, max: 8});
  assert.strictEqual(list[0].note, 'Pause on chest');
  assert.ok(!('rest' in list[1]) && !('effort' in list[1]), 'nothing stored on an untouched row');
});

test('UX-117 criteria 2 and 3: rows 3+4 make a superset (superTag on 3); row 5 after them makes a circuit of 3 the real exerciseGroups returns; Ungroup clears both', async (assert)=>{
  const b = boot();
  await dayOfFive(b);
  b.tap(b.w.document.querySelector('#rbList .rb-group[data-k="2"]'));
  const list = () => b.json('routineDraft.days[0].exercises');
  assert.strictEqual(list()[2].superTag, 'Superset with next');
  assert.ok(!list()[3].superTag && !list()[2].group);
  assert.match(b.w.document.querySelector('.rb-groupbox .rb-group-head').textContent, /^Superset/); // its rest chip reads getDefaultRestSeconds, not loaded here
  b.tap(b.w.document.querySelector('#rbList .rb-group[data-k="3"]'));
  assert.deepStrictEqual(list()[2].group, {kind: 'circuit', size: 3, roundRest: 60});
  assert.ok(!list()[2].superTag, 'the pair\'s tag gives way to the circuit');
  assert.match(b.w.document.querySelector('.rb-groupbox .rb-group-head').textContent, /Circuit · 3 lifts\s*Rest 1:00 per round/);
  const g = realGroups(list());
  assert.deepStrictEqual(g.map(x => [x.start, x.size, x.kind]), [[2, 3, 'circuit']], 'the real exerciseGroups returns it');
  b.tap(b.w.document.querySelector('.rb-ungroup[data-start="2"]'));
  assert.ok(list().every(e => !e.superTag && !e.group), 'Ungroup removes both fields');
  assert.strictEqual(b.w.document.querySelectorAll('.rb-groupbox').length, 0);
  // Sabotage anchor: the circuit stored on its second row instead finds no group.
  const wrong = list(); wrong[3].group = {kind: 'circuit', size: 3, roundRest: 60};
  assert.deepStrictEqual(realGroups(wrong).filter(x => x.start === 2), [], 'anchor: on the wrong row, exerciseGroups has no group at row 3');
});

test('UX-117: removing a grouped row shrinks its group; moving a row up undoes the groups it touches', async (assert)=>{
  const b = boot();
  await dayOfFive(b);
  b.tap(b.w.document.querySelector('#rbList .rb-group[data-k="1"]'));
  b.tap(b.w.document.querySelector('#rbList .rb-group[data-k="2"]')); // circuit 1-3
  b.tap(b.w.document.querySelectorAll('#rbList .rb-remove')[2]);       // remove row 2
  const list = () => b.json('routineDraft.days[0].exercises');
  assert.strictEqual(list()[1].superTag, 'Superset with next', 'a circuit of 2 is a superset');
  assert.ok(!list()[1].group);
  b.tap(b.w.document.querySelector('#rbList .rb-up[data-k="1"]'));
  assert.ok(list().every(e => !e.superTag && !e.group), 'moving undoes the pair');
});

test('UX-117 review: "Group with next" only on a group\'s last row; a circuit tag past the list\'s end renders; a flow group keeps its own settings', async (assert)=>{
  const b = boot();
  await dayOfFive(b);
  b.tap(b.w.document.querySelector('#rbList .rb-group[data-k="0"]'));
  assert.ok(!b.w.document.querySelector('#rbList .rb-group[data-k="0"]'), 'not on the pair\'s first row');
  assert.ok(b.w.document.querySelector('#rbList .rb-group[data-k="1"]'), 'on its last row');
  b.w.eval('routineGroupWithNext(routineDraft.days[0].exercises, 0); renderRoutineList()');
  assert.strictEqual(b.json('routineDraft.days[0].exercises')[0].superTag, 'Superset with next', 'calling it on the first row changes nothing');
  // A stored circuit of 3 on the last two rows (its tail deleted elsewhere) still renders.
  b.w.eval('routineDraft.days[0].exercises.forEach(e => { delete e.superTag; delete e.group; }); routineDraft.days[0].exercises[3].group = {kind: "circuit", size: 3, roundRest: 60}; renderRoutineList()');
  assert.strictEqual(b.w.document.querySelectorAll('#rbList .rb-row').length, 5, 'every row still renders');
  // A flow group's own settings survive an unrelated edit.
  b.w.eval('const l = routineDraft.days[0].exercises; l.forEach(e => { delete e.superTag; delete e.group; }); l[0].group = {kind: "flow", size: 2, roundRest: 90, itemRest: 15}; renderRoutineList()');
  b.tap(b.w.document.querySelector('#rbList .rb-up[data-k="4"]'));
  assert.deepStrictEqual(b.json('routineDraft.days[0].exercises')[0].group, {kind: 'flow', size: 2, roundRest: 90, itemRest: 15});
  assert.match(b.w.document.querySelector('.rb-group-kind').textContent, /^Flow · 2 lifts/);
});

test('UX-117 review: an RIR target reads and edits as RIR; rest is spoken in words; the keypads can type ":" and "-"', async (assert)=>{
  const b = boot();
  assert.deepStrictEqual(b.json('routineParseRpe("1-2 RIR")'), {kind: 'rir', min: 1, max: 2});
  assert.deepStrictEqual(b.json('routineParseRpe("7-8")'), {kind: 'rpe', min: 7, max: 8});
  assert.strictEqual(b.w.eval('routineParseRpe("12")'), undefined);
  assert.strictEqual(b.w.eval('routineRowLine({name: "Bench Press", sets: "3×5", effort: {kind: "rir", min: 2, max: 2}})'), 'Library · 3×5 · 2 RIR');
  assert.deepStrictEqual([60, 45, 90, 180].map(x => b.w.eval(`routineSpokenRest(${x})`)), ['1 minute', '45 seconds', '1 minute 30 seconds', '3 minutes']);
  await dayOfFive(b);
  for(const cls of ['rb-rest', 'rb-rpe']) assert.strictEqual(b.w.document.querySelector(`#rbList .${cls}`).getAttribute('inputmode'), 'text', cls);
});

test('UX-117: every row control is at least 44 px (CSS)', (assert)=>{
  const css = html.slice(html.indexOf('/* v3.818 (UX-117)'), html.indexOf('.rb-group-head .rb-ungroup'));
  for(const sel of ['.rb-row-head{', '.rb-field input{', '.rb-act{']){
    const rule = css.slice(css.indexOf(sel), css.indexOf('}', css.indexOf(sel)));
    assert.ok(/min-height:(\d+)px/.test(rule) && Number(/min-height:(\d+)px/.exec(rule)[1]) >= 44, sel + rule);
  }
});

// v4.007 (BL-253): a retry after one day's exercises couldn't be saved leaves one routine with all its days.
const withSaveFailed = SRC => SRC + `\n${extractConst(html, 'CUSTOM_EX_SAVE_FAILED')} window.CUSTOM_EX_SAVE_FAILED = CUSTOM_EX_SAVE_FAILED;`;
async function failThenRetry(patch, {mapFails = false, probe = null} = {}){
  const b = boot(SRC => withSaveFailed(patch ? patch(SRC) : SRC));
  // Storage full for day 3's list on the first Start: the write only reaches memory.
  const set = b.w.storage.set; b.w.__full = true;
  b.w.storage.set = async (k, v) => {
    if(b.w.__full && /^custom-ex:.*:d3$/.test(k)) return {key: k, value: v, degraded: true};
    if(b.w.__full && mapFails && k === 'custom-programs') throw new Error('QuotaExceededError'); // writeCustomPrograms swallows it
    return set.call(b.w.storage, k, v);
  };
  b.w.eval('showQuickStart()');
  b.tap(b.$('quickStartOwn'));
  await build4x6(b);
  b.tap(b.$('rbStart'));
  await b.settle();
  const first = {error: b.$('rbError').textContent, keys: Object.keys(JSON.parse(b.store.get('custom-programs') || '{}')), open: !b.$('routineBuilder').hidden};
  const redraw = probe ? probe(b) : null;
  b.w.__full = false; // space freed
  b.tap(b.$('rbStart'));
  await b.settle();
  return {b, first, redraw, map: JSON.parse(b.store.get('custom-programs'))};
}

test('BL-253: one day\'s save fails, storage is freed, and the retry leaves one routine with all its days, entered as a new routine', async (assert)=>{
  const {b, first, map} = await failThenRetry();
  assert.strictEqual(first.error, b.w.eval('CUSTOM_EX_SAVE_FAILED'), 'anchor: the first Start says the exercises couldn\'t be saved');
  assert.strictEqual(first.keys.length, 1, 'anchor: the first try made the routine');
  const keys = Object.keys(map);
  assert.strictEqual(keys.length, 1, 'one routine, not two');
  const key = keys[0];
  assert.strictEqual(key, first.keys[0], 'the same routine');
  assert.strictEqual(map[key].label, 'My routine', 'its name, not a second default name');
  assert.deepStrictEqual(Object.keys(map[key].days), ['d1', 'd2', 'd3', 'd4', 'd5'], 'the same days (no new ids)');
  assert.deepStrictEqual(map[key].schedule, {mode: 'weekdays', week: ['d1', null, 'd2', null, 'd3', 'd4', null]});
  for(let i = 1; i <= 4; i++) assert.strictEqual(JSON.parse(b.store.get(`custom-ex:${key}:d${i}`)).length, 6, 'd' + i + ' has its 6 lifts');
  assert.strictEqual(b.w.eval('activeProgram'), key, 'entered, as a new routine');
  assert.strictEqual(b.w.calls.filter(c => c === 'celebrate').length, 1, 'the "Routine ready" moment once');
  const err = b.$('rbError'); assert.ok(!err || err.textContent === '', 'no error left (the builder closed)');
});

test('BL-253 review: after the failed Start, the builder still reads as a new routine when it redraws (Start, no Delete, Bring it in kept)', async (assert)=>{
  const {redraw} = await failThenRetry(null, {probe: b => { b.w.eval('renderRoutineBuilder()');
    return {start: b.$('rbStart').textContent, del: !!b.$('rbDelete'), cancel: !!b.$('rbCancel'), eyebrow: b.w.document.querySelector('#routineBuilder .rb-eyebrow').textContent}; }});
  assert.deepStrictEqual(redraw, {start: 'Start', del: false, cancel: false, eyebrow: 'Your routine'});
});

test('BL-253 review: when the routine map write failed too, the retry creates the routine again (not "That routine is gone.")', async (assert)=>{
  const {b, first, map} = await failThenRetry(null, {mapFails: true});
  assert.strictEqual(first.keys.length, 0, 'anchor: the map never reached storage');
  const keys = Object.keys(map);
  assert.strictEqual(keys.length, 1, 'one routine');
  assert.strictEqual(map[keys[0]].label, 'My routine', 'its name (the stale install was dropped, so no "already exists")');
  for(let i = 1; i <= 4; i++) assert.strictEqual(JSON.parse(b.store.get(`custom-ex:${keys[0]}:d${i}`)).length, 6, 'd' + i);
  assert.strictEqual(b.w.eval('activeProgram'), keys[0]);
  assert.strictEqual(b.w.eval('Object.keys(programs).filter(isCustomProgramKey).length'), 1, 'no stale install left');
});

test('BL-253 sabotage: without recording the key, the retry makes a second routine or is stuck on "already exists"', async (assert)=>{
  const site = "if(!d.key && res.key && res.def && programs[res.key]){ d.key = res.key; d.createdOnFailedSave = true; adoptCustomDayIds(d.days, res.def); }";
  if(html.split(site).length !== 2) throw new Error('anchor: the record, once');
  const {b, map} = await failThenRetry(SRC => SRC.replace(site, ''));
  // Broken: the retry calls createCustomProgram again. Today the name check catches the half-made
  // routine ("already exists") and the person is stuck; with another name it adds a second routine.
  assert.ok(Object.keys(map).length === 2 || /already exists/.test(b.$('rbError').textContent), 'broken: ' + b.$('rbError').textContent + ' / ' + Object.keys(map).length);
  assert.notStrictEqual(b.w.eval('activeProgram'), Object.keys(map)[0], 'broken: never entered');
});

// test-tap-counts.js drives the same first-run path for its buildRoutine4x6 case.
module.exports = { boot, build4x6, PLAN };
if(require.main === module) run();
