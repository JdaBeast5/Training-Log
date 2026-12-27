'use strict';
// v3.949 (BL-194, audit O3): Bodybuilding's deload tip said "A lighter week prevents joint
// wear from constant high-volume training". No trial shows that; a Delphi consensus supports
// deloads for managing fatigue (Bell et al. 2023). It now reads "A lighter week lets fatigue
// clear so the next block starts fresh."
// Real: TIPS_BY_PROGRAM, every program's tips.
//  1. No tip says a deload or lighter week prevents joint wear (or injury); the
//     Bodybuilding tip reads as the report wrote it.
//  Sabotage: the old tip put back is caught.
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-deload-tip-evidence.js');
const CLAIM = /(?:deload|lighter week)[^.]*\bprevents?\b[^.]*(?:joint|wear|injur)/i;
const NEW = 'A lighter week lets fatigue clear so the next block starts fresh.';
const tips = src => runSandbox([extractConst(src, 'TIPS_BY_PROGRAM')], `__capture.push(Object.entries(TIPS_BY_PROGRAM).flatMap(([p, list]) => (Array.isArray(list) ? list : []).map(t => ({p, t: t.replace(/<[^>]+>/g, '')}))));`)[0];

test('1: no tip says a deload prevents joint wear; the Bodybuilding tip says what it does', assert => {
  const all = tips(SRC);
  assert.ok(all.length > 100, 'anchor: every program\'s tips: ' + all.length);
  assert.deepStrictEqual(all.filter(x => CLAIM.test(x.t)).map(x => x.p), []);
  assert.ok(all.some(x => x.p === 'bodybuilding' && x.t === 'Deload every 4–6 weeks (the app schedules every 5th). ' + NEW));
});

test('1 (sabotage): the old tip put back is caught', assert => {
  assert.strictEqual(SRC.split(NEW).length - 1, 1, 'anchor: one new tip');
  const bad = tips(SRC.replace(NEW, 'A lighter week prevents joint wear from constant high-volume training.')).filter(x => CLAIM.test(x.t));
  assert.deepStrictEqual(bad.map(x => x.p), ['bodybuilding']);
});

run();
