'use strict';
// v3.893 (UXR-8, owner pick 2026-12-22, relayed): one motion vocabulary for sheets. The
// vision's tokens (--dur-sheet 420 ms, --ease-drawer) were unused; the set sheet rose on
// Material ease and the others bounced on --ease-spring. Every bottom sheet now moves on
// transform var(--dur-sheet) var(--ease-drawer), and --ease-spring is retired. Chromium.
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



const { test, run } = makeRunner('test-motion-tokens.js');
const SHEETS = ['.set-sheet', '.sub-modal-sheet', '.calendar-modal-sheet', '.coach-fab-panel', '.settings-panel'];
const probe = page => page.evaluate(sels => sels.map(sel => { const el = document.querySelector(sel); if(!el) return {sel, missing: true};
  const cs = getComputedStyle(el), props = cs.transitionProperty.split(',').map(x => x.trim()), durs = cs.transitionDuration.split(',').map(x => x.trim()), fns = cs.transitionTimingFunction.split(/,(?![^(]*\))/).map(x => x.trim());
  const i = props.indexOf('transform'); return {sel, dur: durs[i], fn: fns[i]}; }), SHEETS);

test('UXR-8 criterion 2: every bottom sheet\'s transform transition is 420 ms on the drawer curve (402 px, the phone layout)', async (assert)=>{
  const r = await app({motion: 'no-preference'}, probe);
  console.log('    ' + JSON.stringify(r));
  for(const x of r){
    assert.ok(!x.missing, x.sel + ' is in the page');
    assert.strictEqual(x.dur, '0.42s', x.sel + ' duration');
    assert.strictEqual(x.fn, 'cubic-bezier(0.32, 0.72, 0, 1)', x.sel + ' curve');
  }
});

test('UXR-8 criterion 1: no rule in the stylesheet uses var(--ease-spring), and the token is gone', async (assert)=>{
  const r = await app({motion: 'no-preference'}, page => page.evaluate(() => {
    const hits = []; let token = '';
    const walk = rules => { for(const rule of rules){ if(rule.cssRules) walk(rule.cssRules); if(rule.style){ if(/var\(--ease-spring\)/.test(rule.style.cssText)) hits.push(rule.selectorText); if(rule.selectorText === ':root' && rule.style.getPropertyValue('--ease-spring')) token = rule.style.getPropertyValue('--ease-spring'); } } };
    for(const sh of document.styleSheets){ try{ walk(sh.cssRules); }catch(e){} }
    return {hits, token, computed: getComputedStyle(document.documentElement).getPropertyValue('--ease-spring').trim()};
  }));
  assert.deepStrictEqual(r.hits, [], 'rules on the spring');
  assert.strictEqual(r.computed, '', 'the token is retired');
});

test('UXR-8 criterion 3: under Reduce Motion the sheets move instantly', async (assert)=>{
  const r = await app({}, probe);
  for(const x of r) assert.ok(parseFloat(x.dur) <= 0.01, x.sel + ': ' + x.dur);
});

test('UXR-8 review: the overlays that hold a sheet stay visible until its 420 ms close ends (their visibility waits --dur-sheet)', async (assert)=>{
  const r = await app({motion: 'no-preference'}, page => page.evaluate(() => ['.sub-modal-overlay', '.settings-modal', '.coach-fab-modal', '.calendar-modal-overlay'].map(sel => {
    const cs = getComputedStyle(document.querySelector(sel)), props = cs.transitionProperty.split(',').map(x => x.trim()), delays = cs.transitionDelay.split(',').map(x => x.trim());
    return {sel, delay: delays[props.indexOf('visibility')]}; })));
  for(const x of r) assert.strictEqual(x.delay, '0.42s', x.sel + ': ' + JSON.stringify(x));
});

run();
