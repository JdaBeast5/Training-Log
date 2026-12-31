'use strict';
// v3.998 (UX-138d): upright on the Duo, Progress turns one page into two (or back) when its
// lead appears or hides while you're on it. Since v3.934 that reset to the top; now the
// place (a dashboard card at the current line) is taken just before renderProgressLead
// writes the lead and put back once the pages have changed (under a sheet, once it frees
// the page). A scroll of yours in between wins.
// Real page, Chromium, the fixture, the harness's DUO_PORT 669×869 with fold-across, and
// scroll anchoring off (overflow-anchor:none) as on iOS Safari, which has none. The
// lead is shown and hidden through its real path: renderProgressLead, with readExCorpus
// returning nothing to hide it and the real one to show it.
//  1. The lead appears: C, 40px past the reading line, is 40px past the bottom page's line; scrollY 0.
//  2. The lead hides: C, 40px past the bottom page's line, is 40px past the reading line.
//  3. At the top: both pages at 0 when the lead appears; reading the lead when it hides leaves the window at 0.
//  4. The jump rail: C read under the stuck rail is under the rail stuck in the bottom page.
//  5. Under Settings: the panes and lock offset stay 0 while it's open; closing it puts C back.
//  6. Your scroll wins: a wheel between capture and restore means no restore.
//  7. No change elsewhere: at 402 and at 951×587, toggling the lead leaves every scroll as
//     a copy without the change leaves it.
// Sabotage: (a) skip the restore: 1, 2 and 5 fail; (b) capture after the lead's write: 1
// fails by the lead's height; (c) drop the gesture check: 6 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-progress-lead-place.js');

const ROOT = __dirname;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const APP_VERSION = SRC.match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};
const FOLD = 475.5;
let TRANSFORM = null, shared = null;

function seed(view){
  const s = {};
  for(const [k, v] of Object.entries(FIX)) s[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  Object.assign(s, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02', [NS + 'week-streak-last-celebrated']: '8'});
  return s;
}
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
      res.end(path.basename(file) === 'index.html' && TRANSFORM ? Buffer.from(TRANSFORM(buf.toString('utf8'))) : buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function settle(page){
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(resolve => {
    let timer = null; const done = () => { obs.disconnect(); clearTimeout(cap); resolve(); };
    const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 300); });
    obs.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
    timer = setTimeout(done, 300); const cap = setTimeout(done, 6000);
  }));
  await page.evaluate(() => { for(const a of document.getAnimations()){ try{ a.finish(); }catch(e){} } });
}
async function open(vp){
  if(!shared){ const { chromium } = require('playwright'); const server = await serve(); shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: vp, deviceScaleFactor: 1, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  // overflow-anchor:none: iOS Safari (and so the Duo's installed app) has no CSS scroll anchoring; Chromium's would quietly hide sabotage (b).
  await context.addInitScript(({s, fold}) => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = `body.fold-across{--fold-y:${fold}px !important} *{overflow-anchor:none !important}`; document.head.appendChild(st); }); }, {s: seed('analysis'), fold: FOLD});
  const page = await context.newPage();
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.evaluate(() => { syncFoldAcross(); window.__realCorpus = readExCorpus; });
  await settle(page);
  page.done = () => context.close();
  return page;
}
async function done(){ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
const UP = {width: 669, height: 869}, PHONE = {width: 402, height: 874}, UNFOLDED = {width: 951, height: 587};

// In the page: the lines exactly as wirePostureContinuity's readingLine and pageLine measure them.
const LINES = `
  window.__readingLine = () => { const view = document.getElementById('analysisView'); const scrim = document.querySelector('.status-scrim');
    let top = scrim ? Math.max(0, scrim.getBoundingClientRect().bottom) : 0; const rail = view.querySelector('.analysis-index');
    if(rail){ const r = rail.getBoundingClientRect(); if(r.height > 0 && r.top <= top + 1) top = Math.max(top, r.bottom); } return top + 8; };
  window.__pageLine = page => { const pageTop = page.getBoundingClientRect().top; let top = pageTop; const rail = page.querySelector(':scope > .analysis-index');
    if(rail){ const r = rail.getBoundingClientRect(), cs = getComputedStyle(rail); if(r.height > 0 && cs.position === 'sticky') top = Math.max(top, pageTop + (parseFloat(getComputedStyle(page).paddingTop) || 0) + (parseFloat(cs.top) || 0) + r.height); }
    return top + 8; };
  window.__bottom = () => document.querySelector('#analysisView > .split-secondary');
  window.__lead = async show => { window.readExCorpus = show ? window.__realCorpus : async () => []; await renderProgressLead(); window.readExCorpus = window.__realCorpus; };
  // C: a dashboard card (not in the lead) with room above and below; marked data-t="c".
  // Setup: open every collapsed group, so the dashboard has length to scroll.
  window.__openGroups = () => { document.querySelectorAll('#analysisView .group-collapsed').forEach(g => g.classList.remove('group-collapsed')); };
  // C: a dashboard card (not in the lead), tall, in the middle third of the page, so either scroller can put it on its line.
  window.__pickC = () => { const lead = document.getElementById('progressLead'); const b = __bottom();
    const doc = b ? b.scrollHeight : document.scrollingElement.scrollHeight;
    const at = c => b ? c.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop : c.getBoundingClientRect().top + scrollY;
    const cards = [...document.querySelectorAll('#analysisView .card')].filter(c => !lead.contains(c) && c.getBoundingClientRect().height > 120)
      .filter(c => { const t = at(c); return t > doc / 3 && t < doc * 2 / 3; });
    const c = cards[0]; c.dataset.t = 'c'; return c.getBoundingClientRect().height; };
  window.__C = () => document.querySelector('[data-t="c"]').getBoundingClientRect().top;
`;
const prep = async page => { await page.evaluate(LINES); await page.evaluate(() => __openGroups()); await settle(page); };
// Puts C 40px past a line: the window's reading line (one page) or the bottom page's (two).
async function placeC(page, paged){
  for(let k = 0; k < 3; k++){
    await page.evaluate(paged => { const line = paged ? __pageLine(__bottom()) : __readingLine(); const by = __C() - (line - 40);
      if(paged) __bottom().scrollTop += by; else window.scrollBy({top: by, behavior: 'instant'}); }, paged);
    await page.waitForTimeout(80);
  }
  return page.evaluate(paged => (paged ? __pageLine(__bottom()) : __readingLine()) - __C(), paged);
}
const paged = page => page.evaluate(() => document.getElementById('analysisView').classList.contains('posture-split'));

async function leadAppears(){
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  const onePage = !(await paged(page));
  await page.evaluate(() => __pickC());
  const before = await placeC(page, false);
  const railStuck = await page.evaluate(() => { const r = document.querySelector('#analysisView .analysis-index'); const s = document.querySelector('.status-scrim'); return !!r && r.getBoundingClientRect().top <= (s ? s.getBoundingClientRect().bottom : 0) + 1; });
  await page.evaluate(() => __lead(true)); await settle(page);
  const r = await page.evaluate(() => ({paged: document.getElementById('analysisView').classList.contains('posture-split'), off: __bottom() ? __pageLine(__bottom()) - __C() : null, y: window.scrollY,
    railInBottom: !!(__bottom() && __bottom().querySelector(':scope > .analysis-index'))}));
  await page.done();
  return {onePage, before, railStuck, ...r};
}
test('1 and 4: the lead appears: C, 40px past the reading line (under the stuck rail), is 40px past the bottom page\'s line (under its rail); scrollY 0', async assert => {
  const r = await leadAppears();
  assert.ok(r.onePage, 'anchor: one page with the lead hidden');
  assert.ok(Math.abs(r.before - 40) <= 2, 'anchor: C 40px past the reading line: ' + r.before);
  assert.ok(r.railStuck, 'anchor (4): read under the stuck jump rail');
  assert.ok(r.paged, 'two pages once the lead shows');
  assert.ok(r.railInBottom, 'anchor (4): the rail is in the bottom page');
  assert.ok(Math.abs(r.off - 40) <= 2, `C is 40px past the bottom page's line (${r.off})`);
  assert.strictEqual(r.y, 0);
});

async function leadHides(){
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(true)); await settle(page);
  const twoPages = await paged(page);
  await page.evaluate(() => __pickC());
  const before = await placeC(page, true);
  await page.evaluate(() => __lead(false)); await settle(page);
  const r = await page.evaluate(() => ({paged: document.getElementById('analysisView').classList.contains('posture-split'), off: __readingLine() - __C()}));
  await page.done();
  return {twoPages, before, ...r};
}
test('2: the lead hides: C, 40px past the bottom page\'s line, is 40px past the reading line', async assert => {
  const r = await leadHides();
  assert.ok(r.twoPages, 'anchor: two pages with the lead');
  assert.ok(Math.abs(r.before - 40) <= 2, 'anchor: ' + r.before);
  assert.ok(!r.paged, 'one page');
  assert.ok(Math.abs(r.off - 40) <= 2, `C is 40px past the reading line (${r.off})`);
});

test('3: at the top: both pages at 0 when the lead appears; reading the lead when it hides leaves the window at 0', async assert => {
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
  await page.evaluate(() => __lead(true)); await settle(page);
  const a = await page.evaluate(() => ({y: window.scrollY, pages: [...document.querySelectorAll('#analysisView > .split-primary, #analysisView > .split-secondary')].map(p => p.scrollTop)}));
  assert.strictEqual(a.y, 0); assert.deepStrictEqual(a.pages, [0, 0]);
  // Reading the lead (the top page): the bottom page at its top.
  await page.evaluate(() => { __bottom().scrollTop = 0; document.querySelector('#analysisView > .split-primary').scrollTop = 30; });
  await page.evaluate(() => __lead(false)); await settle(page);
  assert.strictEqual(await page.evaluate(() => window.scrollY), 0, 'the window at 0');
  await page.done();
});

async function underSettings(){
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  await page.evaluate(() => __pickC());
  const before = await placeC(page, false);
  await page.evaluate(() => document.getElementById('settingsCog').click()); await settle(page);
  const locked = await page.evaluate(() => document.body.classList.contains('scroll-locked'));
  await page.evaluate(() => __lead(true)); await settle(page);
  const during = await page.evaluate(() => ({bottom: __bottom() ? __bottom().scrollTop : null, top: document.body.style.top}));
  await page.evaluate(() => document.getElementById('settingsClose').click()); await settle(page);
  const off = await page.evaluate(() => __pageLine(__bottom()) - __C());
  await page.done();
  return {before, locked, during, off};
}
test('5: under Settings: the panes and lock offset stay 0 while it\'s open; closing it puts C 40px past the bottom page\'s line', async assert => {
  const r = await underSettings();
  assert.ok(Math.abs(r.before - 40) <= 2 && r.locked, 'anchor: C placed, the sheet holds the page');
  assert.strictEqual(r.during.bottom, 0); assert.strictEqual(r.during.top, '0px', 'as today, while it is open');
  assert.ok(Math.abs(r.off - 40) <= 2, `after closing: ${r.off}`);
});

async function wheelBetween(){
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  await page.evaluate(() => __pickC());
  await placeC(page, false);
  // The real capture, a wheel of yours, then the lead's write and the page change, as renderProgressLead does them.
  await page.evaluate(() => { syncAnalysisPages.capturePlace(); document.dispatchEvent(new WheelEvent('wheel', {bubbles: true})); const lead = document.getElementById('progressLead'); lead.innerHTML = '<p>lead</p>'; lead.hidden = false; syncAnalysisPages(); });
  await settle(page);
  const bottom = await page.evaluate(() => __bottom().scrollTop);
  await page.done();
  return bottom;
}
test('6: your scroll wins: a wheel between capture and restore means no restore', async assert => {
  assert.strictEqual(await wheelBetween(), 0, 'the bottom page stays where it was (its top), not moved to C');
});

async function scrollsAfterToggle(vp){
  const page = await open(vp); await prep(page);
  await page.evaluate(() => window.scrollTo({top: 900, behavior: 'instant'})); await page.waitForTimeout(150);
  await page.evaluate(() => __lead(false)); await settle(page);
  await page.evaluate(() => __lead(true)); await settle(page);
  const r = await page.evaluate(() => ({y: window.scrollY, panes: [...document.querySelectorAll('#analysisView, #analysisView *')].filter(e => e.scrollTop > 0).map(e => (e.id || e.className) + ':' + e.scrollTop)}));
  await page.done();
  return r;
}
// Review fixes.
test('review: a line in the gap between two cards keeps the card below at its distance', async assert => {
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  // Two cards one after the other with a gap; put the line in the middle of it.
  const ok = await page.evaluate(() => { const lead = document.getElementById('progressLead');
    const cards = [...document.querySelectorAll('#analysisView .card')].filter(c => !lead.contains(c) && c.getBoundingClientRect().height > 60).map(c => ({c, r: c.getBoundingClientRect()})).sort((a, b) => a.r.top - b.r.top);
    const doc = document.scrollingElement.scrollHeight;
    for(let k = 0; k + 1 < cards.length; k++){ const a = cards[k], b = cards[k + 1]; const gap = b.r.top - a.r.bottom; const t = b.r.top + scrollY;
      if(gap >= 6 && t > doc / 3 && t < doc * 2 / 3 && !a.c.contains(b.c) && !b.c.contains(a.c)){ b.c.dataset.t = 'c'; window.__gap = gap; return true; } } return false; });
  assert.ok(ok, 'anchor: two cards with a gap');
  for(let k = 0; k < 3; k++){ await page.evaluate(() => { const line = __readingLine(); window.scrollBy({top: __C() - (line + __gap / 2), behavior: 'instant'}); }); await page.waitForTimeout(80); }
  const before = await page.evaluate(() => __readingLine() - __C());
  assert.ok(before < 0, 'anchor: the line is above the lower card, in the gap: ' + before);
  await page.evaluate(() => __lead(true)); await settle(page);
  const after = await page.evaluate(() => __pageLine(__bottom()) - __C());
  assert.ok(Math.abs(after - before) <= 2, `the card below at the same distance (${after} vs ${before})`);
  await page.done();
});

test('review: the lead appears and hides under one sheet: closing it goes back to the place first held', async assert => {
  const page = await open(UP); await prep(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  await page.evaluate(() => __pickC()); const before = await placeC(page, false);
  await page.evaluate(() => document.getElementById('settingsCog').click()); await settle(page);
  await page.evaluate(() => __lead(true)); await settle(page);
  await page.evaluate(() => __lead(false)); await settle(page);
  await page.evaluate(() => document.getElementById('settingsClose').click()); await settle(page);
  const r = await page.evaluate(() => ({paged: document.getElementById('analysisView').classList.contains('posture-split'), off: __readingLine() - __C()}));
  assert.ok(Math.abs(before - 40) <= 2 && !r.paged, 'anchor: one page again');
  assert.ok(Math.abs(r.off - 40) <= 2, `C is back 40px past the reading line, not the top (${r.off})`);
  await page.done();
});

test('review: a held place is applied only while still upright and folded across (an unfold since leaves it to the posture restore)', assert => {
  const i = SRC.indexOf('function applyProgressPlace(place, view){');
  assert.match(SRC.slice(i, i + 700), /if\(!document\.body\.classList\.contains\('fold-across'\) \|\| \(typeof isOpenPosture === 'function' && isOpenPosture\(\)\)\) return;/);
});

const RESTORE = "    if(syncAnalysisPages.restorePlace) syncAnalysisPages.restorePlace(view); // v3.998 (UX-138d): the place taken before the lead changed\n";
const CAPTURE = "  if(typeof syncAnalysisPages === 'function' && syncAnalysisPages.capturePlace) syncAnalysisPages.capturePlace(); // v3.998 (UX-138d): after the awaits, just before the lead is written\n";
const GESTURE = "    if(!place || freeGestures !== place.gestures) return; // your scroll since the capture wins (not a tap on a sheet)\n";
const withoutChange = t => t.replace(RESTORE, '').replace(CAPTURE, '');
test('7: at 402 and at 951×587, toggling the lead leaves every scroll as a copy without the change leaves it', async assert => {
  for(const vp of [PHONE, UNFOLDED]){
    const now = await scrollsAfterToggle(vp);
    TRANSFORM = withoutChange; await done();
    let before; try{ before = await scrollsAfterToggle(vp); } finally{ TRANSFORM = null; await done(); }
    assert.deepStrictEqual(now, before, JSON.stringify(vp));
  }
});

test('sabotage (a): skip the restore, and criteria 1, 2 and 5 fail', async assert => {
  for(const [s, n] of [[RESTORE, 1], [CAPTURE, 1], [GESTURE, 1]]) assert.strictEqual(SRC.split(s).length - 1, n, 'anchor');
  TRANSFORM = t => t.replace(RESTORE, ''); await done();
  try{
    const a = await leadAppears(); assert.ok(Math.abs(a.off - 40) > 2, '1 fails: ' + a.off);
    const b = await leadHides(); assert.ok(Math.abs(b.off - 40) > 2, '2 fails: ' + b.off);
    const c = await underSettings(); assert.ok(Math.abs(c.off - 40) > 2, '5 fails: ' + c.off);
  } finally{ TRANSFORM = null; await done(); }
});

test('sabotage (b): capture after the lead\'s write, and criterion 1 fails by the lead\'s height', async assert => {
  const AFTER = '  el.hidden = false;\n  if(typeof syncAnalysisPages === \'function\') syncAnalysisPages(); // v3.933 (UX-138b): the lead is the top page upright\n';
  assert.strictEqual(SRC.split(AFTER).length - 1, 1, 'anchor: the lead is shown, once');
  TRANSFORM = t => t.replace(CAPTURE, '').replace(AFTER, AFTER.replace("  if(typeof syncAnalysisPages", "  if(syncAnalysisPages.capturePlace) syncAnalysisPages.capturePlace();\n  if(typeof syncAnalysisPages")); await done();
  try{ const a = await leadAppears(); assert.ok(Math.abs(a.off - 40) > 2, '1 fails: ' + a.off); }
  finally{ TRANSFORM = null; await done(); }
});

test('sabotage (c): drop the gesture check, and criterion 6 fails', async assert => {
  TRANSFORM = t => t.replace(GESTURE, '    if(!place) return;\n'); await done();
  try{ assert.ok(await wheelBetween() > 0, 'restored despite the wheel'); }
  finally{ TRANSFORM = null; await done(); }
});

test('no page errors', async assert => { await done(); assert.ok(true); });

run();
