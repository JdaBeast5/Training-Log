'use strict';
// v3.686 (UX-52): every tab's header as Today's. Off Today the three header
// buttons were 2.0's glass circles (--glass-fill, a --glass-hair ring, 40px)
// and the title Geist 34/750; Today puts the same buttons on the cover as bare
// 44pt icons in the ink and names its day in the display face. Now the header
// matches: bare 44px icons in --text (21px glyphs) on one row, the cog at
// right:-10px; #viewTitle in --font-display, 68% stretch, 800, 44px; the
// eyebrow 14/500 in --text-2. On Today the title stays visually hidden.
//
// Real CSSOM (jsdom's cascade over every <style> block) on the real header
// markup; the real switchView / showView / syncTodayChrome for the titles.
//
// Sabotage: restore background:var(--glass-fill) on .settings-cog and
// criterion 1 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-tab-header.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const BTNS = ['globalSearchBtn', 'coachFab', 'settingsCog'];
const HEADER = '<header><div class="eyebrow-row"><span class="eyebrow" id="headerEyebrow">Sam\'s log</span></div><h1 id="viewTitle">Food</h1>'
  + BTNS.map(id => extractElementById(src, id)).join('') + '</header>';

function sheet(bodyClass){
  const { window } = new JSDOM(`<style>${CSS}</style><body class="${bodyClass}">${HEADER}</body>`);
  const rules = [];
  (function walk(list){ for(const r of list){ if(r.selectorText) rules.push(r); else if(r.cssRules) walk(r.cssRules); } })(window.document.styleSheets[0].cssRules);
  return { window, rules, cs: id => window.getComputedStyle(window.document.getElementById(id)) };
}

test('criterion 1: off Today the three buttons are bare: no fill, no border, 44 × 44; no rule that reaches them reads the glass tokens', (assert)=>{
  const { window, rules, cs } = sheet('');
  for(const id of BTNS){
    const s = cs(id);
    assert.ok(['none', 'transparent', 'rgba(0, 0, 0, 0)', ''].includes(s.backgroundColor) && !/glass/.test(s.background), id + ' background: ' + s.background + ' / ' + s.backgroundColor);
    assert.ok(['0', '0px'].includes(s.borderTopWidth) || s.borderTopStyle === 'none' || s.borderStyle === 'none', id + ' border: ' + s.borderTopWidth + ' ' + s.borderTopStyle);
    assert.strictEqual(s.width, '44px', id); assert.strictEqual(s.height, '44px', id);
    assert.strictEqual(s.color, 'var(--text)', id + ': the ink');
    const el = window.document.getElementById(id);
    const glassy = rules.filter(r => { try{ return el.matches(r.selectorText.replace(/::?[a-z-]+(\([^)]*\))?/g, '') || '*'); }catch(e){ return false; } })
      .filter(r => /var\(--glass-(fill|hair)/.test(r.style.cssText));
    assert.deepStrictEqual(glassy.map(r => r.selectorText), [], id + ': no glass');
  }
  for(const sel of ['.header-search svg', '.settings-cog svg', '.coach-fab-icon']){
    const r = rules.filter(x => x.selectorText === sel && x.style.getPropertyValue('width'));
    assert.strictEqual(r[r.length - 1].style.getPropertyValue('width'), '21px', sel + ': the cover\'s glyph size');
  }
  const pos = id => ({right: parseFloat(cs(id).right), top: cs(id).top});
  // v3.888 (UXR-6) re-pin: Search, then Coach, then Settings, as on Today's cover (search 78, coach 34).
  assert.deepStrictEqual([pos('settingsCog'), pos('globalSearchBtn'), pos('coachFab')], [{right: -10, top: '-2px'}, {right: 78, top: '-2px'}, {right: 34, top: '-2px'}], 'one row, 44px apart, the cog at right:-10px');
  assert.strictEqual(cs('settingsCog').getPropertyValue('box-shadow') || 'none', 'none');
  const active = rules.find(r => r.selectorText === '.settings-cog:active');
  assert.strictEqual(active.style.getPropertyValue('transform'), 'rotate(35deg)', 'the cog still turns when pressed');
  assert.strictEqual(active.style.getPropertyValue('box-shadow'), '', 'with no shadow');
  assert.strictEqual(rules.find(r => r.selectorText === '.eyebrow-row').style.getPropertyValue('padding-right'), '126px', 'the eyebrow clears the row (78 + 44 + 4)');
});

test('criterion 2: off Today #viewTitle is the display face at 44px; on Today rule 927 still clips it to 1px', (assert)=>{
  const off = sheet('').cs('viewTitle');
  assert.strictEqual(off.fontFamily, 'var(--font-display)');
  assert.ok(parseFloat(off.fontSize) >= 40, off.fontSize);
  assert.strictEqual(off.fontWeight, '800');
  assert.strictEqual(off.getPropertyValue('font-stretch'), '68%');
  const on = sheet('today-cover').cs('viewTitle');
  assert.strictEqual(on.position, 'absolute'); assert.strictEqual(on.width, '1px'); assert.strictEqual(on.height, '1px');
  assert.strictEqual(on.overflow, 'hidden');
  const clipRule = sheet('').rules.find(r => r.selectorText === 'body.today-cover #viewTitle');
  assert.match(clipRule.style.getPropertyValue('clip'), /^rect\(0/, 'the rule keeps its clip (jsdom normalises rect(0 0 0 0))');
});

test('criterion 3: the real showView still names the tab (Food, History, Progress); the buttons keep their names', (assert)=>{
  const keys = ['today', 'log', 'analysis', 'history', 'care', 'coach', 'learn'];
  const { window } = runJsdom(HEADER + '<button id="navMore"></button><div id="stickyDayHeader"></div><div id="logDateBar"></div>'
    + keys.map(k => `<div id="${k}View"><div class="card"></div></div><button id="nav${k[0].toUpperCase() + k.slice(1)}"></button>`).join(''), `
    window.storage = { set(){}, get: async ()=>{ throw new Error('nf'); } };
    window.matchMedia = ()=>({ matches:true }); window.scrollTo = ()=>{};
    var STAGGER_MAX_STEPS = 6, STAGGER_STEP_MS = 40, VIEW_RENDERERS = {};
    function closeNavMoreOverlay(){} function hideGymOffer(){} function renderLogDateBar(){}
    Element.prototype.scrollIntoView = function(){};`,
    [extractConst(src, 'MOVED_TO_MORE'), extractFunction(src, 'clearViewEnter'), extractFunction(src, 'scrollAppToTop'), extractFunction(src, 'switchView'),
     extractConst(src, 'TODAY_CHROME_MOVES'), extractFunction(src, 'syncTodayChrome') + '\n' + extractFunction(src, 'syncAppFooter') /* 2026-12-06 (v3.728, UX-84) */, extractFunction(src, 'showView'),
     'window.__seen = [];' + ['log', 'history', 'analysis'].map(k => `try{ showView('${k}'); }catch(e){ window.__err = e.message; } window.__seen.push(document.getElementById('viewTitle').textContent);`).join('\n')]);
  assert.ok(!window.__err, window.__err);
  assert.deepStrictEqual(Array.from(window.__seen), ['Food', 'History', 'Progress']);
  assert.deepStrictEqual(BTNS.map(id => window.document.getElementById(id).getAttribute('aria-label')), ['Search the app', 'Ask your coach', 'Settings']);
});

test('criterion 4: the eyebrow (--text-2) is at least 4.5:1 and the icons (--text) at least 3:1 on --ground, in both themes', (assert)=>{
  const { rules } = sheet('');
  assert.strictEqual(rules.find(r => r.selectorText === '.eyebrow').style.getPropertyValue('color'), 'var(--text-2)');
  assert.strictEqual(rules.find(r => r.selectorText === '.eyebrow').style.getPropertyValue('font-size'), '14px');
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const themes = rules.filter(r => r.style.getPropertyValue('--ground') && r.style.getPropertyValue('--text-2') && r.style.getPropertyValue('--text'));
  assert.ok(themes.length >= 2, 'anchor: dark and light');
  for(const r of themes){
    const g = r.style.getPropertyValue('--ground').trim();
    assert.ok(ratio(r.style.getPropertyValue('--text-2').trim(), g) >= 4.5, r.selectorText + ' eyebrow');
    assert.ok(ratio(r.style.getPropertyValue('--text').trim(), g) >= 3, r.selectorText + ' icons');
  }
});

run();
