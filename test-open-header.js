'use strict';
// v3.726 (UX-79): unfolded, one row of chrome per page; the right page starts
// at the top. Height is the scarce dimension on the open screen (669pt), and
// Today's header took 237pt across both pages. Now, while a split tab shows,
// the header is the left page's running head (the eyebrow with the streak
// beside it, then the title with the date stepper on its right), absolute over
// the left page, so the right page's grid starts at the top of the screen and
// the left pane starts under the header. The profile line is hidden there.
// Built to the rail renders (tools/design/foldable/renders/today-dark.png).
//
// The marker: body.open-posture, set by syncOpenPostureClass on the open
// posture query's change (arrangeLearnForPosture's pattern).
//
// Real: syncOpenPostureClass and its listener wiring (the deferred block, as
// written), OPEN_POSTURE_QUERY, and the open-posture @media through jsdom's
// CSSOM. matchMedia is stubbed (jsdom has none) and its change dispatched.
//
// Sabotage: skip the class removal on the change back to folded, and
// criterion 1 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-open-header.js');
const src = readIndexSource();
const DEFERRED = (() => {
  const at = src.indexOf('setTimeout(()=>{\n  syncOpenPostureClass();');
  if(at < 0) throw new Error('deferred posture block not found');
  return src.slice(at, src.indexOf('\n}, 0);', at) + 7);
})();

function page(open){
  const dom = new JSDOM('<!DOCTYPE html><body></body>', {runScripts: 'outside-only'});
  const w = dom.window;
  const mq = new w.EventTarget();
  mq.matches = open;
  w.__mq = mq; w.__queries = [];
  w.matchMedia = q => { w.__queries.push(q); return w.__mq; };
  w.eval(`${extractConst(src, 'OPEN_POSTURE_QUERY')}
    function arrangeLearnForPosture(){}
    function arrangeFoodForPosture(){} // 2026-12-07 (v3.761, UX-86): Food's pages, in the same block
    function arrangeSplitsForPosture(){} // 2026-12-08 (v3.794, UX-110): the split tabs' right pages, in the same block
    ${extractFunction(src, 'syncOpenPostureClass')}
    window.__sync = syncOpenPostureClass; window.__Q = OPEN_POSTURE_QUERY;
    ${DEFERRED}`);
  return w;
}
const tick = w => new Promise(r => w.setTimeout(r, 5));

test('criterion 1: the real handler sets body.open-posture when open and removes it on the change back to folded (both directions)', async (assert)=>{
  const w = page(true);
  await tick(w);
  assert.ok(w.__queries.includes(w.__Q), 'anchor: it asks the real query');
  assert.strictEqual(w.document.body.classList.contains('open-posture'), true, 'open at load');
  w.__mq.matches = false; w.__mq.dispatchEvent(new w.Event('change'));
  assert.strictEqual(w.document.body.classList.contains('open-posture'), false, 'folded: removed');
  w.__mq.matches = true; w.__mq.dispatchEvent(new w.Event('change'));
  assert.strictEqual(w.document.body.classList.contains('open-posture'), true, 'opened again: set');
  const f = page(false);
  await tick(f);
  assert.strictEqual(f.document.body.classList.contains('open-posture'), false, 'folded at load: not set');
});

const OPEN_MEDIA = '(min-width:760px) and (min-height:560px), (horizontal-viewport-segments: 2) and (min-height:560px)';
const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const sheet = new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0];
const norm = t => t.replace(/\s+/g, '');
const open = [...sheet.cssRules].filter(r => r.media && norm(r.media.mediaText) === norm(OPEN_MEDIA))[0];
const P = 'body.open-posture:has(.wrap > .posture-split:not([style*="none"]))';
const openRule = sel => [...open.cssRules].filter(r => norm(r.selectorText || '') === norm(P + ' ' + sel));

test('criterion 2: under the marker, #headerSub is display:none and the header is the left page\'s width, over it', (assert)=>{
  assert.strictEqual(openRule('.wrap > header #headerSub')[0].style.getPropertyValue('display'), 'none');
  const h = openRule('.wrap > header')[0].style;
  assert.strictEqual(h.getPropertyValue('width'), 'calc(var(--open-col-w) - 12px)'); // v3.931 (UX-139): 12px crease-side room
  assert.strictEqual(h.getPropertyValue('position'), 'absolute');
  assert.strictEqual(h.getPropertyValue('left'), 'var(--gutter-l)');
  assert.strictEqual(openRule('.wrap > header #viewTitle')[0].style.getPropertyValue('grid-row'), '2');
  assert.strictEqual(openRule('.wrap > header #streakBadge')[0].style.getPropertyValue('grid-row'), '1', 'the streak beside the eyebrow');
  const pane = openRule('.wrap > .posture-split > .split-primary')[0].style;
  assert.strictEqual(pane.getPropertyValue('margin-top'), 'var(--open-head-h)', 'the left pane starts under the header');
});

test('criterion 3: outside the open block no rule mentions the marker, and the header\'s phone rules are as before', (assert)=>{
  const top = [...sheet.cssRules].filter(r => r.selectorText);
  assert.ok(!top.some(r => /open-posture/.test(r.selectorText)), 'no phone rule keys on it');
  const sub = top.filter(r => r.selectorText === '.sub');
  assert.strictEqual(sub.length, 1);
  assert.strictEqual(sub[0].style.getPropertyValue('margin-top'), '5px');
  assert.strictEqual(top.filter(r => r.selectorText === 'header')[0].style.getPropertyValue('padding'), '8px 0px 18px');
});

// v3.732 (UX-100): unfolded, the rail's buttons can be tapped again. UX-79 gave
// the header z-index:2, which made it a stacking context: the rail buttons
// inside it (position:fixed, z-index 31) were painted at the header's level 2,
// under the rail (.nav-pills, 30), so a tap on the cog landed on the rail. The
// header now makes no stacking context (z-index:auto): the buttons stack in the
// page's own context, over the rail. (z-index:31 on the header, the spec's
// first option, would have buried the date stepper, z-index:3, under the title.)
// Read from the real stylesheet. Sabotage: z-index:2 back, and this fails.
const STACKING = ['z-index', 'opacity', 'transform', 'filter', 'isolation', 'will-change', 'contain', 'mix-blend-mode', 'backdrop-filter', '-webkit-backdrop-filter', 'perspective', 'clip-path', 'mask'];
test('UX-100 criterion 1: unfolded, the header makes no stacking context (z-index auto, nothing else that makes one), so the rail buttons (fixed, z-index above the rail\'s) are over the rail', (assert)=>{
  const head = openRule('.wrap > header');
  assert.strictEqual(head.length, 1, 'anchor: UX-79\'s header rule');
  const z = head[0].style.getPropertyValue('z-index');
  const nav = Number([...open.cssRules].filter(r => r.selectorText === '.nav-pills').map(r => r.style.getPropertyValue('z-index')).filter(Boolean).pop()
    || [...sheet.cssRules].filter(r => r.selectorText === '.nav-pills').map(r => r.style.getPropertyValue('z-index')).filter(Boolean).pop());
  assert.ok(nav > 0, 'anchor: the rail\'s z-index, read from the sheet (' + nav + ')');
  assert.ok(z === 'auto' || Number(z) > nav, `the header's z-index (${z}) is auto or above the rail's (${nav})`);
  // With auto, nothing else on the header (open or base rules) may make it a stacking context.
  const headerRules = [...head, ...[...sheet.cssRules].filter(r => r.selectorText === 'header')];
  for(const r of headerRules) for(const p of STACKING.filter(p => p !== 'z-index')){
    const v = r.style.getPropertyValue(p);
    assert.ok(!v || v === 'none' || v === 'auto' || (p === 'opacity' && v === '1') || (p === 'isolation' && v === 'auto'), `${r.selectorText} sets ${p}: ${v}`);
  }
  const btns = [...open.cssRules].filter(r => /\.wrap > header \.settings-cog/.test(r.selectorText || '') && r.style.getPropertyValue('position') === 'fixed')[0].style;
  assert.ok(Number(btns.getPropertyValue('z-index')) > nav, 'the rail buttons sit above the rail');
  const dateBar = openRule('.wrap > .log-date-bar')[0].style;
  assert.ok(Number(dateBar.getPropertyValue('z-index')) > 0, 'the date stepper stays over the header\'s title row');
});

run();
