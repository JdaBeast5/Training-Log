'use strict';
// v3.891 (UXR-2, owner pick 2026-12-22, relayed): after each set the Undo toast flew about
// 320 px up (bottom animated with the spring; CLS 0.074 at 4x CPU), and a record only showed
// as a small "PR" in a chip. Now it appears in place (opacity and an 8 px rise; bottom out of
// the transition), and a record's toast names it, in bestLabel's words. Chromium, real app.
const { makeRunner } = require('./testHelpers.js');
const fs = require('fs');
const path = require('path');
const http = require('http');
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
async function app({scheme = 'dark', width = 402, view = 'today', motion = 'reduce'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height: 874}, serviceWorkers: 'block', reducedMotion: motion, colorScheme: scheme});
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



const { test, run } = makeRunner('test-undo-toast-place.js');

test('UXR-2 criteria 1 and 2: logging from the cover, the toast\'s first visible frame is within 8 px of its final top, and the tap shifts no layout', async (assert)=>{
  const r = await app({motion: 'no-preference'}, async page => {
    await page.waitForFunction(() => document.body.classList.contains('cover-in-view'), null, {timeout: 5000}).catch(() => {});
    return page.evaluate(async () => {
      let cls = 0; const po = new PerformanceObserver(l => { for(const e of l.getEntries()) if(!e.hadRecentInput) cls += e.value; }); po.observe({type: 'layout-shift', buffered: false});
      const toast = document.getElementById('undoToast'), frames = [];
      let stop = false; const tick = () => { const cs = getComputedStyle(toast); frames.push({op: Number(cs.opacity), top: Math.round(toast.getBoundingClientRect().top)}); if(!stop) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      const logOnce = async () => { const reps = document.querySelector('#upNext .up-next-field[data-field="reps"] input'); if(reps && !reps.value){ reps.value = '5'; reps.dispatchEvent(new Event('input', {bubbles: true})); } document.getElementById('upNextLog').click(); await new Promise(r => setTimeout(r, 700)); };
      // through the warm-ups, so the measured tap is a working set (it starts the rest, which re-lays the cover out)
      for(let k = 0; k < 8 && /warm-up|^$/.test(document.getElementById('undoToastText').textContent); k++){ document.getElementById('undoToast').classList.remove('active'); await logOnce(); }
      document.getElementById('undoToast').classList.remove('active'); await new Promise(r => setTimeout(r, 400));
      frames.length = 0; cls = 0;
      await logOnce(); stop = true; po.disconnect();
      const finalTop = Math.round(toast.getBoundingClientRect().top);
      const firstVisible = frames.find(f => f.op > 0.05);
      return {active: toast.classList.contains('active'), finalTop, firstVisible, cls: Math.round(cls * 1000) / 1000, text: document.getElementById('undoToastText').textContent, resting: !!document.querySelector('#restTimer.active')};
    });
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.active && /^Logged /.test(r.text) && !/warm-up/.test(r.text) && r.resting, 'anchor: a working set, with its rest running: ' + JSON.stringify(r));
  assert.ok(r.firstVisible && Math.abs(r.firstVisible.top - r.finalTop) <= 8, 'criterion 1: first visible frame at its final top ±8: ' + JSON.stringify(r));
  assert.strictEqual(r.cls, 0, 'criterion 2: no layout shift');
});

test('UXR-2 criterion 3: a record set\'s toast names it ("Heaviest yet · …"); a normal set\'s toast is unchanged', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const rows = [...document.querySelectorAll('#exerciseList .set-row')].filter(x => (x.querySelector('.set-row-owner') || {}).textContent === 'Bench Press');
    commitSet(rows[0], {weight: '95', reps: '5', distance: '', rpe: ''}); await new Promise(r => setTimeout(r, 900));
    const normal = document.getElementById('undoToastText').textContent;
    commitSet(rows[1], {weight: '400', reps: '5', distance: '', rpe: ''}); await new Promise(r => setTimeout(r, 900));
    const record = document.getElementById('undoToastText').textContent;
    const span = document.getElementById('undoToastText');
    const cut = span.scrollHeight > span.clientHeight + 1 || span.scrollWidth > span.clientWidth + 1;
    return {normal, record, pr: rows[1].dataset.pr || '', cut};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.match(r.normal, /^Logged Bench Press 95×5$/, 'a normal set reads as before');
  assert.strictEqual(r.pr, '1', 'anchor: the second set is a record');
  assert.match(r.record, /^Heaviest yet · Bench Press 400×5$/, 'the record names itself');
  assert.strictEqual(r.cut, false, 'the record text shows whole (it may wrap), not cut off');
});

test('UXR-2 review: editing the logged row\'s weight while its toast shows names the record with the weight saved; once placed, the toast glides (bottom transitions) again', async (assert)=>{
  const r = await app({motion: 'no-preference'}, page => page.evaluate(async () => {
    const row = [...document.querySelectorAll('#exerciseList .set-row')].filter(x => (x.querySelector('.set-row-owner') || {}).textContent === 'Bench Press')[0];
    commitSet(row, {weight: '95', reps: '5', distance: '', rpe: ''}); await new Promise(r => setTimeout(r, 300));
    const toast = document.getElementById('undoToast');
    window.scrollBy(0, 40); await new Promise(r => setTimeout(r, 900)); // a smooth scroll runs a while
    const afterPageScroll = toast.classList.contains('placed'); // v3.892: a scroll the page makes itself doesn't
    // review: a touch that scrolls nothing (a tap's jitter, a row swipe) doesn't either
    document.dispatchEvent(new Event('touchstart', {bubbles: true})); document.dispatchEvent(new Event('touchmove', {bubbles: true})); document.dispatchEvent(new Event('touchend', {bubbles: true}));
    await new Promise(r => setTimeout(r, 50));
    const afterJitter = toast.classList.contains('placed');
    document.dispatchEvent(new Event('touchstart', {bubbles: true}));
    document.dispatchEvent(new WheelEvent('wheel', {deltaY: 40, bubbles: true})); window.scrollBy(0, -40); await new Promise(r => setTimeout(r, 50)); // the person scrolling does
    const placed = {cls: toast.classList.contains('placed'), prop: getComputedStyle(toast).transitionProperty, afterPageScroll, afterJitter};
    const w = row.querySelector('.ex-weight'); w.value = '430'; w.dispatchEvent(new Event('input', {bubbles: true})); w.dispatchEvent(new Event('change', {bubbles: true}));
    await new Promise(r => setTimeout(r, 1200));
    return {placed, text: document.getElementById('undoToastText').textContent, pr: row.dataset.pr || ''};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.placed.cls && /bottom/.test(r.placed.prop) && r.placed.afterPageScroll === false && r.placed.afterJitter === false, 'a scroll the page makes doesn\'t place it; the person scrolling does, and it glides again: ' + JSON.stringify(r.placed));
  assert.strictEqual(r.pr, '1', 'anchor: the edit made a record');
  assert.match(r.text, /^Heaviest yet · Bench Press 430×5$/, 'the saved weight, not the toast\'s old 95');
});

test('UXR-2 review 2: a record edited back down stops calling itself one; no timer places the toast, a late rest snaps it, and an emptied record row hides it', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const row = [...document.querySelectorAll('#exerciseList .set-row')].filter(x => (x.querySelector('.set-row-owner') || {}).textContent === 'Bench Press')[1];
    commitSet(row, {weight: '400', reps: '5', distance: '', rpe: ''}); await new Promise(r => setTimeout(r, 900));
    const rec = document.getElementById('undoToastText').textContent;
    const w = row.querySelector('.ex-weight'); w.value = '95'; w.dispatchEvent(new Event('input', {bubbles: true})); w.dispatchEvent(new Event('change', {bubbles: true}));
    await new Promise(r => setTimeout(r, 1000));
    const back = {text: document.getElementById('undoToastText').textContent, isRecord: document.getElementById('undoToast').classList.contains('is-record')};
    // v3.892 (follow-up): no timer places it; only a scroll does. A slow save's rest, starting
    // late, re-places it with a snap (bottom isn't transitioning), not a glide.
    const toast = document.getElementById('undoToast');
    if(restTimerEndsAt) document.getElementById('restTimerClose').click(); // no rest running, so starting one moves the toast
    showUndoToast('two', () => {}); await new Promise(r => setTimeout(r, 400));
    const notPlaced = !toast.classList.contains('placed');
    const b0 = Math.round(toast.getBoundingClientRect().bottom);
    startRestTimer(90); const prop = getComputedStyle(toast).transitionProperty; await new Promise(r => setTimeout(r, 30));
    const b1 = Math.round(toast.getBoundingClientRect().bottom);
    // an emptied record row takes its record toast with it
    commitSet(row, {weight: '410', reps: '5', distance: '', rpe: ''}); await new Promise(r => setTimeout(r, 900));
    const wasRecord = toast.classList.contains('is-record');
    for(const f of ['.ex-weight', '.ex-reps']){ const el = row.querySelector(f); el.value = ''; el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); await new Promise(r => setTimeout(r, 900)); } // review: one field at a time
    return {rec, back, notPlaced, snap: !/bottom/.test(prop), moved: b0 !== b1, wasRecord, emptiedHidden: !toast.classList.contains('active')};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.match(r.rec, /^Heaviest yet · Bench Press 400×5$/, 'anchor: it was a record');
  assert.deepStrictEqual(r.back, {text: 'Logged Bench Press 95×5', isRecord: false}, 'edited down, no longer a record');
  assert.strictEqual(r.notPlaced, true, 'no timer places it');
  assert.ok(r.moved && r.snap, 'a late rest re-places it (it moves) with a snap, not a glide: ' + JSON.stringify(r));
  assert.ok(r.wasRecord && r.emptiedHidden, 'an emptied record row hides its toast: ' + JSON.stringify(r));
});

test('UXR-2 review 3: clearing a logged set keeps its "Cleared" toast and its Undo', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const row = [...document.querySelectorAll('#exerciseList .set-row')].filter(x => (x.querySelector('.set-row-owner') || {}).textContent === 'Bench Press')[0];
    commitSet(row, {weight: '95', reps: '5', distance: '', rpe: ''}); await new Promise(r => setTimeout(r, 900));
    commitSet(row, {weight: '', reps: '', distance: '', rpe: ''}, true); await new Promise(r => setTimeout(r, 900)); // as the set sheet's Clear set does
    const toast = document.getElementById('undoToast');
    return {text: document.getElementById('undoToastText').textContent, active: toast.classList.contains('active'), reps: row.querySelector('.ex-reps').value, weight: row.querySelector('.ex-weight').value};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.reps === '' && r.weight === '', 'anchor: the row is empty');
  assert.match(r.text, /^Cleared Bench Press set 1$/, 'anchor: the cleared toast');
  assert.strictEqual(r.active, true, 'it stays up, Undo with it');
});

test('UXR-2 criterion 4: under Reduce Motion the toast\'s transition is instant', async (assert)=>{
  const r = await app({}, page => page.evaluate(() => { const cs = getComputedStyle(document.getElementById('undoToast')); return cs.transitionDuration.split(',').map(x => parseFloat(x)); }));
  assert.ok(r.every(x => x <= 0.01), 'durations: ' + JSON.stringify(r));
});

test('UXR-2: CSSOM: the toast transitions transform and opacity only (not bottom), with an 8 px rise and no spring', async (assert)=>{
  const r = await app({motion: 'no-preference'}, page => page.evaluate(() => { const cs = getComputedStyle(document.getElementById('undoToast')); return {prop: cs.transitionProperty, fn: cs.transitionTimingFunction, tf: cs.transform}; }));
  assert.ok(!/bottom/.test(r.prop), 'no bottom transition: ' + r.prop);
  assert.ok(/matrix\(1, 0, 0, 1, [-\d.]+, 8\)/.test(r.tf), 'an 8 px rise: ' + r.tf);
});

run();
