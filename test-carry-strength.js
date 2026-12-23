'use strict';
// v3.856 (BL-157; owner 2026-12-22: "Go", and the simple way, no new stored
// field). A loaded carry or hold (Farmer's Carry 4×30yd, Suitcase Carry
// 3×30s/side) keeps its distance or seconds in the reps box, as before, but
// the box now reads its unit ("yd") and the number never feeds a strength
// figure: no estimated 1RM, no e1RM record, no rep volume, no year load. Its
// record is the heaviest load, "Heaviest carry yet" for a carry. Checked on
// the real app in Chromium (the real program tables and exerciseInfo), with a
// seeded Farmer's Carry log on Core Day 4.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-carry-strength.js');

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
// Farmer's Carry on Core Day 4 (slot 0): three sessions, carried 70, 80 and 90 lb over 30 (yd, in the reps box);
// the last two also have a 10 in the box, which a plain Epley would read as a 10-rep set.
const CARRY = JSON.stringify([
  {date: '2026-10-20', sets: [{weight: 70, reps: 30}, {weight: 70, reps: 30}]},
  {date: '2026-10-27', sets: [{weight: 80, reps: 10}, {weight: 80, reps: 30}]},
  {date: '2026-11-02', sets: [{weight: 90, reps: 10}]},
]);
async function withApp(fn, extraSeed = {}){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'}, extraSeed);
    const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(300);
    await fn(page);
    return errors;
  }finally{ await browser.close(); server.close(); }
}

test('which lifts are carries and holds: read from the real tables; rep lifts and bodyweight holds are not (v3.876: loaded sleds are non-rep, not carries)', async (assert)=>{
  await withApp(async page => {
    const r = await page.evaluate(() => {
      const names = ["Farmer's Carry", 'Farmers Carry (Heavy)', 'Suitcase Carry', 'Bottoms-Up Kettlebell Carry', 'Sled Push', 'Sled Pull', 'Bench Press', 'Goblet Squat', 'Plank', 'Kettlebell Swing'];
      return Object.fromEntries(names.map(n => [n, nonRepLoadInfo(n)]));
    });
    assert.deepStrictEqual(r["Farmer's Carry"], {carry: true}, 'prescribed in yards (and seconds)');
    assert.deepStrictEqual(r['Farmers Carry (Heavy)'], {carry: true});
    assert.deepStrictEqual(r['Suitcase Carry'], {carry: true});
    assert.deepStrictEqual(r['Bottoms-Up Kettlebell Carry'], {carry: false}, 'a timed hold: out of the strength maths, not a distance carry');
    // v3.876 (QA-5): a loaded sled is a non-rep load now (no e1RM from 90 lb × 1), but not a carry.
    for(const n of ['Sled Push', 'Sled Pull']) assert.deepStrictEqual(r[n], {carry: false}, n + ': non-rep, not a carry');
    for(const n of ['Bench Press', 'Goblet Squat', 'Plank', 'Kettlebell Swing']) assert.strictEqual(r[n], null, n + ' is not');
    // A lift prescribed by reps anywhere stays a lift (no table does that today, so one row is added in the page).
    const mixed = await page.evaluate(() => {
      const before = nonRepLoad("Farmer's Carry");
      programs.core.days.d4.exercises.push({name: "Farmer's Carry", sets: '3×8'});
      _nonRepLoad = null; // the table is read once; read it again
      const after = nonRepLoad("Farmer's Carry");
      programs.core.days.d4.exercises.pop(); _nonRepLoad = null;
      return {before, after, restored: nonRepLoad("Farmer's Carry")};
    });
    assert.deepStrictEqual(mixed, {before: true, after: false, restored: true}, 'a reps row anywhere makes it a lift again');
  });
});

test('the carry box reads its unit (yd), a sled keeps reps; no e1RM and no rep volume for a carry, a lift unchanged', async (assert)=>{
  await withApp(async page => {
    const r = await page.evaluate(() => ({
      carryLabel: setFieldLabel('4×30yd', false, true, "Farmer's Carry"), sledLabel: setFieldLabel('5×20m', true, true, 'Sled Push'), plain: setFieldLabel('3×8', false, true, 'Bench Press'), custom: setFieldLabel('4×40yd', false, true, 'Sandbag Carry'),
      carryE1: estimated1RM(80, 10, "Farmer's Carry"), benchE1: estimated1RM(80, 10, 'Bench Press'),
      carryVol: volumeOf({sets: [{weight: 70, reps: 30}]}, "Farmer's Carry"), benchVol: volumeOf({sets: [{weight: 70, reps: 3}]}, 'Bench Press'), noName: volumeOf({sets: [{weight: 70, reps: 3}]}),
    }));
    assert.deepStrictEqual([r.carryLabel, r.sledLabel, r.plain, r.custom], ['yd', 'reps', 'reps', 'reps'], 'a custom carry (not on the list, so still counted as reps) keeps reps');
    assert.strictEqual(r.carryE1, null);
    assert.strictEqual(r.benchE1, estimated(80, 10));
    assert.deepStrictEqual([r.carryVol, r.benchVol, r.noName], [0, 210, 210]);
  });
});
function estimated(w, r){ return Math.round(w * (1 + r / 30)); }

test('records: a carry\'s are "Heaviest carry yet" at each heavier load, never an estimated-1RM record; the row reads "yd", an added set too', async (assert)=>{
  const errors = await withApp(async page => {
    const r = await page.evaluate(async () => {
      const ev = (await reconstructAllPRs()).filter(e => e.name === "Farmer's Carry");
      return {types: ev.map(e => e.type), weights: ev.map(e => e.weight), label: bestLabel('carry'), other: bestLabel('weight')};
    });
    assert.deepStrictEqual(r.types, ['carry', 'carry', 'carry'], 'one carry record per heavier load (owner: "Heaviest load"), no strength (e1RM) record, though 80 and 90 were logged with 10 in the box');
    assert.deepStrictEqual(r.weights, [90, 80, 70], 'newest first');
    assert.strictEqual(r.label, 'Heaviest carry yet');
    assert.strictEqual(r.other, 'Heaviest weight yet', 'other lifts unchanged');
    // The row on Core Day 4: the box reads "yd".
    await page.evaluate(async () => { activeDay = 'd4'; await renderWorkout(); });
    await page.waitForTimeout(300);
    const unit = await page.evaluate(() => { const row = [...document.querySelectorAll('#exerciseList .set-row')].find(r => /Farmer/.test((r.querySelector('.set-row-owner') || {}).textContent || '')); openSetSheet(row); return document.getElementById('setSheetRepsUnit').textContent; });
    assert.strictEqual(unit, 'yd', 'the set sheet names yards, not reps');
    const added = await page.evaluate(() => { const row = [...document.querySelectorAll('#exerciseList .set-row')].find(r => /Farmer/.test((r.querySelector('.set-row-owner') || {}).textContent || '')); row.querySelector('.set-row-owner').remove(); openSetSheet(row); return document.getElementById('setSheetRepsUnit').textContent; });
    assert.strictEqual(added, 'yd', 'a set with no owner label (an added set) too');
    const cover = await page.evaluate(() => { const c = document.getElementById('upNext'); return c && !c.hidden ? (document.getElementById('upNextLift').textContent + ' | ' + [...c.querySelectorAll('.up-next-field[data-field="reps"] small, .cover-step[data-field="reps"] .cover-step-label')].map(e => e.textContent).join(',')) : ''; });
    if(/Farmer/.test(cover)) assert.ok(!/Reps/.test(cover.split('|')[1]) || /yd/.test(cover.split('|')[1]), 'the cover names yards too: ' + cover);
  }, {[NS + 'ex:core:d4:0']: CARRY, [NS + 'active-program']: 'core'});
  assert.deepStrictEqual(errors, []);
});

test('weekly volume: a muscle group trained only with carries this week stays on the chart, with its sets and no load', async (assert)=>{
  // Only Farmer's Carry logged, this week (Mon 2 Nov): two sets of 80 lb × 30 yd.
  const weekOnly = JSON.stringify([{date: '2026-11-02', sets: [{weight: 80, reps: 30}, {weight: 80, reps: 30}]}]);
  const seed = {};
  for(const k of Object.keys(FIX)) if(/:ex:/.test(k)) seed[k] = '[]'; // nothing else this week or last
  await withApp(async page => {
    const r = await page.evaluate(async () => {
      const el = document.getElementById('volumeTrend') || document.querySelector('[id*="volumeTrend"]');
      await renderVolumeTrend();
      const box = document.getElementById('volumeTrend') || document.querySelector('[id*="volumeTrend"]');
      return box ? box.textContent.replace(/\s+/g, ' ') : 'none';
    });
    assert.ok(!/Log sets with weight and reps/.test(r), 'not the empty note: ' + r.slice(0, 120));
    assert.match(r, /Core|Abs|Other/, 'the carry\'s muscle group is listed: ' + r.slice(0, 160));
  }, Object.assign(seed, {[NS + 'ex:core:d4:0']: weekOnly, [NS + 'active-program']: 'core'}));
});

test('weekly volume: a group with only bodyweight sets (Plank) stays hidden, as before', async (assert)=>{
  const plankOnly = JSON.stringify([{date: '2026-11-02', sets: [{reps: 45}, {reps: 45}]}]);
  const seed = {};
  for(const k of Object.keys(FIX)) if(/:ex:/.test(k)) seed[k] = '[]';
  await withApp(async page => {
    const r = await page.evaluate(async () => { await renderVolumeTrend(); return document.getElementById('volumeTrend').textContent.replace(/\s+/g, ' '); });
    assert.match(r, /Log sets with weight and reps/, 'the empty note, no 0 lb row: ' + r.slice(0, 120));
  }, Object.assign(seed, {[NS + 'ex:core:d4:2']: plankOnly, [NS + 'active-program']: 'core'}));
});

run();
