'use strict';
// v3.844 (BL-147, owner's "Go" in the builder session, 2026-12-20): which
// kettlebells you own. An optional `bells` list inside the existing
// equipment-profile JSON (per unit, beside bar, plates and dbIncrement). With
// it set and the next size not owned, BL-146's increase message becomes the
// plan's fallback and the weight field keeps last time's weight.
//
// Real invocation: getEquipment, analyzeProgressionSignal and
// computeSuggestedSet (the BL-146 pipeline), and Settings' real
// renderEquipmentPicker, wireEquipmentPicker and persistEquipmentFromUI in
// jsdom over the real markup. The backup round-trip is in
// test-import-backup-full-replace.js.
//
// Sabotage: drop the owned-bell check in analyzeProgressionSignal, and
// criterion 1 names the 18 kg bell again.
const { readIndexSource, extractFunction, extractConst, extractElementById, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-owned-bells.js');
const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });

const PIPE = ["var loadSuggestionMode = 'progression'; var selectedLogDate = '2026-12-20';",
  ...load(['exerciseInfo', 'KETTLEBELL_SIZES', 'isKettlebellExercise', 'kettlebellNextSize', 'kettlebellOwnedStep', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES',
    'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'snapToLoadable', 'toDisplayWeight', 'toCanonicalLb', 'trimUnitNum', 'fmtWeight', 'LB_PER_KG',
    'CATEGORY_LOAD_INCREMENT', 'LOAD_INCREMENT_SCALE', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'estimated1RM', 'rpeAdjustedE1RM', 'RPE_E1RM_LOOKBACK_SESSIONS',
    'recentBestE1RM', 'analyzeProgressionSignal', 'roundToIncrement', 'smallestLoadStep', 'capClinicalRpeLoad', 'computeSuggestedSet', 'buildProgressBadge'])];
const row = (profile, kg) => runSandbox(PIPE, `weightUnit = 'kg'; equipmentProfile = ${JSON.stringify(profile)};
  const lb = toCanonicalLb(${kg}); const s = {weight: lb, reps: 12, minRepsAtTop: 12, sets: [{weight: lb, reps: 12}]};
  const ex = {name: 'Kettlebell Row', sets: '4×6-12/side'};
  const sig = analyzeProgressionSignal([s, s], ex, 'pull', 'strength');
  const sug = computeSuggestedSet({weight: lb, reps: 12}, sig, false, 'pull', ex, {weight: lb, reps: 12}, null, null);
  __capture.push({type: sig && sig.type, msg: sig && sig.message, noBell: !!(sig && sig.noBell), w: sug ? sug.weight : null});`)[0];

test('criterion 1: with bells [16], an increase at 16 kg reads "add a set (up to 5)…" and the field keeps 16 (no heavier suggestion)', (assert)=>{
  const r = row({kg: {bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25], dbIncrement: 2.5, bells: [16]}}, 16);
  assert.strictEqual(r.type, 'increase');
  assert.ok(/add a set \(up to 5\)/.test(r.msg) && /don't have the next bell up/.test(r.msg), r.msg);
  assert.strictEqual(r.w, null, 'no suggestion, so the field ghosts last time\'s 16');
});

test('criterion 2: with no bells field (or an empty one) the output equals BL-146\'s: move up to the 18 kg bell, ghost 18', (assert)=>{
  for(const prof of [null, {kg: {bar: 20, plates: [25, 5], dbIncrement: 2.5}}, {kg: {bar: 20, plates: [25, 5], dbIncrement: 2.5, bells: []}}]){
    const r = row(prof, 16);
    assert.ok(/move up to the 18 kg bell/.test(r.msg), r.msg);
    assert.strictEqual(r.w, 18);
  }
});

test('an owned next bell still moves up (bells [16, 18] at 16 -> 18); another unit\'s bells never apply', (assert)=>{
  assert.strictEqual(row({kg: {bar: 20, plates: [5], dbIncrement: 2.5, bells: [16, 18]}}, 16).w, 18);
  assert.strictEqual(row({lb: {bar: 45, plates: [5], dbIncrement: 5, bells: [35]}}, 16).w, 18, 'lb bells do not limit a kg lifter');
});

// Review fixes: the next OWNED bell up (within about 30%), the nearest owned one down, and the one-session badge.
const dec = (profile, kg) => runSandbox(PIPE, `weightUnit = 'kg'; equipmentProfile = ${JSON.stringify(profile)};
  const lb = toCanonicalLb(${kg}); const s = {weight: lb, reps: 4, minRepsAtTop: 4, sets: [{weight: lb, reps: 4}]};
  const ex = {name: 'Kettlebell Row', sets: '4×6-12/side'};
  const sig = analyzeProgressionSignal([s, s], ex, 'pull', 'strength');
  const sug = sig ? computeSuggestedSet({weight: lb, reps: 4}, sig, false, 'pull', ex, {weight: lb, reps: 4}, null, null) : null;
  __capture.push({type: sig && sig.type, msg: sig && sig.message, w: sug ? sug.weight : null});`)[0];
const KG = (bells) => ({kg: {bar: 20, plates: [5], dbIncrement: 2.5, bells}});
test('review fix: owned [16, 20] at the top on 16 moves up to 20 (the next owned bell); owned [16, 32] is too big a jump, so the fallback', (assert)=>{
  const a = row(KG([16, 20]), 16);
  assert.ok(/move up to the 20 kg bell/.test(a.msg), a.msg);
  assert.strictEqual(a.w, 20);
  const b = row(KG([16, 32]), 16);
  assert.ok(/add a set/.test(b.msg), b.msg);
  assert.strictEqual(b.w, null);
});
test('review fix: a decrease drops to the nearest owned bell below (owned [12, 16] at 16 -> 12); with none below, no lighter bell is named', (assert)=>{
  const a = dec(KG([12, 16]), 16);
  assert.strictEqual(a.type, 'decrease');
  assert.ok(/the 12 kg bell/.test(a.msg), a.msg);
  assert.strictEqual(a.w, 12);
  const b = dec(KG([16, 24]), 16);
  assert.ok(!b.type || b.type !== 'decrease', JSON.stringify(b));
  assert.strictEqual(b.w, null);
});
test('review fix: the one-session badge agrees with the field (owned [16] at 16: the fallback, not "try adding weight today")', (assert)=>{
  const r = runSandbox(PIPE, `weightUnit = 'kg'; equipmentProfile = ${JSON.stringify(KG([16]))}; var activeProgram = 'strength';
    const lb = toCanonicalLb(16); const ex = {name: 'Kettlebell Row', sets: '4×6-12/side'};
    __capture.push(buildProgressBadge({ex, signal: null, inDeloadWeek: false, priorTop: {weight: lb, reps: 12}, topRep: 12, rpeCtx: null, sourceNote: '', prior: null}).html);`)[0];
  assert.ok(/don't have the next bell up/.test(r) && !/try adding weight today/.test(r), r);
});

test('Settings (jsdom): the real picker shows a chip per bell size, and tapping 12 and 16 saves bells [12, 16] beside the plates; untapping both drops the field', async (assert)=>{
  const markup = extractElementById(src, 'equipBells'); // anchor: the real Settings markup has the bells row
  const { window, document } = runJsdom(`<input id="equipBar"><input id="equipDb"><div id="equipPlates"></div><div id="equipPreview"></div><div id="equipBells"></div><button id="equipResetBtn"></button><span class="equip-unit"></span>`,
    "var weightUnit = 'kg'; var equipmentProfile = null; var __saved = []; window.storage = {set: async (k, v) => { __saved.push([k, v]); }, get: async () => null}; function renderWorkout(){}",
    [...load(['KETTLEBELL_SIZES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'getEquipment', 'trimUnitNum', 'saveEquipmentProfile', 'renderEquipmentPreview', 'renderEquipmentPicker', 'persistEquipmentFromUI', 'wireEquipmentPicker']),
     'renderEquipmentPicker(); wireEquipmentPicker(); window.__eq = () => equipmentProfile;']);
  assert.ok(markup.length > 0);
  const chips = [...document.querySelectorAll('#equipBells .equip-plate')].map(b => b.dataset.bell);
  assert.deepStrictEqual(chips, ['4', '6', '8', '10', '12', '14', '16', '18', '20', '22', '24', '28', '32', '36', '40', '44', '48']);
  const tap = async (b) => { document.querySelector(`#equipBells [data-bell="${b}"]`).click(); await new Promise(r => setTimeout(r, 0)); };
  await tap(12); await tap(16);
  let eq = window.__eq();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(eq.kg.bells)), [12, 16]);
  assert.ok(Array.isArray(eq.kg.plates) && eq.kg.plates.length, 'the plates are saved as before');
  await tap(12); await tap(16);
  eq = window.__eq();
  assert.strictEqual('bells' in eq.kg, false, 'none picked: the optional field is left out');
  // Review fix: "Reset to standard gym set" resets the bar and plates, and keeps your bells.
  await tap(16);
  document.getElementById('equipResetBtn').click(); await new Promise(r => setTimeout(r, 0));
  eq = window.__eq();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(eq.kg)), {bells: [16]});
});

run();
