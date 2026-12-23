'use strict';
// v3.882 (QA-9b, QA-9 and the rest of QA-13; owner: "Own button at right", 2026-12-23,
// relayed): the exercise row's header was a role=button div around real controls (the
// complete checkbox, the swap glyph): axe's nested-interactive. The chevron is now the
// toggle <button> (aria-expanded, aria-controls), swap is its own 44 pt <button> at
// the row's right edge, and a tap anywhere on the row still opens it. Real app in
// Chromium with real key presses.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-exercise-row-buttons.js');
const ROOT = __dirname, NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function app({scheme = 'dark', width = 402, view = 'today'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), page.__accept ? d.accept() : d.dismiss()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}




test('QA-9b: no role=button in the workout list wraps a control, and every swappable row has a named 44 pt swap button', async (assert)=>{
  const r = await app({}, page => page.evaluate(() => {
    const list = document.getElementById('exerciseList');
    const nested = [...list.querySelectorAll('[role=button]')].filter(el => el.querySelector('input, button, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')).map(el => el.className);
    const swaps = [...list.querySelectorAll('.ex-swap-btn')].filter(b => b.getClientRects().length).map(b => ({tag: b.tagName, label: b.getAttribute('aria-label'), w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height), name: b.closest('.exercise').querySelector('.ex-name').dataset.name}));
    const chevs = [...list.querySelectorAll('.exercise .ex-chevron')].map(c => ({tag: c.tagName, exp: c.getAttribute('aria-expanded'), ctl: !!document.getElementById(c.getAttribute('aria-controls') || '-')}));
    const cs = getComputedStyle(list.querySelector('.exercise'));
    return {nested, swaps, chevs, headers: list.querySelectorAll('.exercise').length, tap: [cs.webkitTapHighlightColor, cs.touchAction]};
  }));
  assert.ok(r.headers >= 3 && r.swaps.length >= 1, 'anchor: rows and at least one swappable: ' + JSON.stringify({h: r.headers, s: r.swaps.length}));
  assert.deepStrictEqual(r.nested, [], 'nested-interactive');
  for(const s of r.swaps){ assert.strictEqual(s.tag, 'BUTTON'); assert.strictEqual(s.label, 'Swap ' + s.name); assert.ok(s.w >= 44 && s.h >= 44, JSON.stringify(s)); }
  assert.deepStrictEqual(r.tap, ['rgba(0, 0, 0, 0)', 'manipulation'], 'review: the row keeps the no-highlight, no-zoom-delay tap it had as a role=button');
  for(const c of r.chevs){ assert.strictEqual(c.tag, 'BUTTON'); assert.ok(c.exp === 'false' || c.exp === 'true'); assert.ok(c.ctl, 'aria-controls resolves'); }
});

test('QA-9b: by keyboard, Enter and Space on the chevron open and close the row once each; Enter on swap opens the swap sheet, not the row; Space on the checkbox marks it complete', async (assert)=>{
  const r = await app({}, async page => {
    const idx = await page.evaluate(() => { const b = [...document.querySelectorAll('#exerciseList .ex-swap-btn')].find(x => x.getClientRects().length); const blk = b.closest('.exercise-block'); blk.classList.remove('open'); setExerciseBlockOpen(blk, false); blk.scrollIntoView({block: 'center'}); return [...document.querySelectorAll('#exerciseList .exercise-block')].indexOf(blk); });
    const state = () => page.evaluate(i => { const blk = document.querySelectorAll('#exerciseList .exercise-block')[i]; return {open: blk.classList.contains('open'), exp: blk.querySelector('.ex-chevron').getAttribute('aria-expanded'), sheet: !!document.querySelector('#subModalOverlay.active'), checked: blk.querySelector('.exercise input[type=checkbox]').checked}; }, idx);
    const focus = sel => page.evaluate(([i, sel]) => document.querySelectorAll('#exerciseList .exercise-block')[i].querySelector(sel).focus(), [idx, sel]);
    const out = {};
    // Hardened (2026-12-23): wait for the outcome, not a fixed delay (a miss still fails the assertions below).
    const until = cond => page.waitForFunction(([i, c]) => { const blk = document.querySelectorAll('#exerciseList .exercise-block')[i];
      return c === 'open' ? blk.querySelector('.ex-chevron').getAttribute('aria-expanded') === 'true' : c === 'closed' ? blk.querySelector('.ex-chevron').getAttribute('aria-expanded') === 'false'
        : c === 'sheet' ? !!document.querySelector('#subModalOverlay.active') : blk.querySelector('.exercise input[type=checkbox]').checked; }, [idx, cond], {timeout: 5000}).catch(() => {})
      .then(() => page.waitForTimeout(250)); // review: settle, so a late wrong toggle is still caught
    await focus('.ex-chevron'); await page.keyboard.press('Enter'); await until('open'); out.afterEnter = await state();
    await page.keyboard.press(' '); await until('closed'); out.afterSpace = await state();
    await focus('.ex-swap-btn'); await page.keyboard.press('Enter'); await until('sheet'); out.afterSwap = await state();
    await page.evaluate(() => { const o = document.getElementById('subModalOverlay'); if(o) o.classList.remove('active'); });
    await focus('.exercise input[type=checkbox]'); await page.keyboard.press(' '); await until('checked'); out.afterCheck = await state();
    out.tabOrder = await page.evaluate(i => { const h = document.querySelectorAll('#exerciseList .exercise-block')[i].querySelector('.exercise'); return [...h.querySelectorAll('input, button')].map(e => e.className || e.type); }, idx);
    return out;
  });
  assert.deepStrictEqual([r.afterEnter.open, r.afterEnter.exp], [true, 'true'], 'Enter opens once: ' + JSON.stringify(r.afterEnter));
  assert.deepStrictEqual([r.afterSpace.open, r.afterSpace.exp], [false, 'false'], 'Space closes: ' + JSON.stringify(r.afterSpace));
  assert.strictEqual(r.afterSwap.sheet, true, 'Enter on swap opens the swap sheet');
  assert.strictEqual(r.afterSwap.open, false, 'and doesn\'t open the row');
  assert.strictEqual(r.afterCheck.checked, true, 'Space on the checkbox marks it complete');
  assert.deepStrictEqual(r.tabOrder.slice(-2), ['ex-swap-btn', 'ex-chevron'], 'swap, then the chevron, at the end of the row: ' + JSON.stringify(r.tabOrder));
});

test('QA-9b: a tap on the name still opens the row (the whole row is the target), and a tap on swap doesn\'t', async (assert)=>{
  const r = await app({}, async page => {
    // Hardened (coordinator, 2026-12-23: once flaky under load): mark the row, then let
    // Playwright's locator click wait for the target to be stable and on screen, and wait
    // for the outcome itself rather than a fixed delay.
    await page.evaluate(() => { const b = [...document.querySelectorAll('#exerciseList .ex-swap-btn')].find(x => x.getClientRects().length); const blk = b.closest('.exercise-block'); setExerciseBlockOpen(blk, false); blk.id = '__t'; });
    await page.locator('#__t .ex-swap-btn').first().click();
    await page.waitForSelector('#subModalOverlay.active', {timeout: 5000}).catch(() => {});
    await page.waitForTimeout(250); // review: settle, so a late row-open from the same tap is still caught
    const afterSwap = await page.evaluate(() => ({open: document.getElementById('__t').classList.contains('open'), sheet: !!document.querySelector('#subModalOverlay.active')}));
    await page.evaluate(() => document.getElementById('subModalOverlay').classList.remove('active'));
    await page.locator('#__t .ex-name').first().click({position: {x: 10, y: 8}});
    await page.waitForFunction(() => document.getElementById('__t').classList.contains('open'), null, {timeout: 5000}).catch(() => {});
    const afterName = await page.evaluate(() => document.getElementById('__t').classList.contains('open'));
    return {afterSwap, afterName};
  });
  assert.deepStrictEqual(r.afterSwap, {open: false, sheet: true}, 'a tap on swap opens the sheet only');
  assert.strictEqual(r.afterName, true, 'a tap on the name opens the row');
});

run();
