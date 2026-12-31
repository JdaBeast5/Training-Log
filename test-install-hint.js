'use strict';
// v3.628 (BIZ-10): a one-time "Add to Home Screen" hint for someone using the
// app in a browser tab. It shows in Today's Priorities once a set is logged,
// never inside an installed copy, and "Hide" keeps it hidden for good
// (install-hint-dismissed, the owner's yes on 2026-11-23). iPhone and iPad
// only, and it says to export first and import in the installed copy, whose
// storage is separate from Safari's (owner, 2026-11-23).
//
// Real invocation: the real getInstallHintInsight, runningInstalled and
// getMilestone over the real buildNamespacedStorage (which throws 'not found'
// for a key never written, as on the device), with matchMedia,
// navigator.standalone, window.Capacitor and the device (user agent, platform,
// touch points) stubbed per case. The Hide test
// drives the real renderTodayInsights and clicks its real button.
// Sabotage: drop the standalone check from runningInstalled and criterion 2
// fails.
const { JSDOM } = require('jsdom');
const { makeRunner, readIndexSource, extractFunction, extractConst } = require('./testHelpers.js');

const { test, run } = makeRunner('test-install-hint.js');
const src = readIndexSource();
const renderSrc = extractFunction(src, 'renderTodayInsights');
const SOURCES = [...renderSrc.matchAll(/\b(get[A-Za-z]+Insight)\(\)/g)].map(m => m[1]);

// stored: keys written to the device before the page runs.
// env: {standalone (display-mode), iosStandalone, capacitor, device}.
const IPHONE = {userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', platform: 'iPhone', maxTouchPoints: 5};
const IPADOS = {userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 5};
const MAC = {...IPADOS, maxTouchPoints: 0};
const ANDROID = {userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', platform: 'Linux armv8l', maxTouchPoints: 5};
function page({stored = {}, env = {}, withRender = false, summary = false, source = src} = {}){
  const dom = new JSDOM(`<!DOCTYPE html><body>${summary ? '<span id="prioritiesSummaryText"></span>' : ''}<button id="exportDataBtn">Export my data</button><div class="card" id="todayInsightsCard" style="display:none"><div id="todayInsightsList"></div></div></body>`, {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window;
  w.matchMedia = q => ({matches: q === '(display-mode: standalone)' ? !!env.standalone : false, media: q, addEventListener(){}, removeEventListener(){}});
  if(env.iosStandalone) Object.defineProperty(w.navigator, 'standalone', {value: true, configurable: true});
  for(const [k, v] of Object.entries(env.device || IPHONE)) Object.defineProperty(w.navigator, k, {value: v, configurable: true});
  if(env.capacitor) w.Capacitor = {isNativePlatform: () => true};
  const others = withRender
    ? SOURCES.filter(n => n !== 'getInstallHintInsight').map(n => `async function ${n}(){ return null; }`).join('\n')
    : '';
  const el = w.document.createElement('script');
  el.textContent = [
    `function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
     function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
     function showUndoToast(msg, fn){ window.__toast = msg; window.__undo = fn; }
     window.__exportClicks = 0;
     ${Object.entries(stored).map(([k, v]) => `localStorage.setItem('trainingLog_usr1:' + ${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n')}`,
    extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'),
    extractConst(src, 'INSTALL_HINT_DISMISSED_KEY'),
    ...['getMilestone', 'isStoreApp' /* v3.900 (BL-170) */, 'runningInstalled', 'isAppleTouchDevice', 'getInstallHintInsight'].map(f => extractFunction(source, f)), // v4.004 (BL-248): source for the sabotage
    ...(withRender ? [others, extractFunction(src, 'getTodayKey'), extractConst(src, 'COLLAPSIBLE_LIST_BATCH_SIZE'),
      ...['getHiddenPriorities', 'setHiddenPriorities', 'buildSwipeItem', 'makeSwipeable', 'renderCollapsibleList'].map(f => extractFunction(src, f)), renderSrc] : []),
    extractFunction(src, 'startBackupExport'),
    `window.storage = buildNamespacedStorage('1');
     window.getInstallHintInsight = getInstallHintInsight;
     document.getElementById('exportDataBtn').addEventListener('click', ()=>{ window.__exportClicks++; });
     ${withRender ? 'window.renderTodayInsights = renderTodayInsights;' : ''}`].join('\n\n');
  w.document.body.appendChild(el);
  return w;
}
const FIRST_SET = {'has-logged-first-set': '1'};
// A hidden card keeps its last list in the DOM, so only a shown card's rows count.
const rowIds = w => w.document.getElementById('todayInsightsCard').style.display === 'none' ? [] : [...w.document.querySelectorAll('#todayInsightsList [data-priority]')].map(r => r.dataset.priority);

test('criterion 1: in Safari on an iPhone, first set logged, not dismissed: the row, with its words and a Hide button', async (assert)=>{
  const html = await page({stored: FIRST_SET}).getInstallHintInsight();
  assert.ok(html, 'a row');
  const d = new JSDOM(`<div>${html}</div>`).window.document;
  assert.strictEqual(d.body.textContent.replace(/\s+/g, ' ').replace(/Export nowHide$/, '').trim(), "Install it: Export My Data in your profile first, then Share → Add to Home Screen and import the file there. Safari can clear a website's saved data if you don't visit it for a while; the Home Screen app keeps its own, and opens full screen." /* v4.004 (BL-248) */);
  assert.strictEqual(d.querySelectorAll('button[data-install-hint-hide]').length, 1);
});

test('criterion 2: installed (display-mode standalone): no row', async (assert)=>{
  assert.strictEqual(await page({stored: FIRST_SET, env: {standalone: true}}).getInstallHintInsight(), null);
});

test('criterion 2: iOS home-screen copy (navigator.standalone), and the Capacitor shell: no row', async (assert)=>{
  assert.strictEqual(await page({stored: FIRST_SET, env: {iosStandalone: true}}).getInstallHintInsight(), null);
  assert.strictEqual(await page({stored: FIRST_SET, env: {capacitor: true}}).getInstallHintInsight(), null, 'Android\'s WebView does not report standalone');
});

test('iPhone and iPad only: an iPad (reporting itself as a Mac, with touch) gets the row; a Mac, Android and desktop Chrome do not', async (assert)=>{
  assert.ok(await page({stored: FIRST_SET, env: {device: IPADOS}}).getInstallHintInsight(), 'iPadOS');
  assert.strictEqual(await page({stored: FIRST_SET, env: {device: MAC}}).getInstallHintInsight(), null, 'a Mac');
  assert.strictEqual(await page({stored: FIRST_SET, env: {device: ANDROID}}).getInstallHintInsight(), null, 'Android Chrome');
  assert.strictEqual(await page({stored: FIRST_SET, env: {device: {userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36', platform: 'Win32', maxTouchPoints: 0}}}).getInstallHintInsight(), null, 'desktop Chrome');
});

test('criterion 4: before the first set (the key never written, so the real storage throws "not found"): no row', async (assert)=>{
  assert.strictEqual(await page().getInstallHintInsight(), null);
});

test('criterion 3: already dismissed: no row', async (assert)=>{
  assert.strictEqual(await page({stored: {...FIRST_SET, 'install-hint-dismissed': '1'}}).getInstallHintInsight(), null);
});

test('criterion 3, REAL renderTodayInsights: Hide removes the row, stores the flag, stays gone on the next render; Undo brings it back', async (assert)=>{
  const w = page({stored: FIRST_SET, withRender: true, summary: true});
  assert.ok(SOURCES.includes('getInstallHintInsight'), 'anchor: the renderer asks for the install hint');
  await w.renderTodayInsights();
  assert.deepStrictEqual(rowIds(w), ['installHint']);
  assert.strictEqual(w.document.getElementById('prioritiesSummaryText').textContent, "1 note · Install it: Export My Data in your profile first, then Share → Add to Home Screen and import the file there. Safari can clear a website's saved data if you don't visit it for a while; the Home Screen app keeps its own, and opens full screen." /* v4.004 (BL-248) */, 'the summary line leaves out the Hide button');
  const btns = w.document.querySelectorAll('[data-install-hint-hide]');
  assert.strictEqual(btns.length, 1);
  btns[0].click();
  await new Promise(r => setTimeout(r, 50));
  assert.strictEqual(w.localStorage.getItem('trainingLog_usr1:install-hint-dismissed'), '1', 'stored, namespaced to the profile');
  assert.strictEqual(w.document.getElementById('todayInsightsCard').style.display, 'none', 'no rows left: the card hides');
  assert.strictEqual(w.__toast, 'Install hint hidden');
  await w.renderTodayInsights();
  assert.deepStrictEqual(rowIds(w), [], 'still gone on the next render');
  await w.__undo();
  assert.deepStrictEqual(rowIds(w), ['installHint'], 'Undo brings it back');
  assert.strictEqual(w.localStorage.getItem('trainingLog_usr1:install-hint-dismissed'), null);
});

// v3.981 (BL-226): Export now on the install hint.
test('BL-226 criterion 1, REAL renderTodayInsights: the install hint has one Export now button; one click runs the export handler once and the row stays', async (assert)=>{
  const w = page({stored: FIRST_SET, withRender: true, summary: true});
  await w.renderTodayInsights();
  assert.deepStrictEqual(rowIds(w), ['installHint']);
  const btns = w.document.querySelectorAll('#todayInsightsList [data-backup-export]');
  assert.strictEqual(btns.length, 1, 'one button');
  assert.strictEqual(btns[0].textContent, 'Export now');
  let bubbled = 0;
  w.document.getElementById('todayInsightsList').addEventListener('click', ()=> bubbled++);
  btns[0].click();
  await new Promise(r => setTimeout(r, 50));
  assert.strictEqual(w.__exportClicks, 1, 'the #exportDataBtn handler ran once');
  assert.strictEqual(bubbled, 0, 'the click stops at the button (no row tap or swipe)');
  assert.deepStrictEqual(rowIds(w), ['installHint'], 'the row stays');
  assert.ok(btns[0].disabled && btns[0].textContent === 'Exporting…', 'review fix: the button shows the export is running and takes no second tap');
  btns[0].click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(w.__exportClicks, 1, 'a second tap starts nothing');
  assert.strictEqual(w.localStorage.getItem('trainingLog_usr1:install-hint-dismissed'), null, 'not hidden');
  assert.strictEqual(w.__toast, undefined, 'no Hide toast');
});

test('BL-226 criterion 4: the Priorities summary line holds no "Export now"', async (assert)=>{
  const w = page({stored: FIRST_SET, withRender: true, summary: true});
  await w.renderTodayInsights();
  const t = w.document.getElementById('prioritiesSummaryText').textContent;
  assert.ok(t.startsWith('1 note · Install it:'), 'anchor: the summary was written');
  assert.ok(!/Export now/.test(t), t);
});

test('REAL source: the row sits just above backup in the Priorities order', (assert)=>{
  const order = renderSrc.match(/const order = \[([^\]]+)\]/)[1].match(/'(\w+)'/g).map(s => s.slice(1, -1));
  assert.strictEqual(order.indexOf('installHint'), order.indexOf('backup') - 1);
  assert.strictEqual(order.filter(x => x === 'installHint').length, 1);
});

// v4.004 (BL-248): the hint says why the Home Screen copy is safer.
test('BL-248 1: on an Apple touch device, not installed, after a first set: it says Safari can clear a website\'s saved data, with Export now and Hide', async (assert)=>{
  const html = await page({stored: FIRST_SET}).getInstallHintInsight();
  const d = new JSDOM(`<div>${html}</div>`).window.document;
  assert.match(d.body.textContent, /Safari can clear a website's saved data if you don't visit it for a while; the Home Screen app keeps its own/);
  assert.doesNotMatch(d.body.textContent, /keeps your log safer/, 'the old sentence is gone');
  assert.deepStrictEqual([...d.querySelectorAll('button')].map(b => b.textContent), ['Export now', 'Hide']);
});

test('BL-248 2: installed, or not an Apple touch device: no hint, as now', async (assert)=>{
  assert.strictEqual(await page({stored: FIRST_SET, env: {standalone: true}}).getInstallHintInsight(), null);
  assert.strictEqual(await page({stored: FIRST_SET, env: {device: ANDROID}}).getInstallHintInsight(), null);
});

test('BL-248 sabotage: the old sentence fails criterion 1', async (assert)=>{
  const site = "Safari can clear a website\\'s saved data if you don\\'t visit it for a while; the Home Screen app keeps its own, and opens full screen.";
  if(src.split(site).length !== 2) throw new Error('anchor: the sentence, once');
  const html = await page({stored: FIRST_SET, source: src.replace(site, 'It keeps your log safer and opens full screen.')}).getInstallHintInsight();
  assert.doesNotMatch(html, /Safari can clear/);
});

run();
