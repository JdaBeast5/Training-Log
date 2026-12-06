'use strict';
// v3.703 (BL-87): creating a program never crashes the day picker. The
// create handler goes in through enterProgram (the selector's own steps:
// save, loadDayOrder, loadWeekProgress, renderTabs, renderWorkout), so the
// rail is the new program's days; and renderTabs skips a day id the program
// doesn't have, so a stale order can't throw.
//
// Real: wireCustomProgramUI, enterProgram, createCustomProgram (with
// makeCustomProgram, validateCustomProgramName, read/write/installCustomPrograms
// and the key helpers), saveActiveProgram, loadDayOrder, loadWeekProgress and
// renderTabs, over a stubbed window.storage, with the real Settings markup
// (#customProg*) and the real #tabs. The first suite to drive
// wireCustomProgramUI. Stubbed: renderWorkout, renderProgramSelector,
// triggerCelebration and the rail's drawing helpers (icon, plates, glyphs).
//
// Sabotage: drop loadDayOrder from enterProgram and criterion 1 fails (the
// rail throws or keeps 7 tabs); drop renderTabs' guard and criterion 3 throws.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-custom-program-create.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const box = html.match(/<div class="custom-program-box">[\s\S]*?<div id="customProgList"><\/div>\s*<\/div>/);
const tabsEl = html.match(/<div class="tabs" id="tabs"[^>]*><\/div>/);
if(!box || !tabsEl) throw new Error('real markup not found');

const SRC = [
  ...['CUSTOM_PROGRAM_MAX', 'CUSTOM_PROGRAM_MAX_DAYS', 'CUSTOM_PROGRAM_KEY', 'CUSTOM_PROGRAM_PREFIX', 'CUSTOM_PLATES'].map(n => extractConst(html, n)),
  ...['isCustomProgramKey', 'newCustomProgramKey', 'makeCustomProgram', 'validateCustomProgramName', 'readCustomPrograms',
    'writeCustomPrograms', 'installCustomPrograms', 'createCustomProgram', 'saveActiveProgram', 'loadDayOrder',
    'loadWeekProgress', 'renderTabs', 'enterProgram', 'wireCustomProgramUI', 'openCustomExerciseForm' /* 2026-12-06 (v3.734, UX-101) */].map(n => extractFunction(html, n)),
].join('\n');

function boot(){
  // 2026-12-06 (v3.734, UX-101): with the real add form, which Create opens on Today.
  const form = html.match(/<div id="customExerciseForm" class="smooth-toggle">[\s\S]*?id="customExStatus"[^>]*><\/[a-z]+>\s*<\/div><\/div>/);
  if(!form) throw new Error('#customExerciseForm markup not found');
  const dom = new JSDOM(`<!DOCTYPE html><body><div class="settings-modal active" id="settingsOverlay"><button id="settingsClose"></button>${box[0]}</div>${tabsEl[0]}${form[0]}</body>`, { runScripts: 'outside-only' });
  const w = dom.window;
  const store = new Map();
  w.storage = {
    async get(k){ return store.has(k) ? { key: k, value: store.get(k) } : null; },
    async set(k, v){ store.set(k, String(v)); return { key: k, value: v }; },
    async delete(k){ store.delete(k); return { key: k, deleted: true }; },
    async list(p){ return { keys: [...store.keys()].filter(k => k.startsWith(p || '')) }; },
  };
  w.calls = [];
  w.eval(`
    var STRENGTH_DAYS = {};
    for(let i = 1; i <= 7; i++) STRENGTH_DAYS['d' + i] = { label: 'Day ' + i, sub: 'Upper', plateNum: i, exercises: [] };
    var programs = { strength: { label: 'Strength & Size', days: STRENGTH_DAYS } };
    var activeProgram = 'strength';
    var dayDefs = programs.strength.days;
    var dayOrder = Object.keys(dayDefs);
    var activeDay = 'd5';
    var reorderMode = false;
    var weekProgress = { d5: true, d6: true };
    function getTodayKey(){ return '2026-11-30'; }
    function icon(){ return ''; }
    function getDayPlateClass(){ return 'plate-blue'; }
    function dayGlyphSvg(){ return ''; }
    function saveActiveDay(){}
    function moveDay(){}
    function renderWorkout(){ calls.push('renderWorkout'); }
    async function renderProgramSelector(){ calls.push('renderProgramSelector'); }
    function triggerCelebration(){ calls.push('celebrate'); }
    function showView(v){ calls.push('showView:' + v); }
    document.getElementById('settingsClose').addEventListener('click', ()=>{ calls.push('closeSettings'); document.getElementById('settingsOverlay').classList.remove('active'); });
    HTMLElement.prototype.scrollIntoView = function(){};
    ${SRC}
    wireCustomProgramUI();
  `);
  return { w, store };
}
const settle = async w => { for(let i = 0; i < 20; i++) await new Promise(r => w.setTimeout(r, 0)); };

test('criterion 1 (the owner\'s case): from a 7-day program, creating a 4-day one gives a 4-day rail on Day 1', async (assert)=>{
  const { w, store } = boot();
  assert.strictEqual(w.eval('renderTabs(); document.querySelectorAll("#tabs .tab").length'), 7, 'anchor: the old program\'s 7-day rail');
  store.set('week-progress:strength', JSON.stringify({ d5: true }));
  w.document.getElementById('customProgName').value = 'My split';
  w.document.getElementById('customProgDays').value = '4';
  w.document.getElementById('customProgCreate').click();
  await settle(w);
  assert.strictEqual(w.document.getElementById('customProgError').textContent, '', 'created without an error');
  assert.ok(w.eval('activeProgram') !== 'strength' && w.eval('programs[activeProgram].custom'), 'the new program is active');
  assert.deepStrictEqual(JSON.parse(w.eval('JSON.stringify(dayOrder)')), ['d1', 'd2', 'd3', 'd4']);
  assert.doesNotThrow(() => w.eval('renderTabs()'));
  const tabs = [...w.document.querySelectorAll('#tabs .tab')];
  assert.strictEqual(tabs.length, 4);
  assert.strictEqual(w.document.querySelector('#tabs .tab.active').dataset.dayId, 'd1');
  assert.strictEqual(store.get('active-program'), w.eval('activeProgram'), 'saved as the active program');
  assert.ok(w.calls.includes('renderWorkout') && w.calls.includes('renderProgramSelector') && w.calls.includes('celebrate'), w.calls.join(' '));
});

test('criterion 2: the new program starts with a fresh week, none of the old program\'s ticks', async (assert)=>{
  const { w } = boot();
  w.document.getElementById('customProgName').value = 'Fresh week';
  w.document.getElementById('customProgDays').value = '3';
  w.document.getElementById('customProgCreate').click();
  await settle(w);
  assert.deepStrictEqual(JSON.parse(w.eval('JSON.stringify(weekProgress)')), {}, 'no d5/d6 from Strength & Size');
  assert.strictEqual(w.document.querySelectorAll('#tabs .day-done-badge').length, 0);
});

test('criterion 3 (the guard): a stale order naming a day the program lacks renders the days it has', (assert)=>{
  const { w } = boot();
  w.eval(`dayDefs = { d1: { label: 'Day 1', sub: 'Lower', plateNum: 1 } }; dayOrder = ['d1', 'd9']; activeDay = 'd1';`);
  assert.doesNotThrow(() => w.eval('renderTabs()'));
  assert.strictEqual(w.document.querySelectorAll('#tabs .tab').length, 1);
  assert.strictEqual(w.document.querySelector('#tabs .tab').dataset.dayId, 'd1');
});

test('a failed create (no name) changes nothing: same program, same rail', async (assert)=>{
  const { w } = boot();
  w.document.getElementById('customProgName').value = '';
  w.document.getElementById('customProgCreate').click();
  await settle(w);
  assert.ok(w.document.getElementById('customProgError').textContent.length > 0, 'the error shows');
  assert.strictEqual(w.eval('activeProgram'), 'strength');
  assert.strictEqual(w.eval('dayOrder.length'), 7);
});

test('one way in: the create handler enters the program through enterProgram, once', (assert)=>{
  const fn = extractFunction(html, 'wireCustomProgramUI').replace(/\/\/.*$/gm, '');
  assert.strictEqual((fn.match(/\benterProgram\(/g) || []).length, 1);
  assert.doesNotMatch(fn, /activeProgram\s*=/, 'the handler no longer sets the program itself');
  const ep = extractFunction(html, 'enterProgram').replace(/\/\/.*$/gm, '');
  for(const step of ['saveActiveProgram()', 'loadDayOrder()', 'loadWeekProgress()', 'renderTabs()', 'renderWorkout()']){
    assert.ok(ep.includes(step), `enterProgram runs ${step}`);
  }
});

test('UX-101 criterion 3: straight after Create, Settings closes, Today shows, and #customExerciseForm is open with #customExName focused', async (assert)=>{
  const { w } = boot();
  w.document.getElementById('customProgName').value = 'My Split';
  w.document.getElementById('customProgDays').value = '4';
  w.document.getElementById('customProgCreate').click();
  await settle(w);
  assert.ok(w.calls.includes('closeSettings'), w.calls.join(' '));
  assert.ok(w.calls.includes('showView:today'), w.calls.join(' '));
  assert.ok(w.calls.indexOf('closeSettings') < w.calls.indexOf('showView:today'), 'Settings closes first');
  assert.ok(w.document.getElementById('customExerciseForm').classList.contains('open'));
  assert.strictEqual(w.document.activeElement, w.document.getElementById('customExName'));
});

run();
