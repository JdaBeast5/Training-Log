'use strict';
// Clinical content fixes from the clinical review (2026-12-13), each checked
// on the real extracted data.
//
// v3.809 (BL-132): Shoulder rehab Day 1's note says "Everything here stays
// below shoulder height", while its Wall Slides cue says "Slide your arms
// overhead". The row's prescription now caps the range: "2×10 (below
// shoulder height)". Same row, index and name, so its log key is unchanged;
// the set and rep counts read the same. Day 4 (Phase 2) and the general
// shoulder day keep their own. Sabotage: revert the string, and the first
// case fails.
//
// v3.810 (BL-133): weight fields match the equipment. Three band or
// bodyweight rows (Bariatric Rebuilding Day 1 Band Pull-Apart and Day 4
// Scapular Retraction, Postpartum Day 4 Band External Rotation) stop asking
// for a weight; Shoulder Day 4's Seated Cable Row now asks. Owner option (a):
// a row that stopped asking keeps its field while its own log holds a weight
// (keepLoggedWeight; display only, nothing written). Sabotage: drop the guard,
// and the logged-weight case fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-clinical-content-fixes.js');
const DATA = [extractConst(src, 'MEDICAL_STYLES')];
const data = (code) => runSandbox(DATA, code)[0];

test('BL-132 criterion 1: Shoulder Day 1\'s Wall Slides read "2×10 (below shoulder height)", at the same index', (assert)=>{
  const r = data(`const d = MEDICAL_STYLES.rehabShoulder.days.d1; __capture.push({note: d.note, ex: d.exercises.map(e => [e.name, e.sets])});`);
  assert.match(r.note, /below shoulder height/, 'anchor: the day\'s own note');
  assert.deepStrictEqual(r.ex[1], ['Wall Slides', '2×10 (below shoulder height)']);
  assert.deepStrictEqual(r.ex.map(e => e[0]), ['Pendulum Swings', 'Wall Slides', 'Scapular Retraction'], 'same rows, same order');
});

test('BL-132 criterion 2: the set and rep counts read as before (2 sets, top rep 10)', (assert)=>{
  const r = runSandbox([extractFunction(src, 'parseSetCount'), extractFunction(src, 'parseTopRep')], `
    __capture.push([parseSetCount('2×10 (below shoulder height)'), parseTopRep('2×10 (below shoulder height)'), parseSetCount('2×10'), parseTopRep('2×10')]);`)[0];
  assert.deepStrictEqual(r.slice(0, 2), r.slice(2), 'same as "2×10"');
  assert.deepStrictEqual(r.slice(0, 2), [2, 10]);
});

test('BL-132 criterion 3: Shoulder Day 4\'s and the other shoulder days\' Wall Slides are unchanged', (assert)=>{
  const r = data(`const out = [];
    for(const [style, st] of Object.entries(MEDICAL_STYLES)) for(const [id, d] of Object.entries(st.days || {})) for(const e of d.exercises || []) if(e.name === 'Wall Slides') out.push(style + ' ' + id + ' ' + e.sets);
    __capture.push(out);`);
  assert.ok(r.length >= 3, 'anchor: Wall Slides rows found: ' + r.join(' | '));
  assert.deepStrictEqual(r.filter(x => /below shoulder height/.test(x)), ['rehabShoulder d1 2×10 (below shoulder height)'], 'only Day 1 carries the cap');
  assert.ok(r.some(x => /^rehabShoulder d4 /.test(x)), 'anchor: Day 4 still has its own Wall Slides');
});

const BL133_ROWS = [['bariatricRebuilding', 'd1', 'Band Pull-Apart'], ['bariatricRebuilding', 'd4', 'Scapular Retraction'], ['postpartum', 'd4', 'Band External Rotation']];
test('BL-133 criterion 1 (data): the three band/bodyweight rows ask for no weight and carry keepLoggedWeight; the shoulder cable row asks', (assert)=>{
  const r = data(`const row = (st, d, n) => MEDICAL_STYLES[st].days[d].exercises.find(e => e.name === n);
    __capture.push({three: ${JSON.stringify(BL133_ROWS)}.map(([st, d, n]) => row(st, d, n)), cable: row('rehabShoulder', 'd4', 'Seated Cable Row')});`);
  for(const ex of r.three){ assert.ok(ex, 'anchor: the row exists'); assert.strictEqual(ex.noWeight, true, ex.name); assert.strictEqual(ex.keepLoggedWeight, true, ex.name); }
  assert.ok(r.cable && !r.cable.noWeight, 'Seated Cable Row asks for its load');
});

// The real option (a) statement, extracted from renderWorkout, run on fixture rows and logs.
const GUARD = (() => {
  const body = extractFunction(src, 'renderWorkout');
  const m = body.match(/\n(\s*renderExercises\.forEach\(\(ex, i\)=> \{ if\(ex && ex\.noWeight && ex\.keepLoggedWeight[^\n]*)/);
  return m && m[1];
})();
const guard = (rows, logs) => runSandbox([], `const renderExercises = ${JSON.stringify(rows)}; const logs = ${JSON.stringify(logs)}; const ownLogs = logs.map(() => []);
  ${GUARD}
  __capture.push(renderExercises.map(e => !e.noWeight));`)[0];

test('BL-133 option (a): a row that stopped asking keeps its weight field while its own log holds a weight; others lose it', (assert)=>{
  assert.ok(GUARD, 'anchor: the guard statement is in renderWorkout');
  const rows = [{name: 'Band Pull-Apart', sets: '3×12', noWeight: true, keepLoggedWeight: true},
                {name: 'Band Pull-Apart', sets: '3×12', noWeight: true, keepLoggedWeight: true},
                {name: 'Plank', sets: '3×30s', noWeight: true},
                {name: 'Seated Cable Row', sets: '3×12'}];
  const logs = [[{date: '2026-11-02', sets: [{weight: 10, reps: 12}]}],
                [{date: '2026-11-02', sets: [{weight: null, reps: 12}]}],
                [{date: '2026-11-02', sets: [{weight: 20, reps: 1}]}],
                []];
  assert.deepStrictEqual(guard(rows, logs), [true, false, false, true],
    'logged weight keeps the field; no weight logged hides it; a row without the flag is untouched; a weighted row stays weighted');
});

test('BL-133: the guard runs after the row logs load and before rows render; both weight-field sites read noWeight', (assert)=>{
  const body = extractFunction(src, 'renderWorkout');
  const at = body.indexOf('ex.keepLoggedWeight');
  assert.ok(at > body.indexOf('const logs = await') && at < body.indexOf('const showWeight = !ex.noWeight;'), 'order: the slot logs, the guard, then the rows');
  assert.strictEqual((src.match(/const showWeight = !ex\.noWeight;/g) || []).length, 2, 'renderWorkout and wireSetsBlock');
  assert.strictEqual((body.match(/ex\.keepLoggedWeight/g) || []).length, 1, 'one guard (real uses, not the comment)');
});

test('BL-133 criterion 3: no other MEDICAL_STYLES row has keepLoggedWeight', (assert)=>{
  const r = data(`const out = []; for(const [st, s] of Object.entries(MEDICAL_STYLES)) for(const [d, day] of Object.entries(s.days || {})) for(const e of day.exercises || []) if(e.keepLoggedWeight) out.push([st, d, e.name]);
    __capture.push(out);`);
  assert.deepStrictEqual(r, BL133_ROWS);
});

test('BL-133 review fix: Same as Last copies no weight into a row with no weight field', (assert)=>{
  const body = extractFunction(src, 'wireSetsBlock');
  assert.match(body, /const w = showWeight \? s\.weight : null;/);
  assert.match(body, /await saveExSet\(activeDay, slot, setIdx, w \?\? '', s\.reps/);
  assert.doesNotMatch(body, /saveExSet\(activeDay, slot, setIdx, s\.weight \?\? ''/);
});

run();
