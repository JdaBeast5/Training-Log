'use strict';
// v3.953 (BL-198, audit M2): Strength & Size's default plan gained Cable Fly 2×12-15 and
// Overhead Triceps Extension 3×10-12 on Upper · Hypertrophy (d4) in v3.758 (BL-39), but the
// 5-, 6- and 7-day variants didn't, so chest fell from 10 to 8 sets a week when someone added
// a training day. Each variant's d4 now ends with both, as keyByName rows (owner "Go with no
// data change", BL-185): keyed by name and shown after your own rows, so nothing stored moves
// (test-added-rows-keep-history.js covers that behaviour in the app).
// Sandbox: the real programs, PROGRAM_DAY_COUNT_VARIANTS and EXERCISE_MUSCLES.
//  1. Chest sets on each variant are at least the default plan's.
//  2. Every existing row keeps its index; the two rows are keyByName and last on d4.
//  Sabotage: without the Cable Fly rows, chest falls back under the default plan's.
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-strength-variant-appends.js');
const ADDED = /\n\s*\{name:'[^']+', sets:'[^']+', keyByName:true\}, \/\/ v3\.953 \(BL-198[^\n]*/g;
const data = (src, body) => runSandbox(['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MUSCLES'].map(c => extractConst(src, c)), body)[0];
const CHEST = `const chest = days => { let n = 0; for(const d of Object.values(days)) if(!d.rest) for(const e of d.exercises){ const m = EXERCISE_MUSCLES[e.name]; if(m && m.p.includes('chest')) n += parseInt(e.sets, 10); } return n; };
  __capture.push({base: chest(programs.strength.days), 5: chest(PROGRAM_DAY_COUNT_VARIANTS.strength[5].days), 6: chest(PROGRAM_DAY_COUNT_VARIANTS.strength[6].days), 7: chest(PROGRAM_DAY_COUNT_VARIANTS.strength[7].days)});`;

test('1: chest sets on each variant are at least the default plan\'s', assert => {
  const c = data(SRC, CHEST);
  assert.strictEqual(c.base, 10, 'anchor: the default plan');
  for(const n of [5, 6, 7]) assert.ok(c[n] >= c.base, `${n}-day: ${c[n]} >= ${c.base}`);
});

test('2: existing rows keep their index; the two rows are keyByName and last on d4', assert => {
  assert.strictEqual((SRC.match(ADDED) || []).length, 6, 'anchor: two rows on three variants');
  const rows = src => data(src, `const o = {}; for(const n of [5, 6, 7]) for(const [d, day] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS.strength[n].days)) if(!day.rest) o[n + '/' + d] = day.exercises.map(e => e.name + ' ' + e.sets + (e.keyByName ? ' +' : '')); __capture.push(o);`);
  const now = rows(SRC), old = rows(SRC.replace(ADDED, ''));
  for(const k of Object.keys(old)) assert.deepStrictEqual(now[k].slice(0, old[k].length), old[k], k);
  assert.deepStrictEqual(Object.keys(now).filter(k => now[k].length !== old[k].length).sort(), ['5/d4', '6/d4', '7/d4']);
  for(const n of [5, 6, 7]) assert.deepStrictEqual(now[n + '/d4'].slice(-2), ['Cable Fly 2×12-15 +', 'Overhead Triceps Extension 3×10-12 +']);
});

test('1 (sabotage): without the Cable Fly rows, chest falls under the default plan\'s', assert => {
  const fly = /\n\s*\{name:'Cable Fly', sets:'2×12-15', keyByName:true\}, \/\/ v3\.953 \(BL-198[^\n]*/g;
  assert.strictEqual((SRC.match(fly) || []).length, 3, 'anchor: three Cable Fly rows');
  const c = data(SRC.replace(fly, ''), CHEST);
  assert.ok([5, 6, 7].every(n => c[n] < c.base), JSON.stringify(c));
});

run();
