'use strict';
// v3.956 (BL-202, audit M6): Hangboard Max Hang 6×10s rested 120 s as a generic max hold, and
// Hangboard Repeaters rested as a compound set. Max-hang protocols rest about 3 min between
// efforts (coaching practice). Both now rest 180 s ("Hangboard · full recovery"); every other
// hold keeps its rest, and the session estimate counts the same 3 min.
// Real: restUnitKind, getDefaultRestSeconds, getRestReasonLabel and parseEstimatedMinutes with
// the real exerciseInfo, REST_BY_UNIT and program tables (every hold and hang row, walked).
//  1. Both hangboard rows rest 180 s with the new label, wherever they appear.
//  2. Every other row's rest is unchanged (the code without the rule).
//  3. The estimate: Max Hang 6×10s is 1 min of work plus 5 rests of 3 min.
//  4. (review) On medical and senior programs a hangboard row keeps the clinical easy reset
//     (clinicalRestKind), and the estimate follows the timer: the clinical 60 s, or a rest
//     set on the row (rowRestSeconds).
//  Sabotage: without the rule, Max Hang rests 120 s.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-hangboard-rest.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const RULE = "  if(/^Hangboard /.test(name)) return 'hangboard';\n";
const chunks = src => ["var activeProgram = 'climbing';", INFO, ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds', 'getDefaultRestSeconds', 'getRestReasonLabel', 'parseEstimatedMinutes', 'clinicalRestKind', 'rowRestSeconds'].map(f => extractFunction(src, f))];
const rows = src => runSandbox(chunks(src), `const out = []; const seen = new Set();
  const walk = o => { if(!o || typeof o !== 'object') return; if(Array.isArray(o.exercises)) for(const ex of o.exercises){ if(!ex || !ex.name) continue; const k = ex.name + '|' + ex.sets; if(seen.has(k)) continue; seen.add(k);
    out.push({name: ex.name, sets: ex.sets, sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex)}); }
    for(const [k, v] of Object.entries(o)) if(v && typeof v === 'object' && k !== 'exercises') walk(v); };
  walk(programs); walk(PROGRAM_DAY_COUNT_VARIANTS);
  __capture.push({rows: out, est: parseEstimatedMinutes({name: 'Hangboard Max Hang', sets: '6×10s'})});`)[0];

test('1: both hangboard rows rest 180 s, labelled', assert => {
  const hb = rows(SRC).rows.filter(x => /^Hangboard /.test(x.name));
  assert.deepStrictEqual([...new Set(hb.map(x => x.name))].sort(), ['Hangboard Max Hang', 'Hangboard Repeaters'], 'anchor: both rows');
  for(const x of hb) assert.deepStrictEqual([x.sec, x.label], [180, 'Hangboard · full recovery'], x.name + ' ' + x.sets);
});

test('2: every other row rests as it did', assert => {
  const now = rows(SRC).rows, old = rows(SRC.replace(RULE, '')).rows;
  assert.ok(now.length > 300, 'anchor: every row: ' + now.length);
  const changed = now.filter((x, i) => x.sec !== old[i].sec || x.label !== old[i].label).map(x => x.name);
  assert.deepStrictEqual([...new Set(changed)].sort(), ['Hangboard Max Hang', 'Hangboard Repeaters']);
});

test('3: the estimate counts 3 min between hangs', assert => {
  assert.strictEqual(rows(SRC).est, 1 + 5 * 3);
});

test('1 (sabotage): without the rule, Max Hang rests 120 s', assert => {
  assert.strictEqual(SRC.split(RULE).length - 1, 1, 'anchor: one rule');
  const mh = rows(SRC.replace(RULE, '')).rows.find(x => x.name === 'Hangboard Max Hang');
  assert.strictEqual(mh.sec, 120);
});

test('4: clinical programs keep the easy reset; the estimate follows the timer', assert => {
  const [r] = runSandbox(chunks(SRC), `const mh = {name: 'Hangboard Max Hang', sets: '6×10s'};
    const out = {};
    for(const p of ['medical', 'senior']){ activeProgram = p; out[p] = {sec: getDefaultRestSeconds(mh), label: getRestReasonLabel(mh), est: parseEstimatedMinutes(mh)}; }
    activeProgram = 'climbing'; out.own = parseEstimatedMinutes({...mh, rest: 90});
    __capture.push(out);`);
  for(const p of ['medical', 'senior']) assert.deepStrictEqual(r[p].sec, 60, p + ': ' + JSON.stringify(r[p]));
  assert.strictEqual(r.medical.est, 1 + 5 * 1, 'the clinical 60 s, five times');
  assert.strictEqual(r.own, 1 + 5 * 1.5, 'a 90 s rest set on the row');
});

run();
