'use strict';
// v3.696 (UX-56, owner 2026-11-24: A, a bottom sheet): the coach chat is a
// sheet like every other. .coach-fab-panel: full width up to 520px,
// bottom-anchored (the modal aligns flex-end, centred), --r-sheet top corners,
// a grabber, 62-88vh tall, a 1px --rule edge and the float shadow (no lit
// inset, no blue); the sheets' layer (z 120, over the tab bar) and a 0.6
// dimmed backdrop. Unfolded it takes the right column. The title is the
// display face (30); the close is the ink with a 44pt target. Markup, IDs and
// open / close / Escape / focus behaviour are unchanged
// (test-coach-header-button.js, test-tap-counts.js).
//
// Real: every <style> block's CSSOM and the real #coachFabModal markup.
//
// Sabotage: restore border-radius:22px and the corner margin on
// .coach-fab-panel and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractElementById, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-coach-sheet.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const sheetRules = [...new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules];
const top = [], media = [];
(function walk(list, m){ for(const r of list){ if(r.selectorText) (m ? media : top).push({r, m}); else if(r.cssRules) walk(r.cssRules, r.media ? r.media.mediaText : m); } })(sheetRules, '');
const forSel = (list, sel) => list.filter(x => x.r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const last = (list, sel, prop) => { let v = ''; for(const x of forSel(list, sel)) if(x.r.style.getPropertyValue(prop)) v = x.r.style.getPropertyValue(prop); return v; };

test('criterion 1: the panel is a bottom sheet: full width to 520px, bottom-anchored and centred, --r-sheet top corners, 62-88vh; no blue, no lit inset', (assert)=>{
  assert.strictEqual(last(top, '.coach-fab-panel', 'width'), '100%');
  assert.strictEqual(last(top, '.coach-fab-panel', 'max-width'), '520px');
  assert.strictEqual(last(top, '.coach-fab-panel', 'margin'), '0px', 'no corner margin');
  assert.strictEqual(last(top, '.coach-fab-panel', 'border-radius'), 'var(--r-sheet) var(--r-sheet) 0 0');
  assert.strictEqual(last(top, '.coach-fab-panel', 'min-height'), '62vh');
  assert.strictEqual(last(top, '.coach-fab-modal', 'align-items'), 'flex-end');
  assert.strictEqual(last(top, '.coach-fab-modal', 'justify-content'), 'center');
  assert.strictEqual(last(top, '.coach-fab-panel', 'transform'), 'translateY(100%)', 'it rises from the bottom');
  assert.strictEqual(last(top, '.coach-fab-modal.active .coach-fab-panel', 'transform'), 'translateY(0)');
  assert.ok(forSel(top, '.coach-fab-panel::before').length === 1, 'a grabber');
  const all = [...top, ...media].filter(x => /coach-fab-(modal|panel|backdrop|header|close)/.test(x.r.selectorText));
  assert.ok(all.length >= 8, 'anchor');
  for(const {r, m} of all) assert.doesNotMatch(r.style.cssText, /plate-blue|[0-9)]\s+inset\b/, `${r.selectorText}${m ? ' @' + m : ''}`);
  assert.strictEqual(last(top, '.coach-fab-modal', 'z-index'), last(top, '.sub-modal-overlay', 'z-index'), 'the sheets\' layer, over the tab bar');
  assert.strictEqual(forSel(top, '.coach-fab-backdrop')[0].r.style.getPropertyValue('background'), 'rgba(var(--overlay-black-rgb),0.6)', 'the base rule (the no-blur @supports fallback keeps its own)');
});

test('unfolded, the sheet takes the right column, as the other sheets', (assert)=>{
  const open = media.filter(x => forSel([x], '.coach-fab-panel').length && x.r.style.getPropertyValue('width') === 'var(--open-col2-w)');
  assert.strictEqual(open.length, 1);
  const sub = media.find(x => forSel([x], '.sub-modal-sheet').length && x.r.style.getPropertyValue('width') === 'var(--open-col2-w)');
  assert.ok(sub && sub.m === open[0].m, 'in the same media block as .sub-modal-sheet\'s');
});

test('criterion 3: the close is the ink with a 44x44 target; the title is the display face (30); the markup is unchanged', (assert)=>{
  assert.strictEqual(last(top, '.coach-fab-close', 'color'), 'var(--text)');
  assert.strictEqual(last(top, '.coach-fab-close::after', 'width'), '44px');
  assert.strictEqual(last(top, '.coach-fab-close::after', 'height'), '44px');
  assert.strictEqual(last(top, '.coach-fab-header > span', 'font-family'), 'var(--font-display)');
  assert.strictEqual(last(top, '.coach-fab-header > span', 'font-size'), '30px');
  const { window } = new JSDOM(extractElementById(src, 'coachFabModal'));
  const d = window.document;
  assert.strictEqual(d.getElementById('coachFabPanel').getAttribute('role'), 'dialog');
  assert.strictEqual(d.getElementById('coachFabClose').getAttribute('aria-label'), 'Close coach chat');
  assert.strictEqual(d.querySelector('.coach-fab-header > span').textContent, 'Ask Your Coach');
  assert.ok(d.getElementById('floatingChatInput').classList.contains('care-input'), 'the input is UX-54\'s field (its ink focus ring)');
});

test('criterion 4: it fits a 402x874 screen: at most 88vh, so the keyboard\'s height stays free', (assert)=>{
  const max = last(top, '.coach-fab-panel', 'max-height');
  assert.strictEqual(max, '88vh');
  assert.ok(parseFloat(max) / 100 * 874 <= 874 * 0.88 + 0.01);
});

run();
