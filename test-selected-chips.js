'use strict';
// v3.682 (UX-42): selected chips select in the ink. Food's category chips
// selected in solid plate blue while Progress's lift chips (UX-10) select in
// ink: two selection grammars a tab apart. Now .food-cat-btn.active,
// .sub-option.selected and .calendar-cell.selected take UX-10's selected chip
// (--text fill, --surface-1 label, no glow), and .program-select:focus is the
// ink with a visible :focus-visible ring.
//
// Real CSSOM (tokens per theme from the real :root rules), the real
// renderFoodCats over a stubbed food library, UX-01's contrast.
//
// Sabotage: restore .food-cat-btn.active's plate-blue fill and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-selected-chips.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const rules = [...new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules];
function hexRgb(h){ const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function lum([r, g, b]){ const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
function contrast(a, b){ const [x, y] = [lum(hexRgb(a)), lum(hexRgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
function props(list){ const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; }
const top = sel => rules.filter(r => r.selectorText === sel);
const lightBody = rules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
const THEMES = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
const resolve = (v, t) => { for(let i = 0; i < 10 && /var\(/.test(v); i++) v = v.replace(/var\((--[a-z0-9-]+)\)/g, (_, n) => THEMES[t][n] || ''); return v.trim(); };
// Every rule (any @media too) whose selector list names this selector.
const all = []; (function walk(l){ for(const r of l){ if(r.selectorText) all.push(r); else if(r.cssRules) walk(r.cssRules); } })(rules);
const named = sel => all.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));

const SELECTED = ['.food-cat-btn.active', '.sub-option.selected', '.calendar-cell.selected', '.program-select:focus'];

test('criterion 1 (CSSOM): the selected states set no plate-blue background, border or colour, and no coloured box-shadow', (assert)=>{
  for(const sel of SELECTED){
    const rs = named(sel);
    assert.ok(rs.length >= 1, 'anchor: ' + sel);
    for(const r of rs) for(const p of ['background', 'background-color', 'border-color', 'color', 'box-shadow']){
      const v = r.style.getPropertyValue(p);
      assert.ok(!/plate-blue|spot-blue|on-blue|91,\s*124,\s*255/i.test(v), `${sel} ${p}: ${v}`);
    }
    for(const r of rs){ const sh = r.style.getPropertyValue('box-shadow'); assert.ok(!sh || sh === 'none', `${sel} box-shadow: ${sh}`); }
  }
  assert.match(named('.program-select:focus-visible')[0].style.getPropertyValue('outline'), /var\(--text\)/, 'focus stays visible, in the ink');
});

test('criterion 3: the selected label on its fill (--surface-1 on --text) is at least 4.5:1 in both themes; the chips match UX-10\'s', (assert)=>{
  for(const sel of ['.food-cat-btn.active', '.sub-option.selected', '.calendar-cell.selected']){
    const r = named(sel)[0];
    assert.strictEqual(r.style.getPropertyValue('background'), 'var(--text)', sel);
    assert.strictEqual(r.style.getPropertyValue('color'), 'var(--surface-1)', sel);
  }
  const ux10 = named('.pl-lift[aria-pressed="true"]')[0];
  assert.strictEqual(ux10.style.getPropertyValue('color'), 'var(--surface-1)', 'anchor: UX-10\'s selected chip is the same pair');
  for(const t of ['dark', 'light']){
    const c = contrast(resolve('var(--surface-1)', t), resolve('var(--text)', t));
    assert.ok(c >= 4.5, `${t}: ${c.toFixed(2)}`);
  }
});

test('criterion 2: the real renderFoodCats marks exactly one chip active, aria-pressed true; a tap moves both', (assert)=>{
  const { window } = runJsdom('<div id="foodCats"></div>', `
    var foodLibrary = {Proteins: [], Carbs: [], Fats: []}, activeCat = 'Carbs', activeRestaurant = null;
    window.storage = { set(){} }; function renderFoodItems(){}`,
    [extractFunction(src, 'renderFoodCats'), 'renderFoodCats();']);
  const doc = window.document;
  const active = () => [...doc.querySelectorAll('.food-cat-btn.active')].map(b => b.dataset.cat);
  const pressed = () => [...doc.querySelectorAll('.food-cat-btn[aria-pressed="true"]')].map(b => b.dataset.cat);
  assert.deepStrictEqual(active(), ['Carbs']);
  assert.deepStrictEqual(pressed(), ['Carbs']);
  assert.strictEqual(doc.querySelectorAll('.food-cat-btn[aria-pressed="false"]').length, doc.querySelectorAll('.food-cat-btn').length - 1);
  [...doc.querySelectorAll('.food-cat-btn')].find(b => b.dataset.cat === 'Fats').click();
  assert.deepStrictEqual(active(), ['Fats']);
  assert.deepStrictEqual(pressed(), ['Fats']);
});

run();
