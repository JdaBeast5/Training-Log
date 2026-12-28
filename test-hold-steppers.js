'use strict';
// v3.938 (UX-143): localStorage snapshots leave out 'diag:' keys, the device's diagnostics note (viewport seen), which the app writes on its own after launch and on resizes.
// v3.853 (owner 2026-12-21: "allow any of the + or - buttons to be held,
// which should then continuously go in the direction it goes ... just hold it
// once and let go when it gets up or down to the weight necessary").
// wireHoldRepeat, one helper for every workout -/+ (the set sheet's weight,
// reps and drop lines; the cover's rest-screen steppers). Checked in Chromium
// on the real app with Playwright's clock, so each hold's steps are counted
// exactly: a tap is one step, a hold repeats after 400 ms every 100 ms and
// every 50 ms after another 1.5 s, the release adds nothing, keyboard is one
// step, it stops at 0, at the last bell, and when the finger slides off,
// and nothing is stored while stepping.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-hold-steppers.js');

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
async function withApp(program, fn){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'active-program']: program, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York', hasTouch: false});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.install({time: Date.parse('2026-11-03T14:00:00Z')});
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForFunction(() => document.querySelectorAll('#exerciseList .set-row .ex-weight').length > 0, null, {timeout: 10000}); // ENG-17: the day's rows are in
    await page.evaluate(() => document.querySelectorAll('.sub-modal-overlay.active').forEach(o => o.classList.remove('active')));
    await fn(page, errors);
    return errors;
  }finally{ await browser.close(); server.close(); }
}
// The set sheet open on the first weighted set row of a lift, its weight set to w.
async function openSheet(page, liftRe, w){
  return page.evaluate(([re, w]) => {
    const row = [...document.querySelectorAll('#exerciseList .set-row')].find(r => new RegExp(re).test((r.querySelector('.set-row-owner') || {}).textContent || '') && r.querySelector('.ex-weight'));
    openSetSheet(row);
    document.getElementById('setSheetWeight').value = String(w);
    document.getElementById('setSheetReps').value = '8';
    return (row.querySelector('.set-row-owner') || {}).textContent;
  }, [liftRe, w]);
}
const val = (page, id) => page.evaluate(i => document.getElementById(i).value, id);
const btn = (field, dir) => `#setSheet .set-sheet-pm[data-field="${field}"][data-dir="${dir}"]`;
async function hold(page, sel, ms, {leaveAt} = {}){
  await page.locator(sel).hover(); // waits until the button is stable (the sheet slides in)
  const box = await page.locator(sel).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  // ENG-17 (2026-12-28): pause far enough ahead that a loaded machine can't overtake it (50 ms
  // ahead could already be in the past by the time pauseAt ran, which Playwright refuses).
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 2000);
  await page.mouse.down();
  if(leaveAt != null){
    await page.clock.runFor(leaveAt);
    await page.mouse.move(box.x + box.width / 2, box.y - 200); // the finger slides off
    await page.clock.runFor(ms - leaveAt);
  } else await page.clock.runFor(ms);
  await page.mouse.up();
  await page.clock.resume();
}

test('set sheet, a barbell: a tap is one step; a 1 s hold is 7 (after 400 ms, then every 100 ms), and letting go adds none', async (assert)=>{
  const errors = await withApp('strength', async page => {
    const lift = await openSheet(page, 'Bench', 135);
    assert.match(lift, /Bench/, 'anchor: the bench');
    const step = await page.evaluate(() => setSheetWeightStep(setSheetState.row, 135, 1));
    assert.ok(step > 0, 'anchor: a loadable step (' + step + ')');
    await page.click(btn('weight', 1));
    assert.strictEqual(Number(await val(page, 'setSheetWeight')), 135 + step, 'a tap: one step');
    await hold(page, btn('weight', 1), 1000);
    assert.strictEqual(Number(await val(page, 'setSheetWeight')), 135 + 8 * step, 'the hold: 7 more (400, 500 … 1000 ms), the release none');
    await hold(page, btn('reps', -1), 300);
    assert.strictEqual(await val(page, 'setSheetReps'), '7', 'released before 400 ms: just the tap');
  });
  assert.deepStrictEqual(errors, []);
});

test('it speeds up after 1.5 s of repeats, stops at 0, and stops when the finger slides off', async (assert)=>{
  await withApp('strength', async page => {
    await openSheet(page, 'Bench', 135);
    await page.evaluate(() => { document.getElementById('setSheetReps').value = '100'; });
    await hold(page, btn('reps', 1), 2400);
    // 400 … 1900 every 100 ms (16), then every 50 ms to 2400 (10).
    assert.strictEqual(await val(page, 'setSheetReps'), String(100 + 26), 'speeds up after 1.9 s');
    await page.evaluate(() => { document.getElementById('setSheetReps').value = '5'; window.__steps = 0; const real = stepSetSheet; window.stepSetSheet = function(){ window.__steps++; return real.apply(this, arguments); }; });
    await hold(page, btn('reps', -1), 3000);
    assert.strictEqual(await val(page, 'setSheetReps'), '0', 'stops at 0');
    assert.strictEqual(await page.evaluate(() => window.__steps), 6, 'and the repeat ends there: 5 steps down and the one that found 0, not one every 50 ms for 3 s');
    await page.evaluate(() => { document.getElementById('setSheetReps').value = '50'; });
    await hold(page, btn('reps', 1), 2000, {leaveAt: 650});
    assert.strictEqual(await val(page, 'setSheetReps'), String(50 + 3), 'slid off at 650 ms: 400, 500, 600 only');
  });
});

test('keyboard and VoiceOver activation stay one step; no long-press menu; the drop line holds too', async (assert)=>{
  await withApp('strength', async page => {
    await openSheet(page, 'Bench', 135);
    const step = await page.evaluate(() => setSheetWeightStep(setSheetState.row, 135, 1));
    await page.focus(btn('weight', 1));
    await page.keyboard.press('Enter');
    assert.strictEqual(Number(await val(page, 'setSheetWeight')), 135 + step, 'Enter: one step');
    const blocked = await page.evaluate(sel => { const e = new MouseEvent('contextmenu', {bubbles: true, cancelable: true}); document.querySelector(sel).dispatchEvent(e); return e.defaultPrevented; }, btn('weight', 1));
    assert.strictEqual(blocked, true, 'the long-press menu is held back');
    const css = await page.evaluate(sel => { const cs = getComputedStyle(document.querySelector(sel)); return [cs.userSelect || cs.webkitUserSelect, cs.touchAction]; }, btn('weight', 1));
    assert.deepStrictEqual(css, ['none', 'manipulation'], 'no text selection, no double-tap zoom');
    const drop = await page.evaluate(() => { document.getElementById('setSheetDropBtn').click(); const l = document.querySelector('#setSheet .set-sheet-drop'); l.querySelector('.set-sheet-drop-weight').value = '100'; return !!l; });
    assert.ok(drop, 'anchor: a drop line');
    await hold(page, '#setSheet .set-sheet-drop .set-sheet-drop-pm[data-dir="-1"]', 600);
    const dropStep = await page.evaluate(() => setSheetWeightStep(setSheetState.row, 100, -1));
    assert.strictEqual(Number(await page.evaluate(() => document.querySelector('#setSheet .set-sheet-drop-weight').value)), 100 - 3 * dropStep, 'the drop line: 400, 500, 600');
  });
});

test('a kettlebell climbs bell by bell and stops at the last one', async (assert)=>{
  await withApp('hybrid', async page => {
    const lift = await page.evaluate(() => {
      const row = [...document.querySelectorAll('#exerciseList .set-row')].find(r => r.querySelector('.ex-weight') && isKettlebellExercise(((r.querySelector('.set-row-owner') || {}).textContent || '').trim()));
      openSetSheet(row);
      document.getElementById('setSheetWeight').value = '62';
      return (row.querySelector('.set-row-owner') || {}).textContent;
    });
    assert.ok(lift, 'anchor: a kettlebell lift on Hybrid (' + lift + ')');
    const seen = [];
    await page.exposeFunction('__see', v => seen.push(v));
    await page.evaluate(() => { const i = document.getElementById('setSheetWeight'); new MutationObserver(()=>{}).observe(i, {attributes: true}); const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); Object.defineProperty(i, 'value', {configurable: true, get(){ return d.get.call(this); }, set(v){ d.set.call(this, v); window.__see(String(v)); }}); });
    await hold(page, btn('weight', 1), 3000);
    const sizes = await page.evaluate(() => KETTLEBELL_SIZES[weightUnit]);
    assert.ok(seen.length >= 2, 'anchor: it climbed (' + seen + ')');
    seen.forEach(v => assert.ok(sizes.includes(Number(v)), v + ' is a bell'));
    assert.strictEqual(Number(await val(page, 'setSheetWeight')), sizes[sizes.length - 1], 'it stops at the last bell');
  });
});

test('with owned bells, a hold stops at your heaviest one (a tap still steps past it)', async (assert)=>{
  await withApp('hybrid', async page => {
    const r = await page.evaluate(() => {
      equipmentProfile = Object.assign({}, equipmentProfile || {}, {[weightUnit]: Object.assign({}, (equipmentProfile || {})[weightUnit] || {}, {bells: weightUnit === 'kg' ? [12, 16] : [25, 35]})});
      const row = [...document.querySelectorAll('#exerciseList .set-row')].find(r => r.querySelector('.ex-weight') && isKettlebellExercise(((r.querySelector('.set-row-owner') || {}).textContent || '').trim()));
      openSetSheet(row);
      const bells = getEquipment().bells;
      document.getElementById('setSheetWeight').value = String(bells[0]);
      return bells;
    });
    assert.strictEqual(r.length, 2, 'anchor: two owned bells');
    await hold(page, btn('weight', 1), 3000);
    assert.strictEqual(Number(await val(page, 'setSheetWeight')), r[1], 'held: up to the heaviest owned bell and no further');
    await page.click(btn('weight', 1));
    assert.ok(Number(await val(page, 'setSheetWeight')) > r[1], 'a tap still steps past it');
  });
});

test('the cover\'s rest-screen steppers hold too, and nothing is stored while stepping', async (assert)=>{
  await withApp('strength', async page => {
    await page.evaluate(() => startRestTimer(120));
    await page.waitForSelector('#coverRest .cover-step[data-field="reps"] button[data-step="1"]', {state: 'visible', timeout: 10000}); // ENG-17: the rest steppers are up
    const before = await page.evaluate(() => [document.getElementById('upNextReps').value, JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.startsWith('diag:')).sort())]);
    assert.ok(before[0] !== '', 'anchor: the cover has reps (' + before[0] + ')');
    await hold(page, '#coverRest .cover-step[data-field="reps"] button[data-step="1"]', 1000);
    const after = await page.evaluate(() => [document.getElementById('upNextReps').value, JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.startsWith('diag:')).sort())]);
    assert.strictEqual(Number(after[0]), Number(before[0]) + 7, 'the hold: 7 steps');
    assert.strictEqual(after[1], before[1], 'nothing stored while stepping');
  });
});

run();
