'use strict';
// v3.904 (MKT-14, owner yes 2026-11-08, D8; "Build the landing page without the sign-up form for
// now", 2026-12-24, relayed): about.html, a static page beside the app for people who haven't
// tried it: the promise, what it does, install steps and the privacy facts. Checked:
//  1. it parses, and its <title> and first heading carry APP_NAME (read from index.html);
//  2. nothing loads from another host, and there's no script at all;
//  3. one link to the app (index.html) and one to privacy.html;
//  4. sw.js doesn't precache it, and passes a visit straight through (never the app's shell);
//  5. none of the retired "free" phrasings, and the promise is BIZ-35's sentence exactly;
//  (6, the email form, waits for the owner's endpoint: MKT-14b. Until then, no form, and a seam.)
// Sabotage: a Google Fonts <link> fails 2; "Free, no ads" in the hero fails 5.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-landing-page.js');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

const INDEX = read('index.html');
const ABOUT = read('about.html');
const doc = new JSDOM(ABOUT).window.document;
const APP_NAME = INDEX.match(/const APP_NAME = '([^']+)'/)[1];
// BIZ-35's promise, as the README states it (the source every surface quotes).
const PROMISE = read('README.md').split('\n').find(l => l.startsWith('Programs built on published research'));

test('criterion 1: about.html parses; its <title> and first heading carry the app\'s name', (assert)=>{
  assert.ok(APP_NAME && PROMISE, 'anchor: APP_NAME and the promise found');
  assert.ok(doc.title.includes(APP_NAME), 'title: ' + doc.title);
  const h = doc.querySelector('h1, h2, h3');
  assert.ok(h && h.tagName === 'H1' && h.textContent.includes(APP_NAME), 'first heading: ' + (h && h.textContent));
});
test('criterion 2: nothing from another host, and no script of any kind', (assert)=>{
  const external = [...doc.querySelectorAll('script[src], link[href], img[src], iframe, source[src]')]
    .filter(el => /^(https?:)?\/\//i.test(el.getAttribute('src') || el.getAttribute('href') || ''));
  assert.deepStrictEqual(external.map(el => el.outerHTML), [], 'no outside resource');
  assert.strictEqual(doc.querySelectorAll('script').length, 0, 'no script (so no analytics or tracking)');
  assert.doesNotMatch(ABOUT, /@import|url\(\s*['"]?https?:/i, 'no outside resource from CSS');
  assert.doesNotMatch(ABOUT, /\bon[a-z]+\s*=/i, 'no inline handlers');
});
test('criterion 3: one link to the app and one to the privacy policy', (assert)=>{
  const hrefs = [...doc.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
  assert.strictEqual(hrefs.filter(h => h === 'index.html').length, 1, 'the app');
  assert.strictEqual(hrefs.filter(h => /^privacy\.html(\?|$)/.test(h)).length, 1, 'the privacy policy');
  // review: through the pass-through an older service worker honours, as Settings links it
  assert.ok(hrefs.includes('privacy.html?__diag=1'), 'the privacy link passes an older worker');
  assert.match(read('README.md'), /\(https:\/\/jdabeast5\.github\.io\/Training-Log\/about\.html\?__diag=1\)/, 'the README links the page itself, past an older worker');
});
test('criterion 4: sw.js doesn\'t precache it', (assert)=>{
  const sw = read('sw.js');
  const lists = [...sw.matchAll(/const PRECACHE_[A-Z]+ = \[([\s\S]*?)\];/g)].map(m => m[1]);
  assert.ok(lists.length >= 2, 'anchor: both precache lists');
  for(const l of lists) assert.doesNotMatch(l, /about\.html/);
});
test('criterion 5: none of the retired "free" phrasings; the promise is BIZ-35\'s sentence, exactly', (assert)=>{
  const text = doc.body.textContent.replace(/\s+/g, ' ');
  for(const p of ['Free, no ads', 'the whole app is free', 'every built-in program is free', 'everything on your phone is free'])
    assert.strictEqual((text.toLowerCase().match(new RegExp(p.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length, 0, 'not: ' + p);
  assert.ok(text.includes(PROMISE), 'the promise, word for word');
  // the words marketing.md rules out of public copy
  for(const w of [/\bsafe\b/i, /injury-free/i, /\brehab/i, /\bprevents?\b/i, /\btreats?\b/i, /AI coach/i, /proven results/i])
    assert.doesNotMatch(text, w, 'not in public copy: ' + w);
});
test('criterion 6 deferred (owner, 2026-12-24): no form or field yet, and the seam where MKT-14b puts it', (assert)=>{
  assert.strictEqual(doc.querySelectorAll('form, input, textarea, select, button').length, 0, 'no form until the owner\'s endpoint');
  assert.match(ABOUT, /<!-- MKT-14b \(seam\): the email sign-up form goes here/);
  assert.doesNotMatch(doc.body.textContent, /email list|newsletter|subscribe|sign up (for|to) (our|the|email)/i, 'the page offers no list it doesn\'t have');
  // landing-page.md §3 and MKT-12: competitor names live only on compare.html
  assert.doesNotMatch(doc.body.textContent, /\b(Strong|Hevy|Fitbod|JEFIT|MyFitnessPal)\b/, 'no competitor names on the landing page');
  // the owner's slogan as the heading (landing-page.md §2.1), with the facts line
  assert.match(doc.querySelector('h1').textContent, /Plate by plate, step by step\./);
  assert.match(doc.body.textContent, /No ads · No account · Your log stays on your phone/);
});
test('criterion 4 (real service worker): a visit to about.html is passed through, never stored as the app', async (assert)=>{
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
    const about = await context.newPage();
    await about.goto(origin + '/about.html', {waitUntil: 'load'});
    await page.waitForTimeout(300);
    const r = await page.evaluate(async () => {
      let shellIsApp = true, aboutCached = false;
      for(const k of await caches.keys()){
        const c = await caches.open(k);
        const s = await c.match('./index.html'); if(s && !/const APP_VERSION/.test(await s.text())) shellIsApp = false;
        if(await c.match('./about.html', {ignoreSearch: true})) aboutCached = true;
      }
      return {shellIsApp, aboutCached};
    });
    r.title = await about.title();
    console.log('    ' + JSON.stringify(r));
    assert.match(r.title, /Platestep/, 'anchor: the page opened');
    assert.strictEqual(r.shellIsApp, true, 'the app\'s cached copy is still the app');
    assert.strictEqual(r.aboutCached, false, 'and the page isn\'t cached at all');
  }finally{ await browser.close(); server.close(); }
});
run();
