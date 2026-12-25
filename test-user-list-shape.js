'use strict';
// v3.918 (BL-176, QA F5, 2026-12-24): a wrong-shaped root trainingLog_user-list
// ({}, null, "x", [null]) threw at boot (existingUsersAtBoot.some) and left
// the app dead. getUserList now returns only an array of objects with an id.
// Real app in Chromium, booting with each value.
// Sabotage: return the parsed value unfiltered and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-user-list-shape.js');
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
async function app({scheme = 'dark', width = 402, height = 874, view = 'today', quota = false, userList = undefined, waitBoot = true} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    if(userList !== undefined) seed['trainingLog_user-list'] = userList;
    const context = await browser.newContext({viewport: {width, height}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, q]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // As test-restore-quota.js: a value over 200 KB doesn't fit on this device.
      if(q){ const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(String(v).length > 200000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return orig.call(this, k, v); }; }
    }, [seed, quota]);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), d.accept()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    if(waitBoot) await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    else await page.waitForTimeout(1500); // no profile: boot stops at the profile picker by design
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; }).catch(() => {});
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}


const boot = (userList, waitBoot = true) => app({userList, waitBoot}, async (page, errors) => {
  await page.waitForTimeout(300);
  return {errors, views: await page.evaluate(() => typeof VIEW_RENDERERS !== 'undefined'),
    picker: await page.evaluate(() => document.getElementById('userPickerOverlay').classList.contains('active')),
    exercises: await page.evaluate(() => document.querySelectorAll('#exerciseList .exercise').length),
    stored: await page.evaluate(() => localStorage.getItem('trainingLog_user-list'))};
});

test('anchor: the fixture holds a real profile list, and it boots', async (assert)=>{
  const fix = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
  assert.ok(Array.isArray(JSON.parse(fix['trainingLog_user-list'])), 'anchor: an array in the fixture');
  const r = await boot(undefined);
  assert.deepStrictEqual(r.errors, []); assert.ok(r.views && r.exercises > 0);
});

for(const bad of ['{}', 'null', '"x"', '[null]']){
  test(`criterion 1: the root user list set to ${bad} no longer stops the app: no page error, the main script runs, the profile picker opens`, async (assert)=>{
    const r = await boot(bad, false);
    assert.deepStrictEqual(r.errors, [], 'no page error');
    assert.strictEqual(r.views, true, 'the main script ran to VIEW_RENDERERS');
    assert.strictEqual(r.picker, true, 'the profile picker opens (no profile is listed, so none is active)');
  });
}

test('criterion 2: a list with one bad entry keeps the good profile (Today shows its exercises); reading never rewrites the stored list', async (assert)=>{
  const fix = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
  const list = JSON.parse(fix['trainingLog_user-list']);
  const mixed = JSON.stringify([null, 'x', ...list]);
  const r = await boot(mixed);
  assert.deepStrictEqual(r.errors, []);
  assert.ok(r.exercises > 0, 'the good profile still loads (' + r.exercises + ' exercises)');
  assert.strictEqual(r.stored, mixed, 'the stored value is untouched by reading');
});

run();
