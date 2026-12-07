'use strict';
// v3.768 (BIZ-15): the first time a clinical program (any MEDICAL_STYLES
// style, all under 'medical') is chosen, one screen asks for the care team's
// clearance; "I understand" stores clinical-ack and it never shows again.
// Non-clinical programs never show it. Clinical exercises and Care's items
// render no "Watch form video" link (an unfiltered YouTube search).
//
// Real: saveActiveProgram (the program-switch path), maybeShowClinicalAck,
// acknowledgeClinical and its wiring, the real sheet markup; buildDetailsHtml
// and buildCareItemHtml with the real exerciseInfo and MEDICAL_STYLES.
//
// Sabotage: make acknowledgeClinical skip the stored flag, and criterion 2
// fails.
const { readIndexSource, extractFunction, extractConst, extractElementById, extractIIFE, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-clinical-ack.js');

function app(store = {}){
  const { window, document } = runJsdom(extractElementById(src, 'clinicalAckSheet'), `
    var activeProgram = 'strength', __store = ${JSON.stringify(store)}, __writes = [];
    window.storage = {get: async k => (k in __store ? {value: __store[k]} : null), set: async (k, v) => { __writes.push(k); __store[k] = v; }};
    function getTodayKey(){ return '2026-12-07'; }`,
    [extractConst(src, 'CLINICAL_ACK_KEY'), ...['saveActiveProgram', 'maybeShowClinicalAck', 'acknowledgeClinical'].map(f => extractFunction(src, f)), extractIIFE(src, 'wireClinicalAck'), 'wireClinicalAck();']);
  const shown = () => document.getElementById('clinicalAckSheet').classList.contains('active');
  const choose = async p => { window.eval(`activeProgram = ${JSON.stringify(p)}`); await window.saveActiveProgram(); };
  return {window, document, shown, choose};
}

test('criterion 1: choosing a clinical program the first time shows the acknowledgement, with its words', async (assert)=>{
  const a = app();
  await a.choose('medical');
  assert.strictEqual(a.shown(), true);
  assert.strictEqual(a.document.getElementById('clinicalAckTitle').textContent, "Use this with your care team's clearance");
  assert.match(a.document.getElementById('clinicalAckBody').textContent, /not treatment/);
});

test('criterion 2: once acknowledged, choosing the same or another clinical program does not show it again (stored)', async (assert)=>{
  const a = app();
  await a.choose('medical');
  a.document.getElementById('clinicalAckOk').click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(a.shown(), false, 'I understand closes it');
  assert.strictEqual(a.window.eval('__store["clinical-ack"]'), '1');
  await a.choose('strength'); await a.choose('medical');
  assert.strictEqual(a.shown(), false, 'not again');
  const b = app({'clinical-ack': '1'});
  await b.choose('medical');
  assert.strictEqual(b.shown(), false, 'a later launch reads the stored flag');
});

test('criterion 3: a non-clinical program never shows it, and stores nothing for it', async (assert)=>{
  const a = app();
  for(const p of ['strength', 'senior', 'yoga', 'bodyweight', 'powerlifting']){ await a.choose(p); assert.strictEqual(a.shown(), false, p); }
  assert.ok(!a.window.eval('__writes').includes('clinical-ack'));
});

test('criterion 4: no "Watch form video" on a clinical program\'s exercises or on Care\'s items; other programs keep it', (assert)=>{
  const { window, document } = runJsdom('<div id="m"></div><div id="s"></div><div id="c"></div>', `var activeProgram = 'medical'; function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractConst(src, 'exerciseInfo'), extractConst(src, 'MEDICAL_STYLES'), extractConst(src, 'CARE_TYPE_TAG'), extractFunction(src, 'escapeHtml'),
     ...['formVideoAllowed', 'buildDetailsHtml', 'buildCareItemHtml'].map(f => extractFunction(src, f))]);
  const names = window.eval(`[...new Set(Object.values(MEDICAL_STYLES).flatMap(st => Object.values(st.days || {}).flatMap(d => (d && d.exercises || []).map(e => e.name))))].filter(n => exerciseInfo[n])`);
  assert.ok(names.length > 30, 'anchor: ' + names.length + ' clinical exercises with library entries');
  document.getElementById('m').innerHTML = names.map(n => window.buildDetailsHtml({name: n})).join('');
  assert.strictEqual(document.querySelectorAll('#m .ex-details').length, names.length, 'anchor: every one rendered');
  assert.strictEqual(document.querySelectorAll('#m a.ex-video-link').length, 0);
  document.getElementById('c').innerHTML = window.eval('Object.keys(CARE_TYPE_TAG)').map(n => window.buildCareItemHtml(n)).join('');
  assert.ok(document.querySelectorAll('#c .care-details').length > 10, 'anchor: Care items rendered');
  assert.strictEqual(document.querySelectorAll('#c a.ex-video-link').length, 0);
  window.eval("activeProgram = 'strength'");
  document.getElementById('s').innerHTML = window.buildDetailsHtml({name: 'Bench Press'});
  assert.strictEqual(document.querySelectorAll('#s a.ex-video-link').length, 1, 'a non-clinical program keeps its link');
  assert.match(extractFunction(src, 'renderExerciseDetail'), /typeof formVideoAllowed !== 'function' \|\| formVideoAllowed\(\) \? `<a class="ex-video-link"/, 'the unfolded detail pane follows the same rule');
});

// v3.777 (owner, 2026-12-07, flagged by the project-manager in #393): Learn's
// exercise library (buildExerciseSearchResultHtml) follows BIZ-15's rule too.
// Sabotage: drop the formVideoAllowed guard there, and this fails.
test('v3.777: Learn\'s library rows have no "Watch form video" on a clinical program; other programs keep it', (assert)=>{
  const { window, document } = runJsdom('<div id="r"></div>', `var activeProgram = 'medical'; function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractConst(src, 'exerciseInfo'), extractConst(src, 'RB_CATEGORY_LABELS'), ...['escapeHtml', 'exerciseCategoryLabel', 'formVideoAllowed', 'buildExerciseSearchResultHtml'].map(f => extractFunction(src, f))]);
  const names = ['Bench Press', 'Glute Bridge', 'Wall Squat (isometric)', 'Table Row'];
  const box = document.getElementById('r');
  box.innerHTML = names.map(n => window.buildExerciseSearchResultHtml(n)).join('');
  assert.strictEqual(box.querySelectorAll('.ex-details').length, names.length, 'anchor: every row rendered');
  assert.strictEqual(box.querySelectorAll('a.ex-video-link').length, 0);
  window.eval("activeProgram = 'bodyweight'");
  box.innerHTML = names.map(n => window.buildExerciseSearchResultHtml(n)).join('');
  assert.strictEqual(box.querySelectorAll('a.ex-video-link').length, names.length, 'a non-clinical program keeps every link');
});

run();
