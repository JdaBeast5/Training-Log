'use strict';
// v3.914 (BL-174, QA F3, 2026-12-24): a session past midnight keeps its rest
// timer, and the date bar says so. v3.861 keeps a session that runs past
// midnight on its start day, so isBackdating() turned true at 00:00 and no
// set after midnight started a rest; and nothing redrew the date bar, which
// still said Today. Real app in Chromium with Playwright's clock (New York).
// Sabotage: gate the cover's rest on isBackdating() again and criteria 1-2
// fail; drop the date-bar redraw and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-past-midnight-rest.js');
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
async function app({scheme = 'dark', width = 402, height = 874, view = 'today', quota = false, at = null} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme, timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, q]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // As test-restore-quota.js: a value over 200 KB doesn't fit on this device.
      if(q){ const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(String(v).length > 200000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return orig.call(this, k, v); }; }
    }, [seed, quota]);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), d.accept()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    if(at) await page.clock.install({time: Date.parse(at)});
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}



// Taps Log set until a working set starts the rest (warm-ups start none), then
// reports whether the cover is resting.
async function logUntilRest(page){
  for(let k = 0; k < 8 && !(await resting(page)); k++){ await page.click('#upNextLog'); await page.waitForTimeout(250); }
  return resting(page);
}
const resting = page => page.evaluate(() => document.getElementById('upNext').classList.contains('is-resting'));
async function skipRest(page){ await page.click('#coverRestSkip'); await page.waitForTimeout(300); }
async function logOne(page){ await page.click('#upNextLog'); await page.waitForTimeout(400); return resting(page); }
const state = page => page.evaluate(() => ({date: selectedLogDate, today: getTodayKey(), label: document.getElementById('logDateLabelText').textContent,
  todayBtn: document.getElementById('logDateToday').style.display !== 'none'}));

test('criterion 1 (a): a session from 23:55 keeps going past midnight: the set at 00:10 starts the rest timer and lands on the start day', async (assert)=>{
  const r = await app({at: '2026-11-03T04:55:00Z' /* 23:55 New York */}, async page => {
    const first = await logUntilRest(page);
    await skipRest(page);
    await page.clock.fastForward('15:00'); // 00:10, the app never hidden
    const after = await state(page);
    return {first, second: await logOne(page), after, timer: await page.evaluate(() => localStorage.getItem(Object.keys(localStorage).find(k => /rest-timer-state$/.test(k)) || '') )};
  });
  assert.strictEqual(r.first, true, 'anchor: the 23:55 set started a rest');
  assert.strictEqual(r.after.today, '2026-11-03', 'anchor: past midnight');
  assert.strictEqual(r.after.date, '2026-11-02', 'the session stays on its start day (v3.861)');
  assert.strictEqual(r.second, true, 'the 00:10 set starts the rest timer');
});

test('criterion 1 (b) and 2: hidden 45 min across midnight, then back: the date bar says Yesterday with a Today button, and the next set starts the rest', async (assert)=>{
  const r = await app({at: '2026-11-03T04:30:00Z' /* 23:30 New York */}, async page => {
    await logUntilRest(page); await skipRest(page);
    await page.evaluate(() => { window.__vis = 'hidden'; Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => window.__vis}); document.dispatchEvent(new Event('visibilitychange')); });
    await page.clock.fastForward('45:00'); // 00:15
    await page.evaluate(() => { window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(600);
    const s = await state(page);
    return {s, rest: await logOne(page)};
  });
  assert.strictEqual(r.s.date, '2026-11-02', 'under 2 h away the session keeps its day (v3.861)');
  assert.strictEqual(r.s.label, 'Yesterday', 'the bar no longer claims Today');
  assert.strictEqual(r.s.todayBtn, true, 'the Today button shows');
  assert.strictEqual(r.rest, true, 'the next set starts the rest');
});

test('criterion 3: a day picked on purpose (yesterday, at noon) still starts no rest timer', async (assert)=>{
  const r = await app({at: '2026-11-03T17:00:00Z' /* noon New York */}, async page => {
    await page.evaluate(() => setLogDate(dateKeyMinusDays(getTodayKey(), 1)));
    await page.waitForTimeout(500);
    const s = await state(page);
    let any = false;
    for(let k = 0; k < 6; k++){ await page.click('#upNextLog'); await page.waitForTimeout(250); if(await resting(page)) any = true; }
    return {s, any};
  });
  assert.strictEqual(r.s.date, '2026-11-02', 'anchor: backdated on purpose');
  assert.strictEqual(r.s.label, 'Yesterday');
  assert.strictEqual(r.any, false, 'no rest timer while backdating');
});

test('review fix: a session that keeps logging stays live past 04:00; two hours with no set ends it', async (assert)=>{
  const r = await app({at: '2026-11-03T04:55:00Z' /* 23:55 New York */}, async page => {
    await logUntilRest(page); await skipRest(page);
    const out = [];
    // A set every 90 minutes: 01:25, 02:55, 04:25 (each within 2 h of the last).
    for(let k = 0; k < 3; k++){ await page.clock.fastForward('01:30:00'); out.push(await logOne(page)); await skipRest(page); }
    const live = await page.evaluate(() => isLiveSessionDay());
    await page.clock.fastForward('02:05:00'); // 06:30, nothing for over 2 h
    return {out, live, after: await page.evaluate(() => isLiveSessionDay()), date: await page.evaluate(() => selectedLogDate)};
  });
  assert.strictEqual(r.date, '2026-11-02', 'anchor: the session is still on its start day');
  assert.deepStrictEqual(r.out, [true, true, true], 'rest at 01:25, 02:55 and 04:25');
  assert.strictEqual(r.live, true);
  assert.strictEqual(r.after, false, 'over 2 h with no set: not live');
});

test('review fix: an app left open from 21:00 with nothing logged, a session begun at 00:30 is not yesterday\'s live session', async (assert)=>{
  const r = await app({at: '2026-11-03T02:00:00Z' /* 21:00 New York */}, async page => {
    await page.clock.fastForward('03:30:00'); // 00:30, never hidden, nothing logged before midnight
    const s = await state(page);
    let any = false;
    for(let k = 0; k < 6; k++){ await page.click('#upNextLog'); await page.waitForTimeout(250); if(await resting(page)) any = true; }
    return {s, any, live: await page.evaluate(() => isLiveSessionDay())};
  });
  assert.strictEqual(r.s.date, '2026-11-02', 'anchor: the date still follows the evening (v3.861)');
  assert.strictEqual(r.live, false);
  assert.strictEqual(r.any, false, 'no rest timer: this is not yesterday\'s session');
});

test('the rest gates and the rest recording ask isLiveSessionDay, not isBackdating (counted)', (assert)=>{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const calls = (html.match(/\bisLiveSessionDay\(\)/g) || []).length - (html.match(/function isLiveSessionDay\(\)/g) || []).length;
  assert.strictEqual(calls, 5, 'interval start, the cover offer, the set row, saveExSet, and the PR celebration (review)');
});

run();
