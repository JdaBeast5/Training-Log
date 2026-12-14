'use strict';
// v3.825 (UX-121): the day rail and day sheet read your week. With a routine set
// to weekdays, each workout's tab is labelled with its weekdays ("Mon · Fri")
// and is done only when its latest weekday up to today was logged (this week's
// dated workout: records with something ticked); the sheet lists Mon to Sun,
// each day done from its own date, today marked. Order mode and built-in
// programs keep weekProgress (test-day-sheet.js and test-a11y-keyboard-focus.js
// pass unedited, criterion 2).
//
// Real: renderTabs, loadWeekProgress, loadScheduleWeekLogged, scheduleDayDone,
// renderDaySheetWeek, the date helpers, openDaySheet/closeDaySheet and the
// sheet's week wiring, over a Map-backed window.storage. Today is Friday
// 2026-12-11.
//
// Sabotage: mark a tab from weekProgress (the old shared badge) and criterion 1
// finds Friday's Push done.
const { readIndexSource, extractConst, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-routine-week-rail.js');
const src = readIndexSource();
function block(startText){
  const i = src.indexOf(startText);
  if(i === -1) throw new Error('not found: ' + startText);
  return src.slice(i, src.indexOf('\n});', i) + 4);
}
const KEY = 'custom:abc';
async function mount({mode = 'weekdays', records = {}, weekProgress = {}, program = KEY, patch = s => s} = {}){
  const store = Object.assign({[`week-progress:${KEY}`]: JSON.stringify(weekProgress)}, records);
  const { window } = runJsdom(extractElementById(src, 'upNextDayBtn') + extractElementById(src, 'daySheet') + '<div id="workoutCard"></div>', `
    var __store = new Map(Object.entries(${JSON.stringify(store)}));
    window.storage = {
      async get(k){ return __store.has(k) ? {key: k, value: __store.get(k)} : null; },
      async set(k, v){ __store.set(k, String(v)); }, async delete(k){ __store.delete(k); },
      async list(p){ return {keys: [...__store.keys()].filter(k => k.startsWith(p || ''))}; },
    };
    var programs = {
      '${KEY}': {label: 'PPL', schedule: ${JSON.stringify(mode === 'weekdays' ? {mode: 'weekdays', week: ['d1', 'd2', null, 'd3', 'd1', null, null]} : {mode: 'order'})},
        days: {d1: {label: 'Day 1', sub: 'Push'}, d2: {label: 'Day 2', sub: 'Pull'}, d3: {label: 'Day 3', sub: 'Legs'}, d4: {label: 'Day 4', sub: 'Rest', rest: true}}},
      strength: {label: 'Strength', days: {d1: {label: 'Day 1', sub: 'Upper'}, d2: {label: 'Day 2', sub: 'Lower'}}},
    };
    var activeProgram = '${program}', dayDefs = programs[activeProgram].days, dayOrder = Object.keys(dayDefs), activeDay = 'd1', reorderMode = false, weekProgress = {};
    window.__workouts = 0;
    function getTodayKey(){ return '2026-12-11'; }
    function renderWorkout(){ window.__workouts++; } function saveActiveDay(){} function saveDayOrder(){} function noteSchedulePick(){}
    function getDayPlateClass(){ return 'p-red'; } function dayGlyphSvg(){ return ''; } function icon(){ return '<svg></svg>'; }
    function closeExerciseSubModal(){} function closeCalendarModal(){} function closeBarcodeScanner(){} function closeExerciseHistory(){}
    function closeExerciseEditor(){} function closeGlobalSearch(){} function closeWhatsNew(){} function closeNavMoreOverlay(){}`,
    [extractConst(src, 'CUSTOM_PROGRAM_PREFIX'), ...['escapeHtml', 'isCustomProgramKey', 'parseDateKey', 'mondayOf', 'dateKeyMinusDays', 'isInCurrentCalendarWeek',
      'loadWeekProgress', 'scheduleWeekdays', 'scheduleTodayIndex', 'scheduleWeekdayDate', 'loadScheduleWeekLogged', 'scheduleDayDone', 'renderDaySheetWeek',
      'renderTabs', 'moveDay', 'openDaySheet', 'closeDaySheet', 'chooseDayFromSheet'].map(f => patch(extractFunction(src, f))),
     block("document.getElementById('daySheetWeek').addEventListener('click',"),
     'window.__ready = loadWeekProgress().then(() => renderTabs());']);
  await window.__ready;
  return window;
}
const tab = (w, id) => w.document.querySelector(`#tabs .tab[data-day-id="${id}"]`);
const rows = w => [...w.document.querySelectorAll('#daySheetWeek .dsw-row')];

test('criterion 1: Push on Mon and Fri, only Monday logged: on Friday the Push tab has no .day-done-badge, and the sheet\'s Mon row is done', async (assert)=>{
  const w = await mount({records: {[`workout:2026-12-07:${KEY}:d1`]: '{"0":true,"1":true}', [`workout:2026-12-08:${KEY}:d2`]: '{"0":true}'}, weekProgress: {d1: true}});
  assert.strictEqual(tab(w, 'd1').querySelector('.day-done-badge'), null, 'Friday\'s Push is not done');
  assert.ok(tab(w, 'd2').querySelector('.day-done-badge'), 'Tuesday\'s Pull is');
  assert.strictEqual(tab(w, 'd1').querySelector('.plate-label').textContent, 'Mon · Fri');
  assert.strictEqual(tab(w, 'd3').querySelector('.plate-label').textContent, 'Thu');
  assert.strictEqual(tab(w, 'd4').querySelector('.plate-label').textContent, 'Rest', 'the schedule\'s rest day');
  w.document.getElementById('upNextDayBtn').click();
  const r = rows(w);
  assert.strictEqual(r.length, 7);
  assert.deepStrictEqual(r.map(x => x.querySelector('.dsw-wd').textContent + ' ' + x.querySelector('.dsw-what').textContent + ' ' + x.querySelector('.dsw-state').textContent),
    ['Mon Push Done', 'Tue Pull Done', 'Wed Rest ', 'Thu Legs ', 'Fri Push Today', 'Sat Rest ', 'Sun Rest ']);
  assert.ok(r[0].classList.contains('is-done') && !r[4].classList.contains('is-done'));
  assert.strictEqual(r[4].getAttribute('aria-current'), 'date');
  assert.match(r[0].querySelector('button').getAttribute('aria-label'), /^Monday, Push, done$/);
});

test('a weekday in the sheet opens its workout and closes the sheet; a logged Friday marks the tab', async (assert)=>{
  const w = await mount({records: {[`workout:2026-12-11:${KEY}:d1`]: '{"0":true}', [`workout:2026-12-04:${KEY}:d3`]: '{"0":true}'}});
  assert.ok(tab(w, 'd1').querySelector('.day-done-badge'), 'logged today');
  assert.strictEqual(tab(w, 'd3').querySelector('.day-done-badge'), null, 'last week\'s Legs is not this week\'s');
  w.document.getElementById('upNextDayBtn').click();
  rows(w)[3].querySelector('button').click();
  assert.strictEqual(w.eval('activeDay'), 'd3');
  assert.ok(!w.document.getElementById('daySheet').classList.contains('active'));
  // A tick taken back is no session.
  const v = await mount({records: {[`workout:2026-12-11:${KEY}:d1`]: '{"0":false,"1":false}'}});
  assert.strictEqual(tab(v, 'd1').querySelector('.day-done-badge'), null);
});

test('criterion 3: order mode and built-in programs keep weekProgress, with no week list', async (assert)=>{
  const o = await mount({mode: 'order', weekProgress: {d1: true}, records: {[`workout:2026-12-11:${KEY}:d2`]: '{"0":true}'}});
  assert.ok(tab(o, 'd1').querySelector('.day-done-badge'));
  assert.strictEqual(tab(o, 'd2').querySelector('.day-done-badge'), null);
  assert.strictEqual(tab(o, 'd1').querySelector('.plate-label').textContent, 'Day 1');
  assert.ok(o.document.getElementById('daySheetWeek').hidden);
  const b = await mount({program: 'strength'});
  assert.strictEqual(tab(b, 'd1').querySelector('.plate-label').textContent, 'Day 1');
  assert.ok(b.document.getElementById('daySheetWeek').hidden);
});

test('review: done off-schedule counts (Legs on Thu done Tue; Push done after its previous day)', async (assert)=>{
  const w = await mount({records: {[`workout:2026-12-08:${KEY}:d3`]: '{"0":true}'}});
  assert.ok(tab(w, 'd3').querySelector('.day-done-badge'), 'Legs (Thu) done on Tuesday');
  const v = await mount({records: {[`workout:2026-12-08:${KEY}:d1`]: '{"0":true}'}});
  assert.strictEqual(tab(v, 'd1').querySelector('.day-done-badge'), null, 'Tuesday made up Monday\'s Push; on Friday, Friday\'s is still to do');
  const f = await mount({records: {[`workout:2026-12-07:${KEY}:d1`]: '{"0":true}', [`workout:2026-12-10:${KEY}:d1`]: '{"0":true}'}});
  assert.ok(tab(f, 'd1').querySelector('.day-done-badge'), 'Monday done, then Thursday: Thursday counts for Friday');
});

test('sabotage: a tab marked from weekProgress (the old shared badge) fails criterion 1', async (assert)=>{
  const anchor = "const isDone = id => week ? scheduleDayDone(id, week) : !!weekProgress[id];";
  assert.strictEqual(src.split(anchor).length - 1, 1, 'anchor: one patch site');
  const w = await mount({records: {[`workout:2026-12-07:${KEY}:d1`]: '{"0":true}'}, weekProgress: {d1: true},
    patch: s => s.replace(anchor, 'const isDone = id => !!weekProgress[id];')});
  assert.ok(tab(w, 'd1').querySelector('.day-done-badge'), 'Friday\'s Push wrongly done');
});

run();
