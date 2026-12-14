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
  'RB_WEEKDAYS', 'RB_NEW_WEEK', 'RB_MOON', 'plural'];
const FNS = ['escapeHtml', 'exerciseCategoryLabel' /* v3.771 (UX-105): the result row's category */, 'icon', 'isCustomProgramKey', 'newCustomProgramKey', 'makeCustomProgram', 'validateCustomProgramName', 'readCustomPrograms',
  'writeCustomPrograms', 'installCustomPrograms', 'createCustomProgram', 'deleteCustomProgram', 'saveActiveProgram', 'loadDayOrder', 'loadWeekProgress',
  'renderTabs', 'enterProgram', 'saveDaysPerWeekPref', 'customExStorageKey', 'getCustomExercises', 'saveCustomExercises', 'exerciseNameIndex',
  'canonicalExerciseName', 'matchExerciseNames', 'defaultSetsFor', 'hasNumericSetPrefix', 'quickStartSteps', 'renderQuickStartStep', 'showQuickStart',
  'closeQuickStart', 'renderCustomProgramList', 'wireCustomProgramUI', 'routineSetsCount', 'routineDefaultName', 'routinePlate',
  // 2026-12-14 (v3.814, UX-116): the week replaces the summary (routineSummaryLine is gone); BL-138's schedule helpers save it.
  'routineDayName', 'routineDaySets', 'routineDayMeta', 'routineWeekLine', 'routinePruneWeek', 'routineDot', 'routineCanAddDay', 'routineAddDay',
  'renderRoutineWeek', 'routineCopyName', 'renderRoutineSheet', 'openRoutineSheet', 'closeRoutineSheet', 'routinePut', 'routineRemoveDay', 'routinePlaceUnscheduled', 'routineOrphaned',
  'cleanRoutineSchedule', 'customRestDay',
  'openRoutineBuilder', 'closeRoutineBuilder', 'renderRoutineBuilder', 'renderRoutineDay', 'renderRoutineList', 'routineMatchHtml', 'renderRoutineResults',
  'routineAddExercise', 'routineReadDayName', 'updateCustomProgram', 'startRoutine', 'wireRoutineBuilder'];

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
    var routineDraft = null, routineScreen = null, routineSheet = null, quickStartAnswers = null;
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
  assert.strictEqual(b.$('rbStart').textContent, 'Save');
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
  const c = boot(src => src.replace("if(!d.key || res.key === activeProgram) await enterProgram(res.key);", ''));
  c.w.eval("openRoutineBuilder('settings')");
  await build4x6(c);
  c.tap(c.$('rbStart'));
  await c.settle();
  c.w.eval('renderTabs()');
  assert.notStrictEqual(c.w.document.querySelectorAll('#tabs .tab').length, 5);
});

// test-tap-counts.js drives the same first-run path for its buildRoutine4x6 case.
module.exports = { boot, build4x6, PLAN };
if(require.main === module) run();
