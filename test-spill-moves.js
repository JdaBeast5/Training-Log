'use strict';
// v3.865 (ENG-2, engineering review 2026-12-22; owner's Go in the builder session):
// a schema move wrote its backup and destination, then deleted the source. On a
// full device a write spills to memory and returns {degraded:true} without
// throwing, and get() reads the spilled copy, so the backup check passed and the
// source was deleted: after a reload the destination (and maybe the backup) were
// gone. Real moves over the REAL storage layer (buildNamespacedStorage, spills and
// all) on a localStorage that refuses chosen keys; a reload is a new storage over
// the same disk.
const vm = require('vm');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-spill-moves.js');
const src = readIndexSource();

const MIG_TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'EXERCISE_CANONICAL', 'MEDICAL_STYLES',
  'ACCUMULATION_ACCESSORY_POOL', 'BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'SCHEMA_VERSION', 'MIGRATION_BACKUP_V15_KEY', 'HYPERTENSION_OLD_LAYOUT_V15',
  'MIGRATION_BACKUP_V16_KEY', 'BODYWEIGHT_OLD_LAYOUTS_V16', 'MIGRATION_BACKUP_V17_KEY', 'BODYWEIGHT_OLD_LAYOUTS_V17', 'RAW_PREFIX'].map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'relocateStampedEntries', 'finishWallSquatMove',
  'finishBodyweightRebuildMove', 'finishBodyweight7Move', 'runMigrations'].map(f => extractFunction(src, f));
const STORAGE = [extractConst(src, 'storageHealth'), ...['isQuotaError', 'noteStorageDegraded', 'clearStorageSpill', 'bumpExCorpusGen', 'bumpWorkoutGen', 'bumpFoodLogGen', 'bumpWaterGen', 'buildNamespacedStorage'].map(f => extractFunction(src, f))];
const SV = Number(src.match(/const SCHEMA_VERSION = (\d+)/)[1]);

// One launch: a fresh storage layer over `disk` (a plain object of raw localStorage
// entries). Writes to a key in `refuse` throw a quota error, as a full device does.
async function launch(disk, refuse = []){
  const NS = 'trainingLog_usr1:';
  const localStorage = {
    getItem: k => (k in disk ? disk[k] : null),
    setItem: (k, v) => { if(refuse.includes(k.slice(NS.length)) || k.endsWith('__probe__') && false){ const e = new Error('The quota has been exceeded.'); e.name = 'QuotaExceededError'; throw e; } disk[k] = String(v); },
    removeItem: k => { delete disk[k]; },
    key: i => Object.keys(disk)[i], get length(){ return Object.keys(disk).length; },
  };
  const ctx = vm.createContext({ localStorage, console, __out: null });
  await vm.runInContext(`(async ()=>{
    var exCorpusGen = 0, workoutGen = 0, foodLogGen = 0, waterGen = 0;
    function renderStorageBanner(){}
    ${STORAGE.join('\n')}
    ${MIG_TABLES.join('\n')}
    var window = {}; window.storage = buildNamespacedStorage('1');
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false, upperDetailMovePending = false,
      accessoryAppendsMovePending = false, wallSquatMovePending = false, bodyweightRebuildMovePending = false, bodyweight7MovePending = false, legacyMoveHeldAt = 0;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes';
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    const DAYS_PER_WEEK_ORIGINAL = {bodyweight: {days: programs.bodyweight.days}};
    ${MIG_FNS.join('\n')}
    await runMigrations();
    // As init: the moves that only run once the earlier ones are done (v9 to v13 aren't pending here).
    await finishWallSquatMove(); await finishBodyweightRebuildMove(); await finishBodyweight7Move();
    __out = {pending17: bodyweight7MovePending, spilled: [...storageHealth.spilled], held: legacyMoveHeldAt};
  })()`, ctx);
  return ctx.__out;
}
const NS = 'trainingLog_usr1:';
const E7 = (date, n) => n ? {date, n, sets: [{weight: null, reps: 12, rpe: null}]} : {date, sets: [{weight: null, reps: 12, rpe: null}]};
const J = (...e) => JSON.stringify(e);
const disk17 = () => ({
  [NS + 'meta:schemaVersion']: '16',
  [NS + 'ex:bodyweight:v7:d4:1']: J(E7('2026-11-03', 'Bulgarian Split Squat')),
  [NS + 'ex:bodyweight:v7:d6:0']: J(E7('2026-11-05', 'Hollow Body Hold')),
});
const names = v => v ? JSON.parse(v).map(e => e.n) : null;

test('anchor: with room, the v17 move (the shared v12-v17 relocation) moves the entries and stamps 17', async (assert)=>{
  const disk = disk17();
  const r = await launch(disk);
  assert.strictEqual(r.pending17, false);
  assert.deepStrictEqual(names(disk[NS + 'ex:bodyweight:v7:d5:0']), ['Bulgarian Split Squat']);
  assert.strictEqual(disk[NS + 'ex:bodyweight:v7:d4:1'], undefined, 'the source went');
  assert.strictEqual(disk[NS + 'meta:schemaVersion'], String(SV));
});

test('v17: a destination that only reaches memory stops the move; the source stays on disk; after a reload nothing is lost and the next launch finishes', async (assert)=>{
  const disk = disk17();
  const r = await launch(disk, ['ex:bodyweight:v7:d5:0']);
  assert.ok(r.spilled.includes('ex:bodyweight:v7:d5:0'), 'anchor: the destination really spilled (' + JSON.stringify(r.spilled) + ')');
  assert.strictEqual(r.pending17, true, 'still pending');
  assert.deepStrictEqual(names(disk[NS + 'ex:bodyweight:v7:d4:1']), ['Bulgarian Split Squat'], 'the source is still on disk');
  assert.strictEqual(disk[NS + 'meta:schemaVersion'], '16', 'the stamp is held');
  const again = await launch(disk); // a reload, with room again
  assert.strictEqual(again.pending17, false);
  assert.deepStrictEqual(names(disk[NS + 'ex:bodyweight:v7:d5:0']), ['Bulgarian Split Squat'], 'moved on the next launch');
  assert.strictEqual(disk[NS + 'meta:schemaVersion'], String(SV));
});

test('v17: a backup that only reaches memory moves nothing (get() reads the spilled copy, so it isn\'t trusted)', async (assert)=>{
  const disk = disk17(), before = JSON.stringify(disk17());
  const r = await launch(disk, ['migration-backup-v17']);
  assert.ok(r.spilled.includes('migration-backup-v17'), 'anchor: the backup really spilled');
  assert.strictEqual(r.pending17, true);
  assert.strictEqual(JSON.stringify(disk), before, 'nothing on disk changed');
});

test('v7 (a move with no pending flag): a destination that spills keeps the source and holds the stamp below 7; the next launch moves it', async (assert)=>{
  const disk = {[NS + 'meta:schemaVersion']: '6', [NS + 'custom-ex:combat:d1']: '[{"name":"Shadow Boxing","sets":"3×2min"}]'};
  const r = await launch(disk, ['custom-ex:combat:kickboxing:d1']);
  assert.strictEqual(r.held, 7, 'anchor: the v7 move was held');
  assert.strictEqual(disk[NS + 'custom-ex:combat:d1'], '[{"name":"Shadow Boxing","sets":"3×2min"}]', 'the source is still on disk');
  assert.ok(Number(disk[NS + 'meta:schemaVersion']) < 7, 'the stamp stays below 7: ' + disk[NS + 'meta:schemaVersion']);
  await launch(disk);
  assert.strictEqual(disk[NS + 'custom-ex:combat:kickboxing:d1'], '[{"name":"Shadow Boxing","sets":"3×2min"}]', 'moved on the next launch');
  assert.strictEqual(disk[NS + 'custom-ex:combat:d1'], undefined);
  assert.ok(Number(disk[NS + 'meta:schemaVersion']) >= 7, 'the stamp moves past 7 (held at 8 here by the v9 move, which this harness leaves out): ' + disk[NS + 'meta:schemaVersion']);
});

// v4 uses the same movedToDisk check, but its key move doesn't run in this harness even
// with room (it didn't before this change either), so v3 stands for the old moves here.
test('v3: a spilled destination keeps the source and holds the stamp below 3; the next launch moves it', async (assert)=>{
  const disk = {[NS + 'meta:schemaVersion']: '2', [NS + 'ex:combat:d1:0']: '[{"date":"2026-01-02","sets":[]}]'};
  const r = await launch(disk, ['ex:combat:kickboxing:d1:0']);
  assert.strictEqual(r.held, 3);
  assert.ok(disk[NS + 'ex:combat:d1:0'], 'the source is still on disk');
  assert.strictEqual(disk[NS + 'meta:schemaVersion'], '2', 'the stamp is held');
  await launch(disk);
  assert.ok(disk[NS + 'ex:combat:kickboxing:d1:0'] && !disk[NS + 'ex:combat:d1:0'], 'moved on the next launch');
});

test('review: a re-run never overwrites a destination already on disk (sets logged since the spill stay)', async (assert)=>{
  const disk = {[NS + 'meta:schemaVersion']: '2', [NS + 'ex:combat:d1:0']: '[{"date":"2026-01-02","sets":[]}]'};
  await launch(disk, ['ex:combat:kickboxing:d1:0']);
  const newer = '[{"date":"2026-01-02","sets":[]},{"date":"2026-01-09","sets":[{"weight":50,"reps":10}]}]';
  disk[NS + 'ex:combat:kickboxing:d1:0'] = newer; // logged after room was freed
  await launch(disk);
  assert.strictEqual(disk[NS + 'ex:combat:kickboxing:d1:0'], newer, 'the newer destination stays');
  assert.ok(disk[NS + 'ex:combat:d1:0'], 'and the old source isn\'t deleted either: nothing is lost');
});

run();
