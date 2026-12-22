'use strict';
// v3.855 (owner 2026-12-21: "Fix it"): on Hybrid Day 2 the swap glyph sat
// alone on a line under "Bottoms-Up Kettlebell Carry". The name's last word
// and the glyph now wrap as one (exNameWithSwapHtml, a nowrap tail span), so
// a long name breaks between its words and the glyph stays beside the last
// one. The full name moves to .ex-name's data-name for the readers that took
// the first text node (the chip strip's name, the miss check). Checked in
// Chromium on the real app at 402x874, by rendered boxes.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner, readIndexSource, extractFunction, runSandbox } = require('./testHelpers.js');
const { test, run } = makeRunner('test-swap-icon-wrap.js');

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

test('exNameWithSwapHtml: the last word and the glyph in one tail; no glyph, the name as it was; names are escaped', (assert)=>{
  const src = readIndexSource();
  const r = runSandbox([extractFunction(src, 'escapeHtml'), extractFunction(src, 'exNameWithSwapHtml')], `
    const G = '<span class="ex-swap-icon">G</span>';
    __capture = {
      long: exNameWithSwapHtml('Bottoms-Up Kettlebell Carry', ' ' + G),
      one: exNameWithSwapHtml('Squat', ' ' + G),
      none: exNameWithSwapHtml('Bottoms-Up Kettlebell Carry', ''),
      esc: exNameWithSwapHtml('A & <B>', ' ' + G),
    };`);
  assert.strictEqual(r.long, 'Bottoms-Up Kettlebell <span class="ex-name-tail">Carry <span class="ex-swap-icon">G</span></span>');
  assert.strictEqual(r.one, '<span class="ex-name-tail">Squat <span class="ex-swap-icon">G</span></span>');
  assert.strictEqual(r.none, 'Bottoms-Up Kettlebell Carry');
  assert.strictEqual(r.esc, 'A &amp; <span class="ex-name-tail">&lt;B&gt; <span class="ex-swap-icon">G</span></span>');
});

test('Hybrid Day 2 at 402: every swappable name keeps its glyph on its last line, beside the last word; the names read whole', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'active-program']: 'hybrid', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(async () => { activeDay = 'd2'; await renderWorkout(); });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => [...document.querySelectorAll('#exerciseList .ex-name.ex-name-swappable')].filter(n => n.getClientRects().length).map(n => {
      const icon = n.querySelector('.ex-swap-icon').getBoundingClientRect();
      // The last word's own line box.
      const text = [...n.childNodes].map(c => c.nodeType === 3 ? c : null).filter(Boolean);
      const tail = n.querySelector('.ex-name-tail');
      const tailText = tail && tail.firstChild;
      const range = document.createRange();
      if(tailText){ range.selectNodeContents(tailText); }
      const word = tailText ? [...range.getClientRects()].pop() : null;
      const lines = new Set([...(() => { const rr = document.createRange(); rr.selectNodeContents(n); return rr.getClientRects(); })()].map(b => Math.round(b.top)));
      return {name: n.dataset.name, iconMid: icon.top + icon.height / 2, wordTop: word && word.top, wordBottom: word && word.bottom, lines: lines.size, lastLineIcon: Math.round(icon.top)};
    }));
    const carry = r.find(x => x.name === 'Bottoms-Up Kettlebell Carry');
    assert.ok(carry, 'anchor: the owner\'s case is on Day 2 (' + r.map(x => x.name) + ')');
    for(const x of r){
      assert.ok(x.wordTop != null, x.name + ': has its tail');
      assert.ok(x.iconMid >= x.wordTop && x.iconMid <= x.wordBottom, x.name + ': the glyph sits on the last word\'s line');
    }
    // The chip strip names its lifts whole (it read the first text node, which the tail now splits).
    const labels = await page.evaluate(() => [...document.querySelectorAll('#exerciseList .set-chips[aria-label]')].map(s => s.getAttribute('aria-label')));
    assert.ok(labels.some(l => /Bottoms-Up Kettlebell Carry/.test(l)), 'the strip names it whole: ' + labels.filter(l => /Carry/.test(l)));
    assert.ok(!labels.some(l => /Kettlebell( and|$)/.test(l)), 'never a cut-off name');
    // A set added with "+ Add set" has no owner label: the set sheet names it from the header (review fix).
    const sheetName = await page.evaluate(() => {
      const n = [...document.querySelectorAll('#exerciseList .ex-name')].find(e => e.dataset.name === 'Bottoms-Up Kettlebell Carry');
      const idx = n.closest('.exercise').querySelector('input[type=checkbox]').dataset.idx;
      const row = document.querySelector(`#exerciseList .set-row[data-ex-idx="${idx}"]`);
      const owner = row.querySelector('.set-row-owner'); if(owner) owner.remove();
      return setSheetExercise(row).name;
    });
    assert.strictEqual(sheetName, 'Bottoms-Up Kettlebell Carry', 'the set sheet reads the whole name');
    assert.deepStrictEqual(errors, []);
    // A narrower screen still keeps it (the name now wraps between its words).
    await page.setViewportSize({width: 320, height: 700});
    await page.waitForTimeout(200);
    const narrow = await page.evaluate(() => { const n = [...document.querySelectorAll('#exerciseList .ex-name')].find(e => e.dataset.name === 'Bottoms-Up Kettlebell Carry'); const icon = n.querySelector('.ex-swap-icon').getBoundingClientRect(); const rr = document.createRange(); rr.selectNodeContents(n.querySelector('.ex-name-tail').firstChild); const w = [...rr.getClientRects()].pop(); return {ok: icon.top + icon.height / 2 >= w.top && icon.top + icon.height / 2 <= w.bottom}; });
    assert.strictEqual(narrow.ok, true, 'at 320 too');
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

run();
