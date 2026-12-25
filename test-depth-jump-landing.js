'use strict';
// v3.910 (BL-182, exercise audit 2026-12-24, S2): Depth Jumps come with their
// landing drill. Depth Jump's cue says "First 4 weeks: do Drop Landing 3×5
// instead", but 18 days had no Drop Landing row to log: Athletic d4 and
// Skimboarding d6 (the audit's two), and every day-count variant of Athletic,
// Skimboarding, Wakeboarding and Kite (found by this scan).
//   1. Every day with Depth Jump, in programs, every *_STYLES constant and
//      PROGRAM_DAY_COUNT_VARIANTS, has Drop Landing (stick it) after it.
//   2. The 18 new rows are appended (the day's last row), so no existing row
//      moves and no history key changes.
//   3. In a program's weeks 1-4 the Depth Jump row carries the note, only on a
//      day with the Drop Landing row; from week 5 it doesn't; a row's own note
//      is kept. renderWorkout calls the helper with the program week.
// Sabotage: drop one appended row and criterion 1 fails; let week 5 through and
// criterion 3 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-depth-jump-landing.js');

const STYLE_NAMES = [...src.matchAll(/^const ([A-Z_]+_STYLES) = \{/gm)].map(m => m[1]);
const DAYS = runSandbox([extractConst(src, 'programs'), ...STYLE_NAMES.map(n => extractConst(src, n)), extractConst(src, 'PROGRAM_DAY_COUNT_VARIANTS')], `
  const out = []; const seen = new Set();
  function walk(o, path){ if(!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    if(Array.isArray(o.exercises)){ out.push({path, names: o.exercises.map(e => e && e.name), notes: o.exercises.map(e => e && e.note || null)}); return; }
    for(const k of Object.keys(o)) walk(o[k], path + '.' + k); }
  walk({programs, ${STYLE_NAMES.map(n => n + ':' + n).join(',')}, PROGRAM_DAY_COUNT_VARIANTS}, '');
  __capture.push(out);`)[0];
const DJ = 'Depth Jump', DL = 'Drop Landing (stick it)';

test('criterion 1: every day with Depth Jump has Drop Landing after it (20 days, across programs, styles and day-count variants)', (assert)=>{
  assert.ok(STYLE_NAMES.includes('WATERSPORTS_STYLES') && DAYS.length > 300, 'anchor: the styles and ' + DAYS.length + ' days scanned');
  const withDj = DAYS.filter(d => d.names.includes(DJ));
  assert.strictEqual(withDj.length, 20, 'anchor: the days with Depth Jump');
  const missing = withDj.filter(d => !(d.names.indexOf(DL) > d.names.indexOf(DJ))).map(d => d.path);
  assert.deepStrictEqual(missing, []);
});

test('criterion 2: on the 18 days that gained it, Drop Landing is the last row and appears once (appended, so no row moved)', (assert)=>{
  const gained = DAYS.filter(d => d.names.includes(DJ) && !/\.(wakeboarding|kiteAssisted)\.days\./.test(d.path));
  assert.strictEqual(gained.length, 18, 'anchor: the 18 (the two BL-36 days end with it already)');
  for(const d of gained){
    assert.strictEqual(d.names[d.names.length - 1], DL, d.path);
    assert.strictEqual(d.names.filter(n => n === DL).length, 1, d.path);
  }
  const appended = (src.match(/\{name:'Drop Landing \(stick it\)', sets:'3×5', noWeight:true\}, \/\/ v3\.910 \(BL-182/g) || []).length;
  assert.strictEqual(appended, 18, 'the 18 source rows');
});

const NOTE = runSandbox([extractConst(src, 'DEPTH_JUMP_EARLY_WEEKS'), extractConst(src, 'DEPTH_JUMP_EARLY_NOTE'), extractFunction(src, 'withDepthJumpEarlyNote')], `__capture.push(DEPTH_JUMP_EARLY_NOTE);`)[0];
const noteFor = (exs, week, planned) => runSandbox([extractConst(src, 'DEPTH_JUMP_EARLY_WEEKS'), extractConst(src, 'DEPTH_JUMP_EARLY_NOTE'), extractConst(src, 'DEPTH_JUMP_EARLY_NOTE_TRIMMED'), extractFunction(src, 'withDepthJumpEarlyNote')],
  `__capture.push(withDepthJumpEarlyNote(${JSON.stringify(exs)}, ${week}${planned ? ', ' + JSON.stringify(planned) : ''}).map(e => e.note || null));`)[0];

test('criterion 3: weeks 1-4 put the note on the Depth Jump row of a day with the drill; week 5 and a day without it do not; a row\'s own note is kept', (assert)=>{
  assert.strictEqual(NOTE, 'Weeks 1–4: do the Drop Landing at the end of today instead of this.');
  const day = [{name: DJ, sets: '4×5'}, {name: 'Box Jump', sets: '3×3'}, {name: DL, sets: '3×5'}];
  for(const w of [1, 2, 3, 4]) assert.deepStrictEqual(noteFor(day, w), [NOTE, null, null], 'week ' + w);
  for(const w of [5, 9, 0]) assert.deepStrictEqual(noteFor(day, w), [null, null, null], 'week ' + w);
  assert.deepStrictEqual(noteFor([{name: DJ, sets: '3×5'}, {name: 'Box Jump', sets: '3×3'}], 2), [null, null], 'no drill on the day: no note');
  assert.deepStrictEqual(noteFor([{name: DJ, sets: '3×5', note: 'EMOM 10 min'}, {name: DL, sets: '3×5'}], 2), ['EMOM 10 min', null], 'its own note is kept');
  assert.deepStrictEqual(noteFor([{name: 'Box Jump', sets: '3×3', __originalName: DJ}, {name: DL, sets: '3×5'}], 2), [null, null], 'swapped away: no note');
});

test('review fix: a shorter session that trimmed the drill still gets the note, naming the drill in full', (assert)=>{
  const planned = [{name: DJ, sets: '4×5'}, {name: 'Box Jump', sets: '3×3'}, {name: DL, sets: '3×5'}];
  assert.deepStrictEqual(noteFor(planned.slice(0, 2), 2, planned), ['Weeks 1–4: do 3×5 Drop Landings (stick it) instead of this.', null]);
  assert.deepStrictEqual(noteFor(planned.slice(0, 2), 5, planned), [null, null], 'not from week 5');
  assert.deepStrictEqual(noteFor(planned, 2, planned)[0], NOTE, 'not trimmed: the short note');
});

test('criterion 3: renderWorkout applies it once, with the program week, after the ladder doses (it can\'t be driven in jsdom)', (assert)=>{
  const rw = extractFunction(src, 'renderWorkout');
  assert.strictEqual((rw.match(/withDepthJumpEarlyNote\(renderExercises, mesoWeek, fullExercises\)/g) || []).length, 1, 'with the planned day');
  assert.ok(rw.indexOf('withDepthJumpEarlyNote(') > rw.indexOf('ladderIntroSets('), 'after the ladder doses');
  assert.ok(rw.indexOf('withDepthJumpEarlyNote(') > rw.indexOf('applyExerciseSubs('), 'after swaps, so a swapped row gets none');
  assert.ok(rw.indexOf('withDepthJumpEarlyNote(') < rw.indexOf('ex-row-note'), 'before the rows render their note');
});

run();
