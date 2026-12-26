'use strict';
// v3.854 (UX-90; owner approved the render 2026-12-21): on the unfolded phone
// the finish sheet and the weekly recap open as a two-page spread. The left
// page is the result; the right page is what's next, beside a preview of the
// card Share sends. On a phone nothing changes: the page wrappers are
// display:contents and the preview is hidden. Checked on the real index.html:
// the markup and stylesheet by the browser's own DOM and CSSOM, the layout in
// Chromium at 951x669 with the Duo's insets (right 84, bottom 34) and at
// 402x874, by rendered boxes.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-finish-spread.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
const DUO = {width: 951, height: 669, insets: {top: 0, right: 84, bottom: 34, left: 0}};
const PHONE = {width: 402, height: 874};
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
async function withApp({viewport = DUO, insets = true, theme = 'dark', motion = 'no-preference'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02', [NS + 'week-streak-last-celebrated']: '8'});
    const context = await browser.newContext({viewport, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: motion, colorScheme: theme, timezoneId: 'America/New_York', locale: 'en-US'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    if(insets){ const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', {insets: DUO.insets}); }
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-02T23:10:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelectorAll('.sub-modal-overlay.active').forEach(o => o.classList.remove('active')));
    await fn(page, errors);
    return errors;
  }finally{ await browser.close(); server.close(); }
}
const openFinish = page => page.evaluate(async () => { openFinishSheet(await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram)); });
const openRecap = page => page.evaluate(async () => { openRecapSheet(await weeklyRecapModel(dateKeyMinusDays(mondayOf(getTodayKey()), 7))); });
// Every animation done, two frames.
const settle = page => page.evaluate(async () => { await document.fonts.ready; for(const a of document.getAnimations()){ try{ a.finish(); }catch(e){} } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
// The layout audit: each page's box, every text box against the crease (50vw +/- 12), the right inset and the
// bottom inset, the buttons, and whether the sheet scrolls.
const AUDIT = (sel) => {
  const root = document.querySelector(sel), sheet = root.querySelector('.sub-modal-sheet');
  const box = el => { const r = el.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; };
  const W = innerWidth, H = innerHeight, mid = W / 2;
  const bad = {crease: [], inset: [], below: []};
  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
  for(let n = walker.nextNode(); n; n = walker.nextNode()){
    if(!n.textContent.trim()) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for(const r of range.getClientRects()){
      if(!r.width || !r.height) continue;
      const t = n.textContent.trim().slice(0, 24);
      if(r.right > mid - 12 && r.left < mid + 12) bad.crease.push(t);
      if(r.right > W - 84 + 0.5) bad.inset.push(t);
      if(r.bottom > H - 34 + 0.5) bad.below.push(t);
    }
  }
  const pages = [...sheet.querySelectorAll(':scope > .sheet-page')].map(box);
  const btns = [...sheet.querySelectorAll('button')].filter(b => !b.hidden && b.getClientRects().length).map(b => ({id: b.id || b.className, ...box(b)}));
  return {pages, bad, btns, scroll: [sheet.scrollHeight, sheet.clientHeight], close: box(sheet.querySelector('.sub-modal-close'))};
};

test('criterion 1: each sheet holds one left and one right page, with its children in the same document order as before', async (assert)=>{
  await withApp({viewport: PHONE, insets: false}, async page => {
    const r = await page.evaluate(() => ['finishSheet', 'recapSheet'].map(id => {
      const sh = document.querySelector('#' + id + ' > .sub-modal-sheet');
      const kids = sel => [...sh.querySelectorAll(':scope > ' + sel + ' > *')].map(c => c.id || c.className);
      return {l: sh.querySelectorAll(':scope > .sheet-page-l').length, r: sh.querySelectorAll(':scope > .sheet-page-r').length,
        direct: [...sh.children].map(c => c.className), left: kids('.sheet-page-l'), right: kids('.sheet-page-r'),
        ids: [...sh.querySelectorAll('[id]')].map(e => e.id)};
    }));
    const [fin, rec] = r;
    for(const s of r){ assert.strictEqual(s.l, 1); assert.strictEqual(s.r, 1); assert.deepStrictEqual(s.direct, ['sheet-page sheet-page-l', 'sheet-page sheet-page-r'], 'the two pages are the sheet\'s only children'); }
    assert.deepStrictEqual(fin.left, ['sub-modal-header', 'finishDay', 'finishNumber', 'finishBest', 'finishTotals']);
    assert.deepStrictEqual(fin.right, ['finishNext', 'finishCard', 'finish-actions', 'finishPhoto', 'finishPhotoInput']);
    assert.deepStrictEqual(rec.left, ['sub-modal-header', 'recapTitle', 'recapStrip', 'recapMissed', 'recapTotals']);
    assert.deepStrictEqual(rec.right, ['recapBests', 'recapNext', 'recapCard', 'finish-actions']);
    // v3.853's ids, in v3.853's order, with only the preview added.
    assert.deepStrictEqual(fin.ids.filter(i => i !== 'finishCard'), ['finishTitle', 'finishClose', 'finishDay', 'finishNumber', 'finishBest', 'finishTotals', 'finishNext', 'finishShare', 'finishDone', 'finishPhoto', 'finishPhotoInput']);
    assert.deepStrictEqual(rec.ids.filter(i => i !== 'recapCard'), ['recapRange', 'recapClose', 'recapTitle', 'recapStrip', 'recapMissed', 'recapTotals', 'recapBests', 'recapNext', 'recapShare', 'recapDone']);
  });
});

test('criterion 3: the wrappers and preview are display:contents and hidden everywhere; every spread rule is inside the open-posture block', async (assert)=>{
  await withApp({viewport: PHONE, insets: false}, async page => {
    const r = await page.evaluate(() => {
      const top = [], inOpen = [];
      for(const sheet of document.styleSheets){
        let rules; try{ rules = sheet.cssRules; }catch(e){ continue; }
        for(const rule of rules){
          if(rule.selectorText) top.push(rule.selectorText);
          else if(rule.media && rule.media.mediaText.replace(/\s/g, '') === OPEN_POSTURE_QUERY.replace(/\s/g, '')) for(const inner of rule.cssRules) if(inner.selectorText) inOpen.push(inner.selectorText);
        }
      }
      const spread = s => /\.finish-sheet|#finishSheet|#recapSheet|\.sheet-page|\.finish-card|#finish(Share|Photo|Done)\b|#recap(Share|Done)\b/.test(s);
      return {topSpread: top.filter(spread), openSpread: inOpen.filter(spread)};
    });
    // Outside the open posture: the phone's own finish-sheet rules (pre-existing), plus exactly the two new ones.
    assert.ok(r.topSpread.includes('.sheet-page') && r.topSpread.includes('.finish-card'), 'the two phone-safe rules are outside: ' + r.topSpread.filter(s => /sheet-page|finish-card/.test(s)));
    // v3.937 (UX-140): upright on the Duo (body.fold-across, never a phone) the wrappers are the stacked spread's pages.
    assert.deepStrictEqual(r.topSpread.filter(s => /sheet-page|finish-card/.test(s) && !/^body\.fold-across /.test(s)), ['.sheet-page', '.finish-card'], 'and no other wrapper or preview rule is (outside the upright spread)');
    assert.ok(r.topSpread.filter(s => /sheet-page|finish-card/.test(s) && /^body\.fold-across /.test(s)).every(s => !/finish-card/.test(s)), 'the upright spread leaves the preview hidden');
    assert.ok(r.openSpread.length >= 30, 'the spread rules live in the open-posture block (' + r.openSpread.length + ')');
    assert.ok(r.openSpread.includes('.finish-sheet > .sub-modal-sheet') && r.openSpread.includes('.finish-sheet .sub-modal-close'), 'anchor: the sheet and the close rules');
    // A spread rule that leaked out of the block would apply on phones: none of the block's selectors is also top level.
    assert.deepStrictEqual(r.openSpread.filter(sel => r.topSpread.includes(sel)), [], 'no spread rule also outside the open posture');
    const ok = await page.evaluate(() => ['finishSheet', 'recapSheet'].every(id => [...document.querySelectorAll('#' + id + ' .sheet-page')].every(p => getComputedStyle(p).display === 'contents'))
      && ['finishCard', 'recapCard'].every(id => getComputedStyle(document.getElementById(id)).display === 'none'));
    assert.strictEqual(ok, true, 'on a phone the wrappers vanish and the preview is not shown');
  });
});

test('criterion 4: on a phone both sheets lay out exactly as without the wrappers (v3.853\'s markup)', async (assert)=>{
  await withApp({viewport: PHONE, insets: false}, async page => {
    for(const [open, sel] of [[openFinish, '#finishSheet'], [openRecap, '#recapSheet']]){
      await open(page);
      await settle(page);
      const r = await page.evaluate(sel => {
        const sh = document.querySelector(sel + ' > .sub-modal-sheet');
        const rects = () => [...sh.querySelectorAll('[id], .sub-modal-header, .finish-actions')].filter(e => !e.classList.contains('finish-card')).map(e => { const b = e.getBoundingClientRect(); return [e.id || e.className, Math.round(b.left * 2) / 2, Math.round(b.top * 2) / 2, Math.round(b.width * 2) / 2, Math.round(b.height * 2) / 2]; });
        const now = rects();
        // Unwrap: the pages' children back into the sheet, as v3.853 had them, the preview out.
        for(const p of [...sh.querySelectorAll(':scope > .sheet-page')]){ while(p.firstChild) sh.insertBefore(p.firstChild, p); p.remove(); }
        const cv = sh.querySelector('.finish-card'); const holder = document.createElement('div'); cv.replaceWith(holder);
        const old = rects();
        return {now, old, n: now.length};
      }, sel);
      assert.ok(r.n >= 10, sel + ': anchor, its boxes measured (' + r.n + ')');
      assert.deepStrictEqual(r.now, r.old, sel + ': every box as without the wrappers');
      await page.reload(); await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000}); await page.waitForTimeout(300);
      await page.evaluate(() => document.querySelectorAll('.sub-modal-overlay.active').forEach(o => o.classList.remove('active')));
    }
  });
});

test('criteria 2 and 5: unfolded, two pages beside the crease, nothing under the insets, every button on screen; the preview is the card Share sends', async (assert)=>{
  for(const theme of ['dark', 'light']){
    const errors = await withApp({theme}, async page => {
      await page.evaluate(() => { window.__draws = []; const real = drawStoryCard; window.drawStoryCard = function(ctx, card){ window.__draws.push({canvas: ctx.canvas && ctx.canvas.id, style: card.style || null, kind: card.kind}); return real.apply(this, arguments); }; });
      for(const [open, sel, canvasId] of [[openFinish, '#finishSheet', 'finishCard'], [openRecap, '#recapSheet', 'recapCard']]){
        await page.evaluate(() => { window.__draws.length = 0; });
        await open(page);
        await page.waitForTimeout(400);
        await settle(page);
        const a = await page.evaluate(AUDIT, sel);
        const L = theme + ' ' + sel;
        assert.strictEqual(a.pages.length, 2, L + ': two pages');
        const near = (x, y) => Math.abs(x - y) <= 0.5;
        assert.ok(near(a.pages[0].l, 84) && near(a.pages[0].r, 463.5), L + ': left page 84–463.5 (' + a.pages[0].l + '–' + a.pages[0].r + ')');
        assert.ok(near(a.pages[1].l, 487.5) && near(a.pages[1].r, 867), L + ': right page 487.5–867 (' + a.pages[1].l + '–' + a.pages[1].r + ')');
        assert.deepStrictEqual(a.bad, {crease: [], inset: [], below: []}, L + ': no text in the crease, under the status column or the home indicator');
        assert.ok(a.scroll[0] <= a.scroll[1] + 1, L + ': the sheet doesn\'t scroll (' + a.scroll + ')');
        for(const b of a.btns){ assert.ok(b.b <= 669 - 34 + 0.5 && b.t >= 0, L + ': ' + b.id + ' on screen'); assert.ok(b.w >= 44 && b.h >= 44, L + ': ' + b.id + ' at least 44×44 (' + b.w + '×' + b.h + ')'); }
        assert.ok(a.close.l >= a.pages[1].l && a.close.r <= a.pages[1].r, L + ': Done (the close) is on the right page');
        assert.ok(a.btns.some(b => b.id === (sel === '#finishSheet' ? 'finishShare' : 'recapShare')), L + ': anchor, Share shows');
        // The preview: drawn once into its canvas, as Share draws it, and visible.
        const draws = await page.evaluate(id => window.__draws.filter(d => d.canvas === id), canvasId);
        assert.strictEqual(draws.length, 1, L + ': the preview is drawn once per open');
        if(sel === '#finishSheet'){
          const want = await page.evaluate(async () => { const m = await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram); const st = shareStylesFor(m.share); let last = null; try{ const r = await window.storage.get(SHARE_STYLE_KEY); last = r && r.value; }catch(e){} return (st.find(x => x.id === last) || st[0] || {}).id || null; });
          assert.strictEqual(draws[0].style, want, L + ': the style the picker opens on (' + want + ')');
        }
        const shown = await page.evaluate(id => { const c = document.getElementById(id); const b = c.getBoundingClientRect(); return {w: b.width, h: b.height, label: c.getAttribute('aria-label')}; }, canvasId);
        assert.deepStrictEqual([shown.w, shown.h], [108, 192], L + ': the card at 108×192');
        assert.match(shown.label, /as Share will send it$/);
        await page.evaluate(s => { document.querySelector(s).classList.remove('active'); }, sel);
      }
    });
    assert.deepStrictEqual(errors, []);
  }
});

test('criterion 2: with nothing to share (a clinical program), the preview is hidden, nothing is drawn, and the buttons take the page\'s width', async (assert)=>{
  await withApp({}, async page => {
    const r = await page.evaluate(async () => {
      const draws = []; const real = drawStoryCard; window.drawStoryCard = function(ctx){ draws.push(ctx.canvas && ctx.canvas.id); return real.apply(this, arguments); };
      const m = await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram);
      openFinishSheet(Object.assign({}, m, {share: null}));
      await new Promise(res => setTimeout(res, 400));
      const done = document.getElementById('finishDone').getBoundingClientRect(), pageR = document.querySelector('#finishSheet .sheet-page-r').getBoundingClientRect();
      return {hidden: document.getElementById('finishCard').hidden, draws: draws.filter(d => d === 'finishCard').length, doneW: done.width, pageW: pageR.width};
    });
    assert.strictEqual(r.hidden, true);
    assert.strictEqual(r.draws, 0);
    assert.ok(r.doneW > r.pageW - 50, 'Done spans the page (' + r.doneW + ' of ' + r.pageW + ')');
  });
});

test('criterion 6: a seven-row Next time scrolls inside itself and the buttons stay put; a 227.5 × 12 record stays on one line on the left page', async (assert)=>{
  await withApp({}, async page => {
    await openFinish(page);
    await page.waitForTimeout(400); await settle(page);
    const before = await page.evaluate(AUDIT, '#finishSheet');
    const r = await page.evaluate(() => {
      const next = document.getElementById('finishNext'), row = next.querySelector('.finish-next-row');
      for(let k = next.querySelectorAll('.finish-next-row').length; k < 7; k++) next.appendChild(row.cloneNode(true));
      const best = document.getElementById('finishBest');
      const w = best.querySelector('.finish-best-w'), x = best.querySelector('.finish-best-x');
      if(w) w.textContent = '227.5'; if(x) x.textContent = '×12';
      return {rows: next.querySelectorAll('.finish-next-row').length, scrolls: next.scrollHeight > next.clientHeight + 1, hasBest: !best.hidden && !!w};
    });
    await settle(page);
    const after = await page.evaluate(AUDIT, '#finishSheet');
    assert.strictEqual(r.rows, 7, 'anchor: seven rows');
    assert.strictEqual(r.scrolls, true, 'Next time scrolls inside itself');
    assert.deepStrictEqual(after.btns.map(b => [b.id, Math.round(b.t)]), before.btns.map(b => [b.id, Math.round(b.t)]), 'the buttons don\'t move');
    assert.ok(after.scroll[0] <= after.scroll[1] + 1, 'the sheet still doesn\'t scroll');
    assert.strictEqual(r.hasBest, true, 'anchor: the fixture\'s session has a record');
    const fig = await page.evaluate(() => { const f = document.querySelector('#finishBest .finish-best-fig') || document.querySelector('#finishBest .finish-best-w').parentElement; const b = f.getBoundingClientRect(); const wb = document.querySelector('#finishBest .finish-best-w').getBoundingClientRect(); return {h: b.height, wh: wb.height, r: b.right, pageR: document.querySelector('#finishSheet .sheet-page-l').getBoundingClientRect().right}; });
    assert.ok(fig.h < fig.wh * 1.5, 'one line (' + fig.h + ' for a ' + fig.wh + ' figure)');
    assert.ok(fig.r <= fig.pageR, 'inside the left page');
    assert.deepStrictEqual(after.bad, {crease: [], inset: [], below: []});
  });
});

test('criterion 7: folding with the sheet open gives the phone sheet with the same content and focus; unfolding gives the spread back, the card already drawn', async (assert)=>{
  await withApp({}, async page => {
    await openFinish(page);
    await page.waitForTimeout(500); await settle(page);
    const text = () => page.evaluate(() => document.querySelector('#finishSheet .sub-modal-sheet').innerText.replace(/\s+/g, ' '));
    const open = await text();
    await page.focus('#finishDone');
    await page.setViewportSize(PHONE); await page.waitForTimeout(300); await settle(page);
    const folded = await page.evaluate(() => ({pages: [...document.querySelectorAll('#finishSheet .sheet-page')].map(p => getComputedStyle(p).display), card: getComputedStyle(document.getElementById('finishCard')).display, active: document.getElementById('finishSheet').classList.contains('active'), focus: document.activeElement.id}));
    assert.deepStrictEqual(folded, {pages: ['contents', 'contents'], card: 'none', active: true, focus: 'finishDone'}, 'folded: the phone sheet, still open, focus kept');
    assert.strictEqual((await text()), open, 'the same content');
    await page.setViewportSize(DUO); await page.waitForTimeout(300); await settle(page);
    const back = await page.evaluate(() => { const c = document.getElementById('finishCard'); const px = c.getContext('2d').getImageData(c.width / 2, c.height / 3, 1, 1).data; return {pages: [...document.querySelectorAll('#finishSheet .sheet-page')].map(p => getComputedStyle(p).display), drawn: px[3] > 0}; });
    assert.deepStrictEqual(back.pages, ['flex', 'grid'], 'unfolded: the spread back');
    assert.strictEqual(back.drawn, true, 'the card already drawn');
  });
});

test('criterion 8: under Reduce Motion the spread sheet enters as the other sheets do (the same transition)', async (assert)=>{
  await withApp({motion: 'reduce'}, async page => {
    const r = await page.evaluate(() => {
      const t = el => { const cs = getComputedStyle(el); return [cs.transitionProperty, cs.transitionDuration].join(' | '); };
      return {finish: t(document.querySelector('#finishSheet > .sub-modal-sheet')), other: t(document.querySelector('#navMoreOverlay > .sub-modal-sheet'))};
    });
    assert.strictEqual(r.finish, r.other, 'the same entrance as every sheet (' + r.finish + ')');
  });
});

test('review fixes: unequal columns (a two-segment foldable) keep Done on a right page of the right column\'s width; a short open screen scrolls the left page', async (assert)=>{
  await withApp({}, async page => {
    await openFinish(page);
    await page.waitForTimeout(400); await settle(page);
    const r = await page.evaluate(() => {
      const root = document.documentElement;
      root.style.setProperty('--open-col-w', '340px'); root.style.setProperty('--open-col2-w', '420px');
      const pr = document.querySelector('#finishSheet .sheet-page-r').getBoundingClientRect(), close = document.getElementById('finishClose').getBoundingClientRect();
      const out = {rightW: pr.width, closeIn: close.left >= pr.left && close.right <= pr.right};
      root.style.removeProperty('--open-col-w'); root.style.removeProperty('--open-col2-w');
      return out;
    });
    assert.strictEqual(r.rightW, 420, 'the right page is the right column\'s width');
    assert.strictEqual(r.closeIn, true, 'Done stays on it');
    await page.setViewportSize({width: 951, height: 580}); // still open (min-height 560)
    await page.waitForTimeout(300); await settle(page);
    const s = await page.evaluate(() => { const l = document.querySelector('#finishSheet .sheet-page-l'); return {open: isOpenPosture(), overflow: getComputedStyle(l).overflowY, scrolls: l.scrollHeight > l.clientHeight}; });
    assert.strictEqual(s.open, true, 'anchor: still the open layout');
    assert.strictEqual(s.overflow, 'auto', 'the left page scrolls inside itself rather than spilling');
  });
});

test('review fixes: sharing another style from the picker repaints the finish preview; a reopen never shows the last card while drawing', async (assert)=>{
  await withApp({}, async page => {
    await openFinish(page);
    await page.waitForTimeout(500); await settle(page);
    const r = await page.evaluate(async () => {
      const draws = []; const real = drawStoryCard; window.drawStoryCard = function(ctx, card){ draws.push({canvas: ctx.canvas && ctx.canvas.id, style: card.style}); return real.apply(this, arguments); };
      const m = await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram);
      const styles = shareStylesFor(m.share);
      window.shareCelebrationCard = async () => true; // the share succeeds at the boundary
      await openSharePicker(m.share);
      sharePickerGo(1, 'auto');
      sharePickerShare();
      await new Promise(res => setTimeout(res, 600));
      return {styles: styles.map(x => x.id), finishDraws: draws.filter(d => d.canvas === 'finishCard').map(d => d.style), label: document.getElementById('finishCard').getAttribute('aria-label')};
    });
    assert.ok(r.styles.length >= 2, 'anchor: the picker offers styles (' + r.styles + ')');
    assert.deepStrictEqual(r.finishDraws, [r.styles[1]], 'the preview is redrawn in the style just shared');
    assert.match(r.label, new RegExp('^' + ['Poster', 'Plates', 'Steps', 'Receipt', 'Bib'][['poster', 'plates', 'steps', 'receipt', 'bib'].indexOf(r.styles[1])] + ' card'));
    // Reopen with the font slow: the canvas is blank until the new card is drawn.
    const blank = await page.evaluate(async () => {
      document.getElementById('sharePicker').classList.remove('active');
      window.waitForShareCardFont = () => new Promise(res => setTimeout(res, 800));
      const m = await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram);
      openFinishSheet(m);
      const c = document.getElementById('finishCard'), px = c.getContext('2d').getImageData(c.width / 2, c.height / 3, 1, 1).data;
      return px[3];
    });
    assert.strictEqual(blank, 0, 'cleared while the new card draws');
  });
});

run();
