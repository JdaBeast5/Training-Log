'use strict';
// v3.897 (UXR-3, owner pick 2026-12-22, relayed): on Food at 402 the search field sat partly
// under the tab bar and its results below the fold. On the phone, "Add a food" now comes
// first, under the day's numbers and above Eaten (CSS order, as the Duo leads with it), and
// while a search is typed its results follow the field. The nodes move (markup order, and
// placeFoodResults for the results), so the reading order is the order on screen; unfolded,
// arrangeFoodForPosture puts the Duo's left page back as it was.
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




const { test, run } = makeRunner('test-food-search-position.js');
const barTop = () => { const b = document.querySelector('.nav-pills'); return b ? b.getBoundingClientRect().top : innerHeight; };
for(const scheme of ['light', 'dark'])
test(`UXR-3 criteria 1 and 2 (402, ${scheme}): the search field is above the tab bar, and after typing "chicken" the first result is too`, async (assert)=>{
  const r = await app({view: 'log', scheme}, async page => {
    await page.waitForTimeout(400);
    const before = await page.evaluate(`(${barTop})()`).then(async bar => page.evaluate((bar) => {
      const f = document.getElementById('foodSearchInput').getBoundingClientRect(), eaten = [...document.querySelectorAll('#nutritionExpandWrap .section-label')].find(l => l.textContent.trim() === 'Eaten');
      const q = document.querySelector('#nutritionExpandWrap .quick-add-row').getBoundingClientRect();
      return {field: Math.round(f.bottom), bar: Math.round(bar), eatenTop: Math.round(eaten.getBoundingClientRect().top), quickAdd: Math.round(q.bottom), eatenItems: document.querySelectorAll('#foodLogList > *').length};
    }, bar));
    await page.fill('#foodSearchInput', 'chicken'); await page.waitForTimeout(500);
    const after = await page.evaluate(() => {
      const bar = (document.querySelector('.nav-pills') || {getBoundingClientRect: () => ({top: innerHeight})}).getBoundingClientRect().top;
      const first = document.querySelector('#foodItems .food-item-btn');
      const fr = first && first.getBoundingClientRect();
      const eaten = [...document.querySelectorAll('#nutritionExpandWrap .section-label')].find(l => l.textContent.trim() === 'Eaten');
      return {first: first ? first.textContent.trim().slice(0, 40) : null, firstBottom: fr ? Math.round(fr.bottom) : null, eatenTop: Math.round(eaten.getBoundingClientRect().top), bar: Math.round(bar), scrollY: Math.round(scrollY)};
    });
    return {before, after};
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.before.eatenItems > 0, 'anchor: the fixture day has eaten items (they used to push the field down)');
  assert.ok(r.before.field < r.before.bar, `the field's bottom (${r.before.field}) is above the tab bar's top (${r.before.bar})`);
  assert.ok(r.before.field < r.before.eatenTop, 'the field comes before Eaten (so eaten items can\'t push it down)');
  assert.ok(r.before.quickAdd < r.before.eatenTop, 'Photo, Barcode and Describe come before Eaten');
  assert.ok(r.after.first && /chicken/i.test(r.after.first), 'anchor: "chicken" finds a result: ' + r.after.first);
  assert.ok(r.after.firstBottom < r.after.eatenTop, 'the results follow the field, before Eaten');
  assert.ok(r.after.firstBottom <= r.after.bar && r.after.scrollY === 0, `the first result (bottom ${r.after.firstBottom}) is above the fold, unscrolled`);
});
test('UXR-3 criterion 3: unfolded (the Duo, 951×669) the left page keeps its order (Eaten, then Photo, Barcode and Describe) and search heads the right page', async (assert)=>{
  const r = await app({view: 'log', width: 951}, async page => {
    await page.setViewportSize({width: 951, height: 669}); await page.waitForTimeout(500);
    return page.evaluate(() => {
      const primary = document.querySelector('#logView .split-primary');
      const ids = [...primary.querySelectorAll('[id]')].map(e => e.id);
      const want = ['foodLogList', 'saveMealWrap', 'foodAddRule', 'foodQuickAdd', 'foodAiDisclosure', 'describeFoodForm', 'recipeFinderForm', 'photoLogInput',
        'photoLogResult', 'mealSuggestions', 'barcodeResult', 'describeFoodResult', 'recipeFinderResult', 'hideAvoidedToggle'];
      const eaten = [...primary.querySelectorAll('.section-label')].find(l => l.textContent.trim() === 'Eaten');
      return {seq: want.map(id => ids.indexOf(id)), pane: [...document.getElementById('foodAddPane').children].map(c => c.id),
        eatenAboveQuick: eaten.getBoundingClientRect().top < document.getElementById('foodQuickAdd').getBoundingClientRect().top,
        ruleBetween: (() => { const a = document.getElementById('saveMealWrap'), b = document.getElementById('foodAddRule'), c = document.getElementById('foodQuickAdd'); return a.nextElementSibling === b && b.nextElementSibling === c; })()};
    });
  });
  console.log('    ' + JSON.stringify(r));
  assert.deepStrictEqual(r.pane, ['foodAddLabel', 'foodSearchInput', 'foodRecents', 'usdaKeySettingsSlot', 'foodCats', 'foodItems'], 'the right page leads with Add a food, as before');
  assert.ok(r.seq.every(k => k >= 0) && r.seq.every((k, n) => n === 0 || k > r.seq[n - 1]), 'the left page, in its old order: ' + r.seq);
  assert.ok(r.eatenAboveQuick && r.ruleBetween, 'Eaten, the rule, then Photo, Barcode and Describe');
});
test('UXR-3: on the phone the reading order is the order on screen (the nodes move, CSS order unused); typed, the results follow the field; emptied, they go back to the library', async (assert)=>{
  const r = await app({view: 'log'}, async page => {
    await page.waitForTimeout(400);
    const dom = () => page.evaluate(() => {
      const items = document.getElementById('foodItems'), wrap = document.querySelector('#nutritionExpandWrap > div');
      const kids = [...wrap.children].filter(e => e.getBoundingClientRect().height > 0);
      const tops = kids.map(e => Math.round(e.getBoundingClientRect().top));
      const slot = document.getElementById('usdaKeySettingsSlot'), toggle = document.getElementById('hideAvoidedToggle');
      return {afterSlot: slot.nextElementSibling === toggle && toggle.nextElementSibling === items, afterCats: document.getElementById('foodCats').nextElementSibling === items && toggle.nextElementSibling === document.getElementById('foodCats'),
        inDomOrder: tops.every((t, n) => n === 0 || t >= tops[n - 1]), display: getComputedStyle(wrap).display};
    });
    const empty = await dom();
    // the first keystroke: what lands under the field straight away is results, never the library's list
    const first = await page.evaluate(() => {
      const f = document.getElementById('foodSearchInput'); f.value = 'ch'; f.dispatchEvent(new Event('input', {bubbles: true}));
      const names = [...document.querySelectorAll('#foodItems .food-item-btn')].map(b => b.textContent.trim().split('\n')[0]);
      return {n: names.length, allMatch: names.every(n => /ch/i.test(n))};
    });
    await page.fill('#foodSearchInput', 'chicken'); await page.waitForTimeout(300);
    const typed = Object.assign(await dom(), {first});
    await page.fill('#foodSearchInput', ''); await page.waitForTimeout(300);
    return {empty, typed, cleared: await dom()};
  });
  console.log('    ' + JSON.stringify(r));
  assert.strictEqual(r.empty.display, 'block', 'no flex column: the card\'s margins collapse as before');
  for(const k of ['empty', 'typed', 'cleared']) assert.ok(r[k].inDomOrder, k + ': what shows is in DOM order (what VoiceOver and Tab follow)');
  assert.ok(r.empty.afterCats && !r.empty.afterSlot, 'empty: the library\'s place');
  assert.ok(r.typed.afterSlot, 'typed: right under the field, with the filter that trims them');
  assert.ok(r.typed.first.n > 0 && r.typed.first.allMatch, 'the first keystroke shows matches at once, not the library: ' + JSON.stringify(r.typed.first));
  assert.ok(r.cleared.afterCats && !r.cleared.afterSlot, 'cleared: back to the library');
});
test('UXR-3: with the search box empty, browsing (the categories and their foods) stays below Eaten', async (assert)=>{
  const r = await app({view: 'log'}, async page => { await page.waitForTimeout(400); return page.evaluate(() => {
    const eaten = [...document.querySelectorAll('#nutritionExpandWrap .section-label')].find(l => l.textContent.trim() === 'Eaten');
    return {eaten: Math.round(eaten.getBoundingClientRect().top), cats: Math.round(document.getElementById('foodCats').getBoundingClientRect().top), items: Math.round(document.getElementById('foodItems').getBoundingClientRect().top), list: Math.round(document.getElementById('foodLogList').getBoundingClientRect().bottom)};
  }); });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.cats > r.list && r.items > r.list, 'the library follows the eaten list, as before');
});
test('UXR-3: a search typed on the phone survives unfolding and folding: results in the pane unfolded (the filter back on the left page), under the field again folded', async (assert)=>{
  const r = await app({view: 'log'}, async page => {
    await page.waitForTimeout(400);
    await page.fill('#foodSearchInput', 'chicken'); await page.waitForTimeout(300);
    const where = () => page.evaluate(() => {
      const items = document.getElementById('foodItems'), toggle = document.getElementById('hideAvoidedToggle'), slot = document.getElementById('usdaKeySettingsSlot');
      return {inPane: !!items.closest('#foodAddPane'), toggleHome: !!toggle._libHome && toggle.previousSibling === toggle._libHome && !!toggle.closest('.split-primary, #nutritionExpandWrap') && !toggle.previousElementSibling.matches('#usdaKeySettingsSlot'),
        underField: slot.nextElementSibling === toggle && toggle.nextElementSibling === items, results: items.querySelectorAll('.food-item-btn').length, value: document.getElementById('foodSearchInput').value};
    });
    const phone = await where();
    await page.setViewportSize({width: 951, height: 669}); await page.waitForTimeout(500);
    const open = await where();
    await page.setViewportSize({width: 402, height: 874}); await page.waitForTimeout(500);
    return {phone, open, folded: await where()};
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.phone.underField && r.phone.results > 0, 'anchor: typed on the phone, the results are under the field');
  assert.ok(r.open.inPane && r.open.toggleHome && !r.open.underField && r.open.results > 0, 'unfolded: the results in the pane, the filter at home');
  assert.ok(r.folded.underField && r.folded.results > 0 && r.folded.value === 'chicken', 'folded again: under the field, still showing results');
});
run();
