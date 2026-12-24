'use strict';
// v3.689 (UX-47): Progress below the lead in the world's ink (owner default:
// no colour on deltas).
//  - Week Over Week's change and the weight / RPE trend summaries (.w-up,
//    .w-down, .w-flat) and the volume and History deltas (.delta-*): --text-2
//    with their sign, no red or green.
//  - Weekly Volume: an ink bar on a --surface-2 track, grey (.is-under) when
//    the group is under its weekly floor; no gloss ::after. Only the shortfall
//    line is coloured (--warning, and it says "below"); within and above read
//    in --text-2 (above was the 2.0 cyan).
//  - The jump rail's chips: UX-10's chip, outlined in --rule, --text-2, pill.
//  - Keep In Mind's bullets: a --text-3 dot.
// The UX-10 lead's own deltas (.perf-*) are untouched.
//
// Real: every <style> block's CSSOM; the real renderVolumeTrend over a stub
// corpus (readExCorpus at its boundary), against v3.688's text.
//
// Sabotage: restore .delta-down{color:var(--plate-red)} and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-progress-lower.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const all = [];
(function walk(list, m){ for(const r of list){ if(r.selectorText) all.push({r, m}); else if(r.cssRules) walk(r.cssRules, r.media ? r.media.mediaText : m); } })(new JSDOM(`<style>${CSS}</style>`).window.document.styleSheets[0].cssRules);
const forSel = sel => all.filter(x => x.r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim()).includes(sel));
const COLOURED = /var\(--plate-|var\(--spot-|#4FC3F7|var\(--positive\)|var\(--negative\)/i;

const SELECTORS = ['.w-up', '.w-down', '.w-flat', '.delta-up', '.delta-down', '.delta-flat', '.vol-bar-fill', '.vol-bar-track', '.vol-bar-labels',
  '.vol-landmark-within', '.vol-landmark-above', '.analysis-index-chip', '.analysis-index-chip:focus-visible', '.tip-icon'];

test('criterion 1: none of these selectors reads a blue, a plate colour or the 2.0 cyan, in any theme or media; no .vol-bar-fill::after', (assert)=>{
  for(const sel of SELECTORS){
    const rules = forSel(sel);
    assert.ok(rules.length >= 1, sel + ': anchor, a rule exists');
    for(const {r, m} of rules) assert.doesNotMatch(r.style.cssText, COLOURED, `${sel}${m ? ' @' + m : ''}: ${r.style.cssText}`);
  }
  assert.strictEqual(forSel('.vol-bar-fill::after').length, 0, 'the gloss is gone');
  for(const sel of ['.w-up', '.w-down', '.delta-up', '.delta-down']) assert.strictEqual(forSel(sel).pop().r.style.getPropertyValue('color'), 'var(--text-2)', sel);
  assert.strictEqual(forSel('.vol-landmark-below').pop().r.style.getPropertyValue('color'), 'var(--warning)', 'the shortfall says so in --warning (with the word)');
  assert.strictEqual(forSel('.vol-bar-fill').pop().r.style.getPropertyValue('background'), 'var(--text)');
  assert.strictEqual(forSel('.vol-bar-fill.is-under').pop().r.style.getPropertyValue('background'), 'var(--text-3)');
  assert.strictEqual(forSel('.vol-bar-track').pop().r.style.getPropertyValue('background'), 'var(--surface-2)');
  const chip = forSel('.analysis-index-chip')[0].r.style;
  assert.strictEqual(chip.getPropertyValue('background'), 'none');
  assert.strictEqual(chip.getPropertyValue('border'), '1px solid var(--rule)');
  assert.strictEqual(chip.getPropertyValue('border-radius'), 'var(--radius-pill)', 'UX-10\'s chip shape (.pl-lift)');
  assert.strictEqual(forSel('.tip-icon').pop().r.style.getPropertyValue('background'), 'var(--text-3)');
  assert.match(forSel('.perf-up').pop().r.style.getPropertyValue('color'), /plate-green/, 'anchor: the UX-10 lead\'s deltas (.perf-*) are untouched');
});

// The real renderVolumeTrend (as test-muscle-ledger.js drives it), with a group inside its range.
const entry = (date, n) => ({date, sets: Array.from({length: n}, () => ({weight: 100, reps: 8}))});
const ex = (name, ...entries) => ({exDef: {name}, log: entries});
async function volume(){
  const corpus = [ex('Bench Press', entry('2026-11-17', 6), entry('2026-11-18', 6), entry('2026-11-10', 3)), ex('Squat', entry('2026-11-18', 5), entry('2026-11-11', 5))];
  const fns = ['getTodayKey', 'mondayOf', 'volumeOf', 'dropVolumeOf', 'setCountOf', 'volumeLandmarkLabel', 'escapeHtml', 'icon', 'toDisplayWeight', 'renderVolumeTrend'];
  const { window } = runJsdom('<div id="volumeTrend"></div>', `
    var weightUnit = 'lb', exerciseInfo = {'Bench Press': {category: 'push'}, 'Squat': {category: 'squat'}};
    Date.now = () => new Date('2026-11-19T12:00:00').getTime(); const _D = Date; Date = class extends _D { constructor(...a){ super(...(a.length ? a : [_D.now()])); } static now(){ return _D.now(); } };
    async function readExCorpus(){ return ${JSON.stringify(corpus)}; }`,
    [extractConst(src, 'MUSCLE_GROUP_MAP'), extractConst(src, 'VOLUME_LANDMARKS'), extractConst(src, 'ICONS'), ...fns.map(n => extractFunction(src, n)), 'window.__done = renderVolumeTrend();']);
  await window.__done;
  return window;
}
// The rows' text and landmark classes for this fixture at v3.688 (run on that commit's renderVolumeTrend).
// 2026-12-23 (v3.898, UXR-7, owner pick): the week under way's line is "so far · aim" (neutral) under the
// range, and last week's finished "below" follows it; groups, order, numbers and scale are v3.688's.
const V3688 = [
  ['Chest & Shoulders +300% This week: 9,600 lb Last week: 2,400 lb 12 sets/wk — within the typical 10-20 rangeLast week: 3 sets/wk — below the typical 10-20 range for growth', 'vol-landmark vol-landmark-within'],
  ['Legs (Quads) +0% This week: 4,000 lb Last week: 4,000 lb 5 sets so far · aim 10–20Last week: 5 sets/wk — below the typical 10-20 range for growth', 'vol-landmark vol-landmark-progress'],
];

test('criterion 2: the real renderVolumeTrend gives the same groups, order, numbers and landmark sentences as v3.688; under the floor the bar is grey', async (assert)=>{
  const w = await volume();
  const rows = [...w.document.querySelectorAll('#volumeTrend .vol-row')];
  assert.deepStrictEqual(rows.map(r => [r.textContent.replace(/\s+/g, ' ').trim(), r.querySelector('.vol-landmark').className]), V3688);
  assert.deepStrictEqual(rows.map(r => r.querySelector('.vol-bar-fill').className), ['vol-bar-fill', 'vol-bar-fill is-under']);
  assert.deepStrictEqual(rows.map(r => r.querySelector('.vol-bar-fill').style.width), ['100%', '41.66666666666667%'], 'the same scale as before');
  assert.strictEqual(rows[1].querySelector('.delta-up').textContent, '+0%', 'the delta keeps its sign');
});

run();
