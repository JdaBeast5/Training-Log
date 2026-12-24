'use strict';
// The 2.0 pass (owner: "consider the apple design with impeccable and the other
// skills we've been using across the whole app to make it a 2.0 version …
// while keeping the continuity of the app across every page, tab, and window").
// One building block per job, the same on every screen; each increment adds
// its test here.
//
// v3.305 — Large titles stand alone (Apple HIG): the profile line and the
// streak belong to Today; every other tab's header is just its title, search
// and settings. Before, both repeated under every tab.
// v3.306 — The More sheet is an inset grouped list (Apple HIG): each row a
// drawn icon, its name, one line on what is inside, and a chevron; 60px rows.
// Before: three bare words.
// v3.307 — Settings on a phone is a bottom sheet with a grabber and a "Done"
// button (Apple HIG sheets), and on/off settings are iOS switches announced as
// switches. Before: a card dropped from the cog, checkboxes, and a ✕.
// v3.308 — One notice style (neutral glass, hairline, drawn leading icon) for
// privacy notes and safety disclaimers, and one secondary button (glass pill,
// drawn icon) for the upload buttons. Before: green boxes with a green glow and
// a lock emoji, yellow-outlined cards, dashed blue boxes with emoji.
// v3.309 — Log joins the system: the five quick actions are glass tiles with
// drawn icons (were dashed blue boxes with emoji, a blue glow and a gloss),
// inline Log/Add buttons are the compact primary (were green), and no empty
// state anywhere in the app opens with an emoji (25 did).
// v3.310 — Disclosure rows (Learn's technique groups, posing classes, History's
// months) are iOS rows: a muted chevron that turns down when open, the count in
// the text face beside it, 44px rows. Before: a blue ▸ and a monospace count.
// v3.311 — The last emoji leave the buttons (✨ 🔔 🛒 🔍 prefixes; the food
// filter chips show "Favorites" / "My Foods", keys unchanged), and a food
// row's add is the primary gradient rather than green.
// v3.312 — Analysis's three group headers join the disclosure rows: 15.5px
// bold title, 44px target, the same drawn muted chevron (down open, right
// collapsed). Before: an 11px muted label with a small text glyph.
// v3.314 — Exercise Progress rows: figures in the text face (was mono), "Best"
// plain (was a yellow 🏆 badge), "ready to go up" the chips' green ↑ (was a
// yellow ⬆).
// v3.315 — The line under an exercise name (body-goal focus, swapped from,
// custom) is one muted 12px meta style; was yellow/green/blue/purple, and
// Custom carried a ✏️.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-app-2-0.js');
const src = readIndexSource();
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const CSS = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');

test('REAL invocation (v3.305): switchView makes the header compact everywhere but Today, and back again', (assert)=>{
  const keys = ['today','log','analysis','history','care','coach','learn'];
  const markup = '<header><h1 id="viewTitle">Today</h1><div class="sub" id="headerSub">x</div><div class="streak-badge" id="streakBadge">1 day</div></header><button id="navMore"></button><div id="stickyDayHeader"></div><div id="logDateBar"></div>'
    + keys.map(k => `<div id="${k}View"><div class="card"></div></div><button id="nav${k[0].toUpperCase()+k.slice(1)}"></button>`).join('');
  const { window } = runJsdom(markup, `
    window.storage = { set(){}, get: async ()=>{ throw new Error('nf'); } };
    window.matchMedia = ()=>({ matches:true }); window.scrollTo = ()=>{};
    var STAGGER_MAX_STEPS = 6, STAGGER_STEP_MS = 40;
    function closeNavMoreOverlay(){} function hideGymOffer(){} function renderLogDateBar(){}
    Element.prototype.scrollIntoView = function(){};`,
// 2026-11-06 (v3.509): switchView scrolls to the top through scrollAppToTop, which also resets an open foldable's two panes.
    [extractConst(src, 'MOVED_TO_MORE'), extractFunction(src, 'clearViewEnter') + '\n' + extractFunction(src, 'scrollAppToTop') + '\n' + extractFunction(src, 'switchView') + '\n' + extractConst(src, 'TODAY_CHROME_MOVES') + '\n' + extractFunction(src, 'syncTodayChrome') + '\n' + extractFunction(src, 'syncAppFooter') /* 2026-12-06 (v3.728, UX-84) */ /* 2026-11-17 (v3.601, UX-20): switchView folds Today's chrome into the cover */, // 2026-10-28 (v3.482): switchView wires clearViewEnter
     'window.__c = [];' + keys.concat('today').map(k => `switchView('${k}'); window.__c.push(document.querySelector('header').classList.contains('header-compact'));`).join('\n')]);
  assert.deepStrictEqual(Array.from(window.__c), [false, true, true, true, true, true, true, false]);
  const { window: w } = new JSDOM(`<style>${CSS}</style><header class="header-compact"><div class="sub">x</div><div class="streak-badge" style="display:inline-flex">1</div></header>`);
  assert.strictEqual(w.getComputedStyle(w.document.querySelector('.sub')).display, 'none');
  assert.strictEqual(w.getComputedStyle(w.document.querySelector('.streak-badge')).display, 'none', 'beats the inline display renderStreak sets');
});

test('REAL markup + CSSOM (v3.306): More is a grouped list — icon, name, description, chevron per row; ids unchanged', (assert)=>{
  const { window } = new JSDOM(`<style>${CSS}</style>` + html.slice(html.indexOf('<div class="sub-modal-overlay" id="navMoreOverlay"'), html.indexOf('<div class="photo-lightbox"')));
  const rows = [...window.document.querySelectorAll('.nav-more-list > .nav-more-item')];
  assert.deepStrictEqual(rows.map(r => r.id), ['navCare', 'navCoach', 'navLearn'], 'navigation keeps its ids');
  for(const r of rows){
    assert.ok(r.querySelector('.nav-more-icon svg[aria-hidden="true"]'), `${r.id}: drawn icon`);
    assert.ok(r.querySelector('.nav-more-label').textContent && r.querySelector('.nav-more-desc').textContent.length > 10, `${r.id}: name and description`);
    assert.ok(r.querySelector('.nav-more-chev'), `${r.id}: chevron`);
    assert.strictEqual(window.getComputedStyle(r).minHeight, '64px'); // 2026-11-29 (v3.695, UX-55): ruled rows, 64px (test-more-sheet.js)
  }
  assert.strictEqual(rows.map(r => r.querySelector('.nav-more-label').textContent).join(','), 'Care,Coach,Learn');
});

test('REAL CSSOM + markup (v3.307): Settings is a bottom sheet on a phone, with Done; on/off rows are 51x31 switches', (assert)=>{
  const done = html.match(/<button class="settings-panel-close" id="settingsClose">([^<]*)<\/button>/);
  assert.ok(done && done[1] === 'Done', 'a visible "Done", not an unlabelled ✕');
  const phone = CSS.match(/@media \(max-width: 600px\)\{[\s\S]*?\.settings-modal\{align-items:flex-end;[\s\S]*?\.settings-panel::before\{[^}]*\}\s*\}/);
  assert.ok(phone, 'the phone rule docks it to the bottom and draws a grabber');
  assert.match(phone[0], /border-radius:28px 28px 0 0/);
  const { window } = new JSDOM(`<style>${CSS}</style><div class="settings-panel-body"><label class="save-to-library-label"><input type="checkbox" id="a" checked><span>Keep the screen awake</span></label></div>`);
  const box = window.getComputedStyle(window.document.getElementById('a'));
  assert.strictEqual(box.width, '51px'); assert.strictEqual(box.height, '31px');
  assert.match(CSS, /\.settings-panel-body \.save-to-library-label input\[type=checkbox\]:checked::before\{transform:translateX\(20px\);\}/, 'the knob slides when on');
  assert.strictEqual(window.getComputedStyle(window.document.querySelector('.save-to-library-label')).flexDirection, 'row-reverse', 'label left, switch right');
});

test('REAL invocation (v3.307): wireSettings marks every settings on/off control as a switch', (assert)=>{
  const start = src.indexOf('(function wireSettings(){');
  const a = src.indexOf("  move('healthImportCard', 'settingsMaintenanceSlot');", start);
  const line = src.slice(a).split('\n').find(l => l.includes("setAttribute('role', 'switch')"));
  assert.ok(line, 'the role is set in wireSettings, after the moves');
  const { window } = runJsdom(`<div id="settingsOverlay"><div class="settings-panel-body"><label class="save-to-library-label"><input type="checkbox"></label><label class="save-to-library-label"><input type="checkbox"></label></div></div><input type="checkbox" id="outside">`,
    "var overlay = document.getElementById('settingsOverlay');", [line]);
  assert.deepStrictEqual([...window.document.querySelectorAll('.settings-panel-body input')].map(i => i.getAttribute('role')), ['switch', 'switch']);
  assert.strictEqual(window.document.getElementById('outside').getAttribute('role'), null, 'only inside Settings');
});

test('REAL CSSOM + markup (v3.308): notices share one neutral style with a drawn icon; upload buttons are glass pills with drawn icons, no emoji', (assert)=>{
  const { window } = new JSDOM(`<style>${CSS}</style><div class="privacy-note" id="p">x</div><div class="card care-disclaimer-card" id="c"><div class="care-disclaimer" id="d"><b>This isn't a diagnosis.</b> x</div></div><button class="photo-log-btn" id="b">x</button>`);
  const cs = (id, pseudo) => window.getComputedStyle(window.document.getElementById(id), pseudo);
  const noColour = /plate-(green|yellow)|cta-glow/;
  const rule = sel => CSS.replace(/\/\*[\s\S]*?\*\//g, '').match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{[^}]*\\}'))[0];
  // v3.702 (UX-15): .notice left the list; no element ever carried it.
  assert.doesNotMatch(rule('.privacy-note, .care-disclaimer-card .care-disclaimer'), noColour, 'notices are neutral');
  assert.doesNotMatch(rule('.care-disclaimer-card'), /plate-yellow/, 'no yellow outline');
  assert.match(rule('.privacy-note::before'), /mask:url\("data:image\/svg\+xml/, 'drawn lock');
  assert.strictEqual(cs('d').paddingLeft, '40px', 'room for the leading icon');
  assert.match(rule('.care-disclaimer b'), /color:var\(--text\)/, 'the bold safety lead stays bold, in text colour');
  // 2026-11-29 (v3.687, UX-53): the upload buttons are the secondary control (--r-control, from the shared block), never a pill (test-button-grammar.js).
  assert.doesNotMatch(rule('.photo-log-btn'), /radius-pill|glass-fill/);
  assert.doesNotMatch(rule('.photo-log-btn'), /dashed/);
  // The three upload buttons and two privacy notes carry no emoji now.
  for(const id of ['scanLabelBtn', 'photoAddBtn', 'coachVideoBtn']){
    const m = html.match(new RegExp(`<button class="photo-log-btn" id="${id}"[^>]*>([\\s\\S]*?)</button>`));
    assert.ok(m && /<svg class="btn-icon" aria-hidden="true"/.test(m[1]) && !/\p{Extended_Pictographic}/u.test(m[1]), `${id}: drawn icon, no emoji`);
  }
  assert.ok(!/class="privacy-note">\p{Extended_Pictographic}/u.test(html), 'no lock emoji');
});

test('REAL markup + CSSOM (v3.309): Log quick actions are glass tiles with drawn icons; inline Log/Add is the compact primary; no emoji empty states anywhere', (assert)=>{
  const rowAt = html.indexOf('<div class="quick-add-row"'); // v3.897 (UXR-3): it carries id="foodQuickAdd" now
  const row = html.slice(rowAt, html.indexOf('</div>', rowAt));
  const btns = row.match(/<button class="quick-add-btn"[\s\S]*?<\/button>/g);
  assert.strictEqual(btns.length, 5);
  for(const b of btns) assert.ok(/<span class="quick-add-icon"><svg aria-hidden="true"/.test(b) && !/\p{Extended_Pictographic}|▦/u.test(b), b.slice(0, 60));
  const rule = sel => CSS.replace(/\/\*[\s\S]*?\*\//g, '').match(new RegExp('\\n\\s*' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{[^}]*\\}'))[0];
  assert.doesNotMatch(rule('.quick-add-btn'), /dashed|plate-blue-rgb/, 'no dashed edge, no blue glow');
  assert.strictEqual(CSS.match(/\.quick-add-btn::before\{/g), null, 'the gloss layer is gone');
  assert.match(rule('.weight-input-row button'), /background:var\(--text\)/); // 2026-11-16 (v3.580, UX-03, flat ground): the primary is ink, not the retired gradient
  assert.match(rule('.weight-input-row button'), /min-height:44px/);
  assert.doesNotMatch(rule('.weight-input-row button'), /plate-green|box-shadow/, 'not green, no glow');
  assert.strictEqual((src.match(/class="empty-note">\s*[\p{Extended_Pictographic}]/gu) || []).length, 0, 'no empty state opens with an emoji');
});

test('REAL CSSOM (v3.310): disclosure rows end in a muted chevron that turns down when open; counts in the text face; 44px rows', (assert)=>{
  const { window } = new JSDOM(`<style>${CSS}</style><details class="month-group" id="m"><summary>October <span class="month-count">4 days</span></summary></details>
    <details class="posing-class" id="p" open><summary>The Squat <span class="month-count">4 techniques</span></summary></details>`);
  const cs = (sel, pseudo) => window.getComputedStyle(window.document.querySelector(sel), pseudo);
  for(const id of ['#m', '#p']) assert.strictEqual(cs(`${id} summary`).minHeight, '44px', id);
  const raw = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  // 2026-10-27 (v3.405): the masterclass group rule is scoped to its own row
  // (`> summary`) so it no longer also styles each technique's summary.
  for(const sel of ['.month-group summary::after', '.posing-class > summary::after']){
    const r = raw.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{[^}]*\\}'))[0];
    assert.doesNotMatch(r, /▸|plate-blue/, `${sel}: no blue triangle`);
    assert.match(r, /border-right:2px solid var\(--text-muted\)[\s\S]*rotate\(-45deg\)/, `${sel}: a muted chevron pointing right`);
  }
  assert.match(raw, /\.month-group\[open\] summary::after\{transform:rotate\(45deg\);\}/, 'turns down when open');
  assert.strictEqual(cs('#m .month-count').fontFamily.includes('Mono'), false, 'count in the text face');
  assert.strictEqual(cs('#m .month-count').marginLeft, 'auto', 'count sits with the chevron');
});

test('REAL source + invocation (v3.311): no button text opens with an emoji; food chips drop the glyph but keep their keys; food-row add is the primary', (assert)=>{
  const opens = [...src.matchAll(/<button[^>]*>\s*([^<\s][^<]{0,40})/g)].map(m => m[1]).filter(t => /^[✨\u{1F514}\u{1F6D2}\u{1F50D}]/u.test(t));
  assert.deepStrictEqual(opens, [], 'no ✨ 🔔 🛒 🔍 button prefixes');
  const { window } = runJsdom('<div id="foodCats"></div>', `
    var foodLibrary = {Protein:[]}, activeCat = '📁 My Foods', activeRestaurant = null;
    window.storage = { set(){} }; function renderFoodItems(){}`,
    [extractFunction(src, 'renderFoodCats'), 'renderFoodCats();']);
  const chips = [...window.document.querySelectorAll('.food-cat-btn')];
  assert.strictEqual(chips.length, 3, 'anchor: the real chips rendered');
  assert.deepStrictEqual(chips.slice(0, 2).map(c => c.textContent), ['Favorites', 'My Foods']);
  assert.deepStrictEqual(chips.slice(0, 2).map(c => c.dataset.cat), ['★ Favorites', '📁 My Foods'], 'keys unchanged');
  assert.ok(chips[1].classList.contains('active'), 'the active key still matches');
  assert.match(CSS, /\.food-item-btn \.fi-plus\{[^}]*background:var\(--text\)/); // 2026-11-16 (v3.580, UX-03, flat ground): ink, not the retired gradient
});

test('REAL invocation + CSSOM (v3.312): Analysis group headers are 44px disclosure rows whose drawn chevron turns with the real collapse', (assert)=>{
  const raw = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  const { window } = runJsdom(`<style>${raw}</style><div id="analysisView">
      <button type="button" class="analysis-group-header" data-group="body-health" aria-expanded="true"><span>Body &amp; Health Trends</span><span class="analysis-group-header-chevron" aria-hidden="true">›</span></button>
      <div class="card" id="c1">Weight</div></div>`, '',
    [extractFunction(src, 'setAnalysisGroupCollapsed')]);
  const doc = window.document, header = doc.querySelector('.analysis-group-header');
  const cs = el => window.getComputedStyle(el);
  assert.strictEqual(cs(header).minHeight, '44px');
  assert.strictEqual(cs(header).fontSize, '15.5px');
  const chev = header.querySelector('.analysis-group-header-chevron');
  assert.strictEqual(cs(chev).fontSize, '0px', 'the text glyph is not painted');
  assert.match(raw.match(/\.analysis-group-header-chevron\{[^}]*\}/)[0], /border-right:2px solid var\(--text-muted\);[^}]*border-bottom:2px solid var\(--text-muted\)/, 'drawn with muted borders');
  window.setAnalysisGroupCollapsed(header, false);
  assert.strictEqual(cs(chev).transform, 'rotate(45deg)', 'open: points down');
  window.setAnalysisGroupCollapsed(header, true);
  assert.strictEqual(cs(chev).transform, 'rotate(-45deg)', 'collapsed: points right');
  assert.ok(doc.getElementById('c1').classList.contains('group-collapsed'), 'anchor: the real collapse ran');
  assert.strictEqual(header.querySelector('span:not(.analysis-group-header-chevron)').textContent, 'Body & Health Trends', 'the jump rail still reads the label');
});

test('REAL invocation + CSSOM (v3.314): Exercise Progress rows carry no emoji, a plain Best, and the chips\u2019 green up arrow', async (assert)=>{
  const raw = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  const { window } = runJsdom(`<style>${raw}</style><div id="exerciseProgress"></div>`, `
    var weightUnit = 'lb';
    const fmtWeight = lb => lb + ' lb', toDisplayWeight = lb => lb;
    const readExCorpus = async () => [1];
    const readExCorpusWithImported = readExCorpus; // v3.637 (BL-29): the PR/e1RM readers' corpus, no archive here
    const groupCorpusByExercise = () => [{name:'Bench Press', exDef:{sets:'3×5'}, log:[{sets:[{weight:180, reps:5}]}, {sets:[{weight:185, reps:5}]}]}];
    const topSetOf = e => e.sets[0], sessionTopOf = topSetOf /* v3.537 (BL-77) */, maxWeightEver = () => 185, volumeOf = () => 2775, estimated1RM = () => 216;
    const describeExercisePlaces = () => 'Strength · Day 1', reconstructAllPRs = async () => [];
    const renderCollapsibleList = (el, items) => { el.innerHTML = items.join(''); }, icon = () => '';`,
    [extractFunction(src, 'escapeHtml'), extractFunction(src, 'trimUnitNum'), extractFunction(src, 'parseTopRep'), extractFunction(src, 'renderExerciseProgress'),
     'window.__done = renderExerciseProgress();']);
  await window.__done;
  const el = window.document.getElementById('exerciseProgress');
  const best = el.querySelector('.prog-best'), ready = el.querySelector('.prog-ready');
  assert.ok(best && ready, 'anchor: the real row rendered, ready to progress');
  assert.strictEqual(best.textContent, 'Best 185 lb');
  // 2026-10-27 (v3.426): the up mark is drawn (icon('arrowUp'); stubbed here), no ↑ character.
  assert.strictEqual(ready.textContent.trim(), 'Ready to go up next session');
  assert.doesNotMatch(el.textContent, /\u{1F3C6}|⬆/u, 'no trophy, no heavy arrow');
  const cs = sel => window.getComputedStyle(el.querySelector(sel));
  assert.strictEqual(cs('.prog-stats').fontFamily, 'var(--font-sans)');
  assert.strictEqual(cs('.prog-best').color, 'var(--text)');
  assert.strictEqual(cs('.prog-ready').color, 'var(--plate-green)', 'same green as the chips\u2019 up arrow');
});

test('REAL CSSOM + source (v3.315): every tag under an exercise name is the same muted meta line; Custom has no emoji', (assert)=>{
  const raw = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  const { window } = new JSDOM(`<style>${raw}</style><div class="ex-name">Glute Bridge
      <span class="super-tag focus-tag">Toning Focus — added for your body goal</span>
      <span class="super-tag sub-tag">⇄ Swapped from Hip Thrust</span>
      <span class="super-tag custom-tag">Custom</span></div>`);
  const tags = [...window.document.querySelectorAll('.super-tag')];
  assert.strictEqual(tags.length, 3, 'anchor');
  for(const t of tags){
    const cs = window.getComputedStyle(t);
    assert.strictEqual(cs.color, 'var(--text-muted)', t.className);
    assert.strictEqual(cs.fontSize, '12px', t.className);
  }
  const sites = src.split('\n').filter(l => l.includes('class="super-tag custom-tag"'));
  assert.strictEqual(sites.length, 1, 'anchor: one Custom tag site');
  assert.match(sites[0], /custom-tag">Custom<\/span>/, 'Custom, no ✏️');
});

run();
