'use strict';
// v3.762 (UX-87): on the open-posture change, html.posture-snap turns every
// transition off; the next frame flushes style with it on, then takes it off.
// Real: the wirePostureStateKeep IIFE (it adds the class first, before the
// other posture handlers) in jsdom with a stubbed requestAnimationFrame, and
// the real stylesheet through jsdom's CSSOM.
// Sabotage: never remove the class, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, extractIIFE, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-posture-no-motion.js');

test('criterion 1: after the change the class is on; after one frame it is off', (assert)=>{
  const globals = `
    window.__open = false; window.__listeners = [];
    window.matchMedia = () => ({get matches(){ return window.__open; }, addEventListener: (t, fn) => window.__listeners.push(fn)});
    window.__frames = []; window.requestAnimationFrame = cb => { window.__frames.push(cb); return window.__frames.length; };
    window.__flush = () => { const f = window.__frames; window.__frames = []; f.forEach(cb => cb()); };
    window.__flushes = 0; Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {configurable: true, get(){ if(document.documentElement.classList.contains('posture-snap')) window.__flushes++; return 0; }});`;
  const { window, document } = runJsdom('<div id="historyDayCard" hidden></div>', globals, [extractConst(src, 'OPEN_POSTURE_QUERY'),
    ...['isOpenPosture', 'postureFieldState', 'capturePostureState', 'restorePostureState'].map(f => extractFunction(src, f)),
    extractIIFE(src, 'wirePostureStateKeep'), 'wirePostureStateKeep();']);
  const root = document.documentElement;
  assert.strictEqual(root.classList.contains('posture-snap'), false, 'anchor: off before');
  window.__open = true; window.__listeners.forEach(fn => fn({matches: true}));
  assert.strictEqual(root.classList.contains('posture-snap'), true, 'on during the change');
  window.__flush();
  assert.strictEqual(root.classList.contains('posture-snap'), false, 'off after one frame');
  assert.strictEqual(window.__flushes, 1, 'style was flushed with the class on, once');
  window.__open = false; window.__listeners.forEach(fn => fn({matches: false}));
  assert.strictEqual(root.classList.contains('posture-snap'), true, 'and on the fold back');
  window.__flush();
  assert.strictEqual(root.classList.contains('posture-snap'), false);
});

test('criterion 2: the rule sets transition: none on everything, at the top level (not inside a reduced-motion block)', (assert)=>{
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const { window, document } = runJsdom('', '', []);
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  const found = [];
  const walk = (rules, inMedia) => { for(const r of rules){ if(r.cssRules && r.media) walk(r.cssRules, r.media.mediaText); else if(r.selectorText && r.selectorText.includes('posture-snap')) found.push({sel: r.selectorText, t: r.style.getPropertyValue('transition'), pri: r.style.getPropertyPriority('transition'), media: inMedia}); } };
  walk(style.sheet.cssRules, null);
  assert.strictEqual(found.length, 1, JSON.stringify(found));
  const [r] = found;
  assert.ok(/html\.posture-snap \*/.test(r.sel) && /::before/.test(r.sel) && /::after/.test(r.sel), r.sel);
  assert.deepStrictEqual([r.t, r.pri, r.media], ['none', 'important', null]);
});

run();
