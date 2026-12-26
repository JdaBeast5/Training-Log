'use strict';
// v3.932 (UX-138): upright on the Duo, every split tab but Today is two pages (top
// and bottom), as the open screen is two side by side. isPagedLayout() gathers the
// pages (arrangeSplitsForPosture, Food's and Learn's panes), the top page is a
// --surface-1 sheet to 12px above the fold, the bottom page starts 12px under it.
// History puts the day on top and the month on the bottom page (owner's pick, A).
//  1. Real page, Chromium: at 669x869 #logView has a .split-secondary holding
//     #foodAddPane; resized to a phone (402x874), the tab's children are back in
//     their phone order exactly, and the pane is gone. Sabotage (a served copy that
//     skips the move-back): the order differs.
//  2. Chromium 669x869 (fold 475.5), dark and light, Food / History / Care / Coach /
//     Learn: no visible text or tap target meets 463.5-487.5 at rest; the pixel at
//     (334, 450) is --surface-1 and at (334, 475) the ground; Coach's composer ends
//     at or above 463.5; History's top page is the day, its month the bottom page.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-upright-pages.js');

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
      res.end(path.basename(file) === 'index.html' && TRANSFORM ? Buffer.from(TRANSFORM(buf.toString('utf8'))) : buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
let TRANSFORM = null;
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




const zlib = require('zlib');
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FOLD = 475.5;
function pixel(png){ let i = 8, idat = []; while(i < png.length){ const len = png.readUInt32BE(i), type = png.toString('ascii', i + 4, i + 8); if(type === 'IDAT') idat.push(png.slice(i + 8, i + 8 + len)); i += 12 + len; } const raw = zlib.inflateSync(Buffer.concat(idat)); return [raw[1], raw[2], raw[3]]; }
const near = (a, b, tol = 4) => a.every((v, k) => Math.abs(v - b[k]) <= tol);
const rgb = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);

let shared = null;
async function openView(vp, view, scheme = 'dark', insets = {top: 82, right: 0, bottom: 34, left: 0}){
  if(!shared){ const { chromium } = require('playwright'); const server = await serve(); shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: vp, deviceScaleFactor: 1, hasTouch: true, colorScheme: scheme, reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(({s, fold}) => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = `body.fold-across{--fold-y:${fold}px !important}`; document.head.appendChild(st); }); }, {s: {...seed(), [NS + 'active-view']: view}, fold: FOLD});
  const page = await context.newPage();
  if(insets) await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets});
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.evaluate(() => syncFoldAcross()); await settle(page);
  page.done = () => context.close();
  return page;
}
const ORDER = () => [...document.getElementById('logView').childNodes].map(n => n.nodeType === 1 ? (n.id || n.className || n.tagName) : n.nodeType === 8 ? '#' + n.nodeValue : null).filter(Boolean).join('|');

async function foldCycle(assert, label){
  const page = await openView({width: 402, height: 874}, 'log', 'dark', null);
  const phone = await page.evaluate(ORDER);
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(400); await settle(page);
  const up = await page.evaluate(() => ({across: document.body.classList.contains('fold-across'), sec: !!document.querySelector('#logView > .split-secondary'), pane: !!document.querySelector('#logView > .split-secondary #foodAddPane')}));
  await page.setViewportSize({width: 402, height: 874}); await page.waitForTimeout(400); await settle(page);
  const back = await page.evaluate(ORDER);
  const gone = await page.evaluate(() => !document.querySelector('#logView > .split-secondary') && !document.getElementById('foodAddPane'));
  await page.done();
  return {phone, up, back, gone};
}

test('1: upright, Food gathers its pages (the add pane in the bottom page); back on a phone, the exact phone order', async assert => {
  const r = await foldCycle(assert);
  assert.ok(r.up.across, 'anchor: 669x869 is the upright Duo');
  assert.ok(r.up.sec && r.up.pane, '#logView > .split-secondary holds #foodAddPane');
  assert.strictEqual(r.back, r.phone, 'the phone order, exactly');
  assert.ok(r.gone, 'the pages are gone');
});

test('1b: Learn too: upright it gathers its pages; back on a phone, its exact phone order, with no leftover wrapper', async assert => {
  const L = () => [...document.getElementById('learnView').childNodes].map(n => n.nodeType === 1 ? (n.id || n.className || n.tagName) : n.nodeType === 8 ? '#' + n.nodeValue : null).filter(Boolean).join('|');
  const page = await openView({width: 402, height: 874}, 'learn', 'dark', null);
  const phone = await page.evaluate(L);
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(400); await settle(page);
  assert.ok(await page.evaluate(() => !!document.querySelector('#learnView > .split-secondary') && !!document.getElementById('learnNavPane')), 'upright: the nav pane and the bottom page');
  await page.setViewportSize({width: 402, height: 874}); await page.waitForTimeout(400); await settle(page);
  assert.strictEqual(await page.evaluate(L), phone, 'the phone order, exactly');
  assert.ok(await page.evaluate(() => !document.querySelector('#learnView .split-secondary')), 'no leftover .split-secondary');
  await page.done();
});

test('1c: a field being typed in keeps its focus and text across the turn (posture state kept)', async assert => {
  const page = await openView({width: 402, height: 874}, 'log', 'dark', null);
  await page.click('#foodSearchInput'); await page.keyboard.type('chick');
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(500); await settle(page);
  const r = await page.evaluate(() => { const items = document.getElementById('foodItems'), slot = document.getElementById('usdaKeySettingsSlot');
    return {focus: document.activeElement && document.activeElement.id, value: document.getElementById('foodSearchInput').value, inPane: !!document.querySelector('#foodAddPane #foodSearchInput'), resultsUnder: !!(slot.compareDocumentPosition(items) & Node.DOCUMENT_POSITION_FOLLOWING) && slot.parentElement === items.parentElement}; });
  assert.ok(r.inPane, 'anchor: the field moved into the bottom page');
  assert.strictEqual(r.focus, 'foodSearchInput', 'still focused');
  assert.strictEqual(r.value, 'chick');
  assert.ok(r.resultsUnder, 'the results of the typed search follow the field upright');
  await page.done();
});
test('1d: switching History to Food upright re-measures the header, so Food\'s top page still ends above the fold', async assert => {
  const page = await openView({width: 669, height: 869}, 'history');
  await page.evaluate(() => switchView('log')); await page.waitForTimeout(300); await settle(page);
  const r = await page.evaluate(() => { const p = document.querySelector('#logView > .split-primary'); return {bottom: p.getBoundingClientRect().bottom, top: getComputedStyle(document.body).getPropertyValue('--split-top'), viewTop: document.getElementById('logView').getBoundingClientRect().top}; });
  assert.ok(Math.abs(parseFloat(r.top) - r.viewTop) <= 1, `--split-top (${r.top}) is Food's own top (${r.viewTop})`);
  assert.ok(r.bottom <= 475.5 - 12 + 1, `Food's top page ends at ${r.bottom}, above the fold`);
  await page.done();
});

test('1e: upright, tapping a day in the month brings the top page back to the day', async assert => {
  const page = await openView({width: 669, height: 869}, 'history');
  const r = await page.evaluate(async () => {
    const top = document.querySelector('#historyView > .split-secondary'); top.scrollTop = top.scrollHeight;
    const cells = [...document.querySelectorAll('#historyHeatmapGrid [data-jump-date]')]; const cell = cells[0]; // a logged day of the month
    const before = top.scrollTop; cell.click(); await new Promise(r => setTimeout(r, 300));
    const card = document.getElementById('historyDayCard');
    return {before, after: top.scrollTop, cardTop: card.getBoundingClientRect().top, pageTop: top.getBoundingClientRect().top, shown: !card.hidden};
  });
  assert.ok(r.shown && r.before > 0, 'anchor: the top page was scrolled down, the day shows');
  assert.ok(Math.abs(r.cardTop - r.pageTop) <= 14, `the day card is back at the top page's top (${r.cardTop} vs ${r.pageTop})`);
  await page.done();
});

test('1f: History upright: the month\'s session rows are styled (44px rows), and the cards on the top page keep their hints', async assert => {
  const page = await openView({width: 669, height: 869}, 'history');
  const r = await page.evaluate(() => { const row = document.querySelector('#historyMonthSessions .history-month-row');
    const hints = [...document.querySelectorAll('#historyView > .split-secondary .history-hint')].filter(h => h.textContent.trim());
    return {row: row ? {h: row.getBoundingClientRect().height, d: getComputedStyle(row).display} : null, hintsShown: hints.filter(h => getComputedStyle(h).display !== 'none').length, hints: hints.length,
      calHint: [...document.querySelectorAll('#historyView > .split-primary .history-hint')].every(h => getComputedStyle(h).display === 'none')}; });
  assert.ok(r.row && r.row.d === 'flex' && r.row.h >= 44, 'a month row is a 44px flex row: ' + JSON.stringify(r.row));
  assert.ok(r.hints >= 1 && r.hintsShown === r.hints, `the top page's card hints still show (${r.hintsShown}/${r.hints})`);
  assert.ok(r.calHint, 'the calendar\'s own key is hidden, as unfolded');
  await page.done();
});

test('1h: Food\'s date bar changing height on the same tab re-measures the header, so the top page still ends above the fold', async assert => {
  const page = await openView({width: 669, height: 869}, 'log');
  const r = await page.evaluate(async () => { const bar = document.getElementById('logDateBar'); bar.style.paddingTop = '40px'; await new Promise(r => setTimeout(r, 200));
    const p = document.querySelector('#logView > .split-primary'); const out = {bottom: p.getBoundingClientRect().bottom, top: parseFloat(getComputedStyle(document.body).getPropertyValue('--split-top')), viewTop: document.getElementById('logView').getBoundingClientRect().top};
    bar.style.paddingTop = ''; return out; });
  assert.ok(Math.abs(r.top - r.viewTop) <= 1, `--split-top (${r.top}) follows the taller header (${r.viewTop})`);
  assert.ok(r.bottom <= 475.5 - 12 + 1, `the top page ends at ${r.bottom}, above the fold`);
  await page.done();
});

test('1g: across the upright turn nothing is scrolled to a place measured in the other layout: the pages start at their tops', async assert => {
  const page = await openView({width: 402, height: 874}, 'log', 'dark', null);
  await page.evaluate(() => window.scrollTo({top: 1800, behavior: 'instant'})); await page.waitForTimeout(700);
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(600); await settle(page);
  const up = await page.evaluate(() => ({p: document.querySelector('#logView > .split-primary').scrollTop, s: document.querySelector('#logView > .split-secondary').scrollTop, y: scrollY}));
  assert.deepStrictEqual(up, {p: 0, s: 0, y: 0}, 'upright: both pages at their tops');
  await page.evaluate(() => { document.querySelector('#logView > .split-secondary').scrollTop = 900; }); await page.waitForTimeout(700);
  await page.setViewportSize({width: 402, height: 874}); await page.waitForTimeout(600); await settle(page);
  assert.ok(await page.evaluate(() => scrollY) < 50, 'back on the phone: at the top, not at a place measured upright');
  await page.done();
});

test('1l: Today (not paged upright) keeps its reading place across the turn; History\'s pages start at their tops going upright to unfolded', async assert => {
  const page = await openView({width: 402, height: 874}, 'today', 'dark', null);
  await page.evaluate(() => window.scrollTo({top: 900, behavior: 'instant'})); await page.waitForTimeout(700);
  const anchorBefore = await page.evaluate(() => { const els = [...document.querySelectorAll('#todayView .card, #todayView .exercise-block')].filter(e => e.getBoundingClientRect().height > 0); const c = els.find(e => e.getBoundingClientRect().top <= 8 && e.getBoundingClientRect().bottom > 8) || els.find(e => e.getBoundingClientRect().top > 8); c.dataset.t = 'anchor'; return c.getBoundingClientRect().top; });
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(700); await settle(page);
  const after = await page.evaluate(() => document.querySelector('[data-t="anchor"]').getBoundingClientRect().top);
  assert.ok(Math.abs(after - anchorBefore) <= 60, `Today's place is kept upright (${after} vs ${anchorBefore})`);
  await page.done();
  const h = await openView({width: 669, height: 869}, 'history');
  await h.evaluate(() => { document.querySelector('#historyView > .split-secondary').scrollTop = 600; }); await h.waitForTimeout(300);
  await h.setViewportSize({width: 951, height: 669}); await h.waitForTimeout(700); await settle(h);
  const st = await h.evaluate(() => [...document.querySelectorAll('#historyView > .split-primary, #historyView > .split-secondary')].map(e => e.scrollTop));
  assert.deepStrictEqual(st, [0, 0], 'unfolded from upright: History pages at their tops');
  await h.done();
});

test('1m: switching from a paged tab to Today re-captures the place at once, so Today keeps its continuity on the next turn', async assert => {
  const page = await openView({width: 669, height: 869}, 'log');
  await page.evaluate(() => switchView('today')); await page.waitForTimeout(80); // well under the 450 ms pointerup capture
  await page.evaluate(() => window.scrollTo({top: 700, behavior: 'instant'})); await page.waitForTimeout(400);
  const before = await page.evaluate(() => { const els = [...document.querySelectorAll('#todayView .card, #todayView .exercise-block')].filter(e => e.getBoundingClientRect().height > 0); const c = els.find(e => e.getBoundingClientRect().top <= 8 && e.getBoundingClientRect().bottom > 8) || els.find(e => e.getBoundingClientRect().top > 8); c.dataset.t = 'a2'; return c.getBoundingClientRect().top; });
  await page.setViewportSize({width: 402, height: 874}); await page.waitForTimeout(700); await settle(page);
  const after = await page.evaluate(() => document.querySelector('[data-t="a2"]').getBoundingClientRect().top);
  assert.ok(Math.abs(after - before) <= 60, `Today's place is kept on the phone (${after} vs ${before})`);
  await page.done();
});

test('1n: Food upright: a typed search shows under the field; cleared, the list is back after the categories in the pane; folded mid-search, the filter is kept', async assert => {
  const page = await openView({width: 669, height: 869}, 'log');
  const typed = await page.evaluate(async () => { const f = document.getElementById('foodSearchInput'); f.focus(); f.value = 'chick'; f.dispatchEvent(new Event('input', {bubbles: true})); await new Promise(r => setTimeout(r, 400));
    const items = document.getElementById('foodItems'), slot = document.getElementById('usdaKeySettingsSlot'); return {under: slot.compareDocumentPosition(items) & Node.DOCUMENT_POSITION_FOLLOWING ? true : false, inPane: document.getElementById('foodAddPane').contains(items)}; });
  assert.ok(typed.under && typed.inPane, 'typed: the results follow the field, in the pane');
  const cleared = await page.evaluate(async () => { const f = document.getElementById('foodSearchInput'); f.value = ''; f.dispatchEvent(new Event('input', {bubbles: true})); await new Promise(r => setTimeout(r, 400));
    const items = document.getElementById('foodItems'), cats = document.getElementById('foodCats'); return {afterCats: cats.nextElementSibling === items || !!(cats.compareDocumentPosition(items) & Node.DOCUMENT_POSITION_FOLLOWING), inPane: document.getElementById('foodAddPane').contains(items)}; });
  assert.ok(cleared.afterCats && cleared.inPane, 'cleared: the list is after the categories, in the pane');
  await page.evaluate(async () => { const f = document.getElementById('foodSearchInput'); f.value = 'chick'; f.dispatchEvent(new Event('input', {bubbles: true})); await new Promise(r => setTimeout(r, 400)); f.blur(); });
  await page.setViewportSize({width: 402, height: 874}); await page.waitForTimeout(500); await settle(page);
  assert.ok(await page.evaluate(() => !!document.getElementById('hideAvoidedToggle') && document.getElementById('hideAvoidedToggle').isConnected), 'folded mid-search: the Hide avoided filter is still in the page');
  await page.done();
});

test('1o: on Today with a sheet open, turning upright keeps the lock\'s offset, so Today is back at its place when the sheet closes', async assert => {
  const page = await openView({width: 402, height: 874}, 'today', 'dark', null);
  await page.evaluate(() => window.scrollTo({top: 900, behavior: 'instant'})); await page.waitForTimeout(300);
  await page.evaluate(() => document.getElementById('settingsCog').click()); // not page.click: it would scroll the cog into view first await page.waitForSelector('#settingsOverlay.active'); await page.waitForTimeout(500);
  const before = await page.evaluate(() => ({top: document.body.style.top, locked: document.body.classList.contains('scroll-locked')}));
  assert.deepStrictEqual(before, {top: '-900px', locked: true}, 'anchor: the lock holds Today at 900');
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(500);
  const top = await page.evaluate(() => document.body.style.top);
  assert.strictEqual(top, '-900px', 'the lock keeps the offset of Today');
  await page.done();
});

test('1p: turning upright for the first time with Settings open over Food measures the header under the lock, so the top page ends above the fold', async assert => {
  const page = await openView({width: 402, height: 874}, 'log', 'dark', null);
  await page.evaluate(() => document.getElementById('settingsCog').click()); await page.waitForSelector('#settingsOverlay.active'); await page.waitForTimeout(400);
  await page.setViewportSize({width: 669, height: 869}); await page.waitForTimeout(600);
  const r = await page.evaluate(() => ({locked: document.body.classList.contains('scroll-locked'), top: parseFloat(getComputedStyle(document.body).getPropertyValue('--split-top')), viewTop: document.getElementById('logView').getBoundingClientRect().top, bottom: document.querySelector('#logView > .split-primary').getBoundingClientRect().bottom}));
  assert.ok(r.locked, 'anchor: Settings holds the page');
  assert.ok(Math.abs(r.top - r.viewTop) <= 1, `--split-top (${r.top}) is Food's own top (${r.viewTop}) under the lock`);
  assert.ok(r.bottom <= 475.5 - 12 + 1, `the top page ends at ${r.bottom}`);
  await page.done();
});

test('1 (sabotage): a copy that skips the move-back leaves the phone order changed', async assert => {
  const site = "  } else if(secondary){\n    const nodes = [...secondary.childNodes];"; // pageSplit's (v3.933)
  TRANSFORM = t => t.replace(site, "  } else if(false){\n    const nodes = [...secondary.childNodes];");
  try{
    assert.strictEqual(SRC.split(site).length - 1, 1, 'anchor: one move-back');
    const r = await foldCycle(assert);
    assert.notStrictEqual(r.back, r.phone, 'the order differs');
  }finally{ TRANSFORM = null; if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
});

const CHECK = (fold) => {
  const lo = fold - 12, hi = fold + 12, hits = [];
  const visible = el => { for(let e = el; e && e !== document.documentElement; e = e.parentElement){ const cs = getComputedStyle(e); if(cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false; } return true; };
  const clipped = (el, rc) => { let r = {l: rc.left, r: rc.right, t: rc.top, b: rc.bottom}; for(let e = el.parentElement; e && e !== document.body; e = e.parentElement){ const cs = getComputedStyle(e); if(cs.overflowX !== 'visible' || cs.overflowY !== 'visible'){ const c = e.getBoundingClientRect(); r = {l: Math.max(r.l, c.left), r: Math.min(r.r, c.right), t: Math.max(r.t, c.top), b: Math.min(r.b, c.bottom)}; } } return r; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for(let n = walker.nextNode(); n; n = walker.nextNode()){ if(!n.nodeValue.trim() || !n.parentElement || !visible(n.parentElement)) continue; range.selectNodeContents(n);
    for(const rc of range.getClientRects()){ const c = clipped(n.parentElement, rc); if(c.r - c.l < 1 || c.b - c.t < 3) continue; if(c.b > lo && c.t < hi){ hits.push('text ' + n.nodeValue.trim().slice(0, 20)); break; } } }
  for(const el of document.querySelectorAll('button, a[href], input, select, textarea')){ if(!el.getClientRects().length || !visible(el)) continue; const c = clipped(el, el.getBoundingClientRect()); if(c.r - c.l < 1 || c.b - c.t < 1) continue; if(c.b > lo && c.t < hi) hits.push('target ' + (el.id || el.className || el.tagName)); }
  const tok = v => { const t = document.createElement('div'); t.style.background = v; document.body.appendChild(t); const c = getComputedStyle(t).backgroundColor; t.remove(); return c; };
  const composer = document.querySelector('#coachView .coach-chat-input-row');
  const day = document.getElementById('historyDayCard'), month = document.getElementById('historyHeatmapGrid');
  const sec = document.querySelector('.wrap > .posture-split:not([style*="none"]) > .split-secondary');
  const pages = {docScroll: document.scrollingElement.scrollHeight, h: innerHeight, secBottom: sec ? sec.getBoundingClientRect().bottom : null, secScrolls: sec ? getComputedStyle(sec).overflowY : null};
  return {pages, across: document.body.classList.contains('fold-across'), hits, surface: tok('var(--surface-1)'), ground: tok('var(--ground)'),
    composer: composer && composer.getClientRects().length ? composer.getBoundingClientRect().bottom : null,
    day: day && day.getClientRects().length ? day.getBoundingClientRect().top : null, month: month && month.getClientRects().length ? month.getBoundingClientRect().top : null};
};

test('2: 669x869, fold 475.5, dark and light: each tab is two pages, nothing on the band, the top page --surface-1 and the gap the ground', async assert => {
  try{
    for(const scheme of ['dark', 'light']) for(const view of ['log', 'history', 'care', 'coach', 'learn']){
      const label = `${scheme} ${view}`;
      const page = await openView({width: 669, height: 869}, view, scheme);
      const r = await page.evaluate(CHECK, FOLD);
      assert.ok(r.across, label + ': anchor, upright');
      assert.deepStrictEqual(r.hits, [], label + ': nothing on 463.5-487.5');
      assert.ok(r.pages.docScroll <= r.pages.h + 2 && r.pages.secBottom != null && r.pages.secBottom <= r.pages.h + 1, `${label}: the page itself doesn't scroll; the bottom page ends on screen and scrolls on its own (${JSON.stringify(r.pages)})`);
      const at = async (x, y) => pixel(await page.screenshot({clip: {x, y, width: 1, height: 1}}));
      assert.ok(near(await at(334, 450), rgb(r.surface)) || near(await at(8, 450), rgb(r.surface)), `${label}: the top page is --surface-1 (${await at(334, 450)} / ${r.surface})`);
      assert.ok(near(await at(334, 475), rgb(r.ground)), `${label}: the fold is the ground (${await at(334, 475)} / ${r.ground})`);
      if(view === 'coach') assert.ok(r.composer != null && r.composer <= FOLD - 12 + 0.5, `${label}: the composer ends at ${r.composer}, on the top page`);
      if(view === 'history') assert.ok(r.day != null && r.month != null && r.day < FOLD && r.month >= FOLD + 12 - 0.5, `${label}: the day (${r.day}) on top, the month (${r.month}) on the bottom page`);
      assert.deepStrictEqual(page.errors, [], label + ': no page errors');
      await page.done();
    }
  }finally{ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
});

run();
