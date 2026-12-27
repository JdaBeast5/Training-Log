'use strict';
// v3.948 (BL-193, audit O2): Desk Worker stated its premise as fact: "Corrective training
// for upper/lower crossed syndrome — the postural pattern prolonged sitting produces" (the
// app's own source note says the model isn't backed by trials), and its rest-day note said
// "Breaking up sitting matters as much as the other six days combined" (unsupported).
// Now: short "Strength and mobility for people who sit a lot", an overview built "around
// the stiffness many people feel from long sitting", the rest-day note naming blood sugar
// (breaking up sitting improves it after meals, Gale et al. 2026), and the program
// recommender's reason the same way.
// Real: programs and PROGRAM_DAY_COUNT_VARIANTS (every desk line, walked), and the real
// recommendProgram forced to Desk Worker.
//  1. No desk line says crossed syndrome, "the postural pattern prolonged sitting
//     produces", or "as much as the other six days combined".
//  2. Every rest-day note (base and each day count) names blood sugar; the short and
//     overview read as the report wrote them.
//  3. The recommender's reason for Desk Worker doesn't say crossed syndrome or "produces".
//  4. (review) Desk Worker's Tips (TIPS_BY_PROGRAM.desk) and About this program intro
//     (content-citations.js) make neither claim: no "as important as the 6 structured
//     days", no "Sitting tightens", no "undo"; the breaks tip names blood sugar.
//  Sabotage: one old note put back is caught.
const fs = require('fs');
const path = require('path');
const { readIndexSource, earlyAccessChunks, extractFunction, extractConst, runSandbox, runSandboxAsync, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-desk-premise.js');
const OLD = /crossed syndrome|postural pattern prolonged sitting produces|as much as the other six days combined/i;
const NEW_NOTE = 'Breaking up long sitting every 30–60 minutes is one of the best-supported parts of this plan, for blood sugar and how you feel.';
const deskLines = src => runSandbox(['programs', 'PROGRAM_DAY_COUNT_VARIANTS'].map(c => extractConst(src, c)), `const out = [];
  const walk = (o, at) => { if(!o || typeof o !== 'object') return; for(const [k, v] of Object.entries(o)){ if(typeof v === 'string' && ['short', 'overview', 'note', 'sub'].includes(k)) out.push({at: at + '.' + k, text: v}); else walk(v, at + '.' + k); } };
  walk(programs.desk, 'desk'); walk(PROGRAM_DAY_COUNT_VARIANTS.desk, 'desk.variants');
  __capture.push(out);`)[0];

test('1: no Desk Worker line states the old premise', assert => {
  const lines = deskLines(SRC);
  assert.ok(lines.length > 30, 'anchor: the walk reads the desk tables: ' + lines.length);
  assert.deepStrictEqual(lines.filter(l => OLD.test(l.text)).map(l => l.at), []);
});

test('2: every rest-day note names blood sugar; the short and overview read as written', assert => {
  const lines = deskLines(SRC);
  const notes = lines.filter(l => /No structured session: get up and move/.test(l.text));
  assert.strictEqual(notes.length, 9, 'anchor: the base note and the 8 day-count copies');
  assert.ok(notes.every(l => l.text.endsWith(NEW_NOTE)), JSON.stringify(notes.filter(l => !l.text.endsWith(NEW_NOTE)).map(l => l.at)));
  assert.strictEqual(lines.find(l => l.at === 'desk.short').text, 'Strength and mobility for people who sit a lot');
  assert.match(lines.find(l => l.at === 'desk.overview').text, /^Built around the stiffness many people feel from long sitting/);
});

test('3: the recommender\'s reason for Desk Worker states no cause', async assert => {
  const chunks = [extractConst(SRC, 'programs'), ...['PROGRAM_FIT_SCORES', 'HIGH_INTENSITY_PROGRAMS', 'RECOVERY_FRIENDLY_PROGRAMS', 'TREND_INTENSITY_BOOST', 'TREND_INTENSITY_CUT', 'TREND_RECOVERY_BOOST', 'CURRENT_PROGRAM_TREND_BOOST'].map(c => extractConst(SRC, c)),
    `var activeProgram = 'strength';`, extractFunction(SRC, 'scoreAllPrograms'), extractConst(SRC, 'STYLE_KEY_FOR_PROGRAM'), extractConst(SRC, 'STYLE_RECOMMENDATIONS'), extractFunction(SRC, 'recommendStyle'),
    ...earlyAccessChunks(SRC), extractFunction(SRC, 'recommendProgram')];
  const [r] = await runSandboxAsync(chunks, `__capture.push(await recommendProgram({goal:'maintain', bodyGoal:'', age:35}, null, k => k === 'desk'));`);
  assert.strictEqual(r.key, 'desk', 'anchor: forced to Desk Worker');
  assert.doesNotMatch(r.why, /crossed syndrome|produces/i, r.why);
  assert.match(r.why, /stiffness many people feel from hours of sitting/);
});

test('1 (sabotage): one old note put back is caught', assert => {
  assert.strictEqual(SRC.split(NEW_NOTE).length - 1, 9, 'anchor: nine notes');
  const bad = deskLines(SRC.replace(NEW_NOTE, 'Breaking up sitting matters as much as the other six days combined.')).filter(l => OLD.test(l.text));
  assert.strictEqual(bad.length, 1, JSON.stringify(bad.map(l => l.at)));
});

test('4: the Tips and About this program card make neither claim', assert => {
  const [tips] = runSandbox([extractConst(SRC, 'TIPS_BY_PROGRAM')], `__capture.push(TIPS_BY_PROGRAM.desk);`);
  const cites = fs.readFileSync(path.join(__dirname, 'content-citations.js'), 'utf8');
  const [intro] = runSandbox([extractConst(cites, 'PROGRAM_SOURCES')], `__capture.push(PROGRAM_SOURCES.desk.intro);`);
  const CLAIM = /as important as the 6 structured days|as much as the workouts|Sitting tightens|undo|crossed syndrome/i;
  assert.ok(tips.length >= 7, 'anchor: the desk tips: ' + tips.length);
  assert.deepStrictEqual(tips.filter(x => CLAIM.test(x)), [], 'tips');
  assert.ok(tips.some(x => /blood sugar/.test(x)), 'the breaks tip names blood sugar');
  assert.doesNotMatch(intro, CLAIM, intro);
  assert.match(intro, /^Mobility and strength for people who sit a lot/);
});

run();
