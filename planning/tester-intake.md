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
- **B. Email this report** (after O-9): the same block as a mailto to support@, with the version in the subject. Not carded yet: it waits for O-9.
- **C. Last update:** a Health Check line showing the previous version and when the update applied. Carded as BL-227 (2026-12-30).
- **D. Recent errors:** the last five uncaught errors (message, version, time), kept outside backups like "viewport seen". Carded as BL-228 (2026-12-30), with quoted text scrubbed from messages.
- **E. The owner's note template:** section 2 kept as a note on his phone; no card needed.

**Not recommended:** GitHub issue templates (the repo is public) and form services (per §2.3).
