'use strict';
// v3.832 (MKT-29): Style D, the receipt ("I got receipts"). A torn till slip on the
// day's ink; every lift logged with its top set as a line item, in session order
// (more than 10 collapse to "+ n more"); SETS, LIFTS, MIN as the totals; a stamp.
//
// Real: receiptItems (over finish-sheet inputs), drawReceiptCard, drawStoryCard,
// buildShareCardBlob and shareStylesFor, through the plates test's recording 2D
// context.
//
// Sabotage: no cap on the line items and criterion 1's "+ 2 more" fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-receipt-card.js');

const DATA = ['programs', 'DAY_INKS', 'CUSTOM_PLATES', 'SHARE_CARD_INKS', 'SASH_ORDER', 'APP_NAME', 'APP_SLOGAN', 'PLATE_INKS', 'STEP_UP_CHEER', 'SHARE_CARD_LOOKS', 'LIFT_STEPS_MAX', 'RECEIPT_MAX_ITEMS', 'LB_PER_KG'].map(c => extractConst(src, c));
const NAMES = ['appSlug', 'dayInk', 'wrapCanvasText', 'celebrationIconPath', 'shareCardFootRow', 'drawSashMark', 'drawShareCardFoot', 'drawBibCard', 'drawPosterCard',
  'shareCardPaper', 'platesCardFits', 'platesLoadLine', 'drawPlatesCard', 'stepsCardFits', 'drawStepsCard', 'drawReceiptCard', 'drawStoryCard', 'buildShareCardBlob',
  'plateCaption', 'trimUnitNum', 'shareStylesFor', 'receiptItems', 'entryHasLoggedSet', 'isMissedSet', 'topSetOf', 'toDisplayWeight', 'fmtDistance', 'toDisplayDistance'];
const fns = (patch = s => s) => NAMES.map(f => patch(extractFunction(src, f))).concat([extractConst(src, 'ordinalSuffix'), "var distanceUnit = 'km'; function metresPerDisplayUnit(){ return 1000; }"]);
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
const card = (items, over = {}) => Object.assign({icon: 'flag', headline: 'SESSION COMPLETE', kind: 'session', dayId: 'd1', style: 'receipt',
  stats: [{value: '23', label: 'SETS'}], bib: {number: 9, milestone: 0, program: 'Powerbuilding', week: 1, weeks: 5, dateLabel: 'Tue, Dec 15',
  sets: '23', lifts: String(items.length), minutes: '12', lead: null, items}}, over);
const go = (code, patch) => runSandbox([...DATA, ...fns(patch), STUB], `__capture.push((function(){ ${code} })());`)[0];
const inp = (name, sets, date = DATE) => ({ex: {name}, log: [{date: '2026-12-01', sets: [{weight: 999, reps: 1}]}, {date, sets}]});
const INPUTS = [
  inp('Squat', [{weight: 185, reps: 5}, {weight: 205, reps: 5}, {weight: 225, reps: 0}]),
  inp('Bench Press', []),                                        // not logged today
  inp('Pull-Up', [{reps: 8}, {reps: 12}, {reps: 10}]),
  inp('Deadlift', [{weight: 405, reps: 0}, {weight: 425, reps: 0}]),
  inp('Easy Run', [{distance: 5000}]),
  inp('Romanian Deadlift', [{weight: 135, reps: 10}], '2026-12-10'), // logged another day
];
// The line items as drawn: a left name and the right value on the same baseline, between the dashed rules.
const linesOf = r => {
  const lefts = r.text.filter(t => t.x > 150 && t.x < 200 && !/^\.+$/.test(t.txt));
  return lefts.map(l => [l.txt, (r.text.find(t => t !== l && Math.abs(t.y - l.y) < 0.5 && t.x > 800) || {}).txt]);
};

test('criterion 1: one line item per lift logged, in session order, each its top set (a miss is never the top; a bodyweight lift its best reps; a run its distance)', (assert)=>{
  const items = go(`return receiptItems(${JSON.stringify(INPUTS)}, '${DATE}');`);
  assert.deepStrictEqual(items, [{name: 'Squat', value: '205 × 5', weighted: true}, {name: 'Pull-Up', value: 'BW × 12'}, {name: 'Deadlift', value: '425 × 0', weighted: true}, {name: 'Easy Run', value: '5 km'}]);
  const r = go(`return draw(${JSON.stringify(card(items))});`);
  const lines = linesOf(r);
  assert.deepStrictEqual(lines.slice(0, 4), [['Squat', '205 × 5'], ['Pull-Up', 'BW × 12'], ['Deadlift', '425 × 0'], ['Easy Run', '5 km']]);
  assert.deepStrictEqual(lines.slice(4).map(l => l[0]), ['SETS', 'LIFTS', 'MIN']);
  assert.ok(r.text.some(t => /^\.{3,}$/.test(t.txt)), 'dot leaders');
  assert.ok(r.text.some(t => t.txt === 'RECEIPT · DAY No. 0009'));
});

test('criterion 1: more than 10 lifts show the first 10 and "+ 2 more"', (assert)=>{
  const items = Array.from({length: 12}, (_, i) => ({name: 'Lift ' + (i + 1), value: (100 + i) + ' × 5'}));
  const r = go(`return draw(${JSON.stringify(card(items))});`);
  const names = linesOf(r).map(l => l[0]);
  assert.deepStrictEqual(names.slice(0, 11), [...items.slice(0, 10).map(i => i.name), '+ 2 more']);
  assert.ok(!names.includes('Lift 11'));
});

test('criterion 2: no total load, body data or price anywhere', (assert)=>{
  const items = go(`return receiptItems(${JSON.stringify(INPUTS)}, '${DATE}');`);
  const r = go(`return draw(${JSON.stringify(card(items))});`);
  const all = r.text.map(t => t.txt).join('\n');
  assert.ok(!/\$|£|€|volume|total|tonnage|lifted|body ?weight|bmi|kcal|calorie/i.test(all), all);
});

test('it fits the card: 11 lines and the totals stay on the slip, inside the card', (assert)=>{
  const items = Array.from({length: 14}, (_, i) => ({name: 'Romanian Deadlift With A Very Long Name ' + i, value: '102.5 × 12'}));
  const r = go(`return draw(${JSON.stringify(card(items))});`);
  assert.ok(r.text.every(t => t.y > 100 && t.y < 1900), 'inside the card');
  const names = linesOf(r).map(l => l[0]);
  assert.ok(names.slice(0, 10).every(n => n.endsWith('…') && 0.58 * 38 * n.length + 176 < 1080 - 176 - 0.58 * 38 * 10), 'long names cut before the value');
});

test('offered on a lifting session, after Steps, and on a bodyweight day (no lead, no run)', (assert)=>{
  const out = go(`const L = {name: 'Squat', reps: ['5'], weightLabel: '205 lb', unit: 'lb', plates: [45, 35], stepToday: {w: 205, reps: '5'}, history: [{w: 1}, {w: 2}, {w: 3}]};
    const c = (lead, items) => { const x = ${JSON.stringify(card([]))}; x.bib.lead = lead; x.bib.items = items; return x; };
    const it = [{name: 'Squat', value: '205 × 5'}];
    return [shareStylesFor(c(L, it)).map(s => s.id), shareStylesFor(c(null, [{name: 'Easy Run', value: '5 km'}])).map(s => s.id), shareStylesFor(c(null, [])).map(s => s.id)];`);
  assert.deepStrictEqual(out, [['poster', 'plates', 'steps', 'receipt'], ['receipt'], []]); // v3.834 (MKT-30): a day with no lead lift and no run (bodyweight) gets the Receipt; the Bib needs a run (test-run-bib.js)
});

test('the stamp is in the day\'s ink, red on a pale (yellow or white) day', (assert)=>{
  const out = go(`const days = programs[activeProgram].days, dayOf = ink => Object.keys(days).find(k => dayInk(k, activeProgram) === ink);
    return ['blue', 'yellow'].map(ink => { const c = ${JSON.stringify(card([{name: 'Squat', value: '205 × 5'}]))}; c.dayId = dayOf(ink); return draw(c).text.find(t => t.txt === 'No.9').fill; });`);
  assert.deepStrictEqual(out, ['#2C5BD8', '#D42F25']);
});

test('review fix: only sets really done count: a weight typed with no reps is never the top, a set cleared of its weight is not weighted, a bodyweight miss has no line', (assert)=>{
  const items = go(`return receiptItems(${JSON.stringify([
    inp('Squat', [{weight: 205, reps: 5}, {weight: 205, reps: 5}, {weight: 225, reps: null}]),
    inp('Deadlift', [{weight: null, reps: 5}, {weight: 315, reps: ''}]),
    inp('Pull-Up', [{weight: null, reps: 0}, {distance: ''}]),
    inp('Row', [{distance: 2000}]),
  ])}, '${DATE}');`);
  assert.deepStrictEqual(items, [{name: 'Squat', value: '205 × 5', weighted: true}, {name: 'Deadlift', value: 'BW × 5'}, {name: 'Row', value: '2 km'}]);
});

test('review fix: LIFTS on the receipt is its own line count (a run counts), and the unit is named once', (assert)=>{
  const items = [{name: 'Squat', value: '100 × 5', weighted: true}, {name: 'Bench Press', value: '80 × 5', weighted: true}, {name: 'Row', value: '2 km'}];
  const c = card(items); c.bib.lifts = '2'; c.bib.unit = 'kg';
  const r = go(`return draw(${JSON.stringify(c)});`);
  assert.deepStrictEqual(linesOf(r).find(l => l[0] === 'LIFTS'), ['LIFTS', '3']);
  assert.ok(r.text.some(t => t.txt === 'RECEIPT · DAY No. 0009 · KG'));
  const bw = card([{name: 'Pull-Up', value: 'BW × 10'}, {name: 'Row', value: '2 km'}]); bw.bib.unit = 'lb';
  assert.ok(go(`return draw(${JSON.stringify(bw)});`).text.some(t => t.txt === 'RECEIPT · DAY No. 0009'), 'review fix (2): no unit when no line has a weight');
});

test('review fix: a long value and a wide name never overlap', (assert)=>{
  const r = go(`return draw(${JSON.stringify(card([{name: 'Sled Push Heavy Sled', value: '1234.5 km and a lot more'}]))});`);
  const name = r.text.find(t => t.txt.startsWith('Sl')), val = r.text.find(t => t.txt.startsWith('1234'));
  assert.ok(name.x + name.w + 20 <= val.x - val.w, `name ends ${Math.round(name.x + name.w)}, value starts ${Math.round(val.x - val.w)}`);
}); 

test('sabotage: no cap on the line items fails criterion 1', (assert)=>{
  const anchor = 'items.length > RECEIPT_MAX_ITEMS ? items.slice(0, RECEIPT_MAX_ITEMS) : items';
  assert.strictEqual(src.split(anchor).length - 1, 1, 'one patch site');
  const items = Array.from({length: 12}, (_, i) => ({name: 'Lift ' + (i + 1), value: '100 × 5'}));
  const r = go(`return draw(${JSON.stringify(card(items))});`, f => f.replace(anchor, 'items'));
  assert.ok(!linesOf(r).some(l => l[0] === '+ 2 more'));
});

run();
