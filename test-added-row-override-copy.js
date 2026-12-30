'use strict';
// v3.978 (BL-224; changes saved data, §4a): BL-214 (v3.967) keys an added row's override
// by f-<slug> and moves one saved at its position only on the row's next edit. A row
// removed before then can't be edited, so adding a row of your own later shifted its
// position and it came back. The v18 migration (copyAddedRowOverrides) COPIES each such
// position entry to the name slot, once; nothing is deleted or overwritten.
// Real: copyAddedRowOverrides, applyExOverrides, exOverrideSlotIn, slotIdOf and the real
// 6-day Bodybuilding layout, over a stubbed window.storage holding data saved by 3.966.
//  1. 3.966's store (the added Lateral Raise removed at its position): after the copy,
//     with a custom exercise added, it stays removed; before the copy it came back.
//  2. Nothing deleted: the position entry stays, so 3.966 (and today, with no custom row)
//     reads the day exactly as before.
//  3. Run twice: the second run copies nothing and writes nothing.
//  4. Not copied: an entry for one of your own rows of that name; one at a program row's
//     position; one whose name slot is already filled (a later edit wins).
//  Review fixes: edits are copied too; positions with focus rows and any count of your own
//  rows up to today's; a focus row of the name keeps its entry; an unreadable value is
//  skipped; a failed write holds the stamp; the editor's Reset and Undo clear the copy's
//  position entry so they still take effect.
//  5. runMigrations runs it once, at v18; SCHEMA_VERSION is 18.
// Sabotage: skip the copy, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandboxAsync, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-added-row-override-copy.js');

async function scenario(store, body, src = SRC){
  const [r] = await runSandboxAsync([
    ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_CANONICAL', 'exerciseInfo', 'BODY_GOAL_FOCUS', 'HOME_BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS'].map(c => extractConst(SRC, c)),
    ...['copyAddedRowOverrides', 'getBodyGoalFocusExercises', 'applyExOverrides', 'exOverrideSlotIn', 'slotIdOf', 'slugifyExerciseName', 'canonicalExerciseName', 'exerciseNameIndex', 'canonicalExName'].map(f => extractFunction(src, f)),
    `let _exNameIndex = null; var addedRowCopyFailed = false;
     programs.bodybuilding.days = PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].days;
     const __store = ${JSON.stringify(store)}; const __writes = [];
     var window = {storage: {
       list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
       get: async k => k in __store ? {value: __store[k]} : null,
       set: async (k, v) => { __writes.push(k); __store[k] = v; return {key: k, value: v}; },
       delete: async k => { __writes.push('delete ' + k); delete __store[k]; } }};
     const D1 = programs.bodybuilding.days.d1.exercises;
     // renderWorkout's order: program rows, focus (none), your own rows, then the added rows.
     const dayNow = custom => [...D1.filter(e => !e.keyByName), ...custom.map(c => ({...c, isCustom: true})), ...D1.filter(e => e.keyByName)].map((e, i) => ({...e, __srcIndex: i}));
     const shown = custom => applyExOverrides(dayNow(custom), JSON.parse(__store['ex-override:bodybuilding:d1'] || '{}')).map(e => e.name);`],
    body);
  return r;
}
const CUSTOM = [{name: 'Cable Crunch', sets: '3×12-15'}];
// 3.966's shape: the added Lateral Raise (6-day d1, after its 4 program rows) removed at position 4.
const STORE_3966 = {'ex-override:bodybuilding:d1': JSON.stringify({'4': {name: 'Lateral Raise', removed: true}, '0': {name: 'Bench Press', sets: '5×5'}})};

test('anchor: 6-day d1 has 4 program rows, then the added Lateral Raise', async assert => {
  const r = await scenario(STORE_3966, `__capture.push({builtins: D1.filter(e => !e.keyByName).length, added: D1.filter(e => e.keyByName).map(e => e.name)});`);
  assert.deepStrictEqual(r, {builtins: 4, added: ['Lateral Raise']});
});

test('1: after the copy, adding your own exercise keeps the removed Lateral Raise removed; before it, it came back', async assert => {
  const before = await scenario(STORE_3966, `__capture.push(shown(${JSON.stringify(CUSTOM)}));`);
  assert.ok(before.includes('Lateral Raise'), 'anchor, the bug: before the copy it comes back: ' + before.join(' | '));
  const after = await scenario(STORE_3966, `const n = await copyAddedRowOverrides(); __capture.push({n, shown: shown(${JSON.stringify(CUSTOM)})});`);
  assert.strictEqual(after.n, 1);
  assert.ok(!after.shown.includes('Lateral Raise'), 'stays removed: ' + after.shown.join(' | '));
});

test('2: nothing deleted: the position entry stays, and the day reads as before with no custom row', async assert => {
  const r = await scenario(STORE_3966, `const was = shown([]); await copyAddedRowOverrides();
    __capture.push({was, now: shown([]), ovs: JSON.parse(__store['ex-override:bodybuilding:d1']), deletes: __writes.filter(w => w.startsWith('delete'))});`);
  assert.deepStrictEqual(r.ovs, {'0': {name: 'Bench Press', sets: '5×5'}, '4': {name: 'Lateral Raise', removed: true}, 'f-lateral-raise': {name: 'Lateral Raise', removed: true}});
  assert.deepStrictEqual(r.now, r.was);
  assert.deepStrictEqual(r.deletes, []);
});

test('3: a second run copies nothing and writes nothing', async assert => {
  const r = await scenario(STORE_3966, `await copyAddedRowOverrides(); const w = __writes.length; const n = await copyAddedRowOverrides(); __capture.push({n, more: __writes.length - w});`);
  assert.deepStrictEqual(r, {n: 0, more: 0});
});

test('4: not copied: your own row of that name, a program row\'s position, a filled name slot', async assert => {
  const own = await scenario({...STORE_3966, 'custom-ex:bodybuilding:d1': JSON.stringify([{name: 'Lateral Raise', sets: '3×15'}])}, `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(own, 0, 'your own Lateral Raise: its edit, not the added row\'s');
  const low = await scenario({'ex-override:bodybuilding:d1': JSON.stringify({'2': {name: 'Lateral Raise', removed: true}})}, `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(low, 0, 'position 2 is a program row\'s');
  const filled = await scenario({'ex-override:bodybuilding:d1': JSON.stringify({'4': {name: 'Lateral Raise', removed: true}, 'f-lateral-raise': {name: 'Lateral Raise', sets: '4×12'}})},
    `const n = await copyAddedRowOverrides(); __capture.push({n, slot: JSON.parse(__store['ex-override:bodybuilding:d1'])['f-lateral-raise']});`);
  assert.deepStrictEqual(filled, {n: 0, slot: {name: 'Lateral Raise', sets: '4×12'}}, 'a later edit wins; nothing overwritten');
});

// v3.987 (BL-231): a read that fails for another reason than "not found" holds the stamp
// (as the device's storage throws 'not found' for a key never written).
const realGet = `const __get = window.storage.get; window.storage.get = async k => { if(__failKeys.has(k)) throw new Error('SecurityError'); if(!(k in __store)) throw new Error('not found'); return __get(k); };`;
test('BL-231 1: a custom-ex read that fails (not "not found") copies nothing for that day and holds the stamp; the next run copies as before', async assert => {
  const r = await scenario({...STORE_3966}, `const __failKeys = new Set(['custom-ex:bodybuilding:d1']); ${realGet}
    const n1 = await copyAddedRowOverrides(); const held = addedRowCopyFailed; const slot1 = JSON.parse(__store['ex-override:bodybuilding:d1'])['f-lateral-raise'];
    __failKeys.clear(); addedRowCopyFailed = false;
    const n2 = await copyAddedRowOverrides();
    __capture.push({n1, held, slot1: slot1 || null, n2, failed2: addedRowCopyFailed, slot2: JSON.parse(__store['ex-override:bodybuilding:d1'])['f-lateral-raise']});`);
  assert.deepStrictEqual(r, {n1: 0, held: true, slot1: null, n2: 1, failed2: false, slot2: {name: 'Lateral Raise', removed: true}});
});

test('BL-231 2: a day with no custom-ex key (it throws "not found") still copies, and the stamp moves', async assert => {
  const r = await scenario({...STORE_3966}, `const __failKeys = new Set(); ${realGet}
    const n = await copyAddedRowOverrides(); __capture.push({n, failed: addedRowCopyFailed});`);
  assert.deepStrictEqual(r, {n: 1, failed: false});
});

test('BL-231 3: the same for user-profile: a failed read copies nothing and holds the stamp; "not found" copies', async assert => {
  const r = await scenario({...STORE_3966}, `const __failKeys = new Set(['user-profile']); ${realGet}
    const n = await copyAddedRowOverrides(); __capture.push({n, failed: addedRowCopyFailed, slot: JSON.parse(__store['ex-override:bodybuilding:d1'])['f-lateral-raise'] || null});`);
  assert.deepStrictEqual(r, {n: 0, failed: true, slot: null});
  const ok = await scenario({...STORE_3966, 'user-profile': '{not json'}, `const __failKeys = new Set(); ${realGet}
    const n = await copyAddedRowOverrides(); __capture.push({n, failed: addedRowCopyFailed});`);
  assert.deepStrictEqual(ok, {n: 1, failed: false}, 'an unreadable profile reads as no goal, as before');
});

test('BL-231 sabotage: with failed() on every throw, criterion 2 fails (the stamp would hold for nearly everyone)', async assert => {
  const site = "const readFailed = e => !(e && e.message === 'not found');";
  // 2026-12-30 (v3.996): saveCustomExercises has its own readFailed (BL-236); the copy's is the first, and once within it.
  if(extractFunction(SRC, 'copyAddedRowOverrides').split(site).length !== 2 || SRC.indexOf(site) > SRC.indexOf('async function copyAddedRowOverrides(){') + extractFunction(SRC, 'copyAddedRowOverrides').length) throw new Error('anchor: readFailed, once in copyAddedRowOverrides, and the first in the file');
  const r = await scenario({...STORE_3966}, `const __failKeys = new Set(); ${realGet}
    const n = await copyAddedRowOverrides(); __capture.push({n, failed: addedRowCopyFailed});`, SRC.replace(site, 'const readFailed = e => true;'));
  assert.notDeepStrictEqual(r, {n: 1, failed: false});
});

// BL-234 (2026-12-30): the copy walks the flat day-count layouts only. The style programs'
// layouts (style → count) and style tables have no added (keyByName) rows, so none is
// missed. If this fails, a style program gained one: walk those layouts in the copy too.
test('BL-234 pin: no style program layout or style table has a keyByName row', async assert => {
  const r = await scenario({}, `
    ${extractConst(SRC, 'DAYS_PER_WEEK_STYLE_CONTAINERS')}
    ${['COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'YOGA_STYLES'].map(c => extractConst(SRC, c)).join('\n')}
    const hits = [], tables = {combat: COMBAT_STYLES, cycling: CYCLING_STYLES, watersports: WATERSPORTS_STYLES, yoga: YOGA_STYLES};
    const scan = (label, days) => { for(const [d, day] of Object.entries(days || {})) for(const e of (day && day.exercises) || []) if(e.keyByName) hits.push(label + ' ' + d + ' ' + e.name); };
    for(const prog of DAYS_PER_WEEK_STYLE_CONTAINERS){
      for(const [style, counts] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS[prog] || {})) for(const [n, lay] of Object.entries(counts || {})) scan(prog + '/' + style + '/' + n, lay && lay.days);
      for(const [style, t] of Object.entries(tables[prog] || {})) scan(prog + '/' + style, t && t.days);
    }
    const flat = Object.values(PROGRAM_DAY_COUNT_VARIANTS).some(v => Object.values(v).some(l => l && l.days && Object.values(l.days).some(d => (d.exercises || []).some(e => e.keyByName))));
    __capture.push({containers: DAYS_PER_WEEK_STYLE_CONTAINERS.length, hits, flat});`);
  assert.strictEqual(r.containers, 4, 'anchor: four style programs');
  assert.ok(r.flat, 'anchor: the flat layouts do have keyByName rows (the scan works)');
  assert.deepStrictEqual(r.hits, []);
});

test('review fixes: an edit is not copied; a removal away from the added row\'s position is not; a failed write is flagged for a retry', async assert => {
  // Review 3: an edit is copied too (a row of your own would strand it before the next edit).
  const edit = await scenario({'ex-override:bodybuilding:d1': JSON.stringify({'4': {name: 'Lateral Raise', sets: '4×12'}})},
    `await copyAddedRowOverrides(); __capture.push(shown(${JSON.stringify(CUSTOM)}).length && applyExOverrides(dayNow(${JSON.stringify(CUSTOM)}), JSON.parse(__store['ex-override:bodybuilding:d1'])).find(e => e.name === 'Lateral Raise').sets);`);
  assert.strictEqual(edit, '4×12', 'its 4×12 kept after a row of your own is added');
  const far = await scenario({'ex-override:bodybuilding:d1': JSON.stringify({'6': {name: 'Lateral Raise', removed: true}})}, `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(far, 0, 'position 6 is not where the added row sat');
  const withOwn = await scenario({'ex-override:bodybuilding:d1': JSON.stringify({'5': {name: 'Lateral Raise', removed: true}}), 'custom-ex:bodybuilding:d1': JSON.stringify([{name: 'Cable Crunch', sets: '3×12'}])},
    `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(withOwn, 1, 'after one own row (position 5), as 3.966 placed it');
  const fewerOwnThen = await scenario({'ex-override:bodybuilding:d1': JSON.stringify({'5': {name: 'Lateral Raise', removed: true}}), 'custom-ex:bodybuilding:d1': JSON.stringify([{name: 'Cable Crunch', sets: '3×12'}, {name: 'Dead Bug', sets: '3×10'}])},
    `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(fewerOwnThen, 1, 'removed with one own row, two today: still found (review)');
  const fail = await scenario(STORE_3966, `window.storage.set = async () => { throw new Error('quota'); }; const n = await copyAddedRowOverrides(); __capture.push({n, failed: addedRowCopyFailed});`);
  assert.strictEqual(fail.failed, true, 'flagged, so the stamp holds');
});

test('review fixes 2: with a focus goal, 3.966 put focus rows before the added row; a focus row of the name is its own; an unreadable value is skipped, not retried forever', async assert => {
  // Bodybuilding 6-day d7 has the added Seated Leg Curl, and V-Taper gives that day focus rows.
  const goal = JSON.stringify({bodyGoal: 'Classic Muscular'});
  const r = await scenario({'user-profile': goal}, `const d = programs.bodybuilding.days.d7; const f = getBodyGoalFocusExercises('Classic Muscular', 'bodybuilding', d);
    __capture.push({builtins: d.exercises.filter(e => !e.keyByName).length, focus: f.length, added: d.exercises.filter(e => e.keyByName).map(e => e.name)});`);
  assert.ok(r.focus >= 1 && r.added.includes('Seated Leg Curl'), 'anchor: ' + JSON.stringify(r));
  const pos = String(r.builtins + r.focus);
  const withFocus = await scenario({'user-profile': goal, 'ex-override:bodybuilding:d7': JSON.stringify({[pos]: {name: 'Seated Leg Curl', removed: true}})}, `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(withFocus, 1, 'removed at builtins + focus (' + pos + '), as 3.966 placed it: copied');
  const focusOwn = await scenario({'user-profile': goal, 'ex-override:bodybuilding:d1': JSON.stringify({'4': {name: 'Lateral Raise', removed: true}})}, `__capture.push(await copyAddedRowOverrides());`);
  assert.strictEqual(focusOwn, 0, 'V-Taper gives a focus Lateral Raise on d1: the entry is the focus row\'s');
  const bad = await scenario({'ex-override:bodybuilding:d1': '{not json'}, `const n = await copyAddedRowOverrides(); __capture.push({n, failed: addedRowCopyFailed});`);
  assert.deepStrictEqual(bad, {n: 0, failed: false});
});

test('review fixes 3: after the copy, the editor\'s Reset and Undo clear the position copy, so they still take effect', async assert => {
  const [r] = await runSandboxAsync([extractFunction(SRC, 'clearStaleAddedRowEntry'), extractFunction(SRC, 'programRowCount')], `
    const lr = {name: 'Lateral Raise', keyByName: true};
    const reset = {'4': {name: 'Lateral Raise', sets: '4×12'}}; delete reset['f-lateral-raise']; clearStaleAddedRowEntry(reset, lr, 4, 'f-lateral-raise');
    const undo = {'4': {name: 'Lateral Raise', removed: true}}; clearStaleAddedRowEntry(undo, lr, 4, 'f-lateral-raise');
    const other = {'4': {name: 'Bench Press', sets: '5×5'}}; clearStaleAddedRowEntry(other, lr, 4, 'f-lateral-raise');
    const prog = {'4': {name: 'Lateral Raise', sets: '4×12'}}; clearStaleAddedRowEntry(prog, {name: 'Lateral Raise'}, 4, '4');
    // Review: the row now sits at 5 (a row of your own ahead); the copy's entry is at 4. Cleared too, above the program rows (4).
    const moved = {'4': {name: 'Lateral Raise', removed: true}, '2': {name: 'Lateral Raise', sets: '3×8'}}; clearStaleAddedRowEntry(moved, lr, 5, 'f-lateral-raise', 4);
    __capture.push({reset, undo, other, prog, moved});`);
  assert.deepStrictEqual(r, {reset: {}, undo: {}, other: {'4': {name: 'Bench Press', sets: '5×5'}}, prog: {'4': {name: 'Lateral Raise', sets: '4×12'}}, moved: {'2': {name: 'Lateral Raise', sets: '3×8'}}});
  const ed = extractFunction(SRC, 'openExerciseEditor');
  assert.strictEqual(ed.split('clearStaleAddedRowEntry(').length - 1, 2, 'Reset and Undo both call it');
});

test('5: runMigrations runs it once at v18; SCHEMA_VERSION is 18', assert => {
  assert.match(extractConst(SRC, 'SCHEMA_VERSION'), /= 18;/);
  const rm = extractFunction(SRC, 'runMigrations').replace(/\/\/[^\n]*/g, '');
  assert.strictEqual(rm.split("if(version < 18 && typeof copyAddedRowOverrides === 'function'){ try{ await copyAddedRowOverrides(); }catch(e){ addedRowCopyFailed = true; } }").length - 1, 1);
  assert.match(extractFunction(SRC, 'heldSchemaStamp'), /addedRowCopyFailed\) return Math\.min\(SCHEMA_VERSION, 17\);/, 'a failed copy holds the stamp at 17');
});

test('sabotage: without the copy, criterion 1 fails', async assert => {
  const site = "      ovs[slot] = {...ov};\n      changed = true; copied++;\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor');
  const r = await scenario(STORE_3966, `await copyAddedRowOverrides(); __capture.push(shown(${JSON.stringify(CUSTOM)}));`, SRC.replace(site, ''));
  assert.ok(r.includes('Lateral Raise'), 'it comes back');
});

run();
