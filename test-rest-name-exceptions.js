'use strict';
// v3.960 (BL-207, audit M11): two rest quirks, fixed by name.
//  - L-sit Hold, Tuck L-sit Hold and Dragon Flag are filed under core with no weight, so the
//    "core plus no weight is mobility" rule rested them 45 s. They're near-maximal efforts:
//    the timed L-sits now rest as max holds (120 s), Dragon Flag as a set (90 s).
//  - Leg Curl, Seated Leg Curl and Sliding Leg Curl are filed under hinge, so they rested
//    120–150 s as "Hypertrophy · compound". They're isolation moves and now rest as one
//    (90 s, or 75 s in the endurance range), as the app rests every isolation move.
// Real: restUnitKind, getDefaultRestSeconds and getRestReasonLabel with the real
// exerciseInfo, REST_BY_UNIT and program tables (every row, walked).
//  1. Each named row gets its new rest and label.
//  2. Every other row rests exactly as without the two rules.
//  3. The session estimate (the real parseEstimatedMinutes) counts the L-sits' 2-minute rest:
//     L-sit Hold 3×10-20s is 0.75 min of holds plus 2 rests of 2 min.
//  Sabotage: drop Dragon Flag from the name rule and it rests 45 s again; drop Seated from
//  the curl rule and it rests as a compound again.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-rest-name-exceptions.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const CORE_RULE = 'const HARD_CORE_NAME = /^(?:Tuck )?L-sit Hold$|^Dragon Flag$/;';
const CURL_RULE = 'const ISOLATION_BY_NAME = /^(?:Seated |Sliding )?Leg Curl$/;';
const NAMED = /^(?:(?:Tuck )?L-sit Hold|Dragon Flag|(?:Seated |Sliding )?Leg Curl)$/;
const rows = src => runSandbox(["var activeProgram = 'strength';", INFO, ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT', 'PIKE_PRESS_NAME', 'HARD_CORE_NAME', 'ISOLATION_BY_NAME'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds', 'getDefaultRestSeconds', 'getRestReasonLabel'].map(f => extractFunction(src, f))],
  `const out = []; const seen = new Set();
  const walk = o => { if(!o || typeof o !== 'object') return; if(Array.isArray(o.exercises)) for(const ex of o.exercises){ if(!ex || !ex.name) continue; const k = ex.name + '|' + ex.sets + '|' + !!ex.noWeight; if(seen.has(k)) continue; seen.add(k);
    out.push({name: ex.name, sets: ex.sets, sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex)}); }
    for(const [k, v] of Object.entries(o)) if(v && typeof v === 'object' && k !== 'exercises') walk(v); };
  walk(programs); walk(PROGRAM_DAY_COUNT_VARIANTS);
  __capture.push(out);`)[0];
const estimate = src => runSandbox(["var activeProgram = 'strength';", INFO, ...['WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT', 'PIKE_PRESS_NAME', 'HARD_CORE_NAME', 'ISOLATION_BY_NAME'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds', 'getDefaultRestSeconds', 'parseEstimatedMinutes'].map(f => extractFunction(src, f))],
  `__capture.push(parseEstimatedMinutes({name: 'L-sit Hold', sets: '3×10-20s', noWeight: true}));`)[0];
const without = src => src.replace(CORE_RULE, 'const HARD_CORE_NAME = /^$x/;').replace(CURL_RULE, 'const ISOLATION_BY_NAME = /^$x/;');

test('1: each named row gets its new rest', assert => {
  const named = rows(SRC).filter(r => NAMED.test(r.name));
  const by = n => named.filter(r => r.name === n);
  for(const n of ['L-sit Hold', 'Tuck L-sit Hold', 'Dragon Flag', 'Leg Curl', 'Seated Leg Curl', 'Sliding Leg Curl']) assert.ok(by(n).length, 'anchor: ' + n);
  for(const r of named.filter(r => /L-sit/.test(r.name))) assert.deepStrictEqual([r.sec, r.label], [120, 'Max holds · near-full recovery'], r.name + ' ' + r.sets);
  for(const r of by('Dragon Flag')) assert.deepStrictEqual([r.sec, r.label], [90, 'Hypertrophy · isolation'], r.sets);
  for(const r of named.filter(r => /Leg Curl$/.test(r.name))){
    const tier = /12-15/.test(r.sets) ? [75, 'Endurance range · isolation'] : [90, 'Hypertrophy · isolation'];
    assert.deepStrictEqual([r.sec, r.label], tier, r.name + ' ' + r.sets);
  }
});

test('2: every other row rests as it did', assert => {
  const now = rows(SRC), old = rows(without(SRC));
  assert.ok(now.length > 300, 'anchor: every row: ' + now.length);
  const changed = now.filter((r, i) => r.sec !== old[i].sec || r.label !== old[i].label).map(r => r.name);
  assert.deepStrictEqual([...new Set(changed)].filter(n => !NAMED.test(n)), []);
  assert.ok(old.filter(r => r.name === 'Dragon Flag').every(r => r.sec === 45), 'premise: Dragon Flag rested 45 s before');
});

test('sabotage: drop a name and that row reverts', assert => {
  assert.strictEqual(SRC.split(CORE_RULE).length - 1, 1, 'anchor: the core rule');
  assert.strictEqual(SRC.split(CURL_RULE).length - 1, 1, 'anchor: the curl rule');
  const a = rows(SRC.replace(CORE_RULE, 'const HARD_CORE_NAME = /^(?:Tuck )?L-sit Hold$/;'));
  assert.ok(a.filter(r => r.name === 'Dragon Flag').every(r => r.sec === 45), 'Dragon Flag back to 45 s');
  const b = rows(SRC.replace(CURL_RULE, 'const ISOLATION_BY_NAME = /^(?:Sliding )?Leg Curl$/;'));
  assert.ok(b.filter(r => r.name === 'Seated Leg Curl').every(r => r.label === 'Hypertrophy · compound'), 'Seated Leg Curl back to compound');
});

test('3: the estimate counts the L-sits\' 2-minute rest', assert => {
  assert.strictEqual(estimate(SRC), 3 * 15 / 60 + 2 * 2);
});

run();
