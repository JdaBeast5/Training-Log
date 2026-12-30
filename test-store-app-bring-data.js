'use strict';
// v3.938 (UX-143): localStorage snapshots leave out 'diag:' keys, the device's diagnostics note (viewport seen), which the app writes on its own after launch and on resizes.
// v3.903 (BL-171, owner 2026-12-23, relayed): bring your data. The store app runs on its own origin,
// so a web-app log doesn't carry over; in the store app, the first run's quick start offers "Bring
// your data from the web app", which opens the existing import (#importDataInput: the same checks and
// restore as Settings). Its messages, which land in Settings' status line, show on this screen too.
// In the browser, nothing changes. Real: the app in Chromium, window.Capacitor set (or not) before
// the app's script runs, and the quick start's first step as a new profile sees it.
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
// v3.980 (BL-225): `store` is true (the store app), false (a browser tab), or an environment:
// 'homescreen' (iPhone UA, navigator.standalone), 'safari' (iPhone UA, a tab), 'android'
// (Android UA, display-mode standalone), 'desktop'.
const UA = {iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'};
async function app(store, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const env = typeof store === 'string' ? store : null;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce',
      ...(env === 'homescreen' || env === 'safari' ? {userAgent: UA.iphone} : env === 'android' ? {userAgent: UA.android} : {})});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, store]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      if(store === true) window.Capacitor = {isNativePlatform: () => true};
      if(store === 'homescreen') Object.defineProperty(navigator, 'standalone', {value: true, configurable: true});
      if(store === 'android'){ const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode:\s*standalone/.test(q) ? {matches: true, media: q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}} : mm(q); }
    }, [seed, store]);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(300);
    const out = await fn(page);
    return Object.assign(out, {errors});
  }finally{ await browser.close(); server.close(); }
}
// A first run has no history: the fixture's logged days go first (keepHistory leaves them, for the "with history" case).
const firstStep = (page, keepHistory) => page.evaluate(async (keep) => {
  if(!keep){ await window.storage.delete('activity-dates'); for(const k of await importedKeys()) await window.storage.delete(k); }
  showQuickStart(); await new Promise(r => setTimeout(r, 300));
  const b = document.getElementById('quickStartBringData');
  return {n: document.querySelectorAll('#quickStartBringData').length, title: document.getElementById('quickStartTitle').textContent,
    label: b ? [...b.querySelectorAll('.quick-start-own-text > span')].map(x => x.textContent) : null};
}, !!keepHistory);
const { test, run } = makeRunner('test-store-app-bring-data.js');

test('BL-171 criterion 1: in the store app the quick start\'s first step offers the web app\'s backup, once; in the browser it doesn\'t', async (assert)=>{
  const store = await app(true, p => firstStep(p)), web = await app(false, p => firstStep(p)), history = await app(true, p => firstStep(p, true));
  console.log('    ' + JSON.stringify({store, web, history}));
  assert.ok(store.title && web.title, 'anchor: the first step showed');
  assert.strictEqual(store.n, 1, 'store app: offered once');
  assert.strictEqual(web.n, 0, 'browser: not offered');
  assert.strictEqual(history.n, 0, 'store app with training logged: not offered (a restore replaces everything)');
  assert.deepStrictEqual(store.errors.concat(web.errors), []);
});
test('BL-171 criteria 2 and 3: a tap opens the existing import\'s picker and stores nothing; a chosen file runs the existing import, its message on this screen', async (assert)=>{
  const r = await app(true, async page => {
    await firstStep(page);
    const before = await page.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort());
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', {timeout: 5000}), page.locator('#quickStartBringData').click()]);
    const target = await chooser.element().evaluate(el => el.id);
    const afterCancel = await page.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort());
    // a file that isn't a backup: the existing import's own check answers, and this screen shows it
    await page.evaluate(() => { sessionStorage.setItem(RAW_PREFIX + 'new-profile', activeUserId); window.__markerSet = sessionStorage.getItem(RAW_PREFIX + 'new-profile'); });
    await page.evaluate(() => { window.__locked = false; const q = document.getElementById('quickStart'); new MutationObserver(() => { if([...q.querySelectorAll('button')].some(b => b.disabled)) window.__locked = true; }).observe(q, {subtree: true, attributes: true, attributeFilter: ['disabled']}); });
    await chooser.setFiles({name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('not json')});
    await page.waitForFunction(() => /valid JSON/.test((document.getElementById('quickStartImportStatus') || {}).textContent || ''), null, {timeout: 5000}).catch(() => {});
    const mirrored = await page.evaluate(() => ({here: document.getElementById('quickStartImportStatus').textContent, settings: document.getElementById('importDataStatus').textContent}));
    const after = await page.evaluate(() => ({locked: window.__locked, enabled: [...document.querySelectorAll('#quickStart button')].every(b => !b.disabled), marker: sessionStorage.getItem(RAW_PREFIX + 'new-profile'), markerSet: window.__markerSet}));
    return {target, same: JSON.stringify(before) === JSON.stringify(afterCancel), mirrored, after};
  });
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.target, 'importDataInput', 'the picker is the existing import\'s');
  assert.strictEqual(r.same, true, 'no storage key written by the tap');
  assert.ok(/valid JSON/.test(r.mirrored.settings), 'anchor: the existing import ran its check');
  assert.strictEqual(r.mirrored.here, r.mirrored.settings, 'its message shows on the first-run screen');
  assert.strictEqual(r.after.locked, true, 'review: the screen\'s choices wait while a chosen file is read');
  assert.strictEqual(r.after.enabled, true, 'and come back when the import stops without reloading');
  assert.ok(r.after.markerSet, 'anchor: the new-profile marker was set');
  assert.strictEqual(r.after.marker, null, 'review: the new-profile marker goes, so a restore\'s reload won\'t ask again');
  assert.deepStrictEqual(r.errors, []);
});
// v3.980 (BL-225): an iPhone or iPad Home Screen copy has its own storage too.
test('BL-225 criteria 1 and 2: a Home Screen copy on iPhone offers the Safari backup, once, with its labels; a Safari tab, Android standalone and desktop don\'t; the store app keeps its labels; not with history', async (assert)=>{
  const home = await app('homescreen', p => firstStep(p)), safari = await app('safari', p => firstStep(p)), android = await app('android', p => firstStep(p)),
    desktop = await app('desktop', p => firstStep(p)), store = await app(true, p => firstStep(p)), homeHistory = await app('homescreen', p => firstStep(p, true));
  console.log('    ' + JSON.stringify({home, safari, android, desktop, store, homeHistory}));
  assert.strictEqual(home.n, 1, 'Home Screen copy: offered once');
  assert.deepStrictEqual(home.label, ['Bring your log from Safari', 'In Safari: Settings, Export my data. Then choose the file here.']);
  assert.deepStrictEqual([safari.n, android.n, desktop.n], [0, 0, 0], 'a Safari tab, Android standalone, desktop: not offered');
  assert.deepStrictEqual(store.label, ['Bring your data from the web app', 'In the web app, Settings, Export my data, then choose the file here'], 'the store app keeps BL-171\'s labels');
  assert.strictEqual(homeHistory.n, 0, 'with training logged: not offered (BL-171\'s guard)');
  assert.deepStrictEqual([].concat(home.errors, safari.errors, android.errors, desktop.errors), []);
});
test('BL-225 criterion 3: in the Home Screen copy a tap opens the existing import\'s picker and stores nothing; a non-JSON file shows its message here', async (assert)=>{
  const r = await app('homescreen', async page => {
    await firstStep(page);
    const before = await page.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort());
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', {timeout: 5000}), page.locator('#quickStartBringData').click()]);
    const target = await chooser.element().evaluate(el => el.id);
    const afterTap = await page.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort());
    await chooser.setFiles({name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('not json')});
    await page.waitForFunction(() => /valid JSON/.test((document.getElementById('quickStartImportStatus') || {}).textContent || ''), null, {timeout: 5000}).catch(() => {});
    return {target, same: JSON.stringify(before) === JSON.stringify(afterTap), here: await page.evaluate(() => document.getElementById('quickStartImportStatus').textContent)};
  });
  assert.strictEqual(r.target, 'importDataInput');
  assert.strictEqual(r.same, true, 'nothing stored by the tap');
  assert.match(r.here, /valid JSON/, 'the existing import\'s message, on this screen');
  assert.deepStrictEqual(r.errors, []);
});
run();
