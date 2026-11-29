'use strict';
// v3.691 (UX-49): Care and Learn in the world's ink (neutral, no day ink).
//  - The pain slider (.care-slider): a flat --surface-2 track, an ink thumb,
//    no green-yellow-red gradient; the "N/10" label carries the value. 44px
//    tall. Firefox fills up to the thumb in --text (::-moz-range-progress);
//    WebKit has no fill element (flagged in the PR).
//  - Type tags (.care-type-tag, Care's Mobility / Stretch / Strengthen and
//    Learn's movement patterns): plain 12px --text-2 labels, one rule, no fill.
//  - The cycle banner title: --text (was blue).
//  - Close masterclass: UX-53's shared secondary control.
//
// Real: every <style> block's CSSOM; the real #carePain markup and its real
// input listener; the real buildCareItemHtml and buildExerciseSearchResultHtml.
//
// Sabotage: restore the gradient track and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-care-learn-ink.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const all = [];
(function walk(list, m){ for(const r of list){ if(r.selectorText) all.push({r, m}); else if(r.cssRules) walk(r.cssRules, r.media ? r.media.mediaText : m); } })(new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules, '');
const starts = pre => all.filter(x => x.r.selectorText.split(/,(?![^(]*\))/).some(s => s.trim().startsWith(pre)));
const forSel = sel => all.filter(x => x.r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const PLATE = /var\(--plate-|var\(--spot-|#4FC3F7|79,\s*195,\s*247/i;

test('criterion 1: no slider rule has a gradient; the type tags and the cycle title read no plate colour or the 2.0 cyan', (assert)=>{
  const slider = starts('.care-slider');
  assert.ok(slider.length >= 6, 'anchor: the slider\'s rules (track, thumb, focus)');
  for(const {r, m} of slider) assert.doesNotMatch(r.style.cssText, /gradient/, `${r.selectorText}${m ? ' @' + m : ''}`);
  for(const {r} of slider) assert.doesNotMatch(r.style.cssText, PLATE, r.selectorText);
  const tags = starts('.care-type-tag');
  assert.ok(tags.length >= 1, 'anchor');
  assert.deepStrictEqual(tags.map(x => x.r.selectorText), ['.care-type-tag'], 'one rule: the type classes carry no colour of their own');
  for(const {r} of [...tags, ...forSel('.cycle-current-title')]) assert.doesNotMatch(r.style.cssText, PLATE, r.selectorText);
  assert.strictEqual(tags[0].r.style.getPropertyValue('color'), 'var(--text-2)');
  assert.strictEqual(tags[0].r.style.getPropertyValue('font-size'), '12px');
  assert.strictEqual(tags[0].r.style.getPropertyValue('background') + tags[0].r.style.getPropertyValue('padding'), '', 'no pill');
  assert.strictEqual(forSel('.cycle-current-title').pop().r.style.getPropertyValue('color'), 'var(--text)');
  assert.strictEqual(forSel('.care-slider::-webkit-slider-runnable-track').pop().r.style.getPropertyValue('background'), 'var(--surface-2)');
  assert.strictEqual(forSel('.care-slider::-moz-range-progress').pop().r.style.getPropertyValue('background'), 'var(--text)', 'Firefox fills to the thumb in the ink');
  assert.strictEqual(forSel('.care-slider::-webkit-slider-thumb').pop().r.style.getPropertyValue('background'), 'var(--text)');
  const shared = all.filter(x => ['.reorder-btn', '.masterclass-close-btn'].every(c => x.r.selectorText.split(',').map(s => s.trim()).includes(c)));
  assert.strictEqual(shared.length, 1, 'Close masterclass joins the shared secondary block');
  for(const {r} of forSel('.masterclass-close-btn')) assert.doesNotMatch(r.style.cssText, /glass/, 'no glass');
});

test('criterion 2: the real slider updates its "Pain level right now: N/10" label; it keeps its label (accessible name) and a 44px touch height', (assert)=>{
  const markup = html.slice(html.indexOf('<label class="care-label" for="carePain">'), html.indexOf('class="care-slider">') + 'class="care-slider">'.length);
  const listener = src.slice(src.indexOf("document.getElementById('carePain').addEventListener('input'"), src.indexOf('});', src.indexOf("document.getElementById('carePain').addEventListener('input'")) + 3);
  const { window } = runJsdom(markup, '', [listener]);
  const input = window.document.getElementById('carePain');
  input.value = '7'; input.dispatchEvent(new window.Event('input', {bubbles: true}));
  assert.strictEqual(window.document.querySelector('label[for="carePain"]').textContent, 'Pain level right now: 7/10');
  assert.strictEqual(input.labels.length, 1, 'the label names it');
  assert.strictEqual(forSel('.care-slider').pop().r.style.getPropertyValue('height'), '44px');
});

test('criterion 3: the real tag builders keep their text (Care\'s type word, Learn\'s movement pattern)', (assert)=>{
  const { window } = runJsdom('<div id="a"></div><div id="b"></div>', `
    var exerciseInfo = {'Hip Flexor Stretch': {category: 'mobility', cues: ['Tuck the pelvis']}, 'Bench Press': {category: 'push', cues: ['Feet planted']}};
    function escapeHtml(s){ return String(s); } function getExerciseIcon(){ return ''; } function icon(){ return ''; }`,
    [extractConst(src, 'CARE_TYPE_TAG'), extractFunction(src, 'buildCareItemHtml'), extractFunction(src, 'buildExerciseSearchResultHtml'),
     `document.getElementById('a').innerHTML = buildCareItemHtml('Hip Flexor Stretch'); document.getElementById('b').innerHTML = buildExerciseSearchResultHtml('Bench Press');`]);
  const a = window.document.querySelector('#a .care-type-tag'), b = window.document.querySelector('#b .care-type-tag');
  assert.ok(a && b, 'anchor: both builders draw a tag');
  assert.match(a.textContent, /^(Mobility|Stretch|Strengthen)$/);
  assert.strictEqual(b.textContent, 'push');
});

run();
