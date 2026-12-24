'use strict';
// v3.895 (UXR-4, owner pick 2026-12-22, relayed): the cover had no swap; changing its lift
// took a scroll of about 880 px to the list's glyph. The cover's lift name is now a button,
// the swap glyph after it, that hands the tap to that row's own .ex-swap-btn: the same
// sheet (subModalOverlay) and the same per-slot write. A lift with no options stays text.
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




const { test, run } = makeRunner('test-cover-swap.js');
// Opens the sheet from the cover (or the list's glyph), picks the first other option, and reports what changed.
const swapVia = (page, via) => page.evaluate(async (via) => {
  const coverBtn = document.querySelector('#upNextLift .cover-lift-swap');
  const before = document.getElementById('upNextLift').textContent;
  const listBtn = document.querySelector('#exerciseList .is-now .ex-swap-btn');
  (via === 'cover' ? coverBtn : listBtn).click();
  await new Promise(r => setTimeout(r, 400));
  const overlay = document.getElementById('subModalOverlay');
  const open = overlay.classList.contains('active'), title = document.getElementById('subModalTitle').textContent;
  const pick = [...document.querySelectorAll('#subModalOptions .sub-option')].find(o => !o.classList.contains('selected'));
  const picked = pick && pick.dataset.name;
  if(pick) pick.click();
  await new Promise(r => setTimeout(r, 600));
  return {hasButton: !!coverBtn, glyph: !!(coverBtn && coverBtn.querySelector('.cover-lift-glyph svg')), before, open, title, picked,
    after: document.getElementById('upNextLift').textContent, nowRow: ((document.querySelector('#exerciseList .is-now .ex-name') || {}).textContent || '').trim(),
    closed: !overlay.classList.contains('active')};
}, via);
test('UXR-4 criterion 1: a tap on the cover\'s lift name opens the swap sheet for that lift, and choosing an option swaps the row as the list glyph does', async (assert)=>{
  const cover = await app({}, page => swapVia(page, 'cover'));
  const list = await app({}, page => swapVia(page, 'list'));
  console.log('    ' + JSON.stringify({cover, list}));
  assert.ok(cover.hasButton && cover.glyph, 'anchor: the cover\'s lift has options, so its name is a button with the glyph');
  assert.ok(cover.open && cover.title === 'Swap ' + cover.before, 'the sheet opens for the cover\'s lift: ' + cover.title);
  assert.ok(cover.picked && cover.after === cover.picked && cover.closed, 'choosing an option swaps the cover\'s lift and closes the sheet');
  assert.ok(cover.nowRow.startsWith(cover.picked), 'the list row is swapped too: ' + cover.nowRow);
  assert.deepStrictEqual({title: cover.title, picked: cover.picked, after: cover.after, nowRow: cover.nowRow},
    {title: list.title, picked: list.picked, after: list.after, nowRow: list.nowRow}, 'the same as the list glyph');
});
test('UXR-4 criterion 3: a lift with no options shows no glyph and no button', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const listBtn = document.querySelector('#exerciseList .is-now .ex-swap-btn');
    listBtn.remove(); renderUpNext(); // as a lift with no options renders: no list glyph
    const lift = document.getElementById('upNextLift');
    return {text: lift.textContent, buttons: lift.querySelectorAll('button').length, glyphs: lift.querySelectorAll('svg').length, role: lift.querySelector('[role]') ? 1 : 0};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.text.length > 0, 'anchor: the name shows');
  assert.deepStrictEqual({buttons: r.buttons, glyphs: r.glyphs, role: r.role}, {buttons: 0, glyphs: 0, role: 0}, 'plain text: no glyph, no button role');
});
test('UXR-4: the name button is a 44 px target and doesn\'t move the cover\'s layout', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    const lift = document.getElementById('upNextLift'), btn = lift.querySelector('.cover-lift-swap');
    const log = document.getElementById('upNextLog'), y0 = log.getBoundingClientRect().top, br = btn.getBoundingClientRect(), h = br.height;
    // review: what a tap there hits, not only the box (a clipping parent would cut it)
    const x = br.left + Math.min(20, br.width / 2), edges = [br.top + 2, br.bottom - 2].map(y => { const el = document.elementFromPoint(x, y); return !!el && !!el.closest('.cover-lift-swap'); });
    const listBtn = document.querySelector('#exerciseList .is-now .ex-swap-btn'); listBtn.remove(); renderUpNext();
    return {h: Math.round(h), edges, moved: Math.round(log.getBoundingClientRect().top - y0)};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.h >= 44, 'a 44 px box: ' + r.h);
  assert.deepStrictEqual(r.edges, [true, true], 'a tap 2 px inside its top and bottom edges lands on it');
  assert.strictEqual(r.moved, 0, 'the button and the plain name lay out the same');
});
test('UXR-4 review: in a superset, the cover only ever swaps its own lift; without its member row, no button', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    // a block standing in for a superset whose member for the cover's lift can't be found
    const nowEl = document.querySelector('#exerciseList .is-now'), block = nowEl.closest('.exercise-block');
    const other = document.createElement('div'); other.className = 'superset-member'; other.dataset.exIdx = '999';
    const decoy = document.createElement('button'); decoy.type = 'button'; decoy.className = 'ex-swap-btn'; other.append(decoy); block.prepend(other);
    window.__decoy = 0; decoy.addEventListener('click', () => { window.__decoy++; });
    renderUpNext();
    const btn = document.querySelector('#upNextLift .cover-lift-swap'); if(btn) btn.click();
    return {button: !!btn, decoy: window.__decoy, memberLookupMissed: !block.querySelector(`.superset-member[data-ex-idx="${(document.querySelector('#exerciseList .set-row') || {dataset: {}}).dataset.exIdx}"]`)};
  }));
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.memberLookupMissed, 'anchor: the cover lift has no member row in that block');
  assert.deepStrictEqual({button: r.button, decoy: r.decoy}, {button: false, decoy: 0}, 'no button, and another member\'s swap never opens');
});
for(const [W, H, at] of [[402, 874, 'bottom'], [375, 667, 'bottom'], [375, 560, 'bottom']])
test(`UXR-4 review: the Undo pill never covers the name button (${W}x${H}, cover's ${at} in view, with and without a rest)`, async (assert)=>{
  const r = await app({width: W}, async page => {
    await page.setViewportSize({width: W, height: H}); await page.waitForTimeout(300);
    // scrolled to the cover's foot, its tightest (the cover heads Today, so its name never nears the tab bar;
    // this pins the invariant: the pill steps over every cover button, the name's included)
    await page.evaluate((at) => { const c = document.getElementById('upNext'), r = c.getBoundingClientRect();
      window.scrollTo(0, at === 'top' ? Math.max(0, r.top + scrollY - innerHeight + Math.max(260, r.height * 0.3)) : Math.max(0, r.bottom + scrollY - innerHeight + 90)); }, at);
    await page.waitForTimeout(300);
    return page.evaluate(async () => {
      const out = [];
      for(const rest of [false, true]){
        if(rest){ if(!restTimerEndsAt) startRestTimer(90); } else if(restTimerEndsAt) document.getElementById('restTimerClose').click();
        await new Promise(r => setTimeout(r, 200));
        showUndoToast('Logged Bench Press 185×5', () => {}); await new Promise(r => setTimeout(r, 400));
        const t = document.getElementById('undoToast').getBoundingClientRect(), btn = document.querySelector('#upNextLift .cover-lift-swap');
        const b = btn.getBoundingClientRect();
        out.push({rest, inView: document.body.classList.contains('cover-in-view'), overlap: t.top < b.bottom && t.bottom > b.top && t.left < b.right && t.right > b.left, t: [Math.round(t.top), Math.round(t.bottom)], b: [Math.round(b.top), Math.round(b.bottom)]});
      }
      return out;
    });
  });
  console.log('    ' + JSON.stringify(r));
  for(const x of r) assert.strictEqual(x.overlap, false, 'the pill clears the name button: ' + JSON.stringify(x));
});
test('UXR-4b review: when no slot above the name fits, the pill rests over the name, never back over Log set', async (assert)=>{
  const r = await app({}, async page => {
    await page.evaluate(() => { const c = document.getElementById('upNext'); window.scrollTo(0, Math.max(0, c.getBoundingClientRect().bottom + scrollY - innerHeight + 90)); });
    await page.waitForTimeout(300);
    return page.evaluate(async () => {
      showUndoToast('Logged Bench Press 185×5', () => {}); await new Promise(r => setTimeout(r, 400));
      const v0 = document.body.style.getPropertyValue('--undo-clear'), t0 = document.getElementById('undoToast').getBoundingClientRect();
      // A stand-in for a crowded cover: the name's box reaches from the top of the screen into the pill's slot.
      const name = document.querySelector('#upNextLift .cover-lift-swap');
      Object.assign(name.style, {position: 'fixed', left: '0', right: '0', top: '0', height: Math.round(t0.top + 10) + 'px', zIndex: '0'});
      syncUndoToastClearance();
      const v1 = document.body.style.getPropertyValue('--undo-clear'), t1 = document.getElementById('undoToast').getBoundingClientRect(), log = document.getElementById('upNextLog').getBoundingClientRect();
      return {v0, v1, overLog: t1.top < log.bottom && t1.bottom > log.top && t1.left < log.right && t1.right > log.left};
    });
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.v0, 'anchor: the pill had a slot clear of the cover\'s buttons');
  assert.strictEqual(r.v1, r.v0, 'it keeps that slot (over the name) rather than dropping its clearance');
  assert.strictEqual(r.overLog, false, 'not over Log set');
});
run();
