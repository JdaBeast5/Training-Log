'use strict';
// v3.965 (BL-207b, from BL-207's review): BL-207 rests the three leg curls as
// isolation moves (ISOLATION_BY_NAME), but targetRirLabel still gave them the
// compound "1–3 RIR" (category hinge). Now a row matching ISOLATION_BY_NAME takes
// RIR_TARGETS.isolation ("0–2 RIR"); the speed, deload, clinical and strength-range
// rules still come first.
// Real: the programs, PROGRAM_DAY_COUNT_VARIANTS and MEDICAL_STYLES tables,
// exerciseInfo, targetRirLabel, muscleRirTier, muscleRpeCeiling and dropSetCue.
//  1. Every leg curl row on a hypertrophy range reads "0–2 RIR"; every other row,
//     and every leg curl row a clinical or strength rule covers, reads what the code
//     without the change gives.
//  2. What follows the label: the drop set cue says "Stop 0–2 reps short" as the row
//     does; the weekly volume ceiling is RPE 10; the cover's drop offer (gated on the
//     isolation label) now includes them. Romanian Deadlift keeps all three.
// Sabotage: without the name check, criterion 1 finds no 0–2 leg curl.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-leg-curl-rir.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const SITE = "  if(typeof ISOLATION_BY_NAME !== 'undefined' && ISOLATION_BY_NAME.test(ex.name)) return RIR_TARGETS.isolation; // v3.965 (BL-207b): the leg curls, filed under hinge\n";
if(SRC.split(SITE).length !== 2) throw new Error('anchor: the BL-207b line, once');
const CUE_SITE = " && !(typeof ISOLATION_BY_NAME !== 'undefined' && ISOLATION_BY_NAME.test(name))";
if(SRC.split(CUE_SITE).length !== 2) throw new Error('anchor: the drop cue check, once');
const without = src => src.replace(SITE, '').replace(CUE_SITE, '');

const LEG_CURL = /^(?:Seated |Sliding )?Leg Curl$/;
const sweep = src => runSandbox([INFO,
  ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'MEDICAL_STYLES', 'COMPOUND_CATEGORIES', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES',
    'PIKE_PRESS_NAME', 'ISOLATION_BY_NAME', 'RIR_NO_LABEL_NAME', 'RIR_BAND_BOTTOM'].map(c => extractConst(src, c)),
  ...['getRepRangeTier', 'targetRirLabel', 'muscleRirTier', 'muscleRpeCeiling', 'dropSetCue'].map(f => extractFunction(src, f))],
  `const out = [];
  const visit = (program, where, days) => { for(const [d, day] of Object.entries(days || {})) for(const ex of (day.exercises || [])){
    const t = targetRirLabel(ex, program, false);
    out.push({at: program + where + ':' + d, name: ex.name, sets: ex.sets, rir: t && t.short, isolation: t === RIR_TARGETS.isolation, ceiling: muscleRpeCeiling(ex, program)});
  } };
  for(const [p, prog] of Object.entries(programs)) if(prog && prog.days) visit(p, '', prog.days);
  for(const [p, byCount] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS)) for(const [n, v] of Object.entries(byCount || {})){
    if(v && v.days) visit(p, ':v' + n, v.days); else for(const [m, w] of Object.entries(v || {})) visit(p, ':' + n + ':v' + m, w && w.days); }
  for(const [s, st] of Object.entries(MEDICAL_STYLES)) visit('medical', ':' + s, st.days);
  __capture.push({out, cue: {curl: dropSetCue('Seated Leg Curl', 1), sliding: dropSetCue('Sliding Leg Curl', 1), rdl: dropSetCue('Romanian Deadlift', 1)}});`)[0];

const NOW = sweep(SRC), OLD = sweep(without(SRC));

test('1: every leg curl on a hypertrophy range reads "0–2 RIR"; every other row is unchanged', assert => {
  const curls = NOW.out.filter(r => LEG_CURL.test(r.name));
  assert.ok(curls.length >= 30, 'anchor: leg curl rows swept: ' + curls.length);
  assert.ok(NOW.out.length > 1000, 'anchor: rows swept: ' + NOW.out.length);
  const changed = NOW.out.filter((r, i) => r.rir !== OLD.out[i].rir);
  assert.ok(changed.length > 0, 'something changed');
  assert.deepStrictEqual([...new Set(changed.map(r => r.name))].sort(), ['Leg Curl', 'Seated Leg Curl', 'Sliding Leg Curl']);
  assert.ok(changed.every((r, i) => r.rir === '0–2 RIR'), 'each changed row reads 0–2');
  assert.ok(changed.every(r => OLD.out[NOW.out.indexOf(r)].rir === '1–3 RIR'), 'and read 1–3 before');
  const kept = curls.filter(r => !changed.includes(r));
  // the rest are covered by an earlier rule: clinical (medical, senior), strength range, or no rep range
  assert.ok(kept.every(r => r.rir === null || r.rir === '3–4 RIR' || r.rir === '2–3 RIR (last set 1–2)'), JSON.stringify(kept.filter(r => !(r.rir === null || r.rir === '3–4 RIR' || r.rir === '2–3 RIR (last set 1–2)'))));
  assert.ok(kept.some(r => r.rir === '3–4 RIR'), 'anchor: a clinical leg curl keeps its own target');
});

test('2: what follows the label: the drop cue, the volume ceiling and the cover\'s drop offer', assert => {
  assert.match(NOW.cue.curl, /Stop 0–2 reps short$/);
  assert.match(NOW.cue.sliding, /Stop 0–2 reps short$/);
  assert.match(NOW.cue.rdl, /Stop 1–3 reps short$/, 'Romanian Deadlift stays compound');
  assert.match(OLD.cue.curl, /Stop 1–3 reps short$/, 'anchor: the cue said 1–3 before');
  const curl = NOW.out.find(r => r.name === 'Seated Leg Curl' && r.rir === '0–2 RIR');
  assert.strictEqual(curl.ceiling, 10, 'an isolation ceiling');
  assert.strictEqual(curl.isolation, true, 'so the cover offers a drop set (it gates on the isolation label)');
  const rdl = NOW.out.find(r => r.name === 'Romanian Deadlift' && r.rir === '1–3 RIR');
  assert.deepStrictEqual([rdl.ceiling, rdl.isolation], [9, false]);
});

test('sabotage: without the name check no leg curl reads 0–2', assert => {
  assert.strictEqual(OLD.out.filter(r => LEG_CURL.test(r.name) && r.rir === '0–2 RIR').length, 0);
});

run();
