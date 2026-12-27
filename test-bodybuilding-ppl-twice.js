'use strict';
// v3.943 (BL-185, audit W3(a)): Bodybuilding's 6- and 7-day Push/Pull/Legs said "every muscle
// twice a week", but side delts got 3 sets once and hamstrings trained once. Push A (d1) now
// ends with Lateral Raise 3×12-20 and Legs B (d7) with Seated Leg Curl 3×10-12, in both
// variants; the overview says "most muscles". Appends only: no row moves, so no stored key
// changes.
// Sandbox: the real PROGRAM_DAY_COUNT_VARIANTS, EXERCISE_MUSCLES and parseSetCount, the
// weekly ledger counted as test-low-day-variants.js counts it (primary muscles):
//  1. Both variants: side delts 6 sets on 2 days, hamstrings 9 sets on 2 days.
//  2. Every existing row keeps its index (the copy without the appends, row for row).
//  3. The 6-day overview says "most muscles twice a week".
//  Sabotage: a copy without the Leg Curl append trains hamstrings on one day.
const { makeRunner, readIndexSource, extractFunction, extractConst, runSandbox } = require('./testHelpers.js');
const { test, run } = makeRunner('test-bodybuilding-ppl-twice.js');
const SRC = readIndexSource();
const APPENDS = /\n\s*\{name:'(?:Lateral Raise|Seated Leg Curl)', sets:'3×1[02]-[12]{1}[02]'\}, \/\/ v3\.943 \(BL-185[^\n]*/g;
const data = (src, body) => runSandbox(['PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MUSCLES'].map(c => extractConst(src, c)).concat([extractFunction(src, 'parseSetCount')]), body)[0];
const LEDGER = n => `const out = {}; for(const [d, day] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[${n}].days)) if(!day.rest) for(const ex of day.exercises){
    const m = EXERCISE_MUSCLES[ex.name]; if(!m) continue; for(const mu of new Set(m.p)){ out[mu] = out[mu] || {sets: 0, days: []}; out[mu].sets += parseSetCount(ex.sets) || 0; if(!out[mu].days.includes(d)) out[mu].days.push(d); } }
  for(const k in out) out[k] = [out[k].sets, out[k].days.length]; __capture.push(out);`;

test('1: both variants train side delts 6 sets and hamstrings 9 sets, each on 2 days', assert => {
  for(const n of [6, 7]){
    const l = data(SRC, LEDGER(n));
    assert.deepStrictEqual(l['side delts'], [6, 2], `${n}-day side delts`);
    assert.deepStrictEqual(l.hamstrings, [9, 2], `${n}-day hamstrings`);
  }
});

test('2: every existing row keeps its index (appends only)', assert => {
  const before = SRC.replace(APPENDS, '');
  assert.strictEqual((SRC.match(APPENDS) || []).length, 4, 'anchor: the four appends');
  const rows = src => data(src, `const o = {}; for(const n of [6, 7]) for(const [d, day] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[n].days)) if(!day.rest) o[n + '/' + d] = day.exercises.map(e => e.name + ' ' + e.sets); __capture.push(o);`);
  const now = rows(SRC), old = rows(before);
  for(const k of Object.keys(old)) assert.deepStrictEqual(now[k].slice(0, old[k].length), old[k], k + ': the old rows, in place');
  assert.deepStrictEqual(Object.keys(now).filter(k => now[k].length !== old[k].length).sort(), ['6/d1', '6/d7', '7/d1', '7/d7'], 'only Push A and Legs B grow');
  assert.deepStrictEqual(['6/d1', '6/d7'].map(k => now[k][now[k].length - 1]), ['Lateral Raise 3×12-20', 'Seated Leg Curl 3×10-12']);
});

test('3: the 6-day overview says "most muscles twice a week"', assert => {
  const o = data(SRC, `__capture.push(PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].overview);`);
  assert.ok(/most muscles twice a week/.test(o) && !/every muscle twice a week/.test(o), o);
});

test('1 (sabotage): a copy without the Leg Curl append trains hamstrings on one day', assert => {
  const site = /\n\s*\{name:'Seated Leg Curl', sets:'3×10-12'\}, \/\/ v3\.943 \(BL-185[^\n]*/g;
  assert.strictEqual((SRC.match(site) || []).length, 2, 'anchor: two Leg Curl appends');
  const l = data(SRC.replace(site, ''), LEDGER(6));
  assert.strictEqual(l.hamstrings[1], 1, JSON.stringify(l.hamstrings));
});

run();
