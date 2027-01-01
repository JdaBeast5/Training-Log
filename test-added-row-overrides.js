'use strict';
// v3.967 (BL-214, owner "Yes, build it"): an edit, removal or reorder saved on a
// row added to a day later (keyByName, BL-185) keys by the row's name slot
// (f-<slug>), so it survives custom and focus rows changing ahead of it. One
// saved at the row's index before still applies while its name matches (read
// only, at its own index), and moves to the name key on the next edit in the
// exercise editor.
// Changes saved data: the editor writes name keys inside ex-override:<program>:<day>
// for added rows; nothing is deleted except the row's own old index entry when
// it moves.
//
// Real app in Chromium: renderWorkout, the row's Edit button, openExerciseEditor's
// Remove and Save, saveCustomExercises, applyExOverrides, exOverrideSlotIn.
// Sabotage: key the editor by index again (served with exOverrideSlotIn returning
// the index) and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-added-row-overrides.js');
const ROOT = __dirname;
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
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


async function inApp(fn, arg, transform){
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
    await page.evaluate(async () => {
      await saveDaysPerWeekPref(6); applyDaysPerWeekProgramData();
      activeProgram = 'bodybuilding'; dayDefs = programs.bodybuilding.days; activeDay = 'd1'; savedBodyGoal = '';
      window.__rows = async () => { await renderWorkout(); await new Promise(r => setTimeout(r, 200));
        return [...document.querySelectorAll('#exerciseList .exercise-block')].map(b => { const n = b.querySelector('.ex-name[data-name]'); const s = b.querySelector('.ex-sets span'); return n ? n.dataset.name + ' ' + (s ? s.textContent : '') : null; }).filter(Boolean); };
      window.__ov = async () => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.endsWith('ex-override:bodybuilding:d1')) || '') || '{}');
      window.__edit = async name => { const b = [...document.querySelectorAll('#exerciseList .exercise-block')].find(b => (b.querySelector('.ex-name[data-name]') || {}).dataset?.name === name);
        const btn = b && b.querySelector('.ex-edit-btn'); if(!btn) throw new Error('no edit button for ' + name); btn.click();
        await new Promise(r => setTimeout(r, 150)); };
    });
    const out = await page.evaluate(fn, arg);
    return {...out, errors};
  }finally{ await browser.close(); server.close(); }
}

const has = (rows, name) => rows.some(r => r.startsWith(name + ' '));

test('criterion 1: remove the added Lateral Raise with its Edit button, then add a custom exercise to the day: it stays removed', async (assert) => {
  const r = await inApp(async () => {
    const start = await window.__rows();
    await window.__edit('Lateral Raise');
    document.getElementById('exEditRemove').click(); await new Promise(r => setTimeout(r, 150));
    const removed = await window.__rows();
    const ov = await window.__ov();
    await saveCustomExercises('bodybuilding', 'd1', [{name: 'Cable Crunch', sets: '3×12-15'}]);
    const after = await window.__rows();
    await saveCustomExercises('bodybuilding', 'd1', []);
    const after2 = await window.__rows();
    return {start, removed, ov, after, after2};
  });
  assert.ok(has(r.start, 'Lateral Raise'), 'premise: the added row shows: ' + r.start.join(' | '));
  assert.ok(!has(r.removed, 'Lateral Raise'));
  assert.deepStrictEqual(Object.keys(r.ov), ['f-lateral-raise'], 'saved by its name slot');
  assert.ok(has(r.after, 'Cable Crunch'), 'the custom row shows');
  assert.ok(!has(r.after, 'Lateral Raise'), 'still removed after a custom row was added: ' + r.after.join(' | '));
  assert.ok(!has(r.after2, 'Lateral Raise'), 'and after it was removed again');
  assert.deepStrictEqual(r.errors, []);
});

test('criterion 1: a changed set count on the added row stays when a custom row is added', async (assert) => {
  const r = await inApp(async () => {
    await window.__rows();
    await window.__edit('Lateral Raise');
    document.getElementById('exEditSets').value = '5×10';
    document.getElementById('exEditSave').click(); await new Promise(r => setTimeout(r, 150));
    await saveCustomExercises('bodybuilding', 'd1', [{name: 'Cable Crunch', sets: '3×12-15'}]);
    return {after: await window.__rows(), ov: await window.__ov()};
  });
  assert.ok(r.after.includes('Lateral Raise 5×10'), r.after.join(' | '));
  assert.deepStrictEqual(r.ov, {'f-lateral-raise': {name: 'Lateral Raise', sets: '5×10'}});
  assert.deepStrictEqual(r.errors, []);
});

test('criterion 3: an override saved at the added row\'s index before v3.967 (as 3.966 and earlier save it) still applies there, with nothing written; the next edit moves it to the name key, which then survives a custom row', async (assert) => {
  const r = await inApp(async () => {
    const rows0 = await window.__rows();
    const at = rows0.findIndex(x => x.startsWith('Lateral Raise '));
    await window.storage.set(exOverrideKey('bodybuilding', 'd1'), JSON.stringify({[at]: {name: 'Lateral Raise', sets: '4×8'}}));
    const dump = () => JSON.stringify(Object.keys(localStorage).filter(k => k.includes('ex-override')).map(k => [k, localStorage.getItem(k)]));
    const before = dump();
    const legacy = await window.__rows();
    const unchanged = dump() === before;
    await window.__edit('Lateral Raise');
    const shown = document.getElementById('exEditSets').value;
    document.getElementById('exEditSets').value = '4×9';
    document.getElementById('exEditSave').click(); await new Promise(r => setTimeout(r, 150));
    const ov = await window.__ov();
    await saveCustomExercises('bodybuilding', 'd1', [{name: 'Cable Crunch', sets: '3×12-15'}]);
    return {at, legacy, unchanged, shown, ov, final: await window.__rows()};
  });
  assert.ok(r.at > 0, 'anchor: the added row\'s render index');
  assert.ok(r.legacy.includes('Lateral Raise 4×8'), r.legacy.join(' | '));
  assert.ok(r.unchanged, 'rendering writes nothing');
  assert.strictEqual(r.shown, '4×8', 'the editor shows the old override');
  assert.deepStrictEqual(r.ov, {'f-lateral-raise': {name: 'Lateral Raise', sets: '4×9'}}, 'moved to the name key; the old index entry is gone');
  assert.ok(r.final.includes('Lateral Raise 4×9'), 'and it survives a custom row: ' + r.final.join(' | '));
  assert.deepStrictEqual(r.errors, []);
});

test('review fix: a same-named override at another index (a removed focus or custom row\'s) is not adopted', async (assert) => {
  const r = await inApp(async () => {
    const rows0 = await window.__rows();
    const at = rows0.findIndex(x => x.startsWith('Lateral Raise '));
    await window.storage.set(exOverrideKey('bodybuilding', 'd1'), JSON.stringify({[at - 1]: {name: 'Lateral Raise', removed: true}}));
    return {at, rows: await window.__rows()};
  });
  assert.ok(r.rows.some(x => x.startsWith('Lateral Raise ')), 'still shown: ' + r.rows.join(' | '));
  assert.deepStrictEqual(r.errors, []);
});

test('criterion 2: overrides on the program\'s own rows are unchanged (index-keyed)', async (assert) => {
  const r = await inApp(async () => {
    const rows0 = await window.__rows();
    const first = rows0[0].split(' ').slice(0, -1).join(' ');
    await window.__edit(first);
    document.getElementById('exEditSets').value = '5×5';
    document.getElementById('exEditSave').click(); await new Promise(r => setTimeout(r, 150));
    return {first, ov: await window.__ov(), rows: await window.__rows()};
  });
  assert.deepStrictEqual(r.ov, {'0': {name: r.first, sets: '5×5'}});
  assert.strictEqual(r.rows[0], r.first + ' 5×5');
  assert.deepStrictEqual(r.errors, []);
});

test('sabotage: with the editor keyed by index again, the removal is lost when a custom row is added', async (assert) => {
  const r = await inApp(async () => {
    await window.__rows();
    await window.__edit('Lateral Raise');
    document.getElementById('exEditRemove').click(); await new Promise(r => setTimeout(r, 150));
    await saveCustomExercises('bodybuilding', 'd1', [{name: 'Cable Crunch', sets: '3×12-15'}]);
    return {after: await window.__rows()};
  }, null, html => { const a = "  if(!(ex && ex.keyByName)) return idx;\n  const k = String(slotIdOf(ex, i));"; if(!html.includes(a)) throw new Error('sabotage anchor'); return html.replace(a, "  return idx;\n  const k = String(slotIdOf(ex, i));"); });
  assert.ok(r.after.some(x => x.startsWith('Lateral Raise ')), 'the old bug comes back: ' + r.after.join(' | '));
});

run();
