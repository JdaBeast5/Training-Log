'use strict';
// First launch (owner: "Let's do them all", after a review).
//
// v3.467 — No half a choice. With no profiles on the device the picker said
// "No profiles on this device yet — create the first one below", then
// "— or —" with nothing above it to choose. On a first launch the list and
// the divider both stay out; with profiles, both show as before.
const { makeRunner, readIndexSource, extractFunction, extractConst, extractElementById, runJsdom } = require('./testHelpers.js');

const { test, run } = makeRunner('test-first-launch.js');
const src = readIndexSource();

function picker(users){
  const { window } = runJsdom(extractElementById(src, 'userPickerOverlay'), `
    window.getUserList = () => ${JSON.stringify(users)};
    window.findOrphanProfiles = () => []; // v3.986 (BL-212): no damaged list here (test-user-list-rebuild.js)
    window.activeUserId = ${users.length ? "'1'" : 'null'};
    window.switchToUser = () => {};`,
    [extractFunction(src, 'escapeHtml'), extractFunction(src, 'showUserPicker'), 'showUserPicker();']);
  return window.document;
}

test('REAL invocation (v3.467): first launch shows only the create form, no empty list and no "or"', (assert)=>{
  const doc = picker([]);
  assert.strictEqual(doc.querySelector('.user-picker-divider').hidden, true);
  assert.strictEqual(doc.getElementById('userPickerList').textContent.trim(), '');
  assert.ok(doc.getElementById('newUserNameInput'), 'anchor: the create form is there');
});

test('REAL invocation (v3.467): with profiles, the list and the divider show', (assert)=>{
  const doc = picker([{id:'1', name:'Jordan'}, {id:'2', name:'Sam'}]);
  assert.strictEqual(doc.querySelector('.user-picker-divider').hidden, false);
  assert.deepStrictEqual([...doc.querySelectorAll('.user-pick-btn')].map(b => b.textContent), ['Jordan', 'Sam']);
});

// v3.630 (BIZ-17) — The first screen says what the app is. A stranger's first
// screen was "Who's training? · Create a new profile" with nothing on what the
// app does. One line now carries the business.md §1 promise (the page
// metadata's words, BIZ-07), on a first launch only. Sabotage: show it
// regardless of the list and criterion 2 fails.
// 2026-11-30 (v3.712, BIZ-35, owner "C" and "4 softer"): the promise under hybrid C, research-based wording until BIZ-15's review.
const PROMISE = 'Programs built on published research that tell you what to lift next, one tap per set. Free to log and to start, with no ads and no account, and your logs stay on your phone.';

test('REAL invocation (v3.630, criteria 1 and 3): first launch shows the promise line; the divider stays hidden', (assert)=>{
  const doc = picker([]);
  const line = doc.getElementById('userPickerPromise');
  assert.ok(line, 'anchor: the real markup has the line');
  assert.strictEqual(line.hidden, false);
  assert.strictEqual(line.textContent.trim(), PROMISE);
  assert.match(line.textContent, /your logs stay on your phone/);
  assert.strictEqual(doc.querySelector('.user-picker-divider').hidden, true, 'the divider as before');
  assert.strictEqual(doc.getElementById('userPickerOverlay').getAttribute('aria-describedby'), 'userPickerPromise', 'screen readers hear it with the title');
});

test('REAL invocation (v3.630, criteria 2 and 3): with profiles, the line is hidden; the divider shows', (assert)=>{
  for(const users of [[{id:'1', name:'Jordan'}], [{id:'1', name:'Jordan'}, {id:'2', name:'Sam'}]]){
    const doc = picker(users);
    assert.strictEqual(doc.getElementById('userPickerPromise').hidden, true, `${users.length} profile(s)`);
    assert.strictEqual(doc.querySelector('.user-picker-divider').hidden, false);
    assert.strictEqual(doc.getElementById('userPickerOverlay').hasAttribute('aria-describedby'), false, 'nothing hidden is described');
  }
});

test('REAL source (v3.630): the line says what the page metadata says, and the quick start hides it', (assert)=>{
  const m = src.match(/<meta name="description" content="([^"]+)">/);
  assert.ok(m, 'anchor: the meta description');
  assert.strictEqual(m[1], PROMISE);
  // Quick-start mode hides every child of the picker box but the quick start.
  assert.match(src, /\.user-picker-overlay\.quick-start-mode \.user-picker-box > :not\(\.quick-start\)\{display:none;\}/);
  const doc = picker([]);
  assert.ok(doc.querySelector('#userPickerOverlay > .user-picker-box > #userPickerPromise'), 'a direct child of the box');
  assert.match(extractElementById(src, 'userPickerOverlay'), /id="userPickerPromise" hidden>/, 'hidden in the markup until shown');
});

// v3.624 (BIZ-02) — One name, asked once. The name typed at "Who's training?"
// went only into the user list, so the header kept saying "Set up your profile"
// and Getting Started stayed unticked. Now loadProfile fills an empty
// userProfile.name from the active user-list entry, once, through saveProfile.
// Real invocation: the real createNewUser (writing the real user list through
// rawSet to localStorage), then the boot path's real loadProfile, renderHeader
// and renderOnboardingCard over the real header and Getting Started markup.
// window.storage is stubbed at the boundary (it is the per-user namespace).
// Sabotage: remove the fill and criterion 1 fails.
// createNewUser's reload is replaced by the boot below; the anchor fails loudly if that line ever changes.
const CREATE = extractFunction(src, 'createNewUser');
const CREATE_PATCHED = CREATE.replace('switchToUser(newId);', "rawSet('active-user', newId); /* switchToUser reloads: the boot below is that reload */");
function boot({typed = 'Alex', stored = null, existing = [], readThrows = false} = {}){
  const html = '<div id="headerEyebrow"></div><div id="headerSub"></div>' + extractElementById(src, 'onboardingCard');
  // Its own JSDOM with a URL: rawGet/rawSet need a real localStorage (runJsdom's origin is opaque).
  const runWithStorage = (body, setup, chunks) => {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM(`<!DOCTYPE html><body>${body}</body>`, { runScripts: 'dangerously', url: 'https://platestep.test/' });
    const el = dom.window.document.createElement('script');
    el.textContent = [setup, ...chunks].join('\n\n');
    dom.window.document.body.appendChild(el);
    return { window: dom.window };
  };
  const { window } = runWithStorage(html, `
    window.__saves = [];
    localStorage.setItem('trainingLog_user-list', ${JSON.stringify(JSON.stringify(existing))});
    // The real namespaced storage (it throws 'not found' for a key never written), wrapped only to record writes.
    function bumpExCorpusGen(){} function bumpFoodLogGen(){} function bumpWaterGen(){} function bumpWorkoutGen(){}
    function clearStorageSpill(){} function isQuotaError(){ return false; } function noteStorageDegraded(){}

    function icon(){ return '<svg></svg>'; } function invalidateFoodPrefCache(){}
    var profileBodySaved = false;`,
    [extractConst(src, 'RAW_PREFIX'), extractConst(src, 'APP_NAME'), extractConst(src, 'GOAL_LABELS'), extractFunction(src, 'buildNamespacedStorage'),
     ...['rawGet', 'rawSet', 'getUserList', 'setUserList', 'escapeHtml', 'toDisplayWeight', 'trimUnitNum', 'fmtWeight', 'getMilestone', 'saveProfile', 'loadProfile', 'renderHeader', 'renderOnboardingCard', 'profileJustCreated'].map(f => extractFunction(src, f)),
     extractConst(src, 'NEW_PROFILE_SESSION_KEY'),
     CREATE_PATCHED,
     `var weightUnit = 'lb', LB_PER_KG = 0.453592;
      var userProfile = {name: '', goal: 'maintain', heightFt: 5, heightIn: 10, weight: 180};
      ${typed ? `createNewUser(${JSON.stringify(typed)});` : ''}
      var activeUserId = rawGet('active-user') || (getUserList()[0] || {}).id;
      // 2026-11-23 (v3.625): the real storage, not a stub that returned null for a missing key; the stub hid that
      // the real one throws 'not found', so BIZ-02's fill never ran in the app (fixed in loadProfile, v3.625).
      // The real createNewUser also leaves its session marker (sessionStorage) across the reload.
      const __real = buildNamespacedStorage(activeUserId);
      ${stored ? `localStorage.setItem('trainingLog_usr' + activeUserId + ':user-profile', ${JSON.stringify(JSON.stringify(stored))});` : ''}
      window.__store = new Proxy({}, { get: (t, k) => localStorage.getItem('trainingLog_usr' + activeUserId + ':' + String(k)) });
      window.storage = { get: async k => { if(${readThrows} && k === 'user-profile') throw new Error('storage'); return __real.get(k); },
        set: async (k, v) => { window.__saves.push(k); return __real.set(k, v); }, delete: k => __real.delete(k), list: p => __real.list(p) };
      window.__boot = (async () => { await loadProfile(); renderHeader(); await renderOnboardingCard(); })();`]);
  return window;
}

test('BIZ-02 criterion 1: after creating "Alex", userProfile.name is "Alex" (written once through saveProfile) and #headerEyebrow says Alex', async (assert)=>{
  const w = boot();
  await w.__boot;
  assert.strictEqual(w.eval('getUserList()').map(u => u.name).join(), 'Alex', 'anchor: the real createNewUser wrote the list');
  assert.strictEqual(w.eval('userProfile.name'), 'Alex');
  assert.match(w.document.getElementById('headerEyebrow').textContent, /^Alex · /);
  assert.strictEqual(JSON.stringify(w.__saves), JSON.stringify(['user-profile']), 'one write, through saveProfile');
  assert.strictEqual(JSON.parse(w.__store['user-profile']).name, 'Alex');
});

test('BIZ-02 criterion 2: a profile whose name was already set keeps it (and nothing is written)', async (assert)=>{
  const w = boot({stored: {name: 'Alexander', goal: 'gain'}});
  await w.__boot;
  assert.strictEqual(w.eval('userProfile.name'), 'Alexander');
  assert.match(w.document.getElementById('headerEyebrow').textContent, /^Alexander · /);
  assert.strictEqual(w.__saves.length, 0);
});

test('BIZ-02 criterion 3: Getting Started\'s "Set up your profile" row renders .done', async (assert)=>{
  const w = boot();
  await w.__boot;
  const rows = [...w.document.querySelectorAll('#onboardingRows .onboarding-row')];
  const row = rows.find(r => /Set up your profile/.test(r.textContent));
  assert.ok(row, 'anchor: the row');
  assert.ok(row.classList.contains('done'));
});

test('BIZ-02 anchor: the fixture really replaced createNewUser\'s reload (one site)', (assert)=>{
  assert.strictEqual(CREATE.split('switchToUser(newId);').length - 1, 1);
  assert.notStrictEqual(CREATE_PATCHED, CREATE);
});

test('v3.625: an older profile that never saved the form (no marker from createNewUser this session) is not renamed, e.g. a migrated "Me"; the marker is the real one createNewUser leaves', async (assert)=>{
  const w = boot();
  await w.__boot;
  assert.strictEqual(w.sessionStorage.getItem('trainingLog_new-profile'), w.eval('activeUserId'), 'anchor: the real createNewUser marked it');
  const legacy = boot({typed: '', existing: [{id: '1', name: 'Me'}]});
  await legacy.__boot;
  assert.strictEqual(legacy.eval('userProfile.name'), '', 'no form ever saved, but not created this session: not "Me"');
  assert.strictEqual(legacy.__saves.length, 0);
});

test('BIZ-02 review: a saved profile with no name (cleared on purpose, or migrated as "Me") is left alone; so is a failed read (no defaults written over it)', async (assert)=>{
  const cleared = boot({stored: {name: '', age: 41, weight: 210}});
  await cleared.__boot;
  assert.strictEqual(cleared.eval('userProfile.name'), '', 'a name cleared on purpose stays cleared');
  assert.strictEqual(cleared.__saves.length, 0);
  const migrated = boot({typed: '', existing: [{id: '1', name: 'Me'}], stored: {name: '', age: 52}});
  await migrated.__boot;
  assert.strictEqual(migrated.eval('userProfile.name'), '', 'not "Me"');
  const failed = boot({readThrows: true});
  await failed.__boot;
  assert.strictEqual(failed.__saves.length, 0, 'nothing written after a failed read');
  assert.strictEqual(failed.eval('userProfile.name'), '');
});

test('BIZ-02: on a shared device, each profile takes its own name (the active entry, not the first)', async (assert)=>{
  const w = boot({typed: 'Sam', existing: [{id: '1', name: 'Jordan'}]});
  await w.__boot;
  assert.strictEqual(w.eval('getUserList()').length, 2);
  assert.strictEqual(w.eval('userProfile.name'), 'Sam');
});

// v4.005 (UX-149): the first-steps card asks for a first backup, once the first set is in.
const DISMISS = (() => { const a = src.indexOf("document.getElementById('onboardingDismiss').addEventListener('click'"); return src.slice(a, src.indexOf('\n});', a) + 4); })();
async function card(stored, {source = src, name = 'Alex', realExport = false} = {}){
  const { JSDOM } = require('jsdom');
  const dom = new JSDOM(`<!DOCTYPE html><body><button id="exportDataBtn">Export my data</button>${extractElementById(src, 'onboardingCard')}</body>`, {runScripts: 'dangerously', url: 'https://platestep.test/'});
  const el = dom.window.document.createElement('script');
  el.textContent = [`var __store = ${JSON.stringify(stored)}, __exports = 0;
    window.storage = {get: async k => { if(!(k in __store)) throw new Error('not found'); return {key: k, value: __store[k]}; }, set: async (k, v) => { __store[k] = v; return {key: k, value: v}; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p || ''))})};
    // realExport: the real Export listener, its file and download at the browser edge.
    window.URL.createObjectURL = () => 'blob:x'; window.URL.revokeObjectURL = () => {}; window.HTMLAnchorElement.prototype.click = function(){};
    var APP_VERSION = '4.005', SCHEMA_VERSION = 22, APP_NAME = 'Platestep'; function getTodayKey(){ return '2027-01-04'; }
    function isApiKeyStorageKey(){ return false; } async function getPhotoIndex(){ return []; } async function photoGet(){ return null; } function renderTodayInsights(){}
    document.getElementById('exportDataBtn').addEventListener('click', () => { __exports++; });
    function icon(){ return '<svg></svg>'; }
    var userProfile = {name: ${JSON.stringify(name)}};`,
    extractConst(source, 'BACKUP_EXPORT_BUTTON'), ...['startBackupExport', 'getMilestone', 'renderOnboardingCard'].map(f => extractFunction(source, f)), DISMISS,
    realExport ? extractFunction(source, 'appSlug') + '\n' + (() => { const a = source.indexOf("document.getElementById('exportDataBtn').addEventListener('click'"); return source.slice(a, source.indexOf('\n});', a) + 4); })() : '',
    'window.__render = renderOnboardingCard; window.__state = () => ({store: JSON.stringify(__store), exports: __exports});'].join('\n\n');
  dom.window.document.body.appendChild(el);
  await dom.window.__render();
  const d = dom.window.document;
  return {w: dom.window, d, shown: d.getElementById('onboardingCard').style.display !== 'none',
    rows: [...d.querySelectorAll('#onboardingRows .onboarding-row')].map(r => ({text: r.textContent.replace(/\s+/g, ' ').trim(), done: r.classList.contains('done')}))};
}
const FIRST_SET = {'has-logged-first-set': '1'};

test('UX-149 1: before a first set, three rows, as now', async (assert)=>{
  const c = await card({});
  assert.strictEqual(c.shown, true);
  assert.deepStrictEqual(c.rows.map(r => r.text), ['Set up your profile', 'Log your first set', 'Log your first meal']);
});

test('UX-149 2: after a first set with no last-backup, a fourth row, not done, whose Export now clicks #exportDataBtn', async (assert)=>{
  const c = await card(FIRST_SET);
  assert.deepStrictEqual(c.rows.map(r => r.text), ['Set up your profile', 'Log your first set', 'Log your first meal', 'Save a backupExport now']);
  assert.deepStrictEqual(c.rows.map(r => r.done), [true, true, false, false]);
  const btns = c.d.querySelectorAll('#onboardingRows [data-backup-export]');
  assert.strictEqual(btns.length, 1);
  btns[0].click();
  assert.strictEqual(JSON.parse(JSON.stringify(c.w.__state())).exports, 1, 'one click of the real export button');
  // With last-backup set the row is done and its button gone.
  const done = await card({...FIRST_SET, 'last-backup': '2027-01-04'});
  assert.deepStrictEqual(done.rows[3], {text: 'Save a backup', done: true});
  assert.strictEqual(done.d.querySelectorAll('[data-backup-export]').length, 0);
});

test('UX-149 review: Export now through the real export ticks the row off at once, and the card fades when it was the last step', async (assert)=>{
  const c = await card({...FIRST_SET, 'has-logged-first-meal': '1'}, {realExport: true});
  assert.strictEqual(c.shown, true, 'anchor: the backup is the one step left');
  c.d.querySelector('#onboardingRows [data-backup-export]').click();
  await new Promise(r => setTimeout(r, 400));
  assert.strictEqual(JSON.parse(c.w.__state().store)['last-backup'], '2027-01-04', 'anchor: the real export wrote last-backup');
  assert.strictEqual(c.d.getElementById('onboardingCard').style.display, 'none', 'no relaunch needed');
  const open = await card(FIRST_SET, {realExport: true});
  open.d.querySelector('#onboardingRows [data-backup-export]').click();
  await new Promise(r => setTimeout(r, 100));
  const row = [...open.d.querySelectorAll('#onboardingRows .onboarding-row')][3];
  assert.ok(row.classList.contains('done'), 'the row is ticked');
  assert.strictEqual(open.d.querySelectorAll('[data-backup-export]').length, 0, 'and its button gone');
});

test('UX-149 3: with last-backup set and every other step done, the card hides as today; without it, it stays', async (assert)=>{
  const all = await card({...FIRST_SET, 'has-logged-first-meal': '1', 'last-backup': '2027-01-04'});
  await new Promise(r => setTimeout(r, 350));
  assert.strictEqual(all.d.getElementById('onboardingCard').style.display, 'none');
  const noBackup = await card({...FIRST_SET, 'has-logged-first-meal': '1'});
  assert.strictEqual(noBackup.shown, true, 'the backup is the one step left');
  assert.deepStrictEqual(noBackup.rows.filter(r => !r.done).map(r => r.text), ['Save a backupExport now']);
});

test('UX-149 4: "Hide this" still hides it for good (onboarding-dismissed)', async (assert)=>{
  const c = await card(FIRST_SET);
  c.d.getElementById('onboardingDismiss').click();
  await new Promise(r => setTimeout(r, 350));
  assert.strictEqual(c.d.getElementById('onboardingCard').style.display, 'none');
  assert.strictEqual(JSON.parse(c.w.__state().store)['onboarding-dismissed'], '1');
  const again = await card({...FIRST_SET, 'onboarding-dismissed': '1'});
  assert.strictEqual(again.shown, false, 'stays hidden on the next render');
});

test('UX-149 review sabotage: without the re-render after an export, the row stays open', async (assert)=>{
  const site = "    try{ if(typeof renderOnboardingCard === 'function') await renderOnboardingCard(); }catch(e){} // v4.005 (UX-149): its \"Save a backup\" row ticks off now\n";
  if(src.split(site).length !== 2) throw new Error('anchor: the re-render, once');
  const c = await card(FIRST_SET, {realExport: true, source: src.replace(site, '')});
  c.d.querySelector('#onboardingRows [data-backup-export]').click();
  await new Promise(r => setTimeout(r, 100));
  assert.strictEqual([...c.d.querySelectorAll('#onboardingRows .onboarding-row')][3].classList.contains('done'), false);
});

test('UX-149 sabotage: without the row, criterion 2 fails', async (assert)=>{
  const site = "    steps.push({label: 'Save a backup', done: backedUp, exportBtn: !backedUp});\n";
  if(src.split(site).length !== 2) throw new Error('anchor: the row, once');
  const c = await card(FIRST_SET, {source: src.replace(site, '')});
  assert.strictEqual(c.rows.length, 3);
});

run();
