'use strict';
// v3.840 (BL-153, owner 2026-12-13): Jefferson Curl swaps itself out.
//  - Osteoporosis in the profile: on Hybrid Movement the Jefferson Curl row
//    renders as Single-Leg RDL (render time, nothing stored). A swap the
//    lifter chose themselves still wins.
//  - Lower Back resting: the row's caution offers Bird Dog (its own
//    EXERCISE_SUBSTITUTE_OVERRIDE, with the region override BL-04-4 pairs).
//
// Real invocation: applyExerciseSubs over the real programs.hybrid day with
// a window.storage stub and the real activeConditionKeys; regionsForExercise,
// isReliefForAllHits and suggestSubstitute as renderWorkout's caution runs them.
//
// Sabotage: remove the condition check, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandboxAsync, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-jefferson-swap.js');
const load = (names) => names.map(n => { try{ return extractFunction(src, n); }catch(e){ return extractConst(src, n); } });

const SUBS = load(['programs', 'exerciseInfo', 'EXERCISE_SUBS', 'HOME_SWAP_PROGRAMS', 'HOME_POOL_EXTRAS', 'HOME_EXERCISE_SUBS_SHARED', 'HOME_EXERCISE_SUBS', 'PROGRAM_DAY_COUNT_VARIANTS',
  'homeSwapPool', 'swapOptionsFor', 'PROGRESSION_LADDERS', 'ladderOf', 'listedSubsFor', 'slotIdOf', 'subSelectionKey', 'exKeyBase', 'dayCountVariantFor', 'exStyleOf',
  'slugifyExerciseName', 'activeConditionKeys', 'CONDITION_ROW_SWAPS', 'applyExerciseSubs']);
async function day(conditions, pick){
  const r = await runSandboxAsync(["var _homeSwapPools = null; var activeProgram = 'hybrid'; var activeMedicalStyle = null; var daysPerWeekPref = null; var activeYogaStyle = 'flow';",
    `var userProfile = {conditions: ${JSON.stringify(conditions)}};`,
    `var __store = {}; var window = {storage: {get: async k => (k in __store ? {value: __store[k]} : null)}};`, ...SUBS],
    `const ex = programs.hybrid.days.d4.exercises.map(e => ({...e}));
     const pick = ${JSON.stringify(pick || null)};
     if(pick){ const at = ex.findIndex(e => e.name === pick.from); __store[subSelectionKey('hybrid', 'd4', slotIdOf(ex[at], at))] = pick.to; }
     await applyExerciseSubs(ex, 'hybrid', 'd4');
     __capture.push(ex.map(e => ({name: e.name, orig: e.__originalName || null, why: e.__conditionSwap || null})));`);
  return r[0];
}

test('criterion 1: with osteoporosis in the profile, Hybrid Day 4 renders Single-Leg RDL in Jefferson Curl\'s place; without it, Jefferson Curl', async (assert)=>{
  const plain = await day([]);
  const at = plain.findIndex(e => e.name === 'Jefferson Curl');
  assert.ok(at > 0, 'anchor: Day 4 holds Jefferson Curl');
  const flagged = await day(['osteoporosis']);
  assert.deepStrictEqual(flagged[at], {name: 'Single-Leg RDL', orig: 'Jefferson Curl', why: 'osteoporosis'});
  assert.deepStrictEqual(flagged.filter((e, i) => i !== at), plain.filter((e, i) => i !== at), 'no other row changes');
  const other = await day(['hypertension']);
  assert.strictEqual(other[at].name, 'Jefferson Curl', 'another condition changes nothing');
});

test('a swap the lifter chose wins: Glute Bridge stored for that slot stays Glute Bridge with osteoporosis flagged', async (assert)=>{
  const plain = await day([]);
  const at = plain.findIndex(e => e.name === 'Jefferson Curl');
  const r = await day(['osteoporosis'], {from: 'Jefferson Curl', to: 'Glute Bridge'});
  assert.strictEqual((await day([], {from: 'Jefferson Curl', to: 'Glute Bridge'}))[at].name, 'Glute Bridge', 'anchor: the stored swap applies');
  assert.strictEqual(r[at].name, 'Glute Bridge');
  assert.strictEqual(r[at].why, null);
});

const CAUTION = load(['SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */,
  'EXERCISE_SUBSTITUTE_OVERRIDE', 'suggestSubstitute', 'REGION_RELIEF', 'isReliefForAllHits', 'exerciseInfo', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'regionsForExercise']);
const caution = (resting) => runSandbox(CAUTION, `const n = 'Jefferson Curl', info = exerciseInfo[n];
  const hits = regionsForExercise(n, info.category).filter(r => ${JSON.stringify(resting)}.includes(r));
  const flagged = hits.length > 0 && !isReliefForAllHits(n, hits);
  __capture.push({flagged, sub: flagged ? (suggestSubstitute(info.category, n, hits, 'hybrid') || {}).name || null : null});`)[0];
test('criterion 2: with Lower Back resting the row offers Bird Dog; with nothing resting there is no caution and no swap', (assert)=>{
  assert.deepStrictEqual(caution(['Lower Back']), {flagged: true, sub: 'Bird Dog'});
  assert.deepStrictEqual(caution([]), {flagged: false, sub: null});
  assert.deepStrictEqual(caution(['Hip']), {flagged: true, sub: null}, 'Bird Dog is a fit for the lower back only');
});

// ---- Chromium: the real app on Hybrid Day 4 with osteoporosis in the profile.
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = __dirname, NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p)); if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
test('review fix (Chromium): the swapped row says why, and its swap sheet never offers Jefferson Curl back', async (assert)=>{
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {}; for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    const prof = JSON.parse(seed[NS + 'user-profile']); prof.conditions = ['osteoporosis']; seed[NS + 'user-profile'] = JSON.stringify(prof);
    seed[NS + 'active-view'] = 'today'; seed[NS + 'active-program'] = 'hybrid';
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(async () => { activeDay = 'd4'; await renderWorkout(); });
    const r = await page.evaluate(() => ({names: [...document.querySelectorAll('#exerciseList .ex-name')].map(e => (e.dataset.name || e.firstChild.textContent).trim()), // v3.855: data-name
      tag: [...document.querySelectorAll('#exerciseList .sub-tag')].map(e => e.textContent.trim())}));
    assert.ok(r.names.includes('Single-Leg RDL') && !r.names.includes('Jefferson Curl'), JSON.stringify(r.names));
    assert.ok(r.tag.some(t => /Swapped from Jefferson Curl \(osteoporosis in your profile\)/.test(t)), JSON.stringify(r.tag));
    const at = r.names.indexOf('Single-Leg RDL');
    await page.evaluate(async i => { const icons = [...document.querySelectorAll('#exerciseList .ex-name')][i].closest('.exercise').querySelector('.ex-swap-btn') || [...document.querySelectorAll('#exerciseList .ex-swap-btn')].find(x => x.closest('.exercise') && x.closest('.exercise').textContent.includes('Single-Leg RDL')); icons.click(); }, at);
    await page.waitForFunction(() => !document.querySelector('#subModalOptions .empty-note'), null, {timeout: 5000});
    const opts = await page.evaluate(() => [...document.querySelectorAll('#subModalOptions .sub-option')].map(o => o.dataset.name));
    assert.ok(opts.length > 0 && !opts.includes('Jefferson Curl'), JSON.stringify(opts));
    assert.ok(opts.includes('Single-Leg RDL'), 'the current lift is listed (selected)');
    assert.deepStrictEqual(errors, []);
    await context.close();
  }finally{ await browser.close(); server.close(); }
});

run();
