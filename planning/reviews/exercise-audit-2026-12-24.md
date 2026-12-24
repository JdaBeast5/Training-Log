# Exercise and program audit, 2026-12-24

Scope: every program on `origin/Branch-1` at commit `3d7f633` (app version 3.905). That is all 26 top-level programs, every style (13 medical, 6 combat, 2 cycling, 6 watersports, 3 yoga) and every day-count variant. It also covers the exercise library (395 entries), substitutes, body-region flags, the progression, deload, RPE/RIR, rest and readiness logic, and the evidence text shown to users. It was checked against the previous audit (`planning/program-audit.md`) and the backlog cards it produced.

How this was done:
- **Numbers were computed from the real code, not read by eye.** Node loaded the real `programs`, every `*_STYLES` constant, `PROGRAM_DAY_COUNT_VARIANTS`, `exerciseInfo`, `EXERCISE_MUSCLES`, `EXERCISE_SUBS` and `EXERCISE_REGION_OVERRIDE`. It used the same extraction the clinical-review generator uses, then called the app's own `getDefaultRestSeconds`, `restUnitKind`, `targetRirLabel` and `exerciseGroups` on every row.
- **Weekly sets per muscle** use fractional counting: 1 set for each main muscle and 0.5 for each helper, from the app's own `EXERCISE_MUSCLES`. They are written as direct / fractional / days per week.
- **Test baseline:** `check.sh` passes on the live branch, including all 431 `test-*.js` suites, with version parity at 3.905.
- **Citations:** all 68 DOIs in the content files resolve in the DOI registry. Crossref titles were checked for the 2025–2026 citations.
- **Nothing in the repo was edited.** This file is the only output.

Data-safety rule used for every fix below: logged history is keyed by an exercise's position in its day.
- **History-safe:** appending a row at the end of a day; any change to copy, cues, rest, labels or regions; any render-time rule.
- **Needs the owner's own approval:** inserting, replacing, moving or renaming a row, and any change that alters a stored swap choice. These need a `SCHEMA_VERSION` / `runMigrations()` step and are marked **NEEDS OWNER (stored data)**.

---

## 1. Summary

**Overall verdict: sound, with a short list of real fixes.** The big fixes from the November audit hold in today's code:
- the program gate on added volume;
- the clinical RPE cap;
- body-region overrides;
- double progression on every set;
- unit-aware rest;
- the low day-count rebuilds;
- the Bodybuilding Upper Detail day;
- the accessory appends;
- the hypertension isometrics;
- the Olympic % bands;
- the Neck Bridge replacement.

Every programmed exercise has a library entry with cues. No substitute crosses the jump category. Every citation DOI resolves. The core lifting programs meet current guidance on most muscles:
- **ACSM 2026:** at least 2 sessions a week, 2–3 sets of the main lifts, about 10 or more weekly sets per muscle for size.
- **Pelland 2026:** a volume and frequency dose-response.

**What is wrong is mostly at the edges:**
- A few injury-area flags miss the joint that an exercise actually loads. This is the main safety item.
- The 6- and 7-day Bodybuilding split claims "every muscle twice a week" but doesn't deliver it, and it repeats one lift.
- In RPE mode, two effort targets disagree with each other.
- The Powerlifting 3-day plan turns its "volume" lifts into heavy days in RPE mode.
- Some substitutes swap to a different muscle.
- The cycle card still calls the follicular phase the "best window".
- Three endurance programs call themselves "polarized" when they are built pyramidal.

**Counts by severity** (clinical findings are counted separately, in section 4):

| Severity | Count | Meaning |
|---|---|---|
| Safety | 2 | Could let someone load an injured area without a warning, or skip a landing prerequisite |
| Wrong | 8 | The app tells the user something incorrect or self-contradictory, or under-doses what it promises |
| Outdated | 5 | Was common practice or wording, but current evidence says otherwise |
| Minor | 11 | Wording, consistency or small dosing improvements |
| **Total** | **26** | Plus 15 questions for the clinician (section 4) and 9 items I couldn't verify (section 5) |

**Owner sign-off needed** (they change stored data or history keys):
- W3(b): replace the duplicate row in Bodybuilding 6/7-day Pull B.
- W6: remove wrong-muscle substitutes, because a saved swap would silently revert.
- M3: move Bodybuilding's second leg curl to another day.

Everything else is copy, cues or render-time rules, or an append to the end of a day.

---

## 2. Findings by program

Line numbers are `index.html` on origin/Branch-1 unless another file is named.

### 2.1 Cross-cutting: engine, regions, library (affects many programs)

#### S1 (Safety): Several programmed moves don't flag the joints they load
- **Where:**
  - `CATEGORY_TO_REGIONS` at 56802 and `EXERCISE_REGION_OVERRIDE` at 56818;
  - entries in `content-exercises.js`: Battle Ropes 430, Pike Push-up 177, Sun Salutation Flow 95.
- **What's wrong.** When a user marks a body area as resting in Care, an exercise shows a caution only if its category maps to that area. These programmed moves miss the obvious joint:
  - **Battle Ropes** (cardio) flags ankle, knee, shins and outer thigh, but not shoulder, elbow/wrist or hands. It appears on the surfing, kite, SUP, kayak, skim and wakeboard days. Surfing is a shoulder-focus program.
  - **Burpees, Burpee Broad Jumps, Mountain Climbers and Surfboard Pop-Up Drill** don't flag elbow/wrist or shoulder, though all of them load the hands in a push-up position. Burpees appear in 10+ programs.
  - **Pike Push-up** flags shoulder only, not elbow/wrist. BL-154 fixed the same gap for Handstand Hold.
  - **Sun Salutation Flow** (which includes chaturanga and down dog) and **Synchronized Sun Salutation** flag lower back only.
  - **Med Ball Rotational Throw** flags shoulder only, not lower back or hip.
  - **Dragon Flag** flags lower back only. The shoulders hold the whole body.
  - **Calf Stretch and Heel-to-Toe Walk** flag lower back, not ankle/foot.
- **Evidence.** This is a logic gap, not a science question: the joints named are the ones carrying load in each movement.
- **Fix.** Add these entries to `EXERCISE_REGION_OVERRIDE`, each with a matching `EXERCISE_SUBSTITUTE_OVERRIDE` entry. Use `null` where no single swap fits, as BL-121 did:

  | Exercise | Regions to flag |
  |---|---|
  | Battle Ropes | Shoulder, Elbow/Wrist, Hands/Fingers |
  | Burpees, Burpee Broad Jumps | Shoulder, Elbow/Wrist, Knee, Ankle/Foot |
  | Mountain Climbers | Shoulder, Elbow/Wrist, Hip, Lower Back |
  | Surfboard Pop-Up Drill | Shoulder, Elbow/Wrist, Knee, Ankle/Foot |
  | Pike Push-up | Shoulder, Elbow/Wrist |
  | Sun Salutation Flow, Synchronized Sun Salutation | Shoulder, Elbow/Wrist, Lower Back |
  | Med Ball Rotational Throw | Shoulder, Lower Back, Hip |
  | Dragon Flag | Lower Back, Shoulder, Neck |
  | Calf Stretch | Ankle/Foot |
  | Heel-to-Toe Walk | Ankle/Foot, Knee |

  Test: the real flag function, with each area resting.
- **Stored data:** none (render-time).

#### W1 (Wrong): In RPE mode, the row's effort label and the weekly RPE target disagree
- **Where:**
  - `RPE_BY_CYCLE_WEEK` at 34466: weeks 1–4 are RPE 7.5 / 8 / 8.5 / 9;
  - the badge text at 35492;
  - `RIR_TARGETS.strength` at 35153: "2–3 RIR (last set 1–2)".
- **What's wrong.** On a strength-range row (5 reps or fewer, such as Squat 5×5 or Bench 4×4-6), week 4 of RPE mode shows two targets at once:
  - the row says "2–3 RIR (last set 1–2)";
  - the badge says "Week 4 target: RPE 9, about 1 rep left".

  Week 3 (RPE 8.5) also falls outside the label. The lifter can't follow both.
- **Evidence.** Strength gains are flat across a wide range of reps left in reserve, so the last rep or two adds fatigue but no strength ([Robinson et al. 2024](https://doi.org/10.1007/s40279-024-02069-2)). The label is the better-supported target for heavy sets; ACSM 2026 also finds training to failure isn't needed ([Currier et al. 2026](https://doi.org/10.1249/MSS.0000000000003897)).
- **Fix (pick one, render-only):**
  - (a) cap the week target at RPE 8 on strength-range rows, keeping 9 for hypertrophy and isolation rows; or
  - (b) when RPE mode is on, show the week's target in the row label instead of the fixed band.

  I recommend (a), because it keeps one vocabulary. Test: a week-4 strength-range row whose label and badge agree.
- **Stored data:** none.

#### W4 (Wrong): Pike Push-up rests 45 seconds as "Mobility · easy pace" and is labelled for near-failure
- **Where:** `restUnitKind` at 35303 (`(cat === 'core' || cat === 'shoulder') && ex.noWeight` means mobility); `targetRirLabel` at 35201.
- **What's wrong.** Because Pike Push-up is filed under shoulder with no weight field, Bodyweight d1/d4 (and its variants) and Hybrid d5 give it:
  - a 45 s "Mobility · easy pace" timer;
  - the isolation label "0–2 RIR".

  The same move on Calisthenics d1 (with a weight field) gets 150 s and "Hypertrophy · compound". It is a compound, head-down press, and grinding it to failure ends with the head heading for the floor. That's 15 rows across programs.
- **Evidence.** For multi-joint work, rest above 60 s helps size, with little extra past about 90 s ([Singer et al. 2024](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/full)). Compound work is better kept 1–3 reps short ([Robinson et al. 2024](https://doi.org/10.1007/s40279-024-02069-2)).
- **Fix.** Exempt Pike Push-up (by name, the way `RIR_NO_LABEL_NAME` works) from the shoulder-plus-no-weight mobility rule, and give it the compound label "1–3 RIR". The same rule also gives L-sit and Dragon Flag 45 s; see M11.
- **Stored data:** none.

#### W6 (Wrong): Substitutes that swap to a different muscle or pattern
- **Where:** `EXERCISE_SUBS` at 16913: `'Lateral Raise': ['Face Pull', 'Pike Push-up']` (16981) and `'Wall Push-up': ['Push-up', 'DB Shoulder Press']` (16958).
- **What's wrong.**
  - Lateral Raise trains the side delt. Face Pull trains the rear delt and upper back. Pike Push-up trains the front delt and triceps. Neither keeps the muscle the row is there for.
  - Wall Push-up is the easiest horizontal press, used on clinical, senior and desk days. DB Shoulder Press is an overhead press and a large jump in difficulty. On the hypertension, prenatal and osteoporosis days it's a poor offer.
- **Evidence.** A substitute should match the main muscle and movement (the app's own rule, the header at 16911). Side delts grow from abduction work such as raises, not from rows or presses (ACSM 2026 on exercise selection).
- **Fix.**
  - Lateral Raise: Cable Lateral Raise or Band Lateral Raise (add library entries if missing), with Lean-Away DB Lateral Raise as the second.
  - Wall Push-up: Incline Push-up and Seated Chest Press (or Band Chest Press).
- **Stored data: NEEDS OWNER.** BL-73 makes a saved swap apply only if it's still listed. Anyone who swapped Lateral Raise to Face Pull, or Wall Push-up to DB Shoulder Press, would silently revert to the original. The safe path: add the new substitutes and keep the old ones as a third choice for one version, with a What's New line; or migrate saved swaps to the closest new substitute.

#### W7 (Wrong): The cycle card still says the follicular phase is the best window
- **Where:** `CYCLE_PHASES` at 51024: follicular `physical` at 51036 ("Often the best window for recovery and tissue repair — many report their best strength…") and ovulation `physical` at 51044 ("Often peak strength and power output for many").
- **What's wrong.** BL-13 fixed the `training` lines ("no reliable phase effect"), but the `physical` lines on the same card still say the opposite. BL-13b (recommended in the backlog) was never written.
- **Evidence.** Phase effects on performance are trivial at most, with no reliable effect on strength or gains ([McNulty et al. 2020](https://doi.org/10.1007/s40279-020-01319-3); [Colenso-Semple et al. 2023](https://www.frontiersin.org/articles/10.3389/fspor.2023.1054542)).
- **Fix.**
  - Follicular: "Energy often feels better once bleeding ends, though research finds no reliable phase effect on strength or recovery."
  - Ovulation: "Some people feel strong here; research doesn't show a reliable strength peak. A small rise in ligament laxity has been reported around this window."
  - Optionally drop the follicular "body handles carbohydrates efficiently" line (weak evidence).
- **Stored data:** none.

#### O3 (Outdated): "A lighter week prevents joint wear"
- **Where:** `TIPS_BY_PROGRAM.bodybuilding` at 44549.
- **What's wrong.** It states injury prevention as fact. No trial shows deloads prevent joint wear.
- **Evidence.**
  - A Delphi consensus supports deloads for managing fatigue, every 4–8 weeks ([Bell et al. 2023](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10511399/)).
  - A 2024 randomised trial found a full week off mid-programme gave the same muscle gain and slightly less lower-body strength ([Coleman et al. 2024](https://peerj.com/articles/16777)).
- **Fix.** "A lighter week every 4–6 weeks (the app schedules every 5th) lets fatigue clear so the next block starts fresh."
- **Stored data:** none.

#### M7 (Minor): The muscle-sets ledger in Analysis doesn't see bodyweight or home work
- **Where:** `EXERCISE_MUSCLES` at 59442; `computeWeeklyMuscleSets` at 59510 counts only sets with a weight.
- **What's wrong.** By design (BL-20) the ledger covers the four lifting programs, but users of the other programs see it too. Their ledger stays near zero:
  - 47 programmed strength moves have no entry, including Push-up, Table Row, Split Squat, Pike Push-up, Nordic Curl, Glute Bridge, Bodyweight Squat, Inverted Row, Dip, Chin-up, Pistol Squat, Single-Leg RDL and Box Pistol Squat.
  - "Back Squat" (used by Olympic, Running and Hyrox) has no entry either.
  - Bodyweight sets have no weight, so they would never count even with entries.
- **Fix.** Add entries for these moves. Count a bodyweight set when it has reps or a hold time. Or hide the ledger on programs it doesn't cover.
- **Stored data:** none (derived view).

#### M11 (Minor): Rest-category quirks
- L-sit Hold, Tuck L-sit and Dragon Flag rest 45 s, because the "core plus no weight means mobility" rule catches them (35303). These are near-maximal efforts; 90–120 s fits. Holds are already 120 s on the pull and shoulder categories.
- Leg Curl, Seated Leg Curl and Sliding Leg Curl rest 120–150 s as "Hypertrophy · compound", because their category is hinge. 90 s is enough for an isolation move ([Singer et al. 2024](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/full)). It's harmless; it only makes sessions longer.
- **Fix:** name-level exceptions next to `RIR_NO_LABEL_NAME`. **Stored data:** none.

### 2.2 Strength & Size (4-day default, 1–7 day variants)
- **Default (4-day): passes.**
  - Weekly sets: chest 10 at 2×/wk, side delts 6 direct / 9 fractional at 2×, hamstrings 12 at 2×, quads 13, lats 14, arms 6 direct / 13 fractional.
  - Effort: strength-range main lifts at 2–3 RIR, everything else 1–3 or 0–2.
  - The BL-39 appends are present: Lateral Raise on d1, Cable Fly and Overhead Triceps Extension on d4, Seated Leg Curl on d5.
- **M1 (Minor): the 2-day overview overclaims.** At 21981 it says "every pattern is trained twice a week". Hinge, horizontal press and horizontal row each appear once.
  - Fix: "Squat, press and pull get two sessions each; the hinge gets one."
  - Stored data: none.
- **M2 (Minor): the 5-, 6- and 7-day variants don't have the 4-day plan's BL-39 appends.** Upper · Hypertrophy at 22079 has no Cable Fly or Overhead Triceps Extension, so chest drops to 8 sets a week when someone adds a training day.
  - Fix: append Cable Fly 2×12-15 and Overhead Triceps Extension 3×10-12 to d4 of the 5/6/7-day variants.
  - Stored data: none (append).

### 2.3 Bodybuilding (5-day default, 1–7 day variants)
- **Default: passes on volume.** Chest 13 at 2×, side delts 10 at 2×, lats 14 at 2×, arms 9 direct / 16 fractional, calves 7. Quads (10) and hamstrings (9) are trained once a week. That's acceptable for a body-part split: frequency matters little for size once volume is equal ([Pelland et al. 2026, preprint](https://sportrxiv.org/index.php/server/preprint/download/460/967/908)).
- **M3 (Minor): two leg curls on the same day.** d5 has Leg Curl 3×12-15 (12900) and Seated Leg Curl 3×10-12 (12902) back to back. That's 9 hamstring sets once a week.
  - Fix: move Seated Leg Curl to the end of d6 (Upper Detail). Hamstrings then get 2×/wk.
  - Stored data: **NEEDS OWNER** (moving a row moves its history key; or append to d6 and leave d5, which is history-safe but adds 3 sets).
- **W3 (Wrong): the 6- and 7-day "Push/Pull/Legs ×2" doesn't train every muscle twice, and Pull B repeats one lift.** Overview at 22403; rows at 22439–22452 and 22496–22509.
  - (a) The overview says "every muscle twice a week". By the plan's own rows:
    - side delts 3 sets at 1×/wk;
    - hamstrings 6 at 1×/wk (Legs B has no hamstring work);
    - glutes and rear delts 1×/wk.

    For "the standard advanced split", side delts at 3 sets is far under the roughly 10 weekly sets ACSM 2026 gives for size.
  - (b) Pull B (22441–22442, 22498–22499) is Seated Cable Row 3×10-12 followed by Cable Row 3×10-12. The app's own `EXERCISE_CANONICAL` (16899) treats these as one lift, so it's 6 sets of the same row, and History and records merge the two slots.
  - **Fix:**
    - (a) Append Lateral Raise 3×12-20 to Push A (d1) and Seated Leg Curl 3×10-12 to Legs B (d7). Side delts become 6 at 2×/wk and hamstrings 9 at 2×/wk. Change the overview to "most muscles twice a week". History-safe (appends).
    - (b) Replace the second row of Pull B with Lat Pulldown (neutral grip) 3×10-12, or Single-Arm Cable Pulldown.
  - **Stored data:** (a) none; (b) **NEEDS OWNER** (a slot replacement; use the BL-35 `legacyName` pattern or a migration).
- **W8 (Wrong): the 4-day "bodybuilding-flavored" variant under-doses arms and side delts.** At 22353: biceps 2 direct / 6.5 fractional, triceps 2 / 6.5, side delts 3 at 1×/wk. ACSM 2026 gives roughly 10 weekly sets for size, and Pelland 2026 shows the steepest gains between low and moderate volume.
  - Fix: append to Upper A (d1) Overhead Triceps Extension 2×10-15 and Lateral Raise 3×12-20, and to Upper B (d4) Incline DB Curl 2×10-12. Arms become 4 direct / about 8.5 fractional and side delts 6 at 2×/wk, for about +8 min on d1.
  - Stored data: none (appends).
- **1-, 2- and 3-day variants: pass.** The BL-37 targets hold: the 3-day has chest 9, lats 12, quads 9, hamstrings 6 direct / 9 fractional, side delts 6.

### 2.4 Olympic Lifting
- **Passes.**
  - 5×2 competition lifts and 4×3 pulls at 240 s.
  - BL-42's bands match Prilepin's zones: 85–90% doubles in week 4, plus up to 3 singles at 90–95%; pulls at 90–110% of the lift.
  - RPE mode is off for these lifts (BL-02).
- **Note, no fix needed:** "Back Squat" here and "Squat" elsewhere are pooled through `EXERCISE_CANONICAL`, but Back Squat has no `EXERCISE_MUSCLES` entry (see M7).

### 2.5 Athletic / Plyo
- **Passes on dose.**
  - Jumps 3–4 × 3–5 at 90–120 s; heavy strength at 240 s.
  - About 50–60 foot contacts per lower-power session, well inside the usual 80–100 for intermediates.
  - Matches the plyometric review it cites ([Ramirez-Campillo et al. 2023](https://doi.org/10.1007/s40279-023-01825-0)).
- **S2 (Safety): Depth Jumps without the landing drill their own cue requires.**
  - Athletic d4 (13044, and 4-, 6- and 7-day variants at 23455/23499/23553) and Skimboarding d6 (15734) prescribe Depth Jump. Its cue says "First 4 weeks: do Drop Landing 3×5 instead", but neither day has a Drop Landing row to log.
  - On Wakeboarding d1 (15748) and Kite d2 (15816), Drop Landing is the last row, after Depth Jumps and Nordic Curls. The prerequisite drill is done last and fatigued, and in weeks 1–4 both rows show.
  - **Evidence.** Landing-skill progression before depth jumps is standard plyometric practice (NSCA; coaching practice, not trial evidence).
  - **Fix.**
    - Append Drop Landing (stick it) 3×5 to Athletic d4 (all variants) and Skimboarding d6.
    - For the first 4 weeks of a program, add a render-time note on the Depth Jump row: "Weeks 1–4: do the Drop Landing at the end of today instead of this."
    - Reordering the watersports rows would be cleaner but moves keys; not recommended.
  - **Stored data:** none (appends and a render-time note).
- The 2- and 3-day variants have no hinge (no deadlift or hamstring row). Minor; acceptable for a power plan.

### 2.6 Boxing / Kickboxing (6 styles)
- **Passes.**
  - 2-min rounds at 60 s rest match fight pacing.
  - Lifts are 3×5-8 at 1–3 RIR, twice a week.
  - The partner-drill release rule and pad rule (BL-06) are in the cues.
  - Tai Chi's falls claim is supported ([Sherrington et al. 2019 Cochrane](https://doi.org/10.1002/14651858.CD012424.pub2)).

### 2.7 Cycling (Road, Mountain)
- **O1 (Outdated): "polarized" doesn't describe the Road plan** (overview at 15537).
  - **What's wrong.** Of five ride days, three are hard: FTP threshold intervals 3×10 min, hill repeats 6×5 min, and sprints. Threshold work is exactly the middle zone a polarized plan keeps to a minimum. By time in zone the week is pyramidal: mostly easy, some threshold, a little very hard.
  - **Evidence.**
    - Polarized has only a small, outcome-specific edge ([Silva Oliveira et al. 2024](https://doi.org/10.1007/s40279-024-02034-z)).
    - Recreational athletes did better on pyramidal ([Rosenblat et al. 2025](https://doi.org/10.1007/s40279-024-02149-3)). The app's own source note says this.
  - **Fix (copy only):** "Structured power intervals inside a mostly easy week: a pyramidal mix (lots of easy riding, some threshold, a little very hard), which suits most non-elite riders."
  - **Stored data:** none.
- **M5 (Minor): interval rest is short for long intervals.**
  - FTP Intervals 3×10 min and Hill Repeats 6×5 min both rest 90 s (`REST_BY_UNIT.interval`, 35351).
  - Evidence: rest of about 2 min gave the best quality on 4-min intervals ([Seiler & Hetlelid 2005](https://doi.org/10.1249/01.mss.0000177560.18014.d8)). Threshold sets of 10 min commonly use 3–5 min (coaching practice).
  - Fix: interval rows of 4 min or more rest 180 s; under 4 min stay at 90 s.
  - Stored data: none.
- **Mountain: passes.**

### 2.8 Core & Stability
- **Passes.** McGill's three exercises, anti-rotation work and loaded carries. Weighted Russian twists and sit-ups are fine for healthy users.

### 2.9 Bodyweight (BL-119 rebuild)
- **Passes on structure.**
  - Upper/lower at 4+ days, 6–15 reps (a range that grows muscle when sets end near failure).
  - The Nordic starts at 2×3-5.
  - The ladders (BL-44, BL-118) are in place.
- **Has the W4 issue** (Pike Push-up rest and label) and **the S1 issue** (Pike Push-up wrist flag).

### 2.10 Jump Rope
- **Passes.** Tabata written as 8×20s with 10 s rest (BL-105); mostly 45 s resets.

### 2.11 Mobility & Flexibility
- **M12 (Minor): overview overclaim.** At 13288 it says "held long enough to change tissue". Gains in range from stretching come mostly from tolerance to the stretch, not a change in the tissue.
  - Fix: "held long enough to improve your range".
  - Stored data: none.
- A Nordic Curl at 3×5-8 on d4 is a lot for a mobility user's first weeks. The 2×3-5 start that the home programs use would suit it too.

### 2.12 Running
- **O1 again:** the overview at 13355 says "Polarized running", but the week has a tempo run (threshold) and intervals. It's pyramidal. Same copy fix as cycling.
- **Otherwise passes.**
  - A heavy lifting day for running economy is supported ([Llanos-Lagos et al. 2024](https://doi.org/10.1007/s40279-024-02018-z)).
  - 6×400 m at 90 s rest is standard.

### 2.13 Calisthenics
- **Passes.**
  - Muscle-up prerequisites are in the cue (10 strict pull-ups and 10 dips).
  - Front lever holds rest 120 s.
  - L-sit and Dragon Flag rest is in M11.

### 2.14 Powerlifting (5-day default and variants)
- **Default: passes.**
  - Each lift 2×/wk.
  - Top single at RPE 8 with 10% back-offs in RPE mode (BL-41). The first back-off set of 5 lands at about RPE 8, which is right.
  - Face Pull is on d5.
- **W2 (Wrong): the 3-day plan's "volume" lifts become heavy days in RPE mode.**
  - **Where:** `isTopSingleRow` at 34481 applies to any Squat, Bench Press or Deadlift row of 3+ sets of 5 reps or fewer on the powerlifting program. The 3-day variant (22850) is "one lift heavy, one for volume", but its volume rows are Deadlift 3×3 on d3 (22866) and Squat 3×5 on d5 (22876).
  - **What happens.** Both qualify, so in RPE mode d3 and d5 each open two top singles. Deadlift gets an RPE-8 single on d3 and again 48 h later on d5. Nothing tells the lifter the volume rows should be lighter.
  - **Evidence.** The variant's own design, and H-3 in the previous audit: volume work at about 70–75%. Strength gains are flat across reps left in reserve, so extra near-maximal exposure buys fatigue, not strength ([Robinson et al. 2024](https://doi.org/10.1007/s40279-024-02069-2)).
  - **Fix.** Treat only the first competition lift on a day as a top-single row. In RPE mode, cap the second lift at RPE 7 with no single. Also add "(about 75%)" to the two volume rows' sets text. The parser accepts a bracketed note (BL-76), and the sets text isn't part of the key.
  - **Stored data:** none.
- **1-, 2-, 4-, 6- and 7-day: pass.** The 4-day trains squat and deadlift once a week, which is acceptable with bench twice. The 6-day speed rows have their own names, so they don't trigger top singles (correct).

### 2.15 Powerbuilding
- **Passes.** Chest 14 at 2×, side delts 6 / 10 fractional at 2×, lats 13. The BL-39 appends are present (Pull-ups d4, Incline DB Press and Lateral Raise d6).

### 2.16 Swimming
- **O1 again:** "Polarized pool training" (13747), with a threshold swim day. Same copy fix.
- **Otherwise passes.** Repeats on short rest (20–30 s); the dryland shoulder work is honestly framed as "prehab, not proven prevention".

### 2.17 Watersports (6 styles)
- **Passes, except S1 (Battle Ropes flags) and S2 (Depth Jump and Drop Landing order).**

### 2.18 Rock Climbing
- **M6 (Minor): Hangboard Max Hang 6×10s rests 120 s.** Max-hang protocols usually rest about 3 min between hangs (López-Rivera & González-Badillo, coaching practice; see section 5).
  - Fix: a hold rest of 180 s for the hangboard rows.
  - Stored data: none.
- **O4 (Outdated): the shoulder-impingement causation tip.** At 44681: "skipping antagonist/external-rotation work is how shoulder impingement shows up months later". Masterclass `content-masterclasses.js:1004` has "add rowing and rear-delt work to prevent impingement".
  - Evidence: "impingement" as a mechanical cause is no longer the accepted model ([Lewis 2016](https://doi.org/10.1016/j.math.2016.03.009)), and no trial shows antagonist work prevents it.
  - Fix: "Climbing is pull-heavy; pushing and external-rotation work keeps the shoulder balanced and strong (sensible practice, not proven prevention)."
  - Stored data: none.

### 2.19 Boxing Strength & Conditioning
- **Passes.**

### 2.20 Desk Worker / Posture
- **O2 (Outdated): the program's premise is stated as fact.**
  - **Where:** short and overview at 13942; d3 note at 13966 (and 25979): "Breaking up sitting matters as much as the other six days combined."
  - **What's wrong.**
    - "Corrective training for upper/lower crossed syndrome — the postural pattern prolonged sitting produces" presents a descriptive model as a known cause and cure. The app's own source note (`content-citations.js`, `PROGRAM_SOURCES.desk.editorNote`) says it isn't backed by trials.
    - The d3 sentence is an unsupported comparison.
  - **Evidence.**
    - There is no consensus that posture or sitting causes back pain ([Swain et al. 2020](https://pubmed.ncbi.nlm.nih.gov/31451200/)).
    - Breaking up sitting improves blood sugar and insulin after meals (the app's own citation, [Gale et al. 2026](https://doi.org/10.1111/obr.70152)), not posture or pain.
  - **Fix.**
    - Short: "Strength and mobility for people who sit a lot."
    - Overview: "…built around the stiffness many people feel from long sitting…"
    - d3: "Breaking up long sitting every 30–60 minutes is one of the best-supported parts of this plan, for blood sugar and how you feel."
  - **Stored data:** none.

### 2.21 Hyrox
- **Passes on content.** The claim in the overview is in section 5.

### 2.22 BJJ / Grappling
- **Passes.**
  - The neck isometric replaced bridges (BL-35), with `legacyName` kept.
  - Every drill's cue has the release rule.

### 2.23 Pilates
- **Passes.**

### 2.24 Yoga (Flow, Hot, Partner)
- **M8 (Minor): Hot Yoga's ligament claims.**
  - At 16069: "Heat makes muscles feel looser than the ligaments underneath are, which is when overstretching injuries happen".
  - At 16084: "static holds in heat give overstretched ligaments longer to get hurt".
  - These are plausible cautions stated as mechanisms. A 2025 systematic review found no such injury signal ([Willmott et al. 2025](https://doi.org/10.1186/s40798-025-00917-7)), but I haven't read the full text.
  - Fix: "Heat can make you feel more flexible than usual; stay inside your normal range."
  - Stored data: none.

### 2.25 Hybrid Movement (BL-149 to BL-153)
- **Passes on structure.**
  - Power work first.
  - Upper and lower twice a week at 4 days.
  - The Jefferson Curl has prerequisites in its cue and swaps itself out for osteoporosis.
- **Pike Push-up** (d5) has the W4 issue. Chest (3 sets) and triceps (0 direct) are light, which suits a movement-focused plan.

### 2.26 Library and cues (`content-exercises.js`)
- **W5 (Wrong): the Dip cues contradict each other** (line 163).
  - Cue 1: "lower until your shoulders dip below your elbows".
  - Cue 3: "Lower until your shoulder is level with your elbow, not deeper, unless that's comfortable".
  - This was flagged in BL-25's status and is still unfixed.
  - Fix cue 1: "Support yourself on parallel bars or rings, then lower under control."
  - Stored data: none.
- **O6 (Outdated): the calf raise cues pause at the top, not the stretch.** Calf Raise (245) "Pause briefly at the top squeeze"; Standing Calf Raise has the same.
  - Evidence: calf training in the lengthened (bottom) range grew the gastrocnemius about twice as much as full range ([Kassiano et al. 2023](https://pubmed.ncbi.nlm.nih.gov/37015016/)).
  - Fix: "Pause 1–2 s in the bottom stretch; don't bounce out of it." Keep "full extension at the top".
  - Stored data: none.
- **M4 (Minor): wording that promises protection.**
  - Nordic Curl (94): "One of the best hamstring-injury-prevention exercises in sports science". Better: "In team-sport trials it roughly halved hamstring strains when done consistently ([van Dyk et al. 2019](https://bjsm.bmj.com/content/53/21/1362))."
  - Neck Bridges cue 4 (396): "makes those moments safer to handle". It's only reachable as a legacy swap-back, but it's still a safety promise. Drop the line.
- **M9 (Minor): the Bodybuilding protein tip.** At 44545: "4-5 protein-containing meals beats one huge dose". A 2023 trial (Trommelen et al., Cell Rep Med) found a single 100 g dose kept building muscle for 12 h.
  - Fix: "Spread protein over 3–5 meals; total daily protein matters most."
- **M10 (Minor):**
  - The Pause Squat cue (172) says the pause removes the "stretch-reflex crutch". The bounce is mostly stored elastic energy; say "the bounce out of the bottom".
  - The Leg Press cues 1 and 2 (280) say the same thing twice; replace cue 2 with "Lower as deep as you can while your lower back stays on the pad."

---

## 3. Confirmed right

These were checked in today's code, not taken from the card status:
- **BL-01 program gate.** `VOLUME_MODIFIER_PROGRAMS` (33294) is strength, bodybuilding, powerbuilding and powerlifting only. Goal and block sets never touch the clinical, senior, sport or skill programs, and jumps are excluded.
- **BL-02 / BL-69 clinical RPE cap.** `rpeTargetFor` (34652) caps medical and senior at RPE 7 and returns no RPE target for oly, jump or throw.
- **BL-03 / BL-70 / BL-121 / BL-154 region overrides** hold for calf raises, heel drops, leg curls, Nordic, hangboard, lock-off, neck isometric, Handstand (wrist), L-sits, hanging raises, carries, Wall Squat and the sled.
- **BL-05 / BL-06 / BL-05b cues:** the Depth Jump box height and prerequisite, the release rule on every submission drill, pads for clinch knees, and Neck Bridges as coach-only.
- **BL-07 and BL-65:** the performance goal spares strength-range work and powerlifting/powerbuilding.
- **BL-08 / BL-15 / BL-115 progression:** every working set at the top of the range, two short sessions before a decrease, reps held with no RPE (suites pass).
- **BL-09 readiness** compares weekly RPE with the week's own target (+1.0, ceiling 9.5; 61012–61013).
- **BL-10 effort labels** are on every rep-counted row: 3–4 RIR clinical, 3+ "fast" for speed work (35149).
- **BL-13 training lines** on the cycle card are correct (the `physical` lines are not; see W7).
- **BL-14 / BL-57 / BL-99 / BL-129 unit-aware rest:**
  - rounds 60 s, sprints 120 s, max holds 120 s, Tabata 10 s;
  - the "1–2 min" written on Wall Squat is honoured;
  - clinical "60–90 s" (35351).
- **BL-24 load steps** scale with strength (2.5% lower body, 2% upper, 5 lb floor).
- **BL-33 / BL-130 deload:** every 5th trained week, sets cut to about 55% and load by 15%, medical and senior set counts held. This matches the consensus that deloads cut volume first, every 4–8 weeks ([Bell et al. 2023](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10511399/)).
- **BL-34 e1RM:** `rpeAdjustedE1RM` (34673) counts reps in reserve and is used only for RPE-mode loads.
- **BL-35:** the 4-Way Neck Isometric replaced Neck Bridges on grappling d6, keeping its history name.
- **BL-36:** Drop Landing is on the wakeboard and kite landing days (but see S2).
- **BL-37 / BL-38 / BL-39 doses:**
  - Strength 4-day: chest 10 at 2×, hamstrings 12 at 2×, side delts 9 fractional at 2×.
  - Bodybuilding 5-day: chest 13, side delts 10, lats 14, all at 2×.
  - Bodybuilding 3-day: every target met.
  - Powerlifting 3-day: each lift 2×/wk.
  - Powerbuilding and Powerlifting appends present.
- **BL-40:** Hypertension Wall Squat 4×2 min with 1–2 min rest, 3×/wk, the protocol in [Edwards et al. 2023](https://bjsm.bmj.com/content/57/20/1317). The osteoporosis LIFTMOR note and the Achilles heavy-slow note are present.
- **BL-41 top single** (default Powerlifting) and **BL-42 Olympic bands** are within Prilepin's zones.
- **BL-44 / BL-118 / BL-119 / BL-126** bodyweight ladders and rebuild.
- **BL-59 / BL-122 / BL-123 / BL-124 / BL-156 categories:** calf, isolation-leg and grapple exist; Dip is a press; Wall Sit is a hold; Plyo Push-up is a throw.
- **BL-67:** no substitute crosses the jump category (re-scanned: 0 of 248 pairs).
- **BL-131 / BL-132 / BL-133 / BL-136:** no effort label on heel drops; shoulder Wall Slides below shoulder height; weight fields match the equipment; the pelvic-floor cue is fixed.
- **BL-153:** the Jefferson Curl swaps out for osteoporosis.
- **Library coverage:** all 333 distinct programmed exercise names have an `exerciseInfo` entry with cues.
- **Citations:** all 68 DOIs resolve.
  - The ACSM 2026 citation details are correct: Currier et al., MSSE 58(4):851-872 ([ACSM](https://acsm.org/resistance-training-guidelines-update-2026/)).
  - The 2025–2026 entries match their Crossref titles: Xin JAHA 2026, Rappelt Front Physiol 2026, Protzen SMO 2026, Offerhaus BMC 2026, APKASS 2026, ADA Standards 2026, Gale Obes Rev 2026.
  - The app doesn't cite Pelland in user text, so the 2025/2026 date confusion in the old audit doesn't reach users.
- **Test baseline:** `check.sh` and all 431 suites pass at 3.905.

---

## 4. For the clinician

This covers the Medically Modified programs (13 styles) and Senior Strength & Balance. These are questions and concerns only, with no proposed app changes; the clinician decides. The existing open question on Bariatric Early Recovery Day 6 (Bird Dog and Dead Bug, BL-135) stands as already asked and is not repeated here.

**Shared across these programs**
1. **No load progression.** The app never progresses sets, reps or holds automatically on these programs. Most rows are bodyweight at 2 sets of 10–12 with "3–4 RIR". Is that the right ceiling for users who stay on a program for months? Current guidance for most of these groups describes progressive moderate loading:
   - ACSM 2026 for healthy adults;
   - NSCA for older adults: 2–3 sets of 6–12 at 70–85% of one-rep max, plus power work ([Fragala et al. 2019](https://doi.org/10.1519/JSC.0000000000003230));
   - ADA/ACSM for type 2 diabetes ([Kanaley et al. 2022](https://doi.org/10.1249/MSS.0000000000002800));
   - UK osteoporosis consensus ([Brooke-Wavell et al. 2022](https://doi.org/10.1136/bjsports-2021-104634)).

   Should each program say when, and how, to move to a heavier version or to a standard program?
2. **Effort band.** The app enforces 3–4 reps in reserve (RPE 6–7). The senior program's own source text quotes ACSM 2026 as "stopping 2–3 reps short". Is 3–4 the intended band for every one of these groups, or only some?

**Senior Strength & Balance**

3. The overview says "power matters more than strength for fall risk as we age". Its source (Araújo et al. 2025, Mayo Clin Proc) is an observational study of power and death, not falls. Is that sentence acceptable?
4. Balance and functional work totals about 2 days a week. The Cochrane review found falls reductions with balance and functional exercise, and the largest effects at about 3 hours a week ([Sherrington et al. 2019](https://doi.org/10.1002/14651858.CD012424.pub2)). Is the dose enough to make the "fall-prevention" claim in the short description?

**Osteoporosis**

5. The program has no impact loading beyond walking. The UK consensus recommends moderate impact for most people without vertebral fractures, plus progressive resistance 2–3 days a week ([Brooke-Wavell et al. 2022](https://doi.org/10.1136/bjsports-2021-104634)). Should impact work appear, gated on "no vertebral fracture"?

**Hypertension**

6. The isometric Wall Squat runs 3×/wk, from the 2023 network meta-analysis of resting blood pressure ([Edwards et al. 2023](https://bjsm.bmj.com/content/57/20/1317)). A 2026 BJSM network meta-analysis of 24-hour blood pressure found the isometric evidence more limited, and combined and aerobic training more consistent (Mallmann Schneider et al. 2026, [press summary](https://bmjgroup.com/combined-exercise-and-hiit-linked-to-significant-falls-in-blood-pressure-over-24-h/)). Keep it as is, or reword its "ranked first" framing?

**Achilles**

7. Day 2 is titled "Mobility & Isometric Loading" and its note says isometric holds "calm acute pain while still loading the tendon". The day has no isometric exercise, only ankle circles and calf stretches. The app's library does have "Isometric Calf Hold (wall-supported)". The evidence for immediate pain relief from isometrics in Achilles tendinopathy is also doubtful:
   - a 2020 review found isometrics no better than isotonic exercise ([BMJ Open SEM 2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7406028/));
   - an Achilles trial found no immediate pain relief ([2020 trial](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7496962/)).

   Should the note change, or should the isometric hold be programmed?
8. Should the pain rule be numeric, for example the pain-monitoring model's "up to 5/10 during, settled by next morning"? The current wording is "discomfort is expected, stop for sharp or worsening pain". Does the 2024 Achilles guideline support the Calf Stretch cue "Tight calves are linked to Achilles pain" ([Chimenti et al. 2024](https://doi.org/10.2519/jospt.2024.0302))?

**ACL**

9. Day 4 prescribes Leg Curl 3×10 (light) for "post-surgical or non-surgical", with no note about graft type. After a hamstring-graft reconstruction, resisted knee flexion is often delayed. Should there be a graft caution?
10. The note sets a quad benchmark ("60%+ of the other leg"), but the week has no loaded quad exercise beyond quad sets and straight-leg raises. There is no knee extension in a protected range and no squat or leg press. The ACL evidence update stresses both ([van Melick et al. 2016](https://doi.org/10.1136/bjsports-2015-095898)). Is something missing for the later phase?
11. Is "reinjured at nearly seven times the rate" acceptable? It comes from Grindem 2016's raw rates (38.2% vs 5.6%), not an adjusted ratio.

**Shoulder**

12. "Rotator cuff work paired with scapular stabilization consistently outperforms rotator cuff work alone" (15042): is "consistently" supported? And should the program name move from "Impingement" to "rotator cuff related shoulder pain" ([Lewis 2016](https://doi.org/10.1016/j.math.2016.03.009))?

**Lower back**

13. The program is stabilization-only (McGill), framed as "stabilization before movement" and "rather than stretching into the painful area". Its day 2 note says "Weak or under-active glutes are a common, often-overlooked contributor" (15198). Current reviews find no exercise type clearly better than another for chronic low back pain:
    - [Hayden et al. 2021 Cochrane](https://doi.org/10.1002/14651858.CD009790.pub2);
    - motor-control exercise is no better than general exercise ([Saragiotto et al. 2016 Cochrane](https://doi.org/10.1002/14651858.CD012004)).

    Is the framing and the glute claim acceptable?

**Postpartum**

14. The day 7 note says "This program avoids crunches and sit-ups throughout" (14949), but Day 5 programs a McGill Curl-up, a partial curl-up. Is the curl-up intended, and does the note need to say so?

**Library cues used by these programs**

15. Is the "safe" wording on these two cues acceptable as written?
    - Isometric Shoulder Hold (`content-exercises.js:67`): "typically the safest way to keep a joint loaded early in a rehab timeline".
    - Pelvic Tilt (70): "One of the gentlest possible ways to reintroduce safe lower back movement".

---

## 5. Couldn't verify

1. **Wakeboarding:** "Over 40% of wakeboarders report an ACL tear" (overview). I couldn't find a primary source with that figure; the cited Starr & Sanders 2012 is a review.
2. **Taekwondo:** "hip mobility best predicts kicking performance". It's cited to Yilmaz & Ates 2025 (Kinesiology), which has no DOI in the app, and I couldn't find it.
3. **Climbing:** Zielinski et al., J Funct Morphol Kinesiol 2026. It has no DOI in the app and didn't turn up in a search. The finger-training findings it's used for are consistent with other trials.
4. **Jump Rope:** the citation reads "Sabau et al. 2025", but Crossref lists the first author's family name as "Maria" (doi 10.3390/sports13090307). It's probably a name-order swap; check the first author.
5. **Hyrox:** the overview says compromised running is "the quality that decides results". Secondary summaries of the program's own 2026 citation (Rappelt et al., Front Physiol) suggest stations, not running, separated elite finishers. I couldn't read the full text.
6. **Max-hang rest of about 3 min** (M6) is from López-Rivera & González-Badillo and coaching practice. I didn't get the primary text this session.
7. **The Pelland et al. dose-response paper** is reported as Sports Med 2026;56(2):481-505 by index records. I couldn't open the journal version, so the volume statements here use the preprint.
8. **Hot Yoga:** I read only the abstract of [Willmott et al. 2025](https://doi.org/10.1186/s40798-025-00917-7), so I couldn't confirm what it says about injuries.
9. **Muay Thai:** the Mohamad et al. 2016 citation (Walailak J Sci Technol) has no DOI; not checked.

---

## Sources
- ACSM 2026 position stand: https://acsm.org/resistance-training-guidelines-update-2026/ · https://doi.org/10.1249/MSS.0000000000003897
- Pelland et al. preprint: https://sportrxiv.org/index.php/server/preprint/download/460/967/908
- Singer et al. 2024: https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/full
- Robinson et al. 2024: https://doi.org/10.1007/s40279-024-02069-2
- Bell et al. 2023: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10511399/
- Coleman et al. 2024: https://peerj.com/articles/16777
- Kassiano et al. 2023: https://pubmed.ncbi.nlm.nih.gov/37015016/
- Silva Oliveira et al. 2024: https://doi.org/10.1007/s40279-024-02034-z
- Rosenblat et al. 2025: https://doi.org/10.1007/s40279-024-02149-3
- Seiler & Hetlelid 2005: https://doi.org/10.1249/01.mss.0000177560.18014.d8
- McNulty et al. 2020: https://doi.org/10.1007/s40279-020-01319-3
- Colenso-Semple et al. 2023: https://www.frontiersin.org/articles/10.3389/fspor.2023.1054542
- Swain et al. 2020: https://pubmed.ncbi.nlm.nih.gov/31451200/
- Gale et al. 2026: https://doi.org/10.1111/obr.70152
- Lewis 2016: https://doi.org/10.1016/j.math.2016.03.009
- van Dyk et al. 2019: https://bjsm.bmj.com/content/53/21/1362
- Llanos-Lagos et al. 2024: https://doi.org/10.1007/s40279-024-02018-z
- Ramirez-Campillo et al. 2023: https://doi.org/10.1007/s40279-023-01825-0
- Willmott et al. 2025: https://doi.org/10.1186/s40798-025-00917-7
- Edwards et al. 2023: https://bjsm.bmj.com/content/57/20/1317
- 2026 BJSM 24-h blood pressure network meta-analysis, press summary: https://bmjgroup.com/combined-exercise-and-hiit-linked-to-significant-falls-in-blood-pressure-over-24-h/
- Fragala et al. 2019: https://doi.org/10.1519/JSC.0000000000003230
- Sherrington et al. 2019: https://doi.org/10.1002/14651858.CD012424.pub2
- Brooke-Wavell et al. 2022: https://doi.org/10.1136/bjsports-2021-104634
- Kanaley et al. 2022: https://doi.org/10.1249/MSS.0000000000002800
- Isometric tendinopathy review 2020: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7406028/
- Achilles isometric trial 2020: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7496962/
- Chimenti et al. 2024: https://doi.org/10.2519/jospt.2024.0302
- van Melick et al. 2016: https://doi.org/10.1136/bjsports-2015-095898
- Hayden et al. 2021: https://doi.org/10.1002/14651858.CD009790.pub2
- Saragiotto et al. 2016: https://doi.org/10.1002/14651858.CD012004
