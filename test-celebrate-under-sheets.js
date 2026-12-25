'use strict';
// v3.921 (BL-177, QA F6, 2026-12-24): the streak banner (z-index 150) covered
// the Settings sheet (120) for its 5 s. It now sits at 110: under every
// sheet, over the content and the tab bar. Real app in Chromium; the real
// triggerCelebration, then elementFromPoint at the banner's centre.
// A celebration fired while a sheet is open is held until it closes; one already
// showing keeps its clock paused while a sheet covers it (reviews).
// Sabotage: put it back at 150 and criterion 1 fails; drop the sheet hold, or the
// paused clock, and a review case fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-celebrate-under-sheets.js');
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
async function app({scheme = 'dark', width = 402, height = 874, view = 'today', quota = false} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, q]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // As test-restore-quota.js: a value over 200 KB doesn't fit on this device.
      if(q){ const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(String(v).length > 200000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return orig.call(this, k, v); }; }
    }, [seed, quota]);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), d.accept()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}



// Shows the real banner (triggerCelebration, as a streak milestone does), then
// reports what is on top at its centre, with and without a sheet open.
async function bannerOnTop(openSheet){
  return app({width: 390, height: 844}, async (page, errors) => {
    await page.evaluate(() => triggerCelebration('trophy', '8-week streak', 'Eight weeks in a row', true));
    await page.waitForFunction(() => document.getElementById('celebrateBanner').classList.contains('active'));
    if(openSheet) await openSheet(page);
    await page.waitForTimeout(500);
    return page.evaluate(() => { const b = document.getElementById('celebrateBanner'), r = b.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {active: b.classList.contains('active'), onTop: !!top && b.contains(top), under: top ? (top.id || top.className || top.tagName).toString().slice(0, 60) : null}; })
      .then(m => ({...m, errors}));
  });
}

test('criterion 1: with Settings open over a showing streak banner, the sheet is on top (the banner no longer covers it)', async (assert)=>{
  const m = await bannerOnTop(async page => { await page.click('#settingsCog'); await page.waitForFunction(() => { const o = document.getElementById('settingsOverlay'); return o && getComputedStyle(o).visibility !== 'hidden' && o.classList.contains('active'); }, null, {timeout: 5000}).catch(() => {}); });
  assert.strictEqual(m.active, true, 'anchor: the banner is still up (its 5 s)');
  assert.strictEqual(m.onTop, false, 'the sheet covers it: ' + m.under);
  assert.deepStrictEqual(m.errors, []);
});

test('criterion 2: with no sheet open the banner is on top, as before (over the content and the tab bar)', async (assert)=>{
  const m = await bannerOnTop(null);
  assert.strictEqual(m.active, true);
  assert.strictEqual(m.onTop, true, 'on top: ' + m.under);
});

test('review fix: a celebration fired while Settings is open waits, then shows once Settings closes', async (assert)=>{
  const m = await app({width: 390, height: 844}, async (page, errors) => {
    await page.click('#settingsCog');
    await page.waitForFunction(() => document.getElementById('settingsOverlay').classList.contains('active'));
    await page.evaluate(() => triggerCelebration('trophy', "You've graduated!", 'Welcome to the full program', true));
    await page.waitForTimeout(800);
    const whileOpen = await page.evaluate(() => document.getElementById('celebrateBanner').classList.contains('active'));
    await page.click('#settingsClose');
    await page.waitForFunction(() => document.getElementById('celebrateBanner').classList.contains('active'), null, {timeout: 4000}).catch(() => {});
    const after = await page.evaluate(() => ({active: document.getElementById('celebrateBanner').classList.contains('active'), text: document.getElementById('celebrateText').textContent}));
    return {whileOpen, after, errors};
  });
  assert.strictEqual(m.whileOpen, false, 'held while Settings is open');
  assert.strictEqual(m.after.active, true, 'shown once Settings closes');
  assert.strictEqual(m.after.text, "You've graduated!");
  assert.deepStrictEqual(m.errors, []);
});

test('review fix: a banner a sheet covers keeps its clock paused, and has its whole hold (Share included) once the sheet closes', async (assert)=>{
  const m = await app({width: 390, height: 844}, async (page, errors) => {
    await page.evaluate(() => triggerCelebration('flame', '8 weeks in a row', 'Rest days included.', true, {icon: 'flame', headline: '8 WEEKS IN A ROW', detail: 'Rest days included.', kind: 'streak', dayId: 'd1'}));
    await page.waitForFunction(() => document.getElementById('celebrateBanner').classList.contains('active'));
    await page.click('#settingsCog');
    await page.waitForTimeout(6000); // longer than the 5 s hold, Settings open throughout
    const covered = await page.evaluate(() => { const b = document.getElementById('celebrateBanner'), r = b.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {active: b.classList.contains('active'), onTop: !!top && b.contains(top)}; });
    await page.click('#settingsClose');
    await page.waitForTimeout(3500); // well inside a fresh 5 s
    const after = await page.evaluate(() => ({active: document.getElementById('celebrateBanner').classList.contains('active'), share: getComputedStyle(document.getElementById('celebrateShareBtn')).display !== 'none'}));
    await page.waitForTimeout(2500); // past the remaining hold
    return {covered, after, gone: await page.evaluate(() => !document.getElementById('celebrateBanner').classList.contains('active')), errors};
  });
  assert.deepStrictEqual(m.covered, {active: true, onTop: false}, 'still up, under the sheet, its clock paused');
  assert.strictEqual(m.after.active, true, '3.5 s after the sheet closes it is still showing');
  assert.strictEqual(m.after.share, true, 'with its Share');
  assert.strictEqual(m.gone, true, 'and it goes once its uncovered time is up');
});

test('review fix: a streak milestone held behind a sheet is marked celebrated only once it shows, and queues once', async (assert)=>{
  const m = await app({width: 390, height: 844}, async (page, errors) => {
    await page.evaluate(async () => { try{ await window.storage.set('week-streak-last-celebrated', '4'); }catch(e){} });
    await page.click('#settingsCog');
    await page.waitForFunction(() => document.getElementById('settingsOverlay').classList.contains('active'));
    await page.evaluate(async () => { await checkStreakMilestone(8); await checkStreakMilestone(8); });
    const read = () => page.evaluate(async () => { try{ const r = await window.storage.get('week-streak-last-celebrated'); return r && r.value; }catch(e){ return null; } });
    const whileHeld = await read();
    const pulseHeld = await page.evaluate(() => { const b = document.getElementById('streakBadge'); return !!b && b.classList.contains('streak-pulse'); });
    const queued = await page.evaluate(() => (triggerCelebration.held || []).filter(h => /8 weeks/.test(h[1])).length);
    await page.click('#settingsClose');
    await page.waitForFunction(() => document.getElementById('celebrateBanner').classList.contains('active'), null, {timeout: 4000}).catch(() => {});
    await page.waitForTimeout(200);
    return {whileHeld, pulseHeld, queued, after: await read(), text: await page.evaluate(() => document.getElementById('celebrateText').textContent),
      pulseShown: await page.evaluate(() => { const b = document.getElementById('streakBadge'); return !b || b.classList.contains('streak-pulse'); }), errors};
  });
  assert.strictEqual(m.whileHeld, '4', 'not marked while held');
  assert.strictEqual(m.queued, 1, 'queued once');
  assert.strictEqual(m.text, '8 weeks in a row', 'shown after Settings closes');
  assert.strictEqual(m.after, '8', 'marked once shown');
  assert.strictEqual(m.pulseHeld, false, 'the badge does not pulse behind the sheet');
  assert.strictEqual(m.pulseShown, true, 'it pulses with the banner');
});

test('review fix: the set sheet, the profile picker and the routine builder count as covering layers too', async (assert)=>{
  const m = await app({width: 390, height: 844}, async (page, errors) => page.evaluate(() => {
    const out = {};
    const flip = (id, on) => { const el = document.getElementById(id); if(id === 'userPickerOverlay') el.classList.toggle('active', on); else el.hidden = !on; };
    for(const id of ['setSheetScrim', 'userPickerOverlay', 'routineBuilder']){ flip(id, true); out[id] = sheetCoversBanner(); flip(id, false); }
    out.none = sheetCoversBanner();
    return out;
  }));
  assert.deepStrictEqual(m, {setSheetScrim: true, userPickerOverlay: true, routineBuilder: true, none: false});
});

test('review fix: two banners held behind Settings show one after the other, the first keeping its whole 5 s (Share)', async (assert)=>{
  const m = await app({width: 390, height: 844}, async (page, errors) => {
    await page.click('#settingsCog');
    await page.waitForFunction(() => document.getElementById('settingsOverlay').classList.contains('active'));
    await page.evaluate(() => { triggerCelebration('flame', '8 weeks in a row', 'Rest days included.', true, {icon: 'flame', headline: '8 WEEKS IN A ROW', detail: 'Rest days included.', kind: 'streak', dayId: 'd1'});
      triggerCelebration('trophy', "You've graduated!", 'Welcome to the full program', true); });
    await page.click('#settingsClose');
    await page.waitForFunction(() => document.getElementById('celebrateBanner').classList.contains('active'), null, {timeout: 4000});
    const first = await page.evaluate(() => document.getElementById('celebrateText').textContent);
    await page.waitForTimeout(4000);
    const at4 = await page.evaluate(() => document.getElementById('celebrateText').textContent);
    await page.waitForTimeout(2600);
    const later = await page.evaluate(() => document.getElementById('celebrateText').textContent);
    return {first, at4, later, errors};
  });
  assert.strictEqual(m.first, '8 weeks in a row');
  assert.strictEqual(m.at4, '8 weeks in a row', 'still the first at 4 s (its 5 s Share hold)');
  assert.strictEqual(m.later, "You've graduated!", 'then the second');
});

test('review fix: a held banner never replaces one still showing (a PR banner paused under Settings finishes first)', async (assert)=>{
  const m = await app({width: 390, height: 844}, async (page, errors) => {
    await page.evaluate(() => triggerCelebration('trophy', 'Heaviest weight yet', '+10 lb', true, {icon: 'trophy', headline: 'NEW PR', detail: '+10 lb', kind: 'pr', dayId: 'd1'}));
    await page.waitForFunction(() => document.getElementById('celebrateBanner').classList.contains('active'));
    await page.click('#settingsCog');
    await page.waitForFunction(() => document.getElementById('settingsOverlay').classList.contains('active'));
    await page.evaluate(() => triggerCelebration('check', 'Program ready', 'Your routine is set', false));
    await page.waitForTimeout(1000);
    await page.click('#settingsClose');
    await page.waitForTimeout(2500);
    const mid = await page.evaluate(() => document.getElementById('celebrateText').textContent);
    await page.waitForTimeout(4000);
    return {mid, later: await page.evaluate(() => document.getElementById('celebrateText').textContent), errors};
  });
  assert.strictEqual(m.mid, 'Heaviest weight yet', 'the PR banner still has the screen 2.5 s after Settings closes');
  assert.strictEqual(m.later, 'Program ready', 'then the held one');
});

test('the layering: the banner sits under the sheets\' layer (120) and over everything below it', (assert)=>{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = html.slice(0, html.indexOf('</style>'));
  const z = Number((css.slice(css.indexOf('  .celebrate-banner{')).match(/z-index:(\d+)/) || [])[1]);
  const all = [...css.matchAll(/z-index:(\d+)/g)].map(m => Number(m[1]));
  assert.ok(z < 120 && z > Math.max(...all.filter(v => v < 110)), 'z-index ' + z);
});

run();
