'use strict';
// UX-88 (v3.798): unfolded History, the shown month's sessions as rows
// under the calendar (renderHistoryMonthSessions), 44 px cells and no hint
// on the left page. Real renderHistoryHeatmapMonth, renderHistoryMonthSessions,
// showHistoryDayPane, jumpToHistoryDay and buildHistoryDayCardHtml over the
// real #historyView markup.
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-history-open-month.js');

const ex = (name)=> ({name, dayLabel:'Strength · Day 1', volume:1000, deltaWeight:0, deltaReps:0, sets:[{weight:100, reps:5}]});
const DAY_MAP = {
  '2026-11-02': {weight:null, weightDelta:null, exercises:[ex('Squat'), ex('Bench Press'), ex('Row')]},
  '2026-11-01': {weight:180, weightDelta:0, exercises:[]},
  '2026-10-30': {weight:null, weightDelta:null, exercises:[ex('Deadlift'), ex('Press')]},
  '2026-10-28': {weight:null, weightDelta:null, exercises:[ex('Squat'), ex('Pull-up')]},
};

function historyWindow(open){
  const { window } = runJsdom(extractElementById(src, 'historyView'), `
    window.__open = ${open};
    function isOpenPosture(){ return window.__open; }
    var weightUnit = 'lb', distanceUnit = 'km';
    window.toDisplayWeight = v => v; window.trimUnitNum = v => String(v); window.fmtWeight = v => v + ' lb'; window.toDisplayDistance = v => v;
    function getTodayKey(){ return '2026-11-20'; }
    window.historyHeatmapViewYear = 2026; window.historyHeatmapViewMonth = 10;
    window._historyHeatmapDayStatus = new Map([['2026-11-02','trained'],['2026-10-30','trained'],['2026-10-28','trained']]);
    window._historyHeatmapDayInk = null;
    var _historyDayMap = ${JSON.stringify(DAY_MAP)};
    window.fillHistoryMonth = ()=>{};`,
    [extractConst(src, 'CALENDAR_MONTH_NAMES'),
     ...['escapeHtml', 'parseDateKey', 'formatDate', 'fmtDayLabel', 'deltaSpan', 'buildHistoryDayCardHtml',
         'showHistoryDayPane', 'jumpToHistoryDay', 'renderHistoryMonthSessions', 'renderHistoryHeatmapMonth', 'markHistoryShownDate', 'historyRangeToInclude', 'dateKeyMinusDays'].map(n => extractFunction(src, n)), 'let historyShownDate = null;' /* v3.833 */]);
  return window;
}
const rows = w => [...w.document.querySelectorAll('#historyMonthSessions .history-month-row')];

test('1. open: the shown month lists its sessions, one row each, weigh-in-only days left out', (assert)=>{
  const w = historyWindow(true);
  w.renderHistoryHeatmapMonth();
  const box = w.document.getElementById('historyMonthSessions');
  assert.ok(box, 'the container is in the real markup');
  assert.strictEqual(box.hidden, false);
  const r = rows(w);
  assert.deepStrictEqual(r.map(b => b.dataset.jumpDate), ['2026-11-02']);
  assert.strictEqual(r[0].tagName, 'BUTTON');
  assert.strictEqual(r[0].type, 'button');
  assert.ok(r[0].textContent.includes(w.fmtDayLabel('2026-11-02')), r[0].textContent);
  assert.ok(r[0].textContent.includes('3 exercises'), r[0].textContent);
  assert.ok(r[0].querySelector('.month-count'), 'the count in the .month-count style');
});

test('2. month navigation: October lists its rows newest first, no November row left', (assert)=>{
  const w = historyWindow(true);
  w.renderHistoryHeatmapMonth();
  w.historyHeatmapViewMonth = 9;
  w.renderHistoryHeatmapMonth();
  assert.deepStrictEqual(rows(w).map(b => b.dataset.jumpDate), ['2026-10-30', '2026-10-28']);
  assert.ok(rows(w)[0].textContent.includes('2 exercises'));
});

test('3. tap: a row opens its day on the right page and only that row is marked', (assert)=>{
  const w = historyWindow(true);
  w.historyHeatmapViewMonth = 9;
  w.renderHistoryHeatmapMonth();
  rows(w).find(b => b.dataset.jumpDate === '2026-10-28').click();
  const card = w.document.getElementById('historyDayCard');
  assert.strictEqual(card.hidden, false);
  assert.strictEqual(card.dataset.date, '2026-10-28');
  assert.deepStrictEqual(rows(w).filter(b => b.classList.contains('is-shown')).map(b => b.dataset.jumpDate), ['2026-10-28']);
  rows(w).find(b => b.dataset.jumpDate === '2026-10-30').click();
  assert.deepStrictEqual(rows(w).filter(b => b.classList.contains('is-shown')).map(b => b.dataset.jumpDate), ['2026-10-30']);
});

test('3b. "1 exercise" for one', (assert)=>{
  const w = historyWindow(true);
  w._historyDayMap['2026-11-05'] = {weight:null, exercises:[ex('Curl')]};
  w.renderHistoryMonthSessions();
  assert.ok(rows(w)[0].textContent.includes('1 exercise') && !rows(w)[0].textContent.includes('1 exercises'));
});

test('4. empty month: no row, one note naming the month', (assert)=>{
  const w = historyWindow(true);
  w.historyHeatmapViewMonth = 8;
  w.renderHistoryHeatmapMonth();
  assert.strictEqual(rows(w).length, 0);
  const notes = w.document.querySelectorAll('#historyMonthSessions .empty-note');
  assert.strictEqual(notes.length, 1);
  assert.strictEqual(notes[0].textContent, 'Nothing logged in September 2026.');
});

test('4c. review fix: a month the calendar shows trained (ticks, distance only) doesn\'t say "Nothing logged"', (assert)=>{
  const w = historyWindow(true);
  w._historyHeatmapDayStatus.set('2026-09-14', 'trained');
  w.historyHeatmapViewMonth = 8;
  w.renderHistoryHeatmapMonth();
  const notes = w.document.querySelectorAll('#historyMonthSessions .empty-note');
  assert.strictEqual(notes.length, 1);
  assert.strictEqual(notes[0].textContent, 'No sets with weight or reps in September 2026.');
});

test('4b. before the day map exists, the list stays hidden (no false "Nothing logged")', (assert)=>{
  const w = historyWindow(true);
  w._historyDayMap = null;
  w.renderHistoryMonthSessions();
  const box = w.document.getElementById('historyMonthSessions');
  assert.strictEqual(box.hidden, true);
  assert.strictEqual(box.children.length, 0);
});

test('5. folded: the container is hidden and empty, and a tap still scrolls the list', (assert)=>{
  const w = historyWindow(true);
  w.renderHistoryHeatmapMonth();
  assert.strictEqual(rows(w).length, 1);
  w.__open = false;
  w.renderHistoryMonthSessions();
  const box = w.document.getElementById('historyMonthSessions');
  assert.strictEqual(box.hidden, true);
  assert.strictEqual(box.children.length, 0);
  w.document.getElementById('historyList').innerHTML = '<details class="month-group" data-month="2026-11"></details>';
  let scrolled = false; w.Element.prototype.scrollIntoView = ()=>{ scrolled = true; };
  w.jumpToHistoryDay('2026-11-02');
  assert.strictEqual(scrolled, true);
  assert.strictEqual(w.document.getElementById('historyDayCard').hidden, true);
});

test('wiring: renderHistory calls it once the day map is set, before any early return, guarded; the posture change re-renders it', (assert)=>{
  const rh = extractFunction(src, 'renderHistory');
  const setAt = rh.indexOf('_historyDayMap = dayMap;');
  const callRe = /if\(typeof renderHistoryMonthSessions === 'function'\) renderHistoryMonthSessions\(\);/g;
  const calls = [...rh.matchAll(callRe)];
  assert.strictEqual(calls.length, 1);
  assert.ok(setAt > 0 && calls[0].index > setAt);
  // Review fix: before the range and the search can return early.
  assert.ok(calls[0].index < rh.indexOf('return;'), 'the day map is held and the list drawn before any early return');
  assert.strictEqual((rh.match(/_historyDayMap = dayMap;/g) || []).length, 1);
  assert.strictEqual([...extractFunction(src, 'renderHistoryHeatmapMonth').matchAll(callRe)].length, 1);
  const reg = src.slice(src.indexOf('arrangeSplitsForPosture(); // v3.794'), src.indexOf('}, 0);', src.indexOf('arrangeSplitsForPosture(); // v3.794')));
  assert.strictEqual((reg.match(/addEventListener\('change', renderHistoryMonthSessions\)/g) || []).length, 1);
  assert.strictEqual((reg.match(/addListener\(renderHistoryMonthSessions\)/g) || []).length, 1);
});

function styleRules(){
  const { window } = runJsdom('', '', []);
  const doc = window.document;
  const styleSrc = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
  const el = doc.createElement('style'); el.textContent = styleSrc; doc.head.appendChild(el);
  const top = [], open = [];
  for(const r of el.sheet.cssRules){
    if(r.type === 1) top.push(r);
    else if(r.type === 4 && /min-width:\s*760px/.test(r.media.mediaText) && r.media.mediaText.includes('horizontal-viewport-segments')){
      for(const ir of r.cssRules) if(ir.type === 1) open.push(ir);
    }
  }
  return {top, open};
}

test('6. CSSOM: 44 px cells and no hint on the left page, unfolded only', (assert)=>{
  const {top, open} = styleRules();
  const cell = open.find(r => r.selectorText === '#historyHeatmapGrid .calendar-cell');
  assert.ok(cell, 'the open-posture cell rule');
  assert.strictEqual(cell.style.getPropertyValue('height'), '44px');
  assert.strictEqual(cell.style.getPropertyValue('aspect-ratio'), 'auto');
  const round = open.find(r => r.selectorText === '#historyHeatmapGrid .calendar-cell:not(.plate-block)');
  assert.ok(round && round.style.getPropertyValue('border-radius') === '22px');
  const hint = open.find(r => r.selectorText === '#historyView > .split-primary .history-hint');
  assert.ok(hint && hint.style.getPropertyValue('display') === 'none');
  const row = open.find(r => r.selectorText === '.history-month-row');
  assert.ok(row && row.style.getPropertyValue('min-height') === '44px');
  const base = top.find(r => r.selectorText === '.calendar-cell');
  assert.match(base.style.getPropertyValue('aspect-ratio'), /^1( \/ 1)?$/);
  // v3.932 (UX-138): upright on the Duo the month's rows show too, under body.fold-across; the phone still has none.
  assert.ok(!top.some(r => /historyMonthSessions|history-month-(row|sessions)/.test(r.selectorText) && !/^body\.fold-across /.test(r.selectorText)), 'nothing outside the open block but the upright (fold-across) copies');
  assert.ok(top.some(r => r.selectorText === 'body.fold-across .history-month-row'), 'the upright row rule');
});

run();
