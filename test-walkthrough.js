'use strict';
// ENG-20 (owner, 2026-12-28: "Robot walk-through (Recommended)"): a robot walks through the
// real app from a clean start, the way a person would, on a phone and on the Duo, before every
// release (planning/automation.md §4b) and on every auto-PR's head:
//   1. open on a fresh device and make a profile;
//   2. pick a program (Strength & Size, from the program menu in Settings);
//   3. log sets on two exercises from the cover (weight and reps typed, Log set), then tick
//      the day's other lifts done;
//   4. see the session recap (the finish sheet);
//   5. open History and Progress and see the logged sets there;
//   6. export a backup from Settings;
//   7. clear the site's data (a fresh start), import the backup, and see the same History.
// It fails on any uncaught page error or console error, and on any step that can't find what
// it expects. It writes a pass/fail list with a screenshot per step to WALK_OUT (default: the
// OS temp folder), never into the repo.
// Sabotage (in this suite, on the phone): with saveExSet storing nothing the walk fails at
// step 3 (logging); with Progress drawing nothing from the log it fails at step 6; with the
// backup import reading nothing it fails at step 8.
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-walkthrough.js');

const ROOT = process.env.WALK_ROOT || __dirname;
const OUT = process.env.WALK_OUT || path.join(os.tmpdir(), 'platestep-walkthrough');
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
const TODAY = '2026-11-02T22:00:00Z'; // a Monday evening in New York: Day 1 is a training day
const LIFTS = ['Bench Press', 'Barbell Row'];

function serve(transform){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } if(transform && p === '/index.html') buf = Buffer.from(transform(buf.toString('utf8'))); res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// stepsOf (ENG-23): which walk; the default is the ENG-20 walk below.
async function walk(label, viewport, transform, stepsOf){
  const { chromium } = require('playwright');
  const dir = path.join(OUT, label);
  fs.mkdirSync(dir, {recursive: true});
  const steps = [];
  const problems = [];
  let server = null, browser = null, tapCount = null;
  try{
    server = await serve(transform);
    browser = await chromium.launch();
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext({viewport, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/New_York', acceptDownloads: true});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') || r.request().url().startsWith('blob:') ? r.continue() : r.abort()));
    await context.addInitScript(() => { try{ sessionStorage.setItem('launch-played', '1'); }catch(e){} });
    const page = await context.newPage();
    page.on('pageerror', e => problems.push('page error: ' + String(e.message || e)));
    // The app's own files must load: any same-origin response of 400 or more fails the walk.
    // (The console's "Failed to load resource" lines are covered here, and the off-origin
    // requests this harness aborts on purpose are left out.)
    page.on('console', m => { if(m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push('console error: ' + m.text()); });
    page.on('response', r => { if(r.url().startsWith(origin) && r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().slice(origin.length)}`); });
    page.on('requestfailed', r => { if(r.url().startsWith(origin)) problems.push('request failed: ' + r.url().slice(origin.length)); });
    page.on('dialog', d => d.accept());
    await page.clock.install({time: new Date(TODAY)});
    const booted = () => page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    const newProfile = async (name) => {
      await page.waitForSelector('#newUserNameInput', {state: 'visible', timeout: 30000});
      await page.fill('#newUserNameInput', name);
      await page.click('#newUserCreateBtn');
      await page.waitForSelector('#quickStart:not([hidden])', {timeout: 30000});
      await page.click('#quickStartSkip');
      await booted();
    };
    const text = sel => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);
    let backupFile = null;
    let lastSeen = 0;
    // ENG-23: the robot's taps (clicks), counted from Create to the logged set on the quick-start walk.
    const taps = {n: 0, on: false};
    const tap = async (sel, opts) => { if(taps.on) taps.n++; await page.click(sel, opts); };
    const ctx = {page, origin, dir, booted, text, tap, taps, problems};

    const STEPS = stepsOf ? stepsOf(ctx) : [
      ['open on a fresh device and make a profile', async () => {
        await page.goto(origin + '/index.html', {waitUntil: 'load'});
        await newProfile('Robot');
      }],
      ['pick a program', async () => {
        await page.click('#settingsCog');
        await page.locator('#programSelector').scrollIntoViewIfNeeded({timeout: 10000});
        await page.selectOption('#programSelector', 'strength', {timeout: 10000});
        await page.click('#settingsClose');
        await page.waitForSelector('#settingsOverlay', {state: 'hidden', timeout: 10000});
        await page.waitForFunction(() => activeProgram === 'strength' && document.querySelectorAll('#exerciseList .ex-name[data-name]').length > 2, null, {timeout: 10000});
      }],
      ['log sets on two exercises, then tick the rest done', async () => {
        for(const lift of LIFTS){
          await page.waitForFunction(n => document.getElementById('upNextLift').textContent.includes(n), lift, {timeout: 10000});
          // Do what the cover asks, as a person does: type a weight, tap through the warm-ups
          // it brings, type reps, then Log set.
          let logged = false;
          for(let k = 0; k < 14 && !logged; k++){
            const skip = page.getByRole('button', {name: 'Skip rest', exact: true});
            if(await skip.isVisible().catch(() => false)){ await skip.click(); await page.waitForTimeout(150); continue; }
            const label = await text('#upNextLog');
            if(/Enter weight/.test(label)) await page.fill('#upNextWeight', '95');
            else if(/Warm-up done/.test(label)) await page.click('#upNextLog');
            else if(/Enter reps/.test(label)) await page.fill('#upNextReps', '5');
            else if(/Log set/.test(label)){
              if(await page.inputValue('#upNextReps') !== '5') await page.fill('#upNextReps', '5');
              await page.click('#upNextLog'); logged = true;
            }
            else throw new Error('the cover offers neither a weight, a warm-up nor Log set: ' + label);
            await page.waitForTimeout(150);
          }
          if(!logged) throw new Error('never reached Log set on ' + lift);
          await page.waitForFunction(n => [...document.querySelectorAll('#exerciseList .exercise-block')].some(b => b.querySelector(`.ex-name[data-name="${n}"]`) && [...b.querySelectorAll('.ex-reps')].some(i => i.value === '5')), lift, {timeout: 10000});
          if(await page.isVisible('#restTimerClose')) await page.click('#restTimerClose');
          // A person marks the lift done and moves on.
          await page.evaluate(n => { const b = [...document.querySelectorAll('#exerciseList .exercise-block')].find(x => x.querySelector(`.ex-name[data-name="${n}"]`)); const cb = b && b.querySelector('input[type="checkbox"][data-idx]'); if(!cb) throw new Error('no done tick for ' + n); if(!cb.checked) cb.click(); }, lift);
        }
        const rest = await page.evaluate(() => [...document.querySelectorAll('#exerciseList input[type="checkbox"][data-idx]')].filter(cb => !cb.checked).length);
        for(let i = 0; i < rest; i++){
          await page.evaluate(() => { const cb = [...document.querySelectorAll('#exerciseList input[type="checkbox"][data-idx]')].find(c => !c.checked); if(cb) cb.click(); });
          await page.waitForTimeout(150);
        }
      }],
      ['see the session recap', async () => {
        await page.waitForSelector('#finishSheet.active', {timeout: 10000});
        const t = await text('#finishSheet');
        if(!/Sets/.test(t)) throw new Error('recap without a sets total: ' + t.slice(0, 120));
        await page.click('#finishDone');
        await page.waitForSelector('#finishSheet:not(.active)', {timeout: 10000});
      }],
      ['open History and see the logged sets', async () => {
        await page.click('#navHistory');
        await page.waitForFunction(n => (document.getElementById('historyView') || {}).innerText && n.every(x => document.getElementById('historyView').innerText.includes(x)), LIFTS, {timeout: 10000});
      }],
      ['open Progress and see the logged sets', async () => {
        await page.click('#navAnalysis');
        // The logged set itself (95 lb on Bench Press), not just the program's lift names.
        await page.waitForFunction(() => { const t = (document.getElementById('analysisView') || {}).innerText || ''; return /Bench Press/.test(t) && /\b95\s*(?:×|lb\b)/.test(t); }, null, {timeout: 10000});
      }],
      ['export a backup from Settings', async () => {
        await page.click('#navToday');
        await page.click('#settingsCog');
        await page.click('[data-jump-to="exportDataBtn"]', {timeout: 10000}); // Settings' "Backup & restore your data"
        await page.locator('#exportDataBtn').scrollIntoViewIfNeeded({timeout: 10000});
        const dl = page.waitForEvent('download', {timeout: 15000}).catch(() => null);
        await page.click('#exportDataBtn', {timeout: 10000});
        const download = await dl;
        if(!download) throw new Error('no download; the button reads ' + JSON.stringify(await text('#exportDataBtn')));
        backupFile = path.join(dir, 'backup.json');
        await download.saveAs(backupFile);
        const data = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
        if(!JSON.stringify(data).includes('Bench Press') && !JSON.stringify(data).includes('ex:strength')) throw new Error('the backup holds no training log');
      }],
      ['clear the site\'s data, import the backup, see the same History', async () => {
        await page.evaluate(async () => { localStorage.clear(); sessionStorage.clear(); try{ for(const d of (await indexedDB.databases())) indexedDB.deleteDatabase(d.name); }catch(e){} });
        await page.evaluate(() => sessionStorage.setItem('launch-played', '1'));
        await page.goto(origin + '/index.html', {waitUntil: 'load'});
        await newProfile('Robot');
        const empty = await page.evaluate(() => Object.keys(localStorage).filter(k => /:ex:/.test(k)).length);
        if(empty) throw new Error('the data was not cleared');
        await page.click('#settingsCog');
        await page.click('[data-jump-to="exportDataBtn"]', {timeout: 10000});
        await page.locator('#importDataBtn').scrollIntoViewIfNeeded({timeout: 10000});
        const nav = page.waitForEvent('load', {timeout: 20000}).catch(() => null);
        await page.setInputFiles('#importDataInput', backupFile);
        await nav;
        await booted();
        await page.click('#navHistory');
        await page.waitForFunction(n => n.every(x => ((document.getElementById('historyView') || {}).innerText || '').includes(x)), LIFTS, {timeout: 15000});
      }],
    ];

    for(const [name, fn] of STEPS){
      const shot = path.join(dir, String(steps.length + 1).padStart(2, '0') + '.png');
      const before = problems.length;
      try{
        await fn();
        await page.screenshot({path: shot});
        const errs = problems.slice(before);
        lastSeen = problems.length;
        steps.push({name, ok: !errs.length, why: errs.join(' | '), shot});
      }catch(e){
        try{ await page.screenshot({path: shot}); }catch(_){}
        steps.push({name, ok: false, why: String(e.message || e).split('\n')[0], shot});
        break;
      }
    }
    // Errors that arrive after the last step's check still count.
    await page.waitForTimeout(500);
    const late = problems.slice(lastSeen);
    if(late.length && steps.length){ const last = steps[steps.length - 1]; last.ok = false; last.why = [last.why, 'after the step: ' + late.join(' | ')].filter(Boolean).join(' | '); }
    tapCount = taps.n;
  }finally{ if(browser) await browser.close(); if(server) server.close(); }
  const report = steps.map((s, i) => `${s.ok ? 'PASS' : 'FAIL'}  ${i + 1}. ${s.name}${s.ok ? '' : '  — ' + s.why}`).join('\n');
  fs.writeFileSync(path.join(dir, 'report.txt'), report + '\n');
  return {steps, report, taps: tapCount};
}

for(const [label, viewport] of [['phone', {width: 402, height: 874}], ['duo', {width: 951, height: 669}]]){
  test(`walk-through on the ${label} (${viewport.width}x${viewport.height}): every step passes`, async (assert) => {
    const t0 = Date.now();
    const r = await walk(label, viewport);
    console.log(r.report.split('\n').map(l => '    ' + l).join('\n'));
    assert.strictEqual(r.steps.length, 8, 'every step ran');
    assert.deepStrictEqual(r.steps.filter(s => !s.ok).map(s => s.name + ': ' + s.why), []);
    assert.ok(Date.now() - t0 < 90000, 'under 90 s: ' + (Date.now() - t0) + ' ms');
  });
}

// ENG-23: the path a tester takes. A new profile on a fresh device gets the quick start
// (maybeStartQuickStart): the robot answers every question with its first option, except
// "At home, bodyweight" for where you train, so the program it routes to (Bodyweight) isn't the
// default (Strength & Size) and a quick start that saved nothing would show (the last answer
// starts the program: finishQuickStart saves it and reloads). It lands on Today, logs one
// set from the cover, and sees it done: History shows it and has-logged-first-set is set.
// It counts its taps from Create to the logged set; QUICK_START_TAPS pins that number (measured
// when built), so a change that adds a required tap fails it. The card said "three questions,
// then Start"; the quick start has had four since v3.755 (experience), and no separate Start.
const QUICK_START_TAPS = 6; // Create, the four answers, Log set (measured 2026-12-31)
const quickStartWalk = ({page, origin, booted, text, tap, taps}) => {
  let expected = null, firstLift = null;
  return [
    ['open on a fresh device, make a profile and answer the quick start', async () => {
      await page.goto(origin + '/index.html', {waitUntil: 'load'});
      await page.waitForSelector('#newUserNameInput', {state: 'visible', timeout: 30000});
      await page.fill('#newUserNameInput', 'Tester');
      taps.on = true;
      await tap('#newUserCreateBtn');
      await page.waitForSelector('#quickStart:not([hidden]) .quick-start-option', {timeout: 30000});
      // The program the quick start's own routing gives for the first option of each question.
      expected = await page.evaluate(async () => { const st = quickStartSteps(); const a = Object.fromEntries(st.map(x => [x.key, x.options[x.key === 'where' ? 1 : 0].value]));
        if(a.where !== 'home') throw new Error('the second place is no longer "At home"');
        return quickStartProgram(userProfile, quickStartDays(a.days, a.experience), a.where, a.experience); });
      if(expected === 'strength') throw new Error('the routed program is the default; the walk could not tell a skipped save');
      for(let k = 0; k < 10; k++){
        const opt = page.locator('#quickStart:not([hidden]) .quick-start-option').first();
        if(!(await opt.isVisible().catch(() => false))) break;
        const nav = page.waitForEvent('load', {timeout: 3000}).catch(() => null);
        const where = /Where do you train/.test(await text('#quickStartTitle'));
        await tap(`#quickStart:not([hidden]) .quick-start-option >> nth=${where ? 1 : 0}`);
        await Promise.race([nav, page.waitForTimeout(400)]);
      }
      await booted();
    }],
    ['Today shows the quick start\'s program', async () => {
      await page.waitForFunction(p => typeof activeProgram !== 'undefined' && activeProgram === p && document.querySelectorAll('#exerciseList .ex-name[data-name]').length > 0, expected, {timeout: 15000});
      firstLift = await page.evaluate(() => (document.getElementById('upNextLift') || {}).textContent || '');
      if(!firstLift.trim()) throw new Error('the cover names no lift');
    }],
    ['log one set from the cover', async () => {
      let logged = false;
      for(let k = 0; k < 14 && !logged; k++){
        const skip = page.getByRole('button', {name: 'Skip rest', exact: true});
        if(await skip.isVisible().catch(() => false)){ if(taps.on) taps.n++; await skip.click(); await page.waitForTimeout(150); continue; }
        const label = await text('#upNextLog');
        if(/Enter weight/.test(label)) await page.fill('#upNextWeight', '45');
        else if(/Warm-up done/.test(label)) await tap('#upNextLog');
        else if(/Enter reps/.test(label)) await page.fill('#upNextReps', '5');
        else if(/Log set/.test(label)){
          if(await page.inputValue('#upNextReps').catch(() => '') === '') await page.fill('#upNextReps', '5');
          await tap('#upNextLog'); logged = true;
        }
        else throw new Error('the cover offers neither a weight, a warm-up nor Log set: ' + label);
        await page.waitForTimeout(150);
      }
      taps.on = false;
      if(!logged) throw new Error('never reached Log set');
      await page.waitForFunction(() => { const k = Object.keys(localStorage).find(x => /:has-logged-first-set$/.test(x)); return k && localStorage.getItem(k) === '1'; }, null, {timeout: 10000});
    }],
    ['the set is in History', async () => {
      if(await page.isVisible('#restTimerClose')) await page.click('#restTimerClose');
      await page.click('#navHistory');
      const lift = firstLift.trim();
      // One set doesn't finish a session, so History shows the calendar: tap today, as a person does.
      const day = await page.evaluate(() => getTodayKey());
      const cell = page.locator(`#historyView [data-date="${day}"], #historyView [data-jump-date="${day}"], #historyView button[aria-label*="${day}"]`).first();
      await cell.click({timeout: 10000});
      const ok = await page.waitForFunction(n => ((document.getElementById('historyView') || {}).innerText || '').includes(n), lift, {timeout: 10000}).then(() => true, () => false);
      if(!ok) throw new Error('History does not show ' + JSON.stringify(lift) + '; it reads: ' + JSON.stringify(((await text('#historyView')) || '').slice(0, 300)));
    }],
  ];
};
async function quickWalk(label, transform){ return walk(label, {width: 402, height: 874}, transform, quickStartWalk); }

test('ENG-23: the quick-start walk on the phone: every step passes, and the taps from Create to the logged set are the pinned number', async (assert) => {
  const t0 = Date.now();
  const r = await quickWalk('quick-start');
  console.log(r.report.split('\n').map(l => '    ' + l).join('\n'));
  assert.strictEqual(r.steps.length, 4, 'every step ran');
  assert.deepStrictEqual(r.steps.filter(s => !s.ok).map(s => s.name + ': ' + s.why), []);
  assert.strictEqual(r.taps, QUICK_START_TAPS, 'taps from Create to the logged set');
  assert.ok(Date.now() - t0 < 90000, 'under 90 s: ' + (Date.now() - t0) + ' ms');
});

const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sabotage = (anchor, broken) => { if(SRC.split(anchor).length !== 2) throw new Error('sabotage anchor not found once: ' + anchor.slice(0, 60)); return s => s.replace(anchor, broken); };
const LOG_ANCHOR = 'async function saveExSet(dayId, idx, setIdx, weight, reps, rpe, subVariant, distance, note, exName, extra){\n';
const IMPORT_ANCHOR = "  statusEl.textContent = 'Reading backup file…';\n\n  let parsed, text;\n  try{\n    text = await file.text();\n    parsed = JSON.parse(text);\n"; // v4.001 (BL-246): the text is kept for verifyBackupFile

test('sabotage: with logging broken, the walk fails at the logging step', async (assert) => {
  const r = await walk('sabotage-log', {width: 402, height: 874}, sabotage(LOG_ANCHOR, LOG_ANCHOR + '  return;\n'));
  const failed = r.steps.find(s => !s.ok);
  assert.ok(failed, 'it fails');
  assert.strictEqual(failed.name, 'log sets on two exercises, then tick the rest done', r.report);
});

test('sabotage: with Progress drawing nothing from the log, the walk fails at the Progress step', async (assert) => {
  const a = 'async function renderExerciseProgress(){\n', b = 'async function renderProgressLead(){\n';
  const r = await walk('sabotage-progress', {width: 402, height: 874}, s => sabotage(b, b + '  return;\n')(sabotage(a, a + '  return;\n')(s)));
  const failed = r.steps.find(s => !s.ok);
  assert.ok(failed, 'it fails');
  assert.strictEqual(failed.name, 'open Progress and see the logged sets', r.report);
});

test('sabotage: with the backup import broken, the walk fails at the import step', async (assert) => {
  const r = await walk('sabotage-import', {width: 402, height: 874}, sabotage(IMPORT_ANCHOR, IMPORT_ANCHOR.replace('parsed = JSON.parse(text);', 'parsed = {};')));
  const failed = r.steps.find(s => !s.ok);
  assert.ok(failed, 'it fails');
  assert.strictEqual(failed.name, "clear the site's data, import the backup, see the same History", r.report);
  assert.ok(r.steps.slice(0, 7).every(s => s.ok), 'every step before it passes');
});

test('ENG-23 sabotage: with finishQuickStart not saving the program, Today shows another program and the walk fails there', async (assert) => {
  const fn = SRC.slice(SRC.indexOf('async function finishQuickStart(){'), SRC.indexOf('async function maybeStartQuickStart(){'));
  const calls = fn.match(/await saveActiveProgram\([^)]*\);/g) || [];
  assert.strictEqual(calls.length, 1, 'anchor: one saveActiveProgram call in finishQuickStart');
  const r = await quickWalk('sabotage-quick-program', s => s.replace(fn, fn.replace(calls[0], '/* skipped */')));
  const failed = r.steps.find(x => !x.ok);
  assert.ok(failed, 'it fails');
  assert.strictEqual(failed.name, "Today shows the quick start's program", r.report);
});

test('ENG-23 sabotage: with a confirm step before the program starts, the tap count is off', async (assert) => {
  const site = '    if(i + 1 < steps.length) renderQuickStartStep(i + 1);\n    else finishQuickStart();\n';
  if(SRC.split(site).length !== 2) throw new Error('anchor: the last answer starts the program, once');
  const confirm = "    if(i + 1 < steps.length) renderQuickStartStep(i + 1);\n    else { box.innerHTML = '<button type=\"button\" class=\"user-pick-btn quick-start-option\">Start</button>'; box.querySelector('button').addEventListener('click', () => finishQuickStart()); }\n";
  const r = await quickWalk('sabotage-quick-confirm', s => s.replace(site, confirm));
  assert.deepStrictEqual(r.steps.filter(x => !x.ok).map(x => x.name), [], 'the walk itself still passes');
  assert.notStrictEqual(r.taps, QUICK_START_TAPS, 'one more tap: ' + r.taps);
});

run();
