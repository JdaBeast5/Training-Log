'use strict';
// v3.831 (MKT-28): Style C, steps from your lift history (owner: "C has potential if
// it takes into consideration lift history for the steps"). Each step is one
// session's top set of the lead lift, oldest to newest, up to 12; today's is the
// last, in the day's ink; heights scale by weight; "+20 lb since Oct 27" only when up.
//
// Real: liftHistorySteps over the real readExCorpus (its BL-107 owner split),
// groupCorpusByExercise and topSetOf; drawStepsCard, stepsCardFits, drawStoryCard
// and buildShareCardBlob through the plates test's recording 2D context.
//
// Sabotage: heights by session order instead of weight, and criterion 1 fails.
const vm = require('vm');
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-steps-card.js');

const DATA = ['programs', 'DAY_INKS', 'CUSTOM_PLATES', 'SHARE_CARD_INKS', 'SASH_ORDER', 'APP_NAME', 'APP_SLOGAN', 'PLATE_INKS', 'STEP_UP_CHEER', 'SHARE_CARD_LOOKS', 'LIFT_STEPS_MAX'].map(c => extractConst(src, c));
const NAMES = ['appSlug', 'dayInk', 'wrapCanvasText', 'celebrationIconPath', 'shareCardFootRow', 'drawSashMark', 'drawShareCardFoot', 'drawBibCard', 'drawPosterCard',
  'shareCardPaper', 'platesCardFits', 'platesLoadLine', 'drawPlatesCard', 'stepsCardFits', 'drawStepsCard', 'drawStoryCard', 'buildShareCardBlob', 'plateCaption', 'trimUnitNum', 'shareStylesFor'];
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

const SQUAT = {name: 'Squat', reps: ['5', '5', '5'], weightLabel: '205 lb', unit: 'lb', note: 'Every set reached the top of the range: up a step.', stepUp: null, plates: [45, 35], bar: 45, remainder: 0};
const card = (lead = {}) => ({icon: 'flag', headline: 'SESSION COMPLETE', kind: 'session', dayId: 'd1', style: 'steps',
  stats: [{value: '23', label: 'SETS'}], bib: {number: 9, milestone: 0, program: 'Powerbuilding', week: 1, weeks: 5, dateLabel: 'Tue, Dec 8',
  sets: '23', lifts: '7', minutes: '12', lead: Object.assign({stepToday: {w: parseFloat((lead.weightLabel || SQUAT.weightLabel)), reps: '5'}}, SQUAT, lead)}});
const go = (code, patch) => runSandbox([...DATA, ...fns(patch), STUB], `__capture.push((function(){ ${code} })());`)[0];
// The steps: the filled rects standing on the base line (y + h = 1420), left to right.
const stepsOf = r => r.rects.filter(x => Math.abs(x.y + x.h - 1420) < 0.01 && x.h > 0).sort((a, b) => a.x - b.x);

// liftHistorySteps over the real corpus (the owner-split test's sandbox).
const TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'COMBAT_STYLES', 'CYCLING_STYLES', 'WATERSPORTS_STYLES', 'MEDICAL_STYLES',
  'YOGA_STYLES', 'EXERCISE_CANONICAL', 'exerciseInfo', 'LB_PER_KG', 'LIFT_STEPS_MAX'].map(c => extractConst(src, c));
const CFNS = ['normalizeExEntry', 'parseExKey', 'canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'entryOwnerName',
  'markLegacyOwners', 'legacySlotOwners', 'readExCorpus', 'groupCorpusByExercise', 'isMissedSet', 'topSetOf',
  'toDisplayWeight', 'parseDateKey', 'formatDate', 'liftHistorySteps'].map(f => extractFunction(src, f));
async function corpus(store, body, unit = 'lb'){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var weightUnit = '${unit}', exCorpusCache = null, exCorpusCacheGen = -1, exCorpusInflight = null, exCorpusGen = 0;
    let _exNameIndex = null;
    ${TABLES.join('\n')}
    ${CFNS.join('\n')}
    ${body} })()`, ctx);
  return JSON.parse(JSON.stringify(ctx.__out));
}
const S = sets => sets.map(([weight, reps]) => ({weight, reps}));
const SQ = 'ex:strength:d2:0'; // Strength & Size Day 2, slot 0 (checked below)
const SIX = [['2026-10-27', 185], ['2026-10-30', 185], ['2026-11-03', 195], ['2026-11-06', 190], ['2026-11-10', 200], ['2026-11-13', 205]];

test('criterion 1: six Squat sessions (185, 185, 195, 190, 200, 205) draw six steps in that order: level, up, down, up, up; "+20 lb since Oct 27"', async (assert)=>{
  const store = {[SQ]: JSON.stringify(SIX.map(([date, w]) => ({date, sets: S([[w - 20, 5], [w, 5], [w, 5]])})))};
  const r = await corpus(store, `__out = {name: parseExKey('${SQ}').exDef.name, hist: liftHistorySteps(await readExCorpus(), parseExKey('${SQ}').exDef.name, '2026-11-13')};`);
  assert.strictEqual(r.name, 'Squat', 'anchor: the slot is Squat');
  assert.deepStrictEqual(r.hist.map(h => h.w), [185, 185, 195, 190, 200], 'the earlier sessions, oldest first (today is the lead)');
  assert.strictEqual(r.hist[0].label, 'Oct 27');
  const d = go(`const c = ${JSON.stringify(card())}; c.bib.lead.history = ${JSON.stringify(r.hist)}; return draw(c);`);
  const st = stepsOf(d), h = st.map(x => x.h);
  assert.strictEqual(st.length, 6);
  assert.ok(h[0] === h[1] && h[2] > h[1] && h[3] < h[2] && h[3] > h[1] && h[4] > h[2] && h[5] > h[4], 'heights by weight: ' + h.map(Math.round).join(', '));
  assert.ok(d.text.some(t => t.txt === '+20 lb since Oct 27'));
  assert.ok(d.text.some(t => t.txt === 'Squat 205 ×5'), 'the headline');
  assert.ok(d.text.some(t => t.txt === 'No. 9' && t.x > 900), 'the number in the corner');
  assert.strictEqual(st[5].fill, '#D42F25', 'today in the day\'s ink (red, Day 1)');
});

test('criterion 2: a lighter today draws a lower last step and no "+" anywhere', (assert)=>{
  const d = go(`const c = ${JSON.stringify(card({weightLabel: '180 lb'}))}; c.bib.lead.history = [{w: 185, label: 'Oct 27'}, {w: 190, label: 'Oct 30'}, {w: 195, label: 'Nov 3'}]; return draw(c);`);
  const st = stepsOf(d);
  assert.ok(st[3].h < st[0].h);
  assert.ok(!d.text.some(t => t.txt.includes('+')), d.text.map(t => t.txt).filter(t => /since/.test(t)).join());
});

test('criterion 3: only the lead lift\'s own entries count: Pause Squat sets left on a Bench Press slot are not Bench Press steps (BL-107\'s owner split)', async (assert)=>{
  const PL = 'ex:powerlifting:v3:d1:1';
  const store = {[PL]: JSON.stringify([
    {date: '2026-10-01', n: 'Pause Squat', sets: S([[275, 3]])}, {date: '2026-10-04', n: 'Pause Squat', sets: S([[285, 3]])},
    {date: '2026-10-08', n: 'Bench Press', sets: S([[185, 5]])}, {date: '2026-10-11', n: 'Bench Press', sets: S([[190, 5]])}, {date: '2026-10-15', n: 'Bench Press', sets: S([[195, 5]])}])};
  const r = await corpus(store, `const c = await readExCorpus(); __out = {slot: parseExKey('${PL}').exDef.name, bench: liftHistorySteps(c, 'Bench Press', '2026-10-20').map(h => h.w), pause: liftHistorySteps(c, 'Pause Squat', '2026-10-20').map(h => h.w)};`);
  assert.strictEqual(r.slot, 'Bench Press', 'anchor: the slot is Bench Press now');
  assert.deepStrictEqual(r.bench, [185, 190, 195]);
  assert.deepStrictEqual(r.pause, [275, 285]);
});

test('history: today and later are left out, a date\'s top made set counts (a miss never does), at most 11 before today, in your unit', async (assert)=>{
  const days = Array.from({length: 14}, (_, i) => `2026-10-${String(i + 1).padStart(2, '0')}`);
  const store = {[SQ]: JSON.stringify(days.map((date, i) => ({date, sets: [{weight: 100 + i * 5, reps: 5}, {weight: 300, reps: 0}]}))
    .concat([{date: '2026-10-20', sets: S([[400, 5]])}]))};
  const r = await corpus(store, `__out = liftHistorySteps(await readExCorpus(), 'Squat', '2026-10-20');`);
  assert.strictEqual(r.length, 11);
  assert.deepStrictEqual(r.map(h => h.w), days.slice(-11).map((d, i) => 100 + (i + 3) * 5));
  const kg = await corpus({[SQ]: JSON.stringify([{date: '2026-10-01', sets: S([[220.5, 5]])}])}, `__out = liftHistorySteps(await readExCorpus(), 'Squat', '2026-10-20');`, 'kg');
  assert.ok(Math.abs(kg[0].w - 100) < 0.2, 'kg: ' + kg[0].w);
});

test('v3.831 review fix: today\'s step is today\'s top made set, as the earlier steps are: a missed 225 × 0 after 205 × 5 is not the step (nor "+20")', (assert)=>{
  const r = runSandbox([extractConst(src, 'LB_PER_KG'), ...['isMissedSet', 'topSetOf', 'toDisplayWeight', 'liftStepToday'].map(f => extractFunction(src, f)), "var weightUnit = 'lb';"],
    `__capture.push([liftStepToday({log: [{date: '2026-11-13', sets: [{weight: 205, reps: 5}, {weight: 225, reps: 0}]}]}, '2026-11-13'),
      liftStepToday({log: [{date: '2026-11-13', sets: [{weight: 225, reps: 0}]}]}, '2026-11-13'), liftStepToday(null, '2026-11-13')]);`)[0];
  assert.deepStrictEqual(r, [{w: 205, reps: '5'}, null, null]);
  const d = go(`const c = ${JSON.stringify(card({weightLabel: '225 lb', reps: ['5', '0']}))}; c.bib.lead.stepToday = {w: 205, reps: '5'}; c.bib.lead.history = [{w: 205, label: 'Oct 27'}, {w: 205, label: 'Oct 30'}, {w: 205, label: 'Nov 3'}]; return draw(c);`);
  assert.ok(d.text.some(t => t.txt === 'Squat 205 ×5'), 'the headline is the made set');
  assert.ok(!d.text.some(t => t.txt.includes('+')), 'no climb from a miss');
});

test('eligible: three earlier sessions and a weighted lead; the strip offers Steps after Plates', (assert)=>{
  const out = go(`const L = ${JSON.stringify(card().bib.lead)}; const c = h => { const x = ${JSON.stringify(card())}; x.bib.lead = Object.assign({}, L, {history: h}); return x; };
    const three = [{w: 185}, {w: 190}, {w: 195}];
    return [shareStylesFor(c(three)).map(s => s.id), shareStylesFor(c(three.slice(1))).map(s => s.id), shareStylesFor(c(undefined)).map(s => s.id),
      stepsCardFits((() => { const x = c(three); x.bib.lead.stepToday = null; return x; })())];`);
  assert.deepStrictEqual(out, [['poster', 'plates', 'steps'], ['poster', 'plates'], ['poster', 'plates'], false]); // v3.834 (MKT-30): no Bib on a lifting day
});

test('layout: twelve steps fit between the margins; every step\'s weight sits on it; text stays above the slogan', (assert)=>{
  const d = go(`const c = ${JSON.stringify(card())}; c.bib.lead.history = Array.from({length: 11}, (_, i) => ({w: 102.5 + i * 2.5, label: 'Oct ' + (i + 1)})); return draw(c);`);
  const st = stepsOf(d);
  assert.strictEqual(st.length, 12);
  assert.ok(st[0].x >= 84 && st[11].x + st[11].w <= 1080 - 84 + 0.01);
  for(const s of st){ const t = d.text.find(x => Math.abs(x.x - (s.x + s.w / 2)) < 1 && x.y > s.y && x.y < s.y + s.h); assert.ok(t && t.w <= s.w, 'a label on the step at ' + Math.round(s.x)); }
  assert.ok(d.text.every(t => t.y <= 1700));
});

test('sabotage: heights by session order (not weight) fail criterion 1', (assert)=>{
  const anchor = 'const h = height(st.w), x = X + sw * i';
  assert.strictEqual(src.split(anchor).length - 1, 1, 'one patch site');
  const d = go(`const c = ${JSON.stringify(card())}; c.bib.lead.history = [185, 185, 195, 190, 200].map(w => ({w, label: 'x'})); return draw(c);`,
    f => f.replace(anchor, 'const h = (base - topY) * (i + 1) / n, x = X + sw * i'));
  const h = stepsOf(d).map(x => x.h);
  assert.ok(!(h[0] === h[1] && h[3] < h[2]), 'the sabotaged staircase only climbs');
});

run();
