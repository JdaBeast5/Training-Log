#!/usr/bin/env node
'use strict';
// build-clinical-review.js
//
// Generates the clinician's standalone review document for Platestep's
// clinical content (BIZ-15 / BIZ-36 scope, owner decision 2026-11-30):
// every MEDICAL_STYLES program, Senior Strength & Balance, and the clinical
// text around them, plus an optional appendix of Care's injury content.
//
// Nothing here is typed by hand. Every program, day, exercise, set string,
// note, cue and caution is extracted from the app's own source the way the
// test suites do it (testHelpers.js extractConst/extractFunction, evaluated
// in a vm sandbox), and the rest, effort and deload columns come from
// calling the app's real functions (getDefaultRestSeconds, targetRirLabel,
// exerciseGroups, applyDeloadVolumeReduction ...). Re-run it whenever the
// clinical text changes.
//
// Run from the repo root (see tools/clinical/README.md):
//   node tools/clinical/build-clinical-review.js                       # reads ./index.html etc.
//   node tools/clinical/build-clinical-review.js --ref origin/Branch-1 # reads a git ref instead
//   node tools/clinical/build-clinical-review.js --out <dir> --no-docx --no-pdf
//   node tools/clinical/build-clinical-review.js --check               # Markdown only; exits 1 on any problem
//
// Writes <out>/clinical-review.md, and (with pandoc / LibreOffice present)
// clinical-review.docx and clinical-review.pdf. Default <out> is
// tools/clinical/out/ (git-ignored); reference.docx is read from this
// script's own folder.
//
// BL-137 (2026-12-14): moved into the repo from a session scratchpad, with the
// --out default, --check, BL-135's REVIEW_QUESTIONS and the per-program
// acknowledgement text (BL-134) as the only changes.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

// Any problem (a program not placed in a Part, a rest, effort or lighter-week
// call that throws) ends the run with exit code 1 and one line saying why.
process.on('uncaughtException', e => { console.error('build-clinical-review: ' + (e && e.message || e)); process.exit(1); });

// ---------------------------------------------------------------- arguments
const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(name);
  if(i < 0) return dflt;
  const v = argv[i + 1];
  if(v == null || v.startsWith('--')){
    console.error(`${name} needs a value. Usage: node tools/clinical/build-clinical-review.js [--ref <git ref>] [--src <dir>] [--out <dir>] [--check] [--no-docx] [--no-pdf]`);
    process.exit(1);
  }
  return v;
};
const flag = name => argv.includes(name);
const REF = opt('--ref', null);
const SRC_DIR = path.resolve(opt('--src', process.cwd()));
const CHECK = flag('--check');
const OUT_DIR = path.resolve(opt('--out', path.join(__dirname, 'out')));

const helpersPath = path.join(process.cwd(), 'testHelpers.js');
if(!fs.existsSync(helpersPath)){
  console.error('Run this from the repo root (testHelpers.js not found in ' + process.cwd() + ').');
  process.exit(1);
}
const { extractConst, extractFunction } = require(helpersPath);

function readFile(rel){
  if(REF) return execFileSync('git', ['show', `${REF}:${rel}`], {cwd: process.cwd(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
  return fs.readFileSync(path.join(SRC_DIR, rel), 'utf8');
}
const indexHtml = readFile('index.html');
const SPLIT = ['content-masterclasses.js', 'content-citations.js', 'content-exercises.js'];
const SRC = indexHtml + '\n' + SPLIT.map(readFile).join('\n');
let whatsFreeMd = '';
try{ whatsFreeMd = readFile('planning/launch-copy/whats-free.md'); }catch(e){}
let commit = '';
try{
  const gitCwd = REF ? process.cwd() : SRC_DIR;
  commit = execFileSync('git', ['rev-parse', '--short', REF || 'HEAD'], {cwd: gitCwd, encoding: 'utf8'}).trim();
  // The working tree can differ from HEAD: say so, so the cover never names a
  // commit the text wasn't taken from.
  if(!REF && execFileSync('git', ['status', '--porcelain', '--', 'index.html', ...['content-masterclasses.js', 'content-citations.js', 'content-exercises.js']], {cwd: gitCwd, encoding: 'utf8'}).trim()) commit += ' + uncommitted changes';
}catch(e){}

const APP_VERSION = (/const APP_VERSION = '([^']+)'/.exec(indexHtml) || [])[1] || '?';
const APP_NAME = (/const APP_NAME = '([^']+)'/.exec(indexHtml) || [])[1] || 'Platestep';

// ------------------------------------------------------------- the sandbox
// Loads named consts/functions from the source into one vm context. A
// ReferenceError on load or on call pulls the missing name in by itself.
const ctx = vm.createContext({console, Math, Number, String, Object, Array, Set, Map, JSON, RegExp, Error});
const loaded = new Set();
function extractAny(name){
  try{ return extractFunction(SRC, name); }catch(e){}
  try{ return extractConst(SRC, name).replace(/^(\s*)const\s/, '$1var '); }catch(e){}
  const m = new RegExp(`^[ \\t]*let\\s+${name}\\s*=[^\\n]*;`, 'm').exec(SRC);
  if(m) return m[0].replace(/^(\s*)let\s/, '$1var ');
  return null;
}
function load(name){
  if(loaded.has(name)) return;
  const code = extractAny(name);
  if(code == null) throw new Error('Not found in source: ' + name);
  loaded.add(name);
  withDeps(() => vm.runInContext(code, ctx, {filename: name}));
  // typeof-guarded references never throw, so they'd silently take their
  // fallback branch; load every one the source can supply.
  const re = /typeof\s+(\w+)\s*[!=]==/g; let m;
  while((m = re.exec(code))){
    const dep = m[1];
    if(loaded.has(dep) || TYPEOF_SKIP.has(dep)) continue;
    if(extractAny(dep) != null) load(dep);
  }
}
// Runtime state the generator must NOT import (they'd change behaviour to a
// particular user's settings); the functions' own fallbacks are the defaults.
const TYPEOF_SKIP = new Set(['window', 'document', 'activeProgram', 'activeMedicalStyle', 'homeSwapPool', 'snapToLoadable']);
function withDeps(fn){
  for(let tries = 0; tries < 60; tries++){
    try{ return fn(); }
    catch(e){
      const m = /^(\w+) is not defined/.exec(e && e.message);
      if(!m || loaded.has(m[1])) throw e;
      load(m[1]);
    }
  }
  throw new Error('dependency resolution did not converge');
}
const get = name => { load(name); return vm.runInContext(name, ctx); };
const call = (name, ...args) => { load(name); return withDeps(() => ctx[name](...args)); };

// Stubs for the few runtime-only helpers the pure functions touch.
vm.runInContext(`var escapeHtml = s => String(s); var icon = () => '';`, ctx);
loaded.add('escapeHtml'); loaded.add('icon');

// -------------------------------------------------------------- the data
const MEDICAL_STYLES = get('MEDICAL_STYLES');
const USER_TEXT = get('USER_TEXT');
const STYLE_SOURCES = get('STYLE_SOURCES');
const PROGRAM_SOURCES = get('PROGRAM_SOURCES');
const exerciseInfo = get('exerciseInfo');
const RIR_TARGETS = get('RIR_TARGETS');
const DELOAD_CYCLE_WEEKS = get('DELOAD_CYCLE_WEEKS');
const VARIANTS = get('PROGRAM_DAY_COUNT_VARIANTS');

// `programs` holds the senior program; pull just that property out of the
// const by balanced-brace scan, so nothing else in the (huge) object matters.
function extractProgramProperty(key){
  const progSrc = extractConst(SRC, 'programs');
  const m = new RegExp(`\\n  ${key}: \\{`).exec(progSrc);
  if(!m) throw new Error('programs.' + key + ' not found');
  let i = m.index + m[0].length - 1, depth = 0, q = null;
  for(let j = i; j < progSrc.length; j++){
    const c = progSrc[j];
    if(q){ if(c === '\\'){ j++; continue; } if(c === q) q = null; continue; }
    if(c === '/' && progSrc[j + 1] === '/'){ j = progSrc.indexOf('\n', j); continue; }
    if(c === "'" || c === '"' || c === '`'){ q = c; continue; }
    if(c === '{') depth++;
    else if(c === '}'){ depth--; if(depth === 0) return vm.runInContext('(' + progSrc.slice(i, j + 1) + ')', ctx); }
  }
  throw new Error('unbalanced programs.' + key);
}
const SENIOR = extractProgramProperty('senior');
const MEDICAL_CONTAINER = extractProgramProperty('medical');

// HTML bits.
const textOfId = id => {
  const m = new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</`).exec(indexHtml);
  return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '(not found)';
};
// v3.811 (BL-134) moved the words into CLINICAL_ACK_TEXT (medical, senior);
// an older ref still has them in the sheet's markup.
const ACK_BUTTON = textOfId('clinicalAckOk');
const ACK_TEXT = /const CLINICAL_ACK_TEXT\b/.test(SRC) ? get('CLINICAL_ACK_TEXT')
  : {medical: {title: textOfId('clinicalAckTitle'), body: textOfId('clinicalAckBody')}};

// The workout-row caution strings for a resting region (template literals; placeholders named).
function cautionStrings(){
  const out = [];
  const re = /cautionHtml = `<div class="ex-caution[^"]*">\$\{icon\('[a-z]+'\)\} ([^`]*?)<\/div>`/g;
  let m;
  while((m = re.exec(SRC))){
    out.push(m[1].replace(/<button[^>]*>([^<]*)<\/button>/g, '[button: $1]')
      .replace(/\$\{regionBtns\}/g, '[the resting area]').replace(/\$\{areaWord\}/g, '[that area]')
      .replace(/\$\{swapHtml\}/g, ' [the suggested swap, if any]').replace(/\s+/g, ' ').trim());
  }
  return out;
}
const reliefNote = (/class="care-relief-note">([^<]*)</.exec(SRC) || [])[1] || '';
const reliefTitle = (/class="care-relief-title">([^<]*)</.exec(SRC) || [])[1] || '';
const careDisclaimer = (() => {
  const m = /class="care-disclaimer"[^>]*>([\s\S]*?)<\/(?:p|div)>/.exec(indexHtml);
  return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
})();

// What's free: built (#whatsFreeNote) or as specced in launch-copy.
function whatsFree(){
  const built = /id="whatsFreeNote"[^>]*>([\s\S]*?)<\/(?:p|div)>/.exec(indexHtml);
  if(built) return {status: 'built', text: built[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()};
  const sec = whatsFreeMd.split(/^## The paragraph.*$/m)[1] || '';
  const para = sec.split('\n').find(l => /^\S/.test(l) && !l.startsWith('>') && !l.startsWith('#')) || '';
  return {status: 'specced', text: para.trim()};
}
const WHATS_FREE = whatsFree();
const freeSentence = (WHATS_FREE.text.match(/[^.]*medically modified[^.]*\./i) || [''])[0].trim();

// ------------------------------------------------------- per-row rendering
const PAGEBREAK = '```{=openxml}\n<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:br w:type="page"/></w:r></w:p>\n```';
const md = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
function fmtSec(s){ if(!s) return '0 s'; return s % 60 === 0 ? `${s / 60} min` : (s > 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`); }

function dayRows(day, programKey, seenCues){
  // getDefaultRestSeconds / getRestReasonLabel read the global activeProgram
  // (clinicalRestKind, BL-129): set it to this program, as the app has it.
  ctx.activeProgram = programKey;
  const exs = day.exercises || [];
  const groups = call('exerciseGroups', exs);
  const deload = call('applyDeloadVolumeReduction', exs, programKey);
  const rows = [];
  exs.forEach((ex, i) => {
    const g = groups.find(gr => i >= gr.start && i < gr.start + gr.size);
    let rest;
    if(g && g.kind !== 'superset'){
      const last = i === g.start + g.size - 1;
      rest = (last ? `${fmtSec(g.roundRest)} after each round` : `${fmtSec(g.itemRest)} (move to next)`);
    } else {
      rest = `${fmtSec(call('getDefaultRestSeconds', ex))} (${call('getRestReasonLabel', ex)})`;
    }
    const rir = call('targetRirLabel', ex, programKey, false);
    const effort = rir ? `${rir.short} ("${rir.words}")` : 'No effort label';
    const info = exerciseInfo[ex.name];
    let cues;
    if(!info) cues = '(no exercise entry: no cues shown)';
    else if(seenCues.has(ex.name)) cues = `(cues as at ${seenCues.get(ex.name)})`;
    else { cues = (info.cues || []).map((c, n) => `${n + 1}. ${c}`).join(' '); seenCues.set(ex.name, `${day.label}`); }
    const load = ex.noWeight ? 'Bodyweight (no weight field)' : 'Weight field shown';
    rows.push({name: ex.name, sets: ex.sets, deload: deload[i].sets, rest, effort, cues, load,
      group: g && g.kind !== 'superset' && i === g.start ? call('roundGroupTagText', g) : null});
  });
  return rows;
}

// Questions put to the clinician in plain words. A value is one question or a
// list of them. Keys:
//   '<program>.<day id>'  printed under that day's table (BL-135: the code
//                          comment on these rows says they must not be settled
//                          "from a desk");
//   '<program>'           printed at the end of that program's section, after
//                          "How the app progresses";
//   'shared'              printed in section 0.4, for questions that span the
//                          programs.
// BL-209 (2026-12-25): the 15 questions from planning/reviews/
// exercise-audit-2026-12-24.md section 4, re-verified against v3.924.
const REVIEW_QUESTIONS = {
  'bariatricEarly.d6': 'Bird Dog and Dead Bug are included in weeks 0–12 as low-load stability drills, on the reading that the 8–12 week delay covers planks and sit-ups. Should they stay, move to Rebuilding, or be replaced (and with what)?',
  shared: [
    'No load progression. The app never progresses sets, reps or holds by itself on these programs (0.2), and most rows are bodyweight at 2 sets of 10–12 with "3–4 RIR". Is that the right ceiling for someone who stays on a program for months? Current guidance for most of these groups describes progressive moderate loading: ACSM 2026 for healthy adults; NSCA for older adults, 2–3 sets of 6–12 at 70–85% of one-rep max plus power work ([Fragala et al. 2019](https://doi.org/10.1519/JSC.0000000000003230)); ADA/ACSM for type 2 diabetes ([Kanaley et al. 2022](https://doi.org/10.1249/MSS.0000000000002800)); the UK osteoporosis consensus ([Brooke-Wavell et al. 2022](https://doi.org/10.1136/bjsports-2021-104634)). Should each program say when, and how, to move to a heavier version or to a standard program?',
    'Effort band. The app holds these programs to 3–4 reps in reserve (about RPE 6–7). The Senior program\'s own citation of ACSM 2026 (in its source list, not printed in this document) reads "stopping 2-3 reps short". Is 3–4 the intended band for every one of these groups, or only some?',
    'Library cues. Two exercise cues used by these programs call the movement safe. Is this wording acceptable as written? Isometric Shoulder Hold: "typically the safest way to keep a joint loaded early in a rehab timeline". Pelvic Tilt: "One of the gentlest possible ways to reintroduce safe lower back movement".',
  ],
  senior: [
    'The overview says "power matters more than strength for fall risk as we age". Its source (Araújo et al. 2025, Mayo Clin Proc) is an observational study of power and death, not falls. Is that sentence acceptable?',
    'Balance and functional work totals about 2 days a week. The Cochrane review found falls reductions with balance and functional exercise, with the largest effects at about 3 hours a week ([Sherrington et al. 2019](https://doi.org/10.1002/14651858.CD012424.pub2)). Is the dose enough for the "fall-prevention" claim in the short description?',
  ],
  osteoporosis: 'The program has no impact loading beyond walking. The UK consensus recommends moderate impact for most people without vertebral fractures, plus progressive resistance 2–3 days a week ([Brooke-Wavell et al. 2022](https://doi.org/10.1136/bjsports-2021-104634)). Should impact work appear, offered only to people with no vertebral fracture?',
  hypertension: 'The isometric Wall Squat runs 3 days a week (Days 2, 5 and 6), and the program says isometric holds lowered resting blood pressure the most, from the 2023 network meta-analysis ([Edwards et al. 2023](https://bjsm.bmj.com/content/57/20/1317)). A 2026 BJSM network meta-analysis of 24-hour blood pressure found the isometric evidence more limited, and combined and aerobic training more consistent (Mallmann Schneider et al. 2026, [press summary](https://bmjgroup.com/combined-exercise-and-hiit-linked-to-significant-falls-in-blood-pressure-over-24-h/)). Keep it as is, or reword the "lowered it the most" framing?',
  'rehabAchilles.d2': 'This day is titled "Mobility & Isometric Loading" and its note says isometric holds "calm acute pain while still loading the tendon", but it has no isometric exercise: only Ankle Circles and Calf Stretch. The app\'s library has "Isometric Calf Hold (wall-supported)". The evidence for immediate pain relief from isometrics in Achilles tendinopathy is also doubtful: a 2020 review found isometrics no better than isotonic exercise ([BMJ Open SEM 2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7406028/)), and an Achilles trial found no immediate pain relief ([2020 trial](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7496962/)). Should the note change, or should the isometric hold be programmed?',
  rehabAchilles: 'Should the pain rule be numeric, for example the pain-monitoring model\'s "up to 5/10 during, settled by next morning"? The caution box currently says "Some discomfort during the exercise is expected; sharp or worsening pain isn\'t." And does the 2024 Achilles guideline ([Chimenti et al. 2024](https://doi.org/10.2519/jospt.2024.0302)) support the Calf Stretch cue "Tight calves are linked to Achilles pain"?',
  'rehabAcl.d4': [
    'Leg Curl 3×10 (light) is prescribed for "post-surgical or non-surgical", with no note about graft type. After a hamstring-graft reconstruction, resisted knee flexion is often delayed. Should there be a graft caution?',
    'The note sets a quad benchmark ("60%+ of the other leg"), but the week has no loaded quad exercise beyond quad sets and straight-leg raises: no knee extension in a protected range, and no squat or leg press. The ACL evidence update stresses both ([van Melick et al. 2016](https://doi.org/10.1136/bjsports-2015-095898)). Is something missing for the later phase?',
  ],
  rehabAcl: 'Is "reinjured at nearly seven times the rate" acceptable? It comes from Grindem 2016\'s raw rates (38.2% vs 5.6%), not an adjusted ratio.',
  'rehabShoulder.d4': 'This note says "Rotator cuff work paired with scapular stabilization consistently outperforms rotator cuff work alone". Is "consistently" supported? And should the program name move from "Impingement" to "rotator cuff related shoulder pain" ([Lewis 2016](https://doi.org/10.1016/j.math.2016.03.009))?',
  'rehabLowerback.d2': 'The program is stabilization-only (McGill): its overview reads "Stabilization before movement ... rather than stretching into the painful area", and this note says "Weak or under-active glutes are a common, often-overlooked contributor to lower back strain". Current reviews find no exercise type clearly better than another for chronic low back pain ([Hayden et al. 2021, Cochrane](https://doi.org/10.1002/14651858.CD009790.pub2)), and motor-control exercise no better than general exercise ([Saragiotto et al. 2016, Cochrane](https://doi.org/10.1002/14651858.CD012004)). Are the framing and the glute claim acceptable?',
  'postpartum.d7': 'This note says "This program avoids crunches and sit-ups throughout", but Day 5 programs a McGill Curl-up, a partial curl-up. Is the curl-up intended, and does the note need to say so?',
};
const questionsFor = key => [].concat(REVIEW_QUESTIONS[key] || []);
const askAll = (key, c) => questionsFor(key).forEach(q => { P('> **Question for the reviewing clinician.** ' + q); if(c) c.questions = (c.questions || 0) + 1; });

// ----------------------------------------------------------- the document
const L = [];
const P = (...s) => L.push(...s, '');
const counts = {};

const SPECIALTY = [
  {title: 'Part A. Musculoskeletal: injury rehabilitation', short: 'A. Musculoskeletal rehab', keys: ['rehabGeneral', 'rehabShoulder', 'rehabAcl', 'rehabAchilles', 'rehabLowerback']},
  {title: 'Part B. Musculoskeletal: bone health and older adults', short: 'B. Bone and older adults', keys: ['osteoporosis', 'senior']},
  {title: 'Part C. Pregnancy and postpartum', short: 'C. Pregnancy, postpartum', keys: ['prenatal', 'postpartum']},
  {title: 'Part D. Bariatric surgery recovery', short: 'D. Bariatric', keys: ['bariatricEarly', 'bariatricRebuilding']},
  {title: 'Part E. Metabolic and cardiac conditions', short: 'E. Metabolic, cardiac', keys: ['obesity', 'hypertension', 'diabetes']},
];
const allKeys = SPECIALTY.flatMap(s => s.keys);
const missing = Object.keys(MEDICAL_STYLES).filter(k => !allKeys.includes(k));
if(missing.length) throw new Error('MEDICAL_STYLES keys not placed in a Part: ' + missing.join(', '));

const progOf = k => k === 'senior' ? SENIOR : MEDICAL_STYLES[k];
const programKeyOf = k => k === 'senior' ? 'senior' : 'medical';
let secNo = 0;
const secNum = {};
allKeys.forEach(k => { secNum[k] = ++secNo; });
const S = k => `${secNum[k]}`;

const frozen = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date()); // local date, not UTC

// ---- Cover (kept to one landscape page: tight lists, one contents table)
P(`# ${APP_NAME}: clinical content for review`);
P(`**For the reviewing clinician.** App version **${APP_VERSION}**${commit ? ` (commit \`${commit}\`)` : ''}, text frozen ${frozen}. A script generated everything below directly from the app's source code, so what you read is what users see.`);
L.push(`**What the app is.** ${APP_NAME} is a workout-logging phone app: users pick a weekly program, log each set, and get the next session's numbers suggested. It has thirteen "medically modified" programs and Senior Strength & Balance; these fourteen are what you are asked to review. **What it does not do:** it does not diagnose, assess or estimate healing timelines, and cannot detect symptoms or know whether a user has been cleared. The first time a user picks a medically modified program, a one-time screen tells them to get their care team's clearance first (0.1), and each program shows a "Before you start" caution box. On these programs the app never adds sets, reps, rounds or harder variations by itself, caps effort at about RPE 7, and suggests heavier loads only in the smallest step after two comfortable sessions (0.2).`, '');
L.push(`**You are asked to approve** sections 0-${secNo}: each program's exercises, doses, notes, cautions and progression, and the shared text in section 0. **Out of scope:** the general programs, tips, nutrition, cycle advice and AI features; the "What this is based on" lines are context only. The **Appendix** (Care's injury content) is outside the agreed scope and optional.`, '');
L.push('**How to mark changes.** In Word, use Track Changes or comments (edits are copied into the app word for word); on paper, mark up the page. Tick one box per section, here or at the end of each section. **"Outside my specialty"** means you have not reviewed that section. Initials: ______ Date: ________', '');
L.push('| No. | Part | Program | Approved | With changes | Not approved | Outside my specialty |', '|----|--------------|------------------------------|:------:|:------:|:------:|:------:|');
L.push('| 0 | Shared | Acknowledgement, progression limits, "What\'s free", shared questions | ☐ | ☐ | ☐ | ☐ |');
SPECIALTY.forEach(part => part.keys.forEach(k => L.push(`| ${S(k)} | ${part.short} | ${md(progOf(k).label)} | ☐ | ☐ | ☐ | ☐ |`)));
L.push('| App. | Optional | Care injury content (outside agreed scope) | ☐ | ☐ | ☐ | ☐ |', '');
P(PAGEBREAK);

// ---- How to read a section
P('## How to read each section');
P('- **Who it is for / Overview / Intro:** the text shown when the program is selected. "Before you start" is the program\'s caution box. "What this is based on" is a collapsed line the user can open.');
P('- **Day tables.** *Sets × reps or time* is exactly as written in the app ("2×10" = 2 sets of 10; "/side" = each side). *Every 5th week* is the same row in the app\'s scheduled lighter week (see 0.2). *Rest* is the rest timer the app starts after each set, with the label it shows; rows done "in rounds" show the round rest instead. *Effort* is the reps-in-reserve label shown on the row ("3-4 RIR" = stop 3-4 reps before you could not do another); "No effort label" means none is shown (holds, cardio, mobility, breathing, core). *Cues* are the coaching points shown when the user opens the exercise, numbered as the app lists them; each exercise\'s cues are printed in full the first time it appears in a program.');
P('- **Day notes** appear above the day\'s exercises in the app and are printed above each table.');


// ---- Section 0
P('# 0. Shared clinical text');
P('## 0.1 The one-time care-team acknowledgement (BIZ-15)');
P(`Shown once, the first time a user chooses any medically modified program. After "${ACK_BUTTON}" it never shows again, for that or any other medically modified program.`);
P(`> **${ACK_TEXT.medical.title}**`, '>', `> ${ACK_TEXT.medical.body}`, '>', `> [ ${ACK_BUTTON} ]`);
if(ACK_TEXT.senior){
  P(`Senior Strength & Balance has its own one-time note (BL-134), shown the first time it is chosen, and once on the next app open for anyone already on it. Agreeing to the medically modified note does not cover it, and the other way round.`);
  P(`> **${ACK_TEXT.senior.title}**`, '>', `> ${ACK_TEXT.senior.body}`, '>', `> [ ${ACK_BUTTON} ]`);
} else {
  P('It is **not** shown for Senior Strength & Balance.');
}
P('The menu entry that holds the thirteen programs reads:');
P(`> **${MEDICAL_CONTAINER.label}.** ${MEDICAL_CONTAINER.short}`, '>', `> ${MEDICAL_CONTAINER.overview}`);
P('On these programs the app also removes its form-video search link (an unfiltered web search) and its share features.');

P('## 0.2 How the app progresses these programs (and where it will not)');
const rpeCap = call('rpeTargetFor', 1, false, 'medical', 'push');
const rpeSenior = call('rpeTargetFor', 1, false, 'senior', 'push');
const rpeDeload = call('rpeTargetFor', 5, true, 'medical', 'push');
const repNull = call('suggestRepProgression', [], {name: 'Bird Dog', sets: '2×6/side'}, 'medical') === null
  && call('suggestRepProgression', [], {name: 'Bird Dog', sets: '2×6/side'}, 'senior') === null;
const grpNull = call('groupProgression', {kind: 'circuit', rounds: 2}, [{ex: {sets: '2×12'}, log: []}], 'medical') === null;
P('These rules are enforced in code and apply to every program in this document (the thirteen medically modified programs and Senior Strength & Balance). They were checked by calling the app\'s own functions when this document was generated.');
P(`1. **No automatic extra volume.** The app never adds sets, reps, hold time, rounds or a harder exercise variation on these programs (the general programs do). Checked: rep/hold progression returns nothing (${repNull ? 'confirmed' : 'NOT CONFIRMED'}); "add a round" returns nothing (${grpNull ? 'confirmed' : 'NOT CONFIRMED'}). A user can still edit their own plan by hand.`);
P(`2. **Effort cap.** Where an effort label is shown it is "${RIR_TARGETS.clinical.short}" ("${RIR_TARGETS.clinical.words}"). In the optional effort-based (RPE) load mode the target is capped at RPE ${rpeCap} (medically modified) and RPE ${rpeSenior} (Senior); in the lighter week it is RPE ${rpeDeload}. Drop sets are not offered on these programs.`);
P('3. **Load increases (only on rows with a weight field).** The app suggests a heavier weight only after **two sessions at the same weight with every set at the top of the rep range, both logged at RPE 7 or easier**, and then only by the **smallest step** the equipment allows (two of the smallest plates on a barbell, one dumbbell increment on dumbbells). On cables and machines it names no number ("try the smallest step your machine allows"). If no effort was logged, it asks rather than prescribes: "If both sessions felt comfortable, try the smallest jump." In RPE mode the load may rise by at most that same one step per session (BL-69).');
P('4. **Load decreases.** If reps fall below the bottom of the range at the same or a heavier weight, the next session\'s suggested weight drops by 7.5%.');
P(`5. **The lighter week.** As in every program, every ${DELOAD_CYCLE_WEEKS}th week the user trains is a scheduled lighter week: set counts are cut to about 55% (3 sets become 2, 2 become 1, 4 become 2), suggested loads drop, and the effort label reads "${RIR_TARGETS.deload.short}". Timed work written in minutes (walks) is unchanged on the medically modified programs. The "Every 5th week" column shows the result for each row.`);
P('6. **Everything is a suggestion.** Suggested weights appear as faint placeholder text the user has to accept; nothing is entered automatically.');

P('## 0.3 The public sentence naming these programs ("What\'s free", BIZ-18)');
P(WHATS_FREE.status === 'built'
  ? 'As built in the app\'s Settings note. The sentence for your review is in bold:'
  : 'Not yet in the app; this is the specified text (planning/launch-copy/whats-free.md), which will appear in Settings, the README, the landing page and store listings. The sentence for your review is in bold; the rest is context:');
P('> ' + WHATS_FREE.text.replace(freeSentence, `**${freeSentence}**`));
P('Question for you: is it acceptable to describe these as "medically modified" programs in public copy?');
P('## 0.4 Questions that span these programs');
askAll('shared');
approvalBox('0');

// ---- Program sections
function approvalBox(label, last){
  // A table, so Word users can type straight into the cells.
  P(`### Decision for section ${label}`);
  L.push('| | |', '|------------------|------------------------------------------------------------------|',
    '| **Decision** (tick one) | ☐ Approved    ☐ Approved with changes    ☐ Not approved    ☐ Outside my specialty |',
    '| **Comments** | \u00a0 |', '| | \u00a0 |', '| | \u00a0 |',
    '| **Initials and date** | \u00a0 |', '');
  if(!last) P(PAGEBREAK);
}

function programSection(k){
  const prog = progOf(k);
  const pk = programKeyOf(k);
  const u = USER_TEXT[k] || {};
  const src = (k === 'senior' ? PROGRAM_SOURCES : STYLE_SOURCES)[k] || {};
  const c = counts[k] = {days: 0, training: 0, rest: 0, rows: 0, notes: 0, cautions: 0, weighted: 0};
  P(`## ${S(k)}. ${prog.label}`);
  if(k !== 'senior') P(`*Menu group: ${prog.group}. Selected under "${MEDICAL_CONTAINER.label}".*`);
  P(`**Who it is for (short description):** ${prog.short}`);
  P(`**Overview:** ${prog.overview}`);
  if(src.intro) P(`**Intro ("About this ${k === 'senior' ? 'program' : 'style'}"):** ${src.intro}`);
  if(u.limits){ P(`**Before you start (caution box):** ${u.limits}`); c.cautions++; }
  if(u.basis) P(`**What this is based on (collapsed):** ${u.basis}`);
  const seen = new Map();
  Object.keys(prog.days).forEach(id => {
    const d = prog.days[id];
    c.days++;
    P(`### ${d.label}: ${d.sub}${d.duration ? ` (${d.duration})` : ''}${d.rest ? ' (rest day)' : ''}`);
    if(d.note){ P(`*Day note:* ${d.note}`); c.notes++; }
    if(!d.exercises || !d.exercises.length){ c.rest++; askAll(k + '.' + id, c); return; } // BL-209: a rest day's note can carry a question
    c.training++;
    const rows = dayRows(d, pk, seen);
    rows.forEach(r => {
      if(r.group) L.push(`*Done in rounds: ${r.group}.*`, '');
    });
    L.push('| Exercise | Sets × reps or time | Every 5th week | Rest | Effort | Cues shown in the app |', '|--------------|------------|----------|------------|-----------|----------------------------------------|');
    rows.forEach(r => {
      c.rows++; if(!/no weight field/.test(r.load)) c.weighted++;
      L.push(`| ${md(r.name)}${/no weight/.test(r.load) ? '' : ' *(weight field)*'} | ${md(r.sets)} | ${md(r.deload === r.sets ? 'same' : r.deload)} | ${md(r.rest)} | ${md(r.effort)} | ${md(r.cues)} |`);
    });
    L.push('');
    askAll(k + '.' + id, c);
  });
  // Progression, specific to this program
  P(`### How the app progresses ${prog.label}`);
  const weighted = [...new Set(Object.values(prog.days).flatMap(d => (d.exercises || []).filter(e => !e.noWeight).map(e => e.name)))];
  P(`- Sets, reps, holds, rounds: **never increased automatically** (section 0.2, rule 1). Every ${DELOAD_CYCLE_WEEKS}th trained week is lighter (rule 5).`);
  P(weighted.length
    ? `- Rows with a weight field, where the two-comfortable-sessions, smallest-step rule (rule 3) applies: **${weighted.join(', ')}**.`
    : '- No row has a weight field, so the app never suggests a load for this program.');
  const progNotes = Object.values(prog.days).map(d => d.note).filter(n => n && /progress|add(ed)? (resistance|load)|heavier|load later|when and how to add/i.test(n));
  if(progNotes.length) P('- What the program\'s own notes tell the user about progressing: ' + progNotes.map(n => `"${n}"`).join(' '));
  if(questionsFor(k).length){ P(`### Questions on ${prog.label}`); askAll(k, c); }
  if(k === 'senior') seniorVariants();
  approvalBox(S(k));
}

function seniorVariants(){
  P('### Senior: the same program at other days-per-week settings');
  P('Users can choose how many days a week they train. The table above is the default (5 training days). The other settings re-arrange the same days; an exercise or dose that does not appear in the default plan is marked **(differs)**.');
  const base = new Map(); // exercise name -> every set string the default plan uses for it
  Object.values(SENIOR.days).forEach(d => (d.exercises || []).forEach(e => { if(!base.has(e.name)) base.set(e.name, new Set()); base.get(e.name).add(e.sets); }));
  Object.keys(VARIANTS.senior).forEach(n => {
    const v = VARIANTS.senior[n];
    const train = Object.values(v.days).filter(d => d.exercises && d.exercises.length);
    P(`**${n} day${n === '1' ? '' : 's'} a week.** ${v.overview}`);
    L.push('| Day | Session | Exercises (sets × reps or time) |', '|------|----------|--------------------------------------------|');
    train.forEach(d => {
      const list = d.exercises.map(e => {
        const differs = !(base.get(e.name) && base.get(e.name).has(e.sets));
        return `${e.name} ${e.sets}${differs ? ' **(differs)**' : ''}${e.group ? ` [in rounds, ${e.group.roundRest} s between rounds]` : ''}`;
      }).join('; ');
      L.push(`| ${d.label} | ${md(d.sub)} | ${md(list)} |`);
    });
    L.push('');
  });
}

SPECIALTY.forEach(part => {
  P(`# ${part.title}`);
  part.keys.forEach(programSection);
});

// ---- Appendix
P('# Appendix (optional; outside the agreed scope): Care\'s injury-region content');
P('*This is not part of what you were asked to approve. It is included because it is orthopedic. Skip it if you prefer.*');
P('In the app\'s Care tab a user can log pain check-ins and mark a body area as "resting". The app then (a) offers gentle movements for that area, and (b) flags any exercise in their program that loads it, with a suggested swap where one fits. It does not diagnose.');
if(careDisclaimer) P(`**Care's standing disclaimer:** ${careDisclaimer}`);
P('## A.1 Gentle movements offered per resting area');
P(`Shown under "${reliefTitle}" with the first cue of each, then: "${reliefNote}"`);
const REGION_RELIEF = get('REGION_RELIEF');
L.push('| Area | Movement | First cue (as shown) |', '|--------|----------|----------------------------------|');
let reliefCount = 0;
Object.keys(REGION_RELIEF).forEach(r => REGION_RELIEF[r].forEach(n => { reliefCount++; L.push(`| ${md(r)} | ${md(n)} | ${md(exerciseInfo[n] ? exerciseInfo[n].cues[0] : '(no entry: not shown)')} |`); }));
L.push('');
P('## A.2 The warning on an exercise that loads a resting area');
cautionStrings().forEach(s => P(`> ${s}`));
P('The first wording is used when the exercise is itself one of that area\'s gentle movements in A.1; otherwise the second.');
P('## A.3 Which areas each kind of exercise loads');
const CATEGORY_TO_REGIONS = get('CATEGORY_TO_REGIONS');
const OVERRIDE = get('EXERCISE_REGION_OVERRIDE');
L.push('| Exercise category | Areas it flags |', '|---|---|');
Object.keys(CATEGORY_TO_REGIONS).forEach(cat => L.push(`| ${md(cat)} | ${md(CATEGORY_TO_REGIONS[cat].join(', '))} |`));
L.push('');
P('Named exercises that override their category (BL-121 and earlier):');
L.push('| Exercise | Areas it flags |', '|---|---|');
Object.keys(OVERRIDE).forEach(n => L.push(`| ${md(n)} | ${md(OVERRIDE[n].join(', '))} |`));
L.push('');
P('## A.4 Suggested swaps');
const SUB = get('SUBSTITUTION_MAP');
P('By category (the first alternative that is not the exercise itself is offered, with the reason):');
L.push('| Category | Alternatives, in order | Reason shown |', '|---|---|---|');
Object.keys(SUB).forEach(cat => L.push(`| ${md(cat)} | ${md(SUB[cat].alts.join(', '))} | ${md(SUB[cat].why)} |`));
L.push('');
P('Named exercises with their own swap ("none" = no single swap fits; the exercise is still flagged):');
const SOV = get('EXERCISE_SUBSTITUTE_OVERRIDE');
L.push('| Exercise | Swap offered | Reason shown | Only when the resting areas are within |', '|---|---|---|---|');
Object.keys(SOV).forEach(n => {
  const v = SOV[n];
  if(!v){ L.push(`| ${md(n)} | none | | |`); return; }
  (Array.isArray(v) ? v : [v]).forEach((o, j) => L.push(`| ${j ? '' : md(n)} | ${md(o.name)} | ${md(o.why)} | ${md(o.for.join(', '))} |`));
});
L.push('');
counts.appendix = {relief: reliefCount, categories: Object.keys(CATEGORY_TO_REGIONS).length, overrides: Object.keys(OVERRIDE).length, swapCategories: Object.keys(SUB).length, swapOverrides: Object.keys(SOV).length};
P(`*Generated by build-clinical-review.js from ${APP_NAME} ${APP_VERSION}${commit ? ` (${commit})` : ''} on ${frozen}.*`);
approvalBox('Appendix', true);


// Keep each approval box on one page (pandoc has no keep-together for tables).
function keepApprovalBoxesTogether(docx){
  const py = `
import sys, zipfile, re, shutil
src = sys.argv[1]; tmp = src + '.tmp'
zin = zipfile.ZipFile(src)
with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == 'word/document.xml':
            xml = data.decode('utf8')
            def fix(m):
                t = m.group(0)
                if 'Initials and date' not in t: return t
                # One trPr / pPr per element, children in schema order:
                # cantSplit before tblHeader; keepNext right after pStyle.
                def row(r):
                    if r.group(1) is None: return '<w:tr><w:trPr><w:cantSplit/></w:trPr>'
                    return '<w:tr><w:trPr><w:cantSplit/>'
                t = re.sub(r'<w:tr>(<w:trPr>)?', row, t)
                def para(r):
                    ppr = r.group(1)
                    if ppr is None: return '<w:p><w:pPr><w:keepNext/></w:pPr>'
                    if '<w:keepNext/>' in ppr: return r.group(0)
                    if re.search(r'<w:pStyle [^>]*/>', ppr): ppr = re.sub(r'(<w:pStyle [^>]*/>)', r'\\g<1><w:keepNext/>', ppr, count=1)
                    else: ppr = ppr.replace('<w:pPr>', '<w:pPr><w:keepNext/>', 1)
                    return '<w:p>' + ppr
                t = re.sub(r'<w:p>(<w:pPr>.*?</w:pPr>)?', para, t, flags=re.S)
                return t
            xml = re.sub(r'<w:tbl>.*?</w:tbl>', fix, xml, flags=re.S)
            data = xml.encode('utf8')
        if not item.filename.endswith('/'):
            zout.writestr(item, data)
shutil.move(tmp, src)
`;
  execFileSync('python3', ['-c', py, docx]);
}

// ------------------------------------------------------------------ write
fs.mkdirSync(OUT_DIR, {recursive: true});
const mdPath = path.join(OUT_DIR, 'clinical-review.md');
fs.writeFileSync(mdPath, L.join('\n'));
console.log('wrote', mdPath);
fs.writeFileSync(path.join(OUT_DIR, 'clinical-review.counts.json'), JSON.stringify(counts, null, 2));

const has = cmd => { try{ execFileSync('which', [cmd], {stdio: 'ignore'}); return true; }catch(e){ return false; } };
const unplaced = Object.keys(REVIEW_QUESTIONS).filter(k => questionsFor(k).some(q => L.filter(l => l === '> **Question for the reviewing clinician.** ' + q).length !== 1));
if(unplaced.length) throw new Error('REVIEW_QUESTIONS not placed exactly once (no such program, day or section): ' + unplaced.join(', '));
if(CHECK){
  console.log('check: ' + allKeys.length + ' programs, ' + Object.values(counts).reduce((n, c) => n + (c.rows || 0), 0) + ' exercise rows');
} else if(!flag('--no-docx') && has('pandoc')){
  const docx = path.join(OUT_DIR, 'clinical-review.docx');
  const ref = path.join(__dirname, 'reference.docx');
  const args = [mdPath, '-f', 'markdown+pipe_tables', '-o', docx];
  if(fs.existsSync(ref)) args.push('--reference-doc', ref);
  execFileSync('pandoc', args);
  keepApprovalBoxesTogether(docx);
  console.log('wrote', docx);
  if(!flag('--no-pdf') && (has('soffice') || has('libreoffice'))){
    execFileSync(has('soffice') ? 'soffice' : 'libreoffice', ['--headless', '--convert-to', 'pdf', '--outdir', OUT_DIR, docx], {stdio: 'ignore'});
    console.log('wrote', path.join(OUT_DIR, 'clinical-review.pdf'));
  }
}
