'use strict';
// Foldables, part 3 (v3.490; ported from the Duo branch's 3.272 onto the
// current Today, where the session follows the program recommendation and
// the set-once pickers sit below it): the open-posture two-pane Today.
//
// At >=760pt wide AND >=560pt tall (an unfolded Duo, ~890x626pt) the page
// column widens and Today becomes a grid: .today-session-pane (day picker +
// session) on the left, every other Today child stacked on the right, with
// the gutter between two equal columns landing on the crease. Below that
// size nothing changes — the pane is a plain block in the same place in the
// flow the three elements it wraps always were.
//
// jsdom evaluates no media queries and does no layout. So the markup half of
// this runs against the REAL Today markup in jsdom (what is in the pane, what
// is not, document order, the gym-mode hide selector, the real
// positionProfileCard moving the profile card between its slots), and the
// CSS half evaluates the real gate and sticky-header formula against real
// device sizes rather than matching text. Layout itself (equal columns, no
// gaps between right-hand cards, phone sizes pixel-identical to before) was
// confirmed in real Chromium — see HANDOFF-v51.
const { readIndexSource, extractElementById, extractFunction, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-duo-open-posture-layout.js');

function todayDom(){
  return runJsdom(extractElementById(src, 'todayView') + '<div id="settingsProfileSlot"></div>', '', []);
}

// The open-posture block is found by what it CONTAINS (the pane placement
// rule), not by its condition text, so the gate below is read from the real
// source rather than restated here.
function openPostureBlock(){
  const hits = [];
  const re = /@media ([^{]+)\{/g;
  let m;
  while((m = re.exec(src))){
    let depth = 0, i = src.indexOf('{', m.index);
    for(; i < src.length; i++){
      if(src[i] === '{') depth++;
      if(src[i] === '}' && --depth === 0) break;
    }
    const body = src.slice(m.index, i + 1);
    if(body.includes('.split-primary{')) hits.push({ condition: m[1].trim(), body: body.replace(/\/\*[\s\S]*?\*\//g, '') });
  }
  if(hits.length !== 1) throw new Error(`expected one @media placing .split-primary, found ${hits.length}`);
  return hits[0];
}
const { condition: GATE, body: wide } = openPostureBlock();
function wideRule(selector){
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp('(?:^|[\\s}])' + escaped + '\\s*\\{([^}]*)\\}').exec(wide);
  if(!m) throw new Error('no ' + selector + ' rule in the open-posture block');
  return m[1];
}
function decl(block, prop){
  const m = new RegExp('(?:^|[;\\s{])' + prop.replace(/-/g, '\\-') + '\\s*:\\s*([^;]+);').exec(block);
  if(!m) throw new Error('no ' + prop);
  return m[1].trim();
}
function px(expr, vars){
  let e = expr.replace(/var\((--[\w-]+)\)/g, (_, n)=>{ if(!(n in vars)) throw new Error('unresolved ' + n); return '(' + vars[n] + ')'; })
    .replace(/(\d+(?:\.\d+)?)vw/g, (_, n)=> String(vars.vw * n / 100))
    .replace(/(\d+(?:\.\d+)?)px/g, '$1').replace(/\bcalc\(/g, '(').replace(/\bmax\(/g, 'Math.max(');
  if(/[a-z]/i.test(e.replace(/Math\.max/g, ''))) throw new Error('could not resolve ' + expr);
  return Function('return (' + e + ')')();
}

// ── Markup ────────────────────────────────────────────────────────────────

test('Today is a split view, with exactly one session pane as its split primary (sabotage anchor)', (assert)=>{
  const { document } = todayDom();
  assert.ok(document.getElementById('todayView').classList.contains('posture-split'));
  const panes = document.querySelectorAll('.today-session-pane');
  assert.equal(panes.length, 1);
  assert.ok(panes[0].classList.contains('split-primary'));
  assert.equal(panes[0].parentElement.id, 'todayView');
  assert.equal(document.querySelectorAll('#todayView > .split-primary').length, 1, 'one primary per split view');
});

// 2026-11-17 (v3.595, UX-06b): the day picker header and rail moved into the
// day sheet (opened from the Today cover's headline), so the pane is the session.
test('the pane holds exactly the workout card (the day picker is a sheet since UX-06b)', (assert)=>{
  const { document } = todayDom();
  const kids = [...document.querySelector('.today-session-pane').children];
  assert.deepEqual(kids.map(k=> k.id || k.className), ['workoutCard']);
  assert.strictEqual(document.getElementById('tabs'), null, 'the rail is not in Today any more');
});

test('single-column order is unchanged: the session follows the recommendation banner, the Training Style card follows the session', (assert)=>{
  const { document } = todayDom();
  const kids = [...document.getElementById('todayView').children];
  const pane = kids.findIndex(k=> k.classList.contains('today-session-pane'));
  assert.equal(kids[pane - 1].id, 'programRecommendation', 'the interrupts stay above the session (test-today-session-first.js)');
  // 2026-11-22 (v3.610, UX-27): Today's Priorities now sits directly under the
  // session as one line; the Training Style card follows it.
  // 2026-12-07 (v3.769, UX-103): Year in Lifting's own card (in season) sits between them.
  assert.equal(kids[pane + 1].id, 'yearRecapToday', 'Year in Lifting\'s card directly follows the session');
  assert.equal(kids[pane + 2].id, 'todayInsightsCard', 'then Today\'s Priorities');
  assert.ok(kids[pane + 3].querySelector('#programHeader'), 'then the Training Style card');
  assert.equal(kids[kids.length - 1].id, 'profileCardPermanentSlot');
});

test('right-hand column fits the explicit rows: fewer Today children than the 24 auto tracks', (assert)=>{
  const { document } = todayDom();
  const right = [...document.getElementById('todayView').children].filter(k=> !k.classList.contains('today-session-pane'));
  const rows = /grid-template-rows:\s*repeat\((\d+), auto\) 1fr/.exec(wideRule('.posture-split'));
  assert.ok(rows, 'needs repeat(N, auto) 1fr so a long session grows the last track, not gaps between cards');
  // +1: positionProfileCard inserts the profile card as one more direct child.
  assert.ok(right.length + 1 <= Number(rows[1]), `${right.length + 1} right-hand children but only ${rows[1]} auto rows`);
});

test('gym mode still hides every Today card except the session (its selector now relies on the workout card NOT being a direct child)', (assert)=>{
  const { document } = todayDom();
  const hidden = [...document.querySelectorAll('#todayView > .card:not(#workoutCard)')];
  assert.ok(!hidden.some(c=> c.id === 'workoutCard'));
  assert.ok(!hidden.some(c=> c.closest('.today-session-pane')), 'nothing inside the session pane may be hidden by it');
  // 2026-11-22 (v3.608, UX-28): Keep In Mind left Today for Progress; the
  // Training Style card (in Today's markup until wireSettings reparents it)
  // is the card this checks now.
  assert.ok(hidden.some(c=> c.id === 'programCard'), 'the Training Style card is still hidden in gym mode');
  assert.ok(!document.querySelector('#todayView #tipsCard'), 'Keep In Mind is no longer on Today');
});

test('real positionProfileCard still lands the profile card in the right-hand flow (a direct child of #todayView, outside the pane)', (assert)=>{
  const { window, document } = runJsdom(extractElementById(src, 'todayView'), 'var userProfile = null;', [extractFunction(src, 'positionProfileCard')]);
  window.positionProfileCard();
  const card = document.getElementById('profileCard');
  assert.equal(card.parentElement.id, 'todayView');
  assert.equal(card.previousElementSibling.id, 'profileCardTopSlot');
  window.eval("userProfile = {name:'Sam'};");
  window.positionProfileCard();
  assert.equal(card.previousElementSibling.id, 'profileCardPermanentSlot');
});

// ── CSS ───────────────────────────────────────────────────────────────────

test('the gate matches the open Duo and nothing a phone does', (assert)=>{
  // Supports exactly the feature types the gate is allowed to use; anything
  // else (an orientation or max- query) fails loudly instead of being ignored.
  // 2026-11-03 (v3.496): the gate has a second alternative, the fold the
  // browser reports itself (side-by-side viewport segments); it is checked
  // exactly in test-foldable-hinge.js. The size alternative is evaluated here.
  const [sizeAlt, ...rest] = GATE.split(/\s*,\s*/);
  assert.deepEqual(rest, ['(horizontal-viewport-segments: 2) and (min-height:560px)']);
  const features = sizeAlt.split(/\s+and\s+/).map(f=> /^\((min-width|min-height):(\d+)px\)$/.exec(f));
  assert.ok(features.every(Boolean), `unexpected gate syntax: ${GATE}`);
  const matches = (w, h)=> features.every(([, feat, v])=> (feat === 'min-width' ? w : h) >= Number(v));
  assert.ok(matches(890, 626), 'unfolded Duo, natural hold');
  // Passport foldables (v3.490): open 4:3 to 14:10, cover 10:16. Sizes are
  // estimates from published resolutions at typical device-pixel ratios.
  assert.ok(matches(861, 609), 'Huawei Pura X Max open (2584x1828 at 3x)');
  assert.ok(matches(904, 678), 'Galaxy Z Fold 8 wide open (4:3, ~2.6x)');
  assert.ok(!matches(609, 861), 'a passport foldable open, held rotated');
  assert.ok(!matches(421, 616), 'Pura X Max cover (1264x1848 at 3x)');
  assert.ok(!matches(432, 691), 'Galaxy Z Fold 8 wide cover (10:16)');
  assert.ok(!matches(626, 890), 'unfolded Duo held rotated: one phone-width column is right');
  assert.ok(!matches(466, 678), 'folded Duo cover screen');
  assert.ok(!matches(402, 874), 'slab portrait');
  assert.ok(!matches(874, 402), 'slab landscape (Pro)');
  assert.ok(!matches(956, 440), 'slab landscape (Pro Max)');
});

test('two EQUAL columns (so the gutter sits on the crease) and the session pane spans every row', (assert)=>{
  assert.equal(decl(wideRule('.posture-split'), 'grid-template-columns'), 'minmax(0, 1fr) minmax(0, 1fr)');
  const pane = wideRule('.posture-split > .split-primary');
  assert.equal(decl(pane, 'grid-column'), '1');
  assert.equal(decl(pane, 'grid-row'), '1 / -1');
  assert.equal(decl(wideRule('.posture-split > *'), 'grid-column'), '2');
});

test('sticky day header spans the session pane, ending at the crease gutter (Duo) and at column 1\'s edge (wider)', (assert)=>{
  const root = wideRule(':root');
  const h = wideRule('.sticky-day-header');
  // 2026-12-01 (v3.723, UX-82): it starts after the rail and ends at the left
  // pane's own edge (cssPx: the rail's clamp and the open gutters, no insets).
  const { cssPx } = require('./testHelpers.js');
  for(const vw of [890, 1180]){
    const vars = { vw };
    for(const n of ['--wrap-max', '--pane-gap', '--rail-w', '--open-gutter-l', '--open-gutter-r', '--open-col-left', '--open-col-w']) vars[n] = decl(root, n);
    const left = cssPx(decl(h, 'left'), vars), right = cssPx(decl(h, 'right'), vars);
    const wrapMax = cssPx('var(--wrap-max)', vars), gap = cssPx('var(--pane-gap)', vars);
    const wrapLeft = Math.max(0, (vw - wrapMax) / 2), wrapW = Math.min(vw, wrapMax);
    const gutterL = Math.max(18, 64 + 12 - wrapLeft);
    const col1Right = wrapLeft + gutterL + (wrapW - gutterL - 18 - gap) / 2;
    assert.equal(left, Math.max(64, wrapLeft), `left edge at ${vw}: after the rail`);
    assert.equal(vw - right, col1Right - 12, `right edge at ${vw}: 12px inside the column, 24pt from the crease (v3.931, UX-139)`);
  }
});

// 2026-11-24 (v3.654, UX-17c): retired with Gym mode's CSS. Gym mode's own split is gone.

test('every tab is either a split view or held to the phone column when open — a new tab cannot silently go 854pt wide', (assert)=>{
  const vm = require('vm');
  // The real tab -> view-id map, from switchView itself.
  const m = /const views = (\{[^}]*\});/.exec(extractFunction(src, 'switchView'));
  const viewIds = Object.values(vm.runInNewContext('(' + m[1] + ')'));
  assert.equal(viewIds.length, 7);
  // 2026-11-03 (v3.504): every tab now has its own open layout, so the
  // phone-column list is gone; if one comes back it must still hold views to
  // the phone column's width.
  const singleRule = /\n\s*((?:#\w+View,\s*)*#\w+View)\s*\{([^}]*max-width[^}]*)\}/.exec(wide);
  if(singleRule) assert.equal(decl(singleRule[2], 'max-width'), 'calc(640px - 36px)', 'the phone column\'s content width');
  const held = singleRule ? singleRule[1].split(/,\s*/).map(x=> x.slice(1)) : [];
  const { document } = runJsdom(viewIds.map(id=> extractElementById(src, id)).join(''), '', []);
  // 2026-11-03 (v3.502): a third kind — a view with its own grid rule in the
  // open block (Analysis as a dashboard, test-open-screen-2-0.js).
  const gridded = id => new RegExp('(?:^|[\\s}])#' + id + '\\s*\\{[^}]*display:grid').test(wide);
  for(const id of viewIds){
    const split = document.getElementById(id).classList.contains('posture-split');
    const kinds = [split, held.includes(id), gridded(id)].filter(Boolean).length;
    assert.ok(kinds === 1, `${id} must be exactly one of: split view, phone-column list, or its own open-screen grid`);
  }
});

// 2026-12-01 (v3.719, UX-76): unfolded panes never scroll sideways. The pane
// rule's overflow-y:auto made overflow-x auto too, and a 2pt chevron overhang
// let a diagonal swipe drift the left pane (Food lost its first letters).
// Read through jsdom's CSSOM from index.html's own <style>.
// Sabotage: drop overflow-x and criterion 1 fails.
function openCssom(){
  const { JSDOM } = require('jsdom');
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const sheet = new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0];
  const norm = t => t.replace(/\s+/g, '');
  const media = [...sheet.cssRules].filter(r => r.media && norm(r.media.mediaText) === norm(GATE));
  if(media.length !== 1) throw new Error('expected one open-posture @media in the CSSOM, found ' + media.length);
  return sel => [...media[0].cssRules].filter(r => r.selectorText === sel);
}
test('UX-76 criterion 1: the pane rule has overflow-x: hidden and still overflow-y: auto', (assert)=>{
  const rules = openCssom()(':root body .posture-split > .split-primary');
  assert.strictEqual(rules.length, 1, 'anchor: one pane rule');
  assert.strictEqual(rules[0].style.getPropertyValue('overflow-x'), 'hidden');
  assert.strictEqual(rules[0].style.getPropertyValue('overflow-y'), 'auto');
  assert.strictEqual(rules[0].style.getPropertyValue('position'), 'sticky', 'still the sticky pane');
});
test('UX-76 criterion 2: UX-23\'s session-pane reach is unchanged (-12px margin, 12px padding, nothing else)', (assert)=>{
  const rules = openCssom()(':root body .posture-split > .split-primary.today-session-pane');
  assert.strictEqual(rules.length, 1);
  const st = rules[0].style;
  assert.deepStrictEqual([...Array(st.length).keys()].map(i => st[i] + ':' + st.getPropertyValue(st[i])), ['margin-left:-12px', 'padding-left:12px']);
});

// 2026-12-01 (v3.721, UX-78): the milestone banner docks to the right page, as
// the sheets do (it spanned both pages, over the cover). Sabotage: remove the
// open rule and criterion 1 fails.
test('UX-78 criterion 1: unfolded, .celebrate-banner takes the right column (left, right:auto, width), as .set-sheet does', (assert)=>{
  const rules = openCssom()('.celebrate-banner');
  assert.strictEqual(rules.length, 1);
  const st = rules[0].style;
  assert.strictEqual(st.getPropertyValue('left'), 'var(--open-col2-left)');
  assert.strictEqual(st.getPropertyValue('right'), 'auto');
  assert.strictEqual(st.getPropertyValue('width'), 'var(--open-col2-w)');
  assert.strictEqual(st.getPropertyValue('bottom'), '', 'its bottom offset stays the phone\'s');
  const sheet = openCssom()('.set-sheet')[0].style;
  assert.strictEqual(sheet.getPropertyValue('left'), st.getPropertyValue('left'), 'the same column as the set sheet');
});
test('UX-78 criterion 2: the phone rule is unchanged (16px from both edges, or the insets)', (assert)=>{
  const { JSDOM } = require('jsdom');
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const top = [...new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0].cssRules].filter(r => r.selectorText === '.celebrate-banner');
  assert.strictEqual(top.length, 1);
  assert.strictEqual(top[0].style.getPropertyValue('left'), 'max(16px, env(safe-area-inset-left, 0px))');
  assert.strictEqual(top[0].style.getPropertyValue('right'), 'max(16px, env(safe-area-inset-right, 0px))');
  assert.strictEqual(top[0].style.getPropertyValue('bottom'), 'calc(var(--above-bar) + 12px)');
});

// 2026-12-01 (v3.724, UX-97): the open chevron is a square box, so its 90°
// turn doesn't widen it past the left page (it overhung by 1.5pt on Food and
// History, so the pane could scroll sideways). Sabotage: drop the width and
// height and criterion 1 fails.
test('UX-97 criterion 1: .nutrition-header .ex-chevron is a 1em square box', (assert)=>{
  const { JSDOM } = require('jsdom');
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const rules = [...new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0].cssRules].filter(r => r.selectorText === '.nutrition-header .ex-chevron');
  const last = p => rules.map(r => r.style.getPropertyValue(p)).filter(Boolean).pop();
  assert.ok(rules.length >= 1, 'anchor');
  assert.strictEqual(last('width'), '1em');
  assert.strictEqual(last('height'), '1em');
  assert.strictEqual(last('margin-left'), '10px', 'its spacing is unchanged');
});

// 2026-12-01 (v3.725, UX-98): Progress's lift chips end at the left page, so
// none sits on the crease; outside the open block the row is unchanged.
// Sabotage: restore 1 / -1 and criterion 1 fails.
test('UX-98 criterion 1: unfolded, .progress-lead > .pl-lifts is grid-column 1; the phone row is unchanged', (assert)=>{
  const rules = openCssom()('.progress-lead > .pl-lifts');
  assert.strictEqual(rules.length, 1);
  assert.strictEqual(rules[0].style.getPropertyValue('grid-column'), '1');
  const { JSDOM } = require('jsdom');
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const base = [...new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0].cssRules].filter(r => r.selectorText === '.pl-lifts');
  assert.strictEqual(base.length, 1);
  assert.strictEqual(base[0].style.getPropertyValue('overflow-x'), 'auto', 'still a swipeable row');
});

run();

