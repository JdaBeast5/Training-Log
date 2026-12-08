'use strict';
// v3.793 (UX-109): on a short screen, Log stays above the tab bar with the
// cover's fields open and a warm-up pending. UX-67's short-screen rule
// (@media (max-height: 700px)) moved only the chips and the caution under the
// band; the fields wrap and the warm-up line now go there too (order:3).
//
// Real app in Chromium (Playwright), as the visual harness drives it: the
// harness's fixture (tools/visual/fixture.json) with Bench not started and
// warm-ups on, the harness's frozen clock, Today at scroll 0. The fields are
// opened through the app's own setCoverAdjust. Measured: #upNextLog's bottom
// against the tab bar's top (.nav-pills), and elementFromPoint at Log's centre.
//
// Criteria: 1. 466x678 (the Duo's front screen), fields open, warm-up pending;
// 2. 320x568, and 466x678 with the fields closed; 3. above 700 px tall the
// cover's order is unchanged (402x874: the fields and warm-up line before the band).
//
// Sabotage: remove the new order:3, and criterion 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-cover-short-screen.js');

const ROOT = __dirname;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};

function seed(){
  const s = {};
  for(const [k, v] of Object.entries(FIX)) s[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  s[NS + 'active-view'] = 'today';
  s[NS + 'weekly-recap-seen'] = '2026-11-02';
  s[NS + 'week-streak-last-celebrated'] = '8';
  // Bench not started today (the harness's BENCH_NOT_STARTED): the ramp is pending.
  s[NS + 'ex:strength:d1:0'] = JSON.stringify(JSON.parse(FIX[NS + 'ex:strength:d1:0']).filter(e => e.date !== '2026-11-02'));
  return s;
}
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// The harness's settle: the DOM quiet for 400 ms (at most 8 s), fonts loaded,
// animations finished. A fixed wait measured before the fonts once (a flaky pass).
async function settle(page){
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(resolve => {
    let timer = null;
    const done = () => { obs.disconnect(); clearTimeout(cap); resolve(); };
    const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 400); });
    obs.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
    timer = setTimeout(done, 400);
    const cap = setTimeout(done, 8000);
  }));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { for(const a of document.getAnimations()){ try{ a.finish(); }catch(e){} } });
}

let shared = null;
async function setup(){
  if(shared) return shared;
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  shared = {server, browser, origin: `http://127.0.0.1:${server.address().port}`};
  return shared;
}
async function measure({width, height, fieldsOpen}){
  const { browser, origin } = await setup();
  const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1, hasTouch: true, colorScheme: 'light',
    reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => {
    try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
      sessionStorage.setItem('launch-played', '1'); }catch(e){}
  }, seed());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  const g = await page.evaluate(open => {
    setCoverAdjust(open);
    for(const a of document.getAnimations()){ try{ a.finish(); }catch(e){} }
    window.scrollTo(0, 0);
    for(const el of document.querySelectorAll('*')) if(el.scrollTop) el.scrollTop = 0;
    return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => {
      const log = document.getElementById('upNextLog').getBoundingClientRect();
      const bar = document.querySelector('.nav-pills').getBoundingClientRect();
      const hit = document.elementFromPoint(log.left + log.width / 2, log.top + log.height / 2);
      const kids = [...document.getElementById('upNext').children].filter(c => getComputedStyle(c).display !== 'none');
      const orderOf = sel => { const el = document.querySelector(sel); return el ? getComputedStyle(el).order : null; };
      r({logBottom: log.bottom, logTop: log.top, barTop: bar.top, hitIsLog: !!hit && (hit.id === 'upNextLog' || hit.closest('#upNextLog') !== null),
        warmup: !document.getElementById('coverWarmup').hidden, fieldsOpen: document.getElementById('upNextFieldsWrap').classList.contains('open'),
        label: document.getElementById('upNextLabel').textContent,
        order: {fields: orderOf('#upNextFieldsWrap'), warmup: orderOf('#coverWarmup'), chips: orderOf('#upNextChips'), log: orderOf('.cover-log')}, n: kids.length});
    })));
  }, fieldsOpen);
  await context.close();
  g.errors = errors;
  return g;
}
const where = g => `Log ${g.logTop.toFixed(1)}-${g.logBottom.toFixed(1)}, tab bar ${g.barTop.toFixed(1)}`;

test('criterion 1: 466x678, fields open, warm-up pending: Log ends at or above the tab bar, and is what a tap at its centre hits', async (assert)=>{
  const g = await measure({width: 466, height: 678, fieldsOpen: true});
  assert.ok(g.warmup && g.fieldsOpen, 'anchor: a warm-up pending and the fields open');
  assert.strictEqual(g.label, 'Warm-up 1 of 4', 'anchor: the harness fixture\'s Bench ramp');
  assert.ok(g.logBottom <= g.barTop + 0.5, where(g));
  assert.ok(g.hitIsLog, 'elementFromPoint at Log\'s centre: ' + where(g));
  assert.deepStrictEqual(g.errors, []);
});
test('criterion 2: the same at 320x568 (fields open), and at 466x678 with the fields closed', async (assert)=>{
  for(const s of [{width: 320, height: 568, fieldsOpen: true}, {width: 466, height: 678, fieldsOpen: false}]){
    const g = await measure(s);
    assert.ok(g.warmup && g.fieldsOpen === s.fieldsOpen, 'anchor: ' + JSON.stringify(s));
    assert.ok(g.logBottom <= g.barTop + 0.5, JSON.stringify(s) + ': ' + where(g));
    assert.ok(g.hitIsLog, JSON.stringify(s) + ': ' + where(g));
  }
});
test('criterion 3: above 700 px tall (402x874) the order is unchanged: the fields and warm-up line before the band, the chips too', async (assert)=>{
  const g = await measure({width: 402, height: 874, fieldsOpen: true});
  assert.deepStrictEqual(g.order, {fields: '1', warmup: '0', chips: '1', log: '2'});
  const short = await measure({width: 466, height: 678, fieldsOpen: true});
  assert.deepStrictEqual(short.order, {fields: '3', warmup: '3', chips: '3', log: '2'}, 'anchor: the short-screen order');
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
