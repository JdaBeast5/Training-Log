'use strict';
// v3.723 (UX-82, owner 2026-11-30: option A): unfolded, the navigation is a
// rail on the left edge. Height is the scarce dimension (669pt) and the device
// already owns an 84pt column on the right, so the half-width bottom bar cost
// the left page 111pt and put the gutter 33pt off the crease. The rail is
// clamp(64px, inset-right - 12px, 96px) wide (72 on the Duo); the left gutter
// clears it by 12, so the pages are symmetric about the crease (379.5 each).
// From the top: the mark, search, coach; space; the five tabs bottom-weighted
// (54pt each); Settings last. CSS only on the same elements: no DOM move, and
// the order, labels, aria-labels and showView routing are the bar's.
//
// Real: the .nav-pills markup and the VIEW_KEYS click wiring from index.html
// (showView stubbed and counted); the open-posture @media read through
// jsdom's CSSOM; the rail width evaluated by cssPx (testHelpers).
//
// Sabotage: give two tabs an `order` in the rail CSS and criterion 1 fails.
const { JSDOM } = require('jsdom');
const { cssPx, readIndexSource, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-open-rail.js');
const src = readIndexSource();

// The bar's markup and wiring, as written.
const NAV = (() => {
  const at = src.indexOf('<div class="nav-pills">');
  let depth = 0, i = at;
  for(; i < src.length; i++){
    if(src.startsWith('<div', i)) depth++;
    else if(src.startsWith('</div>', i) && --depth === 0) break;
  }
  return src.slice(at, i + 6);
})();
const WIRING = (() => {
  const at = src.indexOf('VIEW_KEYS.forEach(key=>{');
  return src.slice(at, src.indexOf('\n});', at) + 4);
})();

// The open-posture block's rules, through the CSSOM.
const OPEN_MEDIA = '(min-width:760px) and (min-height:560px), (horizontal-viewport-segments: 2) and (min-height:560px)';
const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const sheet = new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0];
const norm = t => t.replace(/\s+/g, '');
const open = [...sheet.cssRules].filter(r => r.media && norm(r.media.mediaText) === norm(OPEN_MEDIA))[0];
const openRules = [...open.cssRules].filter(r => r.selectorText);
const rootVar = n => openRules.filter(r => r.selectorText === ':root').map(r => r.style.getPropertyValue(n).trim()).filter(Boolean)[0];

// v3.701's five tabs, as the owner knows them.
const V3701 = [
  {id: 'navToday', label: 'Today', aria: null},
  {id: 'navLog', label: 'Food', aria: null},
  {id: 'navAnalysis', label: 'Progress', aria: null},
  {id: 'navHistory', label: 'History', aria: null},
  {id: 'navMore', label: 'More', aria: null},
];

function railDom(){
  const dom = new JSDOM(`<!DOCTYPE html><body>${NAV}<div id="navCare"></div><div id="navCoach"></div><div id="navLearn"></div></body>`, {runScripts: 'outside-only'});
  const w = dom.window;
  w.__shown = [];
  w.eval(`${extractConst(src, 'VIEW_KEYS')}
    function showView(k){ window.__shown.push(k); } function closeNavMoreOverlay(){}
    ${WIRING}`);
  return w;
}
// Visual order in the rail: DOM order, re-sorted by any `order` the open rules give a tab.
function railOrder(w){
  const tabs = [...w.document.querySelectorAll('.nav-pills-scroll > .nav-pill')];
  const orderOf = el => {
    let o = 0;
    for(const r of openRules){ const v = r.style.getPropertyValue('order'); if(v !== '' && el.matches(r.selectorText)) o = Number(v); }
    return o;
  };
  return tabs.map((el, i) => ({el, i, o: orderOf(el)})).sort((a, b) => a.o - b.o || a.i - b.i).map(x => x.el);
}

test('criterion 1: the rail\'s five tabs read in v3.701\'s order, with its labels and aria-labels, and a click routes through showView', (assert)=>{
  const w = railDom();
  const tabs = railOrder(w);
  assert.deepStrictEqual(tabs.map(t => ({id: t.id, label: t.textContent.trim(), aria: t.getAttribute('aria-label')})), V3701);
  for(const id of ['navToday', 'navLog', 'navAnalysis', 'navHistory']) w.document.getElementById(id).click();
  assert.deepStrictEqual(w.__shown, ['today', 'log', 'analysis', 'history'], 'one showView per tap, in VIEW_KEYS names');
});

test('criterion 1: every rail target is at least 44pt: tabs 54 tall and a rail wide (64-96); the header buttons 44 (the mark\'s ::before)', (assert)=>{
  for(const [inset, want] of [[0, 64], [84, 72], [200, 96]]){
    const v = {vw: 951, insets: {right: inset}};
    assert.strictEqual(cssPx(rootVar('--rail-w'), v), want, `rail width at a ${inset} inset`);
  }
  const tab = openRules.filter(r => r.selectorText === '.nav-pills-scroll > .nav-pill')[0].style;
  assert.strictEqual(tab.getPropertyValue('min-height'), '54px');
  assert.strictEqual(tab.getPropertyValue('width'), 'var(--rail-w)');
  const btns = openRules.filter(r => /\.header-search/.test(r.selectorText) && /\.settings-cog/.test(r.selectorText))[0].style;
  assert.strictEqual(btns.getPropertyValue('width'), '44px');
  assert.strictEqual(btns.getPropertyValue('height'), '44px');
  const markTarget = [...sheet.cssRules].filter(r => r.selectorText === '.brand-mark::before')[0].style;
  assert.strictEqual(markTarget.getPropertyValue('width'), '44px', 'the mark\'s tap area');
});

test('the rail is the left edge, full height, and the Duo\'s pages are symmetric about the crease', (assert)=>{
  const bar = openRules.filter(r => r.selectorText === '.nav-pills')[0].style;
  for(const p of ['left', 'top', 'bottom']) assert.ok(['0', '0px'].includes(bar.getPropertyValue(p)), p + ': ' + bar.getPropertyValue(p));
  assert.strictEqual(bar.getPropertyValue('right'), 'auto');
  assert.strictEqual(bar.getPropertyValue('width'), 'var(--rail-w)');
  const v = {vw: 951, insets: {right: 84}};
  for(const n of ['--wrap-max', '--pane-gap', '--rail-w', '--open-gutter-l', '--open-gutter-r', '--open-col-left', '--open-col-w', '--open-col2-left', '--open-col2-w']) v[n] = rootVar(n);
  const l1 = cssPx('var(--open-col-left)', v), w1 = cssPx('var(--open-col-w)', v), l2 = cssPx('var(--open-col2-left)', v);
  assert.strictEqual(l1, 84);
  assert.strictEqual(w1, 379.5);
  assert.strictEqual((l1 + w1 + l2) / 2, 951 / 2, 'the gap is centred on the crease');
  assert.strictEqual(cssPx(rootVar('--above-bar'), v), 12, 'nothing at the foot: the floating layer sits 12 above the inset');
});

run();
