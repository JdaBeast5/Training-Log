'use strict';
// v3.656 (UX-62, owner C+ 2026-11-24; the no-history fallback 2026-11-25):
// the warm-up ramp on the cover. A lift with no history builds its ramp from
// the weight typed on the cover (chooseRampBasis's last source, held in memory).
//
// 2026-12-08 (v3.792, UX-108, owner D): superseded C+ and UX-102's "Working
// set" label. While a warm-up step is next, the cover IS the step: the numeral
// and the fields are the step (typing edits the step's own row), the plates are
// its load (no caption prefix), the label is the ramp's ladder ending at the
// working set, the set label reads "Warm-up 1 of 4", and the primary button
// reads "Warm-up done" and ticks the step's real chip (never commitSet). The
// line under it says warm-ups don't count, with Skip warm-up. After the last
// step or Skip, the cover is the working set again.
//
// Real invocations: renderUpNext, renderCoverWarmup, pendingWarmupChip,
// renderCoverNumeral, coverLadderHtml, coverLadderName, coverWarmupField,
// logUpNext, renderWarmupChips (its chip handler), buildWarmupRampRowsHtml,
// showUndoToast, and the cover's Log, fields, Skip and weight-field listeners,
// taken from the source; the real cover markup. commitSet is recorded (the
// guard: it is never reached during a warm-up). renderWorkout itself can't run
// a training day in jsdom (test-today-cover.js says the same), so the flow was
// also run in Chromium on the harness fixture (see the PR).
//
// Sabotage: route "Warm-up done" to commitSet and UX-108 criterion 2 fails;
// drop the field rerouting and criterion 3 fails; show the warm-up for any lift
// with a ramp strip (pref off included) and criterion 5 fails.
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-cover-warmup.js');
const src = readIndexSource();
const stmt = start => { const i = src.indexOf(start); if(i < 0) throw new Error('not found: ' + start); return src.slice(i, src.indexOf('\n});', i) + 4); };
const line = start => { const i = src.indexOf(start); if(i < 0 || src.indexOf(start, i + 1) >= 0) throw new Error('expected one: ' + start); return src.slice(i, src.indexOf('\n', i)); };
const FNS = ['findNextSetRow', 'numericPlaceholder', 'renderUpNext', 'renderCoverWarmup', 'pendingWarmupChip', 'setCoverThen', 'supersetThenLine' /* v3.657 (UX-63) */, 'syncStickyDayTitle', 'fillSetLogger', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.826 (BL-145) */, 'coverSetUnit', 'coverTimedValue', 'holdTargetText' /* v3.715 (UX-93) */, 'isBodyweightLoadable' /* v3.670 (UX-71): fillSetLogger and renderUpNext read the set's unit */, 'readSetLogger',
  'renderCoverNumeral', 'renderCoverChips', 'renderCoverCaution', 'escapeHtml', 'renderWarmupChips', 'buildWarmupRampRowsHtml', 'warmupRepsValue', 'trimUnitNum',
  'toDisplayWeight', 'toCanonicalLb', 'syncUndoToastClearance' /* 2026-12-06 (v3.731, UX-99) */, 'showUndoToast', 'coverBasisKey', 'coverWarmupBlock', 'chooseRampBasis',
  'coverLadderHtml', 'coverLadderName', 'coverWarmupField', 'logUpNext', 'setCoverAdjust' /* 2026-12-08 (v3.792, UX-108) */].map(n => extractFunction(src, n));
const WIRING = [
  stmt("document.getElementById('coverWarmupDone').addEventListener('click'"),
  stmt("document.getElementById('coverWarmupSkip').addEventListener('click'"),
  stmt("document.getElementById('upNextWeight').addEventListener('change'"),
  stmt("document.addEventListener('change', (e)=>{\n  if(e.target && e.target.closest && e.target.closest('#exerciseList')) setTimeout"),
  // 2026-12-08 (v3.792, UX-108): Log, and the fields' input and change.
  line("document.getElementById('upNextLog').addEventListener('click', logUpNext);"),
  stmt("document.getElementById('upNextFields').addEventListener('input'"),
  line("document.getElementById('upNextFields').addEventListener('change'"),
];
// As indexRampSteps leaves them (each step carries its idx): the ladder 45 › 75 › 110 › 145.
const RAMP = [{idx: 0, label: 'Bar', short: 'Bar', weight: 45, reps: '8-10'}, {idx: 1, label: '40%', short: '40%', weight: 75, reps: 5},
  {idx: 2, label: '60%', short: '60%', weight: 110, reps: 3}, {idx: 3, label: '80%', short: '80%', weight: 145, reps: 2}];

function rowHtml(setIdx, {wv = '', rv = '', w = '185'} = {}){
  return `<div class="set-row" data-set-idx="${setIdx}" data-ex-idx="0"><span class="set-row-owner">Bench Press</span>
    <input class="ex-input ex-weight" placeholder="${w}" value="${wv}"><input class="ex-input ex-reps" placeholder="5" value="${rv}"><input class="ex-input ex-rpe" placeholder="RPE" value=""></div>`;
}
// The block as renderWorkout builds it: chips strip, header, sets block with the ramp strip.
function blockHtml({loggable = true, ramp = true, logged = 0, w = '185', rampFrom = '', sets = 5} = {}){
  const strip = !ramp ? '' : loggable ? `<div class="warmup-strip" id="strip"><div class="warmup-title">Ramp</div>__ROWS__</div>`
    : `<div class="warmup-box"><div class="warmup-row"><span>Bar — 45 lb × 8</span></div></div>`;
  return `<div class="exercise-block"${rampFrom ? ` data-ramp-from="${rampFrom}"` : ''}><div class="set-chips"></div><div class="exercise"><input type="checkbox" data-idx="0"><div class="ex-sets"><span>${sets}×5</span></div></div>
    <div class="sets-block">${strip}${Array.from({length: sets}, (_, i) => rowHtml(i, i < logged ? {wv: w, rv: '5', w} : {w})).join('')}</div></div>`;
}
function mount(opts = {}){
  const { window } = runJsdom(extractElementById(src, 'upNext') + `<div id="exerciseList">${blockHtml(opts)}</div>` + extractElementById(src, 'undoToast'), `
    var weightUnit = 'lb', distanceUnit = 'km', activeProgram = 'strength', activeDay = 'd1', selectedLogDate = '2026-11-25', exerciseDetailPinned = true;
    var warmupSetsEnabled = ${opts.pref !== false}; let undoToastTimeout = null;
    const coverWarmupBasis = new Map();
    window.__bars = []; function renderCoverBar(card, weight, caption){ window.__bars.push([String(weight), caption || '']); }
    window.__commits = 0; function commitSet(){ window.__commits++; } function showFinishSheet(){ return Promise.resolve(); }
    function renderExerciseDetailBar(){} function icon(){ return ''; } function renderAllSetChips(){ renderWarmupChips(document.querySelector('.exercise-block')); }
    function firstSetHint(){ return ''; } window.__renders = 0; async function renderWorkout(){ window.__renders++; renderUpNext(); } /* as the real one ends: renderUpNext refills the cover's fields */`,
    [...FNS, `
     window.__addRamp = () => {
       const strip = document.getElementById('strip');
       strip.innerHTML = strip.innerHTML.replace('__ROWS__', buildWarmupRampRowsHtml(${JSON.stringify(RAMP)}, []));
       window.__skips = 0; strip._skipAll = () => { window.__skips++; strip.querySelectorAll('.warmup-set-row').forEach(r => r.remove()); renderWarmupChips(document.querySelector('.exercise-block')); renderUpNext(); };
       renderWarmupChips(document.querySelector('.exercise-block'));
     };
     if(document.getElementById('strip')) window.__addRamp();
     window.__render = renderUpNext; window.__basis = coverWarmupBasis; window.__choose = chooseRampBasis;`, ...WIRING]);
  const $ = id => window.document.getElementById(id);
  window.__render();
  return { window, $, doc: window.document, tick: () => new Promise(r => setTimeout(r, 5)) };
}
// The spec's fixture: Bench not started, ramp on, working 182.5×5, 7 sets.
const D = {w: '182.5', sets: 7};
const num = ui => { const [w, u, x] = ui.$('upNextNumeral').children; return w.textContent + u.textContent + x.textContent; };
const ladder = ui => [...ui.$('upNextTargetLabel').querySelectorAll('.cover-ladder-step, .cover-ladder-work')]
  .map(e => e.textContent + (e.classList.contains('is-now') ? '(now)' : e.classList.contains('is-done') ? '(done)' : ''));
const working = ui => JSON.stringify([...ui.doc.querySelectorAll('.sets-block .set-row')].map(r => [r.outerHTML, ...[...r.querySelectorAll('input')].map(i => i.value + '|' + i.checked)]));

test('UX-108 criterion 1: the numeral is 45 ×8, the ladder ends 182.5×5, the button reads "Warm-up done", the set label "Warm-up 1 of 4", the lb field 45', (assert)=>{
  const ui = mount(D);
  assert.strictEqual(num(ui), '45lb×8');
  assert.deepStrictEqual(ladder(ui), ['45(now)', '75', '110', '145', '182.5×5']);
  assert.strictEqual(ui.$('upNextLog').textContent, 'Warm-up done');
  assert.strictEqual(ui.$('upNextLabel').textContent, 'Warm-up 1 of 4');
  assert.strictEqual(ui.$('upNextWeight').value, '45');
  assert.strictEqual(ui.$('upNextReps').value, '8', 'a range\'s low end');
  assert.ok(ui.$('upNext').classList.contains('is-warmup'), 'RPE hidden (CSS on .is-warmup)');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ui.window.__bars.pop())), ['45', ''], 'the plates are the step, with no "Warm-up n of N" caption');
  assert.strictEqual(ui.$('coverWarmup').hidden, false);
  assert.strictEqual(ui.$('coverWarmupNote').textContent, 'Warm-ups don\'t count toward your sets');
  assert.strictEqual(ui.$('coverWarmupDone').hidden, true, 'the primary button replaces Done');
  assert.match(ui.$('upNextNumeral').getAttribute('aria-label'), /^Warm-up 1 of 4: 45 lb for 8 reps$/);
});

test('UX-108 criterion 2: one click on the button ticks step 1 through its real chip (Undo shows); the working rows are byte-identical; the cover moves to step 2 and strikes 45', async (assert)=>{
  const ui = mount(D);
  const before = working(ui);
  ui.$('upNextLog').click();
  assert.ok(ui.doc.querySelector('.warmup-set-row[data-step-idx="0"] .warmup-done').checked, 'the real row is ticked');
  assert.strictEqual(ui.$('undoToastText').textContent, 'Logged warm-up 45×8');
  assert.strictEqual(ui.window.__commits, 0, 'never commitSet');
  await ui.tick();
  assert.strictEqual(working(ui), before, 'every working row as it was');
  assert.strictEqual(ui.$('upNextLabel').textContent, 'Warm-up 2 of 4');
  assert.strictEqual(num(ui), '75lb×5');
  assert.deepStrictEqual(ladder(ui), ['45(done)', '75(now)', '110', '145', '182.5×5']);
  ui.$('undoToastBtn').click();
  await ui.tick(); await ui.tick();
  assert.strictEqual(ui.$('upNextLabel').textContent, 'Warm-up 1 of 4', 'Undo puts step 1 back');
});

test('UX-108 criterion 3: typing 50 into the cover\'s lb field edits step 1\'s row, not the working set; change stores it through the row', async (assert)=>{
  const ui = mount(D);
  const step = ui.doc.querySelector('.warmup-set-row[data-step-idx="0"] .warmup-weight');
  let stored = 0; step.addEventListener('change', () => stored++);
  ui.$('upNextWeight').value = '50';
  ui.$('upNextWeight').dispatchEvent(new ui.window.Event('input', {bubbles: true}));
  assert.strictEqual(step.value, '50');
  assert.strictEqual(ui.doc.querySelector('.sets-block .set-row[data-set-idx="0"] .ex-weight').value, '', 'the working row is untouched');
  assert.strictEqual(num(ui), '50lb×8');
  assert.deepStrictEqual(ladder(ui)[0], '50(now)');
  ui.$('upNextWeight').dispatchEvent(new ui.window.Event('change', {bubbles: true}));
  assert.strictEqual(stored, 1, 'the row\'s own change fires once (wireSetsBlock saves it)');
  assert.strictEqual(ui.window.__renders, 0, 'a step\'s weight is not the ramp\'s basis');
  assert.strictEqual(ui.window.__commits, 0);
});

test('UX-108 criterion 4: after the last step, or Skip warm-up, the cover is the working set: 182.5, "Log set", "Set 1 of 7"', async (assert)=>{
  const after = async ui => {
    assert.strictEqual(num(ui), '182.5lb×5');
    assert.strictEqual(ui.$('upNextLog').textContent, 'Log set');
    assert.strictEqual(ui.$('upNextLabel').textContent, 'Set 1 of 7');
    assert.strictEqual(ui.$('coverWarmup').hidden, true);
    assert.ok(!ui.$('upNext').classList.contains('is-warmup'));
    assert.strictEqual(ui.$('upNextTargetLabel').hidden, true, 'UX-70\'s rule: the set is filled, no label');
    assert.strictEqual(ui.$('upNextTargetLabel').getAttribute('role'), null);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(ui.window.__bars.pop())), ['182.5', '']);
  };
  const ui = mount(D);
  for(let k = 0; k < 4; k++){ ui.$('upNextLog').click(); await ui.tick(); }
  assert.strictEqual(ui.window.__commits, 0, 'anchor: four steps, no set');
  await after(ui);
  ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits, 1, 'and now Log set commits the working set');
  const skipped = mount(D);
  skipped.$('coverWarmupSkip').click();
  assert.strictEqual(skipped.window.__skips, 1, 'the ramp\'s own skip-all, once');
  await after(skipped);
  const started = mount({...D, logged: 1});
  assert.strictEqual(started.$('upNextLabel').textContent, 'Set 2 of 7', 'into the working sets: no warm-up');
});

test('UX-108 criterion 5: with the ramp off (the advice line, no chips) or no ramp at all, the cover is the working set with none of the warm-up\'s marks', (assert)=>{
  for(const o of [{loggable: false, pref: false}, {ramp: false}]){
    const ui = mount({...D, ...o});
    const card = ui.$('upNext');
    assert.strictEqual(ui.$('coverWarmup').hidden, true, JSON.stringify(o));
    assert.strictEqual(num(ui), '182.5lb×5');
    assert.strictEqual(ui.$('upNextLog').textContent, 'Log set');
    assert.strictEqual(ui.$('upNextLabel').textContent, 'Set 1 of 7');
    assert.strictEqual(card.dataset.rowKey, '|0:0', 'the cover key as before (no step in it)');
    assert.doesNotMatch(card.outerHTML, /is-warmup|is-ladder|cover-ladder|role="img"|Warm-up \d/, 'no warm-up mark in the cover');
    assert.strictEqual(ui.$('upNextTargetLabel').textContent, 'Target');
  }
  assert.strictEqual(mount(D).$('coverWarmup').hidden, false, 'anchor: shown with a loggable ramp');
});

test('UX-108 criterion 6: the button and Skip warm-up are at least 44 × 44; the ladder and Skip are named', (assert)=>{
  const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
  const css = [...fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const w = new JSDOM(`<style>${css}</style>${extractElementById(src, 'upNext')}`).window;
  const cs = w.getComputedStyle(w.document.getElementById('coverWarmupSkip'));
  assert.ok(parseFloat(cs.minWidth) >= 44 && parseFloat(cs.minHeight) >= 44, 'Skip warm-up');
  const go = w.getComputedStyle(w.document.getElementById('upNextLog'));
  assert.ok(parseFloat(go.minHeight) >= 44 || parseFloat(go.height) >= 44, 'the primary button: ' + go.minHeight);
  const ui = mount(D);
  assert.strictEqual(ui.$('upNextTargetLabel').getAttribute('role'), 'img');
  assert.strictEqual(ui.$('upNextTargetLabel').getAttribute('aria-label'), 'Warm-up 1 of 4, then working set 182.5 pounds for 5');
  assert.strictEqual(ui.$('coverWarmupSkip').textContent, 'Skip warm-up');
  assert.strictEqual(ui.$('coverWarmupSkip').getAttribute('aria-label'), null, 'its text is its name');
  assert.ok([...ui.$('upNextTargetLabel').querySelectorAll('.cover-ladder-sep')].every(s => s.getAttribute('aria-hidden') === 'true'));
});

test('UX-108: working values typed before the ramp appeared (the no-history ramp) end the ladder and come back after the warm-up', async (assert)=>{
  const ui = mount({...D, ramp: false});
  assert.strictEqual(ui.$('upNextLog').textContent, 'Log set', 'anchor: no ramp yet');
  ui.$('upNextWeight').value = '100';
  // The ramp appears (as renderWorkout redraws with the typed basis): the strip and its chips, then the cover.
  ui.doc.querySelector('.sets-block').insertAdjacentHTML('afterbegin', '<div class="warmup-strip" id="strip"><div class="warmup-title">Ramp</div>__ROWS__</div>');
  ui.window.__addRamp(); ui.window.__render();
  assert.strictEqual(ui.$('upNextLabel').textContent, 'Warm-up 1 of 4');
  assert.deepStrictEqual(ladder(ui).slice(-1), ['100×5'], 'the typed working weight ends the ladder');
  ui.$('coverWarmupSkip').click();
  assert.strictEqual(num(ui), '100lb×5', 'and is the working set after the warm-up');
});

// UX-108 review fixes (code-review, medium). Sabotage: apply `typed` during a
// warm-up again and the first fails; hold every field again and the second fails;
// drop the blur and the third fails; let the range stand in and the fourth fails.
test('UX-108 review: a step edited on the cover (and stored) leaves the ladder ending at the working set', async (assert)=>{
  const ui = mount(D);
  ui.$('upNextWeight').value = '50';
  ui.$('upNextWeight').dispatchEvent(new ui.window.Event('input', {bubbles: true}));
  ui.$('upNextWeight').dispatchEvent(new ui.window.Event('change', {bubbles: true}));
  await ui.tick(); await ui.tick();
  assert.deepStrictEqual(ladder(ui), ['50(now)', '75', '110', '145', '182.5×5']);
  assert.strictEqual(ui.$('upNextTargetLabel').getAttribute('aria-label'), 'Warm-up 1 of 4, then working set 182.5 pounds for 5');
  assert.strictEqual(num(ui), '50lb×8');
});
test('UX-108 review: only typed working values are held (not what the app filled); a field focused when the ramp appears is let go', (assert)=>{
  const addRamp = ui => { ui.doc.querySelector('.sets-block').insertAdjacentHTML('afterbegin', '<div class="warmup-strip" id="strip"><div class="warmup-title">Ramp</div>__ROWS__</div>'); ui.window.__addRamp(); ui.window.__render(); };
  const plain = mount({...D, ramp: false});
  addRamp(plain);
  assert.strictEqual(plain.$('upNextLabel').textContent, 'Warm-up 1 of 4', 'anchor: the ramp is up');
  assert.deepStrictEqual(Object.values(plain.$('upNext')._heldWork.values).filter(Boolean), [], 'nothing typed, nothing held');
  const typed = mount({...D, ramp: false});
  typed.$('upNextReps').value = '3';
  typed.$('upNextReps').focus();
  assert.strictEqual(typed.doc.activeElement, typed.$('upNextReps'), 'anchor: focused');
  addRamp(typed);
  assert.strictEqual(typed.$('upNext')._heldWork.values.reps, '3');
  assert.strictEqual(typed.$('upNext')._heldWork.values.weight, '', 'the filled weight is not held');
  assert.notStrictEqual(typed.doc.activeElement, typed.$('upNextReps'), 'the field is let go');
});
test('UX-108 review: a step with no reps shows its weight alone, not the working range', (assert)=>{
  const ui = mount({...D});
  ui.doc.querySelector('.warmup-set-row[data-step-idx="0"] .warmup-reps').value = '';
  ui.window.__render();
  assert.strictEqual(num(ui), '45lb');
  assert.doesNotMatch(ui.$('upNextNumeral').getAttribute('aria-label'), /reps/);
});

const change = (u, v) => { u.$('upNextWeight').value = v; u.$('upNextWeight').dispatchEvent(new u.window.Event('change', {bubbles: true})); };

test('fallback (owner 2026-11-25): a lift renderWorkout stamped as wanting a ramp with no basis builds it from the weight typed on the cover', async (assert)=>{
  const ui = mount({ramp: false, w: 'lb', rampFrom: 'none'});
  assert.strictEqual(ui.$('coverWarmup').hidden, true, 'anchor: no history, no ramp, no line');
  change(ui, '100'); await ui.tick();
  assert.strictEqual(ui.window.__basis.get('strength|d1|2026-11-25|0|Bench Press'), 100, 'held for this lift (by name too), this day and date');
  assert.strictEqual(ui.window.__renders, 1, 'the workout re-renders once with it');
  change(ui, '100'); await ui.tick();
  assert.strictEqual(ui.window.__renders, 1, 'the same weight again: no second render');
  // The real chooseRampBasis takes it last: history and a suggestion still win.
  const choose = ui.window.__choose;
  assert.deepStrictEqual(JSON.parse(JSON.stringify(choose(null, null, null, 100))), {weight: 100, from: 'cover'});
  assert.strictEqual(choose(null, null, {weight: 185}, 100).from, 'last');
  assert.strictEqual(choose(null, null, null, undefined), null);
});

test('review fix: a corrected weight rebuilds a ramp built from the cover; the reps typed on the cover survive the re-render', async (assert)=>{
  const ui = mount({ramp: false, w: 'lb', rampFrom: 'cover'});
  ui.$('upNextReps').value = '5';
  change(ui, '185'); await ui.tick();
  assert.strictEqual(ui.window.__renders, 1, 'rebuilt from the corrected weight');
  assert.strictEqual(ui.window.__basis.get('strength|d1|2026-11-25|0|Bench Press'), 185);
  assert.strictEqual(ui.$('upNextReps').value, '5', 'the typed reps are kept');
  assert.strictEqual(ui.$('upNextWeight').value, '185', 'and the typed weight');
});

test('review fix: nothing re-renders for a lift with history but no ramp, one with a ramp already, one under way, or with the ramp off', async (assert)=>{
  for(const o of [{ramp: false}, {}, {ramp: false, rampFrom: 'none', logged: 1}, {ramp: false, rampFrom: 'none', pref: false}]){
    const u = mount(o);
    change(u, '100'); await u.tick();
    assert.strictEqual(u.window.__renders, 0, JSON.stringify(o));
  }
});


test('C+ caption (review fix): the real plate stack names the step and keeps the bar: "Warm-up 1 of 4 · 45 lb bar"; no caption, the bar alone', (assert)=>{
  const { window } = runJsdom('<div id="b"></div>', "var weightUnit = 'lb', equipmentProfile = null;",
    [...['BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES'].map(n => require('./testHelpers.js').extractConst(src, n)),
     ...['getEquipment', 'platesPerSide', 'plateCaption', 'barStackSvg', 'plateStackInner', 'escapeHtml'].map(n => extractFunction(src, n)),
     `const eq = getEquipment(); document.getElementById('b').innerHTML = plateStackInner(platesPerSide(45, eq), eq, 'Warm-up 1 of 4') + '<i></i>' + plateStackInner(platesPerSide(45, eq), eq);`]);
  const caps = [...window.document.querySelectorAll('.cover-bar-cap span:last-child')].map(x => x.textContent);
  assert.deepStrictEqual(caps, ['Warm-up 1 of 4 · 45 lb bar', '45 lb bar']);
});

run();
