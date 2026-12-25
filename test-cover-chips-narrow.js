'use strict';
// v3.917 (BL-175, QA F4, 2026-12-24): the cover's set chips stay readable at
// 360 px and narrower. Four columns cut a done chip to "✓ 18…" at 320 and 360.
// At 369 px and narrower a done chip drops its check (keeping four to a row at
// 360, so Log doesn't move down: review); at 339 px and narrower, three columns. Real app in Chromium:
// log a set, skip the rest, and measure each chip's text (scrollWidth against
// clientWidth), with the real values and the report's 182.5×10 worst case.
// Sabotage: remove the three-column rule, or the check rule, and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-cover-chips-narrow.js');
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
async function app({scheme = 'dark', width = 402, height = 874, view = 'today', quota = false} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, q]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // As test-restore-quota.js: a value over 200 KB doesn't fit on this device.
      if(q){ const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(String(v).length > 200000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return orig.call(this, k, v); }; }
    }, [seed, quota]);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), d.accept()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}



// Logs the cover's first working set, skips the rest, and measures every chip:
// the real values, then the worst case the report names (182.5×10) in a done
// and a pending chip.
async function chipsAt(width){
  return app({width, height: 760}, async (page, errors) => {
    for(let k = 0; k < 8 && !(await page.evaluate(() => document.getElementById('upNext').classList.contains('is-resting'))); k++){ await page.click('#upNextLog'); await page.waitForTimeout(250); }
    await page.click('#coverRestSkip'); await page.waitForTimeout(400);
    const measure = () => page.evaluate(() => [...document.querySelectorAll('#upNextChips .cover-chip')].map(c => {
      const s = c.querySelector('span'); return {done: c.classList.contains('is-done'), text: s.textContent, cut: s.scrollWidth > s.clientWidth + 0.5, sw: s.scrollWidth, cw: s.clientWidth, chip: Math.round(c.getBoundingClientRect().width), font: getComputedStyle(s).fontSize};
    }));
    const real = await measure();
    await page.evaluate(() => { const chips = [...document.querySelectorAll('#upNextChips .cover-chip')];
      const d = chips.find(c => c.classList.contains('is-done')), p = chips.find(c => !c.classList.contains('is-done'));
      if(d) d.querySelector('span').textContent = '182.5×10'; if(p) p.querySelector('span').textContent = '182.5×10'; });
    const worst = await measure();
    const cols = await page.evaluate(() => getComputedStyle(document.getElementById('upNextChips')).gridTemplateColumns.split(' ').length);
    const check = await page.evaluate(() => { const s = document.querySelector('#upNextChips .cover-chip.is-done svg'); return s ? getComputedStyle(s).display : null; });
    return {real, worst, cols, check, errors};
  });
}

for(const width of [320, 360]){
  test(`criterion 1 at ${width} px: every chip's text fits, the real values and the worst case 182.5×10 done and pending`, async (assert)=>{
    const m = await chipsAt(width);
    assert.ok(m.real.length >= 4 && m.real.some(c => c.done), 'anchor: chips with a done one: ' + JSON.stringify(m.real.map(c => c.text)));
    assert.deepStrictEqual(m.real.filter(c => c.cut).map(c => c.text), [], 'the real chips');
    assert.deepStrictEqual(m.worst.filter(c => c.cut).map(c => c.text), [], 'the worst case ' + JSON.stringify(m.worst.filter(c => c.cut)));
    assert.strictEqual(m.cols, width < 340 ? 3 : 4, 'three columns only at 339 px and narrower');
    assert.strictEqual(m.check, 'none', 'the done chip drops its check at 369 px and narrower');
    assert.deepStrictEqual(m.errors, []);
  });
}

test('review fix: at 320 and 360 a record chip (185×5 with its PR tag) shows its value in full, and the tag keeps 11 px', async (assert)=>{
  for(const width of [320, 360]){
    const m = await app({width, height: 760}, async page => {
      for(let k = 0; k < 8 && !(await page.evaluate(() => document.getElementById('upNext').classList.contains('is-resting'))); k++){ await page.click('#upNextLog'); await page.waitForTimeout(250); }
      await page.click('#coverRestSkip'); await page.waitForTimeout(400);
      return page.evaluate(() => { const c = document.querySelector('#upNextChips .cover-chip.is-done');
        c.insertAdjacentHTML('beforeend', '<span class="set-chip-pr" aria-hidden="true">PR</span>');
        const v = c.querySelector('span:not([class])'), pr = c.querySelector('.set-chip-pr');
        return {text: v.textContent, cut: v.scrollWidth > v.clientWidth + 0.5, prFont: getComputedStyle(pr).fontSize}; });
    });
    assert.strictEqual(m.cut, false, width + ': ' + m.text + ' is not cut');
    assert.strictEqual(m.prFont, '11px', width + ': the PR tag keeps 11 px');
  }
});

test('criterion 2: at 390 px the chips keep four columns and the done chip its check, and still fit', async (assert)=>{
  const m = await chipsAt(390);
  assert.strictEqual(m.cols, 4);
  assert.notStrictEqual(m.check, 'none');
  assert.deepStrictEqual(m.real.filter(c => c.cut).map(c => c.text), []);
});

run();
