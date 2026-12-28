'use strict';
// v3.957 (BL-204, audit M8): Hot Yoga's day notes stated a mechanism as fact: "Heat makes
// muscles feel looser than the ligaments underneath are, which is when overstretching injuries
// happen" and "static holds in heat give overstretched ligaments longer to get hurt". A 2025
// systematic review found no such injury signal (Willmott et al. 2025). Both now state the
// caution: "Heat can make you feel more flexible than usual; stay inside your normal range."
// Real: YOGA_STYLES and PROGRAM_DAY_COUNT_VARIANTS (every yoga line, walked).
//  1. No yoga line names ligaments or an overstretching injury; the 6 flow notes and 4
//     slow-day notes carry the caution, and the 4 Yin notes (review) the same idea.
//  Sabotage: one old note put back is caught.
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-hot-yoga-caution.js');
const MECH = /ligament|overstretching injur/i;
const NEW_A = 'Heat can make you feel more flexible than usual; stay inside your normal range.';
const NEW_B = 'Heat can make you feel more flexible than usual, so keep each hold inside your normal range.';
const lines = src => runSandbox(['YOGA_STYLES', 'PROGRAM_DAY_COUNT_VARIANTS'].map(c => extractConst(src, c)), `const out = [];
  const walk = (o, at) => { if(!o || typeof o !== 'object') return; for(const [k, v] of Object.entries(o)){ if(typeof v === 'string') out.push({at: at + '.' + k, t: v}); else walk(v, at + '.' + k); } };
  walk(YOGA_STYLES, 'yoga'); walk(PROGRAM_DAY_COUNT_VARIANTS.yoga, 'yoga.variants');
  __capture.push(out);`)[0];

test('1: no yoga line names the ligament mechanism; the notes carry the caution', assert => {
  const all = lines(SRC);
  assert.ok(all.length > 100, 'anchor: the yoga lines: ' + all.length);
  assert.deepStrictEqual(all.filter(x => MECH.test(x.t)).map(x => x.at), []);
  assert.strictEqual(all.filter(x => x.t === NEW_A).length, 6, 'the six flow-day notes');
  assert.strictEqual(all.filter(x => x.t.endsWith(NEW_B)).length, 4, 'the four slow-day notes');
  assert.strictEqual(all.filter(x => /yin holds feel easier to push too far in full heat/.test(x.t)).length, 4, 'the four Yin notes');
});

test('1 (sabotage): one old note put back is caught', assert => {
  const bad = lines(SRC.replace(NEW_A, 'Heat makes muscles feel looser than the ligaments underneath are, which is when overstretching injuries happen. Stay inside your normal range.')).filter(x => MECH.test(x.t));
  assert.strictEqual(bad.length, 1, JSON.stringify(bad.map(x => x.at)));
});

run();
