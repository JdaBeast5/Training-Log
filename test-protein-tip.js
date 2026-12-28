'use strict';
// v3.958 (BL-205, audit M9): Bodybuilding's protein tip said "4-5 protein-containing meals
// beats one huge dose". A 2023 trial (Trommelen et al., Cell Rep Med) found a single 100 g
// dose kept building muscle for 12 h. It now leads with the daily total: "Spread protein over
// 3–5 meals; total daily protein matters most."
// Real: TIPS_BY_PROGRAM (every program's tips).
//  1. No tip says several meals beat one dose; the Bodybuilding tip leads with the total.
//  Sabotage: the old tip put back is caught.
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-protein-tip.js');
const CLAIM = /beats one (?:huge|large|big) dose|meals beat(?:s)? one/i;
const NEW = 'Hit your daily protein total. Spread protein over 3–5 meals; total daily protein matters most.';
const tips = src => runSandbox([extractConst(src, 'TIPS_BY_PROGRAM')], `__capture.push(Object.entries(TIPS_BY_PROGRAM).flatMap(([p, l]) => (Array.isArray(l) ? l : []).map(t => ({p, t: t.replace(/<[^>]+>/g, '')}))));`)[0];

test('1: no tip says several meals beat one dose; Bodybuilding leads with the total', assert => {
  const all = tips(SRC);
  assert.ok(all.length > 100, 'anchor: every program\'s tips: ' + all.length);
  assert.deepStrictEqual(all.filter(x => CLAIM.test(x.t)).map(x => x.p), []);
  assert.ok(all.some(x => x.p === 'bodybuilding' && x.t === NEW));
});

test('1 (sabotage): the old tip put back is caught', assert => {
  const a = '<b>Hit your daily protein total.</b> Spread protein over 3–5 meals; total daily protein matters most.';
  assert.strictEqual(SRC.split(a).length - 1, 1, 'anchor: one new tip');
  const bad = tips(SRC.replace(a, '<b>Spread protein across meals.</b> 4-5 protein-containing meals beats one huge dose for muscle protein synthesis.')).filter(x => CLAIM.test(x.t));
  assert.deepStrictEqual(bad.map(x => x.p), ['bodybuilding']);
});

run();
