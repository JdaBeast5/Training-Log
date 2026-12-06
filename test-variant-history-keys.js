'use strict';
// v3.709 (BL-52, owner 2026-11-30): variant- and style-scoped history keys,
// with a migration.
//   - A built-in row (a numeric slot) on a day-count variant keys as
//     ex:<program>[:<style>]:v<N>:<dayId>:<idx>; rows keyed by name (custom,
//     focus, bonus) keep one key whatever the day count (owner: built-in rows
//     only). Yoga styles other than Flow get their own style segment; Flow
//     keeps the keys the styles shared (owner).
//   - Schema v11 moves each name-stamped entry to the key whose slot holds
//     that name: never when its own (authored, or Flow) slot holds it; to the
//     one other layout that holds it; or, when several do, to the one you're
//     on now if it's among them. Otherwise it stays. Unstamped entries never move.
//     A stored swap moves the same way. Every changed key is copied into
//     migration-backup-v11 first (owner: automatic copy); with no backup,
//     nothing moves and the stamp stays at 10.
//
// Real: runMigrations, finishVariantKeysMove, migrateVariantKeysV11 and its
// helpers, over a fixture store and the real program tables (programs, the
// day-count variants, the style tables, EXERCISE_SUBS); exKey,
// subSelectionKey, exKeyForLocation, getExerciseLocationIndex and parseExKey.
//
// Sabotage: let an unstamped entry ride with its stamped neighbour's target
// and criterion 2 fails; drop the own-layout check in targetFor and the
// "authored entries stay" case fails.
const vm = require('vm');
const { locationIndexChunks, exKeyChunks, readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-variant-history-keys.js');

const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS',
  'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'MEDICAL_STYLES', 'YOGA_STYLES', 'EXERCISE_SUBS', 'EXERCISE_CANONICAL',
  'SCHEMA_VERSION', 'MIGRATION_BACKUP_V11_KEY'].map(c => extractConst(src, c));
const ORIGINAL = extractConst(src, 'DAYS_PER_WEEK_ORIGINAL');
const FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'getStyleContainerAccessor',
  'variantLayoutsFor', 'variantSlotHolds', 'variantTargetKey', 'migrateVariantKeysV11', 'finishVariantKeysMove', 'runMigrations', 'heldSchemaStamp' /* 2026-11-30 (v3.710, BL-37) */,
  'dayCountVariantFor', 'exStyleOf', 'exKeyBase', 'exKey', 'subSelectionKey', 'exKeyForLocation', 'getExerciseLocationIndex', 'parseExKey']
  .map(f => extractFunction(src, f)).concat(locationIndexChunks(src)); /* 2026-12-06 (v3.729, BL-96): the index is async and reads custom rows */

async function sandbox(store, body, opts = {}){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { if(${opts.failBackup ? "k === 'migration-backup-v11'" : 'false'}) throw new Error('quota'); __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false; // 2026-11-30 (v3.710, BL-37): v12 follows
    var daysPerWeekPref = null, activeYogaStyle = 'flow', activeMartialArt = 'boxing', activeCyclingStyle = 'road',
        activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes', exerciseLocationIndex = null;
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${TABLES.join('\n')}
    ${ORIGINAL}
    ${FNS.join('\n')}
    ${body} })()`, ctx);
  return ctx.__out == null ? ctx.__out : JSON.parse(JSON.stringify(ctx.__out));
}
const migrate = store => sandbox(store, `await runMigrations(); await finishVariantKeysMove(); __out = {pending: variantKeysMovePending};`);
const log = (...entries) => JSON.stringify(entries);
const E = (date, n, w) => n ? {date, n, sets: [{weight: w || 100, reps: 8, rpe: null}]} : {date, sets: [{weight: w || 100, reps: 8, rpe: null}]};

// strength d1 slot 3: authored Lat Pulldown; 1 day Romanian Deadlift; 2 days DB Curl; 3 days Standing Calf Raise.
test('anchor: the fixture slot holds a different exercise in the authored days and in the 1- and 2-day variants', async (assert)=>{
  const r = await sandbox({}, `__out = [DAYS_PER_WEEK_ORIGINAL.strength.days.d1.exercises[3].name,
    PROGRAM_DAY_COUNT_VARIANTS.strength[1].days.d1.exercises[3].name, PROGRAM_DAY_COUNT_VARIANTS.strength[2].days.d1.exercises[3].name];`);
  assert.deepStrictEqual(r, ['Lat Pulldown', 'Romanian Deadlift', 'DB Curl']);
});

test('criterion 1: stamped entries for two day counts move to two keys, each its slot\'s; authored entries stay; the stamp reaches 11', async (assert)=>{
  const store = {'meta:schemaVersion': '10', 'ex:strength:d1:3': log(E('2026-11-10', 'Romanian Deadlift', 185), E('2026-11-11', 'Lat Pulldown', 120),
    E('2026-11-12', 'DB Curl', 30), E('2026-11-17', 'Romanian Deadlift', 195))};
  const r = await migrate(store);
  assert.strictEqual(r.pending, false);
  assert.deepStrictEqual(JSON.parse(store['ex:strength:v1:d1:3']).map(e => [e.date, e.n]), [['2026-11-10', 'Romanian Deadlift'], ['2026-11-17', 'Romanian Deadlift']]);
  assert.deepStrictEqual(JSON.parse(store['ex:strength:v2:d1:3']).map(e => [e.date, e.n]), [['2026-11-12', 'DB Curl']]);
  assert.deepStrictEqual(JSON.parse(store['ex:strength:d1:3']).map(e => [e.date, e.n]), [['2026-11-11', 'Lat Pulldown']], 'the authored slot\'s own entry stays');
  assert.strictEqual(store['meta:schemaVersion'], '11');
});

test('an entry its own (authored) slot holds stays, even on a day count whose slot holds the same exercise', async (assert)=>{
  // strength 5 days: d1 slot 3 is Lat Pulldown too.
  const s = {'meta:schemaVersion': '10', 'ex:strength:d1:3': log(E('2026-11-11', 'Lat Pulldown'))};
  await sandbox(s, `daysPerWeekPref = 5; await runMigrations(); await finishVariantKeysMove();`);
  assert.strictEqual(s['ex:strength:v5:d1:3'], undefined);
  assert.strictEqual(s['ex:strength:d1:3'], log(E('2026-11-11', 'Lat Pulldown')));
});

test('criterion 2: unstamped entries never move, and a key with only those is byte-identical', async (assert)=>{
  const legacy = log(E('2026-10-01'), E('2026-10-04'));
  const mixed = [E('2026-10-02'), E('2026-11-10', 'Romanian Deadlift'), E('2026-11-13')]; // one unstamped before and one after a stamped entry
  const store = {'meta:schemaVersion': '10', 'ex:strength:d1:4': legacy, 'ex:strength:d1:3': JSON.stringify(mixed)};
  await migrate(store);
  assert.strictEqual(store['ex:strength:d1:4'], legacy, 'byte-identical');
  assert.strictEqual(store['ex:strength:d1:3'], log(E('2026-10-02'), E('2026-11-13')), 'the unstamped entries stay, byte for byte');
  assert.deepStrictEqual(JSON.parse(store['ex:strength:v1:d1:3']).map(e => e.date), ['2026-11-10']);
});

test('criterion 3: parseExKey labels a v6 combat key with the 6-day variant\'s exercise, and a v1 strength key with its own', async (assert)=>{
  const r = await sandbox({}, `__out = [parseExKey('ex:combat:boxing:v6:d1:1'), PROGRAM_DAY_COUNT_VARIANTS.combat.boxing[6].days.d1,
    parseExKey('ex:strength:v1:d1:3'), parseExKey('ex:strength:v1:d1:3:sub:x'), parseExKey('ex:yoga:hot:d1:0'), YOGA_STYLES.hot.days.d1.exercises[0].name];`);
  assert.strictEqual(r[0].exDef.name, r[1].exercises[1].name);
  assert.match(r[0].dayLabel, new RegExp(r[1].label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.strictEqual(r[2].exDef.name, 'Romanian Deadlift');
  assert.strictEqual(r[3].exDef.name, 'Romanian Deadlift', 'a :sub: tail still parses');
  assert.strictEqual(r[4].exDef.name, r[5]);
  assert.match(r[4].programLabel, /\(/, 'a yoga style key names its style');
});

test('writes: a built-in row on a variant keys with v<N>; a custom row keeps its one key; yoga outside Flow gets its style; Flow and the authored days are unchanged', async (assert)=>{
  const r = await sandbox({}, `
    const k = () => [exKey('strength', 'd1', 3), exKey('strength', 'd1', 'c-dips'), exKey('strength', 'd1', 3, 'Romanian Deadlift'), subSelectionKey('strength', 'd1', 3)];
    const plain = k();
    daysPerWeekPref = 1; const v1 = k();
    daysPerWeekPref = 4; const v4 = k(); // strength has no 4-day variant: the authored days
    daysPerWeekPref = null;
    const combat = exKey('combat', 'd1', 1); daysPerWeekPref = 6; const combat6 = exKey('combat', 'd1', 1); daysPerWeekPref = null;
    activeYogaStyle = 'hot'; const hot = exKey('yoga', 'd1', 0); activeYogaStyle = 'flow'; const flow = exKey('yoga', 'd1', 0);
    __out = {plain, v1, v4, combat, combat6, hot, flow};`);
  assert.deepStrictEqual(r.plain, ['ex:strength:d1:3', 'ex:strength:d1:c-dips', 'ex:strength:d1:3:sub:romanian-deadlift', 'exercise-sub:strength:d1:3']);
  assert.deepStrictEqual(r.v1, ['ex:strength:v1:d1:3', 'ex:strength:d1:c-dips', 'ex:strength:v1:d1:3:sub:romanian-deadlift', 'exercise-sub:strength:v1:d1:3']);
  assert.deepStrictEqual(r.v4, r.plain);
  assert.strictEqual(r.combat, 'ex:combat:boxing:d1:1');
  assert.strictEqual(r.combat6, 'ex:combat:boxing:v6:d1:1');
  assert.strictEqual(r.hot, 'ex:yoga:hot:d1:0');
  assert.strictEqual(r.flow, 'ex:yoga:d1:0');
});

test('the cross-program fallback indexes each variant under the key exKey writes', async (assert)=>{
  const r = await sandbox({}, `
    const loc = (await getExerciseLocationIndex())['Romanian Deadlift'].find(l => l.program === 'strength' && l.variant === 1 && l.dayId === 'd1' && l.idx === 3);
    daysPerWeekPref = 1;
    __out = [loc && exKeyForLocation(loc), exKey('strength', 'd1', 3)];`);
  assert.ok(r[0], 'indexed');
  assert.strictEqual(r[0], r[1]);
});

test('yoga: Flow keeps the shared key; an entry from another style moves to that style\'s key when it is yours', async (assert)=>{
  // Within a style, its authored days and its day-count variants often share a
  // slot's exercise, so an entry matches several layouts. Then the layout you're
  // on now decides; otherwise the entry stays (nothing it can't attribute moves).
  const at = await sandbox({}, `
    let at = null;
    const layouts = variantLayoutsFor('yoga', null);
    for(const L of layouts.others.filter(l => l.style === 'couples' && !l.variant)) for(const [d, day] of Object.entries(L.days)) (day.exercises || []).forEach((ex, i) => {
      const f = ((layouts.own[d] || {}).exercises || [])[i];
      if(!at && f && f.name !== ex.name) at = {d, i, hot: ex.name, flow: f.name};
    });
    __out = at;`);
  assert.ok(at, 'anchor: a slot where Couples and Flow hold different exercises');
  const key = `ex:yoga:${at.d}:${at.i}`, hotKey = `ex:yoga:couples:${at.d}:${at.i}`;
  const fresh = () => ({'meta:schemaVersion': '10', [key]: log(E('2026-11-10', at.hot), E('2026-11-11', at.flow), E('2026-11-12'))});
  const onFlow = fresh();
  await sandbox(onFlow, `await runMigrations(); await finishVariantKeysMove();`);
  const ambiguous = await sandbox({}, `__out = variantLayoutsFor('yoga', null).others.filter(l => ((((l.days[${JSON.stringify(at.d)}] || {}).exercises || [])[${at.i}] || {}).name) === ${JSON.stringify(at.hot)}).length;`);
  if(ambiguous > 1) assert.strictEqual(onFlow[hotKey], undefined, 'several layouts hold it and none is yours: it stays');
  const onHot = fresh();
  await sandbox(onHot, `activeYogaStyle = 'couples'; await runMigrations(); await finishVariantKeysMove();`);
  assert.deepStrictEqual(JSON.parse(onHot[hotKey]).map(e => e.n), [at.hot]);
  assert.deepStrictEqual(JSON.parse(onHot[key]).map(e => e.n || null), [at.flow, null], 'Flow\'s and the unstamped stay');
});

test('the tie-break: an exercise several day counts share at a slot moves to the one you are on, and stays when you are on none of them', async (assert)=>{
  const at = await sandbox({}, `
    let at = null;
    const {own, others} = variantLayoutsFor('strength', null);
    for(const [d, day] of Object.entries(others[0].days)) for(let i = 0; i < 12 && !at; i++){
      const names = others.map(l => ((((l.days[d] || {}).exercises || [])[i]) || {}).name);
      const a = (((own[d] || {}).exercises || [])[i] || {}).name;
      for(const n of names) if(!at && n && n !== a && names.filter(x => x === n).length >= 2) at = {d, i, name: n, vs: others.filter((l, j) => names[j] === n).map(l => l.variant)};
    }
    __out = at;`);
  assert.ok(at && at.vs.length >= 2, 'anchor: a slot where two or more day counts share an exercise the authored day lacks');
  const key = `ex:strength:${at.d}:${at.i}`;
  const fresh = () => ({'meta:schemaVersion': '10', [key]: log(E('2026-11-10', at.name))});
  const none = fresh();
  await sandbox(none, `await runMigrations(); await finishVariantKeysMove();`);
  assert.deepStrictEqual(Object.keys(none).filter(k => k.startsWith('ex:')), [key], 'on the authored days: it stays');
  const mine = fresh();
  await sandbox(mine, `daysPerWeekPref = ${at.vs[1]}; await runMigrations(); await finishVariantKeysMove();`);
  assert.deepStrictEqual(JSON.parse(mine[`ex:strength:v${at.vs[1]}:${at.d}:${at.i}`]).map(e => e.n), [at.name]);
  assert.strictEqual(mine[key], undefined);
});

test('a stored swap moves with its slot when one variant lists it; a date already at the destination stays put', async (assert)=>{
  const store = await sandbox({}, `__out = EXERCISE_SUBS['Romanian Deadlift'] || [];`);
  const sub = store[0];
  assert.ok(sub, 'anchor: Romanian Deadlift has a listed substitute');
  const s = {'meta:schemaVersion': '10', 'exercise-sub:strength:d1:3': sub,
    'ex:strength:d1:3': log(E('2026-11-10', 'Romanian Deadlift'), E('2026-11-12', 'Romanian Deadlift')),
    'ex:strength:v1:d1:3': log(E('2026-11-12', 'Romanian Deadlift', 200))};
  await migrate(s);
  assert.strictEqual(s['exercise-sub:strength:v1:d1:3'], sub);
  assert.strictEqual(s['exercise-sub:strength:d1:3'], undefined);
  assert.deepStrictEqual(JSON.parse(s['ex:strength:v1:d1:3']).map(e => [e.date, e.sets[0].weight]), [['2026-11-10', 100], ['2026-11-12', 200]]);
  assert.deepStrictEqual(JSON.parse(s['ex:strength:d1:3']).map(e => e.date), ['2026-11-12'], 'the clashing date stays on its source');
});

test('the backup: every changed key, as it was, before anything moves; no backup, nothing moves and the stamp stays at 10', async (assert)=>{
  const src0 = log(E('2026-11-10', 'Romanian Deadlift'), E('2026-11-11', 'Lat Pulldown'));
  const s = {'meta:schemaVersion': '10', 'ex:strength:d1:3': src0};
  await migrate(s);
  const backup = JSON.parse(s['migration-backup-v11']);
  assert.strictEqual(backup['ex:strength:d1:3'], src0);
  assert.strictEqual(backup['ex:strength:v1:d1:3'], null, 'the destination did not exist');
  const f = {'meta:schemaVersion': '10', 'ex:strength:d1:3': src0};
  const r = await sandbox(f, `await runMigrations(); await finishVariantKeysMove(); __out = {pending: variantKeysMovePending};`, {failBackup: true});
  assert.strictEqual(r.pending, true);
  assert.strictEqual(f['ex:strength:d1:3'], src0, 'nothing moved');
  assert.strictEqual(f['ex:strength:v1:d1:3'], undefined);
  assert.strictEqual(f['meta:schemaVersion'], '10', 'retried next launch');
});

test('a second run changes nothing; the v11 move waits while the v9 move is pending', async (assert)=>{
  const s = {'meta:schemaVersion': '10', 'ex:strength:d1:3': log(E('2026-11-10', 'Romanian Deadlift'), E('2026-10-01'))};
  await migrate(s);
  const after = JSON.stringify(s);
  s['meta:schemaVersion'] = '10';
  await migrate(s);
  s['meta:schemaVersion'] = '11';
  assert.strictEqual(JSON.stringify(s), after);
  const w = {'meta:schemaVersion': '8', 'ex:strength:d1:3': log(E('2026-11-10', 'Romanian Deadlift'))};
  const r = await sandbox(w, `await runMigrations(); trailingSlotsMovePending = true; await finishVariantKeysMove(); __out = {pending: variantKeysMovePending};`);
  assert.strictEqual(r.pending, true);
  assert.strictEqual(w['ex:strength:v1:d1:3'], undefined, 'not before the v9 move');
});

test('init runs the v11 move once, right after the v9 move', (assert)=>{
  const init = src.slice(src.indexOf('(async function init(){'));
  const nine = init.search(/await finishTrailingSlotsMove\(\);/), eleven = init.search(/await finishVariantKeysMove\(\);/);
  assert.ok(nine > 0 && eleven > nine);
  assert.strictEqual((src.replace(/\/\/.*$/gm, '').match(/await finishVariantKeysMove\(\)/g) || []).length, 1);
});

run();
