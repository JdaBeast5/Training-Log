'use strict';
// v3.996 (BL-236, from BL-235): getCustomExercises returned a damaged stored list as it was
// ({}, "x") and kept null entries, so callers that .map / .forEach / .some the result threw:
// renderWorkout's own read of the active day included. Now:
//  1. reading gives the named rows it holds: never a non-array, never an entry without a
//     name; reading writes nothing;
//  2. the first save over a damaged list keeps the damaged value under
//     custom-ex-damaged:<the same key>, never overwritten once kept; if that copy can't be
//     written, the save is skipped, so the damaged value is never replaced without a copy;
//  3. a sound list reads and saves exactly as before (§4a: data saved by the current release).
// Real: customExStorageKey, customExListOk, getCustomExercises and saveCustomExercises over
// the real buildNamespacedStorage, in jsdom.
// Sabotage: without the kept copy, the first save loses the damaged value.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-custom-ex-damaged.js');
const NS = 'trainingLog_usr1:', KEY = 'custom-ex:strength:d1', COPY = 'custom-ex-damaged:strength:d1';

function page({stored, src = SRC, failCopy = false, failRead = null, realSpill = false} = {}){
  const dom = new JSDOM('<!DOCTYPE html><body></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
  const w = dom.window;
  if(stored !== undefined) w.localStorage.setItem(NS + KEY, stored);
  // failCopy: the copy's write throws a quota error while w.__full is true (true from the start).
  w.__full = true;
  if(failCopy){ const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function(k, v){ if(/custom-ex-damaged/.test(k) && w.__full) throw new Error('QuotaExceededError'); return set.call(this, k, v); }; }
  // realSpill (v4.000, BL-252): the app's own spill bookkeeping, so a degraded write is held in memory and tracked.
  w.eval(`function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
    function isQuotaError(e){ return /Quota/.test(String(e && e.message)); }
    ${realSpill ? `${extractConst(src, 'storageHealth')} window.storageHealth = storageHealth; function renderStorageBanner(){} ${extractFunction(src, 'noteStorageDegraded')} ${extractFunction(src, 'clearStorageSpill')}` : 'function clearStorageSpill(){} function noteStorageDegraded(){}'}
    var exerciseLocationIndex = 'built', activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surf', activeMedicalStyle = 'rehab';
    function canonicalExerciseName(n){ return n === 'db curl' ? 'Dumbbell Curl' : n; }
    ${extractConst(src, 'RAW_PREFIX')} ${extractFunction(src, 'buildNamespacedStorage')}
    ${['customExStorageKey', 'customExListOk', 'getCustomExercises', 'saveCustomExercises'].map(f => extractFunction(src, f)).join('\n')}
    ${extractConst(src, 'CUSTOM_EX_SAVE_FAILED')}
    window.storage = buildNamespacedStorage('1');
    ${failRead ? `const __get = window.storage.get; window.storage.get = async k => { if(k === ${JSON.stringify(failRead)}) throw new Error('SecurityError'); return __get(k); };` : ''}`);
  const raw = k => w.localStorage.getItem(NS + k);
  return {w, raw, get: async () => JSON.parse(JSON.stringify(await w.getCustomExercises('strength', 'd1'))), save: async list => w.saveCustomExercises('strength', 'd1', list)};
}

test('1: a damaged list reads as the named rows it holds, never a non-array; reading writes nothing', async assert => {
  const cases = [['{}', []], ['"x"', []], ['null', []], ['not json', []], ['[null, {"name":"db curl","sets":"3×10"}, {"sets":"2×5"}, 7]', [{name: 'Dumbbell Curl', sets: '3×10'}]]];
  for(const [stored, want] of cases){
    const p = page({stored});
    assert.deepStrictEqual(await p.get(), want, stored);
    assert.strictEqual(p.raw(KEY), stored, stored + ': left as it was');
    assert.strictEqual(p.raw(COPY), null, stored + ': nothing written by a read');
  }
  assert.deepStrictEqual(await page().get(), [], 'no list at all');
});

test('3 (§4a): a sound list reads and saves as before, with no copy', async assert => {
  const sound = JSON.stringify([{name: 'db curl', sets: '3×10'}, {name: 'Cable Crunch', sets: '3×12-15'}]);
  const p = page({stored: sound});
  assert.deepStrictEqual(await p.get(), [{name: 'Dumbbell Curl', sets: '3×10'}, {name: 'Cable Crunch', sets: '3×12-15'}], 'canonical names on read, as BL-90');
  assert.strictEqual(p.raw(KEY), sound, 'the stored list is left as typed');
  assert.strictEqual(await p.save([{name: 'Cable Crunch', sets: '3×12-15'}]), true);
  assert.strictEqual(p.raw(KEY), JSON.stringify([{name: 'Cable Crunch', sets: '3×12-15'}]));
  assert.strictEqual(p.raw(COPY), null, 'no copy for a sound list');
  assert.strictEqual(p.w.exerciseLocationIndex, null, 'the by-name index is reset, as before');
  const fresh = page(); assert.strictEqual(await fresh.save([{name: 'Curl'}]), true); assert.strictEqual(fresh.raw(COPY), null, 'nothing stored before: no copy');
});

test('2: the first save over a damaged list keeps the damaged value; a later damage never overwrites the copy', async assert => {
  const p = page({stored: '[null,{"name":"Curl"}]'});
  const list = await p.get();
  assert.strictEqual(await p.save([...list, {name: 'Cable Crunch', sets: '3×12'}]), true);
  assert.strictEqual(p.raw(COPY), '[null,{"name":"Curl"}]', 'kept, byte for byte');
  assert.strictEqual(p.raw(KEY), JSON.stringify([{name: 'Curl'}, {name: 'Cable Crunch', sets: '3×12'}]), 'then the list is saved');
  p.w.localStorage.setItem(NS + KEY, '{}');
  await p.save([{name: 'Curl'}]);
  assert.strictEqual(p.raw(COPY), '[null,{"name":"Curl"}]', 'the first copy stays');
  const bad = page({stored: 'not json'}); await bad.save([{name: 'Curl'}]);
  assert.strictEqual(bad.raw(COPY), 'not json', 'unreadable JSON is kept too');
});

test('2: if the copy can\'t be written, the save is skipped and the damaged value stays', async assert => {
  const p = page({stored: '{"weird":true}', failCopy: true});
  assert.strictEqual(await p.save([{name: 'Curl'}]), false);
  assert.strictEqual(p.raw(KEY), '{"weird":true}', 'never replaced without a copy');
  assert.strictEqual(p.raw(COPY), null);
});

test('review: a read that fails (not "not found") on the list or on the copy skips the save; nothing is overwritten', async assert => {
  const a = page({stored: '[null]', failRead: KEY});
  assert.strictEqual(await a.save([{name: 'Curl'}]), false);
  assert.strictEqual(a.raw(KEY), '[null]', 'the damaged list stays');
  assert.strictEqual(a.raw(COPY), null);
  const b = page({stored: '{}', failRead: COPY});
  b.w.localStorage.setItem(NS + COPY, 'the first damaged value');
  assert.strictEqual(await b.save([{name: 'Curl'}]), false);
  assert.strictEqual(b.raw(COPY), 'the first damaged value', 'the kept copy is never overwritten');
  assert.strictEqual(b.raw(KEY), '{}');
  const c = page();
  assert.strictEqual(await c.save([{name: 'Curl'}]), true, 'nothing stored ("not found") saves as before');
});

test('review: the Add-exercise form checks a skipped save, says so and keeps the form open', assert => {
  const i = SRC.indexOf('list.push({name, sets, noWeight});');
  const block = SRC.slice(i, i + 600);
  assert.match(block, /if\(await saveCustomExercises\(activeProgram, activeDay, list\) === false\)\{\s*statusEl\.textContent = CUSTOM_EX_SAVE_FAILED;\s*return;\s*\}/);
  assert.ok(block.indexOf('return;') < block.indexOf("nameInput.value = '';"), 'it returns before the form is cleared and closed');
});

test('review: a main write that only reaches memory (storage full) returns false, so callers say so', async assert => {
  const p = page({stored: JSON.stringify([{name: 'Curl'}])});
  const set = p.w.Storage.prototype.setItem;
  p.w.Storage.prototype.setItem = function(k, v){ if(k === NS + KEY) throw new Error('QuotaExceededError'); return set.call(this, k, v); };
  assert.strictEqual(await p.save([{name: 'Curl'}, {name: 'Cable Crunch'}]), false);
  assert.match(extractConst(SRC, 'CUSTOM_EX_SAVE_FAILED'), /storage is full/);
});

test('review: every caller acts on a skipped save (the add form, the delete button, creating and editing a routine)', assert => {
  const code = SRC.replace(/\/\/[^\n]*/g, '');
  const calls = [...code.matchAll(/saveCustomExercises\(/g)].length - 1; // less the declaration
  const checked = [...code.matchAll(/saveCustomExercises\([^;]*?\) === false/g)].length;
  assert.strictEqual(calls, 5, 'anchor: five callers');
  assert.strictEqual(checked, 5, 'each checks === false');
  for(const f of ['createCustomProgram', 'updateCustomProgram']) assert.match(extractFunction(SRC, f), /if\(saveFailed\) return \{ok:false, error: CUSTOM_EX_SAVE_FAILED/, f + ' returns the error its caller shows');
});

test('BL-252: with the copy\'s write held only in memory, a first and a second save both return false and leave the damaged list; once there\'s room, the copy goes to disk and the save goes through', async assert => {
  const p = page({stored: 'not json', failCopy: true, realSpill: true});
  assert.strictEqual(await p.save([{name: 'Row'}]), false, 'first save refused');
  assert.ok(p.w.storageHealth.spilled.has(COPY), 'anchor: the copy is held in memory (spilled)');
  assert.strictEqual(p.raw(COPY), null, 'anchor: not on disk');
  assert.strictEqual(await p.save([{name: 'Row'}]), false, 'second save in the same session also refused (the spilled copy is not counted as kept)');
  assert.strictEqual(p.raw(KEY), 'not json', 'the damaged list is as it was');
  p.w.__full = false;
  assert.strictEqual(await p.save([{name: 'Row'}]), true, 'with room, the save goes through');
  assert.strictEqual(p.raw(COPY), 'not json', 'the damaged value is on disk under the copy key');
  assert.strictEqual(p.w.storageHealth.spilled.has(COPY), false, 'no longer only in memory');
  assert.deepStrictEqual(JSON.parse(p.raw(KEY)), [{name: 'Row'}]);
});

test('BL-252 sabotage: counting a spilled copy as kept lets the second save overwrite the damaged list', async assert => {
  const site = " && !(typeof storageHealth !== 'undefined' && storageHealth.spilled.has(copyKey))";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the spill check, once');
  const p = page({stored: 'not json', failCopy: true, realSpill: true, src: SRC.replace(site, '')});
  assert.strictEqual(await p.save([{name: 'Row'}]), false);
  assert.strictEqual(await p.save([{name: 'Row'}]), true, 'broken: the second save goes through');
  assert.notStrictEqual(p.raw(KEY), 'not json', 'broken: the damaged list is overwritten');
  assert.strictEqual(p.raw(COPY), null, 'broken: and its copy is nowhere on disk');
});

test('sabotage: without the kept copy, the first save loses the damaged value', async assert => {
  const site = '  if(damaged){\n';
  assert.strictEqual(SRC.split(site).length, 2, 'anchor: the copy branch, once');
  const p = page({stored: '[null,{"name":"Curl"}]', src: SRC.replace(site, '  if(false){\n')});
  await p.save([{name: 'Curl'}]);
  assert.strictEqual(p.raw(COPY), null, 'no copy: the damaged value is gone');
});

run();
