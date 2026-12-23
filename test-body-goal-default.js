'use strict';
// v3.867 (QA-4, QA review 2026-12-22): gym programs read the profile form's
// in-memory body goal ("Lean & Toned", the first option), so after Skip or a
// Muscle Gain quick start, Today added "Toning Focus" rows nobody chose, and the
// quick start stored that default. Real app in Chromium from an empty device.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-body-goal-default.js');
const ROOT = __dirname;
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// A fresh device: create "Sam", then either Skip the quick start or answer it.
async function fresh(answers, after){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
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
    if(!answers){ await page.click('#quickStartSkip'); }
    else for(const v of answers){
      await page.waitForSelector(`#quickStartOptions .quick-start-option[data-value="${v}"]`, {timeout: 10000});
      await Promise.all([v === answers[answers.length - 1] ? page.waitForEvent('load', {timeout: 20000}).catch(() => {}) : Promise.resolve(), page.click(`#quickStartOptions .quick-start-option[data-value="${v}"]`)]);
    }
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.waitForTimeout(400);
    if(after) await after(page);
    const r = await page.evaluate(() => {
      const raw = (() => { for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(/:user-profile$/.test(k)) return localStorage.getItem(k); } return null; })();
      return {program: activeProgram, focusRows: document.body.innerText.match(/Toning Focus|added for your body goal/g) || [],
        storedGoal: raw ? (JSON.parse(raw).bodyGoal || '') : null, goal: raw ? JSON.parse(raw).goal : null, shownGoal: window.__shownGoal};
    });
    return {...r, errors};
  }finally{ await browser.close(); server.close(); }
}

test('Skip on a fresh device: a gym program shows no "Toning Focus" rows', async (assert)=>{
  const r = await fresh(null);
  assert.strictEqual(r.program, 'strength', 'anchor: Skip leaves Strength & Size');
  assert.deepStrictEqual(r.focusRows, []);
  assert.deepStrictEqual(r.errors, []);
});

test('quick start Muscle Gain / 3 days / gym / 1-3 years: no focus rows, and the stored body goal is empty', async (assert)=>{
  const r = await fresh(['gain', '3', 'gym', '1to3']);
  assert.strictEqual(r.goal, 'gain', 'anchor: the quick start saved the goal');
  assert.strictEqual(r.storedGoal, '', 'no body goal stored (was "Lean & Toned")');
  assert.deepStrictEqual(r.focusRows, [], 'on ' + r.program);
  assert.deepStrictEqual(r.errors, []);
});

test('a body goal picked and saved in Settings still adds its rows on a gym program', async (assert)=>{
  const r = await fresh(null, async page => {
    // v3.869 review: a real tap on the menu, keeping the goal it shows ("Lean & Toned"), then Save.
    await page.evaluate(() => { window.__shownGoal = document.getElementById('pfBodyGoal').value;
      document.getElementById('pfBodyGoal').dispatchEvent(new FocusEvent('focus')); // the tap (Settings isn't on screen, so focus() wouldn't fire it)
      document.getElementById('pfSave').click(); });
    await page.waitForTimeout(500);
    await page.evaluate(() => renderWorkout());
    await page.waitForTimeout(300);
  });
  assert.ok(r.storedGoal && r.storedGoal === r.shownGoal, 'the goal the menu showed is stored: ' + JSON.stringify([r.storedGoal, r.shownGoal]));
  assert.ok(r.focusRows.length > 0, 'its focus rows appear');
});

test('review: a weigh-in (or any save outside the profile form) doesn\'t store the default goal, so the rows stay away', async (assert)=>{
  const r = await fresh(null, async page => {
    await page.evaluate(async () => { await saveProfile(); renderWorkout(); }); // the weigh-in path's call
    await page.waitForTimeout(300);
  });
  assert.strictEqual(r.storedGoal, '', 'still no body goal stored');
  assert.deepStrictEqual(r.focusRows, []);
});

test('v3.869 review: saving the profile form for another reason (weight) doesn\'t store the select\'s default goal', async (assert)=>{
  const r = await fresh(null, async page => {
    await page.evaluate(() => { const w = document.getElementById('pfWeight'); if(w){ w.value = '180'; w.dispatchEvent(new Event('input', {bubbles: true})); } document.getElementById('pfSave').click(); });
    await page.waitForTimeout(500);
    await page.evaluate(() => renderWorkout());
    await page.waitForTimeout(300);
  });
  assert.strictEqual(r.storedGoal, '', 'no body goal stored by a Save that didn\'t touch it');
  assert.deepStrictEqual(r.focusRows, []);
});

test('v3.869 review: a gender change after a pick resets it, so Save doesn\'t store the new menu\'s first goal', async (assert)=>{
  const r = await fresh(null, async page => {
    await page.evaluate(() => { const g = document.getElementById('pfBodyGoal'); g.focus(); g.dispatchEvent(new Event('change', {bubbles: true}));
      const sex = document.getElementById('pfGender'); sex.value = sex.value === 'female' ? 'male' : 'female'; sex.dispatchEvent(new Event('change', {bubbles: true}));
      document.getElementById('pfSave').click(); });
    await page.waitForTimeout(500);
  });
  assert.strictEqual(r.storedGoal, '', 'not chosen after the reset');
});

run();
