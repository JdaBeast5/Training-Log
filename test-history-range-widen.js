'use strict';
// v3.938 (UX-143): localStorage snapshots leave out 'diag:' keys, the device's diagnostics note (viewport seen), which the app writes on its own after launch and on resizes.
// v3.833 (owner bug, fix "Widen range"): History calendar taps on days outside the
// list's date range did nothing. #historyExportRange defaults to "Last 30 days";
// the calendar makes a [data-jump-date] button for every trained day, but
// jumpToHistoryDay only found month groups and day cards the range kept. At
// 2026-11-02 with the harness fixture: September days did nothing, Oct 1-2 landed
// on the October header only, Oct 5 onward worked.
//
// Fix: (1) a day older than the range's cutoff sets the range to the smallest
// option that includes it (90, then 365, then all), re-renders the list through
// renderHistory, then scrolls to that day's card; (2) the tapped calendar cell is
// marked (.is-shown) on a phone too, and the mark survives the re-render.
//
// Real app in Chromium (Playwright) at 390x844, the harness's fixture and frozen
// clock, History opened through showView, the calendar's own buttons clicked.
// Plus historyRangeToInclude's cases directly. Nothing is stored (the range is
// read from the select, never persisted): checked in criterion 1.
//
// Sabotage: drop the widen line, and criterion 1 fails (the Sept tap scrolls nowhere).
const fs = require('fs'), path = require('path'), http = require('http');
const { readIndexSource, extractFunction, extractElementById, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-history-range-widen.js');

const ROOT = __dirname;
const SRC = readIndexSource();
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const APP_VERSION = SRC.match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};
const WIDEN = '    try{ await renderHistory(); }';

function seed(){
  const s = {};
  for(const [k, v] of Object.entries(FIX)) s[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  s[NS + 'active-view'] = 'today';
  s[NS + 'weekly-recap-seen'] = '2026-11-02';
  s[NS + 'week-streak-last-celebrated'] = '8';
  return s;
}
let server = null, browser = null, origin = '', indexBody = SRC;
function serve(){
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    if(p === '/index.html'){ res.writeHead(200, {'content-type': TYPES['.html'], 'cache-control': 'no-store'}); res.end(indexBody); return; }
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => { origin = `http://127.0.0.1:${server.address().port}`; r(); }));
}
async function openHistory(){
  if(!browser){ await serve(); browser = await require('playwright').chromium.launch(); }
  const context = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, hasTouch: true, reducedMotion: 'reduce',
    timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => {
    try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
      sessionStorage.setItem('launch-played', '1'); }catch(e){}
  }, seed());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.evaluate(() => showView('history'));
  await page.waitForFunction(() => document.querySelector('#historyHeatmapGrid [data-jump-date]') && document.querySelector('#historyList details.month-group'), null, {timeout: 15000});
  return {page, context, errors};
}
// Click a trained day on the calendar (navigating back to its month), wait for the jump to land.
async function tap(page, dateKey){
  const monthsBack = await page.evaluate(d => { const [y, m] = d.split('-').map(Number); return (historyHeatmapViewYear - y) * 12 + historyHeatmapViewMonth - (m - 1); }, dateKey);
  for(let i = 0; i < monthsBack; i++) await page.click('#historyHeatmapPrevMonth');
  await page.click(`#historyHeatmapGrid [data-jump-date="${dateKey}"]`);
  await page.waitForTimeout(900);
  return page.evaluate(d => {
    const card = document.querySelector(`#historyList .day-card[data-date="${d}"]`);
    const cell = document.querySelector(`#historyHeatmapGrid [data-jump-date="${d}"]`);
    const r = card && card.getBoundingClientRect();
    return {range: document.getElementById('historyExportRange').value, card: !!card, top: r ? Math.round(r.top) : null,
      shown: !!cell && cell.classList.contains('is-shown'), ring: cell ? getComputedStyle(cell).boxShadow : '',
      others: document.querySelectorAll('#historyHeatmapGrid .is-shown').length};
  }, dateKey);
}
const trainedIn = (page, prefix) => page.evaluate(async p => { const m = await fetchDayStatuses(); return [...m].filter(([d, s]) => s === 'trained' && d.startsWith(p)).map(([d]) => d).sort(); }, prefix);

test('criterion 1: a September day (outside "Last 30 days") widens the range to 90 days and scrolls to its card; nothing is stored', async (assert)=>{
  const {page, context, errors} = await openHistory();
  try{
    const before = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort().map(k => [k, localStorage.getItem(k)])));
    assert.strictEqual(await page.evaluate(() => document.getElementById('historyExportRange').value), '30', 'anchor: the default range');
    const sept = await trainedIn(page, '2026-09');
    assert.ok(sept.length, 'anchor: the fixture trains in September');
    const day = sept[sept.length - 1];
    assert.strictEqual(await page.evaluate(d => !!document.querySelector(`#historyList .day-card[data-date="${d}"], #historyList details.month-group[data-month="${d.slice(0, 7)}"]`), day), false, 'anchor: the list leaves it out at 30 days');
    const r = await tap(page, day);
    assert.strictEqual(r.range, '90');
    assert.ok(r.card, 'its card is in the list');
    assert.ok(r.top != null && r.top >= -2 && r.top < 844 / 2, 'scrolled to it: top ' + r.top);
    const after = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort().map(k => [k, localStorage.getItem(k)])));
    assert.strictEqual(after, before, 'no stored data changes');
    assert.deepStrictEqual(errors, []);
  } finally { await context.close(); }
});

test('criterion 1: Oct 1 (before the 30-day cutoff, Oct 3) lands on its own card, not just the October header', async (assert)=>{
  const {page, context} = await openHistory();
  try{
    const oct = (await trainedIn(page, '2026-10')).filter(d => d < '2026-10-03');
    assert.ok(oct.length, 'anchor: a trained day before Oct 3');
    const r = await tap(page, oct[0]);
    assert.strictEqual(r.range, '90');
    assert.ok(r.card && r.top >= -2 && r.top < 422, 'on its card: top ' + r.top);
  } finally { await context.close(); }
});

test('a day inside the range leaves the range alone and still scrolls to its card', async (assert)=>{
  const {page, context} = await openHistory();
  try{
    const oct = (await trainedIn(page, '2026-10')).filter(d => d >= '2026-10-05');
    const r = await tap(page, oct[0]);
    assert.strictEqual(r.range, '30');
    assert.ok(r.card && r.top >= -2 && r.top < 422, 'top ' + r.top);
  } finally { await context.close(); }
});

test('criterion 2: on a phone the tapped cell is marked (a ring), only that one, and the mark survives the re-render', async (assert)=>{
  const {page, context} = await openHistory();
  try{
    const sept = await trainedIn(page, '2026-09');
    const r = await tap(page, sept[0]);
    assert.ok(r.shown, 'marked after the widen re-rendered the calendar');
    assert.strictEqual(r.others, 1);
    assert.notStrictEqual(r.ring, 'none', 'the ring shows at 390 px: ' + r.ring);
  } finally { await context.close(); }
});

// The jump itself in jsdom: renderHistory stubbed (it can fail, or be slow), the day map set.
function jump(setup){
  const { window } = runJsdom(extractElementById(SRC, 'historyView'), `
    window.fillHistoryMonth = ()=>{}; window.__renders = 0; window.__scrolled = [];
    var _historyDayMap = {'2026-09-20': [{}], '2026-08-01': [{}]};
    function getTodayKey(){ return '2026-11-02'; }
    function isOpenPosture(){ return false; }
    Element.prototype.scrollIntoView = function(){ window.__scrolled.push(this.dataset.date || this.dataset.month); };
    ${setup}`,
    ['let historyShownDate = null;', ...['dateKeyMinusDays', 'historyRangeToInclude', 'markHistoryShownDate', 'showHistoryDayPane', 'jumpToHistoryDay'].map(f => extractFunction(SRC, f))]);
  return window;
}
const settle = w => new Promise(r => w.setTimeout(r, 30));

test('review fix: a rest or off day (not in the log) never widens the range', async (assert)=>{
  const w = jump('async function renderHistory(){ window.__renders++; }');
  await w.jumpToHistoryDay('2026-09-21'); await settle(w);
  assert.strictEqual(w.document.getElementById('historyExportRange').value, '30');
  assert.strictEqual(w.__renders, 0);
});

test('review fix: a render that fails puts the range back', async (assert)=>{
  const w = jump('async function renderHistory(){ window.__renders++; throw new Error("storage"); }');
  await w.jumpToHistoryDay('2026-09-20'); await settle(w);
  assert.strictEqual(w.__renders, 1);
  assert.strictEqual(w.document.getElementById('historyExportRange').value, '30');
});

test('review fix: a later tap wins: an earlier tap whose render finishes last does not scroll', async (assert)=>{
  const w = jump(`var __gates = []; async function renderHistory(){ window.__renders++; await new Promise(r => __gates.push(r));
    const d = document.createElement('details'); d.className = 'month-group'; d.dataset.month = '2026-08'; document.getElementById('historyList').appendChild(d);
    const e = document.createElement('details'); e.className = 'month-group'; e.dataset.month = '2026-09'; document.getElementById('historyList').appendChild(e); }`);
  const a = w.jumpToHistoryDay('2026-09-20'), b = w.jumpToHistoryDay('2026-08-01');
  w.eval('__gates[1]()'); await b; w.eval('__gates[0]()'); await a; await settle(w);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(w.__scrolled)), ['2026-08']);
});

test('historyRangeToInclude: the smallest option that includes the day, or null', (assert)=>{
  const out = runSandbox([extractFunction(SRC, 'dateKeyMinusDays'), "function getTodayKey(){ return '2026-11-02'; }", extractFunction(SRC, 'historyRangeToInclude')],
    `__capture.push([['30', '2026-10-03'], ['30', '2026-10-02'], ['30', '2026-08-05'], ['30', '2026-08-03'], ['30', '2025-11-02'], ['30', '2025-11-01'], ['90', '2026-09-01'], ['365', '2020-01-01'], ['all', '2020-01-01']].map(([r, d]) => historyRangeToInclude(r, d)));`)[0];
  assert.deepStrictEqual(out, [null, '90', '90', '365', '365', 'all', null, 'all', null]);
});

test('sabotage: without the widen line, criterion 1 fails (the September tap lands nowhere)', async (assert)=>{
  assert.strictEqual(SRC.split(WIDEN).length - 1, 1, 'one patch site');
  indexBody = SRC.replace(WIDEN, '    try{ }');
  const {page, context} = await openHistory();
  try{
    const sept = await trainedIn(page, '2026-09');
    const r = await tap(page, sept[sept.length - 1]);
    assert.ok(!r.card, JSON.stringify(r));
  } finally { await context.close(); indexBody = SRC; }
});

run().finally(async () => { if(browser) await browser.close(); if(server) server.close(); });
