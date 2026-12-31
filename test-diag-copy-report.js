'use strict';
// v3.972 (BL-219, tester intake option A): App Health Check's "Copy report" copies a
// plain-text block: the footer stamp, build freshness, service worker, install mode,
// screen, OS and browser, the date, then "What I was doing:" and "What happened:".
// It sends nothing, stores nothing, and holds no profile name, keys, sets or body data.
// Real: runDiagnostics, diagRow, diagDetail, diagReportText and copyText, in jsdom;
// the checks are stubbed at their boundary (fixed results), the clipboard records.
//  1. Tapping the button copies every field, each read from the same value its row shows.
//  2. No profile name, API key, set, weight or measurement, though all exist.
//  3. Offline (no network at all), it still copies; nothing is fetched or stored.
// Sabotage: put the profile name in the block, and criterion 2 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-diag-copy-report.js');
const FNS = ['escapeHtml', 'diagDetail', 'diagRow', 'describeInstallMode' /* v3.982 (UX-147) */, 'diagLocalTime', 'describeRecentErrors', 'recentErrorsReportLines' /* v3.984 (BL-228) */, 'readLastUpdate', 'describeLastUpdate' /* v3.985 (BL-227) */, 'describeBackupAge' /* v3.983 (BL-229) */, 'describeUseSoFar', 'checkUseSoFar', 'dateKeyMinusDays', 'isCustomProgramKey' /* v4.003 (BL-247) */, 'diagReportText', 'copyText', 'runDiagnostics'];

// env (v3.982, UX-147): how the app is open: store, installed (Home Screen), apple (iPhone or iPad).
async function tap(source = SRC, env = {installed: true}){
  const dom = new JSDOM('<!DOCTYPE html><body><div id="diagResults"></div></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
  const w = dom.window;
  const copied = [], fetched = [], stored = [];
  Object.defineProperty(w.navigator, 'clipboard', {value: {writeText: async t => { copied.push(t); }}, configurable: true});
  Object.defineProperty(w.navigator, 'onLine', {value: false, configurable: true});
  w.fetch = async u => { fetched.push(String(u)); throw new Error('offline'); };
  w.__stored = stored;
  w.eval(`
    var APP_NAME = 'Platestep', APP_VERSION = '3.972', SCHEMA_VERSION = 17;
    var userProfile = {name: 'Samantha Q', weight: 172}; // exists, never copied
    localStorage.setItem('trainingLog_usr1:anthropic-api-key', 'sk-ant-secret-123');
    localStorage.setItem('trainingLog_usr1:ex:strength:d1:0', JSON.stringify([{date: '2026-12-20', sets: [{weight: 315, reps: 5}]}]));
    // v4.003 (BL-247): Use so far reads workout-time:<date>, last-backup and imported: keys.
    var __use = ${JSON.stringify(Object.assign({days: [], imported: false, program: 'strength'}, env.use || {}))};
    var __lastBackup = ${JSON.stringify(env.lastBackup === undefined ? '2026-12-28' : env.lastBackup)};
    window.storage = {get: async k => k === 'last-backup' && __lastBackup ? {key: k, value: __lastBackup} : null, set: async k => { __stored.push(k); }, delete: async k => { __stored.push(k); },
      list: async prefix => ({keys: prefix === 'workout-time:' ? __use.days.map(d => 'workout-time:' + d) : prefix === 'imported:' && __use.imported ? ['imported:hevy:1'] : []})};
    var IMPORTED_PREFIX = 'imported:', CUSTOM_PROGRAM_PREFIX = 'custom-', activeProgram = __use.program;
    function getTodayKey(){ return ${JSON.stringify(env.today || '2026-12-30')}; }
    var WHATS_NEW = {};
    function icon(n){ return '<i>' + n + '</i>'; }
    function isStoreApp(){ return ${!!env.store}; }
    function runningInstalled(){ return ${!!(env.store || env.installed)}; }
    function isAppleTouchDevice(){ return ${!!env.apple}; }
    async function checkBuildFreshness(){ return {ok: true, stale: false, running: '3.972', served: '3.972'}; }
    async function checkManifest(){ return {ok: true, detail: 'ok'}; }
    async function checkServiceWorker(){ return {ok: true, detail: 'active · cache v3.972'}; }
    async function checkStorageHealth(){ return {ok: true, detail: '1.2 MB used'}; }
    async function checkBackupAge(){ return describeBackupAge(${JSON.stringify(env.lastBackup === undefined ? '2026-12-28' : env.lastBackup)}, '2026-12-30'); } // v3.983 (BL-229): the real wording
    async function checkFirstMonth(){ return {ok: true, detail: 'Started 2026-11-01'}; }
    function checkBootPerformance(){ return {ok: true, detail: '420 ms'}; }
    function checkScreen(){ return {ok: true, detail: '869×1229 · @3x · standalone'}; }
    function showCreaseGuide(){} function showPaintTest(){} function openWhatsNew(){} function compareVersions(a, b){ return 0; }
    ${FNS.map(f => extractFunction(source, f)).join('\n')}
  `);
  await w.runDiagnostics();
  const order = [...w.document.querySelectorAll('.diag-row b')].map(b => b.textContent);
  const states = Object.fromEntries([...w.document.querySelectorAll('.diag-row')].map(r => [r.querySelector('b').textContent, (r.className.match(/diag-(good|warn|bad)/) || [])[1]]));
  const rows = Object.fromEntries([...w.document.querySelectorAll('.diag-row')].map(r => [r.querySelector('b').textContent, (r.querySelector('.diag-detail') || {}).textContent || '']));
  const btn = w.document.getElementById('diagCopyReport');
  btn.click();
  await new Promise(r => setTimeout(r, 20));
  return {copied, fetched, stored, rows, order, states, label: btn.textContent, ua: w.navigator.userAgent};
}

test('1: Copy report copies every field, each as its row shows it', async assert => {
  const r = await tap();
  assert.strictEqual(r.copied.length, 1, 'copied once');
  const lines = r.copied[0].split('\n');
  assert.strictEqual(lines[0], 'Platestep report');
  assert.strictEqual(lines[1], 'Platestep v3.972 · schema v17', 'the footer stamp');
  assert.strictEqual(lines[2], 'Build freshness: ' + r.rows['Build freshness']);
  assert.strictEqual(r.rows['Build freshness'], 'Up to date (v3.972)', 'anchor: the row');
  assert.strictEqual(lines[3], 'Last update: ' + r.rows['Last update'], 'v3.985 (BL-227): the row\'s text (test-diag-last-update.js has the cases)');
  assert.strictEqual(r.rows['Last update'], 'No update recorded since v3.972');
  assert.strictEqual(lines[4], 'Service worker: ' + r.rows['Service worker']);
  assert.strictEqual(lines[5], 'Install mode: ' + r.rows['Opened as']);
  assert.strictEqual(r.rows['Opened as'], 'Home Screen app', 'anchor: the row (v3.982, UX-147)');
  assert.strictEqual(lines[6], 'Storage: ' + r.rows['Storage']); // v3.983 (BL-229)
  assert.strictEqual(r.rows['Storage'], '1.2 MB used', 'anchor: the Storage row');
  assert.strictEqual(lines[7], 'Backup: ' + r.rows['Backup']);
  assert.strictEqual(r.rows['Backup'], 'Last backup 2 days ago.', 'anchor: the Backup row');
  assert.strictEqual(lines[8], 'Use so far: ' + r.rows['Use so far'], 'v4.003 (BL-247): after Backup, as its row shows it');
  assert.strictEqual(lines[9], 'Screen: ' + r.rows['Screen']);
  assert.strictEqual(lines[10], 'Recent errors: none', 'v3.984 (BL-228): none recorded (test-diag-recent-errors.js has the entries)');
  assert.strictEqual(lines[11], 'OS and browser: ' + r.ua);
  assert.match(lines[12], /^Date: \d{4}-\d{2}-\d{2}T/);
  assert.deepStrictEqual(lines.slice(13), ['', 'What I was doing:', '', 'What happened:', '']);
  assert.ok(!lines.some(l => /^(First month|Cold start|Manifest):/.test(l)), 'First month, Cold start and Manifest stay off the block');
  assert.strictEqual(r.label, 'Copied');
});

test('2: no profile name, API key, set, weight or measurement, though all exist', async assert => {
  const t = (await tap()).copied[0];
  for(const bad of ['Samantha', 'sk-ant', 'secret', '315', '172', 'reps']) assert.ok(!t.includes(bad), 'not in the report: ' + bad);
});

test('3: offline it still copies; nothing is fetched or stored', async assert => {
  const r = await tap();
  assert.strictEqual(r.copied.length, 1);
  assert.deepStrictEqual(r.fetched, []);
  assert.deepStrictEqual(r.stored, []);
});

// v3.982 (UX-147): an "Opened as" row, from describeInstallMode, which the report's
// "Install mode:" line reads too.
const CASES = [
  ['store app', {store: true}, 'Store app', 'good'],
  ['Home Screen copy', {installed: true, apple: true}, 'Home Screen app', 'good'],
  ['iPhone or iPad browser tab', {apple: true}, 'Browser tab. The Home Screen icon keeps a separate log from this tab.', 'warn'],
  ['other browser tab', {}, 'Browser tab', 'good'],
];
test('UX-147 criteria 1-2: each case draws its "Opened as" row (the iPhone tab a warning), and the report line equals it', async assert => {
  for(const [name, env, text, state] of CASES){
    const r = await tap(SRC, env);
    assert.strictEqual(r.rows['Opened as'], text, name + ': row text');
    assert.strictEqual(r.states['Opened as'], state, name + ': diag-' + state);
    assert.strictEqual(r.copied[0].split('\n')[5], 'Install mode: ' + text, name + ': report line');
  }
});

test('UX-147 criterion 3: row order is Build freshness, Service worker, Opened as, then the rest unchanged', async assert => {
  const r = await tap();
  assert.deepStrictEqual(r.order, ['Build freshness', 'Last update' /* v3.985 (BL-227) */, 'Service worker', 'Opened as', 'Manifest', 'Storage', 'Backup', 'Use so far' /* v4.003 (BL-247) */, 'First month', 'Cold start', 'Recent errors' /* v3.984 (BL-228) */, 'Screen']);
});

// v3.983 (BL-229): with no backup ever taken, the Backup line is the row's own text.
test('BL-229 criterion 3: no backup ever: the Backup line reads the row\'s "No backup has ever been taken on this device. …"', async assert => {
  const r = await tap(SRC, {installed: true, lastBackup: null});
  assert.strictEqual(r.rows['Backup'], 'No backup has ever been taken on this device. Everything is in this browser and nowhere else.', 'anchor: the row');
  assert.strictEqual(r.states['Backup'], 'bad');
  const lines = r.copied[0].split('\n');
  assert.strictEqual(lines[7], 'Backup: ' + r.rows['Backup']);
  assert.ok(lines.some(l => l === 'Storage: ' + r.rows['Storage']), 'the Storage line too');
});

test('BL-229 sabotage: with the Backup line dropped, criteria 1 and 3 fail', async assert => {
  const site = "    `Backup: ${diagDetail(backup)}`,\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the Backup line, once');
  const r = await tap(SRC.replace(site, ''), {installed: true, lastBackup: null});
  assert.notStrictEqual(r.copied[0].split('\n')[7], 'Backup: ' + r.rows['Backup'], 'criterion 1 and 3\'s check fails on the sabotaged block');
});

test('UX-147 sabotage: with the report\'s old inline expression back, the iPhone tab case disagrees with its row', async assert => {
  const site = "    `Install mode: ${diagDetail(install || describeInstallMode())}`,\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the Install mode line, once');
  const old = "    `Install mode: ${typeof isStoreApp === 'function' && isStoreApp() ? 'store app' : typeof runningInstalled === 'function' && runningInstalled() ? 'Home Screen app' : 'browser'}`,\n";
  const r = await tap(SRC.replace(site, old), {apple: true});
  assert.notStrictEqual(r.copied[0].split('\n')[5], 'Install mode: ' + r.rows['Opened as'], 'criterion 2 would fail');
});

test('sabotage: with the profile name added to the block, criterion 2 catches it', async assert => {
  const site = "    `${APP_NAME} report`,\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the report title line, once');
  const t = (await tap(SRC.replace(site, site + "    `Name: ${userProfile.name}`,\n"))).copied[0];
  assert.ok(t.includes('Samantha'), 'the sabotaged block has the name, which criterion 2 rejects');
});

// v4.003 (BL-247): the copied report says how far the tester has got.
const useLine = r => r.copied[0].split('\n').find(l => l.startsWith('Use so far: '));
test('BL-247 1: sets on 10, 12 and 14 Jan, a clock of 15 Jan: first set 10 Jan, 3 sessions, 3 in the last 7 days', async assert => {
  const r = await tap(SRC, {installed: true, today: '2027-01-15', lastBackup: '2027-01-14', use: {days: ['2027-01-10', '2027-01-12', '2027-01-14']}});
  assert.strictEqual(useLine(r), 'Use so far: first set 10 Jan 2027 · 3 sessions · 3 in the last 7 days · last backup 14 Jan 2027 · built-in program · imported history: no');
  assert.strictEqual(r.rows['Use so far'], useLine(r).slice('Use so far: '.length), 'the row says the same');
  const later = await tap(SRC, {installed: true, today: '2027-01-20', use: {days: ['2027-01-10', '2027-01-12', '2027-01-14']}});
  assert.match(useLine(later), /· 3 sessions · 1 in the last 7 days ·/, 'the window is the 7 days to today (14–20 Jan)');
});

test('BL-247 2: a fresh profile reads "no sets logged yet"; own routine and imported history show', async assert => {
  const r = await tap(SRC, {installed: true, lastBackup: null});
  assert.strictEqual(useLine(r), 'Use so far: no sets logged yet · last backup never · built-in program · imported history: no');
  const own = await tap(SRC, {installed: true, use: {days: ['2026-12-29'], program: 'custom-abc', imported: true}});
  assert.match(useLine(own), /· own routine · imported history: yes$/);
});

// Every MEDICAL_STYLES label, read from the source.
const MEDICAL_LABELS = (() => { const vm = require('vm'); const ctx = vm.createContext({}); vm.runInContext(extractConst(SRC, 'MEDICAL_STYLES').replace(/^const /, 'var '), ctx); return Object.values(ctx.MEDICAL_STYLES).map(v => v.label); })();
test('BL-247 3: with a medical program active, the report holds no program or style name', async assert => {
  assert.ok(MEDICAL_LABELS.includes('Prenatal') && MEDICAL_LABELS.includes('Obesity-Modified') && MEDICAL_LABELS.length === 13, 'anchor: the labels (' + MEDICAL_LABELS.length + ')');
  const r = await tap(SRC, {installed: true, use: {days: ['2026-12-29'], program: 'medical'}});
  const text = r.copied[0];
  for(const label of [...MEDICAL_LABELS, 'Medically Modified', 'medical']) assert.ok(!text.toLowerCase().includes(label.toLowerCase()), 'not in the report: ' + label);
  assert.match(useLine(r), /· built-in program ·/);
});

test('BL-247 sabotage: the program in the line fails criterion 3', async assert => {
  const site = "  parts.push(ownRoutine ? 'own routine' : 'built-in program');\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the routine part, once');
  const r = await tap(SRC.replace(site, "  parts.push(typeof activeProgram !== 'undefined' ? activeProgram : '');\n"), {installed: true, use: {days: ['2026-12-29'], program: 'medical'}});
  assert.ok(r.copied[0].toLowerCase().includes('medical'), 'broken: the program is in the report');
});

run();
