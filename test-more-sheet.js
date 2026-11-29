'use strict';
// v3.695 (UX-55, owner 2026-11-24: B, the display face): the More sheet as
// ruled rows. No glass group; a 1px --rule above and under each row; a bare
// 22px icon in --text-2 (no blue tile); each tab's name in the display face
// (26, 68% stretch, 800), the line under it 14px --text-2, the chevron
// --text-3; rows 64px; the current view marked by a 2px ink bar at the
// leading edge, not a fill; the sheet's title in the display face (30).
// IDs, order and handlers are unchanged (test-nav-more-panel.js drives them).
//
// Real: every <style> block's CSSOM and the real #navMoreOverlay markup.
//
// Sabotage: restore the blue tile background on .nav-more-icon and
// criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractElementById, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-more-sheet.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const { window } = new JSDOM(`<style>${CSS}</style><body>${extractElementById(src, 'navMoreOverlay')}</body>`);
const sheetRules = [...window.document.styleSheets[0].cssRules];
const all = [];
(function walk(list){ for(const r of list){ if(r.selectorText) all.push(r); else if(r.cssRules) walk(r.cssRules); } })(sheetRules);
const rules = sheetRules.filter(r => r.selectorText);
const forSel = sel => all.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const last = (sel, prop) => { let v = ''; for(const r of forSel(sel)) if(r.style.getPropertyValue(prop)) v = r.style.getPropertyValue(prop); return v; };

test('criterion 1: the icon is bare (no background) in --text-2; no .nav-more-* rule reads --plate-blue, --glass-fill or --glass-hair', (assert)=>{
  assert.strictEqual(last('.nav-more-icon', 'background'), '');
  assert.strictEqual(last('.nav-more-icon', 'color'), 'var(--text-2)');
  const more = all.filter(r => /nav-more/.test(r.selectorText));
  assert.ok(more.length >= 8, 'anchor: the sheet\'s rules');
  for(const r of more) assert.doesNotMatch(r.style.cssText, /plate-blue|glass-fill|glass-hair/, r.selectorText);
  assert.strictEqual(last('.nav-more-list', 'background') + last('.nav-more-list', 'border-radius'), '', 'no group panel');
});

test('criterion 2 and the grammar: rows 64px with a --rule above each; the name in the display face; the desc 14px --text-2; the chevron --text-3', (assert)=>{
  const rows = [...window.document.querySelectorAll('.nav-more-list > .nav-more-item')];
  assert.deepStrictEqual(rows.map(r => r.id), ['navCare', 'navCoach', 'navLearn'], 'anchor: the real rows, in order');
  assert.strictEqual(last('.nav-more-item', 'min-height'), '64px');
  assert.strictEqual(last('.nav-more-item', 'border-top'), '1px solid var(--rule)');
  assert.strictEqual(last('.nav-more-list', 'border-bottom'), '1px solid var(--rule)', 'and under the last');
  assert.strictEqual(last('.nav-more-label', 'font-family'), 'var(--font-display)');
  assert.strictEqual(last('.nav-more-label', 'font-size'), '26px');
  assert.strictEqual(last('.nav-more-label', 'font-weight'), '800');
  assert.strictEqual(last('.nav-more-desc', 'font-size'), '14px');
  assert.strictEqual(last('.nav-more-desc', 'color'), 'var(--text-2)');
  assert.strictEqual(last('.nav-more-chev', 'color'), 'var(--text-3)');
  assert.strictEqual(last('#navMoreTitle', 'font-family'), 'var(--font-display)');
  assert.strictEqual(last('#navMoreTitle', 'font-size'), '30px');
  assert.ok(window.document.getElementById('navMoreTitle'), 'anchor: the title element');
});

test('the current view is marked by a 2px ink bar at the leading edge, not a fill', (assert)=>{
  assert.strictEqual(last('.nav-more-item.active', 'background'), 'transparent');
  const bar = forSel('.nav-more-item.active::before').pop().style;
  assert.strictEqual(bar.getPropertyValue('width'), '2px');
  assert.strictEqual(bar.getPropertyValue('background'), 'var(--text)');
  assert.strictEqual(bar.getPropertyValue('left'), '0px');
});

test('criterion 4: the label (--text) is at least 4.5:1 and the icon (--text-2) at least 3:1 on the sheet, in both themes', (assert)=>{
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const T = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  const res = (t, v) => { for(let i = 0; i < 6 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)\)/g, (_, n) => T[t][n] || ''); return v; };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // The sheet (.sub-modal-sheet) sits on a surface; check every surface it can be.
  for(const t of ['dark', 'light']) for(const surf of ['--surface', '--surface-1', '--surface2']){
    const g = res(t, `var(${surf})`);
    assert.match(g, /^#[0-9A-Fa-f]{6}$/, `${t} ${surf}`);
    assert.ok(ratio(res(t, 'var(--text)'), g) >= 4.5, `${t} label on ${surf}`);
    assert.ok(ratio(res(t, 'var(--text-2)'), g) >= 3, `${t} icon on ${surf}`);
  }
});

run();
