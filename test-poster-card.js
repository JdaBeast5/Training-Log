'use strict';
// v3.828 (MKT-26): style A, the poster. A finished session's story card is now
// Today's cover as a poster (the bib stays for cardio days and when picked).
// Real: buildShareCardBlob -> drawStoryCard -> drawPosterCard on a recording 2D
// context (the bib tests' approach), with the real inks, plate inks, Sash,
// wrapCanvasText, APP_NAME, APP_SLOGAN and STEP_UP_CHEER.
//
// Sabotage: route the session card back to the bib and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-poster-card.js');

const DATA = ['programs', 'DAY_INKS', 'CUSTOM_PLATES', 'SHARE_CARD_INKS', 'SASH_ORDER', 'APP_NAME', 'APP_SLOGAN', 'PLATE_INKS', 'STEP_UP_CHEER'].map(c => extractConst(src, c));
const FNS = ['appSlug', 'dayInk', 'wrapCanvasText', 'celebrationIconPath', 'shareCardFootRow', 'drawSashMark', 'drawShareCardFoot', 'drawBibCard', 'drawPosterCard', 'drawStoryCard', 'buildShareCardBlob', 'plateCaption', 'trimUnitNum'].map(f => extractFunction(src, f));
FNS.push(extractConst(src, 'ordinalSuffix'));
const STUB = `
var ICONS = {flag: '<svg><path d="M5 3v18"/></svg>'};
var activeProgram = 'strength', activeDay = 'd1', weightUnit = 'lb';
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
      if(k === 'fillText') return (txt, x, y) => { const [cx, cy] = apply(x, y); rec.text.push({txt: String(txt), x: cx, y: cy, fill: st.fillStyle}); };
      if(k === 'fillRect') return (x, y, w, h) => { rec.rects.push({x, y, w, h, fill: st.fillStyle}); };
      if(k === 'strokeRect') return (x, y, w, h) => { rec.strokes.push([[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => apply(a, b))); };
      if(k === 'drawImage') return () => rec.images.push(1);
      if(k === 'beginPath') return () => { rec.cur = []; };
      if(k === 'arcTo') return (x1, y1, x2) => { (rec.cur = rec.cur || []).push(x1, x2); };
      if(k === 'fill') return () => { rec.fills.push(st.fillStyle); rec.xs.push({fill: st.fillStyle, xs: rec.cur || []}); };
      if(k === 'measureText') return (txt) => ({ width: String(txt).length * 0.58 * Number((/(\\d+(?:\\.\\d+)?)px/.exec(st.font) || [0, 34])[1]) });
      if(typeof k === 'string' && /^create/.test(k)) return () => ({ addColorStop(){} });
      if(k in t) return t[k];
      return () => {};
    },
    set(t, k, v){ t[k] = v; return true; },
    has(t, k){ return k in t; },
  });
}
var document = { createElement: () => { const rec = {text: [], rects: [], strokes: [], images: [], fills: [], xs: []}; __recs.push(rec);
  const c = {width: 0, height: 0, getContext: () => makeCtx(rec), toBlob: (cb) => cb(null)}; rec.canvas = c; return c; } };
var __recs = [];
function draw(card){ __recs = []; buildShareCardBlob(card); return __recs[0]; }
`;
const SQUAT = {name: 'Squat', reps: ['5', '5', '5'], weightLabel: '205 lb', unit: 'lb', note: 'Every set reached the top of the range: up a step.', stepUp: null, plates: [45, 35]};
const card = (bib = {}, lead = {}, over = {}) => Object.assign({icon: 'flag', headline: 'SESSION COMPLETE', kind: 'session', dayId: 'd1',
  stats: [{value: '23', label: 'SETS'}], bib: Object.assign({number: 9, milestone: 0, program: 'Powerbuilding', week: 1, weeks: 5, dateLabel: 'Tue, Dec 8',
  sets: '23', lifts: '7', minutes: '12', lead: lead === null ? null : Object.assign({}, SQUAT, lead)}, bib)}, over);
const draws = (cases, fns = FNS) => runSandbox([...DATA, ...fns, STUB], `__capture.push(${JSON.stringify(cases)}.map(c => { const r = draw(c); return {text: r.text, rects: r.rects, strokes: r.strokes, images: r.images.length, fills: r.fills, xs: r.xs}; }));`)[0];

test('criterion 1: the poster records POWERBUILDING, WK 1/5, the date, No. 9, Squat, 205, ×5, the note, 23, 7, 12 and the slogan, and never "Training Log"', (assert)=>{
  const [r] = draws([card()]);
  const t = r.text.map(x => x.txt);
  const has = s => t.some(x => x.includes(s));
  for(const s of ['POWERBUILDING · WK 1/5 · TUE, DEC 8', 'No. 9', 'Squat', '205', '×5', 'Every set reached the top', '23', '7', '12', 'SETS', 'LIFTS', 'MIN', 'Plate by plate, step by step.', 'PLATESTEP'])
    assert.ok(has(s), s);
  assert.ok(!t.some(x => /Training Log/i.test(x)));
  assert.ok(t.includes('lb') && t.includes('45 · 35 each side') && t.includes('45 lb bar'));
  assert.ok(!t.some(x => /^No\.$/.test(x)), 'not the bib (its "No." sits alone over the number)');
});

test('criterion 2: only the footer row (the slogan) sits below y 1620', (assert)=>{
  const [r] = draws([card()]);
  const below = r.text.filter(x => x.y > 1620).map(x => x.txt);
  assert.deepStrictEqual(below, ['Plate by plate, step by step.']);
});

test('criterion 3: a lift with no plates draws no bar (no plate fills, no "each side")', (assert)=>{
  const [withBar, noBar] = draws([card(), card({}, {name: 'DB Shoulder Press', plates: []})]);
  assert.strictEqual(withBar.fills.filter(f => f === '#A9A9A6').length, 1, 'the steel bar');
  assert.strictEqual(withBar.fills.length - noBar.fills.length, 5, 'the bar and two plates a side, and nothing else, go');
  assert.ok(!noBar.fills.includes('#A9A9A6'));
  assert.ok(!noBar.text.some(x => /each side|lb bar/.test(x.txt)));
});

test('criterion 4: MKT-17\'s milestone stamp sits top right in place of "No. 9"; MKT-18\'s photo gets a scrim', (assert)=>{
  const [stamp, photo] = draws([card({milestone: 100}), card({}, {}, {photo: {naturalWidth: 1000, naturalHeight: 2000, width: 1000, height: 2000}})]);
  const st = stamp.text.find(x => x.txt === 'No. 100');
  assert.ok(st && st.x > 700 && st.y < 400, 'top right');
  assert.ok(stamp.text.some(x => x.txt === 'ON THE LOG') && !stamp.text.some(x => x.txt === 'No. 9'));
  assert.ok(stamp.strokes.length === 2 && stamp.strokes.flat().every(([x, y]) => x > 700 && y < 400));
  assert.strictEqual(photo.images, 1);
  assert.ok(photo.rects.some(r => r.w === 1080 && r.h === 1920 && /^rgba\(12,12,13,0\.\d+\)$/.test(r.fill)), 'a full-card scrim over the photo');
  assert.ok(photo.text.filter(x => x.txt === 'Squat')[0].fill === '#FFFFFF', 'white type on the photo');
});

test('MKT-23: with stepUp, the cheer replaces the note; a cardio day (no lead lift) and style "bib" keep the bib', (assert)=>{
  const [up, cardio, bib] = draws([card({}, {stepUp: {next: '210 lb'}}), card({}, null), Object.assign(card(), {style: 'bib'})]);
  assert.ok(up.text.some(x => x.txt === 'Step up a plate!') && !up.text.some(x => /Every set reached/.test(x.txt)));
  for(const r of [cardio, bib]) assert.ok(r.text.some(x => x.txt === 'No.'), 'the bib\'s "No."');
});

test('review fixes: the note stays above the tabs\' rule on a barbell day; the bar is the person\'s ("35 lb bar"); "About" when the plates don\'t make it; a heavy load\'s plates stay inside the margins', (assert)=>{
  const longNote = 'Every set reached the top of the range, so next time the weight goes up a step and the sets start again at the bottom.';
  const [r1, r2, heavy] = draws([card({}, {note: longNote}), card({}, {plates: [45, 25], bar: 35, remainder: 2.5}), card({}, {weightLabel: '495 lb', plates: [45, 45, 45, 45, 45]})]);
  const rule = 1540 - 128;
  const noteLines = r1.text.filter(x => /Every set reached|bottom|range/.test(x.txt));
  assert.ok(noteLines.length >= 1 && noteLines.every(x => x.y < rule), 'note above the rule: ' + noteLines.map(x => Math.round(x.y)).join(','));
  assert.ok(r2.text.some(x => x.txt === 'About 45 · 25 each side') && r2.text.some(x => x.txt === '35 lb bar'));
  const plateXs = heavy.xs.filter(p => p.xs.length && Math.max(...p.xs) > 24 /* not the Sash, drawn in its own 24-unit box */).flatMap(p => p.xs);
  assert.ok(plateXs.length > 20, 'anchor: the bar and ten plates were drawn');
  assert.ok(plateXs.every(x => x >= 84 && x <= 996), 'every plate between the margins: ' + Math.min(...plateXs) + '..' + Math.max(...plateXs));
});

test('review fixes: a bodyweight lead (0 lb) draws the bib, not a "0"; a long lift name is cut with …', (assert)=>{
  const [bw, long] = draws([card({}, {name: 'Pull-ups', weightLabel: '0 lb', plates: []}), card({}, {name: 'Safety Squat Bar Pause Box Squat to a High Box with Chains', plates: []})]);
  assert.ok(bw.text.some(x => x.txt === 'No.'), 'the bib');
  const name = long.text.find(x => /^Safety/.test(x.txt));
  assert.ok(name && name.txt.endsWith('…') && name.txt.length * 0.58 * 64 <= 912, name && name.txt);
});

test('sabotage: routing the session card back to the bib fails criterion 1', (assert)=>{
  const anchor = "if(cardData.bib.lead && parseFloat(cardData.bib.lead.weightLabel) > 0 && cardData.style !== 'bib') drawPosterCard(ctx, cardData, W, H); else drawBibCard(ctx, cardData, W, H);";
  assert.strictEqual(src.split(anchor).length - 1, 1, 'anchor: one patch site');
  const fns = FNS.map(f => f.replace(anchor, 'drawBibCard(ctx, cardData, W, H);'));
  const [r] = draws([card()], fns);
  assert.ok(!r.text.some(x => x.txt.includes('POWERBUILDING · WK 1/5 · TUE, DEC 8')));
});

run();
