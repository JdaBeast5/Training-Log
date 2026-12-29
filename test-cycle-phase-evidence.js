'use strict';
// v3.945 (BL-190, audit W7): BL-13 fixed the cycle cards' Training lines, but the
// follicular physical line still said "the best window for recovery ... best strength"
// and the ovulation one "peak strength and power output". Both now say what the
// research shows (no reliable phase effect on strength or recovery), and the follicular
// nutrition line drops its weakly supported carbohydrate claim.
// Real: CYCLE_PHASES rendered by the real buildPhaseCardHtml in jsdom.
//  1. No card claims a phase is best, or peaks, for strength or recovery; the two new
//     lines render; the ACL-laxity note is kept on ovulation.
//  Sabotage: the old lines are caught by the same check.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-cycle-phase-evidence.js');
const CLAIM = /best window|best (?:strength|recovery)|best for (?:strength|recovery)|peak strength|carbohydrates efficiently/i;
const FOLLICULAR = 'Energy often feels better once bleeding ends, though research finds no reliable phase effect on strength or recovery.';
const OVULATION = "Some people feel strong here; research doesn't show a reliable strength peak. A small rise in ligament laxity has been reported around this window.";

function cards(src){
  const { window } = runJsdom('<div id="host"></div>', '', [extractConst(src, 'CYCLE_PHASES'), extractFunction(src, 'buildPhaseCardHtml')]);
  const host = window.document.getElementById('host');
  return Array.from(window.eval('CYCLE_PHASES'), p => { host.innerHTML = window.buildPhaseCardHtml(p, false); return {key: p.key, text: host.textContent}; });
}

test('1: no cycle card claims a best or peak phase for strength or recovery', assert => {
  const c = cards(SRC);
  assert.deepStrictEqual([...c.map(x => String(x.key))], ['menstrual', 'follicular', 'ovulation', 'luteal']);
  for(const {key, text} of c) assert.doesNotMatch(text, CLAIM, key);
  assert.ok(c[1].text.includes(FOLLICULAR), 'the follicular line renders');
  assert.ok(c[2].text.includes(OVULATION), 'the ovulation line renders, with the laxity note');
});

test('1 (sabotage): the old lines are caught', assert => {
  const old = SRC
    .replace(FOLLICULAR, 'Often the best window for recovery and tissue repair — many report their best strength, endurance, and energy here.')
    .replace(OVULATION.replace("doesn't", "doesn\\'t"), 'Often peak strength and power output for many — but research also shows a small, real increase in ligament laxity (notably ACL) around this window.');
  assert.notStrictEqual(old, SRC, 'anchor: the sabotage changed the source');
  const c = cards(old);
  assert.match(c[1].text, CLAIM, 'follicular');
  assert.match(c[2].text, CLAIM, 'ovulation');
});

run();
