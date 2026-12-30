'use strict';
// v3.976 (BL-222, from #639's review): Powerlifting 3-day's Deadlift (Day 3) and Squat
// (Day 5) are volume rows (BL-184). isVolumeRow read the "(about 75%)" note from ex.sets,
// and an override replaces ex.sets with what you typed ("3×4"), so an edited row lost the
// note and became a top-single row again: an RPE 8 single 48 h before the heavy day.
// The authored rows now carry volumeRow:true, which the override keeps.
// Real: the PROGRAM_DAY_COUNT_VARIANTS table, isVolumeRow, isTopSingleRow, applyExOverrides
// (with exOverrideSlotIn) and their parsers, in RPE mode.
//  1. Day 3's Deadlift edited to 3×4 (and Day 5's Squat to 4×3) is still a volume row:
//     no top single.
//  2. Every other row of every program's top-single and volume status is unchanged.
// Sabotage: read the note only (the old isVolumeRow), and criterion 1 fails.
const { makeRunner, readIndexSource, extractFunction, extractConst, runSandbox } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-volume-row-after-edit.js');
const OLD_FN = "function isVolumeRow(ex){ return !!(ex && VOLUME_ROW_NOTE.test(ex.sets || '')); }";
const NEW_FN = extractFunction(SRC, 'isVolumeRow');
const chunks = (fn = NEW_FN) => ["var loadSuggestionMode = 'rpe';",
  ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'TOP_SINGLE_LIFTS', 'VOLUME_ROW_NOTE'].map(n => extractConst(SRC, n)),
  ...['parseSetCount', 'parseTopRep', 'isTopSingleRow', 'applyExOverrides', 'exOverrideSlotIn', 'slotIdOf', 'slugifyExerciseName'].map(n => extractFunction(SRC, n)), fn];
const edited = fn => runSandbox(chunks(fn), `const D = PROGRAM_DAY_COUNT_VARIANTS.powerlifting[3].days;
  const at = (day, name) => D[day].exercises.findIndex(e => e.name === name);
  const d3 = applyExOverrides(D.d3.exercises, {[at('d3', 'Deadlift')]: {name: 'Deadlift', sets: '3×4'}});
  const d5 = applyExOverrides(D.d5.exercises, {[at('d5', 'Squat')]: {name: 'Squat', sets: '4×3'}});
  const pick = (list, name) => { const ex = list.find(e => e.name === name && e.__overridden); return {sets: ex.sets, volume: isVolumeRow(ex), single: isTopSingleRow(ex, 'powerlifting')}; };
  __capture.push({dl: pick(d3, 'Deadlift'), sq: pick(d5, 'Squat'), authored: [D.d3.exercises[at('d3', 'Deadlift')].volumeRow, D.d5.exercises[at('d5', 'Squat')].volumeRow]});`)[0];

test('1: the edited volume rows stay volume rows: no top single', assert => {
  const r = edited();
  assert.deepStrictEqual(r.authored, [true, true], 'anchor: the authored rows carry the flag');
  assert.deepStrictEqual(r.dl, {sets: '3×4', volume: true, single: false});
  assert.deepStrictEqual(r.sq, {sets: '4×3', volume: true, single: false});
});

test('2: every other row of every program is unchanged (volume and top-single status, as the note-only code gives)', assert => {
  const sweep = fn => runSandbox(chunks(fn), `const out = [];
    const visit = (where, days) => { for(const [d, day] of Object.entries(days || {})) for(const ex of day.exercises || []) out.push(where + ':' + d + ':' + ex.name + ':' + isVolumeRow(ex) + ':' + isTopSingleRow(ex, 'powerlifting')); };
    for(const [p, def] of Object.entries(programs)) visit(p, def.days);
    for(const [p, v] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS)) for(const [n, x] of Object.entries(v || {})){ if(x && x.days) visit(p + ':v' + n, x.days); else for(const [m, y] of Object.entries(x || {})) visit(p + ':' + n + ':v' + m, y && y.days); }
    __capture.push(out);`)[0];
  const now = sweep(), old = sweep(OLD_FN);
  assert.ok(now.length > 1000, 'anchor: rows: ' + now.length);
  assert.deepStrictEqual(now, old, 'unedited rows read exactly as before');
});

test('sabotage: the note-only isVolumeRow turns the edited Deadlift back into a top single', assert => {
  if(SRC.includes(OLD_FN)) throw new Error('anchor: the old function is gone');
  const r = edited(OLD_FN);
  assert.deepStrictEqual(r.dl, {sets: '3×4', volume: false, single: true});
});

run();
