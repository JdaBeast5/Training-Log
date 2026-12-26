'use strict';
// v3.933 (UX-138b): upright on the Duo, Progress is two pages too, while its lead
// shows: #progressLead (the answer and its chart) is the top page, the dashboard
// (jump rail, groups, cards) the bottom page. syncAnalysisPages sets the classes
// the upright pages key on (.posture-split, .split-primary) and gathers the cards
// with pageSplit, the gather arrangeSplitsForPosture uses; analysisCardsRoot is
// where the dashboard's code finds its cards. Real page, Chromium, the fixture:
//  1. 669x869 (fold 475.5), dark and light: two pages, nothing on 463.5-487.5,
//     the page itself doesn't scroll, the top page --surface-1, the chart beside
//     the figure, the lift chips at the top page's top (not pushed up under the header). Phone (402x874): neither class, no bottom page.
//  2. Folding back: #analysisView's children in their phone order exactly.
//     Sabotage (a copy whose syncAnalysisPages never unpages): the order differs.
//  3. isAppScroll knows both pages; appScrollerOf(a card) is the bottom page.
//  4. The jump rail upright: it lists the cards (sabotage: a cards root that is
//     the view lists none) and a chip scrolls the bottom page to its card, the
//     rail stuck at that page's top.
//  5. Group headers, the print report and the AI card's place work upright as on
//     the phone; the posture anchor: turned upright from a scrolled phone, the card
//     read there is on the bottom page (UX-138c); with the lead hidden, one page again.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-upright-progress.js');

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

const ORDER = () => [...document.getElementById('analysisView').childNodes].map(n => n.nodeType === 1 ? (n.id || n.className || n.tagName) : n.nodeType === 8 ? '#' + n.nodeValue : null).filter(Boolean).join('|');
const UP = {width: 669, height: 869}, PHONE = {width: 402, height: 874};
async function done(){ if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }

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


test('1: upright, Progress is two pages: the lead on top (its chart beside the figure), the dashboard below; nothing on the band', async assert => {
  for(const scheme of ['dark', 'light']){
    const label = scheme;
    const page = await openView(UP, 'analysis', scheme);
    const s = await page.evaluate(() => { const v = document.getElementById('analysisView'), lead = document.getElementById('progressLead'), sec = v.querySelector(':scope > .split-secondary');
      const r = el => el.getBoundingClientRect(); const ans = lead.querySelector('.pl-answer'), chart = lead.querySelector('.e1rm-chart'), chips = lead.querySelector('.pl-lifts'), label = lead.querySelector('.pl-label');
      return {split: v.classList.contains('posture-split'), primary: lead.classList.contains('split-primary'), leadShown: !lead.hidden, inSec: !!sec && sec.contains(document.getElementById('analysisIndex')) && sec.querySelectorAll(':scope > .card').length,
        leadBottom: r(lead).bottom, chips: chips && {t: r(chips).top, b: r(chips).bottom, lead: r(lead).top, label: label && r(label).top}, secTop: sec && r(sec).top, ans: ans && {r: r(ans).right, t: r(ans).top, b: r(ans).bottom}, chart: chart && {l: r(chart).left, t: r(chart).top, b: r(chart).bottom, h: r(chart).height}}; });
    assert.ok(s.leadShown, label + ': anchor, the fixture has a lead');
    assert.ok(s.split && s.primary, label + ': the view and the lead carry the page classes');
    assert.ok(s.inSec >= 5, `${label}: the jump rail and the cards are on the bottom page (${s.inSec} cards)`);
    assert.ok(s.chips && s.chips.t >= s.chips.lead - 0.5 && s.chips.b <= s.chips.label, `${label}: the lift chips start the top page, above the label (${JSON.stringify(s.chips)})`);
    assert.ok(s.leadBottom <= FOLD - 12 + 0.5, `${label}: the lead ends at ${s.leadBottom}, above the fold`);
    assert.ok(s.secTop >= FOLD + 12 - 0.5, `${label}: the bottom page starts at ${s.secTop}, under it`);
    assert.ok(s.ans && s.chart && s.chart.l >= s.ans.r && s.chart.h <= 129 && s.chart.t < s.ans.b && s.chart.b > s.ans.t, `${label}: the chart is beside the figure, 128px tall (${JSON.stringify([s.ans, s.chart])})`);
    const r = await page.evaluate(CHECK, FOLD);
    assert.deepStrictEqual(r.hits, [], label + ': nothing on 463.5-487.5');
    assert.ok(r.pages.docScroll <= r.pages.h + 2 && r.pages.secBottom <= r.pages.h + 1, `${label}: the page itself doesn't scroll (${JSON.stringify(r.pages)})`);
    const at = async (x, y) => pixel(await page.screenshot({clip: {x, y, width: 1, height: 1}}));
    assert.ok(near(await at(8, 450), rgb(r.surface)), `${label}: the top page is --surface-1 (${await at(8, 450)} / ${r.surface})`);
    assert.ok(near(await at(334, 475), rgb(r.ground)), `${label}: the fold is the ground`);
    assert.deepStrictEqual(page.errors, [], label + ': no page errors');
    await page.done();
  }
  const phone = await openView(PHONE, 'analysis', 'dark', null);
  assert.deepStrictEqual(await phone.evaluate(() => ({split: document.getElementById('analysisView').classList.contains('posture-split'), primary: document.getElementById('progressLead').classList.contains('split-primary'), sec: !!document.querySelector('#analysisView .split-secondary')})),
    {split: false, primary: false, sec: false}, 'a phone: one page, as before');
  await phone.done();
});

async function foldCycle(){
  const page = await openView(PHONE, 'analysis', 'dark', null);
  const phone = await page.evaluate(ORDER);
  await page.setViewportSize(UP); await page.waitForTimeout(400); await settle(page);
  const up = await page.evaluate(() => !!document.querySelector('#analysisView.posture-split > .split-secondary #analysisIndex'));
  await page.setViewportSize(PHONE); await page.waitForTimeout(400); await settle(page);
  const back = await page.evaluate(ORDER);
  const gone = await page.evaluate(() => !document.querySelector('#analysisView .split-secondary') && !document.getElementById('analysisView').classList.contains('posture-split') && !document.getElementById('progressLead').classList.contains('split-primary'));
  await page.done();
  return {phone, up, back, gone};
}
test('2: folded back on a phone, the exact phone order and no page classes', async assert => {
  const r = await foldCycle();
  assert.ok(r.up, 'anchor: upright, the rail went to the bottom page');
  assert.strictEqual(r.back, r.phone, 'the phone order, exactly');
  assert.ok(r.gone, 'no bottom page, no classes');
});
const UNPAGE = "  pageSplit(view, lead, paged);\n  if(!paged){";
test('2 (sabotage): a copy that never unpages Progress leaves the order changed', async assert => {
  assert.strictEqual(SRC.split(UNPAGE).length - 1, 1, 'anchor: one unpage site');
  TRANSFORM = t => t.replace(UNPAGE, "  if(paged) pageSplit(view, lead, paged);\n  if(!paged){");
  try{ const r = await foldCycle(); assert.notStrictEqual(r.back, r.phone, 'the order differs'); }
  finally{ TRANSFORM = null; await done(); }
});

test('3: isAppScroll knows both pages, and a card\'s app scroller is the bottom page', async assert => {
  const page = await openView(UP, 'analysis');
  const r = await page.evaluate(() => { const sec = document.querySelector('#analysisView > .split-secondary'), lead = document.getElementById('progressLead');
    const card = [...sec.querySelectorAll(':scope > .card')].find(c => c.getClientRects().length);
    return {sec: isAppScroll(sec), lead: isAppScroll(lead), scroller: appScrollerOf(card) === sec, paged: uprightPaged()}; });
  assert.deepStrictEqual(r, {sec: true, lead: true, scroller: true, paged: true});
  await page.done();
});

const ROOT_SITE = "  return (view && view.querySelector(':scope > .split-secondary')) || view;";
async function railCheck(){
  const page = await openView(UP, 'analysis');
  const r = await page.evaluate(async () => { renderAnalysisIndex(); // built again with the pages in place
    const rail = document.getElementById('analysisIndex'), sec = document.querySelector('#analysisView > .split-secondary');
    const chips = [...rail.querySelectorAll('button, a')]; const out = {chips: chips.length, shown: getComputedStyle(rail).display !== 'none'};
    if(!chips.length) return out;
    const chip = chips[chips.length - 1]; chip.click(); await new Promise(r => setTimeout(r, 1200));
    const id = chip.dataset.target || chip.getAttribute('href') || ''; const card = document.getElementById(id.replace('#', '')) || null;
    const sr = sec.getBoundingClientRect(), rr = rail.getBoundingClientRect();
    return {...out, scrolled: sec.scrollTop, scrollY, card: card && card.getBoundingClientRect().top, secTop: sr.top, secBottom: sr.bottom, railTop: rr.top}; });
  await page.done();
  return r;
}
test('4: the jump rail upright lists the cards; a chip scrolls the bottom page to its card, the rail stuck at its top', async assert => {
  const r = await railCheck();
  assert.ok(r.shown && r.chips >= 3, `the rail shows ${r.chips} chips`);
  assert.ok(r.scrolled > 0 && r.scrollY === 0, `the bottom page scrolled (${r.scrolled}), not the page (${r.scrollY})`);
  assert.ok(r.card == null || (r.card >= r.secTop - 1 && r.card < r.secBottom), `the card is on the bottom page (${r.card} in ${r.secTop}-${r.secBottom})`);
  assert.ok(Math.abs(r.railTop - r.secTop) <= 1, `the rail is stuck at the page's top (${r.railTop} vs ${r.secTop})`);
});
test('4 (sabotage): a cards root that is the view finds no cards upright', async assert => {
  assert.strictEqual(SRC.split(ROOT_SITE).length - 1, 1, 'anchor: one cards root');
  TRANSFORM = t => t.replace(ROOT_SITE, '  return view;');
  try{ const r = await railCheck(); assert.ok(!r.shown || r.chips === 0, 'no rail'); }
  finally{ TRANSFORM = null; await done(); }
});

test('5: upright, group headers, the print report and the AI card\'s place match the phone\'s; the lead hidden, one page again', async assert => {
  const probe = () => { const v = document.getElementById('analysisView'); const root = v.querySelector(':scope > .split-secondary') || v;
    const btn = document.getElementById('genCrossInsightsBtn'); const ai = btn && btn.closest('.card');
    if(typeof placeAiInsightsCard === 'function') placeAiInsightsCard(true);
    syncAnalysisGroupHeaders();
    return {headers: [...root.querySelectorAll(':scope > .analysis-group-header')].map(h => h.style.display || 'shown').join(','),
      report: buildAnalysisPrintReport().replace(/Generated [^<]*/, ''), ai: !!ai && ai.nextElementSibling === document.getElementById('mealTimingCard')}; };
  const phone = await openView(PHONE, 'analysis', 'dark', null); const p = await phone.evaluate(probe); await phone.done();
  const up = await openView(UP, 'analysis'); const u = await up.evaluate(probe);
  assert.ok(p.headers.length > 0 && p.report.includes('pr-'), 'anchor: the phone has headers and a report');
  assert.strictEqual(u.headers, p.headers, 'the same group headers show');
  assert.strictEqual(u.report, p.report, 'the same print report');
  assert.strictEqual(u.ai, p.ai, 'the AI card goes to the same place');
  assert.ok(u.ai, 'anchor: before the meal timing card');
  const off = await up.evaluate(() => { const lead = document.getElementById('progressLead'); lead.hidden = true; syncAnalysisPages(); const r = {split: document.getElementById('analysisView').classList.contains('posture-split'), sec: !!document.querySelector('#analysisView .split-secondary')}; lead.hidden = false; syncAnalysisPages(); r.again = !!document.querySelector('#analysisView > .split-secondary'); return r; });
  assert.deepStrictEqual(off, {split: false, sec: false, again: true}, 'no lead: one page; the lead back: two');
  await up.done();
  const turn = await openView(PHONE, 'analysis', 'dark', null);
  await turn.evaluate(() => window.scrollTo({top: 1500, behavior: 'instant'})); await turn.waitForTimeout(700);
  await turn.evaluate(() => { const c = [...document.querySelectorAll('#analysisView > .card')].find(e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 120; }); c.dataset.t = 'p'; });
  await turn.setViewportSize(UP); await turn.waitForTimeout(600); await settle(turn);
  const st = await turn.evaluate(() => { const sec = document.querySelector('#analysisView > .split-secondary'), r = document.querySelector('[data-t="p"]').getBoundingClientRect(), sr = sec.getBoundingClientRect();
    return {y: scrollY, scrolled: sec.scrollTop > 0, onPage: r.top < sr.bottom && r.bottom > sr.top}; });
  assert.deepStrictEqual(st, {y: 0, scrolled: true, onPage: true}, 'turned upright from a scrolled phone: the card read there is on the bottom page (v3.934, UX-138c)');
  await turn.done();
  await done();
});

run();
