'use strict';
// v3.859 (ENG-3, engineering review 2026-12-22): a PWA left in memory overnight
// and resumed the next day moved its streak and workout, but not the log date.
// selectedLogDate stayed on yesterday, so sets logged there under a "Today"
// label and the rest timer never started. Real app in Chromium, page.clock.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-resume-new-day.js');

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

// Opens at 23:00 on Mon 2 Nov (New York), optionally backdates one day, then the
// phone is put away and the app resumed at 18:00 the next day.
async function overnight({backdate = false, openAt = '2026-11-03T04:00:00Z', resumeAt = '2026-11-03T23:00:00Z', beforeHide = null, logSet = !backdate} = {}){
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
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.install({time: new Date(openAt)}); // default 23:00 Mon 2 Nov, New York
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    const before = await page.evaluate(() => selectedLogDate);
    if(backdate){ await page.evaluate(() => document.getElementById('logDatePrev').click()); }
    if(beforeHide) await beforeHide(page);
    const chosen = await page.evaluate(() => selectedLogDate);
    // Put away; resumed at 18:00 on Tue 3 Nov.
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', {value: 'hidden', configurable: true}); document.dispatchEvent(new Event('visibilitychange')); });
    await page.clock.setSystemTime(new Date(resumeAt));
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', {value: 'visible', configurable: true}); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); });
    await page.clock.runFor(1000);
    const after = await page.evaluate(() => ({
      date: selectedLogDate, today: getTodayKey(), backdating: isBackdating(),
      label: document.getElementById('logDateLabel') ? document.getElementById('logDateLabel').textContent.trim() : null,
      barBackdating: !!document.querySelector('.backdating'),
    }));
    let rest = null;
    if(!backdate){
      // Log the ready set from the cover: today's sets start the rest timer.
      // Tick the warm-up steps, then log the first working set from the cover.
      for(let k = 0; k < 10 && await page.evaluate(() => document.getElementById('upNextLog').textContent) === 'Warm-up done'; k++){ await page.evaluate(() => document.getElementById('upNextLog').click()); await page.clock.runFor(300); }
      await page.evaluate(() => { restTimerEndsAt = null; });
      const btn = await page.evaluate(() => document.getElementById('upNextLog').textContent);
      if(btn !== 'Log set') throw new Error('cover not on a working set: ' + btn);
      await page.evaluate(() => document.getElementById('upNextLog').click());
      await page.clock.runFor(500);
      rest = await page.evaluate(() => restTimerEndsAt);
    }
    return {before, chosen, after, rest, errors};
  }finally{ await browser.close(); server.close(); }
}

test('resumed the next day while on "today": the log date moves to the new today, and a set starts the rest timer', async (assert)=>{
  const r = await overnight();
  assert.strictEqual(r.before, '2026-11-02', 'anchor: opened on Monday');
  assert.strictEqual(r.after.today, '2026-11-03', 'anchor: the clock moved to Tuesday');
  assert.strictEqual(r.after.date, '2026-11-03', 'the log date follows today');
  assert.strictEqual(r.after.backdating, false);
  assert.strictEqual(r.after.barBackdating, false);
  assert.ok(typeof r.rest === 'number' && r.rest > Date.parse('2026-11-03T23:00:00Z') - 1, 'the rest timer runs (' + r.rest + ')');
  assert.deepStrictEqual(r.errors, []);
});

test('a deliberate backdate survives a resume the next day', async (assert)=>{
  const r = await overnight({backdate: true});
  assert.strictEqual(r.chosen, '2026-11-01', 'anchor: backdated to Sunday');
  assert.strictEqual(r.after.date, '2026-11-01', 'still Sunday after the resume');
  assert.strictEqual(r.after.backdating, true);
  assert.deepStrictEqual(r.errors, []);
});

test('review: a session that runs past midnight stays on its day (locked 3 min between sets)', async (assert)=>{
  const r = await overnight({openAt: '2026-11-03T04:50:00Z', resumeAt: '2026-11-03T05:02:00Z', logSet: false}); // 23:50 Mon, then 00:02 Tue
  assert.strictEqual(r.after.today, '2026-11-03', 'anchor: past midnight');
  assert.strictEqual(r.after.date, '2026-11-02', 'the session keeps Monday');
});

test('review: a day picked on purpose after midnight (Today, then Previous) survives a later resume', async (assert)=>{
  const r = await overnight({openAt: '2026-11-03T04:50:00Z', resumeAt: '2026-11-03T08:00:00Z', logSet: false, // 23:50 Mon; picked at 00:10; resumed 03:00 Tue
    beforeHide: async page => {
      await page.clock.setSystemTime(new Date('2026-11-03T05:10:00Z'));
      await page.evaluate(() => { document.getElementById('logDateToday').click(); document.getElementById('logDatePrev').click(); });
    }});
  assert.strictEqual(r.after.date, '2026-11-02', 'still Monday, as picked');
});

// A day of hides, resumes and focus events; returns the log date at the end.
async function sequence(openAt, steps, {schedule = false} = {}){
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
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    await page.clock.install({time: new Date(openAt)});
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    // A routine with a weekday schedule (BL-138): Monday d1, Tuesday d2.
    if(schedule) await page.evaluate(() => { const def = programs[activeProgram]; def.schedule = {mode: 'weekdays', week: ['d1', 'd2', null, null, null, null, null]}; });
    const vis = v => page.evaluate(v => { Object.defineProperty(document, 'visibilityState', {value: v, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }, v);
    for(const st of steps){
      if(st.at) await page.clock.setSystemTime(new Date(st.at));
      if(st.do === 'hide') await vis('hidden');
      if(st.do === 'show') await vis('visible');
      if(st.do === 'focus') await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      await page.clock.runFor(300);
    }
    return await page.evaluate(() => ({date: selectedLogDate, day: activeDay}));
  }finally{ await browser.close(); server.close(); }
}

test('review (v3.861): a short resume just past midnight doesn\'t leave the date stuck; the next long resume that day moves it', async (assert)=>{
  const date = await sequence('2026-11-03T04:50:00Z', [ // 23:50 Mon
    {do: 'hide', at: '2026-11-03T05:05:00Z'}, {do: 'show', at: '2026-11-03T05:10:00Z'}, // 00:05 to 00:10 Tue: the session keeps Monday
    {do: 'hide', at: '2026-11-03T05:30:00Z'}, {do: 'show', at: '2026-11-03T23:00:00Z'}, // 00:30 to 18:00 Tue
  ], {schedule: true});
  assert.strictEqual(date.date, '2026-11-03');
  assert.strictEqual(date.day, 'd2', 'and Tuesday\'s scheduled workout opens (the schedule ran)');
});

test('review (v3.861): a focus past midnight in a session that never hid doesn\'t read an old hide time', async (assert)=>{
  const date = await sequence('2026-11-02T18:00:00Z', [ // 13:00 Mon
    {do: 'hide', at: '2026-11-02T19:00:00Z'}, {do: 'show', at: '2026-11-02T22:00:00Z'}, // hidden 14:00 to 17:00 Mon
    {do: 'focus', at: '2026-11-03T05:20:00Z'}, // 00:20 Tue, still in the session, never hidden since
  ]);
  assert.strictEqual(date.date, '2026-11-02', 'the session keeps Monday');
});

run();
