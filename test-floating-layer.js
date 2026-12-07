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
  // 2026-12-06 (v3.731, UX-99): showUndoToast measures the cover's controls (syncUndoToastClearance) now and a frame later.
  const { window } = runJsdom(extractElementById(src, 'undoToast'), 'var undoToastTimeout = null; window.__undos = 0; window.requestAnimationFrame = () => 0;',
    [extractFunction(src, 'syncUndoToastClearance'), extractFunction(src, 'showUndoToast')]);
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

// v3.731 (UX-99): while the cover is in view, the undo pill takes the lowest
// slot above its place that no visible cover control crosses (--undo-clear).
// Real syncUndoToastClearance and showUndoToast over the real #undoToast, with
// getBoundingClientRect stubbed (jsdom has no layout): a 874-tall screen, the
// tab bar at 800, the pill 46 tall, so it starts with its foot at 788.
function clearPage(rows){
  const cover = '<section id="upNext">' + rows.map(([id, , , hidden]) => hidden ? `<div hidden><button id="${id}"></button></div>` : `<div><button id="${id}"></button></div>`).join('') + '</section><div class="nav-pills" id="bar"></div>';
  const { window } = runJsdom(cover + extractElementById(src, 'undoToast'), 'var undoToastTimeout = null; window.requestAnimationFrame = () => 0;',
    [extractFunction(src, 'syncUndoToastClearance'), extractFunction(src, 'showUndoToast')]);
  Object.defineProperty(window, 'innerHeight', {value: 874, configurable: true});
  const d = window.document, rect = (top, bottom) => () => ({top, bottom, left: 18, right: 384, width: 366, height: bottom - top});
  for(const [id, top, bottom] of rows) d.getElementById(id).getBoundingClientRect = rect(top, bottom);
  d.getElementById('bar').getBoundingClientRect = rect(800, 874);
  return { window, d, clear: () => d.body.style.getPropertyValue('--undo-clear') };
}
test('UX-99 criterion 1: in view, the real sync puts the pill 8 above the controls in its way (--undo-clear = 874 - 692 = 182px); a hidden row is skipped', (assert)=>{
  // Log 700-756 and Skip rest 768-824 meet the pill's 742-788, so it moves to
  // 8 above Log (foot 692); the chips 600-640 don't meet 646-692. The hidden row
  // at 650-690 would have pushed it higher.
  const p = clearPage([['log', 700, 756], ['skip', 768, 824], ['chip', 600, 640], ['ghost', 650, 690, true]]);
  p.d.body.classList.add('cover-in-view');
  p.window.syncUndoToastClearance();
  assert.strictEqual(p.clear(), '182px');
  // Out of view: the property is removed (the pill keeps its place).
  p.d.body.classList.remove('cover-in-view');
  p.window.syncUndoToastClearance();
  assert.strictEqual(p.clear(), '');
});
test('UX-99 criterion 1: nothing in the way leaves it unset; a stack of rows moves it above them all; off-screen rows don\'t count', (assert)=>{
  const free = clearPage([['log', 600, 656]]);
  free.d.body.classList.add('cover-in-view'); free.window.syncUndoToastClearance();
  assert.strictEqual(free.clear(), '', 'the pill at its place meets nothing');
  const stack = clearPage([['skip', 760, 790], ['log', 700, 756], ['chip', 640, 690], ['below', 900, 950]]);
  stack.d.body.classList.add('cover-in-view'); stack.window.syncUndoToastClearance();
  assert.strictEqual(stack.clear(), String(874 - (640 - 8)) + 'px', 'above the chips too: 874 - 632');
});
test('UX-99: the real showUndoToast measures before it shows the pill', (assert)=>{
  const p = clearPage([['log', 700, 756]]);
  p.d.body.classList.add('cover-in-view');
  p.window.setTimeout = () => 1; p.window.clearTimeout = () => {};
  p.window.showUndoToast('Logged Bench Press 185×6', () => {});
  assert.ok(p.d.getElementById('undoToast').classList.contains('active'));
  assert.strictEqual(p.clear(), String(874 - 692) + 'px');
});
test('UX-99 criterion 2: the in-view rule exists once and reads --undo-clear (falling back to bar + 12); UX-61\'s two out-of-view rules are unchanged', (assert)=>{
  const inView = forSel('body.cover-in-view .undo-toast');
  assert.strictEqual(inView.length, 1);
  assert.strictEqual(inView[0].style.getPropertyValue('bottom'), 'var(--undo-clear, calc(var(--above-bar) + 12px))');
  assert.strictEqual(last('body:not(.cover-in-view):has(#restTimer.active) .undo-toast', 'bottom'), 'calc(var(--above-bar) + 12px + var(--rest-pill-h) + 8px)');
  assert.strictEqual(last('body:not(.cover-in-view):has(#restTimer.active.expanded) .undo-toast', 'bottom'), 'calc(var(--above-bar) + 12px + var(--rest-pill-h) + var(--rest-timer-expand-h, 220px) + 8px)');
  assert.strictEqual(last('.undo-toast', 'bottom'), 'calc(var(--above-bar) + 12px)', 'its place, everywhere else');
  assert.strictEqual((src.match(/syncUndoToastClearance\(\); \/\/ v3\.731/g) || []).length, 2, 'called from showUndoToast and (while the pill is up) the cover-in-view observer');
});

// v3.781: while a drop is offered (UX-104 puts the lift row, the numeral and the
// cue right above Log drop), the pill steps over that text too, not only the
// buttons; otherwise only the buttons, as before. Sabotage: buttons only, and the
// pill lands on the cue (182px).
test('v3.781: during a drop offer the pill clears the cue, the weight and the lift name; without the offer, buttons only', (assert)=>{
  const build = offer => {
    const { window } = runJsdom(`<section id="upNext" class="${offer ? 'is-drop-offer' : ''}"><div class="cover-lift-row" id="lift"></div><div id="upNextNumeral"></div>
      <div class="cover-drop"><span class="cover-drop-what" id="cue"></span><button id="log"></button><button id="skip"></button></div></section><div class="nav-pills" id="bar"></div>` + extractElementById(src, 'undoToast'),
      'var undoToastTimeout = null; window.requestAnimationFrame = () => 0;', [extractFunction(src, 'syncUndoToastClearance')]);
    Object.defineProperty(window, 'innerHeight', {value: 874, configurable: true});
    const d = window.document, rect = (top, bottom) => () => ({top, bottom, left: 18, right: 384, width: 366, height: bottom - top});
    // 402 after UX-104: lift 545-575, numeral 580-660, cue 685-725, Log drop / Not now 736-792, bar at 800.
    for(const [id, t, b] of [['lift', 545, 575], ['upNextNumeral', 580, 660], ['cue', 685, 725], ['log', 736, 792], ['skip', 736, 792], ['bar', 800, 874]]) d.getElementById(id).getBoundingClientRect = rect(t, b);
    d.body.classList.add('cover-in-view'); window.syncUndoToastClearance();
    return d.body.style.getPropertyValue('--undo-clear');
  };
  assert.strictEqual(build(true), String(874 - (545 - 8)) + 'px', 'above the lift name: 874 - 537');
  assert.strictEqual(build(false), String(874 - (736 - 8)) + 'px', 'no offer: 8 above the buttons only, as UX-99');
});

run();
