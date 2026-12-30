'use strict';
// Concise copy (Impeccable `clarify`, owner request: "less writing … without
// losing meaning, across the whole app"). Each helper note says what it does
// once, in as few words as keep its meaning — and the facts that matter stay:
// safety (not a diagnosis, see your doctor), privacy (what leaves the device),
// limits (what a filter can't catch).
//
// Per note: the REAL element (found in the real markup by a stable anchor
// phrase) must be under its word budget AND still state each of its facts.
// Plus: every inline script still parses — a rewritten string with an
// apostrophe inside single quotes broke the build once during this pass
// (caught by the suite, fixed before commit).
//
// v3.294: Today + Settings/profile (32 strings, 37% fewer words overall).
// v3.295: Log — food search, water and sleep tips, condition cards, photos (27 strings, 41% fewer).
// v3.296: Analysis + History — card intros, empty states, rest/strength/waist notes (31 strings, 39% fewer).
// v3.297: Care, Coach, Learn — disclaimers, form feedback, masterclass intros (35 strings, 42% fewer).
// v3.332: Analysis again — "Appears once…" clauses dropped (those cards are
// hidden until they have data, so the line was only ever read once moot),
// and the Strength Context closing note tightened (its own test below).
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-concise-copy.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const { document } = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, '')).window;
const words = t => t.split(/\s+/).filter(Boolean).length;
// The smallest element whose text contains the anchor.
function noteFor(anchor){
  const hits = [...document.querySelectorAll('div, p, span, small, label, li')].filter(e => e.textContent.includes(anchor));
  if(!hits.length) throw new Error(`no element contains "${anchor}"`);
  return hits.reduce((a, b) => (a.textContent.length <= b.textContent.length ? a : b)).textContent.replace(/\s+/g, ' ').trim();
}

// [anchor, max words, facts that must survive (regexes)]
const NOTES = [
  // 2026-11-16 (v3.585, UX-04): the Analysis tab is labelled Progress now, so the hint names it.
  ['What needs attention today', 14, [/Insights &? ?Program Fit/, /Progress/]],
  // 2026-12-07 (v3.745, UX-74): the empty-program form and its note are gone; the routine builder replaced them.
  ['Hot Yoga:', 24, [/doctor's clearance/, /heart|breathing|heat/]],
  ['surgical team', 34, [/doctor/, /never instead|not a replacement/, /medical history/]],
  ['Powers Cycle Tracking', 18, [/doesn't change your program or nutrition targets/]],
  ['For cardio distance and pace', 20, [/Separate from the weight unit/]],
  ['Adds the suggested ramp', 28, [/never count toward volume, estimated 1RM, PRs or progression/]],
  ['Keeps the screen awake', 26, [/switch apps/, /15 minutes/, /power button/]],
  ['Every 5th week is already a deload', 40, [/stays on until you turn it off/]],
  ['A purpose-built plan for 1-7 days', 40, [/Program default/, /medically-modified/, /care team/]],
  ['Rounds suggested weights', 24, [/plates you own/, /commercial gym/]],
  ['Optional, and stored only on this device', 30, [/only on this device/, /Not a diagnosis/, /care team/]],
  ['Halal and Kosher catch only', 34, [/pork/, /shellfish/, /alcohol/, /meat with dairy/, /not a certification/]],
  ['Foods never to suggest', 26, [/comma-separated/, /whole words/, /eggplant/, /nuts/]],
  ['Checks for the newest version', 18, [/offline/, /storage/]],
  ['Import steps, resting heart rate and HRV', 34, [/CSV/, /Apple Health/, /readiness/]],
  ['Your data lives only in this browser', 16, [/export/i]],
  ['Alternatives that hit the same muscles', 18, [/own weight, reps and RPE history/]],
  // v3.295: Log
  ['Shown while Hypertension is active', 26, [/trend/, /doctor's monitoring/, /prescribed medication/]],
  ['Shown while Diabetes is active', 26, [/fasting and after-meal/, /prescribed monitoring/, /care team/]],
  ['Shown during Bariatric Recovery', 42, [/surgical team decides/, /not a substitute/, /bloodwork/]],
  ['Stored only on this device, never uploaded', 36, [/Compare with AI/, /after you confirm/, /Delete All My Data/]],
  ['The only part of Progress Photos that leaves', 22, [/two photos you pick/, /after you confirm/]],
  ['A few takes on what you', 32, [/estimated macros/, /diet and avoid list/]],
  ['Track what you take each day', 14, [/evidence tier/]],
  ['Adults need 7-9 hours', 22, [/National Sleep Foundation/, /8-10/]],
  // v3.296: Analysis + History
  ['Charts appear as you log', 20, [/two weigh-ins/]],
  ['How your metrics affect each other', 24, [/sleep vs\. training load/]],
  ['Days with a meal soon after training', 26, [/not cause and effect/]],
  ['Charts systolic', 24, [/AHA/, /diastolic/]],
  ['Daily average of all readings', 22, [/rough trend/]],
  ['Weekly average RPE', 20, [/overreaching/]],
  ['Every logged day by month', 20, [/In a day, green is up on last time, red is down/]], // 2026-10-27 (v3.445): no clash with the calendar's green "Trained"
  // v3.332
  ['What your measurements mean for health', 11, [/where you're changing/]],
  ['The rest you actually took', 14, [/drifts/]],
  ['Your estimated maxes as multiples', 11, [/bodyweight/]],
  // v3.297: Care, Coach, Learn
  ["This isn't a diagnosis", 46, [/doctor or physical therapist/, /flag symptoms/, /quiet exercises/]],
  ['Uses your Anthropic API key', 24, [/AI Features Setup/, /Not medical advice/, /coach or doctor/]],
  ['Supplements can interact', 50, [/doctor or pharmacist/, /pregnant, breastfeeding/, /not a prescription/, /FDA/]],
  ['Prop your phone up', 42, [/one fixed side-on angle/, /40 seconds/, /1080p/]], // 2026-12-30 (v3.991, BL-238): 40 s at 1080p is the 40 MB the check can read (was 60 seconds); (v3.992, BL-239): one fixed side-on angle, phone propped up (was "Record a full working set from the side or a 3/4 angle")
  ['Your clip goes straight to Anthropic', 26, [/no other server/, /video never is/]],
  ['Plain text: your check-ins', 24, [/nothing is sent/]],
  ['Research-informed starting points', 22, [/not a treatment plan/]],
  ['Learn before you', 20, [/not instead of real instruction/]],
];

test('REAL markup: each rewritten note is under its word budget and keeps its facts', (assert)=>{
  for(const [anchor, max, facts] of NOTES){
    const t = noteFor(anchor);
    assert.ok(words(t) <= max, `"${anchor}…" is ${words(t)} words (budget ${max}): ${t}`);
    for(const f of facts) assert.match(t, f, `"${anchor}…" lost a fact: ${f}`);
  }
});

test('REAL invocation: the warm-up nudges are short and still say what to do', (assert)=>{
  const { window } = runJsdom('', '', [extractFunction(src, 'buildWarmupNudgeHtml'), 'window.__n = buildWarmupNudgeHtml;']);
  const text = r => new JSDOM(window.__n(r)).window.document.body.textContent.replace(/\s+/g, ' ').trim();
  for(const [reason, fact] of [['no-history', /few easy sets/], ['light', /one easy set/], ['bodyweight', /easier reps/]]){
    const t = text(reason);
    assert.ok(words(t) <= 28, `${reason}: ${words(t)} words`);
    assert.match(t, fact, reason);
  }
});

test('GUARD: every inline script still parses (rewritten strings must not break their quotes)', (assert)=>{
  const clean = html.replace(/<!--[\s\S]*?-->/g, '');
  let n = 0;
  for(const m of clean.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)){
    if(/\bsrc=/.test(m[1] || '')) continue;
    n++;
    assert.doesNotThrow(() => new Function(m[2]), `inline script ${n}`);
  }
  assert.ok(n >= 1, 'anchor: the app script was found');
});

test('sabotage anchors: the long versions are gone (one per area)', (assert)=>{
  for(const old of ["What's worth acting on right now", 'Switches to a real, purpose-built plan', 'Halal and Kosher here only ever', 'clutter than help',
                   'Search already works with zero setup', 'Only shown while Hypertension', 'never uploaded anywhere on their own',
                   'This tab fills in as you log', 'Every card above and below', 'which no amount of training changes',
                   'masterclass-level walkthrough', '60 seconds is a real ceiling', 'quiet down exercises that might aggravate']){
    assert.ok(!src.includes(old), `still present: ${old}`);
  }
});

test('REAL markup + source (v3.332): no Analysis card hint says when it appears; the Strength Context note keeps its three facts', (assert)=>{
  const view = document.getElementById('analysisView');
  assert.ok(view, 'anchor: the real Analysis markup');
  const appears = [...view.querySelectorAll('.history-hint')].map(e => e.textContent).filter(t => /\bAppears (once|after)\b/.test(t));
  assert.deepStrictEqual(appears, []);
  const note = src.slice(src.indexOf("'Compared with your own bodyweight"), src.indexOf("not the general public.'") + 25);
  assert.ok(note.length > 50, 'anchor: the real closing note');
  for(const fact of [/not anyone else/, /limb length/, /Latella/, /810,000/, /competitive lifters, not the general public/]) assert.match(note, fact);
  assert.ok(words(note.replace(/\(bw[^)]*\)/, '')) <= 45, 'tightened');
});

run();
