# Roadmap

The app shows **Liftnext** as its display name (`APP_NAME`, v3.515). The public name is **open**: the owner decides, with `planning/naming.md` as input. This file says "the app's name" wherever the answer matters.

## Unified build sequence (agent summit, revised by the pre-D1 alignment round, 2026-11-07)

This is the one order every build run follows. It supersedes the "Requested build order" under Business priorities below, and the order sections in `design-vision.md` §7, `marketing.md` §6 and `program-audit.md` §6.
- The summit's reasons are in `planning/summit.md` §2 (R1–R11).
- The alignment round's changes, and why, are in `planning/alignment/consensus.md` (d).

**Ground rules:**
- One item is one version, and one PR is open at a time (`automation.md` §1).
- A run takes the first slot, in this order, whose item is `ready` and not `done` (`automation.md` §4 step 5).
- Slots marked **†** are `needs-owner`. The loop skips them until the owner approves, then builds them in the slot where they sit. That's why approved safety and program items sit early.
- The pace equals the owner's merge rate. There are **69 ready builds**. At one merge a day (an assumption, not a promise), that's about ten weeks.
- **Spec refresh (2026-11-08):** net +3 to that count (BL-01 done; BL-36, UX-02, BL-65 and BL-66 ready). Slots 2–16 were re-specified against v3.518 in `backlog.md`. The owner's third-round answers (D3, D5, D6, D8, 2026-11-08) are applied in the bullet "Third round applied" below.
- **Spec refresh 2 (2026-11-09):** slots 8a–8c and 11–30 were re-specified against v3.527 in `backlog.md`. No slot moved. Net **−1 ready**: BL-24 (slot 22) became `needs-owner` (its 10 lb floor contradicts its own criterion 2). MKT-03 (slot 17) stays ready with a non-blocking owner option.
- **Spec refresh 3 (2026-11-09):** slots 31–62 were re-specified against v3.528 in `backlog.md`. No slot moved. Net **−1 ready**: BL-43 (slot 38a) became `needs-owner` (its 400 m rule reads per-rep times the app never stores; recommendation: progress on completed reps). UX-12, UX-14, UX-10 and UX-11 are narrowed to extend what already exists (History calendar, the v3.499 open-screen pane, the exercise-sheet e1RM line, the Monday recap line). Phase 2's WebKit pass waits on a WebKit binary and a harness option that don't exist yet (owner question in the PR).
- **Audit fold-in (2026-11-08):** the exercise-auditor's 18 items (PR #68) are slotted below, with no existing slot renumbered or moved. Net **+11 ready** (BL-43, BL-48, BL-53, BL-54, BL-55, BL-57, BL-58, BL-60, BL-62, BL-63, BL-64), so there are now **83 ready builds**. Seven more are † (BL-46, BL-47, BL-51, BL-52, BL-56, BL-59, BL-61). Specs are in `backlog.md` → "Added from the exercise-consistency audit".
  - **Date risk:** 24 ready builds now sit before MKT-06a (slot 19), counting slot 8 as ready per the backlog. To merge it by **30 November** takes about 1.1 merges a day from 8 November; at one a day it lands around 3 December. Summit R5 says nothing else moves if it slips. The owner can accept that, or move BL-55 and BL-63 (13c, 13d) to just after slot 19.
  - **Accepted (owner, 2026-11-08):** MKT-06a landing **around 3 December** is fine. Nothing is re-ordered for it: BL-55 and BL-63 stay at 13c and 13d. The 30 November date stays as the stretch target, and MKT-06's Priorities row still runs 1 December to 15 January, so a 3 December merge loses only the first two days of the window.
- **Third round applied (2026-11-08, "1-6 yes, clinician"; `pitch.md` → "Owner's answers", third round):**
  - **D3:** BL-33 (slot 57) and BL-31 (slot 58) are ready. BL-34 (slot 81) is ready, re-scoped to RPE-mode load targets only, so PR history and e1RM charts don't move. BL-32 (slot 82) is ready as a one-tap "make today easier", never automatic. BL-30 is parked (owner no).
  - **D5:** BL-28 (slot 76) is ready. BL-27 (slot 83) is ready after BL-17, and no sooner than 21 days after BL-17's merge (three weeks of its data).
  - **D6:** BL-29 (slot 77) is ready, as a separate "Imported" archive that feeds PRs and e1RM. MKT-12 is now one build, a dated and sourced `compare.html` (slot 97, after BL-29 and MKT-14). The owner may send a Strong or Hevy export to test against.
  - **D8 and D9 (a)–(e):** Phase 5's builds now have numbered slots (89–98). BIZ-15, BIZ-16, MKT-14, BIZ-18 and BIZ-08 are ready **behind the Phase 3 gate**; BIZ-15's copy review is done by a paid clinician (D9(e)), outside the loop, before any listing. BIZ-12, MKT-13, BIZ-20, BIZ-21 and BIZ-22 are decisions with no code; they're marked `answered` and recorded in `business.md` §3.4–3.6 and §6 and `marketing.md` §4.3–4.4.
  - **D10:** approved: paper-lookup now, Playwright WebKit and axe-core before Phase 2, the `Skill` tool kept for its three agents, and `Edit` for the market-researcher and exercise-auditor. Noted only: the owner changes the `.claude/` files himself. Until he does, the slot-37 and slot-78 citation checks and the slot-39 WebKit check still wait on the tools being present.
  - **Count:** net **+7 ready** in Phases 2–4 (slots 57, 58, 76, 77, 81, 82, 83) on top of the 83 above, plus 6 Phase 5 builds that are ready but gated.
- **Second-round approvals applied (2026-11-08, from the owner's 2026-11-07 "1-13 yes"):** D4's BL-37 and BL-38 (slots 74–75, after BL-52, still in the Phase 3 gate), BL-39 and BL-40 (slots 84–85), and D2's UX-16 (slot 62) and UX-17 (slot 86, with its two-week and on-device conditions) are now ready. Slot 8's stale † is cleared (BL-35 is ready, option (b)). Net **+7 ready** more.
- **Program extensions written (2026-11-09):** the slot-88 placeholder is now 88a–88d (BL-41, BL-42, BL-44 and BL-45; specs in `backlog.md`). Net **+1 ready** (BL-44) and **3 more †** (BL-41, BL-42, BL-45), each with one owner question. No other slot moved.
- **Owner answers on PR #99 (2026-11-09, "pull the PR fix forward, 41a, 42a, 45a"):** BL-41, BL-42 and BL-45 are ready after Phase 3, so the † marks on 88a, 88b and 88d are cleared. BL-42's 0-rep fix is a new item, **BL-77**, at slot 9c. Net **+4 ready**, and no slot moved.

- **Bring your own routine (2026-11-30, against v3.701; owner: "Go with your recommendations"):** thirteen new items, with specs in `backlog.md` → "Bring your own routine". The design-engineer's renders are named there. No existing slot moved.
  - **The bug batch:** BL-87 to BL-92 go in at **72a–72f**, numbered so they come before BL-52 (73a, held until about 1 December). The build order then takes them right after UX-61 (v3.701).
    - BL-88: owner picked (a) on 2026-11-30. It is a stored-data change, so it waits for the owner's confirmation in the builder session.
    - BL-89 is a **stored-data change** and waits for the owner's confirmation in the builder session.
  - **The features:** BL-96, BL-97, BL-98, UX-74 and BL-93 go in at **75a–75e**, after BL-37 and BL-38.
    - BL-96 comes after BL-52, because it reads keys through `exKeyForLocation`, which BL-52 changes.
    - BL-97, BL-98 and UX-74: owner picked all recommended on 2026-11-30.
  - **Parked:** BL-94 and BL-95.
  - **Count:** net **+7 ready** (BL-87, BL-89 after BL-88, BL-90, BL-91, BL-92, BL-96, BL-93 after UX-74), **4 †** (BL-88, BL-97, BL-98, UX-74), and 2 parked.

- **Foldables (2026-11-30; business-manager against v3.701, build-automator review against v3.703):** 18 items and TOOL-03, with specs in `backlog.md` → "Design (UX): foldables".
  - **Now, at 72g–72q,** after the routine bug batch and before BL-52. They were written for 61a–61k, which would have put them ahead of the bug batch the owner had already approved. The reasons are in the note at 72g.
  - **Later, at 86a–86g,** after the launch gate. UX-85 to UX-89 are `ready (after BL-38)`, so the loop can't take them early.
  - **Renumbered:** the foldables' UX-74 (the Screen readout) is now **UX-92**, because the routine builder at 75d already had UX-74.
  - **Count:** **6 ready** (UX-92 now; UX-75, UX-76 and UX-77 after TOOL-03; UX-78 and UX-81 after UX-75), **1 ready on a chain** (UX-80, after UX-79), **5 later and ready after BL-38** (UX-85 to UX-89), **5 †** (UX-79 through UX-82, UX-82, UX-84, UX-90 and UX-91), and UX-83 waiting on the device.
  - **After the owner's answers (2026-11-30):** **10 ready on a chain** (UX-92 now; UX-75, UX-76, UX-77 and UX-84 after TOOL-03; UX-78 and UX-81 after UX-75; UX-82 after UX-77; UX-79 after UX-82; UX-80 after UX-79), **5 later** (UX-85 to UX-89, after BL-38), **2 not ready** (UX-90, render first; UX-91, revisit), and UX-83 waiting on the device. No dagger is left in 72g–72q.

- **Workouts in rounds (2026-11-30, against v3.709; owner: "Go with your recommendations" to all six picks):** nine items and one parked, with specs in `backlog.md` → "Workouts in rounds". No existing slot moved.
  - **The quick fixes** BL-99, BL-100 and UX-93 go in at **72f2–72f4**, right after BIZ-35 (72f1), ahead of the foldables (72g–72q) and the routine features (75a–75e).
  - **The rounds system** BL-101, UX-94, UX-95 and BL-102, then the content BL-103 to BL-106, go in at **75f–75m**, after BL-93 and before BL-28. They're inside Phase 3's numbering, so the launch gate includes them.
  - **Stored data:** none. **Clinician review:** BL-104 and BL-106 change medically modified and senior days, so they merge before the clinician's review.
  - **Count:** net **+9 ready** (each on a chain; none needs the owner), and UX-96 parked.

- **Pre-launch fixes (2026-12-06, against v3.729; owner "All recommended" to every recommendation; specs in `backlog.md` → "Pre-launch fixes, home programs and the testers' findings"):** 21 items. No existing slot moved.
  - **Section A, urgent, at 75a1–75a7,** in front of BL-97 (75b), the next build; UX-99 and UX-100 are critical. Then the home quick fixes (75a8–75a11), the no-RPE reps rule (75a12) and the drop cue (75a13).
  - **BL-116** at 80c15a (after BL-86). **BL-118 and BL-119** (the Bodyweight rebuild, the one stored-data change) at 88c1–88c2, after BL-44 and before Phase 5. **The testers' lower-priority findings** at 97a–97e.
  - **Count:** net **+21 ready** (13 now; BL-112 after BL-111; BL-116 after BL-86; BL-118 after BL-44; BL-119 after BL-118 and the owner's builder-session confirmation; 5 after the launch builds).
  - **Timing:** 13 builds sit ahead of BL-97 now. At the recent pace (about 8 a day while usage lasts and merges are same-day) that's about two days. The rebuild sits behind the rest of Phase 3, so the soft launch's first weeks run on today's Bodyweight with the quick fixes. Pulling BL-44, BL-118 and BL-119 forward to 75a14–75a16 is the owner's call (not re-decided here).

- **Clinical fixes and your own routine, part 2 (2026-12-13, against v3.798):** 23 items at 97k1–97k23, ahead of the share-card picker.
  - **Clinical:** BL-129 to BL-137 (owner "Fix first, then send", wording approved).
  - **Routine:** BL-138 to BL-145, UX-116 to UX-121.
  - **Stored data, confirmed in the builder session:** BL-134, BL-138, BL-139.
  - **Count:** net **+23 ready**.

- **Hybrid Movement (2026-12-13, against v3.798):** 8 items at 97k24–97k31, after the routine and ahead of the share-card picker. BL-146 to BL-153: kettlebell sizes, 17 library entries, the program (free), the Jefferson Curl swap, 1 to 7 days, kit swaps, the quick-start answer, then the owned-bells setting (stored data, confirmed in the builder session). Count: net **+8 ready**.

- **UX-123 (2026-12-14, against v3.803):** grocery checks and the supplement frequency picker in ink, at 97k0 (after MKT-24). Owner yes. Count: net **+1 ready**.

- **Small safety fixes (2026-12-13, against v3.799):** BL-154 to BL-156 at 97k32–97k34: the Handstand Hold wrist flag, no ladder-up in deload weeks, Plyo Push-up as a throw. Count: net **+3 ready**.
- **Kettlebell gaps (2026-12-21, owner "Go ahead with the four small gaps", relayed by the coordinator):** BL-158 to BL-161 at 97k35–97k38: owned bells in the set sheet, deload and drop sets; clinical wording for bells; a kettlebell technique card; remembering the quick-start place (stored data, the owner's own "Go" in the builder session). Count: net **+3 ready, +1 needs-owner**.

- **Share cards and Settings (2026-12-13, against v3.797; specs in `backlog.md` → "Share cards to pick from, and Settings without blue"):** 10 items at 97h–97q.
  - **Ready:** UX-113, UX-114, UX-115 and MKT-24.
  - **Ready (owner "Go on the picker", 2026-12-13):** MKT-25 to MKT-30, the picker and its five styles.
  - **Count:** net **+10 ready**.

- **The warm-up leads the cover (2026-12-08, against v3.790; owner "Go with your recommendations"; specs in `backlog.md` → "The warm-up leads the cover"):** 4 items, the next builds.
  - BL-127 at 75a20, UX-108 at 75a21 and UX-109 at 75a22, after BL-117 (75a13). Every item ahead of them is built.
  - UX-110 (the Duo's two pages scroll independently) at 75a23. It was the owner's report the same day.
  - UX-112 (the rest band reads as a timer) at 75a24, `needs-owner` until he picks option A, B or C (the owner's screenshots, 2026-12-08). UX-111 (no "Target" label on the rest screen), the builder's item, is the same screen's other fix.
  - UX-108 supersedes UX-62's C+ and UX-102's label.
  - **Count:** net **+4 ready**. None is a stored-data change.

- **Category audit (2026-12-07, against v3.781; specs in `backlog.md` → "Category audit and 7-day Bodyweight"):** 7 items. No existing slot moved.
  - **Ready:** BL-121 (region overrides, safety) at 97f and UX-107 (Learn's label) at 97g. The auditor asked for BL-121 to go first among these. Pulling it ahead of the launch builds is the owner's call (not re-decided here).
  - **Needs the owner:** BL-122, BL-123, BL-124 and BL-125 (read-time muscle-group totals, BL-125 also re-opens BL-59), and BL-126 (stored data, schema 17).
  - **Folded:** the `HOME_POOL_EXTRAS` additions into BL-126.
  - **Count:** net **+2 ready**, 5 needs-owner.

## Next batch (pre-tester, 2026-12-30)

Project manager, against release-next v3.979. The owner's "Plan the next batch" (2026-12-30). Live is v3.966, release 3 (v3.967–v3.979) ships Fri 1 Jan, and the release testers install is **Tue 5 Jan**. Invites go out Mon 4 Jan, testers install Sat 9 – Sun 10 Jan, and the soft launch runs Mon 11 Jan – Sun 7 Feb (`launch-checklist.md`, owner's answers 2026-12-29).

The builder's ready queue was empty. These are the next builds, in this order, at slots **97z1–97z7** (after 97z, before the gated 99). They're one PR each, stacked (`automation.md` §4a). Specs are in `backlog.md` → "Next batch: before the tester release". None needs the owner: there's no medical or legal claim, no money, nothing outside the app, and no open product choice.

| Order | Slot | ID | What a tester sees | Priority | Stored data |
|---|---|---|---|---|---|
| 1 | 97z1 | **BL-225** | A new iPhone Home Screen icon's first screen offers "Bring your log from Safari", one tap to the existing import | P1, for the install weekend | none |
| 2 | 97z2 | **BL-226** | The install hint and the backup reminders on Today have an Export now button | P1, for the install weekend | none |
| 3 | 97z3 | **UX-147** | App Health Check has an "Opened as" row (Home Screen app, or a browser tab with a separate log) | P1, for the first reports | none |
| 4 | 97z4 | **BL-229** | Copy report also carries the Storage and Backup rows | P2 | none |
| 5 | 97z5 | **BL-228** | App Health Check lists the last few errors on this device, with no personal text, and Copy report includes them | P2 | yes: device-only `diag:errors`, outside backups; Undo-safe yes |
| 6 | 97z6 | **BL-227** | App Health Check says when the app last updated, and from which version | P2 | yes: device-only `diag:last-version` and `diag:last-update`; Undo-safe yes |
| 7 | 97z7 | **BL-212** | A damaged profile list offers the profiles still on the device, in place of an empty app | P3 (promoted from needs-owner under §4a) | yes: rewrites the root list and keeps the damaged copy; Undo-safe yes |

- **Timing.** Items 1–3 are the ones worth having in the Tue 5 Jan release. Anything not merged by then goes in the first release during the test. There's no Fri 8 Jan release.
- **Not picked:**
  - tester-intake option B, because support@ isn't working yet (O-9);
  - ENG-5 and ENG-9 to ENG-16, which the owner didn't pick (2026-12-22);
  - BL-211, a settled rule;
  - UX-141c, which needs a render;
  - BL-192b and BL-195b, which need the auditor's wording;
  - BL-168, owner "Later";
  - UX-138d, Duo only.

## Post-tester batch and the tester lane (2026-12-31)

Project manager, against release-next v3.997. The owner asked for two things together ("Both"): plan the batch after the Tue 5 Jan tester release, and build in a way to fold tester feedback in once testers start.

**The dates, all fixed by the owner:**
- release 3 on Fri 1 Jan, and the tester release (release 4) on Tue 5 Jan;
- testers install Sat 9 – Sun 10 Jan;
- the soft launch runs Mon 11 Jan – Sun 7 Feb, with the exit review on Mon 8 Feb and go or no-go on Tue 9 Feb;
- the freeze runs from the Fri 12 Feb release;
- the public web launch is **Wed 17 Feb 2027**, with Wed 24 Feb as the fallback;
- bundles go out Tuesday and Friday at most, with no Fri 8 Jan release;
- native apps come no sooner than 2027-02-01.

**The aim is launch readiness:** reliability, the first run, and what testers meet in week 1. The yardsticks are the soft launch's stop-ship list and its ready-when counts (`soft-launch.md` §4). Specs are in `backlog.md` → "Post-tester batch: launch readiness". The tester lane's process is in `tester-intake.md` §5.

| Order | Slot | ID | What a tester sees | Priority | Stored data | Aim for |
|---|---|---|---|---|---|---|
| — | 97zA… | **tester S1 (not hotfixed) and S2 cards** | as reported | above the batch | per card | the next bundle |
| 1 | 97z8 | **ENG-23** | nothing (the robot walk-through takes the quick-start path and pins its tap count) | P1 | none (test only) | before Tue 12 Jan |
| 2 | 97z9 | **BL-245** | a restore that fails part-way leaves the log as it was | P1 | **yes**, only on failure, values that were there (§4a); Undo-safe yes | Tue 12 Jan |
| 3 | 97z10 | **BL-246** | the restore question says how many sessions on this device are newer than the file | P1 | none | Tue 12 Jan |
| 3a | 97z10a | **BL-254** | seven clinical programs show "coming soon" to new users; anyone already on one keeps it (owner, 2026-12-31) | P1 (a launch build) | none (reads the saved style; Undo-safe yes) | Tue 19 Jan bundle; no later than Fri 22 Jan |
| — | 97zB… | **tester S3 cards** (and S4 one-liners) | as reported | after the batch's P1 cards | per card | within two bundles |
| 4 | 97z11 | **BL-247** | the copied report has a "Use so far" line (first set, sessions, last backup; no program name) | P2 | none | Fri 15 Jan, before the Sun 17 Jan check-in |
| 5 | 97z12 | **BL-248** | the install hint says why: Safari can clear a website's saved data | P2 | none | Fri 15 Jan |
| 6 | 97z13 | **UX-149** | the first-steps card asks for a first backup once a set is logged | P2 | none | Tue 19 Jan |
| 7 | 97z14 | **BL-249** | on an iPhone, interval and rest-alert notes say the silent switch mutes tones | P3 | none | Tue 19 Jan |
| — | 97z15 | **BL-250** | Email this report | P2 | none | **blocked** on O-9 |
| — | 97z16 | **BL-230** | the v18 copy edge cases | low | yes (a marker), Undo-safe no | **needs-owner**; after Jan 5 |
| — | 97z17 | **BL-251** | Coach reads more frames from a longer clip | — | none | **needs-owner** |

- **The tester lane** (`tester-intake.md` §5):
  - triage on Sunday and Wednesday evenings, one step ahead of the Tuesday and Friday bundles;
  - an S1 is a hotfix candidate that needs the owner's own yes; S2 goes in the next bundle, S3 within two;
  - from Mon 11 Jan to Thu 11 Feb, nothing new is planned outside the lane, this batch and the launch builds, and at least half of every bundle goes to tester cards when any are ready;
  - the last regular triage is Sun 7 Feb, only stop-ship work comes after the exit review, and the last merge for the launch release is Thu 11 Feb.
- **The launch builds stay first when they're unblocked.** BIZ-16, MKT-14 and BIZ-18 keep their Phase 5 slots (90–92), which come before 97 in this sequence, and must merge by Thu 11 Feb. BIZ-18's "What's free" wording is final (owner, 2026-12-31; decision 6 below), so it waits only for counsel's read (O-7a, by Fri 5 Feb). **BL-254** (97z10a), the held clinical programs, is a launch build too, and merges in time for the Tue 19 Jan bundle.
- **Watch: 99a after Feb 1.** BIZ-34 (99a) becomes buildable on 2027-02-01. It ships inert (`PLUS_LAUNCH_DATE` stays null), so a bundle in the soft launch's last week can carry it without changing what testers see. If the owner would rather keep the last two bundles to fixes, he says "hold 99a until after launch".
- **Not picked:**
  - a pre-migration copy kept on the device, since it doubles storage on a full phone and no migration is planned before launch;
  - telemetry of any kind;
  - the items the pre-tester batch left out, for the same reasons.

**Owner decisions this plan needs**, each with a recommendation:
1. **BL-230, who wins at the shared place after a goal change:** (a) the focus row or (b) the added row? **Recommend (b),** which keeps BL-224's main case. The other three cases are fixed exactly by the `copiedFrom` marker.
2. **BL-251, Coach frame count scaled to clip length** (up to 16 frames, more API cost per review on the user's own key)? **Recommend no** during the soft launch. Revisit if testers report missed reps.
3. **Hotfixes on a tester's device:** does §4b's "a device the owner uses" also cover a tester's device during the soft launch? **Recommend yes** for data at risk and logging broken. For "unusable", only when two or more testers' devices of a kind are affected.
4. **The tester lane's capacity rule:** no new planned cards from Mon 11 Jan to Thu 11 Feb outside the lane, this batch and the launch builds, and tester cards take at least half of each bundle when ready? **Recommend yes.**
5. **Triage days:** Sunday and Wednesday evenings, one PR each? **Recommend yes.** Sunday is already the habit (`soft-launch.md` §2.3).
6. ~~The "What's free" wording: fix a date for the final text (recommended by Fri 29 Jan).~~ **Decided (owner, 2026-12-31):** the text is final now, as it stands in `launch-copy/whats-free.md`. Counsel's read (O-7a) is due by Fri 5 Feb, and BIZ-18 merges by Thu 11 Feb. Plus v1 is the program library alone; coaching notes and other extras come later and aren't promised for Plus day.
7. **Decided (owner, 2026-12-31)**, the open items from `launch-checklist.md` (re-date §4, decisions 5–8), recorded in `pitch.md` → Owner's answers:
   - the Plus day (O-14): **Tue 30 Mar 2027**, not the Tue 23 Mar that was suggested, so 30 days' notice still holds if the launch falls back to Wed 24 Feb (23 Mar would be only 27 days after that);
   - Google Play production no earlier than **Tue 16 Mar**; iOS comes after Play, once the LLC exists, and is undated (O-17's "2028" line is removed);
   - the O-task by-dates: **O-9b Fri 29 Jan, O-7a Fri 5 Feb, O-11 Wed 10 Feb**, confirmed;
   - the clinical programs: Prenatal, Postpartum, Hypertension, Diabetes, Obesity and the two Bariatric programs are **held until a second clinical reviewer signs off**. New users see them as "coming soon", and anyone already on one keeps it. Built as **BL-254** (97z10a) before the Fri 12 Feb freeze.
   - **Not answered, left as they are:** whether O-2, O-5, O-6 and O-10 (the LLC, the bank account, Stripe and the handles) are done; and decisions 1, 3, 4 and 5 above (BL-230's "who wins", hotfixes on testers' phones, and the tester lane's cadence and capacity).
8. **BL-182** (Depth Jumps' landing drill) still waits on the owner, unchanged.
9. **Two options inside ready cards, neither built:** UX-149 could replace the meal row instead of adding a backup row (**recommend keeping the meal row**); BL-249 could make tones sound on silent (`audioSession` playback, which can stop the user's music; **recommend not before launch**).

**Before slot 1** (see `consensus.md` (f)):
- The owner's actions:
  - branch protection and deny rules;
  - a dedicated builder checkout;
  - the agent file aligned with `automation.md`;
  - decisions 1–7.
- The build-automator's `automation.md` fixes:
  - step 11 stages the item's `Files:`;
  - the merged-PR skip;
  - the step-1 guard;
  - the impeccable fallback.
- `planning/` and `.claude/agents/` are merged into `Branch-1` (D1).

**Outside the loop** (tooling or docs only: no `index.html` or `sw.js` change, no version bump, so no collision with the open auto-PR):
- **TOOL-01, the visual harness.** Built by the design-engineer and merged by the owner **before slot 11**. **Done** (`tools/visual/` is on `Branch-1`).
- **The mock-up re-renders** (summit R1, design-engineer B4), before slot 39.
- **DOC-01:** PRODUCT.md takes the chosen name, once the owner decides it.
- **BL-67:** a test-only guard that no exercise substitute crosses the jump category (PR #63 flag; added 2026-11-08). Any planning or tooling PR may carry it. **Done 2026-12-08** (test only).

### Phase 0: Safety (9 builds, plus 2 if D4 is approved, plus 1 if approved)
1. BL-01: program gate on goal volume and block accumulation. The allowlist is named, and the test covers every other built-in program and variant. **Done (v3.518, PR #63).**
2. BL-02: RPE caps on clinical programs; RPE mode off for technique lifts; **the clinical load gate (SAF-8)**
   - 2a. **BL-68: backups leave out saved API keys** (owner, 2026-11-08)
   - 2b. **BL-69: clinical RPE-mode loads rise at most one smallest step per session** (owner "rpe c", 2026-11-08; PR #72 follow-up)
3. BL-03: per-exercise region override
   - 3a. **BL-70: region fixes after BL-03:** wider Sled Push and Wall Balls, Sled Pull plus 5 carries and hangs, relief-aware cautions, heel drop as Ankle/Foot relief (owner 2026-11-08, auditor recommendation; before BL-04)
4. BL-04: exercise-specific substitutes
   - 4a. **BL-71:** carry swaps by resting area: vest or backpack walk for grip, elbow and shoulder; Bird Dog for the lower back *(BL-04 follow-up; owner chose (a), 2026-11-08)*
   - 4b. **BL-75:** no carry swap for a resting shoulder (BL-71 follow-up; owner left it to the builder, 2026-11-08)
5. **BL-05 + BL-06, one version:** the safety cues, including the Depth Jump **Drop Landing rule**, across all 20 occurrences (counted at v3.518)
6. **BL-05b:** the Neck Bridges cue says coach-only, otherwise isometrics (all 6 occurrences)
   - 6a0. **BL-76:** rep targets survive a per-limb or bracketed note (the parser fix before BL-62; owner 2026-11-09)
   - 6a. **BL-62:** clinical dose and position wording: per-leg Achilles and ACL doses, side-lying breathing in pregnancy, Sandbag Lunges per leg *(audit fold-in, 2026-11-08)*
   - 6b. **BL-64:** cue contradictions: Chair Pose knees, Good Morning, Front Lever, Hammer Curl, Hanging Leg Raise *(audit fold-in)*
   - 6c. **BL-61:** plyometric prescriptions match their cues: Jump Squat 6-8, Single-Leg Bound per leg *(audit fold-in; owner yes 2026-11-08)*
7. BL-13: the cycle card stops prescribing phase-based training
8. BL-35: replace Neck Bridges with a 4-way neck isometric (D4 approved; archive method settled 2026-11-08: option (b), move nothing, fresh history for the isometric)
   - 8a. **BL-72:** stable history keys for custom, body-goal and bonus exercises, with a migration (`SCHEMA_VERSION` 9). It must ship before any built-in exercise is added to a day *(owner yes 2026-11-08, "1 yes")*
   - 8b. **BL-73:** a stored substitute only applies if it's listed for that exercise *(owner yes 2026-11-08)*
   - 8c. **BL-74:** history keys follow the authored position, so removed or reordered exercises and trimmed warm-ups stop shifting history *(owner (a) 2026-11-08; after BL-72; found while specifying BL-72)*
9. BL-36: Drop Landing as a loggable drill on the ACL-risk watersports days (D4 approved 2026-11-07; ready after BL-72)

### Phase 1: Engine truth, foundation, the Year in Lifting lane, and the food lane (33 builds, plus 7 if approved)
- **History truth, first** *(audit fold-in, 2026-11-08)*:
  - 9a. **BL-51:** new log entries record the exercise name; suggestions ignore another exercise's entries. This fixes wrong-weight suggestions across lifts, and must ship before BL-08 *(needs-owner: adds a stored field)*
  - 9b. **BL-53:** medical history reaches History, PRs and volume; the watersports fallback key
  - 9c. **BL-77:** a set logged with 0 reps is a miss, not a made lift: no false PRs or best lifts *(owner yes 2026-11-09, pulled forward from BL-42)*
10. BL-08: all-set double progression (inherits the clinical load rule)
11. UX-01: design tokens as aliases (no visual change). After TOOL-01; the baseline is the parent commit.
12. **UX-01b:** `dayInk(id)`, the one day-to-ink rule (no visual change)
13. BL-07: the performance goal no longer cuts strength-tier work
13a. **BL-65:** the coach's volume line matches the program gate *(PR #63 flag; added 2026-11-08)*
13b. **BL-66:** the phase tag drops "Accumulation" where no block sets are added *(PR #63 flag; added 2026-11-08)*
13c. **BL-55:** cardio rows ask for a distance only when distance is the measure, and it never blocks a finished set *(audit fold-in)*
13d. **BL-63:** the time shown on Today counts the work, not just the rest *(audit fold-in)*
14. MKT-02: no body data on share cards *(Year in Lifting lane)*
15. MKT-09: the rename, **only if the owner picks a name other than Liftnext** *(lane)*. **Done (v3.517, Platestep).** The loop skips it.
16. UX-02: the Archivo display face (D2 approved 2026-11-07; ready), so the cards never change typeface *(lane)*
17. MKT-03: story-format cards with the **Sash mark and no wordmark** *(lane)*
18. ~~MKT-03b: the wordmark~~ *(folded into MKT-03, owner 2026-11-09: keep the name)*
19. **MKT-06a: the Year in Lifting computation plus one summary card.** Target: merged by **30 November** *(lane; summit R5: if it slips, nothing else moves)*
19a. **BL-54:** one exercise, one name in History, PRs and the warm-up fallback (Back Squat = Squat, and so on) *(audit fold-in; after MKT-06a so its date holds, before MKT-06b)*
20. BL-10: a target RIR on every prescription, with a short form and a words form
21. BL-15: the decrease signal waits for two short sessions
22. BL-24: increments scale with strength (inherits the clinical load rule) *(owner (a) 2026-11-09: 5 lb floors for squat and hinge)*
22a. **BL-58:** library entries for the Light and Speed variants (technique flag, no load push); prune orphans *(audit fold-in)*
23. BL-09: readiness compared with the week's own RPE target
24. BL-23: one-tap early deload when overreaching
24a. **BL-48:** the deload week also shortens duration-only cardio *(audit fold-in)*
25. BL-14: unit-aware rest times
25a. **BL-57:** the rest parser reads trailing multipliers, per-side mobility and swim repeats *(audit fold-in; on top of BL-14)*
26. BL-26: the plateau message names the stall
26a. **BL-56:** `noWeight` on moves that never take load, load on the ones that do *(audit fold-in; owner yes 2026-11-08; before BL-11)*
27. BL-11: rep and time progression for bodyweight work
28. MKT-01: consistency counts training weeks
29. **MKT-06b: the remaining Year in Lifting cards** (no wall of bibs). Target: mid-December; the window runs to 15 January.
30. BL-12: copy that matches the code
31. BL-25: exercise cue corrections
31a. **BL-60:** substitutes that keep the same muscle and joint *(audit fold-in)*
32. **BIZ-18a:** the free-list guard test (no lock, upgrade or "Pro" label in free areas)
33. **MKT-20:** card and backup file names follow `APP_NAME`
- **The food lane (moved up from #44 and #51–54; market-researcher B2):**
34. BIZ-03: placeholder calorie targets are labelled
35. BL-18: one-tap recent foods
36. BL-19: "Add from yesterday"
37. BL-16: trend weight (needs D10's paper-lookup for the Hacker's Diet citation, or ships with it marked unverified in the plan only)
38. BL-17: expenditure estimated from your logs (starts BL-27's three-week data clock)
- **Endurance progression** *(audit fold-in; the running, cycling and swimming F grades)*:
  - 38a. **BL-43:** running progression from your own logged distance (the 30-day single-run cap) *(owner (a) 2026-11-09: reps added once every prescribed rep is logged)*
  - 38b. ~~**BL-46:** cycling FTP anchor, retest and interval progression~~ *(parked: owner no, 2026-11-08)*
  - 38c. ~~**BL-47:** swimming CSS anchor and set progression~~ *(parked: owner no, 2026-11-08)*

### Phase 2: Redesign core. Every tab in the new materials before the cover (21 builds, plus 12 from the Today audit at 50a–50l, plus 4 if approved)
**Before slot 39:** the mock-ups are re-rendered, and Playwright WebKit is approved (D10). **After slot 40 (UX-03), the owner looks on device before the next UX item builds on it.** *(Done 2026-11-16: the owner looked at v3.584 on device and said go, and moved UX-16 up to right after UX-04, because the solid coach button covers buttons and text.)*

39. BIZ-05: the first-set hint (also the cover's empty state)
40. UX-03: flat ground everywhere, including the halos, the launch, "Create my profile", the manifest and `theme-color`. Gym mode is out of scope.
41. UX-04: the tab bar
41a. **UX-16: the coach button into the header** *(moved up from #62, owner 2026-11-16: "Go, and move coach up")*
42. UX-05: the day sets the ink (reads `dayInk`; re-points `--plate-*`)
42a. **UX-18: launch animation, from bar to Sash** *(owner 2026-11-17: "now let's connect the vision"; prototype approved 2026-11-17 with the lockjaw collar)*
43. **UX-13: Food in the world's ink** (moved from #59; asserts recents and BIZ-03's line, and tap parity)
44. **UX-12: History as a month of plate blocks** (moved from #58)
45. **UX-06a:** the cover: numeral, Log button, chips, and fields behind "adjust" (tap parity)
46. **UX-06b:** the day picker collapses into the headline sheet
47. UX-07: the plate stack
48. UX-08: rest takes over the cover
49. MKT-04: session share data (sets, lifts, minutes; no total load by default), as a named builder that UX-09 reuses
50. **UX-09a:** the finish sheet: totals, "Next time", Share, Done
**Finish Today first (design-engineer audit, 2026-11-17, against v3.599; owner: Today "looks hodgepodge, stuck between old and new").** UX-06a to UX-09b and UX-18 shipped the cover, but the chrome above it and everything below it are still the 2.0 Today. These twelve items run **next, before MKT-16 and the rest of Phase 2**, in this order. Each is one version and leaves Today coherent at its step. Specs and the audit table are in `backlog.md` → "Today coherence audit". All are ready; three carry a non-blocking owner option or question (UX-28; Gym mode's look and the profile line, in the PR).
50a. **UX-19:** the spot inks reach their targets (dark red `#D42F25` with white text on the cover; plates, discs, History blocks follow)
50b. **UX-20:** Today chrome: the cover starts at the top (title, profile line, streak pill and date card fold into the cover's first rows; the bar returns above Log)
50c. **UX-21:** unfolded Today: the cover leads the left pane
50d. **UX-22:** one figure face on Today (Geist Mono out), and a numeral that fits one line
50e. **UX-23:** "Then": the session list in the world's ink (no second day hero; Gym mode's entry restyled)
50f. **UX-24:** the open exercise, the session's extras and the sticky header in the world's ink
50g. **UX-25:** a rest day is one quiet field
50h. **UX-26:** the day sheet as plate blocks
50i. **UX-27:** Today's Priorities under the session, as one line (safety rows never collapse)
50j. **UX-28:** Training Style and Keep In Mind leave Today (Settings and Progress)
50k. **UX-29:** the rest pill steps aside for the cover
50l. **UX-30:** milestones and celebrations as Plate & Press moments (no confetti; never over Log)
50n. **UX-37:** app banners (Update ready / Reload now, Updated to vX, storage warnings) in Plate & Press *(owner 2026-11-23)*
50m. **UX-36:** "Then" shows the cover's exercise as one compact "now" row; drop the green list arrows and the repeated week line *(owner 2026-11-23: option c)*
51. **MKT-16:** the session bib card *(moved in; the owner's chosen edge)*
52. **MKT-17:** "Your number"
53. **MKT-18:** pin the bib on your own photo
54. **UX-09b:** the PR flood and its motion; none on clinical programs *(its criterion 4, one celebration per PR, moves to BL-82 at 80c3, 2026-11-25)*
55. BIZ-06: AI entry points say they need a key, **and what each sends and to whom**; the AI card sorts below Trends
55a. **BL-59:** category corrections that feed the muscle ledger, with M-8 *(audit fold-in; owner yes 2026-11-08; before BL-20)*
56. BL-20: the per-muscle ledger, fractional; the ink fill stops at the floor
57. BL-33: deloads count only weeks you trained *(owner yes 2026-11-08, D3)*
58. BL-31: weekly ±1 set per muscle from your performance *(owner yes 2026-11-08, D3; after BL-20)*
59. UX-10: Progress leads with the answer
60. UX-14: the unfolded two-pane Today
61. UX-11: the weekly recap sheet with the week strip
- *(Foldables, now: written for 61a–61k on 2026-11-30, moved to **72g–72q** the same day by the build-automator, after the routine bug batch. See there.)*
62. ~~UX-16~~ *(moved to 41a, owner 2026-11-16)*

### Phase 3: The first week, data trust, and the launch gates (11 builds, plus 5 if approved)
**Hard gate:** before any Phase 5 public step:
- all of Phase 3 is merged **except UX-83**, **including BL-37 and BL-38** (or an alternative the owner records for the 2–4-day bodybuilding variants);
- **UX-83 is the one exception** (owner 2026-11-30, launch answers: the gate doesn't wait for it). Since 2026-11-30 Phase 3 also holds the routine bug batch (72a–72f), the foldables (72g–72q) and the routine features (75a–75e). **The gate is all of Phase 3 except UX-83,** which waits on the owner's device readout and builds whenever that arrives.
- **BIZ-35 (72f1) sits in Phase 3's numbering but isn't a gate item either way:** it ships early on purpose (owner "2 yes").
- **UX-17 has shipped or been dropped.** *(2026-11-24: on track. The owner confirmed on device that the new Today does Gym mode's job ("the new set up does very well"), and UX-17a–c now sit at 80s–80u. He waived the 14-day wait the same day, so nothing gates it now.)*

63. BIZ-02: one name, asked once
64. BIZ-01: the three-question quick start, with summit R9's routing guard
65. BIZ-04: the first backup reminder after 3 sessions
66. BIZ-10: the Add to Home Screen hint
67. BIZ-07: truthful metadata, manifest and README
68. BIZ-17: the first screen says what the app is (its privacy clause matches BIZ-06's disclosure)
69. BL-22: export workouts as CSV
70. BIZ-09: the first-month summary in Diagnostics
71. BIZ-19: "Training since" (reuses MKT-17's corpus pass)
72. **BL-50:** AI prompts know the clinical style (SAF-9)
   - *Bring your own routine, the bug batch (owner 2026-11-30; specs in `backlog.md` → "Bring your own routine"). These are numbered after slot 72 so the build order takes them before BL-52 (73a), right after UX-61. They fix trust bugs in a shipped feature: a lifter's own routine has to run as written before the launch gates.*
   - 72a. **BL-87:** creating a program never crashes the day picker *(ready)*
   - 72b. **BL-88:** your own program runs as written: no goal volume, block or scheduled deload unless you switch them on *(ready; owner picked (a) on 2026-11-30: stored-data change with a migration, so the owner confirms it in the builder session)*
   - 72c. **BL-89:** one switch per program, "Use Platestep's deloads and volume", default off *(ready after BL-88: **stored-data change**, a `blocks` field on the custom program with no migration; the owner confirms in the builder session)*
   - 72d. **BL-90:** exercise names match the library whatever the case, and the add form suggests library names *(ready)*
   - 72e. **BL-91:** a blank sets field never silently becomes 3×10 *(ready)*
   - 72f. **BL-92:** a custom exercise can be swapped like any other *(ready; after BL-90)*
   - 72f1. **BIZ-35: the promise reworded everywhere at once** ("Free to log and to start", with the research-based wording in place of "Proven programs"; README, page metadata, manifest, first screen, and both tests that pin it) *(owner 2026-11-30, "2 yes": ships before the Phase 3 gate, as the next build after the bug batch. The live README and first screen state the old promise today, so it changes before any public step. Nothing blocks it. It sits after BL-92 rather than before BL-91, so the approved bug batch stays one unbroken stack; that costs two builds. Was 91a, then 89a.)*
   - *Workouts in rounds, the quick fixes (project manager 2026-11-30, against v3.709; owner "Go with your recommendations"; specs in `backlog.md` → "Workouts in rounds"). They run right after BIZ-35, the next build, and ahead of the foldables and the routine features (75a–75e): each is one parser or one label, they fix what the owner hit in a flow, and none needs the round model.*
   - 72f2. **BL-99:** the Tabata rests 10 s, as the protocol is written (not 90 s labelled "Hypertrophy · isolation"), and 402 cardio rows lose the hypertrophy label *(ready; first, because the owner's report names the Tabata and its fix is one branch)*
   - 72f3. **BL-100:** the cover fills the breaths and rounds that were written ("5 breaths ×3" filled 3; "5 rounds" logged 25) *(ready; it stops wrong numbers going into History)*
   - 72f4. **UX-93:** "4×2min" reads as minutes (61 prescriptions), hold chips read "30 s" with "each side" in words, and the cover chip fits *(ready; visual, with a 320 px screenshot)*
   - *Foldables, now (business-manager 2026-11-30, from `design-vision.md` §10; specs in `backlog.md` → "Design (UX): foldables"; reasons in `business.md` §9; re-slotted and re-ordered by the build-automator the same day, against v3.703). These are defects on the owner's daily device: the tab bar over text, the cog under the clock, clipped letters, the banner across the fold, and Log set off screen unfolded. Each is small CSS confined to the open posture, with phones pixel-identical. Device checks come after merge and don't hold the stack.*
     - *Why here and not at 61a–61k:* the business call was written against v3.701, before the routine bug batch (72a–72f) reached `Branch-1`. At 61a these items would have jumped ahead of it. The owner approved the bug batch "right after UX-61": a crash and trust bugs in a shipped feature. So the foldables go straight after it and still ahead of BL-52 (73a), as the business call wanted, so they aren't stacked behind the launch-gate migrations. The cost to the bug batch is nothing (BL-90 and BL-91 build first). The cost to the foldables is one or two PRs.
     - *No collisions:* the bug batch edits the custom-program code (`createCustomProgram`, `wireCustomProgramUI`, the add form, the name matcher). These items edit the `[OPEN POSTURE]` and `[HINGE]` CSS, Diagnostics, the header buttons and Coach's composer. The only shared lines are `APP_VERSION`, `WHATS_NEW` and sw.js `VERSION`, which stacking handles. No `claude/auto-*` PR is open (2026-11-30).
     - *Order inside the block:* UX-82 now comes before UX-79 and UX-80. UX-79's narrowed header carries the header buttons with it (`header{position:relative}`), and only the rail is rendered, so UX-79 waits for the owner's rail-or-bar answer. UX-78 and UX-81 move ahead of it because they don't depend on that answer.
     - *Owner's answers, 2026-11-30:* the rail (A); the foldables stay ahead of the held migrations at 72g–72q ("yes"); the footer moves (UX-84); a render for UX-90; Bench mode revisited later; no mirrored rail. The full list is in `backlog.md` → "Design (UX): foldables" → "Owner's answers, 2026-11-30".
     - *What gates what:* UX-75 to UX-77 wait for **TOOL-03** (the harness at the Duo's shape, outside the loop), which must mark itself `done` in `backlog.md` when it merges. An "after X" item waits until X is merged (`automation.md` §1.8), so a dependent item never stacks in the same batch as its prerequisite.
   - 72g. **UX-92:** Settings → Diagnostics shows the screen (viewport, DPR, insets, zoom, posture) and a crease guide *(ready; first because it turns the inferred geometry into measurements, and needs no harness. Written as UX-74, renumbered because the routine builder at 75d has that id)*
   - 72h. **UX-75:** the bar, date bar, toasts and sheets match the panes (D2) *(ready after TOOL-03)*
   - 72i. **UX-76:** unfolded panes never scroll sideways (D4, Food's clipped letters) *(ready after TOOL-03)*
   - 72j. **UX-77:** the header's buttons stay out of the status column (D1, the cog under the clock) *(ready after TOOL-03)*
   - 72k. **UX-78:** the milestone banner docks to the right page (D8) *(ready after UX-75, whose column tokens it docks to)*
   - 72l. **UX-81:** Coach's composer at the left page's foot, above the keyboard; the disclaimers keep their words *(ready after UX-75)*
   - 72m. **UX-82:** unfolded navigation: the rail on the left *(ready after UX-77; owner 2026-11-30: option A, "Go with your recommendation"; always on the left, because the clock stays on the right in both orientations)*
   - 72m1. **UX-97:** the open chevrons don't overhang the left page, so Food and History pass the sideways-scroll check (UX-76's follow-up) *(ready; owner 2026-12-01: "Go with your recommendations")*
   - 72m2. **UX-98:** Progress's lift chips stay on the left page, clear of the crease (UX-82's follow-up) *(ready; owner 2026-12-01, the same answer)*
   - 72n. **UX-79:** one row of chrome per page; the right page starts at the top (D5, D9) *(ready after UX-82; built to the rail renders)*
   - 72o. **UX-80:** Log set on screen unfolded, without scrolling *(ready after UX-79; the mission item: one tap per set on the device he trains with)*
   - 72p. **UX-83:** Progress scrolls inside itself unfolded (D6, the device-only bar drift) *(waiting on UX-92's readout, which the owner sends once UX-92 ships)*
   - 72q. **UX-84:** the build stamp ends the right page, not a fixed strip (D7) *(ready after TOOL-03; owner yes 2026-11-30)*
73. **BIZ-26:** the barcode library loads with an integrity hash
73a. **BL-52:** variant- and style-scoped history keys, with a migration *(audit fold-in; owner yes 2026-11-08; after BL-51 has stamped names for some weeks, and before BL-37 so its migration can attribute entries)*
74. BL-37: rebuild the low day-count variants *(owner yes 2026-11-07, D4; migration; after BL-72 and BL-52)*
75. BL-38: Bodybuilding d6 "Upper Detail" *(owner yes 2026-11-07, D4; migration; after BL-72 and BL-52)*
   - 75-0. **BL-107:** Progress, records and volume chart each entry under its own exercise, never a slot's newer one *(owner "Go" 2026-11-30 to the builder's draft; ready after BL-38; before BL-39 and BL-40, which change more slots)*
   - *Bring your own routine, the features (owner 2026-11-30). They come after the launch gates' program rewrites, and they build on the bug batch at 72a–72f.*
   - 75a. **BL-96:** your history follows the lift into a new routine (custom rows join the by-name history index) *(ready; after BL-52)*
   - *Pre-launch fixes (project manager 2026-12-06, against v3.729; owner "All recommended"; specs in `backlog.md` → "Pre-launch fixes, home programs and the testers' findings"). The regression tester's pass on v3.728 found two critical defects (the Undo toast over Skip rest, and the unfolded rail over Settings) and five trust bugs in daily logging. BL-96 (75a) is merged and no auto-PR is open, so these go straight in front of BL-97 and are the next builds. The soft-launch invites go out Wed 9 Dec; week 1 starts Mon 14 Dec. UX-99 and UX-100 are separate versions on purpose: one is the phone, one is the Duo unfolded.*
   - 75a1. **UX-99:** the Undo toast never covers the cover's controls (Skip rest, +30 s, Log, Log drop), checked by `elementFromPoint` at 320, 375 and 402 *(ready; critical: a tap on Skip rest deletes the set)*
   - 75a2. **UX-100:** unfolded, Settings, Search and Coach can be tapped again (UX-79's header stacking context put them under the rail) *(ready; critical on the owner's Duo: Settings and Backup are unreachable unfolded)*
   - 75a3. **BL-108:** "Reps left" on the rest screen rates the set just logged, so a rise shows on this rest *(ready)*
   - 75a4. **UX-101:** a new program opens on adding exercises ("Day 1 is empty", Add exercises), not "Rest day" *(ready)*
   - 75a5. **BL-109:** "8×2min rounds" logs eight 2-minute rounds (249 prescriptions) *(ready)*
   - 75a6. **BL-110:** a bodyweight row with no history logs its written reps in one tap ("4×10" Burpees) *(ready)*
   - 75a7. **UX-102:** "Working set" over the numeral while a warm-up is next (UX-62's C+ as picked: the numeral stays the working set) *(ready)*
   - *Home programs stay home, the quick fixes (exercise-auditor's home audit, tier (b); owner "All recommended" 2026-12-06). The quick start sends home users to Bodyweight and Calisthenics, so they come before the soft launch's first week if the pace allows. None stores anything.*
   - 75a8. **BL-111:** on Bodyweight and Calisthenics, Swap and the injury substitute offer only home exercises and ladder steps; saved swaps untouched *(ready)*
   - 75a9. **BL-112:** body-goal focus rows on home programs are home exercises (no Lat Pulldown), and the empty body goal adds none *(ready, after BL-111)*
   - 75a10. **BL-113:** the quick start's home list drops Athletic, Core, Running and Senior *(ready; experienced home users then land on Calisthenics, Jump Rope or Bodyweight; BL-86's table amended)*
   - 75a11. **BL-114:** Calisthenics says it needs a pull-up bar plus dip bars or rings; Bodyweight says what it needs *(ready)*
   - 75a12. **BL-115:** with no RPE entered, the reps hold too (owner's ruling 2026-12-06; the between-session rule unchanged) *(ready; not a stored-data change)*
   - 75a13. **BL-117:** the drop's cue states the drop it suggests ("40% lighter", not "25%") *(ready; one line, so slotted early)*
   - *The warm-up leads the cover (2026-12-08, against v3.790; owner "Go with your recommendations"; specs in `backlog.md` → "The warm-up leads the cover"). On his phone, "135 ×5" over an empty bar read as a contradiction during warm-ups. These are the next builds.*
   - 75a20. **BL-127:** no warm-up step that's barely heavier than the bar (the ~40% step is hidden under 20 lb over the bar; positions stay stable) *(ready)*
   - 75a21. **UX-108:** while a warm-up is next, the cover is the warm-up step: numeral, plates, fields and "Warm-up done", with a ladder ending at the working set (option D) *(ready, after BL-127; supersedes UX-62's C+)*
   - 75a22. **UX-109:** Log stays above the tab bar on short screens, with the fields and warm-up line below the band *(ready)*
   - 75a23. **UX-110:** unfolded, the two pages are sibling scrollers, so each one scrolls on its own while the other is still moving (the owner's Duo report, 2026-12-08) *(ready; the owner retests on device)*
   - 75a24. **UX-112:** the rest band reads as a timer: a track under the rest numeral that empties as rest runs out, in the numeral's ink (option A), replacing the bright band along the cover's top (the owner's screenshots, 2026-12-08; `design-vision.md` §11) *(needs-owner: he picks A, B or C)*
   - 75b. **BL-97:** imported Strong/Hevy weights seed Day 1 until the first set is logged here *(ready; owner picked (a) on 2026-11-30, amending D6)*
   - 75c. **BL-98:** default sets know compound from single-joint *(ready; owner picked (a) on 2026-11-30)*
   - 75d. **UX-74:** "I have my own routine" in first run, a quick routine builder, and Settings' "Your own routines" (≤ 40 taps for a 4 × 6 routine; extends `createCustomProgram`) *(ready; owner picked (a) for both choices on 2026-11-30)*
   - 75e. **BL-93:** "Make it your program?" after a Strong or Hevy import, from the file's workout titles *(ready, after UX-74)*
   - *Workouts in rounds, the system (project manager 2026-11-30, against v3.709; owner "Go with your recommendations" to all six picks; specs in `backlog.md` → "Workouts in rounds"; renders in `tools/design/rounds/renders/`). Inside Phase 3's numbering, so the launch gate includes them: the yoga and circuit days must run right before the app says "built on published research" in public. After BL-93, so BL-37's variant rebuild has already landed in the tables BL-103 edits. No stored-data change in any of them.*
   - 75f. **BL-101:** groups: N exercises in rounds, rest only after the round, supersets byte-identical *(ready; the model every later item builds on)*
   - 75g. **UX-94:** the flow and circuit cover (option A: "Round 2 of 3 · Pose 3 of 5", the round track, "Then …", "Log round 2 · 3 left") and the group as one block with round dots *(ready after BL-101; the owner's pick, without which flows weave right but still read "Set 2 of 3")*
   - 75h. **UX-95:** interval groups as a countdown on the cover (option C), with a generated sound and the wake lock, no vibration *(ready after BL-101 and UX-94; the Tabata content waits for it)*
   - 75i. **BL-102:** progression by kind: flows hold, circuits add reps then a round, intervals add rounds only, rehab, prenatal and Senior never (cap 0) *(ready after BL-101; before any content, so no grouped day runs with the wrong progression)*
   - 75j. **BL-103:** yoga and mobility run as flows *(ready after BL-101, UX-94 and BL-102; a launch item: it's the owner's report)*
   - 75k. **BL-104:** the circuits run in rounds: Boxing S&C, Hyrox, Pilates, Obesity-Modified and Diabetes *(ready after BL-101, UX-94 and BL-102; a launch item; **clinician review**: it must merge before the clinician reads the medical programs)*
   - 75l. **BL-105:** the Tabata written as 8×20s, run as an interval *(ready after BL-99 and UX-95)*
   - 75m. **BL-106:** rehab, prenatal, postpartum and Senior sequences in rounds, with no added rounds *(ready after BL-101, UX-94 and BL-102; last; **clinician review**, as BL-104)*
   - *Parked:* UX-96, guided timing for yoga flows (owner 2026-11-30: "a later opt-in").
76. BL-28: saved meals *(owner yes 2026-11-08, D5)*
77. BL-29: import from Strong or Hevy into a separate "Imported" archive *(owner yes 2026-11-08, D6)*

### Phase 4: Bar-raisers and growth moments (4 builds, plus approved owner items)
78. BL-21: HRV against your own baseline (needs D10's paper-lookup for Plews 2013)
79. MKT-07: PR and progress cards show the gain, with the record's kind named (summit R6)
80. MKT-05: block complete, as a variant of UX-11's recap sheet
   - *The slogan and the cheer (owner 2026-11-24, `slogan.md` §10; specs in `backlog.md` → Marketing). These run before the tab audit, because the Year in Lifting window opens 1 December.*
   - 80n. **MKT-21:** `APP_SLOGAN` and the footer line, "Plate by plate, step by step." *(ready; one const and one line. It goes first because MKT-22 reads the const.)*
   - 80o. **MKT-22:** Year in Lifting ends on the slogan *(ready, after MKT-21; it has to land before the recap's season opens on 1 December.)*
   - 80p. **MKT-23:** "Step up a plate!" on Today's cover and the bib, only when `computeSuggestedSet` really raised the weight *(owner picked bib A + Today T1 on 2026-11-24, from `tools/design/cheer/renders/contact-sheet.png`. It's slotted here because it builds on MKT-16 to MKT-18 and the finished cover, and is independent of the tab audit.)*
   - 80q. **UX-51:** the footer's version line passes contrast *(ready, after MKT-21: it edits the same footer rule.)*
   - 80r. **BL-78:** the bib's week and Today's week say the same thing *(ready; owner picked (a) on 2026-11-24: the bib shows the block week, `WK n/5`, as Today does.)*
   - 80r1. **BL-79:** Drop set adds a set at a challenging lower weight *(ready; the owner asked for it on 2026-11-24. The set sheet's Drop set is a dead end since v3.609: it adds an invisible empty row. It ships on the recommended defaults, a 25% then 20% drop rounded by `computeSuggestedSet`; the owner's Q1–Q5 can change them.)*
   - *Gym mode retires first (owner 2026-11-24: "I think we can get rid of gym mode, the new set up does very well"; spec in `backlog.md` → UX-17). It sits ahead of the tab audit so no audit or unify item styles or carves out Gym mode. The 14-day wait after UX-06a was waived by the owner on 2026-11-24 ("Skip the wait"), so 80s–80u are buildable now, ahead of UX-38.*
   - 80s. **UX-17a:** warm-up chips on Today's open exercise (moved from Gym mode)
   - 80t. **UX-17b:** Gym mode goes: entry button, dock, offer, restore and auto-enter; `?view=gym` opens Today; session minutes from the logged-time window. The harness drops its `gym-*` and `store-gym` states in the same PR.
   - 80u. **UX-17c:** gym-only CSS removed, including the `.exercise-block.open` literal, plus the matching CLAUDE.md `--rim` note update *(owner yes 2026-11-24)*.
   - *The session flow on the cover (owner 2026-11-24: "make renderings of how they can all look and if they should be at the colorful top tile or not"; specs in `backlog.md` → "the session flow", renders in `tools/design/flow/renders/`). The owner picked on 2026-11-24 ("All recommended, warm ups on by default"): all are ready, with UX-65 first. They follow Gym mode's removal because they finish its job on Today.*
   - 80u1. **UX-65:** the warm-up ramp is loggable by default *(ready; owner 2026-11-24: "warm ups on by default")*
   - 80v. **UX-62:** the warm-up ramp as one line above the cover's Log *(ready; owner picked C+ on 2026-11-24)*
   - 80w. **UX-63:** supersets alternate on the cover and name the next station *(ready; owner picked C, and yes to resting for the heavier lift, 2026-11-24)*
   - 80x. **UX-64:** a drop set offered on the cover after the last set, with rest held for it *(ready; owner picked C on 2026-11-24)*
   - *The tab audit (owner 2026-11-23; specs in `backlog.md` → "Design (UX): the tab audit"). TOOL-02 (the harness shoots every tab) goes first, outside the loop.*
   - 80a. **UX-38:** Food's water buttons readable in light (a contrast bug, first)
   - 80b. **UX-39:** "Show N more" folds as a quiet ruled row
   - 80c. **UX-40:** in-card list rows are ruled, not tiles
   - *The Today cover usability test (planner 2026-11-25, against v3.661; specs in `backlog.md` → "The Today cover usability test"). Batch 1 moves ahead of the rest of the tab audit (owner 2026-11-24, asked "move batch 1 ahead of the tab cleanup?": "Yes"; 2026-11-25: "Go"). Batch 2 follows it, also ahead of UX-41: these fix daily logging (the mission's "faster or more trustworthy"), while the rest of the tab audit is visual consistency and loses nothing by waiting a few builds.*
   - 80c1. **BL-80:** the cover never skips a set: ticks belong to one lift, and Undo takes back the auto-tick (B1, B3) *(ready)*
   - 80c2. **BL-81:** "Session complete" tells the truth, and the cover offers Finish session (B4) *(ready)*
   - 80c3. **BL-82:** the PR moment: once per lift per session, inline mid-workout, never over Undo or Share (B2; takes over UX-09b's criterion 4) *(ready)*
   - 80c4. **BL-83:** no invented RPE: one-tap Log stores only an RPE the lifter entered, and no RPE never raises the weight mid-session (owner's rule 2026-11-25) *(ready: **stored-data change**, owner confirmed in the builder session 2026-11-25)*
   - *Batch 2:*
   - 80c5. **UX-66:** a cover chip opens the set sheet; only Log commits *(ready)*
   - 80c6. **UX-68:** the drop offer on accessories only; its held rest releases after 20 s and survives a reload (amends UX-64) *(ready)*
   - 80c7. **UX-70:** a first-time lift says what Log will do ("Target", "Enter weight") *(ready)*
   - 80c8. **UX-71:** timed and cardio rows log with one tap ("Log 45 s", "Log 20 min") *(ready)*
   - 80c9. **UX-72:** bodyweight reads "BW ×11" with "Added weight"; AMRAP in words *(ready)*
   - 80c10. **BL-84:** editing a set never acts like logging one (typed reps kept, no rest restart, "Updated", Clear stops its rest) *(ready)*
   - 80c11. **BL-85:** the drop is at least 25% lighter; the finish sheet counts lifts, not blocks *(ready)*
   - 80c12. **UX-73:** "Rest of session", adjust closes after Log, the cover fits 320 px *(ready)*
   - 80c13. **UX-67:** Log pinned in a bottom band of the cover *(ready; owner picked A on 2026-11-25)*
   - 80c14. **UX-69:** the cover stays on the finished lift while its drop is offered *(ready; owner picked B on 2026-11-25; after UX-68)*
   - 80c15. **BL-86:** a beginner's first program fits a beginner (experience question; the card never contradicts the quick start) *(ready once the exercise-auditor confirms the program per goal; owner picked A on 2026-11-25)*
   - 80c15a. **BL-116:** a New lifter's first 5-week block skips the goal-volume set (Squat 4×4-6 no longer reaches 6×4-6) *(ready, after BL-86; exercise-auditor; owner "All recommended" 2026-12-06; no stored data)*
   - 80d. **UX-41:** chevrons, links and "Done" in the ink (no link blue)
   - 80e. **UX-42:** selected chips select in the ink
   - 80f. **UX-43:** state notes flat, with a state bar and no glow (`--warning`, `--positive`, `--negative`)
   - 80g. **UX-44:** trend charts are ink lines with no fill
   - 80h. **UX-45:** Geist Mono leaves the UI except the build stamp
   - *One app, every screen like Today (owner 2026-11-24; specs and renders in `backlog.md` → "Design (UX): one app, every screen like Today", `tools/design/unify/renders/`). The two pieces seen on every screen ride with the shared-pieces group:*
   - 80h1. **UX-52:** tab headers, bare icons and the display face *(ready)*
   - 80h2. **UX-53:** buttons, the ink rectangle and the secondary control, never a pill *(ready; after UX-38, which defines the secondary)*
   - 80i. **UX-46:** Food's lower half in the world's ink
   - 80j. **UX-47:** Progress below the lead in the world's ink
   - 80k. **UX-48:** History's PR timeline in the world's ink
   - 80l. **UX-49:** Care and Learn in the world's ink (neutral, no day ink)
   - 80m. **UX-50:** cards become ruled sections, as on Today
   - *The rest of "one app" (owner 2026-11-24, "All as recommended"), after UX-50. All ready.*
   - 80m1. **UX-54:** one text field *(A, outlined)*
   - 80m2. **UX-55:** the More sheet, ruled rows and bare icons *(B, display face)*
   - 80m3. **UX-56:** the coach chat as a bottom sheet *(A)*
   - 80m4. **UX-57:** exercise history and Search sheets, ruled figures, and focus that lands on the sheet *(check VoiceOver on device before merge)*
   - 80m5. **UX-58:** "Who's training?": a full screen on first run, a sheet when switching *(C)*
   - 80m6. **UX-59:** History's month: faint numerals for the rest of the month *(A)*
   - 80m7. **UX-60:** Progress unfolded: the lead in two columns *(A)*
   - 80m8. **UX-61:** the rest pill and the undo pill as one floating surface, stacked (fixes the undo pill covering the timer) *(A, the rest field; after UX-17b, which removes the gym offer)*
81. BL-34: RPE-adjusted e1RM for RPE-mode targets only; PR history stays put *(owner yes 2026-11-08, D3)*
82. BL-32: one-tap "make today easier", never automatic *(owner yes 2026-11-08, D3; after BL-21)*
83. BL-27: weekly calorie check-in, applied only on Accept *(owner yes 2026-11-08, D5; no sooner than 21 days after BL-17's merge)*
84. BL-39: append-only accessory volume *(owner yes 2026-11-07, D4; 2026-11-08 option (b): a relocation step that needs BL-51's stamps; after BL-72)*
85. BL-40: hypertension isometrics and medical notes *(owner yes 2026-11-07, D4; 2026-11-08: wall squat 3×/wk on d2, d5 and d6, plus a relocation step; after BL-72)*
86. *(UX-17 moved to 80s–80u on 2026-11-24: the owner confirmed tap parity on device and waived the 14-day wait.)*
- *Foldables, later (business-manager 2026-11-30; `business.md` §9). Polish on a small but growing segment, so it comes after the launch gate (73a–75). UX-15's sweep shipped in v3.702, so no sweep follows: each item removes any rule it replaces. **Their statuses say `ready (after BL-38)`** (build-automator, 2026-11-30). The loop skips held items and takes the next `ready` one, so without that the slot number alone wouldn't keep them behind the gate.*
  - 86a. **UX-85:** folding keeps your place (the day, the open item, typed text, an open sheet) *(ready after BL-38; first of these because Google Play requires state kept through fold and unfold from April 2027, and Play is the first store)*
  - 86b. **UX-86:** Food unfolded: the day on the left page, adding on the right *(ready after BL-38 and UX-81)*
  - 86c. **UX-87:** no motion when the screen folds or unfolds *(ready after BL-38)*
  - 86d. **UX-88:** History unfolded: a compact month with its sessions under it *(ready after BL-38)*
  - 86e. **UX-89:** Learn unfolded: the right page is never empty *(ready after BL-38)*
  - 86f. **UX-90:** the finish sheet and weekly recap as a two-page spread *(not ready: owner yes 2026-11-30 to a render; the design-engineer renders it after UX-80 ships, and it builds after he approves the render)*
  - 86g. **UX-91:** Bench mode, "Prop it up" *(† owner 2026-11-30: "I have not tested it, so revisit")*
87. UX-15: the dead-CSS sweep (always the last UX item; it runs after UX-17c and after UX-61)
88. **Program extensions** (written by the exercise-auditor 2026-11-09, against v3.528; full specs in `backlog.md` → "Program extensions"). BL-43, BL-46, BL-47 and BL-48 are written and slotted at 24a and 38a–c; BL-49 is unassigned.
   - 88a. **BL-41:** Powerlifting top single at RPE 8 with −10% back-offs (RPE mode only), then an optional meet peak from a stored meet date. Two versions, part 1 first. *(owner (a) 2026-11-09; ready after Phase 3, after BL-34)*
   - 88b. **BL-42:** Olympic % bands per lift from your best made lift, a miss counter (a miss is logged as fewer reps; no new field), and optional week-4 singles. *(owner (a) 2026-11-09; ready after Phase 3, after BL-77, BL-24, BL-51, BL-54)*
   - 88c. **BL-44:** bodyweight progression ladders (H-8, part 2), with nine new library entries; rungs swap through the existing picker. *(ready (after Phase 3); after BL-11, BL-56, BL-60, BL-72, BL-73, BL-76)*
   - 88c1. **BL-118:** home ladders: table rows, split squats, single-leg hinges, the sliding leg curl and the Nordic's first-4-weeks dose, with nine library entries *(ready, after BL-44; owner "All recommended" 2026-12-06)*
   - 88c2. **BL-119:** the Bodyweight rebuild: full body at 2–3 days, upper/lower at 4+, floor, chair and table with the bar optional; schema 14 migration *(ready, after BL-118; **stored-data change**: the owner confirms in the builder session with the sentence in its Status. Before Phase 5, because the quick start sends beginners at home to Bodyweight. Export a backup before merging.)*
   - 88d. **BL-45:** Broad Jump distance, optional hand-timed sprint times, quality stop cues, and a ground-contact count on Athletic days. *(owner (a) 2026-11-09: both fields; ready after Phase 3, after BL-55, BL-61)*

### Phase 5: Public launch (owner yes 2026-11-08, D8: after Phase 3 and its gates; web first, then Play, then the App Store)
**Every slot below waits for the Phase 3 hard gate** (all of Phase 3 merged, including BL-37 and BL-38, and UX-17 shipped or dropped).
- **Gate met (owner, 2026-12-23: "Gate met, go", relayed; re-checked by the builder against Branch-1 v3.898):** every Phase 3 slot is merged except UX-83, the gate's one exception. BL-37 (#320) and BL-38 (#322) are merged, and UX-17a–c shipped (#247, #249, #251). UX-96 is parked and isn't a slot. Slots 89–99 are now buildable in order. Nothing goes public from a build: the owner decides when. **Held:** BIZ-08, MKT-10 and MKT-11 wait for native apps (owner 2026-12-23). Until it held, runs skipped slots 89–99 (including 92a) as if they weren't ready. Slots 89–98 are new numbers (2026-11-08); 92a and 99 were added 2026-11-23. Nothing above was renumbered.
- **Decisions (no code), answered 2026-11-08:**
  - BIZ-12: go public, web first, then Play, then the App Store (D8);
  - BIZ-11 (the model);
  - the public name: Platestep (`naming.md`; MKT-09 done);
  - MKT-13: launch posts and creator outreach, no paid placements (D8);
  - BIZ-20, BIZ-21, BIZ-22: the founding price, the six switch-on triggers, Play billing first (D9 (b)–(d)).
  - **Answered 2026-11-23 (owner: "1-6 yes"; "Call it Plus"):**
    - BIZ-27: the money rule is revised to a frozen free floor plus **Platestep Plus** for new extras, and no ads. It updates BIZ-21 (T1 and T3 no longer gate Plus v1) and BIZ-22 (web payments now, too);
    - BIZ-30: Plus prices;
    - BIZ-31: a free membership for anyone who needs it;
    - BIZ-32: the LLC, tax and accounts before the first sale (owner action O7 in `pitch.md`).
  - **Answered 2026-11-30 (owner: "C"; `trial-paywall-2026-12.md`, PR #307):** hybrid C.
    - **Free forever:** logging, your own routines, your data, BYO-key AI, Strength & Size, Bodyweight, Mobility & Flexibility, every Medically Modified style and Senior Strength & Balance.
    - **Platestep Plus:** the other 21 built-in programs (20 until 2026-12-24: Hybrid Movement and Desk Worker / Posture are in Plus), after a 14-day trial *(30 days from 2026-12-24, owner: "30 days"; one Plus that grows, "One Plus, grows"; the 30 November free list unchanged; `business.md` §3)*.
    - **Grandfathering:** anyone who trains before Plus launches keeps every program.
    - **The free list is fixed at launch.**
  - **Answered 2026-11-30 (owner's launch answers, on `launch-checklist.md` §6):**
    - **The public web launch is Tue 19 Jan 2027.**
    - **Platestep Plus goes on sale in March 2027,** announced on launch day. The exact day is still open, and it needs at least 30 days' notice (BIZ-33). *(Updated 2026-12-31: the day is **Tue 30 Mar 2027** (owner, O-14), and the public launch moved to Wed 17 Feb on 2026-12-29.)*
    - **BIZ-35 ships early,** at 72f1.
    - **"Proven programs" becomes research-based wording** until the clinician's review passes.
    - **The email list is a yes,** on the landing page only. The provider is the owner's choice; Buttondown is recommended (BIZ-16).
    - **The Phase 3 gate is all of Phase 3 except UX-83.**
    - **The clinician and counsel:** the owner is arranging both (in progress).
  - **Answered 2026-11-30 (owner: "As you recommend"): slimmer reviews, and the email provider.**
    - **The clinician** (a physical therapist or doctor) reviews only the medically modified programs, Senior Strength & Balance, and the "What's free" clause that names them. That replaces the 566-item list. **If nobody is booked by about 15 December, the launch stays on 19 January** with those programs held back from new selection by BIZ-36 (89b), and they return after the review. **The launch no longer slides to February.**
    - **Counsel, in two steps:**
      - **(a) before launch:** a privacy page and terms of use from a template service, then a flat-fee review of about 1–2 hours of the privacy page and the "What's free" copy. It covers the FTC Health Breach Notification Rule.
      - **(b) before Plus charges in March 2027:** the terms of sale.
    - **The email provider is Buttondown.**
    - **New items:** BIZ-33, BIZ-34 and BIZ-35 (slots 99b, 99a and 72f1; BIZ-35 moved from 91a to 89a, then to 72f1 on the owner's "2 yes", 2026-11-30).
- **The public-copy gate (project-manager, 2026-11-30, from the owner's "Get all of them updated accordingly before anything goes public"; checklist in `planning/launch-checklist.md`).** Every merge to `Branch-1` is public the moment Pages deploys it, so the order of the launch builds is itself a public sequence. Two rules:
  1. **BIZ-35 ships first, at 72f1, before the Phase 3 gate** (owner "2 yes", 2026-11-30; it was 91a, then 89a). It lands ahead of BIZ-16 (`privacy.html`) and MKT-14 (`about.html`), which publish new pages on merge. At 91a the landing page could have gone live beside the old "Free, no ads" line, or with a promise that disagreed with the app. Now every page built after it starts from the hybrid wording.
  2. **No public step until all of these are merged:** BIZ-35, BIZ-16, MKT-14 and BIZ-18. A public step is any of: a launch post or creator note (MKT-13), a store submission or public test track, turning on `platestep.app` or `platestep.com` forwarding, BIZ-08's address on cards, the BIZ-28 payment link, a social bio or profile, or the email-list form (MKT-14 carries it; the owner said yes on 2026-11-30, and merges MKT-14 and BIZ-18 in the same sitting). **Before merging BIZ-16 and BIZ-18 the owner has counsel's read** (the flat-fee review) of the privacy page and the "What's free" paragraph. **Before BIZ-18 he has the clinician's read** of the clause naming the medically modified and senior programs (moved up from "before 99b": BIZ-18 publishes that clause in the README on merge), **or BIZ-36 is merged instead** (the fallback, owner 2026-11-30). The off-app copy (`store/*`, `launch-posts.md`, the social bio in `slogan.md` §10.2, `PRODUCT.md`) is re-checked against `launch-copy/whats-free.md` on the day of the first public step.

- **Builds:**

89. BIZ-15: the clinical acknowledgement and no form-video links on clinical items. A paid clinician reviews all clinical, tip and nutrient copy (D9(e)), outside the loop and before any listing.
- *(BIZ-35 moved to 72f1 on 2026-11-30, owner "2 yes".)*
89b. **BIZ-36: the clinical programs wait for their review, as "coming soon" for new selection only;** anyone already on one stays on it *(owner "As you recommend", 2026-11-30; conditional: a run skips it unless the owner records "fallback on", which he does if no clinician is booked by about 15 December)*
90. BIZ-16: `privacy.html`, listing every host, and the email list (Buttondown) *(after BIZ-35. It once waited for the Buttondown form endpoint (2026-11-30); the owner shipped it without (2026-12-23, "Yes go now on the privacy page"): the page names Buttondown and buttondown.com, and the endpoint is MKT-14's)*
91. MKT-14: `about.html` *(after BIZ-16 and BIZ-35)*
92. BIZ-18: "What's free" (the paragraph in `launch-copy/whats-free.md`, rewritten 2026-11-30 for hybrid C; the hold lifted 2026-11-23) *(after BIZ-16 and MKT-14. **Waits for Platestep Plus** (owner, 2026-12-24): the paragraph and what's available at launch are being reworked; a run skips it, and BIZ-28 after it, until the reworked text is recorded and Plus exists)*
92a. BIZ-28: the web-only "Support Platestep" Founding Supporter link *(owner yes 2026-11-23; after BIZ-18. A run also skips it until the owner records the Stripe link and that BIZ-32 steps 1–4 and 10 are done.)*
93. BIZ-08: the address on cards (a forwarded domain, never `github.io`) *(also waits for the owner to confirm the domain forwards)*
94. MKT-10: program links *(after BIZ-08)*
95. MKT-11: friend challenges *(after BIZ-08 and MKT-01)*
96. MKT-08: side-by-side progress photos *(parked until Phase 4 is done, then ready)*
97. MKT-12: one dated, sourced comparison page, `compare.html` *(owner yes 2026-11-08, D6; after BL-29 and MKT-14)*
   - *The testers' lower-priority findings (2026-12-06, owner "All recommended"). After the launch builds; none is a gate.*
   - 97a. **UX-103:** Year in Lifting stands on its own on Today (out of "3 notes", each stat once, sentence case, "estimated 1RM") *(ready; its window closes 31 Dec, so it's worth building only if the loop reaches it by about 20 Dec)*
   - 97b. **UX-104:** the drop offer fills its page at 402, and unfolded the right page follows the offered lift *(ready)*
   - 97c. **UX-105:** four labels: "isolation-leg", a stray "·", "Lean Bulk program" → "goal", "+2 sets" *(ready)*
   - 97d. **BL-120:** "Estimate nutrition" and "Find recipes" say why nothing happened with an empty field *(ready)*
   - 97e. **UX-106:** Food and Care lose their last blue *(ready)*
   - *The category audit (exercise-auditor, 2026-12-07; specs in `backlog.md` → "Category audit and 7-day Bodyweight").*
   - 97f. **BL-121:** the core holds (Chaturanga, Downward Dog, the L-sits, the chair, horse, bow, deep-squat and Warrior II holds) and Triceps Dip flag the joints they load, with matching swap entries *(ready; safety)*
   - 97g. **UX-107:** Learn labels `core` mobility moves "Mobility", "Stretch" or "Strengthen", as Care does *(ready; display only)*
   - *Share cards to pick from, and Settings without blue (2026-12-13, against v3.797; the owner's message; specs in `backlog.md` → "Share cards to pick from, and Settings without blue"; renders in `tools/design/share/renders/`).*
   - 97h. **UX-113:** Settings loses its last blue (the checkboxes' accent, the owned plates, the masterclass link, a chevron) *(ready)*
   - 97i. **UX-114:** Settings' profile form lines up: boxed selects, the unit beside Weight, training days full width *(ready)*
   - 97j. **UX-115:** the health-condition checkboxes are visible and the whole row is the tap target *(ready, after UX-113)*
   - 97k. **MKT-24:** share cards draw in the app's narrow display face on iPhone ("Archivo Display" at 68%) *(ready)*
   - *Clinical fixes before the clinician's review (exercise-auditor, 2026-12-13; owner "Fix first, then send"; specs in `backlog.md` → "Clinical fixes before the clinician's review"). The review document is regenerated after BL-136 and sent only then.*
   - 97k1. **BL-129:** Clinical rest — a written rest wins, and clinical rows get clinical labels and timers *(ready)*
   - 97k2. **BL-130:** The lighter week holds set counts on the medical and senior programs *(ready)*
   - 97k3. **BL-131:** Eccentric heel drops show no "stop 3–4 reps short" label *(ready)*
   - 97k4. **BL-132:** Shoulder rehab Day 1's Wall Slides stay below shoulder height *(ready)*
   - 97k5. **BL-133:** Weight fields match the equipment — off on band and bodyweight moves, on for the shoulder cable row *(ready)*
   - 97k6. **BL-134:** Senior Strength & Balance gets its own one-time clearance note *(ready)*
   - 97k7. **BL-135:** Bariatric Early Day 6's Bird Dog and Dead Bug — held as written, asked explicitly in the review *(ready as a generator change inside BL-137)*
   - 97k8. **BL-136:** The pelvic-floor cue no longer says "like stopping urine" *(ready)*
   - 97k9. **BL-137:** The clinical-review generator lives in `tools/clinical/` *(ready)*
   - *Bring your own routine, part 2 (design-engineer with the exercise-auditor, 2026-12-13; owner: both schedules, every upload type, before launch; specs in `backlog.md` and `planning/specs/`; renders in `tools/design/byo2/renders/`).*
   - 97k10. **BL-138:** Your week: a routine can run on set weekdays, and Today opens on today's workout *(ready; stored-data change, the owner confirms in the builder session)*
   - 97k11. **UX-116:** The week view: Mon to Sun, set weekdays or in order, copy a day *(ready (after BL-138))*
   - 97k12. **BL-139:** Your own rows can set their rest, an RPE target and a note *(ready; stored-data change, the owner confirms in the builder session)*
   - 97k13. **UX-117:** The day editor: each row has sets, reps, rest, RPE and a note, and rows can be grouped *(ready (after BL-139))*
   - 97k14. **BL-143:** The library gains the common lifts imports keep hitting *(ready)*
   - 97k15. **BL-144:** Import aliases: "chin up" is a Chin-up, and "Lateral Raise (Dumbbell)" matches *(ready)*
   - 97k16. **BL-140:** Read a written routine: text in, a draft out *(ready)*
   - 97k17. **UX-118:** Bring your routine: Paste, and a review where nothing saves until Start *(ready (after BL-140 and UX-116))*
   - 97k18. **UX-120:** Edit a routine after starting: the week view as the editor *(ready (after UX-116))*
   - 97k19. **BL-141:** Upload a .txt, .csv or Word file, read on the phone *(ready)*
   - 97k20. **UX-119:** Photo or PDF? Copy its text with Live Text, then paste *(ready)*
   - 97k21. **BL-142:** "Read it for me": a photo or PDF read with your own key *(ready)*
   - 97k22. **UX-121:** The day rail and day sheet read your week *(ready (after BL-138))*
   - 97k23. **BL-145:** Distance rows say "m" or "km", not "reps" *(ready)*
   - (owner, 2026-12-14, "Poster first": 97m MKT-26 is built before 97l MKT-25.)
   - 97l. **MKT-25:** a swipeable set of card styles to pick from before sharing, remembering the last one *(ready; owner "Go on the picker", 2026-12-13)*
   - 97m. **MKT-26:** style A, the poster (Today's cover as a story; the default) *(ready; owner "Go on the picker", 2026-12-13)*
   - 97n. **MKT-27:** style B, the plates *(ready; owner "Go on the picker", 2026-12-13)*
   - 97o. **MKT-28:** style C, steps from the lead lift's history *(ready; owner "Go on the picker", 2026-12-13)*
   - 97p. **MKT-29:** style D, the receipt *(ready; owner "Go on the picker", 2026-12-13)*
   - 97q. **MKT-30:** the bib, for running and cardio days *(ready; owner "Go on the picker", 2026-12-13)*
   - **Store apps (owner, 2026-12-23, relayed):** Android first, then iOS. iOS builds use a rented cloud Mac, and the Apple account waits for the LLC (Play stays personal, D9(f)). The web-app side is three items; the Capacitor shell stays outside the loop.
   - 97r. **BL-169:** the rest-timer alert, hardened and tested, through one sink the store app can take over (the web can't wake a locked phone without a push server; the card says so) *(ready; no stored data)*
   - 97s. **BL-170:** store-app mode: `isStoreApp()`; no service worker, update banner or install hint inside the shell; the notification seam *(ready; no stored data)*
   - 97t. **BL-171:** bring your data: the store app's first screen offers the web app's backup through the existing import *(ready, after BL-170; no new stored data)*
   - **Review fixes (owner, 2026-12-24, relayed: QA "Fix all 8"; audit "Fix all 23"):** one PR each, in this order; cards BL-172 to BL-209, reports in `planning/reviews/`.
     - 97u. **BL-172 (QA F1):** the restore's failure message, readable and in the warning colour *(ready; no stored data)*
     - 97v. **BL-173 (QA F2):** +30 s and Skip rest above the tab bar at every height *(ready; no stored data; contact sheet)*
     - 97w. **BL-181 (audit S1):** programmed moves flag the joints they load *(ready; render-time)*
     - 97x. **BL-182 (audit S2):** Depth Jumps come with their landing drill *(ready; appends and a render-time note)*
     - 97y. Then QA F3–F8 and the tooling note: **BL-174, BL-175, BL-176, BL-177, BL-178, BL-179, BL-180** *(ready; no stored data)*
     - 97z. Then the audit's history-safe fixes in card order: **BL-183, BL-184, BL-185, BL-187, BL-188, BL-190 to BL-198, BL-200 to BL-208**, then ~~BL-209~~ (moved to 97y0, ahead of the foldable fixes), then **ENG-17** (the three flaky Chromium tests wait on real conditions; coordinator, 2026-12-26) *(ready; no stored data)*
     - **Foldable device findings (2026-12-25, coordinator-agreed; specs in `backlog.md` → "Foldables: the owner's device findings"):** slotted after BL-180 (97y) and ahead of 97z, because UX-130 fixes shipped work.
       - 97y0. **BL-209 first** (coordinator, 2026-12-25): the clinician questions (tooling only) are time-sensitive for the 8 January review, so BL-209 is built right after BL-180, ahead of 97y1, and leaves its place at the end of 97z.
       - 97y1. **UX-130:** the upright fold at 50lvh for the cover, the crease guide and Settings; harness at 669x869 *(ready; bug in shipped work; no stored data)*
       - 97y2. **UX-131:** upright Today as two pages, no stripe *(ready (after UX-130); owner picked the two-page design from the renders, 2026-12-25: "Yes, go with the two pages design")*
       - 97y3. ~~UX-132~~ *(superseded by UX-136, 97y7)*
       - 97y4. ~~UX-133~~ *(folded into UX-143, 97y14)*
       - 97y5. **UX-134:** resting, the clock's strip is the rest field *(ready; no stored data)*
       - 97y6. ~~UX-135~~ *(dropped 2026-12-25: the bar already reaches the glass's foot)*
     - **Foldables, every page and sheet (2026-12-25; specs in `backlog.md` → "Foldables: every page and sheet"):** after 97y5, ahead of 97z.
       - 97y7. **UX-136:** opening a sheet moves nothing behind it (the owner's "settings shift") *(ready, after UX-130; no stored data)*
       - 97y8. **UX-137:** upright, every sheet is the bottom page *(ready; no stored data)*
       - 97y9. **UX-139:** sideways, nothing crosses or clips at a page edge *(ready; no stored data)*
       - 97y10. **UX-138:** upright pages for every split tab *(ready; owner picked 2026-12-25: History's calendar on the bottom page, Progress split)*
       - 97y11. **UX-142:** Progress's strip bleeds to the screen edges upright *(ready; no stored data)*
       - 97y12. **UX-141:** sideways right pages: no stray hairline, no empty bands *(ready; Progress's column after a small render)*
       - 97y13. **UX-140:** upright finish and recap as a stacked spread *(ready; owner picked 2026-12-25: split, plate picture dropped upright only)*
       - 97y14. **UX-143:** the harness and Diagnostics know every viewport case *(ready; its harness half may go first)*
       - 97y15. **UX-144:** treat a broken visualViewport reading as missing (Coach pane, coach panel) *(ready; no stored data; specs in `backlog.md` → "Foldables: viewport guards from WebKit research")*
       - 97y16. **UX-145:** if 100lvh can't be trusted, fall back safely *(ready; spec corrected 2026-12-29: no `window.screen`; no stored data)*
       - 97y17. **UX-146:** harness shoots the Duo's outer screen (461×678); real-device labels *(ready; tooling only)*
     - *Needs the owner's own Go in the builder session, with a backup reminder:* **BL-186** (Pull B's repeated row), **BL-189** (wrong-muscle substitutes), **BL-199** (the second leg curl).
   - *Not slotted until the owner answers:* BL-122 (Dip → push), BL-123 (a `grapple` category), BL-124 (Wall Sit → core), BL-125 (Sprawl → grapple, after BL-123) and BL-126 (the 7-day Bodyweight plan, schema 17). Each gets a slot after 97g when approved.
   - **Next batch, pre-tester (2026-12-30; see "Next batch (pre-tester, 2026-12-30)" above):** after 97z, ahead of the gated 99.
     - 97z1. **BL-225:** an iPhone Home Screen copy's first run offers your Safari backup *(ready; no stored data)*
     - 97z2. **BL-226:** the install hint and the backup reminders export in one tap *(ready; no stored data)*
     - 97z3. **UX-147:** App Health Check says how the app is open *(ready; no stored data)*
     - 97z4. **BL-229:** the copied report carries the Storage and Backup rows *(ready, after UX-147; no stored data)*
     - 97z5. **BL-228:** App Health Check lists the last errors on this device *(ready; a device-only diagnostics key, §4a)*
     - 97z6. **BL-227:** App Health Check says when the app last updated *(ready; device-only diagnostics keys, §4a)*
     - 97z7. **BL-212:** a damaged profile list can be rebuilt from the profiles' own data *(ready, promoted 2026-12-30; rewrites the root list and keeps the damaged copy, §4a)*
   - **Post-tester batch and the tester lane (2026-12-31; see "Post-tester batch and the tester lane" above; process in `tester-intake.md` §5):** after 97z7, ahead of the gated 99. Taken in this order:
     - 97zA. **The tester lane, band A:** tester S1 cards the owner didn't hotfix, then S2 cards, in triage order. Each is added here by a triage PR as 97zA1, 97zA2, and so on.
     - 97z8. **ENG-23:** the robot walk-through takes the quick-start path and pins its tap count *(ready; test only)*
     - 97z9. **BL-245:** a restore that fails part-way puts back what was there *(ready; §4a, values that were there, only on failure)*
     - 97z10. **BL-246:** the restore question says what you would lose *(ready, after BL-245; no stored data)*
     - 97z10a. **BL-254:** seven clinical programs wait for a second reviewer ("coming soon"); anyone already on one keeps it *(ready, owner 2026-12-31; a launch build, merged in time for the Tue 19 Jan bundle; no stored data change)*
     - 97zB. **The tester lane, band B:** S3 cards, then S4 one-liners, as 97zB1, 97zB2, and so on.
     - 97z11. **BL-247:** the copied report's "Use so far" line *(ready; no stored data)*
     - 97z12. **BL-248:** the install hint says why the Home Screen copy is safer *(ready; no stored data)*
     - 97z13. **UX-149:** the first-steps card asks for a first backup *(ready; no stored data)*
     - 97z14. **BL-249:** the silent switch note on an iPhone *(ready; no stored data)*
     - 97z15. **BL-250:** Email this report *(blocked: O-9)*
     - 97z16. **BL-230:** the v18 copy edge cases *(needs-owner: who wins at the shared place; after Jan 5)*
     - 97z17. **BL-251:** Coach frames scaled to clip length *(needs-owner)*
99. **BIZ-29: Platestep Plus v1** (an offline signed licence, the Plus section, early-access programs, then coaching notes) *(owner yes 2026-11-23; after slots 89–92a are merged, and no sooner than 2027-02-01, so it ships around March 2027. A run also skips it until the owner records the public key.)* **Built early, v3.906 (PR #552; owner 2026-12-24: "Build it now", with no key yet and no notes): the licence check, the hidden Plus section, early access and the empty notes path. It is switched on when the owner pastes the public key.** *(Owner, 2026-12-31: Plus v1 is the program library alone. Coaching notes and other extras come later and aren't promised for Plus day, Tue 30 Mar 2027.)*
99a. **BIZ-34: the program gate and the trial clock, read from the log** *(owner "C", 2026-11-30; right after BIZ-29, no sooner than 2027-02-01. It ships inert: `PLUS_LAUNCH_DATE` stays `null`, so nothing is gated until 99b. It stores nothing new.)*
99b. **BIZ-33: the trial notices and the trial-end screen** (free program, Plus and free membership, at the same size) *(owner "C", 2026-11-30; after 99a. A run also skips it until the owner records `PLUS_LAUNCH_DATE`, announced at least 30 days earlier.)*

- ~~BIZ-25: move the app's origin~~ (parked: owner chose forward only, 2026-11-08);
- the BIZ-13 follow-up: own-cloud backup through the share sheet (no item written yet; it gets slot 98 when it is).
- **Not code here:** the store listing itself belongs to the Capacitor track.
- **Last owner decisions:** BIZ-23 and BIZ-24 (the coach plan and coach programs) are plan of record; no work before BIZ-21's T4.

### Merged, split, dropped
- **Merged:**
  - BL-06 into BL-05;
  - SAF-8 into BL-02;
  - MKT-04's stats builder into UX-09;
  - MKT-05 into UX-11 (as a variant);
  - UX-10's "AI insights moves below the evidence" clause into BIZ-06;
  - MKT-19's card mark into MKT-03.
- **Split:**
  - UX-06 into 06a and 06b;
  - UX-09 into 09a and 09b;
  - MKT-06 into 06a and 06b;
  - UX-01 into 01 and 01b;
  - MKT-03 into 03 and 03b;
  - BIZ-18's criterion 4 into BIZ-18a.
- **Shipped before D1:**
  - MKT-09's display rename (v3.515);
  - MKT-19's Sash icon (v3.516).
- **Dropped from the mock-ups** (no item, no evidence):
  - the numeric "Readiness 72";
  - "Add 2 sets each";
  - the 20-set ceiling on the ledger band.
- **Deferred or recommended "no":**
  - BL-30 (the ledger stays in Progress; parked, owner no 2026-11-08, D3);
  - BL-94, pasting a routine as text (parked 2026-11-30: it shares one parser with MKT-10, which waits on BIZ-08);
  - BL-95, copying a built-in program to edit (parked 2026-11-30: a copy freezes programs Phase 3 is still rewriting, and drops their gates);
  - MKT-15 (no attribution);
  - BIZ-14 (no hosted AI yet);
  - a sync server;
  - the wall of bibs (to the 2027 recap);
  - total load as a card's default number.

---

Owner: project-manager. Written 2026-11-07 against **v3.514** (`index.html:7622`, `sw.js` `VERSION` matches). Line numbers below are `index.html` at v3.514 unless a file is named.

Inputs:
- `planning/research.md` (market-researcher, 2026-11-07);
- `planning/program-audit.md` (exercise-auditor, 2026-11-07);
- `planning/toolchain.md` (skills-orchestrator, 2026-11-07);
- `HANDOFF-v59.md` through Addendum 41.

All three planning inputs were written against v3.514. **Alignment round (2026-11-07, v3.516):** v3.515 and v3.516 changed only the display name and the icon, with no program logic, so the themes below still hold. The line numbers have drifted by a few lines; re-grep them. The sequence above was revised per `planning/alignment/consensus.md`.

**Mission (owner, 2026-11-07):** "the best tracking app and the best workout plans according to the most up to date studies and proven workouts." Every theme below either makes tracking faster or more trustworthy, or makes the programming measurably better. Exercise demos stay parked (HANDOFF-v59 Addendum 41).

## Baseline at planning time
`bash check.sh` passed. All **198** `test-*.js` suites passed, with **0** failing (run 2026-11-07, v3.514). Every build run diffs against this.

## Corrections to the research's "missing" verdicts (re-checked by grep)
| Research said | What the code has | Effect on the plan |
|---|---|---|
| Food: "No recents list, copy-yesterday or saved-meal shortcut" | A whole-day **"Repeat yesterday"** exists: button `index.html:6313`, `updateRepeatYesterdayVisibility` 37668, click handler 37686. It only appears while the viewed day is still empty, and it copies the whole day. **Recents** and **saved meals** really are missing. Food entries carry no meal slot (breakfast/lunch), so "copy yesterday's breakfast" has nothing to key on. | The backlog extends Repeat yesterday (BL-19) instead of building a second copy feature. Recents (BL-18) is new. |
| Volume: "no set targets per muscle" | Targets exist, but they're coarse: `VOLUME_LANDMARKS` (45253) gives ranges per **category group** ("Chest & Shoulders", "Back", ...), and `volumeLandmarkLabel` (45262) labels them in `renderVolumeTrend` (45537). Counting is direct sets by exercise category (`MUSCLE_GROUP_MAP` 45233), so chest and side delts share one number. There are no per-muscle targets, no fractional counting and no feedback. | BL-20 adds a per-muscle ledger to the existing card. Nothing is built beside it. |
| Readiness: HRV imported but unused | Confirmed. `computeReadiness` (46843) takes no HRV input. HRV lands in `hrv-log` (46960). **New finding:** the importer maps both `rmssd` and `sdnn` to the same `hrv` series (46962). These are different metrics. A personal-baseline comparison is safe only while one source is used consistently. | BL-21 compares against the person's own baseline. The SDNN/rMSSD mix is flagged in BL-21's risk and is **not** fixed there. |
| CSV export / import: missing | Confirmed. Only a JSON backup exists (`exportDataBtn` 6248, handler 34159). The only CSV handling is the health importer (`parseHealthCsv` 47037). | BL-22 adds export; BL-29 adds import (needs-owner). |
| Trend weight and adaptive TDEE: missing | Confirmed. `renderSparkline` (40795) computes pace first-to-last; `computeTargets` (32973) is static Mifflin–St Jeor × activity. | BL-16 and BL-17 are ready; BL-27 needs the owner. |
| Plate calculator: "Has it" (~31753) | Found at the summit (2026-11-07): **gone.** Only its comment and `BARBELL_EXERCISES` / `isBarbellExercise` survive (31752–31769). There is no per-side maths. | UX-07's plate stack (`platesPerSide`) restores it, with zero taps. |
| RIR targets | Confirmed missing in the default mode. RIR appears only inside RPE mode (`rirFromRpe` 27393, badge 27756). | BL-12 |

Other facts found while checking, recorded as flags rather than fixed:
- `applyGoalVolume` (26659) and `computeSuggestedSet` (27812) have **no direct test coverage**. Neither does `CATEGORY_TO_REGIONS` (43894). BL-01, BL-02 and BL-03 will be their first tests.
- The mesocycle tag (`mesocyclePhaseTag`, 26741) will still say "Accumulation" on medical programs after BL-01 gates the modifier. That's a wording question for later, not part of BL-01.
- Day-level `note` renders only on rest days (`renderWorkout` 28566). The audit's SAF-5 suggestion, "a note on the first 4 weeks of wakeboarding/kite days", has no render path. BL-05 puts the prerequisite in the exercise cue instead.

---

## Themes, ranked

Scores run 1–5. Impact is impact on the owner's daily use; confidence is in the evidence and in the fix; effort is reversed, so 5 means smallest. **Rank = I × C × E.** Safety is ranked first regardless of score, by owner rule.

| Rank | Theme | I | C | E | Score | Backlog |
|---|---|---|---|---|---|---|
| 1 | **Program safety gates** | 4 | 5 | 5 | 100 (forced first) | BL-01 to BL-06, BL-05b, BL-13, BL-35, BL-36, BL-50, BL-51, BL-61, BL-62 |
| 2 | **Progression engine correctness** | 5 | 4 | 4 | 80 | BL-07 to BL-11, BL-15, BL-24, BL-34, BL-58, BL-83 |
| 3 | **Effort and volume programming** (RIR, per-muscle ledger, set autoregulation) | 5 | 4 | 3 | 60 | BL-12, BL-20, BL-30, BL-31 |
| 4 | **Nutrition you can trust** (trend weight, adaptive expenditure) | 4 | 4 | 3 | 48 | BL-16, BL-17, BL-27 |
| 5 | **Logging speed** (food) | 4 | 4 | 3 | 48 | BL-18, BL-19, BL-28 |
| 6 | **Program quality** (dose, frequency, selection, copy truth) | 4 | 4 | 2 | 32 | BL-14, BL-26, BL-37 to BL-40, BL-43, BL-46 to BL-48, BL-56, BL-57, BL-59, BL-60, BL-64 |
| 7 | **Recovery that understands lifting** | 3 | 3 | 3 | 27 | BL-21, BL-23, BL-32, BL-33 |
| 8 | **Portability and reliability** (including history truth) | 2 | 5 | 3 | 30 | BL-22, BL-29, BL-52 to BL-55, BL-63 |
| 9 | **Bring your own routine** (added 2026-11-30) | 4 | 4 | 3 | 48 | BL-87 to BL-93, BL-96 to BL-98, UX-74 (BL-94, BL-95 parked) |
| 10 | **Workouts in rounds** (added 2026-11-30: yoga flows, circuits, intervals, rehab sequences) | 4 | 5 | 3 | 60 | BL-99 to BL-106, UX-93 to UX-95 (UX-96 parked) |

Theme 7 sits above theme 8 despite the lower score. Readiness is seen every training day; import and export are one-off.

Theme 10 scores level with theme 3. Its three quick fixes (BL-99, BL-100, UX-93) are one parser or label each, so they run at once (72f2–72f4). The model and content (75f–75m) run inside Phase 3, because the yoga and circuit programs ship at launch.

Theme 9 scores level with themes 4 and 5. Its bug batch (BL-87 to BL-92) still runs early, at slots 72a–72f, because those are trust bugs in a feature that has already shipped. Its features wait until after BL-37 and BL-38.

### 1. Program safety gates
- **Problem:**
  - Goal volume and block accumulation add sets to ACL rehab, prenatal, hypertension and senior plans. ACL d4 goes from 3 sets per exercise to 5, and hypertension volume doubles (audit SAF-1).
  - RPE mode can prescribe RPE 9 to hypertension clients and on snatches (SAF-2).
  - Resting-region flags miss fingers, neck, calves and the knee on leg curls (SAF-3).
- **Benchmark:** no competitor programs clinical populations, so there is no best app to copy. The closest is Juggernaut AI's autoregulation, which has no clinical gating ([SensAI compare](https://www.sensai.fit/blog/juggernaut-ai-vs-rp-hypertrophy-vs-alpha-progression-2026)).
- **How we go one better:** a visible, test-enforced promise: "this plan never adds sets; load rises only in the smallest steps when sets felt easy". (Revised in the alignment round: BL-01 gates sets only, so SAF-8's load gate is folded into BL-02.) It's backed by a jsdom test over every `MEDICAL_STYLES` day (11352) × goal × week, plus BL-02's load-signal test. Clinical plans then follow their own tolerance-based `basis` text [AHA23][PREG19] (audit source keys).

### 2. Progression engine correctness
- **Problem:**
  - Double progression reads only the top set (`topSetOf` 27150, `buildPastSessions` 27530). A pyramid where only set 1 hits the top still says "add weight". This contradicts the app's own tip at 33105 (H-2).
  - The "performance" goal cuts Powerlifting 5×5 to 3×5 (H-1).
  - Readiness calls the prescribed week-4 RPE "fatigue" (H-7).
  - One bad session drops the load 7.5% (M-2).
  - Rest parsing reads "6×2min" as 2 reps and gives 240 s (M-1).
- **Benchmark:**
  - Hevy Trainer uses all-sets double progression ([Hevy help](https://help.hevyapp.com/hc/en-us/articles/38385724273047-Hevy-Trainer-Explained-How-It-Builds-Your-Workout-Program)).
  - Alpha Progression's per-set recommendations are its most-praised feature, but Pro-only ([hotelgyms](https://www.hotelgyms.com/blog/alpha-progression-the-gym-logger-app-from-germany)).
- **How we go one better:**
  - All-set double progression, free, with the reason shown in one line (the badge already explains itself).
  - Increments that scale with strength (BL-24), instead of Hevy's fixed jumps.
  - Every rule unit-tested against the coached rule it cites (GZCLP, Helms [PRAC]).
  - *(2026-11-25, usability test)* Only the lifter's own effort moves the weight: one-tap Log no longer saves an RPE nobody entered, so a set with no RPE never reads as "easy" (BL-83; owner's rule). Hevy and Strong don't autoregulate within a session at all; Alpha Progression's per-set advice does, behind Pro. Ours is free, set to set, and never raises on an echo.

### 3. Effort and volume programming
- **Problem:** in default mode no set has an effort target (H-5). Weekly volume is counted by coarse category with no per-muscle dose (`renderVolumeTrend` 45482).
- **Benchmark:** RP Hypertrophy adjusts weekly sets per muscle from pump, soreness and workload. It costs $34.99 a month ([rpstrength](https://rpstrength.com/rphypeapp)), and critics say beginners can't judge "pump" ([Dr. Muscle](https://dr-muscle.com/rp-hypertrophy-app-beginners/)).
- **How we go one better:**
  - An RIR target on every set [ROB24][REF23].
  - A per-muscle ledger with fractional counting [PEL] against roughly 10 or more sets per week [ACSM26].
  - Then a ±1-set weekly rule driven by **performance** (reps at load), with soreness only as a tiebreak.
  - Free, offline, with the reason shown. It stays out of clinical programs (theme 1).

### 4. Nutrition you can trust
- **Problem:** calories are set once from a formula (`computeTargets` 32973). Pace is computed first-to-last on raw weigh-ins (`renderSparkline` 40795), so one water-heavy morning swings the pace and the goal date (`describeGoalPace` 40780).
- **Benchmark:** MacroFactor estimates expenditure from intake plus trended weight, re-checked weekly. It needs 2–3 weeks of data ([help 109](https://help.macrofactorapp.com/en/articles/109-how-frequently-do-i-need-to-log-my-weight-for-the-expenditure-algorithm-and-weekly-coaching-updates), [V3](https://macrofactor.com/expenditure-v3/)). It has no free tier ([gainframe](https://gainframe.app/blog/macrofactor-review/)).
- **How we go one better:**
  - Free.
  - Shows the arithmetic ("intake 2,410 avg, trend −0.4 lb/wk → about 2,600").
  - Falls back to the formula until there's enough data, and says why.
  - Keeps `computeDeficitGuardrail` (14446) as the floor.
  - Trend smoothing follows the published Hacker's Diet exponential moving average ([fourmilab](https://www.fourmilab.ch/hackdiet/), the 10% smoothing constant; checked from memory, unverified this session).

### 5. Logging speed (food)
- **Problem:** every food after the first needs search → select → add. Repeat yesterday works only on an empty day and copies the whole day (37668–37702). There are no recents and no saved meals.
- **Benchmark:** MacroFactor competes on tap counts with its "Food Logging Speed Index" (self-reported, [FLSI](https://macrofactorapp.com/fastest-food-logger-2025/)). MyFitnessPal paywalls the barcode scanner ([unstar](https://unstar.app/blog/is-myfitnesspal-premium-worth-it-paywall-app-reviews-2026)).
- **How we go one better:**
  - One-tap recents, alongside our existing free barcode (`lookupBarcode` 35155) and photo logging.
  - **Tap counts asserted in tests,** so speed can't regress unnoticed. MacroFactor publishes its counts; we enforce ours.
- **Set logging is already 1 tap** (`renderSetChips` 30776), so no set-logging work is planned.

### 6. Program quality
- **Problem:**
  - Low day-count bodybuilding variants dose chest at 3 sets a week (H-3).
  - Bodybuilding claims twice-a-week frequency that it doesn't deliver (H-4, overview at 9789).
  - Strength & Size has arms, side delts and hamstrings below the minimum (H-6).
  - Some cue copy contradicts the evidence (L-1, audit §4).
- **Benchmark:** Boostcamp's program library and RP's 45+ premade plans ([GarageGymReviews](https://www.garagegymreviews.com/boostcamp-review), [rpstrength](https://rpstrength.com/rphypeapp)).
- **How we go one better:** every program is computed against fractional per-muscle dose [PEL] and cited in-app (`content-citations.js`, `PROGRAM_SOURCES`). Copy is fixed now (ready). Slot rewrites wait for the owner, because history is keyed by position (`exKey` 26990).
- **Later, not yet in the backlog:**
  - Powerlifting top single at RPE 8 with −10% back-offs, plus a meet-peak block;
  - Olympic % bands and a miss counter;
  - athletic jump/sprint metrics;
  - running, cycling and swimming progression (now itemised as BL-43, BL-46, BL-47 and BL-48; audit fold-in, 2026-11-08);
  - bodyweight progression ladders (H-8 second half);
  - a plateau playbook (research #6).

  Each will be planned after the first 15 items ship.
- *(2026-12-06, home audit, tier (b))* **Home programs stay home.** Bodyweight was Push / Pull / Legs once a week with a bar-only pull day, and Swap offered Bench Press and Lat Pulldown. BL-111 to BL-114 keep swaps, focus rows, the quick start and the cards honest about equipment; BL-118 and BL-119 rebuild Bodyweight as full body at 2–3 days and upper/lower at 4+, with floor, chair and table ladders. **Benchmark:** the r/bodyweightfitness Recommended Routine, which progresses each movement by a written ladder (a community routine, not an app; not re-checked this round). **One better:** the ladder step is suggested from the lifter's own two sessions, inside the same log as their gym work.

### 7. Recovery that understands lifting
- **Problem:** `computeReadiness` (46843) ignores imported HRV. Readiness only flags; it never changes the session.
- **Benchmark:** Athlytic is called "a better Whoop" on an Apple Watch people already own, but its targets "do not take into account muscle fatigue" ([appshunter](https://appshunter.io/ios/app/1543571755/reviews)). WHOOP's Strength Trainer gets UX complaints ([the5krunner](https://the5krunner.com/2026/02/28/new-whoop-strength-trainer-update/)).
- **How we go one better:** readiness that knows the actual sets, RPE, pain regions **and** HRV against a personal baseline. The baseline method is a 7-day rolling ln rMSSD vs baseline, after Plews et al. 2013, Sports Med 43:773 (doi 10.1007/s40279-013-0071-8; cited from memory, **unverified this session**). Its advice lands in the set chips, not as a separate score.

### 8. Portability and reliability
- **Problem:** history can leave only as JSON and arrive only from our own backup.
- **Benchmark:** Hevy reportedly imports Strong CSVs (second-hand, [setgraph](https://setgraph.app/ai-blog/hevy-vs-strong)).
- **How we go one better:**
  - A Strong-style CSV export, so leaving is easy too. That builds trust.
  - Import with a review step for unmatched exercise names.
  - PRs rebuilt through the existing `reconstructAllPRs` (41641).

### 9. Bring your own routine
- **Problem (v3.701):**
  - There's no first-run path for a lifter who arrives with a routine.
  - A 4 × 6 routine takes about 110 taps, 48 typed fields and a relaunch (the day picker crashes after a create).
  - The engine rewrites the routine's sets: goal volume, the block, ±1 set per muscle and a scheduled 55% deload.
  - Lower-case names miss the library, so those rows lose their warm-ups, RIR label and load step.
  - Imported history never becomes a routine, and a lift logged only in another custom routine doesn't follow it.
- **Benchmark:** Hevy's routine builder, a searchable library with sets pre-filled. Both Hevy and Strong cap free routines, at 4 and 3 (`research.md`, the competitor table). Hevy's own double progression needs Trainer (`research.md`, the progression table).
- **How we go one better:**
  - Up to 12 routines free.
  - The routine runs as written, and every day still gets a suggested next set from double progression within the lifter's own rep range, plus PRs, e1RM and the load step.
  - The app's periodisation is one opt-in switch per program.
  - An imported routine becomes a program in one review.
- **Not built:** a blank, freeform "just log" mode (market-researcher: every custom day keeps a suggested next set).


### 10. Workouts in rounds
- **Problem (v3.709, measured with the real functions):**
  - Only pairs exist (`superTag`, `groupIntoUnits` index.html:28428, `assembleSupersetPair` 31941), so a yoga flow runs one pose's sets, then the next.
  - Rest fires after nearly every set (`wireSetsBlock` 36184–36199): 45 s after each Sun Salutation, 30 s after each Downward Dog hold, and 90 s labelled "Hypertrophy · isolation" after each 20 s Tabata bout. The protocol's rest is 10 s ([Tabata 1996](https://pubmed.ncbi.nlm.nih.gov/8897392/)).
  - The cover fills the set count for a dose (`coverTimedValue` 34477): "5 breaths ×3" fills 3, and "5 rounds" logs 25.
  - "4×2min" reads as reps (`getSetFieldUnit` 28252), and hold chips read "×30s/side" (`renderSetChips` 34727).
- **Benchmark:**
  - Hevy builds a circuit as a superset of any length, and its help tells you to put the rest timer on the last exercise ([Hevy help](https://help.hevyapp.com/hc/en-us/articles/36954623739415)). It's set up by hand, per routine.
  - Seconds Pro is a paid interval timer with spoken interval names and warnings ([App Store](https://apps.apple.com/us/app/seconds-pro-interval-timer-for-hiit-tabata/id363978811)), but it logs nothing.
  - Down Dog (4.9 stars, 323K ratings, [US App Store](https://apps.apple.com/us/app/-/id983693694)) guides yoga by the clock, with an adjustable hold length, but isn't a training log.
- **How we go one better:**
  - The program says it's a flow, circuit or interval. Nobody sets up the rest, and it fires once per round.
  - One tap per pose, with "Round 2 of 3 · Pose 3 of 5" and the next pose named, or the whole round in one tap.
  - An interval countdown that logs each bout as it ends.
  - Progression that fits the kind: none for flows, reps then rounds for circuits, rounds only for intervals, and never automatic on clinical and senior programs.
  - Storage unchanged: a round is set *r* of each exercise, so history, PRs and export keep working.

---

## Release shape
- **Now (ready, BL-01 to BL-26):** safety, then correctness, then the first step of each bar-raiser. All are render-time or read-only, with no stored-data change.
- **Owner decisions (BL-27 to BL-40):** each is one version once approved. Each has a one-line question in `backlog.md`.
- **Process:** one item per build run, as a PR into `Branch-1`, following `planning/toolchain.md` §6. Nothing goes live without the owner's yes.

---

## Business priorities
Added by the business-manager, 2026-11-07, against v3.514. Reasoning and evidence are in `planning/business.md` §5–7; items are in `planning/backlog.md` → "Business (BIZ)". These are re-rank requests for the project-manager, not edits to the table above.

**North star:** weekly active trainers, meaning people who log at least 2 training sessions in a calendar week (business.md §4). Today the scores above weight "impact on the owner's daily use". For a public product, activation and data trust matter as much, because a stranger who never logs a first set, or loses a month of logs, never reaches any of the bar-raisers.

**Requested build order:**
1. **Safety stays first** (BL-01 to BL-06). It's also the prerequisite for any public listing (BIZ-15).
2. **First launch next, ahead of the bar-raisers (BL-16 onward):** BIZ-02 (one name, asked once), BIZ-01 (3-question quick start), BIZ-03 (placeholder calorie target labelled), BIZ-05 (first-set load hint). Each is small and render-time; BIZ-01 is the largest.
3. **Data trust:** BIZ-04 (first backup nudge after 3 sessions) and BL-22 (CSV export) move up. BIZ-10 (install hint) sits with them, because a Safari-tab user is the most at risk of losing data.
4. **Honesty and presentation, slotted between larger items:** BIZ-06 (AI entry points say they need a key), BIZ-07 (truthful metadata and README), then BIZ-17 (the first screen says what the app is; ship it after BIZ-07 so they match), and BIZ-09 (on-device first-month summary).
5. **Theme 8 (portability) should rank above its score.** For switchers from Strong and Hevy, import (BL-29) is the door in and export (BL-22) is the trust signal. Recommend the owner approves BL-29.
6. **Hold new verticals.** Lifting first, food second; nothing new beyond the backlog until weekly active trainers can be measured (business.md §5.7).

**Owner decisions, in priority order** (each has its question and a recommendation in the backlog):
1. BIZ-12: go public (Play first via the Capacitor build) and under what name. Unlocks BIZ-08 and BIZ-16.
2. BIZ-16: a plain-language privacy policy page.
3. BIZ-15: clinical acknowledgement and claims review before any listing.
4. BIZ-11: the free/paid line (the owner has chosen "free at launch, subscription later"; business.md §3).
5. BIZ-08: the app's address on share cards.
6. BIZ-13: off-device backup (own iCloud or Drive first).
7. BIZ-18, BIZ-20: the "What's free" note and the founding promise, published together at launch.
8. BIZ-21, BIZ-22: the switch-on triggers and the payment path.
9. BIZ-14: hosted AI (recommend not yet; it's the first subscription candidate).

**Revised money model (business-manager, 2026-11-07, after the owner chose "free at launch, subscription later").** Re-rank requests for the project-manager:
- **Nothing in the build sequence moves for money.** There's no billing or server code until BIZ-21's six triggers hold (business.md §3.5). This replaces summit R3's "90 days of retention data" rule; please note it in R3.
- **Add BIZ-19 (ready, small) to Phase 2 or 3,** after MKT-17 if possible so they share one corpus pass. It's the on-device "Training since" date that makes founding-member eligibility provable without accounts.
- **Phase 5 gains BIZ-18 once approved:** the "What's free" note ships with BIZ-16 and MKT-14, so the promise is public before any paid plan exists.
- **Guard the free list in every later item:** no quotas, locks or "Pro" labels on logging, programs, progression, history, charts, food, backups or BYO-key AI. BIZ-18 criterion 4 tests for it. *(Revised 2026-11-30, owner "C": "programs" now means the free-forever programs: Strength & Size, Bodyweight, Mobility & Flexibility, every Medically Modified style and Senior Strength & Balance. Only the 20 library programs *(21 from 2026-12-24: Hybrid Movement and Desk Worker / Posture are in Plus)* may carry BIZ-34's Plus label.)*
- **The Capacitor dependency:** store billing (BIZ-22, path A) needs the native build to support it. That effort is owned elsewhere; this is recorded only so nothing here waits on it by mistake.

**Money model answered (business-manager, 2026-11-23; owner "1-6 yes", "Call it Plus"; plan in `planning/monetization-2026-11.md`).** Applied to the sequence above:
- **BIZ-18 (slot 92) is unheld** and ships BIZ-27's paragraph, which names Platestep Plus.
- **BIZ-28 is slot 92a** (Phase 5, after BIZ-18). It also waits for the owner's Stripe link and the LLC steps (BIZ-32, owner action O7), so the first income can land at the December web launch.
- **BIZ-29 is slot 99** (Platestep Plus v1): after the launch builds, and no sooner than 2027-02-01. Its coaching-note content needs the exercise-auditor's review time in January and February.
- **Nothing in Phases 0–4 moves.** No shipped feature becomes paid.
- **BIZ-21's six triggers still gate hosted AI and sync** (BIZ-13, BIZ-14, Plus v2). T1 and T3 no longer gate Plus v1.

**Hybrid membership adopted (business-manager, 2026-11-30; owner "C"; reasoning in `planning/trial-paywall-2026-12.md`).** Re-rank requests for the project-manager:
- **The free list is fixed at launch** and never shrinks:
  - logging, your own routines, history and charts, food, health, backup and export, BYO-key AI;
  - Strength & Size, Bodyweight and Mobility & Flexibility;
  - every Medically Modified style and Senior Strength & Balance.
  
  Any later item that labels, gates or limits one of these is out of scope, and BIZ-34's test and the free-list guard fail it.
- **BIZ-35 is slot 72f1** (was 91a, then 89a; owner "2 yes", 2026-11-30: before the Phase 3 gate, as the next build after the routine bug batch), well before BIZ-18 at 92. The README promise changes there, together with the page metadata, the manifest and the first screen, because two suites pin the five copies as one string. Today's line stays true until Plus goes on sale.
- **BIZ-34 is 99a and BIZ-33 is 99b,** right after BIZ-29. Both wait for 2027-02-01. BIZ-34 ships inert, and BIZ-33 switches the gate on with the owner's recorded launch date. **No paywall goes live without the trial notices.**
- **Nothing in Phases 0–4 moves,** and no program a user has today is taken from them. Anyone who logs a set before Plus launches keeps every program (BIZ-20's 2026-11-30 note).
- **Owner actions before 99b:** record `PLUS_LAUNCH_DATE` and announce it at least 30 days ahead; get the clinician's read (BIZ-15) of the "What's free" clause naming the medically modified and senior programs; and have counsel read the rewritten paragraph with the privacy page. *(2026-11-30, project-manager: both reads now come before the owner merges BIZ-18 at slot 92, not before 99b, because BIZ-18 publishes the clause in the README on merge. See the public-copy gate in Phase 5.)*

**Foldables (business-manager, 2026-11-30, against v3.701; reasoning in `business.md` §9).** Re-rank requests for the project-manager:
- **The foldable defects go ahead of BL-52** (slots 61a–61h as written; now **72g–72q**, after the routine bug batch, by the build-automator's review the same day: see the note at 72g). The owner is the one confirmed user, the Duo is his daily device, and unfolded v3.701 hides text, puts the cog under the clock and puts Log set off screen. The fixes are small, open-posture-only CSS with no data change, so they shouldn't wait in a stack behind migration PRs he reviews slowly. If he'd rather the migrations go first, move 72h–72q to just after 75; UX-92 (written as UX-74) can stay.
- **TOOL-03 is the one dependency outside the loop.** Please get it built (by the design-engineer, as TOOL-02 was) before the 2026-12-01 runs. Until it merges, the loop skips UX-75 to UX-81 and goes on to BL-52 as before, so nothing stalls.
- **Foldable polish waits for the launch gate** (86a–86g), with UX-85 first because Google Play requires state kept through fold and unfold from April 2027, and foldable screenshots on every listing ([Android Developers, 2026-11-18](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards)). Tell the Capacitor track's owner about that date; this plan doesn't assess their build.
- **UX-15 stays last.** Every new UX item sits before slot 87. *(Build-automator, 2026-11-30: UX-15 shipped in v3.702, PR #301, so nothing sweeps after these items. Each removes what it replaces.)*
- **Nowhere:** the propped camera form check, drag between pages, and hinge or tabletop detection (iOS exposes none of it).
