# Platestep engineering review: robustness and streamlining

**Code reviewed:** `Branch-1` at v3.856 (`0311c57`), a detached checkout in the scratchpad (`audit/`). This was a read-only review: nothing in any checkout was edited.

**Reviewer:** senior software engineer (Claude), 2026-12-22.

## Summary

**Baseline.** `bash check.sh` passed: versions match at 3.856, and all 399 `test-*.js` suites ran with 3,700 assertions and 0 failures in 3 min 39 s. Output is in `reports/eng/baseline.txt`.

**Scope.** I kept to CLAUDE.md's hard constraints: one file, no build step, and the existing conventions. Every fix below works inside them.

**How findings were verified.** Each finding was confirmed in the real code. Where practical I also ran it: either the real functions extracted into node `vm`, or the whole app in Playwright Chromium against the visual-harness fixture. The scripts are in `reports/eng/`, and each finding names its script.

| Severity | Count | IDs |
|---|---|---|
| Critical (data loss) | 2 | ENG-1, ENG-2 |
| High (wrong results users see, or the app unusable) | 4 | ENG-3 to ENG-6 |
| Medium (robustness or maintainability with real risk) | 3 | ENG-7 to ENG-9 |
| Low (cleanup) | 7 | ENG-10 to ENG-16 |

### Checked and clean

I tried to break these areas and could not. They are recorded so nobody re-audits them.

- **XSS.**
  - I put a payload of the form `<img src=x onerror=…>` into 35 stored text fields: profile and user-list names, food names, set notes, custom exercises, grocery, custom foods, supplements, injury, coach and chat logs, week archive and measurements.
  - I then visited all eight tabs with every `<details>` open, opened the profile picker and every exercise card, and ran a Strong CSV import whose exercise, workout and note fields carried payloads.
  - **No payload executed.** They rendered as escaped text wherever the field is shown. Script: `xss-fuzz.js`, `xss-fuzz3.js`.
- **Invalid JSON in storage.** I wrote `{not json` into one key from each of 29 key families and booted the app. There were no errors, and every loader fell back cleanly (`corrupt-fuzz.js`, "invalid" mode). Only one `JSON.parse` lacks a nearby `try`, at 46631, and it sits inside the recipe finder's outer try.
- **Listener leaks.** I counted listeners with CDP `DOMDebugger.getEventListeners` on `window`, `document` and all 867 elements that have an id, before and after five full cycles through every tab plus `renderWorkout`. **No target gained listeners**, and no `setInterval` was left running (`listener-leak.js`). A first pass appeared to show MutationObservers piling up from `watchSetChips` (37099). That was an artefact of my own instrumentation holding references: the observers sit on detached `.sets-block` nodes and are collectable.
- **Performance.** Timings below are desktop Chromium; expect an iPhone to be roughly 3–5× slower. Script: `perf.js`.

  | Data | Boot `initEnd` | `showView('log')` | `renderAnalysis` | `renderWorkout` |
  |---|---|---|---|---|
  | Fixture (113 keys) | 314 ms | 41 ms | 26 ms | 15 ms |
  | Synthetic 3 years (2,390 keys, 0.87 MB) | 427 ms | 382 ms (first build of the food corpus; cached after) | 91 ms | 36 ms |

  - Nothing here needs fixing now.
  - Two numbers are worth knowing:
    - `index.html` is 3.9 MB (1.0 MB gzipped). About 11% of it is comment-only lines.
    - `WHATS_NEW` is 230 KB with 660 entries, and only the latest five reach the screen. Per HANDOFF-v59 this is deliberate.

---

## Critical

### ENG-1: A backup restore can lose data and still report success

**Where:** `index.html:45373-45420` (the restore loop and the `failed` count) and `index.html:12234-12241` (`set()` spilling to memory).

**What's wrong.**
- The restore first deletes every key in the profile (45352-45363), then writes the backup's keys one by one.
- When the origin quota is hit, `window.storage.set` does not throw. It keeps the value in memory and returns `{degraded:true}` (12238-12240), by design.
- The restore loop counts that as `restored++`, shows "Restored N items — reloading…", and calls `location.reload()` after 900 ms. The reload wipes the in-memory copy.
- The data the restore deleted, and the backup values that never reached disk, are both gone. The storage-full banner is up for less than a second.

**Validation gaps in the same handler:**
- Values are not checked to be strings. A non-string `data[k]` (from a hand-edited file or another tool) is stored as `"[object Object]"`, then quietly reads back as empty.
- A non-numeric `meta:schemaVersion` (for example `"abc"`) makes `Number()` return `NaN` in `runMigrations` (11136). Every `version < N` test is then false, so no migration ever runs or stamps for that profile.

**Failure scenario.** Someone restores a pre-v6 backup, whose progress photos are base64 strings inside `data`, onto an iPhone with about 5 MB of quota. The large keys spill. The status line says everything was restored, and after the reload those keys no longer exist.

**Verified.** `import-quota.js` runs the real app in Chromium. The backup holds two 4.9 MB photo strings plus 41 other keys.
- Status lines: "Clearing existing data…", "Restoring…", "Restored 43 items — reloading…".
- `storageHealth.spilled.size` was 1 just before the reload.
- After the reload, `progress-photo:legacy2` was gone and `legacy1` was still there.

**Minimal fix (S):**
- Treat `res && res.degraded` as a failure: `failed++` and add the key to a list.
- When `failed > 0`, don't reload, and keep the storage banner up.
- Skip and count values that are not strings: `typeof value !== 'string'`.
- Reject a `meta:schemaVersion` that isn't an integer.
- (M, optional) Before clearing anything, check that the backup's total size fits: the sum of `key.length + value.length` against the current usage that `renderStorageUsage` already computes. Refuse up front if it doesn't fit.

### ENG-2: Schema moves delete the source after a write that only reached memory

**Where:**
- The generic relocation used by the v12–v17 moves: `index.html:11782-11795`.
- The v11 move: 11934-11943.
- The v9 move: 12005-12033.
- The v3 combat-key migration: 11145-11180.
- The v7 custom-ex move: 11415-11422.

**What's wrong.**
- Each move follows the same steps:
  1. Write a backup key.
  2. Check it with `get()`.
  3. Write the destination.
  4. Delete the source.
- The comment at 11790 says "Destinations first, then sources, so an interrupted move never loses an entry". That guarantee rests on a failed write throwing, and since storage-health spilling, it doesn't.
  - On a full device, the destination write returns `{degraded:true}`. The source is then deleted from disk.
  - `get(backupKey) == null`, the check that is meant to prove the backup is durable, passes because `get()` returns the spilled in-memory copy (12212).
- On the next launch both the destination and the source are gone. If the backup also spilled, it is gone too.
- These moves run on the first launch after an update. Anyone upgrading from before v3.788 still has the v17 move pending. A nearly full device is exactly where spills happen.

**Verified.** `spill-move.js` and `spill-move-b.js` run the real `buildNamespacedStorage`, `isQuotaError`, `noteStorageDegraded` and `clearStorageSpill`, extracted into `vm` over a localStorage with a byte quota. They replay the move pattern, then rebuild storage to simulate a reload.
- Backup fits, destination spills: the backup check passes and nothing throws. After the reload the source and destination are both gone, and the log survives only inside `migration-backup-v17`, which nothing ever restores automatically.
- Backup also spills: the backup check still passes. After the reload the source, destination and backup are all gone.

**Minimal fix (S).**
- In each move, treat a degraded write as a failure and stop before the deletes:

  ```js
  const r = await window.storage.set(k, v);
  if(r && r.degraded) return false;
  ```

- Check the backup with `storageHealth.spilled.has(backupKey)` as well as `get()`.
- The `heldSchemaStamp()` retry already re-runs the move on the next launch, so returning `false` is safe.

---

## High

### ENG-3: Resuming the next day leaves Today logging to yesterday under a "Today" label

**Where:** `refreshOnResume`, `index.html:61454-61466`. Also `selectedLogDate` (17063) and `renderLogDateBar` (51083).

**What's wrong.**
- On a day rollover, `refreshOnResume` calls `renderWorkout()` and `renderTodayInsights()`. It never moves `selectedLogDate` and never re-renders the date bar.
- `selectedLogDate` stays on yesterday, so `isBackdating()` is true:
  - Sets are written under yesterday's date (the dated key at 37117).
  - The rest timer is suppressed (`!isBackdating()` at 42612).
  - Set velocity isn't recorded.
- The date bar still says "Today" with no backdating styling, and the Today button is hidden.
- This breaks the promise in the comment at 17056: "defaults to the real current day … backdating is always a deliberate, temporary choice".

**Failure scenario.** The lifter opens the app at 23:00 and puts the phone away. iOS keeps the PWA in memory. At 18:00 the next day they resume it at the gym. Every set lands on yesterday, the rest timer never starts, and nothing on screen says why.

**Verified.** `midnight-resume.js` runs Playwright with `page.clock`: the app opens at 23:00 on 2 Nov, and the clock moves to 18:00 on 3 Nov before `focus` and `visibilitychange` fire. Result after resume:
- `selectedLogDate` is "2026-11-02" and `isBackdating()` is true;
- the label text is "Today";
- the bar has no `backdating` class, and `todayFab` is `display:none`.

**Minimal fix (S).** In `refreshOnResume`, when the date moved and `selectedLogDate === lastKnownDateKey` (the user was on "today", not deliberately backdating), call `setLogDate(nowKey)` before rendering. `setLogDate` already re-renders the bar and calls `refreshForLogDate`. Add a jsdom or Playwright clock test.

### ENG-4: After an update, the app can't start offline, and its shell and content files can come from different builds

**Where:**
- `sw.js:229-246` (precache lists);
- `sw.js:349-363` (cache-first for other same-origin files, through the global `caches.match`);
- `index.html:8427-8434` (the comment on the content split, and the `<script src>` tags).

**What's wrong.**
- `content-masterclasses.js`, `content-citations.js` and `content-exercises.js` are required: the main script references their globals. They are not in either precache list, per HANDOFF-v59 ("Don't add them to sw.js PRECACHE").
- The reason given for that rule (8427: "avoid forcing a full re-fetch/re-cache of this data on every version bump") does not hold. The cache name is `training-log-v<VERSION>`, and `activate` deletes every other version's cache, so these files are re-fetched after every bump anyway.
- **Consequence 1, broken offline start.** When the waiting worker activates, the old cache (the only one holding the content files) is deleted. This happens either when the user taps "Reload now" or on the next cold launch after the PWA was closed. If that launch is offline, the content scripts get the 504 fallback, and boot dies with `ReferenceError: POSE_DETAILS is not defined`. No Today renders.
- **Consequence 2, version skew.**
  - While a new worker is waiting, the shell is network-first, so the page runs the new `index.html`.
  - The content files are cache-first through `caches.match`, which searches all caches, so they come from the old build's cache.
  - This lasts for as long as the user keeps tapping "Later". Content changed in at least 18 commits, for example v3.838 and v3.845, which changed `content-exercises.js` together with index.html.
  - The "Update ready" banner also shows while the new shell is already running.

**Verified.** `sw-skew.js` runs the real `sw.js` in Chromium (service workers not blocked). It serves build A, then build B: a new version and a marked `content-exercises.js`.
- **First load after deploy:** `APP_VERSION` 9.999, content still A, a waiting worker, and the update banner shown.
- **Second load:** the same skew.
- **Offline, after tapping "Reload now":** the only cache is `training-log-v9.999`, holding the shell, icons and fonts but no `content-*.js`. The page errors with `ReferenceError: POSE_DETAILS is not defined`, and Today does not render.

**Minimal fix (S):**
1. Add the three content files to `PRECACHE_ESSENTIAL`. The app cannot run without them, so the install should fail without them too, as it does for `index.html`.
2. Route them through the same network-first branch as the shell (`isShell` widened to `/content-[a-z]+\.js$/`), so the shell and content always come from the same deploy online. Offline they fall back to the cache.
3. Correct the comment at 8427 and the HANDOFF-v59 rule. That rule is the owner's documented plan, so raise it with the owner rather than silently overriding it.

Bump both versions as usual.

### ENG-5: UTC week keys empty the RPE and cardio trends for anyone east of Greenwich

**Where:**
- `computeWeeklyRpeAvg`, `index.html:59074`;
- `computeWeeklyCardio`, 59143;
- the Week-over-Week table in `renderAnalysis`, 61197.

**What's wrong.**
- Each site builds a local-midnight `Date` and then keys it with `d.toISOString().slice(0,10)`.
- In UTC+1 and further east, local midnight is still the previous UTC day, so every "Monday" key comes out as Sunday.
- The buckets are filled through `mondayOf(entry.date)`, which uses local time, so they never match:
  - The RPE Trend is all `null`.
  - The Cardio trend is all zero.
  - Week-over-Week counts each week from Sunday to Saturday under a "Week of Sun …" label.
- This is the bug that `mondayOf`'s own comment (51875) records fixing in v3.57. It came back in three later functions.

**Verified.** `tz-weeks.js` runs the real functions, each with RPE and distance sets logged on four Mondays.

| Timezone | RPE Trend | Cardio trend |
|---|---|---|
| America/New_York | 8, 8, 8, 8 | 5000 m every week |
| Europe/Berlin | `null` every week | 0 every week |
| Australia/Sydney | `null` every week | 0 every week |

Under Berlin and Sydney the week keys come out as Sundays (2026-11-29, 12-06, …).

**Minimal fix (S).** Use the local formatter already in the file at all three sites. The simplest form is `mondayOf(...)`-style components, or call `dateKeyMinusDays(todayMonday, 7*i)`, which already returns a local key. See streamlining S2.

**Same class, low impact:** the restore's `last-backup` stamp at 45404 uses `String(parsed.exportedAt).slice(0,10)`, a UTC date. An evening export in the Americas stamps tomorrow's date.

### ENG-6: `Math.floor` across DST puts the mesocycle week and cycle day a day behind from March to November

**Where:**
- `getMesocycleWeek`, `index.html:18708`;
- `computeCyclePhase`, 50450;
- also 17675 (stale resting-region reminder) and 17691 (weigh-in reminder).

**What's wrong.**
- These sites compute `Math.floor((today - start) / 86400000)` on local-midnight dates.
- After the spring change, every interval that crosses it is one hour short, so the floor drops a whole day until the autumn change.
- `getMesocycleWeek`'s own comment ten lines lower (18717) says "Rounded, not floored: a daylight-saving change makes a day 23 or 25 hours", and the next line uses `Math.round`. The `daysSince` above it was missed.
- Effects:
  - Block boundaries, and with them the deload week and RPE-by-week targets, arrive one day late.
  - The cycle-phase day shown is one behind.

**Verified.** `dst-floor.js` runs the real `getMesocycleWeek` with `program-cycle-start` set to 2026-03-02 and sessions in each block. The DST change in New York is 8 March.

| Today | America/New_York | UTC (correct) |
|---|---|---|
| 2026-03-09 | week 1 | week 2 |
| 2026-03-16 | week 2 | week 3 |

For `computeCyclePhase`'s expression in New York, 2 to 16 March gives `daysSince = 13` where the real gap is 14 days.

**Minimal fix (S).** Use `Math.round` at the four floor sites, as 18719 already does. A shared helper (see S7) prevents a fifth one.

---

## Medium

### ENG-7: A wrong-shaped stored value crashes its loader; four of them stop boot partway

**Where:** the 11 near-identical list loaders, which parse without checking that the result is an array:

| Function | Line |
|---|---|
| `loadGroceryList` | 46695 |
| `getPhotoIndex` | 50196 |
| `fetchAllWeightEntries` | 51912 |
| `fetchBPEntries` | 51920 |
| `fetchGlucoseEntries` | 51928 |
| `fetchAllMeasurements` | 51936 |
| `fetchSleepEntries` | 51955 |
| `getCoachLog` | 55910 |
| `getInjuryLog` | 56530 |
| `getRestingRegions` | 56544 |
| `getWeekArchive` | 58407 |

Also `loadFavorites` (46037), `loadWeekProgress` (31949), the food-usage-count loader, `my-supplements` and `coach-chat-history`.

**What's wrong.**
- Invalid JSON is handled everywhere.
- Valid JSON of the wrong shape is not: `null`, an object where an array is expected, or the reverse. It reaches `.map`, `.some`, `.forEach` or property access and throws.
- The restore (ENG-1) writes values without checking their shape, so a hand-edited or third-party backup is the realistic way in.

**Verified.** `corrupt-fuzz.js` writes `null`, or the opposite container type, into each of 29 key families, then boots the app and visits six tabs. 26 combinations threw. The worst were:

| Key | Value | Effect |
|---|---|---|
| `week-progress:<program>` | `null` | `init` stops; **Today renders 0 exercises** |
| `resting-regions` | `null` | Today renders 0 exercises |
| `food-favorites` | wrong shape or `null` | `init` stops (`favoriteFoods.some is not a function`) |
| `grocery-list` | wrong shape or `null` | `init` stops |
| `food-usage-counts` | `null` | `init` stops |

The others throw inside a tab render: weight, sleep, injury, coach, archive, supplements, photo index, activity dates. Full list: `corrupt-out.json`.

**Minimal fix (S).** Consolidate the 11 loaders into one reader that returns `[]` unless `Array.isArray(parsed)` (see streamlining S1). Give the object loaders the same guard: return `{}` unless `parsed && typeof parsed === 'object' && !Array.isArray(parsed)`, which `readCustomPrograms` (18490) already does.

### ENG-8: Boot has no error boundary, so one failing step silently skips the rest

**Where:** `init()`, `index.html:61326-61439`, an async IIFE with about 60 sequential awaits and no `catch`.

**What's wrong.**
- Any throw rejects the whole chain unhandled. Every step after the failing one never runs:
  - the food UI;
  - grocery, supplements and coach history;
  - `restoreActiveView`;
  - `restoreRestTimer` (a running rest timer is lost);
  - `checkWhatsNew`;
  - the quick start.
- `initScrollLock` was moved out of init for exactly this reason (comment at 61474-61486). The rest of boot has no such protection.

**Failure scenario.** Any of the ENG-7 inputs. For example, a `food-favorites` of the wrong shape stops boot at `loadFavorites`: Today shows its exercises, but the Food tab, the rest-timer restore and What's New never initialise, and nothing is reported.

**Verified.** Same fuzz. In those runs `BOOT_MARKS.initEnd` was never set.

**Minimal fix (S).**
- Wrap the independent tail steps so that one failing step can't stop the steps after it. Nothing new is needed for this: the file's existing `Promise.resolve(p).catch(()=>{})` idiom (61185) or a per-step `try{}catch(e){}` is enough.
- Add `.catch(e => { bootMark('initError'); try{ renderStorageBanner(); }catch(_){} })` on the IIFE, so the diagnostics screen can say that boot failed.

### ENG-9: The test suite cannot see timezone, DST, service-worker or quota bugs

**Where:**
- All Playwright suites pass `timezoneId: 'America/New_York'`, for example `test-bench-mode.js:42`.
- Every browser suite passes `serviceWorkers: 'block'`.
- The jsdom suites run in the host's zone, which is UTC here.

**What's wrong.** ENG-2, ENG-4, ENG-5 and ENG-6 all pass the 3,700 assertions:
- No test runs a UTC+ zone or a date across a DST change.
- No test drives `sw.js` through an update or an offline start.
- No test restores a backup, or runs a migration, under quota pressure. `test-import-backup-full-replace.js` and `test-storage-banner-recovery.js` never combine the two.

**Minimal fix (M).** Add four focused suites, each with a sabotage anchor:
1. The weekly-trend functions under `TZ=Europe/Berlin`, via `child_process` with an env override, which follows the `tz-weeks.js` pattern.
2. `getMesocycleWeek` across 8 March 2026 in New York.
3. A real-service-worker Playwright test of update-then-offline, like `sw-skew.js`.
4. Restore and migration move under a quota stub, like `spill-move.js`.

---

## Low

### ENG-10: Two quick set saves take two wake locks; the idle release frees only one

**Where:** `acquireWakeLock`, `index.html:39486-39498`.

**What's wrong.**
- The `if(wakeLockSentinel) return` guard is checked before the `await navigator.wakeLock.request()` resolves.
- `noteWorkoutActivity` runs on every set-row save, including the keystroke-driven saves (42621), and again right after `commitSet` in `intervalCommit` (40146). So two calls inside one request's latency each take a sentinel.
- The first sentinel is overwritten and never released. The screen stays awake after the 15-minute idle release, until the app is backgrounded.

**Verified.** `wakelock-race.js` runs the real functions with a request that resolves after 5 ms: two quick logs hold 2 locks, and after the idle release 1 is still held.

**Fix (S).** Keep the pending promise: `if(wakeLockSentinel || wakeLockPending) return;`. When the request resolves after `wakeLockWanted` went false, release it at once.

### ENG-11: Food, barcode and supplement lookups have no timeout

**Where:** `searchUsdaFoods` (46285), `lookupBarcode` (46310) and `searchDsldSupplements` (46964). Each calls plain `fetch(url)`.

**What's wrong.** `anthropicRequest` already uses an `AbortController` timeout (54227). On stalled gym Wi-Fi these three wait for the browser's own timeout, which can run to minutes. Meanwhile the Food tab shows its loading state (`usdaSearchLoading`, 48422) and the retry button doesn't appear.

**Verified** by reading the code. There was no network run.

**Fix (S).** Reuse `anthropicRequest`'s `AbortController` plus `setTimeout` pattern, with about 10 s, and throw the existing "check your connection" message.

### ENG-12: The RPE-mode e1RM context still counts carries and holds (BL-157 left one path)

**Where:**
- `recentBestE1RM` (34339) and `rpeAdjustedE1RM` (34332), which never get the exercise name;
- their callers 34427, 36545 and 37584.

**What's wrong.**
- v3.856 states that a carry or hold "is left out of every strength figure (estimated 1RM …)".
- `estimated1RM(w, reps, name)` and `volumeOf(entry, name)` honour that.
- `recentBestE1RM` calls `estimated1RM(s.weight, s.reps)` without the name. So `rpeCtx.e1rm` and `stepE1rm` are computed from distance or seconds treated as reps whenever that number is 15 or less (for example Front Lever Hold 4×10-15s, or a 15 m carry).
- In practice it matters only in RPE load mode, which is opt-in, so the effect is narrow. It is still the one path where the BL-157 rule does not hold.

**Verified** by reading every `estimated1RM`, `recentBestE1RM` and `rpeAdjustedE1RM` call site: 14 of them, listed in `grep` order in the notes.

**Fix (S).** Give `recentBestE1RM(pastSessions, opts, name)` the name and return `null` early when `nonRepLoad(name)`. Pass `ex.name` at the three call sites.

### ENG-13: The app name is hard-coded outside `APP_NAME`

**Where:** `index.html:6335` (the profile picker's eyebrow) and 6750 ("Use Platestep's deloads and volume").

**What's wrong.** CLAUDE.md says to never hard-code the name anywhere else. `#headerEyebrow` is rewritten from `APP_NAME` (44685); these two never are. The `<title>` and meta tags at 6, 15 and 31 have to stay static, and `test-app-rename.js` pins them.

**Fix (S).** Set both from `APP_NAME` where their view is rendered, as 44685 does.

### ENG-14: The pre-multi-user migration can throw and stop the whole main script

**Where:** `migrateLegacyDataIfNeeded`, `index.html:12066-12071`.

**What's wrong.** `localStorage.setItem` and `removeItem` run at the top level with no try. The move copies each key before removing it, so it needs about twice the space. A quota throw here aborts the entire inline script before `window.storage` exists. It only affects devices still holding pre-multi-user data, so the reach is tiny.

**Fix (S).** Wrap each copy in `try`, and only `removeItem` after a successful `setItem`.

### ENG-15: The name `LB_PER_KG` holds kilograms per pound

**Where:** `index.html:43103`, value 0.453592.

**What's wrong.** Every use (32584, 43413, 43420, 43832, 45118, 52997) multiplies lb by it to get kg, so the maths is right but the name is inverted. A future `kg * LB_PER_KG` "to get lb" would be wrong by a factor of 4.8.

**Fix (S).** Rename it to `KG_PER_LB` in one increment, and update `test-lb-per-kg-consolidation.js`, which pins the name.

### ENG-16: Stale comments that contradict the code

| Line | Comment | What the code does |
|---|---|---|
| `index.html:18717` | "Rounded, not floored" | The `daysSince` at 18708 floors (ENG-6) |
| `index.html:8427` | The content split avoids a re-fetch per version bump | It doesn't (ENG-4) |
| `sw.js:347` | Cache-first assets are "versioned by the cache name" | `caches.match` reads across every version's cache (ENG-4) |
| `index.html:11790` | "an interrupted move never loses an entry" | Not true once writes spill (ENG-2) |
| `sw.js:9-170` | About 160 lines of release notes, most saying "Doesn't touch this file directly, but the version still has to move" | None of it is about the service worker |

**Fix (S).** Correct the comments in the increments that fix the code. Trim the `sw.js` header to the rules that still apply.

---

## Streamlining candidates

Each candidate keeps to the existing conventions: it consolidates repeated code into one helper and adds no new layers.

**S1. Eleven identical stored-list loaders** (fixes ENG-7).
- The functions are the 11 listed under ENG-7: `loadGroceryList`, `getPhotoIndex`, `fetchAllWeightEntries`, `fetchBPEntries`, `fetchGlucoseEntries`, `fetchAllMeasurements`, `fetchSleepEntries`, `getCoachLog`, `getInjuryLog`, `getRestingRegions`, `getWeekArchive`.
- Each body is the same idiom: `try{ const res = await window.storage.get('<key>'); if(res && res.value) return JSON.parse(res.value); }catch(e){} return [];`.
- Replace them with one `readStoredList(key)` that adds `Array.isArray`, and keep the 11 names as one-line wrappers so callers and tests don't change.

**S2. Date-key formatting written out four times, plus three buggy copies** (fixes ENG-5).
- Local `y-m-d` formatting appears at `getTodayKey` (17048), `dateKeyMinusDays` (17074), `mondayOf` (51870) and the CSV date parser (60639).
- The UTC versions are at 59074, 59143 and 61197.
- Add one `localDateKey(d)` used by all seven. This extends the `parseDateKey`/`formatDate` consolidation already at 17091.

**S3. Day differences: 25 divisions by `86400000`, with mixed rounding** (fixes ENG-6).
- 14 sites use `Math.round`, 4 use `Math.floor` (17675, 17691, 18708, 50450), and the rest compare raw values. Examples: 16909, 17675, 17691, 18708, 32848, 33147, 33268, 36366, 37408, 44853, 50051, 50450, 59821 and 61130.
- Add one `daysBetween(aKey, bKey)` using `Math.round` on local midnights, next to `parseDateKey`.

**S4. Three copies of the generation-cached corpus reader.**
- `readWorkoutCorpus` (53292), `readFoodLogCorpus` (53330) and `readWaterCorpus` (53367) repeat the same 15-line cache, in-flight and finally scaffold, with three sets of module variables (53285-53287). `readExCorpus` (52675) has the same scaffold.
- Factor the scaffold into one `genCached(slot, getGen, build)` and keep each reader's `build` body.
- `exCorpusGen` and its siblings are `var` on purpose, because the suites reach for them. Keep the counters where they are.

**S5. Duplicated generation-bump blocks in the storage layer.**
- Four prefix checks appear in `set` (12220-12223) and again in `delete` (12245-12248).
- Use one `bumpGenerationsFor(k)` called from both. The "bump inside the storage layer" rule (12145) stays intact.

**S6. 94 `typeof fn === 'function'` guards on 56 functions that are always declared.**
- The most frequent are:

  | Function | Guards |
  |---|---|
  | `isKettlebellExercise` | 9 |
  | `nonRepLoad` | 7 |
  | `kettlebellOwnedStep` | 5 |
  | `renderLearnExercisePane` | 3 |
  | `paintSheetCardPreview` | 3 |
  | `getEquipment` | 3 |

  Full list: `reports/eng/typeof-guards.txt` and `typeof-declared.txt`.
- At runtime these are no-ops: hoisted declarations in the same script always exist.
- Several exist on purpose so that suites extracting a single function keep working. See the comments at 31951 ("the typeof keeps fixtures that load weekProgress alone") and 35406 ("Inline guard, so suites extracting this one function keep their sandboxes").
- **Don't strip them in bulk.** Remove a guard only together with the test fixture that needs it. Stop adding new ones by giving `testHelpers` a standard stub chunk for those helpers.

**S7. Repeated BL-157 checks.**
- `name && typeof nonRepLoad === 'function' && nonRepLoad(name)` appears at 17953, 18043, 32445, 33877, 34352, 40634 and 59012.
- After ENG-12, call it inside `estimated1RM` and `recentBestE1RM` only, and pass the name down, so the rule lives in fewer places.

**S8. Dead code.** `jumpSessionStats` (17004) is referenced only by `test-athletic-metrics.js`. A scan of all 1,311 function declarations found no other function without a reference. CSS dead-selector sweeps are already covered by `test-dead-css-sweep.js` and `tools/visual/css-sweep.js`, so I did not repeat them.

**S9. Shipped weight.** About 424 KB of comment-only lines and the 230 KB `WHATS_NEW` changelog ship to every device. Both are deliberate (HANDOFF-v59). This is listed for the owner's information only: changing either is the owner's decision, not a cleanup.

---

## Suggested order

1. ENG-1 and ENG-2: S each, both data loss.
2. ENG-3: S. It hits anyone who resumes the PWA after midnight.
3. ENG-4: S, but needs the owner's OK because it reverses a handoff rule.
4. ENG-5 and ENG-6: S each. Land them with S2/S3 and with ENG-9's timezone and DST suites.
5. ENG-7 and ENG-8 together: S1 plus the boot boundary.
6. The Low items as convenient. One increment each, per CLAUDE.md.

## Files in `reports/eng/`

| File | What it shows |
|---|---|
| `baseline.txt` | The baseline `check.sh` run |
| `import-quota.js` | ENG-1 |
| `spill-move.js`, `spill-move-b.js` | ENG-2 |
| `midnight-resume.js` | ENG-3 |
| `sw-skew.js` | ENG-4 |
| `tz-weeks.js` | ENG-5 |
| `dst-floor.js` | ENG-6 |
| `corrupt-fuzz.js`, `corrupt-out.json` | ENG-7 and ENG-8 |
| `wakelock-race.js` | ENG-10 |
| `xss-fuzz.js`, `xss-fuzz2.js`, `xss-fuzz3.js` | The XSS checks (clean) |
| `listener-leak.js`, `listener-leak2.js` | The listener-leak checks (clean) |
| `perf.js` | The performance timings |
| `typeof-guards.txt`, `typeof-declared.txt` | S6 |
| `dead-functions.txt` | S8 |

Most scripts take the checkout path as their first argument. Run the Playwright ones with `NODE_PATH=/opt/node22/lib/node_modules`.
