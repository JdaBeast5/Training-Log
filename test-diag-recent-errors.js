'use strict';
// v3.984 (BL-228, tester intake option D): App Health Check lists the last errors on
// this device. The page's first script keeps them in raw localStorage (diag:errors):
// at most 5, newest last, the same error again counted (up to 99), quoted text
// replaced, never preventDefault, never throwing. A "Recent errors" row after Cold
// start, and the copied report lists them. Backups never carry the key.
//
// Real invocation: the real early <script> (taken from index.html by its key) runs in
// jsdom and real events are dispatched at window; the real runDiagnostics draws the
// row and copies the report (checks stubbed at their boundary, as in
// test-diag-copy-report.js); the real export handler over the real namespaced storage.
// Sabotage: remove the quoted-text scrub (criterion 1 fails on "Fixture"); remove the
// de-duplication (criterion 2's count fails). Both run below on patched source.
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-diag-recent-errors.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const src = readIndexSource();
const EARLY = (()=>{
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(b => b.includes("var DIAG_ERRORS_KEY = 'diag:errors'"));
  if(blocks.length !== 1) throw new Error('anchor: one early errors script, found ' + blocks.length);
  return blocks[0];
})();

test('anchor: the errors script comes before the launch script and the main script', assert => {
  const at = html.indexOf("var DIAG_ERRORS_KEY = 'diag:errors'");
  assert.ok(at > 0 && at < html.indexOf('(function launch(){') && at < html.indexOf("const APP_VERSION = '"));
  assert.ok(!/preventDefault/.test(EARLY.replace(/\/\/[^\n]*/g, '')), 'it never calls preventDefault');
});

// A page with only the early script; appVersion undefined = still booting.
function page({appVersion = '3.984', early = EARLY, seed} = {}){
  const errors = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(e));
  const dom = new JSDOM('<!DOCTYPE html><body></body>', {runScripts: 'dangerously', url: 'https://platestep.test/', virtualConsole: vc});
  const w = dom.window;
  if(seed) w.localStorage.setItem('diag:errors', JSON.stringify(seed));
  const el = w.document.createElement('script');
  el.textContent = (appVersion ? `var APP_VERSION = '${appVersion}';\n` : '') + early;
  w.document.body.appendChild(el);
  return {w, errors, stored: () => JSON.parse(w.localStorage.getItem('diag:errors') || 'null')};
}
const fire = (w, message, filename = 'https://platestep.test/index.html?v=3', lineno = 1234, colno = 5) => {
  const ev = new w.ErrorEvent('error', {message, filename, lineno, colno, cancelable: true});
  w.dispatchEvent(ev);
  return ev;
};
const reject = (w, reason) => { const ev = new w.Event('unhandledrejection'); ev.reason = reason; w.dispatchEvent(ev); };

test('criterion 1: a JSON error quoting stored text keeps no quoted text; v is APP_VERSION; where is the file name with line and column', assert => {
  const {w, stored} = page();
  const ev = fire(w, `Unexpected token 'a', "172 lb Fixture" is not valid JSON`);
  const list = stored();
  assert.strictEqual(list.length, 1);
  assert.ok(!/172 lb/.test(list[0].msg) && !/Fixture/.test(list[0].msg), list[0].msg);
  assert.strictEqual(list[0].msg, 'Unexpected token "…", "…" is not valid JSON');
  assert.strictEqual(list[0].v, '3.984');
  assert.strictEqual(list[0].where, 'index.html:1234:5');
  assert.match(list[0].at, /^\d{4}-\d{2}-\d{2}T/);
  assert.strictEqual(ev.defaultPrevented, false, 'the browser handles it as before');
});

test('criterion 1: before the main script runs, v is "boot"; a word\'s apostrophe stays (Safari\'s "Can\'t find variable"); an unclosed quote is cut; 140 characters at most', assert => {
  const {w, stored} = page({appVersion: null});
  fire(w, "Can't find variable: renderToday");
  fire(w, 'JSON Parse error: Unterminated string "172 lb Fix', 'https://platestep.test/content-exercises.js', 9, 0);
  fire(w, 'x'.repeat(300));
  const list = stored();
  assert.strictEqual(list[0].v, 'boot');
  assert.strictEqual(list[0].msg, "Can't find variable: renderToday");
  assert.strictEqual(list[1].msg, 'JSON Parse error: Unterminated string "…"');
  assert.strictEqual(list[1].where, 'content-exercises.js:9');
  assert.strictEqual(list[2].msg.length, 140);
});

test('review: quoted JSON with quotes inside leaves no stored text between pairs', assert => {
  const {w, stored} = page();
  fire(w, `Unexpected token 'x', "x{"name":"Jane","note":"knee pain"}" is not valid JSON`);
  fire(w, 'SyntaxError: JSON.parse: bad `a "b" c` here');
  const [a, b] = stored();
  assert.ok(!/Jane|knee|name|note/.test(a.msg), a.msg);
  assert.strictEqual(a.msg, 'Unexpected token "…", "…" is not valid JSON');
  assert.strictEqual(b.msg, 'SyntaxError: JSON.parse: bad "…" here');
});

test('review: an error while the main script is still before its const APP_VERSION (the temporal dead zone) is recorded, as "boot"', assert => {
  const p = page({appVersion: null});
  const el = p.w.document.createElement('script');
  el.textContent = `undefinedCallBeforeVersion(); const APP_VERSION = '3.984';`;
  p.w.document.body.appendChild(el);
  const list = p.stored();
  assert.ok(list && list.length === 1, 'recorded: ' + JSON.stringify(list));
  assert.strictEqual(list[0].v, 'boot');
  assert.match(list[0].msg, /undefinedCallBeforeVersion/);
});

test('criterion 2: an unhandled rejection adds an entry; seven distinct keep the newest 5; the same error three times is one entry, count 3; the count stops at 99 and stops writing', assert => {
  const {w, stored} = page();
  reject(w, new w.Error('x'));
  assert.strictEqual(stored().length, 1);
  assert.strictEqual(stored()[0].msg, 'x');
  for(let i = 1; i <= 7; i++) fire(w, 'boom ' + i, 'https://platestep.test/index.html', i, 1);
  assert.deepStrictEqual(stored().map(e => e.msg), ['boom 3', 'boom 4', 'boom 5', 'boom 6', 'boom 7']);
  const p2 = page();
  for(let i = 0; i < 3; i++) fire(p2.w, 'same');
  assert.strictEqual(p2.stored().length, 1);
  assert.strictEqual(p2.stored()[0].count, 3);
  // The count stops at 99 (counts carry across page loads).
  const p4 = page({seed: [{at: '2026-12-30T10:00:00.000Z', v: '3.984', msg: 'same', where: 'index.html:1234:5', count: 98}]});
  let writes = 0; const set = p4.w.Storage.prototype.setItem;
  p4.w.Storage.prototype.setItem = function(){ writes++; return set.apply(this, arguments); };
  fire(p4.w, 'same'); fire(p4.w, 'same'); fire(p4.w, 'same');
  assert.strictEqual(p4.stored()[0].count, 99, 'capped');
  assert.strictEqual(writes, 1, 'no more writes once capped');
  // Review: two errors taking turns are two entries with counts, and the first crash stays.
  const p5 = page();
  fire(p5.w, 'the first crash');
  for(let i = 0; i < 6; i++){ fire(p5.w, 'loop A'); fire(p5.w, 'loop B'); }
  assert.deepStrictEqual(p5.stored().map(e => [e.msg, e.count]), [['the first crash', 1], ['loop A', 6], ['loop B', 6]]);
  // Review: at most 20 writes per page load.
  const p6 = page(); let w6 = 0; const set6 = p6.w.Storage.prototype.setItem;
  p6.w.Storage.prototype.setItem = function(){ w6++; return set6.apply(this, arguments); };
  for(let i = 0; i < 30; i++) fire(p6.w, 'distinct ' + i);
  assert.strictEqual(w6, 20, 'the write budget');
  assert.strictEqual(p6.stored()[4].msg, 'distinct 19');
  const p3 = page();
  reject(p3.w, 'plain string'); reject(p3.w, {code: 7});
  assert.deepStrictEqual(p3.stored().map(e => e.msg), ['plain string', 'Unhandled promise rejection']);
});

test('review: the browser\'s ResizeObserver loop notice and a detail-less cross-origin "Script error." are not recorded', assert => {
  const {w, stored} = page();
  fire(w, 'ResizeObserver loop completed with undelivered notifications.');
  fire(w, 'ResizeObserver loop limit exceeded');
  fire(w, 'Script error.', '', 0, 0);
  assert.strictEqual(stored(), null, 'nothing written');
  fire(w, 'TypeError: x is undefined');
  assert.strictEqual(stored().length, 1, 'anchor: a real error still is');
});

test('criterion 3: localStorage throwing (set or get) never throws out of the listener', assert => {
  const {w, errors} = page();
  w.Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); };
  fire(w, 'a'); reject(w, new w.Error('b'));
  w.Storage.prototype.getItem = () => { throw new Error('SecurityError'); };
  fire(w, 'c');
  assert.doesNotThrow(() => w.recordAppError('d', 'x.js', 1, 1));
  assert.deepStrictEqual(errors.map(e => e.message), [], 'no listener exception reported');
});

test('§4a: a device saved by the current release (no diag:errors, its own keys) keeps every key as it was; a damaged note is started afresh', assert => {
  const {w, stored} = page();
  const saved = {'trainingLog_usr1:weight-log': '[{"date":"2026-12-01","weight":180}]', 'trainingLog_usr1:last-backup': '2026-12-28', 'diag:viewport-seen': '[]', 'trainingLog_profiles': '[{"id":"1"}]'};
  for(const [k, v] of Object.entries(saved)) w.localStorage.setItem(k, v);
  fire(w, 'a');
  for(const [k, v] of Object.entries(saved)) assert.strictEqual(w.localStorage.getItem(k), v, k + ' unchanged');
  assert.strictEqual(w.localStorage.length, Object.keys(saved).length + 1, 'only diag:errors added');
  w.localStorage.setItem('diag:errors', '{not json');
  fire(w, 'b');
  assert.deepStrictEqual(stored().map(e => e.msg), ['b']);
  w.localStorage.setItem('diag:errors', '{"a":1}');
  fire(w, 'c');
  assert.deepStrictEqual(stored().map(e => e.msg), ['c']);
});

test('sabotage: without the quoted-text scrub, criterion 1 fails on "Fixture"; without the de-duplication, criterion 2\'s count fails', assert => {
  const scrub = "return String(text == null ? '' : text)\n    .replace(";
  assert.strictEqual(EARLY.split(scrub).length, 2, 'anchor: the scrub, once');
  const noScrub = page({early: EARLY.replace(scrub, "return String(text == null ? '' : text); (''\n    .replace(").replace(".slice(0, 140);\n}", ".slice(0, 140));\n}")});
  fire(noScrub.w, `Unexpected token 'a', "172 lb Fixture" is not valid JSON`);
  assert.ok(/Fixture/.test(noScrub.stored()[0].msg), 'the unscrubbed message keeps the stored text');
  const dedupe = 'if(list[i].msg === msg && list[i].where === where) same = i;';
  assert.strictEqual(EARLY.split(dedupe).length, 2, 'anchor: the de-duplication, once');
  const noDedupe = page({early: EARLY.replace(dedupe, 'if(false) same = i;')});
  for(let i = 0; i < 3; i++) fire(noDedupe.w, 'same');
  assert.notStrictEqual(noDedupe.stored().length, 1, 'three entries, not one with count 3');
});

// Criterion 4: the real runDiagnostics (checks stubbed as in test-diag-copy-report.js).
const FNS = ['escapeHtml', 'diagDetail', 'diagRow', 'describeInstallMode', 'diagLocalTime', 'describeRecentErrors', 'recentErrorsReportLines', 'readLastUpdate', 'describeLastUpdate' /* v3.985 (BL-227) */, 'diagReportText', 'copyText', 'runDiagnostics'];
async function diagnose(seed){
  const dom = new JSDOM('<!DOCTYPE html><body><div id="diagResults"></div></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
  const w = dom.window, copied = [];
  Object.defineProperty(w.navigator, 'clipboard', {value: {writeText: async t => { copied.push(t); }}, configurable: true});
  if(seed) w.localStorage.setItem('diag:errors', JSON.stringify(seed));
  w.eval(`var APP_NAME = 'Platestep', APP_VERSION = '3.984', SCHEMA_VERSION = 18;
    ${EARLY}
    window.storage = {get: async () => null, set: async () => {}};
    var WHATS_NEW = {};
    function icon(n){ return '<i>' + n + '</i>'; }
    function isStoreApp(){ return false; } function runningInstalled(){ return true; } function isAppleTouchDevice(){ return true; }
    async function checkBuildFreshness(){ return {ok: true, stale: false, running: '3.984', served: '3.984'}; }
    async function checkManifest(){ return {ok: true, detail: 'ok'}; }
    async function checkServiceWorker(){ return {ok: true, detail: 'active'}; }
    async function checkStorageHealth(){ return {ok: true, detail: '1.2 MB used'}; }
    async function checkBackupAge(){ return {ok: true, detail: 'Last backup today.'}; }
    async function checkFirstMonth(){ return {ok: true, detail: 'n/a'}; }
    function checkBootPerformance(){ return {ok: true, detail: '420 ms'}; }
    function checkScreen(){ return {ok: true, detail: '402×874'}; }
    function showCreaseGuide(){} function showPaintTest(){} function openWhatsNew(){} function compareVersions(){ return 0; }
    ${FNS.map(f => extractFunction(src, f)).join('\n')}`);
  await w.runDiagnostics();
  const rows = [...w.document.querySelectorAll('.diag-row')];
  const row = rows.find(r => r.querySelector('b').textContent === 'Recent errors');
  w.document.getElementById('diagCopyReport').click();
  await new Promise(r => setTimeout(r, 20));
  return {order: rows.map(r => r.querySelector('b').textContent), state: row && (row.className.match(/diag-(good|warn|bad)/) || [])[1],
    text: row && (row.querySelector('.diag-detail') || {}).textContent, report: copied[0]};
}
const local = iso => { const d = new Date(iso), p = n => String(n).padStart(2, '0'); return {date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}`}; };

test('criterion 4: the row\'s three states, after Cold start; the copied block lists every entry', async assert => {
  const none = await diagnose();
  assert.strictEqual(none.order.indexOf('Recent errors'), none.order.indexOf('Cold start') + 1);
  assert.strictEqual(none.state, 'good');
  assert.strictEqual(none.text, 'None recorded on this device.');
  assert.ok(none.report.split('\n').includes('Recent errors: none'));

  const seed = [
    {at: '2026-12-29T10:00:00.000Z', v: '3.983', msg: 'old one', where: 'index.html:10:2', count: 1},
    {at: '2026-12-30T14:05:00.000Z', v: '3.984', msg: 'Unexpected token "…", "…" is not valid JSON', where: 'index.html:1234:5', count: 3},
  ];
  const now = await diagnose(seed), n = local(seed[1].at), o = local(seed[0].at);
  assert.strictEqual(now.state, 'warn');
  assert.strictEqual(now.text, `4 recorded; newest ${n.date} ${n.time} on v3.984: Unexpected token "…", "…" is not valid JSON (index.html:1234:5)`);
  const lines = now.report.split('\n'), at = lines.indexOf('Recent errors:');
  assert.ok(at > 0, 'the heading');
  assert.deepStrictEqual(lines.slice(at + 1, at + 3), [
    `  ${o.date} ${o.time} v3.983: old one (index.html:10:2)`,
    `  ${n.date} ${n.time} v3.984 ×3: Unexpected token "…", "…" is not valid JSON (index.html:1234:5)`,
  ]);
  assert.match(lines[at + 3], /^OS and browser: /);

  const boot = await diagnose([{at: '2026-12-30T14:05:00.000Z', v: 'boot', msg: 'x is not defined', where: 'index.html:9000:1', count: 1}]);
  assert.strictEqual(boot.state, 'warn', 'review: a boot error reads as this build\'s');
  assert.strictEqual(boot.text, `1 recorded; newest ${n.date} ${n.time} on vboot: x is not defined (index.html:9000:1)`);
  const older = await diagnose(seed.slice(0, 1));
  assert.strictEqual(older.state, 'good');
  assert.strictEqual(older.text, `None on v3.984; last on v3.983, ${o.date}`);
});

test('criterion 5: a real export (the #exportDataBtn handler over the real namespaced storage) holds no diag:errors', async assert => {
  const start = "document.getElementById('exportDataBtn').addEventListener('click', async ()=>{";
  const i = src.indexOf(start), e = src.indexOf('\n});', i);
  assert.ok(i > 0 && src.indexOf(start, i + 1) === -1, 'anchor: one export handler');
  const dom = new JSDOM('<!DOCTYPE html><body><button id="exportDataBtn">Export my data</button></body>', {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window, el = w.document.createElement('script');
  el.textContent = [
    `function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
     function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
     var APP_VERSION = '3.984', SCHEMA_VERSION = 18, APP_NAME = 'Platestep', userProfile = {name: 'Jordan'};
     async function getPhotoIndex(){ return []; } function renderTodayInsights(){}
     window.Blob = function(parts){ window.__file = parts.join(''); };
     URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
     HTMLAnchorElement.prototype.click = function(){};`,
    EARLY,
    extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'),
    ...['getTodayKey', 'appSlug', 'isApiKeyStorageKey'].map(f => extractFunction(src, f)),
    `window.storage = buildNamespacedStorage('1');
     localStorage.setItem('trainingLog_usr1:weight-log', '[{"date":"2026-12-01","weight":180}]');
     recordAppError('boom', 'https://platestep.test/index.html', 1, 1);
     document.getElementById('exportDataBtn').addEventListener('click', async ()=>{ ${src.slice(i + start.length, e)} });`].join('\n\n');
  w.document.body.appendChild(el);
  assert.ok(w.localStorage.getItem('diag:errors'), 'anchor: an error is recorded on the device');
  w.document.getElementById('exportDataBtn').click();
  for(let k = 0; k < 50 && !w.__file; k++) await new Promise(r => setTimeout(r, 10));
  assert.ok(w.__file, 'the export produced a file');
  const out = JSON.parse(w.__file);
  assert.ok('weight-log' in out.data, 'anchor: user data is exported');
  assert.ok(!w.__file.includes('diag:errors') && !w.__file.includes('boom'), 'no error note in the backup');
});

run();
