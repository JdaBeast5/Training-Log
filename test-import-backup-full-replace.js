'use strict';
// Behavioral coverage for a bug found during a continued functional audit of
// Settings' Import/Export: the "Restore backup" confirm dialog explicitly
// promises "This REPLACES everything currently stored on this device for
// this profile ... This can't be undone." But the restore loop only ever
// called window.storage.set() for keys present in the backup file's `data`
// object — it never deleted anything. Any key that existed on the device but
// wasn't in the backup (data logged since the backup was taken, or from a
// different schema shape) silently survived the "replace", directly
// contradicting what the user was just told would happen. The same gap
// existed for progress photos (IndexedDB blobs, tracked separately from
// window.storage): photos not present in the backup's `photos` object were
// never removed either.
//
// Extracted by literal anchor (not hand-copied) so a changed real
// implementation fails this test loudly rather than silently testing stale
// logic, matching the precedent test-program-cycle-start-backfill.js and
// test-sticky-day-header-overlap.js already established for snippets/inline
// event wiring extractFunction can't reach by name.
const { readIndexSource, extractFunction, runSandboxAsync, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-import-backup-full-replace.js');

const HANDLER_START = "document.getElementById('importDataInput').addEventListener('change', async (e)=>{";
const startIdx = src.indexOf(HANDLER_START);
if(startIdx === -1) throw new Error('import handler: start anchor not found');
const bodyStart = startIdx + HANDLER_START.length;
const endIdx = src.indexOf('\n});', bodyStart);
if(endIdx === -1) throw new Error('import handler: closing \'});\' not found');
const HANDLER_BODY = src.slice(bodyStart, endIdx);

test('sabotage-relevant: the extracted snippet is the real import handler and actually clears existing storage/photos before restoring, not the old merge-only shape', (assert)=>{
  assert.match(HANDLER_BODY, /window\.storage\.delete\(key\)/, 'must delete existing keys as part of the restore');
  assert.match(HANDLER_BODY, /photoDelete\(entry\.id\)/, 'must delete existing photo blobs as part of the restore');
  const deleteLoopIdx = HANDLER_BODY.indexOf('window.storage.delete(key)');
  // v3.520 (BL-68): the restore loop walks restoreEntries (parsed.data minus API keys).
  const restoreLoopIdx = HANDLER_BODY.indexOf("of restoreEntries");
  assert.ok(deleteLoopIdx !== -1 && restoreLoopIdx !== -1 && deleteLoopIdx < restoreLoopIdx, 'the clearing step must run BEFORE the backup data is written, not after (an after-the-fact clear would wipe out the just-restored data)');
});

function baseGlobals(seedStore, seedPhotoIds){
  return `
    window = {};
    var __store = ${JSON.stringify(seedStore)};
    window.storage = {
      get: async (k)=>{ if(!(k in __store)) throw new Error('not found'); return {key:k, value:__store[k]}; },
      set: async (k,v)=>{ __store[k]=v; return {key:k, value:v}; },
      delete: async (k)=>{ delete __store[k]; return {key:k, deleted:true}; },
      list: async (prefix)=>{ const keys = Object.keys(__store).filter(k=> !prefix || k.startsWith(prefix)); return {keys, prefix}; },
    };
    var __photoIndex = ${JSON.stringify(seedPhotoIds)}.map(id=> ({id}));
    var __deletedPhotoIds = [];
    var __putPhotos = {};
    async function getPhotoIndex(){ return __photoIndex; }
    async function photoDelete(id){ __deletedPhotoIds.push(id); }
    async function photoPut(id, blob){ __putPhotos[id] = blob; }
    function dataUrlToBlob(url){ return {url}; }
    var __confirmAnswer = true; /* v4.001 (BL-246): a test can cancel */
    function confirm(msg){ __confirmMsg = msg; return __confirmAnswer; }
    var __confirmMsg = null;
    function setTimeout(fn){ fn(); }
    var SCHEMA_VERSION = 7;
    function getTodayKey(){ return '2026-06-15'; }
    var location = { reload: ()=>{ __reloaded = true; } };
    var __reloaded = false;
    var __statusEl = {textContent: '', classList: {add(){}, remove(){}, toggle(){}, contains(){ return false; }}}; /* v3.907 (BL-172): the handler sets .warn */
    var document = { getElementById: (id)=> __statusEl };

    ${extractFunction(src, 'isApiKeyStorageKey')}
    ${extractFunction(src, 'exLogSessionDates')} ${extractFunction(src, 'verifyBackupFile')} /* v4.001 (BL-246): the restore question reads the file through it */

    async function runImportHandler(e){
      ${HANDLER_BODY}
    }
  `;
}

test('REAL invocation: a key that exists on the device but is ABSENT from the backup is deleted, not left behind — this is the exact bug (the confirm dialog promises a full replace)', async (assert)=>{
  const captured = await runSandboxAsync([], `
    ${baseGlobals({'weight-log': '[{"old":true}]', 'stray-key-not-in-backup': 'should-be-gone', 'workout:something': 'stale-leftover'}, [])}
    var __fakeFile = { text: async ()=> JSON.stringify({schemaVersion:7, exportedAt:'2026-06-01T00:00:00.000Z', profileName:'Test', data:{'weight-log':'[{"new":true}]'}}) };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, reloaded: __reloaded});
  `);
  assert.strictEqual('weight-log' in captured[0].store, true, 'a key present in the backup must still end up restored');
  assert.strictEqual(captured[0].store['weight-log'], '[{"new":true}]', 'the restored value must be the BACKUP\'s value, not the pre-existing one');
  assert.strictEqual('stray-key-not-in-backup' in captured[0].store, false, 'a key that exists on the device but is not in the backup must be gone after a restore that promised to replace everything');
  assert.strictEqual('workout:something' in captured[0].store, false, 'same for any other stray key not present in the backup');
  assert.strictEqual(captured[0].reloaded, true, 'a successful restore must still reload, matching existing behavior');
});

// 2026-12-07 (v3.764, BL-41 part 2): Powerlifting's meet date restores like any other key.
test('REAL invocation: pl-meet-date round-trips through a restore', async (assert)=>{
  const captured = await runSandboxAsync([], `
    ${baseGlobals({'pl-meet-date': '2026-12-01'}, [])}
    var __fakeFile = { text: async ()=> JSON.stringify({schemaVersion:7, exportedAt:'2026-06-01T00:00:00.000Z', profileName:'Test', data:{'pl-meet-date':'2026-12-20'}}) };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push(__store);
  `);
  assert.strictEqual(captured[0]['pl-meet-date'], '2026-12-20');
});

// 2026-12-20 (v3.844, BL-147): equipment-profile with and without the optional bells field restores byte-for-byte.
test('REAL invocation: equipment-profile with and without the optional bells field round-trips through a restore', async (assert)=>{
  for(const profile of [{kg: {bar: 20, plates: [10, 5], dbIncrement: 2, bells: [12, 16]}}, {lb: {bar: 45, plates: [45, 25], dbIncrement: 5}}]){
    const value = JSON.stringify(profile);
    const captured = await runSandboxAsync([], `
      ${baseGlobals({'equipment-profile': '{"lb":{"bar":35}}'}, [])}
      var __fakeFile = { text: async ()=> JSON.stringify({schemaVersion:7, exportedAt:'2026-06-01T00:00:00.000Z', profileName:'Test', data:{'equipment-profile': ${JSON.stringify(value)}}}) };
      await runImportHandler({target:{files:[__fakeFile], value:''}});
      __capture.push(__store);
    `);
    assert.strictEqual(captured[0]['equipment-profile'], value);
  }
});

// 2026-12-07 (v3.767, BL-45): a set's jump and secs restore with it.
test('REAL invocation: a Broad Jump set\'s jump and a sprint\'s secs round-trip through a restore', async (assert)=>{
  const log = JSON.stringify([{date: '2026-12-01', sets: [{weight: null, reps: 5, rpe: null, jump: 245}, {weight: null, reps: 1, rpe: null, secs: 5.1}]}]);
  const captured = await runSandboxAsync([], `
    ${baseGlobals({}, [])}
    var __fakeFile = { text: async ()=> JSON.stringify({schemaVersion:7, exportedAt:'2026-06-01T00:00:00.000Z', profileName:'Test', data:{'ex:athletic:d1:1': ${JSON.stringify(log)}}}) };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push(__store);
  `);
  assert.strictEqual(captured[0]['ex:athletic:d1:1'], log);
});

test('REAL invocation: an existing photo NOT present in the backup\'s photos object is deleted; one that IS present is restored', async (assert)=>{
  const captured = await runSandboxAsync([], `
    ${baseGlobals({}, ['old-photo-1', 'old-photo-2'])}
    var __fakeFile = { text: async ()=> JSON.stringify({schemaVersion:7, exportedAt:'2026-06-01T00:00:00.000Z', profileName:'Test', data:{'some-key':'v'}, photos:{'new-photo': 'YmFzZTY0'}}) };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({deletedPhotoIds: __deletedPhotoIds, putPhotos: __putPhotos});
  `);
  assert.deepStrictEqual(captured[0].deletedPhotoIds.sort(), ['old-photo-1', 'old-photo-2'], 'every photo that existed before the restore must be deleted, since none of them are in this backup');
  assert.ok('new-photo' in captured[0].putPhotos, 'the photo actually present in the backup must be restored');
});

test('regression guard: declining the confirm() prompt leaves storage and photos completely untouched', async (assert)=>{
  const captured = await runSandboxAsync([], `
    ${baseGlobals({'weight-log': '[{"old":true}]'}, ['old-photo-1'])}
    function confirm(msg){ return false; }
    var __fakeFile = { text: async ()=> JSON.stringify({schemaVersion:7, exportedAt:'2026-06-01T00:00:00.000Z', profileName:'Test', data:{'weight-log':'[{"new":true}]'}}) };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, deletedPhotoIds: __deletedPhotoIds, reloaded: __reloaded});
  `);
  assert.strictEqual(captured[0].store['weight-log'], '[{"old":true}]', 'declining the confirm must leave existing data exactly as it was');
  assert.deepStrictEqual(captured[0].deletedPhotoIds, [], 'declining the confirm must not touch photos either');
  assert.strictEqual(captured[0].reloaded, false, 'declining the confirm must never reload');
});

test('regression guard: an invalid (non-JSON) file still bails out before ever touching storage or photos', async (assert)=>{
  const captured = await runSandboxAsync([], `
    ${baseGlobals({'weight-log': '[{"old":true}]'}, ['old-photo-1'])}
    var __fakeFile = { text: async ()=> 'not valid json{{{' };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, deletedPhotoIds: __deletedPhotoIds, statusText: __statusEl.textContent});
  `);
  assert.strictEqual(captured[0].store['weight-log'], '[{"old":true}]', 'a bad file must never touch existing storage');
  assert.deepStrictEqual(captured[0].deletedPhotoIds, [], 'a bad file must never touch existing photos');
  assert.match(captured[0].statusText, /valid JSON/, 'must surface the existing invalid-file message unchanged');
});

// v3.999 (BL-245): a restore that fails part-way puts back what was there.
// A set that fails (degraded, as storage full: the value held in memory; or a throw) on the
// backup's own values from the 3rd one on; the write-back of the old values goes through.
const FIX = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'tools/visual/fixture.json'), 'utf8'));
const FIXTURE = Object.fromEntries(Object.entries(FIX).filter(([k]) => k.startsWith('trainingLog_usr1:')).map(([k, v]) => [k.slice('trainingLog_usr1:'.length), v === '__APP_VERSION__' ? '3.997' : v]));
const BACKUP = {schemaVersion: 7, exportedAt: '2026-06-01T00:00:00.000Z', profileName: 'Test', data: {'weight-log': '[{"new":true}]', 'new-key-a': 'A', 'new-key-b': 'B', 'new-key-c': 'C', 'new-key-d': 'D'}, photos: {'p-keep': 'YmFzZTY0'}};
const failing = mode => `
  var __fileWrites = 0; var __file = ${JSON.stringify(BACKUP.data)};
  const __set = window.storage.set;
  window.storage.set = async (k, v) => { if(__file[k] === v && ++__fileWrites >= 3){ ${mode === 'throw' ? "throw new Error('QuotaExceededError');" : "__store[k] = v; return {key: k, value: v, degraded: true};"} } return __set(k, v); };`;
async function failedRestore(seed, mode, src2){
  const body = src2 ? src2.slice(src2.indexOf(HANDLER_START) + HANDLER_START.length, src2.indexOf('\n});', src2.indexOf(HANDLER_START) + HANDLER_START.length)) : null;
  const [r] = await runSandboxAsync([], `
    ${baseGlobals(seed, ['p-keep', 'p-old']).replace(HANDLER_BODY, body || HANDLER_BODY)}
    ${failing(mode)}
    var __fakeFile = { text: async ()=> ${JSON.stringify(JSON.stringify(BACKUP))} };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, status: __statusEl.textContent, reloaded: __reloaded, deletedPhotoIds: __deletedPhotoIds, putPhotos: Object.keys(__putPhotos)});`);
  return r;
}
const SEED = {'weight-log': '[{"old":true}]', 'workout:2026-05-01': '{"x":1}', 'ai-api-key': 'sk-ant-KEEP'};

test('BL-245 1: a write that returns degraded from the 3rd one on: every old key has its old value, nothing from the file is left, "Nothing was changed"', async (assert)=>{
  const r = await failedRestore(SEED, 'degraded');
  assert.deepStrictEqual(r.store, SEED, 'the profile exactly as it was (the API key untouched)');
  assert.match(r.status, /^Nothing was changed: this device's storage is full\. Your log is as it was\./);
  assert.strictEqual(r.reloaded, false, 'no reload');
  assert.deepStrictEqual(r.deletedPhotoIds, [], 'no photo deleted');
  assert.deepStrictEqual(r.putPhotos, [], 'no photo written');
});

test('BL-245 2: the same with a write that throws', async (assert)=>{
  const r = await failedRestore(SEED, 'throw');
  assert.deepStrictEqual(r.store, SEED);
  assert.match(r.status, /^Nothing was changed: \d+ items? couldn't be saved\. Your log is as it was\./);
  assert.strictEqual(r.reloaded, false);
});

test('BL-245 5 (§4a): a profile saved by v3.997 (the fixture\'s keys) reads the same after a failed restore', async (assert)=>{
  const r = await failedRestore(FIXTURE, 'degraded');
  assert.ok(Object.keys(FIXTURE).length > 20, 'anchor: the fixture holds a real profile (' + Object.keys(FIXTURE).length + ' keys)');
  for(const [k, v] of Object.entries(FIXTURE)) assert.strictEqual(r.store[k], v, k);
  assert.deepStrictEqual(Object.keys(r.store).sort(), Object.keys(FIXTURE).sort(), 'no key added, none lost');
});

test('BL-245 3 and 4: a restore with no failure ends as today (the file\'s keys, last-backup from exportedAt, reload); a photo in the backup is replaced, an old one not in it is deleted after', async (assert)=>{
  const [r] = await runSandboxAsync([], `
    ${baseGlobals(SEED, ['p-keep', 'p-old'])}
    var __order = []; const __pd = photoDelete, __pp = photoPut;
    photoDelete = async id => { __order.push('delete ' + id + ' after ' + Object.keys(__store).filter(k => k.startsWith('new-key')).length + ' data keys'); return __pd(id); };
    photoPut = async (id, b) => { __order.push('put ' + id); return __pp(id, b); };
    var __fakeFile = { text: async ()=> ${JSON.stringify(JSON.stringify(BACKUP))} };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, reloaded: __reloaded, order: __order});`);
  const want = {...BACKUP.data, 'ai-api-key': 'sk-ant-KEEP', 'last-backup': '2026-06-01'};
  assert.deepStrictEqual(r.store, want, 'the file\'s keys only (plus the kept API key and last-backup)');
  assert.strictEqual(r.reloaded, true);
  assert.deepStrictEqual(r.order, ['delete p-old after 4 data keys', 'put p-keep'], 'after every data write, only the old photo not in the backup is deleted (first, freeing space), then the backup\'s photo is put, replacing p-keep in place');
});

test('BL-245 4: a photo put that fails: the backup\'s photo is never deleted, only the old one no longer listed; today\'s warning stays', async (assert)=>{
  const [r] = await runSandboxAsync([], `
    ${baseGlobals(SEED, ['p-keep', 'p-old'])}
    photoPut = async () => { throw new Error('IndexedDB'); };
    var __fakeFile = { text: async ()=> ${JSON.stringify(JSON.stringify(BACKUP))} };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({deleted: __deletedPhotoIds, status: __statusEl.textContent, reloaded: __reloaded});`);
  assert.deepStrictEqual(r.deleted, ['p-old'], 'p-keep (in the backup) is not deleted; p-old (not listed by the restored index) is, so it is not left orphaned');
  assert.match(r.status, /failed/, 'the warning as today');
  assert.strictEqual(r.reloaded, false);
});

test('BL-245: a read that fails (not "not found") stops before anything is cleared', async (assert)=>{
  const [r] = await runSandboxAsync([], `
    ${baseGlobals(SEED, ['p-old'])}
    const __get = window.storage.get; window.storage.get = async k => { if(k === 'workout:2026-05-01') throw new Error('SecurityError'); return __get(k); };
    var __fakeFile = { text: async ()=> ${JSON.stringify(JSON.stringify(BACKUP))} };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, status: __statusEl.textContent, deleted: __deletedPhotoIds});`);
  assert.deepStrictEqual(r.store, SEED);
  assert.match(r.status, /^Nothing was changed: this device's data couldn't be read/);
  assert.deepStrictEqual(r.deleted, []);
});

test('BL-245 review: a list that fails stops before anything is written (no copy, nothing to put back)', async (assert)=>{
  const [r] = await runSandboxAsync([], `
    ${baseGlobals(SEED, ['p-old'])}
    window.storage.list = async () => { throw new Error('SecurityError'); };
    var __fakeFile = { text: async ()=> ${JSON.stringify(JSON.stringify(BACKUP))} };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({store: __store, status: __statusEl.textContent, deleted: __deletedPhotoIds, reloaded: __reloaded});`);
  assert.deepStrictEqual(r.store, SEED, 'nothing of the file written');
  assert.match(r.status, /^Nothing was changed: this device's data couldn't be read/);
  assert.deepStrictEqual(r.deleted, []);
  assert.strictEqual(r.reloaded, false);
});

// v4.001 (BL-246): the restore question says what you would lose.
async function askOnly(seed, backup, {cancel = false, src2 = null} = {}){
  const body = src2 ? src2.slice(src2.indexOf(HANDLER_START) + HANDLER_START.length, src2.indexOf('\n});', src2.indexOf(HANDLER_START) + HANDLER_START.length)) : null;
  const [r] = await runSandboxAsync([], `
    ${baseGlobals(seed, []).replace(HANDLER_BODY, body || HANDLER_BODY)}
    __confirmAnswer = ${!cancel};
    var __fakeFile = { text: async ()=> ${JSON.stringify(JSON.stringify(backup))} };
    await runImportHandler({target:{files:[__fakeFile], value:''}});
    __capture.push({msg: __confirmMsg, store: __store, status: __statusEl.textContent, reloaded: __reloaded});`);
  return r;
}
const EX = 'ex:strength:d1:0';
const DEVICE = {[EX]: JSON.stringify([{date: '2027-01-02', sets: []}, {date: '2027-01-09', sets: []}]), 'weight-log': '[]'};
const fileWith = (dates, extra = {}) => ({schemaVersion: 7, exportedAt: '2027-01-03T00:00:00.000Z', data: {[EX]: JSON.stringify(dates.map(date => ({date, sets: []}))), 'weight-log': '[]'}, ...extra});

test('BL-246 1: device sessions on 2 and 9 Jan, a file whose newest is 2 Jan: the question names 1 newer session', async (assert)=>{
  const r = await askOnly(DEVICE, fileWith(['2026-12-28', '2027-01-02']));
  assert.match(r.msg, /This file has 2 sessions, the newest on Jan 2, 2027\. This device has 2; 1 of them has training the file doesn't and will be replaced\./, r.msg);
  assert.match(r.msg, /This REPLACES everything/, 'today\'s warning stays');
});

test('BL-246 2: a file newer than every device session: "Nothing on this device is newer"', async (assert)=>{
  const r = await askOnly(DEVICE, fileWith(['2027-01-02', '2027-01-09', '2027-01-12']));
  assert.match(r.msg, /This file has 3 sessions, the newest on Jan 12, 2027\. This device has 2\. Nothing on this device is newer than this file\./, r.msg);
  const none = await askOnly(DEVICE, fileWith([]));
  assert.match(none.msg, /This file has no sessions\. This device has 2; 2 of them have training the file doesn't and will be replaced\./, none.msg);
});

test('BL-246 review: a session logged later on the day the backup was taken, and a missing day within the file\'s range, both count', async (assert)=>{
  const device = {[EX]: JSON.stringify([{date: '2027-01-02', sets: [1]}, {date: '2027-01-05', sets: [1]}, {date: '2027-01-09', sets: [1]}, {date: '2027-01-09', sets: [2]}])};
  const file = {schemaVersion: 7, exportedAt: '2027-01-09T08:00:00.000Z', data: {[EX]: JSON.stringify([{date: '2027-01-02', sets: [1]}, {date: '2027-01-09', sets: [1]}])}};
  const r = await askOnly(device, file);
  assert.match(r.msg, /This device has 3; 2 of them have training the file doesn't and will be replaced\./, r.msg);
  const same = await askOnly(device, {...file, data: {[EX]: device[EX]}});
  assert.match(same.msg, /This device has 3\. Nothing on this device is newer than this file\./, 'the same log: nothing lost');
});

test('BL-246 3: a file from a newer schema: the newer-version warning, in the words Check a backup shows', async (assert)=>{
  const backup = fileWith(['2027-01-09'], {schemaVersion: 9});
  const r = await askOnly(DEVICE, backup);
  // The words Check a backup shows: the real verifyBackupFile run on the same file.
  const [check] = await runSandboxAsync([], `var SCHEMA_VERSION = 7, APP_NAME = 'Platestep'; ${extractFunction(src, 'exLogSessionDates')} ${extractFunction(src, 'verifyBackupFile')}
    __capture.push(verifyBackupFile(${JSON.stringify(JSON.stringify(backup))}).warnings.filter(w => /NEWER/.test(w)));`);
  assert.strictEqual(check.length, 1, 'anchor: Check a backup warns');
  assert.ok(r.msg.includes(check[0]), r.msg);
  assert.doesNotMatch(r.msg, /It'll likely still work/, 'in place of today\'s schema note');
  const older = await askOnly(DEVICE, fileWith(['2027-01-09'], {schemaVersion: 5}));
  assert.match(older.msg, /this backup is from schema v5, and this app is on v7\. It'll likely still work/, 'an older schema keeps today\'s note');
});

test('BL-246 4: Cancel still says "Nothing was changed." and writes nothing', async (assert)=>{
  const r = await askOnly(DEVICE, fileWith(['2027-01-02']), {cancel: true});
  assert.ok(r.msg, 'anchor: the question was asked');
  assert.strictEqual(r.status, 'Nothing was changed.');
  assert.deepStrictEqual(r.store, DEVICE);
  assert.strictEqual(r.reloaded, false);
});

test('BL-246 sabotage: without the line, criteria 1 and 2 fail', async (assert)=>{
  const site = '${lossNote}';
  if(src.split(site).length !== 2) throw new Error('anchor: the line goes in the question once');
  const broken = src.replace(site, '');
  const a = await askOnly(DEVICE, fileWith(['2027-01-02']), {src2: broken}), b = await askOnly(DEVICE, fileWith(['2027-01-12']), {src2: broken});
  assert.doesNotMatch(a.msg, /training the file doesn't/); assert.doesNotMatch(b.msg, /Nothing on this device is newer/);
});

test('BL-245 sabotage: without the write-back, criteria 1, 2 and 5 fail', async (assert)=>{
  const site = "    for(const [key, value] of before){\n      try{ const res = await window.storage.set(key, value); if(res && res.degraded) notBack++; }catch(e){ notBack++; }\n    }\n";
  if(src.split(site).length !== 2) throw new Error('anchor: the write-back, once');
  const broken = src.replace(site, '');
  const a = await failedRestore(SEED, 'degraded', broken), b = await failedRestore(SEED, 'throw', broken), c = await failedRestore(FIXTURE, 'degraded', broken);
  assert.notDeepStrictEqual(a.store, SEED); assert.notDeepStrictEqual(b.store, SEED); assert.notDeepStrictEqual(c.store, FIXTURE);
});

run();
