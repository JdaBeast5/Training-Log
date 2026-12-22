'use strict';
// v3.815 (BL-139): your own rows can set their rest, an RPE target and a note.
// New optional fields on custom-ex: entries (the exercise-auditor's spec §1):
// rest (seconds), effort {kind:'rpe'|'rir', min, max} and note (≤ 140
// characters). Absent fields mean the earlier behaviour exactly.
//
// Real (sandbox): getDefaultRestSeconds, getRestReasonLabel, rowRestSeconds,
// rowEffortTarget, targetRirLabel and rpeTargetForDay over the real
// exerciseInfo and constants. Real (Chromium): the whole app booted on a
// seeded custom routine, for the cover's target, the note under the lift's
// name, a manual deload, and BL-101's round group on a custom row.
//
// Sabotage: drop the override in getDefaultRestSeconds, and criterion 1
// returns the default.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-custom-row-fields.js');
const ROOT = __dirname;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const CONSTS = ['exerciseInfo', 'WARMUP_ELIGIBLE_CATEGORIES', 'REST_BY_UNIT', 'NON_REP_UNITS', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES', 'RIR_NO_LABEL_CATEGORIES',
  'RIR_NO_LABEL_NAME', 'COMPOUND_CATEGORIES', 'RPE_BY_CYCLE_WEEK', 'DELOAD_CYCLE_WEEKS', 'EASIER_DAY_RPE'];
const FNS = ['rowRestSeconds', 'getDefaultRestSeconds', 'getRestReasonLabel', 'getRepRangeTier', 'restUnitKind', 'clinicalRestKind', 'writtenRestSeconds',
  'prescriptionCount', 'cardioRestKind', 'cycleWeekOf', 'rowEffortTarget', 'rowRpeShown', 'effortLabelFor', 'targetRirLabel', 'firstSetHint', 'rpeTargetForDay', 'rpeTargetFor', 'targetRpeForWeek'];
function sandbox(code){
  const chunks = [];
  for(const c of CONSTS){ try{ chunks.push(extractConst(src, c)); }catch(e){} }
  for(const f of FNS){ try{ chunks.push(extractFunction(src, f)); }catch(e){} }
  return runSandbox(chunks, `var activeProgram = 'custom:x';\n${code}`)[0];
}

test('criterion 1: a row\'s rest of 180 s is the timer\'s; without it, the same row gets the default, and the label says "Your rest"', (assert)=>{
  const r = sandbox(`__capture.push({
    own: getDefaultRestSeconds({name: 'Bench Press', sets: '4×6-8', rest: 180}), ownLabel: getRestReasonLabel({name: 'Bench Press', sets: '4×6-8', rest: 180}),
    plain: getDefaultRestSeconds({name: 'Bench Press', sets: '4×6-8'}), plainLabel: getRestReasonLabel({name: 'Bench Press', sets: '4×6-8'}),
    curl: getDefaultRestSeconds({name: 'DB Curl', sets: '3×12', rest: 45}),
    bad: [getDefaultRestSeconds({name: 'Bench Press', sets: '4×6-8', rest: 5}), getDefaultRestSeconds({name: 'Bench Press', sets: '4×6-8', rest: 'lots'})]});`);
  assert.strictEqual(r.own, 180);
  assert.strictEqual(r.ownLabel, 'Your rest');
  assert.strictEqual(r.plain, 150, 'anchor: the default (compound hypertrophy) is not 180');
  assert.strictEqual(r.plainLabel, 'Hypertrophy · compound');
  assert.strictEqual(r.curl, 45);
  assert.deepStrictEqual(r.bad, [150, 150], 'an out-of-range or non-number rest is ignored');
});

test('criterion 2 (labels): the row\'s RPE 8 is its target; a deload wins; RIR and ranges read in BL-10\'s words', (assert)=>{
  const r = sandbox(`__capture.push({
    rpe8: effortLabelFor({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 8, max: 8}}, 'custom:x', false),
    deload: effortLabelFor({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 8, max: 8}}, 'custom:x', true),
    deloadAnchor: RIR_TARGETS.deload,
    rir: effortLabelFor({name: 'DB Curl', sets: '3×12', effort: {kind: 'rir', min: 1, max: 2}}, 'custom:x', false),
    range: effortLabelFor({name: 'Back Squat', sets: '3×5', effort: {kind: 'rpe', min: 7, max: 8}}, 'custom:x', false),
    none: effortLabelFor({name: 'Bench Press', sets: '4×6-8'}, 'custom:x', false),
    invalid: effortLabelFor({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 12}}, 'custom:x', false),
    plank: effortLabelFor({name: 'Plank', sets: '3×30s', effort: {kind: 'rpe', min: 7}}, 'custom:x', false),
    day: [rpeTargetForDay({week: 2, program: 'custom:x', category: 'push', rowRpe: 8}, false), rpeTargetForDay({week: 2, program: 'custom:x', category: 'push', rowRpe: 8}, true),
          rpeTargetForDay({week: 2, program: 'custom:x', category: 'push'}, false), rpeTargetForDay({week: 2, program: 'custom:x', category: 'push', rowRpe: 9.5, easier: true}, false)],
    deloadRpe: RPE_BY_CYCLE_WEEK[DELOAD_CYCLE_WEEKS]});`);
  assert.strictEqual(r.rpe8.short, 'RPE 8');
  assert.strictEqual(r.rpe8.words, 'RPE 8: stop 2 reps short');
  assert.strictEqual(r.rir.words, 'Stop 1–2 reps short', 'RIR in BL-10\'s own words');
  assert.deepStrictEqual(r.deload, r.deloadAnchor, 'the deload label wins');
  assert.strictEqual(r.rir.short, '1–2 RIR');
  assert.strictEqual(r.range.short, 'RPE 7–8');
  assert.strictEqual(r.range.words, 'RPE 7–8: stop 2–3 reps short');
  assert.strictEqual(r.none.short, '1–3 RIR', 'absent: the computed label, as before');
  assert.strictEqual(r.invalid.short, '1–3 RIR', 'invalid: ignored');
  assert.strictEqual(r.plank, null, 'none where the app deliberately shows none (a timed hold)');
  assert.strictEqual(r.day[0], 8, 'RPE mode: the row\'s target');
  assert.strictEqual(r.day[1], r.deloadRpe, 'RPE mode: the deload wins');
  assert.notStrictEqual(r.day[2], undefined);
  assert.strictEqual(r.day[3], 8, 'an easier day still caps a row\'s 9.5 at 8');
});

test('review: clinical programs and speed work keep their caps; an empty effort is no target; the program band is unchanged; the hint agrees', (assert)=>{
  const r = sandbox(`__capture.push({
    medLabel: effortLabelFor({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 9}}, 'medical', false).short,
    medRpe: rpeTargetForDay({week: 2, program: 'medical', category: 'push', rowRpe: 9}, false),
    speedRpe: rpeTargetForDay({week: 2, program: 'custom:x', category: 'oly', rowRpe: 8}, false),
    medLow: rpeTargetForDay({week: 2, program: 'medical', category: 'push', rowRpe: 5}, false),
    shownBench: rowRpeShown({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 9}}, 'custom:x'),
    shownCrunch: rowRpeShown({name: 'Cable Crunch', sets: '3×12', effort: {kind: 'rpe', min: 9}}, 'custom:x'),
    shownMed: rowRpeShown({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 9}}, 'medical'),
    failure: rowEffortTarget({effort: {kind: 'rpe', min: 10}}).words,
    speedLabel: effortLabelFor({name: 'Power Clean', sets: '5×3', effort: {kind: 'rir', min: 0}}, 'custom:x', false),
    nullMax: rowEffortTarget({effort: {kind: 'rpe', min: 8, max: null}}),
    deloadHint: firstSetHint({name: 'Bench Press', sets: '4×6-8'}, 'custom:x', 'Deload week: stop 3–4 reps short'),
    medRest: (activeProgram = 'medical', getDefaultRestSeconds({name: 'Bench Press', sets: '4×6-8', rest: 15})),
    empty: [rowEffortTarget({effort: {kind: 'rir', min: '', max: ''}}), rowEffortTarget({effort: {kind: 'rir', min: null}}), rowEffortTarget({effort: {kind: 'rpe', min: 8, max: ''}})],
    band: targetRirLabel({name: 'Bench Press', sets: '4×6-8', effort: {kind: 'rpe', min: 8}}, 'custom:x', false) === RIR_TARGETS.compound,
    hint: firstSetHint({name: 'Bench Press', sets: '4×6-8'}, 'custom:x', 'RPE 8: stop 2 reps short'),
    hintDefault: firstSetHint({name: 'Bench Press', sets: '4×6-8'}, 'custom:x')});`);
  assert.strictEqual(r.medLabel, '3–4 RIR', 'a clinical program shows its own cap, not the row\'s');
  assert.ok(r.medRpe <= 7, 'RPE mode: a clinical row only lowers its target: ' + r.medRpe);
  assert.strictEqual(r.speedRpe, null, 'speed work still gets no RPE target');
  assert.notStrictEqual(r.medLow, 5, 'a clinical program keeps its own target, as its label does');
  assert.strictEqual(r.speedLabel.short, '3+ RIR · fast', 'speed work keeps its own band');
  assert.deepStrictEqual([r.shownBench, r.shownCrunch, r.shownMed], [9, null, null], 'the load target follows the row only where its label shows');
  assert.strictEqual(r.failure, 'RPE 10: stop at failure');
  assert.strictEqual(r.nullMax && r.nullMax.short, 'RPE 8', 'a null max means "same as min"');
  assert.strictEqual(r.deloadHint, 'First time: pick a weight where you’d stop 3–4 reps short');
  assert.notStrictEqual(r.medRest, 15, 'a clinical program keeps its own rest');
  assert.deepStrictEqual(r.empty, [null, null, null], 'an empty field is no target');
  assert.strictEqual(r.band, true, 'targetRirLabel stays the program band (identity callers)');
  assert.strictEqual(r.hint, 'First time: pick a weight where you’d stop 2 reps short');
  assert.strictEqual(r.hintDefault, 'First time: pick a weight where you’d stop 1–3 reps short');
});

test('review: a swapped-in lift drops the row\'s own rest, effort and note (source anchor: one real statement)', (assert)=>{
  const code = html.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  assert.strictEqual((code.match(/delete exercises\[i\]\.rest; delete exercises\[i\]\.effort; delete exercises\[i\]\.note;/g) || []).length, 1);
  const at = code.indexOf('delete exercises[i].rest;');
  assert.ok(code.lastIndexOf('__isSubbed: true}', at) > at - 400, 'right after the swap builds its row');
});

// ---- Chromium: the whole app on a seeded custom routine ---------------------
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
const ROWS = [
  {name: 'Bench Press', sets: '4×6-8', rest: 180, effort: {kind: 'rpe', min: 8, max: 8}, note: 'Pause on chest'},
  {name: 'Push-up', sets: '3×12', group: {kind: 'circuit', size: 3, roundRest: 60}},
  {name: 'Bodyweight Squat', sets: '3×15'},
  {name: 'Plank', sets: '3×30s'},
];
async function bootApp(extra = {}){
  const { chromium } = require('playwright');
  const server = await serve();
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const key = 'custom:rows';
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    seed[NS + 'active-view'] = 'today';
    seed[NS + 'custom-programs'] = JSON.stringify({[key]: {label: 'My rows', short: 'Your own program · 1 day', custom: true, blocks: false,
      days: {d1: {label: 'Day 1', sub: 'Push', plate: 'p-red', plateNum: '25', duration: '', exercises: []}}}});
    seed[NS + 'active-program'] = key;
    seed[NS + 'custom-ex:' + key + ':d1'] = JSON.stringify(ROWS);
    for(const [k, v] of Object.entries(extra)) seed[NS + k] = v;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => {
      try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); }
        sessionStorage.setItem('launch-played', '1'); }catch(e){}
    }, seed);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.clock.setFixedTime(Date.parse('2026-11-03T14:00:00Z'));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForFunction(() => document.getElementById('upNextLift').textContent === 'Bench Press', null, {timeout: 8000});
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({
      lift: document.getElementById('upNextLift').textContent,
      note: document.getElementById('upNextNote').hidden ? null : document.getElementById('upNextNote').textContent,
      target: document.getElementById('upNextTarget').textContent,
      rowLabel: (document.querySelector('#exerciseList .ex-rir') || {}).textContent || null,
      listNote: (document.querySelector('#exerciseList .ex-row-note') || {}).textContent || null,
      groups: document.querySelectorAll('#exerciseList .round-group').length,
      groupNames: [...document.querySelectorAll('#exerciseList .round-group .ex-name')].map(e => (e.dataset.name || e.firstChild.textContent).trim())})); // v3.855: the full name (a tail span holds the last word)
    r.errors = errors;
    await context.close();
    return r;
  }finally{ await browser.close(); server.close(); }
}

test('criteria 2-4 (Chromium): the cover shows the row\'s RPE 8 and its note; BL-101\'s circuit renders on custom rows', async (assert)=>{
  const r = await bootApp();
  assert.strictEqual(r.lift, 'Bench Press', 'anchor: the first row is on the cover');
  assert.strictEqual(r.rowLabel, 'RPE 8', 'the row\'s label');
  assert.match(r.target, /RPE 8/, 'the cover\'s target line: ' + r.target);
  assert.strictEqual(r.note, 'Pause on chest', 'the note under the lift\'s name on the cover');
  assert.strictEqual(r.listNote, 'Pause on chest', 'and in the list');
  assert.strictEqual(r.groups, 1, 'one round group');
  assert.deepStrictEqual(r.groupNames, ['Push-up', 'Bodyweight Squat', 'Plank']);
  assert.deepStrictEqual(r.errors, []);
});

test('criterion 2 (Chromium): in a manual deload, the deload\'s target wins over the row\'s', async (assert)=>{
  const r = await bootApp({'manual-deload-pref': '1'});
  assert.match(r.rowLabel || '', /deload/, r.rowLabel);
  assert.doesNotMatch(r.target, /RPE 8/);
  assert.deepStrictEqual(r.errors, []);
});

run();
