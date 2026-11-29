'use strict';
// v3.690 (UX-48): History's PR timeline in the world's ink.
//  - .pr-stat: Geist 600, tabular figures, in --text (was plate yellow).
//  - .pr-type-tag: a plain 12px --text-2 label, no pill and no fill (was a
//    purple tinted pill; purple is not a plate ink).
//  - The rest-day dot (.calendar-cell-dot.mark-rest), which History's month
//    and both legends share: --rest-dot, the spot ink that reads on each
//    theme's card (--spot-white on dark, --spot-off on light), not blue.
//
// Real: renderPrTimeline over fixed events (reconstructAllPRs stubbed at its
// boundary) with the real renderCollapsibleList, against v3.689's text; the
// CSSOM of every <style> block; the real History month markup and renderer.
//
// Sabotage: restore purple on .pr-type-tag and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-pr-timeline-ink.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const sheetRules = [...new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules];
const all = [];
(function walk(list, m){ for(const r of list){ if(r.selectorText) all.push({r, m}); else if(r.cssRules) walk(r.cssRules, r.media ? r.media.mediaText : m); } })(sheetRules, '');
const forSel = sel => all.filter(x => x.r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));

const EVENTS = [
  {date: '2026-11-02', name: 'Bench Press', type: 'weight', weight: 185, reps: 5, dayLabel: 'Strength & Size · Day 1'},
  {date: '2026-10-30', name: 'Hip Thrust', type: 'weight', weight: 245, reps: 10, dayLabel: 'Strength & Size · Day 5'},
  {date: '2026-10-30', name: 'Leg Extension', type: 'strength', weight: 130, reps: 14, e1rm: 190.7, dayLabel: 'Strength & Size · Day 5'},
];
async function timeline(){
  const { window } = runJsdom('<div id="prTimeline"></div>', `
    var weightUnit = 'lb';
    async function reconstructAllPRs(){ return ${JSON.stringify(EVENTS)}; }
    function icon(){ return ''; } function escapeHtml(s){ return String(s); }
    function fmtWeight(v){ return Math.round(v) + ' lb'; }`,
    [extractFunction(src, 'renderCollapsibleList'), extractFunction(src, 'renderPrTimeline'), 'window.__done = renderPrTimeline();']);
  await window.__done;
  return window;
}
// The rows as v3.689 drew them for these events (run on that commit's renderPrTimeline).
const V3689 = ['Nov 2 Bench Press Strength & Size · Day 1 185 lb × 5', 'Oct 30 Hip Thrust Strength & Size · Day 5 245 lb × 10',
  'Oct 30 Leg Extension strength PR Strength & Size · Day 5 · Est. 1RM ~191 lb 130 lb × 14'];

test('criterion 1: the real renderPrTimeline gives the same events, order and text as v3.689; one .pr-type-tag per strength PR', async (assert)=>{
  const w = await timeline();
  const rows = [...w.document.querySelectorAll('#prTimeline .pr-row')];
  assert.deepStrictEqual(rows.map(r => r.textContent.replace(/\s+/g, ' ').trim()), V3689);
  assert.strictEqual(w.document.querySelectorAll('#prTimeline .pr-type-tag').length, 1);
  assert.ok(rows[2].querySelector('.pr-type-tag'), 'on the strength PR');
});

test('criterion 2: .pr-stat and .pr-type-tag read no plate yellow, no purple, no pill; the figure is --text 600, the tag a 12px --text-2 label', (assert)=>{
  for(const sel of ['.pr-stat', '.pr-type-tag']){
    const rules = forSel(sel);
    assert.ok(rules.length >= 1, sel + ': anchor');
    for(const {r, m} of rules) assert.doesNotMatch(r.style.cssText, /plate-yellow|plate-purple|radius-pill/, `${sel}${m ? ' @' + m : ''}: ${r.style.cssText}`);
  }
  const stat = forSel('.pr-stat').pop().r.style, tag = forSel('.pr-type-tag').pop().r.style;
  assert.strictEqual(stat.getPropertyValue('color'), 'var(--text)');
  assert.strictEqual(stat.getPropertyValue('font-weight'), '600');
  assert.strictEqual(stat.getPropertyValue('font-family'), 'var(--font-sans)');
  assert.strictEqual(stat.getPropertyValue('font-variant-numeric'), 'tabular-nums');
  assert.strictEqual(tag.getPropertyValue('color'), 'var(--text-2)');
  assert.strictEqual(tag.getPropertyValue('font-size'), '12px');
  assert.strictEqual(tag.getPropertyValue('background') + tag.getPropertyValue('border'), '', 'no fill, no outline');
});

test('criterion 3: the legend\'s rest-day swatch is the same element and rule as the month\'s rest days, a spot ink that shows in each theme (not blue)', (assert)=>{
  // The real History month markup: its legend and the renderer's rest-day cell carry the same class.
  assert.strictEqual((html.match(/<i class="calendar-cell-dot mark-rest"><\/i>Rest day/g) || []).length, 2, 'both legends (History\'s month, the date picker)');
  assert.match(extractFunction(src, 'renderHistoryHeatmapMonth'), /<span class="calendar-cell-dot mark-\$\{status\}"><\/span>/, 'a rest day in the month is the same dot');
  const rest = forSel('.calendar-cell-dot.mark-rest');
  assert.strictEqual(rest.length, 1, 'one rule, so the legend and the month cannot differ');
  assert.strictEqual(rest[0].r.style.getPropertyValue('background'), 'var(--rest-dot)');
  assert.strictEqual(rest[0].r.style.getPropertyValue('opacity'), '');
  const tok = (list, n) => { let v = ''; for(const r of list) if(r.style.getPropertyValue(n)) v = r.style.getPropertyValue(n).trim(); return v; };
  const top = sel => sheetRules.filter(r => r.selectorText === sel);
  const lightBody = sheetRules.filter(r => r.media && /prefers-color-scheme:\s*light/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]).filter(r => r.selectorText === ':root body');
  const dark = [...top(':root'), ...top(':root body')], light = [...dark, ...lightBody];
  assert.strictEqual(tok(dark, '--rest-dot'), 'var(--spot-white)');
  assert.strictEqual(tok(light, '--rest-dot'), 'var(--spot-off)');
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert.ok(ratio(tok(dark, '--spot-white'), tok(dark, '--surface-1')) >= 3, 'dark: the dot shows on the card (3:1, non-text)');
  assert.ok(ratio(tok(light, '--spot-off'), tok(light, '--surface-1')) >= 3, 'light: the dot shows on the card');
});

run();
