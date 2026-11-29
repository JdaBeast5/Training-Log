'use strict';
// v3.683 (UX-43): state notes are flat, with a state bar and no glow. The
// goal-feedback notes, the care banners, the current-cycle and program
// recommendation banners, the progress badges, the supplement streak, the
// exercise caution and the backdating date bar were tinted fills with a
// coloured border, coloured text and a coloured glow. Now each is --surface-2
// with a 4px left bar in the state ink (--positive, --warning, --negative,
// or --text-3 where it only informs), text in --text, and no box-shadow. The
// state inks are named tokens aliased to today's plate colours, per theme.
//
// Real CSSOM (tokens per theme from the real :root rules), the real
// renderNutritionTrend insight (its chart stubbed at renderDayValueTrend),
// UX-01's contrast.
//
// Sabotage: restore the yellow glow on .goal-feedback-warn and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-state-notes.js');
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
const all = []; (function walk(l){ for(const r of l){ if(r.selectorText) all.push(r); else if(r.cssRules) walk(r.cssRules); } })(rules);
const named = sel => all.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));

// Each note and the ink its meaning takes.
const NOTES = {'.goal-feedback-good': '--positive', '.goal-feedback-warn': '--warning', '.goal-feedback-neutral': '--text-3',
  '.care-banner-urgent': '--negative', '.care-banner-caution': '--warning', '.cycle-current-banner': '--text-3',
  '.program-rec-banner': '--positive', '.progress-badge': '--warning', '.progress-badge-deload': '--negative',
  '.supplement-streak': '--positive', '.ex-caution': '--negative', '.log-date-bar.backdating': '--warning'};

test('criterion 1 (CSSOM): no listed note has a plate-tinted background or a coloured box-shadow (offenders printed)', (assert)=>{
  const offenders = [];
  for(const sel of Object.keys(NOTES)) for(const r of named(sel)){
    for(const p of ['background', 'background-color', 'background-image', 'box-shadow'])
      if(/plate-[a-z]+-rgb/.test(r.style.getPropertyValue(p))) offenders.push(`${r.selectorText} ${p}`);
  }
  assert.deepStrictEqual(offenders, []);
});

test('criterion 2: each has a 4px left bar in its state ink, and text in the ink; the nutrition insight for an under-target week is a goal-feedback-warn note on the --warning bar', (assert)=>{
  for(const [sel, ink] of Object.entries(NOTES)){
    const r = named(sel).find(x => x.style.getPropertyValue('border-left'));
    assert.ok(r, 'a left bar on ' + sel);
    assert.strictEqual(r.style.getPropertyValue('border-left'), `4px solid var(${ink})`, sel);
    if(sel !== '.log-date-bar.backdating') assert.strictEqual(r.style.getPropertyValue('box-shadow'), 'none', sel);
  }
  const { window } = runJsdom('', `
    var targets = {cal: 2400}; function getAnalysisTrendRangeDays(){ return 14; } function icon(n){ return '<svg data-i="' + n + '"></svg>'; }
    window.__opts = null; function renderDayValueTrend(id, totals, opts){ window.__opts = opts; }`,
    [extractFunction(src, 'renderNutritionTrend'), "renderNutritionTrend({'2026-11-20': {cal: 1800}, '2026-11-21': {cal: 1900}});"]);
  const ins = window.__opts.insight([1800, 1900], 1850, 2400);
  assert.strictEqual(ins.status, 'warn', 'an under-target week warns');
  // renderDayValueTrend maps status warn to the goal-feedback-warn class (unchanged markup).
  assert.ok(src.includes("insight.status==='warn'?'goal-feedback-warn'"), 'anchor: the class it renders');
});

test('criterion 3: the note text (--text) on --surface-2 is at least 4.5:1, and every state bar on it at least 3:1, in both themes', (assert)=>{
  for(const t of ['dark', 'light']){
    const bg = resolve('var(--surface-2)', t);
    assert.ok(/^#[0-9a-f]{6}$/i.test(bg), `anchor: ${t} --surface-2 resolves (${bg})`);
    assert.ok(contrast(resolve('var(--text)', t), bg) >= 4.5, `${t} text`);
    for(const ink of ['--positive', '--warning', '--negative']){
      const c = contrast(resolve(`var(${ink})`, t), bg);
      assert.ok(c >= 3, `${t} ${ink}: ${c.toFixed(2)}`);
    }
  }
});

test('criterion 4: --positive, --warning and --negative exist in both theme rules and equal today\'s green, yellow and red', (assert)=>{
  for(const t of ['dark', 'light']){
    assert.strictEqual(resolve('var(--positive)', t), resolve('var(--plate-green)', t), t);
    assert.strictEqual(resolve('var(--warning)', t), resolve('var(--plate-yellow)', t), t);
    assert.strictEqual(resolve('var(--negative)', t), resolve('var(--plate-red)', t), t);
  }
  assert.strictEqual(resolve('var(--warning)', 'dark'), '#F5C518', 'snapshot');
  assert.strictEqual(resolve('var(--warning)', 'light'), '#8F6200', 'snapshot');
  assert.strictEqual((src.match(/--warning:var\(--plate-yellow\)/g) || []).length, 2, 'declared in both theme rules');
});

run();
