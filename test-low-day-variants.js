'use strict';
// v3.710 (BL-37, H-3): the 2-, 3- and 4-day Bodybuilding and 3-day
// Powerlifting plans, rebuilt; Seated Leg Curl joins the library; schema v12
// moves name-stamped entries within those variants' own keys to the slot that
// now holds their exercise.
//
// Real: PROGRAM_DAY_COUNT_VARIANTS, programs, EXERCISE_MUSCLES, parseSetCount,
// exerciseInfo, buildDetailsHtml, regionsForExercise, suggestSubstitute and the
// override tables; runMigrations, heldSchemaStamp, finishLowVariantsMove and
// migrateLowDayVariantsV12 with BL-52's key functions (exKeyForLocation,
// variantTargetKey), getCustomExercises, getBodyGoalFocusExercises and the
// accessory pool, over a fixture store; entriesForExercise, buildPastSessions,
// analyzeProgressionSignal and computeSuggestedSet for criterion 6.
//
// Sabotage: move unstamped entries too and 5(c) fails; skip rule 3 (no
// target) and 5(a) and 6 fail.
const vm = require('vm');
const crypto = require('crypto');
const { exKeyChunks, readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

// v3.947 (BL-185, BL-191), v3.953 (BL-198): the snapshots predate the appended Bodybuilding and Strength rows (6/7-day and 4-day); those rows are taken out here so the
// snapshot still guards everything else (BL-185's own test covers them).
const src = readIndexSource().replace(/\n\s*\{name:'[^']+', sets:'[^']+', keyByName:true\}, \/\/ v3\.9(?:47|53) \(BL-1(?:85|91|98)[^\n]*/g, '').replace('most muscles twice a week, with different exercises', 'every muscle twice a week, with different exercises');
const { test, run } = makeRunner('test-low-day-variants.js');
const DATA = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MUSCLES', 'LEDGER_MUSCLES', 'exerciseInfo'].map(c => extractConst(src, c));
const data = body => runSandbox([...DATA, extractFunction(src, 'parseSetCount')], body)[0];
const days = (p, n) => data(`const o = {}; for(const [d, day] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS[${JSON.stringify(p)}][${n}].days)) if(!day.rest) o[d] = {sub: day.sub, duration: day.duration, ex: day.exercises.map(e => [e.name, e.sets])}; __capture.push(o);`);

test('criterion 1: Bodybuilding 3-day is Full Body A/B/C as specified', (assert)=>{
  assert.deepStrictEqual(days('bodybuilding', 3), {
    d1: {sub: 'Full Body A', duration: '~60 min', ex: [['Flat Bench Press', '3×8-12'], ['Squat', '3×8-12'], ['Lat Pulldown', '4×10-12'], ['Seated Leg Curl', '3×10-12'], ['Lateral Raise', '3×12-20'], ['DB Curl', '3×10-15']]},
    d3: {sub: 'Full Body B', duration: '~65 min', ex: [['Romanian Deadlift', '3×8-12'], ['Incline DB Press', '3×8-12'], ['Cable Row', '4×10-12'], ['Bulgarian Split Squat', '3×8-12/leg'], ['Overhead Triceps Extension', '3×10-15'], ['DB Curl', '3×10-15']]},
    d5: {sub: 'Full Body C', duration: '~60 min', ex: [['Leg Press', '3×10-15'], ['Pull-ups (or assisted)', '4×6-12'], ['Cable Fly', '3×12-15'], ['Lateral Raise', '3×12-20'], ['Triceps Pushdown', '3×12-15'], ['Calf Raise', '3×10-15']]},
  });
  const v = data(`__capture.push([PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[3].short, PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[3].overview.split(/\\s+/).length]);`);
  assert.strictEqual(v[0], 'Three full-body sessions, every muscle two or three times a week');
  assert.strictEqual(v[1], 36);
});

test('criterion 1: the 2- and 4-day appends and Powerlifting 3-day', (assert)=>{
  const b2 = days('bodybuilding', 2), b4 = days('bodybuilding', 4), p3 = days('powerlifting', 3);
  assert.deepStrictEqual(b2.d1.ex.slice(-1), [['Seated Leg Curl', '3×10-12']]); assert.strictEqual(b2.d1.duration, '~65 min');
  assert.deepStrictEqual(b2.d3.ex.slice(-2), [['Romanian Deadlift', '3×8-12'], ['Lateral Raise', '2×12-20']]); assert.strictEqual(b2.d3.duration, '~70 min');
  assert.deepStrictEqual(b4.d4.ex.slice(-2), [['Lat Pulldown', '3×10-12'], ['Face Pull', '2×15-20']]); assert.strictEqual(b4.d4.duration, '~65 min');
  assert.deepStrictEqual(b4.d5.ex.slice(-1), [['Seated Leg Curl', '3×10-12']]); assert.strictEqual(b4.d5.duration, '~60 min');
  assert.deepStrictEqual(b2.d1.ex.slice(0, 4).map(e => e[0]), ['Flat Bench Press', 'Squat', 'Lat Pulldown', 'Lateral Raise'], 'appends only');
  assert.deepStrictEqual(p3, {
    d1: {sub: 'Squat Heavy + Bench Volume', duration: '~60 min', ex: [['Squat', '5×5'], ['Bench Press', '3×6'], ['Leg Press', '3×8-10'], ['Weighted Sit-up', '3×12']]},
    d3: {sub: 'Bench Heavy + Deadlift Volume', duration: '~60 min', ex: [['Bench Press', '5×5'], ['Deadlift', '3×3 (about 75%)'], ['Barbell Row', '4×6-8'], ['Triceps Pushdown', '3×10-12']]}, // v3.942 (BL-184): the volume rows say so
    d5: {sub: 'Deadlift Heavy + Squat Volume', duration: '~65 min', ex: [['Deadlift', '5×3'], ['Squat', '3×5 (about 75%)'], ['Romanian Deadlift', '3×8'], ['Hanging Leg Raise', '3×10-12']]},
  });
});

test('criterion 1: every other Bodybuilding and Powerlifting variant and both base programs are unchanged (Branch-1 v3.709 snapshot)', (assert)=>{
  const r = data(`const changed = {bodybuilding: ['2', '3', '4'], powerlifting: ['3']}; const out = {};
    for(const p of ['bodybuilding', 'powerlifting']){ out[p] = programs[p].days; for(const [n, v] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS[p])) if(!changed[p].includes(n)) out[p + n] = v; }
    // 2026-12-07 (v3.758, BL-39): base Powerlifting d5 gained Face Pull at its end ('~55 min');
    // taking that off must give back the v3.711 snapshot exactly.
    const d5 = programs.powerlifting.days.d5;
    if(d5.exercises.length !== 5 || d5.exercises[4].name !== 'Face Pull' || d5.duration !== '~55 min') throw new Error('BL-39 anchor');
    out.powerlifting = {...out.powerlifting, d5: {...d5, duration: '~50 min', exercises: d5.exercises.slice(0, 4)}};
    __capture.push(out);`);
  // 2026-11-30 (v3.711, BL-38): re-taken after base Bodybuilding's d4, d5 and d6 changed (BL-38's own
  // layout); against v3.710 exactly those three days differ.
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(r)).digest('hex'), '1a1c09e1d15b4a802d380af6883cdbcd89bcb88f03b92ba38ed35874a47b8121');
});

test('criteria 2-3: the weekly ledger meets H-3, and Powerlifting 3-day trains each lift on two days', (assert)=>{
  const ledger = (p, n) => data(`const out = {}; const days = PROGRAM_DAY_COUNT_VARIANTS[${JSON.stringify(p)}][${n}].days;
    for(const [d, day] of Object.entries(days)) if(!day.rest) for(const ex of day.exercises){
      const m = EXERCISE_MUSCLES[ex.name]; if(!m) continue; const sets = parseSetCount(ex.sets) || 0;
      const back = m.p.includes('lats') || m.p.includes('upper back');
      for(const mu of m.p.concat(back ? ['back'] : [])){ if(mu === 'lats' && m.p.includes('upper back')) {} out[mu] = out[mu] || {sets: 0, days: new Set()}; }
      for(const mu of new Set(m.p.concat(back ? ['back'] : []))){ out[mu].sets += sets; out[mu].days.add(d); }
    }
    for(const k in out) out[k] = [out[k].sets, out[k].days.size]; __capture.push(out);`);
  const at = (l, mu, sets, d) => { assert.ok(l[mu] && l[mu][0] >= sets && (d == null || l[mu][1] >= d), `${mu}: ${JSON.stringify(l[mu])} needs ${sets}/${d}`); };
  const b3 = ledger('bodybuilding', 3);
  at(b3, 'chest', 9, 3); at(b3, 'back', 12, 3); at(b3, 'quads', 9, 3); at(b3, 'hamstrings', 6, 2);
  at(b3, 'side delts', 6, 2); at(b3, 'biceps', 6, 2); at(b3, 'triceps', 6, 2);
  const b4 = ledger('bodybuilding', 4); at(b4, 'lats', 6, 2); at(b4, 'rear delts', 2); at(b4, 'hamstrings', 8, 2);
  const b2 = ledger('bodybuilding', 2); at(b2, 'hamstrings', 6, 2); at(b2, 'side delts', 4, 2);
  const p3 = days('powerlifting', 3);
  for(const lift of ['Squat', 'Bench Press', 'Deadlift']) assert.strictEqual(Object.values(p3).filter(d => d.ex.some(e => e[0] === lift)).length, 2, lift);
});

test('criterion 4: Seated Leg Curl renders its 3 cues; a resting knee flags it and offers no swap, as Leg Curl', (assert)=>{
  const w = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(src, 'escapeHtml'), extractConst(src, 'exerciseInfo'), extractFunction(src, 'buildDetailsHtml')]).window;
  const host = w.document.getElementById('host');
  host.innerHTML = w.buildDetailsHtml({name: 'Seated Leg Curl'});
  assert.strictEqual(host.querySelectorAll('.ex-cues li').length, 3);
  const [r] = runSandbox(['EXERCISE_REGION_OVERRIDE', 'CATEGORY_TO_REGIONS', 'SUBSTITUTION_MAP', 'exerciseInfo', 'EXERCISE_SUBS', 'EXERCISE_MOVE'].map(c => extractConst(src, c)).concat(
    [extractFunction(src, 'regionsForExercise'), extractFunction(src, 'suggestSubstitute')]), `
    var SUB_LYING_RAISE = null;
    __capture.push({seated: regionsForExercise('Seated Leg Curl', exerciseInfo['Seated Leg Curl'].category), plain: regionsForExercise('Leg Curl', exerciseInfo['Leg Curl'].category),
      cat: [exerciseInfo['Seated Leg Curl'].category, exerciseInfo['Leg Curl'].category], subs: EXERCISE_SUBS['Seated Leg Curl'], move: [EXERCISE_MOVE['Seated Leg Curl'], EXERCISE_MOVE['Leg Curl']]});`);
  assert.ok(r.seated.includes('Knee'));
  assert.deepStrictEqual(r.seated, r.plain);
  assert.deepStrictEqual(r.cat[0], r.cat[1]);
  assert.deepStrictEqual(r.subs, ['Leg Curl', 'Nordic Curl']);
  assert.strictEqual(r.move[0], r.move[1]);
  const SUBS = [...src.matchAll(/^const (SUB_[A-Z_]+)\s*=/gm)].map(m => extractConst(src, m[1]));
  const [sub] = runSandbox([extractConst(src, 'SUBSTITUTION_MAP'), ...SUBS, extractConst(src, 'EXERCISE_SUBSTITUTE_OVERRIDE'), extractFunction(src, 'suggestSubstitute')],
    `__capture.push([suggestSubstitute('hinge', 'Seated Leg Curl', ['Knee']), suggestSubstitute('hinge', 'Leg Curl', ['Knee'])]);`);
  assert.deepStrictEqual(sub, [null, null]);
});

// ---- The v12 move -----------------------------------------------------------
const MIG_TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'EXERCISE_CANONICAL',
  'ACCUMULATION_ACCESSORY_POOL', 'BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'SCHEMA_VERSION', 'MIGRATION_BACKUP_V12_KEY', 'LOW_VARIANTS_V12', 'LOW_VARIANT_OLD_LAYOUTS_V12']
  .map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'finishLowVariantsMove', 'migrateLowDayVariantsV12', 'relocateStampedEntries' /* v3.711 (BL-38): v12's body, shared */, 'runMigrations']
  .map(f => extractFunction(src, f));
async function migrate(store, extra = ''){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${MIG_TABLES.join('\n')}
    ${MIG_FNS.join('\n')}
    ${extra}
    await runMigrations(); await finishLowVariantsMove(); __out = lowVariantsMovePending; })()`, ctx);
  return ctx.__out;
}
const E = (date, n, w, reps) => n ? {date, n, sets: [{weight: w || 100, reps: reps || 8, rpe: null}]} : {date, sets: [{weight: w || 100, reps: reps || 8, rpe: null}]};
const J = (...e) => JSON.stringify(e);
const fixture = () => ({
  'meta:schemaVersion': '11',
  'ex:bodybuilding:v3:d5:0': J(E('2026-11-20', 'Squat', 225, 12), E('2026-11-25', 'Squat', 225, 12), E('2026-11-27', 'Squat', 245, 12)), // (a), (g)
  'ex:bodybuilding:v3:d1:1': J(E('2026-11-18', 'Overhead Press', 95), E('2026-11-27', 'Overhead Press', 100)), // (b), and (g)'s clash on 11-27
  'ex:bodybuilding:v3:d3:2': J(E('2026-10-01'), E('2026-10-08')), // (c)
  'ex:bodybuilding:d1:0': J(E('2026-11-21', 'Squat')), 'ex:bodybuilding:v6:d1:0': J(E('2026-11-22', 'Squat')), // (d)
  'custom-ex:bodybuilding:d1': JSON.stringify([{name: 'Dips', sets: '3×8'}]), 'ex:bodybuilding:v3:d1:4': J(E('2026-11-19', 'Dips', 0)), // (e)
  'exercise-sub:bodybuilding:v3:d1:1': 'DB Shoulder Press', 'exercise-sub:bodybuilding:v3:d1:0': 'Incline DB Press', // (f)
  'ex:powerlifting:v3:d1:1': J(E('2026-11-18', 'Pause Squat', 275)), 'ex:powerlifting:v3:d1:0': J(E('2026-11-18', 'Squat', 315)), // (i)
});

test('criterion 5 (a, b, e, g): a stamped Squat moves to Full Body A\'s Squat; Overhead Press stays; a stray Dips goes to its custom key; a clashing date stays', async (assert)=>{
  const s = fixture();
  const pending = await migrate(s);
  assert.strictEqual(pending, false);
  assert.strictEqual(s['meta:schemaVersion'], '12');
  const d1 = JSON.parse(s['ex:bodybuilding:v3:d1:1']);
  assert.deepStrictEqual(d1.map(e => [e.date, e.n]), [['2026-11-18', 'Overhead Press'], ['2026-11-20', 'Squat'], ['2026-11-25', 'Squat'], ['2026-11-27', 'Overhead Press']]);
  assert.deepStrictEqual(JSON.parse(s['ex:bodybuilding:v3:d5:0']).map(e => [e.date, e.n]), [['2026-11-27', 'Squat']], '(g) the 11-27 Squat clashes with an 11-27 Overhead Press: it stays');
  assert.deepStrictEqual(JSON.parse(s['ex:bodybuilding:d1:c-dips']).map(e => e.n), ['Dips']);
  assert.strictEqual(s['ex:bodybuilding:v3:d1:4'], undefined, 'emptied');
});

test('criterion 5 (c, d, f, i): unstamped, base, other-variant and Powerlifting entries untouched; the changed index\'s swap goes, the unchanged one\'s stays; a backup first', async (assert)=>{
  const s = fixture(), before = fixture();
  await migrate(s);
  for(const k of ['ex:bodybuilding:v3:d3:2', 'ex:bodybuilding:d1:0', 'ex:bodybuilding:v6:d1:0', 'ex:powerlifting:v3:d1:1', 'ex:powerlifting:v3:d1:0']) assert.strictEqual(s[k], before[k], k);
  assert.strictEqual(s['exercise-sub:bodybuilding:v3:d1:1'], undefined);
  assert.strictEqual(s['exercise-sub:bodybuilding:v3:d1:0'], 'Incline DB Press');
  const backup = JSON.parse(s['migration-backup-v12']);
  assert.strictEqual(backup['ex:bodybuilding:v3:d5:0'], before['ex:bodybuilding:v3:d5:0']);
  assert.strictEqual(backup['exercise-sub:bodybuilding:v3:d1:1'], 'DB Shoulder Press');
});

test('criterion 5 (h): a second run leaves the store as it was; the move waits for v11', async (assert)=>{
  const s = fixture();
  await migrate(s);
  const once = JSON.stringify(s);
  s['meta:schemaVersion'] = '11';
  await migrate(s);
  assert.strictEqual(JSON.stringify(s), once);
  const w = fixture(); w['meta:schemaVersion'] = '10';
  const pending = await migrate(w, '');
  assert.strictEqual(pending, true, 'v11 still pending: v12 waits');
  assert.strictEqual(w['ex:bodybuilding:v3:d1:1'], fixture()['ex:bodybuilding:v3:d1:1']);
});

test('criterion 6: after the move, Full Body A\'s Squat row reads only Squat entries and its suggestion is a squat load', async (assert)=>{
  const s = fixture();
  await migrate(s);
  const DP_FNS = ['isMissedSet', 'topSetOf', 'sessionTopOf', 'buildPastSessions', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'rpeTargetForDay',
    'rirFromRpe', 'loadForRpeTarget', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'analyzeProgressionSignal', 'computeSuggestedSet', 'roundToIncrement',
    'snapToLoadable', 'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'toDisplayWeight', 'trimUnitNum', 'fmtWeight', 'smallestLoadStep',
    'capClinicalRpeLoad', 'estimated1RM', 'rpeAdjustedE1RM', 'recentBestE1RM', 'exerciseNameIndex', 'canonicalExerciseName', 'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners' /* v3.711 (BL-38) */];
  const DP_CONSTS = ['DELOAD_CYCLE_WEEKS', 'RPE_BY_CYCLE_WEEK', 'CATEGORY_LOAD_INCREMENT', 'MEDICAL_STYLES', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS',
    'BARBELL_EXERCISES', 'LB_PER_KG', 'LOAD_INCREMENT_SCALE', 'RPE_E1RM_LOOKBACK_SESSIONS', 'exerciseInfo'];
  const [r] = runSandbox(["var loadSuggestionMode = 'progression', weightUnit = 'lb', selectedLogDate = '2026-11-30'; let _exNameIndex = null; function legacyEntriesUnambiguous(){ return true; }",
    ...DP_CONSTS.map(c => extractConst(src, c)), ...DP_FNS.map(f => extractFunction(src, f))], `
    const log = entriesForExercise(${s['ex:bodybuilding:v3:d1:1']}, 'Squat');
    const ex = {name: 'Squat', sets: '3×8-12'};
    const past = buildPastSessions(log);
    const prior = log[log.length - 1];
    const signal = analyzeProgressionSignal(past, ex, 'squat', 'bodybuilding');
    const sug = computeSuggestedSet(prior.sets[0], signal, false, 'squat', ex, sessionTopOf(prior), {e1rm: recentBestE1RM(past), week: 2, program: 'bodybuilding', category: 'squat'}, prior);
    __capture.push({n: log.map(e => e.n), weight: sug && sug.weight, sig: signal && signal.type});`);
  assert.deepStrictEqual(r.n, ['Squat', 'Squat'], 'only the moved Squat entries');
  assert.strictEqual(r.sig, 'increase', 'two sessions at the top of 8-12');
  assert.ok(r.weight > 225, `a heavier squat, never an Overhead Press load (${r.weight})`);
});

test('init runs the v12 move once, right after the v11 move', (assert)=>{
  const init = src.slice(src.indexOf('(async function init(){'));
  const eleven = init.search(/await finishVariantKeysMove\(\);/), twelve = init.search(/await finishLowVariantsMove\(\);/);
  assert.ok(eleven > 0 && twelve > eleven);
});

run();
