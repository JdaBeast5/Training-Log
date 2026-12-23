'use strict';
// v3.889 (UXR-10, owner pick 2026-12-22, relayed): starting rest measured the pill
// (applyRestTimerCollapsedWidth, offsetWidth reads) inside the Log tap, a forced layout of
// 18.7 ms in a 45 ms tap, though the pill is hidden while the cover is in view. It's skipped
// there and measured on the next frame once the cover leaves view. Real app in Chromium.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-rest-pill-measure.js');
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
async function app({scheme = 'dark', width = 402, view = 'today'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), page.__accept ? d.accept() : d.dismiss()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}




test('UXR-10: with the cover in view, starting rest reads no offsetWidth on the pill; once the cover leaves view the width is measured, and right', async (assert)=>{
  const r = await app({}, async page => {
    await page.waitForFunction(() => document.body.classList.contains('cover-in-view'), null, {timeout: 5000}).catch(() => {});
    const first = await page.evaluate(() => {
      const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
      window.__reads = 0;
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {configurable: true, get(){ if(this.closest && this.closest('#restTimer')) window.__reads++; return desc.get.call(this); }});
      const coverInView = document.body.classList.contains('cover-in-view');
      startRestTimer(90);
      return {coverInView, reads: window.__reads, width: restTimerCollapsedWidth, prop: document.getElementById('restTimer').style.getPropertyValue('--rest-timer-collapsed-w')};
    });
    await page.evaluate(() => { const v = document.getElementById('todayView'); window.scrollTo(0, document.body.scrollHeight); });
    await page.waitForFunction(() => !document.body.classList.contains('cover-in-view'), null, {timeout: 5000}).catch(() => {});
    await page.waitForFunction(() => restTimerCollapsedWidth != null, null, {timeout: 3000}).catch(() => {});
    const after = await page.evaluate(() => {
      const ring = document.querySelector('#restTimer .rest-timer-ring-wrap'), add = document.getElementById('restTimerAdd'), close = document.getElementById('restTimerClose');
      return {coverInView: document.body.classList.contains('cover-in-view'), width: restTimerCollapsedWidth, prop: document.getElementById('restTimer').style.getPropertyValue('--rest-timer-collapsed-w'),
        expected: Math.ceil(ring.offsetWidth + 12 + add.offsetWidth + 12 + close.offsetWidth + 36)};
    });
    return {first, after};
  });
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.first.coverInView, true, 'anchor: the cover is in view');
  assert.strictEqual(r.first.reads, 0, 'criterion 1: no offsetWidth read on the pill during the tap');
  assert.strictEqual(r.first.width, null, 'not measured yet');
  assert.strictEqual(r.after.coverInView, false, 'anchor: scrolled away');
  assert.ok(r.after.width > 60 && r.after.width === r.after.expected, 'criterion 2: measured once it can show, and right: ' + JSON.stringify(r.after));
  assert.strictEqual(r.after.prop, r.after.width + 'px', 'and applied');
});

run();
