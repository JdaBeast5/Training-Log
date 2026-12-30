'use strict';
// v3.717 (UX-92): Settings → Diagnostics shows the screen, and a crease guide.
// Every foldable number in design-vision §10.1 was inferred from screenshots;
// this row is the readout the owner photographs. checkScreen reports the
// viewport, pixel ratio, device screen and orientation, the visual viewport's
// zoom and offset, the four safe-area insets (a probe padded with env(), read
// and removed) and whether the open-posture query and a two-segment viewport
// match. "Show crease guide" draws a hairline at 50vw and the two pane edges
// for 10 s. Nothing is stored.
//
// Real: checkScreen, showCreaseGuide, diagRow, runDiagnostics and
// OPEN_POSTURE_QUERY, in jsdom. jsdom has no env(), visualViewport or
// matchMedia, so the window's measurements, getComputedStyle (for the probe
// only) and matchMedia are stubbed; so are the other diagnostics checks (each
// has its own coverage) and the timers (fake, advanced by hand).
//
// Sabotage: return zeros instead of reading the inset probe and criterion 1 fails.
//
// v3.919 (UX-127, owner on the Duo 2026-12-25): the paint test. Real
// readViewportHeights, describeViewportHeights and showPaintTest too; the
// height probes' boxes are stubbed by unit (jsdom has no layout). Criteria 7-9.
// Sabotage: drop showPaintTest's html class and criterion 8 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-diagnostics-screen.js');
const src = readIndexSource();

function page({viewport = true, orientation = true, posture = true} = {}){
  const dom = new JSDOM('<!DOCTYPE html><body><div class="wrap"></div><div id="diagResults"></div></body>', {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window;
  // Writes are counted, never expected (criterion 6).
  w.__writes = 0;
  const setItem = w.Storage.prototype.setItem;
  w.Storage.prototype.setItem = function(){ w.__writes++; return setItem.apply(this, arguments); };
  w.storage = {get: async () => null, list: async () => ({keys: []}), set: async () => { w.__writes++; }, delete: async () => { w.__writes++; }};
  const def = (o, k, v) => Object.defineProperty(o, k, {value: v, configurable: true});
  def(w, 'innerWidth', 951); def(w, 'innerHeight', 669); def(w, 'devicePixelRatio', 3);
  def(w, 'screen', orientation ? {width: 951, height: 753, orientation: {type: 'landscape-primary'}} : {width: 951, height: 753});
  def(w, 'visualViewport', viewport ? {scale: 1.026, offsetLeft: 0, offsetTop: 4, height: 587.4} : undefined);
  w.__queries = [];
  def(w, 'matchMedia', q => { w.__queries.push(q); return {matches: posture && q !== '(horizontal-viewport-segments: 2)'}; });
  const realCS = w.getComputedStyle.bind(w);
  // The Duo held sideways: the page 587 tall, 100lvh 669 (v3.919, UX-127).
  const H = {svh: 587, lvh: 669, dvh: 587};
  const realRect = w.HTMLElement.prototype.getBoundingClientRect;
  w.HTMLElement.prototype.getBoundingClientRect = function(){ return this.classList.contains('diag-height-probe') ? {top: 0, left: 0, width: 0, height: H[this.dataset.unit], right: 0, bottom: H[this.dataset.unit]} : realRect.call(this); };
  def(w, 'getComputedStyle', el => el.classList && el.classList.contains('diag-inset-probe')
    ? {paddingTop: '0px', paddingRight: '84px', paddingBottom: '34px', paddingLeft: '0px'} : realCS(el));
  // Fake timers.
  w.__timers = [];
  def(w, 'setTimeout', (fn, ms) => { w.__timers.push({fn, ms}); return w.__timers.length; });
  const el = w.document.createElement('script');
  el.textContent = [
    `async function checkBuildFreshness(){ return {ok:true, running:'1', served:'1'}; }
     async function checkManifest(){ return {ok:true, detail:'ok'}; } async function checkServiceWorker(){ return {ok:true, detail:'ok'}; }
     async function checkStorageHealth(){ return {ok:true, detail:'ok'}; } async function checkBackupAge(){ return {ok:true, detail:'ok'}; }
     async function checkFirstMonth(){ return {ok:true, detail:'ok'}; } function checkBootPerformance(){ return {ok:true, detail:'ok'}; }
     function icon(){ return ''; } const APP_VERSION = '3.717', SCHEMA_VERSION = 13, WHATS_NEW = {};`,
    extractConst(src, 'OPEN_POSTURE_QUERY'),
    ...['escapeHtml', 'readViewportHeights', 'describeViewportHeights', 'checkScreen', 'foldY', 'showCreaseGuide', 'showPaintTest', 'diagDetail' /* v3.972 (BL-219) */, 'diagRow', 'describeInstallMode' /* v3.982 (UX-147) */, 'diagLocalTime', 'describeRecentErrors', 'recentErrorsReportLines' /* v3.984 (BL-228) */, 'readLastUpdate', 'describeLastUpdate' /* v3.985 (BL-227) */, 'diagReportText', 'copyText', 'runDiagnostics'].map(f => extractFunction(src, f)),
    `window.checkScreen = checkScreen; window.runDiagnostics = runDiagnostics; window.__OPQ = OPEN_POSTURE_QUERY;`].join('\n\n');
  w.document.body.appendChild(el);
  return w;
}
const probes = w => w.document.querySelectorAll('.diag-inset-probe').length;

test('criterion 1: an unfolded Duo reads 951×669 @3x, scale 1.026, insets 0 / 84 / 34 / 0, open posture: yes', (assert)=>{
  const w = page();
  const r = w.checkScreen();
  assert.strictEqual(r.ok, true);
  for(const part of ['951×669', '@3x', 'scale 1.026', 'offset 0, 4', 'insets 0 / 84 / 34 / 0', 'open posture: yes', 'two segments: no', 'screen 951×753', 'orientation landscape-primary'])
    assert.ok(r.detail.includes(part), part + ' in: ' + r.detail);
  assert.ok(w.__queries.includes(w.__OPQ), 'the real OPEN_POSTURE_QUERY is asked');
  assert.ok(w.__queries.includes('(horizontal-viewport-segments: 2)'));
});

test('criterion 2: with no visualViewport and no screen.orientation it says n/a and does not throw', (assert)=>{
  const w = page({viewport: false, orientation: false, posture: false});
  const r = w.checkScreen();
  assert.match(r.detail, /scale n\/a/);
  assert.match(r.detail, /orientation n\/a/);
  assert.match(r.detail, /open posture: no/);
});

test('criterion 3: the inset probe is gone after the call', (assert)=>{
  const w = page();
  w.checkScreen();
  assert.strictEqual(probes(w), 0);
});

test('criterion 4: the real runDiagnostics renders exactly one "Screen" row, with the readout', async (assert)=>{
  const w = page();
  await w.runDiagnostics();
  const rows = [...w.document.querySelectorAll('#diagResults .diag-row')].filter(r => r.querySelector('b').textContent === 'Screen');
  assert.strictEqual(rows.length, 1);
  assert.match(rows[0].textContent, /951×669 · @3x/);
  assert.strictEqual(probes(w), 0);
});

test('criterion 5: the guide button draws one overlay of three lines, gone after 10 s; a second click adds none', async (assert)=>{
  const w = page();
  await w.runDiagnostics();
  const btn = w.document.getElementById('diagCreaseGuide');
  assert.strictEqual(btn.textContent, 'Show crease guide');
  btn.click();
  btn.click();
  const guides = w.document.querySelectorAll('.crease-guide');
  assert.strictEqual(guides.length, 1);
  assert.strictEqual(guides[0].querySelectorAll('i').length, 3);
  assert.strictEqual(guides[0].getAttribute('aria-hidden'), 'true');
  assert.match(guides[0].querySelector('.crease-mid').getAttribute('style'), /left:475\.5px/, 'the hairline at 50vw');
  const timer = w.__timers.find(t => t.ms === 10000);
  assert.ok(timer, 'a 10 s timer');
  timer.fn();
  assert.strictEqual(w.document.querySelectorAll('.crease-guide').length, 0);
  btn.click();
  assert.strictEqual(w.document.querySelectorAll('.crease-guide').length, 1, 'and it can be shown again');
});

test('criterion 6: nothing is written to storage through criteria 1-5', async (assert)=>{
  const w = page();
  w.checkScreen();
  await w.runDiagnostics();
  w.document.getElementById('diagCreaseGuide').click();
  w.__timers.forEach(t => t.fn());
  assert.strictEqual(w.__writes, 0);
});

// v3.919 (UX-127): the heights, in the Screen row and on the paint test.
test('criterion 7: the Screen row names innerHeight, the visual viewport, 100svh, 100lvh, 100dvh and how the app was opened; no probe is left', (assert)=>{
  const w = page();
  const r = w.checkScreen();
  assert.ok(r.detail.includes('innerHeight 669 · visual 587 · 100svh 587 · 100lvh 669 · 100dvh 587 · fold 334.5 (50lvh) · screen/2 376.5 · standalone'), r.detail); // v3.925 (UX-130): the fold line
  assert.strictEqual(w.document.querySelectorAll('.diag-height-probe').length, 0);
  const n = page({viewport: false, posture: false}).checkScreen().detail;
  assert.ok(n.includes('visual n/a') && n.includes('· browser'), 'no visualViewport: n/a; not standalone: browser (' + n + ')');
});

test('criterion 8: "Paint test" floods the canvas, lays one layer with both rules and the readout, gone after 10 s; a second tap adds none', async (assert)=>{
  const w = page();
  await w.runDiagnostics();
  const btn = w.document.getElementById('diagPaintTest');
  assert.strictEqual(btn.textContent, 'Paint test');
  btn.click(); btn.click();
  const layers = w.document.querySelectorAll('#paintTest');
  assert.strictEqual(layers.length, 1, 'one layer');
  assert.ok(w.document.documentElement.classList.contains('paint-test'), 'the canvas floods (html.paint-test)');
  assert.strictEqual(layers[0].getAttribute('aria-hidden'), 'true');
  assert.strictEqual(layers[0].querySelectorAll('.paint-test-rule.lvh').length, 1);
  assert.strictEqual(layers[0].querySelectorAll('.paint-test-rule.svh').length, 1);
  assert.match(layers[0].querySelector('.paint-test-read').textContent, /100lvh 669/);
  const timers = w.__timers.filter(t => t.ms === 10000);
  assert.strictEqual(timers.length, 1, 'one 10 s timer (the second tap set none)');
  timers[0].fn();
  assert.strictEqual(w.document.querySelectorAll('#paintTest').length, 0, 'the layer is gone');
  assert.ok(!w.document.documentElement.classList.contains('paint-test'), 'and the canvas is back');
  btn.click();
  assert.strictEqual(w.document.querySelectorAll('#paintTest').length, 1, 'and it can be run again');
  assert.strictEqual(w.__writes, 0, 'nothing stored');
});

test('criterion 9: the real CSS floods html and body magenta, rules 100lvh and 100svh, and the layer takes no taps', (assert)=>{
  const css = src.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /html\.paint-test,\s*html\.paint-test body\{background:#FF00FF !important;\}/);
  assert.match(css, /\.paint-test-rule\.lvh\{[^}]*height:100lvh/);
  assert.match(css, /\.paint-test-rule\.svh\{[^}]*height:100svh/);
  assert.match(css, /\.paint-test-layer\{[^}]*position:fixed; inset:0; pointer-events:none/);
});

run();
