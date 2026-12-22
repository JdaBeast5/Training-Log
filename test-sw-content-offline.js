'use strict';
// v3.858 (ENG-4; owner "Save them", 2026-12-22): the three content files
// (content-masterclasses/citations/exercises.js) are precached as essential and
// served network-first with the shell. Before, they were cache-first and not
// precached: while an update waited, the new shell ran with the old build's
// content, and after the update activated an offline start failed
// ("POSE_DETAILS is not defined"). Checked with the REAL sw.js in Chromium
// (service workers on): build A, then build B (a new VERSION and marked content),
// then offline.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-sw-content-offline.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
let BUILD = 'A';
function body(file){
  let buf = fs.readFileSync(file);
  const base = path.basename(file);
  if(BUILD === 'B' && (base === 'sw.js' || base === 'index.html')){
    buf = Buffer.from(buf.toString('utf8').replace(/const VERSION = '[^']*'/, "const VERSION = '9.999'").replace(/const APP_VERSION = '[^']*'/, "const APP_VERSION = '9.999'"));
  }
  if(base === 'content-exercises.js') buf = Buffer.concat([buf, Buffer.from(`\nwindow.__contentBuild = '${BUILD}';\n`)]);
  return buf;
}
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep) || !fs.existsSync(file)){ res.writeHead(404); res.end(); return; }
    // Like GitHub Pages (max-age=600) for the content files, so a stale HTTP-cache copy can't hide.
    const cc = /^content-[a-z]+\.js$/.test(path.basename(file)) ? 'max-age=600' : 'no-store';
    res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': cc});
    res.end(body(file));
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
// waitForFunction doesn't await an async predicate (a Promise is truthy): poll with evaluate.
async function poll(page, fn, label, ms = 20000){
  const end = Date.now() + ms;
  for(;;){ const v = await page.evaluate(fn).catch(() => null); if(v) return v; if(Date.now() > end) throw new Error('timed out: ' + label); await page.waitForTimeout(200); }
}
const booted = page => page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});

// mode 'button': the user taps Reload now online, then goes offline.
// mode 'closed': the app is closed while the update waits and opened again offline,
// so the new build's content can only come from its install (the precache).
async function scenario(assert, mode){
  const { chromium } = require('playwright');
  BUILD = 'A';
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'allow', reducedMotion: 'reduce'});
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'weekly-recap-seen']: '2026-11-02'});
    await context.addInitScript(s => { try{ if(!localStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); localStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    let page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await booted(page);
    await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, 'worker A active');
    // The install's entries land a moment after the worker reports active: poll for them.
    const LIST = async () => { const out = []; for(const k of await caches.keys()){ const c = await caches.open(k); for(const r of await c.keys()) out.push(k + ':' + new URL(r.url).pathname.split('/').pop()); } return out; };
    const WANT = ['content-masterclasses.js', 'content-citations.js', 'content-exercises.js'];
    let precached = [];
    for(let t = 0; t < 80 && !WANT.every(f => precached.some(e => e.endsWith(':' + f))); t++){ await page.waitForTimeout(250); precached = await page.evaluate(LIST); }
    for(const f of WANT) assert.ok(precached.includes('training-log-v' + APP_VERSION + ':' + f), f + ' is precached in this build\'s cache (' + precached.join(', ') + ')');

    // Deploy build B. The new worker installs and waits; the page reloads online.
    // A relaunch, not an in-tab reload: a fresh tab has no in-memory copy of the
    // old content, only the HTTP disk cache (max-age=600) the worker has to get past.
    BUILD = 'B';
    await page.close();
    page = await context.newPage();
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'}); await booted(page);
    await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.waiting); }, 'worker B waiting');
    const online = await page.evaluate(() => ({app: APP_VERSION, content: window.__contentBuild}));
    assert.deepStrictEqual(online, {app: '9.999', content: 'B'}, 'the shell and its content are the same build while the update waits');

    if(mode === 'button'){
      // "Reload now" (the app's own banner): the waiting worker takes over, the old
      // cache is deleted, and the page reloads onto build B. Then the device goes offline.
      await page.waitForSelector('#updateReloadBtn', {timeout: 20000});
      await Promise.all([page.waitForEvent('load', {timeout: 20000}), page.click('#updateReloadBtn')]);
      await booted(page);
      await poll(page, async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active && !r.waiting) && (await caches.keys()).filter(k => /^training-log-v/.test(k)).length === 1; }, 'worker B active, old cache gone');
      await page.waitForTimeout(500);
    }
    await context.setOffline(true);
    errors.length = 0;
    if(mode === 'button') await page.reload({waitUntil: 'load'});
    else{
      // The last tab closes, so the waiting worker activates (and deletes the old cache).
      await page.close(); await new Promise(r => setTimeout(r, 1500));
      page = await context.newPage();
      page.on('pageerror', e => errors.push(String(e.message || e)));
      await page.goto(origin + '/index.html', {waitUntil: 'load'}).catch(() => {});
    }
    await booted(page);
    const offline = await page.evaluate(() => ({app: APP_VERSION, content: window.__contentBuild, today: (()=>{ const v = document.getElementById('todayView'); return !!v && v.offsetHeight > 0 && v.innerText.trim().length > 0; })(), caches: null}));
    offline.caches = await page.evaluate(async () => (await caches.keys()).filter(k => /^training-log-v/.test(k)));
    assert.deepStrictEqual(offline.caches, ['training-log-v9.999'], 'anchor: only the new build\'s cache is left');
    assert.strictEqual(offline.app, '9.999');
    assert.strictEqual(offline.content, 'B', 'offline, the content comes from the new build\'s cache');
    assert.strictEqual(offline.today, true, 'Today renders offline');
    assert.deepStrictEqual(errors, [], 'no boot error offline (was "POSE_DETAILS is not defined")');
    await context.close();
  }finally{ await browser.close(); server.close(); }
}

test('an update: online the shell and its content come from the same build; after "Reload now", offline, the app still starts', assert => scenario(assert, 'button'));
test('an update waits, the app is closed and reopened offline: the new build starts with its own precached content', assert => scenario(assert, 'closed'));

run();
