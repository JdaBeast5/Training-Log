'use strict';
// v3.923 (UX-129, owner 2026-12-25: "Settings docked to a page"). Settings was
// a 400px card from the corner: on the open Duo held sideways, Done sat under
// the clock column; held upright it crossed the fold. Now it docks to a page.
//
// Real app in Chromium (Playwright), the visual harness's fixture, the Duo's
// sizes and insets (CDP), Settings opened from the cog.
//  1. Open, sideways (951x587, insets 0/84/34/0): the panel is the right page:
//     its left edge 12px past the fold or more, its right edge clear of the
//     84px clock column, its top and foot 12px inside the safe area; Done is
//     inside it and tappable (elementFromPoint).
//  2. Upright (669x951, insets 82/0/34/0): the panel is the bottom page: it
//     starts 12px under the fold (within 1px) and runs to the foot; full width;
//     Done is inside it and tappable.
//  3. A phone (402x874) keeps its bottom sheet: full width, to the foot, its
//     height up to 88vh (unchanged).
//  Each: Done closes it.
//
// Sabotage (by hand): drop the open-posture .settings-modal rule and 1 fails;
// drop body.fold-across .settings-panel's height and 2 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-duo-settings-page.js');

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
// The harness's settle: the DOM quiet for 400 ms (at most 8 s), fonts loaded, animations finished.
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
  await page.evaluate(() => { for(const a of document.getAnimations()){ try{ a.finish(); }catch(e){} } });
}
let shared = null;
async function open(viewport, insets){
  if(!shared){
    const { chromium } = require('playwright');
    const server = await serve();
    shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`};
  }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport, deviceScaleFactor: 1, hasTouch: true, isMobile: false, colorScheme: 'light',
    reducedMotion: 'no-preference', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => {
    try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
      sessionStorage.setItem('launch-played', '1'); }catch(e){}
  }, seed());
  const page = await context.newPage();
  // The Duo's safe-area insets, before the page loads (the visual harness's --duo way).
  if(insets) await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets});
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  page.done = () => context.close();
  return page;
}
async function openSettings(page){
  await page.click('#settingsCog');
  await page.waitForSelector('#settingsOverlay.active', {timeout: 10000});
  await page.waitForTimeout(600);
  return page.evaluate(() => {
    const r = document.querySelector('#settingsOverlay .settings-panel').getBoundingClientRect();
    const d = document.getElementById('settingsClose').getBoundingClientRect();
    const hit = document.elementFromPoint(d.left + d.width / 2, d.top + d.height / 2);
    return {W: innerWidth, H: innerHeight, l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height,
      done: {l: d.left, r: d.right, t: d.top, b: d.bottom}, doneHit: !!hit && hit.closest('#settingsClose') !== null,
      open: document.body.classList.contains('open-posture'), across: document.body.classList.contains('fold-across')};
  });
}
async function closes(page){
  await page.click('#settingsClose');
  await page.waitForTimeout(600);
  return page.evaluate(() => !document.getElementById('settingsOverlay').classList.contains('active'));
}

test('criterion 1: open sideways, Settings is the right page: past the fold, clear of the clock column', async (assert)=>{
  const page = await open({width: 951, height: 587}, {top: 0, right: 84, bottom: 34, left: 0});
  const s = await openSettings(page);
  assert.ok(s.open, 'anchor: open posture');
  assert.ok(s.l >= s.W / 2 + 12 - 0.5, `left edge ${s.l} is 12px past the fold (${s.W / 2}) or more`);
  assert.ok(s.r <= s.W - 84 + 0.5, `right edge ${s.r} clear of the clock column (${s.W - 84})`);
  assert.ok(Math.abs(s.t - 12) <= 1 && Math.abs(s.b - (s.H - 34 - 12)) <= 1, `top ${s.t} and foot ${s.b} 12px inside the safe area`);
  assert.ok(s.done.l >= s.l && s.done.r <= s.r && s.done.r <= s.W - 84, 'Done inside the panel, clear of the clock');
  assert.ok(s.doneHit, 'Done is tappable');
  assert.ok(await closes(page), 'Done closes it');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 2: upright, Settings is the bottom page: 12px under the fold to the foot, full width', async (assert)=>{
  const page = await open({width: 669, height: 951}, {top: 82, right: 0, bottom: 34, left: 0});
  const s = await openSettings(page);
  assert.ok(s.across && !s.open, 'anchor: the upright Duo, not open posture');
  assert.ok(Math.abs(s.t - (s.H / 2 + 12)) <= 1, `top ${s.t} is 12px under the fold (${s.H / 2})`);
  assert.ok(Math.abs(s.b - s.H) <= 1 && Math.abs(s.w - s.W) <= 1, `to the foot (${s.b}) and full width (${s.w})`);
  assert.ok(s.done.t >= s.H / 2 + 12 && s.doneHit, 'Done below the fold and tappable');
  assert.ok(await closes(page), 'Done closes it');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 3: a phone keeps its bottom sheet', async (assert)=>{
  const page = await open({width: 402, height: 874});
  const s = await openSettings(page);
  assert.ok(!s.open && !s.across, 'anchor: neither posture');
  assert.ok(Math.abs(s.w - 402) <= 1 && Math.abs(s.b - 874) <= 1, `full width (${s.w}), to the foot (${s.b})`);
  assert.ok(s.h <= 874 * 0.88 + 1 && s.t > 874 * 0.12 - 1, `at most 88vh (${s.h})`);
  assert.ok(s.doneHit, 'Done tappable');
  assert.ok(await closes(page), 'Done closes it');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
