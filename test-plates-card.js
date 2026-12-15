'use strict';
// v3.830 (MKT-27): Style B, the plates. The lead lift's plates are the hero
// (heaviest at the collar, each labelled with its weight) beside the weight and
// "45 bar + 2 × (45 + 35)". A barbell lift with at least one plate; the ground
// follows the app's light or dark look (B-plates-light/dark.png).
//
// Real: drawPlatesCard, platesCardFits, platesLoadLine, drawStoryCard,
// buildShareCardBlob, platesPerSide and shareStylesFor, through a recording 2D
// context (the poster test's), with matchMedia stubbed for the look.
//
// Sabotage: draw the plates lightest first and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-plates-card.js');

const DATA = ['programs', 'DAY_INKS', 'CUSTOM_PLATES', 'SHARE_CARD_INKS', 'SASH_ORDER', 'APP_NAME', 'APP_SLOGAN', 'PLATE_INKS', 'STEP_UP_CHEER', 'SHARE_CARD_LOOKS', 'LIFT_STEPS_MAX'].map(c => extractConst(src, c));
const NAMES = ['appSlug', 'dayInk', 'wrapCanvasText', 'celebrationIconPath', 'shareCardFootRow', 'drawSashMark', 'drawShareCardFoot', 'drawBibCard', 'drawPosterCard',
  'shareCardPaper', 'platesCardFits', 'platesLoadLine', 'drawPlatesCard', 'stepsCardFits', 'drawStepsCard', 'drawStoryCard', 'buildShareCardBlob', 'plateCaption', 'trimUnitNum', 'platesPerSide', 'shareStylesFor'];
const fns = (patch = s => s) => NAMES.map(f => patch(extractFunction(src, f))).concat([extractConst(src, 'ordinalSuffix')]);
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
const EQ = {bar: 45, plates: [45, 35, 25, 10, 5, 2.5]};
const SQUAT = {name: 'Squat', reps: ['5', '5', '5'], weightLabel: '205 lb', unit: 'lb', note: 'Every set reached the top of the range: up a step.', stepUp: null, plates: [45, 35], bar: 45, remainder: 0};
const card = (lead = {}, over = {}) => Object.assign({icon: 'flag', headline: 'SESSION COMPLETE', kind: 'session', dayId: 'd1', style: 'plates',
  stats: [{value: '23', label: 'SETS'}], bib: {number: 9, milestone: 0, program: 'Powerbuilding', week: 1, weeks: 5, dateLabel: 'Tue, Dec 8',
  sets: '23', lifts: '7', minutes: '12', lead: lead === null ? null : Object.assign({}, SQUAT, lead)}}, over);
const go = (code, patch) => runSandbox([...DATA, ...fns(patch), STUB], `__capture.push((function(){ ${code} })());`)[0];
// The plates: the slabs on the sleeve, in drawing order, with their labels (rotated, so a label's x is its plate's centre).
const platesOf = r => {
  const labels = r.text.filter(t => /^\d+(\.\d+)?$/.test(t.txt) && t.y > 600 && t.y < 900 && t.x < 640);
  return labels.map(l => ({label: l.txt, x: l.x, shape: r.shapes.find(s => s.right > l.x && s.right - l.x < 120 && s.top < 740 && s.bottom > 740)})).filter(p => p.shape);
};

test('criterion 1: 160 lb on a 45 lb bar draws 45, 10, 2.5 from the collar outward, each shorter than the one before (MKT-16 criterion 4\'s maths)', (assert)=>{
  const r = go(`const load = platesPerSide(160, ${JSON.stringify(EQ)}); const c = ${JSON.stringify(card())};
    c.bib.lead = Object.assign({}, c.bib.lead, {weightLabel: '160 lb', plates: load.plates, remainder: load.remainder}); return draw(c);`);
  const ps = platesOf(r);
  assert.deepStrictEqual(ps.map(p => p.label), ['45', '10', '2.5']);
  const collar = r.rects.find(x => x.w === 40 && x.h === 240);
  assert.ok(collar, 'the collar');
  assert.ok(ps[0].x > collar.x && ps.every((p, i) => !i || p.x > ps[i - 1].x), 'outward from the collar');
  const h = ps.map(p => p.shape.bottom - p.shape.top);
  assert.ok(h[0] > h[1] && h[1] > h[2], 'heaviest tallest: ' + h.join(', '));
  assert.ok(r.text.some(t => t.txt === '45 bar + 2 × (45 + 10 + 2.5)'));
});

test('criterion 2: the plate labels are platesPerSide\'s, and the load line adds up to the weight (or says "About")', (assert)=>{
  const out = go(`return [205, 315, 135, 162, 100, 585, 605].map(w => { const load = platesPerSide(w, ${JSON.stringify(EQ)});
    const c = ${JSON.stringify(card())}; c.bib.lead = Object.assign({}, c.bib.lead, {weightLabel: w + ' lb', plates: load.plates, remainder: load.remainder});
    const r = draw(c); return {w, plates: load.plates, remainder: load.remainder, r}; });`);
  for(const o of out){
    assert.deepStrictEqual(platesOf(o.r).map(p => Number(p.label)), o.plates, o.w + ' lb');
    const line = o.r.text.find(t => / bar \+ 2 × \(/.test(t.txt)).txt;
    const m = /^(About )?(\d+(?:\.\d+)?) bar \+ 2 × \((.+)\)$/.exec(line);
    assert.ok(m, line);
    const sum = Number(m[2]) + 2 * m[3].split(' + ').reduce((a, p) => a + p.split(' × ').reduce((x, y) => x * Number(y), 1), 0);
    if(o.remainder > 0) assert.ok(m[1] && sum < o.w, o.w + ': ' + line); else assert.strictEqual(sum, o.w, line);
  }
});

test('eligible: a barbell lift with a plate; not a dumbbell lift, the bare bar, a bodyweight lead or a cardio day (they keep Poster and Bib, or the Bib)', (assert)=>{
  const out = go(`const c = l => { const x = ${JSON.stringify(card())}; x.bib.lead = l; return x; };
    const L = ${JSON.stringify(SQUAT)};
    return [c(L), c(Object.assign({}, L, {plates: []})), c(Object.assign({}, L, {weightLabel: '45 lb', plates: []})), c(Object.assign({}, L, {weightLabel: '0 lb', plates: []})), c(null)]
      .map(x => shareStylesFor(x).map(s => s.id));`);
  assert.deepStrictEqual(out, [['poster', 'plates', 'bib'], ['poster', 'bib'], ['poster', 'bib'], ['bib'], ['bib']]);
});

test('the look: a paper ground in light mode, the near-black ground in dark; the day\'s ink as a band either way', (assert)=>{
  const [l, d] = go(`const c = ${JSON.stringify(card())}; return [draw(c, true), draw(c, false)];`);
  assert.strictEqual(l.rects[0].fill, '#FAFAF7');
  assert.strictEqual(d.rects[0].fill, '#0C0C0D');
  for(const r of [l, d]) assert.ok(r.rects[1].h === 18 && r.rects[1].y === 0, 'the band');
  const w = go(`const days = programs[activeProgram].days; const c = ${JSON.stringify(card())}; c.dayId = Object.keys(days).find(k => dayInk(k, activeProgram) === 'white'); return draw(c, true);`);
  assert.ok(w.rects.some(x => x.y === 18 && x.h === 2 && x.fill === '#D6D6D0'), 'review fix: a white band on paper keeps an edge');
  assert.strictEqual(l.text.find(t => t.txt === 'Squat').fill, '#0C0C0D');
  assert.notStrictEqual(d.text.find(t => t.txt === 'Squat').fill, '#0C0C0D');
});

test('"No. 9" and the cheer keep the day\'s ink where it reads, and the text colour where it would vanish (a pale ink on paper, the off day\'s grey on black)', (assert)=>{
  const out = go(`const days = programs[activeProgram].days, dayOf = ink => Object.keys(days).find(k => dayInk(k, activeProgram) === ink);
    return [['red', false], ['yellow', true], ['white', true], ['off', false], ['off', true]].map(([ink, light]) => { const c = ${JSON.stringify(card())}; c.dayId = dayOf(ink);
      return {ink, light, no: draw(c, light).text.find(t => t.txt === 'No. 9').fill, spot: SHARE_CARD_INKS.spot[ink]}; });`);
  const [red, yellow, white, offDark, offLight] = out;
  assert.strictEqual(red.no, red.spot);
  assert.strictEqual(yellow.no, '#0C0C0D'); assert.strictEqual(white.no, '#0C0C0D');
  assert.notStrictEqual(offDark.no, offDark.spot, 'not grey on black');
  assert.strictEqual(offLight.no, offLight.spot);
});

test('review fix: a long stack (585 lb: six 45s a side) and ×10 keep everything right of the sleeve inside the margin; the load line names the runs ("6 × 45")', (assert)=>{
  const r = go(`const load = platesPerSide(585, ${JSON.stringify(EQ)}); const c = ${JSON.stringify(card())};
    c.bib.lead = Object.assign({}, c.bib.lead, {name: 'Deadlift', reps: ['10'], weightLabel: '585 lb', plates: load.plates, remainder: load.remainder}); return draw(c);`);
  assert.strictEqual(r.text.find(t => / bar \+ 2 × \(/.test(t.txt)).txt, '45 bar + 2 × (6 × 45)');
  for(const s of ['585', 'lb ×10', '45 bar + 2 × (6 × 45)']){ const t = r.text.find(x => x.txt === s); assert.ok(t.x + t.w <= 1080 - 84 + 1, s + ' ends at ' + Math.round(t.x + t.w)); }
  const short = go(`const c = ${JSON.stringify(card())}; return draw(c);`);
  assert.ok(short.text.some(t => t.txt === '45 bar + 2 × (45 + 35)'), 'a short stack keeps every plate');
});

test('a heavy pull (495 lb: five 45s a side) narrows its plates so the weight keeps its room inside the card', (assert)=>{
  const r = go(`const load = platesPerSide(495, ${JSON.stringify(EQ)}); const c = ${JSON.stringify(card())};
    c.bib.lead = Object.assign({}, c.bib.lead, {name: 'Deadlift', weightLabel: '495 lb', plates: load.plates, remainder: load.remainder}); return draw(c);`);
  const ps = platesOf(r);
  assert.strictEqual(ps.length, 5);
  const num = r.text.find(t => t.txt === '495');
  assert.ok(ps.every(p => p.shape.right < num.x), 'every plate left of the numeral');
  const px = Number(/(\d+)px/.exec(num.font)[1]);
  assert.ok(num.x + 3 * 0.58 * px <= 1080 - 84 + 1, 'the numeral ends inside the margin');
});

test('drawStoryCard: style "plates" draws the plates card; on a lift with no plates it falls back to the poster', (assert)=>{
  const [a, b] = go(`const c = ${JSON.stringify(card())}; const d = ${JSON.stringify(card({plates: []}))}; return [draw(c), draw(d)];`);
  assert.ok(a.text.some(t => / bar \+ 2 × \(/.test(t.txt)), 'the plates card');
  assert.ok(!b.text.some(t => / bar \+ 2 × \(/.test(t.txt)) && b.text.some(t => t.txt === 'Squat'), 'the poster');
});

test('sabotage: lightest first fails criterion 1', (assert)=>{
  const anchor = '  for(const p of L.plates){\n    const sz = raw(p), w = Math.round(sz.w * squeeze)';
  assert.strictEqual(src.split(anchor).length - 1, 1, 'one patch site');
  const r = go(`const c = ${JSON.stringify(card({weightLabel: '160 lb', plates: [45, 10, 2.5]}))}; return draw(c);`,
    f => f.replace(anchor, anchor.replace('L.plates', 'L.plates.slice().reverse()')));
  assert.notDeepStrictEqual(platesOf(r).map(p => p.label), ['45', '10', '2.5']);
});

run();
