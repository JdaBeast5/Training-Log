'use strict';
// v3.876 (QA-MIN-A, QA review 2026-12-22): Today details.
//  - QA-5: a loaded sled row ("Sled Push 4×20yd", 90 lb × 1) gave "Est. 1RM ~93 lb". It's a
//    non-rep load now (nonRepLoadInfo), so no e1RM, like the carries (BL-157).
//  - QA-11: the Progress lead card's "held there until all 4 sets" disagreed with Today's
//    week-adjusted 7×4-6; it says "every set" (test-progress-lead.js).
//  - QA-14: a long target in a chip ("×10 (comfortable depth)") was cut at both ends; it ends
//    in an ellipsis with its start in view.
// Real app in Chromium.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-qa-today-minors.js');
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
async function app(extra, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'}, extra);
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}

test('QA-5: a loaded sled is a non-rep load (no e1RM from 90 × 1), not a carry; a lift is unchanged', async (assert)=>{
  const r = await app({}, page => page.evaluate(() => ({
    sled: nonRepLoadInfo('Sled Push'), sledE1rm: estimated1RM(90, 1, 'Sled Push'), bench: estimated1RM(225, 5, 'Bench Press'),
    record: carryRecordType('Sled Push'),
    cardioNonRep: Object.keys(exerciseInfo).filter(n => (exerciseInfo[n] || {}).category === 'cardio' && nonRepLoad(n)).sort(),
  })));
  assert.deepStrictEqual(r.sled, {carry: false});
  assert.strictEqual(r.sledE1rm, null);
  assert.strictEqual(r.bench, 263, 'Epley as before');
  assert.strictEqual(r.record, 'weight', 'a weight record, not "Heaviest carry yet"');
  console.log('    loaded cardio now non-rep: ' + JSON.stringify(r.cardioNonRep));
  assert.ok(r.cardioNonRep.every(n => /sled|prowler|carry|drag|push|pull/i.test(n)), 'only sled-like loaded cardio rows: ' + JSON.stringify(r.cardioNonRep));
});

test('QA-14: Obesity day 2 chips ("×10 (comfortable depth)"): a long target ends in an ellipsis with its start in view', async (assert)=>{
  const r = await app({[NS + 'active-program']: 'medical', [NS + 'medical-style']: 'obesity', [NS + 'active-day:medical:obesity']: 'd2', [NS + 'active-day:medical']: 'd2', [NS + 'clinical-ack']: '1'}, async (page, errors) => {
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    const out = await page.evaluate(() => [...document.querySelectorAll('#todayView .set-chip .set-chip-val, #upNext .cover-chip > span')].filter(v => v.offsetParent).map(v => {
      const chip = v.closest('.set-chip, .cover-chip'), cs = getComputedStyle(v), a = v.getBoundingClientRect(), b = chip.getBoundingClientRect();
      return {text: v.textContent, over: v.scrollWidth > v.clientWidth + 1, ellipsis: cs.textOverflow === 'ellipsis', startIn: a.left >= b.left - 0.5, inside: a.right <= b.right + 0.5, aria: chip.getAttribute('aria-label')};
    }));
    return {chips: out, errors};
  });
  const long = r.chips.filter(c => c.over);
  assert.ok(long.length >= 1, 'anchor: at least one chip is too long for its box: ' + JSON.stringify(r.chips.slice(0, 4)));
  for(const c of long){
    assert.ok(c.ellipsis && c.startIn && c.inside, 'ellipsis, start and end inside the chip: ' + JSON.stringify(c));
    assert.ok(c.aria && c.aria.length > c.text.length - 1, 'the aria-label keeps the whole target: ' + c.aria);
  }
  assert.deepStrictEqual(r.errors, []);
});

run();
