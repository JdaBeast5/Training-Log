# HANDOFF v59 — Analysis 2.0 pass, quieter tags, gym-mode dead CSS (v3.312–v3.316)

Branch `claude/taste-skill-v2`, PR #35 (→ `Branch-1`). Baseline at session start: `check.sh` green.
Green after every increment below. Each version is its own commit with its own test.

## What changed
- **v3.312**: Analysis group headers are 2.0 disclosure rows: 15.5px bold, 44px, the same drawn muted chevron as History months and Learn (down = open, right = collapsed). The `›` text stays in the markup (aria-hidden, font-size 0), so the jump rail's label lookup is unchanged. Test: `test-app-2-0.js`.
- **v3.313**: Body & Health's `#analysisTrendRange` row (`.history-export-row`) now goes with its group. `setAnalysisGroupCollapsed` toggles `group-collapsed` on it, and `syncAnalysisGroupHeaders` hides it when every chart in the group has autohidden. Before, it sat alone under a collapsed header. Tests: `test-analysis-collapse.js` (real markup, sabotage-verified).
- **v3.314**: Exercise Progress rows. Figures use the sans face with tabular numbers (was mono). `Best 185 lb` is plain (was a yellow 🏆 badge). "↑ Ready to go up next session" uses `--plate-green`, like the chips' ↑ (was a yellow ⬆). Test: real `renderExerciseProgress` invocation in `test-app-2-0.js`.
- **v3.315**: The `.super-tag` line under an exercise name (body-goal focus, swapped from, Custom) is one muted 12px style; it was yellow, green, blue and purple. Custom drops its ✏️.
- **v3.316**: Removed the gym-mode rules for set-row parts (`.set-row`, `.set-row-content`, `.set-num`, note/next/drop buttons, `.set-status`, `.set-note-input`, drop rows). Since v3.301, gym mode hides `.sets-block > .set-row`. Proof: computed styles of all 3,109 rendered gym-mode elements, with each exercise opened in turn, were identical before and after (scratchpad `gymsnap.js`). The pink-tint rule (row wells must stay opaque over `.swipe-delete-bg`) now sits as a comment beside the hide rule, because the warm-up rows still depend on it. Guards updated with dated notes:
  - `--gym-panel-gradient` count 3 → 1;
  - white rgba 99 → 90, black 65 → 64;
  - the Gym Mode teal-literal floor is gone;
  - the gym audit note-field tests were replaced by a v3.316 guard.

## Flagged, not fixed (no drive-by fixes)
- **Exercise Progress colours a lift's weight gain red.** The "+N lb since first log" line reuses `.w-up` (red) / `.w-down` (green), which mean bodyweight up or down. For a lift, up is good. Needs the owner's OK, then its own increment.
- **Week Over Week (Analysis) is cramped at 390px.** The "vs Prior Wk" column wraps and clips.
- **Tooling note:** `switchView()` does not run view renderers; `showView()` does. Screenshot scripts must use `showView`, or Analysis cards look empty. This is not an app bug.

## Still open
- Today's program write-up length: the owner is choosing between shortening all 55, collapsing the long one by default, or leaving them as they are.
- Safari/iPhone verification is still blocked (WebKit download denied by the network policy).

## Addendum: concise program overviews (v3.317–v3.321)
The owner chose to rewrite all 55 program and style overviews shorter "without losing important content". Five batches, each its own version:
- v3.317: main programs, first 13;
- v3.318: the other 12 main programs;
- v3.319: martial-art, cycling and yoga styles;
- v3.320: watersports;
- v3.321: medical.

Total went from 5,989 to about 3,250 words: average ~109 → ~59, every overview ≤70 words. The overviews still open by default, and the 3–5 sentence floor in `test-program-overview.js` still holds. The new `test-concise-overviews.js` pins two things:
- the 70-word ceiling for all 55 (with a count anchor of 55);
- one or more phrases per entry that must survive the cut. These cover every safety caveat, clearance step and warning sign (medical red flags, hot yoga in pregnancy, head-impact and clinch limits, the kite-instruction limit, and others).

If you edit an overview, keep its MUST_KEEP phrases or update them deliberately.

## Addendum 2: performance colours, day-count notes, day notes (v3.322–v3.331)
- **v3.322**: A lift's weight change, the estimated-max trend and the distance trend use the new `.perf-up` (green) / `.perf-down` (muted) classes. They had borrowed bodyweight's `.w-up` red. Bodyweight is unchanged. Test: `test-performance-delta-colours.js`.
- **v3.323–v3.329**: All 222 day-count variant overviews (`PROGRAM_DAY_COUNT_VARIANTS`) rewritten, 11,011 → 4,785 words, each ≤45 words.
  - Removed: repeated frequency-research arguments, and pointers to text the user can't see from there ("in-code notes", "this program's own rest-day note").
  - Kept: oly's "coaching consensus" caveat on every count, which `test-configurable-training-days.js` pins.
  - `test-concise-overviews.js` enforces all of this.
  - Scratchpad tooling, if more passes are needed: `vextract.js` re-extracts the variants; `vapply.py` replaces by path and handles duplicated texts by source order.
- **v3.330–v3.331**: Every day note (rest-day or program-day `note`) that ran over 30 words was rewritten; none now exceeds 40. Two non-day notes, the NICE waist-ratio note and the folate note, were rewritten in the same pass. `test-concise-day-notes.js` collects every real day note and pins each safety phrase. Oly's "bar-free on purpose" stays, because an existing guard pins it.
- **Not yet touched:** exercise technique cues (behind "Technique & focus"), Analysis card hints, Learn content, and old What's New entries.

## Addendum 3: less writing app-wide, round 2 (v3.332–v3.349)
- **v3.332, Analysis notes:** dropped the "Appears once…" clauses (those cards are hidden until they have data) and tightened the Strength Context note. Test: `test-concise-copy.js`.
- **v3.333–v3.335, technique cues** (`content-exercises.js`, behind "Technique & focus"): every cue that was over 24 words (178 of 964) was rewritten; none is over 24 now and no cue was dropped. Test: `test-concise-cues.js`.
- **v3.336–v3.349, Learn masterclasses** (`content-masterclasses.js`): rewritten one sport per version, 14 sports in all; ~49,800 → ~27,300 words. Every technique still has its five labelled points (Setup / Execution / Whole-body integration / Common mistake / Coaching or Judging insight), and each point is ≤25 words. Test: `test-concise-learn.js`, which checks:
  - the structure of all 274 techniques;
  - the word ceiling, which must cover all 14 sports;
  - the safety phrases for each sport.
- **Static content lives outside index.html:** `content-exercises.js`, `content-masterclasses.js` and `content-citations.js` are separate files loaded by `<script src>`, which `testHelpers.readIndexSource` also loads. Since v3.858 (ENG-4, owner "Save them") they're essential precache entries in sw.js, served network-first with the shell (fetched with `cache:'no-cache'`). Keep them there.
- **Scratchpad tooling for rewrites:**
  - `capply.py` (cues) and `lapply.py` (Learn) match each old literal in single, double or `\uXXXX`-escaped form, and `lapply.py` enforces the same count and labels;
  - `lfix.py` makes exact in-place trims;
  - `ship.py` bumps the version, adds the What's New entry and extends the test lists.
- **What's New was not rewritten, deliberately.** The app shows only the latest five entries (unseen ones at boot, or via Settings → What's New). The ~250 older entries never reach the screen and serve as the developer changelog that code comments cite, so rewriting them changes nothing a user sees.
- **Flagged, not fixed:** one Olympic Lifting Front Squat insight reads a little backwards in the original ("can clean more than you can front squat … masking a strength gap"). I kept its meaning as written; worth a coach's eye.

## Addendum 4: post-2.0 audit (v3.350–v3.357)
Impeccable `audit` plus Apple HIG review, run live in Chromium at 390×844 over every tab, sheet and gym mode. It covered errors, overflow, target sizes, accessible names, contrast sampling, input font sizes (iOS zoom) and an emoji sweep. A scripted core-flow run then checked:
- logging food, water, bodyweight, sleep and groceries;
- search;
- switching programs and back;
- a Care check-in;
- jumping from a History calendar day;
- a setting persisting across reload;
- opening What's New;
- entering and leaving gym mode;
- the rest timer start, +15s and close;
- long-press opening the set sheet under both mouse and touch.

Everything in the flow run worked. The fixes, each with a test in `test-audit-fixes.js` and sabotage-verified:
- **v3.350:** the food-row pencil's real tap area was 13×15; it's now 30×45. Two `::after` rules had collided.
- **v3.351:** the idle rest timer is `inert`, kept in sync with `.active` by a MutationObserver.
- **v3.352:** three empty states said "below" for controls that are above.
- **v3.353:** the PR timeline dropped its 💪/🏆.
- **v3.354:** Week Over Week showed "—g" with no protein data, and its "vs Prior Wk" label wrapped. Now "—" and "Change".
- **v3.355:** the grocery and supplement text fields, and word placeholders, moved from mono to sans.
- **v3.356:** six sheets now close with a Done/Cancel text button instead of a ✕ circle (white-alpha guard 90 → 89).
- **v3.357:** day-strip labels (2.34:1) and chip superset tags (3.5:1) now measure ≥4.5:1.

**Verified false positives:**
- collapsible card headers are 22px boxes, but their `::after` gives a 44px hit area;
- the day strip scrolls horizontally on purpose;
- every input renders at 16px or larger, so iOS won't zoom.

**Open P3s:**
- "Watch form video" is 4.39:1 and starts with a ▶ glyph;
- the drop-set button uses a ⤵ glyph;
- the food star ☆ is a text glyph.

**Still unverified:** a real iPhone or Safari.

## Addendum 5: glyph icons and the AI pass (v3.358–v3.371)
Owner: "confirm and enhance all the AI features we have in it so far, improve it with current capabilities across the whole app. Then after that, let's make it live."

**Glyphs (the audit's open P3s)**, tested in `test-glyph-icons.js`:
- **v3.358:** "Watch form video" uses a mask-drawn play mark, `#7A93FF` (5.66:1 on `--surface2`, scoped to this link only, not a token change) and a 44px minimum height.
- **v3.359:** the drop-set button draws a step-down arrow on `::before` (its `::after` is still the hit area).
- **v3.360:** the food favourite is a drawn star on `.fi-fav::before`, outlined or filled with `.favorited`. It follows the same two-class pattern as `.fi-delete`, so the base `.fi-star` is untouched.

**AI**, tested in `test-ai-current-api.js` (network stubbed at `fetch`) and `test-coach-chat-context.js`:

| Version | Change |
|---|---|
| v3.361 | `anthropic-version: 2026-10-21` on both endpoints. That version removes sampling params, assistant-side documents, user-side citations and Admin API fields; this app sends none of them. |
| v3.362 | `AI_MODEL_DEFAULT = 'claude-sonnet-5-5'` (was Sonnet 5, same price). |
| v3.363 | `AI_MODEL_FAST = 'claude-haiku-5-5'` for the six quick calls (was Haiku 4.5, ~10x cheaper now). See the Haiku note below. |
| v3.364 | Sonnet calls send `fallbacks:'default'` with `anthropic-beta: server-side-fallback-2026-07-01`. Haiku never sends it (no server-side fallback there). `stop_reason:'refusal'` is checked before content is read. If the API rejects the beta field, the request is resent once without it. |
| v3.365–v3.369 | Structured outputs (`output_config.format` json_schema) for describe-a-meal, food photos, label scan, recipe finder and supplement recommendations, all from one `AI_JSON_SCHEMAS` object. A test checks the API's schema rules, each prompt's documented empty reply, and that the supplement enums match `SUPPLEMENT_EVIDENCE_LABELS` / `SUPPLEMENT_FREQUENCY_META`. |
| v3.370 | **Bug:** coach chat's `slice(-10)` began with a coach reply from the sixth question on, and the API requires the first message to be the user's. Fixed in `coachChatApiMessages`. |
| v3.371 | Coach chat's own notices (no key, couldn't reach the coach) are `notice:true`: shown in the chat, never sent to the model. |

**Haiku 5.5 thinks by default** (Haiku 4.5 never did), and thinking spends from `max_tokens`: the HANDOFF v30 failure. So every Haiku call sends effort `'low'` and a raised ceiling (1024–3000). The prompts set their own reply length.

`callClaudeChat` / `callClaudeVision` now take `(…, model, effort, schema)`. The old model gate on effort is gone, because every current model accepts it.

**Confirmed in Chromium with the API mocked at the network layer** (`scratchpad/scripts/aiflows.js`; the mock rejects whatever the current API would reject). Zero request problems and zero page errors across:
- coach chat ×7 (turns 6–7 send 9 messages, starting on a question);
- describe a meal, recipe finder, supplement recommendations, supplement insight;
- label photo, food photo;
- weekly recap and nutrition check-ins;
- adapt workout.

**Not run in the browser:**
- Cross-Metric Insights (the seed data is too thin);
- the tailor button (none on the seeded day);
- photo comparison and form video;
- the Today standout.

All of these share the tested request path, and most have their own suites.

**Considered and skipped:** prompt caching on coach chat. The system prompt is short (likely under the cacheable minimum) and the 10-message window slides every turn after the fifth question, so the saving is near zero.

**Still unverified:**
- **Live API:** no key here. In particular, confirm on device that the refusal-fallback beta is accepted from a browser; if not, the v3.364 guard falls back to a plain request.
- **iPhone / Safari:** not tested.

**Flagged, not fixed:**
- the favourite star's `aria-pressed`/`aria-label` aren't updated on tap (pre-existing);
- `.fi-delete::after` draws the trash glyph and so overrides the shared 44px hit area (the same collision v3.350 fixed for the pencil);
- the set note button still uses a 📝 emoji.

## Addendum 6: flagged items, the exercise logger and Settings (v3.372–v3.379)
PR #35 was merged (v3.371 live; the Pages deploy succeeded). This batch is on `claude/taste-skill-v2`, restarted from `Branch-1`, and **not yet live**: it needs a new PR and merge.

**Flagged items**, tested in `test-flagged-fixes.js`:
- **v3.372:** Olympic Lifting's Front Squat insight now reads the right way round: the front squat should out-lift the clean, and when the two are close the recovery is the limiter.
- **v3.373:** the food favourite star updates `aria-pressed` and its label on tap.
- **v3.374:** the custom-food trash icon moved to `::before`. Its tap area was 13×14, now 30×44 (Chromium `elementFromPoint`).
- **v3.375:** the set note button draws a note icon instead of "+" or 📝.

**v3.376: every open exercise logs like Up next.** Owner: "I want each exercise to look like the first of the day."
- Each open exercise's `expand-wrap` starts with `exLoggerHtml()`: "Set N of M", big weight/reps/RPE tiles and Log set. Supersets name the lift.
- The logger is filled by `fillSetLogger`, shared with Up next and extracted from `renderUpNext`. It logs through `commitSet`, the same row write and Undo as a chip tap.
- Tiles refill only when the target set changes (`panel.dataset.rowKey`), so typed values survive re-renders.
- `#exerciseList .sets-block > .set-row{display:none}`: the raw rows are hidden on Today too, as gym mode already did. They remain the source of truth.
- The 76px name-column indent is gone from sets-block, summaries, badges, cautions and Technique.
- The rep-range hint (`::placeholder`) is 17px so "10-12" fits, including on Up next.
- Gym mode shows no extra loggers (they carry `.up-next`).
- Covered by `test-exercise-logger.js`.
- **Trade-off, same as gym mode:** with the rows hidden, there is no swipe-to-delete for a set. Drops, notes and clearing go through the set sheet (long-press a chip).

**v3.377–v3.379: Settings is an iOS inset-grouped list** (`test-settings-grouped.js`):
- **Structure:** each section is a header, one `.settings-group`, then footer notes. Slots are `display:contents`, so reparented cards become rows.
- **Switch rows** drop their duplicate label.
- **Pickers** are rows with the value on the right. The "(default)" suffix was dropped from Double progression.
- **Card rows:** no icons, grey chevrons, and the summary hides while the row is open.
- **AI row wording** is current; with a key saved, the summary reads "Connected".
- **"You":** a "Set up your profile" jump row until the profile moves in.
- The `:has()` rules are checked as declared (jsdom can't match `:has()`) and verified in Chromium.

**Testing note:** Chromium screenshots must block service workers (`serviceWorkers:'block'`), or the SW serves a stale `index.html`.

**Still unverified:** a real iPhone/Safari; the live Claude API.

## Addendum 7: Today's Priorities review (v3.380–v3.383)
PR #36 was merged (v3.379 live). This batch is on `claude/taste-skill-v2` and is **not yet live**.

Owner: "evaluate if they're necessary or redundant, also make them removable by swiping." The tests are in `test-today-priorities.js`.

**Removed or merged:**
- **v3.380, Sleep row:** removed, along with `getSleepInsight` (now dead code). It duplicated Readiness (same <6h threshold), and the two rows' advice disagreed.
- **v3.381, Deload row:** removed (`getDeloadInsight`). The day header already shows "Week 5 of 5 · Deload" from the same `isDeloadWeek()`; the time reads "(deload)", sets are cut, and the chips suggest lighter weights.
- **v3.382, cycle phase:** one row now. `getCycleInsight` returns training plus `<b>Food:</b>` plus the Nutrition link. `getCyclePhaseNutritionInsight` is gone, and its tests were moved onto `getCycleInsight`.

**Kept:**
- pregnancy-heat safety;
- readiness;
- the session heads-up (exercise cautions are inside collapsed exercises);
- the deficit guardrail;
- the supplement nudge (now hideable);
- the stale resting region;
- weigh-in, hydration and backup.

**v3.383, swipe to hide:**
- Every row is a `buildSwipeItem` row wired with `makeSwipeable`.
- Hiding is for today, with an Undo toast. It's stored as `priorities-hidden = {date, ids}`, and any other date reads as empty.
- `#todayInsightsList .swipe-content` is opaque `--surface2`. `test-swipe-content-height-fix.js` now counts only unscoped `.swipe-content{` declarations (dated note).
- Confirmed in Chromium with a real drag, the hide, the toast and a reload.

**Known gap:** like every swipe list in the app, there's no keyboard or VoiceOver path to hide a row.

## Addendum 8: app icon, launch and header mark (v3.384–v3.386)
Owner: a more luxurious, more fitting glyph and a launch animation that follows light, dark and grayscale. This batch was built with the apple-hig skill. Its `app-icons` reference is pending, so the live HIG page was read from its JSON endpoint.

**v3.384, icon** (`test-app-icon.js`):
- **Design:** the plate face-on (rim, hub ring, bore), with one seventh of the rim lit coral→rose, on the app's near-black aura. The aura is quieter than the UI's.
- **Choice:** picked from three concepts after simulating Default, Dark, Tinted and Grayscale tiles in Chromium.
- **Source:** `icon.svg` is the 1024 master; all PNGs are rendered from it, opaque and square except the RGBA monochrome.
- **iOS limits:** a home-screen web app gets ONE `apple-touch-icon` and cannot ship dark or tinted variants. iOS generates them, so the mark separates its parts by luminance, which is what tinted and grayscale keep.
- **Installed copies:** iOS reads a web clip's icon only when it is added. Existing installs keep the old icon until removed and re-added, and removing a home-screen web app deletes its data, so **export a backup first**.

**v3.385, launch** (`test-launch.js`):
- `#launch` is the first element in `<body>`, with an inline IIFE.
- **Sequence:** the rim draws from the cut, then the hub, the lit seventh and the bore; then a fade with a slight scale.
- **Timing:** about 1.15s minimum, waiting for `load`; a 4s cap; a tap skips it.
- **Cold launch only:** sessionStorage `launch-played` prevents replays on reload.
- **Appearances:** dark uses `var(--aura), var(--bg)` for a seamless hand-off; light is porcelain with a graphite mark; Increase Contrast drops the aura; Reduce Motion shows the finished mark and cross-fades in 0.2s.
- `test-visual-polish-audit-fixes.js` now allows `prefers-color-scheme` only in `.launch`-scoped blocks (dated note).
- **Note:** the app itself is still dark-only, so in light mode the launch hands off from porcelain to a dark app with a fade.

**v3.386, header mark:** the 14px brand mark beside "Training Log" is the same plate (no hub ring at that size).

**Not done:** iOS `apple-touch-startup-image` (per-device static launch images shown before the HTML parses). iOS still shows its own blank screen for that first moment.

## Addendum 9: smoother launch (v3.387)
PR #37 was merged (v3.386 live). Owner: "make the starting animation more smooth".
- **Causes:**
  - The mark drew itself with `stroke-dashoffset`, which isn't composited, so it stuttered while the app's large script parsed.
  - The phases ran at different speeds, and the bore bounced with an overshoot curve.
- **Now:**
  - Four stacked `<svg class="launch-layer">` (rim, lit, hub, bore) animate transform and opacity only (`will-change`).
  - They share one gentle ease-out, `cubic-bezier(.33,1,.68,1)`, with no overshoot: the rim turns in from -60°, the lit seventh orbits from -160° and settles, the hub and bore scale in.
  - The page holds 1.35s, then fades over 0.55s with a slight lift.
- **Tested:** `test-launch.js` asserts the transform/opacity-only keyframe and the curve (sabotage-checked with the old overshoot).
- **Checked in Chromium:** frames every 100ms show even, decaying motion, settled by ~0.9s.

## Addendum 10: translucent lists (v3.388–v3.389)
PR #38 was merged (v3.387 live). Owner: lists covered the aura (the supplements and food selection). The tests are in `test-translucent-lists.js`.
- **v3.388, swipe rows:** every `buildSwipeItem` row (supplements, food log, grocery, weight, BP, glucose, measurements, priorities) had an opaque `.swipe-content` (`--surface`), because the red `.swipe-delete-bg` filled the whole row behind it.
  - The red layer is now clipped to the uncovered strip: `clip-path:inset(0 0 0 calc(100% - var(--swipe-reveal)))`. `makeSwipeable` sets `--swipe-reveal` as the row moves, and `.is-dragging` disables its transition while the finger is down.
  - Rows use the new `--row-fill: rgba(white, .045)`.
  - Verified in Chromium: 60px of red mid-drag, 80px open, no pink tint on the translucent row.
  - Warm-up rows keep their own opaque well (the "pink-tint rule"); it's no longer required, but it was left as is.
- **v3.389, other list tiles:** `--row-fill` replaces `--surface2` on twelve in-card tiles: `.food-item-btn`, `.gsearch-hit`, `.sub-option`, `.photo-result-card`, `.ex-detail-body`, `.custom-program-box`, `.cycle-phase-card`, `.care-relief`, `.rest-done-row`, `.targets-strip`, `.exh-stats > div` and `.program-panel` (sheen kept).
  - Floating layers (the `.ex-suggest` dropdown, sheets, toasts, modals) stay opaque on purpose.
- **Updated guards:** the white-alpha count went 89→90, and `test-swipe-content-height-fix` now checks for `--row-fill` (dated notes).

## Addendum 11: brand mark as a home button (v3.390)
Owner: "Make the new symbol a bit bigger and make it act like a home button that gets you to the top of the Today tab."
- **The change:** the header plate mark is now 20px (was 14px). It's a `<button id="brandHome" aria-label="Today, back to top">` with no box of its own and a 44px tap area on `::before`, and it presses in to 0.88 on `:active`.
- **`goHome()`** (just before the `VIEW_KEYS` wiring): it closes the More overlay, then:
  - off Today, it calls `showView('today')`, which already lands at the top;
  - on Today, it smooth-scrolls to the top, or jumps there instantly under Reduce Motion.
- **Tested in `test-app-icon.js`:** a real `goHome` invocation for both branches and for Reduce Motion, the CSSOM sizes, and a check that the button is wired exactly once. Every one was sabotage-checked. The v3.386 test's anchor regex now matches the button instead of the span (dated note).
- **Checked in Chromium on the seeded page:**
  - The mark is 20×20 and reads well next to "Training Log".
  - On Today, a tap from scrollY 2537 returned to 0.
  - From History, a tap landed on Today at the top.
  - There were no page errors.
- **Unverified on an iPhone:** the feel of the smooth scroll and the press feedback.

## Addendum 12: rest days hide Up next (v3.391)
Owner (screenshots of Rest / Cardio and Full Rest showing "Squat 0/23"): "the rest days show exercises? Is that by design?" It wasn't by design.
- **Cause:** `renderWorkout`'s `if(day.rest)` branch returns early, before the `renderUpNext()` at the end of the function. The Up next card therefore kept the last training day's lift. It has carried that stale state ever since Up next was added (v3.290).
- **Fix:** the rest branch now calls `renderUpNext()` after the rest note replaces the rows. With no set rows, the card hides itself through its existing "rest day: nothing to log" path.
- **Tests:**
  - `test-up-next.js` extracts the real rest branch, runs it against a card that Squat filled, and asserts the card is hidden. It's sabotage-checked.
  - The call-count guard is now two calls, one per path.
  - `test-set-chips`' ordering check uses `lastIndexOf`. Both changes carry dated notes.
- **Checked in Chromium:**
  - Day 1 then Day 3 (seeded page, real plate taps): the card is hidden, and the rest note leads.
  - Every day rendered after Day 1: only d3 and d7 (the rest days) hide the card.
- **Flagged, not fixed:** on a rest day the card still shows "Full session" / "Gym mode", "+ Add custom exercise" and "Adapt this session", all of which are workout controls. The rest branch never renders custom exercises, so adding one on a rest day saves it but shows nothing.

## Addendum 13: agreed next work (NOT started), gym-mode warm-up flow, and the 5×5 chip finding
The owner ran low on session budget. This addendum records the decisions; the code is unchanged.

### Gym-mode warm-up flow (owner approved; build as 3 separate increments, GYM MODE ONLY)
The owner's problem: "jumping around between bottom of the screen then top then next".
- **Current order:** working-set chips → a full-width "Same as Last Time" → the ramp title and note → orange warm-up rows with checkboxes. The dock's Log button skips warm-ups (`refreshGymLogBtn` and `findNextSetRow` only see `.set-row`).
- **Mock:** a Playwright DOM-injection mock of the agreed design is the script `gym-mock.js` in the previous session's scratchpad. It doesn't persist, so rebuild it if you need a picture.

Increments:
1. **Warm-up chips:** in gym mode, the ramp becomes orange chips above the working chips, under the label "Warm-up · not counted". Order: Bar, 40%, 60%, 80%.
   - Tapping a chip edits its weight and reps, like the set sheet does.
   - `.warmup-strip` rows are hidden in gym mode but stay the source of truth, with the same storage (`saveExWarmupSet`, `todayEntry.warmups`).
   - A single "Skip warm-up" control skips the whole ramp (owner's choice), reusing the `warmupsSkipped` mechanism for all steps.
2. **Dock Log button:** walks the undone warm-up steps first ("Log 45×8", orange), then the working sets. The glow follows it, with Undo the same as a chip.
   - No rest timer after a warm-up step (owner accepted).
   - Today's "Up next" card and the per-exercise logger do not include warm-ups (owner: gym mode only).
3. **"Same as Last Time":** in gym mode, a small text link under the working chips instead of the full-width button.

### Investigated: 5×5 Squat chips showing 135×10, 185×10, 225×8, 275×4, 275×4
- **Cause:** in `renderWorkout` each set row's placeholder is `prior.sets[setIdx]`, set by set, adjusted by `computeSuggestedSet`. `prior` can come from another program (the owner's button read "Same as Last Time (Strength & Size)", i.e. `priorIsCrossProgram`).
  - So a 5×5 copies the other program's pyramid, set by set: its reps (10/10/8/4/4) and its weights.
  - Nothing reconciles the copy with today's prescription (5 reps × 5 sets at one working weight).
- **Proposed fix (not done; a progression-engine behavior change, so test first):** when `prior` is cross-program, or its set shape doesn't match the current prescription, derive every working set from one basis: the top set via `computeSuggestedSet`, with reps from the current prescription.
  - Keep the per-set copy only when the shape matches.
  - Needs a REAL-invocation test with a cross-program pyramid prior, and a sabotage check.

## Addendum 14: gym-mode warm-up flow and cross-program sets (v3.392–v3.395)
This builds the plan from addendum 13. The owner chose: skip the whole ramp, warm-ups in gym mode only, no rest timer after a warm-up. Each item is its own commit and test, sabotage-checked and confirmed in Chromium on the seeded page.
- **v3.392, warm-up chips (`renderWarmupChips`, drawn by `renderAllSetChips`):**
  - In gym mode the loggable ramp is orange chips above the working chips. The `.warmup-strip` rows stay hidden as the source of truth.
  - Tapping a chip ticks or unticks the real row's checkbox; its own change handler saves.
  - "Edit" toggles `.warmup-editing` to show the rows.
  - "Skip" calls `strip._skipAll`, which `wireSetsBlock` sets: every step's label goes into `warmupsSkipped`, with an Undo snapshot. Afterwards the row reads "Warm-up skipped · Restore".
  - Skip is absent for a superset member's ramp, because its rows sit outside `.sets-block` and so never get the hook. The rows weren't wired for logging before this change either; flagged, not changed.
  - **Deviation from the plan:** a chip tap marks the step done rather than opening the set sheet. The sheet is `.set-row`-specific (`.ex-weight` and so on), and the warm-up rows use `.warmup-weight`. Edit covers changing numbers.
  - Orange is a literal `rgba(255,122,51,…)` inside the gym block, per the rgba consolidation guard.
- **v3.393, the dock walks the warm-ups (`pendingWarmupChip`):**
  - While the open exercise has a ready warm-up step and no working set logged, the Log button reads "Log 45×8" (`.is-warmup`, orange) and logs the step through its chip, with Undo. The working chip's glow waits.
  - `refreshGymLogBtn` restores the glow when the ramp is done, using `renderSetChips`' rule.
  - `enterGymMode` and `exitGymMode` call `renderAllSetChips()` so the label and glow are right immediately.
- **v3.394:** `body.gym-mode .set-actions .same-as-last-btn` is a 44px text link. Today's button is unchanged.
- **v3.395, `priorSetForSlot`:**
  - The 5×5 cause from addendum 13 is fixed. Own-program history still copies set by set.
  - From another program, every slot starts from the heaviest set that reached today's bottom rep, at today's reps. If none reached it, there's no basis.
  - The ramp's basis follows the same rule; `chooseRampBasis` falls back to that basis instead of the other program's top set.
  - The "Last top set" hint and "Same as Last Time" still show the other program's real numbers, on purpose.
- **Harness updates (dated notes):** `test-set-chips` and `test-exercise-logger` (`renderWarmupChips`), `test-gym-set-chips` (`pendingWarmupChip`, warm-up functions, Undo stub).
- **Unverified on an iPhone:** the chip sizes at real thumb reach, and the orange dock button in sunlight.

## Addendum 15: rest-day spacing, translucent fields and controls (v3.396–v3.399)
Owner (Rest / Cardio screenshot): "Fix the spacing for the fields, also check all the tabs for any fields that are not yet translucent". Each item is its own commit; the tests are in `test-fields-translucent.js`, sabotage-checked.
- **v3.396:** `.rest-done-row` gets `margin:14px 0`. On a rest day it's the last item in the list, and "+ Add custom exercise" sat flush against it (0px).
- **The audit:** a Playwright script ran over every `VIEW_KEYS` tab of the seeded page, with collapsibles opened. It flagged every visible input, select, textarea and button with an opaque computed fill.
- **v3.397, entry fields:** nine rules move to `--row-fill`: `.care-input`, `.food-search-input`, `.weight-input-row input`, `.macro-input-row input`, `.history-export-select`, `.ex-input`, `.set-note-input`, `.gsearch-input`, `.custom-form input[type=text]`. `select option` stays solid, because on some platforms the option list is its own surface.
- **v3.398, date bar:** `.log-date-bar` (the owner's "Today field") becomes `--glass-fill`, and `.log-date-nav` and `.calendar-nav-btn` become `--row-fill`. Backdating's yellow wash is kept.
- **v3.399, secondary controls:** 23 rules for buttons and chips inside cards become `--row-fill`; the test lists them.
- **After the change:** the re-audit finds only the deliberate solids: the active tab pill, the gym-offer and banner primaries, and the active food category.
- **Kept opaque on purpose:** floating layers: the settings sheet groups and `.settings-jump`, `.ex-suggest`, the lightbox, and the calendar and masterclass close buttons.
- **Flagged, not changed:**
  - Checkbox wells (`input[type=checkbox]`) still use `--surface2`.
  - Icon wells (`.ex-thumb`, `.pose-icon`) still use `--surface2`.
  - The progress tracks (`.macro-bar-track`, `.vol-bar-track`, and so on) are opaque too, but those are meters, not fields.

## Addendum 16: pull to refresh, ramp only in gym mode (v3.400–v3.401)
- **v3.400, pull to refresh** (owner: "make the refresh function more responsive"):
  - **Cause:** the gesture followed pointer events, and iOS Safari fires `pointercancel` once it treats a drag as a scroll. A pull at the top is exactly that.
  - **Touch input now uses touch events.** `touchmove` is non-passive and claims the drag only while it's a downward pull from the top, so the page doesn't bounce. Sideways moves and `.swipe-content` are ignored. Mouse and pen keep pointer events, filtered with `pointerType !== 'touch'`.
  - **Faster reload:** `RELOAD_DELAY` is 150ms (was 500ms).
  - The IIFE is now named `pullToRefresh` for `test-pull-to-refresh.js`.
  - **Checked in Chromium:** iPhone 13 emulation, with a CDP touch drag. Not yet felt on a real phone.
- **v3.401, ramp:** the owner meant "the ramp only in gym mode", but v3.392 had changed only gym mode's display and left Today's list as it was.
  - `body:not(.gym-mode) #exerciseList .warmup-strip/.warmup-box{display:none}` hides the loggable rows, the read-only table and the nudge everywhere outside gym mode.
  - Saved data and the `warmupSetsEnabled` setting are unchanged.
  - The rgba consolidation guard now counts three `.warmup-box` rules (dated note).

## Addendum 17: fields, buttons and rows wear the cards' glass (v3.402–v3.403)
Owner: fields on Analysis, History, Care, Coach and Learn were "not quite there".
- **Finding:** the computed fills were already translucent (`--row-fill`, 4.5% white). Visually, though, the fields read as dark recessed slabs next to the frosted `--glass-fill` cards and buttons. Two surfaces really were opaque, and both slipped past the v3.396 audit:
  - `.program-select` (Care's area picker, Training Style): its gradient started at `--surface2`, and the audit skipped gradients.
  - `.settings-jump` on Analysis: the audit ran with that group collapsed.
- **v3.402, fields:**
  - The fields take `--glass-fill`, a `--glass-hair` edge and a `--rim` highlight, in place of the dark inset. That covers `.care-input` (and its focus state), the food search, the weight and macro rows, the History export picker, set notes, global search and the custom-exercise form.
  - `.program-select` gets the glass fill and edge but no highlight; that follows v3.283's no-shadow rule, which `test-today-no-glow` enforces.
  - `.ex-input` (set rows, hidden on Today) keeps `--row-fill`.
  - Dated test updates: the `care-input:focus` cascade string, white rgba total 90→89, black 64→62.
- **v3.403, controls:**
  - v3.399's 23 in-card controls, plus `.settings-jump`, take `--glass-fill`, and their opaque `--line` edges (18 of them) become `--glass-hair`.
  - `.settings-group .settings-jump` stays transparent inside the sheet.
- **Rule of thumb now:** anything you tap or type in inside a card wears the card's glass. Swipe list rows keep `--row-fill`. Floating layers stay opaque.
- **Audit for next time:** open every collapsible first (including `.analysis-group-header.collapsed`), and check `background-image` for gradients that start on opaque tokens as well as `background-color`.

## Addendum 18: Learn tab rework (v3.404–v3.420)
Owner: "fix the writing and formatting per our skills in the Learn tab… shorten the citations, make the content more concise like the rest of the app." The rules applied come from impeccable's clarify guide (say each idea once; help text adds something rather than restating the heading; consistent terms; as short as possible without losing meaning).
- **v3.404, Research & Sources:**
  - Each of the 55 `PROGRAM_SOURCES`/`STYLE_SOURCES` entries in `content-citations.js` gains `cites`: at most three entries, each "Author et al. · Journal, year", linked to doi.org when there is a DOI. Entries with deliberately no single source get a one-line `citeNote` instead.
  - `primary` stays the full audited record (`test-citation-audit`) but is no longer rendered. It ran 100–400 words of findings, editing notes and "NOW SOURCED…" process text.
  - `school` (now shown as "Approach") was rewritten in plain words. Four lines had leaked internal names (`COMBAT_STYLES` and similar).
  - `test-learn-rework.js` checks every DOI and first author or body against `primary`.
- **v3.405, formatting:**
  - The group rule `.posing-class summary` also matched each technique's nested summary, causing double chevrons and rules. It's now scoped to `> summary`.
  - Technique rows have a single CSS chevron. Names drop the group's own word when the group title contains it, and `data-name` keeps the full name for `openMasterclassTechnique`.
  - Points render with a bold, capitalised label and no bullets. Icon tiles are glass. The exercise list's ▸ glyph is now a drawn chevron.
  - "Recently Trained" title and nine shorter hints.
  - The standalone watersports renderer has the same markup; it stays standalone because two tests extract it alone.
- **v3.406–v3.419, content:** all 14 masterclasses (274 techniques) went from five points to three (Setup, Execution, Common mistake), each at most 18 words with its label. Group titles and notes are shorter.
  - Every `MUST_KEEP` safety phrase in `test-concise-learn.js` still holds, and the `THREE` list there now has to contain every sport.
  - `test-flagged-fixes` keeps the front-squat insight, carried by the Execution and Common mistake points (dated note).
  - Tooling (not committed): the scratchpad `mc/mc.py` parses JS string literals to swap `points` arrays and group keys and notes. `mc/ship.sh` updates `THREE`, bumps, runs the suite gated on its exit code, and commits; it refuses to bump a version already in `WHATS_NEW`.
  - **Watch:** pinned phrases must not start a point. The data is capitalised and the regexes are lowercase. Data starts each point capitalised after the label, and the renderer capitalises it anyway.
- **v3.420:** "Close this masterclass" is glass.
- **Verified in Chromium:** all 14 masterclasses open, each technique row has exactly three points, no text chevrons, no page errors.

## Addendum 19: glyphs (v3.421–v3.427)
Owner: "Also fix the glyphs according to our new skills." The rules applied: impeccable's craft floor (no Unicode glyph or emoji standing in for an icon system; icons drawn, one family, one stroke) and taste's app-screens rules (no icon in a box repeated down a list; no coloured icon per category). All covered by `test-glyphs.js`, one section per version, each sabotage-checked.
- **v3.421, the chevron:**
  - `ICONS.chevron` / `chevronLeft` (24 grid, `vector-effect:non-scaling-stroke`, 1.6px at any size) replace about 50 text ‹ › sites: rows, disclosure toggles, date and month arrows, the tab-rail hint, search hits and Settings rows.
  - Static markup embeds exactly what `icon()` returns; the test compares them.
  - Show more's ⌄ and the program picker's ▾ are 1.6px border chevrons. `.ex-chevron > svg, .chev > svg{display:block}` centres the line in its row.
  - Tests that render these templates now load `ICONS`/`icon` (about a dozen dated additions).
- **v3.422, ticks and crosses:**
  - Status strings drop the ✓; the word carries it ("Saved", "Logged", "Added").
  - A saved set's flash draws `ICONS.check` and clears by `.set-status-saved`, not by comparing the glyph.
  - The ✕ close buttons (rest timer, coach chat, Care's stop-resting) draw `ICONS.close`.
- **v3.423, warnings:**
  - Markup warnings draw `ICONS.warning`: Analysis verdicts, the avoid-list flag, Care's urgent and photo-consent banners, program fit, readiness. This mirrors how the good verdicts already drew `ICONS.check`.
  - Plain-text warnings drop the glyph: program `short` descriptions, the storage banner title, textContent notices.
  - Readiness: a note has no mark.
- **v3.424, decorative emoji:**
  - Removed from buttons, titles, notes and verdicts.
  - **Kept on purpose:**
    - Emoji that are never painted (font-size:0 under a drawn mask: `.swipe-delete-bg`, `.ex-delete-custom-btn`, `.fi-duplicate`, `.fi-delete`, the describe-food voice button). Earlier tests pin them in markup, and the voice button's emoji is its only accessible name.
    - The stored food-category keys `'★ Favorites'` / `'📁 My Foods'`; the label strips them.
- **v3.425, celebrations:**
  - `ICONS.trophy` / `flame` / `flag` are one path each, 1.8 on the 24 grid: the card icons' line.
  - `triggerCelebration(iconName, …)` draws the named icon in the banner's gold.
  - The share card strokes the same path on its canvas through `celebrationIconPath` (Path2D; a polyline becomes M/L).
  - Cycle phases lost their per-phase emoji. The recovery recommendation draws check or warning; Maintain has no mark.
- **v3.426, arrows and marks:**
  - Drawn now: the set-chip trend (`arrowUp` / `arrowDown` / `equals`), "Ready to go up", the swap mark, the pull-to-refresh arrow and spinner (`refresh`), the day-reorder buttons (the chevrons), the set row's Next key, and the rest trend's short-rest flag (`info`).
  - Characters dropped from buttons whose words already say it: Same as Last Time, Restore, Export now, Move earlier/later, Update ready, Swapped from, and the progression and on-track messages.
  - Notation arrows in prose stay ("Settings → AI Features Setup", "180 → 175 lb"), as do the AI prompt strings.
- **v3.427, masterclass rows:**
  - The seven cards that put one category icon on every row in a boxed 36px tile now draw none (`{mode:'none'}`; the `fixed` branch is gone).
  - Per-technique pictograms stand unboxed at 24px. `.pose-icon svg *{stroke-width:1.5px; vector-effect:non-scaling-stroke}` holds them all to one line, overriding their own 1.8–2.4.
  - Points indent under the name only when there is a pictogram (`:has`).
- **Watch:**
  - **Comment stripping:** a whole-file `/\*[\s\S]*?\*\//` regex starts matching inside `accept="image/*"` and swallows about 1 MB of index.html. Use the line-based `stripComments` in `test-glyphs.js`.
  - **Parameter shadowing:** `triggerCelebration`'s parameter was renamed to `iconName` because it shadowed `icon()`.
- **Not done; flagged:**
  - **Chrome icon strokes:** header search 1.8, nav-more 1.6, card icons and settings cog 1.5 on a 20 grid. That's close, but not normalized.
  - **`ICONS` stroke conventions:**
    - check / warning / error / edit / trend / trash: 2.2–2.5 on a 24 grid.
    - chevron / close / arrows: non-scaling 1.6.
    - celebration marks: 1.8.
    - One shared weight would be a follow-up.
  - **Accessibility:** the unpainted trash emoji in `.swipe-delete-bg` has no `aria-hidden`, so a screen reader may announce "wastebasket".
- **Verified in Chromium:**
  - Date bar, rows, masterclass index, Show more and the program picker.
  - Rest timer close, verdict and urgent banners, and the PR banner.
  - Share card PNG.
  - Swap mark, pull arrow, and the swim/strength technique rows.
  - No page errors.

## Addendum 20: Log tab 2.0 (v3.428–v3.434)
Owner: "go through the whole Log tab, and use our skills … to make it a 2.0 version of it." This was a refinement on the incumbent glass system (impeccable: SCOPED_EXISTING_ALLOWED; there is still no PRODUCT.md). The critique drew on impeccable's critique and clarify guides, taste's app-screens rules and HIG. Tests are in `test-log-2-0.js`, one section per version, each sabotage-checked.
- **v3.428:** the day's food log ("Eaten", Repeat yesterday, `#foodLogList`) moved from the very bottom of the nutrition card to the top of its expandable part. It now comes before search, quick-add, the library and the custom form.
- **v3.429:** the `.targets-strip` is gone; the four bars repeated its numbers.
  - `#calHero` shows calories left, or over (in yellow), of the day's target, at 34px.
  - The protein, fat and carb bars read "52 / 150g".
  - `renderCalHero()` redraws from `data-eaten`, which `updateBars` writes, so `applyTargetsToUI` alone keeps it right.
- **v3.430:** `#usdaKeySettingsSlot` (the "Food search is on (shared key) · Add your own key" line) is hidden until `runUsdaSearch` catches a rate-limit error. That is what `buildUsdaKeyUpgradePrompt`'s comment always said; it had been appended unconditionally.
- **v3.431:** `.weight-input-row input{min-width:0}`. Number inputs keep an intrinsic ~250px minimum, so Bodyweight's and Sleep's Log buttons ran 13px past the card (measured in Chromium).
- **v3.432:** Water's Reset moved out of the +oz row into `.water-head`, as a quiet text action beside the total. It offers Undo (`showUndoToast`) when there was something to clear; `test-water-log.js` covers it.
- **v3.433:** the Supplements add row wraps.
  - The name takes the full first line (its placeholder had been cut to "Add a suppl"); how often and Add share the second.
  - The empty tracker's recommendations button is the `.custom-toggle` secondary pill.
- **v3.434, copy:**
  - The card is now "Nutrition" (the date bar names the day; "Today's" was wrong while backdating).
  - The list is now "Eaten", and the empty note now reads "Nothing logged yet. Tap + on a food below to add it." Since v3.428 the foods really are below, so `test-audit-fixes`' v3.352 rule still holds; its pinned phrases were updated with a dated note.
  - Body Measurements drops "Tap to log —". Grocery's empty note names Recipes.
- **Left as is, on purpose:** empty notes stay centred (the app-wide `.empty-note` convention). The quick-add tiles and the food library are unchanged.
- **Detector** (`impeccable detect`, run once at the end):
  - Pre-existing, app-wide findings: the `#5b7cff` accent at 3.6–3.8:1 on `#2d2d2f` and under white text, and the coloured glow shadows from the glass/glow system (v3.29x).
  - Not touched here. They are a design-system decision for their own thread.
- **Verified in Chromium:** the Log tab top to bottom at 390px, with no page errors.

## Addendum 21: Analysis tab 2.0 (v3.435–v3.442)
Owner: "Now go through Analysis tab same thing." This was a refinement on the incumbent system, using the same skills as addendum 20 plus dataviz (reference lines, labels once). Tests are in `test-analysis-2-0.js`, one section per version, each sabotage-checked.
- **Data for review:** `.taste-skill/seed2.html` (git-ignored) seeds 28 days of weight, sleep, food and water, and ten Day-1 sessions. With it Analysis shows 12 cards; the old seed showed 5.
- **v3.435:** one sparkline footer, `.trend-labels`, used by the day-value trend, Weight, RPE, Cardio and the exercise-history 1RM.
  - It replaces `.rpe-trend-labels` on three of them and the same rule written inline on two.
  - It's a grid: the start and end values sit under the chart's edges, and the summary has its own line in the text face.
  - The day-value summary reads "Avg X · target Y · N days"; `test-analysis-trend-range` was updated with a dated note.
- **v3.436:** `renderDayValueTrend` draws a dashed `.trend-target` line at the target, and the target joins the scale. Nutrition, Sleep and Water get it; no target (Care's pain trend) means no line.
- **v3.437:** `#analysisView .goal-feedback-neutral` has no box. Good and warn keep theirs, and neutral boxes outside Analysis (the AI replies) are unchanged.
- **v3.438:** Week Over Week names its columns once in a `.week-head` row.
  - In the data rows, `.w-label` is visually hidden but still read by screen readers.
  - `fmtWeekLabel` returns the Monday alone, under "Week of"; `test-date-label-formatters` was updated with a dated note.
- **v3.439:** `.vol-landmark` is in the text face at 12.5px, and Strength Context's lift rows lose the empty icon column (an indent left over from v3.426).
- **v3.440:** "Print analysis snapshot" moved from under the jump rail to the end of `#analysisView`. Group collapse only touches `.card` and `.history-export-row`, so the button isn't swept up.
- **v3.441:** RPE says "No change" instead of a bare 0, and the weight note reads "About N lb a week loss over this window.", without the parenthetical pointing back to Goal Progress Check.
- **v3.442:** `renderCollapsibleList` drops the plural noun for a single hidden row ("Show 1 more"). It's shared, so every tab's lists get the fix.
- **Not done, noted:**
  - The RPE chart draws a flat line when RPE never changed (a range of 0). That's harmless, but a band or a y-axis hint would read better.
  - The detector's app-wide contrast and glow findings from addendum 20 still stand.
- **Verified in Chromium:** Analysis with every group open at 390px, using seed2, with no page errors.

## Addendum 22: History tab 2.0 (v3.443–v3.448)
Owner: "Now the history tab." Same skills and method as addenda 20–21. Tests are in `test-history-2-0.js`, one section per version, each sabotage-checked. Reviewed with `.taste-skill/seed2.html`.
- **v3.443:** the Day-by-Day Log card (calendar and month list) now comes first, then the PR timeline, then Saved Weeks. It used to come last.
- **v3.444:** in `buildHistoryDayCardHtml`, each logged exercise is a two-line grid (`.day-ex-row.day-ex-logged`).
  - Line one: the name, with any changes right-aligned. Line two: sets and volume.
  - A flat delta prints nothing; before, it printed "— —". The weight line gets the same treatment.
  - `.day-card-date` uses the text face.
  - Saved Weeks' plain `.day-ex-row` keeps its flex layout.
- **v3.445:** the log hint no longer says "Green is progress" above a legend where green means "Trained". `test-concise-copy` was updated with a dated note.
- **v3.446:** `#historyExportRange` also filters the list, so it and `#historySearch` share `.history-filter-row`. `#historyExportBtn` (Print) moved after `#historyList`.
- **v3.447:** `renderSavedWeeks` hides its card until a week has been saved.
- **v3.448:** in the PR timeline, a day's repeated date gets `.pr-date.is-repeat{color:transparent}`. The repeats stay in the markup for screen readers.
- **Flagged, not changed:**
  - Month rows use a right-pointing chevron, though they open in place (a disclosure).
  - The class `delta-up` means "good direction", not "went up": a weight drop is styled `delta-up`. It's a naming oddity, not a bug, but confusing.
- **Verified in Chromium:** History at 390px with seed2, no page errors.

## Addendum 23: Care tab 2.0 (v3.449–v3.453)
Owner: "Care." Same method as addenda 20–22. Tests are in `test-care-2-0.js`, one section per version, each sabotage-checked. Reviewed with `.taste-skill/seed3.html` (git-ignored): seed2 plus four check-ins and a resting Shoulder.
- **Left as is:** the top disclaimer. It was trimmed in an earlier pass, and `test-concise-copy` pins its safety phrases and its 46-word cap.
- **v3.449:** in the resting chip, `.resting-chip .link-btn` uses the text colour with no underline, and `.clear-resting` is muted. Both were red inside the yellow caution border; the border stays.
- **v3.450:** `.care-details > summary` (stretch rows) uses the text colour at 14px. It had been inheriting `.ex-details`' link blue, which belongs to the small "Cues" toggle.
- **v3.451:** check-in pain is coloured by severity.
  - `.care-log-pain.is-low/.is-mid/.is-high`: muted up to 3, yellow for 4–6, red for 7 and above.
  - `#careView .care-log-date` is in the text face, with the pain at the row's end. `.care-log-edit` loses its underline.
  - This is scoped to Care, because Coach's past reviews share `.care-log-item` / `.care-log-date`.
- **v3.452:** `#careExport` ("Save a summary for an appointment") uses the `.custom-toggle` secondary pill. It had borrowed `.care-rest-btn`, the button "Mark … as resting" uses.
- **v3.453:** `renderCare` hides the Pain Trend card until there are 2 days of data, and the Check-In History card until there is 1 check-in.
- **Noted, not changed:**
  - The check-in tiles touch each other, with no gap between them.
  - Coach's reviews still use the mono date. Do that in the Coach pass.
- **Verified in Chromium:** Care at 390px with seed2 (no check-ins) and seed3, no page errors.

## Addendum 24: Coach tab 2.0 (v3.454–v3.457)
Owner: "Now the coach tab with our skills." Same method as before. Tests are in `test-coach-2-0.js`, each sabotage-checked. Card order is unchanged, as `test-coach-tab-order` pins it.
- **v3.454 (a flow bug):** the `coachVideoInput` change handler reads `coachExerciseInput` and `coachFocusInput` the moment a clip is chosen. Those fields sat below the upload button, so uploading first sent "this movement" with no focus. The fields now come before the button.
- **v3.455:**
  - The chat card's hint repeated the empty conversation line (which the floating chat shares), so the hint is gone.
  - `renderCoachChatLog` shows `#coachChatClear` only when there's a conversation.
- **v3.456:**
  - `renderCoach` hides the Past Reviews card until there is a review.
  - `#coachView .care-log-date` is in the text face, matching Care in v3.451.
- **v3.457:**
  - While no API key is saved, `#coachKeySetup` ("Add your API key") appears under the top note. It's a `.custom-toggle` in the link colour with `data-jump-to="aiSettingsCard"`, the route `aiKeySetupPrompt` uses. In Chromium it opens Settings with AI Features Setup open.
  - It sits outside `.care-disclaimer` because `test-concise-copy` word-counts that note.
  - A follow-up commit was folded into the v3.457 commit before pushing, so the version-per-change rule holds.
- **Left as is:** the Supplement Recommendations disclaimer, which is safety copy.
- **Verified in Chromium** with seed3 and no key, no page errors.

## Addendum 25: Learn tab 2.0 (v3.458–v3.461)
Owner: "Let's do it" (the Learn pass, the last tab without one). Same method. Tests are in `test-learn-2-0.js`, one section per version, each sabotage-checked. Card order is unchanged; `test-learn-tab-card-order.js` pins All Masterclasses last.
- **v3.458:** Research & Sources (about 55 rows) now uses the persistent collapsible-card pattern (`researchSourcesHeader` / `researchSourcesExpandWrap`, `'researchSources'` in `PERSISTENT_CARDS`) and is closed by default. The hint stays outside the wrap so the closed card still says what it holds. Learn at 390px went from 11,012px to about 2,000px tall. `test-history-log-collapse.js`'s exact `PERSISTENT_CARDS` list was updated with a dated note.
- **v3.459:** the All Masterclasses index uses plain 44px hairline rows (`.masterclass-index-btn`), matching the technique groups above it. It had been 13 boxed tiles inside a card. Your program's row is now marked only by its blue "In your program" note, which moved to the text face (it was mono, on a tinted, glowing tile). Dated updates went into `test-fields-translucent` (a `FILLED` subset), `test-label-floor`, and `test-neutral-rgba-consolidation` (white count 89 → 85).
- **v3.460:** a scoped `:has()` rule drops the hint's 14px margin while the list is closed. The closed card had been bottom-heavy.
- **v3.461:** the Research & Sources rows (`#researchSourcesList .program-basis-toggle`) are the same plain rows. A style's rows stay indented 14px under its program. A closed panel adds no gap (`.smooth-toggle.open` carries the margin). The white count went 85 → 84.
- **Noted, not changed:** the Recently Trained rows put the chevron first, before a pull/push tag. Every other list on Learn puts it at the end. Leave that for a separate decision: those rows come from `buildExerciseSearchResultHtml`, which the Exercise Library search results share.
- **Verified in Chromium** at 390px with seed3: closed, opened, and the header restoring its state. No page errors.

## Addendum 26: My Supplements spacing (v3.462)
Owner, from a phone screenshot: "Fix the spacing for the supplements."
- **Cause:** My Supplements' rows are swipe tiles, and since v3.388 `.swipe-content` carries a translucent `--row-fill`. The `.supplement-row` inside kept its old edge-to-edge padding (`10px 0`). The check therefore sat on the tile's left edge and the ask button on its right edge, both centred on long paragraphs, and the tiles were 2px apart.
- **Fix:** rules scoped to `#mySupplementsList`, following `#todayInsightsList .swipe-item`:
  - tiles get a 12px radius and an 8px gap, with none after the last;
  - rows get `14px 12px 14px 14px` padding and `align-items:flex-start`, so the check and ask button sit on the name line;
  - the name wrap gets `flex:1`.
  The bariatric checklist also uses `.supplement-row`, but it is a plain list and is untouched.
- **Test:** `test-log-2-0.js` (v3.462), sabotage-checked.
- **Noted, not changed:** when "More" wraps onto its own line, its 4px left margin shows as a small indent.

## Addendum 27: Review follow-ups — Today, search, first launch, bugs (v3.463–v3.470)
Owner: "Let's do them all", after a review listing what was left. One change per version, each with a sabotage-checked test.
- **v3.463 (Today):** Today's Priorities shows its top row; the rest fold behind "Show N more" (the shared `renderCollapsibleList`). The safety row (pregnancyHeat) still leads, and folded rows still swipe away. The card stays above the workout, as `test-today-session-first.js` requires. Three tests' harnesses now load `renderCollapsibleList` (dated notes).
- **v3.464 (Today):** the adapt button reads "Adapt for limited equipment or time". It used to be a two-line question.
- **v3.465 (search):** results go Go to → Exercises → Techniques. "squat" had listed nine techniques before Back Squat.
- **v3.466 (search):** `.gsearch-hit` is a plain row. The name sits over its source (`.gsearch-hit-text` / `.gsearch-hit-tab`), with a separate `.gsearch-hit-chev`. `test-translucent-lists` was updated with a dated note.
- **v3.467 (first launch):** with no profiles, the user picker shows no empty-list note and hides the "— or —" divider.
- **v3.468 (bug):** `renderHeader`'s subtitle no longer hard-codes "7-day split" and "45-60 min sessions".
- **v3.469 (bug):** "More" in My Supplements follows a space instead of a 4px margin, so it no longer indents when it wraps.
- **v3.470 (bug):** `.care-details > summary::before` sits at the row's end, muted and 7px. This covers search's and Learn's exercise rows and Care's stretches. The small "Cues" toggle keeps its leading chevron.
- **Considered and left as is, each for a recorded reason:**
  - The Priorities hint: `test-concise-copy` pins its 14-word budget and its pointer to Analysis.
  - The day-strip colours: each is that day's identity colour, shared with the workout header. Changing them would be a redesign.
  - The `.duration-tag` mono face: pinned as a figure in `test-label-floor`.
  - The create-profile button: it is the app's standard `.save-btn` primary. My review was wrong to call it leftover.

## Addendum 28: New features — goal weight, body fat, weekly recap (v3.471–v3.476)
Owner: "Let's do them all", covering the additions suggested in the review. One change per version, each with a sabotage-checked test.
- **v3.471 Goal weight field:**
  - `#pfGoalWeight` sits in Your Profile, beside Weight, with its unit label synced.
  - `readGoalWeight` stores lb; blank or nonsense means no goal (null).
  - The `#pfSave` handler rebuilds `userProfile` from the form, so `goalWeight` is listed there explicitly.
  - Harness updates with dated notes: `test-profile-save-zero-value`, `test-cycle-tracking-opt-out`.
  - Tests: `test-goal-weight.js`.
- **v3.472 Goal on Weight Trend:**
  - `renderSparkline` draws `line.trend-target` at the goal, and the goal joins the scale (as nutrition targets do, v3.436).
  - `describeGoalPace` appends one sentence: at the goal / "N to your goal" when the pace is flat / moving away / a projected date, with the year when it differs, and no date past two years.
  - Two trend harnesses load it (dated notes).
- **v3.473 Body fat field:**
  - `#mBodyFat` in Measurements; optional, 2–70%. The app never estimates it.
  - A body-fat reading alone is enough to save.
  - `measureRowText` renders a list row. Tape-only rows are unchanged; a row with only thigh/hip/neck values no longer shows a lone `"`.
  - Tests: `test-body-fat.js`.
- **v3.474 Lean and fat mass:**
  - `computeBodyComposition` pairs each reading with the nearest weigh-in within `BODY_COMP_PAIR_DAYS` (3). It never falls back to the profile weight.
  - It reports the change since a reading at least 14 days earlier.
  - `bodyCompositionHtml` leads Measurement Context (`bodyMetricsCard`), with a note that home readings can be off by several points.
- **v3.475 Refactor (no behaviour change):** `archiveCurrentWeek`'s inline averages became `computeWeekStats(weekStart)`.
- **v3.476 Weekly recap:**
  - `getWeeklyRecapInsight`: on Mondays only, a Priorities row with last week's workouts, average cal and protein ("(N days logged)" when under 7), sleep, and average weight against the week before.
  - It is ordered after `sessionHeadsUp`.
  - Two insight harnesses stub it (dated notes).
  - Tests: `test-weekly-recap.js`.
- **Noted, not changed:** Measurement Context's change rows still use ▲/▼ text glyphs (`buildBodyMetricsHtml`). The glyph pass missed them.
- **Not started: light mode.** `:root` documents the app as dark-only (`color-scheme:dark`), and the owner-chosen glass direction (concept A) assumes a black page. It needs a decision from the owner before any work.

## Addendum 29: Light mode, following the phone (v3.477–v3.481)
Owner chose "Follow the phone": light when iOS is light, dark otherwise, with no setting. One change per version. Tests are in `test-light-mode.js`, which reads the light block from the real CSSOM and computes contrast (jsdom can't match `prefers-color-scheme`).
- **The rule for this work:** the light block holds only tokens. Every light-specific colour is a token with its dark value in `:root` (the design of record) and an override in `@media (prefers-color-scheme: light){ body:not(.gym-mode){…} }`. No component rules go in the media block.
- **v3.477 Token layer:**
  - `color-scheme:light`, a light `--bg/--surface/--text/--line`, a dimmed `--aura` and softer `--elev-*`.
  - `--surface-white-rgb` becomes ink (17,18,22), so every tint and hairline goes dark. Glass, sheens and the nav glass are built on `--surface-rgb` (white in light).
  - There are two `theme-color` metas, one per scheme.
  - Six suites assumed a single `:root` or pinned counts. Each now skips or strips the light block, or records it in the count history (dated notes): glass-cards, glass-controls, tab-bar, token-dedup, launch, neutral-rgba.
- **v3.478:** `.nav-pill.active` reads `--pill-active-bg/--pill-active-ink`: white/black in dark, ink/white in light.
- **v3.479:** light shades for `--plate-red/orange/yellow/green/teal/purple/blue`, each at 4.5:1 or better on page and card. The `-rgb` twins stay bright, since they only tint and glow.
- **v3.480:** the light block's selector is `body:not(.gym-mode)`, so gym mode keeps its dark tokens and hand-tuned black screen.
- **v3.481:** `--rest-timer-fill`, `--float-panel-fill` (`.gym-offer`) and `--well-fill` (`.up-next-field`) are tokens holding the old literals in dark, white panels and an ink-tint well in light. `.gym-dock` keeps its literal because it is gym-mode only.
- **Verified in Chromium** (`colorScheme:'light'`) on every tab, Settings, search, More, coach chat, exercise history, the gym offer and gym mode. No page errors.
- **Unverified on device, and the first thing to check:** `apple-mobile-web-app-status-bar-style` is `black-translucent`, which gives iOS white status-bar text, and it can't vary by scheme. On the light page the clock and battery may be hard to read in the installed PWA. If so, the options are:
  - keep a dark band behind the status bar in light mode;
  - switch to `default`, which changes the dark layout under the notch.
  The owner should decide after seeing it.
- **Left as is:** the dark modal scrims (`rgba(10,11,13,…)`) also darken the light page, which is normal behind a sheet.

## Addendum 30: Translucent Analysis jump rail (v3.482)
Owner, from a phone screenshot: "Make the bar at the top translucent." This is the sticky `.analysis-index` chip rail, which read as a solid black strip.
- **Token:** `.analysis-index` now uses its own `--index-glass-bg`: 30% dark, or 40% white in light mode. It had been using `--nav-glass-bg` at 72%. The blur is unchanged. The token-dedup test was updated with a dated note.
- **Root cause found on the way:**
  - `.view-enter` (the tab fade-in, `will-change:opacity, transform`) stayed on the active view forever. That made the view a backdrop root, so the rail's `backdrop-filter` blurred nothing; it was only a tint, which is why it had to be nearly opaque.
  - `clearViewEnter`, wired in `switchView`, now removes the class on the view's own `viewFadeIn` `animationend`. Card animations bubbling up don't trigger it, and reduced motion still fires the event (0.01ms).
  - Five harnesses that load `switchView` now also load the helper (dated notes).
- **Side effect to watch on device:** any other `backdrop-filter` inside a view (none known) now blurs for real too.
- **Verified in Chromium** in both schemes, scrolled under the rail. Tests: `test-analysis-index-visual-weight.js`.

## Addendum 31: Open-items batch (v3.483–v3.487)
Owner: "Yes, get this started", covering the status-bar strip and the small fixes flagged in earlier addenda. One change per version, each with a sabotage-checked test.
- **v3.483:** `.status-scrim` uses `--index-glass-bg`, the jump rail's lighter glass (v3.482). The tab bar keeps `--nav-glass-bg`, which now has 2 uses (token-dedup test updated with a dated note). This can't be seen in desktop Chromium (zero safe-area inset), so check it on device.
- **v3.484:** Measurement Context's change rows use `icon('arrowUp'/'arrowDown')` instead of ▲/▼. No change shows only the number. Test: `test-body-fat.js`.
- **History month chevron (flag withdrawn):** it already rotates, right when closed and down when open, measured in Chromium. Nothing changed.
- **v3.485:** `#careLogList` and `#coachHistoryList` tiles get 12px/14px padding and an 8px gap, as My Supplements did (v3.462). Other `.care-log-item` rows are untouched. Test: `test-care-2-0.js`.
- **v3.486:** `renderRpeTrend` makes its scale span at least 1 RPE, centred on the data. Steady effort sits mid-chart instead of on the floor; ranges of 1 RPE or more are unchanged. Test: `test-analysis-2-0.js`.
- **v3.487:** `makeSwipeable` gives every `.swipe-delete-bg` `role="button"` and `aria-label="Delete"`, keeping a caller's own label (Priorities). Describe a Meal's mic button gets an `aria-label`. The emoji stay as the fallback that earlier tests pin. Test: `test-a11y-emoji-names.js`.
  - Note: a comment that quoted the mic emoji tripped `test-glyphs`' emoji scan, the known comment-quotes-a-literal trap. Reworded.
- **Still the owner's call:**
  - The iOS status-bar text in light mode (device check).
  - Day-strip colours (kept).
  - The Priorities hint (kept, because of its 14-word budget).

## Addendum 32: Device confirmation (2026-11-02)
On the owner's iPhone, after v3.487 went live:
- **The status-bar strip** (`.status-scrim`, v3.483) reads as the same translucent glass as the jump rail. Confirmed.
- **Light mode status bar:** the clock and battery are readable with the phone in light mode. This closes the open question from addendum 29 (`black-translucent` status-bar style); no dark band or meta change is needed.

## Addendum 33: Foldables, iPhone Duo port plus passport foldables (v3.488–v3.497)
Owner: "Combine with the thread about iPhone Duo optimization … also allow the new form factor for the passport foldables."

- **The Duo work:** it was on `claude/iphone-duo-form-factor` (HANDOFF-v51 there) and never merged. It sat 282 commits behind `Branch-1` with colliding version numbers (3.270–3.277). Each of its eight increments was re-implemented against the current app and renumbered, rather than merged. That branch is superseded; it was left in place, not deleted.
- **Passport foldables** (Galaxy Z Fold 8 wide, Huawei Pura X Max, reported Apple/Oppo/Honor models):
  - They open to 4:3–14:10, wider than tall, about 860–1000 × 610–700pt. That's the open Duo's shape, so the Duo's size-driven layout already covers them.
  - Their cover screens (10:16, about 420–460pt wide) keep the phone layout.
  - New for them: Chrome on Android reports the fold itself (Viewport Segments). The Device Posture API wasn't available in the bundled Chromium, so it isn't used.

| Ver | Change | Ported from | Test |
|---|---|---|---|
| 3.488 | `manifest.json` orientation `any` | Duo 3.270 | `test-duo-orientation-unlock.js` |
| 3.489 | Side safe areas: `.wrap` `--gutter-l/-r`, floating tab bar `left/right` + inset (new: the bar is fixed at the bottom now), FABs, sticky day header, `.analysis-index`, gym `.wrap`/dock | Duo 3.271 | `test-side-safe-area-gutters.js` (formulas evaluated) |
| 3.490 | `[OPEN POSTURE]` `(min-width:760px) and (min-height:560px)`. Today: `.today-session-pane.split-primary` (day rail + workout card). Other tabs stay in the phone column. `--wrap-max` is on `:root`. | Duo 3.272 | `test-duo-open-posture-layout.js` (gate includes passport sizes) |
| 3.491 | Log: the nutrition card is the split primary | Duo 3.273 | `test-duo-open-posture-log-split.js` |
| 3.492 | `wirePostureContinuity`/`findPostureAnchor`. The reading line is now under `.status-scrim`, or under the Analysis jump rail once it sticks (new: the tab bar is at the bottom). | Duo 3.274 | `test-duo-posture-continuity.js` |
| 3.493 | Gym mode open: list on the left, open exercise pinned on the right. Dock (now with Log) and rest timer under the list. | Duo 3.275 | `test-duo-gym-mode-open-split.js` |
| 3.494 | `OPEN_POSTURE_QUERY`/`isOpenPosture`/`toggleExerciseBlockFromHeader`: tap to switch the pane | Duo 3.276 | `test-duo-gym-tap-to-switch.js` |
| 3.495 | `[SHORT LANDSCAPE]` gym rail. New: the Log button fills the rail (wraps), and the finishing exit slides sideways. | Duo 3.277 | `test-duo-gym-short-landscape.js` |
| 3.496 | `[HINGE]` (new). The open gate gains the alternative `(horizontal-viewport-segments: 2) and (min-height:560px)` in both CSS and `OPEN_POSTURE_QUERY`. With a reported side-by-side fold, the page spans the screen and the columns end 12px before and start 12px after `env(viewport-segment-right 0 0)`/`env(viewport-segment-left 1 0)`. Gym columns and the dock follow. | — | `test-foldable-hinge.js` |
| 3.497 | `[TABLETOP]` (new): `(vertical-viewport-segments: 2) and (max-width:759px) and (orientation:portrait)`, gym mode only. The list ends at the fold. The dock covers the bottom half, with the rest timer in a slot inside it (z-index 60) and a big Log button. | — | `test-foldable-tabletop.js` (exhaustive overlap check) |

- **Harness updates, all with dated notes:**
  - test-today-session-first (the session pane is the direct child now)
  - test-analysis-index-visual-weight (gutter-token padding)
  - test-glass-cards, test-glass-controls, test-tab-bar: their CSSOM walkers skip the open-posture and segment blocks
  - test-a11y-keyboard-focus (`setExerciseBlockOpen` call sites 10 → 11), test-exercise-swap-tap-target, test-superset-field-chaining: they load the real toggle
- **Verified in Chromium:**
  - Phone sizes are pixel-identical to before; the geometry was diffed.
  - Open layout at 890×626, 861×609 and 904×678.
  - Fold continuity: an exercise stays at 200px through cover → open → cover, and scrollY returns exactly.
  - Tap-to-switch.
  - Sideways rail at 874×402 and 691×432.
  - Fold emulation through CDP `Emulation.setDeviceMetricsOverride({displayFeature})`, with `--enable-experimental-web-platform-features`, `isMobile`. Results:
    - centred fold → 440/464;
    - off-centre fold with a 30px gap (500–530) → 488/542;
    - a 700-wide book posture → split at 338/362;
    - tabletop at 609×861 with the fold at 430 → dock 440–851, timer 496–574, Log 581–774.
  - Gotcha: Playwright's `page.screenshot` re-applies its own viewport and drops the fold emulation. Use CDP `Page.captureScreenshot`.
  - Final sweep: 10 shapes × 5 tabs + gym mode, 0 page errors, no horizontal scroll.
- **Unverified on any real device:**
  - Real CSS viewport sizes on the Duo, Fold 8 wide or Pura X Max, against the 760/560 gate.
  - Whether these Android browsers report segments when flat-open. Expected: only when half-folded, which is when the hinge layouts matter.
  - Whether iOS honours manifest `orientation`.
  - Everything listed in the Duo branch's HANDOFF-v51 §5 still applies, e.g. sticky right pane plus the on-screen keyboard in Safari, and a fold while a sheet is open.
- **Flagged, not fixed:**
  - On an open screen, the floating tab bar and the log-date bar still span both panes across the crease.
  - Analysis, History, Care, Coach and Learn stay in the phone column when open, as the Duo branch decided.

## Addendum 34: Open-screen 2.0 (v3.498–v3.506)
Owner, after a brainstorm on what the unfolded screen could look like: "let's do them all that we can with the usage we have tonight and we'll continue tomorrow with what we can't." One version per idea, all inside the `[OPEN POSTURE]` block (plus `[HINGE]` for the fold geometry) except two runtime pieces. Tests: `test-open-screen-2-0.js` (23 tests, sabotage-checked per version).
- **v3.498: floating chrome in the left pane.**
  - The tab bar, date bar, rest timer, undo toast and gym-mode offer sit on the left pane instead of across the fold.
  - A sidebar was considered and rejected: it would leave the session pane about 300pt wide.
  - The tokens are `--open-col-left`/`--open-col-w`, held in the block's single `:root`. `[HINGE]` restates them from the fold. This closes Addendum 33's first flag.
- **v3.499: Today's details pane.**
  - `#exerciseDetailCard` leads the right pane with the current exercise's last 5 sessions (via the shared `buildExerciseHistoryHtml`, also used by the history sheet), its cues and its form video.
  - It follows Up next until you open an exercise, then stays pinned to that one until the day changes.
  - It is hidden unless `isOpenPosture()`.
- **v3.500: History master-detail.** The Day-by-Day Log is the left pane. Tapping a day or a heatmap cell shows it in `#historyDayCard` on the right (`showHistoryDayPane`), and the latest day shows by default.
- **v3.501: Learn master-detail.**
  - `arrangeLearnForPosture()` moves the library, Recently Trained and index cards into a runtime `#learnNavPane`, and puts them back when folded. The static markup and card order are unchanged.
  - Its first call is deferred with `setTimeout(…,0)`. `OPEN_POSTURE_QUERY` is declared further down the script, so reading it at load is a TDZ error.
- **v3.502: Analysis as a dashboard.** Two cards to a row, done in CSS only. Group headers and non-cards span both columns, so the sibling-based group collapse is untouched.
- **v3.503 Coach, v3.504 Care.**
  - Both are split views: the Ask Your Coach card and the check-in form are the left panes.
  - Every tab now has its own open layout, and the phone-column list is gone, which closes Addendum 33's second flag.
- **v3.505: sheets in a pane.**
  - Sub-modal and calendar sheets and the set editor become panels in the right pane: all corners rounded, 12px off the bottom.
  - More opens over the tab bar in the left pane.
  - In gym mode, the set editor opens in the left pane, opposite the pinned exercise.
  - New tokens `--open-col2-left`/`--open-col2-w` (`[HINGE]`: 12px past the fold's far edge).
  - The rgba white count in `test-neutral-rgba-consolidation.js` goes from 87 to 88, for the panel's bottom hairline.
- **v3.506: the big rest ring.** In open gym mode with an exercise pinned, the rest timer is pane-wide, with a 128px ring, a 34px clock, a 64px-tall +15s and 12px clearance above the dock. The ring SVG gets `overflow:visible`; otherwise its scaled glow clips to a visible square.
- **Verified in Chromium:**
  - At 904×678, plus fold emulation (centred, and an off-centre 30px gap at 500–530): every layout above, folding and unfolding (detail pane, Learn restore), sheet geometry (search and set editor 464–886, or 542–886 on the hinge; More 18–440; gym set editor 10–440 or 10–488), and the ring.
  - At 402×874, the phone is unchanged: timer pill, 56px ring, bottom sheets.
  - No page errors.
- **Not built (needs the owner's call, for the next session):**
  - **Front-screen quick-log view.** The browser can't tell a passport's cover screen from a phone, so a "cover-only" view would really be a phone-layout change.
  - **Cover in landscape, two-up Log or Analysis.** The phone column is capped at 640px, which makes two charts about 290px each. It would need landscape to widen the column for every tab.
  - **Tabletop extensions:** the rest timer outside gym mode, and Coach video capture on the bottom half. Low value relative to risk. Undecided.
- **Unverified on a device:** all of it. In particular, sheets panelled while the on-screen keyboard is up (search, set editor) on a real foldable, and the Learn DOM move when a fold happens mid-scroll.
- **Flagged, not fixed:** the set editor shows a blue focus outline around the whole sheet when opened programmatically (seen in the open-screen screenshot; it is the same element on a phone). Probably the global `:focus-visible` ring on `tabindex="-1"`.
- **Not live:** v3.488–v3.506 are on `claude/taste-skill-v2` only, waiting for the owner's yes.

## Addendum 35: Owner decisions, and the focus ring (v3.507)
- **Declined (2026-11-03), so don't build these:**
  - A front-screen quick-log view: leave the cover screen as it is.
  - A two-up landscape layout on the cover.
  - The tabletop extras: the rest timer outside gym mode, and Coach capture.
- **v3.507: the focus ring flagged in Addendum 34 is fixed.**
  - The cause: `openSetSheet()` focuses the sheet itself (`tabindex="-1"`), and the keyboard rule `[tabindex]:focus-visible` drew a 2px ring round the whole sheet.
  - The fix: `[role="dialog"]:focus-visible{ outline:none; }`, placed after that rule. It is a dialog-only fix, so the day picker's roving `tabindex=-1` tabs (ring on `.plate`) and every control inside a dialog keep their rings.
  - Test: `test-dialog-focus-ring.js`.
  - Chromium check: the sheet is `:focus-visible` with no outline, and Tab to Cancel shows the 2px ring.
- **Still not live:** v3.488–v3.507.

## Addendum 36: The Duo's cover screen, stretched (v3.508)
- **First real-device finding (owner's iPhone Duo, 2026-11-06).** Upright, the cover reports a right safe-area inset of about 82pt for its status column: the camera, then the clock at about 85pt, then Wi-Fi and a battery ring ending about 148pt down. v3.489's side gutters cleared that inset for the full height of the page, so content stopped at 376 of 458pt, with an empty strip all the way down.
- **The change:**
  - Every side-clearing rule now reads `--side-l`/`--side-r`. These are the real insets sideways (in the main `:root`), where the housing does run the full height, and zero upright.
  - A new `[SIDE STATUS COLUMN]` block (`@media (orientation: portrait)`, placed just before `[OPEN POSTURE]` so it comes after the gym rules it overrides) clears the status block itself:
    - the header reaches 160px down, so the first card starts below the clock column; its title width and search/settings buttons are exactly where they were;
    - gym mode's list starts at 168px;
    - `.status-col-scrim` adds a patch of the status strip's glass behind the clock column.
  - `--status-col-h` is `min(160px, (left + right inset) × 100)`, which makes it 0 wherever there is no side inset. Phones are unaffected.
- **Verified in Chromium** with `Emulation.setSafeAreaInsetsOverride`:
  - Duo cover at 458×900 (insets: top 10, right 82): cards go from 18–376 to 18–440, and the tab bar and gym dock widen to match.
  - A 402×874 phone, and an 874×402 landscape phone with 59/59 insets: geometry identical before and after.
- **Tests:** `test-side-status-column.js` (7 tests). Dated notes in six older tests:
  - their CSSOM walkers skip `(orientation: portrait)`;
  - `--glass-blur` count 10 → 12;
  - the gutter test resolves the new tokens.
- **Unverified on the device:**
  - The 160px depth was read off the owner's screenshot at an assumed 3×.
  - Whether the cover reports any other insets.
  - Tradeoff to confirm with the owner: in gym mode the first card starts about 146pt lower than before.

## Addendum 37: Two panes that scroll on their own (v3.509)
- **Owner, on the Duo unfolded:** "I want the two sides to be able to be scrolled through separately on each tab, right now they move together".
- **CSS (inside `[OPEN POSTURE]`):**
  - While a split tab shows (`body:not(.gym-mode):has(.wrap > .posture-split:not([style*="none"]))`), the body loses its bottom padding and `.wrap` becomes a 100dvh flex column.
  - The tab (`.posture-split`) is the flex child that scrolls, and a size container.
  - Its `.split-primary` is `position:sticky; top:0` with its own `overflow-y:auto` and `overscroll-behavior-y: contain`. Its `max-height` is measured in `cqh` so it ends 12px above the tab bar.
  - The room for the coach button is a grid spacer (`::after`, column 2), not padding: padding outside the grid would push the pinned pane up at the end.
  - The footer sits under the right pane at a fixed `20px + inset`, which the pane formula assumes.
  - Analysis (a dashboard, not two panes) and gym mode keep scrolling the page.
- **JS:**
  - `scrollAppToTop(behavior)` replaces three copies of `window.scrollTo(0,0)` (switchView, goHome, entering gym mode) and also resets every split tab and its pane.
  - Pull to refresh doesn't start inside a scrolled-down pane.
  - Fold continuity captures scrolls via `isAppScroll` in the capture phase, and restores through `appScrollerOf` (the pane or tab that scrolls the anchor, else the page).
  - The coach button's tuck listens the same way.
- **Verified in Chromium at 904×678:**
  - Page scroll range is 0 on all six split tabs.
  - Scrolling either side leaves the other where it was.
  - Panes end at 603, with the bar at 615.
  - With a 500–530 hinge: pane 18–488, right side from 542.
  - Analysis, gym mode and a 402×874 phone are unchanged.
- **Tests:** `test-open-screen-2-0.js` (+5) and `test-pull-to-refresh.js` (+1). Seven harnesses gained the new helpers, with dated notes. The continuity test now dispatches scroll at the document, as browsers do.
- **Unverified on a device:**
  - iOS Safari nested-scroll feel: momentum, and whether a pull at the top of a pane bounces the page.
  - `:has()` / `cqh` behaviour in the installed PWA.
- **Flagged, not fixed:** the right pane's cards clip with a hard edge at its top under the date bar/header when scrolled. A fade mask would soften it, if the owner wants.

## Addendum 38: Drawn exercise demos (v3.510–v3.511)
- **Owner:** "take a look at the app smart gym and its optimization for the duo … especially how to show how the exercise is done natively instead of just linking it externally".
  - SmartGym (8.1, Oct 2026) does two things relevant here: it lays itself out for each Duo pose (in seated pose the lower half is a live dashboard of heart rate, calories, zones and controls), and it shows 3D animations with the worked muscles highlighted.
  - The owner chose a drawn, animated figure, placed first in Today and the exercise cards.
- **`[EXERCISE DEMO]`** (after `EXERCISE_MOVE`):
  - 21 motions (`DEMO_MOTIONS`), each two key poses given as absolute segment angles, eased over 24 frames.
  - Each motion is pinned at the joint that holds still. An optional second contact is solved by rotating the body about the pin (push-up toes, plank elbows).
  - Output is one SVG per demo, with SMIL `<animate>` on each segment's path and joint, auto-framed 4:3. It is drawn still in the working position under Reduce Motion, and is `aria-hidden` (the cues and the muscle caption are text).
  - Colours are tokens, using solid `color-mix` rather than opacity so limbs don't darken where they overlap. Light mode follows.
- **`EXERCISE_DEMO`** maps 31 exercises explicitly. `EXERCISE_MOVE`'s 19 patterns are too broad to animate: its "squat" includes Leg Curl, "hinge" includes Hip Thrust, "corePlank" includes hangboards.
  - Unmapped exercises keep the small pattern icon.
  - The YouTube link stays as a secondary link everywhere.
- **Placement:**
  - v3.510: the exercise card's Technique & focus (`buildDetailsHtml`).
  - v3.511: the head of Today's details pane on the open screen (`renderExerciseDetail`).
- **Tests:** `test-exercise-demo.js` (7) covers:
  - map integrity against `exerciseInfo`;
  - bone lengths constant across every frame of every motion;
  - pins holding and contacts on the floor;
  - a seamless loop and the exact animate count;
  - Reduce Motion;
  - card markup;
  - tokens.

  `test-open-screen-2-0.js` gained one test for v3.511.
- **Verified in Chromium:** at 402×874 (dark and light) and 904×678, the forearm's on-screen position moves between readings, so SMIL is running; Reduce Motion produces no `<animate>`.
- **Unverified:**
  - Smoothness and CPU cost of SMIL on iPhone. Closed `<details>` aren't rendered; an IntersectionObserver pause (`svg.pauseAnimations()`) is the fallback if it costs battery.
- **Next candidates** (each its own version; the owner picked Today/cards first):
  - more motions (incline DB press, lateral raise in front view, leg press, cable curl, dips);
  - the Learn library page;
  - gym mode: the demo in the upper half when half-folded, and atop the pinned exercise when unfolded.
- **Flagged, not fixed:** `EXERCISE_MOVE` has 242 entries while the library header says 321 exercises. Some exercises may have no pattern icon. Not checked.

## Addendum 39: Revert, motion skills, and the 3D anatomy route (2026-11-06)
- **v3.512 reverts v3.508.**
  - Owner: the Duo's status cluster in the corner is intrusive, so the cover screen keeps clear of the side inset top to bottom again.
  - Geometry was re-measured identical to before v3.508 (cards 18–376 on a 458-wide cover with an 82pt right inset).
  - The open screen was never changed by v3.508: landscape kept the full insets.
  - The What's New history keeps the 3.508 entry.
- **Skills:**
  - Vendored seven of Emil Kowalski's motion skills (MIT, markdown only, unmodified, commit c8a7962): animate, animation-performance, animation-vocabulary, choreograph, find-animation-opportunities, improve-animations, review-animations. These come from the owner's UI/UX skills guide (pasqualepillitteri.it/en/news/576).
  - img2threejs (Apache-2.0, a 7.5 MB Python pipeline) was not installed. Rigging a character to move needs a plugin it doesn't ship, and vendoring it would publish it on Pages.
- **Owner decisions:**
  - Exercise demos become an in-app 3D human, "anatomically correct … official and professional", not a stick figure.
  - Asset files beside index.html are now allowed: an assets folder, still no build step, cached by sw.js. This is an explicit exception to CLAUDE.md's single-file rule. Record it in CLAUDE.md when the first asset ships.
- **The spike:**
  - Lives in `tools/anatomy/` (see its README).
  - MakeHuman CC0 body, rig and weights are converted to a ~1 MB rigged glb, rendered by Three.js 0.187.
  - A squat is posed from world segment angles, with feet planted, neutral gaze, shorts, and quads and glutes glowing.
  - Proven in headless Chromium (SwiftShader).
- **v3.510–v3.511 (the 2D drawn figure) are on the branch, not live.** The 3D work will supersede them; retire them when it ships rather than shipping both.

## Addendum 40: 3D anatomical exercise demos (v3.513)
- **What shipped:**
  - Squat, bench press and deadlift (8 exercise names in `ANATOMY_LIFTS`).
  - Demos play in Technique & focus, and at the head of the open-screen details pane.
  - v3.510's 2D engine and `test-exercise-demo.js` are removed; the 2D figure never went live.
- **How it works:**
  - Files: `assets/anatomy/anatomy.js` (ES module) + `human-v1.glb` + `assets/vendor/three-0.170.0.module.min.js`, imported only on first use.
  - The glb comes from `tools/anatomy/mh2glb.py`: MakeHuman CC0 body, rig and weights, plus 12 baked muscle maps.
  - The engine has its own small glb reader (no GLTFLoader) and a `Rig` with world-aligned rest frames and two-bone IK.
  - **Squat:** hips descend to parallel; the torso is solved so the bar stays over mid-foot.
  - **Deadlift:** the bar path runs floor to lockout; a secant search finds the hip height.
  - **Bench:** supine on a 43 cm pad, J bar path, elbows at about 45°.
  - **Neutral spine:** the pelvis takes 85% of the lean. A progressive spread rounded the back; this was caught by measurement and is now a test.
  - **Muscle glow:** activation uniforms × baked maps, kept off the shorts, scaled by effort through the rep (lower, pause, drive, top).
  - **One shared canvas:** `stage.show()` moves it between demos and keeps the rep running when the same lift re-renders.
  - Under Reduce Motion it is drawn still mid-rep. It says so where WebGL can't run.
  - `sw.js` holds the assets in `ASSET_CACHE = 'training-log-assets-v1'` (activate never deletes it), precached best-effort and served cache-first.
- **Cost:** about 1.2–3.5 ms solve per frame (desktop: 0.3–1.2 ms). The download is about 1.85 MB once (692 KB three.js, 1.15 MB glb), then offline.
- **Tests:** `test-anatomy-3d.js` (11, sabotage-checked) loads the real module and model in Node and checks:
  - feet planted and hands on the bar for every frame of every lift;
  - bone lengths kept;
  - bar over mid-foot;
  - deadlift starts on the floor with hips above the knees;
  - squat reaches parallel;
  - bench locks out over the shoulders and touches the chest;
  - neutral spine (curve within 6° of standing);
  - the timeline, glue, Reduce Motion, the failure message, and `sw.js` caching.

  `test-open-screen-2-0.js` v3.511 is updated.
- **Verified in Chromium (SwiftShader):** cards at 402×874 and the pane at 904×678. Two frames apart differ, so it animates. No errors.
- **Next (owner: "start with the main ones and then expand program by program"):** add the owner's current program's lifts next, one version per lift.
  - Overhead press: standing, bar path over mid-foot.
  - Barbell row, pull-up (needs a hanging root), RDL (reuse the deadlift hinge with near-straight knees), hip thrust.
  - Then gym-mode placement: the upper half when half-folded, atop the pinned exercise when unfolded.
- **Polish ideas:** cues synced to the rep phase; a front/side toggle; Draco or quantized glb to halve the download; tank top or styling options.
- **Unverified on a device:** frame rate and battery on the Duo, and iOS Safari behaviour for `import()` of the module from the PWA.

## Addendum 41: Render study, then the demos removed (2026-11-07)
- **Render study** (`tools/anatomy/study/`, committed 210fbb7):
  - img2threejs was judged the guide's best skill for lifelike 3D characters, with its plugin-character for rigged, animated characters from a GLB plus a reference photo.
  - Three looks were rendered on the real engine with a more athletic v2 body (`mh2glb.py MH_BODY=v2`): A studio athlete, B anatomy reveal (glass skin, striated working muscles), C écorché.
- **Owner's verdict:**
  - Wants realism, "like watching someone real working out", with a slight zoom onto the working muscle and the tension area highlighted.
  - Pointed out a real defect: in v3.513 the bar sat through the wrist, not in the hand. The IK targeted the wrist joint at the bar, and the tests only checked that.
  - Decided: "Let's remove them for now and pivot, I think I've lost sight of the original mission of this app".
- **v3.514 removes the demos:**
  - The `[ANATOMY 3D]` glue and CSS are gone; `buildDetailsHtml` and `renderExerciseDetail` are restored to their pre-v3.510 shape (icon, cues and video link; history and cues).
  - `assets/` is deleted.
  - `sw.js` drops the asset precache and route, and its `RETIRED_CACHES` deletes `training-log-assets-v1` on activate.
  - Tests: `test-exercise-demos-removed.js` (3, sabotage-checked; runs the real activate handler against a stub cache store). `test-anatomy-3d.js` is removed; the open-screen v3.511 test is rewritten.
  - CLAUDE.md notes the assets exception is now unused.
- **If demos return:** the owner's preferred route is AI-generated video, made offline per exercise, with our engine's tested motion as a motion reference where the model supports it. Zoom and highlight would be an in-app layer, and every clip reviewed against a form checklist before shipping. It needs the owner's provider account and key (request_credential) and their go-ahead.
- **Next:** the owner wants to revisit the app's original mission before more features.

## Addendum 42: agents, planning, rename and icon (v3.515–v3.516, 2026-11-07)

**Live on Branch-1 (PR #55; only the app commits were cherry-picked from `claude/taste-skill-v2`):**
- **v3.515:** the display name is **Liftnext**, read from `APP_NAME` (index.html, next to `APP_VERSION`). "Chalklog" was the first pick and was dropped the same day, before release, because several "Chalk" fitness apps exist. Storage keys, the `training-log-v*` cache prefix and the backup format are deliberately unchanged. Test: `test-app-rename.js`.
- **v3.516:** a new icon, "Sash": the five plate inks as one rising band on #0C0C0D. `icon.svg` and every PNG were regenerated with Playwright and PIL; all are RGB except the RGBA monochrome. The header mark is the same sash on a 24px clipped tile. The launch builds the icon: the tile, then the five bands slide in along their line, transform/opacity only, clipped by `.launch-mark{border-radius:22.5%; overflow:hidden}`. `test-app-icon.js` and `test-launch.js` were rewritten with dated notes; sabotage-checked.

**Known misses, not fixed (now backlog MKT-20 / MKT-03):**
- The share-card canvas still prints `TRAINING LOG` (index.html ~29608) and saves `training-log.png`.
- Backup files are still named `training-log-backup-…`.
- The v3.515 rename test only matched mixed case.

**Name reopened:** "NextLift" is a live 2026 fitness app (two of them on the App Store), and a NEXTLIFT trademark is pending. A naming specialist is writing `planning/naming.md`. Owner decision D7 stands until then. Don't put the name on any share card (MKT-03b) until it's settled.

**Planning (branch `claude/taste-skill-v2` only, NOT on Branch-1 until D1):**
- Eight project agents in `.claude/agents/`.
- `planning/` holds research, audit, toolchain, roadmap (69 ready builds), backlog, automation, business (free forever on the phone, later Pro for server features, coach plan), marketing, design-vision ("Plate & Press"), design-directions (race-bib share card), summit, pitch, and `alignment/`, the pre-D1 sign-off from all seven reviewers.
- `alignment/consensus.md` holds the agreed position, the blocking items (F1–F18, O1–O7, G1–G10) and the owner decision list.

**Warnings for whoever is next:**
- Nothing technically stops an unattended run from merging. Branch protection (O1) is the owner's to set; don't start the build loop before it.
- The shared checkout has been committing other agents' half-done edits as WIP. The builder needs its own checkout (O2).
- `.claude/agents/build-automator.md` and `planning/automation.md` disagree on pick order and branch names (O3).
- An iPhone home-screen web app only takes a new name or icon when it's re-added, and removing it can delete its data. Always tell the owner to export a backup first.

## Addendum 43: first build-loop run, BL-01 (v3.518, PR #63, 2026-11-08)
- **What:** goal volume and block accumulation add sets only on `VOLUME_MODIFIER_PROGRAMS` (strength, bodybuilding, powerbuilding, powerlifting) and custom programs, via `volumeModifiersApply(program)` inside `applyGoalVolume` and `applyAccumulation`. `renderWorkout` passes `activeProgram` to all three modifiers. Goal volume never raises a jump-category exercise. Deload is unchanged. A missing program key means no modifiers.
- **Accessory:** `applyAccumulationAccessory` is gated by its pool, not by an in-function check. The test pins "every pool key is in the allowlist". An in-function gate broke `test-accumulation-accessory-add.js`, which isn't on BL-01's `Files:` line. This is raised in the PR for the owner.
- **Test:** `test-volume-modifier-gate.js`, 7 cases: all 21 gated programs × styles × day-count variants × 3 goals × 4 weeks, a positive control, strength d1 pinned to v3.517 output, Depth Jump, custom, the pool invariant, and 3 real call sites. Suites went from 199 to 200, all green.
- **Sabotage:** removing the gate, removing the jump rule, or dropping `activeProgram` from a call each fails the matching criterion.
- **Cross-check:** output on the four lifting programs and custom programs is identical to v3.517 in all 2,741 day × goal × week combos.
- **Unverified:** not tried on an iPhone.
- **Flagged, not fixed:**
  - The AI coach prompt (~42859) still claims goal sets on gated programs.
  - The phase tag still reads "Accumulation" on gated programs.
  - The RPE week ramp still runs on clinical and prenatal programs (BL-02).
  - The jump check reads the authored name, before substitutions.

## Addendum 44: build loop, BL-02 (v3.519, PR #72, 2026-11-08)
- **First attempt** (2026-11-07 evening): stopped with draft blocker PR #65. Criterion 6 asked for "the smallest loadable jump via `snapToLoadable`", which has no step for cables and machines. The owner answered (a), no number. #65 was closed and BL-02 was re-specified in PR #70.
- **What shipped:**
  - `rpeTargetFor(week, inDeload, program, category)` is the only place an RPE target is decided: badge, suggested weight and Settings note. It returns `null` for oly, jump and throw; 6 on deload; at most 7 on medical and senior.
  - `analyzeProgressionSignal` takes a 4th argument, `program`, at all 3 call sites. For medical and senior, an increase needs two sessions at RPE ≤ 7. The step is 2 × the smallest plate (barbell) or the dumbbell increment; cables and machines get no number. With no RPE logged, it returns `clinicalNoRpe` and no number.
  - `rpeCtx` carries `program` and `category`.
  - Code-review fix: the one-session "add weight" fallback (computeSuggestedSet step 4, and the badge) is skipped on clinical plans, so it can't bypass the gate.
- **Test:** `test-rpe-safety-caps.js`, 13 cases. Suites went from 200 to 201. Re-pin: `test-today-workout-emoji.js` stubs `rpeTargetFor`.
- **Sabotage:** each of the 4 mechanisms fails its criteria when removed.
- **Harness:** 20 of 26 states are identical; the 904-wide states differ only in the version footer.
- **Unverified:** not tried on an iPhone.
- **Flagged, not fixed:**
  - RPE mode on clinical plans follows the e1RM at RPE 7, not the two-session rule (a possible follow-up for the owner).
  - When only one session has an RPE logged, there's no prompt.
  - Rounding up from an off-grid weight can add slightly more than one step.
  - The Settings note on Olympic shows a week RPE.
  - Custom programs with clinical exercises get no cap.

## Addendum 45: BL-68 (v3.520, PR #74, 2026-11-08)
- **What:** one helper, `isApiKeyStorageKey` (matches `/-api-key$/`), with 3 call sites. Export skips those keys. Import filters them out of the file (`restoreEntries`) and keeps the device's own keys through the pre-restore wipe; the confirm says so. Settings has an `#exportKeysNote` line under Export. Review fix: a keys-only backup that carries photos still restores the photos.
- **Test:** `test-backup-excludes-keys.js`, 6 cases, running the real handlers extracted by anchor. Re-pin: `test-import-backup-full-replace.js` (the helper in its sandbox; its ordering anchor is now `of restoreEntries`). Suites went from 201 to 202.
- **Reviews:** the security review found nothing; ignoring imported keys also blocks key-swapping via a crafted backup.
- **Unverified:** not tried on an iPhone.
- **Flagged, not fixed:**
  - `privacy.md` still discloses keys in backups (needs a planning edit).
  - The backup checker counts keys and doesn't warn about them in old files.
  - Secrets are matched by name suffix only.

## Addendum 46: BL-69 (v3.521, PR #76, 2026-11-08)
- **What:** `smallestLoadStep(exName)` (barbell 2 × smallest plate, dumbbell increment, otherwise null) and `capClinicalRpeLoad(display, exName, priorTop, inDeload)`. On medical and senior in RPE mode, both the badge and the suggestion cap the RPE load at last top set + step, with no rise on cables or machines, and at last weight in deload weeks. The clinical gate in `analyzeProgressionSignal` now uses `smallestLoadStep`.
- **Test:** `test-rpe-safety-caps.js` grows from 13 to 21 cases; BL-02's criterion 1 now uses `priorTop: null`. Sabotage-checked.
- **Unverified:** not tried on an iPhone.
- **Flagged, not fixed:**
  - There's no cap when the latest session has no weight.
  - Backdating uses a later session as "last".
  - The program check is repeated caller-side.

## Addendum 47: BL-03 (v3.522, PR #77, 2026-11-08)
- **What:** `EXERCISE_REGION_OVERRIDE` (12 exercises, the audit's map) and `regionsForExercise(name, category)`, used by the heads-up and the row caution. Overridden exercises show no category-based swap in the caution or the AI-tailor prompt; BL-04 adds exercise-specific swaps.
- **Test:** `test-region-override.js`, 7 cases. Suites went from 202 to 203. Sabotage-checked.
- **Live check:** Strength d2 with Knee resting flags Leg Curl; with Ankle/Foot resting, it flags Calf Raise.
- **Unverified:** not tried on an iPhone.
- **Open questions for the owner and the auditor:**
  - Sled Push and Wall Balls lose their ankle and shin flags.
  - Tibialis Raise warns on Shins, but Care recommends it for Shins.
  - Sled Pull has no override.

## Addendum 48: BL-70 (v3.523, PR #79, 2026-11-08)
- **What:** `EXERCISE_REGION_OVERRIDE` now has 18 keys: Sled Push and Wall Balls are widened; Sled Pull, the 3 carries, Hanging Leg Raise and Toes-to-Bar are added.
- **Relief moves:** `isReliefForAllHits(name, hits)`. A relief move on its own resting region gets a `.ex-caution-relief` note (blue, info icon, no swap, no Tailor), and the heads-up doesn't count it.
- **Heel drop:** `REGION_RELIEF['Ankle/Foot']` gains Eccentric Heel Drop, and `CARE_TYPE_TAG` tags it `strengthen`.
- **Test:** `test-region-override.js` grows from 7 to 11 cases. Sabotage-checked. Live render: Core d1 with Lower Back resting shows 4 red boxes plus Bird Dog in blue, and the heads-up says 4.
- **Unverified:** not tried on an iPhone.
- **Next:** BL-04, now ready, adds per-exercise substitutes, including for the carries and hangs, and replaces the v3.522 no-swap guard.

## Addendum 49: BL-04 (v3.524, PR #81, 2026-11-08)
- **What:** `EXERCISE_SUBSTITUTE_OVERRIDE` lists the same 18 exercises as `EXERCISE_REGION_OVERRIDE` (a test enforces it). Values are `SUB_*` constants with `{name, why, for}`, or `null`.
- **`suggestSubstitute(category, name, hitRegions)`:**
  - The exercise's own swap comes first, and only if every hit area is in its `for` list. Otherwise the result is `null`.
  - The category map applies only to exercises outside the override.
  - The caution and the AI Tailor both pass the hit areas.
- **Test:** `test-region-override.js` grows from 11 to 17 cases. Sabotage-checked. Live render confirmed the area-aware swaps.
- **Unverified:** not tried on an iPhone.
- **Open question:** Goblet March is offered only for a resting shoulder.

## Addendum 50: BL-71 (v3.525, PR #89, 2026-11-08)
- **What:**
  - `EXERCISE_SUBSTITUTE_OVERRIDE` values may be ordered lists; `suggestSubstitute` takes the first whose `for` covers every hit area.
  - Carries: `[SUB_VEST_CARRY, SUB_BIRD_DOG]`. `SUB_GOBLET_MARCH` is retired.
  - The caution escapes the swap name and reason.
- **Test:** `test-region-override.js` grows from 17 to 20 cases, including a frozen v3.524 snapshot for the non-carry swaps. Sabotage-checked. The live render matches.
- **Unverified:** not tried on an iPhone.
- **Next in the build order:** BL-05 + BL-06, the safety cues.

## Addendum 51: BL-75 (v3.526, PR #90, 2026-11-08)
- **What:** `SUB_VEST_CARRY.for` is now Hands/Fingers and Elbow/Wrist only. A carry with Shoulder among its resting areas shows the caution with no swap. The owner left the call to the builder.
- **Test:** `test-region-override.js` covers every shoulder combination. Sabotage-checked. The live render matches.
- **Unverified:** not tried on an iPhone.
- **Next:** BL-05 + BL-06, the safety cues, at the 8:17 PM run.

## Addendum 52: BL-05 + BL-06 (v3.527, PR #91, 2026-11-09 scheduled run)
- **What:**
  - Depth Jump's cues lead with the prerequisite (30 cm / 12 in drop 3×5), "First 4 weeks: Drop Landing 3×5" and a 30–45 cm box, then the how-to. This covers all 20 slots, with sets unchanged.
  - Rear Naked Choke and Armbar drills have a release rule. Clinch Knee Drills go into a held pad.
- **Test:** `test-safety-cues.js`, 6 cases. The `test-concise-cues.js` pin moves to 970. Suites went from 203 to 204. Sabotage-checked.
- **Unverified:** not tried on an iPhone.
- **Next:** BL-05b, the Neck Bridges cue (coach-only, otherwise isometrics). It must update this test's cue-count baseline.

## Addendum 53: BL-05b (v3.528, PR #92, 2026-11-09)
- **What:** Neck Bridges' first cue is now "Only with a coach; otherwise do 4-way neck isometrics, 15 s each way at 50% effort." This covers its 6 grappling slots. The pain-free `MUST_KEEP` cue is kept. The `test-concise-cues.js` pin moves to 971.
- **Test:** `test-safety-cues.js` grows to 8 cases, with a shared `findSlots(name)` walker. Sabotage-checked.
- **Unverified:** not tried on an iPhone.
- **Next in order:** BL-62, then BL-64 and BL-61.

## Addendum 54: coordination session summary (2026-11-07 to 2026-11-09)
This covers what the builder's per-version addenda (43–53) don't: how the project is now run, and the owner's decisions.

- **The name.** The app is **Platestep** (v3.517, `APP_NAME`): Chalklog was dropped for a clash, then Liftnext for the live "NextLift" apps. The owner holds platestep.app and platestep.com, and the domains forward only when he asks. The customer email is support@platestep.com. The icon is the "Sash" (v3.516).
- **The merge flow.** Only the owner merges.
  - `.claude/settings.json` denies merge, auto-merge, pushes to Branch-1, force pushes, and `gh api`/`curl` PUTs.
  - Branch-1 has GitHub branch protection (PR required, no force push).
  - GitHub records Claude's actions under the owner's account, so these rules are the guard. Never route around them.
- **The build loop.**
  - A dedicated builder session runs 5 times a day: 7:17, 10:17, 13:17, 16:17 and 20:17 America/New_York (trigger `trig_013jG6YUgaqXCL3toa5xcyfn`).
  - `planning/automation.md` is its single rulebook. A run with an open `claude/auto-*` PR only does upkeep.
  - Owner answers reach it through PR comments, the builder session, or a planning PR. Closing an auto-PR without merging only triggers a retry if the closing comment quotes the answer (§7.3).
- **The plan of record.**
  - `planning/roadmap.md` holds the Unified build sequence.
  - `planning/backlog.md` holds the items.
  - `planning/pitch.md` "Owner's answers" holds every decision round.
  - `planning/alignment/consensus.md` holds the pre-D1 sign-off.
  - Spec-refresh passes 1 and 2 (PRs #70 and #93) covered slots 2–30; pass 3 (slots 31–62) is in progress.
- **Owner decisions worth knowing.**
  - D1–D16 are all answered.
  - The audit items BL-51, 52, 56, 59 and 61 are yes; BL-46 and BL-47 (cycling and swimming) are parked.
  - BL-02: (a), no number on cables and machines. BL-35: (b), nothing moves. BL-68: backups leave out API keys. BL-74: (a). BL-24: (a), 5 lb floors. MKT-03 keeps the name.
  - Year in Lifting lands around 3 December. Going public waits for the Phase 3 gate, which needs BL-52 after BL-51 has stamped names for about 3 weeks, so mid-December at the earliest.
  - Money: free forever on the phone, a later Pro only for server-run features, and a coach plan. The LLC is parked: Ironwright LLC is recommended in `planning/llc-naming.md`, in Florida, as a parent with Platestep as a fictitious name.
- **Launch prep that's ready to use.**
  - `planning/launch-copy/`: privacy, what's free, AI disclosure, and the clinician's review list of 566 strings.
  - `planning/store/`: listings, screenshot plan, landing page and launch posts.
  - `tools/visual/`: the harness, with `--store`. Store images are shot after the redesign ships.
  - `tools/design/`: the corrected mock-ups.
- **Open for the owner.**
  - Forward the domain.
  - Send a Strong or Hevy export file (for BL-29).
  - Get the clinician review before launch.
  - Pick the LLC later.
  - Decide where the landing page lives (it conflicts with forward-only).
- **Warnings.**
  - Several sessions and agents share `/home/user/Training-Log`. Do work in your own `git worktree`, never in the builder's checkout.
  - Running many agents at once hits the 5-hour usage cap. Resume them with SendMessage after the reset instead of starting new ones.

## Addendum 54: BL-76 (v3.529, PR #100, 2026-11-09)
- **What:** `parseTopRep` and `parseBottomRep` strip one trailing `( … )` note and one `/leg|side|arm|hand|direction` suffix before matching. Weighted slots with no rep target went from 185 to 7 (carry distances).
- **Test:** `test-rep-parse-qualifiers.js`, 4 cases, with a frozen v3.528 snapshot of 115 strings. Sabotage-checked.
- **Unverified:** not tried on an iPhone.
- **Flagged:** the Progress view's readiness isn't clinical-aware.
- **Next:** BL-62, now `ready` since BL-76 is done.

## Addendum 55: BL-62 (v3.530, PR #103, 2026-11-09)
- **What:** `/leg` on 6 Achilles heel drops and 3 rehab Straight Leg Raises (each keeps its number), `(10/leg)` on 7 Hyrox Sandbag Lunges, and a 24-word sit-or-side-lying breathing cue. First stopped at 16:17 (PR #101) on a pin in BL-76's test; the owner chose (a), re-pin 255 → 262.
- **Test:** `test-concise-cues.js` +3 cases. Sabotage-checked. 205/205 suites.
- **Unverified:** not tried on an iPhone.
- **Flagged:** `/leg` on one-sided rehab (heel drops, SLR) for the exercise auditor; total vs per-leg conventions; `getSetFieldUnit` shows `sec` for heel drops (pre-existing).
- **Next:** BL-64 (6b).

## Addendum 56: BL-64 (v3.531, PR #104, 2026-11-09)
- **What:** six cues rewritten in place (Chair, Partner Chair, Good Morning, Front Lever Hold, Hammer Curl, Hanging Leg Raise). The Chair cues keep the knee-tracking line and Good Morning keeps "back flat" beyond the spec's text (review).
- **Test:** `test-concise-cues.js` +2 cases. Sabotage-checked. 205/205 suites.
- **Unverified:** not tried on an iPhone.
- **Flagged:** BL-64's Files line omitted `index.html` for the bump; duplicate jsdom render helper across two tests.
- **Next:** BL-61 (6c).

## Addendum 57: BL-61 (v3.532, PR #106, 2026-11-09)
- **What:** Jump Squat `3×12-15` → `3×6-8` (9 slots, 90 s rest) with a stop-when-loud cue; Single-Leg Bound `/leg` in all 45 slots, cued as a same-leg hop. Stopped once (PR #105); the owner said yes to the re-pin and to a standing re-pin rule (under BL-76).
- **Test:** `test-plyo-prescriptions.js` (new, 4 cases). Sabotage-checked. 206/206 suites.
- **Batch mode (owner, 2026-11-09):** the owner asked for ready items to be built back to back, each its own PR built on the previous one, taking the recommended option on questions and stopping only for owner-only decisions. A planning PR writes this into `automation.md`.
- **Unverified:** not tried on an iPhone.
- **Flagged:** BL-56 and BL-57 cover the weight field and plyo rest.

## Addendum 58: BL-13 (v3.533, PR #107, 2026-11-09)
- **What:** every phase's Training line says research shows no reliable phase effect; ovulation keeps a warm-up line. Other sections byte-identical to v3.518.
- **Test:** `test-cycle-phase.js` +2 cases; `test-today-priorities.js` re-pinned. Sabotage-checked. 206/206.
- **Unverified:** not tried on an iPhone.
- **Flagged:** physical text and the disclaimer still lean on phase-based claims (follow-up BL-13b).

## Addendum 59: BL-73 (v3.534, PR #108, 2026-11-10)
- **What:** `applyExerciseSubs` applies a stored choice only if `EXERCISE_SUBS` lists it for the slot's current exercise. Read-time only.
- **Test:** `test-exercise-substitution.js` +4 cases. Sabotage-checked. 206/206. security-review clean.
- **Skipped to the owner:** BL-35 (option (b) can't reach the old sets via the picker) and BL-72 (no BL-52 backup prompt exists). Recommendations are in their Status lines.
- **Warning:** during this item's sabotage, `git checkout -- index.html` wiped the uncommitted edits; they were re-applied and re-verified before commit. Restore sabotage with targeted edits or a saved patch, never a whole-file checkout of uncommitted work.

## Addendum 60: BL-51 (v3.535, PR #110, 2026-11-10)
- **What:** new entries carry `n`; `entriesForExercise` + `legacyEntriesUnambiguous` filter every suggestion read; `todayEntryFor` is the one creator of today's entry for all four writers; History labels other-exercise entries.
- **Test:** `test-history-name-stamp.js` (11 cases). Sabotage-checked. 207/207. security-review clean.
- **Unverified:** not tried on an iPhone.
- **Flagged:** same-date two-exercise merge; Analysis grouping by position (`parseExKey`).

## Addendum 61: BL-53 (v3.536, PR #111, 2026-11-10)
- **What:** `parseExKey` parses medical keys (one lazy style table for combat, cycling, watersports, medical); `exKeyForLocation` gains watersports.
- **Test:** `test-parse-ex-key-styles.js` (5 cases). Sabotage-checked. 208/208.
- **Flagged:** `subSelectionKey` namespaces only medical, so combat/cycling/watersports swaps are shared across styles (worth an item).

## Addendum 62: BL-77 (v3.537, PR #112, 2026-11-10)
- **What:** `isMissedSet`; strict `topSetOf`/`maxWeightEver`/PR check; `sessionTopOf` for last-session readers so an all-miss session still reads as a failure.
- **Test:** `test-zero-rep-miss.js` (8 cases). Sabotage-checked. 209/209.
- **Warning for BL-08:** `priorSetForSlot` still copies 0-rep sets as a basis; use `isMissedSet` there. Use `sessionTopOf`, not `topSetOf`, for any 'how did last session go' reader.

## Addendum 63: BL-08 (v3.538, PR #113, 2026-11-10)
- **What:** `minRepsAtTop`/`topRpe` in `buildPastSessions`; increase needs every top-weight set at the top rep (one session at RPE <= 8, or two at <= 8.5/unlogged); badge, field and Analysis agree.
- **Test:** `test-all-set-double-progression.js` (9 cases). Sabotage-checked. 210/210.
- **Flagged:** one-session no-RPE badge; skipped sets vs prescribed count.

## Addendum 64: UX-01 (v3.539, PR #114, 2026-11-10)
- **What:** the v2 token vocabulary in both theme blocks, aliased to today's values, targets in comments; nothing reads them.
- **Test:** `test-design-tokens-v2.js` (5 cases). Sabotage-checked. 211/211. Harness: only the footer version label differs.
- **Warning for UX items:** switch spot inks to targets before using on/spot pairs.

## Addendum 65: UX-01b (v3.540, PR #115, 2026-11-10)
- **What:** `dayInk(dayOrId, program)` (plate code first; rest off/white; CUSTOM_PLATES cycle by place; unknown off). No caller yet.
- **Test:** `test-day-ink.js` (5 cases). Sabotage-checked. 212/212.

## Addendum 66: BL-07 (v3.541, PR #116, 2026-11-10)
- **What:** `applyGoalVolume`'s strength branch skips strength-tier lifts and powerlifting/powerbuilding.
- **Test:** `test-volume-modifier-gate.js` +4. Sabotage-checked. 212/212.

## Addendum 67: BL-65 and BL-66 (v3.542 PR #117, v3.543 PR #118, 2026-11-10)
- **BL-65:** `goalVolumeContextLine(goal, program)` builds the coach's volume line from the gate. Merged before its record commit (worker restart); recorded here.
- **BL-66:** `mesocyclePhaseTag(cyclePos, inDeloadWeek, program)` drops 'Accumulation' on the 21 gated programs.
- **Tests:** `test-coach-chat-context.js` +5, `test-mesocycle-phase-tag.js` +5. 212/212.

## Addendum 68: BL-55 (v3.544, PR #119, 2026-11-10)
- **What:** `isDistanceExercise(name, sets)`; reps finish a cardio set; `saveExSet` keeps a stored distance when the caller passes undefined; weekly cardio counts every cardio distance.
- **Test:** `test-cardio-distance-gate.js` (9 cases). Sabotage-checked. 213/213.

## Addendum 69: MKT-02 (v3.545, PR #120, 2026-11-10)
- **What:** `weekShareTrainingStats(weekStartKey)` counts the week's PRs and logged sets; the week card's third row is PRs THIS WEEK, else SETS, else none. Sleep, weight and intake never reach the card; the archived weekStats is unchanged.
- **Test:** `test-share-card-privacy.js` (4 cases). Sabotage-checked. 214/214.
- **Flagged:** a first-ever lift counts as a PR (`reconstructAllPRs`), relevant to MKT-07.

## Addendum 70: UX-02 (v3.546, PR #121, 2026-11-10)
- **What:** `fonts/archivo-latin-wdth-wght-v1.woff2` + `OFL-Archivo.txt`; one Archivo `@font-face` (weight 100-900, stretch 62-125%, swap, latin range); `--font-display`; optional precache. No preload; nothing uses it yet.
- **Test:** `test-self-hosted-fonts.js` +4. Sabotage-checked. 214/214. Offline Playwright check passed.
- **Flagged:** every release re-downloads optional precache entries (fonts ~150 KB).

## Addendum 71: MKT-03 (v3.547, PR #122, 2026-11-10)
- **What:** `buildShareCardBlob(card, format)`, story 1080×1920 by default (flat ground, day spot ink via `dayInk`, Archivo condensed, Sash + name foot); `'square'` keeps the old card with the mark in its footer. `SHARE_CARD_INKS` (target hexes), `shareCardFootRow`, `drawSashMark`, `drawStoryCard`, `appSlug()`, `preloadShareCardFont`. Share objects carry `kind` and `dayId` (captured when the moment happens).
- **Test:** `test-share-card-format.js` (11 cases). Sabotage-checked. 215/215.
- **Warnings:** `dayInk` now has one caller (test-day-ink pins 2). Canvas stretch must go in the font shorthand (Safari has no `fontStretch`). Keep `kind` last in the share objects: `test-glyphs.js` matches `{icon:'…', headline:`.

## Addendum 72: MKT-06a (v3.548, PR #123, 2026-11-10)
- **What:** `yearRecapYearFor`, `yearRecapFrom` (pure), `computeYearRecap`, `getYearRecapInsight` (1 Dec–15 Jan, ≥ 8 training dates, `recap-<year>-dismissed`), `yearRecapCard`, `shareYearRecapCard`; `isLoggedSet` shared with the week card. Row between deficit and cycle; Share hidden on medical; Hide has Undo.
- **Test:** `test-year-recap.js` (9 cases). Sabotage-checked. 216/216.
- **For 06b:** a training date = in activity-dates AND a logged set that day. Any new Priorities getter must be added to the two all-getter stub suites.

## Addendum 73: BL-54 (v3.549, PR #124, 2026-11-10)
- **What:** `EXERCISE_CANONICAL` + `canonicalExName` (hasOwnProperty) in `groupCorpusByExercise`, `getExerciseLocationIndex` (keyed by canonical) and `getFallbackPriorEntry` (canonical query and stamp check).
- **Test:** +4 cross-program-history, +2 pr-timeline. Sabotage-checked. 216/216.
- **Warning:** any suite extracting those three functions needs `EXERCISE_CANONICAL` and `canonicalExName` in its chunks. Index lookups must use `canonicalExName(name)`.

## Addendum 74: BL-10 (v3.550, PR #125, 2026-11-10)
- **What:** `RIR_TARGETS`, `targetRirLabel(ex, program, inDeload)`, `rirLabelHtml` (role img, aria-label = words) in `.ex-sets` after the prescription span; hidden in RPE mode. No label for unit-word counts, AMRAP, cardio, core, CARs/stretch/mobility/breathing names, unknown exercises.
- **Test:** `test-rir-target-label.js` (7 cases). Sabotage-checked. 217/217.
- **For UX-06a / UX-08 / BIZ-05:** read `targetRirLabel(...).words` for the plain-English cue; the speed short differs from the spec (owner may revert).

## Addendum 75: BL-15 (v3.551, PR #126, 2026-11-10)
- **What:** two short sessions (or top-set RPE 10 at same/heavier load) to decrease; 5% upper, 7.5% otherwise; `dropLb` on the signal; clinical unchanged.
- **Deploy note:** merging several PRs within seconds makes GitHub Pages cancel or fail the intermediate deploys ("in progress deployment"); the last merge's deploy is what goes live. Not a code problem.

## Addendum 76: BL-24 (v3.552, PR #127, 2026-11-10)
- **What:** `getLoadIncrement(category, e1rm)` with `LOAD_INCREMENT_SCALE`; floors squat/hinge/oly 5; signals carry `stepLb` (increase) and `dropLb` (decrease).
- **Warning:** suites extracting `analyzeProgressionSignal` need `recentBestE1RM`, `estimated1RM`, `RPE_E1RM_LOOKBACK_SESSIONS`, `LOAD_INCREMENT_SCALE`.

## Addendum 77: BL-09 (v3.553, PR #128, 2026-11-10)
- **What:** `computeReadiness({..., rpeTarget})` flags RPE ≥ target + 1 or ≥ 9.5; `getReadinessInsight` passes `rpeTargetFor(week, deload, program)`. Test: `test-readiness-rpe-target.js`. 218/218.

## Addendum 78: BL-23 (v3.554, PR #129, 2026-11-10)
- **What:** `getEarlyDeloadInsight` (row under readiness), `setManualDeload(on)` shared by the Settings toggle and the button. 218/218.
- **Note:** `test-weekly-recap.js` pins the Priorities `order` list prefix; new rows near the top need it re-pinned.

## Addendum 79: BL-48 (v3.555, PR #130, 2026-11-15)
- **What:** `deloadDuration(sets)` and `applyDeloadVolumeReduction(exercises, program)` (cardio durations × 0.7, rounded to 5; warm-up/cool-down and medical excluded). 219/219.

## Addendum 80: BL-14 (v3.556, PR #131, 2026-11-15)
- **What:** `NON_REP_UNITS`, `prescriptionCount`, `restUnitKind`, `REST_BY_UNIT`; `getRepRangeTier` returns null for unit counts (inline regex); endurance rest 120/75. 220/220.

## Addendum 81: BL-57 (v3.557, PR #132, 2026-11-15)
- **What:** `restUnitKind` kinds flow/multiplier/swimShort/swimLong/jump/jumpHeavy/mobility; `getRepRangeTier` null for trailing multipliers. 221/221.

## Addendum 82: BL-26 (v3.558, PR #133, 2026-11-15)
- **What:** `stall` signal in `analyzeProgressionSignal` (after the clinical gate); badge text only. 221/221.

## Addendum 83: BL-56 (v3.559, PR #134, 2026-11-15)
- **What:** noWeight data sweep (165 added, 19 removed from Wall Balls/Sled Pull). 222/222. BL-11 (next) applies to these rows.

## Addendum 84: BL-11 (v3.560, PR #135, 2026-11-15)
- **What:** `suggestRepProgression(log, ex, program)`; one call per exercise in renderWorkout; reps placeholder + badge. 223/223.
- **Pending:** BL-72/35/63 owner "yes" arrived via another session's relay; awaiting the owner's direct confirmation before recording.

## Addendum 85: BL-72 (v3.561, PR #137, 2026-11-16)
- **What:** `slotIdOf`; SCHEMA_VERSION 9; `migrateTrailingSlotsV9` (backup `migration-backup-v9` first) run by `finishTrailingSlotsMove` from init after custom programs load; `trailingSlotsMovePending` holds the stamp at 8 until success.
- **Warning:** any new key-reading/writing call for a row must pass `slotIdOf(ex, i)`; suites stubbing key functions need a `slotIdOf` stub. BL-74 and BL-36 are now unblocked.

## Addendum 86: BL-74 (v3.562, PR #138, 2026-11-16)
- **What:** built-in rows key by `__srcIndex ?? i` (also the empty-slug fallback). Removing, reordering or trimming no longer shifts history.
- **Not moved:** sets logged while shifted stay where saved (owner (a)). Check-box `completed[i]` stays render-indexed (flagged in spec).
- **Next:** BL-36, then BL-35.

## Addendum 87: BL-36 (v3.563, PR #139, stacked on #138, 2026-11-16)
- **What:** Drop Landing (stick it) 3×5 appended to wakeboarding d1 and kiteAssisted d2; library entry (jump, 4 cues) and EXERCISE_MOVE icon.
- **Open for the owner:** the 10 day-count variant days with Depth Jump don't get the drill (asserted unchanged).
- **Next:** BL-35.

## Addendum 88: BL-35 (v3.564, PR #140, stacked on #139, 2026-11-16)
- **What:** 6 grappling neck slots → '4-Way Neck Isometric (hand or band)' 4×15s with `legacyName`/`legacySets`. `subVariantOf` gives the isometric its own `:sub:` key; swap-back to Neck Bridges uses the plain key (old sets) with 3×8. `parseExKey` names the plain key Neck Bridges. `applyExOverrides` honours a saved Neck Bridges removal/order. Location index uses legacyName.
- **Warning:** any new key path for a row must use `subVariantOf(ex)` (not `__isSubbed` directly) or a legacy slot will read the wrong key.
- **Flagged:** parseExKey base-days-only on variants; SUB_NECK_ISO name; Chin Tucks swap keeps 4×15s.

## Addendum 89: BL-63 (v3.565, PR #141, 2026-11-16)
- **What:** parseEstimatedMinutes distance branch (per-activity pace) and rep time with rest between sets; WARMUP_RAMP_MINUTES = 4 in totalMinutesForUnits. Calories re-pinned (Back Squat 3×5 @200 lb: 79).
- **Note:** all-days share under 0.6× authored is 17.7% (short mobility/Pilates/yoga/medical days); lifting/cardio days 4.7%. Sprint yards use the sled pace (0.5 min/20 m), an overestimate for short sprints; flag if it matters.
- **Next:** MKT-01 per the roadmap.

## Addendum 90: MKT-01 (v3.566, PR #142, 2026-11-16)
- **What:** `computeWeekStreak` (Monday-Sunday weeks, threshold max(2, daysPerWeekPref - 1)); milestones [4, 8, 12, 26, 52] weeks via `week-streak-last-celebrated`; badge "N wk" with aria-label. `computeStreak` stays for the coach context.
- **Open for the owner:** summit note says no confetti; criterion 1 keeps the celebration. One line to drop.

## Addendum 91: MKT-06b (v3.567, PR #143, 2026-11-16)
- **What:** `yearRecapDetailsFrom` (weeks, top e1RM gain excluding oly/jump/throw, top VOLUME_LANDMARKS group, longest counted-week run), `yearRecapCards`, `computeYearRecapCards`, `renderYearRecapHistory` (History, in season, per-card Share; none under medical). MKT-01's rule is shared through `weekStreakNeed` and `weekTrainingCounts`.
- **Next:** BL-12 per the roadmap.

## Addendum 92: BL-12 (v3.568, PR #144, 2026-11-16)
- **What:** four bodybuilding copy fixes (overview, deload tip, sleep tip, hypertrophy insight). `test-copy-truth.js`.
- **Flagged:** the Care sleep card (static markup) still says growth hormone peaks in deep sleep; candidate one-line follow-up.
- **Next:** the next ready item in the Unified build sequence after slot 30.

## Addendum 93: BL-25 (v3.569, PR #145, 2026-11-16)
- **What:** ten cues rewritten in place (audit §4 strings); counts unchanged.
- **Flagged:** Dip (Bar/Ring) cue 1 still says lower until the shoulders dip below the elbows, against the new cue 3.
- **Next:** BL-60 (slot 31a).

## Addendum 94: BL-60 (v3.570, PR #146, 2026-11-16)
- **What:** four EXERCISE_SUBS fixes; 12 exerciseInfo entries; Single-Leg Calf Raise, Heel Walk, Banded Dorsiflexion in EXERCISE_REGION_OVERRIDE and EXERCISE_SUBSTITUTE_OVERRIDE.
- **Next:** BIZ-18a (slot 32).

## Addendum 95: BIZ-18a (v3.571, PR #147, 2026-11-16)
- **What:** `test-free-list-guard.js` scans static markup, four rendered views and renderWorkout's literals for lock/upgrade/Pro labels. Exact allowlist: `usda-key-upgrade-toggle` (5 buttons).
- **Warning:** any new copy with "pro", "premium", "upgrade", "unlock" or "locked" as a whole word in markup or class names fails this guard.
- **Next:** MKT-20 (slot 33).

## Addendum 96: MKT-20 (v3.572, PR #148, 2026-11-16)
- **What:** backup file name via `appSlug()`; `test-app-file-names.js`; old-name literal guard in `test-app-rename.js` (allowlist: What's New history, Diagnostics cache reads, the AI prompt).
- **Next:** BIZ-03 (slot 34, the food lane).

## Addendum 97: BIZ-03 (v3.573, PR #149, 2026-11-16)
- **What:** `#calHeroEstimate` under the calorie hero; `profileBodySaved` (storage `profile-body-saved`) loaded in `loadProfile`, set only by `#pfSave`. UX-13 must keep this line (summit note).
- **Next:** BL-18 (slot 35).

## Addendum 98: BL-18 (v3.574, PR #150, 2026-11-16)
- **What:** `buildRecentFoods`, `relogFoodEntry` (BL-19 reuses it), `renderFoodRecents` (called from `loadFoodLog`), `#foodRecents` chips; the search input handler hides them.
- **Flag (tooling):** `tools/visual/fixture-store.json` holds 8 training weeks, so the MKT-01 celebration covers every harness state; store `week-streak-last-celebrated: "8"` in the fixture to clear it.
- **Next:** BL-19 (slot 36).

## Addendum 99: BL-19 (v3.575, PR #151, 2026-11-16)
- **What:** `updateRepeatYesterdayVisibility` shows "Add from yesterday" on a started day; the button toggles `#repeatYesterdayWrap` (expand-wrap) listing the prior day's items, each added through `relogFoodEntry`. `repeatPriorItems` holds the list.
- **Next:** BL-16 (slot 37: trend weight).

## Addendum 100: BL-16 (v3.576, PR #152, 2026-11-16)
- **What:** `computeWeightTrend` (gap-aware EMA, alpha = 1 - 0.9^days), `.weight-trend-line` in `renderSparkline`, trend pace over 14+ days, `describeGoalPace` reads the trend. BL-17 must reuse `computeWeightTrend`.
- **Next:** BL-17 (slot 38).

## Addendum 101: BL-17 (v3.577, PR #153, 2026-11-16)
- **What:** `estimateExpenditure` (pure; window from when both logs started, ≤28 days before today, ≥14), `renderExpenditureLine` into `#expenditureLine` from `refreshBodyHealthTrends`; `isPlaceholderBody()` shared with BIZ-03.
- **Note:** BL-27 can't start until 21 days after this merges.
- **Next:** check the roadmap after slot 38 (38a BL-43 etc.).

## Addendum 102: BL-43 (v3.578, PR #154, 2026-11-16)
- **What:** `longestRunFrom`/`longestRunLast30Days`, `runningProgressionBadge` (Long Run cap, 400m ladder, Tempo +2/wk), one gated call in `renderWorkout`.
- **Not built:** step 5 hard-share check (flagged in the PR).
- **Next:** Phase 2 starts at slot 39 (BIZ-05), but the roadmap says "Before slot 39: the mock-ups are re-rendered, and Playwright WebKit is approved (D10)". Check those preconditions before building.

## Addendum 103: BIZ-05 (v3.579, PR #155, 2026-11-16)
- **What:** `firstSetHint` (BL-10's words), `data-first-time` stamp from `noPrior` in `renderWorkout`, `#setSheetHint` in `openSetSheet`. UX-06a's cover must reuse `firstSetHint`.
- **Next:** UX-03 (slot 40). After it merges, the roadmap needs the owner to look on device before UX-04 builds on it.

## Addendum 104: UX-03 (v3.580, PR #156, 2026-11-16)
- **What:** aliases are literal targets; `body:not(.gym-mode)` points today's names (`--bg`, `--surface`, `--line`, `--text-muted`, glass tokens) at them, `:root` keeps Gym's values. `--cta-gradient-*` gone (ink primaries, spot fills), `--aura:none`, halos removed, blur only on `.nav-pills` + Gym rules, launch on `--ground`, manifest/metas `#0C0C0D`/`#F3F3F1`.
- **Spot blue:** dark `:root --spot-blue` is the literal `#2C5BD8` (UX-05 re-points the rest of the inks). Found by the criterion-4 contrast pass; white on `#5B7CFF` was 3.6:1.
- **Contrast pass:** the harness still has none; a scratch Playwright script compared every visible text node (4 views × 2 themes) against Branch-1. Worth folding into `tools/visual/` when D10/axe lands.
- **Unused now:** `--index-glass-bg` (left in place; flag, not removed).
- **Next:** the owner looks on device before UX-04 (roadmap). Don't build UX-04 until the owner answers; continue with any later item that doesn't depend on UX-03's look.

## Addendum 105: MKT-04 (v3.581, PR #157, 2026-11-16)
- **What:** `sessionShareStats(listEl, dateKey, program)` (pure async; SETS, LIFTS, MIN from the Gym clock or `workout-time:`, PRS dated today; `undefined` for clinical), passed awaited as the 5th argument of the one "Session complete!" `triggerCelebration` in `renderWorkout`. The call reads `document.getElementById('exerciseList')` so the handler runs outside the closure (test-superset-field-chaining drives it).
- **For UX-09a:** reuse `sessionShareStats`; add the day label to the card there.
- **Order note:** taken ahead of slots 41–48, which wait on the owner's on-device look at UX-03. Later non-UX items in sequence: BIZ-06 (55), BL-59 (55a), BL-20, BL-33, BL-31.

## Addendum 106: BIZ-06 (v3.582, PR #158, stacked on #157, 2026-11-16)
- **What:** `placeAiInsightsCard(hasKey)` (first line of `renderAnalysis`): no key → the AI card moves before `#analysisExportBtn` (end of Training Trends, `group-collapsed` synced to that header), label "Add an AI key to use this"; key → back before `#mealTimingCard`. Disclosures (`.ai-disclosure`): `#crossInsightsDisclosure`, `#foodAiDisclosure` (Photo/Describe `aria-describedby`), coach empty state, `aiKeySetupPrompt` second sentence. `renderCoachChatLog(hasKey)`; only `false` adds "Needs your Anthropic key (Settings).".
- **UX-10 relies on this** for "the AI card sorts below the evidence".
- **Next non-UX items:** BL-59 (55a), BL-20, BL-33, BL-31. UX-04 onward waits on the owner's look at UX-03.

## Addendum 107: BL-59 (v3.583, PR #159, stacked on #157 and #158, 2026-11-16)
- **What:** `content-exercises.js` categories per D-8/M-8; new `calf` ('Calves', no landmark) and `isolation-leg` ('Legs (Quads)') in six category tables; Scapular Retraction in `RIR_NO_LABEL_NAME`.
- **For BL-20:** the ledger can now read `calf` and `isolation-leg`; 'Calves' has no `VOLUME_LANDMARKS` entry by design.
- **Open for the auditor:** Band Dislocates as a Face Pull / Rear Delt Fly swap.
- **Next:** BL-20 (56), then BL-33, BL-31. UX-04 onward waits on the owner's look at UX-03.

## Addendum 108: BL-33 (v3.584, PR #160, stacked on #157–#159, 2026-11-16)
- **What:** `getMesocycleWeek` = completed 7-day blocks with ≥ 2 `activity-dates` + 1 (local `MIN_SESSIONS`, so extracting suites need nothing new).
- **Held:** BL-20 needs UX-05's `var(--spot)`; BL-31 needs BL-20. Both wait on the owner's look at UX-03 → UX-04 → UX-05.
- **Next non-UX candidates past slot 58:** Phase 3 (BIZ-02 onward) — check each for owner-only questions before building.

## Addendum 109: UX-04 (v3.585, PR #161, 2026-11-16)
- **Owner gate cleared:** the owner looked at UX-03 (v3.584) on device: "Go, and move coach up". UX-16 is now slot 41a (roadmap + backlog, planning commit on #161).
- **What:** `.nav-pills` opaque `--surface-1` bar, edge to edge, `calc(env())` safe-area padding (jsdom drops bare `env()`); `.nav-pills-scroll` a 5-column grid; tabs `.nav-pills-scroll > .nav-pill` with `.tab-i` icons; `switchView` sets `aria-current`; titles/search labels Food, Progress; `--above-bar` = measured height + 10px.
- **Next:** UX-16 (41a), then UX-05.

## Addendum 110: UX-16 (v3.586, PR #162, stacked on #161, 2026-11-16)
- **What:** `#coachFab` is an absolute 44 px header button (right:100px) beside Search and Settings; drag/tuck/position code removed; `coach-fab-position` deleted once in boot; `.eyebrow-row` padding-right 148px.
- **Retired:** `test-coach-fab-drag.js` (named in `test-coach-header-button.js`).
- **For UX-06a:** make the header buttons the mock's plain 44 px icon buttons (Search and Settings are 40 px circles).
- **Next:** UX-05 (slot 42). Then BL-20 can build (its fill reads `var(--spot)`).

## Addendum 111: UX-05 (v3.587, PR #163, stacked on #161–#162, 2026-11-16)
- **What:** `.day-<ink>` rules (`--spot`, `--on-spot`, `--spot-deep`); `applyDayInk(dayId, program)` sets one `day-*` on body, called once in `renderWorkout`; `--day-hue` = `var(--spot-<ink>)`; `getDayPlateClass` wraps `dayInk`; `.p-*` read `--spot-*`; purple/orange/teal discs gone. `--plate-*` untouched (snapshot in test-day-ink.js).
- **Watch:** no CSS comment may contain a literal `<body>` (test-launch.js finds the body by its first occurrence).
- **Next:** UX-13 (slot 43) in sequence; BL-20 (slot 56) is now buildable on this stack.

## Addendum 112: UX-13 (v3.588, PR #164, 2026-11-17)
- **What:** `.food-figs` (four `.food-fig` cells: `#valCal/#lblCal`, Pro, Carb, Fat) replace the four macro bars; `updateBars` writes text only. `.quick-add-btn` standard 44 px buttons in one horizontally scrolling row. `renderFoodLog` rows: `.fl-text` holds `.fl-name` + `.fl-macro` (cal · protein · carbs · fat).
- **New:** `test-tap-counts.js` (UX-06a and UX-17 extend it).
- **Next:** UX-12 (slot 44, History as plate blocks); BL-20 is buildable too.

## Addendum 113: UX-12 (v3.589, PR #165, 2026-11-17)
- **What:** `inkForDate(workoutCorpus, exCorpus, date)` (pure); `_historyHeatmapDayInk` filled in `renderHistoryHeatmap`; trained cells render `.plate-block.p-<ink>`. Text tokens `--block-on-red/-yellow/-green` (dark: #0C0C0D / on-ink; light: white).
- **Lesson:** `--spot-*` are also text colours (`--day-hue`: Up next target, title gradient), so don't darken them for a fill; add a per-use text token instead. Re-run the full contrast pass (scratch script) for any ink change.
- **Open for owner:** UX-12's two-line session rows (duration; top lifts) not built.
- **Next:** BL-20 (per-muscle ledger), then UX-06a.

## Addendum 114: BL-20 (v3.590, PR #166, 2026-11-17)
- **What:** `LEDGER_MUSCLES`, `EXERCISE_MUSCLES` (45 exercises), `LEDGER_FLOOR`/`LEDGER_PLENTY`, `computeWeeklyMuscleSets`, `renderMuscleLedgerHtml`, appended in `renderVolumeTrend` after the group rows.
- **For BL-31:** read `computeWeeklyMuscleSets` for per-muscle weekly sets. For UX-10: move `renderMuscleLedgerHtml`, don't redraw it.
- **Screenshots of Progress need the harness clock** (`page.clock.setFixedTime(FROZEN_NOW)`), or the fixture's week is empty and Weekly Volume hides.
- **Next:** UX-06a (the cover) in sequence; BL-31 is buildable.

## Addendum 115: UX-18 (v3.591, PR #168, 2026-11-17)
- **What:** the prototype's launch in index.html, all rules scoped to `.launch`; script opens with `is-open` (minMs 900 / 250 reduced, removal 750 / 220, cap 4 s).
- **Rendering launch frames:** block the service worker (`serviceWorkers:'block'`): in a fresh context its first-install reload skips the launch as a repeat. Pause the clock (`clock.install` + `pauseAt`) and step `getAnimations()` by `currentTime`.
- **Next:** UX-06a (the cover), then UX-06b; BL-31 is buildable.

## Addendum 116: HOTFIX v3.592 (PR #169, 2026-11-17)
- **What broke:** v3.591 shipped an unescaped apostrophe in a single-quoted WHATS_NEW string; the main inline script failed to parse, so the live app showed an empty Today and no programs (owner's screenshots).
- **Why it got out:** the suite catches it, but the line was edited after check.sh passed and committed without a re-run.
- **Rule:** run `bash check.sh` as the LAST step before every commit, after every edit, however small (wording included). Prefer "it's"-free wording or escape with \' in single-quoted strings.

## Addendum 117: UX-06a, the Today cover (v3.593, PR #171, 2026-11-17)
- **What:** `#upNext` left the workout card and became `<section class="cover">`, the first child of `#todayView`: the day headline, the lift and "Set n of N", the prescription with BL-10's effort words (read from the row's `.ex-rir` label), BIZ-05's first-set hint, the cover numeral (weight and ×reps; reps alone without a weight field; the target reps on a first-ever lift), Log and adjust (16 px apart), the fields behind adjust (`expand-wrap`, IDs kept), the lift's chips (drawn from the real strip as `.cover-chip`, a tap forwards to the real `.set-chip`), the resting-region caution and swap, the set-to-set note, and the week/phase line at the foot.
- **Logging:** `logUpNext` now goes through `commitSet` (the chips' path, with Undo). The progress ring is gone; `#upNextProgress` keeps the spoken count.
- **Tokens:** `--cover`, `--on-cover`, `--cover-figure`, `--cover-action` and `--on-cover-action` are declared on `.cover` (two suites require exactly one bare `body` rule). A yellow day reads `--yellow-cover*`, which `:root` sets to the deep ink and the light token block sets to the spot field. Where `--on-spot` fails 4.5:1 (dark red, light yellow and green), the text takes `--block-on-*`.
- **Unverified:** on device. Wet-thumb spacing and the 150 px numeral were checked only in Chromium at 402 × 874 (Log top y = 471).
- **Flags (not fixed):**
  - On a 904 px foldable, the cover sits in the right pane below the exercise details.
  - Rest days still hide the cover; the spec's white/off field is open.
  - The light `--on-green` (#0C0C0D on #187A33, 3.6:1) is used on other green fills (the done check, the buttons at `.spot-green` sites). That's for the contrast pass, not this item.
  - The duplicate `'3.592'` WHATS_NEW key is still there; it's harmless.

## Addendum 118: Quiet Today cover setting (v3.594, PR #172, 2026-11-17)
- **Owner request, in chat:** "make sure there's a button in the settings to change the color, in case all the red is too much for some people."
- **Where:** Settings > During a workout > Today cover. The choices are Day colour (the default) and Quiet. The setting is `#prefCoverStyle`, reparented by `wireSettings`.
- **How:**
  - The choice is stored per profile in `window.storage` under `cover-style`.
  - `loadCoverStylePref` runs at boot, before Today renders. `saveCoverStyle` applies the choice and saves it.
  - The body class `cover-quiet` re-points the cover tokens: `--cover` becomes `--surface-1`, the text uses `--text`, and the numeral stays `--spot`. The day stripe is an inset box-shadow, so the layout doesn't move.
- **Tests:** three cases in `test-today-cover.js` cover contrast for every ink and theme, the real load/save/apply, and the Settings placement plus the boot call.

## Addendum 119: UX-06b, the day picker in a sheet (v3.595, PR #173, 2026-11-17)
- **What:** `.tabs-header` and `#tabs` moved out of `.today-session-pane` into `#daySheet`, a `sub-modal-overlay` beside the other sheets. It's in `SCROLL_LOCK_OVERLAYS` and `OVERLAY_CLOSERS`, so the scroll lock, focus trap and Escape all apply.
- **The opener:** the cover's headline is `button#upNextDayBtn`, with the text in `span#upNextDay`.
- **How a choice closes the sheet:** `chooseDayFromSheet` listens on `#tabs` for click and for Enter/Space. It runs after the tab's own `onclick`, which has already re-rendered the rail. So it tests `e.target.closest('.tab')` on the detached tab, not `'#tabs .tab'`.
- **Reorder mode:** tapping a day keeps the sheet open; closing the sheet ends reorder mode.
- **Rest days:** the cover now shows on rest days (`.is-rest`: the white/off field, "Rest day", the headline) so the picker is always reachable. This fills in the spec's rest-day field that 06a left open.
- **Not done (flag):** the workout card's hero still repeats the day title under the cover. Removing it isn't in 06b's spec; it's a candidate for UX-07/UX-09 or an owner call.

## Addendum 120: UX-07, the plate stack (v3.596, PR #174, 2026-11-17)
- **What:** `platesPerSide(weight, eq)` is a greedy fill per side after the bar. It works in hundredths so 2.5 and 1.25 plates add exactly, and it returns `{plates, remainder}` with the remainder per side.
- **Caption:** `plateCaption` gives "45 · 10 · 2.5 each side", or "About …", or "Just the bar".
- **Drawing:** `barStackSvg` follows today.html's 362×80 bar, with plates heaviest against the collar and squeezed to fit the sleeve. `PLATE_INKS` holds the lb and kg plate codes; change plates are steel.
- **Where:** `renderCoverBar` (called from `renderCoverNumeral`, so it follows adjust) fills `#upNextBar`, under the Log row. It shows for barbell lifts at or above the bar weight only.
- **Fixtures:** suites that drive `renderUpNext` now need `renderCoverBar` (real in `test-today-cover`, stubbed elsewhere).
- **Process note:** when scanning `check.sh` output, grep for `FAIL:` as well. A suite that throws while loading prints no "N failed" line.

## Addendum 121: UX-08, rest takes over the cover (v3.597, PR #175, 2026-11-17)
- **What:** `syncCoverRest` toggles `.cover.is-resting` and fills `#coverRest`: the time, "of m:ss", +30 s (`adjustRestTimer(30)`) and Skip (the timer's Close).
- **Steppers:** `renderCoverSteppers`, `stepCoverField` (weight steps by `setSheetWeightStep`) and `setCoverRepsLeft` (RPE = 10 − RIR) write the cover's own fields, which Log reads.
- **How it follows the timer:** a MutationObserver (`watchRestForCover`) watches `#restTimerTime` text, `#restTimer` class and the cover's `hidden`. So `startRestTimer` and the suites that extract it are untouched.
- **Look:** the field is `--spot-deep` with white text. `.cover-drain` is a 10 px band of `--spot`, `scaleX(left/total)`, `transition: transform 1s linear`; inline `none` under Reduce Motion. In Quiet mode the rest field is the card surface.
- **Unverified:** on device.
- **Flag:** the floating rest pill still shows while the cover rests.

## Addendum 122: UX-09a, the finish sheet (v3.598, PR #176, 2026-11-17)
- **What:** at the completing click, `renderWorkout` calls `openFinishSheet(await finishSheetModel(list, selectedLogDate, activeProgram))` instead of the "Session complete!" `triggerCelebration`.
- **The model:**
  - totals from the rows, with minutes from `sessionShareStats`' MIN;
  - the best set from `reconstructAllPRs` (today's weight record first) and the earlier record for that lift;
  - Next time from `nextTimeSuggestion`. It runs `buildPastSessions(log, null)` (new optional argument; today included), then `analyzeProgressionSignal` and `computeSuggestedSet`, and falls back to today's first set ("hold"), as the placeholders do.
- **Inputs:** `renderWorkout` stores `{ex, log, category}` per exercise on `#exerciseList._finishInputs`.
- **Behaviour:** Share goes through `shareCelebrationCard(model.share, 'finishShare')` and is hidden on clinical programs. The sheet is in `SCROLL_LOCK_OVERLAYS` and `OVERLAY_CLOSERS`, and closing returns focus to `#upNextDayBtn`.
- **Harness:** new `finish-{dark,light}-402` states.
- **Next:** 09b, the flood (clip-path from Log, 700 ms; a cut under Reduce Motion; never replays) and `triggerCelebration` once per PR.

## Addendum 124: UX-19, the spot inks at their targets (v3.600, PR #179, 2026-11-17)
- **What:** the five spot inks (red, yellow, green, white, off) are literal target hexes in both themes. `--plate-*` is unchanged.
- **Text inks:** `--block-on-red` is white in dark. The light `--block-on-yellow` and `--block-on-green` are #0C0C0D. The dark red cover override is gone.
- **Quiet:** a new token, `--quiet-figure-yellow` (spot in dark, deep in light), is used by `body.cover-quiet.day-yellow .cover`.
- **Built from:** the owner merged #178 (the Today coherence audit) and answered "all as recommended", as relayed by the planning session and verified on Branch-1. UX-20 is next.

## Addendum 125: UX-20, Today's chrome on the cover (v3.601, PR #180, 2026-11-17)
- **The class:** `syncTodayChrome` sets `body.today-cover` when Today is the view, the cover is shown, the app isn't in gym mode and it's single column (`isOpenPosture()` false).
- **What moves:** the five nodes in `TODAY_CHROME_MOVES` move into `#coverDateSlot`, `#coverIconSlot` and `#coverStreakSlot`, and go back after a marker comment (`el._home`).
- **When it runs:** from `switchView`, and from a MutationObserver on the cover's `hidden` and the body's class. It also re-runs on the posture media query changing.
- **CSS:** under `body.today-cover`, the `.wrap` top padding is 0, the header collapses, and `#viewTitle` is sr-only. The eyebrow, sub and brand are hidden, and so is `#todayFab` (with !important, to beat its inline style).
- **On the cover:** the controls are flat in `--on-cover`. `.status-scrim` takes the field (spot; yellow-cover; Quiet surface).
- **Layout:** the program line (`#upNextWhere`: the program label, week and phase, plus the streak) leads the cover. `#upNextBar` sits above `.cover-log`.
- **Settings:** the "You" section is first.
- **Unverified:** on device (the safe-area paint).

## Addendum 126: UX-21, the unfolded cover (v3.602, PR #181, 2026-11-17)
- **What:** `syncTodayChrome` prepends `#upNext` to `.today-session-pane` when `isOpenPosture()` is true. It moves it back after its `_home` marker otherwise.
- **Look:** `.today-session-pane > .cover` is a padded, rounded block.
- **Phone:** unchanged.
- **Unverified:** on a real foldable.

## Addendum 127: UX-22, one figure face (v3.603, PR #182, 2026-11-17)
- **Fonts:** five selectors moved from Mono to Geist with tabular figures. Gym chips keep Mono (`body.gym-mode .set-chip`).
- **Numeral:** `renderCoverNumeral` toggles `.is-m` (4–5 characters, 120 px) and `.is-s` (6 or more, 100 px). `.cover-numeral` is `nowrap`.
- **Finish sheet:** Done is focused with `focusVisible:false`, and the head Done uses `var(--text)`.

## Addendum 128: UX-23, "Then" (v3.604, PR #183, 2026-11-17)
- **Flat list:** every rule is scoped to `body:not(.gym-mode)` and sits in one block after `.gym-enter-icon`. `body.has-cover` is toggled by `syncTodayChrome` whenever `#upNext` isn't hidden, in either layout, and hides `.workout-hero` and shows `.then-title`.
- **Head line:** `#sessionCalTotal` now lives inside `.duration-row`. The " · " separators come from CSS (`:not(:empty) ~ :not(:empty)::before`), so no strings changed.
- **Rows:** a grid outside gym mode (checkbox, thumb, name over sets, delete, chevron).
- **Chips:** the cover's grammar. Done chips get a `.set-chip-check` span from `renderSetChips`, hidden in gym mode. A "same" trend mark is hidden outside gym mode.
- **Now marker:** `renderUpNext` sets `.is-now` on the cover's block (or its superset member). The 4 px `::after` rule sits at left -12px; unfolded, `.today-session-pane` has margin-left -12px with padding-left 12px so its scroll box doesn't clip it.
- **Test note:** jsdom drops computed shorthands that hold `var()`, and computes no pseudo-elements. `test-today-then.js` has a small `cascade()` helper that reads the winning CSSOM declaration.
- **Left for UX-24:** Add custom exercise, Adapt and `#weekShareBtn` (not named in UX-24's spec).

## Addendum 129: UX-24, the open exercise and the extras (v3.605, PR #184, 2026-11-17)
- **CSS:** one block, scoped `body:not(.gym-mode)`, straight after the UX-23 block. It covers the open block (no blue gradient), `.ex-logger` (flat), the actions as text buttons, the dashed Add set, the extras as ruled rows with an `.extra-icon` SVG in the markup, the notes with a 2 px left rule, `#onboardingCard` as a plain list, and the sticky header on `--ground`.
- **Sticky header:** `syncStickyDayTitle()` prints "Set n of N · Lift" from `#upNextLabel`/`#upNextLift`. The day name falls back from `#stickyDayTitle.dataset.day`, which `renderWorkout` writes. `renderUpNext` calls it on every path.
- **Observer:** `setupStickyDayHeaderObserver` watches `#upNext` and `#dayTitle`, and `stickyDayAnchor()` picks whichever leads. The click handler scrolls to that same anchor.
- **Fixtures:** any test that loads the real `renderUpNext` must also load `syncStickyDayTitle`.
- **Pause, confirmed by the owner in the builder session (2026-11-17, "Yes"):** stop after UX-30, slot 50l. Don't start MKT-16 until the owner resumes on Sunday 2026-11-22 at 5:00 AM ET. Only upkeep on the open Today stack until then, and the last PR in the stack must say it's the last one.

## Addendum 130: UX-25, a rest day is one quiet field (v3.606, PR #185, 2026-11-22)
- **Resumed:** the batch picked up on Sunday 2026-11-22, as planned. Pacing is about four PRs a run, relayed from the owner's session.
- **Rest day:** `renderWorkout`'s rest branch writes the note and `#restDoneCheckbox` into `#coverRestDay`, a new slot under `#upNextTarget`. `renderUpNext`'s rest path blanks the generic line when that slot has a note. `renderWorkout` clears the slot and toggles `#workoutCard.is-rest-day` on every render.
- **CSS:** the `#todayView #workoutCard.is-rest-day …{display:none}` rules need the `#todayView` id to beat UX-23's `body:not(.gym-mode) #workoutCard …` rules.
- **Watch out:** a test that runs the rest branch on its own must define `restSlot`, as `test-up-next.js` does.
- **Flagged:** the date bar's "Today" label is near-invisible on a white rest-day cover.

## Addendum 131: UX-26, the day sheet as plate blocks (v3.607, PR #186, 2026-11-22)
- **CSS:** under `.day-sheet .tab` only, after `.day-sheet .tabs`. The ink/label pairs match the History calendar (`#historyHeatmapGrid .plate-block.p-*`). The selected ring is `0 0 0 2px var(--surface-1), 0 0 0 4.5px var(--text)`.
- **Stack:** #186 sits on #185; merge oldest first.
- **UX-27 is needs-owner:** its `today-priorities-open` key counts as "a new stored key" under §4a. Recommended: allow it.

## Addendum 132: UX-28, Training Style and Keep In Mind leave Today (v3.608, PR #187, 2026-11-22)
- **Training Style:** `wireSettings` runs `move('programCard', 'settingsProgramSlot')`. The Settings section "Program" sits after "You". In the static markup the card is still on Today until startup (`test-today-session-first.js` reads it there).
- **Keep In Mind:** `#tipsCard` is a static child of `#analysisView`, last in the Insights group (before the body-health header).
- **Harness:** `STORE_STEPS.program` clicks `#settingsCog` first.
- **Stack now:** #185 ← #186 ← #187, merge in order. UX-27 is needs-owner.

## Addendum 133: UX-29, the rest pill steps aside (v3.609, PR #188, 2026-11-22)
- **Observer:** the `watchCoverInView` IIFE (just before `watchRestForCover`) toggles `body.cover-in-view` at an intersection ratio of 0.25 or more. A display:none cover (other tabs, gym mode) reports not intersecting.
- **CSS:** the flat pill rules are scoped to `body:not(.gym-mode)`, after `.rest-timer.urgent .rest-timer-ring-progress`.
- **Harness:** rest states wait with `state: 'attached'`.
- **Run of 2026-11-22:** stopped after four PRs (#185–#188), per the relayed pacing. Next is UX-30, the last of the Today batch: its PR must say it is the last. Then MKT-16 (slot 51) onward. UX-27 waits on the owner (stored key).

## Addendum 134: UX-27, Today's Priorities as one line (v3.610, PR #189, 2026-11-22)
- **Owner:** allowed the `today-priorities-open` key ("Allow it").
- **Markup:** `#todayInsightsCard` sits after `.today-session-pane` and keeps `.card` (gym's hide rule). It holds the `#prioritiesSummary` button, `#prioritiesSummaryText` and the `#prioritiesWrap` expand-wrap around the hint and `#todayInsightsList`.
- **Logic:** `renderTodayInsights` writes the summary and opens the section from storage. Any row in `SAFETY_PRIORITIES` forces it open and leads the summary. `togglePriorities` is wired once at load.
- **Next:** UX-30, the last of the Today batch; its PR must say so.

## Addendum 135: UX-30, moments not confetti (v3.611, PR #190, 2026-11-22). The Today batch is complete.
- **Moment:** `.celebrate-banner` is a strip above the tab bar in the day's ink (`--spot`, `--spot-ink`; the red, green and yellow days use the block-on inks). In gym mode it sits at `bottom: calc(108px + …)`.
- **Removed:** `spawnConfetti`, `CONFETTI_COLORS` and `.confetti-piece`.
- **`bestLabel(type)`:** shared by the PR branch (`bestLabel('weight')`) and `openFinishSheet`.
- **Harness:** the fixture fires the 8-week streak milestone on load, so every state shows the moment. Expect every state to change when the moment's look changes.
- **Next:** the Today batch (UX-19 to UX-30) is fully built; #189 and #190 await merge. The plan continues from MKT-16 (slot 51).

## Addendum 136: follow-ups UX-31 to UX-35 (owner, 2026-11-22)
- **Request:** the owner asked for the five flags to be made "based on your recommendations". They are in the backlog as UX-31 to UX-35, built as stacked PRs from #191.
- **UX-31 (v3.612, #191):** `.cover .log-date-label-wrap` gets `color:inherit`.
- **UX-32 (v3.613, #192):** `#settingsProgramSlot .program-select-wrap::after{display:none}`; the select is full width in ink. Note: jsdom wipes a computed `background-image` when a lower-specificity `background:var()` shorthand also matches, so read the winning rule instead.
- **UX-33 (v3.614, #193):** `body:not(.gym-mode) .rest-timer .rt-add, .rt-close` are in `--text`, 44 pt.
- **UX-34 (v3.615, #194):** `.ex-details` summary, `.ex-icon` and `.ex-video-link` are in the ink outside gym mode.
- **UX-35 (v3.616, #195):** `TIP_GOAL_PHRASES` + `applyTipGoal`; `__GOAL_PROTEIN__`, `__GOAL_SLEEP__`, `__GOAL_STEPS__` in Strength & Size's tips. All five follow-ups are built.

## Addendum 137: MKT-16, the session bib card (v3.617, PR #196, 2026-11-22)
- **What:** `drawStoryCard` hands a session card with `bib` data to `drawBibCard`: ink ground, tilted white bib, event band, "No. N" (`trainingDayNumber`: distinct set dates in the whole corpus up to the day), the loaded bar on barbell days, the lead lift (`bibLeadLift`) with its next-time note, tear-off tabs. `finishSheetModel` builds `share.bib`.
- **Shared change:** `wrapCanvasText(…, fromTop, maxLines)`; the last kept line ends in ….
- **Evidence:** real-browser renders on five inks (scratch script, not the harness, which has no share-card state). The first render put the note over the tabs; fixed and pinned by a tear-line test.
- **Next:** MKT-17 reuses `trainingDayNumber`.

## Addendum 138: MKT-18, the photo bib (v3.618, PR #197, 2026-11-22). MKT-17 needs the owner.
- **What:** `wireFinishPhoto(share)` (called by `openFinishSheet`) shows `#finishPhoto` with a bib; tap → `#finishPhotoInput` (image/*); `pinBibOnPhoto` → `loadPickedImage` → `buildShareCardBlob({...share, photo})`; `drawBibCard` draws the photo cover-fit and the bib at 70% about (540, 1100); the URL is revoked in `finally`. `shareCelebrationCard` takes a ready `cardData.blob`. `waitForShareCardFont(ms)` is the font wait, shared.
- **Two taps:** the picker's change event isn't user activation on iOS, so the button becomes "Share the photo". Unverified on an iPhone.
- **MKT-17:** `needs-owner` for its new key `number-last-celebrated`; recommendation: allow it.
- **Next:** MKT-17 if allowed; otherwise the next ready slot after 53.

## Addendum 139: MKT-17, "Your number" (v3.619, PR #198, 2026-11-22)
- **What:** `finishSheetModel` returns `number`, `milestone` (`numberMilestoneOn`: reached on dateKey itself) and `dateKey` for every program; `#finishNumber` shows "No. N · your Nth training day on the log". The completion site runs `checkNumberMilestone(finishModel)`: once per milestone (`number-last-celebrated`, owner-allowed), today only, not clinical, not with readiness's no-rest flag (`noRestWarningActive`). It marks the line ("Milestone · …") and sets `share.bib.milestone`, which `drawBibCard` stamps (red, beside the lead lift; name and sets shrink to clear it).
- **Deviation:** no banner (it would cover the open sheet's Share and Done); spec refresh 3 already put the moment on the sheet.
- **Fixture fix:** test-bib-card's stub `measureText` regex had lost its `\d` inside a template string, so MKT-16's shrink checks measured nothing; now `\\d`. test-bib-photo already had it right.
- **Next:** the roadmap after slot 53.

## Addendum 140: BL-31, weekly ±1 set per muscle (v3.620, PR #199, 2026-11-22)
- **What:** `muscleWeekVerdict` → `computeMuscleSetAdjust(corpus, windowStart, prev, program, why)` → `applyMuscleSetAdjust(exercises, adj, program, why)`, called once in `renderWorkout` right after `applyAccumulation` (non-deload branch), via `loadMuscleSetAdjust(mesoWeek, program)`, which keeps `muscle-volume-adj` = {weekOf, block, adj, why} (owner-allowed). Reason line: `.ex-adjust-note` under the row name.
- **Beyond the spec (from code review):** block windows from `program-cycle-start`, not calendar weeks; block-tagged map; overrides' rep ranges; strength last set RPE 9; all-miss = fall; `entriesForExercise` filter; reason from the stored verdict.
- **Flagged:** the day header's duration suffix counts only accumulation sets.
- **Unverified:** a real week boundary in the live app; iPhone.

## Addendum 141: UX-10, Progress leads with the answer (v3.621, PR #200, 2026-11-22)
- **What:** `#progressLead` (first in `#analysisView`, a section, not a card) filled by `renderProgressLead` (in `renderAnalysis`'s Promise.all): `progressLeadLifts` (top 4 compound lifts by sessions), `progressLeadSeries` (one positive e1RM per date), `progressLeadHome` (newest entry: ink and program), `progressLeadNextLine` (nextTimeSuggestion). BL-20's ledger renders here now, not in Weekly Volume.
- **Shared chart:** `e1rmChartSvg(series, ink)` — the exercise sheet uses it too (UX-14 should). `.e1rm-chart.ink-*` sets `--e1rm-line`; `--chart-yellow` token (deep step in light).
- **Unverified:** iPhone; kg rendering.

## Addendum 142: UX-14, the unfolded pane's loaded bar (v3.622, PR #201, 2026-11-22)
- **What:** `#exerciseDetailBar` (in `#exerciseDetailCard`) filled by `renderExerciseDetailBar()` — from `renderExerciseDetail`, every exit of `renderUpNext`, and `renderCoverBar` — at `nextSetLoadFor(exIdx)` (cover's stepped weight on its own row; else chip → placeholder → previous set; null if ticked or all logged). `plateStackInner(load, eq)` is the one builder for cover and pane. The chart is UX-10's `e1rmChartSvg` via `buildExerciseHistoryHtml`.
- **Fixtures:** any suite running the real `renderUpNext` or `renderCoverBar` needs a `renderExerciseDetailBar` stub (six got one).
- **Flagged:** rest-day switch leaves the old pane (pre-existing); finish card's own stack caption.

## Addendum 143: UX-11, the weekly recap sheet (v3.623, PR #202, 2026-11-22)
- **What:** `VIEW_RENDERERS.today` → `maybeShowWeeklyRecap()` (in-flight guard, `recapMayOpen` checked before and after the build, session-cached empty week) → `weeklyRecapModel(lastMonday)` (`computeWeekStats`, `weekShareTrainingStats`, `weekStripStates`, PRs, phase) → `openRecapSheet`. `#recapSheet` uses the finish sheet's frame. `weekly-recap-seen` = this Monday (owner-allowed); `getWeeklyRecapInsight` returns null once set. `weekShareCardData` is the week card for both "Save this week" and the sheet.
- **Harness:** every state seeds `weekly-recap-seen` = TODAY_KEY except `recap-*-402`. A future Today-ish state that wants the sheet needs `recap: true`.
- **Flagged:** workout keys carry no program (strip may mark another program's days); Priorities render race.
- **Next:** BIZ-02 (slot 63).

## Addendum 144: BIZ-02, one name asked once (v3.624, PR #203, 2026-11-22)
- **What:** `loadProfile` fills `userProfile.name` from the active user-list entry only when the read succeeded and found no saved profile (a brand-new profile), then `saveProfile` once. Saved profiles (cleared name, migrated "Me") and failed reads are untouched.
- **Owner:** OK'd that a named profile's setup card lives in Settings (positionProfileCard reads the name).
- **Next:** BIZ-01 (slot 64), the three-question quick start.

## Addendum 145: BIZ-02 fix (v3.625, PR #204, 2026-11-23)
- **Bug:** `window.storage.get` throws `'not found'` for a missing key (buildNamespacedStorage); v3.624 treated any throw as "not fresh", so the name fill never ran in the app. Its test stub returned null and hid it.
- **Fix:** `loadProfile` reads `'not found'` as a fresh profile; the fill also needs `profileJustCreated()` (createNewUser sets `sessionStorage[trainingLog_new-profile] = newId` before its reload), so upgraded/migrated profiles that never saved the form aren't renamed.
- **Lesson:** tests that touch storage should use the real `buildNamespacedStorage` (stub only its gen/quota hooks), not a `get` that returns null.

## Addendum 146: BIZ-01, the quick start (v3.626, PR #205, 2026-11-23)
- **What:** `maybeStartQuickStart` (end of boot) → `showQuickStart` in `#userPickerOverlay` (`quick-start-mode`) → three steps (`quickStartSteps`) → `finishQuickStart` (saveProfile, saveDaysPerWeekPref, `quickStartProgram` → saveActiveProgram, reload). Skip/finish clear the session marker. Routing table in PR #205.
- **Flagged:** renderProgramRec still recommends Bodybuilding to a 3-day gain profile (recommendProgram ignores days).
- **Next:** BIZ-04 (slot 65).

## Addendum 147: BIZ-04 (v3.627, PR #206, 2026-11-23)
- `BACKUP_NUDGE_FIRST` 10 → 3; repeat and copy unchanged. Test on the real `buildNamespacedStorage`.
- **Next:** BIZ-10 (slot 66), the Add to Home Screen hint.

## Addendum 148: BIZ-10 (v3.628, PR #207, 2026-11-23)
- `getInstallHintInsight`, `runningInstalled` and `isAppleTouchDevice`: the row shows in Safari on iPhone/iPad after the first set. Hide → `install-hint-dismissed`, with Undo.
- Owner: iOS only, and the copy says to export, add, then import (Home Screen storage is separate). Revisit with the native apps.
- The harness runs desktop Chromium, so the row doesn't show there; to see it, shoot with an iPhone user agent.
- **Flagged:** the year recap and early deload rows still leak their button text into the Priorities summary line.
- **Next:** BIZ-07 (slot 67).

## Addendum 149: BIZ-07 (v3.629, PR #208, 2026-11-23)
- The head gains a meta description and og:* tags; the manifest description is the business.md §1 promise; the README has install steps and the privacy facts.
- `test-metadata-truth.js` ties every static copy of the name to `APP_NAME`, and fails if index.html gains an outside host the README doesn't name. A new API therefore needs a README line.
- **Next:** the next ready item in the roadmap sequence after slot 67.

## Addendum 150: BIZ-17 (v3.630, PR #210, 2026-11-23)
- `#userPickerPromise`: the promise line under "Who's training?", shown by `showUserPicker` only with an empty user list (aria-describedby while shown). The test pins it equal to the meta description.
- **Next:** BL-22 (slot 69), export workouts as CSV.

## Addendum 151: BL-22 (v3.631, PR #212, 2026-11-23)
- `buildWorkoutCsv(corpus, unit, distUnit)` and `csvField`, plus the `#exportCsvBtn` handler. `parseExKey` also returns `programLabel` and `dayName`.
- The CSV starts with a byte-order mark, text cells are guarded against formulas, and counts are written only as numbers.
- **Flagged:**
  - a key whose program day is gone is left out of the CSV (the same as History);
  - the JSON export button's label can stick after a double tap;
  - in the store-backup frame, the streak card covers Settings.
- **Next:** BIZ-09 (slot 70), the first-month summary in Diagnostics.

## Addendum 152: BIZ-09 (v3.632, PR #214, 2026-11-23)
- `describeFirstMonth(days, lastBackup, today)` and `checkFirstMonth()`, which add a "First month" row in App Health Check, under Backup. A window still open says "so far".
- Counted from the `workout-time:<date>` keys (live sets only), by the owner's choice.
- **Next:** BIZ-19 (slot 71), "Training since".

## Addendum 153: BIZ-19 (v3.633, PR #215, 2026-11-23)
- `entryHasLoggedSet` (shared with `trainingDayNumber`), `isRealDateKey`, `earliestTrainingDate`, and `renderTrainingSince`, which fills `#trainingSinceSlot` when Settings opens.
- Seven suites were re-pinned, each by one line: they extract the helper or stub the render.
- **For BIZ-20:** the date comes through `readExCorpus`, so keys from a deleted program day are skipped.
- **Next:** check `planning/roadmap.md` after slot 71.

## Addendum 154: BL-50 (v3.634, PR #218, 2026-11-23)
- `clinicalAiStyle()` (next to `callClaudeChat`). The style rides the Cross-Metric Insights context header, and `generateCrossMetricInsights` reads it from there.
- On a clinical style, Insights may only say MAINTAIN or DELOAD, and a PUSH reply is shown as Maintain. The coach chat gets the style plus a care-team rule on its program line.
- `test-ai-clinical-context.snapshot.json` holds v3.633's strength prompt. **Regenerate it only for a deliberate change to the strength prompt.**
- **Flagged:**
  - the supplement prompt has no style;
  - the low-data hint's `/cal/` matches "Medically".
- **Next:** roadmap slot 73, BIZ-26 (the barcode library loads with an integrity hash).

## Addendum 155: BIZ-26 (v3.635, PR #219, 2026-11-23)
- `ZXING_SRI` (sha384) plus `crossorigin`, on both pinned ZXing URLs (`umd/zxing-browser.min.js`).
- **A version bump needs a new hash.** The command is in the comment above `ZXING_SRI`.
- **Flagged:**
  - after a failed load, `zxingLoadPromise` stays rejected until a restart;
  - a hash mismatch shows the "check your connection" message.
- **Next:** check `planning/roadmap.md` after slot 73.

## Addendum 156: BL-28 (v3.636, PR #220, 2026-11-23)
- Added: `saved-meals`; `saveLogAsMeal`, `addSavedMealToLog` (it re-adds through `relogFoodEntry`, with a double-tap guard and Undo), `deleteSavedMeal` and `buildSavedMealBtn`. The Meals group leads My Foods, and `#saveMealBtn` sits under the log.
- **BL-52 is held by the owner until about 2026-12-01.** BL-37 and BL-38 wait with it.
- **Next:** the first ready item after slot 77 that doesn't depend on BL-52. BL-29 (Strong/Hevy import) is slot 77.

## Addendum 157: BL-29 (v3.637, PR #221, 2026-11-23, morning run item 1)
- The `imported:<slug>` archive. The pieces:
  - parsing: `parseCsvText` and `parseWorkoutExport`;
  - name matching: `matchImportName`, `refreshImportNameIndex` and `importEquipmentFits`;
  - the import itself: `planWorkoutImport` and `applyWorkoutImport`;
  - reading back: `readImportedCorpus` and `readExCorpusWithImported`;
  - the Settings controls: `renderImportReview` and `refreshImportedControls`.
- **Only** `reconstructAllPRs`, `collectLiftE1RMs` and `renderExerciseProgress` read the archive. Imported PR events carry `imported: true`.
- **Unverified:** the real Strong and Hevy file formats.

## Addendum 158: BL-21 (v3.638, PR #222, on #221, morning run item 2)
- `hrvBaselineFrom`, `hrvRecentFrom` and the `HRV_*` constants. computeReadiness flags `hrv`.
- **Flagged:** the importer aliases rmssd and sdnn to one series.
- BL-32 (make today easier) is now unblocked, since it comes after BL-21.

## Addendum 159: MKT-07 (v3.639, PR #223, on #222, morning run item 3)
- Added:
  - `prGainDetail`, used by the PR banner and its share card;
  - `progressCardData` and `progressShareCards`, plus a delegated click handler for `[data-progress-share]`;
  - `drawStoryCard` now draws `card.spark`.
- **Flagged:** the slot-scoped `saveExSet` PR check versus the pooled PR timeline.

## Addendum 160: BL-34 (v3.640, PR #224, on #223; morning run item 4), and MKT-05 skipped
- `rpeAdjustedE1RM`, and `recentBestE1RM(past, {plain})`. `buildPastSessions` gains `topSetRpe`, and `rpeCtx` gains `stepE1rm`.
- **MKT-05 is needs-owner.** Its criteria and the summit note disagree on where it shows.
- **Stack order:** #221 → #222 → #223 → #224, each merged from the one below. #221 received review fixes that were merged down.

## Addendum 161: BL-32 (v3.641, PR #225, on #224; morning run item 5)
- Added: `EASIER_DAY_KEY` (`easier-day`, which holds today's date), `EASIER_DAY_RPE` 8, `easierDayToday()` and `rpeTargetForDay(rpeCtx, inDeload)`. `buildProgressBadge` and `computeSuggestedSet` read `rpeTargetForDay`.
- The button shows only on `caution` in RPE mode. Undo shows whenever the day is chosen. The handlers re-render with `renderWorkout()`.
- **Flagged:** on a cold reload, the badge's reason text can lack the readiness flags until the readiness card has rendered once.
- **Stack order:** #221 → #222 → #223 → #224 → #225.

## Addendum 162: BL-58 (v3.642, PR #227)
- 7 `exerciseInfo` entries with `technique:true`. The flag is read in `analyzeProgressionSignal` (above the increase and stall rules), in `buildProgressBadge` and `computeSuggestedSet` (the one-session path and the RPE target, via `techniqueWork`), in `suggestRepProgression`, and in `renderExerciseProgress`'s `readyToProgress`.
- Six cycling orphans are removed from `exerciseInfo` and `EXERCISE_MOVE`, along with `EXERCISE_MOVE`'s duplicates. 85 move keys are added.
- **Flagged:** `exerciseInfo` itself lists three cycling names twice.
- **Note:** slot 22a was skipped by earlier runs while it was ready. Check sequence parsing for letter-suffixed slots.

## Addendum 163: UX-36 (v3.643, PR #228)
- `.ex-now-meta` ("On the cover") is in renderWorkout's row header and is hidden by default. Outside gym mode, `.is-now` hides its direct `.set-chips`, `.ex-sets` and `.ex-adjust-note`, and shows the meta.
- The list's `.set-chip-trend.is-up` is `--text-2`. With `body.has-cover`, `#mesocyclePhaseTag` is hidden by CSS only, because `renderUpNext` reads its text.
- **Flagged (pre-existing):** the list's is-next chip draws a down arrow in #fff, invisible in light theme.
- **Next:** UX-37 (slot 50n).

## Addendum 164: UX-37 (v3.644, PR #229)
- `.app-banner` is flat (`--surface`, `--rule`), and `.app-banner-urgent::before` is a 4 px red bar. The rail's buttons are under `.app-banner-rail .app-banner-btn*`, with an ink primary and a focus ring. The base `.app-banner-btn` is unchanged, because other sheets use it.
- New harness states: `banner-update-*-402` and `banner-urgent-*-402`.
- **Next:** MKT-05, the block-complete recap variant (slot 80).

## Addendum 165: MKT-05 (v3.645, PR #230)
- `blockRecap(cycleStart, weekStartKey, end, plannedPerWeek)` returns null unless the 5th, 10th, ... counted block (`activity-dates`, 2+ dates) ends in that Mon–Sun week. Added `blockShareCardData` (kind `block`) and `blockGainShown`. `weeklyRecapModel` returns `block` and the title "Block complete", and `openRecapSheet` renders the block totals and gains.
- **Flagged (pre-existing):** `getMesocycleWeek` floors the days since the cycle start (DST).

## Addendum 166: MKT-21 (v3.646, PR #236)
- `APP_SLOGAN` (after `APP_NAME`) and `renderAppFooter()`, which `init` calls. In the unfolded posture the slogan is hidden.
- **Next:** MKT-22 (Year in Lifting ends on `APP_SLOGAN`), then MKT-23.
- **Test note:** strip comments line by line, not with a `/* */` regex. `accept="image/*"` breaks the regex.

## Addendum 167: MKT-22 (v3.647, PR #242)
- `yearRecapCards` ends on `{headline:"THAT'S YOUR YEAR.", detail: APP_SLOGAN, kind:'year-end'}` with no stats. `renderYearRecapHistory` has a `rowText` that handles a card without stats.
- **Next:** MKT-23 ("Step up a plate!", bib A + Today T1).

## Addendum 168: MKT-23 (v3.648, PR #243)
- `STEP_UP_CHEER` and `isStepUp` sit beside `computeSuggestedSet`. `renderWorkout` hoists `firstBasis` and `suggestedFirst`, and stamps `data-step-up` on the block or superset member. `renderUpNext` fills `#upNextCheer`. The bib model's `lead.stepUp` is drawn by `drawBibCard`.
- **Next:** UX-51, BL-78, BL-79, then UX-17a–c, then UX-38 onward.

## Addendum 169: UX-51 (v3.649, PR #244)
- `.app-footer` color `var(--text-3)`.
- **Next:** BL-78 (the block week on the bib), then BL-79, then UX-17a–c.

## Addendum 170: BL-78 (v3.650, PR #245)
- `share.bib.week` is `cycleWeekOf(week)` and `weeks` is `DELOAD_CYCLE_WEEKS`. The band reads `WK n/5`, has a 22 px floor, and a cut shortens the name, not the week.
- **Flagged:** `finishSheetModel` uses today's mesocycle week even for a backdated `dateKey`.
- **Next:** BL-79 (drop set), then UX-17a–c.

## Addendum 171: BL-79 (v3.651, PR #246)
- The engine:
  - `computeSuggestedSet` has a `drop` branch: `isDrop` keeps it out of the RPE short-circuit. It sits after `snap`, before the deload branch.
  - `loadStepFor(name)` is the one loadable step; `setSheetWeightStep` reads it.
  - `dropSetEligible(ex, program, inDeload)` sits beside `targetRirLabel`. `renderWorkout` and the add-set path render `.set-drop-btn` only where it holds.
- The sheet:
  - It holds `#setSheetDrops` lines, managed by `setSheetAddDrop`, `refreshSetSheetDropBtn`, `setSheetExercise`, `dropSetCue` and `suggestDropWeight`.
  - `DROP_SET_MAX = 2`.
  - `saveSetSheet` → `commitSet`, then `writeDropsToRow`: the values go into the row's `.drop-set-row` inputs, with one `change` each.
- The row: `wireSetRow`'s `save` wrapper records `setRow._saving`. Drop saves chain on it, so the parent's and the drops' read-modify-writes never interleave.
- The chips: `renderSetChips` adds `.set-chip-drop` (the `.set-drop-btn` mask) and the aria suffix. `renderCoverChips` copies the glyph.
- **Flagged:**
  - custom exercises lose Drop set (no category means no RIR label, per the spec);
  - `+ Add set` rows have no `.set-row-owner` (old);
  - Undo of a commit doesn't remove drops saved in the same Save;
  - the light-theme selected RPE pill is white on light (old).
- **Next:** UX-17a–c (80s–80u), then the tab audit UX-38 onward.

## Addendum 172: UX-17a (v3.652, PR #247)
- The CSS: `body:not(.gym-mode) #exerciseList .exercise-block.open > .warmup-chips` shows the chips on Today. The ink comes from Today's set-chip rules, with overrides for the done outline and the 1.5 px ready border. `.warmup-editing` shows the strip.
- The JS: `renderWarmupChips`'s chip handler offers `showUndoToast('Logged warm-up …')` on a tick. The gym dock's Log button only calls `warm.click()`.
- **Flagged:** Undo after a re-render looks in the old block (old); Edit and Skip are link blue.
- **Next:** UX-17b (Gym mode goes; the harness drops the `gym-*` states).

## Addendum 173: UX-17b (v3.653, PR #249)
- **Gone:** `#gymEnterBtn`, `#gymDock` and `#gymOffer`, plus the whole GYM MODE script block:
  - the state, prefs, clock, persist and restore;
  - `refreshGymDock` and `openFirstIncompleteExercise`;
  - `refreshGymLogBtn`, `pendingWarmupChip` and the dock's Log handler;
  - finishing, enter, exit, the offer and wiring.
- **Their call sites are trimmed:**
  - `toggleExerciseBlockFromHeader`, renderWorkout's completion, `refreshGymDock` and the save path's offer;
  - `switchView` (the offer hide), `syncTodayChrome` (the gym-mode check) and `recapMayOpen`;
  - init (`loadGymPrefs` and `restoreGymMode`) and `wireGymMode`.
- **`sessionShareStats`:** MIN comes from `getWorkoutTimeWindow` only.
- **`?view=gym`:** `launchViewFromUrl` maps it to `today`; there's no flag.
- **The harness:** the gym states are gone, and store frame 2 is `store-cover`.
- **Next:** UX-17c. It removes the gym CSS, including the `#gymEnterBtn` selectors and the `.exercise-block.open` literal, and makes the CLAUDE.md `--rim` note edit.

## Addendum 174: UX-17c (v3.654, PR #251)
- **The removal:** every gym rule, keyframes, `@media` block and the `--gym-panel-gradient` token went, through a brace-aware transform. The transform also dropped each removed rule's own comments.
- **`:root body`:** the 116 `body:not(.gym-mode)` scopes are now `:root body`, which has the same specificity (0,1,1). **Don't simplify them to `body`:** that loses cascades, as `test-rest-cover.js`'s strength ring shows. The comment at the flat-ground token block explains this.
- **Orange:** the warm-up chip orange literals now use `--plate-orange-rgb`.
- **CLAUDE.md:** the `--rim` note was trimmed, as the owner approved.
- **Proof:** a computed-style diff of every element against base came out at 0, and the harness shows only the version stamp.
- **Flagged:**
  - `tday-firstrun` times out on Branch-1 too;
  - `--float-panel-fill` is unused;
  - historical comments still mention Gym mode.
- **Next:** UX-65 (80u1), then UX-62 (80v).

## Addendum 175: UX-65 (v3.655, PR #252)
- `warmupSetsEnabled` starts true. `loadWarmupSetsPref` turns it off only for a stored `'0'`.
- **Flagged:** the caption in `tools/design/flow/render.js` still says off by default.
- **Next:** UX-62 (80v), the warm-up line on the cover. It re-adds the `pendingWarmupChip` rule as a pure helper.

## Addendum 176: UX-62 (v3.656, PR #253)
- **The cover:** `#coverWarmup` sits above `.cover-log`. `renderCoverWarmup` (called from `renderUpNext`) uses the pure helper `pendingWarmupChip` (back). Done clicks the chip; Skip calls `strip._skipAll`.
- **C+:** `card._warm` makes `renderCoverBar` draw the step, with the caption "Warm-up n of m · 45 lb bar".
- **The fallback:**
  - `chooseRampBasis(…, coverLb)` takes the typed weight last.
  - `coverWarmupBasis` is an in-memory `Map` keyed by program, day, date, place and name.
  - `renderWorkout` stamps `data-ramp-from` (`none` or `cover`). The `#upNextWeight` change handler re-renders only for those, keeping the cover's fields.
- **The owner's inbox (2026-11-25):** store frame 2 (`store-cover`) is approved.
- **Next:** UX-63 (80w), supersets on the cover; then UX-64 (80x).

## Addendum 177: UX-63 (v3.657, PR #254)
- **The cover:** `#upNextThen` (`.cover-then`) sits after `#upNextTarget`. `supersetThenLine(list, row)` finds the other lift's next unlogged row in the pair block and reads that row's chip value (renderSetChips' "Set N" fallback counts as no value). `setCoverThen` writes it, or hides it on the rest-day and session-complete exits.
- **The rest:** `wireSetsBlock(row, exIdx, ex, fallbackEntry, pairLead)`. renderWorkout passes `topPiece.ex` for the pair's second lift. It uses pairLead's rest when that is longer, and only when the first lift logged a set at the same set number.
- **The harness:** `--today tday-superset-{dark,light}-402` (`supersetNext`, ticked as the flow render's `tickBefore` does).
- **Flagged (pre-existing):** `findNextSetRow` reads only a pair's first checkbox, so ticking the second lift done early leaves its sets on the cover.
- **Next:** UX-64 (80x), the drop set offered on the cover after the last working set.

## Addendum 178: UX-64 (v3.658, PR #255)
- **The offer:** `coverDropOffer` (in memory, `{key, exIdx, setIdx, name, weight, seconds, label, sheet}`), `coverDropKey()` (program|day|date), `isCoverDropRow`, `renderCoverDrop`, `endCoverDrop(start)`, `noteSetForCoverDrop(block, setRow, ex, rest)`, `holdRestForDrop`, `logCoverDrop`, `checkCoverDropStillValid` (on a MutationObserver over `#exerciseList`).
- **In the save path:** `wireSetRow`'s `saveNow` works out `restTarget`/`restLabel` (UX-63's pair rule) **before** any await, calls `noteSetForCoverDrop`, and later holds that rest. `startRestTimer` ends any offer.
- **The markup:** `#coverDrop` sits between `#upNextBar` and `#coverWarmup`; the CSS hides the warm-up line while it shows (`.cover-drop:not([hidden]) ~ .cover-warmup`).
- **Log drop** opens the set's sheet with drop 1 filled in and watches the sheet's `hidden` to start the held rest.
- **The harness:** `--today tday-dropoffer-{dark,light}-402` (`dropOffer`, logging on the cover until the offer shows).
- **Flagged:** on the fixture, Lateral Raise's cover suggestion climbs +5 lb a set (same on base).
- **Next:** the first ready item after slot 80x in the roadmap's unified sequence.

## Addendum 179: UX-38 (v3.659, PR #256), the first tab-audit item
- `.water-btn` is the standard secondary control (`--surface-2`, a 1px `--rule`, `--r-control`, `--text`, `min-height:44px`); `#barWater{background:var(--text)}` replaces the inline cyan.
- `test-water-contrast.js` resolves each theme's tokens from the real `:root` rules, as UX-01's test does. Reuse it for the rest of the tab audit's contrast criteria.
- TOOL-02 marked done (PR #237); UX-64 marked done.
- **Next:** UX-39 (80b), "Show N more" folds as a quiet ruled row.

## Addendum 180: UX-39 (v3.660, PR #257)
- `.show-more-btn` is a ruled row: `background:none; border:0; border-top:1px solid var(--rule); border-radius:0; min-height:44px; color:var(--text-2)`, `:active{opacity:0.6}`, chevron `::after{color:var(--text-3)}` (still drawn in `currentColor`, which `test-glyphs.js` pins).
- `test-show-more-row.js` clicks the three real folds (tips handler, `appendItemsCollapsible`, `renderCollapsibleList`).
- **Flagged:** no `aria-expanded`/`aria-controls` on any fold (pre-existing).
- **Next:** UX-40 (80c), in-card list rows ruled, not tiles.

## Addendum 181: UX-40 (v3.661, PR #258)
- List rows are scoped as `.swipe-item:not(.set-row):not(.warmup-set-row)`: radius 0, no gap; `> .swipe-content` is `--surface-1` (opaque, equal to a card's `--glass-fill`); `> .swipe-content > :first-child` takes the `--rule`. `.swipe-item + .expand-wrap + .show-more-btn` drops its own top line.
- `test-ruled-rows.js` has `winning(el, prop, theme)`: a real-CSSOM cascade (specificity, then order; light adds the light-scheme `@media` rules). Reuse it where jsdom can't resolve `var()`.
- **Flagged:** care/coach/supplement rows keep a 14px inset; the other lists don't (a design call for the owner).
- **Next:** UX-41 (80d), chevrons, links and "Done" in the ink.

## Addendum 182: UX-41 (v3.662, PR #260)
- `.ex-chevron` defaults to `--text-3`; its Priorities, Settings and `#exerciseList` overrides went (Settings' chevrons are one step lighter, intended). `.ex-video-link` is `--text` 14px; `.sub-modal-close` and `.settings-panel-close` are `--text` (the finish and day sheet overrides went); the cites and the coach key link are `--text`, underlined; the current masterclass note is `--text-2` at 600.
- **Flagged (still blue, outside UX-41's list):** `.set-sheet-cancel`, `.back-btn`, `.ex-swap-icon`, the supplement links, the Settings notify row.
- **Next:** UX-42 (80e), selected chips in the ink.

## Addendum 183: BL-80 (v3.663, PR #262), and BL-83 confirmed
- `findNextSetRow`'s `ticked` reads the row's own lift's box (`.exercise input[type=checkbox][data-idx=exIdx]`). `commitSet` remembers that box; Undo unticks it only if the commit's auto-tick made it (`checkAllSetsCompleteAndAutoCheck` sets `cb._autoTicked`; the commit clears a stale mark), skips a detached row, and calls `closeFinishSheet()`.
- **Flagged (pre-existing):** "+ Add set" or Clear on an auto-ticked lift still leaves it ticked, so the cover skips the new or cleared set; Undo doesn't restore drops saved from the set sheet.
- **BL-83 is ready:** the owner confirmed it in the builder session (2026-11-25), and the between-session rule stays as documented.
- **Order:** the build sequence is now batch 1 (BL-81, BL-82, BL-83), then batch 2 (80c5–80c14), then UX-42. UX-41 was built before batch 1 by mistake (it is independent).
- **Next:** BL-81 (80c2), "Session complete" tells the truth, and the cover offers Finish session.

## Addendum 184: BL-81 (v3.664, PR #263)
- `showFinishSheet()` (before `openFinishSheet`) builds the model and opens the sheet; the completing tick (`const finishModel = await showFinishSheet();`) and `logUpNext` (no next set, something logged) both call it. It is the only caller of `openFinishSheet(`.
- `renderUpNext`: `#upNextTarget` reads "All N" only when `n.done === n.total`; `can-finish` on the card and "Finish session" on `#upNextLog` when `!n.row && n.done > 0`; the rest-day branch clears both. CSS: `.cover.is-done.can-finish .cover-log` shows the row, `.cover-adjust` hidden.
- **Live:** #262 (v3.663) merged, but its Pages deploy failed (GitHub 500, run 45650814711); the next deploy carries it.
- **Next:** BL-82 (80c3), the PR moment once per lift per session.

## Addendum 185: BL-82 (v3.665, PR #264)
- The save path's PR branch runs only on a real set; it sets `setRow.dataset.pr = '1'` (chips and the cover chip draw a `.set-chip-pr` tag, 11px) and calls `triggerCelebration` only when backdating, once per `exKey|date` (`prCelebrated`). A set with no reps loses `data-pr` synchronously at the start of the save; a non-PR re-save loses it too.
- `triggerCelebration` holds calls while `#undoToast` or `#finishSheet` is active (`triggerCelebration.held`, retried every 600 ms; queued ones 3 s apart). Note: the list lives on the global binding, so a test spy that reassigns `triggerCelebration` holds it.
- **Flagged:** the PR tag isn't rebuilt after a re-render.
- **Next:** BL-83 (80c4), no invented RPE (stored-data change, owner-confirmed).

## Addendum 186: BL-83 (v3.666, PR #265, stacked on #264)
- `fillSetLogger`: the RPE tile's value is always `''`; its placeholder is `numericPlaceholder(src) || prevSrc.value` (last session's RPE first, else the set just logged). `readSetLogger` reads values only, so nothing invented is stored; `renderCoverSteppers` leaves the Reps-left pills unselected.
- `recommendNextSet`: `easyEnough = rpe != null && rpe <= 8`; at the top with no RPE it returns `same` with why "Add how hard it felt to let the weight go up" (cover `#upNextWhy`, the open logger's why, the chip's label, the set sheet's subtitle). An entered RPE ≤ 8 raises every time (no session cap).
- Unchanged: `analyzeProgressionSignal` (two no-RPE sessions at the top still increase), branch 4, the clinical gate. No migration; stored RPEs stay.
- **Next:** batch 2, 80c5 UX-66 (a cover chip opens the set sheet; only Log commits).

## Addendum 187: UX-66 (v3.667, PR #266)
- `#upNextChips` click: finds the row and the real list chip by `data-ex-idx`/`data-set-idx` and calls `openSetSheet(row, realChip)` for any chip state; it no longer forwards `real.click()`. The list's delegated chip listener (one-tap log on a ready chip) is unchanged.
- **Live:** #264 and #265 merged; the #265 Pages run deployed both (the #264 run was cancelled as superseded). Live sw.js serves 3.666.
- **Next:** 80c6 UX-68 (the drop offer on accessories only; its held rest releases after 20 s and survives a reload).

## Addendum 188: UX-68 (v3.668, PR #267)
- `noteSetForCoverDrop` offers only when `targetRirLabel(ex, activeProgram, false) === RIR_TARGETS.isolation`. The offer carries `setAt` and a `timer` (`COVER_DROP_RELEASE_MS`, 20 s) that ends it with `endCoverDrop(true, true)`, which starts the rest counted from `setAt`.
- `startRestTimer(seconds, label, startedAt)`: the optional third argument counts the rest from an earlier moment.
- `persistRestTimer` stores `{held, seconds, label, heldAt}` in `rest-timer-state` while an offer holds the rest (and no timer runs); `restoreRestTimer` starts it from `heldAt`, or drops it if already over. `endCoverDrop(false)` re-persists, so an offer ended without a rest leaves nothing behind.
- **Live:** v3.667 (UX-66) merged and live.
- **Next:** 80c7 in the roadmap's batch 2.

## Addendum 189: UX-70 (v3.669, PR #268)
- `renderCoverNumeral`: with no reps (`isTarget`), shows `#upNextTargetLabel` ("Target", over the numeral), reads the range with an en dash, prefixes the numeral's aria-label "Target: ", and sets `#upNextLog` to "Enter weight" / "Enter reps" / "Log set". Only while the cover has a next set (`!is-done && card._row`), so Finish session and the rest day keep their labels.
- `logUpNext` with no reps focuses the weight tile when it is shown and empty, else reps.
- `renderCoverSteppers` shows "–" for an empty field; `stepCoverField` starts an empty weight at the bar (barbell) or one loadable step on +, and ignores −.
- **Live:** v3.668 (UX-68) merged and live.
- **Flagged:** the harness `tday-firstrun` state times out on Branch-1 as well; run `--today` with `--only` (the other 32 states) until it's looked at.
- **Next:** 80c8 in the roadmap's batch 2.

## Addendum 190: UX-71 (v3.670, PR #269)
- `coverSetUnit(target)` (getSetFieldUnit of the prescription span, 'reps' without one) and `coverTimedValue(target)` (the first number after the ×, or of the whole: "3×45-60s" → 45, "20 min" → 20), beside `fillSetLogger`.
- `fillSetLogger` fills an empty reps tile from the prescription on a sec/min row and labels the tile Sec / Min / Reps; `renderCoverNumeral` reads that label ("s" for sec) and sets Log to "Log 45 s" / "Log 20 min" ("Enter time" when empty). `renderUpNext` writes "4 × 45 s" / "20 min", "reps" only on rep work.
- Any test that extracts `fillSetLogger` or `renderUpNext` must also extract `getSetFieldUnit`, `coverSetUnit`, `coverTimedValue`.
- **Live:** v3.669 (UX-70) merged and live.
- **Flagged:** the rest steppers on a timed row (Reps label, Reps left pills); chips "×45s".
- **Next:** 80c9 in the roadmap's batch 2.

## Addendum 191: UX-72 (v3.671, PR #270)
- `isBodyweightLoadable(name)` (a name regex, beside `isDumbbellExercise`). `renderUpNext` sets `card._bw` when the next row has a weight field and the lift is one; it relabels the weight tile "Added weight". `renderCoverNumeral` reads `card._bw` ("BW ×11", "BW +25 ×8", aria "Bodyweight plus 25 lb for 8 reps"), never asks for a weight on it; `renderCoverSteppers` labels the stepper "Added weight" and reads "BW" / "+25 lb"; `logUpNext` focuses reps.
- AMRAP: "4 sets · as many reps as you can"; a bare "AMRAP" numeral has no unit.
- Tests that extract `renderUpNext` must also extract `isBodyweightLoadable`.
- **Live:** v3.670 (UX-71) merged and live.
- **Flagged:** chips read "0×11" on bodyweight lifts.
- **Next:** 80c10 in the roadmap's batch 2.

## Addendum 192: BL-84 (v3.672, PR #271)
- `saveNow` reads `wasReal = setRow._realSet` and sets `_realSet` (reps, and weight where shown) before anything is awaited; the rest starts only on not-real → real. Real → not-real (Clear, Undo) closes the rest if `restTimerFromRow === setRow` (set after `startRestTimer` in saveNow; `startRestTimer` resets it to null).
- `commitSet` toast: "Logged" / "Updated" / "Cleared <lift> set N".
- `renderWorkout` stamps `#exerciseList` `data-workout` = program|day|date. `renderUpNext` keys the cover `data-workout|exIdx:setIdx` and keeps typed tiles while the key is unchanged; the done and rest-day branches delete the key.
- **Live:** v3.671 (UX-72) merged and live.
- **Next:** 80c11 in the roadmap's batch 2.

## Addendum 193: BL-85 (v3.673, PR #272)
- `computeSuggestedSet`'s drop branch: `raw = parent × 0.75` (drop 2: 0.80), floored to `roundTo` (5 lb / 2.5 kg), then `snapToLoadable(…, 'down')`. `scale()` is still used by the deload branch.
- `sessionShareStats` and `finishSheetModel` count lifts as distinct `data-ex-idx` among rows with reps (`finishSheetModel` no longer builds a `blocks` list).
- **Live:** v3.672 (BL-84) merged and live.
- **Next:** 80c12 in the roadmap's batch 2.

## Addendum 194: UX-73 (v3.674, PR #273)
- `.then-title` reads "Rest of session". `logUpNext` calls `setCoverAdjust(false)` after a commit. A `@media (max-width: 359px)` rule sets `.cover-w` 112 / `.is-m` 88 / `.is-s` 74 px and `.cover-x` 44 px.
- Tests that extract `logUpNext` need `setCoverAdjust` too.
- **Live:** v3.673 (BL-85) merged and live.
- **Next:** 80c13 in the roadmap's batch 2.

## Addendum 195: UX-67 (v3.675, PR #274)
- `.cover:not([hidden])` is a flex column, `min-height: calc(100svh - 64px - safe-area)`; `.cover > *{flex:none}`; `.cover-log` has `order:2; margin-top:auto`; chips, fields and caution `order:1`; resting: `#coverRest` `display:contents`, `.cover-rest-actions` `order:3`, `.cover-rest-btn` 56 px. Below 700 px tall the chips and caution take `order:3`.
- Keep `.cover-log` a single rule (test-today-cover reads it as one).
- **Live:** v3.674 (UX-73) merged and live.
- **Not fixed:** at 320 × 568 the rest state's buttons fall below the fold (the steppers' height).
- **Next:** 80c14 in the roadmap's batch 2.

## Addendum 196: UX-69 (v3.676, PR #275)
- `renderCoverDrop` stamps `#coverDrop` `data-lift` / `data-weight` and calls `renderUpNext` when the line shows or goes. `renderUpNext` (training branch, after the numeral) toggles `.is-drop-offer` while the line shows and puts the offer's lift, "Drop set" and the drop weight on the cover; CSS hides the Log row and the next lift's lines.
- `tools/visual/harness.js`: the drop-offer driver stops once `coverDropOffer` is set.
- **Live:** v3.675 (UX-67) merged and live.
- **Owner (2026-11-26): "focus on minor details instead of the big stuff for now."** Pick small items next.

## Addendum 197: the owner's minor list (v3.677–v3.681, PRs #276–#280, stacked on #275)
- v3.677 #276: timed rest stepper (Seconds / Minutes, 5 s steps, no Reps left). v3.678 #277: rows marked data-bw, chips BW×11 / BW+25×8. v3.679 #278: a seconds target chip reads "45 s". v3.680 #279: Cancel, Back, swap icon, supplement links, Settings notify row in the ink. v3.681 #280: in the drop-offer state the drop line is the band.
- **Flagged:** the Undo toast floats over the cover's band.
- **Next:** back to the roadmap (80c15 BL-86, then UX-42…), unless the owner names more minor items.

## Addendum 198: UX-42 and UX-43 (v3.682 PR #281, v3.683 PR #282, stacked on #280)
- v3.682 (UX-42): selected chips, the calendar's selected day and the program select's focus are ink (`--text` on `--surface-1`), not blue. Food category buttons carry `aria-pressed`. Test: `test-selected-chips.js`.
- v3.683 (UX-43): the tokens `--positive` / `--warning` / `--negative` alias the plate colours. State notes (goal feedback, progress badges, program / cycle / care banners, cautions, supplement streak) are flat `--surface-2` with a 4 px state bar on the left and `--text` ink, with no glow. Backdating's date bar uses the same recipe. Test: `test-state-notes.js`.
- **Next:** 80g UX-44 (trend charts drawn as ink lines with no fill).
- v3.684 (UX-44, PR #283, on #282): `trendLineSvg(pts, opts)` draws every trend chart (ink `.trend-line`, `.trend-dot` on the last point, `.trend-target` in `--text-3`). `.trend-labels` use Geist in `--text-2`. **Fixture rule:** any test extracting `renderDayValueTrend`, `renderSparkline`, `renderCardioTrend` or `renderRpeTrend` needs `trendLineSvg`.
- **Next:** 80h UX-45 (Geist Mono leaves the UI except the build stamp).
- v3.685 (UX-45, PR #284): Geist Mono is used only by `.app-footer`; `test-mono-retired.js` pins that. Any new figure rule should use `--font-sans` with `tabular-nums`.
- **Flagged:** in `--today` full-page shots, the fixed "Pull to refresh" pill and tab bar can land at different scroll points between runs (dark tday diff of 8%, with identical content).
- **Next:** 80h1 UX-52.
- v3.686 (UX-52, PR #285, on #284): off Today the header's three buttons are bare 44px icons in `--text`. The cog is at `right:-10px`, search at 34px and coach at 78px, all `top:-2px`; `.eyebrow-row` clears 126px. `#viewTitle` is the display face at 44px. Don't add `box-shadow` to those buttons: the no-glow suites forbid it.
- **Next:** 80i UX-46 (Food's lower half in the world's ink).
- v3.687 (UX-53, PR #286, on #285): `.save-btn` is the ink rectangle (`--r-control`, 52px, no shadow). One shared block makes `.reorder-btn, .switch-profile-btn, .custom-toggle, .photo-log-btn, .settings-jump, .finish-share` the secondary control. **Flagged:** `--cta-glow` has no users.
- **Correction:** after UX-52 the order is 80h2 UX-53, then 80i UX-46. **Next:** 80i UX-46 (Food's lower half). Its criterion 1 sweep will hit global rules (`.card`, `.notice`, the fields' `--glass-fill` / `--rim`), not only Food's. Note that `--glass-fill` is `var(--surface-1)` in the current theme. Decide the scope with the owner if the sweep reaches beyond Food.
- v3.688 (UX-46, PR #287, on #286): Food's quick picks are ruled rows, the date bar is flat (arrows `--surface-2`, Today button `--r-control`; `.cover .log-date-today-btn` now states its pill), and the Log/Add buttons are `--r-control`. `test-food-lower.js`'s `LEFT_TO` lists the shared rules left to UX-50 (cards, and notices, which were added to UX-50 by the owner) and UX-54 (fields). Remove each entry when its item lands.
- **Next:** 80j UX-47 (Progress below the lead).
- v3.689 (UX-47, PR #288, on #287): `.w-*` and `.delta-*` are --text-2. Volume bars are ink, with `.is-under` from renderVolumeTrend. The jump-rail chip is outlined --rule. `.perf-*` (the UX-10 lead) still carries colour.
- **Next:** 80k UX-48 (History's PR timeline).
- v3.690 (UX-48, PR #289): `.pr-stat` is --text 600. `.pr-type-tag` is a plain --text-2 label. `--rest-dot` (per theme) colours `.calendar-cell-dot.mark-rest`. UX-46, 47, 52 and 53 are merged and marked done.
- **Flagged:** `.calendar-cell-dot.mark-trained` (the date picker) is still green with a glow.
- **Next:** 80l UX-49 (Care and Learn in the world's ink).
- v3.691 (UX-49, PR #290): the pain slider is a flat track with an ink thumb. Its fill exists in Firefox only (`::-moz-range-progress`); an iPhone fill would need a wrapper and a JS width. `.care-type-tag` is one plain rule. `.masterclass-close-btn` joins the secondary block.
- **Next:** 80m UX-50 (cards become ruled sections; notices are included, owner 2026-11-29). Remove `.card` and the notice rule from `LEFT_TO` in `test-food-lower.js` when it lands.
- v3.692 (UX-50, PR #291): `.card` is a ruled section; `.settings-panel-body .card` restates the panel. Notices are flat `--surface-2`. Swipe rows fill with `--ground` (`--surface-1` inside the Settings sheet). `--rim` is deferred to UX-54.
- **Next:** 80m1 UX-54 (one text field, option A outlined). Then remove the six field rules from `LEFT_TO` in `test-food-lower.js`.
- v3.693 (PR #292, on #291, owner request): the pull-refresh strip is `--ground` with a `--rule` under it and an ink arrow; `test-pull-refresh-ink.js` pins it.
- v3.694 (UX-54, PR #293): one outlined field block (nine classes) plus a field focus rule in the ink. `test-food-lower.js`'s `LEFT_TO` is empty, so Food's sweep is strict. **Flagged:** `--rim` (12 non-field users), the light-blue `--focus-ring-color` (buttons), and the unused `--focus-ring-glow`.
- **Next:** 80m2 UX-55 (the More sheet: ruled rows and bare icons, option B).
- v3.695 (UX-55, PR #294): the More sheet is ruled rows with display-face names; the harness has `tabs-more-<theme>-402`.
- **Next:** 80m3 UX-56 (the coach chat as a bottom sheet, option A).
- v3.696 (UX-56, PR #295): the coach panel is a bottom sheet (z 120, 0.6 backdrop, right column when unfolded). The harness has `tabs-chat-<theme>-402`, a viewport shot. **Note:** `--tabs` full-page shots misplace fixed sheets; use `fullPage:false` for any new sheet state.
- v3.697 (UX-57, PR #296): `syncFocusTrap` focuses the dialog (tabindex -1); Tab goes to its first control. `--focus-ring-color` is the ink. `.exh-stats` shares `.finish-totals`. **Unverified:** VoiceOver on device (the owner checks before merge).
- v3.698 (UX-58, PR #297): the picker is a sheet when switching and a full screen on first run (`.is-first-run`, set by showUserPicker). The harness has `tabs-switch-<theme>-402`.
- **Next:** 80m6 UX-59 (History's month: faint numerals for the rest of the month, option A).
- v3.699 (UX-59, PR #298): History's month draws future days as `.calendar-cell.future` (aria-hidden), sharing the picker's future-day rule.
- **Next:** 80m7 UX-60 (Progress unfolded: the lead in two columns, option A).
- v3.700 (UX-60, PR #299): unfolded, the Progress lead is a two-column grid (in the open-posture block). The harness prints `lead check ok|FAIL` on `tabs-progress-dark-904`.
- **Next:** 80m8 UX-61 (the rest pill and the undo pill as one floating surface; it comes after UX-17b).
- v3.701 (UX-61, PR #300): the rest pill is the rest field with `--rest-ink`; the undo pill is the floating surface; `:has()` rules stack them; `--float-shadow` and `--rest-pill-h` are new tokens. The harness has `tabs-rest-scrolled`, `tabs-undo` and `tabs-undo-scrolled` (with a stack check). **Flagged:** the cover's own rest field on white/off days in light mode is pale with white text.
- **Next:** the unify group (80m*) is done; the roadmap continues at 81 (BL-34 and the BL items below it). Check their statuses: several may already be shipped.
- 2026-11-30: #300 merged. Roadmap 81–85 checked:
  - BL-34 (v3.640) and BL-32 (v3.641) are shipped.
  - BL-27 waits until 21 days after BL-17's merge (#153, 2026-11-16), so not before 2026-12-07.
  - BL-39 and BL-40 need BL-37's relocation helper and BL-38's `LEGACY_SLOT_NAMES`; those wait with BL-52 (held to about 2026-12-01).
  - So 87 UX-15 was next.
- v3.702 (UX-15, the dead-CSS sweep, PR #301):
  - The harness has `--css-coverage` (Chromium's CSS coverage, unioned per mode into `<label>/css-coverage.json`). `tools/visual/css-sweep.js <files>` lists the rules no state used.
  - `test-dead-css-sweep.js` is the static half: every selector's classes and ids have a producer, every token is read, every keyframes is used.
  - Removed: `.notice` and 10 unread legacy tokens (listed in the backlog). Kept: the v2 scale tokens (`--fs-*`, `--dur-*`, `--ease-in-out`/`drawer`), named in the test as the one exception.
  - **Warning:** a new class built from a prefix the scanner doesn't know (e.g. `'x' + name`, with no dash before the `+`) reads as unproduced; name it in a string or widen the prefix scan.
- **Next:** BL-52 when the owner releases it (about 2026-12-01), then BL-37/38, BL-39/40; BL-27 from 2026-12-07.
- 2026-11-30: #301 merged. #303 (planning) added the "Bring your own routine" batch at 72a–72f, ahead of BL-52.
- v3.703 (BL-87, slot 72a, PR #304): `enterProgram(key)` (save, loadDayOrder, loadWeekProgress, renderTabs, renderWorkout) is the create handler's way in; UX-74's builder should call it too. `renderTabs` skips a day id with no `dayDefs` entry. Test: `test-custom-program-create.js`, the first suite to drive `wireCustomProgramUI`.
- **Next:** 72b BL-88 needs the owner's choice 1; 72c BL-89 waits on BL-88; so 72d BL-90 (library names whatever the case) is next ready.
- v3.704 (BL-88, slot 72b, PR #306, owner choice 1 (a), stacked on #304):
  - `customRunsAsWritten(program)` is new; `volumeModifiersApply` reads `programs[key].blocks === true` for custom keys.
  - **SCHEMA_VERSION is 10:** the v10 block writes `blocks:true` on pre-existing custom programs. `makeCustomProgram` writes `blocks:false`.
  - Sandboxes that extract `volumeModifiersApply` or `isDeloadWeek` now need `customRunsAsWritten` (and `programs`, `activeProgram`).
  - Test: `test-custom-program-as-written.js`.
- **Next:** 72c BL-89, the switch: it now has the field to write. Its spec says the owner confirms the stored-data change in the builder session; under (a) the field already exists in storage, so ask once before building.
- v3.705 (BL-89, slot 72c, PR #309 on #306, owner "Go"):
  - `#customProgBlocksRow`/`#customProgBlocksToggle` sit at the top of the custom-program box. `toggleCustomBlocksCard()` runs from `renderProgramSelector` and its `onchange`.
  - `setCustomProgramBlocks(key, on)` writes `blocks` (true or false, never deleted), resets `program-cycle-start` and runs `renderWorkout`.
  - Test: `test-custom-program-blocks-switch.js`.
  - **Flagged:** the manual deload note's "Every 5th week is already a deload".
- **Next:** 72d BL-90 (library names whatever the case).
- v3.706 (BL-90, slot 72d, PR #312 on #309):
  - `matchExerciseNames` is the one library matcher (Care, the coach, the add form; UX-74 should use it).
  - Names compare through `canonicalExerciseName` in `entriesForExercise`, the PR check, History's label and the custom delete.
  - `getCustomExercises` reads names canonicalised.
  - `#customExNameSuggest` and `#customExNameNote` are in the add form.
  - **Sandbox rule:** a suite extracting `entriesForExercise`, `getCustomExercises` or `saveExSet` needs `exerciseInfo`, `let _exNameIndex = null;`, `exerciseNameIndex` and `canonicalExerciseName`.
- **Next:** 72e BL-91 (a blank sets field never silently becomes 3×10).
- v3.707 (BL-91, slot 72e, PR #315 on #312): the add form refuses blank or unparseable sets ("Add sets × reps, for example 3×8-12", focus to the field) and stores a leading `NxM` with ×. Test: `test-custom-exercise-sets.js`.
- **Next:** 72f BL-92 (a custom exercise can be swapped like any other; after BL-90).
- v3.708 (BL-92, slot 72f, PR #318 on #315): `applyExerciseSubs` no longer skips `isCustom` rows; focus rows still are. That ends the bug batch 72a–72f.
- **Next:** 73a BL-52 (held by the owner until about 2026-12-01), then BL-37/38, then the 75a–e features (BL-97, BL-98 and UX-74 need owner choices 2–4).
- 2026-11-30: #306–#318 merged; v3.708 is live. The owner's "Go" released BL-52 a day early. Choices 2–4 were answered "All recommended" (#316).
- v3.709 (BL-52, slot 73a, PR #319):
  - **History keys:** day-count variants and yoga styles have their own history keys (see the backlog's spec refresh).
  - **Sandbox rule:** anything that extracts `exKey`, `subSelectionKey` or `getExerciseLocationIndex` needs `testHelpers.exKeyChunks(src)`, or the three helper functions plus `DAYS_PER_WEEK_PROGRAMS`, `DAYS_PER_WEEK_STYLE_CONTAINERS`, `PROGRAM_DAY_COUNT_VARIANTS`, `daysPerWeekPref` and `activeYogaStyle`.
  - **Warning for BL-37/38:** their relocation helper must read keys through `exKey`/`exKeyForLocation`, not build `ex:` strings. A v-key's slot index is the variant's authored index. Run their migration after v11 (`variantKeysMovePending`).
  - Test: `test-variant-history-keys.js`.
- **Next:** 73b BL-37 (rebuild the low day-count variants), then BL-38.
- v3.710 (BL-37, PR #320):
  - **Changes:** the four variants are rebuilt and Seated Leg Curl is new. Schema v12 runs `migrateLowDayVariantsV12` via `finishLowVariantsMove`, after v11. `heldSchemaStamp()` replaces the per-site stamp expressions.
  - **Sandbox rule:** anything that runs `runMigrations` needs `heldSchemaStamp`.
  - Test: `test-low-day-variants.js`.
- **Next:** BL-38 (Bodybuilding d6 "Upper Detail" plus appends; reuses Seated Leg Curl and the v12 pattern), then BL-39/BL-40.
- 2026-11-30: #320 merged.
- v3.711 (BL-38, PR #322):
  - **Changes:** base Bodybuilding d4-d6. Schema v13 runs `relocateStampedEntries` (BL-37's body, shared). `legacySlotOwners()`, `markLegacyOwners` and `entryOwnerName` add the read-time legacy rule.
  - **Sandbox rule:** anything that extracts `getExLog`, `entriesForExercise`, `buildExerciseHistoryHtml` or `getFallbackPriorEntry` also needs `entryOwnerName`, `markLegacyOwners` and `legacySlotOwners`.
  - **Warning:** `groupCorpusByExercise` groups by key, not by stamp (flagged in the backlog). Raise it with the owner as an item before BL-39/40 change more slots.
- **Next:** BL-39 (append-only accessories; extends `legacySlotOwners` and uses `relocateStampedEntries`), then BL-40.
- 2026-11-30: #322 and #323 (BL-107's plan) merged.
- **Missed in order:** 72f1–72f4 (BIZ-35, BL-99, BL-100, UX-93) sit before BL-52. BIZ-35 arrived with #316 before BL-52 was picked; the other three came with #321 during BL-37. Always re-read the roadmap's 72f* block before picking.
- v3.712 (BIZ-35, PR #324): the promise, reworded in its five places.
- **Next:** 72f2 BL-99, 72f3 BL-100, 72f4 UX-93; then 75-0 BL-107; then BL-39 and BL-40.
- v3.713 (BL-99, PR #325): the Tabata rests 10 s; cardio rows get continuous/conditioning labels (`cardioRestKind`). Sandboxes that extract `restUnitKind` need `cardioRestKind` and `parseSetCount`.
- **Flagged:** `REST_TIER_TIPS` has no tip for the 12 earlier unit labels, and its endurance key matches no label.
- **Next:** 72f3 BL-100, 72f4 UX-93, 75-0 BL-107, then BL-39 and BL-40.
- v3.714 (BL-100, PR #326): `coverTimedValue` reads a leading count before a trailing × as the dose, and fills 1 on an "N rounds" row; `parseSetCount` reads a bare breath count as 1 hold; the tile says Breaths/Rounds. Sabotage-checked. Not tried on an iPhone.
- **Flagged:** prescriptions like "5-8 reps" with no multiplier (10 rows) still fall back to 3 sets.
- **Next:** 72f4 UX-93, 75-0 BL-107, then BL-39 and BL-40.
- 2026-12-01: `test-heatmap-future-days.js` went red when the month rolled (the month view reads `new Date()`; the test only faked `getTodayKey`). #327 freezes the clock in the test; no app change.
- v3.715 (UX-93, PR #328, on #327): `getSetFieldUnit` reads "2min" as minutes; `holdTargetText(target)` gives the hold chip ("20-30 s") and the cover's words ("3 × 20-30 s each side"). Suites that load `renderSetChips` or `renderUpNext` need `holdTargetText`.
- **Flagged:** at 320 px the hold chip's text sits 2-3 px into its padding.
- **Next:** 75-0 BL-107, then BL-39 and BL-40.
- v3.716 (BL-107, PR #329): `readExCorpus` splits each key's log by `entryOwnerName`; other owners get `{foreign: true, exDef: {name, sets: ''}}` rows; `groupCorpusByExercise` treats foreign like imported. Sandboxes that extract `readExCorpus` add `corpusOwnerChunks(src)` (testHelpers).
- **Next:** BL-39 and BL-40 (extend `legacySlotOwners`; their old owners now reach Progress and PRs automatically).
- v3.717 (UX-92, PR #330): `checkScreen()` (Screen row in `runDiagnostics`) and `showCreaseGuide()` (10 s, `.crease-guide`). Suites that build `runDiagnostics` need a `checkScreen` stub.
- **Order slip:** 72g UX-92 was ready after 72f4 but BL-107 (75-0) was built first. The foldables block (72g–72q) comes before BL-96 and BL-39: UX-75, UX-76, UX-77 and UX-84 are ready (TOOL-03 is done, PR #314); UX-83 waits on the owner's UX-92 readout.
- **Next:** 72h UX-75.
- v3.718 (UX-75, PR #331): `--open-gutter-l/-r` on the open-posture `:root`; `--open-col-left/-w` read them. `cssPx` (testHelpers) is the shared CSS length evaluator.
- **Next:** 72i UX-76, 72j UX-77, then 72k UX-78 (after UX-75) and 72l UX-81.
- v3.719 (UX-76, PR #332): `overflow-x:hidden` on the open pane. Harness `--duo` check 3 still FAILs on Food and History because it measures the 2 pt chevron overhang, not scrollability; owner asked whether to add the overhang fix as a follow-up.
- **Next:** 72j UX-77, then 72k UX-78, 72l UX-81.
- v3.720 (UX-77, PR #333): open-posture `.wrap > header .settings-cog/.header-search/.coach-fab/.eyebrow-row`. UX-82 removes these when the rail lands.
- **Next:** 72k UX-78 (milestone banner docks to the right page), 72l UX-81, then 72m UX-82 (rail).
- v3.721 (UX-78, PR #334): open-posture `.celebrate-banner` docks to `--open-col2-*`.
- **Next:** 72l UX-81 (Coach's composer), then 72m UX-82 (rail; removes UX-77's open header rule).
- v3.722 (UX-81, PR #335): `syncCoachViewportHeight` (visualViewport resize, Coach only) sets `--coach-vvh`; the open Coach pane is a flex column. `#coachView`-scoped unboxing of the disclaimer and clip note.
- **Next:** 72m UX-82 (the rail, option A; removes UX-77's open header rule and fixes [HINGE]'s undefined --gutter-l/-r on :root).
- v3.723 (UX-82, PR #336): the open-posture rail. `--rail-w`, `--above-bar` (inset + 12) and `--open-gutter-l` (clears the rail) on the open `:root`; `:root body .wrap` takes the open gutters; header buttons `position:fixed` in the rail; `[HINGE]` reads `--open-gutter-*`. `cssPx` handles `clamp()`.
- **Flagged:** Progress's `.pl-lifts` chip row spans both pages and crosses the crease (harness check 4 on Progress); the chevrons' 2 pt overhang (check 3) awaits the owner.
- **Next:** 72n UX-79 (one row of chrome per page), then 72o UX-80 (Log set on screen unfolded), 72q UX-84.
- Owner 2026-12-01 "Go with your recommendations": UX-97 and UX-98 added (PR #337, planning), slots 72m1-72m2.
- v3.724 (UX-97, PR #338, on #337): `.nutrition-header .ex-chevron` is a 1em square.
- **Next:** 72m2 UX-98 (Progress's lift chips on the left page), then 72n UX-79.
- v3.725 (UX-98, PR #339, on #338): open `.progress-lead > .pl-lifts` is column 1. With UX-97 the Duo harness's checks 1-4 and 6 all pass; check 5 is UX-80's.
- **Next:** 72n UX-79 (one row of chrome per page), then 72o UX-80, 72q UX-84.
- v3.726 (UX-79, PR #340): `body.open-posture` (syncOpenPostureClass, in arrangeLearnForPosture's deferred block). Open-posture rules under `body.open-posture:has(.wrap > .posture-split:not([style*="none"]))` put the header over the left page (`--open-head-h` 96px) and the date stepper on the title row.
- **Next:** 72o UX-80 (Log set on screen unfolded; check 5 now fails in 2 states), then 72q UX-84.
- v3.727 (UX-80, PR #341): open cover `min-height` from `100cqh`; resting `.cover-steppers` order 4 (after the band). The Duo harness now passes checks 1-6 everywhere they apply.
- **Next:** 72q UX-84 (the build stamp ends the right page). 72p UX-83 waits on the owner's UX-92 readout. Then 75a BL-96.
- v3.728 (UX-84, PR #342): `syncAppFooter()` (beside renderAppFooter; called at the end of switchView and on the open-posture query's change) moves `#appFooter` to the end of the showing split tab unfolded, home (marker comment) folded or on Progress. The five `100cqh` pane sums now end `- var(--above-bar) - 12px` (no footer term). Switch sandboxes extract it beside syncTodayChrome.
- **Next:** 72p UX-83 waits on the owner's UX-92 readout; otherwise 75a BL-96.
- v3.729 (BL-96, PR #344): `getExerciseLocationIndex()` now returns a promise (cached; built by `buildExerciseLocationIndex`, which adds your own programs' custom-ex: rows as `c-<slug>` locations). Cleared by saveCustomExercises, createCustomProgram, deleteCustomProgram. Sandboxes that extract it add `locationIndexChunks(src)` and must `await` it.
- **Next:** 75b BL-97 (imported weights seed Day 1; builds on getFallbackPriorEntry).
- v3.730 (BL-97, PR #346): getFallbackPriorEntry's last resort is the imported archive (IMPORTED_PREFIX + importSlug of each alias; name-matched), `sourceProgram: 'imported'`, `src` kept; `programLabelFor(progKey, src)`. Sandboxes extracting the fallback add `importFallbackChunks(src)`.
- **Next:** 75c BL-98 (default sets know compound from single-joint).
- v3.731 (UX-99, PR #348): `syncUndoToastClearance()` (beside showUndoToast) sets `--undo-clear` on body: the lowest slot above the pill's place no visible `#upNext button` crosses; read by `body.cover-in-view .undo-toast`. Harness `--toast` mode (TOAST_SIZES 320/375/402) prints `toast check ok/FAIL`. Sandboxes loading showUndoToast must load syncUndoToastClearance too.
- **Next:** 75a2 UX-100 (unfolded, the rail's header buttons are under the rail again: my v3.726 UX-79 regression).
- v3.732 (UX-100, PR #349): the unfolded header is `z-index:auto` (no stacking context) so the rail buttons (fixed, 31) sit over `.nav-pills` (30). Harness --duo has checks 7 (rail buttons hit) and 8 (touch taps on duo-today). **Device check:** the cog opens Settings unfolded.
- **Next:** 75a3 BL-108 ("Reps left" on the rest screen rates the set just logged).
- v3.733 (BL-108, PR #350): `lastLoggedSetRow` (set in commitSet) and `coverRatedRow(card)`; setCoverRepsLeft rates that row via its .ex-rpe change, re-runs chips, refills the cover if `card._filled` matches. Sandboxes with renderCoverSteppers need coverRatedRow and `let lastLoggedSetRow = null`. **Harness:** `--today`'s tday-firstrun-* time out (first run now has a 3-step quick start after Create); fix the harness's wait.
- **Next:** 75a4 UX-101 (a new program opens on adding exercises).
- v3.734 (UX-101, PR #351): `#coverAddExercises` and `openCustomExerciseForm()`; renderUpNext's empty branch reads "<Day> is empty" for a custom program's non-rest empty day; Create closes Settings, shows Today and opens the form (setTimeout 0, past the focus trap).
- **Next:** 75a5 BL-109 ("8×2min rounds" logs eight 2-minute rounds).
- v3.735 (BL-109, PR #352): getSetFieldUnit reads a time before "rounds" as min/sec (249 prescriptions). test-cover-timed-rows' sweep asserts the count (249): a new "N×T min rounds" moves it.
- **Next:** 75a6 BL-110 (a bodyweight row with no history logs its written reps in one tap).
- v3.736 (BL-110, PR #353, on #352): fillSetLogger fills a no-load row's single written rep count ("4×10", "3×15/side").
- **Next:** 75a7 UX-102 ("Working set" over the numeral while a warm-up is next).
- v3.737 (UX-102, PR #354): renderCoverNumeral labels the numeral "Working set" while card._warm is set.
- **Next:** 75a8 BL-111 (home programs swap to home exercises; HOME_SWAP_POOLS). Section A (75a1-75a7) is done.
- v3.738 (BL-111, PR #355): `homeSwapPool`, `swapOptionsFor`, `HOME_EXERCISE_SUBS`; suggestSubstitute takes `program`. The picker and hasSubs read swapOptionsFor; applyExerciseSubs still reads EXERCISE_SUBS (saved swaps). BL-44's listedSubsFor must start from swapOptionsFor.
- **Next:** 75a9 BL-112 (home body-goal focus rows).
- v3.739 (BL-112, PR #356): `HOME_BODY_GOAL_FOCUS` (keyed by focus label), `savedBodyGoal` (loadProfile/saveProfile) and `focusBodyGoalFor(program)` for renderWorkout's focus call. Home pool extras gained Clamshell and Single-Leg Calf Raise. **Note:** the harness fixture's saved bodyGoal is '', so Bodyweight/Calisthenics shots show no focus rows now.
- **Next:** 75a10 BL-113 (the quick start's home list drops Athletic, Core, Running and Senior).
- v3.740 (BL-113, PR #357): QUICK_START_HOME_PROGRAMS drops athletic, core, running, senior.
- **Next:** 75a11 BL-114 (Calisthenics and Bodyweight say what equipment they need).
- v3.741 (BL-114, PR #358): Calisthenics' and Bodyweight's `short` name their equipment (test-copy-truth +2). **Flagged:** Bodyweight's overview still says "no gym or equipment needed"; BL-119 should fix it with the short.
- **Next:** 75a12 BL-115 (with no RPE entered, the reps hold too).
- v3.742 (BL-115, PR #359): recommendNextSet, short of the top with no RPE, returns the same set ("Same again — add how hard it felt to aim higher"). test-no-invented-rpe's mount takes {name, range, w, r}.
- **Next:** 75a13 BL-117 (the drop's cue states the drop it suggests).
- v3.743 (BL-117, PR #360, on #359): dropSetCue(name, n, from, to) states the real drop to 5%; coverDropOffer gains `from` (in memory).
- **Next:** 75c BL-98 (default sets know compound from single-joint); 75b BL-97 shipped in v3.730.
- v3.744 (BL-98, PR #361): `SINGLE_JOINT_EXERCISES` (22 names) and `defaultSetsFor(name)` beside COMPOUND_CATEGORIES; nothing reads it until UX-74.
- **Next:** 75d UX-74 (the routine builder); check its "ready after" list and the renders in tools/design/byo/renders/ first.
- v3.745 (UX-74, PR #362): `#routineBuilder` overlay; `openRoutineBuilder(from, key)`, `startRoutine`, `updateCustomProgram`, `wireRoutineBuilder`; `createCustomProgram(name, n, days)`; Settings' list is `.rb-routine-row` rows + `#buildRoutineBtn` (the old #customProgCreate form is gone). test-routine-builder exports `boot`/`build4x6` for test-tap-counts. Harness states builder-day-402/904.
- **Next:** 75e BL-93 ("Make it your program?" after a Strong or Hevy import).
- v3.746 (BL-93, PR #363): parsed rows carry `title`; `parsed.noRepRows`; `routineFromExport(parsed)`; `#importRoutineSheet` (showImportRoutineSheet / makeImportedRoutine / wireImportRoutineSheet) after a successful import. `routineDefaultName(base)`.
- **Next:** 75f BL-101 (groups: N exercises in rounds) — the model later items build on.
- v3.747 (BL-101, PR #364): `exerciseGroups`, `ROUND_GROUP_KINDS`, `roundGroupTagText`, `exerciseWorkMinutes`; renderWorkout's nested `assembleGroup` (round groups reuse .superset-pair/.superset-member; tag .superset-tag.round-group-tag); `wireSetsBlock(row, exIdx, ex, fb, pairLead, groupCtx)`. `groupIntoUnits` is self-contained on purpose (suites extract it alone). The cover's Then line is still pair-only (UX-94).
- **Next:** 75g UX-94 (the flow and circuit cover).
- v3.748 (UX-94, PR #365, on #364): `renderCoverRound`, `roundGroupState`, `roundGroupDoneText`, `logCoverRound` (called only for a round group, so the cover suites' sandboxes didn't change); #upNextRounds, #upNextRoundRow/#upNextLogRound; dots inline in renderSetChips; syncCoverRest labels "Rest before round N" from #restTimerPanelTier. assembleGroup writes data-round-rest/-item-rest.
- **Next:** 75h UX-95 (interval groups as a countdown on the cover).
- v3.749 (UX-95, PR #366, on #365): `playCue`, `intervalRun`, `startInterval`/`intervalTick`/`intervalPrimary`/`intervalSkip`/`renderCoverInterval`; an interval group may be size 1; logUpNext hands the primary button to the countdown on an interval block; interval rows rest 0. Unverified: tones with the iOS silent switch.
- **Next:** 75i BL-102 (progression by group kind).
- v3.750 (BL-102, PR #367): `groupProgression`, `GROUP_EXTRA_ROUNDS`; `suggestRepProgression(log, ex, program, groupKind)`; group.ready → .round-group-ready and #upNextWhy.
- v3.751 (BL-103, PR #368, on #367): flow groups on yoga/mobility content (65 blocks); test-rounds-content.js holds the v3.750 snapshot (BEFORE) — BL-104..106 extend it.
- v3.752 (BL-104, PR #369, on #368): circuit groups on Boxing S&C d6, Hyrox d4/d6, Pilates d2/d4, Obesity d5, Diabetes d5 (22 blocks). Flagged: Boxing S&C d6 duration label.
- v3.753 (BL-105, PR #370, on #369): Tabata 8×20s interval group on Jump Rope d5 and 4 variant copies.
- v3.754 (BL-106, PR #371, on #370): rehab sequences on Postpartum d1, Prenatal d5, Senior d2/d6 (11 blocks).
- **v3.755 BL-86 (PR #372, on #371):** quickStartDays, QUICK_START_BEGINNER/NEW_MAX_DAYS, quickStartProgram(experience), PROGRAM_REC_QUIET_DAYS and the card's allow filter, recommendProgram(allow) and lookGoal (savedBodyGoal), #pfExperience. Flag: harness tday-firstrun-* hangs on boot (pre-existing).
- **v3.756 BL-116 (PR #373, on #372):** NEW_LIFTER_GOAL_VOLUME_DAYS and newLifterSkipsGoalVolume gate renderWorkout's applyGoalVolume call. Flag: goalVolumeContextLine doesn't pass the gate yet.
- **v3.757 BL-27 (PR #374, on #373):** NUTRITION_TARGET_OVERRIDE_KEY, nutritionTargetOverride (loadProfile), computeTargets(p, override) + formulaTdee, calorieCheckinOffer, getCalorieCheckinInsight, setNutritionTargetOverride. Flag: no control to return to the formula.
- **v3.758 BL-39 (PR #375, on #374):** SCHEMA_VERSION 14; accessoryAppendsMovePending, finishAccessoryAppendsMove, ACCESSORY_APPENDS_OLD_LAYOUT_V14, MIGRATION_BACKUP_V14_KEY; legacySlotOwners +8 null keys. BL-119's migration becomes v15.
- **v3.759 BL-40 (PR #376, on #375):** SCHEMA_VERSION 15; wallSquatMovePending, finishWallSquatMove, HYPERTENSION_OLD_LAYOUT_V15, MIGRATION_BACKUP_V15_KEY; relocateStampedEntries scope.style. BL-119's migration becomes v16.
- **v3.760 UX-85 (PR #377, on #376):** postureFieldState, capturePostureState, restorePostureState, wirePostureStateKeep (its MQL first in creation order).
- **v3.761 UX-86 (PR #378, on #377):** FOOD_ADD_IDS, arrangeFoodForPosture, #foodAddLabel id, #foodAddPane.
- **v3.762 UX-87 (PR #379, on #378):** html.posture-snap rule (top level); added in wirePostureStateKeep's change handler.
- **v3.763 BL-41 part 1 (PR #380, on #379):** isTopSingleRow, singleRpeFor, topSingleSuggestion, topSingleBadgeHtml, stripTopSingles, signalSessionsFor; recommendNextSet's fifth argument; piece.topSingleAttr. Not covered: assembleSupersetPair, nextTimeSuggestion.
- **v3.764 BL-41 part 2 (PR #381, on #380):** PL_MEET_DATE_KEY, plMeetDate, loadPlMeetDate, togglePlMeetCard, setPlMeetDate, peakPhaseFor, applyPeakVolume; #plMeetRow.
- **v3.765 BL-42 (PR #382, on #381):** OLY_BAND_LIFTS, OLY_BANDS, OLY_WEEK4_SINGLES, olyReferenceMax, olyBandRange, olyBandFor, olyMissesIn, olyMissAdvice, olySessionMisses, olyBadgeHtml; rpeCtx.oly/.band; renderWorkout's shared workoutCorpus().
- **v3.766 BL-44 (PR #383, on #382):** PROGRESSION_LADDERS, ladderOf, listedSubsFor, ladderStep, ladderStepWords; applyExerciseSubs accepts EXERCISE_SUBS + listedSubsFor. BL-118 (88c1) is next and extends these ladders.
- **v3.767 BL-45 (PR #384, on #383):** SET_METRIC_FIELDS, measureFieldFor, jumpToCm, cmToJumpDisplay, jumpUnitLabel, qualityCutoff, metricSessionStats, jumpSessionStats, countGroundContacts, GROUND_CONTACT_GUIDE; saveExSet's extra; .ex-jump/.ex-secs; #setSheetJump/#setSheetSecs. Skipped BL-118 (its cues are the exercise-auditor's to write).
- **v3.768 BIZ-15 build (PR #385, on #384):** CLINICAL_ACK_KEY, maybeShowClinicalAck (from saveActiveProgram), acknowledgeClinical, #clinicalAckSheet, formVideoAllowed. Skipped UX-88/UX-89 (need re-spec) and BL-118 (needs auditor cues).
- **v3.769 UX-103 (PR #386, on #385):** #yearRecapToday, renderYearRecapToday, yearRecapTodayHtml; computeYearRecapCards returns details.
- **v3.770 UX-104 (PR #387, on #386):** .cover.is-drop-offer .cover-lift-row margin-top:auto, the band's margin-top 0, its strong hidden; renderUpNext focuses coverDropOffer.exIdx.
- **v3.771 UX-105 (PR #388, on #387):** exerciseCategoryLabel (RB_CATEGORY_LABELS shared; isolation-leg → Leg isolation), renderProfileSummary filter, eyebrow 'goal', accumulatedSets plural.
- **v3.772 BL-120 (PR #389, on #388):** emptyQuickAddField (result line, role status, focus) from submitFoodDescription and submitRecipeSearch.
- **v3.773 UX-106 (PR #390, on #389):** three Food rules to var(--text); the CSSOM scan in test-rgba-blue-yellow-consolidation lists the shared blue rules by name.
- **v3.775 BL-118 (PR #394):** PROGRESSION_LADDERS +3 ladders and the longer legs ladder; LADDER_INTRO_DOSES / ladderIntroSets (renderWorkout, home programs); 9 library entries. Owner decisions open: Nordic window by sessions vs weeks.
- **v3.778 BL-119 (PR #397):** programs.bodyweight + variants 1-4, 6; BODYWEIGHT_OLD_LAYOUTS_V16, finishBodyweightRebuildMove, MIGRATION_BACKUP_V16_KEY, legacySlotOwners for the default's changed slots. Owner said 'Go'; asked to export a backup before merging.
- **v3.782 BL-121 (PR #403, on #402):** EXERCISE_REGION_OVERRIDE and EXERCISE_SUBSTITUTE_OVERRIDE +13; SUB_FLOOR_RAISE.
- **v3.783 UX-107 (PR #404, on #403):** exerciseCategoryLabel(cat, name) reads CARE_TYPE_TAG for core mobility moves.
- **v3.784–v3.787 BL-122–125 (PRs #405–#408, stacked on #404):** Dip push; `grapple` category (13 drills + Sprawl); Wall Sit core. Owner said 'Go' to the recommended answers. BL-126 (7-day Bodyweight, schema 17) still needs the confirmation sentence and a backup.
- **v3.788 BL-126 (PR #409, on #408):** bodyweight[7] = [6] + Mobility & Easy Cardio d7; BODYWEIGHT_OLD_LAYOUTS_V17, finishBodyweight7Move, MIGRATION_BACKUP_V17_KEY, bodyweight7MovePending; SCHEMA_VERSION 17.
- **v3.789 (PR #412, merged):** 'Lying Leg Raise (floor)' entry, Care's swap for the L-sit hold.
- **v3.790 (PR #414):** entries for Care's four other swaps; test-care-swap-library.js sweeps every name in EXERCISE_SUBSTITUTE_OVERRIDE and SUBSTITUTION_MAP alts. Flags open: the neck isometric duplicate; hangboard moves use the corePlank icon; the routine builder's 3x8-12 default for holds; Care's swap only names an exercise (the row isn't swapped).
- **v3.791 BL-127 (PR #417):** buildWarmupRamp marks a thin ~40% step `ruleHidden`; visibleRampSteps drops it after indexRampSteps. The strip carries `data-rule-hidden`; _skipAll adds those labels; the Restore count skips them. Test: test-warmup-ramp-and-plates.js (+7). Unverified on iPhone. Next: UX-108 (75a21), UX-109, UX-110.
- **v3.792 UX-108 (PR #418, on #417):** renderCoverWarmup sets `card._warm` {row, of, work, steps}, `.is-warmup`, fills the fields from the step row; coverLadderHtml/coverLadderName draw the ladder in #upNextTargetLabel (role img); coverWarmupField routes the fields to the step row; logUpNext ticks the pending chip; renderUpNext's cover key names the step (`|w<idx>`) and `_heldWork` keeps typed working values. Duo Log still clipped until UX-109. Next: UX-109 (75a22), UX-110.
- **v3.793 UX-109 (PR #419, on #418):** one CSS rule. test-cover-short-screen.js is the first Playwright suite in check.sh (serves the repo, seeds the harness fixture, the harness's settle). Next: UX-110 (75a23).
- **v3.794 UX-110 (PR #420, on #419):** `SPLIT_VIEW_IDS`, `arrangeSplitsForPosture` (runs with Learn's and Food's on the posture query; nodes carry `_splitBefore`); `.split-secondary{display:contents}` folded (it's removed on fold anyway); open: grid col 2, flex column, `height:100cqh`, its own `::after` coach room; the tab `:has(> .split-secondary)` is `overflow:hidden`. **Owner retests on the Duo** (Chromium can't reproduce WebKit latching). Batch done: #417–#420 stacked, merge in order.
- **v3.795 BL-128 (PR #421):** buildWarmupRamp marks any thin step after the bar (`label !== 'Bar only'`), keeping the top one; renderWorkout's `shownRamp = keepLoggedRampSteps(ramp, saved)` feeds visibleRampSteps and the data-rule-hidden labels.
- **v3.796 UX-111 (PR #422, on #421):** one CSS selector. The rest band (`.cover-drain`) proposal is the design-engineer's (claude/planning-rest-band).
- **v3.797 UX-112 (PR #424):** `#coverDrain` in `.cover-rest-track` inside `#coverRest`; `--rest-track` on `.cover`. Playwright suite test-rest-track-layout.js (third one; the setup code is shared by copy with the other two: flagged). Scheduled runs queued 2026-12-08 to 12-13 while the session was down, none built anything.
- **v3.798 UX-88 (PR #425):** `#historyMonthSessions` after `.calendar-legend`; `renderHistoryMonthSessions` (beside renderHistoryHeatmapMonth) runs from renderHistoryHeatmapMonth, from renderHistory right after buildDayLog (`_historyDayMap` is now set there, before the range/search early returns), and on the posture query. My earlier 'nothing ready' reports missed UX-88/UX-89 (re-specced 12-07, BL-38 done): UX-89 (Learn unfolded) is next.
- **v3.799 UX-89 (PR #428):** `learnExerciseName`, `showLearnExercise`, `markLearnExerciseRows`, `renderLearnExercisePane`, `onLearnExerciseClick` after renderRecentlyTrained; the document-level smooth <details> handler now returns on `e.defaultPrevented` (the one shared-code change). Unverified: VoiceOver on the Duo.
- **v3.800 UX-113 (PR #431):** three rules to ink; the Settings accent-color rule was not added (dead under appearance:none). UX-115 (checkbox visuals) must draw its own ink fill, not rely on accent-color.
- **v3.801 UX-114 (PR #432):** the Settings picker-row select rule now has a #profileCard override; test-profile-form-layout.js is the fourth Playwright suite (setup copied again, still flagged). Next: UX-115 (condition checkboxes; draw the ink fill directly, accent-color doesn't reach appearance:none).
- **v3.802 UX-115 (PR #433):** condition checkboxes sized and inked. Next in order: MKT-24 (share cards in the app's display face on iPhone), then the picker MKT-25..30.
- **v3.803 UX-122 (PR #434, on #433):** supplements in ink (owner request). New backlog id UX-122 (UX-116 is the week view; don't confuse them).
- **v3.804 MKT-24 (PR #436):** cards draw with "Archivo Display" (68% face). **Unverified on iPhone:** the owner shares a card after merge. Next: MKT-25 (the card picker).
- **v3.805 UX-123 (PR #437, on #436):** grocery checks and the frequency picker in ink. Next: BL-129 (97k1, clinical rest).
- **v3.806 BL-129 (PR #438):** clinical rest. The clinical-review document is regenerated after BL-129 to BL-136 merge. Next: BL-130 (97k2).
- **v3.807 BL-130 (PR #439):** clinical doses held in the lighter week. Next: BL-131 (97k3).
- **v3.808 BL-131 (PR #440):** heel drops have no RIR label. Next: BL-132 (97k4).
- **v3.809 BL-132 (PR #441):** Wall Slides capped below shoulder height. test-clinical-content-fixes.js is for BL-133 too. Next: BL-133 (97k5).
- **v3.810 BL-133 (PR #442):** weight fields match equipment; `keepLoggedWeight` is the option (a) flag. Next: BL-134 (97k6) needs the owner's own confirmation in this session (new `senior-ack` key).
- **v3.811 BL-134 (PR #443, on #442):** CLINICAL_ACK_TEXT {medical, senior} drives #clinicalAckSheet's words and key (dataset.ackKey); acknowledgeClinical stores that key; maybeShowProgramAckOnOpen (Senior only, after checkWhatsNew, skipped while another sheet is up); a different program's note replaces an open one; clinicalAckSheet in SCROLL_LOCK_OVERLAYS with no Escape closer. Owner confirmed senior-ack in the builder session. Unverified on iPhone. Flagged from review (BL-133 code): keepLoggedWeight treats weight 0 as logged; computeProgramFitTrend still skips those rows. Next: BL-136 (97k8).
- **v3.812 BL-136 (PR #444, on #443):** content-exercises.js cue only; test-concise-cues.js OVER_24_ALLOWED holds the one pinned 31-word cue. Next: BL-137 (97k9, the clinical-review generator in tools/clinical/, with BL-135's question box).
- **BL-137 (PR #445, on #444, no version):** tools/clinical/build-clinical-review.js runs from the repo root; `--check` for tests; REVIEW_QUESTIONS holds BL-135's question. After #444 merges, generate with `--ref origin/Branch-1` and send the docx and pdf (not opened in Word yet). Next: 97k10 BL-138 and 97k12 BL-139 need the owner's stored-data yes (asked 2026-12-14); else BL-143 (97k14), the 18 library lifts.
- **v3.813 BL-138 (PR #446):** cleanRoutineSchedule, customRestDay (has a note: renderWorkout's rest branch prints day.note), scheduledDayFor, schedulePickKey/noteSchedulePick (tab handler), applyScheduledDay (hand pick restores the stored active day), scheduleResumeAllowed (SCHEDULE_RESUME_AWAY_MS, scheduleHiddenAt set on hide). openRoutineBuilder carries day ids and skips the rest day. WHATS_NEW is honest (no UI yet); the owner's sentence goes with UX-116. Next: UX-116 (97k11, needs BL-138 merged? stack on #446) or BL-139 (97k12, owner confirmed).
- **v3.814 UX-116 (PR #447):** routinePlaceUnscheduled / routineOrphaned guard every way a workout could vanish (confirm before orphaning one with exercises). The builder's harness states: builder-week-402 (sheet), builder-week-duo; builder-day-* now tap Monday first. Unverified: iPhone, VoiceOver on the sheet. Next: BL-139 (97k12, owner confirmed).
- **v3.815 BL-139 (PR #448):** effortLabelFor is the shown label (rirLabelHtml, firstSetHint's `shown` words from .ex-rir); targetRirLabel unchanged for identity callers (dropSetEligible, noteSetForCoverDrop, muscleRirTier). Next: UX-117 (97k13, the day editor; carries BL-139's What's New), then BL-143, BL-144, BL-140.
- **v3.816 BL-143 (PR #449, on #448):** library 380 names. The spec's §3.1 compare key exists only in test-library-common-lifts.js for now (BL-140/144 build it into the app). Next: BL-144 (97k15, import aliases), then BL-140 (97k16, the parser); UX-117 waits for #448 to merge.
- **v3.817 BL-144 (PR #450, on #449):** only matchImportName reads EXERCISE_ALIASES so far; BL-140 (the parser/resolver) and matchExerciseNames should read it too. BL-139 got two rounds of review fixes on #448 (merged forward into #449, #450). Next: BL-140 (97k16); UX-117 after #448 merges.
- **v3.818 UX-117 (PR #451, on #450):** routineOpenRow (one open row), RB_SUPERSET_TAG; harness builder-day-* now opens row 0 and makes a superset. Next: BL-140 (97k16, the routine parser; it should also make matchExerciseNames read EXERCISE_ALIASES).
- **v3.819 BL-140 (PR #452, on Branch-1):** parseRoutineText(text, {source, context}) returns the fixtures' shape; it writes nothing. ctx.activeProgram / ctx.restingRegions are the caller's job (UX-118 passes them). A unit-less rest is marked for review. matchExerciseNames still doesn't read EXERCISE_ALIASES (flagged). Next: UX-118 (97k17, the paste screen) on #452.
- **v3.819 merged (#452), live.** **v3.820 UX-118 (PR #453, on Branch-1):** routineImport {back, text, review}; views import/paste/review inside #routineBuilder; routineDraftFromReview -> startRoutine (keepActive). Harness import-402/review-402. Next: UX-120 (97k18) on #453.
- **v3.821 UX-120 (PR #454, on #453):** routineHistory/routineDoneThisWeek/routineInUseLine/routineDraftSnapshot; #daySheetEdit. Next: BL-141 (97k19, upload a file) on #454.
- **v3.822 BL-141 (PR #455, on #454):** unzipEntry/docxText/readRoutineFile/routineReadFile; routineReadPaste(source). Next: UX-119 (97k20, the Live Text help) on #455.
- **v3.823 UX-119 (PR #456, on #455):** routineImport.photoOpen/source. Stack waiting: #453 -> #454 -> #455 -> #456. Next: BL-142 (97k21, Read it for me: own API key; check it needs no owner OK first).
- **v3.824 BL-142 (PR #457, on #456):** "Read it for me" is UNVERIFIED against the live API (no real key here). rtApplySafety is the parser's §4 pass, shared. Stack: #453 -> #454 -> #455 -> #456 -> #457. Next: UX-121 (97k22) on #457.
- **v3.825 UX-121 (PR #458, on #457):** typeof guards in renderTabs/loadWeekProgress keep rail-only fixtures unedited (criterion 2). Flag: week-checked ticks shared across a workout's two weekdays. Next: BL-145 (97k23) on #458, then MKT-25..29.
- **v3.825 merged (#458), live.** **v3.826 .docx inflate cap (PR #459, on Branch-1):** RB_DOCX_INFLATE_MAX 2 MB. Before pushing a fix to a lower PR, check `.merged` first (5cd12ba reached Branch-1 via #458). Next: BL-145 (re-versioned 3.827) on #459.
- **BL-145 blocked** (branch `claude/auto-bl-145`, no PR): a distance label on weighted carries turns typed distance into reps for e1RM, volume and PRs; needs the owner or auditor to decide (see the backlog card). The next unblocked items are MKT-25..29 (the share-card picker).
- **v3.827 BL-145 (on #459):** owner "Keep reps" for weighted carries (relayed); BL-157 carded for later. Next: MKT-25 (97l).
- **v3.827 merged (#460).** **v3.828 MKT-26 (on Branch-1):** the poster is the session card's default; card.style 'bib' keeps the bib (MKT-25's picker sets it). Square format unchanged (still the stats card). Next: MKT-25 (picker with Poster + Bib).
- **v3.828 merged (#461).** **v3.829 MKT-25 (on Branch-1):** the share picker; new styles go in SHARE_CARD_LOOKS (not `*_STYLES`: test-safety-cues walks those). Flag for the owner: Pin on a photo on a lift day pins the poster, not the bib (wireFinishPhoto passes model.share with no style). Next: MKT-27 (97n).
- **v3.830 MKT-27 (on #462):** the Plates card follows prefers-color-scheme (the renders came in light and dark); a design call the owner can change. #462's second-review fixes were pushed to #462 and merged into claude/auto-mkt-27 (no rebase). Test stubs in a template literal need `\\d` (a `\d` silently becomes `d`). Next: MKT-28 (97o).
- **v3.829 + v3.830 merged (#462, #463), v3.830 live.** **v3.831 MKT-28 (on Branch-1):** Steps card; picker fixes went here (lower PRs merged). Flags: Steps ignores imported history (readExCorpus, as the card says); the Poster/Bib lead still counts a 0-rep miss as the top weight (bibLeadLift, pre-existing). Next: MKT-29 (97p).
- **v3.831 merged (#464), live.** **v3.832 MKT-29 (on Branch-1):** the Receipt card; that ends the picker's styles (MKT-25..29). The picker now offers Poster, Plates, Steps, Receipt, Bib. Next per roadmap: MKT-30 (the bib for runs) at 97q.
- **v3.833 History range widen (on #465):** owner bug relayed by the coordinator; jumpToHistoryDay is async now (tests that call it synchronously pin the range to "All time"). #465 gained a second-review commit; merge #465 first.
- **v3.832 + v3.833 merged (#465, #466), v3.833 live.** **v3.834 MKT-30 (on Branch-1):** the run bib; that finishes the share-card set (97h–97q). MKT-16 criterion 3 vs MKT-30's pace: read as "no finish time", flagged in the PR. A bodyweight-only day now shares the Receipt (no Poster, Plates, Steps or Bib fit).
- **v3.834 merged (#467), live.** **#468 (the BL-146 blocker) merged. v3.835 BL-146 (#469):** the owner picked the kg list as written (2 kg to 24, then 4 kg); kettlebell rows snap to bells, progress and the set sheet move one bell, no warm-up ramp. Engine only: no built-in kettlebell row until BL-149. Next: BL-147 (owned bells) is a stored-data change and needs the owner's own "yes" in the builder session.
- **v3.835 merged (#469), live once sw.js serves it.** **BL-148 needs-owner:** BL-143 already added Kettlebell Swing (`hinge`) and Goblet Squat; §8 wants Swing as `oly` with new cues and subs. Replace or keep? BL-149 to BL-153 wait on it. **v3.836 BL-154 (PR):** Handstand Hold and its Light variant flag Elbow/Wrist. Next ready: BL-155 (no ladder-up in deload weeks).
- **v3.837 BL-155 (PR, stacked on #470):** no ladder-up or "harder variation" in a deload week. Next ready: BL-156 (Plyo Push-up as a throw).
- **BL-156 needs-owner:** as a `throw`, Plyo Push-up (Athletic Upper Power, row 2) loses its warm-up block; accept or keep? With BL-147, BL-148 and BL-156 waiting on the owner and BL-149 to BL-153 waiting on BL-148, nothing else is ready.
- **v3.838 BL-148 (PR):** the kettlebell library; Swing is `oly` now (What's New tells Swing users). BL-156 unparked (owner (a)). Flags for BL-149: technique rows in EXERCISE_MUSCLES; Goblet Squat not bell-stepped. Next: BL-149.
- **v3.839 BL-149 (PR, stacked on #472):** the Hybrid Movement program. Maintain fit 61, not 64 (see backlog). Next: BL-153 (Jefferson Curl swap), then BL-150, BL-151, BL-152, BL-147, BL-156.
- **v3.840 BL-153 (PR, stacked on #473):** osteoporosis swaps Jefferson Curl for Single-Leg RDL on Hybrid; a resting lower back offers Bird Dog. Clinician list. Next: BL-150.
- **v3.841 BL-150 (PR, stacked on #474):** Hybrid at 1-7 days. Flag: sets logged in the v3.839-v3.840 window with a days-per-week setting other than 4 drop out of view (a migration needs the owner). Next: BL-151.
- **v3.842 BL-151 (PR, stacked on #475):** Hybrid's kit swaps. The pool includes Bodyweight's and Care's moves. Next: BL-152 v2 (routing).
- **v3.843 BL-152 v2 (PR):** the quick start's kettlebell answer. Next: BL-147 (owned bells; owner's Go given in this session), then BL-156.
- **v3.844 BL-147 (PR, stacked on #477):** owned kettlebells (stored data, owner's Go). Next: BL-156 (Plyo Push-up as a throw; owner (a) on the warm-up).
- **v3.845 BL-156 (PR, stacked on #478):** Plyo Push-up as a throw. That ends the Hybrid Movement queue (BL-146..156).
- **v3.846 BL-158 (PR):** owned bells in −/+, deload and drop sets. Cards BL-159 (clinical bell wording), BL-160 (kettlebell card), BL-161 (needs the owner's own Go: stored data).
- **v3.847 BL-159 (PR, stacked on #480):** clinical wording for bells. Next: BL-160.
- **v3.848 BL-160 (PR, stacked on #481):** Kettlebell Fundamentals card. BL-161 waits for the owner's own Go (stored data).
- **v3.849 BL-161 (PR):** the quick-start place is remembered (owner's Go here). That ends BL-158..161.
- **v3.850 (PR, owner's bug report):** superset and circuit chips line up by round (2-3 exercises) or by exercise (4+); each Technique & focus in a group names its exercise. Flagged, not fixed: on Hybrid d2 the long name Bottoms-Up Kettlebell Carry pushes its swap glyph onto a line of its own.
- **v3.851 UX-91 (PR):** bench mode, "Prop it up", on the open Today (owner's yes, 2026-12-21). Unverified: Wake Lock in an iOS home-screen app, and the feel on the Duo.
- **v3.852 (PR, owner's bug report):** the tab bar stuck partway up after the keyboard (an iOS Home Screen bug). healViewport re-measures (probe, then body reflow) once the keyboard settles. Unverified on device; pane-scroll and focus restore are WebKit safety nets that Chromium can't exercise.
- **v3.853 UX-124 (PR, stacked on #486):** hold − or + to keep stepping (owner request, relayed). Unverified: touch slide-off on iPhone, timings' feel.
- **v3.854 UX-90 (PR #489):** the finish sheet and weekly recap as a two-page spread on the open phone. Unverified on the Duo (951×669 inferred) and in iOS Safari (:has, display:contents).
- **v3.855 (PR #490, stacked on #489):** the swap icon stays beside a long name; full name on .ex-name data-name. Unverified: iOS wrapping.
- **v3.856 BL-157 (PR #493):** carries and timed holds out of e1RM, volume and records; "yd"/"m" box; "Heaviest carry yet". No stored-data change (owner chose the simple way). Known limit: by name.
- **v3.857 ENG-1 (PR #496, stacked on #495):** restore under quota fails honestly, no reload. Next: ENG-2 (needs the owner's Go here).
- **v3.858 ENG-4 (PR #497, stacked on #496):** the content files are precached and network-first; offline after an update boots. Test drives the real sw.js in Chromium. Unverified in iOS Safari. Also on #496: numbers and true/false in a backup restore as text (review fix).
- **v3.859 ENG-3 (PR #499):** a resume the next day moves the log date to today (`logDateFollowsToday`), only after 2 h hidden (BL-138 rule), so a session past midnight keeps its day. Known, not changed: a session running past midnight with no lock still logs to Monday with the rest timer off (`isBackdating`), as before.
- **v3.860 ENG-6 (PR #501):** `daysBetween(fromKey, toKey)` (rounded) beside `parseDateKey`; use it for any new day count on local midnights, never a floor of /86400000 (`test-dst-days.js` counts them).
- **v3.861 ENG-3 follow-up (PR #502, stacked on #501):** `refreshOnResume(afterAway)`: only a return from hidden moves the log date, a same-day resume can still move it, and the BL-138 schedule runs when it does. Known, not changed: BL-138's own guard still reads `scheduleHiddenAt` without clearing it.
- **v3.862 ENG-7/8 (PR #503):** new stored-list readers go through `readStoredList(key)`; an object reader checks `v && typeof v === 'object' && !Array.isArray(v)`. `init()`'s tail runs through `step()` / `startStep()`; failures land in `BOOT_MARKS.stepErrors`, an early failure in `BOOT_MARKS.initError`. Not done: the diagnostics screen doesn't show either yet, and only containers are checked, not the entries inside a list. `recordActivity` now rewrites a corrupt `activity-dates` with the new day (it used to throw).
- **v3.863 QA-1 (PR #504):** the distance box (cover and inline loggers) reads `distanceUnit`, set in `fillSetLogger` and in `renderExerciseLogger`'s aria-label. Distances logged under the old "m" stay as stored (owner "Leave them").
- **v3.864 QA-2 (PR #505):** `getSetFieldUnit` reads "N×count (… hold/tempo …)" as reps (count ≥ 2, a hold, eccentric, tempo, pause, lower or squeeze word). The one-count fill rule is written twice (`fillSetLogger` and the chips' fallback in the set-chip render); keep them the same. Not changed: the giant numeral and the chips still show long qualifiers (QA-3, QA-14).
- **v3.865 ENG-2 (PR #506):** every schema move checks for a spilled write (`r && r.degraded`, and `storageHealth.spilled` for backups) before deleting. v3/v4/v7 go through `moveKey` in `runMigrations` and hold the stamp via `legacyMoveHeldAt` in `heldSchemaStamp`. Unverified: v4's key move doesn't run in the vm harness even with room (pre-existing, not investigated); v9 and v11 aren't driven directly.
- **v3.866 QA-3 (PR #507):** `card._range` drops a note in brackets or after ", "; a per-side target shows "10 reps/side". Flagged, not changed: the reps box's placeholder still shows the full qualifier ("10 (comfortable de…"), and the chips clip it (QA-14).
- **v3.867 QA-4 (PR #508):** `focusBodyGoalFor` reads `savedBodyGoal` on every program; `saveProfile(fromForm)` stores a body goal only from the form's Save or one already saved. Flagged, not changed: the macro nudge (`computeTargets`), the program recommendation score and the coach prompt still read the form's in-memory default.
- **v3.868 BL-162 (PR #509):** `repSug` is null in a deload week (no "try N", the reps box shows last time).
- **v3.869 QA-4 follow-up (PR #510, stacked on #509):** the profile form's Save stores a body goal only once `#pfBodyGoal` is touched (`bodyGoalPicked`, change or focus; reset on a gender change). A goal saved before v3.867 stays (owner "Leave them").
- **v3.870 UX-125 (PR #512):** the set sheet reads the prescription's unit (`setSheetState.timeUnit`): "s"/"min", Less/More time, seconds step by 5.
- **v3.871 BL-163 (PR #513):** `matchExerciseNames` in typed boxes leads with a full library name, then `EXERCISE_ALIASES` lifts (raw key, then `rtKey`), then word matches; `EXERCISE_TYPED_TOKENS` adds kb/ext/bw/sl. The import parser calls it with `{plain: true}` (as before) so its P3 and fixtures are unchanged; keep that.
- **v3.872 BL-164 (PR #514):** `applyMuscleSetAdjust` and `muscleWeekVerdict` skip `exerciseInfo[name].technique` rows (the card kept the verdict unchanged; the review showed they must agree).
- **v3.873 BL-165 (PR #515):** the week's PR count is distinct lifts (`weekShareTrainingStats`); `weeklyRecapModel.bests` is the full list, the sheet shows 3 and "and n more".
- **v3.874 BL-166 (PR #516):** `bibLeadLift` keeps reps > 0 and skips `nonRepLoad` lifts; `bibRunLead` skips carries. A carry-only session gets no lead or run (the Receipt). `receiptItems` still lists the heaviest miss on purpose.
- **v3.875 BL-167 (PR #517):** the builder's `#rbStart` disables itself for the save (re-enabled if still connected). All 7 BL items are now built; next are QA-MIN-A to D, then QA-BG, then the design items.
- **v3.876 QA-MIN-A (PR #518):** `estimated1RM` returns null for a cardio lift (sleds; only the estimate). The lead card says "every set". Chip values end in an ellipsis (`.set-chip-val`, `.cover-chip > span`, line-height 1.3). The sled's distance box is QA-5b (needs-owner).
- **v3.877 BL-167 follow-up (PR #519):** `routineSaving` guards both Starts (week and review); `openRoutineBuilder` clears it.
- **v3.878 QA-MIN-B (PR #520):** the food result's `.fi-plus` is a named `<button>` (the shared rule resets border and padding). The closed `.describe-food-form` hides its content with `visibility` after .32 s. The row checkbox has a 44 px `::before` hit area. The selected sub-option's history and default tag use `--surface-1`. QA-9 and the swap glyph's hit area wait on the owner (QA-9b): a 44 px box there covers the name. QA-5b is ready (owner: yd/m).
- **v3.879 QA-MIN-C (PR #521):** a cancelled restore says "Nothing was changed." `readValidAge` takes 13–100 (literals: suites extract it alone); `ageRejectedOnSave` (typeof-guarded in the handler) sets "Saved, but Age wasn't: enter 13 to 100." and skips the close. The close timer lives on `#pfStatus._closeTimer` and each save clears it. QA-7b (stored ages outside the range) needs the owner.
- **v3.880 QA-MIN-D (PR #522):** `.food-log-item .fl-macro` is inline text (no flex); `.fl-chevron` has `margin-left:4px; vertical-align:middle` in place of the flex gap. QA-MIN-A to D are all built; next are QA-5b (yd/m), QA-BG, then the design items. Waiting on the owner: QA-9b, QA-7b.
- **v3.881 QA-5b (PR #523):** `prescribedDistance(setsStr)` returns {value, unit:'yd'|'m'} or null. `metresPerDisplayUnit`, `toDisplayDistance`, `toCanonicalMetres` and `fmtDistance` take an optional unit. `.ex-distance` carries `data-dist-unit`, and the save, the loggers, the set sheet and `setChipLabel` read it. `buildExerciseHistoryHtml` and `receiptItems` use the prescription's unit. QA-5c (History day cards) needs the owner. QA-9b is ready (the owner's "Own button at right"; contact sheet before approval). QA-7b is decided: leave them.
- **v3.882 QA-9b (PR #524):** `.exercise` is a plain div. `.ex-chevron` is a `<button>` with aria-expanded and aria-controls (`__PANEL__` in headerInnerHtml, filled per assembler). `.ex-swap-btn` (44 pt, its own grid column) replaces `.ex-swap-icon`. The keydown listener covers `.nutrition-header, .food-log-item` only. Next: the QA-5b follow-up (v3.883), then QA-BG.
- **v3.883 QA-5b follow-up (PR #525):** `refreshSessionSummary` and renderWorkout's summary pass the row's unit to `fmtDistance`. Same as Last's 10× rule (`pdSame`, own-slot only) copies the prescription. `prescribedDistance` reads "10,000" as one group and needs a ×. #524 also gained `.exercise` in the tap-highlight/touch-action selector (review). Next: QA-BG.
- **v3.884 QA-BG (PR #526):** `updateBodyGoalOptions` adds a first "Not set" (`""`) and keeps `""`; `bodyGoalPicked` is gone; pfSave calls `saveProfile(true)`; `renderBodyGoalEffect('')` reads "No body goal set". #525 also gained the hint's own-history gate (`!priorIsCrossProgram`). Open stack: #524 → #525 → #526. Next: the design items, UXR-6 first.
- **v3.885 QA-MIBOX (PR #527):** `shownMetres(metres, pd)` and `shownDistanceOf(entry, pd)` re-read old mi-box distances on yd/m rows for display (row value and ghost, History, Receipt, summaries, Same as Last). No stored write. Open stack: #524 → #525 → #526 → #527. Next: QA-5c (the owner's "Show in yd/m" for History day cards).
- **v3.886 QA-5c (PR #528):** `fmtHistoryDistance` (yd or m under 0.1 of the unit) is used in `buildHistoryDayCardHtml` and `buildPrintReport` (typeof-guarded). #527 gained `shownMetres(..., date)`, which re-reads only entries dated up to 2026-12-23. Open stack: #524 → #525 → #526 → #527 → #528. Next: UXR-6.
- **#524–#528 merged (live at 3.886).** v3.887: test-exercise-row-buttons.js waits for outcomes, not fixed delays. Warning: I pushed this first to #524's merged branch (I checked `.merged` before check.sh, not right before the push). Always re-check right before pushing.
- **v3.888 UXR-6 (PR #530):** `.header-search` sits at right:78px and `.coach-fab` at right:34px (they were swapped). #529's test settles 250 ms after each outcome. Open: #529 → #530. Next: UXR-10.
- **v3.889 UXR-10 (PR #531):** `applyRestTimerCollapsedWidth` returns early while `body.cover-in-view` and nothing is measured yet; `watchCoverInView` rAF-measures once the cover leaves view with the timer active. Open: #529 → #530 → #531. Next: UXR-1.
- **v3.890 UXR-1 (PR #532):** switchView shows and hides at once; `.view-enter` is a 140 ms opacity fade (none under Reduce Motion); STAGGER consts are gone; `quietRowRise` (two frames) and a pending-rise strip on show keep list rows still on a switch. Next: UXR-2.
- **#532 merged (v3.890, with the seen-row rule). v3.891 UXR-2 (PR #533):** `.undo-toast` enters with opacity and an 8 px rise; `.placed` (50 ms after the re-measure, timer cleared per show and hide) brings back the bottom glide; `undoToastSetRow` plus `is-record` name a record from the saved values and revert it. Next: UXR-8.
- **#533 merged (v3.891). v3.892 UXR-2 follow-up:** no `.placed` timers. `.placed` comes on touchmove or wheel while the toast shows; `syncCoverRest` re-measures when the resting state changes; an emptied row hides its toast. UXR-8 is rebased onto it as v3.893.
- **v3.893 UXR-8:** sheets use `--dur-sheet` with `--ease-drawer`; `--ease-spring` is retired; sheet overlays hide after `--dur-sheet`. Open: #534 → UXR-8. Next: UXR-5.
- **v3.894 UXR-5 (PR #536, stacked on #535):** `syncUndoToastClearance(el, prop, fallbackH)` now also places `#celebrateBanner` (`--celebrate-clear`), stepping over a showing Undo pill at rest. It returns `noRoom`; `body.celebrate-top` puts the banner at the top. A tap outside Share dismisses it. #534 also gained two review fixes: a Cleared toast stays, and only a scroll after a touch places the toast. Limit: below about 260 px tall nothing fits anywhere.
- **#534, #535, #536 merged. v3.895 UXR-4 (PR #537):** in `renderUpNext`, a lift whose list row has an `.ex-swap-btn` gets `#upNextLift > button.cover-lift-swap`, which clicks that button. A superset block without the cover lift's member row gets plain text. `.cover-lift:has(.cover-lift-swap)` drops overflow:hidden, so the 44 pt target isn't clipped. `syncUndoToastClearance` skips `.cover-lift-swap`.
- **#537 merged (v3.895). v3.896 UXR-4b (second review):** `syncUndoToastClearance` counts `.cover-lift-swap` as an obstacle again, so the pill never covers a tappable control. No reachable layout reaches the name (the cover heads Today, and the slot is always found below it), so placement doesn't change and the sabotage can't fail. The test pins the invariant. Review 2: if stepping over the name leaves no slot that fits, the climb runs again without it, so the pill rests over the name and never drops back over Log (a synthetic crowded-cover test; removing it fails). UXR-3 moves to v3.897.
- **#538 merged (v3.896). v3.897 UXR-3 (PR #539):** Food's markup now leads with Add a food (label, field, recents, USDA slot, `#foodQuickAdd`, the disclosure, forms and results), then `#foodAddRule`, then Eaten. Unfolded, `arrangeFoodForPosture` moves `#foodAddRule` and the quick-add group back after `#saveMealWrap`, so the Duo is unchanged. `placeFoodResults()` moves `#hideAvoidedToggle` and `#foodItems` under the field while a term is typed, and back to their `_libHome` markers when it's cleared or on unfold; the input handler renders at once on that move. CSS `order` was tried and dropped (reading order, margin collapse). Note: while searching, a long result list pushes Eaten far down until the box is cleared.
- **v3.898 UXR-7 (PR #540, stacked on #539):** `volumeLandmarkLabel(group, sets, inProgress)` gives `status:'progress'` ("N sets so far · aim lo–hi", `--text-2`) under the range. `renderVolumeTrend` passes inProgress for this week, adds last week's finished "below" line ("Last week: …") when it had sets, and compares the change with last week's days before today, plus today's once the group is trained today. The labels read "Last week: X by now, Y lb". Deltas: "not yet", "ahead" (last week trained later in the week) or "new". Interpretation: criterion 1 covers this week's lines; a finished week's "below" is criterion 2's, so it shows on Monday too. The owner confirmed this ("Show last week's", relayed 2026-12-23).
- **Owner answers, 2026-12-23 (relayed):** the Phase 3 gate is met ("Gate met, go"; re-checked against v3.898); BIZ-08, MKT-10 and MKT-11 are held until native apps exist; UXR-9 is dropped ("Leave it out"). Next in order: BIZ-16, MKT-14, BIZ-18, then MKT-12 if BL-29 is done.
- **v3.899 BIZ-16 (PR #542):** `privacy.html` is static and text only (no scripts), built from `planning/launch-copy/privacy.md` and re-checked against v3.898. The draft predates the routine reader ("Read it for me", BL-142, sends the chosen photo or PDF), now added. The Settings link (`#privacyPolicyLink`) sits beside Export and opens in a new tab. sw.js precaches the page as optional and gives it its own network-first branch, so a navigation to it is never cached as `./index.html` (it was, before the review). `test-privacy-policy-hosts.js` holds the host table: a new `https://` host in the code fails it until it's classified. The square-bracket placeholders (LLC, dates, hosting, children) are the owner's. The link is always `privacy.html?__diag=1`: an older worker (before v3.899, which treats every navigation as the shell) passes it through uncached, and this worker handles the policy before its `__diag` check, so it still caches it and serves it offline (review 3 replaced the banner-time switch, which missed the seconds before an update installs). The page discloses the clinical style the Coach and Insights send.
- **v3.900 BL-170 (PR #544, stacked on #542):** `isStoreApp()` (`window.Capacitor.isNativePlatform()`) is used by `runningInstalled`, by the service-worker registration (skipped in the store app, where an older version's worker is unregistered and its `training-log-*` caches cleared), by Diagnostics' service-worker and freshness checks ("not used in the store app") and by `restNotificationsSupported` (the web path is off there). The seam: `restAlertSink()` returns `window.platestepNativeRestAlert` ({schedule(endsAtMs), cancel()}) in the store app when the shell provides it. Scheduling (cancel, then schedule, since the contract doesn't require schedule() to replace), cancelling and the fire-now fallback defer to it. Diagnostics' freshness row shows the store app's "not used" detail. The card for BL-170 is in #543 (planning).
- **v3.901 BL-169 (PR #545, stacked on #544):** the rest alert (`requestRestNotifications`, `scheduleRestNotification`, `cancelRestNotification`, `fireRestNotificationNow`, sw.js `notificationclick`) now has `test-rest-alert.js`. After the permission is granted where `showTrigger` is missing (every iPhone), `#restTimerNotifyNote` says once that the alert comes when the app is next opened, and that Keep the screen awake is the dependable choice. The panel is re-measured when the row or note changes. Still true: no web API wakes a locked phone at a set time without a push server; the store app's native sink (BL-170) is the real fix.
- **#542, #544, #545 merged (v3.899–v3.901). v3.902 (PR #546):** `test-grocery-supplement-ink.js` waits for each outcome (the items, the tick, the select, the stored supplement) instead of fixed pauses, and clicks with locators. Assertions unchanged. Next: BL-171.
- **v3.903 BL-171 (PR #547, stacked on #546):** in the store app, `renderQuickStartStep`'s goal step adds `#quickStartBringData`, which opens the existing `#importDataInput`, and `#quickStartImportStatus`, which mirrors `#importDataStatus`. It's removed when `activity-dates` or `importedKeys()` hold anything. A chosen file clears the new-profile marker and disables the quick start's buttons while the import's message ends in "…". No new storage.
- **#546, #547 merged (v3.902, v3.903). v3.904 MKT-14 (PR #548):** `about.html` is static and text only (no scripts, no outside resources), marked `noindex` until the first public step. It quotes BIZ-35's promise exactly, has the install steps and privacy facts, and has the MKT-14b seam for the email form. sw.js passes `/about.html` straight through (never cached, never the shell). The page's privacy link and the README's link carry `?__diag=1`, so a pre-3.899 worker doesn't store them as the shell; drop that once old installs have updated. Open questions for the owner: the privacy page's `#email-list` while no form exists (recommended: leave it, since every line is conditional), and BIZ-18's paragraph, which promises Platestep Plus before Plus exists.
- **#548 merged (v3.904). v3.905 MKT-12 (PR #549):** `compare.html` is static and `noindex`. It has one table (price, free version, suggested next weight, sets per muscle, CSV, account) for Platestep, Strong and Hevy. Every competitor cell is dated 2026-12-24 and links to that app's US App Store listing (the only primary sources that loaded; Hevy's help centre returned 403). "Not described on its listing" is stated as exactly that, not as a missing feature. sw.js passes `/compare.html` through. `about.html` links it without naming competitors. Re-check every row, and the dates, on the day it's published.
- **#549 merged (v3.905). Owner, 2026-12-24 (typed in the builder session):** BIZ-18 waits until Platestep Plus exists ("we were reworking what's free anyway and what will be available at launch"), and BIZ-28 waits with it. Recorded on the card and in roadmap slot 92. Nothing else is buildable without the owner: MKT-14b needs the Buttondown endpoint; the privacy placeholders are his; BIZ-08, MKT-10 and MKT-11 wait for the native apps; BIZ-29, BIZ-34 and BIZ-33 come after the launch builds and 2027-02-01.
- **#551 merged (planning: 30-day trial). v3.906 BIZ-29 (PR #552), built early on the owner's word (2026-12-24, typed here):** "Build it now" (ahead of 2027-02-01 and BIZ-18), "Ship with no key yet", "Go" on the stored code, and "No notes in v1".
  - `verifyMemberLicence(code, jwk, today)` checks codes made by `tools/licence/sign.js`, entirely on the device.
  - `LICENCE_PUBLIC_KEY_JWK = null`, so no code verifies and `#plusSection` is hidden. Nothing changes for anyone until the owner pastes a public key.
  - The code is stored under `plus-licence` and travels in the backup (it isn't an API key).
  - `earlyAccessUntil` is honoured by the picker, `recommendProgram` and the quick start; no launch program has it.
  - `COACHING_NOTES` is empty and keyed by `getMesocycleWeek()`'s program week.
  - **Warning:** `formatShortDate` reads the real clock for the year, so any test of Plus dates must allow either form.
  - **Next for Plus:** the owner runs `keygen` on his own computer and pastes the public key, as its own item. BIZ-34 and BIZ-33 still wait for 2027-02-01.
- **#552 merged (v3.906, live). Review fixes recorded (planning PR):** both 2026-12-24 reports are in `planning/reviews/`, word for word as the coordinator pushed them. They become cards BL-172 to BL-209, and the order is roadmap 97u–97z: QA F1 (BL-172), QA F2 (BL-173), audit S1 (BL-181), audit S2 (BL-182), then the rest. BL-186, BL-189 and BL-199 change stored data or history keys: each waits for the owner's own Go in the builder session, after a reminder to export a backup. BL-209 puts the 15 clinician questions into `REVIEW_QUESTIONS`, with no change to the app. Before building each card, re-check its finding against the current code.
- **#553 merged (the review cards). v3.907 BL-172, QA F1 (PR #554):** `#importDataStatus` and `#quickStartImportStatus` now grow to fit their text (`height:auto; min-height:16px`). The restore sets `.warn` on every failure and error and clears it at the start. The quick start's MutationObserver copies the class. Next: BL-173 (QA F2), then BL-181 and BL-182.
- **v3.908 BL-173, QA F2 (PR #555, stacked on #554):** `.cover.is-resting .cover-steppers` (and, since the third review, `.cover-chips` and `.cover-caution`) get `order:4` under `max-height:900px` (it was 700px). The cap covers the iPhone safe area: the overflow starts near 880 px with a 34 px inset. Above 900 px, UX-67's band is unchanged. Not checked on a device: an iPhone 13 mini and a 16 Pro. Next: BL-181 (audit S1).
- **v3.909 BL-181, audit S1 (PR #556, stacked on #555):** 13 new region overrides; the total is 69. Their swaps are ordered lists marked `homePool:true`, and `suggestSubstitute` filters those through `homeSwapPool(program)`, as the category path does. The pattern to reuse: when an override replaces a category, keep the category's still-loaded regions and its swaps, limited by `for`. Next: BL-182 (audit S2), once a PR slot frees up (3 are open).
- **#554, #555 and #556 merged. v3.910 BL-182, audit S2 (PR #557, stacked on #556):** 18 Drop Landing rows are appended. The audit named 2 days; a scan of programs, the styles and the variants found 18. `withDepthJumpEarlyNote` (weeks 1–4, using the planned day) feeds the BL-139 row note. Lesson: for any program-content card, scan every day-count variant and style, not only the default days.
- **#557 merged at its first head (v3.910 live) after I'd made it a draft; hotfix v3.913 (PR #560) removes the 18 rows.** Lessons: gate every push on `.merged` in the same command, and don't treat a draft flag as a hold the owner will see. BL-182's next design goes to the owner (options on the card). BL-174 (#558) needs re-versioning to 3.914 after #560 (#559 took 3.912).
- **v3.914 BL-174, QA F3 (PR #558, re-versioned after #560):** `isLiveSessionDay()` (yesterday counts until 04:00 while the date follows the session) drives the rest timer, rest recording and PR-celebration gates. 17 sandbox suites gain it.
- **v3.917 BL-175, QA F4 (PR #563, stacked on #558):** narrow cover chips. At ≤369 px the done chip drops its check and the label is 14 px; at ≤339 px, three columns. `icon()` sets display inline, so hiding an icon needs `!important`.
- **v3.918 BL-176, QA F5 (PR #564, stacked on #563):** `getUserList()` keeps only an array of objects with an `id`. A fully damaged list opens the picker. BL-212 (needs-owner) would rebuild the list from the profiles' data.
- **v3.921 BL-177, QA F6 (PR #565, on Branch-1):** the banner is at z-index 110. `sheetCoversBanner()` holds new banners and pauses a showing one's clock; the retry timer alone releases held banners, waiting while one is showing; streak markers are written on show. Lesson: the celebration queue is subtle (six review passes). Change it only with the Chromium suite.
- **v3.922 BL-178, QA F7 (PR #566, stacked on #565):** `renderProfileSummary` puts the facts in one `<span>` with no leading dot. Its review found three more BL-177 issues, fixed on #565 (pulse on show, the clock pauses for Undo and the finish sheet, the guard clears only its own streak).
- **#565, #566 (Duo #567 on top) merged; v3.924 BL-179, QA F8 (PR #568):** the waiting worker reports its version (`GET_VERSION`); when it's the running build, the banner says the reload finishes the offline set-up. Lesson for SW tests: open the next page before closing the last one, or Chromium may activate the waiting worker. The Duo session now stacks on the builder's PRs (one stack).
- **BL-180, QA tooling note (PR #570, tooling, no version):** the harness's `toast-warmup-done-*` taps Log; `--toast` is 18/18 ok.
- **#568, #569, #570 merged. BL-209, audit section 4 (PR #572, tooling, no version):** the clinician's review prints the 15 audit questions (0.4 for the shared ones; program and day blocks for the rest). Lesson: quote the app's text word for word in clinician questions, not the audit's paraphrase. Next: UX-130 (the 50lvh fold fix).
- **v3.925 UX-130 (PR #574, stacked on #572):** upright, the fold is `--fold-y` (50lvh), read by `foldY()` through `#foldProbe`; Settings' bottom page runs from `--fold-y + 12px`. The harness's upright Duo is now the device's 669x869 with the fold injected at 475.5 (Chromium's lvh can't exceed innerHeight). Unverified on the device: the crease-guide photo.
- **UX-130 (#574) follow-up:** the cover keeps its fold result while a sheet holds the page (scroll-locked). **Flagged, not fixed:** `test-supplement-ink.js` failed once in a full run ("two supplements added through the real field: 1 !== 2", 402 dark) and passed on 3 reruns. It's timing-flaky, unrelated to the fold.
- **v3.926 UX-131 (PR #575, stacked on #574):** upright Today is two pages: the cover card (`::before`) ends at fold - 12, and the rows below sit on the ground in the Quiet palette. Lesson: resting, `.cover-rest` is `display:contents`, so selectors for its rows go through it, not `#upNext >`. Check text ink, not only geometry. #574 also took three review fixes: the fold is frozen only under the lock, `--fold-y` is set standalone only, and phones keep innerHeight / 2.
- **#575 merged (v3.926 live). v3.927 UX-134 (PR #576):** resting, the status strip is `--spot-deep`, and Quiet is excluded. Lesson for Playwright tests: keep anchors inside the `try/finally` that closes the browser, or a failing anchor hangs the run.
- **v3.928 UX-136 (PR #578, stacked on #576):** upright and standalone, the tab bar and the scroll-lock layers are placed in 100lvh, so nothing moves when a sheet opens. Lessons: lvh rules belong under `(display-mode: standalone)` (a browser tab's lvh isn't the visible height); don't write a selector whose text ends in `.nav-pills{` (source tests find the first one). Unmeasured: the open posture's lvh/svh.
- **v3.929 UX-137 (PR #580, stacked on #578):** upright, the sheet families are full-width bottom pages from fold + 12 (`calc(100% - var(--fold-y, 50%) - 12px)`), the coach panel has a height, and Save is sticky. Finish and recap are excluded (UX-140, waiting for the owner's pick).
- **#580 merged. v3.930 (PR #581):** the open posture's scroll-lock collapse is handled as upright (standalone). Lesson: under the lock, fix every height measured in dvh (the page, the sheets), not only the layers; in the open posture `--above-bar` isn't bar-relative.
- **v3.931 UX-139 (PR #582, stacked on #581):** open-posture pages stand 24pt from the crease. Lessons: keep open-posture rules inside the open @media block (tests check that); a grid row confined to one column changes auto-placement, so make it span with a column-wide box instead; restate every geometry change in the [HINGE] block.
- **v3.932 UX-138 part 1 (PR #583, stacked on #582):** upright, the split tabs but Today are two pages (`isPagedLayout`, `syncSplitTop`). Lessons: check that a two-page tab really scrolls as two (a heavier `:has()` rule silently disabled the flex); don't restore a reading place across a layout with different scrollers without its own design (UX-138c); sandbox tests extract single functions, so guard new cross-calls with `typeof`; Playwright's `page.click` scrolls the element into view first.
- **v3.933 UX-138b (PR #585; #584 was merged into its stack base, not Branch-1):** upright, Progress is two pages while its lead shows (`syncAnalysisPages`, `pageSplit`, `analysisCardsRoot`). Lessons: in a fixed-height grid with no free space, `auto` rows give a scroller (the chip row) only its minimum size, so use `grid-auto-rows:max-content`; a rail built before the move must be rebuilt in a sabotage check, or the check proves nothing. Kept the lift chips the mock dropped; flag to the owner if they wanted them gone. Flaky under full-suite load once: test-view-switch-crossfade.js (its 200 ms Chromium timing); passed alone twice and on the full rerun.
- **Stacked PRs:** once the lower PR merges, retarget the next PR's base to Branch-1 straight away (`gh api -X PATCH repos/{owner}/{repo}/pulls/N -f base=Branch-1`). #584 was merged into its stack base and had to be reopened as #585.
- **v3.934 UX-138c (PR #586):** the reading place across the upright turn (`readingPage`, `pageLine`, `restoreAcross` in `wirePostureContinuity`). Lessons: only a scroll after a touch, wheel or key may mark the page you read (the app's scrollIntoView and resets must not); a failing Playwright test that never closes the shared browser hangs the whole file, so close it in a `finally`; when review passes keep finding edge cases in an add-on, card it (UX-138d) rather than grow the PR; a sticky element's `top` counts from inside its scroller's padding. Unverified on the Duo itself. Flagged, not fixed: the lead turning visible late during a turn resets Progress's pages (UX-138d's territory); a page with no cards restores by raw scroll (only Food/Care/History/Coach's top pages, which are cards themselves).
- **v3.935 UX-142 (PR #587, stacked on #586):** Progress's jump rail bleeds to the screen's edges at ≥ 560 not open; upright, Progress's bottom page is the screen's width so the rail isn't clipped. Lesson: a full-bleed child inside a scroller that clips sideways needs the scroller widened, not just its own margins.
- **v3.936 UX-141 part 1 (PR #588):** unfolded right pages open without a top rule. Part 2 (Progress's right column) needs an owner layout decision: grid placement alone either leaves a left gap (shared rows) or breaks the card pairing. #587 merged carrying #586 (one merge landed both).
- **v3.937 UX-140 (PR #590, on #588):** upright, the finish sheet and weekly recap are a stacked spread (top-level `fold-across` block before UX-136's). Harness states `port-finish`/`port-recap`. Unverified on the Duo.
- **UX-143 harness half (PR #591, tooling, into release-next):** `--duo` shoots 951x669 (`full-*`), every sheet upright, and the Settings invariance pairs. Diagnostics' "viewport seen" note waits for the owner's Go (a new stored key). First PR into release-next.
- **v3.938 UX-143 Diagnostics half (PR #592, into release-next):** "viewport seen" in Diagnostics' Screen row (last 5 readings). Owner's Go typed in this session. Stored in `localStorage['diag:viewport-seen']`, outside window.storage, because the backup exports every window.storage key but API keys. Tests that snapshot all of localStorage must leave out `diag:` keys (five were updated); a new such test needs the same filter or it will flake. When the owner sends a Screen photo, the readings answer the 587-vs-669 question.
- **v3.939 UX-141 part 2 (PR #593, into release-next):** unfolded Progress: the lead is the left column, the dashboard starts at the right page's top (owner-approved render). Note: the UX-139 header-narrowing rule carries two ids' weight (`:is(... #analysisExportBtn)`); a rule that must beat it needs the same (`:not(#analysisExportBtn)` here).
- **v3.940 UXR-5c (PR #595, into release-next):** the milestone banner is measured again when the cover or the header above it changes size. Lesson: a ResizeObserver on an element doesn't see it move; watch what sits above it too. The undo pill (`syncUndoToastClearance` without the banner) may have the same stale-measure exposure at launch: not seen, flagged.
- **v3.941 BL-183 (PR #596, into release-next):** RPE mode caps strength-range rows at RPE 8 (audit W1). First of 97z.
- **v3.942 BL-184 (PR #597, into release-next):** the 3-day Powerlifting volume rows are marked "(about 75%)": no top single, RPE 7 cap.
- **v3.943 BL-187 (PR #598, into release-next):** Pike Push-up (and Elevated Pike Push-up) rests 150 s as a compound and reads 1–3 RIR, not 45 s mobility and 0–2 RIR. BL-185 is held on `claude/auto-bl-185` (unbuilt as a PR): appending rows hides V-Taper focus Lateral Raise history and shifts builder overrides on trailing rows; it needs the owner's Go for a stored-data fix, and a fresh version when it goes.
- **v3.944 BL-188 (PR #599, into release-next, on #598):** Dip (Bar/Ring) cue 1 no longer says below the elbows; cue 3's level depth is the one depth.
- **v3.945 BL-190 (PR #600, into release-next):** the follicular and ovulation cycle cards' physical lines now say no reliable phase effect on strength or recovery (audit W7); the follicular carbohydrate claim is dropped.
- **v3.946 BL-192 (PR #601, into release-next, on #600):** Road, Running and Swimming overviews say pyramidal, not polarized (audit O1); the variants that cited the polarized model say mostly easy. BL-191 is held with BL-185 (appended rows: V-Taper focus history and override indices).
- **v3.947 BL-185 + BL-191 (PR #602, into release-next, on #601):** Bodybuilding rows added to trained days (6/7-day Push A Lateral Raise, Legs B Seated Leg Curl; 4-day Upper A Overhead Triceps Extension and Lateral Raise, Upper B Incline DB Curl) carry `keyByName`: slotIdOf keys them `f-<name>` (a V-Taper focus Lateral Raise's history is the same key) and renderWorkout puts them after focus and custom rows (no override index moves); a focus row of the same name keeps its place and the added row is left out. No stored writes (owner "Go with no data change"). Review fixes: the editor's program default, custom-row duplicates, parseExKey reads f- keys of added rows (History, PRs, volume) and never a numeric key at one, stale-install migrations skip added rows, the location index lists added rows at their name key, the editor matches a swapped added row by __originalName. Warnings: any future append to a trained day should use keyByName too; a sets edit on an added row is positional (as a custom row's); pre-existing and unfixed: custom (c-) and focus (f-) rows' history never reaches History, PRs or volume (parseExKey drops name keys), and a V-Taper focus Lateral Raise on a day that also has an added Lateral Raise now does reach it (shared key). BL-192b carded (Tips cards' polarized claim, needs auditor wording).
- **v3.948 BL-193 (PR #603, into release-next, on #602):** Desk Worker's short, overview, 9 rest-day notes and recommender reason state the premise as a model (audit O2); the notes name blood sugar.
- **v3.949 BL-194 (PR #604, into release-next):** the Bodybuilding deload tip says a lighter week lets fatigue clear, not that it prevents joint wear (audit O3).
- **v3.950 BL-195 (PR #605, into release-next, on #604):** the climbing shoulder tip and the Scapular Control masterclass no longer say balance work prevents impingement (audit O4).
- **v3.951 BL-196 (PR #606, into release-next, on #605):** Calf Raise and Standing Calf Raise cue a 1–2 s pause in the bottom stretch (audit O6).
- **v3.952 BL-197 (PR #607, into release-next, on #606):** the Strength 2-day overview says squat, press and pull get two sessions each and the hinge one (audit M1).
- **v3.953 BL-198 (PR #608, into release-next):** Strength 5/6/7-day Upper · Hypertrophy (d4) gain Cable Fly and Overhead Triceps Extension as keyByName rows (audit M2); no storage writes.
- **v3.954 BL-200 (PR #609, into release-next, on #608):** Nordic Curl cites the team-sport trial result instead of 'one of the best injury-prevention exercises'; Neck Bridges drops its safety-promise cue (audit M4).
- **v3.955 BL-201 (PR #610, into release-next, on #609):** interval repeats of 4 min or more rest 180 s (REST_BY_UNIT.intervalLong; audit M5); shorter repeats keep 90 s.
- **v3.956 BL-202 (PR #612, into release-next):** Hangboard Max Hang and Repeaters rest 180 s (REST_BY_UNIT.hangboard; audit M6); the estimate counts the same.
- **BL-203 held:** the per-muscle ledger needs auditor muscle mappings for ~48 bodyweight moves and a decision on counting reps-only sets; a program-based hide gate failed review.
- **v3.957 BL-204 (PR #613, into release-next, on #612):** Hot Yoga's 14 day notes (incl. the Yin day, from review) state heat's caution, not a ligament-injury mechanism (audit M8).
- **ENG-19 (test site):** built in `JdaBeast5/platestep-test` (mirror.py, test_mirror.py, .github/workflows/mirror.yml; commit d9b8010 in the builder's clone, a copy in its scratchpad); not pushed: auto mode blocked the first push to that empty repo and the Pages POST. The owner either approves both in the builder session or creates a first commit (so it can go as a PR) and sets Pages Source to GitHub Actions; then he types test.platestep.app as the custom domain.
- **ENG-20 (PR #614, on #613):** `test-walkthrough.js`, the robot walk-through, runs in check.sh (about 20 s). It must pass on release-next's head before a release PR is offered (§4b).
- **ENG-21 (PR #615):** the quick-undo procedure is in automation.md §4b, rehearsed on a scratch branch (3.938 back to 3.936: only the version lines and one What's New entry differ; check.sh green). test-footer-contrast accepts a three-part version (hotfix and undo stamps).
- **ENG-19 merged (platestep-test #1):** the test site mirrors release-next; it refuses to run on github.io. The owner sets test.platestep.app as its custom domain.
- **v3.958 BL-205 (PR #616, into release-next):** the Bodybuilding protein tip leads with the daily total (audit M9).
- **v3.959 BL-206 (PR #617, into release-next, on #616):** Pause Squat says 'the bounce out of the bottom'; Leg Press cue 2 no longer repeats cue 1 (audit M10).
- **v3.960 BL-207 (PR #618, into release-next):** L-sits rest 120 s and Dragon Flag 90 s (not mobility); the leg curls rest as isolation (audit M11). Flagged: leg curls still show the compound RIR band.
- **v3.961 BL-208 (PR #619, into release-next, on #618):** Mobility's overview, About this program intro and source line say 'improve your range', not 'change tissue' (audit M12). That closes the 23-item audit queue apart from the held BL-203 and the owner-gated BL-199, BL-189, BL-186, BL-210 to BL-212.
- **ENG-17 (PR #620, on #619):** the four flaky Chromium tests wait on real states (10/10 each under check.sh load). Watch for new flakes as the suite grows: test-walkthrough added load.
- **v3.962 BL-203(b) (PR #621, into release-next):** no-weight sets with reps or a hold count in Progress's weekly muscle ledger only (owner: 'tally only for now'); the volume adjustments are unchanged. BL-203(a), the ~48 muscle mappings, waits on the auditor. Carded BL-214 (needs-owner, stored data): added rows' saved overrides are lost when custom or focus rows change.
- **v3.963 BL-213 (PR #622, into release-next, on #621):** sets on custom rows, body-goal focus rows and **every row of a routine of your own** now reach History, PRs, Progress, volume and the CSV (read-only; past sets appear for the first time, so a record or a volume suggestion can change). The own-routine gap was found while building. Still unresolved: bonus a- keys.
- **v3.964 BL-215 (PR #624, into release-next):** peak-week bonus rows (a-<slug>) reach History, PRs, Progress, volume and the CSV, named from ACCUMULATION_ACCESSORY_POOL or the sets' stamp (read-only). All three BL-72 name-keyed slot kinds (c-, f-, a-) now resolve.
- **v3.965 BL-207b (PR #625, on #624):** leg curls read '0–2 RIR'; their drop cue, the cover's drop offer and the RPE 10 volume ceiling follow. Carded BL-216 (the volume check's lookup of an added row's override). **BL-214 is built and committed locally only** (claude/auto-bl-214, 42ad9a5, was v3.965), held until #623 merges or the owner types Go; it will be renumbered when pushed.
- **v3.966 BL-207c (PR #626, on #625):** max holds' session estimate counts the timer's 2-min rest (Front Lever, Handstand, Planche Lean, Lock-off). Carded BL-217 (named-slot history after a days-per-week change). BL-214 still local only, to be renumbered past 3.966.
- **v3.967 BL-214 (PR #631, on #626; changes saved data):** an added row's editor override saves under f-<slug>; an old position override reads as before and is carried over on the row's next edit. Its release is Undo-safe: no (an older release ignores name keys). BL-216 is now buildable.
- **v3.968 BL-216 (PR #635, on #631):** the weekly ±1 set check reads each row's override by the day's real layout (program, focus, custom, added). Carded BL-218 (long interval repeats' estimate and a row's own rest). Ready next: BL-217, BL-218.
- **v3.969 BL-218 (PR #636, on #635):** long interval repeats' estimate reads getDefaultRestSeconds (a routine row's own rest, the clinical rest). **BL-217 closed: not a bug** (every layout has d1-d7). Nothing ready is left from this run's cards.
- **v3.971 UX-144 (PR #639):** visualHeight() guards Coach's --coach-vvh and the chat panel's keyboard offset; re-read after the viewport heal (foldable option c). IDs: my BL-217 (closed) and BL-218 keep their numbers; BL-219 Copy report and BL-220 stop-reason guard are the coordinator's. Carded BL-222, BL-223.
- **v3.972 BL-219 (PR #640):** Copy report in App Health Check (diagReportText, copyText; diagDetail shared with diagRow). Next: UX-145 (corrected spec, #634), UX-146, BL-220, BL-221; then BL-222, BL-223, ENG-17b.
- **v3.973 UX-145 (PR #641, on #640):** lvhTrusted() and body.lvh-untrusted; five additions by design check (see the PR). Still unverified on the Duo itself.
- **UX-146 (PR #642, on #641; tooling only):** harness --duo-closed (461×678 @3, insets inferred). Ask the owner for a folded Diagnostics photo to replace the insets in DUO_CLOSED.
- **v3.974 BL-220 (PR #643, on #642):** schema calls that stop early say so before parsing.
- **v3.975 BL-221 (PR #644, on #643):** extractVideoFrames: refused play() at readyState 1 says so; seeking-gated timeupdate with a 1.5 s fallback; rVFC for a settled frame; probe timeout. **Unverified on an iPhone**; the CLAUDE.md fragile note stays. Next: ENG-17b, BL-222, BL-223.
- **ENG-17b (PR #646, test only):** the update banner test retries a relaunch whose GET_VERSION answer missed the app's 1.5 s window. Next: BL-222, BL-223.
- **v3.976 BL-222 (PR #647, on #646):** volumeRow:true on Powerlifting 3-day's two volume rows; isVolumeRow reads it. Next: BL-223.
- **v3.977 BL-223 (PR #648, on #647):** addedRowShown shared; the heads-up and fit checks skip an added row your own row stands in for. Carded BL-224 (saved-data migration for pre-3.967 removals). The build queue from the coordinator is done.
- **v3.978 BL-224 (PR #649; changes saved data, SCHEMA_VERSION 18):** v18 copies pre-3.967 added-row overrides (removals, sets, order) at their 3.966 position to f-<slug>; deletes nothing; holds the stamp on failure; the editor's Reset/Undo clear the position copy. Release 3 is Undo-safe: no.
- **v3.979 ENG-18 (PR #650, on #649):** What's New lists every unseen entry (five shown, the rest under 'And n more'). BL-224's Reset/Undo fix also landed on #649. Next: TOOL-04.
- **TOOL-04 (PR #651, on #650; tooling only):** the harness also waits for the celebrate/toast clearances to settle. Ready queue now empty apart from owner-gated items.
- **v3.980 BL-225 (PR #653):** bringDataSource(); the Home Screen copy's first run offers the Safari backup. Carded BL-230. Next: BL-226.
- **v3.981 BL-226 (PR #654, stacked on release-next after #653 merged):** startBackupExport(); Export now on the install hint and both backup reminders; the export handler runs one at a time. Carded BL-231. Next: UX-147.
- **v3.982 UX-147 (PR #655, on #654):** describeInstallMode(); 'Opened as' row in App Health Check; the copied report reads the same result. Carded BL-232. Next: BL-229.
- **v3.983 BL-229 (PR #656, on #655):** Copy report adds Storage and Backup lines. Carded BL-233. Next: BL-228 (saved data: diag:errors in raw localStorage).
- **v3.984 BL-228 (PR #657, on #656):** diag:errors (raw localStorage, outside backups) from an early error script; 'Recent errors' row and report lines. Review also fixed BL-226's export label on #654 (merged forward through #655, #656). Next: BL-227 (saved data).
- **v3.985 BL-227 (PR #658, on #657):** diag:last-version / diag:last-update (raw localStorage, outside backups); 'Last update' row and report line. Carded BL-234, UX-148, BL-230 case. Next: BL-212 (saved data; keep the damaged copy, delete nothing).
- **v3.986 BL-212 (PR #659, on #658):** findOrphanProfiles / restoreOrphanProfiles; 'Found on this device' in the picker; damaged list kept under trainingLog_user-list-damaged; nothing deleted. The coordinator's 7-item batch is complete (BL-225 merged; #654–#659 open, stacked in order). Ready afterwards: BL-230 (+ case), BL-231, BL-232, BL-233, BL-234, UX-148 (all low priority, from reviews).
- **v3.987 BL-231 (PR #660, on #659):** the v18 copy holds the stamp on a non-'not found' read failure. Also fixed on their branches: #657 scrub (nested quotes), #659 custom-programs. UX-148 card now test-only per the foldable session. Next (coordinator's order): BL-234 (check first), then BL-230.
- **BL-234 (PR #661, on #660; test only):** checked: no style program layout has an added row; pinned. Next: BL-230.
- **BL-230: not shipped.** A position-only design was tried; review found it ambiguous, with new regressions. The card now records the findings and needs a design decision (a copiedFrom marker, and who wins at builtins+j). The same review found a BL-228 TDZ bug: fixed on #657's branch, merged forward through #661 (502/502 at the tip).
- **UX-148 (PR #662, on #661; test only):** pinned the body class observer re-sync. Next: BL-233, then BL-232.
- **BL-233: closed after the check, no change.** Named history keys carry no day count, so the card's fallback would regress every focus or custom row on a non-default day count. The card records why.
- **v3.988 BL-232 (PR #663, on #662):** a 3 s wait after one in-seek tick without rVFC (not in the first 100 ms). Device check flagged. #659 fixed again (medical logs), merged forward. Carded BL-235 (P2). Queue after this: BL-230 (needs a design decision), BL-235 (ready).
- **v3.989 BL-235 (PR #664, on #663):** loadMuscleSetAdjust reads a damaged custom list as none; renderWorkout guards the call. The fix commit 0f83a6b cherry-picks onto claude/release-3.979 (500/500 there). Carded BL-236. Note: I ran git stash once by mistake, in a scratch worktree, on my own cherry-pick; I dropped it right away and the stash list is empty.
- **v3.990 BL-237 (PR #665, on #664):** form feedback 5000/medium/90s with {wholeAnswer:true} (a non-end_turn stop throws). Carded BL-240 (first numbered BL-238). Flagged the unescaped err.message in the Coach video banner.
- **v3.991 BL-238 (PR #666, on #665):** MAX_VIDEO_MB 40 (~40 s at 1080p) before any video element; card names it; diag:coach-video-reading explains a mid-read reload when Coach is shown. Next: BL-239.
- **v3.992 BL-239 (PR #667, on #666):** card asks for one fixed side-on angle with the phone propped up; prompt allows for a moving camera. #666 fixed (coachVideoReadingNow), merged forward. Queue: BL-240 (photo comparison budget, ready), BL-236 (P3), BL-230 (after Jan 5).
- **v3.993 BL-241 (PR #668, on #667):** escaped the Coach video banner, and the reload note's size. Carded BL-243. Next: BL-240.
- **v3.994 BL-240 (PR #669, on #668):** photo comparison 4000/medium/90s with wholeAnswer. Queue: BL-243 (P3), BL-236 (P3), BL-230 (after Jan 5).
- **v3.995 BL-243 (PR #670, on #669):** five more AI banners escaped (all seven now). Carded BL-244 (P2). Next: BL-236.
- **v3.996 BL-236 (PR #671, on #670):** cleaned reads, a kept copy (custom-ex-damaged:<key>) before the first save, the save skipped when the copy or a read fails. Queue: BL-244 (P2), BL-230 (after Jan 5).
- **v3.997 BL-244 (PR #672, on #671):** createNewUser guards the damaged copy (only stops when profiles were found). #671 got caller-wide failure reporting. Queue: BL-230 (after Jan 5). Nothing else ready from this batch.
- **v3.998 UX-138d (PR #674, on release-next):** Progress's place kept across the lead's appear/hide, upright; reuses wirePostureContinuity's lines and restoreAcross. Device line for the release PR is no-regression.
- **ENG-23 (PR #677, test only):** quick-start walk added. Carded BL-252, BL-253. Next: BL-245 (saved data).
- **v3.999 BL-245 (PR #679, on release-next, saved data, Undo-safe: yes):** the import handler snapshots the profile first, writes back the old values when any write fails (no reload), and moves photos only after every data write succeeded. Next: BL-246.
- **v4.000 BL-252 (PR #682, on #679, saved data, Undo-safe: yes):** saveCustomExercises does not count a copy held only in the spill as kept (the ENG-2 spill check). Next: BL-246.
- **v4.001 BL-246 (PR #683, on #682):** the restore confirm adds the sessions line (file vs device, counted by the shared exLogSessionDates) and takes verifyBackupFile's newer-schema warning. Next: BL-254.
- **v4.002 BL-254 (PR #684, on #683):** CLINICAL_HELD_STYLES + CLINICAL_NEXT_STAGE beside MEDICAL_STYLES; medicalStyleOpen reads the saved medical-style (or, with none, active-program medical → obesity); default is the first open style; selector disables held ones "(coming soon)" with one line in #medicalHeldNote; recommendation filtered. Releasing = empty the list. Next: BL-247.
- **v4.003 BL-247 (PR #685, on #684):** describeUseSoFar/checkUseSoFar: a "Use so far" row and report line after Backup (first set, sessions, last 7 days, last backup, own routine/built-in, imported history). Counted from workout-time, as First month. Next: BL-248.
- **v4.004 BL-248 (PR #686, on #685):** the install hint's last sentence says why (Safari can clear a website's saved data…). Next: UX-149.
- **v4.005 UX-149 (PR #687, on #686):** renderOnboardingCard adds "Save a backup" (done on last-backup, Export now = startBackupExport) once the first set is in. Meal row kept. Next: BL-249.
- **v4.006 BL-249 (PR #688, on #687):** SILENT_SWITCH_NOTE on Apple touch devices: every interval group's line (after any ready words) and Settings' rest-alert note. Next: BL-253.
- **v4.007 BL-253 (PR #689, on #688, saved data, Undo-safe: yes):** startRoutine and makeImportedRoutine record a failed create's key (adoptCustomDayIds gives the draft the new day ids) so the retry goes through updateCustomProgram. Next: queue empty of ready non-owner items except BL-255 (after BL-230) and BL-230 (after Jan 5).
- **v4.008 BL-256 (PR #NNN, on release-next):** confirmLeaveHeldStyle asks before leaving any held style (next stage included). Next: wait (BL-230/BL-255 after Jan 5).
