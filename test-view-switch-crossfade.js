'use strict';
// 2026-12-23 (v3.890, UXR-1, owner pick; design vision §3.8) — DELIBERATE RE-PIN: a tab
// switch settles in under 200 ms. The exit fade below (H1.3) is gone: the old view hides at
// once, the new one shows at once with one 140 ms opacity fade (.view-enter, no slide), and
// switchView no longer forces a reflow or replays the card stagger. The H1.3 history:
// Behavioral coverage for Phase H1.3: switchView's outgoing-view exit fade.
// Previously the outgoing view's display:none was applied synchronously in
// the same tick the incoming view started its enter animation — a hard cut
// underneath a soft entrance. Now the outgoing view gets a .view-exit class
// (a 150ms fade-out) and only receives display:none after that timeout,
// guarded so a rapid second switch can't let a stale timeout hide a view
// that's since become active again.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
// 2026-10-28 (v3.482): switchView wires clearViewEnter (test-analysis-index-visual-weight.js).
// 2026-11-06 (v3.509): switchView scrolls to the top through scrollAppToTop, which also resets an open foldable's two panes.
const switchViewSrc = extractFunction(src, 'clearViewEnter') + '\n' + extractFunction(src, 'scrollAppToTop') + '\n' + extractFunction(src, 'switchView') + '\n' + extractConst(src, 'TODAY_CHROME_MOVES') + '\n' + extractFunction(src, 'syncTodayChrome') + '\n' + extractFunction(src, 'syncAppFooter') /* 2026-12-06 (v3.728, UX-84) */ /* 2026-11-17 (v3.601, UX-20): switchView folds Today's chrome into the cover */;
// Tab-layout audit (v3.160): switchView reads this to decide when the
// "More" pill (navCare/navCoach/navLearn's new home) should show as
// active — a real dependency, not incidental, so it's extracted alongside
// switchView itself rather than stubbed.
const movedToMoreSrc = extractConst(src, 'MOVED_TO_MORE');
// 2026-11-24 (v3.653, UX-17b): switchView no longer hides the gym offer (gone with Gym mode).

const bodyHtml = `
  <div id="todayView"></div>
  <div id="logView"></div>
  <div id="analysisView"></div>
  <div id="historyView"></div>
  <div id="careView"></div>
  <div id="coachView"></div>
  <div id="learnView"></div>
  <button id="navToday"></button>
  <button id="navLog"></button>
  <button id="navAnalysis"></button>
  <button id="navHistory"></button>
  <button id="navCare"></button>
  <button id="navCoach"></button>
  <button id="navLearn"></button>
  <button id="navMore"></button>
  <div id="stickyDayHeader" class="visible"></div>
  <div id="logDateBar"></div>
`;

function globals(){
  return `
    window.storage = { set: async ()=>{} };
    window.renderLogDateBar = ()=>{};
    window.matchMedia = window.matchMedia || (()=> ({matches:false}));
  `;
}

const fs = require('fs');
const path = require('path');
const http = require('http');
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
async function app({scheme = 'dark', width = 402, view = 'today', motion = 'reduce'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height: 874}, serviceWorkers: 'block', reducedMotion: motion, colorScheme: scheme});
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



const { test, run } = makeRunner('test-view-switch-crossfade.js');

function sw(extra, reduce){
  return runJsdom(bodyHtml, globals() + (reduce ? 'window.matchMedia = ()=> ({matches:true});' : ''), [movedToMoreSrc, switchViewSrc, `
    window.__reads = 0;
    const d = Object.getOwnPropertyDescriptor(window.HTMLElement.prototype, 'offsetWidth');
    Object.defineProperty(window.HTMLElement.prototype, 'offsetWidth', {configurable: true, get(){ window.__reads++; return d ? d.get.call(this) : 0; }});
    ${extra}
  `]);
}

test('v3.890: the outgoing view is hidden at once (no .view-exit, no timeout); the incoming one shows with .view-enter', (assert)=>{
  const { document } = sw(`switchView('today'); switchView('log');`);
  const today = document.getElementById('todayView'), log = document.getElementById('logView');
  assert.strictEqual(today.style.display, 'none', 'the old view is hidden at once');
  assert.strictEqual(today.classList.contains('view-exit'), false, 'no exit phase');
  assert.strictEqual(log.style.display, '', 'the new view shows at once');
  assert.strictEqual(log.classList.contains('view-enter'), true, 'with its short fade');
});

test('v3.890: switchView forces no layout (no offsetWidth read) and adds no card stagger', (assert)=>{
  const { document, window: win } = sw(`document.getElementById('logView').innerHTML = '<div class="card"></div><div class="card"></div>'; switchView('today'); switchView('log');`);
  assert.strictEqual(win.__reads, 0, 'no forced reflow');
  assert.strictEqual(document.querySelectorAll('#logView .card-stagger').length, 0, 'no card stagger');
});

test('rapid re-switch: back to a view at once leaves it shown, and the other hidden', (assert)=>{
  const { document } = sw(`switchView('today'); switchView('log'); switchView('today');`);
  assert.strictEqual(document.getElementById('todayView').style.display, '');
  assert.strictEqual(document.getElementById('logView').style.display, 'none');
});

test('reduced motion: instant: no .view-enter, the outgoing view hidden at once', (assert)=>{
  const { document } = sw(`switchView('today'); switchView('log');`, true);
  assert.strictEqual(document.getElementById('logView').classList.contains('view-enter'), false);
  assert.strictEqual(document.getElementById('todayView').style.display, 'none');
});

test('v3.890 (Chromium): after a tab tap no animation is left by 200 ms, the new view is visible on its first frame, and a second visit runs no card animation', async (assert)=>{
  const r = await app({motion: 'no-preference'}, async page => {
    // ENG-17 (2026-12-28): the 200 ms budget is measured from the tap's own frame, by each
    // animation's own timing (delay plus duration), not by a wall clock a busy machine delays.
    // Every animation on the view at its first frame, and any its render starts just after,
    // must end within 200 ms of its own start, and nothing may still be running after them.
    const tap = async (id, view) => page.evaluate(async ([id, view]) => {
      document.getElementById(id).click();
      await new Promise(r => requestAnimationFrame(() => r()));
      const v = document.getElementById(view), firstOpacity = Number(getComputedStyle(v).opacity), shown = getComputedStyle(v).display !== 'none';
      const mine = a => a.effect && a.effect.target && (a.effect.target === v || v.contains(a.effect.target));
      const atFirst = document.getAnimations().filter(a => mine(a) && a.playState !== 'finished');
      const longer = a => !(a.effect.getComputedTiming().endTime <= 200);
      const cardAnims = atFirst.filter(a => a.animationName === 'cardRise' && a.effect.target.matches('.card'));
      const viewAnims = document.getAnimations().filter(a => a.effect && a.effect.target === v).map(a => a.animationName);
      await Promise.all(atFirst.map(a => a.finished.catch(() => {})));
      // One the render cancels, or whose element it replaces (Food rebuilds its rows), isn't left running.
      const playedOut = a => a.playState === 'finished' && a.effect.target.isConnected;
      const over = atFirst.filter(a => playedOut(a) && longer(a));
      // Animations the switch's render started a little after the first frame (a row's rise)
      // are held to the same 200 ms of their own; once they're done, nothing may still run.
      const later = document.getAnimations().filter(a => mine(a) && a.playState === 'running' && !atFirst.includes(a));
      await Promise.all(later.map(a => a.finished.catch(() => {})));
      const lateOver = later.filter(a => playedOut(a) && longer(a));
      await new Promise(r => requestAnimationFrame(() => r()));
      const still = document.getAnimations().filter(a => mine(a) && a.playState === 'running' && !atFirst.includes(a) && !later.includes(a));
      const left = [...over, ...lateOver, ...still];
      return {shown, firstOpacity, left: left.map(a => a.animationName || a.constructor.name), cardAnims: cardAnims.length, viewAnims};
    }, [id, view]);
    await page.evaluate(async () => { await addFoodToLog({name: 'Apple', cal: 95, pro: 0, carb: 25, fat: 0}); }); // a row Food rebuilds on each visit
    // The row is in and no longer new: buildSwipeItem lets a row rise until it has been seen
    // for 600 ms (seenSwipeRows), so the first tap below measures the switch, not this row.
    await page.waitForFunction(() => [...document.querySelectorAll('#logView .swipe-item')].some(x => /Apple/.test(x.textContent))
      && [...seenSwipeRows.values()].every(t0 => performance.now() - t0 > 600), null, {timeout: 10000});
    const first = await tap('navLog', 'logView');
    await tap('navToday', 'todayView');
    const second = await tap('navLog', 'logView');
    // review: a row added after the switch's render still rises
    const added = await page.evaluate(async () => { await new Promise(r => setTimeout(r, 100)); await addFoodToLog({name: 'Banana', cal: 105, pro: 1, carb: 27, fat: 0}); await new Promise(r => setTimeout(r, 300));
      return document.querySelectorAll('#logView .swipe-item.card-stagger').length; });
    // review 2: a row added right after a switch (a flow that opens Food and adds) still rises
    const sameTick = await page.evaluate(async () => { document.getElementById('navToday').click(); await new Promise(r => setTimeout(r, 200));
      document.getElementById('navLog').click(); await new Promise(r => setTimeout(r, 50)); // (an add in the very same tick races the tab's own reload of the log: pre-existing, noted in the PR)
      await addFoodToLog({name: 'Cherries', cal: 50, pro: 1, carb: 12, fat: 0}); await new Promise(r => setTimeout(r, 300));
      return [...document.querySelectorAll('#logView .swipe-item')].filter(x => /Cherries/.test(x.textContent) && x.classList.contains('card-stagger')).length; });
    // review: a fade cancelled mid-way (the view hidden by other code) doesn't leave .view-enter on
    const cancelled = await page.evaluate(async () => { document.getElementById('navToday').click(); await new Promise(r => setTimeout(r, 200)); document.getElementById('navAnalysis').click();
      const v = document.getElementById('analysisView'); await new Promise(r => requestAnimationFrame(r)); const had = v.classList.contains('view-enter'); v.style.display = 'none'; await new Promise(r => setTimeout(r, 200));
      document.getElementById('navToday').click(); await new Promise(r => setTimeout(r, 200)); document.getElementById('navAnalysis').click(); await new Promise(r => setTimeout(r, 300));
      return {had, after: v.classList.contains('view-enter')}; }); // the next visit leaves no stuck class
    return {first, second, added, cancelled, sameTick};
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.added >= 1, 'a row added after the switch still rises: ' + r.added);
  assert.strictEqual(r.sameTick, 1, 'a row added right after the switch still rises');
  assert.deepStrictEqual(r.cancelled, {had: true, after: false}, 'a fade cut off mid-way leaves no .view-enter (and its will-change) after the next visit');
  for(const [k, x] of Object.entries({first: r.first, second: r.second})){
    assert.ok(x.shown && x.firstOpacity >= 0.4, k + ': visible from the first frame: ' + JSON.stringify(x));
    assert.deepStrictEqual(x.left, [], k + ': settled within 200 ms');
  }
  assert.strictEqual(r.second.cardAnims, 0, 'criterion 2: no card animations on a second visit');
});

run();
