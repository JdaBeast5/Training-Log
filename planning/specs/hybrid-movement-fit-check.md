# Fit check: hybrid calisthenics against what Platestep already has (2026-12-13)

Read from `origin/Branch-1` at fd6d29e (v3.799), `index.html` `programs` (line 11958) and `content-exercises.js`.

## 1. What exists today

| Program (key) | What it trains | Equipment | Overlap with hybrid | Gap hybrid fills |
|---|---|---|---|---|
| **Calisthenics / Gymnastics** (`calisthenics`) | Muscle-ups, levers, handstands, L-sits; core; pistols and Nordics; a skill-and-mobility day | Bar plus dip bars or rings | Handstand, L-sit, pistol and Nordic rungs (`PROGRESSION_LADDERS`) | No external load, no ballistics, no carries, almost no loaded mobility; built around one skill, not general athleticism |
| **Bodyweight** (`bodyweight`, free) | Home strength, upper/lower at 4+ days, 3×6-15 at 1-2 RIR | Floor, chair, table; bar optional | Push-up, row, split squat and hinge ladders (BL-118/119) | No load at all, no power, no conditioning finisher |
| **Athletic / Plyo** (`athletic`) | Jumps, throws, sprints, barbell squat, deadlift and bench | Barbell gym, boxes, sled, track | Broad Jump (measured, BL-45), bounds, the power-first ordering | Needs a gym; no calisthenics, no mobility, no finishers in rounds |
| **Mobility & Flexibility** (`mobility`, free) | Static and controlled ROM, flows | Floor | Hip CARs, World's Greatest Stretch, Deep Squat Hold | No strength, and none of it is loaded ([ALI23]: loaded ROM work is what improves ROM) |
| **Core & Stability** (`core`) | Trunk work | Gym and floor | Carries, holds | Not a full program |
| **Boxing S&C** (`boxingsc`) | Rotational power, single-leg strength, round conditioning | Gym (power clean, sled, med ball, cable) | Rounds finisher (`group: circuit`), single-leg work | Sport-specific; gym-bound |
| **Hyrox** (`hyrox`) | Running plus 8 race stations | Gym, sled, erg, wall ball | Carries, burpee broad jumps, circuits | Race-specific; running-heavy |
| **Jump Rope**, **Pilates**, **Yoga** | Conditioning, control, flexibility | Rope, mat | Minor | Not strength programs |
| **Kettlebell program** | Not present | | | **No kettlebell program, and no kettlebell exercise anywhere in the library.** `grep -i kettlebell` finds 0 hits in `index.html` and 0 in `content-exercises.js`. |
| **Rounds system** (BL-101..106, done) | `group: {kind:'circuit', size, roundRest}`; circuit progression adds reps, then a round (up to +2); the round cover; the deload cuts rounds with sets | n/a | Every finisher here uses it as is | Nothing new needed |

## 2. Genuinely new vs overlapping

**New** (nothing in the app does it):
1. **Kettlebell training**, including the engine's handling of it. Today a kettlebell row would get a "+5 lb" suggestion, a warm-up ramp and set-sheet steps that no one can load (`snapToLoadable` leaves unknown kit alone; `getLoadIncrement` gives a 5 lb floor). See BL-129.
2. **Loaded end-range mobility as programmed strength work:** the Cossack Squat, Jefferson Curl, ATG Split Squat and Kettlebell Pullover.
3. **A blended session**: power, then strength, then calisthenics skill, then loaded mobility, then a finisher, every day, on minimal kit.
4. **Stability work from free weights**: the Turkish Get-up, the bottoms-up carry, and the Copenhagen plank for the groin [HAR19].

**Overlap, reused rather than rebuilt:**
- the push-up, pike, pistol, L-sit, Nordic and row ladders;
- Broad Jump's measured distance and stop rule (BL-45);
- the existing carries and their region flags;
- circuit rounds and their progression (BL-101/102);
- the week-5 deload;
- the RIR labels and derived rests.

## 3. New program, or a goal or variant of an existing one?

| Option | For | Against |
|---|---|---|
| **A. A new program, `hybrid`** (recommended) | New key, so new `ex:hybrid:*` history keys: **no stored-data change and no migration**. Its own overview, sources, fit scores and day-count variants. Clean to put under Plus or keep free. | One more program in a picker of 25 (mitigated: the picker ranks by goal fit, top 5 first) |
| B. A style of Calisthenics (a `*_STYLES` container like combat or cycling) | Shares the calisthenics masterclass | Calisthenics isn't a style container today. Converting it changes every calisthenics user's history keys (the style segment in `exKeyBase`), which means a `SCHEMA_VERSION` migration (needs-owner, high risk), and its `PROGRAM_DAY_COUNT_VARIANTS` would need re-keying by style. |
| C. A body-goal "Athletic" focus on Bodyweight | No new program | The focus adds 1-2 bonus rows to an equipment-free plan. It can't add kettlebells, power-first ordering or finishers, and it would muddy the free home floor (BL-119's tested dose). |
| D. A day-count variant of Athletic | Shares the power-first idea | Athletic's variants are by day count, not equipment. Its users expect a barbell, and replacing its content would move their slots (a migration). |

**Recommendation: A, a new program with key `hybrid`.** It's the only option that changes no one's stored data, and the content is different enough (kettlebells plus loaded mobility) to stand on its own. It reuses the calisthenics masterclass card (`PROGRAM_MASTERCLASS.hybrid = calisthenicsTechniquesCard`) rather than a new Learn card in v1.

**Name (owner to choose).**
- "Hybrid Calisthenics" is a live trading name (hybridcalisthenics.com).
- "Hybrid Athlete" reads as run-plus-lift, Hyrox territory, and Platestep already has Hyrox.
- Suggested label: **"Hybrid Movement"**, short line "Kettlebell, calisthenics and full-range strength for athletic, usable fitness". Alternatives: "Kettlebell & Calisthenics", "Athletic Hybrid". The app name stays in `APP_NAME`; this is only `programs.hybrid.label`.

## 4. Where it sits in the business plan (hybrid C, owner 2026-11-30)
- **Free floor:** Strength & Size, Bodyweight, Mobility & Flexibility, every Medically Modified style, and Senior. The other built-in programs go into Platestep Plus after a 14-day trial. Before Plus launches, nothing is gated.
- **Recommendation: put Hybrid Movement in Platestep Plus as a library program, not in the free floor.**
  - The floor's job is beginners and safety, and the quick start already sends home beginners to Bodyweight. Hybrid isn't a beginner program (ballistics, jumps, end-range loading). Making it free would change the published three-starter promise (`planning/launch-copy/whats-free.md`), which names exactly three starters.
  - It's the kind of new, trend-led program that gives the trial a reason to start. The 14-day trial covers almost three of the five weeks, which is enough to feel the plan work.
  - **Grandfathering:** anyone who logged before Plus launches keeps "every built-in program" free. If Hybrid ships before Plus launches, it's simply part of that library for them.
  - **Owner question:** does a program added *after* the Plus launch date also count for grandfathered users? This report recommends yes, because it's the simplest true reading of "every built-in program".
- **Rule kept:** the quick start never defaults to a Plus program for a beginner (BL-86 and the BIZ-34 criterion 9 note). Hybrid joins `HIGH_INTENSITY_PROGRAMS`, which the beginner path already excludes.
