'use strict';
// v3.627 (BIZ-04): the first backup reminder after 3 sessions, not 10.
// Everything lives in one browser with no second copy, and Safari ignores
// navigator.storage.persist(); three sessions is the first point where a new
// user has a program week worth losing. BACKUP_NUDGE_REPEAT and the copy are
// unchanged.
//
// Real invocation: the real getBackupReminderInsight over the real
// buildNamespacedStorage (which throws 'not found' for a key never written,
// as on the device), with BACKUP_NUDGE_FIRST and BACKUP_NUDGE_REPEAT from the
// source. Sabotage: set BACKUP_NUDGE_FIRST back to 10 and criterion 1 fails.
const { JSDOM } = require('jsdom');
const { makeRunner, readIndexSource, extractFunction, extractConst } = require('./testHelpers.js');

const { test, run } = makeRunner('test-backup-reminder.js');
const src = readIndexSource();

function insight({dates = [], lastBackup = null} = {}){
  const dom = new JSDOM('<!DOCTYPE html><body></body>', {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window;
  const el = w.document.createElement('script');
  el.textContent = [
    `function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
     function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
     const __pre = 'trainingLog_usr1:';
     ${dates.length ? `localStorage.setItem(__pre + 'activity-dates', ${JSON.stringify(JSON.stringify(dates))});` : ''}
     ${lastBackup ? `localStorage.setItem(__pre + 'last-backup', ${JSON.stringify(lastBackup)});` : ''}`,
    extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'),
    extractConst(src, 'BACKUP_NUDGE_FIRST'), extractConst(src, 'BACKUP_NUDGE_REPEAT'), extractConst(src, 'BACKUP_EXPORT_BUTTON'),
    ...['parseDateKey', 'formatDate', 'fmtDayLabel', 'getBackupReminderInsight'].map(f => extractFunction(src, f)),
    `window.storage = buildNamespacedStorage('1');
     window.__go = getBackupReminderInsight();`].join('\n\n');
  w.document.body.appendChild(el);
  return w.__go;
}
const days = (n, from = '2026-10-01') => Array.from({length: n}, (_, i) => new Date(Date.parse(from + 'T12:00:00Z') + i * 86400000).toISOString().slice(0, 10));

test('criterion 1: 3 activity dates and no last-backup: the reminder says "Nothing here is backed up yet"', async (assert)=>{
  const text = await insight({dates: days(3)});
  assert.ok(text, 'a row');
  assert.match(text, /Nothing here is backed up yet/);
  assert.match(text, /3 sessions logged/);
});

test('criterion 2: 2 dates: nothing (and nothing at all logged: nothing, through the real storage\'s "not found")', async (assert)=>{
  assert.strictEqual(await insight({dates: days(2)}), null);
  assert.strictEqual(await insight(), null);
});

test('criterion 3: after a backup, 19 later dates: nothing; 20: the repeat text, unchanged', async (assert)=>{
  const before = days(5, '2026-09-01'), after = days(20, '2026-10-01');
  assert.strictEqual(await insight({dates: before.concat(after.slice(0, 19)), lastBackup: '2026-09-30'}), null);
  const text = await insight({dates: before.concat(after), lastBackup: '2026-09-30'});
  assert.match(text, /^<b>20 sessions since your last backup<\/b> \(/);
  assert.match(text, /Export My Data/);
});

test('the constants: the first nudge at 3, the repeat still 20', (assert)=>{
  assert.match(extractConst(src, 'BACKUP_NUDGE_FIRST'), /=\s*3;/);
  assert.match(extractConst(src, 'BACKUP_NUDGE_REPEAT'), /=\s*20;/);
});

// v3.981 (BL-226): both reminder texts carry one Export now button; the words
// before it are unchanged.
const textOf = html => new JSDOM(`<div>${html}</div>`).window.document.body;
test('BL-226 criterion 2: both reminder texts carry one Export now button; their words are unchanged', async (assert)=>{
  const first = textOf(await insight({dates: days(3)}));
  assert.strictEqual(first.querySelectorAll('button[data-backup-export]').length, 1, 'first reminder: one button');
  assert.strictEqual(first.querySelector('button[data-backup-export]').textContent, 'Export now');
  first.querySelector('.year-recap-actions').remove();
  assert.strictEqual(first.textContent, 'Nothing here is backed up yet. 3 sessions logged, and all of it lives only in this browser on this device — clearing site data or losing the phone would take it with them. Export My Data in your profile writes a JSON file you can keep anywhere.');
  const before = days(5, '2026-09-01'), after = days(20, '2026-10-01');
  const repeat = textOf(await insight({dates: before.concat(after), lastBackup: '2026-09-30'}));
  assert.strictEqual(repeat.querySelectorAll('button[data-backup-export]').length, 1, 'repeat reminder: one button');
  repeat.querySelector('.year-recap-actions').remove();
  assert.match(repeat.textContent, /^20 sessions since your last backup \([^)]+\)\. Worth running Export My Data in your profile again — it takes a second and it is the only copy that isn't in this browser\.$/);
});

// Criterion 3: the REAL export handler (download stubbed at Blob / URL), over
// the real storage, then the real reminder.
function exportHandlerBody(){
  const start = "document.getElementById('exportDataBtn').addEventListener('click', async ()=>{";
  const i = src.indexOf(start);
  assert1(src.indexOf(start, i + 1) === -1, 'one export handler');
  const e = src.indexOf('\n});', i);
  return src.slice(i + start.length, e);
}
function assert1(ok, msg){ if(!ok) throw new Error(msg); }
test('BL-226 criterion 3: the real export handler writes last-backup = today, calls renderTodayInsights once, and that render shows no backup reminder', async (assert)=>{
  const dom = new JSDOM('<!DOCTYPE html><body><button id="exportDataBtn">Export my data</button></body>', {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window;
  const el = w.document.createElement('script');
  el.textContent = [
    `function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
     function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
     localStorage.setItem('trainingLog_usr1:activity-dates', ${JSON.stringify(JSON.stringify(days(4)))});
     var APP_VERSION = '9.999', SCHEMA_VERSION = 18, APP_NAME = 'Platestep', userProfile = {name: 'Jordan'};
     async function getPhotoIndex(){ return []; }
     URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
     HTMLAnchorElement.prototype.click = function(){ window.__downloads = (window.__downloads || 0) + 1; };
     window.__renders = []; 
     async function renderTodayInsights(){ window.__renders.push(getBackupReminderInsight()); }`,
    extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'),
    extractConst(src, 'BACKUP_NUDGE_FIRST'), extractConst(src, 'BACKUP_NUDGE_REPEAT'), extractConst(src, 'BACKUP_EXPORT_BUTTON'),
    ...['parseDateKey', 'formatDate', 'fmtDayLabel', 'getBackupReminderInsight', 'getTodayKey', 'appSlug', 'isApiKeyStorageKey'].map(f => extractFunction(src, f)),
    `window.storage = buildNamespacedStorage('1');
     window.__before = getBackupReminderInsight();
     document.getElementById('exportDataBtn').addEventListener('click', async ()=>{ ${exportHandlerBody()} });`].join('\n\n');
  w.document.body.appendChild(el);
  assert.ok(await w.__before, 'anchor: the reminder shows before the export');
  w.document.getElementById('exportDataBtn').click();
  for(let i = 0; i < 50 && !w.__renders.length; i++) await new Promise(r => setTimeout(r, 10));
  await new Promise(r => setTimeout(r, 30));
  assert.strictEqual(w.__downloads, 1, 'one download');
  assert.strictEqual(w.localStorage.getItem('trainingLog_usr1:last-backup'), w.eval('getTodayKey()'), 'last-backup = today');
  assert.strictEqual(w.__renders.length, 1, 'renderTodayInsights called once');
  assert.strictEqual(await w.__renders[0], null, 'that render shows no backup reminder');
});

test('BL-226 review fix: two clicks while the first export runs make one file; a failed export re-renders Today so its button comes back', async (assert)=>{
  const mk = (failing) => {
    const dom = new JSDOM('<!DOCTYPE html><body><button id="exportDataBtn">Export my data</button></body>', {runScripts: 'dangerously', url: 'https://platestep.test/'});
    const w = dom.window, el = w.document.createElement('script');
    el.textContent = [
      `function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
       function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
       var APP_VERSION = '9.999', SCHEMA_VERSION = 18, APP_NAME = 'Platestep', userProfile = {name: 'Jordan'};
       async function getPhotoIndex(){ return []; }
       URL.createObjectURL = () => { if(${failing}) throw new Error('no blob'); return 'blob:x'; }; URL.revokeObjectURL = () => {};
       HTMLAnchorElement.prototype.click = function(){ window.__downloads = (window.__downloads || 0) + 1; };
       window.__renders = 0; function renderTodayInsights(){ window.__renders++; }`,
      extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'),
      ...['getTodayKey', 'appSlug', 'isApiKeyStorageKey'].map(f => extractFunction(src, f)),
      `window.storage = buildNamespacedStorage('1');
       document.getElementById('exportDataBtn').addEventListener('click', async ()=>{ ${exportHandlerBody()} });`].join('\n\n');
    w.document.body.appendChild(el);
    return w;
  };
  const w = mk(false), b = w.document.getElementById('exportDataBtn');
  b.click(); b.click();
  await new Promise(r => setTimeout(r, 80));
  assert.strictEqual(w.__downloads, 1, 'one file');
  assert.strictEqual(w.__renders, 1);
  b.click();
  await new Promise(r => setTimeout(r, 80));
  assert.strictEqual(w.__downloads, 2, 'the guard lets the next export through once the first ends');
  const f = mk(true);
  f.document.getElementById('exportDataBtn').click();
  await new Promise(r => setTimeout(r, 80));
  assert.strictEqual(f.__downloads, undefined, 'no file');
  assert.strictEqual(f.__renders, 1, 'Today re-rendered after the failure');
  assert.strictEqual(f.document.getElementById('exportDataBtn').textContent, 'Export failed — try again');
  assert.strictEqual(f.localStorage.getItem('trainingLog_usr1:last-backup'), null, 'a failed export moves no date');
  // Review: a second export while "Downloaded" still shows keeps the real label.
  const g = mk(false), gb = g.document.getElementById('exportDataBtn');
  g.setTimeout = (fn, ms) => ms >= 1000 ? (g.__resets = (g.__resets || []).concat([fn])) : setTimeout(fn, ms);
  gb.click(); await new Promise(r => setTimeout(r, 80));
  assert.strictEqual(gb.textContent, 'Downloaded');
  gb.click(); await new Promise(r => setTimeout(r, 80));
  assert.strictEqual(g.__downloads, 2, 'the second export ran');
  g.__resets.forEach(fn => fn());
  assert.strictEqual(gb.textContent, 'Export my data', 'the label comes back, not "Downloaded"');
});

run();
