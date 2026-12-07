'use strict';
// v3.757 (BL-27): the weekly calorie check-in. On a Monday, when BL-17's
// estimateExpenditure is valid, spans at least 21 days and differs from the
// target's maintenance by 100 cal or more, Today's notes offer "Update your
// calorie target to X?". Update stores nutrition-target-override, which
// computeTargets uses as the maintenance; Not now writes nothing.
//
// Real invocation: the real renderTodayInsights (every other note stubbed to
// null, as test-cycle-phase-nutrition-insight.js does), the real
// getCalorieCheckinInsight, calorieCheckinOffer, setNutritionTargetOverride,
// estimateExpenditure, computeWeightTrend, computeTargets and
// computeDeficitGuardrail, in jsdom, with an in-memory window.storage.
// Fixture: a male, 180 lb, 5'10", 30, activity 1.55 (formula maintenance
// 2,763); food 2,400 cal a day and a flat 180 lb, so the logs say 2,400.
//
// Sabotage: drop the 21-day span check in calorieCheckinOffer, and
// criterion 4 fails (the 14- and 20-day fixtures show the prompt).
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-calorie-checkin.js');

const MONDAY = '2026-12-07';
const fns = ['computeTargets', 'estimateExpenditure', 'computeWeightTrend', 'dateKeyMinusDays', 'parseDateKey',
  'calorieCheckinOffer', 'getCalorieCheckinInsight', 'setNutritionTargetOverride', 'computeDeficitGuardrail',
  'renderTodayInsights', 'getHiddenPriorities', 'setHiddenPriorities', 'buildSwipeItem', 'makeSwipeable', 'renderCollapsibleList'];
const consts = ['LB_PER_KG', 'EXPENDITURE_KCAL_PER_LB', 'CALORIE_CHECKIN_MIN_DAYS', 'CALORIE_CHECKIN_MIN_GAP', 'NUTRITION_TARGET_OVERRIDE_KEY', 'COLLAPSIBLE_LIST_BATCH_SIZE'];
const CHUNKS = [...consts.map(c => extractConst(src, c)), ...fns.map(f => extractFunction(src, f)),
  'let nutritionTargetOverride = null; let calorieCheckinDeclinedOn = null;'];

const STUBS = `
  async function getCycleInsight(){ return null; }
  async function getStaleRestingRegionInsight(){ return null; }
  async function getWeighInReminderInsight(){ return null; }
  async function getWaterPaceInsight(){ return null; }
  async function getSessionHeadsUpInsight(){ return null; }
  async function getDeficitGuardrailInsight(){ return null; }
  async function getPregnancyHeatInsight(){ return null; }
  async function getBackupReminderInsight(){ return null; }
  async function getReadinessInsight(){ return null; }
  async function getFoundationalStackNudgeInsight(){ return null; }
  async function getWeeklyRecapInsight(){ return null; }
  async function getYearRecapInsight(){ return null; }
  async function getEarlyDeloadInsight(){ return null; }
  async function getInstallHintInsight(){ return null; }
  function icon(){ return ''; }
  function applyTargetsToUI(){ window.__applied = (window.__applied || 0) + 1; }
  function renderProfileSummary(){}
  function loadFoodLog(){}
  function showUndoToast(msg, fn){ window.__undo = fn; window.__toast = msg; }
`;

// days of food and weigh-ins, ending yesterday
function fixture(days){
  const food = {}, weights = [];
  for(let i = days; i >= 1; i--){
    const d = new Date(Date.UTC(2026, 11, 7 - i)).toISOString().slice(0, 10);
    food[d] = {cal: 2400};
    if(i % 2 === 1 || i === days) weights.push({date: d, weight: 180});
  }
  return {food, weights};
}

function setup({days = 21, today = MONDAY, goal = 'maintain', store = {}} = {}){
  const {food, weights} = fixture(days);
  const profile = {gender: 'male', weight: 180, heightFt: 5, heightIn: 10, age: 30, activity: 1.55, goal, bodyGoal: ''};
  const globals = `
    var userProfile = ${JSON.stringify(profile)};
    function getTodayKey(){ return ${JSON.stringify(today)}; }
    async function fetchFoodDays(){ return ${JSON.stringify(food)}; }
    async function fetchAllWeightEntries(){ return ${JSON.stringify(weights)}; }
    window.storage = {
      __store: ${JSON.stringify(store)},
      get: async (k)=>{ if(Object.prototype.hasOwnProperty.call(window.storage.__store, k)) return {value: window.storage.__store[k]}; throw new Error('not found'); },
      set: async (k, v)=>{ window.storage.__store[k] = v; },
      delete: async (k)=>{ delete window.storage.__store[k]; },
    };`;
  const html = '<div class="card" id="todayInsightsCard" style="display:none"><div id="todayInsightsList"></div></div>';
  const { window, document } = runJsdom(html, globals, [...CHUNKS, STUBS, 'var targets = computeTargets(userProfile);']);
  return {window, document};
}
const plain = v => JSON.parse(JSON.stringify(v));
// What a person sees: with no notes left the card hides (its old rows stay in
// the hidden list, as for every note).
const checkinShown = d => d.getElementById('todayInsightsCard').style.display !== 'none' && !!d.querySelector('[data-priority="calorieCheckin"]');

test('anchor: the fixture is a valid estimate of 2,400 over 21 days, against a formula maintenance of 2,763', (assert)=>{
  const {window} = setup();
  const {food, weights} = fixture(21);
  const est = plain(window.estimateExpenditure(food, weights, MONDAY));
  assert.strictEqual(est.kcal, 2400, JSON.stringify(est));
  assert.strictEqual(est.days, 21);
  assert.strictEqual(window.eval('targets.tdee'), 2763);
  assert.strictEqual(window.eval('targets.formulaTdee'), 2763);
});

test('criterion 1: Update writes the key, and computeTargets returns the new calories', async (assert)=>{
  const {window, document} = setup();
  await window.renderTodayInsights();
  const row = document.querySelector('[data-priority="calorieCheckin"]');
  assert.ok(row, 'the check-in shows on a Monday');
  assert.ok(/^Update your calorie target to 2,400\?/.test(row.textContent.trim()), row.textContent);
  document.querySelector('[data-calorie-checkin-accept]').click();
  await new Promise(r => setTimeout(r, 20));
  const stored = JSON.parse(window.storage.__store['nutrition-target-override']);
  assert.deepStrictEqual(stored, {tdee: 2400, date: MONDAY});
  assert.strictEqual(window.eval('computeTargets(userProfile).cal'), 2400, 'computeTargets uses the stored maintenance');
  assert.strictEqual(window.eval('targets.cal'), 2400, 'the live targets follow');
  assert.strictEqual(window.eval('computeTargets(userProfile).formulaTdee'), 2763, 'the formula figure is still there for the BL-17 line');
  assert.strictEqual(checkinShown(document), false, 'no prompt once the target matches');
  await window.__undo();
  assert.ok(!('nutrition-target-override' in window.storage.__store), 'Undo puts back what was there (nothing)');
  assert.strictEqual(window.eval('targets.cal'), 2763);
});

test('criterion 1, with a goal: Fat Loss offers the estimate less the goal\'s deficit', async (assert)=>{
  const {window, document} = setup({goal: 'lose'});
  await window.renderTodayInsights();
  const want = window.eval('computeTargets(userProfile, {tdee: 2400}).cal');
  assert.strictEqual(want, 1900, '2,400 - 500');
  assert.ok(/to 1,900\?/.test(document.querySelector('[data-priority="calorieCheckin"]').textContent));
});

test('criterion 2: Not now writes nothing, and the prompt goes for the rest of the day', async (assert)=>{
  const {window, document} = setup({store: {'other-key': 'x'}});
  await window.renderTodayInsights();
  const before = JSON.stringify(window.storage.__store);
  document.querySelector('[data-calorie-checkin-decline]').click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(JSON.stringify(window.storage.__store), before, 'storage untouched');
  assert.strictEqual(checkinShown(document), false);
  assert.strictEqual(window.eval('targets.cal'), 2763);
});

test('criterion 3: with the update in place, the guardrail still fires below 70% of the estimate', (assert)=>{
  const {window} = setup({goal: 'lose', store: {'nutrition-target-override': JSON.stringify({tdee: 2400, date: MONDAY})}});
  window.eval('nutritionTargetOverride = {tdee: 2400, date: "2026-12-07"}; targets = computeTargets(userProfile);');
  const g = avg => plain(window.eval(`computeDeficitGuardrail(${avg}, targets.cal, targets.tdee, 'lose')`));
  assert.strictEqual(window.eval('targets.tdee'), 2400);
  assert.strictEqual(g(1670).level, 'high', '1,670 is under 70% of 2,400 (1,680)');
  assert.notStrictEqual((g(1690) || {}).level, 'high', '1,690 is above it');
});

test('criterion 4: a valid estimate spanning 14 or 20 days shows no prompt; 21 days shows one', async (assert)=>{
  const count = async opts => { const {window, document} = setup(opts); await window.renderTodayInsights(); return document.querySelectorAll('[data-calorie-checkin-accept]').length; };
  for(const days of [14, 20]){
    const {window} = setup({days});
    const {food, weights} = fixture(days);
    const est = plain(window.estimateExpenditure(food, weights, MONDAY));
    assert.ok(!est.reason && est.days === days, 'anchor: the ' + days + '-day estimate is valid: ' + JSON.stringify(est));
    assert.strictEqual(await count({days}), 0, days + ' days');
  }
  assert.strictEqual(await count({days: 21}), 1, '21 days');
  assert.strictEqual(await count({days: 28}), 1, '28 days');
});

test('only on Mondays, and only with a gap of 100 cal or more', async (assert)=>{
  const {window, document} = setup({today: '2026-12-08'});
  await window.renderTodayInsights();
  assert.strictEqual(document.querySelectorAll('[data-calorie-checkin-accept]').length, 0, 'Tuesday');
  const est = {kcal: 2400, days: 21};
  assert.strictEqual(window.calorieCheckinOffer(est, 2499, MONDAY), null, 'a 99-cal gap: no prompt');
  assert.strictEqual(window.calorieCheckinOffer({kcal: 2400, days: 21}, 2450, MONDAY), null, '50 cal: no prompt');
  assert.strictEqual(window.calorieCheckinOffer({kcal: 2400, days: 21}, 2500, MONDAY), 2400, '100 cal: the prompt');
  assert.strictEqual(window.calorieCheckinOffer({kcal: 2404, days: 21}, 2600, MONDAY), 2400, 'rounded to the nearest 10');
});

test('the summary line names the check-in without its buttons', async (assert)=>{
  const {window, document} = runJsdomWithSummary();
  await window.renderTodayInsights();
  const t = document.getElementById('prioritiesSummaryText').textContent;
  assert.ok(/^1 note · Update your calorie target to 2,400\?/.test(t) && !/Not now/.test(t), t);
});
function runJsdomWithSummary(){
  const r = setup();
  const s = r.document.createElement('span'); s.id = 'prioritiesSummaryText'; r.document.body.appendChild(s);
  return r;
}

run();
