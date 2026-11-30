'use strict';
// v3.701 (UX-61, owner 2026-11-24: A, the rest field): the floating layer.
//  - The rest pill is a small rest cover: the day's deep ink (--spot-deep),
//    the ring, the time (the display face, 21) and +15s / x in --rest-ink
//    (white on the coloured deep fields; --text on the white and off days and
//    with no day ink, whose deep field is a grey). --r-control, the float
//    shadow; the panel in the pill's ink; no blue.
//  - The undo pill: --surface-1, a 1px --rule-strong, --r-control, the float
//    shadow; one line at 15px; Undo the ink, 44 x 64, behind a 1px rule.
//  - The stack (the bug fix): while the rest pill shows (resting, the cover out
//    of view) the undo pill sits above it, never on it. Pure CSS (:has()). The
//    geometry is checked in the harness: tabs-undo-scrolled-* prints
//    "stack check ok" (Branch-1 prints FAIL: the boxes overlap).
//  - Unchanged: showUndoToast's 5 s and one-shot undo, role="status" /
//    aria-live="polite", the rest-timer behaviour.
//
// Real: every <style> block's CSSOM; showUndoToast over the real #undoToast
// markup with fake timers.
//
// Sabotage: put the undo pill at bar + 12 in every state (drop the :has()
// stack rules) and the stack test fails (and the harness prints FAIL).
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-floating-layer.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const sheetRules = [...new JSDOM(`<style>${[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')}</style>`).window.document.styleSheets[0].cssRules];
const rules = sheetRules.filter(r => r.selectorText);
const forSel = sel => rules.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const last = (sel, prop) => { let v = ''; for(const r of forSel(sel)) if(r.style.getPropertyValue(prop)) v = r.style.getPropertyValue(prop); return v; };

test('criterion 1: both pills are --r-control with the float shadow; neither reads blue, glass or a pill radius; Undo is the ink', (assert)=>{
  for(const sel of ['.rest-timer', ':root body .rest-timer', '.rest-timer.expanded', ':root body .rest-timer.expanded', '.undo-toast']){
    assert.ok(forSel(sel).length, sel + ': anchor');
    for(const r of forSel(sel)) assert.doesNotMatch(r.style.cssText, /plate-blue|glass-|radius-pill/, sel);
  }
  assert.strictEqual(last(':root body .rest-timer', 'border-radius'), 'var(--r-control)');
  assert.strictEqual(last(':root body .rest-timer.expanded', 'border-radius'), 'var(--r-control)');
  assert.strictEqual(last('.undo-toast', 'border-radius'), 'var(--r-control)');
  assert.strictEqual(last('.undo-toast', 'box-shadow'), 'var(--float-shadow)');
  assert.strictEqual(last(':root body .rest-timer', 'box-shadow'), 'var(--float-shadow)');
  assert.strictEqual(last('.undo-toast button', 'color'), 'var(--text)');
  assert.strictEqual(last(':root body .rest-timer', 'background'), 'var(--spot-deep, var(--surface-2))', 'the rest field');
  assert.strictEqual(last(':root body .rest-timer-time', 'font-family'), 'var(--font-display)');
  assert.strictEqual(last(':root body .rest-timer-time', 'font-size'), '21px');
  for(const sel of [':root body .rest-timer .rest-timer-panel-tier', ':root body .rest-timer .rt-adjust']) assert.strictEqual(last(sel, 'color'), 'var(--rest-ink)', sel + ': no blue in the panel');
  assert.strictEqual(last('.undo-toast span', 'white-space'), 'nowrap');
  assert.strictEqual(last('.undo-toast span', 'font-size'), '15px');
});

test('criterion 2 (CSS half): with the rest pill showing and the cover out of view, the undo pill sits above it; otherwise at bar + 12', (assert)=>{
  assert.strictEqual(last('.undo-toast', 'bottom'), 'calc(var(--above-bar) + 12px)', 'no pill: at bar + 12');
  assert.strictEqual(last(':root body .rest-timer', 'bottom') || last('.rest-timer', 'bottom'), 'calc(var(--above-bar) + 12px)', 'the rest pill at bar + 12');
  const stacked = last('body:not(.cover-in-view):has(#restTimer.active) .undo-toast', 'bottom');
  assert.strictEqual(stacked, 'calc(var(--above-bar) + 12px + var(--rest-pill-h) + 8px)');
  const root = rules.filter(r => r.selectorText === ':root' && r.style.getPropertyValue('--rest-pill-h')).pop();
  assert.strictEqual(root.style.getPropertyValue('--rest-pill-h').trim(), '68px', 'the 56px ring and 6px above and below');
  assert.strictEqual(last(':root body .rest-timer', 'padding'), '6px 6px 6px 8px', 'anchor: the padding the 68px assumes');
  assert.ok(forSel('body:not(.cover-in-view):has(#restTimer.active.expanded) .undo-toast').length, 'and above the expanded panel');
});

test('criterion 3: the time, controls and ring are at least 4.5:1 on the rest field for every day ink, in both themes; the undo text 4.5:1', (assert)=>{
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const T = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  const res = (t, v) => { for(let i = 0; i < 8 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)(?:,\s*([^)]+))?\)/g, (_, n, fb) => T[t][n] || fb || ''); return v.trim(); };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // Each day class's --spot-deep, and the pill's ink for it (the rules above).
  const deepOf = ink => forSel('.day-' + ink)[0].style.getPropertyValue('--spot-deep').trim();
  const whiteInk = new Set(forSel(':root body.day-red .rest-timer').length ? ['red', 'blue', 'yellow', 'green'] : []);
  assert.strictEqual(whiteInk.size, 4, 'anchor: the coloured days take white');
  for(const t of ['dark', 'light']){
    for(const ink of ['red', 'blue', 'yellow', 'green', 'white', 'off', null]){
      const bg = res(t, ink ? deepOf(ink) : 'var(--surface-2)');
      const fg = whiteInk.has(ink) ? '#FFFFFF' : res(t, 'var(--text)');
      assert.match(bg, /^#[0-9A-Fa-f]{6}$/, `${t} ${ink}: ${bg}`);
      assert.ok(ratio(fg, bg) >= 4.5, `${t} ${ink || 'no ink'}: ${ratio(fg, bg).toFixed(2)}`);
    }
    assert.ok(ratio(res(t, 'var(--text)'), res(t, 'var(--surface-1)')) >= 4.5, `${t}: the undo message and Undo`);
  }
});

test('criterion 4: Undo, +15s and x are at least 44 x 44', (assert)=>{
  assert.strictEqual(last('.undo-toast button', 'min-height'), '44px');
  assert.strictEqual(last('.undo-toast button', 'min-width'), '64px');
  for(const p of ['min-width', 'min-height']) assert.strictEqual(last(':root body .rest-timer .rt-add', p), '44px', p);
});

test('criterion 5: the real showUndoToast hides after 5000 ms and runs its undo once; #undoToast keeps role="status" and aria-live', async (assert)=>{
  const { window } = runJsdom(extractElementById(src, 'undoToast'), 'var undoToastTimeout = null; window.__undos = 0;',
    [extractFunction(src, 'showUndoToast')]);
  const d = window.document, toast = d.getElementById('undoToast');
  assert.strictEqual(toast.getAttribute('role'), 'status');
  assert.strictEqual(toast.getAttribute('aria-live'), 'polite');
  const clock = []; window.setTimeout = (fn, ms) => { clock.push({fn, ms}); return clock.length; }; window.clearTimeout = () => {};
  window.showUndoToast('Logged Bench Press 185×6', () => { window.__undos++; });
  assert.ok(toast.classList.contains('active'));
  assert.strictEqual(clock[clock.length - 1].ms, 5000);
  d.getElementById('undoToastBtn').click();
  await new Promise(r => setImmediate(r));
  assert.strictEqual(window.__undos, 1, 'once for the click');
  assert.ok(!toast.classList.contains('active'));
  window.showUndoToast('Cleared set', () => {});
  clock[clock.length - 1].fn();
  assert.ok(!toast.classList.contains('active'), 'hidden when the 5 s runs out');
});

run();
