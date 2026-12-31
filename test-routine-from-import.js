'use strict';
// v3.746 (BL-93): turn my imported routine into a program. The archive keeps
// no workout name or order, so the routine is read from the file while the
// import screen holds it: parseWorkoutExport keeps each row's title (Strong's
// "Workout Name", Hevy's `title`), and routineFromExport groups sessions by
// title into candidate days (exercises in at least half of the last 4
// sessions, file order, the import's own matcher; sets = the median non-miss
// count × the lowest-highest reps; ticked with 3+ sessions in the 8 weeks
// before the file's newest date; timed work under "Not added"). After an
// import, "Make it your program?" offers them; "Make it my program" saves
// through UX-74's createCustomProgram(name, n, days) and enterProgram.
//
// The fixtures follow BL-29's documented columns (test-strong-hevy-import.js);
// neither format is checked against a real export.
//
// Real: parseCsvText, importDateKey, parseWorkoutExport, the matcher,
// planWorkoutImport, applyWorkoutImport, routineFromExport, isMissedSet,
// dateKeyMinusDays; renderImportReview's Import button, the sheet
// (showImportRoutineSheet, renderImportRoutineSheet, makeImportedRoutine,
// wireImportRoutineSheet) over the real #importRoutineSheet; createCustomProgram,
// makeCustomProgram, saveCustomExercises, enterProgram and renderTabs, over the
// real buildNamespacedStorage, programs and exerciseInfo.
//
// Sabotage: drop the 8-week tick rule and criterion 1's Arms is ticked; write
// to an ex: key on save and criterion 5 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const { test, run } = makeRunner('test-routine-from-import.js');
const exerciseInfoSrc = fs.readFileSync(path.join(__dirname, 'content-exercises.js'), 'utf8');

// Newest date 2026-11-02. Push A and Pull A: 6 sessions each, every 4 days.
// Arms: 2 sessions, 10 weeks before the newest date.
const addDays = (key, n) => { const d = new Date(key + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const PUSH_DATES = [0, 4, 8, 12, 16, 20].map(n => addDays('2026-10-13', n));   // .. 2026-11-02
const PULL_DATES = [0, 4, 8, 12, 16, 20].map(n => addDays('2026-10-11', n));   // .. 2026-10-31
const ARMS_DATES = ['2026-08-21', '2026-08-24'];
// [title, date, exercise, reps, weight, seconds]
function sessions(){
  const rows = [];
  PUSH_DATES.forEach((d, i) => {
    [6, 7, 8].forEach(r => rows.push(['Push A', d, 'Bench Press (Barbell)', r, 185]));
    if(i === 5) rows.push(['Push A', d, 'Bench Press (Barbell)', 0, 185]);           // a miss on the last day
    [8, 8, 8].forEach(r => rows.push(['Push A', d, 'Overhead Press (Barbell)', r, 95]));
    [12, 15, 15].forEach(r => rows.push(['Push A', d, 'Triceps Pushdown', r, 50]));
    if(i === 4) rows.push(['Push A', d, 'Lateral Raise', 15, 20]);                     // 1 of the last 4: left out
    rows.push(['Push A', d, 'Plank', '', '', 60]);                                     // timed: Not added
  });
  PULL_DATES.forEach(d => {
    [8, 8, 10].forEach(r => rows.push(['Pull A', d, 'Lat Pulldown', r, 120]));
    [10, 12].forEach(r => rows.push(['Pull A', d, 'Face Pull', r, 40]));
  });
  ARMS_DATES.forEach(d => [12, 12, 12].forEach(r => rows.push(['Arms', d, 'EZ Bar Curl', r, 60])));
  return rows;
}
function strongCsv(){
  return ['Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE',
    ...sessions().map(([t, d, n, r, w, sec], i) => `${d} 07:00:00,${t},1h,${n},${i % 5 + 1},${w},${r},0,${sec || 0},,,`)].join('\n');
}
function hevyCsv(){
  return ['title,start_time,end_time,description,exercise_title,superset_id,exercise_notes,set_index,set_type,weight_lbs,reps,distance_miles,duration_seconds,rpe',
    ...sessions().map(([t, d, n, r, w, sec], i) => {
      const [y, m, dd] = d.split('-'); const mon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m) - 1];
      return `"${t}","${Number(dd)} ${mon} ${y}, 07:00","${Number(dd)} ${mon} ${y}, 08:00",,"${n}",,,${i % 5},normal,${w},${r},,${sec || ''},`;
    })].join('\n');
}

const IMPORT_FNS = ['parseExKey', 'normalizeExEntry', 'parseCsvText', 'importDateKey', 'parseWorkoutExport', 'buildImportNameIndex', 'refreshImportNameIndex',
  'importAliasFor' /* 2026-12-14 (v3.817, BL-144) */, 'importEquipmentFits', 'matchImportName', 'planWorkoutImport', 'applyWorkoutImport', 'importedKeys', 'isMissedSet', 'dateKeyMinusDays', 'routineFromExport',
  'renderImportReview', 'refreshImportedControls', 'escapeHtml', 'isBarbellExercise', 'canonicalExName'];
const PROGRAM_FNS = ['isCustomProgramKey', 'newCustomProgramKey', 'makeCustomProgram', 'validateCustomProgramName', 'readCustomPrograms', 'writeCustomPrograms',
  'installCustomPrograms', 'createCustomProgram', 'saveActiveProgram', 'loadDayOrder', 'loadWeekProgress', 'renderTabs', 'enterProgram', 'customExStorageKey',
  'saveCustomExercises', 'routineDefaultName', 'routinePlate', 'importRoutineDate', 'renderImportRoutineSheet', 'showImportRoutineSheet', 'closeImportRoutineSheet',
  'makeImportedRoutine', 'wireImportRoutineSheet'];
const CONSTS = ['RAW_PREFIX', 'programs', 'EXERCISE_CANONICAL', 'LB_PER_KG', 'IMPORTED_PREFIX', 'IMPORT_MONTHS', 'EXERCISE_ALIASES', 'DUMBBELL_LIFTS', 'BAR_OR_DB_LIFTS' /* 2026-12-14 (v3.817, BL-144) */, 'importSlug', 'BARBELL_EXERCISES',
  'ROUTINE_IMPORT_RECENT_DAYS' /* declares MIN_RECENT and LAST_N too */, 'importSkipText', 'CUSTOM_PROGRAM_MAX', 'CUSTOM_PROGRAM_MAX_DAYS',
  'CUSTOM_PROGRAM_KEY', 'CUSTOM_PROGRAM_PREFIX', 'CUSTOM_PLATES', 'IR_TICK'];

function page(stored = {}, patch){
  const markup = `<div class="settings-modal active" id="settingsOverlay"><button id="settingsClose"></button>
    <div id="importOtherAppReview" class="import-review" hidden></div><div class="status-msg" id="importOtherAppStatus" role="status"></div>
    <button class="switch-profile-btn" id="removeImportedBtn" hidden>Remove imported history</button></div>
    <div class="tabs" id="tabs"></div>${extractElementById(html, 'importRoutineSheet')}`;
  const dom = new JSDOM(`<!DOCTYPE html><body>${markup}</body>`, {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const w = dom.window;
  let code = [
    `var exCorpusGen = 0; function bumpExCorpusGen(){ exCorpusGen++; }
     function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
     function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}
     ${Object.entries(stored).map(([k, v]) => `localStorage.setItem('trainingLog_usr1:' + ${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n')}
     var calls = []; var importPending = null, importRunning = false, importNameIndex = null, importRoutine = null, exerciseLocationIndex = null;
     var activeProgram = 'strength', dayOrder = [], activeDay = 'd1', reorderMode = false, weekProgress = {};
     function getTodayKey(){ return '2026-11-03'; } function icon(){ return ''; } function getDayPlateClass(){ return 'plate-red'; } function dayGlyphSvg(){ return ''; }
     function saveActiveDay(){} function moveDay(){} function renderWorkout(){ calls.push('renderWorkout'); }
     async function renderProgramSelector(){ calls.push('renderProgramSelector'); } function showView(v){ calls.push('showView:' + v); }
     function triggerCelebration(){ calls.push('celebrate'); }
     document.getElementById('settingsClose').addEventListener('click', ()=>{ calls.push('closeSettings'); document.getElementById('settingsOverlay').classList.remove('active'); });`,
    exerciseInfoSrc,
    ...CONSTS.map(n => extractConst(src, n)),
    extractFunction(src, 'buildNamespacedStorage'),
    ...[...IMPORT_FNS, ...PROGRAM_FNS].map(f => extractFunction(src, f)),
    `var dayDefs = programs.strength.days;
     window.storage = buildNamespacedStorage('1');
     wireImportRoutineSheet();
     window.api = {parseWorkoutExport, planWorkoutImport, routineFromExport, applyWorkoutImport, renderImportReview,
       setPending: (parsed, unit) => { importPending = {parsed, unit}; renderImportReview(); }, programs, get active(){ return activeProgram; }};`].join('\n\n');
  if(patch) code = patch(code);
  const el = w.document.createElement('script');
  el.textContent = code;
  w.document.body.appendChild(el);
  return w;
}
const plain = v => JSON.parse(JSON.stringify(v));
const settle = async w => { for(let i = 0; i < 40; i++) await new Promise(r => w.setTimeout(r, 0)); };
const keysWith = (w, prefix) => Array.from({length: w.localStorage.length}, (_, i) => w.localStorage.key(i)).filter(k => k.startsWith('trainingLog_usr1:' + prefix)).sort();
const snapshot = (w, prefix) => JSON.stringify(keysWith(w, prefix).map(k => [k, w.localStorage.getItem(k)]));
const summary = r => r.candidates.map(c => ({title: c.title, count: c.count, last: c.last, ticked: c.ticked, exercises: c.exercises.map(e => e.name + ' ' + e.sets), notAdded: c.notAdded}));

test('criterion 1 (Strong): 3 candidates, Push A and Pull A ticked, Arms (10 weeks old) not; Push A in file order, Bench Press 3×6-8', (assert)=>{
  const w = page();
  const parsed = w.api.parseWorkoutExport(strongCsv());
  assert.strictEqual(parsed.ok, true);
  assert.ok(parsed.sets.every(s => typeof s.title === 'string' && s.title), 'anchor: every parsed row carries its title');
  const r = summary(plain(w.api.routineFromExport(parsed)));
  assert.deepStrictEqual(r.map(c => [c.title, c.count, c.ticked]), [['Push A', 6, true], ['Pull A', 6, true], ['Arms', 2, false]]);
  assert.deepStrictEqual(r[0].exercises, ['Bench Press 3×6-8', 'Overhead Press 3×8', 'Triceps Pushdown 3×12-15'], 'file order; Lateral Raise (1 of the last 4) left out');
  assert.deepStrictEqual(r[1].exercises, ['Lat Pulldown 3×8-10', 'Face Pull 2×10-12']);
  assert.deepStrictEqual(r[2].exercises, ['EZ Bar Curl 3×12']);
  assert.strictEqual(r[0].last, '2026-11-02');
});

test('criterion 2 (Hevy): the same sessions in Hevy\'s columns give the same days', (assert)=>{
  const w = page();
  const s = summary(plain(w.api.routineFromExport(w.api.parseWorkoutExport(strongCsv()))));
  const parsed = w.api.parseWorkoutExport(hevyCsv());
  assert.strictEqual(parsed.source, 'Hevy', 'anchor: read as Hevy');
  assert.deepStrictEqual(summary(plain(w.api.routineFromExport(parsed))), s);
});

test('criterion 3 (a miss): a 0-rep set doesn\'t raise the set count or lower lo', (assert)=>{
  const w = page();
  const parsed = plain(w.api.parseWorkoutExport(strongCsv()));
  // As the archive stores a logged miss (weight, reps 0), on the last Push A day.
  parsed.sets.push({date: PUSH_DATES[5], name: 'Bench Press (Barbell)', weight: 185, reps: 0, rpe: null, distance: null, title: 'Push A'});
  const r = w.api.routineFromExport(parsed);
  assert.strictEqual(r.candidates[0].exercises[0].sets, '3×6-8');
});

test('criterion 4 (timed work): Plank (seconds, no reps) is left out of Push A and named under "Not added"', (assert)=>{
  const w = page();
  const r = summary(plain(w.api.routineFromExport(w.api.parseWorkoutExport(strongCsv()))));
  assert.ok(!r[0].exercises.some(e => /Plank/.test(e)));
  assert.deepStrictEqual(r[0].notAdded, ['Plank']);
});

test('criterion 5 (saving, through the real Import button and the sheet): one program, 2 days named Push A and Pull A; ex: keys untouched; imported: keys as the import alone writes', async (assert)=>{
  const exSeed = {'ex:strength:d1:0': JSON.stringify([{date: '2026-10-01', sets: [{weight: 225, reps: 5}]}])};
  // The import alone, for the imported: keys.
  const only = page(exSeed, code => code.replace('wireImportRoutineSheet();', ''));
  await only.eval(`(async () => { const p = api.parseWorkoutExport(${JSON.stringify(strongCsv())}); await applyWorkoutImport(planWorkoutImport(p, 'lb')); })()`);
  const w = page(exSeed);
  const exBefore = snapshot(w, 'ex:');
  w.api.setPending(w.api.parseWorkoutExport(strongCsv()), 'lb');
  w.document.getElementById('importConfirmBtn').click();
  await settle(w);
  const sheet = w.document.getElementById('importRoutineSheet');
  assert.strictEqual(sheet.hidden, false, 'the sheet shows after the import');
  assert.match(w.document.getElementById('irTitle').textContent, /Make it your program\?/);
  const days = [...w.document.querySelectorAll('.ir-day')];
  assert.deepStrictEqual(days.map(d => d.getAttribute('aria-pressed')), ['true', 'true', 'false']);
  assert.match(days[0].textContent, /Push A\s*6 times · last Mon 2 Nov/);
  assert.match(w.document.getElementById('irNotAdded').textContent, /Plank/);
  w.document.getElementById('irMake').click();
  await settle(w);
  const map = JSON.parse(w.localStorage.getItem('trainingLog_usr1:custom-programs'));
  const keys = Object.keys(map);
  assert.strictEqual(keys.length, 1);
  const def = map[keys[0]];
  assert.strictEqual(def.label, 'My Strong routine');
  assert.deepStrictEqual(Object.values(def.days).map(d => d.sub), ['Push A', 'Pull A']);
  assert.deepStrictEqual(JSON.parse(w.localStorage.getItem(`trainingLog_usr1:custom-ex:${keys[0]}:d1`)).map(e => e.name + ' ' + e.sets),
    ['Bench Press 3×6-8', 'Overhead Press 3×8', 'Triceps Pushdown 3×12-15']);
  assert.strictEqual(w.api.active, keys[0], 'entered');
  assert.strictEqual(w.document.querySelectorAll('#tabs .tab').length, 2);
  assert.strictEqual(sheet.hidden, true);
  assert.ok(w.calls.includes('showView:today') && w.calls.includes('closeSettings'), w.calls.join(' '));
  assert.strictEqual(snapshot(w, 'ex:'), exBefore, 'ex: keys byte-identical (D6)');
  assert.strictEqual(snapshot(w, 'imported:'), snapshot(only, 'imported:'), 'imported: keys as the import alone writes');
  assert.ok(keysWith(w, 'imported:').length > 0, 'anchor: the import wrote its archive');
});

test('a day can be unticked or ticked before saving; "Not now" writes no program', async (assert)=>{
  const w = page();
  w.api.setPending(w.api.parseWorkoutExport(strongCsv()), 'lb');
  w.document.getElementById('importConfirmBtn').click();
  await settle(w);
  w.document.querySelector('.ir-day[data-i="1"]').click(); // untick Pull A
  w.document.querySelector('.ir-day[data-i="2"]').click(); // tick Arms
  assert.deepStrictEqual([...w.document.querySelectorAll('.ir-day')].map(d => d.getAttribute('aria-pressed')), ['true', 'false', 'true']);
  w.document.getElementById('irNotNow').click();
  await settle(w);
  assert.strictEqual(w.localStorage.getItem('trainingLog_usr1:custom-programs'), null);
  assert.strictEqual(w.document.getElementById('importRoutineSheet').hidden, true);
});

test('criterion 6: no title column, or no title that would be ticked, shows no sheet', async (assert)=>{
  // Strong's columns without Workout Name.
  const noTitle = strongCsv().split('\n').map(l => l.split(',').filter((_, i) => i !== 1).join(',')).join('\n');
  const a = page();
  const p = a.api.parseWorkoutExport(noTitle);
  assert.strictEqual(p.ok, true, 'anchor: still a Strong file');
  assert.deepStrictEqual(plain(a.api.routineFromExport(p)).candidates, []);
  a.api.setPending(p, 'lb');
  a.document.getElementById('importConfirmBtn').click();
  await settle(a);
  assert.strictEqual(a.document.getElementById('importRoutineSheet').hidden, true);
  // Only the old Arms sessions: a title, but none ticked.
  const armsOnly = strongCsv().split('\n').filter((l, i) => i === 0 || /,Arms,/.test(l)).join('\n');
  const b = page();
  const q = b.api.parseWorkoutExport(armsOnly);
  assert.strictEqual(plain(b.api.routineFromExport(q)).candidates.length, 1);
  b.api.setPending(q, 'lb');
  b.document.getElementById('importConfirmBtn').click();
  await settle(b);
  assert.strictEqual(b.document.getElementById('importRoutineSheet').hidden, true);
  assert.match(b.document.getElementById('importOtherAppStatus').textContent, /^Imported \d+ sets? from Strong/, 'anchor: the import itself ran');
});

// v4.007 (BL-253): a retry after one day's exercises couldn't be saved updates the routine the first try made.
async function importFailThenRetry(source = src){
  const w = page({}, code => code.replace("var dayDefs = programs.strength.days;",
    `${extractFunction(source, 'updateCustomProgram')} ${extractConst(source, 'CUSTOM_EX_SAVE_FAILED')}
     window.__full = true; const __setItem = Storage.prototype.setItem;
     Storage.prototype.setItem = function(k, v){ if(window.__full && /custom-ex:.*:d2$/.test(k)) throw new Error('QuotaExceededError'); return __setItem.call(this, k, v); };
     var dayDefs = programs.strength.days;`).replace(extractFunction(src, 'makeImportedRoutine'), extractFunction(source, 'makeImportedRoutine')));
  w.api.setPending(w.api.parseWorkoutExport(strongCsv()), 'lb');
  w.document.getElementById('importConfirmBtn').click();
  await settle(w);
  w.document.getElementById('irMake').click();
  await settle(w);
  const first = {error: w.document.getElementById('irError').textContent, keys: Object.keys(JSON.parse(w.localStorage.getItem('trainingLog_usr1:custom-programs') || '{}'))};
  w.__full = false;
  w.document.getElementById('irMake').click();
  await settle(w);
  return {w, first, map: JSON.parse(w.localStorage.getItem('trainingLog_usr1:custom-programs'))};
}

test('BL-253 (Bring your routine): one day\'s save fails, storage is freed, and Make it my program again leaves one routine with both days', async (assert)=>{
  const {w, first, map} = await importFailThenRetry();
  assert.match(first.error, /Couldn.t save your exercises/, 'anchor: the first try says so');
  assert.strictEqual(first.keys.length, 1, 'anchor: the first try made the routine');
  const keys = Object.keys(map);
  assert.deepStrictEqual(keys, first.keys, 'one routine, the same one');
  const def = map[keys[0]];
  assert.strictEqual(def.label, 'My Strong routine', 'its name, not "My Strong routine 2"');
  assert.deepStrictEqual(Object.keys(def.days), ['d1', 'd2']);
  assert.deepStrictEqual(Object.values(def.days).map(d => d.sub), ['Push A', 'Pull A']);
  for(const id of ['d1', 'd2']) assert.ok(JSON.parse(w.localStorage.getItem(`trainingLog_usr1:custom-ex:${keys[0]}:${id}`)).length > 0, id + ' has its lifts');
  assert.strictEqual(w.api.active, keys[0], 'entered');
  assert.strictEqual(w.document.getElementById('importRoutineSheet').hidden, true);
});

test('BL-253 sabotage (Bring your routine): without recording the key, the retry makes a second routine', async (assert)=>{
  const site = "if(!r.key && res.key && res.def && programs[res.key]){ r.key = res.key; r.name = res.def.label; r.ids = Object.keys(res.def.days).filter(id => !res.def.days[id].rest); }";
  if(src.split(site).length !== 2) throw new Error('anchor: the record, once');
  const {map} = await importFailThenRetry(src.replace(site, ''));
  assert.strictEqual(Object.keys(map).length, 2, 'broken: two routines');
});

run();
