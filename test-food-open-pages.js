'use strict';
// v3.761 (UX-86): unfolded, Food's "Add a food" group (label, search field,
// recents, USDA slot, category list, results) moves into #foodAddPane, the
// first thing on the right page; folded, each node goes back to its own
// marker, so the phone order never changes.
//
// Real: the #logView markup, arrangeFoodForPosture, isOpenPosture,
// OPEN_POSTURE_QUERY, the open-posture grid rule, and the real search field
// input listener (renderFoodItems stubbed: it writes a result row, standing
// in for the food search at its boundary).
//
// Sabotage: skip the move back, and criterion 2 fails.
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-food-open-pages.js');
const LOG_VIEW = extractElementById(src, 'logView');

function inputListener(){
  const anchor = "document.getElementById('foodSearchInput').addEventListener('input', (e)=>{";
  const i = src.indexOf(anchor);
  if(i < 0) throw new Error('anchor: the search field\'s input listener');
  const end = src.indexOf('\n});', i);
  return src.slice(i, end + 4);
}
function setup(open){
  const globals = `
    window.__open = ${!!open};
    window.matchMedia = () => ({get matches(){ return window.__open; }});
    var currentSearchTerm = '', foodRecents = [], _foodSearchTimer = null;
    function renderFoodItems(){ document.getElementById('foodItems').innerHTML = currentSearchTerm ? '<div class="food-result">' + currentSearchTerm + ' (result)</div>' : ''; }`;
  return runJsdom(LOG_VIEW, globals, [extractConst(src, 'OPEN_POSTURE_QUERY'), extractFunction(src, 'isOpenPosture'),
    extractConst(src, 'FOOD_ADD_IDS'), extractFunction(src, 'arrangeFoodForPosture'), inputListener()]);
}
const idOrder = d => [...d.getElementById('logView').querySelectorAll('[id]')].map(e => e.id);
const posture = (w, open) => { w.__open = open; w.arrangeFoodForPosture(); };

test('criterion 1: unfolded, the search field sits in #foodAddPane, a right-page child of the split right after the primary card', (assert)=>{
  const { window, document } = setup(true);
  window.arrangeFoodForPosture();
  const pane = document.getElementById('foodSearchInput').closest('#foodAddPane');
  assert.ok(pane, 'in the pane');
  assert.strictEqual(pane.parentElement.id, 'logView');
  assert.ok(!pane.classList.contains('split-primary'), 'not the primary: the grid puts it in column 2');
  assert.ok(pane.previousElementSibling && pane.previousElementSibling.classList.contains('split-primary'), 'first on the right page');
  assert.deepStrictEqual([...pane.children].map(c => c.id), ['foodAddLabel', 'foodSearchInput', 'foodRecents', 'usdaKeySettingsSlot', 'foodCats', 'foodItems']);
  assert.strictEqual(document.getElementById('foodAddLabel').textContent, 'Add a food');
  // The open-posture block's rule that sends every non-primary child to column 2.
  const block = src.slice(src.indexOf('.posture-split{', src.indexOf('[OPEN POSTURE]')));
  assert.match(block.slice(0, 600), /\.posture-split > \*\{ grid-column:2; \}/);
});

test('criterion 2: folded again, the Food view\'s ids are back in their phone order (and stay there over two round trips)', (assert)=>{
  const { window, document } = setup(false);
  const phone = idOrder(document);
  assert.ok(phone.length > 60 && phone.indexOf('foodSearchInput') > phone.indexOf('nutritionExpandWrap'), 'anchor: ' + phone.length + ' ids');
  window.arrangeFoodForPosture();
  assert.deepStrictEqual(idOrder(document), phone, 'folded at load: nothing moves');
  for(let k = 0; k < 2; k++){
    posture(window, true);
    assert.notDeepStrictEqual(idOrder(document), phone, 'anchor: unfolded, the order differs');
    posture(window, false);
    assert.deepStrictEqual(idOrder(document), phone);
  }
  assert.strictEqual(document.getElementById('foodAddPane'), null, 'the pane goes');
  assert.ok(document.getElementById('foodSearchInput').closest('#nutritionExpandWrap'), 'the field is back inside the Nutrition card');
});

test('criterion 3: a search typed before the move still gives results after it, through the same listener', (assert)=>{
  const { window, document } = setup(false);
  const f = document.getElementById('foodSearchInput');
  const type = v => { f.value = v; f.dispatchEvent(new window.Event('input')); };
  type('chick');
  posture(window, true);
  assert.strictEqual(f.value, 'chick', 'the value moved with the field');
  type('');
  type('chicken');
  return new Promise(r => setTimeout(r, 150)).then(() => {
    const items = document.getElementById('foodItems');
    assert.ok(items.closest('#foodAddPane'), 'the results are on the right page');
    assert.strictEqual(items.textContent, 'chicken (result)');
    assert.strictEqual(document.getElementById('foodCats').style.display, 'none', 'the category list steps aside while searching, as before');
  });
});

test('wiring: arrangeFoodForPosture runs at load and on each posture change, beside Learn\'s', (assert)=>{
  const at = src.indexOf('  arrangeFoodForPosture(); // v3.761 (UX-86)');
  assert.ok(at > 0 && src.indexOf('  arrangeLearnForPosture();') < at);
  assert.strictEqual((src.match(/learnMq\.addEventListener\('change', arrangeFoodForPosture\)/g) || []).length, 1);
});

run();
