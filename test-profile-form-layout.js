'use strict';
// v3.801 (UX-114): Settings' profile form lines up. The picker-row style for
// Settings' own rows (.settings-panel-body .settings-group select: no box,
// value on the right) also caught the selects inside the profile card, so
// Gender, the weight unit and Training days per week were bare and right-
// aligned beside boxed inputs, and the days hint ran ten lines down the right
// column. Now every select in #profileCard is the shared field box, and the
// days picker spans both columns.
//
// Real app in Chromium (Playwright), on the visual harness's fixture
// (tools/visual/fixture.json) and frozen clock; Settings → Your Profile at
// 402x874 and 320x568 (dark and light) and the Duo's 951x669:
//  1. every visible input and select in #profileCard has the same height
//     (±1 px) and the same 1px border;
//  2. the first field in each cell starts at its label's left edge;
//  3. in each two-column row, no cell is more than 24 px shorter than the
//     tallest (the gap the days hint left under Goal weight);
//  4. nothing scrolls sideways, and no field runs past its cell, under
//     another, or below 44px wide (at 320 the 70px Height boxes pushed into
//     the Weight column; under 360 the form now stacks in one column).
// Sabotage: drop the #profileCard select rule, and 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-profile-form-layout.js');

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
async function openProfile(page){
  await page.evaluate(() => document.getElementById('settingsCog').click());
  await settle(page); await page.waitForTimeout(400);
  await page.getByText('Your Profile', {exact: true}).first().click();
  await settle(page); await page.waitForTimeout(500);
}
const measure = page => page.evaluate(async () => {
  const card = document.getElementById('profileCard');
  const vis = el => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none'; };
  const fields = [...card.querySelectorAll('input:not([type=checkbox]):not([type=file]), select')].filter(vis);
  const f = fields.map(el => { const b = el.getBoundingClientRect(), cs = getComputedStyle(el); return {id: el.id, h: b.height, border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderBottomWidth} ${cs.borderLeftWidth} ${cs.borderRightWidth}`}; });
  // Criterion 2: the first field in each cell against the cell's own label.
  const align = [];
  for(const el of fields){
    const cell = el.closest('.profile-row-2 > div') || el.parentElement; // the grid cell, not a flex wrapper inside it
    const lab = cell && [...cell.children].find(c => c.matches('label.care-label, .equip-sublabel'));
    const first = cell && [...cell.querySelectorAll('input:not([type=checkbox]), select')].filter(vis)[0];
    if(!lab || first !== el || !vis(lab)) continue;
    align.push({id: el.id, field: el.getBoundingClientRect().left, label: lab.getBoundingClientRect().left});
  }
  // Criterion 3: two-column rows of the profile grid.
  const rows = [];
  for(const grid of card.querySelectorAll('.profile-row-2')){
    // A grid cell stretches to its row, so a cell's height is its content's extent.
    const extent = c => { const t = c.getBoundingClientRect().top; return Math.max(0, ...[...c.children].filter(vis).map(k => k.getBoundingClientRect().bottom - t)); };
    const cells = [...grid.children].filter(vis).map(c => ({id: c.id || c.querySelector('[id]')?.id, top: Math.round(c.getBoundingClientRect().top), h: extent(c)}));
    const byTop = {};
    for(const c of cells) (byTop[c.top] = byTop[c.top] || []).push(c);
    for(const r of Object.values(byTop)) if(r.length > 1) rows.push({ids: r.map(c => c.id), slack: Math.max(...r.map(c => c.h)) - Math.min(...r.map(c => c.h))});
  }
  // Criterion 4: inside each grid cell, fields stay in the cell and don't overlap.
  const spill = [];
  for(const grid of card.querySelectorAll('.profile-row-2')) for(const cell of [...grid.children].filter(vis)){
    const cb = cell.getBoundingClientRect();
    const fs = [...cell.querySelectorAll('input:not([type=checkbox]), select')].filter(vis).map(el => ({id: el.id, b: el.getBoundingClientRect()}));
    for(const x of fs){ if(x.b.right > cb.right + 0.5 || x.b.left < cb.left - 0.5) spill.push(`${x.id} ${Math.round(x.b.left)}-${Math.round(x.b.right)} outside ${Math.round(cb.left)}-${Math.round(cb.right)}`); if(x.b.width < 44) spill.push(`${x.id} only ${Math.round(x.b.width)}px wide`); }
    for(let i = 0; i < fs.length; i++) for(let j = i + 1; j < fs.length; j++){ const a = fs[i].b, b = fs[j].b; if(a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom && b.top < a.bottom) spill.push(`${fs[i].id} overlaps ${fs[j].id}`); }
  }
  // Focus: a boxed select takes the ink border, as the inputs do.
  const g = document.getElementById('pfGender'); g.focus();
  await new Promise(r => setTimeout(r, 350)); // past the border's 0.2s transition
  const focusBorder = getComputedStyle(g).borderTopColor, ink = getComputedStyle(document.getElementById('pfName')).color;
  g.blur();
  return {f, align, rows, spill, focusBorder, ink, open: !!card.closest('.settings-panel-body'), docW: document.documentElement.scrollWidth, cardW: card.scrollWidth - card.clientWidth, vw: innerWidth};
});

const CASES = [['402x874', 'dark'], ['402x874', 'light'], ['320x568', 'dark'], ['320x568', 'light'], ['951x669', 'dark']];
for(const [vp, scheme] of CASES){
  test(`${vp} ${scheme}: one field box, aligned under its label, level rows, no sideways scroll`, async (assert)=>{
    const [width, height] = vp.split('x').map(Number);
    const page = await open({width, height});
    try{
      await page.emulateMedia({colorScheme: scheme});
      await openProfile(page);
      const m = await measure(page);
      assert.ok(m.open, 'anchor: the profile card is inside Settings');
      assert.ok(m.f.some(x => x.id === 'pfGender') && m.f.some(x => x.id === 'daysPerWeekInput') && m.f.some(x => x.id === 'pfAge'), 'anchor: the real fields: ' + m.f.map(x => x.id).join(','));
      const h0 = m.f.find(x => x.id === 'pfAge').h, b0 = m.f.find(x => x.id === 'pfAge').border;
      for(const x of m.f){
        assert.ok(Math.abs(x.h - h0) <= 1, `${x.id} is ${x.h}px, Age is ${h0}px`);
        assert.strictEqual(x.border, b0, `${x.id}'s border`);
      }
      assert.ok(m.align.length >= 6, 'anchor: labelled cells measured: ' + m.align.length);
      for(const id of ['pfAge', 'pfGender', 'pfHeightFt', 'pfWeight', 'pfGoalWeight', 'daysPerWeekInput']) assert.ok(m.align.some(a => a.id === id), 'criterion 2 reaches ' + id);
      assert.strictEqual(m.focusBorder, m.ink, 'a focused select takes the ink border');
      for(const a of m.align) assert.ok(Math.abs(a.field - a.label) <= 0.5, `${a.id} starts at ${a.field}, its label at ${a.label}`);
      if(width >= 360) assert.ok(m.rows.length >= 2, 'anchor: two-column rows measured');
      else assert.strictEqual(m.rows.length, 0, 'under 360 the form stacks in one column');
      for(const r of m.rows) assert.ok(r.slack <= 24, `row ${r.ids.join('/')} leaves ${r.slack}px`);
      assert.ok(m.docW <= m.vw, `page ${m.docW} wide at ${m.vw}`);
      assert.deepStrictEqual(m.spill, [], 'fields in their cells');
      assert.ok(m.cardW <= 0, 'the card does not scroll sideways');
      assert.deepStrictEqual(page.errors, []);
    } finally { await page.done(); }
  });
}

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
