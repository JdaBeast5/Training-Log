'use strict';
// v3.729 (BL-96): your history follows the lift into a new routine. Your own
// programs' days are exercises:[]; their rows live in custom-ex: lists. The
// by-name history index (getExerciseLocationIndex) listed authored days only,
// so a lift logged in one of your routines gave nothing to the next routine,
// nor to a built-in program. It now also lists every custom program's
// custom-ex: rows, under their canonical name, keyed as renderWorkout keys a
// custom row (c-<slug>, slotIdOf). The index is cached; saveCustomExercises,
// createCustomProgram and deleteCustomProgram clear it.
//
// Real: getExerciseLocationIndex, buildExerciseLocationIndex, exKeyForLocation,
// getFallbackPriorEntry, getCustomExercises, saveCustomExercises,
// createCustomProgram and deleteCustomProgram (with their helpers), over the
// real `programs` and MEDICAL_STYLES tables and an in-memory window.storage.
//
// Sabotage: skip the custom rows in the index, and criterion 1 returns null.
//
// v3.730 (BL-97, owner (a) 2026-11-30, amending D6): imported weights seed
// Day 1. When no Platestep entry exists for the lift anywhere, the newest
// imported entry (imported:<slug>, its name matched) is the fallback, with
// sourceProgram 'imported' and the label "Imported (Strong)". Real:
// getFallbackPriorEntry, programLabelFor and buildPastSessions.
// Sabotage: drop the "no Platestep entry" condition, and BL-97 criterion 2
// returns the imported entry.
const vm = require('vm');
const { importFallbackChunks, exKeyChunks, locationIndexChunks, corpusOwnerChunks, readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-history-by-name.js');
const src = readIndexSource();

const CODE = [
  extractConst(src, 'programs'), extractConst(src, 'MEDICAL_STYLES'),
  'var COMBAT_STYLES = {}, CYCLING_STYLES = {}, WATERSPORTS_STYLES = {}, YOGA_STYLES = {};',
  extractConst(src, 'DAYS_PER_WEEK_PROGRAMS'), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS'),
  extractConst(src, 'EXERCISE_CANONICAL'),
  ...['CUSTOM_PROGRAM_MAX', 'CUSTOM_PROGRAM_MAX_DAYS', 'CUSTOM_PROGRAM_KEY', 'CUSTOM_PLATES'].map(n => extractConst(src, n)),
  ...locationIndexChunks(src), ...importFallbackChunks(src), /* 2026-12-06 (v3.730, BL-97) */
  ...exKeyChunks(src, {consts: false}), extractFunction(src, 'exKey'),
  ...corpusOwnerChunks(src),
  ...['canonicalExName', 'normalizeExEntry', 'getExerciseLocationIndex', 'exKeyForLocation', 'getFallbackPriorEntry',
    'programLabelFor', 'buildPastSessions', 'sessionTopOf', 'saveCustomExercises', 'readCustomPrograms', 'writeCustomPrograms', 'installCustomPrograms', 'newCustomProgramKey',
    'makeCustomProgram', 'validateCustomProgramName', 'createCustomProgram', 'deleteCustomProgram'].map(f => extractFunction(src, f)),
].join('\n');

async function sandbox(store, body){
  const ctx = vm.createContext({console, __out: null, __store: store});
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var selectedLogDate = '2026-12-06', activeProgram = 'strength', activeDay = 'd1', dayDefs = null;
    var exerciseLocationIndex = null;
    async function saveActiveProgram(){}
    ${CODE}
    installCustomPrograms(await readCustomPrograms());
    ${body} })()`, ctx);
  return ctx.__out == null ? ctx.__out : JSON.parse(JSON.stringify(ctx.__out));
}

const A = 'custom:routinea', B = 'custom:routineb';
const prog = (label, n) => ({label, short: '', days: Object.fromEntries(Array.from({length: n}, (_, i) => ['d' + (i + 1), {label: 'Day ' + (i + 1), exercises: []}])), custom: true});
const RDL_A = 'ex:custom:routinea:d1:c-romanian-deadlift';
function store(extra = {}){
  return {
    'custom-programs': JSON.stringify({[A]: prog('Routine A', 2), [B]: prog('Routine B', 3)}),
    'custom-ex:custom:routinea:d1': JSON.stringify([{name: 'Bench Press', sets: '3x8'}, {name: 'Romanian Deadlift', sets: '3x8'}]),
    'custom-ex:custom:routineb:d2': JSON.stringify([{name: 'Romanian Deadlift', sets: '3x10'}]),
    [RDL_A]: JSON.stringify([
      {date: '2026-11-20', sets: [{weight: 90, reps: 8}, {weight: 95, reps: 8}], n: 'Romanian Deadlift'},
      {date: '2026-11-27', sets: [{weight: 95, reps: 8}, {weight: 100, reps: 8}], n: 'Romanian Deadlift'},
    ]),
    ...extra,
  };
}
const top = e => e && Math.max(...e.sets.map(s => s.weight));

test('anchor: the index lists routine A\'s d1 row under its canonical name, at the key renderWorkout writes (c-<slug>)', async (assert)=>{
  const r = await sandbox(store(), `
    const ix = await getExerciseLocationIndex();
    __out = {index: (ix['Romanian Deadlift'] || []).filter(l => l.program.startsWith('custom:')).map(exKeyForLocation).sort(),
      written: exKey(${JSON.stringify(A)}, 'd1', slotIdOf({name: 'Romanian Deadlift', isCustom: true}, 1))};`);
  assert.deepStrictEqual(r.index, [RDL_A, 'ex:custom:routineb:d2:c-romanian-deadlift']);
  assert.strictEqual(r.written, RDL_A, 'the real exKey writes the same key');
});

test('criterion 1: from one routine to the next: routine B\'s Romanian Deadlift, with no history of its own, gets A\'s latest (top set 100), sourceProgram A', async (assert)=>{
  const r = await sandbox(store(), `__out = await getFallbackPriorEntry('Romanian Deadlift', 'ex:custom:routineb:d2:c-romanian-deadlift');`);
  assert.ok(r, 'a fallback');
  assert.strictEqual(r.date, '2026-11-27');
  assert.strictEqual(top(r), 100);
  assert.strictEqual(r.sourceProgram, A);
});

test('criterion 2: from a routine to a built-in program: Strength & Size\'s Romanian Deadlift slot (no history) gets A\'s entry', async (assert)=>{
  const r = await sandbox(store(), `
    const loc = (await getExerciseLocationIndex())['Romanian Deadlift'].find(l => l.program === 'strength' && !l.variant);
    const key = exKeyForLocation(loc);
    __out = {key, fb: await getFallbackPriorEntry('Romanian Deadlift', key)};`);
  assert.match(r.key, /^ex:strength:d\d:\d+$/, 'anchor: a real authored Strength slot');
  assert.strictEqual(top(r.fb), 100);
  assert.strictEqual(r.fb.sourceProgram, A);
});

test('criterion 3: the cache: after saveCustomExercises adds Hip Thrust to A, the next lookup finds its history', async (assert)=>{
  const r = await sandbox(store({'ex:custom:routinea:d2:c-hip-thrust': JSON.stringify([{date: '2026-11-28', sets: [{weight: 140, reps: 10}], n: 'Hip Thrust'}])}), `
    const before = await getFallbackPriorEntry('Hip Thrust', 'ex:custom:routineb:d1:c-hip-thrust');
    await saveCustomExercises(${JSON.stringify(A)}, 'd2', [{name: 'Hip Thrust', sets: '3x10'}]);
    const after = await getFallbackPriorEntry('Hip Thrust', 'ex:custom:routineb:d1:c-hip-thrust');
    __out = {before, after};`);
  assert.strictEqual(r.before, null, 'not listed yet (the row was not in A)');
  assert.strictEqual(top(r.after), 140);
  assert.strictEqual(r.after.sourceProgram, A);
});

test('criterion 3: creating and deleting a routine clear the cache too', async (assert)=>{
  const r = await sandbox(store(), `
    const pre = await getExerciseLocationIndex();
    const made = await createCustomProgram('Routine C', 2);
    await saveCustomExercises(made.key, 'd1', [{name: 'Face Pull', sets: '3x15'}]);
    exerciseLocationIndex = pre; // put the stale index back, so only the next create can clear it
    const c = await createCustomProgram('Routine D', 1);
    const afterCreate = ((await getExerciseLocationIndex())['Face Pull'] || []).some(l => l.program === made.key);
    const preDelete = await getExerciseLocationIndex();
    await deleteCustomProgram(${JSON.stringify(A)});
    const afterDelete = ((await getExerciseLocationIndex())['Romanian Deadlift'] || []).some(l => l.program === ${JSON.stringify(A)});
    __out = {ok: made.ok && c.ok, afterCreate, cleared: (await getExerciseLocationIndex()) !== preDelete, afterDelete};`);
  assert.ok(r.ok, 'anchor: both routines made');
  assert.strictEqual(r.afterCreate, true, 'create rebuilt the index (Face Pull in C listed)');
  assert.strictEqual(r.cleared, true);
  assert.strictEqual(r.afterDelete, false, 'a deleted routine\'s rows leave the index');
});

test('criterion 4: an entry stamped with another name at A\'s key is never returned (BL-51)', async (assert)=>{
  const r = await sandbox(store({[RDL_A]: JSON.stringify([
    {date: '2026-11-27', sets: [{weight: 100, reps: 8}], n: 'Romanian Deadlift'},
    {date: '2026-12-01', sets: [{weight: 60, reps: 12}], n: 'Good Morning'},
  ])}), `__out = await getFallbackPriorEntry('Romanian Deadlift', 'ex:custom:routineb:d2:c-romanian-deadlift');`);
  assert.strictEqual(r.date, '2026-11-27');
  assert.strictEqual(top(r), 100);
});

test('a lift in no routine and no program is still null; a built-in-only lift is unchanged', async (assert)=>{
  const r = await sandbox(store(), `
    __out = {none: await getFallbackPriorEntry('Zercher Carry Made Up', 'x'), squat: (await getExerciseLocationIndex())['Squat'].every(l => !l.program.startsWith('custom:'))};`);
  assert.strictEqual(r.none, null);
  assert.strictEqual(r.squat, true);
});

// BL-97: imported Strong/Hevy weights seed Day 1.
const BENCH_IMPORT = JSON.stringify([
  {date: '2026-10-01', sets: [{weight: 165, reps: 8}], n: 'Bench Press', src: 'Strong'},
  {date: '2026-10-08', sets: [{weight: 170, reps: 8}, {weight: 176.37, reps: 8}], n: 'Bench Press', src: 'Strong'},
]);
test('BL-97 criterion 1: with only imported:bench-press (newest top set 80 kg) and no ex: entry, a Bench Press row\'s fallback is it, sourceProgram imported, labelled "Imported (Strong)"', async (assert)=>{
  const r = await sandbox({'imported:bench-press': BENCH_IMPORT}, `
    const fb = await getFallbackPriorEntry('Bench Press', 'ex:strength:d1:0');
    __out = {fb, label: fb && programLabelFor(fb.sourceProgram, fb.src), hevy: programLabelFor('imported', 'Hevy'), plain: programLabelFor('strength')};`);
  assert.ok(r.fb, 'a fallback');
  assert.strictEqual(r.fb.date, '2026-10-08');
  assert.strictEqual(top(r.fb), 176.37, '80 kg, stored in lb');
  assert.strictEqual(r.fb.sourceProgram, 'imported');
  assert.strictEqual(r.label, 'Imported (Strong)');
  assert.strictEqual(r.hevy, 'Imported (Hevy)');
  assert.strictEqual(r.plain, 'Strength & Size', 'a program\'s label is unchanged');
});

test('BL-97 criterion 1: an alias\'s archive counts (BL-54): a Squat row finds imported Back Squat; another lift\'s entry at the key never does', async (assert)=>{
  const r = await sandbox({
    'imported:back-squat': JSON.stringify([{date: '2026-10-05', sets: [{weight: 225, reps: 5}], n: 'Back Squat', src: 'Hevy'}]),
    'imported:bench-press': JSON.stringify([{date: '2026-10-09', sets: [{weight: 99, reps: 5}], n: 'Bench Pressx', src: 'Hevy'}]),
  }, `__out = {squat: await getFallbackPriorEntry('Squat', 'ex:strength:d2:0'), bench: await getFallbackPriorEntry('Bench Press', 'ex:strength:d1:0')};`);
  assert.strictEqual(top(r.squat), 225);
  assert.strictEqual(r.squat.src, 'Hevy');
  assert.strictEqual(r.bench, null, 'an entry under another name at the key is not the lift');
});

test('BL-97 criterion 2: with any Platestep entry for Bench Press (even older), the fallback is that entry, not the import', async (assert)=>{
  const r = await sandbox(store({'imported:bench-press': BENCH_IMPORT,
    'ex:custom:routinea:d1:c-bench-press': JSON.stringify([{date: '2026-09-01', sets: [{weight: 135, reps: 10}], n: 'Bench Press'}])}),
  `__out = await getFallbackPriorEntry('Bench Press', 'ex:strength:d1:0');`);
  assert.strictEqual(r.date, '2026-09-01');
  assert.strictEqual(top(r), 135);
  assert.strictEqual(r.sourceProgram, A);
});

test('BL-97 criterion 3: the progression signal\'s input (buildPastSessions of the own slot, as renderWorkout passes ownLogs[i]) holds no imported entry', async (assert)=>{
  const r = await sandbox({'imported:bench-press': BENCH_IMPORT}, `
    const own = await window.storage.get('ex:strength:d1:0');
    const fb = await getFallbackPriorEntry('Bench Press', 'ex:strength:d1:0');
    __out = {own, fb: !!fb, past: buildPastSessions(own ? JSON.parse(own.value) : [])};`);
  assert.strictEqual(r.fb, true, 'anchor: the import is the fallback');
  assert.strictEqual(r.own, null, 'nothing was written to the slot');
  assert.deepStrictEqual(r.past, []);
  assert.strictEqual((src.match(/const pastSessions = buildPastSessions\(ownLogs\[i\]\);/g) || []).length, 1, 'renderWorkout\'s signal reads the own slot only');
});

run();
