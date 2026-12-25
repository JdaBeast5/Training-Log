'use strict';
// v3.820 (UX-118): Bring your routine. "Bring your routine" (Settings) or the
// week's "Bring it in" opens frame 3; Paste text reads the routine with BL-140's
// parseRoutineText; the review (frame 4) shows each line beside what it became.
// Start stays disabled while any amber (.rv.warn) or red (.rv.bad) line has no
// choice, and saves through the week's own path. Nothing is written before.
//
// Real: test-routine-builder.js's boot() (the real builder markup, renderers,
// wiring and save path over a Map-backed window.storage), plus the real
// [ROUTINE TEXT PARSER] block, its matchers and the UX-118 functions.
//
// Sabotage: let Start ignore the unresolved lines, and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const { boot } = require('./test-routine-builder.js');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-routine-import-review.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const PARSER = html.slice(html.indexOf('// [ROUTINE TEXT PARSER]'), html.indexOf('// [/ROUTINE TEXT PARSER]'));
const DEP_C = ['EXERCISE_ALIASES', 'EXERCISE_CANONICAL', 'DUMBBELL_LIFTS', 'BAR_OR_DB_LIFTS', 'BARBELL_EXERCISES', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE',
  'WARMUP_ELIGIBLE_CATEGORIES', 'SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE',
  'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */, 'EXERCISE_SUBSTITUTE_OVERRIDE', 'REGION_RELIEF',
  'RB_WD_KEYS', 'RB_SVG', 'RB_IMPORT_ICON', 'RB_ROW_STATUS', 'RB_FLAG_TEXT', 'RB_WARNING_TEXT', 'RB_FILE_ACCEPT' /* v3.822 (BL-141): the entry's file input */, 'DOCX_WRAPPERS', 'DOCX_SKIP'];
const DEP_F = ['getApiKey' /* v3.824 (BL-142) */, 'canonicalExName', 'buildImportNameIndex', 'importAliasFor', 'importEquipmentFits', 'matchImportName', 'isBarbellExercise', 'regionsForExercise',
  'suggestSubstitute', 'readStoredList' /* v3.862 (ENG-7): getRestingRegions reads through it */, 'getRestingRegions',
  'routineRowState', 'routineReviewRows', 'routineReviewCounts', 'routineClinicalLabel', 'routineClinicalCheck', 'routineReviewFrom', 'routineReadPaste',
  'routineExerciseFromRow', 'routineDraftFromReview', 'routineRowRx', 'routineReviewRowHtml', 'routineSearchHtml', 'renderRoutineImport', 'renderRoutinePaste',
  'renderRoutineReview', 'openRoutineImportFromWeek', 'openRoutineImport', 'routineIsIOS', 'routineLiveTextHelp', 'routinePasteCopied', 'routineReviewClick', 'routineSetReviewWeekday', 'startRoutineFromReview'];
const EXTRA = ['var importNameIndex = null, activeMedicalStyle = null, MEDICAL_STYLES = {prenatal: {label: "Prenatal"}};',
  ...DEP_C.map(n => extractConst(html, n)), ...DEP_F.map(n => extractFunction(html, n)), PARSER].join('\n');
const PASTE = 'Monday: Push\nBench 4x6-8 rest 3min\nOHP 3x8-10 @8\nDB press 3x10\nwhatever feels good\n\nTuesday: Pull\nHammer strength iso row 3x12\nPull ups 4x8\nHamer curls 3x12';

// A boot whose storage counts writes from here on.
function start(patch){
  const b = boot(SRC => SRC + '\n' + EXTRA);
  if(patch) patch(b);
  let writes = 0;
  const set = b.w.storage.set, del = b.w.storage.delete;
  b.w.storage.set = async (k, v) => { writes++; return set(k, v); };
  b.w.storage.delete = async k => { writes++; return del(k); };
  b.writes = () => writes;
  return b;
}
const q = (b, sel) => b.w.document.querySelector(sel);
const qa = (b, sel) => [...b.w.document.querySelectorAll(sel)];
async function review(b, text = PASTE){
  b.tap(b.$('importRoutineBtn'));
  await b.settle();
  b.tap(b.$('rbSrcPaste'));
  const ta = b.$('rbPasteText');
  ta.value = text; ta.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.$('rbRead'));
  await b.settle();
}
const rows = b => qa(b, '#rbBody .rv');
const state = el => el.classList.contains('warn') ? 'warn' : el.classList.contains('bad') ? 'bad' : el.classList.contains('skip') ? 'skip' : 'ok';
const rowFor = (b, src) => rows(b).find(r => r.querySelector('.rv-src').textContent.startsWith(src));

test('criterion 1: the pasted routine renders one .rv per line it read (7 lifts, 1 not a lift), with the counts', async (assert)=>{
  const b = start();
  b.tap(b.$('importRoutineBtn')); await b.settle();
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Bring your routine', 'Settings\' row opens frame 3');
  b.tap(b.$('rbBack'));
  await review(b);
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Check it');
  assert.deepStrictEqual(rows(b).map(r => [r.querySelector('.rv-src').textContent.split(' ')[0], state(r)]),
    [['Bench', 'ok'], ['OHP', 'ok'], ['DB', 'bad'], ['Hammer', 'bad'], ['Pull', 'ok'], ['Hamer', 'warn'], ['whatever', 'skip']]);
  assert.strictEqual(q(b, '.rv-head').textContent, '2 workouts, 6 lifts');
  assert.deepStrictEqual(qa(b, '#rvSum .rv-pill').map(p => p.textContent), ['3 matched', '1 to check', '2 not found', '1 skipped']);
  assert.match(rowFor(b, 'Bench').querySelector('.rv-to').textContent, /^Bench Press · 4×6–8 · rest 3:00$/);
  assert.match(rowFor(b, 'OHP').querySelector('.rv-to').textContent, /Overhead Press · 3×8–10 · RPE 8/);
  assert.deepStrictEqual(qa(b, '.rv-day h3').map(h => h.textContent), ['Push', 'Pull', 'Not lifts']);
  assert.strictEqual(q(b, '.rv-mode[data-mode="weekdays"]').textContent, 'Mon Tue, as written');
});

test('criterion 2: Start is disabled while any .rv.warn or .rv.bad remains; each choice clears one line', async (assert)=>{
  const b = start();
  await review(b);
  const startBtn = () => b.$('rvStart');
  assert.ok(startBtn().disabled); assert.strictEqual(startBtn().textContent, 'Fix 3 lines to start');
  assert.ok(b.$('rvEdit').disabled, 'Edit days waits too');
  b.tap(rowFor(b, 'Hamer').querySelector('.rv-cand[data-name="Hammer Curl"]'));
  assert.strictEqual(state(rowFor(b, 'Hamer')), 'ok');
  assert.strictEqual(startBtn().textContent, 'Fix 2 lines to start');
  b.tap(rowFor(b, 'DB press').querySelector('.rv-cand[data-name="DB Shoulder Press"]'));
  assert.ok(startBtn().disabled);
  b.tap(rowFor(b, 'Hammer strength').querySelector('.rv-own'));
  assert.strictEqual(qa(b, '#rbBody .rv.warn, #rbBody .rv.bad').length, 0);
  assert.ok(!startBtn().disabled); assert.strictEqual(startBtn().textContent, 'Start');
  assert.deepStrictEqual(qa(b, '#rvSum .rv-pill').map(p => p.textContent), ['6 matched', '0 to check', '0 not found', '1 skipped']);
});

test('criteria 3-4: nothing is written before Start; after it the stored program is the draft (chosen names as the library has them, "my own" as typed)', async (assert)=>{
  const b = start();
  await review(b);
  b.tap(rowFor(b, 'Hamer').querySelector('.rv-cand[data-name="Hammer Curl"]'));
  b.tap(rowFor(b, 'DB press').querySelector('.rv-search'));
  const s = q(b, '.rv-q'); s.value = 'db shoulder'; s.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(q(b, '.rv-results .rv-cand[data-name="DB Shoulder Press"]'));
  b.tap(rowFor(b, 'Hammer strength').querySelector('.rv-own'));
  await b.settle();
  assert.strictEqual(b.writes(), 0, 'window.storage.set/delete: 0 calls before Start');
  b.tap(b.$('rvStart'));
  await b.settle();
  assert.ok(b.writes() > 0);
  const map = JSON.parse(b.store.get('custom-programs')), key = Object.keys(map)[0], def = map[key];
  assert.deepStrictEqual(Object.keys(def.days).filter(id => !def.days[id].rest).map(id => def.days[id].sub), ['Push', 'Pull']);
  assert.strictEqual(def.schedule.mode, 'weekdays');
  assert.deepStrictEqual(def.schedule.week.slice(0, 2), ['d1', 'd2']);
  const list = id => JSON.parse(b.store.get(`custom-ex:${key}:${id}`));
  assert.deepStrictEqual(list('d1'), [{name: 'Bench Press', sets: '4×6-8', rest: 180}, {name: 'Overhead Press', sets: '3×8-10', effort: {kind: 'rpe', min: 8, max: 8}}, {name: 'DB Shoulder Press', sets: '3×10'}]);
  assert.deepStrictEqual(list('d2').map(e => e.name), ['Hammer strength iso row', 'Pull-ups (or assisted)', 'Hammer Curl']);
  assert.ok(b.w.calls.includes('celebrate'));
});

test('criterion 5: Back from the review, the paste and the entry writes nothing, and comes back the way it went', async (assert)=>{
  const b = start();
  await review(b);
  b.tap(b.$('rbBack'));
  assert.strictEqual(b.$('rbPasteText').value, PASTE, 'the paste is kept');
  b.tap(b.$('rbBack'));
  assert.ok(b.$('rbSrcPaste'));
  b.tap(b.$('rbBack'));
  assert.ok(b.$('routineBuilder').hidden, 'from Settings, Back closes');
  await b.settle();
  assert.strictEqual(b.writes(), 0);
  // From the week: Back goes back to the week.
  b.tap(b.$('buildRoutineBtn'));
  b.tap(b.$('rbImport')); await b.settle(); // v3.824: it reads the saved key first
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Bring your routine');
  b.tap(b.$('rbBack'));
  assert.ok(q(b, '.rb-week'));
  await b.settle();
  assert.strictEqual(b.writes(), 0);
});

test('criterion 6: status is never colour alone (an icon and words on every line); the counts are a live region', async (assert)=>{
  const b = start();
  await review(b);
  for(const r of rows(b)){
    assert.ok(r.querySelector('.rv-st svg'), 'an icon');
    assert.match(r.querySelector('.rv-sr').textContent, /^(Matched|To check|Not found|Skipped): $/);
  }
  assert.strictEqual(rowFor(b, 'Hamer').querySelector('.rv-sr').textContent, 'To check: ');
  assert.strictEqual(rowFor(b, 'DB press').querySelector('.rv-sr').textContent, 'Not found: ');
  assert.strictEqual(b.$('rvSum').getAttribute('aria-live'), 'polite');
  assert.match(html, /\.rv-cand\{min-height:44px;/, 'choices are 44 px tall');
});

test('criterion 7 (sabotage): a Start that ignores unresolved lines is enabled with lines left, and criterion 2\'s check fails', async (assert)=>{
  const anchor = 'const blocked = todo > 0 || !live.length;';
  assert.strictEqual(html.split(anchor).length - 1, 1, 'anchor: one patch site');
  const b = boot(SRC => SRC + '\n' + EXTRA.replace(anchor, 'const blocked = !live.length;'));
  await review(b);
  assert.ok(qa(b, '#rbBody .rv.warn, #rbBody .rv.bad').length > 0);
  assert.ok(!b.$('rvStart').disabled, 'the sabotaged Start is enabled, which criterion 2 forbids');
});

test('review: Leave it out / Put it back, Add it anyway, and the weekday menu', async (assert)=>{
  const b = start();
  await review(b);
  b.tap(rowFor(b, 'DB press').querySelector('.rv-out'));
  assert.strictEqual(state(rowFor(b, 'DB press')), 'skip');
  assert.strictEqual(q(b, '.rv-head').textContent, '2 workouts, 5 lifts');
  b.tap(rowFor(b, 'DB press').querySelector('.rv-back'));
  assert.strictEqual(state(rowFor(b, 'DB press')), 'bad');
  b.tap(q(b, '.rv-add'));
  assert.strictEqual(state(rowFor(b, 'whatever')), 'bad', 'added as a line that needs a choice');
  assert.ok(!qa(b, '.rv.skip').length);
  const sel = q(b, '.rv-wd[data-d="1"]'); sel.value = 'thu'; sel.dispatchEvent(new b.w.Event('change', {bubbles: true}));
  assert.strictEqual(q(b, '.rv-mode[data-mode="weekdays"]').textContent, 'Mon Thu, as written');
  b.tap(q(b, '.rv-mode[data-mode="order"]'));
  assert.ok(!q(b, '.rv-wd'), 'in order, no weekday menus');
});

test('review: a clinical program stays on (§4.1): the warning, then "Save, keep Prenatal on" saves without switching', async (assert)=>{
  const b = start(b => b.w.eval('activeProgram = "medical"; activeMedicalStyle = "prenatal"; programs.medical = {label: "Medical", days: {}};'));
  await review(b, 'Squat 3x5\nBench Press 3x5');
  assert.match(q(b, '.rv-warning').textContent, /^You're on Prenatal\. .*Check it with your midwife or doctor\. Start saves it and keeps Prenatal on\.$/);
  assert.strictEqual(b.$('rvStart').textContent, 'Save, keep Prenatal on');
  b.tap(b.$('rvStart'));
  await b.settle();
  assert.strictEqual(b.w.eval('activeProgram'), 'medical', 'not switched');
  assert.ok(b.store.get('custom-programs'));
});

test('Edit days hands the draft to the week; Start there saves it', async (assert)=>{
  const b = start();
  await review(b, 'Push\nBench 3x5\nOHP 3x8\n\nLegs\nSquat 3x5');
  b.tap(b.$('rvEdit'));
  assert.ok(q(b, '.rb-week'));
  assert.deepStrictEqual(qa(b, '.rb-wk-title').map(e => e.textContent), ['Push', 'Legs']);
  assert.ok(!b.$('rbImport'), 'a routine with lifts offers no import');
  b.tap(b.$('rbStart'));
  await b.settle();
  assert.ok(b.store.get('custom-programs'));
});

test('review fixes: the week\'s name is kept; a picked lift is checked against resting areas; out-of-range effort and +load land in the note once; over 7 workouts says so', async (assert)=>{
  const b = start(b => b.store.set('resting-regions', JSON.stringify(['Knee'])));
  b.tap(b.$('buildRoutineBtn'));
  const n = b.$('rbName'); n.value = 'Summer PPL'; n.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.$('rbImport')); await b.settle(); // v3.824: it reads the saved key first
  assert.ok(!b.$('rbSrcExport'), 'from the week, no export path that would close the routine');
  b.tap(b.$('rbSrcPaste'));
  const ta = b.$('rbPasteText'); ta.value = 'Back Squat 3x5\nDips 3x8 +20kg\nPlank 3x30s @4\nMystery lift 3x10'; ta.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.$('rbRead')); await b.settle();
  assert.match(rowFor(b, 'Back Squat').textContent, /This works an area you are resting\..*Swap for /);
  const swapTo = rowFor(b, 'Back Squat').querySelector('.rv-cand-link').dataset.name;
  b.tap(rowFor(b, 'Back Squat').querySelector('.rv-cand-link'));
  assert.match(rowFor(b, 'Back Squat').querySelector('.rv-to').textContent, new RegExp('^' + swapTo), 'the swap is the pick');
  // The flag follows the pick: an unmatched line picked as a knee lift is flagged, as an upper-body lift it isn't, as "my own" it can't be checked.
  b.tap(rowFor(b, 'Mystery').querySelector('.rv-search'));
  const s = q(b, '.rv-q'); s.value = 'leg extension'; s.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(q(b, '.rv-results .rv-cand[data-name="Leg Extension"]'));
  assert.match(rowFor(b, 'Mystery').textContent, /area you are resting/);
  b.w.eval('routineImport.review.days[0].rows[3].pick = "Bench Press"; renderRoutineReview();');
  assert.ok(!/area you are resting|can't check/.test(rowFor(b, 'Mystery').textContent), 'Bench Press rests no knee');
  b.w.eval('routineImport.review.days[0].rows[3].pick = null; routineImport.review.days[0].rows[3].own = true; renderRoutineReview();');
  assert.match(rowFor(b, 'Mystery').textContent, /can't check this one/);
  b.tap(b.$('rvStart')); await b.settle();
  const map = JSON.parse(b.store.get('custom-programs')), key = Object.keys(map)[0];
  assert.strictEqual(map[key].label, 'Summer PPL');
  const list = JSON.parse(b.store.get(`custom-ex:${key}:d1`));
  assert.strictEqual(list.find(e => /^Dip/.test(e.name)).note, '+20 kg');
  assert.strictEqual(list.find(e => /Plank/.test(e.name)).note, 'RPE 4');
  const c = start();
  await review(c, Array.from({length: 9}, (_, i) => `Day ${i + 1}\nSquat 3x5`).join('\n\n'));
  assert.ok(qa(c, '.rv-warning').some(w => /holds 7 workouts/.test(w.textContent)));
});


// ---- v3.823 (UX-119): Photo or PDF? Copy its text with Live Text, then paste.
// (The card's #importPaste is this builder's #rbPasteText.)
function clipboard(b, read){ b.w.__read = read; b.w.eval("Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {readText: () => window.__read()}})"); }
test('UX-119 criterion 1: "Photo or PDF?" toggles aria-expanded and its steps (iPhone wording only on iOS)', async (assert)=>{
  const b = start();
  b.tap(b.$('importRoutineBtn')); await b.settle();
  const row = b.$('rbSrcPhoto'), help = b.$('rbPhotoHelp');
  assert.strictEqual(row.getAttribute('aria-expanded'), 'false');
  assert.ok(!help.classList.contains('open') && help.hasAttribute('inert'), 'closed and out of reach');
  b.tap(row);
  assert.strictEqual(row.getAttribute('aria-expanded'), 'true');
  assert.ok(help.classList.contains('open') && !help.inert);
  assert.strictEqual(row.getAttribute('aria-controls'), 'rbPhotoHelp');
  assert.match(help.textContent, /^In about 10 seconds/, 'jsdom is not iOS');
  b.tap(row);
  assert.strictEqual(row.getAttribute('aria-expanded'), 'false');
  b.w.eval("Object.defineProperty(navigator, 'userAgent', {configurable: true, value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'})");
  assert.match(b.w.eval('routineLiveTextHelp()'), /On iPhone, in about 10 seconds.*Open the photo in Photos, or the PDF in Files\..*aria-label="Live Text"/s);
});

test('UX-119 criterion 2: "Paste what I copied" with text on the clipboard opens the review with it (read as OCR)', async (assert)=>{
  const b = start();
  clipboard(b, async () => 'Monday: Push\nBench 4x6-8\nOHP 3xl0');
  b.tap(b.$('importRoutineBtn')); await b.settle();
  b.tap(b.$('rbSrcPhoto'));
  b.tap(b.$('rbPastePhoto')); await b.settle();
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Check it');
  assert.strictEqual(rowFor(b, 'OHP').querySelector('.rv-to').textContent.replace(/\s+/g, ' ').trim(), 'Overhead Press · 3×10', 'Live Text\'s "l0" read as 10');
  assert.strictEqual(b.writes(), 0);
});

test('UX-119 criterion 3: refused (or empty), the paste box opens with the focus and nothing is parsed', async (assert)=>{
  for(const read of [async () => { throw new Error('NotAllowedError'); }, async () => '   ']){
    const b = start();
    clipboard(b, read);
    b.tap(b.$('importRoutineBtn')); await b.settle();
    b.tap(b.$('rbSrcPhoto'));
    b.tap(b.$('rbPastePhoto')); await b.settle();
    assert.strictEqual(b.w.document.activeElement, b.$('rbPasteText'));
    assert.strictEqual(b.$('rbPasteText').value, '');
    assert.strictEqual(b.w.eval('routineImport.review'), null, 'nothing parsed');
  }
});


test('review fixes: Back then Read it keeps Live Text\'s OCR reading (until the text is edited); a taken name sends the draft to the week with its name field', async (assert)=>{
  const b = start();
  clipboard(b, async () => 'OHP 3xl0');
  b.tap(b.$('importRoutineBtn')); await b.settle();
  b.tap(b.$('rbSrcPhoto')); b.tap(b.$('rbPastePhoto')); await b.settle();
  b.tap(b.$('rbBack'));
  b.tap(b.$('rbRead')); await b.settle();
  assert.match(rowFor(b, 'OHP').querySelector('.rv-to').textContent, /3×10/, 'still read as OCR');
  b.tap(b.$('rbBack'));
  const ta = b.$('rbPasteText'); ta.value = 'OHP 3xl0'; ta.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  assert.strictEqual(b.w.eval('routineImport.source'), 'paste', 'an edit makes it typed text');
  // A taken name.
  const c = start();
  c.w.eval("programs.taken = {label: 'PPL', days: {}}");
  c.tap(c.$('buildRoutineBtn'));
  const n = c.$('rbName'); n.value = 'PPL'; n.dispatchEvent(new c.w.Event('input', {bubbles: true}));
  c.tap(c.$('rbImport')); await c.settle(); c.tap(c.$('rbSrcPaste')); // v3.824: Bring it in reads the saved key first
  const t2 = c.$('rbPasteText'); t2.value = 'Squat 3x5'; t2.dispatchEvent(new c.w.Event('input', {bubbles: true}));
  c.tap(c.$('rbRead')); await c.settle();
  c.tap(c.$('rvStart')); await c.settle();
  assert.ok(q(c, '.rb-week'), 'back on the week');
  assert.ok(c.$('rbError').textContent.length > 0, 'with the message');
  assert.strictEqual(c.w.document.activeElement, c.$('rbName'));
  assert.ok(!c.store.get('custom-programs'));
});

run();
