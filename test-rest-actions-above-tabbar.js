'use strict';
// v3.908 (BL-173, QA F2, 2026-12-24): while resting, +30 s and Skip rest sit
// above the tab bar at every height (the steppers follow them up to 900 px:
// Chromium has no safe area, and an iPhone's ~34 px inset moves the overflow
// to about 880 px, so 874 is in the sweep). UX-112 put the next set's steppers after
// them only at 700 px tall or less, so from 701 to 843 px (375 x 812 and
// similar phones) both buttons were under the tab bar. Real app in Chromium:
// log the cover's set, then elementFromPoint at each button's centre.
// Taller than 900 px, UX-67's band is kept (criterion 3).
// Sabotage: put the rule back under max-height:700px and the 701-844 cases fail.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-rest-actions-above-tabbar.js');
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
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}


// ENG-17 (2026-12-28): wait for the states the old fixed delays stood for. A tap is done when
// the cover's state changes (its button label, or the rest starting); the rest layout is done
// when nothing in the cover animates and the rest buttons and steppers hold still for three
// frames. A loaded machine then can't measure a half-laid-out cover.
async function tapToRest(page){
  // What changes with every tap: the button, the warm-up or set label, the target and the state.
  const sig = () => page.evaluate(() => ['upNextLog', 'upNextLabel', 'upNextTarget', 'upNextLift'].map(id => (document.getElementById(id) || {}).textContent).join('|') + '|' + document.getElementById('upNext').className);
  for(let k = 0; k < 8 && !(await page.evaluate(() => document.getElementById('upNext').classList.contains('is-resting'))); k++){
    const before = await sig();
    await page.click('#upNextLog');
    await page.waitForFunction(b => ['upNextLog', 'upNextLabel', 'upNextTarget', 'upNextLift'].map(id => (document.getElementById(id) || {}).textContent).join('|') + '|' + document.getElementById('upNext').className !== b, before, {timeout: 10000})
      .catch(() => { throw new Error('a tap on the cover changed nothing (step ' + (k + 1) + ')'); });
  }
  await page.waitForFunction(() => document.getElementById('upNext').classList.contains('is-resting'), null, {timeout: 5000});
  await coverSettled(page);
}
// Still for 300 ms of frames (nothing in the cover animating, the rest buttons, steppers and
// Log button in place); a cover that never settles within 5 s fails rather than being measured.
async function coverSettled(page){
  const ok = await page.evaluate(() => new Promise(resolve => {
    const ids = ['coverRestAdd', 'coverRestSkip', 'coverSteppers', 'upNextLog', 'upNextCaution', 'upNextChips'];
    const snap = () => ids.map(id => { const e = document.getElementById(id); if(!e) return ''; const r = e.getBoundingClientRect(); return [r.top, r.bottom, r.left, r.height].map(Math.round).join(','); }).join(';');
    let last = null, since = null; const start = document.timeline.currentTime;
    const tick = () => {
      const now = document.timeline.currentTime, s = snap();
      const moving = document.getElementById('upNext').getAnimations({subtree: true}).some(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity);
      if(s !== last || moving){ last = s; since = now; }
      if(now - since >= 300) return resolve(true);
      if(now - start > 5000) return resolve(false);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  if(!ok) throw new Error('the cover never held still for 300 ms');
}
// Logs the cover's set at width x height and reports what is under the centre
// of each rest button (the button itself, or the tab bar over it).
async function restingAt(width, height){
  return app({width, height}, async (page, errors) => {
    // Warm-ups log without a rest; the first working set starts one (as a lifter taps through).
    await tapToRest(page);
    return page.evaluate(() => {
      const hit = id => { const el = document.getElementById(id); const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {ok: !!top && (top === el || el.contains(top)), under: top ? (top.id || top.className || top.tagName) : null, bottom: Math.round(r.bottom)}; };
      const nav = document.querySelector('.bottom-nav, nav, #bottomNav');
      return {add: hit('coverRestAdd'), skip: hit('coverRestSkip'), steppersOrder: getComputedStyle(document.getElementById('coverSteppers')).order,
        stepperTop: Math.round(document.getElementById('coverSteppers').getBoundingClientRect().top), skipTop: Math.round(document.getElementById('coverRestSkip').getBoundingClientRect().top)};
    }).then(m => ({...m, errors}));
  });
}

for(const height of [700, 701, 740, 780, 812, 844, 874, 900]){
  test(`criterion 1 at 375 x ${height}: resting, +30 s and Skip rest are on top (not under the tab bar), and the steppers come after them`, async (assert)=>{
    const m = await restingAt(375, height);
    assert.ok(m.add.ok, '+30 s under: ' + m.add.under + ' (bottom ' + m.add.bottom + ')');
    assert.ok(m.skip.ok, 'Skip rest under: ' + m.skip.under + ' (bottom ' + m.skip.bottom + ')');
    assert.strictEqual(m.steppersOrder, '4');
    assert.ok(m.stepperTop > m.skipTop, 'the steppers are below the rest buttons');
    assert.deepStrictEqual(m.errors, []);
  });
}

test('criterion 3 (UX-67 kept): at 375 x 932 and 956 the steppers stay above the band and Skip rest takes Log\'s place', async (assert)=>{
  for(const height of [932, 956]){
    const m = await app({width: 375, height}, async page => {
      const logBox = await page.evaluate(() => { const r = document.getElementById('upNextLog').getBoundingClientRect(); return {top: r.top, bottom: r.bottom}; });
      await tapToRest(page);
      return page.evaluate(log => { const s = document.getElementById('coverRestSkip').getBoundingClientRect();
        return {order: getComputedStyle(document.getElementById('coverSteppers')).order, skipBottom: s.bottom, logBottom: log.bottom,
          onTop: (() => { const el = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2); return !!el && (el.id === 'coverRestSkip' || document.getElementById('coverRestSkip').contains(el)); })()}; }, logBox);
    });
    assert.notStrictEqual(m.order, '4', height + ': the steppers keep their place');
    assert.ok(m.onTop, height + ': Skip rest is on top');
    // Within 8 px: the rest buttons are taller than Log, so at v3.906 too Skip rest ended about 6 px lower (797.9 vs 792 at 874).
    assert.ok(Math.abs(m.skipBottom - m.logBottom) <= 8, `${height}: Skip rest ends where Log did (${m.skipBottom} vs ${m.logBottom})`);
  }
});

for(const height of [812, 844, 900]) test(`review fix: at 375 x ${height} with a Care caution and the chips showing, the rest buttons are still on top, and the caution follows them`, async (assert)=>{
  const m = await app({width: 375, height}, async page => {
    await tapToRest(page);
    // The caution as renderUpNext fills it for a resting area (the text is long on purpose).
    await page.evaluate(() => { const c = document.getElementById('upNextCaution'); c.textContent = 'Your shoulder is marked as resting in Care. This move loads it: keep it light and pain-free, or swap it for Isometric Shoulder Hold today.'; c.hidden = false; });
    await coverSettled(page); // the caution and chips laid out
    return page.evaluate(() => {
      const on = id => { const el = document.getElementById(id), r = el.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && (top === el || el.contains(top)); };
      const c = document.getElementById('upNextCaution').getBoundingClientRect(), s = document.getElementById('coverRestSkip').getBoundingClientRect();
      return {add: on('coverRestAdd'), skip: on('coverRestSkip'), cautionBelow: c.top > s.bottom, chipsOrder: getComputedStyle(document.getElementById('upNextChips')).order, cautionLines: Math.round(c.height / 16)};
    });
  });
  assert.ok(m.cautionLines >= 2, 'anchor: the caution wraps (' + m.cautionLines + ')');
  assert.ok(m.add && m.skip, JSON.stringify(m));
  assert.ok(m.cautionBelow, 'the caution follows the rest buttons');
  assert.strictEqual(m.chipsOrder, '4');
});

test('criterion 2: a short screen (320 x 568) keeps UX-112\'s layout: the buttons on top, the steppers after', async (assert)=>{
  const m = await restingAt(320, 568);
  assert.ok(m.add.ok && m.skip.ok, JSON.stringify(m));
  assert.strictEqual(m.steppersOrder, '4');
});

run();
