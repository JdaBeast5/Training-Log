'use strict';
// v3.687 (UX-53): buttons are the ink rectangle or the secondary control,
// never a pill. Today's main action is a 14px-radius ink rectangle
// (.cover-go); elsewhere the primary (.save-btn) was a glowing pill and the
// secondaries glass pills. Now:
//  - .save-btn: --r-control, 52px tall, no glow, 16/600, --text fill.
//  - .switch-profile-btn, .custom-toggle, .photo-log-btn, .reorder-btn,
//    .settings-jump, .finish-share share ONE declaration block: UX-38's
//    secondary control (--surface-2, a 1px --rule, --r-control, --text at
//    15/600, 44pt).
//  - .reorder-btn.active selects in the ink (UX-42's grammar).
//
// Real CSSOM: jsdom's cascade over every <style> block, on one element per class.
//
// Sabotage: restore border-radius:var(--radius-pill) on .save-btn and
// criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-button-grammar.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const SECONDARY = ['switch-profile-btn', 'custom-toggle', 'photo-log-btn', 'reorder-btn', 'settings-jump', 'finish-share'];
const ALL = ['save-btn', ...SECONDARY];
const { window } = new JSDOM(`<style>${CSS}</style><body>${ALL.map(c => `<button class="${c}" id="b-${c}">Label</button>`).join('')}<button class="reorder-btn active" id="b-active">On</button></body>`);
const sheetRules = [...window.document.styleSheets[0].cssRules];
const rules = sheetRules.filter(r => r.selectorText); // the base cascade (no @media)
// The cascade as test-ink-affordances.js: rules matching the element, by specificity then source order.
function specificity(sel){
  let s = sel.replace(/::[\w-]+/g, ' '); const notArgs = [];
  s = s.replace(/:not\(([^)]*)\)/g, (_, a) => { notArgs.push(a); return ' '; });
  const ids = (s.match(/#[\w-]+/g) || []).length, cls = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) || []).length;
  const types = (s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]*\]|:[\w-]+/g, ' ').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
  return notArgs.map(specificity).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [ids, cls, types]);
}
const greater = (a, b) => { for(let i = 0; i < a.length; i++) if(a[i] !== b[i]) return a[i] > b[i]; return false; };
function winning(el, prop){
  let best = null;
  rules.forEach((r, order) => {
    for(const sel of r.selectorText.split(/,(?![^(]*\))/).map(x => x.trim())){
      let hit = false; try { hit = el.matches(sel); } catch(e){}
      const v = hit && r.style.getPropertyValue(prop); if(!v) continue;
      const key = [...specificity(sel), order];
      if(!best || greater(key, best.key)) best = {key, v: v.trim()};
    }
  });
  return best ? best.v : '';
}
const $ = id => window.document.getElementById(id);
const w = (id, prop) => winning($(id), prop);
const reaching = el => rules.filter(r => r.selectorText.split(/,(?![^(]*\))/).some(sel => { try{ return el.matches(sel.trim().replace(/::?(hover|active|focus|focus-visible|before|after|disabled)\b/g, '') || '*'); }catch(e){ return false; } }));

test('criterion 1: no pill, no glass, no glow on the seven buttons; each resolves to --r-control (14px)', (assert)=>{
  assert.strictEqual(rules.filter(r => r.selectorText === ':root' && r.style.getPropertyValue('--r-control')).pop().style.getPropertyValue('--r-control').trim(), '14px', 'anchor: --r-control is 14px');
  for(const c of ALL){
    const el = window.document.getElementById('b-' + c);
    assert.strictEqual(w('b-' + c, 'border-radius'), 'var(--r-control)', c);
    const bad = reaching(el).filter(r => /var\(--radius-pill\)|var\(--glass-fill\)|var\(--glass-hair\)|var\(--cta-glow\)/.test(r.style.cssText)).map(r => r.selectorText);
    assert.deepStrictEqual(bad, [], c + ': reads a pill, glass or glow');
  }
});

test('the six secondaries share one declaration block: --surface-2, a 1px --rule, --text at 15/600', (assert)=>{
  const shared = rules.filter(r => SECONDARY.every(c => r.selectorText.split(',').map(s => s.trim()).includes('.' + c)));
  assert.strictEqual(shared.length, 1, 'one block');
  const st = shared[0].style;
  assert.strictEqual(st.getPropertyValue('background'), 'var(--surface-2)');
  assert.strictEqual(st.getPropertyValue('border'), '1px solid var(--rule)');
  assert.strictEqual(st.getPropertyValue('color'), 'var(--text)');
  assert.strictEqual(st.getPropertyValue('font-size'), '15px');
  assert.strictEqual(st.getPropertyValue('font-weight'), '600');
  for(const c of SECONDARY){
    assert.strictEqual(w('b-' + c, 'background'), 'var(--surface-2)', c + ': the fill wins the cascade');
    assert.strictEqual(w('b-' + c, 'color'), 'var(--text)', c);
  }
  assert.strictEqual(w('b-active', 'background'), 'var(--text)', '.reorder-btn.active: the ink');
  assert.strictEqual(w('b-active', 'color'), 'var(--surface-1)');
});

test('criterion 2: each secondary is at least 44px tall, the primary at least 48px (52)', (assert)=>{
  for(const c of SECONDARY) assert.ok(parseFloat(w('b-' + c, 'min-height')) >= 44, c + ': ' + w('b-' + c, 'min-height'));
  assert.strictEqual(w('b-save-btn', 'min-height'), '52px');
  assert.strictEqual(w('b-save-btn', 'font-size'), '16px');
  assert.strictEqual(w('b-save-btn', 'background'), 'var(--text)');
  assert.ok(['', 'none'].includes(w('b-save-btn', 'box-shadow')), 'no glow: ' + w('b-save-btn', 'box-shadow'));
});

test('criterion 3: each label is at least 4.5:1 on its own fill, in both themes', (assert)=>{
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  assert.ok(lightBody.length, 'anchor: the light theme block');
  const THEMES = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  for(const [name, T] of Object.entries(THEMES)){
    for(const t of ['--text', '--surface-1', '--surface-2', '--ground']) assert.match(T[t], /^#[0-9A-Fa-f]{6}$/, name + ' ' + t + ' resolves to a hex');
    assert.ok(ratio(T['--text'], T['--surface-2']) >= 4.5, name + ': secondary ' + ratio(T['--text'], T['--surface-2']).toFixed(2));
    assert.ok(ratio(T['--ground'], T['--text']) >= 4.5, name + ': primary');
    assert.ok(ratio(T['--surface-1'], T['--text']) >= 4.5, name + ': the active toggle');
  }
});

run();
