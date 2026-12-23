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
    const liveEl = document.querySelector(`#exerciseList .session-summary[data-ex-idx="${row.dataset.exIdx}"]`); // refreshSessionSummary, before any re-render
    const summaryLive = liveEl ? liveEl.textContent.replace(/\s+/g, ' ').trim() : null;
    const stored = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith('trainingLog_usr1:ex:' + prog + ':')) stored.push(localStorage.getItem(k)); }
    const dist = stored.map(v => { try{ const e = JSON.parse(v); const last = e[e.length - 1]; return last && last.sets && last.sets.find(s => s && s.distance != null); }catch(e){ return null; } }).filter(Boolean)[0] || null;
    await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const again = rows()[0].querySelector('.ex-distance').value;
    const sumEl = document.querySelector(`#exerciseList .session-summary[data-ex-idx="${row.dataset.exIdx}"]`);
    const summary = sumEl ? sumEl.textContent.replace(/\s+/g, ' ').trim() : null;
    const chip = document.querySelector(`.set-chip[data-ex-idx="${row.dataset.exIdx}"][data-set-idx="0"]`);
    const hist = await buildExerciseHistoryHtml(Number(row.dataset.exIdx), ex);
    // review: an old entry typed into the mi box (25 meant as yd, stored as 25 mi = 40233.6 m), dated earlier, isn't offered as 44000 yd.
    for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(!k.startsWith('trainingLog_usr1:ex:' + prog + ':')) continue;
      try{ const e = JSON.parse(localStorage.getItem(k)); const last = e[e.length - 1]; if(last && last.sets && last.sets.some(st => st && st.distance != null)){ last.date = '2026-10-01'; last.sets.forEach(st => { if(st && st.distance != null) st.distance = 40233.6; }); localStorage.setItem(k, JSON.stringify(e)); } }catch(err){} }
    await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const oldGhost = rows()[0].querySelector('.ex-distance').placeholder;
    const oldHist = (await buildExerciseHistoryHtml(Number(rows()[0].dataset.exIdx), ex)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); // v3.885
    // v3.885 (review): that date's own summary reads it as typed too.
    const today0 = selectedLogDate; selectedLogDate = '2026-10-01'; await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const oldSumEl = document.querySelector(`#exerciseList .session-summary[data-ex-idx="${rows()[0].dataset.exIdx}"]`); const oldSummary = oldSumEl ? oldSumEl.textContent.replace(/\s+/g, ' ').trim() : null;
    { const rr = rows()[0]; if(oldSumEl) oldSumEl.textContent = ''; await refreshSessionSummary(rr.closest('.exercise-block'), Number(rr.dataset.exIdx), ex); }
    const liveOldEl = document.querySelector(`#exerciseList .session-summary[data-ex-idx="${rows()[0].dataset.exIdx}"]`); const oldSummaryLive = liveOldEl ? liveOldEl.textContent.replace(/\s+/g, ' ').trim() : null;
    selectedLogDate = today0; await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    // v3.883 (review): Same as Last doesn't copy that old distance either.
    const same = document.querySelector(`#exerciseList .set-actions[data-ex-idx="${rows()[0].dataset.exIdx}"] .same-as-last-btn`);
    let sameDist = 'no button';
    if(same){ same.click(); await new Promise(r => setTimeout(r, 700));
      const st = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith('trainingLog_usr1:ex:' + prog + ':')) st.push(localStorage.getItem(k)); }
      sameDist = st.map(v => { try{ const e = JSON.parse(v); const t = e.find(x => x.date !== '2026-10-01'); return t ? t.sets.map(z => z && z.distance) : null; }catch(err){ return null; } }).filter(Boolean)[0] || null;
      await renderWorkout(); await new Promise(r => setTimeout(r, 300)); }
    const r0 = rows()[0], exI = r0.dataset.exIdx, holder = r0.parentElement; const byIdx = () => [...holder.querySelectorAll(`.set-row[data-ex-idx="${exI}"]`)];
    const n0 = byIdx().length; const add = holder.querySelector('.add-set-btn') || (r0.closest('.exercise-block') || holder).querySelector('.add-set-btn');
    if(add) add.click(); await new Promise(r => setTimeout(r, 200));
    const added = byIdx().length > n0 ? byIdx()[byIdx().length - 1].querySelector('.ex-distance') : null;
    return {...before, storedM: dist && dist.distance, again, chip: chip ? chip.textContent.trim() : null, mi: distanceUnit,
      summary, summaryLive, sameDist, oldHist, oldSummary, oldSummaryLive,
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
  assert.strictEqual(r.oldGhost, '25', 'v3.885: a 25-mile entry from the old box shows as the 25 typed');
  assert.match(r.oldHist, /25 total yd/, 'v3.885 (Fix on display): History reads the old entry as 25 yd: ' + r.oldHist.slice(0, 120));
  assert.ok(!/44000|44,000/.test(r.oldHist), 'never 44,000');
  assert.match(r.oldSummary || '', /Distance: 25 yd/, 'v3.885 review: that date\'s summary too: ' + r.oldSummary);
  assert.match(r.oldSummaryLive || '', /Distance: 25 yd/, 'and as refreshSessionSummary rebuilds it: ' + r.oldSummaryLive);
  assert.match(r.summary || '', /Distance: 20 yd/, 'v3.883: the row\'s own summary in yd: ' + r.summary);
  assert.match(r.summaryLive || '', /Distance: 20 yd/, 'v3.883: and as it updates on save: ' + r.summaryLive);
  assert.ok(Array.isArray(r.sameDist) && r.sameDist.length && r.sameDist.every(d => Math.abs(d - 22.86) < 0.001), 'v3.885: Same as Last copies the ghost\'s 25 yd, not the 25-mile distance: ' + JSON.stringify(r.sameDist));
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

test('v3.883 review: Same as Last copies a borrowed entry from another program as it is (the 10× rule is for this slot\'s own history): 30 m and 500 m', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const rowsOf = name => [...document.querySelectorAll('#exerciseList .set-row')].filter(r => (r.querySelector('.set-row-owner') || {}).textContent === name);
    const dayOf = (prog, name) => Object.keys(programs[prog].days).find(k => (programs[prog].days[k].exercises || []).some(e => e.name === name));
    await enterProgram('hyrox'); activeDay = dayOf('hyrox', 'Sled Push'); await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    commitSet(rowsOf('Sled Push')[0], {distance: '30', reps: '1', weight: '90', rpe: ''}); await new Promise(r => setTimeout(r, 500));
    commitSet(rowsOf('Sled Push')[1], {distance: '500', reps: '1', weight: '90', rpe: ''}); await new Promise(r => setTimeout(r, 700));
    // dated last week, so it's "last time" from Athletic; plus a third set typed into the old mi box (20 → 32,186.88 m)
    for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(!k.startsWith('trainingLog_usr1:ex:hyrox:')) continue; try{ const e = JSON.parse(localStorage.getItem(k)); e.forEach(x => { x.date = '2026-10-27'; if(x.sets && x.sets.length >= 2) x.sets[2] = {weight: 90, reps: 1, distance: 32186.88}; }); localStorage.setItem(k, JSON.stringify(e)); }catch(err){} }
    await enterProgram('athletic'); activeDay = dayOf('athletic', 'Sled Push'); await renderWorkout(); await new Promise(r => setTimeout(r, 400));
    const row = rowsOf('Sled Push')[0];
    const btn = document.querySelector(`#exerciseList .set-actions[data-ex-idx="${row.dataset.exIdx}"] .same-as-last-btn`);
    if(!btn) return {btn: false};
    const ghosts = rowsOf('Sled Push').slice(0, 2).map(x => x.querySelector('.ex-distance').placeholder);
    btn.click(); await new Promise(r => setTimeout(r, 800));
    const st = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith('trainingLog_usr1:ex:athletic:')) st.push(localStorage.getItem(k)); }
    const sets = st.map(v => { try{ const e = JSON.parse(v); return e[e.length - 1] && e[e.length - 1].sets; }catch(err){ return null; } }).filter(Boolean)[0] || null;
    return {btn: true, label: btn.textContent.trim(), dist: sets && sets.map(x => x && x.distance), ghosts};
  }));
  assert.ok(r.btn, 'anchor: Athletic\'s Sled Push offers Same as Last from Hyrox: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.dist[0] - 30) < 0.001, 'the borrowed 30 m is copied: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.dist[1] - 500) < 0.001, 'the borrowed 500 m is copied as it is: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.dist[2] - 18.288) < 0.001, 'v3.885 review: a borrowed old mi-box 20 is copied as the 20 typed (yd here), not 32 km: ' + JSON.stringify(r));
});

test('v3.883 review: an unweighted borrowed entry (Hyrox\'s 400m Repeats → Running\'s) is shown in the hint and copied by Same as Last as it is, even over 10×', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const rowsOf = name => [...document.querySelectorAll('#exerciseList .set-row')].filter(r => (r.querySelector('.set-row-owner') || {}).textContent === name);
    const dayOf = (prog, name) => Object.keys(programs[prog].days).find(k => (programs[prog].days[k].exercises || []).some(e => e.name === name));
    await enterProgram('hyrox'); activeDay = dayOf('hyrox', '400m Repeats'); await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    commitSet(rowsOf('400m Repeats')[0], {distance: '5000', reps: '1', weight: '', rpe: ''}); await new Promise(r => setTimeout(r, 700));
    for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(!k.startsWith('trainingLog_usr1:ex:hyrox:')) continue; try{ const e = JSON.parse(localStorage.getItem(k)); e.forEach(x => { x.date = '2026-10-27'; }); localStorage.setItem(k, JSON.stringify(e)); }catch(err){} }
    await enterProgram('running'); activeDay = dayOf('running', '400m Repeats'); await renderWorkout(); await new Promise(r => setTimeout(r, 400));
    const row = rowsOf('400m Repeats')[0];
    const ghost = row.querySelector('.ex-distance').placeholder;
    const btn = document.querySelector(`#exerciseList .set-actions[data-ex-idx="${row.dataset.exIdx}"] .same-as-last-btn`);
    if(!btn) return {ghost, btn: false};
    btn.click(); await new Promise(r => setTimeout(r, 800));
    const st = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k.startsWith('trainingLog_usr1:ex:running:')) st.push(localStorage.getItem(k)); }
    const sets = st.map(v => { try{ const e = JSON.parse(v); return e[e.length - 1] && e[e.length - 1].sets; }catch(err){ return null; } }).filter(Boolean)[0] || null;
    return {ghost, btn: true, dist: sets && sets[0] && sets[0].distance};
  }));
  assert.ok(r.btn, 'anchor: Same as Last offered from Hyrox: ' + JSON.stringify(r));
  assert.strictEqual(r.ghost, '5000', 'the hint shows the borrowed 5000 m');
  assert.ok(Math.abs(r.dist - 5000) < 0.001, 'and Same as Last copies it: ' + JSON.stringify(r));
});

test('v3.886 (QA-5c, owner: Show in yd/m): History\'s day card and the print report show a 40 yd sprint as "40yd" (miles) or "37m" (km), not "0.02mi"; long distances read as before', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const dayOf = (prog, name) => Object.keys(programs[prog].days).find(k => (programs[prog].days[k].exercises || []).some(e => e.name === name));
    await enterProgram('athletic'); activeDay = dayOf('athletic', 'Sprint Intervals'); await renderWorkout(); await new Promise(r => setTimeout(r, 300));
    const row = [...document.querySelectorAll('#exerciseList .set-row')].find(x => (x.querySelector('.set-row-owner') || {}).textContent === 'Sprint Intervals');
    commitSet(row, {distance: '40', reps: '1', weight: '', rpe: ''}); await new Promise(r => setTimeout(r, 700));
    const txt = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    await renderHistory(); // fills the day map the card reads
    const card = txt(await buildHistoryDayCardHtml(selectedLogDate)), report = txt(await buildPrintReport(7));
    const unit0 = distanceUnit; distanceUnit = 'km';
    const cardKm = txt(await buildHistoryDayCardHtml(selectedLogDate));
    const fmtKm = [fmtHistoryDistance(36.576), fmtHistoryDistance(5000), fmtHistoryDistance(90)];
    distanceUnit = unit0;
    return {card, report, cardKm, fmtMi: [fmtHistoryDistance(36.576), fmtHistoryDistance(4828.032), fmtHistoryDistance(150), fmtHistoryDistance(161)], fmtKm};
  }));
  assert.match(r.card, /40yd @ 1/, 'day card: ' + r.card.slice(0, 200));
  assert.ok(!/0\.02mi/.test(r.card + r.report), 'never 0.02mi');
  assert.match(r.report, /40yd @ 1/, 'print report');
  assert.match(r.cardKm, /37m @ 1/, 'km mode: ' + r.cardKm.slice(0, 200));
  assert.deepStrictEqual(r.fmtMi, ['40yd', '3mi', '164yd', '0.1mi'], 'miles: under 0.1 mi in yd, from 0.1 mi as before');
  assert.deepStrictEqual(r.fmtKm, ['37m', '5km', '90m'], 'km: under 0.1 km in m');
});

test('QA-5b: the helpers: yd and m only, "reps" or a km/mi prescription leaves the app\'s unit', async (assert)=>{
  const r = await app({}, page => page.evaluate(() => ({
    yd: prescribedDistance('4×20yd'), m: prescribedDistance('6×400m'), km: prescribedDistance('1×5km'), side: prescribedDistance('3×20yd/side'),
    row: prescribedDistance('Row 2000m'), runMin: prescribedDistance('Easy run 20m'), cool: prescribedDistance('20 min, 500m cooldown'), easy: prescribedDistance('30 min easy'),
    restX: prescribedDistance('6×400m rest 90s'), rest1: prescribedDistance('4×200m rest 1 min'),
    pace5k: prescribedDistance('6×400m @ 5k pace'), mile: prescribedDistance('4×400m (1 mile)'), tenKx: prescribedDistance('1×10,000m'), ladder: prescribedDistance('1×100,200,400m'), dec: prescribedDistance('4×12,5m'),
    strides: prescribedDistance('1×3mi + 4 strides 100m'), kmWalk: prescribedDistance('1×5km then 200m walk'), recov: prescribedDistance('6×1 min, 2m recovery'), cooldownMi: prescribedDistance('Run 3 mi, 400m cooldown'),
    x: prescribedDistance('4x20yd'), words: prescribedDistance('3×20 yards'), metres: prescribedDistance('2×100 metres'), range: prescribedDistance('4×20-30m'), mins: prescribedDistance('3×20min'),
    reps: prescribedDistance('3×10 reps'), rest: prescribedDistance('3×8, 2m rest'), none: prescribedDistance('4×6-8'),
    oldReceipt: receiptItems([{ex: {name: 'Sprint Intervals', sets: '6×40yd'}, log: [{date: '2026-11-03', sets: [{distance: 64373.76, reps: 1}]}]}], '2026-11-03'),
    receipt: receiptItems([{ex: {name: 'Sprint Intervals', sets: '6×40yd'}, log: [{date: '2026-11-03', sets: [{distance: 36.576, reps: 1}]}]}, {ex: {name: 'Easy Run', sets: '1×3mi'}, log: [{date: '2026-11-03', sets: [{distance: 4828.032, reps: 1}]}]}], '2026-11-03'),
    shown: [shownMetres(32186.88, {value: 20, unit: 'yd'}, '2026-12-01'), shownMetres(32186.88, {value: 20, unit: 'm'}, '2026-12-23'), shownMetres(2000, {value: 2000, unit: 'm'}, '2026-12-01'), shownMetres(5000, {value: 400, unit: 'm'}, '2026-12-01'), shownMetres(18.288, {value: 20, unit: 'yd'}, '2026-12-01'), shownMetres(32186.88, null, '2026-12-01'), shownMetres(1500, {value: 50, unit: 'm'}, '2026-12-01')],
    shownDated: [shownMetres(32186.88, {value: 20, unit: 'yd'}, '2026-12-24'), shownMetres(32186.88, {value: 20, unit: 'yd'}), shownMetres(2000, {value: 10, unit: 'm'}, '2027-01-05')],
    back: toDisplayDistance(toCanonicalMetres('20', 'yd'), 'yd'), miDefault: Math.round(toCanonicalMetres('1')), unchangedMi: toDisplayDistance(1609.344)
  })));
  assert.deepStrictEqual(r.yd, {value: 20, unit: 'yd'}); assert.deepStrictEqual(r.m, {value: 400, unit: 'm'});
  assert.deepStrictEqual(r.x, {value: 20, unit: 'yd'}, 'review: an ASCII x');
  assert.deepStrictEqual([r.row, r.runMin, r.easy], [null, null, null], 'v3.883 review 4: no × keeps the app\'s unit ("Easy run 20m" can be minutes)');
  assert.deepStrictEqual([r.cool, r.strides, r.kmWalk, r.recov, r.cooldownMi], [null, null, null, null, null], 'v3.883 review: a side figure on a timed or mi/km plan leaves the app\'s unit');
  assert.deepStrictEqual([r.restX, r.rest1], [{value: 400, unit: 'm'}, {value: 200, unit: 'm'}], 'v3.883 review 3: "rest" after a × distance doesn\'t hide it');
  assert.deepStrictEqual([r.pace5k, r.mile], [{value: 400, unit: 'm'}, {value: 400, unit: 'm'}], 'v3.883 review 2: a × distance in m stays m whatever else the plan names');
  assert.deepStrictEqual([r.tenKx, r.dec, r.ladder], [{value: 10000, unit: 'm'}, {value: 12.5, unit: 'm'}, null], 'v3.883 review 2: 10,000 is ten thousand; 12,5 a decimal; a 100,200,400 ladder isn\'t one number'); assert.deepStrictEqual(r.words, {value: 20, unit: 'yd'}, 'review: yards spelled out');
  assert.deepStrictEqual(r.metres, {value: 100, unit: 'm'}); assert.deepStrictEqual(r.range, {value: 20, unit: 'm'}, 'review: a range, its lower bound'); assert.strictEqual(r.mins, null);
  assert.strictEqual(r.km, null); assert.strictEqual(r.reps, null); assert.strictEqual(r.rest, null); assert.strictEqual(r.none, null);
  assert.strictEqual(r.back, 20);
  assert.deepStrictEqual(r.shown.map(x => Math.round(x * 1000) / 1000), [18.288, 20, 2000, 5000, 18.288, 32186.88, 1500], 'v3.885 (owner: Fix on display): 20 typed as miles reads 20 yd or 20 m; a real 2,000 m, a borrowed 5,000 m, a 1,500 m swim (under a mile) and a mi row are left alone');
  assert.deepStrictEqual(r.shownDated, [32186.88, 32186.88, 2000], 'v3.885 review: only entries dated up to 2026-12-23 (the old box) are re-read; no date, none; a 2,000 m logged later on a 10 m row stays 2,000');
  assert.deepStrictEqual(r.receipt.map(x => x.value), ['40 yd', '3 mi'], 'review: the Receipt reads the row\'s yd; a mi row stays mi');
  assert.deepStrictEqual(r.oldReceipt.map(x => x.value), ['40 yd'], 'v3.885: an old 40-mile sprint reads 40 yd on the Receipt'); assert.strictEqual(r.miDefault, 1609); assert.strictEqual(r.unchangedMi, 1);
});

run();
