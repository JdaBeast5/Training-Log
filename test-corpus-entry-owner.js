'use strict';
// v3.716 (BL-107): Progress, records and the volume chart count each entry
// under its own exercise. readExCorpus gave one row per stored key, named by
// the key's CURRENT exercise, so after a layout change (BL-37, BL-38) an entry
// left on a changed slot was charted, counted and record-checked as the new
// exercise: Pause Squat 275 on Powerlifting 3-day d1 slot 1 read as a Bench
// Press record. Now readExCorpus splits each key's log by owner
// (entryOwnerName after markLegacyOwners): another exercise's entries get a
// row of their own (foreign: no prescription, no place); the slot's own and
// unknown ones stay in the key's row. groupCorpusByExercise treats a foreign
// row as it treats imported history (BL-29).
//
// Real: readExCorpus, groupCorpusByExercise, reconstructAllPRs (through
// readExCorpusWithImported, no archive), computeWeeklyMuscleSets, parseExKey,
// the owner helpers, over the real program tables and EXERCISE_MUSCLES and a
// stubbed window.storage.
//
// Sabotage: drop the split in readExCorpus and criteria 1 and 2 fail.
const vm = require('vm');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-corpus-entry-owner.js');

const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'MEDICAL_STYLES',
  'YOGA_STYLES', 'EXERCISE_CANONICAL', 'EXERCISE_MUSCLES', 'exerciseInfo'].map(c => extractConst(src, c));
const FNS = ['normalizeExEntry', 'parseExKey', 'canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'entryOwnerName',
  'markLegacyOwners', 'legacySlotOwners', 'readExCorpus', 'readExCorpusWithImported', 'groupCorpusByExercise', 'isMissedSet',
  'topSetOf', 'estimated1RM', 'reconstructAllPRs', 'setCountOf', 'computeWeeklyMuscleSets'].map(f => extractFunction(src, f));

async function sandbox(store, body){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var weightUnit = 'lb', exCorpusCache = null, exCorpusCacheGen = -1, exCorpusInflight = null, exCorpusGen = 0;
    let _exNameIndex = null;
    async function readImportedCorpus(){ return []; }
    ${TABLES.join('\n')}
    ${FNS.join('\n')}
    ${body} })()`, ctx);
  return JSON.parse(JSON.stringify(ctx.__out));
}
const S = sets => sets.map(([weight, reps]) => ({weight, reps}));
const PL = 'ex:powerlifting:v3:d1:1', BB = 'ex:bodybuilding:d6:0';
const plStore = () => ({[PL]: JSON.stringify([
  {date: '2026-10-01', n: 'Pause Squat', sets: S([[275, 3], [275, 3]])},
  {date: '2026-11-20', n: 'Bench Press', sets: S([[185, 5], [185, 5]])},
])});
const groupsOf = `const groups = groupCorpusByExercise(await readExCorpus());
  const by = n => groups.find(g => g.name === n);
  const tops = g => g ? g.log.map(e => Math.max(...e.sets.map(s => s.weight))) : null;`;

test('criterion 1: a Pause Squat entry on PL 3-day d1 slot 1 is Pause Squat\'s, not Bench Press\'s; no Bench Press record of 275', async (assert)=>{
  const r = await sandbox(plStore(), `${groupsOf}
    const prs = await reconstructAllPRs();
    __out = {slot: parseExKey('${PL}').exDef.name, bench: tops(by('Bench Press')), pause: tops(by('Pause Squat')),
      benchPRs: prs.filter(p => p.exercise === 'Bench Press' || p.name === 'Bench Press').map(p => p.weight),
      prNames: [...new Set(prs.map(p => p.exercise || p.name))]};`);
  assert.strictEqual(r.slot, 'Bench Press', 'anchor: the slot is Bench Press today');
  assert.deepStrictEqual(r.bench, [185]);
  assert.deepStrictEqual(r.pause, [275]);
  assert.ok(!r.benchPRs.includes(275), JSON.stringify(r.benchPRs));
  assert.ok(r.prNames.includes('Pause Squat'), JSON.stringify(r.prNames));
});

test('criterion 2: an unstamped entry on bodybuilding d6:0 (old Cable Row, BL-38) is in the (Seated) Cable Row group, not Incline DB Press', async (assert)=>{
  const r = await sandbox({[BB]: JSON.stringify([{date: '2026-09-01', sets: S([[120, 12]])}])}, `${groupsOf}
    __out = {slot: parseExKey('${BB}').exDef.name, cableName: canonicalExName('Cable Row'), cable: tops(by(canonicalExName('Cable Row'))), incline: tops(by('Incline DB Press'))};`);
  assert.strictEqual(r.slot, 'Incline DB Press', 'anchor');
  assert.strictEqual(r.cableName, 'Seated Cable Row', 'Progress names Cable Row by its canonical name (BL-54)');
  assert.deepStrictEqual(r.cable, [120]);
  assert.strictEqual(r.incline, null);
});

test('criterion 3: with no other owner, the key\'s row is exactly as before (an unstamped entry on an unlisted key, and a self-stamped one)', async (assert)=>{
  const log = [{date: '2026-11-01', sets: S([[225, 5]])}, {date: '2026-11-08', n: 'bench press', sets: S([[230, 5]])}];
  const r = await sandbox({'ex:strength:d1:0': JSON.stringify(log)}, `const c = await readExCorpus();
    __out = {rows: c.length, name: c[0].exDef.name, foreign: !!c[0].foreign, log: c[0].log, keys: c[0].log.map(e => Object.keys(e))};`);
  assert.strictEqual(r.rows, 1);
  assert.strictEqual(r.foreign, false);
  assert.strictEqual(r.name, 'Bench Press', 'anchor: strength d1:0 is Bench Press');
  assert.deepStrictEqual(r.log, log.map(e => JSON.parse(JSON.stringify(e))));
});

test('criterion 4: a foreign row never sets the prescription: Bench Press keeps its slot\'s sets when the newest Bench Press entry is foreign', async (assert)=>{
  const store = plStore();
  // Bench Press stamped on another slot, newer than anything on its own slot.
  store['ex:powerlifting:v3:d1:2'] = JSON.stringify([{date: '2026-11-28', n: 'Bench Press', sets: S([[190, 5]])}]);
  const r = await sandbox(store, `${groupsOf}
    const slot = parseExKey('${PL}');
    __out = {sets: by('Bench Press').exDef.sets, slotSets: slot.exDef.sets, label: by('Bench Press').dayLabel, slotLabel: slot.dayLabel,
      bench: tops(by('Bench Press')), other: parseExKey('ex:powerlifting:v3:d1:2').exDef.name};`);
  assert.notStrictEqual(r.other, 'Bench Press', 'anchor: the other slot is another exercise (' + r.other + ')');
  assert.deepStrictEqual(r.bench, [185, 190], 'the foreign entry still counts');
  assert.ok(r.slotSets, 'anchor: the slot has a prescription');
  assert.strictEqual(r.sets, r.slotSets);
  assert.strictEqual(r.label, r.slotLabel);
});

test('criterion 5: the muscle ledger counts the Pause Squat sets as Pause Squat (quads), not Bench Press (chest)', async (assert)=>{
  const store = {[PL]: JSON.stringify([{date: '2026-11-03', n: 'Pause Squat', sets: S([[275, 3], [275, 3], [275, 3]])}])};
  const r = await sandbox(store, `__out = {sets: computeWeeklyMuscleSets(await readExCorpus(), '2026-11-02'),
    pause: EXERCISE_MUSCLES['Pause Squat'], bench: EXERCISE_MUSCLES['Bench Press']};`);
  assert.ok(r.pause.p.includes('quads') && r.bench.p.includes('chest'), 'anchor: the ledger maps');
  assert.strictEqual(r.sets.quads, 3);
  assert.strictEqual(r.sets.chest, undefined);
});

run();
