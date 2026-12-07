'use strict';
// v3.763 (BL-41, part 1): in RPE mode, Powerlifting's Squat, Bench Press and
// Deadlift rows (3+ sets of 5 or fewer) open with a top single at RPE 8, then
// run the other sets 10% under it. Part 2 (the meet peak) is a later version.
//
// Real: isTopSingleRow, singleRpeFor, topSingleSuggestion (with the real
// loadForRpeTarget and snapToLoadable in lb with default plates),
// recommendNextSet (and v3.762's from origin/Branch-1's history, for the
// four-argument parity check), stripTopSingles with the real
// analyzeProgressionSignal; the program tables. renderWorkout can't be driven
// in jsdom, so its call sites are counted with comments stripped.
//
// Sabotage: drop the strip in renderWorkout's signal (and in
// signalSessionsFor), and criterion 5's "with the strip" case fails.
const { execSync } = require('child_process');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-powerlifting-top-single.js');

const LOAD = ['BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES', 'LB_PER_KG', 'TOP_SINGLE_LIFTS', 'TOP_SINGLE_BACKOFF', 'TOP_SINGLE_WEEKLY_CAP'].map(c => extractConst(src, c))
  .concat(['parseSetCount', 'parseTopRep', 'parseBottomRep', 'rirFromRpe', 'loadForRpeTarget', 'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise',
    'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum', 'isTopSingleRow', 'singleRpeFor', 'topSingleSuggestion', 'recommendNextSet'].map(f => extractFunction(src, f)));
const run1 = (body, mode = 'rpe') => runSandbox([`var loadSuggestionMode = ${JSON.stringify(mode)};`, ...LOAD], body)[0];
const PROG = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS'].map(c => extractConst(src, c));

test('criterion 1: isTopSingleRow: d1 Squat, d2 Bench, d4 Deadlift in RPE mode; not d5 Bench 4×8, progression mode, Strength, custom or swapped rows', (assert)=>{
  const r = runSandbox(['var loadSuggestionMode = "rpe";', ...PROG, ...LOAD], `
    const pl = programs.powerlifting.days, row = (d, n) => pl[d].exercises.find(e => e.name === n);
    const out = {d1: isTopSingleRow(row('d1', 'Squat'), 'powerlifting'), d2: isTopSingleRow(row('d2', 'Bench Press'), 'powerlifting'), d4: isTopSingleRow(row('d4', 'Deadlift'), 'powerlifting'),
      d5: isTopSingleRow(row('d5', 'Bench Press'), 'powerlifting'), strength: isTopSingleRow(programs.strength.days.d1.exercises.find(e => /Squat|Bench/.test(e.name)) || {name: 'Squat', sets: '5×5'}, 'strength'),
      custom: isTopSingleRow({name: 'Squat', sets: '5×5', isCustom: true}, 'powerlifting'), subbed: isTopSingleRow({name: 'Squat', sets: '5×5', __isSubbed: true}, 'powerlifting'),
      focus: isTopSingleRow({name: 'Squat', sets: '5×5', isBodyGoalFocus: true}, 'powerlifting')};
    loadSuggestionMode = 'progression'; out.progression = isTopSingleRow(row('d1', 'Squat'), 'powerlifting');
    loadSuggestionMode = 'rpe';
    const variants = []; for(const [n, v] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS.powerlifting)) for(const [d, day] of Object.entries(v.days || {})) for(const e of (day.exercises || []))
      variants.push([n + '/' + d + ' ' + e.name + ' ' + e.sets, isTopSingleRow(e, 'powerlifting')]);
    out.variants = variants; __capture.push(out);`)[0];
  assert.deepStrictEqual([r.d1, r.d2, r.d4], [true, true, true]);
  assert.deepStrictEqual([r.d5, r.progression, r.strength, r.custom, r.subbed, r.focus], [false, false, false, false, false, false]);
  const trues = r.variants.filter(v => v[1]).map(v => v[0]);
  assert.ok(trues.length > 0 && trues.every(t => /(Squat|Bench Press|Deadlift) \d+×[1-5]$/.test(t)), trues.join(' | '));
  const oneDay = r.variants.filter(v => /^1\//.test(v[0]) && /Deadlift 1×5/.test(v[0]));
  assert.ok(oneDay.length && oneDay.every(v => !v[1]), 'the 1-day Deadlift 1×5 is not a top single');
});

test('criteria 2-3: topSingleSuggestion in lb: 360×1, back-offs 320×5 or 330 after a 370 single; capped at last single × 1.05 (355)', (assert)=>{
  const r = run1(`const c = {e1rmLb: 400, exName: 'Squat', bottomRep: 5, singleRpe: 8};
    __capture.push([topSingleSuggestion(0, c), topSingleSuggestion(2, c), topSingleSuggestion(1, {...c, todaySingleLb: 370}), topSingleSuggestion(0, {...c, lastSingleLb: 340}), topSingleSuggestion(0, {...c, e1rmLb: null})]);`);
  assert.deepStrictEqual([r[0].weight, r[0].reps, r[0].reason], [360, 1, 'top-single']);
  assert.deepStrictEqual([r[1].weight, r[1].reps, r[1].reason], [320, 5, 'backoff']);
  assert.strictEqual(r[2].weight, 330);
  assert.strictEqual(r[3].weight, 355, '340 × 1.05 = 357, snapped down');
  assert.strictEqual(r[4], null, 'no e1RM: words only');
});

test('criterion 4: recommendNextSet after the single drops to 320×5; after a back-off it holds; with four arguments it is v3.762\'s', (assert)=>{
  const r = run1(`__capture.push([recommendNextSet({weight: '360', reps: '1', rpe: '8'}, '5×5', 5, false, {backoffPct: 0.9, prevWasSingle: true}),
    recommendNextSet({weight: '320', reps: '5', rpe: '7'}, '5×5', 5, false, {backoffPct: 0.9, prevWasSingle: false})]);`);
  assert.deepStrictEqual([r[0].dir, r[0].weight, r[0].reps], ['down', '320', '5']);
  assert.strictEqual(r[1].dir, 'same');
  let old;
  // The base: origin/Branch-1's function, as long as it is still the four-argument one.
  try{ old = execSync('git show origin/Branch-1:index.html', {cwd: __dirname, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore']}); }catch(e){ old = null; }
  if(!old || !old.includes('function recommendNextSet(prev, setsStr, step, inDeload){')){ assert.ok(true, 'no four-argument base in this checkout: the parity half is skipped'); return; }
  const inputs = [[{weight: '360', reps: '1', rpe: '8'}, '5×5', 5, false], [{weight: '320', reps: '5', rpe: '7'}, '5×5', 5, false], [{weight: '100', reps: '10', rpe: ''}, '3×8-10', 5, false],
    [{weight: '100', reps: '10', rpe: '9'}, '3×8-10', 5, false], [{weight: '100', reps: '7', rpe: '8'}, '3×8-10', 5, false], [{weight: '100', reps: '8', rpe: '8'}, '3×8-10', 5, true]];
  const call = fn => runSandbox(['BARBELL_STANDARDS', 'LB_PER_KG'].map(c => extractConst(src, c)).concat(['parseTopRep', 'parseBottomRep', 'trimUnitNum'].map(f => extractFunction(src, f)), [fn]),
    `__capture.push(${JSON.stringify(inputs)}.map(a => recommendNextSet(...a)));`)[0];
  assert.deepStrictEqual(call(extractFunction(src, 'recommendNextSet')), call(extractFunction(old, 'recommendNextSet')));
});

test('criterion 5: the signal reads the back-offs: no decrease with the strip, a decrease without it', (assert)=>{
  const FNS = ['isMissedSet', 'topSetOf', 'sessionTopOf', 'buildPastSessions', 'cycleWeekOf', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'parseSetCount',
    'analyzeProgressionSignal', 'roundToIncrement', 'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum',
    'smallestLoadStep', 'estimated1RM', 'rpeAdjustedE1RM', 'recentBestE1RM', 'fmtWeight'].map(f => extractFunction(src, f));
  const CONSTS = ['DELOAD_CYCLE_WEEKS', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS', 'exerciseInfo',
    'TOP_SINGLE_LIFTS', 'TOP_SINGLE_BACKOFF'].map(c => extractConst(src, c));
  const r = runSandbox(['var loadSuggestionMode = "rpe", selectedLogDate = "2026-12-07";', ...CONSTS, ...FNS, ...['isTopSingleRow', 'stripTopSingles', 'signalSessionsFor'].map(f => extractFunction(src, f))], `
    const S = (w, r, rpe) => ({weight: w, reps: r, rpe: rpe == null ? null : rpe});
    // Since BL-15 (v3.551) a decrease needs two sessions under the floor, so both open with a single
    // (the spec's v3.528 fixture had one).
    const log = [{date: '2026-11-23', sets: [S(355, 1, 8), S(315, 5), S(315, 5), S(315, 5), S(315, 5)]}, {date: '2026-11-30', sets: [S(360, 1, 8), S(320, 5), S(320, 5), S(320, 5), S(320, 5)]}];
    const ex = {name: 'Squat', sets: '5×5'};
    const kind = s => (s && s.type) || 'none';
    __capture.push({with: kind(analyzeProgressionSignal(signalSessionsFor(log, ex, 'powerlifting'), ex, 'squat', 'powerlifting')),
      without: kind(analyzeProgressionSignal(buildPastSessions(log), ex, 'squat', 'powerlifting')), stored: JSON.stringify(log)});`)[0];
  assert.strictEqual(r.without, 'decrease', 'anchor: without the strip the single reads as a miss');
  assert.notStrictEqual(r.with, 'decrease');
  assert.ok(/"2026-11-30","sets":\[\{"weight":360,"reps":1/.test(r.stored), 'the log itself keeps its single (a fresh copy is stripped)');
});

test('criterion 6: singleRpeFor', (assert)=>{
  const r = run1(`__capture.push([singleRpeFor(null, false), singleRpeFor('peak', false), singleRpeFor('openers', false), singleRpeFor('rest', false), singleRpeFor(null, true)]);`);
  assert.deepStrictEqual(r, [8, 9, 7, null, null]);
});

test('criterion 9: over every program and day-count variant, only Powerlifting rows are top singles', (assert)=>{
  const r = runSandbox(['var loadSuggestionMode = "rpe";', ...PROG, ...LOAD], `const out = {programs: 0, other: []};
    for(const [k, p] of Object.entries(programs)){ out.programs++; const sets = [p.days || {}].concat(Object.values(PROGRAM_DAY_COUNT_VARIANTS[k] || {}).map(v => v.days || {}));
      for(const days of sets) for(const day of Object.values(days)) for(const e of ((day && day.exercises) || [])) if(isTopSingleRow(e, k) && k !== 'powerlifting') out.other.push(k + ' ' + e.name); }
    __capture.push(out);`)[0];
  assert.ok(r.programs >= 24, 'anchor: every program walked (' + r.programs + ')');
  assert.deepStrictEqual(r.other, []);
});

test('criterion 10 (part 1): real calls in renderWorkout and renderSetChips, comments stripped', (assert)=>{
  const strip = f => extractFunction(src, f).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  const rw = strip('renderWorkout'), chips = strip('renderSetChips');
  assert.strictEqual((rw.match(/\bisTopSingleRow\(/g) || []).length, 1);
  assert.strictEqual((rw.match(/\btopSingleSuggestion\(/g) || []).length, 2, 'the first-set and set-row sites');
  const calls = chips.match(/\brecommendNextSet\(([^;]*)\);/g) || [];
  assert.strictEqual(calls.length, 1);
  assert.match(calls[0], /inDeload, presc && presc\.dataset\.topSingle \? \{backoffPct: TOP_SINGLE_BACKOFF, prevWasSingle:/);
  assert.match(rw, /data-top-single/);
});

test('the badge: the single and its back-offs, or words when there is no e1RM', (assert)=>{
  const r = run1(`${extractFunction(src, 'topSingleBadgeHtml')}
    __capture.push([topSingleBadgeHtml({name: 'Squat', sets: '5×5'}, {e1rmLb: 400, exName: 'Squat', bottomRep: 5, singleRpe: 8}), topSingleBadgeHtml({name: 'Squat', sets: '5×5'}, {e1rmLb: null, exName: 'Squat', bottomRep: 5, singleRpe: 8})]);`);
  assert.match(r[0], /Top single at RPE 8 \(about 2 reps left\): around 360 lb\. Then 4×5 at about 320 lb \(10% lighter\)\./);
  assert.match(r[1], /Work up to a single that feels like RPE 8 \(about 2 reps left\), then the other sets 10% lighter\./);
});

run();
