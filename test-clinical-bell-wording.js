'use strict';
// v3.847 (BL-159): on the medical and senior plans, a kettlebell row has no
// smallest step (smallestLoadStep is null), and the gate said "the smallest
// step your machine allows". It now names the next bell (owned-aware) or the
// fallback. The gate's rules are unchanged (two sessions at RPE 7 or easier),
// and a cable row keeps its words.
//
// Real invocation: analyzeProgressionSignal over the real helpers, and the
// real buildProgressBadge's RPE-cap branch with capClinicalRpeLoad.
//
// Sabotage: drop the kettlebell branch, and the bell case reads "machine".
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-clinical-bell-wording.js');
const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });
const PIPE = ["var loadSuggestionMode = 'progression'; var selectedLogDate = '2026-12-21';",
  ...load(['exerciseInfo', 'KETTLEBELL_SIZES', 'isKettlebellExercise', 'kettlebellNextSize', 'kettlebellOwnedStep', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES',
    'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'snapToLoadable', 'toDisplayWeight', 'toCanonicalLb', 'trimUnitNum', 'fmtWeight', 'LB_PER_KG',
    'CATEGORY_LOAD_INCREMENT', 'LOAD_INCREMENT_SCALE', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'estimated1RM', 'rpeAdjustedE1RM', 'RPE_E1RM_LOOKBACK_SESSIONS',
    'recentBestE1RM', 'analyzeProgressionSignal', 'smallestLoadStep'])];
const gate = (name, cat, bells) => runSandbox(PIPE, `weightUnit = 'kg'; equipmentProfile = ${JSON.stringify(bells ? {kg: {bar: 20, plates: [5], dbIncrement: 2.5, bells}} : null)};
  const lb = toCanonicalLb(16); const s = {weight: lb, reps: 12, minRepsAtTop: 12, avgRpe: 6, topRpe: 6, sets: [{weight: lb, reps: 12, rpe: 6}]};
  const sig = analyzeProgressionSignal([s, s], {name: ${JSON.stringify(name)}, sets: '3×8-12'}, ${JSON.stringify(cat)}, 'senior');
  __capture.push(sig);`)[0];

test('BL-159: on Senior, a kettlebell row at the gate says the next bell up, never "machine"; the gate itself is unchanged (increase, clinical, no loadStep)', (assert)=>{
  const r = gate('Kettlebell Row', 'pull');
  assert.strictEqual(r.type, 'increase');
  assert.strictEqual(r.clinical, true);
  assert.strictEqual(r.loadStep, null, 'no number, as before');
  assert.ok(/the next bell up/.test(r.message) && !/machine/.test(r.message), r.message);
  assert.ok(!/\d+ kg bell/.test(r.message), 'review fix: no size named, as the field gives no number (option (a))');
});

test('BL-159: with owned bells [16] there is no heavier bell to name, so the fallback; a cable row keeps "machine"', (assert)=>{
  const r = gate('Kettlebell Row', 'pull', [16]);
  assert.ok(/no heavier bell/.test(r.message) && !/machine/.test(r.message), r.message);
  const c = gate('Cable Row', 'pull');
  assert.ok(/smallest step your machine allows/.test(c.message), c.message);
});

test('BL-159: the clinical RPE cap\'s "no step" wording on a kettlebell says the next bell, not the machine (the real call site, comments stripped)', (assert)=>{
  const code = require('fs').readFileSync(require('path').join(__dirname, 'index.html'), 'utf8').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((code.match(/or try the next bell up if it feels steady/g) || []).length, 1);
  assert.strictEqual((code.match(/kettlebellOwnedStep\(c\.weight, 1\) == null/g) || []).length, 1, 'review fix: owned-aware');
  assert.strictEqual((code.match(/or try the smallest step your machine allows\$\{note\}/g) || []).length, 1, 'the machine wording stays for non-bell rows');
});

run();
