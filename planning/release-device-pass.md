# Release device pass

The standing iPhone and Duo checklist, run on the test site (test.platestep.app, installed as "Platestep Test") before a release PR is merged. It's reused every release and changed only through the change log at the end. The 5-minute phone check in each release PR is the short version; this is the full pass.

Drafted by the Duet assistant on 2026-12-28 against release-next v3.965 (live Branch-1 v3.938). The labels are copied from the app's text. It hasn't been run on a real device yet, and the wording of the iOS download sheet is unverified.

## Recording a run
Record: Checklist (Release device pass v1), the release version and PR number, the test-site version seen (v____ · schema v__), the device and OS for the iPhone and the Duo, the date, and one result line per step ID (for example "I-7 P", "I-12 F: dialog said 0 items", "D-9 S: no foldable change").

P is pass, F is fail, S is skipped (say why). For a fail, write what you did and what you saw, with a screenshot if possible. A fail on a step marked **(data)** holds the release; other fails go to the coordinator as notes. Run the steps in order, because the update steps need the copy from the last pass.

## Before you start
- **P-1** Open the release PR. Note the version, the Undo-safe line, and its "Device checks on the Duo" lines (D-12).
- **P-2** Wait for the test site to mirror release-next (about 20 minutes after a merge). Safari shows the TEST banner, and Settings → Data & maintenance → App Health Check → Run check ends with "App v<release> · schema v<n>".
- **P-3** First pass on a device: start at I-10 and skip I-12 and I-13, logging 2–3 sets instead. On the Duo, skip D-1 to D-3.
- **P-4** If the release says Undo-safe: no, import a copy of a real backup into the old test copy before I-1.

## iPhone: the update prompt (on the copy from the last pass)
- **I-1** With the network on, open the app from the Home Screen (switch away and back once if needed). Expect: Update ready (or Finish the update), with Reload now and Later.
- **I-2** Start today's workout, type a weight without logging it, tap Later. Expect: the banner closes, no reload, the typed weight kept. **(data)**
- **I-3** Close the app from the app switcher and reopen it. Expect: Update ready is back.
- **I-4** Log one set, tap Reload now. Expect: Updating…, one reload, then "Updated to v<release>" with More info and Dismiss; the set is still there. **(data)**
- **I-5** Tap More info. Expect: What's New lists this release (the newest five at most).
- **I-6** App Health Check → Run check. Expect: Build freshness "Up to date (v<release>)"; Service worker active, "cache v<release>", exactly one cache (never "2 caches, expected 1"); History, Progress and the profile unchanged. **(data)**

## iPhone: backup export (old copy)
- **I-7** Settings → Data & maintenance → Backup & restore your data → Export my data (backup as JSON). Expect: it saves to Files, the button reads Downloaded, and a note says API keys aren't included. **(data)**
- **I-8** Run "Check a backup file" on that file (it reads the file and changes nothing). Expect: the counts match, "exported … from v<release>", and "Nothing was imported or changed." **(data)**
- **I-9** Run App Health Check. Expect: the Backup row says "Last backup today."

## iPhone: install from the Home Screen
- **I-10** Delete the old icon. Its data goes with it, and I-7 is your copy, so never do this step without I-7 first. Open test.platestep.app in Safari and log one set. Expect: Today shows "Install it: Export My Data in your profile first, then Share → Add to Home Screen and import the file there…" with Hide.
- **I-11** Share → Add to Home Screen. Expect: the name is Platestep Test with the test icon; it opens full screen with the TEST banner, and the install hint is gone.
- **I-12** In the new copy: Backup & restore your data → Import backup (restore from JSON), and pick the I-7 file. Expect: "Restore backup … (N items, exported <date>)? This REPLACES everything…". Tap OK. **(data)**
- **I-13** Expect: "Restored N items — reloading…", then a reload; History, Progress, the profile settings and progress photos match. "couldn't be saved because this device's storage is full" or "N failed" is a fail. **(data)**

## iPhone: offline launch (new copy)
- **I-14** Open the app once while online and wait a few seconds. Turn Airplane Mode on and Wi-Fi off, then close and reopen it. Expect: the normal app, with the program, names, cues and fonts; never "Platestep is offline and no cached copy is available yet." **(data)**
- **I-15** While offline, log a set and open History. Expect: the set is there.
- **I-16** While offline, run App Health Check. Expect: Build freshness says "Offline — reconnect and try again", and the other rows fill in.
- **I-17** Turn Airplane Mode off, then close and reopen. Expect: the offline set is there once (not doubled), and there's no update banner. **(data)**

## iPhone: the release's own changes
- **I-18** Log a set, finish a workout, open History, and check each "What users will see" item in the release PR.

## Duo
The same WebKit as the iPhone. These steps check that everything is reachable in each posture, and the foldable layout. Use the Duo's copy from the last pass. The postures are folded, flat (two pages, left and right) and upright (two pages, top and bottom).

- **D-1** Flat, network on, open from the Home Screen. Expect: Update ready is readable and not across the crease; Reload now and Later are tappable.
- **D-2** Log a set, tap Reload now. Expect: one reload, then "Updated to v<release>" with tappable More info and Dismiss; the set is kept. **(data)**
- **D-3** Upright, App Health Check. Expect: Up to date, one cache.
- **D-4** Turn Airplane Mode on, then close and open the app once in each posture. Expect: it opens every time with no blank or black screen, and the tab bar (or the rail when flat) is reachable. **(data)**
- **D-5** Turn Airplane Mode off. Flat, tap Export my data, then Check a backup file. Expect: Settings is on the right-hand page, the buttons are reachable, the file saves, and "Nothing was imported or changed." **(data)**
- **D-6** Folded, start today's workout. Expect: the next set and Log set are reachable.
- **D-7** Flat, App Health Check → Show crease guide. Expect: 10 seconds of lines at the middle and the page edges, with no text or button between them.
- **D-8** Flat, tap Settings, Search and Coach. Expect: each one opens, and each page scrolls on its own while the other stays put.
- **D-9** Upright, open Today, History and Progress. Expect: two pages, the fold in the gap, nothing on the fold.
- **D-10** Upright, open and close Settings. Expect: it opens as the bottom page, and nothing behind it moves.
- **D-11** Type a weight without logging it, then fold and unfold. Expect: the same exercise, the number kept, and an open sheet still open. **(data)**
- **D-12** Run the release PR's "Device checks on the Duo" lines. If there are none, mark it S.
- **D-13** App Health Check → Run check, upright and then flat, with a photo of the Screen row each time. Expect: "open posture: yes" when flat; "viewport seen:" gains an entry after turning.

## What a broken update can cause, and which steps catch it
- **A stale service worker** (VERSION and APP_VERSION drift, or the worker never installs): no banner (I-1, D-1); "STALE — running v…, server has v…" or "2 caches, expected 1" (I-6, D-3). The fix is App Health Check → Force refresh, which clears the caches and the worker but never data.
- **A reload mid-workout:** an update applies only on Reload now, so any reload you didn't ask for is a fail (I-2, D-11).
- **Lost local data on update:** there's no server copy. Releases marked Undo-safe: no change stored data, so run them over a real backup (P-4) and check I-4, I-6 and I-13 closely. Quick undo is only safe for Undo-safe: yes releases. When an undo build ships, run I-1 to I-6 on it: expect Update ready but no "Updated to" banner, with the data unchanged.
- **Storage eviction:** iOS can clear a Safari tab's storage, so a Storage row reading "not eviction-protected" on the iPhone is expected, not a fail. The Home Screen copy keeps separate storage, hence export then import (I-10 to I-13). Export is the only protection, and I-7, I-8 and D-5 prove it works.
- **Storage full:** a red "Storage is full" banner with Export now. Any sighting, or import items that weren't saved, is a fail (I-13).
- **The wrong site's data:** the test site is separate and starts empty. P-4 and the backup round trip are the closest stand-in for real history.

## Change log
- **v1 (2026-12-28):** first version, against release-next v3.965. Sources: sw.js (network-first shell, one cache per version); the update banner, install hint, Backup & restore and App Health Check in index.html; automation §4b (test site, Undo-safe, quick undo); and the Duo device-check lines in release PR #594 (v3.937, v3.938). D-6 to D-11 come from shipped foldable work. The Duo PR lines say "Settings → Diagnostics", but the app labels it App Health Check, so this checklist uses the app's label.
