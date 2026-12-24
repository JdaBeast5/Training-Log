'use strict';
// v3.905 (MKT-12, owner yes 2026-11-08, D6: one dated, sourced comparison page): compare.html,
// beside about.html and linked from it. Checked:
//  1. it parses and has one comparison table; every body row that names another app has a
//     <time datetime> and an https link; every competitor cell carries its own dated source;
//  2. nothing loads from another host, and there's no script;
//  3. about.html links it once;
//  4. the app's own descriptions (manifest, meta description, og: tags) name neither app;
//  plus: not precached, and the real service worker passes it through (never the app's shell).
// Sabotage: drop one row's <time>, and 1 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-compare-page.js');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const COMPARED = ['Strong', 'Hevy'];
const PAGE = read('compare.html');
const doc = new JSDOM(PAGE).window.document;

test('criterion 1: one comparison table; every row naming another app, and every competitor cell, has a date and an https source', (assert)=>{
  const tables = doc.querySelectorAll('table');
  assert.strictEqual(tables.length, 1, 'one table');
  const head = [...tables[0].querySelectorAll('thead th')].map(th => th.textContent.trim());
  assert.deepStrictEqual(head.slice(1), ['Platestep', ...COMPARED], 'anchor: the columns');
  const rows = [...tables[0].querySelectorAll('tbody tr')];
  assert.ok(rows.length >= 6, 'anchor: the card\'s six rows (price, free tier, progression, per-muscle volume, CSV, account): ' + rows.length);
  for(const tr of rows){
    const label = tr.querySelector('th').textContent.trim();
    if(COMPARED.some(n => tr.textContent.includes(n)) || tr.querySelectorAll('td').length > 1){
      assert.ok(tr.querySelector('time[datetime]'), label + ': a date');
      assert.ok(tr.querySelector('a[href^="https://"]'), label + ': a source');
    }
    // each competitor's cell names its own date and its own app's page
    const cells = [...tr.querySelectorAll('td')].slice(1);
    cells.forEach((td, k) => {
      const t = td.querySelector('time[datetime]'), a = td.querySelector('a[href^="https://"]');
      assert.ok(t && /^\d{4}-\d{2}-\d{2}$/.test(t.getAttribute('datetime')), `${label}, ${COMPARED[k]}: a dated check`);
      assert.ok(a && a.textContent.includes(COMPARED[k]), `${label}, ${COMPARED[k]}: its own page`);
    });
  }
  assert.ok(doc.querySelector('.meta time[datetime]'), 'a "Checked on" date at the top');
});
test('criterion 2: nothing from another host, and no script', (assert)=>{
  const external = [...doc.querySelectorAll('script[src], link[href], img[src], iframe, source[src]')]
    .filter(el => /^(https?:)?\/\//i.test(el.getAttribute('src') || el.getAttribute('href') || ''));
  assert.deepStrictEqual(external.map(el => el.outerHTML), []);
  assert.strictEqual(doc.querySelectorAll('script').length, 0);
  assert.doesNotMatch(PAGE, /@import|url\(\s*['"]?https?:/i);
  assert.doesNotMatch(PAGE, /\bon[a-z]+\s*=/i);
});
test('criterion 3: about.html links it, once (past an older service worker, as its other links)', (assert)=>{
  const about = new JSDOM(read('about.html')).window.document;
  const links = [...about.querySelectorAll('a[href]')].filter(a => /^compare\.html(\?|$)/.test(a.getAttribute('href')));
  assert.strictEqual(links.length, 1);
  assert.strictEqual(links[0].getAttribute('href'), 'compare.html?__diag=1');
});
test('review: every link into the app\'s origin but the app itself carries ?__diag=1 (past an older service worker), on both pages', (assert)=>{
  for(const f of ['compare.html', 'about.html']){
    const d = new JSDOM(read(f)).window.document;
    const local = [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => !/^(https?:)?\/\//.test(h) && !h.startsWith('mailto:') && !h.startsWith('#')); // an in-page anchor doesn't navigate
    assert.ok(local.length >= 2, 'anchor: ' + f + ' has local links');
    for(const h of local) if(h !== 'index.html') assert.match(h, /\?__diag=1$/, f + ': ' + h);
  }
});
test('criterion 4: the app\'s own descriptions name neither compared app', (assert)=>{
  const manifest = JSON.parse(read('manifest.json'));
  const index = new JSDOM(read('index.html').replace(/<script[\s\S]*?<\/script>/g, '')).window.document;
  const texts = [manifest.description || '', manifest.name || '', manifest.short_name || '',
    ...[...index.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')].map(m => m.getAttribute('content') || '')];
  assert.ok(texts.filter(Boolean).length >= 3, 'anchor: the descriptions found');
  for(const n of COMPARED) assert.strictEqual(texts.filter(t => new RegExp(`\\b${n}\\b`).test(t)).length, 0, 'not in the app\'s descriptions: ' + n);
});
test('not precached; the real service worker passes it through, so it\'s never stored as the app', async (assert)=>{
  for(const l of [...read('sw.js').matchAll(/const PRECACHE_[A-Z]+ = \[([\s\S]*?)\];/g)].map(m => m[1])) assert.doesNotMatch(l, /compare\.html/);
  const { chromium } = require('playwright');
  const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'};
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(__dirname, path.normalize(p));
    if(!file.startsWith(__dirname + path.sep) || !fs.existsSync(file)){ res.writeHead(404); res.end(); return; }
    res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(fs.readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try{
    const context = await browser.newContext({serviceWorkers: 'allow', reducedMotion: 'reduce'});
    await context.addInitScript(() => { try{ sessionStorage.setItem('launch-played', '1'); }catch(e){} });
    const page = await context.newPage();
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    const poll = async (fn, label) => { for(let t = 0; t < 160; t++){ const v = await page.evaluate(fn).catch(() => null); if(v) return v; await page.waitForTimeout(250); } throw new Error('timed out: ' + label); };
    await poll(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, 'worker active');
    await page.reload({waitUntil: 'load'});
    await poll(() => !!navigator.serviceWorker.controller, 'controlled');
    const cmp = await context.newPage();
    await cmp.goto(origin + '/compare.html', {waitUntil: 'load'});
    await page.waitForTimeout(300);
    const r = await page.evaluate(async () => {
      let shellIsApp = true, cached = false;
      for(const k of await caches.keys()){ const c = await caches.open(k); const s = await c.match('./index.html'); if(s && !/const APP_VERSION/.test(await s.text())) shellIsApp = false; if(await c.match('./compare.html', {ignoreSearch: true})) cached = true; }
      return {shellIsApp, cached};
    });
    r.title = await cmp.title();
    console.log('    ' + JSON.stringify(r));
    assert.match(r.title, /compared/, 'anchor: the page opened');
    assert.deepStrictEqual({shellIsApp: r.shellIsApp, cached: r.cached}, {shellIsApp: true, cached: false});
  }finally{ await browser.close(); server.close(); }
});
run();
