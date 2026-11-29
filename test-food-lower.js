'use strict';
// v3.688 (UX-46): Food's lower half in the world's ink. Scope (owner
// 2026-11-29, "Go" on the recommendation): Food's own pieces only; the
// shared card, notice and field rules are left to UX-50 (cards and notices
// become ruled sections) and UX-54 (one text field), which restyle them
// app-wide.
//  - The date bar (.log-date-bar): --surface-1, a 1px --rule, no --rim, no
//    shadow, no sheen line.
//  - The quick picks (.food-item-btn): ruled rows (no tile, no gap, a --rule
//    under each); the name at 15px, calories and macros in --text-2 under it;
//    the + keeps its 44pt hit area.
//  - The weight, sleep, grocery and supplement Log/Add buttons
//    (.weight-input-row button): --r-control, not a pill.
//
// Real: every <style> block, the real #logView and #logDateBar markup, and
// rows from the real buildFoodItemBtn; its + click wiring is the real one.
//
// Sabotage: restore background:var(--glass-fill) on .log-date-bar and
// criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-food-lower.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

// Rows built by the real buildFoodItemBtn, inside the real #logView markup.
function mountFood(){
  const { window } = runJsdom(`<div class="wrap">${extractElementById(src, 'logDateBar').replace('style="display:none"', '')}${extractElementById(src, 'logView')}</div>`, `
    var activeCat = 'Protein'; window.__added = [];
    function isFavorited(){ return false; } function itemViolatesPreferences(){ return null; }
    function icon(){ return ''; } function addFoodToLog(item){ window.__added.push(item); }
    function escapeHtml(s){ return String(s); }`,
    [extractFunction(src, 'buildFoodItemBtn'), `
      const list = document.getElementById('foodItems');
      [{name:'Chicken Breast (6oz)', cal:280, pro:53, fat:6, carb:0, category:'Protein'}, {name:'Eggs (2 large)', cal:140, pro:12, fat:10, carb:1, category:'Protein'}]
        .forEach(it => list.appendChild(buildFoodItemBtn(it, false)));`]);
  return window;
}
const window = mountFood();
const sheet = new JSDOM(`<style>${CSS}</style>${window.document.body.innerHTML}`).window;
const rules = [...sheet.document.styleSheets[0].cssRules].filter(r => r.selectorText);
const strip = sel => sel.replace(/::?(before|after|placeholder|hover|active|focus|focus-visible|focus-within|disabled|checked|-webkit-[a-z-]+)\b/g, '');
const matching = el => rules.filter(r => r.selectorText.split(/,(?![^(]*\))/).some(sel => { try{ return el.matches(strip(sel.trim()) || '*'); }catch(e){ return false; } }));

// The shared rules this item leaves to the items that own them app-wide.
const LEFT_TO = {
  '.card': 'UX-50', '.privacy-note, .care-disclaimer-card .care-disclaimer, .notice': 'UX-50',
  '.macro-input-row input': 'UX-54', '.weight-input-row input': 'UX-54', '.care-input': 'UX-54', '.care-input:focus': 'UX-54',
  '.food-search-input': 'UX-54', '.custom-form input[type=text]': 'UX-54',
};

test('criterion 1: inside Food (#logView and its date bar), no rule reads --glass-fill, --row-fill, --rim or a pill radius, except the shared rules left to UX-50 and UX-54', (assert)=>{
  const els = [...sheet.document.querySelectorAll('#logDateBar, #logDateBar *, #logView, #logView *')];
  assert.ok(els.length > 200 && sheet.document.querySelectorAll('#foodItems .food-item-btn').length === 2, 'anchor: the real markup and two real quick-pick rows');
  const bad = /var\(--glass-fill\)|var\(--row-fill\)|var\(--rim\)|var\(--radius-pill\)/;
  const offenders = new Set(), seen = new Set();
  for(const el of els) for(const r of matching(el)) if(bad.test(r.style.cssText)){ (LEFT_TO[r.selectorText] ? seen : offenders).add(r.selectorText); }
  assert.deepStrictEqual([...offenders], [], 'Food still reads the 2.0 tokens on: ' + [...offenders].join(' | '));
  // The exceptions are real (each still matches something in Food), so this list shrinks as UX-50 / UX-54 land.
  assert.deepStrictEqual([...seen].sort(), Object.keys(LEFT_TO).filter(k => seen.has(k)).sort());
  assert.ok(seen.has('.card') && seen.has('.food-search-input'), 'anchor: the exceptions are live');
});

test('the date bar is flat; the quick picks are ruled rows; the Log/Add buttons are --r-control', (assert)=>{
  const decl = (sel, prop) => { const r = rules.filter(x => x.selectorText === sel && x.style.getPropertyValue(prop)); return r.length ? r[r.length - 1].style.getPropertyValue(prop) : ''; };
  assert.strictEqual(decl('.log-date-bar', 'background'), 'var(--surface-1)');
  assert.strictEqual(decl('.log-date-bar', 'border'), '1px solid var(--rule)');
  assert.strictEqual(decl('.log-date-bar', 'box-shadow'), '', 'no rim, no shadow');
  assert.strictEqual(rules.filter(r => r.selectorText === '.log-date-bar::before').length, 0, 'no sheen line');
  assert.strictEqual(decl('.food-items', 'gap'), '0px');
  assert.strictEqual(decl('.food-item-btn', 'background'), 'none');
  assert.strictEqual(decl('.food-item-btn', 'border-bottom'), '1px solid var(--rule)');
  assert.strictEqual(decl('.food-item-btn', 'border-radius'), '0px');
  assert.strictEqual(decl('.food-item-btn .fi-macro', 'color'), 'var(--text-2)');
  assert.strictEqual(decl('.food-item-btn:active', 'border-color'), '', 'no blue press edge');
  assert.strictEqual(decl('.weight-input-row button', 'border-radius'), 'var(--r-control)');
  const row = window.document.querySelector('#foodItems .food-item-btn');
  assert.strictEqual(row.firstElementChild.firstElementChild.className, 'fi-name', 'the name first');
  assert.strictEqual(row.querySelector('.fi-macro').textContent, '280 cal · 53p / 6f / 0c', 'then the calories and macros');
});

test('criterion 3: the real + on a quick pick adds that food once, with its macros', (assert)=>{
  const w = mountFood();
  w.document.querySelectorAll('#foodItems .food-item-btn')[1].querySelector('.fi-plus').click();
  assert.strictEqual(w.__added.length, 1);
  assert.deepStrictEqual({name: w.__added[0].name, cal: w.__added[0].cal, pro: w.__added[0].pro, fat: w.__added[0].fat, carb: w.__added[0].carb},
    {name: 'Eggs (2 large)', cal: 140, pro: 12, fat: 10, carb: 1});
});

test('criterion 4: the rows, the Log/Add buttons and the +\'s hit area are at least 44px tall', (assert)=>{
  const decl = (sel, prop) => { const r = rules.filter(x => x.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel) && x.style.getPropertyValue(prop)); return r.length ? r[r.length - 1].style.getPropertyValue(prop) : ''; };
  assert.strictEqual(decl('.food-item-btn', 'min-height'), '44px');
  assert.strictEqual(decl('.weight-input-row button', 'min-height'), '44px');
  assert.strictEqual(decl('.food-item-btn .fi-plus::after', 'height'), '44px');
});

run();
