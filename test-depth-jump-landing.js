'use strict';
// v3.910 (BL-182, exercise audit 2026-12-24, S2): Depth Jumps come with their
// landing drill. Depth Jump's cue says "First 4 weeks: do Drop Landing 3×5
// instead", but 18 days had no Drop Landing row to log: Athletic d4 and
// Skimboarding d6 (the audit's two), and every day-count variant of Athletic,
// Skimboarding, Wakeboarding and Kite (found by this scan).
//   1. Every day with Depth Jump, in programs, every *_STYLES constant and
//      PROGRAM_DAY_COUNT_VARIANTS, has Drop Landing (stick it) after it.
//   2. The drill is added at render time (withLandingDrill), last, keyed by
//      its name ('a-', as the accumulated accessory): the program tables are
//      unchanged and no row's position or key moves (owner 2026-12-25:
//      "Name-keyed row"; appending to the tables shifted custom rows' edits).
//   3. In a program's weeks 1-4 the Depth Jump row carries the note, only on a
//      day with the Drop Landing row; from week 5 it doesn't; a row's own note
//      is kept. renderWorkout calls the helper with the program week.
// Sabotage: make withLandingDrill add nothing and criterion 1 fails; let week 5
// through and criterion 3 fails.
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

const DRILL = runSandbox([extractConst(src, 'LANDING_DRILL'), extractFunction(src, 'withLandingDrill')], `
  const days = ${JSON.stringify(DAYS)};
  __capture.push(days.map(d => { const ex = d.names.map((name, k) => ({name, note: d.notes[k] || undefined, __srcIndex: k}));
    const out = withLandingDrill(ex); return {path: d.path, before: d.names, after: out.map(e => e.name), drill: out.filter(e => e.landingDrill).length, same: out === ex,
      prefixKept: out.slice(0, ex.length).every((e, k) => e === ex[k])}; }));`)[0];

test('criterion 1: on every day with Depth Jump (20, across programs, styles and day-count variants) the rendered day has Drop Landing after it', (assert)=>{
  assert.ok(STYLE_NAMES.includes('WATERSPORTS_STYLES') && DAYS.length > 300, 'anchor: the styles and ' + DAYS.length + ' days scanned');
  const withDj = DRILL.filter(d => d.before.includes(DJ));
  assert.strictEqual(withDj.length, 20, 'anchor: the days with Depth Jump');
  assert.deepStrictEqual(withDj.filter(d => !(d.after.indexOf(DL) > d.after.indexOf(DJ))).map(d => d.path), []);
  const added = withDj.filter(d => d.drill === 1);
  assert.strictEqual(added.length, 18, 'the 18 days without the drill gain it; the two BL-36 days keep their own');
  assert.ok(withDj.filter(d => d.drill === 0).every(d => d.same && /\.(wakeboarding|kiteAssisted)\.days\./.test(d.path)), 'the two BL-36 days are left as they are');
  assert.ok(DRILL.filter(d => !d.before.includes(DJ)).every(d => d.same), 'no other day changes');
});

test('criterion 2: the program tables are unchanged and the drill is added last, keyed by name ("a-"), so no row\'s position or key moves', (assert)=>{
  assert.strictEqual((src.match(/\{name:'Drop Landing \(stick it\)'[^\n]*BL-182/g) || []).length, 0, 'no rows appended to the tables');
  for(const d of DRILL.filter(x => x.drill)){
    assert.ok(d.prefixKept, d.path + ': every earlier row is the same object at the same place');
    assert.strictEqual(d.after[d.after.length - 1], DL, d.path);
  }
  const keys = runSandbox(['function isCustomProgramKey(){ return false; }', extractConst(src, 'LANDING_DRILL'), extractFunction(src, 'withLandingDrill'), extractFunction(src, 'slugifyExerciseName'), extractFunction(src, 'slotIdOf')], `
    const rows = withLandingDrill([{name: 'Depth Jump', __srcIndex: 0}, {name: 'Box Jump', __srcIndex: 1}, {name: 'My Curl', isCustom: true, __srcIndex: 2}]);
    __capture.push(rows.map((ex, i) => slotIdOf(ex, i)));`)[0];
  assert.deepStrictEqual(keys, [0, 1, 'c-my-curl', 'a-drop-landing-stick-it']);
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

test('review fix: the drill leaves with its Depth Jump (removed by an edit or swapped away), and has no Edit button', (assert)=>{
  const r = runSandbox([extractConst(src, 'LANDING_DRILL'), extractFunction(src, 'withLandingDrill'), extractFunction(src, 'withoutOrphanLandingDrill')], `
    const day = withLandingDrill([{name: 'Depth Jump', __srcIndex: 0}, {name: 'Box Jump', __srcIndex: 1}]);
    const removed = day.filter(e => e.name !== 'Depth Jump');
    const swapped = day.map(e => e.name === 'Depth Jump' ? {...e, name: 'Box Jump (low)', __originalName: 'Depth Jump'} : e);
    __capture.push({kept: withoutOrphanLandingDrill(day) === day, removed: withoutOrphanLandingDrill(removed).map(e => e.name), swapped: withoutOrphanLandingDrill(swapped).map(e => e.name)});`)[0];
  assert.strictEqual(r.kept, true, 'with its Depth Jump, the day is untouched');
  assert.deepStrictEqual(r.removed, ['Box Jump']);
  assert.deepStrictEqual(r.swapped, ['Box Jump (low)', 'Box Jump']);
  const rw = extractFunction(src, 'renderWorkout');
  assert.strictEqual((rw.match(/withoutOrphanLandingDrill\(applyExOverrides\(fullExercises, exOverrides\)\)/g) || []).length, 1, 'after the edits');
  assert.ok(rw.indexOf('withoutOrphanLandingDrill(renderExercises)') > rw.indexOf('applyExerciseSubs('), 'after the swaps');
  assert.ok(/ex\.landingDrill \? '' : `<button type="button" class="ex-edit-btn"/.test(rw), 'no Edit button on the drill');
});

test('review fixes: only the program\'s own Depth Jump brings the drill (not a custom row, not the user\'s own program); it is its own unit after a trailing superset; the day completes on the drill in weeks 1-4; no custom duplicate', (assert)=>{
  const r = runSandbox([extractConst(src, 'LANDING_DRILL'), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'), extractFunction(src, 'isCustomProgramKey'), extractFunction(src, 'withLandingDrill'),
    extractFunction(src, 'groupIntoUnits'), extractConst(src, 'ROUND_GROUP_KINDS'), extractFunction(src, 'parseSetCount'), extractFunction(src, 'exerciseGroups')], `
    const own = [{name: 'Depth Jump'}, {name: 'Box Jump'}];
    const customRow = withLandingDrill([{name: 'Box Jump'}, {name: 'Depth Jump', isCustom: true}], 1, 'athletic').map(e => e.name);
    const ownProgram = withLandingDrill(own, 2, CUSTOM_PROGRAM_PREFIX + 'abc').length;
    const program = withLandingDrill(own, 2, 'athletic').length;
    const sup = withLandingDrill([{name: 'Depth Jump'}, {name: 'Box Jump', superTag: 'A'}], 2, 'athletic');
    __capture.push({customRow, ownProgram, program, units: groupIntoUnits(sup).map(u => u.map(e => e.name)), groups: exerciseGroups(sup)});`)[0];
  assert.deepStrictEqual(r.customRow, ['Box Jump', 'Depth Jump'], 'a custom Depth Jump row: no drill');
  assert.strictEqual(r.ownProgram, 2, 'the user\'s own program: no drill');
  assert.strictEqual(r.program, 3, 'anchor: a built-in program gets it');
  assert.deepStrictEqual(r.units, [['Depth Jump'], ['Box Jump'], ['Drop Landing (stick it)']], 'a trailing lead-in does not take the drill as its partner');
  assert.ok(!r.groups.some(g => g.start + g.size > 2), 'no group reaches the drill');
  const rw = extractFunction(src, 'renderWorkout');
  assert.ok(/withLandingDrill\(\[\.\.\.day\.exercises, \.\.\.focusExercises, \.\.\.customExercises\][\s\S]{0,200}day\.exercises\.length, activeProgram\)/.test(rw), 'renderWorkout passes the own-row count and the program');
  assert.ok(/!!\(ex && ex\.depthJumpEarly\) && drillIdx >= 0 && !!completed\[drillIdx\]/.test(src), 'the day completes on the drill in weeks 1-4');
  assert.ok(/\(drillShown && name === LANDING_DRILL\.name\)/.test(src), 'adding a custom Drop Landing where the drill shows is refused');
});

test('criterion 3: renderWorkout adds the drill to the composed day and applies the note once, with the program week, after the ladder doses (it can\'t be driven in jsdom)', (assert)=>{
  const rw = extractFunction(src, 'renderWorkout');
  assert.strictEqual((rw.match(/let fullExercises = withLandingDrill\(\[\.\.\.day\.exercises, \.\.\.focusExercises, \.\.\.customExercises\]/g) || []).length, 1, 'the drill joins after the program, focus and custom rows');
  assert.strictEqual((rw.match(/withDepthJumpEarlyNote\(renderExercises, mesoWeek, fullExercises\)/g) || []).length, 1, 'with the planned day');
  assert.ok(rw.indexOf('withDepthJumpEarlyNote(') > rw.indexOf('ladderIntroSets('), 'after the ladder doses');
  assert.ok(rw.indexOf('withDepthJumpEarlyNote(') > rw.indexOf('applyExerciseSubs('), 'after swaps, so a swapped row gets none');
  assert.ok(rw.indexOf('withDepthJumpEarlyNote(') < rw.indexOf('ex-row-note'), 'before the rows render their note');
});

run();
