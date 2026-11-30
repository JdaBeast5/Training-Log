# Backlog

**Workouts in rounds (2026-11-30, against v3.709, `origin/Branch-1` d8124b6).** The owner reported that Today runs yoga flows wrong (pose 1–5, rest, repeat for rounds; the app runs one exercise's sets, then the next). The exercise-auditor and the design-engineer investigated, and the owner answered "Go with your recommendations" to all six picks. There are nine new items and one parked, in a new section before "Tooling and docs":
- **Quick fixes, `ready`, at roadmap 72f2–72f4,** right after BIZ-35 (72f1, the next build) and ahead of the foldables and the routine features: **BL-99** (the Tabata rests 10 s, not 90 s labelled "Hypertrophy"; 402 cardio rows lose the hypertrophy label), **BL-100** (the cover fills the breaths and rounds that were written: "5 breaths ×3" filled 3, "5 rounds" logged 25) and **UX-93** ("4×2min" reads as minutes, holds read "30 s each side", the cover chip fits).
- **The rounds system, `ready`, at 75f–75m,** after BL-93 and inside Phase 3's numbering: **BL-101** (groups and the weave; supersets byte-identical), **UX-94** (the flow and circuit cover, option A, and the list block), **UX-95** (the interval countdown, option C, with a generated sound and the wake lock), **BL-102** (progression by kind, with a hard cap of 0 added rounds on rehab, prenatal and Senior), then the content: **BL-103** (yoga and mobility), **BL-104** (circuits), **BL-105** (the Tabata as 8×20s) and **BL-106** (rehab sequences).
- **Parked:** UX-96 (guided timing for yoga, a later opt-in).
- **Stored data:** none of them is a stored-data change. No key, field or migration; a round is set *r* of each item.
- **Clinician review:** BL-104 (Obesity and Diabetes d5) and BL-106 (prenatal, postpartum, Senior) change the medically modified and senior programs, so they must merge before the clinician's slim review.
- **Renders:** `tools/design/rounds/renders/rounds-yoga.png`, `rounds-circuit.png`, `rounds-tabata.png`.

Baseline green: `check.sh` passed, 318/318 suites.

**Foldables (2026-11-30, against v3.701, business-manager from the design-engineer's `design-vision.md` §10; build-automator review against v3.703 the same day).** The owner sent eight screenshots of v3.701 unfolded on his iPhone Duo: the tab bar covering text, the cog under the clock, Food's clipped first letters, the milestone banner across the fold, and Log set off screen. There are 18 new items, UX-75 to UX-92, plus TOOL-03 (the harness at the Duo's shape, outside the loop), in a new section before "Tooling and docs outside the build loop". The business call is `business.md` §9, and the slots are roadmap 72g–72q and 86a–86g.
- **Renumbered:** the Screen readout is **UX-92**. It was written as UX-74, but the routine builder ("Bring your own routine", below) had already taken UX-74 on `Branch-1`.
- **Owner's answers (2026-11-30):** the rail (UX-82 A); the footer moves (UX-84); a render of the two-page finish (UX-90); Bench mode not yet (UX-91); the foldables go ahead of the held migrations. The full list is in the section's "Owner's answers, 2026-11-30".
- **`ready` now:** UX-92 (no gate). Then UX-75, UX-76, UX-77 and UX-84 after TOOL-03; UX-78 and UX-81 after UX-75; UX-82 (the rail) after UX-77; UX-79 after UX-82; UX-80 (Log set on screen) after UX-79.
- **Waiting:** UX-83 waits on UX-92's readout from the device, which the owner sends once UX-92 ships.
- **Later, `ready (after BL-38)`:** UX-85 to UX-89, after the launch gate. UX-86 also waits for UX-81.
- **Later, not ready:** UX-90 (the design-engineer renders it after UX-80 ships; the owner approves the render) and UX-91 (revisit once he has tried the Duo half-open).
- **Noted:**
  - UX-14 and UX-21 name a test that no longer exists (a dated note on each).
  - TOOL-03 is outside the loop and needs a builder (the design-engineer, as with TOOL-02). Its PR must mark it `done` in this file, or the loop never sees it.

**Bring your own routine (2026-11-30, against v3.701, `origin/Branch-1` 0b84ab0).** The owner approved the team's recommendation ("Go with your recommendations"). Thirteen new items sit in a new section before "Tooling and docs":
- **The bug batch, BL-87 to BL-92, at roadmap 72a–72f:** they run right after UX-61 and before BL-52 (73a).
  - BL-87, BL-90, BL-91 and BL-92 are `ready`.
  - BL-88 is `needs-owner` (choice 1: what happens to existing custom programs).
  - BL-89 is `ready` after BL-88. It's a **stored-data change**, so it waits for the owner's confirmation in the builder session.
- **The features, after BL-37 and BL-38, at roadmap 75a–75f:**
  - BL-96 (your history follows the lift into a new routine) is `ready`.
  - BL-97 (imported weights seed Day 1) is `needs-owner`, choice 2.
  - BL-98 (default sets by joint) is `needs-owner`, choice 3.
  - UX-74 (the routine builder, ≤ 40 taps for 4 × 6) is `needs-owner`, choices 3 and 4.
  - BL-93 (an imported routine becomes a program) is `ready` after UX-74.
- **Parked:** BL-94 (paste a routine as text) and BL-95 (copy a built-in program).

Baseline green: `check.sh` passed.

**Session flow (2026-11-24, against v3.652, `origin/Branch-1` 465afb5, design-engineer with the exercise-auditor).** The owner asked whether drop sets, supersets and the warm-up ramp belong on Today's cover. There are three new `needs-owner` items, UX-62 (the warm-up line), UX-63 (the superset's next station) and UX-64 (the drop offer), each rendered in `tools/design/flow/renders/flow-*.png`. BL-79 and UX-17a stand as shipped. Slots: 80v–80x.

**One app, every screen like Today (2026-11-24, against v3.646, `origin/Branch-1` 67e4c0f, design-engineer).** After TOOL-02's before-sheets, the owner asked for every screen to match Today and for renders of each gap. There are ten new items, UX-52 to UX-61, in a new section after the tab audit. Each one's before and after is rendered from the real app in `tools/design/unify/renders/unify-1.png` to `unify-11.png`. All ten are `ready`. UX-52, UX-53 and UX-57 had one option. For the other seven the owner answered "All as recommended" (2026-11-24): UX-54 A, UX-55 B, UX-56 A, UX-58 C, UX-59 A, UX-60 A and UX-61 A. The same day he said Gym mode can go (UX-17, refreshed and moved to 80s–80u). Slots: 80h1–80h2 and 80m1–80m8.

**Slogan and cheer decided (2026-11-24, against v3.645, `origin/Branch-1` 85eca06, marketing-manager).** The owner picked the slogan **"Plate by plate, step by step."** and the cheer **"Step up a plate!"** (`planning/slogan.md` §10). There are three new items at the end of the Marketing section: **MKT-21** (`APP_SLOGAN` and the footer line, `ready`), **MKT-22** (Year in Lifting's end card, `ready`) and **MKT-23** (the cheer). MKT-23 is `ready` after MKT-21: the owner picked bib A + Today T1 from the renders (`tools/design/cheer/renders/contact-sheet.png`) on 2026-11-24. All three are slotted at roadmap 80n–80p, ahead of the tab audit, because the Year in Lifting window opens 1 December. Baseline green: `check.sh` passed.

**Money model answered (2026-11-23, against v3.632, business-manager).** The owner answered "1-6 yes" to BIZ-27 to BIZ-32 (`planning/monetization-2026-11.md`, `pitch.md` "Owner's answers"), and named the paid tier **Platestep Plus** ("Call it Plus"). Buildable now, behind their gates: **BIZ-28** (roadmap slot 92a, Phase 5) and **BIZ-29** (slot 99, after the launch builds, no sooner than 2027-02-01). BIZ-27, BIZ-30, BIZ-31 and BIZ-32 are `answered`; BIZ-32 is the owner's action O7 in `pitch.md`. BIZ-18's hold is lifted, and it now ships the BIZ-27 paragraph.

**Today coherence audit (2026-11-17, against v3.599, design-engineer).** The owner said Today "looks hodgepodge, stuck between old and new". The audit and twelve fixes, UX-19 to UX-30, are at the end of the Design (UX) section, under "Today coherence audit". All are `ready`, slotted at roadmap 50a–50l ahead of MKT-16. The harness gained an opt-in `--today` mode (full-page Today and its states) for their evidence. Baseline green: `check.sh` and 246/246 suites.

**Alignment round (2026-11-07, live v3.516).** Re-checked after the seven pre-D1 reviews; the reconciled position is `planning/alignment/consensus.md`. Changes in this file are marked "Alignment note (2026-11-07)". The app's display name is Liftnext (`APP_NAME`, v3.515). The **public name is open** (the owner decides; `planning/naming.md` is input), so items say "the app's name" and read `APP_NAME`, never a literal. New IDs this round:
- BL-05b, BL-50, the BL-41–49 placeholder;
- UX-01b;
- MKT-03b, MKT-20;
- BIZ-18a, BIZ-25, BIZ-26;
- TOOL-01, DOC-01.


**Audit fold-in (2026-11-08, against v3.518).** The exercise-auditor's 18 items from `planning/backlog-additions-2026-11-08.md` (PR #68) now live here, in the section "Added from the exercise-consistency audit": BL-43, BL-46 to BL-48, and BL-51 to BL-64. Their line numbers are re-grepped at v3.518, and their `Files:` lines name the suites to re-pin. BL-51 became `needs-owner`, because it adds a stored field. Their slots are in `roadmap.md`'s Unified build sequence.

**Spec refresh (2026-11-08, against v3.518, after PR #63).** The next 15 slots of the Unified build sequence after BL-01 (roadmap slots 2–16: BL-02, BL-03, BL-04, BL-05 with BL-06, BL-05b, BL-13, BL-35, BL-36, BL-08, UX-01, UX-01b, BL-07, MKT-02, MKT-09, UX-02) were re-grepped against `index.html` at **v3.518**. In those items, line numbers are v3.518's, each criterion is written to be checked by a real invocation (or, where `renderWorkout` can't be driven in jsdom, by a real-call count), and `Files:` names every existing test that needs re-pinning, found by reading the suites that extract the touched functions. Each changed item ends with a "Spec refresh (2026-11-08)" line. Owner decisions already given in `pitch.md` (D2, D4, D11–D13) are applied to statuses. The builder's PR #63 flags became BL-65 to BL-67 (and BL-02 criterion 9). Items further down still carry v3.514 numbers: re-grep them.

**Spec refresh (2026-11-08, against v3.524, after PR #83).** The project manager flagged BL-37 to BL-40 as too thin for the unattended builder. They are now written to the full format (Why, Change, real-invocation Acceptance criteria, Test plan, Files with re-pins and guards, Risk, Tools), with every line number re-grepped at **v3.524**, and their approved scope (D4) kept. BL-37 and BL-38 stay `ready (after BL-52)` in the Phase 3 gate. Their migration attributes entries only by BL-51's `n` stamp under BL-52's variant-scoped keys, and never moves an unstamped entry. Three things found in the refresh apply beyond these items:
- appending to a day moves the history of the custom, body-goal and bonus exercises after it, because `renderWorkout` keys them by render index (28778, 28857);
- a stored substitute selection applies to whatever exercise now sits at its index (`applyExerciseSubs`, 27085);
- new exercises in an overridden category need `EXERCISE_REGION_OVERRIDE`, or a resting region isn't flagged.

BL-39 and BL-40 each carry one non-blocking owner option; the default is the approved scope.

**Owner's answers on PR #86 (2026-11-08, "1 yes, 2b, 3b"), applied:**
- **New items:** BL-72 (stable history keys for custom, body-goal and bonus exercises, with a migration) and BL-73 (a stored substitute applies only if it's listed for that exercise), at roadmap slots 8a and 8b. BL-36 to BL-40 are now `ready (after BL-72)`.
- **BL-39 and BL-40:** each gains a relocation migration step (option (b)).
- **BL-40:** the wall squat runs on d2, d5 and d6 (option (b)).
- **Found while specifying BL-72:** built-in rows are keyed by render index too, so overrides that remove or reorder exercises, and trimmed warm-up units, shift history. That's BL-74, `needs-owner`.
- **BL-52's line reference** is fixed (7625 → 7632).

**Spec refresh 2 (2026-11-09, against v3.527, after PR #91).** The next stretch of the Unified build sequence after the safety block was re-grepped against `index.html` **v3.527** (`origin/Branch-1` 99b01bf): roadmap slots 8a–8c (BL-72, BL-73, BL-74) and 11–30 (UX-01, UX-01b, BL-07, BL-65, BL-66, BL-55, BL-63, MKT-02, UX-02, MKT-03, MKT-03b, MKT-06a, BL-54, BL-10, BL-15, BL-24, BL-58, BL-09, BL-23, BL-48, BL-14, BL-57, BL-26, BL-56, BL-11, MKT-01, MKT-06b, BL-12; MKT-09 is done). The baseline was green: `check.sh` passed and 204/204 `test-*.js` suites passed. In those items every line number is v3.527's, each criterion is a real invocation or a real-call count, and `Files:` names the suites that extract or stub what the item touches (found by grepping all 204 suites for each function and reading the matches). Each changed item ends with a "Spec refresh 2 (2026-11-09…)" line. Order and scope are unchanged, with these findings:
- **BL-24 is now `needs-owner`:** its criterion 2 (+5 lb on a 135 lb squat) can't hold with the 10 lb floor its Change keeps. One question, with a recommendation.
- **MKT-03** carries a non-blocking owner option: since v3.517 cards already print the confirmed name, which MKT-03 as written removes for one version.
- **Re-pins found that the old specs missed:** BL-72 (seven `wireSetsBlock` sandboxes and `test-open-screen-2-0.js` need `slotIdOf`), BL-66 (`test-mesocycle-phase-tag.js`'s own two-argument fixtures), BL-15 (`test-program-fit-trend.js`'s one-session decrease case), BL-54 (four suites need the canonical-name map in their chunks), MKT-01 (`test-header-refresh.js`'s streak text), MKT-03 (`test-app-rename.js`, twice), and BL-23 and MKT-06a (two suites that hand-stub every Priorities getter).
- **Spec gaps closed:** BL-72 missed the render-index read in `applyExerciseSubs`; BL-74 needs `?? i` for lists without `__srcIndex`; BL-55's name pattern needs the cardio gate (it matched Barbell Row); BL-09 now reads BL-02's `rpeTargetFor`; BL-11 can't use `buildPastSessions` (it drops weightless sets); BL-58's technique flag needs its own check (BL-02 has no flag); MKT-06's criteria are split between 06a and 06b.

**Spec refresh 3 (2026-11-09, against v3.528, `origin/Branch-1` 84539fa).** The redesign stretch of the Unified build sequence was re-grepped against `index.html` **v3.528**: roadmap slots 31–62 (BL-25, BL-60, BIZ-18a, MKT-20; the food lane BIZ-03, BL-18, BL-19, BL-16, BL-17; BL-43; Phase 2: BIZ-05, UX-03, UX-04, UX-05, UX-13, UX-12, UX-06a/06b, UX-07, UX-08, MKT-04, UX-09a/09b, MKT-16, MKT-17, MKT-18, BIZ-06, BL-59, BL-20, BL-33, BL-31, UX-10, UX-14, UX-11, UX-16; BL-46 and BL-47 are parked). The baseline was green: `check.sh` passed and 204/204 suites passed. Each changed item ends with a "Spec refresh 3" line. Line numbers are v3.528's; every build still re-greps, because slots 6a–30 land first. The design items were checked against `design-vision.md`, `design-directions.md` §5 and the corrected mock-ups (`tools/design/`, PR #67). No slot moved. Findings:
- **One item becomes `needs-owner`:** BL-43 (slot 38a). Its 400 m rule needs a time per rep, which the app never stores. Net **−1 ready**.
- **Items that rebuilt something the app already has, now narrowed to extend it** (CLAUDE.md, "Consolidate duplication"): UX-12 (History already has a month calendar with tap-to-jump), UX-14 (the v3.499 open-screen pane already is the two-pane Today), UX-10 (an e1RM sparkline already exists in the exercise sheet; one chart function now serves both), UX-11 (a Monday recap line already sits in Priorities; the sheet replaces it), UX-08 (the set sheet's weight step is reused), MKT-20 (v3.517 already renamed the files; what's left is the `appSlug()` consolidation and the wider guard).
- **Specs that contradicted another item or the code:** BL-60 criterion 3 vs BL-73; UX-06 criterion 4 vs (v) (the yellow night cover); UX-05's re-pointing of every `--plate-*` token (about 190 accent uses, and light-mode text contrast); UX-13 and BL-19 routing rows through `buildFoodResultRow(s)` (the review row, with no add or delete); UX-09's "volume" in the totals vs D15; BIZ-03's "never saved", which a weigh-in breaks; BL-16 and BL-17 fixtures an EMA can't meet; BL-59's Change missing three moves its Why names.
- **Things only `renderWorkout` knew, which jsdom can't drive** (BIZ-05, UX-05, MKT-04, UX-09a, BL-31): each now goes through a small helper the test drives, plus a one-site call count.
- **Re-pins found:** UX-03 (about ten suites pin glass, gradients and the aura), UX-04 (`test-header-refresh.js:98`, `test-nav-pill-visual-weight.js`, `test-tab-bar.js:37–43`), UX-16 (`test-coach-fab-drag.js` retires; seven more), BL-60 (`test-safety-cues.js`'s 321-exercise snapshot as well as `test-concise-cues.js`), BIZ-18a (an exact allowlist: 5 buttons carry the class `usda-key-upgrade-toggle`), UX-07 (names a removed-feature guard forbids).
- **Tooling:** WebKit isn't installed and the harness has no browser option; the harness also has no finish or recap state (UX-09a and UX-11 add them).

**Program extensions written (2026-11-09, against v3.528, `origin/Branch-1` cf8985b).** The exercise-auditor replaced the BL-41–45 placeholder with four full items, in the section "Program extensions" (before "Parked or later"): BL-41 (the Powerlifting top single and meet peak), BL-42 (Olympic % bands and a miss counter), BL-44 (bodyweight progression ladders) and BL-45 (athletic jump and sprint metrics). The baseline was green: `check.sh` passed and 204/204 suites passed. They sit at roadmap slots 88a–88d. Findings:
- **BL-44 is `ready (after Phase 3)`.** BL-41, BL-42 and BL-45 were `needs-owner`. **Owner, 2026-11-09 (PR #99): "pull the PR fix forward, 41a, 42a, 45a"**, so all four are now ready after Phase 3.
- **Found in the code:** a set logged with 0 reps counts as a made lift today (`topSetOf`, `saveExSet`'s PR check, `reconstructAllPRs`, `maxWeightEver`), so a missed lift at a new weight shows as a PR. That fix is now its own item, **BL-77** (`ready`, slot 9c), and it ships before BL-42.
- **Audit correction:** H-8's push-up ladder put the incline before the knee push-up. The measured loads (Ebben et al. 2011) put the knee push-up lower, and BL-44 follows them.
- **Dependency:** BL-41's top single needs BL-34 (slot 81). Without it, a single at RPE 8 is read as a 1-rep max and the suggested single ratchets down each week.

Owner: project-manager. Written 2026-11-07 against **v3.514**. The baseline was green: `check.sh` passed and 198/198 `test-*.js` suites passed. Line numbers are `index.html` at v3.514 unless a file is named. **Every build run re-greps them before editing:** each shipped item shifts the lines below it.

**Rules for every item** (CLAUDE.md, `planning/toolchain.md` §5–6):
- One item = one version. `APP_VERSION` (7618 at v3.518) and `sw.js` `VERSION` (195) are bumped together, plus a `WHATS_NEW` entry (7636, appended at the end of the object).
- One new or extended `test-*.js`, using the real functions extracted from `index.html` through `testHelpers.js`.
- A sabotage check: revert the change and watch the test fail.
- Count real invocations, not text matches.
- Run `check.sh` plus every suite before the change **and again after the version bump**.
- No drive-by fixes. Anything else you notice goes in the build log.

**Default `Tools:` for every item:**
- `code-review` (medium, no `--fix`);
- `verification-before-completion` (by hand, until it's approved);
- Playwright Chromium at 402×874 and 904×678 for anything visible.

Item lines add only extra tools.

**Order:** ready items first, in build order (BL-01 to BL-26), then `needs-owner` items in priority order (BL-27 to BL-40). A needs-owner item, once approved, slots in after whatever ready item is in flight.

**Summit note (summit 2026-11-07):** the build order is now the **Unified build sequence** at the top of `planning/roadmap.md` (revised in the alignment round), not file order. Items outside that sequence, such as TOOL-01 and DOC-01, are never picked by the loop. The reasons are in `planning/summit.md`. Items below carry "Summit note:" lines where the summit merged, split, re-ordered or constrained them. No item was renumbered, deleted or rewritten.

Audit keys ([ACSM26], [PEL], [ROB24], etc.) link to sources in `planning/program-audit.md` → "Source keys". Research links are in `planning/research.md`.

---

## Ready: safety (audit SAF-1 to SAF-6)

### BL-01: Program gate on goal volume and block accumulation (SAF-1)
- **Why:**
  - Running the real functions (audit SAF-1) with goal "gain" in cycle week 3 gives:
    - ACL rehab d4 Leg Curl 3→5 sets;
    - hypertension d2 2→4 sets;
    - prenatal d1 2→4 sets;
    - Athletic Depth Jump 4→5.
  - Clinical plans are prescribed by tolerance, not by a hypertrophy set target [AHA23][PREG19].
  - The three modifiers run with no program check in `renderWorkout`: `applyGoalVolume` at 28610; `applyAccumulation` and `applyAccumulationAccessory` at 28634–28635.
- **Change:**
  - Add a `VOLUME_MODIFIER_PROGRAMS = new Set(['strength','bodybuilding','powerbuilding','powerlifting'])` constant next to `COMPOUND_CATEGORIES` (26721).
  - Add a `program` argument to `applyGoalVolume` (26659) and `applyAccumulation` (26747). Gate inside each, so tests can call the real functions. `applyAccumulationAccessory` (26834) already takes `program`; gate it too.
  - Custom programs (`isCustomProgramKey`, 14735) **keep today's behaviour**.
  - **This changes 21 built-in programs, not only the clinical ones.** At v3.516 goal volume and accumulation also add sets on `oly`, `climbing`, `bodyweight`, `calisthenics`, `boxingsc`, `jumprope`, `hyrox`, `grappling`, `running` and `swimming` (build-automator, measured with the real functions). All of that stops. The allowlist is the audit's SAF-1 list; the owner confirms it before this item merges (consensus decision 6). If he adds a program, add it to the Set and to criterion 2.
  - The What's New entry says so plainly: "Goal-based extra sets now apply only to Strength & Size, Bodybuilding, Powerbuilding and Powerlifting. Other programs keep their written set counts."
  - In `applyGoalVolume`, exercises in the `jump` category are never changed.
  - `applyDeloadVolumeReduction` (26842) is untouched: deload still applies everywhere.
- **Acceptance criteria:**
  1. For every built-in program key **not** in `VOLUME_MODIFIER_PROGRAMS` (21 of the 25 `programs` keys: iterate `Object.keys(programs)`, don't hard-code), every style of every `*_STYLES` program (all `MEDICAL_STYLES` keys, 11352, plus the combat, cycling, watersports and yoga styles), **and every `PROGRAM_DAY_COUNT_VARIANTS` day (16196)** × goals {gain, leanbulk, performance} × weeks 1–4: the `sets` string after all three modifiers equals the authored string. The test asserts the program count it iterated (21) so that a new program can't slip past.
  2. `strength` d1 with goal gain, week 3 still gains sets exactly as it does today. Assert one known exercise's `sets` before and after.
  3. Athletic d4 Depth Jump stays `4×5` under goal gain.
  4. A custom program key gets the same output as today.
  5. `renderWorkout` passes `activeProgram` to all three call sites. Count 3 real call expressions carrying `activeProgram`, ignoring comments.
- **Test plan:** new `test-volume-modifier-gate.js`. Extract the real `applyGoalVolume`, `goalVolumeAdjustment`, `applyAccumulation`, `applyAccumulationAccessory`, `cycleWeekOf`, set-string helpers, `programs`, `MEDICAL_STYLES` and the other `*_STYLES`, plus `exerciseInfo` from `content-exercises.js`. Sabotage: remove the gate, and criterion 1 must fail.
- **Files:** `index.html` (26659, 26747, 26834, 28610, 28634–28635), `sw.js`, the new test.
- **Alignment note (2026-11-07):** spec gap fixed (build-automator B1, exercise-auditor N6). The old line "changes nothing outside the four built-ins" was wrong; see Change. Criterion 1 now covers every other built-in and its variants.
- **Risk:**
  - Sport and skill programs (Olympic, Climbing, Calisthenics, ...) stop gaining goal and accumulation sets. That's intended, but visible to anyone on them, so the What's New line names it.
  - Accumulation behaviour on the four lifting programs. Guarded by `test-accumulation-accessory-add.js` and `test-mesocycle-phase-tag.js`.
  - `applyGoalVolume` has no prior test; this item adds the first.
  - The phase tag will still read "Accumulation" on gated programs. Flag it; don't fix it here.
- **Build note (v3.518, PR #63):** `applyAccumulationAccessory` is gated by a tested invariant (every `ACCUMULATION_ACCESSORY_POOL` key is in `VOLUME_MODIFIER_PROGRAMS`) rather than an in-function check, which would have broken `test-accumulation-accessory-add.js`. The builder's other flags are BL-02 criterion 9, BL-65, BL-66 and BL-67. Line numbers above are v3.514's: `applyGoalVolume` is at 26673 and `VOLUME_MODIFIER_PROGRAMS` at 26750 in v3.518.
- **Status:** done (v3.518, PR #63)

### BL-02: RPE caps for clinical programs; RPE mode off for technique lifts (SAF-2)
- **Why:** `RPE_BY_CYCLE_WEEK` (27446) reaches RPE 9 in week 4 for any exercise with an e1RM.
  - The hypertension plan says to avoid near-maximal lifts [AHA23].
  - A 5×2 snatch at RPE 9 is about 91% of an Epley e1RM, which isn't valid for technical lifts [ACSM26][PRAC].
  - The target is read in three places, separately: `buildProgressBadge` (27783), `computeSuggestedSet` (27862) and `renderLoadModeNote` (32930), plus `targetRpeForWeek` (27448).
  - **Builder flag, PR #63 (folded in here):** after BL-01 the week ramp (7.5 → 9) still runs on the clinical and prenatal plans in RPE mode, although they no longer gain block sets. This item is the fix; criterion 9 covers every clinical style by iteration.
- **Change:**
  - One helper, `rpeTargetFor(week, inDeload, program, category)`, beside `targetRpeForWeek` (27448), used by all three sites (consolidation). It returns:
    - `null` for categories `oly`, `jump` and `throw`. The RPE path is then skipped, falling back to double progression, and the badge shows "Technique lift: stop each set with 2–3 clean reps left."
    - the deload value (`RPE_BY_CYCLE_WEEK[DELOAD_CYCLE_WEEKS]`, 6) when `inDeload`;
    - `min(weekTarget, 7)` (RIR ≥ 3) when `program === 'medical'` or `'senior'`. Prenatal and postpartum are `MEDICAL_STYLES` keys (11366), so they're covered;
    - otherwise `targetRpeForWeek(week)`.
  - `rpeCtx` (28803) gains `program: activeProgram` and `category: exCategory`, so `buildProgressBadge` and `computeSuggestedSet` can pass both.
  - `renderLoadModeNote` (32923) reads its target through `rpeTargetFor(week, false, activeProgram, null)`, so the Settings note never shows a week target the cap overrides.
  - **The clinical load gate (SAF-8, folded in by the alignment round; owner decision D12).** `analyzeProgressionSignal` (27514) gains a fourth argument, `program`, passed at **all three** call sites: `getSessionHeadsUpInsight` (14555), `computeProgramFitTrend` (27614) and `renderWorkout` (28804), so the heads-up, the fit check and the badge agree. For `medical` (every `MEDICAL_STYLES` key) and `senior`, signal 3 (27548–27561):
    - signals an increase only when logged RPE is ≤ 7 in **both** qualifying sessions;
    - uses the smallest loadable jump instead of `getLoadIncrement(category)`: for a barbell, `2 × smallest plate` (the step `snapToLoadable`, 32777, uses); for dumbbells, `getEquipment().dbIncrement`; for machines, cables and everything else `snapToLoadable` has no model for: **no number** (owner, 2026-11-08, option (a) on PR #65). The suggestion reads "try the smallest step your machine allows" and shows no target weight. `snapToLoadable` returns machine and cable weights unchanged, so the app has no step it could honestly show there. Compute it inside the clinical branch only, so the nine suites that extract `analyzeProgressionSignal` without a program never reach it;
    - with no RPE logged in either session, returns `{type:'increase', clinicalNoRpe:true, message:'If both sessions felt comfortable, try the smallest jump.'}`. `computeSuggestedSet` returns `null` for that signal (no number in the field).
- **Acceptance criteria** (all real invocations of the extracted functions; the sandbox defines `activeProgram`, `loadSuggestionMode`, `weightUnit` and the equipment state):
  1. `loadSuggestionMode='rpe'`, program `medical`, hypertension style, week 4, `rpeCtx={e1rm:200, week:4, program:'medical', category:'pull'}`: `buildProgressBadge(...).html` contains `RPE 7`, and `computeSuggestedSet(...).weight` equals `snapToLoadable(toDisplayWeight(loadForRpeTarget(200, reps, 7)), name, 'down')`.
  2. Program `oly`, Snatch (category `oly`), week 4, RPE mode: a counting stub of `loadForRpeTarget` records **0** calls across `buildProgressBadge` and `computeSuggestedSet`. `computeSuggestedSet` returns the double-progression result (`reason !== 'rpe'`), and the badge contains "Technique lift".
  3. Program `strength`, Back Squat (`squat`), week 4: `rpeTargetFor` returns 9 and the badge shows `RPE 9`.
  4. Deload week: `rpeTargetFor` returns 6 for strength, medical, senior and any category except the three technique ones (which stay `null`).
  5. `RPE_BY_CYCLE_WEEK[` is read only inside `rpeTargetFor` and `targetRpeForWeek`: count real read expressions in the extracted source with comments stripped (today: 4 reads, in `targetRpeForWeek`, `buildProgressBadge`, `computeSuggestedSet`, `renderLoadModeNote`).
  6. `renderLoadModeNote(4)` in jsdom (real `#loadModeSelect`/`#loadModeNote` markup, `loadSuggestionMode='rpe'`, `activeProgram='medical'`): the note reads "targets RPE 7". With `activeProgram='strength'`: "targets RPE 9".
  7. Hypertension Seated Cable Row `2×12` (`MEDICAL_STYLES.hypertension` d1; category `pull`, a cable), two past sessions `{weight:60, reps:12, avgRpe:8}`: `analyzeProgressionSignal(sessions, ex, 'pull', 'medical')` is not an increase. The same at `avgRpe:7`: an increase. On this cable the increase carries **no target weight**, and the badge or suggestion text contains "smallest step your machine allows" (owner answer (a), 2026-11-08). A barbell name passed with program `medical` (synthetic: no clinical or senior day has a barbell lift at v3.518; use `Back Squat`) increases by `2 × getEquipment().plates.at(-1)`.
  8. The same Seated Cable Row with `avgRpe:null` in both sessions: the signal has `clinicalNoRpe:true`, its message contains "felt comfortable" and no digit, and `computeSuggestedSet` returns `null`.
  9. *(Builder flag, PR #63.)* For every key of `MEDICAL_STYLES` (iterate; assert the count, 13 at v3.518) and for `senior`, weeks 1–4: `rpeTargetFor(week, false, program, 'push') <= 7`.
  10. Strength program Back Squat with the same two sessions at RPE 8.5 and `program='strength'`: still increases by `getLoadIncrement('squat')` (unchanged).
  11. The three `analyzeProgressionSignal(` call sites pass a fourth argument (count 3 real call expressions in the source with comments stripped).
- **Test plan:** new `test-rpe-safety-caps.js`. Extract the real `rpeTargetFor`, `targetRpeForWeek`, `cycleWeekOf`, `RPE_BY_CYCLE_WEEK`, `DELOAD_CYCLE_WEEKS`, `loadForRpeTarget`, `rirFromRpe`, `buildProgressBadge`, `computeSuggestedSet`, `analyzeProgressionSignal`, `getLoadIncrement`, `CATEGORY_LOAD_INCREMENT`, `snapToLoadable`, `getEquipment`, `BARBELL_STANDARDS`, `DUMBBELL_DEFAULTS`, `BARBELL_EXERCISES`, `isBarbellExercise`, `isDumbbellExercise`, `parseTopRep`, `parseBottomRep`, `renderLoadModeNote`, plus `MEDICAL_STYLES`. Sabotage: drop the cap, and criteria 1 and 9 must fail; drop the clinical load branch, and criterion 7 must fail.
- **Files:**
  - `index.html`: `RPE_BY_CYCLE_WEEK`/`targetRpeForWeek` 27446–27450 (new helper beside them); `analyzeProgressionSignal` 27514–27564; `buildProgressBadge` 27779–27832; `computeSuggestedSet` 27849–27936; `rpeCtx` 28803; call sites 14555, 27614, 28804; `renderLoadModeNote` 32923–32939.
  - `sw.js` (version), `test-rpe-safety-caps.js` (new).
  - **Re-pins (existing tests that extract `buildProgressBadge`):** `test-today-workout-emoji.js` (its RPE-badge case stubs `targetRpeForWeek`; add an `rpeTargetFor` stub returning 8) and `test-deload-signal-week-awareness.js` (its deload-week cases pass `inDeloadWeek:true`; add the real `rpeTargetFor`, `targetRpeForWeek` and `cycleWeekOf` to its chunks). Name both in the PR as re-pins, not drive-bys.
- **Alignment note (2026-11-07):** SAF-8 folded in (exercise-auditor B2; owner decision 7 confirms "smallest step after two sessions at RPE ≤ 7" rather than no load suggestions). The promise becomes "never adds sets; load rises only in the smallest steps when sets felt easy". BL-08 and BL-24 must keep criteria 7, 8 and 10 passing.
- **Risk:**
  - RPE badge rendering. Guarded by `test-progress-badge-rpe-teal.js`, `test-today-workout-emoji.js` and `test-deload-signal-week-awareness.js`.
  - The progression signal. Guarded by `test-program-fit-trend.js` (calls `analyzeProgressionSignal` with three arguments: it must keep passing unchanged) and the eight suites that stub it.
- **Spec refresh (2026-11-08):** line numbers re-grepped at v3.518; the third and fourth `analyzeProgressionSignal` call sites, the `renderLoadModeNote` criterion, the PR #63 ramp flag (criterion 9) and the two re-pins were added. Scope unchanged.
- **Status:** done (v3.519, PR #72)

### BL-68: Backups leave out saved API keys
- **Why:** "Export data" copies every stored key, including `ai-api-key` (the user's Anthropic key) and `usda-api-key`, into the JSON in plain text (export handler, `exportDataBtn`, about 34196 at v3.518). A backup that lands in a cloud folder, an email or a shared drive leaks a key billed to the user. This was found while drafting the privacy page (PR #66); the owner chose to exclude the keys on 2026-11-08.
- **Change:**
  - The export skips `ai-api-key` and `usda-api-key`, plus any future key whose name ends in `-api-key`.
  - The import leaves any keys already on the device untouched; a backup can't carry one in.
  - Settings' export row adds one line: "API keys aren't included; enter them again after restoring."
  - What's New says so.
- **Acceptance criteria:**
  1. A real export run over a fixture `window.storage` holding both keys plus normal data gives JSON with neither key name, and every other key still present (anchor: the count of exported keys equals stored keys minus 2).
  2. A real import of a backup that contains a key (an older export) doesn't overwrite a key already on the device, and doesn't add one either. State it plainly in the What's New entry.
  3. The privacy page draft (planning/launch-copy/privacy.md) no longer needs the "backup includes your keys" disclosure. Note it in the PR.
- **Test plan:** new `test-backup-excludes-keys.js` (real handler, stubbed storage and Blob); sabotage by removing the filter.
- **Files:** `index.html` (export and import handlers, the Settings hint), `sw.js` (`VERSION`), the new test, `test-import-backup-full-replace.js` (check and re-pin if the import change touches its fixture).
- **Risk:** someone restoring onto a new phone has to paste their keys again. That's intended.
- **Status:** done (v3.520, PR #74)

### BL-69: Clinical RPE-mode loads rise at most one smallest step per session (PR #72 follow-up)
- **Why:** on the clinical plans and Senior in RPE mode, `computeSuggestedSet` and `buildProgressBadge` suggest `loadForRpeTarget(e1rm, reps, 7)` from `recentBestE1RM`. One strong session lifts the e1RM, so the suggested load can jump by several plates, past the "smallest steps only" rule (D12) that progression mode now follows (v3.519). Flagged on PR #72; the owner chose option (c) on 2026-11-08.
- **Change:**
  - One helper, `smallestLoadStep(exName)`: `2 × smallest plate` for a barbell, `getEquipment().dbIncrement` for dumbbells, `null` for everything `snapToLoadable` has no model for. The clinical branch of `analyzeProgressionSignal` uses it in place of its inline step (consolidation; still called only inside that branch).
  - On `medical` and `senior` in RPE mode, the RPE-7 load is capped at last session's top-set weight plus `smallestLoadStep`. With no step (cables, machines), it's capped at last session's weight, and the badge adds "try the smallest step your machine allows" when the RPE-7 load is higher. Loads below the cap, the RPE 7 target and the deload are unchanged. With no prior weight, it behaves as today.
  - Other programs are unchanged.
- **Acceptance criteria:**
  1. Medical, RPE mode, Back Squat, last top set 135 lb, an e1RM whose RPE-7 load is about 175: the suggestion and the badge both show `135 + 2 × smallest plate`, not 175.
  2. The same with an RPE-7 load below 135: the RPE-7 load, snapped down as today.
  3. Seated Cable Row, last top set 60, RPE-7 load 75: the suggestion is 60, and the badge contains "smallest step your machine allows".
  4. A dumbbell lift (`DB Bench Press`) caps at last weight + `dbIncrement`.
  5. Strength and the other programs: uncapped (same numbers as v3.519).
  6. `smallestLoadStep(` has exactly 2 real call sites with comments stripped: the clinical branch and the cap.
- **Test plan:** extend `test-rpe-safety-caps.js`. Sabotage: remove the cap, and criteria 1 and 3 must fail.
- **Files:** `index.html` (`analyzeProgressionSignal` clinical branch, `buildProgressBadge`, `computeSuggestedSet`), `sw.js`, `test-rpe-safety-caps.js`.
- **Risk:** the RPE badge on clinical plans. Guarded by `test-rpe-safety-caps.js` and `test-progress-badge-rpe-teal.js`.
- **Status:** done (v3.521, PR #76)

### BL-03: Per-exercise body-region override for resting-region flags (SAF-3, part 1)
- **Why:** `CATEGORY_TO_REGIONS` (43931) misses several loads:
  - Neck Bridges (`core`) never flag Neck.
  - Hangboard (`pull`) never flags Hands/Fingers.
  - Calf Raise and Eccentric Heel Drop (`arms`) flag Elbow/Wrist instead of Ankle/Foot.
  - Leg Curl and Nordic Curl (`hinge`) never flag Knee.
- **Change:**
  - Add `EXERCISE_REGION_OVERRIDE` beside `CATEGORY_TO_REGIONS`, with exactly the audit's map (every name below is an `exerciseInfo` key in `content-exercises.js` at v3.518; the region labels are the Care labels, ~45961):
    - Neck Bridges → Neck, Upper Back.
    - Hangboard Max Hang, Hangboard Repeaters, Lock-off Hold → Hands/Fingers, Elbow/Wrist, Shoulder.
    - Calf Raise, Standing Calf Raise, Eccentric Heel Drop, Tibialis Raise → Ankle/Foot, Shins.
    - Leg Curl, Nordic Curl → Knee, Hip.
    - Wall Balls, Sled Push → Knee, Lower Back.
  - One helper, `regionsForExercise(name, category)`: the override when the name has one, else `CATEGORY_TO_REGIONS[category] || []`. It replaces both direct lookups: the session heads-up in `getSessionHeadsUpInsight` (14549) and the row caution in `renderWorkout` (29060).
  - Both sites already run after `applyExerciseSubs`, so a substituted exercise is looked up by its own name.
  - Categories are unchanged (M-8 is BL-40).
- **Acceptance criteria** (real invocations of the extracted helper with the real maps and the real `exerciseInfo`):
  1. `regionsForExercise('Hangboard Max Hang', exerciseInfo['Hangboard Max Hang'].category)` includes `Hands/Fingers`.
  2. Eccentric Heel Drop's regions include `Ankle/Foot` and do **not** include `Elbow/Wrist`.
  3. Leg Curl's regions include `Knee`; Neck Bridges' include `Neck`.
  4. Bench Press returns exactly `CATEGORY_TO_REGIONS.push` (unchanged), and an unknown category returns `[]`.
  5. Every key of `EXERCISE_REGION_OVERRIDE` is an `exerciseInfo` key (no typo can silently disable an override).
  6. There is exactly 1 real `CATEGORY_TO_REGIONS[` read in the source (inside the helper) and exactly 2 real `regionsForExercise(` call sites, one in `getSessionHeadsUpInsight` and one in `renderWorkout` (comments stripped, definition excluded).
- **Test plan:** new `test-region-override.js`. Sabotage: empty the override map, and criteria 1–3 must fail. *(`renderWorkout` is too entangled to drive whole in jsdom, as `test-today-workout-emoji.js` notes; criterion 6 pins the wiring.)*
- **Files:** `index.html` (43931–43939 plus the new map and helper; 14549; 29060), `sw.js`, `test-region-override.js` (new). No existing test reads `CATEGORY_TO_REGIONS` (checked at v3.518), so no re-pins are expected; the full suite run confirms it.
- **Risk:** `CATEGORY_TO_REGIONS` has no test today. Care flows are guarded by `test-care-2-0.js` and `test-resting-region-since-tracking.js`. More rows will show a caution for people with a resting region; that's the point, and the What's New line says so.
- **Spec refresh (2026-11-08):** line numbers re-grepped at v3.518; criteria moved from a rendered row (not drivable in jsdom) to the real helper plus a wiring count; criterion 5 added. Scope unchanged.
- **Status:** done (v3.522, PR #77)

### BL-70: Region fixes after BL-03: wider overrides, more twins, relief-aware cautions (SAF-3, part 1b)
- **Why:** follow-ups from PR #77, answered by the owner on 2026-11-08 on the exercise auditor's recommendation ("Q1 yes / Q2 c / Q3 yes / heel drop yes").
  - `EXERCISE_REGION_OVERRIDE` replaces the category regions instead of adding to them. So Sled Push and Wall Balls (category `cardio`) stopped warning for Ankle/Foot and Shins.
  - Sled Pull and other grip- or hang-limited moves are still filed as `core`, which flags only Lower Back.
  - Several Care relief moves warn on the very region they relieve. Tibialis Raise warns on Shins; Pelvic Tilt, Cat-Cow Mobility, Bird Dog and Child's Pose Breathing warn on Lower Back; Glute Bridge warns on Hip. The Achilles plan's Eccentric Heel Drop gets "consider skipping" when Ankle/Foot is resting.
- **Change:**
  - **Q1, override widened.** `'Sled Push': ['Knee','Hip','Ankle/Foot','Shins','Lower Back']`; `'Wall Balls': ['Knee','Hip','Lower Back','Shoulder','Elbow/Wrist','Ankle/Foot']` [PRAC].
  - **Q3, new overrides.**
    - `'Sled Pull': ['Knee','Hip','Ankle/Foot','Shins','Lower Back','Hands/Fingers','Elbow/Wrist']`.
    - `"Farmer's Carry"`, `'Farmers Carry (Heavy)'`, `'Suitcase Carry'`, `'Hanging Leg Raise'`, `'Toes-to-Bar'`: `['Hands/Fingers','Elbow/Wrist','Shoulder','Lower Back']`.
    - That makes 18 keys in total.
  - **Q2 (c), relief-aware wording.**
    - One helper, `isReliefForAllHits(name, hitRegions)`: true when every hit region `r` has `REGION_RELIEF[r]` including `name`.
    - When it's true, the row caution reads: "You marked <regions> as resting. This is also one of its gentle relief moves: keep it light and pain-free (mild discomfort at most, about 3/10, settled by next morning), and stop if it hurts." There's no swap and no "consider skipping".
    - Otherwise today's wording applies.
    - The session heads-up doesn't count relief-matched rows as flagged.
    - Region arrays are unchanged; Tibialis Raise keeps `['Ankle/Foot','Shins']` ([ACH15]; Silbernagel 2007 pain-monitoring model).
  - **Heel drop, data.** Add `'Eccentric Heel Drop'` to `REGION_RELIEF['Ankle/Foot']`.
  - No stored data and no migration.
- **Acceptance criteria** (real `regionsForExercise`, `isReliefForAllHits`, maps and `exerciseInfo`):
  1. Sled Push's regions include Ankle/Foot and Shins; Wall Balls' include Shoulder, Elbow/Wrist and Ankle/Foot.
  2. Sled Pull and the 5 carries and hangs include Hands/Fingers; every override key is an `exerciseInfo` key; the override has 18 keys.
  3. `isReliefForAllHits('Tibialis Raise', ['Shins'])` is true; `('Tibialis Raise', ['Shins','Ankle/Foot'])` is false (Ankle/Foot's list doesn't include it); `('Bird Dog', ['Lower Back'])` is true; `('Back Squat', ['Knee'])` is false.
  4. `isReliefForAllHits('Eccentric Heel Drop', ['Ankle/Foot'])` is true.
  5. Wiring: the row caution and the heads-up each call `isReliefForAllHits(` once (2 real calls, comments stripped), and the relief text is in the caution branch.
  6. `test-region-override.js` criterion 5 (keys and regions valid) still passes with 18 keys.
- **Test plan:** extend `test-region-override.js`. Live check: Playwright on a day with Bird Dog or Tibialis Raise and the matching region resting shows the relief wording and no swap. Sabotage: restore the old Sled Push array and criterion 1 fails; make `isReliefForAllHits` return false and criteria 3–4 fail.
- **Files:** `index.html` (`EXERCISE_REGION_OVERRIDE`, `REGION_RELIEF`, the new helper, the row caution in `renderWorkout`, `getSessionHeadsUpInsight`), `sw.js`, `test-region-override.js`.
- **Risk:**
  - **More cautions:** carries and hanging raises appear in about 100 program slots and will now warn on grip, elbow and shoulder. The What's New line says so.
  - **Fewer swaps:** overridden exercises show no category swap (v3.522 guard). That removes the current Bird Dog suggestion on carries and hangs and "Walking" on Sled Pull, until BL-04 adds theirs.
- **Status:** done (v3.523, PR #79)

### BL-04: Exercise-specific substitutes for the overridden exercises (SAF-3, part 2)
- **Why:** `suggestSubstitute` (43965) picks by category from `SUBSTITUTION_MAP` (43948). That means a resting Achilles gets "Wrist Flexor Stretch" for a heel drop (the `arms` alts), and a hangboard gets "Chest-Supported Row".
- **Change:** an `EXERCISE_SUBSTITUTE_OVERRIDE` beside `SUBSTITUTION_MAP`, consulted first in `suggestSubstitute(category, currentExName)` (the signature already takes the name; both callers, the row caution at 29064 and the AI "Tailor" prompt at 29345, already pass `ex.name`):
  - Eccentric Heel Drop, Calf Raise, Standing Calf Raise → "Isometric Calf Hold (wall-supported)", why: "keeps the tendon loaded without movement";
  - Hangboard Max Hang, Hangboard Repeaters, Lock-off Hold → "Feet-on Hang (open hand)";
  - Neck Bridges → "Neck Isometric (hand resistance)".
- **Acceptance criteria** (real `suggestSubstitute` with the real maps):
  1. `suggestSubstitute('arms','Eccentric Heel Drop').name === 'Isometric Calf Hold (wall-supported)'`, and its `why` is the override's.
  2. `suggestSubstitute('pull','Hangboard Repeaters').name === 'Feet-on Hang (open hand)'`; `suggestSubstitute('core','Neck Bridges').name === 'Neck Isometric (hand resistance)'`.
  3. `suggestSubstitute('arms','DB Curl')` deep-equals today's result (`{name:'Wrist Flexor Stretch', why:'lighter loading for a sensitive elbow or wrist'}`).
  4. Every override key is an `exerciseInfo` key.
  5. Both `suggestSubstitute(` call sites pass `ex.name` as the second argument (count 2 real calls, comments stripped).
- **Test plan:** extend `test-region-override.js` (created by BL-03; same feature). *Spec refresh: the old plan named `test-exercise-substitution.js`, but that file covers `EXERCISE_SUBS` swap keys, a different system, and nothing tests `suggestSubstitute` today.* Sabotage: remove the override lookup, and criteria 1–2 must fail.
- **Files:** `index.html` (43948–43970), `sw.js`, `test-region-override.js`. `test-superset-field-chaining.js` stubs `suggestSubstitute` and needs no change.
- **Risk:** existing category suggestions (criterion 3 pins them). The AI tailor prompt (29345) now names the specific substitute; its payload shape is unchanged.
- **Spec refresh (2026-11-08):** line numbers re-grepped at v3.518; test file corrected; criteria 2, 4, 5 added; the calf raises were named explicitly (the old text said "heel drop and calf raises"). Scope unchanged.
- **Owner addition (2026-11-08, with BL-70's Q3):**
  - Two more substitute overrides: `"Farmer's Carry"`, `'Farmers Carry (Heavy)'` and `'Suitcase Carry'` → "Goblet March (light, close grip)"; `'Hanging Leg Raise'` and `'Toes-to-Bar'` → "Lying Leg Raise (floor)". Sled Push, Sled Pull and Wall Balls get none, since they load too many regions for one swap.
  - Since v3.522 (BL-03), both call sites set `sub = null` for any name in `EXERCISE_REGION_OVERRIDE`. Replace that guard with "the exercise's own substitute if it has one, else none". Never use the category swap for an overridden exercise.
  - Relief-matched rows (BL-70) still show no swap.
  - Add criterion 6: with Hangboard Repeaters' region resting, the real caution path offers "Feet-on Hang (open hand)". With Sled Push's, it offers no swap.
- **Status:** done (v3.524, PR #81)

### BL-71: Carry swaps by resting area (BL-04 follow-up)
- **Why:** since v3.524, carries ("Farmer's Carry", 'Farmers Carry (Heavy)', 'Suitcase Carry') offer `SUB_GOBLET_MARCH` only when Shoulder is the resting area. A goblet hold still grips a load and loads the spine, so a resting grip, elbow or lower back gets no swap. The owner asked the exercise auditor on 2026-11-08.
- **Change (auditor's option a):**
  - `EXERCISE_SUBSTITUTE_OVERRIDE` values may be an **ordered list** of `SUB_*`. `suggestSubstitute` takes the first whose `for` covers every hit area; none fits → `null`. Single-SUB entries behave exactly as today.
  - `SUB_VEST_CARRY = {name:'Vest or Backpack Walk (hands free)', why:'keeps the braced walk under load with nothing in your hands', for:['Hands/Fingers','Elbow/Wrist','Shoulder']}`.
  - `SUB_BIRD_DOG = {name:'Bird Dog', why:"keeps the bracing with no load on your spine, and it's one of Care's own lower-back moves", for:['Lower Back']}`.
  - All three carries: `[SUB_VEST_CARRY, SUB_BIRD_DOG]`. `SUB_GOBLET_MARCH` is retired.
  - Swap names stay free of `&` and `<` (they're inserted as HTML in the caution).
- **Acceptance criteria** (real `suggestSubstitute` with the real maps):
  1. Farmer's Carry with Hands/Fingers, with Elbow/Wrist, and with Shoulder resting → "Vest or Backpack Walk (hands free)".
  2. Farmer's Carry with Lower Back → "Bird Dog".
  3. Hands/Fingers + Lower Back → `null` (Bird Dog loads the hands; a vest loads the spine).
  4. Every other override entry returns exactly what v3.524 returns (snapshot over the 18 exercises × each single resting area).
  5. Sabotage anchor: with the list path removed (only the first entry considered), criterion 2 fails.
- **Test plan:** extend `test-region-override.js`; replace its three Goblet March references (constants list, criterion 2, the area-fit case). Live check: Core d4 with each area resting.
- **Files:** `index.html` (`SUB_*`, `EXERCISE_SUBSTITUTE_OVERRIDE`, `suggestSubstitute`, `WHATS_NEW`, `APP_VERSION`), `sw.js`, `test-region-override.js`.
- **Risk:** the suitcase carry's anti-lean intent has no hands-free equivalent (accepted: swaps are temporary). A heavy vest loads the traps, so the name says light-ish and offers a backpack. [PRAC]
- **Status:** done (v3.525, PR #89)

### BL-72: Stable history keys for custom, body-goal and bonus exercises
- **Why:**
  - `renderWorkout` (28710) builds `[...day.exercises, ...focus, ...custom]` (28788–28789), and `applyAccumulationAccessory` (26905) appends the bonus exercise after them on peak weeks. Every row's history key is `exKey(program, dayId, <render index>)` (27064).
    - Reads: `getExLog`, 28870.
    - Fallback lookup: 28894.
    - Writes: `saveExSet` 28456 and the set-row handlers at 32039, 32072, 32087, 32126, 32171 and 32222.
    - The substitute picker (`openExerciseSubModal`, 27269): 27284, 27310–27312.
    - The stored substitute read: `applyExerciseSubs` (27095) reads `subSelectionKey(program, dayId, i)` at 27101 by render index too. It skips custom and focus rows (27097) but **not** the bonus exercise, so a bonus exercise's swap is positional as well.
  - So a custom, body-goal or bonus exercise's history key depends on how many exercises come before it. It moves, and its earlier sets stop showing on its row, whenever:
    - a built-in exercise is added to the day (BL-36 to BL-40 all do this);
    - the body goal changes, so the number of focus exercises changes;
    - a custom exercise is added or removed ahead of the bonus exercise.
  - The data isn't lost; it is no longer read by its own row. Worse, the slot it sits in may later belong to a new built-in exercise, which then reads it.
  - Owner, 2026-11-08: "1 yes": protect this history before any exercise is added to a day.
- **Change:**
  - **One resolver** beside `exKey` (27064): `slotIdOf(ex, i)`.
    - `ex.isCustom` → `'c-' + slugifyExerciseName(ex.name)` (27051).
    - `ex.isBodyGoalFocus` → `'f-' + slug`.
    - `ex.accumulatedAccessory` → `'a-' + slug`.
    - Otherwise `i`, unchanged.
    - The prefixes keep a custom "Cable Fly" and the bonus Cable Fly apart. `exKey` and `subSelectionKey` (27076) already template `idx` as a string, so they take the result unchanged, giving keys like `ex:strength:d1:c-dips` and `ex:strength:d1:a-cable-fly:sub:<slug>`.
  - **Every call site that passes a row's render index passes `slotIdOf(ex, i)` instead.** Classify each `exKey`, `getExLog`, `saveExSet` and `subSelectionKey` call by reading it (v3.527): 14590 (`getSessionHeadsUpInsight`), 27101 (`applyExerciseSubs`), 27284 and 27310–27312 (`openExerciseSubModal`), 27716 (`computeProgramFitTrend`), 28870, 28894, 31631 (`buildExerciseHistoryHtml`), 31909 (`refreshSessionSummary`), and in `wireSetsBlock` (32019) 32039, 32072, 32087, 32126, 32138, 32171, 32222, 32347, 32351.
    - 14590 and 27716 walk the authored `day.exercises` (built-in rows only), so `slotIdOf` returns `i` there; route them through it anyway so there is one rule.
    - Inside `saveExSet` and the record helpers (28380–28507), `idx` arrives already resolved, so they don't change.
    - The rows carry `data-ex-idx` (29158, 29192, 29271, 29308, 29316). Keep that as the render index for DOM lookup, and resolve the slot id from `renderExercises[exIdx]` at the call. `wireSetsBlock(row, exIdx, ex, …)` already has `ex`, so it calls `slotIdOf(ex, exIdx)`.
  - **Migration:** `SCHEMA_VERSION` (7632) 8 → **9**. A new `if(version < 9)` block after the v8 comment (9419–9424), before the final `if(version < SCHEMA_VERSION)` block (9426), in its own `try{}catch(e){}`, with a backup export prompted first (as BL-52).
    - **Days covered:** every day that can have trailing rows:
      - each stored `custom-ex:` key (`customExStorageKey`, 32562; it carries the style for combat, cycling, watersports and medical);
      - every day of a program in `FOCUS_ELIGIBLE_PROGRAMS` (32549);
      - every day in `ACCUMULATION_ACCESSORY_POOL` (26878).
    - **Day length `L`:** the number of authored exercises the day has **under the layout active at migration time**: the stored `'days-per-week-pref'` (26005) via `PROGRAM_DAY_COUNT_VARIANTS`, and the stored style for container programs. Use the current day length, so nothing is lost (owner).
    - **Trailing order:** `[...focus, ...custom, accessory]` at `L, L+1, …`, the order `renderWorkout` uses.
      - Focus: the real `getBodyGoalFocusExercises` (32580), with the profile read from `'user-profile'` in its own `try` (as 9326–9330).
      - Custom: that key's stored list.
      - Accessory: the pool entry, if any.
    - **Move:** for each trailing name `k` at position `L+k`:
      - move the log at the positional key to `slotIdOf`'s stable key;
      - move its `:sub:<slug>` siblings to the stable key with the same suffix;
      - move its `exercise-sub:` selection.
    - **Mechanics (idempotent, crash-safe):**
      - Read the source. If it's empty, skip.
      - Merge into the target, adding only entries whose date isn't already there, and sort by date. Write the target, **then** delete the source.
      - A re-run after a crash between the two writes merges nothing new and finishes the delete. A clean re-run finds no sources.
      - Positions below `L` (built-in rows) are never read or written.
    - **Not moved, by design:**
      - positional logs from a day count or style that isn't active at migration time (they can't be attributed; they stay, unread by these rows, as today);
      - weekly check-box state;
      - overrides (`ex-override:`, `exOverrideKey` 46908; already name-guarded by `applyExOverrides`, 46934).
  - **Not in scope (flagged):** `parseExKey` (41149) returns `null` for any index past the authored day, so custom and bonus logs never reached `readExCorpus` (41223), History or PRs. That's true today, before this item, and stays true here. A follow-up could teach `parseExKey` the `c-`, `f-` and `a-` ids.
  - `WHATS_NEW`: 'Your own exercises keep their history'. Bullets:
    - 'Custom exercises, goal-focus extras and bonus exercises now keep their logged sets even when a day's built-in exercises change.'
    - 'Existing sets are moved to the new storage once, on this update.'
- **Acceptance criteria:**
  1. **Real `slotIdOf`:** a custom 'Dips' → `'c-dips'`, a focus exercise → `'f-…'`, the bonus Cable Fly → `'a-cable-fly'`, and a built-in at render index 3 → `3`.
  2. **Real-call count** (`renderWorkout` can't be driven in jsdom): in the extracted `renderWorkout`, `wireSetsBlock`, `applyExerciseSubs`, `openExerciseSubModal`, `buildExerciseHistoryHtml`, `refreshSessionSummary`, `getSessionHeadsUpInsight` and `computeProgramFitTrend` sources, with line comments stripped, every `exKey(`, `getExLog(`, `saveExSet(` and `subSelectionKey(` call takes its index from `slotIdOf(` (or a variable assigned from it in the same function). Assert the exact call count per function, so a new unresolved call fails.
  2b. **Swap read:** the real `applyExerciseSubs` over `[...6 built-ins, bonus Cable Fly]` with a stored selection at `exercise-sub:strength:d1:a-cable-fly` applies it; one stored only at `…:d1:6` does not.
  3. **Reads:** the real `getExLog` for a custom 'Dips' row on strength d1 reads `ex:strength:d1:c-dips`.
  4. **Migration** (real `runMigrations` over a fixture store; strength, pref unset, d1 `L = 6`, profile body goal giving one focus exercise, custom `[Dips]`):
     - (a) logs at `d1:6`, `d1:7` and `d1:8` move to the `f-`, `c-dips` and `a-cable-fly` keys, and a `d1:8:sub:<slug>` log and its selection move with them;
     - (b) `d1:0`–`d1:5` are byte-identical;
     - (c) a second run is a no-op;
     - (d) crash simulation (target written, source still present): the run merges without duplicates and deletes the source;
     - (e) with `'days-per-week-pref'` = 3, `L` comes from the 3-day variant;
     - (f) a `custom-ex:medical:hypertension:d5` list uses that style's d5 length.
  5. **The point of it:** after migration, with a 7th built-in exercise added to the fixture's strength d1, the real `getExLog` for the Dips row still returns its moved history.
- **Test plan:** new `test-stable-trailing-keys.js`, with the migration run as `test-custom-exercise-style-scoping.js` does (its sandbox at lines 95–115 stubs `SCHEMA_VERSION: 7`; the new test stubs 9).
  - Sabotage 1: make `slotIdOf` return `i` for custom rows → criteria 3 and 5 fail.
  - Sabotage 2: delete the source before writing the target → 4(d) loses entries.
- **Files:**
  - `index.html`: 7632, 9121–9435, 14565–14596, 27051–27108, 27212, 27269–27315, 27700–27725, 28710–28910, 31630–31640, 31908–31915, 32019–32351, `APP_VERSION` (7625), `WHATS_NEW` (7643).
  - `sw.js`, the new test.
  - **Re-pin (these break when `wireSetsBlock` and `buildExerciseHistoryHtml` call `slotIdOf`, because their sandboxes stub the key functions and have no `slotIdOf`):**
    - the seven `wireSetsBlock` suites: `test-auto-check-sets.js` (171), `test-set-next-button.js` (61), `test-partial-set-reactions.js` (51), `test-fallback-entry-consolidation.js` (42), `test-backdating-rest-timer-suppression.js` (60), `test-superset-rest-timer-suppression.js` (50), `test-superset-shared-sets-block-wiring.js` (54). Each stubs `window.exKey` at the line shown; add `window.slotIdOf = (ex, i)=> i;` beside it. That keeps every existing expectation (built-in rows resolve to `i`).
    - `test-open-screen-2-0.js`: add `'slotIdOf'` and `'slugifyExerciseName'` to `HIST_FNS` (line 96), since it runs the real `buildExerciseHistoryHtml`.
    - Name every re-pin in the PR.
  - **Guards (run; re-pin only if one breaks):**
    - `test-exercise-substitution.js` and `test-watersports-program.js` (they call the key functions);
    - `test-superset-chips.js` (64–65) and `test-tap-target-hit-areas.js` (110) pin the `data-ex-idx` markup, which stays the render index;
    - `test-region-override.js` (85, 121: call counts inside `getSessionHeadsUpInsight` and `renderWorkout`);
    - `test-accumulation-accessory-add.js`, `test-custom-exercise-style-scoping.js` (its v7 migration sandbox stubs `SCHEMA_VERSION: 7`, so the v9 block runs there too; it must stay inside its own `try`), `test-import-backup-full-replace.js`, `test-backup-excludes-keys.js` (stubs `SCHEMA_VERSION = 8`), `test-cross-program-history.js`, `test-next-set-recommendation.js`, `test-set-chips.js`.
- **Risk:**
  - A stored-data migration on the history store.
  - If the body goal or the custom list changed after a set was logged, that set sits at a position the current order doesn't predict, and may move to a neighbour's stable key. Rare; it's the same position the app reads today.
  - Every later item that bumps `SCHEMA_VERSION` moves up one (expected: BL-52 10, BL-37 11, BL-38 12, BL-39 13, BL-40 14).
- **Tools:** `code-review` at high (history keys and migration).
- **Spec refresh 2 (2026-11-09, against v3.527):** every line re-grepped at v3.527. Added the missed render-index read in `applyExerciseSubs` (27101; criterion 2b), the four enclosing functions to criterion 2's count, and the re-pins found by reading the suites: the seven `wireSetsBlock` sandboxes and `test-open-screen-2-0.js` need a `slotIdOf` stub or extract. Scope unchanged.
- **Status:** done (v3.561, PR #137). Move deferred to init after styles/day-count/custom programs load; schema stamps 9 only on success. Flagged: inactive-layout logs stay; case-only name collisions; parseExKey still skips trailing keys.

### BL-73: A stored substitute only applies if it's a listed substitute for that exercise
- **Why:** `applyExerciseSubs` (27095) applies any name stored at a slot's selection key (27101) whenever the slot's current exercise is in `EXERCISE_SUBS`. It never checks that the stored name is one of that exercise's alternatives. If a slot's exercise changes (BL-35's rename, BL-37 and BL-38's rebuilds, or any future edit), an old choice, such as 'DB Shoulder Press' picked for Overhead Press, silently replaces the new exercise. The picker (`openExerciseSubModal`, 27269–27315) only ever stores `EXERCISE_SUBS` alternatives, so a valid choice always passes the check. Owner, 2026-11-08: cover this ("1 yes").
- **Change:** at 27104 (the `if(subName && subName !== ex.name)` test), apply only when `(EXERCISE_SUBS[ex.name] || []).includes(subName)`. This is read-time only; nothing stored is deleted, so if the exercise ever returns, the old choice applies again.
- **Acceptance criteria** (real `applyExerciseSubs` with the real `EXERCISE_SUBS`):
  1. A stored 'Front Squat' at a slot whose exercise is 'Bench Press' is **not** applied (the name stays 'Bench Press', with no `__isSubbed`).
  2. A stored 'Incline DB Press' for 'Bench Press' **is** applied, exactly as at v3.524.
  3. The existing cases in `test-exercise-substitution.js` (custom and focus rows skipped; not-in-map skipped) are unchanged.
- **Test plan:** extend `test-exercise-substitution.js`. Sabotage: remove the `includes` check → criterion 1 fails.
- **Files:** `index.html` (27095–27108, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-exercise-substitution.js` (it already extracts `applyExerciseSubs`, `subSelectionKey` and `EXERCISE_SUBS`; at v3.527 `'Bench Press'` lists `['Incline DB Press', 'Push-up']`, 13768). Guards: `test-exercise-swap-tap-target.js`, `test-superset-field-chaining.js` (both stub `openExerciseSubModal`; unaffected).
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; BL-72 changes 27101's key to `slotIdOf`, so build this on top of BL-72's version of the function. Scope unchanged.
- **Risk:** if a later item edits `EXERCISE_SUBS` (BL-60), a previously chosen substitute that's no longer listed stops applying. The row shows the default exercise, and the substitute's history stays under its `:sub:` key. That's intended: the list was changed for a reason.
- **Status:** done (v3.534, PR #108). Built before BL-35 and BL-72 (both needs-owner, 2026-11-09). Known limit: a shared alternate still carries over; the full fix stores the base exercise with each choice (owner question). Earlier: ready (owner yes 2026-11-08: "1 yes", problem 2). Roadmap slot 8b, right after BL-72.

### BL-74: History keys follow the authored position, not the rendered one (found while specifying BL-72)
- **Why:**
  - Built-in rows are keyed by **render** index too (28870).
  - The program builder's overrides can **remove** or **reorder** a day's exercises (`applyExOverrides`, 46934–46967). Session-length trimming can drop a whole warm-up or cool-down unit from anywhere in the day (`applySessionLengthLimit`, 26926; pass 2).
  - Either way, every later exercise reads and writes the next exercise's history. For example, removing exercise 1 makes exercise 2 log onto exercise 1's key.
  - `__srcIndex` (28789) already records each row's authored position. Only the exercise editor uses it (29539).
- **Change:** `slotIdOf` (BL-72) returns `ex.__srcIndex ?? i` for built-in rows instead of `i`. That's one line.
  - The `?? i` matters: `getSessionHeadsUpInsight` (14576) and `computeProgramFitTrend` (27709) copy the authored `day.exercises` without `__srcIndex`, and there the loop index already is the authored position. Without the fallback their keys become `…:undefined`.
  - Because BL-72 routes `applyExerciseSubs` (27101) and `openExerciseSubModal` (27310–27312) through `slotIdOf`, the stored swap follows the authored position too, so a row's swap and its history stay together.
  - **Flagged, not in scope:** the weekly check-box state (`completed[i]`, `data-idx`, 28777) stays render-indexed. It resets weekly, so the harm is at most one week's ticks after an override.
- **Why needs-owner:** anyone who has already removed or reordered an exercise, or trains with a shortened session, has sets stored under the shifted keys. Switching makes the right history show from now on, but past sets logged while shifted stay under the wrong exercise's key. A migration can't tell them apart before BL-51's name stamps exist.
- **Options:**
  - (a) Switch now; past shifted sets stay where they are (BL-51's name filter later hides them from suggestions).
  - (b) Switch after BL-51 has stamped names for a few weeks, and add a relocation step (BL-37's helper) for stamped entries.
  - The auditor recommends (a): the bug writes new wrong data every session until it's fixed.
- **Acceptance criteria** (real `slotIdOf`, `exKey`, `getExLog`, `applyExOverrides`, `applySessionLengthLimit`):
  1. With a real `applyExOverrides` removing strength d1's exercise 1, `slotIdOf` for the row now at render index 1 is `2`, and the real `getExLog` reads `ex:strength:d1:2`, not `…:d1:1`.
  2. With a reorder override (exercise 3 given `order: 0`), the row rendered first resolves to `3`.
  3. With a real `applySessionLengthLimit(…, 30)` that drops a leading warm-up unit, the main exercise keeps its authored key.
  4. A row with no `__srcIndex` (the `getSessionHeadsUpInsight` copy) resolves to `i`.
  5. BL-72's custom, focus and bonus prefixes still win over `__srcIndex`.
- **Test plan:** extend `test-stable-trailing-keys.js` (BL-72's). Sabotage: drop `__srcIndex` (return `i`), and criteria 1–3 fail; drop `?? i`, and criterion 4 fails.
- **Files:** `index.html` (`slotIdOf`, beside `exKey` 27064; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-stable-trailing-keys.js`. Guards: everything BL-72 names, with its re-pinned `slotIdOf = (ex, i)=> i` stubs (they don't exercise this line).
- **Risk:** the owner's past shifted sets stay under the shifted keys (option (a)). The What's New line says history now follows each exercise even after you remove or reorder one.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the `?? i` fallback, the swap-follows-history note, the check-box flag, and per-criterion real invocations added. Scope unchanged.
- **Status:** done (v3.562, PR #138)

### BL-75: No carry swap for a resting shoulder (BL-71 follow-up)
- **Why:** since v3.525, carries with only Shoulder resting suggest "Vest or Backpack Walk (hands free)", but a loaded vest or backpack presses on the shoulders and traps through its straps. Flagged on PR #89. The owner left it to the builder's recommendation on 2026-11-08 ("I'll let you recommend it and go"). The recommendation is no swap: the caution still shows, and nothing suggested loads the resting area. Bird Dog doesn't fit either, since it bears weight on the shoulders.
- **Change:** `SUB_VEST_CARRY.for` becomes `['Hands/Fingers','Elbow/Wrist']`. A carry with Shoulder among the resting areas it hits gets no swap. Everything else is unchanged.
- **Acceptance criteria** (real `suggestSubstitute`):
  1. All three carries with `['Shoulder']` → `null`; with `['Hands/Fingers','Shoulder']` → `null`.
  2. Hands/Fingers alone, Elbow/Wrist alone, or both → the vest walk. Lower Back → Bird Dog. Hands + Lower Back → `null` (as v3.525).
  3. Non-carry swaps match the frozen v3.524 snapshot (existing test).
- **Test plan:** update `test-region-override.js` (the shoulder expectations from BL-04's area-fit case and BL-71's criteria). Sabotage: put Shoulder back, and criterion 1 fails.
- **Files:** `index.html` (`SUB_VEST_CARRY`, `WHATS_NEW`, `APP_VERSION`), `sw.js`, `test-region-override.js`.
- **Risk:** carries with a resting shoulder now show a caution with no swap. That's intended.
- **Status:** done (v3.526, PR #90)

### BL-05: Depth Jump prerequisite and box height in the cue (SAF-5, part 1)
- **Why:** Depth Jump appears with no box height or landing prerequisite, in **20 slots** at v3.518 (counted by walking `programs`, every `*_STYLES` style and every `PROGRAM_DAY_COUNT_VARIANTS` day):
  - Athletic d4 (`index.html` 9994) and its 4-, 6- and 7-day variants;
  - skimboarding d6 (12618), wakeboarding d1 (12634), a sport whose own `basis` cites a 42% ACL-tear rate, and kite d2 (12701), plus their day-count variants.

  Day-level `note` renders only on rest days, so the audit's "first 4 weeks note" has no render path. The cue is the reliable place.
- **Change:** in `content-exercises.js:237` (`'Depth Jump'` cues), add:
  - "Box 30–45 cm (12–18 in), no higher.";
  - "Prerequisite: land a 30 cm drop 3×5 with knees over toes and no inward collapse first."
  - "First 4 weeks: do Drop Landing 3×5 instead." (Alignment round, exercise-auditor N5: the prerequisite belongs before the jumps, so it goes in the cue rather than an appended drill.)

  Set counts are unchanged.
- **Acceptance criteria:**
  1. The real `buildDetailsHtml({name:'Depth Jump'})` (`index.html` 28393; the cue renderer `test-exercise-demos-removed.js` already drives, with `getExerciseIcon` stubbed) renders `li` text containing "30–45 cm", "Prerequisite" and "Drop Landing".
  2. **Every occurrence** is covered: the test walks `programs`, every `*_STYLES` style and every `PROGRAM_DAY_COUNT_VARIANTS` day (the walker in `test-volume-modifier-gate.js` is the pattern), collects each Depth Jump slot, asserts the count it found is ≥ 20, and checks that each resolves to the updated `exerciseInfo` entry.
  3. Every Depth Jump `sets` string is unchanged (`4×5` on Athletic and its variants, `3×5` on the watersports days).
  4. Every new cue is ≤ 24 words (the `test-concise-cues.js` rule).
- **Test plan:** add `test-safety-cues.js`, shared with BL-06. **Update the pin in `test-concise-cues.js`** (`321 exercises, 964 cues` at v3.518, line 42–45) to 321 and 970 (+3 here, +3 from BL-06). That change is part of this item, not a drive-by, so name it in the PR. Sabotage: revert the cue.
- **Files:** `content-exercises.js` (237, plus 9, 346, 347 for BL-06), `sw.js` (**version bump only**: `content-exercises.js`'s own header says never to precache it; the versioned cache name refreshes it), `index.html` (`APP_VERSION` and `WHATS_NEW` only), `test-safety-cues.js` (new), `test-concise-cues.js` (pin only).
- **Risk:** cue-length rules. Guarded by `test-concise-cues.js` (no cue over 24 words, and its `MUST_KEEP` phrases).
- **Summit note (summit 2026-11-07):** Ship BL-05 and BL-06 as **one version**: same file, same new `test-safety-cues.js`, both safety cue text. Mark both done together.
- **Spec refresh (2026-11-08):** the slot count is exact (20, not "about 21"); the renderer is named (`buildDetailsHtml`); `index.html` added to `Files:` for the version bump; the cue-count pin's target computed. Scope unchanged.
- **Status:** done (v3.527, PR #91)

### BL-06: Release rule on partner submission and clinch drills (SAF-6)
- **Why:** these cues describe applying a choke or armbar with no release rule:
  - Rear Naked Choke Drill (`content-exercises.js:346`; 4 slots: grappling d5 and its 4-, 6- and 7-day variants);
  - Armbar from Guard Drill (347; the same 4 slots);
  - Clinch Knee Drills (9; 12 slots across Muay Thai and MMA and their variants), which don't say to use pads.
- **Change:** add one cue to each:
  - Rear Naked Choke Drill and Armbar from Guard Drill: "Drill at 30–50% pressure; your partner taps or says tap, you release instantly.";
  - Clinch Knee Drills: "Knees go into a pad your partner holds, at controlled speed."
- **Acceptance criteria:**
  1. Each of the three cue lists, rendered through the real `buildDetailsHtml`, contains its new line.
  2. The cue counts of every other exercise are unchanged (snapshot all `exerciseInfo` cue counts before; compare after, excluding the four entries BL-05 and BL-06 edit).
- **Test plan:** `test-safety-cues.js` (with BL-05). Sabotage: drop one cue, and criterion 1 must fail.
- **Files:** as BL-05 (one version).
- **Risk:** cue-length caps. Guarded by `test-concise-cues.js`.
- **Summit note (summit 2026-11-07):** Merged into BL-05's version (see BL-05).
- **Spec refresh (2026-11-08):** slot counts added (walked at v3.518). Scope unchanged.
- **Status:** done (v3.527, PR #91)

### BL-05b: The Neck Bridges cue says coach-only, otherwise isometrics (SAF-4, cue part)
- **Why:** Neck Bridges ("bridge onto the top of your head") are prescribed unsupervised at grappling d6 (`index.html` 11056) and in five grappling day-count variants (21282, 21320, 21363, 21413, 21464; the 2-, 3-, 4-, 6- and 7-day variants, at d3, d4, d5, d6, d6): **6 occurrences**. No trial supports either option for injury prevention [PRAC]. Replacing the slot (BL-35) needs a migration; the cue can change today with no slot or history change (exercise-auditor B1).
- **Change:** in `content-exercises.js:350` (`'Neck Bridges'`), add a new first cue: "Only with a coach; otherwise do 4-way neck isometrics, 15 s each way at 50% effort." **Keep the second cue as it is:** it carries the `MUST_KEEP` phrase "only as far as feels stable and pain-free" that `test-concise-cues.js` pins. No per-entry cue cap exists, so nothing else needs dropping. No slot, name, category or set change.
- **Acceptance criteria:**
  1. The real `buildDetailsHtml({name:'Neck Bridges'})` renders a cue list whose first `li` is the new line.
  2. The test walks `programs.grappling` and every grappling `PROGRAM_DAY_COUNT_VARIANTS` day, finds exactly **6** Neck Bridges slots, and checks that each resolves to that entry.
  3. Every Neck Bridges `sets` string (`3×8`) and every slot's index is unchanged.
- **Test plan:** extend `test-safety-cues.js` (created by BL-05). Update `test-concise-cues.js`'s cue-count pin from 970 to 971, and name it in the PR. Sabotage: revert the cue, and criterion 1 must fail.
- **Files:** `content-exercises.js` (350), `sw.js` (version bump only), `index.html` (`APP_VERSION` and `WHATS_NEW` only), `test-safety-cues.js`, `test-concise-cues.js` (pin only).
- **Risk:** cue-length caps and the `MUST_KEEP` phrase (`test-concise-cues.js`). BL-04's substitute for Neck Bridges stays as it is.
- **Spec refresh (2026-11-08):** lines re-grepped at v3.518; the `MUST_KEEP` trap named; the pin target computed (assumes BL-05 merged first, as the sequence says). Scope unchanged.
- **Status:** done (v3.528, PR #92)

## Ready: correctness of what exists (audit High, then Medium)

### BL-07: The performance goal no longer cuts strength-tier work (H-1)
- **Why:** `applyGoalVolume` caps compounds at 3 sets for `performance`:
  - Powerlifting Squat 5×5 → 3×5;
  - Strength & Size Bench Press 4×4–6 → 3×4–6.

  Yet `PROGRAM_FIT_SCORES.performance` (33739) ranks powerlifting 70. The stand's 2–3 sets is a minimum, not a sport ceiling [ACSM26]; accumulated heavy volume drives strength [PEL].
- **Change:** in the `strength` branch of `applyGoalVolume` (26743–26750, inside 26710–26751), skip when `getRepRangeTier(ex.sets) === 'strength'` (27821) **or** the program is `powerlifting` or `powerbuilding`.
  - *Spec refresh (2026-11-08):* the old text also listed `oly`. Since BL-01 (v3.518), `applyGoalVolume` returns early for every program outside `VOLUME_MODIFIER_PROGRAMS`, `oly` included, so Olympic Snatch already keeps 5×2 and an `oly` clause would be dead code. Dropped; no behaviour change.
- **Acceptance criteria** (the real `applyGoalVolume` with the real program tables, as `test-volume-modifier-gate.js` runs it):
  1. Goal performance, powerlifting d1 (`index.html` 10507): Squat stays `5×5`. (At v3.518 it becomes `3×5`, so this criterion fails before the change.)
  2. Goal performance, Strength & Size d1: Bench Press `4×4-6` (strength tier) stays `4×4-6`; Barbell Row `4×6-8` (hypertrophy tier) still becomes `3×6-8`.
  3. Goal performance, every powerbuilding day: no exercise's set count falls.
  4. Goal gain is unchanged on all four lifting programs (snapshot every day before and after).
- **Test plan:** extend `test-volume-modifier-gate.js` (add `getRepRangeTier` to its chunks). Sabotage: remove the skip, and criteria 1–3 must fail.
- **Files:** `index.html` (26710–26751), `sw.js`, `test-volume-modifier-gate.js`. No other suite extracts `applyGoalVolume` (re-checked at v3.527). `test-lb-per-kg-consolidation.js` extracts `getRepRangeTier` but isn't affected.
- **Risk:** depends on BL-01 (done, v3.518). Strength & Size users on goal performance keep more sets on their heavy lifts; the What's New line says so.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped. Scope unchanged.
- **Status:** done (v3.541, PR #116).

### BL-08: Double progression requires every working set at the top of the range (H-2)
- **Why:**
  - `buildPastSessions` (`index.html` 27567) keeps only `topSetOf` (27187). A 4×4–6 with sets of 6, 5, 4, 4 therefore says "add 10 lb".
  - The app's own tip (33142) says "on all sets".
  - Coached double progression (GZCLP, Helms) needs all sets at the top of the range [PRAC]. Hevy Trainer does the same (research §3).
- **Change:**
  - `buildPastSessions` adds `minRepsAtTop`: the minimum reps across the sets logged at the top weight. Compute it inline (no new helper), so the seven suites that stub or extract `buildPastSessions` keep their sandboxes.
  - `analyzeProgressionSignal` (27514), signal 3 (27548–27561): increase when `minRepsAtTop >= topRep` at the same load, either:
    - in the most recent session alone with average RPE ≤ 8; or
    - in 2 consecutive sessions when RPE wasn't logged.

    The `pastSessions.length < 2` early return (27515) must let the one-session RPE path through. A session without `minRepsAtTop` (a hand-built fixture, or an entry with no weighted sets) never counts as "all sets at the top".
  - `computeSuggestedSet` branch 4 (27929–27933) and the matching `buildProgressBadge` branch ("Hit N reps last time … try adding weight today", 27819–27821) both require all sets at the top. They need the prior entry's sets as well as `priorTop`: pass `prior` (in scope at 28782) from the two `computeSuggestedSet` calls (28890, 28985) and the `buildProgressBadge` call (28813).
  - `recommendNextSet` (30777) is set-to-set and stays as it is.
  - **Inherits BL-02's clinical gate** (BL-02 ships first): for `medical` and `senior`, the all-set rule applies **and** RPE ≤ 7 in both sessions, with the smallest jump.
- **Acceptance criteria** (real `buildPastSessions`, `analyzeProgressionSignal`, `computeSuggestedSet` and `buildProgressBadge` with fixture logs):
  1. Pyramid case, prior session sets {6, 5, 4, 4} at 185 on `4×4-6`: `buildPastSessions` gives `minRepsAtTop: 4`; the signal isn't an increase; `computeSuggestedSet` returns `null` or the same weight; and the badge html doesn't contain "add" or "try adding".
  2. All sets {6, 6, 6, 6} at RPE 8, one past session: increase.
  3. Two sessions of {6, 6, 6, 6} with no RPE: increase.
  4. One session of {6, 6, 6, 6} with no RPE: no increase.
  5. *(Alignment round.)* Hypertension Seated Cable Row `2×12`, all sets at 12 at RPE 8 in two sessions, program `medical`: no increase. BL-02's criteria 7, 8 and 10 still pass.
- **Test plan:** new `test-all-set-double-progression.js`. Sabotage: revert to the top-set rule, and criterion 1 must fail. Re-run the nine suites that extract or stub `analyzeProgressionSignal` (under Risk).
- **Files:**
  - `index.html`: 27514–27564, 27567–27580, 27779–27832, 27849–27936, 28782–28813, 28890, 28985.
  - `sw.js`, `test-all-set-double-progression.js` (new).
  - **Re-pin:** `test-program-fit-trend.js` lines 36–46 ("increase: top-of-range hit for 2 sessions straight") builds sessions without `minRepsAtTop`, so it stops being an increase under the new rule. Add `minRepsAtTop` to its two fixtures (equal to `reps`) and name it in the PR. Its "fewer than 2 past sessions" case (one session, RPE 8, reps 10 on `3x8-10`, no `minRepsAtTop`) must stay `null`, which the "never counts" rule above guarantees.
- **Risk:** progression is the most-tested area. Guards:
  - `test-program-fit-trend.js`, `test-deload-signal-week-awareness.js`;
  - `test-auto-check-sets.js`, `test-set-next-button.js`, `test-partial-set-reactions.js`;
  - `test-fallback-entry-consolidation.js`;
  - `test-backdating-rest-timer-suppression.js`, `test-superset-rest-timer-suppression.js`, `test-superset-shared-sets-block-wiring.js` (these seven stub `analyzeProgressionSignal` and `buildPastSessions`, so they only fail if a call signature they stub is removed).

  The cross-program fallback (`priorSetForSlot`, 27836) must keep its single-basis behaviour.
- **Summit note (summit 2026-11-07):** UX-06, UX-09, UX-10 and UX-11 print this rule in large type, and the mock-ups already depict it (Barbell Row 8, 8, 7, 7 holds at 135). It must merge before any of them (summit R1).
- **Alignment note (2026-11-07):** inherits BL-02's clinical load gate (SAF-8); criterion 5.
- **Spec refresh (2026-11-08):** lines re-grepped at v3.518; the one-session early return, the missing-field rule, the three call sites that need `prior`, and the `test-program-fit-trend.js` re-pin were added. Scope unchanged.
- **Status:** done (v3.538, PR #113). The two-session rule keeps its RPE 8.5 ceiling (BL-02 criterion 10); the one-session rule uses the top-weight sets' RPE. Open for the owner: should the one-session no-RPE "try adding weight" need a second session? Skipped sets aren't checked against the prescribed count. Earlier: ready (after BL-02)

### BL-09: Readiness compares weekly RPE to the week's own target (H-7)
- **Why:** `READINESS_RPE_HIGH = 8.5` (47129), but RPE mode prescribes 8.5 in week 3 and 9 in week 4 (`RPE_BY_CYCLE_WEEK`, 27483). Doing exactly what's prescribed gets flagged as fatigue.
- **Change:**
  - `computeReadiness` (47137) takes `rpeTarget`. It flags when `weeklyRpe >= rpeTarget + 1.0` or `weeklyRpe >= 9.5`.
  - `getReadinessInsight` (14611; the `computeReadiness` call is at 14623) passes `rpeTargetFor(await getMesocycleWeek(), await isDeloadWeek(), activeProgram)` (27524).
  - *Spec refresh 2:* the old text said `targetRpeForWeek(…)`, "or 6 in a deload week". Since BL-02 (v3.519), `rpeTargetFor` is "the ONE place a target RPE is decided" (its comment, 27489): it already returns 6 in a deload week (manual deloads included, via `isDeloadWeek`, 14966) and caps the clinical plans and Senior at 7. Calling it keeps one effort vocabulary (summit R7). With no category argument it never returns `null`, so the technique-lift branch doesn't apply.
- **Acceptance criteria:**
  1. Real `computeReadiness`: week 4 (target 9) with weekly RPE 9.0: no `rpe` flag.
  2. Week 2 (target 8) with 9.2: flag.
  3. 9.6 in any week: flag.
  4. Without `rpeTarget`, falls back to today's 8.5 rule. The pure-function contract is kept.
  5. Real `getReadinessInsight` with stubbed data sources, `getMesocycleWeek` → 4, `isDeloadWeek` → false and `activeProgram = 'medical'`: a weekly RPE of 8.0 is flagged (target 7), and with `'strength'` it isn't.
- **Test plan:** new `test-readiness-rpe-target.js`, with the real `computeReadiness`, `getReadinessInsight`, `rpeTargetFor`, `targetRpeForWeek`, `cycleWeekOf`, `RPE_BY_CYCLE_WEEK` and `DELOAD_CYCLE_WEEKS`. (`test-today-priorities.js` mounts `getReadinessInsight` as a stub, so it can't host criterion 5.) Sabotage: revert the threshold, and criterion 1 fails.
- **Files:** `index.html` (47125–47175, 14611–14640), `sw.js`, `test-readiness-rpe-target.js` (new). Guards: `test-today-priorities.js` (48–49 pin `computeReadiness`'s sleep rule and `READINESS_SLEEP_LOW = 6`; keep both), `test-cycle-phase-nutrition-insight.js` (132) and `test-supplement-condition-cycle-nudge.js` (243) stub `getReadinessInsight`, so they're unaffected.
- **Risk:** Today priorities. Guarded by `test-today-priorities.js`.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the target now comes from BL-02's `rpeTargetFor`; criterion 5 and the test file decided. Scope unchanged: the flag still compares the week's RPE with the week's own target.
- **Status:** done (v3.553, PR #128).

### BL-10: A target RIR on every prescription (H-5)
- **Why:** in default mode "3×10–12" carries no effort target. Hypertrophy improves closer to failure while strength is flat across RIR [ROB24]; failure isn't required [REF23].
- **Change:** a pure function, `targetRirLabel(ex, program)`. It reuses `getRepRangeTier` (27821), `COMPOUND_CATEGORIES` (26777) and BL-02's program classes (`medical` and `senior`, as `rpeTargetFor` reads them, 27524):
  - strength tier: "2–3 RIR (last set 1–2)";
  - hypertrophy compound: "1–3 RIR";
  - isolation: "0–2 RIR";
  - `oly`, `jump`, `throw`, `punch`, `kick`: "Stop with 3+ in reserve; speed over grind";
  - medical or senior: "3–4 RIR";
  - no parseable reps: no label.

  It renders as a small label beside the sets string in the exercise row: the `.ex-sets` cell of `headerInnerHtml` in `renderWorkout` (29238). RPE mode keeps its own badge.
  - *Spec refresh 2:* `renderWorkout` can't be driven in jsdom, so the markup comes from one small pure helper beside `targetRirLabel`, `rirLabelHtml(ex, program)`, which returns `''` or the label span. `renderWorkout` calls it once, inside `.ex-sets`.
- **Acceptance criteria:**
  1. Real `targetRirLabel` returns the exact `short` and `words` per class: Back Squat `5×5` (strength tier), Barbell Row `4×6-8` (hypertrophy compound), Lateral Raise `3×12-15` (isolation), Power Clean `5×3` (oly), Box Jump (jump), Bench Press on `'medical'` and on `'senior'`.
  2. Cardio (`Easy Run 25-30 min`), timed (`Plank 3×45s`) and AMRAP rows return no label (`null` or empty `short`).
  3. Real `rirLabelHtml`, parsed with jsdom, gives one element whose text is `short` and whose `aria-label` is `words` (the accessible equivalent says "reps", not "RIR").
  4. Real-call count: the extracted `renderWorkout` (comments stripped) makes exactly 1 `rirLabelHtml(` call, inside the `.ex-sets` template.
- **Test plan:** new `test-rir-target-label.js`: the pure function, plus the real row markup in jsdom. Sabotage: return `''`.
- **Files:** `index.html` (helpers beside `getRepRangeTier` 27821; the `.ex-sets` cell at 29238), `sw.js`, `test-rir-target-label.js` (new). Guards: `test-workout-card-type-scale.js`, `test-label-floor.js`, `test-tap-target-hit-areas.js`; and the suites that pin `renderWorkout` source (`test-region-override.js`, `test-today-priorities.js`, `test-volume-modifier-gate.js`, `test-up-next.js`, `test-set-chips.js`), which must still pass.
- **Risk:** row layout at 402 px. Guarded by `test-workout-card-type-scale.js`, `test-label-floor.js` and `test-tap-target-hit-areas.js`.
- **Tools:** `impeccable clarify`, `apple-hig` (type floor).
- **Alignment note (2026-11-07, design-engineer):** "2–3 RIR (last set 1–2)" is jargon on a 150 px cover read from a metre away. `targetRirLabel` returns `{short, words}`: `short` is the label above, and `words` is plain English ("Stop 2–3 reps short; last set 1–2"; "Stop 3+ reps short; speed over grind"). The row shows `short` with `words` as its accessible name, and the cover (UX-06a) shows `words`. Add one criterion per class for `words`.
- **Summit note (summit 2026-11-07):** This is the **single effort vocabulary** (summit R7). The cover, the row, the rest steppers (UX-08), the first-set hint (BIZ-05) and the badge all read `targetRirLabel` / `rpeTargetFor`. Note that week 3 is RPE 8.5 (`RPE_BY_CYCLE_WEEK`, 27409), so RPE-mode wording follows `rpeTargetFor`, not a hard-coded "RIR 2".
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; criteria rewritten as real invocations of two pure helpers plus a real-call count, since the row itself can't be rendered in jsdom. The alignment note's `{short, words}` shape is folded into criteria 1 and 3. Scope unchanged.
- **Status:** done (v3.550, PR #125). Departures (in the PR): speed short is '3+ RIR · fast'; core and mobility rows get no label; a deload class; counted units excluded. Flagged: shoulder/arms read as isolation (COMPOUND_CATEGORIES); RPE mode with no history shows no effort target.

### BL-11: Rep and time progression for bodyweight and timed work (H-8, part 1)
- **Why:** `computeSuggestedSet` (27980) returns `null` when `weight == null` (27981). Bodyweight, Calisthenics, Core and Pilates therefore never progress. Progressive overload is the core recommendation [ACSM26].
- **Change:** a weightless branch, `suggestRepProgression(log, ex, program)` (*spec refresh 2:* takes the raw log, not `pastSessions`; see the note under Files). When every set reached the top of the range, or the hold time, in 2 consecutive sessions:
  - suggest +1 rep per set, or +5 s for holds;
  - above 15 reps or 60 s, suggest a harder variant in words ("Ready for a harder variation"), without swapping anything.

  It is excluded for `medical` and `senior` (SAF-1 principle).
- **Acceptance criteria:**
  1. Real `suggestRepProgression(log, ex, program)` over a raw log: Push-up `4×8-12`, two past sessions with every set at 12 reps and no weight: suggests 13.
  2. Plank `3×45s`, two sessions at 45 s: suggests 50 s.
  3. Push-up at 16 reps in both sessions: no number, the words "Ready for a harder variation".
  4. Medical and Senior: no suggestion.
  5. One qualifying session only: no suggestion.
  6. Weighted exercises: real `computeSuggestedSet` output is unchanged (snapshot over fixtures).
  7. Real-call count: the reps placeholder expression in `renderWorkout` (29139) takes the suggestion when there is one, with exactly 1 `suggestRepProgression(` call in `renderWorkout` (comments stripped).
- **Test plan:** new `test-bodyweight-progression.js`. Sabotage: remove the 2-session rule.
- **Files:** `index.html` (a pure helper beside `computeSuggestedSet` 27980; the reps placeholder at 29139 in `renderWorkout`), `sw.js`, `test-bodyweight-progression.js` (new).
- **Note:** `buildPastSessions` (27673) drops any session whose `topSetOf` (27224) finds no set, and `topSetOf` skips every set with `weight == null` (27227). So weightless sessions never reach it: the helper must read the log entries' `sets` directly (most recent two dates other than `selectedLogDate`, the same filter `buildPastSessions` uses), not through `buildPastSessions`. Don't change `buildPastSessions`: seven suites stub it.
- **Risk:** set chips for bodyweight rows. Guarded by `test-set-chips.js` and `test-gym-set-chips.js`. BL-56 (slot 26a) marks more moves `noWeight` first, so more rows get this.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; criteria split into real invocations of the helper plus one real-call count (the row can't be rendered in jsdom); the `topSetOf` caveat added. Scope unchanged.
- **Status:** done (v3.560, PR #135).

### BL-12: Copy that matches the code (H-4 copy, L-2, L-1 for in-app tips)
- **Why:**
  - The Bodybuilding overview (`programs.bodybuilding.overview`, 9840) says "Every muscle is trained at least twice a week". The computed dose is chest, quads and lats 1×/wk (H-4).
  - The bodybuilding tip "Deload every 6-8 weeks" (`TIPS_BY_PROGRAM.bodybuilding`, 33314) contradicts the 5-week engine (`DELOAD_CYCLE_WEEKS`, 14954) [BELL23].
  - The sleep tip "Growth hormone release peaks in deep sleep, directly supporting repair" (33312, same list) is unsupported (L-1).
  - The bodybuilding insight (`DEFAULT_INSIGHTS_BY_PROGRAM.bodybuilding`, 28606) says to "slow the eccentric down… for more growth stimulus", but 0.5–8 s reps grow similarly [DUR15].
- **Change:** text only:
  - overview → "…Most muscles get one hard session a week plus indirect work; pick Strength & Size if you want each muscle twice.";
  - tip → "Deload every 4–6 weeks (the app schedules every 5th)";
  - sleep → "Sleep 7–9 hrs: short sleep lowers training performance and recovery.";
  - insight → the audit's §4 rewrite (`program-audit.md` line 359): keep the first sentence; replace the eccentric sentence with "Rep speed from about 0.5-8 s grows muscle similarly; control the weight and take sets close to failure."
- **Acceptance criteria:**
  1. The real `programs.bodybuilding.overview`, `TIPS_BY_PROGRAM.bodybuilding` and `DEFAULT_INSIGHTS_BY_PROGRAM.bodybuilding` (extracted consts) contain the new text exactly.
  2. The real `renderDayInsight` (28609) on a bodybuilding day with no matching `DAY_INSIGHT_RULES` pattern renders the new insight into `#dayInsight`, without "slow the eccentric".
  3. "Every muscle is trained at least twice", "6-8 weeks" and "Growth hormone" appear nowhere in `index.html` outside comments (count real occurrences).
- **Test plan:** new `test-copy-truth.js`. Sabotage: restore one old string.
- **Files:** `index.html` (9840, 28606, 33312, 33314), `sw.js`, `test-copy-truth.js` (new).
- **Flagged, not in scope:** the `bodyweight` insight (28600) also says "slow the eccentric", but as an intensity lever without load, not a growth claim. Left alone.
- **Risk:** overview length caps. Guarded by `test-concise-overviews.js` and `test-program-overview.js`.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; each string's container named; the audit rewrite quoted; criteria made real reads and one real render. Scope unchanged.
- **Status:** done (v3.568, PR #144). Criterion 3 pinned: the cycling FTP "6-8 weeks" tip and the Care sleep card's growth-hormone line remain (out of scope; the sleep card flagged as a follow-up).

### BL-13: The menstrual-cycle card stops prescribing phase-based training (SAF-7)
- **Why:** `CYCLE_PHASES[*].training` (`index.html` 39093, 39101, 39109, 39117) presents the follicular phase as "a strong window" and suggests testing heavy lifts at ovulation. An umbrella review finds no consistent phase effect [MC23].
- **Change:** each `training` line becomes "Research shows no reliable phase effect on strength or muscle gain. Train to your plan and adjust to how you feel on the day." The symptom, hormone, mental and nutrition text is kept. The line shows in two places, both reading `phase.training`: the phase cards (`buildPhaseCardHtml`, 39139) and the Today cycle row (`getCycleInsight`, 14115).
- **Acceptance criteria:**
  1. For each of the four phases, the real `buildPhaseCardHtml(phase, false)` renders a "Training:" section with the new line, and no card contains "strong window" or "test a heavy lift".
  2. `hormones`, `physical`, `mental` and `nutrition` are byte-identical to v3.518 for all four phases (snapshot).
  3. The real `getCycleInsight()` (as `test-today-priorities.js` already drives it) returns a row containing the new line and still containing its `<b>Food:</b>` advice.
- **Test plan:** extend `test-cycle-phase.js` (it already extracts `CYCLE_PHASES`). Sabotage: restore one line, and criterion 1 must fail.
- **Files:** `index.html` (39087–39122), `sw.js`, `test-cycle-phase.js`. **Re-pin:** `test-today-priorities.js` line 80 asserts the luteal row contains "technique work and moderate intensity", the text this item removes; change it to the new line and name it in the PR.
- **Risk:** cycle-phase insights. Guarded by `test-cycle-phase.js`, `test-cycle-phase-nutrition-insight.js`, `test-supplement-condition-cycle-nudge.js` and `test-today-priorities.js`.
- **Spec refresh (2026-11-08):** lines re-grepped at v3.518; both render paths named; the `test-today-priorities.js` re-pin found. Scope unchanged.
- **Status:** done (v3.533, PR #107). Follow-up recommended (BL-13b, not yet written): reword the ovulation and follicular `physical` lines ("peak strength", "best strength") and the Cycle card disclaimer ("the leading research", ~6578), which now contradict the no-phase-effect line.

### BL-14: Unit-aware rest times (M-1)
- **Why:** `getRepRangeTier` (27821) reads the first number after "×" as reps:
  - Heavy Bag 6×2min → 240 s;
  - Sprint 6×40yd → 60 s;
  - max holds → 60 s.

  Rest above 60 s helps hypertrophy slightly, with no added benefit beyond about 90 s [SING24]. Sprints and max holds need near-full recovery [PRAC]. The app's own plyometrics tip (`TIPS_BY_PROGRAM`, 33328: "Full recovery between reps") says so.
- **Change:**
  - (a) `getRepRangeTier` returns `null` when the number is followed by `s|sec|min|m|yd|rounds|breaths|steps`.
  - (b) `getDefaultRestSeconds` (27832) gets a unit branch:
    - rounds → 60 s (jump rope 45 s);
    - sprints ≤ 20 s or ≤ 40 yd → 120 s;
    - `pull`/`push`/`shoulder` holds in seconds → 120 s;
    - erg or run intervals → 90 s.
  - (c) Endurance tier: compound 60 → 120 s, isolation 60 → 75 s.
  - `getRestReasonLabel` (27846) mirrors every branch.
- **Acceptance criteria:** the real function returns:
  - Heavy Bag `6×2min` → 60;
  - Sprint Intervals `6×40yd` → 120;
  - Front Lever Hold `5×10s` → 120;
  - Rowing `6×500m` → 90;
  - Leg Press `3×12-15` → 120;
  - Lateral Raise `3×15-20` → 75;
  - Back Squat `5×5` → 240, unchanged.

  The label agrees with the number for each case (real `getRestReasonLabel`, one distinct label per branch).
- **Test plan:** new `test-rest-units.js`. Sabotage: drop the unit guard.
- **Files:** `index.html` (27821–27853), `sw.js`, `test-rest-units.js` (new).
- **Risk:** the rest timer, and the session time estimate (`parseEstimatedMinutes`, 26501, reads `getDefaultRestSeconds`). Guards: the seven suites that extract the real `getDefaultRestSeconds` and `getRestReasonLabel` (`test-auto-check-sets.js`, `test-backdating-rest-timer-suppression.js`, `test-fallback-entry-consolidation.js`, `test-partial-set-reactions.js`, `test-set-next-button.js`, `test-superset-rest-timer-suppression.js`, `test-superset-shared-sets-block-wiring.js`) and `test-lb-per-kg-consolidation.js` (Back Squat 3×5 = 109 kcal through the rest time: strength tier, unchanged at 240 s, so it should hold). If the unit branch reads `exerciseInfo` categories it already has them in those sandboxes; if it reads anything new (a sprint name list), guard it with `typeof` as BL-57 does.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the tip reference corrected (the old 33132 line is the plyometrics tip at 33328); the seven extracting suites named. Scope unchanged.
- **Status:** done (v3.556, PR #131). Shoulder counts as isolation for the high-rep rest (Lateral Raise 75 s).

### BL-15: The decrease signal waits for two short sessions (M-2)
- **Why:** signal 2 in `analyzeProgressionSignal` (27616–27626) drops the load 7.5% after one session below the rep floor. Coached rules wait for repeated failure: Starting Strength resets after 3 stalls, and GZCLP changes the scheme first [PRAC].
- **Change:**
  - Decrease only when `s0` **and** `s1` are both below the floor at the same or heavier load, or `s0.avgRpe >= 10`.
  - The drop is 5% for upper-body categories (`push`, `pull`, `shoulder`, `arms`) and 7.5% for lower body.
  - `computeSuggestedSet` (its decrease branch, 28060–28066) uses the same figure. Today both compute it separately (27621 and 28064, the same formula); after this item they must still agree.
- **Acceptance criteria:**
  1. Real `analyzeProgressionSignal`: one short session (s0 below the floor, s1 in range): no decrease.
  2. Two short sessions on Bench at 200: decrease, and the real `computeSuggestedSet` returns `snapToLoadable(190, 'Bench Press', 'down')` or below.
  3. One short session at RPE 10: decrease.
  4. The badge figure equals the field figure: the weight named in the real `buildProgressBadge` html equals `computeSuggestedSet`'s weight for the same fixture, for one upper-body and one lower-body lift.
  5. Clinical plans keep their own gate: on `'medical'` the decrease rule is unchanged from v3.527 (BL-02's criteria in `test-rpe-safety-caps.js` still pass).
- **Test plan:** extend `test-all-set-double-progression.js` (BL-08 creates it; if BL-08 hasn't merged, create `test-decrease-two-sessions.js` instead). Sabotage: revert to the 1-session rule, and criterion 1 fails.
- **Files:** `index.html` (27616–27626, 28060–28066), `sw.js`, the test. **Re-pin:** `test-program-fit-trend.js` lines 59–68 ("decrease: reps fell below the rep floor…") feeds one short session (105×6 at RPE 9 after 100×9 at RPE 8, `3x8-10`) and expects `'decrease'`. Under this item that's no longer a decrease. Make the fixture two short sessions (for example s1 `{weight:105, reps:7, avgRpe:9}`), keep the expectation, and name it in the PR.
- **Risk:** same guards as BL-08, plus `test-rpe-safety-caps.js` (extracts the real `analyzeProgressionSignal`, `computeSuggestedSet` and `buildProgressBadge`).
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; criteria made real invocations; the `test-program-fit-trend.js` re-pin found by running the logic against its fixture. Scope unchanged.
- **Status:** done (v3.551, PR #126). RPE-10 path reads topRpe and needs the same or heavier load; back-off rows drop from their own weight.

## Ready: first step of each bar-raiser

### BL-16: Smoothed trend weight, with pace from the trend
- **Why:**
  - `renderSparkline` (41007) computes pace first-to-last on raw weigh-ins (41039–41045), so one water-heavy morning moves pace and goal date (`describeGoalPace` 40992).
  - MacroFactor's most-praised trait is a trended weight (research §8.1).
  - Hacker's Diet EMA, 10% smoothing ([fourmilab](https://www.fourmilab.ch/hackdiet/); checked from memory, unverified this session).
- **Change:**
  - A pure function, `computeWeightTrend(sortedEntries)`, with gap-aware smoothing: α = 1 − 0.9^days since the previous weigh-in. The first trend value is the first weigh-in.
  - The trend is computed over **all** entries, then cut to the chart's range (`getAnalysisTrendRangeDays`, 40708), so changing the range never changes a trend value.
  - `renderSparkline` draws a second polyline, `.weight-trend-line`, over the raw points, at the same x positions (one point per weigh-in in range). The raw line, its gradient fill and the goal line are unchanged here (flat charts are UX-03's and UX-10's job).
  - Pace (`perWeek`, 41044) becomes (trend now − trend at the first weigh-in at least 14 days before it) / days × 7 when the range spans ≥ 14 days. Otherwise it stays first-to-last. `describeGoalPace` gets that pace and the latest **trend** value, so the goal date stops moving with one morning.
- **Acceptance criteria** (real `computeWeightTrend` and `renderSparkline` in jsdom, with `#weightChart`, a fixed `getTodayKey` and the range stub `test-goal-weight.js` already uses):
  1. Daily 180.0 for 20 days, then one 184.0: the last trend value is ≤ 180.4 (exactly 180.4 with α = 0.1).
  2. A two-day gap gives α = 0.19 (1 − 0.9²) for the next point (±0.001).
  3. The chart contains exactly one `.weight-trend-line` polyline with as many points as weigh-ins in range.
  4. A linear −0.5 lb/wk series of **60** daily weigh-ins (long enough for the trend to settle: 0.9³⁰ ≈ 0.04), range "all": the pace text reads "About 0.5 lb a week loss" (0.45–0.55).
  5. Fewer than 2 weigh-ins: the empty note is unchanged. Under 4: no pace sentence, as today.
  6. With a goal set, `describeGoalPace` is called with the trend's last value (stub-count the call and record its first argument).
- **Test plan:** new `test-weight-trend.js`. Sabotage: α = 1 (the trend equals the raw series), and criteria 1 and 4 fail.
- **Files:** `index.html` (`describeGoalPace` 40992, `renderSparkline` 41007–41073, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-weight-trend.js` (new). **Suites that extract `renderSparkline` and must pass unchanged:** `test-analysis-trend-range.js`, `test-goal-weight.js`, `test-metric-trend-cards.js`. Read their pace and goal-date assertions before editing: any fixture under 14 days keeps the first-to-last pace, so they should hold; if one asserts a raw-pace goal date over ≥ 14 days, re-pin it with a dated note and name it in the PR.
- **Risk:** range filter and goal line. Guarded by the three suites above.
- **Tools:** `dataviz`.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Criterion 3's old fixture couldn't pass: an EMA lags a linear series, so a short series under-reads the slope; the fixture is now 60 days. Added: trend over all entries then cut to the range, the gap-aware α case, and the goal date reading the trend. The Hacker's Diet citation stays marked unverified until D10's paper-lookup is present (roadmap slot 37). Scope unchanged.
- **Status:** done (v3.576, PR #152). Pace uses the latest weigh-in ≥14 days back (both ends lag equally). Hacker's Diet citation still unverified.

### BL-17: Estimated expenditure from your own logs (read-only)
- **Why:**
  - `computeTargets` (33172) is static Mifflin–St Jeor × activity; it already returns `tdee` (33291).
  - MacroFactor estimates expenditure from intake plus the trended weight change, and needs 2–3 weeks ([help 109](https://help.macrofactorapp.com/en/articles/109-how-frequently-do-i-need-to-log-my-weight-for-the-expenditure-algorithm-and-weekly-coaching-updates)).
  - Both inputs already exist and are already fetched together: `refreshBodyHealthTrends` (47680) loads `fetchAllWeightEntries()` and `fetchFoodDays()` (40662) in one `Promise.all` before calling `renderSparkline`.
- **Change:**
  - A pure function, `estimateExpenditure(foodDays, weightEntries, todayKey)`, over the last 28 days, or at least 14:
    - average intake on logged days, minus (Δ trend lb × 3500) / days;
    - 3500 kcal/lb is the standard approximation, labelled as one in the UI.
  - It needs ≥ 14-day span, ≥ 80% of days with food logged, and ≥ 2 weigh-ins in each half of the window. Otherwise it returns `{reason}`.
  - The trend is BL-16's `computeWeightTrend`, not a second smoother.
  - It shows one line under the weight trend, in a new `#expenditureLine` after `#weightChart`, rendered from `refreshBodyHealthTrends` (47680): "From your logs: about 2,600 cal/day (formula: 2,450). Intake 2,410 avg, trend −0.4 lb/wk." The formula figure is `computeTargets(userProfile).tdee`. Or the reason it can't say yet.
  - If BIZ-03's placeholder line is showing (profile defaults), the formula figure is labelled "formula, on placeholder details".
  - No target changes. That's BL-27.
- **Acceptance criteria** (real `estimateExpenditure` and `computeWeightTrend`; the line through the real render path with stubbed fetches):
  1. 2,400 cal logged every day, and a linear −0.5 lb/wk weight series that starts **60 days before** the 21-day window (so BL-16's trend has settled): the estimate is 2,650 (±10).
  2. 9 of 14 days logged gives reason "Log food on more days…".
  3. Only 1 weigh-in in the window's first half gives a weigh-in reason, not a number.
  4. The rendered line contains both the estimate and `computeTargets(userProfile).tdee`, formatted with thousands separators.
  5. Nothing is written to storage (stub-count `window.storage.set`: 0).
- **Test plan:** new `test-expenditure-estimate.js`. Sabotage: drop the logging-coverage rule, and criterion 2 fails.
- **Files:** `index.html` (a new function near `renderSparkline` 41007; `refreshBodyHealthTrends` 47680–47700; the `#weightChart` card markup; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-expenditure-estimate.js` (new). Guards: `test-analysis-trend-range.js` (drives `refreshBodyHealthTrends`' range re-render), `test-goal-weight.js`, `test-metric-trend-cards.js`, `test-weekly-recap.js` (extracts `fetchFoodDays`), `test-analysis-export.js` (reads the rendered cards).
- **Risk:** the Analysis weight card layout. Same guards as BL-16.
- **Tools:** `dataviz`.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Criterion 1's fixture now pre-settles the trend (otherwise BL-16's EMA lag under-reads the slope and the estimate misses by about 100 cal); the render site is `refreshBodyHealthTrends`, which already has both inputs; `tdee` already exists on `computeTargets`. Scope unchanged.
- **Status:** done (v3.577, PR #153). Merged 2026-11-16 or later: BL-27's "no sooner than 21 days after BL-17's merge" clock starts at the merge.

### BL-18: One-tap recent foods
- **Why:**
  - Food logging happens several times a day. Today every repeat food costs search → select → add.
  - MacroFactor competes on tap counts (research §2, FLSI, self-reported).
  - No recents exist. Re-checked at v3.528: `food-usage-counts` (`usageCounts`, 37565; `sortByUsage`, 37580) only re-orders library and search results; nothing offers a one-tap repeat.
- **Change:**
  - `buildRecentFoods(days)` reads `foodlog:*` for the 14 days before `selectedLogDate` (13898).
  - It ranks by the number of **days** the food appears, then by recency, de-duplicates on `baseName || name` (logged multiples carry `baseName`, set by `scaleFoodItem` 37621), and keeps the top 8. Each chip represents the **most recent** logged entry of that food, so it repeats the portion you last had.
  - **One re-add path, shared with BL-19:** `relogFoodEntry(entry)` calls the existing `addFoodToLog(base, entry.qty || 1)` (37625), where `base` is the entry's single portion (name `baseName || name`, each macro divided by `qty`) and the logged `time` is dropped (`addFoodToLog` stamps its own). Passing the logged entry straight in would bump the usage count under "Bagel ×3", which `addFoodToLog`'s own comment (37636) says must never happen.
  - It renders as a chip row `#foodRecents` between `#foodSearchInput` (6321) and the quick-add row (6324), inside `#nutritionExpandWrap` (an `expand-wrap`), while the search box is empty. The existing `input` handler (37556) already hides `#foodCats` when there's a term; it hides `#foodRecents` the same way.
  - No new storage.
- **Acceptance criteria** (real `buildRecentFoods`, `relogFoodEntry`, `addFoodToLog`, `scaleFoodItem`, `saveFoodLog` and `renderFoodLog`, stub `window.storage`):
  1. With fixtures where "Greek Yogurt" was logged on 5 of the 14 days and "Banana" on 3 (Banana more recently), Greek Yogurt is the first chip.
  2. **One** click on a chip adds exactly one entry to `todaysFoodLog`, with that item's macros (tap-count assertion).
  3. A chip for a logged "Bagel ×3" (qty 3, 840 cal) adds one entry of 840 cal (±1), named "Bagel ×3", and `usageCounts` rises under "Bagel", not "Bagel ×3".
  4. Typing in `#foodSearchInput` (a real `input` event) hides `#foodRecents`; clearing it shows it again.
  5. Each chip has an `aria-label` of "Add <name>", and its CSSOM `min-height` is ≥ 44 px (TOOL-01's harness confirms the rendered height at 402×874).
  6. Food logged **on** `selectedLogDate` itself isn't counted (the window is the 14 days before it).
- **Test plan:** new `test-food-recents.js`. Sabotage: rank by recency only, and criterion 1 fails; pass the logged entry to `addFoodToLog` directly, and criterion 3 fails.
- **Files:** `index.html` (markup 6321–6324, `addFoodToLog` 37625, the search `input` handler 37556, `renderFoodLog` 37931, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-food-recents.js` (new).
- **Risk:** the food log. Guarded by `test-food-log-portions.js`, `test-food-log-macro-expand.js`, `test-log-2-0.js`, `test-food-add-confirmation-pop.js`, `test-barcode-my-foods-cache.js` (also extracts `addFoodToLog`) and `test-visual-polish-audit-fixes.js` (66–104: the quick-add row's computed layout, which sits right below the chips).
- **Tools:** `impeccable harden`, `apple-hig`.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: re-adding a logged multiple through `addFoodToLog(item, 1)` would count usage under "Bagel ×3", which the function's own comment forbids, so the item adds `relogFoodEntry` (BL-19 reuses it); "count" is now days, so one big day can't dominate; criteria are real events. Scope unchanged.
- **Status:** done (v3.574, PR #150)

### BL-19: "Repeat yesterday" adds single items, even after you've started the day
- **Why:** Repeat yesterday exists (button `#repeatYesterdayBtn` 6316, `updateRepeatYesterdayVisibility` 37880, handler 37898). It hides once anything is logged and copies all or nothing. The research's "missing" verdict missed it. Extending it beats a parallel feature (CLAUDE.md, "Consolidate duplication").
- **Change:**
  - On an empty day, the button keeps its whole-day behaviour.
  - On a non-empty day, the same button reads "Add from yesterday" (or "Add from <date>" when backdating, as the existing label does at 37890) and is shown whenever the prior day has entries.
  - Tapping it expands (`expand-wrap`) a list of the prior day's items. Each row has one add button that calls **BL-18's `relogFoodEntry`**, so a multiple re-adds as the same portion and counts usage under its base name.
  - *(Spec refresh 3)* Not `buildFoodResultRows` (36574), as first written: that's the review row for Describe, Snap a Meal and Recipe Finder, with a portion stepper and "Save to My Foods" but no add control; adding happens through those flows' own confirm buttons. Using it here would mean a second confirm step.
- **Acceptance criteria** (real `updateRepeatYesterdayVisibility`, the real click handler, `relogFoodEntry`, `addFoodToLog`, stub `window.storage`):
  1. On an empty day, a click copies every item, as today (`todaysFoodLog` equals the prior day's list, as copies).
  2. On a day with 1 item and a prior day with 3, the button reads "Add from yesterday" and is visible.
  3. A click shows 3 rows, one per prior-day item, and doesn't change `todaysFoodLog`.
  4. One click on one row's add button appends exactly one entry, and the stored `foodlog:<prior day>` string is byte-identical before and after.
  5. Backdated (`selectedLogDate` two days ago), the label names the prior date, as `formatLogDateLabel` does today.
- **Test plan:** new `test-repeat-yesterday-items.js`. Sabotage: hide the button when the day isn't empty, and criterion 2 fails.
- **Files:** `index.html` (6316, 37880–37914, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, the test. **Suites that extract these and must stay green:** `test-log-2-0.js`, `test-food-log-portions.js`, `test-food-log-macro-expand.js` (all three extract `updateRepeatYesterdayVisibility`; the empty-day path they test is unchanged).
- **Risk:** the food log and the backdating label (37890). Guarded by `test-backdating.js` and `test-log-2-0.js`.
- **Tools:** `impeccable clarify`.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. The row renderer changed from `buildFoodResultRows` (no add control) to BL-18's shared `relogFoodEntry`; criteria now name the three suites that extract the visibility function. Scope unchanged.
- **Status:** done (v3.575, PR #151)

### BL-20: Per-muscle weekly set ledger in Analysis (fractional counting)
- **Why:**
  - Volume is counted by category group (`MUSCLE_GROUP_MAP` 45530), so chest and side delts share a number, and landmarks are coarse (`VOLUME_LANDMARKS` 45550).
  - About 10+ sets per muscle per week for hypertrophy [ACSM26]. Fractional counting (primary 1, synergist 0.5) fits best [PEL].
  - This is the audit's single biggest bar-raiser (§5) and research #1.
- **Change:**
  - An `EXERCISE_MUSCLES` map (`{p:[...], s:[...]}`) for every exercise in `strength`, `bodybuilding`, `powerbuilding` and `powerlifting`, across all day-count variants. Muscles: chest, lats, upper back, front/side/rear delts, biceps, triceps, quads, hamstrings, glutes, calves.
  - A pure function, `computeWeeklyMuscleSets(corpus, weekStartKey)`, built on `readExCorpus` (41226); a set counts when it has reps (the same "real set" test the group rows use).
  - Rendered inside the existing Weekly Volume card (`#volumeTrend`), below the group rows, in `renderVolumeTrend` (45779): one row per muscle, "Chest 7.5 / 10+". *(Spec refresh 3)* Not the `vol-landmark` statuses: their colours are state colours (`.vol-landmark-below` is `--plate-yellow`, 2531), and the summit note asks for grey under the floor and the day's ink at or above it, with no state colour on the numbers (`design-vision.md` §3.6, `progress.html`).
  - The existing group rows are unchanged.
- **Acceptance criteria** (real `computeWeeklyMuscleSets`, `EXERCISE_MUSCLES` and `renderVolumeTrend` with `readExCorpus` over stub storage):
  1. A fixture week of Bench 4 sets plus Incline DB Press 3 sets gives chest 7, triceps 3.5 and front delts 3.5.
  2. The rendered card has one `.muscle-ledger-row` per muscle with sets > 0, each showing one decimal ("3.5") and "/ 10+".
  3. Every exercise named in those four programs, across their day-count variants, has an `EXERCISE_MUSCLES` entry (coverage sweep with the real tables).
  4. *(Alignment note)* Fixtures at 10 and at 25 sets render equal fill widths, and only the 25 case shows "More isn't needed; returns get smaller [PEL]."
  5. Under the floor the fill uses `--text-3` (grey); at or above it, the day's ink (`var(--spot)` once UX-05 has shipped, which it has at this slot). No `.muscle-ledger-row` descendant has a `--positive`, `--negative`, `--warning` or `.vol-landmark-*` colour (CSSOM).
  6. The existing group rows render unchanged for the same fixture (snapshot of their text before and after).
- **Test plan:** new `test-muscle-ledger.js`. Sabotage: count synergists as 1, and criterion 1 fails; drop the floor cap, and criterion 4 fails.
- **Files:** `index.html` (`EXERCISE_MUSCLES` and the function beside `MUSCLE_GROUP_MAP` 45530; `renderVolumeTrend` 45779 onward; ledger CSS beside `.vol-landmark` 2529; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-muscle-ledger.js` (new). `renderVolumeTrend` has no suite that extracts it at v3.528.
- **Risk:** the Analysis card. Guarded by `test-analysis-2-0.js`, `test-analysis-collapse.js` and `test-analysis-export.js` (which reads the rendered cards). Criterion 3 means BL-37, BL-38 and BL-39 (Phase 3–4), which add exercises to these programs, must add `EXERCISE_MUSCLES` entries in the same version; their builders will see this test fail if they don't.
- **Tools:** `dataviz`.
- **Summit note (summit 2026-11-07):** Build it **once**, to `design-vision.md` §3.6 (summit R8): fractional figures shown with decimals, a "10+" floor [ACSM26] with no ceiling drawn, grey under the floor, the day's ink inside it. UX-10 then *moves* this renderer rather than redrawing it. No "add sets" advice here; that's BL-31 or BL-39.
- **Alignment note (2026-11-07, exercise-auditor N3):** the ink fill **stops growing at the floor**: a muscle at 10 and a muscle at 25 show the same full bar. Above about 20 fractional sets, show one neutral line: "More isn't needed; returns get smaller [PEL]." Add a criterion: fixtures at 10 and at 25 sets render equal fill widths, and the 25 case shows the line.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. The alignment note's criterion and the summit's colour rule are now numbered criteria (4, 5); "reusing `vol-landmark` statuses" was dropped because those are state colours, which the vision and `progress.html` keep off the ledger. Ships after BL-59 (slot 55a), so categories are already corrected. Scope unchanged.
- **Status:** done (v3.590, PR #166). Flag for exercise-auditor: review the 45 EXERCISE_MUSCLES p/s mappings. "[PEL]" kept out of the user-facing line. BL-31 is now buildable (after BL-20 and BL-33).

### BL-21: HRV joins readiness, against your own baseline
- **Why:** HRV is imported (`hrv-log`, 46960) but `computeReadiness` (46843) never reads it (research §7). Lifters complain that wearables ignore training load (research §4). Personal-baseline ln rMSSD comparison follows Plews et al. 2013, Sports Med 43:773, doi 10.1007/s40279-013-0071-8 (cited from memory, unverified).
- **Change:**
  - `hrvBaselineFrom(entries, todayKey)`, mirroring `rhrBaselineFrom` (46903). It needs ≥ 14 readings in days 8–60 before today. It works on ln(value) and returns `{mean, sd}`.
  - `computeReadiness` gets `hrv7` (the ln mean of the last 7 days, needing ≥ 3 readings) and the baseline. It flags `{kind:'hrv'}` when `hrv7 < mean − 0.5×sd`.
  - `getReadinessInsight` (14560) fetches `fetchHealthLog('hrv')` (47101).
- **Acceptance criteria:**
  1. A flat 60 ms baseline with a 7-day mean of 48 gives an `hrv` flag with the text "HRV has run below your usual this week".
  2. 59 ms: no flag.
  3. Under 14 baseline readings: no flag, and `known` stays as today.
  4. HRV plus a sleep flag gives level `caution`.
- **Test plan:** new `test-readiness-hrv.js`. Sabotage: drop the 0.5×SD term.
- **Files:** `index.html` (46843–46915, 14560–14590), `sw.js`, the test.
- **Risk:**
  - Today priorities. Guarded by `test-today-priorities.js`.
  - **Flag, don't fix:** the importer aliases both `rmssd` and `sdnn` to one series (46962). Mixing sources would distort the baseline. Note it in the build log for a separate item.
- **Status:** done (v3.638, PR #222, stacked on #221). Plews 2013 verified (Springer resolves the doi). SD floor 0.05 ln added for flat baselines.

### BL-22: Export workout history as CSV
- **Why:** history can leave only as JSON (`exportDataBtn` 6248, handler 34159). People switching apps care about CSV fidelity (research §4, second-hand). An easy exit builds trust.
- **Change:**
  - A pure function, `buildWorkoutCsv(corpus, unit)`, over `readExCorpus` (41014). One row per set, with columns: `Date, Program, Day, Exercise Name, Set Order, Weight (<unit>), Reps, Distance, Seconds, RPE, Notes`.
  - RFC 4180 quoting.
  - Warm-ups are excluded; drop sets become their own rows with `Notes=drop`.
  - A second button under the JSON one: "Export workouts as CSV".
  - Strong's exact header isn't verified; the column order is ours, and the header row names the units.
- **Acceptance criteria:**
  1. A fixture with 2 exercises × 3 sets gives 1 header row + 6 data rows.
  2. A name containing a comma or quote is quoted and escaped.
  3. kg mode converts weights.
  4. The button triggers a download whose `a.download` ends in `.csv`.
- **Test plan:** new `test-workout-csv-export.js`. Sabotage: drop quoting.
- **Files:** `index.html` (6248, near 34159, 41014), `sw.js`, the test.
- **Risk:** the settings layout. Guarded by `test-settings-grouped.js` and `test-import-backup-full-replace.js`.
- **Tools:** `security-review` (export path).
- **Status:** done (v3.631, PR #212)

### BL-23: One-tap early deload when the fit check says overreaching (M-6, part 2)
- **Why:** consensus supports deloading early on fatigue signals [BELL23]. `buildProgramFitInsight` (27733) already detects `overreaching` (27741), `getCurrentTrendStatus` (27776) already returns that status, and `manualDeloadEnabled` (30375) already exists in Settings, two taps deep.
- **Change:** when `getCurrentTrendStatus()` is `overreaching`, and `isDeloadWeek()` (14966) is false, and manual deload is off, Today's priorities (`renderTodayInsights`, 14667) shows "Your logs suggest a deload. [Take it this week]". The button sets the same flag and storage key as `#manualDeloadToggle` (`manual-deload-pref`, written at 30392 by the delegated handler 30389–30396) and re-renders. Reuse that handler's body (one small shared function both call), not a second copy of it.
- **Acceptance criteria:**
  1. The real insight function with `getCurrentTrendStatus` stubbed to `'overreaching'`: the row shows; one real click on its button makes `manualDeloadEnabled === true`, stores `'1'` under `manual-deload-pref`, and calls `renderWorkout` once (stub).
  2. `'thriving'` or `null`: no row.
  3. `isDeloadWeek` → true: no row. `manualDeloadEnabled` already true: no row.
  4. After the click, `#manualDeloadToggle` (if mounted) reads checked, via the real `applyManualDeloadPrefToUI`.
- **Test plan:** extend `test-manual-deload-override.js`. Sabotage: skip the deload-week check.
- **Files:** `index.html` (Today's priorities near 14646–14735; 27733–27782 read only; 30375–30396), `sw.js`, `test-manual-deload-override.js`. **Re-pins if the row is a new getter in `renderTodayInsights` (14672–14676):** `test-cycle-phase-nutrition-insight.js` (its hand-written stubs, 125–140) and `test-supplement-condition-cycle-nudge.js` (230–245) define every other getter by name and run the real renderer, so each needs one `async function get…Insight(){ return null; }` line; name both in the PR. Guards: `test-today-priorities.js` (it builds its stubs from the real renderer's getter calls, line 30, so a new getter is stubbed automatically; the row also needs a place in the `order` list, 14704), `test-mesocycle-phase-tag.js` (reads `manualDeloadEnabled`), `test-today-emoji-free.js` (its getter list, 25–26, is a subset; optional to extend).
- **Risk:** Today priorities ordering. Guarded by `test-today-priorities.js` and `test-manual-deload-override.js`.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; `getCurrentTrendStatus` named as the source, the shared toggle body asked for (no duplicate), criteria made real invocations, and the priority-getter suites that list every getter found. Scope unchanged.
- **Status:** done (v3.554, PR #129).

### BL-24: Increments scale with strength (M-3)
- **Why:** `CATEGORY_LOAD_INCREMENT` (27580) gives a fixed 10 lb on squat, hinge and oly. That's +7.4% on a 135 lb squat and +2.2% on a 455 lb one. Olympic lifts on a 10 lb Epley-based double progression scored **F** (audit scorecard) [PRAC].
- **Change:**
  - `getLoadIncrement(category, e1rm)` (27585) returns `max(table floor, e1rm × p)`, with p = 2.5% for lower body and 2% for upper compounds, snapped by `snapToLoadable` (32934).
  - Isolation stays at the floor.
  - The `oly` floor becomes 5 lb.
  - **Owner question (spec refresh 2): the `squat` and `hinge` floors.** The spec contradicts itself. Criterion 2 wants a squat with e1RM 135 to get +5 lb, but with the table's 10 lb kept as the floor (the audit's M-3 text says "keep the current table as the floor"), max(10, 135 × 2.5%) = 10. With a 10 lb floor, no squat or deadlift step changes until e1RM passes about 600 lb (455 × 2.5% = 11.4 snaps to 10), so the item would change nothing for those lifts.
    - (a) **Recommended:** the `squat` and `hinge` floors drop to 5 lb (the smallest two-plate jump with 2.5 lb plates). Lighter lifters get +5 lb steps, heavy lifters +10–15. Matches criterion 2 and the audit's complaint (+7.4% on a 135 lb squat).
    - (b) Keep the 10 lb floor; drop criterion 2. Only `oly` changes in practice.
    - Build with (a)'s criteria if the owner picks (a); with (b), criterion 2 becomes "+10 lb" and the What's New line says only Olympic steps changed.
  - The three callers pass the e1RM: signal 2 (27621) and signal 3 (27661) pass `recentBestE1RM(pastSessions)` (27538); `computeSuggestedSet` (28012) passes `rpeCtx && rpeCtx.e1rm`, which `renderWorkout` builds from the same `recentBestE1RM(pastSessions)` (28951), so the badge and the field agree. With no e1RM, the floor applies.
- **Acceptance criteria:**
  1. Real `getLoadIncrement('squat', 455)` gives +10 lb (≈11.4, snapped).
  2. `getLoadIncrement('squat', 135)` gives +5 lb.
  3. `getLoadIncrement('oly', <any>)` gives +5 lb.
  4. Lateral Raise (`shoulder`) stays at its table value with any e1RM.
  5. `getLoadIncrement('squat')` with no e1RM returns the floor (5 under (a), 10 under (b)).
  6. Real `analyzeProgressionSignal` and `computeSuggestedSet` for a squat with e1RM ≈ 455 name the same step (badge figure = field figure).
- **Test plan:** extend `test-all-set-double-progression.js` (BL-08's; create `test-load-increment-scaling.js` if it doesn't exist yet). Sabotage: ignore the e1RM, and criterion 1 fails.
- **Files:** `index.html` (27580–27587, 27616–27667, 28012), `sw.js`, the test. Two suites extract the real `getLoadIncrement` and `CATEGORY_LOAD_INCREMENT`: `test-rpe-safety-caps.js` (criterion 10 at 229–240 reads `getLoadIncrement('squat')` for its expectation, so it follows the new floor and should pass; if it fails, re-pin and name it) and `test-program-fit-trend.js` (21–22). If `getLoadIncrement` now calls `snapToLoadable`, both sandboxes need it: `test-rpe-safety-caps.js` already has it; `test-program-fit-trend.js` doesn't, so add it (and its equipment helpers) to that suite's chunks, or snap at the callers instead.
- **Risk:** same guards as BL-08, plus `test-warmup-ramp-and-plates.js` for snapping. Under (a) the What's New line must say squat and deadlift steps drop to 5 lb for lighter lifters.
- **Alignment note (2026-11-07):** the strength-scaled increment never applies to `medical` or `senior`: they keep BL-02's smallest loadable jump. Add a criterion asserting it (an e1RM of 200 on hypertension Seated Cable Row still gets the smallest jump).
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the e1RM source for each caller named; the two extracting suites found; the floor contradiction between criterion 2 and the kept table found and put to the owner. Scope otherwise unchanged.
- **Status:** done (v3.552, PR #127; option (a)). Flagged: the 5 lb floor also makes light-lift decreases 7.5% (clinical too); heavy machine lifts can step 20+ lb; kg badge rounding.

### BL-25: Exercise cue corrections (L-1, audit §4)
- **Why:** these cues contradict the evidence:
  - Hip Thrust's EMG claim (`content-exercises.js:251`) [PLOT23];
  - DB Curl "lowering is where most growth happens" (234) [DUR15];
  - Leg Press "about 90°" (260) [LEN];
  - Deadlift "legs first, then extend the hips" (236).

  Filler cues on Lateral Raise (257), Dragon Flag (173), Front Lever (171), Dip (168) and L-sit have no instruction. Muscle-up (170) lacks its prerequisite.
- **Change:** text only, in `content-exercises.js`. Each is a **rewrite of one existing cue in place**, so every exercise keeps its cue count (`test-concise-cues.js` "cue COUNT per exercise never changes"; `test-safety-cues.js`'s v3.526 snapshot). The strings are audit §4's (`program-audit.md` 355–376), copied exactly:
  - Hip Thrust (251), cue 3 → "Lock out and pause 1 s; squats and hip thrusts grow glutes about equally, so use whichever you can load and feel." [PLOT23]
  - DB Curl (234), cue 3 → "Lower under control in about 2 s; full stretch at the bottom with arms straight." [DUR15]
  - Leg Press (260), cue 2 → "Lower as deep as your lower back stays flat on the pad." [LEN]
  - Deadlift (236), cue 2 → "Push the floor away; hips and shoulders rise together until the bar passes the knees."
  - Lateral Raise (257), cue 3 → "Raise in the plane of the shoulder blade, slightly forward; stop at shoulder height."
  - Dragon Flag (173), cue 3 → "Start with tuck or single-leg negatives; stop if your lower back arches off the bench."
  - Front Lever Hold (171), cue 3 → "Progress tuck → advanced tuck → one leg → straddle; hold 10-15 s with straight arms." (Cue 2 belongs to BL-64, slot 6b; leave it as BL-64 left it.)
  - Dip (Bar/Ring) (168), cue 3 → "Lower until your shoulder is level with your elbow, not deeper, unless that's comfortable."
  - L-sit Hold (172), cue 3 → "Press the shoulders down hard; tuck sit first."
  - Muscle-up (170), cue 3 (the "If you're not there yet…" line) → "Prerequisite: 10 strict pull-ups and 10 dips first; until then, practise the transition with a band." This keeps the band progression and adds audit §4's missing prerequisite without adding a cue.
  - **Not in this item:** the bodybuilding insight "Slow the eccentric…" (`index.html` 28609) and "Growth hormone release peaks…" (33315) are in-app tips, owned by BL-12 (slot 30, "L-1 for in-app tips"). If BL-12 didn't change them, flag it in the build log; don't fold them in here.
- **Acceptance criteria** (real `exerciseInfo` loaded through `extractConst`, and the real `buildDetailsHtml` (28544) parsed with jsdom, as `test-safety-cues.js` already does with its `renderCues` helper):
  1. For each of the 10 exercises, the rendered cue list contains its new line exactly once.
  2. None of "EMG research ranks", "most of the growth", "about 90°" (in Leg Press; Triceps Dip's own "about 90°" at 184 stays), "legs first", "V-taper", "Bruce Lee", "Christopher Sommer", "one of the most effective" (Dip), "one of the best pure ab" or "If you're not there yet" appears in any cue.
  3. Cue counts: every exercise's count equals the base commit's (the snapshot test in `test-safety-cues.js` and the totals in `test-concise-cues.js` pass **unchanged**).
  4. No new cue is over 24 words (the existing `test-concise-cues.js` cap).
- **Test plan:** extend `test-safety-cues.js` (it already has `renderCues` over the real `buildDetailsHtml`). Sabotage: restore the Hip Thrust line, and criteria 1 and 2 fail.
- **Files:** `content-exercises.js`, `index.html` (`APP_VERSION` 7625 and the `WHATS_NEW` entry only, appended to the object at 7643), `sw.js`, `test-safety-cues.js`. Guards: `test-concise-cues.js` (counts, 24-word cap, `MUST_KEEP`), `test-masterclass-technique-render-consolidation.js`, `test-exercise-demos-removed.js` (also extracts `buildDetailsHtml`).
- **Risk:** cue caps and counts. Guarded by `test-concise-cues.js` and `test-safety-cues.js`. If BL-35 (slot 8) has already replaced Neck Bridges, the totals in those two suites will already differ from v3.528's 321/971; this item changes neither total.
- **Spec refresh 3 (2026-11-09, against v3.528):** line numbers re-checked in `content-exercises.js` (unchanged since v3.514; Front Lever Hold is 171, L-sit Hold 172). The audit's exact strings are now in the item, the Muscle-up prerequisite is a rewrite (so no cue count moves and no snapshot re-pin is needed), the BL-64 overlap on Front Lever is split by cue, and the two in-app tips are left to BL-12. Scope unchanged.
- **Status:** done (v3.569, PR #145). Flagged: Dip cue 1 ("shoulders dip below your elbows") now contradicts the new cue 3.

### BL-26: Plateau message names the stall and offers choices
- **Why:** long-term progression is Fitbod's top complaint (research §4). Today a stall is silent until the RPE-9 deload signal fires (signal 1 in `analyzeProgressionSignal`, 27602–27614). GZCLP changes the rep scheme before cutting load [PRAC].
- **Change:** a new signal, `stall`, in `analyzeProgressionSignal`: 3 sessions at the same weight with `minRepsAtTop` not rising, and not RPE ≥ 9 (that's still `deload`). The badge offers three named options, as text:
  - "drop to the bottom of the range and add a set";
  - "swap variation (see substitutes)";
  - "micro-load +2.5 lb".

  Nothing changes automatically.
- **Acceptance criteria:**
  1. Real `analyzeProgressionSignal` over 3 flat sessions (same weight, `minRepsAtTop` 6, 6, 6 on `4×6-8`, RPE 8) gives `type 'stall'`, and the real `buildProgressBadge` html contains all three options.
  2. 3 flat sessions at RPE 9+ still give `deload`.
  3. Real `computeSuggestedSet` on a stall returns the same weight as last time (nothing changes automatically).
  4. `computeProgramFitTrend` counts a stall as `hold` (its `else` branch, 27724), so the fit check's ratios are unchanged: assert with a real `buildProgramFitInsight` over the same counts.
  5. Clinical plans: on `'medical'`, the same fixture gives `null`, as v3.527 (BL-02's gate returns before any new signal).
- **Test plan:** extend `test-all-set-double-progression.js`. Sabotage: remove the RPE exclusion.
- **Files:** `index.html` (27594–27669, 27885–27978, 27980–28085), `sw.js`, the test. Guards: `test-rpe-safety-caps.js`, `test-deload-signal-week-awareness.js` and `test-today-workout-emoji.js` (they extract the real `buildProgressBadge`), `test-program-fit-trend.js`.
- **Risk:** same as BL-08. Depends on BL-08's `minRepsAtTop`. The stall branch must sit after the clinical gate (27636–27654), so the clinical plans never see it.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; criteria 3–5 added as real invocations (the old two left the suggestion, the fit check and the clinical gate untested). Scope unchanged: still text only, no automatic change.
- **Status:** done (v3.558, PR #133).

---

## Needs owner (in priority order)

**Owner's third round applied (2026-11-08, "1-6 yes, clinician"; `pitch.md` → "Owner's answers", third round, and its decision table).** BL-27, BL-28, BL-29, BL-31, BL-32, BL-33 and BL-34 below are now `ready` or `ready (after …)`, and BL-30 is `parked`. BL-32 and BL-34 were re-scoped to the answers. The section keeps its name so no link breaks; each item's own `Status:` line is what the loop reads. Their slots are in `roadmap.md`'s Unified build sequence.

### BL-27: Weekly calorie check-in that can update your target
- **Why:** this turns BL-17's estimate into MacroFactor's core loop (research #2).
- **Change:**
  - On the first day of each week, if `estimateExpenditure` is valid and differs from `computeTargets().tdee` by ≥ 100 cal, Today shows "Update your calorie target to X?"
  - Accepting stores an override under a new key, `nutrition-target-override`, which `computeTargets` (32973) respects.
  - `computeDeficitGuardrail` (14446) still applies.
  - **Owner condition (D5, 2026-11-08): three weeks of BL-17 data.** The prompt is offered only when `estimateExpenditure` is valid **and** its window spans at least 21 days. And the build itself waits until BL-17 has been merged on `origin/Branch-1` for at least 21 days, so the owner has three weeks of the read-only estimate to judge before it can move a target.
- **Acceptance criteria:**
  1. Accepting writes the key, and `computeTargets` returns the new calories.
  2. Declining writes nothing.
  3. The guardrail still fires below 70% of the estimate.
  4. A valid estimate whose window spans 14–20 days shows no prompt (DOM count 0); the same fixture extended to 21 days shows it (count 1).
- **Test plan:** new `test-calorie-checkin.js`. Sabotage: drop the 21-day span check, and criterion 4 must fail. **Risk:** a new stored key (approved, D5), and targets everywhere change. **Files:** `index.html`, `sw.js`, the test.
- **Status:** ready (after BL-17, and no sooner than 21 days after BL-17's merge) (owner yes 2026-11-08, D5). A run that picks it first checks BL-17's merge date on `origin/Branch-1`; if it's under 21 days, skip it as if it weren't ready.

### BL-28: Saved meals
- **Why:** MacroFactor and Cronometer offer saved meals (research §5). There's no equivalent here. "My Foods" (`custom-foods`, 35002) holds single items only.
- **Change:**
  - "Save as meal" on the current day's log, storing `{name, items[]}` under a new key, `saved-meals`.
  - Saved meals list inside My Foods. Tapping one adds all its items through `addFoodToLog` (37413).
- **Acceptance criteria:**
  1. Saving 3 items and re-adding the meal adds 3 entries with the same macros.
  2. Deleting a meal leaves the logged days untouched.
  3. *(Owner yes, 2026-11-08)* A JSON backup made with one saved meal, restored into an empty store, gives back the same `saved-meals` value.
- **Test plan:** new `test-saved-meals.js`. **Risk:** a new stored shape, and the backup/restore round-trip. **Files:** `index.html`, `sw.js`, the test.
- **Status:** done (v3.636, PR #220)

### BL-29: Import history from Strong or Hevy CSV
- **Why:** this is what lets someone with years of history switch (research #5).
- **Constraint:** history is keyed by program slot position (`exKey` 26990), so imported sets have no natural slot.
- **Change** (re-scoped to the owner's answer, D6, 2026-11-08: a **separate "Imported" archive** that feeds PRs and e1RM, never the program slots):
  - A parser for the CSV.
  - A review screen mapping names to `exerciseInfo`, with unmatched names listed.
  - Matched sets are written to a separate, namespaced archive (for example `imported:<exercise-slug>`), in the same `{date, sets}` entry shape the `ex:` logs use. **Nothing is written to any `ex:` slot key**, so progression, suggestions and the deload clock (which read slot logs) never see imported sets.
  - `readExCorpus` (41211 at v3.523) also reads the archive, labelled "Imported (Strong)" or "Imported (Hevy)", so `groupCorpusByExercise` (41684), `reconstructAllPRs` (41838) and the e1RM charts pick it up through the existing path. No parallel PR or chart code.
  - The archive is included in the JSON backup, and one "Remove imported history" action deletes every `imported:` key and nothing else.
- **Acceptance criteria:**
  1. A sample file maps known names, and lists unknown names without writing them.
  2. After an import, the count of `ex:` keys and their values are byte-identical to before.
  3. An imported set heavier than any logged set for the same exercise appears as a PR event from `reconstructAllPRs`, with the "Imported" label.
  4. "Remove imported history" leaves 0 `imported:` keys, and `reconstructAllPRs` returns the pre-import events.
- **Test plan:** `test-strong-hevy-import.js`. The fixture is a few rows cut from a real export if the owner has sent one (trimmed, with nothing personal beyond exercise names, dates and sets, since the repo is public). If none has arrived, the fixture follows the column headers documented by Strong's and Hevy's own help pages, cited in the test, and the PR says "not yet checked against a real export". Sabotage: write the matched sets to the slot key, and criterion 2 must fail.
- **Risk:** a new stored archive (approved, D6) and a new reader in `readExCorpus`, so every corpus consumer sees more entries. Guarded by `test-pr-timeline.js` and the corpus suites that extract `readExCorpus`; re-grep them. Strong's and Hevy's exact CSV formats are unverified.
- **Status:** done (v3.637, PR #221). The archive feeds only the PR/e1RM readers (readExCorpusWithImported), not readExCorpus, per D6. Formats unverified against a real export.

### BL-30: The per-muscle ledger on Today
- **Why:** seeing "Chest 6 / 10" before leaving the gym is the audit's §5 differentiator against Fitbod. It builds on BL-20.
- **Change:** a compact ledger strip on Today for the active program's trained muscles this week.
- **Acceptance criteria:** after logging 3 bench sets today, the strip updates without a reload.
- **Test plan:** extend `test-muscle-ledger.js`.
- **Risk:** Today is the owner's most-seen screen.
- **Tools:** `impeccable layout`, `dataviz`.
- **Summit note (summit 2026-11-07):** The summit recommends **no**: keep the ledger in Progress. Today keeps one answer per screen (design-vision §9; summit R8).
- **Status:** parked (owner no 2026-11-08, D3). The ledger stays in Progress (BL-20); Today keeps one answer per screen.

### BL-31: Weekly ±1-set rule per muscle, from your own performance
- **Why:** this is RP's core feature, at $34.99 a month (research §1). Here it's free and performance-driven [PEL][ROB24].
- **Change:** at week end, per muscle:
  - if every set hit its target reps at or below its RIR target, add 1 set next week, capped at +4 over the block;
  - if reps fell at the same load, remove 1 set.

  The state lives in `window.storage` under `muscle-volume-adj`. It applies render-time after `applyAccumulation`, only on the BL-01 allowlist.
- **Spec refresh 3 (written to the full format; the item had two criteria and no Files line):**
  - **Definitions.** Per muscle, from BL-20's `computeWeeklyMuscleSets` and its `EXERCISE_MUSCLES` primaries only (synergist credit never triggers a change):
    - *met:* every working set of the muscle's primary exercises last week reached the bottom of its rep range, and every set with a logged RPE was ≤ `10 − bottom of BL-10's RIR band` (strength tier: RPE ≤ 8). If no set had an RPE logged, the week **doesn't** count as met (no add on reps alone).
    - *fell:* for any primary exercise, the top set's reps at the same weight were lower than the week before.
    - Fell wins over met. Neither: no change.
  - **Applying.** `computeMuscleSetAdjust(corpus, weekStartKey, prevAdj, program)` (pure) returns the new map `{muscle: n}` with n clamped to −1…+4 over the block; the map resets to `{}` at the start of each block and in the deload week (`isDeloadWeek`, 14969). `applyMuscleSetAdjust(exercises, adj, program)` (pure) adds or removes n sets on that muscle's **first** primary exercise of the day, using `replaceSetCount` as `applyAccumulation` (26820) does, never below 1 set, and marks the row `muscleAdjusted: {n, reason}`. It returns the list unchanged when `volumeModifiersApply(program)` (26792, BL-01) is false.
  - **Showing the reason** (owner's condition): the row's sets text gets the same kind of suffix `accumulated: true` produces, e.g. "+1 set: every chest set hit its target at RPE 8 or less last week".
  - `renderWorkout` calls `applyMuscleSetAdjust` once, right after `applyAccumulation`; it can't be driven in jsdom, so that's a one-site call count.
- **Acceptance criteria** (real `computeMuscleSetAdjust`, `applyMuscleSetAdjust`, `applyAccumulation`, BL-20's tables, stub `window.storage`):
  1. A fixture week where every chest primary set met target with RPE ≤ 8 gives `{chest: 1}`, and the next week's strength d1 shows Bench Press with one more set than after `applyAccumulation` alone, with the reason text.
  2. A week where Bench's top set fell from 6 to 4 reps at 160 lb gives `{chest: −1}` (or one lower than before), never below 1 set on the row.
  3. Five met weeks in a block cap at +4; the deload week returns `{}` and the row is unchanged.
  4. A week with no RPE logged gives no add.
  5. `applyMuscleSetAdjust` on a `MEDICAL_STYLES` program, and on any program where `volumeModifiersApply` is false, returns the list byte-identical.
  6. Real-call count: `renderWorkout` (comments stripped) calls `applyMuscleSetAdjust(` exactly once, after `applyAccumulation(`.
- **Test plan:** new `test-muscle-set-autoreg.js`. Sabotage: drop the RPE condition, and criterion 4 fails; drop the clamp, and criterion 3 fails.
- **Files:** `index.html` (the two functions beside `applyAccumulation` 26820; the call in `renderWorkout`; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-muscle-set-autoreg.js` (new). Guards: `test-accumulation-accessory-add.js` and `test-volume-modifier-gate.js` (both extract `applyAccumulation`), `test-muscle-ledger.js` (BL-20), `test-program-cycle-start-backfill.js` (BL-33's block clock), and the suites that pin `renderWorkout` source (BL-10's list).
- **Risk:** this stacks with accumulation, deload and session-length trimming (`applySessionLengthLimit` may drop the adjusted row on a short day; that's acceptable and the test notes it). Adding a set changes no history key (sets are within one row).
- **Status:** done (v3.620, PR #199). Owner allowed `muscle-volume-adj` (2026-11-22). Windows follow the block clock (program-cycle-start), the map carries its block, overrides' rep ranges are judged, the strength tier's last set may be RPE 9, an all-miss session is a fall.

### BL-32: Readiness changes the session, not just the note
- **Why:** research #3: "the suggestion lands in the set chips". This builds on BL-09 and BL-21.
- **Change** (re-scoped to the owner's answer, D3, 2026-11-08: **a one-tap option, never automatic**):
  - When `computeReadiness` (47085 at v3.523) returns `caution` for today, the readiness note (`formatReadiness`, 47126) carries one "Make today easier" button. Nothing about the session changes until it's tapped.
  - Tapping stores today's date key in `window.storage` (for example `easier-day`). While that equals today, the day's RPE target from `rpeTargetFor` (27511) is capped at 8 at render time, so RPE-mode loads (`computeSuggestedSet`, 27967) follow it, and the badge says why: "Capped at RPE 8: you chose an easier day (<the readiness flags>)". Lower targets, such as BL-02's clinical caps and the deload week, stay as they are.
  - The choice lapses on its own the next day. An "Undo" on the same note clears it for today.
- **Acceptance criteria:**
  1. With `caution`, RPE mode, week 4 (RPE 9) and no tap: the badge shows RPE 9 and the note shows the button (count 1).
  2. After a real click on the button: the badge shows RPE 8 and the reason, and `window.storage` holds today's date key.
  3. With the stored key set to yesterday: RPE 9 again.
  4. With readiness `good` or `note`: no button (count 0).
  5. A clinical day already capped at 7 stays at 7 after the tap.
- **Test plan:** extend `test-readiness-hrv.js` (BL-21's suite), with the real `computeReadiness`, `formatReadiness`, `rpeTargetFor` and a stub `window.storage`. Sabotage: apply the cap whenever readiness is `caution`, without the stored key, and criterion 1 must fail.
- **Risk:** the readiness note's layout and Today's Priorities. Suggested loads change only on a day the owner taps the button. Guarded by `test-rpe-safety-caps.js` (clinical caps) and BL-21's suite.
- **Status:** done (v3.641, PR #225, 2026-11-23) (owner yes 2026-11-08, D3: one-tap "make today easier", not automatic).

### BL-33: Deload clock counts only weeks you actually trained (M-6, part 1)
- **Why:** `getMesocycleWeek` (14958) counts calendar weeks from `program-cycle-start` (14966: `Math.floor(daysSince/7) + 1`). A week off still advances the block toward the deload [BELL23].
- **Change:**
  - The week number is (the number of **completed** 7-day blocks since `program-cycle-start` that hold ≥ 2 session dates) + 1. The block in progress always counts as the current week, however many sessions it has so far.
  - A session date is a date in `activity-dates` (13972; "any day a set was logged", pruned at 730 days, which is far longer than any block). No new storage.
  - `isDeloadWeek` (14969) and the manual override (`manualDeloadEnabled`) are unchanged; they read the new number.
- **Acceptance criteria** (real `getMesocycleWeek` and `isDeloadWeek`, stub `window.storage`, fixed `getTodayKey`):
  1. Start Monday; blocks 1 and 2 have 3 session dates each; block 3 has none; block 4 has 2; today is in block 5 → week 4 (the old rule gives 5, a deload week), and `isDeloadWeek()` is false.
  2. A block with 1 session doesn't count.
  3. No `activity-dates` key: the result equals the old calendar rule for the first block (week 1) and never throws.
  4. With `manualDeloadEnabled` true, `isDeloadWeek()` is true regardless.
- **Test plan:** extend `test-program-cycle-start-backfill.js` (it extracts `getMesocycleWeek`). Sabotage: count every calendar block, and criterion 1 fails.
- **Files:** `index.html` (`getMesocycleWeek` 14958–14968, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-program-cycle-start-backfill.js`. Guards: `test-manual-deload-override.js` (extracts `getMesocycleWeek`; its fixtures have no `activity-dates`, so re-read them: if one expects week 5 from calendar days alone, it now needs session dates in its fixture, re-pinned with a dated note), and the nine suites that read `DELOAD_CYCLE_WEEKS` (BL-43's list plus `test-mesocycle-phase-tag.js`, `test-today-priorities.js`), which stub the week.
- **Risk:** the owner's current week number may jump on the day it ships (accepted).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. The rule is now defined precisely (completed blocks with ≥ 2 session dates, plus the block in progress; read from `activity-dates`), with real-invocation criteria; `test-manual-deload-override.js` is named as a likely re-pin. Scope unchanged.
- **Status:** done (v3.584, PR #160, stacked on #157–#159). Built ahead of slot 57; BL-20 waits on UX-05 (its fill is `var(--spot)`). test-manual-deload-override.js fixtures re-pinned with sessions.

### BL-34: e1RM uses logged RPE (M-4)
- **Why:** `estimated1RM` (27431) treats every set as taken to failure. 100×8 @ RPE 7 is about 10% under.
- **Change** (re-scoped to the owner's answer, D3, 2026-11-08: **RPE-mode load targets only; PR history and e1RM charts stay put**):
  - `buildPastSessions` (27660 at v3.523) also returns the top set's own logged `rpe` (an added field; nothing else changes shape).
  - `recentBestE1RM` (27525), which only feeds RPE mode's `rpeCtx.e1rm` (28938), uses e1RM = w × (1 + (reps + 10 − RPE)/30) when that RPE is logged (6–10), with the same 15-rep ceiling `loadForRpeTarget` (27456) enforces. Without a logged RPE it falls back to `estimated1RM`.
  - `estimated1RM` (27535) itself is **unchanged**, so `reconstructAllPRs`, the e1RM charts and every other caller (29171, 31634, 31901, 41603, 41765, 41857 at v3.523) give the same numbers as before.
- **Acceptance criteria:**
  1. `recentBestE1RM` over one session with a top set of 100×8 @ RPE 7 returns 137; the same set with no RPE returns 127.
  2. `estimated1RM(100, 8)` still returns 127.
  3. `reconstructAllPRs` over a fixture whose sets carry RPE returns the same events (dates, types and `e1rm` values) as before the change.
  4. In RPE mode, week 2 (RPE 8), a prior top set of 100×8 @ RPE 7 gives a suggested 8-rep load from the adjusted e1RM (137), not from 127.
- **Test plan:** new `test-rpe-adjusted-e1rm.js`, with the real `buildPastSessions`, `recentBestE1RM`, `estimated1RM`, `loadForRpeTarget` and `reconstructAllPRs`. Sabotage: put the RPE adjustment inside `estimated1RM`, and criterion 3 must fail.
- **Risk:** RPE-mode load targets rise for anyone who logs RPE below 10. Guarded by `test-rpe-safety-caps.js` (clinical caps still bound the target), `test-progress-badge-rpe-teal.js`, `test-pr-timeline.js` and `test-performance-delta-colours.js`.
- **Status:** done (v3.640, PR #224, stacked on #223/#222/#221). The double-progression step reads the plain figure ({plain: true}; rpeCtx.stepE1rm).

### BL-35: Replace Neck Bridges with a 4-way neck isometric (SAF-4)
- **Why:** Neck Bridges, "bridge onto the top of your head", unsupervised. They appear **6 times**: grappling d6 (`index.html` 11056) and five grappling day-count variants (21282, 21320, 21363, 21413, 21464). No trial supports either option for injury prevention [PRAC]. BL-05b fixes the cue in Phase 0; this item replaces the exercise.
- **Change:** rename every one of the 6 slots to "4-Way Neck Isometric (hand or band)", 4 directions × 15 s each at about 50% effort, with a new `exerciseInfo` entry in `content-exercises.js`. Old neck-bridge sets are **not moved** (owner, 2026-11-08, option (b)): the isometric logs under its own `:sub:<slug>` key with fresh history, and the old sets stay at the plain key, reachable through the substitute picker.
- **Spec gap found in the 2026-11-08 refresh (why this is `needs-owner` again):** the archive can't be done as written.
  - Exercise logs carry no exercise name: an entry is `{date, sets}` (`index.html` 28234), and the dated `workout:` record holds only check-box booleans (29237).
  - The slot key is `ex:grappling:<day>:<idx>` (`exKey`, 27027), with **no day-count segment**. The same key means different exercises in different variants: `d5` is Neck Bridges in the 4-day variant but the Rear Naked Choke / Armbar day in the base program.
  - So a `runMigrations()` step (`SCHEMA_VERSION` 8 at 7625) can't tell which stored logs were neck bridges. Moving every key at those positions would archive other exercises' history; moving none leaves the old sets under the new name (`readExCorpus` names history by the current slot).
- **Options for the owner:**
  - (a) Archive only the logs at the Neck Bridges position **of the day count selected at migration time**. Logs made under a different day count stay where they are and may show under the new name.
  - (b) Move nothing. The new isometric logs to its own variant key (the `:sub:<slug>` suffix `exKey` already uses for substitutes), so it starts with a fresh history and the old sets stay at the plain key, reachable by switching the slot back through the existing substitute picker (Neck Bridges stays in `EXERCISE_SUBS` as the alternative). No migration, no data-shape change.
- **Acceptance criteria (for either option):**
  1. All 6 slots (counted by walking `programs.grappling` and its `PROGRAM_DAY_COUNT_VARIANTS`) render the new name, and the real `buildDetailsHtml` renders its cues; no slot still names Neck Bridges.
  2. Each slot's index and `sets`-string shape (`4×15s`-style time prescription, `noWeight:true`) is fixed by the test.
  3. (a) A real `runMigrations()` run over a fixture with logs at the 4-day `d5` neck position **and** at the base `d5` RNC position archives only the one matching the stored day count. (b) The real `exKey` for the new slot differs from the old plain key, and a fixture log at the old key is still returned for Neck Bridges through the substitute path.
  4. `test-concise-cues.js`'s pin moves to 322 exercises (+1) and the matching cue total.
- **Test plan:** new `test-neck-isometric-swap.js`; for (a), a migration test in the same file.
- **Files:** `content-exercises.js` (new entry; 350 stays for history), `index.html` (11056, 21282, 21320, 21363, 21413, 21464; for (a) also `SCHEMA_VERSION` 7625 and `runMigrations` 9084; for (b) `EXERCISE_SUBS` 13709), `sw.js`, the test, `test-concise-cues.js` (pin), `test-configurable-training-days.js` (line 820 checks that Neck Bridges is **absent** from the grappling 6-day d7; it passes either way, but it should name the new exercise so the guard keeps its meaning).
- **Risk:** history is keyed by position, so the old neck-bridge log could show under the new name (option (a)'s residue). BL-04's Neck Bridges substitute becomes moot.
- **Alignment note (2026-11-07):** sequenced directly after Phase 0 (roadmap slot 8) once approved, not at the tail of Phase 4 (exercise-auditor B1).
- **Status:** done (v3.564, PR #140). Built to the owner's 2026-11-16 design: legacyName + legacySets on the 6 slots, isometric on its own :sub: key, swap-back on the plain key, parseExKey labels the plain key Neck Bridges.

### BL-36: Add a "Drop Landing" progression to the ACL-risk watersports days (SAF-5, part 2)
- **Why:** landing prerequisites come before depth jumps [PRAC]. Wakeboarding's own basis cites a 42% ACL-tear rate.
- **Change:**
  - Append `{name:'Drop Landing (stick it)', sets:'3×5', noWeight:true}` to the end of `WATERSPORTS_STYLES.wakeboarding.days.d1` (Depth Jump at `index.html` 12634) and `WATERSPORTS_STYLES.kiteAssisted.days.d2` (12701). Appending is safe for history on those day sets.
  - Add a `'Drop Landing (stick it)'` entry to `content-exercises.js` (category `jump`, so BL-01's jump rule never adds goal sets to it), with ≤ 24-word cues. `test-watersports-program.js` requires every exercise to resolve to a real library entry.
  - Optionally add it to `EXERCISE_MOVE` (13603) for its icon; without an entry it falls back like any unlisted exercise.
- **Acceptance criteria:**
  1. The last exercise of those two base days is Drop Landing; every earlier exercise's name, `sets` and index is unchanged.
  2. The real `buildDetailsHtml({name:'Drop Landing (stick it)'})` renders its cues.
  3. The 10 day-count variant days that also carry Depth Jump (wakeboarding 2/3/4/6/7-day d1; kite 2-day d3 and 3/4/6/7-day d2) are **unchanged** in this version (asserted, so the scope is explicit).
- **Test plan:** extend `test-watersports-program.js`. Update `test-concise-cues.js`'s pin (+1 exercise, + its cue count) and name it in the PR. Sabotage: drop the append, and criterion 1 must fail.
- **Files:** `index.html` (12634 area, 12701 area), `content-exercises.js` (new entry), `sw.js`, `test-watersports-program.js`, `test-concise-cues.js` (pin).
- **Risk:**
  - Sessions get about 4 minutes longer.
  - Appended slot indexes are not unique across day-count variants (`exKey` has no day-count segment), so a person who later switches day count may see another exercise's history at that index. That's existing behaviour for every appended slot, not new here.
- **Alignment note (2026-11-07):** the prerequisite *rule* now lives in BL-05's Depth Jump cue ("first 4 weeks: do Drop Landing 3×5 instead"), because an appended drill comes **after** the depth jumps, the wrong order for a prerequisite (exercise-auditor N5). This item only makes the drill loggable.
- **Spec refresh (2026-11-08):** owner decision D4 (2026-11-07) approved this item, so it's `ready` at roadmap slot 9. Added: the library entry, the `jump` category, the `Files:` re-pin and criterion 3. **Open for the owner, not blocking:** the item names only the base days, so people on another day count get the cue but no loggable drill. Covering the 10 variant days would be a follow-up item.
- **Status:** done (v3.563, PR #139)

### BL-37: Rebuild the low day-count variants (H-3)
- **Why:**
  - Measured on the real `PROGRAM_DAY_COUNT_VARIANTS` (16231) at v3.524, direct sets per week:
    - **Bodybuilding 3-day** (16586) is Push/Pull/Legs once through: chest 3, lats 3, hamstrings 2, glutes 0. Every muscle is trained 1×/wk.
    - **Bodybuilding 2-day** (16553): hamstrings 0, side delts 2.
    - **Bodybuilding 4-day** (16624): lats 3, upper back 3, rear delts 0.
    - **Powerlifting 3-day** (17116): squat, bench and deadlift each 1×/wk.
  - Hypertrophy needs about 10 or more sets per muscle per week [ACSM26]. The dose-response is steepest from low to moderate volume [PEL]. With few sessions, spreading volume across them adds volume [FREQ19]. Strength gains track frequency even after volume is accounted for [PEL].
  - The file's own comment above `PROGRAM_DAY_COUNT_VARIANTS` (16207–16230) says "every LOW day count below is full-body"; Bodybuilding 3-day isn't.
- **Change** (four variants; every other variant and every base program is untouched):
  - **Bodybuilding 3-day → Full Body A/B/C.** Training days stay `d1`, `d3` and `d5`; the rest days, plates and notes are unchanged. No supersets.

    | Day | `sub`, `duration` | Exercises (name, `sets`) |
    |---|---|---|
    | d1 | 'Full Body A', '~60 min' | Flat Bench Press 3×8-12; Squat 3×8-12; Lat Pulldown 4×10-12; Seated Leg Curl 3×10-12; Lateral Raise 3×12-20; DB Curl 3×10-15 |
    | d3 | 'Full Body B', '~65 min' | Romanian Deadlift 3×8-12; Incline DB Press 3×8-12; Cable Row 4×10-12; Bulgarian Split Squat 3×8-12/leg; Overhead Triceps Extension 3×10-15; DB Curl 3×10-15 |
    | d5 | 'Full Body C', '~60 min' | Leg Press 3×10-15; Pull-ups (or assisted) 4×6-12; Cable Fly 3×12-15; Lateral Raise 3×12-20; Triceps Pushdown 3×12-15; Calf Raise 3×10-15 |

    - Week: chest 9 (3×/wk), back 12 (lats and upper back, 3×), quads 9 (3×), hamstrings 6 (2×), side delts 6 (2×), biceps 6 (2×), triceps 6 (2×), calves 3. That meets H-3's targets.
    - Bulgarian Split Squat sits on d3, not d5, because `ACCUMULATION_ACCESSORY_POOL.bodybuilding.d5` (26868) appends Bulgarian Split Squat on peak weeks. The pool is keyed by `dayId`, so it applies to variant days too, and a day must not carry it twice. `d1`'s pool pick (Skull Crushers) doesn't duplicate anything on Full Body A.
    - `short`: 'Three full-body sessions, every muscle two or three times a week'.
    - `overview` (36 words): 'Three full-body sessions, A, B and C, so every major muscle is trained two or three times a week with 6 to 12 hard sets each. Still bodybuilding style: moderate-high reps and plenty of isolation work.'
  - **Bodybuilding 4-day (append only):**
    - d4 'Upper B' gains Lat Pulldown 3×10-12, then Face Pull 2×15-20. Duration '~65 min'.
    - d5 'Lower B' gains Seated Leg Curl 3×10-12. Duration '~60 min'.
    - Week: lats 6 (2×), rear delts 2, hamstrings 8 (2×).
  - **Bodybuilding 2-day (append only):** the audit gave no layout for 2-day, so this is the auditor's design within D4's approved scope. The owner can see it in the PR.
    - d1 'Full Body A' gains Seated Leg Curl 3×10-12. Duration '~65 min'.
    - d3 'Full Body B' gains Romanian Deadlift 3×8-12, then Lateral Raise 2×12-20. Duration '~70 min'.
    - Week: hamstrings 6 (2×), side delts 4 (2×).
  - **Powerlifting 3-day → one heavy lift plus one volume lift each day.** Slot 1 of each day is replaced; slots 0, 2 and 3 keep their name and `sets`.
    - d1 `sub` 'Squat Heavy + Bench Volume', '~60 min': Squat 5×5; **Bench Press 3×6** (was Pause Squat 3×3); Leg Press 3×8-10; Weighted Sit-up 3×12.
    - d3 `sub` 'Bench Heavy + Deadlift Volume', '~60 min': Bench Press 5×5; **Deadlift 3×3** (was Close-Grip Bench Press 3×5); Barbell Row 4×6-8; Triceps Pushdown 3×10-12.
    - d5 `sub` 'Deadlift Heavy + Squat Volume', '~65 min': Deadlift 5×3; **Squat 3×5** (was Deficit Deadlift 3×3); Romanian Deadlift 3×8; Hanging Leg Raise 3×10-12.
    - Each volume slot has its own history key, so it calibrates its own load rather than inheriting the heavy day's.
    - `short`: 'Three days: one lift heavy, one for volume, each lift twice a week'.
    - `overview` (41 words): 'Three days, each with one lift heavy and a second lift for volume, so squat, bench and deadlift each get two sessions a week. Keep the volume lift at about 70-75% of your heavy weight: fast reps, never a grind.'
  - **New library entry: `Seated Leg Curl`** (BL-38 and BL-39 reuse it; if one of them builds first, that item adds it and the others assert it exists):
    - In `content-exercises.js`, beside `'Leg Curl'` (line 258). Use the same `category` that `'Leg Curl'` has at build time (BL-59 may have moved it from `hinge` to `isolation-leg`). Three cues, each 24 words or fewer:
      - 'Line your knees up with the machine's pivot and lock the thigh pad down firmly.'
      - 'Curl to full bend, then lower slowly all the way to straight legs; the stretched position is what this version adds.'
      - 'Lean your chest slightly forward for a deeper hamstring stretch, keeping your hips on the seat.'
    - `EXERCISE_MOVE` (13630): `'Seated Leg Curl':'squat'`, the same icon as `'Leg Curl'` (13692).
    - `EXERCISE_SUBS` (13736): `'Seated Leg Curl': ['Leg Curl', 'Nordic Curl']`.
    - **Safety:** add `EXERCISE_REGION_OVERRIDE` (44107) `'Seated Leg Curl'` with the same regions as `'Leg Curl'` (`['Knee','Hip']`), and `EXERCISE_SUBSTITUTE_OVERRIDE` (44184) `'Seated Leg Curl': null`, as `'Leg Curl'` has. Without them, a resting knee isn't flagged.
    - `EXERCISE_MUSCLES` (BL-20): `p:['hamstrings']`.
    - Why a new name rather than a second "Leg Curl": seated beats lying for hamstring growth because of the stretched hip position [LEN], and the base Bodybuilding d5 (BL-38) already has a "Leg Curl".
  - **Migration** (owner D4: one migration per version). `SCHEMA_VERSION` (7632) goes up by one from whatever BL-52 shipped; expected 11 (BL-72 9, BL-52 10). The new `if(version < N)` block goes after the v8 comment (9409–9414) and before the final write (9416–9424), wrapped in `try{}catch(e){}` like its siblings.
    - **Scope:** only BL-52's variant-scoped keys for the four changed variants: Bodybuilding v2, v3 and v4 and Powerlifting v3. Build every key with BL-52's real key function (`exKeyForLocation`, 27144, with BL-52's variant field), never a hand-written string, so the block follows whatever shape BL-52 shipped. Base-program keys, legacy (pre-BL-52) keys and every other variant are never read or written.
    - **Expected names per day:** the new built-ins by index, plus the day's body-goal focus, custom and bonus exercises at their BL-72 stable keys (`slotIdOf`: `f-`, `c-` and `a-<slug>`).
      - Focus: the real `getBodyGoalFocusExercises` (32570) with the new day object. Read the profile from `'user-profile'` in its own `try`, as the v5 block does (9316–9320).
      - Custom: `getCustomExercises` (32559).
      - Accessory: `ACCUMULATION_ACCESSORY_POOL[program][dayId]` (26868).
    - **Rule per stored entry**, applied to plain and `:sub:` keys alike. Read the whole scope first, then write.
      1. No `n` (BL-51's name stamp) → stays. It can't be attributed.
      2. `n` equals the expected name at its own index → stays.
      3. Else, if a slot in the same variant expects `n` → move it there. Prefer the same day, then the first match in d1…d7 order. Move to the target's plain key, or to its stable key for a custom, focus or bonus name.
      4. Else → stays. BL-51's `entriesForExercise` ignores it for suggestions, and History lists it under `n`.
      - **Move mechanics:** append to the target, sort by date, then remove from the source.
        - If the target already holds an entry with the same date and the same `n`, the move already happened (a re-run after a crash): just remove it from the source.
        - Same date, different `n` → the entry stays, so `saveExSet`'s date lookup never sees two entries for one date.
      - After BL-72, nothing new lands at positions past the built-ins. Rule 3's stable-key targets only sweep strays: name-stamped custom, focus or bonus entries that BL-72 couldn't attribute (logged under another day count).
      - The block is idempotent: every moved entry lands where rule 2 keeps it.
    - **Substitute selections:** on each changed day, delete the `subSelectionKey` (27066, BL-52 shape) at every index whose authored name changed, using the frozen old layout below. A stale selection would otherwise swap the new exercise: `applyExerciseSubs` (27085) applies any stored name without checking it against `EXERCISE_SUBS`. The `:sub:` logs themselves are kept by the rule above.
    - **Frozen old layouts** (a literal in the block, because by then `PROGRAM_DAY_COUNT_VARIANTS` already holds the new ones):
      - BB v2: d1 [Flat Bench Press, Squat, Lat Pulldown, Lateral Raise]; d3 [Incline DB Press, Leg Press, Cable Row, DB Curl, Triceps Pushdown].
      - BB v3: d1 [Flat Bench Press, Overhead Press, Lateral Raise, Triceps Pushdown]; d3 [Lat Pulldown, Cable Row, DB Curl, Face Pull]; d5 [Squat, Leg Press, Leg Curl, Calf Raise].
      - BB v4: d4 [Incline DB Press, Cable Row, Lateral Raise, Triceps Pushdown]; d5 [Leg Press, Hip Thrust, Leg Extension, Calf Raise].
      - PL v3: d1 [Squat, Pause Squat, Leg Press, Weighted Sit-up]; d3 [Bench Press, Close-Grip Bench Press, Barbell Row, Triceps Pushdown]; d5 [Deadlift, Deficit Deadlift, Romanian Deadlift, Hanging Leg Raise].
    - **Not migrated, by design:**
      - Exercise overrides: `exOverrideKey` (46888) has no variant segment, and `applyExOverrides` (46914) already drops an override whose stored name no longer matches.
      - `workout:` check-box records and the current week's `weekCheckedKey` (26163): dated or weekly, not history.
    - **Prompt a backup export first,** as BL-52 does.
  - `WHATS_NEW` (7643, appended last): 'Stronger 2-, 3- and 4-day Bodybuilding plans, and a new 3-day Powerlifting week'. Bullets:
    - 'Bodybuilding 3-day is now three full-body sessions, so every muscle gets two or three workouts a week instead of one.'
    - 'Bodybuilding 2- and 4-day add hamstring, back and shoulder work at the end of some days.'
    - 'Powerlifting 3-day trains squat, bench and deadlift twice a week each: one heavy day, one lighter volume day.'
    - 'Your logged sets move with their exercise wherever the app can tell which exercise they were.'
- **Acceptance criteria** (real data and real functions via `testHelpers.js`):
  1. **Layouts:** for the four variants, each day's `(name, sets)` list deep-equals the tables above. Bodybuilding 1-, 6- and 7-day, Powerlifting 1-, 2-, 4-, 6- and 7-day, and every base program are byte-identical to a v3.524 JSON snapshot taken in the test.
  2. **Ledger:** using the real `EXERCISE_MUSCLES` (BL-20) and `parseSetCount` (26451) over the real variant days, direct primary sets and training days per week are at least:
     - BB 3-day: chest 9/3, back (lats ∪ upper back, each set counted once) 12/3, quads 9/3, hamstrings 6/2, side delts 6/2, biceps 6/2, triceps 6/2;
     - BB 4-day: lats 6/2, rear delts 2, hamstrings 8/2;
     - BB 2-day: hamstrings 6/2, side delts 4/2.
  3. **Frequency:** in PL 3-day, Squat, Bench Press and Deadlift each appear on exactly 2 training days.
  4. **Library:** the real `buildDetailsHtml({name:'Seated Leg Curl'})` (28531) renders its 3 cues. With Knee resting, `regionsForExercise('Seated Leg Curl', …)` contains `Knee`, and `suggestSubstitute` returns `null`, matching `Leg Curl`.
  5. **Migration** (real `runMigrations` over a fixture store using BL-52's key shapes and BL-51's `n`):
     - (a) an `n:'Squat'` entry at BB v3 d5 idx 0 moves to v3 d1 idx 1;
     - (b) an `n:'Overhead Press'` entry at v3 d1 idx 1 stays;
     - (c) an entry without `n` anywhere in scope is byte-identical afterwards;
     - (d) base keys (`ex:bodybuilding:d1:0`) and v6 keys are byte-identical;
     - (e) with `custom-ex:bodybuilding:d1 = [{name:'Dips'}]`, a stray `n:'Dips'` entry at v3 d1 idx 4 moves to the BL-72 stable key `…:d1:c-dips`;
     - (f) a selection `'DB Shoulder Press'` at v3 d1 idx 1 is deleted, while `'Incline DB Press'` at v3 d1 idx 0 (unchanged Flat Bench Press) is kept;
     - (g) a same-date, different-`n` collision leaves the entry in place;
     - (h) running the block twice (with `meta:schemaVersion` reset between runs) leaves an identical store;
     - (i) PL v3 `n:'Pause Squat'` entries stay at d1 idx 1, and `n:'Squat'` entries at d1 idx 0 stay.
  6. **End to end:** after migration, BL-51's real `entriesForExercise` on the v3 d1 idx 1 log returns only the moved Squat entries, so the real `computeSuggestedSet` (27970) bases the Squat row on Squat, never on Overhead Press.
- **Test plan:** new `test-low-day-variants.js`.
  - Criteria 1–4 run on the extracted constants. Criteria 5–6 run the real `runMigrations` in a vm sandbox with stubbed `window.storage`, the pattern `test-custom-exercise-style-scoping.js` uses (lines 32 and 104–110).
  - Sabotage 1: drop the `n` check (move unstamped entries too) → 5(c) fails.
  - Sabotage 2: skip rule 3 → 5(a) and 6 fail.
- **Files:**
  - `index.html`: 16553–16668 (BB 2-, 3- and 4-day), 17116–17153 (PL 3-day), 7632 (`SCHEMA_VERSION`), 9111–9425 (`runMigrations`), 13630 (`EXERCISE_MOVE`), 13736 (`EXERCISE_SUBS`), 44107 and 44184 (region and substitute overrides), `EXERCISE_MUSCLES` (BL-20), 7625 (`APP_VERSION`), 7643 (`WHATS_NEW`).
  - `content-exercises.js` (new entry), `sw.js` (`VERSION`), the new test.
  - **Re-pins:**
    - `test-concise-cues.js`: +1 exercise and +3 cues on whatever the pin is at build time (321/964 at v3.524);
    - `test-region-override.js`: the override key count (18 at v3.524) +1, and its sub/region key-equality case (line 154) gains the name;
    - BL-20's `test-muscle-ledger.js` coverage assertion (the new name needs an `EXERCISE_MUSCLES` entry);
    - BL-52's `test-variant-history-keys.js`, if it pins `SCHEMA_VERSION`.
  - **Guards (run them; expected unchanged):**
    - `test-configurable-training-days.js` (training-day counts, distinct overviews);
    - `test-concise-overviews.js` (222 variants, at most 45 words);
    - `test-exercise-substitution.js` (2 distinct alternates per `EXERCISE_SUBS` entry);
    - `test-accumulation-accessory-add.js`, `test-volume-modifier-gate.js`, `test-superset-all-programs-coverage.js`;
    - `test-custom-exercise-style-scoping.js`: it runs the real `runMigrations` without these globals, so the new block's `try` must swallow the missing references;
    - `test-import-backup-full-replace.js`.
- **Risk:**
  - A stored-data migration on the history store, limited to four variants' keys and to entries BL-51 stamped. Unstamped entries never move.
  - Sessions get longer on the 2-day (+10 min) and 4-day (+5–10 min) plans.
  - PL 3-day d5 is a heavy hinge day (Deadlift 5×3, then Romanian Deadlift 3×8, with Squat between them); the cues already cover bracing.
  - Exercise overrides on a changed index are dropped (existing name-guard), so the user re-applies them.
- **Tools:** `code-review` at high (migration on the history store).
- **Summit note (summit 2026-11-07):** Priority rises: BIZ-01's quick start may route a 3-day "gain" stranger to Bodybuilding 3-day, which the audit scores F (summit F5, R9).
- **Alignment note (2026-11-07, exercise-auditor B3):** summit R9's guard only covers quick-start "gain" with 3 days or fewer, so a stranger who picks the program by hand still lands on an F. BL-37 and BL-38 are now part of the **Phase 3 hard gate** before any public step (roadmap slots 74–75), unless the owner records an alternative, such as hiding the 2–4 day bodybuilding variants.
- **Spec refresh (2026-11-08, against v3.524):**
  - Re-grepped; written out in full: exact layouts, the library entry and its region safety, and the migration designed on BL-52's variant keys.
  - Found in the refresh:
    - `renderWorkout` keys custom, body-goal and bonus exercises by render index after the built-ins (28778, 28857), so a longer day moved their history. The owner approved BL-72 (2026-11-08) to fix that first.
    - A stored substitute selection applies to whatever now sits at its index (`applyExerciseSubs` 27085), so changed indexes clear theirs.
    - The audit's "Seated Leg Curl" didn't exist in the library.
- **Status:** ready (after BL-72, BL-52) (owner yes 2026-11-07, D4: before going public; one migration per version). Stays in the **Phase 3 hard gate**. It waits for BL-72 (stable keys for the custom, focus and bonus rows) and for BL-52's variant-scoped keys, because `exKey` (27054) has no day-count segment and its migration can't otherwise tell which stored logs belong to these variants (the same gap that sent BL-35 back to the owner). Re-grep every line number before building. *Original question:* "Rewrite the 2-, 3- and 4-day Bodybuilding and 3-day Powerlifting variants (slot changes; past logs on those variants need a migration)?"

### BL-38: Bodybuilding d6 becomes "Upper Detail", plus appends (H-4)
- **Why:**
  - The base Bodybuilding overview (9830) says "Every muscle is trained at least twice a week". By direct sets, chest (10 sets), quads (10), lats (4) and side delts (4) are each trained 1×/wk, and calves get 4 sets [FREQ19][PEL][ACSM26].
  - BL-12 fixes the copy first (slot 30). This item fixes the program.
- **Change** (base `programs.bodybuilding` only, 9829; the day-count variants are untouched):
  - **d6 rebuilt** (9895–9904). `label`, `plate` and `plateNum` unchanged; `sub` 'Upper Detail'; `duration` '~65 min'. Exercises in this order:
    - Incline DB Press 3×8-12
    - Lat Pulldown 3×10-12
    - Lateral Raise 4×12-20
    - Overhead Triceps Extension 3×10-12
    - Incline DB Curl 3×10-12
    - Standing Calf Raise 3×10-15
    - Incline Walk 20 min (`noWeight:true`)
  - **d4 append** (9856): a second 'Lateral Raise' entry, 2×15-20. Duration '~55 min'.
  - **d5 append** (9866): Seated Leg Curl 3×10-12, a lengthened-position curl [LEN]. Duration '~65 min'. It replaces the hamstring work d6 loses. The library entry comes from BL-37; if BL-38 builds first, add it exactly as BL-37 specifies.
  - **New library entry `Incline DB Curl`** (`content-exercises.js`, beside `'DB Curl'` at 234; `category:'arms'`):
    - Cues, each 24 words or fewer:
      - 'Set the bench at 45-60° and let your arms hang straight down behind your body.'
      - 'Curl without letting your elbows drift forward, then lower all the way to a full stretch every rep.'
      - 'Go lighter than your standing curl; the stretched start makes the bottom of each rep much harder.'
    - `EXERCISE_MOVE` `'Incline DB Curl':'curl'` (as `'DB Curl'`, 13696).
    - `EXERCISE_SUBS` `'Incline DB Curl': ['DB Curl', 'Cable Curl']`.
    - `EXERCISE_MUSCLES` `p:['biceps']`.
  - **Rewrite the code comment above d6** (9877–9894): it argues for d6's Cable Row and Romanian Deadlift, which this removes. The new comment gives the H-4 reasoning and this item's measured result.
  - **Overview** (9830, on top of BL-12's text): 'an arms-and-detail day' → 'an upper-body detail day'. BL-12's frequency sentence → 'Chest, back, shoulders and arms are trained twice a week; legs get one big session.' It stays at most 70 words and 3–5 sentences.
  - **Migration** (one version, one `SCHEMA_VERSION` step, expected 12 after BL-37's 11). Reuse BL-37's relocation helper and rules unchanged, with this scope and frozen old layout:
    - **Scope:** base Bodybuilding plain keys for d4, d5 and d6 only (`exKeyForLocation` with no variant).
    - **Old layout:**
      - d4 [Overhead Press, Lateral Raise, Rear Delt Fly, Cable Crunch, Hanging Leg Raise];
      - d5 [Squat, Romanian Deadlift, Leg Press, Leg Extension, Leg Curl, Calf Raise];
      - d6 [Cable Row, Romanian Deadlift, EZ Bar Curl, Rope Pushdown, Incline Walk].
    - **Results:**
      - `n:'Incline Walk'` at d6 idx 4 → d6 idx 6;
      - `n:'Romanian Deadlift'` at d6 idx 1 → d5 idx 1;
      - `n` Cable Row, EZ Bar Curl or Rope Pushdown → stay;
      - stray name-stamped custom, focus or bonus entries at the newly built-in indexes move to their BL-72 stable keys;
      - selections at d6 idx 0–6 are cleared where the name changed.
    - **Legacy (unstamped) entries never move.** They're the one case BL-37 doesn't have. Today BL-51 keeps unstamped entries for suggestions under the program's own day count, so legacy Cable Row sets at `ex:bodybuilding:d6:0` would feed the new Incline DB Press.
      - Fix it at read time, with no stored change: a constant `LEGACY_SLOT_NAMES` beside BL-51's `entriesForExercise`, mapping a plain slot key to the name its legacy entries belong to:
        - `ex:bodybuilding:d6:0`–`4` → the five old d6 names;
        - `ex:bodybuilding:d4:5`, `d5:6`, `d6:5` and `d6:6` → `null`. These were trailing custom, focus or bonus slots, so the owner of the entry is unknown.
      - Wherever BL-51 reads `e.n` (filtering and History labels), read `e.n ?? LEGACY_SLOT_NAMES[key]`. `undefined` keeps today's behaviour. `null` never matches a suggestion, and the entry is labelled by the slot as today.
      - BL-39 and BL-40 extend the same constant.
  - `WHATS_NEW`: 'Bodybuilding Day 6 is now an upper-body detail day'. Bullets:
    - 'Chest, back, shoulders and arms now get a second session each week.'
    - 'Extra side-delt sets on Day 4 and a seated leg curl on Day 5.'
    - 'Your old Day 6 sets stay in History under their own names.'
- **Acceptance criteria:**
  1. **Layout:** d6 deep-equals the list above. d4 and d5 equal their v3.524 lists plus the one appended entry each (every earlier `(name, sets)` and index unchanged). d1 and d2, and every Bodybuilding variant, are byte-identical to v3.524.
  2. **Ledger** (real `EXERCISE_MUSCLES` and `parseSetCount`, base week), direct sets/training days:
     - chest ≥10/2, lats ≥7/2, side delts ≥10/2, biceps ≥9/2, triceps ≥9/2, calves ≥7/2;
     - quads and hamstrings each on exactly 1 training day (d5), asserted so the copy below stays true.
     - **Correction to the old criterion:** H-4's layout doesn't train quads twice (d6 has no leg work), and hamstrings and upper back move from 2× to 1× because d6 loses its Romanian Deadlift and Cable Row. Frequency matters little once weekly volume is equal [FREQ19], so the layout is kept as approved and the copy says it honestly.
  3. **Overview:** the rendered overview contains 'twice a week' and 'legs get one big session', and no longer contains 'Every muscle is trained at least twice a week'.
  4. **Library:** the real `buildDetailsHtml` renders 3 cues for Incline DB Curl (and for Seated Leg Curl, if this item added it).
  5. **Migration** (real `runMigrations`, fixture store):
     - (a) and (b): the Incline Walk and Romanian Deadlift moves above;
     - (c) an unstamped entry at `ex:bodybuilding:d6:0` is byte-identical afterwards;
     - (d) variant keys are byte-identical;
     - (e) idempotent on a second run.
  6. **Read-time legacy rule:** with the default day count, an unstamped `ex:bodybuilding:d6:0` log gives the Incline DB Press row no "try adding weight" badge and no ghost load (real `buildProgressBadge` and `computeSuggestedSet` through `entriesForExercise`). An unstamped entry at `d4:5` gives the second Lateral Raise row nothing either.
- **Test plan:** new `test-bodybuilding-upper-detail.js`. Sabotage: remove `LEGACY_SLOT_NAMES['ex:bodybuilding:d6:0']` → criterion 6 fails.
- **Files:**
  - `index.html`: 9829–9910, 7632, the `runMigrations` block (after BL-37's), BL-51's `entriesForExercise` and its label reads, `EXERCISE_MOVE`, `EXERCISE_SUBS`, `EXERCISE_MUSCLES`, `APP_VERSION`, `WHATS_NEW`.
  - `content-exercises.js`, `sw.js`, the new test.
  - **Re-pins:**
    - `test-concise-cues.js` (+1 exercise, +3 cues; +2/+6 if Seated Leg Curl is added here);
    - `test-superset-all-programs-coverage.js` (line 77's anchor; it should stay identical, because no superTag is added, but confirm);
    - `test-concise-overviews.js` (`MUST_KEEP['programs.bodybuilding']`, whatever BL-12 left it as: keep /five-day/ and pin /legs get one big session/);
    - `test-muscle-ledger.js` (coverage);
    - BL-12's `test-copy-truth.js` (it pins the overview sentence this item replaces).
  - **Guards:**
    - `test-configurable-training-days.js` (line 90: `DAYS_PER_WEEK_ORIGINAL.bodybuilding` equals `programs.bodybuilding`);
    - `test-accumulation-accessory-add.js` (line 105: no pool pick duplicates its day: d4 DB Shoulder Press, d5 Bulgarian Split Squat, d6 Hammer Curl);
    - `test-program-overview.js`;
    - BL-51's `test-history-name-stamp.js`.
- **Risk:**
  - d6 goes from ~40 to ~65 min.
  - Hamstrings and upper back drop to 1×/wk, and quads stay at 1× (criterion 2).
  - A migration on base-program keys, limited to stamped entries.
  - The read-time map assumes unstamped base-key entries were logged on the 5-day default, the same assumption BL-51 makes.
- **Tools:** `code-review` at high (history and progression path).
- **Spec refresh (2026-11-08, against v3.524):**
  - Re-grepped and written out in full.
  - The "quads 2×/wk" criterion was wrong for H-4's own layout and is corrected (criterion 2).
  - Found in the refresh: "Incline DB Curl" wasn't in the library, and unstamped legacy entries on the replaced slots would feed the new exercises' suggestions under the default day count. That's fixed at read time, with no stored change.
- **Status:** ready (after BL-72, BL-52) (owner yes 2026-11-07, D4: before going public; one migration per version). Stays in the **Phase 3 hard gate**. Waits for BL-72 and BL-52 for the same reasons as BL-37, and builds after BL-37, whose relocation helper it reuses. *Original question:* "Replace Bodybuilding Day 6 with the 'Upper Detail' day (slot changes, needs a migration)?"

### BL-39: Append-only accessory volume: Strength & Size, Powerbuilding, Powerlifting (H-6, M-9)
- **Why:**
  - **Strength & Size** (9753), direct sets per week: chest 8, side delts 3, triceps 3, hamstrings 6 at 1×/wk.
  - **Powerbuilding** (10568): lats 3, side delts 3.
  - **Powerlifting** (10494): no rear-delt or upper-back isolation.
  - About 10+ sets per muscle for hypertrophy [ACSM26]. Lengthened-position choices (overhead triceps, seated leg curl) grow more [LEN].
- **Change** (append only, base programs only; every day-count variant is untouched):
  - **Strength & Size:**
    - d1 (9759–9764) + Lateral Raise 3×12-20; '~60 min'.
    - d4 (9784–9789) + Cable Fly 2×12-15, then Overhead Triceps Extension 3×10-12; '~65 min'.
    - d5 (9806–9810) + Seated Leg Curl 3×10-12; '~60 min'.
  - **Powerbuilding:**
    - d4 (10598–10602) + Pull-ups (or assisted) 3×6-10 (the library name; the audit wrote "Pull-ups"); '~60 min'.
    - d6 (10629–10634) + Incline DB Press 3×8-12, then Lateral Raise 3×15-20; '~55 min'.
  - **Powerlifting:** d5 (10531–10534) + Face Pull 3×15; '~55 min'.
  - Seated Leg Curl comes from BL-37. If this builds first, add it exactly as BL-37 specifies.
  - **Read-time guard (no stored change):** extend BL-38's `LEGACY_SLOT_NAMES` with `null` for each newly built-in index:
    - `ex:strength:d1:6`, `ex:strength:d4:6`, `ex:strength:d4:7`, `ex:strength:d5:5`;
    - `ex:powerbuilding:d4:5`, `ex:powerbuilding:d6:6`, `ex:powerbuilding:d6:7`;
    - `ex:powerlifting:d5:4`.
    - Until now those indexes held custom, body-goal or bonus exercises. `ex:strength:d1:6` is also the Strength 1-day variant's Triceps Pushdown, and the bonus Cable Fly on peak weeks (`ACCUMULATION_ACCESSORY_POOL.strength.d1`, 26868). Unstamped entries there must not feed the new exercises.
  - `WHATS_NEW`: 'More shoulder, chest, back and hamstring work in Strength & Size, Powerbuilding and Powerlifting'. Bullets:
    - 'A few exercises are added at the end of some days, about 5 minutes each.'
    - 'Nothing before them changes.'
- **Acceptance criteria:**
  1. **Layout:** on each of the 6 affected days, the appended entries are last, in the order above, with exactly those `sets`. Every earlier `(name, sets)` and its index is unchanged (snapshot), and so are the unaffected days and all variants. Counted by walking `programs`: 8 appended entries in total.
  2. **Ledger deltas** (real `EXERCISE_MUSCLES` and `parseSetCount`, before vs after; robust to BL-20's mapping):
     - Strength & Size: chest +2, side delts +3, triceps +3, hamstrings +3, with hamstrings on at least 2 training days; absolute chest ≥10 and hamstrings ≥9.
     - Powerbuilding: lats +3, chest +3, side delts +3.
     - Powerlifting: rear delts +3.
  3. **Suggestions:** with the default day count, the real `computeSuggestedSet` and `buildProgressBadge` (through `entriesForExercise`) give the new Strength d1 Lateral Raise row nothing from:
     - an unstamped Cable Fly log at `ex:strength:d1:6`;
     - an `n:'Cable Fly'` entry there.
  4. **No duplicates:** no `ACCUMULATION_ACCESSORY_POOL` pick duplicates an exercise now on its day.
- **Test plan:** new `test-accessory-appends.js`. Sabotage: drop `LEGACY_SLOT_NAMES['ex:strength:d1:6']` → criterion 3 (unstamped case) fails.
- **Files:**
  - `index.html`: 9753–9827, 10494–10552, 10568–10640, BL-38's `LEGACY_SLOT_NAMES`, `APP_VERSION` (7625), `WHATS_NEW` (7643).
  - `sw.js`, the new test.
  - **Re-pins:**
    - `test-superset-all-programs-coverage.js` (line 77): unchanged, since no superTag is added. Strength d4's Lateral Raise + Face Pull pair stays adjacent because the appends come after Face Pull.
    - `test-concise-cues.js`, only if Seated Leg Curl is added here.
  - **Guards:**
    - `test-accumulation-accessory-add.js` (line 105);
    - `test-configurable-training-days.js` (byte-identical `DAYS_PER_WEEK_ORIGINAL`);
    - `test-volume-modifier-gate.js` (these programs are in `VOLUME_MODIFIER_PROGRAMS`, so goal and accumulation sets apply to the appends too);
    - `test-lb-per-kg-consolidation.js` (it pins `parseEstimatedMinutes` on Back Squat only);
    - `test-muscle-ledger.js`.
- **Risk:**
  - About +5 min on each of the 6 days.
  - **History of custom, body-goal and bonus exercises:** BL-72 (built first) gives them stable keys, so these appends no longer move them.
  - Accumulation (+1–2 sets) also applies to the appends on peak weeks.
- **Migration (owner 2026-11-08: option (b)):** one `SCHEMA_VERSION` step (expected 13) runs BL-37's relocation helper, unchanged, over these 6 base days, so name-stamped sets move with their exercise. Unstamped sets never move.
  - **Scope:** the plain keys of strength d1, d4, d5; powerbuilding d4, d6; powerlifting d5.
  - **What it moves in practice:** name-stamped entries sitting at the newly built-in indexes (listed under the read-time guard) whose `n` isn't the appended exercise. Each goes to the slot or BL-72 stable key that expects its `n`.
  - **Dependency:** this needs BL-51's name stamps (`n`), and BL-37's helper.
  - **Added criterion 5:** with a fixture of an `n:'Cable Fly'` entry at `ex:strength:d1:6` and an unstamped one, the real `runMigrations` moves the first to `ex:strength:d1:a-cable-fly`, leaves the second byte-identical, and is a no-op on a second run.
- **Spec refresh (2026-11-08, against v3.524):**
  - Re-grepped.
  - Exact sets, durations and names (Pull-ups (or assisted), Seated Leg Curl).
  - Found in the refresh: appending is **not** fully history-safe here. The audit's rule missed the custom, body-goal and bonus slots that sit after the built-ins. Hence the read-time guard; the owner chose BL-72 plus option (b) on 2026-11-08.
- **Status:** ready (after BL-72; its migration step needs BL-51's name stamps and BL-37's helper) (owner yes 2026-11-07, D4: the appends; 2026-11-08: option (b)). Slot 84. *Original question:* "Append these accessories to your lifting programs (about +6 min on the affected days)?"

### BL-40: Hypertension isometrics and medical progression notes (M-7)
- **Why:**
  - **Hypertension:** isometric training ranked first for lowering resting blood pressure (about −8/−4 mmHg), and the wall squat was the top single exercise, in a network meta-analysis of 270 RCTs [BP23] (Edwards et al. 2023, BJSM 57:1317, doi 10.1136/bjsports-2022-106503).
  - **Osteoporosis:** supervised heavy resistance and impact training (5×5 at over 80–85% 1RM, twice a week for 8 months) was safe and raised spine and hip bone density in postmenopausal women with low bone mass [LIFT18] (Watson et al. 2018, JBMR 33:211, doi 10.1002/jbmr.3284).
  - **Achilles:** heavy slow resistance matched eccentric training for mid-portion Achilles tendinopathy at 12 and 52 weeks, with better compliance: 92% vs 78% [ACH15] (Beyer et al. 2015, AJSM 43:1704, doi 10.1177/0363546515584760).
  - The app's osteoporosis plan stays on bodyweight work and never names a path to load. Its own `editorNote` (`content-citations.js` 338) says so.
- **Change:**
  - **Hypertension d2, d5 and d6** (`MEDICAL_STYLES.hypertension`, 11454; d2 11465–11473, d5 11485–11493, d6 11494–11500): append `{name:'Wall Squat (isometric)', sets:'4×2 min (rest 1-2 min)', noWeight:true}` as the last exercise of each, so it runs three times a week, the trials' dose (owner 2026-11-08, option (b); Edwards et al. 2023). Durations: d2 and d5 '~30 min' → '~40 min'; d6 '~20 min' → '~30 min'.
  - **New library entry** `'Wall Squat (isometric)'` in `content-exercises.js`:
    - `category:'core'`: a static hold. It isn't a warm-up or compound pattern, so it gets no ramp and no accumulation, matching BL-59's rule for holds.
    - Cues, each 24 words or fewer:
      - 'Back flat on the wall, slide down until your knees bend about 90°, or stay higher if that is too hard.'
      - 'Breathe throughout; no breath-holding. The last 30 seconds should feel hard, never strained.'
      - 'Stop for chest pain, dizziness or a headache. If you can't hold 2 minutes, slide higher rather than stopping early.'
    - `EXERCISE_MOVE` `'Wall Squat (isometric)':'squat'`.
    - **Safety:** `EXERCISE_REGION_OVERRIDE` `['Knee','Hip']` and `EXERCISE_SUBSTITUTE_OVERRIDE` `null`. With `core` alone, a resting knee wouldn't be flagged.
  - **Text** (`USER_TEXT`, 11217; rendered by `buildBasisHtml`, 11360):
    - hypertension `basis` (11298) + ' Isometric holds such as the wall squat lowered resting blood pressure the most in a 2023 analysis of 270 trials. This plan uses them three times a week, as those trials did.'
    - osteoporosis `basis` (11302) + ' A 2018 trial (LIFTMOR) found closely supervised heavy lifting, 5 sets of 5 at about 80-85% of maximum, was safe and raised spine and hip bone density in women with low bone mass.'
    - osteoporosis `limits` (11303) + ' Heavier lifting can come later, but only with a physio or trained coach supervising; don't add load on your own.'
    - rehabAchilles `basis` (11318) + ' A 2015 trial found heavy slow calf raises (3 seconds up, 3 down, 3 times a week, building from 15 reps toward 6 as the weight rises) worked as well as heel drops, and people stuck with them better. Ask your PT whether that suits you.'
    - Update the comment at 11355–11356 that names the longest `limits` strings: osteoporosis becomes the longest.
  - **Sources** (`content-citations.js` `STYLE_SOURCES`; each `cites` stays at most 3, the rule `test-learn-rework.js` checks at line 31):
    - hypertension (324) + `{text:'Edwards et al. · Br J Sports Med, 2023', doi:'10.1136/bjsports-2022-106503'}`;
    - osteoporosis (338) + `{text:'Watson et al. · J Bone Miner Res, 2018', doi:'10.1002/jbmr.3284'}`;
    - rehabAchilles (394) + `{text:'Beyer et al. · Am J Sports Med, 2015', doi:'10.1177/0363546515584760'}`.
  - **No auto-progression:** BL-01's gate (`VOLUME_MODIFIER_PROGRAMS`) and BL-02's clinical caps already exclude medical styles. Nothing here adds load.
  - **Read-time guard:** extend `LEGACY_SLOT_NAMES` with `null` for `'ex:medical:hypertension:d2:3'`, `'…:d5:3'` and `'…:d6:2'`. Those indexes held only custom exercises until now.
  - **Migration (owner 2026-11-08: option (b)):** one `SCHEMA_VERSION` step (expected 14) runs BL-37's relocation helper over hypertension d2, d5 and d6 (plain medical-style keys), so name-stamped sets at those three indexes move to their custom exercise's BL-72 stable key. Unstamped sets never move. It needs BL-51's name stamps.
  - `WHATS_NEW`: 'Hypertension plan: a wall-squat hold, and clearer next steps for bone and Achilles plans'. Bullets:
    - 'A 4 × 2-minute wall squat ends Days 2, 5 and 6. Breathe throughout.'
    - 'The osteoporosis and Achilles plans now explain the supervised next step and what it's based on.'
- **Acceptance criteria:**
  1. **Layout:** the wall squat is the last exercise on hypertension d2, d5 and d6 (3 occurrences, counted by walking the style). Every earlier `(name, sets)` and index on those days is unchanged, and every other `MEDICAL_STYLES` day is byte-identical to v3.524.
  2. **Real render:**
     - `renderProgramSource()` (11341), with `activeProgram='medical'` and each of the three styles, renders the new sentences.
     - The osteoporosis limits text sits in the never-collapsed `.program-limits`; the basis sentences sit inside the collapsed `.program-basis`.
     - The rendered text contains no "cure" or "treat" wording.
  3. **Library:**
     - The real `buildDetailsHtml({name:'Wall Squat (isometric)'})` renders 3 cues, one containing 'no breath-holding'.
     - With Knee resting, the real region lookup flags it and `suggestSubstitute` returns `null`.
  4. **Gates:** for every goal and weeks 1–4, the real `applyGoalVolume`, `applyAccumulation` and `applyAccumulationAccessory` leave the wall squat at '4×2 min (rest 1-2 min)'. Only deload changes it.
  5. **Sources:** the research-sources view lists the three new cites with their DOIs.
- **Test plan:**
  - New `test-medical-progression-notes.js` (jsdom for criterion 2; extracted constants for the rest).
  - Sabotage 1: remove the region override → criterion 3 fails.
  - Sabotage 2: drop the limits sentence → criterion 2 fails.
- **Files:**
  - `index.html`: 11298–11319, 11355–11356, 11465–11500, `EXERCISE_MOVE` (13630), 44107, 44184, `LEGACY_SLOT_NAMES`, `APP_VERSION`, `WHATS_NEW`.
  - `content-exercises.js`, `content-citations.js` (324, 338, 394), `sw.js`, the new test.
  - **Re-pins:**
    - `test-concise-cues.js` (+1 exercise, +3 cues; add /no breath-holding/ to its `MUST_KEEP`);
    - `test-region-override.js` (key count +1, plus the key-equality case);
    - `test-research-sources-view.js` and `test-learn-rework.js`, if either pins cite counts.
  - **Guards:**
    - `test-volume-modifier-gate.js` (walks every `MEDICAL_STYLES` day × goal × week);
    - `test-rpe-safety-caps.js` (hypertension);
    - `test-concise-day-notes.js` (d5's note is unchanged);
    - `test-concise-overviews.js` (the hypertension overview is unchanged);
    - `test-citation-audit.js`.
- **Risk:**
  - A clinical plan's content and clinical copy change. **The cue, the three `USER_TEXT` sentences and the wall squat itself are on the clinician's review list before listing** (BIZ-15, D9(e)).
  - Isometric holds raise blood pressure during the hold. The trial populations were mostly unmedicated or controlled hypertension, so the existing clearance text in `limits` ("Get clearance before starting") stays first.
  - Rest timer: before BL-14 (slot 25), '4×2 min' reads as a 2-rep strength set (`getRepRangeTier`, 27811) and gets 240 s. After BL-14 it falls to the `core` default of 90 s, inside the 1–2 min the text gives.
  - Three sessions a week of isometric holds is the trial dose; the existing clearance text still comes first.
- **Owner (2026-11-08):** dose option (b), three times a week on d2, d5 and d6; history option (b), the relocation step above.
- **Spec refresh (2026-11-08, against v3.524):**
  - Re-grepped.
  - Exact text, the library entry and its region safety, sources with checked DOIs, and the gate criterion.
  - Found in the refresh: no "Wall Squat" existed in the library, and a `core` hold would not flag a resting knee.
- **Status:** ready (after BL-72; its migration step needs BL-51's name stamps and BL-37's helper) (owner yes 2026-11-07, D4: the appends; 2026-11-08: dose (b), history (b)). Slot 85. Its clinical text is also in scope for the clinician's review before listing (BIZ-15, D9(e)). *Original question:* "Add an isometric wall-squat block to the hypertension plan, and supervised-progression notes to the osteoporosis and Achilles plans?"

---

## Added in the alignment round (2026-11-07)

### BL-50: The AI prompts know the clinical style (SAF-9)
- **Why:** Cross-Metric Insights must answer PUSH, MAINTAIN or DELOAD (`index.html` ~42583). Both that prompt and the coach chat (~42670) receive only "Active program: Medically Modified", never the style (prenatal, ACL, hypertension) or its tolerance rule. So it can tell a prenatal or ACL user to PUSH (program-audit.md, Alignment addendum, SAF-9).
- **Change (prompt text only):**
  - Both prompts include `MEDICAL_STYLES[activeMedicalStyle].label` when `activeProgram === 'medical'`.
  - For medical styles, the insights prompt limits the verdict to MAINTAIN or DELOAD and adds "check with your care team". The coach chat's system text says the same.
  - **Leave `output_config.effort`, `max_tokens` and the rest of the payload untouched** (CLAUDE.md fragile area).
- **Acceptance criteria:**
  1. With `activeProgram='medical'` and the hypertension style, the real `generateCrossMetricInsights` call (with `fetch` stubbed at the network boundary) sends a prompt containing the hypertension style's label and "MAINTAIN or DELOAD", and doesn't offer PUSH.
  2. With the strength program, the prompt text is byte-identical to today's (a before/after snapshot).
  3. The coach chat payload for a medical style contains the style label and "care team".
  4. `test-ai-cross-metric-effort-fix.js` passes unchanged: `effort:'medium'`, `max_tokens:5000`, one `fetch` per call.
- **Test plan:** new `test-ai-clinical-context.js`, with `fetch` stubbed as in `test-ai-cross-metric-effort-fix.js`. Sabotage: drop the style label, and criterion 1 must fail.
- **Files:** `index.html` (~42536–42680), `sw.js`, the test.
- **Risk:** the AI path is a CLAUDE.md fragile area ("fixed, unverified against the live API"). Only the prompt strings change. Must land before any public step and before hosted AI (BIZ-14).
- **Tools:** `Skill: claude-api` (prompt wording only); `security-review` (it touches `fetch`).
- **Status:** done (v3.634, PR #218)

## Added in the spec refresh (2026-11-08): the builder's PR #63 flags

The builder's "Flagged, not fixed" notes on PR #63 (BL-01, v3.518), as small items. The RPE-ramp flag folded into BL-02 (its criterion 9) rather than becoming an item. Roadmap slots: BL-65 at 13a and BL-66 at 13b (after BL-07, so the coach's wording covers both BL-01 and BL-07); BL-67 runs outside the loop.

### BL-65: The coach's volume line matches the program gate (BL-01 follow-up)
- **Why:** builder flag, PR #63 (v3.518). `buildCoachChatContext` (`index.html` 42873) builds its volume line (43030–43040; the three literals at 43034, 43036 and 43038) from the goal alone. With goal "gain" on any of the 21 gated programs it tells Claude "the app is adding one set per exercise to their sessions", which has been false since BL-01; with goal "performance" it says compounds are capped at 3 sets, also false there. A coach told the app adds volume may advise against extra work the person actually needs, or explain a set count they don't see.
- **Change:**
  - Move the line into one pure helper, `goalVolumeContextLine(goal, program)`, beside `goalVolumeAdjustment` (26698). `buildCoachChatContext` calls it once.
  - When `!volumeModifiersApply(program)` (26789) and the goal is gain, lean bulk or performance: "Training volume: this program keeps its written set counts; the app doesn't add or cap sets by goal here. Don't assume extra goal volume."
  - On the four lifting programs and custom programs the text is unchanged, except that the performance line says what BL-07 made true: compounds in the hypertrophy rep range are capped at 3 working sets; heavy (≤ 5-rep) work and powerlifting and powerbuilding keep their sets.
  - The lose/recomp line is unchanged. Nothing else in the payload changes (CLAUDE.md fragile area: no `fetch`, `max_tokens` or `effort` change).
- **Acceptance criteria** (real invocations of the helper):
  1. `goalVolumeContextLine('gain','oly')`, `('gain','medical')` and `('performance','climbing')` contain "keeps its written set counts" and not "adding one set".
  2. `goalVolumeContextLine('gain','strength')` is byte-identical to v3.518's hypertrophy line (copied into the test as the snapshot), and so is a custom program key's.
  3. `('performance','strength')` mentions the hypertrophy-range cap and that heavy work keeps its sets.
  4. `('lose', <any program>)` equals v3.518's lose/recomp line; `('maintain','strength')` is `''`.
  5. `buildCoachChatContext` makes exactly 1 real `goalVolumeContextLine(` call, passing `activeProgram`, and contains no "adding one set" literal of its own (comments stripped).
- **Test plan:** extend `test-coach-chat-context.js`. It extracts `coachChatApiMessages` and `sendCoachChatMessage` today, not `buildCoachChatContext`, so add `extractFunction(src, 'buildCoachChatContext')` for criterion 5 and run the helper with `goalVolumeAdjustment`, `volumeModifiersApply`, `VOLUME_MODIFIER_PROGRAMS` and `isCustomProgramKey` (14786) in its chunks. Sabotage: drop the gate check, and criterion 1 must fail.
- **Files:** `index.html` (26698 area for the helper; 43030–43040), `sw.js`, `test-coach-chat-context.js`. No suite extracts `buildCoachChatContext` at v3.527, so nothing needs re-pinning.
- **Risk:** the AI path is a CLAUDE.md fragile area; only the prompt string changes. Guarded by `test-ai-cross-metric-effort-fix.js` and `test-coach-chat-context.js`.
- **Tools:** `Skill: claude-api` (prompt wording only).
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the test's missing extract named. Scope unchanged.
- **Status:** done (v3.542, PR #117). Powerlifting/Powerbuilding with the performance goal get their own no-cap line (review). Recorded in PR #118 (PR #117 merged before its record commit).

### BL-66: The phase tag stops saying "Accumulation" where no block sets are added (BL-01 follow-up)
- **Why:** builder flag, PR #63 (v3.518), foreseen in BL-01's Risk line. `mesocyclePhaseTag` (`index.html` 26811) labels weeks 1–4 "Week N of 5 · Accumulation" on every program. Its own comment says it names a phase only when `applyAccumulation` really implements it (26797–26810), and since BL-01 `applyAccumulation` does nothing on the 21 gated programs. The tag now makes the claim the comment forbids.
- **Change:**
  - `mesocyclePhaseTag(cyclePos, inDeloadWeek, program)`: outside a deload week, when `!volumeModifiersApply(program)`, the text is "Week N of 5" with no phase word. Deload weeks keep "· Deload" everywhere (deload still runs on every program).
  - The one call site, `renderWorkout` (28858), passes `activeProgram`.
- **Acceptance criteria** (real `mesocyclePhaseTag` with the real `volumeModifiersApply`, `VOLUME_MODIFIER_PROGRAMS`, `isCustomProgramKey`, `DELOAD_CYCLE_WEEKS`):
  1. `(3, false, 'medical')` → text `Week 3 of 5`, class `mesocycle-phase-tag`.
  2. `(3, false, 'strength')` and a custom program key → `Week 3 of 5 · Accumulation` (unchanged).
  3. `(5, true, 'medical')` → `Week 5 of 5 · Deload`, class `mesocycle-phase-tag deload` (unchanged).
  4. Every program in `Object.keys(programs)` outside the allowlist gets no "Accumulation" in weeks 1–4 (iterate; assert 21).
  5. `renderWorkout` makes exactly 1 real `mesocyclePhaseTag(` call, and it passes `activeProgram`.
- **Test plan:** extend `test-mesocycle-phase-tag.js`. Sabotage: drop the program check, and criteria 1 and 4 must fail.
- **Files:** `index.html` (26797–26815, 28858), `sw.js`, `test-mesocycle-phase-tag.js`. **Re-pins:**
  - `test-mesocycle-phase-tag.js` itself: its `tagFor` helper (line 21) calls `mesocyclePhaseTag(cyclePos, inDeloadWeek)` with two arguments, and its chunks (13–16) hold only `DELOAD_CYCLE_WEEKS` and the function. With a missing program the new rule drops "Accumulation", so its week-1 and week-3 cases (24–34) fail. Pass `'strength'` from `tagFor`, and add `VOLUME_MODIFIER_PROGRAMS`, `volumeModifiersApply` and `isCustomProgramKey` to the chunks.
  - `test-today-priorities.js` line 66 asserts the literal call `mesocyclePhaseTag(cyclePos, inDeloadWeek)`, which the new third argument breaks; update it to the three-argument form. Its line 63 pins the Deload template literal, so keep `Week ${cyclePos} of ${DELOAD_CYCLE_WEEKS} · Deload` written as is.
  - Name both in the PR.
- **Risk:** the day header. Guarded by `test-mesocycle-phase-tag.js`, `test-session-actions.js`, `test-up-next.js` and `test-today-priorities.js`.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the `test-mesocycle-phase-tag.js` re-pin found (its own fixtures call with two arguments). Scope unchanged.
- **Status:** done (v3.543, PR #118).

### BL-67: Guard: no exercise substitute crosses the jump category (BL-01 follow-up)
- **Why:** builder flag, PR #63 (v3.518). BL-01's jump rule in `applyGoalVolume` (`index.html` 26682–26684) reads `exerciseInfo[ex.name]` for the **authored** name, because goal volume runs (28647) before `applyExerciseSubs` (28720). If a slot's substitute had a different category, a jump substituted into a squat slot could take a goal set, and a squat substituted into a jump slot would lose one. At v3.518 **no `EXERCISE_SUBS` pair crosses the jump boundary** (checked with the real tables: 0 pairs), so nothing is wrong today. This item makes sure it stays that way, rather than moving the modifiers after substitution (a wider change with no current benefit).
- **Change:** test only. One data-integrity case in `test-exercise-substitution.js`, which already checks `EXERCISE_SUBS`: for every original and each of its alternatives, `(category === 'jump')` must be equal on both sides, using the real `exerciseInfo`. The failure message says what to do: either drop the pair, or move the jump check after substitution (`ex.__originalName` tells the two apart).
- **Acceptance criteria:**
  1. The new case passes at the current tables, and asserts that it compared at least 1 pair (so an empty table can't pass it).
  2. Sabotage: add a temporary `'Box Jump': ['Back Squat']` entry to the extracted table in the test, and the case fails naming that pair.
- **Test plan:** as above.
- **Files:** `test-exercise-substitution.js` only. No `index.html` or `sw.js` change and no version bump, so it runs **outside the build loop** (like TOOL-01): any planning or tooling PR may carry it.
- **Risk:** none to the app.
- **Status:** ready (outside the loop)

## Added from the exercise-consistency audit (2026-11-08)

The exercise-auditor's 18 items (PR #68), folded in by the project-manager on 2026-11-08. The evidence for each is in `planning/exercise-consistency-audit.md` (finding IDs S-x, D-x, C-x); source keys are there and in `planning/program-audit.md`. The auditor wrote them against v3.517. **Here every line number is re-grepped against `index.html` v3.518** (`origin/Branch-1` a502c29; BL-02 not yet merged), and every `Files:` line names the existing suites that extract or pin what the item touches. Those suites were found by grepping the 200 `test-*.js` files for each touched function or literal and reading their assertions. All 200 passed, and `check.sh` passed, at v3.518 before this fold-in.

**Fold-in changes to the auditor's text** (each also noted in its item as "Fold-in (2026-11-08)"):
- **BL-51** is marked `needs-owner`. It adds a field (`n`) to every new log entry, and this file's rule is that anything changing the owner's stored data shape asks first. It's additive like `distance` and `note` (no migration, no `SCHEMA_VERSION` bump), and the recommendation is yes. Its slot (9a) is right after Phase 0, so it builds the moment it's approved.
- **BL-48:** there's no `deloaded` marker to add. The "(deload)" suffix on the duration line (28704) already keys off `inDeloadWeek`.
- **BL-55:** the Analysis distance card (45650) also calls `isDistanceExercise`, so it must pass the sets string too.
- **BL-62:** the prenatal position fix rewrites the existing first cue instead of adding a fourth, so `test-concise-cues.js`'s exact cue count (964) holds. The Sandbag Lunges change covers all 7 occurrences, including the Hyrox day-count variants.
- **BL-63:** no existing suite tests `applySessionLengthLimit` (`test-session-actions.js` is CSS and layout only). Criterion 4 becomes a new real-function case. `test-lb-per-kg-consolidation.js` pins Back Squat 3×5 at 109 kcal through `parseEstimatedMinutes`, so it needs re-pinning.
- **BL-64** stays its own version rather than merging into BL-25 (one item, one version). Both edit Front Lever Hold (cx:171), so whichever builds second re-reads that entry.
- **BL-57:** `getDefaultRestSeconds` gains a dependency on `EXERCISE_MOVE`. Seven suites extract the real function, so each needs the constant in its chunks, or the read must be guarded with `typeof`.

### BL-51: New log entries record the exercise name, and suggestions ignore another exercise's entries (S-1, D-2, part 1)
- **Why:**
  - History keys are positional (`exKey`, `index.html` 27027). Day-count variants reuse `d1…d7` and the slot indexes, and yoga styles share `ex:yoga:` keys (`getExerciseLocationIndex` 27112 says so).
  - Measured by the auditor: strength 54/120, bodybuilding 81/94 and powerbuilding 47/112 variant slots read a different exercise's log at the same key. Yoga has 40/72 cross-style collisions.
  - Example: bodybuilding 6-day d5 slot 0 Incline DB Press reads Squat history, and suggests "try adding weight" from the squat load.
  - Entries store only `{date, sets}` (`normalizeExEntry` 27170, `saveExSet` 28308), so nothing can tell them apart today.
- **Change** (no migration, no key change):
  - `saveExSet` (28308) adds `n: <exercise name>` to each **new** entry: the slot's current `ex.name`, or the substitute's name for `:sub:` keys. The same additive rule as `distance` and `note` (28333–28340).
  - `normalizeExEntry` (27170) keeps `n` when present.
  - One helper, `entriesForExercise(log, name)`. It keeps entries with `n === name`. It keeps legacy entries (no `n`) **only when** `daysPerWeekPref == null` (25964, the program's own default) and, for yoga, `activeYogaStyle === 'flow'` (15810). Legacy entries anywhere else are ambiguous, so suggestions leave them out.
  - Callers: the `getExLog` (27175) reads that feed `buildPastSessions` (27567), `priorSetForSlot` (27836), `computeSuggestedSet` (27849), `buildProgressBadge` (27779), the heads-up (14553), the fit check (27610), `renderWorkout` (28722), and the `priorMax` PR check inside `saveExSet` (28316–28322).
  - History and Analysis still show every entry (no data hidden), labelled by `n` when present.
- **Acceptance criteria:**
  1. With a stored `ex:bodybuilding:d5:0` log of Squat entries (no `n`) and day count 6 active, the Incline DB Press row shows no "try adding weight" badge and no ghost load.
  2. With the default day count, the same legacy log feeds the Squat row exactly as today.
  3. A new set logged on that row writes an entry with `n:'Incline DB Press'`, and the next render uses it.
  4. A pre-existing entry with `n:'Squat'` at that key is ignored on the Incline row under any day count.
  5. The History view still lists every entry (count unchanged).
  6. A new set's stored `sets[i]` object is byte-identical to v3.518's (only the entry gains `n`).
- **Test plan:** new `test-history-name-stamp.js`. Use the real `saveExSet`, `normalizeExEntry`, `getExLog`, `entriesForExercise`, `buildPastSessions`, `buildProgressBadge` and `computeSuggestedSet`, with stubbed storage. No existing suite extracts the real `saveExSet`, so this is its first test. Sabotage: make `entriesForExercise` return the whole log, and criterion 1 must fail.
- **Files:**
  - `index.html`: 27170, 27175, 27567, 27779–27936, 28308–28345, the call sites 14553, 27610 and 28722.
  - `sw.js`, the new test.
  - **Guards (expected unchanged; run them and re-pin only if one breaks):**
    - `test-cross-program-history.js` and `test-cross-program-sets.js` (`priorSetForSlot`);
    - `test-next-set-recommendation.js` and `test-set-chips.js`;
    - `test-exercise-substitution.js`;
    - `test-import-backup-full-replace.js` (must round-trip `n`);
    - `test-configurable-training-days.js` (`daysPerWeekPref`);
    - the seven `wireSetsBlock` suites that stub `saveExSet` (`test-auto-check-sets.js`, `test-set-next-button.js`, `test-partial-set-reactions.js`, `test-fallback-entry-consolidation.js`, `test-backdating-rest-timer-suppression.js`, `test-superset-rest-timer-suppression.js`, `test-superset-shared-sets-block-wiring.js`).
- **Risk:** the progression path everywhere. The suites above guard it.
- **Tools:** `code-review` at high (progression path).
- **Fold-in (2026-11-08):** line numbers moved to v3.518. Status changed from ready to needs-owner, because a stored data shape changes. The `saveExSet` PR check and the byte-identical set criterion (6) were added.
- **Status:** done (v3.535, PR #110). Beyond the spec (review): legacy entries also count on any authored layout; the PR check skips only entries stamped as another exercise; Same as Last, the fallback, the swap summary and the drop, warm-up and skip writers are covered. Earlier: ready (owner yes 2026-11-08: "51 a"). Slot 9a, before BL-08.

### BL-52: Variant- and style-scoped history keys, with a migration (S-1, D-2, part 2)
- **Why:**
  - BL-51 stops the wrong suggestions, but legacy logs under a variant stay ambiguous.
  - `parseExKey` (40977) resolves combat, cycling and watersports keys against the default style days, not the active variant.
  - Only a key change fixes the labels for good.
- **Change:**
  - Variant days write `ex:<program>[:<style>]:v<N>:<dayId>:<idx>` when `daysPerWeekPref` selects a variant. Yoga gains a style segment (`ex:yoga:<style>:…`).
  - `exKey` (27027), `subSelectionKey` (27040), `parseExKey` and `exKeyForLocation` (27117) learn both shapes.
  - A `SCHEMA_VERSION` (7632; 8 at v3.524, 9 after BL-72, so expected 10) bump, with a `runMigrations()` (9084) step that **copies nothing it can't attribute**:
    - entries with `n` move to the key whose slot holds that name;
    - legacy entries stay where they are.
- **Acceptance criteria:**
  1. Migrating a store with `n`-stamped entries for two day counts produces two keys, each matching its slot's name.
  2. Legacy entries are byte-identical after migration.
  3. `parseExKey` labels a v6 combat key with the v6 day's exercise.
- **Test plan:** new `test-variant-history-keys.js`, with the real `runMigrations` over a fixture store. Sabotage: drop the `n` check, and criterion 2 must fail.
- **Files:** `index.html` (7632, 9084, 27027–27045, 27117, 40977), `sw.js`, the test. **Re-pins:** `test-custom-exercise-style-scoping.js`, `test-import-backup-full-replace.js` and `test-whats-new.js` read `SCHEMA_VERSION` or `runMigrations`. `test-cross-program-history.js` and `test-watersports-program.js` call the key functions.
- **Risk:** a stored-data migration on the history store. A backup export is prompted first. Needs BL-51 shipped and some weeks of `n`-stamped data to be worth it.
- **Fold-in (2026-11-08):** placed before BL-37 (slot 73a), so the variant rebuild's own migration can attribute entries by name.
- **Hold (owner, 2026-11-23):** wait until about 2026-12-01 (three weeks of BL-51 stamps) before building; BL-37 and BL-38 wait with it.
- **Owner's answers (2026-11-30, builder session; the hold lifted with "Go"):** built-in rows only (custom, focus and bonus rows keep their name keys); Flow keeps yoga's shared keys and the other styles get their own; an automatic in-app copy before the move (`migration-backup-v11`, a new stored key) rather than an export prompt.
- **Status:** shipped in v3.709 (PR #319), awaiting merge.
  - **Spec refresh (built):** `SCHEMA_VERSION` 11 (BL-88 took 10). Keys are `ex:<program>[:<style>]:v<N>:<dayId>:<idx>` for numeric slots on a day-count variant, `ex:yoga:<style>:…` for yoga outside Flow, and `exercise-sub:<program>:v<N>:…` for a variant slot's swap. New: `dayCountVariantFor`, `exStyleOf`, `exKeyBase`, `variantLayoutsFor`, `variantSlotHolds`, `variantTargetKey`, `migrateVariantKeysV11`, `finishVariantKeysMove` (run from init after the v9 move; the stamp holds at 10 until it succeeds).
  - **Attribution:** a stamped entry stays if its own (authored, or Flow) slot holds its name. Otherwise it moves to the one other layout holding it, or, when several do, to the layout the lifter is on now if that's among them. Otherwise it stays. Stored swaps move by the same rule. A date already at the destination stays on its source. Unstamped entries never move.
  - **Kept as before (flagged):** a plain key is still labelled by today's layout in `parseExKey`, so pre-BL-51 unstamped history keeps its label. Under a day count, a built-in row no longer sees its plain key's unstamped entries (it didn't use them before either: `legacyEntriesUnambiguous`).
  - **Checked in Chromium:** a v3.708 profile on strength at 1 day/week reloads on v3.709 with the stamped Romanian Deadlift on `ex:strength:v1:d1:3`, the authored Lat Pulldown and an unstamped entry left on `ex:strength:d1:3`, the backup written, and schema 11.

### BL-53: Medical history reaches History, PRs and volume; the watersports fallback key (D-1, D-12)
- **Why:**
  - `parseExKey('ex:medical:hypertension:d2:0')` returns `null`. At v3.518, `parseExKey` (40977) has combat, cycling and watersports branches but no medical one. So every medical, prenatal, postpartum and rehab log is missing from PRs, `groupCorpusByExercise` (41524), weekly volume and the weekly-RPE readiness input, including the signals BL-02's clinical gate relies on.
  - `exKeyForLocation` (27117) has combat, cycling and medical branches but no watersports one. The cross-program warm-up fallback therefore builds `ex:watersports:d1:0`, which is never written.
- **Change:**
  - Add a `medical` branch to `parseExKey` that mirrors the combat one, using `MEDICAL_STYLES[style].days` (11366), with the label `${programs.medical.label} (${styleDef.label}) · ${dayDef.label}`.
  - Add a `watersports` branch to `exKeyForLocation`.
- **Acceptance criteria:**
  1. `parseExKey('ex:medical:hypertension:d2:0').exDef.name === 'Seated Cable Row'`.
  2. `readExCorpus` (41051) with one medical key returns 1 entry.
  3. `exKeyForLocation({program:'watersports', style:'surfing', dayId:'d1', idx:0}) === 'ex:watersports:surfing:d1:0'`.
  4. Combat, cycling, watersports and plain keys parse exactly as before (table test).
- **Test plan:** new `test-parse-ex-key-styles.js`, with real functions. Sabotage: remove the medical branch, and criterion 1 fails.
- **Files:** `index.html` (40977–41050, 27117–27122), `sw.js`, the test. **Guards (no re-pin expected):** `test-pr-timeline.js`, `test-pr-timeline-class-naming.js`, `test-fetch-day-statuses.js`, `test-watersports-program.js` (its line 336 parses a watersports key) and `test-cross-program-history.js` (the only suite that extracts `exKeyForLocation`).
- **Risk:** medical users will now see their logs in the PR and volume views. That's intended, and the What's New line says so.
- **Fold-in (2026-11-08):** line numbers moved to v3.518. Both gaps re-confirmed in the source.
- **Status:** done (v3.536, PR #111). parseExKey's style branches consolidated into one lazy table. Criterion 1's example key moved: Seated Cable Row is `hypertension:d2:2` at v3.535.

### BL-77: A set logged with 0 reps is a miss, not a made lift (pulled forward from BL-42)
- **Why:**
  - Found while specifying BL-42, at v3.528. A set saved with a weight and 0 reps is treated as a made lift, so a missed lift at a new weight shows up as a PR. The set sheet allows 0 reps (`stepSetSheet` 31320, `Math.max(0, …)`). The readers that count it are:
    - `topSetOf` (27227): it takes the heaviest set whatever its reps. It feeds `buildPastSessions` (27682), the badge's `priorTop` (28937), today's top set (29186, 31915), the exercise sheet's e1RM line (31649, 31691), the Analysis first/latest comparison (41773–41775), `reconstructAllPRs` (41869) and the progress-delta reader (45087–45091).
    - `saveExSet` (28459): its `priorMax` loop (28468–28474) counts the set, and `isPR` (28529) is `w > priorMax` with no reps check.
    - `maxWeightEver` (27557; read at 41778, "best ever").
  - `estimated1RM` already returns `null` for `reps <= 0` (27552), so the e1RM is safe. Everything else in the list above isn't.
  - Owner, 2026-11-09, on PR #99: "pull the PR fix forward". It ships early, independent of BL-42.
- **Change** (read-time only; nothing stored changes):
  1. `topSetOf` skips sets with `reps === 0`. A set with `reps == null` (weight-only logging) keeps today's behaviour.
  2. `saveExSet`: the `priorMax` loop skips `reps === 0` sets, and `isPR` also requires `r !== 0`.
  3. `maxWeightEver` skips `reps === 0` sets.
  4. `reconstructAllPRs` and every other `topSetOf` caller follow through the helper, with no edits of their own.
  5. The What's New line: "A set logged with 0 reps now counts as a miss: it no longer shows as a PR or your best lift."
- **Acceptance criteria** (real invocations of the extracted functions):
  1. `topSetOf({sets:[{weight:210,reps:0},{weight:200,reps:2}]})` returns the 200×2 set.
  2. `topSetOf({sets:[{weight:210,reps:null}]})` still returns the 210 set, and `topSetOf({sets:[{weight:210,reps:0}]})` returns `null`.
  3. Real `reconstructAllPRs` (stubbed `readExCorpus`) over one exercise with 200×2 and then a newer 210×0 records no event for the 210. With the newer entry at 210×1, it records a weight PR.
  4. Real `saveExSet` (stubbed storage, not backdating) over a stored 200×2: logging 210×0 returns `isPR:false`, and logging 205×1 returns `isPR:true`. The stored 210×0 set is byte-identical to what v3.528 writes.
  5. Real `maxWeightEver` over [200×2, 210×0] returns 200.
  6. Real `buildPastSessions` over an entry [210×0, 200×2] gives a top set of 200×2. That means `analyzeProgressionSignal` reads the made lift, not the miss.
- **Test plan:** new `test-zero-rep-miss.js`, with the real `topSetOf`, `maxWeightEver`, `saveExSet`, `reconstructAllPRs`, `groupCorpusByExercise`, `estimated1RM`, `buildPastSessions` and `normalizeExEntry`. Sabotage:
  - remove the skip in `topSetOf`, and criteria 1, 3 and 6 fail;
  - remove the `isPR` check, and criterion 4 fails.
- **Files:**
  - `index.html`: `topSetOf` 27227–27233, `maxWeightEver` 27557–27563, `saveExSet` 28468–28474 and 28529, `APP_VERSION` 7625, `WHATS_NEW` 7643.
  - `sw.js` and the test.
  - **Guards** (grep at v3.528 found no fixture with a 0-rep set, so no re-pin is expected; re-pin only if one breaks, and name it in the PR):
    - the five `topSetOf` suites: `test-app-2-0.js`, `test-open-screen-2-0.js`, `test-performance-delta-colours.js`, `test-pr-timeline-class-naming.js`, `test-pr-timeline.js`;
    - the six `reconstructAllPRs` suites (those, plus `test-audit-fixes.js` and `test-history-2-0.js`);
    - `maxWeightEver`: `test-app-2-0.js` and `test-performance-delta-colours.js`;
    - the nine `saveExSet` suites (seven stub it; `test-accumulation-accessory-add.js` and `test-fetch-day-statuses.js` reference it);
    - the seven `wireSetsBlock` suites that stub `buildPastSessions`.
- **Risk:** any 0-rep set already logged stops counting in History, PRs and Analysis. A PR built on a miss disappears. Stored data is untouched, and the What's New line says so. Placed at slot 9c, after BL-53, so that BL-08's all-set rule (slot 10) never reads a miss as a top set.
- **Tools:** `code-review` at high (PR history).
- **Status:** done (v3.537, PR #112). Beyond the spec (review, high): `sessionTopOf` keeps an all-miss session readable as a failed session for the signal, clinical cap, warm-up ramp and Analysis; `isMissedSet` is the one rule. Earlier: ready (owner yes 2026-11-09). Slot 9c.

### BL-78: The bib's week and Today's week say the same thing
- **Why:** found while rendering MKT-23 (2026-11-24, v3.645). For the same session, the bib's event band reads `WK 9` while Today's header reads `Week 4 of 5 · Accumulation`. Both numbers are right, but they count different things:
  - the bib uses the program week (`share.bib.week`, set in `finishSheetModel` ~32574 and drawn in `drawBibCard` ~33003);
  - Today uses the week inside the 5-week block (`cycleWeekOf`, 28952; `mesocyclePhaseTag`, 28971).
  
  To someone looking at their own bib, it reads as a mistake. This is flagged from §10 of `slogan.md`; it was not fixed there.
- **Owner's question:** which week does the bib show?
  - **(a)** the block week, as Today does: `WK 4/5`.
  - **(b)** keep the program week, `WK 9`, and add the same count to Today's header, so both places show it.
- **Change (a, as the owner picked):** a read-time change to one label. No stored data changes. `finishSheetModel` passes `cycleWeekOf(week)` plus `DELOAD_CYCLE_WEEKS`, and `drawBibCard` draws `WK n/5`.
- **Acceptance criteria:**
  1. The real `finishSheetModel` for a week-9 fixture gives a bib week that matches what the real `mesocyclePhaseTag` shows for the same day, under the chosen meaning.
  2. The event band still fits its 734 px of text room with the longest program label (measure it with the real `drawBibCard` in Chromium, as `tools/design/slogan/render.js` does).
  3. Weeks 1, 5 (deload) and 6 are covered.
- **Test plan:** extend the bib test (MKT-16's suite). Sabotage: restore the raw `week`, and criterion 1 fails.
- **Files:** `index.html` (~32574, ~33003), `sw.js`, the bib test.
- **Status:** done (v3.650, PR #245, 2026-11-24). Band floor 22 px (Chromium: 629 of 676 px for the longest bib label); a cut keeps the week whole. **Owner's answer (2026-11-24): (a)**, the block week on the bib, `WK n/5`, to match Today. Option (b) is not built.

### BL-54: One exercise, one name in History, PRs and the warm-up fallback (D-3)
- **Why:** the same lift under two names splits grouping:

  | Name | Other name |
  |---|---|
  | Squat (68 slots) | Back Squat (17) |
  | Bench Press (58) | Flat Bench Press (7) |
  | Seated Cable Row (49) | Cable Row (19); bodybuilding uses both (d2 9857, d6 9908) |
  | Farmer's Carry (51) | Farmers Carry (Heavy) (9) |
  | Standing Calf Raise (17) | Calf Raise (40) |

  Switching between the Olympic or Hyrox program and Strength & Size loses "last time", the warm-up basis and a single PR line.
- **Change:**
  - `EXERCISE_CANONICAL = {'Back Squat':'Squat', 'Flat Bench Press':'Bench Press', 'Cable Row':'Seated Cable Row', 'Farmers Carry (Heavy)':"Farmer's Carry", 'Calf Raise':'Standing Calf Raise'}` and `canonicalExName(n)`.
  - Used **only** in `groupCorpusByExercise` (41696) and `getExerciseLocationIndex` (27127).
  - Slot names, cues, `EXERCISE_SUBS` (13746), keys and logs are unchanged.
- **Acceptance criteria:**
  1. A corpus with one Back Squat entry (oly) and one Squat entry (strength) gives one group named "Squat", with 2 entries and both day labels.
  2. The cross-program warm-up fallback for strength d2 Squat finds an oly Back Squat log.
  3. Without aliased names, the output is identical to today.
- **Test plan:** extend `test-cross-program-history.js` and `test-pr-timeline.js` with real functions. Sabotage: empty the map.
- **Files:** `index.html` (41696, 27127, the new const beside `EXERCISE_SUBS` 13746), `sw.js`, `test-cross-program-history.js`, `test-pr-timeline.js`, `test-pr-timeline-class-naming.js` (re-pin below). **Re-pin likely:** `test-pr-timeline-class-naming.js:87` asserts `/Back Squat/` in the rendered PR row, and its fixture's only exercise is Back Squat, so the row will now read "Squat". `test-pr-timeline.js` uses Back Squat in two programs; it asserts dates and weights, not names, so it's expected to pass. **Re-pin (chunks):** four suites run the real functions and will throw on the new names unless `EXERCISE_CANONICAL` and `canonicalExName` join their chunks: `test-cross-program-history.js` (`buildChunks`, line 27), `test-watersports-program.js` (362), `test-pr-timeline.js` (33) and `test-pr-timeline-class-naming.js` (67). Name each in the PR. `test-app-2-0.js` (200) and `test-performance-delta-colours.js` (21) stub `groupCorpusByExercise`, so they're unaffected; run them anyway.
- **Risk:** PR timelines merge. A heavier Back Squat PR from the Olympic program now counts for Squat, which is right for the same bar.
- **Fold-in (2026-11-08):** line numbers moved to v3.518; the re-pin was found. Placed after MKT-06a (slot 19a), so the Year in Lifting deadline isn't pushed back; MKT-06b gets the merged names.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines and slot counts re-grepped; `test-watersports-program.js` added to the suites to run. Scope unchanged.
- **Status:** done (v3.549, PR #124). Flagged: Farmer's Carry group mixes yd, s and (Hyrox) m; live PR badge stays per slot; EXERCISE_SUBS still offers alias swaps; BALANCE_LIFTS keeps its own aliases; the per-row history sheet is per slot.

### BL-55: Cardio rows show a distance field only when distance is the measure, and it never blocks a finished set (D-5)
- **Why:**
  - `isDistanceExercise` (32741) is "category is cardio". The real-set check inside `wireSetsBlock` (`hasRequiredDistance`, 32201; `isRealSet`, 32202) requires a distance. So the rest timer and the gym-mode offer never fire on Burpees (29 slots), Battle Ropes (39), Wall Balls (13), Burpee Broad Jumps (9), Agility Ladder, every Jump Rope drill (82) and the jump-rope warm-up (105) until a distance is typed.
  - At least 147 cardio slots prescribe no distance at all.
- **Change:**
  - `isDistanceExercise(exName, setsStr)` is true when the exercise's category is `cardio` (today's rule, kept as a gate) **and** either the prescription contains a distance unit (`\d\s*(m|yd|km|mi)\b`) or the name matches `/Run|Jog|Ride|Spin|Swim|Walk|Row|SkiErg|Sled|Strides|Repeats/`.
  - *Spec refresh 2:* the cardio gate is spelled out because the name pattern alone matches Barbell Row, Seated Cable Row, Upright Row and Farmer's Walk, which would grow a distance field. The title ("Cardio rows…") already scoped it to cardio.
  - All three callers pass the sets string: `renderWorkout` 28915, `wireSetsBlock` 32028, and the Analysis weekly-distance card (`computeWeeklyCardio`, 45907; `exDef.sets`).
  - `hasRequiredDistance` is dropped from `isRealSet` (32200–32202): reps or minutes alone complete a cardio set. The distance stays optional and is still saved.
  - **Not changed, by design:** `checkAllSetsCompleteAndAutoCheck` (31993; the rule at 32006) still asks for a distance before it ticks the whole exercise off, whenever the row renders a distance field. With the new predicate that's only rows where distance is the measure (`400m Repeats`, runs), so a run logged with time only rests and counts as a set, but isn't ticked done until a distance is typed. Burpees and ropes lose the field, so they tick off on reps. Changing the tick rule is a separate item if the owner wants it.
- **Acceptance criteria:**
  1. Burpees `4×10`: no distance input renders. Logging reps starts the rest timer (`startRestTimer` stub called once).
  2. `400m Repeats`: the distance input renders, and logging the time alone starts the timer.
  3. `Easy Run 25-30 min` keeps its distance field and pace display.
  4. The real `computeWeeklyCardio` (stubbed `readExCorpus`) gives the same metres as v3.527 for a corpus of Easy Run, 400m Repeats and Rowing entries with distances.
  5. Real `isDistanceExercise` over every slot of `programs`: no non-cardio exercise returns true (sweep; asserts Barbell Row false), and every slot whose sets contain a distance unit returns true.
- **Test plan:** new `test-cardio-distance-gate.js`, with the real `wireSetsBlock` and `isDistanceExercise` in jsdom. Sabotage: restore the old predicate, and criterion 1 fails.
- **Files:** `index.html` (32741–32744, 28915, 32028, 32196–32203, 45907), `sw.js`, the test. **Guards:** `test-partial-set-reactions.js` (lines 147–170: distance alone must still not fire, and distance plus reps must fire; both stay true) and the six other `wireSetsBlock` suites (they stub `isDistanceExercise = ()=> false`, so the new argument is harmless). `test-exercise-logger.js` asserts the Up Next logger hides distance on a lift, so run it.
- **Risk:** the pace and distance display and the cardio Analysis card. The suites above guard it.
- **Fold-in (2026-11-08):** line numbers moved to v3.518. The third caller (45650) was added.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the cardio gate made explicit; the auto-tick rule noted as unchanged; criteria 4–5 made real invocations. `test-partial-set-reactions.js` 147–170 re-read: both cases still hold. Scope unchanged.
- **Status:** done (v3.544, PR #119). Beyond the spec (review): saved distances are kept on rows without the box; the weekly trend counts every cardio distance; a distance-only edit does not restart the timer; wider names and units. Open for the owner: should the exercise tick-off stop waiting for a distance?

### BL-56: `noWeight` on moves that never take load, and load on the ones that do (D-4)
- **Why:**
  - At least 98 slots of pure bodyweight moves show a weight field. Examples:
    - Core d1 (`index.html` 10077–10080): Bird Dog, Dead Bug, Side Plank and McGill Curl-up;
    - the Bodyweight program (10132): Glute Bridge, Bodyweight Squat, Jump Squat, Push-up to Plank and Bicycle Crunch;
    - Jump Rope Bodyweight Squat (15 slots) and Single-Leg Bound (12).
  - The Bodyweight program's push, pull and leg moves show one too, against its "no equipment" overview.
  - A weight is required before the set counts (`hasRequiredWeight`, 32200), so the rest timer doesn't start.
  - 17 exercises are `noWeight` in some slots and not in others.
  - Wall Balls (a loaded ball) and Sled Pull are `noWeight`, while Sled Push isn't.
- **Change** (slot field only; keys and logs unchanged):
  - Add `noWeight:true` to every slot of Bird Dog, Dead Bug, Side Plank, McGill Curl-up, Glute Bridge (Bodyweight program), Bodyweight Squat, Jump Squat, Push-up to Plank, Bicycle Crunch and Single-Leg Bound.
  - In the **Bodyweight** program and its variants, add it to Push-up, Pike, Decline Push-up, Triceps Dip, Inverted Row, Chin-up, Pull-ups (or assisted), Nordic Curl, Bulgarian Split Squat and Calf Raise.
  - Remove `noWeight` from Wall Balls and Sled Pull.
  - **Calisthenics** keeps load fields on Dip, Pull-up and Muscle-up (weighted calisthenics is normal).
- **Acceptance criteria:**
  1. A real walk of every slot: none of the listed exercises in the listed programs lacks `noWeight`.
  2. The real `wireSetsBlock` on a row built from the real Bodyweight d1 Push-up slot (its `noWeight` read from `programs`, not hand-written) with no `.ex-weight` input: reps alone start the rest timer (`startRestTimer` stub called once).
  3. The real `buildExerciseHistoryHtml` over a stubbed log with an old weighted Push-up entry still prints the weight.
  4. Sled Push, Sled Pull and Wall Balls agree: none is `noWeight` in any slot (sweep).
- **Test plan:** new `test-noweight-consistency.js` (a slot sweep over `programs` plus the variant tables, and one real `wireSetsBlock` case). Sabotage: drop one slot's flag.
- **Files:** `index.html` (program data: `core` 10071, `bodyweight` 10132, and every other program carrying the listed names; the day-count variants from 16241, notably `bodyweight` 17861 and `core` 18389; the `*_STYLES` tables), `sw.js`, the test. **Guards:** `test-partial-set-reactions.js:136` (reps alone finish a `noWeight` set), `test-configurable-training-days.js` and `test-volume-modifier-gate.js` (both walk the program data).
- **Risk:** an owner who logs weighted push-ups in the Bodyweight program loses the field there. That's the owner's call. Placed before BL-11 (slot 26a), because BL-11's rep progression applies to rows without a weight.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; criteria 2–4 made real invocations (criterion 4 makes the Sled/Wall Balls change checkable). `test-partial-set-reactions.js:136` is still the reps-alone `noWeight` case. Scope unchanged.
- **Status:** done (v3.559, PR #134).

### BL-57: The rest parser reads trailing multipliers, per-side mobility and swim repeats correctly (D-6, D-11; after BL-14)
- **Why:**
  - `getRepRangeTier` (27821) reads the first number after `×`, while `parseSetCount` (26461) already understands "N reps ×M". With the real `getDefaultRestSeconds` (27832):
    - 61 slots (`5 breaths ×3`, `6 reps ×3`, `3-5 min ×3`: yoga Flow and Hot, and all Tai Chi) get **240 s**;
    - about 100 slots of `2×5/side` mobility and technique drills (Hip CARs ×31, Shoulder CARs, World's Greatest Stretch, Pilates Saw, grappling passes, takedowns and submission drills) get 240 s;
    - Single-Leg Bound gets 90 s at `3×6/leg` but 240 s at `3×5/leg`;
    - `8×100m` swim gets 60 s, against its own cue's 15–30 s.
  - BL-14 (slot 25) fixes unit suffixes (`6×2min`, `6×40yd`). It doesn't fix trailing multipliers, per-side drills or swim repeats.
- **Change** (inside `getRepRangeTier` / `getDefaultRestSeconds`, on top of BL-14's unit branch):
  1. A trailing multiplier (`/^\d+(-\d+)?\s*(reps?|breaths?|min)[^×]*×\s*\d+\s*$/`) → tier `null`; rest 30 s for breaths and forms, 60 s otherwise.
  2. Category `core` or `shoulder` with `noWeight`, or a name in the mobility set (`EXERCISE_MOVE[name] === 'mobility'`, 13640; 27 names map to `'mobility'` at v3.527) → never the strength tier; rest 45 s.
  3. Category `jump` → 90 s fixed (120 s for Depth Jump and Trap Bar Jump Squat).
  4. Swim repeats (`\d+×(\d+)m` with a swim name): ≤ 200 m → 20 s; 201–400 m → 30 s.
  5. `getRestReasonLabel` (27846) mirrors every branch.
- **Acceptance criteria:** `getDefaultRestSeconds` returns:
  - Downward Dog `5 breaths ×3` → 30;
  - Hip CARs `2×5/side` → 45;
  - Single-Leg Bound `3×5/leg` and `3×6/leg` → 90, both;
  - Swim Intervals `8×100m` → 20;
  - Bench Press `4×4-6` → 240 (unchanged);
  - Lateral Raise `3×12-15` → BL-14's value (unchanged by this item).

  The label agrees with the number in each case.
- **Test plan:** new `test-rest-tier-parsing.js`, with real functions over a table, plus a full-slot sweep asserting that no `core` or `shoulder` `noWeight` slot gets 240. Sabotage: remove branch 1.
- **Files:** `index.html` (27821–27853), `sw.js`, the test. **Re-pins:** the seven suites that extract the real `getDefaultRestSeconds` and `getRestReasonLabel` must also load `EXERCISE_MOVE`, or the new read must be guarded with `typeof EXERCISE_MOVE !== 'undefined'` (prefer the guard; then no suite changes). The suites are `test-auto-check-sets.js`, `test-backdating-rest-timer-suppression.js`, `test-fallback-entry-consolidation.js`, `test-partial-set-reactions.js`, `test-set-next-button.js`, `test-superset-rest-timer-suppression.js` and `test-superset-shared-sets-block-wiring.js`. `test-lb-per-kg-consolidation.js` extracts `getDefaultRestSeconds` for the calorie estimate; its Back Squat 3×5 case is unchanged.
- **Risk:** the rest timer for every program, and the time estimate (rest feeds `parseEstimatedMinutes`). The superset and backdating rest-suppression suites guard it.
- **Fold-in (2026-11-08):** line numbers moved to v3.518. The `EXERCISE_MOVE` dependency and the seven suites were found. Placed straight after BL-14 (slot 25a).
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped. The seven suites are unchanged (each still extracts the real `getDefaultRestSeconds` and `getRestReasonLabel`); none extracts `EXERCISE_MOVE`, so the `typeof` guard stays the recommendation. Scope unchanged.
- **Status:** done (v3.557, PR #132).

### BL-58: Library entries for the Light and Speed variants; prune orphans (D-7, C-1, C-2; closes L-3)
- **Why:**
  - 7 names in 14 slots have no `exerciseInfo`: Squat (Speed) (e.g. 17258), Bench Press (Speed), Deadlift (Light/Technique), Snatch (Light), Clean & Jerk (Light), Sprint Intervals (Sub-Max) and Handstand Hold (wall) (Light). They get no cues, no category, no ledger counting, and a 5 lb default increment that pushes load on speed work.
  - 6 orphan cycling entries are referenced nowhere (`content-exercises.js`, in the cycling run at 148–158; identify them by the sweep, not by line).
  - `EXERCISE_MOVE` (13640–13720) has 3 duplicate keys, and 85 slot names have no icon key.
- **Change:**
  - Add entries with the base lift's category and three cues each, plus `technique:true`, which BL-02's technique rule reads (no load-increase signal):
    - Speed lifts: "50–60% of your working max; move it as fast as you can; stop if bar speed drops".
    - Light Olympic lifts: "about 70%; technique only; no misses".
  - Delete the 6 orphan entries.
  - Remove the duplicate `EXERCISE_MOVE` keys.
  - Add move keys for the 85 names, using existing `MOVEMENT_ICONS` (13124) keys only.
- **Acceptance criteria:**
  1. Every slot name has an `exerciseInfo` entry (full-slot sweep).
  2. `Squat (Speed)` maps to Legs (Quads) in the ledger.
  3. The real `analyzeProgressionSignal` (27594) never returns `increase` for a `technique:true` entry (two sessions at the top of the range, RPE 7).
  4. No `exerciseInfo` key is unreferenced by slots, `EXERCISE_SUBS`, `SUBSTITUTION_MAP` (44166) or `REGION_RELIEF` (44253).
- **Test plan:** new `test-exercise-library-coverage.js` (the sweeps), plus a real-function progression case. Sabotage: delete one new entry.
- **Files:** `content-exercises.js`, `index.html` (13640–13720, `analyzeProgressionSignal` 27594), `sw.js`, the test. **Re-pin:** `test-concise-cues.js:43–47` pins exactly 321 exercises and **970** cues at v3.527 (BL-05 + BL-06 added 6). BL-62, BL-64 and BL-25 may move it again before this builds: read the number at build time. This item adds 7 entries (21 cues) and deletes 6 (count their cues at build time), so update both numbers and say why in the PR. Its 24-word cap applies to the new cues. Also run `test-accumulation-accessory-add.js` and `test-volume-modifier-gate.js` (both read `exerciseInfo` categories).
- **Risk:** content only, apart from the technique flag. BL-02 (v3.519) has landed, but it has no `technique` flag: its rule is by category (`rpeTargetFor`, 27524, returns `null` for `oly`, `jump` and `throw`). So add the flag check here: at the top of signal 3 in `analyzeProgressionSignal` (27628), `exerciseInfo[ex.name]?.technique` returns `null` instead of an increase. Speed Squat and Speed Bench keep their `squat`/`push` categories, so the category rule alone wouldn't cover them.
- **Fold-in (2026-11-08):** line numbers moved to v3.518; the `test-concise-cues.js` re-pin was found. Placed after BL-24 (slot 22a), because both touch the load increment.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the cue-count pin is now 970; BL-02's landed rule read, so the flag check's place is named. Scope unchanged.
- **Status:** done (v3.642, PR #227, 2026-11-23)

### BL-59: Category corrections that feed the muscle ledger (D-8, with M-8)
- **Why:**
  - Band External Rotation (50 slots), Scapular Retraction (40) and Band Pull-Apart (7) count as **Core**.
  - Deep Squat Hold (27), Chair Pose, Horse Stance Hold and Bow Stance Transitions count as **Quads** sets, and they're eligible for accumulation.
  - Chaturanga (yoga) counts as **Chest & Shoulders**, with a +5 lb increment.
  - Wall Slides, Shoulder CARs and Band Dislocates count as Chest & Shoulders hypertrophy work.
  - Sprawl Drills count as Posterior Chain compound work.
  - The per-muscle ledger (BL-20) inherits all of this.
- **Change:** recategorise, by name (the audit's D-8 table, `exercise-consistency-audit.md` 186–205; `content-exercises.js` line in brackets):
  - → `shoulder`: Band External Rotation (68), Scapular Retraction (69), Band Pull-Apart (110);
  - → `core`: Deep Squat Hold (96), Chair Pose (21), Horse Stance Hold (Mabu), Bow Stance Transitions (Gong Bu) (310), Chaturanga, Wall Slides (90), Shoulder CARs (88), Band Dislocates (91). *(Spec refresh 3: Wall Slides, CARs and Dislocates are already `shoulder`; the Why line complains they count as Chest & Shoulders, and the audit table says `core`, so they're named here. The old "mobility holds → core" didn't reach them.)*
  - → `kick`: Sprawl Drills (11).
  - M-8, same version: `calf` for Calf Raise (231), Standing Calf Raise (287), Eccentric Heel Drop (286) and BL-60's Single-Leg Calf Raise; `isolation-leg` for Leg Extension. Increment 5 lb (`CATEGORY_LOAD_INCREMENT`, 27583: `calf:5`, `isolation-leg:5`; BL-24 may have changed this table, so read it first), not in `WARMUP_ELIGIBLE_CATEGORIES` (27799) or `COMPOUND_CATEGORIES` (26780). M-8 says "mapped to Legs": default `calf` → `'Calves'` (a new group, with no landmark) and `isolation-leg` → `'Legs (Quads)'`. Leg Curl stays `hinge` (its regions are already fixed by `EXERCISE_REGION_OVERRIDE`).
  - **Every category-keyed table gets the two new keys** (spec refresh 3; a missing key silently falls back): `CAT_TO_ICON` (13120), `MOVEMENT_ICONS` (13127), `CATEGORY_MET` (26488), `CATEGORY_LOAD_INCREMENT` (27583), `CATEGORY_TO_REGIONS` (44106: `calf` → Ankle/Foot, Shins; `isolation-leg` → Knee), `SUBSTITUTION_MAP` (44169), `MUSCLE_GROUP_MAP` (45530). One version, so `MUSCLE_GROUP_MAP` changes once.
- **Acceptance criteria** (real `exerciseInfo`, `MUSCLE_GROUP_MAP`, `applyAccumulation` (26820), `regionsForExercise`, `getLoadIncrement` and the tables above):
  1. Group totals (BL-20 ships after this, so this is the group view): a week of Deep Squat Holds maps to `'Core'`, not `'Legs (Quads)'`; Calf Raise maps to `'Calves'`, not `'Arms'`.
  2. Real `applyAccumulation` on a week-3 strength day containing each recategorised exercise never adds a set to one of them.
  3. Region flags: Band External Rotation flags Shoulder; Leg Extension flags Knee.
  4. Every category used in `exerciseInfo` has an entry in each of the seven tables (sweep; prints the gaps).
  5. `getLoadIncrement('calf')` is 5, and Chaturanga's increment is `core`'s.
- **Test plan:** new `test-category-corrections.js`. Sabotage: restore Deep Squat Hold to `squat`, and criteria 1–2 fail; drop `calf` from `CATEGORY_MET`, and criterion 4 fails.
- **Files:** `content-exercises.js`, `index.html` (the seven tables above, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, the test. **Guards:** `test-accumulation-accessory-add.js`, `test-volume-modifier-gate.js` (the jump-category rule; Sprawl Drills becomes `kick`, not `jump`), `test-region-override.js` (override names win over categories), `test-superset-all-programs-coverage.js` (83: bodybuilding d5 Leg Extension + Leg Curl), `test-configurable-training-days.js` (652, 759, 935–938 name Chaturanga and the calf moves), the three search suites that read `MUSCLE_GROUP_MAP` (`test-global-search-techniques.js`, `test-search-2-0.js`, `test-search-index-freshness.js`) and `test-exercise-substitution.js` (BL-60's same-group sweep: its allowlist must still hold, since the calf moves and their substitutes move together).
- **Risk:** past weeks' Analysis group totals change (read-time; no stored data changes). Placed before BL-20 (slot 55a), so the ledger ships on the corrected categories.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: the Change missed three exercises its own Why names (they're `shoulder` already, and the audit says `core`); the two new M-8 categories need entries in seven category tables, or lookups fall back silently; the criteria are now real invocations, and criterion 1 uses the group view because BL-20 isn't built yet at this slot. The `'Calves'` group name is the builder's default (M-8 says only "Legs"). Scope unchanged.
- **Status:** done (v3.583, PR #159, stacked on #157 and #158). Flagged for exercise-auditor: Band Dislocates (now `core`) is the swap for Face Pull and Rear Delt Fly (three pairs allowlisted in test-exercise-substitution). MOVEMENT_ICONS isn't category-keyed, so the sweep covers six tables. Scapular Retraction joins RIR_NO_LABEL_NAME.

### BL-60: Substitutes that keep the same muscle and joint (D-9)
- **Why:**
  - In `EXERCISE_SUBS` (13749), Tibialis Raise → Standing Calf Raise / Calf Raise is the antagonist (13854).
  - Calf Raise and Standing Calf Raise → Leg Press puts a knee-and-hip compound in a calf slot (13812, 13820).
  - Farmers Carry (Heavy) → Sandbag Lunges goes from a carry to a lunge (13844).
  - `SUBSTITUTION_MAP` (44169) names **9** alternatives without `exerciseInfo` (measured at v3.528 with the real tables: Push-up (partial range), Machine Chest Press, Landmine Press, Chest-Supported Row, Wall Sit, Leg Press (light, partial depth), Step-Up (low box), Grip Strengthening (light), Shadowboxing (no resistance)), so they show no cues when swapped in.
- **Change:**
  - Tibialis Raise → ['Heel Walk', 'Banded Dorsiflexion'].
  - Calf Raise → ['Standing Calf Raise', 'Single-Leg Calf Raise'].
  - Standing Calf Raise → ['Calf Raise', 'Single-Leg Calf Raise'].
  - Farmers Carry (Heavy) → ['Suitcase Carry', "Farmer's Carry"].
  - Add `exerciseInfo` entries (category plus 3 cues, each ≤ 24 words) for the 3 new names and the 9 `SUBSTITUTION_MAP` alternatives. Categories match the exercise they stand in for, as the categories are **at this slot** (BL-59, slot 55a, moves the calf moves to `calf` later): Single-Leg Calf Raise `arms` (like Calf Raise and Standing Calf Raise today), Heel Walk and Banded Dorsiflexion `core` (like Tibialis Raise).
  - Add the three new names to `EXERCISE_REGION_OVERRIDE` (44120) as `['Ankle/Foot','Shins']`, like their originals. Otherwise a resting ankle isn't flagged on them (an `arms` move flags Elbow/Wrist; a `core` move flags Lower Back).
  - **Stored selections (corrected; BL-73, slot 8b, ships first):** `applyExerciseSubs` (27098) now applies a stored name **only if it's listed** for that exercise. So a stored "Leg Press" on a Calf Raise or Standing Calf Raise slot, and a stored "Sandbag Lunges" on Farmers Carry (Heavy), stop applying when this item removes them. The row shows its default exercise; the substitute's history stays under its `:sub:` key, untouched. BL-73's Risk line already accepted this ("the list was changed for a reason"). The What's New line says so: "If you'd swapped Calf Raise for Leg Press, the swap is gone; your Leg Press history is kept."

- **Acceptance criteria** (real `EXERCISE_SUBS`, `SUBSTITUTION_MAP`, `MUSCLE_GROUP_MAP`, `exerciseInfo`, `EXERCISE_REGION_OVERRIDE`, `regionsForExercise` and `applyExerciseSubs`):
  1. Every `EXERCISE_SUBS` target shares the original's `MUSCLE_GROUP_MAP` group (sweep), except this **named** allowlist, which is every cross-group pair left at v3.528 after this item's three fixes (measured): Close-Grip Bench Press ↔ Dip (Bar/Ring); Skull Crushers → Close-Grip Bench Press; and the Olympic lifts to their strength parents (Clean & Jerk → Push Press; Clean Pull → Deadlift; Snatch Pull → Deadlift; Jerk Dip Squat → Push Press and Front Squat; Overhead Squat → Front Squat; Power Clean → Front Squat). The sweep prints any pair outside the list.
  2. Every `SUBSTITUTION_MAP` alternative and every `EXERCISE_SUBS` target has an `exerciseInfo` entry with 3 cues.
  3. `regionsForExercise` returns `['Ankle/Foot','Shins']` for Single-Leg Calf Raise, Heel Walk and Banded Dorsiflexion.
  4. *(Corrected for BL-73)* A stored "Leg Press" selection on a Calf Raise slot is **not** applied: the real `applyExerciseSubs` returns the row as 'Calf Raise' with no `__isSubbed`. The stored value itself is not deleted (the stub storage still holds it).
  5. A stored "Single-Leg Calf Raise" on a Calf Raise slot **is** applied.
- **Test plan:** extend `test-exercise-substitution.js`. Sabotage: restore the Tibialis pair, and criterion 1 fails; drop the region-override lines, and criterion 3 fails.
- **Files:** `index.html` (`EXERCISE_SUBS` 13749–13858, `EXERCISE_REGION_OVERRIDE` 44120–44141, `APP_VERSION` 7625, `WHATS_NEW` 7643), `content-exercises.js`, `sw.js`, `test-exercise-substitution.js`. **Re-pins** (both count exercises and fail when 12 are added):
  - `test-concise-cues.js:45–48`: 321 → 333 exercises and +36 cues (from whatever the base commit holds: 971 at v3.528, more if BL-05/BL-35-era items added cues), with a dated note;
  - `test-safety-cues.js:99–109` (the v3.526 snapshot): its `Object.keys(now).length === 321` and "no other cue count changed" check. Add the 12 new names to its `edited`/new-key handling (each has 3 cues, which its `before()` default already assumes) and move 321 → 333, with a dated note.
  - **Guards:** `test-region-override.js` (64: every `EXERCISE_REGION_OVERRIDE` key has an `exerciseInfo` entry, so the three new override keys need theirs; 155: the same for the own-swap table), BL-67's no-jump-crossing case in `test-exercise-substitution.js`, `test-warmup-ramp-and-plates.js` (Leg Press ramps, unaffected), and the search suites that index `exerciseInfo` (`test-search-index-freshness.js`, `test-global-search-techniques.js`, `test-search-2-0.js`).
- **Risk:** the existing substitution and swap tests guard it. Placed after BL-25 (slot 31a), with the other content fixes.
- **Fold-in (2026-11-08):** line numbers moved to v3.518; the cue-count re-pin was found.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: (1) the old criterion 3 contradicts BL-73 (slot 8b, already ahead in the sequence), which stops applying a stored substitute that's no longer listed; the criterion and the Change line now follow BL-73. (2) The sweep's allowlist missed seven Olympic and triceps pairs that are cross-group today; they're named. (3) 9 alternatives lack entries, not 10. (4) The new calf and shin moves need `EXERCISE_REGION_OVERRIDE` lines, or a resting ankle isn't flagged on them. (5) `test-safety-cues.js`'s 321-exercise snapshot needs re-pinning too. Scope unchanged.
- **Status:** done (v3.570, PR #146). Criterion 2 reads "at least 3 cues" (Neck Bridges, a v3.564 swap-back, has 4).

### BL-61: Plyometric prescriptions match their cues (S-2, S-3)
- **Why:**
  - "Single-Leg Bound" is cued as an alternate-leg bound (`content-exercises.js` 277). It's prescribed `/leg`, `/side` or bare (running d6 10373, running variants 19296 and 19344: `3×6`), across 45 slots, and shows a weight field in 12 of them.
  - Jump Squat `3×12-15` (bodyweight d5 10151, calisthenics d5 10422, and 7 variant slots 17961–18325) contradicts its "reset each rep for max power" cue, and gets 60 s rest.
  - Fatigued plyometric landings are the injury mechanism the program's own SAF-5 work guards against [PRAC].
- **Change:**
  - Single-Leg Bound cue 1: "Hop forward off one leg and land on the **same** leg; stick each landing for a beat, knee over toes, no cave-in."
  - All its prescriptions become `/leg` (bare `3×6` → `3×6/leg`; `/side` → `/leg`). `noWeight` comes from BL-56.
  - Jump Squat `3×12-15` → `3×6-8` in all 9 slots, plus the cue line "Stop the set when landings get loud or knees cave."
  - Names and slot positions are unchanged (safe for history).
- **Acceptance criteria:**
  1. A sweep: every Single-Leg Bound prescription matches `/\/leg$/`.
  2. No `jump`-category prescription has a top rep above 8.
  3. The rest from BL-57 is 90 s for both (if BL-57 has shipped; otherwise assert BL-57's case is unaffected).
- **Test plan:** new `test-plyo-prescriptions.js` (the sweeps over `programs` and the variant tables, with real `parseTopRep`). Sabotage: restore one `3×12-15`.
- **Files:** `index.html` (the slots above), `content-exercises.js` (277; Jump Squat's entry), `sw.js`, the test. **Re-pin (owner 2026-11-09):** `test-rep-parse-qualifiers.js` criterion 3's count, 262 → 265 (the 3 bare `3×6` Single-Leg Bound slots gain `/leg`). **Re-pin:** `test-concise-cues.js` only if the Jump Squat line is added as a fourth cue. Rewrite an existing cue instead, and the 964 count holds. **Guards:** `test-configurable-training-days.js:489–510` (Single-Leg Bound stays off the surfing and skimboarding extra days).
- **Risk:** prescriptions change in 2 programs plus their variants. That's visible, so the What's New line names it.
- **Fold-in (2026-11-08):** line numbers moved to v3.518; counted 45 Single-Leg Bound slots and 9 Jump Squat `3×12-15` slots.
- **Status:** done (v3.532, PR #106). Earlier: ready (owner 2026-11-09: "Yes" to both: re-pin 262 → 265 here, and the standing rule recorded under BL-76). BL-56 (`noWeight`) and BL-57 (rest) not shipped: criterion 3 asserts the real rest (Jump Squat 60 → 90 s). Earlier: ready (owner yes 2026-11-08: "61 a", as written). Slot 6c.

### BL-76: Rep targets survive a per-limb or bracketed note (parser fix before BL-62)
- **Why:** `parseTopRep` and `parseBottomRep` (`index.html`, near `getSetFieldUnit`) read a fixed rep count only when it's the last thing in the string. `3×8/leg`, `3×10/side`, `4×20 (10/leg)` and `3×15 (straight-knee, 3s eccentric lower)` all return `null`. At v3.528, **167 weighted slots** in the built-in programs have no rep target for this reason (e.g. Bulgarian Split Squat `3×8/leg`, Pallof Press `3×10/side`, Cable Woodchopper `3×12/side`). With no rep target there are no progression badges, no next-set rep target and no RPE-mode load for them. Found while building BL-62 (blocker PR #98); the owner chose to fix it first on 2026-11-09 ("BL-62 a").
- **Change:** in `parseTopRep` (and so `parseBottomRep`, which falls back to it), before the fixed-count patterns, strip one trailing bracketed note and then one trailing per-limb suffix: `/leg`, `/side`, `/arm`, `/hand`, `/direction`, optionally with spaces. Range strings already parse and are unaffected. Nothing else changes: units such as `20yd/side` or `30s/side` still have no rep target, because the count isn't a bare number.
- **Acceptance criteria** (real `parseTopRep` / `parseBottomRep`):
  1. Table: `3×8/leg` → 8; `3×10/side` → 10; `4×20 (10/leg)` → 20; `3×15 (straight-knee, 3s eccentric lower)` → 15; `3×10-12/leg` → 12/10 (unchanged); `3×10` → 10; `3×20yd/side` → null; `3×30s/side` → null; `Max 5` → null; `20 min` → null.
  2. **No regressions:** for every `sets` string in `programs`, every `*_STYLES` style and every `PROGRAM_DAY_COUNT_VARIANTS` day, wherever v3.528's parser returned a number, the new one returns the same number (a frozen snapshot from v3.528).
  3. Weighted slots (not `noWeight`) with a per-limb or bracketed note and a null top rep: 167 at v3.528, now only those whose count isn't a bare number (listed in the test).
  4. The real `analyzeProgressionSignal` for Bulgarian Split Squat `3×8/leg`, with two sessions at 8 reps on the same weight, signals an increase. At v3.528 it returned `null`.
- **Test plan:** new `test-rep-parse-qualifiers.js`. Sabotage: remove the suffix stripping, and criteria 1, 3 and 4 fail.
- **Files:** `index.html` (`parseTopRep`, `WHATS_NEW`, `APP_VERSION`), `sw.js`, `test-rep-parse-qualifiers.js` (new).
- **Risk:** about 167 exercises start showing progression suggestions they never showed. That's intended, and the What's New line says so. Guards: `test-program-fit-trend.js`, `test-rpe-safety-caps.js`, and the suites that read rep targets.
- **Status:** done (v3.529, PR #100)
- **Standing rule (owner 2026-11-09, "Yes" on PR #105):** any later item that adds `/leg`, `/side` or a bracketed note to a weighted slot may re-pin `test-rep-parse-qualifiers.js` criterion 3's count of noted weighted slots without a stop, even when that file isn't on its `Files:` line. Only that one count; the still-null set (the 7 carry distances) must not change. Say the old and new count in the PR.

### BL-62: Clinical dose and position wording (S-4, S-5, C-3)
- **Why:**
  - Achilles heel drops are `3×15 (straight-knee, 3s eccentric lower)`, with no per-leg dose (`index.html` 12017, 12037, 12045, and the bent-knee twins).
  - ACL `Straight Leg Raise 3×12` (11985) has the same gap.
  - Prenatal `Diaphragmatic Breathing` is cued "Lie down…" (`content-exercises.js` 79), while the plan's own Standing Pelvic Tilt cue says to avoid prolonged lying on your back in pregnancy [PREG19].
  - Hyrox `Sandbag Lunges 4×20` and `3×20` don't say whether that's total or per leg (11001, 11014, and the variants 21110, 21156, 21171, 21210, 21225).
- **Change** (text only):
  - `3×15/leg (straight-knee, 3s eccentric lower)`, and the bent-knee twin.
  - `Straight Leg Raise 3×12/leg` in ACL and rehabGeneral.
  - Diaphragmatic Breathing cue 1 is rewritten (count unchanged): "Sit tall or lie down (on your side if pregnant), one hand on your chest, one on your belly; let the belly rise more than the chest."
  - `Sandbag Lunges 4×20 (10/leg)` and `3×20 (10/leg)`, all 7 occurrences.
  - The Achilles day note (12015) is unchanged; `test-concise-day-notes.js:21` pins its wording.
- **Acceptance criteria:**
  1. Real `parseSetCount` and `getRepRangeTier` results are unchanged for each edited string (table test).
  2. BL-01's authored-equals-rendered test (`test-volume-modifier-gate.js`) still passes, using the new authored strings.
  3. No prenatal day's cues contain "Lie down" without a side-lying option (sweep over the prenatal style's exercises).
- **Test plan:** extend `test-concise-cues.js` with a table test (the cue stays ≤ 24 words, per its existing cap).
- **Files:** `index.html` (11985, 12017–12047, 11001, 11014, 21110–21225), `content-exercises.js` (79), `sw.js`, the test. **Re-pin (owner 2026-11-09):** `test-rep-parse-qualifiers.js` criterion 3's count of noted weighted slots, 255 → 262 (the 7 Sandbag Lunges gain `(10/leg)`; the 7 still-unparsed carries are unchanged). **Guards:** `test-concise-day-notes.js`, `test-configurable-training-days.js:807` (Sandbag Lunges by name; unaffected).
- **Risk:** clinical-content wording. BIZ-15's clinician review should see it.
- **Fold-in (2026-11-08):** line numbers moved to v3.518. The Hyrox variant rows were added. The prenatal fix is a rewrite, not a fourth cue, so the cue count holds.
- **Status:** done (v3.530, PR #103). Earlier: ready (owner 2026-11-09: "Yes this is my recommendation", option (a): BL-62 also re-pins `test-rep-parse-qualifiers.js`'s 255 → 262; see Files). Use the 24-word breathing cue: "Sit tall or lie down (on your side if pregnant), one hand on chest, one on belly; the belly rises more than the chest." Builder notes for the exercise auditor stand: heel drops `3×15/leg` vs the affected-leg protocol, the two per-leg conventions; Senior's `2×10-12` is out of scope.

### BL-63: The time shown on Today counts the work, not just the rest (D-10, C-5)
- **Why:**
  - Today's `~N min` (28856) comes from `parseEstimatedMinutes` (26501) through `unitMinutes` (26622). It counts a distance interval as `count × rest`: `8×100m` swim = 8 min (confirmed: no `min` or `s` match, so it's 8 × 60 s), `4×200m` = 4 min, `6×400m` = 6 min, `6×500m` row = 6 min. Lifting sets count rest only.
  - The auditor measured 251 of 1,065 days showing under 0.6× their authored duration (Hyrox d6 is about 18 vs ~45).
  - The 30/45-minute session length (`SESSION_LENGTH_OPTIONS` 26579, `applySessionLengthLimit` 26926) trims against this number, so capped sessions overrun.
  - The authored `duration` is shown only on rest days (28733).
- **Change** (inside `parseEstimatedMinutes`, plus one day-level allowance in `totalMinutesForUnits` 26626):
  1. Distance sets: work time from a per-activity pace (run 6 min/km; row 2:05/500 m; ski 2:10/500 m; swim 2:00/100 m; sled and carry 0.5 min per 20 m), plus rest.
  2. Rep sets: add 3 s per rep (top of the range; ×2 for `/side` or `/leg`).
  3. One warm-up ramp allowance of 4 min per day, for the first `WARMUP_ELIGIBLE_CATEGORIES` (27796) compound.

  The authored `duration` is left alone (no data change). It's documented as a reference only.
- **Acceptance criteria:**
  1. `parseEstimatedMinutes({sets:'8×100m', name:'Swim Intervals (100s)'})` is 18 ± 2.
  2. The Strength d1 total is within ±15% of its authored ~55.
  3. The share of days under 0.6× authored drops below 5% (a full sweep in the test).
  4. A real `applySessionLengthLimit(exercises, 30)` on Strength d1 still keeps the protected main unit, and its `estimatedMinutes` ≤ 30 + one unit. That's a new case: no suite covers the cap today.
- **Test plan:** new `test-session-time-estimate.js`, with the real `parseEstimatedMinutes`, `parseSetCount`, `getDefaultRestSeconds`, `unitMinutes`, `totalMinutesForUnits`, `groupIntoUnits` and `applySessionLengthLimit`, plus the sweep. Sabotage: remove the distance branch, and criterion 1 fails.
- **Files:** `index.html` (26501–26553, 26620–26635, 26926 onward), `sw.js`, the test. **Re-pin:** `test-lb-per-kg-consolidation.js:32–36` asserts `estimateExerciseCalories` (26554) for Back Squat 3×5 at 200 lb = 109 kcal, and that runs through `parseEstimatedMinutes`. `test-today-workout-emoji.js` stubs `estimateExerciseCalories` (line 81), so it's unaffected. The rep-time branch raises it, so re-capture the value from the real function and name it in the PR. The session calorie total on Today moves too; say so in What's New.
- **Risk:** how much the session-length cap trims changes for every program. Placed with BL-55 early in Phase 1 (slot 13d).
- **Fold-in (2026-11-08):** line numbers moved to v3.518. Criterion 4 was rewritten, because the suite it named tests layout, not the cap. The calorie re-pin was found.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; still no suite extracts `applySessionLengthLimit`, `unitMinutes` or `totalMinutesForUnits`. Scope unchanged.
- **Status:** done (v3.565, PR #141). Rest between sets; criterion 3 measured on lifting and cardio days (28/594 = 4.7%; all days 188/1065 = 17.7%, recorded).

### BL-64: Cue contradictions (C-4)
- **Why:** these cues contradict the app's own squat cues, or the evidence:
  - Chair Pose (`content-exercises.js` 21) and Partner Chair Pose (50) say knees must not pass the toes [FRY03];
  - Good Morning (180) says "keep the bar path close to your body";
  - Front Lever Hold (171) says "hips slightly tucked";
  - Hammer Curl (241) puts the forearm emphasis on tempo;
  - Hanging Leg Raise (242) says the eccentric is "where the core works hardest".
- **Change** (text only, each a rewrite of the existing cue, so counts hold):
  - Chair and Partner Chair: "Let the knees travel forward as far as your heels stay down."
  - Good Morning: "Hinge until your torso nears parallel or your back starts to round, whichever comes first."
  - Front Lever: "Too hard? Tuck the knees to the chest and extend one leg as you progress."
  - Hammer Curl: "The neutral grip shifts work to the brachioradialis; keep the tempo you use for other curls."
  - Hanging Leg Raise: "Lower under control to a full hang."
- **Acceptance criteria:** the new strings render in `buildDetailsHtml` (28393). The phrase "not past" is absent from every squat-pattern cue (sweep).
- **Test plan:** extend `test-concise-cues.js` (its 321/964 counts and 24-word cap must still pass unchanged). Sabotage: restore the Chair Pose cue.
- **Files:** `content-exercises.js`, `sw.js` (version), the test. **Guards:** `test-concise-cues.js` (`MUST_KEEP` safety phrases), `test-masterclass-technique-render-consolidation.js`.
- **Risk:** none beyond copy. BL-25 also edits Front Lever Hold (filler cues): whichever ships second re-reads entry 171.
- **Fold-in (2026-11-08):** kept as its own version, not merged into BL-25 (one item, one version). Slot 6b, with the Phase 0 cue work.
- **Status:** done (v3.531, PR #104)

### BL-43: Running progression from your own logged distance
- **Why:**
  - Running scores **F** for progression (program-audit scorecard). `Easy Run 25-30 min`, `Long Run 45-60 min` and `400m Repeats 6×400m` never change.
  - The deload week doesn't touch duration-only rows (BL-48).
  - Current evidence points at the *single-session spike*, not the weekly 10% rule. A run more than 10% longer than the longest run of the previous 30 days raised overuse-injury rates (about +64% for 10–30%), while week-to-week change didn't [FRA25].
  - An easy-dominant (about 80/20) distribution is the supported default [SS14].
- **Change** (render-time suggestions only; the block clock is `DELOAD_CYCLE_WEEKS` 14957 and `cycleWeekOf` 26796):
  1. **`longestRunLast30Days()`**, read from the existing cardio corpus. Running-category names: Easy Run, Long Run, Tempo Run, Recovery Jog, Warm-up Jog, Cool-down Jog, Strides, 400m Repeats. Reuse `readExCorpus` (41226) and `groupCorpusByExercise` (41699); don't add a new reader. A run's distance is `distanceOf(entry)` (31585), in metres.
  2. **Long Run badge**, weeks 1–4: "Today's cap: X km (10% over your longest run in 30 days)". X = 1.10 × that longest run, snapped to 0.5 km or 0.25 mi. With no logged run, show the authored minutes only.
  3. **400m Repeats**, double progression on count before pace. 4 → 5 → 6 → 8 reps across build weeks, when every rep in the last session was within 3 s of the session's first rep. Above 8, suggest "move to 800s or 1 km reps" (text only). Coaching basis [PRAC].
  4. **Tempo Run**: +2 min per build week from the authored 20, capped at 30 min. Week 5 (deload) uses the authored value.
  5. **Weekly intensity check** on the Running Analysis card (`renderCardioTrend` 45945; weekly data from `computeWeeklyCardio` 45905): minutes logged at Tempo or Repeats vs the total. Show "Hard share this week: N%" with the target "about 20%" [SS14]. Display only.
  - **Spec gap found (spec refresh 3), needs the owner:** step 3's rule ("every rep within 3 s of the first") needs a time for each 400 m rep, and the app doesn't store one. `400m Repeats` is prescribed `6×400m`, so `getSetFieldUnit` (26454) gives it a **reps** field, not a time field; each set stores `{distance, reps}`, and `durationMinutesOf` (31593) refuses to read reps as time ("would produce a confident, completely fictional pace"). Minutes of the hard-share check (step 5) have the same gap for Repeats. See the question in Status.
- **Acceptance criteria:**
  1. With logs whose longest run in the last 30 days is 10.0 km, the Long Run badge on a week-2 render reads 11.0 km. With the longest on day 31 only, the badge falls back to the authored text.
  2. *(Under option (a), below.)* 400m Repeats whose last session logged every prescribed set (6 of 6, each with 400 m) suggests 8. With 5 of 6 logged, it suggests 6 (hold). Under option (b) the original timing rule applies instead.
  3. In a deload week, no cap or increase is shown, and BL-48's reduction applies.
  4. Nothing here writes an `ex:` key or a log entry. Snapshot the storage keys before and after a render.
  5. Non-running programs render byte-identical.
- **Test plan:** new `test-running-progression.js`. Use the real `readExCorpus` with a stubbed `window.storage`, the real badge builder, and a fake clock. Sabotage: drop the 30-day window, and criterion 1's day-31 case must fail.
- **Files:** `index.html` (badge builder near `buildProgressBadge` 27888; `computeWeeklyCardio` 45905 and `renderCardioTrend` 45945; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, the test. **Guards:** the suites that extract `readExCorpus` (`test-app-2-0.js`, `test-fetch-day-statuses.js`, `test-history-date-range-filter.js`, `test-performance-delta-colours.js`, `test-pr-timeline.js`, `test-pr-timeline-class-naming.js`); the three that extract `buildProgressBadge` (`test-deload-signal-week-awareness.js`, `test-today-workout-emoji.js`, and `test-rpe-safety-caps.js`, added by BL-02); and `test-emoji-check-icon-migration.js` (extracts `renderCardioTrend`). `renderWorkout` can't be driven in jsdom, so the badge's call site is pinned as one real call (comments stripped), as BL-10 does.
- **Risk:** the cardio corpus shape (distance in metres, minutes in reps). Don't touch `isDistanceExercise` here (that's BL-55). Ship after BL-48 and BL-55 (slot 38a).
- **Tools:** none extra.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped; `test-rpe-safety-caps.js` and `test-emoji-check-icon-migration.js` added as guards. Found: the 400 m consistency rule reads per-rep times the app never records (see Change). Criteria 1, 3, 4 and 5 are buildable as written.
- **Status:** done (v3.578, PR #154), option (a). Step 5 (hard-share check) not built: Repeats minutes aren't stored; needs-owner if wanted (a Tempo-only version would understate the share).

### BL-46: Cycling FTP anchor, retest, and interval progression
- **Why:**
  - Cycling scores **F** for progression. `FTP Intervals 3×10 min`, `Hill Repeats 6×5 min` and `Long Ride 90-120 min` are fixed, and the FTP cue (`content-exercises.js` 143) tells the rider to ride "at your FTP", while the app never stores one.
  - Power zones as a % of FTP, with FTP estimated as 95% of a 20-min test, are standard practice [AC].
  - A polarised distribution is the evidence-supported default [SS14].
- **Change:**
  1. **FTP preference** in `window.storage` (`cycling-ftp-w`), with an optional value in watts and an optional `ftp-tested` date. It's set from a small field on the Cycling program card (an existing `expand-wrap` pattern; `renderCyclingSelector` 15704).
  2. **Targets.** With an FTP set, interval rows show watt targets:
     - FTP Intervals 95–105%;
     - Hill Repeats 88–94% (sweet spot);
     - Sprint Intervals (Bike) "max";
     - Endurance and Long Ride ≤ 75%.

     Without one, keep the RPE text.
  3. **Retest prompt** in week 1 of a block when `ftp-tested` is older than 6 weeks: "20-min test today: FTP = 95% of average power" [AC]. The rider enters a number; nothing is automatic.
  4. **Time-in-zone progression** across build weeks 1–4:
     - FTP Intervals 3×10 → 3×12 → 2×20 → 3×15 min;
     - Hill Repeats 6×5 → 7×5 → 8×5 → 6×6;
     - Long Ride +15 min per week, capped at the authored upper bound + 30 min.

     Week 5 uses the BL-48 deload.
  5. Mountain style: Standing Climb Repeats 6×3 → 7×3 → 8×3 → 6×4. Technical Trail Ride is unchanged (a skill session).
- **Acceptance criteria:**
  1. FTP 250 W: the FTP Intervals row shows "238–263 W", and Hill Repeats shows "220–235 W".
  2. A week-3 render: FTP Intervals reads "2×20 min". Week 5 reads the deload value.
  3. `ftp-tested` 43 days old in week 1 shows the retest prompt; 41 days old doesn't.
  4. Without an FTP, the rows render the authored text exactly.
  5. The progression is a render-time string transform like `applyAccumulation` (26780). It never writes an exercise slot, so the `exKey`s are unchanged.
- **Test plan:** new `test-cycling-ftp.js`, with the real render-time transforms and a stubbed storage. Sabotage: remove the week mapping, and criterion 2 fails.
- **Files:** `index.html` (`CYCLING_STYLES` 12419, `renderCyclingSelector` 15704, a render-time transform beside `applyAccumulation` 26780), `sw.js`, the test. **Guards:** `test-volume-modifier-gate.js` and `test-accumulation-accessory-add.js` (extract `applyAccumulation`), `test-lb-per-kg-consolidation.js` (extracts `parseEstimatedMinutes`).
- **Risk:**
  - `CYCLING_STYLES` and their day-count variants are swapped at runtime (`applyDaysPerWeekProgramData` 26002), so the transform must key on the exercise name, not the day.
  - The interval-string parse must not break `parseEstimatedMinutes`. Assert that the estimate for "2×20 min" is 41 (confirmed against the round-count branch at 26474).
- **Tools:** none extra.
- **Status:** parked (owner no 2026-11-08: "46 b"; the RPE text stays).

### BL-47: Swimming CSS anchor and set progression
- **Why:**
  - Swimming scores **F** for progression: Threshold Swim Set 4×200m and Swim Intervals 8×100m never change.
  - The timer gives 60 s of rest where the cue says 15–30 s (audit D-11; fixed in BL-57).
  - Critical swim speed (CSS), from a 400 m and a 200 m time trial, is a validated threshold index [WAK92]. It's the swimming equivalent of FTP.
- **Change:**
  1. **CSS preference** in `window.storage`: T400 and T200 in seconds, plus the test date. CSS pace per 100 m = (T400 − T200) / 2.
  2. **Targets:**
     - Threshold Swim Set: "at CSS pace (m:ss/100m), 20 s rest";
     - Swim Intervals: "CSS − 3–5 s/100m, 15–20 s rest";
     - Easy and Long Swim: "CSS + 10–15 s/100m".
  3. **Progression** across build weeks 1–4:
     - Threshold 4×200 → 5×200 → 6×200 → 4×300;
     - Intervals 8×100 → 10×100 → 12×100 → 8×100 on 5 s less rest.

     Week 5: the BL-48 deload.
  4. **Retest prompt** in week 1 when the CSS test is older than 6 weeks: "Swim 400 m, then 200 m, all-out, with 5–10 min easy between".
  5. **Rest timer:** delivered by BL-57, which owns the rest parser. This item only depends on it.
- **Acceptance criteria:**
  1. T400 = 6:00 and T200 = 2:50 gives CSS 1:35/100m, and the Threshold row shows "1:35/100m".
  2. Week 2: Threshold reads "5×200m".
  3. Without CSS stored, the authored text is unchanged.
  4. No slot or key changes (the same snapshot check as BL-43).
- **Test plan:** new `test-swimming-css.js`. Sabotage: swap T400 and T200, and criterion 1 must fail.
- **Files:** `index.html` (the Swimming card; the same render-time transform as BL-46, shared rather than duplicated), `sw.js`, the test.
- **Risk:** as BL-46. Ship BL-46 first so the transform exists, then extend it.
- **Tools:** none extra.
- **Status:** parked (owner no 2026-11-08: "47 b").

### BL-48: The deload week also shortens duration-only cardio
- **Why:**
  - `applyDeloadVolumeReduction` (26916) changes only strings with a leading set count (`hasNumericSetPrefix` 26587). In week 5, `6×400m` becomes 3×400m, but `Long Run 45-60 min`, `Long Ride (Zone 2) 90-120 min`, `Endurance Ride 45-60 min` and `Long Swim 30-45 min` stay full length.
  - So the deload cuts the intervals and keeps the biggest aerobic load. A deload typically cuts volume by about 30–50% [BELL23].
- **Change:**
  - In the deload branch only, rows whose `sets` is a pure duration (`/^\d+(\s*-\s*\d+)?\s*min\b/`) and whose category is `cardio` get their minutes × 0.7, rounded to 5. Warm-up and cool-down rows are excluded (`isWarmupOrCooldownUnit` 26637 defines them for units; for a single row use the same name test it applies).
  - `applyDeloadVolumeReduction(exercises, program)` gains the program, passed from its one call site (`renderWorkout` 28813), so `medical` days keep their authored durations.
  - The duration line's "(deload)" suffix (28852) already keys off `inDeloadWeek`, so no marker is needed.
- **Acceptance criteria:**
  1. The real `applyDeloadVolumeReduction` over the real running day holding `Long Run 45-60 min` (10390) returns `30-40 min`, and over road d6's `Long Ride (Zone 2) 90-120 min` (12489) returns `65-85 min`.
  2. Warm-up Jog `10 min` is unchanged.
  3. Weeks 1–4 are byte-identical to today.
  4. Lifting rows reduce exactly as v3.527 does (Squat `4×4-6` → `2×4-6`, the existing ×0.55 rule).
  5. A medical `Walking 20-30 min` row is unchanged in week 5 (program `'medical'`).
  6. `renderWorkout` makes exactly 1 real `applyDeloadVolumeReduction(` call and passes `activeProgram` (comments stripped).
- **Test plan:** new `test-deload-duration-cardio.js`, with the real `applyDeloadVolumeReduction`, `hasNumericSetPrefix`, `parseSetCount` and `replaceSetCount`. No suite extracts `applyDeloadVolumeReduction` today. Sabotage: remove the duration branch.
- **Files:** `index.html` (26916–26924, 28813), `sw.js`, the test. No suite extracts `applyDeloadVolumeReduction` at v3.527. **Guards:** `test-deload-signal-week-awareness.js`, `test-manual-deload-override.js`, `test-mesocycle-phase-tag.js`.
- **Risk:** medical styles have walking rows; the program argument excludes them, in keeping with BL-01's clinical stance. Placed after BL-23 (slot 24a), with the other deload work.
- **Fold-in (2026-11-08):** line numbers moved to v3.518. The `deloaded` marker was dropped (the suffix already exists). The medical exclusion became a program argument and criterion 5.
- **Tools:** none extra.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; criteria 1, 4 and 6 made real invocations (criterion 4 pointed at another suite's expectations). Scope unchanged.
- **Status:** done (v3.555, PR #130). Flagged: Endurance Ride and Long Swim have no exerciseInfo category, so they aren't trimmed.

## Program extensions: BL-41, BL-42, BL-44 and BL-45 (exercise-auditor, 2026-11-09, against v3.528)

Written against `index.html` and `content-exercises.js` at **v3.528** (`origin/Branch-1` cf8985b). The baseline was green: `check.sh` passed and 204/204 `test-*.js` suites passed. Line numbers are v3.528's. These sit at roadmap slot 88 (88a–88d), after Phase 3, so slots 1–87 land first and **every build re-greps**. They replace the slot-88 placeholder.

What these items keep, from decisions already made:
- **BL-01's program gate.** Nothing here adds sets through goal volume or accumulation. BL-41's taper only removes sets, on Powerlifting only.
- **BL-02 and BL-69's clinical rules.** `rpeTargetFor` (27527) is untouched: `oly`, `jump` and `throw` stay `null`, and `medical` and `senior` stay capped at RPE 7. BL-44 is off on `medical` and `senior`, as BL-11 is. No item reaches a clinical style.
- **BL-24's 5 lb floors.** All loads snap through `snapToLoadable` (32937). BL-42's miss drop is never smaller than the smallest loadable step.
- **The history-key work (BL-51, BL-52, BL-72, BL-74).** No item changes an `ex:` key, a slot index or `__srcIndex`. BL-41 and BL-42 put their rules in code, not in the program data. BL-44's rungs use the existing `:sub:` keys (`exKey` 27067). BL-45's fields are additive on the set, like `distance`, `note` and `rest`.
- **RPE mode.** BL-41 is RPE mode only. BL-42 works in both modes, because `oly` has no RPE target.
- **D15 (cards lead with sets, not tonnage).** Taper copy says "sets", never "volume load". Jump and sprint numbers stay off share cards and out of any total.

All four are now ready after Phase 3. The owner answered "41a, 42a, 45a" on PR #99 (2026-11-09), and BL-42's 0-rep fix was pulled forward as **BL-77** (slot 9c).

**Source keys for this section.** Several hosts couldn't be fetched this session: `www.ncbi.nlm.nih.gov`, `www.mdpi.com` and `www.frontiersin.org` don't resolve here. Figures marked "abstract" or "secondary" were read from search summaries, not full texts. The keys below are new; [ACSM26], [BELL23] and [PRAC] are `program-audit.md`'s.

| Key | Source | Checked |
|---|---|---|
| [TRA20] | Travis, Mujika, Gentles, Stone & Bazyler 2020, "Tapering and peaking maximal strength for powerlifting performance: a review", Sports 8(9):125, doi 10.3390/sports8090125. Tapers cut volume and keep intensity; the evidence is mostly observational and qualitative. | abstract only |
| [TRA21] | Travis et al. 2021, "Characterizing the tapering practices of United States and Canadian raw powerlifters", JSCR (364 lifters). Most often a 7–10-day step taper with volume-load cut by 41–50%; highest intensity about 2 weeks out; highest volume 5–8 weeks out. | abstract plus secondary |
| [PRI16] | Pritchard, Tod, Barnes, Keogh & McGuigan 2016, "Tapering practices of New Zealand's elite raw powerlifters", JSCR 30(7):1796–1804. Volume cut 58.9 ± 8.4% with intensity kept or slightly lowered (interviews, n = 11). | secondary; taper length not confirmed |
| [PRI18] | Pritchard et al. 2018, "Short-term training cessation as a method of tapering to improve maximal strength", JSCR 32(2):458–465. After 4 weeks of training, 3.5 or 5.5 days off didn't lower strength; CMJ height and isometric bench force rose versus baseline. | abstract |
| [ZOU16] | Zourdos et al. 2016, "Novel resistance training-specific RPE scale measuring repetitions in reserve", JSCR 30(1):267–275. | not re-fetched |
| [HEL18] | Helms et al. 2018, "RPE vs. percentage 1RM loading in periodized programs matched for sets and repetitions", Front Physiol 9:247. | not re-fetched |
| [LAR21] | Larsen, Kristiansen & van den Tillaar 2021, PeerJ 9:e10663, systematic review (14 studies, 356 participants). RPE/RIR, flexible and velocity-based autoregulation all raised 1RM. | abstract |
| [PRIL] | Prilepin's table (Soviet weightlifting logs, 1960s–70s): 70–80% → 3–6 reps per set, 12–24 total; 80–90% → 2–4, 10–20; 90%+ → 1–2, 4–10. | secondary only; no primary located |
| [SUC15] | Suchomel, Comfort & Stone 2015, "Weightlifting pulling derivatives: rationale for implementation and application", Sports Med 45(6):823–839. Pulls without a catch can be loaded above the catch lift's 1RM; related work used up to 120% (floor clean pull) and 140% (mid-thigh pull). | secondary; the review's exact % not confirmed |
| [MISS] | Missed-lift rules in weightlifting (Catalyst Athletics articles on minimising misses). No published "2 misses → drop 5%" or "3 misses → stop" rule was found. | practice only |
| [EBB11] | Ebben et al. 2011, "Kinetic analysis of several variations of push-ups", JSCR 25:2891–2894. Peak force as a share of body mass: knee push-up 0.49, hands on a 30 cm box 0.55, standard 0.64, feet on a 30 cm box 0.70, feet on a 61 cm box 0.74. | secondary |
| [KOT18] | Kotarsky et al. 2018, "Effect of progressive calisthenic push-up training on muscle strength and thickness", JSCR. Push-up variations progressed over 4 weeks raised bench 1RM like bench training did (n = 23). | abstract and thesis |
| [SCH21] | Schoenfeld, Grgic, Van Every & Plotkin 2021, "Loading recommendations for muscle strength, hypertrophy, and local endurance: a re-examination of the repetition continuum", Sports 9(2):32. Hypertrophy is similar across a wide load range near failure; strength favours heavier loads. | not re-fetched |
| [CLA17] | Claudino et al. 2017, "The countermovement jump to monitor neuromuscular status: a meta-analysis", J Sci Med Sport 20(4):397–402. The average jump was more sensitive than the best jump for detecting fatigue and supercompensation. | abstract |
| [SMG11] | Sánchez-Medina & González-Badillo 2011, MSSE 43(9):1725–1734. Velocity loss within a set tracks fatigue; it correlates with CMJ height loss. | not re-fetched; indirect for jumps |
| [NSCA-PLY] | NSCA plyometric volume guide: about 80–100 ground contacts per session for beginners, 100–120 for intermediates, 120–140 for advanced. | secondary study guides; primary text not located |
| [MAY10] | Mayhew et al. 2010, JSCR. Hand-timed 40 yd dashes were 0.22 s (about 4%) faster than electronic timing. | abstract via secondary |
| [HAU19] | Haugen, Seiler, Sandbakk & Tønnessen 2019, "The training and development of elite sprint performance", Sports Med Open 5:44. Sprint work is done near-fresh, with long recoveries. | not re-fetched |

### BL-41: Powerlifting top single at RPE 8 with −10% back-offs, plus an optional meet peak
- **Why:**
  - Powerlifting scores **W** for progression in the audit: "no top sets, peaking or %1RM". Its competition lifts (`programs.powerlifting` 10507) are Squat `5×5` (d1), Bench Press `5×5` (d2) and Deadlift `5×3` (d4). They run on the same double progression, or in RPE mode the same weekly ramp (`RPE_BY_CYCLE_WEEK` 27486, 7.5 → 9), as every accessory. Nothing sets the day's load from a heavy single, and nothing tapers for a meet.
  - **Top single.** A daily top single rated on the RIR-based RPE scale is the standard autoregulated way to set a strength day's load (RTS/Tuchscherer practice [PRAC]). The scale is valid in trained lifters [ZOU16]. RPE loading matched or beat %1RM loading at equal sets and reps [HEL18]. A 14-study review found every autoregulation method raised 1RM [LAR21].
  - **The −10% back-off** is practice [PRAC]. It fits the app's own maths: a single at RPE 8 is 1/1.1 ≈ 91% of e1RM (`loadForRpeTarget` 27472). Fives at 90% of that (≈ 82% of e1RM) land near RPE 8.3, the same effort zone as the weekly ramp they replace.
  - **Peaking.** Tapers cut volume and keep intensity [TRA20]. North American lifters most often used a 7–10-day step taper, cutting volume-load by 41–50%, with their heaviest work about 2 weeks out [TRA21]. Elite lifters cut volume by about 59% [PRI16]. 3.5 or 5.5 days off didn't cost strength [PRI18]. The deload consensus also cuts volume rather than intensity [BELL23]. Audit §5 asks for "taper volume about 40–60% over the final 2 weeks".
  - **Not repeated here:** the audit's stall rule (3 sessions without a gain → change the variation) is BL-26's text option. The per-lift e1RM line is UX-10's.
- **Change.** Ships as **two versions**: part 1, then part 2, each with its own test, sabotage and What's New line.

  **Part 1: the top single (RPE mode only; no program data changes).**
  1. **`isTopSingleRow(ex, program)`**, a pure helper beside `rpeTargetFor` (27527). It's true only when all of these hold:
     - `program === 'powerlifting'` and `loadSuggestionMode === 'rpe'` (32660);
     - the name is Squat, Bench Press or Deadlift;
     - the row isn't custom, body-goal focus or a swapped substitute (`__isSubbed`);
     - `parseSetCount(ex.sets) >= 3` and `parseTopRep(ex.sets) <= 5`.

     At v3.528 that's d1 Squat, d2 Bench Press and d4 Deadlift, plus their twins in `PROGRAM_DAY_COUNT_VARIANTS.powerlifting` (17072). Bench `4×8` (d5) and the 1-day variant's Deadlift `1×5` are excluded. The rule lives in code, so no `ex:` key, slot or `__srcIndex` moves.
  2. **`singleRpeFor(peakPhase, inDeload)`** returns:
     - 8 normally;
     - 9 in part 2's `'peak'` phase and 7 in `'openers'`;
     - `null` in a deload week or the `'rest'` phase. With `null` there's no single, and set 1 is an ordinary set under the existing rule.
  3. **`topSingleSuggestion(setIdx, {e1rmLb, exName, bottomRep, singleRpe, lastSingleLb, todaySingleLb})`** returns display units:
     - **Set index 0:** `snapToLoadable(toDisplayWeight(loadForRpeTarget(e1rmLb, 1, singleRpe)), exName, 'down')`, 1 rep, reason `'top-single'`. When a previous single exists, it's capped at last single × 1.05, snapped down. One mis-rated set can't inflate next week's single by more than 5%.
     - **Index 1 or more:** base = today's logged single if there is one, else the index-0 suggestion. The weight is base × 0.90 snapped down, at `bottomRep` reps, reason `'backoff'`.
     - `null` when `e1rmLb` is `null`. The badge then gives words only: "Work up to a single that feels like RPE 8 (about 2 reps left), then the other sets 10% lighter."
  4. **`renderWorkout` (28713).** For a top-single row:
     - The set-row loop (29136) and the first-set call (29041) take `topSingleSuggestion` instead of `computeSuggestedSet`. The warm-up ramp then builds to the single, through the existing `chooseRampBasis` (28121).
     - The badge (28964) reads: "Top single at RPE 8 (about 2 reps left): around 360 lb. Then 4×5 at about 320 lb (10% lighter)."
     - The `.exercise` header gets `data-top-single="1"`.
  5. **Set to set.** `recommendNextSet` (30937) gains an optional fifth argument, `topSingle = {backoffPct: 0.9, prevWasSingle}`:
     - After the single (`prevWasSingle`), it returns `dir:'down'`, a weight of `floor(w × 0.9 / step) × step`, and `bottomRep` reps. The `why` text is "Back-offs: 10% under today's single".
     - After a back-off, it returns `same`: back-offs don't climb from set to set.

     `renderSetChips` (30973; the call is at 31000) passes it when `presc.dataset.topSingle` is set, with `prevWasSingle = Number(row.dataset.setIdx) === 1`. The other three callers keep four arguments and today's results.
  6. **Signals stay honest.** A top-single row feeds `analyzeProgressionSignal` from the back-offs: before `buildPastSessions`, each entry drops set index 0 when that set has `reps === 1` and the entry has 2 or more sets. The copy is fresh; nothing stored changes. This applies at all three signal sites: the heads-up (14594), the fit check (27720) and `renderWorkout` (28950).
     - Without this, the single becomes `topSetOf`'s top set (27227). The first session then reads as a `decrease` (1 rep under the 5-rep floor), and signal 3 never fires again.
     - `rpeCtx.e1rm` (28954) keeps the unstripped sessions, so the single feeds the e1RM through BL-34's RPE adjustment.

  **Part 2: the meet peak.**
  7. **A meet date**, stored in `window.storage` as `pl-meet-date` (an ISO date). It's set or cleared from a date field on the Powerlifting card in `renderProgramSelector` (15542), using the existing `expand-wrap` pattern, and shows only while Powerlifting is active. It's exported in backups like any other key; BL-68 only excludes `*-api-key`.
  8. **`peakPhaseFor(meetIso, dayIso)`.** Days out = the meet date minus `selectedLogDate`, so backdating reads the right day:
     - 8–14 days → `'peak'`;
     - 4–7 → `'openers'`;
     - 0–3 → `'rest'`;
     - anything else, including after the meet → `null`. Nothing is written when the peak ends.
  9. **`applyPeakVolume(exercises, phase)`**, beside `applyDeloadVolumeReduction` (26919), using the same `hasNumericSetPrefix`, `parseSetCount` and `replaceSetCount`:
     - `'peak'`: `max(1, round(n × 0.6))`;
     - `'openers'`: `max(1, floor(n × 0.5))`;
     - custom rows are untouched.

     On powerlifting d1, that's 14 sets → 9 in `'peak'` (−36%) and 14 → 5 in `'openers'` (−64%), about −50% across the two weeks [TRA21][PRI16].
  10. **In `renderWorkout` (28813–28824)**, when `activeProgram === 'powerlifting'` and the phase isn't `null`, `applyPeakVolume` replaces the whole deload/accumulation branch. A deload week inside the window doesn't cut a second time, and accumulation doesn't add sets.
  11. **Copy:**
      - `'peak'` single: "Heaviest single of the prep: RPE 9, no grinders."
      - `'openers'` single: "Your opener should feel like this: RPE 7."
      - `'rest'`: every lifting row's badge reads "Meet in N days: rest from lifting." with no ghost load (no suggestion is computed).
      - Counts are always given in sets (D15).
- **Acceptance criteria** (real invocations of the extracted helpers; `renderWorkout` can't be driven in jsdom, so its call sites are pinned as real-call counts with comments stripped):
  1. `isTopSingleRow` is true for powerlifting d1 Squat, d2 Bench Press and d4 Deadlift in RPE mode. It's false for:
     - d5 Bench `4×8`;
     - any row in progression mode;
     - `strength` d1 Squat;
     - a custom row, and a row with `__isSubbed`.

     A sweep over `PROGRAM_DAY_COUNT_VARIANTS.powerlifting` lists every true row; the 1-day Deadlift `1×5` is false.
  2. In lb with the default plates:
     - `topSingleSuggestion(0, {e1rmLb:400, exName:'Squat', bottomRep:5, singleRpe:8})` gives `{weight:360, reps:1}`;
     - index 2 with no single logged today gives `{weight:320, reps:5}`;
     - with `todaySingleLb:370`, index 1 gives 330.
  3. With `lastSingleLb:340` and e1RM 400, index 0 gives 355 (340 × 1.05 = 357, snapped down), not 360.
  4. `recommendNextSet({weight:'360', reps:'1', rpe:'8'}, '5×5', 5, false, {backoffPct:0.9, prevWasSingle:true})` gives weight `'320'`, reps `'5'`. With `prevWasSingle:false` and a back-off of 320×5 at RPE 7, it gives `dir:'same'`. Called with four arguments, both inputs give exactly v3.528's results.
  5. A Squat log, newest first:
     - today−7: `[{360,1,rpe 8}, {320,5}, {320,5}, {320,5}, {320,5}]`;
     - today−14: five sets of `{315,5}`.

     After the strip, `analyzeProgressionSignal(..., 'squat', 'powerlifting')` gives no `decrease`. Without the strip, the same log gives `decrease`, which proves the strip is doing the work.
  6. `singleRpeFor(null,false)` = 8, `('peak',false)` = 9, `('openers',false)` = 7, `('rest',false)` = `null`, `(null,true)` = `null`.
  7. `peakPhaseFor('2026-12-20', d)`:
     - 2026-12-06 (14 days out) and 12-12 (8) → `'peak'`;
     - 12-13 (7) and 12-16 (4) → `'openers'`;
     - 12-17 (3) and 12-20 (0) → `'rest'`;
     - 12-05 (15) and 12-21 → `null`.
  8. `applyPeakVolume` on the real powerlifting d1, `'peak'`: Squat `5×5` → `3×5`, Pause Squat `3×3` → `2×3`, Leg Press `3×8-10` → `2×8-10`, Weighted Sit-up `3×12` → `2×12`. In `'openers'`: `2×5`, `1×3`, `1×8-10`, `1×12`. A custom row is unchanged.
  9. Every other program is unaffected. Over every key of `programs` (iterate, and assert the count) and every `PROGRAM_DAY_COUNT_VARIANTS` day, `isTopSingleRow` is true only on Powerlifting rows.
  10. Real-call counts in `renderWorkout`: 1 `isTopSingleRow(`, 2 `topSingleSuggestion(` (the first-set and set-row sites), 1 `peakPhaseFor(`, 1 `applyPeakVolume(`. In `renderSetChips`: 1 `recommendNextSet(` call, which now passes a fifth argument.
  11. Part 2 only: `test-import-backup-full-replace.js` round-trips `pl-meet-date`. Snapshot the storage keys before and after calling the pure helpers: they write nothing.
- **Test plan:** new `test-powerlifting-top-single.js` (part 1) and `test-powerlifting-peak.js` (part 2).
  - They use the real `isTopSingleRow`, `singleRpeFor`, `topSingleSuggestion`, `loadForRpeTarget`, `rirFromRpe`, `snapToLoadable`, `getEquipment`, `BARBELL_STANDARDS`, `BARBELL_EXERCISES`, `isBarbellExercise`, `toDisplayWeight`, `parseSetCount`, `parseTopRep`, `parseBottomRep`, `recommendNextSet`, `buildPastSessions`, `topSetOf`, `analyzeProgressionSignal`, `peakPhaseFor`, `applyPeakVolume`, `hasNumericSetPrefix`, `replaceSetCount`, `programs` and `PROGRAM_DAY_COUNT_VARIANTS`.
  - Sabotage:
    - drop the strip, and criterion 5 fails;
    - drop the 1.05 cap, and criterion 3 fails;
    - swap the `'peak'` and `'openers'` factors, and criterion 8 fails.
- **Files:**
  - `index.html`:
    - new helpers beside `rpeTargetFor` 27527;
    - `applyPeakVolume` beside 26919;
    - `renderWorkout` 28813–28824, 28950–28964, 29041, 29136, plus the header markup;
    - `getSessionHeadsUpInsight` 14594 and `computeProgramFitTrend` 27720;
    - `recommendNextSet` 30937, and `renderSetChips` 30973–31000;
    - `renderProgramSelector` 15542 (part 2);
    - `APP_VERSION` 7625 and `WHATS_NEW` 7643.
  - `sw.js` and the two tests.
  - **Guards (expected unchanged; re-pin only if one breaks, and name it in the PR):**
    - `test-next-set-recommendation.js`, `test-set-chips.js` and `test-exercise-logger.js`: four-argument `recommendNextSet`;
    - `test-gym-set-chips.js` and `test-gym-warmup-chips.js`: `renderSetChips`, whose blocks have no `data-top-single`;
    - `test-rpe-safety-caps.js`, `test-deload-signal-week-awareness.js` and `test-today-workout-emoji.js`: `buildProgressBadge`;
    - `test-program-fit-trend.js`, and the four `getSessionHeadsUpInsight` suites (`test-cycle-phase-nutrition-insight.js`, `test-region-override.js`, `test-supplement-condition-cycle-nudge.js`, `test-today-emoji-free.js`);
    - the seven `wireSetsBlock` suites that stub `buildPastSessions`;
    - `test-volume-modifier-gate.js` and `test-accumulation-accessory-add.js`: the deload/accumulation branch;
    - `test-program-overview.js`, `test-cycle-tracking-opt-out.js` and `test-profile-save-zero-value.js`: `renderProgramSelector`, part 2;
    - `test-import-backup-full-replace.js`: part 2.
- **Risk:**
  - **Needs BL-34 (slot 81).** Without BL-34's RPE-adjusted e1RM, a single is read as a 1-rep max (Epley). Then 360×1 gives e1RM 372, and the next single comes out at 335: the single ratchets down every week. Also after BL-08 (slot 10), BL-26 (26) and BL-72/BL-74.
  - Back-off sets show more weight in set 1 than the 5×5 lifter is used to. The What's New line says so, and it's RPE mode only.
  - The three signal call sites must agree, or the fit check will call Powerlifting under-progressing.
- **Tools:** `code-review` at high (progression path).
- **Owner answer (2026-11-09, PR #99, "41a"):** (a), both: the top single in RPE mode, plus the stored meet date (`pl-meet-date`) and the two-week taper. Build both parts as written, as two versions.
- **Status:** ready (after Phase 3, after BL-34). Slot 88a.

### BL-42: Olympic % bands per lift, with a miss counter
- **Why:**
  - Olympic scores **F** for progression in the audit: "+10 lb Epley-based DP on snatch". Since v3.519 (BL-02), `oly` has no RPE target, so Snatch `5×2`, Clean & Jerk `5×2`, the pulls and the power variants (`programs.oly` 9925) run on plain double progression. That's +10 lb today, and +5 lb after BL-24. Nothing ties a weight to the lifter's best lift, and nothing reacts to a missed lift.
  - Weightlifting is coached by percentage zones of the competition lifts. Prilepin's table pairs 70–80% with 3–6 reps per set, 80–90% with 2–4, and 90%+ with 1–2 [PRIL]. The program's own comment calls its doubles "coaching-school consensus" (9931–9941), and this item stays inside that.
  - Pulls without a catch can be loaded above the lift's own max [SUC15].
  - Coaches limit misses, because a missed lift rehearses a failed pattern. The rule thresholds here are practice; no published numbers were found [MISS].
  - **Precondition, done first: BL-77 (slot 9c).** Since BL-77, a 0-rep set is a miss and never a made lift (`topSetOf`, `saveExSet`'s PR check, `maxWeightEver`, and so `reconstructAllPRs`). BL-42's reference max and miss counter rely on that. The owner pulled it forward on 2026-11-09.
- **Change:**
  1. *(Moved to BL-77, slot 9c, which ships first.)* The steps below assume a 0-rep set is already a miss.
  2. **`OLY_BAND_LIFTS`**, beside `rpeTargetFor` (27527): Snatch → ref Snatch, `comp`; Clean & Jerk → ref Clean & Jerk, `comp`; Power Snatch → ref Snatch, `power`; Power Clean → ref Clean & Jerk, `power`; Snatch Pull → ref Snatch, `pull`; Clean Pull → ref Clean & Jerk, `pull`.
     - Clean pulls are set against the clean & jerk, which most lifters jerk less than they clean, so the band errs light.
     - Snatch Balance, Overhead Squat, Jerk Dip Squat, Push Press and the squats keep today's progression.
  3. **`OLY_BANDS`**, as % of the reference, by kind and cycle week (`cycleWeekOf` 26796; the deload is the existing `isDeloadWeek` flag):

     | kind | wk 1 | wk 2 | wk 3 | wk 4 | deload |
     |---|---|---|---|---|---|
     | `comp` | 70–75 | 75–80 | 80–85 | 85–90 | 60–70 |
     | `power` | 55–60 | 60–65 | 65–70 | 70–75 | 50–60 |
     | `pull` | 90–95 | 95–100 | 100–105 | 105–110 | 80–90 |

     - `comp` doubles sit inside Prilepin's 70–90% zones [PRIL].
     - `power` triples are set against the full lift: a power max is commonly about 80–85% of the full lift [PRAC], so this is about 65–90% of a power max.
     - `pull` follows [SUC15], staying below its 120% figure.
  4. **`olyReferenceMax(entries, todayIso)`**: the heaviest weight with `reps >= 1` in the 84 days before today. It reads the reference lift by name through `readExCorpus` (41226) and `groupCorpusByExercise` (41699), so Snatch Pull reads the snatch, and through BL-51's `entriesForExercise` where it applies. It's `null` when there's no such set.
  5. **`olyBandFor(name, week, inDeload, refLb)`** returns `{lo, hi}` in display units. `lo` snaps up and `hi` snaps down (`snapToLoadable`). If they cross, both become the snapped midpoint. It returns `null` when the lift isn't listed or there's no reference.
  6. **Render.** Only when `activeProgram === 'oly'` (default days and variants, 16810):
     - `renderWorkout` reads the corpus once and sets `rpeCtx.band` (28954).
     - `computeSuggestedSet` (27983) returns `{weight: lo, reps: bottomRep, reason: 'band'}` for working sets when `rpeCtx.band` exists, in both load modes. The RPE path stays unreachable, because `rpeTargetFor` is `null` for `oly`.
     - The badge (`buildProgressBadge` 27888, through its technique-lift branch, which keeps the "Technique lift:" prefix) reads: "Technique lift: week 2, 75–80% of your best snatch (200 lb): 150–160 lb. Every rep fast; a slow or pressed-out rep counts as a miss."
     - With no reference, today's double progression applies (BL-24's 5 lb `oly` floor), plus "Week 4's heavy singles set your reference."
     - The header gets `data-oly-band="1"`.
  7. **Week 4, `comp` lifts only.** After the prescribed doubles, with no miss so far today, the lifter may add up to 3 singles at 90–95%, stopping at the first miss. That's 13 reps in total, 3 of them at 90%+, inside [PRIL]. A set with an index beyond `parseSetCount(ex.sets)` is a single (target 1 rep). The best made single becomes the new reference, which is how the bands rise.
  8. **`olyMissAdvice(doneSets, setsStr)`**, over today's logged sets for the row, in order (`{weight, reps, setIdx}`):
     - the target is `parseTopRep` below `parseSetCount`, and 1 beyond it;
     - misses per set = `max(0, target − reps)`.

     It returns:
     - 3 or more misses today → `{type:'stop'}`: "Three misses today: finish this lift and move on."
     - 2 or more misses at the last set's weight → `{type:'drop', weight}`: "Two misses at 170 lb: drop to 160 lb and make clean reps before going back up." The weight is last − max(5% of last, smallest loadable step), snapped down.
     - otherwise `null`.

     `renderSetChips` (30973) calls it before `recommendNextSet` when the header has `data-oly-band`, and its result wins.
  9. **The badge adds last session's misses** when there were any, counted the same way: "Last session: 2 misses at 170 lb."
- **Acceptance criteria** (real invocations; `renderWorkout` call sites are pinned as real-call counts with comments stripped):
  1. *(BL-77's criteria; they must still pass. `test-zero-rep-miss.js` runs unchanged.)*
  2. `olyReferenceMax` over entries 200×2 (80 days ago), 210×0 (10 days ago) and 190×2 (5 days ago) returns 200. With only an entry 85 days old, it returns `null`.
  3. In lb with the default plates:
     - `olyBandFor('Snatch', 2, false, 200)` = 150–160;
     - `('Snatch Pull', 1, false, 200)` = 180–190;
     - `('Power Snatch', 4, false, 200)` = 140–150;
     - `('Snatch', 1, true, 200)` = 120–140.

     In kg, `('Snatch', 1, false, 100)` = 70–75.
  4. Real `computeSuggestedSet` with `rpeCtx.band = {lo:150, hi:160}` returns weight 150 with reason `'band'`, in both load modes. A counting stub of `loadForRpeTarget` records 0 calls. BL-02's criterion 2 in `test-rpe-safety-caps.js` (no band) passes unchanged.
  5. `olyMissAdvice` on `5×2`:
     - [170×2, 170×1, 170×1] → drop to 160;
     - [170×2, 170×1] → `null`;
     - [170×1, 165×1, 160×1] → stop (3 misses, no two at one weight);
     - a set at index 5 with 1 rep → 0 misses (a week-4 single).
  6. Every other program is unaffected: real `computeSuggestedSet` without `band` returns v3.528's outputs over a fixture snapshot that includes Power Clean on a non-oly row.
  7. Real-call counts: 1 `readExCorpus(` and 1 `olyBandFor(` in `renderWorkout`, both behind the program check; 1 `olyMissAdvice(` in `renderSetChips`.
  8. No render writes anything (snapshot the storage keys).
- **Test plan:** new `test-oly-bands-and-misses.js`.
  - It uses the real `topSetOf` (as BL-77 left it), `groupCorpusByExercise`, `olyReferenceMax`, `olyBandFor`, `OLY_BANDS`, `OLY_BAND_LIFTS`, `cycleWeekOf`, `snapToLoadable`, `getEquipment`, `computeSuggestedSet`, `olyMissAdvice`, `parseSetCount`, `parseTopRep` and `parseBottomRep`.
  - Sabotage:
    - make `olyReferenceMax` accept `reps >= 0`, and criterion 2 fails (the 210×0 miss becomes the reference);
    - drop the 84-day window, and criterion 2 fails;
    - count misses per session instead of per weight, and criterion 5's second case fails.
- **Files:**
  - `index.html`:
    - the new consts and helpers beside 27527;
    - `computeSuggestedSet` 27983, `buildProgressBadge` 27888;
    - `renderWorkout` 28954 plus the header markup;
    - `renderSetChips` 30973–31000;
    - `APP_VERSION` 7625 and `WHATS_NEW` 7643.
  - `sw.js` and the test.
  - **Guards:**
    - `test-zero-rep-miss.js` (BL-77);
    - `test-rpe-safety-caps.js`, `test-deload-signal-week-awareness.js` and `test-today-workout-emoji.js`;
    - the four `renderSetChips` suites;
    - the six `readExCorpus` suites;
    - BL-24's increment test.
- **Risk:**
  - **The reference only rises through made heavy lifts.** That's why week 4 has its singles. A lifter who never takes them keeps their bands.
  - **Order:** after BL-77 (slot 9c), BL-24 (slot 22), BL-51 (9a) and BL-54 (one name per exercise, so the corpus groups Snatch once).
- **Tools:** `code-review` at high (the progression path).
- **Owner answer (2026-11-09, PR #99, "42a"):** (a). A miss is logged as fewer reps than prescribed (0 means the first rep was missed), with no new field. The week-4 optional singles are approved. The 0-rep fix is pulled forward as BL-77.
- **Status:** ready (after Phase 3, after BL-77). Slot 88b.

### BL-44: Bodyweight progression ladders (H-8, part 2)
- **Why:**
  - Calisthenics and Bodyweight score **F** for progression (audit H-8). BL-11 (slot 27) adds +1 rep or +5 s, and above 15 reps or 60 s says "Ready for a harder variation" without naming one. Front Lever Hold `4×10-15s` (calisthenics d2) is the full skill, with no easier rung to train on. Pull-ups `4×AMRAP` (bodyweight d2) offers nothing to someone who can't do one.
  - Progressive overload is the core recommendation [ACSM26]. Push-up variations progressed by leverage raised bench 1RM like bench training did [KOT18]. The load of each variation is measured [EBB11]: knee 49% of body mass, hands on a 30 cm box 55%, floor 64%, feet on a 30 cm box 70%.
  - Hypertrophy is similar across a wide rep range near failure, but strength favours heavier loads [SCH21]. Past about 15 reps, a harder variation serves strength better than more reps.
  - Lever and L-sit progressions are coaching practice [PRAC].
  - **Audit correction:** H-8 orders the push-up ladder "wall → incline → knee → floor → decline". [EBB11] puts the knee push-up (49%) below a 30 cm incline (55%). This ladder follows the measurements, and the Incline Push-up cue names the 30 cm height.
- **Change:**
  1. **`PROGRESSION_LADDERS`**, beside `SUBSTITUTION_MAP` (44169), as audit H-8 placed it. Easiest to hardest; * marks a new library entry:
     - push-up: Wall Push-up → Knee Push-up* → Incline Push-up* → Push-up → Decline Push-up;
     - pike: Pike Push-up → Elevated Pike Push-up*;
     - pull-up: Negative Pull-up* → Pull-ups (or assisted);
     - front lever: Tuck Front Lever* → Advanced Tuck Front Lever* → Straddle Front Lever* → Front Lever Hold;
     - L-sit: Tuck L-sit Hold* → L-sit Hold;
     - pistol: Box Pistol Squat* → Pistol Squat.

     **Deliberately left out:** bench dip → bar dip. A bench dip loads the shoulder at end-range extension, so it isn't a safe regression [PRAC]. Both stay as `EXERCISE_SUBS` alternatives, as today.
  2. **`listedSubsFor(name)`** is the one list of what a slot may be swapped to: `EXERCISE_SUBS[name]` first, then the rungs of `name`'s ladder not already listed, easiest first. It's used at all three `EXERCISE_SUBS` reads:
     - `applyExerciseSubs` (27101), including BL-73's "only if listed" check;
     - `openExerciseSubModal` (27274): options are the default, the existing alternatives, then rungs tagged "Easier" or "Harder";
     - the swap control's `hasSubs` (29231).

     `EXERCISE_SUBS` itself is unchanged, so its "exactly 2 alternates" invariant (`test-exercise-substitution.js` 133–139) holds.
  3. **`ladderStep(ex, log, program)`** returns `{dir:'up'|'down', to}` or `null`. It reads the row's own history: the rung's `:sub:` key when the row is swapped.
     - **Up:** BL-11's `suggestRepProgression` verdict is "harder variation" (every set above 15 reps or 60 s in 2 consecutive sessions). Or, for a hold prescription whose top is 30 s or less (levers, L-sits), every set reached that top in 2 consecutive sessions.
     - **Down:** every set fell below the prescription's bottom in 2 consecutive sessions. On an AMRAP, the first set was under 5 reps in both.
     - `to` is the neighbouring rung. At the top of a ladder, "up" gives words only: "Add load or a 3-second lowering", and only if the row has a weight field.
     - Returns `null` on `medical` and `senior` (as BL-11), on custom and body-goal rows, and on rows with no ladder.
  4. **Copy.** BL-11's words become "Ready for Decline Push-up: tap Swap and pick it." or "Too hard today? Knee Push-up is one step easier: tap Swap."
     - Nothing swaps by itself. The picker's existing write (`subSelectionKey`, through BL-72's `slotIdOf`) does it on the user's tap.
     - Each rung keeps its own `:sub:` history, so no history moves.
  5. **Library.** Nine `content-exercises.js` entries, each with the category of its ladder's base (so `regionsForExercise` and the resting-region flags match the base, and no `EXERCISE_REGION_OVERRIDE` line is needed), a `videoQuery`, and these 3 cues (each 24 words or fewer):
     - **Knee Push-up** (`push`): "Knees on a mat; hips in line with shoulders and knees, no bend at the waist." / "Lower your chest to a fist's height off the floor, elbows about 45° from your body." / "Press the floor away; at 15 clean reps, move to the incline push-up."
     - **Incline Push-up** (`push`): "Hands on a sturdy box or step about 30 cm (12 in) high, shoulder-width apart." / "Body straight from head to heels; lower your chest to the edge, elbows about 45°." / "A lower box is harder; at 15 clean reps, move to floor push-ups."
     - **Elevated Pike Push-up** (`shoulder`): "Feet on a box, hands on the floor, hips stacked high over your shoulders." / "Lower the top of your head toward a spot just ahead of your hands, elbows tracking back." / "Press back to straight arms; end the set when your hips start to drop."
     - **Negative Pull-up** (`pull`): "Jump or step up so your chin is over the bar." / "Lower yourself slowly, over 3–5 seconds, to a full hang with straight arms." / "Step back up rather than pulling; once you can do 3 strict pull-ups, switch over."
     - **Tuck Front Lever** (`pull`): "Hang with straight arms, shoulder blades pulled down and back, knees tucked to your chest." / "Lift until your back is horizontal and your hips are level with your shoulders." / "Hold 10-15 s; stop when your back rounds or your elbows bend."
     - **Advanced Tuck Front Lever** (`pull`): "From the tuck lever, open your hips until your back is flat; knees stay bent." / "Arms locked straight and shoulders pressed down; hips level with your shoulders." / "Hold 10-15 s; go back to the tuck when your back won't stay flat."
     - **Straddle Front Lever** (`pull`): "Legs straight and spread wide; the wider the straddle, the easier the hold." / "One horizontal line from shoulders to feet, arms locked straight." / "Hold 10-15 s; narrow the straddle as you get stronger, then close the legs."
     - **Tuck L-sit Hold** (`core`): "Hands on parallettes or the floor beside your hips, arms locked straight." / "Press your shoulders down hard and lift your hips, knees tucked to your chest." / "Hold 10-20 s; extend one leg at a time when it gets easy."
     - **Box Pistol Squat** (`lunge`): "Stand on one leg in front of a box, the other leg reaching forward." / "Sit back slowly to touch the box without dropping; heel down, knee over toes." / "Stand without rocking; lower the box as you get stronger."
- **Acceptance criteria** (real `listedSubsFor`, `applyExerciseSubs`, `EXERCISE_SUBS`, `PROGRESSION_LADDERS`, `exerciseInfo` and `regionsForExercise`; the real `openExerciseSubModal` in jsdom with the real modal markup):
  1. `listedSubsFor` gives:
     - `'Push-up'` → `['Bench Press','Decline Push-up','Wall Push-up','Knee Push-up','Incline Push-up']`;
     - `'Front Lever Hold'` → the three lever rungs;
     - `'Bench Press'` → exactly `EXERCISE_SUBS['Bench Press']`.

     A sweep: for every name not in a ladder, `listedSubsFor` equals `EXERCISE_SUBS` (or `undefined` when absent).
  2. Real `applyExerciseSubs`:
     - a stored 'Knee Push-up' on bodyweight d1 slot 0 applies (`__isSubbed`);
     - a stored 'Front Squat' there doesn't (BL-73 still holds);
     - a stored 'Tuck Front Lever' on calisthenics d2 slot 1 applies. At v3.528 this fails at the early return: Front Lever Hold isn't in `EXERCISE_SUBS`.
  3. `ladderStep`:
     - Push-up `4×AMRAP`, two sessions with every set at 16 → up to Decline Push-up;
     - first sets of 4 in both sessions → down to Incline Push-up;
     - one session → `null`;
     - a Tuck Front Lever row on `4×10-15s`, two sessions of 15 s on every set → up to Advanced Tuck Front Lever;
     - Front Lever Hold at its top → `null`;
     - Pistol Squat `3×5-8/leg`, two sessions of 3 reps on every set → down to Box Pistol Squat (needs BL-76's per-limb parse).
  4. Medical, Senior, custom and body-goal rows → `null`.
  5. Real `openExerciseSubModal` for bodyweight d1 Push-up lists 6 options: Default on Push-up, "Easier" on Wall, Knee and Incline, "Harder" on Decline. Tapping Knee Push-up writes the slot's selection key with the value 'Knee Push-up'.
  6. Each of the 9 new names has an `exerciseInfo` entry, with its base's category and 3 cues of 24 words or fewer. `regionsForExercise` equals the base's.
  7. Real-call counts: 3 `listedSubsFor(` call sites, and 1 `ladderStep(` in `renderWorkout`. A render writes nothing (snapshot the storage keys).
- **Test plan:** new `test-bodyweight-ladders.js`. Sabotage:
  - point `applyExerciseSubs` back at `EXERCISE_SUBS`, and criterion 2's lever case fails;
  - drop the 2-session rule, and criterion 3's one-session case fails.
- **Files:**
  - `index.html`:
    - `PROGRESSION_LADDERS` and `listedSubsFor` beside 44169;
    - 27101, 27274, 29231;
    - `ladderStep` beside BL-11's helper, near `computeSuggestedSet` 27983;
    - `APP_VERSION` 7625 and `WHATS_NEW` 7643.
  - `content-exercises.js` (9 entries), `sw.js`, the test.
  - **Re-pins** (both count exercises):
    - `test-concise-cues.js` 45–48: +9 exercises and +27 cues on whatever the base commit holds (321/971 at v3.528; BL-60 alone adds 12/36), with a dated note;
    - `test-safety-cues.js` 99–109: the exercise count, plus the 9 names in its new-key handling.
  - **Guards:**
    - `test-exercise-substitution.js` (its 2-alternate invariant; BL-67's no-jump-crossing case);
    - `test-exercise-swap-tap-target.js` and `test-superset-field-chaining.js` (stub the picker);
    - `test-region-override.js`;
    - the search suites that index `exerciseInfo` (`test-search-index-freshness.js`, `test-global-search-techniques.js`, `test-search-2-0.js`);
    - BL-11's `test-bodyweight-progression.js`.
- **Risk:**
  - **The picker gets longer** on six exercises.
  - **A rung swapped on a calisthenics weighted slot keeps the slot's weight field.** That's intended: weighted calisthenics is normal (BL-56).
  - **Order:** after BL-11 (27), BL-56 (26a), BL-60 (31a), BL-73 (8b), BL-72 (8a) and BL-76.
- **Tools:** none extra.
- **Status:** ready (after Phase 3) (slot 88c). No new stored data and no program-shape change: the rungs use the existing selection key and `:sub:` history.

### BL-45: Athletic jump and sprint metrics
- **Why:**
  - Athletic scores **W** for progression: "jumps don't progress; no tracking metric". Audit §5 asks for jump distance and sprint times as performance metrics, and for stopping sets on quality.
  - Today a Broad Jump set stores only reps. `jump` is a non-distance category (`isDistanceExercise` 32744 is "category is cardio"). Sprint Intervals `6×40yd` (athletic d6) gets a reps field and a distance in metres, but no time.
  - **Evidence:**
    - Jump performance is a validated monitoring signal. The **average** of a session's jumps was more sensitive than the **best** jump for detecting fatigue and supercompensation [CLA17].
    - Loss of velocity, or of jump height, within a session tracks fatigue [SMG11].
    - Sprint work is done near-fresh, with long rests [HAU19].
    - Hand timing reads about 0.22 s (about 4%) faster than electronic over 40 yd [MAY10], so a hand time is only ever compared with hand times.
    - Contact guides: about 80–100 ground contacts per session for beginners, 100–120 for intermediates, 120–140 for advanced [NSCA-PLY].
- **Change:**
  1. **Broad Jump distance.** An optional "Best jump" input on Broad Jump rows, wherever it's prescribed (28 slots at v3.528), in cm for km users and in for mi users.
     - It's stored as `jump` (whole centimetres) on the set, written only when present: the same additive rule as `distance` and `note` (`saveExSet` 28459).
     - It isn't `distance`: that field is metres, and every cardio reader would count a jump as a run (`distanceOf` 31585, `computeWeeklyCardio`, the chip's `setChipLabel`).
  2. **Sprint time.** An optional "Time (s, hand-timed)" input on `Sprint Intervals` rows, stored as `secs` (2 decimals), under the same rule.
  3. **Saving.**
     - `saveExSet` gains one optional trailing argument, `extra = {jump, secs}`. The row's save (`wireSetRow`, 32160–32174) passes it when either input exists, so a set-sheet edit, which re-saves through the row, keeps both values.
     - "Same as last" (32075) doesn't copy them: they're measurements of the day.
     - Every other caller is unchanged.
  4. **`qualityCutoff(kind, todayValues)`** (text only, never automatic):
     - **jump:** a set whose best is more than 10% under today's best set → "That jump was 11% short of today's best: stop jumps for today." [PRAC, SMG11 indirect].
     - **sprint:** a rep more than 5% slower than today's fastest → "Speed has dropped 6%: stop sprints for today." [PRAC]. Both thresholds are practice; no trial sets them.
  5. **`jumpSessionStats(log)`** gives the badge line "Session average 248 cm (last time 240 cm)", using the mean of each session's logged set bests [CLA17]. Sprints are the same, with mean time.
     - No PR event and no share-card figure (D15; `reconstructAllPRs` stays weight-only).
  6. **`countGroundContacts(rows)`**: logged reps on `jump`-category rows, ×2 for `/leg` prescriptions. On Athletic days only (`programs.athletic` 10006 and its variants, 17613), the first jump row's badge adds "Ground contacts so far today: 47 (guide: about 100 per session)". Display only.
- **Acceptance criteria** (real invocations; the `renderWorkout` call site is pinned as a real-call count):
  1. Real `saveExSet` with `extra = {jump:245}` on a Broad Jump row stores `{weight:null, reps:5, rpe:null, jump:245}`. Without `extra`, the stored set is byte-identical to v3.528's (no `jump` or `secs` key).
  2. `qualityCutoff`:
     - `('jump', [245, 240, 218])` → stop (218 < 220.5);
     - `('jump', [245, 240, 222])` → `null`;
     - `('sprint', [5.10, 5.20, 5.40])` → stop (5.40 > 5.355);
     - `('sprint', [5.10, 5.20, 5.30])` → `null`.
  3. `jumpSessionStats` over sessions with set bests [240, 236, 244] then [246, 250, 248] reads 248 now and 240 last time.
  4. `countGroundContacts`:
     - athletic d1 with reps logged as prescribed (Box Jump 4×5, Broad Jump 3×5, Trap Bar Jump Squat 4×3) → 47;
     - athletic d4 (Depth Jump 4×5 and Single-Leg Bound 3×6/leg) → 56.
  5. Real `distanceOf` and `computeWeeklyCardio` give v3.528's values for a corpus that includes Broad Jump sets carrying `jump` (proves no cardio reader picks it up).
  6. 96 in entered by a mi user stores 244 (cm).
  7. Real-call count: 1 `countGroundContacts(` in `renderWorkout`, behind the Athletic check.
  8. `test-import-backup-full-replace.js` round-trips `jump` and `secs`.
- **Test plan:** new `test-athletic-metrics.js`, with the real `saveExSet` (stubbed storage), `qualityCutoff`, `jumpSessionStats`, `countGroundContacts`, `distanceOf`, `computeWeeklyCardio` (stubbed `readExCorpus`) and the real `wireSetsBlock` for the save path. Sabotage:
  - read jumps through `distance`, and criterion 5 fails;
  - drop the `/leg` doubling, and criterion 4's d4 case fails.
- **Files:**
  - `index.html`:
    - `saveExSet` 28459;
    - the set-row markup in `renderWorkout` (near 29170) and `wireSetRow` 32160–32174;
    - the new helpers beside `computeSuggestedSet` 27983;
    - `APP_VERSION` 7625 and `WHATS_NEW` 7643.
  - `sw.js` and the test.
  - **Guards:**
    - the eleven `wireSetsBlock` suites (they stub `saveExSet` and `isDistanceExercise`; a new optional argument is harmless);
    - `test-partial-set-reactions.js` (what counts as a real set: a jump value alone doesn't make one, reps still do);
    - `test-open-screen-2-0.js` (`distanceOf`);
    - `test-import-backup-full-replace.js`;
    - `test-configurable-training-days.js` 489–527 (the watersports days that must not contain Broad Jump or Sprint Intervals: unaffected, no slot moves);
    - BL-55's `test-cardio-distance-gate.js`.
- **Risk:**
  - **Two new stored fields.** They're additive and optional, so no migration is needed.
  - **Hand timing is noisy.** The label says "hand-timed", and times are only compared with the same person's own hand times.
  - **Order:** after BL-55 (13c), BL-56 (26a), BL-61 (6c) and BL-14/57 (sprint rest).
- **Tools:** none extra.
- **Owner answer (2026-11-09, PR #99, "45a"):** (a), both optional fields: `jump` (cm) on Broad Jump sets and `secs` (hand-timed) on sprint reps. They're additive like `distance` and `note`, so no migration is needed.
- **Status:** ready (after Phase 3; after BL-55 and BL-61). Slot 88d.

### BL-79: Drop set adds a set at a challenging lower weight
- **Why:**
  - **Owner, 2026-11-24:** "take a look at the drop set button, I'm not sure it's functional anymore ... when drop set is pressed it should add a set at a lower weight that is an appropriate drop to challenge."
  - **It is broken today: you can't log a drop set.** Checked in Playwright Chromium at 402×874 against v3.646, with the harness fixture (Strength & Size, Day 1, Bench Press sets 1–2 logged):
    - None of the 40 `.set-drop-btn` buttons is visible. The raw set rows they sit on are `display:none` outside gym mode (`#exerciseList .sets-block > .set-row`, 1159) and in gym mode (5547). Both rules date from v3.609 (UX-29), and the chips and the set sheet now do the logging.
    - The only reachable control is the set sheet's **Drop set** (8139), opened from a cover chip or a Then chip. Tapping it closes the sheet, opens the exercise and clicks the hidden row button (35092–35100). That appends an empty drop row inside the hidden set row: its height is 0, focus doesn't move to it, and nothing on screen changes. Repeated taps stack more invisible empty rows.
    - The rows carry no suggestion: `buildDropRowsHtml([{}])` (30913) gives a blank weight and blank reps.
    - The save path still works underneath. Filling the hidden row's inputs by script stored `drops:[{weight:145,reps:8}]` under Bench set 2 (`saveExDropSet`, 31144). It survived a reload, but no chip, sheet or cover shows it. So since v3.609, drops are counted in volume (`dropVolumeOf`, 29680) and in the CSV (38488), but nowhere in the UI.
    - Screenshots (session scratchpad): `dropset-02-set-sheet-from-cover.png`, `dropset-03-after-drop-tap.png`.
  - **Evidence for the rule:**
    - Sødal et al. 2023 (*Sports Med Open* 9:66; meta-analysis of 6 studies): drop sets build muscle about as well as traditional sets, in about a half to a third of the time. The usual method is to take the set to failure, then cut the load by "around 20–25%" with no rest.
    - The included studies used 20% per drop (Angleri 2017, Fink 2018, Fisher 2016's two-drop arm), 30% (Fisher's single drop), and 20% then 10–15% (Varović 2021). Most used 1–2 drops; Fink used 3.
    - Schoenfeld & Grgic 2018 (*Strength Cond J* 40(6)) describe the same thing: a 20–25% drop, to or near failure, as a hypertrophy technique, not a strength one.
- **The rule:**
  1. **Drop 1 is 25% lighter than the parent set**, the middle of the 20–30% the studies used. **Drop 2 is 20% lighter than drop 1** (about 60% of the parent), as in Varović's smaller second drop and Fisher's 20% drops. There are at most 2 drops per set.
  2. **What a drop is taken from:**
     - If the parent set is logged, the drop comes from its logged weight.
     - If not, it comes from the weight the set sheet shows, which is the chip's own suggestion or prescription. The sheet opens on that value.
     - Drop 2 comes from drop 1's weight as entered. If the person changed drop 1, drop 2 follows their number.
  3. **Rounding is the same path every other suggestion takes, with no new rule.** `computeSuggestedSet` gets a `{type:'drop', n}` signal, handled as its first branch after the null check. It must sit before the RPE-mode short-circuit, or RPE mode would swallow it. It returns `{weight: snap(scale(priorSet.weight, n === 1 ? 0.75 : 0.80), 'down'), reps: null, reason: 'drop'}`.
     - That is the function's own `scale`: round to 2.5 kg or 5 lb, never above the starting weight. Then its own `snap`, which is `snapToLoadable(…, 'down')` and reads the person's bar, plates and dumbbell step from `getEquipment()`.
     - The snap goes down because a drop rounded up would not be a drop. A barbell drop then lands where `platesPerSide` can load it.
     - Units work as they do for every other suggestion. The input is canonical lb, the output is display units, and the save goes through `toCanonicalLb`, as `saveDrop` already does (36299).
  4. **The lightest-load floor.** If the snapped drop is not lighter than the parent, it goes one loadable step lower instead (`setSheetWeightStep`: twice the smallest plate on a barbell, the dumbbell increment, else 5 lb or 2.5 kg). On a barbell that step can't go under the bar. If nothing lighter is loadable, there's no number, and the drop line says "Already at the lightest load".
     - Worked examples (lb unless noted, default equipment):
       - Bench 185 → 140 → 110;
       - a 100 kg squat → 75 → 60 kg;
       - a 15 lb dumbbell → 10;
       - a 10 lb dumbbell → 5, through the floor;
       - an empty 45 lb bar → no number.
  5. **The effort cue reuses the existing RIR words, with no new vocabulary.**
     - Compound categories (`COMPOUND_CATEGORIES`) get `RIR_TARGETS.compound.words`, "Stop 1–3 reps short".
     - Everything else gets `RIR_TARGETS.isolation.words`, "Stop 0–2 reps short".
     - The line reads, for example: "Drop 1 · 25% lighter, no rest · Stop 0–2 reps short".
     - Reps are not suggested. After a set near failure, reps at the lighter load are the result, not the target (none of the six studies prescribed a number). The reps field shows "reps" and stays empty.
  6. **Where Drop set doesn't appear.** One predicate, `dropSetEligible(ex, program, inDeload)`, decides. It builds on `targetRirLabel` (30452), so it already knows cardio, core, mobility, AMRAP, timed and unit prescriptions. It returns false for:
     - `noWeight` rows (push-ups, pull-ups, planks): there's no load to drop;
     - distance rows (`isDistanceExercise`) and timed rows (`getSetFieldUnit(sets) !== 'reps'`);
     - rows where `targetRirLabel` returns `null` (cardio, core, mobility, stretches, AMRAP);
     - rows where `targetRirLabel` returns `RIR_TARGETS.speed` (oly, jumps, throws, strikes), and technique work (`exerciseInfo[name].technique`): a drop set to failure is the opposite of speed work;
     - rows where it returns `RIR_TARGETS.clinical`: the Medical styles (`MEDICAL_STYLES`, including prenatal) and Senior. Their RPE is capped at 7 (BL-02), and work to failure doesn't belong there;
     - rows where it returns `RIR_TARGETS.deload`: a deload week asks for 3–4 RIR;
     - warm-ups, which never get the control: they live in `entry.warmups` and their chips don't open the set sheet.
  7. **It never counts as progression or a PR. All of this is unchanged:**
     - drops live in `set.drops`, nested under their parent;
     - `topSetOf`, `sessionTopOf`, `isMissedSet`, `maxWeightEver`, `saveExSet`'s `priorMax`/`isPR`, `buildPastSessions`, the progression signal and the muscle ledger all read `entry.sets` only;
     - `volumeOf` already adds drop tonnage, which stays;
     - saving a drop doesn't start the rest timer: `saveExDropSet` never calls `noteRestAchieved`, and there's no rest between drops.
     
     No stored shape changes, so no migration is needed.
- **Change** (`index.html`; set sheet only, see owner Q2):
  1. **`computeSuggestedSet`** (30728) gets the `drop` branch, as in rule 3, ahead of the RPE short-circuit. Everything else in it stays as it is.
  2. **`dropSetEligible`** goes beside `targetRirLabel`, as in rule 6. `renderWorkout` renders `.set-drop-btn` (31971, and the add-set path at 36430) only when it returns true. A row that already has drops keeps its `.set-drop-wrap` (31975), so old data still renders. `openSetSheet`'s existing check (35011) then hides **Drop set** on its own.
  3. **The set sheet gets inline drop lines** (markup after `.set-sheet-note`, 8107–8139). This replaces the hand-off in 35092–35100.
     - Tapping **Drop set** adds a line: "Drop n", a weight field filled with the suggestion (or empty, with the lightest-load note), × reps (empty), and the cue line from rule 5.
     - Each line is a ruled row in the sheet's ink. No pills and no tinted fills, matching the Today design.
     - The button hides once 2 drops are shown. Opening the sheet on a set that already has drops lists them, filled in.
     - The weight field steps with `setSheetWeightStep` (the same −/+ as the parent).
  4. **Saving goes through the row, one path.** Save first commits the parent (`commitSet`, as now). Then, for each drop line with reps, it writes the values into the real row's `.drop-set-row` inputs and fires `change`, exactly as `writeSetToRow` does for the set's own fields. The row's own `saveDrop` → `saveExDropSet` saves them.
     - If the row has no `.drop-set-row` yet, one is appended with `buildDropRowsHtml` and wired with the row's existing `wireDropRow` (36304).
     - A drop line left without reps is not saved.
  5. **The chip shows drops.** A logged chip whose set has drops gets the drop-step glyph (the `.set-drop-btn` mask, drawn in `currentColor`), and its aria-label ends ", 1 drop: 140×9". The cover and Then chips share `renderSetChips` (34705), so both get it.
  6. **What's New:** "Drop set works again. Tap a logged set, then Drop set: it adds a set about 25% lighter, rounded to weights you can load, to take close to failure with no rest."
- **Acceptance criteria** (real invocations of the extracted functions, and the real sheet in jsdom):
  1. Real `computeSuggestedSet({weight:185}, {type:'drop', n:1}, false, 'push', {name:'Bench Press', sets:'7×4-6'})`, with lb units and default equipment, returns `{weight:140, reason:'drop'}`. `n:2` from 140 returns 110. With kg and a 100 kg parent (stored in lb), it returns 75, then 60.
  2. With `loadSuggestionMode = 'rpe'` and a valid `rpeCtx`, the same drop call still returns `reason:'drop'`, not `'rpe'`.
  3. The floor:
     - `Dumbbell Lateral Raise` at 10 lb gives 5;
     - a barbell at 45 lb (the bar) gives `null`;
     - with no 2.5 lb plates (`equipmentProfile.lb.plates = [45,25,10,5]`, a 10 lb jump), Bench 185 gives 135, not 145, and `platesPerSide(135, getEquipment()).remainder === 0`.
  4. Real `dropSetEligible` is true for Bench Press (strength), Barbell Curl and Cable Fly (bodybuilding). It is false for Push-up (`noWeight`), Incline Walk, Plank (3×45s), Power Clean, any exercise in `medical` or `senior`, and Bench in a deload week.
  5. **The real sheet (jsdom, real `openSetSheet` and `wireSetSheet` over a real rendered row)** on a logged 185×5 Bench set:
     - tapping Drop set shows one drop line with weight `140` and the cue "Stop 1–3 reps short";
     - typing 9 reps and Save stores `sets[1].drops` as `[{weight:140, reps:9}]` (canonical lb), and the parent set is byte-identical;
     - a second Drop set suggests 110;
     - a third tap isn't offered;
     - in kg, the stored drop is the lb conversion.
  6. **Non-effects:**
     - real `topSetOf`, `maxWeightEver` and `buildPastSessions` give the same results for an entry with and without `drops`, even a corrupt drop heavier than the parent;
     - real `saveExSet` over that entry returns the same `isPR`;
     - real `volumeOf` still adds drop tonnage;
     - saving a drop through the sheet does not start the rest timer (a stubbed `startRestTimer` is called 0 times).
  7. Reopening the sheet on that set lists the saved drop, and the chip's aria-label ends ", 1 drop: 140×9".
- **Test plan:** new `test-drop-set-suggestion.js`.
  - **Sabotage checks:**
    - move the drop branch below the RPE short-circuit, and criterion 2 fails;
    - snap `'nearest'` instead of `'down'`, and criterion 3's no-2.5-plates case gives 145 instead of 135;
    - make `dropSetEligible` ignore `RIR_TARGETS.clinical`, and criterion 4 fails;
    - make the sheet save by calling `saveExDropSet` directly instead of through the row, and the `assert count == 1` on the row's `change` listener calls fails.
  - **Re-pin:** `test-set-sheet.js`, whose header comment and fixture describe the old hand-off ("Drop set hands over to the row's drop rows").
  - Then run `check.sh` and every `test-*.js`.
- **Files:**
  - `index.html`:
    - `computeSuggestedSet` 30728;
    - `targetRirLabel` 30452 (the new `dropSetEligible` goes beside it);
    - the row markup at 31971 and 31975, and at 36430;
    - drop wiring 36292–36322;
    - the set-sheet markup 8107–8139, `openSetSheet` 34970 (35011) and `wireSetSheet` 35092–35100;
    - `renderSetChips` 34705;
    - `APP_VERSION` 8553 and `WHATS_NEW` 8577.
  - `sw.js` and the new test.
  - **Guards:** these suites extract `computeSuggestedSet` (an added branch must not need new sandbox globals beyond `snapToLoadable`/`toDisplayWeight`, which it already uses):
    - `test-all-set-double-progression.js`, `test-bodyweight-progression.js`, `test-exercise-library-coverage.js`, `test-finish-sheet.js`, `test-history-name-stamp.js`;
    - `test-progress-lead.js`, `test-readiness-hrv.js`, `test-rpe-adjusted-e1rm.js`, `test-rpe-safety-caps.js`.
  - **Guards:** these suites touch the drop markup:
    - `test-gym-mode-audit-fixes.js`, `test-tap-target-hit-areas.js`, `test-glyph-icons.js`, `test-fields-translucent.js`;
    - `test-free-list-guard.js`, `test-stable-trailing-keys.js`, `test-rgba-background-border-consolidation.js`.
  - The PR includes a harness contact sheet (`--today --base`) with the sheet open on a drop line.
- **Risk:**
  - **It's a visual change to the set sheet.** The contact sheet goes in the PR.
  - **Hiding `.set-drop-btn` on ineligible rows** affects a control nobody can reach since v3.609, so no working behaviour is lost.
  - **"Clear set" leaves a set's drops stored, as now.** The CSV already skips drops under an unlogged parent. Clearing them too is a follow-up, not part of this item.
  - **No stored data changes and no migration.**
- **Owner's questions** (the defaults are the recommendations; the item is buildable on them):
  - **Q1, the percentages.** (a) 25%, then 20% *(recommended: the middle of the studies' range)*; (b) 20% each (Angleri, Fink); (c) 30%, then 20% (Fisher's single drop).
  - **Q2, where it lives.** (a) the set sheet only, reached by tapping any chip on the cover, in Then or in gym mode *(recommended)*; (b) also a "Drop set" text action on the cover right after a set is logged.
  - **Q3, bodyweight moves.** (a) hidden *(recommended)*; (b) a reps-only drop with a line such as "switch to an easier version" and no number.
  - **Q4, deload weeks.** (a) hidden *(recommended: a deload asks for 3–4 RIR)*; (b) shown.
  - **Q5, the most drops.** (a) 2 *(recommended: most studies)*; (b) 3 (Fink 2018).
- **Placement note (2026-11-24):** the owner asked whether drop sets belong on Today's cover. UX-64 (needs-owner) would add Q2's option (b), a quiet cover offer after the last set, on top of this item. This item's logic, percentages and exclusions stand whatever he picks.
- **Status:** done (v3.651, PR #246, 2026-11-24). Built on the recommended defaults (Q1 a: 25% then 20%; set sheet only). Review fixes: drop saves queue on the row (two drops in one Save both persist), an emptied saved drop is cleared, drops on a row without the control aren't editable, a blank middle drop keeps its index, no weight to drop from isn't "lightest", and an added set takes its name from the header.

## Parked or later (not yet itemised)
- **M-8:** `calf` and `isolation-leg` categories. These shift `MUSCLE_GROUP_MAP` history groupings, so they need the owner. They now ship with BL-59 (needs-owner). BL-03 and BL-04 cover the safety half.
- **L-3:** closed into BL-58. At v3.518, "Squat (Speed)", "Bench Press (Speed)" and "Deadlift (Light/Technique)" have no `exerciseInfo` entries.
- **Program extensions:** BL-41, BL-42, BL-44 and BL-45 are now written in full (2026-11-09), in the section "Program extensions" above, at roadmap slots 88a–88d. BL-49 is still unassigned. **BL-43, BL-46, BL-47 and BL-48 are also written** (running, cycling, swimming and the endurance deload); see the audit section above.
- **Health importer:** keep SDNN and rMSSD apart (found in BL-21's check).
- **Out of scope:** lock-screen or watch logging, which belongs to the Capacitor track (CLAUDE.md); exercise demos (parked by the owner).

---

## Business (BIZ): added by business-manager, 2026-11-07

Written against **v3.514**. Evidence for every item is in `planning/business.md` §5, from a Playwright first-launch walk (Chromium, 402×874, fresh context) and the code. Line numbers are `index.html` at v3.514. **Re-grep them before editing.** The same rules and default `Tools:` apply as for every BL item above. Ready items are listed first, in suggested build order, then needs-owner items in priority order.

### BIZ-01: A three-question quick start before the first workout
- **Why:**
  - A fresh profile opens on "Upper · Strength, Week 1 of 5 · Accumulation, ~63 min, 0/26 sets", with Bench Press 4×4-6 first. No goal, days or experience has been asked (`activeProgram = 'strength'`, 13053).
  - `recommendProgram` (33662) and `PROGRAM_DAY_COUNT_VARIANTS` (via `daysPerWeekPref`, 25950) already exist, but only after the long profile form is filled in.
  - Activation (the first set logged) multiplies every later metric (business.md §4).
- **Change:**
  - After `createNewUser` (9629) on a device with no prior profile, the picker shows three single-tap steps, using fields that already exist:
    1. Goal: the existing `goal` options;
    2. Training days per week: 2–6, saved with `saveDaysPerWeekPref` (25963);
    3. "Where do you train": gym or home/bodyweight, mapped to the existing equipment and program keys.
  - On finish, apply `recommendProgram(userProfile)` through the existing program-switch path (`saveActiveProgram`, 14888) and save the profile with `saveProfile` (32412).
  - "Skip" keeps today's behaviour exactly.
  - No new storage keys and no new abstraction: extend the picker overlay (5701).
- **Acceptance criteria:**
  1. With an empty user list, creating a profile shows quick-start step 1. With an existing user list, switching users shows no quick start.
  2. Choosing goal "lose", 3 days and "home" sets `userProfile.goal === 'lose'` and `daysPerWeekPref === 3`, and sets `activeProgram` to exactly what `recommendProgram` returns for that profile. Assert against the real function's return, not a hard-coded key.
  3. "Skip" leaves `activeProgram === 'strength'` and `daysPerWeekPref === null`, as today.
  4. The quick start writes only the existing keys (`profile`, `days-per-week-pref`, the active-program key). Snapshot the storage keys before and after.
- **Test plan:** new `test-quick-start.js`, run in jsdom with the real `createNewUser`, `showUserPicker`, `recommendProgram`, `scoreAllPrograms` and `saveDaysPerWeekPref`. Sabotage: skip the `recommendProgram` call, and criterion 2 must fail.
- **Files:** `index.html` (5701–5712, 9629–9665, 14888, 25963, 32412, 33662), `sw.js`, the test.
- **Risk:**
  - First-launch flow. Guarded by `test-first-launch.js`, `test-program-recommendation.js` and `test-configurable-training-days.js`.
  - `location.reload()` in `switchToUser` (9626): the quick start must run after the reload. Use the empty profile name as the trigger, not in-memory state.
- **Summit note (summit 2026-11-07):** Routing guard (summit R9). The "gym" answer filters to lifting programs. A "gain" answer with 3 days or fewer must not land on Bodybuilding 3-day until BL-37 ships. The PR attaches the real `recommendProgram` table (goal × days × location). With today's scores, gain → bodybuilding 95 and lose → jumprope 95 (33544–33545). If this can't be done with existing keys, stop and mark needs-owner. Units (lb/kg) aren't asked here; that's flagged, not in scope.
- **Status:** done (v3.626, PR #205, stacked on #204). Trigger: createNewUser's session marker + nothing saved + one profile + no training. Home = an equipment-free allow-list; <=3 days never Bodybuilding (all goals). Flagged: the profile's recommendation card still suggests Bodybuilding for 3-day gain (recommendProgram ignores days).
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **Beginners go to a free program.** The quick start's default recommendation must be a program that's open to the user, as `programAccess` from BIZ-34 decides. A gym beginner lands on Strength & Size; a home answer lands on Bodyweight. A paid library program may appear only as a second option, labelled with its trial, never as the default. This item stays done. The change and its test are BIZ-34 criterion 9, which also re-runs `test-quick-start.js`. Before Platestep Plus launches nothing is gated, so today's behaviour is unchanged.

### BIZ-02: The name typed at "Who's training?" fills the profile name
- **Why:** after creating "Alex", the header still says "Set up your profile below to personalize this" (`renderHeader`, 33790), and Getting Started's "Set up your profile" stays unticked (33895). The picker name goes into the user list (`createNewUser` 9629), never into `userProfile.name`. So the app asks for the name twice.
- **Change:** when a profile loads with an empty `userProfile.name` and the active user-list entry has a name, use that name. Write it once through the existing `saveProfile` path. Nothing else changes.
- **Acceptance criteria:**
  1. After creating "Alex", `userProfile.name === 'Alex'` and `#headerEyebrow` contains "Alex".
  2. A profile whose name was already set to something else keeps it.
  3. The Getting Started row "Set up your profile" renders `.done`.
- **Test plan:** extend `test-first-launch.js`. Sabotage: remove the fill, and criterion 1 must fail.
- **Files:** `index.html` (9629, 32405–32412, 33783–33792, 33895), `sw.js`, the test.
- **Risk:** low. Multi-user devices are guarded by `test-first-launch.js`. If BIZ-01 ships first, this is its natural first step; don't merge the two into one version.
- **Summit note (summit 2026-11-07):** UX-06 must keep `#headerEyebrow`, or update `test-first-launch.js` deliberately with a dated note.
- **Status:** done (v3.624, PR #203). Fills only a brand-new profile after a clean read. Owner OK'd (2026-11-22) that the setup card then moves to Settings, as for any named profile. **Fixed in v3.625 (PR #204):** the real storage throws 'not found' for a missing key, so v3.624's fill never ran; it now does, and only for a profile created this session (createNewUser's sessionStorage marker).

### BIZ-03: Placeholder calorie targets say they are placeholders
- **Why:** before any height, weight or age is entered, the Log tab shows "2169 cal left of 2169" as if it were the user's own target. It's `computeTargets` (33172) run on the defaults (30 years, 5'8", 160 lb; `userProfile` 32594). A number that looks personal but isn't is a trust problem for the people who log food (business.md §5.2).
- **Change:**
  - **"Never saved" can't be read from `user-profile` (spec refresh 3).** Three paths write that key besides the profile form: a weigh-in that's the newest entry saves the whole `userProfile` with the default age and height (38572); the conditions migration writes a conditions-only profile (9331–9337); and `saveProfile` (32609) always writes every field. So the rule is:
    - the line shows while `age`, `heightFt` and `heightIn` all still equal the defaults (30, 5, 8) **and** the `window.storage` flag `profile-body-saved` is absent;
    - the profile form's Save handler (`#pfSave`, 34259) sets that flag. Nothing else does.
    - The owner, and anyone whose age or height differs from the defaults, never sees the line, so no one with a saved profile gets it back. A real 30-year-old at 5'8" sees it until they press Save once.
  - The line sits under the calorie hero, in `renderCalHero` (38025; it sets `#calHeroUnit`, 6287), as a new `<div id="calHeroEstimate">`: "Estimate for a 30-year-old, 5'8", 160 lb. Add yours in Profile." Age, height and weight are read from `userProfile` (weight through `fmtWeight`, so kg users see kg, and a weigh-in's weight shows), so the line can't drift from what `computeTargets` used.
  - The targets themselves don't change.
- **Acceptance criteria** (real `computeTargets`, `renderCalHero` and the `#pfSave` handler, with the real `#calHero` markup and stub `window.storage`):
  1. Default `userProfile`, no flag: `#calHeroEstimate` is visible and contains "Estimate" and "30-year-old".
  2. After a real click on `#pfSave` with age 41 filled in: the flag is set and the line is hidden. With age left at 30 and height at 5'8" but Save clicked: also hidden (the flag alone hides it).
  3. Default age and height, no flag, `userProfile.weight` 182 (a weigh-in): the line shows and names 182 lb.
  4. A stored profile with age 37 and no flag (an existing user): no line.
  5. `#calHeroNum` is unchanged in every case: it equals `computeTargets(userProfile).cal` minus the eaten total.
- **Test plan:** new `test-placeholder-targets.js`. Sabotage: drop the flag check, and criterion 2's second half fails; always hide the line, and criterion 1 fails.
- **Files:** `index.html` (6284–6290 hero markup, `userProfile` 32594, `renderCalHero` 38025, the `#pfSave` handler 34259–34296, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, the test. Guards: `test-nutrition-default-open.js`, `test-nutrition-macro-bar-colors.js`, `test-log-2-0.js` (reads `#calHero`), `test-profile-save-zero-value.js` and `test-cycle-tracking-opt-out.js` (both drive `#pfSave`), `test-visual-polish-audit-fixes.js` (119–146, the macro row's computed layout).
- **Risk:** nutrition hero layout. Guarded by `test-nutrition-default-open.js` and `test-nutrition-macro-bar-colors.js`.
- **Summit note (summit 2026-11-07):** UX-13's Food summary must keep this line (add it to UX-13's checks).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: "the profile has never been saved" isn't observable (a weigh-in and a migration both write `user-profile`), so the rule is now the defaults plus a `window.storage` flag set only by the profile form. That's a namespaced preference, not a data-shape change, and it can't make the line reappear for an existing user. Criteria are real clicks on `#pfSave`. Scope unchanged.
- **Status:** done (v3.573, PR #149)

### BIZ-04: First backup reminder after 3 sessions, not 10
- **Why:**
  - All data lives in one browser with no second copy (comment at 14310).
  - The first reminder waits for `BACKUP_NUDGE_FIRST = 10` sessions (14320).
  - `navigator.storage.persist()` is a no-op on Safari (14295), and Playwright saw `persisted() === false` on first launch.
  - Three sessions is the first point where a new user has a program week worth losing.
- **Change:** `BACKUP_NUDGE_FIRST` goes from 10 to 3. `BACKUP_NUDGE_REPEAT` and the copy are unchanged.
- **Acceptance criteria:**
  1. With `activity-dates` holding 3 dates and no `last-backup`, `getBackupReminderInsight()` returns text containing "Nothing here is backed up yet".
  2. With 2 dates, it returns `null`.
  3. With a `last-backup` and 19 later dates, it returns `null`; with 20, it returns the repeat text (unchanged behaviour).
- **Test plan:** new `test-backup-reminder.js`, with a real invocation against a stub `window.storage`. Sabotage: set it back to 10, and criterion 1 must fail.
- **Files:** `index.html` (14320), `sw.js`, the test.
- **Risk:** one more Today's Priorities row for new users. Guarded by `test-today-priorities.js`.
- **Status:** done (v3.627, PR #206).

### BIZ-05: A starting-load hint on an exercise's very first set
- **Why:** on a first-ever set the sheet opens with empty lb and reps fields, and nothing says how to choose a weight (Playwright, Bench Press set 1). After one entry the app suggests well (95×6 led to 100×4 with Undo). Only the very first set lacks guidance.
- **Change** (spec refresh 3: written against BL-10's `targetRirLabel`, which ships at slot 20, and against the real sheet):
  - One helper beside BL-10's `targetRirLabel`: `firstSetHint(ex, program)` returns `'First time: pick a weight where you’d ' + words` with `words` being `targetRirLabel(ex, program).words`, lower-cased at the start ("…where you’d stop 2–3 reps short; last set 1–2"). It returns `''` when `targetRirLabel` gives no label (cardio, timed and AMRAP rows) or the exercise has `noWeight`. This is the **one** string; UX-06a's cover reads the same helper (summit R7).
  - **"No history" is decided where the history is known.** `openSetSheet` (31237) only sees DOM rows, and `setChipValues` (30906) can't tell "no history" from "no suggestion". `renderWorkout` already knows: `prior` (28935) is null when there's no own-slot entry and no cross-program fallback. It stamps `data-first-time="1"` on the exercise's `.exercise-block` in that case.
  - `openSetSheet` shows a new `<p id="setSheetHint">` under `#setSheetSub` when the holder block has `data-first-time` **and** no set row in that block has reps logged yet. Otherwise the element is hidden. The hint text comes from `firstSetHint`.
  - Gym mode uses the same `#setSheet` (`test-gym-set-chips.js` opens it through `openSetSheet`), so it follows with no extra code.
  - Copy only: no load number, no new logic in the engine.
- **Acceptance criteria:**
  1. Real `openSetSheet` on a jsdom block with `data-first-time="1"` and no logged rows (Bench Press `4×4-6` on `strength`): `#setSheetHint` is visible and its text equals the real `firstSetHint(ex, 'strength')`.
  2. The same block after one row has reps: the hint is hidden.
  3. A block without `data-first-time`: hidden.
  4. Real `firstSetHint` returns `''` for `Easy Run 25-30 min`, `Plank 3×45s` and a `noWeight` row, and a non-empty string containing BL-10's `words` for Bench Press.
  5. Real-call count: the extracted `renderWorkout` (comments stripped) sets `data-first-time` at exactly one site, guarded by `!prior`.
- **Test plan:** extend `test-set-sheet.js` (it mounts the real sheet and drives `openSetSheet`). Sabotage: drop the "no logged rows" check, and criterion 2 fails.
- **Files:** `index.html` (the `#setSheet` markup, grep `id="setSheetSub"`; `openSetSheet` 31237; `firstSetHint` beside BL-10's helpers near `getRepRangeTier` 27824; the stamp in `renderWorkout` near 28935; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-set-sheet.js`. Guards: the other suites that drive `openSetSheet` (`test-gym-set-chips.js`, `test-set-chips.js`, `test-next-set-recommendation.js`, `test-dialog-focus-ring.js`) and the five that pin `renderWorkout` source (BL-10's list).
- **Risk:** low. The string is BL-10's; don't write a second effort vocabulary.
- **Summit note (summit 2026-11-07):** Pulled into Phase 2, before UX-06a. One string, shown in two places: the set sheet **and** the cover's empty state on a first-ever exercise. It reuses BL-10's wording (summit §1.2, R7).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: `openSetSheet` can't know "no history" from the row it gets, so the history check moves to `renderWorkout` (a one-site `data-first-time` stamp) and the sheet reads it; the hard-coded "about 3 more reps" string is replaced by `firstSetHint` over BL-10's `words`, so the two never disagree (strength-tier words say 2–3, not 3). Scope unchanged.
- **Status:** done (v3.579, PR #155). Superset pairs aren't stamped (one block, two exercises).

### BIZ-06: AI entry points say they need a key before the tap
- **Why:**
  - Several prominent entry points all need the user's own Anthropic key, which strangers won't have:
    - the coach button on every screen (`#coachFab`, 7461; its panel `#coachFabModal`, opened at 43944);
    - the first Analysis card, "Generate insights" (`#genCrossInsightsBtn`, 6670, inside the `insights` group that opens at 6661);
    - Photo and Describe among the first five food buttons (`#photoLogBtn` 6325, `#describeFoodBtn` 6327).
  - Today, each one says so only after the tap (`aiKeySetupPrompt`).
  - The core value (programs, progression) is what should lead.
- **Change:** when `getApiKey()` (41945, async) resolves empty:
  - the "Generate insights" button reads "Add an AI key to use this";
  - the AI card sorts below Training Trends in Analysis. *(Spec refresh 3, made exact)* The card is the `data-autohide` card holding `#genCrossInsightsBtn`. Analysis groups are decided by the nearest preceding `.analysis-group-header` (45467–45492), and `training` (6756) is the last group, so the card moves (the same element, IDs kept) to the end of the `training` group and so collapses with it (collapsed by default). With a key it's moved back to its place in `insights`. The move happens in one function, `placeAiInsightsCard(hasKey)`, called from `renderAnalysis` (47712), so the jump rail (`renderAnalysisIndex`, 47598) is built after it;
  - the Coach panel's empty state (`renderCoachChatLog`, 43132, `.coach-chat-empty`) starts with "Needs your Anthropic key (Settings)."
  - With a key, nothing changes. No feature is removed.
- **Acceptance criteria:**
  1. With no key, the insights button text contains "key", and the Training Trends group precedes the AI card in DOM order.
  2. With a stub key, the button reads "Generate insights" and the order is as today.
  3. `generateCrossMetricInsights`'s request payload is untouched. Count one real `fetch` per call with a key, as in `test-ai-cross-metric-effort-fix.js`.
- **Test plan:** new `test-ai-entry-honesty.js`, with the real `#analysisView` markup (`extractElementById`), `placeAiInsightsCard`, `renderCoachChatLog`, `aiKeySetupPrompt` and a stubbed `getApiKey`. Sabotage: ignore the key state, and criterion 1 must fail.
- **Files:** `index.html` (6325–6327, 6661–6680, 6756, 7461, `getApiKey` 41945, `renderCoachChatLog` 43132, `aiKeySetupPrompt` 46453, `renderAnalysis` 47712, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, the test.
  - **Keep the phrase "Add your Anthropic API key"** in `aiKeySetupPrompt`: `test-my-supplements-tracker.js` (1036, 1163) and `test-supplement-recommendations.js` (208) match it in the rendered prompt. Add the disclosure as a second sentence.
  - Guards: `test-ai-cross-metric-effort-fix.js` (criterion 3's payload, and it mounts `#genCrossInsightsBtn`), `test-ai-key-prompt-navigation.js` (the prompt's "Take me there"), `test-coach-2-0.js`, `test-coach-chat-context.js`, `test-analysis-collapse.js` (group membership and default states), `test-analysis-2-0.js`, `test-analysis-export.js`, `test-analysis-index-visual-weight.js`.
- **Risk:**
  - Analysis order and group membership. Guarded by the suites above.
  - Don't touch the "fixed, unverified live" AI internals (CLAUDE.md).
- **Summit note (summit 2026-11-07):** This item owns "the AI card sorts below the evidence". UX-10 relies on it and doesn't repeat it (summit §1.4). Ships before UX-10.
- **Alignment note (2026-11-07, business-manager B1):** "your logs stay on your phone" is false for AI users unless it's disclosed. `generateCrossMetricInsights` (~42536) sends body weight, nutrition, sleep, water, RPE, pain check-ins and PRs to Anthropic with the user's key. So this item also adds, **at each AI entry point and in the key prompt (`aiKeySetupPrompt`)**, one line saying what that feature sends and to whom. For example, insights: "Sends your recent weight, food, sleep, effort, pain check-ins and PRs to Anthropic using your key." Photo and Describe: "Sends the photo or text to Anthropic using your key." Coach: "Sends your message and a summary of your training to Anthropic using your key."
  - **Extra criterion:** one jsdom assertion per entry point (insights button area, Photo, Describe, Coach intro, key prompt) that its disclosure line is present and names "Anthropic".
  - The payload stays untouched (criterion 3).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped (the key and button lines had moved). The "sorts below" move is now exact (which element, which group, which function, and why it collapses with Training Trends); the coach line goes in `renderCoachChatLog`'s empty state; three suites pin the prompt's first sentence, so the disclosure is added, not swapped in. Scope unchanged.
- **Status:** done (v3.582, PR #158, stacked on #157). Built ahead of slot 55 while UX items wait on the owner's look at UX-03. `test-coach-fab-drag.js` gained one boundary stub (getApiKey). The coach's key line shows on open (button or Coach view); other redraws keep the plain empty state with its disclosure.

### BIZ-07: Truthful page metadata, manifest description and README
- **Why:**
  - `manifest.json` says "22 training programs … and AI coaching". The live page has 25 `programs` keys, and AI coaching needs the user's own paid key.
  - `index.html` has no `<meta name="description">` and no Open Graph tags (lines 4–27), so shared links preview blank.
  - `README.md` is one line, and the public repo is the only landing page.
- **Change:**
  - Add a meta description and `og:title`, `og:description` and `og:image` (the existing `icon-512.png`).
  - Use the business.md §1 promise: "Proven programs that tell you what to lift next, one tap per set. Free, no ads, no account, and your logs stay on your phone."
  - The manifest description drops the hard-coded count and the AI headline.
  - The README gets that promise, how to install to the home screen, and the privacy facts (logs on device; food search goes to USDA and Open Food Facts; AI only with your own key).
  - Coordinate wording with `planning/marketing.md` if it exists by build time. Its copy wins on tone; this item owns only the factual accuracy.
- **Acceptance criteria:**
  1. `meta[name=description]` and `meta[property="og:title"]` exist in the parsed document.
  2. The manifest description contains no digit-count of programs, or a count that equals `Object.keys(programs).length` from the real `programs` object.
  3. No metadata string contains "AI coaching" without "your own key".
- **Test plan:** new `test-metadata-truth.js`, which parses the real `index.html` head and `manifest.json` and counts real `programs` keys. Sabotage: put "22" back, and criterion 2 must fail.
- **Files:** `index.html` (head 4–27), `manifest.json`, `README.md`, `sw.js` (version), the test.
- **Risk:** `test-icon-manifest-paths.js` reads the manifest; keep the icons untouched.
- **Business note (2026-11-07, revised model):** the owner chose "free at launch, subscription later". "Free, no ads" stays true and stays in the copy. The README must not say "free forever" about everything, and must not mention a future subscription, until BIZ-18 is approved. BIZ-18 then adds the exact line from business.md §3.3.
- **Status:** done (v3.629, PR #208)

### BIZ-09: First-month summary in Diagnostics, on device only
- **Why:** there's no way to know whether the app activates and retains anyone, and adding analytics would break the privacy promise (business.md §4). The data needed is already stored: the `has-logged-first-set` milestone, `activity-dates` and `last-backup`. A tester or the owner can read the result off the screen and report it by hand.
- **Change:**
  - Add one row to the existing diagnostics output (`runDiagnostics`, 46529): "First set: <date> · sessions in first 7 days: n · first 30 days: n · last backup: <date or never>".
  - Computed from existing keys. Nothing is sent anywhere, and no new key is written.
- **Acceptance criteria:**
  1. With `activity-dates` = 5 dates within 7 days of the first, the row reads "first 7 days: 5".
  2. With no activity, the row reads "No sessions yet".
  3. No `fetch`, `sendBeacon` or `XMLHttpRequest` is called during diagnostics (stub-counted: 0).
- **Test plan:** extend the diagnostics coverage in a new `test-diagnostics-first-month.js`, with the real `runDiagnostics` and a stub storage. Sabotage: count from the wrong start date, and criterion 1 must fail.
- **Files:** `index.html` (46529 and its helpers), `sw.js`, the test.
- **Risk:** low; read-only.
- **Owner, 2026-11-23:** count from the live-logged `workout-time:<date>` records, not `activity-dates` (which holds rest days marked done and backdated days, and is pruned).
- **Status:** done (v3.632, PR #214)

### BIZ-10: A one-time "Add to Home Screen" hint for browser-tab users
- **Why:**
  - Someone using the app in a Safari tab gets no install prompt. That's the case most exposed to Safari's 7-day storage cap: home-screen apps reportedly keep their own counter ([Search Engine Land](https://searchengineland.com/what-safaris-7-day-cap-on-script-writeable-storage-means-for-pwa-developers-332519); secondary).
  - Installing also gives the full-screen app the owner designed for.
  - No `beforeinstallprompt` or home-screen copy exists (grep: 0 matches).
- **Change:**
  - When `matchMedia('(display-mode: standalone)')` is false and `navigator.standalone !== true`, Today's Priorities shows one row: "Install it: Share → Add to Home Screen. It keeps your log safer and opens full screen."
  - It shows after the first logged set, once. "Hide" is stored with `window.storage` (an existing pattern, like `onboarding-dismissed`).
- **Acceptance criteria:**
  1. Not standalone, with a first set logged and not dismissed: the row renders.
  2. Standalone: no row.
  3. After Hide, no row on the next render.
  4. Before the first set: no row.
- **Test plan:** new `test-install-hint.js`, with the real insight function and stubbed `matchMedia`. Sabotage: drop the standalone check, and criterion 2 must fail.
- **Files:** `index.html` (`renderTodayInsights` 14615 and a new `get…Insight` beside `getBackupReminderInsight` 14323), `sw.js`, the test.
- **Risk:**
  - Today's Priorities ordering. Guarded by `test-today-priorities.js`.
  - Don't show it inside the Capacitor build. Standalone detection covers that; verify in the test.
- **Owner, 2026-11-23:** iPhone and iPad only, and the row says to export first and import in the installed copy (a Home Screen copy keeps its own storage). **Revisit once the native Android and Apple apps exist.**
- **Status:** done (v3.628, PR #207)

### BIZ-08: Share cards carry the app's address
- **Why:** PR, streak and weekly share cards end with the text "TRAINING LOG" (`buildShareCardBlob`, 29510) and share text with no URL (~29620). Every share is a referral that can't be followed. The marketing-manager owns share moments; this item only adds the link.
- **Change:** a `PUBLIC_APP_URL` constant beside `APP_VERSION` (7622). It's drawn under "TRAINING LOG" on the card and appended to `shareText`.
- **Acceptance criteria:** the share text passed to a stubbed `navigator.share` ends with `PUBLIC_APP_URL`, and the card canvas receives a `fillText` call with it (stub-counted: 1).
- **Test plan:** new `test-share-card-url.js`, with the real `buildShareCardBlob` and share handler, a stub canvas and a stub `navigator.share`. Sabotage: drop the append, and the share-text assertion must fail.
- **Files:** `index.html` (7622, 29510, ~29620), `sw.js`, the test.
- **Risk:** it advertises the app's public address on every share, before the owner has decided to go public (BIZ-12).
- **Alignment note (2026-11-07, marketing-manager B2):**
  - The printed address must be permanent: the app's own domain (for example the `.app` for the chosen name), forwarded by the registrar with an HTTPS 301 to the current app. **Never `jdabeast5.github.io/Training-Log`**, which prints the old name and a personal handle on images nobody can edit later.
  - **Don't** attach the domain to the app's repo as a GitHub Pages custom domain. That changes the app's origin, and localStorage and IndexedDB (every log and photo) don't follow an origin change. Moving the origin is its own item, BIZ-25.
  - The card text is drawn under the mark and the name (`APP_NAME`), not under "TRAINING LOG".
- **Status:** ready (after the Phase 3 gate, and once the owner confirms the forwarded domain) (owner yes 2026-11-08, D8). The name is settled (Platestep). `PUBLIC_APP_URL` is the owner's forwarded domain (for example `platestep.app`); until the owner records that it is bought and forwards with an HTTPS 301, a run skips this item. Roadmap slot 93.

### BIZ-12: Go public: where, and under what name
- **Why:** with no store listing, a generic name and an empty README, nobody can find the app (business.md §5.1). The Capacitor track creates the store build; the business needs the owner's decision to list it.
- **Change:** none in code until answered. The answer unlocks BIZ-08 and BIZ-16 and the marketing launch plan.
- **Acceptance criteria:** the owner's answer is recorded in `planning/business.md` §6.
- **Test plan:** none; a decision, not code.
- **Files:** `planning/business.md`.
- **Risk:** going public turns the clinical programs into a health-claim question (BIZ-15) and requires a privacy policy (BIZ-16). Neither should lag the listing.
- **Status:** answered (owner yes 2026-11-08, D8: public after Phase 3 and its gates; web first, then Play, then the App Store, in that order). No code; the answer is recorded in `business.md` §6. *Original question:* "Do you want the app public after Phase 3 and its gates (web first, then Google Play via the Capacitor build, then the App Store), under the name you settle from `planning/naming.md`?" **Recommendation:** yes, in that order. The name decision itself is MKT-09 / consensus decision 10. Personal Play account, with founding members as the 12 testers for 14 days (business.md §6).

### BIZ-16: A privacy policy page
- **Why:** store listings for apps handling health data require a privacy policy (business.md §6). Ours would be unusually short and strong: logs stay on device; food queries go to USDA and Open Food Facts; AI calls go to Anthropic only with your own key; no analytics.
- **Change:** a static `privacy.html` beside `index.html`. Text only, linked from Settings and the README.
- **Acceptance criteria:**
  1. Every `https://` host literal in `index.html` (comments excluded) is classified in the test as either **"the app contacts"** or **"links you open"** (for example youtube.com, google.com and doi.org). Every "the app contacts" host is named in `privacy.html`, with what is sent to it. The hosts reached through constants (`USDA_API_BASE` ~35042, `DSLD_API_BASE` ~35792) and by `<script src>` (the barcode library from `cdn.jsdelivr.net` and `unpkg.com`, ~35227) are included. The Anthropic row names the health categories that Cross-Metric Insights sends (BIZ-06). *(Alignment round, business-manager B2: a `fetch(`-only parse finds just `api.anthropic.com` at v3.516.)*
  2. `privacy.html` contains no analytics or tracking script tag (count 0).
  3. Settings has one link whose `href` is `privacy.html`.
  4. *(Owner 2026-11-30, "5 yes": the email list.)* `privacy.html` has a section, `#email-list`, that names the email provider recorded in this item and its host. It says what the list holds (the email address only), that sign-up is double opt-in, that every email has an unsubscribe link, that the provider's open and click tracking are off, and that the list lives on the website, never in the app. The test reads the provider host from MKT-14's form `action` once that exists; until then, from the constant recorded here. It asserts the host appears in `#email-list`.
- **Test plan:** new `test-privacy-policy-hosts.js`: collect every `https://` host literal from `index.html` (comments excluded), require each to be in the test's classification table (an unclassified host fails), then load `privacy.html` in jsdom and assert each "the app contacts" host appears in its text. Sabotage: add a fake `'https://example.org/api'` constant to the extracted source, and the test must fail.
- **Files:** `privacy.html` (new), `index.html` (Settings link), `README.md`, `sw.js` (version; precache the page), the test.
- **Risk:**
  - Legal text. The owner must approve the wording.
  - A second HTML file beside `index.html` is a new file, which CLAUDE.md asks the owner to confirm.
  - The page drifts when a new host is added; criterion 1 catches that.
- **Status:** ready (after the Phase 3 gate) (owner yes 2026-11-08, D8). The new `privacy.html` file is approved with it; the owner approves the exact wording in the PR review. Roadmap slot 90.
- **Email list (owner 2026-11-30, "5 yes"; provider "As you recommend", the same day):** criterion 4 above. **The provider is Buttondown** (host `buttondown.com`), so the provider no longer holds this item. Its open and click tracking are off by default and author-controlled ([Buttondown, opt-in analytics](https://buttondown.com/blog/opt-in-analytics); [open tracking docs](https://docs.buttondown.com/open-tracking)), and it takes a plain HTML form. **What the owner still records here:** the newsletter's form endpoint, once he has signed up and checked two things that are *unverified* here, its double opt-in setting (on) and its free-tier limits (checklist O-9b). The draft wording is in `launch-copy/privacy.md` §7.
- **Counsel, slimmer (owner "As you recommend", 2026-11-30):** the owner generates the privacy page and the general terms of use with a reputable template service (checklist O-7a). The BM merges that output with `launch-copy/privacy.md`'s host facts, which criterion 1 still tests. Then counsel does one flat-fee review of about 1–2 hours, covering this page and the "What's free" copy (BIZ-18), before the owner merges either. The review covers the FTC's amended Health Breach Notification Rule, which names fitness apps (`business.md` §3.8).

### BIZ-15: Clinical-content review and disclaimer before any public listing
- **Why:**
  - Medical, prenatal, postpartum and hypertension plans make health-related prescriptions. SAF-1 and SAF-2 showed automatic volume and RPE reaching them (BL-01, BL-02 fix that).
  - Cycle advice cites a named author (6575).
  - In a public store, these are health-claim and liability questions.
- **Change:**
  - BL-01 to BL-06 ship first.
  - Then a single-screen acknowledgement the first time a clinical program is chosen: "Use this with your care team's clearance."
  - Plus a review of every `basis` string for claims that read as medical advice.
  - **Widened in the alignment round (business-manager):** the review covers every user-facing string in clinical programs, tips and nutrient notes. Examples: "reduces fall risk" (~33229), "lower blood pressure" (~11468), "reduces neural tube defect risk" (~34530).
  - The "Watch form video" link, which opens an unfiltered YouTube search (~44136, 44161), is dropped or replaced on care and rehab items.
- **Acceptance criteria:**
  1. Choosing any `MEDICAL_STYLES` key (11352) for the first time shows the acknowledgement.
  2. After it's acknowledged, choosing the same or another clinical program doesn't show it again (stored with `window.storage`).
  3. Choosing a non-clinical program never shows it.
  4. *(Alignment round)* No "Watch form video" link renders on a `MEDICAL_STYLES` exercise or a Care item (DOM count 0).
- **Test plan:** new `test-clinical-ack.js`, with the real program-switch path (`saveActiveProgram`, 14888) and a stub `window.storage`. Sabotage: skip the stored flag, and criterion 2 must fail.
- **Files:** `index.html` (11352, 14888, program picker), `sw.js`, the test. The `basis` review touches `content-citations.js` and program `basis` strings only after the owner decides who reviews them.
- **Risk:**
  - Health-claim and legal wording; the owner (or a clinician) must approve it.
  - One extra tap on clinical programs, once. Guarded by `test-program-recommendation.js`.
- **Status:** ready (after the Phase 3 gate) (owner yes 2026-11-08, D8 and D9(e): **a paid clinician reviews the clinical copy** before any listing). The build ships the acknowledgement and criterion 4. The clinician's review is the owner's step, outside the loop; any wording changes it asks for become their own item, and BIZ-12's store step waits for it. Roadmap slot 89. *Original question:* "Before going public, add a one-time care-team acknowledgement to clinical programs and have their claims, tips and nutrient notes reviewed, by a clinician?" **Recommendation:** yes, a paid clinician before listing. Keep the programs, because they're a differentiator no competitor has.
- **Slimmer review (owner "As you recommend", 2026-11-30; `launch-checklist.md` §3).** The review no longer covers the full 566-item `claims-review.md` list. **A physical therapist or doctor reviews only:**
  - the medically modified programs (every `MEDICAL_STYLES` style: prenatal, postpartum, rehab, hypertension and the rest);
  - Senior Strength & Balance;
  - the public "What's free" clause that names them.

  This item's build (the acknowledgement and criterion 4) is unchanged. **If nobody is booked by about 15 December,** the launch still goes ahead on 19 January 2027 with those programs held back by **BIZ-36** (slot 89b) and brought back after the review. The rest of `claims-review.md` (tips, supplements, cycle advice, Care cues) stays as a post-launch review list. "Proven" stays out of the promise until the owner asks a reviewer about it.

### BIZ-11: Business model
- **Why:**
  - **Owner's answer (2026-11-07):** "income will eventually be the goal, but we can start with free and then go to subscription down the line" (`pitch.md`, "Owner's answers").
  - The reworked model is in business.md §3.
  - **The risk to manage** is taking back or paywalling what free users already have. MyFitnessPal's barcode scanner (2022) and Strava's leaderboards and routes (2020) are the cases (business.md §3.2, with sources).
- **Change:** none in code. This item now records the model; the public wording is BIZ-18. The rule:
  - Everything that runs on the phone is free forever, with no ads and no quotas.
  - Only new, server-run things (hosted AI, cloud sync) can ever be in a subscription.
  - A founding price goes to everyone who trained before it's announced (BIZ-20).
  - Switch-on is by metrics, not a date (BIZ-21), and Play billing comes first (BIZ-22).
- **Acceptance criteria:** the owner's answer to the question below is recorded in business.md §3. BIZ-07's README copy and BIZ-18's in-app copy match it word for word.
- **Test plan:** none; a decision, not code.
- **Files:** `planning/business.md`, `planning/pitch.md` (D9).
- **Risk:**
  - Once published, the free list can't shrink without breaking a promise. That's the point.
  - Coach features, if they ever exist, must stay additive (the coach pays; the client stays free).
- **Status:** needs-owner. **Question:** "Adopt business.md §3.3 as the rule: everything on the phone free forever with no ads, and only new server-run extras (hosted AI, cloud sync) ever in a subscription; and keep on-device 'advanced analytics' free?" **Recommendation:** yes to all three. On-device charts cost nothing to run, and the paid apps' history limits are the complaint we win on.

### BIZ-13: Off-device backup or sync
- **Why:**
  - One lost phone loses everything (business.md §5.3).
  - BIZ-04 and BL-22 reduce the risk, but they're manual.
  - A real fix moves data off the device: an export to the user's own iCloud or Drive through the share sheet, or encrypted sync on a server.
- **Change:** none until answered. If the own-cloud option is chosen, a follow-up item extends the existing JSON export (`exportDataBtn` 6248, handler 34159) to hand the file to the share sheet (`navigator.share` with a `File`), so the user can save it to iCloud Drive or Google Drive.
- **Acceptance criteria:** the owner's answer is recorded in `planning/business.md` §5.3. The follow-up item writes its own jsdom criteria.
- **Test plan:** none until answered.
- **Files:** `planning/business.md`; later `index.html` (34159).
- **Risk:** any server option changes where user data goes and breaks the "your logs stay on your phone" promise.
- **Business note (2026-11-07, revised model):** own-cloud backup through the share sheet runs on the phone, so it's on the free-forever list (business.md §3.3) and pricing doesn't block it. A sync service on our server is a subscription candidate and waits for BIZ-21's triggers.
- **Status:** answered (owner yes 2026-11-08, "plus-items yes"): own-cloud file export through the share sheet first, free forever; a sync service only as part of the future subscription (BIZ-21, BIZ-22). The follow-up build item is still to be written (project-manager) and recorded in business.md §5.3.

### BIZ-14: Hosted AI for people without a key
- **Why:** the AI features need the user's own Anthropic key (6630), which blocks almost every new user (business.md §5.4). Hosting them needs a server, a key we pay for, and abuse limits.
- **Change:** none until answered. BIZ-06 makes the current state honest in the meantime.
- **Acceptance criteria:** the owner's answer is recorded in `planning/business.md` §3.
- **Test plan:** none; a decision, not code.
- **Files:** `planning/business.md`.
- **Risk:** recurring API cost, abuse limits, and user prompts (food photos, health data) going to a server we run. That breaks the privacy promise unless it's clearly opt-in.
- **Business note (2026-11-07, revised model):**
  - Hosted AI is the **first subscription candidate** (business.md §3.3).
  - It's also the only feature where a "lifetime" plan would be an open-ended cost, so it never gets one (§3.2).
  - Bring-your-own-key AI stays free forever, after hosted AI exists too. Removing it would be the clawback §3.2 warns against.
- **Status:** parked (owner 2026-11-08, "plus-items yes": not yet). Build only when BIZ-21's T1–T3 hold; beta it free with founding members to measure T4.

### BIZ-17: The first screen says what the app is
- **Why:** a stranger's first screen is "Training Log · Who's training? · Create a new profile" (`userPickerOverlay`, 5701–5712), with no line on what the app does or why it's worth a name (Playwright first-launch walk, business.md §5.2). The promise in business.md §1 is true at v3.514 and costs one line.
- **Change:**
  - Add one line under `#userPickerTitle`: "Proven programs that tell you what to lift next, one tap per set. Free, no ads, no account, and your logs stay on your phone."
  - `showUserPicker` (9637) shows it only when `getUserList()` is empty, the same condition that already hides the divider (v3.467). Switching between existing profiles is unchanged.
  - Copy only. If `planning/marketing.md` has settled wording by build time, its copy wins on tone; the line must stay factually true.
- **Acceptance criteria:**
  1. With an empty user list, `showUserPicker()` leaves the promise line visible and its text contains "your logs stay on your phone".
  2. With one or more users, the line is hidden.
  3. The divider's existing behaviour is unchanged in both states.
- **Test plan:** extend `test-first-launch.js`, with the real overlay markup and the real `showUserPicker`. Sabotage: drop the empty-list condition, and criterion 2 must fail.
- **Files:** `index.html` (5701–5712, 9637–9652), `sw.js`, the test.
- **Risk:** low. Picker layout at 402×874; check it in Playwright. Ship after BIZ-07 so the page metadata and the first screen say the same thing.
- **Alignment note (2026-11-07, business-manager B1):** the clause "your logs stay on your phone" is only true because BIZ-06 discloses what each AI feature sends. BIZ-06 is sequenced first (roadmap slot 55 vs 68). If BIZ-06's disclosure criterion hasn't merged, the line ends "…and your logs stay on your phone unless you use AI with your own key."
- **Status:** done (v3.630, PR #210)


### BIZ-19: "Training since" date from the log, on the device
- **Why:**
  - The founding-member promise (BIZ-20, business.md §3.4) needs proof of when someone started, and there are no accounts.
  - The log already holds that proof: the earliest dated set in the `ex:` keys.
  - `activity-dates` can't be used, because it prunes after 730 days (`ACTIVITY_DATES_RETENTION_DAYS`, 13913 at v3.515).
  - Showing the date now makes eligibility visible long before it matters, and it's a quiet, true line about the lifter's own history. It's a date, not a badge, and nothing is sent anywhere.
- **Change:**
  - Add a pure helper, `earliestTrainingDate(corpus)`, that returns the smallest `date` among entries with at least one set, from `readExCorpus` (41021 at v3.515).
  - Show one line beside the backup controls (`exportDataBtn`, 6248): "Training since <Month YYYY>. This date travels with your backup."
  - With no logged sets, show nothing.
  - No new storage key, and no write.
  - If MKT-17 has shipped, reuse its corpus pass rather than writing a second walk.
- **Acceptance criteria:**
  1. A corpus with sets dated 2024-03-05, 2025-01-02 and 2026-11-01 renders "Training since March 2024".
  2. An `activity-dates` fixture whose earliest date is later (pruned) doesn't change the result. The line reads from the log only.
  3. With an empty corpus, the line isn't in the DOM.
  4. Restoring a JSON backup that holds the 2024 entries into an empty profile renders the same line. Use the real import handler.
  5. No `fetch`, `sendBeacon` or `XMLHttpRequest` call happens during the render (stub-counted: 0), and no new storage key is written (snapshot the keys before and after).
- **Test plan:** new `test-training-since.js`, with the real `readExCorpus`, `normalizeExEntry`, the new helper and the real render path over stub `window.storage`. Sabotage: read `activity-dates` instead, and criterion 2 must fail.
- **Files:** `index.html` (6248 area, 41021, the settings render path; re-grep), `sw.js`, the test.
- **Risk:**
  - `readExCorpus` drops keys whose program day no longer exists (`parseExKey`), so a deleted custom program can make the date later than the truth. Say "on your log" in the What's New line, as MKT-17 does.
  - Settings layout at 402×874; check it in Playwright.
- **Status:** done (v3.633, PR #215)

### BIZ-18: "What's free" in writing: README, landing page and one in-app note
- **Why:**
  - The free/paid line (business.md §3.3) only protects users and the brand if it's public **before** anyone could be affected, so it can never look retroactive (§3.4).
  - Today nothing in the app or the README says what is free or why.
- **Change:**
  - One short "What's free" note in Settings, `#whatsFreeNote` (near the privacy link from BIZ-16), with the same text in the README and in MKT-14's landing page. **The text is BIZ-27's paragraph** (owner yes 2026-11-23; `planning/launch-copy/whats-free.md` holds the published form), with `{name}` filled from `APP_NAME`: "{name} is free to use, with no ads, ever. Everything in the app when it launched stays free forever with no limits: logging, every built-in program with its progression, your full history and charts, food logging, health tracking, safety guidance, and backing up or exporting your data. We may fix or retire a feature for safety, but we will never put a free feature behind a payment. An optional membership, {name} Plus, pays for {name}'s development and adds new extras on top, like coaching notes for your program, new programs before everyone else (they then join the free library), and later AI coaching without your own key and cloud sync. Anyone who trained with {name} before {name} Plus launched gets a founding price for as long as they stay a member, and anyone who can't afford it can ask for a free membership. Coaches may one day pay to manage clients or sell programs they wrote; their clients keep everything above for free."
  - *(Superseded 2026-11-23:* the 2026-11-07 paragraph, "Everything {name} does on your phone is free, forever …", is replaced by the one above. The older "if it runs on your phone, it's free" line stays dropped.)
  - *(Alignment round:* the older "if it runs on your phone, it's free" line is dropped, because it would make a paid coach program a broken promise; business.md §3.4.)
  - Copy only; nothing is gated.
  - Marketing owns tone (marketing.md §2). This item owns the facts.
- **Acceptance criteria:**
  1. The Settings note `#whatsFreeNote` exists in the parsed `index.html` and contains "free forever", "no ads" and "safety".
  2. The note's text equals the README's "What's free" paragraph (normalised whitespace), so the two can't drift.
  3. The note contains no price, no currency symbol, no digit and no date (regex count 0).
  4. *(Split out to BIZ-18a, which ships early as its own ready version.)* This item keeps BIZ-18a's test passing.
- **Test plan:** new `test-whats-free.js`, which parses the real `index.html` and `README.md`. Sabotage: change one word in the README paragraph, and criterion 2 must fail.
- **Files:** `index.html` (Settings), `README.md`, `sw.js`, the test; later `about.html` (MKT-14).
- **Risk:**
  - It's a public commitment with consumer-promise implications, so the owner must approve the exact words.
  - Ship it after BIZ-07 and BIZ-16 so all three say the same thing.
- **Status:** ready (after BIZ-16 and MKT-14) (owner yes 2026-11-08, D9(a)). At public launch (Phase 5) and not before; `{name}` is filled from `APP_NAME` (Platestep). Roadmap slot 92.
- **Hold lifted (owner yes to BIZ-27, 2026-11-23):** ships BIZ-27's paragraph above, with these criteria. BIZ-29's later guard allowlists `#whatsFreeNote`, because the paragraph names Platestep Plus.
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **The text is now `launch-copy/whats-free.md` as rewritten 2026-11-30.** It's free to log and to start; it names the three starter programs and says every medically modified program and the senior program stay free; it puts the rest of the library in Platestep Plus with a two-week trial; and it adds grandfathering. The criteria hold as written: the new paragraph contains "free forever", "no ads" and "safety", and no digit, currency symbol or date. **Also:** `test-metadata-truth.js` today fails any README containing "free forever" (its "BIZ-18 hold" check), so this build relaxes that one check for the "What's free" section only. Ship after BIZ-35, so the promise line and the paragraph agree. The 2026-11-23 text above is kept as the record.
- **Project-manager 2026-11-30 (`launch-checklist.md`):** MKT-14 (slot 91) ships `about.html` before this item, so this build also puts the paragraph in `about.html`'s `#free` section, and criterion 2 extends to it: the `#whatsFreeNote` text, the README paragraph and `about.html`'s `#free` paragraph are equal after normalising whitespace. Add `about.html` to `Files:`. Sabotage: change one word in `about.html` only, and criterion 2 must fail. **Merge order (owner):** counsel's read of this paragraph and the clinician's read of its clause naming the medically modified and senior programs come before the merge, because the README is public on merge.

### BIZ-18a: The free-list guard test
- **Why:** BIZ-18's criterion 4 (no lock, upgrade or "Pro" label in free areas) only protects the free list if it runs on **every** later build. Inside a needs-owner Phase 5 item it would run on none (business-manager, non-blocking; roadmap "Business priorities" asked for it).
- **Change:** test only. No copy, no markup, and nothing the person sees. The version still bumps (`automation.md` §4 step 9). The What's New entry says honestly that nothing visible changed: "Behind the scenes: a check that keeps everything you use today free."
- **Acceptance criteria** (the regex is `/\b(pro|premium|upgrade|unlock|locked)\b/i` plus the lock glyph 🔒, applied to each element's own text, `aria-label`, `class` and `data-*` values):
  1. **The whole static app:** the real `index.html` parsed with jsdom, `<script>` and `<style>` removed, every element under `<body>` (1,766 at v3.528; this covers the set sheet, the program picker, Settings and its export and backup controls, the tab bar, More and every view's static markup) has 0 matches, apart from the named allowlist below.
  2. **The rendered views that jsdom can drive,** each with the real function and the fixture pattern of its existing suite: `renderFoodLog` (37931; as in `test-log-2-0.js`), `renderHistory` (45181; as in `test-history-date-range-filter.js`), `renderUpNext` (30742; as in `test-up-next.js`) and `openSetSheet` (31237; as in `test-set-sheet.js`). 0 matches in their output.
  3. **Today's exercise rows:** `renderWorkout` can't be driven in jsdom (`test-today-workout-emoji.js` 118 says why), so the test scans the string literals and template text of the real extracted `renderWorkout` (comments stripped) with the same regex: 0 matches. The test says in a comment that this is a source check, not a render.
  4. 0 elements in criteria 1–2 carry `disabled` together with text or an `aria-label` mentioning pay, price, subscribe or purchase.
  5. **Allowlist, exact:** the class `usda-key-upgrade-toggle` (a USDA-key panel style reused on 5 buttons at v3.528: `#onboardingDismiss`, `#waterTipsToggle`, `#sleepTipsToggle`, `#careCancelEdit`, `#coachChatClear`; "upgrade" is a hyphen-bounded word in it). Nothing else. The test prints every match it finds, allowed or not.
- **Test plan:** new `test-free-list-guard.js`. Sabotage: inject `<span class="pro-badge">Pro</span>` into the program-picker markup, and criterion 1 must fail; remove the allowlist, and criterion 1 must fail on the 5 USDA-toggle buttons (proving the scan reaches them).
- **Files:** `sw.js` (version), `index.html` (`APP_VERSION` 7625 and the `WHATS_NEW` entry only, 7643), `test-free-list-guard.js` (new).
- **Risk:** false positives on words like "progress" or "protein". The word-boundary regex and the named allowlist handle them; the test prints any match.
- **Spec refresh 3 (2026-11-09, against v3.528):** ran the regex over the real v3.528 markup: 5 false positives, all the class `usda-key-upgrade-toggle`, so the allowlist is now exact instead of "for example". "Rendering the real Today" can't be done in jsdom (`renderWorkout`), so the criteria now name the four renderers that can be driven, plus a stated source scan of `renderWorkout`. Scope unchanged.
- **Status:** done (v3.571, PR #147)
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **The guard now names the free list.** BIZ-34 extends `test-free-list-guard.js`:
  - a constant `FREE_FOREVER` holds `strength`, `bodyweight`, `mobility`, `medical` (every `MEDICAL_STYLES` style) and `senior`;
  - any lock, "Pro", Plus or trial element on one of those programs, anywhere in the picker or on Today, fails;
  - the only Plus element allowed in the picker is BIZ-34's label, on the 20 library keys.
  
  This item stays done; BIZ-34 carries the change and its sabotage.

### BIZ-20: The founding-member promise
- **Why:**
  - Early users carry the risk of a new app, and grandfathering is the pattern that keeps them on side when pricing starts. Fitbod's 2026 price rise reportedly spared legacy subscribers (business.md §3.2; competitor-sourced, unverified).
  - The opposite, new terms for people already there, is what drew complaints for Oura in 2021 (§3.2).
- **Change:** none in code until a subscription exists. The promise:
  - Everyone who logs a training session before the subscription is announced gets a **founding price, recommended at half the list price, locked for as long as they stay subscribed.**
  - They keep everything on the free list, like everyone else.
  - There's no lifetime plan on hosted AI.
  - Eligibility is read on the device from the earliest logged set (BIZ-19). At switch-on it's applied through the store's own offer mechanism (BIZ-22).
  - Announced in general terms at launch (BIZ-18). The price and date are announced at least 30 days before billing starts.
- **Acceptance criteria:** the owner's answer is recorded in business.md §3.4. When billing is built, its item adds jsdom criteria for eligibility from `earliestTrainingDate` against the announcement cutoff.
- **Test plan:** none until billing exists.
- **Files:** `planning/business.md`.
- **Risk:**
  - It's a money promise that has to be honoured for years.
  - On-device proof can be faked by editing data. That's accepted as a small cost.
  - The store offer mechanics (Apple offer codes, Google Play offers) aren't verified here.
- **Status:** answered (owner yes 2026-11-08, D9(b): half the list price, locked while subscribed, on the server-run subscription only; no lifetime plan on hosted AI). No code until billing exists; the answer is recorded in `business.md` §3.4. *Original question:* "Promise a founding price (half of list, locked while subscribed, on the server-run subscription only) to everyone who trains with the app before the subscription is announced, and announce the promise at public launch?" **Recommendation:** yes. Offer no lifetime plan on hosted AI. Coach programs and the coach plan are priced separately (business.md §3.4, §3.8).
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **The promise grows.** Anyone with a logged set dated before Platestep Plus launches (`PLUS_LAUNCH_DATE`, recorded in BIZ-33) keeps **every built-in program free, for good**, and keeps the founding price ($19.99 a year, locked) on the extras. Eligibility is still read on the device from `earliestTrainingDate`, with no new data. It's built and tested in BIZ-34 criterion 5. The original promise above is kept as the record.

### BIZ-21: Switch the subscription on by metrics, not by a date
- **Why:**
  - Charging before retention is proven, or before the paid thing is good, risks the clawback and the review damage in business.md §3.2.
  - The earlier rule ("no billing code until 90 days of retention data", summit R3) said when to look, not what the data has to show.
- **Change:** none in code. The owner checks business.md §3.5 monthly, and the subscription switches on only when **all** of these hold:
  - **T1:** day-30 retention of at least 16% for 3 monthly cohorts in a row. That's twice the category's upper published figure.
  - **T2:** active users are enough to cover the measured running cost at a conservative paying share.
  - **T3:** people ask for sync or no-key AI unprompted, month after month.
  - **T4:** the paid feature is built and beta-tested, its cost per user is measured, and the privacy page is updated.
  - **T5:** roadmap Phases 0–2 are shipped, and nothing on the free list had to move.
  - **T6:** the payment path works in the store sandbox.
- **Acceptance criteria:** the owner's answer is recorded in business.md §3.5, along with a monthly check line (date, T1–T6 yes or no, with the numbers).
- **Test plan:** none; a decision, not code.
- **Files:** `planning/business.md`, `planning/roadmap.md`.
- **Risk:**
  - T1 and T2 depend on the store consoles. With no analytics, a PWA-only audience is invisible.
  - The 16% threshold is our proposal, not an industry benchmark.
- **Status:** answered (owner yes 2026-11-08, D9(c)): the six triggers replace "90 days of data", and no billing code is written until they all hold. Recorded in `business.md` §3.5; the monthly check line starts once a store console has data. **Updated (owner yes to BIZ-27, 2026-11-23):** T1 and T3 no longer gate Platestep Plus's on-device extras (BIZ-29). All six triggers still gate hosted AI and sync (BIZ-13, BIZ-14).

### BIZ-22: The payment path
- **Why:**
  - The app has no server and no accounts. Any paid feature (hosted AI, sync) needs a server anyway, and that's where the purchase check has to live (business.md §3.6).
  - Store billing comes through the native build, which the Capacitor effort owns. This item only records the dependency.
- **Change:** none in code. The options, with fee levels and sources, are in business.md §3.6:
  - **A:** store billing (Play first);
  - **B:** web payments with our own licence check;
  - **C:** both;
  - **D:** a voluntary support link now, with nothing locked.
- **Acceptance criteria:** the owner's answer is recorded in business.md §3.6.
- **Test plan:** none; a decision, not code.
- **Files:** `planning/business.md`.
- **Risk:**
  - Accounts, money, contracts, tax, and a server that user data goes to (for opt-in users).
  - Web purchases unlocking an iOS store app risk App Review rejection (guideline 3.1.1, from developer reports).
  - The 2026 Play fee changes are reported but unverified here.
- **Status:** answered (owner yes 2026-11-08, D9(d): Play billing first; web payments only if iPhone PWA demand is large; no billing or server code before BIZ-21's triggers). Recorded in `business.md` §3.6. The optional "support us" link (path D) was not separately answered and stays off. **Updated (owner yes to BIZ-27 and BIZ-28, 2026-11-23):** path B (web payments through Stripe, with offline signed licence codes; BIZ-29) now runs alongside path A, because iPhone users have no store build. Path D is on, as BIZ-28's Founding Supporter link, on the web build only. *Original question:* "Plan on Play billing first, once the Capacitor build supports it, with web payments only if many users are on the iPhone PWA and there's no iOS build; and do you also want a 'support us' link now, with nothing locked?" **Recommendation:** yes to Play first, and no billing or server code before BIZ-21's triggers. The support link is optional; it's honest only if it says it pays for nothing extra.

### BIZ-23: The coach plan: the coach pays, the clients are free
- **Why:**
  - The owner approved the three-layer model on 2026-11-07 ("Love it"): free on the phone, Liftnext Pro for server features, and revenue that never touches the free app (business.md §0, §3.8).
  - Coaches already pay for this job: Hevy Coach is listed from about $25/mo with clients free, and TrueCoach is reported at $29.98–164.98/mo by client count (third-party sources, business.md §3.8; they conflict and are unverified on the vendors' pages).
  - It's the one paid product where the payer (the coach) is never the ordinary user, so it can't erode the free list.
- **Change:** none in code until answered and until Liftnext Pro's server exists (BIZ-21 T4). When built, it's a server-backed feature that ordinary users never see: a coach invites a client; the client opts in and chooses what to share; the coach writes and adjusts the client's program.
- **Acceptance criteria:**
  1. Now: the owner's answer is recorded in business.md §3.8.
  2. When built, a jsdom test (stubbed `fetch`, stub `window.storage`) proves:
     - with no coach link, rendering Today, the set sheet, the program picker, History and export makes no network call (stub-counted: 0) and shows no coach or upgrade element (DOM query count 0);
     - a client's sharing defaults to training logs only: body weight, food, sleep, BP, glucose, cycle and care data are excluded from the outgoing payload until each is switched on;
     - after the coach link ends, every `ex:` key and the last program version are still present (storage-key snapshot before and after) and the program still renders.
- **Test plan:** none until approved. Then a new `test-coach-link.js` over the real render paths, with the sabotage "include body weight in the default payload" failing criterion 2.
- **Files:** `planning/business.md` now. Later a server outside `index.html` (owner decision) plus `index.html` and `sw.js`, and the privacy page (BIZ-16).
- **Risk:**
  - Accounts, a server, money and a contract with each coach.
  - Client health data on our server brings the FTC Health Breach Notification Rule (amended 2024, names fitness apps) and Washington's My Health My Data Act into play (business.md §3.8; law-firm summaries, needs counsel).
  - Store rules on how a coach's subscription is bought (Apple 3.1.3(d) covers one-to-one services; a software plan may still need in-app purchase).
  - It would break the "no account" claim for clients who opt in, so the privacy page must say so.
- **Status:** plan of record (owner yes 2026-11-08, "plus-items yes"). No work before BIZ-21's T4; a privacy-law review before any client data reaches a server.

### BIZ-24: Coach programs: paid programs from real coaches, with a revenue share
- **Why:**
  - The third layer of the owner-approved model (business.md §3.8). Coaches earn from their work, and users get more choice, without anything we built becoming paid.
  - Precedent: Boostcamp keeps a free coach-program library and puts about 32 of 132 coach programs behind Pro, some sold one-time (Boostcamp's own pages; revenue-share terms not public).
  - The earlier free-list wording ("every program … and any added later", "if it runs on your phone, it's free") would have made this a broken promise. business.md §3.3 and §3.4 now say "everything we build", and it isn't published yet.
- **Change:** none in code until answered. When built: a coach program is imported like a custom program and labelled with its author; it runs on the free engine (progression, deloads, substitutions); purchase goes through store billing in store builds.
- **Acceptance criteria:**
  1. Now: the owner's answer is recorded in business.md §3.8.
  2. When built, a jsdom test proves:
     - every built-in key in `programs` renders in the picker with no price, lock or "Pro" element (DOM query count 0), with or without any coach program installed;
     - a bought coach program is still present and renders after the purchase record is removed (it's kept once bought), and it's included in the JSON export;
     - a coach program whose `basis` or notes contain a listed health-claim term ("treats", "cures", "prevents injury", "rehab", "safe for") is rejected on import, and a coach program in a clinical style (`MEDICAL_STYLES`) is rejected;
     - BL-01's goal-volume gate and BL-02's RPE caps apply to a coach program exactly as to a built-in one (same real functions).
- **Test plan:** none until approved. Then a new `test-coach-programs.js` with the real picker render, the real program-switch path (`saveActiveProgram`) and the real export; sabotage: label one built-in program "Pro", and the first check must fail.
- **Files:** `planning/business.md` now. Later `index.html`, `sw.js`, the test; the purchase check lives on the Pro server.
- **Risk:**
  - Money, contracts and revenue-share terms with each coach; tax reporting on payouts (not researched here).
  - Store fees come off the top (Apple 3.1.1 for digital content, Play Billing).
  - Liability for third-party programming: we publish it, so it must meet our safety bar and make no health claims (BIZ-15).
  - A bought program lives in the user's own data and can be copied. That's accepted.
- **Status:** plan of record (owner yes 2026-11-08, "plus-items yes"). After public launch and BIZ-21's triggers; the last of the three layers.
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **Guardrails 1 and 5 change.**
  - **Guardrail 1:** no program on the free-forever list (Strength & Size, Bodyweight, Mobility & Flexibility, every Medically Modified style, Senior Strength & Balance) ever moves into the coach store or behind Plus. The other built-in programs are in Platestep Plus, not sold one by one, and we still never sell a program we wrote on its own.
  - **Guardrail 5:** the picker lists built-in programs first. The 20 library programs carry only BIZ-34's Plus label. Free-forever programs and a client's coach-assigned programs carry no price, lock or label.
  - **Criterion 2, first bullet,** reads: "every free-forever key renders with no price, lock, Plus or 'Pro' element; library keys show only BIZ-34's label".

---

### BIZ-25: Move the app to its own origin, with export and import
- **Why:** the app lives at `jdabeast5.github.io/Training-Log`. Pointing a custom domain at it (or moving hosts) changes the origin, and localStorage and IndexedDB, which hold every log and progress photo, don't follow. Installed copies would open empty (marketing-manager B2).
- **Change:** none until answered. If yes, the follow-up item writes its own criteria. The outline:
  - the old origin shows a one-time "We've moved" sheet with a full backup export (the existing JSON backup already includes photos, ~34215);
  - the new origin offers import on first launch;
  - nothing is deleted at the old origin.
- **Acceptance criteria:** the owner's answer is recorded here.
- **Test plan:** none until answered.
- **Files:** later `index.html`, `sw.js`.
- **Risk:** data loss if done wrong. Never set a Pages custom domain on the app's repo as a side effect of BIZ-08.
- **Status:** parked (owner 2026-11-08: "25 forward". The domains only forward to the app; the origin doesn't move. Revisit at the store launch.)

### BIZ-26: The barcode library loads with an integrity hash
- **Why:** the barcode library runs from `cdn.jsdelivr.net` and `unpkg.com` by `<script src>` (~35227) with no Subresource Integrity, in a page that holds health data. A compromised CDN file would run with full access to every log (business-manager, non-blocking).
- **Change:** pin the exact version URL on both CDNs and add `integrity="sha384-…"` plus `crossorigin="anonymous"` to the loader. First check that both CDNs serve byte-identical files for that version; if they don't, each URL gets its own hash. No other loading change.
- **Acceptance criteria:**
  1. Every `<script>` element the barcode loader creates (the real loader, run in jsdom with `document.createElement` observed) has a non-empty `integrity` attribute starting `sha384-` and `crossorigin="anonymous"`.
  2. Each pinned URL contains an exact version (no `@latest`, no bare major).
  3. The fallback order between the two CDNs is unchanged.
- **Test plan:** new `test-barcode-sri.js`. Sabotage: drop the `integrity` attribute, and criterion 1 must fail. The PR records the hash computation (command and output) and a Playwright check that a real barcode scan still loads the library.
- **Files:** `index.html` (~35227), `sw.js`, the test.
- **Risk:** a wrong hash silently disables barcode scanning. Guarded by the Playwright load check and the existing barcode tests.
- **Tools:** `security-review`.
- **Status:** done (v3.635, PR #219)

### BIZ-27: The money rule, revised: a frozen free floor plus Platestep Plus for new extras
- **Why:**
  - **The owner, 2026-11-23:** "it is supposed to bring in income primarily while helping the community" (`planning/monetization-2026-11.md`, header).
  - **Under the current rule** (business.md §3.3: only server-run things can be paid), there is nothing to sell until hosted AI and sync exist. That's after a server, counsel and BIZ-21's six triggers, so Q3 2027 at the earliest. At about 1k active users, server and AI costs would eat most of that revenue (monetization §1.1).
  - **Freemium needs a reason to pay:** the median freemium app converts about 2.1% of downloads to paid by day 35, against 10.7% for a hard paywall ([RevenueCat 2026 benchmarks](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026), via search).
  - **It can still change honestly:** the "What's free" paragraph isn't published (BIZ-18 is unbuilt), so changing it now takes nothing from anyone.
- **Change:** none in code. If approved:
  - business.md §3.3 and §3.4 adopt the monetization §3.1 rule: everything in the app at public launch is free forever; safety is never paid; an optional membership holds **new** extras, on the phone or on our servers. No ads, no data selling, no quotas, no clawbacks, BYO-key AI free.
  - BIZ-18 ships the §3.6 paragraph instead of its current text, and its hold lifts.
  - BIZ-21's T1 (retention) and T3 (demand) no longer gate the membership's **on-device** extras. All six triggers still gate hosted AI and sync.
  - BIZ-22 adds path B (web payments) now, because iPhone users have no store build. Licences are offline and signed by hand (BIZ-29).
  - No shipped feature moves into the membership (BL-17, BL-20, BL-31, MKT-06 and every chart stay free), and the planned BL-27, BL-29 and BIZ-13 stay free.
- **Acceptance criteria:** the owner's answer is recorded in business.md §3 (replacing the "Revised recommendation (pending owner)" note) and in monetization §6. If approved, `planning/launch-copy/whats-free.md` carries the §3.6 paragraph, and BIZ-18's text matches it word for word.
- **Test plan:** none; a decision. BIZ-18's `test-whats-free.js` later enforces the chosen text.
- **Files:** `planning/business.md`, `planning/monetization-2026-11.md`, `planning/launch-copy/whats-free.md`, `planning/backlog.md` (BIZ-18, BIZ-21, BIZ-22).
- **Risk:**
  - Reviewers may read any paid tier as "the free app got worse". The guard is that the floor is everything at launch, published before any paid extra exists.
  - Ads stay out, and that leaves money on the table at scale: monetization §1.4 puts it at about $13,000–38,000 a year in gross ad revenue at 10k active users (an assumption).
- **Status:** answered (owner yes 2026-11-23, "1-6 yes"). Recorded in business.md §3 (adopted note) and monetization §6; `whats-free.md` and BIZ-18 carry the §3.6 paragraph, naming Platestep Plus. *Original question:* "Replace 'free forever on the phone, Pro only for server costs' with 'everything at launch free forever, safety never paid, and a membership for new extras on the phone or server, no ads ever', and publish monetization §3.6's paragraph at launch?" **Recommendation:** yes. It makes income possible in 2027 without taking anything from anyone, and it keeps every promise that protects users.
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **Superseded by hybrid C.** The rule is now:
  - **Free forever:** logging, your own routines, history and charts, food, health, backup and export, BYO-key AI, the three starter programs, every Medically Modified style and Senior Strength & Balance, and a free membership on request.
  - **Platestep Plus:** the other 20 built-in programs after a 14-day trial, plus the new extras.
  - **Grandfathering:** anyone who trains before Plus launches keeps every program free.
  - **The free list is fixed at launch,** and nothing on it ever moves behind Plus.
  - **Unchanged:** no ads, no data selling, no quotas on the free list, BYO-key AI free.
  
  Recorded in `business.md` §3 (the 2026-11-30 note) and `whats-free.md`. The answer above is kept as the record.

### BIZ-28: A "Founding Supporter" link on the web build at launch
- **Why:**
  - It's the fastest honest first dollar: no server, no accounts and nothing locked (monetization §1.5, §4).
  - **Store rules:** Apple has rejected an About-page "Tips" link under guideline 3.1.1 ([Apple forum 844046](https://developer.apple.com/forums/thread/844046)). Google Play requires its billing for digital goods ([Payments policy](https://support.google.com/googleplay/android-developer/answer/10281818), via search). So the link appears only outside a native shell.
- **Change** (once the owner supplies the Stripe Payment Link URL):
  - Add a constant, `SUPPORT_URL`, next to `APP_NAME`.
  - Add one link in Settings → About, "Support Platestep", with the line: "Founding Supporters pay for development and get a year of Platestep Plus at the founding price when it launches. Nothing in the app is locked."
  - Add the same URL to the README and to MKT-14's landing page.
  - Render the link only when the app isn't running in a native shell, by reading the existing environment check if there is one (re-grep). Don't touch the Capacitor files.
  - No price appears in the app: the Stripe page shows it.
- **Acceptance criteria:**
  1. In the real `index.html` parsed with jsdom, exactly one `a#supportPlatestepLink` exists. It's inside the Settings About section, `href === SUPPORT_URL`, it starts with `https://`, and it has `target="_blank"` and a `rel` containing `noopener`.
  2. With a native shell stubbed (`window.Capacitor = {isNativePlatform: () => true}`), the real Settings render leaves 0 visible support links. Without the stub, 1.
  3. Rendering Settings makes 0 `fetch`, `XMLHttpRequest` or `sendBeacon` calls (stub-counted).
  4. The link and its line contain no currency symbol and no digit (regex count 0).
  5. No element outside Settings matches `/support platestep|supporter/i` (the whole static app, as in BIZ-18a criterion 1), and `test-free-list-guard.js` still passes.
  6. `README.md` contains `SUPPORT_URL`'s exact value.
- **Test plan:** new `test-support-link.js`, with the real Settings markup and the real render path. Sabotage: render the link unconditionally, and criterion 2 must fail; put a "$" in the line, and criterion 4 must fail.
- **Files:** `index.html` (constants near `APP_NAME`, and the Settings About section; re-grep), `sw.js`, `README.md`, the test; later `about.html` (MKT-14).
- **Risk:**
  - It's money, an account (Stripe, in the LLC's name, BIZ-32) and a promise: a year of Platestep Plus to deliver. So the supporter terms say "refundable on request until Platestep Plus v1 ships".
  - The privacy page must name Stripe as the payment processor (BIZ-16). Stripe holds the buyer's email; the app holds nothing.
- **Status:** ready (owner yes 2026-11-23, "1-6 yes"). **Roadmap slot 92a, Phase 5, after BIZ-18**, behind the Phase 3 hard gate like every Phase 5 slot. **A run also skips it until the owner records two things in this item:** the Stripe Payment Link URL for `SUPPORT_URL`, and that BIZ-32 steps 1–4 and 10 are done (LLC, registered agent, EIN, bank account, and terms, refund policy and privacy line). The same pattern as BIZ-08's domain. *Original question:* "At the web launch, add a 'Support Platestep' link (Stripe, $19.99, a year of founding membership paid in advance, refundable until it ships; web build only)?" **Recommendation:** yes. It's honest, it's first income in December 2026, and it locks nothing.
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **The support line changes.** "Nothing in the app is locked" stops being true once Platestep Plus launches. The line becomes: "Founding Supporters pay for development and get a year of Platestep Plus at the founding price when it launches." The criteria are unchanged: still no digit and no currency symbol.

### BIZ-29: Platestep Plus v1: on-device extras behind an offline, signed licence
- **Why:**
  - On-device extras cost about nothing to run, so membership income is margin from the first member (monetization §1.1).
  - There's no server, so the licence is a short code signed on the owner's own computer and verified in the app with WebCrypto (ECDSA P-256). There's no network call and no account (monetization §4).
- **Change** (after BIZ-27 and BIZ-30 are approved):
  - **The check:** add a pure `verifyMemberLicence(code, publicKeyJwk = LICENCE_PUBLIC_KEY_JWK)` that returns `{valid, plan, expires, founding}`. The payload holds a licence id, a plan (`member` or `community`), an expiry, the founding flag and a signature. **No email or name.**
  - **Storage:** the code is stored with `window.storage` under a namespaced key and travels in the JSON backup.
  - **Where members see it:** a Settings → Platestep Plus section, `#plusSection` (enter a code; see the plan and expiry). It's the only place Platestep Plus is advertised in the app, apart from What's New, the What's-free note and BIZ-28's support line.
  - **v1 extras:**
    - coaching notes per program week, written and cited in `content-*.js` for 3–4 programs first, with no health claims and none for `MEDICAL_STYLES`;
    - an `earlyAccessUntil` date on new programs only, after which they're free;
    - later items add the reports and the Year in Lifting extras.
  - **Signing tool:** `tools/licence/sign.js`, run on the owner's machine. The private key is read from outside the repo and is never committed; `.gitignore` covers `*.pem`.
  - **Play Billing** in the native build belongs to the Capacitor track. This item only defines the entitlement shape that path must set.
- **Acceptance criteria:**
  1. **Real codes verify, and only real ones.** With a test key pair generated in the test, a code signed by its private key verifies as `valid: true` with the right plan and expiry. The same code with one character changed is `valid: false`. A code signed by a different key is `valid: false`. A code past `expires` plus 14 days (a stubbed date) is `valid: false`.
  2. Verifying makes 0 network calls (stub-counted).
  3. **Without a licence, the free areas are unchanged.** The whole static app and the four renderers in BIZ-18a criterion 2 show 0 coaching-note or early-access elements and no teaser. `test-free-list-guard.js` passes, extended outside `#plusSection` to the case-sensitive `/\bPlus\b/` plus `/\b(Platestep Plus|membership|subscribe|subscription)\b/i`. The only allowlisted elements are `#whatsFreeNote` (BIZ-18) and BIZ-28's support line. A bare, case-insensitive "plus" isn't banned: it appears 207 times in ordinary copy at v3.632, while a capitalised "Plus", "Platestep Plus" and "subscri…" appear 0 times, and "membership" only in script comments.
  4. With a valid licence, a program week that has notes renders its coaching-note element (count 1). Without one, the count is 0.
  5. A program with `earlyAccessUntil` in the future is in the picker for members only. After that date (stubbed) it's listed for everyone. **No program present at launch has `earlyAccessUntil`** (count 0, a guard against gating the floor).
  6. **Safety is never gated.** The real BL-01, BL-02 and BL-69 functions, the safety cues and the substitutions return identical output with and without a licence.
  7. Removing the licence leaves every `ex:` key and setting identical (storage snapshot before and after); only member extras disappear.
  8. `LICENCE_PUBLIC_KEY_JWK` contains no `d` (private) field, and no file in the repo contains a PEM private key header (scan count 0).
- **Test plan:** new `test-membership-licence.js`, using Node's `webcrypto` as `crypto.subtle` in jsdom, with the real `verifyMemberLicence`, the real picker render and the real Settings render. Sabotage: skip the signature check, and criterion 1's tamper case must fail; give `strength` an `earlyAccessUntil`, and criterion 5's guard must fail.
- **Files:** `index.html`, `sw.js`, `content-masterclasses.js` or a new `content-*.js` note (re-grep), `tools/licence/sign.js` (new, dev-only), `.gitignore`, the test.
- **Risk:**
  - The repo is public, so the check can be patched out. That's accepted; server features stay protected on the server.
  - **Key management:** if the private key is lost, no new codes; if it leaks, anyone can mint them. Keep two offline copies; rotating the key means a new public key in a new version.
  - Money, accounts (Stripe), terms of sale and refunds, which counsel should read.
  - Note content must pass the auditor and BIZ-15's claims rules.
- **Status:** ready (owner yes 2026-11-23, "1-6 yes"; name "Plus"). **Roadmap slot 99:** after the Phase 5 launch builds (slots 89–92a) are merged, and **no sooner than 2027-02-01**, so it ships around March 2027. **A run also skips it until the owner records `LICENCE_PUBLIC_KEY_JWK` here** (public key only; he generates the key pair on his own machine). Coaching notes need the exercise-auditor's review; a first version may ship the licence check, the Plus section and the early-access flag with notes for one program, and later items add notes for more programs. *Original question:* "Build membership v1 (coaching notes, early-access programs, then reports and Year in Lifting extras) behind offline signed licence codes sent by hand after a Stripe sale, about March 2027, with Play Billing added when the Capacitor track supports it?" **Recommendation:** yes, after BIZ-27 and BIZ-30.
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **The scope gains the library gate and the trial clock,** built as **BIZ-34** (slot 99a) and **BIZ-33** (slot 99b), right after this item. This item's own criteria stand, with two readings:
  - criterion 3's "free areas" means everywhere except the picker's library labels from BIZ-34;
  - criterion 5's guard (no launch program has `earlyAccessUntil`) is unchanged.
  
  A valid licence with plan `member` or `community` opens every program (BIZ-34 criterion 7).

### BIZ-30: Platestep Plus prices, trial, lifetime and name
- **Why:**
  - **Prices (third-party, monetization §3.3):** Hevy $2.99/$23.99/$74.99 lifetime; Strong $4.99/$29.99/$99.99; Boostcamp $14.99/$59.99; MacroFactor $11.99/$71.99; Fitbod $15.99/$95.99.
  - **The category median** is $9.70 a month and $39.99 a year (RevenueCat 2025 via [Airbridge](https://www.airbridge.io/en/blog/subscription-app-pricing-by-category-2026-benchmark), secondary).
  - **BIZ-20** already approved a founding price at half of list.
- **Change:** none in code. The proposal:
  - **List price:** $5.99 a month or $39.99 a year.
  - **Founding price:** $19.99 a year or $2.99 a month, locked while subscribed.
  - **Launch pricing:** v1 is sold at the founding price only; the list price starts for new members when v2 (hosted AI and sync) ships.
  - **Trial:** none on v1. A 7-day trial on the annual plan from v2, with the price and conversion date shown at the same size as the offer.
  - **No lifetime plan at launch.** Revisit after six months, for on-device extras only, at about 2.5× annual. Never for hosted AI.
  - **The name:** **Platestep Plus** (owner, 2026-11-23: "Call it Plus"). Not "Pro", per BIZ-18a's guard.
- **Acceptance criteria:** the owner's answer is recorded in monetization §6 and business.md §3.7. BIZ-29's and BIZ-22's later items use these numbers.
- **Test plan:** none; a decision.
- **Files:** `planning/monetization-2026-11.md`, `planning/business.md`.
- **Risk:** a price that's too low can't carry hosted AI. BIZ-21's T4 measures AI cost per member before v2, and the list price can still be raised for new members then. Founding prices never change.
- **Status:** answered (owner yes 2026-11-23, "1-6 yes"; the name **Platestep Plus**, "Call it Plus"). Recorded in monetization §3.3, §3.4 and §6. *Original question:* "$5.99 a month or $39.99 a year list; $19.99 a year founding (locked); v1 at the founding price only; a trial only from v2; no lifetime at launch; and do you want 'Membership' or 'Plus'?" **Recommendation:** yes to the numbers. The name is your call; "Membership" is plainest. *(Superseded: the owner chose "Plus" on 2026-11-23.)*
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **Trial terms change; prices don't.**
  - **Prices:** $5.99 a month or $39.99 a year, and $19.99 a year founding, locked.
  - **The trial:** **14 days of the library from Plus v1,** starting at the first logged set of a paid program. On the web it takes no card: it's an on-device clock read from the log, and nothing converts automatically. On Play it's Play Billing's own trial, with the end date in the same size as the offer.
  - **Notices:** the end date is shown when the trial starts, with a reminder 2 days before it ends (BIZ-33).
  - **Superseded:** "none on v1; 7-day trial on the annual plan from v2".

### BIZ-31: A free membership for anyone who needs it, plus gifted memberships
- **Why:**
  - The owner built this "especially [for] those who may need some guidance".
  - The free floor already includes all of training and safety. This makes sure the extras don't divide people by money either.
  - The on-device extras cost about nothing to give away, and hosted AI has a measurable cost (monetization §1.1, §3.5).
- **Change:** none in code beyond BIZ-29, which already supports plan `community`. The process:
  - **How to ask:** email `support@platestep.com` and say money is tight. **No proof and no questions;** a one-year code; renew on request.
  - **AI cost:** the community membership gets hosted AI under the same fair-use limit, from a monthly pool the owner sets.
  - **Gifts:** members can buy a gift membership that adds to the pool.
  - **Where it's said:** in the "What's free" paragraph (monetization §3.6) and the Platestep Plus section.
- **Acceptance criteria:** the owner's answer is recorded in monetization §6. If approved, BIZ-29's criterion 1 includes a `community` code that verifies with `plan === 'community'`, and the Platestep Plus section (`#plusSection`) shows the request line (count 1).
- **Test plan:** covered by BIZ-29's test once approved.
- **Files:** `planning/monetization-2026-11.md`; later `index.html` (via BIZ-29).
- **Risk:**
  - People who could pay may ask. That's accepted: the on-device extras cost nothing, and the AI pool is capped.
  - It handles the requester's email. That's support mail, the same as any support request, and the privacy page says so.
- **Status:** answered (owner yes 2026-11-23, "1-6 yes"). It's built through BIZ-29 (plan `community`) and runs as an owner process by support email. *Original question:* "Offer a free one-year membership to anyone who asks and says money is tight, with no proof, renewable, with hosted AI from a capped pool; and let members gift memberships into that pool?" **Recommendation:** yes.
- **Owner 2026-11-30: hybrid C** (`planning/trial-paywall-2026-12.md`, PR #307; `pitch.md` Owner's answers). **The free membership now also opens the program library.** The trial-end screen (BIZ-33) offers it at the same size as "subscribe". "The free floor already includes all of training" now reads: logging, your own routines, the starter programs and every safety-led program.

### BIZ-32: Business setup before the first sale: LLC, tax and payment accounts
- **Why:**
  - Taking money needs a seller of record, a bank account and tax handling.
  - Forming the Florida LLC **before** the first sale avoids moving Stripe and payouts later. It's $125 to file, and the annual report is $138.75, due 1 January to 1 May, with a $400 late fee ([Sunbiz fee schedule](https://dos.fl.gov/sunbiz/forms/fees/llc-fees/)).
  - Selling outside the US on Stripe can bring EU and UK VAT from the first sale (monetization §4.2).
- **Change:** none in code. The owner's checklist is monetization §4.2:
  1. LLC on Sunbiz;
  2. registered agent;
  3. EIN;
  4. a business bank account;
  5. a CPA on self-employment and estimated tax;
  6. Florida's treatment of digital sales;
  7. Stripe Tax or a merchant of record (for example Paddle, 5% + 50¢, secondary) before any non-US sale, or US-only sales at first;
  8. a local business tax receipt if the county requires one;
  9. the Play account transfer to the LLC (D-U-N-S possibly needed; unverified);
  10. terms of sale, a refund policy, and the privacy page naming Stripe (counsel reads them);
  11. optional: express interest in Google Play Pass once the Play listing is live ([Play Pass](https://play.google.com/console/about/programs/googleplaypass/)).
- **Acceptance criteria:** the owner records each step's date in monetization §4.2. BIZ-28 doesn't go live before steps 1–4 and 10 are done.
- **Test plan:** none; owner steps.
- **Files:** `planning/monetization-2026-11.md`.
- **Risk:** this is not legal or tax advice. Using the owner's SSN instead of an EIN, or mixing personal and business money, weakens the LLC's protection.
- **Status:** answered (owner yes 2026-11-23, "1-6 yes"). It's the owner's action **O7** in `pitch.md`, due before the first sale (target 12 December 2026). BIZ-28 can't go live until steps 1–4 and 10 are recorded. *Original question:* "Form the Florida LLC, get the EIN and open a business bank account before the first sale (target 12 December), and use Stripe Tax or a merchant of record before selling outside the US?" **Recommendation:** yes.

### BIZ-33: The trial notices and the trial-end screen (hybrid C, T1)
- **Why:**
  - The owner chose hybrid C on 2026-11-30 ("C"): the 20 library programs are in Platestep Plus after a 14-day trial (`planning/trial-paywall-2026-12.md`; `pitch.md` Owner's answers).
  - A trial is "having it yesterday" for every new user. Without a clear start and end it becomes "it was free and then it wasn't" reviews, the MyFitnessPal lesson (business.md §3.2). Monetization §3.3's rule: the end date is stated at the start, in the same size as the offer, with a reminder 2 days before.
  - The mission: someone who can't pay must see the free path at the moment the trial ends. That means the free programs and the free membership (BIZ-31), shown at the same size as "subscribe".
- **Change** (after BIZ-34; extends Today and the existing sheet pattern; no new abstraction):
  - **Trial start:** on the day of a user's first logged set in a library program, Today shows `#trialNotice`. It's one plain line with the end date: "Free until {date}. After that, this program is part of Platestep Plus. Your logs stay yours either way."
  - **Reminder:** on the trial's last 2 days, `#trialNotice` says "Your free trial of this program ends {date}." It isn't modal, and it isn't shown on other days. Nothing is stored to remember it, because the day decides.
  - **Trial end:** opening Today on a closed library program (BIZ-34's `programAccess` says `closed`) shows `#trialEndSheet` with three buttons of one class and the same size, in this order:
    1. "Pick a free program": opens the picker filtered to open programs;
    2. "Join Platestep Plus": opens `#plusSection`;
    3. "Ask for a free membership": a `mailto:` to `support@platestep.com`.
    
    It has one close control. History, the log and export stay reachable.
  - **The launch date:** this item sets `PLUS_LAUNCH_DATE` (a constant next to `APP_NAME`; `null` until now) to the date the owner records below. That's the moment the gate in BIZ-34 starts to apply to new users.
  - **No payment is taken in the app:** on the web, "Join" goes to the Plus section and its Stripe link (BIZ-29). In the native build, Play Billing belongs to the Capacitor track.
- **Acceptance criteria:**
  1. With a stubbed date equal to the trial start, the real Today render contains exactly one `#trialNotice`, and its text contains the formatted end date (start + 13 days). On trial days 1–11 it's absent (count 0). On days 12 and 13 it's present and contains "ends".
  2. With access `closed`, the real Today render shows `#trialEndSheet` with exactly 3 buttons. They share one class and no inline `style`, and their order is free program, Plus, free membership. No button has `autofocus` or a default or primary class that the others lack.
  3. "Pick a free program" opens the picker. Every program it lists is open by `programAccess`, and Strength & Size, Bodyweight and Mobility & Flexibility are among them.
  4. In the mid-block grace (BIZ-34 criterion 4), `#trialEndSheet` is absent.
  5. Closing the sheet changes no storage key (snapshot before and after) and starts no timer (stubbed `setTimeout` and `setInterval` count 0). Nothing switches to a paid state.
  6. Every string in the notice and the sheet matches none of `/\b(pro|premium|upgrade|unlock|hurry|last chance|only \d)\b/i`, and has no countdown.
  7. 0 network calls in all of the above (stubbed `fetch`).
  8. With `PLUS_LAUNCH_DATE` still `null`, none of these elements ever renders.
- **Test plan:** new `test-trial-screens.js`, in jsdom with the real Today render, the real `programAccess` and `earliestTrainingDate`, and a fixture corpus of `ex:` keys under a library program. Sabotage: give the "Join" button a `primary` class, and criterion 2 must fail; show the reminder from day 10, and criterion 1 must fail.
- **Files:** `index.html` (Today, the sheet markup, the constant), `sw.js`, the test.
- **Risk:**
  - Money and a public promise. The copy is owner-approved through C, but the exact sentences go in the PR's description for him to see.
  - **Not a stored-data change:** it reads the log and the date and stores nothing new.
- **Status:** ready (owner "C", 2026-11-30). **Roadmap slot 99b, after BIZ-29 and BIZ-34, and no sooner than 2027-02-01.** A run also skips it until the owner records `PLUS_LAUNCH_DATE` here: the day Platestep Plus goes on sale, announced at least 30 days earlier in What's New and on the landing page (business.md §3.4).
- **Owner 2026-11-30 (launch answers, `launch-checklist.md` §5):** **the Plus month is March 2027**, announced on the public launch day (Tue 19 Jan 2027) in What's New and on the landing page. **The exact day isn't set yet.** It must be at least 30 days after the announcement and no sooner than 2027-02-01; any day in March meets both. `PLUS_LAUNCH_DATE` stays unrecorded until he picks it.

### BIZ-34: The program gate and the trial clock, read from the log (hybrid C, T2)
- **Why:**
  - The owner chose hybrid C on 2026-11-30 ("C"). Free forever: Strength & Size, Bodyweight, Mobility & Flexibility, all 13 Medically Modified styles and Senior Strength & Balance. The other 20 built-in programs are in Platestep Plus after a 14-day trial. Anyone who logs a set before Plus launches keeps everything (`planning/trial-paywall-2026-12.md` §4–§5).
  - There are no accounts and no server, so the clock has to come from data the device already holds. Each `ex:` key carries its program (`parseExKey`, `parts[1]`), and `earliestTrainingDate` already reads the first logged set (BIZ-19).
  - Safety is never paid, so the clinical and senior programs must be provably ungateable.
- **Change** (extends existing functions; no new abstraction):
  - **The free list:** a constant `FREE_PROGRAM_KEYS = ['strength','bodyweight','mobility','medical','senior']` next to `programs`. `medical` covers every `MEDICAL_STYLES` style.
  - **A pure function, `programAccess(key, {corpus, licence, today, launchDate})`,** returns `{open, reason}`, with `reason` one of `free`, `not-built-in`, `prelaunch`, `grandfathered`, `member`, `trial`, `grace` or `closed`:
    - **`free`:** `key` is in `FREE_PROGRAM_KEYS`.
    - **`not-built-in`:** `key` isn't a built-in program (custom routines, imported or coach-assigned programs).
    - **`prelaunch`:** `launchDate` is `null`, so nothing is gated.
    - **`grandfathered`:** `earliestTrainingDate(corpus)` is before `launchDate`.
    - **`member`:** a valid BIZ-29 licence (plan `member` or `community`).
    - **`trial`:** the trial start is the earliest logged-set date, on or after `launchDate`, in any `ex:` key whose program is a library key. The trial is open for 14 days, from start through start + 13 days.
    - **`grace`:** after day 14, until the Sunday of the calendar week that holds the trial's last day (the existing `mondayOf` + 6). This is "finish the current week".
    - **`closed`:** none of the above.
  - **A user who hasn't started a trial** can start any library program from the picker. Their first logged set starts the clock.
  - **The picker:** each library key shows one label, "Plus", or "Plus · 14 days free" before a trial starts, and only when `programAccess` isn't open for a reason other than `trial`. Free-forever keys show nothing.
  - **Nothing logged is ever locked.** History, PRs, charts, export and backup read every `ex:` key whatever the access. `closed` only stops new sessions of that program from rendering on Today (BIZ-33's sheet takes their place).
  - **The quick start (BIZ-01)** only defaults to an open program.
  - **The free-list guard** (`test-free-list-guard.js`) gains `FREE_FOREVER` and the picker-label allowlist (BIZ-18a note).
  - **Not a stored-data change.** It adds no storage key and no field. The trial start, grandfathering and access are all derived from existing `ex:` keys, the licence BIZ-29 already stores, and a code constant (`PLUS_LAUNCH_DATE`, which is `null` until BIZ-33 sets it). Clearing the log resets the clock, but it also deletes the user's history. That's accepted, like the public-repo licence check (monetization §4).
- **Acceptance criteria:**
  1. `FREE_PROGRAM_KEYS` is exactly those 5 keys, each a real key of the evaluated `programs`. The library is the other built-in keys, 20 at v3.703: count them from `programs`, don't hard-code the number.
  2. **Safety is never gated.** For every combination of: no licence; `launchDate` set; a corpus that started a trial 60 days ago; and today far past it, `programAccess` is open for `medical` (each `MEDICAL_STYLES` style key in the corpus), `senior`, `strength`, `bodyweight` and `mobility`. Sabotage: remove `medical` from `FREE_PROGRAM_KEYS`, and this fails; remove `senior`, and it fails.
  3. **Prelaunch:** with `launchDate === null`, all built-in keys are open (count equals `Object.keys(programs).length`).
  4. **The clock:**
     - a corpus whose first library-program set is on date D (≥ `launchDate`) is open with reason `trial` on D and on D + 13;
     - it's `grace` on D + 14 when that day falls in the same calendar week as D + 13;
     - it's `closed` the Monday after that week.
     - Sets with 0 reps (BL-77: not a logged set) don't start the clock.
  5. **Grandfathering:**
     - a single logged set dated `launchDate − 1`, in any program (free or library), opens every built-in key with reason `grandfathered`;
     - the same set dated on `launchDate` doesn't;
     - a 0-rep entry dated before `launchDate` doesn't.
  6. **Not built-in:** a key that isn't in `programs` (a custom routine or coach program fixture) is open with reason `not-built-in`.
  7. **Members:** a valid `member` licence and a valid `community` licence (BIZ-29's test key pair) open every key; a tampered code doesn't.
  8. **Logs are never locked:** with a library key `closed`, the real `renderHistory` output and the real JSON export still contain that program's entries (count unchanged from the open case).
  9. **The quick start:** with `launchDate` set and no grandfathering, the real BIZ-01 path never sets `activeProgram` to a key whose access is `closed`. The gym default is `strength`, and the home default is `bodyweight`.
  10. **Stores nothing:** a storage-key snapshot before and after rendering the picker and calling `programAccess` across criteria 2–9 is identical, and there are 0 network calls (stubbed `fetch`).
  11. **The guard:** `test-free-list-guard.js` passes, with any Plus label on a `FREE_FOREVER` key failing it. Sabotage: label `senior` "Plus", and it fails.
- **Test plan:** new `test-program-gate.js`, in jsdom with the real `programs`, `MEDICAL_STYLES`, `parseExKey`, `earliestTrainingDate`, `mondayOf`, `programAccess`, picker render, `renderHistory` and export. Also re-run `test-quick-start.js`, `test-membership-licence.js` and `test-free-list-guard.js`. The sabotages are as listed above.
- **Files:** `index.html` (the constant near `programs`; `programAccess` near `earliestTrainingDate`; the picker; the BIZ-01 default), `sw.js`, `test-program-gate.js` (new), `test-free-list-guard.js`.
- **Risk:**
  - Money, and the free/paid line in code. A bug that gates a free program would break a public promise, which is why criteria 2 and 11 exist.
  - Re-grep every line number: they drift.
- **Status:** ready (owner "C", 2026-11-30). **Roadmap slot 99a, right after BIZ-29, and no sooner than 2027-02-01.** It ships inert (`PLUS_LAUNCH_DATE = null`, so nothing is gated) until BIZ-33 sets the date.

### BIZ-35: The promise, reworded everywhere at once: "Free to log and to start"
- **Why:**
  - The owner chose hybrid C on 2026-11-30 ("C"). Once the library is in Platestep Plus, "Free, no ads, no account" overstates what's free.
  - The promise lives in five places that BIZ-07 deliberately keeps identical, and two tests pin it: `test-metadata-truth.js` (`PROMISE`: the meta description, `og:description`, `manifest.json` and the README) and `test-first-launch.js` (`#userPickerPromise`).
  - So it can't change in the README alone: that would split the promise and fail both suites. *(That's why the 2026-11-30 planning PR didn't edit the README itself.)*
- **Change:** the one sentence, in all five places plus both tests' `PROMISE` constants, becomes: "Programs built on published research that tell you what to lift next, one tap per set. Free to log and to start, with no ads and no account, and your logs stay on your phone." Nothing else in the README changes.
  - *(Owner 2026-11-30, "4 softer": "Proven programs" becomes the research-based wording from `launch-copy/claims-review.md` §10 until the clinician's review (BIZ-15) passes. It can return after that review, as its own item with the clinician's yes on record. The sentence with "Proven" ("Proven programs that tell you what to lift next, one tap per set. Free to log and to start, with no ads and no account, and your logs stay on your phone.") is kept here as the record.)*
- **Acceptance criteria:**
  1. The parsed `index.html` meta description, `og:description`, `#userPickerPromise`, `manifest.json`'s `description` and a line of `README.md` each equal the new sentence exactly.
  2. The old sentence's "Free, no ads," appears 0 times across those files, and so does "Proven" (case-insensitive; owner 2026-11-30, "4 softer").
  3. `test-metadata-truth.js` and `test-first-launch.js` pass with their `PROMISE` constants updated, and both keep their existing sabotages.
- **Test plan:** update the two existing suites. Sabotage: change one word in `manifest.json` only, and `test-metadata-truth.js` must fail. The sentence is longer than the old one: check the first screen in the harness at 320 and 402 px (`firstrun-*`), and note the line count in the PR.
- **Files:** `index.html` (head meta, `#userPickerPromise`), `manifest.json`, `README.md`, `sw.js`, `test-metadata-truth.js`, `test-first-launch.js`.
- **Risk:**
  - It's public copy, but the owner approved the wording with C.
  - iOS fixes a home-screen app's name and icon at install, but not its manifest description, so no re-add is needed (CLAUDE.md: home-screen installs).
- **Status:** ready (owner "C", 2026-11-30). **Roadmap slot 72f1: the next build after the routine bug batch (BL-92), ahead of the foldables and BL-52, and outside the Phase 3 gate** (owner 2026-11-30, "2 yes": the live README and first screen carry the old promise today, so the new line goes live before any public step). Nothing blocks it: it has no dependency, and it stacks on the open routine PRs like any build. *(Earlier slots: 91a, then 89a on 2026-11-30.)*

### BIZ-36: The clinical programs wait for their review ("coming soon"), without moving anyone off theirs
- **Why:** the owner chose slimmer reviews on 2026-11-30 ("As you recommend"), so the clinician can't hold up the 19 January 2027 launch. If no physical therapist or doctor is booked by about 15 December, the medically modified programs and Senior Strength & Balance launch unreviewed unless they're held back. The fallback holds them back from **new** selection only. **Hiding them outright would interrupt existing users** (the owner's friends in the soft launch, and anyone on `medical` or `senior` today), because `renderProgramSelector` (`index.html:17010`) builds the only list a user can stay on.
- **Change:**
  - Add a constant `CLINICAL_REVIEW_PENDING` next to `APP_NAME`.
  - While it's `true`, `renderProgramSelector` leaves the `medical` and `senior` options out of every optgroup, **unless that key is the active program**. In that case its option stays and stays selected, and `toggleMedicalCard`'s style selector works as today.
  - Add one line under `#programSelectDesc`: "Medically modified and senior programs are coming soon, after a clinician's review. Platestep is for general fitness, not medical advice." No `disabled` option, no lock and no pay words, so `test-free-list-guard.js` still passes.
  - `quickStartAllows` (`index.html:10640`) returns `false` for `senior` while the flag is on; `medical` is already excluded.
  - **No stored data changes.** It reads `activeProgram` and writes nothing. Bringing the programs back is a one-line build that sets the flag to `false` once the owner records the clinician's yes.
- **Acceptance criteria:**
  1. With the flag `true` and `activeProgram='strength'`, the real `renderProgramSelector` renders 0 options with value `medical` or `senior`, and the "coming soon" line is present once.
  2. With the flag `true` and `activeProgram='medical'`, the `medical` option renders once and is selected. The medical card shows, and its style selector lists every `MEDICAL_STYLES` key. The same holds for `senior`.
  3. With the flag `true`, `quickStartAllows('senior', 3, 'home')` is `false`. With it `false`, the result matches today's.
  4. With the flag `false`, the selector's options and text are identical to today's (a before/after snapshot), and the line is absent.
  5. 0 `window.storage.set` or `localStorage.setItem` calls during render (stub-counted).
- **Test plan:** new `test-clinical-coming-soon.js`, with the real `renderProgramSelector`, `toggleMedicalCard` and `quickStartAllows`, and the fixture pattern of `test-program-recommendation.js`. Sabotage: drop the active-program exception, and criterion 2 must fail; drop the flag check, and criterion 1 must fail.
- **Files:** `index.html` (the constant, `renderProgramSelector`, `quickStartAllows`, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test.
- **Risk:**
  - A user who leaves `medical` or `senior` while the flag is on can't pick it again until the review. The line says why, and their logs stay. Accepted: the alternative, reading history to decide visibility, adds a corpus pass to the picker.
  - `whats-free.md` still names these programs as free forever, which stays true, because they're held back, not paid. BIZ-18 ships unchanged.
  - Guarded by `test-program-recommendation.js` and `test-free-list-guard.js`.
- **Status:** ready, **conditional** (owner "As you recommend", 2026-11-30). **Roadmap slot 89b** (Phase 5, after BIZ-15). **A run skips it unless the owner records "fallback on" here.** He does that if no clinician is booked by about 15 December. If the review is booked, or passes, before 19 January, this item is dropped.

## Marketing (MKT): added by marketing-manager, 2026-11-07

Written against **v3.514**. Evidence and the share-moment design for every item are in `planning/marketing.md` (§0, §1 and §3), from a Playwright walk (Chromium, 402×874, a fresh context plus `/.taste-skill/seed3.html`) and cards rendered with the real `buildShareCardBlob`. Line numbers are `index.html` at v3.514. **Re-grep them before editing.** The same rules and default `Tools:` apply as for every BL item. BIZ-08 (the address on cards) and BIZ-17 (the first-screen promise) are business items; nothing here duplicates them. Ready items are listed first, in suggested build order, then needs-owner items in priority order.

**Rules every MKT share item keeps:** cards are drawn on the device by the existing `buildShareCardBlob` (29510) and leave only through `shareCelebrationCard` (29609), so through the system share sheet the person taps. No new storage keys unless an item says so. Nothing is sent anywhere. No body weight, intake, sleep, heart rate, cycle, pain or condition data on a card by default. Clinical programs (`MEDICAL_STYLES`, 11352) never get a share button.

### MKT-01: Consistency counts training weeks, not consecutive days
- **Why:**
  - `computeStreak` (14040) counts consecutive calendar days in `activity-dates` (written by `recordActivity`, 13961, from set saves at 28521 and session ticks at 28760). The first celebration and share card fire at 7 in a row (`STREAK_MILESTONES`, 14059).
  - Readiness warns "6 days without a rest day" one day earlier (`READINESS_DAYS_NO_REST = 6`, 47130). So the app tells you to rest, then throws confetti for not resting.
  - Anyone following a 3–5 day program can never reach the first milestone, so the main consistency share moment never happens for them.
  - Weekly consistency matches the north star: weekly active trainers, at least 2 sessions a week (business.md §4).
- **Change:**
  - Add `computeWeekStreak()` beside `computeStreak`, reading the same `activity-dates`. A week (Monday to Sunday, local) counts when it has at least `max(2, daysPerWeekPref − 1)` training dates, or 2 when the preference is unset. One missed planned day doesn't break it. The current week counts as alive until it ends (the same "still alive until midnight" rule `computeStreak` documents).
  - Milestones become weeks: `[4, 8, 12, 26, 52]`. The celebration reads "8 weeks in a row" with the sub "Rest days included." The card headline is "8 WEEKS IN A ROW".
  - The streak badge (`renderStreak`, 14108) shows weeks ("8 wk").
  - **Celebration key (spec refresh 2: the summit note below decides it):** a new namespaced key, `week-streak-last-celebrated`, through `window.storage`. The old `streak-last-celebrated` is left alone. No `SCHEMA_VERSION` bump: BL-72 takes 9, and later items have numbers planned.
  - `computeStreak` stays: its other caller is `buildCoachChatContext` (42889). It just no longer drives milestones or the badge.
  - The days-per-week preference is read from `'days-per-week-pref'` (26005).
- **Acceptance criteria:**
  1. Training dates on Mon/Wed/Fri for 4 consecutive weeks, with `daysPerWeekPref = 3`: `computeWeekStreak()` returns 4, and the 4-week celebration fires once.
  2. 7 consecutive training days and nothing before: no celebration (the old 7-day milestone is gone).
  3. A week with 1 training date, with the preference unset: the streak resets to 0 at the end of that week, not during it.
  4. A rest day never breaks the streak inside a qualifying week.
  5. A second render after a milestone doesn't celebrate it again.
- **Test plan:** extend `test-streak.js` with the real `computeStreak`, the new `computeWeekStreak`, `checkStreakMilestone` and a stub storage with fixed dates (stub `getTodayKey`, 13880). Sabotage: count consecutive days again, and criteria 1 and 2 must fail.
- **Files:** `index.html` (14030–14130, 26005 read only), `sw.js`, `test-streak.js`. **Re-pin:** `test-header-refresh.js` lines 56–70 run the real `renderStreak` with only `computeStreak` and `checkStreakMilestone` stubbed and expect `'5 days streak'`. Once `renderStreak` reads `computeWeekStreak`, add that stub and change the expected text to the week form; name it in the PR. `test-up-next.js` (154) stubs `renderStreak` and `test-app-2-0.js` (66) checks only CSS, so both are unaffected.
- **Risk:**
  - Changes a visible number people may be attached to. The What's New line must say why: "Your streak now counts training weeks, so rest days never break it."
  - Today's Priorities and the weekly recap may read the streak. Guarded by `test-streak.js`, `test-weekly-recap.js` and `test-today-priorities.js`.
- **Summit note (summit 2026-11-07):** Preferred implementation: a new namespaced key, `week-streak-last-celebrated`, through `window.storage`, with the old key left alone. That avoids a `SCHEMA_VERSION` bump just to reset a celebration counter (summit §1.7). The streak number lives in UX-11's strip; no confetti.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; the summit's key choice made the spec (it was a note beside a contradicting Change line); the `test-header-refresh.js` re-pin found. Scope unchanged.
- **Status:** done (v3.566, PR #142). Celebration kept per criterion 1 (the summit's "no confetti" note conflicts; flagged in the PR).

### MKT-02: Share cards carry no body data by default
- **Why:** the week card's third row falls back from average sleep to **average body weight**, then **average intake** (`archiveCurrentWeek`, `index.html` 45708; the rows at 45756–45758). Body weight is the most sensitive number in the app, and it lands on a public image without the person choosing it. Sleep is also health data.
- **Change:**
  - The week card's third row becomes training-only: "PRs THIS WEEK" when there was at least one, else "SETS" (total logged sets that week). Sleep, weight and intake rows are removed from the card. (Owner decision D15: sets lead the cards.)
  - **Where the numbers come from (no second implementation):** PRs are the events from the existing `reconstructAllPRs()` (41850) dated inside the week; sets are the logged sets of `readExCorpus()` (41223) entries dated inside the week. Put both in one small async helper, `weekShareTrainingStats(weekStartKey)`, beside `computeWeekStats` (45674). Don't add them to `computeWeekStats` itself: `test-weekly-recap.js` runs `computeWeekStats` without the exercise corpus in its sandbox.
  - `archiveCurrentWeek` must stay free of inline `reduce(`: `test-weekly-recap.js` (line 46) pins that, so the summing lives in the helper.
  - Share text follows the card (it's built from `stats` in `shareCelebrationCard`, 29803; the line is 29814).
  - The archived `weekStats` record (with `avgWeight`, `avgSleep`) is unchanged; only the share card changes.
  - No setting is added in this item. If people ask for body stats on cards, that's a later opt-in item.
- **Acceptance criteria:**
  1. With weight, intake and sleep all logged that week, the `stats` passed to a stubbed `shareCelebrationCard` (captured by clicking the real `#weekShareBtn` after the real `archiveCurrentWeek` runs with stub storage and stubbed AI digests) contain no label in {AVG WEIGHT, AVG INTAKE, AVG SLEEP}.
  2. With 2 PR events dated in the week (stubbed `reconstructAllPRs`), the third row is `{value:'2', label:'PRs THIS WEEK'}`; with none, it's `{value:'<n>', label:'SETS'}` where n is the fixture's set count (a real `weekShareTrainingStats` over a stubbed `readExCorpus`).
  3. With no logged sets and no PRs, the card has its two rows only (WORKOUTS, PROGRAM).
  4. `archiveCurrentWeek` still calls `computeWeekStats(todayMonday)` and contains no `reduce(` (the existing `test-weekly-recap.js` pin keeps passing).
- **Test plan:** new `test-share-card-privacy.js`. Sabotage: restore the weight fallback, and criterion 1 must fail.
- **Files:** `index.html` (45674 area for the helper; 45708–45766; `#weekShareBtn` is at 5940 and rewired at 45761–45765), `sw.js`, `test-share-card-privacy.js` (new).
- **Risk:**
  - Low. Guarded by `test-archive-week-visibility.js`, `test-week-progress.js` and `test-weekly-recap.js`.
  - `reconstructAllPRs` counts an exercise's first logged session as a record (its running max starts empty), so a week that starts a new program can show several "PRs". That's the PR timeline's own definition; the card reuses it rather than inventing a second one. Flag it to MKT-07, which names the record's kind.
- **Spec refresh (2026-11-08):** lines re-grepped at v3.518; the data sources (`reconstructAllPRs`, `readExCorpus`) named, the `test-weekly-recap.js` constraints found, criterion 3 added. Scope unchanged.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped; `test-weekly-recap.js` line 46 still pins "no `reduce(`" in `archiveCurrentWeek`, and `archiveCurrentWeek` still calls `computeWeekStats(todayMonday)` (45715). Scope unchanged.
- **Status:** done (v3.545, PR #120). Flagged for MKT-07: `reconstructAllPRs` counts a first-ever lift as a PR, so a first week can show a PR count.

### MKT-03: Story-format share cards with the app's mark
- **Why:**
  - Cards are 1080×1080 (`buildShareCardBlob`, 29704). Instagram and WhatsApp stories, where achievement shares mostly go, are 9:16, so a square gets letterboxed.
  - The footer is the app's name in capitals as plain text (`ctx.fillText(APP_NAME.toUpperCase(), …)`, 29796, since v3.517; it said "TRAINING LOG" before). The icon's mark, the most recognisable brand asset, appears nowhere on a card.
- **Change:**
  - `buildShareCardBlob(cardData, format)`: `format` is `'story'` (1080×1920, the new default) or `'square'` (today's layout, unchanged).
  - In story format, keep the icon, headline, detail and stats between y = 250 and y = 1620 (clear of the story UI at the top and bottom).
  - Draw the **Sash mark** (the shipped v3.516 icon: the five plate inks as one band on a `--ground` tile) as canvas rectangles, not an image file, at the bottom. **The wordmark stays (owner, 2026-11-09: "keep the name").** MKT-03b is folded into this item: draw `APP_NAME.toUpperCase()` beside the mark in one row, which replaces the plain footer text (29796) so the name never disappears from cards. A reserved line stays under it for BIZ-08's address.
  - The file name is `${appSlug()}-<kind>-<YYYY-MM-DD>.png` (`platestep-pr-2026-11-30.png`; today it's `${APP_NAME.toLowerCase()}.png`, 29811). This item adds the one helper `appSlug()` beside `APP_NAME` (7631): `APP_NAME` lower-cased, with spaces as hyphens. MKT-20 reuses it for the backup file.
  - Colour and type follow `planning/design-vision.md` §3: a flat ink ground with no gradient or glow, the session day's spot ink as the one colour, Archivo for the big figure if UX-02 is approved, else Geist. If the vision's own card items land first, this item only adds the format and the mark to them.
- **Acceptance criteria:**
  1. With a stub canvas, `buildShareCardBlob(card)` sets `canvas.width === 1080` and `canvas.height === 1920`; with `'square'`, 1080×1080.
  2. In story format, every `fillText` call's y is between 250 and 1700 (stub-recorded).
  3. The Sash mark is drawn in both formats: exactly five `fillRect` calls inside the mark's box, whose `fillStyle`s equal the five target `--spot-*` inks from UX-01 (stub-recorded, in order).
  4. The square format's `fillText` calls equal today's for the same `cardData`, except the footer (record before and after; sabotage-anchored).
  5. No `fillText` string contains "TRAINING LOG" or "Training Log". Exactly one `fillText` call carries `APP_NAME.toUpperCase()`, its x and y are inside the mark's row (stub-recorded), and changing `APP_NAME` in the extracted source changes the drawn text (a real-code count of the literal name in the card code is 0). These are MKT-03b's criteria, folded in.
  6. The card's ground and spot ink come from the real `dayInk` (UX-01b): `dayInk(cardData.dayId ?? activeDay, activeProgram)`. A card with `dayId` for a `p-blue` day draws the blue spot ink (stub-recorded `fillStyle`).
  7. The icon is still drawn with `ctx.stroke(new Path2D(iconPath))` and never as `fillText(cardData.icon…)` (the existing `test-glyphs.js` pin, 241–243).
- **Test plan:** new `test-share-card-format.js`, with the real `buildShareCardBlob`, `wrapCanvasText` and `celebrationIconPath`, and a recording stub 2D context. Then render real PNGs in Playwright for the PR, streak and week cards in both formats and attach them to the PR. Sabotage: drop the format switch, and criterion 1 must fail.
- **Files:** `index.html` (7631 for `appSlug`; 29632–29830: `triggerCelebration`, `wrapCanvasText`, `celebrationIconPath`, `buildShareCardBlob`, `shareCelebrationCard`), `sw.js`, `test-share-card-format.js` (new). **Re-pins** (`test-app-rename.js` runs the real `buildShareCardBlob` with a recording canvas):
  - its case at 85–90 asserts the card draws `'PLATESTEP'` ("the footer is the app name"). Criterion 5 removes that; change the case to assert the name is **not** drawn in this version (MKT-03b brings it back), keeping its "no old name" half.
  - its case at 92–99 asserts the shared file is `` `${APP_NAME.toLowerCase()}.png` ``; change it to the `appSlug()` form. Its anchor (exactly 3 `new File([blob]` / `a.download =` lines) still holds.
  - Name both in the PR. Guard: `test-glyphs.js` (241–243, the icon stroke pin).
- **Owner option (non-blocking; default is the scope as written):** since v3.517 the card already prints "PLATESTEP", and the owner confirmed the name on 2026-11-08 (MKT-03b is ready). As written, MKT-03 removes the name and MKT-03b puts it back one version later, so cards go without the name for at least one day. Option: MKT-03 keeps the name, moved into the reserved line beside the mark (MKT-03b's criterion 1), and MKT-03b keeps only the event band. Then criterion 5 and the first re-pin above drop. The loop builds the default unless the owner picks the option first.
- **Risk:** visual. The design-engineer reviews the rendered PNGs. The name never appears in this version, so a rename can't strand printed cards.
- **Tools:** `Skill: impeccable` (`polish`, Markdown fallback only until the owner approves the engine) on the rendered cards.
- **Alignment note (2026-11-07):** the ring mark is replaced by the Sash mark (MKT-19 shipped as the icon in v3.516). **No wordmark until the public name is confirmed** (market-researcher B1, marketing-manager B1). The wordmark is MKT-03b. Builds the story frame (safe zones, mark tile, sponsor strip) so the bib (MKT-16) reuses it. Ships after UX-01b and, if approved, UX-02. Year in Lifting 2026 carries no address (consensus decision 16).
- **Summit note (summit 2026-11-07):** Draw it in the Plate & Press world from day one (flat ink ground, the day's spot ink, no gold glow), so cards are never redone (summit §1.4). It's on the Year in Lifting lane (roadmap slot 17).
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped. Found: the footer has drawn `APP_NAME` since v3.517 (the spec still described "TRAINING LOG"), so criterion 5 now breaks `test-app-rename.js`; both of its re-pins named. Criterion 6 says where the day comes from; criterion 7 keeps the `test-glyphs.js` pin. Scope unchanged; the name question is a non-blocking owner option.
- **Status:** done (v3.547, PR #122; MKT-03b folded in, the name kept). Flagged: the square format has no button yet; the backup's file stem still uses `APP_NAME.toLowerCase()` (MKT-20).

### MKT-03b: The wordmark on cards, once the name is confirmed
- **Why:** MKT-03 ships the mark alone so the Year in Lifting lane never waits on the name (consensus G1). Once the owner confirms the public name (after the USPTO knockout and buying its domain; marketing.md §2.1, §4.3), cards add it.
- **Change:** draw `APP_NAME` beside the Sash mark in the reserved line. Per marketing.md §3.4: one word, in capitals only beside the mark; on story cards the event band reads `[mark] NAME · PROGRAM · WK n`. Never a figure that reads as an instruction (no "NAME: 160").
- **Acceptance criteria:**
  1. Exactly one `fillText` call carries `APP_NAME.toUpperCase()`, and its x and y are inside the mark's row (stub-recorded).
  2. Changing `APP_NAME` in the extracted source changes the drawn text (no literal name in the card code: a real-code count of the literal is 0).
  3. All MKT-03 criteria, except 5, still pass.
  4. `test-app-rename.js`'s card case goes back to asserting the name is drawn (`'PLATESTEP'`), undoing MKT-03's re-pin; name it in the PR.
- **Test plan:** extend `test-share-card-format.js`. Sabotage: hard-code "LIFTNEXT", and criterion 2 must fail.
- **Files:** `index.html` (`buildShareCardBlob`, 29704 at v3.527), `sw.js`, `test-share-card-format.js`, `test-app-rename.js` (re-pin back).
- **Risk:** prints the name on images nobody can recall. That's why it waits for the owner.
- **Spec refresh 2 (2026-11-09, against v3.527):** the card builder's line and the `test-app-rename.js` re-pin named. If the owner takes MKT-03's option, this item shrinks to the event band. Scope unchanged.
- **Status:** done-by MKT-03 (owner 2026-11-09: keep the name beside the mark from MKT-03 on; nothing left to build here).

### MKT-04: Share a finished session
- **Why:** finishing a session is the most frequent earned moment (every training day), and its celebration (`triggerCelebration('flag', 'Session complete!', …)`, 29460, inside `renderWorkout`'s checkbox `change` handler) has no share button. PR and streak celebrations already pass `shareData` (32185, 14082).
- **Change:**
  - Pass `shareData` to that call: `{icon:'flag', headline:'SESSION COMPLETE', stats:[…]}`, with the day label ("Upper · Strength"), sets logged today on that day, the number of lifts, minutes when known (`workout-time:{date}` or the Gym clock; left out when unknown), and "PRs: n" when there was at least one.
  - **No total load by default** (alignment round: exercise-auditor N1, marketing-manager). Tonnage rewards extra easy sets [ROB24][PEL]. The pure builder may still return `load` for a later opt-in, but it isn't in `stats`.
  - No share data when `activeProgram` is a `MEDICAL_STYLES` key.
- **Spec refresh 3, how it's tested:** the completing click lives inside `renderWorkout` (28713–29559), which can't be driven in jsdom. So the stats come from a pure, async builder that reads what's on the page and in storage: `sessionShareStats(listEl, dateKey, program)`. It counts set rows in `listEl` whose `.ex-reps` has a value (SETS), exercise blocks with at least one (LIFTS), minutes from `workout-time:{dateKey}` (`recordWorkoutTime`, 13997; `{first,last}` clock times) or `gymElapsedMs()` (30509) when Gym mode ran, and PRs dated `dateKey` from `reconstructAllPRs` (41853). It returns `undefined` for a `MEDICAL_STYLES` key (11406).
- **Acceptance criteria:**
  1. Real `sessionShareStats` over a jsdom list with 18 rows with reps (across 5 exercises) returns `stats` containing `{value:'18', label:'SETS'}` and `{value:'5', label:'LIFTS'}`.
  2. The `stats` labels are exactly {SETS, LIFTS, MIN} (MIN only when the stub storage has `workout-time:<date>`), plus PRS when the stubbed PR list has one dated today. No label matches /LOAD|VOLUME|LB|KG/.
  3. With a `MEDICAL_STYLES` program, it returns `undefined`.
  4. Real-call count: the extracted `renderWorkout` (comments stripped) has exactly one `'Session complete!'` `triggerCelebration(` call, and it passes the awaited `sessionShareStats(` result as its fifth argument.
- **Test plan:** new `test-session-share.js` with the real builder, `reconstructAllPRs` stubbed at its boundary, stub storage. Sabotage: drop `shareData` from the call, and criterion 4 fails; count rows without reps, and criterion 1 fails.
- **Files:** `index.html` (the builder near `triggerCelebration` 29635; the call at 29460; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-session-share.js` (new). Guards: the ten suites that extract `triggerCelebration` (`test-auto-check-sets.js`, `test-backdating-rest-timer-suppression.js`, `test-emoji-check-icon-migration.js`, `test-fallback-entry-consolidation.js`, `test-glyphs.js`, `test-partial-set-reactions.js`, `test-set-next-button.js`, `test-superset-field-chaining.js`, `test-superset-rest-timer-suppression.js`, `test-superset-shared-sets-block-wiring.js`), unchanged.
- **Risk:** the 5-second banner hold applies whenever there's share data (`holdMs`, 29662), so the session banner stays up longer. That's intended; check it doesn't cover Gym mode's exit control in the harness's `gym-*` state.
- **Summit note (summit 2026-11-07):** Put the stats in a named pure builder (e.g. `sessionShareStats`) that UX-09's Share calls. Ship directly before UX-09a, so only the banner wiring is temporary (summit §1.4).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. The old test plan drove a handler that lives inside `renderWorkout`; the builder now reads the rendered list and storage, so it's driven for real, and the wiring is a one-site call count. Scope unchanged.
- **Status:** done (v3.581, PR #157). Built ahead of slot 49 while UX-04+ waits on the owner's on-device look at UX-03. Flagged: the day label isn't on the card (stats cards draw no detail line, and criterion 2 fixes the labels); recommend UX-09a adds it. `test-superset-field-chaining.js` gained one boundary stub.

### MKT-05: Share a finished training block
- **Why:** finishing a 4–6 week block is the moment lifters actually post ("finished my first block of…"). The app knows when a block ends (`cycleWeekOf` and `isDeloadWeek`) but marks it with nothing. Graduation celebrations exist only for rehab and postpartum programs, which must not get a share button.
- **Surface (owner, 2026-11-23):** the **last-week variant of UX-11's weekly recap sheet** (`weeklyRecapModel` / `openRecapSheet`), as the summit note asked. Not a separate celebration from `archiveCurrentWeek`: one interruption on that Monday, in the calm-moment style of UX-30.
- **Change:**
  - When the week the recap covers is the last week of a cycle, `weeklyRecapModel` returns a block variant. The sheet's title is "Block complete" and it shows:
    - the program name;
    - the block length ("5 weeks");
    - sessions done out of planned across the block;
    - the top 3 estimated-1RM gains across the block, from `reconstructAllPRs` or the existing e1RM helpers. Record wording follows summit R6 (`bestLabel`).
  - The sheet's one Share button shares a `BLOCK COMPLETE` story card in place of the week card. Only one share button is ever visible.
  - Never for `MEDICAL_STYLES` keys or custom programs with no cycle: those get the normal weekly recap.
  - The existing graduation celebrations stay as they are, without share data.
- **Acceptance criteria:**
  1. The recap model for week 5 of a 5-week Strength cycle is the block variant, and its share data has `headline === 'BLOCK COMPLETE'`.
  2. The recap for week 3 of 5 is the normal weekly recap, with no block fields.
  3. The top-gain rows are sorted by gain, at most 3, and computed from the fixture's sets.
  4. A `MEDICAL_STYLES` program's last week gives the normal recap, with no block share data.
  5. The opened sheet (real `openRecapSheet`) shows exactly one Share button.
- **Test plan:** extend `test-weekly-recap.js`, using the real `weeklyRecapModel`, `openRecapSheet`, `cycleWeekOf` and real namespaced storage. Sabotage: treat every week as the last, and criterion 2 must fail.
- **Files:** `index.html` (`weeklyRecapModel`, `openRecapSheet`, the share-card builder), `sw.js`, the test.
- **Risk:** the recap sheet's layout and its existing week share. No new stored key. Guarded by `test-weekly-recap.js`. Visual change, so a contact sheet goes in the PR.
- **Status:** done (v3.645, PR #230, 2026-11-23) (owner 2026-11-23: the recap-sheet surface). Block end = the week the 5th counted 7-day block ends in; custom programs get it (same cycle).

### MKT-06: Year in Lifting (an annual recap, on device)
- **Why:** annual recaps are the largest share event in consumer apps: Spotify reports 500 million Wrapped shares in about 24 hours (company-reported, marketing.md §3.1). Strava's "Year in Sport" is the fitness version, but it's for subscribers only. A free, private, on-device version is on-brand and recurs every December.
- **Change:**
  - From 1 December to 15 January, with at least 8 training dates in the year: one row in Today's Priorities ("Your 2026 in lifting is ready") and an entry in History.
  - It opens a short sequence of 4–5 story cards (MKT-03's format), each with its own share button: sessions and weeks trained; total sets (total load lifted only as a small secondary line, never the headline figure; alignment round, exercise-auditor N1); the biggest e1RM gain (lift and amount); the most-trained muscle group (from the existing muscle mapping); the longest weekly streak (MKT-01).
  - All computed on the device from `activity-dates`, `week-archive` and the set history. No body weight, food or health data on any card.
  - Rendered as a view section using existing patterns (`VIEW_RENDERERS`/`showView`, `expand-wrap`); no new view framework.
  - "Hide" is stored with `window.storage` (`recap-<year>-dismissed`).
- **Acceptance criteria:**
  1. With a fixture year of 120 training dates, the computed recap's `sessions === 120`, and the total sets and load equal sums over the fixture. No card's largest `fillText` (by font size) is the load figure.
  2. On 30 November: no Priorities row. On 1 December: the row. On 16 January: none.
  3. With 7 training dates in the year: no row.
  4. No card's `fillText` text contains a body-weight, calorie or sleep value (stub-recorded).
  5. Computing the recap calls no `fetch` (stub-counted: 0).
- **Test plan:** new `test-year-recap.js`, with the real recap builder and the real Priorities insight function, a stub storage and a fixed date. Sabotage: count calendar days instead of training dates, and criterion 1 must fail.
- **Files:** `index.html` (Today's Priorities near `getWeeklyRecapInsight` 14646 and `renderTodayInsights` 14667, its `order` list 14704; History; `reconstructAllPRs` 41850; `readExCorpus` 41223), `sw.js`, the test.
- **Risk:**
  - Larger than one usual increment. If it can't ship as one tested version, split it: (a) the computation and one summary card, (b) the remaining cards. Each its own version.
  - Depends on MKT-03 for the format. Ship MKT-03 first.
  - Time-critical: to land in December 2026 it needs to ship by 30 November.
- **Tools:** `Skill: dataviz` for any chart on the cards.
- **Summit note (summit 2026-11-07):** Ship as two versions. **06a** is the computation, the Priorities row and one summary card; target merged by 30 November (roadmap build 12). **06b** is the remaining cards, after MKT-01. Constraints: "biggest e1RM gain" excludes `oly`/`jump`/`throw` (Epley isn't valid there, SAF-2). No share buttons while a `MEDICAL_STYLES` program is active. Record wording per summit R6. If 06a slips, nothing else moves (summit R5).
- **Alignment note (2026-11-07):** 06a is roadmap slot 19. The 2026 cards carry the mark, the name only if it's confirmed by then (MKT-03b), and **no address** (the Phase 3 gate stays; December 2026 is a dogfood run, and December 2027 is the public moment). **06b has no "wall of bibs":** that moves to the 2027 recap, because MKT-16 ships after 06b.
- **Spec refresh 2 (2026-11-09, against v3.527): the split, made buildable.** The summit split this item into two versions, but the criteria were written for the whole. Each version's criteria:
  - **MKT-06a (slot 19):** a pure `computeYearRecap(year)` (training dates from `activity-dates`, total sets from `readExCorpus()`, total load as a secondary figure), `getYearRecapInsight()` (the Priorities row, between 1 December and 15 January, with ≥ 8 training dates, hidden by `recap-<year>-dismissed` through `window.storage`), and **one** summary story card through `buildShareCardBlob(…, 'story')` (MKT-03). Criteria 1, 2, 3, 5 above, plus criterion 4 for that one card, plus:
    - 6a. The real `renderTodayInsights` with the new getter returning a row shows it in its `order` slot (state the slot in the PR); with `recap-2026-dismissed` stored, the real getter returns `null`.
    - 7a. No share button while a `MEDICAL_STYLES` program is active (summit note).
    - Test: new `test-year-recap.js`. **Re-pins:** `test-cycle-phase-nutrition-insight.js` (stubs at 125–140) and `test-supplement-condition-cycle-nudge.js` (230–245) hand-stub every Priorities getter and run the real renderer; add the new getter to both and name them in the PR. `test-today-priorities.js` stubs getters from the renderer's own calls (line 30), so it needs nothing.
  - **MKT-06b (slot 29):** the remaining cards (weeks trained; biggest e1RM gain, excluding `oly`, `jump` and `throw`; most-trained muscle group; longest weekly streak from MKT-01's `computeWeekStreak`) and the History entry. Criterion 4 for every card, plus: 6b. the e1RM card never names an `oly`, `jump` or `throw` exercise (fixture with a big Snatch gain); 7b. the streak card's number equals the real `computeWeekStreak`'s longest run over the fixture year. Extends `test-year-recap.js`.
  - The History entry moved to 06b because the summit's 06a list ("the computation, the Priorities row and one summary card") doesn't include it. Nothing else moved.
- **Status:** MKT-06a done (v3.548, PR #123); MKT-06b done (v3.567, PR #143). Notes for 06b: sessions are activity-dates with a logged set that day (rest days excluded); `yearRecapFrom` already returns load (never drawn, D15); the row's recap is cached in `yearRecapShown` for Share.

### MKT-07: PR and progress cards show the gain
- **Why:** "Bench Press — 225 lb" (the PR card, 31988) is a number. "+10 lb on bench, was 215" is a story, and it's less identifying. There's also no way to share long-term progress on a lift, the "before and after" that lifters actually post.
- **Change:**
  - The PR card's detail adds the previous best: "Bench Press — 225 lb · +10 lb (was 215 lb)". When there's no previous best, it stays as today.
  - On a lift's history, a "Share progress" button builds a card: "Squat e1RM 225 → 275 lb in 12 weeks", with a sparkline drawn on the canvas. It spans the first logged e1RM in the selected range to the current best.
- **Acceptance criteria:**
  1. With a previous best of 215 and a new 225 PR, the `shareData.detail` contains "+10" and "215".
  2. A first-ever PR (no previous best) produces today's text exactly.
  3. The progress card's numbers equal the first and best e1RM from the fixture, using the app's real e1RM function.
- **Test plan:** new `test-pr-gain-card.js` with the real `saveExSet` PR path and the e1RM helpers. Sabotage: drop the previous best lookup, and criterion 1 must fail.
- **Files:** `index.html` (31980–31990, the lift-history view, 29510), `sw.js`, the test.
- **Risk:** the PR path is hot. Guarded by the existing PR tests; run them all.
- **Summit note (summit 2026-11-07):** Name the kind of record (summit R6): "Heaviest weight yet: +10 lb over 215" for a weight record; "best" or "strongest" only for an e1RM record. No share for `MEDICAL_STYLES` programs.
- **Status:** done (v3.639, PR #223, stacked on #222/#221).

### MKT-08: Side-by-side progress photos, made on the device
- **Why:** Progress Photos (6543) can only be compared by sending both photos to an AI with your own key ("Compare with AI", 6561). People mostly want the simple thing: two dated photos side by side, saved or sent by them. That needs no network at all.
- **Change:**
  - Next to "Compare with AI", a "Side by side" button builds a 1080×1350 image from the two selected photos, each labelled with its date, plus the small mark. Nothing else: no weight, no numbers.
  - It opens the share sheet through the same path as the cards.
  - Never suggested anywhere else (no Priorities row, no celebration). Body images are opt-in only.
- **Acceptance criteria:**
  1. With two photos selected, the stub canvas receives two `drawImage` calls and two date `fillText` calls.
  2. No `fetch` is called (stub-counted: 0).
  3. With fewer than two photos, the button is disabled.
- **Test plan:** new `test-photo-side-by-side.js` with the real Progress Photos markup and handler, stub images and canvas. Sabotage: draw one image, and criterion 1 must fail.
- **Files:** `index.html` (6543–6565 and the Progress Photos handlers), `sw.js`, the test.
- **Risk:** body images. Keep the privacy note at 6556 accurate: the side-by-side image is made on the device and shared only by the person.
- **Summit note (summit 2026-11-07):** Deferred to Phase 5. Body images have the lowest mission value of the share moments, and the item stays as written.
- **Status:** parked (summit 2026-11-07): deferred to Phase 5; return to ready when Phase 4 is done

### MKT-09: The public name
- **Why:** "Training Log" is a category description. The App Store already lists Training Tracker, TrainLog, LiftLog, StrengthLog, Workout Log and Lift Notes (marketing.md §2.1). It can't be owned in search or as a trademark.
- **Change:** the display rename **shipped as v3.515** (Training Log → Liftnext). The owner then chose **Platestep** (second round of answers, 2026-11-07, `pitch.md`), which **shipped as v3.517**: `APP_NAME = 'Platestep'` (`index.html` 7624), manifest, `<title>` and `apple-mobile-web-app-title`, with storage keys and the `training-log-v` cache names unchanged (guarded by `test-app-rename.js`). That was this item's roadmap slot 15 ("only if the owner picks a name other than Liftnext").
- **What remains, outside the build loop:**
  - Record the answer in `planning/marketing.md` §2.1 (it still reads as open at 2026-11-08). Planning-only.
  - The USPTO knockout search (owner to do, per `pitch.md`). CLAUDE.md (2026-11-08) records that the owner holds `platestep.app` and `platestep.com`; never set either as a Pages custom domain (BIZ-25).
  - MKT-03b (the wordmark) stays `needs-owner` until the owner confirms the knockout is clear.
- **Acceptance criteria:** met for the rename by v3.517 (`APP_NAME` equals the manifest `name`; no localStorage key changed: `test-app-rename.js`).
- **Test plan:** none further.
- **Files:** `planning/marketing.md` (record only).
- **Risk:** none further in the loop. Home-screen installs keep their old label until re-added; the v3.517 What's New told the owner to export a backup first (CLAUDE.md, "Home-screen installs").
- **Spec refresh (2026-11-08):** status brought up to date with the owner's second-round answer and v3.517. The loop skips slot 15.
- **Status:** done (v3.517). The trademark check is the owner's; MKT-03b carries the remaining question.

### MKT-10: Share a program as a link
- **Why:** people pass programs to training partners. A link that opens the app with the program ready to import is a referral that carries real value, and it needs no server: the program goes in the URL fragment (`#p=…`), which browsers never send to the server.
- **Change (if approved):** "Share this program" on custom programs builds `PUBLIC_APP_URL + '#p=' + base64url(JSON)`. On load, the app reads the fragment (following the `launchViewFromUrl` pattern, 40172), validates it against the custom-program shape, shows a preview and imports only after a tap. The fragment is stripped after reading.
- **Acceptance criteria:** a round trip reproduces the program exactly; a malformed or oversized payload is rejected with a message and writes nothing; nothing is imported without the confirm tap.
- **Test plan:** new `test-program-link.js` with the real encode, decode and validate functions. Sabotage: skip validation, and the malformed case must fail.
- **Files:** `index.html` (custom programs near 14735 and 15471; 40172), `sw.js`, the test.
- **Risk:** the URL is untrusted input (`Skill: security-review`). It depends on the public address (BIZ-08, BIZ-12).
- **Status:** ready (after BIZ-08) (owner yes 2026-11-08, "plus-items yes").

### MKT-11: Friend challenges by link, with no server
- **Why:** in a randomized trial, social comparison raised exercise-class attendance about 90% over arms without comparison, while support alone did not beat control ([Zhang et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5008041/)). A challenge can work with no server: the link carries the rule, each person tracks it on their own phone, and the comparison happens in the chat they already use, with each person's result card.
- **Change (if approved):** from the consistency card, "Challenge a friend" builds a fragment link: `#c=` with a start date, length in weeks, and target sessions per week. Opening it shows the challenge and an "I'm in" button, stored with `window.storage`. At the end, a result card ("Challenge done: 4/4 weeks") with a share button. No leaderboard and no names in the link.
- **Acceptance criteria:** the link round-trips; progress is computed from `activity-dates` within the challenge window; a malformed link is rejected and writes nothing.
- **Test plan:** new `test-challenge-link.js`. Sabotage: count dates outside the window.
- **Files:** `index.html`, `sw.js`, the test.
- **Risk:** depends on BIZ-08 and MKT-01. Keep it opt-in and guilt-free: no reminders that shame a missed week.
- **Status:** ready (after BIZ-08) (owner yes 2026-11-08, "plus-items yes"; also after MKT-01).

### MKT-12: Competitor names in store copy and search pages
- **Why:** the highest-intent searches are switching searches ("Strong alternative", "Hevy free alternative"; business.md §6). Writing pages or keywords around them uses other companies' trademarks.
- **Change** (owner yes 2026-11-08, D6: **one** dated, sourced comparison page):
  - One static `compare.html` beside `about.html` (MKT-14), linked from it. Same rules as MKT-14: no framework, no analytics, no third-party requests, not precached by `sw.js`.
  - A table of factual rows (price, free tier, progression, per-muscle volume, CSV import and export, account required). Each row about another app carries the date it was checked and a link to its source (the app's own pricing or help page where possible). Our own rows cite the feature in the app.
  - A "Checked on" date at the top. Competitor names appear only on this page: never in store keywords or store copy (stores restrict competitor names in metadata).
  - It leads with the switcher's question, how to bring your history (BL-29), so it ships only after the import exists.
- **Acceptance criteria:**
  1. `compare.html` parses in jsdom and has one comparison table. Every `<tr>` in its body that names another app has a `<time datetime>` and at least one `<a href="https://…">`.
  2. The page has 0 `<script src>` and 0 `<link href>` pointing at another host.
  3. `about.html` has one link whose `href` is `compare.html`.
  4. The `manifest.json` description and `index.html`'s `<meta name="description">` and `og:` tags contain none of the compared apps' names (count 0). (The store-listing fields themselves belong to the Capacitor track; `planning/store/app-store.md` already rules competitor names out.)
- **Test plan:** new `test-compare-page.js`. Sabotage: drop one row's `<time>`, and criterion 1 must fail.
- **Files:** `compare.html` (new, approved with D6), `about.html` (link), `sw.js` (version), `index.html` (`APP_VERSION` and `WHATS_NEW` only), the test; the answer is noted in `planning/marketing.md` §4.4.
- **Risk:** trademark and comparative-advertising claims. Every claim must be checkable on the date it's published.
- **Status:** ready (after BL-29 and MKT-14) (owner yes 2026-11-08, D6: one dated, sourced comparison page). Roadmap slot 97. *Original question:* "May we publish factual comparison pages that name Strong, Hevy and others (never in store keywords)?" **Recommendation:** yes, for one page with dated, sourced facts, and only after the CSV import (BL-29) exists, because that's what a switcher needs.

### MKT-13: Public launch posts and creator outreach
- **Why:** nobody can find the app (business.md §5.1). The launch plan (marketing.md §4.3) uses Product Hunt, the self-promotion threads of r/Fitness, r/weightlifting and r/xxfitness, r/PWA and r/SideProject, and evidence-based strength creators.
- **Change:** none in code. The posts go out under the owner's name.
- **Acceptance criteria:** the owner's answer is recorded in `planning/marketing.md` §4.3.
- **Test plan:** none; a decision.
- **Files:** `planning/marketing.md`.
- **Risk:** community rules (each sub's sidebar on the day), and the first impression: don't launch before BIZ-01 to BIZ-03 and BIZ-17 ship.
- **Status:** answered (owner yes 2026-11-08, D8). No code: the posts go out under the owner's name, after BIZ-12's web step, BIZ-16 and MKT-14, and under marketing.md §4.3's sequencing rule. Recorded in `marketing.md` §4.3. *Original question:* "After the first-launch fixes ship, may we launch publicly (Product Hunt plus the designated self-promotion threads) and contact creators, with no paid placements?" **Recommendation:** yes, after BIZ-12 and BIZ-16.

### MKT-14: A landing page file
- **Why:** the README is the only landing page, and a GitHub repo page converts badly for people who don't use GitHub. The app itself is the Pages root.
- **Change** (owner yes 2026-11-08, D8): one static `about.html` beside `index.html` (no framework, no analytics, no third-party fonts), with the promise, screenshots, install steps and privacy facts. Not precached by `sw.js`. BIZ-18 later adds its "What's free" paragraph here, and MKT-12 its comparison link.
- **Acceptance criteria:**
  1. `about.html` parses in jsdom, and its `<title>` and first heading contain `APP_NAME`'s value read from `index.html`.
  2. 0 `<script src>`, `<link href>` or `<img src>` pointing at another host, and 0 analytics or tracking script tags.
  3. It links to `index.html` (the app) and `privacy.html` (BIZ-16), one each.
  4. `sw.js`'s precache list doesn't include `about.html`.
  5. *(Project-manager 2026-11-30, hybrid C; `launch-copy/whats-free.md` rule 4.)* `about.html`'s text contains none of "Free, no ads", "the whole app is free", "every built-in program is free" or "everything on your phone is free" (case-insensitive count 0). If it quotes the promise, it quotes BIZ-35's sentence exactly. BIZ-35 (slot 89a) ships first.
  6. *(Owner 2026-11-30, "5 yes": the email list.)* `about.html` has exactly one `<form id="emailSignup">`, with `method="post"` and an `https://` `action` on the provider host recorded in BIZ-16. It holds exactly one visible input, `type="email"`, `required`, with a `<label>`. It has no other input apart from any hidden field the provider requires to name the list; no name, source, UTM or referrer fields. It's plain HTML: 0 `<script>` tags and 0 provider `<img>`, `<iframe>` or `<link>`, so criterion 2 still holds and nothing loads from the provider until someone submits. Under the button, one line says what happens ("We'll email you to confirm. Unsubscribe any time.") and links to `privacy.html#email-list`. The form is never in `index.html` (count 0).
- **Test plan:** new `test-landing-page.js`. Sabotage: add a Google Fonts `<link>`, and criterion 2 must fail; put "Free, no ads" in the hero, and criterion 5 must fail; add a `<input name="utm_source">`, or the provider's embed `<script>`, and criterion 6 must fail.
- **Files:** `about.html` (new), `README.md` (link), `sw.js` (version), `index.html` (`APP_VERSION` and `WHATS_NEW` only), the test.
- **Risk:** a new file beside `index.html`, which CLAUDE.md restricts. That's why it needs the owner.
- **Status:** ready (after BIZ-16 and BIZ-35) (owner yes 2026-11-08, D8). The new `about.html` file is approved with it. Roadmap slot 91. **Email list (owner 2026-11-30, "5 yes"):** criterion 6. It posts to Buttondown (owner "As you recommend", 2026-11-30), so the provider choice no longer holds it. It waits only for the form endpoint the owner records in BIZ-16 once he has signed up. **The form goes live only with all four of BIZ-35, BIZ-16, MKT-14 and BIZ-18** (the roadmap's public-copy gate). BIZ-35 and BIZ-16 are merged before MKT-14 by slot order, so the owner merges MKT-14 and BIZ-18 in the same sitting: the form is never live without the "What's free" paragraph beside it. Nothing links to the form until the first public step.

### MKT-15: Any referral attribution
- **Why:** to learn which share moments bring people in, the share link would need to say where it came from (`?ref=pr`, `?ref=week`). That's attribution, which is tracking in kind even if nothing is stored.
- **Change:** none until answered. If yes: the share URL carries `ref`; the app strips it on load and stores nothing; only the store consoles' aggregate referrer reports see it.
- **Acceptance criteria:** the owner's answer is recorded in `planning/marketing.md` §5.
- **Test plan:** the follow-up item tests that `ref` is stripped and never written to storage (snapshot the keys).
- **Files:** `planning/marketing.md`.
- **Risk:** it weakens "no tracking" as a claim, even if only slightly.
- **Status:** parked (owner no 2026-11-08, "plus-items yes": no attribution for now).

### MKT-16: The session bib card (the story layout for finished sessions)
- **Why:** the design review (`planning/design-directions.md` §5 and §6) picked the race bib as the story-card format, because it's the only one of the three directions that stops a thumb in a feed, and it works from session 1 with no record needed. The rendered bib (`tools/design/directions/renders/c-card.png`) has three gaps that this item closes:
  - nothing on it says lifting, so a stranger reads it as a running race;
  - "Finished 58:12" is a race-style claim, and outside Gym mode there's no seconds data behind it (`gymElapsedMs`, 30509; `recordWorkoutTime` is minute-resolution, 13997);
  - its number came from `activity-dates`, which is pruned to 730 days (`ACTIVITY_DATES_RETENTION_DAYS`, 13960), so the number would stop rising after two years.
- **Change:**
  - A `'bib'` story layout inside `buildShareCardBlob` (MKT-03's `format` argument), used by MKT-04's session share. The square format keeps A's grid. Drawn on `<canvas>`: no new asset beyond UX-02's Archivo file (fallback: Geist).
  - **Ground:** the session day's plate ink, from `dayInk` (UX-01b). **Bib:** white, rotated 2.5°, four pin holes, and **one** event band in ink (marketing.md §3.4): `[Sash tile] NAME · PROGRAM · WK n` and the date. NAME is `APP_NAME` (owner 2026-11-09: keep the name; MKT-03b is folded into MKT-03, so there's no "tile alone" case any more).
  - **The number:** the training-day number from MKT-17's builder, captioned "your 47th training day on the log". MKT-17 ships after this item, so this item adds the pure counter itself, `trainingDayNumber(corpus, dateKey)` (distinct dates with a logged set in `readExCorpus`, 41226), and MKT-17 reuses it rather than writing a second one.
  - **The loaded bar,** drawn under the number from the lead lift's top set, using UX-07's plate maths in the day's inks, heaviest plate against the collar.
  - **The lead lift line:** the lift, its sets ("160 lb × 6, 6, 5, 5") and the honest progression line from the real progression note (BL-08). No "→ 165" unless the engine says so.
  - **Tear-off tabs:** sets (the default, first tab), lifts, and "58 min". **No total load** (exercise-auditor N1). Minutes come from `workout-time:{date}` (first to last set) or the Gym clock if it ran, and are left out when unknown. **No "Finished", no mm:ss.**
  - **The big figure is "No. 47"**, never a load, so nothing reads as "lift next: 160".
  - **The loaded bar is mandatory on barbell days.** With "chalk" gone, it's the bib's only lifting signal (marketing.md §3.4).
  - **The sponsor strip** at the bib's foot carries only BIZ-08's address, once approved; until then it's empty.
  - All text between y = 250 and 1620. No body data. No card for `MEDICAL_STYLES` programs.
- **Acceptance criteria:**
  1. With a fixture of 3 years of sets on 4 dates a week, the bib number equals the number of distinct set dates in the fixture (about 624), not the `activity-dates` length (at most 731).
  2. Every `fillText` y in the bib layout is between 250 and 1620 (stub-recorded).
  3. No `fillText` string matches `/Finished|\d+:\d\d/`. With no `workout-time` key and no Gym clock, no "min" tab is drawn.
  4. The bar's plate rectangles, read from the stub context, run heaviest to lightest from the collar outward, for 160 lb on a 45 lb bar (45, 10, 2.5).
  5. With a `MEDICAL_STYLES` program active, no share data is built.
  6. No `fillText` string contains a body-weight, calorie or sleep value.
  7. *(Alignment round)* No tab label matches /LOAD|VOLUME/; the first tab is SETS. On a barbell day, the bar's plate rectangles are drawn (count > 0).
- **Test plan:** new `test-bib-card.js` with the real `buildShareCardBlob`, `readExCorpus`, the progression-note function and a recording stub 2D context. Then Playwright PNGs on red, blue, yellow, green and white days, attached to the PR. Sabotage: count from `activity-dates`, and criterion 1 must fail; draw "Finished 58:12", and criterion 3 must fail.
- **Files:** `index.html` (`buildShareCardBlob` 29707 and `shareCelebrationCard` 29806, with MKT-03's `format` argument; `readExCorpus` 41226; UX-07's `platesPerSide`; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-bib-card.js` (new). Guards: `test-share-card-format.js` (MKT-03's; the square and story layouts stay as they are), `test-app-rename.js` (85–99: the card draws the name; the file name), `test-glyphs.js` (241–243, the icon stroke pin), and the six `readExCorpus` suites (BL-43's list). Card PNGs come from Playwright as MKT-03's did (TOOL-01's harness doesn't render canvas cards); `tools/design/directions/c-card.html` is the reference.
- **Risk:** visual, and the white bib on a white-plate day. Give the bib an ink hairline on white grounds; the design-engineer reviews the PNGs.
- **Tools:** `Skill: impeccable` (`polish`, Markdown fallback) on the rendered PNGs; TOOL-01's harness for the PNGs; `Skill: review-animations` isn't needed (static).
- **Alignment note (2026-11-07):** placed at roadmap slot 51, directly after MKT-04 and UX-09a (market-researcher, marketing-manager B3). There's no market evidence yet that lifters read a bib as lifting (market-researcher), so it's labelled a bet; marketing.md §5's E7 tests it.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: the "tile alone until MKT-03b" branch is moot (the owner kept the name, MKT-03b folded into MKT-03); MKT-17 comes after this item, so the counter is written here once and MKT-17 reuses it. Checked against the corrected `c-card.html` (sets · lifts · minutes tabs, "No. 47", no finish time, no load). Scope unchanged.
- **Status:** done, v3.617 (PR #196, 2026-11-22). Lead note capped at two lines so it clears the tabs; `wrapCanvasText` gained `maxLines`.

### MKT-17: "Your number": a lifetime training-day number, with milestone bibs
- **Why:**
  - A PR fires rarely, and mostly for beginners. A streak can break. Viral apps own a recurring ritual (Duolingo's streak, Wrapped's December; `design-directions.md` §6.1).
  - A number that only goes up gives every lifter, at any strength, a true posting moment at 10, 25, 50, 100, 250, 500 and 1,000, and a sentence lifters can say ("I'm on No. 212").
  - It's honest by construction: it counts days with a logged set, and nothing else.
- **Change:**
  - A pure builder, `trainingDayNumber(corpus, dateKey)`, returns the count of distinct set dates up to and including `dateKey`, from `readExCorpus`. **MKT-16 adds it first; this item reuses it** (spec refresh 3). It's never stored as a free-standing counter, so deleting a session corrects it.
  - The finish screen (UX-09; until then, the session-complete banner) shows "No. 47".
  - On a milestone date, the bib card gets a stamp ("No. 100") and the banner offers share. Celebrated once per milestone, through `window.storage` key `number-last-celebrated` (namespaced, no schema bump).
  - "The wall of your bibs" (the year's first and last numbers and a grid of small bibs) goes to the **2027** Year in Lifting, not MKT-06b, which ships months before this item (alignment round).
  - No confetti (F9). No reminders, and nothing that mentions a gap.
  - *(Alignment round, exercise-auditor N2)* No "N days to your next number" countdown anywhere. No milestone prompt while readiness shows the no-rest-day warning (`READINESS_DAYS_NO_REST`). The What's New line says "it counts days on the log, not how hard you went".
- **Acceptance criteria:**
  1. With sets on 99 distinct dates, logging a set on a new date returns 100 and fires exactly one milestone celebration; a second set the same day fires none.
  2. Two sessions on one date count once.
  3. Deleting every set from one date lowers the number by one on the next render.
  4. Number 101 fires no celebration.
  5. With a `MEDICAL_STYLES` program active, the number shows in the app but no share data is built.
  6. With the readiness no-rest warning active on a milestone date, no milestone prompt or share offer appears. No rendered string matches /\bto (your )?next\b|\d+ (days|sessions) to\b/i.
- **Test plan:** new `test-training-day-number.js` with the real `readExCorpus` over stub storage and a fixed `getTodayKey`. Sabotage: read `activity-dates` with a 730-day prune, and criterion 1 must fail for a three-year fixture.
- **Files:** `index.html` (`trainingDayNumber` from MKT-16; `readExCorpus` 41226; the finish sheet from UX-09a, whose session-complete site is 29460; `READINESS_DAYS_NO_REST` 47133 and `computeReadiness` 47140 for criterion 6; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-training-day-number.js` (new). Guards: `test-bib-card.js`, `test-finish-sheet.js`, `test-today-priorities.js` (readiness).
  - *(Spec refresh 3)* "The finish screen (UX-09; until then, the banner)": UX-09a (slot 50) ships before this item (52), so the number goes on the finish sheet; the banner case no longer exists. The milestone "share" is the finish sheet's Share with the stamped bib.
- **Risk:** `readExCorpus` drops keys whose program day no longer exists (`parseExKey`, 40940), so a deleted custom program lowers the number. That's truthful ("days on the log"), but the What's New line should say the number counts what's on the log.
- **Tools:** default; TOOL-01's harness for the banner and the stamp.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped; the counter is MKT-16's (one builder); the target surface is UX-09a's sheet, which precedes this slot. Criteria unchanged; each is a real invocation over stub storage with a fixed `getTodayKey`. Scope unchanged.
- **Status:** done (v3.619, PR #198). Owner allowed `number-last-celebrated` (2026-11-22). The moment is on the finish sheet (spec refresh 3), not a banner over it; a milestone held back by the no-rest flag passes with its day.

### MKT-18: Pin the bib on your own photo, made on the device
- **Why:** in strength training, the dominant story format is stats over your own gym photo: Strava's transparent Stats Sticker and Hevy's transparent shareables (`design-directions.md` §6.1). A tilted bib pinned onto a gym photo is the format a stranger can learn to name with the logo covered, and it's how people wear a real bib.
- **Change:**
  - On the bib card, a "Pin on a photo" button opens `<input type="file" accept="image/*">` (the phone's own picker).
  - The photo is drawn to a 1080×1920 canvas (cover-fit), then the bib at 70% scale, tilted, with four pins.
  - It shares through `shareCelebrationCard`.
  - The photo is never written to storage, never sent, and never analysed. The object URL is revoked after drawing.
  - It's only offered from a card the person has already opened. Never suggested, never in Priorities.
- **Acceptance criteria:**
  1. With a stub file, the canvas receives exactly one `drawImage` for the photo, then the bib draw calls.
  2. `fetch` is called 0 times, and `window.storage.set` is called 0 times during the flow (stub-counted).
  3. `URL.revokeObjectURL` is called once for the created URL.
  4. Cancelling the picker leaves the card unchanged and shares nothing.
- **Test plan:** new `test-bib-photo.js` with the real handler, a stub `File`/`Image` and a recording canvas. Sabotage: persist the photo to storage, and criterion 2 must fail.
- **Files:** `index.html` (`shareCelebrationCard` 29806, `buildShareCardBlob` 29707 with MKT-16's `'bib'` layout, the finish sheet's Share; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-bib-photo.js` (new). Guards: `test-bib-card.js`, `test-glyphs.js` (extracts `shareCelebrationCard`).
- **Risk:** body images. The photo is the person's own choice, made and shared on the device, the same stance as MKT-08. A transparent-PNG option (clipboard or share) is untested on iOS Safari, so the flattened composite is the default; test the other on a real iPhone before offering it.
- **Tools:** `security-review` (a file input), plus TOOL-01's harness for the composite.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Criteria 1–4 already use a stub `File`, `Image`, `URL` and a recording canvas, so they're real invocations of the handler. Criterion 2 also counts `localStorage.setItem` and IndexedDB `open` (0 each), since `window.storage` isn't the only way to persist. Scope unchanged.
- **Status:** done (v3.618, PR #197). Sharing is two taps: picking draws the card, then "Share the photo" shares it (iOS shares only from a tap).

### MKT-19: The mark: a plate stripe in place of the ring
- **Why:**
  - Recall comes from a constant (Strava's orange, Oura's ring; `design-directions.md` §6.1). Plate & Press changes colour every day.
  - The current ring-with-one-segment mark (from `icon-512.png`) reads as a spinner or a target at 16 px, and it says nothing about lifting.
  - The five plate inks side by side, as a bar end seen edge-on, would be a mark no competitor has. It ties every coloured day back to one shape.
- **Change:** none until answered. If yes: a new icon set (an asset, so it needs the owner, as in summit R4), and the card mark drawn as canvas rectangles in MKT-03, MKT-16 and the sponsor strip. Decided with the name (D7, MKT-09).
- **Acceptance criteria:** the owner's answer is recorded in `planning/marketing.md` §2.4. The follow-up item writes its own criteria (canvas draw calls, the manifest icon sizes).
- **Test plan:** none until answered.
- **Files:** later `icon-*.png`, the manifest, `index.html` (the card mark).
- **Risk:** the colour code differs between kg and lb plates (the app already maps both). The mark uses the five ink colours only, not plate weights, so it stays true in either unit.
- **Tools:** none further (shipped).
- **Alignment note (2026-11-07):** the owner chose option B, **"Sash"** (`tools/design/icon/`), shipped in **v3.516** as the home-screen icon, the header mark and the launch. The mark doesn't depend on the name. The card mark folds into MKT-03, which draws it as five canvas rectangles in the target `--spot-*` inks. UX-01 adds a test that the mark's literal hexes equal those inks.
- **Status:** done (v3.516)

### MKT-20: Card and backup file names follow the app's name
- **Why:** at v3.516, saved cards were named `training-log.png` and backups `training-log-backup-<name>-<date>.json`: the old name, on files people keep (marketing-manager).
  - *Spec refresh 3:* **v3.517 already fixed the visible part.** Cards are `${APP_NAME.toLowerCase()}.png` (29811), the backup is `${APP_NAME.toLowerCase()}-backup-…json` (34425), the footer draws `APP_NAME` (29799), and `test-app-rename.js` 92–99 fails on any `training-log` in the two file-name lines. What's left is the consolidation (one `appSlug()` for every file name, so a name with a space can't produce `my app-backup-…`) and the broader literal sweep in criterion 4.
- **Change:**
  - Reuse MKT-03's `appSlug()` (consolidation: one place, so a future rename changes every file name at once). The backup file becomes `${appSlug()}-backup-<name>-<YYYY-MM-DD>.json`.
  - MKT-03 (slot 17, earlier) moves the card file to `${appSlug()}-<kind>-<date>.png` and adds `appSlug()` beside `APP_NAME` (7631). If MKT-03 hasn't merged when this is built, this item adds `appSlug()` and moves the card file (29811) to it too.
  - For the current name (Platestep) the file names people see don't change; only a future name with a space or capitals would.
  - The `training-log-v` cache names, the `trainingLog_` storage keys and the backup's JSON contents are unchanged.
- **Acceptance criteria:**
  1. The real backup handler (stubbed `URL.createObjectURL` and anchor click) sets `download` to a name starting with `appSlug() + '-backup-'` and ending `.json`. With `APP_NAME` replaced by `'My App'` in the extracted source, it starts `my-app-backup-` (proves the slug is used, not `toLowerCase()` alone).
  2. The real share path, with `File` stubbed, names the file starting with `appSlug() + '-'`, with the same `'My App'` check.
  3. Importing a backup file named the **old** way still works (the real import handler, with a fixture called `training-log-backup-me-2026-11-01.json`): import never reads the filename.
  4. `test-app-rename.js` is extended to fail on any non-comment string literal containing `Training Log`, `TRAINING LOG` or `training-log` in `index.html`, apart from an explicit allowlist, measured at v3.528: the `training-log-v` cache-name reads in Diagnostics (46521–46530), the What's New history, and the AI prompt's lower-case "training-log data" (42789). The prompt line stays as it is: it's inside the "fixed, unverified live" AI internals (CLAUDE.md), so it's allowlisted with a dated comment, not reworded.
- **Test plan:** extend `test-app-rename.js` (criterion 4), plus new `test-app-file-names.js` (criteria 1–3). Sabotage: restore the `training-log-backup-` literal, and criteria 1 and 4 must fail.
- **Files:** `index.html` (34425; 29811 and `appSlug` at 7631 only if MKT-03 hasn't merged; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-app-rename.js` (its 92–99 case moves from `APP_NAME.toLowerCase()` to the `appSlug()` form, unless MKT-03 already did it), `test-app-file-names.js` (new).
- **Risk:** low. For Platestep the names don't change, so the What's New line says what is true: "Behind the scenes: every saved file takes its name from one place; old backups still restore."
- **Spec refresh 3 (2026-11-09, against v3.528):** most of the original problem was fixed in v3.517 (see Why). The item stays as the `appSlug()` consolidation plus the wider literal guard; criteria 1–2 gained a "name with a space" check so they prove something, and criterion 4's allowlist is measured (it would otherwise fail on the AI prompt). Order kept; the PR body suggests the owner may drop it. Scope otherwise unchanged.
- **Status:** done (v3.572, PR #148)

### MKT-21: The slogan in the app footer (`APP_SLOGAN`)
- **Why:** the owner picked the slogan "Plate by plate, step by step." (2026-11-24, `slogan.md` §10). The footer is the one quiet place in the app where the brand can speak, at no cost to any screen. A single const means a change of mind is one edit, and MKT-22 reads the same const.
- **Change:**
  - Add `const APP_SLOGAN = 'Plate by plate, step by step.';` on the line after `APP_NAME` (`index.html:8555`).
  - Move the footer write in `init` (53397) into a small `renderAppFooter()` that `init` calls once, so jsdom can run it. It writes two lines into `#appFooter` (7999):
    - first, `<span class="app-footer-slogan">` holding `APP_SLOGAN`;
    - second, the existing text `${APP_NAME} v${APP_VERSION} · schema v${SCHEMA_VERSION}`, byte for byte, in its own `<span class="app-footer-build">`. Diagnostics, support replies and `check.sh` readers rely on it.
  - Styles:
    - **The slogan line:** `display:block` in the footer's own 11 px size, the sans face (not the mono), `color:var(--text-2)`. `--text-2` holds 4.5:1 on both grounds (dark `#A6A6A2`, light `#52524E`).
    - **The version line:** keeps `.app-footer`'s grey (`#4A5057`, 3811), which is under 4.5:1. That is flagged here, not fixed in this item (no drive-by).
    - **The unfolded posture:** the footer there is fixed at 20 px (6158), so the slogan line is `display:none` inside that rule. The pane maths pinned in `test-open-screen-2-0.js` (424) stays unchanged.
  - `WHATS_NEW` (8570) gets one line: "The footer now carries our line: plate by plate, step by step."
- **Acceptance criteria:**
  1. The real `renderAppFooter()` in jsdom leaves `#appFooter` with exactly two children. The first child's text equals `APP_SLOGAN`. The second child's text equals `` `${APP_NAME} v${APP_VERSION} · schema v${SCHEMA_VERSION}` `` built in the test from the extracted consts.
  2. `APP_SLOGAN === 'Plate by plate, step by step.'`. Only one `const APP_SLOGAN` declaration exists. Outside `WHATS_NEW` and comments, the string literal appears exactly once in `index.html`, counted on stripped source, not raw text.
  3. `init` calls `renderAppFooter()` exactly once (a real-call count on the stripped `init` body), and nothing else writes `appFooter`'s `textContent`.
  4. The `.app-footer-slogan` rule's colour is `var(--text-2)`. Resolved from the dark and light token blocks, its contrast against `--bg` is at least 4.5:1 in both (the test computes WCAG luminance).
  5. Inside the unfolded-posture footer rule, `.app-footer-slogan` is `display:none`, and that rule's `height` declaration is unchanged.
- **Test plan:** new `test-app-slogan.js` with the real extracted `renderAppFooter`, `APP_NAME`, `APP_SLOGAN`, `APP_VERSION` and `SCHEMA_VERSION`.
  - **Sabotage:**
    - Put the slogan into the version span, and criterion 1 must fail.
    - Add a second literal of the slogan in a template, and criterion 2 must fail.
  - **Visual check:** `node tools/visual/harness.js --base origin/Branch-1`. `today-*-402` must change only at the footer, and `*-904` must not change. Then check Settings scrolled to the footer, at 402 in dark and light.
- **Files:** `index.html` (`APP_NAME` 8555; `#appFooter` 7999; `.app-footer` 3811; the unfolded footer rule 6158; `init`'s footer line 53397; `APP_VERSION` 8549; `WHATS_NEW` 8570), `sw.js`, `test-app-slogan.js` (new).
  - **Guards:** `test-app-rename.js` (it extracts `APP_NAME`; the footer's name is still drawn from it), `test-open-screen-2-0.js` (424, the footer height), `test-whats-new.js`.
- **Risk:** low. Nothing is sent and nothing is stored. The only visible change on a phone is one grey line at the foot of each page.
- **Tools:** `Skill: impeccable` (`typeset`) on the footer render; TOOL-01's harness.
- **Status:** done (v3.646, PR #236, 2026-11-24) (owner yes 2026-11-24, `slogan.md` §10). `renderAppFooter()` writes `.app-footer-slogan` and `.app-footer-build`.

### MKT-22: Year in Lifting ends on the slogan
- **Why:**
  - The recap set ends on a stat today. A last card gives the year an ending.
  - It carries the brand in the one card where a forward-looking line belongs (`slogan.md` §4 and §10).
  - The window opens on 1 December (`yearRecapYearFor`, 16374), so this item is slotted ahead of the tab audit.
- **Change:**
  - `yearRecapCards` (16505) appends one last card: `{icon:'trophy', headline: "THAT'S YOUR YEAR.", detail: APP_SLOGAN, kind:'year-end', dayId: activeDay}`.
    - It has no `stats`, so `drawStoryCard` (33115) draws it through its existing headline-and-detail branch (33191), the one the PR and streak cards use. No new canvas layout.
    - The week strip sketched in §7 stays out of this version. It would be a new layout, and December is a week away. It's flagged as a possible follow-up.
  - It's appended only when the set already has at least one other card. `yearRecapCard(r)` always exists, so in practice that means whenever the recap is in season and over `YEAR_RECAP_MIN_DATES`.
  - In `renderYearRecapHistory` (16530), a card without `stats` gets a row with its headline and detail as text ("That's your year. Plate by plate, step by step."). Today the row maps `c.stats` and would throw.
  - Share follows the existing rule: no Share button while the medical program is active (16542).
  - No address (D16), no body data (MKT-02), no load totals (D15).
  - `WHATS_NEW` gets one line.
- **Acceptance criteria:**
  1. With the year fixture in `test-year-recap.js`, the real `yearRecapCards` returns the end card last. Its `kind` is `'year-end'`, its `detail === APP_SLOGAN`, and it has no `stats`. The cards before it are unchanged in content and order.
  2. The real `buildShareCardBlob`, on a recording 2D stub, draws `APP_SLOGAN`'s text exactly once for the end card. No drawn string contains a digit, except the year if the headline carries one (here it doesn't, so no digits at all).
  3. The real `renderYearRecapHistory` renders one more `.diag-row` than before (six with the fixture). The last row's text contains `APP_SLOGAN` and has one Share button. With `activeProgram = 'medical'`, there are no Share buttons, and the rows still show.
  4. The end card's `stats` is `undefined`, so `drawStoryCard`'s stats branch isn't taken (the stub records no rule lines).
- **Test plan:** extend `test-year-recap.js`. It already extracts `yearRecapCards`, `computeYearRecapCards` and `renderYearRecapHistory`; add `APP_SLOGAN` to its consts.
  - **Re-pins, with a dated note:**
    - line 256's label list (it reads `c.stats[0]`) filters to cards that have `stats`;
    - lines 306 and 316's counts go from 5 to 6;
    - the `cards.find(c => c.stats[0]…)` lookups (266, 276) guard `c.stats`.
  - **Sabotage:**
    - Draw the end card through the stats branch with an empty array, and criterion 4 must fail.
    - Leave out the `stats` guard in `renderYearRecapHistory`, and criterion 3 must throw.
  - **Visual check:** Playwright PNG of the end card at 1080×1920 (from `buildShareCardBlob`, as `tools/design/cheer/render.js` does) and History at 402, dark and light, with the clock frozen at 2 December 2026.
- **Files:** `index.html` (`yearRecapCards` 16505, `computeYearRecapCards` 16515, `renderYearRecapHistory` 16530, `drawStoryCard` 33115; `APP_SLOGAN` from MKT-21; `APP_VERSION` 8549; `WHATS_NEW` 8570), `sw.js`, `test-year-recap.js` (re-pins above).
  - **Guards:** `test-share-card-format.js`, `test-share-card-privacy.js`, `test-moments.js`.
- **Risk:**
  - The Priorities row and the share sheet still use the summary card (16555), so nothing changes there.
  - This year the recap reaches the dogfood group only (D16), so the line can still change before December 2027's public recap.
- **Tools:** `Skill: impeccable` (`polish`) on the card PNG.
- **Status:** done (v3.647, PR #242, 2026-11-24). The end card is always appended (the set always has the summary and weeks cards).

### MKT-23: The cheer, "Step up a plate!", only when the weight really went up
- **Why:**
  - The owner picked the cheer (2026-11-24, `slogan.md` §10): "Step up a plate!" shows only when the app has really raised a lift's weight above last time, and says nothing otherwise.
  - It marks the moment progressive overload pays out, which is the product's core promise ("Adds weight when you earn it", store frame 3).
  - Because it's silent on holds, drops and deloads, it's always true. That keeps the honesty rule behind §9's rejection of "Every step adds a plate".
- **The rule (one rule, reused, not a second one):** the app already decides "the weight goes up" in exactly one place, `computeSuggestedSet` (`index.html:30718`), which returns `reason:'increase'`.
  - It is fed by `analyzeProgressionSignal` (30074) for double progression, its step-4 single-session top-of-range branch, and BL-02's clinical load gate.
  - The set fields read it (`renderWorkout`, 31924; class `ex-suggested-increase`, 31932), and so does the finish sheet's "Next time" (`nextTimeSuggestion`, 32585).
  - This item adds one pure predicate beside `computeSuggestedSet`: `isStepUp(suggested, basisWeightLb)` is true only when all of these hold:
    - `suggested` exists and `suggested.reason === 'increase'`;
    - `basisWeightLb != null`;
    - `Number(suggested.weight) > toDisplayWeight(basisWeightLb)`.
  - So 'hold' (null), 'decrease', 'deload' and 'rpe' never qualify, and an increase that snapped back to the same weight doesn't either. A lift with no earlier session has no basis, so it never qualifies.
  - The cheer's text lives in one const: `STEP_UP_CHEER = 'Step up a plate!'`.
- **Change (bib A + Today T1, as the owner picked on 2026-11-24; the lines marked "If B", "If C" and "If the owner picks T2" are not built):**
  - **Today (T1, the cover):**
    - In `renderWorkout`, hoist the existing `suggestedFirst` call (31829) out of the warm-up branch, so the ramp and the cheer read one value. Consolidation: there's no second `computeSuggestedSet` call.
    - When `isStepUp(suggestedFirst, firstBasis.weight)` and the program isn't clinical (`'medical'` or `MEDICAL_STYLES`, 12955, the programs where Share is hidden), stamp the `.exercise-block` with `data-step-up="<step>"`. The step is the display-unit difference, for example `7.5`.
    - `renderUpNext` (34274) shows a new `<p class="cover-cheer" id="upNextCheer">` after `#upNextTarget` (6597) when the cover's block carries the stamp. It reads "Step up a plate!", then a `<small>` with "+7.5 lb on last time", in the cover's ink and display face. Otherwise the line is `hidden`. Rendered in `tools/design/cheer/renders/today-T1-*.png`.
    - *If the owner picks T2 as well:* the same stamp adds a `.ex-cheer` line under the exercise name in "Then" for raised lifts that aren't on the cover (`today-T2-*.png`).
  - **The bib (A, the next line):**
    - In `finishSheetModel` (32533), the lead lift's `leadOut` (32570) gains `stepUp: {next: '190 lb'}` only when all three hold:
      - `isStepUp(nxt, lead.topLb)` (the next-time suggestion against today's top weight);
      - the lead lift has a logged session dated before today (`entryHasLoggedSet` on its log);
      - share data exists (none on clinical programs, `sessionShareStats` 32505).
    - The before-today check matters: on a first-ever session at the top of the range, step 4 of `computeSuggestedSet` already returns 'increase' (the finish sheet says "up a step"), but there is no "last time", so there is no cheer.
    - `drawBibCard` (32966) draws, in the note's place (33052), `STEP_UP_CHEER` in the display face at 64 px, then "Next time 190 lb" at 600 32 px in the note's grey. The ink is the day's spot ink where it holds 3:1 on the paper (red, blue, green, off); otherwise (yellow, white) it's the bib's black. The note isn't drawn that day.
    - The photo bib (MKT-18) gets the same, at its 70% scale.
    - *If B:* a second rubber stamp beside the number, in the same ink rule. The note is kept, and the number's width is capped at `bw - 120 - 2 × 230` when the stamp shows.
    - *If C:* a band in the day's ink above the tear-off tabs. The note is dropped.
  - **No motion.** The cheer appears in place, so there's nothing for Reduce Motion to turn off.
  - **VoiceOver:**
    - The cover line is plain text in reading order after the prescription, not `aria-hidden`.
    - The bib is a shared image with no alt text in the app today, so nothing changes there. The finish sheet's "Next time" row already says the same thing as text.
  - `WHATS_NEW` gets one line: "When the app adds weight to a lift, Today and your bib say so: Step up a plate! When it holds or drops, they don't."
  - **Not in this item:** Gym mode, the finish sheet's own rows (they already say "up a step"), notifications and sounds.
- **Acceptance criteria:**
  1. **The predicate:** the real `isStepUp` returns true for `{reason:'increase', weight:190}` against 182.5 lb. It returns false for each of these:
     - `null` (hold);
     - `{reason:'decrease'}`, `{reason:'deload'}` and `{reason:'rpe', weight:200}`;
     - `{reason:'increase', weight:182.5}` against 182.5 (snapped back to the same weight);
     - any suggestion with `basisWeightLb == null`.
  2. **Through the real engine** (the real `analyzeProgressionSignal`, `buildPastSessions`, `computeSuggestedSet` and `snapToLoadable` over stub storage, as `test-next-set-recommendation.js` does):
     - two past sessions with every set at the top of 4-6 make `isStepUp` true;
     - the same log with `inDeloadWeek = true` makes it false (reason 'deload');
     - a log whose last session missed reps makes it false ('decrease' or hold);
     - a lift with no past session makes it false;
     - `loadSuggestionMode = 'rpe'` makes it false.
  3. **The cover:** the real `renderUpNext` over a fixture list:
     - when the cover's block has `data-step-up="7.5"`, `#upNextCheer` is visible, its text starts with `STEP_UP_CHEER`, and it contains "+7.5";
     - when the block has no stamp, `#upNextCheer.hidden === true`;
     - after `renderUpNext` moves to a block without the stamp, the line hides again (no stale text).
  4. **Clinical:** with `activeProgram = 'medical'` (and with a `MEDICAL_STYLES` key), the block is never stamped, even when `isStepUp` would be true, and `#upNextCheer` stays hidden. The bib isn't built (`share` undefined), as today.
  5. **The bib model:** the real `finishSheetModel` gives these results:
     - Bench at 185 × 6 on every set today, with earlier sessions, sets `share.bib.lead.stepUp.next === '190 lb'`;
     - Bench at 185 × 5, 5 (hold) sets `stepUp` to null;
     - Bench whose only session is today, at the top of the range, sets `stepUp` to null, while the "Next time" row still says "up a step" (the before-today rule).
  6. **The bib drawing** (the real `buildShareCardBlob`, on the recording stub from `test-bib-card.js`):
     - with `stepUp` set, `fillText` receives `STEP_UP_CHEER` exactly once, and its y lies between 250 and 1620 in the bib's frame;
     - with `stepUp` null, no `fillText` string contains "Step up";
     - on a yellow day, the cheer's `fillStyle` is the bib's black (`#0C0C0D`), and on a red day it's `SHARE_CARD_INKS.spot.red`;
     - with `stepUp` and `milestone` both set, the stamp's rectangle and the cheer's text box don't intersect.
  7. **One rule, one string:**
     - `index.html` has exactly one definition of `isStepUp`, and its only real call sites are `renderWorkout` and `finishSheetModel` (count invocations on stripped source, not text, so a comment quoting a call can't satisfy the count);
     - `STEP_UP_CHEER` is the only non-comment literal "Step up a plate!" outside `WHATS_NEW`;
     - there's no second `computeSuggestedSet(` call added in `renderWorkout` (the count stays at its pre-change number).
- **Test plan:** new `test-step-up-cheer.js` (criteria 1–5 and 7) and an extension of `test-bib-card.js` (criterion 6), all real extracted functions.
  - **Sabotage:**
    - Make `isStepUp` accept `reason === 'rpe'`, and criteria 1 and 2 must fail.
    - Drop the before-today check, and criterion 5's first-session case must fail.
    - Stamp the block on the medical program, and criterion 4 must fail.
  - **Visual check:**
    - Add a `tday-stepup-<theme>-402` state to the harness's `--today` mode, with a `make-fixture.js` seed variant where Bench's last two sessions top the range (as `tools/design/cheer/render.js` seeds it), and shoot it in dark and light.
    - Render the bib PNGs on red, yellow, white and the photo bib, plus a milestone day.
    - Compare with `tools/design/cheer/renders/`.
- **Files:** `index.html`:
  - `computeSuggestedSet` 30718 (the predicate goes beside it), `renderWorkout` (31829 hoist, the block stamp);
  - `renderUpNext` 34274, the cover markup 6597, the `.cover-*` CSS 1064;
  - `finishSheetModel` 32533 and 32570, `drawBibCard` 32966 and 33052;
  - `MEDICAL_STYLES` 12955, `APP_VERSION` 8549, `WHATS_NEW` 8570.
  - Also `sw.js`, `test-step-up-cheer.js` (new), `test-bib-card.js` (extended), and `tools/visual/harness.js` and `make-fixture.js` (the new state).
  - **Guards:**
    - the cover suites: `test-today-cover.js`, `test-up-next.js`, `test-rest-cover.js`, `test-then-now-row.js`, `test-set-chips.js` and `test-tap-counts.js`;
    - the finish and bib suites: `test-finish-sheet.js`, `test-bib-photo.js`, `test-session-share.js` and `test-training-day-number.js`;
    - the ramp: `test-warmup-ramp-and-plates.js` and `test-superset-warmup-ramp-eligibility.js` (the hoisted `suggestedFirst`);
    - progression: `test-next-set-recommendation.js` and `test-rpe-safety-caps.js`.
- **Risk:**
  - The hoist must not change the ramp: `chooseRampBasis` still gets the same `suggestedFirst`, and the ramp suites guard it.
  - A cheer on a lift the person then chooses to hold is still true: it describes the app's target, not what was lifted.
  - In RPE mode the cheer never shows, even when the RPE load is heavier than last time, because that number comes from effort, not from the progression rule. If the owner wants the cheer there too, that's a one-line change to `isStepUp`, and it should be his call.
- **Tools:** `Skill: impeccable` (`critique`, then `polish`) on the renders; `Skill: apple-hig` (Dynamic Type on the cover line at the largest size); TOOL-01's harness.
- **Status:** done (v3.648, PR #243, 2026-11-24). Cover cheer only on the lift's own history (not a cross-program basis); bib cheer and "Next time" shrink together to fit. **Owner's answer (2026-11-24):** "Go with your recommendations": bib **A** (the next line) and Today **T1** (the cover). B, C and T2 are not built; their notes above stay only as the record of the options.

---

## Design (UX): added by design-engineer, 2026-11-07

Written against **v3.514**. The vision, the world (*Plate & Press*) and the reasons are in `planning/design-vision.md`. Mock-ups: `tools/design/*.html` with `tools/design/world.css`. Renders at 402×874 (2×), dark and light: `tools/design/renders/`. Line numbers are `index.html` at v3.514. **Re-grep them before editing.**

**Rules every UX item keeps**, on top of the BL rules and default `Tools:`:
- Same data, same behaviour. No storage key, schema or routing key changes (`VIEW_RENDERERS` keys stay `today`, `log`, `analysis`, `history`). Element IDs that tests or code read keep their IDs, even when the element moves.
- Each screen switches whole in one version. Tokens land first as aliases, so no version leaves a screen half old, half new.
- Tap counts never rise. Logging the ready set stays one tap, asserted in a test.
- Accessibility is kept or improved: 4.5:1 text contrast (3:1 for 24 px and up) in light and dark, 44 pt targets, a VoiceOver name on every control, and Reduce Motion turning every animation into an instant state change.
- **Visual check per item (revised in the alignment round):**
  - Run TOOL-01's harness (`tools/visual/`): a seeded fixture, a frozen `Date`, the launch preset as played, fonts awaited, and a Reduce Motion pass, over its fixed state matrix (4 views × light/dark × 402/904, plus Gym mode, the rest state and the first-run sheet).
  - Chromium always, plus WebKit once D10 approves it (required from UX-03 on).
  - Compare with the item's mock-up render **and with the parent commit**.
  - One contact-sheet PNG goes in the PR (committed under `tools/visual/sheets/` if the owner approves decision 12; otherwise attached as a description).
  - Contrast: UX-01's WCAG test, plus axe-core once D10 approves it. `impeccable detect` runs only if the owner approves the downloaded engine (consensus decision 4).
- **Tap parity (alignment round, market-researcher):** "log the ready set" and "log a recent food" are counted in `test-tap-counts.js` (created by UX-06a, extended by UX-13). No UX item may raise either count. UX-17 waits until parity holds on the owner's phone.
- **Extra tools for every UX item:** `Skill: impeccable` (`polish`, and `audit` for contrast; Markdown fallback only in build runs until the owner approves the engine), `Skill: apple-hig` (targets, tab bar, sheets), and `Skill: review-animations` for anything that moves. Each item's `Tools:` line names what it adds.
- **Mock-ups:** re-rendered 2026-11-08 (PR #67, commit 24eb429; `design-vision.md` §5 lists every correction): `tools/design/{today,today-yellow,log-set,pr,progress,recap}.html` and `directions/{a-today,c-card}.html`, with renders in `tools/design/renders/` and `directions/renders/`. The cover CSS shared by `today.html` and `today-yellow.html` is in `world.css` (the "Today cover" block), and it is the reference for the five `design-directions.md` §5 rules: no state colour on a spot field; a yellow day's cover in the deep ink at night (`--cover` swaps to `--deep-yellow`, the numeral to the spot ink); 15 px meta text on the field (`--meta-on-spot`); a 16 px gap between Log and adjust (`.cover .log` grid gap); and the loaded bar full width with the heaviest plate against the inner collar. Where a render and an item still disagree, **the item wins**. *(Spec refresh 3: this bullet replaced the pre-render "known wrong" list.)*
- **WebKit (spec refresh 3):** D10 approved Playwright WebKit, but at v3.528 no WebKit binary is installed (`/opt/pw-browsers` holds Chromium only) and `tools/visual/harness.js` has no browser option. Until both exist, an item tagged "WebKit" runs the harness in Chromium and says in its PR that WebKit wasn't run; the owner's on-device look after UX-03 (roadmap, before slot 41) is the Safari check. See the owner question in the spec-refresh-3 PR.

Ready items are listed in build order, then needs-owner items.

### UX-01: Design tokens v2, introduced as aliases (no visual change)
- **Why:** every later UX item needs one vocabulary: ground, surfaces, rules, text, spot inks and their on-colours, deep inks, type scale, radii and motion. Introducing them as aliases of today's values first means the switch can happen screen by screen without a broken middle state.
- **Change:**
  - Add the token set from `tools/design/world.css` (`--ground`, `--surface-1/2`, `--rule`, `--rule-strong`, `--text-2/3`, `--spot-*`, `--on-*`, `--deep-*`, `--fs-*`, `--r-control`, `--r-sheet`, `--dur-*`, `--ease-out`/`--ease-in-out`/`--ease-drawer`) to the dark `:root` (`index.html` 59) **and** to the light block, which at v3.518 is the rule `body:not(.gym-mode)` inside `@media (prefers-color-scheme: light)` (309–313), not a `:root` rule.
  - In this version each new token **points at the existing value** (`--ground: var(--bg)` and so on). The new values are recorded in a comment beside each, for the later items.
  - **Why both blocks need every alias:** a custom property holding `var(--bg)` is resolved where it's declared and then inherited as a value. An alias declared only on `:root` would carry the dark `--bg` into light mode on `body`. Redeclaring each alias in the light rule makes it re-resolve there.
  - None of the new names exists in `index.html` at v3.518 (grepped), so nothing collides. `--text` already exists and is not redefined.
  - Nothing reads the new tokens yet.
- **Acceptance criteria:**
  1. Every new token is defined in both the dark `:root` rule and the light `body:not(.gym-mode)` rule. The test parses the real `<style>` with jsdom's CSSOM, the way `test-light-mode.js` finds both rules, not by string match.
  2. For every spot ink, the **target** values (from the comment) give `--on-*` against `--spot-*` ≥ 4.5:1, white against `--deep-*` ≥ 4.5:1, and `--text`, `--text-2` and `--text-3` against `--ground` ≥ 4.5:1 in both themes. Computed with a real WCAG luminance function in the test (`test-light-mode.js` has one to copy).
  3. TOOL-01's harness (`node tools/visual/harness.js --base <parent commit>`): every state in its matrix is pixel-identical to the **parent commit**. PR evidence, not a `check.sh` suite.
  4. *(Alignment round, design-engineer)* The Sash mark's literal hexes equal the five target `--spot-*` values recorded in the comments: the header mark (`#brandHome` svg, 5724) and the five launch layers (`.launch-b25` … `.launch-b5`, 5673–5677), parsed from the real markup with jsdom, plus `tools/design/icon/option-b.svg`.
  5. `test-light-mode.js`'s rule that every light token also exists in the dark `:root` still passes (it will, if criterion 1 does).
- **Test plan:** new `test-design-tokens-v2.js`. Sabotage: delete one token from the light rule, and criterion 1 must fail; set `--spot-red`'s target to `#E0352B` (4.4:1), and criterion 2 must fail.
- **Files:** `index.html` (59 onward, 309–313 onward), `sw.js`, `test-design-tokens-v2.js` (new). PR artefact: the harness contact sheet (D14).
- **Risk:** low. Guarded by `test-css-mechanical-token-dedup.js` and `test-light-mode.js` (one light rule; every light token exists in the dark root).
- **Summit note (summit 2026-11-07):** Moved to the front of Phase 1 (now roadmap slot 11). It changes nothing visible, and every later piece of BL/BIZ/MKT markup is then written once in the new vocabulary (summit R1). Pixel-identity criterion 3 is harness PR evidence, not a `check.sh` suite.
- **Tools:** TOOL-01's harness.
- **Spec refresh (2026-11-08):** the light block is a `body:not(.gym-mode)` rule (since v3.480), and the alias-inheritance trap is spelled out; mark lines re-grepped at v3.518; TOOL-01 is merged (`tools/visual/`), so the "after TOOL-01" condition is met. Scope unchanged.
- **Spec refresh 2 (2026-11-09, against v3.527):** the mark lines moved (5724, 5673–5677); `:root` (59), the light rule (309–313) and the `--font-sans` line (68) haven't moved. Guards re-checked: `test-light-mode.js`, `test-css-mechanical-token-dedup.js`, `test-app-icon.js` (reads the same mark hexes). Scope unchanged.
- **Status:** done (v3.539, PR #114). For later UX items: switch the spot inks to their targets before any screen uses an on/spot pair (four alias pairs are below 4.5:1 today); the light spot-yellow target (#F2C200) fails as text on the light ground.

### UX-01b: `dayInk(id)`: one day-to-ink rule, with no visible change
- **Why:**
  - `getDayPlateClass` (`index.html` 26264) ignores each day's `plate` field and colours days by **position** from seven hues (`VIVID_PLATE_CLASSES`, 26263: red, blue, yellow, green, purple, orange, teal). For example, Strength & Size Day 5 "Lower · Hypertrophy" is purple today, while its data says `p-green`.
  - Plate & Press, the icon, the bib and the plate stack all mean the five plate inks.
  - MKT-03 (slot 17), MKT-06a and MKT-16 print "the day's ink" long before UX-05 (slot 42), and no test covers the current rule (design-engineer B1).
- **Change:**
  - Add one pure helper beside `getDayPlateClass`, `dayInk(dayOrId, program)`. It returns one of `'red' | 'blue' | 'yellow' | 'green' | 'white' | 'off'`:
    - from the day's own `plate` field (`p-red` → `red`, …, `p-white` → `white`, `p-off` → `off`);
    - rest days → `off`;
    - a missing or unknown plate (custom programs) → the ink at `index % 4` over red, blue, yellow, green, so inks **repeat** in programs of 5+ days rather than turning grey.
  - At v3.518 every one of the 1,904 built-in day entries (programs, styles and day-count variants) has a `plate`, using only `p-red`, `p-blue`, `p-yellow`, `p-green`, `p-white` and `p-off` (walked with the real tables). The fallback is for custom programs only.
  - Nothing calls it yet apart from its test. `getDayPlateClass` and `--day-hue` are unchanged in this version.
  - The rule is the owner's: decision D13 (2026-11-07) chose the plate code.
- **Acceptance criteria:**
  1. For every day of every built-in program, its `PROGRAM_DAY_COUNT_VARIANTS` days (16241) and every `*_STYLES` style, the real `dayInk` returns one of the six values and equals the mapping of the day's `plate` field. The test asserts it visited ≥ 1,900 days.
  2. Strength & Size Day 5 returns `green`, while the real `getDayPlateClass` (it reads the globals `dayDefs` and `dayOrder`; set them to `programs.strength.days` and its keys) returns `p-purple` for it; the test records both, so the difference is documented.
  3. A rest day returns `off`. A custom program day with no `plate` returns an ink by its index, and never throws.
  4. No rendered DOM changes: the real `getDayPlateClass` outputs for all strength days are identical before and after (snapshot), and `getDayPlateClass`'s source is byte-identical to the parent commit.
- **Test plan:** new `test-day-ink.js` (UX-05 extends it later). Sabotage: return `'red'` for everything, and criterion 1 must fail on Day 2.
- **Files:** `index.html` (a new helper beside 26263–26271), `sw.js`, `test-day-ink.js` (new). `test-a11y-keyboard-focus.js` and `test-header-refresh.js` extract `getDayPlateClass` and are unaffected.
- **Risk:** none visible. The What's New line says so honestly.
- **Spec refresh (2026-11-08):** lines re-grepped at v3.518; the plate inventory measured; D13 recorded. Scope unchanged.
- **Spec refresh 2 (2026-11-09, against v3.527):** lines re-grepped. `getDayPlateClass` callers at v3.527: 26353 (day tabs), 28718, 28722, 28727 (`renderWorkout`); none changes here. The 1,904-day count was measured at v3.518; v3.519–v3.527 added no days, but the test asserts ≥ 1,900 rather than the exact figure. Scope unchanged.
- **Status:** done (v3.540, PR #115). Fallback refined in review: active-recovery rest days without a plate are white; unknown days are off; position follows the saved day order over training days.

### UX-02: Ship the Archivo display face beside index.html
- **Why:** the cover numeral, the screen headlines and the share cards (MKT-03) are drawn in Archivo, condensed through its width axis. Its width axis is also the "press" move when a set is logged. Geist at 800 is the fallback and works, but it's wider, so the cover numeral would have to shrink to about 120 px.
- **Change:**
  - Copy `tools/design/fonts/archivo-latin-wdth-wght.woff2` (90 KB, OFL; licence `tools/design/fonts/OFL-Archivo.txt`) to `fonts/archivo-latin-wdth-wght-v1.woff2`, with the licence beside it as `fonts/OFL-Archivo.txt` (as `fonts/OFL-Geist.txt` is).
  - Add one `@font-face` for `'Archivo'` (variable `font-weight` and `font-stretch` ranges, `font-display: swap`) beside the two Geist ones (`index.html` 29–38; the Geist preload link is at 27), and `--font-display: 'Archivo', 'Geist', ...` beside `--font-sans`.
  - **Caching follows the Geist precedent, not a cache of its own** *(spec refresh, 2026-11-08)*: add the URL to `sw.js` `PRECACHE_OPTIONAL` (222–233), where the Geist files are. CLAUDE.md (updated 2026-11-08) lists the self-hosted fonts as files that ship and are "precached as optional entries"; its "cache of their own" rule is for media assets. The old spec's separate cache would also fail the existing `test-self-hosted-fonts.js` case "every @font-face file is in PRECACHE_OPTIONAL" (line 126).
  - **No `<link rel="preload">`** for it: `test-self-hosted-fonts.js` (line 120) pins exactly one font preload (Geist), and nothing visible uses the face until UX-03 and MKT-03.
- **Acceptance criteria:**
  1. The real CSSOM has exactly one `@font-face` with family `Archivo`; its `src` is under `./fonts/`, resolves to a file on disk whose first four bytes are `wOF2`; its weight range covers 800 and its stretch range covers 68%–100%.
  2. `sw.js`'s `PRECACHE_OPTIONAL` contains the URL and `PRECACHE_ESSENTIAL` doesn't (the existing test's rule, extended to every face).
  3. The real `sw.js` install handler (run with a stubbed `caches` and `fetch`) requests the Archivo URL.
  4. `--font-display` resolves on `:root` and names `'Archivo'` first.
  5. PR evidence, not a suite: offline in Playwright, after one online load with the network blocked, `document.fonts.check('800 64px Archivo')` is true.
- **Test plan:** extend `test-self-hosted-fonts.js` (it already parses the real CSSOM and `PRECACHE_OPTIONAL`; it replaces the old plan's new `test-display-font.js`). Sabotage: misspell the file name, and criterion 1 must fail.
- **Files:** `fonts/archivo-latin-wdth-wght-v1.woff2` and `fonts/OFL-Archivo.txt` (new), `index.html` (29–38; `--font-sans` at 68), `sw.js` (`PRECACHE_OPTIONAL` and version), `test-self-hosted-fonts.js`.
- **Risk:** first load is 90 KB heavier, once. `font-display: swap` keeps the text visible. The existing font guards (`test-self-hosted-fonts.js`, `test-icon-manifest-paths.js`, which also parses `PRECACHE_OPTIONAL`) must stay green.
- **Tools:** default; TOOL-01's harness (fonts awaited).
- **Alignment note (2026-11-07):** sequenced at roadmap slot 16, **before MKT-03**, so the Year in Lifting cards and the app share one typeface from the start (design-engineer).
- **Spec refresh (2026-11-08):** approved by the owner (D2, 2026-11-07: "Archivo before cards"), and CLAUDE.md's "no new runtime files without the owner's OK" is satisfied by that answer. Caching and test file changed to match the Geist precedent and the existing font test; no change to what ships or what the owner sees.
- **Spec refresh 2 (2026-11-09, against v3.527):** nothing moved: the preload (27), the `@font-face` rules (29–38), `--font-sans` (68) and `sw.js` `PRECACHE_OPTIONAL` (222–233) are where this item says, and `tools/design/fonts/archivo-latin-wdth-wght.woff2` (90,104 bytes) and `OFL-Archivo.txt` exist. `test-self-hosted-fonts.js` lines 73, 120 and 126 are as cited.
- **Status:** done (v3.546, PR #121). Flagged: optional precache entries (fonts) are re-fetched into each release's cache, about 150 KB per update now.

### UX-03: Flat ground everywhere: retire the halos, glass and gradient buttons
- **Why:** the most "generated" parts of today's look are the blurred plate halos behind the header, the glass card fills with `backdrop-filter` (37 uses) and the gradient call-to-action buttons (`--cta-gradient-*`, 18 uses; the violet "Generate insights" and "Log set" buttons). Removing them app-wide in one version makes every screen coherent before any screen is rebuilt.
- **Change:**
  - Switch the UX-01 aliases for ground, surfaces, rules and text to their target values.
  - Cards become `--surface-1` with a 1 px `--rule` and no blur. Gradient buttons become flat: the primary is ink (`--text` on `--ground`), and the day-coloured one is `--spot` on `--on-spot`.
  - Gym mode's hand-tuned `.exercise-block.open` literal shadow stays untouched (CLAUDE.md). **Gym mode is out of scope** until UX-17.
  - *(Alignment round, design-engineer B2)* Also in scope:
    - the 14 `radial-gradient` occurrences, including `--aura` (dark 78, light 316; painted on `body::before` at 388);
    - the launch's aura (dark: `.launch{background:var(--aura), var(--bg)}`, 5305) and its literal halos on `#F3F0EA` (light): the launch ground becomes `--ground`;
    - the violet gradient on "Create my profile" (`#newUserCreateBtn`, 5711, a `.save-btn`);
    - `manifest.json` `background_color` (`#121417`) and `theme_color` (`#14171A`, not `#121417` as first written), and the `theme-color` metas (`index.html:18–19`, `#050507` / `#F2F2F5`), which must all match the target `--ground` (`#0C0C0D` dark; the manifest has one colour, so it takes the dark ground, as today).
  - Counts at v3.528 (re-measured): `backdrop-filter` 37 lines, `--cta-gradient-*` 18, `radial-gradient` 14.
- **Acceptance criteria:**
  1. In jsdom on the real markup, no element's inline or stylesheet `background` uses `--cta-gradient-*`. Count real rules in the CSSOM.
  2. `backdrop-filter` remains only on the sheet scrim and the tab bar's under-layer, if any: the CSSOM count is 2 or fewer, and the test names the rules allowed.
  3. The UX-01 contrast test passes against the live values now.
  4. ~~`impeccable detect`~~ *(replaced in the alignment round)*: the harness's contrast pass (axe-core once D10 approves it; until then UX-01's WCAG function over the computed colours of every text node in the matrix) reports no new contrast failure compared with the parent commit.
  5. No CSSOM rule outside Gym mode's allowlisted selectors has a `background` or `background-image` containing `radial-gradient` (real CSSOM count, comments excluded).
  6. The launch overlay's computed background equals `--ground` in both themes, and the "Create my profile" button has no gradient.
  7. `manifest.json`'s `theme_color` and `background_color`, and both `theme-color` metas, equal the target `--ground` of their theme.
- **Test plan:** extend `test-design-tokens-v2.js`. Sabotage: restore one gradient button rule, and criterion 1 must fail; restore one halo, and criterion 5 must fail.
- **Files:** `index.html` (CSS from `:root` 59 to the end of `<style>`, the launch rules 5305 onward, the `theme-color` metas 18–19, `APP_VERSION` 7625, `WHATS_NEW` 7643), `manifest.json`, `sw.js`, `test-design-tokens-v2.js`. (`automation.md` §4 step 11 must stage `manifest.json`: consensus F12.)
  - **Re-pins, found at v3.528** (each suite pins today's glass, gradient, aura or chrome colour, which this item retires on purpose; change each with a dated note "UX-03, flat ground", and name every one in the PR):
    - `test-light-mode.js:55–58` (the two `theme-color` values);
    - `test-glass-cards.js` (48–90: `.card` is a glass panel, the glass tokens and `--aura` exist, the aura layer);
    - `test-glass-controls.js` (50–72: the `.save-btn` gradient pill and its stop contrast);
    - `test-launch.js:92–93` (`.launch` paints `var(--aura), var(--bg)`);
    - `test-rgba-blue-yellow-consolidation.js:151–160` (`--aura` built from plate tokens);
    - `test-cta-blue-unification.js` (45–81: four sites reference `--cta-gradient-blue`);
    - `test-css-mechanical-token-dedup.js:180–190` (`.vol-bar-fill` uses `--cta-gradient-blue`);
    - `test-app-2-0.js:126–170` (`.weight-input-row button` and `.fi-plus` use `--cta-gradient-blue`);
    - `test-analysis-index-visual-weight.js:77–80, 112–115` (the jump rail and status strip keep their blur; criterion 2 allows blur only on the sheet scrim and the tab bar);
    - and, by grep, the other suites naming glass, gradient or glow tokens, which may or may not fail: `test-fields-translucent.js`, `test-gym-mode-audit-fixes.js`, `test-learn-rework.js`, `test-neutral-rgba-consolidation.js`, `test-rgba-background-border-consolidation.js`, `test-session-actions.js`, `test-today-fab-glow-color.js`, `test-today-hero-glow-flat-buttons.js`, `test-nav-pill-visual-weight.js`. Gym-mode rules they pin stay (Gym mode is out of scope).
  - **Not re-pinned here:** `test-tab-bar.js:37–43` (the bar may keep its blur under criterion 2; UX-04 owns the bar).
- **Tools:** TOOL-01's harness with **WebKit** (D10); `Skill: impeccable` (`audit`, Markdown fallback). After it merges, **the owner looks on his phone before the next UX item builds on it.**
- **Risk:** visual, everywhere at once. That's why it's one version on its own and easy to revert. Guarded by `test-css-mechanical-token-dedup.js` and the `--rim` notes in CLAUDE.md. About ten suites need deliberate re-pins (listed above); a re-pin that isn't on that list is a sign something outside scope moved.
- **Spec refresh 3 (2026-11-09, against v3.528):** counts re-measured; the manifest's `theme_color` is `#14171A`; the launch, aura and button lines located. The re-pin list was found by grepping all 204 suites for the retired tokens. Checked against `design-vision.md` §3.2 and §3.5a and `world.css`: target grounds `#0C0C0D` / `#F3F3F1`. WebKit: see the UX rules above. Scope unchanged.
- **Status:** done (v3.580, PR #156). Flagged: the dark --spot-blue took its #2C5BD8 target ahead of UX-05 (white on the flat chip was 3.6:1 on #5B7CFF); Gym mode's next-set chip and Log button went flat (criterion 1); the Analysis jump rail lost the translucency the owner asked for in v3.482. The owner looks on device before UX-04.

### UX-04: The tab bar: opaque, labelled, Today · Food · Progress · History · More
- **Why:**
  - The floating glass pill bar (5760–5774) has no icons, and on light it's a white pill on glass.
  - "Log" and "Analysis" don't say what's in them. Log is the food diary; Analysis answers "am I progressing?".
  - Apple HIG: a bottom tab bar with an icon and a label per destination, opaque, with the selected tab marked by colour and a filled icon.
- **Change:**
  - Same five buttons, same IDs (`navToday`, `navLog`, `navAnalysis`, `navHistory`, `navMore`) and the same `showView` wiring. Each gets an authored 24 px outline icon (from the mock-ups) and a label. The labels become Today, Food, Progress, History, More.
  - The bar is `--surface-1` with a 1 px top rule, 84 px tall including the home-indicator area. Selected: ink label and filled icon, `aria-current="page"`.
  - **The names follow everywhere they're shown** (spec refresh 3; otherwise the header says "Analysis" under a tab that says "Progress"): `switchView`'s header titles (39531: `log:'Food'`, `analysis:'Progress'`), `SEARCH_TAB_LABELS` (48158; the search hit's tab tag), the Today hint "…Program Fit on Analysis." and the tip "Use the Analysis tab's trend…" (33399). Found by sweeping non-comment strings outside What's New at v3.528. What's New history keeps the old names (it's history).
  - Gym mode still hides the bar (`test-tab-bar.js:72`).
- **Acceptance criteria:**
  1. `test-tab-bar.js`'s ID order assertion (52) is unchanged and passes.
  2. Each button's accessible name (`textContent` trimmed) is exactly one of the five new labels, and each has `aria-current="page"` only while its view is active. Drive the real `switchView` (39525; `showView`, 40512, calls it) for all five.
  3. The real `switchView` sets `#viewTitle` to Today, Food, Progress, History for those four views.
  4. No non-comment string outside `WHATS_NEW` names "the Log tab", "the Analysis tab" or "on Analysis" (real-source sweep, printed on failure).
  5. Every tab button's CSSOM `min-height` is ≥ 44 px; TOOL-01's harness confirms the rendered height at 402×874.
- **Test plan:** extend `test-tab-bar.js`, with a dated note that the labels changed on purpose: Log to Food, Analysis to Progress. Sabotage: leave `aria-current` on the previous tab, and criterion 2 must fail.
- **Files:** `index.html` (5760–5774 and the nav CSS; `switchView` 39525–39535; `SEARCH_TAB_LABELS` 48158; the hint and tip strings; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-tab-bar.js`. **Re-pins:** `test-tab-bar.js:37–43` (the bar stops being a floating glass pill; with a dated note), `test-header-refresh.js:98` (expects titles `'Log','Analysis'`), `test-nav-pill-visual-weight.js` (pins `.nav-pill` padding, shadow and the white active pill, all of which this item restyles). Read and keep green: `test-nav-more-panel.js`, `test-view-switch-crossfade.js`, `test-search-2-0.js` (its tab label comes from its own fixture), `test-open-screen-2-0.js:62` (the bar spans the left pane when unfolded).
- **Risk:** muscle memory for the two renamed labels. The positions don't change. Guarded by `test-gym-offer-tab-leak.js` and `test-coach-tab-order.js`.
- **Tools:** `Skill: apple-hig` (tab bar); TOOL-01's harness.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: the header title and the search tag still said "Log" and "Analysis", plus two in-app strings; they're now in scope (criteria 3–4). Three suites need re-pinning. Checked against `world.css` (`.tabbar`, `.tab`: 11 px labels, 48 px rows). Scope unchanged.
- **Status:** done (v3.585, PR #161). Bar measures 55 px + the home indicator (about 89 on an iPhone; mock 84). `--glass-blur` and `--nav-glass-bg` now unused (UX-15's sweep). Tab styles scoped to `.nav-pills-scroll > .nav-pill` because the More rows share the class.

### UX-05: The day sets the ink
- **Why:** each program day already carries a plate (`plate:'p-red'`, 9716 onward), and `renderWorkout` already publishes `--day-hue` on `#workoutCard` (28725). The new world needs three values per day: `--spot`, `--on-spot` and `--spot-deep`. It also needs them on `<body>`, because the cover, the rest field, the finish screen and the charts all use them.
- **Change (rewritten in the alignment round against `dayInk`, design-engineer B1; made testable and narrowed in spec refresh 3):**
  - **A class, not inline properties,** as `world.css` does: `body.day-<ink>` with rules `.day-red{--spot:var(--spot-red); --on-spot:var(--on-red); --spot-deep:var(--deep-red)}` and so on. UX-06a's night rule for a yellow day (`body.day-yellow` inside the dark theme, `world.css` "Today cover" block) needs a selector to hang on; an inline `style` can't carry it.
  - **White and off days:** `world.css` has no `--deep-white` or `--deep-off`. Default: `.day-white{--spot:var(--spot-white); --on-spot:var(--on-white); --spot-deep:var(--rule-strong)}` and `.day-off{--spot:var(--spot-off); --on-spot:var(--on-off); --spot-deep:var(--surface-2)}`. The design-engineer confirms or changes these two values in the PR (they only show in UX-08's rest drain).
  - One small helper, `applyDayInk(dayId, program)`, sets the class from **`dayInk(dayId, program)`** (UX-01b), removing any other `day-*` class. `renderWorkout` calls it once, beside the `--day-hue` line (28725). `renderWorkout` can't be driven in jsdom, so the helper is what the test drives.
  - **The day discs follow the ink; the accent tokens don't.** The day picker's `.p-red` … `.p-white` rules (615–622) read `--spot-*` instead of `--plate-*`, and `--day-hue` (28725) is published as `var(--spot-<ink>)`, so the cover's red and the disc's red are one red. The `--plate-*` tokens themselves (dark 104–111, light 346–352) are **not** re-pointed: they're the app's general accent colours, used about 190 times (`var(--plate-red)` 36, `-yellow` 37, `-blue` 68, `-green` 46 at v3.528: macro bars, badges, care tags, state text), and the light theme darkens them for text contrast (`--plate-yellow:#8F6200`), which `--spot-yellow` (`#F2C200`) can't replace as text on chalk. Retiring unused `--plate-*` is UX-15's sweep.
  - `getDayPlateClass` (26267) becomes a thin wrapper over `dayInk` (consolidation), so there's one rule. `VIVID_PLATE_CLASSES` (26266) goes, and with it the purple, orange and teal day discs.
- **Acceptance criteria:**
  1. For every day of every built-in program, its day-count variants and every `*_STYLES` style, the real `applyDayInk(id, program)` leaves `document.body` with exactly one `day-*` class, `day-<dayInk(id, program)>`.
  2. CSSOM: each of the six `.day-*` rules declares `--spot`, `--on-spot` and `--spot-deep`, and the four colour inks' values name `--spot-<ink>`, `--on-<ink>` and `--deep-<ink>`.
  3. `getDayPlateClass(id)` equals `'p-' + dayInk(id, activeProgram)` for every day (one rule; set the globals `dayDefs` and `dayOrder` as `test-day-ink.js` does).
  4. CSSOM: `.p-red` … `.p-white` backgrounds read `var(--spot-…)`; every `--plate-*` token keeps its v3.528 value in both themes (snapshot), so no accent moves.
  5. Real-call count: the extracted `renderWorkout` (comments stripped) calls `applyDayInk(` exactly once, and its `--day-hue` line reads the ink, not `getDayPlateClass(…).slice(2)`.
- **Test plan:** extend `test-day-ink.js` (from UX-01b). Sabotage: set the class from the day's position instead of `dayInk`, and criterion 1 must fail on Strength & Size Day 5.
- **Files:** `index.html` (`.p-*` rules 615–623, new `.day-*` rules beside them, `VIVID_PLATE_CLASSES`/`getDayPlateClass` 26266–26274, the `--day-hue` line 28725, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-day-ink.js`. **Re-pins:** `test-header-refresh.js` and `test-a11y-keyboard-focus.js` both extract `getDayPlateClass`; any assertion of a `p-purple`, `p-orange` or `p-teal` class, or of position-based colours, changes with a dated note. `test-day-ink.js`'s UX-01b criterion 4 ("`getDayPlateClass`'s source is byte-identical to the parent commit") is retired by this item on purpose.
- **Risk:** the day-picker discs change colour on days 5–7, which now repeat inks. It's visible, and that's intended (consensus decision 9). No accent colour elsewhere changes (criterion 4).
- **Tools:** TOOL-01's harness.
- **Owner or design option (non-blocking; default above):** the item as first written re-pointed every `--plate-*` token to the spot inks. That would recolour about 190 accent uses at once and break light-mode text contrast for yellow. The default keeps the accents and moves only the day discs and `--day-hue`; the alternative is a separate item after UX-15 that maps each accent use to a state or ink token.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: (1) `renderWorkout` can't be driven in jsdom, so the publish goes through a one-call helper; (2) a body class, as in `world.css`, so UX-06a's night rule has a selector; (3) white and off days have no deep ink, so defaults are named; (4) re-pointing `--plate-*` would recolour the whole app's accents and fail light contrast, so the default narrows it to the discs and `--day-hue` (see the option). Checked against `design-vision.md` §3.2 and `world.css`. 
- **Status:** done (v3.587, PR #163, stacked on #161 and #162). Design-engineer to confirm `.day-white`/`.day-off` deep inks (`--rule-strong`, `--surface-2`). UX-01b criterion 4 retired.

### UX-06: Today's cover: the next set, huge, in the day's ink
- **Why:** on a training day the next set is the sixth block down today (see `renders/today-dark.png` against the incumbent). The mission's first job, "what do I lift now", should be answered in the first glance from a metre away.
- **Change:**
  - The Up next card (`#upNext`, 5875–5897) becomes the cover. It's a full-bleed field at the top of Today, painted `var(--cover)` (which is `--spot`, except a yellow day at night: see (v)), holding:
    - the program, week and phase line;
    - the day headline;
    - the lift name and "Set n of N";
    - the prescription with its RIR words;
    - the load as the cover numeral (150 px, display face) and "× reps";
    - one Log button;
    - the set chips for that exercise.
  - The data comes from `renderUpNext` (30742) and `findNextSetRow` (30722), unchanged. The Log button keeps the ID `upNextLog` and its existing handler (`logUpNext`, 30808, wired at 31382; it logs through `commitSet` 31177). The weight, reps and RPE fields (`#upNextFields`, 5890–5895) move behind the adjust button, which opens them in place (`expand-wrap`), keeping their IDs.
  - *(Spec refresh 3)* The cover's chips are drawn for the cover; they must not be `.set-row`s or live inside `#exerciseList`, so `findNextSetRow` still reads only the real rows. If they reuse `.set-chip` with the same `data-ex-idx`/`data-set-idx`, `closeSetSheet`'s twin lookup (`document.querySelector`, ~31283) will find the cover's chip first, since the cover comes first in the document. That's acceptable (focus returns to the chip the person sees first); the test asserts which one gets focus.
  - The day picker of seven discs collapses into the cover's day headline. Tapping it opens the existing day picker as a sheet; day selection logic is unchanged.
  - Rest days get a white or off-grey field with the day's note.
- **Acceptance criteria:**
  1. **One tap:** on seeded data, one `click()` on `#upNextLog` calls `commitSet` exactly once, with the same values the ready chip would log (stub-count `commitSet`; compare against `chip._values`). The fixture follows `test-up-next.js`, which already drives the real `renderUpNext` and `logUpNext`.
  2. The cover's numeral text equals the ready set's weight and its "×" figure the reps, for 3 seeded exercises including a dumbbell and a bodyweight one (bodyweight shows reps only).
  3. `#upNextWeight`, `#upNextReps` and `#upNextRpe` still exist and still feed the logged values when edited.
  4. *(Corrected so it doesn't contradict (v))* CSSOM: the cover's background is `var(--cover)`, its text colour `var(--on-cover)`, and the rules that set `--cover` resolve to `--spot` and `--on-spot` for every ink except `body.day-yellow` in the dark theme.
  5. TOOL-01's harness (PR evidence): at 402×874 the Log button's top edge is above y = 480, and the numeral is at least 120 px tall.
- **Test plan:** new `test-today-cover.js` and new `test-tap-counts.js` (criterion (viii)), plus `test-set-chips.js` unchanged and passing. Sabotage: make the button log the first chip instead of the ready chip, and criterion 1 must fail.
- **Files:** `index.html` (markup 5870–5897, `renderUpNext` 30742–30806, `logUpNext` 30808, the up-next CSS 726–773, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-today-cover.js` (new), `test-tap-counts.js` (new). **Suites that drive `renderUpNext` or the up-next markup, to read before editing and re-pin only with a dated note:** `test-up-next.js`, `test-set-chips.js`, `test-next-set-recommendation.js`, `test-open-screen-2-0.js`, `test-exercise-logger.js` (shares `.up-next-field` markup through `fillSetLogger`), `test-light-mode.js:110` (the Up next wells read their fill from tokens).
- **Risk:** Today's layout is the most-used screen. Guarded by `test-set-chips.js`, `test-today-priorities.js`, `test-gym-set-chips.js` and `test-superset-chips.js`.
- **Summit note (summit 2026-11-07):** Ship as **two versions**. **06a:** the cover, numeral, Log button, chips, and fields behind "adjust". **06b:** the day picker collapsing into the headline sheet. 06a adds three criteria: (i) a first-ever exercise shows BIZ-05's hint and the target reps, not an empty numeral; (ii) with a resting region that flags the cover lift (e.g. Shoulder → Bench Press, `CATEGORY_TO_REGIONS` 43895), the cover shows the existing caution and substitute; (iii) effort words come from BL-10 (summit R7). No numeric readiness score (summit F2). Keep `#headerEyebrow` (BIZ-02).
- **Alignment note (2026-11-07):** `design-directions.md` §5's additions, copied in as 06a criteria:
  - (iv) **no state colour sits on a spot field**: no rule matching the cover or any descendant sets `color`, `background`, `border-color` or `fill` to `--positive`, `--negative`, `--warning` (or today's `--plate-green`/`--plate-red`/`--plate-yellow` used as state, e.g. `.vol-landmark-*`, the caution box). CSSOM walk over the real markup. The resting-region caution of (ii) shows as an icon and a word in `--on-cover`, as `world.css` notes ("state is an icon and a word");
  - (v) **in dark mode, a yellow day's cover uses the deep ink**: the dark-theme rule for `body.day-yellow` sets `--cover:var(--deep-yellow)`, `--on-cover:#fff` and `--cover-figure:var(--spot-yellow)`, as `world.css` does. White on `--deep-yellow` (`#6B5600`) is ≥ 4.5:1 and the yellow numeral on it ≥ 3:1 (large text), computed with UX-01's WCAG function. In light mode the yellow cover is the plain spot field;
  - (vi) **meta text on spot fields is at least 15 px**: every cover rule except the numeral and the day headline has `font-size` ≥ 15 px (CSSOM; `world.css` uses `--meta-on-spot:15px`);
  - (vii) **a 16 px or larger gap between Log and adjust**: CSSOM `gap` (or margin) between them ≥ 16 px, and the harness confirms it with `getBoundingClientRect`;
  - (viii) **tap parity**: create `test-tap-counts.js`, counting the real clicks to log the ready set from a fresh Today. The count is ≤ the parent commit's count (1 today).
  - The cover's effort line shows BL-10's `words` form, not the `short` label. The first-ever case (i) shows BIZ-05's `firstSetHint` (the same helper, not a copy).
- **Tools:** TOOL-01's harness (WebKit when installed; see the UX rules); `Skill: apple-hig`; `Skill: review-animations` for the "adjust" expand.
- **06b (day picker into the headline sheet):** the day rail is `#tabs`, built by `renderTabs` (26312), with keyboard focus restore and reorder mode. 06b moves that rail into a sheet opened from the cover's day headline; `renderTabs`, its focus restore and reorder mode are unchanged and render into the sheet. Criteria: (1) one click on the headline opens the sheet (`role="dialog"`, labelled) holding the real `renderTabs` output; (2) choosing a day there runs the existing day-switch path and closes the sheet; (3) `test-a11y-keyboard-focus.js` (it extracts `renderTabs`) passes unchanged; (4) Escape and the scrim close it and focus returns to the headline. New `test-day-sheet.js`. Re-read `test-superset-field-chaining.js`, which also extracts `renderTabs`.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped against v3.528 (`renderUpNext` 30742, `logUpNext` 30808, markup 5875–5897). Checked against `world.css` and `today.html`/`today-yellow.html`: criterion 4 contradicted (v) (a yellow night cover isn't `--spot`), so it now reads `--cover`; (iv), (vi) and (vii) are CSSOM checks with the harness as evidence; the cover chips can't be real rows. 06b got its own criteria (it had none). The full-width bar is UX-07's criterion 6. Scope unchanged.
- **Status:** 06a done (v3.593, 2026-11-17, PR #171): the cover leads Today; tests in `test-today-cover.js` and `test-tap-counts.js`. Two recorded deviations: the cover text takes the contrast-checked `--block-on-*` ink where `--on-spot` fails 4.5:1 (dark red, light yellow and green), and the week/phase line closes the cover so Log sits above y = 480. Rest days still hide the cover (the white/off field is left for 06b/UX-08). 06b done (v3.595, 2026-11-17, PR #173): the rail is a sheet (`#daySheet`) opened from the cover's day headline, in `test-day-sheet.js`; rest days now keep the cover (white/off field, "Rest day", the headline) so the picker is always reachable.

### UX-07: The plate stack beside the load
- **Why:** the signature move. A lifter reads the bar's load as plates before reading the number, then loads the bar without doing sums. The old plate calculator is gone (only its comment remains at 31949; flagged, not fixed).
- **Change:**
  - New pure `platesPerSide(weight, eq)`: a greedy fill from `eq.plates` (`getEquipment`, 32919; `BARBELL_STANDARDS` 32896) after subtracting `eq.bar`. Weights are in the display unit, as `getEquipment` returns them. It returns `{plates:[...], remainder}`.
  - Drawn in the cover for `isBarbellExercise` lifts only (31966): an SVG of plates scaled by size and coloured by the plate code (45 lb blue, 35 yellow, 25 green, 10 white, 55 red; change plates steel; kg sets by their own colours: 25 red, 20 blue, 15 yellow, 10 green, 5 white). `aria-hidden`, with a text caption "45 · 10 · 2.5 each side" that VoiceOver reads. `today.html` (the `.bar` SVG, 362 px wide, viewBox `0 0 362 80`) is the drawing to match.
  - **Names to avoid** (spec refresh 3): don't call the function `calcPlatesPerSide` and don't use the classes `.plate-btn` or `.plate-result`: `test-plate-voice-removed.js:52–58` asserts those are gone for good. Don't reuse `.plate` for the rects either: it's the day disc's class (`renderTabs`, 26356), and its CSS would apply. Use `.bar-plate`, as the mock-up's `data-lb` rects suggest.
- **Acceptance criteria:**
  1. `platesPerSide(160, lbEq)` → `[45, 10, 2.5]`, remainder 0. `platesPerSide(45, lbEq)` → `[]`. `platesPerSide(142, lbEq)` → `[45, 2.5]` with remainder 1.5 (unloadable; the caption says "about").
  2. With a custom equipment profile without 2.5 lb plates, 160 → `[45, 10]` with remainder 2.5.
  3. No plate stack renders for a dumbbell, cable or bodyweight lift (Lat Pulldown, DB Curl).
  4. The caption text equals the plates joined with " · ", followed by " each side".
  5. *(Alignment round, `design-directions.md` §5)* In the rendered SVG (the real builder's output parsed with jsdom), plates run **heaviest against the inner collar**, lightest outward: for 160 lb, the left side's `.bar-plate` rects ordered by descending `x` read 45, 10, 2.5 (`data-lb`), and the right side's ascending `x` read the same.
  6. On the cover, the bar is drawn full width: CSSOM gives the bar element `width:100%` of the cover's content box, and the harness confirms the rendered width equals the content width (±1 px; 362 of 362 at 402×874 in the mock-up).
  7. kg: with `weightUnit = 'kg'` and the kg standard, `platesPerSide(100, kgEq)` → `[25, 15]` (bar 20), and the 25 is drawn in the red ink.
- **Test plan:** new `test-plate-stack.js`, with the real `platesPerSide`, `getEquipment`, `BARBELL_STANDARDS` and `isBarbellExercise`. Sabotage: drop the bar subtraction, and criterion 1 must fail; sort plates ascending, and criterion 5 must fail.
- **Files:** `index.html` (new function beside `isBarbellExercise` 31966, cover markup from UX-06a, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-plate-stack.js` (new). Guards: `test-plate-voice-removed.js` (the names above), `test-warmup-ramp-and-plates.js` (`getEquipment` and `snapToLoadable`, unchanged).
- **Risk:** a kg user's colour mapping (criterion 7). White plates vanish on chalk in light mode: give them the `--rule-strong` rim (`design-vision.md` §9).
- **Tools:** TOOL-01's harness; `Skill: dataviz` isn't needed (a diagram, not a chart).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped (`getEquipment` 32919, `BARBELL_STANDARDS` 32896, `isBarbellExercise` 31966). Found: three names the new code must not use (a removed-feature guard and the day disc's `.plate` class); criteria 5 and 6 are now jsdom/CSSOM checks with the harness as evidence; a kg case added (the old spec named one but didn't write it). Checked against `today.html`'s bar. Scope unchanged.
- **Status:** done (v3.596, 2026-11-17, PR #174): `platesPerSide`, `plateCaption`, `barStackSvg`, `renderCoverBar`; `test-plate-stack.js`. Two recorded deviations: the bar sits under the Log row (above it, as drawn, Log would fall below y = 480, against UX-06a criterion 5), and criterion 1's 142 lb case leaves 1 lb per side, not 1.5 (spec arithmetic).

### UX-08: Rest takes over the cover, with the next set's adjusters
- **Why:** the rest timer today is a separate bar. During rest the eye is on the cover, so the countdown should be there, with the next set ready to adjust and log beneath it (`renders/log-set-dark.png`).
- **Change:**
  - While `startRestTimer` (30173) runs, the cover shows "Rest", the remaining time as the cover numeral, "of m:ss" and the logged chips. The bright `--spot` layer shrinks with `transform: scaleX()` over the rest length (linear) to reveal `--spot-deep`, draining right to left as `tools/design/log-set.html` draws it. (`design-vision.md` §3.8 says `scaleY`; the item and the mock-up say `scaleX`, and the item wins.) `+30 s` and `Skip` call the existing timer controls.
  - Beneath it: the next set's steppers. **Reuse the set sheet's step** (consolidation): weight steps by `setSheetWeightStep(row)` (31229), which already gives 2 × the smallest plate on a barbell and the dumbbell increment on dumbbells (`test-set-sheet.js:74`); reps step by 1, floor 0, as `stepSetSheet` (31320) does. A "Reps left" segmented control (3+, 2, 1, 0), captioned with BL-10's words, writes RPE as 10 − RIR (stored data unchanged: it is still RPE). The Log button is in `--spot`.
  - Reduce Motion: no `scaleX` animation; the field shows a static split at the current fraction and the number updates.
- **Acceptance criteria:**
  1. After a logged set, `startRestTimer` is called once with the same seconds as today (stubbed clock; the existing `getDefaultRestSeconds` path, 27835).
  2. The weight "+" button on Bench at 160 lb gives 160 + the real `setSheetWeightStep(row)` (165 with the default lb plates), and on DB Curl at 30 gives 30 + the dumbbell increment. The expected values come from the real function, not literals.
  3. Choosing "Reps left: 2" logs RPE 8. With RPE mode off, the control is still shown and logs RPE, as the RPE field does today.
  4. With `matchMedia('(prefers-reduced-motion: reduce)')` stubbed to true, the fill element has no transition or animation in its computed style.
  5. Superset and backdated-set rest suppression still hold (existing tests pass unchanged).
- **Test plan:** new `test-rest-cover.js`, plus `test-superset-rest-timer-suppression.js` and `test-backdating-rest-timer-suppression.js` unchanged. Sabotage: make "Reps left: 2" write 2 as RPE, and criterion 3 must fail.
- **Files:** `index.html` (`startRestTimer` 30173 onward, the rest-timer CSS from 1511, the cover markup and CSS, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-rest-cover.js` (new). **Suites that extract `startRestTimer` and must pass unchanged** (they stub it and count calls): `test-auto-check-sets.js`, `test-backdating-rest-timer-suppression.js`, `test-fallback-entry-consolidation.js`, `test-partial-set-reactions.js`, `test-set-next-button.js`, `test-superset-rest-timer-suppression.js`, `test-superset-shared-sets-block-wiring.js`. Also `test-light-mode.js:110` (the rest timer reads its fill from tokens) and `test-set-sheet.js` (the shared step).
- **Risk:** the timer is load-bearing mid-session. Wake lock and notifications are untouched.
- **Tools:** `Skill: review-animations` (the `scaleX` drain); `Skill: animation-performance` (composite-only); TOOL-01's harness (rest state, Reduce Motion pass: `rest-*` and `rest-dark-402-rm` are already in its matrix).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. The weight step now reuses `setSheetWeightStep` instead of a third copy of the plate logic; criterion 2 takes its expected values from it. The `scaleX`/`scaleY` disagreement with `design-vision.md` §3.8 is noted (`log-set.html` uses `scaleX`). Checked against `log-set.html` (15 px meta on the rest field). Scope unchanged.
- **Status:** done (v3.597, PR #175). Deviation recorded: the bright ink is a shrinking band along the top, with the text on the deep ink; a full-field drain can't hold 4.5:1 text on both layers with the dark spot red and green.

### UX-09: Finish screen, with the PR moment
- **Why:** a session ends in a toast today. The finish should close the session with the true numbers and say what changes next time and why (`renders/pr-dark.png`).
- **Change:**
  - When the last prescribed set of the day is logged, a full-screen sheet opens. It has:
    - a flood in `--spot` if the session holds a weight or strength best, using the same rule as `reconstructAllPRs` (41853): heaviest top set or best e1RM;
    - the best set as the cover numeral with its plate stack, and "+x lb on your best, w × r on date";
    - sets done of planned, minutes and volume in one ruled row;
    - "Next time" rows from the existing progression signal (`analyzeProgressionSignal` 27597, then `computeSuggestedSet` 27983), each with its one-line reason;
    - Share (the existing `shareCelebrationCard` 29806, with MKT-04's `sessionShareStats`; the card itself is MKT-03, MKT-16 and MKT-07) and Done.
  - *(Spec refresh 3)* "volume" in the totals row is retired: D15 and MKT-04 lead with sets, and `pr.html` shows Sets, Lifts, Time. The row is sets done of planned, lifts and minutes.
  - *(Spec refresh 3)* The sheet opens from the same one site as MKT-04's celebration (29460, in `renderWorkout`), replacing the toast there. The sheet's content comes from one pure async builder, `finishSheetModel(listEl, dateKey, program)`, which the test drives; `renderWorkout` only calls it and `openFinishSheet(model)`.
  - With no best, the flood is replaced by the day headline on `--surface-1`.
  - Motion: the flood enters once as a `clip-path` circle from the Log button (700 ms, `--ease-out`). Reduce Motion: a cut. It never replays on reopen.
- **Acceptance criteria:**
  1. On seeded data where the last set beats the prior heaviest top set, the sheet shows that set and the prior best's weight, reps and date. Assert against `reconstructAllPRs()`'s newest event, not hard-coded numbers.
  2. With no best, no element with the flood class is rendered.
  3. Each "Next time" row's load equals what `computeSuggestedSet` returns for that exercise next session.
  4. `triggerCelebration` (29438) is still called for PRs, exactly once per PR (no double celebration).
  5. Closing the sheet returns focus to Today, and the sheet has `role="dialog"`, `aria-modal="true"` and a labelled close button.
  6. *(Spec refresh 3)* With a `MEDICAL_STYLES` program: no flood element, no trophy, no Share button (summit note).
  7. Real-call count: `renderWorkout` (comments stripped) calls `openFinishSheet(` at exactly one site, the completing click, and that site no longer calls the `'Session complete!'` toast.
- **Test plan:** new `test-finish-sheet.js` with the real `finishSheetModel`, `openFinishSheet`, `computeSuggestedSet` and `analyzeProgressionSignal`, and `reconstructAllPRs` over stub storage. Sabotage: compare against the first set instead of the top set, and criterion 1 must fail.
- **Files:** `index.html` (the new sheet markup beside `#setSheet`; builders near `triggerCelebration` 29635; the call at 29460; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-finish-sheet.js` (new); `tools/visual/harness.js` gains a `finish-dark-402`/`finish-light-402` state (tooling, same PR) since the matrix has no finish state. Guards: the ten `triggerCelebration` suites (MKT-04's list), `test-rpe-safety-caps.js` (the only suite that extracts `computeSuggestedSet`), `test-session-share.js`.
- **Risk:** an extra sheet at the end of every session. It's dismissed with one tap, and it replaces the toast instead of adding to it.
- **Summit note (summit 2026-11-07):** Ship as **two versions**. **09a:** the sheet, totals, "Next time" rows, Share (calling MKT-04's builder) and Done. **09b:** the flood and its motion. The Next-time rows print `computeSuggestedSet`, so BL-08 must have merged. Fix the mock-up first: Bench 4×4–6 at 5, 5, 5, 5 **holds** at 160 (summit F7). Record copy per summit R6: 160×5 over 155×8 is "Heaviest weight yet", not "your best" (e1RM 186.7 vs 196.3). On `MEDICAL_STYLES` programs: no flood, no trophy, no Share.
- **Tools:** 09a: TOOL-01's harness, `Skill: apple-hig` (sheets). 09b: `Skill: animate` and `Skill: review-animations` (the `clip-path` flood), `Skill: animation-performance`.
- **Split of criteria (spec refresh 3):** 09a owns 1, 3, 5, 6 (no Share, no trophy part) and 7; 09b owns 2, 4, the flood half of 6, and the motion (Reduce Motion: a cut, never replays on reopen; assert with `matchMedia` stubbed, no `animation`/`transition` on the flood element).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: "volume" in the totals contradicted D15 and the corrected `pr.html`; the sheet's trigger is inside `renderWorkout`, so content moves to a driven builder plus a one-site call count; the harness has no finish state, so 09a adds one; criteria split between 09a and 09b. Checked against `pr.html` ("Heaviest weight yet", hold at 160). Scope unchanged.
- **Status:** 09a done (v3.598, PR #176): `finishSheetModel`, `nextTimeSuggestion`, `openFinishSheet`, `closeFinishSheet`; `test-finish-sheet.js`; harness `finish-*-402`. 09b (the flood and its motion, criteria 2, 4 and the flood half of 6) ready.

### UX-10: Progress leads with the answer
- **Why:** Analysis opens on an AI button that needs a key (BIZ-06) and 13 collapsible cards. "Am I getting stronger?" should be answered first (`renders/progress-dark.png`).
- **Change:**
  - The top of the view gets a lift selector (the person's top 4 lifts by sessions) and the selected lift's estimated max as the answer figure, with its change over the window in words. Below it, one line chart of the e1RM per session in the lift's day ink: 2.5 px line, no fill, 4 gridlines, end label. Then one sentence: rate per week and the next prescribed set.
  - Then the per-muscle ledger (when BL-20 has shipped; until then this slot is omitted).
  - The existing groups follow, unchanged, with the jump rail and collapse state intact. AI insights moves below the evidence.
- **Acceptance criteria:**
  1. The answer figure equals the max of `estimated1RM` over the selected lift's sessions (real functions), and the change equals last minus first in the window.
  2. The chart's polyline has exactly one point per session.
  3. `test-analysis-collapse.js` and the jump-rail tests pass unchanged. Group IDs and default collapsed states are untouched.
  4. The selector buttons are 44 px tall and use `aria-pressed`.
- **Test plan:** new `test-progress-lead.js`. Sabotage: chart the top set's weight instead of the e1RM, and criterion 1 or 2 must fail.
- **Files:** `index.html` (the analysis view markup from 6655; `renderAnalysis` 47712, reached through `VIEW_RENDERERS` 40469; the e1RM sparkline in `buildExerciseHistoryHtml` 31633–31680; BL-20's ledger renderer in `renderVolumeTrend` 45779; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-progress-lead.js` (new).
  - **Consolidation (spec refresh 3):** an e1RM line already exists: `buildExerciseHistoryHtml` (31633) draws "Estimated 1RM" as a `.sparkline` polyline from `topSetOf` + `estimated1RM` per session (31642–31670), shown in the exercise sheet and the open-screen pane. Extract it into one `e1rmChartSvg(sessions, ink)` that both this block and that sheet call, restyled to §3.6 (2.5 px line, no fill, 4 gridlines, end label, the lift's day ink instead of `--plate-green`). Don't draw a second chart. UX-14 reuses the same function.
  - **Moving the ledger:** "the ledger slot moves BL-20's renderer" means the ledger rows render into the new block; `renderVolumeTrend`'s group rows stay in the Weekly Volume card.
  - Suites to read and keep green: `test-analysis-collapse.js` (group IDs, default states), `test-analysis-2-0.js`, `test-analysis-export.js` (reads the rendered cards; a new block may need adding to its expected list, with a dated note), `test-analysis-index-visual-weight.js` and `test-app-2-0.js:173` (the jump rail), `test-open-screen-2-0.js:115` (the pane's "estimated 1RM trend"), `test-muscle-ledger.js` (BL-20, where its rows now render), `test-ai-entry-honesty.js` (BIZ-06's card order).
- **Tools:** `Skill: dataviz`.
- **Risk:** Analysis has many guarded behaviours. This item only adds a block above them and shares one chart function with the exercise sheet.
- **Summit note (summit 2026-11-07):** The "AI insights moves below the evidence" clause is owned by BIZ-06; don't re-implement it. The ledger slot moves BL-20's renderer (summit R8). It ships after BL-20 and BIZ-06.
- **Added criteria (spec refresh 3):** (5) the exercise sheet's e1RM chart and the lead chart come from the same real `e1rmChartSvg` (one definition; `buildExerciseHistoryHtml` calls it once), and its polyline has no `fill` and stroke-width 2.5; (6) the lead's sentence "Next session …" prints the real `computeSuggestedSet` result for the selected lift, so it says "held at 160 until all 4 sets reach 6" when BL-08 holds (as `progress.html` does), never a made-up increase.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped (`VIEW_RENDERERS` 40469, `renderAnalysis` 47712). Found an existing e1RM sparkline in the exercise sheet, so the chart is consolidated rather than drawn twice; the suites that pin Analysis are listed. Checked against `progress.html` (ledger fractional, "10+" floor, no state colour, "held there until all 4 sets reach 6"). Scope unchanged.
- **Status:** done (v3.621, PR #200). Chips are the top 4 compound lifts (fallback: any lift); window = last 12 sessions; no stored key; `--chart-yellow` token for a yellow line on light.

### UX-11: The weekly recap as a sheet, with the week strip
- **Why:** the week is the unit of training. The recap is currently an Analysis card and a share card. It should be a Monday moment people keep (`renders/recap-dark.png`).
- **Change:**
  - On the first open of a new week, a sheet shows:
    - the week strip: seven blocks in each scheduled day's plate ink, filled when trained, hatched and outlined when missed, the off ink for rest; labelled with the day's `plateNum`;
    - one sentence naming any missed day;
    - sessions done of planned, hard sets and time;
    - new bests;
    - the next week's phase line.
  - Data comes from `computeWeekStats` (45677), unchanged. Share uses `archiveCurrentWeek`'s card (45711; its share call is 45768) as MKT-02 left it. The sheet is shown once per week (a `window.storage` flag like the other one-time states).
  - *(Spec refresh 3)* A Monday recap already exists: `getWeeklyRecapInsight` (14649, v3.476) puts last week in one line in Today's Priorities (`renderTodayInsights`, 14670). The sheet **replaces** that line on the day it opens (one recap, not two): once the sheet has been shown for a week, the Priorities line for that week isn't rendered. Both read `computeWeekStats`.
  - The week strip's per-day ink comes from `dayInk` (UX-01b) and the trained/missed state from the same corpus `fetchDayStatuses` (39997) reads.
- **Acceptance criteria:**
  1. For a seeded week with Days 1, 2, 4 and 5 trained, Day 3 cardio logged and Day 6 missed, the strip's seven blocks carry the states trained, trained, trained, trained, trained, missed, rest in order, each with its day's plate class.
  2. The sessions figure equals `computeWeekStats(...).sessions`. No figure on the sheet repeats another figure on it.
  3. The sheet opens once per week: a second `showView('today')` the same week doesn't reopen it.
  4. The strip has an accessible name listing each day and its state.
  5. *(Spec refresh 3)* After the sheet has opened for a week, the real `getWeeklyRecapInsight` returns nothing for that week; before, it returns its line as today.
  6. With a `MEDICAL_STYLES` program, no Share button (summit note). In the program's first week, the first-week variant shows (no "0 weeks").
- **Test plan:** extend `test-weekly-recap.js`, with a dated note (its v3.476 cases at 67–84 change only for criterion 5). Sabotage: mark rest days as missed, and criterion 1 must fail.
- **Files:** `index.html` (`getWeeklyRecapInsight` 14649, `renderTodayInsights` 14670, `computeWeekStats` 45677, `archiveCurrentWeek` 45711–45770, the Today view init in `VIEW_RENDERERS.today` 40470, the new sheet markup, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-weekly-recap.js`; `tools/visual/harness.js` gains a `recap-dark-402`/`recap-light-402` state (no recap state in the matrix). Guards: `test-archive-week-visibility.js` (extracts `archiveCurrentWeek`), `test-today-priorities.js` (the Priorities order includes `weeklyRecap`).
- **Risk:** a new interruption once a week. It's dismissible, and MKT-02's privacy rules apply to the share.
- **Summit note (summit 2026-11-07):** Share is hidden while a `MEDICAL_STYLES` program is active. "New bests" uses summit R6 wording. Define a **first-week variant**: done against planned, and what week 2 brings, never "0 weeks" (summit §1.2). MKT-05 later adds the block-complete variant to this sheet.
- **Tools:** TOOL-01's harness; `Skill: dataviz` (the week strip); `Skill: apple-hig` (sheets).
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found the v3.476 Monday recap line in Priorities; the sheet now replaces it for that week instead of saying the same thing twice. The summit's medical and first-week rules are numbered criteria; the harness needs a recap state. Checked against `recap.html` (strip in plate inks, hatched missed, "Bench holds at 160", "Heaviest weight yet"). Scope unchanged.
- **Status:** done (v3.623, PR #202). Owner allowed `weekly-recap-seen` (2026-11-22). Strip = program days in order; "Sets" not "Hard sets"; title names the week only when known. Flagged: workout keys carry no program (fetchDayStatuses' known limit).

### UX-12: History as a month of plate blocks
- **Why:** History is a calendar plus a long list. The week-strip grammar scales to a month: you can scan a month's consistency by colour.
- **What exists (spec refresh 3):** History already has a one-month calendar with tap-to-jump: `renderHistoryHeatmap` (40071) and `renderHistoryHeatmapMonth` (40095) draw the month with prev/next arrows and a dot per day from `fetchDayStatuses` (39997: trained, rest, off), and a tap calls `jumpToHistoryDay` (40148), which opens the month, fills it and scrolls to that day's card. `test-history-heatmap.js` (13 cases) covers it. The list is `renderHistory` (45181).
- **Change (consolidated onto the existing calendar):**
  - The heatmap's day cells become plate blocks: a trained date's cell is filled with that session's day ink; rest and off keep their own looks; empty dates stay plain, non-interactive cells. The month navigation, the tap and `jumpToHistoryDay` stay exactly as they are. No second grid.
  - The ink per date: `fetchDayStatuses` keeps returning `Map<date, status>` (its callers and `test-fetch-day-statuses.js` unchanged); a small pure `inkForDate(workoutCorpus, exCorpus, date)` picks the trained day with the most logged sets that date (ties: earliest in `dayOrder`) and returns `dayInk(dayId, program)`.
  - Sessions below become two-line ruled rows: day, date and duration on line 1; top lifts on line 2. Same data and the same edit and delete paths.
- **Acceptance criteria:**
  1. Each trained date in the viewed month renders exactly one block whose ink class is `dayInk` of that date's main session (for a strength d1 date, red). Dates without a session render the plain cell (`test-history-heatmap.js:103` still holds).
  2. Tapping a block calls the real `jumpToHistoryDay` with that date, which scrolls the matching day card into view (`scrollIntoView` stub-counted: 1).
  3. A date with two sessions (d1 with 12 sets, d3 with 4) takes d1's ink.
  4. `test-history-heatmap.js`'s navigation and jump cases (137–247) and the History edit and delete tests pass unchanged; its dot-class cases (87, 117) are re-pinned to the block classes with a dated note.
- **Test plan:** extend `test-history-heatmap.js` (it loads the real `#historyView` and functions). Sabotage: key blocks by the weekday instead of the date, and criterion 1 must fail.
- **Files:** `index.html` (`fetchDayStatuses` 39997 left as is; `renderHistoryHeatmapMonth` 40095; `renderHistory` 45181; the calendar CSS around 1701–1703 and 3159–3170; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-history-heatmap.js`. Guards: `test-fetch-day-statuses.js`, `test-history-date-range-filter.js`, `test-open-screen-2-0.js` (174–203: the unfolded History day pane, which marks the tapped day on the calendar), `test-history-2-0.js`.
- **Tools:** TOOL-01's harness; `Skill: dataviz` (the month grid).
- **Alignment note (2026-11-07):** moved from slot 58 to slot 44, before the cover, so History is in the new materials before Today's cover lands (design-engineer B2). Block inks come from `dayInk`.
- **Spec refresh 3 (2026-11-09, against v3.528):** found that History already has a month calendar with tap-to-jump (`renderHistoryHeatmap`, v3.4xx). The item now restyles that calendar's cells as plate blocks instead of building a second month grid; the test extends `test-history-heatmap.js`. Scope unchanged (same screen, same result).
- **Status:** done (v3.589, PR #165): the calendar blocks. **needs-owner (part):** the two-line session rows (duration; top lifts) were not built: top lifts repeat the rows already listed under each day, and duration isn't in the list's data. Recommend: leave the list as is.

### UX-13: Food in the world's ink
- **Why:** Food is the most frequent touch in the app, and after UX-03 it would otherwise sit in the old layout beside a rebuilt Today. Its flows are good and stay; only the surface changes. *(Alignment round:* moved to slot 43, before the cover. The food lane (BIZ-03, BL-18, BL-19, BL-16, BL-17) ships at the end of Phase 1, so recents and the placeholder line already exist when this is built.)
- **Change:** the calorie hero (`#calHero`, `renderCalHero` 38025) and the four macro bars (`.macro-row`, `#barCal`… 6290–6312; there are no rings at v3.528) become one ruled row of four figures (calories, protein, carbs, fat), with the remaining figure as the lead. Search, barcode, Snap a Meal and Describe It become one row of standard buttons (the quick-add row, 6324). Logged food rows (`renderFoodLog` 37931: `.food-log-item`, its macro expand `#flDetail<i>`, its portion stepper and swipe-to-delete) become two-line ruled rows **in the same function**. No flow, storage or API changes.
  - *(Spec refresh 3)* Not "using `buildFoodResultRow`", as first written: that's the review row for Describe, Snap a Meal and Recipe Finder (a stepper and "Save to My Foods", no delete, no expand). Logged rows have their own behaviour (swipe delete, macro expand), which `test-food-log-macro-expand.js` and `test-food-log-portions.js` pin.
- **Acceptance criteria:**
  1. The remaining-calorie figure equals `computeTargets(userProfile).cal` minus the logged sum for the seeded day (real `computeTargets`, `computeTodaysFoodTotals` and `renderFoodLog`).
  2. Every logged entry renders as exactly one `.food-log-item` row with two lines (name; calories and macros), and its expand and portion stepper still work (real clicks, as `test-food-log-macro-expand.js` does).
  3. BIZ-03's `#calHeroEstimate` line and BL-18's `#foodRecents` row are present and behave as their own tests say (asserted unconditionally).
  4. Tap parity: `test-tap-counts.js` gains "log a recent food" (one tap on a BL-18 chip adds one entry), and the count is ≤ the parent commit's.
  5. Existing food logging tests (search, barcode, repeat yesterday, portions, macro expand) pass, re-pinned only where they pin the old markup, with dated notes.
- **Test plan:** new `test-food-view-summary.js`, plus `test-tap-counts.js` extended. Sabotage: drop one entry from the sum, and criterion 1 must fail.
- **Files:** `index.html` (Log view markup 6280–6330 and its CSS; `renderCalHero` 38025; `updateBars` 38035; `renderFoodLog` 37931; `APP_VERSION` 7625; `WHATS_NEW` 7643), `sw.js`, `test-food-view-summary.js` (new), `test-tap-counts.js`. **Suites that pin this markup** (read, re-pin with dated notes where the layout changes on purpose): `test-nutrition-macro-bar-colors.js` (the bar colours), `test-visual-polish-audit-fixes.js` (66–146: the quick-add row and `#valCal`'s computed layout), `test-nutrition-default-open.js`, `test-log-2-0.js`, `test-food-log-macro-expand.js`, `test-food-log-portions.js`, `test-app-2-0.js:126–134` (quick actions are "glass tiles"; UX-03 will already have touched it), `test-list-row-enter-animation.js` (food rows' arrival animation), `test-placeholder-targets.js` (BIZ-03), `test-food-recents.js` (BL-18).
- **Summit note (summit 2026-11-07):** Keep BIZ-03's placeholder line and BL-18's recents row, each asserted in this item's test.
- **Alignment note (2026-11-07):** both are now asserted **unconditionally**, not "if present", because they merge before this item. Extra criterion: extend `test-tap-counts.js` (from UX-06a; if UX-06a hasn't shipped, this item creates it) with "log a recent food". The count is ≤ the parent commit's.
- **Tools:** TOOL-01's harness; `Skill: apple-hig`; `Skill: dataviz` for the macro row.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. Found: the old criterion 2 would have routed logged food through the review row (`buildFoodResultRow`), which has no delete or expand; the summary is bars plus a hero, not rings. The pinned-markup suites are listed. Scope unchanged.
- **Status:** done (v3.588, PR #164). Created test-tap-counts.js (log a recent food = 1 tap). The add buttons scroll in one row rather than wrap.

### UX-14: The unfolded screen: session and lift side by side
- **Why:** unfolded (904×678), Today already puts the lift's history on the right (`renders` of the incumbent). In the new world the left pane is the cover and session, and the right pane is the selected lift: its plate stack, e1RM line and last five sessions. Tapping a session row switches the right pane, with no navigation.
- **What exists (spec refresh 3):** most of this shipped in v3.499–v3.501. `isOpenPosture()` (28635) reads `OPEN_POSTURE_QUERY` (28634: ≥ 760 × 560 px, or two horizontal viewport segments) through `matchMedia`; opening an exercise calls `focusExerciseDetail` (28646), and `renderExerciseDetail` (31756) fills the right pane with `buildExerciseHistoryHtml` (31633): stats, last five sessions, the e1RM trend, cues. `test-open-screen-2-0.js` (115–145) covers it, and `test-duo-*.js` cover the layout. So there's no new container query and no 720 px breakpoint: that would fork the open-screen rule the app already uses everywhere.
- **Change (narrowed to what's missing):** the right pane, through `renderExerciseDetail`, gains UX-07's plate stack for the focused barbell lift and UX-10's `e1rmChartSvg` in place of the old sparkline (it's the same builder, so this comes almost for free after UX-10). The left column is the cover and session list as UX-06a left them. `OPEN_POSTURE_QUERY` and `isOpenPosture` are unchanged.
- **Acceptance criteria:**
  1. With `matchMedia` stubbed to match `OPEN_POSTURE_QUERY`, focusing an exercise (the real `focusExerciseDetail` → `renderExerciseDetail`) sets the pane's title to that exercise, and `e1rmChartSvg` is called exactly once per focus (stub-counted).
  2. For a barbell lift the pane holds one plate stack whose caption equals `platesPerSide` for the next set's load; for DB Curl, none.
  3. With `matchMedia` not matching, nothing renders in the pane (the existing v3.499 behaviour).
  4. `test-open-screen-2-0.js`, `test-foldable-tabletop.js` and the `test-duo-*.js` suites pass unchanged.
- **Test plan:** extend `test-open-screen-2-0.js` (it already drives `renderExerciseDetail` open and closed), plus TOOL-01's harness at 904×678 light and dark (`today-*-904`, already in the matrix). Sabotage: render the chart for the first exercise always, and criterion 1 must fail.
- **Files:** `index.html` (`renderExerciseDetail` 31756, `buildExerciseHistoryHtml` 31633, the pane markup at 6263, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-open-screen-2-0.js`.
- **Summit note (summit 2026-11-07):** Moved up to follow UX-10 (roadmap build 40): the owner uses a Duo daily, so the unfolded Today can't wait for Phase 4. For testability, drive the two panes from a `matchMedia` listener that sets a class, because jsdom can't evaluate container queries (summit §1.7).
- **Tools:** TOOL-01's harness at 904×678 (WebKit when installed); `Skill: dataviz`.
- **Spec refresh 3 (2026-11-09, against v3.528):** found that v3.499's open-screen pane already does the two-pane Today with the lift's history and e1RM trend, keyed to `OPEN_POSTURE_QUERY`. The item is narrowed to what's missing (the plate stack and the shared chart in that pane) and drops the new 720 px container query, which would have been a parallel layout system (CLAUDE.md, "Consolidate duplication"). The summit's "drive it from a `matchMedia` listener" is exactly what exists. The owner may want to know the Duo work is smaller than planned; no question needed.
- **Today audit note (2026-11-17):** at v3.599 the cover is in the right pane on the Duo (UX-06a made `#upNext` a direct child of `.posture-split`). UX-21 moves it to the head of the left pane first, so this item's "the left column is the cover and session list" holds when it builds.
- **Stale reference (2026-11-30, business-manager, from `design-vision.md` §10.2):** criterion 4 names `test-foldable-tabletop.js`, which no longer exists in the repo (it went with Gym mode). Read it as `test-foldable-hinge.js` plus every `test-duo-*.js`. The open posture's current work is UX-75 to UX-92 (the Screen readout was UX-74 until 2026-11-30, renumbered because the routine builder already had that id).
- **Status:** done (v3.622, PR #201). Pane leads with "Next set · N" and the loaded bar (plateStackInner, shared with the cover); refreshed on every renderUpNext exit and on cover steps. Flagged: a rest-day switch leaves the old pane visible (pre-existing).

### UX-15: Retire the legacy look's leftovers
- **Why:** after UX-03 to UX-14, unused rules remain: halo and glass tokens, `--cta-gradient-*`, the Geist Mono UI labels and the old pill styles. Dead CSS hides real behaviour (CLAUDE.md precedent).
- **Change:** delete only rules and tokens with zero matching elements across all views in all states. The gym mode literal shadow stays.
- **Acceptance criteria:**
  1. A jsdom sweep renders every view (and gym mode, the sheets and the rest state) and lists the selectors that match nothing. Every deleted rule is in that list, and no rule in that list remains.
  2. Playwright screenshots of all views, light and dark, are pixel-identical before and after.
- **Test plan:** new `test-dead-css-sweep.js`. Sabotage: delete a rule that does match (the rest timer's), and criterion 2 must fail.
- **Files:** `index.html` (CSS only), `sw.js`, the test.
- **Risk:** CSS that only applies in a rare state. The sweep must cover each state, and the PR lists which states it rendered.
- **Summit note (summit 2026-11-07):** Always last among the UX items. It includes `.confetti-piece` once UX-09 has replaced the toast (summit F9). The PR lists every state rendered; the pixel-identity criterion is Playwright PR evidence.
- **Tools:** TOOL-01's harness (its full state matrix is the sweep's state list).
- **Alignment note (2026-11-07):** runs after UX-17 if the owner approves that. Must ship before any Phase 5 step, so the retired confetti isn't a post-launch removal (business-manager B3).
- **Today audit note (2026-11-17):** UX-30 deletes the confetti and the 2.0 celebration look, and UX-19 to UX-29 retire Today's glass leftovers as they go, so this sweep finds less on Today. It still runs last.
- **Status:** done (v3.702, PR #301, merged 2026-11-30).
  - **Sweep (2026-11-30):** the harness's new `--css-coverage` over 106 states (default 33, --today 32 without `tday-firstrun`'s known timeout, --tabs 34, --store 7) left 527 of 1745 style rules unused in every state. Hover, focus and rare states account for those, so a rule goes only if the static check (`test-dead-css-sweep.js`) also finds no producer for it. Only `.notice` fails that check. The confetti and `--cta-gradient-*` were already gone.
  - **Removed:** `.notice` (off the notice rule's list); 10 unread tokens: `--aura`, `--glass-shadow`, `--surface2-rgb`, `--cta-glow`, `--elev-3`, `--focus-ring-glow`, `--glass-blur`, `--nav-glass-bg`, `--float-panel-fill`, `--index-glass-bg`.
  - **Kept on purpose:** UX-01's v2 scale tokens that nothing reads yet (`--fs-caption`/`meta`/`body`/`lead`/`head`/`figure-*`, `--dur-press`/`sheet`/`moment`, `--ease-in-out`/`drawer`). They're the design vocabulary, not the legacy look, and the test lists them by name.

### UX-16: The coach button moves into the header
- **Why:** the floating chat button (`#coachFab`, 7461; tuck 48616; drag and stored position 48644–48720) covers content on every view at 402 px (see the incumbent screenshots). In the new world it's a plain 44 pt icon button in the header, beside Settings (as `today.html`'s header draws it).
- **Change:** the button keeps its ID `coachFab` and its open handler (43944; it toggles `#coachFabModal` and focuses `#floatingChatInput`). Removed: the floating position CSS, `wireCoachFabTuck` (48616), `COACH_FAB_POSITION_KEY`, `clampCoachFabTop`, `applyCoachFabPosition`, `restoreCoachFabPosition` (48644–48690), `wireCoachFabDrag` (48690 onward) and the `coachFabJustDragged` check in the click handler (43945). The stored `coach-fab-position` key is ignored and removed once on load (one `window.storage` delete; no schema bump).
- **Acceptance criteria:**
  1. One click on the header button opens the coach exactly as the FAB did (the real handler: `#coachFabModal` gains `active`; a second click closes it).
  2. No element is `position: fixed` over the content area apart from the tab bar, the toast, the rest timer and sheets (a CSSOM check over the real markup, naming the allowed selectors).
  3. The button's CSSOM size is ≥ 44 × 44 px and it has an accessible name ("Ask your coach", as today).
  4. None of the removed functions or the key name appears in the real source (comments stripped).
  5. With `coach-fab-position` stored from an older version, load doesn't throw and the key is gone afterwards.
- **Test plan:** new `test-coach-header-button.js`. Sabotage: re-add the fixed position, and criterion 2 must fail.
- **Files:** `index.html` (the header markup, the `.coach-fab` CSS, 7461, 43944–43990, 48616–48720, `APP_VERSION` 7625, `WHATS_NEW` 7643), `sw.js`, `test-coach-header-button.js` (new). **Retire** `test-coach-fab-drag.js` (every case tests the drag this item removes; delete it with a note in the new suite naming it, the way removed features were handled in `test-plate-voice-removed.js`). **Re-pin with dated notes:** `test-tab-bar.js` (bottom-floating elements clear the bar; the FAB is no longer one), `test-side-safe-area-gutters.js`, `test-tap-target-hit-areas.js`, `test-today-fab-glow-color.js`, `test-today-no-glow.js`, `test-cta-blue-unification.js:58` (`.coach-fab` background; UX-03 may already have changed it), `test-css-mechanical-token-dedup.js`. Read and keep green: `test-my-supplements-tracker.js` and `test-glyphs.js` (they click `#coachFab` to open the chat; the ID stays), `test-today-emoji-free.js`, the code at 36076–36089 that opens the coach by clicking `#coachFab`.
- **Risk:** it drops a feature: the draggable button and its remembered side (owner accepted, D2).
- **Tools:** `Skill: apple-hig` (header controls); TOOL-01's harness.
- **Spec refresh 3 (2026-11-09, against v3.528):** lines re-grepped. The removal list is now explicit, a whole suite (`test-coach-fab-drag.js`) retires with the drag, and seven suites that pin the floating button are named for re-pinning. Criteria 3–5 added (target size, the removed code is really gone, an old stored position is cleaned up). Scope unchanged.
- **Status:** done (v3.586, PR #162, stacked on #161; moved up to slot 41a by the owner 2026-11-16). test-coach-fab-drag.js retired. Flagged: Search and Settings are 40 px circles beside the 44 px coach button; the mock draws all three as plain 44 px icon buttons (recommend UX-06a). The chat panel still opens at the bottom, above the keyboard.

### UX-17: Retire Gym mode once Today is the session
- **Why:** after UX-06 to UX-08, Today is gym mode: the next set huge, one tap, rest on the cover. Keeping both doubles the surface to maintain, and gym mode's tests guard a second implementation.
  - About 550 lines of `index.html` mention gym. There are around 270 `body.gym-mode` CSS rules (1118 to 6386), the JS from 33983 to 35380, and the markup at 6690 and 8020–8046.
  - 50 test files touch gym mode, 7 of them gym-only.
  - Every audit and unify item (UX-38 onward) has had to carve gym mode out with `body:not(.gym-mode)`.
- **Owner's confirmation of tap parity on device (2026-11-24):** "All as recommended and I think we can get rid of gym mode, the new set up does very well" (relayed by the coordinator from the owner's session). Recorded as the on-device tap-parity verdict this item waited for.
- **Gates, checked 2026-11-24 against `origin/Branch-1` 67e4c0f:**
  - **Tap parity on the owner's phone:** met (above).
  - **`test-tap-counts.js`:** exists and passes (6 of 6).
    - One of its cases, "UX-23: entering Gym mode from the Then head takes one tap on #gymEnterBtn", tests the entry point this item removes. So "passes unchanged" can't hold literally.
    - That case retires with a dated note, and the five tap-parity cases (log the ready set, log a recent food, UX-20, UX-25, UX-28) must pass unchanged.
  - **14 days after UX-06a's merge: waived by the owner.** UX-06a merged on 2026-11-17 (PR #171), so the wait would have run to 2026-12-01. Owner, 2026-11-24: "Skip the wait". UX-17a to UX-17c are buildable now.
- **What Gym mode does that Today doesn't (audit, 2026-11-24, v3.646):**

| Gym mode feature | Where | Decision |
|---|---|---|
| The next set big, logged in one tap (the dock's Log button, `#gymLogBtn` 8030, `refreshGymLogBtn` 34835) | dock | **Already on Today:** the cover's Log set (`#upNextLog`, 6630), with tap parity in `test-tap-counts.js`. |
| One exercise open, following the next set (34846, 31419) | list | **Already on Today:** the cover always shows the next set; the Then list stays a list. Dropped from the list. |
| Big set chips (56 px) | `body.gym-mode .set-chip` | **Already on Today:** the cover's numeral and its 56 px Log; list chips stay at 44 pt. |
| Rest on screen (the bigger rest pill, 34 px time, 6311) | rest pill | **Already on Today:** the rest takeover on the cover (UX-08), plus the floating pill scrolled away (UX-61). |
| **Warm-up chips, logged first by the Log button (`pendingWarmupChip` 34879; `.warmup-chips` 5530–5543, hidden outside gym mode)** | open exercise | **Moves to Today (UX-17a):** the warm-up chips show in Today's open exercise, in the ink, tappable as in gym mode. The cover keeps logging the working set. Settings' "Build the ramp in as sets I can log" stays for people who want warm-ups logged on the cover. |
| **The session clock (`gymElapsedMs` 34051, `gym-session` storage 34085)** and the minutes it gives the finish sheet and bib (`sessionShareStats`, 32523) | dock | **Dropped; the minutes are kept** by the existing fallback (below). |
| Progress "3/7 exercises" (`refreshGymDock` 34116) | dock | **Dropped:** the cover's "Set n of m" and the Then list's ticks say it. |
| Screen wake lock on entry (`noteWorkoutActivity` in `enterGymMode`) | entry | **Already on Today:** the same call runs on every logged set (the set-save path, 36199–36216). "Keep the screen awake" in Settings is untouched. |
| "Same as Last Time" (`.same-as-last-btn`) | exercise | **Already on Today:** the same button in every open exercise. |
| The finish sequence (`finishGymWorkout` 35215, 32277) | completion | **Already on Today:** the finish sheet (UX-09) opens on the completing set. |
| The "Switch to gym mode?" offer (`#gymOffer` 8038, `maybeOfferGymMode` 35324) and the auto-enter preference (`gym-auto`, 34014) | after a first set | **Dropped:** there is nothing to switch to. |
| Entering from Today's Then head (`#gymEnterBtn`, 6690) | Today | **Dropped.** |
| `?view=gym` launch alias (44926–44976) | URL | **Kept as an alias of Today:** an old bookmark or shortcut opens Today, never a blank screen. |
| Weekly recap held while in gym mode (`recapMayOpen`, 50949) | recap | **Dropped** with the mode. Today's own rule (not over an overlay, only on Today) stands. |
| Duo: gym's own split, short-landscape rail, tap-to-switch (6195–6386; `test-duo-gym-*`) | 904 | **Already on Today:** UX-14 and UX-21's unfolded Today. Dropped. |
| Escape leaves gym mode (35368) | keyboard | **Dropped** with the mode. Escape still closes overlays. |

  - **The session minutes:**
    - Without the clock, `sessionShareStats` already falls back to the logged-time window: the first to the last logged set today (`getWorkoutTimeWindow`). That is what every session not run in gym mode already shows (the fixture's finish sheet says 14 minutes from it).
    - So the finish sheet and the bib keep a duration.
    - It can read a few minutes shorter than the gym clock did: no time before the first set or after the last.
    - Stored history is unaffected: minutes are computed when shown, never stored.
- **Change (three versions, so each can be reverted alone):**
  - **UX-17a: warm-up chips on Today.**
    - `.warmup-chips` (5530) shows in Today's open exercise (`.exercise-block.open > .warmup-chips`), in the ink.
    - Tapping a chip marks the step done with the same undo it has in gym mode: `showUndoToast("Logged warm-up …")`, the same handler as 34886–34900, reused rather than copied.
    - The cover's Log keeps logging the working set.
    - Gym mode still exists in this version.
  - **UX-17b: Gym mode goes.**
    - **Removed:** `#gymEnterBtn` (6690); the dock (`#gymDock`, 8020–8037); the offer (`#gymOffer`, 8038–8046); and `enterGymMode`, `exitGymMode`, `finishGymWorkout`, `restoreGymMode`, `loadGymPrefs`, `maybeOfferGymMode`, `answerGymOffer`, `wireGymMode`, the clock functions and `refreshGymLogBtn`'s gym branches (33983–35380).
    - **Removed at their call sites (53430, 53513, 53569, 36216):** the calls to `loadGymPrefs`, `restoreGymMode`, `wireGymMode` and `maybeOfferGymMode`.
    - **The other branches** at 31419, 32277, 32523 and 50949 lose their `gymModeActive` arms.
    - **`?view=gym`** resolves to Today with no flag (`pendingGymMode` goes).
    - **Stored preferences:** `gym-auto` and `gym-session` are no longer read. They are small namespaced keys that nothing reads, so leaving them is safe: no schema change, no `runMigrations` step, and a backup that carries them restores without error.
    - **What's New:** "Gym mode is gone. Today does its job now: your next set, big, with one tap to log it and the rest timer on the cover. Warm-ups are in each exercise."
    - **The harness, in the same PR (it can't shoot `gym-*` once the mode is gone; its wait for `body.gym-mode` would time out):**
      - `tools/visual/harness.js` drops `gym-*-402`, `gym-dark-402-rm`, `tday-gym-*` and the store frame `store-gym`.
      - The store frame needs a marketing call: re-shoot frame 2 as Today's cover instead. Flagged to the owner (below). **Owner, 2026-11-25: "yes new screenshot is fine"** (`store-cover`, shipped in v3.653).
  - **UX-17c: gym-only CSS goes.**
    - Every `body.gym-mode`, `.gym-*`, `gym-leaving` and `gym-finishing` rule and keyframe is removed (1118–6386), including `body.gym-mode .exercise-block.open` (5260), the hand-tuned literal `box-shadow`.
    - That literal's protection in `CLAUDE.md` ("Known fragile areas", the `--rim` bullet) exists only because Gym mode exists, so it becomes obsolete. **UX-17c edits CLAUDE.md** (owner, 2026-11-24: "yes to instructions update"): keep the bullet's first sentence (the `--rim` cycle fix) and replace the Gym mode literal's explanation with one dated line saying the literal and Gym mode were removed in UX-17c. Nothing else in CLAUDE.md changes.
    - CSS only, so the harness proves it: every remaining state is pixel-identical to UX-17b's.
- **Acceptance criteria:**
  1. (a) Real `renderWorkout` in jsdom: Bench's open block shows `.warmup-chips` outside gym mode.
     - A click on the first ready chip marks it `is-done` and calls the real `showUndoToast` with "Logged warm-up …".
     - Undo restores it.
     - The cover's Log still logs the working set (`test-tap-counts.js` "log the ready set" unchanged).
  2. (b) The rendered Today, Settings and body markup contain no `#gymEnterBtn`, `#gymDock`, `#gymOffer` or `.gym-enter-btn` (DOM count 0), and no script references `enterGymMode` (count real call sites, not comments).
  3. (b) Boot with `gym-session` = a live session dated today and `gym-auto` = `'1'`: boot completes (`BOOT_MARKS.initEnd`) without error, `body` has no `gym-mode` class, Today renders its cover, and logging a set shows no offer.
  4. (b) `?view=gym` opens Today, and `active-view` is stored as `today`.
  5. (b) `sessionShareStats` on the fixture's session gives MIN from the logged-time window, a value > 0, with no gym clock.
  6. (b) `test-tap-counts.js`: the five parity cases pass unchanged; the gym-entry case is retired with a dated note.
  7. (c) No CSS rule's selector contains `gym-mode`, `gym-leaving`, `gym-finishing`, `.gym-dock`, `.gym-offer` or `.gym-enter` (CSSOM count 0). The harness reports every state identical to UX-17b's.
- **Tests:**
  - Retired with dated notes: `test-gym-mode-audit-fixes.js`, `test-gym-offer-tab-leak.js`, `test-gym-set-chips.js`, `test-duo-gym-mode-open-split.js`, `test-duo-gym-short-landscape.js` and `test-duo-gym-tap-to-switch.js`.
  - `test-gym-warmup-chips.js` moves to Today's chips in UX-17a.
  - The other 43 suites that mention gym mode lose only their gym cases or exemptions, each with a dated note. They are listed in the PR by grep: `grep -l "gym-mode\|gymModeActive\|enterGymMode\|gymEnterBtn" test-*.js`.
  - Sabotage:
    - (a) hide `.warmup-chips` again, and criterion 1 fails.
    - (b) restore the `restoreGymMode()` call, and criterion 3 fails.
    - (c) restore one `body.gym-mode` rule, and criterion 7 fails.
- **Files:** `index.html` (above, plus `APP_VERSION` 8553 and `WHATS_NEW` 8577 in each version), `sw.js`, the tests, and `tools/visual/harness.js` (in UX-17b's PR) plus its README.
- **Risk:** medium. It's the largest removal in the app's history, in three steps each with its own revert. No stored data changes.
- **Alignment note (2026-11-07):** waits for **tap parity** (market-researcher): Today must log the ready set in no more taps than Gym mode, confirmed in `test-tap-counts.js` and on the owner's phone. It must **ship or be dropped before any Phase 5 public step**, so retiring Gym mode never lands as a post-launch take-away (business-manager B3).
- **Re-slotted (2026-11-24):** UX-17a to UX-17c move to roadmap 80s–80u, ahead of the tab audit, so no audit or unify item has to style or carve out Gym mode.
  - If an audit item is built while UX-17b hasn't merged (the 14-day gate), it keeps its `body:not(.gym-mode)` scoping so gym mode stays untouched.
  - Once UX-17b has merged, the scoping is unnecessary and is written without it.
- **Placement note (2026-11-24):** the owner asked whether the warm-up ramp belongs on Today's cover. UX-62 (needs-owner) would add a slim cover line on top of UX-17a's chips, reusing their handlers. UX-17a's logic stands. UX-17b (v3.653) removed `pendingWarmupChip` with the dock, so UX-62 re-adds it as a pure helper.
- **Status:** UX-17a done (v3.652, PR #247, 2026-11-24); UX-17b done (v3.653, PR #249, 2026-11-24); UX-17c done (v3.654, PR #251, 2026-11-24; `body:not(.gym-mode)` became `:root body`, keeping specificity; computed-style diff 0). Ready now: the owner waived the 14-day wait on 2026-11-24 ("Skip the wait") and approved UX-17c's CLAUDE.md edit ("yes to instructions update"). Tap parity was confirmed on device by the owner (2026-11-24, quoted above). Owner yes 2026-11-07, D2. It ships before any Phase 5 public step. *Original question:* "Once the new Today ships and matches Gym mode's tap counts, remove the separate Gym mode?"

### UX-18: Launch animation, from bar to Sash
- **Why:** the owner, 2026-11-17: "start off like one side of the weight plates on an Olympic weight bar floating into the frame, then turn to an angle and then have the lines extend to the opposite corners of the screen before entering the app, 1-2 second little animation. The logo is great, now let's connect the vision." He refined it the same day: "Just make it smooth then have it open to the screen, like Netflix does with their opening animation." Today's launch (v3.516) only builds the icon in a 112 px tile. This one tells where the mark comes from: a loaded bar end (Option A, "Sleeve", `tools/design/icon/option-a.svg`) turns, and its plates become the Sash (`icon.svg`). It is seen once per cold launch, so it is the delight-budget tier (`design-vision.md` §3.8, "Rare"). The open is a push into the mark, not a copy of anyone's animation, logo or sound.
- **Prototype:** `tools/design/launch/prototype.html` (Replay, and Replay at quarter speed). Frames come from `node tools/design/launch/render.js` (needs Playwright's Chromium): `frames.png` (402×874, dark and light, 14 frames, 7 of them around the open), `frames-duo.png` (904×678), `frames-reduced.png` (Reduce Motion) and `frames-contrast.png` (Increase Contrast).
- **Change (the prototype is the spec; port its CSS and structure as they are):**
  - **Choreography.** One continuous gesture: every beat overlaps the next, and all of them use the launch's own ease-out, `cubic-bezier(.33,1,.68,1)`, so nothing stops between beats.

    | Beat | Element | Starts | Duration | Motion |
    | --- | --- | --- | --- | --- |
    | Float | `.launch-float` | 0 ms | 640 ms | `translate(-50vw - 420u, 60u)` to none: the sleeve enters from the left, outer (5 kg) plate first, with the bar trailing off-frame |
    | Turn | `.launch-rig` | 280 ms | 600 ms | `rotate(-4deg)` to `rotate(60deg)`: the plates' long edges come onto the Sash's -30° line, 25 kg at the top as in the icon |
    | Steel out | `.steel` ×4 (bar, inner collar, sleeve, outer lockjaw) | 640 ms | 320 ms | opacity 1 to 0 |
    | Extend | `.band` ×5 | 640 ms | 520 ms | each band is drawn at its final size (84u × 4400u) and starts scaled down to its plate (`--sx` plate thickness / 84, `--sy` plate height / 4400, `--x0` the plate's place on the sleeve). It runs out past both screen edges and re-spaces to the icon's 102u pitch (`--x1`). |
    | Open | `.launch-cam`, `.door-a`/`.side-a`, `.door-b`/`.side-b` | `is-open`: at 900 ms *and* page load, or on a tap, or at the 4 s cap | 700 ms, `cubic-bezier(.6,.06,.35,1)` | the camera pushes in on the gap under the yellow band (`scale(1)` to `scale(2)`, origin `25.5u 44.2u`). The screen splits along that gap: the ground is two halves (`.door-a`, `.door-b`), and each half, with its bands, parts along the Sash's normal (±760u) and sweeps off-screen, so the app opens out of the mark. The cam fades over its last 150 ms as a safety net only. |
    | Removal | `#launch` | open + 750 ms | | removed from the DOM, as today |

    On a cold launch whose page has already loaded: the Sash is formed by about 1.1 s, the app is fully revealed by about 1.35 s, and the layer is gone by about 1.65 s. A slow load holds on the finished Sash (still) until `load`, then opens. That is the only place it rests, and it is better than opening onto an unrendered app.
  - **Sizes** are in `--u: calc(min(100vw, 60vh) / 1100)`, one unit of the 1024 icon master (0.365 px on a 402 px phone, 0.37 px on the 904×678 Duo). On the Duo the -30° bands run almost exactly corner to corner. On a portrait phone they leave through the side edges, near the lower-left and upper-right corners, because the icon's angle is kept (see the owner option).
  - **Structure** (all `aria-hidden`; divs with flat backgrounds, not SVG, so every layer is a plain composited rectangle): `#launch.launch > .launch-cam > .launch-float > .launch-rig > [.door-a, .door-b, .steel-bar, .steel-collar, .steel-sleeve, .side-a > (.strap-a, .b25, .b20, .b15), .side-b > (.strap-b, .b10, .b5), .steel-lockjaw > (.jaw-tab, .jaw-body)]`. The bands' fills are the five spot inks; UX-01's criterion 4 holds them equal to `icon.svg`'s literal fills.
  - **Transform and opacity only.** Every `@keyframes launch*` sets only `transform` or `opacity`, and every animated element has `will-change`. Float and turn overlap, so they sit on two nested boxes, each animating its own `transform` (no individual `translate`/`rotate` properties). The bands are scaled *down* from their final size, never up, so their edges stay crisp. Each band's corner radius is pre-divided by its starting scale, so the plates read round.
  - **Ground.** `.launch{background:var(--ground)}` stays (UX-03, criterion 6), and `.launch.is-open{background:transparent; pointer-events:none}` lets the doors (also `var(--ground)`) reveal the app. That background swap is one step at the start of the open, not an animated paint.
  - **Outer collar: a lockjaw** *(owner, 2026-11-17: mid-turn the sleeve tip points down, so the plates must look locked on; the spring clip tried first read as stray hairlines at phone size, so he asked for a lockjaw. He confirms the choice from `tools/design/launch/frames-collar-compare.png`, which shows none / spring clip / lockjaw)*. A Lock-Jaw-style block clamp seen from the side, to scale with the sleeve (60u is a 50 mm sleeve, so 1.2u per mm):
    - one solid barrel, `.jaw-body`, 48u × 136u (about 40 × 113 mm), 12u past the 5 kg plate;
    - one lever tab, `.jaw-tab`, 26u × 36u, on the barrel's top edge;
    - no thin wires.

    Both parts are `--steel`, like the inner collar and bar, and each is cut from the sleeve and from the other by a 5u `#0C0C0D` rim (the dark ground and the light tile alike). On a 402 px phone the barrel is about 18 × 50 px. It is a `.steel` wrapper (`.steel-lockjaw`), so it fades with the steel at 640–960 ms; its children are static. It sits after both sides in the rig, so in light it shows on the ink tile. The prototype keeps the spring clip and a no-collar version behind `?collar=none|spring|lockjaw` (lockjaw by default). The app ships only the lockjaw.
  - **Light and Increase Contrast.** The 5 kg ink (`#E6E6E2`) is about 1.1:1 on chalk, and worse on Increase Contrast's `#FFFFFF`. So in light the sleeve rides on the icon's ink tile (`.strap-a`/`.strap-b`: a 528×680u rounded tile behind the plates), as the header mark does, and the tile stretches with the bands into an ink strap across the screen. In dark the strap is `display:none` (it would be ground on ground). Increase Contrast keeps today's `.launch` ground branches.
  - **Reduce Motion.** No movement: `.launch-float`/`.launch-rig`/`.band`/`.strap` show their end state with `animation:none`, the steel isn't drawn, and the open is a 200 ms opacity cross-fade of the whole layer (no push, no doors), at 250 ms and page load, as today.
  - **Script.** The same IIFE: once per session (`sessionStorage` `launch-played`), a reload skips it, `pointerdown` opens at once, and `setTimeout(open, 4000)` is the cap. Only the class (`is-open` for `is-out`) and the timings change: `minMs` 900 (250 reduced) and the removal delay 750 (220 reduced).
- **Acceptance criteria** (all in `test-launch.js`, on the real markup, CSS and script, through its existing `boot()` harness):
  1. **Structure:** the launch is still the first thing in `<body>` and `aria-hidden="true"`. Querying the real markup gives exactly this tree: one `.launch-cam` > `.launch-float` > `.launch-rig`; in the rig, two `.door`, four `.steel` (the last is `.steel-lockjaw`, after both sides, holding `.jaw-tab` and `.jaw-body`) and two `.side`; `.side-a` holds `.b25 .b20 .b15` and `.side-b` holds `.b10 .b5`, in that order. Anchor: 5 `.band` elements in total.
  2. **Geometry (CSSOM):** every band's final transform (`launchExtend`'s `to`) is `scale(1, 1)` at its `--x1`, and the five `--x1` values are `-204 -102 0 102 204` (the icon's pitch). The `--x0`, `--sx` and `--sy` values equal `option-a.svg`'s plate centres, minus 512, and its plate widths / 84 and heights / 4400, read from the real file. The turn's `to` is `rotate(60deg)`. The outer lockjaw sits past the 5 kg plate: `.jaw-body`'s left edge is greater than the 5 kg plate's outer edge (option-a.svg's `x + width` − 512 = 228u) and its right edge is less than the sleeve tip (348u). It is taller than the sleeve (60u) but shorter than the inner collar (220u), and at least 40u wide, so it reads as a block, not a wire. `.jaw-tab` touches the barrel's top edge, and no lockjaw child is narrower than 20u. `.steel-lockjaw` carries `launchSteelOut` like the other steel, and its children have no animation of their own. *(Lockjaw pending the owner's confirmation from the comparison strip.)*
  3. **Composited only (CSSOM):** every `@keyframes launch*` rule's declarations are a subset of `{transform, opacity}`; no launch rule transitions or animates any other property; no `stroke-dash`, `filter`, `clip-path` or `width`/`height` in any launch keyframe; every element with a launch animation has `will-change`. Sabotage: animate the bands' `height` instead of `scale`, and this criterion must fail.
  4. **Timings (CSSOM plus script):** every pre-open animation (`delay + duration`) ends by 1.2 s; the open's animations end by 0.75 s; script `minMs` is 900, the removal is 750 ms after `is-open`, and `setTimeout(open, 4000)` is the only cap (real call count 1, comments stripped). The worst case (a cap open at 4 s) is removed by 4.75 s, and a normal launch by 0.9 s + 0.75 s. No easing control point is above 1 (no overshoot).
  5. **Reduce Motion (CSSOM plus `boot({reduce:true})`):** under `prefers-reduced-motion: reduce`, the float, rig, bands and strap have `animation:none` and their end-state transforms, the steel has `display:none`, `.launch.is-open` animates only `opacity`, and the cam and doors have no open animation. The real script adds `is-open` by about 250 ms and removes the layer by about 500 ms.
  6. **Tap skips (`boot()`):** a `pointerdown` adds `is-open` at once, and the layer is gone from the DOM 800 ms later.
  7. **Once per session (`boot({played:true})`):** the launch is removed at once and never plays; a cold `boot()` sets `launch-played` to `1`.
  8. **Light and contrast (CSSOM):** the strap exists only inside `prefers-color-scheme: light`; `.launch{background:var(--ground)}` and the two `prefers-contrast: more` branches are unchanged (UX-03, criterion 6, still passes unmodified).
- **Visual check (Playwright Chromium, then WebKit once D10 allows it):** port `tools/design/launch/render.js`'s stepping to the real `index.html` (pause every animation, then set `currentTime`; the open's are offset by the `is-open` time). Render 402×874 and 904×678, dark and light, Reduce Motion and Increase Contrast, and compare against the prototype's strips: the sleeve enters, the turn lands on -30°, the bands leave both edges, and the app is fully revealed by 1.35 s. Attach the strips to the PR.
- **Test plan:** rewrite `test-launch.js`'s structure, geometry and CSS tests to criteria 1–5 and 8, with a dated note ("2026-11-xx, UX-18: the bar-to-Sash launch replaces v3.516's six layers"), and keep its harness and its tap, reload and cap tests (criteria 6–7), with only their waits re-timed. Sabotage, each run and reverted: (a) animate a band's `height`, and criterion 3 fails; (b) drop `will-change` from `.band`, and criterion 3 fails; (c) set `minMs` to 2500, and criterion 4 fails; (d) remove `animation:none` from the Reduce Motion `.band` rule, and criterion 5 fails.
- **Files:** `index.html` (the launch CSS at 5451–5486, the markup and comment at 5804–5822, the script at 5824–5845, `APP_VERSION` 7785, `WHATS_NEW` 7806 with a "New launch" entry), `sw.js` (`VERSION`), `test-launch.js`. **Re-pins:**
  - `test-launch.js`: it pins v3.516's six SVG layers (`tile`, `b25` … `b5`), the `<svg … viewBox="0 0 1024 1024">` markup regex, the single `launchSettle` keyframe, the 70 ms stagger, the 1.35 s hold, `is-out`, and the 600 ms removal. Every one of these changes deliberately, each with a dated note.
  - `test-design-tokens-v2.js` criterion 4 (lines 102–110): it reads the five launch fills from `svg.launch-b25` … `svg.launch-b5`. Re-point it to the bands' computed `background-color` (or their CSS fills), still held equal to the five target spot inks. Criterion 6 (144–148) must pass **unchanged**.
  - Read and keep green: `test-first-launch.js` and `test-boot-performance.js` (the launch sits before the app's script; no new work runs before it).
- **Risk:** visual only, on one screen seen for under 2 s, with no data and no behaviour touched beyond the launch IIFE's timings. Performance: 16 composited layers in dark and 18 in light, counting `.launch-cam`, `.launch-float`, `.launch-rig`, 2 full-screen doors, 4 steel, 2 sides, 5 bands, and the 2 light-only strap halves for under 2 s while the app's script parses. The prototype holds 60 fps in Chromium, but the iPhone Duo is unverified. If WebKit drops frames, the first fallback is to drop `.launch-cam`'s push (doors only), which is one rule. It doesn't change stored data, drop a feature or add an asset. `sessionStorage` `launch-played` is the existing key.
- **Tools:** `Skill: animate`, `choreograph` and `animation-performance` (the prototype was built to them: composite-only properties, CSS animations that run off the main thread during load, nested transforms instead of a parent CSS variable driving children, end-state Reduce Motion), and `review-animations` on the PR. TOOL-01's harness.
- **Owner options (non-blocking; defaults in bold):**
  - (a) **Keep the icon's -30°** (the end frame is the Sash, full bleed; it reaches the corners on the Duo, and near them on a phone), or (b) turn the bands to the screen's own diagonal (about -65° on a portrait phone), so they run literally corner to corner, at the cost of the end frame no longer being the icon's angle.
  - **Light: the sleeve on the icon's ink tile** (as above), or a light-only hairline on the 5 kg plate instead.
- **Status:** done (v3.591, PR #168). Lockjaw only; Chromium frames attached in the session; WebKit and the iPhone not checked.

### Today coherence audit (design-engineer, 2026-11-17, against v3.599)

The owner, on live v3.599: Today "looks hodgepodge right now, stuck between old and new". The cover work shipped (UX-06a/06b, UX-07, UX-08, UX-09a/09b, UX-18), but everything around it is still the glass/2.0 Today. This audit shot Today top to bottom, and every state, with the harness's new opt-in **`--today` mode** (`node tools/visual/harness.js --today [--base <rev>]`; README "Today audit mode"). It never changes the default matrix. State ids below (`tday-*`) are that mode's, and every item's PR attaches its `--today` contact sheet **against the parent commit** as well as the default sheet. The baseline was green: `check.sh` passed and 246/246 suites passed.

**What the audit found** (reference: the `tday-*` state where it shows; mock-ups `tools/design/today.html`, `today-yellow.html`; `design-vision.md` §3–§6; `design-directions.md` §5):

| # | Region | Element still in the old look, or against the vision | Where it shows | Fixed by |
|---|---|---|---|---|
| A1 | Cover | Dark red cover is `#FF453A` with **black** text (`--spot-red` still aliases `--plate-red`; the cover takes `--block-on-red` = `#0C0C0D`). The mock-up is `#D42F25` with white (4.96:1). Plates and discs are the bright 2.0 green/yellow, not `#1E9E4A`/`#F2C200`. Light red is `#D70015`, not `#D42F25`. The PR flood repeats it. | `tday-dark-402`, `tday-finish-dark-402`, `tday-daysheet-dark-402` | UX-19 |
| A2 | Chrome | The large title "Today", the profile eyebrow "Jordan · Lean Bulk program", the sub "5'11" · 184 lb · lean bulk", the yellow "8 wk" streak pill and the "‹ Today ›" date card stack 229 px of chrome above the cover. The mock starts the cover at the top: program line and icons on the field. | `tday-dark-402`, `tday-light-402` | UX-20 |
| A3 | Chrome | Search, coach and Settings are 40–44 px filled circles with a border; the mock draws plain 44 pt icons in the cover's ink. | `tday-dark-402` | UX-20 |
| A4 | Chrome | Backdating: the date card glows yellow and the yellow "Today" pill (`#todayFab`) floats over the cover's chips. | `tday-backdated-dark-402` | UX-20 |
| A5 | Chrome | Light mode: the status scrim draws a grey band over the top edge. | `tday-light-402` | UX-20 |
| A6 | Cover | The bar sits under Log (UX-07's recorded deviation, forced by the chrome above). The mock draws it above Log. The week line closes the cover instead of heading it. | `tday-dark-402` | UX-20 |
| A7 | Unfolded | At 904×678 the cover is in the **right** pane, under the Bench history card (UX-06a placed `#upNext` as a direct child of `.posture-split`, which sends it to column 2). The left pane opens on the old workout card. | `tday-dark-904`, `tday-right-dark-904` | UX-21 |
| A8 | Cover | "182.5" wraps "×6" onto a second line at 150 px. Geist Mono (retired from the UI, vision §3.3) is still on the cover's steppers and fields, the finish sheet's "Next time" loads, the duration line and every set chip. | `tday-backdated-dark-402`, `tday-rest-dark-402`, `tday-finish-dark-402` | UX-22 |
| A9 | Below | `#workoutCard` is a 28 px-radius card holding a **second** day hero: a glowing 3D plate disc with a pictogram, "Day 1", and "Upper · Strength" in gradient text (`background-clip:text`, fading to red). It repeats the cover's headline. | `tday-dark-402` (y≈1060) | UX-23 |
| A10 | Below | Phase pill, mono "~94 min (week 4 · +2 set · +1 exercise)", "Full session" and "Gym mode" pills (Gym mode with a blue border). | `tday-dark-402` | UX-23 |
| A11 | Below | Exercise rows: checkbox + pictogram tile + blue swap glyph + blue chevron + a right-aligned two-line prescription; chips are 2.0 (green-tinted done, blue-filled ready with "=", mono figures). The mock's "Then" is a ruled list in the world's ink. | `tday-dark-402` (y≈1150–2400) | UX-23 |
| A12 | Below | The open exercise: a glass panel with a second "Log set" logger, a blue "Same as Last Time" pill, pill History/Edit buttons. "+ Add custom exercise" and "Adapt…" are 20 px-radius pills; the "Balance insight" and standout banner are blue-tinted boxes; Getting Started is a card. | `tday-dark-402` (y≈2400–2700), `tday-firstrun-dark-402` | UX-24 |
| A13 | Below | The sticky day header (scrolled, and at 904) is a raised bar with a glowing red dot, "Day 1 — Upper · Strength"; the vision pins "Set 2 of 4 · Bench Press". | `tday-left-dark-904` | UX-24 |
| A14 | Rest day | The cover says "Rest day"; below it a second card repeats "Full Rest" with a moon disc, a session-length select and a **Gym mode** button on a rest day, then the day's note and "Mark today's rest day as done". | `tday-restday-dark-402` | UX-25 |
| A15 | Day sheet | Seven glossy 3D discs with pictograms, inner highlight and drop shadow; blue "Done"; a pill "Reorder days". The vision's grammar is flat plate blocks. | `tday-daysheet-dark-402` | UX-26 |
| A16 | Priorities | A card between the cover and the session; the vision puts it under the session, as one line. | `tday-dark-402` (y≈850) | UX-27 |
| A17 | Below | Training Style (the program picker and overview) and Keep In Mind are cards at the foot of Today; the vision moves them to More/Settings and Progress. Keep In Mind on a lean bulk says "protects muscle in the deficit" and "recomp" (copy, flagged, not in scope). | `tday-dark-402` (y≈2750–3600) | UX-28 |
| A18 | Rest | The 2.0 floating rest pill (blue ring, blue glow, "+15s ✕") sits over the cover while the cover already shows the rest. | `tday-rest-dark-402` | UX-29 |
| A19 | Moments | The streak milestone is the old yellow-bordered modal with a gold glow, a spring "pop", 42 confetti pieces and a yellow Share. It opens centred over the cover, takes pointer events for 5 s and covers the Log button. Mid-session PRs use the same modal ("New PR!", trophy, confetti). | `tday-milestone-dark-402`, `tday-milestone-light-402` | UX-30 |
| A20 | Gym mode | The entry point is the blue-bordered pill in A10 (UX-23 restyles it). Gym mode itself is the full 2.0 glass look (blue glows, mono, glass tiles). UX-03 left it out of scope and UX-17 decides its future. | `tday-gym-dark-402` | UX-23 (entry); owner question |
| A21 | Finish | The Done button is a white pill with a blue focus ring at rest; the "Done" link in the sheet head is iOS blue. The flood is the A1 red. | `tday-finish-dark-402` | UX-19, UX-22 |

**Where the things the owner relies on go** (nothing is dropped):
- **Streak:** from the yellow pill under the title into the cover's program line as plain text ("8-week streak"), with the same element (`#streakBadge`), the same `aria-label` and the same hide-at-zero rule (UX-20). The milestone becomes a flat moment above the tab bar that never covers Log, and it keeps Share (UX-30).
- **Day navigation:** the date bar's three controls (`#logDatePrev`, `#logDateLabelBtn` → calendar, `#logDateNext`, and `#logDateToday` when backdating) keep their IDs, handlers and one-tap counts. They become the first row on the cover, in the cover's ink, beside the icons (UX-20). Food keeps its date card. The day picker stays the headline (UX-06b).
- **Profile summary:** the one-line profile ("5'11" · 184 lb · lean bulk") leaves Today. It is already the Profile card's summary (`#profileSummary`, "Jordan · 5'11" · 184 lb · Lean Bulk"), which UX-20 makes the first row of Settings, one tap from the cover's Settings icon. The name-and-goal eyebrow (`#headerEyebrow`) still heads Food, Progress and History. A first-run person still sees "Set up your profile" (Getting Started, and the unfinished profile card's top slot).
- **Program picker and Keep In Mind:** move, they don't go (UX-28; non-blocking owner option there).

**Build order** (roadmap slots 50a–50l, ahead of MKT-16): UX-19 → UX-20 → UX-21 → UX-22 → UX-23 → UX-24 → UX-25 → UX-26 → UX-27 → UX-28 → UX-29 → UX-30. Each is one version and leaves Today coherent at its own step: tokens first, then top to bottom.

**Rules for UX-19 to UX-30**, on top of the UX rules above:
- **Harness evidence:** `node tools/visual/harness.js --today --base <parent>` and the default `--base <parent>`; both contact sheets in the PR. Each item names the `tday-*` states that must change and the ones that must stay identical. A state outside an item's list that changes is a finding to explain in the PR, not a pass.
- **Tap parity:** `test-tap-counts.js` keeps passing unchanged ("log the ready set" = 1, "log a recent food" = 1). Items that move a control add its count to that suite with the parent commit's count as the ceiling.
- **IDs:** every element ID named below keeps its ID when it moves (tests and code read them).
- **CSSOM checks** parse the real `<style>` with jsdom (as `test-light-mode.js` and `test-today-cover.js` do). "No glass" means no `backdrop-filter`, no `background-clip:text`, no `box-shadow` with a blur over 0 except on floating sheets and the toast (vision §3.4), and no `--glass-*` or `--cta-gradient-*` token.

### UX-19: The spot inks reach their targets
- **Why:** A1. UX-01 recorded the targets (`#D42F25`, `#2C5BD8`, `#F2C200`, `#1E9E4A`, `#E6E6E2`, off `#3A3A3D`) and warned "switch the spot inks to their targets before any screen uses an on/spot pair". Only blue moved (UX-03). So the dark cover is the bright 2.0 red, and white fails on it (3.41:1). UX-06a worked round that with black text (`--block-on-red`). The approved mock-up is `#D42F25` with white (4.96:1). The plates on the bar, the day discs, History's blocks and the PR flood all read the same tokens, so one token change fixes them together.
- **Change:**
  - In the dark `:root` (`index.html` 125–131) and the light rule (421–426), point `--spot-red`, `--spot-yellow`, `--spot-green`, `--spot-white` and `--spot-off` at their recorded target hexes instead of `var(--plate-*)`. `--plate-*` (the accent tokens, about 190 uses) **don't move** (UX-05's rule).
  - With white at 4.96:1 on the target red, `body.day-red .cover{--on-cover:var(--block-on-red)}` (858) goes, and `--block-on-red` becomes `#FFFFFF` in dark (139) so History's red blocks and the rest-state Log button (`--spot-ink`, 869) match. Keep `--block-on-green` and `--block-on-yellow` as they are unless the WCAG check below says otherwise (`#0C0C0D` on `#1E9E4A` is 5.63:1; on `#F2C200` 11.6:1).
  - The light yellow cover (443) keeps reading `--block-on-yellow`; re-check it against `#F2C200`.
- **Acceptance criteria:**
  1. CSSOM: in both theme rules, `--spot-red`, `--spot-yellow`, `--spot-green`, `--spot-white` and `--spot-off` are literal hexes equal to the target comment on the same line (parse the comment, so the test can't drift from the record).
  2. WCAG (UX-01's luminance function): for each ink, the resolved cover text (`--on-cover` after the day rules) on the resolved `--cover` is ≥ 4.5:1 in both themes; the Quiet numeral (`--spot` on `--surface-1`, large text) is ≥ 3:1; the rest band's `--spot-ink` on `--spot` is ≥ 4.5:1.
  3. CSSOM: no rule matching `.cover` or a descendant sets `--on-cover` to a `--block-on-*` token for red.
  4. The Sash's literal hexes (header mark and launch layers) still equal the five `--spot-*` values: `test-design-tokens-v2.js` criterion 4 now compares against live values, not just comments.
  5. Every `--plate-*` token keeps its v3.599 value in both themes (snapshot), so no accent moves.
- **Harness:** must change: `tday-dark-402`, `tday-light-402`, `tday-finish-*`, `tday-daysheet-*`, `tday-backdated-*`, `tday-rest-*` (the band), default `history-*` (the month blocks), `today-*`. Must stay identical: `food-*`, `progress-*`.
- **Test plan:** extend `test-design-tokens-v2.js` (criteria 1, 4, 5) and `test-today-cover.js` (2, 3). Sabotage: put `--spot-red` back to `var(--plate-red)`, and criteria 1 and 2 must fail.
- **Files:** `index.html` (125–152, 421–443, 736–741, 850–871, 3470–3475, `APP_VERSION` 8102, `WHATS_NEW` 8123), `sw.js`. **Re-pins, with dated notes:** `test-rest-cover.js` (reads `--block-on-red`), `test-plate-stack.js` (reads `--spot-red` for the kg 25), `test-design-tokens-v2.js` (its target-value cases now see literals). Guards: `test-light-mode.js`, `test-css-mechanical-token-dedup.js`, `test-app-icon.js`.
- **Risk:** low, visible and intended: History's red, yellow and green blocks and the green plates get deeper. No accent colour changes.
- **Tools:** TOOL-01 (`--today` and default); `Skill: impeccable` (`audit` for contrast).
- **Status:** done (v3.600, PR #179). Added: the light Quiet numeral on a yellow day takes `--quiet-figure-yellow` (the deep yellow), since #F2C200 on white is 1.6:1.

### UX-20: Today chrome: the cover starts at the top
- **Why:** A2–A6. Today opens on 229 px of the 2.0 header (title, profile eyebrow, sub line, streak pill, date card) before the cover. The mock-up starts the field at the top edge, with the program line and three plain icons on it, so the next set and the bar both sit above the fold and the Log button sits where a thumb is.
- **Change** (Today only, not in gym mode; Food, Progress and History headers don't change):
  - **The field starts at the top.** On Today the cover's ink paints from the top of the screen (under the status bar, `env(safe-area-inset-top)`), and the header row sits on it. Suggested mechanism: a `today-cover` class on `<body>`, set where `switchView` sets `header-compact` (42095) and cleared when the cover is hidden or in gym mode; the `--cover`/`--on-cover` family (850–865) is declared once on a selector list that includes `body.today-cover header` and the moved date row, so the yellow-night and Quiet overrides apply to the chrome too. `.status-scrim` (2996) takes the cover's ink on Today (A5).
  - **Hidden on Today, kept in the DOM:** `#viewTitle` becomes visually hidden (the sr-only pattern; it stays the page's `h1` with the text "Today", so VoiceOver's heading rotor still lands); `#headerEyebrow`, `#headerSub` and the brand mark (`#brandHome`) aren't displayed on Today (there, the mark only scrolls to the top, which tapping the Today tab already does through `switchView`, and the iPhone status-bar tap does natively). They show on other tabs as now.
  - **Row 1 (44 pt), on the field:** left, the date controls (`#logDatePrev`, `#logDateLabelBtn`, `#logDateNext`, `#logDateToday`) as flat controls in `--on-cover`, no card, no yellow backdating glow (backdating shows as the label's date plus the "Today" return button, `--cover-action` fill). Right, `#globalSearchBtn`, `#coachFab` and `#settingsCog` as plain 44 × 44 pt icon buttons in `--on-cover`, no fill, no border (the UX-16 flag). The date bar may be reparented into the cover on Today and back on Food (the `wireSettings` reparenting precedent), or positioned; IDs and listeners must not change. Food's date card is unchanged.
  - **Row 2, the program line:** `#upNextWhere` moves from the cover's foot (899) to above the headline, with the program's label first ("Strength & Size · Week 4 of 5 · Accumulation"), 15 px. `#streakBadge` renders at its end as plain text in `--on-cover` ("· 8-week streak"): no pill, no yellow, no border, the outline flame at 15 px. Same `aria-label`, hidden at 0 as now; `renderStreak` (15034) and the milestone check are unchanged.
  - **The mock-up order returns:** headline, lift row, prescription, numeral, **the bar above Log** (undoing UX-07's recorded deviation), Log + adjust, chips, reason.
  - **The yellow `#todayFab`** isn't displayed on Today while the cover's row shows (the row's "Today" button does its job); on other tabs it stays as now.
  - **Profile summary:** the Profile card (`#profileCard`, 6487) is Settings' first section when the profile is complete (`positionProfileCard`, 36441, already moves it there; make it the first child). An unfinished profile still takes `#profileCardTopSlot` on Today.
  - **Quiet** (v3.594): the rows sit on `--surface-1` with the 6 px stripe at the very top edge. **Rest:** the rows sit on the deep rest field.
- **Acceptance criteria:**
  1. jsdom, real `switchView('today')` then `switchView('log')`: on Today the body has `today-cover`; on Food it doesn't, and `#logDateBar` is back in its Food position with the same element identity (`===`).
  2. CSSOM (real style): on Today, `#viewTitle` matches an sr-only rule (clip/1 px), `#headerSub`, `#headerEyebrow` and `#brandHome` are `display:none`; under `header-compact` (other tabs) the eyebrow and title rules are unchanged from v3.599.
  3. CSSOM: on Today the three icon buttons have no background fill or border, a computed size ≥ 44 × 44, and `color` resolving to `--on-cover`; each keeps its accessible name.
  4. DOM order inside the cover: date row, `#upNextWhere`, `#upNextDayBtn`, lift row, numeral, `#upNextBar`, `.cover-log`, `#upNextChips`. `#streakBadge` is inside `#upNextWhere`'s row, keeps `aria-label` "8 training weeks in a row" on the fixture, and is hidden when the streak is 0 (real `renderStreak` with `computeWeekStreak` stubbed to 0 and 8).
  5. Tap parity: add to `test-tap-counts.js`, counted with real clicks on the real wiring: previous day = 1 (`selectedLogDate` moves back one day), back to today = 1, open the calendar = 1, open Settings = 1, open the coach = 1, open the day sheet = 1. Each ceiling is the v3.599 count (all 1). "Log the ready set" stays 1.
  6. Backdating: with `selectedLogDate` set to a past day, the label reads that date, `#logDateToday` shows, and `#todayFab` computes `display:none` on Today but not on Analysis.
  7. CSSOM: no `backdrop-filter`, glow `box-shadow` or `--plate-yellow` on `#logDateBar` or its children under `today-cover`.
  8. Harness (PR evidence): at 402×874 the cover's top edge is at y = 0; the Log button's top is ≤ 420 px with no safe-area inset, so with an iPhone's 59 px inset it stays under UX-06a's 480; the bar's rendered width equals the content width (UX-07 criterion 6).
- **Harness:** must change: all `tday-*-402` but `tday-gym-*`; default `today-*`, `rest-*`, `finish-*` (behind the sheet). Must stay identical: `food-*`, `progress-*`, `history-*`, `gym-*`, `firstrun-*` (the picker).
- **Test plan:** new `test-today-chrome.js` (1–4, 6, 7), extend `test-tap-counts.js` (5). Sabotage: leave `#headerSub` displayed on Today, and criterion 2 must fail; drop the date row's click wiring after the move, and criterion 5's previous-day count must fail.
- **Files:** `index.html` (header 6107–6130, date bar 6168–6176, `.cover` markup 6219–6280, header CSS 586–640, `.log-date-bar` 3358, `.status-scrim` 2996, `#todayFab` 2650/7940, cover CSS 845–905, `switchView` 42083, `renderLogDateBar` 42458, `renderStreak` 15034, `renderUpNext` 32809 (the program line), `positionProfileCard` 36441, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-today-chrome.js` (new), `test-tap-counts.js`. **Re-pins, dated notes, read first:** `test-header-refresh.js` (`headerSub`, `headerEyebrow`, `streakBadge`, `logDateBar`, `stickyDayHeader`), `test-app-2-0.js` (`header-compact`, `viewTitle`, `logDateBar`), `test-tab-bar.js`, `test-view-switch-crossfade.js`, `test-gym-offer-tab-leak.js`, `test-nav-more-panel.js` (the date bar's display per tab), `test-today-no-glow.js` and `test-today-emoji-free.js` (`todayFab`), `test-today-cover.js` and `test-plate-stack.js` (cover order; UX-07's "bar under Log" pin), `test-first-launch.js` and `test-app-rename.js` (`#headerEyebrow` text must still be written; BIZ-02), `test-coach-header-button.js` (size), `test-sticky-day-header-overlap.js`, `test-pull-to-refresh.js`, `test-settings-grouped.js` (Profile first).
- **Risk:** medium: the most-seen screen and shared chrome. The ID rule and criterion 1 keep Food's date bar intact. On a phone, the safe-area paint must be checked on device (the harness has no inset).
- **Tools:** TOOL-01 (`--today`, default); `Skill: apple-hig` (status bar, nav bar items, 44 pt); `Skill: impeccable` (`layout`, `polish`).
- **Status:** done (v3.601, PR #180). Additions: single column only (unfolded keeps the old chrome until UX-21), and the program line ellipsizes to stay one line with the streak.

### UX-21: Unfolded Today: the cover leads the left pane
- **Why:** A7. The vision's unfolded Today is "left, the session (cover + list); right, the selected exercise's history" (§4). UX-06a added `#upNext` as a direct child of `.posture-split`, and the open-posture grid sends every direct child but `.split-primary` to column 2 (5763–5764), so on the Duo the cover sits under the history card in the right pane, half off screen.
- **Change:** move `#upNext` (and only it) to be the first child of `.today-session-pane.split-primary` (6286). On a phone nothing visible moves (the pane is the next block anyway, after the Priorities card, which UX-27 moves). Gym mode still hides the cover. UX-14 (the right pane's plate stack and chart) is unchanged and still waits on UX-10.
- **Acceptance criteria:**
  1. Real markup: `#upNext.parentElement` is `.today-session-pane` and it is that pane's first element child; there is exactly one `#upNext`.
  2. CSSOM, with the open-posture media rule applied (the `test-duo-open-posture-layout.js` method): the cover's grid column resolves to 1, and `.exercise-detail-card` stays in column 2.
  3. Phone order: in document order the cover still precedes `#workoutCard`, and `findNextSetRow` reads only `#exerciseList` rows (the cover's chips are not `.set-row`s).
  4. `test-open-screen-2-0.js`, `test-foldable-tabletop.js`, `test-foldable-hinge.js` and every `test-duo-*.js` pass, re-pinned only where they assert `#upNext`'s parent, with a dated note.
- **Harness:** must change: `tday-*-904`, default `today-*-904`. Must stay identical: every 402 state.
- **Test plan:** extend `test-today-cover.js`. Sabotage: move the cover back under `.posture-split`, and criteria 1 and 2 must fail.
- **Files:** `index.html` (6210–6290, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-today-cover.js`. Read: `test-duo-open-posture-layout.js`, `test-duo-open-posture-log-split.js`, `test-open-screen-2-0.js`, `test-pull-to-refresh.js`, `test-free-list-guard.js`, `test-today-session-first.js`.
- **Risk:** low. The sticky left pane scrolls itself (v3.509), so a 600 px cover makes the list start lower in the pane; that is the intended order.
- **Tools:** TOOL-01 at 904×678 (`tday-left-*`, `tday-right-*`).
- **Stale reference (2026-11-30, business-manager, from `design-vision.md` §10.2):** criterion 4 names `test-foldable-tabletop.js`, which no longer exists in the repo (it went with Gym mode). Read it as `test-foldable-hinge.js` plus every `test-duo-*.js`. The open posture's current work is UX-75 to UX-92 (the Screen readout was UX-74 until 2026-11-30, renumbered because the routine builder already had that id).
- **Status:** done (v3.602, PR #181). Deviation: the cover moves into the pane only when unfolded (syncTodayChrome's marker move); a markup move would put the phone cover below Today's Priorities.

### UX-22: One figure face on Today, and a numeral that fits
- **Why:** A8, A21. Geist Mono is retired from the UI (vision §3.3: "it stays for the build stamp only"), but Today still sets figures in it in five places, so the cover's steppers, the finish sheet and the chips read as a different app from the numeral. And a five-character load ("182.5") pushes "×6" to its own line at 150 px.
- **Change:**
  - Figures on Today and its sheets use Geist with `font-variant-numeric: tabular-nums` (text sizes) or the display face (34 px and up): `.cover-step output` (891), `.cover .up-next-field input` (930), `.finish-next-load` (933), `.duration-tag` (1078) and the set chips (`.set-chip`, 785; gym mode's 5296 is out of scope). The footer build stamp stays mono.
  - The cover numeral fits one line: `renderCoverNumeral` sets a size class from the weight's character count (≤ 3: 150 px; 4–5: 120 px; 6+: 100 px), and `.cover-numeral` doesn't wrap its weight and "×reps". The rest time ("2:30") keeps 150 px.
  - The finish sheet's "Done" loses its blue focus ring when not focused by keyboard (`:focus-visible`, not `:focus`), and the sheet head's "Done" is in `--text`, not blue.
- **Acceptance criteria:**
  1. CSSOM: none of the five selectors above resolves `font-family` to `--font-mono` or a family starting "Geist Mono"; each sets `tabular-nums`.
  2. jsdom, the real `renderCoverNumeral`: weights "95", "185", "182.5" and "1102.5" give the classes for 150, 120 and 100 px as above; the class for "185" is unchanged from v3.599 (150).
  3. CSSOM: `.cover-numeral` has `flex-wrap: nowrap`.
  4. CSSOM: `.finish-sheet .finish-done` has no `outline` or `box-shadow` under `:focus` that isn't also under `:focus-visible`; `test-dialog-focus-ring.js` still passes.
- **Harness:** must change: `tday-backdated-*` (182.5 on one line), `tday-rest-*` (steppers), `tday-finish-*`, `tday-*-402` (chips). Must stay identical: `food-*`, `progress-*`, `history-*`, `gym-*`.
- **Test plan:** extend `test-today-cover.js` (2, 3) and add a case to `test-finish-sheet.js` (4); criterion 1 in `test-today-cover.js`. Sabotage: drop the size class for 5 characters, and criterion 2 must fail on "182.5".
- **Files:** `index.html` (785–795, 891, 930, 933, 950–953, 1078, `renderCoverNumeral` ~32882, finish CSS 906–945, `APP_VERSION`, `WHATS_NEW`), `sw.js`. Re-pins: `test-set-chips.js`, `test-workout-card-type-scale.js` and `test-label-floor.js` if they pin the chip or duration font; `test-css-mechanical-token-dedup.js`.
- **Risk:** low. Tabular Geist keeps columns aligned the way mono did.
- **Tools:** `Skill: impeccable` (`typeset`); TOOL-01.
- **Status:** done (v3.603, PR #182). Gym mode's chips keep mono through a `body.gym-mode .set-chip` rule (gym stays identical until UX-17).

### UX-23: "Then": the session list in the world's ink
- **Why:** A9–A11, A20. Under the cover, Today switches back to 2.0: a big card with a second day hero (glowing disc, gradient title), pills, mono, blue chevrons and tinted chips. The mock's "Then" is a ruled list on the ground: the day's remaining work, quiet and exact.
- **Change** (not in gym mode, whose look UX-17 decides):
  - `#workoutCard` loses its card: no fill, border or radius; a section on the ground with 1 px `--rule` dividers, like `today.html`'s `.ex` list.
  - While the cover shows, `.workout-hero` (the disc `#dayPlateIcon`, `#dayHeroEyebrow`, `#dayTitle`) isn't displayed: the cover's headline names the day. The elements stay in the DOM with their IDs (gym mode and tests read them).
  - **The section head** reads "Then", with one quiet line in `--text-2` and Geist: the phase (`#mesocyclePhaseTag`, no pill), the length (`#dayDuration`) and `#sessionCalTotal`, joined with " · ".
  - **The two ways to change how you run it** sit in that head as plain controls: the session length (`#sessionLengthSelector`) as text with a chevron, and **Gym mode** (`#gymEnterBtn`) as a 44 pt text button with its icon in `--text-2`, no pill, no blue border. Same handlers.
  - **Rows:** name 16/600; the prescription and RIR words under the name in `--text-2` 13 px (not right-aligned beside it); the swap glyph and chevron in `--text-3`; the pictogram without its tile fill; the checkbox a 22 px square in `--rule-strong`. The row of the exercise on the cover gets a 4 px `--spot` rule along its left edge (it stays in the list: the cover logs into its rows).
  - **Chips** take the cover's grammar on the ground: done = `--text` fill, `--ground` text, a check icon; ready = 2.5 px `--text` border; pending = 1.5 px dashed `--rule-strong`. No green tint, no blue fill, no "=" glyph (the ready border carries "next"). Superset tags (DC/TP) stay as text.
  - The superset label is a text line with the ⇄ glyph, not a pill.
- **Acceptance criteria:**
  1. CSSOM: `#workoutCard` (not in gym mode) has transparent background, no border and radius 0; no rule under `#workoutCard` sets `backdrop-filter`, `background-clip:text`, a blurred `box-shadow`, `--glass-*` or `--cta-gradient-*`.
  2. CSSOM: with `#upNext` not hidden, `.workout-hero` computes `display:none`; with `body.gym-mode`, it is displayed as at v3.599.
  3. jsdom, the real `renderWorkout`'s head builder (or the strings it writes): the head line contains the phase text and the duration text that `#mesocyclePhaseTag` and `#dayDuration` held at v3.599 for the fixture (no wording change).
  4. CSSOM: `#gymEnterBtn` has no border colour from `--plate-blue`, a computed height ≥ 44, and its accessible name "Gym mode"; one click still runs the real gym entry (`test-session-actions.js` path), counted in `test-tap-counts.js`: enter Gym mode = 1 (v3.599: 1).
  5. CSSOM: `.set-chip.is-done` background resolves to `--text`, `.is-ready` has a ≥ 2.5 px border in `--text`, and neither uses `--plate-green` or `--plate-blue`. The real chip builder writes no "=" text in a ready chip.
  6. The cover's exercise row has the "now" marker (a class set by `renderUpNext` from the row it reads), and exactly one row has it.
  7. `test-set-chips.js`, `test-superset-chips.js`, `test-gym-set-chips.js` and `test-tap-counts.js` pass; any assertion on the "=" glyph or chip colours is re-pinned with a dated note.
- **Harness:** must change: `tday-*-402` below the cover, `tday-left-*-904`, default `today-*-904`. Must stay identical: the cover region of every state (crop check in the PR), `gym-*`, `tday-gym-*`.
- **Test plan:** new `test-today-then.js` (1–3, 5, 6), extend `test-tap-counts.js` (4). Sabotage: show the hero beside the cover, and criterion 2 must fail; put the blue back on the ready chip, and criterion 5 must fail.
- **Files:** `index.html` (`#workoutCard` markup 6293–6322, `.workout-hero` 743 onward, `.duration-tag` 1078, `.session-actions`, `.gym-enter-btn` 5338, `.set-chip` 785–795, exercise row CSS, `renderWorkout` 30441, the chip builder, `renderUpNext` 32809, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-today-then.js` (new), `test-tap-counts.js`. **Re-pins, read first:** `test-today-hero-glow-flat-buttons.js`, `test-header-refresh.js` (`workout-hero`), `test-mesocycle-phase-tag.js`, `test-session-actions.js`, `test-today-session-first.js`, `test-today-workout-emoji.js`, `test-workout-card-type-scale.js`, `test-glass-cards.js`, `test-today-no-glow.js`, `test-neutral-rgba-consolidation.js`, `test-css-mechanical-token-dedup.js` (`.day-hero-plate`).
- **Risk:** medium: the list is where people tap chips all session. Behaviour is unchanged (criterion 7); only paint and the hero's display move.
- **Tools:** `Skill: impeccable` (`polish`), `Skill: taste-skill` (app screens), TOOL-01.
- **Status:** done (v3.604, PR #183). Deviation: criterion 1 is tested on the head and the list; the extras under the list (Add custom exercise, Adapt, the week's share button) are UX-24's criterion 1. `#weekShareBtn` isn't named in UX-24: flagged. `#sessionCalTotal` moved into `.duration-row` so the head line joins all three parts.

### UX-24: The open exercise and the session's extras in the world's ink
- **Why:** A12, A13. Opening an exercise shows a glass panel with its own Log button, a blue pill and pill buttons; below the list, pills and tinted boxes; the sticky header glows. These are the last 2.0 surfaces in the session.
- **Change** (not in gym mode):
  - **The open exercise:** the in-block logger panel is flat (`--surface-1`, 1 px `--rule`, radius 14, no gradient or inset sheen), its fields as on the cover's adjust row; its Log button is the cover's action style (`--text` fill, `--ground` text); "Same as Last Time" (`.same-as-last-btn`) is a text button in `--text`; History and Edit are 44 pt text buttons with icons in `--text-2`; "+ Add set" a dashed `--rule-strong` row.
  - **Extras:** `#addCustomExerciseBtn` and `#adaptWorkoutBtn` become full-width text rows with a leading icon and a top rule (not pills). The day insight ("Balance insight") and `#todayStandoutBanner` are note rows: `--text`, a 2 px `--rule-strong` left rule, no tinted fill or coloured border. Getting Started (`#onboardingCard`) loses its card the same way (a ruled list, the check circles in `--rule-strong`).
  - **The sticky header** (`#stickyDayHeader`, 7588): the lexicon line from vision §2, "Set 3 of 6 · Bench Press", from the same values the cover prints (`#upNextLabel`, `#upNextLift`), on `--ground` with a 1 px `--rule` hairline and a 10 px square in `--spot`; no raised shadow, no glowing dot. When there's no next set it falls back to the day name, as now.
- **Acceptance criteria:**
  1. CSSOM: no rule matching the open block's logger, `.same-as-last-btn`, `.ex-history-btn`, `.ex-edit-btn`, `#addCustomExerciseBtn`, `#adaptWorkoutBtn`, `.today-standout-banner`, the day-insight note or `#onboardingCard` sets `backdrop-filter`, a gradient, a blurred `box-shadow`, `--plate-blue` or a radius ≥ 20 px.
  2. Every control above has a computed height ≥ 44 and an accessible name (jsdom, the real markup).
  3. jsdom, the real sticky-header updater with the fixture: the text is "Set 3 of 6 · Bench Press" while the cover shows, and the day name ("Day 1 — Upper · Strength") when `#upNext` has no next set. Its `box-shadow` has no blur.
  4. `test-exercise-logger.js`, `test-set-next-button.js`, `test-sticky-day-header-overlap.js` and `test-a11y-keyboard-focus.js` pass; changed text assertions are re-pinned with dated notes.
- **Harness:** must change: `tday-*-402` (lower half), `tday-firstrun-*`, `tday-left-*-904`. Must stay identical: the cover region, `gym-*`.
- **Test plan:** extend `test-today-then.js` (UX-23). Sabotage: restore the logger panel's gradient, and criterion 1 must fail.
- **Files:** `index.html` (`.up-next` / `.ex-logger` CSS ~995 onward, `.same-as-last-btn`, `.custom-toggle` 4184, `.adapt-workout-toggle` 4191, `.today-standout-banner` 1110, the day-insight note, `#onboardingCard` 6267, `.sticky-day-header` 1694/5828/5980 and its updater, `APP_VERSION`, `WHATS_NEW`), `sw.js`. Read: `test-cta-blue-unification.js`, `test-glass-controls.js`, `test-header-refresh.js` (`stickyDayHeader`), `test-app-2-0.js`, `test-nav-more-panel.js`, `test-tab-bar.js`, `test-view-switch-crossfade.js`.
- **Risk:** low to medium (the sticky header text is a visible wording change, from the vision).
- **Tools:** `Skill: impeccable` (`polish`), TOOL-01.
- **Status:** done (v3.605, PR #184). Also flattened: the open block's blue gradient (`.exercise-block.open`) and `#weekShareBtn` (flagged in UX-23). Fixed a UX-23 side effect: the sticky header's observer watched `#dayTitle`, which UX-23 hides beside the cover; it now follows the cover while the cover shows. Flagged, not changed: the blue "Technique & focus" link, the mono "Volume / Last top set" summary.

### UX-25: A rest day is one quiet field
- **Why:** A14. On a rest day the cover says "Rest day", then a second card repeats "Full Rest" under a moon disc, offers a session length and a Gym mode button for a day with nothing to lift, and only then shows the day's note and its one action. The vision: "rest days get a white or off-grey field with the day's note" (UX-06).
- **Change:**
  - On a rest day the cover carries the day's note (`day.note`) under "Rest day", replacing the generic "Training today instead?…" line, and the "Mark … rest day as done" row (`#restDoneCheckbox`, `#restDoneLabel`) as its action, styled as a 56 pt toggle row in the cover's ink. The headline still opens the day sheet (the way to train instead).
  - Below the cover on a rest day: no hero, no session length, no Gym mode, no "+ Add custom exercise"; `#exerciseList` holds nothing visible.
  - The rest-log storage key, its JSON and the `recordActivity`/`renderStreak` call on check are unchanged.
- **Acceptance criteria:**
  1. jsdom, the real rest-day branch of `renderWorkout` (30475–30500) and `renderUpNext`: `#restDoneCheckbox` is inside `#upNext`, exactly once in the document, and the note text equals the day's `note`.
  2. Checking it writes `rest-log:<date>:<program>:<day>` = `{"done":true}` and calls `recordActivity` once (stubbed), and the label reads "Marked as done for today", as at v3.599.
  3. On a rest day, `#gymEnterBtn`, `#sessionLengthSelector`'s wrap and `#addCustomExerciseBtn` compute `display:none`; on a training day they don't.
  4. Tap parity in `test-tap-counts.js`: mark the rest day done = 1 (v3.599: 1).
- **Harness:** must change: `tday-restday-*`. Must stay identical: every training-day state.
- **Test plan:** new cases in `test-today-cover.js` (1, 3), `test-tap-counts.js` (4), and criterion 2 in the same file. Sabotage: render the checkbox in `#exerciseList` as before, and criterion 1 must fail.
- **Files:** `index.html` (30441–30500, `renderUpNext` 32809, rest cover CSS 940–945, `.rest-done-row` 2139–2146, `APP_VERSION`, `WHATS_NEW`), `sw.js`. Read: `test-care-mark-resting-confirmation.js`, `test-streak.js`, `test-fetch-day-statuses.js`, `test-free-list-guard.js`.
- **Risk:** low; same key, same handler.
- **Tools:** TOOL-01 (`tday-restday-*`).
- **Status:** done (v3.606, PR #185). The note and the row moved to a new `#coverRestDay` slot on the cover; `#workoutCard.is-rest-day` hides the hero, "Then", the head line, the session controls and Add custom exercise. Flagged: the date bar's "Today" label is near-invisible on a white rest-day cover (since UX-20); Adapt still shows on a rest day (not in spec).

### UX-26: The day sheet as plate blocks
- **Why:** A15. The day picker opens from the cover onto the 2.0 discs: glossy, pictogram-centred, with inner highlights and drop shadows, a blue Done and a pill "Reorder days". The vision's grammar for days is flat plate blocks in their inks (§3.6).
- **Change:** `renderTabs` (27516) and its markup, focus restore and reorder mode are unchanged. CSS only for `.day-sheet .tab` and its children: each day is a 56 × 56 rounded square (radius 14) filled flat in its `.p-*` ink, with the day number in Archivo in `--on-<ink>`; rest days are `--spot-off` with a 1 px rule; the pictogram drops to 18 px in the on-ink (or goes, if the number carries the day: design call in the PR, both acceptable). Selected = a 2.5 px `--text` ring outside a 2 px ground gap. No `box-shadow` with blur, no inset sheen. "Done" in `--text`; "Reorder days" a text button.
- **Acceptance criteria:**
  1. CSSOM: no rule matching `.day-sheet .tab` or a descendant sets a blurred `box-shadow`, an inset highlight, a gradient or `backdrop-filter`.
  2. Contrast: each `.p-<ink>` fill with its label colour ≥ 4.5:1 in both themes (UX-01's function); the selected ring against `--surface-1` ≥ 3:1.
  3. `test-day-sheet.js`, `test-a11y-keyboard-focus.js` and `test-superset-field-chaining.js` (they drive `renderTabs`) pass unchanged; tap parity: choose a day = 2 from Today (open, pick; v3.599: 2).
  4. Each tab is ≥ 44 × 44 and keeps its accessible name.
- **Harness:** must change: `tday-daysheet-*`. Must stay identical: everything else.
- **Test plan:** new cases in `test-day-sheet.js`. Sabotage: restore the disc shadow, and criterion 1 must fail.
- **Files:** `index.html` (`.tab`/`.plate` CSS 660–730, `.day-sheet` 905–938, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-day-sheet.js`. Read: `test-day-ink.js`, `test-header-refresh.js`.
- **Risk:** low.
- **Tools:** `Skill: impeccable` (`polish`), `Skill: apple-hig` (sheets), TOOL-01.
- **Status:** done (v3.607, PR #186). Design call: the pictogram stays (18 px, in the History calendar's contrast-checked label ink); no number is drawn, since "Day n" sits under each block. The ring's gap is `--surface-1` (the sheet's surface), not `--ground`.

### UX-27: Today's Priorities under the session, as one line
- **Why:** A16. Priorities sits between the cover and the session as a card. The vision moves it "under the session, collapsed to one line ('2 notes · Readiness: shoulder resting')" (§4), so the cover and "Then" read as one block.
- **Change:**
  - `#todayInsightsCard` moves after `.today-session-pane` (on a phone, after the list; at 904, it stays in the right column, as now).
  - It becomes an `expand-wrap` section: a 56 pt summary row "n notes · <first row's headline>" with a chevron, collapsed by default; tapping toggles it. The open/closed state is a `window.storage` preference (`today-priorities-open`), as Analysis groups do.
  - **Safety never hides:** if any row comes from `getPregnancyHeatInsight`, `getDeficitGuardrailInsight`, `getReadinessInsight`, `getEarlyDeloadInsight` or `getStaleRestingRegionInsight`, the section opens regardless of the preference and the summary names that row first.
  - Card styling goes (ruled section, note rows as UX-24's). Swipe to hide stays.
- **Acceptance criteria:**
  1. Real markup: `#todayInsightsCard` follows `.today-session-pane` in document order.
  2. jsdom, the real `renderTodayInsights` (15803) with the getters stubbed: with only the weekly recap row, the summary reads "1 note · Last week: …" and the wrap is closed; with a readiness row present, it is open and the summary leads with readiness.
  3. Toggling writes `today-priorities-open` through `window.storage` and a re-render honours it (except criterion 2's safety case).
  4. `test-today-priorities.js`, `test-cycle-phase-nutrition-insight.js`, `test-manual-deload-override.js`, `test-supplement-condition-cycle-nudge.js` and `test-year-recap.js` pass; swipe-to-hide unchanged.
- **Harness:** must change: `tday-*-402`, `tday-right-*-904`. Must stay identical: the cover, `gym-*`.
- **Test plan:** extend `test-today-priorities.js`. Sabotage: drop the safety override, and criterion 2's readiness case must fail.
- **Files:** `index.html` (6276–6280, `renderTodayInsights` 15803, Priorities CSS, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-today-priorities.js`. Read: `test-today-session-first.js`, `test-swipe-*.js`, `test-collapsible-list-batching.js`.
- **Risk:** medium: notes are one tap further when collapsed. Safety rows can't be (criterion 2). Not a stored-data change (a new preference key only).
- **Tools:** `Skill: impeccable` (`clarify`), TOOL-01.
- **Status:** done (v3.610, PR #189). Owner answer, 2026-11-22, in the builder session: "Allow it" (the `today-priorities-open` key). The inner "Show N more" fold is kept inside the open section, so swipe and the existing tests are unchanged.

### UX-28: Training Style and Keep In Mind leave Today
- **Why:** A17. Today ends with two set-once cards: Training Style (the program picker and its overview) and Keep In Mind (general tips). The vision: "The profile prompt, Training Style and Keep In Mind cards move to More (Training Style) and Progress (insights)" (§4). They lengthen Today by about 900 px, and are reached in a month of sessions perhaps twice.
- **Change:**
  - The Training Style card (`#programHeader` and `#programSelector`, 6374–6380, with its overview and "What this is based on") is reparented into Settings as a "Program" section, after Profile, by `wireSettings` (50864), as it already does for other cards. IDs and handlers unchanged.
  - Keep In Mind (`#tipsAlways`, `#tipsExpandWrap`, 6478) moves to the end of Progress's Insights group.
  - The search index entries that jump to them (global search "Go to") point at the new places.
- **Acceptance criteria:**
  1. After the real `wireSettings`, `#programSelector` is inside `#settingsOverlay` and exactly once in the document; changing it runs the same program switch (the real handler, stubbed at `saveActiveProgram` or its equivalent, called once).
  2. `#tipsAlways` is inside `#analysisView`, once.
  3. Global search for "Training Style" and for "Keep in mind" opens the view that now holds each and scrolls it into view (`test-global-search-techniques.js` / `test-search-index-freshness.js` method).
  4. Tap parity: change program = Settings icon + select (2) vs v3.599's scroll + select. Recorded in `test-tap-counts.js` as 2, the new ceiling, with a dated note that this is a relocation agreed in the vision, not a regression of a counted action.
  5. Store frame 4 (`store-program`) still finds `#programHeader` (update `STORE_STEPS.program` to open Settings first; tooling change in the same PR).
- **Harness:** must change: `tday-*-402` (shorter), default `progress-*` if Insights is open. Must stay identical: the cover, `food-*`, `history-*`.
- **Test plan:** new `test-today-relocations.js`. Sabotage: skip the reparent, and criterion 1 must fail.
- **Files:** `index.html` (6365–6485, `wireSettings` 50864, the search index, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `tools/visual/harness.js` (`STORE_STEPS.program`), `test-today-relocations.js` (new). Read: `test-program-overview.js`, `test-program-intro-divider-fix.js`, `test-learn-tab-card-order.js`, `test-settings-grouped.js`, `test-settings-overlay-scroll-lock.js`, `test-research-sources-view.js`.
- **Risk:** medium: a habit moves. Nothing is removed and no data changes.
- **Owner option (non-blocking; default in bold):** **move both** (the vision), or keep Training Style at the foot of Today, restyled as a ruled section, and move only Keep In Mind.
- **Flagged, not in scope:** Keep In Mind on a lean bulk tells the fixture's user to protect muscle "in the deficit" and calls the phase "recomp"; the tips don't follow the goal. A copy item, not a design one.
- **Tools:** `Skill: impeccable` (`layout`), TOOL-01, `--store` for frame 4.
- **Status:** done (v3.608, PR #187). Owner option: the default, move both. Training Style is `#programCard` in a new Settings "Program" section (`#settingsProgramSlot`, after You); Keep In Mind is `#tipsCard` at the end of Insights (a static markup move). Global search needed no change (it reads the DOM). Flagged: two arrow indicators on the program picker inside Settings.

### UX-29: The rest pill steps aside for the cover
- **Why:** A18. During rest the cover shows the time, +30 s, Skip and the next set (UX-08), and the 2.0 floating pill (`#restTimer`: blue ring, blue glow, "+15s ✕") sits on top of it, covering the Log button's top edge. Two clocks for one rest.
- **Change:** `startRestTimer` (32233) and the pill's logic are unchanged. While Today is showing, not in gym mode, and the cover is in view, the pill isn't displayed (a `cover-in-view` body class from an `IntersectionObserver` on `#upNext`, threshold 0.25). Scrolled down the list, or on another tab, the pill shows. Its look goes flat: `--surface-2`, 1 px `--rule-strong`, no coloured border or glow, the ring in `--spot`, the time in tabular Geist; the urgent state is the ring in `--warning`, not a red glow pulse.
- **Acceptance criteria:**
  1. jsdom with a stub `IntersectionObserver` (callable entries): cover intersecting → `#restTimer` computes `display:none` (or `visibility:hidden` with `aria-hidden`); not intersecting → shown; in `body.gym-mode` → shown regardless.
  2. The rest still runs and ends identically: the real `startRestTimer`'s end callback fires once in both visibility states (fake timers).
  3. CSSOM: `.rest-timer` and `.rest-timer.urgent` have no `--plate-blue`/`--plate-red` border or shadow and no blurred coloured shadow.
  4. With no `IntersectionObserver` (old WebKit), the pill shows as now (fallback).
- **Harness:** must change: `tday-rest-*`, default `rest-*`. Must stay identical: `gym-*` (the pill stays there; its flat look shows in `tday-gym-*` only if the gym pill shares the rule; say so in the PR).
- **Test plan:** extend `test-rest-cover.js`. Sabotage: hide the pill unconditionally, and criterion 1's not-intersecting case must fail.
- **Files:** `index.html` (`.rest-timer` 1781–2060, 4727, 5333; `#restTimer` 7629; the observer beside `syncCoverRest` 32901; `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-rest-cover.js`. Read: `test-audit-fixes.js`, `test-glyphs.js`, `test-gym-offer-tab-leak.js`, `test-backdating-rest-timer-suppression.js`, `test-superset-rest-timer-suppression.js`, `test-tab-bar.js`.
- **Risk:** low; one listener, a fallback.
- **Tools:** `Skill: review-animations` (the pill's enter/leave on scroll: opacity 160 ms, instant under Reduce Motion), TOOL-01.
- **Status:** done (v3.609, PR #188). No `--warning` token exists, so the urgent ring uses `--spot-yellow`. The harness's rest states now wait for `#restTimer.active` attached, not visible. Gym's pill is unchanged (the flat look is scoped to not-gym). Flagged: the pill's "+15s" (green) and "×" (red) keep their colours.

### UX-30: Milestones and celebrations as Plate & Press moments
- **Why:** A19. The streak milestone and the mid-session PR use the 2.0 celebration modal: a yellow-bordered card with a gold glow, a spring "pop" that rotates the icon, 42 confetti pieces, and a yellow Share, centred over the cover. The big variant takes pointer events for 5 s, so the Log button underneath can't be tapped. The vision: "Earned, not confetti… no streak guilt, no confetti, no badges" (§1); "the PR: the new best is set huge, with the arithmetic beside it".
- **Change:**
  - `triggerCelebration` (31382) keeps its signature and every caller; what it shows changes. The banner becomes a **moment** anchored above the tab bar (`bottom: var(--above-bar)`), full width minus the gutters, flat in the day's ink (`--spot` field, `--spot-ink` text; Quiet: `--surface-2` with the stripe), radius 14, no glow. It holds: the figure in the display face (the streak's weeks, or the PR's load), the words, and Share (in `--cover-action` style) when share data is given. It never overlaps `#upNextLog` (the cover is above it).
  - Motion: enters with `translateY(12px)`→0 and opacity, 220 ms `--ease-out`; leaves with opacity 160 ms. No spring, no icon rotation. Reduce Motion: appears and goes without motion. Hold times unchanged (5 s with Share, 2.8 s big, 2.2 s small). It takes pointer events only on its own box.
  - `spawnConfetti` (31364), `CONFETTI_COLORS` and `.confetti-piece` (1772, 4865) are deleted (UX-15's summit note planned this once UX-09 replaced the toast).
  - The PR moment's words come from the finish sheet's labeller (31511: "Heaviest weight yet" / "Best estimated 1RM yet"), lifted into one helper both call, instead of "New PR!". The share card's `headline` data is unchanged (MKT cards own their copy).
  - The streak moment reads "8 weeks in a row" with "Rest days included." as now; its once-only key (`week-streak-last-celebrated`) is unchanged.
- **Acceptance criteria:**
  1. jsdom, the real `triggerCelebration`: after a big call with share data, `#celebrateBanner` is active, `#celebrateShareBtn` is displayed and wired once (two calls → one listener, as now), and no `.confetti-piece` exists in the document.
  2. Real source (comments stripped): no `spawnConfetti` identifier and no `confetti` class remain; `triggerCelebration` has the same parameter list.
  3. CSSOM: `.celebrate-banner` has `bottom` set from `--above-bar`, no `top:50%`, no `box-shadow` with `--plate-yellow`, no `border-color` of `--plate-yellow`, and `pointer-events:auto` only on itself; `.celebrate-icon` has no animation with `rotate`.
  4. CSSOM under `prefers-reduced-motion: reduce`: `.celebrate-banner` has `transition: none` (or duration 0).
  5. jsdom, the PR path (`commitSet`'s PR branch, 34572, with `saveExSet` stubbed to `isPR:true`): the text equals the shared labeller's output for a weight PR ("Heaviest weight yet") and the finish sheet's best label uses the same helper (one-site count: the helper is called from both).
  6. Harness (PR evidence): in `tday-milestone-*` the moment's box doesn't intersect `#upNextLog`'s box, and the Log button receives a click while the moment shows (`elementFromPoint` at Log's centre is Log).
  7. Tap parity: "log the ready set" stays 1 with a milestone showing (new case in `test-tap-counts.js`).
- **Harness:** must change: `tday-milestone-*`. Must stay identical: every other state.
- **Test plan:** new `test-moments.js` (1–5), extend `test-tap-counts.js` (7). Sabotage: centre the moment again, and criterion 3 must fail; leave one `spawnConfetti(` call, and criterion 2 must fail.
- **Files:** `index.html` (`.celebrate-*` 1742–1770, `.confetti-piece` 1772/4865, 4687/4723, `spawnConfetti` and `triggerCelebration` 31359–31420, the PR call 34572, the finish best label 31511, `checkStreakMilestone` 14986, `#celebrateBanner` 7593, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-moments.js` (new), `test-tap-counts.js`. **Re-pins, read first:** `test-glyphs.js` (`celebrateBanner`, `spawnConfetti`), `test-coach-header-button.js` (mentions confetti), `test-finish-sheet.js` (the label helper), `test-partial-set-reactions.js`, `test-auto-check-sets.js`, `test-noweight-consistency.js`, `test-cardio-distance-gate.js`, `test-fallback-entry-consolidation.js`, `test-emoji-check-icon-migration.js`, `test-backdating-rest-timer-suppression.js` (all stub `triggerCelebration`; the signature stays, so they should pass unchanged).
- **Risk:** low to medium: confetti goes (decoration, not a feature; the vision and UX-15 already retire it), and "New PR!" becomes "Heaviest weight yet" (F6's wording, already on the finish sheet).
- **Tools:** `Skill: animate`, `Skill: review-animations`, `Skill: animation-performance` (transform and opacity only), TOOL-01.
- **Status:** done (v3.611, PR #190; the last PR of the Today batch). The moment's figure is its words in the display face (`triggerCelebration`'s signature has no separate figure). In gym mode the moment sits above the gym dock (`bottom: calc(108px + …)`), found by the harness. Criterion 6 was checked in Chromium (the harness has no `tday-milestone` state; the fixture's streak milestone shows in every state).

---

## Design (UX): the tab audit (design-engineer, 2026-11-23)

The owner sent five screenshots of the live app (v3.645) and asked whether the tabs still look like the old app. They do, below what the UX items rebuilt. UX-03's flat pass recoloured the old components but never touched the plate-blue accent, the plate-colour glows, the see-through row fill, the mono labels or the chart fills, and UX-15 can't help (every one of these rules still matches live elements). The full audit, with selectors and line numbers, was the design-engineer's `tab-audit.md` (2026-11-23).

**Owner's answers (2026-11-23):** cards become ruled sections like Today (UX-50); Learn, masterclasses, Care and Coach stay neutral (no day ink); every trend line in ink; no link blue. Week Over Week deltas take no colour (the default). Gym mode is out of scope in every item. *(2026-11-24: the owner said Gym mode can go. UX-17a to UX-17c move ahead of this audit, so after UX-17b "outside gym mode" means everywhere, and `gym-*` harness states no longer exist. An item built before UX-17b merges keeps its gym scoping.)* Order: TOOL-02 first (outside the loop), then UX-38 (a contrast bug), the cross-app patterns UX-39 to UX-45, the per-tab remainders UX-46 to UX-49, then UX-50. UX-15 stays last.

**Flagged, not itemised:** with Priorities open, its summary line repeats the first note directly below it (copy and IA, not colour).

### TOOL-02: The harness shoots every tab, top to bottom
- **Why:** the default matrix shoots one viewport per view and never shoots Care, Coach, Learn, Settings or an open masterclass. That's why the 2.0 leftovers below the fold never showed up in a PR's contact sheet.
- **Change:** a `--tabs` mode beside `--today`, which changes nothing in the default mode's states or bytes.
  - It shoots full page at 402×874, dark and light, at DPR 1: `tabs-food`, `tabs-progress` (every Analysis group open, seeded through the `analysis-group-collapsed:<key>` storage keys), `tabs-history`, `tabs-care`, `tabs-coach`, `tabs-learn`, `tabs-masterclass` (the first non-program masterclass opened through its index button) and `tabs-settings` (the cog tapped).
  - Plus `tabs-progress-904` and `tabs-learn-904` for the Duo.
  - It seeds `week-streak-last-celebrated` so the milestone moment doesn't cover the page.
- **Acceptance criteria:**
  1. `node tools/visual/harness.js --tabs` produces the 18 named PNGs, with 0 outbound requests blocked and 0 page errors.
  2. A default run's state list and PNG bytes are unchanged against the parent commit (`--base`).
  3. `tabs-progress-*` is taller than the same view with the groups collapsed, which proves the groups opened.
- **Test plan:** run it, plus the default-mode identity check. Sabotage: drop the group seeding, and criterion 3 must fail.
- **Files:** `tools/visual/harness.js` and `tools/visual/README.md`. Tooling only: no version bump. (A working prototype of the state list and steps is in `scratchpad/audit/harness-audit.js`.)
- **Risk:** none to the app.
- **Status:** done (PR #237, 2026-11-24; tooling only, no version).

### UX-38: Water buttons and bar readable in light
- **Why:** `.water-btn` (≈2952) and `#barWater` (inline, ≈7238) use the 2.0 cyan `#4FC3F7`. On the light card the "+8oz / +16oz / +24oz" labels are **2.0:1**, against a 4.5:1 floor. This is an accessibility defect in a frequent control, so it goes first.
- **Change:**
  - The buttons become the standard secondary control: `--surface-2` fill, 1 px `--rule`, `--r-control` radius, the label in `--text`, at least 44 px tall.
  - The water bar's fill becomes the ink (`--text`) on a `--surface-2` track, like the macro row's bars.
  - `#barWater`'s inline `style="background:#4FC3F7"` moves into the stylesheet (markup otherwise unchanged).
- **Acceptance criteria:**
  1. WCAG, using UX-01's luminance function on the resolved values: the `.water-btn` label against its background is ≥ 4.5:1 in both themes.
  2. CSSOM: no rule outside gym mode, and no inline style in the Food markup, contains `#4FC3F7` for `.water-btn` or `#barWater`.
  3. The real `addWater` path (a click on `+8oz`) still adds 8 oz and moves the bar width by the same amount as at v3.645 (existing water tests unchanged).
  4. Every `.water-btn` has a computed `min-height` ≥ 44 px.
- **Harness:** must change `tabs-food-*` (the water rows) and default `food-*` only if the water card is in view. Everything else stays identical.
- **Test plan:** new `test-water-contrast.js`. Sabotage: restore the cyan colour, and criterion 1 must fail in light.
- **Files:** `index.html` (`.water-btn` ≈2952; `#barWater` ≈7238; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Re-pin with a dated note any suite pinning `#4FC3F7` on the water bar (grep `test-*.js`).
- **Risk:** low. The water card loses its blue identity; the 💧 is already an outline icon.
- **Status:** done (v3.659, PR #256).

### UX-39: "Show N more" folds as a quiet ruled row
- **Why:** the most visible 2.0 component left: it appears in every one of the five screenshots. `.show-more-btn` (2496–2519) is a glass pill (`--glass-fill`, `--glass-hair`, `--radius-pill`) with a plate-blue label, on Today (Priorities), Food (weigh-ins, sleep, BP, glucose, quick picks), Progress (Keep In Mind, Exercise Progress) and History (PRs).
- **Change:**
  - Outside gym mode, the fold is a full-width text row: no fill, no border except a 1 px `--rule` on top, square ends, at least 44 px tall.
  - The label is 13 px/600 in `--text-2`, and the drawn chevron (`::after`) is in `--text-3`, as Priorities' summary chevron (1390) already is.
  - `:active` changes opacity only (0.6), with no scale.
  - Labels, ids, `expanded` toggling and the counts are untouched. It's the same element at all six build sites (7538, ≈37790, ≈41677, ≈44976, ≈45767).
- **Acceptance criteria:**
  1. CSSOM: `body:not(.gym-mode) .show-more-btn` resolves `background` to none or transparent, `border-radius` to 0, and `color` to `--text-2`; no `.show-more-btn` rule outside gym mode reads `--plate-blue`, `--glass-fill` or `--radius-pill`.
  2. Real folds: `renderTips`' toggle (`#tipsToggle`), the weigh-in fold and the Exercise Progress fold (≈45767, `data-collapsed-label`) still flip between "Show N more" and "Show less" and reveal the same rows (real clicks in jsdom; the existing fold suites pass unchanged).
  3. Computed `min-height` ≥ 44 px; the accessible name equals the visible label.
  4. Contrast: `--text-2` on `--surface-1` and on `--ground` is ≥ 4.5:1 in both themes.
- **Harness:** must change `tday-*-402` (the Priorities fold), `tabs-food-*`, `tabs-progress-*` and `tabs-history-*`. Must stay identical: the Today cover.
- **Test plan:** new `test-show-more-row.js`. Sabotage: put `color:var(--plate-blue)` back, and criterion 1 must fail.
- **Files:** `index.html` (2496–2519; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Read and keep green: `test-analysis-collapse.js`, `test-today-priorities*.js`, the weigh-in and PR fold suites (grep `show-more-btn`).
- **Risk:** low. It's one rule family, and the text stays.
- **Status:** done (v3.660, PR #257).

### UX-40: In-card list rows are ruled, not tiles
- **Why:**
  - `--row-fill` (≈108) is 2.0's see-through row and was never retargeted in dark.
  - `.swipe-content{background:var(--row-fill)}` (≈3038) with `.swipe-item{border-radius:var(--radius-sm)}` (≈2997) draws every swipeable row as a rounded tile: weigh-ins, sleep, BP, glucose, measurements, supplements, care log, coach history.
  - It also turns UX-13's ruled `.food-log-item` rows back into tiles on the device.
  - The Priorities note's 2 px rule gets curved ends from `#todayInsightsList .swipe-item{border-radius:var(--radius-md)}` (1379).
- **Change:**
  - Outside gym mode, `.swipe-item` has radius 0 and margin 0.
  - `.swipe-content` is **opaque** in the surface it sits on, so the red delete layer can never show through (the v3.383 rule). In a `.card` that's `--surface-1`; on the ground (Priorities) it's `--ground`, as 1395 already does.
  - The rows inside take a 1 px `--rule` bottom border. `.weight-item` (2485) gets `padding:12px 0`, a 15 px date in `--text-2` and the value in Geist with `tabular-nums` (not mono, 2489).
  - The per-list radius overrides (1322, 1379, 1381, 4227) go to 0.
- **Acceptance criteria:**
  1. CSSOM: outside gym mode, `.swipe-item` `border-radius` is 0, and `.swipe-content` resolves to an opaque colour equal to its container's surface (assert alpha = 1 in both themes; this is the regression test for the red bleed).
  2. Real `makeSwipeable` on a weigh-in row: a swipe still reveals delete and a tap deletes the entry (as the existing swipe suites drive it).
  3. CSSOM: `.weight-item span:last-child` doesn't resolve to `--font-mono` and has `tabular-nums`.
  4. `.food-log-item` rows: the computed background of their `.swipe-content` equals the card surface (so they read as ruled rows, as UX-13 specified).
- **Harness:** must change `tabs-food-*`, `tabs-care-*`, `tday-*-402` (the Priorities note's ends). Must stay identical: every state not listed.
- **Test plan:** new `test-ruled-rows.js`, plus the swipe suites. Sabotage: set `.swipe-content` back to `--row-fill`, and criterion 1 must fail (alpha < 1).
- **Files:** `index.html` (1322, 1379–1381, 2485–2489, 2997, ≈3038, 4227; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Re-pin with dated notes any suite pinning `--row-fill` on `.swipe-content` (`test-fields-translucent.js`, `test-rgba-background-border-consolidation.js`: check).
- **Risk:** medium-low. Swipe-to-delete is behaviour, so criterion 2 guards it.
- **Status:** done (v3.661, PR #258).

### UX-41: Chevrons, links and "Done" in the ink
- **Why:** blue is the 2.0 accent. The vision keeps colour for the day's ink and for state. Today already went ink (UX-23, UX-34), so the same affordance is now grey on Today and blue everywhere else. In the screenshots: blue chevrons on Learn, "In your program", "Watch form video".
- **Change (outside gym mode; the `--plate-blue` token itself is untouched, per UX-05's rule):**
  - `.ex-chevron` default (1662) → `--text-3`, which retires the per-screen overrides at 1390, 2214 and 5628 (consolidation);
  - `.xlink .xlink-chev` (3481) → `--text-3`;
  - `.restaurant-btn .ex-chevron` (4402) → `--text-3`;
  - `.ex-video-link` (2321) → `--text` at 14 px everywhere, generalising UX-34's `#exerciseList` override (2341), which then goes;
  - `.masterclass-index-btn.current .mc-index-meta` (4649) → `--text-2` at weight 600 (it's a label, not a link);
  - `#researchSourcesList .source-cites a` (≈4672) → `--text` with an underline (links in running text keep an underline, since colour alone isn't the affordance);
  - `.settings-panel-close` (2117) and `.sub-modal-close` (1598) → `--text`, which retires the finish and day sheet overrides (1015, 1037);
  - `.custom-toggle.coach-key-link` (3865) → `--text`, underlined.
- **Acceptance criteria:**
  1. CSSOM: none of the listed selectors resolves `color` to `--plate-blue` or `#7A93FF` outside gym mode, and the overrides at 1390, 2214, 2341, 1015 and 1037 no longer exist (one rule each, counted in the CSSOM).
  2. Real `renderMasterclassIndex()`: the current program's row still says "In your program", has class `current`, and its meta is ≥ 4.5:1 on `--surface-1` in both themes.
  3. Real builders (`buildExerciseSearchResultHtml` and the two other `ex-video-link` builders): one `a.ex-video-link` each with the same `href`, a computed `min-height` ≥ 44 and a name "Watch form video".
  4. Contrast: `--text-3` chevrons on `--surface-1` and on `--ground` ≥ 3:1 (a non-text graphic) in both themes.
- **Harness:** must change `tabs-learn-*`, `tabs-masterclass-*`, `tabs-progress-*`, `tabs-history-*`, `tabs-settings-*` and `tabs-coach-*`. Must stay identical: `tday-*` (already ink).
- **Test plan:** new `test-ink-affordances.js`. Sabotage: restore `.ex-chevron{color:var(--plate-blue)}`, and criterion 1 must fail.
- **Files:** `index.html` (the lines above; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Re-pin with dated notes: `test-cta-blue-unification.js` and `test-learn-rework.js` if they pin the blue meta or link (grep), and `test-dialog-focus-ring.js` (read and keep green).
- **Risk:** low.
- **Status:** done (v3.662, PR #260). (Owner 2026-11-23: no link blue; links and affordances in ink.)

### UX-42: Selected chips select in the ink
- **Why:** Food's category chips select in solid plate blue (`.food-cat-btn.active`, 4346), while Progress's lift chips (UX-10) select in ink (an ink fill with ground text). There are two selection grammars a tab apart.
- **Change:** `.food-cat-btn.active` and any other "selected" chip outside gym mode (`.sub-option.selected` 1614, `.calendar-cell.selected` 3669 and its blue glow, `.program-select:focus` 3708) take UX-10's selected chip: `--text` fill, `--ground` label, no glow. Focus keeps a visible `:focus-visible` ring in `--text`.
- **Acceptance criteria:**
  1. CSSOM: the listed selected states don't resolve `background`/`border-color` to `--plate-blue` and have no coloured `box-shadow`.
  2. Real `renderFoodCategories` (41535): exactly one `.food-cat-btn.active`, with `aria-pressed="true"` if present (add it if missing), and tapping another chip moves the class (the existing food-chip tests pass).
  3. Contrast of the selected label on its fill is ≥ 4.5:1 in both themes.
- **Harness:** `tabs-food-*`, `tabs-care-*` (selects), the calendar sheet if shot. Must stay identical: every state not listed.
- **Test plan:** extend `test-food-recents.js` or add `test-selected-chips.js`. Sabotage: restore the blue fill, and criterion 1 must fail.
- **Files:** `index.html` (4346, 1614, 3669, 3708; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low.
- **Status:** done (v3.682, PR #281, merged 2026-11-29)

### UX-43: State notes are flat, with a state bar and no glow
- **Why:** the glowing yellow box in the Progress screenshot. `.goal-feedback-good/-neutral/-warn` (1404–1418) are tinted fills with a matching coloured border, coloured text and a coloured glow. The same recipe is on:
  - `.care-banner-urgent/-caution` (3953–3955);
  - `.cycle-current-banner` (2958);
  - `.program-rec-banner` (2574);
  - `.progress-badge`/`-deload` (1781, 1791);
  - `.supplement-streak` (668);
  - `.ex-caution` (4275);
  - `.log-date-bar.backdating` (3576).

  UX-37 already set the replacement for banners.
- **Change:**
  - Outside gym mode, a state note is `--surface-2`, or none where it sits under a chart (as `#analysisView .goal-feedback-neutral` already does at 1423). It has no border except a **4 px left bar in the state ink**, the text in `--text`, the leading icon in the state ink, and **no `box-shadow`**.
  - The state inks become named tokens per vision §3.2, aliased to today's values so no hue moves: `--positive:var(--plate-green)`, `--warning:var(--plate-yellow)` and `--negative:var(--plate-red)`, in both themes. UX-29 noted that no `--warning` exists.
  - The backdating date bar keeps its yellow label (≈3590) but loses the tinted gradient.
- **Acceptance criteria:**
  1. CSSOM: outside gym mode, none of the listed selectors has a `box-shadow` whose colour comes from `rgba(var(--plate-*-rgb)…)`, nor a `rgba(var(--plate-*-rgb))` background (a real count over the CSSOM, comments excluded; print the offenders).
  2. Each has a 4 px left bar (a `border-left` or `::before`) whose colour is `--warning`, `--positive` or `--negative` as its meaning says. The real `renderNutritionTrend` insight for an under-target week produces a `goal-feedback-warn` note (unchanged markup) whose bar is `--warning`.
  3. WCAG: the note text (`--text`) on the note background is ≥ 4.5:1, and the bar against the note background is ≥ 3:1, in both themes.
  4. The three state tokens exist in both theme rules and equal today's `--plate-green/yellow/red` values (snapshot), so nothing else moves.
- **Harness:** `tabs-progress-*`, `tabs-care-*`, `tabs-food-*`, `tday-backdated-*`. Must stay identical: `banner-*`.
- **Test plan:** new `test-state-notes.js`. Sabotage: restore the yellow glow on `.goal-feedback-warn`, and criterion 1 must fail.
- **Files:** `index.html` (the selectors above; the `:root` and light token blocks; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Re-pin with dated notes: `test-rgba-blue-yellow-consolidation.js` and `test-neutral-rgba-consolidation.js` (they count these rgba sites; grep first).
- **Risk:** low-medium. Many selectors in one version, but one recipe. A warning stays visibly a warning (the bar, the icon, the word).
- **Status:** done (v3.683, PR #282, merged 2026-11-29)

### UX-44: Lines are the data: the trend charts lose their fills
- **Why:** vision §3.6: "2 px straight lines, no area fill … one hue per chart." `renderDayValueTrend` (≈45264) paints a `<linearGradient>` area under every Body & Health line (nutrition, water, sleep, BP, glucose, pain), and the weight, cardio and RPE trends (≈45643, ≈51351, ≈51415) do the same. The hues are 2.0's per-metric code: `--plate-orange`, `#4FC3F7` and `#B39DDB`, two of them off the palette. Their end labels are mono (`.trend-labels`, 2392).
- **Change:**
  - Each chart is a polyline only: `fill="none"`, stroke 2 px, `vector-effect:non-scaling-stroke`, a dot on the last point. The gradient `<defs>` and `<polygon>` go, and the dashed target line stays.
  - Colour (owner 2026-11-23): **ink**. The line is `--text`, the target line `--text-3`, so the state colour appears only in the insight note under it (UX-43).
  - `.trend-labels` end labels move to Geist `tabular-nums` in `--text-2`.
  - One builder, so the four charts share `renderDayValueTrend`'s SVG fragment through one small `trendLineSvg(points, opts)` helper, consolidated rather than patched four times. `e1rmChartSvg` (UX-10) is not merged into it; it already follows §3.6.
- **Acceptance criteria:**
  1. Real `renderNutritionTrend`, `renderSleepTrend` and `renderWaterTrend` over a seeded store: each chart's SVG has no `<linearGradient>` and no `<polygon>`, exactly one `polyline` with `fill="none"`, and one point per logged day in range (the same count as v3.645's polyline).
  2. CSSOM: `.trend-labels` and its children don't resolve to `--font-mono`.
  3. The insight sentence and its status class for the seeded data are byte-identical to v3.645 (the text doesn't change; only the drawing does).
  4. Real-call count: the trend builders call `trendLineSvg(` exactly once each (comments stripped), and no `<linearGradient` literal remains in them.
- **Harness:** `tabs-progress-*` (every trend), default `progress-*` if a trend is in view. Must stay identical: the UX-10 lead block (crop check), `tday-*`.
- **Test plan:** new `test-trend-lines.js`. Sabotage: put the polygon back in one builder, and criterion 1 must fail on that chart.
- **Files:** `index.html` (≈45264–45330 and the four builders; `.trend-labels` 2392; `.sparkline` 3748; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Read and keep green: `test-analysis-2-0.js`, `test-analysis-export.js` (the print report reads these cards), `test-weight-trend*.js` (BL-16's smoothed line, which stays).
- **Risk:** medium (data viz). Without colour, the six charts are told apart by their titles, which they all have.
- **Tools:** `Skill: dataviz`.
- **Status:** done (v3.684, PR #283, merged 2026-11-29)

### UX-45: Geist Mono leaves the rest of the UI
- **Why:** vision §3.3: "Geist Mono is retired from the UI; it stays for the build stamp only." UX-22 did this for Today, but about 45 rules elsewhere still set `--font-mono`. Examples:
  - the PR timeline (`.pr-stat` 2380, `.pr-date` 2361);
  - Week Over Week (`.week-col .w-val` 3731, `.delta-*` 3800–3802);
  - `.sleep-avg` (2956);
  - `.cycle-current-day` (2964);
  - `.vol-bar-labels` (2977);
  - `.food-item-btn .fi-macro` (4370);
  - `.care-log-*` (4230, 4245);
  - `.pull-refresh-label` (544);
  - the History day rows (3799–3813);
  - `.sub-option-history` (1619).
- **Change:**
  - Outside gym mode, every one of those rules uses `--font-sans` with `tabular-nums`, at its current size. The sizes are already set for figures.
  - `.app-footer` (3811) keeps mono, and its colour goes from the literal `#4A5057` (**2.4:1** on the dark ground) to `--text-3` (≥ 4.5:1 in both themes).
  - Gym mode's own mono rules (`body.gym-mode .set-chip`, 5522, and the rest) go with UX-17c. If this item is built before UX-17b has merged, they stay untouched.
- **Acceptance criteria:**
  1. CSSOM: under `body:not(.gym-mode)`, the only rule that resolves `font-family` to `--font-mono` or "Geist Mono" is `.app-footer`. Print the offenders.
  2. Every rule that lost mono declares `font-variant-numeric: tabular-nums`.
  3. `.app-footer` text is ≥ 4.5:1 on `--ground` in both themes.
  4. `test-*` suites that assert mono on these selectors are re-pinned with dated notes "UX-45, mono retired" (grep `font-mono` in `test-*.js` before building; name each one in the PR).
- **Harness:** `tabs-*` (all), default `history-*`. Must stay identical: the cover region of `tday-*`.
- **Test plan:** new `test-mono-retired.js`. Sabotage: restore mono on `.pr-stat`, and criterion 1 must fail.
- **Files:** `index.html` (the rules listed; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Column alignment holds through `tabular-nums`; check Week Over Week's columns in the harness.
- **Status:** done (v3.685, PR #284, merged 2026-11-29)

### UX-46: Food's lower half in the world's ink
- **Why:** UX-13 rebuilt Food's summary and logged rows. Below them, the quick-pick list, the date bar, Grocery, Supplements, Body Measurements, Progress Photos and the Log/Add pill buttons are 2.0.
- **Change (after UX-38 to UX-45, so only Food-specific things remain):**
  - `.log-date-bar` (3567) outside the cover: `--surface-1`, a 1 px `--rule`, no `--rim` and no shadow (the light screenshot shows the shadow).
  - `.food-item-btn` tiles (≈4358) become ruled rows: name; then calories and macros in `--text-2` on a second line; the add (+) button stays, at 44 pt.
  - The weight, sleep and grocery "Log"/"Add" buttons take `--r-control` (14), not a pill.
  - `.masterclass-close-btn`-style glass buttons inside Food (`--glass-fill` users in the Food markup) take the secondary control style from UX-38.
- **Acceptance criteria:**
  1. CSSOM: no rule matching an element inside `#logView` outside gym mode reads `--glass-fill`, `--row-fill`, `--rim` or a `--radius-pill` border radius (a jsdom sweep over the real markup after `renderFoodLog` and `loadFoodLog`).
  2. Tap parity: `test-tap-counts.js` "log a recent food" ≤ the parent commit's (unchanged at 1).
  3. The real quick-pick add (a `.food-item-btn` + click) still adds one entry with the same macros (the existing food suites unchanged).
  4. Every Food control is ≥ 44 px tall.
- **Harness:** `tabs-food-*`, default `food-*`. Must stay identical: `tday-*`, `progress-*`.
- **Test plan:** new `test-food-lower.js`. Sabotage: restore `background:var(--glass-fill)` on the date bar, and criterion 1 must fail.
- **Files:** `index.html` (#logView markup and its CSS; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Suites pinning this markup: UX-13's list.
- **Risk:** low-medium (Food is the most-touched tab). Behaviour is unchanged, which criteria 2–3 guard.
- **Status:** done (v3.688, PR #287, merged 2026-11-29). Scope (owner 2026-11-29): Food's own rules; the shared card, notice and field rules are left to UX-50 / UX-54 (`LEFT_TO` in `test-food-lower.js`).

### UX-47: Progress below the lead in the world's ink
- **Why:** UX-10 rebuilt the top. Everything under the jump rail is 2.0. After UX-39 to UX-45 have shipped, what's left is specific to Progress:
  - Week Over Week's **up/down** colouring (`.delta-up/-down`, 3800–3801);
  - Weekly Volume's bars and labels (`.vol-bar-fill` 2975 with a no-op gloss `::after`; `.vol-landmark-*` 2979–2994 including `#4FC3F7`);
  - the jump rail's chips (`.analysis-index`, 3300), in a different grammar from UX-10's lift chips directly above;
  - Keep In Mind's coloured bullet dots (`.tip-icon`, 2493).
- **Change:**
  - **Week Over Week:** deltas in `--text-2` with a sign. No colour (the default; colouring by the goal's direction would be a separate owner decision).
  - **Weekly Volume:** the bars take the ledger's grammar from BL-20/UX-10: an ink fill on a `--surface-2` track, the floor as a hairline, under-floor in grey. The "−100%" figure goes to `--text-2`. The "below the typical range" line uses `--warning` (UX-43) with the word, never colour alone. `::after` gloss removed.
  - **Jump rail:** UX-10's chip (an outlined `--rule` chip, selected in ink).
  - **Tip bullets:** a 6 px `--text-3` dot.
- **Acceptance criteria:**
  1. CSSOM: none of these selectors resolves to `--plate-blue`, `--spot-blue`, `#4FC3F7`, or a plate colour for an up/down delta; `.vol-bar-fill::after` doesn't exist.
  2. Real `renderVolumeTrend`: the same groups, the same order, the same "This week / Last week" numbers and the same landmark sentences as v3.645 (text identical; only the styling changes).
  3. `test-analysis-collapse.js`, the jump-rail tests (`test-analysis-index-visual-weight.js`, `test-app-2-0.js:173`) and `test-muscle-ledger.js` pass, re-pinned only where they pin colour, with dated notes.
- **Harness:** `tabs-progress-*`, default `progress-*`. Must stay identical: the UX-10 lead (crop), `tday-*`.
- **Test plan:** new `test-progress-lower.js`. Sabotage: restore `.delta-down{color:var(--plate-red)}`, and criterion 1 must fail.
- **Files:** `index.html` (the selectors above; `renderVolumeTrend` ≈45779-era; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** medium. Removing up/down colour changes how Week Over Week reads, which is why it's an owner option.
- **Tools:** `Skill: dataviz`.
- **Status:** done (v3.689, PR #288, merged 2026-11-29).

### UX-48: History's PR timeline in the world's ink
- **Why:**
  - `.pr-stat` (2380) is mono in plate yellow; vision §5 has the PR's figure in the type, not a hue.
  - `.pr-type-tag` (2375) is a **purple** tinted pill, and purple is not a plate ink (UX-05 retired it from the day discs).
  - The calendar legend's "Rest day" dot is blue.
- **Change:**
  - `.pr-stat`: Geist 600 `tabular-nums`, in `--text` (UX-45 already removed the mono).
  - `.pr-type-tag`: a plain 12 px `--text-2` label ("Strength PR"), with no pill and no fill.
  - The legend's rest-day dot takes `--spot-off`/`--spot-white` as the month blocks do (UX-12's code), so the legend matches the blocks it explains.
- **Acceptance criteria:**
  1. Real `renderPrTimeline` over the fixture: the same events, order and text as v3.645 (one `.pr-type-tag` per strength PR).
  2. CSSOM: `.pr-stat` and `.pr-type-tag` don't resolve to `--plate-yellow`, `--plate-purple` or `rgba(var(--plate-purple-rgb)…)`.
  3. The legend's rest-day swatch's computed colour equals a rest-day block's computed fill in both themes.
- **Harness:** `tabs-history-*`, default `history-*`. Must stay identical: the month blocks (crop).
- **Test plan:** new `test-pr-timeline-ink.js`. Sabotage: restore purple on the tag, and criterion 2 must fail.
- **Files:** `index.html` (2361–2381; the legend markup; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low.
- **Status:** done (v3.690, PR #289, merged 2026-11-29).

### UX-49: Care and Learn in the world's ink
- **Why:**
  - Care's pain slider is a **green→yellow→red gradient** (`.care-slider` 3920–3930), with a gradient thumb (3934).
  - Care's and Learn's type tags are tinted pills (`.care-type-tag` 2414–2420, including `#4FC3F7`). Learn reuses `.care-type-tag.mobility`, so every movement pattern ("push", "hinge") is green for no reason.
  - The cycle banner is blue-tinted with a glow (UX-43 covers the glow, but not the blue title, 2963).
  - `.masterclass-close-btn` (4472) is glass.
- **Change:**
  - **Pain slider:** a flat `--surface-2` track. The filled part, up to the thumb, is in `--text`; the thumb is `--text` with no gradient; the number label ("3/10") stays. Pain severity is a value, not a heat map, and the label carries it. Scoped to `.care-slider` only.
  - **Type tags:** plain 12 px `--text-2` labels with no fill. Mobility, Stretch and Strengthen are told apart by their words, which they already are.
  - **Cycle banner title:** `--text`.
  - **Close-masterclass:** UX-38's secondary control.
  - **Learn and masterclasses stay neutral:** no day ink (owner 2026-11-23).
- **Acceptance criteria:**
  1. CSSOM: `.care-slider` track rules contain no `linear-gradient`, and `.care-type-tag*` and `.cycle-current-title` don't resolve to plate colours or `#4FC3F7`.
  2. Real Care form: moving `#carePain` still updates its "Pain level right now: N/10" label and is saved by the real log path (the existing care suites unchanged). The slider keeps its accessible name, and its thumb is ≥ 44 px of hit area (existing polish rule).
  3. Real `buildExerciseSearchResultHtml`: the tag text is unchanged ("push", "hinge"…).
- **Harness:** `tabs-care-*`, `tabs-learn-*`, `tabs-masterclass-*`. Must stay identical: `tday-*`.
- **Test plan:** new `test-care-learn-ink.js`. Sabotage: restore the gradient track, and criterion 1 must fail.
- **Files:** `index.html` (2414–2420, 2958–2964, 3920–3947, 4472; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. The slider loses its colour cue, and the number already says it.
- **Status:** done (v3.691, PR #290, merged 2026-11-29).

### UX-50: Cards become ruled sections, as on Today
- **Why:** the largest remaining "old app" signal in the screenshots is the 28 px rounded card around every section on Food, Progress, History and More. UX-03 sanctioned cards as `--surface-1` with a 1 px rule. But the mock-ups and the rebuilt screens (Today, the top of Progress) put sections directly on the ground: a section head in 22/700 and ruled rows. And the vision's radius scale has no 28 px card (14 for controls, 28 for sheets). `--rim` (288) still paints a lit inset top edge on about 45 rules.
- **Change (owner 2026-11-23: sections):**
  - Notices too (owner 2026-11-29): `.privacy-note, .care-disclaimer-card .care-disclaimer, .notice` (still `--glass-fill`) become flat, the same kind of boxed panel as cards. When this lands, remove `.card` and the notice rule from `LEFT_TO` in `test-food-lower.js`.
  - Outside gym mode, `.card` loses its fill, border, radius and padding. It becomes a section: a 1 px `--rule` top border, 24 px vertical rhythm, the `.card-title` at `--fs-title` (22) with the outline icon kept at 20 px.
  - The Settings sheet's grouped cards stay as they are (the iOS settings grammar; `.settings-panel-body .card`, 2148/2203).
  - `--rim` and `--elev-1` resolve to no shadow outside gym mode for non-floating elements; sheets and the toast keep `--float-shadow`.
  - One version: a single selector family, already shown to be consistent on Today (`#todayInsightsCard.today-priorities`, 1386).
- **Acceptance criteria:**
  1. CSSOM: `body:not(.gym-mode) .card` (excluding `.settings-panel-body .card`) has `border-radius` 0, no background (it inherits the ground), no side borders, and a top rule.
  2. `test-analysis-collapse.js`, `test-glass-cards.js` (re-pinned with a dated note: cards stop being panels), the jump-rail scroll-margin rule (`#analysisView .card{scroll-margin-top}`, 3375) and the print report pass.
  3. No text or control loses contrast: the harness's contrast pass reports no new failure against the parent commit.
- **Harness:** every `tabs-*`, default `food-*`, `progress-*` and `history-*`. Must stay identical: `tday-*` (already sectioned), `tabs-settings-*`.
- **Test plan:** new `test-sections.js`. Sabotage: restore `border-radius:var(--radius-card)`, and criterion 1 must fail.
- **Files:** `index.html` (`.card` 1171, `--rim` 288 and the non-gym block, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test.
- **Risk:** medium-high visually (every tab at once), but it's one rule and reverts cleanly. Ship it after UX-39 to UX-49, so only the frame changes in this version.
- **Status:** done (v3.692, PR #291, merged 2026-11-29).

### UX-51: The footer's version line passes contrast
- **Why:** found while specifying MKT-21 (2026-11-24, v3.645). `.app-footer` (3811) sets `color:#4A5057`. On the dark ground that's under 4.5:1 at 11 px, which breaks the rule every UX item keeps. MKT-21's new slogan line already uses `--text-2`; this item brings the version line up to match.
- **Change:** `.app-footer` uses a text token that passes 4.5:1 in both themes. The Duo-unfolded override (~6158) keeps its layout and is only re-checked. The footer's text doesn't change, because Diagnostics and support read it.
- **Acceptance criteria:**
  1. In Chromium, the computed colour of `#appFooter`'s version line against its computed background is at least 4.5:1, in dark and in light.
  2. `#appFooter`'s text is byte-identical to v3.645's.
- **Test plan:** new `test-footer-contrast.js` (the real CSS and the real init line in jsdom for criterion 2; a contrast ratio computed from the real stylesheet's resolved token). Sabotage: restore `#4A5057`, and criterion 1 fails.
- **Files:** `index.html` (~3811), `sw.js`, the new test.
- **Status:** done (v3.649, PR #244, 2026-11-24). `.app-footer` uses `--text-3`: 5.07:1 dark, 5.04:1 light (was 7.3:1 in light), and 5.2:1 on Gym mode's black.

## Design (UX): one app, every screen like Today (design-engineer, 2026-11-24)

The owner saw the `--tabs` before-sheets (TOOL-02, PR #237) and the list of leftovers that UX-38 to UX-50 don't cover. He said: "Yes, let's figure out how we can make them match the today page better, so it can be one unified app, let's make some renderings for each and make a plan." These items cover those nine gaps. On the same day the owner added two more: "Also add the rest Timer floating pill and the undo set pill, they both were not updated" (gaps 10 and 11, one item, UX-61).

- **Renders:** each gap is rendered before and after from the real app, with a prototype patch applied in memory: `tools/design/unify/render.js`, contact sheets in `tools/design/unify/renders/unify-1.png` to `unify-11.png`.
  - Each sheet has dark above light at 402, and gap 9 also at 904.
  - The prototypes use broad `!important` selectors to show the look. Each item below says how the real change consolidates the existing rules instead.
- **What every "after" is built from:** what Today and the finish sheet already use.
  - The display face (`--font-display`, stretch 68%, 800) for names and figures.
  - The ink rectangle: `.cover-go`, 1079, `--r-control` 14, no glow.
  - UX-38's secondary control.
  - Bare 44 pt icons (`.cover-icons`, 941).
  - Ruled rows (`.finish-next-row`, 985) and ruled figures (`.finish-totals`, 978).
  - Colour only for the day's ink and for state.
- **Line numbers** are against `origin/Branch-1` 67e4c0f (v3.646).
- **The slots:** UX-52 (headers) and UX-53 (buttons) are seen on every screen, so they ride with the shared-pieces group, right after UX-45 (roadmap 80h1, 80h2). The rest follow UX-50 (80m1 to 80m8). Gym mode goes first (UX-17a to UX-17c, slots 80s–80u, owner 2026-11-24), so these items don't style or carve it out. If one is built while UX-17b hasn't merged (its 14-day gate), it keeps `body:not(.gym-mode)` scoping and leaves Gym mode as it is.

### UX-52: Tab headers: bare icons and the display face, as on Today
- **Why:**
  - Off Today, every tab's header is 2.0. Search, coach and Settings are glass circles: `.header-search` 2057, `.settings-cog` 2066 and `.coach-fab` 2836, all `--glass-fill` with a `--glass-hair` ring.
  - The title is Geist 34/750 (`h1`, 637).
  - Today puts the same three buttons on the cover as bare 44 pt icons in the ink (`.cover-icons > button`, 941), and names the day in the display face (`.cover-day`, 962).
  - The header is the first thing on every tab, so this is the most visible mismatch left. Render: `unify-1.png`.
- **Change (outside gym mode, off the cover, i.e. `body:not(.today-cover)`):**
  - The three buttons lose their fill, border and shadow. Each is 44 × 44, with a 21 px icon in `--text`, as `.cover-icons > button`. They stay on one 44 pt row: the cog at `right:-10px`, then search and coach 44 px apart. `.eyebrow-row`'s `padding-right` (607) is recomputed to clear them.
  - `#viewTitle` takes the display face: `--font-display`, `font-stretch:68%`, 800, 44 px, line-height 1. Today's visually-hidden rule (927) is untouched.
  - `.eyebrow` (627) goes to 14/500 in `--text-2`.
  - The brand mark stays. It is the home button, so removing it would drop a feature.
  - IDs, `aria-label`s and handlers don't change. The cog keeps its rotate on `:active`, with no `box-shadow`.
- **Acceptance criteria:**
  1. CSSOM (the real stylesheet): under `body:not(.today-cover):not(.gym-mode)`, `#globalSearchBtn`, `#coachFab` and `#settingsCog` resolve `background` to none or transparent, border width to 0, and width and height to ≥ 44 px. No rule for them outside gym mode reads `--glass-fill` or `--glass-hair`.
  2. `#viewTitle` off Today resolves `font-family` to `--font-display` and `font-size` to ≥ 40 px. On Today, rule 927 still clips it (a 1 px box).
  3. The real `showView('log')`, `showView('history')` and `showView('analysis')` still set the title text ("Food", "History", "Progress"). The three buttons keep their names: "Search the app", "Ask your coach", "Settings".
  4. Contrast: the eyebrow in `--text-2` on `--ground` is ≥ 4.5:1, and the icons in `--text` are ≥ 3:1, in both themes.
- **Harness:** must change every `tabs-*` except `tabs-settings-*` (behind the sheet it does change; list it), plus the default `food-*`, `progress-*` and `history-*`. Must stay identical: `tday-*`, `today-*`, `rest-*`.
- **Test plan:** new `test-tab-header.js`. Sabotage: restore `background:var(--glass-fill)` on `.settings-cog`, and criterion 1 must fail.
- **Files:**
  - `index.html`: 607, 627, 637, 2057, 2066, 2836; `APP_VERSION` 8553; `WHATS_NEW` 8577.
  - `sw.js` and the test.
  - Re-pin with dated notes, if they pin the glass or the 40 px circles (grep): `test-coach-header-button.js`, `test-header-refresh.js` and `test-nav-search-pill-peek-through.js`.
- **Risk:** low. A long profile name still wraps before the icons.
- **Status:** done (v3.686, PR #285, merged 2026-11-29).

### UX-53: Buttons: the ink rectangle and the secondary control, never a pill
- **Why:**
  - Today's main action is a 14 px-radius ink rectangle (`.cover-go`, 1079). Everywhere else it is a pill: `.save-btn` (2443: `--radius-pill` and `--cta-glow`) is "Log & check", "Get recommendations", "Send", "+ Create my profile" and the finish sheet's "Done".
  - The secondary buttons are glass pills:
    - `.switch-profile-btn` (3856): "Print workout report", "Print analysis snapshot";
    - `.custom-toggle` (4411): "+ Add custom item", "Add your API key", "Get supplement recommendations";
    - `.photo-log-btn` (2642): "Upload or record a clip";
    - `.reorder-btn` (673): "Add from yesterday", "Save as meal";
    - `.settings-jump` (2225): "See the sessions these came from";
    - `.finish-share` (990): the finish and recap sheets' "Share" and "Pin on a photo".
  - Render: `unify-2.png`.
- **Change (outside gym mode; after UX-38, which defines the secondary control):**
  - **Primary:** `.save-btn` uses `--r-control`, `min-height:52px` and no `box-shadow`. The label is 16/600, and the fill stays `--text` on `--ground`.
  - **Secondary:** the six classes above take UX-38's secondary control: `--surface-2` fill, a 1 px `--rule`, `--r-control`, the label in `--text` at 15/600, and at least 44 px tall.
  - **Toggles:** `.reorder-btn.active` selects in the ink (UX-42's grammar).
  - **Not buttons:** chips stay chips (UX-42's food categories and quick picks, Photo/Barcode/Describe, `.pl-lift`). Destructive buttons keep their red.
  - **Consolidation:** the six secondary rules share one declaration block.
- **Acceptance criteria:**
  1. CSSOM: outside gym mode, none of `.save-btn`, `.switch-profile-btn`, `.custom-toggle`, `.photo-log-btn`, `.reorder-btn`, `.settings-jump` and `.finish-share` resolves `border-radius` to `--radius-pill`, or reads `--glass-fill` or `--cta-glow`. Each resolves to 14 px.
  2. Each secondary has a computed `min-height` ≥ 44 px, and `.save-btn` ≥ 48 px.
  3. Every label is ≥ 4.5:1 on its own fill, in both themes.
  4. The real handlers are unchanged: a click on `#careSubmit`, `#saveMealBtn` and `#historyExportBtn` runs the same paths as at v3.646 (the existing suites stay green).
- **Harness:** must change `tabs-food-*`, `tabs-care-*`, `tabs-coach-*`, `tabs-history-*`, `tabs-progress-*`, `tabs-masterclass-*`, `finish-*`, `recap-*` and `firstrun-*`. Must stay identical: the cover in `tday-*` (its own rules).
- **Test plan:** new `test-button-grammar.js`. Sabotage: restore `border-radius:var(--radius-pill)` on `.save-btn`, and criterion 1 must fail.
- **Files:**
  - `index.html`: 673, 990, 2225, 2443, 2642, 3856, 4411; `APP_VERSION`; `WHATS_NEW`.
  - `sw.js` and the test.
  - Re-pin with dated notes: `test-glass-controls.js` (the `.save-btn` pill) and `test-app-2-0.js` (grep for `radius-pill` on these classes).
- **Risk:** low. Many screens change at once, but it is one shape.
- **Status:** done (v3.687, PR #286, merged 2026-11-29).

### UX-54: Text fields and pickers, one field
- **Why:**
  - There are at least six field styles, each 2.0: `.care-input` (3908: glass, `--rim`), `.weight-input-row input` (2459), `.macro-input-row input` (2439), `.custom-form input[type=text]` (4427), `.history-export-select` (4147) and Settings' `select, input{box-shadow:var(--rim)}` (2149).
  - Focus is plate blue with a blue glow (580, `--focus-ring-glow` 320), and the caret is blue (568).
  - Today's only fields, the cover's (1084), are a 1.5 px outline in the ink with the 14 px radius.
  - Render: `unify-3.png`.
- **Options (the owner picks):**
  - **A, outlined (recommended):** a transparent fill, 1 px `--text-3` (a ≥ 3:1 boundary on the ground in both themes, WCAG 1.4.11), `--r-control`, `min-height:48px`, 12 px/14 px padding.
  - **B, filled:** a `--surface-2` fill with no border, the same radius and size.

  The recommendation is A:
  - B's fill vanishes on Settings' grouped cards (`--surface-2` on `--surface-2`; see the profile rows in the render).
  - B reads as a tile on UX-50's ruled sections.
  - The fill alone is about 1.2:1 against the ground, so B would need a border anyway.
- **Change (either option, outside gym mode, off the cover and `.up-next`):**
  - From UX-50 (2026-11-29): `--rim` is still a lit inset edge, and most of its users are these fields. Retire it here, keeping the Settings sheet's cards (`--elev-1`) as they are.
  - When this lands, remove the six field rules from `LEFT_TO` in `test-food-lower.js` (UX-46's sweep).
  - One field declaration for text inputs, number inputs, `textarea` and the free-standing `select`s.
  - The per-component rules above keep only their layout: width, flex and margins.
  - Labels (`.care-label`, 3885) go to 13 px in `--text-2`.
  - Focus: the border goes to `--text`, plus a 2 px `--text` outline at 2 px offset. No blue glow; `--focus-ring-glow` goes unused.
  - The caret goes to `--text`.
  - Settings' inline pickers (a value plus a chevron, iOS grammar) stay as they are, as UX-50 keeps Settings' grouped cards.
  - Field `font-size` stays 16 px (550), so iOS doesn't zoom.
- **Acceptance criteria:**
  1. CSSOM: outside gym mode, each listed field class resolves to the chosen spec. No field rule reads `--glass-fill`, `--rim`, `--focus-ring-glow` or `--plate-blue`.
  2. Boundary contrast: A's border (or B's fill, if picked) is ≥ 3:1 against the surface the field sits on, in both themes. That surface is `--ground`, `--surface-1` or Settings' `--surface-2`. (B fails this without a border; if picked, it gets one.)
  3. `font-size` ≥ 16 px on every field.
  4. The real Care submit (`#careSubmit`, with the fields filled) and the profile save still store the same values (existing suites).
- **Harness:** must change `tabs-care-*`, `tabs-coach-*`, `tabs-food-*`, `tabs-history-*`, `tabs-progress-*` (the range picker), `tabs-settings-*` (the text inputs only) and `firstrun-*`. Must stay identical: `tday-*` (the cover fields).
- **Test plan:** new `test-field-grammar.js`. Sabotage: restore `background:var(--glass-fill)` on `.care-input`, and criterion 1 must fail.
- **Files:** `index.html` (550, 568, 580, 2149, 2439, 2459, 3885, 3908, 4147, 4427; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Re-pin with dated notes: `test-fields-translucent.js`.
- **Risk:** low to medium. Many forms change at once; the harness covers each one.
- **Status:** done (v3.694, PR #293, merged 2026-11-29).

### UX-55: The More sheet: ruled rows, bare icons
- **Why:**
  - The More sheet (`#navMoreOverlay`, 8358) is a glass group (`.nav-more-list`, 3542) whose rows carry **blue-tinted icon tiles** (`.nav-more-icon`, 3550).
  - Blue is retired (UX-41), and icons on Today are bare.
  - It is the door to Care, Coach and Learn.
  - Render: `unify-4.png`.
- **Options (the owner picks):**
  - **A:** ruled rows in the text face, 17/600 (like Today's "Then" list).
  - **B (recommended):** ruled rows with each name in the display face (26 px, stretch 68%, 800). These are the names of tabs, and after UX-52 every tab's title is in that face, so the door and the room match.
- **Change (either option):**
  - The list loses its fill, border and radius, with a 1 px `--rule` above and under each row. Rows are at least 64 px tall.
  - The icon is bare: 22 px in `--text-2`, with no tile and no blue.
  - The description is 14 px in `--text-2`, and the chevron is in `--text-3`.
  - The sheet's title is in the display face (30 px), as the finish sheet's head (`.finish-day`, 975). Its "Done" is in the ink via UX-41.
  - IDs, order and handlers are unchanged. So is the "current view is marked" rule (its marker becomes a 2 px `--text` bar at the row's leading edge, not a fill).
- **Acceptance criteria:**
  1. CSSOM: `.nav-more-icon` resolves no background and its colour to `--text-2`. No `.nav-more-*` rule reads `--plate-blue`, `--glass-fill` or `--glass-hair`.
  2. Each `.nav-more-item` is ≥ 44 px tall (64 by spec).
  3. The real `#navMore` click opens the sheet, and a click on `#navCare` shows Care and closes it, as at v3.646 (`test-nav-more-panel.js` stays green).
  4. Contrast: label ≥ 4.5:1 and icon ≥ 3:1, in both themes.
- **Harness:** a `more-*` state does not exist yet. The PR adds the sheet to `--tabs` as `tabs-more-<theme>-402`, as a tooling change in the same PR, and shows it. Everything else must stay identical.
- **Test plan:** new `test-more-sheet.js`. Sabotage: restore the blue tile background, and criterion 1 must fail.
- **Files:** `index.html` (3540–3556, the 904 override 6221; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, and `tools/visual/harness.js` (one state).
- **Risk:** low.
- **Status:** done (v3.695, PR #294, merged 2026-11-29).

### UX-56: The coach chat: a sheet like every other
- **Why:**
  - The coach button's panel (`#coachFabModal`, 8393; `.coach-fab-panel`, 2881) is a floating 22 px card that scales out of the corner, with a small Geist title.
  - Its focused input opens with the blue ring (`floatingChatInput.focus()`, 48956).
  - Every other sheet in the app comes up from the bottom.
  - Render: `unify-5.png`.
- **Options (the owner picks):**
  - **A (recommended):** a bottom sheet in the sub-modal frame: full width up to 520 px, `--r-sheet` top corners, a grabber, at least 62 vh and at most 88 vh tall, and a dimmed backdrop. Unfolded, it takes the right column (`--open-col2-*`), as `.set-sheet` does (6222).
  - **B:** keep the corner card, restyled: `--r-sheet`, a 1 px `--rule`, no lit inset edge.
- **Change (either option):**
  - The title "Ask Your Coach" is in the display face, 30 px.
  - The close ✕ is in `--text`, with a 44 pt target. Its `aria-label` is unchanged.
  - The input follows UX-54, and Send follows UX-53.
  - The input's focus on open stays (it is the point of the panel), with the ring in the ink.
  - Markup, IDs and the open, close, Escape and focus-trap behaviour are unchanged.
- **Acceptance criteria:**
  1. CSSOM: `.coach-fab-panel` resolves the chosen geometry (A: `width:100%`, `max-width:520px`, bottom-anchored, top radii `--r-sheet`). No rule reads `--plate-blue` or the lit inset.
  2. The real `#coachFab` click opens `#coachFabModal.active`; Escape closes it, and focus returns to `#coachFab` (existing focus-trap suites).
  3. The close button is ≥ 44 × 44.
  4. The sheet fits a 402 × 874 screen with the keyboard's height reserved (A: `max-height` ≤ 88 vh).
- **Harness:** add `tabs-chat-<theme>-402` to `--tabs` (tooling, same PR). Must stay identical: everything not behind the panel.
- **Test plan:** new `test-coach-sheet.js`. Sabotage: restore `border-radius:22px` and the corner margin, and criterion 1 must fail (for A).
- **Files:** `index.html` (2836–2900, 4946–4948, the 904 block ~6219; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, and `tools/visual/harness.js` (one state). Re-pin `test-coach-header-button.js` if it pins the panel geometry.
- **Risk:** low.
- **Status:** done (v3.696, PR #295, merged 2026-11-29).

### UX-57: Exercise history and Search sheets: ruled figures, no mono, and focus that lands on the sheet
- **Why:**
  - **Tiles and mono:** the exercise-history sheet (`#exHistoryOverlay`, 8269) opens with two rounded stat tiles (`.exh-stats`, 4118: `--row-fill`, mono figures) over mono "Vol" lines and set rows (`.exh-vol` 4142, `.exh-sets` 4160). The finish sheet shows the same kind of figures as ruled columns in the display face (`.finish-totals`, 978).
  - **The blue box on open:** every sheet with a button opens with a blue box round its first control ("Done", "Cancel", the first profile in "Who's training?"). `syncFocusTrap` (44313) focuses `items[0]`, and the keyboard ring (4882) is `--focus-ring-color` (311), a light blue.
  - **The halo:** the sheet frame still casts a plate-blue halo (`.sub-modal-sheet`, 1583).
  - Render: `unify-6.png`.
- **Change (one option: the finish sheet shows it):**
  - **Figures:** `.exh-stats` takes `.finish-totals`' grammar: ruled top and bottom, columns split by a 1 px rule, figures in the display face (stretch 84%, 30/700, tabular), labels 13 px in `--text-2`, no tiles. This consolidates onto the finish sheet's classes rather than copying them.
  - **No mono:** `.exh-vol` and `.exh-sets` use Geist `tabular-nums` at 14 px in `--text-2`. (If UX-45 already converted them, this criterion only re-checks.)
  - **Titles:** `#exHistoryTitle` and `#globalSearchTitle` take the display face (30 px), as the finish sheet's day does.
  - **Halo:** `.sub-modal-sheet`'s shadow loses the `--plate-blue-rgb` layer.
  - **Focus:**
    - On open, `syncFocusTrap` focuses the dialog itself (`tabindex="-1"`, as the set editor has done since v3.507), not its first control.
    - VoiceOver then lands on the sheet and reads its name (`aria-labelledby`).
    - Tab moves to the first control.
    - Openers that place focus on purpose keep doing so: the day sheet's active day (28456), the coach input (48956) and the set editor.
  - **The ring:** `--focus-ring-color` becomes `--text` outside gym mode, so the keyboard ring is the ink (≥ 3:1 on every surface), not blue.
- **Acceptance criteria:**
  1. CSSOM: `.exh-stats > div` resolves no background and radius 0; `.exh-stats b` resolves `--font-display`; `.exh-vol` and `.exh-sets` resolve no `--font-mono`. `.sub-modal-sheet`'s `box-shadow` contains no `--plate-blue-rgb` colour.
  2. Focus, with the real `syncFocusTrap` in jsdom:
     - After the real `openExerciseHistory` (35468) adds `.active`, `document.activeElement` is `#exHistoryOverlay`, with `tabindex="-1"`.
     - A Tab keydown through the real `handleFocusTrapKeydown` moves focus to the first focusable inside it.
     - Escape still closes it and returns focus to the opener.
  3. The day sheet still focuses its active day, and the coach panel its input (real openers).
  4. `--focus-ring-color` against `--ground`, `--surface-1` and `--surface-2` is ≥ 3:1 in both themes.
- **Harness:**
  - Must change `recap-*`, `finish-*` (the halo only) and `tday-daysheet-*` (the halo).
  - Add `tabs-exhistory-<theme>-402` and `tabs-search-<theme>-402` to `--tabs` (tooling, same PR).
  - Must stay identical: tabs with no sheet open.
- **Test plan:** new `test-sheet-focus-and-figures.js`. Sabotage: put `items[0].focus()` back in `syncFocusTrap`, and criterion 2 must fail.
- **Files:**
  - `index.html`: 311, 1583, 4118–4163, 8269–8276, `syncFocusTrap` 44313; `APP_VERSION`; `WHATS_NEW`.
  - `sw.js`, the test and `tools/visual/harness.js` (two states).
  - Re-pin with dated notes: `test-dialog-focus-ring.js` and `test-a11y-keyboard-focus.js`. Focus moving from the first control to the dialog is a deliberate behaviour change, with VoiceOver reading the sheet's name first.
- **Risk:** medium, because focus behaviour changes. Before merge, check on the owner's iPhone with VoiceOver on that each sheet announces its title.
- **Status:** done (v3.697, PR #296, merged 2026-11-30).

### UX-58: "Who's training?": the first screen, and the profile switcher
- **Why:**
  - The first screen a new person sees (an empty device) and the profile switcher are both a centred 2.0 card (`.user-picker-box`, 3829) over the empty app.
  - The card has a 25 px Geist title (3834), glass profile buttons (`.user-pick-btn`, 3839), the blue focus box on the first profile, and a pill "Create my profile".
  - It is the app's first impression, and it looks like none of the rest.
  - Render: `unify-7.png`.
- **Options (the owner picks):**
  - **A, a sheet:** the finish sheet's frame from the bottom, the title in the display face at 44 px.
  - **B, a full screen on the ground:** opaque `--ground`, no card. "Who's training?" is in the display face at 64 px, with the promise line under it in 17 px `--text`, and the form at the foot, in thumb reach.
  - **C (recommended):** B when there are no profiles yet (`showUserPicker`, 11159, already knows: it shows the promise only then), and A when switching between profiles.
- **Change (any option):**
  - Profiles are ruled rows with the name in the display face (26 px). The selected one is marked by the ink, not a blue box (UX-57 removes the box on open).
  - The divider "— or —" and the label are 13 px in `--text-2`.
  - The field follows UX-54, and "+ Create my profile" follows UX-53. "Cancel" is a 44 pt text button in `--text`.
  - The quick start (BIZ-01, `.quick-start` inside the same overlay) inherits the frame unchanged.
  - Markup, IDs, `createNewUser` and `switchToUser` are unchanged. For C, `showUserPicker` toggles one class (`is-first-run`) on the overlay.
- **Acceptance criteria:**
  1. Real `showUserPicker()` in jsdom: with an empty user list the overlay has `is-first-run` (C) and `#userPickerPromise` is shown; with profiles, neither.
  2. CSSOM for the chosen option: `.user-picker-title` resolves `--font-display`. `.user-pick-btn` resolves no background, radius 0 and a `--rule` bottom border. No `.user-picker-*` rule reads `--glass-fill` or `--plate-blue`.
  3. The real create flow (fill `#newUserNameInput`, click `#newUserCreateBtn`) still creates the profile and runs the quick start (`test-bl-quick-start*` and the BIZ-17 and BIZ-02 suites stay green).
  4. Contrast: the title, promise and rows ≥ 4.5:1; the field boundary ≥ 3:1 (UX-54).
- **Harness:** must change `firstrun-*`, `firstrun-dark-402-rm` and `tday-firstrun-*` (the picker step is before the shot, so only the profile-made state; check it). Add `tabs-switch-<theme>-402` (the switcher, tooling, same PR). Must stay identical: everything else.
- **Test plan:** new `test-picker-frame.js`. Sabotage: drop the `is-first-run` toggle, and criterion 1 must fail.
- **Files:** `index.html` (3818–3856, 4944, 6445–6470, `showUserPicker` 11159; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, and `tools/visual/harness.js` (one state).
- **Risk:** low. It's the first impression, so the PR shows both states in both themes.
- **Status:** done (v3.698, PR #297, merged 2026-11-30).

### UX-59: History's month: the empty rows after today
- **Why (by design or not):** not by design.
  - `renderHistoryHeatmapMonth` (44641) draws every day after today as an empty cell. The current month therefore shows its first days, then a blank block the height of the rest of the month. On 2 November that is four empty weeks (render `unify-8.png`).
  - Past months have no such gap, and the backdating picker draws the same future days as faint, disabled numerals (`.calendar-cell.future-disabled`, 3671). So it is an accident of reusing the empty-cell markup, not a choice.
- **Options (the owner picks):**
  - **A (recommended):** the rest of the month in faint numerals: `--text-3` at about 55% opacity, `aria-hidden`, not tappable. The month reads as a month, matching the backdating picker.
  - **B:** the grid ends with this week's row, so the card is only as tall as the days so far.
- **Change:**
  - A: one line in `renderHistoryHeatmapMonth`. A future day becomes `<div class="calendar-cell future" aria-hidden="true">${day}</div>`, sharing the picker's future-day style (consolidated into one rule).
  - B: the loop stops at the end of today's week.
  - Either way, the past days, the plate blocks, navigation and `jumpToHistoryDay` are untouched.
- **Acceptance criteria:**
  1. The real `renderHistoryHeatmapMonth` in jsdom, frozen at 2026-11-02:
     - A: the grid holds 30 day cells after the leading blanks, 2 of them interactive and 28 `.future` with `aria-hidden="true"`.
     - B: the grid ends at the Saturday of today's week (7 cells in its last row), with no cell after it.
  2. The October grid (a past month) is byte-identical to v3.646's.
  3. The `[data-jump-date]` cells and their clicks are unchanged (`test-history-heatmap.js` stays green).
- **Harness:** must change `tabs-history-*` and the default `history-*`. Must stay identical: everything else.
- **Test plan:** new `test-heatmap-future-days.js`. Sabotage: restore the empty cell, and criterion 1 must fail.
- **Files:** `index.html` (44641–44670, 3671; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low.
- **Status:** done (v3.699, PR #298, merged 2026-11-30).

### UX-60: Progress unfolded: the lead at phone scale
- **Why:**
  - On the Duo unfolded (904 × 678), the Progress lead (`.progress-lead`, 1637, `max-width:640px`) stretches the e1RM chart across the column.
  - The chart's labels are sized in viewBox units (`.e1rm-axis` 20, `.e1rm-end` 22, 1656; `e1rmChartSvg` 35486, a 600-wide viewBox), so they grow to about 21 px and the chart fills the screen. Meanwhile the next-session line and the muscle ledger drop below the fold.
  - At 402 the same labels are about 12 px.
  - Render: `unify-9.png`.
- **Options (the owner picks):**
  - **A (recommended):** at the open posture only, the lead splits into two columns on the dashboard's own grid.
    - Left: the label, the figure and the chart, which is now about a phone column wide, so the labels are about 14 px.
    - Right: the next-session line and "Sets per muscle this week".
    - The lift chips span both columns.
  - **B:** the lead is capped at one column (`--open-col-w`) and keeps its stacked order. The right half stays empty beside it.
- **Change:**
  - CSS only, inside the existing open-posture media block (6096). A uses `grid-template-columns` and the lead's own children (`.pl-lifts`, `.pl-label`, `.pl-answer`, `.e1rm-chart`, `.pl-next`, `.muscle-ledger`) placed on named rows. B is one `max-width`.
  - 402 is untouched. Markup and `e1rmChartSvg` are unchanged.
- **Acceptance criteria:**
  1. In Chromium at 904 × 678 (the harness's `tabs-progress-dark-904`), the rendered `.e1rm-chart` is ≤ 460 px wide, so `.e1rm-axis` renders ≤ 16 px.
     - A: `.pl-next` and `.muscle-ledger` sit beside the chart, with their top within the first 678 px.
     - B: the lead is ≤ `--open-col-w`.
  2. At 402 × 874 the lead's computed layout is unchanged: the default `progress-*` stay pixel-identical.
  3. `test-progress-lead.js` stays green.
- **Harness:** must change `tabs-progress-dark-904` and the default `progress-*-904`. Must stay identical: every 402 state.
- **Test plan:** the CSSOM half in jsdom (the media block's rules, new `test-progress-lead-open.js`), the geometry half in the harness (criterion 1, a step in `--tabs` that prints the widths). Sabotage: drop the media rule, and the width check must fail.
- **Files:** `index.html` (the open-posture block ~6096–6170, 1637; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, `tools/visual/harness.js` (the width check).
- **Risk:** low (904 only).
- **Status:** done (v3.700, PR #299, merged 2026-11-30).

### UX-61: The floating layer: the rest pill and the undo pill as one surface, stacked
- **Why:** two things float above the tab bar during a session, and neither looks like Today. Renders: `unify-10.png` and `unify-11.png`.
  - **The rest pill** (`#restTimer`, 8047; `.rest-timer`, 1953):
    - UX-29 flattened it (2011–2021: `--surface-2`, the ring in the day's ink), but it is still a 36 px pill.
    - Its time is small Geist, while Today's rest shows the time big in the display face on the day's deep ink (`.cover.is-resting`, 893, UX-08).
    - Its expanded panel's tier label is plate blue (`.rest-timer-panel-tier`, 2032).
    - It shows only when the cover is out of view (UX-29), so it is seen scrolled down Today and on the other tabs.
  - **The undo pill** (`#undoToast`, 8144; `.undo-toast`, 2255):
    - It is a `--radius-pill-lg` capsule with a 13 px message that wraps to two lines ("Logged Bench Press / 185×6"), and a blue "Undo" (2267) whose target is about 26 px tall.
    - Bug: it sits at the **same spot** as the rest pill (both `bottom:calc(var(--above-bar) + 12px)`). When you log a set scrolled down the list, the undo pill covers the running timer for its 5 s (the before frame of `unify-11.png`, second scene).
  - **The "Switch to gym mode?" card** (`#gymOffer`, 8038) also opens here after a first set. UX-17b deletes it, so it is not in this item. Gap 11's after frames show the app without it.
- **Options for the rest pill's fill (the owner picks); everything else is one option:**
  - **A (recommended):** the rest field, a small rest cover.
    - The fill is the day's deep ink (`--spot-deep`, the field `.cover.is-resting` uses).
    - The ring is white with a 28% track, and the time, +15s and × are white (`--on-rest`).
    - Scrolled away from the cover, you still see "resting" in the same colour as the cover.
    - On a white day, `--spot-deep` is `--rule-strong`, so the text takes the cover's own contrast-checked pair. The test checks every day ink.
  - **B:** the neutral floating surface: `--surface-1` with a 1 px `--rule-strong`, the ring in the day's ink as today, the time in `--text`.
- **Change (after UX-17b, so there is no gym mode to carve out; if built before it, scope each rule to `body:not(.gym-mode)` and leave Gym mode as it is):**
  - **One floating surface** for both:
    - `--r-control` radius (no 36 px pill, no 22 px card);
    - the float shadow (one token, `--float-shadow`, consolidating the two literal shadows);
    - for the undo pill, `--surface-1` with a 1 px `--rule-strong`.
    - No blue anywhere: "Undo" is in `--text`.
  - **The rest pill:**
    - The time sits inside the ring in the display face (21 px, stretch 68%, 800, tabular).
    - The width hugs the content, and +15s and × stay 44 pt (UX-33).
    - The expanded panel's tier label goes to `--text-2`.
  - **The undo pill:**
    - The message is one line at 15 px (`white-space:nowrap`; a long exercise name ellipsizes rather than wraps).
    - "Undo" is 15/700 in `--text`, a 44 × 64 pt target behind a 1 px `--rule` divider.
  - **Stacking (the bug fix):** one column above the tab bar, never overlapping.
    - The rest pill is at the bottom (bar + 12, as now), when shown.
    - The undo pill is next: bar + 12 when the pill is hidden (the cover in view, or no rest), else bar + 12 + the pill's height + 8.
    - In CSS this is one set of `bottom` values keyed on `body.cover-in-view`, `#restTimer.active` and `#undoToast.active` (`:has()`, which the app already uses at 6130). No JS layout is needed.
    - Unfolded, both stay centred on the left column (6198), as now.
  - **Unchanged behaviour:** the timings (the undo pill's 5 s, `showUndoToast` 32373; the rest countdown), the IDs, the handlers, `role="status"` with `aria-live="polite"` on both live regions and their announced text, UX-29's step-aside, and the tap targets (made larger, never smaller).
  - **Motion:** the same enter and exit transitions (opacity and translate), now also on `bottom` when the stack shifts (`--dur-ui`, `--ease-out`). Under Reduce Motion the global rule (5086–5088) collapses all of them; nothing new animates without it. The urgent pulse goes with Gym mode (UX-17c).
- **Acceptance criteria:**
  1. CSSOM: `.rest-timer` and `.undo-toast` resolve `border-radius` to `--r-control`. Neither reads `--plate-blue`, `--glass-*` or `--radius-pill*`, and `.undo-toast button` resolves no `--plate-blue`.
  2. Stacking, in Chromium with the real elements:
     - With the cover out of view, `#restTimer.active` and the real `showUndoToast('Logged …', fn)`, the two bounding boxes don't intersect, and the undo pill is above the rest pill.
     - With the cover in view (pill hidden), the undo pill sits at bar + 12.
  3. Contrast, in both themes:
     - Option A: the time and controls ≥ 4.5:1 on `--spot-deep`, for every day ink (red, blue, yellow, green, white, off); the ring ≥ 3:1.
     - Option B: the time ≥ 4.5:1 on `--surface-1`.
     - The undo message and "Undo" ≥ 4.5:1.
  4. Targets: "Undo", +15s and × each ≥ 44 × 44.
  5. Behaviour (jsdom, the real functions):
     - `showUndoToast` still hides after 5000 ms (fake timers), and its undo function runs once on click.
     - `#undoToast` keeps `role="status"` and `aria-live="polite"`.
     - The existing rest-timer suites (`test-backdating-rest-timer-suppression.js`, `test-superset-rest-timer-suppression.js`, `test-rest-cover.js`) stay green.
- **Harness:**
  - Must change: `rest-*` (the pill is hidden behind the cover there, so likely none; say so), `tabs-*` scrolled states if the pill shows.
  - Add three `--tabs` states (tooling, same PR):
    - `tabs-rest-scrolled-<theme>-402`: Today scrolled past the cover, resting;
    - `tabs-undo-<theme>-402`: Log set tapped on the cover;
    - `tabs-undo-scrolled-<theme>-402`: logged, then scrolled, with the rest pill and the undo pill both showing.
  - Must stay identical: every state with neither pill showing.
- **Test plan:** new `test-floating-layer.js`, with the CSSOM, the contrast table and the `showUndoToast` timing in jsdom, plus the stacking geometry as a harness step that prints both boxes and fails on overlap. Sabotage: set `.undo-toast`'s `bottom` back to bar + 12 for every state, and criterion 2 must fail.
- **Files:**
  - `index.html`: 1953–2056, 2246, 2255–2269, 6198; `APP_VERSION`; `WHATS_NEW`.
  - `sw.js`, the test, and `tools/visual/harness.js` (three states and the overlap check).
  - Re-pin with dated notes any suite pinning the rest pill's 36 px radius or the undo pill's blue (grep `test-*.js`).
- **Risk:** low to medium. These are the most-seen surfaces mid-session, and the stacking changes positions, not behaviour. Before merge, check on the owner's iPhone that "Undo" is reachable above the pill.
- **Status:** done (v3.701, PR #300, merged 2026-11-30). The owner's device check (Undo reachable above the pill) is still unconfirmed. The harness prints a stack check on tabs-undo-scrolled.

## Design (UX): the session flow, warm-ups, supersets and drop sets (design-engineer with the exercise-auditor, 2026-11-24)

**The owner, 2026-11-24:** "Something to consider is the look of drop sets, supersets, and the warm up ramp, now that the removal of gym mode is starting, make renderings of how they can all look and if they should be at the colorful top tile or not, plan with the team and let me know". "The colorful top tile" is Today's cover.

- **Renders:** `tools/design/flow/render.js` renders the real app at v3.652, with real taps on the harness fixture's Day 1 ("Upper · Strength", Jordan, Mon 2 Nov 2026). Each option is a prototype applied in memory. The three sheets are in `tools/design/flow/renders/`: `flow-warmup.png`, `flow-superset.png` and `flow-drop.png`.
  - Each sheet shows three live states (in progress, the hand-off, rest) in dark and light at 402.
  - The columns are the current app (which is option B), then A, then C.
  - Two app things are hidden in every frame: the "Switch to gym mode?" card (UX-17b removes it) and the "Heaviest weight yet" banner (the fixture's in-session weight bumps make every Lateral Raise set one).
- **The team:** the exercise-auditor's training-flow view (checked against v3.652) is the recommended option in each item.
- **What shipped is the base:** BL-79 (drop lines in the set sheet, v3.651) and UX-17a (warm-up chips in Today's open exercise, v3.652). Each item below is a change on top of them and keeps their logic.
- **Line numbers** are against `origin/Branch-1` 465afb5 (v3.652). UX-17b is being built now and will move some of them; each item names its functions so they can be re-found.
- **Tap counts:** no option raises the counts in `test-tap-counts.js`. The working set is still one tap on Log in every option.
- **Status:** every item is `needs-owner`, with lettered options. None of them changes BL-79's or UX-17a's logic, percentages or exclusions.

### UX-62: The warm-up ramp on the cover, as one line above Log
- **Why:**
  - UX-17a (v3.652) put the ramp's chips in Today's open exercise. That's in the list, under the cover, so on a barbell day the first thing you do (load the bar for the warm-up) isn't on the screen you're looking at.
  - The cover's Log logs working sets only. The step-first logic (`pendingWarmupChip`, 35047) fed only Gym mode's Log, and UX-17b removes it with the dock.
  - Render: `flow-warmup.png`, Bench Press with today not started and Settings > "Build the ramp in as sets I can log" on.
- **Options (the owner picks):**
  - **A, the ramp takes the cover:** while warm-ups remain, the big number, the plate stack and Log are the warm-up step ("Warm-up 1 of 4 · 45 lb ×8", "Log warm-up"). After the last step, the cover hands over to set 1.
  - **B, as shipped:** the chips stay in the open exercise in Then, and the cover shows set 1 from the start.
  - **C, one slim line above Log (recommended, with the exercise-auditor):** "Warm-up 2 of 4 · 75×5 · Done · Skip", in the cover's ink.
    - The big number and Log stay the working set: the lifter sees the target from the first second, and Log is never a warm-up by surprise.
    - Done ticks the step through the chip's own handler (with its Undo).
    - Skip runs the ramp's own skip-all (`warmupStrip._skipAll`, 36612), which hides the whole ramp for today with one tap.
    - The line goes away after the last step or a skip.
    - No rest takeover between steps (30–60 s is the lifter's own pace).
- **Why C over A:** A puts a 45 lb number where the lifter expects today's target and makes Log mean two things. Mis-logging a warm-up as a working set would corrupt progression, PRs and the ledger. C keeps one meaning per control.
- **One thing the renders raise:** in C the plate stack shows the working weight while you load the warm-up. Option **C+**: while a warm-up step is next, the plate stack (UX-07) draws that step's load and its caption says "Warm-up 2 of 4". The big number stays the working set. That puts the loading help where it's needed and costs no tap. Worth asking alongside C.
- **Change (C):**
  - **Markup:** one `.cover-warmup` row before `.cover-log` (6660), hidden unless the exercise on the cover has a pending warm-up step.
  - **Pending:** `pendingWarmupChip`'s rule: a ready step, and no working set of this exercise logged yet. Keep that helper when UX-17b removes Gym mode's dock, or re-add it as a 6-line pure function. Its test moves with it.
  - **Done:** clicks the step's real chip (the `renderWarmupChips` handler, 34934). That gives the same save, the same Undo toast and the same `warmupsSkipped` path; nothing is copied.
  - **Skip:** calls `warmupStrip._skipAll`.
  - **Style:** 44 pt text buttons in the cover's ink ("Done" outlined, as `.cover-adjust`), and the step in the display face (24 px).
  - **Settings:**
    - With "Build the ramp in as sets I can log" **off** (the default), the cover shows nothing: the ramp stays the advice line in the open exercise, as now. Turning a read-only ramp into a cover control is a separate question for the owner.
    - Clinical programs and any exercise without a ramp show nothing (the existing ramp eligibility, `test-superset-warmup-ramp-eligibility.js`).
- **Acceptance criteria:**
  1. Real `renderWorkout` and `renderUpNext` in jsdom, with the pref on and Bench not started: the cover shows `.cover-warmup` with "Warm-up 1 of 4 · 45×8". `#upNextNumeral` still reads Bench set 1's working weight, and `#upNextLog` is unchanged.
  2. A click on the line's Done ticks step 1 (the real row's `.warmup-done` is checked, saved) and the line advances to "2 of 4". Undo unticks it.
  3. Skip hides every step for today (the real `warmupsSkipped` list), and the line is gone.
  4. After the last step, or once a working set of Bench is logged, the line is gone.
  5. With the pref off, or on an exercise with no ramp, no `.cover-warmup` is rendered.
  6. `test-tap-counts.js` is unchanged: "log the ready set" is still one tap on `#upNextLog`.
  7. Each control is ≥ 44 × 44 and named ("Mark warm-up 75 lb × 5 done", "Skip the warm-up").
- **Harness:** a `--today` state with the pref on and Bench not started (`tday-warmup-<theme>-402`, tooling, same PR).
- **Test plan:** new `test-cover-warmup.js`. Sabotage: render the line with the pref off, and criterion 5 must fail.
- **Files:** `index.html` (cover markup 6625–6677; `renderUpNext` 34429; the warm-up helpers 34934 and 35047; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, `tools/visual/harness.js`.
- **Risk:** low. The working path is untouched.
- **Status:** done (v3.656, PR #253, 2026-11-25). Owner's addition (2026-11-25): a lift with no history builds its ramp from the weight typed on the cover (chooseRampBasis's last source, in memory, `data-ramp-from`).

### UX-63: Supersets: alternate on the cover, and name the next station
- **Why:**
  - The cover already does the right thing: `findNextSetRow` (34409) reads the pair's interleaved rows, so it goes A1 → B1 → A2. And the lead-in set starts no rest (`ex.superTag`, 36460), so you go straight to B.
  - But the cover never says a superset is on. After logging A1, the cover just changes lift. The "Superset · no rest between" line (32251) is only in Then.
  - Render: `flow-superset.png`, DB Curl + Triceps Pushdown.
- **Options (the owner picks):**
  - **A, the pair as one cover:** "Superset", with A's number big and B's smaller beneath.
  - **B, as shipped:** one lift at a time, nothing about the pair on the cover.
  - **C, alternate as now, plus one line (recommended, with the exercise-auditor):** under the prescription, "Then Triceps Pushdown · 60×12 · no rest between", so the lifter can set up the next station. On B's cover it names A's next set; during the pair's rest it names the next lift.
- **Why C over A:** A halves the number (the lifter reads 35 at 64 px instead of 176) and makes "which one does Log log?" a question. C keeps one lift, one number and one tap, and adds only what the lifter needs to walk to the next station.
- **Change (C):**
  - One `.cover-then` line after `#upNextTarget` (6630). It is built from the next unlogged row of the pair that belongs to the other lift (the same rows `findNextSetRow` reads), with that row's own suggestion (its placeholders, as the chips use).
  - Nothing changes in the order or in the no-rest rule.
- **Also (the auditor):** after B, the pair rests for the **heavier lift's** rest, not B's. Today it is B's `getDefaultRestSeconds(ex)` (36474): in the render, 1:30 after Triceps Pushdown. Taking the larger of the pair's two rest targets is a one-line rule change, behind its own criterion. **Owner's call, sub-question (i):** yes, or keep B's.
- **Acceptance criteria:**
  1. Real `renderUpNext` on the fixture with DB Curl next:
     - `.cover-then` reads "Then Triceps Pushdown · 60×12 · no rest between".
     - After the real Log, the cover shows Triceps Pushdown set 1 and the line names DB Curl set 2.
     - No rest timer starts between them (`test-superset-rest-timer-suppression.js` unchanged).
  2. On a lift that isn't in a superset, no `.cover-then`.
  3. On the pair's last set, no line (nothing comes next in the pair).
  4. (If (i) is yes) after B, `restTimerTotal` equals the larger of the two lifts' `getDefaultRestSeconds`.
  5. `test-tap-counts.js` unchanged.
- **Harness:** a `--today` state with the superset next (tooling, same PR).
- **Test plan:** new `test-cover-superset-then.js`. Sabotage: build the line from the same lift's next row, and criterion 1 must fail.
- **Files:** `index.html` (6630, `renderUpNext` 34429, and for (i) 36474; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, `tools/visual/harness.js`.
- **Risk:** low.
- **Status:** done (v3.657, PR #254). Owner's answer (2026-11-24): "All recommended, warm ups on by default". **C**, and **(i) yes**: after the pair, rest for the heavier lift.

### UX-64: Drop set offered on the cover after the last working set (BL-79's Q2 (b))
- **Why:**
  - BL-79 (v3.651) made drop sets work: lines in the set sheet, 25% then 20% lighter, snapped by `computeSuggestedSet`'s drop branch. But reaching one after the last set takes three taps (the logged chip, then Drop set, then Save), and meanwhile the rest timer has already started for the next lift.
  - A drop set is done right after the top set, with no rest.
  - Render: `flow-drop.png`, Lateral Raise.
- **Options (the owner picks):**
  - **A, the drop takes the cover:** after the last working set, the cover becomes "Lateral Raise · Drop 1 of 2 · 35 lb" with "Log drop" and "Skip drop". Then rest, then the next lift.
  - **B, as shipped:** set sheet only. Rest starts, and a drop is the logged chip, then Drop set, then Save.
  - **C, a quiet line (recommended, with the exercise-auditor):** after the last working set of a drop-eligible lift, the cover moves on to the next lift as now, with one line above Log: "Drop set · 35 lb · Lateral Raise · 25% lighter, no rest · Log · Not now".
    - **The new rule:** the rest timer doesn't start until the drop is logged or dismissed.
    - The line goes as soon as rest starts or another set is logged.
- **Why C over A:** most sets aren't followed by a drop, so A would put an optional technique in the cover's main slot after every eligible lift. C offers it for exactly the moment it fits (the last set, before any rest) and costs nothing when ignored. "Not now" is one tap, and logging another set dismisses it too.
- **Change (C):**
  - **Shown only when** `dropSetEligible(ex, program, inDeload)` (30538) is true and the set just logged was that exercise's **last** working set, not backdating.
  - **The weight** comes from the shipped path: `suggestDropWeight(row, loggedWeight, 1)` (35211), with `dropSetCue(name, 1)` (35205) for the small line. If it returns null (nothing lighter is loadable), there's no line.
  - **"Log"** writes drop 1 through the same row path BL-79 uses (`saveExDropSet` via the row's drop inputs, with reps from the cover's reps field or empty → it opens the set sheet on that set with the drop line focused when reps are needed). The open question for the build is whether one tap can log a drop without reps (after failure, reps are the result). The auditor's answer: open the sheet's drop line with the weight filled. That is 2 taps (Log, Save), still fewer than today's 3.
  - **Rest hold:** at the rest start for a real set (36474), when the line is offered, the timer is held: `restHoldForDrop = {slot, seconds}`. It starts with the same seconds on Log or Not now, or when another set is logged. This is the auditor's rule, and it needs a test.
- **Acceptance criteria:**
  1. Real path in jsdom: logging Lateral Raise's last set through `#upNextLog` renders `.cover-drop` reading "Drop set · 35 lb" (from the real `suggestDropWeight`), and `restTimerEndsAt` stays null.
  2. Not now: the line goes, and the rest timer starts with the exercise's own rest seconds.
  3. Log: drop 1 is saved under set 5 (`set.drops[0].weight` = 35) through `saveExDropSet`, and the rest then starts. Never a PR, never in `entry.sets` (BL-79's rule 7 tests unchanged).
  4. Logging any other set while the line shows: it goes, and the held rest starts.
  5. No line on: a non-last set; an ineligible lift (`dropSetEligible` false, e.g. Bench in a deload week, a timed or bodyweight row); backdating; a null suggestion.
  6. `test-tap-counts.js` unchanged; `test-drop-set-suggestion.js` unchanged.
- **Harness:** a `--today` state after Lateral Raise's last set (tooling, same PR).
- **Test plan:** new `test-cover-drop-offer.js`. Sabotage: start the rest timer unconditionally at 36474, and criterion 1 must fail.
- **Files:** `index.html` (cover markup 6660, the rest start 36474, `logUpNext` 34685; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, `tools/visual/harness.js`.
- **Risk:** medium, because the rest timer's start moves. The hold is scoped to that one offered moment and always ends in a start.
- **Status:** done (v3.658, PR #255). Owner's answer (2026-11-24): "All recommended, warm ups on by default". **C**. It is BL-79's Q2 option (b) as its own follow-up item; BL-79 itself stands.

### UX-65: The warm-up ramp is loggable by default
- **Why:** owner, 2026-11-24: "warm ups on by default". "Build the ramp in as sets I can log" (`#warmupSetsToggle`, Settings) is off by default today (`let warmupSetsEnabled = false`, ~33868 at v3.652, with a comment saying it should be asked for rather than arrive in an update). The owner has now asked for it, so new lifters get a guided ramp, and UX-62's cover line shows for everyone.
- **Change:**
  - `warmupSetsEnabled` defaults to `true`. `loadWarmupSetsPref` keeps an explicit stored `'0'` as off: anyone who turned it off stays off. A stored `'1'` or no stored value means on.
  - Update the comment above it to say why the default changed, with a date.
  - No schema change and no migration: the key and its values are unchanged.
  - The `WHATS_NEW` line, written for the user: "Warm-up sets now show as steps you can tick off. Prefer the old advice line? Turn off 'Build the ramp in as sets I can log' in Settings."
- **Acceptance criteria** (real `loadWarmupSetsPref` and `applyWarmupSetsPrefToUI`, with stubbed `window.storage`):
  1. With no stored value, `warmupSetsEnabled` is `true` and the toggle is checked.
  2. A stored `'0'` gives `false` and an unchecked toggle.
  3. A stored `'1'` gives `true`.
  4. The real `renderWorkout` on a barbell day with no stored value renders the loggable ramp rows (DOM count > 0).
- **Test plan:** a new `test-warmup-default-on.js`. Sabotage: restore `= false`, and criteria 1 and 4 must fail. Re-pin any existing test that assumed off-by-default, with a dated note.
- **Files:** `index.html` (~33868; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test.
- **Risk:** existing users who never touched the toggle see warm-up steps appear after this update. The What's New line tells them how to turn it off.
- **Status:** done (v3.655, PR #252, 2026-11-24).

---

## The Today cover usability test (planner, 2026-11-25, against v3.661)

**Where this comes from.** A scripted usability test of the Today cover at v3.658 (Playwright Chromium, 402 × 874 with touch, the harness fixture, the clock frozen and fast-forwarded through rests): six sessions, about 550 taps in 12 runs, light and dark, no page or console errors. The tester's report, screenshots (`shots/`) and repro scripts (`repro.js`, `repro2.js`) were in the coordinator's session scratchpad and are **not in the repo**; each item below quotes the evidence it needs, so it stands alone. Bug numbers (B1–B9) and friction numbers are the report's.

**The owner's decision (2026-11-24, in the coordinator's session).** Asked "Want me to have the team write these up (with the exercise expert checking the weight-progression fix), and move batch 1 ahead of the tab cleanup?", he said "Yes". On 2026-11-25 he set the rule for the weight-creep item (BL-83): "I don't want empty rpe to seem easy, so if none was entered, weight should not go up, but if RPE was entered appropriately, creeping up weight is ok and appropriate".

- **Batch 1** (BL-80 to BL-83) is `ready` and runs before the next unbuilt tab-audit item (UX-41; UX-40 shipped in v3.661). BL-83 changes what is stored, so it waits for the owner's confirmation in the builder session.
- **Batch 2** (UX-66 to UX-73, BL-84 to BL-86) follows batch 1, also before UX-41. These items fix daily logging (the mission's "faster or more trustworthy"); the tab audit is visual consistency and can wait a few builds.
- **Line numbers** are against `origin/Branch-1` 2b2a2a6 (v3.661). Each item names its functions so they can be re-found after drift.
- **What works and stays** (the report): one tap per set; the rest screen; rest timing after warm-ups and supersets; the superset "Then" line on the cover; one-tap warm-up Done and Skip with Undo; the prefilled drop sheet; state surviving tab switches, reloads and backgrounding; Reduce Motion; the finish sheet and Share. No item below may raise a count in `test-tap-counts.js`.

### BL-80: The cover never skips a set: ticks belong to one lift, and Undo takes back the auto-tick (B1, B3)
- **Why:**
  - **B1, the superset skips Triceps set 5.** `findNextSetRow` (index.html:33444) treats a row as finished when `ticked(r)` is true, and `ticked` reads `b.querySelector('input[type=checkbox]')`: the **first** checkbox in the `.exercise-block`. In a superset pair that is always the first lift's box. Logging DB Curl's last set auto-ticks DB Curl (`checkAllSetsCompleteAndAutoCheck`, 35222, scoped correctly to its own `exIdx`), and from then on every Triceps Pushdown row counts as done. Tester's repro (`repro2.js`, fixture Day 1, the first four lifts ticked in the list, then one-tap Log through the pair): the cover goes from DB Curl set 5 to the next block, and Triceps Pushdown set 5 is never offered. In S6 ("accept every suggestion") this cost one set of 40.
  - **B3, Undo on a lift's last set leaves the lift ticked.** `commitSet` (34164) records the row's fields for Undo but not the lift's checkbox. Undo writes the fields back (`writeSetToRow(row, before, true)`), but the auto-tick stays, so `findNextSetRow` skips the undone set. Tester's repro (`repro.js`): one-tap Log through Barbell Row to set 7 (its last), tap the toast's Undo: the row is empty again, Row's checkbox is still ticked, and the cover shows the next lift.
  - Both are the same fault: the cover's "is this set still to do?" reads a tick that isn't that lift's own, current one.
- **Change:**
  - `findNextSetRow`: `ticked(r)` reads the row's own lift's box, `b.querySelector(\`.exercise input[type=checkbox][data-idx="${r.dataset.exIdx}"]\`)` (the selector `renderUpNext` already uses at 33587). For a lone lift this is the same box as now.
  - `commitSet`: also remember the checkbox of the row's lift (`data-idx` = the row's `exIdx`) before the write. Undo writes the fields back, and if that box was unticked before and is ticked now, it unticks it and dispatches `change` (the existing handler at 31544 already supports unticking: it re-saves `completed`, the week key and the day badge).
  - A tick the lifter made by hand is left alone: Undo only reverses a tick the commit itself caused.
  - `renderSetChips` (34020) already scopes its `tickedEx` per lift; no change there.
- **Acceptance criteria** (real `findNextSetRow`, `commitSet`, `writeSetToRow`, `checkAllSetsCompleteAndAutoCheck`, `renderUpNext`, `logUpNext` in jsdom, on markup built like the fixture's Day 1, storage stubbed):
  1. **The tester's superset case.** DB Curl + Triceps Pushdown as a pair, 3 sets each (or the fixture's count). Log through the pair with `#upNextLog`: the cover visits DC1, TP1, DC2, TP2, … and after DB Curl's last set (DB Curl now auto-ticked) the cover shows **Triceps Pushdown's last set**, not the next block. All of Triceps Pushdown's rows end with reps.
  2. **The tester's Undo case.** Barbell Row 7 sets: log sets 1–7 with `#upNextLog`; Row's box is ticked (anchor). Click `#undoToastBtn`: set 7's reps are empty, Row's box is **unticked**, and `#upNextLift` reads "Barbell Row" with `#upNextLabel` "Set 7 of 7".
  3. A lift ticked **by hand** in the list with sets still empty is still skipped by the cover (the existing "I'm done with this lift" behaviour), and Undo of some other set never unticks it.
  4. Lone lifts: unchanged order (the existing `test-today-cover.js` cases pass unchanged).
- **Test plan:** new `test-cover-never-skips.js`. Sabotage: (a) restore the unscoped `querySelector('input[type=checkbox]')` in `ticked`, and criterion 1 must fail; (b) drop the checkbox restore from Undo, and criterion 2 must fail.
- **Files:** `index.html` (`findNextSetRow` 33444, `commitSet` 34164; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test.
- **Risk:** low to medium: the cover's order is the core of a session. Guards: `test-today-cover.js`, `test-cover-superset-then.js`, `test-superset-chips.js`, `test-set-chips.js`, `test-auto-check-sets.js`, `test-tap-counts.js`, `test-exercise-logger.js` (`renderExerciseLogger` also calls `findNextSetRow`).
- **Status:** done (v3.663, PR #262; its Pages deploy failed on GitHub's side, a 500, so it goes live with the next deploy). (Batch 1, owner yes 2026-11-24.)

### BL-81: "Session complete" tells the truth, and the cover offers Finish (B4)
- **Why:** **B4.** In S6 the cover read "Session complete · All 40 sets logged" at **38 of 40**: `renderUpNext` (33542–33548) prints `All ${n.total} sets logged` whenever `findNextSetRow` finds no next row, which also happens when the remaining rows belong to ticked lifts. No finish sheet opened (it opens only on the checkbox `change` that completes the day, 31609), and the cover has no way to open it, so a session that ends that way has no finish, no "Next time", no Share.
- **Change:**
  - **The words:** when there's no next set, `#upNextTarget` reads "All 40 sets logged" only when `n.done === n.total`; otherwise "38 of 40 sets logged".
  - **Finish session:** in that state the cover's Log button reads **"Finish session"** and opens the finish sheet through the same two calls the completing tick makes (`finishSheetModel(list, selectedLogDate, activeProgram)` then `openFinishSheet(model)`). One shared helper is called from both sites (no copied logic). It doesn't tick anything and doesn't write storage.
  - The completing tick still opens the sheet on its own, as now (one opening per completing tick; tapping Finish later reopens it).
  - A rest day and a session with nothing logged show no Finish.
- **Acceptance criteria** (real `renderUpNext`, `findNextSetRow`, `finishSheetModel`, `openFinishSheet` in jsdom):
  1. 40 rows, 38 with reps, the remaining 2 in a ticked lift: `#upNextLift` "Session complete", `#upNextTarget` "38 of 40 sets logged", and `#upNextLog` reads "Finish session".
  2. 40 of 40 logged: "All 40 sets logged", and the button reads "Finish session".
  3. Clicking it opens `#finishSheet` with the model's `sets` = 38 and `planned` = 40 (from the real `finishSheetModel`), and `#upNextLog` doesn't commit anything (a `commitSet` spy stays at 0).
  4. Real-call count (comments stripped): the shared helper is called from the completing tick and from the cover; `openFinishSheet(` is called only inside the helper.
  5. With a next set, the button reads "Log set" and `test-tap-counts.js` is unchanged.
- **Test plan:** extend `test-finish-sheet.js` (criteria 3, 4) and a new `test-cover-finish.js` (1, 2, 5). Sabotage: print `All ${n.total}` unconditionally, and criterion 1 must fail.
- **Files:** `index.html` (`renderUpNext` 33542; `logUpNext` 33847; the completing tick 31609; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the tests.
- **Risk:** low. Guards: `test-finish-sheet.js`, `test-today-cover.js`, `test-tap-counts.js`.
- **Status:** done (v3.664, PR #263; deployed with v3.663). (Batch 1; after BL-80.)

### BL-82: The PR moment: once per lift per session, an inline mark mid-workout, never over Undo or Share (B2)
- **Why:**
  - **B2.** "Heaviest weight yet" covered the Undo toast for 5 s, and covered the finish sheet's Share. The tester counted **31 PR banners in one session** (Friction #3).
  - **2–3 calls per set.** `writeSetToRow` (33934) dispatches `change` on weight, RPE and reps in turn; each runs the row's `saveNow` (35399), which saves and, when `result.isPR`, calls `triggerCelebration` (35432). The weight change alone can be a "PR", so one set fires up to three banners.
  - Every in-session weight bump on an accessory (the fixture's Lateral Raise climbed 5 lb a set) is a new "heaviest weight yet", so the banner fires on almost every set. BL-83 removes most of that climb; this item makes the moment correct whatever the numbers.
  - UX-09b (slot 54) owns the finish sheet's flood. Its criterion 4 ("`triggerCelebration` … exactly once per PR") moves here; UX-09b keeps the flood and its motion.
- **Change:**
  - **One call per set:** the PR reaction runs only on the save that makes the row a real set (`isRealSet`, the same gate the rest timer uses), not on each field's change.
  - **Once per lift per session:** a per-session set of lift keys (`exKey(activeProgram, activeDay, slot, subVariant)` + `selectedLogDate`, in memory) marks a lift celebrated; later PRs on that lift that session get the inline mark only.
  - **Mid-workout, inline:** while the session is under way, a PR shows as the row's existing `set-status-pr` mark (35429) and as a small "PR" tag on that set's chip and the cover's logged chip. No `#celebrateBanner`. Today's PRs are already on the finish sheet (`finishSheetModel`'s best set, UX-09a), which is where the moment lands.
  - **Never over Undo or Share:** `triggerCelebration` doesn't show while `#undoToast` is active or `#finishSheet` is open. Other callers (the streak milestone, graduation) keep their behaviour otherwise.
  - Not on clinical programs, as now.
- **Acceptance criteria** (real `wireSetRow`'s `saveNow` through `commitSet`, `saveExSet` stubbed to `isPR:true`, real `triggerCelebration`):
  1. One one-tap Log of a PR set: the celebration path runs **0** banner calls and the row shows `.set-status-pr`; the chip shows the PR tag.
  2. A `triggerCelebration` spy counts at most **1** per set for any caller path that still celebrates (the sabotage below shows 3).
  3. Two PR sets on the same lift in one session: the second gets the inline mark and no extra celebration.
  4. With `#undoToast.active`, a `triggerCelebration` call doesn't add `active` to `#celebrateBanner`; same with `#finishSheet` open.
  5. The streak milestone (`checkStreakMilestone`) still shows its moment when no toast or sheet is up (`test-moments.js` unchanged).
- **Test plan:** new `test-pr-moment-once.js`; `test-moments.js` must pass unchanged. Sabotage: call the PR branch on every field change again, and criterion 2 must fail (3 calls).
- **Files:** `index.html` (`saveNow` 35399–35440, `triggerCelebration` 31811, `renderSetChips` 34020, `renderCoverChips` 33788; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Re-pin with a dated note any suite that expected a banner per PR set (the ten `triggerCelebration` suites listed in UX-30 stub it; read them first).
- **Risk:** medium: the PR moment changes. The PR itself, its storage and the timeline are untouched (`reconstructAllPRs`, `test-pr-timeline.js`). Mark UX-09b's criterion 4 as moved here when this ships.
- **Status:** shipped in v3.665 (PR #264), awaiting the owner's merge. (Batch 1, owner yes 2026-11-24.) UX-09b's criterion 4 (one celebration per PR) is covered here.

### BL-83: No invented RPE: one-tap Log saves only an RPE the lifter entered, and no RPE never raises the weight (Friction #1) — **stored-data change**
- **Why (the tester's evidence):**
  - **The loop.** One-tap Log saved an RPE nobody entered (8 or 9), and the set-to-set engine raised the weight on that echo. **Lateral Raise went 25 → 45 lb in one session.** In S2 a beginner's very first Squat set (95 × 6, no RPE touched) was followed by "Go up 5 — 6 reps last set".
  - **The owner's rule (2026-11-25):** "I don't want empty rpe to seem easy, so if none was entered, weight should not go up, but if RPE was entered appropriately, creeping up weight is ok and appropriate".
- **Where the RPE comes from (traced at v3.661):**
  - **The fill.** `fillSetLogger` (index.html:33816) fills every tile, RPE included, with `numericPlaceholder(src) || (prevSrc ? prevSrc.value : '')` (33828). The row's RPE placeholder is **last session's RPE for that set** (`placeholderSet.rpe`, rendered at 31321 from `priorSetForSlot`, 29979), and `prevSrc` is **the set just logged today**. So one RPE, once entered or once invented, echoes into every later set. `fillSetLogger` serves both the cover (`renderUpNext` → 33580) and each open exercise's logger (`renderExerciseLogger`).
  - **The save.** `logUpNext` (33847) → `readSetLogger` (33838, reads the filled RPE) → `commitSet` (34164) → `writeSetToRow` (33934) writes it into `.ex-rpe` and fires `change` → `saveNow` → `saveExSet(…, rpeInput.value, …)` (35419; `saveExSet` at 30560) **stores it**.
  - **The echo also shows** as a selected "Reps left" pill on the rest screen (`renderCoverSteppers`, 33744), so it looks entered.
  - **Not the source:** a one-tap **chip** writes no RPE (`setChipValues` returns `rpe:''` for an unlogged set), and the set sheet starts with no pill selected unless the row has one (34253).
- **Where stored RPE is read:**
  - **Set to set:** `renderSetChips` (34020) → `recommendNextSet` (33984): `easyEnough = rpe == null || rpe <= 8`. A missing RPE counts as easy. This is the raise the owner's rule forbids.
  - **Between sessions:** `buildPastSessions` (29510) → `analyzeProgressionSignal` (29358):
    - one session with every set at the top and RPE ≤ 8 → increase (29471);
    - two sessions at the same weight, every set at the top, RPE ≤ 8.5 **or not logged** → increase (29479, BL-08 / audit H-2);
    - RPE 9+ for 3 sessions with no gain → the deload nudge (≈29383);
    - RPE 10 → the decrease rule (≈29407);
    - the clinical gate: ≤ 7 in both sessions, and no number at all without RPE (29449).
  - `computeSuggestedSet` (30033): RPE mode loads from e1RM at the week's target (BL-34's RPE-adjusted e1RM uses a logged RPE where there is one); branch 4 (30161) is the one-session rep-only nudge.
  - An invented 8 therefore fast-tracks the one-session increase, and an invented 9 can trigger the deload nudge or block the clinical gate. The fix makes all of these read only what the lifter said.
- **Change:**
  1. **Nothing invented is stored.** `fillSetLogger` never fills the RPE tile's value. Last session's or the previous set's RPE may show as the tile's **placeholder** (ghost text), which `readSetLogger` doesn't read. The "Reps left" pills start unselected. An RPE reaches storage only when the lifter types it, taps a Reps-left pill (`setCoverRepsLeft`, 33758), or picks one in the set sheet.
  2. **No RPE never raises the weight within a session.** In `recommendNextSet`, `easyEnough` becomes `rpe != null && rpe <= 8`. With the top of the range hit and no RPE, the call is `{dir:'same'}` with the why **"Add how hard it felt to let the weight go up"**. That shows in the cover's existing quiet `#upNextWhy` line (33573) and the chip's spoken label; no new element.
  3. **An entered RPE works as today.** Top of the range at an entered RPE ≤ 8 → up one loadable step, again on later sets if the RPE keeps justifying it. **No once-per-session cap** (owner, 2026-11-25). Entered 8.5–10 → stay.
  4. **A set with no RPE is still a full set:** saved with reps and weight, counted for volume, history, PRs and the session's numbers, and its reps count toward the rep target (an unchanged "aim for N reps" call below the top).
  5. **No migration.** Existing stored RPEs stay as they are (they can't be told apart from entered ones, and deleting a real one would be worse). `SCHEMA_VERSION` is unchanged; the stored set shape is unchanged (`rpe` is simply absent or empty more often).
- **How the rule meets the programs' rep-based rules (the exercise-auditor's check, against `planning/program-audit.md`):**
  - **Within a session**, no program progresses on reps alone except through `recommendNextSet`, which this item changes. So no RPE now means no raise mid-session, everywhere.
  - **Between sessions**, double progression (BL-08, audit H-2) is rep-based by design: "Increase when every working set ≥ top rep at the same load in 1 session with average RPE ≤ 8, or in 2 consecutive sessions if RPE wasn't logged." That documented rule is **kept intact**. Its effect here: a lifter who never enters RPE no longer gets the one-session fast track that an invented 8 gave them, and goes up only after two sessions with every set at the top, which is the audit's rule as written. Branch 4 (the field's one-session nudge, 30161; H-2 "needs all sets at the top as well") and the clinical gate (no number without RPE, 29449) are unchanged.
  - **Evidence:** RPE-based load selection works when the RPE is the lifter's own report: Helms et al. 2018 found RPE-based loading at least as effective as %1RM in trained men ([Front. Physiol. 9:247](https://pubmed.ncbi.nlm.nih.gov/29628895/)). But self-reported reps-in-reserve is imperfect even then: lifters under-predict reps to failure by about 1 on average, more so far from failure and on higher-rep sets ([Halperin et al. 2022, Sports Med 52:377](https://pubmed.ncbi.nlm.nih.gov/34542869/)). A number the lifter never gave carries no information, so it can't justify a raise, and a two-session rep rule is the conservative, documented fallback.
  - **Question for the owner (doesn't block):** does "if none was entered, weight should not go up" also cover **next session**? This item reads it as within a session (the creep the tester saw), and keeps the documented between-session rule, because a lifter who never enters RPE would otherwise never progress. If he wants it stricter, that's a follow-up item that changes `analyzeProgressionSignal`'s no-RPE path and branch 4.
- **Acceptance criteria** (real `fillSetLogger`, `readSetLogger`, `logUpNext`, `commitSet`, `writeSetToRow`, `renderSetChips`, `recommendNextSet`, `renderUpNext` and the row's real `saveNow` → `saveExSet` over stubbed `window.storage`; markup from the fixture's Lateral Raise, prior session stored with RPE 8 on every set so the placeholder is numeric):
  1. **The tester's case.** Lateral Raise at **25 lb**: log every set with one tap on `#upNextLog`, touching nothing else, reps reaching the top of the range: every stored set has no RPE (`rpe` absent, null or `''` in the stored JSON), and the cover's weight (`#upNextWeight`, `#upNextNumeral`) is **25** before every set. After a set at the top, `#upNextWhy` reads "Add how hard it felt to let the weight go up".
  2. **Entered RPE 6.** Same lift, RPE 6 typed in `#upNextRpe` on a set at the top: that set is stored with `rpe` 6, and the next set's suggestion is 25 + one loadable step (`loadStepFor`, 30 with a 5 lb dumbbell increment), why "Go up 5 — 15 reps at RPE 6 last set" (or the lift's top rep). Entering RPE 6 again at 30 at the top raises again (no session cap).
  3. **Entered RPE 9 and 10.** At the top of the range: the next suggestion stays at the same weight (`dir:'same'`).
  4. **The ghost.** After the RPE 6 set, the next set's `#upNextRpe` has `value === ''` and the Reps-left pills are all `aria-checked="false"`.
  5. **Still a set.** The no-RPE sets count in `finishSheetModel`'s `sets` and in `sessionShareStats`.
  6. **Between sessions unchanged:** `analyzeProgressionSignal` with two no-RPE sessions, same weight, every set at the top → `increase`; with one such session → no increase from the RPE ≤ 8 path. Existing BL-08/BL-02 suites pass unchanged.
- **Test plan:** new `test-no-invented-rpe.js`. Sabotage: (a) restore the RPE fill in `fillSetLogger` (`numericPlaceholder(src) || prevSrc.value` for `rpe`), and criteria 1 and 4 must fail (stored RPE 8; the weight climbs); (b) restore `rpe == null ||` in `recommendNextSet`, and criterion 1 must fail on the weight. **Re-pin with a dated note (owner's rule, 2026-11-25):** `test-next-set-recommendation.js` lines 29–30 ("beat the range, RPE optional" and the single-target case expect `up` with no RPE; they become `same` with the new why). Read `test-today-cover.js`, `test-set-chips.js`, `test-exercise-logger.js`, `test-step-up-cheer.js` and `test-tap-counts.js` first; they should pass unchanged.
- **Files:** `index.html` (`fillSetLogger` 33816, `recommendNextSet` 33984, `renderCoverSteppers` 33735; `APP_VERSION`; `WHATS_NEW`, written for the lifter: "Log set no longer fills in an RPE for you. Add how hard a set felt (Reps left, or RPE) and the app can raise the weight for the next set."), `sw.js`, the new test, the re-pin.
- **Risk:** medium. What is stored changes (fewer RPEs), and lifters who never enter RPE progress more slowly mid-session, by design. MKT-23's cheer ("only when `computeSuggestedSet` really raised the weight") reads between-session raises and is unaffected. The readiness card's RPE average (`READINESS_RPE_HIGH`) sees fewer values; it already handles missing RPE.
- **Between sessions (owner, 2026-11-25, "Your recommendations please"):** the documented double-progression rule stays as it is. With no RPE entered, a lift still goes up after two sessions in a row with every set at the top of the range.
- **Status:** shipped in v3.666 (PR #265, stacked on #264), awaiting the owner's merge. **Stored-data change, confirmed by the owner in the builder session (2026-11-25):** "I confirm BL-83 as written: if I don't enter an RPE, Log set stores none and the weight doesn't go up for the next set; if I enter one, the weight can go up whenever it justifies it, with no limit per session; existing RPEs stay as they are, and the between-session rule stays as documented." That also answers the question above: the between-session rule stays as documented (no change to `analyzeProgressionSignal`'s no-RPE path or branch 4).

### UX-66: A cover chip opens the set sheet; only "Log set" commits (Friction #2)
- **Why:** the cover's chips (`renderCoverChips`, 33788) forward a tap to the real list chip (`#upNextChips` click handler, 34604), and a **ready** list chip commits its set in one tap (34182, `logSetChip`). On the cover that puts a second commit button beside Log: the tester logged a set by tapping the ready chip to look at it (`s1-*-07-chip-tap-logged.png`).
- **Change:** a cover chip, in any state, opens the set sheet on its set (`openSetSheet(row, realChip)`), as a pending or logged chip already does. Only the sheet's "Log set" or the cover's Log commits. List chips in Then keep one-tap logging (v3.298, with Undo); this is the cover only.
- **Acceptance criteria:**
  1. Real handler: clicking the cover's `.cover-chip.is-ready` opens `#setSheet` on that set, and a `commitSet` spy stays at 0.
  2. Then the sheet's Save ("Log set") commits exactly once.
  3. Clicking a ready chip in `#exerciseList` still commits in one tap (`test-set-chips.js` unchanged).
  4. `test-tap-counts.js` unchanged (its "log the ready set" is `#upNextLog`).
- **Test plan:** new `test-cover-chip-sheet.js`. Sabotage: restore `real.click()`, and criterion 1 must fail.
- **Files:** `index.html` (34604; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Long-press on a cover chip already opened the sheet; now a tap does too.
- **Status:** shipped in v3.667 (PR #266), awaiting the owner's merge. (Batch 2.)

### UX-67: Log stays in one place: the cover's action row pinned to a bottom band (Friction #4)
- **Why:** "Log set" moved **278 px** during a session, and its centre was in the top half of the screen in **23 of 39** logging moments. Its height depends on what sits above it: the hint, the cheer, the superset line, the numeral's size, the plate stack, the warm-up and drop lines (cover markup 5821–5883). During rest, +30 s and Skip rest (5852–5854) sit somewhere else again.
- **Options (the owner picks; a large visual change):**
  - **A, a bottom band inside the cover (recommended):** the cover fills the first screen (`min-height` to the tab bar, as a field), and its last row is a fixed-height band: Log set and adjust, or during rest +30 s and Skip rest, in the same spot. The variable lines (hint, cheer, Then, warm-up, drop) sit above the band and push the numeral up, never the band down. Scrolling down to Then scrolls the band away as today, and UX-61's floating layer is untouched.
  - **B, a sticky band fixed to the viewport above the tab bar,** which stays while scrolling Then. Always reachable, but it stacks with UX-61's rest and undo surface and covers list rows, and every sheet and toast has to avoid it.
  - **C, as now.**
- **Why A:** it fixes the measured problem (the button's height moves) with one layout rule and no new floating layer; B duplicates what UX-61 is building and costs screen on every scroll.
- **Change (A):** the cover becomes a column with the band last (`margin-top:auto`); `#coverRest`'s two buttons render in the band's place while resting; the drop and warm-up lines move above the band. No handler changes.
- **Acceptance criteria (A):**
  1. Harness at 402 × 874, dark and light: `#upNextLog`'s centre `y` is the same (±2 px) in `tday`, `tday-warmup`, `tday-dropoffer`, the superset state and a first-time lift, and is in the bottom 40% of the viewport.
  2. In a rest state `#coverRestSkip` sits at the band's position (±2 px of Log's centre).
  3. At 320 × 568 the band is still fully on the first screen.
  4. `test-tap-counts.js` unchanged; no listener moves (same elements).
- **Test plan:** CSSOM test of the band rules (new `test-cover-band.js`) plus the harness positions as PR evidence (contact sheet required). Sabotage: remove `margin-top:auto`, and criterion 1's spread returns.
- **Files:** `index.html` (cover CSS near 1080, markup 5821–5883; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** medium: the cover's look changes on every screen. Guards: `test-today-cover.js`, `test-rest-cover*.js`, `test-cover-warmup.js`, `test-cover-drop-offer.js`, `test-plate-stack.js`.
- **Status:** shipped in v3.675 (PR #274), awaiting the owner's merge. Owner's answer (2026-11-25): **A**, Log pinned in a bottom band of the cover.

### UX-68: The drop offer: accessories only, and its held rest releases by itself (amends UX-64)
- **Why:**
  - The offer came after **heavy compounds** (the tester saw it after Overhead Press and Bench, `s1-*-16-drop-offer-ohp.png`). `dropSetEligible` (29754) allows any labelled lift that isn't speed, clinical or deload work, so a 4×4-6 Bench qualifies. Drop sets are an accessory technique; heavy compounds taken near failure and then stripped are a fatigue and safety cost for little extra growth (the auditor's view, consistent with BL-79's own "isolation and machines" examples).
  - **Ignoring it means no rest timer runs:** UX-64 holds the rest until Log or Not now (`holdRestForDrop`, 33698), so a lifter who just walks away gets none.
  - **A reload during the offer loses the held rest** (B9): `coverDropOffer` (33647) is memory only, so neither the offer nor its rest survives.
- **Change:**
  - **Accessories only:** the cover offers a drop only where `targetRirLabel(ex, program, inDeload) === RIR_TARGETS.isolation` (the app's existing compound/isolation split, `COMPOUND_CATEGORIES`). The set sheet's Drop set (BL-79) keeps its wider eligibility.
  - **Auto-release:** an unanswered offer ends after **20 s** and starts the held rest with the time already passed counted (rest ends 20 s sooner than a fresh start would, as if it had started at the set).
  - **Reload:** when an offer is made, the held rest is written to the existing rest-timer state (`REST_TIMER_STATE_KEY`, 32866) as `{held:true, seconds, label, heldAt}`; `restoreRestTimer` (32884) starts it from `heldAt`. The offer itself isn't restored. Transient state in an existing key, not user data.
- **Acceptance criteria** (real `noteSetForCoverDrop`, `holdRestForDrop`, `endCoverDrop`, `startRestTimer`, `restoreRestTimer`, fake timers):
  1. Bench Press 4×4-6 last set: no `.cover-drop` and the rest starts at once. Lateral Raise last set: the offer shows (UX-64's criterion 1 unchanged).
  2. No answer for 20 s: the offer goes, and `restTimerEndsAt` equals set time + rest seconds.
  3. Reload during the offer (state written, page script re-run): a rest is running, ending at set time + rest seconds.
  4. `test-cover-drop-offer.js` and `test-drop-set-suggestion.js` pass, re-pinned only where a compound was the eligible example (dated note).
- **Test plan:** extend `test-cover-drop-offer.js`. Sabotage: drop the isolation check, and criterion 1 must fail on Bench.
- **Files:** `index.html` (`noteSetForCoverDrop` 33676, `endCoverDrop`, `persistRestTimer` 32877, `restoreRestTimer` 32884; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** medium (the rest start). Guards: `test-cover-drop-offer.js`, `test-rest-timer*.js`, `test-backdating-rest-timer-suppression.js`.
- **Status:** shipped in v3.668 (PR #267), awaiting the owner's merge. (Batch 2.)

### UX-69: Which lift the cover shows while a drop is on offer
- **Why:** with UX-64's option C (the owner's pick, 2026-11-24) the cover moves to the next lift and the drop line sits above that lift's Log: "Drop set · 35 lb · Lateral Raise" over "Cable Fly · Set 1 of 3". The tester read it as the next lift's drop (Friction #5, `s1-*-17-drop-offer-lat.png`) and in one run logged Cable Fly's set while meaning the drop. This revisits a recorded owner pick, so it's his call.
- **Options:**
  - **A, as shipped (C):** next lift on the cover, the drop line above Log.
  - **B, hold the cover on the finished lift for the offer's life (recommended):** while the offer is open (at most 20 s with UX-68), the cover's lift line and numeral stay on the finished lift ("Lateral Raise · Drop set", "35 lb"), with the drop line's Log drop and Not now; when it ends the cover moves on. Log set is hidden for those seconds so there's one action.
  - **C, UX-64's option A** (the drop takes the cover as a full step after every eligible lift).
- **Why B:** one lift on the cover at a time, as everywhere else; after UX-68 it lasts at most 20 s and only after accessories.
- **Acceptance criteria (B):** while `coverDropOffer` is set, `#upNextLift` is the offer's lift and `#upNextLog` is hidden; after Not now, the 20 s release or Log drop, `#upNextLift` is the next lift and Log shows. `test-tap-counts.js` unchanged.
- **Test plan:** extend `test-cover-drop-offer.js`. Sabotage: render the next lift during the offer, and the criterion must fail.
- **Files:** `index.html` (`renderUpNext` 33493, `renderCoverDrop` 33652; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test; harness contact sheet.
- **Risk:** low to medium.
- **Status:** shipped in v3.676 (PR #275), awaiting the owner's merge. Owner's answer (2026-11-25): **B**, the cover stays on the finished lift while its drop is offered (at most 20 s). Builds after UX-68.

### UX-70: A first-time lift says what Log will do (Friction #6 and #7)
- **Why:**
  - On a lift with no history the cover's numeral shows the **target** ("5 reps", "×12-15") in the same face as a logged value, and Log does nothing visible: with no reps, `logUpNext` (33852) opens adjust and focuses reps, silently. The tester's S2 beginner: 9 taps to the first working set; S6: "Log did nothing on Cable Fly (12-15 reps)".
  - The rest steppers for a first-time lift start at **0 lb and 0 reps** (`renderCoverSteppers`, 33742: `|| '0'`).
- **Change:**
  - With nothing to log yet, the numeral carries a "Target" label (`.cover-of`-style small caps above it) and the reps read as the range ("12–15 reps").
  - Log's label says what it will do: **"Enter weight"** (or "Enter reps" on a no-weight lift) when the set isn't loggable; "Log set" once it is. The action is the same as now (open adjust, focus the field), but now the label promised it.
  - The steppers show "–" instead of 0 when the field is empty; the first tap of + on weight starts at the bar (barbell) or one loadable step (`loadStepFor`), not at 0 + step.
- **Acceptance criteria:**
  1. Real `renderUpNext` on a first-time Cable Fly 3×12-15: the numeral area has the "Target" label, `#upNextLog` reads "Enter weight"; clicking it opens `#upNextFieldsWrap` and focuses `#upNextWeight`; no commit.
  2. After typing 30 and 12, the label reads "Log set" and one click commits 30 × 12.
  3. A lift with a suggestion shows no "Target" label and "Log set" (`test-today-cover.js` unchanged).
  4. Empty weight: `#coverStepWeight` reads "– lb"; one + on a barbell lift gives the bar weight.
- **Test plan:** new `test-cover-first-time.js`. Sabotage: keep "Log set" unconditionally, and criterion 1 must fail.
- **Files:** `index.html` (`renderUpNext`, `renderCoverNumeral` 33595, `logUpNext`, `renderCoverSteppers`, `stepCoverField`; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Guards: `test-today-cover.js`, `test-tap-counts.js`, `test-first-set-hint*.js`.
- **Status:** shipped in v3.669 (PR #268), awaiting the owner's merge. (Batch 2.) The label is sentence case, not small caps (test-label-floor forbids forced uppercase).

### UX-71: Timed and cardio rows log with one tap (B8)
- **Why (B8):**
  - Labels: the cover appends " reps" to every prescription (`renderUpNext`, 33568: `${target} reps`), giving **"4×45s reps"** on Plank and **"20 min reps"** on Incline Walk; the numeral reads "45s reps".
  - **Log does nothing on Plank:** the reps tile is empty (no numeric suggestion), so `logUpNext` opens adjust.
  - **Incline Walk logged "0×20"** in one run (`s4-*-11`): a distance tile with no value and the minutes in reps.
- **Change:**
  - The prescription line keeps the unit the program wrote ("4 × 45 s", "20 min"), adding "reps" only when `getSetFieldUnit(ex.sets)` (27827) is reps.
  - A timed or minutes row with an empty reps tile fills it from the prescription (45, 20), so the numeral reads "45 s" / "20 min" and Log reads **"Log 45 s"** / **"Log 20 min"** and commits in one tap, as any other set. (A countdown timer for holds is a possible later item, not this one.)
  - Distance stays optional (BL-55) and is never written as 0.
- **Acceptance criteria:** real `renderUpNext` + `logUpNext`: Plank 4×45s → `#upNextTarget` "4 × 45 s", `#upNextLog` "Log 45 s", one click stores reps 45 with no weight; Incline Walk 20 min → "Log 20 min", stored reps 20, no weight and no distance; a reps lift unchanged.
- **Test plan:** new `test-cover-timed-rows.js`. Sabotage: restore `${target} reps`, and the label criterion must fail.
- **Files:** `index.html` (`renderUpNext` 33568, `fillSetLogger`, `renderCoverNumeral`; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Guards: `test-cardio-distance-gate.js`, `test-today-cover.js`, `test-tap-counts.js`.
- **Status:** shipped in v3.670 (PR #269), awaiting the owner's merge. (Batch 2.)

### UX-72: Bodyweight and AMRAP sets read as what they are (Friction #9)
- **Why:** Pull-ups (or assisted), 4×AMRAP, has a weight field for added load; the cover showed **"0 lb ×11"**, the weight tile "lb", the rest stepper "0 lb", and the prescription **"4×AMRAP reps"**.
- **Change:**
  - On a lift whose name or library entry marks it bodyweight-loadable (the rows that have a weight field but default to none), a weight of 0 or empty shows as **"BW ×11"**; with weight, "BW +25 ×8". The weight tile and stepper are labelled **"Added weight"**. Stored values unchanged (0 or empty stays as it is).
  - AMRAP: the prescription reads "4 sets · as many reps as you can"; the numeral shows last time's reps, else "AMRAP".
- **Acceptance criteria:** real `renderUpNext`: Pull-ups with weight 0 and reps 11 → numeral "BW ×11", tile label "Added weight"; with 25 → "BW +25 ×8"; `#upNextTarget` "4 sets · as many reps as you can"; Bench unchanged.
- **Test plan:** new `test-cover-bodyweight.js`. Sabotage: print the weight unconditionally, and the "BW" criterion must fail.
- **Files:** `index.html` (`renderCoverNumeral` 33595, `renderUpNext`, `renderCoverSteppers`; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Guards: `test-noweight-consistency.js`, `test-today-cover.js`.
- **Status:** shipped in v3.671 (PR #270), awaiting the owner's merge. (Batch 2.)

### BL-84: Editing a set never acts like logging one (B5, B6, Clear set)
- **Why:**
  - **B5.** First-time lift: the beginner typed 95 lb and 6 reps, tapped the warm-up's Done, then Log: **nothing logged**. The Done re-renders the workout, and `renderUpNext` → `fillSetLogger` refills the cover's tiles from the row (no suggestion, so reps go empty), while the numeral still read "95 lb ×5". UX-62 kept typed fields only in the weight-change path (34541).
  - **B6.** Editing set 1 (5 → 4 reps) through its chip's sheet restarted the **full** 4:00 rest, and the toast said "Logged Bench Press 182.5×4". `saveNow` (35399) starts the rest on every save that is a real set; `commitSet`'s toast always says "Logged".
  - **Clear set leaves the rest running** (B9): Clear (34460) empties the row but the rest it started keeps counting.
- **Change:**
  - `renderUpNext` keeps whatever the lifter typed in the cover's tiles while the cover still points at the same set (`card.dataset.rowKey` unchanged), the guard `renderExerciseLogger` already uses (`panel.dataset.rowKey === key`). One rule for both loggers.
  - `saveNow` starts the rest only when the row goes from not logged to logged (the `was`/`now` test `noteSetForCoverDrop` already computes; capture it before that call). An edit of a logged set re-saves without touching the timer.
  - `commitSet`'s toast reads **"Updated Bench Press 182.5×4"** when the row had reps before.
  - Clear on the row whose save started the running rest stops it (the timer remembers the row key that started it).
- **Acceptance criteria:**
  1. Real path, first-time lift with warm-ups: type 95 and 6, click `#coverWarmupDone`; `#upNextReps` is still 6 and `#upNextLog` commits 95 × 6.
  2. Edit a logged set's reps through the set sheet: `restTimerEndsAt` unchanged (null stays null; a running rest keeps its end), toast text starts "Updated".
  3. Clear the set that started the running rest: no rest running. Clear another set: the rest keeps going.
  4. A new set still starts its rest (`test-rest-*` suites unchanged).
- **Test plan:** new `test-edit-not-log.js`. Sabotage: drop the `was` check, and criterion 2 must fail.
- **Files:** `index.html` (`renderUpNext` 33493, `saveNow` 35399, `commitSet` 34164, Clear 34460, `startRestTimer` 33072; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** medium (rest start). Guards: `test-cover-drop-offer.js`, `test-backdating-rest-timer-suppression.js`, `test-superset-rest-timer-suppression.js`, `test-cover-warmup.js`.
- **Status:** shipped in v3.672 (PR #271), awaiting the owner's merge. (Batch 2.)

### BL-85: The numbers on the drop and the finish sheet add up (B7, lift count)
- **Why:**
  - **B7.** The drop isn't always 25% lighter: `computeSuggestedSet`'s drop branch (30109) calls `scale()` (30087), which rounds to the **nearest** increment before the snap down. Lateral Raise 45 → 33.75 → **35** (22% off). BL-79's own comment says "rounded and snapped DOWN (a drop rounded up is no drop)".
  - **"7 Lifts" on an 8-lift day.** `sessionShareStats` (31854) counts `.exercise-block`s with a logged set; a superset pair is one block, so DB Curl + Triceps Pushdown count once. The finish sheet and the bib read the same number.
- **Change:**
  - The drop branch takes `parent × factor` and snaps it down to a loadable weight directly (no nearest rounding first): at least 25% (drop 2: 20%) lighter, never under the bar, null when nothing lighter loads. With 5 lb dumbbell steps, 45 → 30. *(Auditor: the studies used 20–30% drops [Sødal 2023]; "at least 25%" is BL-79's shipped intent, and with coarse dumbbell steps the next loadable weight down is the safe side.)*
  - Lifts are counted as distinct lifts (`data-ex-idx`) with a logged set, not blocks.
- **Acceptance criteria:** real `computeSuggestedSet` with a drop signal: 45 lb dumbbell → 30; 100 lb barbell → 75; 185 → 135 (≤ 138.75 and loadable); never ≥ 0.75 × parent for drop 1. Real `sessionShareStats` on a day with a logged pair → `LIFTS` counts both; `finishSheetModel().lifts` matches.
- **Test plan:** extend `test-drop-set-suggestion.js` and `test-finish-sheet.js`. Sabotage: restore `scale()` in the drop branch, and the 45 → 30 case must fail.
- **Files:** `index.html` (30109, 31854; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the tests.
- **Risk:** low. Guards: `test-drop-set-suggestion.js`, `test-cover-drop-offer.js` (its "35 lb" example re-pins to the new figure with a dated note), `test-bib-card.js`, `test-session-share.js`.
- **Status:** shipped in v3.673 (PR #272), awaiting the owner's merge. (Batch 2.)

### UX-73: "Rest of session", the adjust panel closes after Log, and the cover fits 320 px (Friction #10, #11, B9)
- **Why:**
  - **"Then" means two things** (Friction #11): the list header under the cover is "Then" (5925), and the superset line on the cover starts "Then Triceps Pushdown…" (UX-63).
  - **The adjust panel stays open** for the rest of the session once used (Friction #10): `logUpNext` never calls `setCoverAdjust(false)`.
  - **320 px wide:** the big number overflows and the page scrolls sideways (B9); the program line clips ("Strength & Size · Week 4 of 5 · Accumula").
- **Change:**
  - The list header reads **"Rest of session"**. The superset line keeps "Then".
  - After a successful Log, `logUpNext` closes the adjust panel (`setCoverAdjust(false)`). A Log that needs reps still opens it.
  - Below 360 px wide the numeral steps down a size (`.cover-numeral` 1080–1084 get a `max-width` media rule) and the program line ellipsizes; no horizontal scroll.
- **Acceptance criteria:**
  1. `.then-title` text "Rest of session"; `#upNextThen` still starts "Then".
  2. Open adjust, Log: `#upNextFieldsWrap` loses `open`, `#upNextAdjust` `aria-expanded="false"`.
  3. CSSOM: the narrow media rule exists and sets a smaller `.cover-w` size; harness at 320 × 568 (PR evidence): `document.documentElement.scrollWidth <= 320`.
- **Test plan:** new `test-cover-small-fixes.js`. Sabotage: remove the close call, and criterion 2 must fail.
- **Files:** `index.html` (5925, 1080–1084, `logUpNext` 33847; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Guards: `test-today-then.js` (re-pin the header text with a dated note), `test-today-cover.js`.
- **Status:** shipped in v3.674 (PR #273), awaiting the owner's merge. (Batch 2.)

### BL-86: A beginner's first program fits a beginner (Friction #12)
- **Why (S2, the first-run beginner):**
  - The quick start (`quickStartSteps`, 10466) asks goal, days and where. There is **no experience question**.
  - Muscle Gain + 3 days + gym routed to **Powerbuilding** (`quickStartProgram`, 10478): Squat 5×5 on day 1, about 69 min with the extras. `PROGRAM_FIT_SCORES.gain` ranks bodybuilding 95, powerbuilding 92, strength 90; bodybuilding is excluded at ≤ 3 days, so the next best wins regardless of experience.
  - The **recommendation card** then said "Recommended for your goal: **Bodybuilding** … matches a 'Lean & Toned' look" (`renderProgramRec`, 37478): it ignores the quick start's exclusion and quotes a body goal the user never picked (the profile default).
- **Options (the owner picks; A and B change what's stored in the profile):**
  - **A, ask experience (recommended):** a fourth one-tap question, "How long have you been lifting?" (New / under a year / 1–3 years / 3+ years), saved as `experience` on the profile. New and under-a-year lifters never route to `HIGH_INTENSITY_PROGRAMS` (powerbuilding, powerlifting, oly …); for gym goals they get **Strength & Size** at their day count, unless the exercise-auditor picks better. Existing profiles have no `experience` and route as today.
  - **B, no new question, a safer default:** the quick start never routes to powerbuilding, powerlifting or oly (a first program is the moderate one); experienced lifters switch in Settings. No data change.
  - **C, as now.**
  - **For any option:** the recommendation card stays silent until the lifter has trained for 14 days after the quick start, never recommends a program the quick start excluded, and never quotes a body goal the profile doesn't hold. This part could ship on its own if he prefers.
- **Why A:** the evidence on novices is that they progress fast on moderate volume and simple linear or double progression; a 5×5 top lift plus bodybuilding volume is built for intermediates. *(The exercise-auditor must review the program choice for each goal × day count before the build; this item names Strength & Size as the placeholder.)*
- **Acceptance criteria (A):** real `quickStartProgram` with gain, 3 days, gym, New → not in `HIGH_INTENSITY_PROGRAMS` (Strength & Size or the auditor's pick); the same with 3+ years → today's pick; real `renderProgramRec` with a quick-start profile under 14 days → empty; with `bodyGoal` unset → no "look" sentence.
- **Test plan:** extend `test-quick-start.js` and `test-program-recommendation.js`. Sabotage: drop the experience filter, and the New case must return powerbuilding.
- **Files:** `index.html` (10466–10536, 37080, 37199, 37478; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the tests.
- **Risk:** medium: the first screen changes and (A) the profile gains a field.
- **Status:** ready, after the exercise-auditor confirms the program for each goal. Owner's answer (2026-11-25): "Your recommendations please": **A**, add an experience question.

---

## Bring your own routine (project manager, 2026-11-30, against v3.701)

**Where this comes from.** Three agents looked at what happens when a lifter arrives with a routine of their own:
- **The design-engineer** drove the real app.
- **The exercise-auditor** reviewed the code.
- **The market-researcher** compared Strong and Hevy.

The owner approved the team's recommendation on 2026-11-30 ("Go with your recommendations"). Every line number below was re-grepped against `origin/Branch-1` 0b84ab0 (**v3.701**). Each item names its functions so they can be found again after drift. The baseline was green: `check.sh` passed (311 suites).

**What a lifter meets today (design-engineer, real app, v3.701):**
- First run has no "I already have a routine" option (`quickStartSteps`, index.html:10680).
- Creating a program takes 8 taps: Settings › Training Style › "Your own program" (markup 6128–6137, `wireCustomProgramUI` 17010).
- Each exercise is a free-text name plus a "3x10" box, with no library picker (6033–6036). "Add custom exercise" sits below the full-screen cover.
- Days can't be renamed. Every day reads "Day N · Your session" (`makeCustomProgram`, 16283–16295).
- **Right after you create a program, the day picker crashes** until the app is relaunched (BL-87).
- A 4-day × 6-exercise routine takes about **110 taps, 48 typed fields and a relaunch**.
- The Strong/Hevy CSV import (BL-29, v3.637) brings in history only. It doesn't build a routine.

**The auditor's rule, which these items implement.** By default, a lifter's own routine runs as written, with the engine on top:
- **On by default:**
  - double progression within their rep range;
  - PRs and e1RM;
  - the equipment load step;
  - the RPE rules, including the RPE-9+ deload signal, which stays advice only.
- **Opt-in, one switch per program, default off:**
  - goal volume;
  - the 5-week accumulation and deload block;
  - the muscle-based ±1 set (BL-31).
- **From a confirmed library match only:** warm-ups, the RIR label and the drop set.

**The market-researcher's guidance.** Importing a routine is table stakes against Strong and Hevy. Both build routines from a searchable library, and their free tiers cap routines at 3 and 4 (`research.md`, the competitor table). Switchers care most about their history.
- **Don't build** a blank, freeform "just log" mode.
- **Every custom day** keeps a suggested next set.
- **The smallest win** is turning an imported routine into a program.

**Renders** (design-engineer, 2026-11-30): rendered from the real app (v3.701) with a prototype patch in memory, dark and light at 402×874.
- **`builder-1-first-run.png`:** frame 1 is the goal question with "I have my own routine" last, under "Or". Frame 2 is a day screen: name chips, picked rows with their sets, and search results. Frame 3 is the search for "bench". Frame 4 is the routine summary before Start.
- **`builder-2-today-settings-import.png`:** frame 5 is Today on Day 1 with the switch off. Frame 6 is Settings › Training Style, with the routine's own switch, "Your own routines" and "Build a new routine". Frame 7 is "Make it your program?" after a Strong import.
- **Where they are:** both files are in the coordinator's session scratchpad and **not yet in the repo**. The design-engineer commits them to `tools/design/byo/renders/`, and UX-74, BL-89 and BL-93 build to them.

**The owner's four choices** (each is in its item as `needs-owner`, with the recommendation shown; the coordinator brings the answers):
1. **Existing custom programs when the opt-in switch arrives** (BL-88; stored data):
   - **(a), recommended:** existing programs keep volume and deloads on, through a one-time migration flag, while new routines start off;
   - **(b):** everyone goes off.
2. **Imported weights** (BL-97):
   - **(a), recommended:** imported Strong/Hevy history seeds Day 1's suggestions until the first set is logged in Platestep. This amends D6.
   - **(b):** keep D6, so imports never touch suggestions.
3. **Default sets** (BL-98 and UX-74):
   - **(a), recommended:** compound lifts 3×8–12, single-joint 3×12–15;
   - **(b):** 3×10 for everything.
4. **Placement** (UX-74):
   - **(a), recommended:** "I have my own routine" sits last on the goal screen, under "Or". That's what's rendered.
   - **(b):** it sits first.

**Corrected finding, history by name** (design-engineer's point 1, re-checked in code). A new routine already picks up some history by name. `renderWorkout` asks `getFallbackPriorEntry` (index.html:29051) for any row with no history at its own slot (31237–31243). That lookup is by canonical name (BL-54), and it seeds the placeholders, "Same as Last Time", the warm-up basis and the first set's weight (31284–31362; no step-up from another program's entry, 31366). So a new custom "Bench Press" starts from Strength & Size's Bench Press log. *(Read in code; not driven in jsdom.)* What it misses:
- lower-case names (BL-90);
- lifts logged only in another custom program, because `getExerciseLocationIndex` (28996) indexes only authored days, and a custom program's days are empty (BL-96);
- imported history (D6; BL-97).

BL-96 reads keys through `exKeyForLocation`, which BL-52 changes, so BL-96 comes after BL-52.

**Flagged, not fixed:** the library has near-duplicate entries, "Bench Press" and "Flat Bench Press" (`content-exercises.js`). Both show in search (render frame 3). BL-54's `EXERCISE_CANONICAL` already pools their history. Merging the entries is a separate audit item, not part of these.

**Order:**
- **The bug batch** (BL-87 to BL-92): BL-88 waits for choice 1; the rest are `ready`. It runs right after UX-61 (v3.701) and **before BL-52** (roadmap 72a–72f, ahead of 73a). These are trust bugs in a shipped feature, and BL-52 is held only until about 1 December.
- **BL-89 is a stored-data change.** The builder builds it only after the owner confirms it in the builder session.
- **The features** (BL-96, BL-97, BL-98, UX-74, then BL-93) sit **after BL-37 and BL-38** (roadmap 75a–75e). Three of them wait for the owner's choices.
- **Two more items are `parked`:** BL-94 and BL-95.
- **Tap counts:** no item may raise a count in `test-tap-counts.js`. UX-74 adds the routine-building case (≤ 40 taps for 4 × 6).

### BL-87: Creating a program never crashes the day picker
- **Why (design-engineer, reproduced in the real app at v3.701):**
  - **The crash.** Start on a 7-day program, open Settings › Training Style and create "Your own program" with 4 days. The day rail then throws on its next render, and it keeps throwing until the app is relaunched.
  - **The cause.** `wireCustomProgramUI`'s create handler (index.html:17018–17031) sets `activeProgram`, `dayDefs` and `activeDay` and calls `saveActiveProgram`. It never calls `loadDayOrder` (27642), so `dayOrder` still holds the old program's 7 ids. The next `renderTabs` (27841) reads `const d = dayDefs[id]` for `d5`… and throws on `d.label` (27879).
  - **How the selector does it.** Its own `onchange` (17105–17122) does it right: `saveActiveProgram` → `loadDayOrder` → `loadWeekProgress` → `renderTabs` → `renderWorkout`.
- **Change:**
  1. **One helper.** A small `enterProgram(key)` runs, for the newly created program, the same steps the selector's `onchange` runs:
     - set `activeProgram`, `dayDefs` and `activeDay = 'd1'`;
     - `await saveActiveProgram()`, `await loadDayOrder()` and `await loadWeekProgress()`;
     - `renderTabs()`, then `renderWorkout()`.

     The create handler calls it. UX-74's builder will call it too (consolidation: one way into a new program). The selector's `onchange` is left as it is, because it also toggles a dozen cards; that's flagged, not changed.
  2. **`renderTabs` skips an id that has no `dayDefs` entry.** A stale order then can't throw. Nothing else in `renderTabs` changes.
- **Acceptance criteria** (real `wireCustomProgramUI`, `createCustomProgram`, `loadDayOrder` and `renderTabs`, over stubbed `window.storage`, with the real Settings markup):
  1. **The owner's case.** Start with `activeProgram = 'strength'`, 7 days, and `dayOrder` holding its 7 ids. Set `#customProgName` to "My split" and `#customProgDays` to 4, then click `#customProgCreate`:
     - `dayOrder` deep-equals `['d1','d2','d3','d4']`;
     - `renderTabs()` doesn't throw;
     - `#tabs` holds exactly 4 `.tab`;
     - the active tab's `dataset.dayId` is `'d1'`.
  2. **Fresh week state.** After the create, `weekProgress` has no keys from the old program.
  3. **The guard.** With `dayOrder = ['d1','d9']` and `dayDefs` holding only `d1`, `renderTabs()` renders 1 tab and doesn't throw.
  4. **Sabotage:** remove the `loadDayOrder` call from `enterProgram`, and criterion 1 fails (it throws, or renders 7 tabs). Remove the guard, and criterion 3 throws.
- **Test plan:** a new `test-custom-program-create.js`. It's the first suite to drive `wireCustomProgramUI`: no existing suite does (grep).
- **Files:** `index.html` (`wireCustomProgramUI` 17010–17033, the new `enterProgram` beside it, `renderTabs` 27841–27879; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test.
- **Risk:** low. The new path runs only on create, and the selector path is unchanged.
  - **Guards:** the suites that drive `renderTabs` (`test-a11y-keyboard-focus.js`, `test-day-sheet.js`, `test-today-relocations.js`, `test-superset-field-chaining.js`, `test-sheet-focus-and-figures.js`, `test-share-card-privacy.js`) must stay green unchanged.
  - **Tap counts:** creating a program takes no extra tap.
  - Not a stored-data change.
- **Status:** shipped in v3.703 (PR #304), awaiting merge. Reproduced on Branch-1 in Chromium (a 7-day profile, create a 4-day program: `renderTabs` throws on `d.label`, `dayOrder` still 7 ids); fixed on the branch. **Flagged:** the selector's `onchange` still runs its own copy of the steps (left as specified).

### BL-88: Your own program runs as written: no goal volume, block or scheduled deload unless you switch them on
- **Why (exercise-auditor, verified at v3.701):**
  - **The scheduled deload is ungated.** `applyDeloadVolumeReduction` (index.html:28739, called at 31153) cuts a custom routine's sets to 55% whenever `isDeloadWeek()` (16474) says so. That is every 5th counted week of the global counter (`getMesocycleWeek` 16448, from `program-cycle-start`). The BL-01 comment (28436–28444) says outright: "Deload … is not gated".
    - The create path resets the clock (`saveActiveProgram` 16426), so at v3.701 a routine's first scheduled deload lands in week 5, not week 1. The auditor's "week 1" case needs a path that leaves the clock as it is. Either way, the routine's sets drop with no say from the lifter.
  - **Every volume modifier treats custom programs like the lifting programs.** `volumeModifiersApply` (28446) returns true for every custom key, so:
    - `applyGoalVolume` (28362–28399) adds +1 set for muscle gain and caps compounds at 3 sets for performance;
    - `applyAccumulation` (28478) adds block sets in weeks 2–4;
    - `applyMuscleSetAdjust` (28587) and `loadMuscleSetAdjust` (28620) apply BL-31's ±1 set.

    All of that overrides the lifter's own scheme.
  - **The rule.** The auditor's rule, approved by the owner on 2026-11-30, is that a routine runs as written by default. Goal volume, the block and the ±1 set become one per-program opt-in, default off (BL-89 adds the switch).
  - **Benchmark.** Hevy's routines show last time, plus rep-range double progression only with Hevy Trainer (`research.md`, the progression table). Neither Hevy nor Strong rewrites a user's sets. We keep the engine's progression on top, and stop rewriting the scheme.
- **Change:**
  1. **One predicate.** `volumeModifiersApply(program)` stays true for `VOLUME_MODIFIER_PROGRAMS`. For a custom key it is true only when `programs[program].blocks === true`.
     - Nothing writes that field until BL-89, so every custom program runs as written.
     - Reading a field nobody writes yet is not a stored-data change.
     - Because all four modifiers already read this predicate, they all follow it with no new call sites: `applyGoalVolume`, `applyAccumulation`, `applyMuscleSetAdjust`/`loadMuscleSetAdjust`, and the coach's `goalVolumeContextLine` (28342), which then says "this program keeps its written set counts".
  2. **The scheduled deload follows the same predicate.** In `isDeloadWeek` (16474), after the manual override (which still wins, so a deload the lifter asks for still works), add: `if(isCustomProgramKey(activeProgram) && !volumeModifiersApply(activeProgram)) return false;`.
     - Because the RPE target, warm-ups, progress badges, the finish sheet and the bib all read `isDeloadWeek`, they follow it with no changes of their own.
  3. **Labels say what is true.** On a custom program without blocks:
     - `mesocyclePhaseTag` (28469) returns empty text outside a deload, and "Deload" in a manual deload. That is what Today's tag and the weekly recap (50608) read.
     - The bib (32160) carries no `WK n/5`.
     - The weekly recap never takes the "Block complete" variant (50616).
  4. **Unchanged:**
     - double progression and the suggested next set (`analyzeProgressionSignal`, `computeSuggestedSet`, `recommendNextSet`);
     - PRs, e1RM and the equipment load step (`loadStepFor`);
     - the RPE rules, including the RPE-9+ deload signal, which stays advice only and never cuts sets;
     - the manual deload toggle.
  5. **`WHATS_NEW`:** "Your own programs now run exactly as you wrote them: no added or capped sets and no scheduled deload. Your next set is still suggested."
- **Acceptance criteria** (real functions, with `programs` holding a custom key with no `blocks` field and the same key with `blocks: true`):
  1. **Goal volume.** `applyGoalVolume([{name:'Bench Press', sets:'3×8-12'}, {name:'Squat', sets:'5×8'}], 'gain', 'custom:x')` returns the sets unchanged, and so does the same call with `'performance'`.
  2. **Accumulation.** `applyAccumulation(exs, 3, 'custom:x')` returns `exs` unchanged.
  3. **Muscle ±1.** `applyMuscleSetAdjust(exs, {chest: 1}, 'custom:x', {})` returns `exs` unchanged.
  4. **The scheduled deload.** Stub `program-cycle-start` 28 days back and `activity-dates` with 2 sessions in each of the 4 completed blocks, so the global counter says week 5. With `manualDeloadEnabled = false`, real `isDeloadWeek()` is `false` for `activeProgram = 'custom:x'` and `true` for `'strength'`.
  5. **Manual deload still wins.** With `manualDeloadEnabled = true`, `isDeloadWeek()` is `true` on `custom:x`.
  6. **The opt-in field.** With `programs['custom:x'].blocks = true`, criteria 1–4 give exactly what `'strength'` gives on the same input. That's the pre-change behaviour, and it moves `test-volume-modifier-gate.js` criterion 4 onto the flag.
  7. **The phase tag.** `mesocyclePhaseTag(3, false, 'custom:x').text === ''`, and `mesocyclePhaseTag(5, true, 'custom:x').text` contains "Deload" and no "of 5".
  8. **The engine stays on.** On a custom row with two sessions at the top of its range, real `analyzeProgressionSignal` still returns its increase, the same as before the change.
  9. **Sabotage:** restore `|| isCustomProgramKey(program)` in `volumeModifiersApply`, and criteria 1–3 fail. Drop the `isDeloadWeek` line, and criterion 4 fails.
- **Test plan:** a new `test-custom-program-as-written.js`.
  - **Re-pin, with a dated note (the item's own behaviour change):**
    - `test-volume-modifier-gate.js` criterion 4 ("a custom program gets the same output as before v3.518") now passes only with `blocks: true`;
    - `test-mesocycle-phase-tag.js`'s custom fixture;
    - `test-coach-chat-context.js`'s two custom cases.
  - **Sandboxes that extract `isDeloadWeek`** gain `isCustomProgramKey`, `volumeModifiersApply`, `VOLUME_MODIFIER_PROGRAMS` and `programs`: `test-manual-deload-override.js` and `test-program-cycle-start-backfill.js`.
- **Files:** `index.html` (`volumeModifiersApply` 28446, the BL-01 comment 28436–28444, `isDeloadWeek` 16474, `mesocyclePhaseTag` 28469, the bib's week 32160, the recap's block branch 50616; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test, and the five suites named above.
- **Risk:** medium. Under (b), anyone already on a custom program loses the added sets and the scheduled deload; under (a), they keep them. Either way, BL-89 gives them the switch, and the What's New line says what changed.
  - Built-in programs are unchanged: `test-volume-modifier-gate.js` criteria 1–3, `test-deload-duration-cardio.js` and `test-weekly-recap.js` guard them.
  - **Stored data:** under (b), nothing new is written, and an absent field means off. Under (a), the migration writes `blocks: true`.
- **Owner's choice 1, existing custom programs** (recommendation: **(a)**):
  - **(a) Existing programs keep their volume and deloads.** In the same version, a one-time step in `runMigrations` writes `blocks: true` on every custom program already in `custom-programs`, with a `SCHEMA_VERSION` bump. New routines start off. This one **does need a migration**: without it, "a program that existed before this version" can't be told apart from one created afterwards. Extra criteria:
    - after the migration, every pre-existing custom program has `blocks: true`, and one created afterwards has none;
    - running migrations twice changes nothing.
    - This is a **stored-data change**.
  - **(b) Everyone goes off.** No migration and no stored change; the What's New line tells existing users where the switch is (BL-89).
- **Owner's answer (2026-11-30, in the builder session):** "A". Choice 1 (a), and the stored-data change confirmed: the question named it.
- **Status:** done (v3.704, PR #306, merged 2026-11-30; live).
  - **Built:** `volumeModifiersApply` is true for a custom key only with `blocks === true`. `customRunsAsWritten(program)` gates `isDeloadWeek` (after the manual override), `mesocyclePhaseTag`, the bib's week and the recap's block variant and week title. A recap with no phase says "Your program, as you wrote it." rather than a bare ".".
  - **Stored data:** schema v10 writes `blocks:true` on each stored program without the field. `makeCustomProgram` writes `blocks:false`, so a re-run (the stamp can be held back) never touches a newer program.
  - **Checked in Chromium:** a program made on v3.703 reloads on v3.704 as `blocks:true`, schema 10, "Week 1 of 5 · Accumulation". A program made on v3.704 is `blocks:false`, with no tag and no scheduled deload.

### BL-89: One switch per program for the blocks and goal volume (default off) — **stored-data change**
- **Why:** BL-88 turns goal volume, the 5-week block and the ±1 set off for custom programs. The auditor's rule keeps them available as one opt-in per program, so a lifter who wants the app's periodisation on their own split can have it.
- **Change:**
  1. In Settings › Training Style, when the active program is a custom one, add one toggle row (render frame 6): **"Use Platestep's deloads and volume"**, with the note "Off: your sets and reps stay exactly as you wrote them, every week. On: every 5th week is a lighter deload, and sets build through each block." It's off by default, except for programs BL-88's option (a) stamped.
  2. Turning it on or off writes `blocks: true` (or deletes the field) on that program's object in `custom-programs` (`readCustomPrograms`/`writeCustomPrograms`, 16310–16323) and on `programs[key]`. It then resets the block clock, `program-cycle-start` = today, as `saveActiveProgram` already does on a program switch, so week 1 is week 1. Then `renderWorkout()`.
  3. **This item adds no `SCHEMA_VERSION` bump and no migration** (BL-88's option (a) carries the only one). An absent field means off, so no stored program has to be rewritten here. Older app versions ignore the unknown field, and `installCustomPrograms` copies the object as it is. Backups carry it inside `custom-programs` like any other field.
  4. Built-in programs show no toggle.
- **Acceptance criteria** (real handler over stubbed `window.storage`, with the Settings markup):
  1. With custom program `custom:x` active, the toggle exists and is unchecked. With `'strength'` active, it isn't in the DOM, or it's hidden.
  2. **Checking it:**
     - the stored `custom-programs` JSON has `['custom:x'].blocks === true`;
     - `programs['custom:x'].blocks === true`;
     - `program-cycle-start` equals today;
     - `volumeModifiersApply('custom:x')` is `true`.
  3. **Unchecking it:** the stored object has no `blocks` key, and `volumeModifiersApply('custom:x')` is `false`.
  4. **Only its own program.** Two custom programs: checking the toggle on one leaves the other's stored object byte-identical.
  5. **No migration.** `SCHEMA_VERSION` is unchanged, and `runMigrations` has no new step (a source count of 0 new steps).
  6. **Sabotage:** write the flag to `window.storage` under a separate key instead, and criterion 2 fails, because `programs[key]` isn't updated.
- **Test plan:** a new `test-custom-program-blocks-switch.js`.
- **Files:** `index.html` (the custom-program box 6128–6137, `wireCustomProgramUI` 17010, `renderProgramSelector` 17047 for the toggle's visibility; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test.
- **Risk:** low. It writes one field on one stored object, and only on a tap.
  - Guarded by BL-88's suite and `test-volume-modifier-gate.js`.
  - Resetting the clock moves the deload, which is what a switch should do. The note says so.
- **Owner's confirmation (2026-11-30, builder session):** "Go", in reply to the stored-data question.
- **Status:** done (v3.705, PR #309, merged 2026-11-30; live).
  - **One change from the spec:** unchecking writes `blocks: false` rather than deleting the field. BL-88's v10 step gives `blocks: true` to a stored program with no field, so a deleted field could come back on if that step re-ran. Criterion 3 is tested as `false`.
  - `toggleCustomBlocksCard` follows the `toggle*Card` naming that `renderProgramSelector`'s other visibility toggles use (test-today-relocations stubs them by that pattern).
  - Screenshots, dark and light, were sent in the session.
  - **Flagged:** the manual deload toggle's note ("Every 5th week is already a deload") is untrue on a program run as written.

### BL-90: Exercise names match the library whatever the case, and the add form suggests library names
- **Why (exercise-auditor, verified at v3.701):**
  - **Lookups need the library's exact spelling.** `exerciseInfo[ex.name]` is used for the accumulation category (index.html:28487), the RIR label (29951), the row's category for warm-ups and drops (31293), and `loadStepFor`. A custom exercise typed "bench press" misses `exerciseInfo['Bench Press']`, so it loses its warm-up ramp, RIR label, drop set and load step.
  - **The add form gives no help.** It's a plain text box (6035; submit handler 42309) with no suggestions. That's although the app already has a library autocomplete, `wireExerciseSuggest` (49250, used by Care and the coach at 49338–49339), and a save-time normaliser, `canonicalExerciseName` (49223). The normaliser rewrites only an exact case-insensitive match ("bench press" → "Bench Press").
- **Change** (consolidation: reuse both, add no new matcher):
  1. **The add form gets the existing autocomplete.** Add a `#customExNameSuggest` listbox under `#customExName` (same markup as `#careExerciseSuggest`, 7079–7080), and call `wireExerciseSuggest('customExName', 'customExNameSuggest')`.
     - **One matcher.** The matching inside `wireExerciseSuggest` (49258–49261, a substring `includes`) moves into one `matchExerciseNames(query, limit)` that every caller uses: Care, the coach, this form and UX-74's builder. It's case-insensitive and matches at the start of any word, so "lat" finds Lat Pulldown and Lateral Raise but never "Plate". It knows two-way aliases ("dumbbell" ↔ "DB", "barbell" ↔ "BB").
     - **Flag for the build:** this is a small change to Care's and the coach's suggestions too: word starts instead of substrings. No suite pins those suggestions (grep), so the new test covers them.
  2. **New entries save with the library's spelling.** The submit handler saves `canonicalExerciseName(name)`. Its duplicate check compares canonical names.
  3. **Entries already stored are read, never rewritten.** `getCustomExercises` (36293) returns each entry's name through `canonicalExerciseName`. The stored JSON is left as typed.
  4. **History stays joined.** Since BL-51, entries are stamped with the name as typed (`n: 'bench press'`), and `entriesForExercise` (29106) and the PR check (30792) compare stamps with `===`. Both compare `canonicalExerciseName` on each side. A library name canonicalises to itself, so built-in rows are unchanged.
     - The history key doesn't move either: `slotIdOf` (28901) slugs the lower-cased name, so `c-bench-press` either way.
  5. **Delete still finds the row.** The custom row's delete (31838–31845) filters on canonical names.
  6. **A name with no library match stays as typed** and runs with no warm-up, RIR label or drop (the auditor's "confirmed library match" rule). Under the field, the form says "Not in the library: no warm-up or load step".
- **Acceptance criteria** (real `canonicalExerciseName`, `getCustomExercises`, `entriesForExercise`, the submit handler, the delete handler and `wireExerciseSuggest`, over stubbed `window.storage`):
  1. **Suggestions.** Typing "benc" in `#customExName` shows `#customExNameSuggest` with "Bench Press" among at most `EXERCISE_SUGGEST_LIMIT` options. Picking it fills the field. `matchExerciseNames('lat')` includes "Lat Pulldown" and "Lateral Raise", and no name without a word starting "lat". `matchExerciseNames('dumbbell')` includes a "DB …" name.
  2. **Save.** Submitting "bench press" stores `{name:'Bench Press', …}`.
  3. **A stored lower-case entry.** With `custom-ex:custom:x:d1` holding `[{name:'bench press', sets:'3×8'}]`, `getCustomExercises('custom:x','d1')[0].name === 'Bench Press'`, and the stored value is byte-identical afterwards.
  4. **Its history.** A log holding 3 entries stamped `n:'bench press'`: `entriesForExercise(log, 'Bench Press').length === 3`.
  5. **Its lookups.** That row now resolves `exerciseInfo` (category `push`), so the real `targetRirLabel` (29940) returns a target, not `null`.
  6. **Delete.** Deleting that row leaves `[]` stored.
  7. **No match.** "Zercher Hold Thing" saves exactly as typed, and the note shows.
  8. **Sabotage:** drop the canonical compare in `entriesForExercise`, and criterion 4 returns 0. Drop the read-time normalise, and criterion 5 returns `null`.
- **Test plan:** a new `test-custom-exercise-names.js`. Sandboxes that extract `entriesForExercise` gain `canonicalExerciseName`, `exerciseNameIndex` and `_exNameIndex`: `test-history-name-stamp.js`, `test-zero-rep-miss.js`, `test-cardio-distance-gate.js`, `test-muscle-set-autoreg.js` and `test-neck-isometric-swap.js`. The same goes for `getCustomExercises` in `test-custom-exercise-style-scoping.js` and `test-superset-field-chaining.js`.
- **Files:** `index.html` (markup 6033–6036, the submit handler 42309–42335, `getCustomExercises` 36293, `entriesForExercise` 29106, the PR check 30792, the delete 31838, the `wireExerciseSuggest` calls 49338; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test, and the seven suites named above.
- **Risk:** medium. `entriesForExercise` serves every row.
  - **Guards:** `test-history-name-stamp.js` (BL-51's own cases, including "another exercise's entries never count") must pass unchanged, apart from the sandbox. Two different library names never canonicalise together, because `canonicalExerciseName` is an exact case-insensitive lookup; this is not BL-54's alias map.
  - **Not a stored-data change:** the same shapes. New entries store the library's spelling; old ones are read through the normaliser.
- **Status:** done (v3.706, PR #312, merged 2026-11-30; live).
  - `matchExerciseNames(query, limit)` and `EXERCISE_NAME_ALIASES` are new. Every typed word must start a word of the name, and the aliases are two-way: dumbbell↔DB, barbell↔BB (the library has 3 "DB …" names, "Barbell Row" and no "BB" or "Dumbbell" names).
  - Canonical compares sit in `entriesForExercise`, saveExSet's PR check, History's "· name" label and the delete filter.
  - **One change from the spec:** the "Not in the library" note shows on change/blur, not while typing; a half-typed "lat" showed it under the suggestions in the first screenshot.
  - **Note:** saving a day's list (add or delete) writes the read list back, so stored names on that day take the library spelling then. The read never writes.
  - Re-pinned sandboxes: test-history-name-stamp, test-muscle-set-autoreg, test-pr-gain-card, test-custom-exercise-style-scoping. The other spec-named suites needed no change.

### BL-91: A blank sets field never silently becomes 3×10
- **Why (exercise-auditor, verified at v3.701):** the add form's submit handler (index.html:42327) saves `sets: sets || '3×10'`. A lifter who leaves the box empty gets a prescription they never chose, and it's shown as theirs. It also contradicts the routine builder, where defaults are shown, never hidden (UX-74, BL-98).
- **Change:**
  1. A blank sets field doesn't save. The status line (`#customExStatus`) says "Add sets × reps, for example 3×8-12", and focus moves to `#customExSets`.
  2. A value that is neither a numeric-prefixed prescription (`hasNumericSetPrefix`) nor a timed one (`/^\d+(?:-\d+)?\s*min\b/`) gets the same message. Examples: "lots", "x10".
  3. Lower-case `x` is accepted, as the placeholder says ("3x10"). It's stored with `×` so the rest of the app parses it as it parses the authored programs.
- **Acceptance criteria** (the real submit handler over stubbed `window.storage`):
  1. Name "Bench Press" with a blank sets field: nothing is stored (the key is absent or unchanged), and the status reads "Add sets × reps, for example 3×8-12".
  2. "lots": nothing is stored, with the same message.
  3. "3x8-12" stores `sets: '3×8-12'`, and "4×5" stores `'4×5'`.
  4. "20 min" is stored as typed.
  5. **Sabotage:** restore `|| '3×10'`, and criterion 1 stores `3×10`.
- **Test plan:** extend BL-90's `test-custom-exercise-names.js` with a `BL-91` block, or add `test-custom-exercise-sets.js` if BL-90 hasn't merged.
- **Files:** `index.html` (the submit handler 42309–42335; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Only the add form changes, and no stored data. Entries already saved as `3×10` stay as they are.
- **Status:** done (v3.707, PR #315, merged 2026-11-30; live). Test in `test-custom-exercise-sets.js` (BL-90 hadn't merged). Also accepts "3 X 10"; "10" alone is refused. Re-pin: test-custom-exercise-names (the sandbox gains `hasNumericSetPrefix`; "3x8" is now stored "3×8").

### BL-92: A custom exercise can be swapped like any other
- **Why (exercise-auditor, verified at v3.701):**
  - **The swap shows but never applies.** `applyExerciseSubs` (index.html:28958) returns early for `ex.isCustom` (28959; its comment at 28954–28957 assumed custom names are never in `EXERCISE_SUBS`). But the row builder offers the swap glyph whenever `EXERCISE_SUBS[name]` exists (31600–31603), and the picker stores the choice (29243–29245).
  - So a custom "Bench Press" (after BL-90) shows a swap that saves and then does nothing. That's a control that lies.
- **Change:**
  1. **Drop the `isCustom` early return** in `applyExerciseSubs`. A custom row is then swapped exactly like a built-in one.
     - It applies only a stored selection listed for its own exercise (BL-73's check, unchanged).
     - The slot keeps its own key: `slotIdOf` reads `__originalName`, so it stays `c-<slug>`.
     - The swapped exercise's history goes under the existing variant-suffixed key.
  2. **Unchanged:** body-goal focus rows keep their early return, since they're chosen by the app, not the lifter. The comment is corrected.
  3. **The risk BL-04 and BL-71 cover.** A swap must respect a resting region, as built-in rows already do. That covers `suggestSubstitute` and its region note.
- **Acceptance criteria** (real `applyExerciseSubs`, `slotIdOf` and `subSelectionKey`, over stubbed `window.storage`):
  1. **The swap applies.** A custom row `{name:'Bench Press', isCustom:true}` at index 6, with `exercise-sub:custom:x:d1:c-bench-press` = a listed substitute of Bench Press (read from `EXERCISE_SUBS`): after the call the row's name is that substitute, `__originalName === 'Bench Press'`, `__isSubbed` is true, and `slotIdOf(row, 6) === 'c-bench-press'`.
  2. **An unlisted choice doesn't.** A stored selection that isn't listed for Bench Press leaves the row unchanged (BL-73).
  3. **A non-library name.** A custom row with no `EXERCISE_SUBS` entry is unchanged, and no storage read happens for it.
  4. **Focus rows.** An `isBodyGoalFocus` row is still never swapped.
  5. **Sabotage:** restore the `isCustom` return, and criterion 1 fails.
- **Test plan:** extend `test-exercise-substitution.js` with a "BL-92 custom rows" block. `test-stable-trailing-keys.js` and `test-neck-isometric-swap.js` must pass unchanged.
- **Files:** `index.html` (`applyExerciseSubs` 28950–28975; `APP_VERSION`; `WHATS_NEW`), `sw.js`, `test-exercise-substitution.js`.
- **Risk:** low to medium. It reads the existing `exercise-sub:` key family for custom slots.
  - An unswapped custom slot reads the same history key as before.
  - A selection the swap sheet already stored for a custom row, which never applied, starts applying. That's the fix, and it's what the lifter picked.
  - **Not a stored-data change:** no new key family or shape. The builder should still read automation.md §4a's "which stored key a slot reads" line as not triggered: the slot's own key is unchanged.
- **Status:** done (v3.708, PR #318, merged 2026-11-30; live). Checked in Chromium: a stored "bench press" custom row with a stored swap shows "Incline DB Press, swapped from Bench Press" (the same profile on #315's code shows Bench Press). The old "never touches custom exercises" case in test-exercise-substitution is re-pinned (its fixture's keys were never the custom row's own).

### UX-74: "I have my own routine" in first run, and a quick routine builder
- **Why:**
  - **Too slow.** Building a 4-day × 6-exercise routine takes about 110 taps, 48 typed fields and a relaunch today (design-engineer, v3.701). First run offers no way in at all (`quickStartSteps` 10680 asks goal, days and where).
  - **Table stakes.** Bringing a routine is table stakes against Strong and Hevy, both of which build routines from a searchable library (market-researcher; `research.md`, the competitor table).
  - **Benchmark:** Hevy's routine builder, a searchable library with sets pre-filled.
  - **How we go one better:**
    - No routine cap: Hevy's free tier allows 4 routines, Strong's 3; ours is `CUSTOM_PROGRAM_MAX` = 12.
    - Every day keeps a suggested next set from double progression within the lifter's own rep range. Hevy does that only with Trainer.
- **Renders:** frames 1–4 of `builder-1-first-run.png` and frame 6 of `builder-2-today-settings-import.png` (see the section intro).
- **Change** (it extends `createCustomProgram`; no parallel program system, no new stored key):
  1. **Entry points:**
     - **First run:** the goal question gets an "I have my own routine" row, subtitled "Build it in a minute, or bring it from Strong or Hevy". It opens the builder in the same overlay (frame 1). Where it sits is choice 4.
     - **Settings:** the empty "Your own program" form (6128–6137: a name, a day count and "+ Create program") is **replaced** (frame 6). In its place are "Your own routines", one row per custom program ("My routine · 4 days · in use ›", which opens it in the builder to edit), and "Build a new routine ›". The old form contradicts the builder, so it goes in this item. The Delete action moves into the builder's edit view.
  2. **One screen per day** (frame 2), starting at Day 1:
     - **The day's name:** one-tap name chips (Push, Pull, Legs, Upper, Lower, Full body) plus a free-text name. The name is written to the day's existing `sub` field (today "Your session"), so the rail and headers read "Push".
     - **A library search** through BL-90's `matchExerciseNames` (frame 3): case-insensitive, word-start matching, aliases, up to 8 results, each with its category and default sets. The field autofocuses on each day. **One tap on a result's (+) adds it** at its default sets (choice 3, BL-98), clears the query and keeps focus in the search.
     - **"Not in the list? Add '<query>' as your own"** ends the results (BL-90's no-match rule; no warm-up or load step).
     - **The day's list:** each row shows the name, its sets (tapping them edits under BL-91's rule) and a remove (×). Order is the order added; a move-up (↑) reorders.
     - **Buttons:** "Back", "Finish" (to the summary) and "Next day".
  3. **The summary** (frame 4): "My routine", the name editable, with "4 days · 24 exercises · 72 sets a week". Each day has an "Edit" link. The note reads "Your sets and reps stay as you wrote them. Platestep suggests each weight from what you lift, and you can change any of it later in Settings." The buttons are "Add a day" (up to `CUSTOM_PROGRAM_MAX_DAYS`) and "Start".
  4. **Start:**
     - `createCustomProgram(name, dayCount, days)` gains an optional third argument, `[{sub, exercises:[{name, sets}]}]`. `makeCustomProgram` takes the subs, and each day's exercises are saved with `saveCustomExercises(key, 'd'+i, list)`: the same `custom-ex:` key the add form writes.
     - Then `enterProgram(key)` (BL-87) runs, and the overlay closes.
     - From first run, it also does what `finishQuickStart` (10730) does for the days pref. The goal is left at its default, as Skip leaves it.
  5. **Closing early** writes nothing. The draft lives in memory only.
  6. **Look:** the design-engineer's renders (frames 1–4 and 6) set the layout. These criteria win on behaviour. A contact sheet goes in the PR (`tools/visual/harness.js`, new states `builder-day-402` and `builder-day-904`).
- **Tap-count target:** first run to a saved 4 × 6 routine in **≤ 40 taps**, with no relaunch (the design-engineer's count for this design; 36 with the per-day autofocus). Today it takes 113 taps, 48 typed fields and a relaunch.
  - **The count:** 1 (I have my own routine) + 4 × (1 name chip + 6 picks + 1 Next day or Finish) + 1 (Start) = 34 with the autofocus. A search focus tap per day would add 4. The criterion is the design-engineer's 40, so the test isn't tied to iOS honouring the autofocus.
  - **Typing:** only the 24 short searches.
- **Acceptance criteria** (real `renderQuickStartStep`, the builder's functions, `createCustomProgram`, `makeCustomProgram`, `saveCustomExercises`, `enterProgram` and `renderTabs`, over stubbed `window.storage`):
  1. **The entry.** On first run, `#quickStart` step 1 contains "I have my own routine" in the position choice 4 picked: under "Or", after the last goal, under (a). Clicking it shows the Day 1 screen.
  2. **The 4 × 6 build.** On each day, tap a name chip, type a 2–4 letter query, tap the first result's (+) 6 times, then Next day, and on day 4 Finish, then Start:
     - `custom-programs` holds one new key with 4 days;
     - each `custom-ex:<key>:d<i>` holds 6 entries, each named with an `exerciseInfo` key and given its default sets (BL-98, or `3×10` under 3(b));
     - `activeProgram` is the new key, and `#tabs` holds 4 `.tab`.
  3. **The tap count.** The test counts its clicks on the path in criterion 2: **≤ 40**. It is recorded as a new `PARENT_TAPS.buildRoutine4x6` case in `test-tap-counts.js`.
  4. **Renaming.** The "Push" chip on day 1 stores `days.d1.sub === 'Push'`, and the d1 tab's `aria-label` contains "Push".
  5. **Your own exercise.** "Add 'Zercher Hold Thing' as your own" adds it as typed.
  6. **Closing early.** Closing on day 2 writes no `custom-programs` change and no `custom-ex:` key.
  7. **Settings.** The old `#customProgCreate` form is gone (count 0). "Build a new routine" opens the Day 1 screen, and an existing routine's row opens its summary with its days filled in.
  8. **The summary line.** With 4 days of 6 exercises at 3 sets, the summary reads "4 days · 24 exercises · 72 sets a week".
  9. **Sabotage:** make a result tap open a sets field instead of adding, and criterion 3 exceeds 40. Skip `enterProgram`, and criterion 2's tab count fails.
- **Test plan:** a new `test-routine-builder.js`, plus the `test-tap-counts.js` case. Re-pin `test-quick-start.js` only if step 1's option count changes (with a dated note). BL-87's `test-custom-program-create.js` moves from `#customProgCreate` to "Build a new routine".
- **Files:** `index.html` (quick-start markup around 5780–5790, `quickStartSteps` 10680, `renderQuickStartStep` 10699, `finishQuickStart` 10730, the custom-program box 6128–6137, `wireCustomProgramUI` 17010, `makeCustomProgram` 16283, `createCustomProgram` 16347, the `wireExerciseSuggest` matcher 49250; the builder's CSS beside `.custom-program-box`; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test, `test-tap-counts.js`, `tools/visual/harness.js` (two states), and the contact-sheet image.
- **Risk:** medium. It's a new screen in first run.
  - **Guards:** `test-quick-start.js` (the three questions and their routing are unchanged) and `test-tap-counts.js` (no existing count rises).
  - **Known limit:** the harness's `tday-firstrun` state times out on `Branch-1` (build-log 2026-11-26, UX-70), so the first-run render may need that fixed first. Flag it if so.
  - **Not a stored-data change:** it writes only `custom-programs` (the existing `sub` field) and `custom-ex:` lists, as today's form does.
- **Status:** ready. Owner's answer (2026-11-30): "All recommended": default sets **(a)** through BL-98, and placement **(a)**, last under "Or", as rendered. Ready after BL-37 and BL-38, BL-87 to BL-92, BL-96 and BL-98. It builds to the renders in `tools/design/byo/renders/` once they're committed. Not a stored-data change. Roadmap slot 75d.

### BL-93: Turn my imported routine into a program
- **Why:**
  - **The smallest win.** The market-researcher's smallest switcher win is a routine built from the history a lifter brings. BL-29's import (index.html:45640–45900) writes that history to the `imported:` archive. That archive feeds only PRs and e1RM, and the lifter still rebuilds their split by hand.
  - **Benchmark:** neither Strong nor Hevy builds a routine from another app's export *(unverified; checked only against the reviews cited in `research.md`)*.
- **Render:** frame 7 of `builder-2-today-settings-import.png`, "Make it your program?".
- **Why the import screen, and not the archive.** The archive keeps no workout name and no exercise order: entries are `{date, sets, n, src}`, one key per exercise. The CSV has both. Strong has a "Workout Name" column and Hevy a `title` column, and rows run in session order. So the routine is read from the file while the import screen holds it in memory, and nothing new is stored.
- **Change:**
  1. **The parser keeps the title.** `parseWorkoutExport` (45705) also reads Strong's "Workout Name" and Hevy's `title` (beside the column maps at 45728 and 45734) into each parsed row. It's in memory only, and the archive's shape is unchanged.
  2. **A pure function, `routineFromExport(parsed, plan)`:**
     - **Grouping:** sessions are grouped by title.
     - **Each title becomes a candidate day,** with its session count and last date ("Push A · 38 times · last Tue 27 Oct").
     - **Its exercises** are those in at least half of its last 4 sessions, in the order they appear in the file. Names are mapped by the import's own matcher (`matchImportName`, as the archive uses), so they're library names.
     - **Sets:** for each exercise, the median non-miss set count (BL-77's `isMissedSet`) over those sessions, then `×lo-hi` from the lowest and highest reps, or `×n` when they're equal.
     - **Pre-ticked:** a title is ticked when it has at least 3 sessions in the 8 weeks before the file's newest date. Others are listed unticked ("Arms · 2 times · last 14 Mar").
     - **Left out:** sets with no reps (timed or distance work) are left out of the day and listed under "Not added".
  3. **The screen.** After a successful import, a "Make it your program?" sheet (frame 7) shows when at least one title would be ticked. Its buttons are "Not now" and "Make it my program". The ticked days, at most `CUSTOM_PROGRAM_MAX_DAYS`, save through UX-74's path: `createCustomProgram(name, n, days)`, then `enterProgram`. The program is named "My Strong routine" or "My Hevy routine", and each day's `sub` is the workout title. It can be edited afterwards from Settings › "Your own routines" (UX-74).
  4. **D6 holds:** nothing is written to an `ex:` key. Whether imported weights seed Day 1 is BL-97 (owner's choice 2).
- **Acceptance criteria** (real `parseWorkoutExport`, `planWorkoutImport`, `routineFromExport` and the sheet's handler, over stubbed `window.storage`):
  1. **A Strong fixture:**
     - The file has titles "Push A" ×6, "Pull A" ×6 and "Arms" ×2 (the Arms sessions are 10 weeks before the newest date).
     - **Result:** 3 candidates, with Push A and Pull A ticked and Arms unticked.
     - **Push A's exercises** are in file order. Bench Press reads `3×6-8` from sets of 6, 7 and 8 reps over 3 sets.
  2. **Hevy:** the same file in Hevy's columns gives the same days.
  3. **A miss:** a 0-rep set doesn't raise the set count or lower `lo`.
  4. **Timed work:** a timed-only exercise is left out and named under "Not added".
  5. **Saving.** "Make it my program" stores one custom program with 2 days whose `sub`s are "Push A" and "Pull A". The `ex:` keys are byte-identical before and after, and the `imported:` keys equal what the import alone writes.
  6. **No sheet without a routine.** A file with no title column, or with no title that would be ticked, shows no sheet.
  7. **Sabotage:** drop the 8-week tick rule, and criterion 1's Arms is ticked. Write to an `ex:` key, and criterion 5 fails.
- **Test plan:** a new `test-routine-from-import.js`. `test-strong-hevy-import.js` must pass unchanged; the parsed rows gain a field, but the plan and the archive don't change.
- **Files:** `index.html` (`parseWorkoutExport` 45705–45740, a new `routineFromExport` beside `planWorkoutImport`, the import result flow and the new sheet, UX-74's save path; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test, and the contact-sheet image.
- **Risk:** low to medium. It only adds to the parsed rows in memory, and writes what UX-74 writes.
  - Strong's and Hevy's exact CSV formats are still unverified against a real export (BL-29). The fixture follows BL-29's documented columns. The title column names come from the same third-party importer documentation.
  - Not a stored-data change.
- **Status:** ready (owner 2026-11-30; after UX-74). Roadmap slot 75e.

### BL-96: Your history follows the lift into a new routine
- **Why:** this is the design-engineer's point 1, corrected in code; see the section intro.
  - **What already works.** `getFallbackPriorEntry` (index.html:29051) seeds a row that has no history at its own slot, looking the lift up by canonical name.
  - **What it misses.** Its index, `getExerciseLocationIndex` (28996), lists only authored program days. Custom programs' days are `exercises: []`, and their rows live in `custom-ex:` lists. So a lift logged only in one custom routine gives nothing to the next routine, and nothing to a built-in program.
  - **Why it matters.** Switchers care most about their history (market-researcher), and every custom day should start from a real weight.
- **Change:**
  1. **The index also lists every custom program's `custom-ex:` rows**, under their canonical name. Each location is a custom one, and `exKeyForLocation` builds its key as `renderWorkout` builds a custom row's key (BL-72's `c-<slug>` slot, through `exKey`).
     - The index is cached (`exerciseLocationIndex`), so it's cleared whenever `saveCustomExercises` (36300), `createCustomProgram` or `deleteCustomProgram` runs.
     - Reading the custom-ex lists makes it async. `getFallbackPriorEntry`, its only caller, is already async.
  2. **Nothing else changes.** Fallback entries already seed the weight without a step-up (31366), and BL-51's stamp filter already applies (29064).
- **Acceptance criteria** (real `getExerciseLocationIndex`, `exKeyForLocation` and `getFallbackPriorEntry`, over stubbed `window.storage`):
  1. **From one routine to the next.** Custom program A's d1 has "Romanian Deadlift" with 2 stamped entries, the latest at 100 kg. In custom program B, a "Romanian Deadlift" row with no own history gets a fallback whose top set is 100 kg, with `sourceProgram` A.
  2. **From a routine to a built-in program.** The same lift on Strength & Size's slot (no own history) gets A's entry.
  3. **The cache.** After `saveCustomExercises` adds a lift to A, the next lookup finds it.
  4. **Other lifts' entries.** An entry stamped with another name at A's key is never returned (BL-51).
  5. **Sabotage:** skip the custom rows in the index, and criterion 1 returns `null`.
- **Test plan:** a new `test-history-by-name.js`. Suites that extract `getExerciseLocationIndex` or `getFallbackPriorEntry` gain the custom-ex reader in their sandbox (re-grep at build time).
- **Files:** `index.html` (`getExerciseLocationIndex` 28996, `exKeyForLocation` 29025, `getFallbackPriorEntry` 29051, `saveCustomExercises` 36300, `createCustomProgram` 16347, `deleteCustomProgram` 16364; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the new test.
- **Risk:** medium. More lifts get a cross-program fallback, so more first sets show a weight.
  - **Guards:** `test-history-name-stamp.js` and the BL-54 canonical-name suites.
  - **Interaction with BL-52:** BL-52 rewrites history keys (variant- and style-scoped, with a migration) and must update `exKeyForLocation`. This item builds after BL-52 so it is written against the final key scheme, and BL-52's spec doesn't have to account for it.
  - Not a stored-data change: it reads existing keys only.
- **Status:** ready (owner 2026-11-30; after BL-52, BL-90 and BL-37/BL-38's slots). Roadmap slot 75a.

### BL-97: Imported weights seed Day 1 (owner's choice 2)
- **Why:** frame 5 shows Day 1 of a new routine suggesting 160 lb × 8, "+5 lb on last time". For a lifter who switched from Strong, "last time" is in the imported archive. Under D6 (owner, 2026-11-08), imported sets feed PRs and e1RM only, so their first session asks for a weight (UX-70) even with years of history.
- **Owner's choice 2** (recommendation: **(a)**):
  - **(a) Imported history seeds Day 1, which amends D6.** In `getFallbackPriorEntry`, when no Platestep entry exists for the lift anywhere (own slot and BL-96's index both empty), the newest imported entry for that canonical name (`imported:<slug>`, `n` matched) is the fallback, with `sourceProgram: 'imported'` and the label "Imported (Strong)".
    - Like any cross-program fallback, it seeds the weight with no step-up.
    - Once a set of that lift is logged in Platestep, the Platestep entry wins, so the import stops counting for suggestions.
    - Nothing is written. Progression trends, the deload clock, streaks and the calendar still never read the archive.
  - **(b) Keep D6.** Imports never touch suggestions, and this item is dropped.
- **Acceptance criteria (a)** (real `getFallbackPriorEntry`, over stubbed `window.storage`):
  1. With only `imported:bench-press` (newest top set 80 kg × 8) and no `ex:` entry, a "Bench Press" row's fallback has top set 80 kg and `sourceProgram === 'imported'`.
  2. With any Platestep entry for Bench Press, the fallback is that entry.
  3. `analyzeProgressionSignal`'s input (`buildPastSessions` of the own slot) contains no imported entry.
  4. **Sabotage:** drop the "no Platestep entry" condition, and criterion 2 returns the imported entry.
- **Test plan:** extend BL-96's `test-history-by-name.js`. `test-strong-hevy-import.js` criterion 2 (no `ex:` key changes) must pass unchanged.
- **Files:** `index.html` (`getFallbackPriorEntry` 29051, `programLabelFor` 29078 for the label; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test; `planning/pitch.md`'s D6 entry gets the amendment noted in the record commit.
- **Risk:** medium. It amends an owner decision (D6). That's read-only, with no stored-data change.
- **Status:** ready. Owner's answer (2026-11-30): "All recommended": **(a)**, imported weights seed Day 1 until the first set is logged here (amends D6). After BL-96. Roadmap slot 75b.

### BL-98: Default sets know compound from single-joint (owner's choice 3)
- **Why (design-engineer's point 6, verified):** the builder (UX-74) gives each picked lift default sets. The only grouping the library has is the movement-pattern `category`, and `COMPOUND_CATEGORIES` (index.html:28434) counts `hinge` and `push` as compound. So Leg Curl (`hinge`, content-exercises.js:253) and Cable Fly (`push`, 222) would get a compound default, while Lateral Raise is `shoulder` (252).
- **Owner's choice 3** (recommendation: **(a)**):
  - **(a) Compound 3×8–12, single-joint 3×12–15.**
    - A small library field: a `SINGLE_JOINT_EXERCISES` set beside `exerciseInfo`, listing the single-joint lifts by name (curls, extensions, raises, flys, leg curl and leg extension, calf raises, and the like). The exercise-auditor reviews the list in the PR.
    - `defaultSetsFor(name)` returns `'3×12-15'` for those, `'3×8-12'` for any other library lift, and `'3×8-12'` for a name with no library match.
    - It's a code constant, not user data, so there's no stored-data change. Single-joint, moderate-to-high-rep work is a common, evidence-consistent default for accessories *(general guidance; no specific study cited here)*.
  - **(b) 3×10 for everything.** `defaultSetsFor` returns `'3×10'`, and the set isn't added.
- **Acceptance criteria (a):**
  1. `defaultSetsFor('Leg Curl') === '3×12-15'`, `defaultSetsFor('Cable Fly') === '3×12-15'`, `defaultSetsFor('Lateral Raise') === '3×12-15'`.
  2. `defaultSetsFor('Bench Press') === '3×8-12'`, `defaultSetsFor('Back Squat') === '3×8-12'`.
  3. Every name in `SINGLE_JOINT_EXERCISES` is an `exerciseInfo` key (no typos).
  4. **Sabotage:** derive it from `COMPOUND_CATEGORIES` instead, and criterion 1 fails on Leg Curl.
- **Test plan:** a new `test-default-sets.js`.
- **Files:** `index.html` (beside `COMPOUND_CATEGORIES` 28434; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. Nothing reads it until UX-74.
- **Status:** ready. Owner's answer (2026-11-30): "All recommended": **(a)**, compound 3×8–12 and single-joint 3×12–15. Roadmap slot 75c.

### BL-94: Paste a routine as text
- **Why:** a lot of routines live in notes and messages ("Push: Bench 4x6-8, OHP 3x8…"). Pasting one would skip the picker entirely.
- **Scope when unparked:**
  - one parser that MKT-10 (a program shared as a link) also uses;
  - MKT-10's custom-program validator;
  - UX-74's builder as the review step.
- **Status:** parked: it should share one parser and validator with MKT-10, which waits on BIZ-08's forwarded domain, so building it now would mean two parsers.

### BL-95: Copy a built-in program to edit
- **Why:** some lifters want "Strength & Size, but with my own accessories".
- **Status:** parked: a copy would freeze a program that BL-37, BL-38 and the audit items are still rewriting, and would drop its engine gates (BL-01's allowlist, the clinical caps). So it waits until Phase 3's program rewrites have merged, and until the owner asks.

---

## Design (UX): foldables, the owner's iPhone Duo and any book foldable (2026-11-30, against v3.701)

Written by the business-manager from the design-engineer's plan, `design-vision.md` §10 (proposals F1–F21; the defects D1–D10 are in §10.2), and the owner's eight unfolded screenshots of v3.701. The before and after: `tools/design/foldable/renders/contact-sheet.png`. The business call is in `business.md` §9; the slots are in `roadmap.md` (72g–72q now and waiting, after the routine bug batch; 86a–86g later). They were 61a–61k until the build-automator's review, 2026-11-30.

**Rules for every item in this section** (on top of the backlog's own rules):
- **Open posture only.** All CSS goes inside the existing `[OPEN POSTURE]` media block (`index.html` 5504–5686 at v3.701) or `[HINGE]` (5687–5707). Every 402 harness state stays pixel-identical apart from the build stamp; an item says so where that isn't literally true.
- **The suites that pin the open layout's maths** are `test-open-screen-2-0.js`, `test-duo-open-posture-layout.js`, `test-duo-open-posture-log-split.js`, `test-duo-posture-continuity.js`, `test-duo-orientation-unlock.js` and `test-foldable-hinge.js` (`[HINGE]`). Re-pin them only where the item's own change moves a pinned number, with a dated note, never silently.
- **Evidence:** the harness at the Duo's shape (`duo`, from TOOL-03), dark and light, with its geometry report in the PR. Where an item is `ready (after TOOL-03)`, it waits until TOOL-03 is merged into `Branch-1`.
- **Device checks come after merge and don't hold the stack.** The owner is the only Duo user, and every change here is confined to the open posture. Each PR names the one thing to look at on the Duo; a miss becomes a follow-up item.
- **The geometry is inferred until UX-92 measures it:** viewport 951×669 pt, right inset about 84 (the status column), bottom 34, crease assumed at 50vw (§10.1). Nothing below hard-codes 84 or 951. Every rule reads `env(safe-area-inset-*)` and `100vw`.
- **No stored data.** No item adds a `window.storage` or `localStorage` key or touches `SCHEMA_VERSION`. A build that finds it needs one stops and marks the item `needs-owner` (`automation.md` §4a).
- **Line numbers are v3.701's** (`0b84ab0`), checked by the build-automator on 2026-11-30. At v3.703 (UX-15's sweep and BL-87) they sit 36–53 lines lower: for example `[OPEN POSTURE]` 5451, `[HINGE]` 5634, `.wrap`'s gutters 569–570, `runDiagnostics` 51892, `isAppScroll` 44540. Re-grep by the names given, as every run does.
- **No dead-CSS sweep follows these items.** UX-15 shipped in v3.702 (PR #301), so it no longer runs after them. An item that replaces an open-posture rule removes the old one in the same version.
- **Build-automator review (2026-11-30, against v3.703, `origin/Branch-1` 9c0c0b6).** Changes made: UX-74 renumbered **UX-92** (the routine builder took UX-74 on Branch-1 first); UX-75's 904 values and its Files line; UX-76's overflow value and risk note; UX-77's zoom run made evidence, not a pass condition; UX-78 now waits for UX-75; UX-79 now waits for the owner's UX-82 answer; UX-81's selectors; UX-82 moved ahead of UX-79; UX-85 to UX-89 now wait for BL-38 in their status, so the loop can't take them before the launch gate; UX-92's Files line; TOOL-03 records itself `done`. Reasons are in each item.

**Owner's answers, 2026-11-30** (to the numbered list from the build-automator's review, relayed by the coordinator; recorded by the build-automator against v3.703 plus open PRs #306 and #309):
1. **Rail or bar:** "Go with your recommendation": **the rail, UX-82 option A.** UX-82 is `ready (after UX-77)`, and UX-79 is `ready (after UX-82)`, built to the rail renders. Option B (F6) isn't built.
2. **The 2.6% zoom on History and Coach:** "no I did not" pinch them. So the zoom is real and unexplained: **a defect to find, not user zoom.** It isn't iOS's focus auto-zoom, because every input already has the 16 px floor (`input, select, textarea{font-size:16px !important}`, 504). UX-92's readout records `visualViewport.scale` per tab, and UX-77's zoom run is evidence for the defect, not a pass condition. If the readout shows a scale other than 1 without a pinch, the cause becomes its own item.
3. **Rotation:** "if you rotate the phone, the screen does too, clock is always on the right side." The status column is on the right in both unfolded orientations, so **the rail stays on the left**, with no mirrored variant (UX-82's risk note).
4. **Bench mode:** "I have not tested it, so revisit." UX-91 stays not ready, and is revisited once he has tried standing the Duo half-open.
5. **The footer line:** "yes": the version line moves to the end of the right page unfolded, and stays in Diagnostics. UX-84 is `ready (after TOOL-03)`.
6. **The device readout:** "yes": once UX-92 ships he sends Settings → Diagnostics → Screen screenshots (unfolded on Progress and on History, and folded) and a photo of the crease guide. That's what unblocks UX-83.
7. **Order:** "yes": the foldable fixes go ahead of the held migrations (BL-52, BL-37, BL-38). Slots **72g–72q** stand, after the routine bug batch.
8. **The two-page finish (UX-90):** "yes" to a render. **The design-engineer renders it after UX-80 ships** (Log set on screen), and writes the spec with it. It's built only after the owner approves the render.
9. **TOOL-03:** "Partner with the other agents to coordinate that." The coordinator has the design-engineer building it next, as its own PR, and that PR marks TOOL-03 `done` itself (see TOOL-03).

**Stale references found (flagged, not edited in the items' specs):** UX-14 criterion 4 and UX-21 criterion 4 name `test-foldable-tabletop.js`, which no longer exists in the repo (it went with Gym mode). Both items are done; a dated note is added to each. The `[OPEN POSTURE]` comment (`index.html` 5505) says "about 890x626pt on the iPhone Duo"; UX-92 corrects it, because it's the item that measures it.

**Kept out (business.md §9):** P3, the propped live camera form check; P4, drag between pages; hinge-angle, auto-tabletop and split-keyboard layouts. F6 (the gutter on the crease) is option B of UX-82, and F21 (keyboard-aware pages) is inside UX-81 and UX-86.

### TOOL-03: The harness at the Duo's real shape, with the insets, the crease and a geometry report (F2)
- **Why:** the harness's `SIZES` (`tools/visual/harness.js` 60) has 402×874 and 904×678 only, with no safe-area insets, so no contact sheet has ever shown what the owner sees. Three of the defects (D2 the bar over the right pane, D3 the gutter off the crease, D1 the cog under the clock) only appear once the right inset is emulated (`design-vision.md` §10.1–10.2). The designer's `tools/design/foldable/render.js` already emulates it for one screenshot, with CDP `Emulation.setSafeAreaInsetsOverride`.
- **Change:**
  - A `duo` size: 951×669 at DPR 1, with the safe-area insets right 84 and bottom 34 emulated through `Emulation.setSafeAreaInsetsOverride`, read from one constant so UX-92's measurement replaces them in one edit.
  - `--duo` mode, opt-in like `--today` and `--tabs`: each of the six tabs (Today, Food, Progress, History, Coach, Learn) at `duo`, dark and light, plus `tday-duo` states for ready, resting, warm-up and drop offer.
  - Overlays drawn on the contact sheet, not the page: the status column (the right inset) hatched, and a hairline at 50vw labelled "crease (50vw)".
  - A geometry report printed per state, each line `ok` or `FAIL`:
    1. the tab bar's right edge ≤ the left pane's right edge;
    2. no header button's right edge > `innerWidth − inset-right`;
    3. no `.posture-split > .split-primary` with `scrollWidth > clientWidth`;
    4. no text box (an element with direct text) crossing 50vw ± 12;
    5. on Today, `#upNextLog`'s bottom ≤ `innerHeight − inset-bottom` with no pane scroll;
    6. `#celebrateBanner`, when active, inside the right column.
  - `904` stays as the generic 4:3 passport foldable (and Play's 4:3 foldable class), so `*-904` states stay comparable.
- **Acceptance criteria:**
  1. `node tools/visual/harness.js --duo` writes the named PNGs with 0 page errors and 0 blocked requests, and prints the report.
  2. Against v3.701 the report prints `FAIL` for checks 1, 2 (History), 3 (Food) and 5. That proves the checks can fail (the sabotage step in reverse).
  3. Two runs give byte-identical PNGs and reports (TOOL-01's determinism rule).
  4. A default run's state list and bytes are unchanged (`--base`).
- **Test plan:** run it as above; criterion 2 is the sabotage check.
- **Files:** `tools/visual/harness.js`, `tools/visual/README.md`. Tooling only: no version bump, no `index.html` or `sw.js`.
- **Risk:** none to the app.
- **Who builds it:** outside the loop (as TOOL-02 was), by the design-engineer, as its own PR. The loop's UX-75 to UX-77 and UX-84 wait for it, and UX-78 to UX-82 wait for it through UX-75 and UX-77.
- **Scheduled (owner 2026-11-30, "Partner with the other agents to coordinate that"):** the coordinator has the design-engineer build it **next**, as its own PR into `Branch-1`. Its PR also sets this status to `done (PR #<n>, <date>; tooling only, no version)` in the same change, so the loop sees it on the merge. It was planned as stacked on #308 ("Merge #308 first"), but #308 merged on 2026-11-30, so it goes straight onto `Branch-1`, after the PR that records these answers if that one is still open.
- **Recording it (build-automator, 2026-11-30):** the loop reads `ready (after TOOL-03)` as "TOOL-03's status is `done` in `backlog.md` on `origin/Branch-1`" (`automation.md` §1.8 and §4 step 5). Its "already has a merged PR" fallback only sees `claude/auto-*` heads, so it can't see this PR. **TOOL-03's own PR must set this status to `done (PR #<n>, <date>; tooling only, no version)`**, as TOOL-02's did. Otherwise the loop skips UX-75 to UX-81 indefinitely.
- **Built (design-engineer, 2026-11-30):** `--duo`, 22 PNGs in `out/duo/`, the report also in `out/duo/<label>/geometry.txt`. Three differences from the spec above:
  - **DPR 2, not 1.** At 951 the panes are 412.5 wide, so the bar and the panes sit on half pixels, and at DPR 1 a few anti-aliased pixels changed run to run, which broke criterion 3. At DPR 2 two runs give identical bytes. The report is in CSS px and identical at either DPR.
  - **One extra state per theme,** `tday-milestone-*-duo`: the milestone as it opens on load, so check 6 has a banner to measure (D8). Elsewhere check 6 prints `n/a`.
  - **Check 2 fails on every tab, not only History:** with no zoom the cog ends at 877 against the 867 limit (`.settings-cog{right:-10px}`, D1). The v3.701 screenshots only showed it under the clock on History and Coach because of their 1.026 zoom.
  - Against v3.701 (`134fb3f`), checks 1, 2, 3 (Food and History) and 5 print `FAIL`, as criterion 2 asks; v3.703's report is identical. Default mode: the same 33 states and PNG bytes as the parent's harness.
- **Status:** done (PR #314, 2026-11-30; tooling only, no version)

### UX-92: Settings → Diagnostics shows the screen, and a crease guide (F1)
- **Why:** every number in `design-vision.md` §10.1 is inferred from screenshots: the viewport (951×669), the right inset (about 84), where the crease is, and why History and Coach render 2.6% larger. Two defects can't be reproduced off the device (D6, Progress's bar drifting while scrolling; the zoom). The owner can photograph a readout, which makes every later item exact. It's harmless on a phone.
- **Change:**
  - A `checkScreen()` beside `checkFirstMonth()`, and a "Screen" row in `runDiagnostics` (51928) through `diagRow` (51921). It reports:
    - `innerWidth×innerHeight`, `devicePixelRatio`, `screen.width×screen.height` and orientation (`screen.orientation.type`, if present);
    - `visualViewport.scale`, `offsetLeft` and `offsetTop` (or "n/a");
    - the four safe-area insets, read with `getComputedStyle` from a probe element padded with `env(safe-area-inset-top|right|bottom|left)`, then removed;
    - whether `OPEN_POSTURE_QUERY` (30962) matches, and whether `(horizontal-viewport-segments: 2)` matches.
  - A "Show crease guide" button under the row. For 10 seconds it draws a fixed, `pointer-events:none` overlay: a hairline at 50vw and the two pane edges (the left pane's right edge and the right pane's left edge, measured from the live `.posture-split` children). It then removes itself. Nothing is stored.
  - The `[OPEN POSTURE]` comment's "about 890x626pt on the iPhone Duo" (5505) becomes "about 951x669pt (inferred, v3.701 screenshots; Settings → Diagnostics → Screen measures it)".
  - `WHATS_NEW`: "Settings → Diagnostics now shows your screen's size and safe areas, with a guide that marks the fold."
- **Acceptance criteria:**
  1. The real `checkScreen()` in jsdom, with `innerWidth` 951, `innerHeight` 669, `devicePixelRatio` 3, `visualViewport` `{scale:1.026, offsetLeft:0, offsetTop:4}`, `matchMedia` stubbed to match `OPEN_POSTURE_QUERY`, and `getComputedStyle` stubbed so the probe's `paddingTop`/`paddingRight`/`paddingBottom`/`paddingLeft` are `0px`/`84px`/`34px`/`0px` (jsdom doesn't resolve `env()`), returns `{ok:true, detail}` (the shape `diagRow` reads) with a detail containing `951×669`, `@3x`, `scale 1.026`, `insets 0 / 84 / 34 / 0` and `open posture: yes`.
  2. With no `visualViewport` and no `screen.orientation`, it returns without throwing and says "n/a" for them.
  3. The probe element is gone from the document after the call (the count of probe elements is 0).
  4. The real `runDiagnostics` (stubbing the other checks at their boundary, as `test-diagnostics-first-month.js` does) renders exactly one row labelled "Screen".
  5. Clicking the guide button appends one overlay with three lines. After 10 s of fake timers it's removed, and a second click while it shows doesn't add a second overlay.
  6. No `window.storage` or `localStorage` write happens during criteria 1–5 (both stubbed and counted).
- **Test plan:** new `test-diagnostics-screen.js`, with the real extracted `checkScreen`, `diagRow` and the guide handler. Sabotage: drop the inset probe (return zeros), and criterion 1 must fail.
- **Files:** `index.html` (`diagRow` 51921, `runDiagnostics` 51928, the Diagnostics markup near `#diagResults`, the comment at 5505; `APP_VERSION` 7863; `WHATS_NEW` 7887), `sw.js` (195), `test-diagnostics-screen.js` (new), `test-diagnostics-first-month.js` (re-pin: add a `checkScreen` stub, with a dated note).
  - **Why that suite is on this line (build-automator, 2026-11-30):** it builds its page from named stubs (`checkBootPerformance`, `icon`, …) plus the extracted `runDiagnostics`. Once `runDiagnostics` calls `checkScreen()`, that suite throws a `ReferenceError` until it gets a stub. None of its assertions change.
  - **The guide button** is rendered and wired inside `runDiagnostics`, beside `#diagForceRefresh` and `#diagWhatsNew`, because `#diagResults` is rewritten on every run. There's no static markup to add.
- **Risk:** low. It's read-only and drawn on demand. The probe must not be left behind (criterion 3).
- **Device (after merge):** the owner sends a screenshot of the row unfolded on Progress and on History, folded, and in any other orientation he uses, plus a photo of the crease guide. That settles the inset, the crease, the zoom and D6. **Owner 2026-11-30: "yes", he'll send them once this ships.** He did not pinch History or Coach, so a `scale` other than 1 on those tabs is the unexplained-zoom defect (owner's answer 2). It's recorded, not fixed, here, and it becomes its own item once the readout shows it.
- **Status:** ready

### UX-75: The bar, date bar, toasts and sheets match the panes (F3, D2)
- **Why:** on the owner's Today, Progress and History screenshots, the first letters of lines in the right pane are hidden ("ıis week", "ov 24", "/hat needs attention"). That isn't clipping: the tab bar covers them. `--open-col-w` (5537) is `(min(100vw, --wrap-max) − 36 − 24) / 2`, which assumes 18 px gutters on both sides. With an 84 pt right inset, the panes are 412.5 wide but the bar, the date bar and the floating layer are 445.5, so the bar ends 9 pt inside the right pane (§10.1's table, measured to within 0.5 pt). Sheets dock to `--open-col2-left` and are offset by the same error.
- **Change:**
  - In the open-posture `:root` rule (5533–5541), add `--open-gutter-l` and `--open-gutter-r` with the same expressions `.wrap` uses (622–623: `max(18px, env(safe-area-inset-*, 0px) − var(--wrap-side-margin))`). They must be restated, not referenced, because `--gutter-l`/`--gutter-r` are declared on `.wrap` and the banner, rest timer and undo toast (7343–7454) sit outside it. **The side margin must be restated too** (build-automator, 2026-11-30): `--wrap-side-margin` is also declared on `.wrap` (621), not `:root`. Write it inline, `max(0px, (100vw - var(--wrap-max)) / 2)`, the expression `--open-col-left` already uses, rather than adding a third token.
  - `--open-col-left` = side margin + `--open-gutter-l`; `--open-col-w` = `(min(100vw, --wrap-max) − --open-gutter-l − --open-gutter-r − --pane-gap) / 2`; `--open-col2-*` follow as now.
  - At 904 with no insets, every value is unchanged (18 + 18 = 36).
  - **Found, not fixed here (no drive-by):** `[HINGE]` (5706–5707) sets `--open-col-left:var(--gutter-l, 18px)` and `--open-col2-w:… var(--gutter-r, 18px)` on `:root`, where neither is defined, so both always take 18px. The same block's `.posture-split` and `#analysisView` rules read `--gutter-l` correctly, because they sit inside `.wrap`. It's harmless on Android today (side insets are 0 there in book posture), so it's noted for UX-82, whose Files line includes it.
- **Acceptance criteria:**
  1. CSSOM in jsdom: inside the open-posture `:root` rule, `--open-col-w`'s value references `--open-gutter-r` and `--open-gutter-l` and no longer contains `36px`; `--open-gutter-r` contains `env(safe-area-inset-right`.
  2. The computed arithmetic, evaluated by the test from the rule's own text with `100vw = 951`, `env(right) = 84`, `env(left) = 0` and `--pane-gap 24`: `--open-col-w` = 412.5 and `--open-col2-left` = 454.5. With `100vw = 904` and no insets: 422 and 464 (v3.701's values, as `test-open-screen-2-0.js` pins them: the date bar `904 / 2 − 12 − 18`, the right column at 464. Corrected 2026-11-30 by the build-automator: the spec said 419 and 461, which v3.701 never produced).
  3. The rules that read the tokens are unchanged in number: `.nav-pills` (5645), `.log-date-bar` (5646), the toast (5648–5649) and the sheets (5658–5685) still read `--open-col-*` (a count of `var(--open-col` uses equals v3.701's).
  4. Harness `--duo` (TOOL-03): checks 1 and 6 print `ok` on all six tabs; all `*-904` and every 402 state are pixel-identical.
- **Test plan:** new `test-open-col-gutters.js` (the CSSOM rule plus a small `calc` evaluator over the extracted values, the method `test-duo-open-posture-layout.js` uses). Sabotage: restore the `− 36px` expression, and criterion 2's 412.5 must fail.
- **Files:** `index.html` (5533–5541; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, `test-open-screen-2-0.js` (re-pin: its `px()` evaluator and `openVars()`, with a dated note). Guards: `test-duo-open-posture-layout.js`, `test-foldable-hinge.js`, `test-floating-layer.js` (UX-61), `test-coach-sheet.js` (it reads `--open-col2-w` on the sheets).
  - **Why `test-open-screen-2-0.js` is on this line (build-automator, 2026-11-30):** its `px()` resolves `var()` and the hinge's `env(viewport-segment-*)`, but throws on an unknown token with no fallback, and on any other `env()`. Once `--open-col-w` reads `--open-gutter-*`, its tab bar, date bar and toast tests throw. `openVars()` needs `--open-gutter-l`/`-r`, and `px()` needs `env(safe-area-inset-*, 0px)` → 0. Every pinned number stays the same at 0 insets, which is the proof that phones and Android are unchanged. The new test can share that evaluator rather than add a second one.
- **Risk:** low. The arithmetic doesn't change where insets are 0.
- **Device (after merge):** the first letters of the right pane's lines on Today, Progress and History are intact.
- **Status:** ready (after TOOL-03)

### UX-76: Unfolded panes never scroll sideways (F5, D4)
- **Why:** on the Food screenshot, every line of the left pane has lost its first letter ("Ɔf 2313 cal", "Ξaten", "\dd a food"). The pane rule (5584–5589) sets `overflow-y:auto`, which makes `overflow-x` compute to `auto` too. The first card's collapse chevron (`#nutritionChevron` 6445; History's `#historyLogChevron` 7002) overhangs by 2 pt (scrollWidth 426 against clientWidth 424), so a diagonal swipe drifts the pane sideways.
- **Change:** `overflow-x:hidden` on `:root body .posture-split > .split-primary` (5584). UX-23's 12 px reach for the session pane (5593, `margin-left:-12px; padding-left:12px`) stays, so the "now" rule beside the cover's row is still drawn (it sits inside the padding, not outside the box).
  - **Why `hidden`, not `clip` (build-automator, 2026-11-30):** the same rule keeps `overflow-y:auto`. When one axis is a scroller, CSS Overflow 3 computes the other axis's `clip` to `hidden`. Writing `clip` would ship `hidden` while the CSS says otherwise. `hidden` stops the swipe drift, which is the defect.
  - **Flagged, not fixed:** the cause is the chevron's 2 pt overhang (`#nutritionChevron`, `#historyLogChevron`). A hidden axis can still be moved programmatically, for example by a focus scroll near the edge. If the device check still shows drift after a focus, the overhang becomes its own item.
- **Acceptance criteria:**
  1. CSSOM: the pane rule has `overflow-x: hidden` and still `overflow-y: auto`.
  2. CSSOM: the `.today-session-pane` rule at 5593 is unchanged.
  3. Harness `--duo`: check 3 prints `ok` on all six tabs, and `tday-duo` shows the "now" rule (the UX-23 element's bounding box is within the pane's).
- **Test plan:** extend `test-duo-open-posture-layout.js` with criteria 1–2. Sabotage: drop `overflow-x`, and criterion 1 must fail.
- **Files:** `index.html` (5584–5593; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low. The pane is already a scroll container (`overflow-y:auto`), so `position:sticky` inside it works as before, and `hidden` works in every Safari.
- **Device (after merge):** Food's first letters are intact after a diagonal swipe.
- **Status:** ready (after TOOL-03)

### UX-77: Unfolded, the header's buttons stay out of the status column (F4, D1)
- **Why:** on the History and Coach screenshots, the Settings cog sits under the clock. `.settings-cog{right:-10px}` (2169) puts the header's last button 10 pt past the gutter, so it ends at about 877 pt while the status column starts at about 880. Any zoom (History and Coach render ×1.026, §10.1) pushes it under the clock. Search (2159, `right:34px`) and the coach button (2944) are placed from the same edge.
- **Change:** inside the open-posture block only, `.settings-cog` is `right:0`, and search and the coach button keep their 44 px spacing from it (each moves left by 10 px). The phone keeps `right:-10px`, where the cog's icon sits on the gutter by design (UX-52).
- **Acceptance criteria:**
  1. CSSOM: inside the open-posture block, `.settings-cog` resolves `right` to `0px`, and the gaps between the three buttons' `right` values are 44 px each.
  2. CSSOM: outside it, `.settings-cog` is still `right:-10px` (402 unchanged).
  3. Harness `--duo`: check 2 prints `ok` on all six tabs.
  - **Evidence, not a pass condition (build-automator, 2026-11-30):** the same check with the page at scale 1.026 (CDP `Emulation.setPageScaleFactor`), if TOOL-03's harness supports it. Otherwise the PR says it didn't run. **The owner didn't pinch (2026-11-30), so the 1.026 is a defect to find, not user zoom** (UX-92 measures it). Don't tune this rule to absorb it. No right-anchored button can clear the column at that scale: about 867 × 1.026 ≈ 890, past the column's start. So expect that run to show the overlap until the zoom's cause is fixed, and say so in the PR. The rail (UX-82 A, chosen) then moves these buttons to the left edge.
- **Test plan:** new `test-header-open-inset.js`. Sabotage: drop the open rule, and criterion 1 must fail.
- **Files:** `index.html` (2159, 2168, 2944, the open-posture block; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: `test-header-refresh.js`, `test-tab-header.js` (UX-52; it pins `right:-10px`).
- **Risk:** low. The owner picked the rail (UX-82 A, 2026-11-30), so UX-82 moves these buttons into it and **removes this item's open-posture rule in the same version** (no sweep follows). It still ships first: it's one small version, it fixes D1 now, and UX-82 waits for it.
- **Device (after merge):** the cog clears the clock on every tab.
- **Status:** ready (after TOOL-03)

### UX-78: The milestone banner docks to the right page, like the sheets (F7, D8)
- **Why:** on the owner's Today screenshot, "8 weeks in a row" spans both pages across the crease, over the cover. `.celebrate-banner` (2008) is `position:fixed` from `left:16` to `right:16` across the whole screen. Sheets have docked to the right pane since v3.505 (5658–5685); the banner never joined them.
- **Change:** inside the open-posture block, `.celebrate-banner` takes `left:var(--open-col2-left); right:auto; width:var(--open-col2-w)`, the way `.set-sheet` (5680) does. Its bottom offset is unchanged. `triggerCelebration` (32033) is untouched.
- **Acceptance criteria:**
  1. CSSOM: inside the open-posture block, `.celebrate-banner` has `left: var(--open-col2-left)`, `right: auto` and `width: var(--open-col2-w)`.
  2. CSSOM: the phone rule (2009) is unchanged.
  3. Harness `--duo`, the streak-milestone state: check 6 prints `ok`.
- **Test plan:** extend `test-duo-open-posture-layout.js`. Sabotage: remove the rule, and criterion 1 must fail.
- **Files:** `index.html` (2008, the open-posture block; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: the suites that read `celebrate-banner` (`test-moments.js`, `test-coach-header-button.js`, `test-tap-counts.js`, `test-css-mechanical-token-dedup.js`; re-grep). A rule count that moves because of this one added rule is a §4a re-pin.
- **Risk:** low.
- **Status:** ready (after UX-75) *(build-automator, 2026-11-30: was "after TOOL-03". It docks to `--open-col2-left`/`--open-col2-w`, which are off by the inset error until UX-75 lands, so check 6 can't honestly pass before then. UX-75 waits for TOOL-03, so this still does too.)*

### UX-79: Unfolded, one row of chrome per page; the right page starts at the top (F10, D5, D9)
- **Why:** unfolded, Today's header takes 237 pt (eyebrow, title, profile line, streak, then the date bar) across both pages, but only fills the left. The left pane's visible window is 321 pt, less than half a phone's, and the right page opens on a 237 pt empty band (the Today screenshot; §10.2 D5, D9). Height is the scarce dimension at 669 pt; this item gives it back.
- **Change:** inside the open-posture block, and with the marker-class pattern `syncTodayChrome` (43730) and `arrangeLearnForPosture` (16702) already use (a class set on posture change, no new layout layer):
  - the header (`<header>` 5799) is confined to the left page's width (`--open-col-w`, from UX-75), and its rows collapse to one: the eyebrow and the title on one line, the streak beside them; `#headerSub` (the profile line, for example "6'2" · 245 lb · recomp") is hidden unfolded, since it's in Settings;
  - on Today, the date stepper sits on the title row, on the right of the left page, in place of its own full row;
  - the right page (the split tab's column 2) starts at the top of the screen, with the tab's existing card titles as its running head. Nothing is added to the markup for it: the column's grid rows start at the top because the header no longer spans it;
  - search, the coach button and Settings are in the rail (UX-82 A, which now lands first), so nothing of theirs is left in the header.
- **Acceptance criteria:**
  1. jsdom, with `matchMedia` stubbed to match `OPEN_POSTURE_QUERY`, after the real posture handler runs: the marker class is on the element the CSS keys on, and with `matchMedia` not matching after a `change` event it's removed (both directions, one call each).
  2. CSSOM: inside the open-posture block, `#headerSub` is `display:none` under the marker, and the header's width is `var(--open-col-w)`.
  3. CSSOM: outside the block nothing in the header's rules changed (402 identical).
  4. Harness `--duo`: on Today the right page's first card's top ≤ 40 pt, and the left pane's visible height (from its top to the bar's top) ≥ 440 pt.
  5. `test-today-chrome.js` and `test-header-refresh.js` pass, re-pinned only for open-posture assertions, with a dated note.
- **Test plan:** new `test-open-header.js`. Sabotage: skip the class removal on the `change` back to folded, and criterion 1 must fail.
- **Files:** `index.html` (`<header>` 5799–5820, its CSS near 2140–2176, the date bar's open rule 5646, `syncTodayChrome` 43730, the open-posture block; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: `test-open-screen-2-0.js` (the left pane's height sum), `test-duo-open-posture-log-split.js`, `test-duo-posture-continuity.js`.
- **Risk:** medium. The header is global, so every tab's open layout moves up. Each tab's `duo` state must be looked at in the PR's contact sheet. Phones are untouched.
- **Why it waits for UX-82 (build-automator, 2026-11-30):** as written, it can't be built with the bar kept.
  - `header{position:relative}` (2179) is the containing block for search, the coach button and Settings (`right:34px`/`78px`/`-10px`). Confining the header to `--open-col-w` carries all three onto the left page's top-right, so "they stay where UX-77 put them" can't hold.
  - Every "after" render (`contact-sheet.png`, `today-dark.png`) draws the **rail**, with those buttons in it. No render shows this header with the bar.
  - The Change asks for "the eyebrow and the title on one line" and also "the date stepper on the title row", while the renders show the running head above the title. It doesn't name the marker class or which posture handler sets it, although criterion 1 tests both.
  - With A (the rail), the buttons leave the header in UX-82, and this item builds as written. With B, the design-engineer first has to say where the three buttons go, and render it.
- **Status:** ready (after UX-82) (owner 2026-11-30: the rail, "Go with your recommendation"; build-automator, was needs-owner through UX-82). **Build to the rail renders** (`tools/design/foldable/renders/contact-sheet.png`, `today-dark.png`) where the Change's wording differs: the running head (eyebrow) on its own short row, then the title with the date stepper and the streak on one row. Name the marker class and the posture handler that sets it in the PR, following `syncTodayChrome`'s pattern.

### UX-80: Unfolded, Log set is on screen without scrolling (F11, D5)
- **Why:** on the owner's Today unfolded, "5 reps" fills the cover while **Log set is off screen** (y 641–711 of a 669 pt screen, §10.2 D5). The mission line is one tap per set; on the device he trains with, it's a scroll and a tap. UX-67 (v3.675) pinned Log in a band at the cover's foot, but the cover is sized for a phone screen (`min-height` to the tab bar), not for the pane.
- **Change:** inside the open-posture block, the cover's height is the left pane's visible height (after UX-79), so UX-67's band (`.cover-log`, 1134, `margin-top:auto`) sits at the page's foot, not the screen's. If the band still doesn't fit in the warm-up or drop-offer state, the numeral may step down to UX-73's narrow size inside the open block only; the PR says whether it did. No markup or handler changes.
- **Acceptance criteria:**
  1. CSSOM: inside the open-posture block, `.cover` (Today's `#upNext`) has a `max-height` or `height` derived from the pane's container height (`cqh`, as the pane rule at 5584 uses), and `.cover-log` keeps `margin-top:auto`.
  2. CSSOM: outside the block, `test-cover-band.js`'s pins hold unchanged (402 identical).
  3. Harness `--duo`: `#upNextLog`'s bottom ≤ `innerHeight − inset-bottom − 12` with the pane at scroll 0, in the ready, resting (`#coverRestSkip`), warm-up and drop-offer states (check 5).
  4. `test-tap-counts.js` unchanged.
- **Test plan:** extend `test-cover-band.js` with an open-posture case (criterion 1), with a dated note that only the open block is added. Sabotage: drop the open rule, and criterion 3's harness check prints `FAIL`, plus criterion 1 fails.
- **Files:** `index.html` (cover CSS: `.cover` 911 to `.cover-log` 1134 and the rules near it, the open-posture block; `APP_VERSION`; `WHATS_NEW`), `sw.js`, `test-cover-band.js`. Guards: `test-today-cover.js`, `test-rest-cover.js`, `test-cover-warmup.js`, `test-cover-drop-offer.js`, `test-cover-small-fixes.js` (UX-73).
- **Risk:** medium: the cover is the app's centre. With the rail (UX-82 A, the owner's pick, built before this) the left page also gains the bar's 111 pt.
- **Device (after merge):** Log set and the chips are on screen on Today unfolded, ready and resting.
- **Status:** ready (after UX-79)

### UX-81: Unfolded Coach: the composer at the left page's foot, and the disclaimers without their cards (F13, F21)
- **Why:** on the Coach screenshot, the input is under the tab bar. The conversation card (`.split-primary`, ~7189) grows with the thread, so the composer (`.coach-chat-input-row` 4024, `#coachChatInput`) ends below the fold. On the right, the key disclaimer and the clip-privacy note are two framed cards that push the form check below the fold (7156–7176).
- **Change:** inside the open-posture block only:
  - the Coach pane is a column: the thread (`#coachChatLog`) scrolls, and the composer row and Clear sit at its foot, the Messages pattern;
  - **F21:** when `visualViewport.height` drops below `innerHeight` (the keyboard), the pane's height follows `visualViewport.height`, so the composer and the newest message stay above the keyboard. A `resize` listener on `visualViewport` sets one CSS variable, only while Coach is the active view;
  - the disclaimer (`#coachView .care-disclaimer-card .care-disclaimer`) and the clip note (`#coachView .privacy-note`) lose their boxed fill and padding. **Their words are unchanged**, and both stay visible before the form, at first view.
  - **Which rule (build-automator, 2026-11-30):** the box comes from the shared rule `.privacy-note, .care-disclaimer-card .care-disclaimer, .notice` (1352: `--surface-2` fill, 12/14/40 padding). `.care-disclaimer-card` itself has had no frame since 4008. Scope the override to `#coachView`: `#careView` (7069) and the progress-photo note (6722) use the same classes and must not change.
- **Acceptance criteria:**
  1. jsdom: with `visualViewport` stubbed (`height` 669 then 360, dispatching `resize`) while `coachView` is active, the real listener sets the variable to 360px; with another view active it doesn't.
  2. The send flow is unchanged: a real click on `#coachChatSend` with `callClaudeChat` stubbed at the network boundary appends the user's message exactly once (as `test-coach-tab-order.js` does).
  3. The disclaimer's and the clip note's `textContent` equals v3.701's, byte for byte (a pinned string in the test).
  4. Harness `--duo`, Coach: `#coachChatInput`'s bottom ≤ `innerHeight − inset-bottom − 12` at first view, and the form's first input's top is within the screen.
  5. CSSOM: outside the block, nothing changed (402 identical). Inside it, every new disclaimer or note selector starts with `#coachView`, so `#careView`'s disclaimer keeps its box unfolded.
- **Test plan:** new `test-coach-open-composer.js`. Sabotage: drop the `visualViewport` listener, and criterion 1 must fail.
- **Files:** `index.html` (`#coachView` 7155–7210, `.coach-chat-input-row` 4024, the open-posture block (the `#coachView`-scoped overrides of the 1352 rule go there; 1352 itself is untouched); `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: `test-coach-tab-order.js` (it drives `coachChatSend`), `test-coach-2-0.js`, `test-app-2-0.js` and `test-sections.js` (they read `care-disclaimer`).
- **Risk:** low to medium. The listener must be removed or idle off Coach. The disclaimer words are pinned (BIZ-06).
- **Status:** ready (after UX-75)

### UX-82: Unfolded navigation: a rail on the left, or keep the half-width bar (F9, or F6)
- **Why:** height is the scarce dimension unfolded (669 pt), and the device already takes an 84 pt column on the right. The half-width bottom bar costs the left page 111 pt, and two equal columns put the gutter 33 pt left of the crease, so the right page's first 21 pt sit on it (D3). `design-vision.md` §10.3 compares five options; the contact sheet shows today and the rail side by side (`tools/design/foldable/renders/contact-sheet.png`).
- **Options (the owner picks):**
  - **A, the rail (recommended):** a 72 pt rail on the left edge, `clamp(64px, env(safe-area-inset-right) − 12px, 96px)` wide. From the top: the mark, search and coach (moved from the header), space, the five tabs bottom-weighted (44×54 each), and Settings last. It balances the status column, so the pages are symmetric about the crease, 379.5 pt each (wider than a 375 pt iPhone; the cover fits 320 since UX-73). It returns the 111 pt to the left page and fixes D3 by construction. The order, labels, `aria-label`s and `VIEW_RENDERERS` routing are unchanged, with no DOM move: it's CSS on the same `.nav-pills` and header buttons. More opens beside the rail. v3.498 rejected a 116 pt sidebar on the assumption of no right inset, which no longer holds.
  - **B, keep the bar, and put the gutter on the crease (F6):** the pane gap is centred on 50vw rather than the column's middle. It needs UX-92's crease photo first, to confirm the crease really is at 50vw.
- **Acceptance criteria (A):**
  1. jsdom: the five tabs' order, labels, `aria-label`s and click routing through `showView` are identical to v3.701 (the tab bar suites unchanged); every rail target's CSSOM size ≥ 44 pt.
  2. CSSOM: outside the open-posture block nothing changed (402 identical).
  3. Harness `--duo`: the rail at `[0, 0, rail-w, 669]`; the two pages symmetric about 50vw ± 1; checks 1, 2, 3, 4 and 6 `ok`. *(Build-automator, 2026-11-30: was "checks 1–6". Check 5, Log set on screen, is UX-80's, which now builds after this item, so it can't be a pass condition here. The PR reports check 5's result as information.)*
- **Acceptance criteria (B):** harness `--duo` check 4 `ok` on every tab; the gap's centre at 50vw ± 1.
- **Test plan:** new `test-open-rail.js` (A) or an extension of `test-duo-open-posture-layout.js` (B). Sabotage (A): reorder two tabs in the rail CSS with `order`, and criterion 1 must fail.
- **Files:** `index.html` (`.nav-pills` 5840 and its CSS, the header buttons, the open-posture block 5645–5686, `[HINGE]` 5706–5707 including the `--gutter-l` fallback noted in UX-75; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: `test-tab-bar.js`, `test-nav-pill-visual-weight.js`, `test-floating-layer.js`, `test-open-screen-2-0.js`.
- **Risk:** medium (A): navigation on the open screen changes; the owner chose it (2026-11-30). **No mirrored variant:** the owner says the status column stays on the right in both unfolded orientations ("clock is always on the right side"), so the rail is always on the left.
- **Also in this version:** remove UX-77's open-posture header-button rule, because the buttons move into the rail. Fix the `[HINGE]` `:root` fallbacks (`var(--gutter-l, 18px)`, `var(--gutter-r, 18px)`), as the Files line says.
- **Status:** ready (after UX-77) (owner 2026-11-30: "Go with your recommendation": **option A, the rail**). Build A only; criteria (A) apply, and (B) is not built. It goes before UX-79 and UX-80, whose header and cover build on it.

### UX-83: Unfolded Progress scrolls inside itself, like every other tab (F14, D6, D10)
- **Why:** on the device only, Progress's tab bar rides up the screen while scrolling, then off it (D6); Chromium doesn't reproduce it. Progress is the one tab that scrolls the **page** unfolded, because Analysis is a dashboard, not a `.posture-split` (the comment at 5564–5565: "Analysis … keeps scrolling the page"). The likely causes are WebKit's fixed positioning under a zoomed visual viewport, or the page-scroll and pane-scroll models alternating between tabs. Neither is confirmed.
- **Change (once diagnosed):** unfolded, `#analysisView` (6821) is the scroller (`height:100dvh` column, `overflow-y:auto`, as the split tabs use). `isAppScroll` (44576), which knows only `.posture-split` and its `.split-primary`, learns `#analysisView`, and so do the posture anchor (`wirePostureContinuity`, 44592) and the jump rail's scroll-to.
- **Acceptance criteria:**
  1. jsdom: the real `isAppScroll` returns true for `#analysisView` unfolded, and false folded.
  2. The posture anchor restores the reading line inside `#analysisView` across a posture change (extend `test-duo-posture-continuity.js`).
  3. The jump rail's chip scrolls `#analysisView`, not the window, unfolded; `test-analysis-collapse.js` passes.
  4. Harness `--duo`: `scrollY` stays 0 after a wheel scroll on Progress, and the bar's top is unchanged.
- **Test plan:** extend `test-duo-posture-continuity.js` and `test-analysis-collapse.js`; each new behaviour gets its own sabotage (drop the `#analysisView` branch from `isAppScroll`, and criterion 1 must fail).
- **Files:** `index.html` (6821, the open-posture block ~5574–5600, `isAppScroll` 44576, `wirePostureContinuity` 44592, the jump rail's scroll target; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the tests. Guards: `test-progress-lead-open.js` (UX-60).
- **Risk:** medium: three scroll consumers move together.
- **Status:** waiting on the device (not ready). It becomes `ready` when the owner's UX-92 screenshots unfolded on Progress confirm the page-scroll cause. The owner will send them once UX-92 ships (2026-11-30, "yes"). He also confirmed he didn't pinch (2026-11-30), so the readout's zoom on Progress counts as evidence. If they point elsewhere, the item is rewritten first.

### UX-84: Unfolded, the build stamp ends the right page instead of a fixed strip (F8, D7)
- **Why:** every pane is cut off at the bottom by "Platestep v3.701 · schema v9" (D7). Unfolded, the footer is fixed under the right pane at 20 pt plus the inset (5596–5598), and the left pane's height formula assumes it (5587–5588). The stamp is for support, not for reading mid-session.
- **Change:** unfolded, `#appFooter` (7340) leaves the fixed strip and renders as the last row of the right pane, in the same text that `renderAppFooter` (53113) writes. The pane's `max-height` sum drops the footer's 20 pt. The stamp also stays where it already is in Settings → Diagnostics.
- **Acceptance criteria:**
  1. CSSOM: inside the open-posture block, the `.app-footer` rule has no fixed `height`, and the pane's `max-height` no longer subtracts it.
  2. The real `renderAppFooter` output is unchanged (`test-app-slogan.js` passes).
  3. Harness `--duo`: no fixed element overlaps any pane's content box.
- **Test plan:** re-pin `test-open-screen-2-0.js` (the footer height pin, 424) with a dated note; extend `test-app-slogan.js` for criterion 1. Sabotage: restore the fixed height, and criterion 1 must fail.
- **Files:** `index.html` (5584–5600, 7340; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the tests.
- **Risk:** low.
- **Status:** ready (after TOOL-03) (owner yes 2026-11-30: "yes", the version line ends the right page unfolded and stays in Diagnostics). It waits for TOOL-03 because criterion 3 is a `--duo` harness check.

### UX-85: Folding keeps your place: the day, the open item, typed text and an open sheet (F17)
- **Why:** `wirePostureContinuity` (44592) keeps the reading line, and `renderExerciseDetail` and `syncTodayChrome` re-render on the posture change. But a selection isn't carried: History's open day, Learn's open item, Food's half-typed search with its focus, and an open sheet. **Google Play requires this from April 2027:** Tier 3 of its adaptive app quality guidelines says apps "must preserve state (scroll position, text input, media playback) during … folding/unfolding" ([Android Developers, 2026-11-18](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards)). Play is the first store (D8).
- **Change:** on the `OPEN_POSTURE_QUERY` change, one handler records the active element (if it's a text field: its id, value and selection), the open sheet's id, History's selected day and Learn's open item, all **in memory** (folding is a resize, not a reload, so no stored key). After the re-layout it restores each: the focus and caret, the sheet re-docked rather than closed, and the selection scrolled to. It reuses the existing handlers' order; there's no new listener per tab.
- **Acceptance criteria:**
  1. jsdom: with `#foodSearchInput` focused, its value "chick" and the caret at 5, a posture `change` (stub `matchMedia`, dispatch) leaves the same element focused with the same value and caret.
  2. With History's day "2026-11-24" selected, after `change` the same day is selected.
  3. With the set sheet open, after `change` it's still open (`active`), and its inputs keep their values.
  4. No `window.storage` or `localStorage` write occurs (counted).
  5. `test-duo-posture-continuity.js` passes unchanged (the anchor still works).
- **Test plan:** extend `test-duo-posture-continuity.js`; harness resize `duo` → 402 → `duo` with the selection asserted as PR evidence. Sabotage: skip the focus restore, and criterion 1 must fail.
- **Files:** `index.html` (`wirePostureContinuity` 44592, the posture listeners at 16730, 35000 and 35375; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** medium: several listeners share the change event; order matters. iOS may blur the field on a resize; the device check says whether the keyboard reopens.
- **Status:** ready (after BL-38) *(build-automator, 2026-11-30: was plain `ready`. The roadmap puts it after the launch gate, but the loop only skips what a status tells it to. BL-52 is held and BL-37/BL-38 wait on it, so a plain `ready` here would be built in the next batch, ahead of the gate.)*

### UX-86: Unfolded Food: the day on the left page, adding on the right (F12, F21)
- **Why:** on the Food screenshot, "Add a food" and its chips sit at the left pane's foot under the bar, while the right page holds the grocery list. Adding is the task, so it gets a page. Mock-up: `tools/design/foldable/renders/food-dark.png`.
- **Change:** on the posture change, the "Add a food" group (the label, `#foodSearchInput` 6487, `#foodRecents`, the results and the USDA slot) moves into a right-page container, and back when folded, with `arrangeLearnForPosture`'s pattern (16702): listeners move with the nodes, and the phone order never changes. The keyboard rule from UX-81 (F21) keeps the field and its results above the keyboard.
- **Acceptance criteria:**
  1. jsdom, `matchMedia` matching: the search field's closest container is the right-page container, and it's in grid column 2.
  2. Not matching (after `change`): the document order of the Food view's children equals v3.701's (a pinned list of ids).
  3. A search typed before the move still returns results after it (the real input handler, with the food search stubbed at the network boundary).
  4. Harness `--duo`, Food: the search field's top ≤ 200.
- **Test plan:** new `test-food-open-pages.js`. Sabotage: skip the move back, and criterion 2 must fail.
- **Files:** `index.html` (`#logView` 6439–6500, the open-posture block; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: `test-duo-open-posture-log-split.js`, `test-food-recents.js`, `test-tap-counts.js`.
- **Risk:** medium: moved nodes must keep their listeners (they do, as Learn's do).
- **Status:** ready (after BL-38, UX-81) *(build-automator, 2026-11-30: was plain `ready`. The roadmap puts it after the launch gate, but the loop only skips what a status tells it to. BL-52 is held and BL-37/BL-38 wait on it, so a plain `ready` here would be built in the next batch, ahead of the gate.)* *It also needs UX-81: its Change reuses UX-81's keyboard rule (F21).*

### UX-87: No motion when the screen folds or unfolds (F18)
- **Why:** Safari reports a fold only as a resize, after the fact, so `expand-wrap` and the sheets animate from their old geometry. The right feel is instant and in place (`design-vision.md` §10.5).
- **Change:** on the `OPEN_POSTURE_QUERY` change, a class on `<html>` sets `transition:none` on everything for one animation frame, then is removed. Reduce Motion is unaffected.
- **Acceptance criteria:**
  1. jsdom with a stubbed `requestAnimationFrame`: after the change the class is present; after one frame it's gone.
  2. CSSOM: the class's rule sets `transition: none` and is not inside a `prefers-reduced-motion` block.
- **Test plan:** new `test-posture-no-motion.js`. Sabotage: never remove the class, and criterion 1 must fail.
- **Files:** `index.html` (the posture listener, the CSS; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low.
- **Status:** ready (after BL-38) *(build-automator, 2026-11-30: was plain `ready`. The roadmap puts it after the launch gate, but the loop only skips what a status tells it to. BL-52 is held and BL-37/BL-38 wait on it, so a plain `ready` here would be built in the next batch, ahead of the gate.)*

### UX-88: Unfolded History: a compact month with its sessions under it (F15)
- **Why:** on the History screenshot, the month alone fills the left page: the cells scale to the pane's width, at 128 pt per row.
- **Change:** inside the open-posture block, `#historyHeatmapGrid` (7018) cells are capped at 44–56 pt tall, so the month and at least three of its sessions fit on the left page.
- **Acceptance criteria:**
  1. CSSOM: the open rule caps the cell height between 44 and 56 px.
  2. Harness `--duo`, History: the cell height is 44–56, and ≥ 3 session rows are on the left page at scroll 0.
  3. Outside the block nothing changed (`test-heatmap-future-days.js` passes).
- **Test plan:** extend `test-heatmap-future-days.js` or new `test-history-open-month.js`. Sabotage: drop the cap, and criterion 1 must fail.
- **Files:** `index.html` (7009–7020, the calendar CSS, the open-posture block; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test.
- **Risk:** low.
- **Status:** ready (after BL-38) *(build-automator, 2026-11-30: was plain `ready`. The roadmap puts it after the launch gate, but the loop only skips what a status tells it to. BL-52 is held and BL-37/BL-38 wait on it, so a plain `ready` here would be built in the next batch, ahead of the gate.)*

### UX-89: Unfolded Learn: the right page is never empty (F16)
- **Why:** on the Learn screenshot, the right page's lower half is empty. `arrangeLearnForPosture` (16702) puts search, Recently trained and the index on the left; an opened exercise or technique still opens as a sheet.
- **Change:** unfolded, opening an exercise or a technique renders it into the right page instead of a sheet; folded, it's the sheet as now. By default (nothing opened) the right page shows the first lift of today's session.
- **Acceptance criteria:**
  1. jsdom, `matchMedia` matching: the real open call for an exercise renders it in the right page, and no sheet gains `active`.
  2. Not matching: the same call opens the sheet (v3.701's behaviour).
  3. Unfolded with nothing opened, the right page holds today's first lift's name.
- **Test plan:** new `test-learn-open-page.js`. Sabotage: always open the sheet, and criterion 1 must fail.
- **Files:** `index.html` (`arrangeLearnForPosture` 16702, the open functions near 16642–16760; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test. Guards: `test-learn-tab-card-order.js`, `test-sheet-focus-and-figures.js` (UX-57).
- **Risk:** medium: two open paths for one action. Focus must land on the opened item (UX-57's rule).
- **Status:** ready (after BL-38) *(build-automator, 2026-11-30: was plain `ready`. The roadmap puts it after the launch gate, but the loop only skips what a status tells it to. BL-52 is held and BL-37/BL-38 wait on it, so a plain `ready` here would be built in the next batch, ahead of the gate.)*

### UX-90: The finish sheet and the weekly recap as a two-page spread (F19)
- **Why:** the one place where open is better than folded, not just bigger. Left page: the result (the week strip, three numbers, the best set huge). Right page: "Next time" and why, and the share card as it will look. It's layout only: UX-09a and UX-11 own the content. It's also the strongest foldable screenshot for Play's foldable listing slots (business.md §9).
- **Change:** to be written after the owner sees a render (design-engineer, `tools/design/foldable/`).
- **Acceptance criteria:** jsdom on the open layout's rules, and the harness at `duo`; written with the render.
- **Status:** needs-owner (owner yes 2026-11-30 to a render). **Next step: the design-engineer renders it after UX-80 ships** (Log set on screen), in `tools/design/foldable/`, and writes the Change, criteria and Files with it. It becomes `ready` only after the owner approves the render.

### UX-91: Bench mode, "Prop it up", on the open Today (F20)
- **Why:** for the Duo stood half-open on a bench like a book. iOS gives no posture or hinge API, so it can only be offered, not detected (`design-vision.md` §10.6). The left page becomes the next set at full height with the rest countdown; the right becomes the cues and the form video; Screen Wake Lock if it works in a home-screen app (unverified).
- **Change:** written only if the owner says he props it up.
- **Status:** needs-owner (owner 2026-11-30: "I have not tested it, so revisit"). Revisit once he has tried standing the Duo half-open at the gym. On a yes, it's written after UX-80. On a no, it's dropped, with P3, the propped camera check.

---

## Workouts in rounds: yoga flows, circuits, intervals and rehab sequences (project manager, 2026-11-30, against v3.709)

**Why this section exists.** The owner reported that Today runs yoga flows wrong. A flow is pose 1 to 5, a rest, then the same five poses again for several rounds. The app runs one exercise and all its sets, then the next. The exercise-auditor and the design-engineer investigated at v3.708, and on 2026-11-30 the owner answered "Go with your recommendations" to all six design picks (below). Every line number here was re-grepped at **v3.709** (`origin/Branch-1` d8124b6), and every count was measured by running the real functions (`restUnitKind`, `getDefaultRestSeconds`, `getRestReasonLabel`, `getSetFieldUnit`, `parseSetCount`, `coverTimedValue`) over the program tables, not by reading them. Baseline: `check.sh` green, 318/318 suites.

**What's wrong today (auditor, re-measured at v3.709):**
- **Only pairs exist.** `superTag` fuses one exercise with the next (`groupIntoUnits` 28428, `renderWorkout`'s `isSupersetTop` and `isSupersetBottom` 31513–31514, the assembly pass 31894–31902, `assembleSupersetPair` 31941). There is no way to say "these five poses, three rounds".
- **Rest fires after nearly every set** (`wireSetsBlock`'s rest at 36184–36199). Only a superset's lead-in skips it. Measured:
  - Sun Salutation Flow "5 rounds": 45 s after every round ("Mobility · easy pace").
  - Downward Dog "5 breaths ×3": 30 s after each hold ("Flow · move on when ready").
  - Jump Rope — Tabata Intervals "8 rounds": **90 s, labelled "Hypertrophy · isolation"**. The Tabata protocol is 20 s of work and **10 s** of rest ([Tabata et al. 1996, MSSE 28:1327](https://pubmed.ncbi.nlm.nih.gov/8897392/)).
  - Burpees "4×10" in Boxing S&C's circuit: 90 s, "Hypertrophy · isolation".
  - 402 more cardio rows get a hypertrophy label: 388 continuous blocks ("Warm-up Jog 10 min", "Endurance Ride 45-60 min") and 14 rep rows (Burpees, Burpee Broad Jumps).
- **The cover fills the wrong number** (`coverTimedValue` 34477 takes the first number after the `×`):
  - "5 breaths ×3" fills **3** breaths, and "6 breaths/side ×2" fills **2**.
  - "5 rounds" renders 5 rows (`parseSetCount` 28263) and fills **5** on each, so one tap per row logs 25 rounds.
  - "5 breaths/side" has no multiplier, so `parseSetCount` falls back to **3 rows**.
  - The tile's label reads "Reps" for breaths and rounds (`fillSetLogger` 34467).
- **Labels (design-engineer):**
  - "4×2min" (no space) reads as reps: `getSetFieldUnit` (28252) needs a word boundary before `min`, so the cover says "4×2min reps" and Log says "Enter reps". **61 prescriptions** are written this way (28× "4×1min", 18× "6×1min", 5× "4×2min", 4× "4×1min/side", 3× "3×5min", 3× "3×1min").
  - Hold chips read "×30s/side": the v3.679 time rule in `renderSetChips` (34727) only matches a target that *ends* in "s", so "/side" and "/partner" fall through to "×".
  - Tree Pose's cover chip is clipped to "20-30s/sid": `.cover-chip` (CSS 1156) is `overflow:hidden; white-space:nowrap`.
- **History is per exercise** (`exKey`), with no round index. A round is simply set *r* of each item, so **nothing about storage has to change.**

**Who's affected:**
- **Yoga:** Vinyasa & Flow d1, d2, d4, d5 (Yin) (`YOGA_STYLES.flow` 14119); Hot Yoga d1, d2, d4, d5 (14181); Partner Yoga d1, d2, d4, d5 (14248); plus their day-count variants (`PROGRAM_DAY_COUNT_VARIANTS` 17959: `yoga.flow` 26881, `.hot` 27150, `.couples` 27441).
- **Mobility** d5 "Full Body Flow" (11532).
- **Circuits:** Boxing S&C d6 (12124), Hyrox d4 and d6 (12241, 12255), Pilates d2 and d4 (12318, 12327), Obesity-Modified d5 (12647) and Diabetes d5 (12759).
- **Intervals:** Jump Rope d5 "HIIT Intervals" (11449; the Tabata is on **Day 5**) and its 4 variant copies (20458, 20502, 20544, 20595).
- **Rehab:** prenatal d5 (13018), postpartum d1 (13040), Senior d2 and d6 (11897, 11931).
- **Not affected:** Athletic jumps and sprints, BL-44's ladders, the warm-up ramp, run repeats, combat N×3-min rounds.

**The model (auditor and design-engineer, owner yes 2026-11-30).** `superTag` generalises into a **group**: a kind (`superset` | `circuit` | `flow` | `interval` | `rehab`), a round count, rest between items (default 0) and rest between rounds. N exercises weave so that round *r* is set *r* of each. Rest fires only after the round's last item. A superset is a two-item group, so the 24 existing `superTag` entries keep working unchanged, and UX-63's tests pass as they are.

**Owner's picks (2026-11-30, "Go with your recommendations").** The renders are in `tools/design/rounds/renders/` (`rounds-yoga.png`, `rounds-circuit.png`, `rounds-tabata.png`):
1. **Logging, option A: tap per pose.** The cover reads "Warrior II · Round 2 of 3 · Pose 3 of 5 · 30 s each side", with a round track, a "Then Bridge Hold · no rest" line and a secondary "Log round 2 · 3 left". Circuits and rehab groups use A too. **Interval groups use option C,** the guided countdown. Guided timing for yoga is a later opt-in (UX-96, parked).
2. **Unequal set counts:** the last rounds are shorter (a dash in the list). The program content isn't padded to align.
3. **Tabata storage:** 8 sets of 20 s on the same exercise. Storage is unchanged, and "8 rounds" is re-authored as "8×20s".
4. **"/side" holds:** one log per pose covers both sides.
5. **Rest between yoga rounds:** 30 s by default.
6. **Countdown cues:** a sound generated in the app (no audio file) plus the existing wake lock. No vibration on the iPhone PWA.

**Progression by kind (auditor):**
- **Flow:** none.
- **Strength circuit:** reps first, then +1 round; 60–90 s between rounds.
- **Interval:** work and rest are fixed; +rounds only, and rest is never cut.
- **Rehab, prenatal and senior:** never automatic, with a hard cap of 0 added rounds. This extends the existing gates (`analyzeProgressionSignal`'s `clinicalProgram` 29846, `suggestRepProgression` 30478).

**Stored data: none of these items is a stored-data change.** The group lives in the built-in program tables, which aren't stored. Logs keep their shape (one entry per exercise, one set per round). No key, field or migration is added, and the countdown keeps no state across a reload. So no item here needs the owner's confirmation in the builder session.

**Order and slots** (roadmap): the three quick fixes at **72f2–72f4**, right after BIZ-35 (72f1, the next build) and ahead of the foldables and the bring-your-own-routine features. The rounds system at **75f–75m**, after BL-93 (75e) and inside Phase 3's numbering, so the launch gate includes it.

**Clinical review.** BL-104 (Obesity and Diabetes circuits) and BL-106 (prenatal, postpartum and Senior) change what the medically modified and senior programs show. The clinician's slim review (BIZ-15, `launch-checklist.md` §3) covers exactly those programs, so both must merge **before the clinician reads**, or the review is paid for twice (the same reasoning as BL-40).

### BL-99: Conditioning rest tells the truth: Tabata rests 10 s, and cardio never reads "Hypertrophy"
- **Why:**
  - The Tabata protocol is 7–8 bouts of 20 s at about 170% VO2max with **10 s** between them ([Tabata et al. 1996](https://pubmed.ncbi.nlm.nih.gov/8897392/)). The app rests **90 s** after each of the 8 "rounds" and calls it "Hypertrophy · isolation": the real `restUnitKind({name:'Jump Rope — Tabata Intervals', sets:'8 rounds'})` returns `null`, because `prescriptionCount` (30151) needs a `×`, so it falls to the hypertrophy branch of `getDefaultRestSeconds` (30304). A 4-minute protocol becomes 16 minutes, and it's no longer a Tabata.
  - 402 more cardio rows show "Hypertrophy · isolation" on the rest timer and its tip (`REST_TIER_TIPS` 33292): 388 continuous blocks (Warm-up Jog, Endurance Ride, Walking, Cool-down Swim and so on) and 14 rep rows (Burpees, Burpee Broad Jumps). The tip then explains Schoenfeld's hypertrophy rest to someone who just walked for 20 minutes.
- **Change:**
  1. In `restUnitKind` (30263), before the `prescriptionCount` branch: a name matching `/tabata/i` returns `'tabata'`. `REST_BY_UNIT` (30289) gains `tabata: {sec: 10, label: 'Tabata · 10 s between rounds'}`.
  2. At the end of `restUnitKind`, where it would return `null`: a `cardio`-category row returns `'continuous'` when `parseSetCount(sets) === 1` and the unit is minutes, or `'conditioning'` when its rep tier is hypertrophy or unparseable. `REST_BY_UNIT` gains `continuous: {sec: 90, label: 'Continuous cardio · move on when ready'}` and `conditioning: {sec: 90, label: 'Conditioning · partial recovery'}`. **The numbers stay at 90 s**; only the label changes. Cardio rows in the endurance tier (Wall Balls, 75 s, "Endurance range · isolation") are left alone.
  3. `REST_TIER_TIPS` gains a tip for each of the three new labels. The Tabata tip cites Tabata 1996 in one plain sentence.
  4. `WHATS_NEW`: "The Tabata intervals on Jump Rope Day 5 now rest 10 seconds between rounds, as the protocol is written, instead of 90. Walks, runs, rides and burpees no longer say "Hypertrophy" on the rest timer."
- **Acceptance criteria** (the real `restUnitKind`, `getDefaultRestSeconds`, `getRestReasonLabel` with the real `exerciseInfo`):
  1. `{name:'Jump Rope — Tabata Intervals', sets:'8 rounds', noWeight:true}` → 10 s, "Tabata · 10 s between rounds". The same for `sets:'8×20s'` (BL-105's wording), so the rest holds across the re-authoring.
  2. `{name:'Warm-up Jog', sets:'10 min'}` → 90 s, "Continuous cardio · move on when ready". `{name:'Burpees', sets:'4×10'}` → 90 s, "Conditioning · partial recovery".
  3. **The sweep:** over every `{name, sets}` in `programs`, `MEDICAL_STYLES`, `YOGA_STYLES`, `COMBAT_STYLES`, `CYCLING_STYLES`, `WATERSPORTS_STYLES` and `PROGRAM_DAY_COUNT_VARIANTS`, 0 rows whose `exerciseInfo` category is `cardio` get a label starting "Hypertrophy". Every row's seconds equal v3.709's except the 5 Tabata rows (a before/after table built in the test from a copy of v3.709's `REST_BY_UNIT` branch, as `test-rest-units.js` does).
  4. Non-cardio rows are unchanged: Bench Press "4×6-8" stays 150 s "Hypertrophy · compound", and Lateral Raise "3×12-15" stays 75 s.
  5. `REST_TIER_TIPS` has a non-empty entry for each label in `REST_BY_UNIT` (a coverage check, so a new label can't ship without its tip).
  6. **Sabotage:** drop the tabata branch and criteria 1 and 3 fail; drop the cardio fallback and criterion 3 fails with a count of 402.
- **Test plan:** extend `test-rest-units.js` with a `BL-99` block (criteria 1–5, plus the sweep).
- **Files:** `index.html` (`restUnitKind` 30263, `REST_BY_UNIT` 30289, `REST_TIER_TIPS` 33292, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-rest-units.js`. Re-pin check: `test-rest-tier-parsing.js` and `test-session-time-estimate.js` extract these functions; the session estimate for Jump Rope d5 drops by about 10 minutes (8 × 80 s), so any day-total fixture on that day re-pins with a `(BL-99)` note.
- **Risk:** low. One number changes (the Tabata's rest) and about 400 labels. The rest pill's ring colour reads the label (`startRestTimer` 33609–33611) only for the strength and endurance labels, so no colour changes. Guarded by `test-rest-units.js`, `test-rest-tier-parsing.js` and `test-rest-cover.js`.
- **Status:** ready. **Slot 72f2** (first of the quick fixes: the owner's report names the Tabata, and its fix is one branch).

### BL-100: The cover fills the breaths and rounds that were written
- **Why:**
  - `coverTimedValue` (34477) reads the first number after the `×`. For trailing multipliers that number is the set count, not the dose. Measured with the real functions: "5 breaths ×3" fills **3** breaths and "6 breaths/side ×2" fills **2**. These are on Vinyasa and Hot Yoga d1 and their day-count variants: 24 rows.
  - "5 rounds" (Sun Salutation Flow) renders 5 rows (`parseSetCount`'s `roundsOnly` 28277) and fills **5** on each. One tap per row logs 25 rounds when 5 were done, and History shows it. This affects 28 rows ("3 rounds" to "8 rounds"; 5 of them are the Tabata).
  - "5 breaths/side" has no count at all, so `parseSetCount` falls back to **3** rows (12 rows across yoga).
  - The cover's middle tile is labelled "Reps" for breaths and rounds (`fillSetLogger` 34467), so a lifter reads "3 Reps" for a Downward Dog.
- **Change:**
  1. `coverTimedValue`: when the count comes before the multiplier (`/^(\d+(?:-\d+)?)\s*(breaths?|reps?|min)\b[^×]*×\s*\d+\s*$/i`, BL-57's form), it returns that leading count ("5 breaths ×3" → '5'). When the prescription is "N rounds" with no `×`, it returns '1': each row is one round. "5 breaths/side" (no multiplier) returns '5'.
  2. `parseSetCount` (28263): a dose with no multiplier and no time unit ("5 breaths/side", "6 breaths/side") is one set, not the fallback 3. It's the same rule the function already applies to "20 min".
  3. `fillSetLogger`'s tile label reads "Breaths" and "Rounds" for those units (`getSetFieldUnit` already returns them).
- **Acceptance criteria:**
  1. The real `coverTimedValue` over spans: "5 breaths ×3" → '5'; "6 breaths/side ×2" → '6'; "5 breaths/side" → '5'; "5 rounds" → '1'; "8 rounds" → '1'; "3×10 breaths" → '10'; "3×45-60s" → '45' and "20 min" → '20' (UX-71's cases unchanged).
  2. The real `parseSetCount`: "5 breaths/side" → 1; "6 breaths/side" → 1; "5 rounds" → 5; "5 breaths ×3" → 3; "4×1min" → 4.
  3. Real `renderUpNext` on a Downward Dog "5 breaths ×3" fixture (the `test-cover-timed-rows.js` pattern): the reps tile holds '5', its label reads "Breaths", and the real `logUpNext` writes `reps: '5'` to row 0. On a Sun Salutation "5 rounds" fixture: the tile holds '1', the label reads "Rounds", and five Logs leave five rows of '1'.
  4. **Sabotage:** restore the split on `×` and criteria 1 and 3 fail on the breaths cases; drop the `roundsOnly` branch from `coverTimedValue` and the rounds case fails.
- **Test plan:** extend `test-cover-timed-rows.js` with a `BL-100` block.
- **Files:** `index.html` (`parseSetCount` 28263, `coverTimedValue` 34477, `fillSetLogger` 34467, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-cover-timed-rows.js`. Re-pin check: `test-rep-parse-qualifiers.js` pins `parseSetCount`'s outputs in `V3528_SNAPSHOT`; it has no "breaths/side" key without a multiplier, so it should pass unchanged (confirm). The 25 suites that load `coverTimedValue` run it only on rep and timed fixtures.
- **Risk:**
  - The session-time estimate for days with "5 breaths/side" loses two sets of that pose (3 → 1), which is the truth.
  - Entries already logged with the wrong numbers (3 breaths, 5 rounds per row) stay as they were. No history is rewritten.
  - Guarded by `test-cover-timed-rows.js`, `test-rep-parse-qualifiers.js` and `test-session-time-estimate.js`.
- **Status:** ready. **Slot 72f3** (the second misread the owner hit in a flow, and the one that puts wrong numbers in History).

### UX-93: Hold and interval labels read as time: "4×2min" in minutes, "30 s each side", and a cover chip that fits
- **Why (design-engineer, re-measured at v3.709):**
  - `getSetFieldUnit` (28252) matches `\b(min|hour|hr)\b`, and "2min" has no word boundary between the digit and the "m". The real function returns `'reps'` for "4×2min", "6×1min" and "3×5min", so the cover reads "4×2min reps", the tile says "Reps", and Log reads "Enter reps". **61 prescriptions** are written like this.
  - The list chip for a hold prints "×30s/side": the v3.679 rule in `renderSetChips` (34727) only matches a target ending in "s", so "/side" and "/partner" fall through to `'×' + target`. A reps "×" in front of a time is wrong twice.
  - Tree Pose's cover chip is clipped to "20-30s/sid", because `.cover-chip` (CSS 1156) is `overflow:hidden; white-space:nowrap`.
  - The owner's pick 4: one log per pose covers both sides, so the chip needs only the time, and "each side" belongs in words on the cover's target line.
- **Change:**
  1. `getSetFieldUnit`: the minutes test becomes `/\d\s*(?:min|mins|minutes?|hours?|hrs?)\b|\b(?:min|hour|hr)\b/i` (still after `breaths` and `rounds`, still not when "reps" is present).
  2. One helper, `holdTargetText(target)`, used by both `renderSetChips` (34727) and `renderUpNext`'s target line (34109). It turns "20-30s/side" into `{chip:'20-30 s', words:'20-30 s each side'}`, "45s/partner" into `{chip:'45 s', words:'45 s each partner'}`, and "45s" into `{chip:'45 s', words:'45 s'}`. A list or cover chip shows `chip`; the cover's target line ends with `words` ("3 × 20-30 s each side").
  3. The chip's `aria-label` keeps the full words ("Tree Pose, set 1: 20-30 s each side, tap to log").
- **Acceptance criteria:**
  1. The real `getSetFieldUnit`: "4×2min" → 'min', "4×1min/side" → 'min', "3×5min" → 'min'; "8×2min rounds" → 'rounds'; "4×2 min" → 'min'; "4×8" → 'reps'; "3×8 reps (1 min rest)" → 'reps' (a "reps" prescription stays reps).
  2. Real `renderUpNext` on a Jump Rope — Speed Singles "6×1min" fixture: `#upNextTarget` reads "6 × 1 min", the tile's label is "Min", and `#upNextLog` reads "Log 1 min" (UX-71's wording).
  3. Real `renderSetChips` on a Tree Pose "3×20-30s/side" fixture: each pending chip's `.set-chip-val` is exactly "20-30 s". No chip text contains "×" or "/side". Real `renderCoverChips` copies "20-30 s". `#upNextTarget` reads "3 × 20-30 s each side".
  4. "2×45s/partner" chips read "45 s"; "3×45s" chips still read "45 s" (v3.679's case).
  5. **Count:** over every prescription in the program tables, `holdTargetText(...).chip` is at most 9 characters for every hold (the longest today, "30-45 s", is 7). That stands in for the clipping check, which jsdom can't measure; the PR adds a Chromium screenshot of Tree Pose's cover at 320 px.
  6. **Sabotage:** restore the `\b` minutes test and criteria 1 and 2 fail; drop the helper from `renderSetChips` and criterion 3 fails.
- **Test plan:** extend `test-cover-timed-rows.js` (criteria 1–2) and `test-set-chips.js` (criteria 3–5), as one `UX-93` block each. Harness: the `--today` cover on a yoga hold, at 320 and 402 px.
- **Files:** `index.html` (`getSetFieldUnit` 28252, `renderSetChips` 34727, `renderUpNext` 34109, the new helper beside `setChipLabel` 34662, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-cover-timed-rows.js`, `test-set-chips.js`. Re-pin check: `getSetFieldUnit` is loaded by 29 suites. Grep each for "1min", "2min" and "5min" fixtures (only `test-rep-parse-qualifiers.js` has them, and it pins rep targets, not the unit).
- **Risk:**
  - `dropSetEligible` (30231) reads `getSetFieldUnit`, so the 61 timed rows stop being offered a drop set. That's correct: you can't drop-set a minute of skipping.
  - `restUnitKind` doesn't use this function, so no rest changes.
  - Guarded by `test-cover-timed-rows.js`, `test-set-chips.js`, `test-cover-drop-offer.js` and `test-drop-set-suggestion.js`.
- **Status:** ready. **Slot 72f4** (the last quick fix; it's visual, so it comes with the 320 px screenshot).

### BL-101: Groups: N exercises in rounds, with rest only after the round (supersets unchanged)
- **Why:** the owner's report: a flow is pose 1 to 5, rest, repeat. Today only `superTag` pairs exist (`groupIntoUnits` 28428, `renderWorkout` 31513–31514, `assembleSupersetPair` 31941), and rest fires after every set except a superset's lead-in (36184). Hevy builds circuits as a superset of any length and asks you to put the rest timer on the last exercise ([Hevy help](https://help.hevyapp.com/hc/en-us/articles/36954623739415)). That's the right shape, but you have to set it up yourself. Here the program says it.
- **Change:**
  1. **Authoring.** A group is declared on its first exercise: `group: {kind, size, roundRest, itemRest}`. `kind` is one of `circuit`, `flow`, `interval`, `rehab`. `size` is the number of consecutive exercises in it. `roundRest` is in seconds. `itemRest` defaults to 0. Interval groups also carry `work` (seconds) and `maxRounds`. The round count is the largest member's set count (`parseSetCount`). A member with fewer sets drops out of the later rounds (owner's pick 2).
  2. **One reader, `exerciseGroups(exercises)`,** next to `groupIntoUnits`, returns `[{start, size, kind, roundRest, itemRest, rounds}]`. A `superTag` reads as `{kind:'superset', size:2, roundRest:null}` (null keeps UX-63's "heavier lift" rule). `groupIntoUnits` becomes a wrapper over it, so session-length trimming moves a group as one unit, as it moves a pair today (rule 4 in the comment at 28408).
  3. **Weave.** `assembleSupersetPair` becomes `assembleGroup(pieces, group)`: N members' headers, then rows in round order (set 0 of each member, then set 1 of each, and so on). This is the loop at 31965–31970, generalised from two to N. For `kind:'superset'` the markup is byte-identical to v3.709's. Other kinds add the class `round-group`, `data-group-kind` and `data-rounds`, plus one tag line: "Flow · 3 rounds · 30 s rest after each round" ("Circuit", "Sequence" for rehab, "Intervals"). Only the first member gets a warm-up ramp, as only the top of a pair does today (the `isSupersetBottom` gate at 31620 becomes "not the group's first member").
  4. **Rest.** `wireSetsBlock` takes a group context in place of `pairLead` (35943). After a set at round *r*:
     - if a later member of the group has a row at round *r*, it rests `itemRest`, and no timer starts when that's 0;
     - otherwise it's the round's last item, and it rests `roundRest` with the label "Rest before round *r+2*" (or "Rest" after the final round). For a superset, the UX-63 rule stands as is: no rest after the lead-in; after the pair, the heavier lift's rest.
  5. **The estimate.** `unitMinutes` (28453): for a non-superset group, the work time plus `roundRest` once per round, with no rest per set. A superset's estimate is unchanged.
  6. **No content changes here.** No program uses a new kind until BL-103 to BL-106, so this ships inert for users, and the only visible change is none. The test drives it with fixture days.
- **Acceptance criteria:**
  1. **Supersets unchanged:** the real `renderWorkout` assembly on a v3.709 superset fixture (DB Curl + Triceps Pushdown) produces `innerHTML` identical to a snapshot taken from v3.709's `assembleSupersetPair` (stored in the test). `test-cover-superset-then.js` and the six `test-superset-*.js` suites pass **with no edits**.
  2. **Weave:** a fixture flow of 5 poses, each "3×30s", tagged `group:{kind:'flow', size:5, roundRest:30}`, renders one `.exercise-block.round-group` with 15 set rows. Read in DOM order, their `data-ex-idx` run 0,1,2,3,4,0,1,2,3,4,0,1,2,3,4, and the real `findNextSetRow` walks them in that order as each is logged.
  3. **Unequal counts:** with pose 3 at "2×30s", rows run 0,1,2,3,4,0,1,2,3,4,0,1,3,4 (14 rows), and round 3 has no pose 3.
  4. **Rest:** logging poses 1–4 of round 1 through the real row save starts no rest (`startRestTimer` stub-counted at 0). Logging pose 5 starts exactly one with 30 s and the label "Rest before round 2". After round 3's last pose, one rest with "Rest".
  5. **itemRest:** with `itemRest: 15`, each pose before the last in a round starts a 15 s rest.
  6. **Trimming:** the real `applySessionLengthLimit` (28975) on a day with a 5-pose group never splits the group: all 5 members are kept or dropped together.
  7. **Estimate:** the real `unitMinutes` for the 5-pose flow equals the sum of its holds plus 3 × 30 s plus `EXERCISE_TRANSITION_MINUTES`. A superset fixture's minutes equal v3.709's (`test-session-time-estimate.js` unchanged).
  8. **No storage change:** a logged set in the flow writes the same `exKey` and entry shape as the same exercise outside a group (same stub, `window.storage.set` calls compared).
  9. **Sabotage:** weave by member instead of by round and criterion 2 fails; start the rest after every item and criterion 4 fails; make supersets go through the new rest path and criterion 1's suites fail.
- **Test plan:** new `test-round-groups.js`. Assembly through the real `renderWorkout` (or a real-call count plus the extracted `assembleGroup`, as BL-72 did, where `renderWorkout` can't be driven), rest through the real `wireSetsBlock` with `startRestTimer` stubbed.
- **Files:** `index.html` (`groupIntoUnits` 28428, `unitMinutes` 28453, `applySessionLengthLimit` 28975, `renderWorkout` 31513–31514 and 31620, the assembly pass 31894–31902, `assembleSupersetPair` 31941, `wireSetsBlock` 35943 and its rest at 36094–36103 and 36184–36199, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test. Re-pin check: `test-stable-trailing-keys.js` and `test-session-time-estimate.js` extract `groupIntoUnits`; seven `wireSetsBlock` sandboxes (BL-72's list) pass `pairLead`. They should pass through the superset path unchanged; if one doesn't, that's a regression, not a re-pin.
- **Risk:**
  - **The superset path is the one that matters.** It has to stay identical: criterion 1's snapshot and the untouched UX-63 suites guard it.
  - Undo, drop sets and the PR moment read rows by `data-ex-idx`, which doesn't change.
  - **No stored-data change**, no migration: a round is set *r* of each member.
- **Status:** ready. **Slot 75f** (the model every later item builds on; after BL-93, so BL-37's variant rebuild has already landed in the tables BL-103 edits).

### UX-94: The flow and circuit cover (option A), and the group as one block in the list
- **Why:** the owner's pick 1, option A, rendered in `rounds-yoga.png` (column A) and `rounds-circuit.png`. With BL-101 the rows are in the right order, but the cover still says "Set 2 of 3 · Warrior II", which is the wrong frame: the lifter is on round 2, pose 3. Down Dog (4.9 stars, 323K ratings on the [US App Store](https://apps.apple.com/us/app/-/id983693694)) runs a flow by the clock; that's UX-96, parked. A logger that tracks the flow pose by pose is what no tracker we know of does.
- **Change** (for groups of kind `flow`, `circuit` and `rehab`; supersets and intervals are untouched):
  1. **Cover label** (`#upNextLabel`): "Round 2 of 3 · Pose 3 of 5" for a flow, "Round 2 of 4 · Exercise 3 of 4" for a circuit or rehab group. The lift (`#upNextLift`) is the pose. The target line uses UX-93's words ("30 s each side").
  2. **Round track:** a new `#upNextRounds`, with one segment per round. Done rounds are filled, the current one is outlined, and the rest are empty. It's hidden outside a group.
  3. **Then line:** the existing `.cover-then` (`setCoverThen` 34005), generalised from `supersetThenLine` (33990): "Then Bridge Hold · no rest". On the round's last item: "Then rest 30 s · Round 3 starts with Tree Pose".
  4. **"Log round 2 · 3 left":** a secondary control (UX-53's secondary button), shown when 2 or more items are left in the round. It logs each remaining item of the current round with the value its chip shows, through the real `commitSet`, in order. A single Undo toast takes back all of them (`showUndoToast` 32189, one callback that undoes each).
  5. **Round end:** the rest takes the cover (`syncCoverRest` 34309) with "Rest before round 3" and "Round 3 starts with Tree Pose".
  6. **Group end:** the label reads "Flow complete · 3 rounds · all 15 holds logged" ("Circuit complete · 4 rounds · all 13 sets logged"; "13 of 15 logged" when some were skipped). This shows for the one cover render after the group's last row. If the group ends the session, it replaces "All N sets logged" in BL-81's complete state.
  7. **The list:** the group's block (BL-101's `.round-group`) shows its tag line, and each member's header gets one dot per round: filled once that round's set is logged, empty if not yet, and a dash where the member has no set in that round (owner's pick 2).
- **Acceptance criteria** (real `renderUpNext`, `logUpNext` and `renderAllSetChips` on BL-101's 5-pose fixture, with round 1 done and poses 1–2 of round 2 logged):
  1. `#upNextLabel` reads "Round 2 of 3 · Pose 3 of 5"; `#upNextLift` reads "Warrior II"; `#upNextRounds` has 3 segments, of which 1 is `.is-done` and 1 is `.is-now`.
  2. `.cover-then` reads "Then Bridge Hold · no rest". After logging poses 3 and 4, it reads "Then rest 30 s · Round 3 starts with Tree Pose".
  3. "Log round 2 · 3 left": one tap writes 3 rows (poses 3–5 of round 2) with their chip values, starts exactly one rest (30 s), and one Undo restores all 3 rows to empty and stops that rest.
  4. After the last pose of round 3: `#upNextLabel` reads "Flow complete · 3 rounds · all 15 holds logged".
  5. In the list, Triangle Pose (2 sets in the unequal fixture) shows 2 dots and 1 dash; the others show 3 dots.
  6. **Supersets and plain lifts unchanged:** on the UX-63 superset fixture and a plain Bench Press day, `#upNextLabel` reads "Set N of M", there's no `#upNextRounds`, no "Log round" control, and `test-cover-superset-then.js`, `test-today-cover.js` and `test-tap-counts.js` pass unedited.
  7. **Sabotage:** count poses across the whole group instead of within the round and criterion 1 reads "Pose 8 of 5"; let "Log round" start a rest per item and criterion 3 counts 3.
- **Test plan:** new `test-cover-rounds.js`, with fixtures in the `test-cover-superset-then.js` pattern. Harness: a `--today` state for a flow mid-round and at round end, and the contact sheet in the PR against `rounds-yoga.png` column A.
- **Files:** `index.html` (the cover markup by `#upNextThen` 5872 and its CSS by 1055; `renderUpNext` 34019; `supersetThenLine` 33990; `syncCoverRest` 34309; `renderSetChips` 34679 for the dots; `showUndoToast` 32189; `APP_VERSION`; `WHATS_NEW`), `sw.js`, the test, `tools/visual/harness.js`.
- **Risk:**
  - The cover is the most-tested surface in the app (25 suites load `renderUpNext`'s chunk). Every new element is hidden outside a group, so their fixtures don't change.
  - "Log round" commits several sets at once, so it's the one new way to log. It goes through `commitSet` like a chip tap, so saves, PR checks and Undo follow the existing path.
  - **No stored-data change.**
- **Status:** ready (after BL-101). **Slot 75g** (the owner's pick; without it, BL-103's yoga days would weave correctly but still read "Set 2 of 3").

### UX-95: Interval groups run as a countdown on the cover (option C), with a generated sound and the wake lock
- **Why:** the owner's pick 1 for intervals, and picks 3 and 6. Rendered in `rounds-tabata.png`. A Tabata is 8 × (20 s on, 10 s off): no one can tap Log and read a rest pill inside a 10 s gap. Seconds Pro is a paid interval timer, with spoken interval names and warnings before each interval ([App Store](https://apps.apple.com/us/app/seconds-pro-interval-timer-for-hiit-tabata/id363978811)), but it logs nothing. Here the countdown *is* the log: each finished work interval becomes a set.
- **Change** (groups of kind `interval` only):
  1. **The cover** shows the work and rest for the group ("20 s on · 10 s off · 8 rounds"), an N-segment round track (UX-94's `#upNextRounds`), a large countdown, and **Start**. While it's running, the controls are **Pause** and **Skip**.
  2. **The timer** is deadline-based, like the rest timer (`restRemainingSeconds`), so a locked phone catches up on return instead of drifting. Work runs `work` s, then rest runs `roundRest` s, for `rounds` rounds.
  3. **Logging:** when a work interval ends, the next unlogged row of the exercise is committed through `commitSet` with `reps` = the work seconds ('20'). **Skip** in work commits the seconds actually done; Skip in rest starts the next work interval at once. **Pause** holds the deadline. The rest pill never starts between intervals: the countdown owns the rest.
  4. **Cues:** one short tone at each work start, a lower one at each rest start, and three short ticks over the last 3 s of a rest. They're generated with Web Audio, with no audio file. The inline beep in `completeRestTimer` (33534–33553) moves into one shared `playCue(freq, ms)`, which both call (consolidation). The `AudioContext` is created on the Start tap, because iOS only allows audio from a gesture. `navigator.vibrate` is never called (owner's pick 6).
  5. **Wake lock:** Start and each logged interval call `noteWorkoutActivity` (33744), the existing wake lock.
  6. **End:** "Tabata done · 8 rounds · 4:00", then the cover moves to the next lift.
  7. **No new storage key.** A reload mid-countdown keeps the intervals already logged, and the cover offers Start for the rest.
- **Acceptance criteria** (fake timers, with `commitSet`, `playCue`, `noteWorkoutActivity` and `navigator.vibrate` stubbed and counted):
  1. On an interval fixture `{name:'Jump Rope — Tabata Intervals', sets:'8×20s', group:{kind:'interval', size:1, work:20, roundRest:10, maxRounds:8}}`: Start, then advance 240 s. That gives 8 `commitSet` calls, each with `reps:'20'`, then "Tabata done · 8 rounds · 4:00", and 0 `startRestTimer` calls.
  2. Pause at 12 s into work 3, advance 60 s: no commit. Resume: work 3 commits 8 s later.
  3. Skip at 12 s into work 4 commits `reps:'12'`. Skip in a rest starts the next work interval at once.
  4. Cues: 8 work tones, 8 rest tones (7 if the last rest is skipped by the end) and 3 ticks before each work after the first, from `playCue`. `navigator.vibrate` is called 0 times. `noteWorkoutActivity` is called at least 9 times.
  5. **Consolidation:** the real `completeRestTimer` calls `playCue` once and creates no oscillator of its own (counted on a stubbed `AudioContext`). `AudioContext` and `createOscillator` appear once each in the script (real calls, comments stripped).
  6. **Locked phone:** with `Date.now` advanced 95 s while no tick ran, the next tick commits every interval that has ended (3 of them) and shows the right segment.
  7. **Sabotage:** start the rest pill between intervals and criterion 1 counts 8 `startRestTimer` calls; add a `vibrate` call and criterion 4 fails.
- **Test plan:** new `test-interval-countdown.js`. jsdom has no audio, so the `AudioContext` is a counted stub. **Device check after merge:** the tones with the ring/silent switch on and off. Web Audio may be muted by the switch on iOS (unverified), and that goes in the PR as a question for the owner's phone.
- **Files:** `index.html` (the cover markup and CSS beside UX-94's, `renderUpNext` 34019, `completeRestTimer` 33534, `noteWorkoutActivity` 33744, `commitSet` 34826, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test. Re-pin check: `test-backdating-rest-timer-suppression.js` and the other suites that load `completeRestTimer` (grep `completeRestTimer`). Any that stub `AudioContext` should see one call through `playCue`.
- **Risk:**
  - A timer that logs on its own must never log on the wrong day: it stops when the date or day changes (`selectedLogDate`), and it never runs while backdating (`isBackdating()`, as the rest timer).
  - Audio on iOS is the unverified part, and the visible countdown carries the timing without it.
  - **No stored-data change.**
- **Status:** ready (after BL-101 and UX-94, whose round track it reuses). **Slot 75h** (the Tabata's content, BL-105, waits for it).

### BL-102: Progression by group kind: flows hold, circuits add reps then a round, intervals add rounds, rehab never
- **Why:**
  - **Flows:** BL-11's `suggestRepProgression` (30478) suggests +5 s on any hold after two sessions at the top. Inside a flow that breaks the sequence's timing for one pose. The auditor: a yoga flow's dose is the sequence, not a number to climb.
  - **Circuits:** progressive overload still applies [ACSM26]. The order is reps to the top of each range first, then one more round, with 60–90 s between rounds [PRAC].
  - **Intervals:** the protocol is the dose. Tabata's 20/10 is the definition ([Tabata 1996](https://pubmed.ncbi.nlm.nih.gov/8897392/)), so only rounds can go up, to an authored cap, and rest is never cut.
  - **Rehab, prenatal and senior:** the existing gates already stop automatic load and reps there (`analyzeProgressionSignal`'s `clinicalProgram` 29846, `suggestRepProgression` 30479, BL-02's RPE cap). A round is extra volume, which SAF-1 forbids adding automatically, so the cap is 0.
- **Change:**
  1. One function, `groupProgression(group, memberLogs, program)`, returns `{addRound: true, words}` or `null`:
     - `flow` → `null`;
     - `rehab` kind, or any group while `program` is `medical` or `senior` → `null` (cap 0);
     - `circuit` → add a round when, in each of the last two sessions, every member logged every round at or above the top of its range (the BL-08 test per member), up to the written rounds + 2;
     - `interval` → add a round when every round was logged at the full `work` in each of the last two sessions, up to `maxRounds` (the Tabata's is 8, so it never adds).
  2. `suggestRepProgression` returns `null` for a member of a `flow` group, and for a `circuit` member once it's at the top of its written range (the round takes over from there).
  3. **Where it shows:** one line in the group's tag ("Ready for 5 rounds: tap + Add a round"), and the same words in `#upNextWhy` on the group's first cover. Nothing is added by itself: the lifter taps the existing "+ Add a round" (31984), which adds one set to every member.
  4. No rest is ever shortened by progression.
- **Acceptance criteria** (the real `groupProgression` and `suggestRepProgression` over fixture logs):
  1. **Flow:** two sessions with every hold at the top → `groupProgression` is `null`, and `suggestRepProgression` for a member is `null`. The same hold outside a group still gets +5 s (BL-11 unchanged).
  2. **Circuit:** 4 rounds, every member at the top in both sessions → `{addRound:true}` with words naming 5 rounds. One member short in one round → `null`. At the written rounds + 2 → `null`.
  3. **Interval:** a Tabata at 8/8 full rounds → `null` (`maxRounds` 8). An interval group with `maxRounds: 10` at 6/6 → `{addRound:true}`.
  4. **Hard cap:** the circuit fixture from criterion 2 with `program:'medical'` (Obesity d5's shape) or `'senior'` → `null`. A `rehab` group on any program → `null`.
  5. **Not automatic:** after criterion 2, the rendered group has the same number of rows as written (the count is unchanged until "+ Add a round" is tapped).
  6. **Sabotage:** remove the medical/senior gate and criterion 4 fails; let flows through and criterion 1 fails.
- **Test plan:** new `test-group-progression.js`; `test-bodyweight-progression.js` passes unedited (criterion 1's control).
- **Files:** `index.html` (the new function beside `suggestRepProgression` 30478, the flow/circuit guard in it, the tag line from BL-101, `renderUpNext`'s `#upNextWhy` 34115, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test.
- **Risk:**
  - Yoga holds in flows stop suggesting +5 s. That's the auditor's rule and the owner's yes; holds outside a group keep BL-11.
  - **No stored-data change.** A suggestion is text, and rows are only added by the lifter's tap.
  - Guarded by `test-bodyweight-progression.js`, `test-rpe-safety-caps.js` (BL-02, BL-69) and `test-volume-modifier-gate.js` (BL-01).
- **Status:** ready (after BL-101). **Slot 75i** (before the content items, so no grouped day ever runs with the wrong progression).

### BL-103: Yoga and mobility run as flows
- **Why:** the owner's report. The yoga days are written pose by pose and run set by set. Once BL-101 to BL-102 have shipped, the days only need their group tags and their trailing multipliers rewritten.
- **Change** (content only, in `YOGA_STYLES` 14118, `programs.mobility` 11497, and the same days in `PROGRAM_DAY_COUNT_VARIANTS.yoga` 26881–27700; the build re-greps the variant copies by day content):
  1. **Vinyasa & Flow d1** (14125–14129) and **Hot d1** (14188–14192): Sun Salutation Flow stays first, on its own, as the warm-up ("5 rounds", one round per row after BL-100). Then `group:{kind:'flow', size:4, roundRest:30}` on Downward Dog, with the trailing multipliers rewritten leading: "5 breaths ×3" → "3×5 breaths"; "5 breaths/side ×2" → "2×5 breaths/side"; "5 breaths/side" → "1×5 breaths/side"; Chaturanga "3×5" unchanged. That's 3 rounds, the later ones shorter (owner's pick 2). Hot uses its 6-breath doses.
  2. **d2 Power Yoga** (14135–14139) and **Hot d2** (14199–14203): `group:{kind:'flow', size:5, roundRest:30}` on Chair Pose. The doses are unchanged (3, 3, 3, 2, 3 rounds).
  3. **d4 Hatha Flow** (14149–14153) and **Hot d4** (14214–14218): `group:{kind:'flow', size:5, roundRest:30}` on Tree Pose. This is the rendered day: "Round 2 of 3 · Pose 3 of 5".
  4. **d5 Yin** (14159–14163) and **Hot d5** (14225–14229): `group:{kind:'flow', size:5, roundRest:30}`, 2 rounds of 90 s holds.
  5. **Partner Yoga** d1, d2, d4 and d5 (14255–14292): one flow group per day over its held poses. Synchronized Sun Salutation stays outside the group on d5, as the Sun Salutation does on d1.
  6. **Mobility d5** (11534–11537): Sun Salutation Flow stays first; `group:{kind:'flow', size:3, roundRest:30}` on Deep Squat Hold (3, 2 and 2 rounds).
  7. **Left out, on purpose:** Restorative (d6), Hot d6 and Partner d6. Grouping them would put Savasana in the middle of round 1, and re-ordering a day moves its history (BL-74 keys follow the authored position). If the owner wants them as flows, that's its own item with a migration.
  8. No exercise is added, removed or re-ordered, and no dose changes, except BL-100's "1×" on the no-count holds.
- **Acceptance criteria:**
  1. The real `exerciseGroups` over each day above returns exactly the groups listed (kind, start, size, rounds). Over the three d6 days it returns none.
  2. **Doses kept:** for every exercise on these days, the total set count × dose equals v3.709's, except "N breaths/side" with no multiplier (3 → 1, BL-100). Compared against a copy of v3.709's day tables in the test.
  3. **History kept:** for every exercise on these days, `exKey` (through BL-52's `exKeyForLocation`) is identical before and after: no slot moves.
  4. Every authored group has `roundRest: 30` (owner's pick 5) and no `itemRest`.
  5. **Sabotage:** move Savasana into a group and criterion 1 fails on d6; reorder one pose and criterion 3 fails.
- **Test plan:** new `test-rounds-content.js`, which BL-104 to BL-106 extend.
- **Files:** `index.html` (the tables above, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test. Re-pin check: `test-concise-cues.js` and `test-safety-cues.js` snapshot exercises by `{name, sets}`, so the rewritten "3×5 breaths" strings re-pin with a `(BL-103)` note. `test-superset-all-programs-coverage.js` walks every day; check that it ignores `group`.
- **Risk:**
  - **No stored-data change**: built-in tables only, keys unchanged (criterion 3).
  - Users on yoga see their days change shape, which is the point.
  - Guarded by `test-variant-history-keys.js` (BL-52) and `test-stable-trailing-keys.js`.
- **Status:** ready (after BL-101, UX-94 and BL-102). **Slot 75j** (a launch item: yoga is the owner's report, and "built on published research" can't ship over flows that run wrong).

### BL-104: The circuits run in rounds: Boxing S&C, Hyrox, Pilates, Obesity-Modified and Diabetes — **clinician review**
- **Why:** Boxing S&C d6 is titled "Core & Conditioning Circuit" and Obesity d5 "Full-Body Circuit", but both run each exercise's sets back to back with 90 s after every set (BL-99's measurement). A circuit's point is moving between stations with little rest and resting after the round [ACSM26].
- **Change** (content only; the same days in `PROGRAM_DAY_COUNT_VARIANTS`, re-grepped by content):
  1. **Boxing S&C d6** (12126–12129): `group:{kind:'circuit', size:4, roundRest:90}` on Burpees. That's 4 rounds, with round 4 only Burpees (owner's pick 2; this is the rendered day).
  2. **Hyrox d4** (12243–12246): `group:{kind:'circuit', size:4, roundRest:90}` on Wall Balls. **Hyrox d6** (12257–12260): the same on Farmers Carry (Heavy).
  3. **Pilates d2 and d4** (12320–12323, 12329–12332): `group:{kind:'circuit', size:4, roundRest:60}`. A mat series is done in order; the reps stay as written.
  4. **Obesity-Modified d5** (12650–12653): `group:{kind:'circuit', size:4, roundRest:60}` on Bodyweight Squat. **Diabetes d5** (12762–12764): `group:{kind:'circuit', size:3, roundRest:60}` on Bodyweight Squat, with Walking left after the group.
  5. No exercise is added, removed or re-ordered, and no dose changes.
- **Acceptance criteria:**
  1. `exerciseGroups` returns exactly these groups.
  2. Doses and `exKey`s are unchanged for every exercise on these days (as BL-103's criteria 2 and 3).
  3. **Progression on the medical days:** the real `groupProgression` on Obesity d5 and Diabetes d5, with a perfect two-session log, returns `null` (BL-102's cap), and `suggestRepProgression` for their members returns `null` (as at v3.709).
  4. Boxing S&C d6's real `unitMinutes` falls from v3.709's figure (rest after every set) to work plus 4 × 90 s. The day's `duration` label ("~35 min") is checked against it and left alone if it's within 5 minutes.
  5. **Sabotage:** tag Walking into Diabetes d5's group and criterion 1 fails.
- **Test plan:** extend `test-rounds-content.js` with a `BL-104` block.
- **Files:** `index.html` (the days above, `APP_VERSION`, `WHATS_NEW`), `sw.js`, `test-rounds-content.js`. Re-pin check: as BL-103.
- **Risk:**
  - **Clinician review:** this changes how two `MEDICAL_STYLES` days are shown and rested (a "Circuit · 2 rounds · 60 s rest after each round" line, and rest after the round instead of after each set). It must merge before the clinician's slim review reads those programs (`launch-checklist.md` §3).
  - **No stored-data change.**
- **Status:** ready (after BL-101, UX-94 and BL-102). **Slot 75k** (a launch item; it lands before the clinician reads the medical programs).

### BL-105: The Tabata is written as 8×20s and runs as an interval
- **Why:** the owner's pick 3. "8 rounds" is the misread behind BL-99 and BL-100; the protocol is eight 20 s bouts with 10 s between them ([Tabata 1996](https://pubmed.ncbi.nlm.nih.gov/8897392/)).
- **Change:** Jump Rope — Tabata Intervals on Jump Rope d5 (11451) and its 4 variant copies (20458, 20502, 20544, 20595) becomes `{name:'Jump Rope — Tabata Intervals', sets:'8×20s', noWeight:true, group:{kind:'interval', size:1, work:20, roundRest:10, maxRounds:8}}`. Nothing else on the day changes.
- **Acceptance criteria:**
  1. All 5 occurrences read "8×20s" and carry the interval group. "8 rounds" appears 0 times in the script for this exercise.
  2. The real `parseSetCount('8×20s')` → 8, `getSetFieldUnit` → 'sec', `getDefaultRestSeconds` → 10 (BL-99), and `exerciseGroups` returns one `interval` group with 8 rounds.
  3. `exKey` is unchanged (same slot).
  4. The real `renderUpNext` on the day shows UX-95's Start, not Log set.
- **Test plan:** extend `test-rounds-content.js` with a `BL-105` block.
- **Files:** `index.html` (the 5 lines, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test.
- **Risk:**
  - Old Tabata entries hold "8" per row (the misread). They stay as logged; new entries hold "20" (seconds). History shows both as logged.
  - **No stored-data change** (same key, same entry shape).
- **Status:** ready (after BL-99 and UX-95). **Slot 75l**.

### BL-106: Rehab, prenatal, postpartum and Senior sequences run in rounds, with no added rounds — **clinician review**
- **Why:** the auditor's list. The breath and pelvic-floor work (postpartum d1) and the balance sets (Senior d2, d6) are taught as a sequence repeated, not one drill's sets then the next. BL-102's cap keeps these at the written rounds.
- **Change** (content only):
  1. **Postpartum d1** (13042–13043): `group:{kind:'rehab', size:2, roundRest:30}` on Diaphragmatic Breathing, over it and Pelvic Floor Connection Breath (3 rounds).
  2. **Prenatal d5** (13020–13022): `group:{kind:'rehab', size:3, roundRest:60}` on Sit-to-Stand (2 rounds). Pelvic Floor Connection Breath stays after it, on its own.
  3. **Senior d2** (11899–11903): `group:{kind:'rehab', size:5, roundRest:60}` on Single-Leg Balance (3 rounds, then shorter). **Senior d6** (11933–11937): the same, 2 rounds.
  4. No dose, order or exercise changes.
- **Acceptance criteria:**
  1. `exerciseGroups` returns exactly these groups; doses and `exKey`s are unchanged (as BL-103).
  2. The real `groupProgression` returns `null` for every one, on `medical` and `senior`, with a perfect log.
  3. The rendered tag line reads "Sequence · N rounds · S s rest after each round". The word "Circuit" doesn't appear on these days.
  4. BL-01's program gate (`test-volume-modifier-gate.js`) still reports 0 added sets on every `MEDICAL_STYLES` day and Senior, across goals and weeks.
- **Test plan:** extend `test-rounds-content.js` with a `BL-106` block.
- **Files:** `index.html` (the days above, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test.
- **Risk:**
  - **Clinician review:** it changes how prenatal, postpartum and Senior days run, so it must merge before the clinician's slim review (`launch-checklist.md` §3).
  - **No stored-data change.**
- **Status:** ready (after BL-101, UX-94 and BL-102). **Slot 75m** (last: it rests on the cap from BL-102 and the cover from UX-94, and must land before the clinical review).

### UX-96: Guided timing for yoga flows (opt-in)
- **What:** UX-95's countdown, offered on a flow group as an opt-in ("Guide me through it"). Each hold runs on the clock with a cue at the change, and it logs as it goes. Down Dog's adjustable hold length is the reference ([App Store](https://apps.apple.com/us/app/-/id983693694)).
- **Why parked:** the owner's pick 1 is tap-per-pose (option A) now, and guided timing later. It also needs a per-user preference (`window.storage`), which is new persisted state.
- **Status:** parked (owner 2026-11-30: "later opt-in"). Revisit after UX-95 has been used on device.

## Tooling and docs outside the build loop (alignment round, 2026-11-07)

The loop never picks these: they aren't in the roadmap's numbered sequence, and they change neither `index.html` nor `sw.js`, so they bump no version and can't collide with the open auto-PR (consensus C3). Each is its own PR into `Branch-1`, merged by the owner.


### UX-31: The cover's date label takes the cover's ink
- **Why:** owner, 2026-11-22: "make these updates based on your recommendations" (the flags raised with UX-25). On a white rest-day cover the date label was white on white: `#logDateLabelBtn` kept the generic button colour.
- **Change:** `.cover .log-date-label-wrap` inherits the cover's ink.
- **Acceptance:** every date-row control takes the cover's ink (`test-today-chrome.js`); the white rest day's label computes to the white field's ink.
- **Status:** done (v3.612, PR #191).

### UX-32: The program picker shows one arrow in Settings
- **Why:** owner, 2026-11-22 (as UX-31). Inside Settings the Training Style select shows two indicators: Settings' own select styling and the card's chevron.
- **Change:** one indicator; the Settings select treatment wins inside the card, or the card's chevron hides there (whichever leaves one, aligned).
- **Status:** done (v3.613, PR #192). The Settings up/down mark stays; the card's chevron is hidden under `#settingsProgramSlot`.

### UX-33: The rest pill's +15s and × in the ink
- **Why:** owner, 2026-11-22 (as UX-31). The flat pill (UX-29) still has a green "+15s" and a red "×".
- **Change:** outside gym mode, both in `--text`, ≥ 44 pt, named; gym mode unchanged.
- **Status:** done (v3.614, PR #193).

### UX-34: "Technique & focus" in the ink
- **Why:** owner, 2026-11-22 (as UX-31). The open exercise's "Technique & focus" link is the last plate-blue text in the session (UX-24 flag).
- **Change:** outside gym mode, `--text` with its chevron in `--text-2`; gym mode unchanged.
- **Status:** done (v3.615, PR #194). The pictogram and the form-video link inside went to the ink too (the same control).

### UX-35: Keep In Mind follows the goal
- **Why:** owner, 2026-11-22 (as UX-31). On a lean bulk the tips say "in the deficit" and call the phase "recomp" (UX-28 flag): the tips don't follow the body goal.
- **Change:** the tips' wording follows the user's goal (bulk, cut, recomp, maintain) with no change to the advice itself; no medical claim.
- **Status:** done (v3.616, PR #195). Only Strength & Size's tips had goal-specific wording: three placeholders resolved through `TIP_GOAL_PHRASES` in `renderTips`.

### UX-36: "Then" shows the cover's exercise as one compact "now" row
- **Why:** owner, 2026-11-23, looking at Powerbuilding Squat + Legs and Deadlift + Back/Biceps on v3.628. The exercise on the cover appears again as the first full row under "Then", with the same chips. That contradicts the heading and design-vision §Today ("the session's **remaining** work"), and reads like a mistake. UX-23 had kept the full row with the `.is-now` bar so swap, details and check-off stay reachable. The owner chose option (c): keep the row, but compact it.
- **Change:** outside gym mode, the `.is-now` row in `#exerciseList` keeps its checkbox, pictogram, name, swap glyph, chevron and the spot `.is-now` bar. It hides its set chips and its prescription line, and shows one short meta line, "On the cover", in `--text-2`. Tapping the row still opens the exercise's details or set sheet exactly as today, and the swap glyph still swaps. When the cover moves on to the next exercise, the `.is-now` marker moves with it, so the finished exercise's row shows its chips again with their ticks.
  - The same pass removes two leftovers:
    - **the green ↑ "go up" arrows** on list chips outside gym mode. The ↑ stays, but in `--text-2` instead of green (gym mode unchanged). The cover keeps its own wording.
    - **the repeated "Week N of 5 · Accumulation"** under "Then". The program line on the cover already says it, so the "Then" meta keeps only the time ("~64 min").
- **Acceptance criteria:**
  1. Real `renderWorkout` and `renderUpNext` on the harness fixture: exactly one `#exerciseList` row has `.is-now`. That row has no visible `.set-chip`, and its meta text is "On the cover". Every other row's chips render as before (count unchanged).
  2. After logging the last set of the cover's exercise (real save path), `.is-now` moves to the next row; the previous row shows its chips, all ticked.
  3. Tap parity: `test-tap-counts.js` cases for log-from-cover, swap-the-current-exercise and open-details stay equal or fewer.
  4. CSSOM: outside gym mode, no list chip's arrow computes to the green ink; in gym mode it's unchanged.
  5. The "Then" meta contains no "Week" or "Accumulation" when the cover's program line is shown, and still shows the time.
  6. Sabotage: removing the compact rule fails 1; colouring the arrow green again fails 4.
- **Test plan:** extend `test-today-then-list.js` (UX-23's suite) or add `test-then-now-row.js`; re-pin harness states `tday-*-402` (lower half) and `tday-left-*-904`.
- **Files:** `index.html` (`#exerciseList .is-now` CSS around 5587, the row builder in `renderWorkout`, the chip arrow markup and style, the "Then" meta, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test, `test-tap-counts.js`, and any suite that counts chips in the list (re-grep).
- **Risk:** low. Display only, with no stored data.
- **Status:** done (v3.643, PR #228, 2026-11-23) (owner 2026-11-23: option (c)). Also hides the row's adjustment note; a superset member's caution stays visible.

### UX-37: App banners in Plate & Press: "Update ready", "Updated to vX" and the storage warnings
- **Why:** owner, 2026-11-23: "make the update button match the app". The banner rail (`#appBannerRail`) is still 2.0 glass:
  - `.app-banner-info` is a plate-blue tint with a blue border, a blue glow (`box-shadow` with `--plate-blue-rgb`) and a blue title;
  - `.app-banner-btn-primary` ("Reload now", "More info") is a solid plate-blue button;
  - `.app-banner-urgent` and `-danger` are the same in plate red;
  - the banners rise in with `cardRise`;
  - the title is 11 px and the buttons 12 px.

  It's used by `showUpdateBanner` (the "Update ready · Reload now / Later" prompt), `showWhatsNewConfirm` ("Updated to vX · More info / Dismiss") and the storage banner.
- **Change:** outside gym mode, the banners follow the flat world.
  - **Info and update:** a flat `--surface` block on the ground with a 1 px `--rule` hairline. No tint, no glow, no blue. The title is 15/600 in `--text`, the body 13 in `--text-2`.
  - **Primary button** ("Reload now", "More info"): the solid ink button the app uses for its main action, at least 44 pt. The secondary is a quiet text-style button.
  - **Urgent and storage:** a flat block whose only colour is a 4 px left bar in the warning ink, with the title in `--text`. It's still clearly a warning, with no glow.
  - The entrance stays transform/opacity only, and is instant under Reduce Motion.
  - The rail sits where the redesigned Today chrome expects it. It never covers the cover's Log button, and it sits above the cover's first row.
- **Acceptance criteria:**
  1. Real `showUpdateBanner(worker)` and `showWhatsNewConfirm(entries)` in jsdom: the markup is unchanged in behaviour, with the same buttons, ids and click handlers. "Reload now" still sets the `whats-new-pending-confirm` flag before messaging the worker (re-run `test-whats-new.js` unchanged).
  2. CSSOM: outside gym mode, no `.app-banner*` rule has a `box-shadow` colour from the plate inks or a `rgba(var(--plate-*-rgb)…)` background. The primary button's background is the app's main-action ink, not `--plate-blue`. Every banner button is at least 44 px tall.
  3. `.app-banner-urgent` keeps a visible warning mark (the 4 px bar) and a contrast of at least 4.5:1 for its title.
  4. Harness: new states `banner-update-402` and `banner-urgent-402`, in dark and light, are shown in the PR. The rest of `tday-*` stays identical with no banner showing.
  5. Sabotage: restoring the blue primary fails 2.
- **Test plan:** extend `test-whats-new.js` or add `test-app-banners.js`, and add the harness states.
- **Files:** `index.html` (`.app-banner*` CSS around 3937–3966, `showUpdateBanner` ~53111, `showWhatsNewConfirm` ~35369, the storage banner ~15736, `APP_VERSION`, `WHATS_NEW`), `sw.js`, the test, `tools/visual/harness.js` (two states).
- **Risk:** low. Style only; the update flow's logic is untouched, and that's guarded by `test-whats-new.js`.
- **Status:** done (v3.644, PR #229, 2026-11-23). The rail's buttons are scoped under `.app-banner-rail`; the shared `.app-banner-btn` elsewhere keeps its look. The urgent bar is a `::before`, not a border.

### TOOL-01: The visual harness
- **Why:** UX-01's pixel-identity criterion isn't deterministic today: there's a cold-launch animation, clock-dependent copy (the "Hydration check … behind pace for this time of day" line), the empty-profile first-run sheet, and no committed seed. Screenshots also go to the scratchpad, so the owner approves a redesign he never sees (design-engineer B3).
- **Change:** `tools/visual/`, a Playwright script with:
  - a committed seeded fixture (Jordan, Strength & Size, Bench history);
  - a frozen `Date`;
  - the launch-played preset;
  - `document.fonts.ready` awaited;
  - a Reduce Motion pass;
  - a fixed state matrix: Today, Food, Progress and History × light/dark × 402×874 and 904×678, plus Gym mode, the rest state and the first-run sheet.

  Output: one contact-sheet PNG (about 0.3 MB), plus a per-state diff against a given base commit. Chromium now; WebKit once D10 approves it. No change to the app.
- **Acceptance criteria:**
  1. Two runs on the same commit produce byte-identical PNGs for every state (determinism).
  2. A run against a commit that changes one CSS colour reports a diff in exactly the states that show it.
  3. The script makes no network request outside `localhost` (route-blocked and counted).
- **Test plan:** the PR shows criteria 1–3 run for real; `tools/visual/README.md` gives the one command.
- **Files:** `tools/visual/` only.
- **Risk:** none to the app. It's a dev tool, published on Pages with the rest of `tools/` (consensus O5).
- **Owner:** design-engineer builds it; the owner merges it **before roadmap slot 11 (UX-01)**.
- **Status:** done (merged into `Branch-1`: commits 5581084 and b5055c7, `tools/visual/`; noted in the 2026-11-08 spec refresh)

### DOC-01: PRODUCT.md takes the chosen name
- **Why:** `PRODUCT.md:36` still says "Name: 'Training Log' (an open question for a public launch, BIZ-12)". Design skills read it as context.
- **Change:** one line, once the owner settles the public name (consensus decision 10): the name, plus "display name since v3.515; storage keys unchanged". Also correct "no assets" if the owner rewords CLAUDE.md's asset note (`fonts/` ships).
- **Acceptance criteria:** `PRODUCT.md` names the same string as `APP_NAME` in `index.html`.
- **Files:** `PRODUCT.md`.
- **Status:** done (commit c68acb3: `PRODUCT.md` names "Platestep", matching `APP_NAME`; owner confirmed 2026-11-23). This status line had not been updated.
