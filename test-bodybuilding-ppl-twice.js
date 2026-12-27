'use strict';
// v3.947 (BL-185, audit W3(a); BL-191, audit W8): Bodybuilding's weekly coverage.
//  - 6- and 7-day Push/Pull/Legs said "every muscle twice a week", but side delts got 3 sets
//    once and hamstrings trained once. Push A (d1) gains Lateral Raise 3×12-20 and Legs B
//    (d7) Seated Leg Curl 3×10-12, in both variants; the overview says "most muscles".
//  - 4-day Upper/Lower gave biceps and triceps 2 direct sets and side delts 3 at once a week.
//    Upper A (d1) gains Overhead Triceps Extension 2×10-15 and Lateral Raise 3×12-20, Upper
//    B (d4) Incline DB Curl 2×10-12.
// The added rows carry keyByName (owner "Go with no data change"): they key by name and
// render after your own rows (test-added-rows-keep-history.js covers that in the app).
// Sandbox: the real PROGRAM_DAY_COUNT_VARIANTS, EXERCISE_MUSCLES and parseSetCount, the
// weekly ledger counted as test-low-day-variants.js counts it (primary muscles):
//  1. 6/7-day: side delts 6 sets on 2 days, hamstrings 9 sets on 2 days.
//  2. 4-day: biceps 4 and triceps 4 direct sets; side delts 6 on 2 days.
//  3. Every existing row keeps its index, and every added row is keyByName and last.
//  4. The 6-day overview says "most muscles twice a week".
//  Sabotage: a copy without the Leg Curl rows trains hamstrings on one day; a copy without
//  the Incline DB Curl leaves biceps at 2.
const { makeRunner, readIndexSource, extractFunction, extractConst, runSandbox } = require('./testHelpers.js');
const { test, run } = makeRunner('test-bodybuilding-ppl-twice.js');
const SRC = readIndexSource();
const ADDED = /\n\s*\{name:'[^']+', sets:'[^']+', keyByName:true\}, \/\/ v3\.947 \(BL-1(?:85|91)[^\n]*/g;
const data = (src, body) => runSandbox(['PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MUSCLES'].map(c => extractConst(src, c)).concat([extractFunction(src, 'parseSetCount')]), body)[0];
const LEDGER = n => `const out = {}; for(const [d, day] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[${n}].days)) if(!day.rest) for(const ex of day.exercises){
    const m = EXERCISE_MUSCLES[ex.name]; if(!m) continue; for(const mu of new Set(m.p)){ out[mu] = out[mu] || {sets: 0, days: []}; out[mu].sets += parseSetCount(ex.sets) || 0; if(!out[mu].days.includes(d)) out[mu].days.push(d); } }
  for(const k in out) out[k] = [out[k].sets, out[k].days.length]; __capture.push(out);`;

test('1: 6/7-day train side delts 6 sets and hamstrings 9 sets, each on 2 days', assert => {
  for(const n of [6, 7]){
    const l = data(SRC, LEDGER(n));
    assert.deepStrictEqual(l['side delts'], [6, 2], `${n}-day side delts`);
    assert.deepStrictEqual(l.hamstrings, [9, 2], `${n}-day hamstrings`);
  }
});

test('2: 4-day: biceps and triceps 4 direct sets, side delts 6 on 2 days', assert => {
  const l = data(SRC, LEDGER(4));
  assert.strictEqual(l.biceps[0], 4, 'biceps ' + l.biceps);
  assert.strictEqual(l.triceps[0], 4, 'triceps ' + l.triceps);
  assert.deepStrictEqual(l['side delts'], [6, 2], 'side delts');
});

test('3: every existing row keeps its index; every added row is keyByName and last', assert => {
  assert.strictEqual((SRC.match(ADDED) || []).length, 7, 'anchor: 4 BL-185 rows and 3 BL-191 rows');
  const rows = src => data(src, `const o = {}; for(const n of [4, 6, 7]) for(const [d, day] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[n].days)) if(!day.rest) o[n + '/' + d] = day.exercises.map(e => e.name + ' ' + e.sets + (e.keyByName ? ' +' : '')); __capture.push(o);`);
  const now = rows(SRC), old = rows(SRC.replace(ADDED, ''));
  for(const k of Object.keys(old)){
    assert.deepStrictEqual(now[k].slice(0, old[k].length), old[k], k + ': the old rows, in place');
    assert.ok(now[k].slice(old[k].length).every(r => r.endsWith(' +')), k + ': the added rows are keyByName');
  }
  assert.deepStrictEqual(Object.keys(now).filter(k => now[k].length !== old[k].length).sort(), ['4/d1', '4/d4', '6/d1', '6/d7', '7/d1', '7/d7'], 'only these days grow');
  assert.deepStrictEqual(now['4/d1'].slice(-2), ['Overhead Triceps Extension 2×10-15 +', 'Lateral Raise 3×12-20 +']);
  assert.deepStrictEqual(now['4/d4'].slice(-1), ['Incline DB Curl 2×10-12 +']);
});

test('4: the 6-day overview says "most muscles twice a week"', assert => {
  const o = data(SRC, `__capture.push(PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].overview);`);
  assert.ok(/most muscles twice a week/.test(o) && !/every muscle twice a week/.test(o), o);
});

test('sabotage: without the Leg Curl rows hamstrings train once; without the Incline DB Curl biceps stay at 2', assert => {
  const legCurl = /\n\s*\{name:'Seated Leg Curl', sets:'3×10-12', keyByName:true\}, \/\/ v3\.947 \(BL-185[^\n]*/g;
  assert.strictEqual((SRC.match(legCurl) || []).length, 2, 'anchor: two Leg Curl rows');
  assert.strictEqual(data(SRC.replace(legCurl, ''), LEDGER(6)).hamstrings[1], 1);
  const curl = /\n\s*\{name:'Incline DB Curl', sets:'2×10-12', keyByName:true\}, \/\/ v3\.947 \(BL-191[^\n]*/g;
  assert.strictEqual((SRC.match(curl) || []).length, 1, 'anchor: one Incline DB Curl row');
  assert.strictEqual(data(SRC.replace(curl, ''), LEDGER(4)).biceps[0], 2);
});

run();
