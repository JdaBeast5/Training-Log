'use strict';
// v3.290 (Glass & glow): the "Up next" card — the next set to do, one tap to
// log it. It is a thin front end over the real set rows (the source of truth):
//  - the next set is the first main row with no reps yet, in on-screen order
//    (so supersets come out interleaved), skipping exercises ticked done;
//  - suggestions are that row's own numeric placeholders; failing that, the set
//    just logged for the same exercise is carried forward; failing that, the
//    reps tile shows the prescribed range as a ghost hint;
//  - "Log set" writes into the REAL row and fires the row's own change events,
//    weight/distance and RPE first and reps LAST, so saving, PRs, the rest
//    timer, the gym offer and auto-check run once, exactly as if typed there;
//  - the ring shows sets done / today's total; a rest day hides the card; a
//    finished session shows "Session complete".
// Driven for real against the real card markup; rows mirror renderWorkout's
// set-row template. Confirmed in Chromium on a seeded session: logging wrote
// 135 x 8 @ 7 into Barbell Row set 1, started the rest timer, survived a
// reload, and moved the card to set 2 with 135 / 8 / 7 carried forward.
const { readIndexSource, earlyAccessChunks, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-up-next.js');
const src = readIndexSource();
// v3.298: logUpNext writes through writeSetToRow, shared with the set chips.
// 2026-10-26 (v3.376): each open exercise carries its own logger (exLoggerHtml
// in the template; fillSetLogger/readSetLogger shared with Up next).
// 2026-11-17 (v3.593, UX-06a): Up next became Today's cover (test-today-cover.js
// covers what is new). renderUpNext also draws the cover's numeral, chips and
// caution, and logUpNext logs through commitSet (the chips' path, with Undo),
// so those come along; the set chips themselves are stubbed (none here).
const FNS = ['findNextSetRow', 'numericPlaceholder', 'renderUpNext', 'renderCoverWarmup', 'pendingWarmupChip' /* v3.656 (UX-62) */, 'setCoverThen', 'supersetThenLine' /* v3.657 (UX-63) */, 'syncStickyDayTitle', /* 2026-11-17 (v3.605, UX-24): renderUpNext writes the sticky header's set line */ 'fillSetLogger', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.827 (BL-145) */, 'coverSetUnit', 'coverTimedValue', 'holdTargetText' /* v3.715 (UX-93) */, 'isBodyweightLoadable' /* v3.670 (UX-71): fillSetLogger and renderUpNext read the set's unit */, 'readSetLogger', 'logUpNext', 'writeSetToRow',
  'renderCoverNumeral', 'renderCoverChips', 'renderCoverCaution', 'setCoverAdjust', 'commitSet', 'setChipLabel', 'holdTargetText' /* v3.715 (UX-93) */, 'escapeHtml'].map(n => extractFunction(src, n));
// 2026-11-17 (v3.596, UX-07): the cover's loaded bar is stubbed here; test-plate-stack.js drives it.
const STUBS = "var distanceUnit = 'km', activeProgram = 'p'; function renderAllSetChips(){} function showUndoToast(){} function icon(){ return ''; } function renderCoverBar(){}"
  // 2026-11-22 (v3.622, UX-14): renderUpNext refreshes the open-screen pane's plate stack (test-open-screen-2-0.js).
  + " window.__bars = 0; function renderExerciseDetailBar(){ window.__bars++; }";

// One row, shaped like renderWorkout's .set-row template.
function row(exIdx, setIdx, owner, {w = 'lb', r = 'reps', rpe = 'RPE', wv = '', rv = '', rpev = ''} = {}){
  return `<div class="set-row swipe-item" data-set-idx="${setIdx}" data-ex-idx="${exIdx}"><div class="swipe-content set-row-content">
    <span class="set-num">${setIdx + 1}</span><span class="set-row-owner">${owner}</span>
    <input class="ex-input ex-weight" placeholder="${w}" value="${wv}"><input class="ex-input ex-reps" placeholder="${r}" value="${rv}">
    <input class="ex-input ex-rpe" placeholder="${rpe}" value="${rpev}"></div></div>`;
}
// 2026-11-25 (v3.663, BL-80): the lift's box sits in its .exercise head with
// data-idx = the lift's exIdx, as renderWorkout builds it; findNextSetRow reads
// that box, not the block's first (test-cover-never-skips.js).
function block(sets, rowsHtml, ticked = false){
  const exIdx = (rowsHtml.match(/data-ex-idx="(\d+)"/) || [])[1];
  return `<div class="exercise-block"><div class="exercise"><input type="checkbox" data-idx="${exIdx}"${ticked ? ' checked' : ''}><div class="ex-sets"><span>${sets}</span><div class="ex-cal-tag">~50 cal</div></div></div>${rowsHtml}</div>`;
}
function mount(listHtml){
  const { window } = runJsdom(extractElementById(src, 'upNext') + `<div id="exerciseList">${listHtml}</div>`,
    // 2026-11-03 (v3.499): renderUpNext steers the open-screen details pane
    // unless pinned; pinned here, since that pane is not what this tests.
    'var weightUnit = "lb"; var exerciseDetailPinned = true;' + STUBS, [...FNS, 'window.__render = renderUpNext; window.__log = logUpNext; window.__find = findNextSetRow;']);
  const $ = id => window.document.getElementById(id);
  return { window, $, render: () => window.__render(), log: () => window.__log() };
}
const BENCH_DONE = block('4×4-6', [0,1,2,3].map(i => row(0, i, 'Bench Press', {wv:'185', rv:'5'})).join(''));

// 2026-11-17 (v3.593, UX-06a): the label reads "Set 1 of 4" beside the lift
// (the cover says "Up next" by being the cover), and the ring is gone; the
// spoken progress stays.
test('REAL invocation: the card shows the first set without reps — label, lift, prescription (calorie tag excluded), progress', (assert)=>{
  const ui = mount(BENCH_DONE + block('4×6-8', [0,1,2,3].map(i => row(1, i, 'Barbell Row')).join('')));
  ui.render();
  assert.strictEqual(ui.$('upNext').hidden, false);
  assert.strictEqual(ui.$('upNextLabel').textContent, 'Set 1 of 4');
  assert.strictEqual(ui.$('upNextLift').textContent, 'Barbell Row');
  assert.strictEqual(ui.$('upNextTarget').textContent, '4×6-8 reps');
  assert.strictEqual(ui.window.document.querySelector('.up-next-ring'), null, 'the ring went with UX-06a');
  assert.strictEqual(ui.$('upNextProgress').textContent, '4 of 8 sets done');
});

test('REAL invocation: suggestions — numeric placeholder first, else carry forward the set just logged, else empty with the rep range as a hint', (assert)=>{
  const ui = mount(block('4×6-8', [
    row(1, 0, 'Barbell Row', {wv:'135', rv:'8', rpev:'7'}),
    row(1, 1, 'Barbell Row'),
  ].join('')) + block('3×8-10', row(2, 0, 'Overhead Press', {w:'95', r:'10'})));
  ui.render();
  assert.strictEqual(ui.$('upNextWeight').value, '135', 'carried forward from set 1');
  assert.strictEqual(ui.$('upNextReps').value, '8');
  // Re-pinned v3.666 (BL-83, owner 2026-11-25): RPE is never filled in; the
  // set just logged shows as ghost text only (was value '7').
  assert.strictEqual(ui.$('upNextRpe').value, '');
  assert.strictEqual(ui.$('upNextRpe').placeholder, '7');
  // Log set 2, then OHP's own numeric suggestion must win.
  ui.log();
  assert.strictEqual(ui.$('upNextLift').textContent, 'Overhead Press');
  assert.strictEqual(ui.$('upNextWeight').value, '95');
  assert.strictEqual(ui.$('upNextReps').value, '10');
  assert.strictEqual(ui.$('upNextRpe').value, '', 'no suggestion and no earlier set: empty');
  assert.strictEqual(ui.$('upNextRpe').placeholder, '', 'v3.292: an empty tile stays empty — no dash filler');
  const fresh = mount(block('4×6-8', row(1, 0, 'Barbell Row')));
  fresh.render();
  assert.strictEqual(fresh.$('upNextReps').value, '');
  assert.strictEqual(fresh.$('upNextReps').placeholder, '6-8', 'the prescription guides an empty reps tile');
});

test('REAL invocation: Log set writes into the REAL row and fires its change events with reps LAST (one rest-timer start)', (assert)=>{
  const ui = mount(block('4×6-8', [0,1].map(i => row(1, i, 'Barbell Row')).join('')));
  ui.render();
  const target = ui.window.document.querySelector('.set-row[data-set-idx="0"]');
  const order = [];
  for(const f of ['weight', 'reps', 'rpe']) target.querySelector('.ex-' + f).addEventListener('change', e => order.push(f + ':' + e.target.value));
  ui.$('upNextWeight').value = '135'; ui.$('upNextReps').value = '8'; ui.$('upNextRpe').value = '7';
  assert.strictEqual(ui.log(), true);
  assert.deepStrictEqual(order, ['weight:135', 'rpe:7', 'reps:8']);
  assert.strictEqual(ui.$('upNextLabel').textContent, 'Set 2 of 2', 'the card moved on');
});

test('GUARD: with reps empty, Log set writes nothing and puts the cursor in reps', (assert)=>{
  const ui = mount(block('4×6-8', row(1, 0, 'Barbell Row')));
  ui.render();
  ui.$('upNextWeight').value = '135'; ui.$('upNextReps').value = '';
  assert.strictEqual(ui.log(), false);
  assert.strictEqual(ui.window.document.querySelector('.set-row .ex-weight').value, '', 'nothing written to the real row');
  assert.strictEqual(ui.window.document.activeElement, ui.$('upNextReps'));
});

test('REAL invocation: exercises ticked done are skipped; superset rows are taken in on-screen (performing) order', (assert)=>{
  const superset = block('3×10-12', [row(4, 0, 'DB Curl'), row(5, 0, 'Triceps Pushdown'), row(4, 1, 'DB Curl')].join(''));
  const ui = mount(block('4×6-8', row(1, 0, 'Barbell Row'), true) + superset);
  ui.render();
  assert.strictEqual(ui.$('upNextLift').textContent, 'DB Curl', 'the ticked Barbell Row is skipped');
  ui.$('upNextReps').value = '12'; ui.log();
  assert.strictEqual(ui.$('upNextLift').textContent, 'Triceps Pushdown', 'then the paired exercise, as performed');
});

test('REAL invocation: a finished session says so; a rest day (no rows) hides the card', (assert)=>{
  const ui = mount(BENCH_DONE);
  ui.render();
  // 2026-11-17 (v3.593): the lift line says it, the prescription line counts it.
  assert.strictEqual(ui.$('upNextLift').textContent, 'Session complete');
  assert.strictEqual(ui.$('upNextTarget').textContent, 'All 4 sets logged');
  assert.ok(ui.$('upNext').classList.contains('is-done'));
  // 2026-11-17 (v3.595, UX-06b): a rest day keeps the cover (its headline
  // opens the day picker), marked is-rest, with nothing to log.
  const rest = mount('');
  rest.render();
  assert.strictEqual(rest.$('upNext').hidden, false);
  assert.ok(rest.$('upNext').classList.contains('is-rest'));
  assert.strictEqual(rest.$('upNextLift').textContent, 'Rest day');
});

// 2026-10-26 (v3.391): twice now — once at the end of the rest-day branch
// (which returns early), once at the end of a training day. Before, the rest
// branch skipped it and the card kept the previous day's lift.
test('UX-14 (v3.622): every exit of the real renderUpNext refreshes the open-screen pane\'s plate stack: a next set, session complete, a rest day', (assert)=>{
  const next = mount(BENCH_DONE + block('4×6-8', [0, 1].map(i => row(1, i, 'Barbell Row')).join('')));
  next.render();
  assert.strictEqual(next.window.__bars, 1, 'a next set');
  const done = mount(BENCH_DONE);
  done.render();
  assert.match(done.$('upNextLift').textContent, /Session complete/, 'anchor: the complete branch');
  assert.strictEqual(done.window.__bars, 1, 'session complete: refreshed (it clears)');
  const rest = mount('');
  rest.render();
  assert.strictEqual(rest.window.__bars, 1, 'a rest day: refreshed');
});

test('REAL source, comments stripped: renderWorkout refreshes the card once per path, after the rows exist', (assert)=>{
  const fn = extractFunction(src, 'renderWorkout').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  assert.strictEqual((fn.match(/\brenderUpNext\(\)/g) || []).length, 2);
  const rest = restBranch();
  assert.strictEqual((rest.match(/\brenderUpNext\(\)/g) || []).length, 1, 'one in the rest-day branch');
  assert.ok(rest.lastIndexOf('renderUpNext()') > rest.indexOf('list.innerHTML = `'), 'after the rest note replaces the rows');
  assert.ok(fn.lastIndexOf('renderUpNext()') > fn.indexOf("getElementById('exerciseList')"), 'after the list is built');
});

// The real `if(day.rest){ ... }` block of renderWorkout, braces matched.
function restBranch(){
  const fn = extractFunction(src, 'renderWorkout');
  const start = fn.indexOf('if(day.rest){');
  let depth = 0, i = fn.indexOf('{', start);
  for(; i < fn.length; i++){ if(fn[i] === '{') depth++; else if(fn[i] === '}' && --depth === 0) break; }
  return fn.slice(start, i + 1);
}

test('REAL invocation (v3.391): switching from a training day to a rest day hides a card still showing the last lift', async (assert)=>{
  const branch = restBranch();
  assert.ok(branch.startsWith('if(day.rest){') && branch.includes('return;'), 'anchor: the real rest branch');
  const { window } = runJsdom(extractElementById(src, 'upNext') + `<div id="exerciseList">${block('5×5', [0,1,2,3,4].map(i => row(0, i, 'Squat')).join(''))}</div>
    <div id="dayDuration"></div><div id="mesocyclePhaseTag"></div><div id="sessionCalTotal"></div>`, `
    var weightUnit = 'lb', selectedLogDate = '2026-10-26', activeProgram = 'p', activeDay = 7;
    var exerciseDetailPinned = true; // 2026-11-03 (v3.499): see mount()
    window.storage = { get: async () => null, set: async () => {} };
    function formatLogDateLabel(){ return 'Today'; }
    function recordActivity(){ return Promise.resolve(); } function renderStreak(){}
  ` + STUBS, [...FNS, ...earlyAccessChunks(src) /* v3.906 (BIZ-29): the rest branch clears the note */, `window.__render = renderUpNext;
    window.__rest = async function(day){ const list = document.getElementById('exerciseList'); list.innerHTML = '';
      /* 2026-11-22 (v3.606, UX-25): renderWorkout defines the cover's rest slot just above the branch. */
      const restSlot = document.getElementById('coverRestDay'); restSlot.innerHTML = ''; restSlot.hidden = true; ${branch} };`]);
  const $ = id => window.document.getElementById(id);
  window.__render();
  assert.strictEqual($('upNextLift').textContent, 'Squat', 'anchor: the training day filled the card');
  assert.strictEqual($('upNext').hidden, false);
  await window.__rest({ rest: true, duration: '', note: 'Full rest day.' });
  // 2026-11-17 (v3.595, UX-06b): the cover stays (as the day picker's way in), with no lift.
  assert.strictEqual($('upNextLift').textContent, 'Rest day', 'no lift on a rest day');
  assert.ok($('upNext').classList.contains('is-rest'));
  // 2026-11-22 (v3.606, UX-25): the note shows on the cover now, not in the list.
  assert.match($('coverRestDay').textContent, /Full rest day\./, 'the rest note is what shows');
  assert.strictEqual($('exerciseList').textContent.trim(), '', 'the list holds nothing');
});

// v3.292 (Impeccable distill): the input wells lose their hairline (the panel
// already draws the edge) and the fields→button gap tightens so the inputs and
// Log set read as one group, set apart from the heading above.
// v3.293: checked on the COMPUTED style of the real card, not the rule text.
// 2026-11-17 (v3.593, UX-06a): the cover no longer has a glass panel: its
// fields sit behind "adjust", under the Log button, outlined in the field's
// own ink (test-today-cover.js). The panel these rules shaped lives on as each
// open exercise's logger (exLoggerHtml), so that is what this now checks; the
// gap ordering went with the cover's layout (Log comes first there now).
test('REAL computed style (v3.292/3): the exercise logger keeps borderless wells and a Log set ≥ 16px', (assert)=>{
  const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const logger = extractFunction(src, 'exLoggerHtml');
  const { window } = new JSDOM(`<style>${css}</style><div id="m"></div><script>${logger}; document.getElementById('m').innerHTML = exLoggerHtml();</script>`, {runScripts: 'dangerously'});
  const cs = sel => window.getComputedStyle(window.document.querySelector(sel));
  assert.match(cs('.ex-logger .up-next-field').borderTopColor, /^(transparent|rgba\(0, 0, 0, 0\))$/, 'no visible hairline on the wells');
  // jsdom drops var() borders when computing, so also pin the declared value.
  // (the bare rule, not the cover's `.cover .up-next-field` override)
  assert.match(html.match(/\n\s*\.up-next-field\{[^}]*\}/)[0], /border:1px solid transparent/, 'declared border stays transparent');
  assert.ok(parseFloat(cs('.ex-logger-go').fontSize) >= 16, `Log set renders at ${cs('.ex-logger-go').fontSize}`);
});

run();
