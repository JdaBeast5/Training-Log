'use strict';
// v3.706 (BL-90): exercise names match the library whatever the case, and
// the add form suggests library names.
//   - One matcher, matchExerciseNames: every typed word starts a word of the
//     name ("lat" finds Lat Pulldown and Lateral Raise), dumbbell/DB and
//     barbell/BB alike. Care, the coach and the add form all use it.
//   - The add form saves canonicalExerciseName(name); getCustomExercises reads
//     each stored name through it (the stored list is left as typed).
//   - entriesForExercise and saveExSet's PR check compare stamps by library
//     spelling; the delete filter does too.
//   - A name with no library match is kept as typed, and the form says so.
//
// Real: the add form's markup, wireExerciseSuggest, matchExerciseNames,
// canonicalExerciseName (over the real exerciseInfo), getCustomExercises,
// saveCustomExercises, the add form's submit handler, the custom row's delete
// handler, entriesForExercise and targetRirLabel, over a stubbed window.storage.
//
// Sabotage: drop the canonical compare in entriesForExercise and criterion 4
// gives 0; drop the read-time normalise in getCustomExercises and criterion 5
// gives null.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-custom-exercise-names.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const form = html.match(/<div id="customExerciseForm"[\s\S]*?<div class="status-msg" id="customExStatus"><\/div>/);
if(!form) throw new Error('real add-form markup not found');
// A statement's source, from its opening text to the matching close of the call.
function callSource(text, open, parenAt = open.length - 1){
  const at = text.indexOf(open);
  if(at < 0 || text.indexOf(open, at + 1) >= 0) throw new Error('not exactly one: ' + open);
  let i = at + parenAt, depth = 0;
  for(; i < text.length; i++){ if(text[i] === '(') depth++; else if(text[i] === ')' && --depth === 0) break; }
  return text.slice(at, i + 1) + ';';
}
const SUBMIT = callSource(html, "document.getElementById('addCustomExerciseSubmit').addEventListener(");
const DELETE = callSource(html, "deleteCustomBtn.addEventListener(");
const NOTE = callSource(html, '(function wireCustomExNameNote(){', 0).replace(/;$/, '()');

const CHUNKS = [
  extractConst(src, 'exerciseInfo'), 'let _exNameIndex = null;',
  ...['EXERCISE_SUGGEST_LIMIT', 'EXERCISE_SUGGEST_MIN_CHARS', 'EXERCISE_NAME_ALIASES', 'COMPOUND_CATEGORIES', 'RIR_TARGETS', 'RIR_SPEED_CATEGORIES',
    'RIR_NO_LABEL_CATEGORIES', 'RIR_NO_LABEL_NAME', 'EXERCISE_ALIASES', 'EXERCISE_TYPED_TOKENS' /* v3.871 (BL-163) */].map(c => extractConst(src, c)),
  ...['exerciseNameIndex', 'canonicalExerciseName', 'matchExerciseNames', 'rtSingular', 'rtKey' /* v3.871 (BL-163) */, 'closeExerciseSuggest', 'wireExerciseSuggest', 'escapeHtml',
    'hasNumericSetPrefix' /* 2026-11-30 (v3.707, BL-91): the submit handler checks the sets */, 'customExStorageKey', 'getCustomExercises', 'saveCustomExercises', 'entriesForExercise', 'entryOwnerName', 'markLegacyOwners', 'legacySlotOwners' /* v3.711 (BL-38) */, 'getRepRangeTier', 'targetRirLabel']
    .map(f => extractFunction(src, f)),
].join('\n');

function boot(stored){
  const dom = new JSDOM(`<!DOCTYPE html><body><button id="addCustomExerciseBtn"></button>${form[0]}</div></div><button class="ex-delete-custom-btn" id="del"></button></body>`, { runScripts: 'outside-only' });
  const w = dom.window;
  const store = new Map(Object.entries(stored || {}));
  w.storage = {
    async get(k){ return store.has(k) ? { key: k, value: store.get(k) } : null; },
    async set(k, v){ store.set(k, String(v)); return { key: k, value: v }; },
  };
  w.eval(`
    var activeProgram = 'custom:x', activeDay = 'd1', repaints = 0;
    var dayDefs = { d1: { exercises: [] } };
    function renderWorkout(){ repaints++; }
    function legacyEntriesUnambiguous(){ return true; }
    ${CHUNKS}
    window.__limit = EXERCISE_SUGGEST_LIMIT; window.__info = exerciseInfo; window.__aliases = EXERCISE_ALIASES; // v3.871 (BL-163)
    wireExerciseSuggest('customExName', 'customExNameSuggest');
    ${NOTE};
    ${SUBMIT}
  `);
  return { w, store };
}
const settle = (w, ms = 0) => new Promise(r => w.setTimeout(r, ms));
async function submit(w, name, sets){
  w.document.getElementById('customExName').value = name;
  w.document.getElementById('customExSets').value = sets || '';
  w.document.getElementById('addCustomExerciseSubmit').click();
  for(let i = 0; i < 10; i++) await settle(w);
}
const KEY = 'custom-ex:custom:x:d1';

test('criterion 1: typing "benc" in the add form offers Bench Press; picking it fills the field', async (assert)=>{
  const { w } = boot();
  const input = w.document.getElementById('customExName');
  input.value = 'benc';
  input.dispatchEvent(new w.Event('input'));
  await settle(w, 150);
  const panel = w.document.getElementById('customExNameSuggest');
  const names = [...panel.querySelectorAll('.ex-suggest-option')].map(b => b.dataset.name);
  assert.ok(names.includes('Bench Press'), names.join(' | '));
  assert.ok(names.length <= w.__limit);
  assert.notStrictEqual(panel.style.display, 'none');
  assert.strictEqual(input.getAttribute('aria-expanded'), 'true');
  panel.querySelector('[data-name="Bench Press"]').dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  assert.strictEqual(input.value, 'Bench Press');
});

test('criterion 1: the one matcher: word starts, never inside a word; dumbbell finds DB names', (assert)=>{
  const { w } = boot();
  const m = (q, n) => JSON.parse(w.eval(`JSON.stringify(matchExerciseNames(${JSON.stringify(q)}, ${n || 50}))`));
  const lat = m('lat');
  assert.ok(lat.includes('Lat Pulldown') && lat.includes('Lateral Raise'), lat.join(' | '));
  for(const name of lat) assert.ok(name.toLowerCase().split(/[\s\-()\/,]+/).some(x => x.startsWith('lat')), name);
  assert.ok(m('dumbbell').some(n => /^DB |\bDB\b/.test(n)), m('dumbbell').join(' | '));
  assert.ok(m('db curl').includes('DB Curl'));
  assert.ok(m('incline db').includes('Incline DB Press'));
  assert.strictEqual(m('squat', 50)[0], 'Squat', 'a name starting with the query comes first');
  assert.deepStrictEqual(m(''), []);
  // Care and the coach use it too (one matcher).
  const fn = extractFunction(src, 'wireExerciseSuggest').replace(/\/\/.*$/gm, '');
  assert.strictEqual((fn.match(/\bmatchExerciseNames\(/g) || []).length, 1);
  assert.doesNotMatch(fn, /\.includes\(query\)/);
});

test('criterion 2: submitting "bench press" stores Bench Press', async (assert)=>{
  const { w, store } = boot();
  await submit(w, 'bench press', '3x8');
  // 2026-11-30 (v3.707, BL-91): the placeholder's x is stored as ×.
  assert.deepStrictEqual(JSON.parse(store.get(KEY)), [{name: 'Bench Press', sets: '3×8', noWeight: false}]);
  assert.strictEqual(w.eval('repaints'), 1);
});

test('criterion 3: a stored lower-case entry reads as Bench Press; the stored value is untouched', async (assert)=>{
  const raw = JSON.stringify([{name: 'bench press', sets: '3×8'}]);
  const { w, store } = boot({[KEY]: raw});
  const list = await w.eval(`getCustomExercises('custom:x', 'd1')`);
  assert.strictEqual(list[0].name, 'Bench Press');
  assert.strictEqual(list[0].sets, '3×8');
  assert.strictEqual(store.get(KEY), raw);
});

test('criterion 4: its history: three entries stamped n:"bench press" belong to Bench Press; another lift\'s never do', (assert)=>{
  const { w } = boot();
  const log = JSON.stringify([
    {date: '2026-11-20', n: 'bench press', sets: [{weight: 135, reps: 8}]},
    {date: '2026-11-23', n: 'bench press', sets: [{weight: 140, reps: 8}]},
    {date: '2026-11-26', n: 'bench press', sets: [{weight: 145, reps: 8}]},
    {date: '2026-11-27', n: 'Incline DB Press', sets: [{weight: 50, reps: 8}]},
  ]);
  assert.strictEqual(w.eval(`entriesForExercise(${log}, 'Bench Press').length`), 3);
  assert.strictEqual(w.eval(`entriesForExercise(${log}, 'Incline DB Press').length`), 1);
  assert.strictEqual(w.eval(`entriesForExercise(${log}, 'Squat').length`), 0);
});

test('criterion 5: the row read back resolves the library (push), so it gets an RIR target', async (assert)=>{
  const { w } = boot({[KEY]: JSON.stringify([{name: 'bench press', sets: '3×8-12'}])});
  const [row] = await w.eval(`getCustomExercises('custom:x', 'd1')`);
  assert.strictEqual(w.__info[row.name].category, 'push');
  w.__row = row;
  assert.notStrictEqual(w.eval(`targetRirLabel(window.__row, 'custom:x', false)`), null);
});

test('criterion 6: deleting that row leaves [] stored', async (assert)=>{
  const { w, store } = boot({[KEY]: JSON.stringify([{name: 'bench press', sets: '3×8'}])});
  w.eval(`var ex = {name: 'Bench Press', isCustom: true}; var deleteCustomBtn = document.getElementById('del'); ${DELETE}`);
  w.document.getElementById('del').click();
  for(let i = 0; i < 10; i++) await settle(w);
  assert.deepStrictEqual(JSON.parse(store.get(KEY)), []);
});

test('criterion 7: a name with no library match saves as typed, and the form says it has no warm-up or load step', async (assert)=>{
  const { w, store } = boot();
  const input = w.document.getElementById('customExName');
  const note = w.document.getElementById('customExNameNote');
  input.value = 'bench press';
  input.dispatchEvent(new w.Event('change'));
  assert.strictEqual(note.hidden, true, 'a library name: no note');
  input.value = 'Zercher Hold Thing';
  input.dispatchEvent(new w.Event('input'));
  assert.strictEqual(note.hidden, true, 'not while typing');
  input.dispatchEvent(new w.Event('change'));
  assert.strictEqual(note.hidden, false, 'said once the field is left');
  assert.match(note.textContent, /Not in the library/);
  await submit(w, 'Zercher Hold Thing', '3x5');
  assert.strictEqual(JSON.parse(store.get(KEY))[0].name, 'Zercher Hold Thing');
  assert.strictEqual(note.hidden, true, 'the note clears with the form');
});

test('a duplicate in another case is refused', async (assert)=>{
  const { w, store } = boot({[KEY]: JSON.stringify([{name: 'Bench Press', sets: '3×8'}])});
  await submit(w, 'BENCH PRESS', '3x8');
  assert.strictEqual(JSON.parse(store.get(KEY)).length, 1);
  assert.match(w.document.getElementById('customExStatus').textContent, /Already on this day/);
});

test('the PR check and History\'s label compare by library spelling too (real source)', (assert)=>{
  const save = extractFunction(src, 'saveExSet').replace(/\/\/.*$/gm, '');
  // 2026-11-30 (v3.711, BL-38): the owner is the stamp, or a slot's old exercise (entryOwnerName).
  assert.match(save, /canonicalExerciseName\(owner\) !== canonicalExerciseName\(stampName\)/);
  const hist = extractFunction(src, 'buildExerciseHistoryHtml').replace(/\/\/.*$/gm, '');
  assert.match(hist, /canonicalExerciseName\(entryOwnerName\(e\)\) !== canonicalExerciseName\(ex\.name\)/);
});

// v3.871 (BL-163): a typed shorthand finds its lift through EXERCISE_ALIASES.
test('BL-163 criterion 1: "ohp", "rdl", "chins", "farmers walk", "pullup", "bss", "hlr", "skulls", "military press" lead with their lift', (assert)=>{
  const { w } = boot();
  const m = (q, n) => JSON.parse(w.eval(`JSON.stringify(matchExerciseNames(${JSON.stringify(q)}, ${n || 50}))`));
  assert.strictEqual(m('ohp')[0], 'Overhead Press');
  const rdl = m('rdl');
  assert.strictEqual(rdl[0], 'Romanian Deadlift'); assert.ok(rdl.includes('Single-Leg RDL'), 'the word match stays: ' + rdl.join(' | '));
  assert.strictEqual(m('chins')[0], 'Chin-up');
  assert.strictEqual(m('farmers walk')[0], "Farmer's Carry");
  assert.strictEqual(m('pullup')[0], 'Pull-ups (or assisted)');
  assert.strictEqual(m('Pull-Up')[0], 'Pull-ups (or assisted)', 'case and hyphens as the table writes them');
  assert.strictEqual(m('bss')[0], 'Bulgarian Split Squat');
  assert.strictEqual(m('hlr')[0], 'Hanging Leg Raise');
  assert.strictEqual(m('skulls')[0], 'Skull Crushers');
  assert.strictEqual(m('  military   press ')[0], 'Overhead Press');
});

test('BL-163 criterion 2: "row" leads with both related lifts, then the other rows, with no repeats', (assert)=>{
  const { w } = boot();
  const row = JSON.parse(w.eval('JSON.stringify(matchExerciseNames("row", 50))'));
  assert.deepStrictEqual(row.slice(0, 2), ['Rowing Machine', 'Barbell Row']);
  assert.ok(row.length > 2, 'the other rows follow: ' + row.join(' | '));
  assert.strictEqual(new Set(row).size, row.length, 'no duplicates');
});

test('BL-163 criterion 3: "kb swing" finds Kettlebell Swing, and the kb token alone finds kettlebell lifts', (assert)=>{
  const { w } = boot();
  const m = q => JSON.parse(w.eval(`JSON.stringify(matchExerciseNames(${JSON.stringify(q)}, 50))`));
  assert.ok(m('kb swing').includes('Kettlebell Swing'), 'through the alias table');
  // Not alias phrases, so only the kb <-> kettlebell token can find it.
  assert.ok(!('kb sw' in w.__aliases) && !('kb' in w.__aliases), 'anchor: neither is an alias phrase');
  assert.ok(m('kb sw').includes('Kettlebell Swing'), 'through the token: ' + m('kb sw').join(' | '));
  assert.ok(m('kb').includes('Kettlebell Swing'));
});

test('BL-163 criteria 4 and 5: none of this suite\'s earlier queries is an alias phrase (so their results are as before), and the limit holds', (assert)=>{
  const { w } = boot();
  const aliases = Object.keys(w.__aliases);
  for(const q of ['lat', 'dumbbell', 'db curl', 'incline db', 'squat', 'benc', 'bench press']) assert.ok(!aliases.includes(q), q);
  const limit = w.__limit;
  assert.ok(JSON.parse(w.eval('JSON.stringify(matchExerciseNames("row"))')).length <= limit, 'the default limit');
  assert.deepStrictEqual(JSON.parse(w.eval('JSON.stringify(matchExerciseNames("row", 1))')), ['Rowing Machine'], 'a caller\'s limit of 1');
});

test('BL-163 review: a library name typed in full comes first ("cable row" stays Cable Row), and the import parser\'s plain search is as before', (assert)=>{
  const { w } = boot();
  const m = (q, n, plain) => JSON.parse(w.eval(`JSON.stringify(matchExerciseNames(${JSON.stringify(q)}, ${n || 50}${plain ? ', {plain: true}' : ''}))`));
  if(w.__info['Cable Row']) assert.strictEqual(m('cable row')[0], 'Cable Row', 'the exact name, not the alias\'s Seated Cable Row');
  if(w.__info['Flat Bench Press']) assert.strictEqual(m('flat bench press')[0], 'Flat Bench Press');
  // {plain: true}: no alias lead and the old tokens only (the parser's P3 counts this list).
  assert.deepStrictEqual(m('bike', 6, true), m('bike', 6, true).filter(n => /bike/i.test(n)), 'bike: word matches only');
  assert.ok(!m('bike', 6, true).includes('Endurance Ride (Zone 2)'), 'no related lead in plain mode');
  assert.deepStrictEqual(m('bw', 6, true), [], 'bw is no token in plain mode');
  assert.deepStrictEqual(m('ohp', 6, true), [], 'no alias in plain mode');
});

test('BL-163 review: plurals and apostrophes read as the import parser reads the table ("push ups", "Farmer\'s walk", "rdls", "chin ups")', (assert)=>{
  const { w } = boot();
  const m = q => JSON.parse(w.eval(`JSON.stringify(matchExerciseNames(${JSON.stringify(q)}, 50))`));
  assert.strictEqual(m('push ups')[0], 'Push-up');
  assert.strictEqual(m("Farmer's walk")[0], "Farmer's Carry");
  assert.strictEqual(m('rdls')[0], 'Romanian Deadlift');
  assert.strictEqual(m('chin ups')[0], 'Chin-up');
});

run();