'use strict';
// v3.699 (UX-59, owner 2026-11-24: A): History's month shows the rest of the
// current month as faint numerals (.calendar-cell.future, aria-hidden, not
// tappable), sharing the backdating picker's future-day rule; it drew empty
// cells, a blank block under today. Past months, the plate blocks, the
// navigation and jumpToHistoryDay are untouched.
//
// Real: renderHistoryHeatmapMonth (and CALENDAR_MONTH_NAMES) over a status
// map, frozen at 2026-11-02; every <style> block's CSSOM.
//
// Sabotage: put the empty cell back for future days and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-heatmap-future-days.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function grid(month){
  const { window } = runJsdom('<div id="historyHeatmapMonthLabel"></div><div id="historyHeatmapGrid"></div><button id="historyHeatmapNextMonth"></button>', `
    // 2026-12-01: the clock is frozen too, not only getTodayKey. The month view
    // reads new Date() for the next-month button, so on a real date past
    // November criterion 1's "can't go past this month" failed.
    (function(){ const RealDate = Date, FROZEN = new RealDate(2026, 10, 2, 12).getTime();
      window.Date = class extends RealDate { constructor(...a){ if(a.length) super(...a); else super(FROZEN); } static now(){ return FROZEN; } }; })();
    function getTodayKey(){ return '2026-11-02'; } window.__jumps = []; function jumpToHistoryDay(k){ window.__jumps.push(k); }
    var historyHeatmapViewYear = 2026, historyHeatmapViewMonth = ${month};
    var _historyHeatmapDayStatus = new Map([['2026-10-05','trained'],['2026-10-06','rest'],['2026-10-07','off'],['2026-11-01','trained'],['2026-11-02','rest']]);
    var _historyHeatmapDayInk = new Map([['2026-10-05','red'],['2026-11-01','blue']]);`,
    [extractConst(src, 'CALENDAR_MONTH_NAMES'), 'let historyShownDate = null;', extractFunction(src, 'markHistoryShownDate') /* v3.833 */, extractFunction(src, 'renderHistoryHeatmapMonth'), 'renderHistoryHeatmapMonth();']);
  return window;
}
// October 2026's grid at v3.698 (a past month), from that commit's renderHistoryHeatmapMonth.
const OCT_V3698 = "<div class=\"calendar-cell empty\"></div><div class=\"calendar-cell empty\"></div><div class=\"calendar-cell empty\"></div><div class=\"calendar-cell empty\"></div><div class=\"calendar-cell\" aria-hidden=\"true\">1</div><div class=\"calendar-cell\" aria-hidden=\"true\">2</div><div class=\"calendar-cell\" aria-hidden=\"true\">3</div><div class=\"calendar-cell\" aria-hidden=\"true\">4</div><button type=\"button\" class=\"calendar-cell plate-block p-red\" data-jump-date=\"2026-10-05\" aria-label=\"2026-10-05 — trained\">5</button><button type=\"button\" class=\"calendar-cell\" data-jump-date=\"2026-10-06\" aria-label=\"2026-10-06 — rest day\">6<span class=\"calendar-cell-dot mark-rest\"></span></button><button type=\"button\" class=\"calendar-cell\" data-jump-date=\"2026-10-07\" aria-label=\"2026-10-07 — no training logged\">7<span class=\"calendar-cell-dot mark-off\"></span></button><div class=\"calendar-cell\" aria-hidden=\"true\">8</div><div class=\"calendar-cell\" aria-hidden=\"true\">9</div><div class=\"calendar-cell\" aria-hidden=\"true\">10</div><div class=\"calendar-cell\" aria-hidden=\"true\">11</div><div class=\"calendar-cell\" aria-hidden=\"true\">12</div><div class=\"calendar-cell\" aria-hidden=\"true\">13</div><div class=\"calendar-cell\" aria-hidden=\"true\">14</div><div class=\"calendar-cell\" aria-hidden=\"true\">15</div><div class=\"calendar-cell\" aria-hidden=\"true\">16</div><div class=\"calendar-cell\" aria-hidden=\"true\">17</div><div class=\"calendar-cell\" aria-hidden=\"true\">18</div><div class=\"calendar-cell\" aria-hidden=\"true\">19</div><div class=\"calendar-cell\" aria-hidden=\"true\">20</div><div class=\"calendar-cell\" aria-hidden=\"true\">21</div><div class=\"calendar-cell\" aria-hidden=\"true\">22</div><div class=\"calendar-cell\" aria-hidden=\"true\">23</div><div class=\"calendar-cell\" aria-hidden=\"true\">24</div><div class=\"calendar-cell\" aria-hidden=\"true\">25</div><div class=\"calendar-cell\" aria-hidden=\"true\">26</div><div class=\"calendar-cell\" aria-hidden=\"true\">27</div><div class=\"calendar-cell\" aria-hidden=\"true\">28</div><div class=\"calendar-cell\" aria-hidden=\"true\">29</div><div class=\"calendar-cell\" aria-hidden=\"true\">30</div><div class=\"calendar-cell\" aria-hidden=\"true\">31</div>";

test('criterion 1: November at 2026-11-02: 30 day cells after the leading blanks; 2 interactive, 28 faint .future with aria-hidden', (assert)=>{
  const w = grid(10), cells = [...w.document.getElementById('historyHeatmapGrid').children];
  const lead = cells.filter(c => c.classList.contains('empty'));
  assert.strictEqual(lead.length, new Date(2026, 10, 1).getDay(), 'the leading blanks only (November 1 is a Sunday: none)');
  const days = cells.filter(c => !c.classList.contains('empty'));
  assert.strictEqual(days.length, 30);
  assert.strictEqual(days.filter(c => c.hasAttribute('data-jump-date')).length, 2);
  const future = days.filter(c => c.classList.contains('future'));
  assert.strictEqual(future.length, 28);
  assert.ok(future.every(c => c.getAttribute('aria-hidden') === 'true' && c.tagName === 'DIV'), 'not buttons, hidden from VoiceOver');
  assert.deepStrictEqual(future.slice(0, 2).map(c => c.textContent), ['3', '4'], 'the numerals');
  assert.ok(w.document.getElementById('historyHeatmapNextMonth').disabled, 'still can\'t go past this month');
});

test('criterion 2: October (a past month) is byte-identical to v3.698', (assert)=>{
  assert.strictEqual(grid(9).document.getElementById('historyHeatmapGrid').innerHTML, OCT_V3698);
});

test('criterion 3: the jump cells still jump', (assert)=>{
  const w = grid(10);
  w.document.querySelector('[data-jump-date="2026-11-01"]').click();
  assert.deepStrictEqual(Array.from(w.__jumps), ['2026-11-01']);
});

test('one future-day rule for the picker and the month: --text-3, faint, not tappable', (assert)=>{
  const rules = [...new JSDOM(`<style>${[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')}</style>`).window.document.styleSheets[0].cssRules].filter(r => r.selectorText);
  const both = rules.filter(r => ['.calendar-cell.future-disabled', '.calendar-cell.future'].every(s => r.selectorText.split(',').map(x => x.trim()).includes(s)));
  assert.strictEqual(both.length, 1);
  assert.strictEqual(both[0].style.getPropertyValue('color'), 'var(--text-3)');
  assert.strictEqual(both[0].style.getPropertyValue('opacity'), '0.55');
  assert.strictEqual(both[0].style.getPropertyValue('pointer-events'), 'none');
});

run();
