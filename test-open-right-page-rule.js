'use strict';
// v3.936 (UX-141, part 1): unfolded, a right page opens without a rule along its top.
// The top card's border drew a stray hairline at y 22 on Today (the lift), History (the
// day; with no day shown, the next card), Food (the add pane) and Learn (its right
// column, after the nav pane).
// Real page, Chromium, the iPhone Duo open screen (951x587, insets 0/84/34/0), dark and light:
//  1. On Today, History (also with no day shown), Food and Learn, the right page's pixel row at y 22 (sampled across the
//     page) is the ground. Sabotage: a copy without the rule draws the hairline there.
//  3. Today: a card first in the DOM but drawn mid-page under the moved-up lead keeps
//     its rule (the first-child rule doesn't apply on Today).
//  2. CSSOM: the rule is in the open-posture @media block, for .split-secondary's first
//     child and Learn's node after its nav pane.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-open-right-page-rule.js');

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


async function done(){ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
const RULE = /    \/\* v3\.936 \(UX-141\): a right page opens[\s\S]*?\{border-top:0;\}\n/;
// The card at the top of the right page (what is drawn at y 22), not the first child in the DOM.
const TOP_CARD = () => { const v = [...document.querySelectorAll('.wrap > [id$=View]')].find(x => x.style.display !== 'none');
  const root = v.querySelector(':scope > .split-secondary') || v; const nav = v.querySelector(':scope > .split-primary');
  const kids = [...root.children].filter(c => c !== nav && c.getClientRects().length && c.getBoundingClientRect().height > 0 && c.getBoundingClientRect().left > innerWidth / 2 - 10);
  kids.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top); return kids[0]; };
const OPEN = {width: 951, height: 587}, INSETS = {top: 0, right: 84, bottom: 34, left: 0};
async function row(view, scheme, setup){
  const page = await openView(OPEN, view, scheme, INSETS);
  if(setup){ await page.evaluate(setup); await page.waitForTimeout(300); }
  const info = await page.evaluate(src => { const t = document.createElement('div'); t.style.background = 'var(--ground)'; document.body.appendChild(t); const g = getComputedStyle(t).backgroundColor; t.remove();
    const first = (0, eval)('(' + src + ')')();
    const r = first.getBoundingClientRect(); return {open: document.body.classList.contains('open-posture'), ground: g, top: r.top, left: r.left, right: r.right, id: first.id || first.className}; }, TOP_CARD.toString());
  const xs = []; for(let x = Math.ceil(info.left) + 20; x < info.right - 20; x += 30) xs.push(x);
  const px = []; for(const x of xs) px.push(pixel(await page.screenshot({clip: {x, y: 22, width: 1, height: 1}})));
  await page.done();
  return {...info, px};
}
const VIEWS = ['today', 'history', 'log', 'learn'];
// History with no day shown: the day card hidden, the next card is the top one.
const NO_DAY = () => { document.getElementById('historyDayCard').hidden = true; };
test('1: unfolded, the right page\'s row at y 22 is the ground (Today, History, Food, Learn; dark and light; History with no day)', async assert => {
  for(const scheme of ['dark', 'light']) for(const view of VIEWS){
    const r = await row(view, scheme), label = `${scheme} ${view}`;
    assert.ok(r.open && Math.abs(r.top - 22) <= 1, `${label}: anchor, unfolded and the first card starts at y 22 (${r.top})`);
    assert.ok(r.px.length >= 8 && r.px.every(p => near(p, rgb(r.ground))), `${label}: every sample is the ground ${r.ground}: ${JSON.stringify(r.px)}`);
  }
  const r = await row('history', 'dark', NO_DAY);
  assert.ok(r.id !== 'historyDayCard' && Math.abs(r.top - 22) <= 1, `history, no day: anchor, another card (${r.id}) is on top at ${r.top}`);
  assert.ok(r.px.every(p => near(p, rgb(r.ground))), 'history, no day: the row at y 22 is the ground ' + JSON.stringify(r.px.slice(0, 3)));
});
test('1 (sabotage): a copy without the rule draws the hairline at y 22', async assert => {
  assert.strictEqual((SRC.match(new RegExp(RULE.source, 'g')) || []).length, 1, 'anchor: one rule');
  TRANSFORM = t => t.replace(RULE, '');
  try{
    for(const view of ['today', 'history', 'log']){
      const r = await row(view, 'dark');
      assert.ok(!r.px.every(p => near(p, rgb(r.ground))), `${view}: the hairline shows: ${JSON.stringify(r.px.slice(0, 3))}`);
    }
  }finally{ TRANSFORM = null; await done(); }
});
test('2: CSSOM: the rule is in the open-posture @media block', async assert => {
  const m = SRC.match(RULE)[0];
  const at = SRC.indexOf(m);
  const block = SRC.lastIndexOf('@media', at);
  const cond = SRC.slice(block, SRC.indexOf('{', block));
  assert.ok(/min-width:\s*760px/.test(cond), 'inside the open-posture @media: ' + cond.trim());
  assert.ok(m.includes('.posture-split:not(#todayView) > .split-secondary > :nth-child(1 of :not([hidden]') && m.includes(':empty))') && m.includes('.split-secondary > :is(.exercise-detail-card, .history-day-card)') && m.includes(':root body.open-posture #learnView.posture-split > .split-primary + *'), 'the three selectors');
});

test('3: Today unfolded: a card first in the DOM but drawn mid-page (under the moved-up lead) keeps its rule', async assert => {
  try{
    const page = await openView(OPEN, 'today', 'dark', INSETS);
    const r = await page.evaluate(async () => { const sec = document.querySelector('#todayView > .split-secondary');
      const c = document.createElement('div'); c.className = 'card'; c.id = 'ruleProbe'; c.textContent = 'A card'; sec.prepend(c); // as programCard is, on some days
      await new Promise(r => setTimeout(r, 100));
      const t = document.createElement('div'); t.className = 'card'; document.body.appendChild(t); const base = getComputedStyle(t).borderTopWidth; t.remove();
      const lead = document.getElementById('exerciseDetailCard');
      return {top: c.getBoundingClientRect().top, leadTop: lead.getBoundingClientRect().top, bt: getComputedStyle(c).borderTopWidth, base}; });
    assert.ok(r.top > r.leadTop + 40, `anchor: the card is drawn under the lead (${r.top} vs ${r.leadTop})`);
    assert.strictEqual(r.bt, r.base, 'it keeps the card rule');
    await page.done();
  }finally{ await done(); }
});

run();
