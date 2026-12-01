'use strict';
// v3.700 (UX-60, owner 2026-11-24: A): unfolded (the open-posture media
// block), the Progress lead takes the dashboard's own two columns: the lift
// chips span both; the label, the figure and the e1RM chart on the left, so
// the chart is a phone column wide; the next-session line and the muscle
// ledger on the right. 402 is untouched; markup and e1rmChartSvg unchanged.
// The geometry half runs in the harness (--tabs, tabs-progress-dark-904 prints
// "lead check ok": chart <= 460px, axis labels <= 16px, both beside it above
// the fold).
//
// Real: every <style> block's CSSOM.
//
// Sabotage: drop the #analysisView > .progress-lead rule and this fails (and
// the harness prints "lead check FAIL").
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-progress-lead-open.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const sheet = [...new JSDOM(`<style>${[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')}</style>`).window.document.styleSheets[0].cssRules];
const top = [], media = [];
(function walk(list, m){ for(const r of list){ if(r.selectorText) (m ? media : top).push({r, m}); else if(r.cssRules) walk(r.cssRules, r.media ? r.media.mediaText : m); } })(sheet, '');
const inMedia = sel => media.filter(x => x.r.selectorText === sel);

test('in the open-posture block: the lead is a two-column grid, as #analysisView', (assert)=>{
  const lead = inMedia('#analysisView > .progress-lead');
  assert.strictEqual(lead.length, 1);
  const dash = inMedia('#analysisView').find(x => x.r.style.getPropertyValue('display') === 'grid');
  assert.ok(dash && dash.m === lead[0].m, 'the same media block as the dashboard grid');
  assert.match(lead[0].m, /min-width:\s*760px/, 'the open posture');
  assert.strictEqual(lead[0].r.style.getPropertyValue('display'), 'grid');
  assert.strictEqual(lead[0].r.style.getPropertyValue('grid-template-columns'), dash.r.style.getPropertyValue('grid-template-columns'));
  assert.strictEqual(lead[0].r.style.getPropertyValue('max-width'), 'none', 'not the 402 cap');
});

// 2026-12-01 (v3.725, UX-98, owner 2026-12-01: "Go with your recommendations"):
// the chips end at the left page (they spanned both and crossed the crease).
test('the placement: chips, label, figure and chart left; next and ledger right', (assert)=>{
  const col = sel => (inMedia('.progress-lead > ' + sel)[0] || {r: {style: {getPropertyValue: () => ''}}}).r.style.getPropertyValue('grid-column');
  assert.strictEqual(col('.pl-lifts'), '1');
  for(const s of ['.pl-label', '.pl-answer', '.e1rm-chart']) assert.strictEqual(col(s), '1', s);
  for(const s of ['.pl-next', '.muscle-ledger']) assert.strictEqual(col(s), '2', s);
  assert.ok(media.some(x => /:not\(:has\(> \.pl-answer\)\) > \.muscle-ledger/.test(x.r.selectorText)), 'a lead with only the ledger spans both');
});

test('402 is untouched: no rule outside a media block places the lead\'s children; the base cap stays 640px', (assert)=>{
  assert.ok(!top.some(x => /\.progress-lead > /.test(x.r.selectorText)), 'no base-level placement');
  assert.strictEqual(top.find(x => x.r.selectorText === '.progress-lead').r.style.getPropertyValue('max-width'), '640px');
  assert.ok(extractFunction(readIndexSource(), 'renderProgressLead').includes('e1rmChartSvg('), 'anchor: the markup builder is the same');
});

run();
