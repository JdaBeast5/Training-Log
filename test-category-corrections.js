'use strict';
// v3.583 (BL-59, D-8 with M-8): category corrections that feed the muscle
// ledger. Mobility holds and drills that counted as Quads, Chest & Shoulders or
// Posterior Chain work move to `core`; the band shoulder moves move to
// `shoulder`; Sprawl Drills to `kick`; calf work gets its own `calf` (it was
// `arms`) and Leg Extension `isolation-leg` (it was `squat`). Real tables and
// functions throughout: exerciseInfo, MUSCLE_GROUP_MAP, applyAccumulation,
// regionsForExercise, getLoadIncrement.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-category-corrections.js');
const src = readIndexSource();
const TABLES = ['CAT_TO_ICON', 'CATEGORY_MET', 'CATEGORY_LOAD_INCREMENT', 'CATEGORY_TO_REGIONS', 'SUBSTITUTION_MAP', 'MUSCLE_GROUP_MAP', 'RB_CATEGORY_LABELS' /* 2026-12-08 (v3.785, BL-123): the label too */];
const CHUNKS = [extractConst(src, 'exerciseInfo'), ...TABLES.map(t => extractConst(src, t)),
  extractConst(src, 'EXERCISE_REGION_OVERRIDE'), extractFunction(src, 'regionsForExercise'), extractFunction(src, 'getLoadIncrement'), extractConst(src, 'LOAD_INCREMENT_SCALE'),
  extractConst(src, 'COMPOUND_CATEGORIES'), extractConst(src, 'WARMUP_ELIGIBLE_CATEGORIES'), extractConst(src, 'ACCUMULATION_ADDS'), extractConst(src, 'VOLUME_MODIFIER_PROGRAMS'),
  extractConst(src, 'DELOAD_CYCLE_WEEKS'), 'function isCustomProgramKey(){ return false; }',
  ...['volumeModifiersApply', 'cycleWeekOf', 'hasNumericSetPrefix', 'parseSetCount', 'replaceSetCount', 'applyAccumulation'].map(n => extractFunction(src, n))];
const sandbox = body => runSandbox(CHUNKS, body)[0];

const MOVED = {
  shoulder: ['Band External Rotation', 'Scapular Retraction', 'Band Pull-Apart'],
  core: ['Deep Squat Hold', 'Chair Pose', 'Horse Stance Hold (Mabu)', 'Bow Stance Transitions (Gong Bu)', 'Chaturanga', 'Wall Slides', 'Shoulder CARs', 'Band Dislocates', 'Wall Sit' /* 2026-12-08 (v3.786, BL-124): was squat */],
  // 2026-12-08 (v3.787, BL-125): the owner re-decided BL-59: Sprawl Drills move from kick to grapple (takedown defence).
  calf: ['Calf Raise', 'Standing Calf Raise', 'Eccentric Heel Drop', 'Single-Leg Calf Raise'],
  'isolation-leg': ['Leg Extension'],
  grapple: ['Hip Escape (Shrimping)', 'Bridge & Roll (Upa Escape)', 'Technical Stand-up', 'Guard Retention Drill', 'Knee Slice Pass', 'Torreando Pass', 'Combat Base Drill', 'Double Leg Takedown', 'Single Leg Takedown', 'Rear Naked Choke Drill', 'Armbar from Guard Drill', 'Mount Control & Maintenance', 'Positional Sparring (Guard Retention)', 'Sprawl Drills' /* v3.787 (BL-125) */], // 2026-12-08 (v3.785, BL-123): were core
};

test('the D-8 and M-8 tables: every named exercise has its new category', (assert)=>{
  const got = sandbox(`__capture.push(Object.fromEntries(${JSON.stringify(Object.values(MOVED).flat())}.map(n => [n, (exerciseInfo[n] || {}).category])));`);
  for(const [cat, names] of Object.entries(MOVED)) for(const n of names) assert.strictEqual(got[n], cat, n);
});

test('criterion 1 (group view): Deep Squat Hold counts as Core, not Legs (Quads); Calf Raise as Calves, not Arms; Leg Extension stays with the quads', (assert)=>{
  const g = sandbox(`const g = n => MUSCLE_GROUP_MAP[exerciseInfo[n].category]; __capture.push({dsh: g('Deep Squat Hold'), calf: g('Calf Raise'), le: g('Leg Extension'), ber: g('Band External Rotation'), chat: g('Chaturanga'), sprawl: g('Sprawl Drills')});`);
  assert.deepStrictEqual(g, {dsh: 'Core', calf: 'Calves', le: 'Legs (Quads)', ber: 'Chest & Shoulders', chat: 'Core', sprawl: 'Combat'});
  // The Analysis volume card groups each exercise exactly this way.
  const body = extractFunction(src, 'renderVolumeTrend');
  assert.strictEqual((body.match(/MUSCLE_GROUP_MAP\[info\.category\]/g) || []).length, 1);
});

test('criterion 2: real applyAccumulation in week 3 of a strength block adds no set to any recategorised exercise (a Back Squat after them still gets one)', (assert)=>{
  const names = Object.values(MOVED).flat();
  const r = sandbox(`
    const day = ${JSON.stringify(names)}.map(name => ({name, sets: '3×10'})).concat([{name: 'Back Squat', sets: '4×5'}]);
    __capture.push(applyAccumulation(day, 3, 'strength').filter(ex => ex.accumulated).map(ex => ex.name + ' ' + ex.sets));`);
  assert.deepStrictEqual(r, ['Back Squat 5×5'], 'anchor: accumulation runs, and only the compound takes the set');
});

test('the new categories are isolation work: not compound, not warm-up eligible', (assert)=>{
  const r = sandbox(`__capture.push(['calf', 'isolation-leg'].map(c => COMPOUND_CATEGORIES.has(c) || WARMUP_ELIGIBLE_CATEGORIES.includes(c)));`);
  assert.deepStrictEqual(r, [false, false]);
});

test('criterion 3: Band External Rotation flags Shoulder; Leg Extension flags Knee; calf work still flags the ankle', (assert)=>{
  const r = sandbox(`const f = n => regionsForExercise(n, exerciseInfo[n].category); __capture.push({ber: f('Band External Rotation'), le: f('Leg Extension'), cr: f('Calf Raise'), slcr: f('Single-Leg Calf Raise')});`);
  assert.ok(r.ber.includes('Shoulder'), JSON.stringify(r.ber));
  assert.deepStrictEqual(r.le, ['Knee']);
  assert.deepStrictEqual(r.cr, ['Ankle/Foot', 'Shins']);
  assert.deepStrictEqual(r.slcr, ['Ankle/Foot', 'Shins']);
});

test('criterion 4: every category used in exerciseInfo has an entry in each category table (the sweep prints the gaps)', (assert)=>{
  const gaps = sandbox(`
    const T = {${TABLES.map(t => `${t}`).join(', ')}};
    const cats = [...new Set(Object.values(exerciseInfo).map(i => i.category).filter(Boolean))];
    const gaps = []; for(const c of cats) for(const [n, t] of Object.entries(T)) if(!(c in t)) gaps.push(n + ' lacks ' + c);
    // A substitute with no exerciseInfo would show no cues when swapped in.
    for(const c of ['calf', 'isolation-leg']) for(const a of SUBSTITUTION_MAP[c].alts) if(!exerciseInfo[a]) gaps.push('SUBSTITUTION_MAP.' + c + ' names ' + a + ' with no exerciseInfo');
    __capture.push({gaps, cats: cats.length});`);
  assert.ok(gaps.cats >= 16, 'anchor: categories swept ' + gaps.cats);
  assert.deepStrictEqual(gaps.gaps, []);
});

test('criterion 5: getLoadIncrement(\'calf\') is 5, and Chaturanga steps like core', (assert)=>{
  const r = sandbox(`__capture.push({calf: getLoadIncrement('calf'), le: getLoadIncrement('isolation-leg', 300), chat: getLoadIncrement(exerciseInfo['Chaturanga'].category), core: CATEGORY_LOAD_INCREMENT.core});`);
  assert.strictEqual(r.calf, 5);
  assert.strictEqual(r.le, 5, 'isolation: no e1RM scaling');
  assert.strictEqual(r.chat, r.core);
  assert.strictEqual(r.chat, 2.5);
});

// v3.784 (BL-122, the exercise-auditor's category audit, owner yes 2026-12-08):
// Dip (Bar/Ring) is a press. Real tables and functions: MUSCLE_GROUP_MAP,
// regionsForExercise, suggestSubstitute (home pool), getDefaultRestSeconds /
// getRestReasonLabel and targetRirLabel. Sabotage: revert the category to
// arms, and criteria 1-4 fail. (Dip is not added to MOVED: those are BL-59's moves to
// isolation or hold categories, and criterion 2 there asserts none takes an
// accumulation set; a press rightly can.)
test('BL-122: Dip (Bar/Ring) is push: Chest & Shoulders, flags the shoulder, swaps to a partial push-up on Calisthenics, rests 150 s as a compound, 1-3 RIR', (assert)=>{
  const fs = require('fs'), path = require('path');
  const r = sandbox(`__capture.push({cat: exerciseInfo['Dip (Bar/Ring)'].category, group: MUSCLE_GROUP_MAP[exerciseInfo['Dip (Bar/Ring)'].category],
    regions: regionsForExercise('Dip (Bar/Ring)', exerciseInfo['Dip (Bar/Ring)'].category), compound: COMPOUND_CATEGORIES.has('push'), tdip: exerciseInfo['Triceps Dip'].category});`);
  assert.strictEqual(r.cat, 'push');
  assert.strictEqual(r.group, 'Chest & Shoulders');
  assert.deepStrictEqual(r.regions, ['Shoulder', 'Elbow/Wrist', 'Chest']);
  assert.strictEqual(r.compound, true, 'anchor');
  assert.strictEqual(r.tdip, 'arms', 'Triceps Dip stays arms');
  const SUB = [extractConst(src, 'SUBSTITUTION_MAP'), ...['SUB_CALF_HOLD','SUB_FEET_ON_HANG','SUB_NECK_ISO','SUB_VEST_CARRY','SUB_BIRD_DOG','SUB_LYING_RAISE','SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */,'EXERCISE_SUBSTITUTE_OVERRIDE'].map(n => extractConst(src, n)),
    extractConst(src, 'programs'), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS'), ...['HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS'].map(n => extractConst(src, n)), 'var _homeSwapPools = null;',
    extractFunction(src, 'homeSwapPool'), extractFunction(src, 'suggestSubstitute')];
  const [sub] = runSandbox(SUB, `__capture.push(suggestSubstitute('push', 'Dip (Bar/Ring)', ['Shoulder'], 'calisthenics'));`);
  assert.strictEqual((sub || {}).name, 'Push-up (partial range)');
  const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
  const [rest] = runSandbox([INFO, ...['WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT', 'COMPOUND_CATEGORIES', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES'].map(c => extractConst(src, c)),
    /^const RIR_NO_LABEL_NAME = .*$/m.exec(src)[0],
    ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'getDefaultRestSeconds', 'getRestReasonLabel', 'targetRirLabel'].map(f => extractFunction(src, f))],
    `const ex = {name: 'Dip (Bar/Ring)', sets: '4×8-12'}; __capture.push({sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex), rir: targetRirLabel(ex, 'calisthenics', false)});`);
  assert.strictEqual(rest.sec, 150);
  assert.match(rest.label, /compound/);
  assert.match(JSON.stringify(rest.rir), /1–3 RIR/);
});

// v3.785 (BL-123, owner yes 2026-12-08): the 13 grappling drills get `grapple`.
// Real tables (the criterion-4 sweep above now covers RB_CATEGORY_LABELS),
// regionsForExercise, suggestSubstitute, targetRirLabel and the labels.
// Sabotage: drop 'grapple' from RIR_NO_LABEL_CATEGORIES, and the RIR check fails.
test('BL-123: grapple flags the grappling joints, swaps to Bird Dog, has no RIR, counts as Combat, is neither compound nor warm-up eligible, and reads Grappling', (assert)=>{
  const fs = require('fs'), path = require('path');
  const r = sandbox(`__capture.push({regions: regionsForExercise('Double Leg Takedown', exerciseInfo['Double Leg Takedown'].category), group: MUSCLE_GROUP_MAP.grapple,
    compound: COMPOUND_CATEGORIES.has('grapple'), warm: WARMUP_ELIGIBLE_CATEGORIES.includes('grapple')});`);
  for(const j of ['Knee', 'Shoulder', 'Neck']) assert.ok(r.regions.includes(j), j);
  assert.strictEqual(r.group, 'Combat');
  assert.strictEqual(r.compound, false); assert.strictEqual(r.warm, false);
  const [sub] = runSandbox([extractConst(src, 'SUBSTITUTION_MAP'), ...['SUB_CALF_HOLD','SUB_FEET_ON_HANG','SUB_NECK_ISO','SUB_VEST_CARRY','SUB_BIRD_DOG','SUB_LYING_RAISE','SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */,'EXERCISE_SUBSTITUTE_OVERRIDE'].map(n => extractConst(src, n)),
    extractFunction(src, 'suggestSubstitute')], `__capture.push(suggestSubstitute('grapple', 'Hip Escape (Shrimping)', ['Knee']));`);
  assert.strictEqual((sub || {}).name, 'Bird Dog');
  const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
  const [rir] = runSandbox([INFO, ...['COMPOUND_CATEGORIES', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES'].map(c => extractConst(src, c)), /^const RIR_NO_LABEL_NAME = .*$/m.exec(src)[0],
    ...['getRepRangeTier', 'targetRirLabel'].map(f => extractFunction(src, f))], `__capture.push(targetRirLabel({name: 'Double Leg Takedown', sets: '5×5', noWeight: true}, 'grappling', false));`);
  assert.strictEqual(rir, null);
  const [labels] = runSandbox([INFO, extractConst(src, 'RB_CATEGORY_LABELS'), extractConst(src, 'EXERCISE_MOVE'), extractConst(src, 'CARE_TYPE_TAG'), extractFunction(src, 'exerciseCategoryLabel')],
    `__capture.push([exerciseCategoryLabel('grapple'), exerciseCategoryLabel('grapple', 'Hip Escape (Shrimping)')]);`);
  assert.deepStrictEqual(labels, ['Grappling', 'Grappling'], 'not "Mobility" (UX-107 reads only core)');
});

// v3.786 (BL-124, owner yes 2026-12-08): Wall Sit is a hold (`core`), with
// Wall Squat (isometric)'s region, substitute and icon entries. Sabotage: drop
// its region override, and it flags ['Lower Back'].
test('BL-124: Wall Sit is core, flags knee and hip, has no swap, rests 45 s as mobility, is not warm-up eligible, keeps the squat icon, and is still the squat swap', (assert)=>{
  const fs = require('fs'), path = require('path');
  const r = sandbox(`__capture.push({cat: exerciseInfo['Wall Sit'].category, regions: regionsForExercise('Wall Sit', exerciseInfo['Wall Sit'].category),
    warm: WARMUP_ELIGIBLE_CATEGORIES.includes(exerciseInfo['Wall Sit'].category)});`);
  assert.strictEqual(r.cat, 'core');
  assert.deepStrictEqual(r.regions, ['Knee', 'Hip']);
  assert.strictEqual(r.warm, false);
  const [sub] = runSandbox([extractConst(src, 'SUBSTITUTION_MAP'), ...['SUB_CALF_HOLD','SUB_FEET_ON_HANG','SUB_NECK_ISO','SUB_VEST_CARRY','SUB_BIRD_DOG','SUB_LYING_RAISE','SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */,'EXERCISE_SUBSTITUTE_OVERRIDE'].map(n => extractConst(src, n)),
    extractFunction(src, 'suggestSubstitute')], `__capture.push([suggestSubstitute('core', 'Wall Sit', ['Knee']), suggestSubstitute('squat', 'Back Squat', ['Knee']).name]);`);
  assert.deepStrictEqual(sub, [null, 'Wall Sit']);
  const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
  const [sec] = runSandbox([INFO, ...['WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT'].map(c => extractConst(src, c)), extractConst(src, 'EXERCISE_MOVE'),
    ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'getDefaultRestSeconds'].map(f => extractFunction(src, f))],
    `__capture.push(getDefaultRestSeconds({name: 'Wall Sit', sets: '3×30s', noWeight: true}));`);
  assert.strictEqual(sec, 45);
  const [icons] = runSandbox([extractConst(src, 'EXERCISE_MOVE'), extractConst(src, 'MOVEMENT_ICONS'), extractConst(src, 'CAT_TO_ICON'), extractConst(src, 'CATEGORY_ICONS'), extractFunction(src, 'getExerciseIcon')],
    `__capture.push(getExerciseIcon('Wall Sit', 'core') === getExerciseIcon('Wall Squat (isometric)', 'core') && !!getExerciseIcon('Wall Sit', 'core'));`);
  assert.strictEqual(icons, true);
});

// v3.787 (BL-125, owner yes 2026-12-08): Sprawl Drills are grapple, still
// Combat, still 60 s rounds, reading "Grappling". Sabotage: revert to kick.
test('BL-125: Sprawl Drills are grapple, Combat, 60 s rounds, labelled Grappling', (assert)=>{
  const fs = require('fs'), path = require('path');
  const r = sandbox(`__capture.push({cat: exerciseInfo['Sprawl Drills'].category, group: MUSCLE_GROUP_MAP[exerciseInfo['Sprawl Drills'].category]});`);
  assert.deepStrictEqual(r, {cat: 'grapple', group: 'Combat'});
  const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
  const [sec] = runSandbox([INFO, ...['WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT'].map(c => extractConst(src, c)),
    ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'getDefaultRestSeconds'].map(f => extractFunction(src, f))],
    `__capture.push(getDefaultRestSeconds({name: 'Sprawl Drills', sets: '5×2min rounds', noWeight: true}));`);
  assert.strictEqual(sec, 60);
  const [label] = runSandbox([extractConst(src, 'RB_CATEGORY_LABELS'), extractFunction(src, 'exerciseCategoryLabel')], `__capture.push(exerciseCategoryLabel('grapple', 'Sprawl Drills'));`);
  assert.strictEqual(label, 'Grappling');
});

run();
