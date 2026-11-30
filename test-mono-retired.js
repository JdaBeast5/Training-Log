'use strict';
// v3.685 (UX-45; vision §3.3, "Geist Mono is retired from the UI; it stays for
// the build stamp only"). UX-22 retired it on Today; 51 rules elsewhere still
// set --font-mono (the PR timeline, Week Over Week, History's day rows, Care's
// log, Food's macros, the set sheet, What's New, the rest timer...). Each is now
// --font-sans with tabular-nums, at its own size; the build stamp
// (.app-footer, --text-3 since v3.649) keeps mono. Gym mode, which had mono
// rules of its own, went in v3.654 (UX-17c).
//
// Real CSSOM: every <style> block of index.html, parsed by jsdom.
//
// Sabotage: put font-family:var(--font-mono) back on .pr-stat and criterion 1
// fails, naming .pr-stat.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-mono-retired.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const rules = [];
(function walk(list){ for(const r of list){ if(r.selectorText) rules.push(r); else if(r.cssRules) walk(r.cssRules); } })(new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules);
const isMono = r => /--font-mono|Geist Mono|monospace/.test(r.style.getPropertyValue('font-family'));

// The rules that set mono at v3.684, less the build stamp.
const RETIRED = ['.pull-refresh-label', '.supplement-streak', '.plate', '.set-sheet .set-sheet-value input', '.set-sheet-rpe button',
  '.set-sheet .set-sheet-drop-fields input', '.set-sheet-drop-x', '.up-next .up-next-field input', '.sub-option-history', '.ex-sets',
  '.set-num', '.ex-input', '.set-status', '.session-summary b', '.progress-hint', '.warmup-box .warmup-row', '.rt-adjust',
  '.rest-timer-time', '.food-add-pop', '.pr-date', '.pr-stat', '.macro-val', '.macro-input-row input', '.weight-input-row input',
  '.frr-total', '.qty-count', '.water-value-line', '.sleep-avg', '.cycle-current-day', '.vol-bar-labels', '.calendar-cell',
  '.week-col .w-val', '.day-ex-day', '.delta-up', '.delta-down', '.delta-flat', '.day-ex-vol', '.day-ex-logged .day-ex-sets',
  '.storage-meter-label', '.equip-plate', '.exh-stats b', '.exh-vol', '.history-search-status', '.exh-sets', '.whats-new-version',
  '.care-log-date', '.care-log-pain', '.fl-macro-breakdown', '.food-item-btn .fi-macro', '.drop-step-label', '.warmup-step-label'];

test('criterion 1: the only rule that sets mono is the build stamp (.app-footer)', (assert)=>{
  const offenders = rules.filter(isMono).map(r => r.selectorText);
  assert.deepStrictEqual(offenders, ['.app-footer'], 'mono still on: ' + offenders.filter(s => s !== '.app-footer').join(', '));
});

test('criterion 2: each of the 51 retired rules is the text face with tabular figures', (assert)=>{
  assert.strictEqual(RETIRED.length, 51, 'anchor: the list');
  for(const sel of RETIRED){
    // 2026-11-29 (v3.689, UX-47): .delta-up/-down/-flat share one rule now, so match within a selector list.
    const r = rules.filter(x => x.selectorText.split(',').map(s => s.trim()).includes(sel) && x.style.getPropertyValue('font-family'));
    assert.strictEqual(r.length, 1, sel + ': one rule sets its face');
    // 2026-11-30 (v3.697, UX-57): .exh-stats b takes the finish sheet's display face (test-sheet-focus-and-figures.js); still not mono.
    assert.strictEqual(r[0].style.getPropertyValue('font-family'), sel === '.exh-stats b' ? 'var(--font-display)' : 'var(--font-sans)', sel);
    assert.strictEqual(r[0].style.getPropertyValue('font-variant-numeric'), 'tabular-nums', sel);
  }
});

test('criterion 3: the build stamp keeps mono, in --text-3, at least 4.5:1 on the ground in both themes', (assert)=>{
  const f = rules.find(r => r.selectorText === '.app-footer');
  assert.strictEqual(f.style.getPropertyValue('font-family'), 'var(--font-mono)');
  assert.strictEqual(f.style.getPropertyValue('color'), 'var(--text-3)');
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const themes = rules.filter(x => x.style.getPropertyValue('--ground') && x.style.getPropertyValue('--text-3'));
  assert.ok(themes.length >= 2, 'anchor: a dark and a light theme block');
  for(const r of themes){
    const v = ratio(r.style.getPropertyValue('--text-3').trim(), r.style.getPropertyValue('--ground').trim());
    assert.ok(v >= 4.5, r.selectorText + ': ' + v.toFixed(2));
  }
});

run();
