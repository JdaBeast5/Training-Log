# Duo foldable design review (against v3.923; device photos on v3.920)

Review and proposal only. No app code changed. Renders: this folder (`now-*` = v3.923 in the harness at 669x951; `proposal-*` = the mock at the device's real 669x869; `proposal-mock.diff` is the throwaway CSS/JS used for the mock, with the fold hard-coded, not a patch to merge). Device photos: the owner's paint test on v3.920, 2026-12-25, sent in the foldable session (not committed: they show personal data).
- `now-v3923-669x951-*.png`: the harness's current `duo-port` states (v3.923).
- `proposal-669x869-*.png`: the proposal (B and C), shot by the harness at the device's real 669x869 viewport, from a throwaway scratch copy (`proposal-mock.diff` is the exact CSS/JS used; it is a mock, not a patch to merge: it hard-codes the fold at 475.5px because Chromium can't emulate lvh > innerHeight).

Measured from the photos (2853x2007 / 2007x2853 px at 3 px/pt): layout viewport 951x587 sideways, 669x869 upright; the screen is 951x669 / 669x951; an 82pt band at the screen's foot lies outside the layout viewport in both postures (100lvh reaches the foot, 100svh = innerHeight doesn't).

## A. What the photos show

### Sideways (951x587, v3.920)
Works:
- The rail is right. The tabs are bottom-weighted, Settings comes last, and the mark, search and coach are at the top. Nothing of the app shares the clock column.
- The whole cover card fits on the left page: the numeral, five chips in one row, Enter weight and the adjust button, with its rounded foot about 35pt above the viewport's end. F11 (Log set on screen unfolded) holds on the device.

Wrong:
- **Settings (v3.920 corner card):** it covers the right page from x≈430 to the screen's edge and runs under the status column, so **Done sits under the clock and battery ring**. It also hides the lift page you were reading. v3.923 docks it to the right page, which fixes this. Still to confirm on the device: its foot should end at 587 − 12, not run into the band.
- **The 82pt band:** the rail (`--surface-1`) stops at y 587 while the screen goes on to 669. In light mode that reads as a white rail cut short above a grey strip. In dark mode the step is subtle (#151516 against #0C0C0D) but still visible as a "short" rail.
- Minor: a stray full-width hairline crosses the top of the right page (y≈17pt, x 380–700) above "Squat". It is probably the detail pane's top border. Flagged, not specced here.

### Upright (669x869, v3.920)
Works:
- The single column at 640, the cover field running up under the clock, and the full-width tab bar are all correct for this shape.

Wrong, in order of how much it hurts:
1. **The odd split the owner means.** UX-128 paints a full-width 24pt stripe in `--ground` across the cover at the fold. In dark mode the stripe is the same near-black as the Log bar (`--cover-action` #0C0C0D) and starts exactly at Log's bottom edge (Log ends at fold−12, which is where the stripe begins). So **Log and the stripe fuse into one black "T"**: the button looks as if it pours into a slot cut through the card. Under the stripe there's a 73pt sliver of cover colour holding only the chip row, then the field changes again to the ground ("Rest of session"). That makes three colour bands in about 100pt, all square-cornered, and it reads like a flag rather than two pages. The hardware crease already divides the screen; painting a second divider on top of it doubles it.
2. **The fold is measured in the wrong place.** The real fold is at 475.5 (50lvh = screen/2). The code uses `innerHeight / 2` = 434.5, 41pt too high (`syncFoldAcross` ~51794, `showCreaseGuide` ~61048). In the photo the stripe happens to sit at about 463–487, which suggests `innerHeight` read 951 at the first layout and the later resize to 869 didn't re-measure. Either way, the result depends on timing.
3. **Settings:** the v3.920 card crosses the fold and covers half the cover. v3.923's bottom sheet is `height: calc(50% − 12px)` of an inset-0 overlay that is 869 tall. That puts its top at about 446.5, **29pt above the real fold**, so the sheet's header row lies across the crease.
4. **The foot holds nothing for 116pt (12% of the screen).** The tab bar pads 34pt for the home indicator inside the viewport (869), but the indicator is physically at the screen's foot (951), in the 82pt band. Under it is the band itself, painted only by the canvas.
5. **Rest state (seen in the harness, applies on phones too):** the status-bar strip (`.status-scrim`) stays the bright `--spot` while the resting cover is the deep `--rest-field`, so an 82pt bright band sits over the dark field (`now-…-port-rest-dark-duo.png`). The harness only shows it at duo-port, because 402 emulates no top inset.
6. **The harness can't see any of this.** `DUO_PORT` is 669x**951**, so `innerHeight/2` = 475.5 there and every geometry check passes. The device is 669x869. At 869, the harness's crease check flags the fold-dependent layouts (the mock run reports "Log set" across 422–446).

## B. Recommended upright fold treatment: two pages, the fold is the gap

I picked this over the two alternatives:
- **No stripe, one continuous field.** Quietest, but the colour change still falls mid-bottom-page, under a 73pt sliver of cover colour.
- **Two rounded cover-colour cards.** The bottom card would be a stubby orange strip of chips, which still reads as a split.

Spec (all scoped to `body.fold-across #upNext.fold-fits`, phone untouched):
- **The top page is the cover card.** The field is painted by `#upNext::before`: `position:absolute; z-index:-1; inset:0 0 auto 0; height:calc(var(--fold-at) − 12px); background:var(--cover, var(--surface-1)); border-radius:0 0 var(--radius-card) var(--radius-card)` (28px). It stays full-bleed at the top, under the clock, as now. `#upNext` itself becomes `background:none; isolation:isolate`.
  - Resting: `::before` takes `var(--rest-field)`.
  - Quiet: `::before` takes Quiet's `inset 0 6px 0 var(--spot)` box-shadow, and the card's own shadow goes.
- **Log sits inside the card, not on its edge.** Log's bottom = fold − 30, i.e. 18pt of field under it, the cover's normal bottom padding. In `syncFoldAcross`: `push = round(fold − 12 − 18 − natural)`.
- **The fold is ground, and nothing is painted there.** The 24pt from fold−12 to fold+12 is just the page background between two things. The `linear-gradient` stripe is removed.
- **The bottom page:** the rows after Log (`order` 3/4: chips, plate stack, adjust fields, warm-up, caution; resting: +30 s / Skip rest, steppers, the reason line) sit on the ground. They start at fold+12, the same line as the Settings sheet's top, via the `::after` spacer at 42px (18 + 24). They take the **Quiet cover palette**, already contrast-checked in both themes: `color:var(--text); --on-cover:var(--text); --cover-figure:var(--spot); --cover-action:var(--text); --on-cover-action:var(--ground); --on-rest:var(--text); --rest-track:color-mix(in srgb, var(--text) 12%, transparent)`. Done chips become `--text` fills, the ready chip a `--text` ring, the rest dashed `--text`. Rest of session follows on the same ground, so the bottom page is one surface.
- **Light and dark:** these are the same rules, since the tokens carry both themes. In light mode the red top page sits on #F3F3F1 with black done chips. In dark mode it sits on #0C0C0D with light done chips. See `proposal-669x869-port-today-{dark,light}-duo.png` and `…port-rest-dark-duo.png`.
- **When it doesn't fit** (`fold-fits` false), nothing changes from today.
- **Motion:** none added. The page split is static, and the existing Reduce Motion rules are unaffected.

## C. The fold position

- **One source of truth:** `--fold-y`, set to `50vh` and then `50lvh` under `@supports (height:1lvh)`, declared for `body.fold-across`.
  - On the Duo standalone, lvh = 951 = the screen. The layout viewport's top is the screen's top (`black-translucent`), so 50lvh = 475.5 = the crease.
  - It doesn't depend on `innerHeight`, so it's stable across the 951→869 relayout.
- **JS `foldY()`:** reads a hidden fixed probe (`top:0; height:var(--fold-y)`) and returns its height. Fallback: `innerHeight/2`.
  - `syncFoldAcross` uses it.
  - `showCreaseGuide`'s upright branch draws at `foldY()` (and ±12).
  - The Screen readout adds "fold 475.5 (50lvh) · screen/2 475.5", so the owner's next photo confirms it.
- **Settings sheet upright:** `position:fixed; left:0; right:0; bottom:0; top:calc(var(--fold-y) + 12px); height:auto` (replacing `height:calc(50% − 12px)`). That gives a 381.5pt-tall sheet whose top is exactly 12pt under the crease. See `proposal-669x869-port-settings-*.png`.
- **Harness:**
  - `DUO_PORT` becomes 669x869 (insets 82/0/34/0).
  - It injects `body{--fold-y:475.5px}`, because Chromium's lvh = innerHeight, so it can't model the band.
  - The crease check uses 475.5 instead of height/2.

## D. The 82pt band

What we know: the canvas paints there and 100lvh reaches it. Whether taps land there is unknown.
- **Safe first step, paint only, any posture:** under the two Duo queries (open posture and `fold-across`), extend the chrome into the band with a shadow copy of itself. Shadows aren't clipped by the bar's own `overflow:hidden` and don't move layout.
  - Tab bar upright: `box-shadow: 0 calc(100lvh − 100svh) 0 0 var(--surface-1)`.
  - Rail sideways: the same rule on the open-posture `.nav-pills`.
  - Where lvh = svh (phones in standalone) the offset is 0 and the copy is hidden under the bar. Also give the canvas the ground colour explicitly: `html{background:var(--ground)}` under the same queries, so the rest of the band continues the page. This doesn't change the paint-test colours, because Diagnostics overrides them.
  - Result: the bar or rail reaches the glass's foot, and the band stops reading as a strip.
- **Second step, only after a tap test says the band is dead:** reclaim the wasted home-indicator padding inside the viewport. Upright, use `padding-bottom:max(8px, env(safe-area-inset-bottom) − (100lvh − 100svh))` on the tab bar. That returns 26pt to content on the Duo and is a no-op on phones (lvh = svh). If the band **is** tappable, don't do this; move the tabs down into the band instead (a later item, render first).
- **The tap test the owner can run** (Settings > Diagnostics > "Tap test", 15 s): a fixed layer `top:0; height:100lvh`. Its bottom 82pt (y ≥ innerHeight) is split into five labelled cells.
  - Tapping a cell counts `pointerdown` events, shows the count and `clientY` in the cell, and keeps the last result in the Screen row.
  - The owner taps each cell, upright and sideways, then sends a photo.
  - Reading the result: counts > 0 mean the band is interactive; all zeros mean it's paint-only.
  - Nothing is stored beyond the session.

## E. Proposed backlog items (by value to Duo users)

### UX-130: The upright fold is where the glass folds (50lvh), for the cover, the crease guide and Settings — S
- **Problem:** upright, the code puts the fold at `innerHeight/2` (434.5 on the device) while the crease is at 475.5 = 50lvh. Settings' bottom sheet is `calc(50% − 12px)` of an 869pt overlay, so its top lands at about 446.5, across the crease. The crease guide draws 41pt too high. The harness's `duo-port` is 669x951, so it can't see the error.
- **Owner's words:** (photos, 2026-12-25) the paint-test readout: innerHeight 869, 100lvh 951. (Corrected 2026-12-29: the device reports `window.screen` as 461×678, the outer screen, even when open; "669x951" was inferred.)
- **Spec:** §C. `--fold-y` (50vh then 50lvh) on `body.fold-across`, and a `foldY()` probe reader used by `syncFoldAcross` and `showCreaseGuide`. The Settings panel upright is `position:fixed; top:calc(var(--fold-y) + 12px); bottom:0; height:auto`. The Screen readout adds the fold line. Harness: `DUO_PORT` 669x869, `--fold-y:475.5px` injected, crease check at 475.5.
- **Acceptance (jsdom):**
  - With `matchMedia` stubbed to match `FOLD_ACROSS_QUERY`, `innerHeight` 869 and the probe's rect stubbed to height 475.5, `syncFoldAcross` writes `--fold-at` from 475.5, not 434.5.
  - `showCreaseGuide` puts `.crease-mid` at `top:475.5px`.
  - **Sabotage:** restoring `window.innerHeight / 2` fails both.
  - CSSOM: `body.fold-across .settings-panel` has `top` referencing `--fold-y` and no `50%` height.
- **Acceptance (Playwright, harness `--duo`):** `port-settings-{dark,light}-duo` at 669x869 has the panel's top equal to 487.5 ± 1. `port-today-*` passes "no text across the crease (463.5–487.5)".
- **Depends:** none. **Render first:** no (the geometry is measured; `proposal-669x869-port-settings-*.png` shows it). **Status:** ready. **Device check:** the owner's crease-guide photo upright lands the cyan line on the crease.

### UX-131: Upright Today: two pages, no stripe; the fold is the gap between them — S–M
- **Problem:** the 24pt `--ground` stripe across the cover reads as an odd split. In dark mode it fuses with the Log bar into one black "T", and a 73pt sliver of cover colour under it changes colour again into Rest of session.
- **Owner's words:** "notice the background for the vertical view, there is an odd split in there."
- **Spec:** §B, exactly: the `::before` top-page card ending at `--fold-at − 12px` with 0 0 28 28 radii; Log's foot at fold − 30; the gradient removed; the `::after` spacer at 42px; the order-3/4 rows in the Quiet palette on the ground; resting and Quiet variants.
- **Acceptance (jsdom):**
  - With fold-across stubbed and `fold-fits` set, `#upNext`'s computed `background-image` is `none`.
  - The `::before` rule's height references `--fold-at` and has bottom radii equal to `--radius-card`.
  - `.cover-chips` resolves `--on-cover` to `--text`.
  - `syncFoldAcross` computes `push` with the extra 18. **Sabotage:** putting the gradient back, or dropping the 18, fails the test.
  - On the phone (402, query unmatched) `#upNext` keeps its background colour. This pins that phones don't change.
- **Acceptance (Playwright, harness `--duo` at 669x869, dark and light, ready / resting / Quiet / warm-up):**
  - `#upNextLog` bottom ≤ 475.5 − 30 + 1.
  - The pixel at (334, 475) is the ground colour.
  - The pixel at (10, fold − 14) is the ground (the rounded corner), and at (334, fold − 14) it is the cover field.
  - The first chip's top ≥ 487.5.
  - The 402 states are pixel-identical to the base.
- **Depends:** UX-130 (the fold line). **Render first: yes.** Show the owner `proposal-669x869-port-today-{dark,light}-duo.png` and the rest render, and ask "the set on the top page, the rest under the fold on the background?" **Status:** ready once the owner picks it (not a gate on data or features).

### UX-132: The tab bar and rail reach the glass's foot (the 82pt band, paint only) — S
- **Problem:** on the Duo, both postures, an 82pt band at the screen's foot lies outside the layout viewport. The tab bar (upright) and the rail (sideways) stop above it, so the foot reads as a strip under cut-short chrome.
- **Owner's words:** (paint-test photos 2026-12-25; the 82pt band shows magenta under the yellow viewport).
- **Spec:** §D step 1:
  - `box-shadow:0 calc(100lvh − 100svh) 0 0 var(--surface-1)` on `.nav-pills` under the open-posture and fold-across rules;
  - `html{background:var(--ground)}` under the same rules;
  - no layout change, no change to touch targets.
- **Acceptance (jsdom/CSSOM):** the rule exists only inside the two Duo scopes (body classes `open-posture` / `fold-across`), and the 402 base `.nav-pills` box-shadow is unchanged. **Sabotage:** unscoping it fails the test.
- **Acceptance (Playwright):** the 402 and `duo` states are pixel-identical to the base, since Chromium has lvh = svh and the copy sits under the bar.
- **Device check:** the owner's paint test shows the band under the bar or rail in `--surface-1`, not magenta.
- **Depends:** none. **Render first:** no. **Status:** ready.

### UX-133: Diagnostics "Tap test" for the 82pt band — S
- **Problem:** whether touches register in the band decides whether we can put the tab bar there or must only paint it.
- **Spec:** §D. A "Tap test" button beside "Paint test". For 15 s it shows a fixed `top:0; height:100lvh` layer whose part below `innerHeight` holds five labelled cells. Each cell counts `pointerdown` and shows `clientY`, and the Screen row keeps "band taps: n (y …)" for the session. Nothing is stored.
- **Acceptance (jsdom):**
  - Clicking the button creates the layer with five cells.
  - A dispatched `pointerdown` on cell 3 shows "1" and the event's `clientY`.
  - The layer is removed after the timer (fake timers).
  - **Sabotage:** not binding the listener fails the test.
- **Acceptance (Playwright, 402):** the button opens and closes the layer, and nothing scrolls sideways.
- **Depends:** none. **Render first:** no. **Status:** ready. **Then:** the owner runs it upright and sideways and sends the photos.

### UX-134: Resting, the clock's strip is the rest field, not the bright day colour — S
- **Problem:** the `.status-scrim` keeps `--spot` while the resting cover is `--rest-field` (`--spot-deep`), so a bright band sits over the dark rest field behind the clock. Seen at duo-port (82pt). It should be the same on any iPhone with a top inset, but that's not yet seen on a device.
- **Spec:** `body.today-cover:has(#upNext.is-resting) .status-scrim{background:var(--spot-deep, var(--surface-2))}`, after the day and Quiet rules. Quiet is unchanged (`--surface-1` on both).
- **Acceptance (jsdom/CSSOM):** with `#upNext.is-resting` and `day-red`, the scrim's rule resolves to `--spot-deep`. Not resting, it stays `--spot`. Quiet stays `--surface-1`. **Sabotage:** dropping `:has(...)` fails the test.
- **Acceptance (Playwright):** `port-rest-dark-duo`'s pixel at (334, 40) equals the field at (334, 200). The 402 states are pixel-identical, since there's no top inset there.
- **Depends:** none. **Render first:** no (`proposal-669x869-port-rest-dark-duo.png`). **Status:** ready.

### UX-135: Reclaim the tab bar's dead home-indicator padding upright (only if the band is dead) — S
- **Problem:** upright, the bar pads 34pt for an indicator that is physically in the 82pt band below the viewport. Together with the band, that's 116pt of foot with no content.
- **Spec:** under `fold-across`, `.nav-pills{padding-bottom:max(8px, env(safe-area-inset-bottom) − (100lvh − 100svh))}`. If UX-133 shows the band is tappable, replace this with a "tabs in the band" item (render first) instead.
- **Acceptance:** CSSOM: the rule is scoped to `fold-across`. Playwright: 402 is pixel-identical. Device: the bar is 58pt tall upright.
- **Depends:** UX-133's result (dead band), UX-132. **Render first:** no. **Status:** needs the owner's tap-test photo first (a measurement gate, not an approval gate).

Order: UX-130 → UX-131 → UX-132 → UX-133 → UX-134 → UX-135. UX-130 and UX-132 can go in either order. None of these drops a feature, changes stored data, or adds a dependency or a runtime file. Suites to re-pin deliberately, with dated notes: whatever pins UX-128's gradient and `innerHeight/2`, and UX-129's `calc(50% − 12px)` (grep `fold-across` in `test-*.js`).
