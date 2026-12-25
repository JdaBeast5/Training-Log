'use strict';
// v3.920 (UX-128, owner 2026-12-25: portrait "Top and bottom pages"). The Duo
// held upright is one column with the fold running across it at half the
// screen's height. Today's cover is the top page: Log ends 12px above the
// fold (30px since v3.926, UX-131: no band, the fold is the ground between two pages), and the chips, plate
// stack and the rest go under it (syncFoldAcross). The crease guide draws the
// fold across too.
//
// Real app in Chromium (Playwright), the visual harness's fixture and frozen
// clock (the cover on Bench Press set 3 of 7), DUO_PORT's size and insets.
//  1. 669x951: the top page fits; Log ends 30px above the fold (within 1px; v3.926, UX-131);
//     no text is drawn within 12px of the fold; the chips and plate stack
//     start below it; nothing is painted over the fold (UX-131).
//  2. Resting (a set logged on the cover): the same holds; +30 s / Skip rest
//     are on the bottom page.
//  3. Too short for the top page (669x870, the fold at 435): no fold band and
//     no push, the cover as before; it comes back at 951.
//  4. Only the upright Duo's shape: a phone (402x874), the open Duo
//     (951x587) and an iPad mini (744x1133) don't get it.
//  5. The crease guide held upright: three lines across, the solid one at
//     half the height, the others 12px either side.
//
// Sabotage (by hand): drop the fold-fits .cover-log margin rule and 1 and 2
// fail; make syncFoldAcross ignore the fit (push < 0 allowed) and 3 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-duo-fold-across.js');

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
const PORT = {width: 669, height: 951}, PORT_INS = {top: 82, right: 0, bottom: 34, left: 0};
const FOLD = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
const STATE = () => {
  const card = document.getElementById('upNext'), log = document.getElementById('upNextLog');
  const mid = innerHeight / 2, lo = mid - 12, hi = mid + 12, hits = [];
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT), range = document.createRange();
  for(let n = walker.nextNode(); n; n = walker.nextNode()){
    if(!n.nodeValue.trim()) continue;
    range.selectNodeContents(n);
    for(const rc of range.getClientRects()) if(rc.height > 2 && rc.bottom > lo && rc.top < hi){ hits.push(n.nodeValue.trim().slice(0, 20)); break; }
  }
  const top = sel => { const el = card.querySelector(sel); return el && el.getClientRects().length ? el.getBoundingClientRect().top : null; };
  const cs = getComputedStyle(card);
  return {fold: mid, on: document.body.classList.contains('fold-across'), fits: card.classList.contains('fold-fits'),
    push: card.style.getPropertyValue('--fold-push'), at: card.style.getPropertyValue('--fold-at'),
    logBottom: log.getBoundingClientRect().bottom, hits, chips: top('.cover-chips'), bar: top('.cover-bar'), restBtns: top('.cover-rest-actions'),
    bg: cs.backgroundImage, resting: card.classList.contains('is-resting')};
};

test('criterion 1: upright, the top page fits: Log ends 30px above the fold (v3.926, UX-131), nothing drawn on it, the chips and plate stack below it', async (assert)=>{
  const page = await open(PORT, PORT_INS);
  await page.evaluate(FOLD);
  const s = await page.evaluate(STATE);
  assert.ok(s.on && s.fits, 'anchor: the fold layout is on and the top page fits');
  assert.ok(Math.abs(s.logBottom - (s.fold - 30)) <= 1, `Log ends 30px above the fold (${s.logBottom}, fold ${s.fold})`); // v3.926 (UX-131): 18 inside the top page
  assert.deepStrictEqual(s.hits, [], 'no text within 12px of the fold');
  assert.ok(s.chips >= s.fold + 12 && s.bar >= s.fold + 12, `the chips (${s.chips}) and plate stack (${s.bar}) start under the fold`);
  assert.strictEqual(s.bg, 'none', 'no stripe painted over the fold (v3.926, UX-131: two pages, the fold is the gap)');
  assert.strictEqual(s.at, Math.round(s.fold) + 'px', 'at the fold (the cover starts at the page top)');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 2: resting, the same: Log above the fold, +30 s / Skip rest below it', async (assert)=>{
  const page = await open(PORT, PORT_INS);
  await page.click('#upNextLog');
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(FOLD);
  const s = await page.evaluate(STATE);
  assert.ok(s.resting, 'anchor: resting');
  assert.ok(s.fits, 'the top page fits resting');
  assert.ok(Math.abs(s.logBottom - (s.fold - 30)) <= 1, `Log ends 30px above the fold (${s.logBottom})`); // v3.926 (UX-131)
  assert.deepStrictEqual(s.hits, []);
  assert.ok(s.restBtns >= s.fold + 12, `+30 s / Skip rest on the bottom page (${s.restBtns})`);
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 3: too short for the top page, no band and no push; back at full height', async (assert)=>{
  const page = await open({width: 669, height: 870}, PORT_INS);
  await page.evaluate(FOLD);
  const s = await page.evaluate(STATE);
  assert.ok(s.on, 'anchor: the shape matches (860+ tall)');
  assert.strictEqual(s.fits, false, 'the rows don\'t fit above 435 - 12');
  assert.strictEqual(s.push, '', 'no push');
  assert.doesNotMatch(s.bg, /linear-gradient/, 'no band');
  await page.setViewportSize(PORT);
  await page.waitForTimeout(300);
  assert.strictEqual((await page.evaluate(STATE)).fits, true, 'at 951 it fits again');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 4: only the upright Duo\'s shape: not a phone, not the open Duo, not an iPad mini', async (assert)=>{
  for(const vp of [{width: 402, height: 874}, {width: 951, height: 587}, {width: 744, height: 1133}]){
    const page = await open(vp);
    await page.evaluate(FOLD);
    const s = await page.evaluate(STATE);
    assert.strictEqual(s.on, false, `${vp.width}x${vp.height}: off`);
    assert.strictEqual(s.fits, false);
    assert.deepStrictEqual(page.errors, []);
    await page.done();
  }
});

test('criterion 5: the crease guide held upright draws the fold across: solid at half the height, dashed 12px either side', async (assert)=>{
  const page = await open(PORT, PORT_INS);
  const g = await page.evaluate(() => { showCreaseGuide(); const lines = [...document.querySelectorAll('#creaseGuide > i')];
    return lines.map(i => ({across: i.classList.contains('across'), mid: i.classList.contains('crease-mid'), top: Math.round(i.getBoundingClientRect().top), w: Math.round(i.getBoundingClientRect().width)})); });
  assert.strictEqual(g.length, 3);
  assert.ok(g.every(l => l.across && l.w === 669), 'three lines across the screen');
  assert.deepStrictEqual(g.map(l => l.top), [476, 464, 488], 'at the fold (475.5) and 12px either side');
  assert.ok(g[0].mid);
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
