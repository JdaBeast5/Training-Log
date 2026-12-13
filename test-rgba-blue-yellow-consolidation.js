'use strict';
// Behavioral coverage for H2.3, the direct follow-up to H2.2 ("Extend
// --plate-*-rgb rgba() token consolidation to background/border/gradient
// literals", v3.171). H2.2 converted a bounded 38-site batch across five
// colors (red/green/orange/teal/purple) and explicitly left --plate-blue (37
// sites) and --plate-yellow (20 sites) for a dedicated follow-up pass, since
// together they were the two largest remaining categories and converting all
// 57 sites at once would have blown past H2.2's own 20-40-site reviewable
// bound. This is that follow-up: both colors, same mechanism, no new
// companions needed — --plate-blue-rgb (91,124,255) and --plate-yellow-rgb
// (245,197,24) were both already defined back in H2.1 (v3.92), so this pass
// only swaps call sites, it adds nothing to :root.
//
// Same jsdom limitation H2.2 documented still applies: jsdom's CSSOM
// (cssstyle) does not resolve custom properties in getComputedStyle at all,
// so a getComputedStyle before/after comparison on a var()-based rgba() would
// prove nothing (verified directly by H2.2, not re-verified here since
// nothing about that limitation has changed). This file follows the same
// real-cascade substitution proof: manually substitute each rule's
// var(--plate-X-rgb) with the SAME companion value pulled from the real
// extracted :root block, and assert the resolved string is byte-identical to
// the literal rgba(...) that call site held before this pass (independently
// verified against the diff, not re-derived from it).
const { readIndexSource, extractElementById, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-rgba-blue-yellow-consolidation.js');

// Non-greedy match to the next top-level '}' — safe here because none of the
// selectors below are @media-wrapped and CSS declaration values in this file
// never themselves contain a literal '}'.
function extractRuleBlock(source, selector){
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped + '\\{[^}]*\\}');
  const m = re.exec(source);
  if(!m) throw new Error(`extractRuleBlock: no rule found for ${selector}`);
  return m[0];
}

function countRuleOpenings(source, selector){
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped + '\\{', 'g');
  return (source.match(re) || []).length;
}

function hexToRgb(hex){
  const m = /^#([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})$/.exec(hex);
  if(!m) throw new Error(`hexToRgb: not a 6-digit hex color: ${hex}`);
  return [parseInt(m[1],16), parseInt(m[2],16), parseInt(m[3],16)];
}

// Extracts the :root{...} block up to its real matching close (brace-depth
// aware — :root has no nested braces today, but this is robust either way).
function extractRoot(source){
  const start = source.indexOf(':root{');
  if(start === -1) throw new Error('extractRoot: :root{ not found');
  let depth = 0, i = start;
  for(; i < source.length; i++){
    if(source[i] === '{') depth++;
    else if(source[i] === '}'){ depth--; if(depth === 0){ i++; break; } }
  }
  return source.slice(start, i);
}

// Pulls `--name:VALUE;` out of a CSS text block, trimmed.
function extractCustomProp(cssText, name){
  const re = new RegExp(`--${name}:([^;]+);`);
  const m = re.exec(cssText);
  if(!m) throw new Error(`extractCustomProp: --${name} not found`);
  return m[1].trim();
}

// The Gym Mode CSS block boundary, by the same text markers H2.1/H2.2 used
// (the "── GYM MODE" header through the "[PRINT REPORT]" section after it) —
// a name-based lookup, not a hardcoded line range, so it survives drift.
// 2026-11-24 (v3.654, UX-17c): the Gym Mode block is gone, so there is no exception left.

const rootBlock = extractRoot(src);

// ── Both companions already existed before this pass (H2.1) ────────────────
test('sabotage-relevant: --plate-blue-rgb and --plate-yellow-rgb are each declared exactly once in :root (this pass adds no new companions)', (assert)=>{
  const blueCount = (rootBlock.match(/--plate-blue-rgb:/g) || []).length;
  const yellowCount = (rootBlock.match(/--plate-yellow-rgb:/g) || []).length;
  assert.strictEqual(blueCount, 1, `expected exactly one --plate-blue-rgb declaration, found ${blueCount}`);
  assert.strictEqual(yellowCount, 1, `expected exactly one --plate-yellow-rgb declaration, found ${yellowCount}`);
});

test('--plate-blue-rgb is the real R,G,B decode of the real --plate-blue hex, not a guessed/typo\'d triple', (assert)=>{
  const hex = extractCustomProp(rootBlock, 'plate-blue');
  const [r,g,b] = hexToRgb(hex);
  const rgbProp = extractCustomProp(rootBlock, 'plate-blue-rgb');
  assert.strictEqual(rgbProp, `${r},${g},${b}`, `--plate-blue-rgb must equal the hex-decoded ${hex}`);
  assert.strictEqual(rgbProp, '91,124,255', 'sanity: matches the known #5B7CFF decode');
});

test('--plate-yellow-rgb is the real R,G,B decode of the real --plate-yellow hex, not a guessed/typo\'d triple', (assert)=>{
  const hex = extractCustomProp(rootBlock, 'plate-yellow');
  const [r,g,b] = hexToRgb(hex);
  const rgbProp = extractCustomProp(rootBlock, 'plate-yellow-rgb');
  assert.strictEqual(rgbProp, `${r},${g},${b}`, `--plate-yellow-rgb must equal the hex-decoded ${hex}`);
  assert.strictEqual(rgbProp, '245,197,24', 'sanity: matches the known #F5C518 decode');
});

// ── Real-cascade resolution helper ──────────────────────────────────────
// Builds a map of every --plate-*-rgb companion straight from the real
// :root block (not hardcoded), then, for a given rule block, substitutes
// each rgba(var(--plate-X-rgb),ALPHA) with rgba(R,G,B,ALPHA) exactly as a
// browser's cascade would — proving the token really does resolve to the
// pre-conversion literal, not just that the var() text is present.
function companionMap(){
  const map = {};
  const re = /--plate-(\w+)-rgb:([\d,]+);/g;
  let m;
  while((m = re.exec(rootBlock))) map[m[1]] = m[2];
  return map;
}
const companions = companionMap();

function resolveVars(ruleText){
  return ruleText.replace(/var\(--plate-(\w+)-rgb\)/g, (whole, name) => {
    if(!companions[name]) throw new Error(`resolveVars: no companion found for --plate-${name}-rgb`);
    return companions[name];
  });
}

// ── Representative sample across both converted colors and every
//    declaration TYPE this pass touched (plain background, border/
//    border-color, single- and multi-stop gradients, a multi-declaration
//    composite background, and the plain ::selection pseudo-element) ──────

test('REAL CASCADE: ::selection and ::-moz-selection (blue) resolve to the exact pre-conversion literal', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '::selection'), 1, '::selection must be declared exactly once');
  assert.strictEqual(countRuleOpenings(src, '::-moz-selection'), 1, '::-moz-selection must be declared exactly once');
  const selBlock = extractRuleBlock(src, '::selection');
  const mozBlock = extractRuleBlock(src, '::-moz-selection');
  assert.doesNotMatch(selBlock + mozBlock, /rgba\(91,\s*124,\s*255,/, 'the literal blue rgba() must be gone from both rules');
  assert.match(resolveVars(selBlock), /background:rgba\(91,124,255,0\.32\);/, 'resolved ::selection background must byte-match the original literal');
  assert.match(resolveVars(mozBlock), /background:rgba\(91,124,255,0\.32\);/, 'resolved ::-moz-selection background must byte-match the original literal');
});

// v3.286 (Glass & glow, owner-chosen): the body's two faint washes were
// replaced by --aura, painted on a fixed body::before layer (iOS ignores
// background-attachment:fixed). The token rule this test exists for still
// holds: every aura stop goes through a plate token, never a literal.
test('REAL CASCADE: the background light (--aura, on body::before) is built from plate tokens, not literals', (assert)=>{
  const body = extractRuleBlock(src, '\n  body'); // the page rule (the flat-ground token block is :root body)
  assert.doesNotMatch(body, /rgba\(91,\s*124,\s*255,|rgba\(245,\s*197,\s*24,/, 'no literal blue/yellow in body{}');
  assert.match(body, /background:var\(--bg\);/);
  // 2026-11-16 (v3.580, UX-03, flat ground): the aura is retired: --aura is none
  // in both themes, so there are no stops, literal or tokened.
  // 2026-11-30 (v3.702, UX-15): --aura (none since UX-03, read by nothing) is retired (test-dead-css-sweep.js).
  assert.strictEqual([...src.matchAll(/--aura:([^;]*);/g)].length, 0, 'no --aura declaration left');
  assert.doesNotMatch(src, /var\(--aura\)/);
});

test('REAL CASCADE: .streak-badge background+border (yellow) resolve to the yellow token (flat since v3.278)', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.streak-badge'), 1, '.streak-badge must be declared exactly once');
  const block = extractRuleBlock(src, '.streak-badge');
  assert.doesNotMatch(block, /rgba\(245,\s*197,\s*24,\s*0\.14|rgba\(245,\s*197,\s*24,\s*0\.05|rgba\(245,\s*197,\s*24,\s*0\.32/, 'the literal yellow rgba() background/border must be gone');
  const resolved = resolveVars(block);
  // v3.278 (tasteskill rollout): the badge's gradient became a flat tint at
  // its own midpoint (0.14 -> 0.05 averages to ~0.10), still via the token.
  assert.match(resolved, /background:rgba\(245,197,24,0\.10\);/, 'resolved flat tint must be the yellow token at 0.10');
  assert.match(resolved, /border:1px solid rgba\(245,197,24,0\.32\);/, 'resolved border must byte-match the original literal border');
});

test('REAL CASCADE: .day-insight background+border (blue) resolve to the exact pre-conversion literals', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.day-insight'), 1, '.day-insight must be declared exactly once');
  const block = extractRuleBlock(src, '.day-insight');
  assert.doesNotMatch(block, /rgba\(91,\s*124,\s*255,/, 'the literal blue rgba() must be gone');
  const resolved = resolveVars(block);
  assert.match(resolved, /background:rgba\(91,124,255,0\.08\);/, 'resolved background must byte-match the original literal');
  assert.match(resolved, /border:1px solid rgba\(91,124,255,0\.28\);/, 'resolved border must byte-match the original literal');
});

// v3.304 (owner: "clean up the yellow tags, find a better way to show it's a
// superset"): the pair lost its yellow tint and edge — a neutral rail links the
// two exercises and a small label names the pairing. This test used to pin the
// yellow tint's resolved literal; it now pins that the tint is gone.
test('REMOVED (v3.304): .exercise-block.superset-pair carries no yellow tint or edge — was: REAL CASCADE: .exercise-block.superset-pair (yellow) resolves to the exact pre-conversion literal — a superset pair is now ONE physical block (its rows woven together, see renderWorkout) rather than two blocks joined by a connector strip, so this is one rule instead of two, and the connector\'s own former background is gone along with the connector element itself (the pair\'s replacement, .superset-banner, is a plain label with no fill of its own)', (assert)=>{
  const pairBlock = extractRuleBlock(src, '.exercise-block.superset-pair');
  // 2026-11-24 (v3.654, UX-17c): 2 -> 1, the Gym Mode override went with Gym mode's CSS.
  assert.strictEqual(countRuleOpenings(src, '.exercise-block.superset-pair'), 1, '.superset-pair is declared once, the base rule');
  assert.doesNotMatch(pairBlock, /plate-yellow|background|border-left/, 'no yellow, no tint, no coloured edge');
});

// Re-pinned v3.682 (UX-42): .sub-option.selected is the ink now (UX-10's selected chip), with no blue at all.
test('REAL CASCADE: .sub-option.selected is declared once and carries no blue (UX-42)', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.sub-option.selected'), 1, '.sub-option.selected must be declared exactly once');
  const block = extractRuleBlock(src, '.sub-option.selected');
  assert.doesNotMatch(block, /rgba\(91,\s*124,\s*255,|plate-blue/, 'no blue');
  assert.match(block, /background:var\(--text\);/);
});

test('REAL CASCADE: .calendar-cell.today gradient+border (blue) resolve to the exact pre-conversion literals', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.calendar-cell.today'), 1, '.calendar-cell.today must be declared exactly once');
  const block = extractRuleBlock(src, '.calendar-cell.today');
  const resolved = resolveVars(block);
  assert.match(resolved, /background:linear-gradient\(160deg, rgba\(91,124,255,0\.16\), rgba\(91,124,255,0\.05\)\);/, 'resolved gradient must byte-match the original literal gradient');
  assert.match(resolved, /border:1px solid rgba\(91,124,255,0\.4\);/, 'resolved border must byte-match the original literal border');
});

// Re-pinned v3.683 (UX-43): state notes are flat: --surface-2, a 4px left bar in the state ink, text in --text, no glow.
test('.log-date-bar.backdating is flat with the --warning bar; its label stays yellow (UX-43)', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.log-date-bar.backdating'), 1);
  const b = extractRuleBlock(src, '.log-date-bar.backdating');
  assert.match(b, /border-left:4px solid var\(--warning\);/);
  assert.doesNotMatch(b, /plate-yellow-rgb|gradient/);
});

// Re-pinned v3.683 (UX-43): state notes are flat: --surface-2, a 4px left bar in the state ink, text in --text, no glow.
test('.care-banner-caution is a flat note with the --warning bar (UX-43)', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.care-banner-caution'), 1);
  const b = extractRuleBlock(src, '.care-banner-caution');
  assert.match(b, /border-left:4px solid var\(--warning\);/);
  assert.doesNotMatch(b, /rgba\(/);
});

test('REAL CASCADE: .program-limits background+border (yellow, declared on separate lines) resolve to the exact pre-conversion literals', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.program-limits'), 1, '.program-limits must be declared exactly once');
  const block = extractRuleBlock(src, '.program-limits');
  const resolved = resolveVars(block);
  assert.match(resolved, /background:rgba\(245,197,24,0\.1\);/, 'resolved background must byte-match the original literal');
  assert.match(resolved, /border:1px solid rgba\(245,197,24,0\.38\);/, 'resolved border must byte-match the original literal');
});

test('REAL CASCADE: .rt-adjust and .rt-adjust:active (blue) resolve to the exact pre-conversion literals', (assert)=>{
  // 2026-11-30 (v3.701, UX-61): the rest pill restyles its own .rt-adjust (':root body .rest-timer .rt-adjust{', earlier in the file),
  // so the base rules are anchored on their own line (two spaces, then the selector), as test-visual-polish-audit-fixes.js does.
  assert.strictEqual(countRuleOpenings(src, '\n  .rt-adjust'), 1, '.rt-adjust base rule must be declared exactly once (this count is brace-exact, so it does not also match .rt-adjust:active)');
  assert.strictEqual(countRuleOpenings(src, '\n  .rt-adjust:active'), 1, '.rt-adjust:active must be declared exactly once');
  const baseBlock = extractRuleBlock(src, '\n  .rt-adjust');
  const activeBlock = extractRuleBlock(src, '\n  .rt-adjust:active');
  const resolvedBase = resolveVars(baseBlock);
  const resolvedActive = resolveVars(activeBlock);
  assert.match(resolvedBase, /background:rgba\(91,124,255,0\.1\); border:1px solid rgba\(91,124,255,0\.3\);/, 'resolved base background+border must byte-match the original literals');
  assert.match(resolvedActive, /background:rgba\(91,124,255,0\.2\);/, 'resolved :active background must byte-match the original literal');
});

// 2026-12-13 (v3.800, UX-113): the owned-plate chip takes UX-42's ink selection; no blue left to resolve.
test('UX-113: .equip-plate.on is declared once and carries the ink, no blue', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.equip-plate.on'), 1, '.equip-plate.on must be declared exactly once');
  const block = extractRuleBlock(src, '.equip-plate.on');
  assert.match(block, /background:var\(--text\); border-color:var\(--text\); color:var\(--surface-1\);/);
  assert.doesNotMatch(block, /plate-blue/);
});

// 2026-11-23 (v3.644, UX-37): the info banner went flat, so its blue tint rule is gone (test-app-banners.js).
test('UX-37: .app-banner-info has no rule of its own any more (no blue tint); the base flat banner styles it', (assert)=>{
  assert.strictEqual(countRuleOpenings(src, '.app-banner-info'), 0);
  assert.match(src, /class="app-banner app-banner-info"/, 'anchor: the markup still names it');
});

// 2026-11-24 (v3.654, UX-17c): retired with Gym mode's CSS. The Gym Mode block is gone.

// 2026-11-24 (v3.654, UX-17c): the whole stylesheet now (the Gym Mode exception went with it).
test('sabotage-relevant: zero literal rgba(R,G,B,...) DECLARATIONS remain anywhere in the stylesheet for blue and yellow', (assert)=>{
  const styleStart = src.indexOf('<style>');
  const styleEnd = src.indexOf('</style>');
  let before = src.slice(styleStart, styleEnd); // the whole stylesheet
  // The [STABILIZATION PHASE E] comment near the top of <style> quotes the
  // blue triplet in prose as a worked example ("e.g. every rgba(91,124,255,X)
  // is --plate-blue at some opacity...") — it is documentation, not a
  // declaration, and this pass deliberately left it exactly as-is (same
  // "don't touch explanatory comments" discipline H2.2 used for its own
  // prose). Assert it's still there verbatim, THEN strip that one known
  // sentence before counting, so this assertion targets real CSS
  // declarations only and can't quietly pass by ignoring more than intended.
  const commentNeedle = 'e.g. every rgba(91,124,255,X) is --plate-blue';
  assert.ok(before.includes(commentNeedle), 'sanity: the known explanatory comment must still be present verbatim (proves this assertion is deliberately excluding ONE known sentence, not silently no-oping)');
  before = before.replace(commentNeedle, '');
  const targets = { blue: [91,124,255], yellow: [245,197,24] };
  for(const [name, [r,g,b]] of Object.entries(targets)){
    const re = new RegExp(`rgba\\(\\s*${r}\\s*,\\s*${g}\\s*,\\s*${b}\\s*,`, 'g');
    const remaining = (before.match(re) || []).length;
    assert.strictEqual(remaining, 0, `expected zero remaining literal ${name} rgba() outside Gym Mode, found ${remaining}`);
  }
});

// v3.773 (UX-106): Food and Care lose their last blue. CSSOM (jsdom parses the
// real <style>): no rule whose selector reaches Food's or Care's views sets a
// blue colour, background, border, outline, shadow, fill or stroke:
// --plate-blue, --plate-blue-rgb, or a literal with hue 190-250. The real
// markup of #logView and #careView, plus the rows Food builds at run time
// (a food result with more than one portion), is what the selectors are
// matched against. Rules shared with the other tabs are listed (SHARED) and
// left for their own pass; the day's own "blue plate" ink (--spot-blue,
// --deep-blue) is allowed. Sabotage: restore .sleep-avg's --plate-blue, and
// it fails.
test('UX-106: no Food- or Care-scoped rule sets a blue (CSSOM over the real views)', (assert)=>{
  const { JSDOM } = require('jsdom');
  const css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
  const body = extractElementById(src, 'logView') + extractElementById(src, 'careView');
  const dom = new JSDOM(`<!doctype html><html><head><style>${css}</style></head><body>${body}</body></html>`);
  const doc = dom.window.document;
  doc.getElementById('logView').insertAdjacentHTML('beforeend', '<div class="food-result-row multiplied"><span class="frr-total">560 cal</span></div>');
  const views = ['logView', 'careView'].map(id => doc.getElementById(id));
  const hue = hex => { const n = hex.length === 4 ? hex.slice(1).split('').map(c => parseInt(c + c, 16)) : [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const [r, g, b] = n.map(x => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if(d < 0.08) return null;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const rgbHue = (r, g, b) => hue('#' + [r, g, b].map(x => Number(x).toString(16).padStart(2, '0')).join(''));
  const isBlue = v => /var\(--plate-blue(-rgb)?\)/.test(v)
    || (v.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []).some(h => { const x = hue(h); return x != null && x >= 190 && x <= 250; })
    || (v.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/g) || []).some(c => { const [r, g, b] = c.match(/\d+/g); const x = rgbHue(r, g, b); return x != null && x >= 190 && x <= 250; });
  const SHARED = ['input[type=checkbox], input[type=radio], input[type=range], progress', '.ex-details summary', '.ex-icon'];
  const hits = [], shared = [];
  let scanned = 0;
  const walk = list => { for(const ru of list){
    if(ru.cssRules && !ru.style){ walk(ru.cssRules); continue; }
    if(!ru.style || !ru.selectorText) continue;
    scanned++;
    const props = [];
    for(let i = 0; i < ru.style.length; i++){ const p = ru.style[i]; if(!p.startsWith('--') && /color|background|border|outline|shadow|fill|stroke/.test(p) && isBlue(ru.style.getPropertyValue(p))) props.push(p); }
    if(!props.length) continue;
    let reaches = false;
    for(const sel of ru.selectorText.split(',')){ try{ if(views.some(v => v.matches(sel) || v.querySelector(sel))) reaches = true; }catch(e){ /* a selector jsdom can't match */ } }
    if(!reaches) continue;
    (SHARED.includes(ru.selectorText.replace(/"/g, '')) ? shared : hits).push(`${ru.selectorText} { ${props.join(', ')} }`);
  } };
  walk(doc.styleSheets[0].cssRules);
  assert.ok(scanned > 1000, 'anchor: the real stylesheet parsed (' + scanned + ' rules)');
  assert.ok(doc.querySelector('#logView #sleepAvg') && doc.querySelector('#careView'), 'anchor: the real views');
  assert.deepStrictEqual(hits, [], 'Food/Care-scoped blue');
  // Care's items are built at run time; the checkbox rule reaches Food's static checkboxes.
  assert.ok(shared.some(r => /accent-color/.test(r)), 'anchor: the scan sees blue (the shared checkbox accent): ' + shared.join(' | '));
});

// v3.800 (UX-113, owner 2026-12-13: "remove the blue from the settings").
// The same CSSOM scan as UX-106, over Settings: the overlay, the cards it
// shows (program, profile, diagnostics, health import, AI), an owned-plate
// chip and the masterclass button. Pseudo-elements are matched by their
// element. The global native-control accent is blue, but it reaches no
// visible control here: every checkbox is drawn with appearance:none (which
// accent-color doesn't touch) and Settings has no radio, range or progress
// (asserted below). Sabotage: restore .equip-plate.on's blue, and it fails.
test('UX-113: no Settings-scoped rule sets a blue (CSSOM over the real overlay and cards)', (assert)=>{
  const { JSDOM } = require('jsdom');
  const css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
  const ids = ['settingsOverlay', 'programCard', 'profileCard', 'diagCard', 'healthImportCard', 'aiSettingsCard'];
  const body = ids.map(id => extractElementById(src, id)).join('');
  const dom = new JSDOM(`<!doctype html><html><head><style>${css}</style></head><body>${body}</body></html>`);
  const doc = dom.window.document;
  doc.getElementById('equipPlates').innerHTML = '<button type="button" class="equip-plate on" data-plate="45" aria-pressed="true">45</button>';
  const roots = ids.map(id => doc.getElementById(id));
  const hue = hex => { const n = hex.length === 4 ? hex.slice(1).split('').map(c => parseInt(c + c, 16)) : [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const [r, g, b] = n.map(x => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if(d < 0.08) return null;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const rgbHue = (r, g, b) => hue('#' + [r, g, b].map(x => Number(x).toString(16).padStart(2, '0')).join(''));
  const isBlue = v => /var\(--plate-blue(-rgb)?\)/.test(v)
    || (v.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []).some(h => { const x = hue(h); return x != null && x >= 190 && x <= 250; })
    || (v.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/g) || []).some(c => { const [r, g, b] = c.match(/\d+/g); const x = rgbHue(r, g, b); return x != null && x >= 190 && x <= 250; });
  const GLOBAL_ACCENT = 'input[type=checkbox], input[type=radio], input[type=range], progress';
  const hits = [], accent = [];
  let scanned = 0;
  const walk = list => { for(const ru of list){
    if(ru.cssRules && !ru.style){ walk(ru.cssRules); continue; }
    if(!ru.style || !ru.selectorText) continue;
    scanned++;
    const props = [];
    for(let i = 0; i < ru.style.length; i++){ const p = ru.style[i]; if(!p.startsWith('--') && /color|background|border|outline|shadow|fill|stroke/.test(p) && isBlue(ru.style.getPropertyValue(p))) props.push(p); }
    if(!props.length) continue;
    let reaches = false;
    // A pseudo-element (the select's ::after chevron) is matched by its element.
    for(const raw of ru.selectorText.split(',')){ const sel = raw.replace(/::?(after|before|placeholder|marker)\b/g, '').trim() || '*'; try{ if(roots.some(v => v.matches(sel) || v.querySelector(sel))) reaches = true; }catch(e){} }
    if(!reaches) continue;
    (ru.selectorText.replace(/"/g, '') === GLOBAL_ACCENT ? accent : hits).push(`${ru.selectorText} { ${props.join(', ')} }`);
  } };
  walk(doc.styleSheets[0].cssRules);
  assert.ok(scanned > 1000, 'anchor: the real stylesheet parsed (' + scanned + ' rules)');
  assert.ok(doc.querySelector('#settingsOverlay') && doc.querySelector('.equip-plate.on') && doc.querySelector('#viewMasterclassBtn'), 'anchor: the real overlay and cards');
  assert.deepStrictEqual(hits, [], 'Settings-scoped blue');
  // The shared accent is seen (anchor), and it can't show: checkboxes are appearance:none, and nothing else takes it.
  assert.strictEqual(accent.length, 1, 'anchor: the scan sees the shared blue accent');
  assert.ok(doc.querySelector('#settingsOverlay input[type=checkbox], #profileCard input[type=checkbox]'), 'anchor: Settings has checkboxes');
  assert.match(src, /\n  input\[type=checkbox\]\{\s*-webkit-appearance:none; appearance:none;/, 'the base checkbox rule draws its own box');
  assert.strictEqual(roots.reduce((n, r) => n + r.querySelectorAll('input[type=radio], input[type=range], progress').length, 0), 0, 'no control that would draw the accent');
});

run();
