'use strict';
// v3.866 (QA-3, QA review 2026-12-22): the cover's giant numeral set the whole
// qualifier as the figure ("10 (comfortable depth)" on Obesity day 2, "12 (moderate
// pace, controlled)" on Hypertension day 2), ran off the right edge and made the
// page scroll sideways. The numeral is the count; the qualifier stays in the
// prescription line. Real app in Chromium at 390 and 402 wide, plus a sweep of
// every day of every program and style for a figure that isn't a count.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-cover-qualifier.js');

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
async function open(browser, origin, width, extra){
  const seed = {};
  for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02', [NS + 'clinical-ack']: '1'}, extra);
  const context = await browser.newContext({viewport: {width, height: 844}, serviceWorkers: 'block', reducedMotion: 'reduce'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  const celebrate = await page.$('#celebrateBanner'); if(celebrate) await page.evaluate(() => { document.getElementById('celebrateBanner').style.display = 'none'; });
  return {page, context, errors};
}
const read = page => page.evaluate(() => {
  const el = document.getElementById('upNextNumeral');
  return {w: el.children[0].textContent, all: el.textContent.trim(), scrollW: document.documentElement.scrollWidth, vw: window.innerWidth,
    right: el.children[0].getBoundingClientRect().right, target: document.getElementById('upNextTarget').textContent.trim(), name: (document.querySelector('#upNext .cover-lift-name') || {}).textContent};
});

for(const [style, want, label] of [['obesity', '10', 'Obesity day 2'], ['hypertension', '12', 'Hypertension day 2']]){
  for(const width of [390, 402]){
    test(`${label} at ${width}: the numeral is "${want}", nothing runs off the right edge, no sideways scroll`, async (assert)=>{
      const { chromium } = require('playwright');
      const server = await serve(); const browser = await chromium.launch();
      try{
        const origin = `http://127.0.0.1:${server.address().port}`;
        const {page, errors} = await open(browser, origin, width, {[NS + 'active-program']: 'medical', [NS + 'medical-style']: style, [NS + `active-day:medical:${style}`]: 'd2', [NS + 'active-day:medical']: 'd2'});
        // Clear the filled count, so the numeral shows the target as a first visit does.
        await page.evaluate(() => { const r = document.querySelector('#upNext .up-next-field[data-field="reps"] input'); r.value = ''; r.dispatchEvent(new Event('input', {bubbles: true})); });
        await page.waitForTimeout(200);
        const r = await read(page);
        assert.ok(/\(/.test(r.target), 'anchor: the prescription has its qualifier: ' + r.target);
        assert.strictEqual(r.w, want, 'the numeral: ' + JSON.stringify(r));
        assert.ok(r.right <= r.vw, 'inside the screen: ' + r.right + ' > ' + r.vw);
        assert.ok(r.scrollW <= r.vw, 'no sideways scroll: ' + r.scrollW + ' > ' + r.vw);
        assert.deepStrictEqual(errors, []);
      }finally{ await browser.close(); server.close(); }
    });
  }
}

test('sweep at 390: every training day of every program (and every Medically Modified style) shows no bracketed or comma qualifier in the numeral, and no sideways scroll', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const {page, errors} = await open(browser, origin, 390, {});
    const out = await page.evaluate(async () => {
      const bad = [], seen = [];
      const runs = [];
      for(const key of Object.keys(programs)){
        if(/^custom:/.test(key)) continue;
        if(key === 'medical') for(const st of Object.keys(MEDICAL_STYLES)) runs.push([key, st]);
        else runs.push([key, null]);
      }
      for(const [key, st] of runs){
        if(st){ activeMedicalStyle = st; programs.medical.days = MEDICAL_STYLES[st].days; }
        const days = programs[key].days || {};
        for(const d of Object.keys(days)){
          if(days[d].rest || !(days[d].exercises || []).length) continue;
          try{ await enterProgram(key, d); }catch(e){ bad.push(key + (st ? '/' + st : '') + ' ' + d + ': ' + e.message); continue; }
          const r = document.querySelector('#upNext .up-next-field[data-field="reps"] input');
          if(r && !r.closest('label').hidden){ r.value = ''; r.dispatchEvent(new Event('input', {bubbles: true})); }
          await new Promise(res => setTimeout(res, 0));
          const w = document.getElementById('upNextNumeral').children[0].textContent;
          seen.push(w);
          if(/[(),]/.test(w) || document.documentElement.scrollWidth > window.innerWidth)
            bad.push(`${key}${st ? '/' + st : ''} ${d}: "${w}", scrollWidth ${document.documentElement.scrollWidth}, wide: ${[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 1 && e.offsetParent).slice(0, 3).map(e => (e.id || e.className) + ' ' + Math.round(e.getBoundingClientRect().right) + ' "' + e.textContent.trim().slice(0, 30) + '"').join(' | ')}`);
        }
      }
      return {bad, count: seen.length};
    });
    assert.ok(out.count > 150, 'anchor: the sweep visited the days (' + out.count + ')');
    assert.deepStrictEqual(out.bad, [], out.bad.join('\n'));
    assert.deepStrictEqual(errors, []);
  }finally{ await browser.close(); server.close(); }
});

test('review: an attached unit, side or count word stays in the target (only a bracketed or comma note goes)', async (assert)=>{
  const { readIndexSource } = require('./testHelpers.js');
  const src = readIndexSource();
  const line = src.split('\n').find(l => /card\._range = target \?/.test(l));
  assert.ok(line, 'anchor: the _range line');
  const expr = line.slice(line.indexOf('=') + 1).trim().replace(/;$/, '');
  const f = new Function('target', 'return ' + expr);
  const t = text => ({textContent: text});
  for(const [presc, want] of [['2×10 (comfortable depth)', '10'], ['2×12 (moderate pace, controlled)', '12'], ['3×15/leg (straight-knee, 3s eccentric lower)', '15/leg'],
    ['4×30yd', '30yd'], ['3×8-10/side', '8-10/side'], ['2×10 steps', '10 steps'], ['5×1.5min rounds', '1.5min rounds'], ['3×8-10', '8-10'], ['4×AMRAP', 'AMRAP'],
    ['3×10, 5s hold', '10'], ['4×1,5 min', '1,5 min'], ['3×1,000m', '1,000m'], ['3×(8-12)', '(8-12)']])
    assert.strictEqual(f(t(presc)), want, presc);
});

run();
