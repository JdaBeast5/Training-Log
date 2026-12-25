'use strict';
// v3.852 (owner 2026-12-21, a screenshot: the tab bar stuck halfway up Today).
// iOS Home Screen apps can keep the keyboard-up height after the keyboard
// closes, so everything fixed to the bottom floats up until a relaunch.
// healViewport makes WebKit measure again: a full-height probe first, then,
// if the page is still short, one synchronous hide-and-show of body. In
// Chromium the WebKit bug itself can't happen (the probe never lifts a page
// that really is short), so these tests make the page "short" the way the
// bug does (a smaller viewport after the tall one was seen) and check, on
// the real app, WHEN the body reflow runs (a MutationObserver on body's
// style), that scroll positions survive it instantly, that it tries once per
// shortfall, and when it stays out of the way. Whether it clears the bug on
// an iPhone is a device check.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-viewport-heal.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
const TALL = {width: 402, height: 874}, SHORT = {width: 402, height: 600};

async function withApp({installed = true, motion = 'reduce'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'active-program']: 'strength', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: TALL, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: motion, timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, inst]) => {
      try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
      if(inst) Object.defineProperty(navigator, 'standalone', {configurable: true, value: true}); // an iOS Home Screen copy
      // Every hide-and-show of body, seen from outside.
      window.__reflows = 0;
      document.addEventListener('DOMContentLoaded', () => {
        new MutationObserver(ms => ms.forEach(m => { if(m.oldValue && /display:\s*none/.test(m.oldValue)) window.__reflows++; })).observe(document.body, {attributes: true, attributeFilter: ['style'], attributeOldValue: true});
      });
    }, [seed, installed]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelectorAll('.sub-modal-overlay.active').forEach(o => o.classList.remove('active')));
    // A text field to type into (the cover's weight, as in the screenshot), made reachable.
    await page.evaluate(() => { const i = document.createElement('input'); i.id = '__field'; i.type = 'text'; i.style.cssText = 'position:fixed;top:0;left:0;'; document.body.appendChild(i); });
    await fn(page);
    return errors;
  }finally{ await browser.close(); server.close(); }
}
const reflows = page => page.evaluate(() => window.__reflows);
// The keyboard's round trip: focus a field, the page comes back short, the field loses focus.
async function keyboardRoundTrip(page, size = SHORT){
  await page.focus('#__field');
  await page.setViewportSize(size);
  await page.waitForTimeout(50);
  await page.evaluate(() => document.getElementById('__field').blur());
  await page.waitForTimeout(700);
}

test('installed, short after the keyboard closes: one reflow, and the page keeps its scroll position', async (assert)=>{
  const errors = await withApp({}, async page => {
    await page.evaluate(() => window.scrollTo(0, 700));
    const y = await page.evaluate(() => window.scrollY);
    assert.ok(y > 300, 'anchor: the page is scrolled (' + y + ')');
    assert.strictEqual(await reflows(page), 0, 'anchor: no reflow at rest');
    await keyboardRoundTrip(page);
    assert.strictEqual(await reflows(page), 1, 'one reflow after the keyboard closes');
    assert.strictEqual(await page.evaluate(() => window.scrollY), y, 'the scroll position is put back');
    assert.strictEqual(await page.evaluate(() => document.body.style.display), '', 'body shows again, its inline display as it was');
    // Still short after trying (here, a viewport that really is short): that height is taken as real.
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.focus('#__field');
    await page.evaluate(() => document.getElementById('__field').blur());
    await page.waitForTimeout(700);
    assert.strictEqual(await reflows(page), 1, 'one try per shortfall: no reflow on every later blur or return');
    // A new, deeper shortfall gets its own try.
    await keyboardRoundTrip(page, {width: 402, height: 500});
    assert.strictEqual(await reflows(page), 2, 'a new shortfall is tried again');
  });
  assert.deepStrictEqual(errors, []);
});

test('with motion on (smooth scrolling), the scroll position is back at once, not animated from the top', async (assert)=>{
  await withApp({motion: 'no-preference'}, async page => {
    assert.strictEqual(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'smooth', 'anchor: the page scrolls smoothly');
    await page.focus('#__field'); // the keyboard is up while the page comes back short
    await page.setViewportSize(SHORT);
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo({top: 900, behavior: 'instant'}));
    await page.waitForTimeout(100);
    // The keyboard closes and the heal runs in the same task, so nothing else can move the page in between.
    const r = await page.evaluate(() => { document.getElementById('__field').blur(); const before = window.scrollY; const step = healViewport(); const now = window.scrollY; return new Promise(res => requestAnimationFrame(() => res({before, step, now, frame: window.scrollY}))); });
    const y = r.before;
    assert.strictEqual(r.step, 'reflow', 'anchor: the body reflow ran');
    assert.ok(y > 300, 'anchor: scrolled (' + y + ')');
    assert.strictEqual(r.now, y, 'straight after');
    assert.strictEqual(r.frame, y, 'and a frame later');
  });
});

test('it stays out of the way: full height, a field still focused, a fold (width change), 4px or less, or a browser tab', async (assert)=>{
  await withApp({}, async page => {
    await page.focus('#__field');
    await page.evaluate(() => document.getElementById('__field').blur());
    await page.waitForTimeout(700);
    assert.strictEqual(await reflows(page), 0, 'full height: nothing to heal');
    await page.focus('#__field');
    await page.setViewportSize(SHORT);
    await page.waitForTimeout(700);
    assert.strictEqual(await reflows(page), 0, 'the keyboard is still up (a field has focus)');
    // Next field: one field blurs and the next takes focus at once (the keyboard stays up).
    await page.evaluate(() => { const j = document.createElement('input'); j.id = '__next'; j.style.cssText = 'position:fixed;top:0;left:60px;'; document.body.appendChild(j); document.getElementById('__field').blur(); j.focus(); });
    await page.waitForTimeout(700);
    assert.strictEqual(await reflows(page), 0, 'moving to the next field, the keyboard is still up');
    await page.focus('#__field');
    await page.setViewportSize({width: 951, height: 669});
    await page.evaluate(() => document.getElementById('__field').blur());
    await page.waitForTimeout(700);
    assert.strictEqual(await reflows(page), 0, 'a new width starts a new record (a fold is not the bug)');
    await keyboardRoundTrip(page, {width: 951, height: 665});
    assert.strictEqual(await reflows(page), 0, '4px short is noise');
    await keyboardRoundTrip(page, {width: 951, height: 600}); // above 560, so the open layout holds
    assert.strictEqual(await reflows(page), 1, 'anchor: the same page heals a real shortfall');
  });
  await withApp({installed: false}, async page => {
    await keyboardRoundTrip(page);
    assert.strictEqual(await reflows(page), 0, 'in a Safari tab the toolbar changes the height on its own: never');
  });
});

// Chromium keeps a hidden scroller's position by itself, so this passes even
// without healViewport's own restore of the panes; WebKit's is the device
// check. It still proves the reflow doesn't cost them their places here.
test('a rotation and back with the keyboard up keeps the full height for that width; focus stays where it was', async (assert)=>{
  await withApp({}, async page => {
    await page.focus('#__field');
    await page.setViewportSize({width: 874, height: 402}); // landscape, keyboard up
    await page.waitForTimeout(200);
    await page.setViewportSize(SHORT);                      // back to portrait, still short
    await page.waitForTimeout(200);
    await page.evaluate(() => document.getElementById('__field').blur());
    await page.waitForTimeout(700);
    assert.strictEqual(await reflows(page), 1, 'the portrait record (874) is remembered, so the shortfall is healed');
    // A focused control (not a text field) keeps its focus through the reflow.
    await page.focus('#__field'); // the keyboard up again, the page shorter still
    await page.setViewportSize({width: 402, height: 520});
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      document.getElementById('__field').blur();
      const b = document.createElement('button'); b.id = '__btn'; b.textContent = 'x'; b.style.cssText = 'position:fixed;top:0;left:120px;'; document.body.appendChild(b); b.focus();
      const before = document.activeElement.id; const step = healViewport();
      // Engines drop focus from a hidden element at the next rendering step, so look a frame later.
      // Chromium keeps it anyway (body shows again in the same task), so this passes without
      // healViewport's own refocus too; that refocus is WebKit's safety net, a device check.
      return new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => res({before, step, after: document.activeElement.id}))));
    });
    assert.strictEqual(r.step, 'reflow', 'anchor: the reflow ran with the button focused');
    assert.strictEqual(r.before, '__btn');
    assert.strictEqual(r.after, '__btn');
  });
});

test('unfolded, the two pages keep their own scroll positions through the reflow', async (assert)=>{
  await withApp({}, async page => {
    await page.setViewportSize({width: 951, height: 669});
    await page.waitForTimeout(300);
    // 2026-12-25 (v3.912, UX-126): on Food, whose two pages are both long in the
    // fixture; Today's left page is the cover alone now, sized to the page.
    await page.evaluate(() => showView('log'));
    await page.waitForTimeout(500);
    const before = await page.evaluate(() => {
      const right = document.querySelector('#logView > .split-secondary'), left = document.querySelector('#logView > .split-primary');
      right.scrollTop = 200; left.scrollTop = 150;
      return [left.scrollTop, right.scrollTop];
    });
    assert.ok(before[0] > 0 && before[1] > 0, 'anchor: both pages scrolled (' + before + ')');
    await keyboardRoundTrip(page, {width: 951, height: 600});
    assert.strictEqual(await reflows(page), 1);
    const after = await page.evaluate(() => [document.querySelector('#logView > .split-primary').scrollTop, document.querySelector('#logView > .split-secondary').scrollTop]);
    assert.deepStrictEqual(after, before);
  });
});

run();
