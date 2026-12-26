'use strict';
// v3.851 (UX-91, owner 2026-12-21: "Might as well build it, bench mode"):
// "Prop it up" on the open Today, for the phone stood half-open on a bench.
// Safari can't see the hinge, so it's a button, not a detection. On: the left
// page is the cover alone (its running head steps aside), the right page the
// lift's cues and form video, large, without its history, following the
// cover's lift; the screen is kept awake through the existing wake lock. Off:
// "Back to Today", Escape, folding, another tab, or no lift to show. Nothing
// is stored. Checked in Chromium on the real app, by what is rendered.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-bench-mode.js');

const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
const OPEN = {width: 951, height: 669}, PHONE = {width: 402, height: 874};

async function withApp(viewport, fn){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: 'today', [NS + 'active-program']: 'strength', [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => {
      try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // The wake lock, counted at the browser boundary.
      window.__wakeRequests = 0;
      try{ Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: {request: async () => { window.__wakeRequests++; const t = new EventTarget(); t.release = async () => {}; return t; }}}); }catch(e){}
    }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelectorAll('.sub-modal-overlay.active').forEach(o => o.classList.remove('active')));
    await fn(page);
    return errors;
  }finally{ await browser.close(); server.close(); }
}
// What is on screen: an element is shown if it has a box.
const STATE = () => {
  const shown = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const pane = document.querySelector('#todayView > .today-session-pane');
  const right = document.querySelector('#todayView > .split-secondary');
  const btn = document.getElementById('benchToggle');
  const cover = document.getElementById('upNext');
  const log = cover && [...cover.querySelectorAll('button')].find(b => shown(b) && /done|log/i.test(b.textContent));
  const cue = document.querySelector('#exerciseDetailCard .ex-cues li');
  return {
    bench: document.body.classList.contains('bench-mode'),
    toggle: shown(btn) ? btn.textContent.trim() : null,
    head: shown(document.getElementById('viewTitle')) || shown(document.querySelector('.wrap > header .eyebrow-row')), dateBar: shown(document.getElementById('logDateBar')),
    rail: ['globalSearchBtn', 'settingsCog'].map(id => shown(document.getElementById(id))),
    searchTitles: typeof collectSearchSections === 'function' ? collectSearchSections().map(x => x.title) : null,
    leftShown: pane ? [...pane.children].filter(shown).map(c => c.id || c.className) : [],
    rightShown: right ? [...right.children].filter(shown).map(c => c.id || c.className) : [],
    history: shown(document.querySelector('#exerciseDetailCard .exd-history')),
    cueSize: cue && shown(cue) ? parseFloat(getComputedStyle(cue).fontSize) : 0,
    video: shown(document.querySelector('#exerciseDetailCard .ex-video-link')),
    title: (document.getElementById('exerciseDetailTitle') || {}).textContent,
    lift: (document.getElementById('upNextLift') || {}).textContent,
    logOnScreen: !!log && log.getBoundingClientRect().bottom <= innerHeight && log.getBoundingClientRect().top >= 0,
    coverTop: cover ? Math.round(cover.getBoundingClientRect().top) : null,
    wake: window.__wakeRequests,
  };
};

test('open Today: "Prop it up" turns the left page into the cover alone and the right into the lift\'s cues and video, large; the screen is kept awake', async (assert)=>{
  const errors = await withApp(OPEN, async page => {
    const before = await page.evaluate(STATE);
    assert.strictEqual(before.toggle, 'Prop it up', 'offered on the open Today');
    assert.strictEqual(before.bench, false);
    assert.ok(before.head && before.history, 'anchor: the running head and the history show before');
    assert.deepStrictEqual(before.rail, [true, true], 'anchor: Search and Settings on the rail');
    // 2026-12-25 (v3.912, UX-126): unfolded, the left page is the cover alone
    // already, and Rest of session (#workoutCard) follows the lift on the right
    // page, so "Prop it up" is what clears the right page down to the lift.
    assert.deepStrictEqual(before.leftShown, ['upNext'], 'anchor: the left page is the cover (UX-126)');
    assert.ok(before.rightShown.indexOf('workoutCard') === before.rightShown.indexOf('exerciseDetailCard') + 1, 'anchor: the right page holds the lift, then Rest of session (' + before.rightShown + ')');
    const storedBefore = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.startsWith('diag:')).sort()) /* v3.938 (UX-143): the device's diagnostics note is not bench mode's */);
    await page.click('#benchToggle');
    await page.waitForTimeout(300);
    const on = await page.evaluate(STATE);
    assert.strictEqual(on.bench, true);
    assert.strictEqual(on.toggle, 'Back to Today');
    assert.strictEqual(on.head, false, 'the running head steps aside');
    assert.deepStrictEqual(on.rail, [true, true], 'Search and Settings stay on the rail');
    for(const st of [before, on]){
      assert.ok(Array.isArray(st.searchTitles) && st.searchTitles.includes(st.title), 'anchor: the lift card is in search, as "' + st.title + '"');
      assert.ok(!st.searchTitles.some(t => /Prop it up|Back to Today/.test(t)), 'search never indexes the button: ' + st.searchTitles.filter(t => /Prop|Back/.test(t)));
    }
    assert.strictEqual(on.dateBar, false, 'and the date stepper');
    assert.deepStrictEqual(on.leftShown, ['upNext'], 'the left page is the cover alone');
    assert.deepStrictEqual(on.rightShown, ['exerciseDetailCard'], 'the right page is the lift alone');
    assert.strictEqual(on.history, false, 'without its history');
    assert.ok(on.cueSize >= 22, 'cues read from a step back: ' + on.cueSize + 'px (' + before.cueSize + ' before)');
    assert.ok(on.cueSize > before.cueSize);
    assert.strictEqual(on.video, true, 'the form video link');
    assert.strictEqual(on.title, on.lift, 'the cues are the cover\'s lift');
    assert.ok(on.coverTop < before.coverTop, `the cover moves up into the head's room (${before.coverTop} → ${on.coverTop})`);
    assert.strictEqual(on.logOnScreen, true, 'Log is on screen');
    assert.ok(on.wake > before.wake, 'the wake lock is asked for (' + before.wake + ' → ' + on.wake + ')');
    await page.click('#benchToggle');
    await page.waitForTimeout(200);
    const off = await page.evaluate(STATE);
    assert.strictEqual(off.bench, false);
    assert.strictEqual(off.toggle, 'Prop it up');
    assert.strictEqual(off.head, true);
    assert.strictEqual(off.history, true);
    assert.deepStrictEqual(off.leftShown, before.leftShown, 'Back to Today puts the page back as it was');
    const storedAfter = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.startsWith('diag:')).sort()) /* v3.938 (UX-143): the device's diagnostics note is not bench mode's */);
    assert.strictEqual(storedAfter, storedBefore, 'nothing is stored');
  });
  assert.deepStrictEqual(errors, []);
});

test('it follows the cover\'s lift even when another lift was opened on the right page', async (assert)=>{
  await withApp(OPEN, async page => {
    const r = await page.evaluate(async () => {
      const lift = document.getElementById('upNextLift').textContent;
      const other = Object.keys(exerciseDetailByIdx).find(k => exerciseDetailByIdx[k].name !== lift);
      focusExerciseDetail(other, true);
      await new Promise(res => setTimeout(res, 300));
      const pinned = document.getElementById('exerciseDetailTitle').textContent;
      document.getElementById('benchToggle').click();
      await new Promise(res => setTimeout(res, 300));
      return {lift, pinned, shown: document.getElementById('exerciseDetailTitle').textContent};
    });
    assert.notStrictEqual(r.pinned, r.lift, 'anchor: another lift was open (' + r.pinned + ')');
    assert.strictEqual(r.shown, r.lift);
  });
});

test('it ends on Escape, on another tab, on folding, and when there is no lift to show', async (assert)=>{
  await withApp(OPEN, async page => {
    const on = () => page.evaluate(() => { document.getElementById('benchToggle').click(); return document.body.classList.contains('bench-mode'); });
    const bench = () => page.evaluate(() => document.body.classList.contains('bench-mode'));
    assert.strictEqual(await on(), true, 'anchor: on');
    await page.keyboard.press('Escape');
    assert.strictEqual(await bench(), false, 'Escape');
    assert.strictEqual(await on(), true);
    await page.evaluate(() => switchView('log'));
    assert.strictEqual(await bench(), false, 'another tab');
    await page.evaluate(() => switchView('today'));
    await page.waitForTimeout(300);
    assert.strictEqual(await on(), true);
    await page.setViewportSize(PHONE);
    await page.waitForTimeout(300);
    assert.strictEqual(await bench(), false, 'folding');
    await page.setViewportSize(OPEN);
    await page.waitForTimeout(300);
    assert.strictEqual(await on(), true);
    await page.evaluate(async () => { exerciseDetailIdx = null; await renderExerciseDetail(); });
    assert.strictEqual(await bench(), false, 'no lift to show');
  });
});

test('folded (one screen), there is no "Prop it up", and setting it does nothing', async (assert)=>{
  await withApp(PHONE, async page => {
    const s = await page.evaluate(STATE);
    assert.strictEqual(s.toggle, null);
    assert.ok(s.lift, 'anchor: the cover shows a lift');
    assert.strictEqual(await page.evaluate(() => { setBenchMode(true); return document.body.classList.contains('bench-mode'); }), false);
  });
});

run();
