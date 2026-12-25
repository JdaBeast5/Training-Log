'use strict';
// v3.926 (UX-131, owner 2026-12-25: "Yes, go with the two pages design"). Held
// upright, Today's cover is two pages and the fold is the gap between them. The
// top page is the cover card (#upNext::before) ending 12px above the fold with
// the card's bottom corners, Log 18px inside it. Nothing is painted on the fold
// (the 24px stripe is gone). The bottom page's rows start 12px under the fold,
// on the ground, in the Quiet cover palette.
//  CSSOM: the fold-fits card has no background (no gradient); ::before is
//  --fold-at - 12px tall with --radius-card bottom corners; the bottom rows
//  resolve --on-cover to --text. jsdom: syncFoldAcross's push has the extra 18.
//  Sabotage: the gradient back, or the 18 dropped, fails.
//  Chromium at the device's 669x869, the fold at 475.5 (as the harness), dark
//  and light, ready / resting / Quiet / warm-up: Log ends <= 446.5; the pixel
//  on the fold mid-screen is the ground; at fold - 14 the corner (x 10) is the
//  ground and the middle (x 334) the top page's field; the first chip starts at
//  487.5 or below; the rows under the fold are in the text colour. A phone (402) keeps the card's own background.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-duo-two-pages.js');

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

const zlib = require('zlib');
const { extractFunction, readIndexSource } = require('./testHelpers.js');
const { JSDOM } = require('jsdom');
const SRC = readIndexSource();
const CSS = [...SRC.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const FOLD_PX = 475.5;
const BENCH_NOT_STARTED = JSON.stringify(JSON.parse(FIX[NS + 'ex:strength:d1:0']).filter(e => e.date !== '2026-11-02'));

function rules(css = CSS){
  const { window } = new JSDOM(`<!doctype html><style>${css}</style>`);
  const out = [];
  const walk = list => { for(const r of list){ if(r.cssRules && !r.selectorText) walk(r.cssRules); else out.push(r); } };
  walk(window.document.styleSheets[0].cssRules);
  return out;
}

test('CSSOM: the fold-fits card paints no background of its own, the top page is ::before (--fold-at - 12px, --radius-card bottom corners), the bottom rows take --text', assert => {
  const R = rules();
  const card = R.filter(r => r.selectorText === 'body.fold-across #upNext.fold-fits');
  assert.strictEqual(card.length, 1, 'anchor: one rule');
  assert.match(card[0].style.getPropertyValue('background'), /^none$|^none /, 'background none');
  assert.ok(!R.some(r => /fold-fits/.test(r.selectorText || '') && /linear-gradient/.test(r.style.cssText)), 'no gradient on any fold-fits rule');
  const before = R.filter(r => r.selectorText === 'body.fold-across #upNext.fold-fits::before');
  assert.strictEqual(before.length, 1);
  assert.strictEqual(before[0].style.getPropertyValue('height'), 'calc(var(--fold-at) - 12px)');
  assert.strictEqual(before[0].style.getPropertyValue('border-radius'), '0 0 var(--radius-card) var(--radius-card)');
  const rows = R.find(r => /fold-fits > :is\(\.cover-chips/.test(r.selectorText || ''));
  assert.ok(rows, 'the bottom-page rows rule');
  assert.strictEqual(rows.style.getPropertyValue('--on-cover').trim(), 'var(--text)');
  assert.strictEqual(R.filter(r => r.selectorText === 'body.fold-across #upNext.fold-fits::after')[0].style.getPropertyValue('height'), '42px', 'the bottom page starts 18 + 24 under Log');
});

// jsdom: the real foldY and syncFoldAcross, the probe at 475.5, the cover at 100, Log's natural foot at 300.
function upright(fns, grow = 0){
  const { window } = new JSDOM(`<!doctype html><body class="today-cover"><div id="upNext"><div class="cover-log">Log</div></div></body>`, { runScripts: 'outside-only' });
  Object.defineProperty(window, 'innerHeight', {value: 869});
  window.matchMedia = () => ({matches: true});
  window.document.body.style.setProperty('--fold-y', FOLD_PX + 'px'); // standalone, upright (v3.925)
  const rect = (top, h) => ({top, bottom: top + h, left: 0, right: 0, width: 0, height: h});
  window.HTMLElement.prototype.getBoundingClientRect = function(){
    if(this.id === 'foldProbe') return rect(0, FOLD_PX);
    if(this.id === 'upNext') return rect(100, 500);
    if(this.classList.contains('cover-log')){ const card = this.parentNode, push = card.classList.contains('fold-fits') ? (parseFloat(card.style.getPropertyValue('--fold-push')) || 0) : 0; return rect(244 + grow + push, 56); }
    return rect(0, 0);
  };
  window.HTMLElement.prototype.getClientRects = function(){ return [this.getBoundingClientRect()]; };
  window.eval(SRC.match(/const FOLD_ACROSS_QUERY = '[^']*';/)[0] + '\n' + fns.join('\n'));
  return window;
}
const FNS = ['foldY', 'syncFoldAcross'].map(f => extractFunction(SRC, f));

test('jsdom: syncFoldAcross pushes Log to 18 inside the top page (fold - 12 - 18)', assert => {
  const w = upright(FNS);
  w.syncFoldAcross();
  assert.strictEqual(w.document.getElementById('upNext').style.getPropertyValue('--fold-push'), Math.round(FOLD_PX - 30 - 300) + 'px');
});

test('jsdom: a taller top page (Log\'s natural foot at 455, between fold - 30 and fold - 12) still fits, with no push: whatever fitted before still fits', assert => {
  const w = upright(FNS, 455 - 300);
  w.syncFoldAcross();
  const card = w.document.getElementById('upNext');
  assert.ok(card.classList.contains('fold-fits'), 'fits');
  assert.strictEqual(card.style.getPropertyValue('--fold-push'), '0px');
  const w2 = upright(FNS, 470 - 300);
  w2.syncFoldAcross();
  assert.ok(!w2.document.getElementById('upNext').classList.contains('fold-fits'), 'past fold - 12 (470) it doesn\'t fit, as before');
});

test('sabotage: the 18 dropped, or the stripe back, fails the checks above', assert => {
  const site = 'Math.max(0, room - 18)';
  assert.strictEqual(FNS[1].split(site).length - 1, 1, 'anchor: one push site');
  const w = upright([FNS[0], FNS[1].replace(site, 'room')]);
  w.syncFoldAcross();
  assert.notStrictEqual(w.document.getElementById('upNext').style.getPropertyValue('--fold-push'), Math.round(FOLD_PX - 30 - 300) + 'px', 'without the 18 the push differs');
  const cut = 'body.fold-across #upNext.fold-fits{padding-bottom:0; background:none; isolation:isolate; box-shadow:none;}';
  assert.strictEqual(CSS.split(cut).length - 1, 1, 'anchor: one card rule');
  const R = rules(CSS.replace(cut, 'body.fold-across #upNext.fold-fits{padding-bottom:0; background-image:linear-gradient(to bottom, transparent 10px, var(--ground) 10px);}'));
  assert.ok(R.some(r => /fold-fits/.test(r.selectorText || '') && /linear-gradient/.test(r.style.cssText)), 'the stripe back is caught by the no-gradient check');
});

// A 1x1 PNG from page.screenshot({clip}) -> [r, g, b].
function pixel(png){
  let i = 8, idat = [];
  while(i < png.length){ const len = png.readUInt32BE(i), type = png.toString('ascii', i + 4, i + 8); if(type === 'IDAT') idat.push(png.slice(i + 8, i + 8 + len)); i += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  return [raw[1], raw[2], raw[3]];
}
const near = (a, b, tol = 4) => a.every((v, k) => Math.abs(v - b[k]) <= tol);
const rgb = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);

async function openAt(viewport, scheme, extra = {}){
  const { chromium } = require('playwright');
  if(!openAt.shared){ const server = await serve(); openAt.shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = openAt.shared;
  const context = await browser.newContext({viewport, deviceScaleFactor: 1, hasTouch: true, colorScheme: scheme, reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(({s, fold}) => {
    try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
    if(fold) document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = `body.fold-across{--fold-y:${fold}px !important}`; document.head.appendChild(st); });
  }, {s: {...seed(), ...Object.fromEntries(Object.entries(extra.storage || {}).map(([k, v]) => [NS + k, v]))}, fold: extra.fold || null});
  const page = await context.newPage();
  if(extra.insets) await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets: extra.insets});
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.evaluate(() => syncFoldAcross());
  await settle(page);
  page.done = () => context.close();
  return page;
}
const DEVICE = {width: 669, height: 869}, INS = {top: 82, right: 0, bottom: 34, left: 0};
const CASES = [
  ['ready', {}],
  ['resting', {rest: true}],
  ['Quiet', {storage: {'cover-style': 'quiet'}}],
  ['warm-up', {storage: {'ex:strength:d1:0': BENCH_NOT_STARTED}}],
];

test('Chromium 669x869, fold 475.5, dark and light, ready / resting / Quiet / warm-up: Log inside the top page, the fold is ground, the corner rounds, the chips start under the fold', async assert => {
  try{
    for(const scheme of ['dark', 'light']) for(const [name, opt] of CASES){
      const label = `${scheme} ${name}`;
      const page = await openAt(DEVICE, scheme, {insets: INS, fold: FOLD_PX, storage: opt.storage});
      if(opt.rest){ await page.click('#upNextLog'); await page.waitForTimeout(600); await page.evaluate(() => window.scrollTo(0, 0)); await page.evaluate(() => syncFoldAcross()); await settle(page); }
      const g = await page.evaluate(() => {
        const card = document.getElementById('upNext'), chip = card.querySelector('.cover-chips .cover-chip');
        const probe = document.createElement('div'); probe.style.background = 'var(--ground)'; document.body.appendChild(probe);
        const ground = getComputedStyle(probe).backgroundColor; probe.remove();
        return {fits: card.classList.contains('fold-fits'), resting: card.classList.contains('is-resting'), quiet: document.body.classList.contains('cover-quiet'),
          log: document.getElementById('upNextLog').getBoundingClientRect().bottom, chip: chip && chip.getClientRects().length ? chip.getBoundingClientRect().top : null,
          ground, field: getComputedStyle(card, '::before').backgroundColor, scrollY,
          // The bottom page's ink: the row under the fold reads in the page's text colour (on the ground), not the field's.
          ink: (() => { const t = document.createElement('div'); t.style.color = 'var(--text)'; document.body.appendChild(t); const v = getComputedStyle(t).color; t.remove(); return v; })(),
          below: [...document.querySelectorAll(card.classList.contains('is-resting') ? '#coverRestAdd, #coverRestSkip, #coverSteppers .cover-step-label, #upNextChips' : '#upNextChips, #upNextBar .cover-bar-cap')].filter(e => e.getClientRects().length).map(e => [e.id || e.className, getComputedStyle(e).color])};
      });
      assert.ok(g.fits && g.scrollY === 0, label + ': anchor, the top page fits, at the top');
      if(opt.rest) assert.ok(g.resting, label + ': anchor, resting');
      if(name === 'Quiet') assert.ok(g.quiet, label + ': anchor, Quiet');
      assert.ok(g.log <= FOLD_PX - 30 + 1, `${label}: Log ends at ${g.log}, inside the top page`);
      assert.ok(g.chip == null || g.chip >= FOLD_PX + 12, `${label}: the first chip starts at ${g.chip}, under the fold`);
      const at = async (x, y) => pixel(await page.screenshot({clip: {x, y, width: 1, height: 1}}));
      assert.ok(near(await at(334, 475), rgb(g.ground)), `${label}: the fold (334, 475) is the ground ${g.ground}: ${await at(334, 475)}`);
      assert.ok(near(await at(10, FOLD_PX - 14), rgb(g.ground)), `${label}: the corner (10, fold - 14) is the ground: ${await at(10, FOLD_PX - 14)}`);
      assert.ok(near(await at(334, FOLD_PX - 14), rgb(g.field)), `${label}: (334, fold - 14) is the top page's field ${g.field}: ${await at(334, FOLD_PX - 14)}`);
      assert.ok(g.below.length >= 2, label + ': anchor, rows under the fold measured (' + g.below.length + ')');
      for(const [what, color] of g.below) assert.strictEqual(color, g.ink, `${label}: ${what} under the fold is in the text colour`);
      assert.deepStrictEqual(page.errors, [], label + ': no page errors');
      await page.done();
    }
  }finally{ if(openAt.shared){ await openAt.shared.browser.close(); openAt.shared.server.close(); openAt.shared = null; } }
});

test('a phone (402x874) keeps the cover card\'s own background (no fold, no ::before)', async assert => {
  try{
    const page = await openAt({width: 402, height: 874}, 'light');
    const p = await page.evaluate(() => { const c = document.getElementById('upNext'); return {across: document.body.classList.contains('fold-across'), bg: getComputedStyle(c).backgroundColor, before: getComputedStyle(c, '::before').content}; });
    assert.strictEqual(p.across, false, 'anchor: not the fold layout');
    assert.ok(p.bg !== 'rgba(0, 0, 0, 0)' && p.bg !== 'transparent', 'the card paints its field: ' + p.bg);
    assert.ok(p.before === 'none' || p.before === 'normal', 'no ::before card: ' + p.before);
    await page.done();
  }finally{ if(openAt.shared){ await openAt.shared.browser.close(); openAt.shared.server.close(); openAt.shared = null; } }
});

run();
