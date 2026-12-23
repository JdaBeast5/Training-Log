'use strict';
// v3.880 (QA-MIN-D, QA-15 and the design review's §3 nit): a logged food's macro line
// wrapped its chevron onto a line of its own ("Chicken burrito bowl", 1,040 cal …).
// The line is inline text now; the chevron follows "fat" with no space, so they wrap together.
// Real app in Chromium at 402 and 320 px.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-food-row-chevron.js');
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



test('QA-15: the chevron sits on the same line as the last macro, at 402 and 320, short and long rows alike', async (assert)=>{
  for(const width of [402, 320]){
    const r = await app({view: 'log', width}, page => page.evaluate(async () => {
      await addFoodToLog({name: 'Chicken burrito bowl with rice, beans and guac', cal: 1040, pro: 52, carb: 118, fat: 38});
      await addFoodToLog({name: 'Apple', cal: 95, pro: 0, carb: 25, fat: 0});
      await new Promise(r => setTimeout(r, 300));
      return [...document.querySelectorAll('.food-log-item')].slice(-2).map(row => {
        const macro = row.querySelector('.fl-macro'), chev = row.querySelector('.fl-chevron');
        const range = document.createRange(); const fat = [...macro.querySelectorAll('*'), macro].flatMap(n => [...n.childNodes]).find(t => t.nodeType === 3 && /fat\s*$/.test(t.textContent));
        range.setStart(fat, fat.textContent.lastIndexOf('fat')); range.setEnd(fat, fat.textContent.length);
        const f = range.getBoundingClientRect(), c = chev.getBoundingClientRect(), m = macro.getBoundingClientRect();
        const lineH = parseFloat(getComputedStyle(macro).lineHeight) || 16;
        return {name: row.querySelector('.fl-name').textContent, lines: Math.round(m.height / lineH), fatMid: Math.round(f.top + f.height / 2), chevMid: Math.round(c.top + c.height / 2), gap: Math.round(c.left - f.right), text: macro.textContent};
      });
    }));
    console.log('    ' + width + ': ' + JSON.stringify(r));
    const [long, short] = r;
    assert.ok(long.lines >= 2, width + ' anchor: the long row\'s macro line wraps: ' + JSON.stringify(long));
    for(const x of r){
      assert.ok(Math.abs(x.chevMid - x.fatMid) <= 3, width + ' chevron on the last macro\'s line: ' + JSON.stringify(x));
      assert.ok(x.gap >= 2 && x.gap <= 8, width + ' chevron right after "fat": ' + JSON.stringify(x));
      assert.ok(/\d+ cal · \d+g protein · \d+g carbs · \d+g fat$/.test(x.text.trim()), 'macro text unchanged: ' + x.text);
    }
  }
});

test('QA-15: across every line width from 160 to 360 px, the chevron never lands on a line without "fat"', async (assert)=>{
  const r = await app({view: 'log'}, page => page.evaluate(async () => {
    await addFoodToLog({name: 'Chicken burrito bowl', cal: 1040, pro: 52, carb: 118, fat: 38});
    await new Promise(r => setTimeout(r, 300));
    const row = [...document.querySelectorAll('.food-log-item')].pop(), macro = row.querySelector('.fl-macro'), chev = row.querySelector('.fl-chevron');
    const fat = [...macro.querySelectorAll('*'), macro].flatMap(n => [...n.childNodes]).find(t => t.nodeType === 3 && /fat\s*$/.test(t.textContent));
    const bad = []; let wrapsSeen = 0;
    for(let w = 160; w <= 360; w++){
      macro.style.width = w + 'px'; macro.style.flex = 'none';
      const range = document.createRange(); range.setStart(fat, fat.textContent.lastIndexOf('fat')); range.setEnd(fat, fat.textContent.length);
      const f = range.getBoundingClientRect(), c = chev.getBoundingClientRect();
      if(macro.getBoundingClientRect().height > 20) wrapsSeen++;
      if(Math.abs((c.top + c.height / 2) - (f.top + f.height / 2)) > 3) bad.push(w);
    }
    return {bad, wrapsSeen};
  }));
  assert.ok(r.wrapsSeen > 50, 'anchor: the sweep covers wrapped widths: ' + r.wrapsSeen);
  assert.deepStrictEqual(r.bad, [], 'widths where the chevron left "fat": ' + JSON.stringify(r.bad));
});

run();
