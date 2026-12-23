'use strict';
// v3.720 (UX-77): unfolded, the header's buttons stay out of the status column.
// .settings-cog{right:-10px} (UX-52) put the header's last button 10pt past the
// gutter, ending at about 877pt on the Duo while the status column starts at
// about 880 (any zoom pushes it under the clock). Inside the open-posture block
// only, the cog is right:0 and search and the coach button keep their 44px
// spacing (each 10px further left); the eyebrow row clears them by the same
// 4px as on the phone. The phone keeps right:-10px.
//
// The open rules are scoped to the header (.wrap > header …): a distinct
// selector, so suites that count the base .settings-cog/.coach-fab rule see one.
//
// Real: every <style> block of index.html, read through jsdom's CSSOM; the
// rules are taken from the open-posture @media (found by its real condition)
// and from the top level.
//
// Sabotage: drop the open rule and criterion 1 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-header-open-inset.js');
const src = readIndexSource();
const OPEN_MEDIA = '(min-width:760px) and (min-height:560px), (horizontal-viewport-segments: 2) and (min-height:560px)';
const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const sheet = new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0];
const norm = t => t.replace(/\s+/g, '');
const open = [...sheet.cssRules].filter(r => r.media && norm(r.media.mediaText) === norm(OPEN_MEDIA));
if(open.length !== 1) throw new Error('expected one open-posture @media, found ' + open.length);
const openRules = sel => [...open[0].cssRules].filter(r => r.selectorText === '.wrap > header ' + sel);
const topRules = sel => [...sheet.cssRules].filter(r => r.selectorText === sel);
// The last declaration of a property among rules with this selector (source order wins).
const last = (rules, prop) => rules.map(r => r.style.getPropertyValue(prop)).filter(Boolean).pop();
const BUTTONS = ['.settings-cog', '.header-search', '.coach-fab'];

// 2026-12-01 (v3.723, UX-82): the rail replaced this item's right-anchored rule
// (as UX-77's spec said it would): unfolded, the header's buttons are in the
// rail on the left, so none is anchored near the status column at all.
const OPEN_SEL = ['.brand-mark', '.header-search', '.coach-fab', '.settings-cog'].map(s => '.wrap > header ' + s).join(', ');
test('criterion 1 (v3.723): unfolded, the header buttons sit in the rail (fixed, right:auto), clear of the status column', (assert)=>{
  const rules = [...open[0].cssRules].filter(r => r.selectorText === OPEN_SEL);
  assert.strictEqual(rules.length, 1);
  assert.strictEqual(rules[0].style.getPropertyValue('position'), 'fixed');
  assert.strictEqual(rules[0].style.getPropertyValue('right'), 'auto');
  assert.match(rules[0].style.getPropertyValue('left'), /var\(--rail-w\)/);
  assert.strictEqual(last(openRules('.eyebrow-row'), 'padding-right'), '0px', 'the eyebrow runs to the gutter');
  for(const sel of BUTTONS) assert.strictEqual(openRules(sel).filter(r => /^-?\d/.test(r.style.getPropertyValue('right'))).length, 0, sel + ' has no right offset unfolded');
});

test('criterion 2: on the phone (outside the open block) the cog is still right:-10px, search 78px, coach 34px (v3.888, UXR-6: Search before Coach)', (assert)=>{
  assert.deepStrictEqual(BUTTONS.map(sel => last(topRules(sel), 'right')), ['-10px', '78px', '34px']);
  assert.strictEqual(last(topRules('.eyebrow-row'), 'padding-right'), '126px');
});

run();
