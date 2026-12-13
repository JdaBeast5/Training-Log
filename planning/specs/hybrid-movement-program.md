# Hybrid Movement (`programs.hybrid`): draft program (2026-12-13)

Planning draft only; nothing in `index.html` was changed. The shape copies `programs.bodyweight` and `programs.boxingsc`. The program and its day-count variants follow the house rules: every count from 1 to 7 resolves to 7 slots, and the 7-day plan has the same training days as the 6-day plan (`test-configurable-training-days.js`).

**Name:** the working label is "Hybrid Movement" (key `hybrid`). The owner picks the final name; see `fit-check.md` §3.

**Evidence keys** are in `research.md` §4 and `planning/program-audit.md`. In-app text names studies, never coaches or brands.

---

## 1. Design in one screen

- **Every day runs in the same order** [SCH22][PRAC]:
  1. prep (a mobility drill, 2-3 min);
  2. skill or power (jumps, swings, cleans, handstand, L-sit), while fresh;
  3. full-range strength (kettlebell and calisthenics, 6-15 reps, 1-3 RIR);
  4. loaded mobility (Cossack Squat, Jefferson Curl), slow, with no automatic load;
  5. a finisher in rounds (BL-101's `circuit`, 60 s after each round, 6-10 min).
- **Dose at 4 days a week:**
  - **Hypertrophy work:** 10-13 direct working sets a week per pattern (squat, hinge, push, pull), each pattern trained at least twice [PEL][FREQ19][ACSM26].
  - **Jumps:** 40-60 foot contacts a week in 2 sessions [RC23][VIL09].
  - **Ballistics:** swings on 2 days.
- **Effort, rest and the deload come from the engine:**
  - effort uses the existing RIR labels ("1-3 RIR" for loaded lifts, "3+ RIR · fast" for jumps and ballistics);
  - rest uses the derived defaults (§5);
  - the deload is the existing week-5 cut to 55% of sets.
- **Out of the accumulation and goal-volume modifiers.** Not in `VOLUME_MODIFIER_PROGRAMS`: no extra sets in weeks 2-4. Sessions stay under about 60 min, and finishers already progress by adding rounds.
- **Not focus-eligible in v1.** Not in `FOCUS_ELIGIBLE_PROGRAMS`: the body-goal bonus rows include gym moves. That's a follow-up, after a kettlebell focus pool exists.

---

## 2. Equipment tiers

The app has no per-program equipment switch, so the tiers work the way Bodyweight's do (BL-111): the **written plan is the minimal tier**, and the other tiers are **swaps in this program's own swap list** (BL-133).

| Tier | Kit | How it shows |
|---|---|---|
| **1. Minimal (written)** | 1-2 kettlebells (ideally a lighter one for presses and get-ups and a heavier one for swings and squats), one plate (5-10 kg / 10-25 lb), a sturdy chair or box, a table for rows, about 3 m of floor | The plan as written. The plate is a heel wedge for goblet squats, the handles for deficit push-ups, a platform for Jefferson curls, and a carry implement. |
| **1b. Two matching bells** | 2 kettlebells of the same size | Swaps: Goblet Squat → Double Kettlebell Front Squat. Farmer's Carry uses both bells. |
| **2. A bar or rings** | A pull-up bar or rings | Swaps: Table Row → Pull-ups (or assisted) or Inverted Row; Kettlebell Row → Chin-up; Pike Push-up → Dip (Bar/Ring); Tuck L-sit Hold → Hanging Leg Raise. The pull-up ladder (Negative Pull-up) applies. |
| **3. Dumbbells or a gym** | Dumbbells, barbell, cables | Swaps: Goblet Squat → Front Squat; Kettlebell Overhead Press → DB Shoulder Press; Kettlebell Row → Chest-Supported Row; Kettlebell Curl → DB Curl; Kettlebell Clean → Power Clean. A dumbbell held by one end works for swings, and the cue says so. |

**Starting bells (cue text, practice [PRAC]):** most lifters start at 8-12 kg for presses and get-ups, and 12-24 kg for swings, squats and rows. The rule is the one the app already uses: pick a bell that leaves about 3 reps in reserve at the top of the range in week 1.

---

## 3. The program object (default = the 4-day plan)

```js
  // v3.8xx (BL-131): Hybrid Movement. Kettlebell, calisthenics and full-range strength
  // on minimal kit. Every day: prep -> skill or power -> full-range strength -> loaded
  // mobility -> a finisher in rounds. Loaded ROM work improves flexibility about as much
  // as stretching [ALI23]; full range beats partial range for lower-body growth [PAL21][KUBO19];
  // power before strength and cardio away from lifting keeps jumps sharp [SCH22]; swings
  // build strength and jump height [LAK12] (kettlebell evidence is thin overall [MEI19]).
  // About 10-13 working sets a week per pattern, each pattern twice or more [PEL][FREQ19].
  // Jumps: 40-60 contacts a week [RC23]. Not in VOLUME_MODIFIER_PROGRAMS or
  // FOCUS_ELIGIBLE_PROGRAMS (see planning). New key: no stored-data change.
  hybrid: {
    label: 'Hybrid Movement',
    short: 'Kettlebell, calisthenics and full-range strength. One or two kettlebells, a plate and a chair; a bar helps.',
    overview: 'Strength you can use: every session starts with jumps, swings or a bodyweight skill while you\'re fresh, then trains through a full range with kettlebells and bodyweight, then loads your end range for mobility, and ends with a short finisher in rounds. Four days, upper and lower twice each, on one or two kettlebells and a plate. For athletic, mobile strength with the physique to match, not maximal size or a bigger barbell total.',
    days: {
      d1: { label:'Day 1', sub:'Lower A: Squat & Jump', plate:'p-red', plateNum:'25', duration:'~55 min',
        exercises:[
          {name:'World\'s Greatest Stretch', sets:'2×3/side', noWeight:true},
          {name:'Broad Jump', sets:'4×3'},
          {name:'Goblet Squat', sets:'4×6-12'},
          {name:'ATG Split Squat', sets:'3×6-12/leg'},
          {name:'Single-Leg RDL', sets:'3×8-12/leg'},
          {name:'Cossack Squat', sets:'2×5/side'},
          {name:'Burpees', sets:'3×8', noWeight:true, group:{kind:'circuit', size:3, roundRest:60}},
          {name:'Suitcase Carry', sets:'3×30s/side'},
          {name:'Bear Crawl', sets:'3×30s', noWeight:true},
        ]},
      d2: { label:'Day 2', sub:'Upper A: Press & Handstand', plate:'p-blue', plateNum:'20', duration:'~55 min',
        exercises:[
          {name:'Shoulder CARs', sets:'2×5/side', noWeight:true},
          {name:'Handstand Hold (wall)', sets:'3×20-40s', noWeight:true},
          {name:'Plyo Push-up', sets:'3×6', noWeight:true},
          {name:'Kettlebell Overhead Press', sets:'4×6-12/side', superTag:'Superset with next'},
          {name:'Kettlebell Row', sets:'4×8-12/side'},
          {name:'Deficit Push-up', sets:'3×6-15', superTag:'Superset with next'},
          {name:'Kettlebell Pullover', sets:'3×10-15'},
          {name:'Bottoms-Up Kettlebell Carry', sets:'3×30s/side', group:{kind:'circuit', size:3, roundRest:60}},
          {name:'Superman Hold', sets:'3×20-30s', noWeight:true},
          {name:'Hollow Body Hold', sets:'3×20-40s', noWeight:true},
        ]},
      d3: { label:'Day 3', sub:'Rest / Mobility', plate:'p-white', plateNum:'—', duration:'~25 min', rest:true,
        note:'An easy walk plus 15-20 min of hip, ankle and shoulder mobility. Jumps and swings load your tendons and lower back more than they feel like they do; this day lets them catch up.' },
      d4: { label:'Day 4', sub:'Lower B: Hinge & Bound', plate:'p-yellow', plateNum:'15', duration:'~55 min',
        exercises:[
          {name:'Hip CARs', sets:'2×5/side', noWeight:true},
          {name:'Lateral Bound', sets:'3×4/side', noWeight:true},
          {name:'Kettlebell Swing', sets:'5×10'},
          {name:'Box Pistol Squat', sets:'3×5-8/leg', noWeight:true},
          {name:'Nordic Curl', sets:'2×3-5', noWeight:true},
          {name:'Jefferson Curl', sets:'2×6-8'},
          {name:'Copenhagen Plank', sets:'2×15-30s/side', noWeight:true},
          {name:'Farmer\'s Carry', sets:'3×40s', group:{kind:'circuit', size:2, roundRest:60}},
          {name:'Burpee Broad Jumps', sets:'3×5', noWeight:true},
        ]},
      d5: { label:'Day 5', sub:'Upper B: Pull & L-sit', plate:'p-green', plateNum:'10', duration:'~55 min',
        exercises:[
          {name:'Turkish Get-up', sets:'3×1/side'},
          {name:'Tuck L-sit Hold', sets:'4×10-20s', noWeight:true},
          {name:'Kettlebell Clean', sets:'4×6/side'},
          {name:'Table Row', sets:'4×6-15', noWeight:true, superTag:'Superset with next'},
          {name:'Pike Push-up', sets:'4×6-15', noWeight:true},
          {name:'Kettlebell Curl', sets:'2×8-15', superTag:'Superset with next'},
          {name:'Diamond Push-up', sets:'2×6-15', noWeight:true},
          {name:'Kettlebell Swing', sets:'3×15', group:{kind:'circuit', size:2, roundRest:60}},
          {name:'Mountain Climbers', sets:'3×20', noWeight:true},
        ]},
      d6: { label:'Day 6', sub:'Rest / Easy Cardio', plate:'p-white', plateNum:'—', duration:'~30 min', rest:true,
        note:'20-40 min of easy cardio: a brisk walk, bike or easy jog at a pace you can talk at. On a lifting day, keep it at least 3 hours away from the session; easy cardio dulls jumps and swings most when it shares the session.' },
      d7: { label:'Day 7', sub:'Full Rest', plate:'p-off', plateNum:'OFF', duration:'', rest:true,
        note:'Full rest day. No structured training — just hit your steps, protein, and sleep targets.' },
    }
  },
```

**Order is final before it ships.** History keys are positional (`ex:hybrid:<day>:<idx>`). Once lifters log against this layout, any reorder or replacement needs a `SCHEMA_VERSION` migration (needs-owner), as BL-119 did. Appending a row later is safe.

### 3.1 Weekly volume check (4-day, direct working sets; prep, holds and loaded mobility not counted)

| Pattern | Sets/week | Where | Frequency |
|---|---|---|---|
| Knee-dominant (quads, glutes) | 10 | Goblet 4, ATG 3 (d1); Box Pistol 3 (d4) | 2× (+ Cossack 2, jumps) |
| Hip-dominant (hamstrings, glutes) | 13 | Single-Leg RDL 3 (d1); Swing 5, Nordic 2 (d4); Swing 3 (d5) | 3× (+ Jefferson 2) |
| Push (chest, delts, triceps) | 13 | Overhead Press 4, Deficit Push-up 3 (d2); Pike 4, Diamond 2 (d5) | 2× (+ Plyo Push-up 3, handstand holds) |
| Pull (lats, upper back) | 11 | Kettlebell Row 4, Pullover 3 (d2); Table Row 4 (d5) | 2× (+ Clean 4 for the upper back) |
| Arms | ~6 fractional biceps, ~8 triceps | Curl 2 plus rows; Diamond 2 plus presses | 2× |
| Trunk and carries | 30+ | Carries, crawls, holds, get-up, L-sit, Copenhagen | Daily |
| Jump contacts | about 50 | Broad Jump 12 (d1); Lateral Bound 24, Burpee Broad Jump 15 (d4) | 2× |

That is inside the 10-20 sets a pattern [PEL][ACSM26] that the program audit holds general programs to, without the 20+ that crowds out the power work.

---

## 4. Day-count variants (`PROGRAM_DAY_COUNT_VARIANTS.hybrid`)

The default (4) is omitted, as for Strength (`OMITTED_DEFAULT_COUNT.hybrid = 4`). Rest-day objects reuse §3's d3, d6 and d7 text; `REST_MOB`, `REST_CARDIO` and `FULL_REST` below stand for those literals. The real table writes them out, because every variant table in the file does.

```js
  hybrid: {
    1: {
      short: 'One full-body session: the floor, not the ideal',
      overview: 'One full-body session that still opens with a jump and swings, then squats, presses, rows and loads your end range, so nothing is skipped. Training each pattern twice a week beats once, so a second day would help more than anything else.',
      days: {
        d1: { label:'Day 1', sub:'Full Body', plate:'p-red', plateNum:'25', duration:'~60 min',
          exercises:[
            {name:'Broad Jump', sets:'3×3'},
            {name:'Kettlebell Swing', sets:'4×10'},
            {name:'Goblet Squat', sets:'3×6-12'},
            {name:'Kettlebell Overhead Press', sets:'3×6-12/side', superTag:'Superset with next'},
            {name:'Kettlebell Row', sets:'3×8-12/side'},
            {name:'Deficit Push-up', sets:'2×6-15'},
            {name:'Cossack Squat', sets:'2×5/side'},
            {name:'Suitcase Carry', sets:'3×30s/side', group:{kind:'circuit', size:2, roundRest:60}},
            {name:'Burpees', sets:'3×8', noWeight:true},
          ]},
        d2: REST_CARDIO, d3: FULL_REST, d4: REST_MOB, d5: FULL_REST, d6: REST_CARDIO, d7: FULL_REST,
      }
    },
    2: {
      short: 'Two full-body sessions, every pattern twice',
      overview: 'Two full-body sessions, one led by the squat and one by the swing, so squat, hinge, push and pull each get two days a week. With two days, an upper/lower split would train each pattern only once.',
      days: { d1: FB_A, d2: REST_MOB, d3: FULL_REST, d4: FB_B, d5: REST_CARDIO, d6: FULL_REST, d7: FULL_REST }
    },
    3: {
      short: 'Three full-body sessions: squat, hinge and single-leg days',
      overview: 'Three full-body sessions, each led by a different lower-body pattern (squat, swing, single-leg) so nothing heavy repeats two days running, with a press, a pull, a skill and a finisher every time. Every pattern is trained three times a week.',
      days: { d1: FB_A, d2: REST_MOB, d3: FB_B, d4: FULL_REST, d5: FB_C, d6: REST_CARDIO, d7: FULL_REST }
    },
    5: {
      short: 'Upper/lower twice, plus a skill and engine day',
      overview: 'The four-day upper/lower plan, plus a midweek skill and conditioning day: handstand, L-sit and get-up practice, the groin plank, and a crawl-and-carry circuit. It adds practice and work capacity without a third heavy leg or swing day.',
      days: { d1: LOWER_A, d2: UPPER_A, d3: SKILL_ENGINE, d4: LOWER_B, d5: UPPER_B, d6: REST_CARDIO, d7: FULL_REST }
    },
    6: {
      short: 'Five-day plan plus a mobility and easy-cardio session',
      overview: 'The five-day plan plus a sixth, deliberately easy day: unloaded mobility and 20-30 minutes of easy cardio. Never a third heavy lower-body or ballistic session; that is where impact and back fatigue pile up.',
      days: { d1: LOWER_A, d2: UPPER_A, d3: SKILL_ENGINE, d4: LOWER_B, d5: UPPER_B, d6: MOBILITY_EASY, d7: FULL_REST }
    },
    7: {
      short: 'Six-day plan; the seventh day is a walk',
      overview: 'The same six days as the six-day plan. The seventh is an easy walk and nothing more, so there is still a day each week with no structured training to absorb the jumps and swings.',
      days: { d1: LOWER_A, d2: UPPER_A, d3: SKILL_ENGINE, d4: LOWER_B, d5: UPPER_B, d6: MOBILITY_EASY,
        d7: { label:'Day 7', sub:'Rest / Walk', plate:'p-off', plateNum:'OFF', duration:'~30 min', rest:true,
          note:'An easy 20-30 min walk, and nothing else structured. Hit your steps, protein and sleep targets.' } }
    },
  },
```

`LOWER_A`, `UPPER_A`, `LOWER_B` and `UPPER_B` are §3's d1, d2, d4 and d5, copied with their `label` set to the slot they sit in. They're copied in full in the table, never shared by reference, because the file's variant tables are all literals. The new days:

```js
// FB_A: Full Body A (squat and press)
{ label:'Day 1', sub:'Full Body A: Squat & Press', plate:'p-red', plateNum:'25', duration:'~60 min',
  exercises:[
    {name:'World\'s Greatest Stretch', sets:'2×3/side', noWeight:true},
    {name:'Broad Jump', sets:'4×3'},
    {name:'Goblet Squat', sets:'4×6-12'},
    {name:'Kettlebell Overhead Press', sets:'3×6-12/side', superTag:'Superset with next'},
    {name:'Kettlebell Row', sets:'3×8-12/side'},
    {name:'Single-Leg RDL', sets:'3×8-12/leg'},
    {name:'Cossack Squat', sets:'2×5/side'},
    {name:'Burpees', sets:'3×8', noWeight:true, group:{kind:'circuit', size:2, roundRest:60}},
    {name:'Suitcase Carry', sets:'3×30s/side'},
  ]},
// FB_B: Full Body B (swing and handstand); d3 in the 3-day plan, d4 in the 2-day plan
{ label:'Day 3', sub:'Full Body B: Swing & Handstand', plate:'p-blue', plateNum:'20', duration:'~60 min',
  exercises:[
    {name:'Hip CARs', sets:'2×5/side', noWeight:true},
    {name:'Handstand Hold (wall)', sets:'3×20-40s', noWeight:true},
    {name:'Kettlebell Swing', sets:'5×10'},
    {name:'Deficit Push-up', sets:'3×6-15', superTag:'Superset with next'},
    {name:'Table Row', sets:'3×6-15', noWeight:true},
    {name:'Box Pistol Squat', sets:'3×5-8/leg', noWeight:true},
    {name:'Jefferson Curl', sets:'2×6-8'},
    {name:'Bottoms-Up Kettlebell Carry', sets:'3×30s/side', group:{kind:'circuit', size:2, roundRest:60}},
    {name:'Hollow Body Hold', sets:'3×20-40s', noWeight:true},
  ]},
// FB_C: Full Body C (single leg and pull)
{ label:'Day 5', sub:'Full Body C: Single-Leg & Pull', plate:'p-yellow', plateNum:'15', duration:'~60 min',
  exercises:[
    {name:'Turkish Get-up', sets:'3×1/side'},
    {name:'Lateral Bound', sets:'3×4/side', noWeight:true},
    {name:'ATG Split Squat', sets:'3×6-12/leg'},
    {name:'Pike Push-up', sets:'3×6-15', noWeight:true, superTag:'Superset with next'},
    {name:'Kettlebell Row', sets:'3×8-12/side'},
    {name:'Nordic Curl', sets:'2×3-5', noWeight:true},
    {name:'Tuck L-sit Hold', sets:'3×10-20s', noWeight:true},
    {name:'Kettlebell Swing', sets:'3×15', group:{kind:'circuit', size:2, roundRest:60}},
    {name:'Bear Crawl', sets:'3×30s', noWeight:true},
  ]},
// SKILL_ENGINE: d3 in the 5-, 6- and 7-day plans. Low toll: no jumps, no swings.
{ label:'Day 3', sub:'Skill & Engine', plate:'p-off', plateNum:'5', duration:'~40 min',
  exercises:[
    {name:'90/90 Hip Switch', sets:'2×5/side', noWeight:true},
    {name:'Handstand Hold (wall)', sets:'3×20-40s', noWeight:true},
    {name:'Tuck L-sit Hold', sets:'3×10-20s', noWeight:true},
    {name:'Turkish Get-up', sets:'2×1/side'},
    {name:'Copenhagen Plank', sets:'2×15-30s/side', noWeight:true},
    {name:'Bear Crawl', sets:'4×30s', noWeight:true, group:{kind:'circuit', size:4, roundRest:60}},
    {name:'Burpees', sets:'4×6', noWeight:true},
    {name:'Mountain Climbers', sets:'4×20', noWeight:true},
    {name:'Suitcase Carry', sets:'4×30s/side'},
  ]},
// MOBILITY_EASY: d6 in the 6- and 7-day plans (a training day: not rest:true)
{ label:'Day 6', sub:'Mobility & Easy Cardio', plate:'p-off', plateNum:'5', duration:'~40 min',
  exercises:[
    {name:'Brisk Walk / Easy Cardio', sets:'20-30 min', noWeight:true},
    {name:'90/90 Hip Switch', sets:'2×5/side', noWeight:true},
    {name:'Couch Stretch', sets:'2×45s/side', noWeight:true},
    {name:'Deep Squat Hold', sets:'3×30-45s', noWeight:true},
    {name:'Thoracic Spine Rotation (Open Book)', sets:'2×8/side', noWeight:true},
  ]},
```

**Volume at 3 days:**
- knee-dominant 10 (Goblet 4, Pistol 3, ATG 3);
- hip-dominant 13 (Single-Leg RDL 3, Swing 5, Nordic 2, Swing 3);
- push 9 (Overhead Press 3, Deficit 3, Pike 3);
- pull 9 (Row 3, Table Row 3, Row 3).

Each pattern gets 3 days. This matches the Bodyweight rebuild's 9-12 sets (BL-119).

**At 5-7 days,** the added days carry no squat, hinge, press or row sets, so pattern volume stays the same as the 4-day plan. The added days are practice, trunk and work capacity, which follows the file's rule: accessory days, never a third copy of a hard day.

---

## 5. What each row gets from the engine (derived; nothing per row)

The app has no per-row rest or RIR field. These values come from `getDefaultRestSeconds`, `restUnitKind` and `targetRirLabel`, with BL-130's library categories and its `EXERCISE_MOVE` choices. Rows where a category was picked to get the right rest or label are marked †.

| Row | Category | Rest | Effort label |
|---|---|---|---|
| Prep drills (World's Greatest Stretch, CARs, 90/90) | core | 45 s (mobility) | none |
| Broad Jump 4×3, Lateral Bound 3×4/side | jump | 90 s | 3+ RIR · fast |
| Kettlebell Swing 5×10, Kettlebell Clean 4×6/side | oly† | 150 s (power, near-full recovery) | 3+ RIR · fast; no RPE target (`rpeTargetFor` returns null for oly) |
| Goblet Squat, ATG Split Squat, Single-Leg RDL, Box Pistol, Kettlebell Row, Overhead Press, Deficit Push-up, Table Row | squat/lunge/hinge/pull/push | 150 s; supersets rest once after the pair | 1-3 RIR |
| Kettlebell Pullover 3×10-15 | pull | 120 s (endurance-range compound) | 1-3 RIR |
| Pike Push-up 4×6-15 | shoulder | in a superset with Table Row | 0-2 RIR (the existing shoulder rule) |
| Kettlebell Curl 2×8-15 | arms | in a superset with Diamond Push-up | 0-2 RIR |
| Nordic Curl 2×3-5 | hinge | 240 s (strength tier) | 2-3 RIR (last set 1-2); BL-118's first-4-weeks dose applies |
| Cossack Squat 2×5/side, Jefferson Curl 2×6-8 | lunge / hinge, icon `mobility`† | 45 s | none (BL-130 adds both names to `RIR_NO_LABEL_NAME`) |
| Turkish Get-up 3×1/side | core, icon `mobility`† | 45 s (a strength-tier rep count would otherwise give 240 s) | none |
| Handstand Hold (wall) | shoulder | 120 s (max holds) | none |
| Tuck L-sit, Copenhagen Plank | core, noWeight | 45 s | none |
| Finisher circuits | various | 0 s between items; 60 s after each round (`group.roundRest`) | none or the member's own |
| Plyo Push-up 3×6 | push | 150 s | 1-3 RIR (**flag:** a speed move labelled like a strength set; see §9) |

---

## 6. Progression rules (all on the existing engine plus BL-129)

1. **Loaded kettlebell lifts: double progression** (Goblet Squat, ATG Split Squat, Single-Leg RDL, Overhead Press, Row, Pullover, Curl).
   - **When:** every set reaches the top of the range in two sessions in a row, or in one session at RPE 8 or easier (BL-08, unchanged).
   - **Then:** move up one bell (BL-129), and start again at the bottom of the range. A 4 kg jump is 15-25%, which is why the ranges are 6-12, not 8-10.
   - **No heavier bell?** BL-129's message instead offers, in order: "add a set (up to 5)", then "slow the lowering to 3 seconds", then the harder variation (Goblet → Double Kettlebell Front Squat with two bells).
   - **Down:** two sessions below the floor follows the existing BL-15 rule, dropping one bell.
2. **Swings and cleans: fixed reps.**
   - **When:** every set is crisp at RPE 8 or easier, in two sessions.
   - **Then:** BL-129's bell step. With no heavier bell, the words say "add a set (up to 7)". There's no RPE target (oly), and no load push from e1RM (BL-129 skips Epley for ballistic rows).
3. **Calisthenics reps: BL-11 and the BL-44/BL-118 ladders.**
   - **Within a rung:** +1 rep per session.
   - **Up a rung:** when every set passes 15 in two sessions: Box Pistol → Pistol; Table Row → Table Row (feet raised); Pike → Elevated Pike; Deficit Push-up → added load. Deficit Push-up is a weight-optional bodyweight row (`isBodyweightLoadable` matches "push-up"), so at the top of the range the existing "add load or a 3-second lowering" words apply.
   - **Down a rung:** after two sessions below the floor.
4. **Holds.**
   - **Within a rung:** +5 s after two sessions at the top (BL-11).
   - **Tuck L-sit:** moves to the L-sit when every set reaches 20 s twice (BL-44's 30 s-or-under rule).
   - **Handstand Hold (wall):** builds to 60 s. A freestanding rung is a follow-up; its ladder doesn't exist yet.
5. **Loaded mobility (Cossack Squat, Jefferson Curl): `technique: true`, so the app never suggests load.**
   - **Progression:** depth first, then load by hand.
   - **Cossack Squat:** add a goblet bell when the full depth is controlled for 5 a side.
   - **Jefferson Curl:** bodyweight only in block 1; then +2.5 kg / 5 lb a block, never above about 10% of bodyweight [PRAC]; the cue carries this.
6. **Jumps.**
   - No load, and no automatic progression.
   - Broad Jump keeps its measured distance and its 10% stop rule (BL-45).
   - Quality ends the set: the cue's "stop when landings get loud".
7. **Finisher circuits.** BL-102 applies unchanged: reps to the top of each member's range, then "+ Add a round" is suggested, up to the written rounds + 2. Rest is never cut.
8. **Nordic Curl.** BL-118 applies unchanged: 2×3-5, ladder down to the Sliding Leg Curl.

### 6.1 The 5-week block (`DELOAD_CYCLE_WEEKS = 5`, unchanged)

| Week | Tag shown | What the lifter does |
|---|---|---|
| 1 | "Week 1 of 5" | Find your bells. Stop 3 reps short at the top of each range. Jefferson Curl is bodyweight only. Jumps are stuck landings, not maximal efforts. |
| 2-4 | "Week 2-4 of 5" | Progress by the rules above. No sets are added by the app (not a volume-modifier program). Finishers may earn a round. |
| 5 | "Week 5 of 5 · Deload" | Automatic: sets drop to 55% (4→2, 5→3, 3→2), RIR moves to 3-4, and finishers lose a round with their sets. Keep the same bells, jumps stay crisp, and take no new rungs this week (the tip says so; the engine doesn't block it; see §9). |
| 6+ | Week 1 again | Same plan, heavier bells or higher rungs. No exercise rotation is needed for a beginner or intermediate block. |

---

## 7. Cautions and region overrides

**Overview and limits text (in app, `USER_TEXT.hybrid`):**
- `basis`: "A 2023 meta-analysis found strength training through a full range improves flexibility about as much as stretching, which is why the mobility here is loaded. Power comes first and easy cardio stays away from lifting, because cardio in the same session dulls jumping power most (2022 meta-analysis). Kettlebell research is thinner: swings improved squat strength and jump height in a 2012 trial. Treat them as a good tool, not a magic one."
- `limits`: "Needs at least one kettlebell, a plate and a sturdy chair; a pull-up bar helps. Not for pregnancy (use Prenatal), a new back or knee injury, or osteoporosis (it includes loaded forward bending). Jumps and swings need clean landings and a flat-back hinge first, and this app can't coach those in person."

**Safety cues** (the Depth Jump pattern, BL-05: the gate comes first and renders on every slot):
- **Jefferson Curl, cue 1:** "Prerequisite: skip this if you have osteoporosis, a disc injury, or back pain that bending forward makes worse."
- **Kettlebell Swing, cue 2:** "Hinge, don't squat…". Its last cue is the stop rule.
- **Lateral Bound, last cue:** "Stop the set when landings get loud or wobbly." This matches Jump Squat's rule (BL-61).
- **Turkish Get-up:** "eyes on the bell" and "start light".

**Region overrides** (`EXERCISE_REGION_OVERRIDE`, each with a matching `EXERCISE_SUBSTITUTE_OVERRIDE` entry, as `test-region-override.js` criterion BL-04-4 requires):

| Exercise | Category | Regions flagged (override replaces the category's) | Substitute when resting |
|---|---|---|---|
| Kettlebell Swing | oly | Lower Back, Hip, Hands/Fingers (oly alone would flag Shoulder and Knee and miss Hip and Hands) | `null` (the row is flagged; no single swap fits) |
| Kettlebell Clean | oly | Lower Back, Hip, Shoulder, Elbow/Wrist, Hands/Fingers | `null` |
| Turkish Get-up | core | Shoulder, Elbow/Wrist, Hip, Lower Back (core alone flags only Lower Back) | `null` |
| Bottoms-Up Kettlebell Carry | core | Shoulder, Elbow/Wrist, Hands/Fingers | `[SUB_VEST_CARRY, SUB_BIRD_DOG]`, as the other carries (BL-71 picks by area) |
| Copenhagen Plank | core | Hip, Knee | `null` |
| Bear Crawl | core | Shoulder, Elbow/Wrist, Lower Back | `null` |
| Lateral Bound | jump | Knee, Hip, Ankle/Foot, Shins (jump alone misses Hip) | `null` |

**No override needed:**
- Goblet Squat and Double Kettlebell Front Squat (squat: Knee, Hip);
- ATG Split Squat and Cossack Squat (lunge: Knee, Hip, IT Band);
- Jefferson Curl (hinge: Lower Back, Hip);
- Kettlebell Row and Pullover (pull);
- Kettlebell Overhead Press and Deficit Push-up (push);
- Kettlebell Curl (arms).

**Reused rows:**
- Existing flags stand: Nordic Curl (Knee, Hip), Farmer's and Suitcase Carry (hands, grip, shoulder, back), and Tuck L-sit (shoulder, wrist, back; BL-121).
- **Existing gap found:** Handstand Hold (wall) is `shoulder`, so it flags only Shoulder, but a handstand loads the wrists hardest. See §9.

**Population cautions (text, not gates):**
- **Pregnancy:** the overview's limits line points to Prenatal. The app doesn't gate general programs on pregnancy today, and this plan doesn't add a gate.
- **Hypertension:** the carry and hold cues say "breathe; don't hold your breath". Existing cues already say it for Farmer's Carry.
- **Osteoporosis:** the Jefferson Curl prerequisite. **Recommended follow-up (needs-owner, clinician):** when `userProfile.conditions` includes osteoporosis, swap Jefferson Curl to Single-Leg RDL at render time. It's a render-time read with no storage, but it's a new safety behaviour, so it needs the owner's yes.
- **Cycle phase:** nothing program-specific. There's no clear phase effect on adaptation [MC23], and the existing cycle features apply as they are.

---

## 8. Library: new entries (`content-exercises.js`) and their tables

**17 new entries.** Every cue is 24 words or fewer, 3 cues each (`test-concise-cues.js`). Categories follow §5. Each name gets:
- an `EXERCISE_MOVE` icon from `MOVEMENT_ICONS`;
- an `EXERCISE_SUBS` pair from the same `MUSCLE_GROUP_MAP` group (BL-60). That pair also keeps every new name referenced before the program ships (`test-exercise-library-coverage.js` criterion 4).

| Name | category | flags | icon | EXERCISE_SUBS (2) | EXERCISE_MUSCLES |
|---|---|---|---|---|---|
| Kettlebell Swing | oly | | hinge | Kettlebell Clean, Broad Jump | p glutes, hamstrings; s upper back |
| Kettlebell Clean | oly | | hinge | Kettlebell Swing, Power Clean | p glutes, hamstrings; s upper back, front delts |
| Goblet Squat | squat | | squat | Double Kettlebell Front Squat, Front Squat | p quads, glutes |
| Double Kettlebell Front Squat | squat | | squat | Goblet Squat, Front Squat | p quads, glutes; s upper back |
| ATG Split Squat | lunge | | lunge | Bulgarian Split Squat, Split Squat | p quads, glutes; s hamstrings |
| Cossack Squat | lunge | technique:true | mobility | Split Squat, Bulgarian Split Squat | p quads, glutes |
| Jefferson Curl | hinge | technique:true | mobility | Single-Leg RDL, Glute Bridge | p hamstrings; s glutes |
| Kettlebell Overhead Press | push | | overheadPress | DB Shoulder Press, Pike Push-up | p front delts; s triceps, side delts |
| Kettlebell Row | pull | | row | Table Row, Chest-Supported Row | p lats, upper back; s biceps, rear delts |
| Kettlebell Pullover | pull | | pulldownPullup | Straight-Arm Lat Pulldown, Kettlebell Row | p lats; s chest, triceps |
| Deficit Push-up | push | | horizontalPress | Push-up, Decline Push-up | p chest; s triceps, front delts |
| Kettlebell Curl | arms | | curl | DB Curl, Hammer Curl | p biceps |
| Turkish Get-up | core | | mobility | Side Plank, Suitcase Carry | none (trunk; not in the ledger) |
| Bottoms-Up Kettlebell Carry | core | | carry | Suitcase Carry, Farmer's Carry | none |
| Copenhagen Plank | core | | corePlank | Side Plank, Pallof Press (neither trains the adductors; these are only for equipment) | none |
| Bear Crawl | core | | corePlank | Mountain Climbers, Plank | none |
| Lateral Bound | jump | | jump | Single-Leg Bound, Broad Jump | none |

**Cues (3 each; each 24 words or fewer; written for this app):**
- **Kettlebell Swing** (`videoQuery: 'kettlebell swing hip hinge technique'`):
  1. "Hike the bell back between your thighs, then snap your hips forward so it floats to chest height; arms stay loose."
  2. "Hinge, don't squat: shins near vertical, back flat, and let your hips, not your arms, set the height."
  3. "Stand tall and brace at the top. End the set when the snap slows or your back starts to round."
- **Kettlebell Clean:**
  1. "Hike the bell back, then drive your hips through and pull it close so it rides up your body."
  2. "Guide your hand around the handle so the bell lands softly on your forearm instead of banging your wrist."
  3. "Finish in the rack: wrist straight, elbow tucked, knees soft. Reset your feet before every rep."
- **Goblet Squat:**
  1. "Hold the bell by its horns at your chest, elbows under it, feet just wider than your hips."
  2. "Sit down between your heels to full depth, knees tracking over your toes; a plate under your heels helps."
  3. "Pause a beat at the bottom with your chest up, then drive through your whole foot to stand."
- **Double Kettlebell Front Squat:**
  1. "Clean both bells to the rack: handles at your collarbones, forearms vertical, elbows tucked to your ribs."
  2. "Brace, then squat to full depth between your heels, keeping the bells pinned and your chest up."
  3. "Stand by driving the floor away. If the bells pull you forward, use lighter ones."
- **ATG Split Squat:**
  1. "Take a long split stance; lower until your back knee nearly touches the floor, letting your front knee travel past your toes."
  2. "Keep your front heel down and your torso upright. Hold the bell at your chest or in one hand."
  3. "Build range before load: start with no weight, and stop short of any sharp knee pain."
- **Cossack Squat:**
  1. "Take a wide stance; shift onto one leg and sit deep into that hip while the other leg straightens, toes up."
  2. "Hold the bell at your chest as a counterweight and keep the working heel flat."
  3. "Pause 2 seconds at the bottom. Go only as deep as you control; depth comes before load."
- **Jefferson Curl:**
  1. "Prerequisite: skip this if you have osteoporosis, a disc injury, or back pain that bending forward makes worse."
  2. "Stand on a plate or step, chin tucked, and roll down one vertebra at a time, the weight hanging from straight arms."
  3. "Start with no weight; add a light plate only after 4 pain-free weeks, and roll up as slowly as you went down."
- **Kettlebell Overhead Press:**
  1. "Start from the rack with your wrist straight, glutes and abs braced so your ribs stay down."
  2. "Press up and slightly out until your biceps is beside your ear and your elbow locks."
  3. "Lower under control back to the rack. No leaning back to finish a rep."
- **Kettlebell Row:**
  1. "One hand and knee on a bench or chair, back flat, the bell hanging straight below your shoulder."
  2. "Let your shoulder blade stretch forward at the bottom, then pull your elbow back toward your hip."
  3. "Pause at the top without twisting your torso, then lower slowly to the full stretch."
- **Kettlebell Pullover:**
  1. "Lie on the floor, knees bent, holding the bell by its horns over your chest with your elbows slightly bent."
  2. "Lower it behind your head until your lats and chest stretch, keeping your lower back down."
  3. "Pull it back over your chest with your lats, not your arms. Pick a weight you control at full stretch."
- **Deficit Push-up:**
  1. "Hands on two plates or kettlebell handles so your chest can sink below your hands."
  2. "Body straight, elbows about 45° from your sides; lower until your chest stretches, shoulders not rolling forward."
  3. "Press back to straight arms. At 15 clean reps, slow the lowering to 3 seconds or wear a loaded backpack."
- **Kettlebell Curl:**
  1. "Hold the bell by the sides of the handle, elbows pinned to your ribs."
  2. "Curl until your forearms are vertical, then lower all the way to straight arms."
  3. "No swinging from the hips. If you need momentum, the bell is too heavy."
- **Turkish Get-up:**
  1. "Lie on your back with the bell pressed straight up over your shoulder. Your eyes stay on it the whole time."
  2. "Keep that arm locked and move in steps: roll to your elbow, then hand, lift your hips, sweep your leg back, kneel, stand."
  3. "Reverse every step slowly to the floor. Start light; one smooth rep each side beats several rushed ones."
- **Bottoms-Up Kettlebell Carry:**
  1. "Hold the bell upside down by the handle, elbow at 90° and wrist straight, the bell above your hand."
  2. "Squeeze the handle hard and walk slowly with your ribs down; don't lean away from the bell."
  3. "Use a light bell, and keep breathing. If it tips, set it down and reset rather than chasing it."
- **Copenhagen Plank:**
  1. "Side plank with your top knee on a bench, bottom leg tucked under, forearm under your shoulder."
  2. "Lift your hips into a straight line by pressing your top inner thigh into the bench."
  3. "Start with the knee on the bench. Move to the foot on the bench only when 30 seconds is easy."
- **Bear Crawl:**
  1. "On your hands and toes, knees hovering an inch off the floor, back flat as a table."
  2. "Crawl with opposite hand and foot moving together in small steps, hips level and quiet."
  3. "Breathe steadily. If your hips rise or your knees touch down, slow down rather than rushing."
- **Lateral Bound:**
  1. "Push sideways off one leg and land on the other, sticking it for a beat with your knee over your toes."
  2. "Land softly on the ball of your foot, hips back, and never let the knee cave inward."
  3. "Reset between reps. Stop the set when landings get loud or wobbly."

**Ladders:** no new ladder in v1. The kettlebell lifts progress by bell (BL-129), not by rung. Adding the new names to the existing ladders would change Bodyweight's swap lists, so it isn't done.

**Other program tables** (BL-131):
- `PROGRAM_SOURCES.hybrid` (`content-citations.js`):
  - `intro`: "Strength through a full range on minimal kit: kettlebells, bodyweight skills, jumps and carries, with mobility built from loaded end-range work rather than long stretching."
  - `tier: 'school'`.
  - `school`: "Power first, full-range strength second, loaded mobility third, a short finisher last."
  - `primary`: Alizadeh 2023 [ALI23], Schumann 2022 [SCH22] and Lake & Lauder 2012 [LAK12], with DOIs.
  - `editorNote`: "Kettlebell trials are few and small; this program's design leans on general strength, ROM and plyometric evidence, with kettlebells as the implement."
- `TIPS_BY_PROGRAM.hybrid` (7):
  1. "**Power first, while you're fresh.** Jumps, swings and skills lose their point once you're tired."
  2. "**Move up a bell, then start again at the bottom of the range.** A heavier bell is a big jump; 6 good reps is a win."
  3. "**Depth before load on the mobility lifts.** The Cossack and Jefferson curl never get heavier until the range is yours."
  4. "**Stick every landing.** A quiet, held landing is the goal; loud or wobbly ends the set."
  5. "**Easy cardio on rest days, or 3+ hours away from lifting.** That's the separation that protects your power."
  6. "**Deload week keeps the bells.** Fewer sets, same weights, no new rungs."
  7. "**Protein first.** Hit __PROTEIN_TARGET__g; the physique comes from the training plus this."
- `DEFAULT_INSIGHTS_BY_PROGRAM.hybrid`: "<b>Insight:</b> With fixed kettlebell sizes, reps are your dial. Climb from the bottom of the range to the top before the next bell, and a jump that feels huge stops feeling huge."
- `COACH_PERSONAS.hybrid`: "a strength and movement coach who blends kettlebell training, calisthenics progressions, plyometrics and loaded mobility, focused on hinge mechanics, landing quality, full-range control and steady progression on limited equipment". No names.
- `recommendProgram` `whyMap.hybrid`: "Hybrid Movement trains strength, power and mobility together on minimal kit: the athletic, usable fitness a performance goal is after."
- `PROGRAM_FIT_SCORES`: lose 78, gain 60, recomp 72, leanbulk 72, maintain 64, performance 84.
  - **Checked by hand:** for every goal, with or without the trend boost (+8 for `HIGH_INTENSITY_PROGRAMS` when thriving), hybrid is never the top pick and never enters the picker's top 5. So no current user's recommendation or picker list changes.
  - **Tight spots:** maintain-thriving (hybrid 72 vs boxingsc 73) and performance-thriving (92 vs 93).
  - The test re-checks this with the real `scoreAllPrograms`.
- `HIGH_INTENSITY_PROGRAMS` gains `'hybrid'`, which keeps it out of the beginner quick start (BL-86).
- `PROGRAM_MASTERCLASS.hybrid`: `{cardId:'calisthenicsTechniquesCard', label:'Calisthenics & Bodyweight Fundamentals'}` in v1. A kettlebell fundamentals card is a follow-up (content-masterclasses.js).
- `DAYS_PER_WEEK_PROGRAMS` gains `'hybrid'` (BL-132).

---

## 9. Findings in existing code noticed while doing this (flagged, not fixed)

1. **Kettlebell (and any fixed-increment) load is unmodelled.**
   - `snapToLoadable` returns unknown kit unchanged, and `getLoadIncrement` floors at 5 lb.
   - So a kettlebell row in a custom routine today gets "+5 lb next time", set-sheet steps of 5 lb, and a percentage warm-up ramp. None of those can be loaded.
   - Fixed by BL-129. Nothing ships for kettlebells before it.
2. **Handstand Hold (wall) flags only Shoulder** (category `shoulder`), but the wrist is the joint handstands load most. Candidate for `EXERCISE_REGION_OVERRIDE` ['Shoulder','Elbow/Wrist'], with a `null` substitute. It touches Calisthenics' existing rows (a flag, not stored data); a separate small item.
3. **Plyo Push-up is `push`.** So it gets "1-3 RIR" and strength-tier rest (240 s at 3×5), where Broad Jump gets "3+ RIR · fast". A `throw` or `jump` category would read right, but that changes past muscle-group totals (as BL-122/124 did), so it's needs-owner. This plan writes it 3×6 to get 150 s in the meantime.
4. **Ladder-up suggestions aren't deload-aware.** `ladderStep` can suggest a harder rung in week 5. A one-line `isDeloadWeek` check would match the deload's intent. It's a separate item, because it affects Bodyweight and Calisthenics too.
5. **The jump-row test needs a parseable rep count.** `test-plyo-prescriptions.js` requires every `jump`-category row to have a top rep of 8 or less, so timed or high-contact plyos (pogo hops, 2×20) can't be written as `jump`. This plan avoids them. Worth knowing for future content.
