'use strict';
// v3.803 (UX-122, owner 2026-12-13: "Are the supplements in the old font as
// well? Let's check and fix if needed"). The font was the app's (Geist); the
// look was old: a ticked supplement filled green with a bright green ring, and
// the database search button was teal. Now a ticked supplement takes UX-42's
// ink selection (as UX-115's condition boxes), an unticked one the field
// boundary, and the search buttons (supplements' DSLD and Food's USDA share
// the rule) the ink.
//
// Real app in Chromium (Playwright), the harness fixture and frozen clock, at
// 402x874 dark and light: add two supplements through the real field, tick
// one, and read computed styles:
//  1. ticked: the circle's fill and ring are the ink (the text colour), its
//     check the surface; unticked: no fill, the --text-3 ring;
//  2. the "Search supplement database" button's text is the ink and its
//     border carries no teal;
//  3. every text in My Supplements is in the app's sans face (Geist);
//  4. the rules are shared, so the bariatric checklist's ticked circle
//     (#supplementRows) and Food's USDA search button are ink too.
// Sabotage: restore the green ticked rule, and 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-supplement-ink.js');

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
async function open(viewport){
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
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  page.cdp = await context.newCDPSession(page);
  await page.cdp.send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  page.done = () => context.close();
  return page;
}
// ENG-17 (2026-12-28): every step waits for the state it stands for, not a fixed delay, so a
// loaded machine can't race it (it failed once as "two supplements added 1 !== 2").
const allSettled = sel => document.querySelector(sel) && document.querySelector(sel).getAnimations({subtree: true}).every(a => a.playState !== 'running');
async function openSupplements(page){
  const step = (what, p) => p.catch(err => { throw new Error('supplements: ' + what + ' never happened (' + String(err.message || err).split('\n')[0] + ')'); });
  await page.evaluate(() => showView('log'));
  await settle(page);
  await step('Log showing', page.waitForFunction(() => document.getElementById('logView').style.display !== 'none' && document.getElementById('mySupplementsHeader'), null, {timeout: 20000}));
  await page.evaluate(() => { const h = document.getElementById('mySupplementsHeader'); h.scrollIntoView(); if(!document.getElementById('mySupplementsExpandWrap').classList.contains('open')) h.click(); });
  await step('the card opening', page.waitForFunction(() => document.getElementById('mySupplementsExpandWrap').classList.contains('open') && document.getElementById('mySupplementAddInput').getClientRects().length > 0, null, {timeout: 20000}));
  let n = 0;
  for(const name of ['Creatine', 'Vitamin D']){
    await page.fill('#mySupplementAddInput', name);
    await page.click('#mySupplementAddBtn');
    n++;
    await step('row ' + n + ' appearing', page.waitForFunction(k => document.querySelectorAll('#mySupplementsList .supplement-row').length === k, n, {timeout: 20000}));
  }
  await page.fill('#mySupplementAddInput', 'Magnesium'); // leaves the database search button showing
  await step('the search button showing', page.waitForFunction(() => { const b = document.querySelector('#mySupplementsCard .dsld-search-btn'); return b && b.getClientRects().length > 0; }, null, {timeout: 20000}));
  await page.evaluate(() => document.querySelector('#mySupplementsList .supplement-row').click());
  // The tick, then its 0.2 s fill transition finished.
  await step('the tick', page.waitForFunction(() => document.querySelector('#mySupplementsList .supplement-row.done'), null, {timeout: 20000}));
  await step('the tick\'s transition finishing', page.waitForFunction(allSettled, '#mySupplementsList', {timeout: 20000}));
}

for(const scheme of ['dark', 'light']){
  test(`402 ${scheme}: ticked supplements are ink, the search button is ink, the face is the app's`, async (assert)=>{
    const page = await open({width: 402, height: 874});
    try{
      await page.emulateMedia({colorScheme: scheme});
      await openSupplements(page);
      const m = await page.evaluate(() => {
        const cs = el => el && getComputedStyle(el);
        const ink = getComputedStyle(document.getElementById('mySupplementAddInput')).color;
        // Resolved where the rows are (the light theme redefines the tokens below :root).
        const host = document.getElementById('mySupplementsList');
        const probe = document.createElement('i'); host.appendChild(probe);
        probe.style.color = 'var(--text-3)'; const text3 = getComputedStyle(probe).color;
        probe.style.color = 'var(--surface-1)'; const surfaceRgb = getComputedStyle(probe).color; probe.remove();
        const done = document.querySelector('#mySupplementsList .supplement-row.done .supplement-check');
        const open = document.querySelector('#mySupplementsList .supplement-row:not(.done) .supplement-check');
        const btn = document.querySelector('#mySupplementsCard .dsld-search-btn');
        const faces = [...document.querySelectorAll('#mySupplementsCard *')].filter(e => e.childElementCount === 0 && e.textContent.trim() && e.getClientRects().length).map(e => cs(e).fontFamily);
        // The bariatric checklist and Food's USDA button share these rules: a row and a button in their real containers.
        document.getElementById('supplementRows').insertAdjacentHTML('beforeend', '<div class="supplement-row done" id="__bar"><span class="supplement-check"></span><span class="supplement-label">Multivitamin</span></div>');
        const foodHost = document.getElementById('foodItems') || document.getElementById('logView');
        foodHost.insertAdjacentHTML('beforeend', '<button type="button" class="usda-search-btn" id="__usda">Search USDA</button>');
        const bar = cs(document.querySelector('#__bar .supplement-check')), usda = cs(document.getElementById('__usda'));
        const shared = {barBg: bar.backgroundColor, usdaColor: usda.color, usdaBorder: usda.borderTopColor};
        return {ink, text3, surfaceRgb, shared, rows: document.querySelectorAll('#mySupplementsList .supplement-row').length,
          done: done && {bg: cs(done).backgroundColor, ring: cs(done).borderTopColor, check: cs(done).color},
          open: open && {bg: cs(open).backgroundColor, ring: cs(open).borderTopColor},
          btn: btn && {color: cs(btn).color, border: cs(btn).borderTopColor}, faces: [...new Set(faces)]};
      });
      assert.strictEqual(m.rows, 2, 'anchor: two supplements added through the real field');
      assert.ok(m.done && m.open, 'anchor: one ticked, one not');
      assert.strictEqual(m.done.bg, m.ink, 'ticked fill is the ink');
      assert.strictEqual(m.done.ring, m.ink, 'ticked ring is the ink');
      assert.strictEqual(m.done.check, m.surfaceRgb, 'the check is the surface');
      assert.ok(/rgba\(0, 0, 0, 0\)|transparent/.test(m.open.bg), 'unticked has no fill: ' + m.open.bg);
      assert.strictEqual(m.open.ring, m.text3, 'unticked ring is the field boundary');
      assert.ok(m.btn, 'anchor: the database search button is showing');
      assert.strictEqual(m.btn.color, m.ink, 'search button text is the ink');
      assert.strictEqual(m.btn.border, m.text3, 'search button border is the field boundary, not teal');
      assert.strictEqual(m.shared.barBg, m.ink, 'the bariatric checklist\'s ticked circle is the ink');
      assert.strictEqual(m.shared.usdaColor, m.ink, 'Food\'s USDA button text is the ink');
      assert.strictEqual(m.shared.usdaBorder, m.text3, 'Food\'s USDA button border is the field boundary');
      assert.ok(m.faces.length >= 1 && m.faces.every(f => /^Geist\b/.test(f)), 'every text in the app face: ' + m.faces.join(' | '));
      assert.deepStrictEqual(page.errors, []);
    } finally { await page.done(); }
  });
}

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
