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
  def(w, 'visualViewport', viewport ? {scale: 1.026, offsetLeft: 0, offsetTop: 4} : undefined);
  w.__queries = [];
  def(w, 'matchMedia', q => { w.__queries.push(q); return {matches: posture && q !== '(horizontal-viewport-segments: 2)'}; });
  const realCS = w.getComputedStyle.bind(w);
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
    ...['escapeHtml', 'checkScreen', 'showCreaseGuide', 'diagRow', 'runDiagnostics'].map(f => extractFunction(src, f)),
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

run();
