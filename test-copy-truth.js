'use strict';
// v3.568 (BL-12, audit H-4 copy, L-2, L-1 for in-app tips): copy that matches
// the code. The Bodybuilding overview no longer says every muscle is trained
// twice a week (the split trains most once); the bodybuilding deload tip
// matches the 5-week engine; the sleep tip drops the unsupported growth-
// hormone claim; the bodybuilding insight drops "slow the eccentric for more
// growth" (0.5-8 s reps grow similarly [DUR15]).
//
// Real reads: the extracted programs, TIPS_BY_PROGRAM and
// DEFAULT_INSIGHTS_BY_PROGRAM; a real renderDayInsight render into #dayInsight.
//
// Criterion 3 is pinned to the strings' containers plus whole-file counts:
// two other occurrences are out of scope and stay (flagged in the PR): the
// cycling FTP tip "Retest every 6-8 weeks" (a different, correct claim) and the
// Care sleep card's "Growth hormone and muscle protein synthesis peak in deep
// sleep" (static markup, not an in-app tip in this item's list).
//
// Sabotage: restore the old bodybuilding deload tip and criteria 1 and 3 fail.
const fs = require('fs');
const path = require('path');
const { readIndexSource, earlyAccessChunks, extractConst, extractFunction, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const { test, run } = makeRunner('test-copy-truth.js');

// 2026-11-30 (v3.711, BL-38): BL-38's layout makes the upper body twice a week; the sentence says so (legs once).
const OVERVIEW = 'Chest, back, shoulders and arms are trained twice a week; legs get one big session.';
const DELOAD = 'Deload every 4–6 weeks (the app schedules every 5th)';
const SLEEP = 'Sleep 7–9 hrs:</b> short sleep lowers training performance and recovery.';
const INSIGHT = 'Rep speed from about 0.5-8 s grows muscle similarly; control the weight and take sets close to failure.';

test('criterion 1: the real overview, tips and insight carry the new text exactly', (assert)=>{
  const [r] = runSandbox([extractConst(src, 'programs'), extractConst(src, 'TIPS_BY_PROGRAM'), extractConst(src, 'DEFAULT_INSIGHTS_BY_PROGRAM')],
    `__capture.push({ov: programs.bodybuilding.overview, tips: TIPS_BY_PROGRAM.bodybuilding.join('\\n'), ins: DEFAULT_INSIGHTS_BY_PROGRAM.bodybuilding});`);
  assert.ok(r.ov.includes(OVERVIEW), r.ov);
  assert.ok(r.tips.includes(DELOAD), 'deload tip');
  assert.ok(r.tips.includes(SLEEP), 'sleep tip');
  assert.ok(r.ins.includes(INSIGHT) && r.ins.startsWith('<b>Hypertrophy insight:</b> Muscle responds to mechanical tension'), 'insight keeps its first sentence');
  // 2026-11-30 (v3.711, BL-38): 'twice a week' is true again for the upper body; only that sentence may say it.
  assert.ok(!/twice a week|6-8 weeks|Growth hormone|eccentric/i.test(r.ov.replace(OVERVIEW, '') + r.tips + r.ins), 'none of the old claims in these containers');
});

test('criterion 2: the real renderDayInsight on a bodybuilding day with no matching rule renders the new insight', (assert)=>{
  const { window } = runJsdom('<div id="dayInsight"></div>', `var activeProgram = 'bodybuilding';`,
    [extractConst(src, 'DAY_INSIGHT_RULES'), extractConst(src, 'DEFAULT_INSIGHTS_BY_PROGRAM'), extractFunction(src, 'renderDayInsight'),
     `window.__rules = DAY_INSIGHT_RULES.filter(r => r.pattern.test('Zzz Unmatched Day')).length; renderDayInsight({sub: 'Zzz Unmatched Day'});`]);
  assert.strictEqual(window.__rules, 0, 'anchor: no rule matches');
  const t = window.document.getElementById('dayInsight').textContent;
  assert.ok(t.includes(INSIGHT), t);
  assert.ok(!/slow the eccentric/i.test(t));
});

test('criterion 3: the old strings are gone outside comments; the only other matches are the two out-of-scope ones', (assert)=>{
  const code = html.split('\n').map(l => l.replace(/^\s*\/\/.*$/, '').replace(/<!--[\s\S]*?-->/g, '')).join('\n');
  const count = (re) => (code.match(re) || []).length;
  assert.strictEqual(count(/Every muscle is trained at least twice/g), 0);
  const sixEight = code.split('\n').filter(l => /6-8 weeks/.test(l));
  assert.strictEqual(sixEight.length, 1, sixEight.join('\n'));
  assert.ok(/FTP/.test(sixEight[0]), 'the one left is the cycling FTP retest tip');
  const gh = code.split('\n').filter(l => /Growth hormone/.test(l));
  assert.strictEqual(gh.length, 1, gh.join('\n'));
  assert.ok(/<li>Growth hormone and muscle protein synthesis/.test(gh[0]), 'the one left is the Care sleep card (flagged)');
});

// v3.741 (BL-114, home audit quick fix 4; owner "All recommended", 2026-12-06):
// the program picker's line says what the two home programs need. Calisthenics
// needs a pull-up bar plus dip bars or rings; Bodyweight's pull day needs a bar
// until BL-119 rebuilds it. Real: the programs table and renderProgramSelector
// writing #programSelectDesc. Neither overview has an equipment line, so no
// overview moves. Sabotage: revert either short, and the matching test fails.
function selectorFor(program){
  const { window } = runJsdom(`<select id="programSelector"></select><div id="programSelectDesc"></div><div id="programOverview"></div>`, `
    var activeProgram = ${JSON.stringify(program)}; var userProfile = {};
    async function scoreAllPrograms(){ return {}; } function renderProgramSource(){} function renderCustomProgramList(){}
    function renderTips(){} function updateMasterclassLinkBtn(){}
    ${['Posing', 'CustomBlocks', 'MartialArt', 'Cycling', 'Watersports', 'Medical', 'Yoga', 'SwimStyles', 'ClimbTechniques', 'WatersportsTechniques',
      'CombatTechniques', 'GrappleTechniques', 'OlyTechniques', 'StrengthTechniques', 'RunningTechniques', 'HyroxTechniques', 'PilatesTechniques',
      'YogaTechniques', 'CalisthenicsTechniques', 'CyclingTechniques', 'PlMeet' /* 2026-12-07 (v3.764, BL-41) */].map(n => `function toggle${n}Card(){}`).join(' ')}`,
    [extractConst(src, 'programs'), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'), extractFunction(src, 'isCustomProgramKey'),
     ...earlyAccessChunks(src) /* v3.906 (BIZ-29) */, extractFunction(src, 'renderProgramSelector'), 'window.__done = renderProgramSelector();']);
  return window;
}

test('BL-114 criterion 1: Calisthenics\' line names a pull-up bar and dip bars or rings, in the real table and the real picker', async (assert)=>{
  const [r] = runSandbox([extractConst(src, 'programs')], `__capture.push(programs.calisthenics.short);`);
  assert.match(r, /pull-up bar/);
  assert.match(r, /dip bars or rings/);
  assert.match(r, /muscle-ups, levers, handstands, L-sits/, 'the skill list stays');
  const w = selectorFor('calisthenics'); await w.__done;
  assert.strictEqual(w.document.getElementById('programSelectDesc').textContent, r);
});

// 2026-12-07 (v3.778, BL-119): the rebuild takes the bar off every written
// day, so the line becomes "Floor, chair, table; bar optional." (the item's own
// wording, replacing BL-114's interim line), and the anchor flips: no day needs a bar.
test('BL-114 criterion 2 (re-pinned by BL-119): Bodyweight\'s line says the bar is optional and no longer says "minimal equipment"', async (assert)=>{
  const [r] = runSandbox([extractConst(src, 'programs')], `__capture.push(programs.bodyweight.short);`);
  assert.strictEqual(r, 'Floor, chair, table; bar optional.');
  assert.ok(!/minimal equipment/.test(r), r);
  const w = selectorFor('bodyweight'); await w.__done;
  assert.strictEqual(w.document.getElementById('programSelectDesc').textContent, r);
  // Anchor: the claim is true, no Bodyweight training day has a bar exercise.
  const [bar] = runSandbox([extractConst(src, 'programs')], `__capture.push(Object.values(programs.bodyweight.days).some(d => (d.exercises || []).some(e => /Pull-up|Chin-up/.test(e.name))));`);
  assert.strictEqual(bar, false);
});

run();
