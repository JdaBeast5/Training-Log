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

test('criterion 1: unfolded, the cog is right:0 and the three buttons are 44px apart', (assert)=>{
  const rights = BUTTONS.map(sel => last(openRules(sel), 'right'));
  assert.deepStrictEqual(rights, ['0px', '44px', '88px']);
  const n = rights.map(parseFloat);
  assert.strictEqual(n[1] - n[0], 44);
  assert.strictEqual(n[2] - n[1], 44);
  // The eyebrow clears the row by 4px, as on the phone (78 + 44 + 4 = 126 there; 88 + 44 + 4 here).
  assert.strictEqual(last(openRules('.eyebrow-row'), 'padding-right'), '136px');
});

test('criterion 2: on the phone (outside the open block) the cog is still right:-10px, search 34px, coach 78px', (assert)=>{
  assert.deepStrictEqual(BUTTONS.map(sel => last(topRules(sel), 'right')), ['-10px', '34px', '78px']);
  assert.strictEqual(last(topRules('.eyebrow-row'), 'padding-right'), '126px');
});

run();
