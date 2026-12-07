'use strict';
// v3.766 (BL-44, audit H-8 part 2): bodyweight progression ladders. Rungs
// swap through the existing picker (listedSubsFor: the swaps, BL-111's home
// lists, then the ladder's other rungs, easiest first); ladderStep names the
// next rung from the row's own history; nine library entries.
//
// Real: PROGRESSION_LADDERS, EXERCISE_SUBS, the home lists and pools,
// listedSubsFor, applyExerciseSubs, ladderStep (with BL-11's
// suggestRepProgression), exerciseInfo, regionsForExercise, and the real
// openExerciseSubModal in jsdom over the real modal markup.
//
// Sabotage: point applyExerciseSubs back at EXERCISE_SUBS alone, and
// criterion 2's lever case fails; drop the two-session rule, and criterion
// 3's one-session case fails.
const { readIndexSource, extractFunction, extractConst, extractElementById, exKeyChunks, runSandbox, runSandboxAsync, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-bodyweight-ladders.js');

const LIST = [extractConst(src, 'programs'), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS'), extractConst(src, 'EXERCISE_SUBS'), extractConst(src, 'PROGRESSION_LADDERS'),
  ...['HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'HOME_EXERCISE_SUBS_SHARED', 'HOME_EXERCISE_SUBS'].map(n => extractConst(src, n)), 'var _homeSwapPools = null;',
  ...['homeSwapPool', 'swapOptionsFor', 'ladderOf', 'listedSubsFor'].map(f => extractFunction(src, f))];
const NEW = ['Knee Push-up', 'Incline Push-up', 'Elevated Pike Push-up', 'Negative Pull-up', 'Tuck Front Lever', 'Advanced Tuck Front Lever', 'Straddle Front Lever', 'Tuck L-sit Hold', 'Box Pistol Squat'];

test('criterion 1: listedSubsFor: Push-up\'s swaps then its rungs; the lever\'s three rungs; Bench Press exactly its swaps; every other name exactly EXERCISE_SUBS', (assert)=>{
  const [r] = runSandbox(LIST, `const inLadder = new Set(PROGRESSION_LADDERS.flat());
    const others = Object.keys(EXERCISE_SUBS).concat(['Back Squat', 'Leg Press']).filter(n => !inLadder.has(n));
    __capture.push({push: listedSubsFor('Push-up'), lever: listedSubsFor('Front Lever Hold'), bench: listedSubsFor('Bench Press'), benchSubs: EXERCISE_SUBS['Bench Press'],
      mismatch: others.filter(n => JSON.stringify(listedSubsFor(n)) !== JSON.stringify(EXERCISE_SUBS[n] || null)), swept: others.length});`);
  assert.deepStrictEqual(r.push, ['Bench Press', 'Decline Push-up', 'Wall Push-up', 'Knee Push-up', 'Incline Push-up']);
  assert.deepStrictEqual(r.lever, ['Tuck Front Lever', 'Advanced Tuck Front Lever', 'Straddle Front Lever']);
  assert.deepStrictEqual(r.bench, r.benchSubs);
  assert.ok(r.swept > 80, 'anchor: swept ' + r.swept);
  assert.deepStrictEqual(r.mismatch, []);
});

const APPLY = [...exKeyChunks(src, {consts: false}), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'), "var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';",
  ...['isCustomProgramKey', 'slugifyExerciseName', 'slotIdOf', 'exKey', 'subSelectionKey', 'applyExerciseSubs'].map(f => { try{ return extractFunction(src, f); }catch(e){ return ''; } })];
async function applied(store, program, dayId, idx){
  const [r] = await runSandboxAsync([...LIST, ...APPLY, `var __store = ${JSON.stringify(store)}; var window = {storage: {get: async k => (k in __store ? {value: __store[k]} : null)}};`],
    `const ex = programs[${JSON.stringify(program)}].days[${JSON.stringify(dayId)}].exercises.map(e => ({...e}));
     await applyExerciseSubs(ex, ${JSON.stringify(program)}, ${JSON.stringify(dayId)});
     __capture.push({name: ex[${idx}].name, subbed: !!ex[${idx}].__isSubbed, orig: ex[${idx}].__originalName || null});`);
  return r;
}

test('criterion 2: a stored Knee Push-up applies on Bodyweight d1; Front Squat does not (BL-73); a Tuck Front Lever applies on Calisthenics d2', async (assert)=>{
  const [bw] = runSandbox(LIST, `__capture.push([programs.bodyweight.days.d1.exercises.findIndex(e => e.name === 'Push-up'), programs.calisthenics.days.d2.exercises.findIndex(e => e.name === 'Front Lever Hold')]);`);
  assert.ok(bw[0] >= 0 && bw[1] >= 0, 'anchor: ' + bw);
  const knee = await applied({[`exercise-sub:bodyweight:d1:${bw[0]}`]: 'Knee Push-up'}, 'bodyweight', 'd1', bw[0]);
  assert.deepStrictEqual(knee, {name: 'Knee Push-up', subbed: true, orig: 'Push-up'});
  const front = await applied({[`exercise-sub:bodyweight:d1:${bw[0]}`]: 'Front Squat'}, 'bodyweight', 'd1', bw[0]);
  assert.strictEqual(front.subbed, false);
  const lever = await applied({[`exercise-sub:calisthenics:d2:${bw[1]}`]: 'Tuck Front Lever'}, 'calisthenics', 'd2', bw[1]);
  assert.deepStrictEqual(lever, {name: 'Tuck Front Lever', subbed: true, orig: 'Front Lever Hold'});
  const wall = await applied({[`exercise-sub:bodyweight:d1:${bw[0]}`]: 'Wall Push-up'}, 'bodyweight', 'd1', bw[0]);
  assert.strictEqual(wall.name, 'Wall Push-up', 'a BL-111 home swap now applies too (before this, the picker offered it and nothing happened)');
});

const STEP = [extractConst(src, 'PROGRESSION_LADDERS'), extractConst(src, 'exerciseInfo'), "var selectedLogDate = '2026-12-07';",
  ...['parseSetCount', 'parseTopRep', 'parseBottomRep', 'suggestRepProgression', 'ladderOf', 'ladderStep', 'ladderStepWords'].map(f => extractFunction(src, f))];
const sessions = (...reps) => reps.map((r, k) => ({date: `2026-12-0${k + 1}`, sets: r.map(x => ({reps: x}))}));
test('criterion 3: ladderStep up, down, and nothing from one session; a lever hold climbs; the top rung is null; a pistol steps down', (assert)=>{
  const [r] = runSandbox(STEP, `const s = ${sessions.toString()};
    __capture.push([
      ladderStep({name: 'Push-up', sets: '4×AMRAP', noWeight: true}, s([16, 16, 16, 16], [17, 16, 16, 16]), 'bodyweight'),
      ladderStep({name: 'Push-up', sets: '4×AMRAP', noWeight: true}, s([4, 6, 6, 5], [4, 5, 6, 6]), 'bodyweight'),
      ladderStep({name: 'Push-up', sets: '4×AMRAP', noWeight: true}, s([16, 16, 16, 16]), 'bodyweight'),
      ladderStep({name: 'Tuck Front Lever', sets: '4×10-15s', noWeight: true}, s([15, 15, 15, 15], [15, 15, 15, 15]), 'calisthenics'),
      ladderStep({name: 'Front Lever Hold', sets: '4×10-15s', noWeight: true}, s([15, 15, 15, 15], [15, 15, 15, 15]), 'calisthenics'),
      ladderStep({name: 'Pistol Squat', sets: '3×5-8/leg', noWeight: true}, s([3, 3, 3], [3, 3, 3]), 'calisthenics')]);`);
  assert.deepStrictEqual(r[0], {dir: 'up', to: 'Decline Push-up'});
  assert.deepStrictEqual(r[1], {dir: 'down', to: 'Incline Push-up'});
  assert.strictEqual(r[2], null, 'one session is not a trend');
  assert.deepStrictEqual(r[3], {dir: 'up', to: 'Advanced Tuck Front Lever'});
  assert.strictEqual(r[4], null);
  assert.deepStrictEqual(r[5], {dir: 'down', to: 'Box Pistol Squat'});
});

test('criterion 4 and the words: medical, senior, custom and body-goal rows get nothing; the badge words', (assert)=>{
  const [r] = runSandbox(STEP, `const s = ${sessions.toString()}; const up = s([16, 16, 16, 16], [16, 16, 16, 16]);
    __capture.push([ladderStep({name: 'Push-up', sets: '4×AMRAP'}, up, 'medical'), ladderStep({name: 'Push-up', sets: '4×AMRAP'}, up, 'senior'),
      ladderStep({name: 'Push-up', sets: '4×AMRAP', isCustom: true}, up, 'bodyweight'), ladderStep({name: 'Push-up', sets: '4×AMRAP', isBodyGoalFocus: true}, up, 'bodyweight'),
      ladderStepWords({dir: 'up', to: 'Decline Push-up'}), ladderStepWords({dir: 'down', to: 'Knee Push-up'}), ladderStepWords({dir: 'up', to: null})]);`);
  assert.deepStrictEqual(r.slice(0, 4), [null, null, null, null]);
  assert.deepStrictEqual(r.slice(4), ['Ready for Decline Push-up: tap Swap and pick it.', 'Too hard today? Knee Push-up is one step easier: tap Swap.', 'Add load or a 3-second lowering.']);
});

test('criterion 5 (amended): Bodyweight d1 Push-up\'s picker: Default, Decline and Wall (BL-111), then Knee and Incline tagged Easier; tapping Knee writes the selection', async (assert)=>{
  const { window: w } = runJsdom(extractElementById(src, 'subModalOverlay'), `
    var activeProgram = 'bodyweight', activeDay = 'd1', activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    var subModalCurrentIdx = null; var __store = {}; var __writes = [];
    window.storage = {get: async (k) => (k in __store ? {value: __store[k]} : null), set: async (k, v) => { __writes.push([k, v]); __store[k] = v; }, delete: async () => {}};
    function icon(){ return ''; } function escapeHtml(t){ return String(t); } function closeExerciseSubModal(){} function renderWorkout(){}
    function entriesForExercise(l){ return l; } function formatLastLoggedSummary(){ return ''; }`,
    [...LIST, ...exKeyChunks(src, {consts: false}), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'),
      ...['isCustomProgramKey', 'slugifyExerciseName', 'slotIdOf', 'exKey', 'subSelectionKey', 'subVariantOf', 'normalizeExEntry', 'getExLog', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners',
        'openExerciseSubModal'].map(f => { try{ return extractFunction(src, f); }catch(e){ return ''; } })]);
  await w.openExerciseSubModal(0, {name: 'Push-up', sets: '3×10'});
  const rows = [...w.document.querySelectorAll('.sub-option')].map(el => [el.dataset.name, [...el.querySelectorAll('.sub-option-default-tag')].map(t => t.textContent).join(',')]);
  assert.deepStrictEqual(rows, [['Push-up', 'Default'], ['Decline Push-up', 'Harder'], ['Wall Push-up', 'Easier'], ['Knee Push-up', 'Easier'], ['Incline Push-up', 'Easier']]);
  w.document.querySelector('.sub-option[data-name="Knee Push-up"]').click();
  await new Promise(r => setTimeout(r, 30));
  assert.deepStrictEqual(w.eval('JSON.stringify(__writes)'), JSON.stringify([['exercise-sub:bodyweight:d1:0', 'Knee Push-up']]));
});

test('criterion 6: the nine new names: their base\'s category, 3 cues of 24 words or fewer, and the base\'s regions', (assert)=>{
  const [r] = runSandbox([extractConst(src, 'exerciseInfo'), extractConst(src, 'PROGRESSION_LADDERS'), extractConst(src, 'EXERCISE_REGION_OVERRIDE'), extractConst(src, 'CATEGORY_TO_REGIONS'),
    extractFunction(src, 'regionsForExercise')], `const base = n => { const l = PROGRESSION_LADDERS.find(l => l.includes(n)); return l[l.length - 1]; };
    __capture.push(${JSON.stringify(NEW)}.map(n => ({n, has: !!exerciseInfo[n], cat: exerciseInfo[n] && exerciseInfo[n].category, baseCat: exerciseInfo[base(n)].category,
      cues: (exerciseInfo[n] && exerciseInfo[n].cues || []).map(c => c.trim().split(/\\s+/).length), video: !!(exerciseInfo[n] && exerciseInfo[n].videoQuery),
      regions: JSON.stringify(regionsForExercise(n, exerciseInfo[n] && exerciseInfo[n].category)), baseRegions: JSON.stringify(regionsForExercise(base(n), exerciseInfo[base(n)].category))})));`);
  assert.strictEqual(r.length, 9);
  for(const e of r){
    assert.ok(e.has && e.video, e.n);
    assert.strictEqual(e.cat, e.baseCat, e.n + ': category');
    assert.ok(e.cues.length === 3 && e.cues.every(w => w <= 24), e.n + ': cues ' + e.cues);
    assert.strictEqual(e.regions, e.baseRegions, e.n + ': regions');
  }
});

test('criterion 7: three listedSubsFor call sites (apply, picker, swap control); one ladderStep in renderWorkout', (assert)=>{
  const code = src.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  const calls = (code.match(/\blistedSubsFor\(/g) || []).length - (code.match(/function listedSubsFor\(/g) || []).length;
  assert.strictEqual(calls, 3);
  for(const f of ['applyExerciseSubs', 'openExerciseSubModal']) assert.match(extractFunction(src, f), /\blistedSubsFor\(/, f);
  const rw = extractFunction(src, 'renderWorkout').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.match(rw, /const hasSubs = !!listedSubsFor\(subBaseName, activeProgram\);/);
  assert.strictEqual((rw.match(/\bladderStep\(/g) || []).length, 1);
});

run();
