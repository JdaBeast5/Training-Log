'use strict';
// v3.971 (UX-144): visualViewport.height was trusted as given. A reading of 0 made
// the Coach pane's --coach-vvh 0px (min(…, -24px): collapsed) and lifted the coach
// panel by a whole screen. visualHeight() returns vv.height only when finite, > 0
// and ≤ innerHeight + 1, and a shorter one only while a text field has focus;
// otherwise innerHeight. syncCoachViewportHeight and adjustFabPanelForKeyboard use it.
// Real: visualHeight, isTextEntry, syncCoachViewportHeight and the source of
// adjustFabPanelForKeyboard (sliced from index.html), in jsdom with a stubbed
// visualViewport.
// Sabotage: visualHeight returning vv.height as given fails every case but the
// focused one.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-visual-viewport-guard.js');
const START = '  const adjustFabPanelForKeyboard = ()=>{\n';
const a = SRC.indexOf(START); if(a < 0 || SRC.indexOf(START, a + 1) >= 0) throw new Error('anchor: adjustFabPanelForKeyboard, once');
const FAB = SRC.slice(a, SRC.indexOf('\n  };\n', a) + 5);
const GUARD = extractFunction(SRC, 'visualHeight');
const NAIVE = 'function visualHeight(){ return window.visualViewport.height; }';

function measure(height, focused, guard = GUARD){
  const dom = new JSDOM('<!DOCTYPE html><body><div id="coachView"></div><div id="coachFabPanel"></div><input id="field" type="text"></body>', {runScripts: 'outside-only'});
  const w = dom.window;
  Object.defineProperty(w, 'innerHeight', {value: 869, configurable: true});
  w.visualViewport = {height, offsetTop: 0};
  w.eval([guard, extractFunction(SRC, 'isTextEntry'), extractFunction(SRC, 'syncCoachViewportHeight'),
    FAB.replace('const adjustFabPanelForKeyboard', 'window.adjustFabPanelForKeyboard')].join('\n'));
  if(focused) w.document.getElementById('field').focus();
  w.syncCoachViewportHeight(); w.adjustFabPanelForKeyboard();
  const mb = w.document.getElementById('coachFabPanel').style.marginBottom;
  return {vvh: w.document.documentElement.style.getPropertyValue('--coach-vvh'), offset: mb === '90px' ? 0 : parseFloat(mb) - 14};
}

test('broken readings (0, −5, NaN, innerHeight + 50) read as innerHeight: --coach-vvh 869px, no keyboard offset', assert => {
  for(const h of [0, -5, NaN, 869 + 50]) assert.deepStrictEqual(measure(h, false), {vvh: '869px', offset: 0}, 'height ' + h);
  for(const h of [0, -5, NaN, 869 + 50]) assert.deepStrictEqual(measure(h, true), {vvh: '869px', offset: 0}, 'height ' + h + ', focused');
});

test('with a text field focused, 500 of 869 is the keyboard: --coach-vvh 500px, offset 369', assert => {
  assert.deepStrictEqual(measure(500, true), {vvh: '500px', offset: 369});
});

test('with no focus, 500 falls back to 869', assert => {
  assert.deepStrictEqual(measure(500, false), {vvh: '869px', offset: 0});
});

test('a height within a pixel of the window is trusted as is', assert => {
  assert.deepStrictEqual(measure(869.6, false), {vvh: '870px', offset: 0});
});

test('sabotage: without the guard, each broken case fails', assert => {
  assert.notDeepStrictEqual(measure(0, false, NAIVE), {vvh: '869px', offset: 0});
  assert.notDeepStrictEqual(measure(869 + 50, false, NAIVE), {vvh: '869px', offset: 0});
  assert.notDeepStrictEqual(measure(500, false, NAIVE), {vvh: '869px', offset: 0});
  assert.deepStrictEqual(measure(500, true, NAIVE), {vvh: '500px', offset: 369}, 'the focused case is the same either way');
});

run();
