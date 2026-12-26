'use strict';
// v3.929 (UX-137, owner: "Check the other pages as well, not just today tab").
// Upright on the Duo, every sheet is the bottom page, as Settings is: full width,
// its top 12px under the fold, its content scrolling; the coach sheet takes that
// height so its composer stays at the foot; the set sheet's Save stays in view.
//  1. CSSOM: under fold-across the four sheet families' max-height references
//     --fold-y and max-width is none; the coach panel has a height and no
//     min-height; Save is sticky; finish and recap are left out.
//  2. Chromium 669x869 (fold 475.5): the coach sheet, a lift's history, Search,
//     More and the set sheet start at 487.5 or below and are 669 wide; Save and
//     the composer are on screen without scrolling.
//  3. A phone (402) keeps the 520 / 560 sheets.
//  Sabotage (a served copy without the coach panel's height rule): 2 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-upright-sheets.js');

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


const { JSDOM } = require('jsdom');
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CSS = [...SRC.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const FOLD = 475.5;

test('1: CSSOM: the sheet families are full width with their top under --fold-y; the coach panel has a height; Save is sticky; finish/recap excluded', assert => {
  const { window } = new JSDOM(`<!doctype html><style>${CSS}</style>`);
  const R = []; const walk = l => { for(const r of l){ if(r.cssRules && !r.selectorText) walk(r.cssRules); else R.push(r); } }; walk(window.document.styleSheets[0].cssRules);
  const fam = R.find(r => /^body\.fold-across :is\(\.sub-modal-overlay:not\(\.finish-sheet\) \.sub-modal-sheet, \.calendar-modal-sheet, \.coach-fab-panel, \.set-sheet\)$/.test(r.selectorText));
  assert.ok(fam, 'the families rule (finish sheets excluded by :not(.finish-sheet))');
  assert.strictEqual(fam.style.getPropertyValue('max-width'), 'none');
  assert.match(fam.style.getPropertyValue('max-height'), /var\(--fold-y/);
  const coach = R.find(r => r.selectorText === 'body.fold-across .coach-fab-panel');
  assert.ok(coach && /var\(--fold-y/.test(coach.style.getPropertyValue('height')) && coach.style.getPropertyValue('min-height') === '0px', 'the coach panel: a height from the fold, no min-height');
  const save = R.find(r => r.selectorText === 'body.fold-across .set-sheet .set-sheet-save');
  assert.ok(save && save.style.getPropertyValue('position') === 'sticky');
});

let shared = null;
async function openPage(vp){
  if(!shared){ const { chromium } = require('playwright'); const server = await serve(); shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: vp, deviceScaleFactor: 1, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(({s, fold}) => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = `body.fold-across{--fold-y:${fold}px !important}`; document.head.appendChild(st); }); }, {s: seed(), fold: FOLD});
  const page = await context.newPage();
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  page.done = () => context.close();
  return page;
}
const OPEN = {
  chat: async p => { await p.click('#coachFab'); await p.waitForSelector('#coachFabModal.active'); return '#coachFabModal .coach-fab-panel'; },
  exhistory: async p => { await p.evaluate(() => document.querySelector('#exerciseList .ex-history-btn').click()); await p.waitForSelector('#exHistoryOverlay.active'); return '#exHistoryOverlay .sub-modal-sheet'; },
  search: async p => { await p.click('#globalSearchBtn'); await p.waitForSelector('#globalSearchOverlay.active'); return '#globalSearchOverlay .sub-modal-sheet'; },
  more: async p => { await p.click('#navMore'); await p.waitForSelector('#navMoreOverlay.active'); return '#navMoreOverlay .sub-modal-sheet'; },
  setsheet: async p => { await p.locator('#upNextChips .cover-chip.is-done:visible').first().click(); await p.waitForSelector('#setSheet.open'); return '#setSheet'; },
};
async function measure(vp, name){
  const page = await openPage(vp);
  try{
    const sel = await OPEN[name](page); await page.waitForTimeout(700);
    const m = await page.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect();
      const on = el => { if(!el) return null; const b = el.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; };
      return {top: r.top, w: r.width, across: document.body.classList.contains('fold-across'), save: on(document.getElementById('setSheetSave')), composer: on(document.querySelector('#coachFabModal textarea, #coachFabModal input'))}; }, sel);
    m.errors = page.errors; return m;
  }finally{ await page.done(); }
}

test('2: Chromium 669x869, fold 475.5: each sheet starts 12px under the fold or lower, full width; Save and the composer in view', async assert => {
  for(const name of Object.keys(OPEN)){
    const m = await measure({width: 669, height: 869}, name);
    assert.ok(m.across, name + ': anchor, upright');
    assert.ok(m.top >= FOLD + 12 - 0.5, `${name}: top ${m.top} at or under ${FOLD + 12}`);
    assert.strictEqual(m.w, 669, name + ': full width');
    if(name === 'setsheet') assert.strictEqual(m.save, true, 'Save in view without scrolling');
    if(name === 'chat') assert.strictEqual(m.composer, true, 'the composer in view, at the foot');
    assert.deepStrictEqual(m.errors, [], name + ': no page errors');
  }
});

test('3: a phone (402x874) keeps the 520 sheets and the 560 set sheet', async assert => {
  assert.strictEqual((await measure({width: 402, height: 874}, 'more')).w <= 402, true, 'anchor: the More sheet fits the phone');
  const page = await openPage({width: 402, height: 874});
  const mw = await page.evaluate(() => [getComputedStyle(document.querySelector('#navMoreOverlay .sub-modal-sheet')).maxWidth, getComputedStyle(document.getElementById('setSheet')).maxWidth, getComputedStyle(document.querySelector('.coach-fab-panel')).maxWidth]);
  assert.deepStrictEqual(mw, ['520px', '560px', '520px']);
  await page.done();
});

test('sabotage: without the coach panel\'s height rule, its top crosses the fold', async assert => {
  const rule = 'body.fold-across .coach-fab-panel{height:calc(100% - var(--fold-y, 50%) - 12px); min-height:0;}';
  TRANSFORM = t => t.replace(rule, '');
  try{
    assert.strictEqual(SRC.split(rule).length - 1, 1, 'anchor: one rule');
    const m = await measure({width: 669, height: 869}, 'chat');
    assert.ok(m.top < FOLD + 12 - 0.5, `the coach sheet's top (${m.top}) is above the fold line again`);
  }finally{ TRANSFORM = null; if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
});

run();
