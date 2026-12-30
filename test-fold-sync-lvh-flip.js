'use strict';
// UX-148 (2026-12-30), built as a test pin: the foldable session's design check found no
// app change needed. When lvhTrusted() flips body.lvh-untrusted after a fold pass has
// already measured (UX-145), the cover's --fold-push must not keep the bad fold. It
// doesn't, because watchFoldAcross observes body's class and re-runs syncFoldAcross in the
// next frame. This pins that.
//
// Real: lvhOrientation, lvhTrusted, foldY, syncFoldAcross and the watchFoldAcross block
// from index.html, in jsdom (pretendToBeVisual, for requestAnimationFrame), with the
// probes' heights, the card's top and the Log band's foot stubbed (the band moves down
// with --fold-push, as it does on the page).
// Sabotage: without the body class observer, the flip leaves the bad fold's push.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-fold-sync-lvh-flip.js');
const WATCH = (()=>{
  const a = SRC.indexOf('(function watchFoldAcross(){');
  const b = SRC.indexOf('\n})();', a);
  if(a < 0 || b < 0 || SRC.indexOf('(function watchFoldAcross(){', a + 1) !== -1) throw new Error('anchor: watchFoldAcross, once');
  return SRC.slice(a, b + 6);
})();
const BODY_OBSERVER = "  new MutationObserver(later).observe(document.body, {attributes: true, attributeFilter: ['class']});\n";

function env(watch = WATCH){
  const dom = new JSDOM(`<!DOCTYPE html><body class="today-cover"><div id="upNext" class="cover"><div class="cover-head">Bench Press</div><div class="cover-log">Log</div></div></body>`,
    {runScripts: 'outside-only', pretendToBeVisual: true});
  const w = dom.window, doc = w.document;
  const probes = {lvh: 951, fold: 475.5};
  Object.defineProperty(w, 'innerHeight', {get: () => 869, configurable: true});
  Object.defineProperty(w, 'innerWidth', {get: () => 669, configurable: true});
  Object.defineProperty(w.navigator, 'standalone', {value: true, configurable: true});
  w.matchMedia = () => ({matches: true, addEventListener(){}, removeEventListener(){}}); // standalone, folded across
  doc.body.style.setProperty('--fold-y', '475.5px');
  const real = w.HTMLElement.prototype.getBoundingClientRect;
  w.HTMLElement.prototype.getBoundingClientRect = function(){
    if(/100lvh/.test(this.style.cssText)) return {height: probes.lvh, top: 0, bottom: probes.lvh};
    if(this.id === 'foldProbe') return {height: probes.fold, top: 0, bottom: probes.fold};
    if(this.id === 'upNext') return {top: 100, bottom: 400, height: 300};
    if(this.classList.contains('cover-log')){
      const card = doc.getElementById('upNext');
      const push = card.classList.contains('fold-fits') ? (parseFloat(card.style.getPropertyValue('--fold-push')) || 0) : 0;
      return {top: 250 + push, bottom: 300 + push, height: 50};
    }
    return real.call(this);
  };
  w.HTMLElement.prototype.getClientRects = function(){ return [{}]; };
  w.eval(['var lvhTrustedFold = {};', extractConst(SRC, 'FOLD_ACROSS_QUERY'),
    ...['lvhOrientation', 'lvhTrusted', 'foldY', 'syncFoldAcross'].map(f => extractFunction(SRC, f)), watch].join('\n'));
  const card = doc.getElementById('upNext');
  return {w, doc, probes, push: () => card.style.getPropertyValue('--fold-push'), untrusted: () => doc.body.classList.contains('lvh-untrusted'),
    frame: () => new Promise(r => w.requestAnimationFrame(() => setTimeout(r, 0)))};
}

async function flip(e){
  await e.frame();
  e.w.lvhTrusted(); // the first check: 951 over 869 is trusted, and the fold 475.5 is kept
  e.w.syncFoldAcross();
  await e.frame(); await e.frame(); // let the card's own observer settle (fold-fits was just set)
  const trusted = e.push();
  // A bad reading: 100lvh at 700, so 50lvh resolves to 350. The fold pass for this event
  // runs first (the class isn't set yet), then the check flips the class.
  e.probes.lvh = 700; e.probes.fold = 350;
  e.w.syncFoldAcross();
  const bad = e.push();
  e.w.lvhTrusted();
  const flipped = e.untrusted();
  await e.frame(); await e.frame();
  const afterFlip = e.push();
  // Back in range: the class goes, and the fold is measured again.
  e.probes.lvh = 951; e.probes.fold = 475.5;
  e.w.lvhTrusted();
  const cleared = !e.untrusted();
  await e.frame(); await e.frame();
  return {trusted, bad, flipped, afterFlip, cleared, back: e.push()};
}

test('a flip of body.lvh-untrusted after a fold pass re-syncs by the next frame: --fold-push matches the remembered trusted fold; flipped back, it re-measures', async assert => {
  const r = await flip(env());
  assert.strictEqual(r.trusted, '146px', 'anchor: the trusted fold 475.5 gives a push of 146 (room 164 less 18)');
  assert.strictEqual(r.bad, '20px', 'anchor: the bad fold 350 gives 20 before the flip');
  assert.strictEqual(r.flipped, true, 'anchor: the check flips the class');
  assert.strictEqual(r.afterFlip, r.trusted, 'by the next frame, the push is the trusted fold\'s again');
  assert.strictEqual(r.cleared, true);
  assert.strictEqual(r.back, r.trusted, 'flipped back, it re-measures the same fold');
});

test('sabotage: without the body class observer, the flip leaves the bad fold\'s push', async assert => {
  assert.strictEqual(WATCH.split(BODY_OBSERVER).length, 2, 'anchor: the body observer, once');
  const r = await flip(env(WATCH.replace(BODY_OBSERVER, '')));
  assert.strictEqual(r.bad, '20px', 'anchor');
  assert.strictEqual(r.afterFlip, '20px', 'stuck on the bad fold');
});

run();
