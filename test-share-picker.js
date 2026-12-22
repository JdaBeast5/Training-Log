'use strict';
// v3.829 (MKT-25): pick which card to share. Share on a finished session opens a
// sheet: a scroll-snapped strip of the eligible styles as real previews (Poster,
// then Bib; MKT-27 to MKT-29 add theirs), dots, and one Share for the card in
// view. The last style shared opens first (window.storage 'share-style', owner
// 2026-12-15). A cardio day (the Bib only) shares straight away, as before.
//
// Real (jsdom): the picker's markup and wiring, openSharePicker, sharePickerGo,
// sharePickerPrepare, sharePickerShare, closeSharePicker, shareStylesFor and the
// real shareCelebrationCard; the canvas drawing (drawStoryCard, buildShareCardBlob)
// is recorded, as jsdom has no canvas. Real (Chromium): criterion 5, each preview
// against its full-size card scaled down, through the real draw functions.
//
// Review fixes (Share disabled until the card in view is made; the strip opens on
// the last style; a dot's slide can't pick; the label after a failed share) each
// sabotage-checked by hand. Sabotage: share without the prepared blob (an await before navigator.share)
// and criterion 4 fails.
const { readIndexSource, extractConst, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');
const src = readIndexSource();
const { test, run } = makeRunner('test-share-picker.js');
function wiring(startText){
  const i = src.indexOf(startText);
  if(i === -1) throw new Error('not found: ' + startText);
  return src.slice(i, src.indexOf('\n', i));
}
const WIRE = [
  "document.getElementById('sharePickerClose').addEventListener('click', closeSharePicker);",
  "document.getElementById('sharePicker').addEventListener('click',",
  "document.getElementById('spShare').addEventListener('click', sharePickerShare);",
  "document.getElementById('spDots').addEventListener('click',",
].map(wiring);
{ const i = src.indexOf("document.getElementById('spStrip').addEventListener('scrollend',"), j = src.indexOf("document.getElementById('spStrip').addEventListener('scroll',", i);
  WIRE.push(src.slice(i, src.indexOf('}, {passive: true});', j) + 20)); }
const LIFT = {icon: 'flag', headline: 'SESSION COMPLETE', kind: 'session', dayId: 'd1', stats: [{value: '23', label: 'SETS'}],
  bib: {number: 9, sets: '23', lifts: '7', minutes: '12', lead: {name: 'Squat', weightLabel: '205 lb', reps: ['5'], unit: 'lb', plates: [45, 35]},
    run: {name: 'Easy Run', distance: '2 km', minutes: 10, pace: '5:00 /km'}}}; // v3.834 (MKT-30): a warm-up run leads, so the Bib is in the strip
const LIFT_ONLY = Object.assign({}, LIFT, {bib: Object.assign({}, LIFT.bib, {run: null})});
const CARDIO = Object.assign({}, LIFT, {bib: Object.assign({}, LIFT.bib, {lead: null})});

function mount(patch = s => s, store = {}){
  const { window } = runJsdom(extractElementById(src, 'sharePicker') + '<button id="finishShare">Share</button>', `
    var __store = new Map(Object.entries(${JSON.stringify(store)}));
    window.storage = { async get(k){ return __store.has(k) ? {value: __store.get(k)} : null; }, async set(k, v){ __store.set(k, String(v)); } };
    window.__draws = []; window.__shared = []; window.__built = [];
    HTMLCanvasElement.prototype.getContext = function(){ return {save(){}, restore(){}, scale(){}}; };
    // A laid-out strip: item i at 300·i, 300 wide, in a 300-wide strip.
    Object.defineProperty(HTMLElement.prototype, 'offsetLeft', {get(){ return this.classList.contains('sp-item') ? 300 * Number(this.dataset.i) : 0; }});
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {get(){ return 300; }});
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {get(){ return 300; }});
    window.__scrolls = [];
    HTMLElement.prototype.scrollTo = function(o){ window.__scrolls.push(o.left + ':' + o.behavior); this.scrollLeft = o.left; };
    window.__blobGate = null;
    function drawStoryCard(ctx, card){ window.__draws.push(card.style); }
    function buildShareCardBlob(card){ window.__built.push(card.style); const b = new Blob(['png:' + card.style], {type: 'image/png'}); return window.__blobGate ? window.__blobGate.then(ok => ok ? b : null) : Promise.resolve(b); }
    function waitForShareCardFont(){ return Promise.resolve(); }
    function preloadShareCardFont(){}
    function getTodayKey(){ return '2026-12-15'; }
    navigator.canShare = () => true;
    window.__shareFails = false; window.__shareHold = null;
    navigator.share = (d) => { window.__shared.push(d.files[0].name);
      if(window.__shareHold) return window.__shareHold;
      if(window.__shareFails === 'abort'){ const e = new Error('cancel'); e.name = 'AbortError'; return Promise.reject(e); }
      return window.__shareFails ? Promise.reject(new Error('nope')) : Promise.resolve(); };
    var APP_NAME = 'Platestep';`,
    [extractConst(src, 'SHARE_STYLE_KEY'), extractConst(src, 'SHARE_CARD_LOOKS'), 'let sharePickerState = null, sharePickerSharing = false;',
     ...['escapeHtml', 'appSlug', 'platesCardFits', 'stepsCardFits', 'shareStylesFor', 'openSharePicker', 'sharePickerGo', 'sharePickerSync', 'sharePickerPrepare', 'drawShareCardPreview' /* v3.854 (UX-90): the preview draw, shared with the finish and recap sheets */, 'sharePickerShare', 'closeSharePicker', 'shareCelebrationCard'].map(f => patch(extractFunction(src, f))),
     ...WIRE]);
  const settle = async () => { for(let i = 0; i < 10; i++) await new Promise(r => window.setTimeout(r, 0)); };
  return {window, $: id => window.document.getElementById(id), settle, store: () => window.eval('Object.fromEntries(__store)')};
}

test('criterion 1: a barbell session\'s strip holds Poster, Plates (v3.830, MKT-27), then Bib; a cardio day has the Bib only and shares at once', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  assert.ok(u.$('sharePicker').classList.contains('active'));
  assert.deepStrictEqual([...u.window.document.querySelectorAll('#spStrip figcaption')].map(f => f.textContent), ['Poster', 'Plates', 'Bib']);
  assert.deepStrictEqual([...u.window.document.querySelectorAll('#spDots .sp-dot')].map(d => d.getAttribute('aria-label')), ['Poster', 'Plates', 'Bib']);
  assert.strictEqual(u.$('spShare').textContent, 'Share Poster');
  const c = mount();
  await c.window.openSharePicker(CARDIO); await c.settle();
  assert.ok(!c.$('sharePicker').classList.contains('active'), 'no sheet for one style');
  assert.deepStrictEqual(JSON.parse(c.window.eval('JSON.stringify(window.__shared)')), ['platestep-session-bib-2026-12-15.png']);
  assert.deepStrictEqual(JSON.parse(u.window.eval('JSON.stringify(shareStylesFor(' + JSON.stringify(LIFT_ONLY) + ').map(s => s.id))')), ['poster', 'plates'], 'v3.834 (MKT-30): a lifting day without a run has no Bib');
  assert.deepStrictEqual(JSON.parse(u.window.eval('JSON.stringify(shareStylesFor(' + JSON.stringify(Object.assign({}, LIFT, {bib: Object.assign({}, LIFT.bib, {lead: Object.assign({}, LIFT.bib.lead, {weightLabel: '0 lb'})})})) + ').map(s => s.id))')), ['bib'], 'a bodyweight lead: no poster');
});

test('criterion 2: Share shares the style in view (the file names it); the previews are drawn lazily, the one in view and its neighbours', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  assert.deepStrictEqual(JSON.parse(u.window.eval('JSON.stringify(window.__draws)')), ['poster', 'plates'], 'the one in view and its neighbour, not the Bib yet');
  u.$('spShare').click(); await u.settle();
  u.window.document.querySelector('#spDots .sp-dot[data-i="2"]').click(); await u.settle();
  assert.strictEqual(u.$('spShare').textContent, 'Share Bib');
  u.$('spShare').click(); await u.settle();
  assert.deepStrictEqual(JSON.parse(u.window.eval('JSON.stringify(window.__shared)')), ['platestep-session-poster-2026-12-15.png', 'platestep-session-bib-2026-12-15.png']);
});

test('criterion 3: reopening after sharing the Bib opens on the Bib (share-style); Done closes and writes nothing more', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.document.querySelector('#spDots .sp-dot[data-i="2"]').click(); await u.settle();
  u.$('spShare').click(); await u.settle();
  assert.strictEqual(JSON.stringify(u.store()), JSON.stringify({'share-style': 'bib'}));
  u.$('sharePickerClose').click();
  assert.ok(!u.$('sharePicker').classList.contains('active'));
  await u.window.openSharePicker(LIFT); await u.settle();
  assert.strictEqual(u.$('spShare').textContent, 'Share Bib');
  assert.strictEqual(u.window.document.querySelector('#spDots .sp-dot[aria-pressed="true"]').dataset.i, '2');
  assert.strictEqual(u.$('spStrip').scrollLeft, 600, 'the strip shows the Bib, not the Poster');
  assert.strictEqual(u.window.eval('window.__scrolls[window.__scrolls.length - 1]'), '600:auto', 'a jump, not a slide, on open');
});

test('review fix: Share waits for the card in view (disabled until it is made), then shares it in the tap; a card that failed to make is made again in the share', async (assert)=>{
  const u = mount();
  u.window.eval('var __open; window.__blobGate = new Promise(r => __open = r);');
  await u.window.openSharePicker(LIFT); await u.settle();
  assert.strictEqual(u.$('spShare').disabled, true, 'not ready: no share outside the tap');
  assert.strictEqual(u.window.eval('window.__draws.length'), 2, 'previews drawn once the font is in');
  u.window.eval('__open(true)'); await u.settle();
  assert.strictEqual(u.$('spShare').disabled, false);
  u.$('spShare').click();
  assert.strictEqual(u.window.eval('window.__shared.length'), 1, 'inside the tap');
  const f = mount();
  f.window.eval('window.__blobGate = Promise.resolve(false);');
  await f.window.openSharePicker(LIFT); await f.settle();
  assert.strictEqual(f.$('spShare').disabled, false, 'a failed card does not leave Share stuck');
  f.window.eval('var __again; window.__blobGate = new Promise(r => __again = r);');
  f.$('spShare').click(); await f.settle();
  assert.strictEqual(f.window.eval('window.__shared.length'), 0, 'v3.831: not shared after an await (iOS refuses that): made again first');
  assert.strictEqual(f.$('spShare').disabled, true, 'and Share waits for it');
  f.window.eval('__again(true)'); await f.settle();
  assert.strictEqual(f.window.eval('window.__shared.length'), 0, 'nothing shared outside a tap');
  f.$('spShare').click();
  assert.deepStrictEqual(JSON.parse(f.window.eval('JSON.stringify(window.__shared)')), ['platestep-session-poster-2026-12-15.png'], 'then in the tap');
});

test('review fix: a dot tap\'s slide does not let the frames it passes through pick the style; a swipe does', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.document.querySelector('#spDots .sp-dot[data-i="1"]').click();
  u.$('spStrip').scrollLeft = 40; u.$('spStrip').dispatchEvent(new u.window.Event('scroll'));
  assert.strictEqual(u.$('spShare').textContent, 'Share Plates', 'mid-slide frame ignored');
  u.$('spStrip').dispatchEvent(new u.window.Event('scrollend'));
  u.$('spStrip').scrollLeft = 10; u.$('spStrip').dispatchEvent(new u.window.Event('scroll'));
  assert.strictEqual(u.$('spShare').textContent, 'Share Poster', 'a swipe back to the Poster');
});

test('review fix: after a failed share, the label comes back as the style in view, not the one shared', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.eval('window.__shareFails = true;');
  u.$('spShare').click(); await u.settle();
  assert.ok(/^Couldn/.test(u.$('spShare').textContent));
  u.window.document.querySelector('#spDots .sp-dot[data-i="1"]').click();
  await new Promise(r => u.window.setTimeout(r, 2200)); await u.settle();
  assert.strictEqual(u.$('spShare').textContent, 'Share Plates');
  assert.strictEqual(u.$('spShare').disabled, false);
});

test('criterion 4: navigator.share is called synchronously in the tap: no await between the tap and share', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.$('spShare').click();
  assert.strictEqual(u.window.eval('window.__shared.length'), 1, 'called before the click returned');
});

test('sabotage: an await before share (the blob not prepared) fails criterion 4', async (assert)=>{
  const anchor = "shareCelebrationCard(Object.assign({}, st.card, {style: sty.id}, blob ? {blob} : {}), 'spShare')";
  assert.strictEqual(src.split(anchor).length - 1, 1, 'anchor: one patch site');
  const u = mount(f => f.replace(anchor, "shareCelebrationCard(Object.assign({}, st.card, {style: sty.id}), 'spShare')"));
  await u.window.openSharePicker(LIFT); await u.settle();
  u.$('spShare').click();
  assert.strictEqual(u.window.eval('window.__shared.length'), 0, 'not inside the tap');
});

test('criterion 5 (Chromium): each preview is its full-size card scaled down (within 2%)', async (assert)=>{
  const { chromium } = require('playwright');
  const DATA = ['programs', 'DAY_INKS', 'CUSTOM_PLATES', 'SHARE_CARD_INKS', 'SASH_ORDER', 'APP_NAME', 'APP_SLOGAN', 'PLATE_INKS', 'STEP_UP_CHEER'].map(c => extractConst(src, c));
  const FNS = ['appSlug', 'dayInk', 'wrapCanvasText', 'celebrationIconPath', 'shareCardFootRow', 'drawSashMark', 'drawShareCardFoot', 'drawBibCard', 'drawPosterCard', 'shareCardPaper', 'platesCardFits', 'platesLoadLine', 'drawPlatesCard', 'stepsCardFits', 'drawStepsCard', 'drawStoryCard', 'plateCaption', 'trimUnitNum'].map(f => extractFunction(src, f));
  FNS.push(extractConst(src, 'ordinalSuffix'));
  const prep = extractFunction(src, 'sharePickerPrepare') + '\n' + extractFunction(src, 'drawShareCardPreview'); // v3.854 (UX-90): the shared preview draw
  const browser = await chromium.launch();
  try{
    const page = await browser.newPage();
    await page.setContent('<div id="spStrip"></div><div id="spDots"></div><button id="spShare"></button>');
    const diffs = await page.evaluate(async ({code, card}) => {
      (0, eval)(code);
      const out = [];
      for(const [i, style] of ['poster', 'plates', 'bib'].entries()){
        document.getElementById('spStrip').innerHTML = `<figure class="sp-item" data-i="${i}"><canvas width="270" height="480"></canvas></figure>`;
        window.sharePickerState = {card, styles: [{id: 'poster', name: 'Poster'}, {id: 'plates', name: 'Plates'}, {id: 'bib', name: 'Bib'}], at: i, blobs: {}};
        sharePickerPrepare(i);
        await new Promise(r => setTimeout(r, 50));
        const preview = document.querySelector('#spStrip canvas');
        const full = document.createElement('canvas'); full.width = 1080; full.height = 1920;
        drawStoryCard(full.getContext('2d'), Object.assign({}, card, {style}), 1080, 1920);
        const down = document.createElement('canvas'); down.width = 270; down.height = 480;
        const dctx = down.getContext('2d'); dctx.imageSmoothingQuality = 'high'; dctx.drawImage(full, 0, 0, 270, 480);
        const a = preview.getContext('2d').getImageData(0, 0, 270, 480).data, b = dctx.getImageData(0, 0, 270, 480).data;
        let off = 0;
        for(let p = 0; p < a.length; p += 4){ if(Math.abs(a[p] - b[p]) + Math.abs(a[p + 1] - b[p + 1]) + Math.abs(a[p + 2] - b[p + 2]) > 96) off++; }
        out.push(off / (270 * 480));
      }
      return out;
    }, {code: [...DATA, ...FNS, 'var activeProgram = "strength", activeDay = "d1", ICONS = {};', 'function waitForShareCardFont(){ return Promise.resolve(); } function buildShareCardBlob(){ return Promise.resolve(null); }', 'var sharePickerState = null;', prep, extractFunction(src, 'sharePickerSync')].join('\n') + '\nwindow.sharePickerPrepare = sharePickerPrepare; window.drawStoryCard = drawStoryCard;', card: LIFT});
    if(process.env.SP_DEBUG) console.log(diffs);
    diffs.forEach((d, i) => assert.ok(d < 0.02, ['poster', 'plates', 'bib'][i] + ': ' + (d * 100).toFixed(2) + '% of pixels differ'));
  } finally { await browser.close(); }
});

test('review fix (2): one share at a time: a swipe while the share sheet is up leaves Share disabled, and a second tap shares nothing', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.eval('var __release; window.__shareHold = new Promise(r => __release = r);');
  u.$('spShare').click(); await u.settle();
  u.window.document.querySelector('#spDots .sp-dot[data-i="1"]').click(); await u.settle();
  assert.strictEqual(u.$('spShare').disabled, true);
  u.window.eval('sharePickerShare()');
  assert.strictEqual(u.window.eval('window.__shared.length'), 1);
  u.window.eval('__release()'); await u.settle();
  assert.strictEqual(u.$('spShare').disabled, false);
  assert.strictEqual(u.$('spShare').textContent, 'Share ' + u.window.document.querySelectorAll('#spStrip figcaption')[1].textContent, 'back to the style in view');
  assert.strictEqual(JSON.stringify(u.store()), JSON.stringify({'share-style': 'poster'}), 'the style shared, not the one in view');
});

test('review fix (2): a cancelled share (the sheet closed) is not "the one you shared last"', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.eval("window.__shareFails = 'abort';");
  u.$('spShare').click(); await u.settle();
  assert.strictEqual(JSON.stringify(u.store()), '{}');
  assert.strictEqual(u.$('spShare').disabled, false);
});

test('review fix (2): a finger on the strip during a dot\'s slide ends it, so the swipe picks (Safari before 26 has no scrollend)', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.document.querySelector('#spDots .sp-dot[data-i="1"]').click();
  u.$('spStrip').dispatchEvent(new u.window.Event('touchstart'));
  u.$('spStrip').scrollLeft = 10; u.$('spStrip').dispatchEvent(new u.window.Event('scroll'));
  assert.strictEqual(u.$('spShare').textContent, 'Share Poster');
});

test('v3.831 review fix: closing and reopening the picker while a share is still up keeps Share off until that share settles', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.eval('var __release; window.__shareHold = new Promise(r => __release = r);');
  u.$('spShare').click(); await u.settle();
  u.$('sharePickerClose').click();
  await u.window.openSharePicker(LIFT); await u.settle();
  assert.strictEqual(u.$('spShare').disabled, true, 'the reopened picker does not turn Share on');
  u.window.eval('sharePickerShare()');
  assert.strictEqual(u.window.eval('window.__shared.length'), 1, 'no second share');
  u.window.eval('__release()'); await u.settle();
  assert.strictEqual(u.$('spShare').disabled, false);
  assert.strictEqual(u.$('spShare').textContent, 'Share Poster');
});

test('v3.831 review fix: closing the finish sheet closes the picker on it', async (assert)=>{
  const u = mount();
  await u.window.openSharePicker(LIFT); await u.settle();
  u.window.eval(`(function(){ const d = document.createElement('div'); d.id = 'finishSheet'; d.className = 'active'; document.body.appendChild(d); })(); ${extractFunction(src, 'closeFinishSheet').replace(/^function closeFinishSheet/, 'window.__closeFinish = function')}`);
  u.window.__closeFinish();
  assert.ok(!u.$('sharePicker').classList.contains('active'));
});

run();
