'use strict';
// v3.927 (UX-134): resting, Today's cover is the deep rest field, but the strip
// behind the clock (.status-scrim) stayed the bright --spot, a bright band over
// the dark field (seen at the Duo's 82pt top inset). Now, resting, the strip is
// --spot-deep too; not resting it stays --spot; Quiet keeps --surface-1.
// Chromium (jsdom can't resolve :has), the harness's fixture (a red day), the
// Duo upright 669x869 with an 82pt top inset:
//  1. Not resting: the strip is the cover's field. Resting: the strip's pixel
//     (334, 40) equals the field's (334, 200), and its colour is --spot-deep.
//  2. Quiet, resting: the strip stays --surface-1.
//  3. Sabotage (a served copy without :has(...)): not resting, the strip is no
//     longer the bright field, and 1 fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-status-scrim-rest.js');

const ROOT = __dirname;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};

function seed(){
  const s = {};
  for(const [k, v] of Object.entries(FIX)) s[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  s[NS + 'active-view'] = 'today';
  s[NS + 'weekly-recap-seen'] = '2026-11-02';
  s[NS + 'week-streak-last-celebrated'] = '8';
  return s;
}
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
      res.end(path.basename(file) === 'index.html' && TRANSFORM ? Buffer.from(TRANSFORM(buf.toString('utf8'))) : buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
let TRANSFORM = null;
// The harness's settle: the DOM quiet for 400 ms (at most 8 s), fonts loaded, animations finished.
async function settle(page){
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(resolve => {
    let timer = null;
    const done = () => { obs.disconnect(); clearTimeout(cap); resolve(); };
    const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 400); });
    obs.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
    timer = setTimeout(done, 400);
    const cap = setTimeout(done, 8000);
  }));
  await page.evaluate(() => { for(const a of document.getAnimations()){ try{ a.finish(); }catch(e){} } });
}

const zlib = require('zlib');
function pixel(png){
  let i = 8, idat = [];
  while(i < png.length){ const len = png.readUInt32BE(i), type = png.toString('ascii', i + 4, i + 8); if(type === 'IDAT') idat.push(png.slice(i + 8, i + 8 + len)); i += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  return [raw[1], raw[2], raw[3]];
}
const near = (a, b, tol = 3) => a.every((v, k) => Math.abs(v - b[k]) <= tol);
let shared = null;
async function open(scheme, storage = {}){
  if(!shared){ const { chromium } = require('playwright'); const server = await serve(); shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`}; }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: {width: 669, height: 869}, deviceScaleFactor: 1, hasTouch: true, colorScheme: scheme, reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} },
    {...seed(), ...Object.fromEntries(Object.entries(storage).map(([k, v]) => [NS + k, v]))});
  const page = await context.newPage();
  await (await context.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 82, right: 0, bottom: 34, left: 0}});
  page.errors = []; page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  page.done = () => context.close();
  return page;
}
const READ = () => {
  const tok = v => { const t = document.createElement('div'); t.style.color = v; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; };
  const scrim = document.querySelector('.status-scrim'), card = document.getElementById('upNext');
  return {scrim: getComputedStyle(scrim).backgroundColor, h: scrim.getBoundingClientRect().height, field: getComputedStyle(card).backgroundColor,
    resting: card.classList.contains('is-resting'), red: document.body.classList.contains('day-red'), quiet: document.body.classList.contains('cover-quiet'),
    spot: tok('var(--spot)'), deep: tok('var(--spot-deep)'), surface1: tok('var(--surface-1)')};
};
async function rest(page){ await page.click('#upNextLog'); await page.waitForTimeout(700); await page.evaluate(() => window.scrollTo(0, 0)); await settle(page); }
const px = async (page, x, y) => pixel(await page.screenshot({clip: {x, y, width: 1, height: 1}}));

test('1: not resting the strip is the bright field; resting it is the deep rest field, pixel for pixel, dark and light', async assert => {
  for(const scheme of ['dark', 'light']){
    const page = await open(scheme);
    const a = await page.evaluate(READ);
    assert.ok(a.red && !a.resting && a.h >= 81, scheme + ': anchor, a red day, ready, an 82pt strip');
    assert.strictEqual(a.scrim, a.spot, scheme + ': ready, the strip is --spot');
    await rest(page);
    const b = await page.evaluate(READ);
    assert.ok(b.resting, scheme + ': anchor, resting');
    assert.strictEqual(b.scrim, b.deep, scheme + ': resting, the strip is --spot-deep');
    assert.notStrictEqual(b.deep, b.spot, scheme + ': anchor, the two differ');
    assert.ok(near(await px(page, 334, 40), await px(page, 334, 200)), `${scheme}: the strip (334, 40) ${await px(page, 334, 40)} is the field (334, 200) ${await px(page, 334, 200)}`);
    assert.deepStrictEqual(page.errors, []);
    await page.done();
  }
});

test('2: Quiet, resting, the strip stays --surface-1', async assert => {
  const page = await open('dark', {'cover-style': 'quiet'});
  await rest(page);
  const q = await page.evaluate(READ);
  assert.ok(q.quiet && q.resting, 'anchor: Quiet, resting');
  assert.strictEqual(q.scrim, q.surface1);
  await page.done();
});

test('3 (sabotage): without :has(#upNext.is-resting), the ready strip is no longer the bright field', async assert => {
  const rule = 'body.today-cover:not(.cover-quiet):has(#upNext.is-resting) .status-scrim{';
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  TRANSFORM = t => t.replace(rule, 'body.today-cover:not(.cover-quiet) .status-scrim{');
  try{ // the anchor inside, so a failure still closes the browser and server
    assert.strictEqual(html.split(rule).length - 1, 1, 'anchor: one rule');
    const page = await open('dark');
    const a = await page.evaluate(READ);
    assert.ok(!a.resting, 'anchor: ready');
    assert.notStrictEqual(a.scrim, a.spot, 'criterion 1\'s ready check fails');
    await page.done();
  }finally{ TRANSFORM = null; if(shared){ await shared.browser.close(); shared.server.close(); shared = null; } }
});

run();
