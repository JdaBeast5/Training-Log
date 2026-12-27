'use strict';
// v3.939 (UX-141 part 2, owner 2026-12-26: "Yes, build it (Recommended)"; render
// tools/design/foldable/device-review/renders-ux138-140/4-progress-open.png): unfolded,
// while the lead shows, it is Progress's left column alone (the answer, its chart, then
// the next session and the week's sets under it), and the right column starts at the
// top: the jump rail, the first group's header and intro, its cards under them.
// Real page, Chromium, the Duo open screen (951x587 and 951x669, insets 0/84/34/0):
//  1. The lead keeps to the left page; the next line and the ledger sit under the chart.
//  2. The rail, the first header (a column wide) and its first card are the right page's;
//     the right column's top is within 48 of the lead's (no empty band above the strip).
//  3. With the lead hidden, the rail goes back to the left column (as before).
//  4. A tall lead keeps the rail, header and intro together (its surplus goes to the last
//     spanned row, a 1fr track); with the rail hidden, the header starts the right column.
//  Sabotage: a copy without the lead's rule puts the lead across both pages: 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-open-progress-columns.js');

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
const INS = {top: 0, right: 84, bottom: 34, left: 0};
const GEOM = () => { const r = el => el && el.getClientRects().length ? el.getBoundingClientRect() : null; const L = innerWidth / 2 - 12, R = innerWidth / 2 + 12;
  const lead = document.getElementById('progressLead'), chart = lead.querySelector('.e1rm-chart'), next = lead.querySelector('.pl-next'), ledger = lead.querySelector('.muscle-ledger');
  const rail = document.getElementById('analysisIndex'), head = document.querySelector('#analysisView > .analysis-group-header[data-group="insights"]');
  let card = head && head.nextElementSibling; while(card && !(card.classList.contains('card') && card.getClientRects().length)) card = card.nextElementSibling;
  const v = document.getElementById('analysisView'), cols = getComputedStyle(v).gridTemplateColumns.split(' ').map(parseFloat);
  const box = b => b && {l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width)};
  return {open: document.body.classList.contains('open-posture'), L, R, col2: cols[1], lead: box(r(lead)), chart: box(r(chart)), next: box(r(next)), ledger: box(r(ledger)), rail: box(r(rail)), head: box(r(head)), card: box(r(card))}; };

test('1-2: unfolded, the lead is the left column; the rail, the first header and its card start the right column', async assert => {
  for(const h of [587, 669]){
    const page = await openView({width: 951, height: h}, 'analysis', 'dark', INS);
    const g = await page.evaluate(GEOM), label = '951x' + h;
    assert.ok(g.open && g.lead && g.chart && g.rail && g.head && g.card, label + ': anchor, unfolded, with a lead, rail, header and card');
    assert.ok(g.lead.r <= g.L + 0.5, `${label}: the lead keeps to the left page (${g.lead.r} <= ${g.L})`);
    assert.ok(g.next && g.next.t >= g.chart.b - 1 && g.ledger && g.ledger.t >= g.next.b - 1, `${label}: the next line and the ledger are under the chart (${JSON.stringify([g.chart, g.next, g.ledger])})`);
    for(const [n, b] of [['rail', g.rail], ['header', g.head], ['card', g.card]]) assert.ok(b.l >= g.R - 0.5, `${label}: the ${n} is the right page's (${b.l} >= ${g.R})`);
    assert.ok(g.head.w >= g.col2 - 8, `${label}: the header is a column wide, less its own side margins (${g.head.w} vs ${g.col2})`);
    assert.ok(g.rail.t - g.lead.t <= 48, `${label}: the right column starts with the lead (${g.rail.t} vs ${g.lead.t})`);
    assert.ok(g.card.t >= g.head.b - 1, `${label}: the card is under its header`);
    assert.deepStrictEqual(page.errors, [], label + ': no page errors');
    await page.done();
  }
});

test('3: with the lead hidden, the rail is back in the left column (as before)', async assert => {
  const page = await openView({width: 951, height: 587}, 'analysis', 'dark', INS);
  const g = await page.evaluate(async () => { document.getElementById('progressLead').hidden = true; await new Promise(r => setTimeout(r, 100));
    const b = document.getElementById('analysisIndex').getBoundingClientRect(); return {r: b.right, L: innerWidth / 2 - 12}; });
  assert.ok(g.r <= g.L + 0.5, `the rail keeps to the left page (${g.r})`);
  await page.done();
});

test('4: a tall lead keeps the rail, header and intro together; a hidden rail leaves no empty row', async assert => {
  const page = await openView({width: 951, height: 587}, 'analysis', 'dark', INS);
  const g = await page.evaluate(async () => {
    const lead = document.getElementById('progressLead');
    const rail = document.getElementById('analysisIndex'), head = document.querySelector('#analysisView > .analysis-group-header[data-group="insights"]'), hint = head.nextElementSibling;
    const b = el => el.getBoundingClientRect();
    const gaps = () => [Math.round(b(head).top - b(rail).bottom), Math.round(b(hint).top - b(head).bottom)];
    const before = gaps();
    const pad = document.createElement('div'); pad.style.height = '700px'; lead.appendChild(pad); // a long ledger
    await new Promise(r => setTimeout(r, 100));
    const tall = {before, after: gaps()};
    rail.style.display = 'none'; await new Promise(r => setTimeout(r, 100));
    return {...tall, noRailHeadT: b(head).top, leadT: b(lead).top};
  });
  assert.ok(g.after.every((v, i) => Math.abs(v - g.before[i]) <= 1), `the rail-header and header-intro gaps don't grow under a tall lead (${g.before} -> ${g.after})`);
  assert.ok(g.noRailHeadT - g.leadT <= 48, `with no rail, the header starts the right column (${g.noRailHeadT} vs ${g.leadT})`);
  await page.done();
});

test('1 (sabotage): a copy without the lead\'s rule puts it across both pages', async assert => {
  const rule = /    :root body\.open-posture #analysisView:has\(> \.progress-lead:not\(\[hidden\]\)\) > #progressLead\{[^\n]*\n/;
  assert.strictEqual((SRC.match(new RegExp(rule.source, 'g')) || []).length, 1, 'anchor: one lead rule');
  TRANSFORM = t => t.replace(rule, '');
  try{
    const page = await openView({width: 951, height: 587}, 'analysis', 'dark', INS);
    const g = await page.evaluate(GEOM);
    assert.ok(g.lead.r > g.L + 0.5, `the lead runs to ${g.lead.r}, past the left page`);
    await page.done();
  }finally{ TRANSFORM = null; await done(); }
});

run();
