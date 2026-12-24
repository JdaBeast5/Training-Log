'use strict';
// v3.898 (UXR-7, owner pick 2026-12-22, relayed): Weekly Volume called every group "below the
// typical range" in amber from Monday, with changes of -87% or -100%, because the week had only
// just begun. While the week is under way the line reads neutrally ("2 sets so far · aim 10–20"),
// the change compares with last week up to the same weekday (today's own once the group is
// trained today), and the amber "below" waits for a finished week: last week's line.
// Real: renderVolumeTrend and volumeLandmarkLabel, over a stub corpus, with the clock fixed.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-volume-week-progress.js');
const entry = (date, n) => ({date, sets: Array.from({length: n}, () => ({weight: 100, reps: 8}))});
const ex = (name, ...entries) => ({exDef: {name}, log: entries});
async function volume(now, corpus){
  const fns = ['getTodayKey', 'mondayOf', 'volumeOf', 'dropVolumeOf', 'setCountOf', 'volumeLandmarkLabel', 'escapeHtml', 'icon', 'toDisplayWeight', 'renderVolumeTrend'];
  const { window } = runJsdom('<div id="volumeTrend"></div>', `
    var weightUnit = 'lb', exerciseInfo = {'Bench Press': {category: 'push'}, 'Squat': {category: 'squat'}};
    Date.now = () => new Date('${now}T12:00:00').getTime(); const _D = Date; Date = class extends _D { constructor(...a){ super(...(a.length ? a : [_D.now()])); } static now(){ return _D.now(); } };
    async function readExCorpus(){ return ${JSON.stringify(corpus)}; }`,
    [extractConst(src, 'MUSCLE_GROUP_MAP'), extractConst(src, 'VOLUME_LANDMARKS'), extractConst(src, 'ICONS'), ...fns.map(n => extractFunction(src, n)), 'window.__done = renderVolumeTrend();']);
  await window.__done;
  return [...window.document.querySelectorAll('#volumeTrend .vol-row')].map(r => ({
    group: r.querySelector('.vol-group-name').textContent.trim(),
    delta: r.querySelector('.vol-row-top > span:last-child').textContent.trim(),
    lines: [...r.querySelectorAll('.vol-landmark')].map(l => ({cls: l.className.replace('vol-landmark ', ''), text: l.textContent.trim()})),
    labels: r.querySelector('.vol-bar-labels').textContent.replace(/\s+/g, ' ').trim()}));
}
// Last week (Mon 9 to Sun 15 Nov): Bench Mon 4 + Thu 4 (8 sets, under 10), Squat Tue 12 (within).
const LAST = [entry('2026-11-09', 4), entry('2026-11-12', 4)], LAST_SQ = [entry('2026-11-10', 12)];

test('UXR-7 criterion 1: on a Monday, no group\'s week-so-far line is the amber "below", and no change reads -100%', async (assert)=>{
  const rows = await volume('2026-11-16', [ex('Bench Press', ...LAST), ex('Squat', ...LAST_SQ)]);
  console.log('    ' + JSON.stringify(rows));
  assert.strictEqual(rows.length, 2, 'anchor: both groups show (they had volume last week)');
  for(const r of rows){
    const weekLine = r.lines[0];
    assert.ok(weekLine && weekLine.cls === 'vol-landmark-progress' && /^0 sets so far · aim \d+–\d+$/.test(weekLine.text), r.group + ': neutral, so far: ' + JSON.stringify(weekLine));
    assert.ok(!r.lines.some(l => l.cls === 'vol-landmark-below' && !/^Last week: /.test(l.text)), r.group + ': no "below" about this week');
    assert.doesNotMatch(r.delta, /-100%/, r.group + ': not -100% on a Monday morning');
    assert.strictEqual(r.delta, 'not yet', r.group + ': nothing to compare yet');
  }
});
test('UXR-7 criterion 2: with the clock on the next Monday, a finished week under range still shows "below" (last week\'s line); one in range doesn\'t', async (assert)=>{
  const rows = await volume('2026-11-16', [ex('Bench Press', ...LAST), ex('Squat', ...LAST_SQ)]);
  const chest = rows.find(r => r.group === 'Chest & Shoulders'), legs = rows.find(r => r.group === 'Legs (Quads)');
  assert.deepStrictEqual(chest.lines[1], {cls: 'vol-landmark-below', text: 'Last week: 8 sets/wk — below the typical 10-20 range for growth'}, 'the finished week, amber, as before');
  assert.strictEqual(legs.lines.length, 1, 'a finished week in range adds nothing');
});
test('UXR-7: mid-week the change compares with last week up to the same weekday (today\'s once trained today), and the label says so', async (assert)=>{
  // Thursday 19 Nov. Bench this week Mon 4 (same as last Mon); last week also Thu 4, not counted until trained today.
  const before = await volume('2026-11-19', [ex('Bench Press', entry('2026-11-16', 4), ...LAST)]);
  const trained = await volume('2026-11-19', [ex('Bench Press', entry('2026-11-16', 4), entry('2026-11-19', 4), ...LAST)]);
  console.log('    ' + JSON.stringify({before, trained}));
  assert.strictEqual(before[0].delta, '+0%', 'Mon to Wed against Mon to Wed: level, not -50% against the whole week');
  assert.match(before[0].labels, /Last week: 3,200 by now, 6,400 lb/, 'the label gives both: ' + before[0].labels);
  assert.strictEqual(trained[0].delta, '+0%', 'trained today: Thursday counts on both sides');
  assert.deepStrictEqual(trained[0].lines, [{cls: 'vol-landmark-progress', text: '8 sets so far · aim 10–20'}, {cls: 'vol-landmark-below', text: 'Last week: 8 sets/wk — below the typical 10-20 range for growth'}]);
});
test('UXR-7 review: trained today when last week\'s sessions came later in the week reads "ahead", not "new"; a group last week never trained is "new"', async (assert)=>{
  const ahead = await volume('2026-11-16', [ex('Bench Press', entry('2026-11-16', 4), entry('2026-11-12', 6))]);
  const fresh = await volume('2026-11-16', [ex('Bench Press', entry('2026-11-16', 4))]);
  console.log('    ' + JSON.stringify({ahead: ahead[0].delta, fresh: fresh[0].delta}));
  assert.strictEqual(ahead[0].delta, 'ahead', 'last week trained only on Thursday');
  assert.strictEqual(fresh[0].delta, 'new');
});
test('UXR-7: within or above range mid-week keeps its sentence (already true), and the progress line uses --text-2, not the warning colour', async (assert)=>{
  const rows = await volume('2026-11-19', [ex('Squat', entry('2026-11-16', 12), ...LAST_SQ)]);
  assert.deepStrictEqual(rows[0].lines, [{cls: 'vol-landmark-within', text: '12 sets/wk — within the typical 10-20 range'}]);
  assert.match(src, /\.vol-landmark-within, \.vol-landmark-progress\{color:var\(--text-2\);\}/, 'neutral ink');
  assert.strictEqual((src.match(/\.vol-landmark-progress\{[^}]*--warning/g) || []).length, 0);
});
run();
