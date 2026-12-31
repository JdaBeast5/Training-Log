'use strict';
// v3.857 (ENG-1, engineering review 2026-12-22): a backup restore on a nearly
// full device. window.storage.set doesn't throw when the quota is hit: it keeps
// the value in memory and returns {degraded:true}. The restore counted that as
// restored, said "Restored N items — reloading…", and the reload lost it. Now a
// degraded write is a failure: no reload, the message says storage is full, and
// the storage banner stays. A non-string value and a non-integer schema version
// are skipped and counted. Checked on the real app in Chromium, with the real
// storage layer over a localStorage that throws a quota error for big values.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-restore-quota.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function restore(backup, {quota = true, read = null} = {}){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, q]) => {
      try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
      window.confirm = () => true;
      window.__loads = Number(sessionStorage.getItem('__loads') || 0) + 1; sessionStorage.setItem('__loads', String(window.__loads));
      // The device's quota: any single value over 200 KB doesn't fit (a big photo in an old backup).
      if(q){ const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(String(v).length > 200000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return orig.call(this, k, v); }; }
    }, [seed, quota]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    const seedBefore = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
    await page.setInputFiles('#importDataInput', {name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup))});
    await page.waitForFunction(() => /Restored|failed|couldn|Nothing was changed/.test(document.getElementById('importDataStatus').textContent), null, {timeout: 20000});
    await page.waitForTimeout(1600); // past the 900 ms reload
    const out = await page.evaluate(seedNow => ({status: document.getElementById('importDataStatus').textContent, loads: window.__loads,
      spilled: typeof storageHealth !== 'undefined' ? storageHealth.spilled.size : null,
      // v3.999 (BL-245): the profile's saved keys that differ from what was there before the restore
      changed: Object.keys(localStorage).filter(k => k.startsWith('trainingLog_usr1:') && localStorage.getItem(k) !== seedNow[k])
        .concat(Object.keys(seedNow).filter(k => k.startsWith('trainingLog_usr1:') && localStorage.getItem(k) === null))}), seedBefore)
      .catch(() => ({reloaded: true}));
    const loadsAfter = await page.evaluate(() => Number(sessionStorage.getItem('__loads'))).catch(() => null);
    const readV = read ? await page.evaluate(async k => { const r = await window.storage.get(k); return r && r.value; }, read).catch(() => null) : null;
    return {...out, loadsAfter, errors, read: readV};
  }finally{ await browser.close(); server.close(); }
}
const BIG = 'x'.repeat(300000);

test('a restore whose big value only reaches memory says storage is full, does not reload, and (v3.999, BL-245) puts the profile back as it was', async (assert)=>{
  const r = await restore({exportedAt: '2026-11-01T12:00:00Z', schemaVersion: 1, data: {'progress-photo:legacy1': BIG, 'grocery-list': '[]', 'weekly-recap-seen': '2026-11-02'}});
  assert.match(r.status, /^Nothing was changed: this device's storage is full\. Your log is as it was\./, r.status);
  assert.doesNotMatch(r.status, /reloading/);
  assert.strictEqual(r.loadsAfter, 1, 'the page did not reload');
  assert.deepStrictEqual(r.changed, [], 'every saved key of the v' + APP_VERSION + ' fixture profile reads as before; nothing from the file is left');
  assert.strictEqual(r.spilled, 0, 'the spilled big value is gone from memory too (deleted with the rest of the file)');
});

test('a non-string value is skipped and counted; a non-integer schema version is stamped with the backup\'s own, never left empty', async (assert)=>{
  const r = await restore({exportedAt: '2026-11-01T12:00:00Z', schemaVersion: 15, data: {'grocery-list': {not: 'a string'}, 'meta:schemaVersion': 'abc', 'weekly-recap-seen': '2026-11-02'}}, {quota: false, read: 'meta:schemaVersion'});
  assert.match(r.status, /Restored 2 items, but 1 failed/, r.status);
  assert.strictEqual(r.loadsAfter, 1, 'no reload');
  assert.strictEqual(r.read, '15', 'the schema stamp is the backup\'s whole number');
});

test('review fix: a number or true/false is kept as text, so a numeric schema version keeps its stamp (no re-run migrations)', async (assert)=>{
  // One object value makes it stop (no reload), so the stamp is read as restored, before any migration.
  const r = await restore({exportedAt: '2026-11-01T12:00:00Z', data: {'meta:schemaVersion': 15, 'weekly-recap-seen': '2026-11-02', 'some-flag': true, 'grocery-list': {not: 'a string'}}}, {quota: false, read: 'meta:schemaVersion'});
  assert.match(r.status, /Restored 3 items, but 1 failed/, 'only the object failed: ' + r.status);
  assert.strictEqual(r.read, '15', 'stored as the text "15"');
});

test('storage full beside another failure: (v3.999, BL-245) nothing was changed, and it names the full storage', async (assert)=>{
  const r = await restore({exportedAt: '2026-11-01T12:00:00Z', data: {'progress-photo:legacy1': BIG, 'grocery-list': {not: 'a string'}, 'weekly-recap-seen': '2026-11-02'}});
  assert.match(r.status, /^Nothing was changed: this device's storage is full\. Your log is as it was\./, r.status);
  assert.deepStrictEqual(r.changed, []);
  assert.strictEqual(r.loadsAfter, 1);
});

test('a restore that fits still reloads, as before', async (assert)=>{
  const r = await restore({exportedAt: '2026-11-01T12:00:00Z', data: {'grocery-list': '[]', 'weekly-recap-seen': '2026-11-02', 'meta:schemaVersion': '17'}}, {quota: true});
  assert.ok(r.loadsAfter === 2 || r.reloaded, 'reloaded (' + JSON.stringify(r).slice(0, 160) + ')');
});

run();
