'use strict';
// v3.794 (UX-110, owner on the Duo 2026-12-08): unfolded, a split tab's two
// pages scroll independently, at the same time. They were nested scrollers
// (the left page inside the tab, which scrolled the right page), so WebKit
// latched a new swipe to the page still gliding. Now they are siblings: the
// tab doesn't scroll; .split-primary (left) and .split-secondary (right; the
// tab's other elements, moved into it by arrangeSplitsForPosture while
// unfolded, and back to their markers folded) each scroll themselves.
//
// Real app in Chromium (Playwright), on the visual harness's fixture
// (tools/visual/fixture.json) and frozen clock, every split tab: Today, Food,
// History, Care, Coach.
//  1. Neither page contains the other; each is a y scroller; the tab's
//     overflow is hidden. Both pages scroll where their content is longer.
//  2. A touch swipe (CDP Input.dispatchTouchEvent) on one page
//     moves only that page.
//  3. A swipe on the right page while the left is still in a smooth scroll
//     leaves the left page's direction and target unchanged.
//  4. Folded (402x874) the tab's children are the markup's, in its order;
//     unfolding and folding again puts every element back, same order, same
//     boxes.
// Chromium can't reproduce WebKit's gesture latching, so 2-3 prove the
// structure, not the feel: the owner retests on the Duo.
//
// Sabotage: make .posture-split scroll again (overflow-y:auto with the right
// page's content back in the tab), and criteria 1 and 2 fail.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-duo-pages-scroll.js');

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
async function showTab(page, key){
  await page.evaluate(k => showView(k), key);
  await settle(page);
  await page.waitForTimeout(350); // the view's own 0.32 s fade
}
const panes = (page, id) => page.evaluate(id => {
  // Coach's left page is the chat: the panel holds the composer still and its log scrolls (as before this change).
  const view = document.getElementById(id), pane = view.querySelector(':scope > .split-primary'), s = view.querySelector(':scope > .split-secondary');
  const p = pane && (pane.querySelector(':scope > .coach-chat-log') || pane);
  const box = el => { const r = el.getBoundingClientRect(); return {x: r.left + r.width / 2, y: Math.min(r.top + r.height / 2, innerHeight - 120), top: r.top, bottom: r.bottom, left: r.left, right: r.right}; };
  return {hasSecondary: !!s, nested: !!(pane && s && (pane.contains(s) || s.contains(pane))), tabOverflow: getComputedStyle(view).overflowY,
    p: p && {oy: getComputedStyle(p).overflowY, sh: p.scrollHeight, ch: p.clientHeight, st: p.scrollTop, ...box(p)},
    s: s && {oy: getComputedStyle(s).overflowY, sh: s.scrollHeight, ch: s.clientHeight, st: s.scrollTop, n: s.children.length, ...box(s)},
    pageY: scrollY};
}, id);
// A finger drag, as CDP touch events (Input.dispatchTouchEvent): start, 12 moves
// a frame apart, end. (Input.synthesizeScrollGesture's touch source doesn't
// move the left page even before this change; raw touches do.)
async function swipe(page, at, dy){
  const x = Math.round(at.x), y = Math.round(at.y);
  await page.cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
  for(let k = 1; k <= 12; k++){
    await page.cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x, y: Math.round(y - dy * k / 12)}]});
    await page.waitForTimeout(16);
  }
  await page.cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
}

test('criteria 1-2: unfolded (951x669 and 1024x768), every split tab: two sibling scrollers, a tab that doesn\'t scroll, and a swipe moves only its own page', async (assert)=>{
  for(const vp of OPEN){
    const page = await open(vp);
    for(const [key, id] of TABS){
      await showTab(page, key);
      const g = await panes(page, id);
      const tag = `${vp.width}x${vp.height} ${key}`;
      assert.ok(g.hasSecondary, tag + ': a right page (.split-secondary)');
      assert.strictEqual(g.nested, false, tag + ': neither page contains the other');
      assert.strictEqual(g.tabOverflow, 'hidden', tag + ': the tab itself does not scroll');
      assert.strictEqual(g.p.oy, 'auto', tag + ': the left page scrolls itself');
      assert.strictEqual(g.s.oy, 'auto', tag + ': the right page scrolls itself');
      assert.ok(g.s.n > 1, tag + ': anchor: the right page holds the tab\'s cards (' + g.s.n + ')');
      // Swipe each page that has more than a screen of content.
      for(const [side, other] of [['p', 's'], ['s', 'p']]){
        if(g[side].sh <= g[side].ch + 40) continue;
        const before = await panes(page, id);
        await swipe(page, before[side], 240);
        await page.waitForTimeout(500);
        const after = await panes(page, id);
        assert.ok(after[side].st > before[side].st + 40, `${tag}: a swipe on the ${side === 'p' ? 'left' : 'right'} page scrolls it (${before[side].st} -> ${after[side].st})`);
        assert.strictEqual(after[other].st, before[other].st, `${tag}: and not the other page`);
        assert.strictEqual(after.pageY, 0, `${tag}: nor the page`);
        await page.evaluate(id => { const v = document.getElementById(id); for(const el of v.querySelectorAll(':scope > .split-primary, :scope > .split-primary > .coach-chat-log, :scope > .split-secondary')) el.scrollTop = 0; }, id);
      }
    }
    // Anchors: Food's pages are both long in the fixture, so each was swiped.
    // (2026-12-25, v3.912, UX-126: Today's left page is the cover alone now, sized
    // to the page, so it has nothing to scroll; its right page still does.)
    await showTab(page, 'log');
    const t = await panes(page, 'logView');
    assert.ok(t.p.sh > t.p.ch + 40 && t.s.sh > t.s.ch + 40, `${vp.width}x${vp.height}: anchor: Food's two pages are both scrollable (${t.p.sh}/${t.p.ch}, ${t.s.sh}/${t.s.ch})`);
    await showTab(page, 'today');
    const td = await panes(page, 'todayView');
    assert.ok(td.s.sh > td.s.ch + 40, `${vp.width}x${vp.height}: anchor: Today's right page is scrollable (${td.s.sh}/${td.s.ch})`);
    assert.deepStrictEqual(page.errors, []);
    await page.done();
  }
});

test('criterion 3: a swipe on the right page while the left is still gliding leaves the left page\'s direction and target unchanged', async (assert)=>{
  for(const vp of OPEN){
    const page = await open(vp);
    await showTab(page, 'log'); // 2026-12-25 (UX-126): Food, whose left page is long (Today's is the cover alone)
    const g = await panes(page, 'logView');
    const target = Math.min(400, g.p.sh - g.p.ch);
    assert.ok(target > 100, 'anchor: room for a long glide on the left (' + target + ')');
    // The left page glides (a smooth scroll in progress), and the right page is swiped meanwhile.
    await page.evaluate(t => { const p = document.querySelector('#logView > .split-primary'); p.scrollTo({top: t, behavior: 'smooth'}); window.__trace = []; const tick = () => { window.__trace.push(p.scrollTop); if(window.__trace.length < 90) requestAnimationFrame(tick); }; tick(); }, target);
    await page.waitForTimeout(60);
    const mid = await panes(page, 'logView');
    assert.ok(mid.p.st > 0 && mid.p.st < target, `anchor: the left page is mid-glide (${mid.p.st} of ${target})`);
    await swipe(page, mid.s, 200);
    await page.waitForTimeout(900);
    const end = await panes(page, 'logView');
    const trace = await page.evaluate(() => window.__trace);
    assert.strictEqual(end.p.st, target, `${vp.width}x${vp.height}: the left page reached its own target`);
    assert.ok(trace.every((v, k) => k === 0 || v >= trace[k - 1]), `${vp.width}x${vp.height}: and never moved the other way`);
    assert.ok(end.s.st > 40, `${vp.width}x${vp.height}: the right page took its own swipe (${end.s.st})`);
    assert.strictEqual(end.pageY, 0);
    await page.done();
  }
});

test('criterion 4: folded (402x874) every tab is the markup\'s children in order; unfolding and folding again puts every element back, same order, same boxes', async (assert)=>{
  const page = await open({width: 402, height: 874});
  const order = id => page.evaluate(id => [...document.getElementById(id).children].filter(c => !c.classList.contains('split-secondary'))
    .map(c => ({k: c.id || c.className, r: (b => [b.top, b.left, b.width, b.height].map(Math.round).join(','))(c.getBoundingClientRect())})), id);
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for(const [key, id] of TABS){
    await showTab(page, key);
    const folded = await order(id);
    const sec = await page.evaluate(id => { const s = document.querySelector(`#${id} > .split-secondary`); return s ? {n: s.children.length, d: getComputedStyle(s).display} : null; }, id);
    if(sec){ assert.strictEqual(sec.n, 0, key + ': folded, the right page holds nothing'); assert.strictEqual(sec.d, 'contents'); }
    // The markup's own first children, in order (ids where they have them): the folded tab starts the same way.
    const markupIds = [...src.slice(src.indexOf(`<div id="${id}"`)).matchAll(/\n  {4}<(?:div|section)[^>]*?\bid="([^"]+)"/g)].slice(0, 3).map(m => m[1]);
    const liveIds = folded.map(f => f.k).filter(k => markupIds.includes(k));
    assert.deepStrictEqual(liveIds, markupIds.filter(i => folded.some(f => f.k === i)), key + ': the markup\'s order');
    // Unfold, then fold again.
    await page.setViewportSize({width: 951, height: 669}); await settle(page);
    const unfoldedN = await page.evaluate(id => (document.querySelector(`#${id} > .split-secondary`) || {children: []}).children.length, id);
    assert.ok(unfoldedN > 1, key + ': anchor: unfolded, the right page holds the cards');
    await page.setViewportSize({width: 402, height: 874}); await settle(page);
    await showTab(page, key);
    assert.deepStrictEqual(await order(id), folded, key + ': folded again: same elements, same order, same boxes');
  }
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

// Review fixes (code-review, medium). Sabotage: read only ':scope > .card' again
// and the first fails; restore each node to a marker made at unfold (the first
// version) and the second and third fail.
test('review: unfolded, global search still finds every split tab\'s cards (they are in the right page now)', async (assert)=>{
  const titles = async vp => { const page = await open(vp); const t = await page.evaluate(() => collectSearchSections().filter(x => ['today', 'log', 'history', 'care', 'coach'].includes(x.tab) /* the split tabs (Learn's own pane is older: flagged) */ && x.id !== 'exerciseDetailCard' /* titled only unfolded: the lift you are on */).map(x => x.tab + ':' + x.title).sort()); await page.done(); return t; };
  const folded = await titles({width: 402, height: 874}), unfolded = await titles({width: 951, height: 669});
  assert.ok(folded.length > 15, 'anchor: ' + folded.length + ' sections folded');
  assert.deepStrictEqual(unfolded, folded);
});
test('review: launched unfolded, then folded: Today\'s cover is first again, also after another tab and back', async (assert)=>{
  const page = await open({width: 951, height: 669});
  assert.strictEqual(await page.evaluate(() => document.getElementById('upNext').parentElement.classList.contains('today-session-pane')), true, 'anchor: unfolded, the cover leads the left page');
  await page.setViewportSize({width: 402, height: 874}); await settle(page);
  const first = () => page.evaluate(() => [...document.getElementById('todayView').children].find(c => c.getClientRects().length).id);
  assert.strictEqual(await first(), 'upNext');
  await showTab(page, 'history'); await showTab(page, 'today');
  assert.strictEqual(await first(), 'upNext', 'after History and back');
  assert.strictEqual(await page.evaluate(() => !!document.querySelector('#todayView > .split-secondary')), false, 'folded, the right page is gone');
  await page.done();
});
test('review: a card its owner moves while unfolded keeps that place when folded (the profile card between its slots)', async (assert)=>{
  const page = await open({width: 951, height: 669});
  await page.evaluate(() => document.getElementById('profileCardTopSlot').after(document.getElementById('profileCard')));
  await page.setViewportSize({width: 402, height: 874}); await settle(page);
  const ids = await page.evaluate(() => [...document.getElementById('todayView').children].map(c => c.id || c.className));
  const at = id => ids.indexOf(id);
  assert.strictEqual(at('profileCard'), at('profileCardTopSlot') + 1, 'right after the top slot: ' + ids.join(' | '));
  assert.ok(at('profileCard') < ids.findIndex(i => /split-primary/.test(i)), 'and before the session, as its owner put it');
  await page.done();
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
