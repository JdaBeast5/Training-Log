# Program audit: Training Log (2026-11-07)

Owner: exercise-auditor. Scope: every program in `index.html` (`programs`, the `*_STYLES` sub-programs and `PROGRAM_DAY_COUNT_VARIANTS`), the exercise library (`exerciseInfo` in `content-exercises.js`, `EXERCISE_MOVE`, `SUBSTITUTION_MAP`), and the progression, deload, RPE, e1RM, warm-up, rest, readiness and goal-volume logic.

**Status (2026-11-07, alignment round):** re-checked against live v3.516 (the Liftnext rename and the Sash icon only; no program logic changed, and line numbers hold within a few lines). §6 is superseded by the unified build sequence in `planning/roadmap.md`. Scope corrections and two new safety findings (SAF-8, SAF-9) are in the **Alignment addendum** at the end.

## How this audit was done
- **Numbers are computed, not estimated.** Node evaluated the real `programs`, `*_STYLES`, `PROGRAM_DAY_COUNT_VARIANTS` and `exerciseInfo` objects. Weekly sets per muscle use **fractional counting** (primary mover 1 set, meaningful synergist 0.5), the method that fit best in Pelland et al. Tables show it as `direct / fractional / days per week`.
- **Real functions.** The modifier findings (SAF-1, H-1) come from running the actual `applyGoalVolume` and `applyAccumulation` source pulled out of `index.html`, not from reading it.
- **Evidence.** Sources came from WebSearch. WebFetch was not used. Several sources are abstracts or secondary summaries; where a detail rests on a secondary source, the reference list says so. One date conflicts and needs checking: Pelland et al. is reported as Sports Medicine Dec 2025 in one source and 2026 in another.
- **No app code was changed and no tests were run.** This session only writes this file. The CLAUDE.md test baseline applies to the build session that picks these items up.
- **Data-safety rule for every program-content change below.** Logged history is keyed by an exercise's **position** in its day: `ex:${program}:${dayId}:${idx}`, see `exKey` and the comment above `ACCUMULATION_ACCESSORY_POOL`.
  - **Appending** an exercise to the end of a day is safe for history.
  - **Inserting, reordering, renaming or replacing** an existing slot moves every later slot onto another exercise's log. That needs a `SCHEMA_VERSION` / `runMigrations()` step and is marked **needs-owner**.
  - Render-time logic changes (gates, parsing, rest, progression rules) touch no stored data.

## Source keys
| Key | Source |
|---|---|
| [ACSM26] | Currier et al. 2026, ACSM position stand on resistance training, MSSE 58(4):851-872, doi 10.1249/MSS.0000000000003897. https://acsm.org/science-spotlight-acsm-releases-new-position-stand-on-resistance-training/ (I worked from secondary summaries: ≥2 sessions/wk, ~10+ sets/muscle/wk for hypertrophy, ≥80% 1RM for strength, 30-70% fast for power; check against the full text) |
| [PEL] | Pelland et al., resistance-training dose-response meta-regressions on weekly volume and frequency, fractional set counting. Preprint: https://sportrxiv.org/index.php/server/preprint/download/460/967/908. Reported as Sports Med 2025, doi 10.1007/s40279-025-02344-w (secondary; verify) |
| [ROB24] | Robinson et al. 2024, Sports Med 54(9):2209-2231, proximity to failure: hypertrophy improves closer to failure, strength flat across RIR. https://doi.org/10.1007/s40279-024-02069-2 |
| [REF23] | Refalo et al. 2023, Sports Med 53:649-665, proximity to failure and hypertrophy: momentary failure not required. https://doi.org/10.1007/s40279-023-01946-6 |
| [SING24] | Singer et al. 2024, Front Sports Act Living 6:1429789, rest intervals: small benefit above 60 s, no added benefit beyond about 90 s. https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/full |
| [FREQ19] | Schoenfeld, Grgic & Krieger 2019, J Sports Sci, frequency: no difference when volume is equated; higher frequency helps when it adds volume. https://www.pubmed.gov/30558493/ |
| [BELL23] | Bell et al. 2023, Sports Med Open 9:87, Delphi consensus on deloading. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10511399/ |
| [DUR15] | Schoenfeld, Ogborn & Krieger 2015, Sports Med 45:577, rep duration 0.5-8 s gives similar hypertrophy. https://doi.org/10.1007/s40279-015-0304-0 |
| [PLOT23] | Plotkin et al. 2023, Front Physiol 14:1279170, hip thrust vs squat: similar glute growth despite higher hip-thrust EMG. https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1279170/full |
| [LEN] | Wolf et al. 2023, lengthened partials systematic review (https://sportrxiv.org/index.php/server/preprint/view/455). Maeo et al. 2021, MSSE 53(4):825, seated leg curl beats lying; Maeo et al. 2022/23, EJSS, overhead beats neutral-arm triceps extension. Secondary summary: https://www.strongerbyscience.com/stretch-mediated-hypertrophy/ |
| [MC23] | Colenso-Semple et al. 2023, Front Sports Act Living, umbrella review: no clear menstrual-phase effect on strength or adaptations. https://www.frontiersin.org/articles/10.3389/fspor.2023.1054542 |
| [NHE19] | van Dyk et al. 2019, BJSM 53:1362, Nordic hamstring exercise cuts hamstring injuries about 51%. A later reappraisal disputes this. https://bjsm.bmj.com/content/53/21/1362 |
| [BP23] | Edwards et al. 2023, BJSM 57:1317, network meta-analysis of 270 RCTs: isometric training (wall squat 4×2 min) lowers resting BP most. https://bjsm.bmj.com/content/57/20/1317 |
| [AHA23] | Paluch et al. 2023, Circulation, AHA statement on resistance training with and without CVD. https://www.aminer.org/pub/6572af3c939a5f4082adf4d1 (index record only) |
| [PREG19] | Mottola et al., 2019 Canadian guideline for physical activity throughout pregnancy, BJSM 52:1339. https://csepguidelines.ca/?p=1037 |
| [ACH15] | Beyer et al. 2015, AJSM, heavy slow resistance as effective as eccentric for Achilles tendinopathy, with better compliance. https://pubmed.ncbi.nlm.nih.gov/26018970/ |
| [LIFT18] | Watson et al. 2018, JBMR 33:211, LIFTMOR: supervised heavy (>80%) resistance and impact training was safe and effective in low bone mass. https://pubmed.ncbi.nlm.nih.gov/28975661/ |
| [PRAC] | Established coaching practice (NSCA plyometric guidance, 5/3/1, GZCLP, Starting Strength, RP, Juggernaut). Not trial evidence; labelled wherever it is the only basis. |

---

## 1. Safety items first

### SAF-1 (critical): Auto volume increases change medical, rehab, prenatal and senior programs
**What's wrong.** Two render-time modifiers run for every program, with no program gate (`renderWorkout`, around line 28600):
- `applyGoalVolume` adds +1 set to every exercise with 2-4 sets when the goal is gain or leanbulk.
- `applyAccumulation` adds +1 set to the first 1-2 compound-category exercises in cycle weeks 2-4.

The only medical checks in the file concern storage keys and tips. Results from the real functions, goal "gain", cycle week 3:

| Program / day | Authored | Rendered |
|---|---|---|
| Rehab ACL d4 | Leg Curl 3×10 (light), Glute Bridge 3×12, SLR 3×12 | **Leg Curl 5×10, Glute Bridge 5×12, SLR 4×12** |
| Hypertension d2 | BW Squat 2×12, Wall Push-up 2×10, Cable Row 2×12 | **4×12, 4×10, 3×12** (volume doubled) |
| Prenatal d1 | BW Squat 2×10-12, Wall Push-up 2×10-12, Row 2×10-12, Pelvic Tilt 2×10 | **4, 4, 3, 3 sets** |
| Achilles d1 | Heel Drop 3×15 straight + 3×15 bent | **4×15 + 4×15** (the plan's own basis is a *reduced*-volume Alfredson) |
| Athletic d4 | Depth Jump 4×5, Bound 3×6/leg, Deadlift 4×5, BSS 3×8 | **Depth Jump 5×5, Bound 4×6, Deadlift 6×5, BSS 5×8** |

Without any goal, accumulation alone still adds sets in weeks 2-4 to every medical style except Achilles: Glute Bridge and Leg Curl in ACL rehab, Sit-to-Stand in osteoporosis and senior, and so on.

**Evidence.** Clinical-population plans are prescribed by tolerance and symptoms, not by a hypertrophy set target [AHA23][PREG19]. The ACL and Achilles plans' own `basis`/`limits` text promises criteria-based and reduced-volume loading.

**Exact change.** Gate all three modifiers (`applyGoalVolume`, `applyAccumulation`, `applyAccumulationAccessory`) on a single allowlist constant:
- **Allowed:** `strength, bodybuilding, powerbuilding, powerlifting`.
- **Not allowed:** `medical` (all styles), `senior`, `pilates`, `mobility`, `desk`, `yoga`, `core`, all sport and skill programs.
- **Plyometrics:** `jump`-category exercises are excluded everywhere.
- **Deload:** the existing deload still applies everywhere (it only lowers load).
- **Test:** a real-invocation jsdom test over every `MEDICAL_STYLES` day × goals {gain, leanbulk, performance} × weeks 1-4 asserts the rendered `sets` equal the authored ones. Sabotage check: remove the gate and the test must fail.

### SAF-2 (critical): RPE mode targets RPE 9 for hypertension, medical and Olympic lifts
**What's wrong.** `computeSuggestedSet` and `buildProgressBadge` apply `RPE_BY_CYCLE_WEEK = {1:7.5, 2:8, 3:8.5, 4:9, 5:6}` to any exercise with an e1RM, in any program (`rpeCtx` has no program check).
- **Hypertension:** a user in RPE mode gets "RPE 9 — about 1 rep left" on Seated Cable Row in week 4. The program's own d7 note says *avoid near-maximal lifts entirely*.
- **Oly:** a 5×2 Snatch at RPE 9 resolves to e1RM/(1+3/30), about 91% of an Epley e1RM. That e1RM comes from a technical lift where Epley isn't valid.

**Evidence.**
- Power and technical lifts are trained at moderate loads (about 30-70% for power, 70-85% for Olympic-lift technique work) with no grinding [ACSM26][PRAC].
- Hypertension guidance favours moderate effort and avoiding breath-holding [AHA23].

**Exact change.**
- **Medical, senior and prenatal:** RPE target capped at 6-7, i.e. RIR ≥3, every week.
- **`oly`, `jump`, `throw` categories:** RPE mode disabled; fall back to double progression with a 5 lb increment, as below. Badge copy: "Technique lift: stop each set with 2-3 clean reps left."
- **Test:** assert `loadForRpeTarget` is never called for those categories and programs.

### SAF-3 (high): "Resting" body regions miss the exercises that load them
**What's wrong.** `CATEGORY_TO_REGIONS` flags exercises by category only:
- **Neck:** no category maps to it, so **Neck Bridges** (grappling d6) are never flagged.
- **Hands/Fingers:** only `arms` maps to it. **Hangboard Max Hang / Repeaters / Lock-off** are `pull`, so a resting finger injury doesn't flag them.
- **Ankle/Foot:** **Calf Raise, Standing Calf Raise and Eccentric Heel Drop** are categorised `arms`. They're flagged for *Elbow/Wrist* and not for *Ankle/Foot*. The `arms` substitute for a heel drop is "Wrist Flexor Stretch".
- **Knee:** **Leg Curl** and **Nordic Curl** are `hinge`, so they flag Lower Back but not Knee.

**Exact change.** Add a per-exercise override map, `EXERCISE_REGION_OVERRIDE`, consulted before the category lookup at the two flag sites (lines ~14535 and ~29023):
- Neck Bridges → Neck, Upper Back
- Hangboard Max Hang, Hangboard Repeaters, Lock-off Hold → Hands/Fingers, Elbow/Wrist, Shoulder
- Calf Raise, Standing Calf Raise, Eccentric Heel Drop, Tibialis Raise → Ankle/Foot, Shins
- Leg Curl, Nordic Curl → Knee, Hip
- Wall Balls, Sled Push → Knee, Lower Back

Also give these exercises their own substitutes (heel drop → isometric calf hold; hangboard → open-hand or feet-on hangs). Keep categories unchanged here (see M-9). Test: real flag function with each region resting.

### SAF-4 (high): Neck Bridges as programmed
**What's wrong.** The grappling d6 prescription is "bridge onto the top of your head", 3×8, unsupervised, from an app. It loads the cervical spine at end range with body weight. The app's own boxing basis already says the protective claim for neck strength is unproven.

**Exact change (needs-owner: it replaces a slot).** Replace with **"4-Way Neck Isometric (hand or band)"**:
- 3×15 s each direction (flexion, extension, both lateral) at about 50% effort.
- Progress to 3×20 s, then a light band.
- Cue: "Neck stays still; push into your hand, don't let it move".
- Head-supported bridges only with a coach.

Basis: conservative practice [PRAC]. No trial supports either option for injury prevention.

### SAF-5 (high): Depth jumps without prerequisites, including in ACL-risk sports
**What's wrong.** Depth Jump appears with no box height and no landing progression:
- athletic d4: 4×5;
- skimboarding d6: 3×5;
- wakeboarding d1: 3×5, a sport whose own `basis` cites a 42% ACL-tear rate;
- kite-assisted d2: 3×5.

**Exact change.**
- **Display text:** set the prescription to "3×5 from a 30-45 cm (12-18 in) box".
- **Landing progression:** add a "Drop Landing (stick it)" exercise, 3×5. In wakeboarding and kite, the first 4 weeks of the block show a note to do drop landings first, using the existing `note` field.
- **Contacts:** athletic weekly ground contacts capped at about 100 per session for intermediates [PRAC]; the current d4 is about 56, so it's fine.
- **Cue addition:** "Prerequisite: land a 30 cm drop with knees over toes and no valgus for 3×5 first."

### SAF-6 (medium): Partner-drill cues lack the release rule
**What's wrong.** Rear Naked Choke Drill and Armbar from Guard Drill describe applying the submission with no "apply slowly; partner taps, release at once" line. Clinch Knee Drills don't say to use pads and controlled contact.

**Exact change.** Add one cue to each:
- **Chokes and armbars:** "Drill at 30-50% pressure; your partner taps or says tap, you release instantly."
- **Clinch knees:** "Knees go into a pad your partner holds, at controlled speed; no full-power knees to the body without pads."

### SAF-7 (medium): The menstrual-cycle card states phase-based training as fact
**What's wrong.** `CYCLE_PHASES.training` tells users the follicular phase is the strong window, to test heavy lifts at ovulation (with an ACL-laxity aside) and to back off in the luteal phase. This could make someone skip progression on half her cycle.

**Evidence.** Current umbrella-review evidence finds no consistent phase effect on strength or adaptation; at most the early follicular phase may be trivially lower [MC23].

**Exact change.** Rewrite each phase's `training` line to the same template: "Research shows no reliable phase effect on strength or muscle gain. Train to your plan and adjust to how you feel on the day." Keep the symptom and nutrition text.

---

## 2. Findings by severity (quality)

### High

**H-1. The "performance" goal guts the strength-sport programs.**
- **What's wrong.** `applyGoalVolume` caps every compound at 3 sets for `performance` (real run): Powerlifting Squat 5×5 becomes **3×5**, Oly Snatch 5×2 becomes **3×2**, and Snatch Pull 4×3 becomes **3×3**. Yet `PROGRAM_FIT_SCORES.performance` ranks oly 85 and powerlifting 70, so the goal most likely to choose them is the one that cuts them.
- **Evidence.** The stand's "2-3 sets" is a general-population minimum, not a ceiling for sport programs [ACSM26]. Accumulated heavy volume drives strength [PEL].
- **Exact change.** Skip the cap when `getRepRangeTier(ex.sets) === 'strength'`, or when the program is in `{powerlifting, oly, powerbuilding}`. Test: a real invocation on powerlifting d1 keeps 5×5.

**H-2. Double progression reads only the top set.**
- **What's wrong.** `analyzeProgressionSignal` and branch 4 of `computeSuggestedSet` use `topSetOf`, the heaviest set. On a 4×4-6, if set 1 hits 6 and sets 2-4 hit 5, 4, 4, it still says "add 10 lb". The Strength tip says "Hit the top of a rep range **on all sets** → add weight".
- **Evidence.** Double progression as coached (GZCLP, RP, Helms) requires every working set at the top of the range [PRAC]. Adding load while back-off sets are falling short lowers effective volume [PEL].
- **Exact change.**
  - Build `buildPastSessions` with `minRepsAcrossWorkingSets` (sets at the top weight).
  - **Increase** when every working set ≥ top rep at the same load in 1 session with average RPE ≤8 (RIR ≥2), or in 2 consecutive sessions if RPE wasn't logged.
  - **Branch 4:** the one-session nudge needs all sets at the top as well.
  - **Tests:** existing `test-next-set-recommendation.js` / suggested-load cases, plus a new pyramid-shaped case.

**H-3. Low day-count variants under-dose hypertrophy.**
- **What's wrong** (direct sets per week):
  - **Bodybuilding 3-day** is "PPL once through": chest **3**, lats 3, hamstrings **2**, glutes **0**, every muscle 1×/wk. This contradicts the file's own comment above `PROGRAM_DAY_COUNT_VARIANTS` ("every LOW day count below is full-body").
  - **Bodybuilding 2-day:** hamstrings 0, side delts 2.
  - **Bodybuilding 4-day:** lats 3, upper back 3, rear delts 0.
  - **Powerlifting 3-day:** bench, squat and deadlift each 1×/wk.
- **Evidence.**
  - Hypertrophy needs about 10 or more sets per muscle per week [ACSM26]. The dose-response is steepest from low to moderate, so 3 → 9 sets is the highest-value change in the app [PEL].
  - When sessions are few, spreading volume adds it [FREQ19].
  - Strength gains track frequency even after volume is accounted for [PEL]. Bench responds well to 2-3 exposures per week [PRAC].
- **Exact change (needs-owner: rewrites variant slots).**
  - **Bodybuilding 3-day → Full body A/B/C.** Each day: 1 squat or hinge (3×8-12), 1 horizontal and 1 vertical press or pull (3×8-12 each), 2 isolation (2-3×10-20). Target per week: chest 9, back 12, quads 9, hamstrings 6-9, side delts 6-9, arms 6 each.
  - **Bodybuilding 4-day:** add Lat Pulldown 3×10-12 and Face Pull 2×15 to Upper B (append), and Seated Leg Curl 3×10-12 to Lower B (append).
  - **Powerlifting 3-day → each day: one main lift heavy plus one other lift as volume.**
    - d1: Squat 5×5, Bench 3×6.
    - d3: Bench 5×5, Deadlift 3×3 at about 75%.
    - d5: Deadlift 5×3, Squat 3×5 at about 70-75%.
    - Result: bench and squat 2×/wk.

**H-4. Bodybuilding (5-day) says every muscle is trained twice a week; it isn't.**
- **What's wrong.** By direct sets: chest 10 sets 1×, quads 10 sets 1×, side delts 4 sets 1×, lats 4 sets 1×. Calves get 4 sets per week.
- **Evidence.** [FREQ19][PEL]; per-muscle volume [ACSM26].
- **Exact change.**
  - **Now:** fix the overview copy (no data risk).
  - **Then (needs-owner):** rebuild d6 "Arms, Back Detail & Conditioning" as **"Upper Detail"**: Incline DB Press 3×8-12, Lat Pulldown 3×10-12, Lateral Raise 4×12-20, Overhead Triceps Extension 3×10-12, Incline DB Curl 3×10-12, Incline Walk 20 min.
  - **Append to d5:** Seated Leg Curl 3×10-12 (lengthened bias [LEN]).
  - **d4:** Lateral Raise 4 → 5 sets, appended as a second Lateral Raise entry 2×15-20 rather than an edit.
  - **Calves:** add Standing Calf Raise 3×10-15 to d6.
  - **Result:** chest, quads, lats and delts 2×/wk; side delts about 10 sets.

**H-5. No set has an effort target.**
- **What's wrong.** In default mode the only effort cue is optional RPE logging. "3×10-12" means one thing at 0 RIR and another at 5 RIR.
- **Evidence.** Hypertrophy improves as sets end closer to failure. Strength is flat across a wide RIR range [ROB24]. Failure isn't required [REF23].
- **Exact change (display only).** Derive a target RIR from tier and category and show it beside the prescription and in the badge:
  - strength tier: **2-3 RIR**, last set 1-2;
  - hypertrophy compounds: **1-3 RIR**;
  - isolation and machines: **0-2 RIR**;
  - `oly`/`jump`/`throw`/`punch`/`kick`: **"stop with 3+ in reserve; speed over grind"**;
  - medical/senior/prenatal: **3-4 RIR**.

  No stored data changes. Test: the rendered label for one exercise per class.

**H-6. Strength & Size: arms, side delts and hamstrings below the minimum.**
- **What's wrong.** Direct sets per week: biceps 3, triceps 3, side delts 3, rear delts 3, chest 8, hamstrings 6 (1×/wk). The overview promises "a bigger physique".
- **Evidence.** [ACSM26] ~10 sets; fractional counting puts biceps and triceps at ~10 because of compounds [PEL], so arms are borderline, not failing. Chest, side delts and hamstrings are the real gaps.
- **Exact change (append-only, history-safe):**
  - d1: Lateral Raise 3×12-20.
  - d4: Cable Fly 2×12-15 and Overhead Triceps Extension 3×10-12 (lengthened [LEN]).
  - d5: Seated Leg Curl 3×10-12.
  - **Result:** chest 10, side delts 6 direct / about 9 fractional, triceps 6/13, hamstrings 9 direct at 2×/wk.
  - About +6 min on d1, d4 and d5. Owner approves the longer sessions.

**H-7. Readiness says "fatigued" in the weeks the plan asks for hard effort.**
- **What's wrong.** `READINESS_RPE_HIGH = 8.5`, but RPE mode prescribes 8.5 in week 3 and 9 in week 4. A user doing exactly what's prescribed gets "RPE has averaged 8.8 this week — worth keeping an eye on".
- **Exact change.** Flag when the weekly average is ≥ the week's target + 1.0 (`targetRpeForWeek`), or ≥9.5 absolute. Test: week 4 at 9.0 gives no flag; week 2 at 9.2 gives a flag.

**H-8. No progression engine for bodyweight, holds or time-based work.**
- **What's wrong.** `computeSuggestedSet` returns `null` when `weight == null`. Bodyweight, Calisthenics, Senior, Core, Pilates and every medical style have no progression suggestions at all. "Push-up 4×AMRAP" and "BW Squat 2×10-12" stay the same forever.
- **Evidence.** Progressive overload is the core recommendation of [ACSM26]. Bodyweight work progresses by reps, then by leverage [PRAC].
- **Exact change.** A rep/time double progression for `noWeight` or weightless sets:
  - When all sets reach the top of the range (or the hold time) in 2 sessions, suggest +1 rep per set, or +5 s for holds.
  - Above 15 reps or 60 s, suggest the next variant from a small progression ladder: wall → incline → knee → floor → decline push-up; assisted → negative → full pull-up; tuck → advanced tuck → straddle lever.
  - The ladder lives beside `SUBSTITUTION_MAP`; it uses the existing substitution mechanism, so no new layer.
  - **Excluded:** medical styles; they keep fixed prescriptions (SAF-1).

### Medium

**M-1. The rest timer reads durations and distances as rep counts.**
- **What's wrong.** `getRepRangeTier` parses the first number after "×" whatever its unit. Real outputs:
  - Heavy Bag 6×2min rounds → **240 s** (all combat styles and 37 entries in total). Boxing rounds use 60 s.
  - Jump rope 4×1min → 240 s.
  - Sprint Intervals 6×40yd → **60 s**; the Athletic tip says "near-full recovery".
  - Front Lever / L-sit / Handstand max holds → 60 s.
  - Rowing 6×500m → 60 s.
  - Leg Press 3×12-15 (compound, endurance tier) → **60 s**.
- **Evidence.** Above 60 s helps hypertrophy slightly; nothing extra beyond about 90 s [SING24]. Maximal sprints and max holds need near-full recovery [PRAC].
- **Exact change.**
  - (a) `getRepRangeTier` returns `null` when the matched number is followed by `s|min|m|yd|rounds|breaths|steps`.
  - (b) A unit-aware branch in `getDefaultRestSeconds`:
    - `rounds` → 60 s (combat), or 45 s for jump rope;
    - sprints of 20 s or less, or distances of 40 yd or less → 120 s;
    - isometric skill holds (category `pull`/`push`/`shoulder` with an `s` unit) → 120 s;
    - erg or run intervals → 90 s.
  - (c) Endurance tier: compound 60 → **120 s**, isolation 60 → **75 s**.
  - Tests: one per branch, plus `getRestReasonLabel` agreeing.

**M-2. The "decrease" signal fires after one bad session.**
- **What's wrong.** Reps fall below the floor once and the next session drops 7.5%.
- **Evidence.** Coached LP and stall rules wait for a repeated failure: Starting Strength resets about 10% after 3 stalls; GZCLP changes the rep scheme before cutting load [PRAC]. One session is often noise (sleep, food).
- **Exact change.** Require 2 consecutive sessions below the floor, or 1 at RPE 10. Drop 5% for upper body and 7.5% for lower; snap down.

**M-3. Fixed lb increments ignore relative strength.**
- **What's wrong.** `squat/hinge/oly: 10 lb` is +7.4% on a 135 lb squat and +2.2% on a 455 lb one. Shoulder and isolation work gets 2.5 lb.
- **Exact change.** Increment = max(smallest loadable jump, round(e1RM × p)), with p = 2.5% lower body, 2% upper compounds, 0 for isolation (add a rep first), snapped through `snapToLoadable`. Keep the current table as the floor. Basis [PRAC].

**M-4. e1RM ignores the logged RPE.**
- **What's wrong.** `estimated1RM(w, reps)` treats every set as taken to failure. A logged 100×8 @ RPE 7 under-estimates e1RM by about 10%.
- **Exact change.** When an RPE is logged, use e1RM = w × (1 + (reps + (10 − RPE))/30), keeping the >15 cap. RPE mode then becomes accurate instead of systematically light. Keep it display/derived only.

**M-5. Exercise selection lacks lengthened-position work.**
- **What's wrong.**
  - Leg Curl is unspecified everywhere; seated beats lying [LEN].
  - Strength & Size, Powerlifting and Powerbuilding d2 have no overhead triceps work [LEN].
  - The Leg Press cue stops at "about 90°".
  - The calf cues don't ask for a pause in the stretch.
- **Exact change.**
  - Rename display to "Seated Leg Curl (or lying)". This is a rename, so **needs-owner** for exKey continuity unless done as a cue-only change. Preferred now: cue only, "Seated machine if available — the stretched hip position grows hamstrings more [LEN]".
  - Leg Press cue: "Lower as deep as you can keep your lower back on the pad".
  - Calf Raise cue: "Pause 1-2 s in the bottom stretch".

**M-6. Deload is calendar-only and inconsistent with the tips.**
- **What's wrong.** Every 5th calendar week is a deload even after a week off. Bodybuilding tips say "deload every 6-8 weeks".
- **Evidence.** Consensus places deloads at the end of a mesocycle, typically every 4-8 weeks. It favours lowering volume over abandoning intensity, and supports earlier deloads from fatigue signals [BELL23]. The current mechanism is reasonable: about 45% fewer sets and a 15% load drop.
- **Exact change.**
  - Count a week toward the block only if it has ≥2 logged sessions.
  - Offer an early deload when `buildProgramFitInsight` returns `overreaching`. `manualDeloadEnabled` already exists; surface it as a one-tap suggestion.
  - Align the bodybuilding tip to "every 4-6 weeks".

**M-7. Medical programs don't progress to the evidence-supported dose.**
- **Osteoporosis:** stays on wall push-ups and bodyweight. LIFTMOR showed supervised 5×5 at >80% 1RM was safe and raised spine BMD [LIFT18].
  - Add a d7-style note with the path: "With a physio/coach: progress toward supervised heavy deadlift, squat and press (LIFTMOR protocol)".
  - Don't auto-progress (SAF-1).
- **Hypertension:** add **Wall Squat (isometric) 4×2 min, 2 min rest**, as an append to d5, about 3×/wk. Isometrics ranked first for lowering resting BP [BP23]. Cue: "Breathe throughout; no breath-holding".
- **Achilles:** add a note offering heavy slow resistance (3×15 → 3×6 calf raises with a 3 s up / 3 s down tempo, 3×/wk) as an equal alternative with better adherence [ACH15].

**M-8. Categories that mis-drive the logic.**
- **Calf Raise, Standing Calf Raise and Eccentric Heel Drop are `arms`:** wrong increment, wrong regions, wrong substitutes.
- **Leg Extension is `squat`:** it gets a compound warm-up ramp, accumulation +1 set and 150 s rest.
- **Leg Curl is `hinge`:** it counts toward Posterior Chain correctly but triggers the Lower Back region.

Exact change (**needs-owner**, because `MUSCLE_GROUP_MAP` / Analysis history groupings shift):
- Add `calf` and `isolation-leg` categories, with increment 5 / 2.5 and rest 75-90 s.
- Mapped to Legs in `MUSCLE_GROUP_MAP`.
- Not in `WARMUP_ELIGIBLE_CATEGORIES` or `COMPOUND_CATEGORIES`.

**M-9. Powerbuilding and Powerlifting gaps.**
- **Powerbuilding** (direct sets, 5-day): chest 11 at 1×, lats 3, side delts 3, calves 3.
- **Powerlifting:** side and rear delts 0, calves 0. That's acceptable for the sport, but it doesn't train upper-back density for the bench arch.
- **Exact change (append-only):**
  - Powerbuilding d4: Pull-ups 3×6-10.
  - Powerbuilding d6: Incline DB Press 3×8-12 and Lateral Raise 3×15-20.
  - Powerlifting d5: Face Pull 3×15.

### Low

**L-1. Cue and copy claims the evidence doesn't support** (exact rewrites in §4):
- Hip Thrust EMG claim [PLOT23].
- DB Curl "lowering is where most growth happens" and the bodybuilding insight "slow the eccentric for more growth" [DUR15].
- "Growth hormone release peaks in deep sleep, directly supporting repair".

**L-2. Tips that contradict the engine.**
- Strength "all sets" (H-2).
- Bodybuilding deload interval (M-6).
- Athletic "full recovery" vs the 60 s sprint rest (M-1).

**L-3. Unmapped variant names** ("Squat (Speed)", "Bench Press (Speed)", "Deadlift (Light/Technique)") — check they have `exerciseInfo` entries, otherwise they have no cues, rest tier or progression category.

---

## 3. Scorecard
P = pass, W = weak, F = fail. Volume figures are **direct sets per week, default day count**; fractional totals are in H-3 to H-6 and M-9. Source keys are in the table at the top.

### Lifting programs
| Program | Volume | Frequency | Intensity | Progression | Selection | Recovery | Safety | Clarity |
|---|---|---|---|---|---|---|---|---|
| Strength & Size | **W** chest 8, side delt 3, ham 6 [ACSM26] | **P** most muscles 2× [FREQ19] | **P** 4×4-6 main + 8-15 accessories [ACSM26] | **W** top-set-only DP (H-2) [PRAC] | **W** no overhead triceps or seated curl [LEN] | **P** 5-wk block + deload [BELL23] | **W** goal/accumulation stacking to 6×4-6 squat (SAF-1) | **P** clear day roles |
| Bodybuilding | **W** side delt 4, lats 4, calves 4 [ACSM26] | **F** chest, quads, lats 1× despite "2×" claim [FREQ19] | **W** no RIR target (H-5) [ROB24] | **W** H-2 | **P** good isolation mix; **W** pushdown-heavy | **W** tip says 6-8 wk vs engine 5 (M-6) [BELL23] | **P** | **F** overview claim false (H-4) |
| Bodybuilding 3-day | **F** chest 3, ham 2 [PEL] | **F** 1× all [FREQ19] | **W** | **W** | **W** | **P** | **P** | **W** contradicts the code comment |
| Powerbuilding | **W** lats 3, side delt 3 [ACSM26] | **W** chest 1× [FREQ19] | **P** 5×5 + hypertrophy [ACSM26] | **W** H-2 | **P** | **P** | **W** SAF-1 | **P** |
| Powerlifting | **P** quads 14, ham 9, chest 9 for the sport [PEL] | **W** squat main 1× + front squat; 3-day **F** [PEL] | **P** 5×5, 5×3, pause, deficit [PRAC] | **W** no top sets, peaking or %1RM [PRAC] | **P** carryover accessories | **P** | **W** "performance" cuts to 3×5 (H-1) | **P** |
| Olympic | **P** for technique [PRAC] | **P** lifts 2×+/wk [PRAC] | **W** no %1RM guide; RPE 9 possible (SAF-2) | **F** +10 lb Epley-based DP on snatch [PRAC] | **P** pulls, OHS, balance | **P** | **W** SAF-2, H-1 | **P** |
| Athletic / Plyo | **P** ~100 contacts/wk [PRAC] | **P** | **P** power + strength mix [ACSM26] | **W** jumps don't progress; no tracking metric | **P** | **W** sprints get 60 s rest (M-1) | **W** depth jumps without prerequisites (SAF-5) | **P** |
| Calisthenics | **P** | **P** | **W** no RIR on skill holds | **F** no bodyweight progression (H-8) | **P** good skill ladder | **W** 60 s on max holds (M-1) | **W** muscle-up 4×3-5 with no prerequisite | **P** |
| Bodyweight | **W** legs only BW squat/BSS | **P** | **W** AMRAP only | **F** H-8 | **P** Nordic included [NHE19] | **P** | **P** | **P** |
| Senior | **W** 2 sets, no external load [ACSM26] | **P** 3 strength days | **P** fast concentric sit-to-stand (power) [ACSM26] | **F** none (H-8) | **P** balance, power, step-ups | **P** | **W** accumulation adds sets (SAF-1) | **P** |
| Core & Stability | **P** | **P** | **P** | **W** none for holds (H-8) | **W** McGill basis, yet weighted sit-ups and Russian twists [PRAC] | **P** | **P** | **W** basis vs selection mismatch |

### Sport, conditioning and clinical
| Program | Volume | Frequency | Intensity | Progression | Selection | Recovery | Safety | Clarity |
|---|---|---|---|---|---|---|---|---|
| Running | **P** easy/tempo/interval/long | **P** 5 runs | **P** ~2 hard of 5 | **F** no weekly mileage progression [PRAC] | **P** heavy strength day | **P** | **P** | **P** |
| Cycling (road, MTB) | **P** | **P** | **P** polarized | **F** no FTP retest or progression | **P** | **W** 3×10 min FTP gets 90 s rest (M-1) | **P** | **P** |
| Swimming | **P** | **P** | **P** | **F** none | **P** dryland ER/face pull | **P** | **P** | **P** honest basis |
| Combat styles (6) | **P** | **P** | **P** | **W** lifts only | **P** | **F** 240 s between bag rounds (M-1) | **W** SAF-6 cues | **P** |
| Boxing S&C | **P** | **P** | **P** | **W** | **P** rotational power | **W** M-1 | **P** | **P** |
| BJJ / Grappling | **P** | **P** | **P** | **W** | **W** neck bridges | **P** | **F** SAF-4, SAF-6 | **P** |
| Hyrox | **P** | **P** | **P** compromised running | **W** none | **P** | **W** erg rest 60 s | **P** | **P** |
| Climbing | **P** | **P** | **P** | **W** hangboard load not tracked as %BW | **P** antagonists included | **P** | **W** fingers not flagged (SAF-3) | **P** |
| Watersports (6) | **P** | **P** | **P** | **W** | **P** sport-specific | **P** | **W** depth jumps in ACL-risk sports (SAF-5) | **P** |
| Jump Rope, Mobility, Pilates, Yoga, Desk | **P** | **P** | **P** | **W** none (H-8) | **P** | **P** | **P** | **P** |
| Medical: hypertension | **P** | **P** | **F** RPE 9 possible (SAF-2) [AHA23] | **W** | **W** no isometric work [BP23] | **P** | **F** SAF-1/2 | **P** |
| Medical: osteoporosis | **P** start | **P** | **W** no path to ≥80% [LIFT18] | **W** | **P** no-flexion rule | **P** | **W** SAF-1 | **P** |
| Medical: prenatal / postpartum | **P** [PREG19] | **P** | **P** | **P** fixed by design | **P** avoids prolonged supine | **P** | **F** SAF-1 doubles volume | **P** |
| Medical: ACL / Achilles / shoulder / low back / general | **P** | **P** | **P** | **P** criteria-based text [ACH15] | **P** | **P** | **F** SAF-1 (+67% ACL d4 sets) | **P** |
| Medical: obesity / diabetes / bariatric | **P** | **P** | **P** | **W** | **P** post-meal walks | **P** | **W** SAF-1 | **P** |

---

## 4. Cue quality
**Wrong or misleading (rewrite):**
- **Hip Thrust**, cue 3: "…EMG research ranks it the most direct glute exercise". Hip thrust and squat grew glutes equally despite higher hip-thrust EMG [PLOT23]. New: "Lock out and pause 1 s; squats and hip thrusts grow glutes about equally, so use whichever you can load and feel."
- **DB Curl**: "Control the lowering phase — that's where most of the growth happens". New: "Lower under control in about 2 s; full stretch at the bottom with arms straight." [DUR15]
- **Bodybuilding default insight** "Slow the eccentric down… more growth stimulus". New: "Rep speed from about 0.5-8 s grows muscle similarly; control the weight and take sets close to failure." [DUR15][ROB24]
- **Leg Press**: "Lower until knees reach about 90°". New: "Lower as deep as your lower back stays flat on the pad." [LEN]
- **Deadlift**, cue 2: "legs first, then extend the hips" invites hips shooting up early. New: "Push the floor away; hips and shoulders rise together until the bar passes the knees."
- **Neck Bridges**: replace the exercise (SAF-4).
- **Eccentric Heel Drop / Calf Raise categories**: not cue text but driving wrong substitutes (SAF-3, M-8).

**Vague or filler (replace the line with a real cue):**
- **Lateral Raise** cue 3 (the V-taper line). New: "Raise in the plane of the shoulder blade, slightly forward; stop at shoulder height."
- **Dragon Flag** cue 3 (Bruce Lee). New: "Start with tuck or single-leg negatives; stop if your lower back arches off the bench."
- **Front Lever Hold** cue 3 (Sommer). New: "Progress tuck → advanced tuck → one leg → straddle; hold 10-15 s with straight arms."
- **Dip (Bar/Ring)**: "one of the most effective…". New: "Lower until your shoulder is level with your elbow, not deeper, unless that's comfortable."
- **L-sit**: "one of the best…". New: "Press the shoulders down hard; tuck sit first."

**Missing safety cues:**
- RNC, Armbar and Clinch knees (SAF-6).
- **Depth Jump** box height and prerequisite (SAF-5).
- **Muscle-up**: "Prerequisite: 10 strict pull-ups and 10 dips first."
- **Hangboard**: "Under 1-2 years of climbing, use feet-on or no-hang devices" is already present (good).

**Good and evidence-aligned (keep):**
- Squat, Bench, OHP, Row, RDL, Pull-up, BSS.
- Nordic Curl injury-prevention line (holds, but note the dispute [NHE19]).
- Sit-to-Stand "as fast as safely" (power for older adults [ACSM26]).
- Hangboard tendon-adaptation note.
- Eccentric Heel Drop technique.
- Standing Pelvic Tilt prenatal supine note [PREG19].

---

## 5. Raising the bar: how each program beats Strong, Hevy, Fitbod, RP and Juggernaut
The competitor descriptions come from their public positioning, not from testing them this session; the market-researcher's `research.md` owns verification.
- **Strong and Hevy:** excellent loggers with user-built templates, but no evidence-driven programming.
- **Fitbod:** generates sessions from per-muscle recovery estimates.
- **RP Hypertrophy:** adjusts sets per muscle weekly from soreness, pump and workload feedback across mesocycles.
- **Juggernaut AI:** autoregulates strength loads from RPE and readiness, with block periodisation.

Training Log's edge has to be: **their best mechanics, plus visible citations, plus clinical and sport breadth, offline, with no subscription.**

| Program | Beat whom | How (concrete) |
|---|---|---|
| Strength & Size | Strong/Hevy templates, Fitbod | H-2 all-set double progression + H-5 RIR targets + M-3 percentage increments. Show "why this number" (already a strength of the badge). Add a per-muscle weekly set ledger (fractional [PEL]) on Today, so the user sees 10/10 chest before they leave the gym; Fitbod shows recovery, not dose. |
| Bodybuilding / Powerbuilding | RP Hypertrophy | **Set autoregulation from logged data:** after each week, per muscle, if all sets hit target reps at the prescribed RIR and RPE ≤ target, add 1 set the next week (cap +4 over the block); if reps fell at the same load, hold or remove 1 set. Over 2-3 blocks this learns the owner's own volume landmarks (MEV/MRV) from their logs, not population constants (`VOLUME_LANDMARKS` stays as the prior). RP asks for subjective pump and soreness; this uses performance, which is harder to fool, and can add RP's soreness prompt as a tiebreak. |
| Powerlifting | Juggernaut | Add a **weekly top single or triple at RPE 8** with back-off sets at −10% (RTS-style), e1RM trend per lift, and a **stall rule**: 3 sessions without an e1RM gain → swap the variation (pause, deficit, tempo) for 3 weeks (GZCLP-style [PRAC]). Add an optional **meet-peak** block (taper volume about 40-60% over the final 2 weeks [BELL23]). |
| Olympic | none of them program it well | % bands per lift (snatch and C&J 70-85% for doubles, pulls 90-110% of the lift), a **miss counter** (2 misses at a weight → drop 5%), and a no-RPE-9 rule (SAF-2). |
| Athletic | Fitbod | Log jump height or broad-jump distance and sprint times as **performance metrics**; progress contacts by quality: stop a set when distance falls more than 10% from the session best [PRAC]. |
| Calisthenics / Bodyweight | Hevy (no progression) | H-8 progression ladders with automatic "next variant" suggestions; skill-readiness gates (muscle-up, front lever). |
| Senior | none | Power-first prescriptions [ACSM26], a monthly 30-s chair-stand test logged as a metric, and progression from bodyweight to a held weight. |
| Medical styles | none of them | Safety gates (SAF-1/2) as a visible promise: "This plan never auto-increases". Plus each style's best-evidence lever: isometric BP work [BP23], LIFTMOR path [LIFT18], HSR option [ACH15], criteria-based return to sport. |
| Running / Cycling / Swimming | Runna-type apps (not in the brief) | Weekly volume progression ≤10% with a down week every 4th, matching the lifting block clock; FTP/threshold retest every block. |
| Combat / Grappling / Watersports / Hyrox | none | Correct round-based rest (M-1), safety cues (SAF-4/5/6), and conditioning benchmarks (rounds, erg splits) tracked like PRs. |

### Single biggest bar-raising opportunity
**A per-muscle weekly volume ledger driving set-level autoregulation.**
- Fractional sets per muscle [PEL] are counted live from the log, with an RIR target on every set [ROB24].
- All-set double progression for load.
- A weekly ±1-set rule per muscle, learned from the owner's own performance.

This combines RP's volume autoregulation and Juggernaut's load autoregulation, but every number is explained and cited, it works offline, and it stays out of clinical programs.

It builds on pieces the app already has:
- `VOLUME_LANDMARKS` / `volumeLandmarkLabel`;
- `analyzeProgressionSignal`;
- the 5-week block and the Program Fit Check;
- `window.storage` for per-muscle state.

So it extends existing patterns rather than adding a new layer. Ship it as small increments: ledger, then RIR labels, then all-set progression, then the weekly set rule.

---

## 6. Build order (superseded: see the unified sequence in `planning/roadmap.md`; kept for reference)
1. SAF-1: program-class gate on goal volume and accumulation (render-time, no data change).
2. SAF-2: RPE caps for medical/senior/prenatal; RPE mode off for oly/jump/throw.
3. SAF-3: exercise region override map.
4. H-1: performance cap skips strength-tier sets.
5. M-1: unit-aware rest parsing.
6. H-7: readiness against the week's RPE target.
7. H-2: all-set double progression.
8. H-5: RIR target labels.
9. SAF-6, SAF-7, L-1, §4 cue rewrites: text only, one version per group.
10. **Needs-owner (slot changes, migrations):** SAF-4 neck bridge swap, SAF-5 drop-landing slot, H-3 low-day variants, H-4 bodybuilding d6, M-5 renames, M-8 categories.
11. **Append-only content (owner approves the longer sessions):** H-6, M-7, M-9.
12. H-8 bodyweight progression ladders, then the §5 volume ledger and set autoregulation.

---

## Alignment addendum (2026-11-07, v3.516)

**Scope corrections:**
- **SAF-4:** Neck Bridges appear **6 times**, not once: grappling d6 (`index.html:11048`) plus five grappling day-count variants (21274, 21312, 21355, 21405, 21456). Every occurrence needs the same fix.
- **SAF-5:** Depth Jump appears about **20 times**: the 4 default days plus the athletic (17687–17785), skimboarding, wakeboarding and kite (23937–24568) variants.
  - The cue fix (BL-05) covers all of them.
  - The prerequisite belongs in that cue: "first 4 weeks: do Drop Landing 3×5 instead". An appended drill (BL-36) would come *after* the depth jumps, which is the wrong order for a prerequisite.
- **SAF-1 test scope:** iterate `PROGRAM_DAY_COUNT_VARIANTS` days too (senior, athletic, combat, watersports), not only the default days.

### SAF-8 (medium): Load increases are not gated on clinical programs
**What's wrong.**
- SAF-1 gates sets only. `analyzeProgressionSignal` (27483) has no program check. It suggests "+increment" after two sessions at the top rep with logged RPE ≤8.5, or with no RPE logged.
- This applies to the 13 medical slots without `noWeight`. For example, Seated Cable Row appears in the obesity, hypertension, diabetes, osteoporosis, prenatal, postpartum and shoulder-rehab styles.
- So "this plan never auto-increases" would be untrue after SAF-1 alone.

**Evidence.** Progressive loading is appropriate in clinical plans, but at moderate effort, prescribed by tolerance [AHA23][PREG19]. An RPE 8.5 threshold contradicts SAF-2's cap of 6–7.

**Exact change** (fold into BL-02). For `MEDICAL_STYLES`, senior and prenatal:
- the increase signal requires logged RPE ≤7 in both sessions; with no RPE logged, no number is shown, only "if both sessions felt comfortable, try the smallest jump";
- the increment is the smallest loadable jump;
- BL-08 and BL-24 inherit this rule.

The promise wording becomes: "never adds sets; load rises only in the smallest steps when sets felt easy".

**Test:** a real invocation on hypertension Seated Cable Row 2×12 at RPE 8 gives no increase; at RPE 7 it gives the smallest jump.

### SAF-9 (medium): AI prompts don't know the clinical style
**What's wrong.**
- Cross-Metric Insights (42583) must answer PUSH, MAINTAIN or DELOAD. The coach chat (42670) and that prompt both receive only "Active program: Medically Modified".
- Neither receives the style (prenatal, ACL, hypertension) or the tolerance rule.

**Exact change (prompt text only):**
- Pass `MEDICAL_STYLES[activeMedicalStyle].label` to both prompts.
- For medical styles, limit the verdict to MAINTAIN or DELOAD and add "check with your care team".
- Leave `output_config.effort`, `max_tokens` and the payload untouched (CLAUDE.md fragile area); `test-ai-cross-metric-effort-fix.js` must still pass.
- Land it before any public step and before hosted AI (BIZ-14).

**Still unverified:** Pelland et al.'s publication year (2025 vs 2026). Check it with paper-lookup once D10 is approved.

## BL-86 sign-off addendum (2026-12-06, origin/Branch-1 ca98f9b)
The full sign-off, the goal × experience × days × place table and the amended acceptance criteria are in `planning/backlog.md` under BL-86. This addendum records only what changes this audit.

- **Beginner routing:** "New" and "Under a year" go to the free program for their place, whatever the goal: Strength & Size at the gym, Bodyweight at home. They never go to a `HIGH_INTENSITY_PROGRAMS` key or to Bodybuilding. "New" with 5–6 days starts on the 4-day variant [ACSM09].
- **Scorecard correction, Bodyweight → Frequency: P → W.** Only the 2-day variant is full body. The 3-day is Push / Pull / Legs once through. The 4-day, the 5-day default and the 6-day keep that pattern, so every muscle is trained 1× a week [FREQ19, PEL]. The 2026-11-07 scorecard graded the default as P; that was wrong.
- **New finding, M-BW (medium, needs-owner content):** the Bodyweight variants need to become beginner-ready:
  - full-body 3-day and upper/lower 4-day variants;
  - Nordic Curl introduced at 2×3-5 for 4 weeks [PET11];
  - the equipment it needs (a pull-up bar and a sturdy table) stated in the program's `short` line.
  
  The sketch is in BL-86's follow-ups. History is keyed by slot, so replacing slots needs a `SCHEMA_VERSION` / `runMigrations()` step, as BL-37 had.
- **New finding, M-NV (medium, render-time only):** in gain and lean bulk, goal volume and block accumulation stack. A New lifter's Squat 4×4-6 reaches 6×4-6 in weeks 3–4. The proposed fix is to skip the goal-volume add while `experience` is New, for the first block [ACSM09, PEL].
- **New source keys:**
  - [ACSM09]: Ratamess et al. 2009, MSSE 41(3):687-708.
  - [NSCA16]: Haff & Triplett 2016, *Essentials of Strength Training and Conditioning*, 4th ed.
  - [SCH17]: Schoenfeld et al. 2017, JSCR 31(12):3508-3523.
  - [KIK17]: Kikuchi & Nakazato 2017, J Exerc Sci Fit 15(1):37-42.
  - [PET11]: Petersen et al. 2011, AJSM 39(11):2296-2303.

## BL-118 library entries (2026-12-07)
These are the 9 `content-exercises.js` entries for BL-118 (`planning/backlog.md`, BL-118 change 3), written against origin/Branch-1. They're ready to paste inside `const exerciseInfo = { … }`. The builder adds the usual `// v3.NNN (BL-118)` trailing comment. Each one has its ladder base's category, a `videoQuery` and 3 cues. The longest cue is 23 words, counted with `split(/\s+/)`, the same count `test-concise-cues.js` uses. None of the 9 names is already in the library.

```js
  'Table Row (knees bent)': {category:'pull', videoQuery:'table row bent knees bodyweight row beginner', cues:['Use a sturdy table; before getting under it, pull down hard on the edge. If it lifts or rocks, use another.','Lie under it, grip the edge shoulder-width, knees bent and feet flat, body straight from knees to shoulders.','Pull your chest to the edge, squeeze your shoulder blades together, then lower slowly to straight arms.']},
  'Table Row': {category:'pull', videoQuery:'table row bodyweight back exercise at home', cues:['Use a sturdy table; before getting under it, pull down hard on the edge. If it lifts or rocks, use another.','Legs straight, heels on the floor, body rigid from heels to shoulders; brace so your hips don\'t sag as you pull.','Pull your chest to the edge, elbows about 45° from your sides, pause a second, then lower under control.']},
  'Table Row (feet raised)': {category:'pull', videoQuery:'feet elevated inverted row table', cues:['Use a sturdy table; before getting under it, pull down hard on the edge. If it lifts or rocks, use another.','Heels on a chair that won\'t slide, at about table height, so your body is near horizontal and rigid.','Pull your chest to the edge and pause; if you can\'t touch it every rep, go back to the regular Table Row.']},
  'Towel Door Row': {category:'pull', videoQuery:'towel door row bodyweight back exercise', cues:['Loop a towel round both handles of an open door, facing its edge; tug hard first to check the handles hold.','Feet either side of the door near its base, arms straight, lean back with your body in one straight line.','Row your chest toward the door edge, squeezing your shoulder blades; walk your feet closer to make it harder.']},
  'Split Squat': {category:'lunge', videoQuery:'bodyweight split squat proper form', cues:['Take a long stride, back heel up, feet hip-width apart like train tracks, not a tightrope.','Drop straight down until the back knee nearly touches the floor; the front knee can travel forward over the toes.','Stay tall and push through the whole front foot to stand; finish all reps on one leg, then switch.']},
  'Single-Leg Glute Bridge': {category:'hinge', videoQuery:'single leg glute bridge proper form', cues:['Lie on your back, one foot flat and close to your hips, the other knee hugged to your chest.','Drive through the heel and lift until knee, hip and shoulder line up; keep both hips level, no tilting.','Squeeze and hold a second at the top; if your hamstring cramps, bring the foot closer to your hips.']},
  'Single-Leg RDL': {category:'hinge', videoQuery:'single leg romanian deadlift bodyweight form', cues:['Stand on one leg, knee soft; hinge at the hip so your chest tips forward as your free leg reaches back.','Keep your hips square to the floor; don\'t let the free hip open up toward the ceiling.','Stop at a strong hamstring stretch, before your back rounds; drive the hip forward to stand, a fingertip on a wall if needed.']},
  'Sliding Leg Curl': {category:'hinge', videoQuery:'sliding leg curl towel hamstring curl', cues:['Lie on your back, heels on sliders or towels on a smooth floor, and lift your hips into a bridge.','Keep your hips high as you pull your heels in toward your glutes; don\'t let them sag as your knees bend.','Slide your heels back out slowly over about three seconds; that slow return is what builds you toward the Nordic.']},
  'Diamond Push-up': {category:'push', videoQuery:'diamond push up proper form', cues:['Hands together under your chest, thumbs and index fingers touching to form a diamond; body straight head to heels.','Lower until your chest touches your hands, elbows tucked back along your sides, not flared out.','This loads the triceps and wrists more; if your wrists or elbows ache, move the hands slightly apart or drop to your knees.']},
```

**The base behind each category:**
- **Table Row (knees bent), Table Row, Table Row (feet raised), Towel Door Row → `pull`.** These follow Inverted Row, whose first cue already says "bar or sturdy table", and Pull-ups (or assisted) and Chin-up, which are also `pull`.
- **Split Squat → `lunge`.** It follows Bulgarian Split Squat, the next rung up. Bodyweight Squat, the rung below, is `squat`, so the two candidate bases disagree. A split stance is a lunge pattern, and `lunge` keeps the Split Squat's regions (Knee, Hip, IT Band/Outer Thigh) the same as the rest of its ladder above it.
- **Single-Leg Glute Bridge and Single-Leg RDL → `hinge`.** Both follow Glute Bridge.
- **Sliding Leg Curl → `hinge`.** It follows Nordic Curl.
- **Diamond Push-up → `push`.** It follows Push-up.

**Safety, in order:**
1. **The three table rows share an identical first cue on purpose.** They're one ladder, and the tip check should read the same at every rung. Pulling down on the edge is the right test: under load, the edge you hang from is pulled down and toward you, so that's the direction the table could tip. Pushing down on the table top tests nothing.
2. **Towel Door Row** uses the open-door, face-the-edge setup. Pulling in the door's own plane can't swing the door shut. The tug test checks the handles, which are the only failure point.
3. **The feet-raised row's chair** gets "won't slide". A chair sliding away mid-set drops the lifter's hips, so it's the second failure point on that rung.

**Needs the builder's attention in `index.html` (BL-118 criterion 4).** `regionsForExercise` reads `EXERCISE_REGION_OVERRIDE` before the category. Nordic Curl has an override, `['Knee','Hip']`, so Sliding Leg Curl needs the same entry. Without it, Sliding Leg Curl gets `hinge`'s Lower Back and Hip, and a resting knee isn't flagged. That breaks "regions equal the base's" and is a Care-safety gap: the sliding curl loads the knee flexors just as the Nordic does. None of the other 8 bases has an override, so their category alone matches.

**The Nordic dose, checked against [PET11].** The spec says 2×3-5 for the first 4 weeks, then 3×5-8.
- **What [PET11] used.** Petersen et al. 2011, AJSM 39(11):2296-2303, used the Mjølsnes et al. 2004 (Scand J Med Sci Sports 14(5):311-317) 10-week ramp:
  - week 1: 1 session of 2×5;
  - weeks 2 to 4: up to 3 sessions a week, at 2×6, then 3×6-8, then 3×8-10;
  - weeks 5 to 10: 3 sessions a week of 3 sets of 12, 10 and 8;
  - then 1 session a week in season.

  The start (2×5, once a week) and the weeks 5 to 10 block are confirmed in secondary descriptions of the protocol. The week 2 to 4 steps are from my reading of the trial's table and should be checked against the paper before anyone quotes them as Petersen's numbers.
- **The verdict: fair as a conservative introduction, but not Petersen's dose.** The spec's opening (2 sets, at most 5 reps) matches Petersen's week 1. After that the spec holds well below the trial: 3×5-8 is less than Petersen's week 4, and far below the 3×12/10/8 three times a week that produced the injury reduction. The lower dose is still defensible:
  - Cuthbert et al. 2020 (Sports Med 50(1):83-99, systematic review and meta-analysis) found that low-volume Nordic programs gave eccentric-strength and fascicle-length gains similar to high-volume ones. It also found that the high prescribed doses drive poor adherence.
  - Presland et al. 2018 (Scand J Med Sci Sports, doi 10.1111/sms.13085) found that a low-volume maintenance phase kept the architectural gains.
  - For an unsupervised home lifter, starting low limits the severe soreness that makes people drop the exercise.
- **What I'd change: one line, no numbers.** Re-word the BL-118 source note so it doesn't imply the dose is Petersen's. Something like: "[PET11] start (2×5, once a week), held at a lower volume per [CUT20]", with the new key [CUT20]: Cuthbert et al. 2020, Sports Med 50(1):83-99. The in-app "why" text should say the same.
- **Not a change, but worth noting.** The spec keys the 4 weeks to the date of the first logged Nordic set, not to sessions. A lifter who logs one Nordic session and then stops for 3 weeks comes back to 3×5-8 having done one exposure. A session count ("the first 4 sessions with a Nordic set, or 4 weeks, whichever comes later") would track the protocol's intent more closely. That would change BL-118's acceptance criterion 3, so it's the owner's call, not the builder's.

## Category audit and 7-day Bodyweight (2026-12-07)
Written against origin/Branch-1 `0da298d` (`APP_VERSION` 3.781, `SCHEMA_VERSION` 16). Node evaluated the real `exerciseInfo` (357 entries; `index.html` adds none inline), `programs`, `PROGRAM_DAY_COUNT_VARIANTS`, `EXERCISE_MOVE`, `CARE_TYPE_TAG` and the home pools. The rest figures come from the real `restUnitKind`, `getDefaultRestSeconds` and `getRestReasonLabel`. The migration figures come from the real `relocateStampedEntries`, run over a fixture store. No app code or tests were changed.

### A. How I judged "wrong"
The owner already settled what a category means (BL-59, owner yes 2026-11-08; BL-40 for Wall Squat). A category says how the app **treats** a movement, not only which body part it works:
- loaded strength patterns get a pattern category (`push`, `pull`, `squat`, `hinge`, `lunge`, `shoulder`, `arms`, `calf`, `isolation-leg`);
- mobility, rehab moves, holds and drills that are never taken near failure go to `core`. That gives them no RIR label, no warm-up ramp, no accumulation set and mobility rest.

So Chair Pose, Chaturanga, Deep Squat Hold, Horse Stance, Wall Slides, Shoulder CARs and Band Dislocates are `core` **on purpose**, and I don't relist them. An entry counts as an error here only if its category breaks that rule, or if no category can describe it (section C). The visible problem left after that is the Learn **label** "Core" on 99 stretches, rehab moves and Tai Chi forms. Section D fixes it as a display-only change.

### B. Correction table (clear errors)
| # | Exercise | Now | Proposed | Why | Owner? |
|---|---|---|---|---|---|
| 1 | Dip (Bar/Ring) | `arms` | `push` | A multi-joint press (pecs, front delts, triceps), loaded and taken near failure. `arms` flags only Elbow/Wrist and Hands/Fingers, so a resting **shoulder** is never flagged, and dips load the shoulder in end-range extension [MCK21]. | Yes (muscle-group totals) |
| 2–14 | 13 grappling drills: Hip Escape (Shrimping), Bridge & Roll (Upa Escape), Technical Stand-up, Guard Retention Drill, Knee Slice Pass, Torreando Pass, Combat Base Drill, Double Leg Takedown, Single Leg Takedown, Rear Naked Choke Drill, Armbar from Guard Drill, Mount Control & Maintenance, Positional Sparring (Guard Retention) | `core` | new `grapple` (section C) | Partner technique work labelled "Core" that flags only Lower Back. BJJ injuries cluster at the knee, shoulder and elbow [BJJ24]. | Yes (new category; muscle-group totals) |
| 15 | Sprawl Drills | `kick` | `grapple` | Takedown defence. BL-59 put it in `kick` because no grappling category existed; Learn now labels it "Striking". Moving it re-opens BL-59's choice, so it's the owner's call; it can stay `kick` if preferred. | Yes (re-opens BL-59) |
| 16 | Wall Sit | `squat` | `core`, plus the overrides below | The same isometric hold as Wall Squat (isometric), which BL-40 filed `core` under BL-59's hold rule. As `squat` it counts as quad hypertrophy volume, rests 150 s as a "compound" and adds a 4-minute warm-up allowance to the day. | Yes (muscle-group totals) |

**What changes for the lifter.** "Unchanged" means checked with the real tables.

**1. Dip (Bar/Ring) → `push`.** It's in Calisthenics d1 at all 7 day counts (`4×8-12`; `3×8-12` at 1 day).
- **Learn label:** Arms → Push.
- **Care regions:** Elbow/Wrist and Hands/Fingers become Shoulder, Elbow/Wrist and Chest. A resting shoulder or chest now flags dips. A resting Hands/Fingers no longer does.
- **Care swap:** on Calisthenics (a home pool), none today, because no `arms` alternative is in the pool. After the change it's "Push-up (partial range)", "reduces end-range shoulder loading".
- **Rest:** 90 s "Hypertrophy · isolation" → 150 s "Hypertrophy · compound".
- **RIR label:** "0–2 RIR" → "1–3 RIR".
- **Warm-up:** now eligible. The ramp appears only when the logged dip load reaches 30 lb (`WARMUP_MIN_WORKING_WEIGHT_GENERIC`). The day's time estimate doesn't change, because d1 already has an eligible lift.
- **Load step:** 2.5 lb → 5 lb floor (or 2% of e1RM if that's larger).
- **MET:** 4 → 5.5.
- **Compound:** Dip can now be one of Progress's lead lifts (`progressLeadLifts`). Accumulation doesn't apply, because Calisthenics isn't in `VOLUME_MODIFIER_PROGRAMS`.
- **Muscle group:** Arms → Chest & Shoulders. That moves past weeks' Arms and Chest & Shoulders set totals and the landmark labels (read-time; no stored data changes). The BL-20 ledger counts by name and is unchanged.
- **Icon:** unchanged (`EXERCISE_MOVE` tricepsExt).
- **Test re-pins:** `test-exercise-substitution.js` `CROSS_ALLOWED` gains `Dip (Bar/Ring) -> Triceps Dip` and `Triceps Dip -> Dip (Bar/Ring)`. The two Close-Grip pairs already listed become same-group and stay harmless.

**2–15. The grappling drills → `grapple`.** They're in Grappling at every day count (all `noWeight`), and Sprawl is also in MMA.
- **Learn label:** Core (Striking for Sprawl) → Grappling.
- **Care regions:** Lower Back alone becomes Knee, Hip, Lower Back, Shoulder, Elbow/Wrist and Neck (Sprawl today: Hip, Knee, Ankle/Foot).
- **Care swap:** Bird Dog stays first (Sprawl: Hip CARs → Bird Dog).
- **Rest:** needs the rule in section C, or Double Leg Takedown `5×5` jumps from 45 s to 240 s "Strength range · low reps", and Technical Stand-up `3×6/side` from 45 s to 90 s. With the rule, rep drills get 60 s and timed drills and rounds 60 s, against today's 45 s mobility and 60 s rounds.
- **RIR label:** none, as today. That needs `grapple` in `RIR_NO_LABEL_CATEGORIES`, or the default gives a technique drill "0–2 RIR".
- **MET:** 4 → 6 [CMP11].
- **Muscle group:** Core → Combat, which has no landmark. A grappler's Core sets drop to their trunk work: Grappling d1 alone puts 15 drill sets into Core today. Past weeks' Core totals and year-recap Core sets change (read-time).
- **Learn search:** "core" stops finding these; "grappl" finds them.
- **Unchanged:** warm-up (not eligible), compound, icon (every drill has an `EXERCISE_MOVE`).
- **Test re-pins:** `test-category-corrections.js` pins Sprawl = `kick` (MOVED.kick) and its group = Combat. The group stays Combat; the category pin moves.

**16. Wall Sit → `core`.** It's used only as a Care swap (the `squat` and `isolation-leg` alternatives and a Hypertension swap). It's in no program slot.
- **Same change:** add `'Wall Sit': ['Knee','Hip']` to `EXERCISE_REGION_OVERRIDE` and `'Wall Sit': null` to `EXERCISE_SUBSTITUTE_OVERRIDE`, as Wall Squat (isometric) has. Without them a resting knee stops flagging it, because `core` flags Lower Back.
- **Learn label:** Squat → Core.
- **Care regions:** unchanged (the override).
- **Rest:** 150 s → 45 s "Mobility" when `noWeight`, or 90 s otherwise.
- **Warm-up allowance:** no longer added.
- **Load step:** 5 → 2.5. **MET:** 6 → 4.
- **Muscle group:** Legs (Quads) → Core.
- **RIR:** none either way (a timed row).
- **Guards:** `test-region-override.js` 149 and 178 assert the `squat` swap *is* Wall Sit (category-independent, unaffected). Add Wall Sit to the region-override sweep's count.

### C. Classes with no right category, and the smallest fix
1. **Grappling (13 drills, plus Sprawl).** The smallest fix is one new key, `grapple`, in every category table in one version, as BL-59 did for `calf`. `test-category-corrections.js` criterion 4 sweeps for gaps.
   - `RB_CATEGORY_LABELS`: `grapple: 'Grappling'`.
   - `CATEGORY_TO_REGIONS`: `grapple: ['Knee','Hip','Lower Back','Shoulder','Elbow/Wrist','Neck']`.
   - `CAT_TO_ICON`: `grapple: 'core'` (fallback only).
   - `CATEGORY_MET`: `grapple: 6`.
   - `CATEGORY_LOAD_INCREMENT`: `grapple: 2.5` (unused; the rows are `noWeight`).
   - `MUSCLE_GROUP_MAP`: `grapple: 'Combat'`.
   - `SUBSTITUTION_MAP`: `grapple: {alts:['Bird Dog','Hip CARs'], why:'keeps the trunk and hips moving with no partner and no impact'}`.
   - `RIR_NO_LABEL_CATEGORIES`: add `'grapple'`.
   - `restUnitKind`: `if(cat === 'grapple') return unitKind ? 'rounds' : 'drill';`, with `REST_BY_UNIT.drill = {sec: 60, label: 'Technique drill · short reset'}` [PRAC].
   - Not in `WARMUP_ELIGIBLE_CATEGORIES` or `COMPOUND_CATEGORIES`.
2. **Mobility, stretching and rehab moves filed `core` (99 entries).** The category is right by BL-59's rule; the label isn't. Section D.
3. **Lower-leg front (Tibialis Raise, Heel Walk, Banded Dorsiflexion).** `calf` would be the antagonist; the audit said so for D-9. They stay `core`, and their regions are already overridden. Section D labels Tibialis Raise "Strengthen". Heel Walk and Banded Dorsiflexion have no `EXERCISE_MOVE` and keep "Core". Giving Banded Dorsiflexion `'mobility'` would make it "Mobility".
4. **Neck (Neck Bridges, 4-Way Neck Isometric).** No neck category exists. Their regions are overridden and correct. Section D labels 4-Way Neck "Mobility" through its move, and Neck Bridges keeps "Core". Left as is: low traffic, and both read acceptably.
5. **Board-sport drills (Surfboard Pop-Up, Skimboard Run-and-Drop, Wakeboard Edge Transition: `jump`) and the paddle simulations (`core`).** Their treatment fits: no RIR, plyometric or mobility rest, no goal sets. Debatable, so left.

### D. The label fix (display only, no behaviour change)
`exerciseCategoryLabel(cat, name)`. When `cat === 'core'` and `EXERCISE_MOVE[name] === 'mobility'`, it returns `CARE_TYPE_TAG[name]` capitalised ("Stretch", "Strengthen" or "Mobility": Care's own tag for the same card), else "Mobility". Otherwise it behaves as today. Both callers pass the name: the routine-builder rows and `buildExerciseSearchResultHtml`.
- **Measured result (grappling excluded):** 75 entries read "Mobility" (yoga and partner poses, CARs, foam rolling, Tai Chi forms, breathing, jaw and nerve glides, five Pilates mat moves). 12 read "Stretch" (the wrist, neck, calf, hamstring, pec and IT-band stretches, and Pigeon Pose). 12 read "Strengthen" (Quad Set, Straight Leg Raise, Terminal Knee Extension, Clamshell, Side-Lying Hip Abduction, Tibialis Raise, Eccentric Wrist Extension, Grip Strengthening, Prone Y-T-W Raises, Isometric Shoulder Hold, Single-Leg Balance, Chin Tucks).
- **Still "Core", correctly:** planks, crunches, carries, hanging raises and Bird Dog (its move is `corePlank`).
- **Still "Core", acceptable:** the BL-59 holds (Chair Pose, Warrior II, Chaturanga, Deep Squat Hold, Horse Stance, Bow Stance, Wall Squat).
- **Behaviour:** none. Search ranking still matches on the stored category text.
- **Owner?** No; display only.

### E. Safety gaps found on the way (not category changes)
These come from BL-59's settled `core` holds, which flag only Lower Back. The established fix is `EXERCISE_REGION_OVERRIDE`, as BL-40 did for Wall Squat. Each needs a matching `EXERCISE_SUBSTITUTE_OVERRIDE` entry (`null`, or a named swap), because an override name never falls back to the category swap.
- **Chaturanga** (yoga, 10 slots): `['Shoulder','Elbow/Wrist','Chest']`.
- **Downward Dog** (10) and **Double Downward Dog (Stacked)** (3): `['Shoulder','Elbow/Wrist']`.
- **L-sit Hold** (8; Calisthenics, Climbing) and **Tuck L-sit Hold**: `['Shoulder','Elbow/Wrist','Lower Back']`.
- **Chair Pose** (10), **Partner Chair Pose** (6), **Horse Stance Hold** (3) and **Deep Squat Hold** (24, including Bodyweight's Core & Mobility day): `['Knee','Hip']`.
- **Warrior II** (28), **Partner Warrior II Flow** (3) and **Bow Stance Transitions** (3): `['Knee','Hip']`.
- **Triceps Dip** (`arms`; after section F it's in no program, but it's still a swap target from Dip): `['Shoulder','Elbow/Wrist']` [MCK21]. Bench dips need the most shoulder extension of the dip variants.

### F. The 7-day Bodyweight plan
**Design:** the 6-day plan unchanged, with its Full Rest day (d7) turned into an easy walk-and-mobility day. That's BL-119's own recommendation, and the app's rule for every other program's 7-day plan: "n=7 shares n=6's training days, and the extra slot is a light rest-tagged day" (`test-configurable-training-days.js` 105–112). Days d1–d6 copy `PROGRAM_DAY_COUNT_VARIANTS.bodyweight[6]` exactly (labels, plates, durations and rows). The variant's `short` ("The 6-day plan, plus one deliberately easy recovery day") and `overview` ("The 6-day plan unchanged, with the rest slot turned into light mobility. Even training daily, one day should load nothing near failure.") stay word for word, and both become true.

| Day | Label / sub | Plate | Exercises (all `noWeight:true`) |
|---|---|---|---|
| d1 | Day 1 · Upper A | p-red 25, ~35 min | Push-up 3×6-15; Table Row 3×6-15; Pike Push-up 3×6-15; Table Row (knees bent) 3×6-15; Diamond Push-up 2×6-15 |
| d2 | Day 2 · Lower A | p-blue 20, ~35 min | Split Squat 3×6-15/leg; Glute Bridge 3×6-15; Bodyweight Squat 3×6-15; Sliding Leg Curl 3×6-15; Plank 3×20-45s |
| d3 | Day 3 · Core & Mobility | p-yellow 15, ~25 min | Hollow Body Hold 2×20-45s; Side Plank 2×20-45s/side; Bird Dog 2×6-15/side; Cat-Cow Mobility 2×10; Deep Squat Hold 2×20-45s |
| d4 | Day 4 · Upper B | p-green 10, ~35 min | Pike Push-up 3×6-15; Table Row 3×6-15; Push-up 3×6-15; Towel Door Row 3×6-15; Superman Hold 2×20-45s |
| d5 | Day 5 · Lower B | p-off 5, ~35 min | Bulgarian Split Squat 3×6-15/leg; Single-Leg Glute Bridge 3×6-15/leg; Nordic Curl 2×3-5; Single-Leg Calf Raise 3×6-15/leg; Side Plank 2×20-45s/side |
| d6 | Day 6 · Low-Impact Full Body | p-off 5, ~25 min | Bodyweight Squat 2×6-15; Incline Push-up 2×6-15; Table Row (knees bent) 2×6-15; Glute Bridge 2×6-15; Bird Dog 2×6-15/side |
| d7 | Day 7 · Mobility & Easy Cardio | p-white —, ~25 min, `rest:true` | note (the old 7-day d3 note, kept verbatim): "20-30 minutes of easy walking or cycling plus loose mobility, at conversational pace. Nothing is loaded near failure." |

**Checked against BL-119's rules** (computed with `test-bodyweight-rebuild.js`'s own counting: the easy days and the Diamond triceps slot are excluded):
- **Home equipment only:** every name is already in the 6-day plan, which passes BL-119 criterion 1 (BL-111 pool, no bar).
- **Dose:** every working row is 2–3 sets of 6–15 reps or 20–45 s. The two exceptions are BL-119's own: Nordic Curl 2×3-5 (BL-118's intro dose [PET11]) and Cat-Cow 2×10 (mobility).
- **Weekly direct sets per pattern:** push 12, pull 12, knee 9, hip 11, all within 9–12. Each pattern gets 2 hard days a week; counting the easy days: push 14, pull 14, knee 11, hip 13.
- **One day that loads nothing near failure:** d7 (`rest:true`, plateNum "—", not "OFF", which is the Strength 7-day test's rule). d3 and d6 are 2-set easy days too.
- **Honest trade-off:** there is no full rest day. That's what choosing 7 days means; d7 is the recovery day.

**Build notes:**
- **Tests:** in `test-configurable-training-days.js` 155–162, delete the Bodyweight special case, so `subs6 == subs7` holds for Bodyweight like every other program. Re-pin the `test-bodyweight-rebuild.js` criterion 7 hash, and extend its `WEEKS` to 7.
- **Home pools change unless kept.** The old 7-day plan is the only place 11 names enter Bodyweight's `homeSwapPool`: Bicycle Crunch, Burpees, Calf Raise, Chin-up, Decline Push-up, Inverted Row, Jump Squat, Mountain Climbers, Pull-ups (or assisted), Push-up to Plank and Triceps Dip. Seven of them also leave Calisthenics' pool.
  - Measured with the real `swapOptionsFor`, two **real Calisthenics slots** lose options: Dip (Bar/Ring) loses its only swap, Triceps Dip, and Muscle-up loses Chin-up.
  - Keep both pools identical: add the 11 names to `HOME_POOL_EXTRAS` with a comment. Whether bar moves should leave Bodyweight's pool is a separate owner question.
  - `HOME_EXERCISE_SUBS.bodyweight['Triceps Dip']` becomes unused (harmless; flag, don't delete).

### G. Migration notes for `ex:bodyweight:v7:…` (needs owner: stored-data change)
**Mechanism (as BL-119):**
- `SCHEMA_VERSION` 16 → 17.
- A frozen `BODYWEIGHT_OLD_LAYOUTS_V17 = {7: {d1: ['Push-up','Pike Push-up','Decline Push-up','Triceps Dip','Plank'], d2: ['Pull-ups (or assisted)','Chin-up','Inverted Row','Superman Hold'], d4: ['Bodyweight Squat','Bulgarian Split Squat','Glute Bridge','Nordic Curl','Calf Raise'], d5: ['Burpees','Mountain Climbers','Jump Squat','Push-up to Plank'], d6: ['Hollow Body Hold','Plank','Bicycle Crunch','Cat-Cow Mobility'], d7: ['Decline Push-up','Chin-up','Bulgarian Split Squat','Nordic Curl']}}`.
- `relocateStampedEntries` over variant 7 with backup key `migration-backup-v17`.
- A `finishBodyweight7Move` that runs after `finishBodyweightRebuildMove`, with its own pending flag and the stamp held at 16 until it succeeds.
- No `legacySlotOwners` entries are needed. Unstamped entries on a `v7:` key are never read as a slot's own (`legacyEntriesUnambiguous` is false on a day-count variant), so they're already excluded from suggestions, and history views still list them.

**Name-stamped entries that move** (verified with the real function):
| Old slot | Exercise | New slot |
|---|---|---|
| v7:d1:1 | Pike Push-up | v7:d1:2 (Upper A), **but only on dates with no Decline Push-up entry in d1:2** (see below) |
| v7:d1:4 | Plank | v7:d2:4 (Lower A) |
| v7:d2:3 | Superman Hold | v7:d4:4 (Upper B) |
| v7:d4:0 | Bodyweight Squat | v7:d2:2 (Lower A; the first match, ahead of d6:0) |
| v7:d4:1 | Bulgarian Split Squat | v7:d5:0 (Lower B) |
| v7:d4:2 | Glute Bridge | v7:d2:1 (Lower A; ahead of d6:3) |
| v7:d4:3 | Nordic Curl | v7:d5:2 (Lower B) |
| v7:d6:0 | Hollow Body Hold | v7:d3:0 (Core & Mobility) |
| v7:d6:1 | Plank | v7:d2:4 |
| v7:d6:3 | Cat-Cow Mobility | v7:d3:3 |
| v7:d7:2 | Bulgarian Split Squat | v7:d5:0 |
| v7:d7:3 | Nordic Curl | v7:d5:2 |

**Stay where they are:**
- **Still in its slot:** v7:d1:0 Push-up.
- **No longer written:** Decline Push-up (d1:2, d7:0), Triceps Dip (d1:3), Pull-ups (or assisted) (d2:0), Chin-up (d2:1, d7:1), Inverted Row (d2:2), Calf Raise (d4:4; Single-Leg Calf Raise is a different name), Burpees, Mountain Climbers, Jump Squat and Push-up to Plank (d5:0–3), and Bicycle Crunch (d6:2). Their history stays under the old key, where Progress and the by-name index (BL-96) find it.
- **Every unstamped entry** (logged before BL-51, v3.535).

**Stored swaps:**
- **Deleted:** `exercise-sub:bodyweight:v7:` at every old index whose exercise changed: d1:1–4, d2:0–3, d4:0–4, d5:0–3, d6:0–3 and d7:0–3. The lifter picks again (BL-73).
- **Kept:** d1:0 (Push-up).
- **Untouched:** substitute history under `:sub:` keys.

**Two edge cases the owner should know about** (both are `relocateStampedEntries`' existing rules, which BL-119 accepted too):
1. **"Never two entries for one date."** In the old Push day, Pike Push-up (d1:1) and Decline Push-up (d1:2) were logged on the same date. Pike's target is d1:2, so on any date where Decline already sits there, the Pike entry **stays at v7:d1:1** (now Table Row's slot). It's stamped, so it is never read as Table Row's history, and Progress still finds it by name. Nothing is lost; it just doesn't move.
2. **Two old slots feeding one new slot on the same date.** Plank (old d1:4 and d6:1), Bulgarian Split Squat (old d4:1 and d7:2) and Nordic Curl (old d4:3 and d7:3) each merge into one slot. If a lifter logged both old days on the same calendar date, the second entry is treated as "already there" and removed from its source. It can be recovered only from `migration-backup-v17`. This is rare (two training days on one date), but tell the owner to **export a backup before merging**.

**The owner sends:** "I confirm the 7-day Bodyweight rebuild as written: the 7-day plan becomes the 6-day plan plus an easy walk-and-mobility day; a schema 17 migration, with a backup first, moves each name-stamped `v7` entry to the slot that now holds its exercise and leaves everything else where it is; I've exported a backup."

### H. Which items need the owner
- **Needs the owner:**
  - #1 Dip, #2–14 grappling and #16 Wall Sit: they change read-time Muscle-group totals and landmark labels for past weeks. No stored data changes, and no migration is needed, as with BL-59.
  - #15 Sprawl: it re-opens BL-59's settled `kick`.
  - The 7-day Bodyweight plan: a stored-data change, schema 17.
- **No owner sign-off needed:**
  - The label fix (D): display only.
  - The region overrides (E): they add Care cautions and change no data. They are safety-relevant and should go first.
  - The `HOME_POOL_EXTRAS` additions: they keep today's swap lists.

### I. Checked and left (correct or debatable, not errors)
- **Settled earlier:** Leg Curl and Seated Leg Curl `hinge` (M-8); Cable Fly `push` (BL-98); the carries `core` (BL-71); the BL-59 holds and mobility moves `core`.
- **Grip twins:** Grip Strengthening (`core`, a Care rehab move) and Grip Strengthening (light) (`arms`, the loaded-elbow swap). They're inconsistent, but each fits its role.
- **Rehab moves:** Prone Y-T-W Raises, Eccentric Wrist Extension and the knee rehab trio stay `core`. Moving them to `shoulder`, `arms` or `isolation-leg` would give rehab work an RIR label ("Stop 0–2 reps short"), and add a warm-up allowance for the shoulder moves. That's worse than the label fix.
- **DB Shoulder Press** `shoulder` vs Overhead Press `push`: debatable.
- **Pike Push-up / Elevated Pike Push-up** `shoulder`: debatable.
- **Overhead Squat and Jerk Dip Squat** `oly`: correct.

**New source keys:**
- [MCK21]: McKenzie A. et al. 2021, "Glenohumeral Extension and the Dip: Considerations for the Strength and Conditioning Professional", Strength Cond J 43(1):93-100 (abstract and secondary summaries; the follow-up IJERPH 2022 study found that bench dips need the most shoulder extension of the variants). https://researchportal.scu.edu.au/esploro/outputs/journalArticle/Glenohumeral-Extension-and-the-Dip-Considerations/991012911500402368
- [BJJ24]: an integrative systematic review of jiu-jitsu injuries, Rev Bras Ortop 2024 (7 studies, 2,847 practitioners): knee most affected, then chest and ribs, then shoulder. A 2021 survey of 1,140 athletes (Orthop J Sports Med, doi 10.1177/23259671211062568): knee 27.1%, elbow prominent. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11193589/
- [CMP11]: Ainsworth et al. 2011, Compendium of Physical Activities, MSSE 43(8):1575-1581: wrestling 6.0 MET.

## Lying Leg Raise (floor) library entry (2026-12-08)
The owner asked for this on 2026-12-08. It was written against origin/Branch-1 `9228e10` (`APP_VERSION` 3.788). Line numbers are `index.html` at v3.788; the builder re-greps them. Baseline before writing: all 352 `test-*.js` suites passed.

**The gap.** Care offers "Lying Leg Raise (floor)" twice: `SUB_LYING_RAISE` (index.html:52240, for Hanging Leg Raise and Toes-to-Bar, fit for a resting Hands/Fingers, Elbow/Wrist or Shoulder) and `SUB_FLOOR_RAISE` (52242, for L-sit Hold and Tuck L-sit Hold, fit for a resting Shoulder or Elbow/Wrist, and deliberately not for a resting Lower Back). The name has no `exerciseInfo` entry, so it shows no cues and no video link wherever it appears (`buildDetailsHtml`, 33162, returns nothing without one).

**The entry.** It goes in `content-exercises.js`, beside `'Hanging Leg Raise'` (line 257). The builder adds the usual `// v3.NNN (BL-nn)` trailing comment. Each cue is 23 words, counted with `split(/\s+/)`, the same count the tests use.

```js
  'Lying Leg Raise (floor)': {category:'core', videoQuery:'lying leg raise lower back flat technique', cues:['Lie on your back, arms relaxed at your sides; don\'t press through your hands, so your shoulders, wrists and grip get a rest.','Press your lower back flat into the floor; lower your legs only as far as it stays flat, and stop if it aches.','Raise your legs by curling your pelvis up, then lower over about three seconds; bend your knees if your back starts to arch.']},
```

**Category: `core`.** It follows the rule BL-60 set for swap entries ("categories match the exercise they stand in for"). All four exercises it stands in for are `core` in `content-exercises.js`: Hanging Leg Raise (257), Toes-to-Bar (229), L-sit Hold (166) and Tuck L-sit Hold (184). It also fits BL-59's settled rule. The settled bases agree, so no judgement call was needed.

**Why each cue says what it says:**
1. **Arms at the sides, no pressing through the hands.** Both swaps exist to rest the hands, wrists, elbows or shoulders (their `why`: "no hanging on your grip or shoulders", "no weight on your hands or shoulders"). Many demo videos put the hands under the glutes or grip a bench or post behind the head. Both load the wrists or shoulders, so the cue rules them out by name.
2. **Lower back flat, and range set by it.** A straight-leg raise drives the psoas hard, and the psoas pulls on the lumbar spine. McGill's lab recorded its highest psoas activity during leg raises and resisted hip flexion (Juker et al. 1998, MSSE 30(2):301-310). It also found that leg raises carry a high spinal-compression cost for the abdominal work they give (Axler & McGill 1997, MSSE 29(6):804-811). That is why `SUB_FLOOR_RAISE` isn't offered for a resting lower back. For everyone else, the cue keeps the low back pressed flat, ties the range to it, and says to stop if it aches.
3. **Curl the pelvis, slow lowering, bend the knees.** "Curling the pelvis" matches Hanging Leg Raise's second cue, so the swap trains the same lower-ab action as its base and doesn't just swing the legs. The 3-second lowering matches the house wording in Sliding Leg Curl. Bending the knees shortens the lever. It's the regression for anyone whose back lifts before the legs reach the floor.

**Regions: no entry needed.** `regionsForExercise` (52179) gives a `core` name with no override `CATEGORY_TO_REGIONS.core`, which is `['Lower Back']` (52125). That is what it should flag. It's the one area the base raises still load once the hang or support is gone (their overrides list Lower Back too). It's also the region `SUB_FLOOR_RAISE` leaves off its `for` list on purpose. Don't add an `EXERCISE_REGION_OVERRIDE` entry: it would replace the category's regions, and it would then need its own `EXERCISE_SUBSTITUTE_OVERRIDE` entry (an override never falls back to the category swap). Without one, a resting lower back on this row gets `SUBSTITUTION_MAP.core`'s Bird Dog / Pelvic Tilt / Cat-Cow, which is the right advice. This is unlike BL-118, where Sliding Leg Curl needed Nordic Curl's `['Knee','Hip']`, because there the category's regions were wrong.

**Move icon: one `EXERCISE_MOVE` entry (recommended, not required).**
- `'Lying Leg Raise (floor)':'coreCrunch'`, beside `'Hanging Leg Raise':'pulldownPullup'` (index.html:15803).
- This deliberately does not copy the base. The bases' `pulldownPullup` icon draws a figure hanging from a bar, which is the very thing this swap removes. `coreCrunch` (15238) draws a figure on a floor line and is the icon the supine leg-lift family already uses: Boat Pose, The Hundred, Roll-Up, Double Leg Stretch and Teaser (Prep).
- Without the entry, `getExerciseIcon` (33151) falls back to the generic `core` figure, which is acceptable but less specific. No test requires the entry: criterion 1 of `test-exercise-library-coverage.js` sweeps slot names only, and this name is in no slot.
- Don't use `mobility`. It would relabel the row "Mobility" (`exerciseCategoryLabel`, 18505) and give it mobility rest (32210).

**Companion test change: needed, or the suite goes red.** `test-exercise-library-coverage.js` criterion 4 ("no exerciseInfo key is unreferenced", lines 82-98) builds its reference set from slots, `EXERCISE_SUBS`, `SUBSTITUTION_MAP`, `REGION_RELIEF`, the ladders and the home lists. It doesn't read `EXERCISE_SUBSTITUTE_OVERRIDE`, so the new key would count as unreferenced and fail. The fix is one line in that test, with a dated comment. The sandbox already loads `EXERCISE_SUBSTITUTE_OVERRIDE` (line 34) and the `SUB_*` constants.
```js
    for(const v of Object.values(EXERCISE_SUBSTITUTE_OVERRIDE)) [].concat(v || []).forEach(o => ref.add(o.name)); // 2026-12-08: Care's own swaps are reachable
```
The build's own test should check the real `exerciseInfo['Lying Leg Raise (floor)']`:
- category `core`, 3 cues, each 24 words or fewer;
- a cue mentioning the lower back;
- no cue telling the lifter to push, press or grip with the hands. Match on "hands under", "grip" and "press through your hands" outside a "don't";
- `regionsForExercise('Lying Leg Raise (floor)','core')` deep-equals `['Lower Back']`.

Sabotage: delete the entry, or set its category to `squat`, and the test must fail.

**Scope and data.** This is content only: no stored data changes and no migration. History logged under any name is untouched, and Muscle-group totals don't move, because the name was never in a slot. It's ready: no owner decision is needed beyond the request itself.

**Flagged, not part of this item.** Four other Care swap names have the same gap: no `exerciseInfo` entry, so no cues and no video.
- Isometric Calf Hold (wall-supported), `SUB_CALF_HOLD`;
- Feet-on Hang (open hand), `SUB_FEET_ON_HANG`;
- Neck Isometric (hand resistance), `SUB_NECK_ISO`;
- Vest or Backpack Walk (hands free), `SUB_VEST_CARRY`.

The companion test line above makes them easy to add later. A sweep ("every `EXERCISE_SUBSTITUTE_OVERRIDE` name has an `exerciseInfo` entry") would then pass only when all five exist, so it belongs with whichever item writes the other four.

**New source keys:**
- [JUK98]: Juker D, McGill S, Kropf P, Steffen T. 1998, "Quantitative intramuscular myoelectric activity of lumbar portions of psoas and the abdominal wall during a wide variety of tasks", Med Sci Sports Exerc 30(2):301-310.
- [AXM97]: Axler CT, McGill SM. 1997, "Low back loads over a variety of abdominal exercises: searching for the safest abdominal challenge", Med Sci Sports Exerc 29(6):804-811. From the abstract and secondary summaries (McGill 1998 review, PubMed 9672547). The exact leg-raise compression figures weren't checked against the full text, so don't quote numbers from it.

## Care swap library entries (2026-12-08)
The owner asked for this on 2026-12-08. It was written against origin/Branch-1 `0bcf8eb` (`APP_VERSION` 3.788). Line numbers are v3.788's; the builder re-greps them. Baseline before writing: `check.sh` passed and all 352 `test-*.js` suites passed. It follows the "Lying Leg Raise (floor) library entry (2026-12-08)" section (planning #411, build #412) and should be built after #412 (see "Order").

**The gap.** I swept every swap name in `EXERCISE_SUBSTITUTE_OVERRIDE` (index.html:52243) and `SUBSTITUTION_MAP` (52201) against the real `exerciseInfo`. Five names have no entry. One is Lying Leg Raise (floor), which #411 covers; the other four are below.
- Chin Tucks, the 4-Way Neck Isometric's swap, already has an entry (`content-exercises.js`:82), and so does every `SUBSTITUTION_MAP` alternative.
- Without an entry, a swap shows no cues and no video link.
- The add form and Learn search don't offer it either (`matchExerciseNames`, 52562).
- A row typed under the name gets no Care caution at all: `renderWorkout` reads regions only when `exerciseInfo[ex.name]` exists (34000).

The entries are what make these names real rows, so their regions matter from the same version.

**How the category was chosen.** Two settled rules apply:
- BL-60: a swap takes the category of the exercise it stands in for.
- BL-59: holds, mobility and drills never taken near failure stay `core`.

Where the two disagree (a dynamic base, a hold swap), the hold rule wins. That's how BL-124 settled Wall Sit: it is a BL-60 swap for `squat` work, and it's now `core` (owner yes 2026-12-08). Where the swap is the same kind of movement as its base, the base's category stands.

### The four entries
Each goes in `content-exercises.js` beside the base named, with the builder's `// v3.NNN (BL-nn)` trailing comment. Every cue is 24 words or fewer by `split(/\s+/)` (word counts in brackets). Each entry's last cue says what to do if it hurts.

**1. Isometric Calf Hold (wall-supported).** `SUB_CALF_HOLD` (52229), for Eccentric Heel Drop, Calf Raise, Standing Calf Raise and Single-Leg Calf Raise; fit for a resting Ankle/Foot or Shins. It goes beside `'Single-Leg Calf Raise'` (294).
```js
  'Isometric Calf Hold (wall-supported)': {category:'core', videoQuery:'isometric calf raise hold wall supported achilles', cues:['On flat floor, not a step, face a wall with your hands on it; rise onto the balls of both feet, about halfway up.','Hold still for 30 to 45 seconds at a steady, moderate effort, then rest two minutes; three to five holds, never shaking or straining.','Mild discomfort up to 3/10 that settles by next morning is fine; sharp pain, or pain that builds during the hold, means stop.']},
```
- **Category `core`.**
  - The bases are all `calf`, but they're dynamic. This is a static hold kept well short of failure, so BL-59's hold rule wins, as it did for Wall Sit.
  - It also matches Heel Walk and Banded Dorsiflexion, the other BL-60 ankle swaps, which are `core` with an ankle override.
  - As `calf`, it would take a 5 lb load step and count as Calves hypertrophy sets.
- **Cues (24, 24, 23).** The swap is offered when the ankle or shin rests. Its reason is "keeps the tendon loaded without movement", so the cues keep the load on the tendon and take everything else away:
  - **Flat floor, not a step.** A step lets the heel drop into loaded dorsiflexion. That's the Eccentric Heel Drop's job, and it compresses the Achilles insertion.
  - **Both feet,** so each side takes half.
  - **Mid-range, still, and at moderate effort,** with no shaking.
  - **The dose** (30–45 s holds, 2 min rest, 3–5 holds) is the published isometric protocol: 5 × 45 s with 2 min rest [RIO15][ONE19]. It's at a gentler effort than the protocol's 70% MVC.
  - **No claim of pain relief.** O'Neill et al. found heavy holds gave no acute pain relief in Achilles tendinopathy [ONE19], so the cue claims none. It keeps the tendon loaded, nothing more.
  - **The pain rule** is Care's house wording (3/10, settled by next morning). It's stricter than the pain-monitoring model [SIL07], which allows up to 5/10.

**2. Feet-on Hang (open hand).** `SUB_FEET_ON_HANG` (52230), for Hangboard Max Hang, Hangboard Repeaters and Lock-off Hold; fit for a resting Hands/Fingers only. It goes beside `'Lock-off Hold'` (136).
```js
  'Feet-on Hang (open hand)': {category:'pull', videoQuery:'feet on hangboard open hand hang finger rehab', cues:['Use a big edge or jug with all four fingers flat in an open hand; never crimp, which loads the finger pulleys hardest.','Keep your feet on a chair or the floor, carrying most of your weight; move weight onto your hands over weeks, not one session.','Hang about 10 seconds with your shoulders engaged; any sharp, pinching or lingering finger pain means stop and keep the fingers resting.']},
```
- **Category `pull`.** All three bases are `pull`, and they're hangs too (BL-59 left the hangboard holds `pull`). This is the same hang with the feet down, so BL-60's rule stands and the hold rule doesn't apply.
- **Cues (23, 24, 22).** The swap rests the fingers, and the cues cut finger load two ways:
  - **The grip:** an open hand on a big hold. The crimp loads the A2 pulley at about three times the fingertip force [SCH01].
  - **The weight:** the feet carry most of it. Load moves back onto the hands over weeks.
  - **"Shoulders engaged"** keeps the base entries' wording. The swap isn't offered for a resting shoulder: its `for` list is Hands/Fingers only.
  - **"Sharp or pinching finger pain means stop"** is the house wording, from Hangboard Max Hang's third cue.
  - **The 10 s hang** is practice convention, not trial evidence. It's deliberately short.

**3. Neck Isometric (hand resistance).** `SUB_NECK_ISO` (52231), for Neck Bridges; fit for a resting Neck or Upper Back. It goes beside `'4-Way Neck Isometric (hand or band)'` (390).
```js
  'Neck Isometric (hand resistance)': {category:'core', videoQuery:'neck isometric hand resistance exercise', cues:['Sit tall, chin slightly tucked; press your head into your palm front, back, then each side, without letting it move.','Start gently, about a quarter of your strongest push, for 10 to 15 seconds each way; build toward half over the weeks.','Keep your shoulders down and relaxed, and breathe. Stop if it hurts; tingling, numbness or pain spreading into an arm needs a doctor.']},
```
- **Category `core`.** The base, Neck Bridges, is `core`, and this is a hold, so both rules agree. It also matches its twin, 4-Way Neck Isometric (hand or band).
- **Cues (20, 22, 23).**
  - **The dose starts lower than the twin's.** This swap is offered when the neck itself is resting, so it starts at about 25% effort and builds toward 50%. The twin uses 50%, as does Neck Bridges' own coach cue (15 s at 50%).
  - **"Shoulders down and relaxed"** keeps the upper traps and upper back out of it; Upper Back is on its `for` list.
  - **The pain cue names the radicular red flags:** tingling, numbness, or pain spreading into an arm. Those need assessment, not exercise [BLA17].
  - **The evidence is modest.** Strengthening exercise for neck pain has moderate-quality support at best [GRO15], so the cues stay gentle and claim nothing more.

**4. Vest or Backpack Walk (hands free).** `SUB_VEST_CARRY` (52238), for Farmer's Carry, Farmers Carry (Heavy) and Suitcase Carry; fit for a resting Hands/Fingers or Elbow/Wrist. BL-75 dropped it for a resting shoulder. It goes beside `'Farmer\'s Carry'` (221).
```js
  'Vest or Backpack Walk (hands free)': {category:'core', videoQuery:'weighted vest walking posture technique', cues:['Wear a vest, or a backpack with its hip belt fastened, snug and high, so the weight rides on your torso and hips.','Keep your hands empty and your arms swinging loosely; don\'t hold the straps, since gripping is exactly what this swap removes.','Start light, about 10% of your bodyweight, and walk tall and braced; if your back or shoulders ache, take weight out or stop.']},
```
- **Category `core`.** All three carries are `core`, and this is a loaded walk, not a hold, so BL-60's rule applies directly.
- **Cues (23, 21, 23).**
  - **The hip belt** takes load off the shoulders [KNA04]. That matters because BL-75 found the straps press on the shoulders.
  - **Hands empty, and don't hold the straps.** Holding the straps is a common habit, and it would bring the grip back.
  - **10% of bodyweight** is a starting point from rucking practice, not trial evidence. A percentage needs no unit conversion.
  - **The pain cue** covers the two areas the walk still loads: the lower back and the shoulders.

### Companion lines
All four need a region override; three get an icon. An `EXERCISE_REGION_OVERRIDE` entry replaces the category's regions, and an overridden name never falls back to the category swap. So each override below comes with its own `EXERCISE_SUBSTITUTE_OVERRIDE` entry. ("BL-04 criterion 4" in `test-region-override.js` requires the same keys in both maps.) Without overrides, all four flag the wrong area:

| Name | Category regions today | Should flag |
|---|---|---|
| Isometric Calf Hold | `core` → Lower Back | Ankle/Foot, Shins (as Heel Walk) |
| Feet-on Hang | `pull` → Shoulder, Elbow/Wrist, Upper Back | Hands/Fingers, Elbow/Wrist, Shoulder (as the hangboard moves) |
| Neck Isometric | `core` → Lower Back | Neck (as 4-Way Neck Isometric) |
| Vest Walk | `core` → Lower Back | Shoulder, Lower Back |

Two of these misses matter most. Without its override, the feet-on hang would miss the fingers, which are the whole reason it exists. The vest walk would miss the shoulder that BL-75 ruled it out for.

`EXERCISE_REGION_OVERRIDE` (index.html, after `'Toes-to-Bar'`, 52174):
```js
  // v3.NNN (BL-nn): Care's own swaps flag what they still load, like the moves they stand in for.
  'Isometric Calf Hold (wall-supported)': ['Ankle/Foot','Shins'], // `core` (a hold), as Heel Walk
  'Feet-on Hang (open hand)': ['Hands/Fingers','Elbow/Wrist','Shoulder'], // as the hangboard moves
  'Neck Isometric (hand resistance)': ['Neck'], // as 4-Way Neck Isometric (hand or band)
  'Vest or Backpack Walk (hands free)': ['Shoulder','Lower Back'], // no grip; the straps press on the shoulders (BL-75)
```
`EXERCISE_SUBSTITUTE_OVERRIDE` (after `'Triceps Dip'`, 52261):
```js
  // v3.NNN (BL-nn): the swaps' own rows. The calf hold and feet-on hang are already the gentler option.
  'Isometric Calf Hold (wall-supported)': null, 'Feet-on Hang (open hand)': null, // v3.NNN (BL-nn)
  'Neck Isometric (hand resistance)': {name:'Chin Tucks', why:'gentle neck work with no resistance', for:['Neck']}, // v3.NNN (BL-nn): as 4-Way Neck Isometric
  'Vest or Backpack Walk (hands free)': SUB_BIRD_DOG, // v3.NNN (BL-nn): Bird Dog for a resting lower back; none for a resting shoulder
```
- **The Chin Tucks swap is written inline,** as 4-Way's is. Don't make it a new `SUB_*` constant. `test-category-corrections.js` (lines 100, 126 and 148) and `test-neck-isometric-swap.js` (line 118) load a fixed list of `SUB_*` names, so a new constant referenced from the map would throw there. `SUB_BIRD_DOG` is already on all those lists.
- **Verified** on a patched copy of v3.788, with the real `regionsForExercise` and `suggestSubstitute`:
  - the calf hold and the feet-on hang get no swap for any area they flag;
  - on the neck isometric, a resting Neck gets Chin Tucks;
  - on the vest walk, a resting Lower Back gets Bird Dog, and a resting Shoulder (alone or with the lower back) gets none.
- **The swap rows are flagged on the area they were offered for.** Each shows "consider skipping or lightening". That's deliberate, and it matches Wall Sit (BL-124) and Heel Walk: they still load that area. The gentler "keep it light" relief caution belongs only to Care's `REGION_RELIEF` moves. Adding these four there would change Care's own lists, which is a separate decision.

`EXERCISE_MOVE` entries are recommended, not required. No test requires them: criterion 1 of `test-exercise-library-coverage.js` sweeps slot names only.
- `'Isometric Calf Hold (wall-supported)':'squat'`, beside `'Single-Leg Calf Raise':'squat'` (15859). All four calf bases use `squat`; without the entry, the `core` fallback icon shows.
- `'Feet-on Hang (open hand)':'pulldownPullup'`, beside `'Lock-off Hold':'pulldownPullup'` (15768). The figure hangs from a bar. Without the entry, `pull` falls back to the barbell.
- `'Neck Isometric (hand resistance)':'mobility'`, beside `'4-Way Neck Isometric (hand or band)':'mobility'` (15852). This one changes behaviour, as it does for its twin: the row reads "Mobility" (`exerciseCategoryLabel`, 18504) and rests 45 s (`restUnitKind`). Both suit gentle 15-second holds.
- `'Vest or Backpack Walk (hands free)':'cardio'`, beside `'Walking':'cardio'` (15754). This changes only the icon. It's deliberately not the carries' `carry` icon, which draws weights in the hands: the very thing this swap removes.

### Test changes the build needs
I checked these on a patched copy of v3.788. With the entries and companion lines in, exactly four suites fail:
- `test-concise-cues.js`;
- `test-exercise-library-coverage.js`;
- `test-region-override.js`;
- `test-safety-cues.js`.

With the edits below, all 352 pass.
1. **`test-concise-cues.js`** (lines 57–59): 357 → 361 exercises and 1081 → 1093 cues, with a dated note. If #412 lands first, re-pin from its numbers (+4 exercises, +12 cues).
2. **`test-exercise-library-coverage.js`** criterion 4 (lines 82–98): the four keys are referenced only through `EXERCISE_SUBSTITUTE_OVERRIDE`. Add the line #411 specified, unless #412 already added it:
   ```js
       for(const v of Object.values(EXERCISE_SUBSTITUTE_OVERRIDE)) [].concat(v || []).forEach(o => ref.add(o.name)); // 2026-12-08: Care's own swaps are reachable
   ```
3. **`test-region-override.js`:**
   - Criterion 5 (line 68): the key count goes 39 → 43; extend the message.
   - "BL-71 criterion 4" (the `ADDED` object, about line 229): add `'Neck Isometric (hand resistance)@Neck': 'Chin Tucks'` and `'Vest or Backpack Walk (hands free)@Lower Back': 'Bird Dog'`. `lists` stays the three carries, because the vest walk's entry is a single swap, not a list.
4. **`test-safety-cues.js`** (the `added` list, about line 120): add the four names, with a dated comment.
5. **The build's own test,** new or as a block in `test-region-override.js`. It uses the real `exerciseInfo`, `regionsForExercise` and `suggestSubstitute`:
   - **Each of the four:** the category above, 3 cues of 24 words or fewer, a `videoQuery`, and one cue matching `/stop/i`.
   - **Regions:** `regionsForExercise` deep-equals the table above, for each name with its own category.
   - **Swaps:** `suggestSubstitute` returns
     - `null` for the calf hold on `['Ankle/Foot']`;
     - `null` for the feet-on hang on `['Hands/Fingers']`;
     - Chin Tucks for the neck isometric on `['Neck']`;
     - Bird Dog for the vest walk on `['Lower Back']`;
     - `null` for the vest walk on `['Shoulder']`.
   - **Content guards:**
     - the feet-on hang matches `/open hand/` and `/never crimp/`;
     - the vest walk matches `/hip belt/` and `/don't hold the straps/`;
     - the calf hold matches `/not a step/`;
     - the neck isometric matches `/tingling|numbness/`.
   - **The sweep:** every name in `EXERCISE_SUBSTITUTE_OVERRIDE` (lists flattened, `null`s skipped) and every `SUBSTITUTION_MAP` alternative has an `exerciseInfo` entry. It passes only once Lying Leg Raise (floor) exists too, so this build goes after #412.
   - **Sabotage:** delete the feet-on hang's region override, and both the regions check and BL-04's same-keys check fail. Delete any one entry, and the sweep fails.

**Order.** Build after #412 (Lying Leg Raise (floor)). That build adds the library-coverage line, and the sweep above needs its entry. If this one is built first, it adds the line itself and leaves the sweep for #412.

**Scope and data.** This is content and lookup tables only: no stored data changes and no migration.
- Care's suggestion text is unchanged: the same names and the same reasons.
- No program slot names these exercises, so no Muscle-group totals move.
- History logged under any of these names (only possible by typing them by hand) is untouched. Those rows now get cues and a caution.

It's ready to build. No owner decision is needed beyond the request itself.

**Flagged, not part of this item:**
- **A near-duplicate.** "Neck Isometric (hand resistance)" and "4-Way Neck Isometric (hand or band)" are the same exercise, and both will now show in Learn and search. The alternative is to point `SUB_NECK_ISO.name` at the existing 4-Way entry and not add this one. That would change a suggestion the user sees, and the frozen v3.524 snapshot in `test-region-override.js` (`Neck Bridges@Neck`, `@Upper Back`). So it's the owner's call; the entry above is the conservative route.
- **Hangboard icons.** `EXERCISE_MOVE` gives Hangboard Max Hang and Hangboard Repeaters `corePlank` (15768), which draws a plank, not a hang. `pulldownPullup`, which Lock-off Hold has, fits.
- **Routine builder defaults.** `defaultSetsFor` (BL-98) gives every hold 3×8-12 in the routine builder. That covers Wall Sit, the hangboard moves and now these four. A timed default for holds would be its own item.

**New source keys:**
- [RIO15]: Rio E, Kidgell D, Purdam C, et al. 2015, "Isometric exercise induces analgesia and reduces inhibition in patellar tendinopathy", Br J Sports Med 49(19):1277-1283 (5 × 45 s at 70% MVC, 2 min rest).
- [ONE19]: O'Neill S, Radia J, Bird K, et al. 2019, "Acute sensory and motor response to 45-s heavy isometric holds for the plantar flexors in patients with Achilles tendinopathy", Knee Surg Sports Traumatol Arthrosc 27(9):2765-2773. The same protocol at the Achilles gave no acute pain relief. https://pmc.ncbi.nlm.nih.gov/articles/PMC6706360/
- [SIL07]: Silbernagel KG, Thomeé R, Eriksson BI, Karlsson J. 2007, "Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy", Am J Sports Med 35(6):897-906. Checked against the abstract and secondary summaries only.
- [SCH01]: Schweizer A. 2001, "Biomechanical properties of the crimp grip position in rock climbers", J Biomech 34(2):217-223. In the crimp, the A2 pulley took about 3 times the fingertip force (in vivo, 16 fingers). https://pubmed.ncbi.nlm.nih.gov/11165286/
- [KNA04]: Knapik JJ, Reynolds KL, Harman E. 2004, "Soldier load carriage: historical, physiological, biomechanical, and medical aspects", Mil Med 169(1):45-56. Use hip belts where possible, to reduce pressure on the shoulders. https://pubmed.ncbi.nlm.nih.gov/14964502/
- [GRO15]: Gross A, Kay TM, Paquin JP, et al. 2015, "Exercises for mechanical neck disorders", Cochrane Database Syst Rev CD004250. Strengthening has moderate-quality evidence at best, and none of the evidence is high-quality. https://www.cochrane.org/CD004250
- [BLA17]: Blanpied PR, Gross AR, Elliott JM, et al. 2017, "Neck Pain: Revision 2017", J Orthop Sports Phys Ther 47(7):A1-A83, the neck-pain clinical practice guideline. Radiating arm pain is its own category, and it needs assessment. Cited for the guideline's structure only; no figure is quoted from it, and it wasn't re-checked online this session.
