# Tester feedback intake

How a test user reports a problem, and how a report becomes a backlog card. Drafted by the Duet assistant on 2026-12-28, checked against v3.938 (index.html, planning/soft-launch.md). It builds on soft-launch.md §2.3: reports come by group chat or email (support@platestep.com once O-9 works), with no form service, and the owner keeps one line per issue, carded on Sundays, with no tester names.

## 1. What a tester sends
- What they were doing and what happened instead (1–2 lines).
- A screenshot, or a short recording if something moves.
- A screenshot of Settings → App Health Check after tapping Run check.
- Optional: "Did this start right after an update?" and "Icon or Safari/Chrome?"

Anything showing body data goes to the owner privately.

**Text for the tester guide** (to replace the line in step 5 of soft-launch.md §3.2):
> Something odd? Send me three things: what you were doing and what happened, a screenshot or screen recording of it, and a screenshot of Settings → App Health Check after you tap Run check. If it started right after "Update ready", say so. Anything showing your weight, photos or health details, send to me privately rather than to the group.

**Privacy:**
- Crop out the name, weight and measurements, progress photos, health conditions, cycle tracking, the AI coach chat, and any body data on a share card the tester didn't choose to show. The Health Check screen is safe as it is.
- Recordings: mic off, Do Not Disturb on.
- Never send backup files in the chat. The owner asks for one privately and deletes it afterwards.
- Reports keep the tester's words but not their names. Pictures enter the public repo only cropped, and only with the owner's OK.

## 2. Bug report template
The owner or the coordinator fills it in; anything unanswered is "not given".

```
Title: [Tab or screen]: [what goes wrong]
What the tester sees:
Steps to reproduce: 1. 2. 3.
Expected:            Actual:
How often: every time / sometimes / once so far
Testers affected: 1 / 2 or more
Started after an update: yes / no / not sure
App version (footer stamp): Platestep v___ · schema v__
Build freshness: Up to date / STALE, running v___, server v___ / other
Device and OS:       Install mode: standalone / browser
Screenshot or recording: attached, cropped / described / none
Data at risk: yes / no
Severity: S1–S4      Suggested priority:
Tester's words: "…"  Source links:
```

**Severity** (tied to the soft launch's stop-ship rules):
- **S1, stop-ship:** a lost, corrupted or silently changed log; a backup that won't restore; a crash or blank screen on first run, logging a set, import, an own routine, a finished session or backup/restore; a share card showing body data the user didn't choose.
- **S2, wrong advice:** a wrong weight, rep, rest or round count. It becomes S1 if two or more testers see it.
- **S3, in the way:** slow, confusing, or extra taps.
- **S4, looks off.**

**Two checks before carding:**
1. **STALE build:** the tester taps Force refresh and tries again. If the problem goes away, it's an update-delivery bug.
2. **iPhone in browser mode:** ask whether they normally use the icon. The icon and a Safari tab keep separate logs.

## 3. Worked example (invented)
- **Title:** Today: no rest-timer sound after a set when the iPhone is on silent.
- **Steps:** iPhone on silent, open from the icon, log set 3 of Bench Press, wait for the countdown.
- **Expected:** a tone or vibration at zero, or a note that silent mode mutes it.
- **Actual:** no sound; the recording shows 0:00.
- **How often, testers affected:** once so far, 1 tester.
- **Version:** v3.938 · schema v17, Up to date, standalone.
- **Data at risk:** no.
- **Severity:** S3, medium.

## 4. Options to card later (no code yet)
- **A. Copy report:** a button in App Health Check that copies a plain-text block: the stamp, build freshness, service-worker state, install mode, screen size, OS and browser, the date, then "What I was doing:" and "What happened:". It sends nothing itself, and includes no profile name, logs or API keys. Carded as BL-217, renumbered BL-219; built in v3.972. The Storage and Backup lines are BL-229 (2026-12-30).
- **B. Email this report** (after O-9): the same block as a mailto to support@, with the version in the subject. Carded as BL-250 (2026-12-31), `blocked` until O-9 works.
- **C. Last update:** a Health Check line showing the previous version and when the update applied. Carded as BL-227 (2026-12-30).
- **D. Recent errors:** the last five uncaught errors (message, version, time), kept outside backups like "viewport seen". Carded as BL-228 (2026-12-30), with quoted text scrubbed from messages.
- **E. The owner's note template:** section 2 kept as a note on his phone; no card needed.

**Not recommended:** GitHub issue templates (the repo is public) and form services (per §2.3).

## 5. The tester lane: how reports become cards (project manager, 2026-12-31)

This extends §2 and `soft-launch.md` §2.3; nothing above changes. It runs from the install weekend (Sat 9 – Sun 10 Jan) to the freeze (Fri 12 Feb). The planned work it competes with is `roadmap.md` → "Post-tester batch and the tester lane".

### 5.1 Cadence: twice a week, one step ahead of each bundle
- Reports come in whenever they come (group chat, text, email). The owner keeps his one line per issue, with no names (§2.3).
- **Triage happens twice a week:**
  - **Sunday evening**, after the Sunday questions (already the habit in §2.3), for the Tuesday release;
  - **Wednesday evening**, for the Friday release.
- At each triage, the owner or the coordinator fills §2's template for every new line and runs the two checks (STALE build, browser mode). The project manager turns what's left into cards in **one `claude/planning-*` PR per triage**. The builder reads `planning/` from `origin/release-next`, so a card is buildable once the owner merges that PR.
- **The bundle cut:** what's merged into `release-next` by Monday night goes in Tuesday's release PR; by Thursday night, in Friday's (`automation.md` §4b).
- **An S1 doesn't wait for triage.** The owner hears about it the same day (§5.2).

| Triage | For the release on | Notes |
|---|---|---|
| Sun 10 Jan | Tue 12 Jan | Install-weekend reports |
| Wed 13 Jan | Fri 15 Jan | |
| Sun 17 Jan | Tue 19 Jan | First Sunday check-in |
| Wed 20 Jan | Fri 22 Jan | |
| Sun 24 Jan | Tue 26 Jan | |
| Wed 27 Jan | Fri 29 Jan | |
| Sun 31 Jan | Tue 2 Feb | |
| Wed 3 Feb | Fri 5 Feb | |
| Sun 7 Feb | Tue 9 Feb | Last regular triage |
| Mon 8 Feb (exit review) | Fri 12 Feb, the launch release | Stop-ship only (§5.4) |

### 5.2 Priority rules
| Severity (§2) | What happens | Where it goes |
|---|---|---|
| **S1:** data at risk, logging broken, the app unusable | The coordinator asks the owner the same day: "Hotfix?" Only his own yes makes it a `claude/hotfix-<id>` from `Branch-1` (`automation.md` §4b). If data is at risk, he also texts the group: "Export a backup today, please." | **Yes:** hotfix. **No**, or it can wait two days: the top of the tester lane, in the next bundle. |
| **S2:** wrong advice (weight, reps, rest, rounds) | Next bundle. Two or more testers make it S1. | The tester lane's first band, ahead of the planned batch. |
| **S3:** slow, confusing, extra taps | The bundle after next, at the latest. | The second band, after the planned batch's P1 cards. |
| **S4:** looks off | The post-launch list, unless it's a one-line copy or CSS fix needing no visual review. | Post-launch, or the second band. |

- **One issue, one card.** A second tester with the same issue raises the card's "testers affected" count; no new card.
- **"Confusing" reports** need an outcome for the exit review (`soft-launch.md` §4): a card, a card the owner chose to defer, or a one-line "won't change" reason. The triage PR lists the won't-change lines.
- **Not a bug** (it's how the app is meant to work, or the STALE check fixed it): a reply to the tester, no card. A STALE fix is still carded once, as an update-delivery bug (§2).
- **Hotfixes on a tester's phone (owner, 2026-12-31):** from Mon 11 Jan to Sun 7 Feb a tester's device counts as "a device the owner uses" for data at risk and logging broken. "Unusable" counts only when two or more testers on the same kind of device hit it. Every hotfix still needs the owner's yes. The owner also confirmed the cadence (Sunday and Wednesday evenings) and the capacity rule above.

### 5.3 What a tester card looks like
- The next free ID: `BL-` for behaviour, `UX-` for looks.
- The title ends "(tester report, <date>, S<n>)".
- **Why:** the tester's words in quotes, with no name. Add the version and build freshness from their report, the device and install mode, "testers affected: n", and "data at risk: yes/no".
- **Then the usual parts:** acceptance criteria a jsdom test can check, a test plan with a sabotage step, files, risk, and stored data under §4a.
- **Status:** `ready`, or `needs-owner` with a one-line question and a recommendation (`automation.md` §4a).
- **Pictures:** cropped, and only with the owner's OK (§1).

### 5.4 Builder capacity kept for testers
- **From Mon 11 Jan to Thu 11 Feb, only four kinds of item go in the builder's queue:**
  1. tester cards;
  2. the post-tester batch (ENG-23, BL-245 to BL-249);
  3. the launch builds already in Phase 5, which are due by Thu 11 Feb;
  4. follow-ups the builder's own reviews find in those.

  **The project manager adds no other new planned cards in that window.** The planned batch is seven small items, about one run's work. That leaves most of the four weeks' builder time to the tester lane.
- **In each bundle, tester cards come first.** At least half of each bundle's items are tester cards whenever any are ready. Review follow-ups go after the S3 band unless they're P1.
- **The order the builder takes them in** is the roadmap's: band A (tester S1 that wasn't hotfixed, then S2), the batch's P1 cards, band B (S3, then S4 one-liners), then the batch's P2 and P3 cards. The launch builds keep their earlier Phase 5 slots and go first when they're unblocked.

### 5.5 The cutoff at the freeze
- **Sun 7 Feb:** the last regular triage. Its cards can make the Tue 9 Feb release.
- **Mon 8 Feb, the exit review:** only stop-ship cards (`soft-launch.md` §4) are added, at the top of band A. Go or no-go is Tue 9 Feb.
- **Thu 11 Feb:** the last merge into `release-next` for the launch release.
- **Fri 12 Feb to Wed 17 Feb, the freeze:** no release reaches `Branch-1` except a hotfix for an S1, and only with the owner's yes. `release-next` can still take merges, since merging there deploys nothing; they ship in the first release after launch, Fri 19 Feb. If go/no-go chose the Wed 24 Feb fallback, the fixes go in the Fri 19 Feb release as the launch release, and the next is Fri 26 Feb.
- **Reports after Mon 8 Feb** that aren't S1 go on a post-launch list, carded at the next triage after launch.
