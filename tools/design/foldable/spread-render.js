'use strict';
// Dev tooling (not loaded by the app). UX-90 (design-vision §10.6 P1): the finish
// sheet and the weekly recap as a two-page spread on the unfolded iPhone Duo.
//
//   node tools/design/foldable/spread-render.js
//
// 1. "Before": the live app (this checkout) at the Duo's open screen, 951x669 CSS
//    px, insets right 84 / bottom 34 (harness.js DUO), DPR 2, dark and light, with
//    the finish sheet and the weekly recap opened the way tools/visual/harness.js
//    opens them (its fixture, frozen clock, seeded random, blocked network). Each
//    state also dumps what the sheet shows (spread-data.json) and the share card
//    each sheet's Share makes (drawStoryCard at 1080x1920, scaled to 540x960) into
//    renders/, so the mock-ups carry the app's real copy and card.
// 2. "After": finish-spread.html and recap-spread.html (?theme=dark|light) at the
//    same geometry, with a crease/inset audit measured in the page.
// 3. The contact sheet: tools/visual/out/ux-90-render-sheet.png.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const D = __dirname;
const ROOT = path.resolve(D, '..', '..', '..');
const R = path.join(D, 'renders');
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const TODAY_KEY = '2026-11-02';
const DUO = { width: 951, height: 669, insets: { top: 0, right: 84, bottom: 34, left: 0 }, band: 12 };
const NS = 'trainingLog_usr1:';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
function serve(dir){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(dir, path.normalize(p));
    if(!file.startsWith(dir + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
function initScript({ seed }){
  try{
    if(!sessionStorage.getItem('__seeded')){
      localStorage.clear();
      for(const k of Object.keys(seed)) localStorage.setItem(k, seed[k]);
      sessionStorage.setItem('__seeded', '1');
    }
    sessionStorage.setItem('launch-played', '1');
  }catch(e){}
  let t = 0x5eed;
  Math.random = function(){ t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
async function settle(page){
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(resolve => {
    let timer = null; const done = () => { obs.disconnect(); clearTimeout(cap); resolve(); };
    const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 400); });
    obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    timer = setTimeout(done, 400); const cap = setTimeout(done, 8000);
  }));
  await page.evaluate(() => { for(const a of document.getAnimations()){ try{ const t = a.effect.getComputedTiming(); if(t.endTime === Infinity){ a.pause(); a.currentTime = 0; } else a.finish(); }catch(e){} }
    if(document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// The sheet's own box and every text box inside it, against the crease band and the inset.
async function audit(page, rootSel){
  return page.evaluate(({ sel, ins, band }) => {
    const W = innerWidth, H = innerHeight, crease = W / 2, out = { crease: [], inset: [], clipped: [], below: [] };
    const root = document.querySelector(sel); if(!root) return { missing: sel };
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const r1 = x => Math.round(x * 10) / 10;
    while(walker.nextNode()){
      const n = walker.currentNode; if(!n.textContent.trim()) continue;
      const el = n.parentElement, cs = getComputedStyle(el);
      if(cs.visibility === 'hidden' || el.closest('[hidden]')) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for(const b of rg.getClientRects()){
        if(!b.width || !b.height) continue;
        const t = n.textContent.trim().slice(0, 40);
        if(b.right > crease - band && b.left < crease + band) out.crease.push({ t, l: r1(b.left), r: r1(b.right) });
        if(b.right > W - ins.right + 0.5) out.inset.push({ t, r: r1(b.right) });
        if(b.bottom > H - ins.bottom + 0.5 || b.top < -0.5) out.below.push({ t, top: r1(b.top), bottom: r1(b.bottom) });
      }
    }
    for(const el of root.querySelectorAll('*')){
      const cs = getComputedStyle(el); if(cs.display === 'none') continue;
      if(el.scrollWidth > el.clientWidth + 1 && /hidden|clip/.test(cs.overflowX)) out.clipped.push((el.id || el.className || el.tagName) + ` x ${el.scrollWidth}>${el.clientWidth}`);
      if(el.scrollHeight > el.clientHeight + 1 && /hidden|clip/.test(cs.overflowY)) out.clipped.push((el.id || el.className || el.tagName) + ` y ${el.scrollHeight}>${el.clientHeight}`);
    }
    const sh = root.querySelector('.sub-modal-sheet');
    if(sh){ const b = sh.getBoundingClientRect(); out.sheet = { l: r1(b.left), r: r1(b.right), t: r1(b.top), b: r1(b.bottom), scrollH: sh.scrollHeight, clientH: sh.clientHeight }; }
    return out;
  }, { sel: rootSel, ins: DUO.insets, band: DUO.band });
}

async function before(browser, origin, fixture, appVersion, kind, theme, data){
  const seed = {};
  for(const [k, v] of Object.entries(fixture)) seed[k] = v === '__APP_VERSION__' ? appVersion : v;
  seed[NS + 'active-view'] = 'today';
  seed[NS + 'week-streak-last-celebrated'] = '8';
  if(kind !== 'recap') seed[NS + 'weekly-recap-seen'] = TODAY_KEY;
  const ctx = await browser.newContext({ viewport: { width: DUO.width, height: DUO.height }, deviceScaleFactor: 2, hasTouch: true,
    colorScheme: theme, reducedMotion: 'no-preference', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block' });
  await ctx.route('**/*', route => { const u = new URL(route.request().url()); return u.origin === origin || /^(data|blob):/.test(u.protocol) ? route.continue() : route.abort('blockedbyclient'); });
  await ctx.addInitScript(initScript, { seed });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: DUO.insets });
  await cdp.send('Emulation.setScrollbarsHidden', { hidden: true });
  await page.clock.setFixedTime(FROZEN_NOW);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.goto(origin + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, { timeout: 30000 });
  let model;
  if(kind === 'finish'){
    // Today as it sits behind the sheet: the mock-ups' backdrop (they draw the scrim over it).
    await settle(page);
    await page.screenshot({ path: path.join(R, `today-behind-${theme}.png`) });
    model = await page.evaluate(async () => {
      const m = await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram);
      openFinishSheet(m); return m;
    });
    await page.waitForSelector('#finishSheet.active', { timeout: 10000 });
  } else {
    await page.waitForSelector('#recapSheet.active', { timeout: 15000 });
    model = await page.evaluate(async () => weeklyRecapModel(dateKeyMinusDays(mondayOf(getTodayKey()), 7)));
  }
  await settle(page);
  const sel = kind === 'finish' ? '#finishSheet' : '#recapSheet';
  const file = `${kind}-before-${theme}.png`;
  await page.screenshot({ path: path.join(R, file) });
  const a = await audit(page, sel);
  // What the sheet shows, as text, and the share card its Share draws (first style the picker offers).
  const shown = await page.evaluate(s => document.querySelector(s + ' .sub-modal-sheet').innerText, sel);
  if(theme === 'dark'){
    const card = await page.evaluate(async ({ kind, model }) => {
      const share = model && model.share; if(!share) return null;
      let c = share;
      if(kind === 'finish'){ const st = shareStylesFor(share); if(st.length) c = Object.assign({}, share, { style: st[0].id }); }
      await waitForShareCardFont(3000).catch(() => {});
      const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
      drawStoryCard(cv.getContext('2d'), c, 1080, 1920);
      const sm = document.createElement('canvas'); sm.width = 540; sm.height = 960;
      sm.getContext('2d').drawImage(cv, 0, 0, 540, 960);
      return { style: c.style || c.kind, url: sm.toDataURL('image/png'), styles: kind === 'finish' ? shareStylesFor(share).map(s => s.name) : [] };
    }, { kind, model });
    if(card){ fs.writeFileSync(path.join(R, `${kind}-share-card.png`), Buffer.from(card.url.split(',')[1], 'base64')); }
    data[kind] = { model, shown, card: card && { style: card.style, styles: card.styles, file: `renders/${kind}-share-card.png` } };
  }
  data.audit = data.audit || {}; data.audit[file] = a;
  if(errors.length) data.audit[file].pageErrors = errors;
  console.log(file, JSON.stringify(a));
  await ctx.close();
}

async function after(browser, kind, theme, data, variant){
  const ctx = await browser.newContext({ viewport: { width: DUO.width, height: DUO.height }, deviceScaleFactor: 2, colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto('file://' + path.join(D, `${kind}-spread.html`) + `?theme=${theme}` + (variant ? `&v=${variant}` : ''));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const file = `${kind}-spread-${variant ? variant + '-' : ''}${theme}.png`;
  await page.screenshot({ path: path.join(R, file) });
  const a = await audit(page, '.spread');
  data.audit[file] = a; console.log(file, JSON.stringify(a));
  // The guides (crease band, status column) as an overlay copy, for the owner's check.
  if(theme === 'dark'){
    await page.evaluate(() => document.documentElement.classList.add('guides'));
    await page.screenshot({ path: path.join(R, file.replace('.png', '-guides.png')) });
  }
  await ctx.close();
}

async function sheet(browser){
  const pair = (k, th, cap) => `<section><h2>${cap}</h2><div class="row">
    <figure><img src="${R}/${k}-before-${th}.png"><figcaption>Before: the sheet as it opens today (live app, this checkout)</figcaption></figure>
    <figure><img src="${R}/${k}-spread-${th}.png"><figcaption>After (UX-90): the same content as a two-page spread</figcaption></figure></div></section>`;
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Geist;src:url(${ROOT}/fonts/geist-latin-wght-normal.woff2) format('woff2');font-weight:100 900}
    body{margin:0;background:#141416;color:#e8e8ea;font:500 15px Geist,system-ui;padding:28px 28px 8px}
    h1{font-size:24px;margin:0 0 4px;letter-spacing:-.01em} p.lede{margin:0 0 20px;color:#a1a1a6;max-width:1500px;line-height:1.45}
    h2{font-size:15px;margin:22px 0 8px;color:#c7c7cc;font-weight:600}
    .row{display:grid;grid-template-columns:951px 951px;gap:24px} figure{margin:0}
    img{width:951px;height:669px;display:block;border-radius:12px;outline:1px solid #2c2c30}
    figcaption{padding:8px 2px 0;color:#a1a1a6;font-size:13.5px}</style>
    <h1>UX-90 · The finish sheet and the weekly recap as a two-page spread</h1>
    <p class="lede">iPhone Duo open screen, 951×669 CSS px, status column (right inset 84) and home indicator (bottom 34) emulated, crease at 50vw. Fixture: Jordan, Strength &amp; Size, Monday 2 Nov 2026. Same content as the sheets show today; only the arrangement changes. Phones (402×874) are unchanged.</p>
    ${pair('finish', 'dark', 'Finish sheet · dark')}${pair('finish', 'light', 'Finish sheet · light')}
    ${pair('recap', 'dark', 'Weekly recap · dark')}${pair('recap', 'light', 'Weekly recap · light')}
    <section><h2>Fit checks (after, dark, with the guides: magenta = the crease band, 50vw ± 12; cyan = the status column and the home indicator)</h2><div class="row">
    <figure><img src="${R}/finish-spread-full-dark-guides.png"><figcaption>A full seven-lift Day 1 with no record (sample loads): the three numbers become the hero; Next time scrolls inside its region (4 of 7 rows show, the foot fades); the card and buttons stay put</figcaption></figure>
    <figure><img src="${R}/finish-spread-long-dark-guides.png"><figcaption>A long record figure (227.5 lb ×12) at 104 px: fits the left page on one line</figcaption></figure></div></section>`;
  const tmp = path.join(D, '.ux90-sheet.html'); fs.writeFileSync(tmp, html);
  const ctx = await browser.newContext({ viewport: { width: 1982, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); await page.goto('file://' + tmp); await page.evaluate(() => document.fonts.ready);
  const out = path.join(ROOT, 'tools', 'visual', 'out'); fs.mkdirSync(out, { recursive: true });
  await page.screenshot({ path: path.join(out, 'ux-90-render-sheet.png'), fullPage: true });
  fs.unlinkSync(tmp); await ctx.close(); console.log('tools/visual/out/ux-90-render-sheet.png');
}

(async () => {
  const only = process.argv[2] || 'all';
  fs.mkdirSync(R, { recursive: true });
  const browser = await chromium.launch();
  const dataFile = path.join(D, 'spread-data.json');
  const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : {};
  try{
    if(only === 'all' || only === 'before'){
      const server = await serve(ROOT);
      const origin = `http://127.0.0.1:${server.address().port}`;
      const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'visual', 'fixture.json'), 'utf8'));
      const appVersion = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
      data.appVersion = appVersion;
      for(const kind of ['finish', 'recap']) for(const theme of ['dark', 'light']) await before(browser, origin, fixture, appVersion, kind, theme, data);
      server.close();
    }
    if(only === 'all' || only === 'after'){
      for(const kind of ['finish', 'recap']) for(const theme of ['dark', 'light']) await after(browser, kind, theme, data);
      // The fit checks: a full seven-lift day with no record, and a long record figure.
      await after(browser, 'finish', 'dark', data, 'full');
      await after(browser, 'finish', 'dark', data, 'long');
    }
    if(only === 'all' || only === 'sheet') await sheet(browser);
  } finally {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + '\n');
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
