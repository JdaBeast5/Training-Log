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

run();
