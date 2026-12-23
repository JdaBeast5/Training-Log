'use strict';
// v3.863 (QA-1, QA review 2026-12-22): the distance box on the cover and in every
// exercise's inline logger said "m", but what's typed there is read in the
// distance unit (mi or km) and stored as metres. 5 under "m" was stored as
// 8046.72 (5 miles). The label now names the unit. Real app in Chromium.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-distance-label.js');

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

// Running, Day 1 (Easy Run on the cover). Optionally switches the unit in Settings.
async function easyRun(unit, {switchTo = null} = {}){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02', [NS + 'active-program']: 'running', [NS + 'active-day:running']: 'd1', [NS + 'distance-unit-pref']: unit});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-02T23:10:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    if(switchTo){
      await page.evaluate(u => { const sel = document.getElementById('distanceUnitSelect'); sel.value = u; sel.dispatchEvent(new Event('change')); }, switchTo);
      await page.waitForTimeout(300);
    }
    const labels = await page.evaluate(() => {
      const cover = document.querySelector('#upNext .up-next-field[data-field="distance"]');
      const inline = [...document.querySelectorAll('.ex-logger .up-next-field[data-field="distance"]')];
      // Fill each block's inline logger the way opening it does.
      document.querySelectorAll('.exercise-block').forEach(b => { try{ renderExerciseLogger(b); }catch(e){} });
      const filled = inline.filter(l => !l.hidden);
      return {program: activeProgram, coverName: (document.querySelector('#upNext .cover-lift-name, #upNext .up-next-name') || {}).textContent || '',
        coverShown: !!cover && !cover.hidden, cover: cover && cover.querySelector('small').textContent, coverAria: cover && cover.querySelector('input').getAttribute('aria-label'),
        inline: filled.map(l => l.querySelector('small').textContent), inlineAria: filled.map(l => l.querySelector('input').getAttribute('aria-label')),
        sheet: (document.getElementById('setSheetDistanceUnit') || {}).textContent};
    });
    // review: a second render with the same row (renderSetChips does this after any log) keeps the unit.
    const inlineAriaAfter = await page.evaluate(() => { document.querySelectorAll('.exercise-block').forEach(b => { try{ renderExerciseLogger(b); }catch(e){} });
      return [...document.querySelectorAll('.ex-logger .up-next-field[data-field="distance"]')].filter(l => !l.hidden).map(l => l.querySelector('input').getAttribute('aria-label')); });
    // Log 5 and 30 min from the cover.
    await page.evaluate(() => { const d = document.getElementById('upNextDistance'); d.value = '5'; d.dispatchEvent(new Event('input', {bubbles: true}));
      const r = document.querySelector('#upNext .up-next-field[data-field="reps"] input'); r.value = '30'; r.dispatchEvent(new Event('input', {bubbles: true})); });
    await page.evaluate(() => document.getElementById('upNextLog').click());
    await page.waitForTimeout(600);
    const stored = await page.evaluate(() => { const out = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(/^trainingLog_usr1:ex:running:/.test(k)) out.push([k, localStorage.getItem(k)]); } return out; });
    const dist = stored.map(([, v]) => { try{ const e = JSON.parse(v); const last = e[e.length - 1]; return last && last.sets && last.sets.find(s => s && s.distance != null); }catch(e){ return null; } }).filter(Boolean)[0] || null;
    return {labels, dist, errors, inlineAriaAfter};
  }finally{ await browser.close(); server.close(); }
}

test('miles: the cover\'s and the inline loggers\' distance boxes say "mi", and 5 is stored as 5 miles in metres, as before', async (assert)=>{
  const r = await easyRun('mi');
  assert.strictEqual(r.labels.program, 'running', 'anchor: Running');
  assert.strictEqual(r.labels.coverShown, true, 'anchor: the cover shows a distance box');
  assert.strictEqual(r.labels.cover, 'mi');
  assert.match(r.labels.coverAria, / in mi$/);
  assert.ok(r.labels.inline.length >= 1 && r.labels.inline.every(t => t === 'mi'), 'inline loggers: ' + JSON.stringify(r.labels.inline));
  assert.ok(r.labels.inlineAria.every(a => / in mi$/.test(a)), 'inline aria-labels: ' + JSON.stringify(r.labels.inlineAria));
  assert.ok(r.inlineAriaAfter.length >= 1 && r.inlineAriaAfter.every(a => / in mi$/.test(a)), 'review: still named after a re-render: ' + JSON.stringify(r.inlineAriaAfter));
  assert.ok(r.dist, 'a distance was logged');
  assert.ok(Math.abs(r.dist.distance - 8046.72) < 0.01, 'stored in metres: ' + r.dist.distance);
  assert.deepStrictEqual(r.errors, []);
});

test('kilometres: the boxes say "km", and 5 is stored as 5000', async (assert)=>{
  const r = await easyRun('km');
  assert.strictEqual(r.labels.cover, 'km');
  assert.ok(r.labels.inline.every(t => t === 'km'), JSON.stringify(r.labels.inline));
  assert.ok(Math.abs(r.dist.distance - 5000) < 0.01, 'stored: ' + r.dist.distance);
});

test('switching the unit in Settings relabels the cover without a reload', async (assert)=>{
  const r = await easyRun('mi', {switchTo: 'km'});
  assert.strictEqual(r.labels.cover, 'km');
  assert.match(r.labels.coverAria, / in km$/);
  assert.ok(!/ in mi in km/.test(r.labels.coverAria), 'the unit isn\'t appended twice: ' + r.labels.coverAria);
});

run();
