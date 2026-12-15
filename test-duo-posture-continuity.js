'use strict';
// Foldables, part 5 (v3.492; ported from the Duo branch's 3.274): keep your
// place across a fold or unfold. The reading line is now under the top
// status-bar strip (the tab bar moved to the bottom in v3.288), so the fake
// layout's fixed top element is .status-scrim where it was .nav-pills.
//
// Folding/unfolding reaches the page as a resize, and between the cover
// screen and the open two-pane layout nearly everything moves, so the same
// scrollY lands somewhere else. wirePostureContinuity remembers the innermost
// card or exercise row on the line under the nav and, on a width change big
// enough to be a posture change, scrolls so it sits where it was.
//
// Real findPostureAnchor and the real wirePostureContinuity IIFE run in
// jsdom against a fake layout: getBoundingClientRect is answered from a table
// of document positions for the current "posture", offset by a fake scrollY
// that window.scrollBy moves. requestAnimationFrame is queued and flushed by
// hand so each test controls exactly when the restore runs. Real-browser
// result (Chromium, 466x678 -> 890x626 -> 466x678): the exercise row stayed
// at 200px both ways and scrollY returned to the exact original — see
// HANDOFF-v51; without this change it landed at -31 and then 950.
const { readIndexSource, extractFunction, extractConst, extractIIFE, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-duo-posture-continuity.js');

const bodyHtml = `
  <div class="status-scrim" id="nav"></div>
  <div id="todayView">
    <div class="card" id="cardA"></div>
    <div class="today-session-pane">
      <div class="card" id="workoutCard">
        <div class="exercise-block" id="ex1"></div>
        <div class="exercise-block" id="ex2"></div>
        <div class="exercise-block" id="ex3"></div>
      </div>
    </div>
    <div class="card" id="cardB"></div>
    <div class="card" id="hiddenCard"></div>
  </div>
  <div id="logView" style="display:none"><div class="card" id="logCard"></div></div>
`;

// Document-space boxes per posture: [left, top, width, height].
const LAYOUTS = {
  folded: { nav:[0,0,466,60], cardA:[18,0,430,300], workoutCard:[18,318,430,1500],
            ex1:[40,400,386,80], ex2:[40,500,386,80], ex3:[40,600,386,80],
            cardB:[18,1836,430,200], hiddenCard:[0,0,0,0], logCard:[18,0,430,100] },
  open:   { nav:[0,0,890,60], workoutCard:[18,0,415,1500], cardA:[457,0,415,300],
            ex1:[40,82,371,80], ex2:[40,182,371,80], ex3:[40,282,371,80],
            cardB:[457,318,415,200], hiddenCard:[0,0,0,0], logCard:[18,0,415,100] },
};

function setup({ width = 466, posture = 'folded', scrollY = 0 } = {}){
  const globalsSetup = `
    window.__layouts = ${JSON.stringify(LAYOUTS)};
    window.__posture = ${JSON.stringify(posture)};
    window.__scrollY = ${scrollY};
    window.__scrolls = [];
    Object.defineProperty(window, 'innerWidth', {value:${width}, configurable:true, writable:true});
    Element.prototype.getBoundingClientRect = function(){
      const box = window.__layouts[window.__posture][this.id];
      if(!box) return {left:0, top:0, right:0, bottom:0, width:0, height:0};
      // The status-bar strip is fixed: it does not scroll.
      const y = this.id === 'nav' ? box[1] : box[1] - window.__scrollY;
      return {left:box[0], top:y, right:box[0] + box[2], bottom:y + box[3], width:box[2], height:box[3]};
    };
    window.scrollBy = function(opts){
      const dy = typeof opts === 'object' ? opts.top : arguments[1];
      window.__scrolls.push(dy);
      window.__scrollY += dy;
    };
    window.__frames = [];
    window.requestAnimationFrame = function(cb){ window.__frames.push(cb); return window.__frames.length; };
    window.cancelAnimationFrame = function(id){ window.__frames[id - 1] = null; };
    window.__flushFrames = function(){ const f = window.__frames; window.__frames = []; f.forEach(cb=> cb && cb()); };
  `;
  const { window, document } = runJsdom(bodyHtml, globalsSetup, [
    extractConst(src, 'VIEW_KEYS'),
    extractConst(src, 'POSTURE_ANCHOR_SELECTOR'),
    extractConst(src, 'POSTURE_WIDTH_DELTA'),
    // 2026-11-06 (v3.509): the IIFE listens for the page's and the panes' scrolls
    // (isAppScroll) and restores through whichever scrolls the anchor (appScrollerOf).
    extractFunction(src, 'isAppScroll'), extractFunction(src, 'appScrollerOf'),
    extractFunction(src, 'findPostureAnchor'),
    extractIIFE(src, 'wirePostureContinuity'),
    'wirePostureContinuity();',
  ]);
  return { window, document };
}
const settle = ms=> new Promise(r=> setTimeout(r, ms));
function fold(window, width, posture){
  window.innerWidth = width;
  window.__posture = posture;
  window.dispatchEvent(new window.Event('resize'));
}
const topOf = (document, id)=> document.getElementById(id).getBoundingClientRect().top;

// ── findPostureAnchor ─────────────────────────────────────────────────────

test('anchors on the innermost element on the line: the exercise row, not the workout card around it', (assert)=>{
  const { window, document } = setup({ scrollY: 540 });
  const a = window.findPostureAnchor(document.getElementById('todayView'), 68);
  assert.equal(a.el.id, 'ex3');
  assert.equal(a.top, 60);
});

test('when both panes cross the line, the left (primary) one wins', (assert)=>{
  const { window, document } = setup({ width: 890, posture: 'open', scrollY: 0 });
  // y=120 crosses the workout card (left, via ex1 inside it) and cardA (right).
  const a = window.findPostureAnchor(document.getElementById('todayView'), 120);
  assert.equal(a.el.id, 'ex1');
});

test('a line in a gap anchors on the next element down; zero-height (hidden) ones never count', (assert)=>{
  const { window, document } = setup({ scrollY: 0 });
  // y=305 sits in the 300..318 gap between cardA and the workout card.
  const a = window.findPostureAnchor(document.getElementById('todayView'), 305);
  assert.equal(a.el.id, 'workoutCard');
  assert.ok(window.findPostureAnchor(document.getElementById('todayView'), 5000) === null);
});

// 2026-11-06 (v3.509): page scrolls are dispatched at the document, where a
// browser fires them (they bubble to window); the IIFE now listens there in the
// capture phase so it also hears an open foldable's panes scrolling.
// ── wirePostureContinuity ─────────────────────────────────────────────────

test('unfolding keeps the exercise you were on at the same spot on screen', async (assert)=>{
  const { window, document } = setup({ scrollY: 540 });
  assert.equal(topOf(document, 'ex3'), 60);
  fold(window, 890, 'open');
  assert.equal(window.__scrolls.length, 0, 'restore waits for the next frame, after layout');
  window.__flushFrames();
  assert.equal(topOf(document, 'ex3'), 60);
});

test('fold -> unfold -> fold returns to the exact starting scroll position', async (assert)=>{
  const { window, document } = setup({ scrollY: 540 });
  fold(window, 890, 'open'); window.__flushFrames();
  fold(window, 466, 'folded'); window.__flushFrames();
  assert.equal(window.__scrollY, 540);
  assert.equal(topOf(document, 'ex3'), 60);
});

test('a keyboard-sized resize (width barely moves) does nothing', async (assert)=>{
  const { window } = setup({ scrollY: 540 });
  fold(window, 466 + 60, 'folded'); window.__flushFrames();
  assert.deepEqual(window.__scrolls, []);
});

test('a reflow scroll event that beats the resize event cannot overwrite the pre-fold anchor', async (assert)=>{
  const { window, document } = setup({ scrollY: 540 });
  window.innerWidth = 890; window.__posture = 'open';
  document.dispatchEvent(new window.Event('scroll', {bubbles:true}));
  await settle(160); // the debounced capture fires here, before any resize
  window.dispatchEvent(new window.Event('resize'));
  window.__flushFrames();
  assert.equal(topOf(document, 'ex3'), 60);
});

test('anchor follows the person: after scrolling, the NEW position is what gets kept', async (assert)=>{
  const { window, document } = setup({ scrollY: 540 });
  window.__scrollY = 1800; // cardB (1836) now the first thing under the line
  document.dispatchEvent(new window.Event('scroll', {bubbles:true}));
  await settle(160);
  fold(window, 890, 'open'); window.__flushFrames();
  assert.equal(topOf(document, 'cardB'), 36);
});

test('with a sheet open (body.scroll-locked) the page is left alone', async (assert)=>{
  const { window, document } = setup({ scrollY: 540 });
  document.body.classList.add('scroll-locked');
  fold(window, 890, 'open'); window.__flushFrames();
  assert.deepEqual(window.__scrolls, []);
});

test('only the visible tab is considered (hidden Log content is never the anchor)', (assert)=>{
  const { window, document } = setup({ scrollY: 0 });
  document.getElementById('todayView').style.display = 'none';
  document.getElementById('logView').style.display = '';
  window.__scrollY = 0;
  document.dispatchEvent(new window.Event('scroll', {bubbles:true}));
  return settle(160).then(()=>{
    fold(window, 890, 'open'); window.__flushFrames();
    // logCard is at the same place in both postures, so nothing needs to move.
    assert.deepEqual(window.__scrolls, [0]);
  });
});

// v3.492 (new in the port): with the tab bar at the bottom, the reading line
// is under the status-bar strip; on Analysis, once the jump rail has stuck to
// the top, it is under the rail — the card behind the rail is not what you
// are reading.
test('on Analysis with the jump rail stuck to the top, the anchor is the card under the rail', async (assert)=>{
  const { window, document } = setup({ scrollY: 0 });
  document.body.insertAdjacentHTML('beforeend', '<div id="analysisView"><nav class="analysis-index" id="rail"></nav><div class="card" id="behindRail"></div><div class="card" id="underRail"></div></div>');
  document.getElementById('todayView').style.display = 'none';
  window.__layouts.folded.rail = [0, 60, 466, 40];      // stuck: its top meets the strip's bottom
  window.__layouts.folded.behindRail = [18, 70, 430, 30];  // passes behind the rail
  window.__layouts.folded.underRail = [18, 104, 430, 200];
  window.__layouts.open.rail = [0, 60, 890, 40];
  window.__layouts.open.behindRail = [457, 300, 415, 30];
  window.__layouts.open.underRail = [18, 400, 415, 200];
  const origRect = window.Element.prototype.getBoundingClientRect;
  window.Element.prototype.getBoundingClientRect = function(){ const r = origRect.call(this); if(this.id === 'rail'){ const b = window.__layouts[window.__posture].rail; return {left:b[0], top:b[1], right:b[0]+b[2], bottom:b[1]+b[3], width:b[2], height:b[3]}; } return r; };
  document.dispatchEvent(new window.Event('scroll', {bubbles:true}));
  await settle(160);
  fold(window, 890, 'open'); window.__flushFrames();
  assert.equal(topOf(document, 'underRail'), 104, 'the card under the rail keeps its place');
});

// ── v3.760 (UX-85): the change handler keeps the field, the sheet and the day ──
// The real postureFieldState, capturePostureState, restorePostureState and
// wirePostureStateKeep, with the real showHistoryDayPane (its day card
// builder stubbed), in jsdom. matchMedia is one fake MediaQueryList whose
// change listeners run in the order added. After the keeper, a second
// listener stands in for the handlers that re-lay the page: it moves the
// search field's card (as arrangeLearnForPosture moves Learn's, which drops
// focus) and redraws History's pane hidden. storage is counted.
// Sabotage: skip the focus restore, and criterion 1 fails.
const KEEP = ['OPEN_POSTURE_QUERY'].map(c => extractConst(src, c)).concat(
  ['isOpenPosture', 'showHistoryDayPane', 'postureFieldState', 'capturePostureState', 'restorePostureState'].map(f => extractFunction(src, f)),
  [extractIIFE(src, 'wirePostureStateKeep'), 'wirePostureStateKeep();', 'let historyShownDate = null;', extractFunction(src, 'markHistoryShownDate') /* v3.833 */]);
function keepSetup(){
  const html = `
    <div id="logView"><div class="card" id="searchCard"><input type="search" id="foodSearchInput"></div><div id="rightPage"></div></div>
    <div id="historyHeatmapGrid"><div class="calendar-cell" data-jump-date="2026-11-23"></div><div class="calendar-cell" data-jump-date="2026-11-24"></div></div>
    <div id="historyDayCard" hidden><div id="historyDayTitle"></div><div id="historyDayBody"></div></div>
    <div class="set-sheet" id="setSheet"><input id="setSheetWeight"><input id="setSheetReps"></div>`;
  const globals = `
    window.__open = true; window.__listeners = [];
    window.matchMedia = () => ({get matches(){ return window.__open; }, addEventListener: (t, fn) => window.__listeners.push(fn)});
    window.__frames = [];
    window.requestAnimationFrame = cb => { window.__frames.push(cb); return window.__frames.length; };
    window.__flush = () => { const f = window.__frames; window.__frames = []; f.forEach(cb => cb()); };
    window.__writes = 0;
    window.storage = {set: async () => { window.__writes++; }, delete: async () => { window.__writes++; }};
    Object.defineProperty(window, 'localStorage', {configurable: true, value: {setItem(){ window.__writes++; }, removeItem(){ window.__writes++; }, getItem(){ return null; }}});
    var _historyDayMap = {'2026-11-23': [], '2026-11-24': []};
    function fmtDayLabel(k){ return k; } function buildHistoryDayCardHtml(k){ return '<p>' + k + '</p>'; }`;
  const r = runJsdom(html, globals, KEEP);
  // The re-layout, after the keeper: moves the field's card, hides the day pane.
  r.window.__listeners.push(() => {
    const d = r.document;
    d.getElementById('rightPage').appendChild(d.getElementById('searchCard'));
    d.getElementById('historyDayCard').hidden = true;
    d.querySelectorAll('[data-jump-date]').forEach(c => c.classList.remove('is-shown'));
  });
  return r;
}
const postureChange = (w, open) => { w.__open = open; w.__listeners.forEach(fn => fn({matches: open})); };

test('UX-85 criterion 1: a focused search field keeps its focus, value and caret across a fold', (assert)=>{
  const { window, document } = keepSetup();
  const f = document.getElementById('foodSearchInput');
  f.value = 'chick'; f.focus(); f.setSelectionRange(5, 5);
  postureChange(window, false);
  assert.notStrictEqual(document.activeElement, f, 'anchor: the re-layout dropped the focus');
  window.__flush();
  assert.strictEqual(document.activeElement, f, 'focused again');
  assert.strictEqual(f.value, 'chick');
  assert.deepStrictEqual([f.selectionStart, f.selectionEnd], [5, 5]);
  f.setSelectionRange(2, 4);
  postureChange(window, true); window.__flush();
  assert.deepStrictEqual([document.activeElement === f, f.selectionStart, f.selectionEnd], [true, 2, 4], 'and back, with a selection');
});

test('UX-85 criterion 2: History\'s shown day is still shown after an unfold re-lays the pane', (assert)=>{
  const { window, document } = keepSetup();
  window.showHistoryDayPane('2026-11-24');
  assert.strictEqual(document.getElementById('historyDayCard').hidden, false, 'anchor: the day is shown');
  postureChange(window, true);
  assert.strictEqual(document.getElementById('historyDayCard').hidden, true, 'anchor: the re-layout hid it');
  window.__flush();
  const card = document.getElementById('historyDayCard');
  assert.deepStrictEqual([card.hidden, card.dataset.date, document.querySelector('.is-shown').dataset.jumpDate], [false, '2026-11-24', '2026-11-24']);
});

test('UX-85 criterion 3: an open set sheet stays open with its values', (assert)=>{
  const { window, document } = keepSetup();
  const sheet = document.getElementById('setSheet');
  sheet.classList.add('active');
  document.getElementById('setSheetWeight').value = '185'; document.getElementById('setSheetReps').value = '8';
  window.__listeners.push(() => { sheet.classList.remove('active'); document.getElementById('setSheetWeight').value = ''; }); // a re-render that closes it
  postureChange(window, false); window.__flush();
  assert.ok(sheet.classList.contains('active'));
  assert.deepStrictEqual([document.getElementById('setSheetWeight').value, document.getElementById('setSheetReps').value], ['185', '8']);
});

test('UX-85 criterion 4: nothing is stored', (assert)=>{
  const { window, document } = keepSetup();
  const f = document.getElementById('foodSearchInput'); f.value = 'oat'; f.focus();
  window.showHistoryDayPane('2026-11-23');
  document.getElementById('setSheet').classList.add('active');
  postureChange(window, false); window.__flush(); postureChange(window, true); window.__flush();
  assert.strictEqual(window.__writes, 0);
});

test('UX-85: the keeper\'s MediaQueryList is created before every other posture listener\'s (they report in creation order)', (assert)=>{
  const at = re => src.search(re);
  const keeper = at(/\(function wirePostureStateKeep\(\)\{\n  const mq = window\.matchMedia/);
  assert.ok(keeper > 0, 'anchor: found');
  for(const re of [/\(function watchTodayChrome\(\)\{/, /mq\.addEventListener\('change', \(\)=> renderExerciseDetail\(\)\)/, /\(function watchAppFooterPosture\(\)\{/])
    assert.ok(at(re) > keeper, String(re));
  // Learn's list is made in a setTimeout(0), after the whole script has run.
  assert.match(src, /setTimeout\(\(\)=>\{\n  syncOpenPostureClass\(\);\n  arrangeLearnForPosture\(\);/);
});

run();
