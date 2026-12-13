# Bring your own routine, part 2: the weekly split and import (code plan)

Design-engineer, 2026-12-13, against `origin/Branch-1` v3.798. Planning only. Field names, the text grammar and the matching rules are the exercise-auditor's; they appear here as "per the auditor's spec".

Renders: `design/renders/` beside this file (1-week, 2-day, 3-import, 4-review, 5-edit at 402×874 dark and light; 6-duo at 951×669; contact-dark.png and contact-light.png). They're rendered inside the real app: `design/render.js` boots the harness lifter, opens the real `#routineBuilder` and swaps in prototype markup (`design/frames.js`), styled by the real `.rb-*` rules plus `design/proto.css`. In the planning PR they move to `tools/design/byo2/`.

## What the code does today (re-read at v3.798)

- **How Today picks the day: by hand, never by weekday.**
  - `activeDay` is restored per program from `active-day:<program>` (`loadActiveDayForCurrentProgram`, 29627, called at boot 56940). It's saved whenever a tab or day sheet is tapped (`saveActiveDay`, 29623).
  - Creating or entering a program sets `d1` (`enterProgram`, 18555). "Clear the week" puts it back to `d1` (54429).
  - `refreshOnResume` (about 56995) notices a new date (`lastKnownDateKey`) but only re-renders; it never changes the day.
- **No weekday mapping exists anywhere.** `getDay()` is used only for the calendar grid and Monday check-ins (17209, 48823). Built-in programs model rest as a day object with `rest:true` (for example 11999 and 12047), placed in the rotation.
- **The custom program shape:**
  - `makeCustomProgram` (17705) gives `{label, short, days:{d1..dn:{label, sub, plate, plateNum, duration, exercises:[]}}, custom:true, blocks:false}`.
  - The lists live in `custom-ex:<key>:<dayId>` (`saveCustomExercises` 39539, `getCustomExercises` 39528). `renderWorkout` spreads every stored field into the row (`{...ex, isCustom:true}`, 33637), so `group`/`superTag` on a custom row already reach `exerciseGroups` (30155) and BL-101's rounds.
- **The builder's edit path is positional.** `updateCustomProgram` (18798) saves `days[i]` to `'d'+(i+1)`. Removing or reordering a middle workout would therefore move lists onto other day ids, and so onto other `ex:` history keys. Today the builder only appends days, so it can't happen. The week view must keep it that way: see BL-129.
- **AI.**
  - `callClaudeChat` (50881) passes `messages` through untouched, so a content array with a `document` block (a base64 PDF) works with **no change to it**.
  - Images already work through `callClaudeVision` (about 50575), which takes a `schema`. It hard-codes `media_type:'image/jpeg'`, which is fine after `compressImageFile` (46535), as Food's photo path does.
  - What it would take:
    - one new `AI_JSON_SCHEMAS.routine`;
    - a longer timeout for PDFs. `callClaudeChat` fixes 45 s, so either add an optional timeout argument or call `anthropicRequest(apiKey, withRefusalFallback(payload), 90000)` directly, as `callClaudeVision` does with 60 s;
    - a size cap on the device (proposed 10 MB; the API's own limits are 32 MB and 100 pages).
- **Files.**
  - Existing file inputs use `FileReader`/`file.text()`. A .docx is a ZIP, and the browser's `DecompressionStream('deflate-raw')` (Safari 16.4+) inflates it.
  - About 60 lines read the ZIP's central directory, find `word/document.xml`, inflate it, then `DOMParser` it, keeping `w:p` as lines and `w:tbl` rows as tab-joined lines. No library and no runtime file.

## Where the weekday schedule lives: a stored-data change

On the program's own object in `custom-programs`, beside `blocks`:

```
schedule: { mode: 'weekdays' | 'order', week: [dayId|null × 7] }   // Monday first
```

- **Absent means `'order'`,** which is exactly today's behaviour. Existing routines are untouched: no migration and no `SCHEMA_VERSION` bump. Older app versions ignore the field. `installCustomPrograms` copies the object as it is, and backups carry it.
- **New routines** default to `mode:'weekdays'` (owner's pick 1).
- **A rest weekday:**
  - `week[i] === null` is a rest day.
  - When any weekday is null, `makeCustomProgram` also writes **one** rest day object, `{label, sub:'Rest', rest:true, plate:'p-off', plateNum:'OFF', exercises:[]}`, so Today's existing rest branch renders it with no new path.
  - `rest:true` on a *custom* day is new (it's the built-in shape).
- **The same workout on two weekdays** is the same day id twice in `week`. It's one list and one history, so the next weight follows (frame 1's default).
  - "A separate copy" makes a new day id, with its list copied.
- **Day ids are never renumbered.** `updateCustomProgram` takes each draft day's `id`: kept ids keep their lists, a removed id's `custom-ex:` key is deleted (as now) and its `ex:` history is left alone, and new workouts take the next unused `dN`.
- **The schedule's daily pick:** a `window.storage` pref, `schedule-pick:<program>` = the date the lifter last picked a day by hand. It's a small per-user preference, the convention for these. If it equals today, the hand pick wins.
- **Per-exercise fields** (rest, RPE target, note, group) are new optional fields on `custom-ex:` entries, per the auditor's spec. They're additive, and an absent field means today's behaviour. That's a second stored-shape change (BL-130).

The owner confirms both in the builder session: BL-129 (the `schedule` field, `rest:true` custom days and the `schedule-pick:` key) and BL-130 (the new optional fields on `custom-ex:` entries).

## The order

| # | Item | What | Status |
|---|------|------|--------|
| 1 | BL-129 | Schedule field + Today opens on today's workout; stable day ids on edit | needs-owner (stored data) |
| 2 | UX-116 | The week view in the builder (Mon–Sun, schedule choice, copy, rest) | ready after BL-129 |
| 3 | BL-130 | The engine reads per-exercise rest, RPE target and note | needs-owner (stored data) |
| 4 | UX-117 | The day editor's rich row and grouping (superset, circuit) | ready after BL-130 |
| 5 | BL-131 | `parseRoutineText`: text to a draft, per the auditor's spec | ready (supersedes BL-94's parking; see Q4) |
| 6 | UX-118 | Import entry, Paste, and the review screen | ready after BL-131, UX-116 |
| 7 | BL-132 | Upload .txt / .csv / .docx, read on the device | ready |
| 8 | UX-119 | "Photo or PDF?": Live Text help and Paste | ready |
| 9 | BL-133 | "Read it for me" with the lifter's own key (image and PDF) | ready |
| 10 | UX-120 | Editing a routine after starting (week view as editor, from Settings and the day sheet) | ready after UX-116 |
| 11 | UX-121 | The day rail and day sheet read the week ("Mon · Push"; per-weekday done marks) | ready after BL-129 |

Before 19 January: 1–6 and 10 are the core (about 7 builder versions). 7–9 and 11 follow, and each is independent.
