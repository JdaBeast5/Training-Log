'use strict';
// v3.947 (BL-185, BL-191; owner "Go with no data change"): rows added to a day after
// people had trained it (keyByName) key by name, as the body-goal focus row does, and
// render after your own and the focus rows. Nothing stored moves or is written.
//  - A V-Taper user's focus Lateral Raise on 6-day Push A keeps its place, its sets and
//    its history (ex:bodybuilding:d1:f-lateral-raise), and the added Lateral Raise is
//    left out (the focus row already gives it).
//  - Without a body goal, the added Lateral Raise shows last, after a custom row, and that
//    custom row's saved edit (an override at its index) still applies.
//  - The localStorage after render is byte-identical to before (no storage writes).
//  - Review fixes: the exercise editor's "Program default" is each row's own; a custom row of
//    the same name stands in for the added row (no duplicate); History's parseExKey reads an
//    added row's name key (in today's layout or another day count's) and never names one
//    from a numeric key.
// Real app in Chromium: renderWorkout, getBodyGoalFocusExercises, slotIdOf, applyExOverrides.
// Sabotage: served with the old order (added rows inline), the custom row's edit is lost.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-added-rows-keep-history.js');
const ROOT = __dirname;
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
const ORDER_NOW = "let fullExercises = [...day.exercises.filter(ex=> !ex.keyByName), ...focusExercises, ...customExercises, ...addedRows]";
const ORDER_OLD = "let fullExercises = [...day.exercises, ...focusExercises, ...customExercises]";
function serve(transform){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      if(transform && p === '/index.html') buf = Buffer.from(transform(buf.toString('utf8')));
      res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// Push A on the 6-day plan, with a custom row whose sets were edited (an override at the
// index it had before v3.947), and, with V-Taper, a logged focus Lateral Raise.
async function pushA(bodyGoal, transform, customName = 'Cable Fly', probe = null){
  const { chromium } = require('playwright');
  const server = await serve(transform); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext({viewport: {width: 402, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce'});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(() => { try{ if(!sessionStorage.getItem('__fresh')){ localStorage.clear(); sessionStorage.setItem('__fresh', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForSelector('#newUserNameInput', {state: 'visible', timeout: 30000});
    await page.fill('#newUserNameInput', 'Sam');
    await page.click('#newUserCreateBtn');
    await page.waitForSelector('#quickStart:not([hidden])', {timeout: 30000});
    await page.click('#quickStartSkip');
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    if(probe){ const out = await page.evaluate(probe); return {...out, errors}; }
    const r = await page.evaluate(async ([bodyGoal, customName]) => {
      await saveDaysPerWeekPref(6); applyDaysPerWeekProgramData();
      activeProgram = 'bodybuilding'; dayDefs = programs.bodybuilding.days; activeDay = 'd1'; savedBodyGoal = bodyGoal;
      const day = programs.bodybuilding.days.d1;
      // The layout before v3.947: authored rows (no added row), then focus, then custom.
      const authored = day.exercises.filter(ex => !ex.keyByName).length;
      const oldFocus = bodyGoal ? BODY_GOAL_FOCUS.find(f => f.pattern.test(bodyGoal)).exercises.filter(ex => !day.exercises.some(d => d.name === ex.name && !d.keyByName)) : [];
      const customAt = authored + oldFocus.length;
      await saveCustomExercises('bodybuilding', 'd1', [{name: customName, sets: '3×12-15'}]);
      await window.storage.set(exOverrideKey('bodybuilding', 'd1'), JSON.stringify({[customAt]: {name: customName, sets: '5×5'}}));
      if(bodyGoal) await window.storage.set('ex:bodybuilding:d1:f-lateral-raise', JSON.stringify([{date: '2026-12-20', sets: [{weight: 25, reps: 15}, {weight: 25, reps: 15}, {weight: 25, reps: 14}]}]));
      const dump = () => JSON.stringify(Object.keys(localStorage).filter(k => !/diag:/.test(k)).sort().map(k => [k, localStorage.getItem(k)]));
      const before = dump();
      await renderWorkout();
      await new Promise(res => setTimeout(res, 300));
      const rows = [...document.querySelectorAll('#exerciseList .ex-name[data-name]')].map(n => {
        const block = n.closest('.exercise-block');
        return {name: n.dataset.name, sets: block ? block.querySelector('.ex-sets span').textContent : null, focus: /added for your body goal/.test(n.textContent)};
      });
      // The key each Lateral Raise reads (real slotIdOf and exKey, with the 6-day variant active),
      // and what getExLog finds there.
      const added = day.exercises.find(ex => ex.keyByName && ex.name === 'Lateral Raise');
      const keys = {added: exKey('bodybuilding', 'd1', slotIdOf(added, day.exercises.indexOf(added))),
        focus: exKey('bodybuilding', 'd1', slotIdOf({name: 'Lateral Raise', isBodyGoalFocus: true}, 99))};
      const addedLog = (await getExLog('d1', slotIdOf(added, day.exercises.indexOf(added)))).map(e => e.sets.map(s => s.weight));
      // Review fixes: the editor's "Program default" for the custom row and the added row
      // (the real openExerciseEditor, called as a row's Edit does), and what History's
      // parseExKey makes of name keys and of a numeric key at an added row's index.
      const programDefault = async (ex, srcIndex) => { await openExerciseEditor(ex, srcIndex); const b = document.querySelector('#exEditSetsHelp b:last-of-type'); const v = b ? b.textContent : null; document.getElementById('exEditOverlay').classList.remove('open'); return v; };
      const editor = {custom: await programDefault({name: customName, sets: '3×12-15', isCustom: true}, customAt),
        added: added ? await programDefault({...added}, rows.length - 1) : null,
        addedSwapped: added ? await programDefault({...added, name: 'Cable Lateral Raise', __originalName: 'Lateral Raise', sets: '4×12-20'}, rows.length - 1) : null};
      // Another program's fallback reads the added row where it logs: its name key, once.
      exerciseLocationIndex = null;
      const locs = ((await getExerciseLocationIndex())[canonicalExName('Lateral Raise')] || []).filter(l => l.program === 'bodybuilding' && l.dayId === 'd1').map(exKeyForLocation);
      const parsedName = k => { const x = parseExKey(k); return x ? x.exDef.name + ' @' + x.dayName : null; };
      const parse = {legCurl: parsedName('ex:bodybuilding:d7:f-seated-leg-curl'), inclineCurl4: parsedName('ex:bodybuilding:d4:f-incline-db-curl'),
        lateral: parsedName('ex:bodybuilding:d1:f-lateral-raise'), numericAtAdded: parseExKey('ex:bodybuilding:v6:d1:' + day.exercises.indexOf(added)), addedIdx: day.exercises.indexOf(added), glute: (p => p && {named: p.named, exDef: p.exDef})(parseExKey('ex:bodybuilding:d1:f-hip-thrust'))};
      return {rows, customAt, authored, oldFocusNames: oldFocus.map(e => e.name), keys, addedLog, editor, parse, locs, same: dump() === before};
    }, [bodyGoal, customName]);
    return {...r, errors};
  }finally{ await browser.close(); server.close(); }
}

test('V-Taper: the focus Lateral Raise keeps its place, sets and history; no second Lateral Raise; nothing stored changes', async (assert) => {
  const r = await pushA('Classic Muscular');
  const names = r.rows.map(x => x.name);
  assert.ok(r.oldFocusNames.includes('Lateral Raise'), 'premise: V-Taper added Lateral Raise to Push A before');
  assert.strictEqual(names.filter(n => n === 'Lateral Raise').length, 1, 'one Lateral Raise: ' + names);
  const lr = r.rows[r.authored + r.oldFocusNames.indexOf('Lateral Raise')];
  assert.strictEqual(lr.name, 'Lateral Raise', 'at the focus row\'s old place: ' + names);
  assert.strictEqual(lr.sets, '3×15', 'the focus row\'s own sets');
  assert.ok(lr.focus, 'still marked as the body-goal row');
  assert.deepStrictEqual(r.keys, {added: 'ex:bodybuilding:d1:f-lateral-raise', focus: 'ex:bodybuilding:d1:f-lateral-raise'}, 'the added row and the focus row read one key');
  assert.deepStrictEqual(r.addedLog, [[25, 25, 25]], 'so the logged focus history is the added row\'s too');
  assert.strictEqual(r.rows[r.customAt].name, 'Cable Fly');
  assert.strictEqual(r.rows[r.customAt].sets, '5×5', 'the custom row keeps its edit');
  assert.ok(r.same, 'no storage writes');
  assert.deepStrictEqual(r.errors, []);
});

test('no body goal: the added Lateral Raise shows last, after the custom row, which keeps its edit', async (assert) => {
  const r = await pushA('');
  const names = r.rows.map(x => x.name);
  assert.strictEqual(names[names.length - 1], 'Lateral Raise', 'last: ' + names);
  assert.strictEqual(r.rows[names.length - 1].sets, '3×12-20');
  assert.strictEqual(r.rows[r.customAt].name, 'Cable Fly');
  assert.strictEqual(r.rows[r.customAt].sets, '5×5', 'the saved edit still applies');
  assert.ok(r.same, 'no storage writes');
  assert.deepStrictEqual(r.errors, []);
});

test('review fixes: the editor\'s program defaults, a custom row of the same name, and History\'s key reading', async (assert) => {
  const r = await pushA('');
  assert.deepStrictEqual(r.editor, {custom: '3×12-15', added: '3×12-20', addedSwapped: '3×12-20'}, 'each row\'s own program default, a swapped added row too');
  assert.ok(r.locs.includes('ex:bodybuilding:d1:f-lateral-raise'), 'the location index lists the name key: ' + r.locs);
  assert.strictEqual(r.locs.filter(k => k === 'ex:bodybuilding:d1:f-lateral-raise').length, 1, 'once');
  assert.ok(!r.locs.includes('ex:bodybuilding:v6:d1:' + r.parse.addedIdx) && !r.locs.includes('ex:bodybuilding:v7:d1:' + r.parse.addedIdx), 'no dead numeric key at the added row: ' + r.locs);
  assert.deepStrictEqual(r.parse, {legCurl: 'Seated Leg Curl @Day 7', inclineCurl4: 'Incline DB Curl @Day 4', lateral: 'Lateral Raise @Day 1', numericAtAdded: null, addedIdx: r.parse.addedIdx, glute: {named: 'f-hip-thrust', exDef: null} /* v3.963 (BL-213): a focus key no added row names is a named slot, which readExCorpus names (test-named-slot-corpus.js) */},
    'name keys of added rows reach History (a 4-day one from the 6-day layout too); a numeric key never names an added row; other focus keys are as before');
  const dup = await pushA('', null, 'Lateral Raise');
  assert.deepStrictEqual(dup.rows.filter(x => x.name === 'Lateral Raise').map(x => x.sets), ['5×5'], 'your own Lateral Raise, edited, and no second one');
  assert.ok(dup.same, 'no storage writes');
  assert.deepStrictEqual([...r.errors, ...dup.errors], []);
});

// A pending v11 move (an old install) never moves a stamped plain-key entry into a numeric
// key at an added row's place, which nothing reads; it does what it did before BL-185.
const V11_NOW = "const slotIn = (days, dayId, idx)=>{ const ex = ((days || {})[dayId] && days[dayId].exercises || [])[idx]; return ex && ex.keyByName ? undefined : ex; };";
const V11_OLD = "const slotIn = (days, dayId, idx)=> ((days || {})[dayId] && days[dayId].exercises || [])[idx];";
const v11 = transform => pushA('', transform, 'Cable Fly', async () => {
  await saveDaysPerWeekPref(6); applyDaysPerWeekProgramData();
  const k = PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[6].days.d1.exercises.findIndex(e => e.keyByName && e.name === 'Lateral Raise');
  await window.storage.set('ex:bodybuilding:d1:' + k, JSON.stringify([{date: '2026-01-05', n: 'Lateral Raise', sets: [{weight: 20, reps: 12}]}]));
  await migrateVariantKeysV11();
  const has = async key => { try{ const r = await window.storage.get(key); return !!(r && r.value); }catch(e){ return false; } };
  const v3Holds = (PROGRAM_DAY_COUNT_VARIANTS.bodybuilding[3].days.d1.exercises[k] || {}).name === 'Lateral Raise';
  return {k, v3Holds, moved: await has('ex:bodybuilding:v6:d1:' + k) || await has('ex:bodybuilding:v7:d1:' + k), atV3: await has('ex:bodybuilding:v3:d1:' + k), kept: await has('ex:bodybuilding:d1:' + k)};
});

test('a pending v11 move sends an entry at an added row\'s place where it went before BL-185, never to a dead key', async (assert) => {
  const r = await v11();
  assert.ok(r.k >= 0, 'anchor: the added row');
  assert.strictEqual(r.moved, false, 'not into the 6- or 7-day numeric key, which nothing reads');
  // As before BL-185: the one layout with a Lateral Raise at that place (3-day Day 1) takes it.
  assert.ok(r.v3Holds, 'premise: 3-day Day 1 has Lateral Raise at that place');
  assert.deepStrictEqual({atV3: r.atV3, kept: r.kept}, {atV3: true, kept: false}, 'moved where it went before the added rows existed');
  assert.deepStrictEqual(r.errors, []);
});

test('v11 (sabotage): with the old slot lookup, it moves into a key nothing reads', async (assert) => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.strictEqual(src.split(V11_NOW).length - 1, 1, 'anchor: one slotIn');
  const r = await v11(s => s.replace(V11_NOW, V11_OLD));
  assert.strictEqual(r.moved, true, JSON.stringify(r));
});

test('sabotage: with the added rows inline (the old order), the custom row\'s edit is lost', async (assert) => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.strictEqual(src.split(ORDER_NOW).length - 1, 1, 'anchor: one order site');
  const r = await pushA('', s => s.replace(ORDER_NOW, ORDER_OLD));
  const fly = r.rows.find(x => x.name === 'Cable Fly');
  assert.strictEqual(fly.sets, '3×12-15', 'the edit is dropped as stale: ' + JSON.stringify(r.rows.map(x => x.name)));
});

run();
