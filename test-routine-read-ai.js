'use strict';
// v3.824 (BL-142): "Read it for me", a photo or PDF of a routine read with the
// lifter's own key. fetch is stubbed at the network boundary (as
// test-ai-cross-metric-effort-fix.js does) and the canvas resize
// (compressImageFile) is stubbed because jsdom has no canvas. Everything else is
// the real chain: readRoutineWithAI -> callClaudeChat / callClaudeVision ->
// anthropicRequest, AI_JSON_SCHEMAS.routine, routineTextFromAI, then BL-140's
// parser and UX-118's review on the real builder (boot()).
//
// Sabotage: take the model's names as matched (skip the app's matching) and
// criterion 3's red line turns green.
const fs = require('fs');
const path = require('path');
const { boot } = require('./test-routine-builder.js');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-routine-read-ai.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const C = ['EXERCISE_ALIASES', 'EXERCISE_CANONICAL', 'DUMBBELL_LIFTS', 'BAR_OR_DB_LIFTS', 'BARBELL_EXERCISES', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'WARMUP_ELIGIBLE_CATEGORIES',
  'SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */, 'EXERCISE_SUBSTITUTE_OVERRIDE', 'REGION_RELIEF',
  'RB_WD_KEYS', 'RB_SVG', 'RB_IMPORT_ICON', 'RB_ROW_STATUS', 'RB_FLAG_TEXT', 'RB_WARNING_TEXT', 'RB_FILE_MAX', 'RB_FILE_ACCEPT', 'RB_FILE_FALLBACK', 'DOCX_WRAPPERS', 'DOCX_SKIP',
  'RB_AI_PDF_MAX', 'RB_AI_PROMPT', 'AI_MODEL_DEFAULT', 'AI_FALLBACK_BETA', 'AI_JSON_SCHEMAS', 'AI_RETRY_STATUSES', 'AI_MAX_ATTEMPTS'];
const F = ['getApiKey', 'canonicalExName', 'buildImportNameIndex', 'importAliasFor', 'importEquipmentFits', 'matchImportName', 'isBarbellExercise', 'regionsForExercise', 'suggestSubstitute', 'getRestingRegions',
  'routineRowState', 'routineReviewRows', 'routineReviewCounts', 'routineClinicalLabel', 'routineClinicalCheck', 'routineReviewFrom', 'routineReadPaste', 'routineExerciseFromRow',
  'routineDraftFromReview', 'routineRowRx', 'routineReviewRowHtml', 'routineSearchHtml', 'renderRoutineImport', 'renderRoutinePaste', 'renderRoutineReview', 'openRoutineImportFromWeek',
  'openRoutineImport', 'routineIsIOS', 'routineLiveTextHelp', 'routinePasteCopied', 'routineReviewClick', 'routineSetReviewWeekday', 'startRoutineFromReview', 'unzipEntry', 'docxText',
  'readRoutineFile', 'routineReadFile', 'routineParsedFromAI', 'routineTextFromAI', 'readRoutineWithAI', 'routineReadAI',
  'withRefusalFallback', 'aiOutputConfig', 'aiSleep', 'anthropicRequest', 'callClaudeChat', 'callClaudeVision', 'blobToBase64'];
const PARSER = html.slice(html.indexOf('// [ROUTINE TEXT PARSER]'), html.indexOf('// [/ROUTINE TEXT PARSER]'));
const extra = patch => patch(['var importNameIndex = null, activeMedicalStyle = null, MEDICAL_STYLES = {};',
  'async function compressImageFile(file){ window.__compressed = (window.__compressed || 0) + 1; return file; } // the canvas resize (jsdom has none)',
  ...C.map(n => extractConst(html, n)), ...F.map(n => extractFunction(html, n)), PARSER].join('\n'));

const REPLY = {days: [
  {label: 'Push', weekdays: ['mon'], items: [
    {name: 'Bench', sets: '4x6-8', rest: '3 min', effort: null, note: 'Pause on chest'},
    {name: 'Hammer strength iso row', sets: '3x12', rest: null, effort: 'RPE 8', note: null}]},
  {label: 'Legs', weekdays: ['thu'], items: [{name: 'Squat', sets: '5x5', rest: null, effort: null, note: null}]},
], notLifts: ['Warm up 10 min bike']};

function start({key = 'sk-test', reply = REPLY, patch = s => s} = {}){
  const b = boot(SRC => SRC + '\n' + extra(patch));
  if(key) b.store.set('ai-api-key', key);
  b.w.__requests = [];
  b.w.fetch = async (url, opts) => {
    b.w.__requests.push({url, headers: opts.headers, body: JSON.parse(opts.body)});
    return {ok: true, status: 200, headers: {get: () => null}, json: async () => ({stop_reason: 'end_turn', content: [{type: 'text', text: JSON.stringify(reply)}]})};
  };
  let writes = 0; const set = b.w.storage.set; b.w.storage.set = async (k, v) => { writes++; return set(k, v); };
  b.writes = () => writes;
  return b;
}
const reqs = b => JSON.parse(b.w.eval('JSON.stringify(window.__requests)'));
async function choose(b, file){
  const input = b.$('rbAiInput');
  Object.defineProperty(input, 'files', {value: [file], configurable: true});
  input.dispatchEvent(new b.w.Event('change', {bubbles: true}));
  for(let i = 0; i < 5; i++) await b.settle();
}
async function openImport(b){ b.tap(b.$('importRoutineBtn')); for(let i = 0; i < 3; i++) await b.settle(); }
const file = (b, name, type, bytes = 64) => new b.w.File([new Uint8Array(bytes).fill(37)], name, {type});
const rows = b => [...b.w.document.querySelectorAll('#rbBody .rv')];
const state = el => el.classList.contains('warn') ? 'warn' : el.classList.contains('bad') ? 'bad' : el.classList.contains('skip') ? 'skip' : 'ok';

test('criterion 1: a PDF sends one document block (application/pdf, base64) and output_config carrying the routine schema', async (assert)=>{
  const b = start();
  await openImport(b);
  await choose(b, file(b, 'plan.pdf', 'application/pdf'));
  const r = reqs(b);
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].url, 'https://api.anthropic.com/v1/messages');
  assert.strictEqual(r[0].headers['x-api-key'], 'sk-test');
  const content = r[0].body.messages[0].content;
  const docs = content.filter(c => c.type === 'document');
  assert.strictEqual(docs.length, 1);
  assert.deepStrictEqual(docs[0].source, {type: 'base64', media_type: 'application/pdf', data: Buffer.from(new Uint8Array(64).fill(37)).toString('base64')});
  assert.strictEqual(content.indexOf(docs[0]), 0, 'the document comes before the text');
  assert.deepStrictEqual(r[0].body.output_config.format, {type: 'json_schema', schema: new Function(extractConst(html, 'AI_JSON_SCHEMAS') + '\nreturn AI_JSON_SCHEMAS.routine;')()});
  assert.strictEqual(r[0].body.output_config.effort, 'low');
  assert.strictEqual(r[0].body.model, new Function(extractConst(html, 'AI_MODEL_DEFAULT') + '\nreturn AI_MODEL_DEFAULT;')());
});

test('criterion 2: a photo sends one image block, shrunk first', async (assert)=>{
  const b = start();
  await openImport(b);
  await choose(b, file(b, 'IMG_1.jpg', 'image/jpeg'));
  const content = reqs(b)[0].body.messages[0].content;
  assert.deepStrictEqual(content.map(c => c.type), ['image', 'text']);
  assert.strictEqual(content[0].source.media_type, 'image/jpeg');
  assert.strictEqual(b.w.eval('window.__compressed'), 1);
});

test('criterion 3: a schema-shaped reply renders the review; the app matches the names (an unknown one is red); notes and non-lifts come back', async (assert)=>{
  const b = start();
  await openImport(b);
  await choose(b, file(b, 'plan.pdf', 'application/pdf'));
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Check it');
  assert.deepStrictEqual(rows(b).map(r => [r.querySelector('.rv-src').textContent.split(' ')[0], state(r)]), [['Bench', 'ok'], ['Hammer', 'bad'], ['Squat', 'ok'], ['Warm', 'skip']]);
  assert.deepStrictEqual([...b.w.document.querySelectorAll('.rv-day h3')].map(h => h.textContent), ['Push', 'Legs', 'Not lifts']);
  assert.strictEqual(b.w.eval('routineImport.review.days[0].rows[0].r.note'), 'Pause on chest');
  assert.strictEqual(b.w.eval('routineImport.review.days[0].rows[0].r.rest'), 180);
  assert.strictEqual(b.writes(), 0, 'nothing is saved before Start');
});

test('criterion 4: with no key, "Read it for me" isn\'t in the DOM', async (assert)=>{
  const b = start({key: null});
  await openImport(b);
  assert.strictEqual(b.$('rbSrcAI'), null);
  assert.strictEqual(b.$('rbAiInput'), null);
  const k = start();
  await openImport(k);
  assert.match(k.$('rbSrcAI').textContent, /Read it for me.*Sent to Anthropic with your key\./);
});

test('criterion 5: a 12 MB PDF is refused before any fetch; a reply with no exercises or an API error says so', async (assert)=>{
  const b = start();
  await openImport(b);
  await choose(b, file(b, 'big.pdf', 'application/pdf', 12 * 1024 * 1024));
  assert.strictEqual(reqs(b).length, 0);
  assert.match(b.$('rbError').textContent, /over 10 MB/);
  const e = start({reply: {days: [], notLifts: []}});
  await openImport(e);
  await choose(e, file(e, 'plan.pdf', 'application/pdf'));
  assert.match(e.$('rbError').textContent, /No exercises were found/);
  assert.ok(e.$('rbSrcAI') && !e.$('rbSrcAI').disabled, 'still on the entry, ready to try again');
});

test('criterion 6 (sabotage): taking the model\'s names as matched turns criterion 3\'s red line green', async (assert)=>{
  const anchor = 'match: res.match, status: res.status,';
  assert.strictEqual(html.split(anchor).length - 1, 1, 'anchor: one patch site');
  const b = start({patch: s => s.replace(anchor, "match: name, status: 'matched',")});
  await openImport(b);
  await choose(b, file(b, 'plan.pdf', 'application/pdf'));
  assert.strictEqual(state(rows(b).find(r => /^Hammer/.test(r.querySelector('.rv-src').textContent))), 'ok', 'criterion 3 would fail');
});

test('review fixes: a lift with no sets stays a lift (not a day), "AMRAP" stays on its row as a note, "Week 1" labels lose nothing; Back then Read it keeps Claude\'s rows', async (assert)=>{
  const reply = {days: [
    {label: 'Week 1 Day 1', weekdays: [], items: [{name: 'Leg Press', sets: null, rest: null, effort: null, note: null}, {name: 'Pull-ups', sets: 'AMRAP', rest: null, effort: null, note: 'Strict'}]},
    {label: 'Week 1 Day 2', weekdays: [], items: [{name: 'Bench Press', sets: '3x5', rest: null, effort: null, note: null}]},
  ], notLifts: []};
  const b = start({reply});
  await openImport(b);
  await choose(b, file(b, 'plan.pdf', 'application/pdf'));
  assert.deepStrictEqual([...b.w.document.querySelectorAll('.rv-day h3')].map(h => h.textContent), ['Week 1 Day 1', 'Week 1 Day 2']);
  const r = JSON.parse(b.w.eval('JSON.stringify(routineImport.review.days.map(d => d.rows.map(x => [x.r.text, x.r.match, x.r.sets, x.r.note])))'));
  assert.deepStrictEqual(r, [[['Leg Press', 'Leg Press', null, null], ['Pull-ups', 'Pull-ups (or assisted)', null, 'AMRAP; Strict']], [['Bench Press', 'Bench Press', '3×5', null]]]);
  assert.deepStrictEqual(b.w.eval('routineImport.review.warnings.slice()').length, 0, 'no MULTI_WEEK');
  b.tap(b.$('rbBack'));
  assert.strictEqual(b.$('rbPasteText').value, 'Day 1:\nLeg Press 3×8-12\nPull-ups 3×8-12\n\nDay 2:\nBench Press 3x5', 'the transcript, to edit: every lift has sets the parser reads');
  b.tap(b.$('rbRead')); await b.settle();
  assert.strictEqual(b.w.eval('routineImport.review.days[0].rows[1].r.note'), 'AMRAP; Strict', 'unedited: Claude\'s rows again');
  // Edited, it's read as text, and keeps every lift.
  b.tap(b.$('rbBack'));
  const ta = b.$('rbPasteText'); ta.value = ta.value.replace('Bench Press 3x5', 'Bench Press 4x5'); ta.dispatchEvent(new b.w.Event('input', {bubbles: true}));
  b.tap(b.$('rbRead')); await b.settle();
  assert.deepStrictEqual(JSON.parse(b.w.eval('JSON.stringify(routineImport.review.days.map(d => d.rows.map(x => x.r.match)))')), [['Leg Press', 'Pull-ups (or assisted)'], ['Bench Press']]);
  // No key any more: it says so.
  const n = start();
  await openImport(n);
  n.store.delete('ai-api-key');
  await choose(n, file(n, 'plan.pdf', 'application/pdf'));
  assert.match(n.$('rbError').textContent, /Add your API key/);
});

test('review fixes (2): the same lift twice in a day is one row with a "Then" note; a weekday claimed twice is flagged; a photo waits 90 s', async (assert)=>{
  const b = start();
  const out = b.json(`routineParsedFromAI({days: [{label: 'A', weekdays: ['mon'], items: [{name: 'Squat', sets: '1x3', rest: null, effort: 'RPE 8', note: null}, {name: 'Squat', sets: '3x5', rest: null, effort: null, note: null}]}, {label: 'B', weekdays: ['mon'], items: [{name: 'Bench Press', sets: '3x5', rest: null, effort: null, note: null}]}], notLifts: []}, {})`);
  assert.strictEqual(out.days[0].items.length, 1);
  assert.strictEqual(out.days[0].items[0].note, 'Then 3×5');
  assert.ok(out.days[0].items[0].flags.includes('DUPLICATE_IN_DAY'));
  assert.deepStrictEqual(out.days[1].flags, ['WEEKDAY_TWICE']);
  assert.match(extractFunction(html, 'readRoutineWithAI'), /AI_JSON_SCHEMAS\.routine, 90000\);\s*\n\s*\}else\{[\s\S]*callClaudeVision\([^)]*AI_JSON_SCHEMAS\.routine, 90000\)/);
});

test('one §4 pass: parseRoutineText and Claude\'s rows both run rtApplySafety (a clinical program flags high effort on either)', (assert)=>{
  const code = html.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  assert.strictEqual((code.match(/(?<!function )\brtApplySafety\(out, ctx\)/g) || []).length, 2, 'two callers, besides the definition');
  const b = start();
  const out = b.json(`routineParsedFromAI({days: [{label: 'A', weekdays: [], items: [{name: 'Squat', sets: '3x5', rest: null, effort: 'RPE 9.5', note: null}]}], notLifts: []}, {activeProgram: 'senior', restingRegions: []})`);
  assert.deepStrictEqual(out.warnings, ['MEDICAL_PROGRAM_ACTIVE']);
  assert.strictEqual(out.saveDefault, 'save-keep-current-active');
  assert.ok(out.days[0].items[0].flags.includes('HIGH_EFFORT_ON_CLINICAL'));
});

run();
