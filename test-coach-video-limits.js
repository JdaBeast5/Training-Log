'use strict';
// v3.991 (BL-238, the owner's iPhone test, 2026-12-30): a long clip in Coach dropped the app
// back to before the video was picked, with no message (iOS reloads the page when decoding
// runs it out of memory, before the 60 s duration check can run). Now:
//  1. clips over MAX_VIDEO_MB (40) are turned away before any video element exists;
//  2. the card says the limit (and 1080p) before picking;
//  3. a note is kept on the device while a clip is read and cleared once reading ends, so a
//     reload in the middle is explained at the next start, once, then removed.
// Real: the Coach video change handler (taken from index.html by its anchor), the marker
// helpers and noteInterruptedCoachVideo, in jsdom, with extractVideoFrames, the API call
// and storage stubbed at their boundaries; the real card markup.
// Sabotage: without the marker, a reload mid-read says nothing.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-coach-video-limits.js');
const START = "document.getElementById('coachVideoInput').addEventListener('change', async (e)=>{";
const HANDLER = (src => { const i = src.indexOf(START); if(i < 0 || src.indexOf(START, i + 1) !== -1) throw new Error('anchor: the handler, once'); return src.slice(i, src.indexOf('\n});', i) + 4); });
const HELPERS = src => 'let coachVideoReadingNow = false;\n' + ['MAX_VIDEO_MB', 'COACH_VIDEO_READING_KEY', 'COACH_VIDEO_INTERRUPTED_MS'].map(c => extractConst(src, c)).join('\n')
  + '\n' + ['markCoachVideoReading', 'clearCoachVideoReading', 'noteInterruptedCoachVideo'].map(f => extractFunction(src, f)).join('\n');

// extract: 'ok' resolves frames; 'fail' rejects; 'hang' never settles (the page "reloads" mid-read).
function page({src = SRC, extract = 'ok', stored = {}} = {}){
  const dom = new JSDOM(`<!DOCTYPE html><body><input type="file" id="coachVideoInput"><input id="coachExerciseInput" value="Back Squat"><input id="coachFocusInput" value=""><div id="coachResult"></div></body>`, {runScripts: 'outside-only', url: 'https://platestep.test/'});
  const w = dom.window;
  for(const [k, v] of Object.entries(stored)) w.localStorage.setItem(k, v);
  w.eval(`
    window.__extracts = []; window.__saved = [];
    function canonicalExerciseName(n){ return n; } ${extractFunction(src, 'escapeHtml')} function aiKeySetupPrompt(){ return 'key'; }
    async function getApiKey(){ return 'k'; } function getCoachPersona(){ return 'a coach'; } async function getCoachLog(){ return []; } async function getRestingRegions(){ return []; }
    function getTodayKey(){ return '2026-12-30'; } var programs = {strength: {label: 'Strength'}}, activeProgram = 'strength';
    async function saveCoachEntry(e){ window.__saved.push(e); } function renderCoach(){}
    var AI_MODEL_DEFAULT = 'm';
    window.__prompts = []; async function callClaudeVision(k, frames, prompt){ window.__prompts.push(prompt); return 'Good depth.'; }
    function extractVideoFrames(file){
      window.__extracts.push({mb: Math.round(file.size / 1048576), noteDuring: localStorage.getItem('diag:coach-video-reading')});
      ${extract === 'ok' ? "return Promise.resolve(['f1', 'f2']);" : extract === 'fail' ? "return Promise.reject(new Error('Got stuck reading frame 1 of 8'));" : extract === 'html' ? "return Promise.reject(new Error('<img src=x onerror=window.__pwned=1>'));" : 'return new Promise(() => {});'}
    }
    ${HELPERS(src)}
    ${HANDLER(src)}
    window.__pick = mb => { const input = document.getElementById('coachVideoInput');
      Object.defineProperty(input, 'files', {value: [{size: mb * 1048576, name: 'set.mov', type: 'video/quicktime'}], configurable: true});
      input.dispatchEvent(new Event('change')); };`);
  return w;
}
const settle = () => new Promise(r => setTimeout(r, 30));
const NOTE = 'diag:coach-video-reading';

test('1: a 41 MB clip is turned away before any reading: the limit and 1080p are named, no video element, no note', async assert => {
  const w = page(); w.__pick(41); await settle();
  assert.strictEqual(w.__extracts.length, 0, 'not read');
  assert.strictEqual(w.document.querySelectorAll('video').length, 0, 'no video element made');
  assert.match(w.document.getElementById('coachResult').textContent, /That clip is 41 MB, over the 40 MB this check can read on iPhone\. Keep it to one set of about 40 seconds at 1080p/);
  assert.strictEqual(w.localStorage.getItem(NOTE), null);
  const ok = page(); ok.__pick(39); await settle();
  assert.strictEqual(ok.__extracts.length, 1, 'anchor: 39 MB is read');
});

test('3: while a clip is read the note is kept (with its size); it is cleared once reading ends, done or failed', async assert => {
  const w = page(); w.__pick(30); await settle();
  assert.match(w.__extracts[0].noteDuring, /"mb":30/, 'kept during the read');
  assert.strictEqual(w.localStorage.getItem(NOTE), null, 'cleared after a good read');
  assert.strictEqual(w.__saved.length, 1, 'anchor: the review went on as before');
  const f = page({extract: 'fail'}); f.__pick(30); await settle();
  assert.strictEqual(f.localStorage.getItem(NOTE), null, 'cleared after a failed read');
  assert.match(f.document.getElementById('coachResult').textContent, /Got stuck reading frame 1/, 'the failure message as before');
});

test('3: a reload mid-read is explained once at the next start, then the note is gone; an old or missing note says nothing', async assert => {
  const w = page({extract: 'hang'}); w.__pick(35); await settle();
  const left = w.localStorage.getItem(NOTE);
  assert.ok(left, 'anchor: the note is left behind, as when iOS reloads the page');
  const next = page({stored: {[NOTE]: left}});
  assert.strictEqual(next.noteInterruptedCoachVideo(), true);
  assert.match(next.document.getElementById('coachResult').textContent, /The last clip \(35 MB\) stopped the app while it was being read.*under 40 seconds at 1080p/);
  assert.strictEqual(next.localStorage.getItem(NOTE), null, 'said once');
  assert.strictEqual(next.noteInterruptedCoachVideo(), false);
  const old = page({stored: {[NOTE]: JSON.stringify({at: Date.now() - 11 * 60 * 1000, mb: 35})}});
  assert.strictEqual(old.noteInterruptedCoachVideo(), false, 'over 10 minutes old: not this clip');
  assert.strictEqual(old.localStorage.getItem(NOTE), null, 'removed anyway');
  assert.strictEqual(page({stored: {[NOTE]: '{not json'}}).noteInterruptedCoachVideo(), false, 'damaged: nothing, no throw');
  assert.strictEqual(page().noteInterruptedCoachVideo(), false, 'none: nothing');
});

test('review: Coach shown again while a clip is still being read says nothing and keeps the note and the progress bar', async assert => {
  const w = page({extract: 'hang'}); w.__pick(35); await settle();
  const before = w.document.getElementById('coachResult').innerHTML;
  assert.match(before, /coach-progress/, 'anchor: the progress bar is up');
  assert.strictEqual(w.noteInterruptedCoachVideo(), false);
  assert.strictEqual(w.document.getElementById('coachResult').innerHTML, before, 'progress left as it was');
  assert.ok(w.localStorage.getItem(NOTE), 'the note stays, for a real reload');
});

test('3: the note is said when the Coach view renders (not at start-up behind another view), and never goes through window.storage (so never into a backup)', assert => {
  const renderers = SRC.slice(SRC.indexOf('const VIEW_RENDERERS = {'), SRC.indexOf('const VIEW_RENDERERS = {') + 4000);
  assert.match(renderers, /coach:\s*\(\)=>\{ renderCoach\(\); if\(typeof noteInterruptedCoachVideo === 'function'\) noteInterruptedCoachVideo\(\); \}/);
  assert.ok(!/step\('coach video note'/.test(SRC), 'not at start-up');
  for(const f of ['markCoachVideoReading', 'clearCoachVideoReading', 'noteInterruptedCoachVideo']) assert.ok(!/window\.storage/.test(extractFunction(SRC, f)), f + ' uses raw localStorage only');
});

test('2: the real card names the limit (40 seconds at 1080p, not 4K) before picking', assert => {
  const card = new JSDOM(SRC.slice(SRC.lastIndexOf('<div class="card">', SRC.indexOf('id="coachVideoBtn"')), SRC.indexOf('id="coachResult"'))).window.document.body.textContent;
  assert.match(card, /under 40 seconds, at 1080p not 4K/);
});

// v3.992 (BL-239): one fixed side-on angle, phone propped up; the prompt allows for a moving camera.
test('BL-239: the card asks for one fixed side-on angle with the phone propped up', assert => {
  const card = new JSDOM(SRC.slice(SRC.lastIndexOf('<div class="card">', SRC.indexOf('id="coachVideoBtn"')), SRC.indexOf('id="coachResult"'))).window.document.body.textContent;
  assert.match(card, /Prop your phone up and film one full set from one fixed side-on angle/);
});

test('BL-239: the prompt the real handler sends tells the coach the angle may change between frames', async assert => {
  const w = page(); w.__pick(30); await settle();
  assert.strictEqual(w.__prompts.length, 1, 'anchor: one review sent');
  assert.match(w.__prompts[0], /The camera may not have stayed still: if the angle or framing changes between frames, judge each frame from its own view, don't read a change of view as a change in form/);
  assert.match(w.__prompts[0], /sequential stills spread evenly across a video/, 'the rest of the prompt as before');
});

// v3.993 (BL-241): the error banner shows the message as text.
test('BL-241: an error message holding markup shows as text in the banner, not as an element', async assert => {
  const w = page({extract: 'html'}); w.__pick(30); await settle();
  const el = w.document.getElementById('coachResult');
  assert.strictEqual(el.querySelectorAll('img').length, 0, 'no element made from the message');
  assert.match(el.textContent, /Couldn't analyze that video: <img src=x onerror=window.__pwned=1>\. Check your API key/);
  assert.strictEqual(w.__pwned, undefined);
});

test('BL-241: the reload note shows its size only as a number (a damaged note can\'t put markup in the card)', assert => {
  const w = page({stored: {[NOTE]: JSON.stringify({at: Date.now(), mb: '<img src=x onerror=window.__pwned=1>'})}});
  assert.strictEqual(w.noteInterruptedCoachVideo(), true);
  const el = w.document.getElementById('coachResult');
  assert.strictEqual(el.querySelectorAll('img').length, 0);
  assert.match(el.textContent, /^The last clip stopped the app/, 'no size shown');
});

test('BL-241 sabotage: unescaped, the message becomes an element', async assert => {
  const site = "Couldn't analyze that video: ${escapeHtml(err.message)}.";
  assert.strictEqual(SRC.split(site).length, 2, 'anchor: the banner, once');
  const w = page({src: SRC.replace(site, "Couldn't analyze that video: ${err.message}."), extract: 'html'}); w.__pick(30); await settle();
  assert.strictEqual(w.document.getElementById('coachResult').querySelectorAll('img').length, 1);
});

test('sabotage: without the note, a reload mid-read says nothing', async assert => {
  const site = '    markCoachVideoReading(file); // v3.991 (BL-238): cleared once reading ends, either way\n';
  assert.strictEqual(SRC.split(site).length, 2, 'anchor: the note, once');
  const w = page({src: SRC.replace(site, ''), extract: 'hang'}); w.__pick(35); await settle();
  const next = page({stored: w.localStorage.getItem(NOTE) ? {[NOTE]: w.localStorage.getItem(NOTE)} : {}});
  assert.strictEqual(next.noteInterruptedCoachVideo(), false);
});

run();
