'use strict';
// v3.814 (UX-116): the week view. The builder opens on the week: "Set weekdays"
// (Mon to Sun, a new routine on Mon, Wed and Fri) or "In order, whenever I
// train" (numbered rows). Each row's (⋯) opens a sheet: a 7-day picker, "The
// same workout" or "A separate copy" ("Push B"), "Put Push on Thu, Fri", and
// Rename, Make it a rest day and Remove. Start and Save hand BL-138's schedule
// to createCustomProgram / updateCustomProgram. Closing early writes nothing.
//
// Real: the whole builder (test-routine-builder.js's boot(): the real markup,
// the real renderers, wiring and storage helpers over a Map-backed
// window.storage), BL-138's makeCustomProgram / cleanRoutineSchedule.
//
// Sabotage: make "the same workout" copy the list (a new day, as "a separate
// copy" does), and criterion 2 finds two lists.
const fs = require('fs');
const path = require('path');
const { boot, PLAN } = require('./test-routine-builder.js');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-routine-week.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const q = (b, sel) => b.w.document.querySelector(sel);
const qa = (b, sel) => [...b.w.document.querySelectorAll(sel)];
async function fillDay(b, chip, searches){
  b.tap(q(b, `#routineBuilder .rb-chip[data-sub="${chip}"]`));
  for(const s of searches){
    b.type(s);
    const first = q(b, '#rbResults > button');
    if(!first || !first.classList.contains('rb-result')) throw new Error(`no library result first for "${s}"`);
    b.tap(first);
  }
}
const lists = (b, key) => [...b.store.keys()].filter(k => k.startsWith(`custom-ex:${key}:`));
const saved = b => { const map = JSON.parse(b.store.get('custom-programs')); const key = Object.keys(map)[0]; return {key, def: map[key]}; };

// The PPL over six days: Push Mon, Pull Wed, Legs Fri (the new week's three
// workouts), each copied once as the same workout: Push to Thu, Pull to Sat,
// Legs to Tue. From "Build a new routine" to saved.
async function buildWeekPPL(b){
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-open[data-day="0"]'));
  await fillDay(b, PLAN[0].chip, PLAN[0].q); b.tap(b.$('rbNext'));
  await fillDay(b, PLAN[1].chip, PLAN[1].q); b.tap(b.$('rbNext'));
  await fillDay(b, PLAN[2].chip, PLAN[2].q); b.tap(b.$('rbFinish'));
  for(const [from, to] of [[0, 3], [2, 5], [4, 1]]){
    b.tap(q(b, `.rb-wk-more[data-wd="${from}"]`));
    b.tap(q(b, `#rbSheet .rb-pick-day[data-wd="${to}"]`));
    b.tap(b.$('rbSheetPut'));
  }
  b.tap(b.$('rbStart'));
  await b.settle();
}

test('criterion 1: "Build a new routine" opens the week: 7 rows, "Set weekdays" pressed, Mon, Wed and Fri as workouts', (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  assert.ok(q(b, '.rb-week'));
  assert.strictEqual(qa(b, '.rb-week .rb-week-row').length, 7);
  assert.strictEqual(q(b, '.rb-mode-btn[data-mode="weekdays"]').getAttribute('aria-pressed'), 'true');
  assert.strictEqual(q(b, '.rb-mode-btn[data-mode="order"]').getAttribute('aria-pressed'), 'false');
  assert.deepStrictEqual(qa(b, '.rb-week-row').map(r => r.classList.contains('is-rest') ? 'rest' : 'work'), ['work', 'rest', 'work', 'rest', 'work', 'rest', 'rest']);
  assert.deepStrictEqual(qa(b, '.rb-week-row .rb-wd').map(e => e.textContent), ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);
  assert.match(q(b, '.is-rest').textContent, /Rest\s*No session\s*Add/);
  assert.strictEqual(b.$('rbLine').textContent, '3 workouts · 3 training days · 0 sets a week');
});

test('criterion 2: copying Mon (Push, 6 lifts) to Thu and Fri as the same workout: one day id on all three, one list', async (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-open[data-day="0"]'));
  await fillDay(b, 'Push', PLAN[0].q);
  b.tap(b.$('rbFinish'));
  assert.strictEqual(q(b, '.rb-wk-open[data-day="0"] .rb-wk-meta').textContent.split(' · ').slice(0, 2).join(' · '), '6 exercises · 18 sets');
  b.tap(q(b, '.rb-wk-more[data-wd="0"]'));
  assert.ok(q(b, '#rbSheet .rb-pick-day[data-wd="0"]').disabled, 'the row\'s own day is disabled');
  assert.strictEqual(q(b, '#rbSheet .rb-kind-opt[data-kind="same"]').getAttribute('aria-checked'), 'true', 'the same workout is the default');
  b.tap(q(b, '#rbSheet .rb-pick-day[data-wd="3"]'));
  b.tap(q(b, '#rbSheet .rb-pick-day[data-wd="4"]'));
  assert.strictEqual(b.$('rbSheetPut').textContent, 'Put Push on Thu, Fri');
  b.tap(b.$('rbSheetPut'));
  assert.strictEqual(q(b, '.rb-week-row:nth-child(4) .rb-wk-meta').textContent, 'Same as Monday', 'Thursday');
  assert.strictEqual(q(b, '.rb-week-row:nth-child(5) .rb-wk-meta').textContent, 'Same as Monday', 'Friday');
  b.tap(b.$('rbStart'));
  await b.settle();
  const {key, def} = saved(b);
  assert.strictEqual(def.schedule.week[3], def.schedule.week[0]);
  assert.strictEqual(def.schedule.week[4], def.schedule.week[0]);
  const six = lists(b, key).filter(k => JSON.parse(b.store.get(k)).length === 6);
  assert.strictEqual(six.length, 1, 'exactly one list holds the 6 lifts: ' + six.join(', '));
});

test('criterion 3: "A separate copy" to Thu stores a new day id with an identical list, named Push B', async (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-open[data-day="0"]'));
  await fillDay(b, 'Push', PLAN[0].q);
  b.tap(b.$('rbFinish'));
  b.tap(q(b, '.rb-wk-more[data-wd="0"]'));
  b.tap(q(b, '#rbSheet .rb-kind-opt[data-kind="copy"]'));
  b.tap(q(b, '#rbSheet .rb-pick-day[data-wd="3"]'));
  assert.strictEqual(b.$('rbSheetPut').textContent, 'Put Push B on Thu');
  b.tap(b.$('rbSheetPut'));
  b.tap(b.$('rbStart'));
  await b.settle();
  const {key, def} = saved(b);
  const thu = def.schedule.week[3], mon = def.schedule.week[0];
  assert.notStrictEqual(thu, mon);
  assert.strictEqual(def.days[thu].sub, 'Push B');
  assert.strictEqual(b.store.get(`custom-ex:${key}:${thu}`), b.store.get(`custom-ex:${key}:${mon}`), 'an identical list');
});

test('criterion 4: "In order" stores mode:\'order\', and the rows read 1 to N', async (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-mode-btn[data-mode="order"]'));
  assert.strictEqual(q(b, '.rb-mode-btn[data-mode="order"]').getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual(qa(b, '.rb-week-row .rb-wd').map(e => e.textContent), ['1', '2', '3']);
  assert.strictEqual(qa(b, '.rb-week .is-rest').length, 0, 'the rest rows go');
  b.tap(b.$('rbStart'));
  await b.settle();
  const {def} = saved(b);
  assert.strictEqual(def.schedule.mode, 'order');
  assert.ok(!Object.values(def.days).some(d => d.rest), 'no rest day in order mode');
});

test('criterion 5: closing early, from the week, a day or the sheet, writes nothing', async (assert)=>{
  for(const path of ['week', 'day', 'sheet']){
    const b = boot();
    b.tap(b.$('buildRoutineBtn'));
    if(path === 'day'){ b.tap(q(b, '.rb-wk-open[data-day="0"]')); await fillDay(b, 'Push', ['ben']); b.tap(b.$('rbBack')); }
    if(path === 'sheet'){ b.tap(q(b, '.rb-wk-more[data-wd="0"]')); b.tap(q(b, '#rbSheet .rb-pick-day[data-wd="3"]')); b.tap(b.$('rbSheetCancel')); }
    b.tap(b.$('rbBack'));
    await b.settle();
    assert.strictEqual(b.$('routineBuilder').hidden, true, path);
    assert.deepStrictEqual([...b.store.keys()], [], path + ': nothing written');
  }
});

test('criterion 6: a 3-workout PPL over 6 days, each copied once, takes ≤ 40 taps from "Build a new routine" to saved', async (assert)=>{
  const b = boot();
  await buildWeekPPL(b);
  const {key, def} = saved(b);
  assert.deepStrictEqual(def.schedule.week.map(id => id ? def.days[id].sub : null), ['Push', 'Legs', 'Pull', 'Push', 'Legs', 'Pull', null]);
  assert.strictEqual(lists(b, key).length, 3, 'three lists');
  assert.ok(b.taps() <= 40, `taps ${b.taps()} > 40`);
  assert.strictEqual(b.taps(), 36, 'the count: 1 + 1 + 3 × (1 + 6) + 3 + 3 × 3 + 1');
});

test('criterion 7: row controls are ≥ 44 px (CSS); the day picker has accessible names; the sheet is a dialog and gives the focus back', (assert)=>{
  const css = html.slice(html.indexOf('/* v3.814 (UX-116)'), html.indexOf('.rb-sheet-act:disabled'));
  const minOf = sel => { const m = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^{]*\\{([^}]*)\\}').exec(css); return m ? m[1] : ''; };
  for(const sel of ['.rb-wk-open, .rb-wk-rest', '.rb-wk-more', '.rb-wk-add', '.rb-mode-btn', '.rb-pick-day', '.rb-kind-opt', '.rb-sheet-act']){
    const rule = minOf(sel);
    const h = /(?:min-)?height:(\d+)px/.exec(rule);
    assert.ok(h && Number(h[1]) >= 44, sel + ': ' + rule);
  }
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-open[data-day="0"]')); b.w.document.getElementById('rbDayName').value = 'Legs';
  b.w.document.getElementById('rbDayName').dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.$('rbFinish'));
  const more = q(b, '.rb-wk-more[data-wd="2"]');
  more.focus();
  b.tap(more);
  const sheet = b.$('rbSheet');
  assert.strictEqual(sheet.getAttribute('role'), 'dialog');
  assert.strictEqual(sheet.hidden, false);
  assert.strictEqual(q(b, '#rbSheet .rb-pick-day[data-wd="3"]').getAttribute('aria-label'), 'Thursday, Rest');
  assert.strictEqual(q(b, '#rbSheet .rb-pick-day[data-wd="0"]').getAttribute('aria-label'), 'Monday, Legs');
  b.tap(b.$('rbSheetCancel'));
  assert.strictEqual(sheet.hidden, true);
  assert.strictEqual(b.w.document.activeElement, q(b, '.rb-wk-more[data-wd="2"]'), 'focus back on its (⋯)');
});

test('the sheet: Make it a rest day and Remove; editing keeps a routine\'s weekdays', async (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-more[data-wd="2"]'));
  b.tap(b.$('rbSheetRest'));
  assert.deepStrictEqual(qa(b, '.rb-week-row').map(r => r.classList.contains('is-rest') ? 'rest' : 'work'), ['work', 'rest', 'rest', 'rest', 'work', 'rest', 'rest']);
  b.tap(q(b, '.rb-wk-more[data-wd="4"]'));
  b.tap(b.$('rbSheetRemove'));
  assert.strictEqual(qa(b, '.rb-wk-open').length, 1);
  b.tap(q(b, '.rb-wk-more[data-wd="0"]'));
  assert.ok(b.$('rbSheetRemove').disabled && b.$('rbSheetRest').disabled, 'the only workout stays');
  b.tap(b.$('rbSheetCancel'));
  b.tap(q(b, '.rb-wk-add[data-wd="5"]'));
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Sat', 'Add opens the new workout on its day');
  await fillDay(b, 'Legs', ['bac']);
  b.tap(b.$('rbFinish')); b.tap(b.$('rbStart'));
  await b.settle();
  const {key, def} = saved(b);
  b.w.eval(`openRoutineBuilder('settings', ${JSON.stringify(key)})`);
  await b.settle();
  assert.deepStrictEqual(qa(b, '.rb-week-row').map(r => r.classList.contains('is-rest') ? '-' : r.querySelector('.rb-wk-title').textContent), ['Day 1', '-', '-', '-', '-', 'Legs', '-']);
  b.tap(b.$('rbStart'));
  await b.settle();
  assert.deepStrictEqual(saved(b).def.schedule, def.schedule, 'Save keeps the week');
});

// ---- Review fixes (v3.814) -------------------------------------------------
test('review: putting a workout over another\'s only day asks first; No changes nothing', async (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-open[data-day="1"]')); await fillDay(b, 'Legs', ['bac']); b.tap(b.$('rbFinish')); // Wed: Legs
  let asked = '';
  b.w.confirm = m => { asked = m; return false; };
  b.tap(q(b, '.rb-wk-more[data-wd="0"]'));
  b.tap(q(b, '#rbSheet .rb-pick-day[data-wd="2"]'));
  b.tap(b.$('rbSheetPut'));
  assert.match(asked, /^Legs would be on no day/);
  assert.strictEqual(b.$('rbSheet').hidden, false, 'the sheet stays open');
  b.tap(b.$('rbSheetCancel'));
  assert.strictEqual(q(b, '.rb-week-row:nth-child(3) .rb-wk-title').textContent, 'Legs', 'Legs is still on Wednesday');
  b.tap(q(b, '.rb-wk-more[data-wd="2"]'));
  b.tap(b.$('rbSheetRest'));
  assert.match(asked, /^Legs is only on Wednesday/);
  assert.strictEqual(q(b, '.rb-week-row:nth-child(3) .rb-wk-title').textContent, 'Legs');
});

test('review: back to weekdays with more workouts than free days changes nothing and says why', async (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  // The reviewer's case: three workouts fill all seven weekdays; In order, a fourth is added.
  b.w.eval('routineDraft.week = [0, 1, 2, 0, 1, 2, 0]; renderRoutineBuilder();');
  b.tap(q(b, '.rb-mode-btn[data-mode="order"]'));
  b.tap(b.$('rbAddDay')); await fillDay(b, 'Upper', ['ben']); b.tap(b.$('rbFinish'));
  assert.strictEqual(qa(b, '.rb-week-row').length, 4, 'anchor: 4 workouts in order');
  b.tap(q(b, '.rb-mode-btn[data-mode="weekdays"]'));
  assert.strictEqual(q(b, '.rb-mode-btn[data-mode="order"]').getAttribute('aria-pressed'), 'true', 'still in order');
  assert.match(b.$('rbError').textContent, /more workouts than free weekdays/);
  assert.strictEqual(b.w.eval('routineDraft.days.length'), 4, 'no workout dropped');
  assert.strictEqual(b.w.eval('routineDraft.days[3].exercises.length'), 1, 'its exercises kept');
});

test('review: opening a routine never drops a day that has no weekday; Save with all-new days keeps the week', async (assert)=>{
  const b = boot();
  await b.w.createCustomProgram('Odd', 3, [{sub: 'A', exercises: [{name: 'Bench Press', sets: '3×5'}]}, {sub: 'B', exercises: []}, {sub: 'C', exercises: [{name: 'Back Squat', sets: '3×5'}]}],
    {mode: 'weekdays', week: [0, null, 1, null, null, null, null]});
  const key = Object.keys(JSON.parse(b.store.get('custom-programs')))[0];
  b.w.eval(`openRoutineBuilder('settings', ${JSON.stringify(key)})`); await b.settle();
  assert.deepStrictEqual(qa(b, '.rb-wk-open .rb-wk-title').map(e => e.textContent), ['A', 'C', 'B'], 'C went on the first free weekday (Tue)');
  b.tap(b.$('rbStart')); await b.settle();
  assert.ok(b.store.has(`custom-ex:${key}:d3`), 'C\'s list is kept');
  // All-new days with a weekday week: the week is saved.
  b.w.eval(`openRoutineBuilder('settings', ${JSON.stringify(key)})`); await b.settle();
  b.w.eval('routineDraft.days = [{sub: "New", exercises: []}]; routineDraft.week = [0, null, null, 0, null, null, null]; renderRoutineBuilder();');
  b.tap(b.$('rbStart')); await b.settle();
  const def = JSON.parse(b.store.get('custom-programs'))[key];
  const id = def.schedule.week[0];
  assert.ok(id && def.schedule.week[3] === id && def.days[id].sub === 'New', JSON.stringify(def.schedule));
  assert.ok(!['d1', 'd2', 'd3'].includes(id), 'a new id, not an old one with history: ' + JSON.stringify(def));
});

test('review: a copy\'s name never matches the original; an emoji name draws a whole dot', (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.w.eval('routineDraft.days[0].sub = "' + 'X'.repeat(30) + '"; routineDraft.days[1].sub = "💪 Push";');
  assert.notStrictEqual(b.w.eval('routineCopyName(routineDraft.days[0].sub)'), 'X'.repeat(30));
  assert.strictEqual(b.w.eval('routineDot(1)'), '💪');
  b.w.eval('routineDraft.days[2].sub = "   "');
  assert.strictEqual(b.w.eval('routineDot(2)'), '3');
});

test('review: the sheet\'s backdrop closes it, and nothing behind it reacts while it is open', (assert)=>{
  const b = boot();
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-more[data-wd="0"]'));
  b.tap(q(b, '.rb-wk-add[data-wd="1"]'));
  assert.strictEqual(b.w.eval('routineDraft.days.length'), 3, 'Add behind the sheet did nothing');
  b.$('rbSheet').dispatchEvent(new b.w.MouseEvent('click', {bubbles: true}));
  assert.strictEqual(b.$('rbSheet').hidden, true);
});

test('anchor: the summary is gone; Start passes the week (real calls, not comments)', (assert)=>{
  const code = html.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((code.match(/function renderRoutineSummary\b/g) || []).length, 0);
  assert.strictEqual((code.match(/updateCustomProgram\(d\.key, d\.name, d\.days, sched\)/g) || []).length, 1);
  assert.strictEqual((code.match(/createCustomProgram\(d\.name, d\.days\.length, d\.days, sched\)/g) || []).length, 2, 'v4.007 (BL-253): the create, and its retry when a half-made routine never reached the map');
});

// ---- v3.821 (UX-120): the week view as the editor of a routine in use.
// Sabotage: let Cancel save (rbCancel -> startRoutine), and criterion 2 finds a write.
async function savedPPL(b, mode){
  await buildWeekPPL(b);
  const {key} = saved(b);
  if(mode === 'order'){
    b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
    b.tap(q(b, '.rb-mode-btn[data-mode="order"]')); b.tap(b.$('rbStart')); await b.settle();
  }
  return key;
}
function countWrites(b){
  let n = 0;
  const set = b.w.storage.set, del = b.w.storage.delete;
  b.w.storage.set = async (k, v) => { n++; return set(k, v); };
  b.w.storage.delete = async k => { n++; return del(k); };
  return () => n;
}

test('UX-120 criterion 1: the routine\'s Settings row opens .rb-week with its schedule, its history line, Cancel and Save changes', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b);
  b.store.set(`workout:2026-11-02:${key}:d1`, '{}'); b.store.set(`workout:2026-11-04:${key}:d2`, '{}'); b.store.set(`workout:2026-11-04:strength:d1`, '{}');
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  assert.ok(q(b, '.rb-week'));
  assert.strictEqual(q(b, '.rb-mode-btn[data-mode="weekdays"]').getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual(qa(b, '.rb-week-row').map(r => r.classList.contains('is-rest') ? 'rest' : 'work'), ['work', 'work', 'work', 'work', 'work', 'work', 'rest']);
  assert.strictEqual(q(b, '.rb-eyebrow').textContent, 'In use since Mon, Nov 2 · 2 sessions', 'only this routine\'s records count');
  assert.match(q(b, '.rb-note').textContent, /^Changes start with your next session\. What you've logged stays as it is\./);
  assert.deepStrictEqual([b.$('rbCancel').textContent, b.$('rbStart').textContent], ['Cancel', 'Save changes']);
  assert.ok(b.$('rbDelete'), 'Delete routine is unchanged');
});

test('UX-120 criterion 2: Cancel writes nothing, after edits', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b);
  const writes = countWrites(b);
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  b.tap(q(b, '.rb-mode-btn[data-mode="order"]'));
  b.tap(q(b, '.rb-wk-more[data-day="0"]')); b.tap(b.$('rbSheetRemove'));
  b.tap(b.$('rbCancel')); await b.settle();
  assert.ok(b.$('routineBuilder').hidden);
  assert.strictEqual(writes(), 0);
});

test('UX-120 criterion 3: Save with a lift removed from Push leaves every ex: key byte-identical', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b);
  const ex = {'ex:Bench Press': '[{"date":"2026-11-02","sets":[[100,5]]}]', 'ex:Overhead Press': '[{"date":"2026-11-02","sets":[[50,8]]}]'};
  Object.entries(ex).forEach(([k, v]) => b.store.set(k, v));
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  b.tap(q(b, '.rb-wk-open[data-day="0"]'));
  const before = JSON.parse(b.store.get(`custom-ex:${key}:d1`)).length;
  b.tap(q(b, '#rbList .rb-remove[data-k="1"]'));
  b.tap(b.$('rbFinish'));
  b.tap(b.$('rbStart')); await b.settle();
  assert.strictEqual(JSON.parse(b.store.get(`custom-ex:${key}:d1`)).length, before - 1, 'the lift went from Push');
  for(const [k, v] of Object.entries(ex)) assert.strictEqual(b.store.get(k), v, k);
  assert.deepStrictEqual([...b.store.keys()].filter(k => k.startsWith('ex:')).sort(), Object.keys(ex).sort());
});

test('UX-120 criterion 4: switching to order and saving stores mode:\'order\', and Today\'s day stays as it was', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b);
  b.w.eval('activeDay = "d2"');
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  b.tap(q(b, '.rb-mode-btn[data-mode="order"]'));
  b.tap(b.$('rbStart')); await b.settle();
  assert.strictEqual(saved(b).def.schedule.mode, 'order');
  assert.strictEqual(b.w.eval('activeProgram'), key);
  assert.strictEqual(b.w.eval('activeDay'), 'd2');
});

test('UX-120 criterion 5: in order, "Next" marks the first workout not logged this week; logged ones say "Done Mon"', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b, 'order');
  // getTodayKey() is Mon 2026-12-07 in boot(): d1 logged today, d2 last week (not this week).
  b.store.set(`workout:2026-12-07:${key}:d1`, '{}'); b.store.set(`workout:2026-12-01:${key}:d2`, '{}');
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  const metas = qa(b, '.rb-wk-meta').map(e => e.textContent);
  assert.strictEqual(metas[0], 'Done Mon');
  assert.match(metas[1], / · Next$/);
  assert.ok(!/Next/.test(metas.slice(2).join('|')), 'one Next');
});

test('UX-120: removing a workout with history asks "Its history stays in Progress"; one without history doesn\'t', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b, 'order');
  b.store.set(`workout:2026-12-07:${key}:d1`, '{}');
  b.w.eval('window.__asked = []; confirm = m => { window.__asked.push(m); return false; };');
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  const name = q(b, '.rb-wk-title').textContent;
  b.tap(q(b, '.rb-wk-more[data-day="0"]')); b.tap(b.$('rbSheetRemove'));
  assert.deepStrictEqual(JSON.parse(b.w.eval('JSON.stringify(window.__asked)')), [`Remove ${name}? Its history stays in Progress.`]);
  assert.strictEqual(qa(b, '.rb-week-row').length, 3, 'No keeps it');
  b.tap(b.$('rbSheetCancel'));
  b.tap(q(b, '.rb-wk-more[data-day="1"]')); b.tap(b.$('rbSheetRemove'));
  assert.strictEqual(b.w.eval('window.__asked.length'), 1, 'no history, no question');
  assert.strictEqual(qa(b, '.rb-week-row').length, 2);
});

test('UX-120 review: Cancel asks before dropping changes (not when nothing changed); a taken-back tick is no session; Today\'s scheduled day follows a weekdays save', async (assert)=>{
  const b = boot();
  const key = await savedPPL(b);
  b.w.eval('window.__asked = []; confirm = m => { window.__asked.push(m); return false; };');
  b.store.set(`workout:2026-12-07:${key}:d1`, '[false,false]');
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  assert.strictEqual(q(b, '.rb-eyebrow').textContent, 'No sessions yet', 'an all-false record is not a session');
  b.tap(b.$('rbCancel')); await b.settle();
  assert.ok(b.$('routineBuilder').hidden, 'unchanged: Cancel closes without asking');
  assert.strictEqual(b.w.eval('window.__asked.length'), 0);
  b.tap(q(b, `.rb-routine-row[data-prog-key="${key}"]`)); await b.settle();
  b.tap(q(b, '.rb-mode-btn[data-mode="order"]'));
  b.tap(b.$('rbCancel'));
  assert.ok(!b.$('routineBuilder').hidden, 'changed, and No: the editor stays');
  assert.deepStrictEqual(JSON.parse(b.w.eval('JSON.stringify(window.__asked)')), ['Leave without saving? Your changes to this routine go.']);
  // v3.822: Back from the edited week asks the same.
  b.tap(b.$('rbBack'));
  assert.ok(!b.$('routineBuilder').hidden, 'Back with changes, and No: the editor stays');
  assert.strictEqual(b.w.eval('window.__asked.length'), 2);
});

test('UX-120 sabotage: a Cancel that saves fails criterion 2', async (assert)=>{
  const line = "      return closeRoutineBuilder();\n    }";
  assert.strictEqual(html.split(line).length - 1, 1, 'anchor: one patch site');
  const b = boot(src => src.replace(line, "      return startRoutine();\n    }"));
  await buildWeekPPL(b);
  const writes = countWrites(b);
  b.tap(q(b, `.rb-routine-row[data-prog-key="${saved(b).key}"]`)); await b.settle();
  b.tap(b.$('rbCancel')); await b.settle();
  assert.ok(writes() > 0);
});

module.exports = { buildWeekPPL };
// v3.875 (BL-167): Start saves once per tap.
async function oneDayRoutine(b){
  b.tap(b.$('buildRoutineBtn'));
  b.tap(q(b, '.rb-wk-open[data-day="0"]'));
  await fillDay(b, PLAN[0].chip, PLAN[0].q); b.tap(b.$('rbFinish'));
}
function spy(b, fn){ b.w.eval(`window.__calls = window.__calls || {}; window.__calls.${fn} = 0; { const real = ${fn}; ${fn} = async function(){ window.__calls.${fn}++; await new Promise(r => setTimeout(r, 30)); return real.apply(this, arguments); }; }`); }
test('BL-167 criterion 1: two taps on Start in the same tick save the routine once', async (assert)=>{
  const b = boot();
  await oneDayRoutine(b);
  spy(b, 'createCustomProgram');
  const start = b.$('rbStart');
  start.click(); start.click();
  await new Promise(r => setTimeout(r, 200)); await b.settle();
  assert.strictEqual(b.w.__calls.createCustomProgram, 1, 'createCustomProgram once');
  assert.strictEqual(Object.keys(JSON.parse(b.store.get('custom-programs'))).length, 1, 'one routine stored');
});

test('BL-167 criterion 2: a save that fails (a name already taken) leaves Start enabled, with the error shown', async (assert)=>{
  const b = boot();
  await oneDayRoutine(b);
  const taken = b.w.eval('programs.strength.label');
  const name = b.$('rbName'); if(name){ name.value = taken; name.dispatchEvent(new b.w.Event('input', {bubbles: true})); }
  b.$('rbStart').click();
  await new Promise(r => setTimeout(r, 100)); await b.settle();
  const err = b.$('rbError');
  assert.ok(err && err.textContent.trim(), 'the error shows: ' + (err && err.textContent));
  assert.strictEqual(b.$('rbStart').disabled, false, 'Start can be tapped again');
});

test('BL-167 criterion 3: "Save changes" on a double tap updates once', async (assert)=>{
  const b = boot();
  await oneDayRoutine(b);
  b.tap(b.$('rbStart')); await b.settle();
  const {key} = saved(b);
  b.w.eval(`openRoutineBuilder('settings', ${JSON.stringify(key)})`); await b.settle();
  spy(b, 'updateCustomProgram');
  const save = b.$('rbStart');
  assert.strictEqual(save.textContent, 'Save changes', 'anchor: edit mode');
  save.click(); save.click();
  await new Promise(r => setTimeout(r, 200)); await b.settle();
  assert.strictEqual(b.w.__calls.updateCustomProgram, 1);
});

test('BL-167 review: a Start redrawn mid-save (a day opened and closed) doesn\'t start a second save', async (assert)=>{
  const b = boot();
  await oneDayRoutine(b);
  spy(b, 'createCustomProgram');
  b.$('rbStart').click();
  b.w.eval('renderRoutineBuilder()'); // what opening a day and coming back does
  const again = b.$('rbStart');
  assert.strictEqual(again.disabled, false, 'anchor: the redrawn Start is a new, enabled button');
  again.click();
  await new Promise(r => setTimeout(r, 200)); await b.settle();
  assert.strictEqual(b.w.__calls.createCustomProgram, 1);
  assert.strictEqual(Object.keys(JSON.parse(b.store.get('custom-programs'))).length, 1);
});

test('BL-167 review (v3.877): a save in flight stops the review screen\'s Start too; opening the builder clears a save that never settled', async (assert)=>{
  const { extractFunction } = require('./testHelpers.js');
  const b = boot(SRC => SRC + '\n' + extractFunction(html, 'startRoutineFromReview')); // the review Start, beside the builder
  spy(b, 'startRoutine');
  b.w.eval('routineSaving = true');
  await b.w.eval('startRoutineFromReview()');
  assert.strictEqual(b.w.__calls.startRoutine, 0, 'the review Start waits for the save in flight');
  b.w.eval("openRoutineBuilder('settings')"); await b.settle();
  assert.strictEqual(b.w.eval('routineSaving'), false, 'a fresh builder starts unblocked');
});

if(require.main === module) run();
