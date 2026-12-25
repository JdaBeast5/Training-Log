'use strict';
// v3.759 (BL-40, audit M-7): a 4 × 2-minute wall squat ends Hypertension
// Days 2, 5 and 6 (the trials' three-a-week dose, Edwards et al. 2023); the
// osteoporosis and Achilles plans explain the supervised next step and its
// source (LIFTMOR 2018; Beyer et al. 2015); three short cites join the
// sources. Schema v15 runs BL-37's relocation (relocateStampedEntries, now
// with a scope style) over the Hypertension keys, after the v14 move.
//
// Real: MEDICAL_STYLES, USER_TEXT, STYLE_SOURCES, exerciseInfo,
// EXERCISE_REGION_OVERRIDE / EXERCISE_SUBSTITUTE_OVERRIDE; renderProgramSource
// and buildBasisHtml in jsdom; buildDetailsHtml; regionsForExercise and
// suggestSubstitute; applyGoalVolume, applyAccumulation and
// applyAccumulationAccessory; renderResearchSources; runMigrations,
// finishWallSquatMove and relocateStampedEntries over a fixture store.
//
// Sabotage 1: remove the region override and criterion 3 fails.
// Sabotage 2: drop the osteoporosis limits sentence and criterion 2 fails.
const vm = require('vm');
const crypto = require('crypto');
const { readIndexSource, extractFunction, extractConst, runSandbox, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-medical-progression-notes.js');
const med = body => runSandbox([extractConst(src, 'MEDICAL_STYLES')], body)[0];
const WS = 'Wall Squat (isometric)';

const BEFORE = {d2: [['Bodyweight Squat', '2×12 (moderate pace, controlled)'], ['Wall Push-up', '2×10'], ['Seated Cable Row', '2×12']],
  d5: [['Glute Bridge', '2×12'], ['Band External Rotation', '2×12'], ['Standing Calf Raise', '2×15']],
  d6: [['Cat-Cow Mobility', '2×10'], ['Diaphragmatic Breathing', '3×60s']]};

test('criterion 1: the wall squat is the last exercise of Hypertension d2, d5 and d6 (3 in all); everything earlier is unchanged', (assert)=>{
  const r = med(`const h = MEDICAL_STYLES.hypertension.days; let n = 0;
    for(const st of Object.values(MEDICAL_STYLES)) for(const d of Object.values(st.days || {})) for(const e of (d.exercises || [])) if(e.name === ${JSON.stringify(WS)}) n++;
    __capture.push({n, days: Object.fromEntries(['d2', 'd5', 'd6'].map(d => [d, {dur: h[d].duration, ex: h[d].exercises.map(e => [e.name, e.sets, !!e.noWeight])}]))});`);
  assert.strictEqual(r.n, 3);
  for(const d of ['d2', 'd5', 'd6']){
    const ex = r.days[d].ex;
    assert.deepStrictEqual(ex.slice(0, -1).map(([n, s]) => [n, s]), BEFORE[d], d + ': earlier rows');
    assert.deepStrictEqual(ex[ex.length - 1], [WS, '4×2 min (rest 1-2 min)', true], d + ': last');
  }
  assert.deepStrictEqual(['d2', 'd5', 'd6'].map(d => r.days[d].dur), ['~40 min', '~40 min', '~30 min']);
});

test('criterion 1: every other MEDICAL_STYLES day, and these days\' other fields, are unchanged (v3.758 snapshot)', (assert)=>{
  const r = med(`const out = {};
    for(const [k, st] of Object.entries(MEDICAL_STYLES)) for(const [d, day] of Object.entries(st.days || {})){
      if(k === 'hypertension' && ['d2', 'd5', 'd6'].includes(d)){ const {exercises, duration, ...rest} = day; out[k + '/' + d + '/meta'] = rest; }
      else if(k === 'rehabShoulder' && d === 'd1'){
        // 2026-12-14 (v3.809, BL-132): Day 1's Wall Slides read "2×10 (below shoulder height)"
        // (test-clinical-content-fixes.js); hashed as v3.758 had it, so nothing else may move.
        const ex = day.exercises.map(e => ({...e}));
        out.__bl132 = ex[1].name === 'Wall Slides' && ex[1].sets === '2×10 (below shoulder height)';
        ex[1].sets = '2×10';
        out[k + '/' + d] = {...day, exercises: ex};
      }
      else out[k + '/' + d] = day;
    }
    // 2026-12-14 (v3.810, BL-133): four rows' noWeight changed (test-clinical-content-fixes.js);
    // hashed as v3.758 had them, after asserting each reads its new form, so no other row may move.
    const BL133 = [['bariatricRebuilding/d1', 'Band Pull-Apart', true], ['bariatricRebuilding/d4', 'Scapular Retraction', true],
      ['postpartum/d4', 'Band External Rotation', true], ['rehabShoulder/d4', 'Seated Cable Row', false]];
    out.__bl133 = BL133.map(([key, name, nowNoWeight]) => {
      const day = out[key]; const ex = day.exercises.map(e => ({...e})); const i = ex.findIndex(e => e.name === name);
      const ok = i >= 0 && !!ex[i].noWeight === nowNoWeight && (!nowNoWeight || ex[i].keepLoggedWeight === true);
      if(nowNoWeight){ delete ex[i].noWeight; delete ex[i].keepLoggedWeight; } else ex[i] = {...ex[i], noWeight: true};
      out[key] = {...day, exercises: ex};
      return ok;
    });
    for(const [k, st] of Object.entries(MEDICAL_STYLES)){ const {days, ...rest} = st; out[k + '/style'] = rest; }
    __capture.push(out);`);
  assert.strictEqual(r.__bl132, true, 'anchor: BL-132\'s one row found as it now reads');
  delete r.__bl132;
  assert.deepStrictEqual(r.__bl133, [true, true, true, true], 'anchor: BL-133\'s four rows found as they now read');
  delete r.__bl133;
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(r)).digest('hex'), 'a434105f466975d9efa77824b2ae065c8767a4f66ac816ddd522f3b76ffd1f85');
});

// ---- Criterion 2: the real panel render ----------------------------------------
const PANEL = [extractFunction(src, 'escapeHtml'), extractConst(src, 'ICONS'), extractFunction(src, 'icon'), extractConst(src, 'PROGRAM_SOURCES'),
  extractConst(src, 'STYLE_SOURCES'), extractConst(src, 'USER_TEXT'), extractConst(src, 'STYLE_KEY_FOR_PROGRAM'), 'let programPanelSeq = 0;',
  extractFunction(src, 'buildBasisHtml'), extractFunction(src, 'buildStyleSourceHtml'), extractFunction(src, 'renderProgramSource')];
function panel(style){
  const { document, window } = runJsdom('<div id="programSourceNote"></div>', `var activeProgram = 'medical', activeMedicalStyle = ${JSON.stringify(style)};`, PANEL);
  window.renderProgramSource();
  const el = document.getElementById('programSourceNote');
  const styleBlock = el.querySelectorAll('.program-panel')[1];
  return {limits: styleBlock.querySelector('.program-limits').textContent.replace(/\s+/g, ' '), basis: styleBlock.querySelector('.program-basis').textContent.replace(/\s+/g, ' '),
    style: styleBlock.textContent, basisHidden: styleBlock.querySelector('.program-basis-toggle').getAttribute('aria-expanded')};
}

test('criterion 2: the three styles render the new sentences, the limits sentence never collapsed, the basis inside the collapsed section', (assert)=>{
  const h = panel('hypertension'), o = panel('osteoporosis'), a = panel('rehabAchilles');
  assert.match(h.basis, /Isometric holds such as the wall squat lowered resting blood pressure the most in a 2023 analysis of 270 trials\. This plan uses them three times a week, as those trials did\./);
  assert.match(o.basis, /A 2018 trial \(LIFTMOR\) found closely supervised heavy lifting, 5 sets of 5 at about 80-85% of maximum, was safe and raised spine and hip bone density in women with low bone mass\./);
  assert.match(o.limits, /Heavier lifting can come later, but only with a physio or trained coach supervising; don't add load on your own\./);
  assert.doesNotMatch(o.basis, /Heavier lifting can come later/, 'the limits sentence is not in the collapsed part');
  assert.match(a.basis, /A 2015 trial found heavy slow calf raises \(3 seconds up, 3 down, 3 times a week, building from 15 reps toward 6 as the weight rises\) worked as well as heel drops, and people stuck with them better\. Ask your PT whether that suits you\./);
  assert.match(h.limits, /^ ?Before you start Don't hold your breath under load/, 'the clearance text still leads the hypertension limits');
  for(const p of [h, o, a]){
    assert.strictEqual(p.basisHidden, 'false', 'the basis starts collapsed');
    // The style panel, where the new text is (the Medical panel above it keeps its own
    // disclaimers: "not treatment", "the people treating you").
    assert.doesNotMatch(p.style, /\bcure|\btreat/i, 'no cure or treat wording');
  }
});

// ---- Criterion 3: the library entry -------------------------------------------
test('criterion 3: buildDetailsHtml renders 3 cues, one with "no breath-holding"; a resting knee flags it and gets no swap', (assert)=>{
  const w = runJsdom('<div id="host"></div>', `function getExerciseIcon(){ return '<svg></svg>'; }`,
    [extractFunction(src, 'escapeHtml'), extractConst(src, 'exerciseInfo'), extractFunction(src, 'buildDetailsHtml')]).window;
  const host = w.document.getElementById('host');
  host.innerHTML = w.buildDetailsHtml({name: WS});
  const cues = [...host.querySelectorAll('.ex-cues li')].map(li => li.textContent);
  assert.strictEqual(cues.length, 3);
  assert.ok(cues.some(c => /no breath-holding/.test(c)), cues.join(' | '));
  assert.ok(cues.every(c => c.trim().split(/\s+/).length <= 24), 'each cue 24 words or fewer');
  const [r] = runSandbox([...['exerciseInfo', 'EXERCISE_MOVE', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'SUBSTITUTION_MAP'].map(c => extractConst(src, c)),
    "const SUB_CALF_HOLD = {}, SUB_FEET_ON_HANG = {}, SUB_NECK_ISO = {}, SUB_VEST_CARRY = {}, SUB_BIRD_DOG = {}, SUB_LYING_RAISE = {}, SUB_FLOOR_RAISE = {}, SUB_WALKING = {}, SUB_SHOULDER_HOLD = {}; /* v3.782 (BL-121); v3.909 (BL-181) */",
    extractConst(src, 'EXERCISE_SUBSTITUTE_OVERRIDE'), extractFunction(src, 'regionsForExercise'), extractFunction(src, 'suggestSubstitute')],
    `const cat = exerciseInfo[${JSON.stringify(WS)}].category; const regions = regionsForExercise(${JSON.stringify(WS)}, cat);
     __capture.push({cat, move: EXERCISE_MOVE[${JSON.stringify(WS)}], regions, knee: regions.includes('Knee'), sub: suggestSubstitute(cat, ${JSON.stringify(WS)}, ['Knee'], 'medical')});`);
  assert.deepStrictEqual(r, {cat: 'core', move: 'squat', regions: ['Knee', 'Hip'], knee: true, sub: null});
});

// ---- Criterion 4: no goal or block changes it ------------------------------------
test('criterion 4: every goal × weeks 1-4 leaves the wall squat at 4×2 min (rest 1-2 min)', (assert)=>{
  const chunks = ['exerciseInfo', 'MEDICAL_STYLES', 'CUSTOM_PROGRAM_PREFIX', 'DELOAD_CYCLE_WEEKS', 'ACCUMULATION_ADDS', 'COMPOUND_CATEGORIES', 'VOLUME_MODIFIER_PROGRAMS',
    'ACCUMULATION_ACCESSORY_POOL', 'WARMUP_ELIGIBLE_CATEGORIES'].map(c => extractConst(src, c)).concat(['isCustomProgramKey', 'volumeModifiersApply', 'customRunsAsWritten',
    'parseSetCount', 'hasNumericSetPrefix', 'replaceSetCount', 'goalVolumeAdjustment', 'getRepRangeTier', 'applyGoalVolume', 'cycleWeekOf', 'applyAccumulation', 'applyAccumulationAccessory'].map(f => extractFunction(src, f)));
  const [r] = runSandbox(chunks, `const out = [];
    for(const d of ['d2', 'd5', 'd6']) for(const goal of ['lose', 'gain', 'leanbulk', 'recomp', 'maintain', 'performance']) for(const week of [1, 2, 3, 4]){
      let e = applyGoalVolume(MEDICAL_STYLES.hypertension.days[d].exercises, goal, 'medical');
      e = applyAccumulation(e, week, 'medical'); e = applyAccumulationAccessory(e, week, 'medical', d);
      out.push(e.find(x => x.name === ${JSON.stringify(WS)}).sets);
    }
    __capture.push(out);`);
  assert.strictEqual(r.length, 72);
  assert.deepStrictEqual([...new Set(r)], ['4×2 min (rest 1-2 min)']);
});

// ---- Criterion 5: the sources view ----------------------------------------------
test('criterion 5: the research-sources view lists the three new cites with their DOIs', (assert)=>{
  const { document, window } = runJsdom(extractFunction(src, 'renderResearchSources') && '<div id="researchSourcesList"></div>', '', [
    extractFunction(src, 'escapeHtml'), extractConst(src, 'ICONS'), extractFunction(src, 'icon'), extractConst(src, 'programs'), extractConst(src, 'CUSTOM_PROGRAM_PREFIX'),
    extractFunction(src, 'isCustomProgramKey'), extractConst(src, 'PROGRAM_SOURCES'), extractConst(src, 'STYLE_SOURCES'), extractConst(src, 'MEDICAL_STYLES'),
    extractConst(src, 'COMBAT_STYLES'), extractConst(src, 'CYCLING_STYLES'), extractConst(src, 'WATERSPORTS_STYLES'), extractConst(src, 'YOGA_STYLES'),
    extractConst(src, 'CONTAINER_STYLE_GROUPS'), 'let sourcePanelSeq = 0;', extractFunction(src, 'buildSourceCitesHtml'), extractFunction(src, 'buildSourceRowHtml'),
    extractFunction(src, 'renderResearchSources')]);
  window.renderResearchSources();
  const html = document.getElementById('researchSourcesList').innerHTML;
  for(const [text, doi] of [['Edwards et al. · Br J Sports Med, 2023', '10.1136/bjsports-2022-106503'], ['Watson et al. · J Bone Miner Res, 2018', '10.1002/jbmr.3284'],
    ['Beyer et al. · Am J Sports Med, 2015', '10.1177/0363546515584760']]){
    assert.ok(html.includes(text), text);
    assert.ok(html.includes(doi), doi);
  }
  const [counts] = runSandbox([extractConst(src, 'STYLE_SOURCES')], `__capture.push(['hypertension', 'osteoporosis', 'rehabAchilles'].map(k => STYLE_SOURCES[k].cites.length));`);
  assert.ok(counts.every(n => n <= 3), 'at most 3 cites each: ' + counts);
});

// ---- The read-time rule and the v15 move -------------------------------------------
test('the wall squat\'s three indexes are in the read-time table with no known owner', (assert)=>{
  const [t] = runSandbox([extractFunction(src, 'legacySlotOwners')], `__capture.push(legacySlotOwners());`);
  for(const k of ['ex:medical:hypertension:d2:3', 'ex:medical:hypertension:d5:3', 'ex:medical:hypertension:d6:2']) assert.ok(k in t && t[k] === null, k);
});

const MIG_TABLES = ['programs', 'PROGRAM_DAY_COUNT_VARIANTS', 'MEDICAL_STYLES', 'DAYS_PER_WEEK_PROGRAMS', 'DAYS_PER_WEEK_STYLE_CONTAINERS', 'EXERCISE_CANONICAL',
  'ACCUMULATION_ACCESSORY_POOL', 'BODY_GOAL_FOCUS', 'FOCUS_ELIGIBLE_PROGRAMS', 'SCHEMA_VERSION', 'MIGRATION_BACKUP_V13_KEY', 'BODYBUILDING_OLD_LAYOUT_V13',
  'MIGRATION_BACKUP_V14_KEY', 'ACCESSORY_APPENDS_OLD_LAYOUT_V14', 'MIGRATION_BACKUP_V15_KEY', 'HYPERTENSION_OLD_LAYOUT_V15'].map(c => extractConst(src, c));
const MIG_FNS = ['canonicalExName', 'exerciseNameIndex', 'canonicalExerciseName', 'slugifyExerciseName', 'exKeyForLocation', 'variantTargetKey',
  'customExStorageKey', 'getCustomExercises', 'getBodyGoalFocusExercises', 'heldSchemaStamp', 'relocateStampedEntries', 'finishUpperDetailMove',
  'finishAccessoryAppendsMove', 'finishWallSquatMove', 'runMigrations'].map(f => extractFunction(src, f));
async function migrate(store, pending = ''){
  const ctx = vm.createContext({ __store: store, __out: null, console });
  await vm.runInContext(`(async ()=>{
    var window = {storage: {
      get: async k => (k in __store ? {key: k, value: __store[k]} : null),
      set: async (k, v) => { __store[k] = String(v); },
      delete: async k => { delete __store[k]; },
      list: async p => ({keys: Object.keys(__store).filter(k => k.startsWith(p))}),
    }};
    var photoMigrationComplete = true, trailingSlotsMovePending = false, variantKeysMovePending = false, lowVariantsMovePending = false, upperDetailMovePending = false,
      accessoryAppendsMovePending = false, wallSquatMovePending = false;
    var activeMartialArt = 'boxing', activeCyclingStyle = 'road', activeWatersportsStyle = 'surfing', activeMedicalStyle = 'diabetes'; // not the moved style, on purpose
    let _exNameIndex = null; var exerciseInfo = {};
    async function photoGet(){ return null; } async function photoPut(){} function dataUrlToBlob(){ return null; }
    ${MIG_TABLES.join('\n')}
    const DAYS_PER_WEEK_ORIGINAL = Object.fromEntries(['bodybuilding', 'strength', 'powerbuilding', 'powerlifting'].map(p => [p, {days: programs[p].days}]));
    ${MIG_FNS.join('\n')}
    await runMigrations(); ${pending} await finishUpperDetailMove(); await finishAccessoryAppendsMove(); await finishWallSquatMove(); __out = wallSquatMovePending; })()`, ctx);
  return ctx.__out;
}
const E = (date, n) => n ? {date, n, sets: [{reps: 12}]} : {date, sets: [{reps: 12}]};
const J = (...e) => JSON.stringify(e);
const fixture = () => ({
  'meta:schemaVersion': '14',
  'custom-ex:medical:hypertension:d2': JSON.stringify([{name: 'Band Row', sets: '2×12'}]),
  'ex:medical:hypertension:d2:3': J(E('2026-10-01', null), E('2026-11-03', 'Band Row')),
  'ex:medical:hypertension:d6:2': J(E('2026-11-04', WS)),
  'ex:medical:hypertension:d2:0': J(E('2026-11-01', 'Bodyweight Squat')),
  'exercise-sub:medical:hypertension:d5:3': 'Wall Sit', 'exercise-sub:medical:hypertension:d5:0': 'Hip Thrust',
});

test('the v15 move: a stamped custom Band Row entry at d2:3 moves to its c- key; unstamped stays; swaps at the new index go; stamp 15', async (assert)=>{
  const s = fixture(), before = fixture();
  assert.strictEqual(await migrate(s), false, 'completed');
  assert.strictEqual(s['meta:schemaVersion'], '15');
  assert.deepStrictEqual(JSON.parse(s['ex:medical:hypertension:d2:c-band-row']).map(e => [e.date, e.n]), [['2026-11-03', 'Band Row']]);
  assert.strictEqual(s['ex:medical:hypertension:d2:3'], J(E('2026-10-01', null)), 'the unstamped entry stays, byte-identical');
  assert.strictEqual(s['ex:medical:hypertension:d6:2'], before['ex:medical:hypertension:d6:2'], 'a wall squat entry at the wall squat stays');
  assert.strictEqual(s['ex:medical:hypertension:d2:0'], before['ex:medical:hypertension:d2:0']);
  assert.strictEqual(s['exercise-sub:medical:hypertension:d5:3'], undefined, 'a swap stored at the new index goes');
  assert.strictEqual(s['exercise-sub:medical:hypertension:d5:0'], 'Hip Thrust');
  assert.strictEqual(JSON.parse(s['migration-backup-v15'])['ex:medical:hypertension:d2:3'], before['ex:medical:hypertension:d2:3']);
});

test('the v15 move: a second run is a no-op; it waits for the v14 move; init runs it once, after v14', async (assert)=>{
  const s = fixture();
  await migrate(s);
  const once = JSON.stringify(s);
  s['meta:schemaVersion'] = '14';
  await migrate(s);
  assert.strictEqual(JSON.stringify(s), once);
  const w = fixture();
  assert.strictEqual(await migrate(w, 'lowVariantsMovePending = true;'), true, 'still pending behind an earlier move');
  assert.strictEqual(w['ex:medical:hypertension:d2:3'], fixture()['ex:medical:hypertension:d2:3']);
  const init = src.slice(src.indexOf('(async function init(){'));
  const fourteen = init.search(/await finishAccessoryAppendsMove\(\);/), fifteen = init.search(/await finishWallSquatMove\(\);/);
  assert.ok(fourteen > 0 && fifteen > fourteen);
  assert.strictEqual((init.match(/await finishWallSquatMove\(\);/g) || []).length, 1);
});

run();
