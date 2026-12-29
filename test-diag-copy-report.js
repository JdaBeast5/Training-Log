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
const { readIndexSource, extractFunction, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-diag-copy-report.js');
const FNS = ['escapeHtml', 'diagDetail', 'diagRow', 'diagReportText', 'copyText', 'runDiagnostics'];

async function tap(source = SRC){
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
    window.storage = {get: async () => null, set: async k => { __stored.push(k); }, delete: async k => { __stored.push(k); }};
    var WHATS_NEW = {};
    function icon(n){ return '<i>' + n + '</i>'; }
    function isStoreApp(){ return false; }
    function runningInstalled(){ return true; }
    async function checkBuildFreshness(){ return {ok: true, stale: false, running: '3.972', served: '3.972'}; }
    async function checkManifest(){ return {ok: true, detail: 'ok'}; }
    async function checkServiceWorker(){ return {ok: true, detail: 'active · cache v3.972'}; }
    async function checkStorageHealth(){ return {ok: true, detail: '1.2 MB used'}; }
    async function checkBackupAge(){ return {ok: true, detail: 'Last backup 2 days ago'}; }
    async function checkFirstMonth(){ return {ok: true, detail: 'Started 2026-11-01'}; }
    function checkBootPerformance(){ return {ok: true, detail: '420 ms'}; }
    function checkScreen(){ return {ok: true, detail: '869×1229 · @3x · standalone'}; }
    function showCreaseGuide(){} function showPaintTest(){} function openWhatsNew(){} function compareVersions(a, b){ return 0; }
    ${FNS.map(f => extractFunction(source, f)).join('\n')}
  `);
  await w.runDiagnostics();
  const rows = Object.fromEntries([...w.document.querySelectorAll('.diag-row')].map(r => [r.querySelector('b').textContent, (r.querySelector('.diag-detail') || {}).textContent || '']));
  const btn = w.document.getElementById('diagCopyReport');
  btn.click();
  await new Promise(r => setTimeout(r, 20));
  return {copied, fetched, stored, rows, label: btn.textContent, ua: w.navigator.userAgent};
}

test('1: Copy report copies every field, each as its row shows it', async assert => {
  const r = await tap();
  assert.strictEqual(r.copied.length, 1, 'copied once');
  const lines = r.copied[0].split('\n');
  assert.strictEqual(lines[0], 'Platestep report');
  assert.strictEqual(lines[1], 'Platestep v3.972 · schema v17', 'the footer stamp');
  assert.strictEqual(lines[2], 'Build freshness: ' + r.rows['Build freshness']);
  assert.strictEqual(r.rows['Build freshness'], 'Up to date (v3.972)', 'anchor: the row');
  assert.strictEqual(lines[3], 'Service worker: ' + r.rows['Service worker']);
  assert.strictEqual(lines[4], 'Install mode: Home Screen app');
  assert.strictEqual(lines[5], 'Screen: ' + r.rows['Screen']);
  assert.strictEqual(lines[6], 'OS and browser: ' + r.ua);
  assert.match(lines[7], /^Date: \d{4}-\d{2}-\d{2}T/);
  assert.deepStrictEqual(lines.slice(8), ['', 'What I was doing:', '', 'What happened:', '']);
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

test('sabotage: with the profile name added to the block, criterion 2 catches it', async assert => {
  const site = "    `${APP_NAME} report`,\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the report title line, once');
  const t = (await tap(SRC.replace(site, site + "    `Name: ${userProfile.name}`,\n"))).copied[0];
  assert.ok(t.includes('Samantha'), 'the sabotaged block has the name, which criterion 2 rejects');
});

run();
