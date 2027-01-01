'use strict';
// v3.973 (UX-145, corrected spec of 2026-12-29): if 100lvh can't be trusted, fall back
// safely. lvhTrusted() measures a hidden fixed 100lvh probe against innerHeight: trusted
// when −1 ≤ gap ≤ 100. Outside: body.lvh-untrusted, the standalone lvh rules (UX-130,
// UX-136) stop applying, and foldY() returns the last trusted fold in this orientation,
// else innerHeight / 2. Never reads window.screen; skipped under body.scroll-locked; Home
// Screen app only.
// Real: lvhTrusted, lvhOrientation, foldY, the CSS in index.html (CSSOM), recordViewportSeen
// and describeViewportSeen; jsdom with the probe's height stubbed.
// Sabotage: dropping the upper bound fails the 1200 case; reading screen fails 461×678.
// Review fixes: no check while a text field has focus or innerHeight is stuck short
// (viewportShort); the fold is kept and used only while folded across; the check runs
// again when a sheet frees the page and after the viewport heal.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-lvh-trust.js');
const FNS = src => ['lvhOrientation', 'lvhTrusted', 'foldY'].map(f => extractFunction(src, f)).join('\n');

function env({inner = 869, width = 560, standalone = true, src = SRC, screen = null, fold = true} = {}){
  const dom = new JSDOM(`<!DOCTYPE html><body${fold ? ' class="fold-across"' : ''}><input id="field" type="text"></body>`, {runScripts: 'outside-only'});
  const w = dom.window;
  let ih = inner, probeH = 0;
  Object.defineProperty(w, 'innerHeight', {get: () => ih, configurable: true});
  Object.defineProperty(w, 'innerWidth', {get: () => width, configurable: true});
  w.matchMedia = q => ({matches: standalone && /standalone/.test(q)});
  if(screen) Object.defineProperty(w, 'screen', {value: screen, configurable: true});
  const real = w.HTMLElement.prototype.getBoundingClientRect;
  w.HTMLElement.prototype.getBoundingClientRect = function(){ return /100lvh/.test(this.style.cssText) ? {height: probeH} : real.call(this); };
  w.eval('var lvhTrustedFold = {}; var viewportTallest = {};\n' + extractFunction(SRC, 'isTextEntry') + '\n' + extractFunction(SRC, 'viewportShort') + '\n' + FNS(src));
  return {w, body: w.document.body, setProbe: h => { probeH = h; }, setInner: h => { ih = h; },
    check: () => w.lvhTrusted(), tallest: (wd, h) => w.eval(`viewportTallest[${wd}] = ${h}`), focus: () => w.document.getElementById('field').focus(), untrusted: () => w.document.body.classList.contains('lvh-untrusted'), fold: () => w.foldY()};
}

test('innerHeight 869: 951 trusted; 700 untrusted with the last trusted fold 475.5, or 434.5 when none; 1200 untrusted', assert => {
  const e = env();
  e.setProbe(951); assert.strictEqual(e.check(), true); assert.strictEqual(e.untrusted(), false);
  e.setProbe(700); assert.strictEqual(e.check(), false); assert.strictEqual(e.untrusted(), true);
  assert.strictEqual(e.fold(), 475.5, 'the last trusted fold, same orientation');
  const fresh = env(); fresh.setProbe(700); fresh.check();
  assert.strictEqual(fresh.fold(), 434.5, 'none seen: innerHeight / 2');
  const big = env(); big.setProbe(1200); assert.strictEqual(big.check(), false); assert.strictEqual(big.untrusted(), true);
  e.setProbe(951); e.check(); assert.strictEqual(e.untrusted(), false, 'back in range: the class goes');
});

test('sideways, innerHeight 587 with the probe at 669 (the locked readings): trusted', assert => {
  const e = env({inner: 587, width: 951}); e.setProbe(669);
  assert.strictEqual(e.check(), true);
});

test('window.screen stubbed at 461×678 changes nothing: 951 over 869 is trusted', assert => {
  const e = env({screen: {width: 461, height: 678, orientation: {type: 'landscape-secondary'}}}); e.setProbe(951);
  assert.strictEqual(e.check(), true);
  assert.strictEqual(e.untrusted(), false);
});

test('under scroll-locked, a probe at 700 changes nothing; in a browser tab the check never sets the class', assert => {
  const e = env(); e.setProbe(951); e.check();
  e.body.classList.add('scroll-locked'); e.setProbe(700);
  e.check(); assert.strictEqual(e.untrusted(), false);
  const tab = env({standalone: false}); tab.setProbe(1200); tab.check();
  assert.strictEqual(tab.untrusted(), false);
});

test('a probe that can\'t be measured (0) leaves the state as it was', assert => {
  const e = env(); e.setProbe(0); assert.strictEqual(e.check(), true); assert.strictEqual(e.untrusted(), false);
});

test('sabotage: without the upper bound 1200 passes; reading screen fails 461×678', assert => {
  const noUpper = SRC.replace('const ok = gap >= -1 && gap <= 100;', 'const ok = gap >= -1;');
  assert.notStrictEqual(noUpper, SRC, 'anchor');
  const a = env({src: noUpper}); a.setProbe(1200); assert.strictEqual(a.check(), true, 'the 1200 case is lost');
  const readsScreen = SRC.replace('const gap = lvh - window.innerHeight;', 'const gap = lvh - (window.screen && window.screen.height ? window.screen.height : window.innerHeight);');
  assert.notStrictEqual(readsScreen, SRC, 'anchor');
  const b = env({src: readsScreen, screen: {width: 461, height: 678}}); b.setProbe(951); assert.strictEqual(b.check(), false, 'the 461×678 case is lost');
});

test('CSSOM: every standalone 100lvh rule (and the 50lvh/50vh fold) is under :not(.lvh-untrusted)', assert => {
  const css = [...SRC.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const dom = new JSDOM(`<style>${css}</style>`);
  const rules = [];
  const walk = (list, standalone) => { for(const r of list){ if(r.media) walk(r.cssRules, standalone || /standalone/.test(r.media.mediaText)); else if(r.cssRules && !r.selectorText) walk(r.cssRules, standalone); else if(r.selectorText && standalone) rules.push(r); } };
  walk(dom.window.document.styleSheets[0].cssRules, false);
  const lvh = rules.filter(r => /lvh/.test(r.style.cssText) && /fold-across|open-posture/.test(r.selectorText));
  assert.ok(lvh.length >= 15, 'anchor: standalone lvh rules: ' + lvh.length);
  const bad = lvh.filter(r => r.selectorText.split(',').some(sel => /fold-across|open-posture/.test(sel) && !/:not\(\.lvh-untrusted\)/.test(sel)));
  assert.deepStrictEqual(bad.map(r => r.selectorText), []);
  const fold = rules.filter(r => /--fold-y/.test(r.style.cssText));
  assert.ok(fold.length >= 1 && fold.every(r => /:not\(\.lvh-untrusted\)/.test(r.selectorText)), fold.map(r => r.selectorText).join(' | '));
});

test('Diagnostics: a viewport-seen entry says "lvh untrusted" when it is set', assert => {
  const dom = new JSDOM('<!DOCTYPE html><body class="lvh-untrusted"></body>', {runScripts: 'outside-only', url: 'https://platestep.test/'});
  const w = dom.window;
  w.eval(`const VIEWPORT_SEEN_KEY = 'diag:viewport-seen', VIEWPORT_SEEN_MAX = 5;
    function readViewportHeights(){ return {inner: 869, lvh: 700, svh: 869}; }
    ${['readViewportSeen', 'recordViewportSeen', 'describeViewportSeen'].map(f => extractFunction(SRC, f)).join('\n')}`);
  const text = w.describeViewportSeen(w.recordViewportSeen('launch'));
  assert.match(text, /869\/700\/869 lvh untrusted after launch/);
});

test('review fixes: no check while the keyboard is up or innerHeight is stuck short; a fold is kept only folded across, and used only there', assert => {
  const k = env(); k.setProbe(951); k.check();
  k.focus(); k.setInner(560); assert.strictEqual(k.check(), true, 'keyboard up: 951 over 560 is not a fault'); assert.strictEqual(k.untrusted(), false);
  const st = env(); st.setProbe(951); st.check(); st.tallest(560, 869); st.setInner(520);
  assert.strictEqual(st.check(), true, 'stuck short (viewportShort): not judged'); assert.strictEqual(st.untrusted(), false);
  const flat = env({fold: false}); flat.setProbe(720); flat.check();
  flat.body.classList.add('fold-across'); flat.setProbe(700); flat.check();
  assert.strictEqual(flat.fold(), 434.5, 'no fold was kept from the unfolded reading: half the window');
  const tall = env(); tall.setProbe(669); tall.setInner(760); tall.check(); assert.strictEqual(tall.untrusted(), true, 'a wrongly tall innerHeight (760 over 669)');
  tall.tallest(560, 760); tall.setInner(669); tall.check();
  assert.strictEqual(tall.untrusted(), false, 'back to 669: cleared, though viewportTallest still says 760 (review)');
  const nf = env(); nf.setProbe(951); nf.check(); nf.setProbe(700); nf.check(); nf.body.classList.remove('fold-across');
  assert.strictEqual(nf.fold(), 434.5, 'untrusted but not folded across: half the window, as before');
});

test('anchor: a sheet freeing the page, the viewport heal and turning folded across run the check again', assert => {
  const code = SRC.replace(/\/\/[^\n]*/g, '');
  const unlock = extractFunction(SRC, 'syncScrollLock');
  assert.match(unlock, /body\.classList\.remove\('scroll-locked'\);[\s\S]*lvhTrusted\(\); requestAnimationFrame\(lvhTrusted\)/);
  assert.match(extractFunction(SRC, 'syncFoldAcross'), /if\(on !== wasOn && typeof lvhTrusted === 'function'\) lvhTrusted\(\);/, 'turning folded across checks again');
  assert.strictEqual(code.split("if(healViewport()){ resyncViewportReaders(); if(typeof lvhTrusted === 'function') lvhTrusted(); }").length - 1, 1);
});

run();
