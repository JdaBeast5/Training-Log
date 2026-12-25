'use strict';
// v3.838 (BL-148): the kettlebell and loaded-mobility library (Hybrid Movement
// spec §7-§8). 15 new exerciseInfo entries, and Kettlebell Swing and Goblet
// Squat (BL-143's) rewritten as §8 says (owner, 2026-12-20, option (a)):
// Swing is `oly` now. Each name has a movement icon, a same-group swap pair
// and, where it trains a muscle the ledger counts, an EXERCISE_MUSCLES row.
// Seven get region overrides with paired substitutes; Cossack Squat and
// Jefferson Curl are technique work with no RIR label.
//
// Real invocation throughout: buildDetailsHtml in jsdom, regionsForExercise,
// suggestSubstitute, targetRirLabel, getDefaultRestSeconds (with
// restUnitKind) and analyzeProgressionSignal over the real tables.
//
// Sabotage: remove `technique` from Jefferson Curl, and criterion 6 fails;
// drop the Swing override, and criterion 2 reads Shoulder, Lower Back, Knee.
const { readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-kettlebell-library.js');

const NAMES = ['Kettlebell Swing', 'Kettlebell Clean', 'Goblet Squat', 'Double Kettlebell Front Squat', 'ATG Split Squat', 'Cossack Squat',
  'Jefferson Curl', 'Kettlebell Overhead Press', 'Kettlebell Row', 'Kettlebell Pullover', 'Deficit Push-up', 'Kettlebell Curl',
  'Turkish Get-up', 'Bottoms-Up Kettlebell Carry', 'Copenhagen Plank', 'Bear Crawl', 'Lateral Bound'];

const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });
const CHUNKS = ["var selectedLogDate = '2026-12-20'; var loadSuggestionMode = 'progression';",
  ...load(['exerciseInfo', 'EXERCISE_MOVE', 'EXERCISE_SUBS', 'EXERCISE_MUSCLES', 'MUSCLE_GROUP_MAP', 'MOVEMENT_ICONS',
    'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'regionsForExercise', 'REGION_RELIEF', 'isReliefForAllHits',
    'SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */,
    'EXERCISE_SUBSTITUTE_OVERRIDE', 'suggestSubstitute',
    'REST_BY_UNIT', 'restUnitKind', 'clinicalRestKind', 'writtenRestSeconds', 'getDefaultRestSeconds', 'prescriptionCount', 'cardioRestKind',
    'WARMUP_ELIGIBLE_CATEGORIES', 'getRepRangeTier', 'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'RIR_SPEED_CATEGORIES', 'RIR_TARGETS', 'COMPOUND_CATEGORIES', 'targetRirLabel',
    'CATEGORY_LOAD_INCREMENT', 'LOAD_INCREMENT_SCALE', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'estimated1RM', 'rpeAdjustedE1RM', 'RPE_E1RM_LOOKBACK_SESSIONS',
    'recentBestE1RM', 'analyzeProgressionSignal', 'toDisplayWeight', 'trimUnitNum', 'fmtWeight', 'LB_PER_KG'])];
const sbx = (body) => runSandbox(CHUNKS, body)[0];

test('the tables: each of the 17 has a category, a real movement icon and two same-group swaps that are library names', (assert)=>{
  const r = sbx(`__capture.push(${JSON.stringify(NAMES)}.map(n => ({n, cat: (exerciseInfo[n] || {}).category, icon: EXERCISE_MOVE[n], iconOk: !!MOVEMENT_ICONS[EXERCISE_MOVE[n]],
    subs: (EXERCISE_SUBS[n] || []).map(s => ({s, lib: !!exerciseInfo[s], same: !!exerciseInfo[s] && MUSCLE_GROUP_MAP[exerciseInfo[s].category] === MUSCLE_GROUP_MAP[exerciseInfo[n].category]}))})));`);
  for(const x of r){
    assert.ok(x.cat && x.iconOk, x.n + ': ' + x.cat + ' / ' + x.icon);
    assert.strictEqual(x.subs.length, 2, x.n);
    for(const s of x.subs) assert.ok(s.lib && s.same, x.n + ' -> ' + s.s);
  }
  const by = Object.fromEntries(r.map(x => [x.n, x]));
  assert.deepStrictEqual([by['Kettlebell Swing'].cat, by['Cossack Squat'].icon, by['Jefferson Curl'].icon, by['Turkish Get-up'].icon], ['oly', 'mobility', 'mobility', 'mobility']);
  const m = sbx(`__capture.push(${JSON.stringify(NAMES)}.filter(n => EXERCISE_MUSCLES[n]).length);`);
  assert.strictEqual(m, 12, 'the 12 hypertrophy-relevant rows');
});

test('criterion 1: buildDetailsHtml renders 3 cues of 24 words or fewer for each of the 17; Jefferson Curl opens with its prerequisite', (assert)=>{
  const { window, document } = runJsdom('<div id="host"></div>', '', [extractFunction(src, 'escapeHtml'),
    ...load(['exerciseInfo', 'EXERCISE_MOVE', 'MOVEMENT_ICONS', 'CAT_TO_ICON', 'CATEGORY_ICONS', 'getExerciseIcon', 'buildDetailsHtml']), 'window.__d = buildDetailsHtml;']);
  const host = document.getElementById('host');
  for(const n of NAMES){
    host.innerHTML = window.__d({name: n});
    assert.ok(host.querySelector('svg'), n + ': its movement icon renders');
    const cues = [...host.querySelectorAll('.ex-cues li')].map(li => li.textContent.trim());
    assert.strictEqual(cues.length, 3, n);
    for(const c of cues) assert.ok(c.split(/\s+/).length <= 24, n + ': ' + c);
    if(n === 'Jefferson Curl') assert.ok(/^Prerequisite:/.test(cues[0]), cues[0]);
  }
});

test('criterion 2: Swing flags exactly Lower Back, Hip, Hands/Fingers; Turkish Get-up 4 regions, Lateral Bound 4 (with Hip), the bottoms-up carry 3', (assert)=>{
  const r = sbx(`const f = n => regionsForExercise(n, exerciseInfo[n].category); __capture.push({sw: regionsForExercise('Kettlebell Swing', 'oly'), tgu: f('Turkish Get-up'), lb: f('Lateral Bound'), bu: f('Bottoms-Up Kettlebell Carry')});`);
  assert.deepStrictEqual(r.sw, ['Lower Back', 'Hip', 'Hands/Fingers']);
  assert.strictEqual(r.tgu.length, 4);
  assert.ok(r.lb.length === 4 && r.lb.includes('Hip'), JSON.stringify(r.lb));
  assert.strictEqual(r.bu.length, 3);
});

test('criterion 3: with Lower Back resting, Swing is flagged and offers no swap; the bottoms-up carry follows the carries (vest walk for hands, none for a shoulder)', (assert)=>{
  const r = sbx(`const row = (n, rest) => { const hits = regionsForExercise(n, exerciseInfo[n].category).filter(x => rest.includes(x));
      const flagged = hits.length > 0 && !isReliefForAllHits(n, hits); return {flagged, sub: flagged ? (suggestSubstitute(exerciseInfo[n].category, n, hits) || {}).name || null : null}; };
    __capture.push([row('Kettlebell Swing', ['Lower Back']), row('Bottoms-Up Kettlebell Carry', ['Hands/Fingers']), row('Bottoms-Up Kettlebell Carry', ['Shoulder'])]);`);
  assert.deepStrictEqual(r[0], {flagged: true, sub: null});
  assert.deepStrictEqual(r[1], {flagged: true, sub: 'Vest or Backpack Walk (hands free)'});
  assert.deepStrictEqual(r[2], {flagged: true, sub: null});
});

test('criterion 4: no RIR label on Cossack Squat and Jefferson Curl; "3+ RIR · fast" on the swing; "1–3 RIR" on the goblet squat', (assert)=>{
  const r = sbx(`const t = (n, s) => { const x = targetRirLabel({name: n, sets: s}, 'strength'); return x ? x.short : null; };
    __capture.push([t('Cossack Squat', '2×5/side'), t('Jefferson Curl', '2×6-8'), t('Kettlebell Swing', '5×10'), t('Goblet Squat', '4×6-12'), t('Walking Lunge', '3×10/side'), t('Romanian Deadlift', '3×8-10')]);`);
  assert.deepStrictEqual(r.slice(0, 4), [null, null, '3+ RIR · fast', '1–3 RIR']);
  assert.ok(r[4] && r[5], 'an existing lunge and hinge keep their label (the new names are exact)');
});

test('criterion 5: rest: Swing 150, Cossack 45, Turkish Get-up 45, Lateral Bound 90, Goblet Squat 150', (assert)=>{
  const r = sbx(`__capture.push([['Kettlebell Swing', '5×10'], ['Cossack Squat', '2×5/side'], ['Turkish Get-up', '3×1/side'], ['Lateral Bound', '3×4/side'], ['Goblet Squat', '4×6-12']].map(([n, s]) => getDefaultRestSeconds({name: n, sets: s})));`);
  assert.deepStrictEqual(r, [150, 45, 45, 90, 150]);
});

test('criterion 6: two sessions at the top at RPE 6 never raise Cossack Squat or Jefferson Curl; Goblet Squat (the control) increases', (assert)=>{
  const r = sbx(`const s = (w, reps) => ({weight: w, reps, minRepsAtTop: reps, avgRpe: 6, topRpe: 6, sets: [{weight: w, reps, rpe: 6}]});
    const sig = (n, sets, cat) => { const x = analyzeProgressionSignal([s(20, 8), s(20, 8)], {name: n, sets}, cat, 'strength'); return x ? x.type : null; };
    __capture.push([sig('Cossack Squat', '2×5-8/side', 'lunge'), sig('Jefferson Curl', '2×6-8', 'hinge'), sig('Goblet Squat', '4×6-8', 'squat')]);`);
  assert.deepStrictEqual(r, [null, null, 'increase']);
});

run();
