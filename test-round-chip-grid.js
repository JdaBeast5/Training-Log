'use strict';
// v3.850: in a superset or round group (circuit, flow, rehab sequence) the
// set chips are in round order (B, SC, BC, B, SC, BC, …) but used to wrap at
// the screen's edge, so a round broke across lines wherever the width fell
// ("jumbled", the owner's phone, Hybrid Movement Day 1 and Day 2). Now they
// are a grid: one line per round, one column per exercise in the members'
// order; with four or more exercises (too narrow side by side), one line per
// exercise and one column per round, the initials opening each line, the DOM
// (VoiceOver, Tab) in the same order. A pair with no sets shows no strip. Opened, each "Technique & focus" in a
// group names its exercise (three identical, unnamed rows before).
// Checked in Chromium, on the real app with real renderWorkout and CSS, by
// the chips' rendered boxes, not by their markup.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-round-chip-grid.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// Every superset/round block on a program day: its members, and each chip's
// exercise, set and rendered box.
async function readDay(browser, origin, program, day){
  const seed = {};
  for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  seed[NS + 'active-view'] = 'today';
  seed[NS + 'active-program'] = program;
  seed[NS + 'weekly-recap-seen'] = '2026-11-02';
  const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.evaluate(async d => { activeDay = d; await renderWorkout(); }, day);
  await page.waitForSelector('#exerciseList .superset-pair .set-chip', {state: 'attached', timeout: 8000});
  const blocks = await page.evaluate(() => [...document.querySelectorAll('#exerciseList .superset-pair')].map(b => ({
    kind: b.dataset.groupKind || 'superset',
    members: [...b.querySelectorAll(':scope > .superset-member')].map(m => m.dataset.exIdx),
    names: [...b.querySelectorAll(':scope > .superset-member .ex-name')].map(n => (n.dataset.name || n.firstChild.textContent || '').trim()), // v3.855: data-name
    chips: [...b.querySelectorAll(':scope > .set-chips .set-chip')].map(c => { const r = c.getBoundingClientRect(); return {ex: c.dataset.exIdx, set: Number(c.dataset.setIdx), top: Math.round(r.top), left: Math.round(r.left), w: r.width, tag: !!c.querySelector('.set-chip-tag')}; }),
    stripWidth: b.querySelector(':scope > .set-chips').getBoundingClientRect().width,
    summaries: [...b.querySelectorAll('.ex-details > summary')].map(s => s.textContent.trim()),
  })));
  const lone = await page.evaluate(() => [...document.querySelectorAll('#exerciseList .exercise-block:not(.superset-pair):not(.is-now) > .set-chips')].map(st => ({rounds: st.classList.contains('is-rounds'), display: getComputedStyle(st).display, summary: (st.parentElement.querySelector('.ex-details > summary') || {}).textContent})));
  await context.close();
  return {blocks, errors, lone};
}

// A line per round (or per exercise): every chip on a line shares its top,
// and every chip of a column shares its left edge.
function assertGrid(assert, b, label){
  const byMember = b.members.length > 3;
  const lineOf = c => byMember ? b.members.indexOf(c.ex) : c.set;
  const colOf = c => byMember ? c.set : b.members.indexOf(c.ex);
  assert.ok(b.chips.length >= 2 * b.members.length, label + ': anchor, at least two rounds of chips (' + b.chips.length + ')');
  const tops = {}, lefts = {};
  for(const c of b.chips){
    assert.ok(colOf(c) >= 0, label + ': chip of a member');
    (tops[lineOf(c)] = tops[lineOf(c)] || new Set()).add(c.top);
    (lefts[colOf(c)] = lefts[colOf(c)] || new Set()).add(c.left);
  }
  for(const [k, s] of Object.entries(tops)) assert.strictEqual(s.size, 1, `${label}: line ${k} is one line (${[...s]})`);
  for(const [k, s] of Object.entries(lefts)) assert.strictEqual(s.size, 1, `${label}: column ${k} lines up (${[...s]})`);
  const lineTops = Object.keys(tops).sort((x, y) => x - y).map(k => [...tops[k]][0]);
  for(let i = 1; i < lineTops.length; i++) assert.ok(lineTops[i] > lineTops[i - 1], `${label}: line ${i} sits below line ${i - 1}`);
  const colLefts = Object.keys(lefts).sort((x, y) => x - y).map(k => [...lefts[k]][0]);
  for(let i = 1; i < colLefts.length; i++) assert.ok(colLefts[i] > colLefts[i - 1], `${label}: column ${i} sits right of column ${i - 1}`);
  for(const c of b.chips) assert.ok(c.left + c.w <= b.stripWidth + 40, `${label}: chip stays on screen`);
  // The DOM reads as the eye does: line by line, left to right.
  const visual = [...b.chips].sort((x, y) => (x.top - y.top) || (x.left - y.left));
  assert.deepStrictEqual(b.chips.map(c => c.ex + ':' + c.set), visual.map(c => c.ex + ':' + c.set), label + ': DOM order is visual order');
  // Initials: on every chip side by side; on a line per exercise, only its first.
  for(const c of b.chips) assert.strictEqual(c.tag, byMember ? colOf(c) === Math.min(...b.chips.filter(o => o.ex === c.ex).map(colOf)) : true, `${label}: tag on ${c.ex}:${c.set}`);
}

test('the owner\'s case: Hybrid Day 1\'s circuit and Day 2\'s supersets and circuit, one line per round, a column per exercise', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    for(const day of ['d1', 'd2']){
      const {blocks, errors} = await readDay(browser, origin, 'hybrid', day);
      assert.deepStrictEqual(errors, []);
      assert.ok(blocks.length >= (day === 'd1' ? 1 : 3), day + ': anchor, its pairs and groups render (' + blocks.length + ')');
      blocks.forEach((b, n) => assertGrid(assert, b, `hybrid ${day} block ${n} (${b.kind})`));
      const circuit = blocks.find(b => b.kind === 'circuit');
      assert.ok(circuit, day + ': anchor, a circuit');
      // Opened, each Technique & focus names its exercise, in the members' order.
      for(const b of blocks){
        assert.deepStrictEqual(b.summaries, b.names.map(n => 'Technique & focus · ' + n));
      }
    }
  }finally{ await browser.close(); server.close(); }
});

test('four exercises (Boxing S&C Day 6) and five (the senior program\'s sequence) go one line per exercise; a member with fewer sets leaves its cell empty', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const box = (await readDay(browser, origin, 'boxingsc', 'd6')).blocks.find(b => b.members.length === 4);
    assert.ok(box, 'anchor: a four-exercise circuit');
    assertGrid(assert, box, 'boxingsc d6');
    const counts = box.members.map(m => box.chips.filter(c => c.ex === m).length);
    assert.ok(Math.max(...counts) > Math.min(...counts), 'anchor: members with different set counts (' + counts + ')');
    const senior = (await readDay(browser, origin, 'senior', 'd2')).blocks.find(b => b.members.length === 5);
    assert.ok(senior, 'anchor: a five-exercise sequence');
    assertGrid(assert, senior, 'senior d2');
  }finally{ await browser.close(); server.close(); }
});

test('a lone exercise keeps its wrapping row of chips and its plain "Technique & focus"', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const {lone} = await readDay(browser, `http://127.0.0.1:${server.address().port}`, 'hybrid', 'd1');
    assert.ok(lone.length >= 4, 'anchor: Day 1\'s lone exercises (' + lone.length + ')');
    for(const l of lone){
      assert.strictEqual(l.rounds, false);
      assert.strictEqual(l.display, 'flex');
      if(l.summary != null) assert.strictEqual(l.summary.trim(), 'Technique & focus');
    }
  }finally{ await browser.close(); server.close(); }
});

test('a superset with every set removed shows no chip strip (the grid does not override hidden)', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'active-program']: 'hybrid', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(async () => { activeDay = 'd2'; await renderWorkout(); });
    const r = await page.evaluate(() => {
      const b = document.querySelector('#exerciseList .superset-pair:not(.round-group)');
      const strip = b.querySelector(':scope > .set-chips');
      const before = getComputedStyle(strip).display;
      b.querySelectorAll('.sets-block .set-row').forEach(x => x.remove());
      renderSetChips(b);
      return {before, hidden: strip.hidden, display: getComputedStyle(strip).display, height: strip.getBoundingClientRect().height};
    });
    assert.strictEqual(r.before, 'grid', 'anchor: the pair\'s strip is a grid with its sets');
    assert.strictEqual(r.hidden, true);
    assert.strictEqual(r.display, 'none');
    assert.strictEqual(r.height, 0);
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

run();
