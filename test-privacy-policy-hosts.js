'use strict';
// v3.899 (BIZ-16): a privacy policy page, privacy.html, beside index.html. Text only, linked
// from Settings and the README. This keeps it honest as the app changes:
//  1. every https:// host literal in the shipped code (comments excluded) must be classified
//     here as "the app contacts" or "links you open", or the test fails; every "the app
//     contacts" host must be named in privacy.html; the Anthropic part names the health data;
//  2. privacy.html carries no script (analytics, tracking or any other) and loads nothing;
//  3. Settings has exactly one link to privacy.html, beside Export and Delete;
//  4. #email-list names the email provider and its host, and what the list is and isn't.
// Sabotage: a fake 'https://example.org/api' in the source must come out unclassified.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-privacy-policy-hosts.js');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

// What the app itself contacts, and the addresses it only offers as links (or, for the app's
// own address, names in its link-preview tags; it's also where the app's files come from).
const APP_CONTACTS = {
  'api.anthropic.com': 'AI features, with your own key',
  'api.nal.usda.gov': 'USDA food search (USDA_API_BASE)',
  'world.openfoodfacts.org': 'barcode lookup',
  'api.ods.od.nih.gov': 'NIH supplement search (DSLD_API_BASE)',
  'cdn.jsdelivr.net': 'the barcode-scanner library',
  'unpkg.com': 'the barcode-scanner library, if jsDelivr fails',
  'jdabeast5.github.io': "the site that serves the app's own files",
};
const LINKS_YOU_OPEN = {
  'www.youtube.com': 'Watch form video (a search)',
  'www.google.com': 'recipe search links',
  'doi.org': 'research citations',
};
// Not a web address the app reaches: the SVG namespace (http, never fetched).
const IGNORED = new Set(['www.w3.org']);
// The email list's provider (BIZ-16 criterion 4, owner 2026-11-30: Buttondown). Read from
// MKT-14's sign-up form action once that page exists; until then, this constant.
const EMAIL_PROVIDER_HOST = 'buttondown.com';

// The same string-aware comment stripper test-dead-css-sweep.js uses.
function stripJsComments(s){
  let o = '', i = 0, q = null;
  while(i < s.length){
    const c = s[i], n = s[i + 1];
    if(q){ o += c; if(c === '\\'){ o += n; i += 2; continue; } if(c === q) q = null; i++; continue; }
    if(c === '"' || c === "'" || c === '`'){ q = c; o += c; i++; continue; }
    if(c === '/' && n === '/' && s[i - 1] !== ':' && s[i - 1] !== '\\'){ while(i < s.length && s[i] !== '\n') i++; continue; }
    if(c === '/' && n === '*'){ const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; continue; }
    o += c; i++;
  }
  return o;
}
// index.html (HTML comments out; each script's JS comments out) plus the files that ship with it.
function shippedCode(indexHtml){
  const html = indexHtml.replace(/<!--[\s\S]*?-->/g, ' ');
  const pieces = html.split(/(<script[^>]*>[\s\S]*?<\/script>)/);
  let out = pieces.map(p => p.startsWith('<script') ? stripJsComments(p) : p).join('\n');
  for(const f of ['content-exercises.js', 'content-masterclasses.js', 'content-citations.js', 'sw.js']) out += '\n' + stripJsComments(read(f));
  out += '\n' + read('manifest.json');
  return out;
}
const hostsIn = code => new Set([...code.matchAll(/https?:\/\/([a-zA-Z0-9.-]+)/g)].map(m => m[1].toLowerCase()).filter(h => !IGNORED.has(h)));
const unclassified = hosts => [...hosts].filter(h => !(h in APP_CONTACTS) && !(h in LINKS_YOU_OPEN));

const INDEX = read('index.html');
const CODE = shippedCode(INDEX);
const PRIVACY_HTML = read('privacy.html');
const privacyDoc = new JSDOM(PRIVACY_HTML).window.document;
const privacyText = privacyDoc.body.textContent.replace(/\s+/g, ' ');

test('criterion 1: every https:// host in the shipped code is classified; the hosts behind constants and the scanner\'s script are among them', (assert)=>{
  const hosts = hostsIn(CODE);
  console.log('    hosts: ' + [...hosts].sort().join(', '));
  assert.deepStrictEqual(unclassified(hosts), [], 'classify each new host here as "the app contacts" or "links you open" (and name the first in privacy.html)');
  // anchors: what a fetch(-only scan misses, found through constants and the script loader
  for(const [name, host] of [['USDA_API_BASE', 'api.nal.usda.gov'], ['DSLD_API_BASE', 'api.ods.od.nih.gov']]){
    const m = CODE.match(new RegExp(`const ${name} = '(https://[^']+)'`));
    assert.ok(m && new URL(m[1]).host === host, `${name} resolves to ${host}`);
  }
  assert.ok(/'https:\/\/cdn\.jsdelivr\.net\/npm\/@zxing\//.test(CODE) && /'https:\/\/unpkg\.com\/@zxing\//.test(CODE), 'the scanner library\'s two sources');
  for(const h of ['api.anthropic.com', 'world.openfoodfacts.org', 'www.youtube.com', 'doi.org']) assert.ok(hosts.has(h), 'anchor: found ' + h);
});
test('criterion 1 (sabotage built in): a new host in the source comes out unclassified', (assert)=>{
  const sabotaged = shippedCode(INDEX.replace('</script>', "const FAKE_API = 'https://example.org/api';\n</script>"));
  assert.deepStrictEqual(unclassified(hostsIn(sabotaged)), ['example.org']);
  // a host only in a comment doesn't count
  const commented = shippedCode(INDEX.replace('</script>', "// see https://example.net/docs\n</script>"));
  assert.deepStrictEqual(unclassified(hostsIn(commented)), []);
});
test('criterion 1: privacy.html names every host the app contacts, and the Anthropic part names the health data it can send', (assert)=>{
  const missing = Object.keys(APP_CONTACTS).filter(h => !privacyText.includes(h));
  assert.deepStrictEqual(missing, [], 'named in privacy.html');
  const anthropic = privacyDoc.getElementById('anthropic');
  assert.ok(anthropic, 'anchor: the Anthropic section');
  let section = '';
  for(let el = anthropic; el && !(el !== anthropic && /^H[23]$/.test(el.tagName)); el = el.nextElementSibling) section += ' ' + el.textContent;
  section = section.replace(/\s+/g, ' ').toLowerCase();
  for(const w of ['body weight', 'food intake', 'sleep', 'water', 'rpe', 'pain check-ins', 'personal records', 'body measurements', 'health conditions', 'clinical style', 'photos', 'video frames', 'your own key'])
    assert.ok(section.includes(w), 'the Anthropic part names: ' + w);
  // the two that send without a tap on an AI control are flagged as automatic
  assert.match(section, /weekly check-ins[^.]*automatically, when you save the week/);
  assert.match(section, /session note[^.]*automatically, at most once a day/);
});
test('criterion 2: privacy.html has no script tag of any kind and loads nothing from anywhere', (assert)=>{
  assert.strictEqual((PRIVACY_HTML.match(/<script\b/gi) || []).length, 0, 'no script tag');
  assert.strictEqual(privacyDoc.querySelectorAll('script, iframe, img, link[rel~="stylesheet"], link[rel~="preconnect"], object, embed').length, 0);
  assert.strictEqual([...privacyDoc.querySelectorAll('[src], [href]')].filter(el => /^(https?:)?\/\//.test(el.getAttribute('src') || el.getAttribute('href') || '')).length, 0, 'no external address');
  assert.doesNotMatch(PRIVACY_HTML, /\bon[a-z]+\s*=/i, 'no inline handlers');
});
test('criterion 3: Settings has exactly one link to privacy.html, beside Export and Delete, opening a new tab', (assert)=>{
  const doc = new JSDOM(INDEX.replace(/<script[\s\S]*?<\/script>/g, '')).window.document;
  const links = [...doc.querySelectorAll('a[href]')].filter(a => /^privacy\.html(\?|$)/.test(a.getAttribute('href')));
  assert.strictEqual(links.length, 1);
  const a = links[0];
  assert.strictEqual(a.parentElement, doc.getElementById('exportDataBtn').parentElement, 'with the data controls');
  assert.strictEqual(a.parentElement, doc.getElementById('deleteAllDataBtn').parentElement);
  assert.strictEqual(a.textContent.trim(), 'Privacy policy');
  assert.strictEqual(a.getAttribute('href'), 'privacy.html?__diag=1', 'through the pass-through an older service worker honours');
  assert.strictEqual(a.getAttribute('target'), '_blank', 'a new tab: the installed app keeps its place');
  assert.match(a.getAttribute('rel') || '', /noopener/);
  assert.match(read('README.md'), /\[privacy\.html\]\(privacy\.html\)/, 'the README links it');
  assert.match(read('sw.js'), /const PRECACHE_OPTIONAL = \[[^\]]*'\.\/privacy\.html'/, 'precached (optional), so Settings opens it offline');
});
test('criterion 4: #email-list names the provider and its host, and what the list is and isn\'t', (assert)=>{
  const sec = privacyDoc.getElementById('email-list');
  assert.ok(sec, 'anchor: the section');
  let text = '';
  for(let el = sec; el && !(el !== sec && /^H[23]$/.test(el.tagName)); el = el.nextElementSibling) text += ' ' + el.textContent;
  text = text.replace(/\s+/g, ' ');
  assert.ok(text.includes(EMAIL_PROVIDER_HOST), 'the provider host: ' + EMAIL_PROVIDER_HOST);
  assert.match(text, /Buttondown/);
  assert.match(text, /your email address only/i, 'what it holds');
  assert.match(text, /double opt-in/i);
  assert.match(text, /unsubscribe link/i);
  assert.match(text, /open and click tracking are turned off/i);
  assert.match(text, /never in the app/i);
  assert.match(text, /app itself never asks for your email and never contacts this service/i);
});
// review: the real sw.js in Chromium. The policy is served as itself, online and offline, and
// opening it never replaces the app's cached shell (a navigation used to be cached as index.html).
test('criterion 3 (offline): with the real service worker, the policy opens online and offline as itself, and the app still opens offline afterwards', async (assert)=>{
  const http = require('http');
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
    const poll = async (fn, label) => { for(let t = 0; t < 120; t++){ const v = await page.evaluate(fn).catch(() => null); if(v) return v; await page.waitForTimeout(250); } throw new Error('timed out: ' + label); };
    await poll(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, 'worker active');
    await poll(async () => { for(const k of await caches.keys()){ if(await (await caches.open(k)).match('./privacy.html')) return true; } return false; }, 'privacy.html precached');
    await page.reload({waitUntil: 'load'}); // controlled from here on
    await poll(() => !!navigator.serviceWorker.controller, 'controlled');
    const shellIsApp = () => page.evaluate(async () => { for(const k of await caches.keys()){ const r = await (await caches.open(k)).match('./index.html'); if(r) return /const APP_VERSION/.test(await r.text()); } return null; });
    const policy = await context.newPage();
    const linkHref = await page.evaluate(() => document.getElementById('privacyPolicyLink').getAttribute('href'));
    await policy.goto(origin + '/' + linkHref, {waitUntil: 'load'});
    const onlineTitle = await policy.title();
    const shellAfterOnline = await shellIsApp();
    await context.setOffline(true);
    const offPolicy = await context.newPage();
    await offPolicy.goto(origin + '/' + linkHref, {waitUntil: 'load'});
    const offlineH1 = await offPolicy.evaluate(() => (document.querySelector('h1') || {}).textContent || document.body.textContent.slice(0, 60));
    const offApp = await context.newPage();
    await offApp.goto(origin + '/index.html', {waitUntil: 'load'});
    // the app's page, and its script ran (no seeded profile here, so this checks the shell, not first run)
    const appBoots = await offApp.waitForFunction(() => document.title === 'Platestep' && typeof APP_VERSION === 'string' && typeof BOOT_MARKS !== 'undefined' && !!BOOT_MARKS.scriptEnd, null, {timeout: 30000}).then(() => true, () => false);
    const r = {onlineTitle, shellAfterOnline, offlineH1, appBoots};
    console.log('    ' + JSON.stringify(r));
    assert.match(r.onlineTitle, /privacy policy/i, 'online: the policy');
    assert.strictEqual(r.shellAfterOnline, true, 'the cached shell is still the app after opening the policy');
    assert.strictEqual(r.offlineH1, 'Platestep privacy policy', 'offline: the policy, not the app');
    assert.strictEqual(r.appBoots, true, 'offline: the app still opens');
  }finally{ await browser.close(); server.close(); }
});
test('review: under an older service worker (before v3.899, which stores every navigation as the shell), the link\'s address passes through, so the policy is never stored as the app', async (assert)=>{
  const http = require('http');
  const { chromium } = require('playwright');
  // The older worker: today's sw.js without its privacy branch, as every version before v3.899 was.
  const current = read('sw.js');
  const i = current.indexOf('  // v3.899 (BIZ-16): the privacy policy is a page of its own'), j = current.indexOf('    return;\n  }\n', i) + '    return;\n  }\n'.length;
  const OLD_SW = (current.slice(0, i) + current.slice(j)).replace(/const VERSION = '[^']*'/, "const VERSION = '3.898'");
  const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'};
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(__dirname, path.normalize(p));
    if(!file.startsWith(__dirname + path.sep) || !fs.existsSync(file)){ res.writeHead(404); res.end(); return; }
    const buf = path.basename(file) === 'sw.js' ? Buffer.from(OLD_SW) : fs.readFileSync(file);
    res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf);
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
    await poll(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, 'old worker active');
    await page.reload({waitUntil: 'load'});
    await poll(() => !!navigator.serviceWorker.controller, 'controlled');
    const shellIsApp = () => page.evaluate(async () => { for(const k of await caches.keys()){ const r = await (await caches.open(k)).match('./index.html'); if(r && !/const APP_VERSION/.test(await r.text())) return false; } return true; });
    const href = await page.evaluate(() => document.getElementById('privacyPolicyLink').getAttribute('href'));
    const viaLink = await context.newPage();
    await viaLink.goto(origin + '/' + href, {waitUntil: 'load'});
    await page.waitForTimeout(300);
    const afterLink = await shellIsApp();
    // anchor: the plain address, under that worker, is stored as the app (what the link avoids)
    const plain = await context.newPage();
    await plain.goto(origin + '/privacy.html', {waitUntil: 'load'});
    await page.waitForTimeout(300);
    const afterPlain = await shellIsApp();
    const r = {href, title: await viaLink.title(), afterLink, afterPlain};
    console.log('    ' + JSON.stringify(r));
    assert.strictEqual(r.afterPlain, false, 'anchor: under the older worker the plain address is stored as the app');
    assert.match(r.title, /privacy policy/i, 'the link opens the policy');
    assert.strictEqual(r.afterLink, true, 'the link\'s address leaves the app\'s cached copy alone');
  }finally{ await browser.close(); server.close(); }
});
run();
