'use strict';
// v3.935 (UX-142): from 560 wide (not unfolded), Progress's jump rail bleeds to the
// screen's edges, its first chip on the column's edge, as the cover does (it bled to
// the 640 column's edges only). Upright on the Duo the rail is in Progress's bottom
// page (UX-138b), which is the screen's width so the rail isn't clipped there.
// Real page, Chromium, the fixture:
//  1. 669x869 upright and 744x1133 (a small tablet): the rail spans 0 to the screen's
//     width and its first chip's left is the first card's left.
//  2. 402x874: pixel-identical to a copy without the change. Sabotage: that copy at
//     669 and 744 fails 1.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-progress-rail-bleed.js');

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
// The copy without the change: the two v3.935 rule sets taken out.
const OLD = t => {
  const a = t.replace(/    \/\* v3\.935 \(UX-142\): Progress's jump rail bleeds[\s\S]*?\n    \}\n/, '');
  const b = a.replace(/;\n    margin-left:calc\(\(var\(--gutter-l\) \+ var\(--wrap-side-margin, 0px\)\) \* -1\);[^\n]*\n    padding-left:[^\n]*\} \/\* v3\.935 \(UX-142\)[^\n]*/, ';}');
  return b.replace(/  \/\* v3\.935 \(UX-142\): so the bottom page[^\n]*\n  body\.fold-across #analysisView\.posture-split > \.split-secondary\{[^\n]*\n[^\n]*\n/, '');
};
const MEASURE = () => { const r = document.getElementById('analysisIndex'), b = r.getBoundingClientRect(), chip = r.querySelector('button, a');
  const card = [...document.querySelectorAll('#analysisView .card')].find(c => c.getClientRects().length && c.id !== 'analysisFirstRun');
  return {w: innerWidth, left: b.left, right: b.right, chip: chip && chip.getBoundingClientRect().left, content: card && card.getBoundingClientRect().left, across: document.body.classList.contains('fold-across'), shown: getComputedStyle(r).display !== 'none'}; };
async function measure(vp, insets){ const page = await openView(vp, 'analysis', 'dark', insets); const m = await page.evaluate(MEASURE); await page.done(); return m; }
const CASES = [[{width: 669, height: 869}, undefined, 'upright Duo'], [{width: 744, height: 1133}, null, 'small tablet']];

test('1: at 669 upright and 744, the rail spans the screen and its first chip is on the column', async assert => {
  for(const [vp, ins, label] of CASES){
    const m = await measure(vp, ins);
    assert.ok(m.shown && m.chip != null && m.content != null, label + ': anchor, a rail with chips and a card');
    if(label === 'upright Duo') assert.ok(m.across, label + ': anchor, upright');
    assert.ok(Math.abs(m.left) <= 0.5 && Math.abs(m.right - m.w) <= 0.5, `${label}: the rail spans 0-${m.w} (${m.left}-${m.right})`);
    assert.ok(Math.abs(m.chip - m.content) <= 0.5, `${label}: the first chip (${m.chip}) is on the column (${m.content})`);
  }
});

test('2: 402 is pixel-identical to the copy without the change', async assert => {
  const shot = async () => { const page = await openView({width: 402, height: 874}, 'analysis', 'dark', null); const png = await page.screenshot(); await page.done(); return png; };
  const now = await shot();
  TRANSFORM = OLD;
  try{
    const SRC_OLD = OLD(SRC);
    assert.ok(!SRC_OLD.includes('v3.935 (UX-142)') && SRC_OLD.length < SRC.length, 'anchor: the copy has none of the change');
    const old = await shot();
    assert.ok(now.equals(old), 'pixel-identical at 402');
  }finally{ TRANSFORM = null; }
});

test('1 (sabotage): the copy without the change fails at 669 and 744', async assert => {
  TRANSFORM = OLD;
  try{
    for(const [vp, ins, label] of CASES){
      const m = await measure(vp, ins);
      assert.ok(!(Math.abs(m.left) <= 0.5 && Math.abs(m.right - m.w) <= 0.5 && Math.abs(m.chip - m.content) <= 0.5), `${label}: the old rail fails (${JSON.stringify(m)})`);
    }
  }finally{ TRANSFORM = null; await done(); }
});

run();
