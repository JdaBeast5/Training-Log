'use strict';
// v3.692 (UX-50, owner 2026-11-23: ruled sections, not cards): a .card is a
// section on the ground, as on Today: no fill, no side or bottom border, no
// radius, no shadow, a 1px --rule above it, 24px of rhythm, the head at
// --fs-title (22) with a 20px icon. The Settings sheet's grouped cards keep
// their panel. Notices (privacy, care disclaimer, .notice; owner 2026-11-29)
// are flat: --surface-2, no glass.
//
// Real: jsdom's cascade over every <style> block on real elements (a card in
// a view, a card in the Settings sheet, a notice).
//
// Sabotage: restore border-radius:var(--radius-card) on .card and criterion 1
// fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-sections.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const { window } = new JSDOM(`<style>${CSS}</style><body>
  <div id="logView"><div class="card" id="c"><div class="card-title"><span class="card-icon" id="ic"></span>Nutrition</div></div><div class="privacy-note" id="n">Your photos stay here.</div></div>
  <div class="settings-panel-body"><div class="card" id="s"></div></div></body>`);
const sheetRules = [...window.document.styleSheets[0].cssRules];
const rules = sheetRules.filter(r => r.selectorText);
function specificity(sel){
  let s = sel.replace(/::[\w-]+/g, ' '); const notArgs = [];
  s = s.replace(/:not\(([^)]*)\)/g, (_, a) => { notArgs.push(a); return ' '; });
  const ids = (s.match(/#[\w-]+/g) || []).length, cls = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) || []).length;
  const types = (s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]*\]|:[\w-]+/g, ' ').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
  return notArgs.map(specificity).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [ids, cls, types]);
}
const greater = (a, b) => { for(let i = 0; i < a.length; i++) if(a[i] !== b[i]) return a[i] > b[i]; return false; };
// The winning declaration for one longhand or shorthand (as test-button-grammar.js).
function w(id, prop){
  const el = window.document.getElementById(id); let best = null;
  rules.forEach((r, order) => { for(const sel of r.selectorText.split(/,(?![^(]*\))/).map(x => x.trim())){
    let hit = false; try{ hit = el.matches(sel); }catch(e){}
    const v = hit && r.style.getPropertyValue(prop); if(!v) continue;
    const key = [...specificity(sel), order]; if(!best || greater(key, best.key)) best = {key, v: v.trim()};
  } });
  return best ? best.v : '';
}

test('criterion 1: a card in a view is a section: radius 0, no fill, no side/bottom border, a --rule on top, no shadow', (assert)=>{
  assert.strictEqual(w('c', 'border-radius'), '0px');
  assert.strictEqual(w('c', 'background'), 'none');
  assert.strictEqual(w('c', 'border-top'), '1px solid var(--rule)');
  for(const side of ['left', 'right', 'bottom']) assert.ok(['', '0px', 'medium'].includes(w('c', `border-${side}-width`)) || /^0/.test(w('c', 'border')), side);
  assert.strictEqual(w('c', 'box-shadow'), 'none');
  assert.strictEqual(w('c', 'padding'), '24px 0px 0px');
  assert.strictEqual(w('c', 'margin-bottom'), '24px');
});

test('the section head is --fs-title (22) with a 20px icon', (assert)=>{
  const title = window.document.querySelector('#c .card-title');
  title.id = 't';
  assert.strictEqual(w('t', 'font-size'), 'var(--fs-title)');
  const root = rules.filter(r => r.selectorText === ':root' && r.style.getPropertyValue('--fs-title')).pop();
  assert.strictEqual(root.style.getPropertyValue('--fs-title').trim(), '22px');
  assert.strictEqual(w('ic', 'width'), '20px');
});

test('the Settings sheet\'s grouped cards keep their panel; notices are flat (no glass)', (assert)=>{
  assert.strictEqual(w('s', 'border-radius'), 'var(--radius-card)');
  assert.strictEqual(w('s', 'background'), 'var(--surface2)');
  assert.strictEqual(w('s', 'padding'), '22px');
  assert.strictEqual(w('s', 'border'), '1px solid var(--glass-hair)');
  assert.strictEqual(w('n', 'background'), 'var(--surface-2)');
  assert.strictEqual(w('n', 'border-radius'), 'var(--r-control)');
  // v3.702 (UX-15): .notice left the list; no element ever carried it.
  const notice = rules.find(r => r.selectorText === '.privacy-note, .care-disclaimer-card .care-disclaimer');
  assert.doesNotMatch(notice.style.cssText, /glass/);
});

test('criterion 3: section text now sits on --ground; every text ink keeps its floor there, in both themes', (assert)=>{
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const T = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  const res = (t, v) => { for(let i = 0; i < 6 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)\)/g, (_, n) => T[t][n] || ''); return v; };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for(const t of ['dark', 'light']){
    const g = res(t, 'var(--ground)');
    assert.match(g, /^#[0-9A-Fa-f]{6}$/, t + ' ground');
    for(const ink of ['--text', '--text-2', '--text-muted']) assert.ok(ratio(res(t, `var(${ink})`), g) >= 4.5, `${t} ${ink} on the ground: ${ratio(res(t, `var(${ink})`), g).toFixed(2)}`);
    assert.ok(ratio(res(t, 'var(--text-3)'), g) >= 3, `${t} --text-3 (meta) on the ground`);
  }
});

run();
