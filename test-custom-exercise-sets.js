'use strict';
// v3.707 (BL-91): a blank sets field never silently becomes 3×10. The add
// form saves only a numeric-prefixed prescription ("3×8-12") or a timed one
// ("20 min"); anything else, blank included, stores nothing, says "Add sets ×
// reps, for example 3×8-12" and puts focus on the sets field. A lower-case x
// ("3x8-12", the placeholder's spelling) is stored with ×.
//
// Real: the add form's markup and its submit handler, with getCustomExercises,
// saveCustomExercises, canonicalExerciseName and hasNumericSetPrefix, over a
// stubbed window.storage.
//
// Sabotage: put back `sets || '3×10'` (and drop the check) and criterion 1
// stores 3×10.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-custom-exercise-sets.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const form = html.match(/<div id="customExerciseForm"[\s\S]*?<div class="status-msg" id="customExStatus"><\/div>/);
if(!form) throw new Error('real add-form markup not found');
const OPEN = "document.getElementById('addCustomExerciseSubmit').addEventListener(";
const at = html.indexOf(OPEN);
if(at < 0 || html.indexOf(OPEN, at + 1) >= 0) throw new Error('submit handler: not exactly one');
let i = at + OPEN.length - 1, depth = 0;
for(; i < html.length; i++){ if(html[i] === '(') depth++; else if(html[i] === ')' && --depth === 0) break; }
const SUBMIT = html.slice(at, i + 1) + ';';

const CHUNKS = [
  extractConst(src, 'exerciseInfo'), 'let _exNameIndex = null;',
  ...['exerciseNameIndex', 'canonicalExerciseName', 'hasNumericSetPrefix', 'customExStorageKey', 'getCustomExercises', 'saveCustomExercises']
    .map(f => extractFunction(src, f)),
].join('\n');
const KEY = 'custom-ex:custom:x:d1';

async function submit(name, sets){
  const dom = new JSDOM(`<!DOCTYPE html><body>${form[0]}</div></div></body>`, { runScripts: 'outside-only' });
  const w = dom.window;
  const store = new Map();
  w.storage = {
    async get(k){ return store.has(k) ? { key: k, value: store.get(k) } : null; },
    async set(k, v){ store.set(k, String(v)); return { key: k, value: v }; },
  };
  w.eval(`var activeProgram = 'custom:x', activeDay = 'd1', dayDefs = { d1: { exercises: [] } }, repaints = 0;
    function renderWorkout(){ repaints++; }
    ${CHUNKS}
    ${SUBMIT}`);
  w.document.getElementById('customExName').value = name;
  w.document.getElementById('customExSets').value = sets;
  w.document.getElementById('addCustomExerciseSubmit').click();
  for(let k = 0; k < 10; k++) await new Promise(r => w.setTimeout(r, 0));
  return { w, store, status: w.document.getElementById('customExStatus').textContent,
    focused: w.document.activeElement && w.document.activeElement.id };
}
const MSG = 'Add sets × reps, for example 3×8-12';

test('criterion 1: a blank sets field stores nothing, says what to add, and focuses the sets field', async (assert)=>{
  for(const blank of ['', '   ']){
    const r = await submit('Bench Press', blank);
    assert.strictEqual(r.store.has(KEY), false, `nothing stored for ${JSON.stringify(blank)}`);
    assert.strictEqual(r.status, MSG);
    assert.strictEqual(r.focused, 'customExSets');
    assert.strictEqual(r.w.eval('repaints'), 0);
  }
});

test('criterion 2: "lots" and "x10" store nothing, with the same message', async (assert)=>{
  for(const bad of ['lots', 'x10', '10']){
    const r = await submit('Bench Press', bad);
    assert.strictEqual(r.store.has(KEY), false, bad);
    assert.strictEqual(r.status, MSG, bad);
  }
});

test('criterion 3: "3x8-12" stores 3×8-12; "4×5" stores 4×5; "3 X 10" stores 3×10', async (assert)=>{
  for(const [typed, saved] of [['3x8-12', '3×8-12'], ['4×5', '4×5'], ['3 X 10', '3×10']]){
    const r = await submit('Bench Press', typed);
    assert.deepStrictEqual(JSON.parse(r.store.get(KEY)), [{name: 'Bench Press', sets: saved, noWeight: false}], typed);
    assert.strictEqual(r.status, '');
  }
});

test('criterion 4: "20 min" (and "10-15 min") is stored as typed', async (assert)=>{
  for(const t of ['20 min', '10-15 min']){
    const r = await submit('Zone 2 Bike', t);
    assert.strictEqual(JSON.parse(r.store.get(KEY))[0].sets, t);
  }
});

test('the handler no longer has a 3×10 fallback (real source, comments stripped)', (assert)=>{
  assert.doesNotMatch(SUBMIT.replace(/\/\/.*$/gm, ''), /3×10/);
});

run();
