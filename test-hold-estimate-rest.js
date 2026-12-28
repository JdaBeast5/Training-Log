'use strict';
// v3.966 (BL-207c, from BL-207's review): parseEstimatedMinutes' seconds branch
// counted 45 s between holds, but the rest timer gives max holds (restUnitKind
// 'hold': pull, push and shoulder holds such as Front Lever Hold 5×10s) 120 s.
// BL-202 and BL-207 fixed the hangboard rows and the L-sits; now every row the
// timer treats as a max hold estimates the timer's rest (getDefaultRestSeconds).
// Real: restUnitKind, getDefaultRestSeconds, parseEstimatedMinutes and the
// program tables (every row, walked), against the code without the change.
//  1. Front Lever Hold 5×10s: 50 s of work plus 4 rests of 2 min.
//  2. Every row whose estimate changes is a max hold, and now counts the timer's
//     rest; yoga, stretch and other timed holds keep 45 s.
//  3. On a clinical program the estimate follows the clinical timer.
// Sabotage: without the change, Front Lever Hold counts 4 rests of 45 s.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-hold-estimate-rest.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const SITE = " || restUnitKind(ex) === 'hold'";
if(SRC.split(SITE).length !== 2) throw new Error('anchor: the BL-207c check, once');
const without = src => src.replace(SITE, '');
const run1 = (src, program, body) => runSandbox([`var activeProgram = '${program}';`, INFO,
  ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT', 'PIKE_PRESS_NAME', 'HARD_CORE_NAME', 'ISOLATION_BY_NAME', 'COMPOUND_CATEGORIES'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds', 'getDefaultRestSeconds', 'getRestReasonLabel',
    'parseEstimatedMinutes', 'clinicalRestKind', 'rowRestSeconds'].map(f => extractFunction(src, f))], body)[0];
const sweep = src => run1(src, 'calisthenics', `const out = []; const seen = new Set();
  const walk = o => { if(!o || typeof o !== 'object') return; if(Array.isArray(o.exercises)) for(const ex of o.exercises){ if(!ex || !ex.name || typeof ex.sets !== 'string') continue; const k = ex.name + '|' + ex.sets; if(seen.has(k)) continue; seen.add(k);
    out.push({name: ex.name, sets: ex.sets, kind: restUnitKind(ex), sec: getDefaultRestSeconds(ex), est: parseEstimatedMinutes(ex)}); }
    for(const [k, v] of Object.entries(o)) if(v && typeof v === 'object' && k !== 'exercises') walk(v); };
  walk(programs); walk(PROGRAM_DAY_COUNT_VARIANTS);
  __capture.push({rows: out, fl: parseEstimatedMinutes({name: 'Front Lever Hold', sets: '5×10s'}), flKind: restUnitKind({name: 'Front Lever Hold', sets: '5×10s'})});`);
const NOW = sweep(SRC), OLD = sweep(without(SRC));

test('1: Front Lever Hold 5×10s estimates 50 s of work plus 4 rests of 2 min', assert => {
  assert.strictEqual(NOW.flKind, 'hold', 'anchor: the timer treats it as a max hold');
  assert.ok(Math.abs(NOW.fl - (50 / 60 + 4 * 2)) < 1e-9, String(NOW.fl));
});

test('2: only max holds change, each to the timer\'s rest; other timed holds keep 45 s', assert => {
  assert.ok(NOW.rows.length > 300, 'anchor: rows: ' + NOW.rows.length);
  const changed = NOW.rows.filter((x, i) => Math.abs(x.est - OLD.rows[i].est) > 1e-9);
  assert.ok(changed.length >= 3, 'anchor: some max holds change: ' + changed.length);
  for(const x of changed){
    assert.strictEqual(x.kind, 'hold', x.name + ' ' + x.sets);
    const count = Number(/^(\d+)/.exec(x.sets)[1]);
    assert.ok(Math.abs(x.est - OLD.rows[NOW.rows.indexOf(x)].est - Math.max(0, count - 1) * (x.sec / 60 - 0.75)) < 1e-9, x.name + ': the timer\'s rest in place of 45 s');
  }
  const yoga = NOW.rows.filter(x => /s(?:ec)?\b/i.test(x.sets) && /^\d+\s*×\s*\d+/.test(x.sets) && (x.kind === 'mobility' || x.kind === 'flow'));
  assert.ok(yoga.length > 0, 'anchor: mobility and flow holds swept');
  assert.ok(yoga.every(x => !changed.includes(x)), 'mobility and flow holds unchanged');
});

test('3: on a clinical program the estimate follows the clinical timer', assert => {
  const r = run1(SRC, 'senior', `__capture.push({sec: getDefaultRestSeconds({name: 'Front Lever Hold', sets: '5×10s'}), est: parseEstimatedMinutes({name: 'Front Lever Hold', sets: '5×10s'})});`);
  assert.ok(Math.abs(r.est - (50 / 60 + 4 * r.sec / 60)) < 1e-9, JSON.stringify(r));
});

test('sabotage: without the change Front Lever Hold counts 4 rests of 45 s', assert => {
  assert.ok(Math.abs(OLD.fl - (50 / 60 + 4 * 0.75)) < 1e-9, String(OLD.fl));
});

run();
