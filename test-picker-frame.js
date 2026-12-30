'use strict';
// v3.698 (UX-58, owner 2026-11-24: C): "Who's training?" is a full screen on
// the ground on first run (no profiles: the overlay gets .is-first-run) and a
// sheet from the bottom when switching. The title is the display face (44 in
// the sheet, 64 on the first screen); profiles (and the quick start's answers)
// are ruled rows with the name in the display face; no glass, no blue.
// Markup, IDs, createNewUser and switchToUser are unchanged (their suites).
//
// Real: showUserPicker over the real #userPickerOverlay markup (getUserList
// stubbed at its boundary); every <style> block's CSSOM.
//
// Sabotage: drop the is-first-run toggle from showUserPicker and criterion 1
// fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-picker-frame.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

function picker(users){
  const { window } = runJsdom(extractElementById(src, 'userPickerOverlay'), `
    var activeUserId = ${users.length ? "'u1'" : 'null'};
    function getUserList(){ return ${JSON.stringify(users)}; }
    function findOrphanProfiles(){ return []; } // v3.986 (BL-212): no damaged list here (test-user-list-rebuild.js)
    function escapeHtml(s){ return String(s); } function switchToUser(){}`,
    [extractFunction(src, 'showUserPicker'), 'showUserPicker();']);
  return window.document;
}

test('criterion 1: with no profiles the overlay is .is-first-run and the promise shows; with profiles, neither', (assert)=>{
  const first = picker([]);
  assert.ok(first.getElementById('userPickerOverlay').classList.contains('is-first-run'));
  assert.strictEqual(first.getElementById('userPickerPromise').hidden, false);
  const sw = picker([{id: 'u1', name: 'Jordan'}, {id: 'u2', name: 'Sam'}]);
  assert.ok(!sw.getElementById('userPickerOverlay').classList.contains('is-first-run'));
  assert.strictEqual(sw.getElementById('userPickerPromise').hidden, true);
  assert.deepStrictEqual([...sw.querySelectorAll('.user-pick-btn')].map(b => b.textContent), ['Jordan', 'Sam'], 'anchor: the real rows');
});

const sheetRules = [...new JSDOM(`<style>${[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')}</style>`).window.document.styleSheets[0].cssRules];
const all = [];
(function walk(list){ for(const r of list){ if(r.selectorText) all.push(r); else if(r.cssRules) walk(r.cssRules); } })(sheetRules);
const rules = sheetRules.filter(r => r.selectorText);
const forSel = sel => rules.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const last = (sel, prop) => { let v = ''; for(const r of forSel(sel)) if(r.style.getPropertyValue(prop)) v = r.style.getPropertyValue(prop); return v; };

test('criterion 2: the display-face title; ruled profile rows (no fill, radius 0, a --rule under each); no glass, no blue anywhere in the picker', (assert)=>{
  assert.strictEqual(last('.user-picker-title', 'font-family'), 'var(--font-display)');
  assert.strictEqual(last('.user-picker-title', 'font-size'), '44px', 'the sheet');
  assert.strictEqual(last('#userPickerOverlay.is-first-run .user-picker-title', 'font-size'), '64px', 'the first screen');
  assert.strictEqual(last('.user-pick-btn', 'background'), 'none');
  assert.strictEqual(last('.user-pick-btn', 'border-radius'), '0px');
  assert.strictEqual(last('.user-pick-btn', 'border-bottom'), '1px solid var(--rule)');
  assert.strictEqual(last('.user-pick-btn', 'font-family'), 'var(--font-display)');
  const mine = all.filter(r => /user-pick|userPicker/.test(r.selectorText));
  assert.ok(mine.length >= 8, 'anchor');
  for(const r of mine) assert.doesNotMatch(r.style.cssText, /glass-fill|plate-blue/, r.selectorText);
});

test('the two frames: switching is a bottom sheet (--r-sheet top corners); first run is the ground with no card, the form at the foot', (assert)=>{
  assert.strictEqual(last('.user-picker-overlay', 'align-items'), 'flex-end');
  assert.strictEqual(last('.user-picker-box', 'border-radius'), 'var(--r-sheet) var(--r-sheet) 0 0');
  assert.strictEqual(last('#userPickerOverlay.is-first-run', 'background'), 'var(--ground)');
  const box = '#userPickerOverlay.is-first-run .user-picker-box';
  assert.strictEqual(last(box, 'background'), 'none');
  assert.strictEqual(last(box, 'border-radius'), '0px');
  assert.strictEqual(last(box, 'box-shadow'), 'none');
  assert.strictEqual(last('#userPickerOverlay.is-first-run .user-picker-box > .care-label', 'margin-top'), 'auto', 'the form at the foot');
  assert.strictEqual(last('.user-picker-cancel', 'min-height'), '44px');
  assert.strictEqual(last('.user-picker-cancel', 'color'), 'var(--text)');
  assert.strictEqual(last('.user-picker-divider', 'font-size'), '13px');
  assert.strictEqual(last('.user-picker-list:empty', 'border-top'), '0px', 'no stray rule with no profiles');
});

test('criterion 4: the title, promise and rows (--text, --text-2) are at least 4.5:1 on the ground and the sheet, both themes', (assert)=>{
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const T = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  const res = (t, v) => { for(let i = 0; i < 6 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)\)/g, (_, n) => T[t][n] || ''); return v; };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for(const t of ['dark', 'light']) for(const s of ['--ground', '--surface-1']) for(const ink of ['--text', '--text-2']){
    assert.ok(ratio(res(t, `var(${ink})`), res(t, `var(${s})`)) >= 4.5, `${t} ${ink} on ${s}`);
  }
});

run();
