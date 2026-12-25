'use strict';
// v3.819 (BL-140): a written routine, text in, a draft out. The real
// parseRoutineText (the [ROUTINE TEXT PARSER] block of index.html, read as
// written) runs every fixture in the exercise-auditor's set
// (planning/specs/routine-parse-fixtures.json: Notes style, spreadsheet CSV, a
// coach's email, .docx tables, Live Text, supersets, circuits, §4's safety
// context) beside the real library and matchers (exerciseInfo, EXERCISE_ALIASES,
// matchExerciseNames, matchImportName, regionsForExercise, suggestSubstitute).
// Each expected draft deep-equals, by the file's own comparison rules. It writes
// nothing: window.storage's set is never called.
// Sabotage: drop the duplicate-in-day rule, and F33 fails; let a secondary key
// match past a longer name (no prefix guard), and F28's "Jump rope" is matched.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-routine-parse.js');
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'planning/specs/routine-parse-fixtures.json'), 'utf8'));
const block = s => s.slice(s.indexOf('// [ROUTINE TEXT PARSER]'), s.indexOf('// [/ROUTINE TEXT PARSER]'));

const C = ['exerciseInfo', 'EXERCISE_ALIASES', 'EXERCISE_CANONICAL', 'EXERCISE_NAME_ALIASES', 'EXERCISE_TYPED_TOKENS' /* v3.871 (BL-163) */, 'EXERCISE_SUGGEST_LIMIT', 'EXERCISE_SUGGEST_MIN_CHARS',
  'DUMBBELL_LIFTS', 'BAR_OR_DB_LIFTS', 'BARBELL_EXERCISES', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'WARMUP_ELIGIBLE_CATEGORIES',
  'SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */,
  'EXERCISE_SUBSTITUTE_OVERRIDE', 'REGION_RELIEF'];
const F = ['exerciseNameIndex', 'canonicalExerciseName', 'matchExerciseNames', 'canonicalExName', 'buildImportNameIndex', 'importAliasFor', 'importEquipmentFits',
  'matchImportName', 'isBarbellExercise', 'regionsForExercise', 'suggestSubstitute'];
const BASE = [...C.map(c => extractConst(src, c)), ...F.map(f => extractFunction(src, f))];

function runAll(parserSrc){
  const [r] = runSandbox(BASE.concat(parserSrc), `var programs = {}, importNameIndex = null, _exNameIndex = null, __sets = 0;
    var window = {storage: {get: async () => null, set: async () => { __sets++; }, delete: async () => { __sets++; }, list: async () => ({keys: []})}};
    const FIX = ${JSON.stringify(FX.fixtures)};
    const out = FIX.map(f => ({id: f.id, got: JSON.parse(JSON.stringify(parseRoutineText(f.input, {source: f.source, context: f.context || {}})))}));
    const swaps = {};
    FIX.forEach(f => (f.expect.days || []).forEach(d => (d.items || []).forEach(it => {
      if(typeof it.swapOffer === 'string' && /^suggestSubstitute\\(/.test(it.swapOffer)){
        const r = eval(it.swapOffer.replace('activeProgram', JSON.stringify((f.context || {}).activeProgram || null)));
        swaps[it.swapOffer] = r ? (r.name || r) : null;
      }
    })));
    __capture.push({out, swaps, sets: __sets});`);
  return r;
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// The fixture file's own rule: fill defaults, deep-equal the listed keys; candidatesInclude is a subset.
function diff(fixture, got, swaps){
  const e = fixture.expect, D = FX.conventions, out = [];
  for(const k of ['schedule', 'unparsed', 'warnings']) if(!eq(got[k], e[k])) out.push(`${k}: ${JSON.stringify(got[k])}`);
  for(const k of Object.keys(D.topDefaults)) if(!eq(got[k], k in e ? e[k] : D.topDefaults[k])) out.push(`${k}: ${JSON.stringify(got[k])}`);
  if(got.days.length !== e.days.length) return out.concat(`days: ${got.days.length} for ${e.days.length}`);
  e.days.forEach((ed, i) => {
    const gd = got.days[i];
    for(const k of Object.keys(D.dayDefaults)) if(!eq(gd[k], k in ed ? ed[k] : D.dayDefaults[k])) out.push(`day ${i} ${k}: ${JSON.stringify(gd[k])}`);
    if(gd.items.length !== ed.items.length) return out.push(`day ${i}: ${gd.items.length} rows for ${ed.items.length}`);
    ed.items.forEach((ei, j) => {
      const gi = gd.items[j];
      for(const k of new Set([...Object.keys(D.rowDefaults), ...Object.keys(ei)])){
        let want = k in ei ? ei[k] : D.rowDefaults[k];
        if(k === 'swapOffer' && typeof want === 'string' && want in swaps) want = swaps[want];
        if(k === 'candidatesInclude'){ const miss = (want || []).filter(c => !(gi.candidatesInclude || []).includes(c)); if(miss.length) out.push(`${ei.text} candidates miss ${miss}`); continue; }
        const g = gi[k] === undefined && k in D.rowDefaults ? D.rowDefaults[k] : gi[k];
        if(!eq(g, want)) out.push(`${ei.text}.${k}: ${JSON.stringify(g)} (want ${JSON.stringify(want)})`);
      }
    });
  });
  return out;
}
const real = runAll(block(src));

test('every fixture in the auditor\'s set deep-equals (' + FX.fixtures.length + ' fixtures)', (assert)=>{
  assert.strictEqual(FX.fixtures.length, 37, 'anchor: the whole set');
  const bad = FX.fixtures.map(f => [f.id, diff(f, real.out.find(o => o.id === f.id).got, real.swaps)]).filter(([, d]) => d.length);
  assert.deepStrictEqual(bad, []);
});

for(const [id, what] of [['F01', 'a one-line split'], ['F14', 'spreadsheet CSV'], ['F16', 'a coach\'s email'], ['F26', 'a .docx table'], ['F04', 'A1/A2 supersets'], ['F27', 'Live Text (OCR)'], ['F36', 'the safety context']]){
  test(`${id}: ${what}`, (assert)=>{
    const f = FX.fixtures.find(x => x.id === id);
    assert.deepStrictEqual(diff(f, real.out.find(o => o.id === id).got, real.swaps), []);
  });
}

test('a line with no lift is kept out of the days (unparsed, ignored or a plan note), and nothing is written', (assert)=>{
  const f34 = real.out.find(o => o.id === 'F34').got;
  assert.deepStrictEqual(f34.unparsed, ['whatever feels good', '???']);
  assert.ok(!f34.days.some(d => d.items.some(r => /whatever|\?\?\?/.test(r.text))));
  const f16 = real.out.find(o => o.id === 'F16').got;
  assert.ok(f16.ignored.includes('Hi Sam,') && f16.planNotes.length === 2);
  assert.strictEqual(real.sets, 0, 'window.storage.set and delete were never called');
  assert.ok(!/window\.storage|localStorage/.test(block(src)), 'the parser never touches storage');
});

test('sabotage: dropping the duplicate-in-day rule fails F33; a secondary key without its prefix guard matches F28\'s "Jump rope"', (assert)=>{
  const dupe = "    if(same){";
  assert.strictEqual(block(src).split(dupe).length - 1, 1, 'anchor: one patch site');
  const r1 = runAll(block(src).replace(dupe, '    if(false && same){'));
  assert.ok(diff(FX.fixtures.find(f => f.id === 'F33'), r1.out.find(o => o.id === 'F33').got, r1.swaps).length > 0, 'F33 fails');
  const guard = "&& !idx.keys.some(([k, n]) => k !== key && k.startsWith(key) && n !== idx.secondary.get(key))";
  assert.strictEqual(block(src).split(guard).length - 1, 1, 'anchor: one patch site');
  const r2 = runAll(block(src).replace(guard, ''));
  const jr = r2.out.find(o => o.id === 'F28').got.days[0].items.find(r => r.text === 'Jump rope');
  assert.strictEqual(jr.status, 'matched', 'without the guard "Jump rope" is wrongly matched');
  assert.ok(diff(FX.fixtures.find(f => f.id === 'F28'), r2.out.find(o => o.id === 'F28').got, r2.swaps).length > 0, 'F28 fails');
});

// Review fixes (v3.819): each a real parse of the line that went wrong.
function parse(inputs, prelude = '', options = {}){
  const [r] = runSandbox(BASE.concat(block(src)), `var programs = {}, importNameIndex = null, _exNameIndex = null; ${prelude}
    __capture.push(${JSON.stringify(inputs)}.map(t => JSON.parse(JSON.stringify(parseRoutineText(t, ${JSON.stringify(options)})))));`);
  return r;
}
const row0 = r => r.days[0] && r.days[0].items[0];
test('review fixes: share text with reps alone, a .5 load, "Circuit: 3 rounds", 225#, OCR 135lb, a rest with no unit', (assert)=>{
  const [share, half, circ, hash, rest] = parse(['Bench Press\nSet 1: 10 reps\nSet 2: 8 reps', 'DB Curl 3x10 @ 22.5', 'Circuit: 3 rounds\n10 Burpees\n15 Push-ups', 'Squat 3x5 225#', 'Squat 3x5 rest 90\nBench Press 3x5 rest 2']);
  assert.strictEqual(row0(share).match, 'Bench Press'); assert.strictEqual(row0(share).sets, '2×8-10'); assert.strictEqual(row0(share).load, null);
  assert.strictEqual(row0(half).effort, null); assert.deepStrictEqual(row0(half).load, {kind: 'weight', value: 22.5, unit: null});
  assert.deepStrictEqual(circ.days[0].items.map(r => [r.sets, r.group && r.group.rounds]), [['3×10', 3], ['3×15', 3]]);
  assert.strictEqual(row0(hash).text, 'Squat'); assert.deepStrictEqual(row0(hash).load, {kind: 'weight', value: 225, unit: 'lb'});
  assert.deepStrictEqual(rest.days[0].items.map(r => [r.rest, r.review.includes('rest')]), [[90, true], [120, true]]);
  const [ocr] = parse(['Squat 3x5 135lb'], '', {source: 'ocr'});
  assert.strictEqual(row0(ocr).text, 'Squat'); assert.deepStrictEqual(row0(ocr).load, {kind: 'weight', value: 135, unit: 'lb'});
});
test('review fixes: a CSV keeps its columns past a blank line; a duplicate whose name was rebuilt gets its own sets as the note', (assert)=>{
  const [csv, dup] = parse(['Day,Exercise,Sets,Reps\nA,Squat,3,5\n\nB,Bench Press,3,8', 'Bench Press 3×5 paused\nBench Press 2×10']);
  assert.deepStrictEqual(csv.days.map(d => [d.label, d.items.map(r => r.match)]), [['A', ['Squat']], ['B', ['Bench Press']]]);
  assert.deepStrictEqual(csv.unparsed, []);
  assert.ok(/Then 2×10$/.test(dup.days[0].items[0].note), dup.days[0].items[0].note);
});
test('review fixes (§3.1): no two library names share a compare key; a planted pair is both probable, both offered; a match with no library entry is REGION_UNKNOWN', (assert)=>{
  const [[clean, planted]] = runSandbox(BASE.concat(block(src)), `var programs = {}, importNameIndex = null, _exNameIndex = null;
    const a = rtBuildIndex(); const clean = [...a.collisions.keys()];
    exerciseInfo['Back Squats'] = exerciseInfo['Back Squat']; rtBuildIndex();
    __capture.push([clean, rtResolveName('Back Squat')]);`);
  assert.deepStrictEqual(clean, []);
  assert.deepStrictEqual(planted, {status: 'probable', match: 'Back Squat', candidates: ['Back Squat', 'Back Squats']});
  const [noInfo] = parse(['Mystery Lift 3x5'], `const __mm = matchExerciseNames; matchExerciseNames = (q, n) => /mystery/i.test(q) ? ['Mystery Lift'] : __mm(q, n);`, {context: {restingRegions: ['Knee']}});
  assert.strictEqual(row0(noInfo).match, 'Mystery Lift');
  assert.ok(row0(noInfo).flags.includes('REGION_UNKNOWN'));
});

// v3.871 (BL-163): the builder search leads with alias lifts and knows kb/bw; the parser's
// search ({plain: true}) doesn't, so these import rows resolve as they did before.
test('BL-163 review: "Lunges", "Bike" and "BW" resolve on import as they did before the typed-search aliases', (assert)=>{
  const [r] = runSandbox(BASE.concat(block(src)), `var programs = {}, importNameIndex = null, _exNameIndex = null; rtBuildIndex();
    __capture.push(['Lunges', 'Bike', 'BW'].map(t => rtResolveName(t)));`);
  assert.deepStrictEqual([r[0].status, r[0].match], ['probable', 'Sandbag Lunges'], JSON.stringify(r[0]));
  assert.deepStrictEqual([r[1].status, r[1].match], ['probable', 'Sprint Intervals (Bike)'], JSON.stringify(r[1]));
  assert.deepStrictEqual([r[2].status, r[2].match, r[2].candidates], ['unrecognised', null, []], JSON.stringify(r[2]));
});

run();