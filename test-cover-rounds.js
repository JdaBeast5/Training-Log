'use strict';
// v3.748 (UX-94, owner's pick 1, option A): the flow and circuit cover. In a
// round group (BL-101) the cover reads "Round 2 of 3 · Pose 3 of 5", shows a
// segment per round, says what comes next ("Then Bridge Hold · no rest";
// on the round's last item "Then rest 30 s · Round 3 starts with Tree Pose"),
// offers "Log round 2 · 3 left" (each remaining item through commitSet, one
// Undo), and after the group "Flow complete · 3 rounds · all 15 holds logged".
// The list's member headers carry a dot per round (a dash where none).
//
// Real: assembleGroup and the whole row-save path (test-round-groups.js's
// harness), renderUpNext, renderCoverRound, roundGroupState,
// roundGroupDoneText, logCoverRound, commitSet, showUndoToast, renderAllSetChips
// and renderSetChips over the real #upNext and #undoToast. Stubbed: the rest
// timer (counted, with a close that records the stop).
//
// Sabotage: count poses across the group instead of within the round and
// criterion 1 reads "Pose 8 of 5"; let Log round start a rest per item and
// criterion 3 counts 3.
const { mount, piece, list, plain } = require('./test-round-groups.js');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-cover-rounds.js');

const POSES = ['Tree Pose', 'Triangle Pose', 'Warrior II', 'Bridge Hold', 'Seated Forward Fold'];
const EXTRA = ['roundGroupRest', 'roundGroupRowName', 'roundGroupState', 'renderCoverRound', 'roundGroupDoneText', 'logCoverRound'];
const REST = `
  function startRestTimer(s, label){ window.__rests.push([s, label]); restTimerEndsAt = Date.now() + s * 1000; }
  document.body.insertAdjacentHTML('beforeend', '<button id="restTimerClose"></button><div id="restTimerPanelTier"></div>');
  document.getElementById('restTimerClose').addEventListener('click', () => { window.__stops = (window.__stops || 0) + 1; restTimerEndsAt = null; });`;

function flowDay(setsFor = () => '3×30s', after){
  const ui = mount(EXTRA, REST);
  const pieces = POSES.map((n, i) => piece(i, n, setsFor(i)));
  pieces[0].ex.group = {kind: 'flow', size: 5, roundRest: 30};
  const g = JSON.parse(ui.window.eval(`JSON.stringify(exerciseGroups(${JSON.stringify(pieces.map(p => p.ex))})[0])`));
  ui.assemble(pieces, g);
  if(after) after(ui);
  // The page wires the button at load (its one listener, checked below against the real source).
  ui.window.eval("document.getElementById('upNextLogRound').addEventListener('click', logCoverRound); renderAllSetChips(); renderUpNext();");
  return ui;
}
const rowAt = (ui, ex, r) => list(ui.window).querySelector(`.set-row[data-ex-idx="${ex}"][data-set-idx="${r}"]`);
async function log(ui, ex, r){
  const chip = list(ui.window).querySelector(`.set-chip[data-ex-idx="${ex}"][data-set-idx="${r}"]`);
  ui.window.commitSet(rowAt(ui, ex, r), chip && chip._values && chip._values.reps ? chip._values : {weight: '20', reps: '12'});
  await ui.flush();
  ui.window.eval('renderUpNext()');
}
const cover = ui => ({label: ui.$('upNextLabel').textContent, lift: ui.$('upNextLift').textContent, then: ui.$('upNextThen').hidden ? '' : ui.$('upNextThen').textContent,
  track: ui.$('upNextRounds').hidden ? null : [...ui.$('upNextRounds').children].map(i => i.className || '-').join(' '),
  logRound: ui.$('upNextRoundRow').hidden ? null : ui.$('upNextLogRound').textContent});
async function midRound2(ui){
  for(let e = 0; e < 5; e++) await log(ui, e, 0);
  await log(ui, 0, 1); await log(ui, 1, 1);
}

test('the real page wires "Log round" to logCoverRound, once', (assert)=>{
  const src = require('./testHelpers.js').readIndexSource();
  assert.strictEqual((src.match(/getElementById\('upNextLogRound'\)\.addEventListener\('click', logCoverRound\)/g) || []).length, 1);
});

test('criterion 1: round 1 done and poses 1-2 of round 2 logged: "Round 2 of 3 · Pose 3 of 5", Warrior II, a 3-segment track (1 done, 1 now)', async (assert)=>{
  const ui = flowDay();
  assert.strictEqual(cover(ui).label, 'Round 1 of 3 · Pose 1 of 5', 'anchor: the first pose');
  await midRound2(ui);
  const c = cover(ui);
  assert.strictEqual(c.label, 'Round 2 of 3 · Pose 3 of 5');
  assert.strictEqual(c.lift, 'Warrior II');
  assert.strictEqual(c.track, 'is-done is-now -');
  assert.strictEqual(ui.$('upNextRounds').querySelectorAll('.is-done').length, 1);
  assert.strictEqual(ui.$('upNextRounds').querySelectorAll('.is-now').length, 1);
});

test('criterion 2: the Then line: "Then Bridge Hold · no rest"; after poses 3 and 4, "Then rest 30 s · Round 3 starts with Tree Pose"', async (assert)=>{
  const ui = flowDay();
  await midRound2(ui);
  assert.strictEqual(cover(ui).then, 'Then Bridge Hold · no rest');
  await log(ui, 2, 1); await log(ui, 3, 1);
  assert.strictEqual(cover(ui).label, 'Round 2 of 3 · Pose 5 of 5', 'anchor: on the last pose');
  assert.strictEqual(cover(ui).then, 'Then rest 30 s · Round 3 starts with Tree Pose');
  await log(ui, 4, 1);
  assert.deepStrictEqual(plain(ui.window.__rests).slice(-1), [[30, 'Rest before round 3']], 'the round rest started');
  assert.strictEqual(cover(ui).then, 'Round 3 starts with Tree Pose', 'while resting before round 3');
});

test('criterion 3: "Log round 2 · 3 left": one tap logs poses 3-5 with their chip values, starts one 30 s rest; one Undo empties all 3 and stops it', async (assert)=>{
  const ui = flowDay();
  await midRound2(ui);
  assert.strictEqual(cover(ui).logRound, 'Log round 2 · 3 left');
  const values = [2, 3, 4].map(e => plain(list(ui.window).querySelector(`.set-chip[data-ex-idx="${e}"][data-set-idx="1"]`)._values));
  const restsBefore = ui.window.__rests.length;
  ui.$('upNextLogRound').click();
  await ui.flush();
  for(const [k, e] of [2, 3, 4].entries()){
    const r = rowAt(ui, e, 1);
    assert.strictEqual(r.querySelector('.ex-reps').value, String(values[k].reps), POSES[e] + ' reps');
    assert.strictEqual(r.querySelector('.ex-weight').value, String(values[k].weight), POSES[e] + ' weight');
  }
  assert.deepStrictEqual(plain(ui.window.__rests.slice(restsBefore)), [[30, 'Rest before round 3']], 'exactly one rest');
  assert.match(ui.$('undoToastText').textContent, /^Logged round 2 · 3 holds$/);
  ui.$('undoToastBtn').click();
  await ui.flush();
  for(const e of [2, 3, 4]) assert.strictEqual(rowAt(ui, e, 1).querySelector('.ex-reps').value, '', POSES[e] + ' emptied');
  assert.strictEqual(rowAt(ui, 1, 1).querySelector('.ex-reps').value, '12', 'pose 2, logged before, is kept');
  assert.strictEqual(ui.window.__stops, 1, 'the rest stopped');
  ui.window.eval('renderUpNext()');
  assert.strictEqual(cover(ui).label, 'Round 2 of 3 · Pose 3 of 5', 'back on pose 3');
});

test('criterion 4: after the last pose of round 3, "Flow complete · 3 rounds · all 15 holds logged"', async (assert)=>{
  const ui = flowDay(undefined, u => {
    // A lift after the flow, so the session isn't over.
    u.window.__p2 = [piece(5, 'Savasana', '1×5 min')];
    u.window.eval(`(() => { const b = document.createElement('div'); b.className = 'exercise-block';
      b.innerHTML = '<div class="exercise">' + window.__p2[0].headerInnerHtml + '</div><div class="set-chips"></div><div class="sets-block">' + window.__p2[0].setRowHtmlArr.join('') + '<button class="add-set-btn"></button></div>';
      list.appendChild(b); wireSetsBlock(b, 5, window.__p2[0].ex, null); })()`);
  });
  for(let r = 0; r < 3; r++) for(let e = 0; e < 5; e++) await log(ui, e, r);
  assert.strictEqual(cover(ui).lift, 'Savasana', 'anchor: the cover moved on');
  assert.strictEqual(cover(ui).label, 'Flow complete · 3 rounds · all 15 holds logged');
  assert.strictEqual(cover(ui).track, null, 'no track outside the group');
  await log(ui, 5, 0);
  assert.notStrictEqual(cover(ui).label, 'Flow complete · 3 rounds · all 15 holds logged', 'gone after the next set');
});

test('the group ending the session: the complete state reads the group line in place of "All N sets logged"', async (assert)=>{
  const ui = flowDay();
  for(let r = 0; r < 3; r++) for(let e = 0; e < 5; e++) await log(ui, e, r);
  assert.strictEqual(ui.$('upNextLift').textContent, 'Session complete');
  assert.strictEqual(ui.$('upNextTarget').textContent, 'Flow complete · 3 rounds · all 15 holds logged');
});

test('criterion 5: in the list, Triangle Pose (2 sets) shows 2 dots and a dash; the others 3 dots; logged rounds fill', async (assert)=>{
  const ui = flowDay(i => i === 1 ? '2×30s' : '3×30s');
  await log(ui, 0, 0);
  const dots = e => [...list(ui.window).querySelector(`.superset-member[data-ex-idx="${e}"] .round-dots`).children].map(i => i.className || 'empty');
  assert.deepStrictEqual(dots(1), ['empty', 'empty', 'is-none']);
  for(const e of [0, 2, 3, 4]) assert.strictEqual(dots(e).filter(c => c !== 'is-none').length, 3, POSES[e]);
  assert.deepStrictEqual(dots(0), ['is-done', 'empty', 'empty']);
});

test('criterion 6: a superset and a plain lift keep "Set N of M", with no track and no Log round', async (assert)=>{
  const ui = mount(EXTRA, REST);
  const pair = [piece(0, 'DB Curl', '3×10'), piece(1, 'Triceps Pushdown', '3×12')];
  pair[0].ex.superTag = 'A';
  ui.assemble(pair, {start: 0, size: 2, kind: 'superset', roundRest: null, itemRest: 0, rounds: 3});
  ui.window.eval('renderAllSetChips(); renderUpNext();');
  assert.deepStrictEqual(cover(ui), {label: 'Set 1 of 3', lift: 'DB Curl', then: cover(ui).then, track: null, logRound: null});
  assert.match(cover(ui).then, /^Then Triceps Pushdown/, 'UX-63\'s Then line is untouched');
  const p = mount(EXTRA, REST);
  p.window.__p = [piece(0, 'Bench Press', '4×5')];
  p.window.eval(`(() => { const b = document.createElement('div'); b.className = 'exercise-block';
    b.innerHTML = '<div class="exercise">' + window.__p[0].headerInnerHtml + '</div><div class="set-chips"></div><div class="sets-block">' + window.__p[0].setRowHtmlArr.join('') + '<button class="add-set-btn"></button></div>';
    list.appendChild(b); wireSetsBlock(b, 0, window.__p[0].ex, null); renderAllSetChips(); renderUpNext(); })()`);
  assert.deepStrictEqual(cover(p), {label: 'Set 1 of 4', lift: 'Bench Press', then: '', track: null, logRound: null});
  assert.strictEqual(list(p.window).querySelectorAll('.round-dots').length, 0);
});

test('the cover\'s rest label names the round: "Rest before round 2" while the round rest runs', async (assert)=>{
  const ui = flowDay();
  for(let e = 0; e < 5; e++) await log(ui, e, 0);
  ui.$('restTimerPanelTier').textContent = 'Rest before round 2'; // as startRestTimer writes its label
  const src = require('./testHelpers.js').readIndexSource();
  const sync = require('./testHelpers.js').extractFunction(src, 'syncCoverRest');
  ui.window.eval(`function restRemainingSeconds(){ return 20; } var restTimerTotal = 30; function formatTimer(s){ return '0:' + s; } ${sync}; syncCoverRest();`);
  assert.strictEqual(ui.$('upNext').querySelector('.cover-rest-label').textContent, 'Rest before round 2');
  ui.$('restTimerPanelTier').textContent = 'Strength range · low reps';
  ui.window.eval('syncCoverRest()');
  assert.strictEqual(ui.$('upNext').querySelector('.cover-rest-label').textContent, 'Rest');
});

test('Log round on a first session (no suggestion yet): each hold logs its prescribed time, as the cover\'s Log would; one rest', async (assert)=>{
  const ui = mount(EXTRA, REST);
  // Hold rows with no weight field and nothing logged before: their chips carry no value.
  const pieces = POSES.map((n, i) => { const p = piece(i, n, '3×30s'); p.ex.noWeight = true;
    p.setRowHtmlArr = p.setRowHtmlArr.map(h => h.replace(/<input class="ex-input ex-weight"[^>]*>/, '').replace('placeholder="12"', 'placeholder="sec"')); return p; });
  pieces[0].ex.group = {kind: 'flow', size: 5, roundRest: 30};
  ui.assemble(pieces, JSON.parse(ui.window.eval(`JSON.stringify(exerciseGroups(${JSON.stringify(pieces.map(p => p.ex))})[0])`)));
  ui.window.eval("document.getElementById('upNextLogRound').addEventListener('click', logCoverRound); renderAllSetChips(); renderUpNext();");
  const chip = list(ui.window).querySelector('.set-chip[data-ex-idx="0"][data-set-idx="0"]');
  assert.strictEqual((chip._values.reps || ''), '', 'anchor: no value on the chip');
  assert.strictEqual(cover(ui).logRound, 'Log round 1 · 5 left');
  ui.$('upNextLogRound').click();
  await ui.flush();
  assert.deepStrictEqual([0, 1, 2, 3, 4].map(e => rowAt(ui, e, 0).querySelector('.ex-reps').value), ['30', '30', '30', '30', '30']);
  assert.deepStrictEqual(plain(ui.window.__rests), [[30, 'Rest before round 2']]);
});

run();
