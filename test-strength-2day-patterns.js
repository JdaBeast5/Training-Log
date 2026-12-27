'use strict';
// v3.952 (BL-197, audit M1): Strength & Size's 2-day overview said "every pattern is
// trained twice a week", but the hinge appears once. It now says "squat, press and pull get
// two sessions each; the hinge gets one."
// Real: PROGRAM_DAY_COUNT_VARIANTS.strength[2] and EXERCISE_MOVE, counted by family.
//  1. Counted from the plan: squat, press and pull on 2 days each, the hinge on 1; and the
//     overview says exactly that, not "every pattern twice".
//  Sabotage: a copy of the plan with a second hinge would make the old line true and the
//  new one false (the count check catches the change).
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-strength-2day-patterns.js');
const FAMILY = {squat: 'squat', lunge: 'squat', horizontalPress: 'press', overheadPress: 'press', row: 'pull', pulldownPullup: 'pull', hinge: 'hinge'};
const count = src => runSandbox(['PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_MOVE'].map(c => extractConst(src, c)), `const F = ${JSON.stringify(FAMILY)}; const v = PROGRAM_DAY_COUNT_VARIANTS.strength[2];
  const days = {}; for(const [d, day] of Object.entries(v.days)) if(!day.rest) for(const ex of day.exercises){ const f = F[EXERCISE_MOVE[ex.name]]; if(f){ days[f] = days[f] || new Set(); days[f].add(d); } }
  __capture.push({days: Object.fromEntries(Object.entries(days).map(([k, s]) => [k, s.size])), overview: v.overview});`)[0];

test('1: squat, press and pull on 2 days, the hinge on 1; the overview says so', assert => {
  const r = count(SRC);
  assert.deepStrictEqual(r.days, {squat: 2, press: 2, pull: 2, hinge: 1});
  assert.match(r.overview, /squat, press and pull get two sessions each; the hinge gets one/);
  assert.doesNotMatch(r.overview, /every pattern/i);
});

test('1 (sabotage): a second hinge changes the count the overview is checked against', assert => {
  const day1 = "name:'Squat', sets:'3×5-8'";
  const i = SRC.indexOf(day1, SRC.indexOf("so squat, press and pull get two sessions each"));
  assert.ok(i > 0, 'anchor: Day 1 of the 2-day plan');
  const r = count(SRC.slice(0, i) + "name:'Romanian Deadlift', sets:'3×8'}, {" + SRC.slice(i));
  assert.strictEqual(r.days.hinge, 2, JSON.stringify(r.days));
});

run();
