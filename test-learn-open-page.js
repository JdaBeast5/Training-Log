'use strict';
// UX-89 (v3.799): unfolded Learn, the right page is never empty. A tapped
// exercise row (library search or Recently Trained) shows on the right page
// (#learnExerciseCard) instead of opening in place; by default the card shows
// today's first lift, then the first Recently Trained lift, then the bare
// title. Folded, a row opens in place as before. Real #learnView markup and
// the real buildExerciseSearchResultHtml, renderExerciseSearchResults,
// arrangeLearnForPosture, showLearnExercise, markLearnExerciseRows,
// renderLearnExercisePane and onLearnExerciseClick, wired as in the app.
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-learn-open-page.js');

const EXERCISE_INFO = {
  'Bench Press': {category: 'push', cues: ['Feet planted', 'Shoulder blades back', 'Bar to lower chest'], videoQuery: 'bench press form'},
  'Back Squat': {category: 'legs', cues: ['Brace', 'Knees out'], videoQuery: 'back squat form'},
};

// The app's other listener on the same summaries: the document-level smooth
// <details> toggle (it opens a row itself). Loaded for real, so "not open in
// place" can fail (review fix: it ignored the Learn handler's preventDefault).
function smoothDetails(){
  const at = src.indexOf("const SMOOTH_DETAILS_SELECTOR");
  const end = src.indexOf('\n});', at);
  return src.slice(at, end + 4) + '\n' + extractFunction(src, 'animateDetailsToggle');
}
// The one delegated listener, as the app registers it (extracted, not retyped).
function registration(){
  const at = src.indexOf("document.getElementById('learnView').addEventListener('click', onLearnExerciseClick)");
  if(at < 0) throw new Error('the delegated Learn click registration was not found');
  return src.slice(at, src.indexOf(';', at) + 1);
}

function learnWindow(open, {todayIdx0 = null, recent = []} = {}){
  const { window } = runJsdom(extractElementById(src, 'learnView') + '<div id="exerciseList"></div><div id="elsewhere"></div>', `
    window.__open = ${open};
    function isOpenPosture(){ return window.__open; }
    var exerciseInfo = ${JSON.stringify(EXERCISE_INFO)};
    var EXERCISE_SEARCH_RESULT_LIMIT = 30;
    var exerciseDetailByIdx = {};
    function getExerciseIcon(){ return '<svg></svg>'; }
    window.__writes = 0;
    window.storage = { set(){ window.__writes++; }, get(){ return null; } };
    const _setItem = Storage.prototype.setItem; Storage.prototype.setItem = function(){ window.__writes++; return _setItem.apply(this, arguments); };`,
    [...['escapeHtml', 'buildExerciseSearchResultHtml', 'renderExerciseSearchResults', 'arrangeLearnForPosture',
         'showLearnExercise', 'markLearnExerciseRows', 'renderLearnExercisePane', 'onLearnExerciseClick'].map(n => extractFunction(src, n)),
     'var learnExerciseName = null;',
     registration(),
     smoothDetails()]);
  if(todayIdx0){
    window.exerciseDetailByIdx[0] = {name: todayIdx0};
    window.document.getElementById('exerciseList').innerHTML = '<div class="session-summary" data-ex-idx="0"></div>';
  }
  window.document.getElementById('recentlyTrainedList').innerHTML = recent.map(n => window.buildExerciseSearchResultHtml(n)).join('');
  window.arrangeLearnForPosture();
  return window;
}
const card = w => w.document.getElementById('learnExerciseCard');
const title = w => w.document.getElementById('learnExerciseTitle').textContent;
function clickSummary(w, details){
  const s = details.querySelector('summary');
  const ev = new w.MouseEvent('click', {bubbles: true, cancelable: true});
  s.dispatchEvent(ev);
  return ev;
}
const shownRows = w => [...w.document.querySelectorAll('#learnView details[data-ex-name].is-shown')].map(d => d.dataset.exName);

test('1. open: a library result shows on the right page, not in place; only its row is marked', (assert)=>{
  const w = learnWindow(true, {todayIdx0: 'Back Squat'});
  w.renderExerciseSearchResults('bench');
  const row = w.document.querySelector('#exerciseSearchResults details[data-ex-name="Bench Press"]');
  assert.ok(row, 'the builder stamps data-ex-name');
  const ev = clickSummary(w, row);
  assert.strictEqual(ev.defaultPrevented, true);
  assert.strictEqual(row.open, false);
  assert.strictEqual(card(w).hidden, false);
  assert.strictEqual(title(w), 'Bench Press');
  assert.strictEqual(w.document.querySelectorAll('#learnExerciseBody .ex-cues li').length, 3);
  assert.deepStrictEqual(shownRows(w), ['Bench Press']);
  assert.strictEqual(w.learnExerciseName, 'Bench Press');
});

test('2. the same from Recently Trained', (assert)=>{
  const w = learnWindow(true, {recent: ['Back Squat', 'Bench Press']});
  const row = w.document.querySelector('#recentlyTrainedList details[data-ex-name="Bench Press"]');
  const ev = clickSummary(w, row);
  assert.strictEqual(ev.defaultPrevented, true);
  assert.strictEqual(title(w), 'Bench Press');
  assert.deepStrictEqual(shownRows(w), ['Bench Press']);
});

test('2b. a new search marks the exercise already shown', (assert)=>{
  const w = learnWindow(true, {todayIdx0: 'Bench Press'});
  assert.strictEqual(title(w), 'Bench Press');
  w.renderExerciseSearchResults('press');
  assert.deepStrictEqual(shownRows(w), ['Bench Press']);
});

test('3. folded: the row opens in place and the card stays hidden', (assert)=>{
  const w = learnWindow(false, {todayIdx0: 'Back Squat'});
  w.renderExerciseSearchResults('bench');
  const row = w.document.querySelector('#exerciseSearchResults details[data-ex-name="Bench Press"]');
  const ev = clickSummary(w, row);
  assert.strictEqual(row.open, true, 'the smooth toggle opens it in place, as before');
  assert.strictEqual(card(w).hidden, true);
  assert.strictEqual(w.learnExerciseName, null);
});

test('4. default: today\'s first lift, else the first Recently Trained, else the bare title', (assert)=>{
  const a = learnWindow(true, {todayIdx0: 'Back Squat', recent: ['Bench Press']});
  assert.strictEqual(card(a).hidden, false);
  assert.strictEqual(title(a), 'Back Squat');
  const b = learnWindow(true, {recent: ['Bench Press']});
  assert.strictEqual(title(b), 'Bench Press');
  const c = learnWindow(true);
  assert.strictEqual(card(c).hidden, false);
  assert.strictEqual(title(c), 'Exercise Library');
  assert.strictEqual(c.document.getElementById('learnExerciseBody').children.length, 0);
});

test('4b. a stale detail map with no session on Today falls through to Recently Trained', (assert)=>{
  const w = learnWindow(true, {recent: ['Bench Press']});
  w.exerciseDetailByIdx[0] = {name: 'Back Squat'}; // filled on another day; #exerciseList is empty
  w.renderLearnExercisePane();
  assert.strictEqual(title(w), 'Bench Press');
});

test('5. fold and unfold keep the choice, in memory only', (assert)=>{
  const w = learnWindow(true, {todayIdx0: 'Back Squat'});
  w.renderExerciseSearchResults('bench');
  clickSummary(w, w.document.querySelector('#exerciseSearchResults details[data-ex-name="Bench Press"]'));
  const before = w.__writes;
  w.__open = false; w.arrangeLearnForPosture();
  assert.strictEqual(card(w).hidden, true);
  w.__open = true; w.arrangeLearnForPosture();
  assert.strictEqual(card(w).hidden, false);
  assert.strictEqual(title(w), 'Bench Press');
  assert.strictEqual(w.__writes, before, 'no storage write');
});

test('5b. review fix: a row opened in place while folded closes on unfold', (assert)=>{
  const w = learnWindow(false, {recent: ['Back Squat', 'Bench Press']});
  const row = w.document.querySelector('#recentlyTrainedList details[data-ex-name="Back Squat"]');
  clickSummary(w, row);
  assert.strictEqual(row.open, true);
  w.__open = true; w.arrangeLearnForPosture();
  assert.strictEqual(row.open, false);
  assert.strictEqual(title(w), 'Back Squat');
});

test('5c. review fix: the live title is not rewritten when the exercise is unchanged', (assert)=>{
  const w = learnWindow(true, {todayIdx0: 'Back Squat'});
  const t = w.document.getElementById('learnExerciseTitle');
  let writes = 0;
  new w.MutationObserver(m => { writes += m.length; }).observe(t, {childList: true, characterData: true, subtree: true});
  w.renderLearnExercisePane(); w.renderLearnExercisePane();
  return new Promise(r => setTimeout(r, 0)).then(() => assert.strictEqual(writes, 0));
});

test('6. only Learn\'s lists: the same row elsewhere opens in place', (assert)=>{
  const w = learnWindow(true, {todayIdx0: 'Back Squat'});
  const other = w.document.getElementById('elsewhere');
  other.innerHTML = w.buildExerciseSearchResultHtml('Bench Press');
  const row = other.querySelector('details');
  clickSummary(w, row);
  assert.strictEqual(row.open, true, 'opens in place');
  assert.strictEqual(title(w), 'Back Squat');
});

test('wiring: guarded calls from renderRecentlyTrained (both paths), arrangeLearnForPosture and renderExerciseSearchResults', (assert)=>{
  const pane = /if\(typeof renderLearnExercisePane === 'function'\) renderLearnExercisePane\(\);/g;
  assert.strictEqual((extractFunction(src, 'renderRecentlyTrained').match(pane) || []).length, 2);
  assert.strictEqual((extractFunction(src, 'arrangeLearnForPosture').match(pane) || []).length, 1);
  const rs = extractFunction(src, 'renderExerciseSearchResults');
  assert.ok(/if\(typeof markLearnExerciseRows === 'function'\) markLearnExerciseRows\(\);( \/\/[^\n]*)?\s*\}$/.test(rs.trim()), 'marks after the final render');
  assert.strictEqual((src.match(/addEventListener\('click', onLearnExerciseClick\)/g) || []).length, 1, 'registered once');
});

function styleRules(){
  const { window } = runJsdom('', '', []);
  const el = window.document.createElement('style');
  el.textContent = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
  window.document.head.appendChild(el);
  const top = [], open = [];
  for(const r of el.sheet.cssRules){
    if(r.type === 1) top.push(r);
    else if(r.type === 4 && /min-width:\s*760px/.test(r.media.mediaText) && r.media.mediaText.includes('horizontal-viewport-segments')){
      for(const ir of r.cssRules) if(ir.type === 1) open.push(ir);
    }
  }
  return {top, open};
}
test('CSS: hidden means hidden; unfolded it heads the right page', (assert)=>{
  const {top, open} = styleRules();
  const hid = top.find(r => r.selectorText.split(',').map(s => s.trim()).includes('.learn-exercise-card[hidden]'));
  assert.ok(hid && hid.style.getPropertyValue('display') === 'none');
  const ord = open.find(r => r.selectorText.split(',').map(s => s.trim()).includes('.learn-exercise-card'));
  assert.ok(ord && ord.style.getPropertyValue('order') === '-1');
  const mark = open.find(r => r.selectorText === '#learnNavPane details.ex-details.is-shown > summary');
  assert.ok(mark && mark.style.getPropertyValue('color') === 'var(--plate-blue)', 'the shown row is marked');
});

run();
