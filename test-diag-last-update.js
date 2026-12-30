'use strict';
// v3.985 (BL-227, tester intake option C): App Health Check says when the app last
// updated on this device. At every load the main script compares the raw localStorage
// key diag:last-version with APP_VERSION: missing, it stores the version and records no
// update; different, it writes diag:last-update = {from, to, at} and stores the new
// version. A "Last update" row after Build freshness; the copied report's line equals
// the row. Both keys sit outside window.storage, so a backup never carries them.
//
// Real invocation: the real boot slice (the keys, recordVersionSeen and its top-level
// call, taken from index.html) is run as a page load; the real runDiagnostics draws the
// row and copies the report (checks stubbed at their boundary); the real export handler
// over the real namespaced storage.
// Sabotage: write diag:last-update on the first boot too; criterion 1 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-diag-last-update.js');
const src = readIndexSource();
const BOOT = (()=>{
  const a = src.indexOf("const LAST_VERSION_KEY = 'diag:last-version'"), b = src.indexOf('function readLastUpdate(){');
  if(a < 0 || b < a || src.indexOf("const LAST_VERSION_KEY = 'diag:last-version'", a + 1) !== -1) throw new Error('anchor: the boot slice, once');
  return src.slice(a, b);
})();
const READ = ['compareVersions', 'readLastUpdate', 'describeLastUpdate'].map(f => extractFunction(src, f)).join('\n') + '\n' + extractConst(src, 'DIAG_MONTHS');

test('anchor: recordVersionSeen runs once at load, at the top level of the main script', assert => {
  const calls = BOOT.replace(/\/\/[^\n]*/g, '').match(/(?<!function )\brecordVersionSeen\(\)/g) || []; // calls, not the declaration
  assert.strictEqual(calls.length, 1, 'one real call');
  assert.match(BOOT, /\ntry\{ recordVersionSeen\(\); \}catch\(e\)\{\}\n/, 'a top-level statement, not inside a function');
});

// One page load on `version` over a device's localStorage (carried across loads).
function load(version, stored = {}, boot = BOOT){
  const dom = new JSDOM('<!DOCTYPE html><body></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
  const w = dom.window;
  for(const [k, v] of Object.entries(stored)) w.localStorage.setItem(k, v);
  w.eval(`var APP_VERSION = '${version}';\n${boot}\n${READ}\nwindow.__row = describeLastUpdate(readLastUpdate());`);
  const out = {};
  for(let i = 0; i < w.localStorage.length; i++){ const k = w.localStorage.key(i); out[k] = w.localStorage.getItem(k); }
  return {stored: out, row: w.__row.detail, w};
}
const local = iso => { const d = new Date(iso); return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${d.getDate()}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

test('criterion 1: with no keys, one load stores diag:last-version = APP_VERSION and no diag:last-update; the row says "No update recorded since v3.985"', assert => {
  const r = load('3.985');
  assert.deepStrictEqual(r.stored, {'diag:last-version': '3.985'});
  // Review: not "No update since this copy first opened": builds before v3.985 kept no
  // version, so this first load may itself be an update. The row says since when.
  assert.strictEqual(r.row, 'No update recorded since v3.985');
  assert.strictEqual(load('3.986', r.stored).row.startsWith('v3.985 → v3.986'), true, 'the next update is recorded');
});

test('criterion 2: from 3.979 to 3.990 records {from, to, at} and the row starts "v3.979 → v3.990"; a second load on 3.990 changes nothing', assert => {
  const r = load('3.990', {'diag:last-version': '3.979'});
  const rec = JSON.parse(r.stored['diag:last-update']);
  assert.strictEqual(rec.from, '3.979');
  assert.strictEqual(rec.to, '3.990');
  assert.match(rec.at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  assert.strictEqual(r.stored['diag:last-version'], '3.990');
  assert.strictEqual(r.row, `v3.979 → v3.990, ${local(rec.at)}`);
  const again = load('3.990', r.stored);
  assert.deepStrictEqual(again.stored, r.stored, 'nothing changes');
  assert.strictEqual(again.row, r.row);
  const next = load('3.991', r.stored);
  assert.strictEqual(JSON.parse(next.stored['diag:last-update']).from, '3.990', 'the next update replaces it');
});

test('criterion 3: from 3.990 back to 3.989.1, the row says "(an earlier version)"; a forward update does not', assert => {
  const r = load('3.989.1', {'diag:last-version': '3.990'});
  assert.match(r.row, /^v3\.990 → v3\.989\.1, .+ \(an earlier version\)$/);
  assert.ok(!/earlier/.test(load('3.990', {'diag:last-version': '3.989.1'}).row));
});

test('§4a: a device saved by the current release keeps its keys; damaged or unreadable keys never throw', assert => {
  const saved = {'trainingLog_usr1:weight-log': '[{"date":"2026-12-01","weight":180}]', 'trainingLog_usr1:whats-new-last-seen': '3.984', 'diag:errors': '[]', 'diag:viewport-seen': '[]'};
  const r = load('3.985', saved);
  for(const [k, v] of Object.entries(saved)) assert.strictEqual(r.stored[k], v, k + ' unchanged');
  assert.strictEqual(Object.keys(r.stored).length, Object.keys(saved).length + 1, 'only diag:last-version added');
  assert.strictEqual(load('3.985', {'diag:last-version': '3.984', 'diag:last-update': '{not json'}).row.startsWith('v3.984 → v3.985'), true, 'a damaged record is replaced on the update');
  assert.strictEqual(load('3.985', {'diag:last-version': '3.985', 'diag:last-update': '{not json'}).row, 'No update recorded since v3.985', 'an unreadable record reads as none');
  const dom = new JSDOM('<!DOCTYPE html><body></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
  dom.window.Storage.prototype.getItem = () => { throw new Error('SecurityError'); };
  assert.doesNotThrow(() => dom.window.eval(`var APP_VERSION = '3.985';\n${BOOT}\n${READ}\ndescribeLastUpdate(readLastUpdate());`));
});

test('sabotage: with diag:last-update written on the first load too, criterion 1 fails', assert => {
  const site = '    if(last) localStorage.setItem(LAST_UPDATE_KEY';
  assert.strictEqual(BOOT.split(site).length, 2, 'anchor: the guarded write, once');
  const r = load('3.985', {}, BOOT.replace(site, '    localStorage.setItem(LAST_UPDATE_KEY'));
  assert.ok('diag:last-update' in r.stored, 'criterion 1\'s "no diag:last-update" fails');
});

// Criterion 4: the real runDiagnostics and the real export.
const FNS = ['escapeHtml', 'diagDetail', 'diagRow', 'describeInstallMode', 'diagLocalTime', 'describeRecentErrors', 'recentErrorsReportLines', 'diagReportText', 'copyText', 'runDiagnostics'];
test('criterion 4: the row sits after Build freshness, and the copied report\'s "Last update:" line equals the row\'s text', async assert => {
  for(const stored of [{}, {'diag:last-version': '3.979'}, {'diag:last-version': '3.990'}]){
    const dom = new JSDOM('<!DOCTYPE html><body><div id="diagResults"></div></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
    const w = dom.window, copied = [];
    Object.defineProperty(w.navigator, 'clipboard', {value: {writeText: async t => { copied.push(t); }}, configurable: true});
    for(const [k, v] of Object.entries(stored)) w.localStorage.setItem(k, v);
    w.eval(`var APP_NAME = 'Platestep', APP_VERSION = '3.989.1', SCHEMA_VERSION = 18;
      ${BOOT}
      ${READ}
      window.storage = {get: async () => null, set: async () => {}};
      var WHATS_NEW = {};
      function icon(n){ return '<i>' + n + '</i>'; }
      function isStoreApp(){ return false; } function runningInstalled(){ return true; } function isAppleTouchDevice(){ return true; }
      async function checkBuildFreshness(){ return {ok: true, stale: false, running: '3.989.1', served: '3.989.1'}; }
      async function checkManifest(){ return {ok: true, detail: 'ok'}; }
      async function checkServiceWorker(){ return {ok: true, detail: 'active'}; }
      async function checkStorageHealth(){ return {ok: true, detail: '1.2 MB used'}; }
      async function checkBackupAge(){ return {ok: true, detail: 'Last backup today.'}; }
      async function checkFirstMonth(){ return {ok: true, detail: 'n/a'}; }
      function checkBootPerformance(){ return {ok: true, detail: '420 ms'}; }
      function checkScreen(){ return {ok: true, detail: '402×874'}; }
      function showCreaseGuide(){} function showPaintTest(){} function openWhatsNew(){}
      ${FNS.map(f => extractFunction(src, f)).join('\n')}`);
    await w.runDiagnostics();
    const rows = [...w.document.querySelectorAll('.diag-row')];
    const labels = rows.map(r => r.querySelector('b').textContent);
    assert.strictEqual(labels.indexOf('Last update'), labels.indexOf('Build freshness') + 1, 'after Build freshness');
    const text = rows[labels.indexOf('Last update')].querySelector('.diag-detail').textContent;
    w.document.getElementById('diagCopyReport').click();
    await new Promise(r => setTimeout(r, 20));
    const line = copied[0].split('\n').find(l => l.startsWith('Last update: '));
    assert.strictEqual(line, 'Last update: ' + text, JSON.stringify(stored));
  }
});

test('criterion 4: a real export (the #exportDataBtn handler over the real namespaced storage) holds neither key', async assert => {
  const start = "document.getElementById('exportDataBtn').addEventListener('click', async ()=>{";
  const i = src.indexOf(start), e = src.indexOf('\n});', i);
  assert.ok(i > 0 && src.indexOf(start, i + 1) === -1, 'anchor: one export handler');
  const dom = new JSDOM('<!DOCTYPE html><body><button id="exportDataBtn">Export my data</button></body>', {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window, el = w.document.createElement('script');
  w.localStorage.setItem('diag:last-version', '3.979');
  el.textContent = [
    `function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
     function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
     var APP_VERSION = '3.985', SCHEMA_VERSION = 18, APP_NAME = 'Platestep', userProfile = {name: 'Jordan'};
     async function getPhotoIndex(){ return []; } function renderTodayInsights(){}
     window.Blob = function(parts){ window.__file = parts.join(''); };
     URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
     HTMLAnchorElement.prototype.click = function(){};`,
    BOOT,
    extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'),
    ...['getTodayKey', 'appSlug', 'isApiKeyStorageKey'].map(f => extractFunction(src, f)),
    `window.storage = buildNamespacedStorage('1');
     localStorage.setItem('trainingLog_usr1:weight-log', '[{"date":"2026-12-01","weight":180}]');
     document.getElementById('exportDataBtn').addEventListener('click', async ()=>{ ${src.slice(i + start.length, e)} });`].join('\n\n');
  w.document.body.appendChild(el);
  assert.ok(w.localStorage.getItem('diag:last-update') && w.localStorage.getItem('diag:last-version') === '3.985', 'anchor: both keys on the device');
  w.document.getElementById('exportDataBtn').click();
  for(let k = 0; k < 50 && !w.__file; k++) await new Promise(r => setTimeout(r, 10));
  const out = JSON.parse(w.__file);
  assert.ok('weight-log' in out.data, 'anchor: user data is exported');
  assert.ok(!w.__file.includes('diag:last') && !w.__file.includes('3.979'), 'neither key in the backup');
});

run();
