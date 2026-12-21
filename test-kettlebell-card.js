'use strict';
// v3.848 (BL-160): Kettlebell Fundamentals, Hybrid Movement's Learn card, in
// the existing masterclass shape (groups + details, Setup / Execution / Common
// mistake), written for this app. PROGRAM_MASTERCLASS.hybrid points at it; the
// card shows only on Hybrid; every other program's link is unchanged.
//
// Real invocation: renderMasterclassTechniques over the real
// MASTERCLASS_LIBRARY and tables in jsdom, the real toggle, and the real
// PROGRAM_MASTERCLASS.
//
// Sabotage: point PROGRAM_MASTERCLASS.hybrid back at the calisthenics card,
// and the link criterion fails.
const { readIndexSource, extractConst, extractFunction, extractElementById, runJsdom, runSandbox, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-kettlebell-card.js');
const DETAILS = ['POSE_DETAILS', 'SWIM_STROKE_DETAILS', 'CLIMB_TECHNIQUE_DETAILS', 'WATERSPORTS_TECHNIQUE_DETAILS', 'COMBAT_TECHNIQUE_DETAILS', 'GRAPPLE_TECHNIQUE_DETAILS',
  'OLY_TECHNIQUE_DETAILS', 'STRENGTH_TECHNIQUE_DETAILS', 'RUNNING_TECHNIQUE_DETAILS', 'HYROX_TECHNIQUE_DETAILS', 'PILATES_TECHNIQUE_DETAILS', 'YOGA_TECHNIQUE_DETAILS',
  'CALISTHENICS_TECHNIQUE_DETAILS', 'CYCLING_TECHNIQUE_DETAILS', 'KETTLEBELL_TECHNIQUE_DETAILS', 'KETTLEBELL_TECHNIQUE_GROUPS'];
const CHUNKS = [...DETAILS.map(n => extractConst(src, n)), extractConst(src, 'CATEGORY_ICONS'), extractConst(src, 'MASTERCLASS_LIBRARY'),
  extractFunction(src, 'renderMasterclassTechniques'), extractFunction(src, 'renderKettlebellTechniques'), extractFunction(src, 'toggleKettlebellTechniquesCard')];

test('the card renders through the real renderer: 3 groups, 7 techniques, each with 3 points (Setup, Execution, Common mistake)', (assert)=>{
  const card = extractElementById(src, 'kettlebellTechniquesCard');
  const { document } = runJsdom(card, "var activeProgram = 'hybrid';", [...CHUNKS, 'toggleKettlebellTechniquesCard();']);
  assert.strictEqual(document.getElementById('kettlebellTechniquesCard').style.display, '', 'shown on Hybrid');
  assert.strictEqual(document.querySelectorAll('#kettlebellTechniquesList details.posing-class').length, 3);
  const items = document.querySelectorAll('#kettlebellTechniquesList details.pose-detail-wrap');
  assert.strictEqual(items.length, 7);
  for(const it of items){
    const pts = [...it.querySelectorAll('li')].map(li => li.textContent);
    assert.strictEqual(pts.length, 3, it.textContent.slice(0, 40));
    assert.ok(/^Setup\b/.test(pts[0]) && /^Execution\b/.test(pts[1]) && /^Common mistake\b/.test(pts[2]), pts.join(" | "));
  }
});

test('the card is hidden on any other program', (assert)=>{
  const { document } = runJsdom(extractElementById(src, 'kettlebellTechniquesCard'), "var activeProgram = 'calisthenics';", [...CHUNKS, 'toggleKettlebellTechniquesCard();']);
  assert.strictEqual(document.getElementById('kettlebellTechniquesCard').style.display, 'none');
});

test('PROGRAM_MASTERCLASS.hybrid links to the kettlebell card; every other program\'s link is the one it had', (assert)=>{
  const [r] = runSandbox([extractConst(src, 'PROGRAM_MASTERCLASS')], `__capture.push(PROGRAM_MASTERCLASS);`);
  assert.deepStrictEqual(r.hybrid, {cardId: 'kettlebellTechniquesCard', label: 'Kettlebell Fundamentals'});
  assert.deepStrictEqual(r.calisthenics, {cardId: 'calisthenicsTechniquesCard', label: 'Calisthenics & Bodyweight Fundamentals'});
  assert.deepStrictEqual(r.bodyweight, {cardId: 'calisthenicsTechniquesCard', label: 'Calisthenics & Bodyweight Fundamentals'});
  assert.strictEqual(Object.values(r).filter(v => v.cardId === 'kettlebellTechniquesCard').length, 1, 'only Hybrid');
});

test('review fix: on Hybrid the calisthenics card is hidden again (its link moved to the kettlebell card); on Calisthenics it shows', (assert)=>{
  const html = extractElementById(src, 'calisthenicsTechniquesCard');
  const chunks = [...CHUNKS, extractConst(src, 'CALISTHENICS_TECHNIQUE_GROUPS'), extractFunction(src, 'renderCalisthenicsTechniques'), extractConst(src, 'CALISTHENICS_FUNDAMENTALS_PROGRAMS'), extractFunction(src, 'toggleCalisthenicsTechniquesCard'), 'toggleCalisthenicsTechniquesCard();'];
  assert.strictEqual(runJsdom(html, "var activeProgram = 'hybrid';", chunks).document.getElementById('calisthenicsTechniquesCard').style.display, 'none');
  assert.strictEqual(runJsdom(html, "var activeProgram = 'calisthenics';", chunks).document.getElementById('calisthenicsTechniquesCard').style.display, '');
});

run();
