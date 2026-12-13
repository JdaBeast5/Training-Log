'use strict';
// v3.797 (UX-112, owner A 2026-12-13): the rest band is a track under the rest
// numeral. Real app in Chromium (Playwright), on the visual harness's fixture
// and frozen clock, resting with 2:30 left of 4:00 (the harness's tday-rest
// state: rest-timer-state ends 150 s after the frozen now, total 240).
//  5. 402x874: the track's top is 8-24 px under the rest numeral; it is the
//     cover's content width (±1 px); the lit part is 0.625 of it (±0.01).
//  6. The fill against the track composited on the rest field holds ≥ 3:1 on
//     red, blue, green and yellow days and on Quiet, dark and light (the day
//     ink is the body's day-* class, as applyDayInk sets it).
//  7. +30 s and Skip rest are fully above the tab bar at 402x874 and 466x678,
//     and are what a tap at their centres hits.
//  8. Unfolded (951x669), the track lies inside the cover's padding box.
// Sabotage: put #coverDrain back at the top of #upNext and criterion 5 fails;
// fill it with var(--spot) and criterion 6 fails (blue: 1.03:1).
const fs = require('fs'), path = require('path'), http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-rest-track-layout.js');

const ROOT = __dirname;
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const NS = 'trainingLog_usr1:';
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};

function seed(quiet){
  const s = {};
  for(const [k, v] of Object.entries(FIX)) s[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
  s[NS + 'active-view'] = 'today';
  s[NS + 'weekly-recap-seen'] = '2026-11-02';
  s[NS + 'week-streak-last-celebrated'] = '8';
  s[NS + 'rest-timer-state'] = JSON.stringify({endsAt: FROZEN_NOW + 150 * 1000, total: 240});
  if(quiet) s[NS + 'cover-style'] = 'quiet';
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
async function open({width, height, scheme = 'dark', quiet = false}){
  if(!shared){
    const { chromium } = require('playwright');
    const server = await serve();
    shared = {server, browser: await chromium.launch(), origin: `http://127.0.0.1:${server.address().port}`};
  }
  const { browser, origin } = shared;
  const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1, hasTouch: true, colorScheme: scheme,
    reducedMotion: 'reduce', timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block'});
  await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await context.addInitScript(s => {
    try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
      sessionStorage.setItem('launch-played', '1'); }catch(e){}
  }, seed(quiet));
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e.message || e)));
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.waitForSelector('#upNext.is-resting', {timeout: 10000});
  await settle(page);
  page.done = () => context.close();
  return page;
}
const geometry = page => page.evaluate(() => {
  window.scrollTo(0, 0);
  const r = el => el.getBoundingClientRect();
  const card = document.getElementById('upNext'), cs = getComputedStyle(card);
  const track = document.querySelector('.cover-rest-track'), fill = document.getElementById('coverDrain'), time = document.querySelector('.cover-rest-time');
  const bar = document.querySelector('.nav-pills').getBoundingClientRect();
  const hit = el => { const b = r(el); const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!h && (h === el || el.contains(h)); };
  const cr = r(card);
  return {track: r(track).toJSON(), fill: r(fill).toJSON(), time: r(time).toJSON(), card: cr.toJSON(),
    content: {left: cr.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth), right: cr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth)},
    barTop: bar.top, add: {...r(document.getElementById('coverRestAdd')).toJSON(), hit: hit(document.getElementById('coverRestAdd'))},
    skip: {...r(document.getElementById('coverRestSkip')).toJSON(), hit: hit(document.getElementById('coverRestSkip'))}};
});

test('criterion 5: 402x874: the track sits 8-24 px under the rest numeral, spans the cover\'s content width, and 0.625 of it is lit (2:30 of 4:00)', async (assert)=>{
  const page = await open({width: 402, height: 874});
  const g = await geometry(page);
  const gap = g.track.top - g.time.bottom;
  assert.ok(gap >= 8 && gap <= 24, 'gap under the numeral: ' + gap.toFixed(1));
  assert.ok(Math.abs(g.track.width - (g.content.right - g.content.left)) <= 1, `track ${g.track.width.toFixed(1)} vs content ${(g.content.right - g.content.left).toFixed(1)}`);
  const share = g.fill.width / g.track.width;
  assert.ok(Math.abs(share - 0.625) <= 0.01, 'lit share ' + share.toFixed(3));
  assert.strictEqual(await page.evaluate(() => document.getElementById('coverRestTime').textContent), '2:30', 'anchor: 2:30 left');
  assert.deepStrictEqual(page.errors, []);
  await page.done();
});

test('criterion 6: the fill against the composited track holds ≥ 3:1 on red, blue, green and yellow, and on Quiet, dark and light', async (assert)=>{
  const out = [];
  for(const scheme of ['dark', 'light']) for(const quiet of [false, true]){
    const page = await open({width: 402, height: 874, scheme, quiet});
    for(const ink of ['red', 'blue', 'green', 'yellow']){
      const c = await page.evaluate(ink => {
        for(const i of DAY_INKS) document.body.classList.toggle('day-' + i, i === ink);
        const px = (...colors) => { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d');
          for(const col of colors){ x.fillStyle = col; x.fillRect(0, 0, 1, 1); } return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const field = getComputedStyle(document.getElementById('upNext')).backgroundColor;
        const track = getComputedStyle(document.querySelector('.cover-rest-track')).backgroundColor;
        const fill = getComputedStyle(document.getElementById('coverDrain')).backgroundColor;
        const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
        const [a, b] = [lum(px(field, fill)), lum(px(field, track))].sort((p, q) => q - p);
        return {ratio: (a + 0.05) / (b + 0.05), quietClass: document.body.classList.contains('cover-quiet')};
      }, ink);
      assert.strictEqual(c.quietClass, quiet, 'anchor: the cover style');
      out.push(`${scheme}${quiet ? '/quiet' : ''}/${ink} ${c.ratio.toFixed(2)}`);
      assert.ok(c.ratio >= 3, `${scheme}${quiet ? ' quiet' : ''} ${ink}: ${c.ratio.toFixed(2)}:1`);
    }
    await page.done();
  }
  assert.strictEqual(out.length, 16, 'anchor: 16 combinations: ' + out.join(', '));
});

test('criterion 7: +30 s and Skip rest are fully above the tab bar at 402x874 and 466x678, and a tap at their centres hits them', async (assert)=>{
  for(const vp of [{width: 402, height: 874}, {width: 466, height: 678}]){
    const page = await open(vp);
    const g = await geometry(page);
    for(const k of ['add', 'skip']){
      assert.ok(g[k].bottom <= g.barTop + 0.5, `${vp.width}x${vp.height} ${k}: ${g[k].top.toFixed(1)}-${g[k].bottom.toFixed(1)} vs tab bar ${g.barTop.toFixed(1)}`);
      assert.ok(g[k].hit, `${vp.width}x${vp.height} ${k}: a tap at its centre hits it`);
    }
    await page.done();
  }
});

test('criterion 8: unfolded (951x669), the track lies inside the cover\'s padding box', async (assert)=>{
  const page = await open({width: 951, height: 669});
  const g = await geometry(page);
  assert.ok(g.track.left >= g.card.left && g.track.right <= g.card.right && g.track.top >= g.card.top && g.track.bottom <= g.card.bottom,
    `track ${JSON.stringify([g.track.left, g.track.top, g.track.right, g.track.bottom].map(Math.round))} in cover ${JSON.stringify([g.card.left, g.card.top, g.card.right, g.card.bottom].map(Math.round))}`);
  assert.ok(g.track.width > 100, 'anchor: the track is drawn (' + g.track.width.toFixed(0) + ' px)');
  await page.done();
});

run().finally(async () => { if(shared){ await shared.browser.close(); shared.server.close(); } });
