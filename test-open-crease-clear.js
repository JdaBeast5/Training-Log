'use strict';
// v3.931 (UX-139): opened flat (sideways), nothing crosses or sits against the
// crease. Each page keeps 12px on its crease side (content 24pt from the fold);
// Progress's columns too, and its jump rail spans the left page only; a scrolling
// chip row fades at its end; Learn's pane no longer scrolls 2px sideways on a
// masterclass.
//  1. CSSOM: the rules, scoped to the open posture (body.open-posture).
//  2. Chromium at 951x587 and 951x669, the Duo's insets: on Today, Food, Progress,
//     History, Care, Coach, Learn and a masterclass, no visible text or tap target
//     (clipped by its scrollers, invisible layers skipped) meets 463.5-487.5; every
//     pane's scrollWidth <= clientWidth; the strip keeps to one page (the left until
//     v3.939; the right while the lead shows since, UX-141 part 2, owner-approved).
//  Sabotage (a served copy with the strip spanning both pages): 2 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-open-crease-clear.js');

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



const { JSDOM } = require('jsdom');
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CSS = [...SRC.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

test('1: CSSOM: the pages\' crease-side room, Progress\'s gap and strip, the chip-row fade, all under body.open-posture', assert => {
  const { window } = new JSDOM(`<!doctype html><style>${CSS}</style>`);
  const R = []; const walk = l => { for(const r of l){ if(r.cssRules && !r.selectorText) walk(r.cssRules); else R.push(r); } }; walk(window.document.styleSheets[0].cssRules);
  const get = sel => R.find(r => r.selectorText === sel);
  assert.strictEqual(get(':root body.open-posture .posture-split > .split-primary').style.getPropertyValue('margin-right'), '12px', 'a margin: the pane\'s own border ends 24pt from the crease too');
  assert.strictEqual(get(':root body.open-posture .posture-split > .split-secondary').style.getPropertyValue('padding-left'), '24px');
  assert.strictEqual(get(':root body.open-posture #analysisView > .analysis-index').style.getPropertyValue('grid-column'), '1');
  // jsdom drops mask-image, so the rule's own text: the fade, scoped to the open posture.
  assert.ok(/(^|\n)\s*body\.open-posture :is\(\.pl-lifts, \.quick-add-row\)\{[^}]*mask-image:linear-gradient\(to right, #000 calc\(100% - 24px\), transparent\)/.test(CSS), 'the chip rows fade at their end, open posture only');
  const rows = R.filter(r => r.selectorText === ':root body.open-posture #analysisView > :is(.analysis-group-header, .history-hint, .history-export-row, #analysisExportBtn, #analysisFirstRun)');
  assert.strictEqual(rows.length, 2, 'the rows rule, and its hinge restatement');
  assert.ok(rows.every(r => r.style.getPropertyValue('grid-column') === ''), 'they keep spanning (the cards after them pair as before)');
  assert.match(rows[0].style.getPropertyValue('width'), /100% - var\(--pane-gap\) - 24px/);
  assert.ok(/\.sticky-day-header\{ left:var\(--rail-w\); right:calc\(100vw - var\(--hinge-l\) \+ 24px\); \}/.test(CSS), 'on a reported hinge the sticky header ends 24pt from it');
  assert.ok(/body\.open-posture :is\(\.pl-lifts, \.quick-add-row\)::after\{content:''; flex:0 0 24px;\}/.test(CSS), 'the fade lies over a trailing 24px spacer, so a row that fits, or is scrolled to its end, isn\'t faded');
  assert.ok(/:root body\.open-posture #analysisView\{ grid-template-columns:calc\(var\(--hinge-l\) - 24px - var\(--gutter-l\)\) minmax\(0, 1fr\); \}/.test(CSS), 'on a reported hinge, Progress\'s first column ends 24px before it');
});

let shared = null;
async function openView(vp, view, masterclass){
  if(!shared){ const { chromium } = require('playwright'); const server = await serve(); shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: vp, deviceScaleFactor: 1, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, {...seed(), [NS + 'active-view']: view});
  const page = await context.newPage();
  await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 0, right: 84, bottom: 34, left: 0}});
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  if(masterclass){ await page.evaluate(() => { const b = document.querySelector('#masterclassIndex button'); if(b) b.click(); }); await settle(page); }
  page.done = () => context.close();
  return page;
}
const CHECK = () => {
  const lo = innerWidth / 2 - 12, hi = innerWidth / 2 + 12, hits = [];
  const visible = el => { for(let e = el; e && e !== document.documentElement; e = e.parentElement){ const cs = getComputedStyle(e); if(cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false; } return true; };
  const clipped = (el, rc) => { let r = {l: rc.left, r: rc.right, t: rc.top, b: rc.bottom};
    for(let e = el.parentElement; e && e !== document.body; e = e.parentElement){ const cs = getComputedStyle(e); if(cs.overflowX !== 'visible' || cs.overflowY !== 'visible'){ const c = e.getBoundingClientRect(); r = {l: Math.max(r.l, c.left), r: Math.min(r.r, c.right), t: Math.max(r.t, c.top), b: Math.min(r.b, c.bottom)}; } }
    return r; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for(let n = walker.nextNode(); n; n = walker.nextNode()){
    if(!n.nodeValue.trim() || !n.parentElement || !visible(n.parentElement)) continue;
    range.selectNodeContents(n);
    for(const rc of range.getClientRects()){ const c = clipped(n.parentElement, rc); if(c.r - c.l < 1 || c.b - c.t < 3 || c.b < 0 || c.t > innerHeight) continue; if(c.r > lo && c.l < hi){ hits.push('text ' + n.nodeValue.trim().slice(0, 20)); break; } }
  }
  for(const el of document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]')){
    if(!el.getClientRects().length || !visible(el)) continue; const c = clipped(el, el.getBoundingClientRect());
    if(c.r - c.l < 1 || c.b - c.t < 1 || c.b < 0 || c.t > innerHeight) continue;
    if(c.r > lo && c.l < hi) hits.push('target ' + (el.id || el.className || el.tagName));
  }
  const panes = [...document.querySelectorAll('.posture-split > .split-primary, .posture-split > .split-secondary')].filter(e => e.getClientRects().length).map(e => ({id: e.id || e.className, sw: e.scrollWidth, cw: e.clientWidth}));
  const ai = document.querySelector('#analysisView > .analysis-index'); const sr = ai && ai.getClientRects().length ? ai.getBoundingClientRect() : null; const strip = sr ? sr.right : null, stripLeft = sr ? sr.left : null;
  return {open: document.body.classList.contains('open-posture'), hits, panes, strip, stripLeft, leftEdge: innerWidth / 2 - 12, rightEdge: innerWidth / 2 + 12};
};
const innerWidthHalf = () => 951 / 2;
const VIEWS = [['today'], ['log'], ['analysis'], ['history'], ['care'], ['coach'], ['learn'], ['learn', true]];

test('2: Chromium 951x587 and 951x669: nothing visible meets the crease band; no pane scrolls sideways; the strip keeps to one page', async assert => {
  for(const h of [587, 669]) for(const [view, mc] of VIEWS){
    const label = `${h} ${view}${mc ? ' masterclass' : ''}`;
    const page = await openView({width: 951, height: h}, view, mc);
    const r = await page.evaluate(CHECK);
    assert.ok(r.open, label + ': anchor, the open posture');
    assert.deepStrictEqual(r.hits, [], label + ': nothing on 463.5-487.5');
    for(const p of r.panes) assert.ok(p.sw <= p.cw, `${label}: ${p.id} scrollWidth ${p.sw} <= clientWidth ${p.cw}`);
    const paneRight = await page.evaluate(() => { const p = document.querySelector('.wrap > .posture-split:not([style*="none"]) > .split-primary'); return p && p.getClientRects().length ? p.getBoundingClientRect().right : null; });
    if(paneRight != null) assert.ok(paneRight <= 951 / 2 - 24 + 0.5, `${label}: the left pane's box (its rules included) ends at ${paneRight}, 24pt from the crease`);
    // v3.939 (UX-141 part 2, owner-approved): while the lead shows, the strip is the right page's; either way it keeps to one page.
    if(view === 'analysis') assert.ok(r.strip != null && (r.strip <= r.leftEdge + 0.5 || r.stripLeft >= r.rightEdge - 0.5), `${label}: the strip (${r.stripLeft}-${r.strip}) keeps to one page (left page ends ${r.leftEdge}, right page starts ${r.rightEdge})`);
    if(view === 'analysis'){
      const pair = await page.evaluate(() => { const v = document.getElementById('analysisView'); const kids = [...v.children].filter(k => k.getClientRects().length);
        const out = []; kids.forEach((k, i) => { if(k.matches('.history-hint')){ const next = kids[i + 1]; if(next && next.classList.contains('card')) out.push({hintTop: Math.round(k.getBoundingClientRect().top), hintBottom: Math.round(k.getBoundingClientRect().bottom), hintLeft: Math.round(k.getBoundingClientRect().left), cardTop: Math.round(next.getBoundingClientRect().top), cardLeft: Math.round(next.getBoundingClientRect().left), firstCol: Math.round(v.getBoundingClientRect().left)}); } }); return out; });
      assert.ok(pair.length >= 1, label + ': anchor, a hint followed by a card');
      // v3.939 (UX-141 part 2): in the hint's own column (the first group's is the right page's while the lead shows).
      for(const p of pair) assert.ok(p.cardTop >= p.hintBottom - 1 && Math.abs(p.cardLeft - p.hintLeft) <= 20, `${label}: the card after a hint starts under it in its column (${JSON.stringify(p)})`);
    }
    if(view === 'analysis'){ // the lift chips scrolled to their end: the last chip ends clear of the 24px fade
      const end = await page.evaluate(() => { const row = document.querySelector('.pl-lifts'); if(!row || !row.getClientRects().length) return null; row.scrollLeft = 1e6;
        const chips = [...row.children].filter(c => c.getClientRects().length); const last = chips[chips.length - 1]; return {rowRight: row.getBoundingClientRect().right, lastRight: last.getBoundingClientRect().right, n: chips.length}; });
      assert.ok(end && end.lastRight <= end.rowRight - 24 + 0.5, `${label}: scrolled to its end, the last lift chip ends at ${end && end.lastRight}, clear of the fade (row ends ${end && end.rowRight})`);
    }
    if(view === 'analysis'){ // scrolled to the foot: the hints, export rows and print button
      await page.evaluate(() => { const v = document.getElementById('analysisView'); for(const el of [document.scrollingElement, v]) if(el) el.scrollTop = 1e6; });
      await page.waitForTimeout(300);
      assert.deepStrictEqual((await page.evaluate(CHECK)).hits, [], label + ': scrolled to the foot, nothing on the band');
    }
    if(view === 'today'){
      const edges = await page.evaluate(() => ['.wrap > header', '.wrap > .log-date-bar'].map(s => { const e = document.querySelector(s); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().right * 10) / 10 : null; }));
      for(const e of edges) assert.ok(e == null || e <= innerWidthHalf(h) - 24 + 0.5, `${label}: the left page's header row ends at ${e}, 24pt from the crease`);
    }
    assert.deepStrictEqual(page.errors, [], label + ': no page errors');
    await page.done();
  }
});

test('2b: the empty Progress tab at 951x587 (every card hidden, the first-run card shown, as renderAnalysis leaves it with no data): the first-run card keeps off the crease band', async assert => {
  const page = await openView({width: 951, height: 587}, 'analysis');
  // renderAnalysis shows #analysisFirstRun exactly when every other card has hidden itself; that DOM state, directly.
  const shown = await page.evaluate(() => { for(const c of document.querySelectorAll('#analysisView > .card')) c.style.display = c.id === 'analysisFirstRun' ? '' : 'none';
    const pl = document.getElementById('progressLead'); if(pl) pl.hidden = true; const fr = document.getElementById('analysisFirstRun'); return !!(fr && fr.getClientRects().length && fr.innerText.trim()); });
  await page.waitForTimeout(200);
  assert.ok(shown, 'anchor: the first-run card is showing, with its text');
  const r = await page.evaluate(CHECK);
  assert.deepStrictEqual(r.hits, [], 'nothing on 463.5-487.5 with the first-run card');
  await page.done();
});

test('sabotage: with the strip spanning both pages again, 2\'s strip check fails', async assert => {
  const rule = ':root body.open-posture #analysisView > .analysis-index{grid-column:1; margin-right:0; padding-right:24px;}';
  // v3.939: and the right page's rule (UX-141 part 2), so the strip spans both pages.
  const rule2 = /    :root body\.open-posture #analysisView:has\(> \.progress-lead:not\(\[hidden\]\)\) > #analysisIndex\{[^\n]*\n/;
  TRANSFORM = t => t.replace(rule, '').replace(rule2, '');
  try{
    assert.strictEqual(SRC.split(rule).length - 1, 1, 'anchor: one rule');
    assert.strictEqual((SRC.match(new RegExp(rule2.source, 'g')) || []).length, 1, 'anchor: one right-page rule');
    const page = await openView({width: 951, height: 587}, 'analysis');
    const r = await page.evaluate(CHECK);
    assert.ok(r.strip > r.leftEdge + 0.5 && r.stripLeft < r.rightEdge - 0.5, `the strip (${r.stripLeft}-${r.strip}) spans both pages`);
    await page.done();
  }finally{ TRANSFORM = null; if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
});

run();
