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
    [...['CLINICAL_ACK_KEY', 'SENIOR_ACK_KEY', 'CLINICAL_ACK_TEXT'].map(c => extractConst(src, c)), ...['saveActiveProgram', 'maybeShowClinicalAck', 'maybeShowProgramAckOnOpen', 'acknowledgeClinical'].map(f => extractFunction(src, f)), extractIIFE(src, 'wireClinicalAck'), 'wireClinicalAck();']);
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
  for(const p of ['strength', 'yoga', 'bodyweight', 'powerlifting']) /* v3.811 (BL-134): 'senior' has its own note now (tests below) */{ await a.choose(p); assert.strictEqual(a.shown(), false, p); }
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

// v3.811 (BL-134): Senior Strength & Balance gets its own one-time clearance
// note, key senior-ack, in the same sheet with its own words. Shown when
// Senior is chosen, and once on the next open for anyone already on it.
// Sabotage: give Senior the medical key (clinical-ack), and criterion 2 fails.
const SENIOR_TITLE = 'Check with your doctor first if anything applies';
test('BL-134 criterion 1: choosing Senior the first time shows its own note; "I understand" stores senior-ack and it never shows again', async (assert)=>{
  const a = app();
  await a.choose('senior');
  assert.strictEqual(a.shown(), true);
  assert.strictEqual(a.document.getElementById('clinicalAckTitle').textContent, SENIOR_TITLE);
  assert.match(a.document.getElementById('clinicalAckBody').textContent, /^This plan is built for older adults, with balance and fall-prevention work\. If you've had a fall, feel unsteady/);
  assert.strictEqual(a.document.getElementById('clinicalAckOk').textContent, 'I understand');
  a.document.getElementById('clinicalAckOk').click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(a.shown(), false, 'I understand closes it');
  assert.strictEqual(a.window.eval('__store["senior-ack"]'), '1');
  assert.ok(!('clinical-ack' in a.window.eval('__store')), 'the medical key is not written');
  await a.choose('strength'); await a.choose('senior');
  assert.strictEqual(a.shown(), false, 'not again when chosen');
  assert.strictEqual(await a.window.maybeShowProgramAckOnOpen(), false, 'not again on open');
  const b = app({'senior-ack': '1'});
  await b.choose('senior');
  assert.strictEqual(b.shown(), false, 'a later launch reads the stored flag');
});

test('BL-134 criterion 2: Senior with only clinical-ack stored still shows once (the medical note does not cover it)', async (assert)=>{
  const a = app({'clinical-ack': '1'});
  await a.choose('senior');
  assert.strictEqual(a.shown(), true);
  assert.strictEqual(a.document.getElementById('clinicalAckTitle').textContent, SENIOR_TITLE);
});

test('BL-134 criterion 3: medical keeps its own words and key, after the sheet has shown Senior\'s', async (assert)=>{
  const a = app();
  await a.choose('senior');
  a.document.getElementById('clinicalAckOk').click();
  await new Promise(r => setTimeout(r, 20));
  await a.choose('medical');
  assert.strictEqual(a.shown(), true);
  assert.strictEqual(a.document.getElementById('clinicalAckTitle').textContent, "Use this with your care team's clearance");
  assert.match(a.document.getElementById('clinicalAckBody').textContent, /not treatment/);
  a.document.getElementById('clinicalAckOk').click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(a.window.eval('__store["clinical-ack"]'), '1');
  assert.strictEqual(a.document.getElementById('clinicalAckBody').textContent, 'These are training plans changed for a health condition, not treatment. Check with your doctor or physio before you start, and where they say something different, follow them.', 'the v3.768 words, unchanged');
  const markup = extractElementById(src, 'clinicalAckSheet');
  assert.ok(!/clearance<|not treatment|older adults/.test(markup), 'one source for the words: the markup holds none');
});

test('BL-134 criterion 4: strength never shows it, on choosing or on open, and stores nothing', async (assert)=>{
  const a = app();
  await a.choose('strength');
  assert.strictEqual(a.shown(), false);
  assert.strictEqual(await a.window.maybeShowProgramAckOnOpen(), false);
  assert.ok(!a.window.eval('__writes').some(k => /ack/.test(k)));
});

test('BL-134 criterion 5: on app open, an existing Senior user sees it once; a medical user is not asked on open', async (assert)=>{
  const a = app();
  a.window.eval("activeProgram = 'senior'");
  assert.strictEqual(await a.window.maybeShowProgramAckOnOpen(), true);
  assert.strictEqual(a.shown(), true);
  assert.strictEqual(a.document.getElementById('clinicalAckTitle').textContent, SENIOR_TITLE);
  a.document.getElementById('clinicalAckOk').click();
  await new Promise(r => setTimeout(r, 20));
  const b = app({'senior-ack': '1'});
  b.window.eval("activeProgram = 'senior'");
  assert.strictEqual(await b.window.maybeShowProgramAckOnOpen(), false, 'the next open: not again');
  const c = app();
  c.window.eval("activeProgram = 'medical'");
  assert.strictEqual(await c.window.maybeShowProgramAckOnOpen(), false, 'medical: unchanged, only when chosen');
  assert.strictEqual(c.shown(), false);
});

test('BL-134: the boot sequence calls the open-time check exactly once, after What\'s New (real calls, not comments)', (assert)=>{
  // v3.862 (ENG-8): the boot tail's steps run through step(name, fn); re-pinned to that form.
  const code = src.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  const calls = code.match(/await maybeShowProgramAckOnOpen\(\)/g) || [];
  assert.strictEqual(calls.length, 1, 'anchor: one call site');
  const i = code.indexOf('await maybeShowProgramAckOnOpen()');
  assert.ok(code.lastIndexOf("await step('whats new', checkWhatsNew);", i) > code.lastIndexOf('await loadActiveProgram();', i), 'after the program is loaded and What\'s New is checked');
  assert.ok(code.indexOf("await step('quick start', maybeStartQuickStart);", i) > i, 'before quick start');
});

test('BL-134: quick start that lands on Senior stores it, opens the note, and the reloaded app asks again until tapped', async (assert)=>{
  const a = app();
  a.window.eval(`var userProfile = {}, quickStartAnswers = {goal: 'health', days: 3, where: 'home', experience: 'returning'}, __reloaded = 0;
    async function saveProfile(){} function quickStartDays(d){ return d; } async function saveDaysPerWeekPref(){}
    async function quickStartProgram(){ return 'senior'; } function closeQuickStart(){}
    var __loc = {reload(){ __reloaded++; }};`);
  a.window.eval(extractFunction(src, 'finishQuickStart').replace(/^async function finishQuickStart/, 'window.finishQuickStart = async function').replace(/\blocation\.reload\(\)/g, '__loc.reload()'));
  await a.window.finishQuickStart();
  assert.strictEqual(a.window.eval('__store["active-program"]'), 'senior');
  assert.strictEqual(a.shown(), true, 'saveActiveProgram opened the note');
  assert.strictEqual(a.window.eval('__reloaded'), 1);
  const b = app(a.window.eval('__store'));
  b.window.eval("activeProgram = 'senior'");
  assert.strictEqual(await b.window.maybeShowProgramAckOnOpen(), true, 'the reload shows it, since it was not tapped');
});

// Review fixes (v3.811): a switch to a clinical plan while Senior's note is
// up replaces it; on open the note waits if another sheet is already up; the
// sheet is in the scroll-lock / focus-trap list.
test('BL-134 review: switching to medical while Senior\'s note is up shows the medical note, and stores the medical key', async (assert)=>{
  const a = app();
  a.window.eval("activeProgram = 'senior'");
  await a.window.maybeShowProgramAckOnOpen();
  await a.choose('medical');
  assert.strictEqual(a.document.getElementById('clinicalAckTitle').textContent, "Use this with your care team's clearance");
  a.document.getElementById('clinicalAckOk').click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(a.window.eval('__store["clinical-ack"]'), '1');
  assert.ok(!('senior-ack' in a.window.eval('__store')), 'Senior\'s stays unanswered, so it comes back');
});

test('BL-134 review: on open, Senior\'s note waits when another sheet is already up', async (assert)=>{
  const a = app();
  a.document.body.insertAdjacentHTML('beforeend', '<div class="sub-modal-overlay active" id="recapSheet"></div>');
  a.window.eval("activeProgram = 'senior'");
  assert.strictEqual(await a.window.maybeShowProgramAckOnOpen(), false);
  assert.strictEqual(a.shown(), false);
  a.document.getElementById('recapSheet').classList.remove('active');
  assert.strictEqual(await a.window.maybeShowProgramAckOnOpen(), true, 'anchor: shown once nothing else is up');
});

test('BL-134 review: the sheet is in SCROLL_LOCK_OVERLAYS and has no Escape closer', (assert)=>{
  const { window } = runJsdom('', '', [extractConst(src, 'SCROLL_LOCK_OVERLAYS')]);
  assert.ok(window.eval('SCROLL_LOCK_OVERLAYS').includes('clinicalAckSheet'));
  const closers = src.slice(src.indexOf('const OVERLAY_CLOSERS = {'), src.indexOf('};', src.indexOf('const OVERLAY_CLOSERS = {')));
  assert.ok(closers.includes('recapSheet:'), 'anchor: the closer table');
  assert.ok(!closers.includes('clinicalAckSheet'));
});

run();
