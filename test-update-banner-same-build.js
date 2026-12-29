'use strict';
// v3.924 (BL-179, QA F8; owner "Fix all 8", 2026-12-24, relayed): since ENG-4 the
// shell is network-first, so a relaunched page often already runs the waiting
// worker's build. The banner then said "A newer version ... has been downloaded"
// on every launch. Now sw.js answers GET_VERSION, and when the waiting worker is
// the running build the banner says it finishes the offline set-up instead.
// Checked with the REAL sw.js in Chromium (service workers on), plus jsdom for a
// worker that doesn't answer.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { JSDOM } = require('jsdom');
const { makeRunner, extractFunction } = require('./testHelpers.js');
const { test, run } = makeRunner('test-update-banner-same-build.js');

const ROOT = __dirname;
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = SRC.match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
let BUILD = 'A';
function body(file){
  let buf = fs.readFileSync(file);
  const base = path.basename(file);
  if(BUILD === 'B' && (base === 'sw.js' || base === 'index.html')){
    buf = Buffer.from(buf.toString('utf8').replace(/const VERSION = '[^']*'/, "const VERSION = '9.999'").replace(/const APP_VERSION = '[^']*'/, "const APP_VERSION = '9.999'"));
  }
  return buf;
}
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep) || !fs.existsSync(file)){ res.writeHead(404); res.end(); return; }
    res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
    res.end(body(file));
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function poll(page, fn, label, ms = 20000){
  const end = Date.now() + ms;
  for(;;){ const v = await page.evaluate(fn).catch(() => null); if(v) return v; if(Date.now() > end) throw new Error('timed out: ' + label); await page.waitForTimeout(200); }
}
const booted = page => page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
const banner = page => page.evaluate(() => { const el = document.getElementById('updateBanner'); return {title: (el.querySelector('.app-banner-title') || {}).textContent || '', body: (el.querySelector('.app-banner-body') || {}).textContent || '', reload: !!document.getElementById('updateReloadBtn')}; });

test('a real waiting worker: an older running page says "Update ready"; once the page runs that build, it says the reload finishes the offline set-up, and Reload now still applies it', async assert => {
  const { chromium } = require('playwright');
  BUILD = 'A';
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'allow', reducedMotion: 'reduce'});
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
    // ENG-17b: waitingWorkerVersion gives the waiting worker 1.5 s to answer, then reads
    // "no answer" (an older build's wording, by design). A loaded machine can take longer
    // to wake worker B, so the relaunch below would test that fallback, not the same-build
    // case. Each page records when GET_VERSION was asked and answered (a wrap of
    // MessageChannel, read only), so the test knows which case it got.
    await context.addInitScript(() => {
      const MC = window.MessageChannel; if(!MC) return;
      window.__versionAsks = [];
      window.MessageChannel = function(){
        const ch = new MC(), rec = {at: performance.now(), answered: null};
        window.__versionAsks.push(rec);
        // Timestamp the reply; the app's own onmessage handler is left as it is.
        ch.port1.addEventListener('message', () => { if(rec.answered == null) rec.answered = performance.now(); });
        return ch;
      };
    });
    await context.addInitScript(s => { try{ if(!localStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); localStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    let page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await booted(page);
    await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active && navigator.serviceWorker.controller); }, 'worker A active and controlling');

    // Criterion 2: deploy B while this page still runs A. The update check finds B, it waits.
    BUILD = 'B';
    await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
    await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.waiting); }, 'worker B waiting');
    await page.waitForSelector('#updateReloadBtn', {timeout: 20000});
    const asked = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return waitingWorkerVersion(r.waiting); }).catch(() => 'not global');
    const older = await banner(page);
    assert.strictEqual(await page.evaluate(() => APP_VERSION), APP_VERSION, 'anchor: this page still runs build A');
    assert.strictEqual(older.title, 'Update ready', 'an older running build keeps the title');
    assert.match(older.body, /A newer version of the app has been downloaded/, 'and today\'s wording');
    assert.strictEqual(asked, '9.999', 'anchor: the waiting worker answers its version');

    // Criterion 1: relaunch online. The network-first shell runs B while B still waits.
    // The new page opens before the old one closes: with no client left, Chromium may
    // activate the waiting worker on its own, and the update would no longer wait.
    // ENG-17b: if worker B's answer missed the app's 1.5 s window (the fallback, right but
    // not this case), relaunch again, up to 3 times; the worker was just woken by the ask.
    const oldPage = page;
    let answeredInTime = false;
    for(let tries = 0; tries < 3 && !answeredInTime; tries++){
      if(tries) await page.close();
      page = await context.newPage();
      page.on('pageerror', e => errors.push(String(e.message || e)));
      await page.goto(origin + '/index.html', {waitUntil: 'load'}); await booted(page);
      await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.waiting); }, 'worker B still waiting');
      await page.waitForSelector('#updateReloadBtn', {timeout: 20000});
      answeredInTime = await page.evaluate(() => (window.__versionAsks || []).some(a => a.answered != null && a.answered - a.at < 1500));
    }
    await oldPage.close();
    assert.ok(answeredInTime, 'anchor: worker B answered GET_VERSION inside the app\'s 1.5 s window on a relaunch');
    assert.strictEqual(await page.evaluate(() => APP_VERSION), '9.999', 'anchor: the relaunched page runs build B');
    const same = await banner(page);
    assert.strictEqual(same.title, 'Finish the update', 'the same build: the title no longer says an update is ready');
    assert.ok(!/newer version/i.test(same.body), 'the same build: no claim of a newer version (' + same.body + ')');
    assert.match(same.body, /work offline/, 'it says what the reload still does');

    // Reload now still activates the waiting worker.
    await Promise.all([page.waitForEvent('load', {timeout: 20000}), page.click('#updateReloadBtn')]);
    await booted(page);
    await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active && !r.waiting); }, 'worker B active after Reload now');
    assert.deepStrictEqual(errors, [], 'no page errors');
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

// jsdom: the real functions with a stand-in worker.
function mount(worker, hasChannel = true){
  const { window } = new JSDOM(`<!doctype html><body><div id="appBannerRail" style="display:none"><div id="updateBanner"></div><div id="storageBanner"></div></div></body>`, { runScripts: 'outside-only' });
  window.__worker = worker;
  if(hasChannel) window.MessageChannel = function(){ const p1 = {onmessage: null}; this.port1 = p1; this.port2 = {postMessage: d => setTimeout(() => p1.onmessage && p1.onmessage({data: d}), 0)}; };
  window.eval(`var APP_VERSION = '3.924'; window.storage = {set: async () => {}};
    ${extractFunction(SRC, 'waitingWorkerVersion')}
    ${extractFunction(SRC, 'showUpdateBanner')}
    window.__p = showUpdateBanner(window.__worker);`);
  return window;
}
const title = w => w.document.querySelector('.app-banner-title').textContent;

test('jsdom: a worker that answers the running version gets the finishing wording; another version, or no answer, keeps "Update ready"', async assert => {
  const answer = v => ({ postMessage(msg, ports){ if(msg.type === 'GET_VERSION' && ports && ports[0]) ports[0].postMessage({version: v}); } });
  let w = mount(answer('3.924')); await w.__p;
  assert.strictEqual(title(w), 'Finish the update');
  w = mount(answer('3.925')); await w.__p;
  assert.strictEqual(title(w), 'Update ready');
  const t0 = Date.now();
  w = mount({ postMessage(){} }); await w.__p;
  assert.strictEqual(title(w), 'Update ready', 'a pre-3.924 worker never answers: the old wording, after the 1.5 s wait');
  assert.ok(Date.now() - t0 >= 1400, 'anchor: it waited for the timeout');
  w = mount({ postMessage(){} }, false); await w.__p;
  assert.strictEqual(title(w), 'Update ready', 'no MessageChannel: the old wording at once');
});

test('jsdom: two calls while the first is still asking render one banner', async assert => {
  let asks = 0;
  const worker = { postMessage(msg, ports){ if(msg.type === 'GET_VERSION'){ asks++; setTimeout(() => ports[0].postMessage({version: '3.924'}), 20); } } };
  const w = mount(worker);
  const second = w.eval('showUpdateBanner(window.__worker)');
  await w.__p; await second;
  assert.strictEqual(asks, 1, 'the second call returns while the first asks');
  assert.strictEqual(w.document.querySelectorAll('#updateReloadBtn').length, 1);
});

test('sw.js answers GET_VERSION on the message port, and SKIP_WAITING still works', assert => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const handlers = {};
  let skipped = 0;
  const self = { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => { skipped++; }, clients: {claim: async () => {}}, registration: {} };
  const fn = new Function('self', 'caches', 'fetch', sw + '\nreturn VERSION;');
  const version = fn(self, {}, () => Promise.reject());
  let got = null;
  handlers.message({data: {type: 'GET_VERSION'}, ports: [{postMessage: d => { got = d; }}]});
  assert.deepStrictEqual(got, {version}, 'the reply carries VERSION');
  assert.strictEqual(version, APP_VERSION, 'anchor: the same version as the page');
  handlers.message({data: {type: 'SKIP_WAITING'}, ports: []});
  assert.strictEqual(skipped, 1);
  handlers.message({data: {type: 'GET_VERSION'}});
  assert.doesNotThrow(() => handlers.message({data: null}));
});

run();
