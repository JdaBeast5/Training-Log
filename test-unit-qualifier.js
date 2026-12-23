'use strict';
// v3.864 (QA-2, QA review 2026-12-22): getSetFieldUnit read any "5s" in a
// prescription as the set's unit, so the clinical rehab rows "3×10 (5s hold)",
// "3×12 (5s hold)", "3×10, 5s hold" and "3×15/leg (… 3s eccentric lower)" logged
// as seconds ("Log 15 s", a Sec field). A bare count after "×" with a qualifier is
// reps. Real function (sandbox) plus a sweep over every built-in prescription,
// against the previous build's function, and the real cover in Chromium.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { readIndexSource, extractFunction, runSandbox, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-unit-qualifier.js');

const src = readIndexSource();
const unitOf = (code) => { const out = runSandbox(code + '\nwindow.__capture = getSetFieldUnit;', {}); return out; };
function load(code){
  const vm = require('vm'); const ctx = {}; vm.createContext(ctx);
  vm.runInContext(extractFunction(code, 'getSetFieldUnit') + '\nthis.f = getSetFieldUnit;', ctx);
  return ctx.f;
}
const NEW = load(src);
// The rule before this change: the same function without the v3.864 line.
const OLD_SRC = src.replace(/\n  \/\/ v3\.864 \(QA-2\)[^\n]*\n(?:  \/\/[^\n]*\n)*  const heldCount = [^\n]*\n  if\(heldCount[^\n]*return 'reps';\n/, '\n');
if(OLD_SRC === src) throw new Error('anchor: the v3.864 lines were found and removed for the old rule');
const OLD = load(OLD_SRC);
const PRESCRIPTIONS = [...new Set([...src.matchAll(/\bsets:\s*'((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\'/g, "'")).concat([...src.matchAll(/\bsets:\s*"([^"]*)"/g)].map(m => m[1])))];

test('the four rehab rows read reps', (assert)=>{
  for(const s of ['3×10 (5s hold)', '3×12 (5s hold)', '3×10, 5s hold', '3×15/leg (straight-knee, 3s eccentric lower)', '3×15/leg (bent-knee, 3s eccentric lower)'])
    assert.strictEqual(NEW(s), 'reps', s);
});

test('anchor: the old rule read them as seconds, and timed, round and distance rows keep their units', (assert)=>{
  assert.strictEqual(OLD('3×10 (5s hold)'), 'sec', 'anchor: the old rule is really the old one');
  for(const [s, u] of [['3×45s', 'sec'], ['3×20-30s', 'sec'], ['3×30s/side', 'sec'], ['4×30-60s attempts', 'sec'], ['8×2min rounds', 'min'], ['4×2min', 'min'], ['8 rounds', 'rounds'],
    ['4×400m', 'm'], ['3×20yd', 'yd'], ['5×20m', 'm'], ['3×8-10', 'reps'], ['5 breaths', 'breaths'],
    // review: a time written first, a unit in brackets, and one held rep keep the old unit
    ['20-30s ×2/side', 'sec'], ['2 min ×4, 1 min rest', 'min'], ['30s hold ×3 (each side)', 'sec'], ['3×1 (60s hold)', 'sec']])
    assert.strictEqual(NEW(s), u, s);
  // A unit only in brackets ("3×30 (sec)") was never read as one (the old rule needs a digit before it): unchanged too.
  for(const s of ['20-30s ×2/side', '2 min ×4, 1 min rest', '30s hold ×3 (each side)', '3×30 (sec)', '3×20 (yd)', '4×400 (m)', '3×1 (60s hold)']) assert.strictEqual(NEW(s), OLD(s), 'unchanged from the old rule: ' + s);
});

test('sweep: across every built-in prescription, only a bare count with a time in its qualifier changes, and it becomes reps', (assert)=>{
  assert.ok(PRESCRIPTIONS.length > 250, 'anchor: the sweep sees the built-in prescriptions (' + PRESCRIPTIONS.length + ')');
  const changed = PRESCRIPTIONS.filter(s => OLD(s) !== NEW(s));
  for(const s of changed){
    assert.strictEqual(NEW(s), 'reps', s);
    assert.ok(/×\s*\d+(?:\s*[-–]\s*\d+)?\s*(?:\(|\/|,)/.test(s) && /\d\s*(?:s|secs?|min|mins|minutes?)\b/i.test(s), 'a bare count with a time in a qualifier: ' + s);
  }
  assert.ok(changed.includes('3×10 (5s hold)') && changed.some(s => /eccentric lower/.test(s)), 'the rehab rows are among them: ' + JSON.stringify(changed));
  console.log('    changed rows: ' + JSON.stringify(changed));
});

test('Rehab Achilles day 1 in the real app: the cover counts 15 reps and says "Log set", with a Reps field', async (assert)=>{
  const { chromium } = require('playwright');
  const ROOT = __dirname, NS = 'trainingLog_usr1:';
  const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
  const APP_VERSION = src.match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
  const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json'};
  const server = http.createServer((req, res) => { let p = new URL(req.url, 'http://x').pathname; if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p)); fs.readFile(file, (e, b) => { if(e){ res.writeHead(404); return res.end(); } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream'}); res.end(b); }); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02', [NS + 'active-program']: 'medical', [NS + 'medical-style']: 'rehabAchilles',
      [NS + 'active-day:medical:rehabAchilles']: 'd1', [NS + 'active-day:medical']: 'd1', [NS + 'clinical-ack']: '1'});
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    const r = await page.evaluate(() => ({style: activeMedicalStyle, day: activeDay,
      name: (document.querySelector('#upNext .cover-lift-name, #upNext .up-next-name') || {}).textContent || document.getElementById('upNext').innerText.split('\n')[0],
      log: document.getElementById('upNextLog').textContent.trim(),
      repsValue: document.querySelector('#upNext .up-next-field[data-field="reps"] input').value,
      target: document.getElementById('upNextTarget').textContent.trim(),
      repsLabel: document.querySelector('#upNext .up-next-field[data-field="reps"] small').textContent,
      num: document.getElementById('upNextNumeral').textContent.trim()}));
    assert.strictEqual(r.style, 'rehabAchilles', 'anchor: Rehab Achilles');
    assert.ok(/^15/.test(r.num), 'anchor: the cover is on a 15-count row (the heel drop): ' + JSON.stringify(r));
    assert.strictEqual(r.repsLabel, 'Reps', 'a Reps field, not Sec');
    assert.strictEqual(r.repsValue, '15', 'the count is filled, so one tap logs it');
    assert.strictEqual(r.log, 'Log set', 'not "Log 15 s" (nor "Enter reps")');
    assert.strictEqual(r.target, '3×15/leg reps (straight-knee, 3s eccentric lower)', 'review: "reps" before the qualifier, not after it');
    assert.deepStrictEqual(errors, []);
  }finally{ await browser.close(); server.close(); }
});

run();
