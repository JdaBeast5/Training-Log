'use strict';
// v3.739 (BL-112, home audit quick fix 2; owner "All recommended", 2026-12-06):
// body-goal focus rows on Bodyweight and Calisthenics are home exercises.
// getBodyGoalFocusExercises added BODY_GOAL_FOCUS's rows on every eligible
// program, so the V-Taper put Lateral Raise and Lat Pulldown on Bodyweight's
// days. HOME_BODY_GOAL_FOCUS gives each focus a home version on those two
// (labels unchanged; Toning is already bodyweight). And on those two the rows
// read the body goal the saved profile holds (savedBodyGoal), so the profile
// form's in-memory default (updateBodyGoalOptions fills an empty goal with the
// first option) never adds rows by itself.
//
// Real: getBodyGoalFocusExercises, focusBodyGoalFor, homeSwapPool (BL-111's
// pool), loadProfile, saveProfile, populateProfileForm and
// updateBodyGoalOptions over the real #profileCard markup, the real programs /
// PROGRAM_DAY_COUNT_VARIANTS / BODY_GOALS / BODY_GOAL_FOCUS tables, and an
// in-memory window.storage.
//
// Sabotage: point the home programs back at BODY_GOAL_FOCUS, and criteria 1 and 2 fail.
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-home-focus-rows.js');
const src = readIndexSource();

const CHUNKS = [
  ...['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'EXERCISE_SUBS', 'HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'BODY_GOALS', 'BODY_GOAL_FOCUS',
    'FOCUS_ELIGIBLE_PROGRAMS', 'HOME_BODY_GOAL_FOCUS'].map(n => extractConst(src, n)),
  'let _homeSwapPools = null; let savedBodyGoal = \'\'; var profileWasFresh = false, profileBodySaved = false;',
  ...['homeSwapPool', 'getBodyGoalFocusExercises', 'focusBodyGoalFor', 'loadProfile', 'saveProfile', 'populateProfileForm', 'updateBodyGoalOptions'].map(f => extractFunction(src, f)),
];

function page(store = {}){
  const { window: w } = runJsdom(extractElementById(src, 'profileCard'), `
    var __store = ${JSON.stringify(store)};
    window.storage = {get: async k => (k in __store ? {key: k, value: __store[k]} : null), set: async (k, v) => { __store[k] = String(v); }};
    var userProfile = {name:'', age:30, gender:'other', heightFt:5, heightIn:8, weight:160, bodyGoal:'', activity:'moderate', goal:'maintain'};
    var activeUserId = 'u1';
    function invalidateFoodPrefCache(){} function profileJustCreated(){ return false; } function getUserList(){ return []; }
    function trimUnitNum(v){ return String(v); } function toDisplayWeight(v){ return v; } function updatePfCycleTrackingRowVisibility(){}
    function renderConditionOptions(){} function renderBodyGoalEffect(){}`, CHUNKS);
  return w;
}
const json = (w, code) => JSON.parse(w.eval(`JSON.stringify(${code})`));
// Every training day of a program, default and day-count variants: [id, day].
const DAYS = `(p => { const out = []; const add = (tag, days) => Object.entries(days || {}).forEach(([id, d]) => { if(d && !d.rest) out.push([tag + id, d]); });
  add('', programs[p].days); Object.entries(PROGRAM_DAY_COUNT_VARIANTS[p] || {}).forEach(([n, v]) => add('v' + n + ':', v && v.days)); return out; })`;

test('anchor: every HOME_BODY_GOAL_FOCUS key is a real BODY_GOAL_FOCUS label, and each has both home programs', (assert)=>{
  const w = page();
  const labels = json(w, 'BODY_GOAL_FOCUS.map(f => f.label)');
  const keys = json(w, 'Object.keys(HOME_BODY_GOAL_FOCUS)');
  assert.strictEqual(keys.length, 4, 'V-Taper, Glute, Extra Mass, Athletic (Toning is already bodyweight)');
  for(const k of keys){
    assert.ok(labels.includes(k), k);
    assert.deepStrictEqual(json(w, `Object.keys(HOME_BODY_GOAL_FOCUS[${JSON.stringify(k)}]).sort()`), ['bodyweight', 'calisthenics'], k);
  }
});

test('criterion 1 (sweep): every body goal × Bodyweight and Calisthenics × every training day (and variant): every focus row is in that program\'s BL-111 pool', (assert)=>{
  const w = page();
  const r = json(w, `(() => {
    const goals = [...new Set(Object.values(BODY_GOALS).flat())], out = {checked: 0, rows: 0, bad: []};
    for(const p of ['bodyweight', 'calisthenics']){
      const pool = homeSwapPool(p);
      for(const [id, day] of ${DAYS}(p)) for(const g of goals){
        out.checked++;
        for(const ex of getBodyGoalFocusExercises(g, p, day)){ out.rows++; if(!pool.has(ex.name)) out.bad.push(p + ' ' + id + ' ' + g + ': ' + ex.name); }
      }
    }
    return out; })()`);
  assert.deepStrictEqual(r.bad, []);
  assert.ok(r.checked > 300 && r.rows > 400, 'anchor: the sweep ran (' + r.checked + ' goal-days, ' + r.rows + ' rows)');
});

test('criterion 2: "Lean & Athletic" on Bodyweight\'s pull day: no Lat Pulldown and no Lateral Raise; the V-Taper is Pike Push-up and Inverted Row (Pull-ups on Calisthenics)', (assert)=>{
  const w = page();
  const goal = 'Lean & Athletic (Men\\\'s Physique style)';
  const r = json(w, `(() => { const pull = ${DAYS}('bodyweight').find(([, d]) => d.exercises.some(e => /Pull-ups|Chin-up|Inverted Row|Table Row|Towel Door Row/.test(e.name))); // 2026-12-08 (v3.788, BL-126): no Bodyweight day has a bar pull now; its pulls are table rows
    const cal = ${DAYS}('calisthenics').find(([, d]) => !d.exercises.some(e => /Pike Push-up|Pull-ups/.test(e.name)));
    return {id: pull[0], rows: getBodyGoalFocusExercises('${goal}', 'bodyweight', pull[1]).map(e => e.name),
      all: ${DAYS}('bodyweight').flatMap(([, d]) => getBodyGoalFocusExercises('${goal}', 'bodyweight', d).map(e => e.name)),
      cal: cal ? getBodyGoalFocusExercises('${goal}', 'calisthenics', cal[1]).map(e => e.name) : null,
      label: getBodyGoalFocusExercises('${goal}', 'bodyweight', ${DAYS}('bodyweight')[0][1]).map(e => e.focusLabel)[0]}; })()`);
  assert.ok(r.id, 'anchor: a pull day');
  for(const n of ['Lat Pulldown', 'Lateral Raise']) assert.ok(!r.all.includes(n), n);
  assert.ok(r.all.includes('Pike Push-up') || r.all.includes('Inverted Row'), r.all.join(', '));
  if(r.cal) assert.deepStrictEqual(r.cal, ['Pike Push-up', 'Pull-ups (or assisted)']);
  assert.strictEqual(r.label, 'V-Taper Focus (Frank Zane style)', 'the label is unchanged');
});

test('criterion 3: on strength, every body goal gives exactly the v3.738 rows', (assert)=>{
  const w = page();
  const r = json(w, `(() => { const goals = [...new Set(Object.values(BODY_GOALS).flat())], out = {};
    for(const g of goals) out[g] = ${DAYS}('strength').filter(([id]) => !/:/.test(id)).map(([id, d]) => id + '=' + getBodyGoalFocusExercises(g, 'strength', d).map(e => e.name + ' ' + e.sets).join('+')).join(' | ');
    return out; })()`);
  // The rows, from BODY_GOAL_FOCUS as v3.738 had it (each focus's two, minus any the day already has).
  const snap = json(w, `(() => { const goals = [...new Set(Object.values(BODY_GOALS).flat())], out = {};
    for(const g of goals){ const m = BODY_GOAL_FOCUS.find(f => f.pattern.test(g));
      out[g] = ${DAYS}('strength').filter(([id]) => !/:/.test(id)).map(([id, d]) => id + '=' + (m ? m.exercises.filter(x => !d.exercises.some(e => e.name === x.name)).map(e => e.name + ' ' + e.sets) : []).join('+')).join(' | '); }
    return out; })()`);
  assert.deepStrictEqual(r, snap);
  assert.match(r['Lean & Athletic (Men\'s Physique style)'], /Lat Pulldown 3×10-12/, 'anchor: the gym V-Taper is still there on strength');
});

test('criterion 4: a profile saved with bodyGoal "", after the real loadProfile and populateProfileForm, gets no focus rows on Bodyweight (the form\'s default never adds them)', async (assert)=>{
  const w = page({'user-profile': JSON.stringify({name: 'Sam', gender: 'male', bodyGoal: ''})});
  await w.eval('loadProfile()');
  w.eval('populateProfileForm()');
  // v3.884 (QA-BG) re-pin: the form no longer fills a default in memory; its menu shows "Not set".
  assert.strictEqual(w.eval('userProfile.bodyGoal'), '', 'no default filled in memory');
  assert.strictEqual(w.eval("document.getElementById('pfBodyGoal').value"), '', 'the menu shows "Not set"');
  assert.strictEqual(w.eval('focusBodyGoalFor("bodyweight")'), '');
  const rows = json(w, `${DAYS}('bodyweight').flatMap(([, d]) => getBodyGoalFocusExercises(focusBodyGoalFor('bodyweight'), 'bodyweight', d))`);
  assert.deepStrictEqual(rows, []);
  // v3.867 (QA-4): a save outside the form (the quick start, a weigh-in) stores no goal;
  // the form's Save (saveProfile(true)) makes it the saved goal, and rows follow it.
  await w.eval('saveProfile()');
  assert.strictEqual(w.eval('focusBodyGoalFor("bodyweight")'), '');
  await w.eval('saveProfile(true)');
  assert.strictEqual(w.eval('focusBodyGoalFor("bodyweight")'), w.eval('userProfile.bodyGoal'));
  // v3.867 (QA-4): Strength reads the saved goal too now (it read the in-memory default and
  // added Toning Focus rows nobody chose).
  const fresh = page({'user-profile': JSON.stringify({name: 'Sam', gender: 'male', bodyGoal: ''})});
  await fresh.eval('loadProfile()'); fresh.eval('populateProfileForm()');
  assert.strictEqual(fresh.eval('focusBodyGoalFor("strength")'), '');
});

test('one reader: renderWorkout\'s focus call reads focusBodyGoalFor(activeProgram)', (assert)=>{
  const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  const calls = [...code.matchAll(/getBodyGoalFocusExercises\(((?:[^()]|\([^()]*\))*)\)/g)].map(m => m[1]);
  assert.ok(calls.some(a => /^focusBodyGoalFor\(activeProgram\), activeProgram, day$/.test(a)), calls.join(' | '));
  assert.ok(!calls.some(a => /^userProfile\.bodyGoal\b/.test(a)), 'no call reads the in-memory goal directly');
});

run();
