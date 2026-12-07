'use strict';
// v3.772 (BL-120): "Estimate nutrition" and "Find recipes" with an empty field
// used to do nothing at all. Now each focuses its input and writes a status
// line in its result ("Type what you ate first." / "Type what you feel like
// eating first."); nothing is sent. With text and no API key: today's
// behaviour (the key prompt).
//
// Real: submitFoodDescription and submitRecipeSearch, wired to the real
// buttons as the app wires them, emptyQuickAddField, over the real form
// markup. Stubbed at the boundary: fetch (recorded), getApiKey,
// clearOtherQuickAddResults, aiKeySetupPrompt.
//
// Sabotage (each run and seen failing): drop the empty check from either
// handler, and its status check fails.
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-food-empty-submit.js');

function app(key = null){
  const body = extractElementById(src, 'describeFoodForm') + extractElementById(src, 'recipeFinderForm')
    + '<div id="describeFoodResult"></div><div id="recipeFinderResult"></div>';
  const { window, document } = runJsdom(body, `
    window.__fetches = 0; window.fetch = async () => { window.__fetches++; throw new Error('sent'); };
    async function getApiKey(){ return ${JSON.stringify(key)}; }
    function clearOtherQuickAddResults(){} function aiKeySetupPrompt(name){ return '<div class="key-prompt">' + name + ' needs a key</div>'; }
    var userProfile = {};`,
    [extractFunction(src, 'escapeHtml'), extractFunction(src, 'emptyQuickAddField'), extractFunction(src, 'submitFoodDescription'), extractFunction(src, 'submitRecipeSearch'),
     "document.getElementById('describeFoodSubmit').addEventListener('click', submitFoodDescription);",
     "document.getElementById('recipeFinderSubmit').addEventListener('click', submitRecipeSearch);"]);
  const tap = async id => { document.getElementById(id).click(); for(let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0)); };
  return { window, document, tap, $: id => document.getElementById(id) };
}

test('Estimate nutrition, empty: the input has focus, the status says "Type what you ate first.", nothing is sent', async (assert)=>{
  const a = app('sk-test');
  a.$('describeFoodInput').value = '   ';
  await a.tap('describeFoodSubmit');
  assert.strictEqual(a.document.activeElement, a.$('describeFoodInput'));
  const st = a.$('describeFoodResult').querySelector('[role="status"]');
  assert.ok(st, 'a status line');
  assert.strictEqual(st.textContent, 'Type what you ate first.');
  assert.strictEqual(a.window.__fetches, 0);
});

test('Find recipes, empty: the input has focus, the status says "Type what you feel like eating first.", nothing is sent', async (assert)=>{
  const a = app('sk-test');
  await a.tap('recipeFinderSubmit');
  assert.strictEqual(a.document.activeElement, a.$('recipeFinderInput'));
  assert.strictEqual(a.$('recipeFinderResult').textContent, 'Type what you feel like eating first.');
  assert.strictEqual(a.$('describeFoodResult').textContent, '', 'the other form is untouched');
  assert.strictEqual(a.window.__fetches, 0);
});

test('with text and no key: today\'s behaviour (the key prompt), no empty-field line', async (assert)=>{
  const a = app(null);
  a.$('describeFoodInput').value = 'chicken burrito bowl';
  await a.tap('describeFoodSubmit');
  assert.strictEqual(a.$('describeFoodResult').textContent, 'Describe It needs a key');
  a.$('recipeFinderInput').value = 'turkey chili';
  await a.tap('recipeFinderSubmit');
  assert.strictEqual(a.$('recipeFinderResult').textContent, 'Recipe Finder needs a key');
  assert.strictEqual(a.window.__fetches, 0);
});

test('anchors: each handler calls emptyQuickAddField once (real calls, comments stripped); the buttons are wired to them', (assert)=>{
  for(const f of ['submitFoodDescription', 'submitRecipeSearch']){
    const code = extractFunction(src, f).split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
    assert.strictEqual((code.match(/\bemptyQuickAddField\(/g) || []).length, 1, f);
  }
  assert.match(src, /getElementById\('describeFoodSubmit'\)\.addEventListener\('click', submitFoodDescription\)/);
  assert.match(src, /getElementById\('recipeFinderSubmit'\)\.addEventListener\('click', submitRecipeSearch\)/);
});

run();
