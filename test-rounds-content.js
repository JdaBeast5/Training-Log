'use strict';
// v3.751 (BL-103): yoga and mobility run as flows. Content only: the flow days
// of Vinyasa & Flow, Hot and Partner Yoga, and Mobility's Full Body Flow, in
// the built-in tables and every day-count variant copy of the same day, carry
// group: {kind:'flow', size, roundRest:30} on their first grouped pose; the
// trailing multipliers are rewritten leading ("5 breaths ×3" -> "3×5 breaths",
// "5 breaths/side" -> "1×5 breaths/side"). No pose added, removed or moved; no
// dose changed. BL-104 to BL-106 extend this suite.
//
// BEFORE is every matched day block as v3.750 wrote it ([name, sets] in
// order), grouped by day kind, in file order.
//
// Real: programs, YOGA_STYLES, PROGRAM_DAY_COUNT_VARIANTS, exerciseGroups,
// parseSetCount, slotIdOf (with slugifyExerciseName).
//
// Sabotage: move Savasana into a group and criterion 1 fails on d6; reorder a
// pose and criterion 3 fails.
const { readIndexSource, extractFunction, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-rounds-content.js');
const src = readIndexSource();
const BEFORE = {"mobility-d5": [[["Sun Salutation Flow", "3 rounds"], ["Deep Squat Hold", "3\u00d730-45s"], ["Couch Stretch", "2\u00d745s/side"], ["Spinal Wave", "2\u00d78"]], [["Sun Salutation Flow", "3 rounds"], ["Deep Squat Hold", "3\u00d730-45s"], ["Couch Stretch", "2\u00d745s/side"], ["Spinal Wave", "2\u00d78"]], [["Sun Salutation Flow", "3 rounds"], ["Deep Squat Hold", "3\u00d730-45s"], ["Couch Stretch", "2\u00d745s/side"], ["Spinal Wave", "2\u00d78"]], [["Sun Salutation Flow", "3 rounds"], ["Deep Squat Hold", "3\u00d730-45s"], ["Couch Stretch", "2\u00d745s/side"], ["Spinal Wave", "2\u00d78"]], [["Sun Salutation Flow", "3 rounds"], ["Deep Squat Hold", "3\u00d730-45s"], ["Couch Stretch", "2\u00d745s/side"], ["Spinal Wave", "2\u00d78"]]], "vinyasa-d1": [[["Sun Salutation Flow", "5 rounds"], ["Downward Dog", "5 breaths \u00d73"], ["Warrior II", "5 breaths/side \u00d72"], ["Triangle Pose", "5 breaths/side"], ["Chaturanga", "3\u00d75"]], [["Sun Salutation Flow", "6 rounds"], ["Downward Dog", "6 breaths \u00d73"], ["Warrior II", "6 breaths/side \u00d72"], ["Triangle Pose", "6 breaths/side"], ["Chaturanga", "3\u00d76"]], [["Sun Salutation Flow", "5 rounds"], ["Downward Dog", "5 breaths \u00d73"], ["Warrior II", "5 breaths/side \u00d72"], ["Triangle Pose", "5 breaths/side"], ["Chaturanga", "3\u00d75"]], [["Sun Salutation Flow", "5 rounds"], ["Downward Dog", "5 breaths \u00d73"], ["Warrior II", "5 breaths/side \u00d72"], ["Triangle Pose", "5 breaths/side"], ["Chaturanga", "3\u00d75"]], [["Sun Salutation Flow", "5 rounds"], ["Downward Dog", "5 breaths \u00d73"], ["Warrior II", "5 breaths/side \u00d72"], ["Triangle Pose", "5 breaths/side"], ["Chaturanga", "3\u00d75"]], [["Sun Salutation Flow", "5 rounds"], ["Downward Dog", "5 breaths \u00d73"], ["Warrior II", "5 breaths/side \u00d72"], ["Triangle Pose", "5 breaths/side"], ["Chaturanga", "3\u00d75"]], [["Sun Salutation Flow", "5 rounds"], ["Downward Dog", "5 breaths \u00d73"], ["Warrior II", "5 breaths/side \u00d72"], ["Triangle Pose", "5 breaths/side"], ["Chaturanga", "3\u00d75"]], [["Sun Salutation Flow", "6 rounds"], ["Downward Dog", "6 breaths \u00d73"], ["Warrior II", "6 breaths/side \u00d72"], ["Triangle Pose", "6 breaths/side"], ["Chaturanga", "3\u00d76"]], [["Sun Salutation Flow", "6 rounds"], ["Downward Dog", "6 breaths \u00d73"], ["Warrior II", "6 breaths/side \u00d72"], ["Triangle Pose", "6 breaths/side"], ["Chaturanga", "3\u00d76"]], [["Sun Salutation Flow", "6 rounds"], ["Downward Dog", "6 breaths \u00d73"], ["Warrior II", "6 breaths/side \u00d72"], ["Triangle Pose", "6 breaths/side"], ["Chaturanga", "3\u00d76"]], [["Sun Salutation Flow", "6 rounds"], ["Downward Dog", "6 breaths \u00d73"], ["Warrior II", "6 breaths/side \u00d72"], ["Triangle Pose", "6 breaths/side"], ["Chaturanga", "3\u00d76"]], [["Sun Salutation Flow", "6 rounds"], ["Downward Dog", "6 breaths \u00d73"], ["Warrior II", "6 breaths/side \u00d72"], ["Triangle Pose", "6 breaths/side"], ["Chaturanga", "3\u00d76"]]], "power-d2": [[["Chair Pose", "3\u00d78 breaths"], ["Plank", "3\u00d730-45s"], ["Warrior II", "3\u00d78 breaths/side"], ["Side Plank", "2\u00d720s/side"], ["Boat Pose", "3\u00d720-30s"]], [["Chair Pose", "3\u00d710 breaths"], ["Plank", "3\u00d745s"], ["Warrior II", "3\u00d710 breaths/side"], ["Side Plank", "2\u00d730s/side"], ["Boat Pose", "3\u00d730s"]], [["Chair Pose", "3\u00d78 breaths"], ["Plank", "3\u00d730-45s"], ["Warrior II", "3\u00d78 breaths/side"], ["Side Plank", "2\u00d720s/side"], ["Boat Pose", "3\u00d720-30s"]], [["Chair Pose", "3\u00d78 breaths"], ["Plank", "3\u00d730-45s"], ["Warrior II", "3\u00d78 breaths/side"], ["Side Plank", "2\u00d720s/side"], ["Boat Pose", "3\u00d720-30s"]], [["Chair Pose", "3\u00d78 breaths"], ["Plank", "3\u00d730-45s"], ["Warrior II", "3\u00d78 breaths/side"], ["Side Plank", "2\u00d720s/side"], ["Boat Pose", "3\u00d720-30s"]], [["Chair Pose", "3\u00d78 breaths"], ["Plank", "3\u00d730-45s"], ["Warrior II", "3\u00d78 breaths/side"], ["Side Plank", "2\u00d720s/side"], ["Boat Pose", "3\u00d720-30s"]], [["Chair Pose", "3\u00d78 breaths"], ["Plank", "3\u00d730-45s"], ["Warrior II", "3\u00d78 breaths/side"], ["Side Plank", "2\u00d720s/side"], ["Boat Pose", "3\u00d720-30s"]], [["Chair Pose", "3\u00d710 breaths"], ["Plank", "3\u00d745s"], ["Warrior II", "3\u00d710 breaths/side"], ["Side Plank", "2\u00d730s/side"], ["Boat Pose", "3\u00d730s"]], [["Chair Pose", "3\u00d710 breaths"], ["Plank", "3\u00d745s"], ["Warrior II", "3\u00d710 breaths/side"], ["Side Plank", "2\u00d730s/side"], ["Boat Pose", "3\u00d730s"]], [["Chair Pose", "3\u00d710 breaths"], ["Plank", "3\u00d745s"], ["Warrior II", "3\u00d710 breaths/side"], ["Side Plank", "2\u00d730s/side"], ["Boat Pose", "3\u00d730s"]], [["Chair Pose", "3\u00d710 breaths"], ["Plank", "3\u00d745s"], ["Warrior II", "3\u00d710 breaths/side"], ["Side Plank", "2\u00d730s/side"], ["Boat Pose", "3\u00d730s"]], [["Chair Pose", "3\u00d710 breaths"], ["Plank", "3\u00d745s"], ["Warrior II", "3\u00d710 breaths/side"], ["Side Plank", "2\u00d730s/side"], ["Boat Pose", "3\u00d730s"]]], "hatha-d4": [[["Tree Pose", "3\u00d720-30s/side"], ["Triangle Pose", "3\u00d730s/side"], ["Warrior II", "3\u00d730s/side"], ["Bridge Hold", "3\u00d720-30s"], ["Seated Forward Fold", "3\u00d745s"]], [["Tree Pose", "3\u00d730s/side"], ["Triangle Pose", "3\u00d740s/side"], ["Warrior II", "3\u00d740s/side"], ["Bridge Hold", "3\u00d730s"], ["Seated Forward Fold", "3\u00d760s"]], [["Tree Pose", "3\u00d720-30s/side"], ["Triangle Pose", "3\u00d730s/side"], ["Warrior II", "3\u00d730s/side"], ["Bridge Hold", "3\u00d720-30s"], ["Seated Forward Fold", "3\u00d745s"]], [["Tree Pose", "3\u00d720-30s/side"], ["Triangle Pose", "3\u00d730s/side"], ["Warrior II", "3\u00d730s/side"], ["Bridge Hold", "3\u00d720-30s"], ["Seated Forward Fold", "3\u00d745s"]], [["Tree Pose", "3\u00d720-30s/side"], ["Triangle Pose", "3\u00d730s/side"], ["Warrior II", "3\u00d730s/side"], ["Bridge Hold", "3\u00d720-30s"], ["Seated Forward Fold", "3\u00d745s"]], [["Tree Pose", "3\u00d730s/side"], ["Triangle Pose", "3\u00d740s/side"], ["Warrior II", "3\u00d740s/side"], ["Bridge Hold", "3\u00d730s"], ["Seated Forward Fold", "3\u00d760s"]], [["Tree Pose", "3\u00d730s/side"], ["Triangle Pose", "3\u00d740s/side"], ["Warrior II", "3\u00d740s/side"], ["Bridge Hold", "3\u00d730s"], ["Seated Forward Fold", "3\u00d760s"]], [["Tree Pose", "3\u00d730s/side"], ["Triangle Pose", "3\u00d740s/side"], ["Warrior II", "3\u00d740s/side"], ["Bridge Hold", "3\u00d730s"], ["Seated Forward Fold", "3\u00d760s"]]], "yin-d5": [[["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]], [["Pigeon Pose", "2\u00d790s/side"], ["Butterfly Pose", "2\u00d790s"], ["Sphinx Pose", "2\u00d790s"], ["Seated Forward Fold", "2\u00d790s"], ["Child's Pose Breathing", "2\u00d790s"]]], "partner-d1": [[["Seated Back-to-Back Breathing", "2\u00d72 min"], ["Partner Seated Forward Fold (Row)", "3\u00d730s"], ["Double Tree Pose (Hands Joined)", "2\u00d730s/side"], ["Partner Twist (Seated, Facing)", "2\u00d730s/side"]], [["Seated Back-to-Back Breathing", "2\u00d72 min"], ["Partner Seated Forward Fold (Row)", "3\u00d730s"], ["Double Tree Pose (Hands Joined)", "2\u00d730s/side"], ["Partner Twist (Seated, Facing)", "2\u00d730s/side"]], [["Seated Back-to-Back Breathing", "2\u00d72 min"], ["Partner Seated Forward Fold (Row)", "3\u00d730s"], ["Double Tree Pose (Hands Joined)", "2\u00d730s/side"], ["Partner Twist (Seated, Facing)", "2\u00d730s/side"]], [["Seated Back-to-Back Breathing", "2\u00d72 min"], ["Partner Seated Forward Fold (Row)", "3\u00d730s"], ["Double Tree Pose (Hands Joined)", "2\u00d730s/side"], ["Partner Twist (Seated, Facing)", "2\u00d730s/side"]], [["Seated Back-to-Back Breathing", "2\u00d72 min"], ["Partner Seated Forward Fold (Row)", "3\u00d730s"], ["Double Tree Pose (Hands Joined)", "2\u00d730s/side"], ["Partner Twist (Seated, Facing)", "2\u00d730s/side"]], [["Seated Back-to-Back Breathing", "2\u00d72 min"], ["Partner Seated Forward Fold (Row)", "3\u00d730s"], ["Double Tree Pose (Hands Joined)", "2\u00d730s/side"], ["Partner Twist (Seated, Facing)", "2\u00d730s/side"]]], "partner-d2": [[["Partner Boat Pose (Feet-to-Feet)", "3\u00d720-30s"], ["Partner Plank (Facing, Hand-to-Wrist)", "3\u00d720-30s"], ["Partner Chair Pose (Back-to-Back)", "3\u00d720-30s"], ["Standing Counterbalance Lean", "2\u00d720s"]], [["Partner Boat Pose (Feet-to-Feet)", "3\u00d720-30s"], ["Partner Plank (Facing, Hand-to-Wrist)", "3\u00d720-30s"], ["Partner Chair Pose (Back-to-Back)", "3\u00d720-30s"], ["Standing Counterbalance Lean", "2\u00d720s"]], [["Partner Boat Pose (Feet-to-Feet)", "3\u00d720-30s"], ["Partner Plank (Facing, Hand-to-Wrist)", "3\u00d720-30s"], ["Partner Chair Pose (Back-to-Back)", "3\u00d720-30s"], ["Standing Counterbalance Lean", "2\u00d720s"]], [["Partner Boat Pose (Feet-to-Feet)", "3\u00d720-30s"], ["Partner Plank (Facing, Hand-to-Wrist)", "3\u00d720-30s"], ["Partner Chair Pose (Back-to-Back)", "3\u00d720-30s"], ["Standing Counterbalance Lean", "2\u00d720s"]], [["Partner Boat Pose (Feet-to-Feet)", "3\u00d720-30s"], ["Partner Plank (Facing, Hand-to-Wrist)", "3\u00d720-30s"], ["Partner Chair Pose (Back-to-Back)", "3\u00d720-30s"], ["Standing Counterbalance Lean", "2\u00d720s"]], [["Partner Boat Pose (Feet-to-Feet)", "3\u00d720-30s"], ["Partner Plank (Facing, Hand-to-Wrist)", "3\u00d720-30s"], ["Partner Chair Pose (Back-to-Back)", "3\u00d720-30s"], ["Standing Counterbalance Lean", "2\u00d720s"]]], "partner-d4": [[["Assisted Seated Forward Fold", "2\u00d745s/partner"], ["Assisted Pigeon Pose (Gentle Press)", "2\u00d745s/side/partner"], ["Partner Spinal Twist (Assisted)", "2\u00d730s/side/partner"], ["Assisted Shoulder Opener", "2\u00d730s/partner"]], [["Assisted Seated Forward Fold", "2\u00d745s/partner"], ["Assisted Pigeon Pose (Gentle Press)", "2\u00d745s/side/partner"], ["Partner Spinal Twist (Assisted)", "2\u00d730s/side/partner"], ["Assisted Shoulder Opener", "2\u00d730s/partner"]], [["Assisted Seated Forward Fold", "2\u00d745s/partner"], ["Assisted Pigeon Pose (Gentle Press)", "2\u00d745s/side/partner"], ["Partner Spinal Twist (Assisted)", "2\u00d730s/side/partner"], ["Assisted Shoulder Opener", "2\u00d730s/partner"]], [["Assisted Seated Forward Fold", "2\u00d745s/partner"], ["Assisted Pigeon Pose (Gentle Press)", "2\u00d745s/side/partner"], ["Partner Spinal Twist (Assisted)", "2\u00d730s/side/partner"], ["Assisted Shoulder Opener", "2\u00d730s/partner"]]], "partner-d5": [[["Double Downward Dog (Stacked)", "3\u00d720-30s"], ["Partner Warrior II Flow (Mirrored)", "3\u00d76 breaths/side"], ["Partner Tree Pose (Hand-Assisted)", "2\u00d730s/side"], ["Synchronized Sun Salutation", "4 rounds"]], [["Double Downward Dog (Stacked)", "3\u00d720-30s"], ["Partner Warrior II Flow (Mirrored)", "3\u00d76 breaths/side"], ["Partner Tree Pose (Hand-Assisted)", "2\u00d730s/side"], ["Synchronized Sun Salutation", "4 rounds"]], [["Double Downward Dog (Stacked)", "3\u00d720-30s"], ["Partner Warrior II Flow (Mirrored)", "3\u00d76 breaths/side"], ["Partner Tree Pose (Hand-Assisted)", "2\u00d730s/side"], ["Synchronized Sun Salutation", "4 rounds"]], [["Double Downward Dog (Stacked)", "3\u00d720-30s"], ["Partner Warrior II Flow (Mirrored)", "3\u00d76 breaths/side"], ["Partner Tree Pose (Hand-Assisted)", "2\u00d730s/side"], ["Synchronized Sun Salutation", "4 rounds"]]]};
const CHUNKS = [...['programs', 'YOGA_STYLES', 'PROGRAM_DAY_COUNT_VARIANTS', 'ROUND_GROUP_KINDS'].map(n => extractConst(src, n)),
  ...['exerciseGroups', 'parseSetCount', 'slotIdOf', 'slugifyExerciseName'].map(f => extractFunction(src, f))];
const sbx = body => runSandbox(CHUNKS, body)[0];
// Every day in the built-in tables and the variants: [where, day id, exercises].
const ALL_DAYS = `(() => { const out = [];
  const add = (where, days) => Object.entries(days || {}).forEach(([id, d]) => { if(d && Array.isArray(d.exercises)) out.push([where, id, d.exercises]); });
  Object.entries(programs).forEach(([k, p]) => add(k, p.days));
  Object.entries(YOGA_STYLES).forEach(([k, p]) => add('yoga:' + k, p.days));
  const walk = (where, v) => { if(!v || typeof v !== 'object') return; if(v.days) add(where, v.days); else Object.entries(v).forEach(([k, sub]) => walk(where + ':' + k, sub)); };
  Object.entries(PROGRAM_DAY_COUNT_VARIANTS).forEach(([k, v]) => walk('variant:' + k, v));
  return out; })()`;
const groupsOf = (where, id) => sbx(`const d = ${ALL_DAYS}.find(([w, i]) => w === ${JSON.stringify(where)} && i === ${JSON.stringify(id)});
  __capture.push(exerciseGroups(d[2]).map(g => [g.kind, g.start, g.size, g.rounds, g.roundRest, g.itemRest]));`);
// A dose as one comparable string: "3×5 breaths" and "5 breaths ×3" read the same.
const dose = sets => {
  let m = /^(\d+) breaths(\/side)?(?: ×(\d+))?$/.exec(sets);
  if(m) return (m[3] || '1') + '×' + m[1] + ' breaths' + (m[2] || '');
  return sets;
};

test('criterion 1: exerciseGroups returns exactly the listed flows; the three d6 days have none', (assert)=>{
  const want = {
    'yoga:flow d1': [['flow', 1, 4, 3, 30, 0]], 'yoga:hot d1': [['flow', 1, 4, 3, 30, 0]],
    'yoga:flow d2': [['flow', 0, 5, 3, 30, 0]], 'yoga:hot d2': [['flow', 0, 5, 3, 30, 0]],
    'yoga:flow d4': [['flow', 0, 5, 3, 30, 0]], 'yoga:hot d4': [['flow', 0, 5, 3, 30, 0]],
    'yoga:flow d5': [['flow', 0, 5, 2, 30, 0]], 'yoga:hot d5': [['flow', 0, 5, 2, 30, 0]],
    'yoga:couples d1': [['flow', 1, 3, 3, 30, 0]], 'yoga:couples d2': [['flow', 0, 4, 3, 30, 0]],
    'yoga:couples d4': [['flow', 0, 4, 2, 30, 0]], 'yoga:couples d5': [['flow', 0, 3, 3, 30, 0]],
    'mobility d5': [['flow', 1, 3, 3, 30, 0]],
    'yoga:flow d6': [], 'yoga:hot d6': [], 'yoga:couples d6': [],
  };
  for(const [k, g] of Object.entries(want)){ const [w, id] = k.split(' '); assert.deepStrictEqual(groupsOf(w, id), g, k); }
});

test('criterion 2: doses kept: every matched day block holds, pose by pose, the same dose as v3.750', (assert)=>{
  const now = sbx(`const out = {};
    for(const [, , ex] of ${ALL_DAYS}) if(ex.some(e => e.group)){ const k = ex.map(e => e.name).join('|'); (out[k] = out[k] || []).push(ex.map(e => [e.name, e.sets])); }
    __capture.push(out);`);
  let blocks = 0;
  const fmt = arr => arr.map(b => b.map(([n, s]) => n + ' ' + dose(s)).join('; ')).sort();
  for(const [kind, list] of Object.entries(BEFORE)){
    const after = now[list[0].map(([n]) => n).join('|')] || [];
    assert.deepStrictEqual(fmt(after), fmt(list), kind);
    blocks += list.length;
  }
  assert.strictEqual(blocks, 65, 'anchor: 65 day blocks');
  assert.strictEqual(dose('5 breaths ×3'), dose('3×5 breaths'));
  assert.strictEqual(dose('5 breaths/side'), dose('1×5 breaths/side'));
});

test('criterion 3: history kept: every pose keeps its position and slotIdOf on the matched days', (assert)=>{
  const r = sbx(`const before = ${JSON.stringify(BEFORE)}; const days = ${ALL_DAYS}; const bad = [];
    // Each before block needs its own day with the same poses in the same slots (as many days as blocks).
    for(const list of Object.values(before)){
      const same = days.filter(([, , ex]) => ex.length === list[0].length && ex.every((e, i) => e.name === list[0][i][0]));
      if(same.length !== list.length) bad.push(list[0].map(x => x[0]).join(', ') + ': ' + same.length + ' days for ' + list.length + ' blocks');
      for(const [, , ex] of same) ex.forEach((e, i) => { if(slotIdOf(e, i) !== slotIdOf({name: list[0][i][0]}, i)) bad.push(e.name); });
    }
    __capture.push(bad);`);
  assert.deepStrictEqual(r, []);
});

test('criterion 4: every authored flow has roundRest 30 and no itemRest', (assert)=>{
  // v3.752 (BL-104): the flows only (circuits are BL-104's, below).
  const r = sbx(`__capture.push(${ALL_DAYS}.flatMap(([w, id, ex]) => ex.filter(e => e.group && e.group.kind === 'flow').map(e => [w + ' ' + id, e.group])));`);
  assert.strictEqual(r.length, 65, 'anchor: 65 flows');
  for(const [where, g] of r){ assert.strictEqual(g.roundRest, 30, where); assert.ok(!('itemRest' in g), where); assert.strictEqual(g.kind, 'flow', where); }
});


// ---- v3.752 (BL-104): the circuits run in rounds --------------------------------
// Boxing S&C d6, Hyrox d4 and d6, Pilates d2 and d4, Obesity-Modified d5 and
// Diabetes d5 (Walking left after the group), and every variant copy of those
// days (22 blocks), carry group: {kind:'circuit', size, roundRest} on their
// first exercise. BEFORE_104 is those blocks as v3.751 wrote them.
// Sabotage: tag Walking into Diabetes d5's group and criterion 1 fails.
const BEFORE_104 = {"boxing-d6": [[["Burpees", "4\u00d710"], ["Mountain Climbers", "3\u00d720"], ["Side Plank", "3\u00d720-30s/side"], ["Farmer's Carry", "3\u00d730s"]], [["Burpees", "4\u00d710"], ["Mountain Climbers", "3\u00d720"], ["Side Plank", "3\u00d720-30s/side"], ["Farmer's Carry", "3\u00d730s"]], [["Burpees", "4\u00d710"], ["Mountain Climbers", "3\u00d720"], ["Side Plank", "3\u00d720-30s/side"], ["Farmer's Carry", "3\u00d730s"]]], "hyrox-d4": [[["Wall Balls", "5\u00d715"], ["Burpee Broad Jumps", "4\u00d710"], ["Sandbag Lunges", "4\u00d720 (10/leg)"], ["SkiErg Intervals", "6\u00d7250m"]], [["Wall Balls", "5\u00d715"], ["Burpee Broad Jumps", "4\u00d710"], ["Sandbag Lunges", "4\u00d720 (10/leg)"], ["SkiErg Intervals", "6\u00d7250m"]], [["Wall Balls", "5\u00d715"], ["Burpee Broad Jumps", "4\u00d710"], ["Sandbag Lunges", "4\u00d720 (10/leg)"], ["SkiErg Intervals", "6\u00d7250m"]], [["Wall Balls", "5\u00d715"], ["Burpee Broad Jumps", "4\u00d710"], ["Sandbag Lunges", "4\u00d720 (10/leg)"], ["SkiErg Intervals", "6\u00d7250m"]]], "hyrox-d6": [[["Farmers Carry (Heavy)", "4\u00d740m"], ["Sandbag Lunges", "3\u00d720 (10/leg)"], ["Rowing Machine Intervals", "4\u00d7500m"], ["Wall Balls", "3\u00d720"]], [["Farmers Carry (Heavy)", "4\u00d740m"], ["Sandbag Lunges", "3\u00d720 (10/leg)"], ["Rowing Machine Intervals", "4\u00d7500m"], ["Wall Balls", "3\u00d720"]], [["Farmers Carry (Heavy)", "4\u00d740m"], ["Sandbag Lunges", "3\u00d720 (10/leg)"], ["Rowing Machine Intervals", "4\u00d7500m"], ["Wall Balls", "3\u00d720"]]], "pilates-d2": [[["Single Leg Stretch", "2\u00d710/side"], ["Double Leg Stretch", "2\u00d78-10"], ["Criss-Cross", "2\u00d710/side"], ["Spine Stretch Forward", "2\u00d76-8"]], [["Single Leg Stretch", "2\u00d710/side"], ["Double Leg Stretch", "2\u00d78-10"], ["Criss-Cross", "2\u00d710/side"], ["Spine Stretch Forward", "2\u00d76-8"]], [["Single Leg Stretch", "2\u00d710/side"], ["Double Leg Stretch", "2\u00d78-10"], ["Criss-Cross", "2\u00d710/side"], ["Spine Stretch Forward", "2\u00d76-8"]], [["Single Leg Stretch", "2\u00d710/side"], ["Double Leg Stretch", "2\u00d78-10"], ["Criss-Cross", "2\u00d710/side"], ["Spine Stretch Forward", "2\u00d76-8"]], [["Single Leg Stretch", "2\u00d710/side"], ["Double Leg Stretch", "2\u00d78-10"], ["Criss-Cross", "2\u00d710/side"], ["Spine Stretch Forward", "2\u00d76-8"]], [["Single Leg Stretch", "2\u00d710/side"], ["Double Leg Stretch", "2\u00d78-10"], ["Criss-Cross", "2\u00d710/side"], ["Spine Stretch Forward", "2\u00d76-8"]]], "pilates-d4": [[["Rolling Like a Ball", "2\u00d78-10"], ["Single Leg Circles", "2\u00d76/direction/side"], ["Saw", "2\u00d75/side"], ["Plank", "2\u00d730-45s"]], [["Rolling Like a Ball", "2\u00d78-10"], ["Single Leg Circles", "2\u00d76/direction/side"], ["Saw", "2\u00d75/side"], ["Plank", "2\u00d730-45s"]], [["Rolling Like a Ball", "2\u00d78-10"], ["Single Leg Circles", "2\u00d76/direction/side"], ["Saw", "2\u00d75/side"], ["Plank", "2\u00d730-45s"]], [["Rolling Like a Ball", "2\u00d78-10"], ["Single Leg Circles", "2\u00d76/direction/side"], ["Saw", "2\u00d75/side"], ["Plank", "2\u00d730-45s"]]], "obesity-d5": [[["Bodyweight Squat", "2\u00d712"], ["Wall Push-up", "2\u00d712"], ["Seated Cable Row", "2\u00d712"], ["Glute Bridge", "2\u00d712"]]], "diabetes-d5": [[["Bodyweight Squat", "2\u00d712"], ["Wall Push-up", "2\u00d712"], ["Seated Cable Row", "2\u00d712"], ["Walking", "10 min"]]]};
const MED = [extractConst(src, 'MEDICAL_STYLES'), extractConst(src, 'GROUP_EXTRA_ROUNDS'), ...['groupProgression', 'suggestRepProgression', 'parseTopRep'].map(f => extractFunction(src, f)),
  "var selectedLogDate = '2026-12-07'; var exerciseInfo = {};"];
const med = body => runSandbox([...CHUNKS, ...MED], body)[0];

test('BL-104 criterion 1: exerciseGroups returns exactly the circuits', (assert)=>{
  const want = {
    'boxingsc d6': [['circuit', 0, 4, 4, 90, 0]], 'hyrox d4': [['circuit', 0, 4, 6, 90, 0]], 'hyrox d6': [['circuit', 0, 4, 4, 90, 0]],
    'pilates d2': [['circuit', 0, 4, 2, 60, 0]], 'pilates d4': [['circuit', 0, 4, 2, 60, 0]],
  };
  for(const [k, g] of Object.entries(want)){ const [w, id] = k.split(' '); assert.deepStrictEqual(groupsOf(w, id), g, k); }
  const m = med(`__capture.push(['obesity', 'diabetes'].map(k => exerciseGroups(MEDICAL_STYLES[k].days.d5.exercises).map(g => [g.kind, g.start, g.size, g.rounds, g.roundRest, g.itemRest])))`);
  assert.deepStrictEqual(m, [[['circuit', 0, 4, 2, 60, 0]], [['circuit', 0, 3, 2, 60, 0]]], 'Obesity d5 and Diabetes d5 (Walking after the group)');
});

test('BL-104 criterion 2: doses and history keys unchanged on every matched block (22)', (assert)=>{
  const now = med(`const days = ${ALL_DAYS}; Object.entries(MEDICAL_STYLES).forEach(([k, st]) => Object.entries(st.days || {}).forEach(([id, d]) => d && d.exercises && days.push(['medical:' + k, id, d.exercises])));
    const out = {}; for(const [, , ex] of days) if(ex.some(e => e.group && e.group.kind === 'circuit')){ const k = ex.map(e => e.name).join('|'); (out[k] = out[k] || []).push(ex.map(e => [e.name, e.sets])); }
    __capture.push(out);`);
  let blocks = 0;
  const fmt = arr => arr.map(b => b.map(([n, s]) => n + ' ' + s).join('; ')).sort();
  for(const [kind, list] of Object.entries(BEFORE_104)){
    const after = now[list[0].map(([n]) => n).join('|')] || [];
    assert.deepStrictEqual(fmt(after), fmt(list), kind + ': same exercises, same order, same doses');
    blocks += list.length;
  }
  assert.strictEqual(blocks, 22, 'anchor: 22 blocks');
});

test('BL-104 criterion 3: on the medical days a perfect two-session log progresses nothing', (assert)=>{
  const r = med(`const out = [];
    for(const k of ['obesity', 'diabetes']){
      const ex = MEDICAL_STYLES[k].days.d5.exercises, g = exerciseGroups(ex)[0];
      const log = e => ['2026-12-01', '2026-12-04'].map(date => ({date, sets: Array.from({length: parseSetCount(e.sets)}, () => ({reps: parseTopRep(e.sets)}))}));
      out.push(groupProgression(g, ex.slice(g.start, g.start + g.size).map(e => ({ex: e, log: log(e)})), 'medical'));
      out.push(...ex.slice(g.start, g.start + g.size).map(e => suggestRepProgression(log(e), e, 'medical', 'circuit')));
    }
    __capture.push(out);`);
  assert.ok(r.length === 9 && r.every(v => v === null), JSON.stringify(r));
});

test('BL-104 criterion 4: Boxing S&C d6 estimates its work plus 4 × 90 s, less than with a rest after every set', (assert)=>{
  const FNS = ['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'getDefaultRestSeconds', 'parseEstimatedMinutes', 'groupIntoUnits', 'unitMinutes', 'totalMinutesForUnits', 'exerciseWorkMinutes'];
  const info = extractConst(require('fs').readFileSync(require('path').join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
  const r = runSandbox([...CHUNKS, info, ...['EXERCISE_MOVE', 'WARMUP_ELIGIBLE_CATEGORIES', 'NON_REP_UNITS', 'REST_BY_UNIT', 'EXERCISE_TRANSITION_MINUTES', 'WARMUP_RAMP_MINUTES'].map(c => extractConst(src, c)), ...FNS.map(f => extractFunction(src, f))],
    `const ex = programs.boxingsc.days.d6.exercises; const g = exerciseGroups(ex)[0];
     const work = ex.reduce((s, e) => s + exerciseWorkMinutes(e), 0);
     const perSet = ex.map(e => ({name: e.name, sets: e.sets})).reduce((s, e) => s + parseEstimatedMinutes(e, parseSetCount(e.sets)) + EXERCISE_TRANSITION_MINUTES, 0);
     __capture.push({unit: unitMinutes(ex), work, rounds: g.rounds, perSet, label: programs.boxingsc.days.d6.duration});`)[0];
  assert.ok(Math.abs(r.unit - (r.work + 4 * 90 / 60 + 1)) < 1e-9, JSON.stringify(r));
  assert.ok(r.unit < r.perSet, 'the round rest replaces the rest after every set');
  assert.strictEqual(r.label, '~35 min', 'the label is left as written (flagged in the PR)');
});

// ---- v3.753 (BL-105): the Tabata is 8×20s and runs as an interval ----------------
// Jump Rope d5's Tabata and its 4 variant copies: sets '8×20s', group
// {kind:'interval', size:1, work:20, roundRest:10, maxRounds:8}. Nothing else
// on the day changes.
test('BL-105 criteria 1-3: all 5 copies read 8×20s with the interval group; "8 rounds" is gone; one 8-round interval; rest 10 s; same slot', (assert)=>{
  const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  assert.strictEqual((code.match(/\{name:'Jump Rope — Tabata Intervals', sets:'8×20s', noWeight:true, group:\{kind:'interval', size:1, work:20, roundRest:10, maxRounds:8\}\}/g) || []).length, 5);
  assert.strictEqual((code.match(/name:'Jump Rope — Tabata Intervals', sets:'8 rounds'/g) || []).length, 0);
  const FN = ['prescriptionCount', 'getRepRangeTier', 'restUnitKind', 'cardioRestKind', 'getDefaultRestSeconds', 'getSetFieldUnit', 'isDistanceUnit', 'setUnitCountsReps', 'setFieldLabel' /* v3.826 (BL-145) */];
  const info = extractConst(require('fs').readFileSync(require('path').join(__dirname, 'content-exercises.js'), 'utf8'), 'exerciseInfo');
  const r = runSandbox([...CHUNKS, info, ...['EXERCISE_MOVE', 'NON_REP_UNITS', 'REST_BY_UNIT'].map(c => extractConst(src, c)), ...FN.map(f => extractFunction(src, f))],
    `const d = programs.jumprope.days.d5.exercises, i = d.findIndex(e => e.name === 'Jump Rope — Tabata Intervals'), ex = d[i];
     __capture.push({i, count: parseSetCount(ex.sets), unit: getSetFieldUnit(ex.sets), rest: getDefaultRestSeconds(ex),
       groups: exerciseGroups(d).map(g => [g.kind, g.start, g.size, g.rounds, g.roundRest, g.work, g.maxRounds]), slot: slotIdOf(ex, i), slotOld: slotIdOf({name: ex.name, sets: '8 rounds'}, i)});`)[0];
  assert.strictEqual(r.count, 8);
  assert.strictEqual(r.unit, 'sec');
  assert.strictEqual(r.rest, 10);
  assert.deepStrictEqual(r.groups, [['interval', r.i, 1, 8, 10, 20, 8]]);
  assert.strictEqual(r.slot, r.slotOld, 'same history key');
});

// ---- v3.754 (BL-106): rehab, prenatal, postpartum and Senior sequences -----------
// Postpartum d1 (breath and pelvic floor, 30 s), Prenatal d5 (three moves,
// 60 s; the pelvic-floor breath after), Senior d2 and d6 (five moves, 60 s),
// and their variant copies (11 blocks): group {kind:'rehab', ...}. They never
// add rounds (BL-102's cap). BEFORE_106 is those blocks as v3.753 wrote them.
const BEFORE_106 = {"senior-d2": [[["Single-Leg Balance", "3\u00d720-30s/side"], ["Heel-to-Toe Walk", "3\u00d710 steps"], ["Clamshell", "2\u00d712-15/side"], ["Bird Dog", "2\u00d78-10/side"], ["Ankle Circles", "2\u00d710/direction"]], [["Single-Leg Balance", "3\u00d720-30s/side"], ["Heel-to-Toe Walk", "3\u00d710 steps"], ["Clamshell", "2\u00d712-15/side"], ["Bird Dog", "2\u00d78-10/side"], ["Ankle Circles", "2\u00d710/direction"]], [["Single-Leg Balance", "3\u00d720-30s/side"], ["Heel-to-Toe Walk", "3\u00d710 steps"], ["Clamshell", "2\u00d712-15/side"], ["Bird Dog", "2\u00d78-10/side"], ["Ankle Circles", "2\u00d710/direction"]], [["Single-Leg Balance", "3\u00d720-30s/side"], ["Heel-to-Toe Walk", "3\u00d710 steps"], ["Clamshell", "2\u00d712-15/side"], ["Bird Dog", "2\u00d78-10/side"], ["Ankle Circles", "2\u00d710/direction"]], [["Single-Leg Balance", "3\u00d720-30s/side"], ["Heel-to-Toe Walk", "3\u00d710 steps"], ["Clamshell", "2\u00d712-15/side"], ["Bird Dog", "2\u00d78-10/side"], ["Ankle Circles", "2\u00d710/direction"]], [["Single-Leg Balance", "3\u00d720-30s/side"], ["Heel-to-Toe Walk", "3\u00d710 steps"], ["Clamshell", "2\u00d712-15/side"], ["Bird Dog", "2\u00d78-10/side"], ["Ankle Circles", "2\u00d710/direction"]]], "senior-d6": [[["Heel-to-Toe Walk", "2\u00d710 steps"], ["Cat-Cow Mobility", "2\u00d78-10"], ["Hip CARs", "2\u00d75/direction"], ["Marching in Place", "2\u00d730-45s"], ["Plank", "2\u00d715-20s"]], [["Heel-to-Toe Walk", "2\u00d710 steps"], ["Cat-Cow Mobility", "2\u00d78-10"], ["Hip CARs", "2\u00d75/direction"], ["Marching in Place", "2\u00d730-45s"], ["Plank", "2\u00d715-20s"]], [["Heel-to-Toe Walk", "2\u00d710 steps"], ["Cat-Cow Mobility", "2\u00d78-10"], ["Hip CARs", "2\u00d75/direction"], ["Marching in Place", "2\u00d730-45s"], ["Plank", "2\u00d715-20s"]]], "prenatal-d5": [[["Sit-to-Stand", "2\u00d78-10"], ["Bird Dog", "2\u00d78-10/side"], ["Clamshell", "2\u00d712-15/side"], ["Pelvic Floor Connection Breath", "3\u00d710"]]], "postpartum-d1": [[["Diaphragmatic Breathing", "3\u00d710 breaths"], ["Pelvic Floor Connection Breath", "3\u00d710"], ["Pelvic Tilt", "2\u00d710-12"], ["Bird Dog", "2\u00d76-8/side"], ["Dead Bug", "2\u00d76-8/side"]]]};
test('BL-106 criteria 1-3: the sequences, unchanged doses and keys, no progression, and "Sequence" (never "Circuit") on their tag', (assert)=>{
  const r = med(`const out = {};
    const g = d => exerciseGroups(d.exercises).map(x => [x.kind, x.start, x.size, x.rounds, x.roundRest]);
    out.postpartum = g(MEDICAL_STYLES.postpartum.days.d1); out.prenatal = g(MEDICAL_STYLES.prenatal.days.d5);
    out.senior2 = g(programs.senior.days.d2); out.senior6 = g(programs.senior.days.d6);
    const perfect = e => ['2026-12-01', '2026-12-04'].map(date => ({date, sets: Array.from({length: parseSetCount(e.sets)}, () => ({reps: 99}))}));
    out.prog = [[MEDICAL_STYLES.postpartum.days.d1, 'medical'], [MEDICAL_STYLES.prenatal.days.d5, 'medical'], [programs.senior.days.d2, 'senior'], [programs.senior.days.d6, 'senior'], [programs.senior.days.d2, 'bodyweight']]
      .map(([d, p]) => { const x = exerciseGroups(d.exercises)[0]; return groupProgression(x, d.exercises.slice(x.start, x.start + x.size).map(e => ({ex: e, log: perfect(e)})), p); });
    __capture.push(out);`);
  assert.deepStrictEqual(r.postpartum, [['rehab', 0, 2, 3, 30]]);
  assert.deepStrictEqual(r.prenatal, [['rehab', 0, 3, 2, 60]], 'the pelvic-floor breath stays after it');
  assert.deepStrictEqual(r.senior2, [['rehab', 0, 5, 3, 60]]);
  assert.deepStrictEqual(r.senior6, [['rehab', 0, 5, 2, 60]]);
  assert.deepStrictEqual(r.prog, [null, null, null, null, null], 'never, on any program (rehab kind)');
  const tags = runSandbox([extractConst(src, 'ROUND_GROUP_LABELS'), extractFunction(src, 'roundGroupTagText')],
    `__capture.push([roundGroupTagText({kind:'rehab', rounds:3, roundRest:30}), roundGroupTagText({kind:'rehab', rounds:2, roundRest:60})]);`)[0];
  assert.deepStrictEqual(tags, ['Sequence · 3 rounds · 30 s rest after each round', 'Sequence · 2 rounds · 1 min rest after each round']);
  assert.ok(!tags.some(t => /Circuit/.test(t)));
  const now = med(`const days = ${ALL_DAYS}; Object.entries(MEDICAL_STYLES).forEach(([k, st]) => Object.entries(st.days || {}).forEach(([id, d]) => d && d.exercises && days.push(['medical:' + k, id, d.exercises])));
    const out = {}; for(const [, , ex] of days) if(ex.some(e => e.group && e.group.kind === 'rehab')){ const k = ex.map(e => e.name).join('|'); (out[k] = out[k] || []).push(ex.map(e => [e.name, e.sets])); }
    __capture.push(out);`);
  let blocks = 0;
  const fmt = arr => arr.map(b => b.map(([n, s]) => n + ' ' + s).join('; ')).sort();
  for(const [kind, list] of Object.entries(BEFORE_106)){ assert.deepStrictEqual(fmt(now[list[0].map(([n]) => n).join('|')] || []), fmt(list), kind); blocks += list.length; }
  assert.strictEqual(blocks, 11, 'anchor: 11 blocks');
});

run();
