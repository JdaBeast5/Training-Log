# Bring your own routine, part 2: the exercise-auditor's spec

**Who and when:** the exercise-auditor, 2026-12-13, read-only, against `origin/Branch-1` a6a92f2 (**v3.798**). Line numbers are from that commit; re-grep them before building.

**Scope.** This covers the data and the rules under the owner's 2026-12-13 approval: a weekly split, a richer per-exercise row, and importing a written routine. The screens and the code plan belong to the design-engineer.

**Where the fixtures are:** `routine-parse-fixtures.json` in this folder (37 samples, 156 rows). Every `sets` string in it was run through the real `parseSetCount`, `parseTopRep`, `parseBottomRep`, `getSetFieldUnit` and `getRepRangeTier`, extracted from v3.798, and each gives the count, reps and unit intended. Every `match` and `candidatesInclude` name is a real `exerciseInfo` key (checked against `content-exercises.js`, 362 names).

Sources use `planning/program-audit.md`'s keys:
- [SING24]: rest;
- [REF23] and [ROB24]: proximity to failure;
- [DUR15]: rep duration;
- [PEL] and [ACSM26]: volume;
- [PREG19]: pregnancy;
- [AHA23]: blood pressure;
- [PRAC]: coaching practice. Wherever [PRAC] is the only basis, it's labelled.

One more source: [ZOU16], Zourdos et al. 2016, JSCR 30(1):267-275, the RIR-based RPE scale (RPE 10 = 0 RIR, so RPE = 10 − RIR).

---

## 0. What the code does today (facts the spec builds on)

- **What a stored row holds.** A custom row (`custom-ex:<key>:d<i>`) is `{name, sets}`, optionally with `superTag`, `group` (BL-101) or `noWeight`. Across the whole file, `ex.*` reads are `name` (163), `sets` (80), `noWeight` (9) and `superTag` (7), plus internal flags.
  - **No row field exists for** rest, effort, tempo, note, load or warm-up. Everything the engine knows about a prescription, it reads from the `sets` string.
- **Two names in one day share history.** A custom row's history key is `'c-' + slug(name)` (`slotIdOf`, 30952 area). So two rows with the same name in one day would share one history.
  - The add form already refuses a duplicate ("Already on this day", 45635). The import must hold the same rule (§2.6).
- **A note can't go in the `sets` string.**
  - `parseTopRep` strips only **one** trailing bracketed note.
  - `getSetFieldUnit` tests the whole string, so "3×10 (3s pause)" turns the field into seconds.
  - So the note needs its own field (§1).
- **Holds written in minutes don't progress.** `suggestRepProgression` reads a hold as `×N s`. "3×1min" gives no target, and so no progression. That's why short holds compile to seconds (§2.4).
- **Two alias tables already exist and disagree:**
  - `EXERCISE_NAME_ALIASES` (52873): two-way tokens db↔dumbbell and bb↔barbell, used by `matchExerciseNames`;
  - `IMPORT_NAME_ALIASES` (BL-29, beside `matchImportName`): whole names.
  - Its `'chin up' → 'Pull-ups (or assisted)'` contradicts the library's own `Chin-up`. "Chin-up" with the hyphen hits the exact index, but "chin up" doesn't.
  - **Flagged, not part of this item:** that BL-29 alias.
  - §3.3 makes them one table.
- **`matchImportName` drops "Lateral Raise (Dumbbell)".** `importEquipmentFits` treats any library name without a "DB" prefix as non-dumbbell, so the lift goes unmatched.
- **Distance rows read "reps".** "1×5km" and "4×400m" give `getSetFieldUnit` → `'reps'`. The distance field comes from `isDistanceExercise` instead.
  - **Pre-existing, flagged:** the authored "4×400m" rows behave the same way.
- **Clinical caps don't follow a routine.** `suggestRepProgression` and `groupProgression` return null for `program === 'medical' || 'senior'` (SAF-1, cap 0). A custom program is neither, so it doesn't inherit those caps.
- **The library has gaps** that real routines hit constantly. These are all unrecognised today, with no entry:
  - DB Bench Press, barbell Incline Bench, One-Arm DB Row;
  - Walking/Reverse Lunge, Goblet Squat, Hack Squat;
  - Kettlebell Swing, Shrug, Crunch, Preacher Curl, Pec Deck, Seated Calf Raise;
  - Sumo and Stiff-Leg Deadlift, T-Bar Row, Dead Hang, steady Rowing.

  **Recommendation (separate item, auditor-reviewed):** add these about 18 entries, with cues, category, regions and subs, **before** the import ships. Otherwise the first paste most people make shows 2–4 red rows.

---

## 1. The per-exercise fields

**The principle:** keep `sets` as the single prescription string the engine already parses (868 authored strings and every progression path read it). Add only what the string can't carry safely.

**Stored-data note:** the new optional keys go inside the existing `custom-ex:` entries. An absent key means today's behaviour, so no existing entry is rewritten and no `SCHEMA_VERSION` bump is needed. This is the same reasoning as BL-89's `blocks`. Because the stored shape grows, the new keys are **needs-owner (confirmation, no migration)**. Backups carry them inside the lists.

| Field | Stored as | Default | What the engine does with it (custom = run as written, BL-88) | If missing |
|---|---|---|---|---|
| **name** | `name` (library spelling when matched; as typed otherwise) | required | A matched name gets warm-ups, the RIR label, the drop set, the load step, the regions check, swaps and history pooling (BL-90). An unmatched name gets none of these. | The row can't be saved. |
| **sets** (count) | leading `N×` of `sets` | required; never defaulted silently (BL-91) | Logging rows, volume, session-length trimming (keeps at least 2 sets) and the deload cut **only if** blocks are on. | The row shows highlighted. `defaultSetsFor(name)` is offered as a suggestion that needs a tap, never applied by itself. |
| **target**: reps fixed or range, AMRAP, time or distance | rest of `sets`: `×8`, `×8-12`, `×AMRAP`, `×45s`, `×20-30s`, `×2min rounds`, `20 min`, `×400m`, `×5km` | required | Double progression: once every set reaches the top of the range in 2 sessions, add load (`computeSuggestedSet`). Bodyweight rows add +1 rep, and holds add +5 s up to 60 s, then "harder variation". Rest tier comes from `getRepRangeTier`. Distance and time rows don't progress. | `parseTopRep` returns null, so **progression is off** for that row, and the rest uses the generic default. Shown as needing review. |
| **per side** | suffix `/leg`, `/side` or `/arm` on `sets` (BL-76 strips it before reading reps) | off | Time and calorie estimates double the reps (`/side\|leg`). Progression reads per-side reps. | A per-side lift reads as half the work in estimates. Progression is unaffected. |
| **rest** | new `rest` (seconds) | absent, which means `getDefaultRestSeconds`: 240 s for strength reps, 150 s for compound hypertrophy, 90 s for isolation, 120/75 s for endurance [SING24] | The rest timer starts at it. The engine never changes it. A range is stored as its midpoint rounded to 15 s (2–3 min → 150), as `getDefaultRestSeconds` treats 3–5 min. | The evidence-based default applies. Nothing breaks. |
| **effort**: RPE or RIR | new `effort: {kind:'rpe'\|'rir', min, max}` | absent | Shown as the row's target. RPE is shown as written; conversion for any comparison is RPE = 10 − RIR [ZOU16]. Where the RPE rules compare a logged RPE with the target, they use this in place of `rpeTargetFor`'s value. The RPE-9+ deload signal stays advice only. | Today's behaviour: the computed RIR label for a matched lift (BL-90 rule), and none for an unmatched one. |
| **tempo** | **no field**: kept in `note` as "Tempo 3-1-1-0" | — | Nothing. Rep durations of 0.5–8 s give similar hypertrophy [DUR15], so tempo doesn't earn a field. The parser must still **recognise** it, so that "3-1-1-0" is never read as reps (fixture F24). | Nothing breaks. |
| **note** | new `note` (≤ 140 characters) | absent | Shown under the row. The engine never reads it. | Nothing. |
| **group** | the existing `superTag` (a pair) or `group:{kind:'circuit', size, roundRest}` on the first member (BL-101) | none | A superset is byte-identical to today. In a circuit, weighted members still get load suggestions (`computeSuggestedSet` takes no group kind). Weightless members don't climb on their own, and the group adds a round once every member tops its range twice, up to +2 rounds (BL-102). | Exercises run one after another, with full rest between each. |
| **warm-ups** | new `warmup: false`, written **only** when the plan lists its own warm-up sets for that lift | absent, which means auto: the ramp for a matched lift in `WARMUP_ELIGIBLE_CATEGORIES`, with the global pref (`loadWarmupSetsPref`) winning | `false` hides the ramp for that row. | It could double the plan's own warm-ups. Harmless otherwise. |
| **start weight** (from "@ 80 kg", "225x5x3" or "Set 1: 80 kg x 8") | new `seed: {value, unit}` | absent | Used as a fallback prior (no step-up) **only** when there's no Platestep or imported history. The order is own slot → BL-96 → BL-97 imported → seed. It disappears once a set is logged. Nothing is written to an `ex:` key (D6 as amended). | The first session asks for a weight (UX-70), as today. |
| **load %** | **no field**: the percentages go in `note`; §3.5 decides whether a `seed` is offered | — | Nothing. The app has no percentage prescriptions (0 of 868 authored strings), and custom days are one fixed week. | — |

**What's deliberately left out:**
- **Per-set different reps:** a pyramid becomes a range plus a note (F18). One rep target per row is what the progression engine reads.
- **Week-by-week waves** (5/3/1 weeks, a written deload week): only week 1 is imported. Later weeks go to `laterWeeks` and are shown, not run (F08, F32). The app's own deload is BL-89's switch.

---

## 2. The grammar

**The pipeline:** source text → lines → classify each line → parse the rows → resolve names (§3) → safety checks (§4) → the review screen (UX-74's builder). Only confirmed output is saved, through `createCustomProgram(name, n, days)` and `saveCustomExercises`.

### 2.1 Sources
- **Paste and .txt:** used as they are.
- **.csv:** one row per exercise.
  - **Delimiter:** comma, semicolon or tab, whichever is most frequent in line 1.
  - **Quotes:** RFC-4180.
  - **Decimal comma:** accepted when the delimiter is `;`.
- **.docx:** paragraphs become lines, and table rows become tab-joined lines. That's the same as a TSV.
- **Photo or PDF via Live Text:** pasted text, marked `source:'ocr'` (enables §2.5).
- **AI read:** §5.

### 2.2 Normalising a line (before anything else)
- Normalise to NFKC.
- Strip leading bullets, numbering and markers: `•`, `-`, `*`, `▪`, `>`, `1.`, `1)`, `(1)`, `A1.`, `A1)`. Keep `A1`/`B2` as a group tag (§2.7).
- Strip emoji and `**`/`__`.
- **Dashes:** an en or em dash between digits becomes `-`. Between words it becomes a separator.
- **The multiplier:** `x`, `X`, `×`, `✕` or `*` **between digits** (optional spaces) becomes `×`. A word ending in "x" is never a multiplier (as `parseSetCount`).

### 2.3 Classifying a line (the first rule that fits wins)
1. **Week header:** `^week\s*\d+`. The first one opens week 1. A **second** one switches to `laterWeeks` until the end. Warning `MULTI_WEEK`.
2. **Day header.** A line with **no prescription** (§2.4), and either:
   - (a) a weekday: `mon|monday|tue|tues|tuesday|wed|weds|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday`, possibly joined by `/`, `&`, `,` or `and`; or
   - (b) `day\s*\d+`, `workout\s*[A-Z0-9]`, `session\s*\d+`; or
   - (c) one of the day words (push, pull, legs, upper, lower, full body, arms, back, chest, shoulders, conditioning, cardio, core, finisher), followed by an optional `A`/`B`/`1`/`2` and an optional `day`; or
   - (d) a line ending in `:`.

   The label is the text left after the weekday or `Day N` and the separators (`:`, `-`, `–`, `(…)`). An empty label becomes null, and the app shows "Day N". `(optional)` sets `optional: true`. A line that is one of the day words plus `: <rows>` (F01) is a header with its rows inline, split on `,` and `;`.
3. **Rest day:** a header whose label is `rest`, `off` or `recovery`. It's recorded in `restDays` and never becomes a day.
4. **Group header:**
   - `N rounds`, `x N`, `×N`, `circuit` or `giant set`, with an optional rest phrase (`N s|min rest (between|after each) round`). Opens a circuit (§2.7).
   - `EMOM N` / `E2MOM`: the rows that follow get the note "EMOM N min: start each set on the minute". Warning `EMOM_NOT_TIMED`. No timer: the interval timer (UX-95) runs work/rest, not "work then the rest of the minute".
5. **Exercise row:** the line holds a prescription (§2.4), or it's a single line under an open group with a leading count ("10 KB swings"), or it's a CSV/TSV data row.
6. **Plan note:** a sentence holding an effort, rest or safety phrase but no exercise ("Keep everything around RPE 7-8", "Don't push through any knee pain"). It goes to `planNotes`, shown on the summary and **never copied onto rows**. Effort ones add warning `PLAN_LEVEL_EFFORT` (F16).
7. **Prose:** a greeting or sign-off, or a sentence of 6+ words with no number. It goes to `ignored`, collapsed under "Ignored text". Nothing in it is guessed (F16).
8. **Anything else** goes to `unparsed`, shown highlighted with the text as written (F34).

**Schedule:**
- **`weekdays`:** every day header has a weekday.
- **`order`:** none do.
- **Mixed:** `order`, with warning `MIXED_SCHEDULE`. The weekdays are kept on the days for the builder to show (F35).
- **Two headers on one weekday:** flag `WEEKDAY_TWICE`.
- **One header on two weekdays** ("Mon/Thu") is **one** day with two weekdays (F07).

### 2.4 The prescription (each pattern is matched, removed from the line, then the next is tried; whatever text is left is the name)

| Pattern (after §2.2) | Result |
|---|---|
| `N×R`, `N×R-R`, `N × R` | sets N, reps |
| `N sets (of\|x\|×)? R(-R)? reps?` | same (F17) |
| `R reps? × N` | sets N, reps R (BL-57's trailing form) |
| `N-M × R` (a set range) | sets **N** (the lower: never invent volume), note "N-M sets written", review `sets` (F29) |
| `N×(AMRAP\|max\|max reps\|as many as possible)` | `N×AMRAP` (F20) |
| `R,R,R…`, `R/R/R…` or `R-R-R…` with **3 or more** numbers | sets = count, reps `min-max`, note "Reps by set: …", review `sets` (F18). Two numbers joined by `-` are a range, never per-set reps. |
| `W×R×N` with W ≥ 20 | load W, reps R, sets N, review `sets`, `load` (F19) |
| `Set k: W unit x R` lines under a name (a share from Hevy or Strong) | sets = count, reps `min-max` of the lines, `seed` = the most common W, review `sets` (F31) |
| `N×T s\|sec\|secs\|seconds` | `N×Ts` |
| `N×T min` with T ≤ 2 on a non-cardio row | `N×(60T)s`, so holds still progress (F10). Otherwise `N×Tmin`. |
| `T min` / `T-T min` alone | `T min` (`parseSetCount` reads it as one block) |
| `N×D(m\|km\|k\|mi\|yd)`, or `D(k\|km\|mi\|m)` alone | `N×Dkm` etc. `5k` becomes `1×5km`. "@ 5k pace" is a note, never a distance: a distance after `@` or before `pace` is a pace (F11). |
| per side: `/leg`, `/side`, `/arm`, `each leg`, `per leg`, `each side`, `per side`, `e/s`, `es`, `ea`, `each`, `per arm`, `each arm`, `l/r`, `/ea` | the suffix `/leg`, `/arm`, or `/side` for the rest (F09) |
| effort: `@ RPE x`, `RPE x`, `@x RPE`, `RPE x-y`, `x RIR`, `RIR x`, `RIR x-y`, `x-y reps in reserve`, `leave x in the tank`, `to failure`, `AMRAP` on every set | `effort` (F02, F23). "to failure" gives RIR 0 and the note "To failure". |
| a bare `@x`: x ≤ 10 (or ends in .5) | RPE x, review `effort`. If x > 10, it's load x in the unit found or null, review `load` (F29). |
| load: `@ W kg\|lb\|lbs\|#`, `W kg`, `BW`, `bodyweight`, `+W kg` | `seed` (`BW` gives the note "Bodyweight"; `+W` gives the note "+W kg") (F30) |
| percent: `P%`, `P% x R`, `@ P%`, `P% 1RM\|of max\|of TM\|TM` | `load.percent` with `of` = `1rm`, `tm` or `unknown`. A list of `P% xR` reads sets = count and reps as above. A trailing `+` on the last set gives the note "(last set: as many as you can)" (F08). |
| rest: `rest T`, `T rest`, `r=T`, `R: T`, `(rest T-T min)`, `T'` (minutes), `T"` or `T''` (seconds), `m:ss` | `rest` seconds (F22) |
| tempo: `tempo dddd` or `dddd tempo` (digits and X), `d-d-d-d`, or a 4-character `[0-9X]{4}` after `@` and before nothing else | `tempo`, written with hyphens. A bare 4-digit number with no "tempo" and no `@` is **not** tempo (it stays in the note). `@ dddd` gives review `tempo` (F24). |
| `+ drop set`, `drop set`, `last set AMRAP`, `back-off`, `pause`, `weighted` | the note. "weighted" is also stripped from the name before matching, which makes the row `probable` (F16). |

**CSV/TSV headers.** Matched case-insensitively:
- `day|workout|session` → day;
- `exercise|movement|lift|name` → name;
- `sets` and `reps` → the count and target;
- `sets x reps|scheme|prescription` → one field;
- `rest|rest (s)|rest (min)`;
- `rpe|rir|@`;
- `weight|load|kg|lb`;
- `tempo`;
- `notes?|comments?`.

A bare rest number with no unit in the header: **≤ 10 is minutes, > 10 is seconds**, review `rest` (F14, F15).

### 2.5 OCR repair (source `ocr` only)
Inside a numeric token, or right after `×`, `O`/`o` → `0`, and `l`/`I`/`|` → `1`. Each repaired row gets flag `OCR_FIXED` and review `sets`. Names are never repaired here; §3 handles them as typos (F27).

### 2.6 Duplicates in a day
- A second row whose **resolved** name equals an earlier row's in the same day is **not** a second row. Its prescription is appended to the first row's note ("Then 3×5 @ 85% of top set"), with flag `DUPLICATE_IN_DAY` and review `sets` (F33).
- **Why:** custom rows key history by name. The add form refuses this already, and a back-off set sharing the top set's history would corrupt the double-progression signal.
- **Unrecognised rows** compare by their text, lower-cased.

### 2.7 Groups
- **`A1`/`A2`… with one letter:**
  - 2 members → `superset` (stored as `superTag:'Superset with next'`);
  - 3 or more → `circuit` with `rounds` = the largest set count and `roundRest` null.
- **`X SS Y`, `X + Y … superset`, `superset:` header:** a superset (F25).
- **A rounds or circuit header:** every following row until a blank line, header or new group is a member.
  - Each member's `sets` = `rounds×reps` (F05, F28).
  - `roundRest` comes from the header.
- **A group that crosses a day header** is closed at the header.
- **Groups are stored only through BL-101's shapes.** A one-member "group" is dropped to a plain row.

---

## 3. Uncertainty: matched, probable, unrecognised

### 3.1 Comparing names
- **The compare key:** lower-case; split on spaces, `-` and `/`; singularise each word (drop a final `s` on words of 3+ letters not ending `ss`; `flies`/`flyes` → `fly`; `triceps`/`biceps` → `tricep`/`bicep`); join; remove everything that isn't `a-z0-9`.
- **Two keys per library name:**
  - a **primary** key from the full name;
  - a **secondary** key from the name with a trailing `(…)` removed.
- **The order:** a typed key is compared with primary keys first. A secondary key counts only if exactly one library name has it.
- **Checked against all 362 names at v3.798:**
  - primary keys never collide;
  - secondary keys collide for 13 groups (Squat / Squat (Speed), Leg Press / Leg Press (light, partial depth), Push-up / Push-up (partial range), Table Row ×3, …). In every one of those, the plain name wins on its primary key, which is the right answer.
- **What this matches exactly:**
  - "lat pull downs" → Lat Pulldown;
  - "Benchpress" → Bench Press;
  - "Pull-ups" → Pull-ups (or assisted) (secondary);
  - "Dips" → Dip (Bar/Ring) (secondary);
  - "Tricep pushdowns" → Triceps Pushdown;
  - "Chin ups" → Chin-up;
  - "Squats" → Squat;
  - "Push-ups" → Push-up.
- **Hevy/Strong `Name (Equipment)`** goes through `matchImportName`'s equipment path first, plus P4 below.
- **Test:** the primary-collision check runs across the library. If two names ever share a primary key, both drop to `probable` for that key.

### 3.2 The three states (applied in this order)
- **matched (no highlight, no tap needed):**
  - M1: the compare key equals exactly one library key, or a key in `EXERCISE_CANONICAL`;
  - M2: a whole-name alias marked `sure` (§3.3) equals it after singularising;
  - M3: token aliases (db, bb, ext, …) expand, and then M1 holds.
- **probable (pre-selected, shown with "Did you mean …? ✓", counted in a "N to check" chip, and the import's Save stays enabled; confirming is one tap, and an unconfirmed probable saves **as typed, unmatched**, never as the guess):**
  - P1: a `likely` alias;
  - P2: a single library name within Damerau-Levenshtein distance 1 of the compare key (2 if the key has 10+ characters), with **no** other name within distance 2. Examples: "Romanain deadlift", "hamer curls", "lncline DB Press".
  - P3: `matchExerciseNames(text)` returns **exactly one** name (word-start subset), as "Hollow hold" → Hollow Body Hold.
  - P4: a match after a modifier is stripped ("weighted", "paused" when no Pause entry exists, "light"), or Hevy/Strong's `(Dumbbell)` on a library name that carries no equipment (F31; see §0).
- **unrecognised (highlighted, nothing pre-selected, **never guessed**):** everything else, including two or more equal candidates ("Curls", "Shoulder press", "Rows", "Jump rope").
  - It shows up to 5 `candidatesInclude` as taps, from: `matchExerciseNames(text)`; then the same with each word dropped in turn ("DB Bench Press" → Bench Press, Incline DB Press); then the `related` list (§3.3). Each tap is labelled when the equipment or variant differs ("different equipment").
  - "Add as my own" keeps the text. Per BL-90: no warm-up, RIR label, drop set, load step, swap or region check.
- **Hard rules:**
  - A match never crosses equipment or variant. "DB Bench Press" never becomes Bench Press. "Incline bench" never becomes Incline DB Press. "SLDL" never becomes Romanian Deadlift. These are candidates at most.
  - A row's overall status is its worst field. Prescription fields that need confirming are listed in `review`, and use the same probable look.

### 3.3 Aliases: one table
- **The table:** replace `IMPORT_NAME_ALIASES` with one `EXERCISE_ALIASES = {phrase: [libraryName, 'sure'|'likely']}`, read by `matchImportName` (BL-29), the routine resolver **and** `matchExerciseNames`. Typing "ohp" in the builder then finds Overhead Press.
  - That's a small change to the Care and coach suggestions, as BL-90 was. Flag it in the PR.
  - Keep `EXERCISE_NAME_ALIASES` as the two-way token list, and extend it: `kb↔kettlebell`, `ext↔extension`, `ez↔ez bar`, `sl↔single-leg`, `bw↔bodyweight`.
- **`sure` (matched):**
  - ohp, military press → Overhead Press;
  - bench, bp, flat bench → Bench Press;
  - rdl → Romanian Deadlift;
  - sl rdl, single leg rdl → Single-Leg RDL;
  - bss, rfess → Bulgarian Split Squat;
  - dl, deads → Deadlift;
  - cgbp, close grip bench → Close-Grip Bench Press;
  - hlr → Hanging Leg Raise;
  - lat raise, side raise, laterals, side laterals, db lateral raise → Lateral Raise;
  - pulldown, lat pull down → Lat Pulldown;
  - pull up, pullup, pull ups → Pull-ups (or assisted);
  - chin up, chinup, chins → **Chin-up** (corrects BL-29's entry: flagged, needs its own one-line item because it changes BL-29's import mapping);
  - push up, pushup, press up → Push-up;
  - skull crusher(s), skulls, lying tricep extension → Skull Crushers;
  - pushdown, tricep pushdown → Triceps Pushdown;
  - rope pushdown → Rope Pushdown;
  - air squat, bodyweight squat → Bodyweight Squat;
  - seated row, cable row → Seated Cable Row;
  - farmers walk, farmer walk, farmers carry → Farmer's Carry;
  - ab wheel, ab rollout → Ab Wheel Rollout;
  - barbell bent over row, bb row, barbell row → Barbell Row;
  - barbell squat, back squat → Back Squat. (BL-29's history import keeps applying `canonicalExName`; the routine row keeps the library name, and history pools anyway through `EXERCISE_CANONICAL`.)
  - incline walk, treadmill incline walk → Incline Walk;
  - walk → Walking;
  - box jumps → Box Jump.
- **`likely` (probable):**
  - bent over row, pendlay row → Barbell Row;
  - bicep curl, biceps curl → DB Curl. (BL-29 had these as sure. In a written routine, "bicep curls" is as often EZ or cable, so downgrade them here. BL-29's history import may keep its behaviour by reading `likely` as a match: decide in the build.)
  - shoulder press → Overhead Press (same caveat: DB Shoulder Press is as likely);
  - calves, calf → Calf Raise;
  - hammers → Hammer Curl;
  - run, jog, easy run → Easy Run;
  - long run → Long Run;
  - hollow hold → Hollow Body Hold;
  - cable crossover, cable flyes → Cable Fly.
- **`related` (candidates only, never matched):**
  - sldl, stiff leg deadlift → Romanian Deadlift;
  - incline bench → Incline DB Press;
  - db bench → Bench Press and Incline DB Press;
  - goblet squat → Squat and Bodyweight Squat;
  - walking lunge, lunge → Split Squat and Sandbag Lunges;
  - one arm row, db row → Chest-Supported Row;
  - hack squat → Leg Press;
  - kb swing → Hip Thrust and Romanian Deadlift;
  - dead hang → Pull-ups (or assisted);
  - row, rower, erg → Rowing Machine Intervals;
  - bike, zone 2 bike → Endurance Ride (Zone 2);
  - crunch → Cable Crunch;
  - shrug → Farmer's Carry.
- **Test:** every right-hand name is an `exerciseInfo` key. Sabotage: rename one, and the test fails.

### 3.4 Prescription uncertainty (`review`)
- **Fields confirmed with one tap:**
  - sets from a set range;
  - per-set lists;
  - `W×R×N`;
  - share-text sets;
  - a bare `@x`;
  - a unitless rest number;
  - OCR-repaired numbers;
  - a tempo read from `@dddd`;
  - duplicates.
- **A row whose sets or target can't be read at all:**
  - `sets: null`, unrecognised in look;
  - it can't be saved until it's filled (BL-91's message);
  - `defaultSetsFor(name)` is offered.

### 3.5 Percentages of an unknown max
1. **Never compute a weight from a percentage the lifter didn't anchor.** The percentages always go in the note, and `load.of` records what was written.
2. **`of:'tm'`, or `of:'unknown'`:** no weight is offered. The first session asks for a weight, as today (UX-70).
   - **Why:** a 5/3/1 TM is 85–90% of 1RM by the author's own versions [PRAC], and an unlabelled % could be either. A wrong anchor puts the lifter at 100%+ of their real max.
3. **`of:'1rm'`, with a lift whose e1RM is known.** "Known" means: `estimated1RM` from a non-missed Platestep or imported set of **≤ 10 reps within the last 12 weeks** (the app's Epley already refuses > 15). Then a `seedOffer` is shown: "80 kg: 80% of your estimated max, 100 kg".
   - It's rounded **down** to `loadStepFor`.
   - It's probable, so it takes one tap.
   - Without that tap, nothing is seeded (F37).
4. **Over 105%:** flag `PERCENT_HIGH`.
5. **A 5/3/1-style wave** (different % by week) imports only week 1 (§1).
   - Recommend, as a separate idea for the owner, a built-in 5/3/1 template.
   - Platestep has none; the program audit lists it as a proven model [PRAC].

---

## 4. Safety (flag, explain, never silently change, block only nothing)

### 4.1 A pasted plan while a medically modified program is active
- **The trigger:** the import starts while `activeProgram === 'medical'` (any `MEDICAL_STYLES` key: obesity, hypertension, diabetes, osteoporosis, bariatricEarly/Rebuilding, prenatal, postpartum, rehab*) or `'senior'`.
- **Warning `MEDICAL_PROGRAM_ACTIVE`, at the top of the review.** It names the style: "You're on Prenatal. A routine you add runs as written: Platestep's Prenatal limits on sets, effort and progression won't apply to it."
- **Save's default is "Save it, keep Prenatal active"** (`saveDefault: 'save-keep-current-active'`, F36). Switching is a second, explicit tap.
- **The confirm line, by group:**
  - prenatal and postpartum: "Check it with your midwife or doctor" [PREG19];
  - rehab*: "…with your physio";
  - bariatric*: "…with your surgical team";
  - hypertension: "…with your doctor, especially any max or to-failure work" [AHA23];
  - the others and Senior: "…with your doctor if anything in it is new to you".
- **Per row, while one of these is active:** flag `HIGH_EFFORT_ON_CLINICAL` on RPE ≥ 9, RIR ≤ 1, "max", "1RM", "to failure" or AMRAP. The text: "Your current program keeps effort lower than this."
- **Not in v1, needs-owner:** carrying the source style's cap (no added reps or rounds) onto the custom program. That would be a new stored field, and today custom programs always progress. The auditor's recommendation: ask the owner. The default above (don't switch silently) covers the risk until then.
- **The same rule applies to the first-run path** when a medical style was picked earlier in the same flow.

### 4.2 Absurd and implausible volume (flagged, never blocked or rewritten)
- **Per row, `VOLUME_ROW_HIGH`:**
  - sets > 10 (10×10 German Volume Training stays unflagged [PRAC]);
  - reps > 50;
  - sets × top reps > 200;
  - a hold > 300 s per set.

  Text: "That's a lot for one exercise. Keep it if it's what you meant." (F21: 20×20, 3×10 min.)
- **`REPS_IMPLAUSIBLE` / `SETS_IMPLAUSIBLE`**, on a loaded lift in `WARMUP_ELIGIBLE_CATEGORIES`:
  - top reps ≥ 50, or sets ≥ 20;
  - a `didYouMean` is offered (drop a trailing 0: 3×100 → 3×10; split the digits: 35×5 → 3×5);
  - it's applied only on a tap.
- **Per session:** > 40 working sets gives a summary note.
- **Per muscle per week:** > 30 direct sets (the existing muscle mapping, the same counting as the Analysis volume card) gives a summary note: "Above what most studies tested; gains flatten and recovery cost rises" [PEL][ACSM26]. Below that, nothing is said: 10–20+ sets is normal [ACSM26].
- **Invalid values:** `EFFORT_INVALID` for RPE outside 1–10 or RIR outside 0–10. Rest under 15 s or over 15 min is a review item, not a flag.

### 4.3 One rule for resting regions
> **An imported row is checked against the lifter's resting regions exactly as a built-in row is. If it hits one, the review shows the existing caution and offers `suggestSubstitute`'s swap as one tap; it's never swapped, dropped or blocked by itself. An unrecognised name, while any region is resting, says "Platestep can't check this one against your resting knee."**

- **Mechanics:**
  - `getRestingRegions()` at review time;
  - `regionsForExercise(match, category)`;
  - `isReliefForAllHits` keeps the gentler wording for Care's own relief moves;
  - flags `RESTING_REGION` / `REGION_UNKNOWN` (F36).
- **After saving:** the row is an ordinary custom row with a library name, so Today's existing caution and the BL-92 swap apply unchanged. There's no import-only path.

---

## 5. The AI read (photo, PDF, handwriting; with the user's own key)

- **The division of labour:** the model does **layout and transcription only**. Platestep's own parser and resolver (§2–3) do **all** interpretation. The model never chooses library names, so it can't invent a match.
- **The output** is checked against the JSON Schema below. Anything that fails validation is shown as `unparsed` text, never partly trusted.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "additionalProperties": false,
  "required": ["days", "unparsed"],
  "properties": {
    "programName": {"type": ["string", "null"]},
    "days": {"type": "array", "maxItems": 7, "items": {
      "type": "object", "additionalProperties": false,
      "required": ["header", "items"],
      "properties": {
        "header": {"type": ["string", "null"], "description": "the day heading exactly as written, e.g. 'Mon – Upper', 'Day 2'"},
        "items": {"type": "array", "maxItems": 30, "items": {
          "type": "object", "additionalProperties": false,
          "required": ["sourceLine", "nameText", "prescriptionText", "legibility"],
          "properties": {
            "sourceLine": {"type": "string", "description": "the full line as written, character for character"},
            "nameText": {"type": "string", "description": "the exercise name as written; no correction, expansion or translation"},
            "prescriptionText": {"type": ["string", "null"], "description": "the sets/reps/time/rest/effort text as written, or null"},
            "groupLabel": {"type": ["string", "null"], "description": "'A1', 'B2', '3 rounds', 'superset' as written, or null"},
            "legibility": {"enum": ["clear", "unclear"]},
            "unclearChars": {"type": ["string", "null"], "description": "which characters were unclear, e.g. '3x1? : last digit'"}
          }}}
      }}},
    "blockHeaders": {"type": "array", "items": {"type": "string"}, "description": "group or week headers as written, in order"},
    "notes": {"type": "array", "items": {"type": "string"}},
    "unparsed": {"type": "array", "items": {"type": "string"}}
  }
}
```

- **How Platestep uses it:**
  - It **re-parses each `sourceLine`** through §2, in order, with the day `header`s and `blockHeaders` as header lines.
  - `nameText` and `prescriptionText` are only a cross-check: if Platestep's parse of `sourceLine` disagrees with them, the row's fields go to `review`.
  - `legibility: 'unclear'` puts every numeric field of that row in `review`.
  - **Every AI-read row is at best `probable` in its prescription** until confirmed, and the review shows the photo beside the rows.
  - The result is the same structure as the text parser's, so the same fixtures' `expect` shapes apply.
- **Prompt constraints (system prompt, fixed, not user-editable):**
  1. "Transcribe the workout plan in the image. Extract only what is written. Do not add, infer, complete, correct or reorder anything."
  2. "Copy exercise names exactly as written, including abbreviations, misspellings and capitalisation. Never replace a name with a different or 'standard' exercise."
  3. "Never invent exercises, sets, reps, weights, rest, RPE, tempo or days. If a value is not written, leave it null. If a mark is unreadable, set legibility to 'unclear' and describe it in unclearChars; do not guess."
  4. "Do not convert units, compute weights from percentages, or give advice or safety commentary."
  5. "Lines that are not part of the plan go in notes (instructions) or unparsed (anything else), verbatim."
  6. "Return only JSON matching the schema."
- **Call settings:** follow the existing `callClaudeChat` conventions and their HANDOFF v30 notes on effort and `max_tokens`. Check the current API docs at build time; don't copy parameters from this spec.
- **Consent:** before sending, one line says the image goes to Anthropic under the user's own key. Strip EXIF and location by re-encoding through a canvas.
- **A test plan for the AI path:** stub `fetch` and feed the schema'd JSON for F04, F16 and F27 (with `unclear` on "1O"). Assert the review rows equal the text fixtures' rows, plus the `review` additions. **Sabotage:** let `nameText` drive matching instead of the re-parse, and a fixture with a deliberately "corrected" `nameText` ("Romanian Deadlift" for "Romanain deadlift") turns `matched`, where the fixture expects `probable`.

---

## 6. Flags for the design-engineer and owner

- **needs-owner (stored shape):**
  - the optional row keys `rest`, `effort`, `note`, `warmup` and `seed`, plus `weekdays` per day. These are additive, with no migration, and an absent key means today's behaviour.
  - carrying a clinical cap onto a routine made while on a medical program (§4.1).
- **Separate items, flagged, not part of this one:**
  - the about 18 library additions (§0);
  - BL-29's `chin up` alias;
  - distance rows read "reps" (§0).
- **Tests:**
  - `routine-parse-fixtures.json` drives a `test-routine-parse.js`, using the real resolver over the real `exerciseInfo`;
  - a compare-key collision test across the library (§3.1);
  - an alias-target test (§3.3);
  - the AI stub test (§5).
