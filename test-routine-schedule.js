'use strict';
// v3.813 (BL-138): a routine can run on set weekdays, and Today opens on
// today's workout. The program in custom-programs gains an optional
// schedule {mode:'weekdays'|'order', week:[dayId|null ×7]} (Monday first);
// null weekdays map to one rest day; a hand pick (a tab or the day sheet)
// writes schedule-pick:<program> = today and wins for that date. Day ids
// never move on an edit.
//
// Real (jsdom): makeCustomProgram, customRestDay, cleanRoutineSchedule,
// scheduledDayFor, noteSchedulePick, applyScheduledDay, createCustomProgram,
// updateCustomProgram, enterProgram, loadDayOrder, loadActiveDayForCurrentProgram,
// renderTabs and the custom-ex: storage helpers, over a Map-backed
// window.storage and a fixed getTodayKey. Real (Chromium): the whole app
// booted on a seeded scheduled routine with a frozen clock, for boot and the
// rest-day branch of renderWorkout.
//
// Sabotage: drop the schedule-pick check in applyScheduledDay, and
// criterion 4's second step shows d2; save updateCustomProgram's lists by
// position, and criterion 6 moves d3's list to d2.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { JSDOM } = require('jsdom');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-routine-schedule.js');
const ROOT = __dirname;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const tabsEl = html.match(/<div class="tabs" id="tabs"[^>]*><\/div>/)[0] + '<div id="customProgList"></div>';

const CONSTS = ['SCHEDULE_RESUME_AWAY_MS', 'CUSTOM_PROGRAM_MAX', 'CUSTOM_PROGRAM_MAX_DAYS', 'CUSTOM_PROGRAM_KEY', 'CUSTOM_PROGRAM_PREFIX', 'CUSTOM_PLATES', 'ICONS'];
const FNS = ['escapeHtml', 'icon', 'isCustomProgramKey', 'newCustomProgramKey', 'makeCustomProgram', 'customRestDay', 'cleanRoutineSchedule',
  'scheduledDayFor', 'schedulePickKey', 'noteSchedulePick', 'applyScheduledDay', 'validateCustomProgramName', 'readCustomPrograms',
  'writeCustomPrograms', 'installCustomPrograms', 'createCustomProgram', 'updateCustomProgram', 'saveActiveProgram', 'loadDayOrder',
  'loadWeekProgress', 'renderTabs', 'enterProgram', 'saveActiveDay', 'loadActiveDayForCurrentProgram', 'customExStorageKey',
  'getCustomExercises', 'saveCustomExercises', 'scheduleResumeAllowed', 'renderCustomProgramList'];

function app(seed = {}){
  const SRC = [...CONSTS.map(n => extractConst(html, n)), ...FNS.map(n => extractFunction(html, n))].join('\n');
  const dom = new JSDOM(`<!DOCTYPE html><body>${tabsEl}</body>`, { runScripts: 'outside-only' });
  const w = dom.window;
  const store = new Map(Object.entries(seed));
  w.storage = {
    async get(k){ return store.has(k) ? { key: k, value: store.get(k) } : null; },
    async set(k, v){ store.set(k, String(v)); return { key: k, value: v }; },
    async delete(k){ store.delete(k); return { key: k, deleted: true }; },
    async list(p){ return { keys: [...store.keys()].filter(k => k.startsWith(p || '')) }; },
  };
  w.eval(`
    var programs = { strength: { label: 'Strength & Size', days: { d1: {label: 'Day 1', sub: 'Upper', exercises: []} } } };
    var activeProgram = 'strength', dayDefs = programs.strength.days, dayOrder = ['d1'], activeDay = 'd1';
    var reorderMode = false, weekProgress = {}, exerciseLocationIndex = null, __today = '2026-11-03', __rendered = 0, scheduleHiddenAt = null;
    var RB_CHEVRON = '';
    function getTodayKey(){ return __today; }
    function getDayPlateClass(){ return 'plate-blue'; } function dayGlyphSvg(){ return ''; } function moveDay(){}
    function renderWorkout(){ __rendered++; }
    ${SRC}
  `);
  const settle = async () => { for(let i = 0; i < 30; i++) await new Promise(r => w.setTimeout(r, 0)); };
  return { w, store, settle, ev: c => w.eval(c), json: c => JSON.parse(w.eval(`JSON.stringify(${c})`)) };
}
const PPL_DAYS = [
  {sub: 'Push', exercises: [{name: 'Bench Press', sets: '3×8'}]},
  {sub: 'Pull', exercises: [{name: 'Barbell Row', sets: '3×8'}]},
  {sub: 'Legs', exercises: [{name: 'Back Squat', sets: '3×5'}]},
];
const WEEK = ['d1', 'd2', null, 'd3', 'd1', 'd2', null]; // Mon Push, Tue Pull, Wed rest, Thu Legs, Fri Push, Sat Pull, Sun rest
async function makePPL(a, schedule = {mode: 'weekdays', week: WEEK}){
  const res = await a.w.createCustomProgram('PPL', 3, PPL_DAYS, schedule || undefined); // null: no schedule
  if(!res.ok) throw new Error(res.error);
  return res.key;
}

test('criterion 1: creating a scheduled routine stores the schedule, adds one rest day, and saves lists for d1-d3 only', async (assert)=>{
  const a = app();
  const key = await makePPL(a);
  const stored = JSON.parse(a.store.get('custom-programs'))[key];
  assert.deepStrictEqual(stored.schedule, {mode: 'weekdays', week: WEEK});
  assert.deepStrictEqual(Object.keys(stored.days), ['d1', 'd2', 'd3', 'd4']);
  assert.strictEqual(stored.days.d4.rest, true);
  assert.strictEqual(stored.days.d4.plateNum, 'OFF');
  assert.ok(stored.days.d4.note && !/undefined/.test(stored.days.d4.note), 'the rest branch has a note to print');
  assert.strictEqual(stored.short, 'Your own program · 3 days', 'the rest day is not counted as a training day');
  assert.deepStrictEqual([...a.store.keys()].filter(k => k.startsWith('custom-ex:')).sort(), ['d1', 'd2', 'd3'].map(d => `custom-ex:${key}:${d}`));
});

test('criterion 2: the pick is the weekday\'s day (Thu 5 Nov 2026 -> d3, Wed 4 Nov -> the rest day d4)', async (assert)=>{
  const a = app();
  const key = await makePPL(a);
  assert.strictEqual(a.ev(`scheduledDayFor(programs[${JSON.stringify(key)}], '2026-11-05')`), 'd3');
  assert.strictEqual(a.ev(`scheduledDayFor(programs[${JSON.stringify(key)}], '2026-11-04')`), 'd4');
  assert.strictEqual(a.ev(`scheduledDayFor(programs[${JSON.stringify(key)}], '2026-11-02')`), 'd1', 'Monday');
  assert.strictEqual(a.ev(`scheduledDayFor(programs[${JSON.stringify(key)}], '2026-11-08')`), 'd4', 'Sunday');
});

test('criterion 4: a hand pick wins for its date; the next day\'s resume follows the schedule again', async (assert)=>{
  const a = app();
  const key = await makePPL(a);
  a.ev("__today = '2026-11-03'"); // Tuesday: Pull
  await a.w.enterProgram(key);
  assert.strictEqual(a.ev('activeDay'), 'd2', 'entering the routine opens on Tuesday\'s day, not Day 1');
  a.w.document.querySelector('#tabs .tab[data-day-id="d3"]').click();
  await a.settle();
  assert.strictEqual(a.ev('activeDay'), 'd3');
  assert.strictEqual(a.store.get('schedule-pick:' + key), '2026-11-03');
  assert.strictEqual(await a.w.applyScheduledDay(), false, 'the resume path on the same day');
  assert.strictEqual(a.ev('activeDay'), 'd3', 'still the hand pick');
  a.ev("__today = '2026-11-04'"); // Wednesday
  assert.strictEqual(await a.w.applyScheduledDay(), true);
  assert.strictEqual(a.ev('activeDay'), 'd4', 'Wednesday is the rest day');
});

test('criterion 5: in order, or with no schedule, nothing moves and nothing is written', async (assert)=>{
  for(const schedule of [{mode: 'order', week: WEEK}, null]){
    const a = app();
    const key = await makePPL(a, schedule);
    const stored = JSON.parse(a.store.get('custom-programs'))[key];
    assert.deepStrictEqual(Object.keys(stored.days), ['d1', 'd2', 'd3'], 'no rest day');
    assert.strictEqual(a.ev(`scheduledDayFor(programs[${JSON.stringify(key)}], '2026-11-05')`), null);
    await a.w.enterProgram(key);
    assert.strictEqual(a.ev('activeDay'), 'd1', 'enterProgram keeps Day 1');
    a.w.document.querySelector('#tabs .tab[data-day-id="d3"]').click();
    await a.settle();
    assert.strictEqual(await a.w.applyScheduledDay(), false);
    assert.strictEqual(a.ev('activeDay'), 'd3');
    assert.ok(![...a.store.keys()].some(k => k.startsWith('schedule-pick:')), 'no schedule-pick key');
  }
  const a = app();
  assert.strictEqual(await a.w.applyScheduledDay(), false, 'an authored program: nothing');
  assert.strictEqual(a.ev('activeDay'), 'd1');
});

test('criterion 6: an edit keeps day ids; a dropped day\'s list goes, every ex: key stays, a new day is d4', async (assert)=>{
  const a = app();
  const key = await makePPL(a, null);
  const hist = {[`ex:${key}:d2:0`]: '[{"date":"2026-11-01","sets":[{"weight":60,"reps":8}]}]', [`ex:${key}:d3:0`]: '[{"date":"2026-11-02","sets":[{"weight":100,"reps":5}]}]'};
  for(const [k, v] of Object.entries(hist)) a.store.set(k, v);
  const d3List = a.store.get(`custom-ex:${key}:d3`);
  const res = await a.w.updateCustomProgram(key, 'PPL', [{id: 'd1', sub: 'Push', exercises: PPL_DAYS[0].exercises}, {id: 'd3', sub: 'Legs', exercises: PPL_DAYS[2].exercises}]);
  assert.ok(res.ok, res.error);
  assert.deepStrictEqual(Object.keys(res.def.days), ['d1', 'd3']);
  assert.strictEqual(a.store.get(`custom-ex:${key}:d3`), d3List, 'd3\'s list byte-identical');
  assert.ok(!a.store.has(`custom-ex:${key}:d2`), 'd2\'s list deleted');
  for(const [k, v] of Object.entries(hist)) assert.strictEqual(a.store.get(k), v, k + ' untouched');
  assert.strictEqual(res.def.days.d3.label, 'Day 2', 'labels follow position');
  const res2 = await a.w.updateCustomProgram(key, 'PPL', [{id: 'd1', sub: 'Push', exercises: []}, {id: 'd3', sub: 'Legs', exercises: PPL_DAYS[2].exercises}, {sub: 'Arms', exercises: [{name: 'DB Curl', sets: '3×12'}]}]);
  assert.deepStrictEqual(Object.keys(res2.def.days), ['d1', 'd3', 'd4'], 'the new day takes d4, never d2 (whose ex: history is still there)');
  assert.strictEqual(JSON.parse(a.store.get(`custom-ex:${key}:d4`))[0].name, 'DB Curl');
});

test('criterion 6b: an edit keeps a stored schedule, its rest day, and drops a weekday whose day is gone', async (assert)=>{
  const a = app();
  const key = await makePPL(a);
  const res = await a.w.updateCustomProgram(key, 'PPL', [{id: 'd1', sub: 'Push', exercises: []}, {id: 'd3', sub: 'Legs', exercises: []}]);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(res.def.schedule.week)), ['d1', null, null, 'd3', 'd1', null, null]);
  assert.deepStrictEqual(Object.keys(res.def.days).sort(), ['d1', 'd3', 'd4']);
  assert.strictEqual(res.def.days.d4.rest, true);
  assert.strictEqual(a.ev(`scheduledDayFor(programs[${JSON.stringify(key)}], '2026-11-03')`), 'd4', 'Tuesday lost its day: rest');
});

test('loadDayOrder ignores a saved order that names a day the routine no longer has', async (assert)=>{
  const a = app({'day-order:custom:x': JSON.stringify(['d1', 'd2', 'd3'])});
  a.ev(`programs['custom:x'] = {label: 'X', days: {d1: {label: 'Day 1'}, d3: {label: 'Day 2'}, d4: {label: 'Day 3'}}}; activeProgram = 'custom:x'; dayDefs = programs['custom:x'].days;`);
  await a.w.loadDayOrder();
  assert.deepStrictEqual(a.json('dayOrder'), ['d1', 'd3', 'd4']);
});

test('anchor: the boot, resume, enter and tab paths each call the schedule once (real calls, not comments)', (assert)=>{
  const code = html.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((code.match(/await applyScheduledDay\(\);/g) || []).length, 2, 'boot and enterProgram');
  // v3.861 (ENG-3 follow-up): the resume call also needs the date to have moved or the log date to move (a same-day resume can now move it).
  assert.strictEqual((code.match(/if\(\(dateMoved \|\| moveLogDate\) && scheduleResumeAllowed\(Date\.now\(\)\) && await applyScheduledDay\(\)\) renderTabs\(\);/g) || []).length, 1, 'resume, after a long time away');
  assert.strictEqual((code.match(/scheduleHiddenAt = Date\.now\(\);/g) || []).length, 1, 'the time away is noted when the app is hidden');
  // v3.825 (UX-121): the day sheet's Mon-Sun list is a hand pick too.
  assert.strictEqual((code.match(/noteSchedulePick\(\);/g) || []).length, 2, 'the tab handler and the sheet\'s week');
  const boot = code.indexOf('await loadActiveDayForCurrentProgram();\n    await applyScheduledDay();');
  assert.ok(boot > 0, 'boot runs it right after restoring the stored day');
});

// ---- Review fixes (v3.813) -------------------------------------------------
test('review: entering a routine that no longer has a d1 opens on its first day', async (assert)=>{
  const a = app();
  const key = await makePPL(a, null);
  await a.w.updateCustomProgram(key, 'PPL', [{id: 'd2', sub: 'Pull', exercises: []}, {id: 'd3', sub: 'Legs', exercises: []}]);
  await a.w.enterProgram(key);
  assert.strictEqual(a.ev('activeDay'), 'd2');
});

test('review: a new day skips an id whose ex: history outlived its day', async (assert)=>{
  const a = app();
  const key = await makePPL(a, null);
  a.store.set(`ex:${key}:d3:0`, '[{"date":"2026-11-02","sets":[]}]');
  await a.w.updateCustomProgram(key, 'PPL', [{id: 'd1', sub: 'Push', exercises: []}, {id: 'd2', sub: 'Pull', exercises: []}]);
  const res = await a.w.updateCustomProgram(key, 'PPL', [{id: 'd1', sub: 'Push', exercises: []}, {id: 'd2', sub: 'Pull', exercises: []}, {sub: 'Arms', exercises: []}]);
  assert.deepStrictEqual(Object.keys(res.def.days), ['d1', 'd2', 'd4'], 'not d3, which still owns history');
});

test('review: a hand pick survives switching programs and back the same day', async (assert)=>{
  const a = app();
  const key = await makePPL(a);
  await a.w.enterProgram(key);                       // Tuesday: d2
  a.w.document.querySelector('#tabs .tab[data-day-id="d3"]').click();
  await a.settle();
  await a.w.enterProgram('strength');
  await a.w.enterProgram(key);
  assert.strictEqual(a.ev('activeDay'), 'd3');
});

test('review: the routine list counts workouts, not the rest day', async (assert)=>{
  const a = app();
  await makePPL(a);
  a.w.renderCustomProgramList();
  assert.match(a.w.document.getElementById('customProgList').textContent, /PPL3 days/);
});

test('review: a draft without ids over a scheduled routine keeps the rest day a rest day', async (assert)=>{
  const a = app();
  const key = await makePPL(a);
  const res = await a.w.updateCustomProgram(key, 'PPL', [{sub: 'Push', exercises: []}, {sub: 'Pull', exercises: []}, {sub: 'Legs', exercises: []}, {sub: 'Arms', exercises: []}]);
  const days = a.json(`programs[${JSON.stringify(key)}].days`);
  const training = Object.keys(days).filter(id => !days[id].rest);
  assert.deepStrictEqual(training.map(id => days[id].sub), ['Push', 'Pull', 'Legs', 'Arms']);
  assert.ok(!training.includes('d4'), 'Arms is not merged into the rest day d4');
  assert.strictEqual(Object.keys(days).filter(id => days[id].rest).length, 1);
  assert.ok(res.ok);
});

test('review: a null day in the list does not break the save', async (assert)=>{
  const a = app();
  const key = await makePPL(a, null);
  const res = await a.w.updateCustomProgram(key, 'PPL', [{id: 'd1', sub: 'Push', exercises: []}, null]);
  assert.ok(res.ok);
});

test('review: resume follows the schedule only after two hours away', (assert)=>{
  const a = app();
  const now = Date.parse('2026-11-04T05:00:00Z');
  assert.strictEqual(a.w.scheduleResumeAllowed(now), false, 'never hidden: no switch');
  a.ev(`scheduleHiddenAt = ${now - 10 * 60 * 1000}`);
  assert.strictEqual(a.w.scheduleResumeAllowed(now), false, 'locked between sets across midnight');
  a.ev(`scheduleHiddenAt = ${now - 7 * 60 * 60 * 1000}`);
  assert.strictEqual(a.w.scheduleResumeAllowed(now), true, 'overnight');
});

// ---- Chromium: the whole app, booted on a scheduled routine ----------------
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = html.match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function bootAt(iso){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const key = 'custom:ppl';
    const days = {
      d1: {label: 'Day 1', sub: 'Push', plate: 'p-red', plateNum: '25', duration: '', exercises: []},
      d2: {label: 'Day 2', sub: 'Pull', plate: 'p-blue', plateNum: '20', duration: '', exercises: []},
      d3: {label: 'Day 3', sub: 'Legs', plate: 'p-yellow', plateNum: '15', duration: '', exercises: []},
      d4: {label: 'Day 4', sub: 'Rest', rest: true, plate: 'p-off', plateNum: 'OFF', duration: '', exercises: [], note: 'Rest day in your week.'},
    };
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    seed[NS + 'active-view'] = 'today';
    seed[NS + 'custom-programs'] = JSON.stringify({[key]: {label: 'PPL', short: 'Your own program · 3 days', days, custom: true, blocks: false, schedule: {mode: 'weekdays', week: WEEK}}});
    seed[NS + 'active-program'] = key;
    seed[NS + 'active-day:' + key] = 'd1';
    seed[NS + 'custom-ex:' + key + ':d2'] = JSON.stringify([{name: 'Barbell Row', sets: '3×8'}]);
    const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => {
      try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
        sessionStorage.setItem('launch-played', '1'); }catch(e){}
    }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse(iso));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForFunction(() => document.querySelector('#workoutCard'), null, {timeout: 5000});
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({program: activeProgram, day: activeDay, today: getTodayKey(),
      restNote: (document.querySelector('.rest-note') || {}).textContent || null,
      isRest: document.getElementById('workoutCard').classList.contains('is-rest-day')}));
    r.errors = errors;
    await context.close();
    return r;
  }finally{ await browser.close(); server.close(); }
}

test('criterion 3 (Chromium): stored active-day d1, booted on a Tuesday: the app opens on d2', async (assert)=>{
  const r = await bootAt('2026-11-03T14:00:00Z');
  assert.strictEqual(r.today, '2026-11-03', 'anchor: the frozen clock');
  assert.strictEqual(r.program, 'custom:ppl');
  assert.strictEqual(r.day, 'd2');
  assert.strictEqual(r.isRest, false);
  assert.deepStrictEqual(r.errors, []);
});

test('criterion 2 (Chromium): booted on Wednesday 4 Nov, the real renderWorkout takes the rest branch', async (assert)=>{
  const r = await bootAt('2026-11-04T14:00:00Z');
  assert.strictEqual(r.day, 'd4');
  assert.strictEqual(r.isRest, true);
  assert.strictEqual(r.restNote, 'Rest day in your week.');
  assert.deepStrictEqual(r.errors, []);
});

run();
