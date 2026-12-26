'use strict';
// v3.934 (UX-138c): the reading place is kept across the upright turn of a paged tab.
// Upright, the place is the card at the reading page's own line (the page last
// scrolled or tapped) and how far into it that line falls; across the turn it goes
// back into whichever scroller holds it, the same distance under that scroller's
// line (a page's own, or the phone's reading line). A page that is itself a card
// (Food's top page, the food log) keeps its scroll as the offset into it.
// Real page, Chromium, the fixture:
//  1. Phone to upright, Food: the card on the phone's reading line is on the line of
//     the page that holds it, the same distance in. Sabotage (a copy that skips the
//     restore): it isn't.
//  2. Upright to phone: the card on the bottom page's line is on the phone's line.
//  3. A page that is itself a card: the food log scrolled 300 into it on the phone is
//     the top page scrolled about 300; and back.
//  4. The page you last scrolled (a wheel, touch or key just before) is the one kept,
//     either way round; a scroll the app makes after yours doesn't take it.
//  5. Upright to unfolded (Food): the bottom page's card keeps its place (a pane too
//     short to put it on the line, as Care's, scrolls as far as it can).
//  6. Upright with the reading page at its top: back on the phone, the tab's top.
//  7. A tap on the top page at its top doesn't take the place from the scrolled
//     bottom page; a bottom page scrolled to its end keeps its place on the phone;
//     the page last read scrolled back to its top means the tab's top.
//  8. Unfolded to upright (Food): the right page's card keeps its place.
//  9. Progress, phone to upright: the card read under the stuck jump rail is under it
//     on the bottom page (both lines measured under the stuck rail).
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-upright-continuity.js');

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


const UP = {width: 669, height: 869}, PHONE = {width: 402, height: 874}, OPEN = {width: 951, height: 669};
async function done(){ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
const turn = async (page, vp) => { await page.setViewportSize(vp); await page.waitForTimeout(700); await settle(page); };
// The phone's reading line, as readingLine() reads it (no jump rail on these tabs).
const PHONE_LINE = () => { const s = document.querySelector('.status-scrim'); return (s ? Math.max(0, s.getBoundingClientRect().bottom) : 0) + 8; };
// Marks the card crossing a line inside root (innermost), returns how far into it the line falls.
const MARK = ([sel, line, tag]) => { const root = document.querySelector(sel); const L = line == null ? root.getBoundingClientRect().top + 8 : line;
  const cs = [...root.querySelectorAll('.card, .exercise-block')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top <= L && r.bottom > L; });
  const c = cs.find(e => !cs.some(d => d !== e && e.contains(d))); if(!c) return null; c.dataset.t = tag; return L - c.getBoundingClientRect().top; };
const INTO_PAGE = tag => { const c = document.querySelector(`[data-t="${tag}"]`); const p = c.closest('.split-primary, .split-secondary'); return p ? {inPage: true, off: p.getBoundingClientRect().top + 8 - c.getBoundingClientRect().top} : {inPage: false}; };

async function phoneToUpright(){
  const page = await openView(PHONE, 'log', 'dark', null);
  await page.evaluate(() => window.scrollTo({top: 1800, behavior: 'instant'})); await page.waitForTimeout(700);
  const line = await page.evaluate(PHONE_LINE);
  const before = await page.evaluate(MARK, ['#logView', line, 'a']);
  await turn(page, UP);
  const after = await page.evaluate(INTO_PAGE, 'a');
  await page.done();
  return {before, after};
}
test('1: phone to upright, Food: the card on the phone\'s line is on its page\'s line, the same distance in', async assert => {
  const r = await phoneToUpright();
  assert.ok(r.before != null && r.before > 0, 'anchor: a card crosses the phone\'s line ' + r.before);
  assert.ok(r.after.inPage, 'the card is on a page upright');
  assert.ok(Math.abs(r.after.off - r.before) <= 3, `the same distance in (${r.after.off} vs ${r.before})`);
});
const SITE = "          if(saved && view){ const s2 = saved.atTop ? saved : (saved.across || saved); restoreAcross(s2, view); restoredWith = {saved:s2, view}; }";
test('1 (sabotage): a copy that skips the restore loses the place', async assert => {
  assert.strictEqual(SRC.split(SITE).length - 1, 1, 'anchor: one restore call');
  TRANSFORM = t => t.replace(SITE, '');
  try{ const r = await phoneToUpright(); assert.ok(!r.after.inPage || Math.abs(r.after.off - r.before) > 3, 'the place is lost: ' + JSON.stringify(r)); }
  finally{ TRANSFORM = null; await done(); }
});

test('2: upright to phone: the card on the bottom page\'s line is on the phone\'s line, the same distance in', async assert => {
  const page = await openView(UP, 'log');
  await page.evaluate(() => { document.querySelector('#logView > .split-secondary').scrollTop = 900; }); await page.waitForTimeout(700);
  const before = await page.evaluate(MARK, ['#logView > .split-secondary', null, 'b']);
  await turn(page, PHONE);
  const after = await page.evaluate(tag => { const s = document.querySelector('.status-scrim'); const line = (s ? Math.max(0, s.getBoundingClientRect().bottom) : 0) + 8; return line - document.querySelector(`[data-t="${tag}"]`).getBoundingClientRect().top; }, 'b');
  assert.ok(before != null, 'anchor: a card on the bottom page\'s line');
  assert.ok(Math.abs(after - before) <= 3, `the same distance in on the phone (${after} vs ${before})`);
  await page.done();
});

test('3: a page that is itself a card: the food log 300 in on the phone is the top page scrolled about 300, and back', async assert => {
  const page = await openView(PHONE, 'log', 'dark', null);
  const line = await page.evaluate(PHONE_LINE);
  await page.evaluate(line => { const c = document.querySelector('#logView > .split-primary') || document.querySelector('#logView .card'); c.dataset.t = 'log'; window.scrollBy({top: c.getBoundingClientRect().top - line + 300, behavior: 'instant'}); }, line);
  await page.waitForTimeout(700);
  const isLog = await page.evaluate(() => { const c = document.querySelector('[data-t="log"]'); return c.classList.contains('split-primary'); });
  assert.ok(isLog, 'anchor: the food log is Food\'s .split-primary');
  await turn(page, UP);
  const st = await page.evaluate(() => document.querySelector('#logView > .split-primary').scrollTop);
  assert.ok(Math.abs(st - 300) <= 3, `the top page scrolled ${st}`);
  await page.evaluate(() => { document.querySelector('#logView > .split-primary').scrollTop = 200; }); await page.waitForTimeout(700);
  await turn(page, PHONE);
  const off = await page.evaluate(() => { const s = document.querySelector('.status-scrim'); return (s ? Math.max(0, s.getBoundingClientRect().bottom) : 0) + 8 - document.querySelector('[data-t="log"]').getBoundingClientRect().top; });
  assert.ok(Math.abs(off - 200) <= 3, `back on the phone, 200 into the food log (${off})`);
  await page.done();
});

// A scroll of yours: a wheel event on the page, then the scroll.
const WHEEL = ([sel, y]) => { const e = document.querySelector(sel); e.dispatchEvent(new WheelEvent('wheel', {bubbles: true})); e.scrollTop = y; };
const PHONE_OFF = tag => { const s = document.querySelector('.status-scrim'); return (s ? Math.max(0, s.getBoundingClientRect().bottom) : 0) + 8 - document.querySelector(`[data-t="${tag}"]`).getBoundingClientRect().top; };
test('4: the page you last scrolled is the one kept, either way round; a scroll the app makes after yours doesn\'t take it', async assert => {
  const page = await openView(UP, 'log');
  await page.evaluate(WHEEL, ['#logView > .split-secondary', 900]); await page.waitForTimeout(400);
  await page.evaluate(WHEEL, ['#logView > .split-primary', 150]); await page.waitForTimeout(700);
  await turn(page, PHONE);
  const off = await page.evaluate(() => { const s = document.querySelector('.status-scrim'); const c = document.querySelector('#logView > .split-primary'); return (s ? Math.max(0, s.getBoundingClientRect().bottom) : 0) + 8 - c.getBoundingClientRect().top; });
  assert.ok(Math.abs(off - 150) <= 3, `the top page last: the food log 150 in on the phone (${off})`);
  await page.done();
  const b = await openView(UP, 'log');
  await b.evaluate(WHEEL, ['#logView > .split-primary', 150]); await b.waitForTimeout(400);
  await b.evaluate(WHEEL, ['#logView > .split-secondary', 900]); await b.waitForTimeout(700);
  const before = await b.evaluate(MARK, ['#logView > .split-secondary', null, 'k']);
  await b.waitForTimeout(1600); // past your gesture
  await b.evaluate(() => { document.querySelector('#logView > .split-primary').scrollTop = 300; }); await b.waitForTimeout(700); // the app's own scroll
  await turn(b, PHONE);
  const after = await b.evaluate(PHONE_OFF, 'k');
  assert.ok(before != null && Math.abs(after - before) <= 3, `the bottom page last, then an app scroll of the top page: the bottom page's card kept (${after} vs ${before})`);
  await b.done();
});

test('6: upright with the reading page at its top: back on the phone, the tab\'s top', async assert => {
  const page = await openView(UP, 'log');
  await page.evaluate(() => { const e = document.querySelector('#logView > .split-secondary'); e.dispatchEvent(new WheelEvent('wheel', {bubbles: true})); e.scrollTop = 600; }); await page.waitForTimeout(400);
  await page.evaluate(() => { const e = document.querySelector('#logView > .split-secondary'); e.dispatchEvent(new WheelEvent('wheel', {bubbles: true})); e.scrollTop = 0; }); await page.waitForTimeout(700);
  await turn(page, PHONE);
  assert.ok(await page.evaluate(() => scrollY) < 50, 'at the top');
  await page.done();
});

test('7: a tap on the top page at its top keeps the bottom page\'s place; a bottom page scrolled to its end keeps it too', async assert => {
  const page = await openView(UP, 'log');
  await page.evaluate(() => { document.querySelector('#logView > .split-secondary').scrollTop = 900; }); await page.waitForTimeout(400);
  const before = await page.evaluate(MARK, ['#logView > .split-secondary', null, 't']);
  await page.evaluate(() => { const t = document.querySelector('#logView > .split-primary'); t.dispatchEvent(new PointerEvent('pointerup', {bubbles: true})); }); await page.waitForTimeout(700);
  await turn(page, PHONE);
  const after = await page.evaluate(tag => { const s = document.querySelector('.status-scrim'); return (s ? Math.max(0, s.getBoundingClientRect().bottom) : 0) + 8 - document.querySelector(`[data-t="${tag}"]`).getBoundingClientRect().top; }, 't');
  assert.ok(before != null && Math.abs(after - before) <= 3, `tapped the top page: the bottom page's card is still the place (${after} vs ${before})`);
  await page.done();
  const end = await openView(UP, 'log');
  await end.evaluate(() => { const s = document.querySelector('#logView > .split-secondary'); s.scrollTop = s.scrollHeight; }); await end.waitForTimeout(700);
  await turn(end, PHONE);
  const y = await end.evaluate(() => ({y: scrollY, max: document.scrollingElement.scrollHeight - innerHeight}));
  assert.ok(y.y > y.max - 1200 && y.y > 0, `scrolled to its end upright: near the end on the phone (${JSON.stringify(y)})`);
  await end.done();
  const back = await openView(UP, 'log');
  await back.evaluate(() => { document.querySelector('#logView > .split-primary').scrollTop = 200; }); await back.waitForTimeout(400);
  await back.evaluate(() => { const e = document.querySelector('#logView > .split-secondary'); e.dispatchEvent(new WheelEvent('wheel', {bubbles: true})); e.scrollTop = 600; }); await back.waitForTimeout(400);
  await back.evaluate(() => { const e = document.querySelector('#logView > .split-secondary'); e.dispatchEvent(new WheelEvent('wheel', {bubbles: true})); e.scrollTop = 0; }); await back.waitForTimeout(700);
  await turn(back, PHONE);
  assert.ok(await back.evaluate(() => scrollY) < 50, 'the bottom page scrolled back to its top (the top page still scrolled): the tab\'s top on the phone');
  await back.done();
});

test('8: unfolded to upright, Food: the right page\'s card is on its page\'s line, the same distance in', async assert => {
  const page = await openView(OPEN, 'log');
  await page.evaluate(() => { document.querySelector('#logView > .split-secondary').scrollTop = 700; }); await page.waitForTimeout(700);
  const before = await page.evaluate(MARK, ['#logView > .split-secondary', null, 'o']);
  await turn(page, UP);
  const after = await page.evaluate(INTO_PAGE, 'o');
  assert.ok(before != null, 'anchor: a card on the right page\'s line');
  assert.ok(after.inPage && Math.abs(after.off - before) <= 3, `the same distance in upright (${JSON.stringify(after)} vs ${before})`);
  await page.done();
});

test('9: Progress, phone to upright: the card read under the stuck jump rail is under it on the bottom page, the same distance in', async assert => {
  const page = await openView(PHONE, 'analysis', 'dark', null);
  await page.evaluate(() => window.scrollTo({top: 1500, behavior: 'instant'})); await page.waitForTimeout(700);
  // The line as readingLine reads it: under the status strip, or under the rail once it has stuck there.
  const before = await page.evaluate(() => { const s = document.querySelector('.status-scrim'); let top = s ? Math.max(0, s.getBoundingClientRect().bottom) : 0;
    const rail = document.getElementById('analysisIndex'), r = rail.getBoundingClientRect(); if(r.height > 0 && r.top <= top + 1) top = Math.max(top, r.bottom);
    const a = findPostureAnchor(document.getElementById('analysisView'), top + 8); if(!a) return null; a.el.dataset.t = 'r'; return top + 8 - a.top; });
  await turn(page, UP);
  const after = await page.evaluate(() => { const c = document.querySelector('[data-t="r"]'), sec = document.querySelector('#analysisView > .split-secondary'), rail = document.getElementById('analysisIndex');
    return {off: rail.getBoundingClientRect().bottom + 8 - c.getBoundingClientRect().top, inSec: sec.contains(c), railTop: rail.getBoundingClientRect().top, secTop: sec.getBoundingClientRect().top}; });
  assert.ok(before != null && after.inSec, 'anchor: a card read on the phone, on the bottom page upright');
  assert.ok(Math.abs(after.railTop - after.secTop) <= 0.5, `the rail has stuck at the page's top (${after.railTop} vs ${after.secTop}: 12px padding, top -12px)`);
  assert.ok(Math.abs(after.off - before) <= 3, `the same distance under the rail (${after.off} vs ${before})`);
  await page.done();
});

test('5: upright to unfolded, Food: the bottom page\'s card keeps its place', async assert => {
  try{
    const page = await openView(UP, 'log');
    await page.evaluate(() => { document.querySelector('#logView > .split-secondary').scrollTop = 900; }); await page.waitForTimeout(700);
    const before = await page.evaluate(MARK, ['#logView > .split-secondary', null, 'c']);
    await turn(page, OPEN);
    const after = await page.evaluate(tag => { const c = document.querySelector(`[data-t="${tag}"]`); if(!c) return null; const p = c.closest('.split-primary, .split-secondary'); return p ? {inPage: true, off: p.getBoundingClientRect().top + 8 - c.getBoundingClientRect().top} : {inPage: false}; }, 'c');
    assert.ok(before != null, 'anchor: a card on the bottom page\'s line');
    assert.ok(after && after.inPage && Math.abs(after.off - before) <= 3, `the same distance in unfolded (${JSON.stringify(after)} vs ${before})`);
    assert.deepStrictEqual(page.errors, [], 'no page errors');
    await page.done();
  }finally{ await done(); }
});

run();
