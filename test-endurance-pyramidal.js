'use strict';
// v3.946 (BL-192, audit O1): Road cycling, Running and Swimming each called themselves
// "polarized" while their weeks hold threshold work (FTP intervals, a tempo run, a
// threshold swim). By time in zone they are pyramidal: mostly easy, some threshold, a
// little very hard. The overviews now say so; day-count variants that cited "the
// polarized model" say "mostly easy" instead.
// Real: every overview and short line in programs, PROGRAM_DAY_COUNT_VARIANTS and the
// *_STYLES tables (walked, so a nested variant is never missed).
//  1. No program, style or variant overview or short line says polarized.
//  2. Road, Running and Swimming describe the mix (pyramidal or mostly easy).
//  3. (review) No "About this program" intro in PROGRAM_SOURCES or STYLE_SOURCES
//     (content-citations.js) says polarized either; Running's names the pyramidal week.
//  Sabotage: one old line put back is caught.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-endurance-pyramidal.js');
const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'MEDICAL_STYLES', 'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'YOGA_STYLES'];
const lines = src => runSandbox(TABLES.map(t => extractConst(src, t)), `const out = [];
  const walk = (o, at) => { if(!o || typeof o !== 'object') return; for(const [k, v] of Object.entries(o)){
    if((k === 'overview' || k === 'short') && typeof v === 'string') out.push({at: at + '.' + k, text: v}); else walk(v, at + '.' + k); } };
  ${JSON.stringify(TABLES)}.forEach(t => walk(eval(t), t));
  __capture.push(out);`)[0];

const NOW = lines(SRC);
const find = (at) => NOW.find(l => l.at === at);

test('1: no overview or short line says polarized', assert => {
  assert.ok(NOW.length > 200, 'anchor: the walk reads the tables: ' + NOW.length);
  const bad = NOW.filter(l => /polariz/i.test(l.text));
  assert.deepStrictEqual(bad.map(l => l.at), []);
});

test('2: Road, Running and Swimming describe the mix', assert => {
  assert.match(find('CYCLING_STYLES.road.overview').text, /pyramidal mix \(lots of easy riding, some threshold, a little very hard\), which suits most non-elite riders/);
  assert.doesNotMatch(find('CYCLING_STYLES.road.overview').text, /doesn't adjust for yet/, 'the old contradicting nuance is gone');
  assert.match(find('programs.running.overview').text, /^Pyramidal running: mostly easy miles/);
  assert.match(find('programs.swimming.overview').text, /^Pyramidal pool training \(mostly easy, some threshold, a little very hard\)/);
  assert.match(find('programs.swimming.short').text, /^Mostly easy pool training/);
});

test('1 (sabotage): one old line put back is caught', assert => {
  const now = "overview: 'Pyramidal running: mostly easy miles, two hard sessions";
  assert.strictEqual(SRC.split(now).length - 1, 1, 'anchor: one running overview');
  const bad = lines(SRC.replace(now, "overview: 'Polarized running: mostly easy miles, two hard sessions")).filter(l => /polariz/i.test(l.text));
  assert.deepStrictEqual(bad.map(l => l.at), ['programs.running.overview']);
});

test('3: no About this program intro says polarized', assert => {
  const cites = fs.readFileSync(path.join(__dirname, 'content-citations.js'), 'utf8');
  const [intros] = runSandbox(['PROGRAM_SOURCES', 'STYLE_SOURCES'].map(c => extractConst(cites, c)),
    `__capture.push([['PROGRAM_SOURCES', PROGRAM_SOURCES], ['STYLE_SOURCES', STYLE_SOURCES]].flatMap(([t, o]) => Object.entries(o).filter(([, v]) => v && typeof v.intro === 'string').map(([k, v]) => ({at: t + '.' + k, text: v.intro}))));`);
  assert.ok(intros.length > 40, 'anchor: the intros are read: ' + intros.length);
  assert.deepStrictEqual(intros.filter(i => /polariz/i.test(i.text)).map(i => i.at), []);
  assert.match(intros.find(i => i.at === 'PROGRAM_SOURCES.running').text, /a pyramidal week \(mostly easy, some threshold, a little very hard\)/);
});

run();
