'use strict';
// v3.922 (BL-178, QA F7, 2026-12-24): the profile summary's second line starts
// with the first fact, not a stray "·". .nutrition-summary is a flex column, so
// the <b> name was its own line and the " · 5'11" · 184 lb" text node the next.
// The facts now sit in one span. Real renderProfileSummary in jsdom.
// Sabotage: the old join and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-profile-summary-dot.js');

function render(profile){
  const { window } = runJsdom('<div class="nutrition-summary" id="profileSummary"></div>',
    `var userProfile = ${JSON.stringify(profile)}; function fmtWeight(w){ return w + ' lb'; } function positionProfileCard(){}`,
    [extractFunction(src, 'escapeHtml'), extractConst(src, 'GOAL_LABELS'), extractFunction(src, 'renderProfileSummary'), 'renderProfileSummary();']);
  const el = window.document.getElementById('profileSummary');
  // The lines a flex column makes: each element child, and each non-blank text node.
  const lines = [...el.childNodes].filter(n => n.nodeType === 1 || n.textContent.trim()).map(n => n.textContent.trim());
  return {lines, html: el.innerHTML};
}

test('criterion 1: the name is the first line and the facts the second, which starts with the height, not "·"', (assert)=>{
  const r = render({name: 'Jordan', heightFt: 5, heightIn: 11, weight: 184, goal: 'leanbulk'});
  assert.strictEqual(r.lines.length, 2, 'two lines: ' + JSON.stringify(r.lines));
  assert.strictEqual(r.lines[0], 'Jordan');
  assert.ok(/^5'11"/.test(r.lines[1]), r.lines[1]);
  assert.ok(!/^·/.test(r.lines[1]));
  assert.match(r.lines[1], /5'11" · 184 lb · /);
});

test('criterion 1: with no other facts there is no second line; a name with HTML is escaped', (assert)=>{
  const r = render({name: '<i>Jo</i>'});
  assert.deepStrictEqual(r.lines, ['<i>Jo</i>']);
  assert.ok(!/<i>/.test(r.html), 'escaped');
});

test('no name: the setup prompt is unchanged', (assert)=>{
  assert.deepStrictEqual(render({}).lines, ['Tap to set up — personalizes your nutrition targets and program recommendation']);
});

run();
