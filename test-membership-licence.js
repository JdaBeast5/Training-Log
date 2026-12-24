'use strict';
// v3.906 (BIZ-29): Platestep Plus v1, behind an offline, signed licence.
// The real verifyMemberLicence, renderPlusSection, wirePlusSection,
// renderCoachingNote, isEarlyAccessHidden and renderProgramSelector run in
// jsdom, with Node's webcrypto as crypto.subtle. Codes are made by the real
// tools/licence/sign.js from a key pair generated here.
//   1. A code from the test key verifies with its plan and expiry; one changed
//      character, a different key, or a date past expiry + 14 days fails.
//   2. Verifying makes 0 network calls (fetch and XHR counted).
//   3. With the key empty (as shipped) no code verifies and #plusSection is
//      hidden; without a licence no coaching note renders. (The word guard is
//      in test-free-list-guard.js.)
//   4. A week that has a note renders one .coaching-note for a member, none
//      without a licence, none on the clinical plans.
//   5. An early-access program is in the picker for members only until its
//      date, then for everyone. No program present at launch has the field.
//   6. The safety functions give identical output with and without a licence,
//      and none of them reads the licence.
//   7. Removing the code leaves every other stored key identical.
//   8. The shipped key holds no private part; a JWK with one is refused; no
//      tracked file holds a private key.
// Sabotage: skip the signature check and criterion 1's tamper case fails;
// give `strength` an earlyAccessUntil and criterion 5's guard fails.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { webcrypto } = require('crypto');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, makeRunner } = require('./testHelpers.js');
const { makeCode, insideRepo } = require('./tools/licence/sign.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-membership-licence.js');

const PLUS_FNS = ['licenceB64urlBytes', 'verifyMemberLicence', 'loadPlusLicence', 'isPlusMember', 'isEarlyAccessHidden', 'isRecommendableProgram', 'coachingNoteFor', 'renderCoachingNote', 'plusStatusText', 'renderPlusSection', 'refreshPlusExtras', 'wirePlusSection'];
const PLUS_CONSTS = ['LICENCE_GRACE_DAYS', 'LICENCE_PLANS', 'PLUS_LICENCE_KEY'];

async function keyPair(){
  const pair = await webcrypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']);
  const priv = await webcrypto.subtle.exportKey('jwk', pair.privateKey);
  const {kty, crv, x, y} = await webcrypto.subtle.exportKey('jwk', pair.publicKey);
  return {priv, pub: {kty, crv, x, y}};
}

// A jsdom window with WebCrypto, a counted fetch/XHR and an in-memory
// window.storage. `publicKey` replaces the shipped (empty) key, the way the
// owner's pasted key will; `notes` fills COACHING_NOTES.
function sandbox({publicKey = undefined, notes = {}, store = {}, body = '', extra = []} = {}){
  const dom = new JSDOM(`<!DOCTYPE html><body>${body}</body>`, {
    runScripts: 'dangerously',
    beforeParse(w){
      Object.defineProperty(w, 'crypto', {value: webcrypto, configurable: true});
      w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
      w.__net = 0;
      w.fetch = () => { w.__net++; return Promise.reject(new Error('no network')); };
      w.XMLHttpRequest = function(){ w.__net++; };
      const data = {...store};
      w.__store = data;
      w.storage = {
        async get(k){ return k in data ? {key: k, value: data[k]} : null; },
        async set(k, v){ data[k] = String(v); return {key: k, value: String(v)}; },
        async delete(k){ delete data[k]; return {key: k, deleted: true}; },
        async list(p){ return {keys: Object.keys(data).filter(k => k.startsWith(p || ''))}; },
      };
    },
  });
  const w = dom.window;
  const keyConst = extractConst(src, 'LICENCE_PUBLIC_KEY_JWK');
  const chunks = [
    publicKey === undefined ? keyConst : `const LICENCE_PUBLIC_KEY_JWK = ${JSON.stringify(publicKey)};`,
    ...PLUS_CONSTS.map(n => extractConst(src, n)),
    "let plusLicence = {valid: false, plan: null, expires: null, founding: false, reason: 'none'};",
    `const COACHING_NOTES = ${JSON.stringify(notes)};`,
    "var __today = '2027-03-01'; function getTodayKey(){ return __today; }",
    ...['parseDateKey', 'formatDate', 'formatShortDate'].map(f => extractFunction(src, f)),
    'var __renders = {picker: 0, workout: 0}; async function renderProgramSelector(){ __renders.picker++; } async function renderWorkout(){ __renders.workout++; }',
    ...PLUS_FNS.map(f => extractFunction(src, f)),
    ...extra,
  ];
  const el = w.document.createElement('script');
  el.textContent = chunks.join('\n\n');
  w.document.body.appendChild(el);
  return w;
}

test('anchor: the shipped key is empty, and each function is extracted once', (assert)=>{
  assert.strictEqual(extractConst(src, 'LICENCE_PUBLIC_KEY_JWK').trim(), 'const LICENCE_PUBLIC_KEY_JWK = null;');
  for(const f of PLUS_FNS) assert.strictEqual((src.match(new RegExp(`function ${f}\\(`, 'g')) || []).length, 1, f);
});

test('criterion 1: a real code verifies with its plan and expiry; a tampered code, another key, or expiry + 15 days fails', async (assert)=>{
  const a = await keyPair(), b = await keyPair();
  const w = sandbox({publicKey: a.pub});
  const code = await makeCode(a.priv, {id: 'r-1001', plan: 'member', exp: '2027-12-31', founding: true});
  const ok = await w.verifyMemberLicence(code, a.pub, '2027-03-01');
  assert.deepStrictEqual({...ok}, {valid: true, plan: 'member', expires: '2027-12-31', founding: true, reason: 'ok'});
  const community = await w.verifyMemberLicence(await makeCode(a.priv, {id: 'c-7', plan: 'community', exp: '2027-06-30'}), a.pub, '2027-03-01');
  assert.strictEqual(community.valid, true); assert.strictEqual(community.plan, 'community'); assert.strictEqual(community.founding, false);
  // Pasted with spaces and a line break, as an email client wraps it.
  assert.strictEqual((await w.verifyMemberLicence(' ' + code.slice(0, 20) + '\n' + code.slice(20) + ' ', a.pub, '2027-03-01')).valid, true);
  // One changed character, in the payload and in the signature.
  const flip = (s, i) => s.slice(0, i) + (s[i] === 'A' ? 'B' : 'A') + s.slice(i + 1);
  const dot = code.indexOf('.');
  for(const i of [5, dot - 2, dot + 3, code.length - 4]){
    const r = await w.verifyMemberLicence(flip(code, i), a.pub, '2027-03-01');
    assert.strictEqual(r.valid, false, 'changed at ' + i);
  }
  assert.strictEqual((await w.verifyMemberLicence(code, b.pub, '2027-03-01')).valid, false, 'another key');
  assert.strictEqual((await w.verifyMemberLicence(code, a.pub, '2028-01-14')).valid, true, 'expiry + 14 days still works');
  assert.strictEqual((await w.verifyMemberLicence(code, a.pub, '2028-01-14')).reason, 'grace');
  const late = await w.verifyMemberLicence(code, a.pub, '2028-01-15');
  assert.strictEqual(late.valid, false, 'expiry + 15 days'); assert.strictEqual(late.reason, 'expired');
  // A correctly signed payload that isn't a licence.
  for(const bad of [{v: 1, id: 'x', plan: 'gold', exp: '2027-12-31'}, {v: 2, id: 'x', plan: 'member', exp: '2027-12-31'}, {v: 1, id: '', plan: 'member', exp: '2027-12-31'}, {v: 1, id: 'x', plan: 'member', exp: '31/12/2027'}]){
    const key = await webcrypto.subtle.importKey('jwk', a.priv, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
    const p = Buffer.from(JSON.stringify(bad)).toString('base64url');
    const sig = Buffer.from(await webcrypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, new TextEncoder().encode(p))).toString('base64url');
    assert.strictEqual((await w.verifyMemberLicence(p + '.' + sig, a.pub, '2027-03-01')).valid, false, JSON.stringify(bad));
  }
  for(const junk of ['', 'abc', 'a.b.c', '!!!.???', null]) assert.strictEqual((await w.verifyMemberLicence(junk, a.pub, '2027-03-01')).valid, false, String(junk));
});

test('criterion 2: verifying, loading and applying a code make 0 network calls', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-2', plan: 'member', exp: '2027-12-31'});
  const w = sandbox({publicKey: a.pub, store: {'plus-licence': code}, body: extractElementById(src, 'plusSection')});
  await w.verifyMemberLicence(code); await w.verifyMemberLicence('x.y');
  assert.strictEqual((await w.loadPlusLicence()).valid, true, 'anchor: the stored code loaded');
  w.wirePlusSection(); await w.renderPlusSection();
  w.document.getElementById('plusCodeInput').value = code;
  w.document.getElementById('plusCodeSave').click();
  await new Promise(r => setTimeout(r, 50));
  assert.strictEqual(w.__net, 0);
  assert.ok(!/\bfetch\(|XMLHttpRequest|navigator\.sendBeacon/.test(PLUS_FNS.map(f => extractFunction(src, f)).join('\n')), 'no network call in the Plus functions');
});

test('criterion 3: as shipped (no key) no code verifies, #plusSection stays hidden and no coaching note renders', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-3', plan: 'member', exp: '2027-12-31'});
  const w = sandbox({store: {'plus-licence': code}, notes: {strength: {1: {text: 'A note.'}}}, body: extractElementById(src, 'plusSection') + '<div id="coachingNoteSlot" hidden></div>'});
  assert.strictEqual((await w.loadPlusLicence()).valid, false);
  assert.strictEqual(w.isPlusMember(), false);
  await w.renderPlusSection();
  assert.strictEqual(w.document.getElementById('plusSection').hidden, true);
  w.renderCoachingNote('strength', 1);
  assert.strictEqual(w.document.querySelectorAll('.coaching-note').length, 0);
  assert.strictEqual(w.document.getElementById('coachingNoteSlot').hidden, true);
  // The static app ships the section hidden and the slot empty.
  const doc = new JSDOM(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')).window.document;
  assert.strictEqual(doc.getElementById('plusSection').hasAttribute('hidden'), true);
  assert.strictEqual(doc.querySelectorAll('.coaching-note').length, 0);
  assert.strictEqual(extractConst(src, 'COACHING_NOTES').replace(/\/\/.*$/m, '').trim(), 'const COACHING_NOTES = {};', 'no notes in v1');
});

test('criterion 3 (with a key): the section shows the member\'s plan and end date, and an expired code says so', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-4', plan: 'member', exp: '2027-12-31', founding: true});
  const w = sandbox({publicKey: a.pub, store: {'plus-licence': code}, body: extractElementById(src, 'plusSection')});
  await w.loadPlusLicence(); await w.renderPlusSection();
  const section = w.document.getElementById('plusSection');
  assert.strictEqual(section.hidden, false);
  assert.match(w.document.getElementById('plusStatus').textContent, /^Founding member · until Dec 31(, 2027)?$/ /* formatShortDate adds the year when it isn't the real current one */);
  assert.strictEqual(w.document.getElementById('plusCodeRemove').hidden, false);
  w.eval("__today = '2028-02-01'");
  await w.loadPlusLicence(); await w.renderPlusSection();
  assert.match(w.document.getElementById('plusStatus').textContent, /^Your code ended on Dec 31(, 2027)?$/);
});

test('criterion 4: a week with a note renders one note for a member, none without a licence, none on the clinical plans', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-5', plan: 'member', exp: '2027-12-31'});
  const notes = {strength: {2: {text: 'Week 2: same loads, cleaner reps.', cite: 'Fixture [TEST]'}}, medical: {2: {text: 'never shown'}}};
  const slot = '<div id="coachingNoteSlot" hidden></div>';
  const member = sandbox({publicKey: a.pub, notes, store: {'plus-licence': code}, body: slot});
  await member.loadPlusLicence();
  member.renderCoachingNote('strength', 2);
  assert.strictEqual(member.document.querySelectorAll('.coaching-note').length, 1);
  assert.strictEqual(member.document.querySelector('.coaching-note').textContent, 'Week 2: same loads, cleaner reps.');
  assert.strictEqual(member.document.getElementById('coachingNoteSlot').hidden, false);
  member.renderCoachingNote('strength', 3);
  assert.strictEqual(member.document.querySelectorAll('.coaching-note').length, 0, 'a week with no note');
  member.renderCoachingNote('medical', 2);
  assert.strictEqual(member.document.querySelectorAll('.coaching-note').length, 0, 'never on the clinical plans');
  member.renderCoachingNote('strength', 2); member.renderCoachingNote(null);
  assert.strictEqual(member.document.querySelectorAll('.coaching-note').length, 0, 'a rest day clears it');
  const free = sandbox({publicKey: a.pub, notes, body: slot});
  await free.loadPlusLicence();
  free.renderCoachingNote('strength', 2);
  assert.strictEqual(free.document.querySelectorAll('.coaching-note').length, 0);
  // renderWorkout calls it on both paths (it can't be driven in jsdom).
  const rw = extractFunction(src, 'renderWorkout');
  assert.strictEqual((rw.match(/renderCoachingNote\(activeProgram, mesoWeek\)/g) || []).length, 1);
  assert.strictEqual((rw.match(/renderCoachingNote\(null\)/g) || []).length, 1);
});

// The real renderProgramSelector over three fixture programs, its helpers stubbed.
function pickerSandbox(w0opts, activeProgram = 'strength'){
  const body = extractFunction(src, 'renderProgramSelector');
  // Every helper it calls that the sandbox doesn't define becomes a no-op.
  const names = [...new Set([...body.matchAll(/\b([a-zA-Z_]\w*)\(/g)].map(m => m[1]))];
  return sandbox({...w0opts, body: '<select id="programSelector"></select><div id="programSelectDesc"></div><div id="programOverview"></div>', extra: [
    extractConst(src, 'CUSTOM_PROGRAM_PREFIX'), extractFunction(src, 'isCustomProgramKey'),
    `var activeProgram = ${JSON.stringify(activeProgram)}, userProfile = {}, dayDefs, activeDay;`,
    "var programs = {strength: {label: 'Strength', short: 's', overview: 'o', days: {}}, hybrid: {label: 'Hybrid', short: 'h', overview: 'o', days: {}}, newOne: {label: 'New One', short: 'n', overview: 'o', days: {}, earlyAccessUntil: '2027-06-01'}};",
    'async function scoreAllPrograms(){ return {strength: 3, hybrid: 2, newOne: 1}; }',
    body.replace('async function renderProgramSelector', 'async function __realRenderProgramSelector'),
    `for(const n of ${JSON.stringify(names)}) if(typeof window[n] !== 'function') window[n] = function(){};`,
  ]});
}
const listed = w => [...w.document.querySelectorAll('#programSelector option')].map(o => o.value).sort();

test('criterion 5: an early-access program is listed for members only until its date, then for everyone; the active one always stays', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-6', plan: 'member', exp: '2027-12-31'});
  const free = pickerSandbox({publicKey: a.pub});
  await free.loadPlusLicence(); await free.__realRenderProgramSelector();
  assert.deepStrictEqual(listed(free), ['hybrid', 'strength'], 'free, before the date');
  const member = pickerSandbox({publicKey: a.pub, store: {'plus-licence': code}});
  await member.loadPlusLicence(); await member.__realRenderProgramSelector();
  assert.deepStrictEqual(listed(member), ['hybrid', 'newOne', 'strength'], 'member, before the date');
  free.eval("__today = '2027-06-01'"); await free.__realRenderProgramSelector();
  assert.deepStrictEqual(listed(free), ['hybrid', 'newOne', 'strength'], 'free, on the date');
  const lapsed = pickerSandbox({publicKey: a.pub}, 'newOne');
  await lapsed.loadPlusLicence(); await lapsed.__realRenderProgramSelector();
  assert.deepStrictEqual(listed(lapsed), ['hybrid', 'newOne', 'strength'], 'a lapsed member keeps the program they are on');
});

test('criterion 5: the real recommendProgram (Recommended for you) and the quick start skip a hidden early-access program', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-6b', plan: 'member', exp: '2027-12-31'});
  const extra = [
    "var programs = {strength: {label: 'Strength'}, hybrid: {label: 'Hybrid'}, newOne: {label: 'New One', earlyAccessUntil: '2027-06-01'}};",
    'var HIGH_INTENSITY_PROGRAMS = [], RECOVERY_FRIENDLY_PROGRAMS = [], savedBodyGoal = null;',
    'async function scoreAllPrograms(){ return {newOne: 9, strength: 3, hybrid: 2}; } async function getCurrentTrendStatus(){ return null; } function recommendStyle(){ return null; }',
    extractFunction(src, 'recommendProgram'),
  ];
  const free = sandbox({publicKey: a.pub, extra}), member = sandbox({publicKey: a.pub, store: {'plus-licence': code}, extra});
  await free.loadPlusLicence(); await member.loadPlusLicence();
  assert.strictEqual((await free.recommendProgram({goal: 'maintain'})).key, 'strength');
  assert.strictEqual((await member.recommendProgram({goal: 'maintain'})).key, 'newOne');
  free.eval("__today = '2027-06-01'");
  assert.strictEqual((await free.recommendProgram({goal: 'maintain'})).key, 'newOne', 'free on the date');
  const qs = extractFunction(src, 'quickStartProgram');
  assert.strictEqual((qs.match(/isRecommendableProgram\(k\) && quickStartAllows\(k, days, where\)/g) || []).length, 1, 'the quick start fallback filters too');
});

// The guard: no program present at launch carries the field.
function launchEarlyAccessCount(programsSrc){ return (programsSrc.match(/\bearlyAccessUntil\s*:/g) || []).length; }
test('criterion 5 (guard): no program present at launch has earlyAccessUntil; the sabotage on strength is caught', (assert)=>{
  const progSrc = extractConst(src, 'programs');
  assert.ok(progSrc.length > 50000 && /\n  strength:\s*\{/.test(progSrc), 'anchor: the real programs table, with strength');
  assert.strictEqual(launchEarlyAccessCount(progSrc), 0);
  for(const f of ['content-exercises.js', 'content-masterclasses.js', 'content-citations.js']) assert.strictEqual(launchEarlyAccessCount(fs.readFileSync(path.join(__dirname, f), 'utf8')), 0, f);
  const sabotaged = progSrc.replace(/\n  strength:\s*\{/, m => m + " earlyAccessUntil: '2030-01-01',");
  assert.strictEqual(launchEarlyAccessCount(sabotaged), 1, 'sabotage caught');
});

test('criterion 6: the safety functions give identical output with and without a licence, and none reads it', async (assert)=>{
  const SAFETY = ['volumeModifiersApply', 'cycleWeekOf', 'targetRpeForWeek', 'rpeTargetFor', 'smallestLoadStep', 'capClinicalRpeLoad'];
  const extra = [
    ...['VOLUME_MODIFIER_PROGRAMS', 'CUSTOM_PROGRAM_PREFIX', 'RPE_BY_CYCLE_WEEK', 'DELOAD_CYCLE_WEEKS'].map(n => extractConst(src, n)),
    extractFunction(src, 'isCustomProgramKey'),
    "var programs = {strength: {}, medical: {}, senior: {}}; function getEquipment(){ return {plates: [45, 25, 10, 5, 2.5], dbIncrement: 5}; }",
    "function isBarbellExercise(n){ return n === 'Back Squat'; } function isDumbbellExercise(n){ return n === 'DB Press'; }",
    "function toDisplayWeight(w){ return w; } function snapToLoadable(w){ return Math.floor(w / 5) * 5; }",
    ...SAFETY.map(f => extractFunction(src, f)),
    `function __safetyGrid(){ const out = [];
      for(const p of ['strength', 'hybrid', 'medical', 'senior', 'custom-x'])
        for(const wk of [1, 2, 3, 4, 5]) for(const dl of [false, true]) for(const cat of ['compound', 'oly', 'isolation'])
          out.push([volumeModifiersApply(p), rpeTargetFor(wk, dl, p, cat)]);
      for(const ex of ['Back Squat', 'DB Press', 'Cable Row']) for(const dl of [false, true])
        out.push([smallestLoadStep(ex), capClinicalRpeLoad(300, ex, {weight: 200}, dl), capClinicalRpeLoad(205, ex, {weight: 200}, dl)]);
      return JSON.stringify(out); }`,
  ];
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-7', plan: 'member', exp: '2027-12-31'});
  const free = sandbox({publicKey: a.pub, extra}), member = sandbox({publicKey: a.pub, store: {'plus-licence': code}, extra});
  await free.loadPlusLicence(); await member.loadPlusLicence();
  assert.strictEqual(member.isPlusMember(), true, 'anchor: one sandbox is a member');
  const grid = free.__safetyGrid();
  assert.ok(JSON.parse(grid).length > 150, 'anchor: grid size');
  assert.strictEqual(member.__safetyGrid(), grid);
  // The rest of BL-01 (applyGoalVolume, the accumulation pool), BL-02 and
  // BL-69 (analyzeProgressionSignal, computeSuggestedSet) and the
  // substitutions: their bodies don't name the licence at all.
  for(const f of [...SAFETY, 'applyGoalVolume', 'newLifterSkipsGoalVolume', 'analyzeProgressionSignal', 'computeSuggestedSet', 'applyExerciseSubs', 'getSubstitutes'].filter(f => src.includes(`function ${f}(`))){
    assert.ok(!/plusLicence|isPlusMember|verifyMemberLicence|earlyAccess|coachingNote|LICENCE_/.test(extractFunction(src, f)), f);
  }
});

test('criterion 7: removing the code deletes only the code; every ex: key and setting is identical', async (assert)=>{
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-8', plan: 'member', exp: '2027-12-31'});
  const store = {'plus-licence': code, 'ex:strength:d1:0': '[{"date":"2027-02-27","sets":[{"weight":225,"reps":5}]}]', 'ex:strength:d1:1': '[]', 'weight-unit': 'kg', 'active-program': 'strength', 'program-cycle-start': '2027-02-01'};
  const w = sandbox({publicKey: a.pub, store, body: extractElementById(src, 'plusSection')});
  await w.loadPlusLicence(); w.wirePlusSection(); await w.renderPlusSection();
  const before = {...w.__store}; delete before['plus-licence'];
  w.document.getElementById('plusCodeRemove').click();
  await new Promise(r => setTimeout(r, 50));
  assert.deepStrictEqual({...w.__store}, before);
  assert.strictEqual(w.isPlusMember(), false);
  assert.strictEqual(w.document.getElementById('plusStatus').textContent, 'No code entered');
  assert.strictEqual(w.document.getElementById('plusCodeRemove').hidden, true);
  assert.ok(w.__renders.picker >= 1 && w.__renders.workout >= 1, 'the picker and today\'s card re-render');
  // A rejected code stores nothing; an accepted one stores only the code.
  w.document.getElementById('plusCodeInput').value = code.slice(0, -3) + 'AAA';
  w.document.getElementById('plusCodeSave').click(); await new Promise(r => setTimeout(r, 50));
  assert.deepStrictEqual({...w.__store}, before);
  assert.match(w.document.getElementById('plusCodeMsg').textContent, /didn.t check out/);
  w.document.getElementById('plusCodeInput').value = code;
  w.document.getElementById('plusCodeSave').click(); await new Promise(r => setTimeout(r, 50));
  assert.deepStrictEqual({...w.__store}, {...before, 'plus-licence': code});
  assert.strictEqual(w.isPlusMember(), true);
  // The backup takes every window.storage key but API keys, so the code travels with it.
  assert.strictEqual(w.eval(extractFunction(src, 'isApiKeyStorageKey') + "; isApiKeyStorageKey('plus-licence')"), false);
});

test('criterion 8: the shipped key has no private part, a JWK with one is refused, and no tracked file holds a private key', async (assert)=>{
  assert.ok(!/\bd\s*:|"d"\s*:/.test(extractConst(src, 'LICENCE_PUBLIC_KEY_JWK')));
  const a = await keyPair();
  const code = await makeCode(a.priv, {id: 'r-9', plan: 'member', exp: '2027-12-31'});
  const w = sandbox({publicKey: a.pub});
  assert.strictEqual((await w.verifyMemberLicence(code, a.pub, '2027-03-01')).valid, true, 'anchor');
  assert.strictEqual((await w.verifyMemberLicence(code, a.priv, '2027-03-01')).valid, false, 'a private JWK is refused');
  const header = '-----BEGIN ' + '(?:EC |RSA |ENCRYPTED )?PRIVATE KEY-----';
  const files = execSync('git ls-files', {cwd: __dirname, encoding: 'utf8'}).split('\n').filter(f => f && fs.existsSync(path.join(__dirname, f)) && fs.statSync(path.join(__dirname, f)).size < 5e6);
  assert.ok(files.length > 100, 'anchor: tracked files ' + files.length);
  const pem = files.filter(f => new RegExp(header).test(fs.readFileSync(path.join(__dirname, f), 'latin1')));
  assert.deepStrictEqual(pem, []);
  const jwk = files.filter(f => /"kty"\s*:\s*"EC"[^}]*"d"\s*:|"d"\s*:\s*"[A-Za-z0-9_-]{40,}"[^}]*"kty"\s*:\s*"EC"/.test(fs.readFileSync(path.join(__dirname, f), 'latin1')));
  assert.deepStrictEqual(jwk, []);
  const ignore = fs.readFileSync(path.join(__dirname, '.gitignore'), 'utf8').split('\n');
  assert.ok(ignore.includes('*.pem') && ignore.includes('*-private.jwk'));
  // The signing tool refuses a key path inside the repo.
  assert.strictEqual(insideRepo(path.join(__dirname, 'tools', 'k.jwk')), true);
  assert.strictEqual(insideRepo(path.join(__dirname, '..', 'keys', 'k.jwk')), false);
  // And never signs an email into a code.
  await assert.rejects(() => makeCode(a.priv, {id: 'me@example.com', plan: 'member', exp: '2027-12-31'}));
});

run();
