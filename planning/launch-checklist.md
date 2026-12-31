# The pre-launch checklist

**Owner's ask (2026-11-30):** "Get all of them updated accordingly before anything goes public, we will want to see what's needed to do before launch."

**Updated 2026-11-30 with the owner's answers** ("1 yes, 2 yes, 3 working on it, 4 softer, 5 yes, 6 no wait"; recorded in `pitch.md` → Owner's answers). The window is approved, BIZ-35 ships early, "Proven" is softened, the email list is a yes, and the gate skips UX-83. Questions 1–6 in §6 are now answered. **Later the same day ("As you recommend"):** the reviews are slimmer, so neither the clinician nor counsel can hold the date, and the email provider is Buttondown.

Written by the project-manager on 2026-11-30, against live **v3.703** (`Branch-1` at `1e63f7b`; `sw.js` `VERSION` matches), with PR #311 (hybrid C) read from its branch because it isn't merged yet. Every line comes from the plan of record: `roadmap.md`, `backlog.md` statuses, `pitch.md` (Owner's answers), `business.md`, `monetization-2026-11.md`, `income-plan-2026-12.md`, `trial-paywall-2026-12.md`, `store/*`, `launch-copy/*`, `llc-naming.md`, `slogan.md` and `alignment/consensus.md`. If one of those disagrees with this file, that file wins, and this one gets corrected.

**What "launch" means here.** It's the first **public step**, defined in the roadmap's new public-copy gate (Phase 5): a launch post, a store submission, domain forwarding, the address on cards, the payment link, a social bio or an email form. The order is fixed (D8): web first, then Google Play, then the App Store. Merging to `Branch-1` makes code public on Pages, but strangers only arrive through a public step.

**Owners:**
- **builder:** the build-automator loop;
- **owner:** you;
- **clinician:** paid, D9(e);
- **counsel:** a lawyer;
- **BM:** business-manager;
- **MM:** marketing-manager;
- **DE:** design-engineer;
- **EA:** exercise-auditor;
- **PM:** project-manager.

---

## At a glance

| | Count | Notes |
|---|---|---|
| **Builds left in the loop before the launch builds are done** | **47**, **+9** from workouts in rounds (2026-11-30), **+16** from the pre-launch fixes (2026-12-06: 13 at 75a1–75a13, BL-116, BL-118, BL-119) | BIZ-35 early (72f1), 24 in Phase 3 (3 already in open PRs), 13 in the Phase 4 tail that the loop reaches first, and 9 in Phase 5 |
| **Builds the launch strictly needs** | **30**, **+9** from workouts in rounds (2026-11-30), **+13** from the pre-launch fixes (2026-12-06: 75a1–75a13 sit in Phase 3's numbering, so the gate includes them) | BIZ-35, then the 23 Phase 3 items that gate (UX-83 no longer does), plus BIZ-15, BIZ-16, MKT-14, BIZ-18, BIZ-08 and BIZ-28 |
| Tooling outside the loop | 1 | TOOL-03, from the DE; UX-75, UX-76, UX-77 and UX-84 wait for it |
| Your real-world tasks | 20 | §2 (O-9b Buttondown sign-up and O-7a template service, added 2026-11-30) |
| Reviews and sign-offs | 9 | §3 |
| **Public web launch (approved)** | **Tue 19 Jan 2027** | Owner yes, 2026-11-30. Platestep Plus in **March 2027**, announced on launch day (§5) |

---

## 1. Build gates, in order

The status column uses `backlog.md` as of today. "In PR" means the PR is built and waiting for you to merge it.

### 1a0. Pre-launch fixes (added 2026-12-06, against v3.729; owner "All recommended")

The regression tester's pass on v3.728 and the exercise-auditor's home audit. Specs: `backlog.md` → "Pre-launch fixes, home programs and the testers' findings". **They are the next builds:** BL-96 (75a) is merged, no auto-PR is open, and these sit in front of BL-97 (75b). Being inside Phase 3's numbering, 75a1–75a13 are part of the hard gate. The statuses in the older tables below are as of 2026-11-30; `build-log.md` has everything through v3.729 (BL-96).

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 75a1 | UX-99 | The Undo toast never covers the cover's controls (**critical**: Skip rest hits Undo and deletes the set) | ready | — | builder |
| ☐ | 75a2 | UX-100 | Unfolded, Settings, Search and Coach can be tapped again (**critical on your Duo**; a v3.726 regression) | ready | — . **Check on the Duo after merge** | builder, owner |
| ☐ | 75a3 | BL-108 | "Reps left" rates the set just logged | ready | — | builder |
| ☐ | 75a4 | UX-101 | A new program opens on adding exercises | ready | — | builder |
| ☐ | 75a5 | BL-109 | "8×2min rounds" logs eight 2-minute rounds | ready | — | builder |
| ☐ | 75a6 | BL-110 | A bodyweight row logs its written reps in one tap | ready | — | builder |
| ☐ | 75a7 | UX-102 | "Working set" over the numeral while a warm-up is next | ready | — | builder |
| ☐ | 75a8 | BL-111 | Home programs swap to home exercises | ready | — | builder |
| ☐ | 75a9 | BL-112 | Body-goal focus rows on home programs are home exercises | ready | BL-111 | builder |
| ☐ | 75a10 | BL-113 | The quick start's home list holds only no-gym programs | ready | — | builder |
| ☐ | 75a11 | BL-114 | The cards say what equipment Calisthenics and Bodyweight need | ready | — | builder |
| ☐ | 75a12 | BL-115 | With no RPE entered, the reps hold too | ready | — | builder |
| ☐ | 75a13 | BL-117 | The drop's cue states the real drop | ready | — | builder |

**Later in the sequence, still before Phase 5:**

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 80c15a | BL-116 | A New lifter's first block skips the goal-volume set | ready | BL-86 | builder |
| ☐ | 88c1 | BL-118 | Home ladders and nine library entries | ready | BL-44 | builder |
| ☐ | 88c2 | BL-119 | **The Bodyweight rebuild** (schema 14 migration) | ready | BL-118; **your stored-data confirmation in the builder session; a backup export before you merge** | owner, then builder |

**After the launch builds (97a–97e), not gates:** UX-103 (Year in Lifting on Today; worth it only before 31 Dec), UX-104 (the drop offer's layout), UX-105 (four labels), BL-120 (empty-field dead ends in Food), UX-106 (blue leftovers in Food and Care).

### 1a. Phase 3: the hard gate

The hard gate (roadmap, Phase 3) is all of Phase 3 merged **except UX-83** (owner 2026-11-30), **including BL-37 and BL-38**, and UX-17 shipped or dropped. UX-17 is done (v3.652–v3.654). Phase 5 can't start until it holds.

**The routine bug batch (72a–72f).** Recommendation: **pre-launch, and part of the gate.** It covers a crash and trust bugs in a feature that has already shipped, and "your own routines" is now a headline of the free tier.

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☑ | 72a | BL-87 | Creating a program never crashes the day picker | done (v3.703, #304 merged) | — | builder |
| ☐ | 72b | BL-88 | Your own program runs as written | **in PR #306** (v3.704) | Your stored-data confirmation, then your merge | owner |
| ☐ | 72c | BL-89 | One switch per program for deloads and volume | **in PR #309** (v3.705) | BL-88; stored-data confirmation | owner |
| ☐ | 72d | BL-90 | Exercise names match the library whatever the case | **in PR #312** (v3.706) | Your merge | owner |
| ☐ | 72e | BL-91 | A blank sets field never becomes 3×10 | ready | — | builder |
| ☐ | 72f | BL-92 | A custom exercise can be swapped | ready | BL-90 | builder |
| ☐ | **72f1** | **BIZ-35** | **The promise reworded in all 5 places, plus both tests**, with research-based wording in place of "Proven" | ready, **outside the gate** (owner "2 yes") | Nothing. It's the next build after BL-92 | builder |

**The foldables, now (72g–72q).** The Duo is your daily device. Pre-launch, but **UX-83 doesn't hold the gate** (owner 2026-11-30: the gate is all of Phase 3 except UX-83).

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 72g | UX-92 | Diagnostics shows the screen, with a crease guide | ready | — | builder |
| ☐ | — | TOOL-03 | The harness at the Duo's real shape | ready, outside the loop | — | DE |
| ☐ | 72h | UX-75 | Bar, toasts and sheets match the panes | ready | TOOL-03 | builder |
| ☐ | 72i | UX-76 | Unfolded panes never scroll sideways | ready | TOOL-03 | builder |
| ☐ | 72j | UX-77 | Header buttons stay out of the status column | ready | TOOL-03 | builder |
| ☐ | 72k | UX-78 | The milestone banner docks right | ready | UX-75 | builder |
| ☐ | 72l | UX-81 | Coach's composer at the left page's foot | ready | UX-75 | builder |
| ☐ | 72m | UX-82 | The rail on the left | ready | UX-77 | builder |
| ☐ | 72n | UX-79 | One row of chrome per page | ready | UX-82 | builder |
| ☐ | 72o | UX-80 | Log set on screen unfolded | ready | UX-79 | builder |
| ☐ | 72p | UX-83 | Progress scrolls inside itself | **waiting on the device; not a gate item** | Your UX-92 readout | owner, then builder |
| ☐ | 72q | UX-84 | The build stamp ends the right page | ready | TOOL-03 | builder |

**The launch-gate program rewrites.** Each one is a migration that touches every user's history: **export a backup before you merge it.**

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 73a | BL-52 | Variant- and style-scoped history keys | ready | Held to about 1 December; BL-51 has been stamping since v3.535 | builder |
| ☐ | 74 | BL-37 | Rebuild the low day-count variants (H-3) | ready | BL-52 | builder |
| ☐ | 75 | BL-38 | Bodybuilding d6 "Upper Detail" (H-4) | ready | BL-52 | builder |

**The bring-your-own-routine features (75a–75e).** Recommendation: **pre-launch.** They sit inside Phase 3's numbering, so the gate already includes them. They make "your own routines, free forever" real for switchers, and the launch posts lead with the Strong and Hevy import. They come to about 5 builds, roughly a day at the recent pace.

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 75a | BL-96 | History follows the lift into a new routine | ready | BL-52 | builder |
| ☐ | 75b | BL-97 | Imported weights seed Day 1 | ready | BL-96 | builder |
| ☐ | 75c | BL-98 | Default sets know compound from single-joint | ready | — | builder |
| ☐ | 75d | UX-74 | "I have my own routine", with a quick builder | ready | BL-37, BL-38 | builder |
| ☐ | 75e | BL-93 | "Make it your program?" after an import | ready | UX-74 | builder |

**Workouts in rounds (72f2–72f4 and 75f–75m; added 2026-11-30 against v3.709, owner "Go with your recommendations").** Recommendation: **pre-launch, and part of the gate.** You reported that Today runs yoga flows wrong. The yoga, circuit and Tabata days are in the programs that ship at launch, and they run as single exercises with 90 s rests today. All nine sit inside Phase 3's numbering. None is a stored-data change. Specs: `backlog.md` → "Workouts in rounds"; renders: `tools/design/rounds/renders/`.

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 72f2 | BL-99 | The Tabata rests 10 s; cardio never reads "Hypertrophy" | ready | — (right after BIZ-35) | builder |
| ☐ | 72f3 | BL-100 | The cover fills the breaths and rounds that were written | ready | — | builder |
| ☐ | 72f4 | UX-93 | "4×2min" in minutes, "30 s each side", a cover chip that fits | ready | — | builder |
| ☐ | 75f | BL-101 | Groups in rounds, rest after the round; supersets unchanged | ready | — (after 75e in slot order) | builder |
| ☐ | 75g | UX-94 | The flow and circuit cover (option A) and the list block | ready | BL-101 | builder |
| ☐ | 75h | UX-95 | The interval countdown (option C), generated sound, wake lock | ready | BL-101, UX-94. **Check the tones on your iPhone after merge** (ring/silent switch on and off) | builder, owner |
| ☐ | 75i | BL-102 | Progression by kind; rehab, prenatal and Senior capped at 0 added rounds | ready | BL-101 | builder |
| ☐ | 75j | BL-103 | Yoga and mobility run as flows | ready | BL-101, UX-94, BL-102 | builder |
| ☐ | 75k | BL-104 | Circuits in rounds (Boxing S&C, Hyrox, Pilates, **Obesity, Diabetes**) | ready | BL-101, UX-94, BL-102. **Merge before the clinician's review** | builder |
| ☐ | 75l | BL-105 | The Tabata as 8×20s, run as an interval | ready | BL-99, UX-95 | builder |
| ☐ | 75m | BL-106 | Rehab, **prenatal, postpartum and Senior** sequences in rounds | ready | BL-101, UX-94, BL-102. **Merge before the clinician's review** | builder |

Not a gate: UX-96, guided timing for yoga (parked, "a later opt-in").

### 1b. Phase 4 items the loop reaches before Phase 5

None of these is a launch gate. The loop takes them in slot order, so they're built before slot 89 unless you re-order.

| ☐ | Slot | ID | Title | Status | Why it matters for launch | Owner |
|---|---|---|---|---|---|---|
| ☐ | 80c15 | BL-86 | A beginner's first program fits a beginner | ready, after the EA confirms the program per goal | A stranger's first program. **Recommended pre-launch** | EA, then builder |
| ☐ | 83 | BL-27 | Weekly calorie check-in | ready, **not before 7 Dec** (BL-17 + 21 days) | Not needed for launch | builder |
| ☐ | 84 | BL-39 | Append-only accessory volume | ready | Program quality | builder |
| ☐ | 85 | BL-40 | Hypertension isometrics and medical notes | ready | **New clinical text, so ship it before the clinician review**; otherwise you pay for that review twice | builder |
| ☐ | 86a–86e | UX-85 to UX-89 | Foldables, later | ready after BL-38 | UX-85 is a Play requirement from April 2027, not a web-launch one | builder |
| ☐ | 88a–88d | BL-41, BL-42, BL-44, BL-45 | Program extensions | ready after Phase 3 | Not needed for launch | builder |

### 1c. Phase 5: the launch builds

They sit behind the Phase 3 gate, with the public-copy gate added today.

| ☐ | Slot | ID | Title | Status | Waits on | Owner |
|---|---|---|---|---|---|---|
| ☐ | 89 | BIZ-15 | Clinical acknowledgement; no form-video links on clinical items | ready (gated) | Phase 3 gate. The clinician's review is separate (§3) | builder |
| ☐ | 89b | **BIZ-36** | **Fallback:** medical and senior programs "coming soon" for new selection only; anyone on one keeps it; no data change | ready, **conditional** | Built only if you record "fallback on" (no clinician booked by about 15 Dec) | owner, then builder |
| ☐ | 90 | BIZ-16 | `privacy.html`, every host named, **plus the email list (Buttondown)** (`#email-list`) | ready (gated) | BIZ-35; **the Buttondown form endpoint you record**. **Counsel reads it before you merge**; it names Stripe if BIZ-28 is coming | builder, counsel |
| ☐ | 91 | MKT-14 | `about.html`, the landing page, **with the email sign-up form** (criterion 6) | ready (gated) | BIZ-16 and BIZ-35. Criterion 5: none of the old "free" lines. **Merge it in the same sitting as BIZ-18** | builder |
| ☐ | 92 | BIZ-18 | "What's free": the README, Settings, and `about.html` (new today) | ready (gated) | BIZ-35 and MKT-14; **counsel's and the clinician's reads before you merge** | builder, counsel, clinician |
| ☐ | 92a | BIZ-28 | The "Support Platestep" Founding Supporter link (web only) | ready (gated) | BIZ-18, plus your Stripe link and BIZ-32 steps 1–4 and 10 recorded in the item | owner, then builder |
| ☐ | 93 | BIZ-08 | The address on cards (`PUBLIC_APP_URL`) | ready (gated) | Your recorded, working HTTPS 301 forwarding | owner, then builder |
| ☐ | 94 | MKT-10 | Program links | ready | BIZ-08. It can follow launch | builder |
| ☐ | 95 | MKT-11 | Friend challenges | ready | BIZ-08. It can follow launch | builder |
| ☐ | 97 | MKT-12 | `compare.html`, dated and sourced | ready | MKT-14. It must say which programs are free (`business.md` §6). It can follow launch | builder, MM |

**After launch, not gates:**
- MKT-08 (slot 96, parked until Phase 4 is done);
- BIZ-29, BIZ-34 and BIZ-33 (slots 99, 99a and 99b; not before 2027-02-01). **No paywall goes live without BIZ-33's notices.**

**BIZ-18's test relaxation.** `test-metadata-truth.js` line 68 fails any README containing `free forever` (`/no data leaves|free forever|subscription/i`, the old "BIZ-18 hold"). BIZ-18 has to:
- ☐ relax `free forever` **for the README's "What's free" section only**;
- ☐ keep `no data leaves` and `subscription` banned everywhere. The hybrid paragraph says "membership", never "subscription", so it passes;
- ☐ keep the rule outside that section.

It also creates `test-whats-free.js`, which pins the README, `#whatsFreeNote` and now `about.html` together.

### 1d. Every public-facing string that changes for the hybrid model

Nothing public may still say "the whole app is free" at launch.

| ☐ | Surface | Says today | Changed by | Owner |
|---|---|---|---|---|
| ☐ | `README.md` line 3 | "Proven programs … Free, no ads, no account…" | BIZ-35 (72f1): "Programs built on published research that tell you what to lift next, one tap per set. Free to log and to start, with no ads and no account, and your logs stay on your phone." | builder |
| ☐ | `index.html` meta description | the same | BIZ-35 | builder |
| ☐ | `index.html` `og:description` (the share preview) | the same | BIZ-35 | builder |
| ☐ | `manifest.json` `description` | the same | BIZ-35 | builder |
| ☐ | First screen `#userPickerPromise` (`index.html:5722`) | the same | BIZ-35 | builder |
| ☐ | `test-metadata-truth.js` and `test-first-launch.js` `PROMISE` | pin the old line | BIZ-35 | builder |
| ☐ | README "What's free" section | absent | BIZ-18 (the hybrid paragraph) | builder |
| ☐ | Settings `#whatsFreeNote` | absent | BIZ-18 | builder |
| ☐ | `about.html` hero, facts and `#free` | not built | MKT-14, then BIZ-18 | builder |
| ☐ | `privacy.html` link to What's free, and Stripe named | not built | BIZ-16 | builder, counsel |
| ☐ | Settings → About support line | not built | BIZ-28, with the 2026-11-30 line (no "Nothing in the app is locked") | builder |
| ☐ | `compare.html` | not built | MKT-12: names which programs are free | builder, MM |
| ☐ | Program picker "Plus" label, trial notices, trial-end screen | none | BIZ-34 and BIZ-33 (Feb 2027 or later; the free-list guard enforces them) | builder |
| ☑ | `PRODUCT.md` positioning ("about 25 … programs … free") | **fixed in this PR** | PM | PM |
| ☐ | App Store and Play descriptions (FREE section) | placeholder already reworded | Paste `whats-free.md` verbatim at listing; declare in-app purchases once Plus is sold in a store build | MM, owner |
| ☐ | Landing structured data `offers.price: "0"` | draft | Keep until Plus; then add the Plus offer or drop `offers` | MM |
| ☐ | Launch posts | reworded 2026-11-30 | Fill `{PLUS_MONTH}`; Product Hunt pricing becomes "Free Options" once Plus launches | MM, owner |
| ☑ | Social bio, "A free strength tracker that tells you what to lift next" (`slogan.md` §9.3, §10.2) | **decided 2026-12-06** (owner "All recommended", `soft-launch.md` §8.5) | Now: "Your training plan and logbook. Tells you what to lift next. Free to log and to start. No ads." (`slogan.md` §10.5). Posted when the public-copy gate allows | MM, owner |
| ☐ | Store promotional text (`slogan.md` §10.2) | "…No ads. No account." | No change needed (no "free" claim) | — |
| ☐ | What's New and landing: the Plus month, announced at least 30 days ahead | — | BIZ-33's `PLUS_LAUNCH_DATE`, which you record | owner |

`HANDOFF-v59.md` and the planning docs quote the old line as history. That's fine, because each is dated.

### 1e. Store screenshots

`store/screenshots.md` was written against v3.517 and still shows Gym mode in frame 2 and the pre-redesign Today. The harness's `--store` mode already shoots `store-today`, `store-cover`, `store-progression`, `store-program`, `store-progress`, `store-deload` and `store-backup` (`tools/visual/harness.js`).

- ☑ **MM (done 2026-12-06, owner "All recommended"):** `screenshots.md` §2 now holds the 8-frame order from `soft-launch.md` §5.2: the cover first, one-tap logging second, the bib at 4, a new own-routine frame (`store-routine`, after UX-74) at 5, and the deload frame dropped. No frame names Gym mode, and `landing-page.md` and `app-store.md` no longer cite it.
- ☐ **DE:** re-shoot with `node tools/visual/harness.js --store` **on the release candidate**, after BL-37, BL-38 and the foldables, so no frame shows a program or screen that changes later. Read every progression badge before captioning it.
- ☐ **MM:** before Play, add the foldable screenshots Play now asks for (`business.md` §9). TOOL-03's Duo shape can produce them.

### Roadmap changes made in this PR (the gate check)

1. **BIZ-35 moved from 91a to 89a** (and then, on the owner's "2 yes", to **72f1**, before the Phase 3 gate). At 91a it came *after* BIZ-16 (`privacy.html`, slot 90) and MKT-14 (`about.html`, slot 91), and both publish a page the moment they're merged. So the landing page could have gone live beside the old "Free, no ads" line, or with a promise the app didn't share. Now the promise changes first, everywhere at once.
2. **A public-copy gate was added to Phase 5.** No public step happens until BIZ-35, BIZ-16, MKT-14 and BIZ-18 are all merged. The gate also lists what counts as a public step.
3. **The clinician's and counsel's reads now come before you merge BIZ-18,** not "before 99b". BIZ-18 publishes the paragraph, including the clause naming the medically modified and senior programs, in the README on merge.
4. **The backlog follows.**
   - BIZ-35's status now says slot 72f1 (it was 89a before the owner's answers).
   - BIZ-18 also writes `about.html`'s `#free` and pins it equal to the README.
   - MKT-14 gains criterion 5: no old "free" lines.
5. **The Phase 3 gate** now reads "all of Phase 3 except UX-83" (owner, 2026-11-30).

---

## 2. Your real-world tasks, in order

**Soft-launch decisions (owner, 2026-12-06, "All recommended"; `soft-launch.md` §8, `pitch.md` → Owner's answers):**
1. If the Phase 3 gate hasn't held by Sun 13 Dec, the soft launch starts with the lifters on 14 Dec; the yoga and circuit testers join after BL-103 and BL-104 merge.
2. Feedback comes by a group chat and email replies; no form service.
3. support@ is free forwarding for now; a paid mailbox is decided before BIZ-16 (O-9).
4. The social profiles are reserved now, private and empty (O-10).
5. The bio is "Your training plan and logbook. Tells you what to lift next. Free to log and to start. No ads." (§1d; `slogan.md` §10.5).
6. The LLC is formed now, effective in December (O-2).
7. The store frames follow the 8-frame order (§1e; `store/screenshots.md` §2).
8. Testers' words are used publicly only with their written yes, marked as a friend's.

**Updated decisions (owner, 2026-12-13):**
9. **The soft launch starts Mon 21 Dec and runs three weeks, to Sun 10 Jan.** It replaces the 14 Dec start above. The tester guide and invite messages are ready, and the owner sends them. Testers' names stay off the repo.
10. **support@ stays free forwarding** for now (unchanged from 3).
11. **The parent LLC's name is "JdaBeast Ventures LLC"**, replacing Ironwright/Plumbstone in O-1 and O-2. The owner checks the name on Sunbiz himself, because Sunbiz blocks automated lookups. The trademark process starts after the LLC exists. **O-1 done (owner, 2026-12-13):** Sunbiz shows no entity named "JdaBeast" or "JdaBeast Ventures", and no fictitious name "Platestep". Next: O-2 (file the LLC), then O-3 (EIN).
12. **The clinician's review:** the medical and Senior programs wait for the orthopedic clinician's sign-off, with **no BIZ-36 fallback**. The clinical fixes BL-129 to BL-137 ship first, then the review document is regenerated and sent. A second reviewer (a physician, plus a pelvic-health physiotherapist or OB) is sought for Prenatal, Postpartum, Hypertension, Diabetes, Obesity and the two Bariatric programs. **Those seven are held until that reviewer signs off** (owner, 2026-12-31): new users see them as "coming soon", and anyone already on one keeps it (BL-254, before the Fri 12 Feb freeze). The clinicians' names stay off the repo.

The costs come from the plan's sources. "Not costed" means the plan has no figure.

| ☐ | # | Task | Cost | By when | Unblocks |
|---|---|---|---|---|---|
| ☐ | O-1 | **Sunbiz name check** for the parent LLC (Ironwright, or the runner-up Plumbstone; `llc-naming.md` §4.2), plus a fictitious-name search for "Platestep" | free, about 5 minutes | 6 Dec | O-2 |
| ☐ | O-2 | **Form the Florida parent LLC** on Sunbiz. Use a commercial registered agent and a business address, so your home address stays off the public record **Decided 2026-12-06 (owner "All recommended", `soft-launch.md` §8.6): form it now, effective in December** (not 1 Jan 2027). | $125 (filing plus registered-agent designation); the agent service isn't costed | 12 Dec (O7 target) | Everything with money |
| ☐ | O-3 | **EIN** from IRS.gov, never through a paid third party | free | the same day | Bank, Stripe, D-U-N-S |
| ☐ | O-4 | **Fictitious name "Platestep"** under the LLC: newspaper notice, then the filing | about $50 (unverified) plus the notice | Dec–Jan | Selling as "Platestep" |
| ☐ | O-5 | **Business bank account** in the LLC's name | usually free | 12 Dec | Stripe payouts |
| ☐ | O-6 | **Stripe** in the LLC's name, plus the Founding Supporter Payment Link. **Record the URL and the BIZ-32 done-dates in BIZ-28** | 2.9% + 30¢ a sale (Stripe's US list price, unverified); Stripe Tax +0.5%, or a merchant of record at 5% + 50¢, before any non-US sale | 15 Dec | BIZ-28 (92a) |
| ☐ | O-7a | **Generate the privacy page and general terms of use with a reputable template service** (for example Termly, iubenda or TermsFeed; prices unverified). Hand the output to the BM, who merges it with `launch-copy/privacy.md`'s host facts. Then book counsel's **flat-fee review, about 1–2 hours**, of the privacy page and the "What's free" copy (final, owner 2026-12-31) | template plan plus a flat fee (not costed) | **by Fri 5 Feb** (owner, 2026-12-31; was about 4 Jan) | BIZ-16, BIZ-18 |
| ☐ | O-7 | **Terms of sale, refund policy and the supporter terms** ("refundable until Plus v1 ships"). Counsel reads them **before Plus charges in March 2027** (owner, 2026-11-30). See §6 for BIZ-28 | counsel's fee | before BIZ-28 merges | BIZ-28 |
| ☐ | O-8 | **A CPA** on estimated tax; check whether your county needs a local business tax receipt | not costed | Jan | — |
| ☐ | O-9b | **Sign up for Buttondown** (chosen 2026-11-30). **Check two things on sign-up:** that double opt-in is on, and the free-tier limits. Leave open and click tracking off, then record the form endpoint in BIZ-16. BIZ-16 and MKT-14 wait for the endpoint | free tier for small lists (unverified; check its pricing) | **by Fri 29 Jan** (owner, 2026-12-31; was about 14 Dec) | BIZ-16, MKT-14 |
| ☐ | O-9 | **The support@platestep.com mailbox,** working and checked. Apple organisation enrolment also needs a company-domain email **Decided 2026-12-06 (`soft-launch.md` §8.3): free registrar forwarding for the soft launch; decide on a paid mailbox that can reply as support@ before BIZ-16 merges.** | not costed (registrar forwarding is often free) | **before BIZ-16 merges** (the privacy page prints it) | BIZ-16, the stores, posts, free-membership requests (BIZ-31) |
| ☐ | O-10 | **Social handles:** reserve `platestep` (or the closest) on Instagram, Threads, X, TikTok and YouTube, plus a Reddit account for the posts. `marketing.md` §2.1 says they're **not checked** yet **Decided 2026-12-06 (`soft-launch.md` §8.4): reserve them now, private and empty until the public-copy gate.** | free | **this week** (before any public mention) | Bios, posts, videos |
| ☐ | O-11 | **Trademark:** re-run the USPTO knockout for PLATESTEP the week before launch (the 2026-11-08 knockout was clear). Decide whether to file intent-to-use in class 9 (and 41/42) **in the LLC's name** before the first launch post. Filing early fixes your priority date | USPTO fee per class; check the current fee schedule (unverified) | knockout in the week of Mon 8 Feb; **decide by Wed 10 Feb** (owner, 2026-12-31; was about 8 Jan) | — |
| ☐ | O-12 | **Move the domain registrations** to a registrar account the LLC owns (`llc-naming.md` §5 step 10) | transfer fees vary | Jan | — |
| ☐ | O-13 | **Forward platestep.app and platestep.com** with an HTTPS 301 to the app's current address. **Never as a Pages custom domain** (that would strand every log). Do it **after BIZ-18 merges**, then record it in BIZ-08 | free at most registrars | after slot 92 | BIZ-08 (93), the posts |
| ☐ | O-14 | **The Plus day is Tue 30 Mar 2027** (owner, 2026-12-31; the month, March 2027, was set 2026-11-30). Why that day: 30 days' notice still holds if the launch falls back to Wed 24 Feb (Tue 23 Mar would be only 27 days after that). Plus v1 is the program library alone; coaching notes and other extras come later and aren't promised for Plus day. Free once Plus starts: Strength & Size, Bodyweight, Mobility & Flexibility, every Medically Modified program and Senior Strength & Balance; the other 21 programs are in Plus. Record `PLUS_LAUNCH_DATE` in BIZ-33 (not before 2027-02-01). Announce it **at least 30 days ahead**: simplest is at launch, in What's New and on the landing page ("from March, new users get a free trial; anyone who trained before keeps every program"; the trial is thirty days since 2026-12-24) | — | before launch day (Wed 17 Feb) | BIZ-33, `{PLUS_MONTH}` in posts |
| ☐ | O-15 | **D-U-N-S number** for the LLC. Only needed for organisation store accounts | free; takes days | before an org store account | Org Play or Apple |
| ☐ | O-16 | **Google Play Console**, personal for now (D9(f)), moving to the LLC later. It needs 12 opted-in testers for 14 days (founding members). **Not needed for the web launch**; it comes when the Capacitor track is ready | $25 one-time | after the web launch | Play |
| ☐ | O-17 | **Apple Developer Program.** Not needed for the web launch (iPhone users run the PWA). **iOS comes after Google Play, once the LLC exists, and is undated** (owner, 2026-12-31; it replaces the old "2028" line). Play production is no earlier than Tue 16 Mar | $99 a year | after Play and the LLC; not dated | iOS |
| ☐ | O-18 | **Coaching insurance,** only if you open coaching (income plan S1, unanswered) | about $132–500 a year (`income-plan-2026-12.md` §2.3) | before the first client | Coaching |

Also yours, already on the plan:
- ☐ the Florida LLC annual report by **1 May 2027** ($138.75; $400 if late);
- ☐ the stored-data confirmations for BL-88 and BL-89 in the builder session;
- ☐ the UX-92 screen readout and a crease photo, which unblock UX-83;
- ☐ a backup export before each migration merge (BL-88, BL-52, BL-37, BL-38).
- ☐ **BL-119 (the Bodyweight rebuild, 2026-12-06):** your stored-data confirmation in the builder session (the sentence is in its Status), and a backup export before you merge it;
- ☐ **UX-100:** after it merges, tap the cog unfolded on the Duo and check Settings opens.

---

## 3. Reviews and sign-offs

| ☐ | Review | Covers | Who | Must finish before |
|---|---|---|---|---|
| ◐ | **Clinical review, slimmer** (BIZ-15, D9(e); owner "As you recommend", 2026-11-30). **In progress: the owner is arranging it** | **Only** the medically modified programs (every `MEDICAL_STYLES` style), Senior Strength & Balance, and the "What's free" clause naming them. The rest of the 566-item `claims-review.md` list becomes a post-launch list. **BL-104 and BL-106** (workouts in rounds) change how Obesity d5, Diabetes d5, prenatal d5, postpartum d1 and Senior d2 and d6 run, so they merge before the clinician reads (as BL-40) | a physical therapist or doctor (paid, not costed) | Before you merge BIZ-18. **If nobody is booked by about 15 Dec:** record "fallback on" in BIZ-36 and launch on 19 Jan with those programs as "coming soon" for new users; existing users keep theirs |
| ◐ | **Counsel, step (a): the flat-fee review** (about 1–2 hours) of the template-generated privacy page (O-7a) and the "What's free" copy, **including the FTC's amended Health Breach Notification Rule**, which names fitness apps (`business.md` §3.8). In progress | `launch-copy/privacy.md`, `whats-free.md` | BM (merges the template with the host facts), then counsel | Before you merge BIZ-16 and BIZ-18 |
| ☐ | **Counsel, step (b): terms of sale, refunds, supporter terms** | O-7 | counsel | **Before Plus charges in March 2027** (owner, 2026-11-30). See §6 for BIZ-28 |
| ☐ | **VoiceOver check: sheets open on their own title** | UX-57 (v3.697 merged; its PR asked for it on device) | owner, on the iPhone | Before launch |
| ☐ | **A full workout on the iPhone (Duo), folded and unfolded,** on the release candidate: warm-ups, supersets, a drop set, finish, share, backup | the whole Today flow after BL-37, BL-38 and the foldables | owner | Before launch |
| ☐ | **A final scripted usability pass on the release candidate,** like the 2026-11-25 Today test: first run as a stranger, the quick start, the first workout, the own-routine path (UX-74), and the Strong/Hevy import | the RC | PM (Playwright session) | Before the posts; findings become items |
| ☐ | **The programs per goal for BL-86** | the beginner's first program | EA | Before BL-86 builds |

---

## 4. Launch content and channels

| ☐ | Item | Source | State | Owner |
|---|---|---|---|---|
| ☐ | App Store listing | `store/app-store.md` | Drafted, revised for C. **Third in order, with no iOS build**: park it | MM |
| ☐ | Google Play listing | `store/google-play.md` | Drafted, revised for C. After web, through the Capacitor track | MM, owner |
| ☐ | Landing page `about.html` | `store/landing-page.md` → MKT-14 | Copy drafted, revised for C | MM, builder |
| ☐ | Launch posts: r/weightroom, r/Fitness, Product Hunt | `store/launch-posts.md` | Drafted, revised for C. Fill the placeholders on the day; disclose every time | MM, owner |
| ☐ | **Email list** on the landing page | income plan S3 | **Owner yes, 2026-11-30.** It's specced in BIZ-16 (criterion 4) and MKT-14 (criterion 6). The draft is in `launch-copy/privacy.md` §7. The provider is your choice (O-9b; Buttondown recommended). **The form is live only when BIZ-35, BIZ-16, MKT-14 and BIZ-18 are all merged** | owner, BM |
| ☐ | The slogan "Plate by plate, step by step." and the bio | `slogan.md` §10 | Decided. The bio's "free strength tracker" line needs MM's check (§1d) | MM |
| ☐ | First videos: a 15-second screen recording of logging a set; "Load the bar. Log the set."; one long-form video a week (income plan §4) | `marketing.md` §4.5, `slogan.md` | Not started. **Shoot them on the release candidate** (no Gym mode, the new Today) | owner |
| ☐ | Soft launch: 10–20 friends who lift, for 4 weeks (founding members, and the Play testers later) | **`soft-launch.md`** (plan, ready-to-send texts, exit criteria); `marketing.md` §4.3 step 1 | **Planned 2026-12-06, not started.** Invites Wed 9 Dec, weeks 1–4 Mon 14 Dec – Sun 10 Jan, exit review Mon 11 Jan, go/no-go Tue 12 Jan. Private, so it can start once the gate holds; a staggered start if it doesn't by 13 Dec is the owner's call (`soft-launch.md` §2.1, §8) | owner |
| ☐ | Content calendar, weeks 1–8 | `marketing.md` §4.5 | Ready to use | owner, MM |
| ☐ | Year in Lifting 2026 | MKT-06 (done) | Live from 1 Dec as a dogfood run, with **no address on the cards** (D16) | — |

**Channels that close or change under the hybrid model:**
- **r/bodyweightfitness** allows apps only if they're "totally free". Before Plus it's the honest modmail route only, and once Plus is on sale the answer is no (`launch-posts.md` §3.1).
- **Product Hunt's pricing field** goes from "Free" to "Free Options".
- **Search pages** may say "free" for logging and the starter programs, never for the library (`business.md` §6).
- **Any "free apps only" roundup or list** closes once Plus is on sale.

---

## 5. Dates

**Known dates:**
- **1 Dec 2026:** Year in Lifting season opens (dogfood; no address).
- **About 1 Dec:** BL-52 may build (BL-51 has been stamping names since v3.535).
- **Sun 6 Dec 2026, 05:00 ET:** the builder's weekly usage reset.
- **7 Dec or later:** BL-27, 21 days after BL-17's merge on 16 Nov.
- **12 Dec:** O7's target for the LLC; **15 Dec:** Stripe (`monetization-2026-11.md` §4.1).
- **1 Feb 2027 at the earliest:** Platestep Plus (BIZ-29, then BIZ-34 and BIZ-33), realistically about March 2027. The date is announced at least 30 days ahead.
- **1 May 2027:** the LLC's annual report is due.
- **April 2027:** Play's fold-state requirement applies (UX-85).

**The builder's pace:**
- 32 builds in 4 days recently (25–26 Nov and 29–30 Nov, `build-log.md`), so about 8 a day while usage lasts and you merge the same day;
- weekly usage caps it at about 25–30 a week.

**The projection** assumes you merge each stack the same day:

| Week | Builds | Result |
|---|---|---|
| 1–5 Dec | Your merges of #306, #309 and #312; TOOL-03 from the DE; a few builds if usage allows | — |
| 6–12 Dec | BL-91, BL-92, the foldables (10), BL-52, BL-37, BL-38 (migrations, one per version, with your confirmations), the routine features (5) | **The Phase 3 gate holds around 10–12 Dec** (except UX-83, see §6) |
| 13–19 Dec | The Phase 4 tail (BL-86, BL-27, BL-39, BL-40, UX-85 to UX-89, BL-41 to BL-45), then Phase 5 slots 89–93 | **The launch builds are code-complete around 17–20 Dec** |

**Off the build path, and these set the date:**
- the clinician's review, which can only start once BL-37, BL-38 and BL-40 freeze the clinical text (about 14 Dec) and runs over the holidays;
- counsel's reads;
- the LLC, bank, Stripe and mailbox;
- the 4-week soft launch.

**The public web launch: Tuesday 19 January 2027. Approved by the owner on 2026-11-30.** Platestep Plus follows in **March 2027**, announced on launch day; the exact day needs at least 30 days' notice and isn't set yet.

Why this date (the reasoning he approved):
1. **The builds aren't the bottleneck.** They finish around 20 Dec. The clinician's review and counsel's reads are, and they can't start until the clinical text is frozen (about 14 Dec). Two weeks or more over Christmas puts them at about 4–8 Jan.
2. **The soft launch:** 4 weeks with friends from about 14 Dec ends about 11 Jan (`marketing.md` §4.3).
3. **Posting over 21 Dec – 3 Jan** reaches thin communities. That's judgement, not measured. Product Hunt wants a Tuesday to Thursday, and Monday 18 Jan is a US holiday (MLK Day), so the 19th is the first clean Tuesday after both the reviews and the soft launch.
4. **Plus and grandfathering:** announcing a March Plus launch on launch day meets the 30-day rule. It also gives everyone who joins in January to February the whole library for good, which is the founding story.

**The clinician and counsel are in progress** (owner "working on it", 2026-11-30).

**Fast path:** Tue 12 Jan, if the clinician is booked this week and the soft launch is cut to 3 weeks.
**Slow path (revised 2026-11-30, "As you recommend"):** if no clinician is booked by about 15 Dec, **the launch still goes on 19 Jan.** You record "fallback on" in BIZ-36: the medically modified and senior programs show as "coming soon" for new users, with the "general fitness, not medical advice" line, and come back after the review. Anyone already on one keeps it. **The launch no longer slides to February.** Counsel is a 1–2 hour flat-fee review, so it can't hold the date either.

**First dollars:** BIZ-28 can merge as soon as the LLC, Stripe and terms are done. Since the terms of sale are now reviewed before March, see §6 for when the supporter link can take money. The live link then reaches only friends until 19 Jan, which is fine. The December first-dollar target in `monetization-2026-11.md` §4.1 slips to January if the LLC slips.

---

## 6. Risks and open questions for you

**Your answers (2026-11-30), as relayed: "1 yes, 2 yes, 3 working on it, 4 softer, 5 yes, 6 no wait"** (recorded in `pitch.md` → Owner's answers):
- ☑ **The launch window:** yes. Tue 19 Jan 2027, with Platestep Plus in March 2027, announced on launch day. The exact Plus day is still to pick (O-14). *(Since decided: the public launch is Wed 17 Feb 2027 (owner, 2026-12-29) and the Plus day is Tue 30 Mar 2027 (owner, 2026-12-31).)*
- ☑ **BIZ-35 ahead of the gate:** yes. It's at **72f1**, the next build after the bug batch. Nothing blocks it.
- ◐ **The clinician and counsel:** "working on it". Since 2026-11-30 ("As you recommend") both reviews are slimmer, and neither can move 19 Jan: the clinician has a BIZ-36 fallback, and counsel is a flat-fee review. See §3.
- ☑ **"Proven programs":** softer. The promise now opens "Programs built on published research…" until the clinician's review passes. It can return after that, as its own item.
- ☑ **The email list:** yes, with **Buttondown** ("As you recommend"). It's in BIZ-16 and MKT-14. Check double opt-in and the free-tier limits when you sign up (O-9b).
- ☑ **The Phase 3 gate:** it doesn't wait for UX-83.

**Still open:**
- **BIZ-28 and the terms of sale.** The supporter link takes money ($19.99) from launch, but the terms of sale are now reviewed before March. **Recommend:** hold BIZ-28 until counsel's step (b), so the first sale also comes in February or March. The alternative is to take supporter payments on the template terms without a review.
- **"Proven".** The slimmer clinical review no longer covers it, so the softer wording stays unless you ask a reviewer about it.
- ~~the exact Plus day (O-14)~~ **decided: Tue 30 Mar 2027** (owner, 2026-12-31);
- coaching (income plan S1);
- MM's check of the bio's "free strength tracker" line (§1d).

**Risks:**
- **The migrations** (BL-88, BL-52, BL-37, BL-38) rewrite stored history. They're guarded by their migration tests and `SCHEMA_VERSION`. Export a backup before each merge.
- **The clinician's review no longer holds the date** (BIZ-36 is the fallback). Its edits become new items and need new builds. If BIZ-36 is used, a soft-launch user who leaves a medical or senior program can't pick it again until the review.
- **Usage limits:** a cut-off run loses a day. The pace above assumes 25–30 builds a week.
- **Half-updated public copy.** The public-copy gate and the new MKT-14 and BIZ-18 criteria cover the repo. The store, the posts and the bio are checked by hand on the day (§1d).
- **Stale records (flagged, not fixed here):**
  - 13 backlog items still say "shipped … awaiting merge" though they're merged: BL-82, BL-83, UX-66 to UX-73, UX-67, UX-69 and BL-87. UX-09b says "ready" but shipped in v3.599. BIZ-11 still reads `needs-owner`, though BIZ-27 and C superseded it.
  - None of these affects the loop, because none reads `ready` for unbuilt work. The builder's next record step, or a planning PR, should tidy them.
- **The longer promise:** the research-based sentence is longer than the old one. BIZ-35's PR checks the first screen at 320 and 402 px.

---

## Re-date proposal (2026-12-29)

**Why:** the owner picked "Propose new dates (Recommended)" on 2026-12-29. No tester has started, so neither the 14 Dec start (§4) nor the 21 Dec start (§2, decision 9) happened, and four weeks of testing can no longer end before Tue 19 Jan. Written by the project-manager against `release-next` at v3.965, with `Branch-1` (live) at v3.938. **Every date below is proposed, needs owner.** Nothing above this section is changed. Once the owner answers, one planning PR carries the chosen dates into `soft-launch.md`, `roadmap.md` (Phase 5), `pitch.md` (Owner's answers) and `marketing.md`.

### 1. The dated steps today, and what slipped

| Step | Date in the files | Where | Status in the files | Slipped? |
|---|---|---|---|---|
| Soft-launch invites | Wed 9 Dec | `soft-launch.md` §2 | not sent | **yes** |
| Testers install | Sat 12 – Sun 13 Dec | `soft-launch.md` §2 | not started | **yes** |
| Soft-launch start, week 1 | Mon 14 Dec, 4 weeks (§4, `soft-launch.md` title and §2); replaced by **Mon 21 Dec, 3 weeks to Sun 10 Jan** (§2, decision 9, owner 2026-12-13) | here, `soft-launch.md`, `roadmap.md` | "Planned, not started" | **yes**, both |
| Clinician's review | **Fri 8 Jan 2027** | `backlog.md` BIZ-36 status; `roadmap.md` 97y0 | booked (BIZ-36 dropped on that basis, 2026-12-22); BL-129 to BL-137 and BL-209 done | no |
| Second clinical reviewer (Prenatal, Postpartum, Hypertension, Diabetes, Obesity, Bariatric) | none | §2, decision 12 | being sought; **the seven programs are held until that reviewer signs off** (owner, 2026-12-31; BL-254) | not dated |
| Exit review | Mon 11 Jan | `soft-launch.md` §2, §4 | not reached | **yes** (no test to review) |
| Go/no-go; last stop-ship fix | Tue 12 Jan; Fri 15 Jan | `soft-launch.md` §2 | not reached | **yes** |
| Public web launch | **Tue 19 Jan 2027** | At a glance, §5; `roadmap.md` Phase 5; `pitch.md` | approved 2026-11-30 | **yes**: needs the soft launch first, and the public-copy gate isn't met (§3 below) |
| Plus on sale | **Tue 30 Mar 2027** (O-14, owner 2026-12-31), at least 30 days after it's announced on launch day | §2 O-14; `roadmap.md` 99–99b | decided | holds for the Wed 24 Feb fallback too |
| Google Play | "after the web launch", once the store-app track is ready; 12 opted-in testers for 14 days (O-16) | §2 O-16; `roadmap.md` 97r–97t; `marketing.md` §4 | not dated | not dated |
| iOS (App Store) | after Play, once the LLC exists (owner, 2026-12-31; O-17's "2028" line removed, matching "Android first, then iOS", 2026-12-23) | §2 O-17; `roadmap.md` | not dated; resolved, the lines now agree | not dated |

**Owner tasks whose dates have passed** (all still ☐ in §2; the files may lag what's actually done): O-2 the LLC (12 Dec), O-5 the bank account (12 Dec), O-9b Buttondown (about 14 Dec), O-6 Stripe (15 Dec) and O-10 the handles ("this week", 6 Dec). O-7a (about 4 Jan) and O-11 (about 8 Jan) can't hold either. *(Owner, 2026-12-31: O-9b by Fri 29 Jan, O-7a by Fri 5 Feb, O-11 by Wed 10 Feb. Whether O-2, O-5, O-6 and O-10 are done wasn't answered.)*

**A date check:** in 2027, Martin Luther King Jr. Day is **Mon 18 Jan** and Washington's Birthday (Presidents' Day) is **Mon 15 Feb**. Both are federal holidays on Mondays ([fedpayscale.org, 2027 federal holidays](https://fedpayscale.org/holidays/2027/); [fedratecalc.com](https://fedratecalc.com/federal-holidays-2027/); both follow OPM's list, [opm.gov](https://www.opm.gov/Operating_Status_Schedules/fedhol), which didn't show its 2027 table when this was written). Tue 19 Jan itself isn't a holiday, as §5 already says.

### 2. Proposed dates (all proposed, needs owner)

The rules used: about 4 weeks of testing; public steps only on a Tuesday, Wednesday or Thursday, and never on a US holiday; time after each twice-weekly release (Tuesday and Friday, `automation.md` §4b) for the 5-minute phone check on the test site before anyone relies on it; and the clinician's review stays on 8 Jan.

| Step | Proposed date | Reason |
|---|---|---|
| Release testers will install | **Tue 5 Jan** (release PR into `Branch-1`); phone check Tue 5 – Wed 6 Jan | Fri 1 Jan is New Year's Day, so this is the first normal release slot. It brings live from v3.938 up to `release-next`. |
| No release | **Fri 8 Jan** (skip it, or hold it until after the install weekend) | Testers install on 9–10 Jan, and they should get a release that has passed its phone check. |
| Invites sent | **Mon 4 Jan** | The holidays are over, and the original plan gave invites 5 days before week 1. |
| Install message and guide | **Thu 7 Jan** | Goes out after the Tue 5 Jan release passes its phone check. |
| Testers install | **Sat 9 – Sun 10 Jan** | Same weekend install as `soft-launch.md` §2. |
| Clinician's review | **Fri 8 Jan** (unchanged) | The owner set it. It blocks nothing here, since no tester is recruited for those programs (`soft-launch.md` §1). Its edits become builds for the Tue 19 Jan or Fri 22 Jan release. |
| Soft launch, weeks 1–4 | **Mon 11 Jan – Sun 7 Feb**; check-ins Sun 17, 24, 31 Jan and 7 Feb | 4 full weeks, starting on a Monday like the existing week prompts (`soft-launch.md` §3.3), with no holiday weeks. MLK Day only shortens week 2. |
| Exit review | **Mon 8 Feb** | The day after the last check-in, as in the current plan. It's private, so a Monday is fine. |
| Go/no-go | **Tue 9 Feb** | Leaves a day to fix stop-ship issues before the release cut. |
| Last stop-ship fix merged into `release-next` | **Thu 11 Feb** | Ready for the Fri 12 Feb release. |
| Launch release | **Fri 12 Feb**; phone check Sat 13 – Tue 16 Feb | It carries everything launch needs: the public-copy gate, MKT-14b's form and `about.html` made indexable. There's no Tue 16 Feb release (launch freeze). |
| Day −1 steps (domains forward, handles go public) | **Tue 16 Feb** | Not Mon 15 Feb, which is Presidents' Day. These are owner steps, not merges. |
| **Public web launch** | **Wed 17 Feb 2027** | The first Tuesday-to-Thursday day after a full phone check of the launch release. It avoids the Presidents' Day weekend and the Tuesday right after it. |
| Fallback launch day | **Wed 24 Feb** | Used if go/no-go says "fix first": the fixes go in the Fri 19 Feb release and get checked over that weekend. |
| Plus announced; earliest Plus day | Announced Wed 17 Feb, so the earliest day is **Fri 19 Mar**. ~~Suggest Tue 23 Mar for O-14~~ **Decided: Tue 30 Mar 2027** (owner, 2026-12-31) | 30 days' notice (O-14), which still holds if the launch falls back to Wed 24 Feb (23 Mar would be only 27 days after that). That keeps the owner's "March". |
| Play closed test | **Thu 18 Feb – Thu 4 Mar** at the earliest (14 days, 12 or more opted-in testers recruited in week 4) | A public test track counts as a public step (`roadmap.md` Phase 5 gate), so it starts after the web launch. This also depends on the store-app track, which this plan doesn't assess. |
| Play production listing | **No earlier than Tue 16 Mar** (Tue–Thu; confirmed by the owner, 2026-12-31) | Allows for Google's review of production access after the 14 days. That review time is unverified. Play's fold-state rule applies from April 2027 (UX-85, slot 86a), so UX-85 should be merged before this. |
| iOS | **Not dated** (owner, 2026-12-31: after Play, once the LLC exists) | It waits for the LLC, a D-U-N-S number (O-15) and the Apple organisation account. Re-date it once Play is live. |
| O-9b Buttondown endpoint | **by Fri 29 Jan** (confirmed, owner 2026-12-31) | MKT-14b needs time to build and merge before the Fri 12 Feb release. |
| O-7a counsel's read (privacy page, "What's free") | **by Fri 5 Feb** (confirmed, owner 2026-12-31) | BIZ-16 and BIZ-18 must merge into `release-next` by Thu 11 Feb. |
| O-11 trademark knockout re-run; intent-to-use decision | knockout in the week of **Mon 8 Feb**; decide by **Wed 10 Feb** (confirmed, owner 2026-12-31) | "The week before launch", as O-11 already says. |

**The 3-week alternative** (the owner's 2026-12-13 length): weeks Mon 11 – Sun 31 Jan, exit review Mon 1 Feb, go/no-go Tue 2 Feb, launch release Fri 5 Feb, **public launch Wed 10 Feb**. It's one week sooner, with one fewer Sunday of feedback. The 4-week plan is recommended, because the first week starts right after the holidays and week 4's stranger test and backup check need a quiet week.

### 3. What blocks the 17 Feb date, as the files stand

- *(Answered 2026-12-29 and 2026-12-31: BIZ-18 ships before launch, and the "What's free" text is final.)* **BIZ-18 now waits for Platestep Plus** (owner 2026-12-24, `backlog.md` BIZ-18), but the public-copy gate (`roadmap.md` Phase 5, item 2) allows no public step until BIZ-18 is merged. BIZ-29 is built (v3.906) and stays inert until the key is pasted, and BIZ-34 and BIZ-33 wait for 2027-02-01. A February web launch needs either the reworked "What's free" text frozen and BIZ-18 merged by Thu 11 Feb, or a changed gate.
- **MKT-14b** needs the Buttondown endpoint (O-9b).
- **BIZ-16's wording** waits for the owner and counsel (O-7a).
- **The second clinical reviewer** isn't booked. *Answered 2026-12-31:* the seven programs don't launch on the first review alone. They're held as "coming soon" for new users, and anyone already on one keeps it, built as **BL-254** before the Fri 12 Feb freeze.

### 4. Decisions only the owner can make

1. **The soft-launch length:** 4 weeks (Mon 11 Jan – Sun 7 Feb; recommended) or 3 weeks (to Sun 31 Jan, as decided on 2026-12-13).
2. **The public web launch:** Wed 17 Feb (recommended; Wed 10 Feb on the 3-week plan), replacing Tue 19 Jan. Fallback Wed 24 Feb.
3. **The release calendar around the test:** Tue 5 Jan as the release testers install, with no Fri 8 Jan release; and a launch freeze from the Fri 12 Feb release to launch day.
4. **BIZ-18 and the gate:** does "waits for Plus" mean BIZ-18 ships once the reworked "What's free" is final and Plus is built (as v3.906 is), so the web launch can be in February? Or does the web launch move to after Plus goes on sale in March?
5. **The Plus day (O-14):** Tue 23 Mar suggested; the earliest is Fri 19 Mar, if it's announced on 17 Feb. **Decided 2026-12-31: Tue 30 Mar 2027** (see the answers below).
6. **The second clinical reviewer:** do Prenatal, Postpartum, Hypertension, Diabetes, Obesity and the two Bariatric programs launch on the 8 Jan review alone, or wait for the second reviewer? Waiting would need a held-back state like BIZ-36, which was dropped. **Decided 2026-12-31: they wait for the second reviewer,** held as "coming soon" for new users (BL-254).
7. **Play and iOS:** confirm Play's production target as no earlier than Tue 16 Mar (it depends on the store-app track). Decide which iOS line stands: O-17's "2028", or "after Play, once the LLC exists" (2026-12-23). **Decided 2026-12-31:** Play no earlier than Tue 16 Mar; iOS after Play, once the LLC exists, undated; the "2028" line is removed.
8. **The owner's task dates:** confirm the new by-dates for O-9b (Fri 29 Jan), O-7a (Fri 5 Feb) and O-11 (Wed 10 Feb), and mark any of O-2, O-5, O-6 and O-10 that are already done. **Decided 2026-12-31:** the three by-dates are confirmed. O-2, O-5, O-6 and O-10 weren't answered.

### Owner's answers (2026-12-29)
- **Soft-launch length:** "4 weeks (Recommended)". Mon 11 Jan – Sun 7 Feb 2027, exit review Mon 8 Feb, go/no-go Tue 9 Feb, public web launch **Wed 17 Feb 2027** (fallback Wed 24 Feb). These dates are now decided, not proposed.
- **BIZ-18 and the public-copy gate:** "Ship it before launch (Recommended)". BIZ-18 ships once the reworked "What's free" wording is final (Plus is already built), so a February launch is possible.
- **Release calendar:** "Yes (Recommended)". Tue 5 Jan is the release testers install, there's no Fri 8 Jan release, and a launch freeze runs from Fri 12 Feb to launch day.
- **Still open:** decisions 5–8 above (the Plus day, the clinical programs and the second reviewer, Play and iOS, and the O-task by-dates). A follow-up planning PR carries the decided dates into `soft-launch.md`, `roadmap.md`, `pitch.md` and `marketing.md`. *(Answered 2026-12-31, below.)*

### Owner's answers (2026-12-31)
Recorded in `pitch.md` → Owner's answers, 2026-12-31.
- **Decision 5, the Plus day (O-14):** **Tue 30 Mar 2027**, not the Tue 23 Mar suggested. Why: 30 days' notice still holds if the launch falls back to Wed 24 Feb (Tue 23 Mar would be only 27 days after that).
- **Decision 6, the second clinical reviewer:** seven programs are held until a second clinical reviewer signs off: Prenatal, Postpartum, Hypertension, Diabetes, Obesity and the two Bariatric programs. New users see them as "coming soon", and anyone already on one keeps it. The held-back state is **BL-254** (`roadmap.md` 97z10a), merged before the Fri 12 Feb freeze.
- **Decision 7, Play and iOS:** Google Play production no earlier than **Tue 16 Mar**. iOS comes after Play, once the LLC exists, and is undated. O-17's "2028" line is removed, so the two lines no longer disagree.
- **Decision 8, the owner's task dates:** confirmed, O-9b **Fri 29 Jan**, O-7a **Fri 5 Feb**, O-11 **Wed 10 Feb**.
- **Also decided the same day:** free once Plus starts are Strength & Size, Bodyweight, Mobility & Flexibility, every Medically Modified program and Senior Strength & Balance, and the other 21 programs are in Plus. Plus v1 is the program library alone; coaching notes and other extras come later and aren't promised for Plus day. The "What's free" text is final (`launch-copy/whats-free.md`).
- **Not answered, left as they are:** whether O-2, O-5, O-6 and O-10 (the LLC, the bank account, Stripe and the handles) are done; they stay ☐ in §2.
