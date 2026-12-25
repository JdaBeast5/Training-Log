'use strict';
// v3.718 (UX-75): unfolded, the tab bar, date bar, toasts and sheets match the
// panes. --open-col-w assumed 18px gutters on both sides ("- 36px"); with the
// iPhone Duo's 84pt right inset the panes are 412.5 wide but the chrome was
// 445.5, so the bar ran 9pt into the right pane and hid its first letters.
// The open-posture :root now restates .wrap's gutters as --open-gutter-l/-r
// (with the side margin inline, since --gutter-*/--wrap-side-margin live on
// .wrap) and the column tokens read them. With no insets, every value is v3.701's.
//
// Real: the open-posture rule from index.html's own <style>, read through
// jsdom's CSSOM, and its token text evaluated by cssPx (testHelpers, shared
// with test-open-screen-2-0.js) at the Duo's 951 / 84 and at 904 with none.
//
// Sabotage: restore "- 36px" in --open-col-w and criterion 2's 412.5 fails.
const { JSDOM } = require('jsdom');
const { cssPx, readIndexSource, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-open-col-gutters.js');
const src = readIndexSource();
const OPEN_MEDIA = '(min-width:760px) and (min-height:560px), (horizontal-viewport-segments: 2) and (min-height:560px)';

function openRoot(){
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const { window } = new JSDOM(`<!DOCTYPE html><style>${css}</style>`);
  const norm = t => t.replace(/\s+/g, '');
  const found = [];
  const walk = rules => { for(const r of rules){
    if(r.media && norm(r.media.mediaText) === norm(OPEN_MEDIA)){
      for(const inner of r.cssRules) if(inner.selectorText === ':root' && inner.style.getPropertyValue('--open-col-w')) found.push(inner.style);
    }
    if(r.cssRules && !r.media) walk(r.cssRules);
  } };
  walk(window.document.styleSheets[0].cssRules);
  if(found.length !== 1) throw new Error('expected one open-posture :root with --open-col-w, found ' + found.length);
  return found[0];
}
const ROOT = openRoot();
const get = n => ROOT.getPropertyValue(n).trim();
function vars(vw, insets){
  const v = {vw, insets};
  for(const n of ['--wrap-max', '--pane-gap', '--rail-w' /* v3.723 (UX-82) */, '--open-gutter-l', '--open-gutter-r', '--open-col-left', '--open-col-w', '--open-col2-left', '--open-col2-w']) v[n] = get(n);
  return v;
}

test('criterion 1: in the CSSOM, --open-col-w reads both open gutters and no longer subtracts 36px; --open-gutter-r reads the right inset', (assert)=>{
  const w = get('--open-col-w');
  assert.match(w, /var\(--open-gutter-l\)/);
  assert.match(w, /var\(--open-gutter-r\)/);
  assert.doesNotMatch(w, /36px/);
  assert.match(get('--open-gutter-r'), /env\(safe-area-inset-right/);
  assert.match(get('--open-gutter-l'), /env\(safe-area-inset-left/);
  assert.match(get('--open-col-left'), /var\(--open-gutter-l\)/);
});

// 2026-12-01 (v3.723, UX-82): the rail (72 on the Duo) takes the left edge and
// the left gutter clears it by 12, so the Duo's pages are 379.5 each,
// symmetric about the crease (84 | 379.5 | 24 | 379.5 | 84). With no insets the
// rail is its 64 minimum: gutter 76, panes 393, the right column at 493.
// (v3.718 pinned 412.5 / 454.5 and 422 / 464, before the rail.)
test('criterion 2: at the Duo (951, right inset 84) the panes are 379.5 and the right column starts at 487.5; at 904 with none, 393 and 493', (assert)=>{
  const duo = vars(951, {right: 84, left: 0});
  assert.strictEqual(cssPx(duo['--pane-gap'], duo), 24, 'anchor: the pane gap');
  assert.strictEqual(cssPx(duo['--rail-w'], duo), 72);
  assert.strictEqual(cssPx(duo['--open-col-left'], duo), 84);
  assert.strictEqual(cssPx(duo['--open-col-w'], duo), 379.5);
  assert.strictEqual(cssPx(duo['--open-col2-left'], duo), 487.5);
  assert.strictEqual(cssPx(duo['--open-col2-w'], duo), 379.5);
  assert.strictEqual(cssPx(duo['--open-col2-left'], duo) + cssPx(duo['--open-col2-w'], duo), 951 - 84, 'the right column ends at the inset');
  assert.strictEqual(cssPx(duo['--open-col-left'], duo) + cssPx(duo['--open-col-w'], duo) + 12, 951 / 2, 'symmetric about the crease');
  const flat = vars(904, {});
  assert.strictEqual(cssPx(flat['--rail-w'], flat), 64);
  assert.strictEqual(cssPx(flat['--open-col-w'], flat), 393);
  assert.strictEqual(cssPx(flat['--open-col2-left'], flat), 493);
  // Wider than --wrap-max: the side margin takes the inset first.
  const wide = vars(1280, {right: 84});
  assert.strictEqual(cssPx(wide['--open-gutter-r'], wide), 18, 'a 100px side margin already clears an 84 inset');
});

// 2026-12-01 (v3.721, UX-78): +2, the milestone banner docks to the right column (left, width).
// 2026-12-01 (v3.723, UX-82): -2, the tab bar is the rail now (no left/width from the column);
// +2, the sticky day header ends at the left pane's own edge (--open-col-left + --open-col-w).
// 2026-12-01 (v3.726, UX-79): +2, the header and the date stepper sit on the left page (--open-col-w).
// 2026-12-22 (v3.854, UX-90): +5, the two-page finish and recap sheets (the overlay's left edge, the spread's width, each page's width, the right page's own).
// 2026-12-25 (v3.923, UX-129): +2, Settings docks to the right column (the overlay's left edge, the panel's width).
test('criterion 3: the chrome still reads the column tokens: var(--open-col uses are 28 (v3.701\'s 17, + UX-78\'s banner, - the bar that became the rail, + the sticky header, + UX-79\'s header and date stepper, + UX-90\'s two-page sheets, + UX-129\'s Settings)', (assert)=>{
  assert.strictEqual((src.match(/var\(--open-col/g) || []).length, 28);
});

run();
