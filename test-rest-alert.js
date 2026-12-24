'use strict';
// v3.901 (BL-169, owner 2026-12-23, relayed): the rest-timer alert, which existed untested. The
// browser boundary is stubbed (Notification and the service-worker registration); everything else
// is the real app in Chromium, driven through the real rest timer. Plus sw.js's real
// notificationclick handler, run in Node. The limit stays stated, not hidden: a web app can't wake a
// locked phone at a set time without a push server; where the browser can't schedule ahead, the
// alert lands when the app next runs, and the panel says so once.
const vm = require('vm');
const { makeRunner } = require('./testHelpers.js');
const fs = require('fs');
const path = require('path');
const http = require('http');
const ROOT = __dirname, NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
// trigger: whether Notification.prototype has showTrigger (a browser that schedules ahead).
async function app({trigger = false} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, trigger]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // The browser boundary: notifications and the worker registration that shows them.
      window.__perm = {asks: 0, state: 'default'};
      window.__shown = []; window.__closed = 0;
      function FakeNotification(){}
      Object.defineProperty(FakeNotification, 'permission', {get: () => window.__perm.state});
      FakeNotification.requestPermission = async () => { window.__perm.asks++; window.__perm.state = 'granted'; return 'granted'; };
      if(trigger){ FakeNotification.prototype.showTrigger = null; window.TimestampTrigger = function(t){ this.timestamp = t; }; }
      window.Notification = FakeNotification;
      const reg = {
        showNotification: async (title, opts) => { window.__shown.push({title, tag: opts && opts.tag, trigger: !!(opts && opts.showTrigger)}); },
        getNotifications: async (q) => window.__shown.filter(n => !q || n.tag === q.tag).map(n => ({close: () => { window.__closed++; }})),
      };
      Object.defineProperty(navigator, 'serviceWorker', {configurable: true, value: {ready: Promise.resolve(reg), register: () => new Promise(() => {}), getRegistration: async () => reg, controller: null, addEventListener(){}}});
      window.__vis = 'visible';
      Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => window.__vis});
    }, [seed, trigger]);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(500);
    const out = await fn(page);
    return Object.assign(out, {errors});
  }finally{ await browser.close(); server.close(); }
}
const { test, run } = makeRunner('test-rest-alert.js');

test('BL-169 criterion 1: no permission prompt at launch; one tap on the rest panel\'s button asks once', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const atBoot = window.__perm.asks;
    if(restTimerEndsAt) document.getElementById('restTimerClose').click();
    startRestTimer(90); await new Promise(r => setTimeout(r, 100));
    refreshRestNotifyControls();
    const row = document.getElementById('restTimerNotifyRow'), rowShown = !row.hidden;
    // review: the panel, expanded, is measured again when the row goes and the note comes
    const timer = document.getElementById('restTimer'); timer.classList.add('expanded'); applyRestTimerExpandHeight();
    const hBefore = parseFloat(timer.style.getPropertyValue('--rest-timer-expand-h') || getComputedStyle(timer).getPropertyValue('--rest-timer-expand-h'));
    document.getElementById('restTimerNotifyBtn').click(); await new Promise(r => setTimeout(r, 200));
    const note = document.getElementById('restTimerNotifyNote');
    const hAfter = parseFloat(timer.style.getPropertyValue('--rest-timer-expand-h') || getComputedStyle(timer).getPropertyValue('--rest-timer-expand-h'));
    const inner = document.querySelector('#restTimerPanel > div');
    return {atBoot, rowShown, asks: window.__perm.asks, rowAfter: !row.hidden, note: note.hidden ? '' : note.textContent, hBefore, hAfter, fits: !!inner && hAfter >= inner.scrollHeight - 1};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.atBoot, 0, 'nothing asked while the app starts');
  assert.ok(r.rowShown, 'anchor: the button shows while the permission is undecided');
  assert.strictEqual(r.asks, 1, 'asked once, from the tap');
  assert.strictEqual(r.rowAfter, false, 'decided: the button goes');
  assert.match(r.note, /when you next open the app/, 'no scheduling ahead here: the panel says what to expect, once');
  assert.ok(r.hAfter > r.hBefore && r.fits, 'the expanded panel is measured again and fits the note: ' + JSON.stringify({b: r.hBefore, a: r.hAfter, fits: r.fits}));
  assert.deepStrictEqual(r.errors, []);
});
test('BL-169 criterion 2: with permission, the alert shows once, with its tag, when rest ends while the app is hidden, and not when it\'s in front', async (assert)=>{
  const run1 = vis => app({}, page => page.evaluate(async (vis) => {
    window.__perm.state = 'granted';
    if(restTimerEndsAt) document.getElementById('restTimerClose').click();
    window.__shown.length = 0;
    window.__vis = vis;
    startRestTimer(2); await new Promise(r => setTimeout(r, 3500));
    return {shown: window.__shown.filter(n => n.title === 'Rest is over' && n.tag === 'rest-timer').length};
  }, vis));
  const hidden = await run1('hidden'), visible = await run1('visible');
  console.log('    ' + JSON.stringify({hidden, visible}));
  assert.strictEqual(hidden.shown, 1, 'hidden at the deadline: one alert');
  assert.strictEqual(visible.shown, 0, 'in front: no alert (the pill and its sound do it)');
});
test('BL-169: where the browser schedules ahead, the alert is handed over with the deadline when rest starts', async (assert)=>{
  const r = await app({trigger: true}, page => page.evaluate(async () => {
    window.__perm.state = 'granted';
    if(restTimerEndsAt) document.getElementById('restTimerClose').click();
    window.__shown.length = 0;
    startRestTimer(90); await new Promise(r => setTimeout(r, 200));
    return {scheduled: window.__shown.filter(n => n.trigger && n.tag === 'rest-timer').length};
  }));
  assert.strictEqual(r.scheduled, 1);
});
test('BL-169 criterion 3: adjusting or closing the timer closes any shown or scheduled alert with that tag', async (assert)=>{
  const r = await app({trigger: true}, page => page.evaluate(async () => {
    window.__perm.state = 'granted';
    if(restTimerEndsAt) document.getElementById('restTimerClose').click();
    startRestTimer(90); await new Promise(r => setTimeout(r, 200));
    const before = window.__closed;
    document.querySelector('.rt-adjust[data-delta="30"]').click(); await new Promise(r => setTimeout(r, 200));
    const afterAdjust = window.__closed;
    document.getElementById('restTimerClose').click(); await new Promise(r => setTimeout(r, 200));
    return {before, afterAdjust, afterClose: window.__closed};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.afterAdjust > r.before, 'an adjust closes the old deadline\'s alert');
  assert.ok(r.afterClose > r.afterAdjust, 'closing the timer closes it');
});
test('BL-169 criterion 4: tapping the alert focuses the app (sw.js notificationclick), or opens it if no window is left', async (assert)=>{
  const runClick = async (windows) => {
    const listeners = {}; const log = [];
    const self = {addEventListener: (t, f) => { listeners[t] = f; }, clients: {matchAll: async () => windows.map(w => ({focus: async () => { log.push('focus:' + w); }})), openWindow: async (u) => { log.push('open:' + u); }}, location: {origin: 'https://x'}, skipWaiting(){}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), {self, caches: {}, fetch(){}, URL, Response: function(){}, Request: function(){}, Promise, console});
    let waited; let closed = false;
    listeners.notificationclick({notification: {close: () => { closed = true; }}, waitUntil: p => { waited = p; }});
    await waited;
    return {closed, log};
  };
  const one = await runClick(['app']), none = await runClick([]);
  assert.deepStrictEqual(one, {closed: true, log: ['focus:app']});
  assert.deepStrictEqual(none, {closed: true, log: ['open:./']});
});
run();
