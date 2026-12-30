'use strict';
// v3.995 (BL-243, after BL-241): every AI error banner that writes an error's message into
// innerHTML escapes it. The message can be the API's own error text (anthropicRequest's
// apiMsg), so markup in it would render as part of the page. Covered: Coach's video check
// (BL-241), recipes, the AI estimate, the photo comparison, meal-photo analysis and
// supplement recommendations (adapting a session already escaped it). The label reader writes textContent; Coach chat escapes when
// it draws (escapeHtml(m.content)).
// Real: the index.html source with comments stripped, so a comment that quotes the old line
// can't satisfy or fail the count; then the real escapeHtml on a message holding markup, in
// jsdom, through each banner's own template.
// Sabotage: put one banner back unescaped, and the guard finds it.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-ai-error-banners-escaped.js');
const code = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/gm, '$1');
const BANNER = /innerHTML\s*=\s*`[^`]*\$\{\s*(escapeHtml\()?\s*err\.message/g;
const banners = src => [...code(src).matchAll(BANNER)];

test('every innerHTML banner with err.message escapes it (seven AI features; adapting a session already did)', assert => {
  const all = banners(SRC);
  assert.strictEqual(all.length, 7, 'anchor: the seven banners (' + all.length + ')');
  assert.deepStrictEqual(all.filter(m => !m[1]).map(m => m[0].slice(0, 90)), [], 'none left unescaped');
});

test('each banner, built from its own template with the real escapeHtml, shows markup as text', assert => {
  const tpls = [...code(SRC).matchAll(/innerHTML\s*=\s*(`[^`]*\$\{escapeHtml\(err\.message[^}]*\}[^`]*`)/g)].map(m => m[1]);
  assert.strictEqual(tpls.length, 7);
  const { window } = new JSDOM('<!DOCTYPE html><body><div id="r"></div></body>', {runScripts: 'outside-only'});
  window.eval(extractFunction(SRC, 'escapeHtml'));
  for(const t of tpls){
    const html = window.eval(`(() => { const err = new Error('<img src=x onerror=window.__pwned=1>'); return ${t}; })()`);
    const r = window.document.getElementById('r'); r.innerHTML = html;
    assert.strictEqual(r.querySelectorAll('img').length, 0, t.slice(0, 80));
    assert.match(r.textContent, /<img src=x onerror=window\.__pwned=1>/);
  }
  assert.strictEqual(window.__pwned, undefined);
});

// v3.996 (review): the meal-photo branch where every photo fails reads results[0].reason.message.
test('the meal-photo "every photo failed" banner escapes its reason too', assert => {
  const sites = [...code(SRC).matchAll(/innerHTML\s*=\s*`[^`]*\$\{\s*(escapeHtml\()?\s*\(?\s*results\[0\]\.reason/g)];
  assert.strictEqual(sites.length, 1, 'anchor: the branch, once');
  assert.ok(sites[0][1], 'escaped');
});

test('sabotage: one banner back unescaped, and the guard finds it', assert => {
  const site = "Couldn't find recipes: ${escapeHtml(err.message)}";
  assert.strictEqual(SRC.split(site).length, 2, 'anchor');
  const bad = banners(SRC.replace(site, "Couldn't find recipes: ${err.message}")).filter(m => !m[1]);
  assert.strictEqual(bad.length, 1);
});

run();
