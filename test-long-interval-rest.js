'use strict';
// v3.955 (BL-201, audit M5): FTP Intervals 3×10 min and Hill Repeats 6×5 min rested 90 s
// (REST_BY_UNIT.interval). About 2 min gave the best quality even on 4-min intervals (Seiler
// & Hetlelid 2005), and 10-min threshold sets commonly use 3–5 min. Interval repeats of 4 min
// or more now rest 180 s ("Long intervals · fuller recovery"); shorter ones keep 90 s, and a
// single block of minutes isn't repeats.
// Real: restUnitKind, getDefaultRestSeconds and getRestReasonLabel with the real exerciseInfo,
// REST_BY_UNIT and the real program tables (every interval row, walked).
//  1. Every FTP Intervals and Hill Repeats row rests 180 s with the long label; a 2-min
//     repeat rests 90 s; a single 30-min block is unchanged.
//  2. Every other interval row in the tables rests as it did without the rule.
//  3. (review) The session estimate (the real parseEstimatedMinutes) counts the same 3 min
//     between long repeats: FTP 3×10 min is 36 min, Hill Repeats 6×5 min 45; a 6×2 min
//     repeat keeps 1 min between (17).
//  Sabotage: without the rule, FTP and Hill Repeats rest 90 s.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-long-interval-rest.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const RULE = "    const longRepeats = /^min/.test(c.unit) && c.lo >= 4 && (typeof parseSetCount !== 'function' || (parseSetCount(sets) || 0) >= 2);\n    return longRepeats ? 'intervalLong' : 'interval';";
const chunks = src => [INFO, ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'CYCLING_STYLES', 'WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds', 'getDefaultRestSeconds', 'getRestReasonLabel'].map(f => extractFunction(src, f))];
const rest = (src, extra) => runSandbox(chunks(src), `const out = []; const seen = new Set();
  const walk = (o, at) => { if(!o || typeof o !== 'object') return; if(Array.isArray(o.exercises)) for(const ex of o.exercises){ if(!ex || !ex.name) continue; const k = ex.name + '|' + ex.sets; if(seen.has(k)) continue; seen.add(k);
    if(restUnitKind(ex) === 'interval' || restUnitKind(ex) === 'intervalLong') out.push({name: ex.name, sets: ex.sets, sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex)}); }
    for(const [k, v] of Object.entries(o)) if(v && typeof v === 'object' && k !== 'exercises') walk(v, at + '.' + k); };
  walk(programs, 'programs'); walk(PROGRAM_DAY_COUNT_VARIANTS, 'v'); walk(CYCLING_STYLES, 'cycling');
  const one = (name, sets) => ({sec: getDefaultRestSeconds({name, sets}), kind: restUnitKind({name, sets})});
  __capture.push({rows: out, two: one('Rowing Machine Intervals', '6×2 min'), single: one('Zone 2 Ride', '1×30 min')});`)[0];

test('1: FTP and Hill Repeats rest 180 s; a 2-min repeat 90 s; a single block unchanged', assert => {
  const r = rest(SRC);
  const long = r.rows.filter(x => /^(?:FTP Intervals|Hill Repeats)/.test(x.name));
  assert.ok(long.length >= 2, 'anchor: the rows: ' + JSON.stringify(long));
  for(const x of long) assert.deepStrictEqual([x.sec, x.label], [180, 'Long intervals · fuller recovery'], x.name + ' ' + x.sets);
  assert.deepStrictEqual(r.two, {sec: 90, kind: 'interval'}, '6×2 min');
  const old = rest(SRC.replace(RULE, "    return 'interval';"));
  assert.deepStrictEqual(r.single, old.single, 'a single 30-min block rests as before');
});

test('2: every other interval row rests as it did without the rule', assert => {
  const now = rest(SRC).rows, old = rest(SRC.replace(RULE, "    return 'interval';")).rows;
  const others = list => list.filter(x => !/^(?:FTP Intervals|Hill Repeats)/.test(x.name));
  assert.ok(others(now).length >= 5, 'anchor: other interval rows: ' + others(now).length);
  assert.deepStrictEqual(others(now), others(old));
  const changed = now.filter((x, i) => x.sec !== old[i].sec).map(x => x.name + ' ' + x.sets);
  assert.ok(changed.every(n => /^(?:FTP Intervals 3×10 min|Hill Repeats \(seated climbing\) 6×5 min)$/.test(n)), 'only the long repeats change: ' + changed);
});

test('1 (sabotage): without the rule, FTP and Hill Repeats rest 90 s', assert => {
  assert.strictEqual(SRC.split(RULE).length - 1, 1, 'anchor: one rule');
  const long = rest(SRC.replace(RULE, "    return 'interval';")).rows.filter(x => /^(?:FTP Intervals|Hill Repeats)/.test(x.name));
  assert.ok(long.length >= 2 && long.every(x => x.sec === 90), JSON.stringify(long));
});

test('3: the session estimate counts the 3 min between long repeats', assert => {
  const [r] = runSandbox([...chunks(SRC), extractFunction(SRC, 'parseEstimatedMinutes')],
    `__capture.push([['FTP Intervals', '3×10 min'], ['Hill Repeats (seated climbing)', '6×5 min'], ['Rowing Machine Intervals', '6×2 min']].map(([name, sets]) => parseEstimatedMinutes({name, sets})));`);
  assert.deepStrictEqual(r, [36, 45, 17]);
});

run();
