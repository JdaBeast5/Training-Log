'use strict';
// v3.839 (BL-149): the Hybrid Movement program, 4-day default, as written in
// planning/specs/hybrid-movement-program.md §3 (owner name, 2026-12-13).
// Real tables and functions throughout: programs, exerciseInfo, EXERCISE_MOVE,
// parseSetCount, exerciseGroups, groupProgression, applyDeloadVolumeReduction,
// scoreAllPrograms, recommendProgram, quickStartProgram; and the whole app in
// Chromium for criterion 9 (a set logged on Day 1, with a window.storage.set spy).
//
// Sabotage: move Goblet Squat below the finisher, and criterion 2's order check
// fails; raise maintain to 72, and criterion 7 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-hybrid-program.js');
const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });

const BASE = ["var selectedLogDate = '2026-12-20'; var activeProgram = 'strength'; var savedBodyGoal = undefined;",
  ...load(['programs', 'exerciseInfo', 'EXERCISE_MOVE', 'MOVEMENT_ICONS', 'CAT_TO_ICON', 'CATEGORY_ICONS', 'getExerciseIcon', 'parseSetCount', 'hasNumericSetPrefix', 'replaceSetCount', 'parseTopRep', 'parseBottomRep',
    'ROUND_GROUP_KINDS', 'exerciseGroups', 'GROUP_EXTRA_ROUNDS', 'groupProgression', 'deloadDuration', 'applyDeloadVolumeReduction'])];
const sbx = (body) => runSandbox(BASE, body)[0];
const DAYS = ['d1', 'd2', 'd4', 'd5'];

test('criterion 1: every row has an exerciseInfo entry and an icon (the real getExerciseIcon); d3, d6 and d7 are rest days; 7 day slots', (assert)=>{
  const r = sbx(`const days = programs.hybrid.days; __capture.push({keys: Object.keys(days), rest: Object.keys(days).filter(d => days[d].rest),
    bad: Object.values(days).flatMap(d => d.exercises || []).filter(e => !exerciseInfo[e.name] || !getExerciseIcon(e.name, exerciseInfo[e.name].category)).map(e => e.name),
    label: programs.hybrid.label});`);
  assert.deepStrictEqual(r.keys, ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7']);
  assert.deepStrictEqual(r.rest, ['d3', 'd6', 'd7']);
  assert.deepStrictEqual(r.bad, []);
  assert.strictEqual(r.label, 'Hybrid Movement');
});

// §3.1's direct working sets per pattern, read from the real table.
const PATTERNS = {
  knee: [['d1', 'Goblet Squat'], ['d1', 'ATG Split Squat'], ['d4', 'Box Pistol Squat']],
  hip: [['d1', 'Single-Leg RDL'], ['d4', 'Kettlebell Swing'], ['d4', 'Nordic Curl'], ['d5', 'Kettlebell Swing']],
  push: [['d2', 'Kettlebell Overhead Press'], ['d2', 'Deficit Push-up'], ['d5', 'Pike Push-up'], ['d5', 'Diamond Push-up']],
  pull: [['d2', 'Kettlebell Row'], ['d2', 'Kettlebell Pullover'], ['d5', 'Table Row']],
};
test('criterion 2: knee 10, hip 13, push 13, pull 11 direct sets a week, each on 2+ days; every day runs prep, then power or skill, then strength, then the finisher', (assert)=>{
  const r = sbx(`const days = programs.hybrid.days; const P = ${JSON.stringify(PATTERNS)};
    const vol = {}, freq = {};
    for(const [k, rows] of Object.entries(P)){ vol[k] = 0; freq[k] = new Set();
      for(const [d, n] of rows){ const e = days[d].exercises.find(x => x.name === n); vol[k] += parseSetCount(e.sets); freq[k].add(d); } freq[k] = freq[k].size; }
    const strength = new Set(Object.values(P).flat().map(([, n]) => n));
    const order = {};
    for(const d of ${JSON.stringify(DAYS)}){
      const ex = days[d].exercises, fin = ex.findIndex(e => e.group);
      // d5's finisher is itself a counted Swing (§3.1), so only the strength rows before it are ordered.
      const idx = ex.map((e, i) => strength.has(e.name) && i !== fin ? i : -1).filter(i => i >= 0);
      const pw = ex[1], cat = exerciseInfo[pw.name].category;
      order[d] = {prep: EXERCISE_MOVE[ex[0].name] === 'mobility', power: ['jump', 'oly'].includes(cat) || /\\d+\\s*s\\b/.test(pw.sets),
        afterPower: Math.min(...idx) > 1, beforeFinisher: Math.max(...idx) < fin};
    }
    __capture.push({vol, freq, order});`);
  assert.deepStrictEqual(r.vol, {knee: 10, hip: 13, push: 13, pull: 11});
  for(const k of Object.keys(PATTERNS)) assert.ok(r.freq[k] >= 2, k + ' on ' + r.freq[k] + ' days');
  for(const d of DAYS) assert.deepStrictEqual(r.order[d], {prep: true, power: true, afterPower: true, beforeFinisher: true}, d);
});

test('criterion 3: each finisher is a circuit with 60 s after each round; two at-the-top sessions add one round, capped at the written rounds + 2', (assert)=>{
  const r = sbx(`const days = programs.hybrid.days; const out = {};
    for(const d of ${JSON.stringify(DAYS)}){ const g = exerciseGroups(days[d].exercises).filter(x => x.kind !== 'superset'); out[d] = g.map(x => [x.kind, x.roundRest, x.rounds, x.size]); }
    const ex = days.d1.exercises, g = exerciseGroups(ex).find(x => x.kind === 'circuit');
    const members = ex.slice(g.start, g.start + g.size);
    const log = (n) => [{date: '2026-12-10', sets: Array.from({length: n}, () => ({reps: '40'}))}, {date: '2026-12-13', sets: Array.from({length: n}, () => ({reps: '40'}))}];
    const prog = (n) => groupProgression(g, members.map(m => ({ex: m, log: log(n)})), 'hybrid');
    out.step = [prog(3), prog(4), prog(5)];
    __capture.push(out);`);
  for(const d of DAYS){
    assert.strictEqual(r[d].length, 1, d + ': one finisher');
    assert.deepStrictEqual(r[d][0].slice(0, 2), ['circuit', 60], d);
  }
  assert.deepStrictEqual(r.step[0] && r.step[0].rounds, 4, 'one more round after two full sessions');
  assert.deepStrictEqual(r.step[1] && r.step[1].rounds, 5);
  assert.strictEqual(r.step[2], null, 'capped at the written 3 + 2');
});

test('criteria 4-5: every superset tag is followed by an untagged row; every jump row has a top rep of 8 or less', (assert)=>{
  const r = sbx(`const days = programs.hybrid.days; const out = {sup: [], jumps: []};
    for(const d of ${JSON.stringify(DAYS)}){ const ex = days[d].exercises;
      ex.forEach((e, i) => { if(e.superTag) out.sup.push(!!ex[i + 1] && !ex[i + 1].superTag); if(exerciseInfo[e.name].category === 'jump') out.jumps.push([e.name, parseTopRep(e.sets)]); }); }
    __capture.push(out);`);
  assert.strictEqual(r.sup.length, 4);
  assert.ok(r.sup.every(Boolean));
  assert.ok(r.jumps.length >= 2 && r.jumps.every(([, t]) => t <= 8), JSON.stringify(r.jumps));
});

test('criterion 6: the week-5 deload turns Swing 5×10 into 3×10, Goblet 4×6-12 into 2×6-12, and a 3-round finisher into 2 rounds', (assert)=>{
  const r = sbx(`const days = programs.hybrid.days; const d1 = applyDeloadVolumeReduction(days.d1.exercises, 'hybrid'), d4 = applyDeloadVolumeReduction(days.d4.exercises, 'hybrid');
    __capture.push({swing: d4.find(e => e.name === 'Kettlebell Swing').sets, goblet: d1.find(e => e.name === 'Goblet Squat').sets, rounds: exerciseGroups(d1).find(g => g.kind === 'circuit').rounds});`);
  assert.deepStrictEqual(r, {swing: '3×10', goblet: '2×6-12', rounds: 2});
});

// Review fixes: spec §6 rule 1 (the bell-loaded rows move up one bell on this
// program only) and the get-up's 3×1 never earning an automatic load push.
const BELL = ["var loadSuggestionMode = 'progression'; var selectedLogDate = '2026-12-20'; var weightUnit = 'kg'; var equipmentProfile = null;",
  ...load(['exerciseInfo', 'KETTLEBELL_SIZES', 'KETTLEBELL_LOADED_ROWS', 'isKettlebellExercise', 'kettlebellNextSize', 'BARBELL_STANDARDS', 'DUMBBELL_DEFAULTS', 'BARBELL_EXERCISES',
    'getEquipment', 'isBarbellExercise', 'isDumbbellExercise', 'snapToLoadable', 'toDisplayWeight', 'toCanonicalLb', 'trimUnitNum', 'fmtWeight', 'LB_PER_KG',
    'CATEGORY_LOAD_INCREMENT', 'LOAD_INCREMENT_SCALE', 'getLoadIncrement', 'parseTopRep', 'parseBottomRep', 'estimated1RM', 'rpeAdjustedE1RM', 'RPE_E1RM_LOOKBACK_SESSIONS',
    'recentBestE1RM', 'analyzeProgressionSignal', 'roundToIncrement', 'smallestLoadStep', 'capClinicalRpeLoad', 'computeSuggestedSet'])];
const bellRow = (program, name, sets, cat, kg, reps) => runSandbox(BELL, `var activeProgram = ${JSON.stringify(program)};
  const lb = toCanonicalLb(${kg}); const s = {weight: lb, reps: ${reps}, minRepsAtTop: ${reps}, sets: [{weight: lb, reps: ${reps}}]};
  const ex = {name: ${JSON.stringify(name)}, sets: ${JSON.stringify(sets)}};
  const sig = analyzeProgressionSignal([s, s], ex, ${JSON.stringify(cat)}, activeProgram);
  const sug = sig ? computeSuggestedSet({weight: lb, reps: ${reps}}, sig, false, ${JSON.stringify(cat)}, ex, {weight: lb, reps: ${reps}}, null, null) : null;
  __capture.push({type: sig && sig.type, msg: sig && sig.message, w: sug && sug.weight});`)[0];
test('review fix (spec §6 rule 1): on Hybrid, Goblet Squat at the top of 4×6-12 at 16 kg moves up one bell to 18 kg; on Strength it keeps its plain step', (assert)=>{
  const h = bellRow('hybrid', 'Goblet Squat', '4×6-12', 'squat', 16, 12);
  assert.strictEqual(h.type, 'increase');
  assert.ok(/the 18 kg bell/.test(h.msg), h.msg);
  assert.strictEqual(h.w, 18);
  const st = bellRow('strength', 'Goblet Squat', '4×6-12', 'squat', 16, 12);
  assert.ok(!/bell/.test(st.msg), 'not a bell off Hybrid: ' + st.msg);
  const sl = bellRow('hybrid', 'Single-Leg RDL', '3×8-12/leg', 'hinge', 12, 12);
  assert.strictEqual(sl.w, 14, 'Single-Leg RDL: 12 to 14 kg');
});
test('review fix: the Turkish Get-up (3×1/side) is technique work, so two sessions "at the top" never push its load', (assert)=>{
  const r = bellRow('hybrid', 'Turkish Get-up', '3×1/side', 'core', 12, 1);
  assert.strictEqual(r.type, null, JSON.stringify(r));
});

// ---- v3.841 (BL-150): 1-7 days a week (spec §4) ---------------------------
const VAR = [...load(['programs', 'exerciseInfo', 'parseSetCount', 'slugifyExerciseName', 'exKey']),
  ...require('./testHelpers.js').exKeyChunks(src)];
const vsbx = (body) => runSandbox(VAR, body)[0];
const planOf = "const planOf = n => n === 4 ? programs.hybrid.days : PROGRAM_DAY_COUNT_VARIANTS.hybrid[n].days;";
test('BL-150 criterion 2: all seven plans have distinct overviews (sabotage: copy 6\'s into 7)', (assert)=>{
  const r = vsbx(`const v = PROGRAM_DAY_COUNT_VARIANTS.hybrid; __capture.push([programs.hybrid.overview, ...[1, 2, 3, 5, 6, 7].map(n => v[n].overview)]);`);
  assert.strictEqual(r.length, 7);
  assert.strictEqual(new Set(r).size, 7);
});
test('BL-150 criterion 3: at 3 days each pattern is trained 3× with 9-13 sets; at 5-7 days every pattern\'s sets equal the 4-day plan\'s', (assert)=>{
  const P = ({knee: ['Goblet Squat', 'ATG Split Squat', 'Box Pistol Squat'], hip: ['Single-Leg RDL', 'Kettlebell Swing', 'Nordic Curl'], push: ['Kettlebell Overhead Press', 'Deficit Push-up', 'Pike Push-up', 'Diamond Push-up'], pull: ['Kettlebell Row', 'Kettlebell Pullover', 'Table Row']});
  const r = vsbx(`${planOf} const P = ${JSON.stringify(P)}; const out = {};
    for(const n of [3, 4, 5, 6, 7]){ out[n] = {};
      for(const [k, names] of Object.entries(P)){ let sets = 0; const days = new Set();
        for(const [d, day] of Object.entries(planOf(n))) for(const e of (day.exercises || [])) if(names.includes(e.name)){ sets += parseSetCount(e.sets); days.add(d); }
        out[n][k] = {sets, days: days.size}; } }
    __capture.push(out);`);
  for(const k of Object.keys(P)){
    assert.ok(r[3][k].days === 3 && r[3][k].sets >= 9 && r[3][k].sets <= 13, '3 days, ' + k + ': ' + JSON.stringify(r[3][k]));
    for(const n of [5, 6, 7]) assert.strictEqual(r[n][k].sets, r[4][k].sets, n + ' days, ' + k);
  }
});
test('BL-150 criterion 4: a set on the 3-day d1 is keyed ex:hybrid:v3:d1:<idx>; the 4-day default has no v segment', (assert)=>{
  const r = vsbx(`daysPerWeekPref = 3; const a = exKey('hybrid', 'd1', 2); daysPerWeekPref = 4; const b = exKey('hybrid', 'd1', 2); daysPerWeekPref = null; const c = exKey('hybrid', 'd1', 2); __capture.push([a, b, c]);`);
  assert.deepStrictEqual(r, ['ex:hybrid:v3:d1:2', 'ex:hybrid:d1:2', 'ex:hybrid:d1:2']);
});
test('BL-150 criterion 5: no two consecutive training days both swing, except the 4/5-day d4 -> d5 pair (5×10, then the 3×15 finisher)', (assert)=>{
  const r = vsbx(`${planOf} const out = {};
    for(const n of [1, 2, 3, 4, 5, 6, 7]){ const days = Object.entries(planOf(n)); const pairs = [];
      for(let i = 0; i + 1 < days.length; i++){ const [d1, a] = days[i], [d2, b] = days[i + 1];
        const sw = x => !x.rest && (x.exercises || []).some(e => e.name === 'Kettlebell Swing');
        if(sw(a) && sw(b)) pairs.push(d1 + '>' + d2); }
      out[n] = pairs; }
    __capture.push(out);`);
  assert.deepStrictEqual(r, {1: [], 2: [], 3: [], 4: ['d4>d5'], 5: ['d4>d5'], 6: ['d4>d5'], 7: ['d4>d5']});
});

// Criterion 7: the real scoring with and without hybrid in the tables.
const SCORE = ["var activeProgram = 'strength'; var savedBodyGoal = undefined; var userProfile = {}; function getCurrentTrendStatus(){ return Promise.resolve(null); }",
  ...load(['programs', 'PROGRAM_FIT_SCORES', 'HIGH_INTENSITY_PROGRAMS', 'RECOVERY_FRIENDLY_PROGRAMS', 'TREND_INTENSITY_BOOST', 'TREND_INTENSITY_CUT', 'TREND_RECOVERY_BOOST',
    'CURRENT_PROGRAM_TREND_BOOST', 'CUSTOM_PROGRAM_PREFIX', 'isCustomProgramKey', 'STYLE_KEY_FOR_PROGRAM', 'STYLE_RECOMMENDATIONS', 'recommendStyle', 'scoreAllPrograms', 'isEarlyAccessHidden', 'isRecommendableProgram' /* v3.906 (BIZ-29) */, 'recommendProgram', 'QUICK_START_BEGINNER', 'QUICK_START_HOME_PROGRAMS', 'VOLUME_MODIFIER_PROGRAMS', 'quickStartAllows', 'quickStartProgram'])];
async function scoring(withHybrid){
  const vm = require('vm');
  const ctx = vm.createContext({console});
  vm.runInContext(SCORE.join('\n\n') + (withHybrid ? '' : `\ndelete programs.hybrid; for(const g of Object.values(PROGRAM_FIT_SCORES)) delete g.hybrid;`), ctx);
  return JSON.parse(await vm.runInContext(`(async () => { const out = {};
    for(const goal of ['lose', 'gain', 'recomp', 'leanbulk', 'maintain', 'performance']) for(const trend of [null, 'thriving', 'overreaching']){
      const p = {goal, age: 30, bodyGoal: ''};
      const s = await scoreAllPrograms(p, trend);
      const top5 = Object.keys(programs).filter(k => !isCustomProgramKey(k)).sort((a, b) => s[b] - s[a]).slice(0, 5);
      const rec = await recommendProgram(p, trend);
      out[goal + '/' + trend] = {rec: rec && rec.key, top5, hybrid: s.hybrid};
    }
    const qs = [];
    for(const where of ['gym', 'home']) for(const exp of ['new', 'some', 'lots']) for(const goal of ['lose', 'gain', 'performance', 'maintain'])
      qs.push(await quickStartProgram({goal, age: 30, bodyGoal: ''}, 4, where, exp));
    out.quick = qs;
    return JSON.stringify(out); })()`, ctx));
}
test('criteria 7-8: for 6 goals × 3 trends the recommendation and the picker\'s top 5 are the same with and without hybrid; the quick start never picks it', async (assert)=>{
  const [withH, without] = [await scoring(true), await scoring(false)];
  const quickWith = withH.quick, quickWithout = without.quick;
  delete withH.quick; delete without.quick;
  assert.strictEqual(Object.keys(withH).length, 18);
  // The spec's own scores, from the real table (not the ?? 40 default), plus the +8 thriving boost.
  assert.deepStrictEqual(['lose', 'gain', 'recomp', 'leanbulk', 'maintain', 'performance'].map(g => withH[g + '/null'].hybrid), [78, 60, 72, 72, 61, 84]); // maintain 61, not §8's 64 (see PROGRAM_FIT_SCORES)
  assert.strictEqual(withH['maintain/thriving'].hybrid, 69, 'high-intensity: +8 when thriving');
  for(const k of Object.keys(withH)){
    assert.strictEqual(withH[k].rec, without[k].rec, k + ' recommendation');
    assert.deepStrictEqual(withH[k].top5, without[k].top5, k + ' top 5');
    assert.ok(withH[k].hybrid > 0, k + ': hybrid is scored (anchor)');
    assert.strictEqual(without[k].hybrid, undefined, k + ': the control really has no hybrid');
  }
  assert.deepStrictEqual(quickWith, quickWithout, 'every quick-start path routes as before');
  assert.ok(!quickWith.includes('hybrid'));
});

// ---- Criterion 9 (Chromium): a set logged on hybrid d1 -----------------------
const ROOT = __dirname;
const NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
test('criterion 9 (Chromium): logging Goblet Squat on hybrid Day 1 writes ex:hybrid:d1:2 and read-modify-writes no other program\'s key', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    seed[NS + 'active-view'] = 'today';
    seed[NS + 'active-program'] = 'hybrid';
    const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(async () => { activeDay = 'd1'; await renderWorkout(); });
    await page.waitForSelector('#exerciseList .set-row[data-ex-idx="2"][data-set-idx="0"] .ex-reps', {state: 'attached', timeout: 8000});
    const r = await page.evaluate(async () => {
      const writes = [];
      const set = window.storage.set;
      window.storage.set = async (k, v) => { writes.push(k); return set.call(window.storage, k, v); };
      const row = document.querySelector('#exerciseList .set-row[data-ex-idx="2"][data-set-idx="0"]');
      const w = row.querySelector('.ex-weight'), reps = row.querySelector('.ex-reps');
      if(w){ w.value = '35'; w.dispatchEvent(new Event('change', {bubbles: true})); }
      reps.value = '10'; reps.dispatchEvent(new Event('change', {bubbles: true}));
      await new Promise(res => setTimeout(res, 600));
      window.storage.set = set;
      return {program: activeProgram, lift: (document.querySelector('#exerciseList .exercise[data-idx="2"] .ex-name, #exerciseList .ex-name') || {}).textContent, writes,
        stored: JSON.parse(localStorage.getItem('trainingLog_usr1:ex:hybrid:d1:2') || 'null')};
    });
    assert.strictEqual(r.program, 'hybrid');
    assert.ok(r.writes.includes('ex:hybrid:d1:2'), JSON.stringify(r.writes));
    const exWrites = r.writes.filter(k => /^ex:/.test(k));
    assert.deepStrictEqual(exWrites.filter(k => !/^ex:hybrid:/.test(k)), [], 'no other program\'s set log is written');
    assert.ok(Array.isArray(r.stored) && r.stored.some(e => e.sets && e.sets[0] && String(e.sets[0].reps) === '10'), 'the set is stored: ' + JSON.stringify(r.stored));
    assert.deepStrictEqual(errors, []);
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

run();
