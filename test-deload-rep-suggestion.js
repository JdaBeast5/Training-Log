'use strict';
// v3.868 (BL-162): in a deload week the app says "stop 3–4 reps short", but a
// weightless row whose last two sessions hit the top could still say "Every set
// hit the top twice: try 11 reps per set" and put 11 in the reps box. BL-155 held
// back only the "harder variation" half. Real app in Chromium (Core day 1).
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-deload-rep-suggestion.js');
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
const S = (reps) => ({date: null, sets: [1, 2, 3].map(() => ({weight: null, reps, rpe: null}))});
const LOGS = {
  'ex:core:d1:0': JSON.stringify([{...S(10), date: '2026-10-26'}, {...S(10), date: '2026-10-29'}]), // McGill Curl-up 3×8-10: top twice
  'ex:core:d1:2': JSON.stringify([{...S(45), date: '2026-10-26'}, {...S(45), date: '2026-10-29'}]), // Side Plank 3×30-45s/side
};
async function coreDay1(deload){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02', [NS + 'active-program']: 'core', [NS + 'active-day:core']: 'd1',
      [NS + 'manual-deload-pref']: deload ? '1' : '0'});
    for(const [k, v] of Object.entries(LOGS)) seed[NS + k] = v;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-02T23:10:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    const r = await page.evaluate(async () => {
      const row = idx => { const cb = document.querySelector(`#todayView .exercise input[type=checkbox][data-idx="${idx}"]`); return cb && cb.closest('.exercise-block, .exercise'); };
      const info = idx => { const el = row(idx); if(!el) return null; const block = el.closest('.exercise-block') || el;
        return {badges: [...block.querySelectorAll('.progress-badge')].map(b => b.textContent.trim()), placeholder: (block.querySelector('.ex-reps') || {}).placeholder}; };
      return {program: activeProgram, deload: await isDeloadWeek(), curl: info(0), plank: info(2)};
    });
    return {...r, errors};
  }finally{ await browser.close(); server.close(); }
}

test('a normal week: the curl says "try 11 reps per set" and the box shows 11; the plank says 50 s', async (assert)=>{
  const r = await coreDay1(false);
  assert.strictEqual(r.program, 'core'); assert.strictEqual(r.deload, false, 'anchor: not a deload week');
  assert.ok(r.curl.badges.some(b => /try 11 reps per set/.test(b)), JSON.stringify(r.curl));
  assert.strictEqual(r.curl.placeholder, '11');
  assert.ok(r.plank.badges.some(b => /try 50 s per set/.test(b)), JSON.stringify(r.plank));
  assert.strictEqual(r.plank.placeholder, '50');
  assert.deepStrictEqual(r.errors, []);
});

test('a deload week: no "try N" on either row, and the boxes show last time (10, 45), not top + 1', async (assert)=>{
  const r = await coreDay1(true);
  assert.strictEqual(r.deload, true, 'anchor: a deload week');
  assert.ok(!r.curl.badges.some(b => /\btry \d+/.test(b)), JSON.stringify(r.curl));
  assert.strictEqual(r.curl.placeholder, '10', 'last time\'s reps');
  assert.ok(!r.plank.badges.some(b => /\btry \d+/.test(b)), JSON.stringify(r.plank));
  assert.strictEqual(r.plank.placeholder, '45');
  assert.deepStrictEqual(r.errors, []);
});

run();
