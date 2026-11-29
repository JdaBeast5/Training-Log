'use strict';
// v3.693 (owner 2026-11-29: "add the refresh pull down to make sure that
// matches the rest of the app"): the pull-to-refresh strip is flat on the
// ground with a section's 1px --rule under it, no shadow and no lit edge; the
// arrow is the ink (was blue); the label is the meta size (13) in --text-2.
// The gesture itself is unchanged (test-pull-to-refresh.js drives it).
//
// Real: every <style> block's CSSOM, including @media / @supports.
//
// Sabotage: restore color:var(--plate-blue) on .pull-refresh-spinner and the
// test fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-pull-refresh-ink.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const all = [];
(function walk(list){ for(const r of list){ if(r.selectorText) all.push(r); else if(r.cssRules) walk(r.cssRules); } })(new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules);
const forSel = sel => all.filter(r => r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));

test('the strip is flat on the ground with a --rule under it; no shadow, no lit edge, anywhere', (assert)=>{
  const rules = forSel('.pull-refresh-indicator');
  assert.ok(rules.length >= 1, 'anchor');
  const own = rules.find(r => r.style.getPropertyValue('position') === 'fixed');
  assert.strictEqual(own.style.getPropertyValue('background'), 'var(--ground)');
  assert.strictEqual(own.style.getPropertyValue('border-bottom'), '1px solid var(--rule)');
  for(const r of rules){
    assert.strictEqual(r.style.getPropertyValue('box-shadow'), '', r.selectorText + ': no shadow');
    assert.doesNotMatch(r.style.getPropertyValue('background'), /surface/, r.selectorText + ': no panel fill (incl. the @supports fallback)');
  }
});

test('the arrow is the ink; the label is 13px --text-2', (assert)=>{
  assert.strictEqual(forSel('.pull-refresh-spinner').find(r => r.style.getPropertyValue('color')).style.getPropertyValue('color'), 'var(--text)');
  const label = forSel('.pull-refresh-label').pop().style;
  assert.strictEqual(label.getPropertyValue('color'), 'var(--text-2)');
  assert.strictEqual(label.getPropertyValue('font-size'), '13px');
  for(const r of [...forSel('.pull-refresh-spinner'), ...forSel('.pull-refresh-label')]) assert.doesNotMatch(r.style.cssText, /plate-|spot-/, r.selectorText);
});

run();
