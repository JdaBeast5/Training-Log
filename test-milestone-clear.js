'use strict';
// v3.894 (UXR-5, owner pick 2026-12-22, relayed): on a milestone week's first open the
// celebration banner covered the cover's Log set for about 5 s, with no dismiss. With the
// cover in view it now takes the lowest free slot above the cover's buttons (the Undo
// toast's rule, syncUndoToastClearance), and a tap anywhere but Share dismisses it.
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



const { test, run } = makeRunner('test-milestone-clear.js');

for(const [W, H] of [[402, 874], [375, 667]])
test(`UXR-5 criterion 1: with the cover in view, a milestone banner leaves Log set's centre on the button at 0, 2 and 4 s (${W}x${H})`, async (assert)=>{
  const r = await app({motion: 'no-preference', width: W}, async page => {
    await page.setViewportSize({width: W, height: H}); await page.waitForTimeout(300);
    await page.waitForFunction(() => document.body.classList.contains('cover-in-view'), null, {timeout: 5000}).catch(() => {});
    return page.evaluate(async () => {
      window.shareCelebrationCard = () => {}; document.getElementById('celebrateBanner').style.display = ''; // app() hides it for screenshots
      triggerCelebration('flame', '8-week streak', 'Eight weeks in a row', true, {icon: 'flame', headline: '8-WEEK STREAK', detail: 'x', kind: 'streak'});
      const log = document.getElementById('upNextLog'), banner = document.getElementById('celebrateBanner'), out = [];
      for(const t of [0, 2000, 4000]){
        if(t) await new Promise(r => setTimeout(r, 2000)); else await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const b = log.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        out.push({t, onLog: !!hit && (hit === log || log.contains(hit)), bannerUp: banner.classList.contains('active')});
      }
      return out;
    });
  });
  console.log('    ' + JSON.stringify(r));
  for(const x of r){ assert.ok(x.bannerUp, 'anchor: the banner is up at ' + x.t + ' ms'); assert.ok(x.onLog, 'Log set is reachable at ' + x.t + ' ms'); }
});

test('UXR-5 criterion 2: a tap on the banner (not Share) hides it; Share still opens the share card', async (assert)=>{
  const r = await app({}, page => page.evaluate(async () => {
    window.__shares = 0; window.shareCelebrationCard = () => { window.__shares++; }; document.getElementById('celebrateBanner').style.display = '';
    const banner = document.getElementById('celebrateBanner');
    triggerCelebration('flame', '8-week streak', 'Eight weeks in a row', true, {kind: 'streak'});
    document.getElementById('celebrateShareBtn').click();
    const afterShare = {up: banner.classList.contains('active'), shares: window.__shares};
    document.getElementById('celebrateText').click();
    return {afterShare, afterTap: banner.classList.contains('active')};
  }));
  assert.deepStrictEqual(r.afterShare, {up: true, shares: 1}, 'Share opens the card and leaves the banner');
  assert.strictEqual(r.afterTap, false, 'a tap elsewhere on it dismisses it');
});

// (A banner never starts while the pill is up: triggerCelebration waits for it. A pill can start under a banner.)
for(const order of ['banner first', 'banner first, rest running'])
test(`UXR-5 review: the banner and a showing Undo pill don't overlap (${order})`, async (assert)=>{
  const r = await app({}, async page => {
    await page.waitForFunction(() => document.body.classList.contains('cover-in-view'), null, {timeout: 5000}).catch(() => {});
    return page.evaluate(async (order) => {
      window.shareCelebrationCard = () => {}; document.getElementById('celebrateBanner').style.display = '';
      const toast = () => showUndoToast('Logged Bench Press 185×5', () => {});
      const banner = () => triggerCelebration('flame', '8-week streak', 'Eight weeks in a row', true, {kind: 'streak'});
      if(/rest/.test(order)){ if(!restTimerEndsAt) startRestTimer(90); } else if(restTimerEndsAt) document.getElementById('restTimerClose').click();
      await new Promise(r => setTimeout(r, 300));
      if(order === 'toast first'){ toast(); await new Promise(r => setTimeout(r, 50)); banner(); } else { banner(); await new Promise(r => setTimeout(r, 50)); toast(); }
      await new Promise(r => setTimeout(r, 400));
      const a = document.getElementById('celebrateBanner').getBoundingClientRect(), b = document.getElementById('undoToast').getBoundingClientRect();
      const log = document.getElementById('upNextLog').getBoundingClientRect(), hit = document.elementFromPoint(log.left + log.width / 2, log.top + log.height / 2);
      return {up: document.getElementById('celebrateBanner').classList.contains('active') && document.getElementById('undoToast').classList.contains('active'),
        overlap: a.top < b.bottom + 8 && a.bottom > b.top - 8 && a.left < b.right && a.right > b.left, onLog: !!hit && hit.closest('#upNextLog') !== null, a: [a.top, a.bottom], b: [b.top, b.bottom]};
    }, order);
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.up, 'anchor: both are up');
  assert.strictEqual(r.overlap, false, 'the banner sits clear of the Undo pill, 8 px apart');
  assert.ok(r.onLog, 'Log set stays reachable');
});
test('UXR-5 review: the banner re-measures when the cover re-lays out (a rest starting)', async (assert)=>{
  const r = await app({}, async page => {
    await page.waitForFunction(() => document.body.classList.contains('cover-in-view'), null, {timeout: 5000}).catch(() => {});
    return page.evaluate(async () => {
      window.shareCelebrationCard = () => {}; document.getElementById('celebrateBanner').style.display = '';
      if(restTimerEndsAt) document.getElementById('restTimerClose').click();
      triggerCelebration('flame', '8-week streak', 'Eight weeks in a row', true, {kind: 'streak'});
      await new Promise(r => setTimeout(r, 100));
      const before = document.body.style.getPropertyValue('--celebrate-clear');
      startRestTimer(90); await new Promise(r => setTimeout(r, 400));
      const after = document.body.style.getPropertyValue('--celebrate-clear');
      const a = document.getElementById('celebrateBanner').getBoundingClientRect();
      const hits = [...document.querySelectorAll('#upNext button')].filter(el => !el.closest('[hidden]')).map(el => el.getBoundingClientRect()).filter(b => b.height > 0 && a.top < b.bottom && a.bottom > b.top && a.left < b.right && a.right > b.left).length;
      return {before, after, hits, up: document.getElementById('celebrateBanner').classList.contains('active')};
    });
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.up && r.before !== r.after, 'anchor: the rest moved the cover, and the banner with it');
  assert.strictEqual(r.hits, 0, 'the banner covers none of the cover\'s buttons');
});
test('UXR-5 review: with no free slot over the cover (a short screen), the banner goes to the top', async (assert)=>{
  const r = await app({width: 375}, async page => {
    await page.setViewportSize({width: 375, height: 280}); await page.waitForTimeout(300);
    return page.evaluate(async () => {
      window.shareCelebrationCard = () => {}; document.getElementById('celebrateBanner').style.display = '';
      document.getElementById('upNextLog').scrollIntoView({block: 'end'}); await new Promise(r => setTimeout(r, 300));
      document.body.classList.add('cover-in-view'); // the cover is part-hidden at this height; the rule applies whenever it counts as in view
      triggerCelebration('flame', '8-week streak', 'Eight weeks in a row', true, {kind: 'streak'});
      await new Promise(r => setTimeout(r, 400));
      const a = document.getElementById('celebrateBanner').getBoundingClientRect();
      const log = document.getElementById('upNextLog').getBoundingClientRect(), hit = document.elementFromPoint(log.left + log.width / 2, log.top + log.height / 2);
      return {top: document.body.classList.contains('celebrate-top'), bannerTop: Math.round(a.top), logOnScreen: log.top >= 0 && log.bottom <= innerHeight, onLog: !!hit && hit.closest('#upNextLog') !== null};
    });
  });
  console.log('    ' + JSON.stringify(r));
  assert.ok(r.top && r.logOnScreen, 'anchor: no slot fits, and Log is on screen: ' + JSON.stringify(r));
  assert.ok(r.bannerTop >= 0 && r.bannerTop < 80, 'the banner is at the top');
  assert.ok(r.onLog, 'Log set stays reachable');
});
run();
