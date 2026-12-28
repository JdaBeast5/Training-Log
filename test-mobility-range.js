'use strict';
// v3.961 (BL-208, audit M12): Mobility & Flexibility said its holds were "held long enough to
// change tissue". Range gains from stretching come mostly from tolerating the stretch, not a
// change in the tissue. The overview, the About this program intro and its source line now
// say "held long enough to improve your range".
// Real: programs.mobility (index.html) and PROGRAM_SOURCES.mobility (content-citations.js).
//  1. Neither says "change tissue"; both say "improve your range".
//  Sabotage: the old overview put back is caught.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const CITES = fs.readFileSync(path.join(__dirname, 'content-citations.js'), 'utf8');
const { test, run } = makeRunner('test-mobility-range.js');
const OLD = /change tissue/i;
const lines = (src, cites) => {
  const [p] = runSandbox([extractConst(src, 'programs')], `__capture.push({short: programs.mobility.short, overview: programs.mobility.overview});`);
  const [c] = runSandbox([extractConst(cites, 'PROGRAM_SOURCES')], `__capture.push({intro: PROGRAM_SOURCES.mobility.intro, primary: PROGRAM_SOURCES.mobility.primary});`);
  return {...p, ...c};
};

test('1: no Mobility line says "change tissue"; they say "improve your range"', assert => {
  const l = lines(SRC, CITES);
  assert.ok(l.overview && l.intro, 'anchor: the lines are read');
  assert.deepStrictEqual(Object.entries(l).filter(([, v]) => OLD.test(v || '')).map(([k]) => k), []);
  assert.match(l.overview, /held long enough to improve your range/);
  assert.match(l.intro, /held long enough to improve your range/);
});

test('1 (sabotage): the old overview put back is caught', assert => {
  const a = 'held long enough to improve your range, plus a full-body flow';
  assert.strictEqual(SRC.split(a).length - 1, 1, 'anchor: one overview');
  const l = lines(SRC.replace(a, 'held long enough to change tissue, plus a full-body flow'), CITES);
  assert.match(l.overview, OLD);
});

run();
