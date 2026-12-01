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
  assert.strictEqual(h.getPropertyValue('width'), 'var(--open-col-w)');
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

run();
