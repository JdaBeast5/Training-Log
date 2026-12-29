'use strict';
// v3.969 (BL-218, from BL-216's review): parseEstimatedMinutes' rounds branch
// counted a fixed 3 min between long interval repeats (BL-201), so a rest set on
// the row (rowRestSeconds, BL-139) or a clinical rest wasn't counted. It now reads
// getDefaultRestSeconds(ex), the timer's own, as the seconds branch does.
// Real: restUnitKind, getDefaultRestSeconds, rowRestSeconds, clinicalRestKind,
// parseEstimatedMinutes and the program tables.
//  1. A 6×5 min row with its own 60 s rest estimates 30 min of work plus 5 rests of 1 min.
//  2. Without a row rest, FTP-style 3×10 min still counts 2 rests of 3 min; every
//     program row's estimate is unchanged (none sets a rest).
//  3. On Senior the clinical timer counts, not the row's rest.
// Sabotage: the fixed 3 min, and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-long-interval-estimate-row-rest.js');
const INFO = extractConst(fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
const SITE = "(typeof getDefaultRestSeconds === 'function' ? getDefaultRestSeconds(ex) : REST_BY_UNIT.intervalLong.sec) / 60";
if(SRC.split(SITE).length !== 2) throw new Error('anchor: the BL-218 read, once');
const OLD = SRC.replace(SITE, 'REST_BY_UNIT.intervalLong.sec / 60');
const go = (src, program, body) => runSandbox([`var activeProgram = '${program}';`, INFO,
  ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT', 'CYCLING_STYLES', 'MEDICAL_STYLES', 'PIKE_PRESS_NAME', 'HARD_CORE_NAME', 'ISOLATION_BY_NAME'].map(c => extractConst(src, c)),
  ...['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'parseSetCount', 'writtenRestSeconds', 'getDefaultRestSeconds',
    'parseEstimatedMinutes', 'clinicalRestKind', 'rowRestSeconds'].map(f => extractFunction(src, f))], body)[0];
const ROW = {name: 'Hill Repeats (seated climbing)', sets: '6×5 min', rest: 60}; // the real row, with a rest set on it

test('1: a 6×5 min row with its own 60 s rest estimates 5 rests of 1 min', assert => {
  const r = go(SRC, 'running', `__capture.push({kind: restUnitKind(${JSON.stringify(ROW)}), est: parseEstimatedMinutes(${JSON.stringify(ROW)})});`);
  assert.strictEqual(r.kind, 'intervalLong', 'anchor: a long interval row');
  assert.strictEqual(r.est, 30 + 5 * 1);
  const old = go(OLD, 'running', `__capture.push(parseEstimatedMinutes(${JSON.stringify(ROW)}));`);
  assert.strictEqual(old, 30 + 5 * 3, 'sabotage: the fixed 3 min');
});

test('2: with no row rest, 3×10 min still counts 2 rests of 3 min; every program row is unchanged', assert => {
  const body = `const out = []; const walk = o => { if(!o || typeof o !== 'object') return; if(Array.isArray(o.exercises)) for(const ex of o.exercises){ if(ex && typeof ex.sets === 'string') out.push(parseEstimatedMinutes(ex)); }
    for(const [k, v] of Object.entries(o)) if(v && typeof v === 'object' && k !== 'exercises') walk(v); };
    walk(programs); walk(PROGRAM_DAY_COUNT_VARIANTS); walk(CYCLING_STYLES); walk(MEDICAL_STYLES);
    __capture.push({ftp: parseEstimatedMinutes({name: 'FTP Intervals', sets: '3×10 min'}), all: out});`;
  const now = go(SRC, 'cycling', body), old = go(OLD, 'cycling', body);
  assert.strictEqual(now.ftp, 30 + 2 * 3);
  assert.ok(now.all.length > 1000, 'anchor: rows: ' + now.all.length);
  assert.deepStrictEqual(now.all, old.all);
});

test('3: on Senior the clinical timer counts, not the row\'s rest', assert => {
  const r = go(SRC, 'senior', `__capture.push({sec: getDefaultRestSeconds(${JSON.stringify(ROW)}), est: parseEstimatedMinutes(${JSON.stringify(ROW)})});`);
  assert.notStrictEqual(r.sec, 60, 'anchor: the row rest does not apply on Senior');
  assert.strictEqual(r.est, 30 + 5 * r.sec / 60);
});

run();
