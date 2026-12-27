'use strict';
// v3.940 (UXR-5c): the "8 weeks in a row" milestone banner, shown at launch, comes to
// rest clear of Log set. It was measured once, before the page's header collapsed and
// moved the cover up 48px without resizing it, so on a phone it settled over Log set.
// watchCelebrateCover measures it again when the cover or what sits above it changes
// size, and once the fonts are in.
// Real page, Chromium, the fixture with the 8-week milestone unseen (it opens on load):
//  1. 402x874 and 440x956: from settle to 4 s, while the banner is up, its bottom stays
//     at or above Log set's top.
//  2. Deterministic: with the banner up, the page's header grows 60px (the cover moves
//     without resizing); the banner is measured again, its bottom 8 above Log set.
//     Sabotage: a copy without watchCelebrateCover keeps the old place.
//  (Whether the launch measure lands before the header collapses depends on load, so the
//  sabotage is on 2, not on 1.)
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-celebrate-settles.js');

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
      res.end(path.basename(file) === 'index.html' && TRANSFORM ? Buffer.from(TRANSFORM(buf.toString('utf8'))) : buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
let TRANSFORM = null;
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




const zlib = require('zlib');
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FOLD = 475.5;
function pixel(png){ let i = 8, idat = []; while(i < png.length){ const len = png.readUInt32BE(i), type = png.toString('ascii', i + 4, i + 8); if(type === 'IDAT') idat.push(png.slice(i + 8, i + 8 + len)); i += 12 + len; } const raw = zlib.inflateSync(Buffer.concat(idat)); return [raw[1], raw[2], raw[3]]; }
const near = (a, b, tol = 4) => a.every((v, k) => Math.abs(v - b[k]) <= tol);
const rgb = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);

let shared = null;
async function openView(vp, view, scheme = 'dark', insets = {top: 82, right: 0, bottom: 34, left: 0}){
  if(!shared){ const { chromium } = require('playwright'); const server = await serve(); shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: vp, deviceScaleFactor: 1, hasTouch: true, colorScheme: scheme, reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(({s, fold}) => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = `body.fold-across{--fold-y:${fold}px !important}`; document.head.appendChild(st); }); }, {s: {...seed(), [NS + 'active-view']: view}, fold: FOLD});
  const page = await context.newPage();
  if(insets) await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets});
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.evaluate(() => syncFoldAcross()); await settle(page);
  page.done = () => context.close();
  return page;
}


async function done(){ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
async function timeline(vp){
  const page = await openView(vp, 'today', 'dark', null);
  const t0 = Date.now(), out = [];
  for(const ms of [0, 300, 700, 1200, 2000, 4000]){
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    out.push(await page.evaluate(() => { const b = document.getElementById('celebrateBanner'), l = document.getElementById('upNextLog');
      return {up: b.classList.contains('active'), bannerB: Math.round(b.getBoundingClientRect().bottom), logT: Math.round(l.getBoundingClientRect().top), top: document.body.classList.contains('celebrate-top')}; }));
  }
  await page.done();
  return out;
}
test('1: from settle to 4 s, the milestone banner rests clear of Log set while up (402x874, 440x956)', async assert => {
  for(const vp of [{width: 402, height: 874}, {width: 440, height: 956}]){
    const t = await timeline(vp), label = vp.width + 'x' + vp.height, up = t.filter(x => x.up);
    assert.ok(up.length >= 2, `${label}: anchor, the banner is up for at least two readings (${up.length}; it dismisses itself after its hold)`);
    assert.ok(up.every(x => x.top || x.bannerB <= x.logT), `${label}: the banner's bottom stays at or above Log set's top: ${JSON.stringify(t)}`);
  }
});

// Deterministic: with the banner up, the header grows (the cover moves without resizing);
// the banner is measured again, to its slot right above Log set (8px over it).
async function headerShift(){
  const page = await openView({width: 402, height: 874}, 'today', 'dark', null);
  const r = await page.evaluate(async () => {
    const b = document.getElementById('celebrateBanner'), l = document.getElementById('upNextLog');
    if(!b.classList.contains('active')){ triggerCelebration('flame', 'Test', 'A banner to measure', true, {kind: 'test'}); await new Promise(r => setTimeout(r, 400)); }
    const up = b.classList.contains('active');
    document.querySelector('.wrap > header').style.paddingTop = '60px';
    await new Promise(r => setTimeout(r, 300));
    return {up, bannerB: Math.round(b.getBoundingClientRect().bottom), logT: Math.round(l.getBoundingClientRect().top), top: document.body.classList.contains('celebrate-top')};
  });
  await page.done();
  return r;
}
test('2: with the banner up, the header growing moves it to its slot right above Log set', async assert => {
  const r = await headerShift();
  assert.ok(r.up && !r.top, 'anchor, the banner is up, not at the top: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.bannerB - (r.logT - 8)) <= 2, `measured again: its bottom 8 above Log set (${r.bannerB} vs ${r.logT})`);
});
test('2 (sabotage): a copy without the watcher keeps the old place', async assert => {
  const site = /\(function watchCelebrateCover\(\)\{[\s\S]*?\n\}\)\(\);\n/;
  assert.strictEqual((SRC.match(new RegExp(site.source, 'g')) || []).length, 1, 'anchor: one watcher');
  TRANSFORM = t => t.replace(site, '');
  try{
    const r = await headerShift();
    assert.ok(r.up && Math.abs(r.bannerB - (r.logT - 8)) > 2, 'not measured again: ' + JSON.stringify(r));
  }finally{ TRANSFORM = null; await done(); }
});

run();
