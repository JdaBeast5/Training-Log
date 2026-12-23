'use strict';
// v3.881 (QA-5b, owner: (a) "Count in yd/m", 2026-12-23, relayed): a row whose
// prescription names yd or m ("Sled Push 4×20yd", "5×20m", "6×400m") has a distance box
// that counted in mi or km and stored metres, so the prescription's 20 couldn't be
// prefilled (20 there was 20 miles). The box now counts in the prescription's unit,
// shows its number as the ghost, and converts to metres on save. Real app in Chromium.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-sled-distance-unit.js');
const ROOT = __dirname, NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function app({scheme = 'dark', width = 402, view = 'today'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), page.__accept ? d.accept() : d.dismiss()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}




async function sledRun(prog, name, typed){
  return app({}, page => page.evaluate(async ([prog, name, typed]) => {
    await enterProgram(prog);
    const dayKey = Object.keys(programs[prog].days).find(k => (programs[prog].days[k].exercises || []).some(e => e.name === name));
    activeDay = dayKey; await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const ex = programs[prog].days[dayKey].exercises.find(e => e.name === name);
    const rows = () => [...document.querySelectorAll('#exerciseList .set-row')].filter(r => (r.querySelector('.set-row-owner') || {}).textContent === name);
    const row = rows()[0], box = row.querySelector('.ex-distance');
    const before = {sets: ex.sets, unit: box.dataset.distUnit, ghost: box.placeholder, aria: box.getAttribute('aria-label')};
    const block = row.closest('.exercise-block'); renderExerciseLogger(block);
    const lg = block.querySelector('.ex-logger:not([hidden]) .up-next-field[data-field="distance"]');
    before.logger = lg ? lg.querySelector('small').textContent : null; before.loggerAria = lg ? lg.querySelector('input').getAttribute('aria-label') : null;
    openSetSheet(row, null); before.sheet = document.getElementById('setSheetDistanceUnit').textContent;
    document.querySelectorAll('.set-sheet-overlay.active, .modal-overlay.active').forEach(o => o.classList.remove('active'));
    const values = {distance: typed, reps: '1', weight: row.querySelector('.ex-weight') ? '90' : '', rpe: ''};
    commitSet(row, values); await new Promise(r => setTimeout(r, 700));
    const stored = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith('trainingLog_usr1:ex:' + prog + ':')) stored.push(localStorage.getItem(k)); }
    const dist = stored.map(v => { try{ const e = JSON.parse(v); const last = e[e.length - 1]; return last && last.sets && last.sets.find(s => s && s.distance != null); }catch(e){ return null; } }).filter(Boolean)[0] || null;
    await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const again = rows()[0].querySelector('.ex-distance').value;
    const chip = document.querySelector(`.set-chip[data-ex-idx="${row.dataset.exIdx}"][data-set-idx="0"]`);
    const hist = await buildExerciseHistoryHtml(Number(row.dataset.exIdx), ex);
    // review: an old entry typed into the mi box (20 mi = 32186.88 m), dated earlier, isn't offered as 35200 yd.
    for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(!k.startsWith('trainingLog_usr1:ex:' + prog + ':')) continue;
      try{ const e = JSON.parse(localStorage.getItem(k)); const last = e[e.length - 1]; if(last && last.sets && last.sets.some(st => st && st.distance != null)){ last.date = '2026-10-01'; last.sets.forEach(st => { if(st && st.distance != null) st.distance = 32186.88; }); localStorage.setItem(k, JSON.stringify(e)); } }catch(err){} }
    await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const oldGhost = rows()[0].querySelector('.ex-distance').placeholder;
    const r0 = rows()[0], exI = r0.dataset.exIdx, holder = r0.parentElement; const byIdx = () => [...holder.querySelectorAll(`.set-row[data-ex-idx="${exI}"]`)];
    const n0 = byIdx().length; const add = holder.querySelector('.add-set-btn') || (r0.closest('.exercise-block') || holder).querySelector('.add-set-btn');
    if(add) add.click(); await new Promise(r => setTimeout(r, 200));
    const added = byIdx().length > n0 ? byIdx()[byIdx().length - 1].querySelector('.ex-distance') : null;
    return {...before, storedM: dist && dist.distance, again, chip: chip ? chip.textContent.trim() : null, mi: distanceUnit,
      hist: hist.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), oldGhost,
      added: added ? {unit: added.dataset.distUnit, ghost: added.placeholder, aria: added.getAttribute('aria-label')} : null};
  }, [prog, name, typed]));
}

test('QA-5b: Athletic\'s "Sled Push 4×20yd" counts in yd: ghost 20, labels yd everywhere, 20 stored as 18.288 m and shown again as 20', async (assert)=>{
  const r = await sledRun('athletic', 'Sled Push', '20');
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.sets, '4×20yd', 'anchor: the prescription');
  assert.strictEqual(r.mi, 'mi', 'anchor: the app is in miles');
  assert.strictEqual(r.unit, 'yd'); assert.strictEqual(r.ghost, '20'); assert.match(r.aria, / in yd$/);
  assert.strictEqual(r.logger, 'yd', 'the inline logger names yd'); assert.match(r.loggerAria || '', / in yd$/);
  assert.strictEqual(r.sheet, 'yd', 'the set sheet names yd');
  assert.ok(Math.abs(r.storedM - 18.288) < 0.001, 'stored metres: ' + r.storedM);
  assert.strictEqual(r.again, '20', 'shown again in yd');
  assert.match(r.hist, /20 total yd/, 'review: Exercise History totals in yd: ' + r.hist.slice(0, 120));
  assert.strictEqual(r.oldGhost, '20', 'review: a 20-mile entry from the old box falls back to the prescription');
  assert.deepStrictEqual(r.added, {unit: 'yd', ghost: '20', aria: 'Set 5 distance in yd'}, 'an added set counts in yd too');
});

test('QA-5b: Hyrox\'s "Sled Push 5×20m" counts in m (20 stored as 20); Running\'s "6×400m" too (400 stored as 400)', async (assert)=>{
  const a = await sledRun('hyrox', 'Sled Push', '20');
  assert.strictEqual(a.unit, 'm'); assert.strictEqual(a.ghost, '20'); assert.strictEqual(a.sheet, 'm');
  assert.ok(Math.abs(a.storedM - 20) < 0.001, 'hyrox stored: ' + a.storedM);
  const b = await sledRun('running', '400m Repeats', '400');
  assert.strictEqual(b.unit, 'm'); assert.strictEqual(b.ghost, '400');
  assert.ok(Math.abs(b.storedM - 400) < 0.001, 'running stored: ' + b.storedM);
  assert.match(b.hist, /400m @ 1/, 'review: the history row reads 400m: ' + b.hist.slice(0, 160));
});

test('QA-5b: the helpers: yd and m only, "reps" or a km/mi prescription leaves the app\'s unit', async (assert)=>{
  const r = await app({}, page => page.evaluate(() => ({
    yd: prescribedDistance('4×20yd'), m: prescribedDistance('6×400m'), km: prescribedDistance('1×5km'), side: prescribedDistance('3×20yd/side'),
    x: prescribedDistance('4x20yd'), words: prescribedDistance('3×20 yards'), metres: prescribedDistance('2×100 metres'), range: prescribedDistance('4×20-30m'), mins: prescribedDistance('3×20min'),
    reps: prescribedDistance('3×10 reps'), rest: prescribedDistance('3×8, 2m rest'), none: prescribedDistance('4×6-8'),
    receipt: receiptItems([{ex: {name: 'Sprint Intervals', sets: '6×40yd'}, log: [{date: '2026-11-03', sets: [{distance: 36.576, reps: 1}]}]}, {ex: {name: 'Easy Run', sets: '1×3mi'}, log: [{date: '2026-11-03', sets: [{distance: 4828.032, reps: 1}]}]}], '2026-11-03'),
    back: toDisplayDistance(toCanonicalMetres('20', 'yd'), 'yd'), miDefault: Math.round(toCanonicalMetres('1')), unchangedMi: toDisplayDistance(1609.344)
  })));
  assert.deepStrictEqual(r.yd, {value: 20, unit: 'yd'}); assert.deepStrictEqual(r.m, {value: 400, unit: 'm'});
  assert.deepStrictEqual(r.x, {value: 20, unit: 'yd'}, 'review: an ASCII x'); assert.deepStrictEqual(r.words, {value: 20, unit: 'yd'}, 'review: yards spelled out');
  assert.deepStrictEqual(r.metres, {value: 100, unit: 'm'}); assert.deepStrictEqual(r.range, {value: 20, unit: 'm'}, 'review: a range, its lower bound'); assert.strictEqual(r.mins, null);
  assert.strictEqual(r.km, null); assert.strictEqual(r.reps, null); assert.strictEqual(r.rest, null); assert.strictEqual(r.none, null);
  assert.strictEqual(r.back, 20);
  assert.deepStrictEqual(r.receipt.map(x => x.value), ['40 yd', '3 mi'], 'review: the Receipt reads the row\'s yd; a mi row stays mi'); assert.strictEqual(r.miDefault, 1609); assert.strictEqual(r.unchangedMi, 1);
});

run();
