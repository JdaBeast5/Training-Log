'use strict';
// v3.862 (ENG-7/8, engineering review 2026-12-22): valid JSON of the wrong shape
// (null, or an object where a list is expected, or the reverse) crashed its
// loader, and four of them stopped init() partway (Today could show no
// exercises). init() had no error boundary, so one failing step skipped every
// step after it. Real app in Chromium: each key family gets null and the
// opposite container, then boot, Today and every tab are checked.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-corrupt-shape.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};

// Lists, then objects (the opposite container is the wrong shape for each).
const LISTS = ['grocery-list', 'progress-photo-index', 'weight-log', 'bp-log', 'glucose-log', 'measurements-log', 'sleep-log',
  'coach-log', 'injury-log', 'resting-regions', 'week-archive', 'food-favorites', 'my-supplements', 'coach-chat-history', 'activity-dates',
  'foodlog:2026-11-02', 'custom-foods', 'saved-meals', 'ex:strength:d1:0'];
const OBJECTS = ['week-progress:strength', 'food-usage-counts', 'user-profile', 'workout:2026-11-02:strength:d1', 'workout-time:2026-11-02', 'resting-regions-since'];
const CASES = [];
for(const k of LISTS) CASES.push([k, 'null'], [k, '{"a":1}']);
for(const k of OBJECTS) CASES.push([k, 'null'], [k, '[1,2]']);
const VIEWS = ['log', 'analysis', 'history', 'care', 'coach', 'learn', 'today'];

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

async function bootWith(browser, origin, key, value){
  const seed = {};
  for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
  if(key) seed[NS + key] = value;
  const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e).slice(0, 120)));
  await page.clock.setFixedTime(Date.parse('2026-11-02T23:10:00Z'));
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  const booted = await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 15000}).then(() => true).catch(() => false);
  const exercises = await page.evaluate(() => document.querySelectorAll('#todayView .exercise').length).catch(() => -1);
  for(const v of VIEWS){
    await page.evaluate(v => { try{ showView(v); }catch(e){ setTimeout(() => { throw e; }); } }, v).catch(() => {});
    await page.waitForTimeout(150);
  }
  await context.close();
  return {booted, exercises, errors};
}

test('a wrong-shaped value in any key family: boot finishes, Today has its exercises, every tab opens without an error', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const base = await bootWith(browser, origin, null);
    assert.ok(base.booted && base.exercises > 0, 'anchor: the clean fixture boots with exercises (' + JSON.stringify(base) + ')');
    assert.deepStrictEqual(base.errors, [], 'anchor: the clean fixture opens every tab without an error');
    const bad = [];
    for(const [key, value] of CASES){
      const r = await bootWith(browser, origin, key, value);
      // A wrong-shaped value reads as empty, so the reference is the same key holding an
      // empty value (no activity history is an earlier block week: one set fewer, say).
      let want = base.exercises;
      if(r.exercises !== want) want = (await bootWith(browser, origin, key, LISTS.includes(key) ? '[]' : '{}')).exercises;
      if(!r.booted || r.exercises !== want || !(r.exercises > 0) || r.errors.length) bad.push(`${key}=${value}: booted ${r.booted}, exercises ${r.exercises}/${want}, ${r.errors.join(' | ')}`);
    }
    assert.deepStrictEqual(bad, [], bad.length + ' of ' + CASES.length + ' cases broke:\n  ' + bad.join('\n  '));
  }finally{ await browser.close(); server.close(); }
});

test('anchor: the stored-list loaders read through readStoredList (real calls), with no JSON.parse of their own', ()=>{
  const assert = require('assert');
  const { readIndexSource, extractFunction } = require('./testHelpers.js');
  const src = readIndexSource();
  for(const f of ['loadGroceryList', 'getPhotoIndex', 'fetchAllWeightEntries', 'fetchBPEntries', 'fetchGlucoseEntries', 'fetchAllMeasurements', 'fetchSleepEntries', 'getCoachLog', 'getInjuryLog', 'getRestingRegions', 'getWeekArchive']){
    const body = extractFunction(src, f).replace(/\/\/.*$/gm, '');
    assert.ok(/readStoredList\(/.test(body) && !/JSON\.parse/.test(body), f + ' reads through readStoredList');
  }
});

// Boot with one step made to throw: the page is served with a throw at the top of
// that function (the real app otherwise).
async function bootThrowing(fnName){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'history', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', async r => {
      const u = r.request().url();
      if(!u.startsWith(origin) && !u.startsWith('data:')) return r.abort();
      if(new URL(u).pathname.endsWith('/index.html')){
        const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
        const head = `async function ${fnName}(){`;
        if(html.split(head).length !== 2) throw new Error('anchor: ' + head + ' once');
        return r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: html.replace(head, head + ` throw new Error('test: ${fnName} fails');`)});
      }
      return r.continue();
    });
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && (BOOT_MARKS.initEnd || BOOT_MARKS.initError), null, {timeout: 15000}).catch(() => {});
    await page.waitForTimeout(300);
    return await page.evaluate(() => ({initEnd: BOOT_MARKS.initEnd != null, initError: BOOT_MARKS.initError != null, stepErrors: BOOT_MARKS.stepErrors || [],
      view: document.getElementById('historyView') ? document.getElementById('historyView').style.display : null}));
  }finally{ await browser.close(); server.close(); }
}

test('ENG-8: a tail step that throws is noted, and the steps after it still run (the saved view opens, boot ends)', async (assert)=>{
  const r = await bootThrowing('loadFavorites');
  assert.deepStrictEqual(r.stepErrors, ['favorites: test: loadFavorites fails']);
  assert.strictEqual(r.initEnd, true, 'boot reaches its end');
  assert.notStrictEqual(r.view, 'none', 'restoreActiveView (after the failing step) still ran: History is open');
});

test('ENG-8: a step before the tail that throws marks initError instead of vanishing', async (assert)=>{
  const r = await bootThrowing('loadWeightUnit');
  assert.strictEqual(r.initError, true);
  assert.strictEqual(r.initEnd, false);
});

test('ENG-8: a step started without waiting (the food log) that rejects is noted too', async (assert)=>{
  const r = await bootThrowing('loadFoodLog');
  assert.ok(r.stepErrors.includes('food log: test: loadFoodLog fails'), JSON.stringify(r.stepErrors));
  assert.strictEqual(r.initEnd, true);
});

run();
