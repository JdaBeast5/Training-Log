'use strict';
// v3.937 (UX-140): upright on the Duo, the finish sheet and the weekly recap are a
// stacked spread: the result (.sheet-page-l) is the top page, to 12px above the fold,
// and what's next with Share/Done (.sheet-page-r) the bottom page, from 12px under it.
// Finish drops the plate picture in the best-set card upright only (owner's pick).
//  1. The stylesheet as written: the upright rules exist (a 24px gap, the two
//     pages, the plate picture dropped under fold-across) and the phone's rules are
//     unchanged (.sheet-page display:contents, .finish-card display:none).
//  2. Chromium 669x869 (fold 475.5), dark and light, finish and recap: nothing on
//     463.5-487.5, the top page ends at or above 463.5 and the bottom page starts at
//     or below 487.5, Share and Done are on screen; finish's plate picture is hidden
//     upright and shows on the phone (402x874). Sabotage: a copy without the 24px
//     gap puts the bottom page on the fold.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-upright-finish-spread.js');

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

const CHECK = (fold) => {
  const lo = fold - 12, hi = fold + 12, hits = [];
  const visible = el => { for(let e = el; e && e !== document.documentElement; e = e.parentElement){ const cs = getComputedStyle(e); if(cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false; } return true; };
  const clipped = (el, rc) => { let r = {l: rc.left, r: rc.right, t: rc.top, b: rc.bottom}; for(let e = el.parentElement; e && e !== document.body; e = e.parentElement){ const cs = getComputedStyle(e); if(cs.overflowX !== 'visible' || cs.overflowY !== 'visible'){ const c = e.getBoundingClientRect(); r = {l: Math.max(r.l, c.left), r: Math.min(r.r, c.right), t: Math.max(r.t, c.top), b: Math.min(r.b, c.bottom)}; } } return r; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for(let n = walker.nextNode(); n; n = walker.nextNode()){ if(!n.nodeValue.trim() || !n.parentElement || !visible(n.parentElement)) continue; range.selectNodeContents(n);
    for(const rc of range.getClientRects()){ const c = clipped(n.parentElement, rc); if(c.r - c.l < 1 || c.b - c.t < 3) continue; if(c.b > lo && c.t < hi){ hits.push('text ' + n.nodeValue.trim().slice(0, 20)); break; } } }
  for(const el of document.querySelectorAll('button, a[href], input, select, textarea')){ if(!el.getClientRects().length || !visible(el)) continue; const c = clipped(el, el.getBoundingClientRect()); if(c.r - c.l < 1 || c.b - c.t < 1) continue; if(c.b > lo && c.t < hi) hits.push('target ' + (el.id || el.className || el.tagName)); }
  const tok = v => { const t = document.createElement('div'); t.style.background = v; document.body.appendChild(t); const c = getComputedStyle(t).backgroundColor; t.remove(); return c; };
  const composer = document.querySelector('#coachView .coach-chat-input-row');
  const day = document.getElementById('historyDayCard'), month = document.getElementById('historyHeatmapGrid');
  const sec = document.querySelector('.wrap > .posture-split:not([style*="none"]) > .split-secondary');
  const pages = {docScroll: document.scrollingElement.scrollHeight, h: innerHeight, secBottom: sec ? sec.getBoundingClientRect().bottom : null, secScrolls: sec ? getComputedStyle(sec).overflowY : null};
  return {pages, across: document.body.classList.contains('fold-across'), hits, surface: tok('var(--surface-1)'), ground: tok('var(--ground)'),
    composer: composer && composer.getClientRects().length ? composer.getBoundingClientRect().bottom : null,
    day: day && day.getClientRects().length ? day.getBoundingClientRect().top : null, month: month && month.getClientRects().length ? month.getBoundingClientRect().top : null};
};



async function done(){ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
const GAP = "display:flex; flex-direction:column; gap:24px; padding:0; border:0; border-radius:0;";

test('1: the stylesheet as written: the upright rules exist and the phone rules are unchanged', assert => {
  const block = SRC.slice(SRC.indexOf('/* v3.937 (UX-140)'), SRC.indexOf('/* v3.928 (UX-136): opening a sheet'));
  assert.ok(block.length > 200, 'anchor: the v3.937 block');
  assert.strictEqual(SRC.split(GAP).length - 1, 1, 'one 24px gap, in that block');
  assert.ok(block.includes(GAP), 'the gap is the upright block\'s');
  assert.ok(/body\.fold-across \.finish-sheet \.sheet-page-l\{[^}]*height:calc\(var\(--fold-y, 50%\) - 12px\)/.test(block), 'the top page ends 12px above the fold');
  assert.ok(/body\.fold-across \.finish-sheet \.sheet-page-r\{[^}]*flex:1 1 auto/.test(block), 'the bottom page fills the rest');
  assert.ok(block.includes('body.fold-across #finishBest > :not(.finish-best-label):not(.finish-best-fig):not(.finish-best-was){display:none;}'), 'the plate picture dropped upright only');
  assert.ok(SRC.includes('  .sheet-page{display:contents;}') && SRC.includes('  .finish-card{display:none;}'), 'the phone rules are as they were');
});

async function openSheet(vp, kind, scheme, insets){
  const page = await openView(vp, 'today', scheme, insets);
  await page.evaluate(async kind => {
    if(kind === 'finish') openFinishSheet(await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram));
    else openRecapSheet(await weeklyRecapModel(dateKeyMinusDays(mondayOf(getTodayKey()), 7)));
  }, kind);
  await page.waitForSelector(kind === 'finish' ? '#finishSheet.active' : '#recapSheet.active', {timeout: 10000});
  await page.waitForTimeout(700); await settle(page);
  return page;
}
const GEOM = kind => { const sheet = document.getElementById(kind === 'finish' ? 'finishSheet' : 'recapSheet');
  const l = sheet.querySelector('.sheet-page-l').getBoundingClientRect(), r = sheet.querySelector('.sheet-page-r').getBoundingClientRect();
  const on = el => { if(!el || !el.getClientRects().length) return false; const b = el.getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= 0 && b.height > 0; };
  const best = document.getElementById('finishBest'); const pic = best && [...best.children].find(c => !c.matches('.finish-best-label, .finish-best-fig, .finish-best-was'));
  return {lBottom: l.bottom, rTop: r.top, rBottom: r.bottom, h: innerHeight, share: on(sheet.querySelector('.finish-share:not(.finish-photo)')), done: on(sheet.querySelector('.finish-done')),
    pic: pic ? getComputedStyle(pic).display !== 'none' : null}; };

test('2: upright, finish and recap are a stacked spread: off the fold, Share and Done on screen; the plate picture upright only', async assert => {
  for(const scheme of ['dark', 'light']) for(const kind of ['finish', 'recap']){
    const label = `${scheme} ${kind}`;
    const page = await openSheet({width: 669, height: 869}, kind, scheme);
    const g = await page.evaluate(GEOM, kind);
    const c = await page.evaluate(CHECK, FOLD);
    assert.ok(c.across, label + ': anchor, upright');
    assert.deepStrictEqual(c.hits, [], label + ': nothing on 463.5-487.5');
    assert.ok(g.lBottom <= FOLD - 12 + 0.5, `${label}: the top page ends at ${g.lBottom}`);
    assert.ok(g.rTop >= FOLD + 12 - 0.5 && g.rBottom <= g.h + 0.5, `${label}: the bottom page runs ${g.rTop}-${g.rBottom}`);
    assert.ok(g.share && g.done, `${label}: Share (${g.share}) and Done (${g.done}) on screen`);
    if(kind === 'finish') assert.strictEqual(g.pic, false, label + ': the plate picture is dropped upright');
    assert.deepStrictEqual(page.errors, [], label + ': no page errors');
    await page.done();
  }
  const phone = await openSheet({width: 402, height: 874}, 'finish', 'dark', null);
  const p = await phone.evaluate(GEOM, 'finish');
  assert.strictEqual(p.pic, true, 'the phone keeps the plate picture');
  await phone.done();
});

test('2 (sabotage): a copy without the 24px gap puts the bottom page on the fold', async assert => {
  TRANSFORM = t => t.replace(GAP, GAP.replace('gap:24px; ', ''));
  try{
    const page = await openSheet({width: 669, height: 869}, 'finish', 'dark');
    const g = await page.evaluate(GEOM, 'finish');
    assert.ok(g.rTop < FOLD + 12 - 0.5, `the bottom page starts at ${g.rTop}, on the fold`);
    await page.done();
  }finally{ TRANSFORM = null; await done(); }
});

run();
