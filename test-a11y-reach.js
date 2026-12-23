'use strict';
// v3.878 (QA-MIN-B, QA review 2026-12-22): keyboard and screen-reader reach.
//  - QA-8: a food result's add control was a <div class="fi-plus"> (no role, no
//    name, not focusable); it's a named <button>, as the meal row's.
//  - QA-10: the collapsed Describe and Recipes forms kept 5 controls in the Tab order.
//  - v3.882 (QA-9b): swap is now its own 44 pt button at the row's right edge
//    (test-exercise-row-buttons.js); the selectors below follow it.
//  - QA-13: the row checkbox's hit area was 23×23. (The swap glyph's 21×29 stays: a
//    44 px box there covers the name's last letters, so a name tap would open Swap, the
//    regression noted at the swap icon's listener. It waits on QA-9's row restructure.)
//  - QA-16: the selected swap option's "Last:" line was under 4.5:1. (QA also flagged
//    the set sheet's unit labels; they measure 7.47:1 dark and 7.85:1 light on the base,
//    so there was nothing to change and they're not asserted here.)
// Real app in Chromium; contrast computed from the rendered colours (no axe-core in the
// repo, so the two flagged rules are checked directly: contrast and hit-testing).
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-a11y-reach.js');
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
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    await page.addScriptTag({content: `
      window.__lum = c => { const m = c.match(/[\\d.]+/g).map(Number); const [r, g, b] = m.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      window.__bg = el => { for(let e = el; e; e = e.parentElement){ const c = getComputedStyle(e).backgroundColor; const a = (c.match(/[\\d.]+/g) || []).map(Number); if(a.length && (a.length < 4 || a[3] > 0.5)) return c; } return 'rgb(255,255,255)'; };
      window.__contrast = el => { const s = getComputedStyle(el); const op = [...(function*(){ for(let e = el; e; e = e.parentElement) yield Number(getComputedStyle(e).opacity); })()].reduce((a, b) => a * b, 1);
        const f = __lum(s.color), b = __lum(__bg(el)); const fa = f * op + b * (1 - op); const hi = Math.max(fa, b), lo = Math.min(fa, b); return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100; };`});
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}

test('QA-16: the selected swap option\'s Last line reaches 4.5:1, light and dark', async (assert)=>{
  for(const [scheme, width] of [['dark', 402], ['light', 402], ['light', 951]]){
    const r = await app({scheme, width}, async page => {
      const sub = await page.evaluate(async () => {
        const icon = document.querySelector('#exerciseList .ex-swap-btn'); if(!icon) return null;
        icon.click(); await new Promise(r => setTimeout(r, 400));
        const sel = document.querySelector('.sub-option.selected .sub-option-history') || document.querySelector('.sub-option .sub-option-history');
        const out = sel ? {text: sel.textContent.trim(), ratio: __contrast(sel), selected: !!sel.closest('.sub-option.selected')} : null;
        document.querySelector('#subModalOverlay .modal-close, #subModalCancel, [data-close-sub]') && document.querySelector('#subModalOverlay .modal-close, #subModalCancel, [data-close-sub]').click();
        return out;
      });
      return {sub};
    });
    console.log('    ' + scheme + ' ' + width + ': ' + JSON.stringify(r));
    assert.ok(r.sub, scheme + ': anchor: the swap sheet opened with a history line');
    assert.ok(r.sub.ratio >= 4.5, scheme + ' swap Last line ' + JSON.stringify(r.sub));
  }
});

test('QA-13: 8 px outside the row checkbox still hits it (a 44 pt hit area), and a tap on the name\'s last letters still reaches the name', async (assert)=>{
  const r = await app({}, page => page.evaluate(() => {
    const probe = (el) => { const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      return [[cx - b.width / 2 - 8, cy], [cx + b.width / 2 + 8, cy], [cx, cy - b.height / 2 - 8], [cx, cy + b.height / 2 + 8]].map(([x, y]) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); }); };
    const cb = [...document.querySelectorAll('#exerciseList .exercise input[type=checkbox]')].find(e => e.offsetParent && e.getBoundingClientRect().top > 60);
    const sw = [...document.querySelectorAll('#exerciseList .ex-swap-btn')].find(e => e.offsetParent && e.getBoundingClientRect().top > 60);
    cb.scrollIntoView({block: 'center'}); const c = probe(cb);
    const thumb = cb.closest('.exercise').querySelector('.ex-thumb'), tb = thumb.getBoundingClientRect(), cbb = cb.getBoundingClientRect();
    const onThumb = document.elementFromPoint(tb.left + 2, cbb.top + cbb.height / 2);
    sw.scrollIntoView({block: 'center'}); const nm = sw.closest('.exercise').querySelector('.ex-name'), rg = document.createRange(); rg.selectNodeContents(nm.firstChild); const lr = [...rg.getClientRects()].pop(); const nameHit = document.elementFromPoint(lr.right - 2, lr.top + lr.height / 2);
    return {cbSize: [Math.round(cbb.width), Math.round(cbb.height)], c, thumbStillThumb: !!onThumb && thumb.contains(onThumb), nameNotSwap: !!nameHit && !sw.contains(nameHit) && !!nameHit.closest('.ex-name')};
  }));
  assert.ok(r.cbSize[0] < 44, 'anchor: the box itself is small: ' + r.cbSize);
  assert.deepStrictEqual(r.c, [true, true, true, true], 'checkbox hit 8 px past each edge');
  assert.ok(r.thumbStillThumb, 'the hit area stops short of the thumbnail beside it');
  assert.ok(r.nameNotSwap, 'a tap on the name\'s last letter lands on the name, not Swap');
});

test('QA-8 and QA-10: a food result\'s add is a named button; Tab from the food search reaches it before any control in the closed Describe or Recipes form', async (assert)=>{
  const r = await app({view: 'log'}, async page => {
    await page.evaluate(() => { const i = document.getElementById('foodSearchInput'); i.value = 'chicken'; i.dispatchEvent(new Event('input', {bubbles: true})); });
    await page.waitForTimeout(400);
    const plus = await page.evaluate(() => { const b = document.querySelector('.food-item-btn .fi-plus'); return b ? {tag: b.tagName, label: b.getAttribute('aria-label'), border: getComputedStyle(b).borderTopWidth, w: b.getBoundingClientRect().width} : null; });
    await page.focus('#foodSearchInput');
    const seen = [];
    for(let k = 0; k < 40; k++){
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => { const a = document.activeElement; return {id: a.id, cls: a.className || '', hidden: !!a.closest('.describe-food-form:not(.open)')}; }));
      if(seen[seen.length - 1].cls.includes('fi-plus')) break;
    }
    return {plus, seen};
  });
  assert.ok(r.plus && r.plus.tag === 'BUTTON' && /^Add .+ to the log$/.test(r.plus.label), JSON.stringify(r.plus));
  assert.ok(r.plus.border === '0px' && Math.round(r.plus.w) === 26, 'it still looks like the 26 px circle, no button ring: ' + JSON.stringify(r.plus));
  const at = r.seen.findIndex(x => x.cls.includes('fi-plus'));
  assert.ok(at >= 0, 'Tab reaches an add button: ' + JSON.stringify(r.seen.slice(0, 14)));
  assert.deepStrictEqual(r.seen.slice(0, at).filter(x => x.hidden), [], 'no closed-form control on the way');
});

run();