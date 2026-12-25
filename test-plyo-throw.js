'use strict';
// v3.845 (BL-156): Plyo Push-up is filed as a throw (explosive), not a push.
// It reads "3+ RIR · fast", rests like the throws (Med Ball Chest Pass), and,
// with a region override, a resting Elbow/Wrist flags it (throw alone flags
// only Shoulder); its swap is Push-up. Its movement icon and swap list are
// unchanged. Owner 2026-12-20, option (a): as a throw it loses the warm-up
// block (throw isn't warm-up eligible), which the criterion now lists.
//
// Real invocation: targetRirLabel, getDefaultRestSeconds (with restUnitKind),
// regionsForExercise, isReliefForAllHits and suggestSubstitute over the real
// tables, and the real Athletic and Hybrid rows.
//
// Sabotage: revert the category to push, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-plyo-throw.js');
const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });
const CH = ["var activeProgram = 'athletic';", ...load(['exerciseInfo', 'EXERCISE_MOVE', 'EXERCISE_SUBS', 'REST_BY_UNIT', 'restUnitKind', 'clinicalRestKind', 'writtenRestSeconds', 'getDefaultRestSeconds',
  'prescriptionCount', 'cardioRestKind', 'WARMUP_ELIGIBLE_CATEGORIES', 'getRepRangeTier', 'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'RIR_SPEED_CATEGORIES', 'RIR_TARGETS',
  'COMPOUND_CATEGORIES', 'targetRirLabel', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'regionsForExercise', 'REGION_RELIEF', 'isReliefForAllHits',
  'SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */, 'EXERCISE_SUBSTITUTE_OVERRIDE', 'suggestSubstitute', 'programs'])];
const sbx = (body) => runSandbox(CH, body)[0];
const PP = {name: 'Plyo Push-up', sets: '3×8'};

test('criterion 1: targetRirLabel for Plyo Push-up "3×8" reads "3+ RIR · fast"', (assert)=>{
  assert.strictEqual(sbx(`__capture.push((targetRirLabel(${JSON.stringify(PP)}, 'athletic') || {}).short);`), '3+ RIR · fast');
});

test('criterion 2: its rest is the throw tier (as Med Ball Chest Pass at the same sets), not the push compound tier', (assert)=>{
  const r = sbx(`__capture.push([getDefaultRestSeconds(${JSON.stringify(PP)}), getDefaultRestSeconds({name: 'Med Ball Chest Pass', sets: '3×8'}), getDefaultRestSeconds({name: 'Push-up', sets: '3×8'})]);`);
  assert.strictEqual(r[0], r[1]);
  assert.notStrictEqual(r[0], r[2], 'not the push tier');
});

test('criterion 3: a resting Elbow/Wrist flags it; Shoulder and Chest still do; the swap is Push-up (partial range)', (assert)=>{
  const r = sbx(`const row = rest => { const hits = regionsForExercise('Plyo Push-up', exerciseInfo['Plyo Push-up'].category).filter(x => rest.includes(x));
      return {flagged: hits.length > 0 && !isReliefForAllHits('Plyo Push-up', hits), sub: (suggestSubstitute(exerciseInfo['Plyo Push-up'].category, 'Plyo Push-up', hits) || {}).name || null}; };
    __capture.push([row(['Elbow/Wrist']), row(['Shoulder']), row(['Chest']), row(['Knee'])]);`);
  // Review fix: the swap its old push category gave (a full Push-up is flagged for the same areas), and Chest stays flagged.
  for(const x of r.slice(0, 3)) assert.deepStrictEqual(x, {flagged: true, sub: 'Push-up (partial range)'});
  assert.strictEqual(r[3].flagged, false);
});

test('criterion 4: the rows render unchanged apart from these and the warm-up block (owner (a)): icon, swaps, Athletic 3×8 and Hybrid 3×6 as written; not warm-up eligible', (assert)=>{
  const r = sbx(`const rows = []; for(const [k, p] of Object.entries(programs)) for(const d of Object.values(p.days || {})) for(const e of (d.exercises || [])) if(e.name === 'Plyo Push-up') rows.push(k + ':' + e.sets);
    __capture.push({icon: EXERCISE_MOVE['Plyo Push-up'], subs: EXERCISE_SUBS['Plyo Push-up'], rows: [...new Set(rows)].sort(), warm: WARMUP_ELIGIBLE_CATEGORIES.includes(exerciseInfo['Plyo Push-up'].category)});`);
  assert.strictEqual(r.icon, 'horizontalPress');
  assert.deepStrictEqual(r.subs, ['Push-up', 'Push Press']);
  assert.deepStrictEqual(r.rows, ['athletic:3×8', 'hybrid:3×6']);
  assert.strictEqual(r.warm, false, 'a throw gets no warm-up block (owner accepted, option (a))');
});

run();
