'use strict';
// v3.900 (BL-170, owner 2026-12-23, relayed): store-app mode. isStoreApp() is true only inside the
// Capacitor shell (window.Capacitor.isNativePlatform()); there the app registers no service worker
// (so no update banner), shows no install hint, Diagnostics says its website checks don't apply, and
// the rest alert goes to the shell's own sink when the shell provides one. In a browser, nothing
// changes. Real: the whole app in Chromium, with navigator.serviceWorker.register counted at the
// browser boundary and window.Capacitor set three ways before the app's script runs.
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
async function app(cap, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'allow', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, cap]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      window.__registers = 0;
      if(navigator.serviceWorker){
        navigator.serviceWorker.register = function(){ window.__registers++; return new Promise(() => {}); };
        // an older version's worker, already registered (review): store-app mode must remove it
        window.__unregistered = 0;
        navigator.serviceWorker.getRegistrations = async () => [{unregister: async () => { window.__unregistered++; return true; }}];
      }
      if(cap === 'native') window.Capacitor = {isNativePlatform: () => true};
      if(cap === 'web') window.Capacitor = {isNativePlatform: () => false};
      if(cap === 'native+alert'){
        window.Capacitor = {isNativePlatform: () => true};
        window.__alerts = [];
        window.platestepNativeRestAlert = {schedule: t => { window.__alerts.push(['schedule', t]); }, cancel: () => { window.__alerts.push(['cancel']); }};
      }
    }, [seed, cap]);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(300);
    const out = await fn(page);
    out.errors = errors;
    return out;
  }finally{ await browser.close(); server.close(); }
}
const probe = page => page.evaluate(async () => ({
  store: isStoreApp(), registers: window.__registers, unregistered: window.__unregistered, installed: runningInstalled(),
  sw: await checkServiceWorker(), fresh: await checkBuildFreshness(), webAlerts: restNotificationsSupported(), sink: !!restAlertSink(),
}));
const { test, run } = makeRunner('test-store-app-mode.js');

test('BL-170 criterion 1: in a browser (no Capacitor, or one that says it isn\'t native), the service worker registers once at load, as before', async (assert)=>{
  for(const cap of [null, 'web']){
    const r = await app(cap, probe);
    console.log('    ' + cap + ' ' + JSON.stringify({...r, sw: r.sw.ok, fresh: !!r.fresh}));
    assert.strictEqual(r.store, false, cap + ': not the store app');
    assert.strictEqual(r.registers, 1, cap + ': sw.js registered once');
    assert.strictEqual(r.unregistered, 0, cap + ': no worker removed');
    assert.strictEqual(r.sink, false, cap + ': the web alert path');
    assert.doesNotMatch(String(r.sw.detail || r.sw.reason || ''), /store app/, cap + ': Diagnostics as before');
    assert.deepStrictEqual(r.errors, []);
  }
});
test('BL-170 criterion 2: in the store app, no service worker, no install hint, no update banner, and Diagnostics says its website checks don\'t apply', async (assert)=>{
  const r = await app('native', async page => ({...(await probe(page)),
    hint: await page.evaluate(() => getInstallHintInsight()),
    row: await page.evaluate(async () => { await runDiagnostics(); const rows = [...document.querySelectorAll('#diagnosticsOutput .diag-row, #diagOutput .diag-row, .diag-row')]; const r = rows.find(x => /Build freshness/.test(x.textContent)); return r ? r.textContent.replace(/\s+/g, ' ').trim() : null; }),
    banner: await page.evaluate(() => !!document.querySelector('#updateBanner.active, .update-banner.active'))}));
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.store, true, 'anchor: the store app');
  assert.strictEqual(r.registers, 0, 'sw.js is never registered');
  assert.strictEqual(r.unregistered, 1, 'an older version\'s worker is unregistered');
  assert.strictEqual(r.installed, true);
  assert.strictEqual(r.hint, null, 'no install hint');
  assert.strictEqual(r.banner, false, 'no update banner');
  assert.ok(r.sw.ok && /store app/.test(r.sw.detail), 'service-worker check: not used in the store app');
  assert.ok(r.fresh.ok && /store app/.test(r.fresh.detail), 'freshness check: not used in the store app');
  assert.ok(r.row && /Not used in the store app/.test(r.row) && !/undefined/.test(r.row), 'the rendered row says so (no "vundefined"): ' + r.row);
  assert.strictEqual(r.webAlerts, false, 'the web alert path is off (no worker to show it)');
  assert.deepStrictEqual(r.errors, []);
});
test('BL-170 criterion 3: the rest alert goes to the shell\'s own sink when it provides one: scheduled for the deadline, cancelled with the timer', async (assert)=>{
  const r = await app('native+alert', async page => page.evaluate(async () => {
    const sink = !!restAlertSink();
    startRestTimer(90); await new Promise(r => setTimeout(r, 100));
    const endsAt = restTimerEndsAt;
    // review: an adjust cancels the old deadline before scheduling the new one
    window.__alerts.length = 0;
    document.querySelector('.rt-adjust[data-delta="30"]').click(); await new Promise(r => setTimeout(r, 100));
    const adjust = window.__alerts.slice(), endsAt2 = restTimerEndsAt;
    window.__alerts.length = 0;
    document.getElementById('restTimerClose').click(); await new Promise(r => setTimeout(r, 100));
    return {sink, endsAt, endsAt2, adjust, alerts: window.__alerts};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.sink, true, 'anchor: the native sink');
  assert.ok(r.endsAt2 > r.endsAt, 'anchor: +30 s moved the deadline');
  assert.deepStrictEqual(r.adjust, [['cancel'], ['schedule', r.endsAt2]], 'an adjust: the old alert cancelled, then the new deadline scheduled');
  assert.ok(r.alerts.some(a => a[0] === 'cancel'), 'cancelled when the timer closes');
});
run();
