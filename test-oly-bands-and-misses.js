'use strict';
// v3.765 (BL-42): Olympic lifts by percentage of the reference lift's best
// made lift in 84 days (olyReferenceMax), as bands by kind and cycle week
// (olyBandFor); computeSuggestedSet starts at the band's low end; a miss
// counter (olyMissAdvice) decides the next set first; the badge names the
// band, week 4's singles and last session's misses.
//
// Real: the band tables and helpers with the real snapToLoadable in lb (and
// kg), cycleWeekOf, dateKeyMinusDays; computeSuggestedSet (and
// origin/Branch-1's, for the no-band parity check); renderWorkout and
// renderSetChips call sites as real-call counts, comments stripped.
//
// Sabotage: accept reps >= 0 in olyReferenceMax, and criterion 2 fails (the
// 210×0 miss becomes the reference); drop the 84-day window, and it fails
// too; count misses per session instead of at the last weight, and
// criterion 5's second case fails.
const { execSync } = require('child_process');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-oly-bands-and-misses.js');

const CORE = ['BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES', 'LB_PER_KG', 'DELOAD_CYCLE_WEEKS', 'OLY_BAND_LIFTS', 'OLY_BANDS', 'OLY_WEEK4_SINGLES', 'OLY_REFERENCE_DAYS']
  .map(c => extractConst(src, c)).concat(['dateKeyMinusDays', 'cycleWeekOf', 'parseSetCount', 'parseTopRep', 'parseBottomRep', 'roundToIncrement', 'snapToLoadable', 'getEquipment',
    'isBarbellExercise', 'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum', 'smallestLoadStep', 'olyReferenceMax', 'olyBandRange', 'olyBandFor', 'olyMissesIn', 'olyMissAdvice',
    'olySessionMisses', 'olyBadgeHtml'].map(f => extractFunction(src, f)));
const sb = (body, unit = 'lb') => runSandbox([`weightUnit = ${JSON.stringify(unit)};`, ...CORE], body)[0];

test('criterion 2: olyReferenceMax is the best made lift in 84 days: 200, not the 210×0 miss; an 85-day-old entry is too old', (assert)=>{
  const r = sb(`const today = '2026-12-07', ago = n => dateKeyMinusDays(today, n);
    __capture.push([olyReferenceMax([{date: ago(80), sets: [{weight: 200, reps: 2}]}, {date: ago(10), sets: [{weight: 210, reps: 0}]}, {date: ago(5), sets: [{weight: 190, reps: 2}]}], today),
      olyReferenceMax([{date: ago(85), sets: [{weight: 200, reps: 2}]}], today), olyReferenceMax([{date: today, sets: [{weight: 250, reps: 1}]}], today)]);`);
  assert.deepStrictEqual(r, [200, null, null], 'today itself is not before today');
});

test('criterion 3: bands in lb (150–160, 180–190, 140–150, deload 120–140) and in kg (70–75)', (assert)=>{
  const lb = sb(`__capture.push([olyBandFor('Snatch', 2, false, 200), olyBandFor('Snatch Pull', 1, false, 200), olyBandFor('Power Snatch', 4, false, 200), olyBandFor('Snatch', 1, true, 200),
    olyBandFor('Snatch Balance', 1, false, 200), olyBandFor('Snatch', 1, false, null)]);`);
  assert.deepStrictEqual(lb.slice(0, 4).map(b => [b.lo, b.hi]), [[150, 160], [180, 190], [140, 150], [120, 140]]);
  assert.deepStrictEqual(lb.slice(4), [null, null], 'an unlisted lift, or no reference');
  const kg = sb(`__capture.push(olyBandFor('Snatch', 1, false, 100 / LB_PER_KG));`, 'kg');
  assert.deepStrictEqual([kg.lo, kg.hi], [70, 75], 'a 100 kg snatch');
  const wk5 = sb(`__capture.push(olyBandFor('Clean & Jerk', 6, false, 300));`);
  assert.deepStrictEqual([wk5.lo, wk5.hi], [210, 225], 'week 6 is cycle week 1 again: 70-75%');
});

test('criterion 4: computeSuggestedSet with a band returns its low end, reason band, in both modes; no RPE load is computed', (assert)=>{
  for(const mode of ['progression', 'rpe']){
    const [r] = runSandbox([`var loadSuggestionMode = ${JSON.stringify(mode)}, __rpeCalls = 0; function loadForRpeTarget(){ __rpeCalls++; return 999; }`,
      ...['parseTopRep', 'parseBottomRep', 'computeSuggestedSet'].map(f => extractFunction(src, f))],
      `__capture.push([computeSuggestedSet({weight: 140, reps: 2}, null, false, 'oly', {name: 'Snatch', sets: '5×2'}, null, {band: {lo: 150, hi: 160}, e1rm: 300, week: 2, program: 'oly'}, null),
        computeSuggestedSet(null, null, false, 'oly', {name: 'Snatch', sets: '5×2'}, null, {band: {lo: 150, hi: 160}}, null), __rpeCalls]);`);
    assert.deepStrictEqual([r[0].weight, r[0].reps, r[0].reason], [150, 2, 'band'], mode);
    assert.strictEqual(r[1].weight, 150, mode + ': no set of its own yet');
    assert.strictEqual(r[2], 0, mode + ': loadForRpeTarget never called');
  }
});

test('criterion 5: olyMissAdvice on 5×2: two misses at a weight drop it; one does not; three across weights stop; a week-4 single is judged against 1 rep', (assert)=>{
  const r = sb(`const s = (w, reps, setIdx) => ({weight: w, reps, setIdx});
    __capture.push([olyMissAdvice([s(170, 2, 0), s(170, 1, 1), s(170, 1, 2)], '5×2', 'Snatch'), olyMissAdvice([s(170, 2, 0), s(170, 1, 1)], '5×2', 'Snatch'),
      olyMissAdvice([s(170, 1, 0), s(165, 1, 1), s(160, 1, 2)], '5×2', 'Snatch'), olyMissesIn(s(180, 1, 5), 5, '5×2'), olyMissesIn(s(180, 0, 5), 5, '5×2'),
      olyMissAdvice([s(170, 1, 0), s(165, 1, 1)], '5×2', 'Snatch')]);`);
  assert.deepStrictEqual([r[0].type, r[0].weight], ['drop', 160]);
  assert.strictEqual(r[0].why, 'Two misses at 170 lb: drop to 160 lb and make clean reps before going back up.');
  assert.strictEqual(r[1], null);
  assert.deepStrictEqual([r[2].type, r[2].why], ['stop', 'Three misses today: finish this lift and move on.']);
  assert.deepStrictEqual(r.slice(3, 5), [0, 1]);
  // Two misses, at two weights: counted per weight, not per session (the case that tells the two apart).
  assert.strictEqual(r[5], null, 'one miss at 170, one at 165: no drop yet');
});

test('the badge: band, week, reference; week 4\'s singles; last session\'s misses', (assert)=>{
  const r = sb(`const band = olyBandFor('Snatch', 2, false, 200);
    const w4 = {name: 'Snatch', band: olyBandFor('Snatch', 4, false, 200), refLb: 200, week: 4, inDeload: false, singles: olyBandRange('Snatch', OLY_WEEK4_SINGLES, 200),
      lastMisses: olySessionMisses({sets: [{weight: 170, reps: 2}, {weight: 170, reps: 1}, {weight: 170, reps: 1}]}, '5×2')};
    __capture.push([olyBadgeHtml({name: 'Snatch', band, refLb: 200, week: 2, inDeload: false}), olyBadgeHtml(w4)]);`);
  assert.match(r[0], /Technique lift: week 2, 75–80% of your best snatch \(200 lb\): 150–160 lb\. Every rep fast; a slow or pressed-out rep counts as a miss\./);
  assert.match(r[1], /week 4, 85–90%.*After the doubles, up to 3 singles at 180–190 lb, stopping at the first miss\. Last session: 2 misses at 170 lb\./);
});

test('criterion 6: without a band, computeSuggestedSet gives origin/Branch-1\'s results (including Power Clean on a non-oly row)', (assert)=>{
  let old;
  try{ old = execSync('git show origin/Branch-1:index.html', {cwd: __dirname, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore']}); }catch(e){ old = null; }
  if(!old || /rpeCtx\.band/.test(extractFunction(old, 'computeSuggestedSet'))){ assert.ok(true, 'no pre-band base in this checkout: skipped'); return; }
  const FNS = ['isMissedSet', 'topSetOf', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay', 'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep',
    'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum', 'smallestLoadStep', 'capClinicalRpeLoad'];
  const CONSTS = ['DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'exerciseInfo'];
  const call = (fnSrc, mode) => runSandbox([`var loadSuggestionMode = ${JSON.stringify(mode)}, selectedLogDate = '2026-12-07', activeProgram = 'strength';`,
    ...CONSTS.map(c => extractConst(src, c)), ...FNS.map(f => { try{ return extractFunction(src, f); }catch(e){ return ''; } }), fnSrc], `
    const cases = [[{weight: 135, reps: 5}, {type: 'increase'}, false, 'oly', {name: 'Power Clean', sets: '3×3'}, null, {e1rm: 200, week: 2, program: 'athletic', category: 'oly'}],
      [{weight: 185, reps: 8}, {type: 'increase'}, false, 'squat', {name: 'Back Squat', sets: '3×6-8'}, null, {e1rm: 260, week: 3, program: 'strength', category: 'squat'}],
      [{weight: 185, reps: 8}, null, true, 'squat', {name: 'Back Squat', sets: '3×6-8'}, null, {e1rm: 260, week: 5, program: 'strength', category: 'squat'}],
      [{weight: 95, reps: 2}, null, false, 'oly', {name: 'Snatch', sets: '5×2'}, null, {e1rm: 120, week: 1, program: 'oly', category: 'oly'}],
      [null, null, false, 'push', {name: 'Bench Press', sets: '4×4-6'}, null, null]];
    __capture.push(cases.map(c => computeSuggestedSet(...c, null)));`)[0];
  for(const mode of ['progression', 'rpe']) assert.deepStrictEqual(call(extractFunction(src, 'computeSuggestedSet'), mode), call(extractFunction(old, 'computeSuggestedSet'), mode), mode);
});

test('criterion 7: one corpus read and one olyBandFor in renderWorkout, behind the program check; one olyMissAdvice in renderSetChips', (assert)=>{
  const strip = f => extractFunction(src, f).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  const rw = strip('renderWorkout'), chips = strip('renderSetChips');
  assert.strictEqual((rw.match(/\breadExCorpus\(/g) || []).length, 1);
  assert.strictEqual((rw.match(/\bolyBandFor\(/g) || []).length, 1);
  assert.match(rw, /if\(activeProgram === 'oly'\)\{ try\{ olyLogs = new Map\(groupCorpusByExercise\(await workoutCorpus\(\)\)/);
  assert.match(rw, /const olyLift = olyLogs && /);
  assert.strictEqual((chips.match(/\bolyMissAdvice\(/g) || []).length, 1);
  assert.match(chips, /const rec = miss \? null : recommendNextSet\(/, 'its advice wins over the set-to-set rule');
});

test('criterion 8: the helpers write nothing', (assert)=>{
  const r = sb(`var __writes = 0; var window = {storage: {set(){ __writes++; }, delete(){ __writes++; }}};
    olyReferenceMax([{date: '2026-12-01', sets: [{weight: 200, reps: 2}]}], '2026-12-07'); olyBandFor('Snatch', 2, false, 200); olyMissAdvice([{weight: 170, reps: 1, setIdx: 0}], '5×2', 'Snatch');
    __capture.push(__writes);`);
  assert.strictEqual(r, 0);
});

test('the set field names a band and BL-41\'s reasons (not "deload weight"), and their chips show no down arrow', (assert)=>{
  const rw = extractFunction(src, 'renderWorkout');
  assert.match(rw, /suggested\.reason === 'top-single' \? 'top single'/);
  assert.match(rw, /suggested\.reason === 'backoff' \? 'back-off weight'/);
  assert.match(rw, /suggested\.reason === 'band' \? 'weight in today\\'s band'/);
  assert.match(extractFunction(src, 'setChipValues'), /\['rpe', 'top-single', 'band'\]\.some\(k => w\.classList\.contains\('ex-suggested-' \+ k\)\) \? '' : 'down'/);
});

run();
