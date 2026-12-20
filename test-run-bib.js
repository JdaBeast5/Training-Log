'use strict';
// v3.834 (MKT-30): the bib, for running and cardio days (owner: "We can even update
// the bib with the right fonts for the running workouts"). The hero is the run's
// distance (else its minutes), with the pace when both are logged; a route line
// where the barbell was; the Bib is offered only when the session leads with a run
// or cardio row, so a lifting day's strip has none.
//
// Real: bibRunLead (exerciseInfo's category, distanceOf, durationMinutesOf,
// computePace, fmtPace, fmtDistance), drawBibCard through drawStoryCard and
// buildShareCardBlob (the plates test's recording 2D context), shareStylesFor.
//
// MKT-16's criteria on the run bib: 2 (every line between y 250 and 1620), 3 (no
// "Finished"; MKT-30's pace "5:00 /km" is the card's only m:ss, as its criterion 1
// asks: never a finish time), 6 (no body data). 5 (a clinical program builds no share
// data) is finishSheetModel's, unchanged here and still covered by test-bib-card.js.
//
// Sabotage: draw the lifting bib's number as the hero and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-run-bib.js');

const DATA = ['programs', 'DAY_INKS', 'CUSTOM_PLATES', 'SHARE_CARD_INKS', 'SASH_ORDER', 'APP_NAME', 'APP_SLOGAN', 'PLATE_INKS', 'STEP_UP_CHEER', 'SHARE_CARD_LOOKS', 'LIFT_STEPS_MAX', 'RECEIPT_MAX_ITEMS', 'BIB_RUN_SKIP_RE', 'exerciseInfo', 'M_PER_KM', 'M_PER_MI'].map(c => extractConst(src, c));
const NAMES = ['appSlug', 'dayInk', 'wrapCanvasText', 'celebrationIconPath', 'shareCardFootRow', 'drawSashMark', 'drawShareCardFoot', 'drawBibCard', 'drawPosterCard',
  'shareCardPaper', 'platesCardFits', 'platesLoadLine', 'drawPlatesCard', 'stepsCardFits', 'drawStepsCard', 'drawReceiptCard', 'drawStoryCard', 'buildShareCardBlob',
  'plateCaption', 'trimUnitNum', 'shareStylesFor', 'entryHasLoggedSet', 'bibRunLead', 'distanceOf', 'durationMinutesOf', 'getSetFieldUnit',
  'computePace', 'fmtPace', 'fmtDistance', 'toDisplayDistance', 'metresPerDisplayUnit'];
const fns = (patch = s => s) => NAMES.map(f => patch(extractFunction(src, f))).concat([extractConst(src, 'ordinalSuffix'), "var distanceUnit = 'km';"]);
const STUB = `
var ICONS = {flag: '<svg><path d="M5 3v18"/></svg>'};
var activeProgram = 'strength', activeDay = 'd1', weightUnit = 'lb', __light = false;
function matchMedia(q){ return {matches: /light/.test(q) ? __light : !__light}; }
function Path2D(d){ this.d = d; }
function makeCtx(rec){
  let m = [1, 0, 0, 1, 0, 0]; const stack = [];
  const st = {fillStyle: '#000', strokeStyle: '#000', font: '', textAlign: 'start', textBaseline: 'alphabetic', lineWidth: 1};
  const apply = (x, y) => [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]];
  const mul = (a, b, c, d, e, f) => { m = [m[0]*a + m[2]*b, m[1]*a + m[3]*b, m[0]*c + m[2]*d, m[1]*c + m[3]*d, m[0]*e + m[2]*f + m[4], m[1]*e + m[3]*f + m[5]]; };
  return new Proxy(st, {
    get(t, k){
      if(k === 'save') return () => stack.push([m.slice(), Object.assign({}, st)]);
      if(k === 'restore') return () => { const [mm, s] = stack.pop(); m = mm; Object.assign(st, s); };
      if(k === 'translate') return (x, y) => mul(1, 0, 0, 1, x, y);
      if(k === 'rotate') return (a) => mul(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0);
      if(k === 'fillText') return (txt, x, y, maxW) => { const [cx, cy] = apply(x, y); const px = Number((/(\\d+(?:\\.\\d+)?)px/.exec(st.font) || [0, 34])[1]);
        const w = String(txt).length * 0.58 * px; rec.text.push({txt: String(txt), x: cx, y: cy, fill: st.fillStyle, font: st.font, w: maxW != null ? Math.min(w, maxW) : w}); };
      if(k === 'fillRect') return (x, y, w, h) => { rec.rects.push({x, y, w, h, fill: st.fillStyle}); };
      if(k === 'beginPath') return () => { rec.cur = []; };
      if(k === 'moveTo') return (x, y) => { rec.cur = [x, y]; };
      if(k === 'arcTo') return (x1, y1, x2, y2) => { (rec.cur = rec.cur || []).push(x1, y1, x2, y2); };
      // A rounded rect: moveTo(x + r, y), then arcTo(x + w, y, x + w, y + h): its right edge, top and bottom.
      if(k === 'fill') return () => { const c = rec.cur || []; rec.shapes.push({fill: st.fillStyle, right: c[2], top: c[3], bottom: c[5]}); };
      if(k === 'measureText') return (txt) => ({ width: String(txt).length * 0.58 * Number((/(\\d+(?:\\.\\d+)?)px/.exec(st.font) || [0, 34])[1]) });
      if(typeof k === 'string' && /^create/.test(k)) return () => ({ addColorStop(){} });
      if(k in t) return t[k];
      return () => {};
    },
    set(t, k, v){ t[k] = v; return true; },
    has(t, k){ return k in t; },
  });
}
var document = { createElement: () => { const rec = {text: [], rects: [], shapes: []}; __recs.push(rec);
  const c = {width: 0, height: 0, getContext: () => makeCtx(rec), toBlob: (cb) => cb(null)}; rec.canvas = c; return c; } };
var __recs = [];
function draw(card, light){ __light = !!light; __recs = []; buildShareCardBlob(card); const r = __recs[0]; return {text: r.text, rects: r.rects, shapes: r.shapes}; }
`;

const DATE = '2026-12-15';
const inp = (name, sets, setsStr) => ({ex: {name, sets: setsStr}, log: [{date: DATE, sets}]});
const RUN_5K = [inp('Easy Run', [{distance: 5000, reps: 25}], '1×25 min')];
const card = (run, over = {}) => Object.assign({icon: 'flag', headline: 'SESSION COMPLETE', kind: 'session', dayId: 'd1', style: 'bib',
  stats: [{value: '1', label: 'SETS'}], bib: {number: 33, milestone: 0, program: 'Running', week: 2, weeks: 5, dateLabel: 'Tue, Dec 15',
  sets: '1', lifts: '1', minutes: '28', lead: null, run, items: []}}, over);
const go = (code, patch) => runSandbox([...DATA, ...fns(patch), STUB], `__capture.push((function(){ ${code} })());`)[0];
const BAR = '#8E8E93';

test('criterion 1: a 5 km run logged as 25 min draws "5 km", "25 min" and 5:00 /km, with no barbell', (assert)=>{
  const r = go(`const run = bibRunLead(${JSON.stringify(RUN_5K)}, '${DATE}'); return {run, card: (function(){ const c = ${JSON.stringify(card(null))}; c.bib.run = run; return draw(c); })()};`);
  assert.deepStrictEqual(r.run, {name: 'Easy Run', distance: '5 km', minutes: 25, pace: '5:00 /km'});
  const t = r.card.text.map(x => x.txt);
  assert.ok(t.includes('5 km'), 'the hero');
  assert.ok(t.includes('25 min · 5:00 /km'), t.filter(x => /min/.test(x)).join(' | '));
  assert.ok(t.includes('Easy Run'));
  assert.ok(!r.card.rects.some(x => x.fill === BAR), 'no bar');
  assert.ok(!t.includes('No.'), 'the number is not the hero');
  assert.ok(t.some(x => /^No\. 33 · your 33rd training day/.test(x)), 'the number, small');
});

test('the hero falls back to the minutes when no distance is logged; no pace without both', (assert)=>{
  const r = go(`const run = bibRunLead([${JSON.stringify(inp('Easy Run', [{reps: 30}], '1×30 min'))}], '${DATE}'); const c = ${JSON.stringify(card(null))}; c.bib.run = run; return {run, d: draw(c)};`);
  assert.deepStrictEqual(r.run, {name: 'Easy Run', distance: null, minutes: 30, pace: null});
  const t = r.d.text.map(x => x.txt);
  assert.ok(t.includes('30 min'));
  assert.ok(!t.some(x => /\/km/.test(x)));
});

test('criterion 2: a lifting day (a weighted lead lift) gets no run and no Bib in the strip; a run day gets one', (assert)=>{
  const out = go(`const L = {name: 'Back Squat', reps: ['5'], weightLabel: '205 lb', unit: 'lb', plates: [45, 35]};
    const mk = (lead, run) => { const c = ${JSON.stringify(card(null))}; c.bib.lead = lead; c.bib.run = run; return c; };
    return [shareStylesFor(mk(L, null)).map(s => s.id), shareStylesFor(mk(null, bibRunLead(${JSON.stringify(RUN_5K)}, '${DATE}'))).map(s => s.id)];`);
  assert.ok(!out[0].includes('bib'), out[0].join());
  assert.deepStrictEqual(out[1], ['bib']);
  // The model passes no run when there's a lead lift (a warm-up bike before squats is a lifting day).
  const model = extractFunction(src, 'finishSheetModel');
  assert.strictEqual(model.split('run: leadOut ? null : bibRunLead(').length - 1, 1, 'review fix: the run only on a day with no lead lift');
});

test('review fix: the main run, not the warm-up: warm-up and cool-down rows are skipped, the longest row wins; an empty cardio row doesn\'t end the search; a custom run with a distance counts', (assert)=>{
  const out = go(`return [
    bibRunLead([${JSON.stringify(inp('Warm-up Jog', [{reps: 10}], '1×10 min'))}, ${JSON.stringify(inp('400m Repeats', [{distance: 400, reps: 1}, {distance: 400, reps: 1}, {distance: 400, reps: 1}], '6×400m'))}, ${JSON.stringify(inp('Cool-down Jog', [{reps: 10}], '1×10 min'))}], '${DATE}'),
    bibRunLead([${JSON.stringify(inp('Strides', [{reps: 20}], '4×20s'))}, ...${JSON.stringify(RUN_5K)}], '${DATE}'),
    bibRunLead([${JSON.stringify(inp('Trail Run Loop', [{distance: 8000, reps: 1}], '1 loop'))}], '${DATE}'),
    bibRunLead([${JSON.stringify(inp('Warm-up Ride (easy spin)', [{reps: 10}], '1×10 min'))}], '${DATE}')];`);
  assert.strictEqual(out[0] && out[0].name, '400m Repeats');
  assert.strictEqual(out[0].distance, '1.2 km');
  assert.strictEqual(out[1] && out[1].name, 'Easy Run');
  assert.deepStrictEqual(out[2], {name: 'Trail Run Loop', distance: '8 km', minutes: null, pace: null});
  assert.strictEqual(out[3], null, 'a warm-up alone is no race');
});

test('criterion 3 (MKT-16\'s 2, 3, 6): every line between y 250 and 1620; no "Finished"; the only m:ss is the pace; no body data', (assert)=>{
  const r = go(`const c = ${JSON.stringify(card(null))}; c.bib.run = bibRunLead(${JSON.stringify(RUN_5K)}, '${DATE}'); c.bib.milestone = 0; return draw(c);`);
  for(const t of r.text) assert.ok(t.y >= 250 && t.y <= 1620, `${t.txt} at ${Math.round(t.y)}`);
  const all = r.text.map(t => t.txt);
  assert.ok(!all.some(t => /Finished/.test(t)));
  assert.deepStrictEqual(all.filter(t => /\d+:\d\d/.test(t)), ['25 min · 5:00 /km'], 'only the pace');
  assert.ok(!all.some(t => /kcal|calorie|bmi|body ?weight|sleep|lb\b|kg\b/i.test(t)), all.join(' | '));
});

test('sabotage: the lifting bib\'s number as the hero fails criterion 1', (assert)=>{
  const anchor = '  const run = b.run; // v3.834 (MKT-30): a race day\'s bib';
  assert.strictEqual(src.split(anchor).length - 1, 1, 'one patch site');
  const r = go(`const c = ${JSON.stringify(card(null))}; c.bib.run = bibRunLead(${JSON.stringify(RUN_5K)}, '${DATE}'); return draw(c);`,
    f => f.replace(anchor, '  const run = null;'));
  const t = r.text.map(x => x.txt);
  assert.ok(!t.includes('5 km') && t.includes('No.'));
});

run();
