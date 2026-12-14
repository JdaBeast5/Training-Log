'use strict';
// v3.703 (BL-87): creating a program never crashes the day picker. The
// create handler goes in through enterProgram (the selector's own steps:
// save, loadDayOrder, loadWeekProgress, renderTabs, renderWorkout), so the
// rail is the new program's days; and renderTabs skips a day id the program
// doesn't have, so a stale order can't throw.
//
// Real: wireCustomProgramUI, enterProgram, createCustomProgram (with
// makeCustomProgram, validateCustomProgramName, read/write/installCustomPrograms
// and the key helpers), saveActiveProgram, loadDayOrder, loadWeekProgress and
// renderTabs, over a stubbed window.storage, with the real Settings markup
// (#customProg*) and the real #tabs. The first suite to drive
// wireCustomProgramUI. Stubbed: renderWorkout, renderProgramSelector,
// triggerCelebration and the rail's drawing helpers (icon, plates, glyphs).
//
// Sabotage: drop loadDayOrder from enterProgram and criterion 1 fails (the
// rail throws or keeps 7 tabs); drop renderTabs' guard and criterion 3 throws.
//
// 2026-12-07 (v3.745, UX-74): the empty-program form (#customProgCreate) is
// gone; creating goes through the routine builder's "Build a new routine" and
// Start (startRoutine), with the real builder functions and #routineBuilder.
// UX-101's "open the add form after Create" is retired with the form: the
// builder fills the days before Start.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-custom-program-create.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const box = html.match(/<div class="custom-program-box">[\s\S]*?<div id="customProgList"><\/div>\s*<\/div>/);
const tabsEl = html.match(/<div class="tabs" id="tabs"[^>]*><\/div>/);
if(!box || !tabsEl) throw new Error('real markup not found');

const builder = html.match(/<div class="routine-builder" id="routineBuilder"[\s\S]*?<div class="rb-foot" id="rbFoot"><\/div>\s*<\/div>\s*<\/div>/);
if(!builder) throw new Error('#routineBuilder markup not found');
const SRC = [
  ...['CUSTOM_PROGRAM_MAX', 'CUSTOM_PROGRAM_MAX_DAYS', 'CUSTOM_PROGRAM_KEY', 'CUSTOM_PROGRAM_PREFIX', 'CUSTOM_PLATES',
    'RB_CHEVRON', 'RB_DAY_NAMES', 'ICONS',
    // 2026-12-14 (v3.814, UX-116): the week view's constants.
    'RB_WEEKDAYS', 'RB_NEW_WEEK', 'RB_MOON', 'plural', 'RB_SUPERSET_TAG'].map(n => extractConst(html, n)),
  ...['isCustomProgramKey', 'newCustomProgramKey', 'makeCustomProgram', 'validateCustomProgramName', 'readCustomPrograms',
    'writeCustomPrograms', 'installCustomPrograms', 'createCustomProgram', 'saveActiveProgram', 'loadDayOrder',
    'loadWeekProgress', 'renderTabs', 'enterProgram', 'wireCustomProgramUI', 'renderCustomProgramList', 'escapeHtml', 'icon',
    'routineSetsCount', 'routineDefaultName', 'routinePlate', 'openRoutineBuilder', 'closeRoutineBuilder',
    'renderRoutineBuilder', 'renderRoutineDay', 'renderRoutineList', 'renderRoutineResults', 'routineReadDayName',
    // 2026-12-14 (v3.814, UX-116): the week replaces the summary.
    'routineDayName', 'routineDaySets', 'routineDayMeta', 'routineWeekLine', 'routinePruneWeek', 'routineDot', 'routineCanAddDay', 'routineAddDay',
    'renderRoutineWeek', 'routineCopyName', 'renderRoutineSheet', 'openRoutineSheet', 'closeRoutineSheet', 'routinePut', 'routineRemoveDay', 'routinePlaceUnscheduled', 'routineOrphaned',
  // 2026-12-14 (v3.818, UX-117): the day editor's rows and groups.
  'routineFmtRest', 'routineSpokenRest', 'routineParseRest', 'routineParseRpe', 'routineEffortText', 'routineSpans', 'routineApplySpans', 'routineSpanOf', 'routineGroupWithNext', 'routineUngroup', 'routineRemoveRow', 'routineMoveUp', 'routineRowLine', 'routineRowHtml',
    'cleanRoutineSchedule', 'customRestDay',
    'startRoutine', 'wireRoutineBuilder'].map(n => extractFunction(html, n)),
].join('\n');

function boot(){
  // 2026-12-06 (v3.734, UX-101): with the real add form, which Create opens on Today.
  const dom = new JSDOM(`<!DOCTYPE html><body><div class="settings-modal active" id="settingsOverlay"><button id="settingsClose"></button>${box[0]}</div>${tabsEl[0]}${builder[0]}</body>`, { runScripts: 'outside-only' });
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
    var activeProgram = 'strength';
    var dayDefs = programs.strength.days;
    var dayOrder = Object.keys(dayDefs);
    var activeDay = 'd5';
    var reorderMode = false;
    var weekProgress = { d5: true, d6: true };
    var exerciseLocationIndex = null, routineDraft = null, routineScreen = null, routineSheet = null, routineOpenRow = null, APP_NAME = 'Platestep';
    const EXERCISE_SUGGEST_MIN_CHARS = 2;
    async function saveCustomExercises(){} async function getCustomExercises(){ return []; } function closeQuickStart(){} async function saveDaysPerWeekPref(){}
    function getTodayKey(){ return '2026-11-30'; }
    function icon(){ return ''; }
    function getDayPlateClass(){ return 'plate-blue'; }
    function dayGlyphSvg(){ return ''; }
    function saveActiveDay(){}
    function moveDay(){}
    function renderWorkout(){ calls.push('renderWorkout'); }
    async function renderProgramSelector(){ calls.push('renderProgramSelector'); }
    function triggerCelebration(){ calls.push('celebrate'); }
    function showView(v){ calls.push('showView:' + v); }
    document.getElementById('settingsClose').addEventListener('click', ()=>{ calls.push('closeSettings'); document.getElementById('settingsOverlay').classList.remove('active'); });
    HTMLElement.prototype.scrollIntoView = function(){};
    ${SRC}
    wireCustomProgramUI(); wireRoutineBuilder(); renderCustomProgramList();
  `);
  return { w, store };
}
const settle = async w => { for(let i = 0; i < 20; i++) await new Promise(r => w.setTimeout(r, 0)); };
// "Build a new routine", n days (Next day between them), Finish, the name, Start.
// 2026-12-14 (v3.814, UX-116): the builder opens on the week (Mon, Wed, Fri); "In
// order" makes the days plain Day 1..N, and row 1 opens Day 1. n >= 3 here
// except the failed-name case, which only checks the error.
async function build(w, name, n){
  const $ = id => w.document.getElementById(id);
  $('buildRoutineBtn').click();
  await settle(w);
  w.document.querySelector('.rb-mode-btn[data-mode="order"]').click();
  w.document.querySelector('.rb-wk-open[data-day="0"]').click();
  for(let i = 1; i < n; i++) $('rbNext').click();
  $('rbFinish').click();
  $('rbName').value = name;
  $('rbStart').click();
  await settle(w);
}

test('criterion 1 (the owner\'s case): from a 7-day program, creating a 4-day one gives a 4-day rail on Day 1', async (assert)=>{
  const { w, store } = boot();
  assert.strictEqual(w.eval('renderTabs(); document.querySelectorAll("#tabs .tab").length'), 7, 'anchor: the old program\'s 7-day rail');
  store.set('week-progress:strength', JSON.stringify({ d5: true }));
  await build(w, 'My split', 4);
  assert.strictEqual(w.document.getElementById('routineBuilder').hidden, true, 'created without an error (the builder closed)');
  assert.ok(w.eval('activeProgram') !== 'strength' && w.eval('programs[activeProgram].custom'), 'the new program is active');
  assert.deepStrictEqual(JSON.parse(w.eval('JSON.stringify(dayOrder)')), ['d1', 'd2', 'd3', 'd4']);
  assert.doesNotThrow(() => w.eval('renderTabs()'));
  const tabs = [...w.document.querySelectorAll('#tabs .tab')];
  assert.strictEqual(tabs.length, 4);
  assert.strictEqual(w.document.querySelector('#tabs .tab.active').dataset.dayId, 'd1');
  assert.strictEqual(store.get('active-program'), w.eval('activeProgram'), 'saved as the active program');
  assert.ok(w.calls.includes('renderWorkout') && w.calls.includes('renderProgramSelector') && w.calls.includes('celebrate'), w.calls.join(' '));
});

test('criterion 2: the new program starts with a fresh week, none of the old program\'s ticks', async (assert)=>{
  const { w } = boot();
  await build(w, 'Fresh week', 3);
  assert.deepStrictEqual(JSON.parse(w.eval('JSON.stringify(weekProgress)')), {}, 'no d5/d6 from Strength & Size');
  assert.strictEqual(w.document.querySelectorAll('#tabs .day-done-badge').length, 0);
});

test('criterion 3 (the guard): a stale order naming a day the program lacks renders the days it has', (assert)=>{
  const { w } = boot();
  w.eval(`dayDefs = { d1: { label: 'Day 1', sub: 'Lower', plateNum: 1 } }; dayOrder = ['d1', 'd9']; activeDay = 'd1';`);
  assert.doesNotThrow(() => w.eval('renderTabs()'));
  assert.strictEqual(w.document.querySelectorAll('#tabs .tab').length, 1);
  assert.strictEqual(w.document.querySelector('#tabs .tab').dataset.dayId, 'd1');
});

test('a failed create (no name) changes nothing: same program, same rail', async (assert)=>{
  const { w } = boot();
  await build(w, '', 1);
  assert.ok(w.document.getElementById('rbError').textContent.length > 0, 'the error shows');
  assert.strictEqual(w.document.getElementById('routineBuilder').hidden, false, 'the builder stays open on it');
  assert.strictEqual(w.eval('activeProgram'), 'strength');
  assert.strictEqual(w.eval('dayOrder.length'), 7);
});

test('one way in: the create handler enters the program through enterProgram, once', (assert)=>{
  // 2026-12-07 (v3.745, UX-74): the handler is the builder's Start (startRoutine); Settings only opens the builder.
  const fn = extractFunction(html, 'startRoutine').replace(/\/\/.*$/gm, '');
  assert.strictEqual((fn.match(/\benterProgram\(/g) || []).length, 1);
  assert.doesNotMatch(fn, /activeProgram\s*=/, 'the handler no longer sets the program itself');
  assert.doesNotMatch(extractFunction(html, 'wireCustomProgramUI'), /enterProgram\(/);
  const ep = extractFunction(html, 'enterProgram').replace(/\/\/.*$/gm, '');
  for(const step of ['saveActiveProgram()', 'loadDayOrder()', 'loadWeekProgress()', 'renderTabs()', 'renderWorkout()']){
    assert.ok(ep.includes(step), `enterProgram runs ${step}`);
  }
});

// 2026-12-07 (v3.745, UX-74): was UX-101 criterion 3 (the add form opened after Create). The builder fills the days
// before Start, so Start closes Settings and shows Today, and the add form is not opened.
test('after Start (from Settings): Settings closes, then Today shows', async (assert)=>{
  const { w } = boot();
  await build(w, 'My Split', 4);
  assert.ok(w.calls.includes('closeSettings'), w.calls.join(' '));
  assert.ok(w.calls.includes('showView:today'), w.calls.join(' '));
  assert.ok(w.calls.indexOf('closeSettings') < w.calls.indexOf('showView:today'), 'Settings closes first');
});

run();
