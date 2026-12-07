'use strict';
// v3.779: in the Swap sheet the selected row is filled with the ink
// (.sub-option.selected background var(--text)), and its name was the ink
// too (.sub-option-name color var(--text)): ink on ink, so the exercise you're
// on had no visible name (flagged in BL-44's PR, v3.766). The name now takes the
// surface colour, as the row's check mark already did.
//
// Real: the full stylesheet in jsdom's cascade over the real picker markup
// (openExerciseSubModal renders it, so the class names are the live ones).
// jsdom keeps var() unresolved, so the test compares the declared values.
//
// Sabotage: drop the new rule and the selected name resolves to var(--text),
// the same as its background.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-swap-selected-name.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

test('the selected row\'s name is not drawn in its own fill colour; an unselected row keeps the ink', (assert)=>{
  // Anchor: the picker really renders these classes on the selected row.
  const tpl = extractFunction(src, 'openExerciseSubModal');
  assert.match(tpl, /class="sub-option \$\{isSelected \? 'selected' : ''\}"/);
  assert.match(tpl, /<div class="sub-option-name">/);
  const { window } = new JSDOM(`<style>${CSS}</style><body><div class="sub-option selected" id="sel"><div class="sub-option-text"><div class="sub-option-name" id="selName">Push-up</div></div></div>
    <div class="sub-option" id="other"><div class="sub-option-text"><div class="sub-option-name" id="otherName">Wall Push-up</div></div></div></body>`);
  const cs = id => window.getComputedStyle(window.document.getElementById(id));
  assert.match(cs('sel').getPropertyValue('background'), /var\(--text\)/, 'anchor: the selected fill is the ink');
  assert.strictEqual(cs('selName').getPropertyValue('color').trim(), 'var(--surface-1)');
  assert.notStrictEqual(cs('selName').getPropertyValue('color').trim(), 'var(--text)', 'not ink on ink');
  assert.strictEqual(cs('otherName').getPropertyValue('color').trim(), 'var(--text)', 'an unselected row is unchanged');
});

run();
