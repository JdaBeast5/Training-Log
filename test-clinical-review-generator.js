'use strict';
// BL-137 (2026-12-14): the clinical-review generator lives in tools/clinical/.
// The real script runs in --check mode against the working tree (no pandoc
// needed); the test reads its Markdown and compares it with the real
// MEDICAL_STYLES and programs.senior, counted from the objects themselves.
//   1. One section per MEDICAL_STYLES key plus Senior; the day tables' row
//      count equals the source's.
//   2. Every section has an approval table with "Outside my specialty", and
//      the cover's contents table has that column.
//   3. BL-135's question sits under section 10 (Bariatric Early), Day 6.
//   4. Sabotage: drop a key from the Parts list, and --check exits non-zero.
//   BL-209: the audit's 15 clinician questions each sit once under their
//   program and day (or in 0.4 when they span the programs); a question keyed
//   to a day that doesn't exist stops --check.
// Also: both one-time notes (BL-134) are printed from the app's own text.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-clinical-review-generator.js');
const ROOT = __dirname;
const SCRIPT = path.join(ROOT, 'tools/clinical/build-clinical-review.js');

function generate(script = SCRIPT){
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'clinical-review-'));
  const r = spawnSync(process.execPath, [script, '--check', '--out', out], {cwd: ROOT, encoding: 'utf8'});
  const mdPath = path.join(out, 'clinical-review.md');
  const md = fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8') : '';
  fs.rmSync(out, {recursive: true, force: true});
  return {status: r.status, stdout: r.stdout, stderr: r.stderr, md};
}
let cached = null;
const doc = () => cached || (cached = generate());

const [source] = runSandbox([extractConst(src, 'MEDICAL_STYLES'), extractConst(src, 'programs'), ...['CLINICAL_ACK_KEY', 'SENIOR_ACK_KEY', 'CLINICAL_ACK_TEXT'].map(c => extractConst(src, c))], `
  const rows = p => Object.values(p.days).reduce((n, d) => n + ((d.exercises || []).length), 0);
  const keys = Object.keys(MEDICAL_STYLES);
  __capture.push({keys, labels: keys.map(k => MEDICAL_STYLES[k].label).concat(programs.senior.label),
    earlyLabel: MEDICAL_STYLES.bariatricEarly.label,
    rows: keys.reduce((n, k) => n + rows(MEDICAL_STYLES[k]), 0) + rows(programs.senior),
    ack: CLINICAL_ACK_TEXT});`);

// Each day table: its header line, then '|' rows until a blank line.
function tableRows(md){
  const lines = md.split('\n');
  let n = 0;
  lines.forEach((l, i) => {
    if(!l.startsWith('| Exercise | Sets × reps or time |')) return;
    for(let j = i + 2; j < lines.length && lines[j].startsWith('|'); j++) n++;
  });
  return n;
}
function sections(md){
  // "## <n>. <label>" headings, each up to the next "## " or "# " heading.
  const out = [];
  const re = /^## (\d+)\. (.+)$/gm; let m;
  while((m = re.exec(md))){
    const rest = md.slice(m.index + m[0].length);
    const end = rest.search(/^#{1,2} /m);
    out.push({no: +m[1], label: m[2], body: end < 0 ? rest : rest.slice(0, end)});
  }
  return out;
}

test('runs from the repo root in --check mode and exits 0', (assert)=>{
  const r = doc();
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /check: 14 programs, \d+ exercise rows/);
  assert.ok(r.md.length > 10000, 'anchor: a real document');
});

test('criterion 1: one section per MEDICAL_STYLES key plus Senior, and as many exercise rows as the source has', (assert)=>{
  assert.strictEqual(source.keys.length, 13, 'anchor: 13 medically modified programs');
  const secs = sections(doc().md);
  assert.strictEqual(secs.length, 14);
  assert.deepStrictEqual(secs.map(s => s.label).sort(), source.labels.slice().sort());
  assert.ok(source.rows >= 200, 'anchor: ' + source.rows + ' rows in the source');
  assert.strictEqual(tableRows(doc().md), source.rows);
});

test('criterion 2: every section has an approval table with "Outside my specialty", and so does the cover\'s contents', (assert)=>{
  const md = doc().md;
  // Each approval box is "### Decision for section <n>"; it sits inside its section.
  for(const s of sections(md)){
    assert.ok(new RegExp('^### Decision for section ' + s.no + '$', 'm').test(md), 'section ' + s.no + ' has its box');
  }
  const boxes = md.split('### Decision for section ').slice(1);
  assert.strictEqual(boxes.length, 16, 'sections 0-14 and the appendix');
  for(const b of boxes) assert.ok(b.split('\n').slice(0, 6).join('\n').includes('☐ Outside my specialty'), b.split('\n')[0]);
  const cover = md.slice(0, md.indexOf('## How to read each section'));
  assert.match(cover, /^\| No\. \| Part \| Program \| Approved \| With changes \| Not approved \| Outside my specialty \|$/m);
  assert.strictEqual((cover.match(/^\| (\d+|App\.) \|/gm) || []).length, 16, 'one contents row per section and the appendix');
});

test('criterion 3: BL-135\'s question is under section 10 (Bariatric Early), Day 6', (assert)=>{
  const s10 = sections(doc().md).find(s => s.no === 10);
  assert.strictEqual(s10.label, source.earlyLabel, 'anchor: section 10 is Bariatric Early Recovery');
  const d6 = s10.body.indexOf('\n### Day 6'), d7 = s10.body.indexOf('\n### Day 7');
  const q = s10.body.indexOf('> **Question for the reviewing clinician.** Bird Dog and Dead Bug are included in weeks 0–12');
  assert.ok(d6 > 0 && q > d6 && (d7 < 0 || q < d7), `question at ${q}, Day 6 at ${d6}, Day 7 at ${d7}`);
  assert.strictEqual((doc().md.match(/Question for the reviewing clinician\.\*\* Bird Dog and Dead Bug/g) || []).length, 1, 'asked once');
});

test('BL-134: section 0.1 prints both one-time notes from the app\'s own text', (assert)=>{
  const s01 = doc().md.split('## 0.1 ')[1].split('## 0.2 ')[0];
  for(const k of ['medical', 'senior']){
    assert.ok(s01.includes('> **' + source.ack[k].title + '**'), k + ' title');
    assert.ok(s01.includes('> ' + source.ack[k].body), k + ' body');
  }
  assert.ok(!/not\*\* shown for Senior/.test(s01), 'no longer says Senior has none');
});

// Review fix: the Rest column is what the app shows on these programs
// (BL-129's clinical rests), not the general programs' hypertrophy timers.
// Sabotage: drop the generator's ctx.activeProgram line, and this fails.
test('the Rest column shows the clinical rests the app uses on these programs', (assert)=>{
  const rests = doc().md.split('\n').filter(l => /^\| /.test(l) && / \| (?:\d+ min )?\d+ s \(|\| \d+ min \(/.test(l));
  assert.ok(rests.length >= 150, 'anchor: ' + rests.length + ' rows with a rest');
  assert.strictEqual(rests.filter(l => /Hypertrophy|Strength ·/.test(l)).length, 0, rests.find(l => /Hypertrophy|Strength ·/.test(l)));
  assert.ok(rests.some(l => /Steady pace/.test(l)) && rests.some(l => /Easy reset/.test(l)), 'both clinical labels appear');
});

test('criterion 4 (sabotage): drop a key from the Parts list, and --check exits non-zero naming it', (assert)=>{
  const body = fs.readFileSync(SCRIPT, 'utf8');
  const cut = "keys: ['prenatal', 'postpartum']";
  assert.strictEqual(body.split(cut).length - 1, 1, 'anchor: one patch site');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clinical-sab-'));
  const copy = path.join(dir, 'build-clinical-review.js');
  fs.writeFileSync(copy, body.replace(cut, "keys: ['prenatal']"));
  const r = generate(copy);
  fs.rmSync(dir, {recursive: true, force: true});
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /not placed in a Part: postpartum/);
});


// BL-209: where each of the audit's 15 questions must sit. [section key, day heading or null, opening words]
const BL209 = [
  ['shared', null, 'No load progression.'],
  ['shared', null, 'Effort band.'],
  ['shared', null, 'Library cues.'],
  ['senior', null, 'The overview says "power matters more than strength'],
  ['senior', null, 'Balance and functional work totals about 2 days'],
  ['osteoporosis', null, 'The program has no impact loading'],
  ['hypertension', null, 'The isometric Wall Squat runs 3 days a week'],
  ['rehabAchilles', 'Day 2', 'This day is titled "Mobility & Isometric Loading"'],
  ['rehabAchilles', null, 'Should the pain rule be numeric'],
  ['rehabAcl', 'Day 4', 'Leg Curl 3×10 (light) is prescribed'],
  ['rehabAcl', 'Day 4', 'The note sets a quad benchmark'],
  ['rehabAcl', null, 'Is "reinjured at nearly seven times the rate" acceptable?'],
  ['rehabShoulder', 'Day 4', 'This note says "Rotator cuff work paired with scapular stabilization consistently'],
  ['rehabLowerback', 'Day 2', 'The program is stabilization-only (McGill)'],
  ['postpartum', 'Day 7', 'This note says "This program avoids crunches and sit-ups throughout"'],
];
const [labels209] = runSandbox([extractConst(src, 'MEDICAL_STYLES'), extractConst(src, 'programs')], `
  __capture.push(Object.fromEntries(Object.keys(MEDICAL_STYLES).map(k => [k, MEDICAL_STYLES[k].label]).concat([['senior', programs.senior.label]])));`);

test('BL-209: the 15 audit questions each sit once, under their program and day (or in 0.4)', (assert)=>{
  const md = doc().md;
  assert.strictEqual(BL209.length, 15, 'anchor: 15 questions');
  assert.strictEqual((md.match(/^> \*\*Question for the reviewing clinician\.\*\* /gm) || []).length, 16, 'the 15 plus BL-135\'s');
  const s04 = md.split('## 0.4 ')[1].split('### Decision for section 0')[0];
  for(const [key, day, start] of BL209){
    const line = '> **Question for the reviewing clinician.** ' + start;
    assert.strictEqual(md.split(line).length - 1, 1, start + ': printed once');
    if(key === 'shared'){ assert.ok(s04.includes(line), start + ': in 0.4'); continue; }
    const sec = sections(md).find(s => s.label === labels209[key]);
    assert.ok(sec, key + ': its section (' + labels209[key] + ')');
    assert.ok(sec.body.includes(line), start + ': in section ' + sec.no + ' (' + sec.label + ')');
    const blocks = sec.body.split(/\n(?=### )/);
    const block = blocks.find(b => b.includes(line));
    if(day) assert.ok(block.startsWith('### ' + day + ':'), start + ': under ' + day + ' (got ' + block.split('\n')[0] + ')');
    else assert.ok(block.startsWith('### Questions on ' + sec.label), start + ': in the program\'s questions (got ' + block.split('\n')[0] + ')');
  }
  assert.match(md, /^\| 0 \| Shared \| [^|]*shared questions \|/m, 'the contents row for section 0 names the questions');
});

test('BL-209 (sabotage): a question keyed to a day that doesn\'t exist stops --check, naming it', (assert)=>{
  const body = fs.readFileSync(SCRIPT, 'utf8');
  const cut = "'postpartum.d7': ";
  assert.strictEqual(body.split(cut).length - 1, 1, 'anchor: one patch site');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clinical-sab-'));
  const copy = path.join(dir, 'build-clinical-review.js');
  fs.writeFileSync(copy, body.replace(cut, "'postpartum.d9': "));
  const r = generate(copy);
  fs.rmSync(dir, {recursive: true, force: true});
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /not placed exactly once.*postpartum\.d9/);
});

run();
