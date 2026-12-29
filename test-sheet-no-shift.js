'use strict';
// v3.928 (UX-136, owner: "The settings shift things around for some reason").
// Upright on the Duo, opening a sheet moved Today behind it: the cover
// re-measured under iOS's scroll lock, and the tab bar jumped 82pt when the
// fixed layer shrank from lvh to svh.
//  1. jsdom, the real foldY / syncFoldAcross: record fold-fits, --fold-push and
//     --fold-at; lock the page (scroll-locked) and let iOS report innerHeight 951
//     and a probe of 475.5 -> 434.5; nothing changes; unlock, still nothing.
//     Sabotage: measuring the fold again under the lock fails. (UX-130 keeps the
//     fold from before the lock rather than returning early, so a cover that
//     changes behind a sheet is still laid out; this is the card's check.)
//  2. CSSOM: standalone and upright only, the tab bar is anchored from the top in
//     100lvh, every scroll-lock layer is 100lvh tall, the bottom sheets paint the
//     band, the floating rows keep beside the bar; no scroll-locked rule moves it.
//  3. Chromium at 669x869 (fold 475.5): Log and the chips have the same rects
//     with Settings open and closed.
const fs = require('fs'), path = require('path'), http = require('http');
// v3.973 (UX-145): the standalone lvh rules sit under body:not(.lvh-untrusted) (checked in test-lvh-trust.js); matched here without it.
const lvhNorm = sel => String(sel).replace(/:not\(\.lvh-untrusted\)/g, '');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-sheet-no-shift.js');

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

const { extractFunction, readIndexSource } = require('./testHelpers.js');
const { JSDOM } = require('jsdom');
const SRC = readIndexSource();
const CSS = [...SRC.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const FNS = ['foldY', 'syncFoldAcross'].map(f => extractFunction(SRC, f));

function upright(fns = FNS){
  const { window } = new JSDOM(`<!doctype html><body class="today-cover"><div id="upNext"><div class="cover-log">Log</div><div class="cover-chips" style="order:3">chips</div></div></body>`, { runScripts: 'outside-only' });
  let ih = 869; Object.defineProperty(window, 'innerHeight', {get: () => ih}); window.__setIH = v => { ih = v; };
  window.matchMedia = () => ({matches: true});
  window.document.body.style.setProperty('--fold-y', '475.5px');
  window.__probe = 475.5;
  const rect = (top, h) => ({top, bottom: top + h, left: 0, right: 0, width: 0, height: h});
  window.HTMLElement.prototype.getBoundingClientRect = function(){
    if(this.id === 'foldProbe') return rect(0, window.__probe);
    if(this.id === 'upNext') return rect(100, 500);
    if(this.classList.contains('cover-log')){ const c = this.parentNode, p = c.classList.contains('fold-fits') ? (parseFloat(c.style.getPropertyValue('--fold-push')) || 0) : 0; return rect(244 + p, 56); }
    return rect(0, 0);
  };
  window.HTMLElement.prototype.getClientRects = function(){ return [this.getBoundingClientRect()]; };
  window.eval(SRC.match(/const FOLD_ACROSS_QUERY = '[^']*';/)[0] + '\n' + fns.join('\n'));
  return window;
}
const snap = w => { const c = w.document.getElementById('upNext'); return {fits: c.classList.contains('fold-fits'), push: c.style.getPropertyValue('--fold-push'), at: c.style.getPropertyValue('--fold-at')}; };
function lockCycle(w){
  w.syncFoldAcross();
  const before = snap(w);
  w.document.body.classList.add('scroll-locked'); w.document.body.style.top = '0px'; w.__setIH(951); w.__probe = 434.5; // what iOS reports under the lock
  w.syncFoldAcross();
  const locked = snap(w);
  w.document.body.classList.remove('scroll-locked'); w.document.body.style.top = ''; w.__setIH(869); w.__probe = 475.5;
  w.syncFoldAcross();
  return {before, locked, after: snap(w)};
}

test('1: a sheet opening and closing (innerHeight 869 -> 951 under the lock) leaves fold-fits, --fold-push and --fold-at unchanged', assert => {
  const r = lockCycle(upright());
  assert.ok(r.before.fits, 'anchor: it fits');
  assert.deepStrictEqual(r.locked, r.before, 'locked');
  assert.deepStrictEqual(r.after, r.before, 'unlocked');
});

test('1 (sabotage): measuring the fold again under the lock changes the cover', assert => {
  const site = 'locked && syncFoldAcross.fold ? syncFoldAcross.fold : (syncFoldAcross.fold = foldY())';
  assert.strictEqual(FNS[1].split(site).length - 1, 1, 'anchor: one site');
  const r = lockCycle(upright([FNS[0], FNS[1].replace(site, 'foldY()')]));
  assert.notDeepStrictEqual(r.locked, r.before);
});

function rules(){
  const { window } = new JSDOM(`<!doctype html><style>${CSS}</style>`);
  const out = [];
  const walk = (list, media) => { for(const r of list){ if(r.cssRules && !r.selectorText) walk(r.cssRules, r.media ? r.media.mediaText : media); else out.push({r, media}); } };
  walk(window.document.styleSheets[0].cssRules, '');
  return out;
}

test('2: standalone, upright and open, the bar and every lock layer are placed in 100lvh; the sheets paint the band; floating rows keep beside the bar; no scroll-locked rule moves the bar', assert => {
  const R = rules();
  const sa = R.filter(x => /display-mode: standalone/.test(x.media));
  const bar = sa.find(x => lvhNorm(x.r.selectorText) === 'body.fold-across .nav-pills:not([hidden])');
  assert.ok(bar, 'the upright bar rule (standalone)');
  assert.match(bar.r.style.getPropertyValue('top'), /100lvh/);
  assert.strictEqual(bar.r.style.getPropertyValue('bottom'), 'auto');
  const layers = sa.find(x => /^body\.fold-across :is\(/.test(lvhNorm(x.r.selectorText)) && x.r.style.getPropertyValue('height') === '100lvh');
  assert.ok(layers, 'the sheets\' layers are 100lvh, upright');
  // Every overlay class the scroll lock knows (SCROLL_LOCK_OVERLAYS' elements), plus the set sheet's scrim.
  const ids = SRC.match(/const SCROLL_LOCK_OVERLAYS = \[([\s\S]*?)\];/)[1].match(/'([A-Za-z]+)'/g).map(x => x.slice(1, -1));
  const classes = new Set(ids.map(id => (SRC.match(new RegExp('id="' + id + '"[^>]*class="([^" ]+)') ) || SRC.match(new RegExp('class="([^" ]+)[^"]*"[^>]*id="' + id + '"')) || [])[1]).filter(Boolean));
  assert.ok(classes.size >= 7, 'anchor: the lock overlays\' classes (' + [...classes] + ')');
  for(const c of [...classes, 'set-sheet-scrim', 'routine-builder']) assert.ok(layers.r.selectorText.includes('.' + c), '.' + c + ' is in the 100lvh list'); // the routine builder also sets the lock (anyOverlayOpen)
  for(const x of sa) assert.match(x.r.selectorText, /fold-across|open-posture/, 'every standalone rule here is a Duo rule: ' + x.r.selectorText);
  // v3.930: the open posture collapses the same way under the lock (the owner's sideways photos: 587 locked, 669 unlocked).
  const rail = sa.find(x => lvhNorm(x.r.selectorText) === 'body.open-posture .nav-pills:not([hidden])');
  assert.ok(rail && rail.r.style.getPropertyValue('top') === '0px' && rail.r.style.getPropertyValue('height') === '100lvh', 'open: the rail runs 100lvh from the top');
  const cog = sa.find(x => lvhNorm(x.r.selectorText) === 'body.open-posture .wrap > header .settings-cog');
  assert.ok(cog && /100lvh/.test(cog.r.style.getPropertyValue('top')) && cog.r.style.getPropertyValue('bottom') === 'auto', 'open: the rail\'s cog is anchored from the top');
  const openLayers = sa.find(x => /^body\.open-posture :is\(/.test(lvhNorm(x.r.selectorText)) && x.r.style.getPropertyValue('height') === '100lvh');
  assert.ok(openLayers, 'open: the sheets\' layers are 100lvh');
  for(const c of [...classes, 'set-sheet-scrim', 'routine-builder']) assert.ok(openLayers.r.selectorText.includes('.' + c), 'open: .' + c + ' is in the 100lvh list');
  const openSheet = sa.find(x => lvhNorm(x.r.selectorText) === 'body.open-posture.scroll-locked .set-sheet');
  assert.ok(openSheet && /100lvh - 100svh/.test(openSheet.r.style.getPropertyValue('bottom')), 'open: locked, the floating set sheet keeps its place');
  const openAbove = sa.find(x => lvhNorm(x.r.selectorText) === 'body.open-posture.scroll-locked > :not(.wrap)');
  assert.ok(openAbove && /safe-area-inset-bottom/.test(openAbove.r.style.getPropertyValue('--above-bar')) && !/nav-rail-h/.test(openAbove.r.style.getPropertyValue('--above-bar')), 'open: locked, --above-bar is the inset + 12px less the band (not the side rail\'s height)');
  const openSizes = sa.find(x => lvhNorm(x.r.selectorText) === 'body.open-posture :is(.sub-modal-sheet, .calendar-modal-sheet, .coach-fab-panel)');
  assert.ok(openSizes && /100lvh/.test(openSizes.r.style.getPropertyValue('max-height')), 'open: the sheets are sized in lvh, as their layers');
  const wrap = sa.find(x => /^:root body\.open-posture:has\(.*\) \.wrap$/.test(lvhNorm(x.r.selectorText)));
  assert.ok(wrap && wrap.r.style.getPropertyValue('height') === '100lvh', 'open: the two-page tab is 100lvh tall');
  const finish = sa.find(x => lvhNorm(x.r.selectorText) === 'body.open-posture .finish-sheet > .sub-modal-sheet');
  assert.ok(finish && /100lvh/.test(finish.r.style.getPropertyValue('height')), 'open: the finish sheet\'s height in lvh');
  const moves = R.filter(x => /scroll-locked/.test(x.r.selectorText || '') && /nav-pills/.test(lvhNorm(x.r.selectorText)) && (x.r.style.getPropertyValue('top') || x.r.style.getPropertyValue('bottom')));
  assert.deepStrictEqual(moves.map(x => x.r.selectorText), [], 'no scroll-locked rule moves the bar');
  const panel = sa.find(x => lvhNorm(x.r.selectorText) === 'body.fold-across .settings-modal .settings-panel');
  assert.ok(panel && /calc\(100lvh - 100svh\)/.test(panel.r.style.getPropertyValue('box-shadow')), 'the upright Settings sheet paints the band under it');
  const above = sa.find(x => lvhNorm(x.r.selectorText) === 'body.fold-across.scroll-locked > :not(.wrap)'); // v3.932: not .wrap (its bottom pages size from --above-bar)
  assert.ok(above && /100lvh - 100svh/.test(above.r.style.getPropertyValue('--above-bar')), 'locked, the floating rows\' --above-bar follows the bar');
});

let shared = null;
test('3: Chromium 669x869, fold 475.5: Log and the chips stay put while Settings opens and closes', async assert => {
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext({viewport: {width: 669, height: 869}, deviceScaleFactor: 1, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
      document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'body.fold-across{--fold-y:475.5px !important}'; document.head.appendChild(st); }); }, seed());
    const page = await context.newPage();
    await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 82, right: 0, bottom: 34, left: 0}});
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(FROZEN_NOW);
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => syncFoldAcross()); await settle(page);
    const RECTS = () => { const r = s => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return [b.top, b.bottom, b.left, b.right].map(v => Math.round(v * 10) / 10); };
      return {log: r('#upNextLog'), chips: r('#upNextChips'), bar: r('.nav-pills'), fits: document.getElementById('upNext').classList.contains('fold-fits')}; };
    const closed = await page.evaluate(RECTS);
    assert.ok(closed.fits, 'anchor: the two pages');
    await page.click('#settingsCog'); await page.waitForSelector('#settingsOverlay.active'); await page.waitForTimeout(700);
    assert.ok(await page.evaluate(() => document.body.classList.contains('scroll-locked')), 'anchor: the page is locked');
    assert.deepStrictEqual(await page.evaluate(RECTS), closed, 'Settings open: nothing behind it moved');
    await page.click('#settingsClose'); await page.waitForTimeout(700);
    assert.deepStrictEqual(await page.evaluate(RECTS), closed, 'closed again: the same');
    assert.deepStrictEqual(errors, []);
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

run();
