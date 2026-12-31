// v4.002 (BL-254): seven clinical programs wait for a second reviewer ("coming soon"); anyone
// already on one keeps it, and (owner, 2026-12-31, "Yes") the next stage of the same journey
// opens with it. Real invocation: the real MEDICAL_STYLES, CLINICAL_HELD_STYLES,
// CLINICAL_NEXT_STAGE, medicalStyleOpen, defaultMedicalStyle, loadMedicalStyle,
// saveMedicalStyle, renderMedicalSelector and STYLE_RECOMMENDATIONS from index.html, in jsdom,
// with a stub window.storage that counts writes.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-clinical-held-styles.js');
const HELD = ['obesity', 'hypertension', 'diabetes', 'bariatricEarly', 'bariatricRebuilding', 'prenatal', 'postpartum'];

// The block from the "already on one" comment to the end of saveMedicalStyle: the two lets,
// medicalStyleOpen, defaultMedicalStyle, activeMedicalStyle's declaration and load/save.
function stateBlock(src){
  const a = src.indexOf('// v4.002 (BL-254): "already on one" is read from saved state');
  const b = src.indexOf('\n}', src.indexOf('async function saveMedicalStyle(){')) + 2;
  if(a < 0 || b < a) throw new Error('anchor: the medical style state block');
  return src.slice(a, b);
}

async function page(stored, {src = SRC, held = null} = {}){
  const code = held ? src.replace(/const CLINICAL_HELD_STYLES = \[[^\]]*\];/, `const CLINICAL_HELD_STYLES = ${JSON.stringify(held)};`) : src;
  const { window } = runJsdom(
    '<select id="medicalSelector"></select><div id="medicalDesc"></div><div id="medicalHeldNote" hidden></div><div id="medicalOverview"></div>',
    `var __store = ${JSON.stringify(stored)}, __writes = [];
     window.storage = {
       get: async k => { if(!(k in __store)) throw new Error('not found'); return {key: k, value: __store[k]}; },
       list: async prefix => ({keys: Object.keys(__store).filter(k => k.startsWith(prefix))}),
       set: async (k, v) => { __writes.push(k); __store[k] = v; return {key: k, value: v}; },
     };
     var __lsWrites = 0; const __ls = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ __lsWrites++; return __ls.call(this, k, v); };
     var programs = {medical: {days: null}}, activeProgram = ${JSON.stringify(stored['active-program'] || 'strength')};
     var dayDefs, activeDay; function renderProgramSource(){} async function loadDayOrder(){} async function loadWeekProgress(){}
     function renderTabs(){} function renderWorkout(){} function renderTips(){} function renderMedicalNutrientBars(){} function computeTodaysFoodTotals(){} function toggleConditionTrackerCards(){}
     var __celebrations = []; function triggerCelebration(...a){ __celebrations.push(a[1]); }
     var __confirms = [], __answer = true; window.confirm = msg => { __confirms.push(msg); return __answer; }; // v4.008 (BL-256)`,
    [extractConst(code, 'MEDICAL_STYLES'), extractConst(code, 'CLINICAL_HELD_STYLES'), extractConst(code, 'CLINICAL_NEXT_STAGE'),
      stateBlock(code), extractFunction(code, 'renderMedicalSelector'), extractConst(code, 'STYLE_RECOMMENDATIONS'), extractConst(code, 'STYLE_STATE_SETTERS') /* v4.008 (BL-256) */,
      'window.__stJ = () => JSON.stringify({active: activeMedicalStyle, days: programs.medical.days === MEDICAL_STYLES[activeMedicalStyle].days, writes: __writes.slice(), ls: __lsWrites, store: __store});',
      'window.__recJ = conditions => JSON.stringify(STYLE_RECOMMENDATIONS.medical({conditions}));',
      'window.__applyRec = key => STYLE_STATE_SETTERS.medical(key);']);
  // Node-realm values (jsdom's arrays and objects fail deepStrictEqual across realms).
  window.__st = () => JSON.parse(window.__stJ());
  window.__rec = c => JSON.parse(window.__recJ(c));
  await window.eval('loadMedicalStyle()');
  window.eval('renderMedicalSelector()');
  const opts = [...window.document.querySelectorAll('#medicalSelector option')];
  const note = window.document.getElementById('medicalHeldNote');
  return {
    window, st: window.__st(),
    options: opts.map(o => ({value: o.value, text: o.textContent, disabled: o.disabled, selected: o.selected, group: o.parentElement.label})),
    disabled: opts.filter(o => o.disabled).map(o => o.value),
    noteShown: !note.hidden && /coming soon, after a second clinician's review/.test(note.textContent),
    html: window.document.getElementById('medicalSelector').innerHTML,
    pick: async key => { const el = window.document.getElementById('medicalSelector'); el.value = key; await el.onchange(); return window.__st(); },
  };
}
const others = (except) => HELD.filter(k => !except.includes(k)).sort();

test('anchor: CLINICAL_HELD_STYLES is declared once and holds the seven keys', assert => {
  assert.strictEqual((SRC.match(/^const CLINICAL_HELD_STYLES\s*=/gm) || []).length, 1);
  const { window } = runJsdom('', '', [extractConst(SRC, 'CLINICAL_HELD_STYLES'), 'window.__h = CLINICAL_HELD_STYLES.slice();']);
  assert.strictEqual(window.__h.length, 7);
  assert.deepStrictEqual([...window.__h].sort(), [...HELD].sort()); // spread: a Node-realm array
});

test('1: a fresh profile starts on osteoporosis; 13 options, the 7 held ones disabled and "(coming soon)", the line once', async assert => {
  const p = await page({'active-program': 'strength'});
  assert.strictEqual(p.st.active, 'osteoporosis');
  assert.ok(p.st.days, 'programs.medical.days follows it');
  assert.strictEqual(p.options.length, 13);
  assert.deepStrictEqual([...p.disabled].sort(), [...HELD].sort());
  for(const o of p.options.filter(o => o.disabled)) assert.match(o.text, /\(coming soon\)$/, o.value);
  for(const o of p.options.filter(o => !o.disabled)) assert.doesNotMatch(o.text, /coming soon/, o.value);
  assert.strictEqual(p.noteShown, true);
  assert.strictEqual((p.window.document.body.textContent.match(/after a second clinician's review/g) || []).length, 1, 'the line once');
  assert.strictEqual(p.options.find(o => o.selected).value, 'osteoporosis');
});

test('2: saved prenatal on Medically Modified keeps prenatal: enabled, selected, its days; the line is absent', async assert => {
  const p = await page({'active-program': 'medical', 'medical-style': 'prenatal'});
  assert.strictEqual(p.st.active, 'prenatal');
  assert.ok(p.st.days, 'programs.medical.days is MEDICAL_STYLES.prenatal.days');
  const o = p.options.find(o => o.value === 'prenatal');
  assert.strictEqual(o.disabled, false); assert.strictEqual(o.selected, true);
  assert.strictEqual(p.noteShown, false);
  // Owner's next stage: Postpartum opens too, so the disabled ones are the other five.
  assert.deepStrictEqual([...p.disabled].sort(), others(['prenatal', 'postpartum']));
});

test('next stage (owner, 2026-12-31): saved Prenatal opens Postpartum; saved Early Recovery opens Rebuilding Phase; neither opens anything else', async assert => {
  const a = await page({'active-program': 'medical', 'medical-style': 'prenatal'});
  assert.strictEqual(a.options.find(o => o.value === 'postpartum').disabled, false, 'Postpartum selectable');
  assert.deepStrictEqual([...a.disabled].sort(), others(['prenatal', 'postpartum']));
  const b = await page({'active-program': 'medical', 'medical-style': 'bariatricEarly'});
  assert.strictEqual(b.options.find(o => o.value === 'bariatricRebuilding').disabled, false, 'Rebuilding Phase selectable');
  assert.deepStrictEqual([...b.disabled].sort(), others(['bariatricEarly', 'bariatricRebuilding']));
  // The other way round opens nothing: saved Postpartum doesn't open Prenatal.
  const c = await page({'active-program': 'medical', 'medical-style': 'postpartum'});
  assert.deepStrictEqual([...c.disabled].sort(), others(['postpartum']));
  assert.deepStrictEqual(a.st.writes, [], 'nothing is saved until the person picks');
  // Picking the next stage goes through, once, with the existing celebration.
  const after = await a.pick('postpartum');
  assert.strictEqual(after.active, 'postpartum');
  assert.deepStrictEqual(after.writes, ['medical-style']);
  assert.deepStrictEqual([...a.window.__celebrations], ['Congratulations!']);
});

test('3: nothing saved, Medically Modified active: they keep obesity (enabled, selected)', async assert => {
  const p = await page({'active-program': 'medical'});
  assert.strictEqual(p.st.active, 'obesity');
  const o = p.options.find(o => o.value === 'obesity');
  assert.strictEqual(o.disabled, false); assert.strictEqual(o.selected, true);
  assert.deepStrictEqual([...p.disabled].sort(), others(['obesity']));
  assert.strictEqual(p.noteShown, false);
});

test('review: someone who trained the old obesity default, then moved to another program, keeps obesity (their sets or added rows under it say so)', async assert => {
  for(const key of ['ex:medical:obesity:d1:0', 'custom-ex:medical:obesity:d2']){
    const p = await page({'active-program': 'strength', [key]: '[]'});
    assert.strictEqual(p.st.active, 'obesity', key);
    assert.strictEqual(p.options.find(o => o.value === 'obesity').disabled, false, key + ': open');
    assert.deepStrictEqual([...p.disabled].sort(), others(['obesity']));
    assert.deepStrictEqual(p.st.writes, [], 'read only');
  }
  // Another style's history doesn't open obesity.
  const other = await page({'active-program': 'strength', 'ex:medical:osteoporosis:d1:0': '[]'});
  assert.strictEqual(other.st.active, 'osteoporosis');
  assert.strictEqual(other.options.find(o => o.value === 'obesity').disabled, true);
});

test('4: saved bariatricEarly on another program: its option stays enabled (they keep it if they come back)', async assert => {
  const p = await page({'active-program': 'strength', 'medical-style': 'bariatricEarly'});
  assert.strictEqual(p.options.find(o => o.value === 'bariatricEarly').disabled, false);
  assert.deepStrictEqual([...p.disabled].sort(), others(['bariatricEarly', 'bariatricRebuilding']), 'plus its next stage');
});

test('5: the recommendation skips a held style that isn\'t open, keeps an open one, and keeps a saved one', async assert => {
  const fresh = await page({'active-program': 'strength'});
  const r = fresh.window.__rec(['prenatal']);
  // Review: when every matching condition is held, no style is suggested (never a held one, and
  // not an unrelated guess such as Osteoporosis for someone pregnant).
  assert.strictEqual(r, null, 'no style suggested: ' + JSON.stringify(r));
  assert.deepStrictEqual(fresh.window.__rec(['prenatal', 'osteoporosis']), {key: 'osteoporosis', guess: false}, 'an open matching condition is still suggested');
  assert.deepStrictEqual(fresh.window.__rec(['osteoporosis']), {key: 'osteoporosis', guess: false}, 'unchanged');
  assert.deepStrictEqual(fresh.window.__rec([]), {key: 'osteoporosis', guess: true}, 'no condition: the default, not obesity');
  const saved = await page({'active-program': 'strength', 'medical-style': 'prenatal'});
  assert.deepStrictEqual(saved.window.__rec(['prenatal']), {key: 'prenatal', guess: false});
});

test('6: with CLINICAL_HELD_STYLES emptied, the selector and the obesity default are as before, and the line is absent', async assert => {
  const p = await page({'active-program': 'strength'}, {held: []});
  assert.strictEqual(p.st.active, 'obesity');
  assert.strictEqual(p.noteShown, false);
  // Before: v3.997's renderMedicalSelector and default on the same profile.
  // The old markup: v3.997's template, run on the same MEDICAL_STYLES.
  const { window } = runJsdom('<select id="medicalSelector"></select>', '', [extractConst(SRC, 'MEDICAL_STYLES'), `
    let activeMedicalStyle = 'obesity'; const groups = [];
    Object.keys(MEDICAL_STYLES).forEach(key=>{ const g = MEDICAL_STYLES[key].group; let e = groups.find(x=> x.label === g); if(!e){ e = {label:g, keys:[]}; groups.push(e); } e.keys.push(key); });
    document.getElementById('medicalSelector').innerHTML = groups.map(g=> \`<optgroup label="\${g.label}">\${g.keys.map(key=> \`<option value="\${key}" \${key===activeMedicalStyle?'selected':''}>\${MEDICAL_STYLES[key].label}</option>\`).join('')}</optgroup>\`).join('');`]);
  assert.strictEqual(p.html, window.document.getElementById('medicalSelector').innerHTML, 'identical markup');
  assert.deepStrictEqual(p.window.__rec([]), {key: 'obesity', guess: true});
  assert.deepStrictEqual(p.window.__rec(['prenatal']), {key: 'prenatal', guess: false});
});

test('7: load and render write nothing; a pick of an open style writes medical-style once', async assert => {
  const p = await page({'active-program': 'strength'});
  assert.deepStrictEqual(p.st.writes, []);
  assert.strictEqual(p.st.ls, 0);
  const after = await p.pick('rehabShoulder');
  assert.deepStrictEqual(after.writes, ['medical-style']);
  assert.strictEqual(after.store['medical-style'], 'rehabShoulder');
  // Leaving a held style closes it: a fresh pick of an open style leaves the held ones disabled.
  assert.deepStrictEqual([...[...p.window.document.querySelectorAll('#medicalSelector option')].filter(o => o.disabled).map(o => o.value)].sort(), [...HELD].sort());
});

test('8 (load old data): a v3.997 profile on Medically Modified, diabetes, loads as diabetes with its days and no key changed', async assert => {
  const stored = {'active-program': 'medical', 'medical-style': 'diabetes', 'meta:schemaVersion': '21', 'user-profile': '{"name":"me","conditions":["diabetes"]}'};
  const p = await page(stored);
  assert.strictEqual(p.st.active, 'diabetes');
  assert.ok(p.st.days, 'the same programs.medical.days');
  assert.deepStrictEqual(p.st.store, stored, 'no key added, removed or changed');
  assert.deepStrictEqual(p.st.writes, []);
  assert.strictEqual(p.options.find(o => o.value === 'diabetes').disabled, false);
});

test('sabotage: each guard is what makes its criterion pass', async assert => {
  const open = "  return !!on && (key === on || CLINICAL_NEXT_STAGE[on] === key);";
  const caseB = "medicalOnOldDefault = !!(ap && ap.value === 'medical');";
  const dflt = "  return Object.keys(MEDICAL_STYLES).find(key=> !CLINICAL_HELD_STYLES.includes(key)) || 'obesity';";
  const rec = "conditions.includes(key) && open(key)";
  const next = " || CLINICAL_NEXT_STAGE[on] === key";
  const hist = "if(res && res.keys && res.keys.length){ medicalOnOldDefault = true; break; }";
  for(const site of [open, caseB, dflt, rec, next, hist]) if(SRC.split(site).length !== 2) throw new Error('anchor once: ' + site);
  // No history check: the old-default user who moved away loses obesity.
  const h = await page({'active-program': 'strength', 'ex:medical:obesity:d1:0': '[]'}, {src: SRC.replace(hist, 'if(false){ break; }')});
  assert.strictEqual(h.options.find(o => o.value === 'obesity').disabled, true, 'broken: history');
  // No "saved value is open": criteria 2 and 4 fail.
  const a = await page({'active-program': 'medical', 'medical-style': 'prenatal'}, {src: SRC.replace(open, '  return false;')});
  assert.strictEqual(a.options.find(o => o.value === 'prenatal').disabled, true, 'broken: 2');
  const a4 = await page({'active-program': 'strength', 'medical-style': 'bariatricEarly'}, {src: SRC.replace(open, '  return false;')});
  assert.strictEqual(a4.options.find(o => o.value === 'bariatricEarly').disabled, true, 'broken: 4');
  // No case (b): criterion 3 fails.
  const b = await page({'active-program': 'medical'}, {src: SRC.replace(caseB, 'medicalOnOldDefault = false;')});
  assert.notStrictEqual(b.st.active, 'obesity', 'broken: 3');
  // Default left at obesity: criterion 1 fails.
  const c = await page({'active-program': 'strength'}, {src: SRC.replace(dflt, "  return 'obesity';")});
  assert.strictEqual(c.st.active, 'obesity', 'broken: 1');
  // No recommendation filter: criterion 5 fails.
  const d = await page({'active-program': 'strength'}, {src: SRC.replace(rec, 'conditions.includes(key)')});
  assert.strictEqual(d.window.__rec(['prenatal']).key, 'prenatal', 'broken: 5');
  // No next stage: Postpartum stays held for a saved Prenatal.
  const e = await page({'active-program': 'medical', 'medical-style': 'prenatal'}, {src: SRC.replace(next, '')});
  assert.strictEqual(e.options.find(o => o.value === 'postpartum').disabled, true, 'broken: next stage');
});

// Review: a new user who picks Medically Modified (no style saved) must not come back next launch
// on the old obesity default (case b). Real app, real browser, a real relaunch.
async function switchAndRelaunch(html, {seedExtra = {}, to = 'medical'} = {}){
  const http = require('http'), fs = require('fs'), path = require('path');
  const ROOT = __dirname, FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
  const APP_VERSION = /const APP_VERSION = '([^']+)'/.exec(SRC)[1];
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    if(p === '/index.html' && html){ res.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}); res.end(html); return; }
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': /\.html$/.test(file) ? 'text/html; charset=utf-8' : /\.js$/.test(file) ? 'text/javascript' : 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) if(!/medical-style$/.test(k)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    for(const [k, v] of Object.entries(seedExtra)) seed['trainingLog_usr1:' + k] = v;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} window.confirm = () => true; }, seed);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    const boot = async () => { await page.goto(origin + '/index.html', {waitUntil: 'load'}); await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000}); };
    await boot();
    const start = await page.evaluate(() => activeMedicalStyle);
    await page.evaluate(async to => { const el = document.getElementById('programSelector'); el.value = to; await el.onchange(); }, to);
    const switched = await page.evaluate(() => ({program: activeProgram, saved: localStorage.getItem('trainingLog_usr1:medical-style')}));
    await boot();
    const after = await page.evaluate(() => { renderMedicalSelector(); return {style: activeMedicalStyle, program: activeProgram,
      held: [...document.querySelectorAll('#medicalSelector option')].filter(o => o.disabled).length,
      obesityOpen: !document.querySelector('#medicalSelector option[value="obesity"]').disabled}; });
    return {start, switched, after, errors};
  }finally{ await browser.close(); server.close(); }
}
const SWITCH_SAVE = "    if(typeof savedMedicalStyle !== 'undefined' && !savedMedicalStyle && (activeProgram === 'medical' || medicalOnOldDefault) && CLINICAL_HELD_STYLES.length) await saveMedicalStyle();\n";

test('review (real browser): a new user picks Medically Modified, relaunches, and is still on the open default, not a held style', async assert => {
  const r = await switchAndRelaunch(null);
  assert.strictEqual(r.start, 'osteoporosis', 'anchor: a fresh profile starts on the open default');
  assert.deepStrictEqual(r.switched, {program: 'medical', saved: 'osteoporosis'}, 'the style they are shown is kept');
  assert.deepStrictEqual(r.after, {style: 'osteoporosis', program: 'medical', held: 7, obesityOpen: false}, 'after the relaunch: still osteoporosis, all seven held');
  assert.deepStrictEqual(r.errors, []);
});

test('review (real browser): someone on the old obesity default who switches to another program keeps obesity at the next launch', async assert => {
  const r = await switchAndRelaunch(null, {seedExtra: {'active-program': 'medical'}, to: 'strength'});
  assert.strictEqual(r.start, 'obesity', 'anchor: case (b) at the first launch');
  assert.deepStrictEqual(r.switched, {program: 'strength', saved: 'obesity'}, 'leaving keeps the style they were on');
  assert.strictEqual(r.after.program, 'strength');
  assert.strictEqual(r.after.style, 'obesity');
  assert.strictEqual(r.after.obesityOpen, true, 'obesity is still theirs to come back to');
  assert.deepStrictEqual(r.errors, []);
});

test('review sabotage (real browser): without the save on the program switch, the relaunch lands on obesity, a held style', async assert => {
  if(SRC.split(SWITCH_SAVE).length !== 2) throw new Error('anchor: the save on the program switch, once');
  const r = await switchAndRelaunch(SRC.replace(SWITCH_SAVE, ''));
  assert.strictEqual(r.switched.saved, null);
  assert.strictEqual(r.after.style, 'obesity', 'broken: moved onto a held style');
  const away = await switchAndRelaunch(SRC.replace(SWITCH_SAVE, ''), {seedExtra: {'active-program': 'medical'}, to: 'strength'});
  assert.strictEqual(away.after.obesityOpen, false, 'broken: the old-default user loses obesity');
});

// v4.008 (BL-256, owner "A"): leaving a held style asks first, wherever the person goes.
const confirms = p => JSON.parse(p.window.eval('JSON.stringify(__confirms)'));
const selected = p => p.window.document.getElementById('medicalSelector').value;
test('BL-256: leaving a held style asks first; Confirm switches as today', async assert => {
  const p = await page({'active-program': 'medical', 'medical-style': 'diabetes'});
  const after = await p.pick('osteoporosis');
  assert.deepStrictEqual(confirms(p), ["Switch from Type 2 Diabetes-Modified? Type 2 Diabetes-Modified is on hold for new users, so you can't switch back to it until it's released."]);
  assert.strictEqual(after.active, 'osteoporosis');
  assert.deepStrictEqual(after.writes, ['medical-style']);
});

test('BL-256: Cancel puts the picker back on the held style and saves nothing', async assert => {
  const p = await page({'active-program': 'medical', 'medical-style': 'diabetes'});
  p.window.eval('__answer = false');
  const after = await p.pick('osteoporosis');
  assert.strictEqual(confirms(p).length, 1);
  assert.strictEqual(after.active, 'diabetes');
  assert.strictEqual(selected(p), 'diabetes', 'the picker is back on it');
  assert.deepStrictEqual(after.writes, [], 'nothing saved');
  assert.strictEqual(p.options.find(o => o.value === 'diabetes').disabled, false, 'still open');
});

test('BL-256: leaving a style that isn\'t held doesn\'t ask', async assert => {
  const p = await page({'active-program': 'medical', 'medical-style': 'osteoporosis'});
  const after = await p.pick('rehabShoulder');
  assert.deepStrictEqual(confirms(p), []);
  assert.strictEqual(after.active, 'rehabShoulder');
});

test('BL-256: the next-stage move asks too (Prenatal closes after it); the old obesity default asks', async assert => {
  const p = await page({'active-program': 'medical', 'medical-style': 'prenatal'});
  const after = await p.pick('postpartum');
  assert.match(confirms(p)[0] || '', /^Switch from Prenatal\? Prenatal is on hold for new users/);
  assert.strictEqual(after.active, 'postpartum');
  const ob = await page({'active-program': 'medical'});
  ob.window.eval('__answer = false');
  const back = await ob.pick('osteoporosis');
  assert.match(confirms(ob)[0] || '', /^Switch from Obesity-Modified\?/);
  assert.strictEqual(back.active, 'obesity');
  assert.deepStrictEqual(back.writes, []);
});

test('BL-256 review: accepting a recommendation that leaves a held style asks too; Cancel keeps it, Confirm applies it', async assert => {
  const p = await page({'active-program': 'strength', 'medical-style': 'hypertension'});
  p.window.eval('__answer = false');
  await p.window.__applyRec('osteoporosis');
  assert.match(confirms(p)[0] || '', /^Switch from Hypertension \/ Cardiac-Modified\?/);
  assert.strictEqual(p.window.__st().active, 'hypertension');
  assert.deepStrictEqual(p.window.__st().writes, []);
  p.window.eval('__answer = true');
  await p.window.__applyRec('osteoporosis');
  assert.strictEqual(p.window.__st().active, 'osteoporosis');
  assert.deepStrictEqual(p.window.__st().writes, ['medical-style']);
  const fresh = await page({'active-program': 'strength'});
  await fresh.window.__applyRec('rehabShoulder');
  assert.deepStrictEqual(confirms(fresh), [], 'not held: no question');
});

test('BL-256 sabotage: without the question, Cancel can\'t keep the held style', async assert => {
  const site = "    if(el.value !== prev && CLINICAL_HELD_STYLES.includes(prev) && !confirmLeaveHeldStyle(prev)){ el.value = prev; return; }\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the question, once');
  const p = await page({'active-program': 'medical', 'medical-style': 'diabetes'}, {src: SRC.replace(site, '')});
  p.window.eval('__answer = false');
  const after = await p.pick('osteoporosis');
  assert.strictEqual(after.active, 'osteoporosis', 'broken: switched without asking');
  assert.strictEqual(confirms(p).length, 0);
});

run();
