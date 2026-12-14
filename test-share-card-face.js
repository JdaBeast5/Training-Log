'use strict';
// v3.804 (MKT-24, owner 2026-12-13: "the font looks like the old font"): share
// cards draw their numerals at the app's 68% width. They asked for
// `800 condensed ...px Archivo`; iOS canvas ignores the keyword and drew
// Archivo at full width (the owner's "9": ~182 px wide, Chromium's normal
// width 186). Now the cards name "Archivo Display", the same file registered
// as a face whose only stretch is 68%.
//
// Real app in Chromium (Playwright): the card font (the bib's 330px numeral,
// read from the real display() helper's string) drawing "9" on a canvas is
// within 5% of the app's own 68% numeral (a DOM span in --font-display at
// font-stretch:68%), and clearly narrower than Archivo at normal width.
// Chromium honours `condensed` (75%), so this proves the face, not iOS: the
// owner checks a shared card on the iPhone.
// Sabotage: register the face without font-stretch:68%, and it fails.
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-share-card-face.js');

const ROOT = __dirname;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};
const TABS = [['today', 'todayView'], ['log', 'logView'], ['history', 'historyView'], ['care', 'careView'], ['coach', 'coachView']];
const OPEN = [{width: 951, height: 669}, {width: 1024, height: 768}];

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
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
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
let shared = null;
async function open(viewport){
  if(!shared){
    const { chromium } = require('playwright');
    const server = await serve();
    shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`};
  }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport, deviceScaleFactor: 1, hasTouch: true, isMobile: false, colorScheme: 'light',
    reducedMotion: 'no-preference', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => {
    try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
      sessionStorage.setItem('launch-played', '1'); }catch(e){}
  }, seed());
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await settle(page);
  page.cdp = await context.newCDPSession(page);
  await page.cdp.send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  page.done = () => context.close();
  return page;
}
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// The real helper's string, as every card sets it.
const HELPERS = [...SRC.matchAll(/const display = \(px\)=>\{ ctx\.font = `([^`]+)`; \};/g)].map(m => m[1]);

test('both cards\' display helpers draw "9" at the app\'s 68% width, not normal width', async (assert)=>{
  assert.strictEqual(HELPERS.length, 2, 'anchor: drawBibCard\'s and drawStoryCard\'s helpers');
  for(const tpl of HELPERS){
  assert.ok(/\$\{px\}/.test(tpl) && !/condensed/.test(tpl) && !/, Archivo,/.test(tpl), 'a px template with no keyword and no full-width fallback: ' + tpl);
  const page = await open({width: 402, height: 874});
  try{
    const m = await page.evaluate(async tpl => {
      const px = 330, font = tpl.replace('${px}', String(px));
      await document.fonts.load(font);
      await document.fonts.load(`800 ${px}px Archivo`);
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = font; const card = ctx.measureText('9').width;
      ctx.font = `800 ${px}px Archivo`; const normal = ctx.measureText('9').width;
      const span = document.createElement('span');
      span.textContent = '9';
      span.style.cssText = `position:absolute; left:0; top:0; white-space:nowrap; font-family:var(--font-display); font-stretch:68%; font-weight:800; font-size:${px}px;`;
      document.body.appendChild(span);
      const app = span.getBoundingClientRect().width; span.remove();
      return {font, card, normal, app, loaded: document.fonts.check(font)};
    }, tpl);
    assert.ok(m.loaded, 'the "Archivo Display" face loads: ' + m.font);
    assert.ok(Math.abs(m.card - m.app) / m.app <= 0.05, `card "9" ${m.card.toFixed(1)}px vs the app's 68% ${m.app.toFixed(1)}px`);
    assert.ok(m.card < m.normal * 0.85, `card "9" ${m.card.toFixed(1)}px vs normal width ${m.normal.toFixed(1)}px`);
    assert.deepStrictEqual(page.errors, []);
  } finally { await page.done(); }
  }
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
