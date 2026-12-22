# Design review: Platestep v3.856 (Branch-1, detached)

DEGRADED: single-context (I ran as a subagent with no sub-agent tool, so impeccable's critique ran its design review and detector evidence in one context, one after the other).

- **Reviewer:** UI/UX designer. Read-only: nothing was edited, committed or pushed in any checkout.
- **Date:** 2026-12-22.
- **Baseline:** `check.sh` passes on the checkout ("all checks passed", every suite).
- **Method:** I read CLAUDE.md, PRODUCT.md, `planning/design-vision.md` and the open and done backlog items. There is no DESIGN.md.
  - I ran the visual harness in default, `--tabs`, `--duo` and `--today` mode into `shots/`. The `--today` run stopped at `tday-firstrun` with a 30 s timeout, after 17 states. That's harness tooling, flagged for QA, not a design issue.
  - Then I drove the app in Playwright Chromium with the harness fixture (Jordan, Strength & Size, Monday 2 November, mid-Bench), at 402×874, 320×693, 904×678 and the Duo's 951×669 with its insets, in light and dark.
  - Measurements: tap counts, layout shift (PerformanceObserver), long tasks, rAF frame traces, CPU profiles (CDP), hit-testing (`elementFromPoint`), and a WCAG contrast walk over the rendered DOM. Each was run at 1× CPU and again at 4× CPU throttle as a rough stand-in for a slower phone.
- **Scripts:** `/tmp/claude-0/-home-user-Training-Log/ab3591ba-446e-5bd1-be51-e042c89152cd/scratchpad/tools/` (`lib.js`, `flow1.js`, `toast.js`, `prof.js`, `switch.js`, `settle.js`, `milestone.js`, `food.js`, `swap.js`, `hdr.js`, `contrast.js`, `targets.js`, `hit2.js`, `sheets.js`).
- **Evidence:** every path below is under `/tmp/claude-0/-home-user-Training-Log/ab3591ba-446e-5bd1-be51-e042c89152cd/scratchpad/reports/design/`.
- **Limits:**
  - Chromium only, not WebKit or a real iPhone.
  - The timings come from a server CPU. Treat absolute milliseconds as relative, and the 4× figures as a worst case.

---

## 1. Verdict per area

| Area | Verdict | One line |
|---|---|---|
| **Today cover, logging a set** | Already high quality | One tap logs the ready set, with 0 layout shift at 1× and a press state on every button. The plate stack, warm-up ladder and drop offer are clear at arm's length. The friction is around the cover, not in it: the toast, the milestone and the swap (UXR-2, 4, 5). |
| **Rest** | Already high quality | The band reads as a timer, and +30 s, Skip rest and the steppers are all 44 pt or more and stay clear of Undo (hit-tested). Only the toast's flight across it is worth fixing (UXR-2). |
| **Supersets** | Small polish | "Then Triceps Pushdown · 60×12 · no rest between" is excellent. In the list, the pair's connector is a 1 px grey stub floating between the rows (`tabs/tabs/worktree/tabs-more-light-402.png`). |
| **Warm-ups** | Already high quality | The ladder "45 > 75 > 110 > 145 > 182.5×5", "Just the bar" and Skip warm-up read instantly (`evidence/today-states.png`, first frame). |
| **Finish and weekly recap** | Already high quality | The recap is the best screen in the app (`shots/default/worktree/recap-light-402.png`). Nit: the finish sheet has two "Done" buttons (header and footer). |
| **Food** | Worth real work (one item) | On the phone, the daily action, "Add a food", sits at the fold under the tab bar, and its results land below the fold or keyboard (UXR-3). The Duo layout already gets this right. |
| **Progress** | Small polish | The lead card (e1RM line, "Next session 185 × 5…", the ledger) is strong. On a Monday the Weekly Volume card shouts −100% in amber for every muscle (UXR-7). |
| **History** | Already high quality | The calendar, month rows and PR timeline are clean and in the ink. |
| **More, Care, Coach, Learn** | Already high quality | Ruled, quiet and consistent. Nit: the More sheet sets its row labels in the condensed display face, while every other list (Settings, Learn) uses Geist. |
| **Settings** | Already high quality | Grouped, explained, and no blue left. |
| **Sheets** | Small polish | Fast (no long tasks at 1×). Their motion doesn't match from sheet to sheet (UXR-8). |
| **Navigation and tab switches** | Worth real work (one item) | Every tab switch replays 400–600 ms of animation, with up to 61 animations at once (UXR-1). Search and Coach swap places between Today and the other tabs (UXR-6). |
| **Unfolded Duo** | Already high quality | Every `--duo` geometry check passes. The only FAILs are modal sheets covering the rail, which is expected. The two pages are the best expression of the vision. |
| **Accessibility** | Already high quality | The rendered-DOM contrast walk over 4 tabs × 2 themes found **0 real failures**. Its only hits were the swipe-delete emoji behind rows and a deliberately hidden repeat date. The detector's 108 "low-contrast" hits are static-markup false positives (it reads unrendered, hidden markup). Reduce Motion is honoured: the toast and view switches become instant. One target is under 44 pt: the list's swap glyph (UXR-4). |
| **Performance** | Small polish | Boot finishes init at 290 ms with one 166 ms task. Log set costs about 45 ms at 1×, including 18.7 ms of forced layout, and 370 ms at 4× (UXR-10). |

**Overall:** the app is already at or above the bar of the best trackers where it matters most: one-tap logging, the cover, rest, the recap and the Duo. What's left is about ten refinements. None needs a redesign, and most are S.

---

## 2. Ranked recommendations

Ranked by how often the owner would feel each one in normal use.

### UXR-1: Tab switches settle in under 200 ms, not 400–600 ms
- **Problem:** `switchView` runs three steps on every tab tap.
  1. The old view fades out over 150 ms. While it does, the new view is already `display:block` but sits below it, at top 2713 px, so it's off-screen.
  2. The new view then fades in over 320 ms with a slide.
  3. Every `.card` restarts a 420 ms rise stagger, and on Food every list row as well.
- **Measured:**
  - Animations run until 593 ms (Food), 438 (Progress), 430 (History) and 399 (Today), with up to **61 animations at once** on Food.
  - The new content first appears about 190 ms after the tap, already at 40% opacity.
  - Food's switch also forces a 62 ms synchronous layout (`void viewEl.offsetWidth`).
  - At 4× CPU the switch blocks the main thread for 190–370 ms.
  - Sources: `settle.js` and `switch.js` output; `shots/drive/switch-80ms.png` shows Food's rows still mid-stagger.
- **Change:**
  - Drop the exit phase. Show the new view immediately, with one opacity fade of 120–160 ms on the view only (the vision's own rule, §3.8: "view changes cross-fade 160 ms with no slide").
  - Keep the card stagger for the first visit to a tab in a session, or drop it.
  - Native iOS tab bars don't animate content at all, so instant is also fine.
- **Benefit:** the owner switches tabs dozens of times a day, and each switch would feel 2–4× quicker. It also removes the 62 ms forced layout.
- **Effort:** S. Update `test-view-switch-crossfade.js` deliberately, with a dated note.
- **Visual:** motion only. No contact sheet; check Reduce Motion.

### UXR-2: The Undo toast appears in place, and names a PR
- **Problem:** after every set, the toast starts at the bottom (top 831) and travels about 320 px up the cover to its clear slot (top 510).
  - It animates `bottom`, which is a layout property, with the 2.0-era spring overshoot `cubic-bezier(.34,1.4,.64,1)`.
  - At 4× CPU that's a measured CLS of 0.074 on the most frequent action in the app, all attributed to `#undoToast`.
  - It lands over the "Target: Stop 2–3 reps short…" line and the "Add how hard it felt…" hint. That's by design since UX-99, but it reads as clutter.
  - Meanwhile the only PR feedback mid-session is a tiny "PR" superscript squeezed into a chip. Evidence: `shots/drive/pr-500.png`, "230×6 PR".
  - Sources: `toast.js` output; `shots/drive/02-after-log.png`; `evidence/key-frictions.png`, frame B.
- **Change:**
  - Compute the slot first, then show the toast at its slot with opacity plus a 6–8 px translate, using `--ease-out` over `--dur-ui`. Remove `bottom` from the transition list.
  - When the logged set is a PR, make the toast's text say so ("Heaviest yet · Bench 230×6"). The toast already holds for 5 s and is already the mid-session channel BL-82 chose, so nothing new appears. That's one string branch.
- **Benefit:** a calmer, steadier moment after every set, and a PR you actually notice without a banner.
- **Effort:** S.
- **Visual:** yes for the PR copy, a contact sheet of rest at 402/375/320. The motion part has no visual change.

### UXR-3: On the phone, "Add a food" sits right under the day's numbers
- **Problem:**
  - On Food at 402, `#foodSearchInput` is at y 778–826 and the tab bar starts at 819, so the field is partly under the bar. The recent-food chips (`#foodRecents`, y 836–880) are fully under it.
  - After you tap and type "chicken", the field stays at the bottom and every result is below the fold. On an iPhone the keyboard covers them.
  - It gets worse as the day goes on: each eaten item pushes the search lower.
  - The unfolded Duo already does the right thing: search and recents head the right page (`shots/duo/duo/worktree/duo-food-light.png`).
  - Sources: `shots/drive/food-search-results.png`; `evidence/key-frictions.png`, frame C.
- **Change:**
  - At phone width, put the "Add a food" block (search, recents, Photo/Barcode/Describe) directly under the nutrition summary, above "Eaten", which is the Duo's order.
  - At minimum, on focus scroll the field to the top under the header, so results show above the keyboard.
- **Benefit:** food is logged several times a day. This removes a scroll and a blind search every time.
- **Effort:** S–M (markup order at phone width, or one focus handler).
- **Visual:** yes, a contact sheet of food at 402 in light and dark.

### UXR-4: Swap the lift from the cover
- **Problem:** "The bench is taken" is the most common mid-session change, and the cover has no swap.
  - To swap the lift on the cover, you scroll past the cover (about 880 px), find its row ("On the cover"), and hit the ⇄ glyph.
  - The glyph is **20×28 px** with no extended hit area. Hit-testing found its edges 12 px out land on `.ex-name` (which toggles the row) or `.ex-adjust-note`.
  - That's 2 taps plus a scroll on a sub-44 pt target, against 1 tap for everything else on the cover.
  - Sources: `hit2.js`, `targets.js` and `swap.js` output; `evidence/key-frictions.png`, frame D.
- **Change:**
  - Make the cover's exercise name (`Bench Press`, top-left) a button that opens the existing swap sheet (`subModalOverlay`, which is already quick and clear). Show it with the same ⇄ glyph after the name.
  - Give the list glyph a 44 pt hit area with a `::after`, the way `.fi-star` already has one.
- **Benefit:** swapping drops from scroll + 2 precise taps to 2 large taps, at the moment you're standing at a busy rack.
- **Effort:** S–M. Add a `test-tap-counts.js` case.
- **Visual:** yes (the name's affordance on the cover).

### UXR-5: The streak milestone never covers Log, and a tap dismisses it
- **Problem:** on the first open in a milestone week, which is a Monday and so a training day, the "8 weeks in a row" banner sits exactly over the cover's Log set row.
  - Hit-testing the centre of `#upNextLog` returned `celebrateBanner` at 0, 2 and 4 s, and the button only from about 5 s.
  - The banner has no dismiss control (only Share) and no tap or swipe to close.
  - It's the one place the app blocks its own primary action.
  - Sources: `milestone.js` output; `shots/default/worktree/today-dark-402.png`; `evidence/key-frictions.png`, frame A.
- **Change:** keep the moment, and:
  - a tap anywhere on the banner outside Share dismisses it;
  - while the cover is in view, it sits above the cover's button row, using the same lowest-free-slot rule UX-99 gave the toast, or in the header band.
- **Benefit:** the celebration stops costing you a set's worth of waiting.
- **Effort:** S.
- **Visual:** yes (milestone at 402 and on the Duo).

### UXR-6: Search and Coach keep one place on every tab
- **Problem:** on Today the header reads Search, Coach, Settings (x = 262, 306, 350). On Food, Progress and History it reads Coach, Search, Settings (Coach at 262, Search at 306). The two swap every time you leave Today, so muscle memory taps the wrong one. Source: `hdr.js` output.
- **Change:** one order everywhere. Search then Coach, which Today uses, matches the rail on the Duo (search above coach).
- **Benefit:** fewer wrong taps, and the header reads as one system.
- **Effort:** S (the slot-append order in `syncTodayChrome`, or the header markup).
- **Visual:** yes (tiny).

### UXR-7: Weekly Volume doesn't alarm on a Monday
- **Problem:** with one session logged on Monday, Progress → Weekly Volume shows −87% and −100% on every group, and amber "0 sets/wk — below the typical 10-20 range for growth" five times. The week has just started. Above it, the lead card's ledger correctly reads "Chest 2.0 / 10+". Source: `evidence/progress-volume-monday.png`.
- **Change:** while the week is in progress:
  - the percentage compares with last week **to the same weekday**, or is hidden;
  - the range line reads neutrally in `--text-2` ("2 sets so far · aim 10–20");
  - the amber "below range" verdict waits until the week has ended, or appears only on the last planned training day.
- **Benefit:** the screen stops telling an on-plan lifter they're failing four days a week. This is the motivation half of the mission.
- **Effort:** S–M (`volumeStatus` text, plus the week-progress fraction already used elsewhere).
- **Visual:** yes.

### UXR-8: One motion vocabulary: the vision's tokens actually in use
- **Problem:** UX-01 defined the vision's motion tokens, but almost nothing uses them.

  | Token | Uses |
  |---|---|
  | `--ease-out` | 3 |
  | `--ease-drawer` | 0 |
  | `--dur-sheet`, `--dur-press`, `--dur-moment` | 0 each |
  | `--dur-ui` | 1 |
  | 2.0-era `--ease-smooth` (Material) | 132 |
  | 2.0-era `--ease-spring` (overshoot) | 12 |

  So the sheets disagree: the set sheet rises 320 ms on Material ease, while the day sheet, More, swap, finish and recap rise 320 ms with an overshoot bounce. The vision asks for 420 ms on `--ease-drawer`, with no bounce. Source: `sheets.js` output; `grep` counts in `index.html`.
- **Change:** a mechanical pass, as its own version:
  - every bottom sheet uses `transform var(--dur-sheet) var(--ease-drawer)`;
  - entrances use `--ease-out` with `--dur-ui`;
  - the spring is retired (toast, sheets, rest pill).

  Run `review-animations` on the diff.
- **Benefit:** every sheet feels like the same physical object, which is the iOS-native "settled" feel the vision names. It also removes the last 2.0 bounce.
- **Effort:** S–M.
- **Visual:** motion only. Record before/after timings instead of a contact sheet.

### UXR-9: "Last time" on the cover (phone)
- **Problem:** on dumbbell, cable and machine lifts (most of a session), the cover has an empty band of about 330 px between the chips and Log. Examples: DB Curl in `tiles/tday-superset-dark-402.png` and the drop offer in `evidence/today-states.png`, frame 2.
  - Last session's sets for the lift, which `research.md` lists as what Hevy and Strong users rely on ("PREVIOUS column"), aren't visible on the phone cover at all.
  - The Duo's right page has them, and the vision's own `log-set` mock-up had "Last time 160 × 5". It was never built for the phone.
- **Change:** one quiet line under the reason line, in `--text-2`: "Last time 35×12, 35×12, 35×11 · Oct 26". It's built from the history the Duo's right page already reads. No new data or control.
- **Benefit:** you choose the weight without leaving the cover, and the empty band earns its place.
- **Effort:** M.
- **Visual:** yes.

### UXR-10: Log set without a forced layout
- **Problem:** the CPU profile of one Log tap at 1× comes to about 45 ms. Of that, `applyRestTimerCollapsedWidth` → `offsetWidth` forces an 18.7 ms synchronous layout (measuring the rest pill, which is hidden while the cover is in view). At 4× the same tap is a 370 ms long task, and the first toast frame arrives about 500 ms after the tap. Source: `prof.js` output.
- **Change:** skip the pill measurement while `body.cover-in-view`, or defer it to the next `requestAnimationFrame` after the write.
- **Benefit:** the most frequent action's feedback lands in the first frame on slower phones.
- **Effort:** S.
- **Visual:** no. Arguably engineering; listed because it's felt.

---

## 3. Small polish (one line each, no item needed unless the owner wants them)

- **The program line ellipsizes every day:** "Strength & Size · Week 4 of 5 · Accumulati…" at 402, and "Week 4 of 5 ·…" at 320. At narrow widths, drop the program name, which is already on the headline's day sheet, rather than cut the phase.
- **Chip text touches its borders at 320:** "182.5×4" has no inner padding (`shots/drive/small-320-pair.png`).
- **Food's "Chicken burrito bowl" row** wraps its ">" onto its own line. Keep the chevron with the last word.
- **The focus ring on the food search** draws a doubled outline (border plus outline, `shots/drive/food-search-results.png`).
- **The autoreg note above every list row's prescription** ("+1 set: every lats set hit its target at RPE 9 or less") runs two lines and sits above the prescription it modifies. Put it under the prescription, or shorten it to "+1 set ⓘ".
- **Effort vocabulary in one session:** "Stop 2–3 reps short" (cover), "1–3 RIR" (list), "Reps left" (rest), "RPE" (adjust and set sheet). Each was decided (BL-10, BL-108), but the owner may want the list's short form to read "1–3 left" to match the rest screen.
- **The finish sheet** has two Done buttons.
- **The More sheet's row labels** use the display face; other lists use Geist.

---

## 4. What I checked and found already right (no work)

- **Tap counts:**
  - Log the ready set: 1 tap.
  - Change day: 2.
  - Skip rest, or +30 s: 1.
  - Re-log a recent food: 1 (`test-tap-counts.js` holds these).
  - Open set details: 1 tap on a chip, and the set sheet opens in about 400 ms with no long task.
- **Layout shift:** 0 at 1× on boot, log, skip rest, adjust, set sheet and every tab switch. The only shift measured was the toast at 4× (UXR-2).
- **Contrast:** 0 real AA failures in rendered Today, Food, Progress and History, light and dark.
- **Reduce Motion:** the toast and sheets are instant, and tab switches settle in under 150 ms.
- **Duo:** every geometry check passes; the cover, history and Food split are excellent.
- **Recap, warm-up ladder and rest band:** keep exactly as they are.

## 5. Mock-ups

None made. UXR-3's "after" is the app's own Duo layout (`shots/duo/duo/worktree/duo-food-light.png`). Every other item is either motion, which a still can't show, or a single line or position change that the evidence screenshot already shows clearly enough to judge.

## 6. Evidence index

| What | Path |
|---|---|
| Four frictions side by side (milestone, toast, food search, swap) | `evidence/key-frictions.png` |
| Monday volume card | `evidence/progress-volume-monday.png` |
| Warm-up, drop, rest day and day sheet | `evidence/today-states.png` |
| Harness contact sheets | `shots/default/contact-sheet.png`, `shots/tabs/tabs/contact-sheet.png`; Duo PNGs and `geometry.txt` in `shots/duo/duo/worktree/` |
| Driven-flow screenshots and raw measurements | `shots/drive/` (`flow1.json` holds the per-action frames, long tasks and CLS at 1× and 4×) |
| Tiled full-page tabs | `tiles/` |
| Detector output (static, mostly false positives, see §1 Accessibility) | `detect.json` |
