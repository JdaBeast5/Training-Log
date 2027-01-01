'use strict';
// v3.925 (UX-130): held upright, the Duo's glass folds at half the SCREEN's
// height: 50lvh, 475.5 standalone, where innerHeight is 869 (the screen is
// 951). The cover's top page, the crease guide and Settings' bottom page used
// innerHeight / 2 (434.5), 41pt too high. Now one source, --fold-y (50vh, then
// 50lvh), read in JS through #foldProbe by foldY().
//  jsdom, the real functions: syncFoldAcross writes --fold-at and --fold-push
//  from the probe's 475.5, not 434.5; showCreaseGuide draws .crease-mid at
//  475.5; with no measurable probe, innerHeight / 2. Sabotage: innerHeight / 2
//  back in either function fails. CSSOM: --fold-y is 50vh then 50lvh, and the
//  upright Settings panel runs from --fold-y + 12px to the foot.
//  Chromium at the device's 669x869 (lvh can't exceed innerHeight there, so
//  --fold-y is set to the device's 475.5, as the harness does): Log ends at
//  445.5 (v3.926, UX-131: 30 above the fold), Settings' top is 487.5, the crease guide at 475.5.
const fs = require('fs'), path = require('path'), http = require('http');
// v3.973 (UX-145): the standalone lvh rules sit under body:not(.lvh-untrusted) (checked in test-lvh-trust.js); matched here without it.
const lvhNorm = sel => String(sel).replace(/:not\(\.lvh-untrusted\)/g, '');
const { makeRunner, extractFunction, readIndexSource } = require('./testHelpers.js');
const { JSDOM } = require('jsdom');
const { test, run } = makeRunner('test-fold-y.js');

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

const SRC = readIndexSource();
const FNS = ['foldY', 'syncFoldAcross', 'showCreaseGuide'].map(f => extractFunction(SRC, f));
const QUERY = SRC.match(/const FOLD_ACROSS_QUERY = '[^']*';/)[0];

// jsdom: the upright Duo, innerHeight 869 x 669; the cover at 100, Log's natural foot at 300.
function upright(fns = FNS, probeH = 475.5){
  const { window } = new JSDOM(`<!doctype html><body class="today-cover"><div id="upNext"><div class="cover-log">Log</div><div class="cover-chips" style="order:3">chips</div></div></body>`, { runScripts: 'outside-only' });
  Object.defineProperty(window, 'innerHeight', {value: 869}); Object.defineProperty(window, 'innerWidth', {value: 669});
  window.matchMedia = () => ({matches: true});
  window.document.body.style.setProperty('--fold-y', '475.5px'); // standalone, upright: --fold-y is set
  const rect = (top, h) => ({top, bottom: top + h, left: 0, right: 0, width: 0, height: h});
  window.__probeH = probeH; window.__shift = 0; // __shift: the page offset the scroll lock applies to every box
  window.HTMLElement.prototype.getBoundingClientRect = function(){
    const r = this.id === 'foldProbe' ? rect(0, window.__probeH) : rectOf(this);
    return this.id === 'foldProbe' ? r : {...r, top: r.top - window.__shift, bottom: r.bottom - window.__shift};
  };
  function rectOf(el){
    if(el.id === 'upNext') return rect(100, 500);
    if(el.classList.contains('cover-log')){ // as laid out: pushed down by --fold-push once the card fits
      const card = el.parentNode, push = card.classList.contains('fold-fits') ? (parseFloat(card.style.getPropertyValue('--fold-push')) || 0) : 0;
      return rect(244 + push + (window.__grow || 0), 56);
    }
    return rect(0, 0);
  }
  window.HTMLElement.prototype.getClientRects = function(){ return [this.getBoundingClientRect()]; };
  window.eval(QUERY + '\n' + fns.join('\n'));
  return window;
}

test('jsdom: syncFoldAcross places the top page against the glass\'s fold (475.5), not innerHeight / 2 (434.5)', assert => {
  const w = upright();
  w.syncFoldAcross();
  const card = w.document.getElementById('upNext');
  assert.ok(card.classList.contains('fold-fits'), 'anchor: it fits');
  assert.strictEqual(card.style.getPropertyValue('--fold-at'), Math.round(475.5 - 100) + 'px', '--fold-at from 475.5');
  assert.strictEqual(card.style.getPropertyValue('--fold-push'), Math.round(475.5 - 12 - 18 - 300) + 'px', 'Log pushed to 30 above 475.5 (v3.926, UX-131: 18 inside the top page)');
  assert.strictEqual(w.document.querySelectorAll('#foldProbe').length, 1, 'one probe');
  w.syncFoldAcross();
  assert.strictEqual(w.document.querySelectorAll('#foldProbe').length, 1, 'still one after a second call');
});

test('jsdom: a sheet opening (scroll-locked, the page offset by the lock, the probe reading another viewport) leaves fold-fits, --fold-push and --fold-at as they were; closing it too', assert => {
  const w = upright();
  w.syncFoldAcross();
  const card = w.document.getElementById('upNext');
  const snap = () => ({fits: card.classList.contains('fold-fits'), push: card.style.getPropertyValue('--fold-push'), at: card.style.getPropertyValue('--fold-at')});
  const before = snap();
  assert.ok(before.fits, 'anchor: it fits before the sheet opens');
  // Locked from a scroll of 120: the page is position:fixed at top:-120px, scrollY reads 0, and the probe reads 434.5 (iOS's other viewport).
  w.document.body.classList.add('scroll-locked'); w.document.body.style.top = '-120px'; w.__shift = 120; w.__probeH = 434.5;
  w.syncFoldAcross();
  assert.deepStrictEqual(snap(), before, 'while locked, unchanged');
  w.document.body.classList.remove('scroll-locked'); w.document.body.style.top = ''; w.__shift = 0; w.__probeH = 475.5;
  w.syncFoldAcross();
  assert.deepStrictEqual(snap(), before, 'unlocked again, the same');
});

test('jsdom: if the cover changes behind a sheet (Log 40px lower), it is still laid out against the fold from before the lock', assert => {
  const w = upright();
  w.syncFoldAcross();
  const card = w.document.getElementById('upNext');
  const push0 = parseFloat(card.style.getPropertyValue('--fold-push'));
  w.document.body.classList.add('scroll-locked'); w.document.body.style.top = '0px'; w.__probeH = 434.5; w.__grow = 40;
  w.syncFoldAcross();
  assert.strictEqual(parseFloat(card.style.getPropertyValue('--fold-push')), push0 - 40, 'the push follows the cover, against 475.5');
  assert.strictEqual(card.style.getPropertyValue('--fold-at'), '376px');
});

test('jsdom: where --fold-y isn\'t set (a phone, or the Duo in a browser tab), foldY is innerHeight / 2 even with a probe', assert => {
  const w = upright();
  w.document.body.style.removeProperty('--fold-y');
  assert.strictEqual(w.foldY(), 434.5);
});

test('jsdom: showCreaseGuide draws the solid line at 475.5, with the pages\' edges 12 either side', assert => {
  const w = upright();
  w.setTimeout = () => 0;
  w.showCreaseGuide();
  const tops = [...w.document.querySelectorAll('#creaseGuide i.across')].map(i => i.style.top);
  assert.strictEqual(w.document.querySelector('#creaseGuide .crease-mid').style.top, '475.5px');
  assert.deepStrictEqual(tops, ['475.5px', '463.5px', '487.5px']);
});

test('jsdom: with no measurable probe, foldY falls back to innerHeight / 2', assert => {
  const w = upright(FNS, 0);
  assert.strictEqual(w.foldY(), 434.5);
});

test('sabotage: innerHeight / 2 back in syncFoldAcross or showCreaseGuide fails the checks above', assert => {
  for(const [i, name] of [[1, 'syncFoldAcross'], [2, 'showCreaseGuide']]){
    const calls = (FNS[i].match(/foldY\(\)/g) || []).length;
    assert.strictEqual(calls, 1, name + ': anchor, one foldY() call');
    const fns = FNS.slice(); fns[i] = fns[i].replace('foldY()', 'window.innerHeight / 2');
    const w = upright(fns); w.setTimeout = () => 0;
    if(name === 'syncFoldAcross'){ w.syncFoldAcross(); assert.notStrictEqual(w.document.getElementById('upNext').style.getPropertyValue('--fold-at'), '376px', name + ' sabotaged: not 476 - 100'); assert.strictEqual(w.document.getElementById('upNext').style.getPropertyValue('--fold-at'), '335px'); }
    else { w.showCreaseGuide(); assert.strictEqual(w.document.querySelector('#creaseGuide .crease-mid').style.top, '434.5px', name + ' sabotaged: back at 434.5'); }
  }
});

test('CSSOM: --fold-y is 50vh, then 50lvh where supported; the upright Settings panel runs from --fold-y + 12px to the foot, with no 50% height', assert => {
  const css = [...SRC.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const { window } = new JSDOM(`<!doctype html><style>${css}</style>`);
  const rules = [];
  const walk = list => { for(const r of list){ if(r.cssRules && !r.selectorText) walk(r.cssRules); else rules.push(r); } };
  walk(window.document.styleSheets[0].cssRules);
  const at = sel => rules.filter(r => lvhNorm(r.selectorText) === sel);
  const fy = at('body.fold-across').map(r => r.style.getPropertyValue('--fold-y').trim());
  assert.deepStrictEqual(fy, ['50vh', '50lvh'], '--fold-y: 50vh, then 50lvh');
  assert.ok(/@supports \(height: ?1lvh\)\s*\{\s*body\.fold-across(?::not\(\.lvh-untrusted\))?\s*\{\s*--fold-y:\s*50lvh/.test(css), 'the 50lvh one is under @supports (height:1lvh)');
  assert.ok(/@media \(display-mode: standalone\)\s*\{\s*body\.fold-across(?::not\(\.lvh-untrusted\))?\s*\{\s*--fold-y:\s*50vh;\s*\}\s*@supports/.test(css), 'both only standalone (a browser tab keeps half the viewport)');
  const panel = at('body.fold-across .settings-panel');
  assert.strictEqual(panel.length, 1, 'anchor: one rule');
  const st = panel[0].style;
  assert.match(st.getPropertyValue('top'), /^calc\(var\(--fold-y, 50%\) \+ 12px\)$/);
  assert.strictEqual(st.getPropertyValue('bottom'), '0px');
  assert.strictEqual(st.getPropertyValue('position'), 'fixed');
  assert.strictEqual(st.getPropertyValue('height'), 'auto', 'no 50% height');
  assert.ok(!/50%/.test(st.getPropertyValue('height')));
  const probe = at('#foldProbe');
  assert.ok(probe.length === 1 && /var\(--fold-y/.test(probe[0].style.getPropertyValue('height')) && probe[0].style.getPropertyValue('position') === 'fixed', 'the probe is fixed, --fold-y tall');
});

test('Chromium at the device\'s 669x869 with the fold at 475.5: Log ends at 445.5, Settings starts at 487.5, the crease guide at 475.5', async assert => {
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext({viewport: {width: 669, height: 869}, deviceScaleFactor: 1, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => {
      try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // The device's fold: Chromium's lvh is innerHeight, so 50lvh would be 434.5 here.
      document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'body.fold-across{--fold-y:475.5px !important}'; document.head.appendChild(st); });
    }, seed());
    const page = await context.newPage();
    await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 82, right: 0, bottom: 34, left: 0}});
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(FROZEN_NOW);
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => syncFoldAcross()); // the fold changed after the first layout (as 951 to 869 does on the device)
    await settle(page);
    const cover = await page.evaluate(() => ({across: document.body.classList.contains('fold-across'), fold: foldY(), fits: document.getElementById('upNext').classList.contains('fold-fits'),
      log: document.getElementById('upNextLog').getBoundingClientRect().bottom, scrollY}));
    assert.ok(cover.across, 'anchor: the upright Duo');
    assert.strictEqual(cover.fold, 475.5, 'foldY reads --fold-y');
    assert.ok(cover.fits, 'the top page fits above 475.5 (it didn\'t above 434.5)');
    assert.ok(Math.abs(cover.log + cover.scrollY - 445.5) <= 1, `Log ends 30 above the fold (${cover.log + cover.scrollY})`); // v3.926 (UX-131)
    await page.evaluate(() => { showCreaseGuide(); });
    assert.strictEqual(await page.evaluate(() => document.querySelector('#creaseGuide .crease-mid').style.top), '475.5px');
    await page.evaluate(() => document.getElementById('creaseGuide').remove());
    await page.click('#settingsCog');
    await page.waitForSelector('#settingsOverlay.active', {timeout: 10000});
    await page.waitForTimeout(700);
    const s = await page.evaluate(() => { const r = document.querySelector('#settingsOverlay .settings-panel').getBoundingClientRect(); return {t: r.top, b: r.bottom, w: r.width}; });
    assert.ok(Math.abs(s.t - 487.5) <= 1, `Settings' top ${s.t} is 12 under 475.5`);
    assert.ok(Math.abs(s.b - 869) <= 1 && Math.abs(s.w - 669) <= 1, 'to the foot, full width');
    assert.deepStrictEqual(errors, []);
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

run();
