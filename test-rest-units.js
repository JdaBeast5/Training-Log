'use strict';
// v3.556 (BL-14, audit M-1): unit-aware rest times. getRepRangeTier no longer
// reads "6×2min" or "6×40yd" as reps; getDefaultRestSeconds has a unit branch
// (rounds 60 s, jump rope 45 s, short sprints 120 s, max holds 120 s,
// intervals 90 s); the endurance tier rests 120 s (compound) / 75 s
// (isolation). getRestReasonLabel names the same branch.
//
// Real invocation: the real getRepRangeTier, prescriptionCount, restUnitKind,
// getDefaultRestSeconds and getRestReasonLabel with the real exerciseInfo.
//
// Sabotage: drop the unit guard in getRepRangeTier and the tier case fails.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-rest-units.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const CHUNKS = [INFO, ...['WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount' /* v3.713 (BL-99) */, 'getDefaultRestSeconds', 'getRestReasonLabel'].map(f => extractFunction(src, f))];
const rest = (cases) => runSandbox(CHUNKS, `__capture.push(${JSON.stringify(cases)}.map(([name, sets]) => ({sec: getDefaultRestSeconds({name, sets}), label: getRestReasonLabel({name, sets}), tier: getRepRangeTier(sets)})));`)[0];

const CASES = [
  ['Heavy Bag — Jab-Cross Combos', '6×2min rounds', 60, 'Rounds · short reset'],
  ['Sprint Intervals', '6×40yd', 120, 'Sprints · near-full recovery'],
  ['Front Lever Hold', '5×10s', 120, 'Max holds · near-full recovery'],
  ['Rowing Machine Intervals', '6×500m', 90, 'Intervals · partial recovery'],
  ['Leg Press', '3×12-15', 120, 'Endurance range · compound'],
  ['Lateral Raise', '3×15-20', 75, 'Endurance range · isolation'],
  ['Back Squat', '5×5', 240, 'Strength range · low reps'],
  ['Jump Rope — Basic Bounce', '5×60s', 45, 'Jump rope · short reset'],
];

test('acceptance: each case\'s rest, and its label naming the same branch', (assert)=>{
  const r = rest(CASES.map(c => [c[0], c[1]]));
  CASES.forEach(([name, sets, sec, label], i) => {
    assert.strictEqual(r[i].sec, sec, `${name} ${sets}`);
    assert.strictEqual(r[i].label, label, `${name} ${sets} label`);
  });
  assert.strictEqual(new Set(r.map(x => x.label)).size, CASES.length, 'one distinct label per branch');
});

test('getRepRangeTier gives no tier to time, distance or counted units, and keeps reps', (assert)=>{
  const r = rest([['x', '6×2min'], ['x', '6×40yd'], ['x', '5×10s'], ['x', '3×10 steps'], ['x', '8×1.5min rounds'], ['x', '5×5'], ['x', '3×8/leg'], ['x', '4×8 reps'], ['x', '3×12-15']]);
  assert.deepStrictEqual(r.map(x => x.tier), [null, null, null, null, null, 'strength', 'hypertrophy', 'hypertrophy', 'endurance']);
});

test('hypertrophy rest is unchanged (150 s compound, 90 s isolation)', (assert)=>{
  const r = rest([['Barbell Row', '4×6-8'], ['Bicep Curl', '3×10-12']]);
  assert.deepStrictEqual(r.map(x => x.sec), [150, 90]);
});

// ---- v3.713 (BL-99): Tabata rests 10 s, and cardio never reads "Hypertrophy" ----
const B99 = [...CHUNKS.slice(0, CHUNKS.length - 5), extractFunction(src, 'parseSetCount'), extractFunction(src, 'cardioRestKind'),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'getDefaultRestSeconds', 'getRestReasonLabel'].map(f => extractFunction(src, f))];
const r99 = (cases) => runSandbox(B99, `__capture.push(${JSON.stringify(cases)}.map(ex => ({sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex)})));`)[0];

test('BL-99 criterion 1: the Tabata rests 10 s, written as 8 rounds or as 8×20s', (assert)=>{
  const r = r99([{name: 'Jump Rope — Tabata Intervals', sets: '8 rounds', noWeight: true}, {name: 'Jump Rope — Tabata Intervals', sets: '8×20s', noWeight: true}]);
  for(const x of r) assert.deepStrictEqual(x, {sec: 10, label: 'Tabata · 10 s between rounds'});
});

test('BL-99 criterion 2: a jog is continuous cardio, burpees are conditioning; both still 90 s', (assert)=>{
  const [jog, burpees] = r99([{name: 'Warm-up Jog', sets: '10 min'}, {name: 'Burpees', sets: '4×10'}]);
  assert.deepStrictEqual(jog, {sec: 90, label: 'Continuous cardio · move on when ready'});
  assert.deepStrictEqual(burpees, {sec: 90, label: 'Conditioning · partial recovery'});
});

test('BL-99 criterion 4: lifting rows are unchanged', (assert)=>{
  const [bench, raise] = r99([{name: 'Bench Press', sets: '4×6-8'}, {name: 'Lateral Raise', sets: '3×12-15'}]);
  assert.deepStrictEqual(bench, {sec: 150, label: 'Hypertrophy · compound'});
  assert.strictEqual(raise.sec, 75);
});

test('BL-99 criterion 3 (the sweep): no cardio row reads "Hypertrophy"; every row keeps its seconds but the Tabata rows', (assert)=>{
  // "Before": the real restUnitKind with BL-99's two hooks taken out (as v3.712 ran it).
  const before = extractFunction(src, 'restUnitKind').replace("if(/tabata/i.test(name)) return 'tabata';", '').replace(/cardioRestKind\(ex\)/g, 'null');
  assert.notStrictEqual(before, extractFunction(src, 'restUnitKind'), 'anchor: the hooks were found');
  const TABLES = ['programs', 'MEDICAL_STYLES', 'YOGA_STYLES', 'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'PROGRAM_DAY_COUNT_VARIANTS'].map(c => extractConst(src, c));
  const run = (fn) => runSandbox([...TABLES, ...B99.slice(0, -5), ...['prescriptionCount', 'getRepRangeTier'].map(f => extractFunction(src, f)), fn,
    ...['getDefaultRestSeconds', 'getRestReasonLabel'].map(f => extractFunction(src, f)), `var EXERCISE_MOVE = undefined;`], `
    const rows = []; const walk = (o) => { if(!o || typeof o !== 'object') return; if(Array.isArray(o.exercises)) o.exercises.forEach(e => e && e.name && rows.push(e)); for(const v of Object.values(o)) if(v && typeof v === 'object') walk(v); };
    for(const t of [programs, MEDICAL_STYLES, YOGA_STYLES, COMBAT_STYLES, CYCLING_STYLES, WATERSPORTS_STYLES, PROGRAM_DAY_COUNT_VARIANTS]) walk(t);
    __capture.push(rows.map(e => ({name: e.name, sets: e.sets, cat: (exerciseInfo[e.name] || {}).category || null, sec: getDefaultRestSeconds(e), label: getRestReasonLabel(e)})));`)[0];
  const now = run(extractFunction(src, 'restUnitKind')), then = run(before);
  assert.strictEqual(now.length, then.length);
  assert.ok(now.length > 2000, `rows walked (${now.length})`);
  const hyp = now.filter(r => r.cat === 'cardio' && /^Hypertrophy/.test(r.label));
  assert.deepStrictEqual(hyp.map(r => r.name + ' ' + r.sets), [], 'cardio rows labelled Hypertrophy');
  const wasHyp = then.filter(r => r.cat === 'cardio' && /^Hypertrophy/.test(r.label)).length;
  assert.ok(wasHyp >= 300, `the fix reaches the cardio rows it was written for (${wasHyp} before)`);
  const moved = now.map((r, i) => r.sec !== then[i].sec ? `${r.name} ${r.sets}: ${then[i].sec} -> ${r.sec}` : null).filter(Boolean);
  assert.ok(moved.length > 0 && moved.every(m => /Tabata/i.test(m) && /-> 10$/.test(m)), moved.join(' | '));
});

test('BL-99 criterion 5: each new label has its tip', (assert)=>{
  const [r] = runSandbox([extractConst(src, 'REST_TIER_TIPS')], `__capture.push(REST_TIER_TIPS);`);
  for(const l of ['Tabata · 10 s between rounds', 'Continuous cardio · move on when ready', 'Conditioning · partial recovery']) assert.ok(r[l] && r[l].length > 20, l);
  assert.match(r['Tabata · 10 s between rounds'], /Tabata 1996/);
});

// v3.785 (BL-123): grappling drills reset briefly: rep drills 60 s "Technique
// drill", timed rounds 60 s "Rounds". Sabotage: drop the restUnitKind rule,
// and the takedown rests 240 s and the stand-up 90 s.
test('BL-123: a takedown 5×5 and a stand-up 3×6/side rest 60 s as a technique drill; positional sparring rounds 60 s as rounds', (assert)=>{
  const r = runSandbox(CHUNKS, `__capture.push([{name: 'Double Leg Takedown', sets: '5×5', noWeight: true}, {name: 'Technical Stand-up', sets: '3×6/side', noWeight: true},
    {name: 'Positional Sparring (Guard Retention)', sets: '6×3min rounds', noWeight: true}].map(ex => ({sec: getDefaultRestSeconds(ex), label: getRestReasonLabel(ex)})));`)[0];
  assert.deepStrictEqual(r[0], {sec: 60, label: 'Technique drill · short reset'});
  assert.strictEqual(r[1].sec, 60);
  assert.deepStrictEqual(r[2], {sec: 60, label: 'Rounds · short reset'});
});

run();
