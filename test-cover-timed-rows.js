'use strict';
// v3.670 (UX-71, the usability test's B8): timed and cardio rows log with one
// tap. The cover appended " reps" to every prescription ("4×45s reps",
// "20 min reps", the numeral "45s reps"); Log did nothing on Plank (an empty
// reps tile); Incline Walk once logged "0×20".
//  - The prescription line keeps the program's unit ("4 × 45 s", "20 min");
//    "reps" only where getSetFieldUnit says reps.
//  - A timed or minutes row with an empty reps tile is filled from the
//    prescription: the numeral reads "45 s" / "20 min", Log reads "Log 45 s" /
//    "Log 20 min" and commits in one tap. The tile is labelled Sec / Min.
//  - Distance stays optional and is never written as 0.
//
// Real invocations: renderUpNext, fillSetLogger (coverSetUnit,
// coverTimedValue, the real getSetFieldUnit), renderCoverNumeral, logUpNext,
// commitSet and writeSetToRow, with the real Log and field wiring, over the
// real cover markup and rows shaped like renderWorkout's (a timed row with no
// history has the unit word as its reps placeholder). commitSet is counted.
//
// Sabotage: restore `${target} reps` and the label criterion fails.
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-cover-timed-rows.js');
const src = readIndexSource();
const FNS = ['escapeHtml', 'findNextSetRow', 'numericPlaceholder', 'writeSetToRow', 'setChipValues', 'setChipLabel', 'holdTargetText' /* v3.715 (UX-93) */, 'setChipOwnerTag',
  'renderSetChips', 'renderAllSetChips', 'commitSet', 'renderExerciseLogger', 'renderWarmupChips',
  'trimUnitNum', 'parseTopRep', 'parseBottomRep', 'recommendNextSet', 'setSheetWeightStep', 'loadStepFor',
  'renderUpNext', 'renderCoverWarmup', 'pendingWarmupChip', 'setCoverThen', 'supersetThenLine', 'syncStickyDayTitle',
  'renderCoverNumeral', 'renderCoverChips', 'renderCoverCaution', 'fillSetLogger', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.826 (BL-145) */, 'coverSetUnit', 'coverTimedValue', 'holdTargetText' /* v3.715 (UX-93) */, 'isBodyweightLoadable' /* v3.670 (UX-71): fillSetLogger and renderUpNext read the set's unit */, 'readSetLogger', 'logUpNext', 'setCoverAdjust',
  'renderCoverSteppers', 'stepCoverField', 'setCoverRepsLeft', 'coverRatedRow' /* 2026-12-06 (v3.733, BL-108) */].map(n => extractFunction(src, n)).concat(['let lastLoggedSetRow = null;']);
function statement(startText){
  const i = src.indexOf(startText);
  if(i === -1 || src.indexOf(startText, i + 1) !== -1) throw new Error('expected exactly one: ' + startText);
  const line = src.slice(i, src.indexOf('\n', i));
  return /\);$/.test(line) ? line : src.slice(i, src.indexOf('\n});', i) + 4);
}
const WIRING = ["document.getElementById('upNextLog').addEventListener('click', logUpNext);",
  "document.getElementById('upNextFields').addEventListener('input',",
  "document.getElementById('coverRest').addEventListener('click',"].map(statement);

// A first-time lift: no numeric placeholders (nothing to suggest), as renderWorkout draws it.
const row = (ex, i, name, {wp = 'lb', rp = 'reps', noWeight = false, distance = false} = {}) => `<div class="set-row" data-set-idx="${i}" data-ex-idx="${ex}"><span class="set-row-owner">${name}</span>
  ${distance ? '<input class="ex-input ex-distance" placeholder="km" value="">' : ''}${noWeight ? '' : `<input class="ex-input ex-weight" placeholder="${wp}" value="">`}<input class="ex-input ex-reps" placeholder="${rp}" value=""><input class="ex-input ex-rpe" placeholder="RPE" value=""></div>`;
const block = (name, sets, rows, firstTime = true) => `<div class="exercise-block"${firstTime ? ' data-first-time="1"' : ''}><div class="exercise"><input type="checkbox" data-idx="0"><div class="ex-name">${name}</div><div class="ex-sets"><span>${sets}</span></div></div>
  <div class="set-chips" role="group"></div><div class="expand-wrap"><div><div class="sets-block">${rows}</div></div></div></div>`;

function mount(listHtml){
  const { window } = runJsdom(extractElementById(src, 'upNext').replace(' hidden>', '>') + `<div id="exerciseList">${listHtml}</div>`, `
    var weightUnit = 'lb', distanceUnit = 'km', activeProgram = 'strength', exerciseDetailPinned = true, equipmentProfile = null;
    function getEquipment(){ return {bar:45, plates:[45,25,10,5,2.5], dbIncrement:5}; }
    function isBarbellExercise(n){ return /Bench|Squat/.test(n || ''); } function isDumbbellExercise(n){ return /DB/.test(n || ''); }
    function icon(){ return ''; } function renderCoverBar(){} function renderExerciseDetailBar(){} function firstSetHint(){ return 'First time: pick a weight'; }
    function showUndoToast(){} function adjustRestTimer(){}`,
    [...FNS, `window.__commits = []; const __realCommit = commitSet;
      commitSet = function(row, values){ window.__commits.push(JSON.parse(JSON.stringify(values))); return __realCommit.apply(this, arguments); };`,
     ...WIRING, 'renderAllSetChips(); renderUpNext();']);
  const $ = id => window.document.getElementById(id);
  const type = (id, v) => { $(id).value = v; $(id).dispatchEvent(new window.Event('input', {bubbles: true})); };
  return { window, $, type, numeral: () => [...$('upNextNumeral').children].map(c => c.textContent) };
}

// Plank (noWeight) and Incline Walk (noWeight, with the distance field a walk gets), as the program writes them.
const PLANK = block('Plank', '4×45s', [0, 1, 2, 3].map(i => row(0, i, 'Plank', {rp: 'sec', noWeight: true})).join(''));
const WALK = block('Incline Walk', '20 min', row(0, 0, 'Incline Walk', {rp: 'min', noWeight: true, distance: true}));
const rowOf = (ui, i) => ui.window.document.querySelector(`.set-row[data-set-idx="${i}"]`);

test('criterion: Plank 4×45s: "4 × 45 s" (no "reps"), the numeral "45 s", Log reads "Log 45 s" and one tap stores 45 with no weight', (assert)=>{
  const ui = mount(PLANK);
  assert.strictEqual(ui.$('upNextLift').textContent, 'Plank', 'anchor');
  assert.strictEqual(ui.$('upNextTarget').textContent, '4 × 45 s');
  assert.deepStrictEqual(ui.numeral(), ['45', 's', '']);
  assert.strictEqual(ui.$('upNextTargetLabel').hidden, true, 'a set to log, not a target');
  assert.strictEqual(ui.$('upNextLog').textContent, 'Log 45 s');
  assert.strictEqual(ui.window.document.querySelector('#upNext .up-next-field[data-field="reps"] small').textContent, 'Sec');
  ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits.length, 1, 'one tap, one set');
  assert.strictEqual(rowOf(ui, 0).querySelector('.ex-reps').value, '45');
  assert.strictEqual(rowOf(ui, 0).querySelector('.ex-weight'), null, 'no weight');
  assert.strictEqual(ui.$('upNextLog').textContent, 'Log 45 s', 'the next hold, the same');
});

test('criterion: Incline Walk 20 min: "20 min", Log reads "Log 20 min", one tap stores 20 with no weight and no distance (never 0)', (assert)=>{
  const ui = mount(WALK);
  assert.strictEqual(ui.$('upNextTarget').textContent, '20 min');
  assert.deepStrictEqual(ui.numeral(), ['20', 'min', '']);
  assert.strictEqual(ui.$('upNextLog').textContent, 'Log 20 min');
  assert.strictEqual(ui.$('upNextDistance').value, '', 'distance stays optional');
  ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits.length, 1);
  assert.strictEqual(ui.window.__commits[0].reps, '20');
  assert.strictEqual(rowOf(ui, 0).querySelector('.ex-reps').value, '20');
  assert.strictEqual(rowOf(ui, 0).querySelector('.ex-distance').value, '', 'no distance written (not 0)');
});

test('criterion: a reps lift is unchanged ("4×4-6 reps", "Log set"); a range of seconds fills its low end; a typed time is kept', (assert)=>{
  const bench = mount(block('Bench Press', '4×4-6', [0, 1].map(i => row(0, i, 'Bench Press', {wp: '185', rp: '5'})).join(''), false));
  assert.strictEqual(bench.$('upNextTarget').textContent, '4×4-6 reps');
  assert.strictEqual(bench.$('upNextLog').textContent, 'Log set');
  assert.strictEqual(bench.window.document.querySelector('#upNext .up-next-field[data-field="reps"] small').textContent, 'Reps');
  const range = mount(block('Plank', '3×45-60s', [0, 1, 2].map(i => row(0, i, 'Plank', {rp: 'sec', noWeight: true})).join('')));
  assert.strictEqual(range.$('upNextTarget').textContent, '3 × 45-60 s');
  assert.strictEqual(range.$('upNextLog').textContent, 'Log 45 s');
  range.type('upNextReps', '60');
  assert.strictEqual(range.$('upNextLog').textContent, 'Log 60 s');
});

test('a timed row with its time cleared: "Enter time", and Log opens the field without logging', (assert)=>{
  const ui = mount(PLANK);
  ui.type('upNextReps', '');
  assert.strictEqual(ui.$('upNextLog').textContent, 'Enter time');
  ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits.length, 0);
  assert.strictEqual(ui.window.document.activeElement, ui.$('upNextReps'));
});

// v3.677: the rest stepper on a timed set is its time, and "Reps left" is hidden.
test('v3.677: on Plank the rest stepper reads "Seconds" and "45 s", steps by 5 s, and Reps left is hidden; a reps lift keeps Reps and Reps left', (assert)=>{
  const ui = mount(PLANK);
  ui.window.renderCoverSteppers(ui.$('upNext'));
  const step = ui.window.document.querySelector('#coverSteppers .cover-step[data-field="reps"]');
  assert.strictEqual(step.querySelector('.cover-step-label').textContent, 'Seconds');
  assert.strictEqual(ui.$('coverStepReps').textContent, '45 s');
  assert.strictEqual(step.querySelector('[data-step="1"]').getAttribute('aria-label'), 'More time');
  assert.strictEqual(ui.window.document.querySelector('#coverSteppers .cover-rir').hidden, true);
  step.querySelector('[data-step="1"]').click();
  assert.strictEqual(ui.$('upNextReps').value, '50', '5 s a step');
  assert.strictEqual(ui.$('coverStepReps').textContent, '50 s');
  const walk = mount(WALK);
  walk.window.renderCoverSteppers(walk.$('upNext'));
  assert.strictEqual(walk.window.document.querySelector('#coverSteppers .cover-step[data-field="reps"] .cover-step-label').textContent, 'Minutes');
  assert.strictEqual(walk.$('coverStepReps').textContent, '20 min');
  const bench = mount(block('Bench Press', '4×4-6', [0, 1].map(i => row(0, i, 'Bench Press', {wp: '185', rp: '5'})).join(''), false));
  bench.window.renderCoverSteppers(bench.$('upNext'));
  assert.strictEqual(bench.window.document.querySelector('#coverSteppers .cover-step[data-field="reps"] .cover-step-label').textContent, 'Reps');
  assert.strictEqual(bench.$('coverStepReps').textContent, '5');
  assert.strictEqual(bench.window.document.querySelector('#coverSteppers .cover-rir').hidden, false);
});

// v3.679: an unlogged timed chip shows its time, not "×45s".
test('v3.679: Plank 4×45s: the unlogged chips read "45 s"; a reps lift\'s still read its range with ×', (assert)=>{
  const ui = mount(PLANK);
  const vals = [...ui.window.document.querySelectorAll('#exerciseList .set-chip .set-chip-val')].map(v => v.textContent);
  assert.ok(vals.length === 4, 'anchor: four chips');
  assert.ok(vals.every(v => v === '45 s' || /^45/.test(v)), JSON.stringify(vals));
  assert.ok(!vals.some(v => /×45s/.test(v)), 'no ×45s');
  const range = mount(block('Plank', '3×30-45s', [0, 1, 2].map(i => row(0, i, 'Plank', {rp: 'sec', noWeight: true})).join('')));
  const r2 = [...range.window.document.querySelectorAll('#exerciseList .set-chip .set-chip-val')].map(v => v.textContent);
  assert.ok(r2.slice(1).every(v => v === '30-45 s'), JSON.stringify(r2));
  const fly = mount(block('Cable Fly', '3×12-15', [0, 1, 2].map(i => row(0, i, 'Cable Fly')).join('')));
  assert.ok([...fly.window.document.querySelectorAll('#exerciseList .set-chip .set-chip-val')].every(v => v.textContent === '×12-15'));
});

// 2026-11-30 (v3.714, BL-100): the cover fills the breaths and rounds that were
// written. A count before a trailing multiplier is the dose ("5 breaths ×3" is
// three holds of 5 breaths, not 3), a row of "N rounds" is one round, and a
// breath count with no multiplier is one hold. The tile reads Breaths / Rounds.
// Sabotage: restore the split on × and the breaths cases fail; drop the rounds
// branch from coverTimedValue and the rounds case fails.
const span = t => { const d = new (require('jsdom').JSDOM)('').window.document.createElement('span'); d.textContent = t; return d; };
const PURE = (() => { const vm = require('vm'); const c = {};
  vm.runInNewContext(['getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.826 (BL-145) */, 'parseSetCount', 'coverTimedValue', 'holdTargetText' /* v3.715 (UX-93) */].map(n => extractFunction(src, n)).join('\n') + '\nthis.f = {getSetFieldUnit, parseSetCount, coverTimedValue};', c); return c.f; })();

test('BL-100 criterion 1: the real coverTimedValue reads the dose, not the set count', (assert)=>{
  const cases = {'5 breaths ×3': '5', '6 breaths/side ×2': '6', '5 breaths/side': '5', '5 rounds': '1', '8 rounds': '1',
    '3×10 breaths': '10', '3×45-60s': '45', '20 min': '20'};
  for(const [t, want] of Object.entries(cases)) assert.strictEqual(PURE.coverTimedValue(span(t)), want, t);
});

test('BL-100 criterion 2: the real parseSetCount: a breath count with no multiplier is one hold', (assert)=>{
  const cases = {'5 breaths/side': 1, '6 breaths/side': 1, '5 rounds': 5, '5 breaths ×3': 3, '4×1min': 4};
  for(const [t, want] of Object.entries(cases)) assert.strictEqual(PURE.parseSetCount(t), want, t);
});

const tile = ui => ui.window.document.querySelector('#upNext .up-next-field[data-field="reps"]');
test('BL-100 criterion 3: Downward Dog "5 breaths ×3": the tile holds 5 under "Breaths", and Log writes 5', (assert)=>{
  const ui = mount(block('Downward Dog', '5 breaths ×3', [0, 1, 2].map(i => row(0, i, 'Downward Dog', {rp: 'breaths', noWeight: true})).join('')));
  assert.strictEqual(ui.$('upNextLift').textContent, 'Downward Dog', 'anchor');
  assert.strictEqual(tile(ui).querySelector('small').textContent, 'Breaths');
  assert.strictEqual(ui.$('upNextReps').value, '5');
  ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits.length, 1);
  assert.strictEqual(ui.window.__commits[0].reps, '5');
  assert.strictEqual(rowOf(ui, 0).querySelector('.ex-reps').value, '5');
});

test('BL-100 criterion 3: Sun Salutation "5 rounds": the tile holds 1 under "Rounds", and five Logs leave five rows of 1', (assert)=>{
  const ui = mount(block('Sun Salutation Flow', '5 rounds', [0, 1, 2, 3, 4].map(i => row(0, i, 'Sun Salutation Flow', {rp: 'rounds', noWeight: true})).join('')));
  assert.strictEqual(tile(ui).querySelector('small').textContent, 'Rounds');
  assert.strictEqual(ui.$('upNextReps').value, '1');
  for(let i = 0; i < 5; i++) ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits.length, 5, 'five taps, five rounds');
  assert.deepStrictEqual([0, 1, 2, 3, 4].map(i => rowOf(ui, i).querySelector('.ex-reps').value), ['1', '1', '1', '1', '1']);
});

// 2026-12-01 (v3.715, UX-93): minutes written "4×2min" read as minutes, and a
// hold's cover line says "each side" in words while its chips show the time.
// Sabotage: restore the \b minutes test and criteria 1 and 2 fail.
test('UX-93 criterion 1: the real getSetFieldUnit reads "2min" as minutes; reps stay reps', (assert)=>{
  // 2026-12-06 (v3.735, BL-109): '8×2min rounds' is minutes now (eight 2-minute rounds); v3.715 pinned 'rounds'.
  const cases = {'4×2min': 'min', '4×1min/side': 'min', '3×5min': 'min', '8×2min rounds': 'min', '4×2 min': 'min', '4×8': 'reps', '3×8 reps (1 min rest)': 'reps'};
  for(const [t, want] of Object.entries(cases)) assert.strictEqual(PURE.getSetFieldUnit(t), want, t);
});

test('UX-93 criterion 2: Jump Rope Speed Singles 6×1min: "6 × 1 min", the tile reads Min, Log reads "Log 1 min"', (assert)=>{
  const ui = mount(block('Jump Rope — Speed Singles', '6×1min', [0, 1, 2, 3, 4, 5].map(i => row(0, i, 'Jump Rope — Speed Singles', {rp: 'min', noWeight: true})).join('')));
  assert.strictEqual(ui.$('upNextTarget').textContent, '6 × 1 min');
  assert.strictEqual(tile(ui).querySelector('small').textContent, 'Min');
  assert.strictEqual(ui.$('upNextLog').textContent, 'Log 1 min');
});

test('UX-93 criterion 3: Tree Pose 3×20-30s/side: the cover reads "3 × 20-30 s each side" and its chips copy "20-30 s"', (assert)=>{
  const ui = mount(block('Tree Pose', '3×20-30s/side', [0, 1, 2].map(i => row(0, i, 'Tree Pose', {rp: 'sec', noWeight: true})).join('')));
  assert.strictEqual(ui.$('upNextTarget').textContent, '3 × 20-30 s each side');
  const chips = [...ui.$('upNextChips').querySelectorAll('.cover-chip')];
  assert.strictEqual(chips.length, 3, 'anchor: three cover chips');
  assert.ok(chips.every(c => c.textContent === '20-30 s'), chips.map(c => c.textContent).join(' | '));
  assert.match(chips[0].getAttribute('aria-label'), /20-30 s each side/);
});

// v3.735 (BL-109): "N×T min rounds" is N rounds of T minutes. getSetFieldUnit
// tested "rounds" before minutes, so each of Basic Bounce's 8 rows logged
// "2 rounds". A time written before "rounds" is time now; "8 rounds" with no
// time stays rounds (BL-100). Sabotage: put the rounds test back first, and
// criteria 1 and 3 fail.
test('BL-109 criterion 1: the real getSetFieldUnit: "8×2min rounds" and "4×1.5min rounds" are min; "8 rounds" stays rounds; "5 breaths ×3" breaths', (assert)=>{
  const cases = {'8×2min rounds': 'min', '4×1.5min rounds': 'min', '8 rounds': 'rounds', '5 breaths ×3': 'breaths', '3×30s rounds': 'sec', '5 rounds': 'rounds'};
  for(const [s, want] of Object.entries(cases)) assert.strictEqual(PURE.getSetFieldUnit(s), want, s);
});

test('BL-109 criterion 2: Jump Rope Basic Bounce 8×2min rounds: the tile reads Min with 2, Log reads "Log 2 min", and 8 Logs store 8 sets of 2', (assert)=>{
  const name = 'Jump Rope — Basic Bounce';
  const ui = mount(block(name, '8×2min rounds', [0, 1, 2, 3, 4, 5, 6, 7].map(i => row(0, i, name, {rp: 'min', noWeight: true})).join('')));
  assert.strictEqual(tile(ui).querySelector('small').textContent, 'Min');
  assert.strictEqual(ui.$('upNextReps').value, '2');
  assert.strictEqual(ui.$('upNextLog').textContent, 'Log 2 min');
  for(let i = 0; i < 8; i++) ui.$('upNextLog').click();
  assert.strictEqual(ui.window.__commits.length, 8, 'eight taps, eight rounds');
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5, 6, 7].map(i => rowOf(ui, i).querySelector('.ex-reps').value), Array(8).fill('2'));
});

test('BL-109 criterion 3 (sweep): every "N×T min rounds" prescription in programs, the *_STYLES tables and the day-count variants reads min (249 found)', (assert)=>{
  const { runSandbox, extractConst } = require('./testHelpers.js');
  const tables = ['programs', 'MEDICAL_STYLES', 'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'YOGA_STYLES', 'PROGRAM_DAY_COUNT_VARIANTS'];
  const [sets] = runSandbox([...tables.map(n => extractConst(src, n)), extractFunction(src, 'getSetFieldUnit')], `
    const out = [], seen = new Set();
    const walk = o => { if(!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      if(typeof o.sets === 'string' && typeof o.name === 'string') out.push([o.sets, getSetFieldUnit(o.sets)]);
      for(const v of Object.values(o)) walk(v); };
    for(const t of [${tables.join(', ')}]) walk(t);
    __capture.push(out);`);
  const form = /^\s*\d+\s*×\s*\d+(?:\.\d+)?\s*min\s+rounds?\b/i;
  const hits = sets.filter(([s]) => form.test(s));
  assert.ok(sets.length > 1000, 'anchor: the tables were walked (' + sets.length + ' prescriptions)');
  assert.strictEqual(hits.length, 249, 'the count at v3.729 (a new one must be counted here)');
  const wrong = hits.filter(([, u]) => u !== 'min');
  assert.deepStrictEqual(wrong, [], 'all read minutes');
});

run();

