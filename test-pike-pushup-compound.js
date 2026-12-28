'use strict';
// v3.943 (BL-187, audit W4): Pike Push-up is filed under shoulder, and its rows on
// Bodyweight and Hybrid have no weight field, so it rested 45 s as "Mobility · easy
// pace" and every row read the isolation "0–2 RIR". It is a compound, head-down press:
// PIKE_PRESS_NAME (it and its elevated rung) now skips the shoulder-plus-no-weight
// mobility rule and takes the compound "1–3 RIR".
// Real: the programs and PROGRAM_DAY_COUNT_VARIANTS tables, exerciseInfo, restUnitKind,
// getDefaultRestSeconds, getRestReasonLabel and targetRirLabel.
//  1. Every Pike Push-up row (every program and day-count variant) rests 150 s as
//     "Hypertrophy · compound" and reads "1–3 RIR" (no clinical program has one).
//  2. Every other shoulder or core row with no weight field is unchanged: the same rest,
//     label and RIR as the code without the exemption.
//  3. What follows the label (review): the drop set cue says "Stop 1–3 reps short" as the
//     row does; the weekly volume check's ceiling is a press's RPE 9; the cover's drop
//     offer (isolation only) passes it by. Lateral Raise keeps all three.
//  Sabotage: without the exemption, the Pike rows are mobility rest and "0–2 RIR".
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-pike-pushup-compound.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const MOVE = SRC.includes('const EXERCISE_MOVE =') ? [extractConst(SRC, 'EXERCISE_MOVE')] : [];
const RIR_SITE = "  return COMPOUND_CATEGORIES.has(category) || (typeof PIKE_PRESS_NAME !== 'undefined' && PIKE_PRESS_NAME.test(ex.name)) ? RIR_TARGETS.compound : RIR_TARGETS.isolation; // v3.943 (BL-187)\n";
// Re-anchored 2026-12-28 (v3.960, BL-207): the line now continues with the hard-core exemption.
const REST_SITE = " && !(typeof PIKE_PRESS_NAME !== 'undefined' && PIKE_PRESS_NAME.test(name)) // v3.943 (BL-187)";
const without = src => src.replace(RIR_SITE, "  return COMPOUND_CATEGORIES.has(category) ? RIR_TARGETS.compound : RIR_TARGETS.isolation;\n").replace(REST_SITE, '');

const rows = (src) => runSandbox([INFO, ...MOVE,
  ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'WARMUP_ELIGIBLE_CATEGORIES', 'COMPOUND_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT',
    'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES', 'PIKE_PRESS_NAME', 'RIR_NO_LABEL_NAME'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds',
    'getDefaultRestSeconds', 'getRestReasonLabel', 'targetRirLabel'].map(f => extractFunction(src, f))],
  `const out = [];
  const visit = (program, where, days) => { for(const [d, day] of Object.entries(days || {})) for(const ex of (day.exercises || [])){
    const cat = (exerciseInfo[ex.name] || {}).category;
    if(!((cat === 'shoulder' || cat === 'core') && ex.noWeight) && !/Pike Push-up/.test(ex.name)) continue;
    const rir = targetRirLabel(ex, program, false);
    out.push({at: program + where + ':' + d, name: ex.name, sets: ex.sets, sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex), rir: rir && rir.short});
  } };
  for(const [p, prog] of Object.entries(programs)) if(prog && prog.days) visit(p, '', prog.days);
  for(const [p, byCount] of Object.entries(PROGRAM_DAY_COUNT_VARIANTS)) for(const [n, v] of Object.entries(byCount || {})) visit(p, ':v' + n, v && v.days);
  __capture.push(out);`)[0];

const NOW = rows(SRC);
const pike = list => list.filter(r => /Pike Push-up/.test(r.name));

test('1: every Pike Push-up row rests as a compound press and reads "1–3 RIR"', assert => {
  const p = pike(NOW);
  assert.ok(p.length >= 15, 'anchor: the audit\'s 15 rows and more: ' + p.length);
  assert.ok(p.every(r => !/^(?:medical|senior)/.test(r.at)), 'premise: no clinical program has a Pike row');
  for(const r of p){
    assert.strictEqual(r.sec, 150, r.at + ' ' + r.sets);
    assert.strictEqual(r.label, 'Hypertrophy · compound', r.at);
    assert.strictEqual(r.rir, '1–3 RIR', r.at);
  }
});

test('2: every other shoulder or core row with no weight field is unchanged', assert => {
  const OLD = rows(without(SRC));
  const others = list => list.filter(r => !/Pike Push-up/.test(r.name));
  assert.ok(others(NOW).length >= 10, 'anchor: other rows exist: ' + others(NOW).length);
  assert.deepStrictEqual(others(NOW), others(OLD));
});

test('1 (sabotage): without the exemption, the Pike rows are mobility rest and "0–2 RIR"', assert => {
  assert.strictEqual(SRC.split(RIR_SITE).length - 1, 1, 'anchor: one RIR site');
  assert.strictEqual(SRC.split(REST_SITE).length - 1, 1, 'anchor: one rest site');
  const p = pike(rows(without(SRC)));
  const bare = p.filter(r => r.label !== 'Hypertrophy · compound');
  assert.ok(bare.length >= 15 && bare.every(r => r.sec === 45), JSON.stringify(bare.slice(0, 2)));
  assert.ok(p.every(r => r.rir !== '1–3 RIR'), JSON.stringify(p.map(r => r.rir)));
});

test('3: the drop set cue, the volume ceiling and the cover\'s offer follow the label', assert => {
  const r = runSandbox([INFO, ...['COMPOUND_CATEGORIES', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES', 'PIKE_PRESS_NAME', 'RIR_NO_LABEL_NAME', 'RIR_BAND_BOTTOM'].map(c => extractConst(SRC, c)),
    ...['getRepRangeTier', 'targetRirLabel', 'dropSetCue', 'muscleRirTier', 'muscleRpeCeiling'].map(f => extractFunction(SRC, f))],
    `__capture.push(['Pike Push-up', 'Elevated Pike Push-up', 'Lateral Raise'].map(name => { const ex = {name, sets: '3×8-10'};
      return {cue: dropSetCue(name, 1, '50', '40'), ceiling: muscleRpeCeiling(ex, 'calisthenics'), coverOffer: targetRirLabel(ex, 'calisthenics', false) === RIR_TARGETS.isolation}; }));`)[0];
  assert.deepStrictEqual(r, [
    {cue: 'Drop 1 · 20% lighter, no rest · Stop 1–3 reps short', ceiling: 9, coverOffer: false},
    {cue: 'Drop 1 · 20% lighter, no rest · Stop 1–3 reps short', ceiling: 9, coverOffer: false},
    {cue: 'Drop 1 · 20% lighter, no rest · Stop 0–2 reps short', ceiling: 10, coverOffer: true}]);
  const cover = extractFunction(SRC, 'noteSetForCoverDrop');
  assert.ok(cover.includes('if(targetRirLabel(ex, activeProgram, false) !== RIR_TARGETS.isolation) return;'), 'anchor: the cover offers drops on the isolation label only');
});

run();
