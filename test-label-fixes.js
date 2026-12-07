'use strict';
// v3.771 (UX-105): four labels that read wrong.
//  1. Learn's exercise search tagged each result with its raw category key
//     ("isolation-leg"); it now reads exerciseCategoryLabel, the routine
//     builder's one label map ("Leg isolation").
//  2. The Settings profile line joins only the parts that are set, so an empty
//     one leaves no stray "·".
//  3. The header's eyebrow reads "<name> · Lean Bulk goal" (a nutrition goal,
//     not a training program); with no goal, the name alone.
//  4. The workout's week tag pluralises: "+2 sets", "+1 set".
//
// Real: buildExerciseSearchResultHtml and renderExerciseSearchResults over the
// real exerciseInfo, RB_CATEGORY_LABELS and exerciseCategoryLabel;
// renderProfileSummary and renderHeader with the real GOAL_LABELS; the week
// tag's own statements, cut from renderWorkout's source and run (anchored:
// exactly one such slice).
//
// Sabotage (each run and seen failing): revert the plural (criterion 4);
// print info.category again (criterion 1); join every part (criterion 2);
// "program" again (criterion 3).
const { readIndexSource, extractFunction, extractConst, runJsdom, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-label-fixes.js');

test('criterion 1: no "-" category key in Learn\'s results, across every exercise; Leg Extension reads "Leg isolation"', (assert)=>{
  const { window, document } = runJsdom('<div id="exerciseSearchResults"></div>',
    'function getExerciseIcon(){ return "<svg></svg>"; } function formVideoAllowed(){ return true; } var activeProgram = "strength";',
    [extractConst(src, 'exerciseInfo'), extractConst(src, 'RB_CATEGORY_LABELS'), extractConst(src, 'EXERCISE_SEARCH_RESULT_LIMIT'),
     ...['escapeHtml', 'exerciseCategoryLabel', 'buildExerciseSearchResultHtml', 'renderExerciseSearchResults'].map(f => extractFunction(src, f))]);
  const names = window.eval('Object.keys(exerciseInfo)');
  assert.ok(names.length > 300, 'anchor: ' + names.length + ' exercises');
  const box = document.getElementById('exerciseSearchResults');
  box.innerHTML = names.map(n => window.buildExerciseSearchResultHtml(n)).join('');
  const tags = [...box.querySelectorAll('summary .care-type-tag')].map(t => t.textContent);
  assert.strictEqual(tags.length, names.length, 'anchor: one tag per exercise');
  assert.deepStrictEqual(tags.filter(t => /-/.test(t) || t !== t.trim() || !/^[A-Z]/.test(t)), [], 'every tag is a label');
  window.renderExerciseSearchResults('leg extension');
  assert.strictEqual(box.querySelector('summary .care-type-tag').textContent, 'Leg isolation');
  assert.match(box.querySelector('summary').textContent, /Leg Extension/);
});

test('criterion 2: the profile line has no leading, trailing or doubled "·" with any part empty', (assert)=>{
  const { window, document } = runJsdom('<div id="profileSummary"></div>',
    'var userProfile = {}; function fmtWeight(w){ return w + " lb"; } function positionProfileCard(){}',
    [extractConst(src, 'GOAL_LABELS'), extractFunction(src, 'escapeHtml'), extractFunction(src, 'renderProfileSummary')]);
  const line = p => { window.eval(`userProfile = ${JSON.stringify(p)}`); window.renderProfileSummary(); return document.getElementById('profileSummary').textContent; };
  const full = {name: 'Jordan', heightFt: 5, heightIn: 10, weight: 180, goal: 'leanbulk'};
  assert.strictEqual(line(full), `Jordan · 5'10" · 180 lb · ${window.eval('GOAL_LABELS.leanbulk')}`, 'anchor: every part set');
  const cases = [{goal: ''}, {weight: null}, {heightFt: null, heightIn: null}, {weight: null, goal: ''}, {heightFt: null, weight: null, goal: ''}];
  for(const c of cases){
    const t = line({...full, ...c});
    assert.doesNotMatch(t, /^\s*·|·\s*$|·\s*·|undefined|null/, JSON.stringify(c) + ' -> ' + t);
  }
  assert.strictEqual(line({...full, heightFt: null, weight: null, goal: ''}), 'Jordan');
  assert.strictEqual(document.querySelector('#profileSummary b').textContent, 'Jordan', 'the name stays bold');
});

test('criterion 3: the eyebrow ends in "goal" ("Jordan · Lean Bulk goal"); with no goal, the name alone', (assert)=>{
  const { window, document } = runJsdom('<div id="headerEyebrow"></div><div id="headerSub"></div>',
    'var userProfile = {}; function fmtWeight(w){ return w + " lb"; }',
    [extractConst(src, 'GOAL_LABELS'), extractConst(src, 'APP_NAME'), extractFunction(src, 'renderHeader')]);
  const eyebrow = p => { window.eval(`userProfile = ${JSON.stringify(p)}`); window.renderHeader(); return document.getElementById('headerEyebrow').textContent; };
  const bulk = window.eval('GOAL_LABELS.leanbulk');
  assert.strictEqual(bulk, 'Lean Bulk', 'anchor: the label the tester saw');
  assert.strictEqual(eyebrow({name: 'Jordan', goal: 'leanbulk', heightFt: 5, heightIn: 10, weight: 180}), 'Jordan · Lean Bulk goal');
  assert.strictEqual(eyebrow({name: 'Jordan', goal: '', heightFt: 5, heightIn: 10, weight: 180}), 'Jordan');
});

test('criterion 4: the week tag reads "+2 sets" and "+1 set" (renderWorkout\'s own statements, run)', (assert)=>{
  const rw = extractFunction(src, 'renderWorkout');
  const start = rw.indexOf('  const accumulatedSets = ');
  const end = rw.indexOf("durationEl.textContent = `~${Math.round(estimatedMinutes)} min${suffix}`;");
  assert.ok(start > 0 && end > start, 'anchor: the slice exists');
  assert.strictEqual(rw.split('const accumulatedSets = ').length - 1, 1, 'anchor: one count');
  const slice = rw.slice(start, end);
  const tag = (n, extra = '') => runSandbox([`var renderExercises = ${JSON.stringify(Array.from({length: 4}, (_, i) => ({accumulated: i < n})))};
    var wasShortened = false, inDeloadWeek = false, accumulated = ${n > 0}, accessoryAdded = ${!!extra}, cyclePos = 4, goalVolApplied = false, goalVolKind = null;`],
    `${slice}\n__capture.push(suffix);`)[0];
  assert.strictEqual(tag(2), ' (week 4 · +2 sets)');
  assert.strictEqual(tag(1), ' (week 4 · +1 set)');
  assert.strictEqual(tag(3, 'acc'), ' (week 4 · +3 sets · +1 exercise)');
});

// v3.780: the header's sub line (renderHeader, #headerSub) joins only the set
// parts too, as criterion 2's profile line does (flagged in #388). Sabotage:
// join every part again, and the empty-goal case ends in "·".
test('the header sub line has no leading, trailing or doubled "·" with any part empty', (assert)=>{
  const { window, document } = runJsdom('<div id="headerEyebrow"></div><div id="headerSub"></div>',
    'var userProfile = {}; function fmtWeight(w){ return w + " lb"; }',
    [extractConst(src, 'GOAL_LABELS'), extractConst(src, 'APP_NAME'), extractFunction(src, 'renderHeader')]);
  const sub = p => { window.eval(`userProfile = ${JSON.stringify(p)}`); window.renderHeader(); return document.getElementById('headerSub').textContent; };
  const full = {name: 'Jordan', heightFt: 5, heightIn: 10, weight: 180, goal: 'leanbulk'};
  assert.strictEqual(sub(full), `5'10" · 180 lb · lean bulk`, 'anchor: every part set');
  for(const c of [{goal: ''}, {weight: null}, {heightFt: null, heightIn: null}, {weight: null, goal: ''}])
    assert.doesNotMatch(sub({...full, ...c}), /^\s*·|·\s*$|·\s*·|undefined|null/, JSON.stringify(c));
  assert.strictEqual(sub({...full, goal: ''}), `5'10" · 180 lb`);
});

run();
