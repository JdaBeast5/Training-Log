# QA check: senior engineer fixes (ENG-1 to ENG-8) and click-through, 2026-12-24

**Build:** origin/Branch-1 at 80ee9eb, v3.905 (`APP_VERSION` = sw.js `VERSION` = 3.905). Detached worktree, now removed. Nothing in the repo was edited.
**Baseline:** `bash check.sh` passed: versions match, and all 431 `test-*.js` suites reported 0 failed.
**Method:** real Chromium through Playwright, with the app served over local HTTP. Viewports were 390×844 and 320×693, plus a size sweep for the rest-timer issue. Data was the visual-harness fixture (`tools/visual/fixture.json`: Jordan on Strength & Size with 9 weeks of logged sets, food, weight and sleep), seeded into localStorage. The clock was usually frozen at Mon 2 Nov 2026, 18:10 New York. Scripts and raw JSON results are in `/tmp/claude-0/s/684860262434/scratchpad/qa/`, and screenshots are in `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/`.

## Summary

| Fix | Result | Evidence |
|---|---|---|
| ENG-1 restore under quota (v3.857) and cancel (v3.879) | **Pass** on behaviour. The message the fix adds is mostly hidden on screen (F1). | Quota stub (2.5M chars) and a backup with two 1.5M-char photo strings. Status reads "Restored 113 items, but 1 couldn't be saved because this device's storage is full…". There is no reload, the storage banner stays up and `storageHealth.spilled` = [`progress-photo:legacy2`]. Same result in 2 runs. A normal UI export then restore says "Restored 112 items — reloading…", reloads, and Today renders with 7 exercises. Cancel says "Nothing was changed." and the key count is unchanged. `eng1.json` |
| ENG-2 schema moves under quota (v3.865) | **Pass** | Real app, real migrations, byte-quota stub. Three cases: v17 Bodyweight relocation with the destination spilling, v17 with the backup spilling, and the v3 combat `moveKey`. Each was launched, reloaded under the same quota, then reloaded after space was freed. The source is never deleted while its copy is only in memory, and the stamp stays at 16 or 2. Once space is free, the move completes (60 of 60 entries at the destination, stamp 17). The no-quota control completes on the first launch. `eng2.json` |
| ENG-4 offline after update (v3.858) | **Pass** | Real service worker. Deployed build B (3.906 with a marked content-exercises.js), tapped "Reload now", went offline and reloaded. Today renders with no errors. A cold offline launch in a new tab also boots on 3.906 with content B. The new cache holds all 3 content files. Online, the content always matched the shell: B with 3.906, C with 3.907, including while a worker was waiting. `eng4.json` |
| ENG-3 next-day resume (v3.859, v3.861) | **Pass**, with a gap past midnight (F3) | Playwright clock: open 23:00, hidden for 19 h, resumed 18:00. The log date moves to today and the label says Today. A set logs to 2026-11-03 and the rest timer starts (240 s). Also passes with `focus` fired before `visibilitychange`. A deliberate backdate (Yesterday) survives the resume. A long resume after a short one also moves the date. Each case ran twice. `eng3.json` |
| ENG-6 DST (v3.860) | **Pass** | TZ America/New_York vs UTC, cycle start 2 Mar 2026. The header reads Week 2 on 9 Mar and Week 3 on 16 Mar, identical in both zones. Cycle day is 8 on 9 Mar and 15 on 16 Mar. No `Math.floor(.../86400000)` sites remain. |
| ENG-7/8 wrong-shaped values (v3.862) | **Pass** for every per-profile family | 26 key families × 2 values (`null`, plus `{}` for lists or `[]` for objects) = 52 boots. Every boot reached `initEnd` with no `stepErrors`, Today rendered its exercises, every `VIEW_RENDERERS` view opened, and Settings opened, with no console errors. One root-level key outside the report's families still stops boot (F5). `eng7.json` |

**Did the experience improve?** Yes, overall. Logging, Undo, rest, +30 s, Skip rest, adjusting fields, the set sheet, swapping from the cover (v3.895) and from the list (v3.882), food search and add, History, Progress, More, Settings, and export and restore all worked. There were no console errors in any flow.
- Tab switches took 32–50 ms (v3.890's "under a fifth of a second" holds).
- Undo names a record ("Heaviest yet · Bench Press 200×6", v3.891).
- The streak banner keeps clear of Log set, the lift name and Adjust (v3.894).
- Food search sits under the day's numbers (v3.897).
- "ohp" finds Overhead Press (v3.871).
- Body goal reads "Not set" (v3.884).
- Age 9 gives "Saved, but Age wasn't: enter 13 to 100." (v3.879).
- The privacy policy link is present (v3.899).

The biggest remaining problem is F2: on common phone heights, Skip rest and +30 s sit under the tab bar while resting.

## Findings

### F1 (major): the restore's failure message is clipped behind the next button, and shown in green
- **Steps:**
  1. Settings → Your Profile → Import backup.
  2. Restore a backup larger than free storage. I used a quota stub, `/tmp/claude-0/s/684860262434/scratchpad/qa/backup-big.json`.
- **Expected:** the whole ENG-1 message is readable, in a warning colour: "…Don't log or change anything yet: free some space (Settings, Storage), then restore this backup again."
- **Actual:**
  - `#importDataStatus` is a `.status-msg`, which is fixed at `height:16px`. Its text is 64 px tall at 390 and 80 px at 320, so it runs under the "Check a backup file" button, by 36 px at 390 and 52 px at 320.
  - The instruction "Don't log or change anything yet…" is hidden.
  - The text is `--plate-green` (rgb 24,122,51), the success colour, and no `.warn` class is set.
  - The 2-line errors ("That file isn't valid JSON…" and "That doesn't look like a Platestep backup file…") also overlap the button by 4 px, in green.
  - Reproduced 3 times.
- **Screenshots:**
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/f1-import-status-w320.png`
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/eng1-quota-restore-run1.png`
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/f1b-verify-w390.png` (the 2-line error)
- **Code:**
  - CSS `.status-msg{… height:16px …}` (about line 3538). `#archiveWeekStatus` already has the `height:auto` exception.
  - The `importDataInput` change handler (about line 45894): the `failed > 0` branch and the early-return error branches.
- **Fix:**
  - Add `#importDataStatus{height:auto; min-height:16px;}` beside the `#archiveWeekStatus` rule.
  - In the handler, `statusEl.classList.toggle('warn', isError)`: set it on the failure and error branches, and clear it at the start.
- **Stored data or migrations:** none.

### F2 (major): while resting, +30 s and Skip rest sit under the tab bar on screens 701–843 px tall
- **Steps:** at 375×812 (iPhone X/XS/11 Pro/12 mini/13 mini) or any viewport 701–843 px tall, tap Log set on Today.
- **Expected:** +30 s and Skip rest are visible above the tab bar, as at 390×844 or on short screens.
- **Actual:**
  - Both buttons are under the tab bar: `elementFromPoint` at their centres returns `navLog` and `navHistory`, and only their top edges show. Skip rest's bottom is at 798 px at every height from 701 to 812, while the tab bar's top is at 653–764 px.
  - At 700 px and below, the short-screen rules (UX-109, UX-112) reorder the cover and the buttons fit.
  - At 844 it fits with no margin: Skip rest's bottom is at 798, the tab bar's top at 796.
  - Reproduced twice at 375×812. The sweep covered 700, 701, 740, 780, 812 and 844. The harness's `--toast` mode reports the same for `toast-rest-375`.
- **Screenshot:** `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/rest-375x812.png`
- **Code:** the cover's flex order CSS, about lines 1184–1198: `@media (max-height: 700px){ .cover.is-resting .cover-steppers{order:4;} }` (UX-112).
- **Fix:** while resting, put the next set's steppers after the rest actions at every height. Drop the `max-height:700px` condition on the UX-112 rule, or raise it to about 860px. Check with `node tools/visual/harness.js --toast` and a contact sheet.
- **Stored data or migrations:** none.

### F3 (minor): a session that runs past midnight gets no rest timer, and the date bar still says "Today"
- **Steps:**
  - (a) Open at 23:55 and log a set. Keep going past midnight without leaving the app, and log another set at 00:05.
  - (b) Or open at 23:30, log, lock the phone for 45 min, resume at 00:15 and log.
- **Expected:** v3.861 deliberately keeps the session on its start day (yesterday) until 2 h away, and the sets correctly land on 2026-11-02. The rest timer should still run for a live session.
- **Actual:**
  - `isBackdating()` is true after midnight, so every set after midnight starts no rest timer (`rest-timer-state` stays null).
  - The date bar still reads "Today", with no backdating style and no Today button, because nothing re-renders it at the rollover. Meanwhile `logDayLabel()` already says "Yesterday's".
  - Each case reproduced twice. After a later ≥2 h hide, the date moves correctly.
- **Screenshot:** `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/eng3-D-past-midnight.png` (set 4 logged at 00:05, no rest cover).
- **Code:** `isBackdating()` (about line 17328), used as the rest gate in `wireSetRow`'s save path (about line 43133, `… && !isBackdating()`), in the cover log path (about line 40861, `noRest = … || isBackdating()`) and at about line 40644. Also `refreshOnResume`, and the missing `renderLogDateBar()` call at the date rollover.
- **Fix:**
  - Add a "live session" check for the rest-timer gates only: `!isBackdating() || (logDateFollowsToday && selectedLogDate === dateKeyMinusDays(getTodayKey(), 1))`.
  - Have `refreshOnResume` call `renderLogDateBar()` whenever `dateMoved`, so the label is honest.
  - Whether the session's day should be kept past midnight at all is the owner's settled v3.861 call. This fix leaves that alone.
- **Stored data or migrations:** none.

### F4 (minor): cover set chips truncate at 360 px and narrower
- **Steps:** Today at 320×693 or 360 px wide, with logged sets.
- **Expected:** done chips read "✓ 185×5".
- **Actual:**
  - At 320, the done chips read "✓ 18…" and the pending ones "182.5…".
  - At 360, the done chips are still cut. 375 and wider are fine with this data.
  - A heavier set such as 182.5×10 will cut at wider screens too.
  - The lifter can't read what they logged. v3.876 added the ellipsis for long targets, but these aren't long.
  - Reproduced twice.
- **Screenshots:**
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/w320-01-today.png`
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/w320-02-resting.png`
- **Code:** the `.cover-chips` grid CSS (4 columns), and `renderCoverChips` / the `#upNextChips` builder.
- **Fix:** below about 370px, either drop the "✓" on done chips (the filled style already says done) or use 3 columns. A `font-size: clamp()` on the chip label would also work.
- **Stored data or migrations:** none.

### F5 (minor, robustness): a wrong-shaped root `trainingLog_user-list` still stops the whole app
- **Steps:** set `localStorage['trainingLog_user-list']` to `{}`, `null`, `"x"` or `[null]`, then launch.
- **Expected:** boot continues, as ENG-7 does for the per-profile keys.
- **Actual:**
  - `pageerror: existingUsersAtBoot.some is not a function`, or "reading 'some'" or "reading 'id'".
  - The main script stops before `VIEW_RENDERERS` is defined. Today shows "Set up your profile", with 0 exercises, and the tabs are dead.
  - Reproduced twice for each value.
  - This key is outside the backup and the report's 29 families, so only device-level corruption reaches it. Low likelihood, total effect.
- **Screenshot:** `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/userlist-__.png`
- **Code:** `getUserList()` (about line 12266) and `existingUsersAtBoot.some(...)` (about line 12308).
- **Fix:** have `getUserList()` return `[]` unless the value is an array, and filter to objects that have an `id` (the `readStoredList` pattern).
- **Stored data or migrations:** none (reads only).

### F6 (cosmetic): the streak milestone banner sits above the Settings sheet
- **Steps:** launch on a milestone week (8 weeks), then open Settings within 5 s.
- **Actual:** `#celebrateBanner` (z-index 150) covers the middle of the Settings sheet (z-index 120) until its 5 s timeout or a tap. Reproduced twice.
- **Screenshots:**
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/w390-71-streak-over-settings.png`
  - `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/eng1-settings-backup.png`
- **Code:** `triggerCelebration`, and the `#celebrateBanner` z-index.
- **Fix:** dismiss the banner when a sheet opens, by removing `active` in the sheet-open path. Or put it below the sheet layer.
- **Stored data or migrations:** none.

### F7 (cosmetic): the profile summary's second line starts with a stray "·"
- **Steps:** Settings → the Your Profile card.
- **Actual:**
  - The card reads "Jordan" on one line, then "· 5'11" · 184 lb · Lean Bulk".
  - `.nutrition-summary` is `flex-direction:column`, so the `<b>` name becomes its own flex item and the separator leads the next line. v3.771 (UX-105) meant to remove stray dots.
  - Seen at 390 and 320.
- **Screenshot:** `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/w320-60-settings.png`
- **Code:** `renderProfileSummary` (about line 45268).
- **Fix:** ``summaryEl.innerHTML = `<b>${name}</b>` + (rest.length ? `<span>${rest.join(' · ')}</span>` : '')``
- **Stored data or migrations:** none.

### F8 (minor, copy, pre-existing and noted in the ENG review): "Update ready" shows while the new version is already running
- **Steps:**
  1. A deploy lands.
  2. Open the app online and tap Later.
  3. Open it again.
- **Actual:**
  - Since ENG-4, the shell and content are network-first, so the page already runs the new build (`APP_VERSION` 3.907, content C).
  - The banner still says "A newer version of the app has been downloaded. Reloading takes a second…" on every launch until Reload now.
  - Reload now is still needed to activate the new worker and its offline cache, so it isn't useless. The copy is just inaccurate.
  - Reproduced across 2 loads.
- **Screenshot:** `/tmp/claude-0/s/684860262434/scratchpad/qa/shots/eng4-update-banner.png`
- **Code:** the update banner in the service-worker registration block (about lines 62792–62861).
- **Fix:** when the running `APP_VERSION` already equals the waiting worker's version, word it as "Finish updating for offline use", or activate silently on the next cold start.
- **Stored data or migrations:** none.

### Tooling note (not the app)
`node tools/visual/harness.js --toast` reports `FAIL toast-warmup-done-*: no #coverWarmupDone on screen` at all three widths. Done has been hidden since v3.792 (UX-108), so the state's step is stale. Point it at the primary button (`#upNextLog`) instead.

**None of the findings needs a stored-data or migration change.**

## Passed
- **Restore:**
  - UI export: `platestep-backup-jordan-2026-11-02.json`, 112 keys.
  - Normal restore: replaces the data, says "Restored 112 items — reloading…", reloads, and Today renders.
  - Cancel: "Nothing was changed.", with nothing touched.
  - Quota restore: no reload, the failure is counted, and the banner stays up.
  - "Check a backup file": reads the file and changes nothing.
- **Migrations under quota:** v17 relocation (destination spill and backup spill) and the v3 `moveKey`. No loss across 3 launches, and the move completes once space is freed.
- **Service worker:** precache includes the content files; content stays matched to the shell online; offline boot after "Reload now"; cold offline launch.
- **Resume:**
  - Next-day resume moves the date; sets log to today; the rest timer runs after a working set. On a new day the cover starts at warm-ups, the same as a fresh boot.
  - The focus-before-visibility order also works.
  - A deliberate backdate survives.
  - A long resume after a short one moves the date.
- **DST:** week 2 on 9 Mar and week 3 on 16 Mar under New York and UTC; cycle day matches the calendar.
- **Corrupt shapes:** 52 boots over 26 per-profile families. All booted to `initEnd`, Today had exercises, every view opened, and there were no errors.
- **Today:**
  - Log set, Undo (the set row is cleared and persists across reload), rest 4:00, +30 s (3:29 → 3:59) and Skip rest.
  - Adjust fields: reps 4 logged as 185×4.
  - Set sheet from a chip; swap from the cover name; swap from the list button (Barbell Row → Cable Row, "Swapped from Barbell Row").
  - The record Undo text, and the streak banner keeping clear of the cover controls.
- **Other tabs:**
  - Food: search "chicken breast" and add, logged with the time; calories left 1568 → 1288.
  - Progress (e1RM chart, sets per muscle so far this week), History (calendar, PR timeline), More (Care, Coach, Learn) and Settings.
  - Header order is Search, Coach, Settings on every tab (v3.888).
- What's New spot checks: 3.871, 3.879, 3.884, 3.888, 3.890, 3.891, 3.894, 3.895, 3.897 and 3.899 behave as described.
- Console: no errors in any flow, apart from the deliberate corrupt-`user-list` runs (F5).

## Not testable here
- **Real iPhone behaviour:**
  - iOS standalone PWA suspend and resume events (I simulated them with `visibilitychange` and `focus`).
  - Safari's real localStorage quota and its error codes.
  - The safe-area tab bar height, which likely makes F2 worse on device and may affect 390×844.
  - Rest-alert notifications (v3.901).
- **Real quota exhaustion in Chromium:** I used a deterministic stub instead.
- **Network:** USDA, barcode and Anthropic lookups were not exercised (the local food match was used); the AI features need a key.
- **Hold-row set sheet (v3.870) and rehab holds (v3.864):** not clicked, because the fixture's program has no hold rows. The test suite covers them.
- **Android store-app paths (v3.900, v3.903):** out of scope here.
