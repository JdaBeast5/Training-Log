'use strict';
// v3.697 (UX-57): sheets open on themselves, and the exercise history sheet's
// figures are ruled columns.
//  - syncFocusTrap focuses the dialog (the overlay with role="dialog", else
//    the dialog inside it), with tabindex="-1", not its first control: no
//    ring round "Done", and VoiceOver reads the sheet's name first. Tab then
//    goes to the first control (handleFocusTrapKeydown). Openers that place
//    focus on purpose still do (they run after, on a timeout).
//  - --focus-ring-color is the ink (was a light blue).
//  - .sub-modal-sheet / .calendar-modal-sheet lose the plate-blue halo.
//  - .exh-stats shares .finish-totals' rules (no tiles, display-face figures);
//    .exh-vol / .exh-sets 14px --text-2, no mono; the two sheet titles are the
//    display face (30).
//
// Real: the focus trap (FOCUSABLE_SELECTOR, SCROLL_LOCK_OVERLAYS,
// OVERLAY_CLOSERS, openOverlayEl, hiddenFromFocus, focusableWithin,
// handleOverlayEscape, handleFocusTrapKeydown, syncFocusTrap and the real
// MutationObserver wiring, initScrollLock), openExerciseHistory /
// closeExerciseHistory, openDaySheet and the real #coachFab click listener,
// over the real overlay markup; every <style> block's CSSOM.
//
// Sabotage: put items[0].focus() back in syncFocusTrap and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-sheet-focus-and-figures.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function statement(startText){
  const i = src.indexOf(startText);
  if(i === -1 || src.indexOf(startText, i + 1) !== -1) throw new Error('expected exactly one: ' + startText);
  return src.slice(i, src.indexOf('\n});', i) + 4);
}
const TRAP = [extractConst(src, 'SCROLL_LOCK_OVERLAYS'), 'let scrollLockY = 0, scrollLockActive = false;', extractConst(src, 'OVERLAY_CLOSERS'), extractConst(src, 'FOCUSABLE_SELECTOR'),
  'let focusTrapEl = null; let focusTrapReturn = null;',
  ...['anyOverlayOpen', 'openOverlayEl', 'hiddenFromFocus', 'focusableWithin', 'handleOverlayEscape', 'handleFocusTrapKeydown', 'syncFocusTrap', 'syncScrollLock', 'syncOverlayState', 'initScrollLock'].map(n => extractFunction(src, n))];

function mount(){
  const markup = '<button id="opener">Bench Press</button><button id="coachFab">Coach</button>' + extractElementById(src, 'exHistoryOverlay') + extractElementById(src, 'daySheet') + extractElementById(src, 'coachFabModal');
  const { window } = runJsdom(markup, `
    window.scrollTo = ()=>{};
    async function buildExerciseHistoryHtml(){ return '<div class="exh-stats"><div><b>9</b><span>sessions</span></div></div>'; }
    function renderTabs(){ document.getElementById('tabs').innerHTML = '<button class="tab">Day 1</button><button class="tab active">Day 2</button>'; }
    var reorderMode = false, coachChatHistory = [], activeProgram = 'strength'; // v3.821 (UX-120): openDaySheet shows Edit routine for a custom program
    function renderCoachChatLog(){} async function getApiKey(){ return 'k'; }
    function closeExerciseSubModal(){} function closeCalendarModal(){} function closeBarcodeScanner(){} function closeUserPicker(){} function closeExEdit(){}
    function closeGlobalSearch(){} function closeSettings(){} function closeWhatsNew(){} function closeNavMoreOverlay(){} function closeFinishSheet(){} function closeRecapSheet(){}`,
    [...TRAP, extractFunction(src, 'openExerciseHistory'), extractFunction(src, 'closeExerciseHistory'), extractFunction(src, 'openDaySheet'), extractFunction(src, 'closeDaySheet'), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'), extractFunction(src, 'isCustomProgramKey'),
     statement("document.getElementById('coachFab').addEventListener('click',"), 'initScrollLock();']);
  return window;
}
const flush = w => new Promise(r => w.setTimeout(r, 0));
const key = (w, k, shift) => w.document.dispatchEvent(new w.KeyboardEvent('keydown', {key: k, shiftKey: !!shift, bubbles: true, cancelable: true}));

test('criterion 2: the real openExerciseHistory lands focus on #exHistoryOverlay (tabindex -1); Tab goes to its first control; Escape closes and returns focus to the opener', async (assert)=>{
  const w = mount(); const d = w.document;
  d.getElementById('opener').focus();
  await w.openExerciseHistory(0, {name: 'Bench Press'});
  await flush(w);
  const sheet = d.getElementById('exHistoryOverlay');
  assert.ok(sheet.classList.contains('active'), 'anchor: open');
  assert.strictEqual(d.activeElement, sheet, 'focus on the sheet itself, not "Done"');
  assert.strictEqual(sheet.getAttribute('tabindex'), '-1');
  assert.strictEqual(sheet.getAttribute('aria-labelledby'), 'exHistoryTitle', 'so VoiceOver reads its name');
  key(w, 'Tab');
  const first = w.focusableWithin(sheet)[0];
  assert.ok(first, 'anchor: a control');
  assert.strictEqual(d.activeElement, first, 'Tab moves to the first control');
  key(w, 'Escape'); await flush(w);
  assert.ok(!sheet.classList.contains('active'), 'Escape closes it');
  assert.strictEqual(d.activeElement, d.getElementById('opener'), 'focus returns to the opener');
});

test('criterion 3: openers that place focus still win: the day sheet its active day, the coach sheet its input', async (assert)=>{
  const w = mount(); const d = w.document;
  w.openDaySheet(); await flush(w); await flush(w);
  assert.strictEqual(d.activeElement && d.activeElement.textContent, 'Day 2', 'the day being shown');
  w.closeDaySheet(); await flush(w);
  d.getElementById('coachFab').click();
  await new Promise(r => w.setTimeout(r, 400));
  assert.strictEqual(d.activeElement, d.getElementById('floatingChatInput'), 'the coach input');
});

test('a sheet whose dialog is inside it (the coach panel) focuses the dialog, not the bare wrapper', async (assert)=>{
  const w = mount(); const d = w.document;
  d.getElementById('coachFabModal').classList.add('active'); await flush(w);
  assert.strictEqual(d.activeElement, d.getElementById('coachFabPanel'));
});

const sheetRules = [...new JSDOM(`<style>${[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')}</style>`).window.document.styleSheets[0].cssRules];
const rules = sheetRules.filter(r => r.selectorText);
const forSel = sel => rules.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const last = (sel, prop) => { let v = ''; for(const r of forSel(sel)) if(r.style.getPropertyValue(prop)) v = r.style.getPropertyValue(prop); return v; };

test('criterion 1: the history figures are the finish sheet\'s ruled columns; no mono; no blue halo on the sheet frames; display-face titles', (assert)=>{
  assert.strictEqual(last('.exh-stats > div', 'background'), '');
  assert.ok(['', '0px'].includes(last('.exh-stats > div', 'border-radius')));
  assert.ok(forSel('.exh-stats').some(r => r.selectorText.includes('.finish-totals')), 'shares .finish-totals\' rule');
  assert.strictEqual(last('.exh-stats b', 'font-family'), 'var(--font-display)');
  assert.strictEqual(last('.exh-stats span', 'color'), 'var(--text-2)');
  for(const sel of ['.exh-vol', '.exh-sets']){
    assert.doesNotMatch(last(sel, 'font-family'), /mono/, sel);
    assert.strictEqual(last(sel, 'font-size'), '14px', sel);
    assert.strictEqual(last(sel, 'color'), 'var(--text-2)', sel);
  }
  for(const sel of ['.sub-modal-sheet', '.calendar-modal-sheet']) for(const r of forSel(sel)) assert.doesNotMatch(r.style.getPropertyValue('box-shadow'), /plate-blue/, sel);
  for(const id of ['#exHistoryTitle', '#globalSearchTitle']){ assert.strictEqual(last(id, 'font-family'), 'var(--font-display)'); assert.strictEqual(last(id, 'font-size'), '30px'); }
});

test('criterion 4: --focus-ring-color is the ink, at least 3:1 on --ground, --surface-1 and --surface-2 in both themes', (assert)=>{
  const props = list => { const m = {}; for(const r of list) for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p.startsWith('--')) m[p] = r.style.getPropertyValue(p).trim(); } return m; };
  const top = sel => rules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const T = {dark: props([...top(':root'), ...top(':root body')]), light: props([...top(':root'), ...top(':root body'), ...lightBody])};
  const res = (t, v) => { for(let i = 0; i < 6 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)\)/g, (_, n) => T[t][n] || ''); return v; };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert.strictEqual(T.dark['--focus-ring-color'], 'var(--text)');
  for(const t of ['dark', 'light']) for(const s of ['--ground', '--surface-1', '--surface-2']){
    const ring = res(t, 'var(--focus-ring-color)'), g = res(t, `var(${s})`);
    assert.match(ring, /^#[0-9A-Fa-f]{6}$/, t);
    assert.ok(ratio(ring, g) >= 3, `${t} ring on ${s}: ${ratio(ring, g).toFixed(2)}`);
  }
});

run();
