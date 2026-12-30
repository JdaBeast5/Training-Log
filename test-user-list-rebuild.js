'use strict';
// v3.986 (BL-212): a damaged root profile list ({}, null, "x", [null]) reads as no
// profiles (BL-176), so the picker opened as a first run though every profile's data
// was still stored under its own trainingLog_usr<id>: keys. The picker now offers the
// profiles it finds ("Found on this device"); choosing one keeps the damaged value
// under trainingLog_user-list-damaged, lists every found profile, and opens the chosen
// one. Nothing is deleted. A valid [] is never damaged.
//
// Real invocation: the real picker markup, rawGet/rawSet, getUserList, setUserList,
// userListDamaged, findOrphanProfiles, restoreOrphanProfiles, switchToUser and
// showUserPicker in jsdom (location.reload counted, not run); clicks are real.
// Sabotage: skip the -damaged copy (criterion 2 fails); let [] count as damaged
// (criterion 3 fails). Both run below on patched source.
const { JSDOM, VirtualConsole } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-user-list-rebuild.js');
const SRC = readIndexSource();
const FNS = ['escapeHtml', 'rawGet', 'rawSet', 'getUserList', 'setUserList', 'userListDamaged', 'findOrphanProfiles', 'keepDamagedUserList', 'restoreOrphanProfiles', 'switchToUser', 'createNewUser', 'showUserPicker'];

function page(stored, src = SRC){
  const vc = new VirtualConsole(); const reloads = [];
  vc.on('jsdomError', e => { if(/navigation|reload/i.test(String(e.message))) reloads.push(1); });
  const dom = new JSDOM(`<!DOCTYPE html><body>${extractElementById(src, 'userPickerOverlay')}</body>`, {runScripts: 'outside-only', url: 'https://platestep.test/', virtualConsole: vc});
  const w = dom.window;
  for(const [k, v] of Object.entries(stored)) w.localStorage.setItem(k, v);
  w.eval(`${extractConst(src, 'RAW_PREFIX')}
    ${extractConst(src, 'ORPHAN_DATA_KEY')}
    ${extractConst(src, 'NEW_PROFILE_SESSION_KEY')}
    let activeUserId = null;
    ${FNS.map(f => extractFunction(src, f)).join('\n')}
    window.__reloads = 0;
    switchToUser = (orig => id => { window.__reloads++; rawSet('active-user', id); })(switchToUser); // the real one sets active-user, then reloads
    `);
  const all = () => { const o = {}; for(let i = 0; i < w.localStorage.length; i++){ const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };
  return {w, all, doc: w.document, picker: () => w.document.getElementById('userPickerOverlay')};
}
const A = 'trainingLog_usr1700000000000:';
// A store as v3.979 leaves it, with the root list damaged to {}.
const DAMAGED = {
  'trainingLog_multiuser-migrated': '1',
  'trainingLog_user-list': '{}',
  [A + 'user-profile']: '{"name":"Lifter A","weight":172}',
  [A + 'ex:strength:d1:0']: '[{"date":"2026-12-20","sets":[{"weight":135,"reps":8}]}]',
  [A + 'activity-dates']: '["2026-12-20"]',
  'diag:viewport-seen': '[]',
};

test('anchor: switchToUser sets active-user and reloads (the stub above keeps the first half)', assert => {
  assert.match(extractFunction(SRC, 'switchToUser'), /rawSet\('active-user', userId\);\s*location\.reload\(\);/);
});

test('criterion 1: a {} list with Lifter A\'s data: findOrphanProfiles names her, and the picker shows "Found on this device" with her button, not as a first run', assert => {
  const p = page(DAMAGED);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(p.w.findOrphanProfiles())), [{id: '1700000000000', name: 'Lifter A'}]);
  p.w.showUserPicker();
  assert.strictEqual(p.doc.getElementById('userPickerFoundLabel').hidden, false);
  assert.strictEqual(p.doc.getElementById('userPickerFoundLabel').textContent, 'Found on this device');
  const btns = [...p.doc.querySelectorAll('#userPickerList .user-pick-btn')];
  assert.deepStrictEqual(btns.map(b => b.textContent), ['Lifter A']);
  assert.strictEqual(p.picker().classList.contains('is-first-run'), false);
  assert.strictEqual(p.doc.querySelector('.user-picker-divider').hidden, false, 'the divider shows');
  assert.strictEqual(p.doc.getElementById('userPickerPromise').hidden, true, 'the stranger\'s promise line doesn\'t');
  for(const bad of ['{}', 'null', '"x"', '[null]', '[{"name":"no id"}]', 'not json']){
    const q = page({...DAMAGED, 'trainingLog_user-list': bad});
    assert.strictEqual(q.w.findOrphanProfiles().length, 1, 'damaged as ' + bad);
  }
});

test('criterion 2 and §4a: one real click keeps the damaged value, lists her, opens her; every existing key reads the same', assert => {
  const p = page(DAMAGED);
  p.w.showUserPicker();
  p.doc.querySelector('#userPickerList .user-pick-btn').click();
  const after = p.all();
  assert.strictEqual(after['trainingLog_user-list-damaged'], '{}', 'the damaged copy');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(p.w.getUserList())), [{id: '1700000000000', name: 'Lifter A'}]);
  assert.strictEqual(after['trainingLog_active-user'], '1700000000000');
  assert.strictEqual(p.w.__reloads, 1, 'opened');
  for(const [k, v] of Object.entries(DAMAGED)) if(k !== 'trainingLog_user-list') assert.strictEqual(after[k], v, k + ' byte-identical');
  assert.deepStrictEqual(Object.keys(after).sort(), [...Object.keys(DAMAGED), 'trainingLog_user-list-damaged', 'trainingLog_active-user'].sort(), 'nothing deleted, nothing else written');
  // A second damage later doesn't overwrite the first copy.
  p.w.localStorage.setItem('trainingLog_user-list', 'null');
  p.w.restoreOrphanProfiles(p.w.findOrphanProfiles(), '1700000000000');
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_user-list-damaged'), '{}', 'kept, never overwritten');
});

test('criterion 3: a valid [] with the same data offers nothing (a first run, as today); no list and no data: a first run', assert => {
  const p = page({...DAMAGED, 'trainingLog_user-list': '[]'});
  assert.strictEqual(p.w.findOrphanProfiles().length, 0);
  p.w.showUserPicker();
  assert.strictEqual(p.picker().classList.contains('is-first-run'), true);
  assert.strictEqual(p.doc.getElementById('userPickerFoundLabel').hidden, true);
  assert.strictEqual(p.doc.getElementById('userPickerList').innerHTML, '');
  const q = page({});
  assert.strictEqual(q.w.findOrphanProfiles().length, 0);
  q.w.showUserPicker();
  assert.strictEqual(q.picker().classList.contains('is-first-run'), true);
  const r = page({...DAMAGED, 'trainingLog_user-list': undefined});
  r.w.localStorage.removeItem('trainingLog_user-list');
  assert.strictEqual(r.w.findOrphanProfiles().length, 0, 'no list key at all: not damaged');
});

test('criterion 4: a valid list with one profile: the picker is unchanged', assert => {
  const p = page({'trainingLog_user-list': '[{"id":"1700000000000","name":"Lifter A"}]', [A + 'user-profile']: '{"name":"Lifter A"}', 'trainingLog_usr9:ex:x:d1:0': '[]'});
  p.w.showUserPicker();
  assert.strictEqual(p.doc.getElementById('userPickerList').innerHTML, '<button class="user-pick-btn" data-id="1700000000000">Lifter A</button>');
  assert.strictEqual(p.doc.getElementById('userPickerFoundLabel').hidden, true);
  assert.strictEqual(p.picker().classList.contains('is-first-run'), false);
  assert.strictEqual(p.w.findOrphanProfiles().length, 0, 'a valid list is never repaired, even with stray keys beside it');
});

test('criterion 5: two orphans, one without a user-profile: both offered, in id order; the second named "Profile from …"; a legacy id "1" with no profile is "Profile 1"', assert => {
  const p = page({...DAMAGED, 'trainingLog_usr1766000000000:ex:running:d2:1': '[]', 'trainingLog_usr1:ex:strength:d1:0': '[]', 'trainingLog_usr5:theme': 'dark'});
  const found = p.w.findOrphanProfiles();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(found)), [
    {id: '1', name: 'Profile 1'},
    {id: '1700000000000', name: 'Lifter A'},
    {id: '1766000000000', name: 'Profile from 2025-12-17'},
  ], 'usr5 has only a theme key: not a profile');
  p.w.showUserPicker();
  p.doc.querySelectorAll('#userPickerList .user-pick-btn')[2].click();
  assert.deepStrictEqual([...p.w.getUserList().map(u => u.id)], ['1', '1700000000000', '1766000000000'], 'every found profile listed, none left hidden');
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_active-user'), '1766000000000');
});

test('review: a profile with only food, water or weight logged (no user-profile, no sets) is found; preference-only keys are not a profile', assert => {
  const p = page({'trainingLog_user-list': '{}', 'trainingLog_usr1766000000000:foodlog:2026-12-20': '[]', 'trainingLog_usr1766000000000:water:2026-12-20': '3',
    'trainingLog_usr1766100000000:weight-log': '[]', 'trainingLog_usr1766200000000:custom-programs': '{}', 'trainingLog_usr1766300000000:glucose-log': '[]', 'trainingLog_usr1766400000000:bp-log': '[]', 'trainingLog_usr7:theme': 'dark', 'trainingLog_usr7:whats-new-last-seen': '3.9'});
  assert.deepStrictEqual(p.w.findOrphanProfiles().map(u => u.id).join(','), '1766000000000,1766100000000,1766200000000,1766300000000,1766400000000', 'review: a routine built (custom-programs) and medical logs (glucose, blood pressure) count too');
});

test('review: creating a profile beside a damaged list keeps the damaged copy and lists the found profiles too', assert => {
  const p = page(DAMAGED);
  p.w.createNewUser('Me');
  const list = p.w.getUserList();
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_user-list-damaged'), '{}', 'the damaged copy');
  assert.deepStrictEqual([...list.map(u => u.name)], ['Lifter A', 'Me'], 'Lifter A stays listed');
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_active-user'), list[1].id, 'the new profile opens');
  for(const [k, v] of Object.entries(DAMAGED)) if(k !== 'trainingLog_user-list') assert.strictEqual(p.w.localStorage.getItem(k), v, k + ' unchanged');
  const q = page({'trainingLog_user-list': '[]'});
  q.w.createNewUser('Me');
  assert.strictEqual(q.w.localStorage.getItem('trainingLog_user-list-damaged'), null, 'a valid [] keeps no copy');
  assert.deepStrictEqual([...q.w.getUserList().map(u => u.name)], ['Me']);
});

test('storage full: when the damaged copy can\'t be written, the list is left alone and the button says so', assert => {
  const p = page(DAMAGED);
  p.w.showUserPicker();
  const set = p.w.Storage.prototype.setItem;
  p.w.Storage.prototype.setItem = function(k, v){ if(/user-list/.test(k)) throw new Error('QuotaExceededError'); return set.call(this, k, v); };
  const btn = p.doc.querySelector('#userPickerList .user-pick-btn');
  btn.click();
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_user-list'), '{}', 'the damaged list untouched');
  assert.strictEqual(p.w.__reloads, 0);
  assert.strictEqual(btn.textContent, 'Couldn\u2019t save: storage is full');
});

// v3.997 (BL-244): creating a profile beside a damaged list keeps the copy first, or, if it
// can't, leaves the list as it is and creates nothing.
test('BL-244: with the damaged copy failing, creating a profile leaves the list as it was and returns false', assert => {
  const p = page(DAMAGED);
  const set = p.w.Storage.prototype.setItem;
  p.w.Storage.prototype.setItem = function(k, v){ if(/user-list-damaged/.test(k)) throw new Error('QuotaExceededError'); return set.call(this, k, v); };
  assert.strictEqual(p.w.createNewUser('Me'), false);
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_user-list'), '{}', 'the damaged list stays');
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_user-list-damaged'), null);
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_active-user'), null, 'nothing opened');
  assert.strictEqual(p.w.__reloads, 0);
  // Review: a damaged list with no profile found holds nothing to lose, so a full device can
  // still create a profile (never stuck at the picker).
  const q = page({'trainingLog_user-list': 'null'});
  q.w.Storage.prototype.setItem = function(k, v){ if(/user-list-damaged/.test(k)) throw new Error('QuotaExceededError'); return set.call(this, k, v); };
  assert.notStrictEqual(q.w.createNewUser('Me'), false);
  assert.deepStrictEqual([...q.w.getUserList().map(u => u.name)], ['Me'], 'created');
  // With the copy working, as before.
  const r = page({'trainingLog_user-list': 'null'});
  r.w.createNewUser('Me');
  assert.strictEqual(r.w.localStorage.getItem('trainingLog_user-list-damaged'), 'null', 'the copy is kept');
  assert.deepStrictEqual([...r.w.getUserList().map(u => u.name)], ['Me']);
});

test('BL-244: the create button checks the result and says so', assert => {
  const i = SRC.indexOf("document.getElementById('newUserCreateBtn').addEventListener('click'");
  assert.match(SRC.slice(i, i + 500), /if\(createNewUser\(name\) === false\) document\.getElementById\('newUserCreateBtn'\)\.textContent = 'Couldn\\u2019t save: storage is full';/);
});

test('BL-244 sabotage: ignoring the copy\'s result replaces the damaged list with no copy kept', assert => {
  const site = "    if(!kept && found.length) return false;\n";
  assert.strictEqual(SRC.split(site).length, 2, 'anchor');
  const p = page(DAMAGED, SRC.replace(site, ''));
  const set = p.w.Storage.prototype.setItem;
  p.w.Storage.prototype.setItem = function(k, v){ if(/user-list-damaged/.test(k)) throw new Error('QuotaExceededError'); return set.call(this, k, v); };
  p.w.createNewUser('Me');
  assert.notStrictEqual(p.w.localStorage.getItem('trainingLog_user-list'), '{}', 'the damaged list is gone, with no copy');
});

test('sabotage: without the -damaged copy, criterion 2 fails; with [] counted as damaged, criterion 3 fails', assert => {
  const copy = "  if(rawGet('user-list-damaged') === null) rawSet('user-list-damaged', raw === null ? '' : raw);\n";
  assert.strictEqual(SRC.split(copy).length, 2, 'anchor: the copy, once');
  const p = page(DAMAGED, SRC.replace(copy, '').replace("  return rawGet('user-list-damaged') !== null;\n", '  return true;\n'));
  p.w.showUserPicker(); p.doc.querySelector('#userPickerList .user-pick-btn').click();
  assert.strictEqual(p.w.localStorage.getItem('trainingLog_user-list-damaged'), null, 'criterion 2\'s copy check fails');
  const empty = "  try{ const v = JSON.parse(raw); if(Array.isArray(v) && v.length === 0) return false; }catch(e){}\n";
  assert.strictEqual(SRC.split(empty).length, 2, 'anchor: the [] rule, once');
  const q = page({...DAMAGED, 'trainingLog_user-list': '[]'}, SRC.replace(empty, ''));
  assert.notStrictEqual(q.w.findOrphanProfiles().length, 0, 'criterion 3\'s "nothing offered" fails');
});

run();
