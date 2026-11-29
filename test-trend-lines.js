'use strict';
// v3.684 (UX-44, owner 2026-11-23: every trend line in ink): the lines are the
// data. renderDayValueTrend (nutrition, water, sleep, BP, glucose, pain) and
// the weight, cardio and RPE trends painted a gradient area under a
// per-metric hue (two of them off the palette). Now one builder,
// trendLineSvg(pts, opts), draws each: a polyline with fill="none" in ink
// (.trend-line: --text, 2 px, non-scaling), a dot on the last point, the
// dashed target line in --text-3. The end labels are Geist (not mono) in
// --text-2. The insight notes are untouched.
//
// Real invocations: renderNutritionTrend, renderWaterTrend, renderSleepTrend,
// renderDayValueTrend, trendLineSvg, filterDatesByRange, dateKeyMinusDays and
// computeWaterTarget over seeded day totals. Real CSSOM for the rules.
//
// Sabotage: put the <polygon> back in renderDayValueTrend's markup and
// criterion 1 fails on all three charts.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-trend-lines.js');
const src = readIndexSource();
const FNS = ['dateKeyMinusDays', 'filterDatesByRange', 'computeWaterTarget', 'trendLineSvg', 'renderDayValueTrend',
  'renderNutritionTrend', 'renderWaterTrend', 'renderSleepTrend'].map(n => extractFunction(src, n));

const DAYS = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24'];
function mount(){
  const { window } = runJsdom('<div id="nutritionChart"></div><div id="waterChart"></div><div id="sleepChart"></div>', `
    var targets = {cal: 2400}; var userProfile = {weight: 180, sex: 'male', activity: 'moderate'};
    function getTodayKey(){ return '2026-11-25'; } function getAnalysisTrendRangeDays(){ return 30; }
    function icon(n){ return '<i data-i="' + n + '"></i>'; }`,
    [...FNS, `
      renderNutritionTrend({'2026-11-20':{cal:2300},'2026-11-21':{cal:2500},'2026-11-22':{cal:2450},'2026-11-23':{cal:2350},'2026-11-24':{cal:2400}});
      renderWaterTrend({'2026-11-20':60,'2026-11-21':80,'2026-11-22':72,'2026-11-23':90,'2026-11-24':85});
      renderSleepTrend(${JSON.stringify(DAYS.map((date, i) => ({date, hours: [6.5, 7, 6, 6.8, 7.1][i]})))});`]);
  return window;
}
const CHARTS = ['nutritionChart', 'waterChart', 'sleepChart'];

// The insight notes and labels as v3.683 drew them for this seed (run on
// v3.683's source before the change): byte for byte, nothing changes.
const V3683 = {
  nutritionChart: ['<div class="goal-feedback-good" style="margin-top:10px;"><i data-i="check"></i> Averaging within 10% of your 2400 cal target — that\'s the consistency that actually drives steady progress toward your goal.</div>',
    '2300 cal Avg 2400 cal · target 2400 cal · 5 days 2400 cal'],
  waterChart: ['<div class="goal-feedback-neutral" style="margin-top:10px;">Averaging 72% of your hydration target — close, with some room to close the gap on harder training days.</div>',
    '60 oz Avg 77 oz · target 108 oz · 5 days 85 oz'],
  sleepChart: ['<div class="goal-feedback-warn" style="margin-top:10px;"><i data-i="warning"></i> Averaging 6.7 hrs — below the 7-9 hr range generally recommended for adults, which directly affects recovery and muscle protein synthesis, not just how you feel.</div>',
    '6.5 hrs Avg 6.7 hrs · target 8.0 hrs · 5 days 7.1 hrs'],
};

test('criterion 1: nutrition, water and sleep each draw one polyline with fill="none", one point per logged day, no gradient and no polygon', (assert)=>{
  const w = mount();
  for(const id of CHARTS){
    const svg = w.document.querySelector('#' + id + ' svg.sparkline');
    assert.ok(svg, id + ': a chart');
    assert.strictEqual(svg.querySelectorAll('linearGradient').length, 0, id + ': no gradient');
    assert.strictEqual(svg.querySelectorAll('polygon').length, 0, id + ': no area fill');
    const lines = svg.querySelectorAll('polyline');
    assert.strictEqual(lines.length, 1, id + ': one line');
    assert.strictEqual(lines[0].getAttribute('fill'), 'none');
    assert.strictEqual(lines[0].getAttribute('class'), 'trend-line', id + ': the ink class, no per-metric stroke');
    assert.strictEqual(lines[0].getAttribute('stroke'), null);
    const pts = lines[0].getAttribute('points').trim().split(/\s+/);
    assert.strictEqual(pts.length, DAYS.length, id + ': one point per day');
    const dot = svg.querySelector('.trend-dot');
    assert.ok(dot, id + ': a dot');
    assert.strictEqual(dot.getAttribute('d'), 'M' + pts[pts.length - 1] + 'h0', id + ': on the last point');
    assert.strictEqual(svg.querySelectorAll('line.trend-target').length, 1, id + ': the target line stays');
  }
});

test('criterion 2 (CSSOM): the line is --text at 2 px, non-scaling; the target --text-3; .trend-labels in the text face, --text-2', (assert)=>{
  const CSS = [...fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const rules = [];
  (function walk(list){ for(const r of list){ if(r.selectorText) rules.push(r); else if(r.cssRules) walk(r.cssRules); } })(new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules);
  const get = (sel, prop) => { const r = [...rules].reverse().find(x => x.selectorText.split(',').map(s => s.trim()).includes(sel) && x.style.getPropertyValue(prop)); return r ? r.style.getPropertyValue(prop) : ''; };
  assert.strictEqual(get('.trend-line', 'stroke'), 'var(--text)');
  assert.strictEqual(get('.trend-line', 'stroke-width'), '2');
  assert.strictEqual(get('.trend-line', 'vector-effect'), 'non-scaling-stroke');
  assert.strictEqual(get('.trend-target', 'stroke'), 'var(--text-3)');
  assert.strictEqual(get('.trend-labels', 'font-family'), 'var(--font-sans)');
  assert.strictEqual(get('.trend-labels', 'color'), 'var(--text-2)');
  for(const sel of ['.trend-labels > :nth-child(1)', '.trend-labels > :nth-child(2)', '.trend-labels > :nth-child(3)'])
    assert.notStrictEqual(get(sel, 'font-family'), 'var(--font-mono)', sel);
});

test('criterion 3: the insight notes (text and status class) and the end labels are as v3.683 wrote them, byte for byte', (assert)=>{
  const w = mount();
  for(const id of CHARTS){
    const note = w.document.querySelector('#' + id + ' > div[class^="goal-feedback"]');
    assert.strictEqual(note.outerHTML, V3683[id][0], id + ': the note');
    assert.strictEqual(w.document.querySelector('#' + id + ' .trend-labels').textContent.replace(/\s+/g, ' ').trim(), V3683[id][1], id + ': the labels');
  }
});

test('criterion 4: every trend builder calls trendLineSvg( once (comments stripped); no gradient or polygon literal remains in them', (assert)=>{
  const strip = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  for(const n of ['renderDayValueTrend', 'renderSparkline', 'renderCardioTrend', 'renderRpeTrend']){
    const body = strip(extractFunction(src, n));
    assert.strictEqual((body.match(/trendLineSvg\(/g) || []).length, 1, n);
    assert.doesNotMatch(body, /<linearGradient|<polygon/, n);
  }
  assert.strictEqual((strip(src).match(/function trendLineSvg\(/g) || []).length, 1, 'one definition');
});

run();
