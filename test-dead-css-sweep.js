'use strict';
// v3.702 (UX-15): the legacy look's leftovers are gone, and nothing dead is
// left behind. This is the static half of the sweep; the rendered half is
// tools/visual/css-sweep.js over the harness's --css-coverage runs (every
// state of the default, --today, --tabs and --store matrices), whose list the
// PR carries.
//
// Real: jsdom's CSSOM over every <style> block of index.html; the class and id
// names the app can produce, read from the real markup and the real scripts
// (index.html and the content-*.js files), comments stripped.
//
//   1. Every class and id a selector names is one the app produces: in a
//      class/id attribute, in a selector string (querySelector, closest,
//      matches), as a whole-word class string (classList, className), or
//      under a prefix the scripts build names from ('day-' + ink).
//   2. Every custom property the CSS defines is read: by a var() in the CSS or
//      the markup, or by name in a script. The v2 type and motion scale
//      (UX-01) is the one declared exception, kept as the design vocabulary.
//   3. Every @keyframes is used by an animation.
//   4. The leftovers this item removed are gone, and the live rules it sits
//      beside are still there (the rest timer, the privacy note).
//
// Sabotage: put .notice back on the privacy note's selector list and
// criterion 1 fails; put --cta-glow back in :root and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-dead-css-sweep.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const { window } = new JSDOM(`<style>${CSS}</style>`);

// ---- What the app can produce ---------------------------------------------
function stripJsComments(s){
  let o = '', i = 0, q = null;
  while(i < s.length){
    const c = s[i], n = s[i + 1];
    if(q){ o += c; if(c === '\\'){ o += n; i += 2; continue; } if(c === q) q = null; i++; continue; }
    if(c === '"' || c === "'" || c === '`'){ q = c; o += c; i++; continue; }
    if(c === '/' && n === '/' && s[i - 1] !== ':' && s[i - 1] !== '\\'){ while(i < s.length && s[i] !== '\n') i++; continue; }
    if(c === '/' && n === '*'){ const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; continue; }
    o += c; i++;
  }
  return o;
}
let src = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
for(const f of ['content-exercises.js', 'content-masterclasses.js', 'content-citations.js']){
  src += '\n<script>' + fs.readFileSync(path.join(__dirname, f), 'utf8') + '</script>';
}
const pieces = src.split(/(<script[^>]*>[\s\S]*?<\/script>)/);
const MARKUP = pieces.filter(p => !p.startsWith('<script')).join('\n');
const JS = pieces.filter(p => p.startsWith('<script')).map(stripJsComments).join('\n');
const ALL = MARKUP + '\n' + JS;

const produced = new Set();
const addWords = s => { for(const w of s.split(/\s+/)) if(/^[A-Za-z_][\w-]*$/.test(w)) produced.add(w); };
// class="a b${x}" / id='z' / for=, aria-controls=, data-*= (an id or class handed over)
for(const m of ALL.matchAll(/\b(?:class|id|for|aria-controls|aria-labelledby|aria-describedby|list)\s*=\s*\\?["']([^"'\\]*)/g)) addWords(m[1].split('$')[0]);
for(const m of ALL.matchAll(/\b(?:class|id)\s*=\s*([A-Za-z][\w-]*)/g)) produced.add(m[1]);
// Every string literal, including those inside a template's ${...}.
const literals = [];
const quoted = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g;
for(const m of JS.matchAll(/`(?:[^`\\]|\\.)*`/g)){
  literals.push(m[0].slice(1, -1));
  // Each quote kind on its own: class="a${x ? ' b' : ''}" holds both.
  for(const q of m[0].matchAll(/'(?:[^'\\\n]|\\.)*'/g)) literals.push(q[0].slice(1, -1));
  for(const q of m[0].matchAll(/"(?:[^"\\\n]|\\.)*"/g)) literals.push(q[0].slice(1, -1));
}
for(const m of JS.replace(/`(?:[^`\\]|\\.)*`/g, ' ').matchAll(quoted)) literals.push(m[0].slice(1, -1));
for(const l of literals){
  for(const m of l.matchAll(/[.#]([A-Za-z_][\w-]*)/g)) produced.add(m[1]); // selector strings
  for(const m of l.matchAll(/\bclass="([^"]*)/g)) addWords(m[1].split('$')[0]);
  const t = l.replace(/\$\{[^}]*\}/g, ' ').trim();
  if(/^[\w -]+$/.test(t) && t.split(/\s+/).length <= 4) addWords(t); // 'is-done', 'open current'
}
// Names built from a prefix: 'day-' + ink, `ink-${x}`. Two letters or more before the dash.
const PREFIXES = new Set();
for(const m of JS.matchAll(/['"`]([A-Za-z][\w-]*-)['"`]\s*\+/g)) PREFIXES.add(m[1]);
for(const m of JS.matchAll(/([A-Za-z][\w-]*-)\$\{/g)) PREFIXES.add(m[1].split(/["'\s=]/).pop());
const isProduced = t => produced.has(t) || [...PREFIXES].some(p => p.length > 2 && t.startsWith(p));

// ---- The CSS ----------------------------------------------------------------
function styleRules(list, ctx = [], out = []){
  for(const r of list){
    if(r.selectorText !== undefined) out.push({ rule: r, ctx });
    else if(r.cssRules && !(r.type === 7 || /keyframes/i.test(r.constructor.name))) styleRules(r.cssRules, ctx.concat(r.conditionText || (r.media && r.media.mediaText) || ''), out);
  }
  return out;
}
const RULES = styleRules(window.document.styleSheets[0].cssRules);
const splitList = sel => sel.split(/,(?![^(]*\))/).map(s => s.trim());
const namesIn = sel => [...sel.replace(/\[[^\]]*\]/g, ' ').matchAll(/([.#])([A-Za-z_][\w-]*)/g)].map(m => m[2]);

test('criterion 1: every class and id a selector names is one the app produces', (assert)=>{
  assert.ok(RULES.length > 1500, `the real stylesheet parsed (${RULES.length} style rules)`);
  assert.ok(PREFIXES.has('day-') && PREFIXES.has('ink-'), 'the prefix scan finds the day and ink names');
  const dead = [];
  for(const { rule, ctx } of RULES){
    for(const sel of splitList(rule.selectorText)){
      const miss = namesIn(sel).filter(t => !isProduced(t));
      if(miss.length) dead.push(`${ctx.length ? '[' + ctx.join(' / ') + '] ' : ''}${sel}  (${miss.join(', ')})`);
    }
  }
  assert.deepStrictEqual(dead, [], 'selectors naming a class or id nothing produces:\n  ' + dead.join('\n  '));
});

// UX-01's v2 scale: declared for every later item, read by none yet. Kept as
// the vocabulary (owner's design system); listed so nothing else hides here.
const V2_SCALE = ['--fs-caption', '--fs-meta', '--fs-body', '--fs-lead', '--fs-head', '--fs-figure-m', '--fs-figure-l', '--fs-figure-xl',
  '--dur-press', '--dur-sheet', '--dur-moment', '--ease-in-out', '--ease-drawer'];

test('criterion 2: every custom property the CSS defines is read (the v2 scale excepted)', (assert)=>{
  const defined = new Set();
  for(const { rule } of RULES){ const st = rule.style; for(let i = 0; i < st.length; i++) if(st[i].startsWith('--')) defined.add(st[i]); }
  assert.ok(defined.has('--rest-pill-h') && defined.has('--ground'), `the tokens parsed (${defined.size})`);
  const read = new Set([...(CSS + MARKUP + JS).matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]));
  for(const l of literals) for(const m of l.matchAll(/--[A-Za-z][\w-]*/g)) read.add(m[0]);
  const unread = [...defined].filter(t => !read.has(t) && !V2_SCALE.includes(t));
  assert.deepStrictEqual(unread, [], 'defined but never read: ' + unread.join(' '));
  for(const t of V2_SCALE) assert.ok(defined.has(t), `${t}: still declared (the exception list stays honest)`);
});

test('criterion 3: every @keyframes is used by an animation', (assert)=>{
  const names = [...CSS.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]);
  assert.ok(names.length > 5, `keyframes parsed (${names.length})`);
  const anim = [...CSS.matchAll(/animation(?:-name)?\s*:([^;{}]*)/g)].map(m => m[1]).join(' ') + ' ' + literals.join(' ');
  const unused = names.filter(n => !new RegExp(`(^|[^\\w-])${n}([^\\w-]|$)`).test(anim));
  assert.deepStrictEqual(unused, [], 'keyframes no animation names: ' + unused.join(' '));
});

const RETIRED_TOKENS = ['--aura', '--glass-shadow', '--surface2-rgb', '--cta-glow', '--elev-3', '--focus-ring-glow',
  '--glass-blur', '--nav-glass-bg', '--float-panel-fill', '--index-glass-bg'];

test('criterion 4: the removed leftovers are gone; the live rules beside them stay', (assert)=>{
  const decls = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  for(const t of RETIRED_TOKENS) assert.ok(!new RegExp(`${t}(?![\\w-])`).test(decls), `${t}: no definition or use left`);
  const sels = RULES.flatMap(({ rule }) => splitList(rule.selectorText));
  assert.ok(!sels.includes('.notice'), '.notice: off the notice rule');
  assert.strictEqual(sels.filter(s => s === '.privacy-note').length, 1, 'the privacy note keeps its rule');
  assert.strictEqual(RULES.filter(({ rule, ctx }) => !ctx.length && rule.selectorText === '.rest-timer').length, 1, 'the rest timer keeps its base rule');
});

run();
