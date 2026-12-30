'use strict';
// v3.705 (BL-89): one switch per custom program, "Use Platestep's deloads and
// volume", default off. Checking it writes blocks:true on that program's own
// object in custom-programs and on programs[key], restarts the block clock
// (program-cycle-start = today) and repaints; unchecking writes blocks:false.
// (false rather than deleting the field: BL-88's v10 step gives blocks:true
// to a stored program with no field, so a deleted field could come back on.)
// Shown only on a custom program. No schema bump.
//
// Real: the Settings markup (the custom-program box), wireCustomProgramUI,
// toggleCustomBlocksCard, setCustomProgramBlocks, read/write/installCustomPrograms,
// isCustomProgramKey and volumeModifiersApply, over a stubbed window.storage.
// Stubbed: renderWorkout (counted), renderProgramSelector, the rail.
//
// Sabotage: make setCustomProgramBlocks write a separate storage key instead
// of the program's object, and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-custom-program-blocks-switch.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const box = html.match(/<div class="custom-program-box">[\s\S]*?<div id="customProgList"><\/div>\s*<\/div>/);
if(!box) throw new Error('real markup not found');

const SRC = [
  ...['CUSTOM_PROGRAM_KEY', 'CUSTOM_PROGRAM_PREFIX', 'VOLUME_MODIFIER_PROGRAMS'].map(n => extractConst(html, n)),
  ...['isCustomProgramKey', 'volumeModifiersApply', 'readCustomPrograms', 'writeCustomPrograms', 'installCustomPrograms',
    'toggleCustomBlocksCard', 'setCustomProgramBlocks', 'wireCustomProgramUI'].map(n => extractFunction(html, n)),
    'function togglePlMeetCard(){}', // 2026-12-07 (v3.764, BL-41): the meet-date row, beside the blocks row
].join('\n');

const DAY = {label: 'Day 1', sub: 'Your session', exercises: []};
function boot(active){
  const dom = new JSDOM(`<!DOCTYPE html><body>${box[0]}</body>`, { runScripts: 'outside-only' });
  const w = dom.window;
  const store = new Map([
    ['custom-programs', JSON.stringify({
      'custom:x': {label: 'My split', custom: true, blocks: false, days: {d1: DAY}},
      'custom:y': {label: 'Other', custom: true, blocks: false, days: {d1: DAY, d2: DAY}},
    })],
    ['program-cycle-start', '2026-11-02'],
  ]);
  w.storage = {
    async get(k){ return store.has(k) ? { key: k, value: store.get(k) } : null; },
    async set(k, v){ store.set(k, String(v)); return { key: k, value: v }; },
    async delete(k){ store.delete(k); return { key: k, deleted: true }; },
  };
  w.eval(`
    var programs = { strength: { label: 'Strength & Size', days: {d1: {label: 'Day 1'}} } };
    var activeProgram = ${JSON.stringify(active)};
    var repaints = 0;
    function getTodayKey(){ return '2026-11-30'; }
    function renderWorkout(){ repaints++; }
    async function renderProgramSelector(){}
    async function enterProgram(){}
    function triggerCelebration(){}
    async function deleteCustomProgram(){}
    ${SRC}
  `);
  return { w, store };
}
const settle = async w => { for(let i = 0; i < 20; i++) await new Promise(r => w.setTimeout(r, 0)); };
async function ready(active){
  const b = boot(active);
  await b.w.eval(`(async () => { installCustomPrograms(await readCustomPrograms()); wireCustomProgramUI(); toggleCustomBlocksCard(); })()`);
  return b;
}
const toggle = w => w.document.getElementById('customProgBlocksToggle');
async function flip(w, on){
  toggle(w).checked = on;
  toggle(w).dispatchEvent(new w.Event('change', { bubbles: true }));
  await settle(w);
}

test('criterion 1: on a custom program the switch shows, unchecked; on Strength & Size it is hidden', async (assert)=>{
  const { w } = await ready('custom:x');
  assert.strictEqual(w.document.getElementById('customProgBlocksRow').hidden, false);
  assert.strictEqual(toggle(w).checked, false);
  assert.match(w.document.getElementById('customProgBlocksRow').textContent, /Use Platestep's deloads and volume/);
  const s = await ready('strength');
  assert.strictEqual(s.w.document.getElementById('customProgBlocksRow').hidden, true);
});

test('criterion 2: checking it writes blocks:true on the stored program and programs[key], restarts the block, repaints', async (assert)=>{
  const { w, store } = await ready('custom:x');
  assert.strictEqual(w.eval(`volumeModifiersApply('custom:x')`), false, 'anchor: off before');
  await flip(w, true);
  assert.strictEqual(JSON.parse(store.get('custom-programs'))['custom:x'].blocks, true);
  assert.strictEqual(w.eval(`programs['custom:x'].blocks`), true);
  assert.strictEqual(store.get('program-cycle-start'), '2026-11-30');
  assert.strictEqual(w.eval(`volumeModifiersApply('custom:x')`), true);
  assert.strictEqual(w.eval('repaints'), 1);
  assert.strictEqual(toggle(w).checked, true);
});

test('criterion 3: unchecking it turns it off again (blocks:false, stored and in memory)', async (assert)=>{
  const { w, store } = await ready('custom:x');
  await flip(w, true);
  await flip(w, false);
  assert.strictEqual(JSON.parse(store.get('custom-programs'))['custom:x'].blocks, false);
  assert.strictEqual(w.eval(`volumeModifiersApply('custom:x')`), false);
  assert.strictEqual(toggle(w).checked, false);
});

test('criterion 4: only its own program: the other stored program is byte-identical', async (assert)=>{
  const { w, store } = await ready('custom:x');
  const other = JSON.stringify(JSON.parse(store.get('custom-programs'))['custom:y']);
  await flip(w, true);
  assert.strictEqual(JSON.stringify(JSON.parse(store.get('custom-programs'))['custom:y']), other);
  assert.strictEqual(w.eval(`volumeModifiersApply('custom:y')`), false);
});

// 2026-11-30 (v3.709, BL-52): v11 is BL-52's history-key move; BL-89 still adds none.
// 2026-11-30 (v3.710, BL-37): v12 is BL-37's.
// 2026-11-30 (v3.711, BL-38): v13 is BL-38's.
// 2026-12-07 (v3.758, BL-39; v3.759, BL-40): v14 and v15 are those items' moves, not this item's.
// 2026-12-07 (v3.778, BL-119): v16 is BL-119's.
// 2026-12-08 (v3.788, BL-126): v17 is BL-126's. 2026-12-30 (v3.978, BL-224): v18 is BL-224's (the added rows' override copy).
test('criterion 5: no migration of its own: SCHEMA_VERSION is 18 (BL-224) and runMigrations has no step past v18', (assert)=>{
  assert.match(extractConst(html, 'SCHEMA_VERSION'), /= 18;/);
  const rm = extractFunction(html, 'runMigrations').replace(/\/\/.*$/gm, '');
  const steps = [...rm.matchAll(/version < (\d+)(?:\)| &&)/g)].map(m => Number(m[1])); // v3.978: v18's step is guarded (version < 18 && …)
  assert.strictEqual(Math.max(...steps), 18, steps.join(' '));
});

test('the selector and the selector render both refresh the row (one call each)', (assert)=>{
  const sel = extractFunction(html, 'renderProgramSelector').replace(/\/\/.*$/gm, '');
  assert.strictEqual((sel.match(/\btoggleCustomBlocksCard\(\)/g) || []).length, 2, 'renderProgramSelector and its onchange');
});

run();
