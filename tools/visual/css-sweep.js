'use strict';
// UX-15: the rendered half of the dead-CSS sweep. Dev tooling only.
//
//   node tools/visual/harness.js --css-coverage            (and --today, --tabs, --store)
//   node tools/visual/css-sweep.js <css-coverage.json>...  [--json <file>]
//
// Reads the coverage files the harness wrote (one per mode), unions the used
// ranges of index.html's <style> blocks over every state they rendered, and
// lists each style rule no state used, with its at-rule context. A rule
// Chromium never matched in any state is a candidate only: hover, focus and
// rare states never render in a still shot, so each candidate still needs the
// static check (test-dead-css-sweep.js) and a reading before it goes.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

// A small CSS scanner: every style rule with its [start, end) offsets and the
// at-rules it sits in. Comments and strings are skipped.
function scanRules(text){
  const rules = [];
  const stack = [];
  let i = 0, headStart = 0;
  const skipWs = () => { while(i < text.length && /\s/.test(text[i])) i++; };
  while(i < text.length){
    const c = text[i];
    if(c === '/' && text[i + 1] === '*'){ const e = text.indexOf('*/', i + 2); i = e < 0 ? text.length : e + 2; if(text.slice(headStart, i).trim().startsWith('/*')){ skipWs(); headStart = i; } continue; }
    if(c === '"' || c === "'"){ const q = c; i++; while(i < text.length && text[i] !== q){ if(text[i] === '\\') i++; i++; } i++; continue; }
    if(c === '{'){
      const head = text.slice(headStart, i).replace(/\/\*[\s\S]*?\*\//g, '').trim();
      const start = headStart + text.slice(headStart, i).indexOf(head.slice(0, 1));
      if(/^@(font-face|page)\b/.test(head)){
        stack.push({ kind: 'frame', head, start }); // a descriptor block, not a style rule
      }else if(head.startsWith('@') && !(stack.length && stack[stack.length - 1].kind === 'keyframes')){
        stack.push({ kind: /^@(-webkit-)?keyframes/.test(head) ? 'keyframes' : 'at', head, start });
      }else if(stack.length && stack[stack.length - 1].kind === 'keyframes'){
        stack.push({ kind: 'frame', head, start });
      }else{
        stack.push({ kind: 'rule', head, start, ctx: stack.filter(s => s.kind === 'at').map(s => s.head) });
      }
      i++; skipWs(); headStart = i; continue;
    }
    if(c === '}'){
      const top = stack.pop();
      if(top && top.kind === 'rule') rules.push({ selector: top.head, start: top.start, end: i + 1, ctx: top.ctx });
      i++; skipWs(); headStart = i; continue;
    }
    if(c === ';' && !stack.some(s => s.kind === 'rule' || s.kind === 'frame')){ i++; skipWs(); headStart = i; continue; }
    i++;
  }
  return rules;
}

function styleBlocks(){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  return [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
}

function sweep(files){
  const blocks = styleBlocks();
  const used = blocks.map(() => []);
  const states = [];
  for(const f of files){
    const cov = JSON.parse(fs.readFileSync(f, 'utf8'));
    states.push(...cov.states);
    for(const sh of cov.sheets){
      const b = blocks.indexOf(sh.text);
      if(b < 0) continue; // another stylesheet (none expected) or a different app version
      used[b].push(...sh.ranges);
    }
  }
  const out = [];
  blocks.forEach((text, b) => {
    const ranges = used[b];
    for(const r of scanRules(text)){
      const hit = ranges.some(([s, e]) => s < r.end && e > r.start);
      if(!hit) out.push({ block: b, line: text.slice(0, r.start).split('\n').length, selector: r.selector.replace(/\s+/g, ' '), ctx: r.ctx });
    }
  });
  return { states, unused: out, rules: blocks.reduce((n, t) => n + scanRules(t).length, 0) };
}

module.exports = { scanRules, sweep };

if(require.main === module){
  const argv = process.argv.slice(2);
  const j = argv.indexOf('--json');
  const jsonOut = j >= 0 ? argv.splice(j, 2)[1] : null;
  if(!argv.length){ console.error('usage: css-sweep.js <css-coverage.json>... [--json <file>]'); process.exit(1); }
  const r = sweep(argv);
  console.log(`${r.states.length} states rendered; ${r.rules} style rules; ${r.unused.length} used in no state`);
  for(const u of r.unused) console.log(`  ${u.block}:${u.line}  ${u.ctx.length ? '[' + u.ctx.join(' / ') + '] ' : ''}${u.selector}`);
  if(jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(r, null, 1) + '\n');
}
