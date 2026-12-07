'use strict';
// v3.749 (UX-95, owner's picks 1, 3 and 6): an interval group runs as a
// countdown on the cover. Start; work and rest count down from deadlines;
// each finished work interval commits the next row (reps = its seconds);
// Skip and Pause; a tone at each work start, a lower one at each rest start,
// three ticks over a rest's last 3 s, from one shared playCue (Web Audio,
// which completeRestTimer now calls too); never a vibration; the rest pill
// never runs between intervals.
//
// Real: assembleGroup and the row-save path (test-round-groups.js's harness),
// renderUpNext, renderCoverInterval, startInterval, intervalTick,
// intervalPrimary, intervalSkip, intervalCommit, commitSet, playCue and
// roundGroupDoneText. Fake: the clock (Date.now, advanced by hand; setInterval
// is a no-op and the test calls the real tick), AudioContext (counted),
// navigator.vibrate (counted). Counted: commitSet, playCue,
// noteWorkoutActivity, startRestTimer.
//
// Sabotage: let the interval rows start the rest pill and criterion 1 counts
// 8 startRestTimer calls; add a vibrate call to playCue and criterion 4 fails.
const { mount, piece, list, plain } = require('./test-round-groups.js');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-interval-countdown.js');
const src = readIndexSource();

const EXTRA = ['roundGroupRest', 'roundGroupRowName', 'roundGroupState', 'renderCoverRound', 'roundGroupDoneText', 'logCoverRound',
  'playCue', 'intervalClock', 'intervalBlock', 'intervalNextRow', 'renderCoverInterval', 'intervalCommit', 'intervalPaint', 'stopInterval',
  'finishInterval', 'intervalTick', 'startInterval', 'intervalPrimary', 'intervalSkip'];
const GLOBALS = `
  var __now = 1700000000000; Date.now = () => __now;
  window.setInterval = () => 1; window.clearInterval = () => {};
  window.__osc = 0; window.__ac = 0; window.__vib = 0; window.__acts = 0; window.__commits = []; window.__cues = [];
  window.AudioContext = function(){ window.__ac++; return {state: 'running', destination: {}, createOscillator(){ window.__osc++; return {frequency: {}, connect(){}, start(){}, stop(){}, disconnect(){}}; }}; };
  navigator.vibrate = () => { window.__vib++; return true; };
  function noteWorkoutActivity(){ window.__acts++; }
  ${extractConst(src, 'CUE_WORK')}
  let cueAudio = null, intervalRun = null;
  ${extractConst(src, 'intervalKey')}
  ${extractConst(src, 'intervalRowDone')}`;
const WRAP = `
  const __commit = commitSet; commitSet = function(row, values){ window.__commits.push(plain(values)); return __commit.apply(this, arguments); };
  const __cue = playCue; playCue = function(f, ms){ window.__cues.push(f); return __cue.apply(this, arguments); };
  function plain(v){ return JSON.parse(JSON.stringify(v)); }
  document.getElementById('upNextSkip').addEventListener('click', intervalSkip);
  document.getElementById('upNextLog').addEventListener('click', logUpNext);`;

function tabata(after){
  const ui = mount(EXTRA, GLOBALS);
  const p = piece(0, 'Jump Rope — Tabata Intervals', '8×20s');
  p.ex.noWeight = true;
  p.setRowHtmlArr = p.setRowHtmlArr.map(h => h.replace(/<input class="ex-input ex-weight"[^>]*>/, '').replace('placeholder="12"', 'placeholder="sec"'));
  p.ex.group = {kind: 'interval', size: 1, work: 20, roundRest: 10, maxRounds: 8};
  const g = JSON.parse(ui.window.eval(`JSON.stringify(exerciseGroups(${JSON.stringify([p.ex])})[0])`));
  ui.assemble([p], g);
  if(after) after(ui);
  ui.window.eval(WRAP + '; renderAllSetChips(); renderUpNext();');
  const w = ui.window;
  ui.advance = (ms) => { for(let t = 0; t < ms; t += 250){ w.eval('__now += 250; intervalTick();'); } };
  ui.commits = () => plain(w.__commits);
  ui.cues = f => w.__cues.filter(c => c === f).length;
  return ui;
}
const cover = ui => ({label: ui.$('upNextLabel').textContent, target: ui.$('upNextTarget').textContent, log: ui.$('upNextLog').textContent,
  numeral: ui.$('upNextNumeral').textContent, skip: !ui.$('upNextIntervalRow').hidden,
  track: ui.$('upNextRounds').hidden ? null : [...ui.$('upNextRounds').children].map(i => i.className || '-').join(' ')});

test('criterion 1: Start, then 240 s: 8 commits of reps 20, "Tabata done · 8 rounds · 4:00", no rest pill', async (assert)=>{
  const ui = tabata();
  const c = cover(ui);
  assert.strictEqual(c.label, '8 rounds');
  assert.strictEqual(c.target, '20 s on · 10 s off · 8 rounds');
  assert.strictEqual(c.log, 'Start · 4:00');
  assert.strictEqual(c.numeral, '0:20work');
  assert.strictEqual(c.skip, false, 'no Skip before Start');
  ui.$('upNextLog').click();
  assert.strictEqual(cover(ui).log, 'Pause');
  assert.strictEqual(cover(ui).skip, true);
  ui.advance(240000);
  const commits = ui.commits();
  assert.strictEqual(commits.length, 8);
  assert.ok(commits.every(v => v.reps === '20'), JSON.stringify(commits));
  assert.strictEqual(ui.$('upNextLift').textContent, 'Session complete');
  assert.strictEqual(ui.$('upNextTarget').textContent, 'Tabata done · 8 rounds · 4:00');
  await ui.flush(); // the row saves (and any rest they would start) settle
  assert.strictEqual(new Set(plain(ui.window.__sets).filter(k => k.startsWith('ex:'))).size, 1, 'anchor: the rows saved');
  assert.deepStrictEqual(plain(ui.window.__rests), [], 'no startRestTimer');
  assert.strictEqual(ui.window.eval('intervalRun'), null, 'the countdown ended');
});

test('criterion 2: Pause 12 s into work 3, 60 s pass: no commit; Resume: work 3 commits 8 s later', (assert)=>{
  const ui = tabata();
  ui.$('upNextLog').click();
  ui.advance(72000); // work 3 runs 60-80 s
  assert.strictEqual(ui.commits().length, 2, 'anchor: works 1 and 2');
  assert.strictEqual(cover(ui).label, 'Round 3 of 8');
  ui.$('upNextLog').click();
  assert.strictEqual(cover(ui).log, 'Resume');
  ui.advance(60000);
  assert.strictEqual(ui.commits().length, 2, 'nothing while paused');
  ui.$('upNextLog').click();
  ui.advance(7750);
  assert.strictEqual(ui.commits().length, 2, 'not before 8 s');
  ui.advance(250);
  assert.strictEqual(ui.commits().length, 3);
  assert.strictEqual(ui.commits()[2].reps, '20');
});

test('criterion 3: Skip 12 s into work 4 commits reps 12; Skip in a rest starts the next work at once', (assert)=>{
  const ui = tabata();
  ui.$('upNextLog').click();
  ui.advance(102000); // work 4 runs 90-110 s
  assert.strictEqual(ui.commits().length, 3);
  ui.$('upNextSkip').click();
  assert.strictEqual(ui.commits().length, 4);
  assert.strictEqual(ui.commits()[3].reps, '12');
  assert.match(cover(ui).numeral, /rest$/, 'now resting');
  ui.$('upNextSkip').click();
  assert.strictEqual(cover(ui).label, 'Round 5 of 8');
  assert.strictEqual(cover(ui).numeral, '0:20work', 'work 5, from the start');
});

test('criterion 4: 8 work tones, 8 rest tones, 3 ticks before each work after the first; no vibration; the wake lock at least 9 times', (assert)=>{
  const ui = tabata();
  ui.$('upNextLog').click();
  ui.advance(240000);
  assert.strictEqual(ui.cues(880), 8, 'work tones');
  assert.strictEqual(ui.cues(440), 8, 'rest tones');
  assert.strictEqual(ui.cues(660), 21, '3 ticks × 7 rests before a work');
  assert.strictEqual(ui.window.__vib, 0);
  assert.ok(ui.window.__acts >= 9, 'noteWorkoutActivity ' + ui.window.__acts);
  assert.strictEqual(ui.window.__ac, 1, 'one AudioContext, made at Start');
});

test('criterion 5 (consolidation): completeRestTimer calls playCue once and makes no oscillator of its own; one AudioContext and one createOscillator in the script', (assert)=>{
  const code = src.split('\n').map(l => l.replace(/^\s*\/\/.*$/, '')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.strictEqual((code.match(/\bAudioContext\b/g) || []).length, 1, 'AudioContext');
  assert.strictEqual((code.match(/\bcreateOscillator\(/g) || []).length, 1, 'createOscillator');
  const ui = tabata();
  ui.window.eval(`document.body.insertAdjacentHTML('beforeend', '<div id="restTimer"></div><div id="restTimerTime"></div>');
    var restTimerInterval = null, restTimerSeconds = 0; function persistRestTimer(){} function updateRestTimerRing(){} function fireRestNotificationNow(){}
    ${extractFunction(src, 'completeRestTimer')}; window.__cues.length = 0; completeRestTimer();`);
  assert.deepStrictEqual(plain(ui.window.__cues), [880]);
  assert.strictEqual(ui.window.__osc, 1, 'the one oscillator is playCue\'s');
});

test('criterion 6 (locked phone): 95 s with no tick: the next tick commits the 3 intervals that ended and shows round 4', (assert)=>{
  const ui = tabata();
  ui.$('upNextLog').click();
  ui.window.eval('__now += 95000; intervalTick();');
  assert.strictEqual(ui.commits().length, 3);
  assert.strictEqual(cover(ui).label, 'Round 4 of 8');
  assert.strictEqual(cover(ui).track, 'is-done is-done is-done is-now - - - -');
  assert.strictEqual(cover(ui).numeral, '0:15work', 'work 4 started at 90 s');
});

test('guards: no Start while backdating; a change of date stops the countdown without logging', (assert)=>{
  const a = tabata(ui => ui.window.eval("selectedLogDate = '2026-12-01';"));
  a.$('upNextLog').click();
  assert.strictEqual(a.window.eval('intervalRun'), null, 'backdating: no countdown');
  const b = tabata();
  b.$('upNextLog').click();
  b.advance(10000);
  b.window.eval("selectedLogDate = '2026-12-08';");
  b.advance(30000);
  assert.strictEqual(b.commits().length, 0);
  assert.strictEqual(b.window.eval('intervalRun'), null);
});

test('after a reload mid-countdown, the logged intervals stay and Start offers the rest', (assert)=>{
  const ui = tabata(u => {
    const rows = [...list(u.window).querySelectorAll('.set-row')];
    rows.slice(0, 3).forEach(r => { r.querySelector('.ex-reps').value = '20'; });
  });
  assert.strictEqual(cover(ui).log, 'Start · 2:30', '5 rounds left');
  assert.strictEqual(cover(ui).track, 'is-done is-done is-done is-now - - - -');
  ui.$('upNextLog').click();
  ui.advance(150000);
  assert.strictEqual(ui.commits().length, 5);
});

run();
