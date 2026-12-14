'use strict';
// v3.802 (UX-115): the health-condition checkboxes in Your Profile are real
// checkboxes. The base checkbox rule (appearance:none) sets no size, so each
// drew as a dot at its row's top left. Now each is a 22px box in the field
// boundary, its middle on the title line, filled in the ink when checked, and
// the whole row is the tap target.
//
// Real app in Chromium (Playwright), on the visual harness's fixture and
// frozen clock; Settings → Your Profile at 402x874 (dark and light) and the
// Duo's 951x669:
//  1. each condition checkbox is at least 20x20;
//  2. its centre is within 4 px of its title line's centre;
//  3. the row is at least 44 px tall; a tap on its description toggles it and
//     elementFromPoint at its centre is inside its label (the row was
//     already a <label for>: a guard that the new size keeps it so);
//  4. checked and unchecked differ in computed fill.
// Sabotage: drop the size rule, and 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-condition-checkboxes.js');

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
async function openProfile(page){
  await page.evaluate(() => document.getElementById('settingsCog').click());
  await settle(page); await page.waitForTimeout(400);
  await page.getByText('Your Profile', {exact: true}).first().click();
  await settle(page); await page.waitForTimeout(500);
}
const rows = page => page.evaluate(() => [...document.querySelectorAll('#pfConditionsList .pf-condition-row')].map(row => {
  const box = row.querySelector('input[type=checkbox]');
  const text = row.querySelector('.pf-condition-text');
  const r = document.createRange(); r.setStart(text.firstChild, 0); r.setEnd(text.firstChild, 1);
  const line = r.getClientRects()[0];
  const b = box.getBoundingClientRect(), rb = row.getBoundingClientRect();
  return {id: box.id, w: b.width, h: b.height, boxMid: b.top + b.height / 2, lineMid: line.top + line.height / 2, rowH: rb.height};
}));

const CASES = [['402x874', 'dark'], ['402x874', 'light'], ['951x669', 'dark']];
for(const [vp, scheme] of CASES){
  test(`${vp} ${scheme}: visible boxes on the title line, the whole row taps, checked is filled`, async (assert)=>{
    const [width, height] = vp.split('x').map(Number);
    const page = await open({width, height});
    try{
      await page.emulateMedia({colorScheme: scheme});
      await openProfile(page);
      const list = await rows(page);
      assert.ok(list.length >= 3, 'anchor: the real condition rows: ' + list.length);
      for(const x of list){
        assert.ok(x.w >= 20 && x.h >= 20, `${x.id} is ${x.w}x${x.h}`);
        assert.ok(Math.abs(x.boxMid - x.lineMid) <= 4, `${x.id}: box middle ${x.boxMid.toFixed(1)}, title line middle ${x.lineMid.toFixed(1)}`);
        assert.ok(x.rowH >= 44, `${x.id}'s row is ${x.rowH}px`);
      }
      const id = list[0].id;
      const row = page.locator(`label.pf-condition-row[for="${id}"]`);
      await row.scrollIntoViewIfNeeded();
      const hit = await page.evaluate(id => { const row = document.querySelector(`label.pf-condition-row[for="${id}"]`); const r = row.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!el && row.contains(el); }, id);
      assert.ok(hit, 'the row\'s centre resolves inside its label');
      const fill = () => page.evaluate(id => getComputedStyle(document.getElementById(id)).backgroundColor, id);
      const was = await page.evaluate(id => document.getElementById(id).checked, id);
      const before = await fill();
      await row.locator('.pf-condition-note').click();
      await page.waitForTimeout(300); // past the 0.2s fill transition
      assert.strictEqual(await page.evaluate(id => document.getElementById(id).checked, id), !was, 'a tap on the description toggles it');
      const after = await fill();
      assert.notStrictEqual(after, before, 'checked and unchecked differ in fill');
      await row.locator('.pf-condition-note').click(); // put it back
      await page.waitForTimeout(300);
      assert.strictEqual(await page.evaluate(id => document.getElementById(id).checked, id), was);
      assert.deepStrictEqual(page.errors, []);
    } finally { await page.done(); }
  });
}

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
