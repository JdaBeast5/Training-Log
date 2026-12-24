'use strict';
// v3.626 (BIZ-01): a three-question quick start before the first workout. On
// the first boot of a device's first profile (created this session per
// createNewUser's marker, nothing saved yet, one profile in the list, no
// training logged), the picker overlay asks goal, days a week and
// where you train. Finishing saves the goal (saveProfile), the days
// (saveDaysPerWeekPref) and the routed program (saveActiveProgram); Skip writes
// nothing. Routing (summit R9): recommendProgram's pick unless "gym" (lifting
// programs only), "home" (the equipment-free allow-list) or 3 days or fewer with Bodybuilding
// (the audit's F variant until BL-37) rules it out; then the best-scoring
// allowed program from scoreAllPrograms.
//
// Real invocation: the real createNewUser, showUserPicker, loadProfile,
// maybeStartQuickStart, the quick start's steps and routing, recommendProgram,
// scoreAllPrograms, saveDaysPerWeekPref, saveActiveProgram and saveProfile over
// the real programs and the real #userPickerOverlay markup. window.storage is a
// stub that records every key written; the two location.reload() calls are
// replaced (one site each, anchored) since jsdom can't reload.
//
// Sabotage: skip the recommendProgram call and criterion 2 fails.
const { JSDOM } = require('jsdom');
const { makeRunner, earlyAccessChunks, readIndexSource, extractFunction, extractConst, extractElementById } = require('./testHelpers.js');

const { test, run } = makeRunner('test-quick-start.js');
const src = readIndexSource();

const CREATE = extractFunction(src, 'createNewUser');
const CREATE_PATCHED = CREATE.replace('switchToUser(newId);', "rawSet('active-user', newId);");
const FINISH = extractFunction(src, 'finishQuickStart');
// 2026-12-07 (v3.755, BL-86): finishQuickStart has a second reload, after the "Starting with 4 training days" note.
const FINISH_PATCHED = FINISH.split('location.reload();').join('window.__reloaded = true;');

function boot({users = [], create = 'Alex', stored = {}, activityDates = null} = {}){
  const dom = new JSDOM(`<!DOCTYPE html><body>${extractElementById(src, 'userPickerOverlay')}</body>`, {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window;
  const setup = `
    window.__writes = [];
    function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
    function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
    localStorage.setItem('trainingLog_user-list', ${JSON.stringify(JSON.stringify(users))});
    ${users.length ? `localStorage.setItem('trainingLog_active-user', ${JSON.stringify(users[0].id)});` : ''}
    function invalidateFoodPrefCache(){} async function getCurrentTrendStatus(){ return null; }
    function getTodayKey(){ return '2026-11-23'; }
    var profileBodySaved = false, activeProgram = 'strength', daysPerWeekPref = null;
    var userProfile = {name: '', age: 30, gender: 'other', goal: 'maintain', bodyGoal: '', conditions: []};`;
  const chunks = [extractConst(src, 'RAW_PREFIX'), extractFunction(src, 'buildNamespacedStorage'), extractConst(src, 'GOAL_LABELS'), extractConst(src, 'programs'), extractConst(src, 'PROGRAM_FIT_SCORES'),
    extractConst(src, 'HIGH_INTENSITY_PROGRAMS'), extractConst(src, 'RECOVERY_FRIENDLY_PROGRAMS'), extractConst(src, 'TREND_INTENSITY_BOOST'), extractConst(src, 'TREND_INTENSITY_CUT'),
    extractConst(src, 'TREND_RECOVERY_BOOST'), extractConst(src, 'CURRENT_PROGRAM_TREND_BOOST'), extractConst(src, 'VOLUME_MODIFIER_PROGRAMS'), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'),
    extractConst(src, 'STYLE_KEY_FOR_PROGRAM'), extractConst(src, 'STYLE_RECOMMENDATIONS'), extractConst(src, 'NEW_PROFILE_SESSION_KEY'), extractConst(src, 'QUICK_START_HOME_PROGRAMS'), extractConst(src, 'QUICK_START_BEGINNER'), extractConst(src, 'QUICK_START_NEW_MAX_DAYS') /* 2026-12-07 (v3.755, BL-86) */, extractConst(src, 'QUICK_START_KETTLEBELL_PROGRAMS') /* 2026-12-20 (v3.843, BL-152 v2) */,
    extractConst(src, 'RB_CHEVRON') /* 2026-12-07 (v3.745, UX-74): step 1's "I have my own routine" row draws it */, 'function openRoutineBuilder(from){ window.__builderOpened = from; }',
    ...['rawGet', 'rawSet', 'getUserList', 'setUserList', 'escapeHtml', 'showUserPicker', 'hideUserPicker', 'isCustomProgramKey', 'saveProfile', 'loadProfile',
      'saveDaysPerWeekPref', 'saveActiveProgram', 'scoreAllPrograms', 'recommendStyle', 'recommendProgram',
      'profileJustCreated', 'quickStartSteps', 'quickStartAllows', 'quickStartDays' /* v3.755 (BL-86) */, 'quickStartProgram', 'renderQuickStartStep', 'showQuickStart', 'closeQuickStart', 'maybeStartQuickStart'].map(f => extractFunction(src, f)),
    ...earlyAccessChunks(src), // v3.906 (BIZ-29)
    CREATE_PATCHED, FINISH_PATCHED, 'let quickStartAnswers = null, profileWasFresh = false;',
    "document.getElementById('quickStartSkip').addEventListener('click', closeQuickStart);",
    `${create && !users.length ? `createNewUser(${JSON.stringify(create)});` : ''}
     var activeUserId = rawGet('active-user');
     // The real namespaced storage (it throws 'not found' for a key never written), wrapped only to record writes.
     const __pre = 'trainingLog_usr' + activeUserId + ':';
     for(const [k, v] of Object.entries(${JSON.stringify(Object.assign({}, stored, activityDates ? {'activity-dates': JSON.stringify(activityDates)} : {}))})) localStorage.setItem(__pre + k, v);
     const __real = buildNamespacedStorage(activeUserId);
     window.storage = { get: k => __real.get(k), set: async (k, v) => { window.__writes.push(k); return __real.set(k, v); },
       delete: async k => { window.__writes.push(k); return __real.delete(k); }, list: p => __real.list(p) };
     window.__store = new Proxy({}, { get: (t, k) => localStorage.getItem(__pre + String(k)), has: (t, k) => localStorage.getItem(__pre + String(k)) !== null,
       ownKeys: () => Object.keys(localStorage).filter(x => x.startsWith(__pre)).map(x => x.slice(__pre.length)),
       getOwnPropertyDescriptor: () => ({enumerable: true, configurable: true}) });
     window.__boot = (async () => { await loadProfile(); window.__bootWrites = window.__writes.slice(); return maybeStartQuickStart(); })();`];
  const el = w.document.createElement('script');
  el.textContent = [setup, ...chunks].join('\n\n');
  w.document.body.appendChild(el);
  return w;
}
const tick = () => new Promise(r => setTimeout(r, 30));
// 2026-12-07 (v3.755, BL-86): a fourth question, experience. The existing cases answer "3+ years", which routes as before.
async function answer(w, goal, days, where, experience = '3plus'){
  for(const v of [goal, String(days), where, experience]){
    const btn = [...w.document.querySelectorAll('#quickStartOptions .quick-start-option')].find(b => b.dataset.value === v);
    if(!btn) throw new Error('no option ' + v + ' in ' + w.document.getElementById('quickStartTitle').textContent);
    btn.click();
  }
  await tick();
}

test('anchors: the two reload sites the fixture replaces each exist exactly once', (assert)=>{
  assert.strictEqual(CREATE.split('switchToUser(newId);').length - 1, 1);
  assert.strictEqual(FINISH.split('location.reload();').length - 1, 2); // 2026-12-07 (v3.755, BL-86): the 4-day note's Start reloads too
  assert.notStrictEqual(CREATE_PATCHED, CREATE); assert.notStrictEqual(FINISH_PATCHED, FINISH);
});

test('criterion 1: with an empty user list, creating a profile shows quick-start step 1; with an existing user list, switching users shows none', async (assert)=>{
  const w = boot();
  assert.strictEqual(await w.__boot, true);
  const ov = w.document.getElementById('userPickerOverlay');
  assert.ok(ov.classList.contains('active') && ov.classList.contains('quick-start-mode'));
  assert.strictEqual(w.document.getElementById('quickStart').hidden, false);
  assert.strictEqual(w.document.getElementById('quickStartStep').textContent, 'Step 1 of 4'); // 2026-12-07 (v3.755, BL-86): was 'of 3'
  assert.strictEqual(w.document.getElementById('quickStartTitle').textContent, "What's your goal?");
  assert.strictEqual(w.document.querySelectorAll('#quickStartOptions .quick-start-option').length, 6, 'the existing goal options');
  // Switching to an existing user (a saved profile).
  const sw = boot({users: [{id: '1', name: 'Jordan'}], stored: {'user-profile': JSON.stringify({name: 'Jordan', goal: 'gain'})}});
  assert.strictEqual(await sw.__boot, false);
  assert.ok(!sw.document.getElementById('userPickerOverlay').classList.contains('active'));
  // A second profile on a shared device, and a profile with training already logged, don't get it either.
  const second = boot({users: [{id: '1', name: 'Jordan'}, {id: '2', name: 'Sam'}]});
  assert.strictEqual(await second.__boot, false);
  const trained = boot({users: [{id: '1', name: 'Jordan'}], activityDates: ['2026-11-20']});
  assert.strictEqual(await trained.__boot, false);
});

test('criterion 2: goal "lose", 3 days, "home" sets the goal, daysPerWeekPref 3, and activeProgram to exactly the real recommendProgram\'s pick', async (assert)=>{
  const w = boot();
  await w.__boot;
  await answer(w, 'lose', 3, 'home');
  assert.strictEqual(w.eval('userProfile.goal'), 'lose');
  assert.strictEqual(w.eval('daysPerWeekPref'), 3);
  const rec = await w.eval('recommendProgram(userProfile)');
  assert.strictEqual(w.eval('activeProgram'), rec.key, 'the real function\'s return (' + rec.key + ')');
  assert.strictEqual(w.__reloaded, true, 'it boots into the program');
  assert.ok(!w.document.getElementById('userPickerOverlay').classList.contains('active'));
});

test('criterion 3: Skip leaves activeProgram "strength" and daysPerWeekPref null, and writes nothing', async (assert)=>{
  const w = boot();
  await w.__boot;
  const before = w.__writes.length;
  w.document.getElementById('quickStartSkip').click();
  await tick();
  assert.strictEqual(w.eval('activeProgram'), 'strength');
  assert.strictEqual(w.eval('daysPerWeekPref'), null);
  assert.strictEqual(w.__writes.length, before, 'no writes');
  assert.ok(!w.document.getElementById('userPickerOverlay').classList.contains('active'));
  assert.notStrictEqual(w.__reloaded, true);
  assert.strictEqual(w.sessionStorage.getItem('trainingLog_new-profile'), null, 'asked once: the marker is gone, so it won\'t come back even if nothing was saved');
});

test('the trigger is the real createNewUser\'s session marker: a profile that never saved the form but wasn\'t created this session (an upgrade) gets no quick start', async (assert)=>{
  const w = boot();
  assert.strictEqual(w.sessionStorage.getItem('trainingLog_new-profile'), w.eval('activeUserId'), 'anchor: the real marker');
  const upgraded = boot({users: [{id: '1', name: 'Jordan'}]}); // one profile, nothing saved, no marker
  assert.strictEqual(await upgraded.__boot, false);
});

test('a11y: in quick-start mode the dialog is named by the visible question; back to "Who\'s training?" after', async (assert)=>{
  const w = boot();
  await w.__boot;
  const ov = w.document.getElementById('userPickerOverlay');
  assert.strictEqual(ov.getAttribute('aria-labelledby'), 'quickStartTitle');
  w.document.getElementById('quickStartSkip').click();
  assert.strictEqual(ov.getAttribute('aria-labelledby'), 'userPickerTitle');
});

test('criterion 4: the quick start writes only the existing keys (profile, days-per-week-pref, active-program, and saveActiveProgram\'s own program-cycle-start)', async (assert)=>{
  const w = boot();
  await w.__boot;
  const keysBefore = Object.keys(w.__store).sort();
  const writesBefore = w.__writes.length;
  await answer(w, 'gain', 4, 'gym');
  const written = [...new Set(w.__writes.slice(writesBefore))].sort();
  assert.strictEqual(JSON.stringify(written), JSON.stringify(['active-program', 'days-per-week-pref', 'program-cycle-start', 'user-profile']));
  const added = Object.keys(w.__store).filter(k => !keysBefore.includes(k)).sort();
  assert.ok(added.every(k => ['active-program', 'days-per-week-pref', 'program-cycle-start', 'user-profile'].includes(k)), added.join());
});

test('R9 routing: "gym" stays on lifting programs (never Jump Rope for "lose"); "gain" with 3 days or fewer never lands on Bodybuilding; "home" only on the equipment-free allow-list', async (assert)=>{
  const route = async (goal, days, where) => { const w = boot(); await w.__boot; await answer(w, goal, days, where); return w.eval('activeProgram'); };
  const lifting = ['strength', 'bodybuilding', 'powerbuilding', 'powerlifting'];
  const home = ['bodyweight', 'calisthenics', 'jumprope', 'core', 'mobility', 'yoga', 'pilates', 'athletic', 'running', 'desk', 'senior'];
  const w0 = boot(); await w0.__boot;
  for(const k of ['oly', 'swimming', 'cycling', 'climbing', 'hyrox', 'combat']) assert.strictEqual(w0.eval(`quickStartAllows('${k}', 4, 'home')`), false, k + ' needs equipment');
  for(const goal of ['lose', 'gain', 'recomp', 'leanbulk', 'maintain', 'performance']){
    const g = await route(goal, 4, 'gym');
    assert.ok(lifting.includes(g), `${goal}/gym → ${g}`);
    const h = await route(goal, 4, 'home');
    assert.ok(home.includes(h), `${goal}/home → ${h}`);
  }
  for(const days of [2, 3]) assert.notStrictEqual(await route('gain', days, 'gym'), 'bodybuilding', `gain/${days}/gym`);
  assert.strictEqual(await route('gain', 4, 'gym'), 'bodybuilding', 'anchor: 4 days, the recommendation stands');
});

// v3.740 (BL-113, home audit quick fix 3): the quick start's "At home" list holds
// only programs that need no gym. Athletic, Core, Running and Senior use barbells,
// cables, boxes, a track or a pool. Real quickStartProgram, quickStartAllows,
// recommendProgram and scoreAllPrograms; home, age 30, no body goal, no trend.
// Sabotage: put 'athletic' back in QUICK_START_HOME_PROGRAMS, and criteria 1 and 2 fail.
const GOALS = ['lose', 'gain', 'recomp', 'leanbulk', 'maintain', 'performance'];
async function matrix(where){
  const w = boot(); await w.__boot; const out = {};
  for(const goal of GOALS) for(const d of [2, 3, 4, 5, 6]) out[`${goal}/${d}`] = await w.eval(`quickStartProgram({...userProfile, goal: '${goal}'}, ${d}, '${where}')`);
  return out;
}
test('BL-113 criteria 1 and 2: home, every goal × 2-6 days: only no-gym programs, never athletic, core, running or senior; the spec\'s table case by case', async (assert)=>{
  const m = await matrix('home');
  assert.strictEqual(Object.keys(m).length, 30);
  const ok = new Set(['bodyweight', 'calisthenics', 'jumprope', 'mobility', 'yoga', 'pilates', 'desk']);
  for(const [k, v] of Object.entries(m)) assert.ok(ok.has(v), `${k} → ${v}`);
  const want = {lose: 'jumprope', gain: 'calisthenics', leanbulk: 'calisthenics', recomp: 'calisthenics', maintain: 'bodyweight', performance: 'calisthenics'};
  for(const goal of GOALS) for(const d of [2, 3, 4, 5, 6]) assert.strictEqual(m[`${goal}/${d}`], want[goal], `${goal}/${d}`);
});
test('BL-113 criterion 3: gym routing is byte-identical to v3.739 (all 30 cases)', async (assert)=>{
  const m = await matrix('gym');
  assert.deepStrictEqual(m, GYM_V3739);
});
const GYM_V3739 = {"lose/2": "strength", "lose/3": "strength", "lose/4": "strength", "lose/5": "strength", "lose/6": "strength", "gain/2": "powerbuilding", "gain/3": "powerbuilding", "gain/4": "bodybuilding", "gain/5": "bodybuilding", "gain/6": "bodybuilding", "recomp/2": "strength", "recomp/3": "strength", "recomp/4": "strength", "recomp/5": "strength", "recomp/6": "strength", "leanbulk/2": "strength", "leanbulk/3": "strength", "leanbulk/4": "strength", "leanbulk/5": "strength", "leanbulk/6": "strength", "maintain/2": "strength", "maintain/3": "strength", "maintain/4": "strength", "maintain/5": "strength", "maintain/6": "strength", "performance/2": "powerlifting", "performance/3": "powerlifting", "performance/4": "powerlifting", "performance/5": "powerlifting", "performance/6": "powerlifting"};

// ---- v3.755 (BL-86, owner A; exercise-auditor 2026-12-06) -----------------------
// A fourth question, experience. A beginner (New or Under a year) gets
// Strength & Size at the gym and Bodyweight at home, whatever the goal; New on
// 5 or 6 days starts on 4 with a note; experienced lifters route as before.
const GOALS86 = ['lose', 'gain', 'leanbulk', 'recomp', 'maintain', 'performance'];
test('BL-86: every goal × 2-6 days × place, New and Under a year: strength (gym) or bodyweight (home), never high-intensity or Bodybuilding (60 per tier)', async (assert)=>{
  const w = boot(); await w.__boot;
  for(const exp of ['new', 'under1']){
    let n = 0;
    for(const goal of GOALS86) for(const days of [2, 3, 4, 5, 6]) for(const where of ['gym', 'home']){
      const k = await w.eval(`quickStartProgram({...userProfile, goal: ${JSON.stringify(goal)}}, ${days}, ${JSON.stringify(where)}, ${JSON.stringify(exp)})`);
      assert.strictEqual(k, where === 'gym' ? 'strength' : 'bodyweight', `${exp} ${goal} ${days} ${where}`);
      assert.ok(!w.eval(`HIGH_INTENSITY_PROGRAMS.includes(${JSON.stringify(k)})`) && k !== 'bodybuilding');
      n++;
    }
    assert.strictEqual(n, 60);
  }
});

test('BL-86: 1-3 and 3+ years route exactly as the function did with no experience (all 60 combinations)', async (assert)=>{
  const w = boot(); await w.__boot;
  for(const exp of ['1to3', '3plus']) for(const goal of GOALS86) for(const days of [2, 3, 4, 5, 6]) for(const where of ['gym', 'home']){
    const p = `{...userProfile, goal: ${JSON.stringify(goal)}}`;
    assert.strictEqual(await w.eval(`quickStartProgram(${p}, ${days}, ${JSON.stringify(where)}, ${JSON.stringify(exp)})`),
      await w.eval(`quickStartProgram(${p}, ${days}, ${JSON.stringify(where)})`), `${exp} ${goal} ${days} ${where}`);
  }
  // Anchor: the experienced pick can be a high-intensity program (gain, 3 days, gym).
  assert.strictEqual(await w.eval(`quickStartProgram({...userProfile, goal: 'gain'}, 3, 'gym', '3plus')`), 'powerbuilding');
});

test('BL-86: New on 6 days saves 4 days, Strength & Size, the profile\'s experience, and shows the note before the app opens; Under a year on 6 keeps 6', async (assert)=>{
  const w = boot(); await w.__boot;
  await answer(w, 'gain', 6, 'gym', 'new');
  assert.strictEqual(w.eval('daysPerWeekPref'), 4);
  assert.strictEqual(w.eval('activeProgram'), 'strength');
  assert.strictEqual(w.eval('userProfile.experience'), 'new');
  assert.strictEqual(JSON.parse(w.__store['user-profile']).experience, 'new', 'saved');
  assert.strictEqual(w.document.getElementById('quickStartTitle').textContent, 'Starting with 4 training days');
  assert.ok(w.document.getElementById('quickStartOptions').classList.contains('is-note'), 'the note drops the list divider');
  assert.match(w.document.getElementById('quickStartOptions').textContent, /Use the other days for an easy walk\. You can add days in Settings after a few weeks\./);
  assert.ok(!w.__reloaded, 'not yet');
  w.document.getElementById('quickStartGo').click();
  assert.strictEqual(w.__reloaded, true, 'Start opens the app');
  const u = boot(); await u.__boot;
  await answer(u, 'gain', 6, 'gym', 'under1');
  assert.strictEqual(u.eval('daysPerWeekPref'), 6);
  assert.strictEqual(u.eval('activeProgram'), 'strength');
  assert.strictEqual(u.__reloaded, true, 'no note: straight in');
});

// ---- v3.843 (BL-152 v2, owner 2026-12-13): "At home with a kettlebell or dumbbells".
// Real quick-start UI (the third option is tapped) and the real quickStartProgram.
// Sabotage: drop the kettlebell branch, and the performance case lands on a home program.
test('BL-152 v2: the third "where" answer; 1-3 years + performance routes to Hybrid Movement, New to Bodyweight; gym and home unchanged', async (assert)=>{
  const w = boot(); await w.__boot;
  await answer(w, 'performance', 4, 'kettlebell', '1to3');
  assert.strictEqual(w.eval('activeProgram'), 'hybrid', 'tapped through the real quick start');
  const w2 = boot(); await w2.__boot;
  assert.strictEqual(await w2.eval(`quickStartProgram({...userProfile, goal: 'performance'}, 4, 'kettlebell', '1to3')`), 'hybrid');
  assert.strictEqual(await w2.eval(`quickStartProgram({...userProfile, goal: 'performance'}, 4, 'kettlebell', 'new')`), 'bodyweight');
  assert.strictEqual(await w2.eval(`quickStartProgram({...userProfile, goal: 'lose'}, 4, 'kettlebell', '3plus')`), 'jumprope', 'lose: Jump Rope (95) outscores Hybrid (78), so the card\'s rule picks it');
  // Review fix: when Hybrid doesn't lead, the answer routes exactly as "At home" does.
  for(const goal of GOALS) for(const exp of ['1to3', '3plus']){
    const k = await w2.eval(`quickStartProgram({...userProfile, goal: '${goal}'}, 4, 'kettlebell', '${exp}')`);
    const home = await w2.eval(`quickStartProgram({...userProfile, goal: '${goal}'}, 4, 'home', '${exp}')`);
    assert.ok(k === 'hybrid' || k === home, `${goal}/${exp} → ${k} (home: ${home})`);
  }
  // Review fix: a Hybrid lifter's later suggestions keep to Hybrid and the home programs (never a gym one).
  assert.deepStrictEqual(['hybrid', 'bodyweight', 'athletic', 'strength'].map(k => w2.eval(`quickStartAllows('${k}', 4, 'kettlebell')`)), [true, true, false, false]);
  const w3 = boot(); await w3.__boot;
  for(const v of ['performance', '4']) [...w3.document.querySelectorAll('#quickStartOptions .quick-start-option')].find(b => b.dataset.value === v).click();
  const labels = [...w3.document.querySelectorAll('#quickStartOptions .quick-start-option')].map(b => b.textContent.trim());
  assert.deepStrictEqual(labels, ['At a gym', 'At home, bodyweight', 'At home with a kettlebell or dumbbells']);
});

// ---- v3.849 (BL-161, owner's "Go" in the builder session, 2026-12-21): the "where" answer is kept.
// Sabotage: drop the trainingPlace line in finishQuickStart, and the first case fails.
test('BL-161: the quick start saves the "where" answer on the profile (user-profile, no new key)', async (assert)=>{
  for(const [where, exp] of [['kettlebell', '3plus'], ['gym', '1to3'], ['home', 'new']]){
    const w = boot(); await w.__boot;
    await answer(w, 'gain', 4, where, exp);
    const prof = JSON.parse(w.__store['user-profile']);
    assert.strictEqual(prof.trainingPlace, where, where);
  }
});
test('BL-161: the profile form\'s Save carries trainingPlace over, and the suggestion reads it (real call sites, comments stripped)', (assert)=>{
  const code = src.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  const h = code.indexOf("document.getElementById('pfSave').addEventListener('click'");
  const handler = code.slice(h, code.indexOf('\n});', h));
  assert.strictEqual((handler.match(/trainingPlace: userProfile\.trainingPlace,/g) || []).length, 1, 'the form keeps the field it has no input for');
  const rec = extractFunction(src, 'renderProgramRec').split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.ok(/QUICK_START_HOME_PROGRAMS\.has\(activeProgram\) && p\.trainingPlace === 'kettlebell'\)\) \? 'kettlebell'/.test(rec), 'a kettlebell owner on a home program gets the kettlebell place');
});

run();
