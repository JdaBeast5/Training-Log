'use strict';
// v3.694 (UX-54, owner 2026-11-24: A, outlined): one text field. The nine
// field classes share one declaration block, as the cover's fields: a
// transparent fill, a 1px --text-3 boundary, --r-control, 48px tall, 12/14px
// padding, --text; each component rule keeps only its layout. Focus is the
// ink (border --text, a 2px --text outline at 2px), never the blue glow; the
// caret is the ink. Labels (.care-label) 13px --text-2.
//
// Real: jsdom's cascade over every <style> block, on one element per field
// class (in a view and in the Settings sheet); the real tokens per theme.
//
// Sabotage: restore background:var(--glass-fill) on .care-input and
// criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-field-grammar.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const FIELDS = [
  ['care', '<input class="care-input" id="care">'], ['search', '<input class="food-search-input" id="search">'],
  ['weight', '<div class="weight-input-row"><input id="weight"></div>'], ['macro', '<div class="macro-input-row"><input id="macro"></div>'],
  ['export', '<select class="history-export-select" id="export"></select>'], ['note', '<input class="set-note-input" id="note">'],
  ['gsearch', '<input class="gsearch-input" id="gsearch">'], ['custom', '<div class="custom-form"><input type="text" id="custom"></div>'],
  ['program', '<select class="program-select" id="program"></select>'],
];
const { window } = new JSDOM(`<style>${CSS}</style><body><div id="logView">${FIELDS.map(f => f[1]).join('')}<label class="care-label" id="lab">Pain</label></div>
  <div class="settings-panel-body"><div class="card"><input class="care-input" id="sett"></div></div></body>`);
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
function w(id, prop, state){
  const el = window.document.getElementById(id); let best = null;
  rules.forEach((r, order) => { for(const sel of r.selectorText.split(/,(?![^(]*\))/).map(x => x.trim())){
    const bare = state ? sel.replace(new RegExp(':' + state + '(?![\\w-])', 'g'), '') : sel;
    if(!state && /:(focus|hover|active|focus-visible|disabled)(?![\w-])|::/.test(sel)) continue;
    if(state && bare === sel) continue;
    let hit = false; try{ hit = el.matches(bare); }catch(e){}
    const v = hit && r.style.getPropertyValue(prop); if(!v) continue;
    const key = [...specificity(sel), order]; if(!best || greater(key, best.key)) best = {key, v: v.trim()};
  } });
  return best ? best.v : '';
}
const ids = [...FIELDS.map(f => f[0]), 'sett'];

test('criterion 1: every field class resolves to the outlined field; no rule reaching a field reads --glass-fill, --rim, --focus-ring-glow or --plate-blue', (assert)=>{
  for(const id of ids){
    assert.strictEqual(w(id, 'background'), 'transparent', id);
    assert.strictEqual(w(id, 'border'), '1px solid var(--text-3)', id);
    assert.strictEqual(w(id, 'border-radius'), 'var(--r-control)', id);
    assert.strictEqual(w(id, 'min-height'), '48px', id);
    assert.strictEqual(w(id, 'box-shadow'), 'none', id);
    const el = window.document.getElementById(id);
    const reaching = rules.filter(r => r.selectorText.split(/,(?![^(]*\))/).some(sel => { try{ return el.matches(sel.trim().replace(/::?[\w-]+(\([^)]*\))?/g, '') || '*'); }catch(e){ return false; } }));
    const bad = reaching.filter(r => !/^:root/.test(r.selectorText)).filter(r => /var\(--glass-fill\)|var\(--rim\)|var\(--focus-ring-glow\)|var\(--plate-blue\)/.test(r.style.cssText)).map(r => r.selectorText);
    assert.deepStrictEqual(bad, [], id);
  }
  assert.strictEqual(w('program', 'padding-right'), '36px', 'the picker keeps room for its chevron');
});

test('focus is the ink: border --text and a 2px --text outline, no glow; the caret is the ink; labels are 13px --text-2', (assert)=>{
  for(const id of ['care', 'search', 'program']){
    assert.strictEqual(w(id, 'border-color', 'focus'), 'var(--text)', id);
    const ring = w(id, 'outline', 'focus-visible') || w(id, 'outline', 'focus');
    assert.strictEqual(ring, '2px solid var(--text)', id + ' (keyboard focus ring)');
    assert.ok(['none', ''].includes(w(id, 'box-shadow', 'focus')), id + ': no glow');
  }
  assert.strictEqual(w('care', 'caret-color'), 'var(--text)');
  assert.strictEqual(w('lab', 'font-size'), '13px');
  assert.strictEqual(w('lab', 'color'), 'var(--text-2)');
});

test('criterion 2: the --text-3 boundary is at least 3:1 on every surface a field sits on (ground, surface-1, Settings\' surface-2), both themes', (assert)=>{
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const T = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  const res = (t, v) => { for(let i = 0; i < 6 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)\)/g, (_, n) => T[t][n] || ''); return v; };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for(const t of ['dark', 'light']) for(const surf of ['--ground', '--surface-1', '--surface-2', '--surface2']){
    const b = res(t, 'var(--text-3)'), g = res(t, `var(${surf})`);
    assert.match(g, /^#[0-9A-Fa-f]{6}$/, `${t} ${surf} resolves`);
    assert.ok(ratio(b, g) >= 3, `${t}: --text-3 on ${surf} ${ratio(b, g).toFixed(2)}`);
  }
});

test('criterion 3: every field is at least 16px (the iOS zoom guard still applies)', (assert)=>{
  const guard = rules.find(r => r.selectorText === 'input, select, textarea' && r.style.getPropertyValue('font-size'));
  assert.strictEqual(guard.style.getPropertyValue('font-size'), '16px');
  assert.strictEqual(guard.style.getPropertyPriority('font-size'), 'important');
});

// v3.774 (owner, 2026-12-07): every text field's hint (::placeholder) is the
// muted ink in the text face. It had no colour of its own, so iOS Safari drew
// its own light grey, which read as text already typed (Coach's form-feedback
// fields). jsdom has no ::placeholder cascade, so this walks the real rules:
// for each field, every rule ending in ::placeholder whose base selector
// matches it, last one wins per property (the rules here share specificity
// or rise with source order). Sabotage: drop the shared rule and Coach's two
// fields (care-input) lose their colour.
test('every text field\'s placeholder is --text-muted in --font-sans (Coach\'s fields included)', (assert)=>{
  const doc = window.document;
  doc.body.insertAdjacentHTML('beforeend', '<div id="coachView"><input type="text" id="coachExerciseInput" class="care-input"><input type="text" id="coachFocusInput" class="care-input"><textarea class="care-input care-textarea" id="ta"></textarea></div>');
  const rules = [];
  const walk = list => { for(const r of list){ if(r.cssRules && !r.style) walk(r.cssRules); else if(r.style && r.selectorText && r.selectorText.includes('::placeholder')) rules.push(r); } };
  for(const sh of doc.styleSheets) walk(sh.cssRules);
  assert.ok(rules.length > 10, 'anchor: placeholder rules parsed (' + rules.length + ')');
  const ph = el => { const out = {}; for(const r of rules) for(const sel of r.selectorText.split(',')){
    const m = /^(.*)::placeholder$/.exec(sel.trim()); if(!m || /:focus/.test(m[1])) continue;
    let hit = false; try{ hit = el.matches(m[1]); }catch(e){}
    if(hit) for(const p of ['color', 'font-family', 'opacity']){ const v = r.style.getPropertyValue(p); if(v) out[p] = v.trim(); } } return out; };
  const ids = ['care', 'search', 'weight', 'macro', 'note', 'gsearch', 'custom', 'sett', 'coachExerciseInput', 'coachFocusInput', 'ta'];
  for(const id of ids){
    const p = ph(doc.getElementById(id));
    assert.strictEqual(p.color, 'var(--text-muted)', id + ' ' + JSON.stringify(p));
    assert.strictEqual(p['font-family'], 'var(--font-sans)', id);
    assert.ok(p.opacity === undefined || Number(p.opacity) >= 0.8, id + ' opacity ' + p.opacity);
  }
  assert.strictEqual(ph(doc.getElementById('coachFocusInput')).opacity, '1', 'Coach\'s hint is not faded again by the browser');
});

run();
