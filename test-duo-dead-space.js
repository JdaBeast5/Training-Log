'use strict';
// v3.912 (UX-126, owner on the Duo 2026-12-25, with two screenshots of live
// v3.910: "there is dead space in both screenshots on the bottom on horizontal
// and on the sides on vertical, we can do a better job of optimizing this").
//
// Real app in Chromium (Playwright), on the visual harness's fixture
// (tools/visual/fixture.json, the cover on Bench Press set 3 of 7) and frozen
// clock, the Duo's own sizes and insets (tools/visual/harness.js DUO, DUO_PORT).
//  1. Unfolded (951x587, insets 0/84/34/0): the left page is the cover alone
//     and runs to the home indicator's line (553), not 58pt short of the
//     screen's foot; Rest of session (#workoutCard) is the right page's, right
//     after the lift; the cover doesn't draw the plate stack the right page
//     draws for the same lift, and does draw it when the page shows another lift.
//  2. Unfolded, a lift of five sets or fewer has its chips in one row over Log;
//     Bench's seven stay under Log; Log is on screen either way.
//  3. With no cover (a rest day: #upNext hidden) Rest of session goes back to
//     the left page; with the cover back, to the right page again. Folded, it
//     is back in the session pane where the markup has it.
//  4. Held upright (669x951, insets 82/0/34/0): the cover's field runs edge to
//     edge, its text on the page's column (lined up with Rest of session); the
//     chips are one row up to six; the cover ends at its band (no empty field
//     under the chips) or at 640, and Rest of session starts on screen.
//  5. A phone (402x874) is unchanged: four chips a row, the cover the first
//     screen's height.
//
// Sabotage (each run by hand): drop placeTodaySessionList's call in
// syncTodayChrome and 3 fails; drop the open chip rule and 2 fails; drop the
// min-width:560px cover rule and 4 fails; drop the bar-on-page rule and 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-duo-dead-space.js');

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
async function open(viewport, insets){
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
  // The Duo's safe-area insets, before the page loads (the visual harness's --duo way).
  if(insets) await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets});
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  page.done = () => context.close();
  return page;
}
async function showTab(page, key){
  await page.evaluate(k => showView(k), key);
  await settle(page);
  await page.waitForTimeout(350);
}
const DUO = {width: 951, height: 587}, DUO_INS = {top: 0, right: 84, bottom: 34, left: 0};
const PORT = {width: 669, height: 951}, PORT_INS = {top: 82, right: 0, bottom: 34, left: 0};
const STATE = () => {
  const r = el => { if(!el) return null; const b = el.getBoundingClientRect(); return b.width || b.height ? {top: b.top, bottom: b.bottom, left: b.left, right: b.right, height: b.height} : null; };
  const shown = el => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
  const pane = document.querySelector('#todayView > .today-session-pane');
  const right = document.querySelector('#todayView > .split-secondary');
  const list = document.getElementById('workoutCard');
  const chips = [...document.querySelectorAll('#upNextChips > *')].filter(shown).map(c => r(c));
  return {
    W: innerWidth, H: innerHeight,
    listParent: list.parentNode === right ? 'right' : list.parentNode === pane ? 'pane' : (list.parentNode.id || list.parentNode.className),
    afterLift: !!right && list.previousElementSibling === document.getElementById('exerciseDetailCard'),
    leftShown: pane ? [...pane.children].filter(shown).map(c => c.id || c.className) : [],
    pane: r(pane), cover: r(document.getElementById('upNext')), log: r(document.getElementById('upNextLog')),
    band: r(document.querySelector('#upNext .cover-log')), lift: r(document.getElementById('upNextLift')),
    then: r(list.querySelector('.then-title')), chips,
    coverBar: shown(document.querySelector('#upNext .cover-bar')), pageBar: shown(document.getElementById('exerciseDetailBar')),
    coverMinH: getComputedStyle(document.getElementById('upNext')).minHeight,
    title: document.getElementById('upNextLift').textContent.trim(),
    lastRow: Math.max(...[...document.getElementById('upNext').children].filter(shown).map(c => c.getBoundingClientRect().bottom)),
  };
};
const rows = chips => [...new Set(chips.map(c => Math.round(c.top)))].length;
// Every set of the first n lifts ticked, so the cover moves on (the harness's dropOffer way).
const tickLifts = (page, n) => page.evaluate(n => {
  [...document.querySelectorAll('#exerciseList > .exercise-block')].slice(0, n)
    .forEach(b => b.querySelectorAll('.exercise input[type=checkbox]').forEach(c => { c.checked = true; }));
  renderAllSetChips(); renderUpNext();
  if(restTimerEndsAt) document.getElementById('restTimerClose').click();
}, n);

test('criterion 1: unfolded, the left page is the cover alone to the home indicator, Rest of session follows the lift on the right page, and the plate stack is drawn once', async (assert)=>{
  const page = await open(DUO, DUO_INS);
  const s = await page.evaluate(STATE);
  assert.strictEqual(s.title, 'Bench Press', 'anchor: the fixture\'s cover');
  assert.strictEqual(s.listParent, 'right', 'Rest of session is on the right page');
  assert.ok(s.afterLift, 'right after the lift');
  assert.deepStrictEqual(s.leftShown, ['upNext'], 'the left page is the cover alone');
  assert.ok(Math.abs(s.pane.bottom - (s.H - 34)) <= 1, `the left page ends at the home indicator's line, ${s.H - 34} (${s.pane.bottom}; it was ${s.H - 58})`);
  assert.ok(s.cover.bottom >= s.pane.bottom - 1, `the cover fills it to the foot, at least (${s.cover.bottom} of ${s.pane.bottom}; Bench's seven chips run on under Log)`);
  assert.ok(s.log && s.log.bottom <= s.pane.bottom + 0.5, 'Log is on the page');
  assert.ok(s.pageBar, 'anchor: the right page draws Bench\'s plate stack');
  assert.strictEqual(s.coverBar, false, 'so the cover does not draw it again');
  // The right page pinned to another lift: the cover draws its own stack again.
  await page.evaluate(() => { const b = [...document.querySelectorAll('#exerciseList > .exercise-block')][1]; focusExerciseDetail(b.dataset.exIdx != null ? b.dataset.exIdx : 1, true); });
  await settle(page);
  const pinned = await page.evaluate(STATE);
  assert.strictEqual(pinned.coverBar, true, 'with another lift on the right page, the cover\'s own stack is back');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 2: unfolded, five sets or fewer sit in one row over Log; seven stay under it; Log stays on screen', async (assert)=>{
  const page = await open(DUO, DUO_INS);
  const seven = await page.evaluate(STATE);
  assert.strictEqual(seven.chips.length, 7, 'anchor: Bench has seven sets');
  assert.ok(seven.chips.every(c => c.top >= seven.band.bottom - 0.5), 'seven chips stay under Log');
  assert.ok(seven.log.bottom <= seven.H - 34 + 0.5, 'Log on screen');
  await tickLifts(page, 2); // Bench and Barbell Row done: Overhead Press, four sets
  await settle(page);
  const four = await page.evaluate(STATE);
  assert.ok(four.chips.length >= 2 && four.chips.length <= 5, `anchor: a lift of five sets or fewer (${four.title}, ${four.chips.length})`);
  assert.strictEqual(rows(four.chips), 1, 'its chips are one row');
  assert.ok(four.chips.every(c => c.bottom <= four.band.top + 0.5), 'over Log');
  assert.ok(four.log.bottom <= four.H - 34 + 0.5 && Math.abs(four.cover.bottom - four.pane.bottom) <= 1, 'Log on screen, the cover to the foot');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 3: with no cover Rest of session is the left page\'s again, with the cover back the right page\'s; folded it is home in the session pane', async (assert)=>{
  const page = await open(DUO, DUO_INS);
  await page.evaluate(() => { document.getElementById('upNext').hidden = true; });
  await page.waitForTimeout(50);
  const none = await page.evaluate(STATE);
  assert.strictEqual(none.listParent, 'pane', 'no cover (a rest day): in the left page');
  await page.evaluate(() => { document.getElementById('upNext').hidden = false; });
  await page.waitForTimeout(50);
  assert.strictEqual((await page.evaluate(STATE)).listParent, 'right', 'the cover back: on the right page');
  await page.setViewportSize({width: 402, height: 874});
  await settle(page);
  const folded = await page.evaluate(() => {
    const list = document.getElementById('workoutCard'), pane = document.querySelector('#todayView > .today-session-pane');
    return {inPane: list.parentNode === pane, home: !!list.previousSibling && list.previousSibling.nodeType === 8 && list.previousSibling.nodeValue === 'home:workoutCard',
      right: !!document.querySelector('#todayView > .split-secondary')};
  });
  assert.deepStrictEqual(folded, {inPane: true, home: true, right: false}, 'folded: in the session pane, at its marker');
  await page.setViewportSize(DUO);
  await settle(page);
  assert.strictEqual((await page.evaluate(STATE)).listParent, 'right', 'unfolded again: on the right page');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 4: held upright, the cover runs edge to edge with its text on the column, chips one row up to six, no empty field under them, Rest of session on screen', async (assert)=>{
  const page = await open(PORT, PORT_INS);
  const s = await page.evaluate(STATE);
  assert.strictEqual(s.listParent, 'pane', 'anchor: one column (Rest of session where the markup has it)');
  assert.ok(s.cover.left <= 0.5 && s.cover.right >= s.W - 0.5, `the field runs edge to edge (${s.cover.left}-${s.cover.right} of ${s.W})`);
  assert.ok(Math.abs(s.lift.left - s.then.left) <= 1, `its text on the page's column, lined up with Rest of session (${s.lift.left}, ${s.then.left})`);
  assert.ok(s.lift.left > 30, 'not at the screen\'s edge');
  assert.strictEqual(s.chips.length, 7, 'anchor: Bench\'s seven');
  assert.strictEqual(rows(s.chips), 2, 'seven chips: six and one');
  // 2026-12-25 (v3.920, UX-128): upright on the Duo, Log is the top page's last
  // row and the chips follow under the fold, so the cover ends at its last row.
  assert.ok(s.cover.height <= 640.5 || s.cover.bottom - s.lastRow <= 19, `the cover ends at its last row or at 640 (${s.cover.height}, last row ends ${s.lastRow}, cover ${s.cover.bottom})`);
  assert.ok(s.then.top < s.H - 34 - 60, `Rest of session starts on screen, over the tab bar (${s.then.top})`);
  await tickLifts(page, 2);
  await settle(page);
  const four = await page.evaluate(STATE);
  assert.strictEqual(rows(four.chips), 1, `${four.title}'s ${four.chips.length} chips: one row`);
  assert.ok(Math.abs(four.chips[0].left - four.lift.left) <= 1 && Math.abs(four.chips[four.chips.length - 1].right - (s.W - four.lift.left)) <= 1, 'spanning the column');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 5: a phone (402x874) is unchanged: four chips a row, the cover the first screen', async (assert)=>{
  const page = await open({width: 402, height: 874});
  const s = await page.evaluate(STATE);
  assert.strictEqual(s.chips.length, 7, 'anchor: Bench\'s seven');
  assert.strictEqual(rows(s.chips), 2, 'four and three');
  assert.strictEqual(new Set(s.chips.map(c => Math.round(c.right - c.left))).size, 1, 'one width');
  assert.strictEqual(s.coverMinH, (874 - 64) + 'px', 'the cover\'s first-screen height (100svh - 64)');
  assert.ok(s.cover.left <= 0.5 && s.cover.right >= 401.5, 'edge to edge, as before');
  assert.strictEqual(s.coverBar, true, 'the plate stack on the cover (no right page)');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
