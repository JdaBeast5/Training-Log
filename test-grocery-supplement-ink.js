'use strict';
// v3.805 (UX-123, owner 2026-12-14): the last of the old look, flagged in
// #434 (UX-122). A ticked grocery item filled green; it takes the ink
// selection, as the supplements and the condition boxes do. My Supplements'
// Daily / Twice daily / Weekly picker showed the phone's own arrow; it gets
// the app's up/down mark (the rule Settings' selects use, now shared) and the
// profile form's field box (UX-114's rule, now listing it).
//
// Real app in Chromium (Playwright), harness fixture and frozen clock, 402x874
// dark and light. Computed styles, not the source:
//  1. a ticked grocery item's circle: ink fill and ring, a --surface-1 tick,
//     no green; an unticked one: the --text-3 ring;
//  2. the frequency picker: appearance none, the app's mark as its image;
//  3. picking Weekly still saves {frequency:'weekly'} on a new supplement;
//  4. nothing scrolls sideways.
// Sabotage: restore the green grocery rule, and 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-grocery-supplement-ink.js');

const ROOT = __dirname;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};
const TABS = [['today', 'todayView'], ['log', 'logView'], ['history', 'historyView'], ['care', 'careView'], ['coach', 'coachView']];
const OPEN = [{width: 951, height: 669}, {width: 1024, height: 768}];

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
for(const scheme of ['dark', 'light']){
  test(`402 ${scheme}: grocery ticks in ink, the frequency picker has the app's mark, Weekly saves`, async (assert)=>{
    const page = await open({width: 402, height: 874});
    try{
      await page.emulateMedia({colorScheme: scheme});
      const view = await page.evaluate(() => { const v = document.getElementById('groceryAddInput').closest('[id$="View"]'); return v && v.id; });
      await page.evaluate(k => showView(k), {logView: 'log', careView: 'care', todayView: 'today'}[view] || 'log');
      await settle(page); await page.waitForTimeout(400);
      // Each step waits for its outcome, not a fixed time (it flaked under a loaded check.sh run).
      const items = () => page.locator('#groceryListItems .grocery-item');
      for(const [i, t] of ['Oats', 'Eggs'].entries()){
        await page.fill('#groceryAddInput', t); await page.locator('#groceryAddBtn').click();
        await page.waitForFunction(n => document.querySelectorAll('#groceryListItems .grocery-item').length >= n, i + 1, {timeout: 10000});
      }
      await items().first().click();
      await page.waitForFunction(() => !!document.querySelector('#groceryListItems .grocery-item.done'), null, {timeout: 10000});
      await page.waitForTimeout(600); // past the 0.2s fill transition
      // The supplement form: open it, pick Weekly, add one.
      await page.evaluate(() => { const h = document.getElementById('mySupplementsHeader'); h.scrollIntoView(); if(!document.getElementById('mySupplementsExpandWrap').classList.contains('open')) h.click(); });
      await page.locator('#mySupplementFrequencySelect').waitFor({state: 'visible', timeout: 10000});
      await page.selectOption('#mySupplementFrequencySelect', 'weekly');
      await page.fill('#mySupplementAddInput', 'Fish Oil'); await page.locator('#mySupplementAddBtn').click();
      // the save is async: poll storage for it (waitForFunction doesn't await an async predicate)
      for(let t = 0; t < 50; t++){
        const ok = await page.evaluate(async () => { try{ const r = await window.storage.get('my-supplements'); const v = JSON.parse(r && r.value !== undefined ? r.value : r); return Array.isArray(v) && v.some(e => e.name === 'Fish Oil'); }catch(e){ return false; } });
        if(ok) break;
        await page.waitForTimeout(200);
      }
      const m = await page.evaluate(async () => {
        const cs = el => getComputedStyle(el);
        const host = document.getElementById('groceryListItems');
        const probe = document.createElement('i'); host.appendChild(probe);
        const tok = v => { probe.style.color = v; return cs(probe).color; };
        const ink = tok('var(--text)'), text3 = tok('var(--text-3)'), surface = tok('var(--surface-1)'), green = [tok('var(--spot-green)'), tok('var(--plate-green)')]; probe.remove();
        const done = host.querySelector('.grocery-item.done .grocery-check'), open = host.querySelector('.grocery-item:not(.done) .grocery-check');
        const sel = document.getElementById('mySupplementFrequencySelect');
        let saved = null; try{ const r = await window.storage.get('my-supplements'); saved = JSON.parse(r && r.value !== undefined ? r.value : r); }catch(e){ saved = String(e); }
        return {ink, text3, surface, green, items: host.querySelectorAll('.grocery-item').length,
          done: done && {bg: cs(done).backgroundColor, ring: cs(done).borderTopColor, tick: cs(done).color},
          open: open && {ring: cs(open).borderTopColor},
          sel: {appearance: cs(sel).appearance || cs(sel).webkitAppearance, image: cs(sel).backgroundImage, border: cs(sel).borderTopColor, h: sel.getBoundingClientRect().height},
          saved, docW: document.documentElement.scrollWidth, vw: innerWidth};
      });
      assert.strictEqual(m.items, 2, 'anchor: two grocery items added through the real field');
      assert.ok(m.done && m.open, 'anchor: one ticked, one not');
      assert.strictEqual(m.done.bg, m.ink, 'ticked fill is the ink');
      assert.strictEqual(m.done.ring, m.ink, 'ticked ring is the ink');
      assert.strictEqual(m.done.tick, m.surface, 'the tick is the surface');
      assert.ok(!m.green.includes(m.done.bg) && !m.green.includes(m.done.ring), 'no green');
      assert.strictEqual(m.open.ring, m.text3, 'unticked ring is the field boundary');
      assert.strictEqual(m.sel.appearance, 'none', 'the phone\'s arrow is off');
      assert.ok(/data:image\/svg\+xml/.test(m.sel.image) && /M2 6l3-3 3 3M2 10l3 3 3-3/.test(decodeURIComponent(m.sel.image)), 'the app\'s up/down mark: ' + m.sel.image.slice(0, 60));
      assert.strictEqual(m.sel.border, m.text3, 'the field box\'s boundary');
      assert.ok(Array.isArray(m.saved) && m.saved.some(e => e.name === 'Fish Oil' && e.frequency === 'weekly'), 'Weekly saves: ' + JSON.stringify(m.saved));
      assert.ok(m.docW <= m.vw, `page ${m.docW} wide at ${m.vw}`);
      assert.deepStrictEqual(page.errors, []);
    } finally { await page.done(); }
  });
}

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
