# Duo review, every page and sheet (against v3.924, origin/Branch-1 2d1cb36)

Review and proposal only. The mock and harness changes were made in scratch copies; the diffs here are for reference, not patches.

Builds on `../README.md` (UX-130 to UX-135; UX-131's two pages are approved by the owner).

**Files** (all under this folder):
- `upright-dark-now-vs-proposal.png` and `upright-light-now-vs-proposal.png`: every tab and sheet at 669x869, now beside the proposal. The cyan band is the fold, 463.5–487.5.
- `sideways-dark-now.png` and `sideways-light-now.png`: every tab and sheet at 951x587, insets 0/84/34/0, with the fold band at x 463.5–487.5.
- `proposal-mock-index.diff`: the mock CSS/JS. It hard-codes `--fold-y:475.5px`; it's a mock, not a patch.
- `harness-scratch.diff`: what I changed in a scratch copy of the harness.
  - `DUO_PORT` is 669x869.
  - The crease check sits at 475.5 upright.
  - `DUO_SET=tabs` adds side-*/port-* states for 7 tabs and 8 sheets.
  - The fold band is drawn on each shot.

The mock doesn't include Progress's or Learn's right-page detail, or the upright finish/recap spread; those need renders (marked below).

Owner photos were used for analysis only. They show a name and a goal, so they're never committed.

## Device evidence (v3.924)

Owner photos: upright for Food, Progress, History, Learn, Coach, Care, Today, and Today with Settings; sideways for every tab. Measured at 2.414 px/pt on the displayed image, which equals 2.103 on the 1407/2000 px originals.

1. **Upright, while the page can scroll, `position:fixed` reaches the glass's foot (951), even though innerHeight is 869.**
   - On Food, Progress and Today the yellow fixed layer and the tab bar run to 951. The bar sits at 864–951, inside the "82pt band".
   - Its 34pt indicator padding is at the real foot, so the icons sit at about 884–907.
   - The owner switched tabs between shots, so taps in the band register.
2. **With a sheet open, the fixed layer collapses to 869.** In Today + Settings, the yellow ends at 869 and magenta shows below. The cause is the scroll lock: `body.scroll-locked{position:fixed}` (index.html ~5612, applied by `syncScrollLock` ~52133). iOS then lays fixed elements out to svh.
   - So the tab bar (under the scrim) moves up 82pt and an undimmed page-colour strip appears under the sheet.
   - The v3.920 upright photo in the first review was this locked case, which is why it looked like a permanent band.
3. **"The settings shift things around" (owner): verified.**
   - Settings closed (13:14): Enter weight at 381–436pt, chips at 449–492, `fold-fits` false.
   - Settings open: the header, numeral and "Target" stay put, but Enter weight moves to about 408 (+27pt). The earlier open shot shows the 24px fold strip at about 463–487 with the chips under it. So `fold-fits` flips false → true when Settings opens.
   - Mechanism (from the code):
     - `syncScrollLock` adds `body.scroll-locked`;
     - `watchFoldAcross` observes `document.body`'s `class` attribute, so `syncFoldAcross` re-measures with the body `position:fixed`;
     - on iOS the measurement then lands on a fold of about 476 (≈ 50lvh), so the card suddenly "fits" and gets the push and the strip;
     - a second, latent error: under the lock `window.scrollY` is 0 while the body is offset by `top:-scrollY`, so `top = rect.top + scrollY` is wrong whenever the page was scrolled before the sheet opened.
   - Plus evidence 2: the bar jumps 82pt at the same moment.
   - Chromium doesn't reproduce either part (lvh = svh there; the coordinator's probe confirms `fold-fits` stays false).
4. **Sideways, the viewport isn't stable.**
   - At 11:48 it read innerHeight 587 / lvh 669, with a band below.
   - At 13:11–13:12 every tab read 669 / 669 / 669 (and `visualViewport.height` 0): no band, with the rail and the fixed layer filling the screen.
   - Upright has read 869/951 in every shot so far.
5. **Today upright on v3.924:** `fold-fits` is false (the `innerHeight/2` bug), so there's no stripe, but the chip row (449–492pt) straddles the real fold at 475.5. This confirms UX-130 and UX-131 as the first two items.
6. **Settings upright, v3.924:** the sheet's top edge is at 447pt and the grabber at about 455. So the sheet edge lies on the crease; the header row ("Settings / Done", about 489) just clears it. UX-130's `top:calc(50lvh + 12px)` fixes this.
7. **The other tabs upright:**
   - They are one column at full width, with about 32pt margins and no dead side gutters.
   - Long scrolling content crossing the fold is expected, and I don't flag it.
   - The Progress jump-rail strip's dark background starts at x 14.5pt and ends at 654pt, while content starts at 32pt. It's a half-bleed (it bleeds by the gutter but not by the 640 column's side margin), so it floats with an odd inset and fades at the right. Not intended: at 402 it's full-bleed, because the side margin is 0 there.
8. **Sideways, the tab photos (at 669) confirm:**
   - Two pages work on Learn, Coach, Care, History, Food and Progress.
   - Progress: the chip strip runs edge to edge (x 72 → 951), across the fold and under the clock column.
   - Progress: the lift chips are clipped at 464pt ("Overhead Press").
   - Progress: the right page is empty from about 350 to 455pt under "Quads", and empty beside the title.
   - Food: the Photo/Barcode/Describe/Suggest row is clipped at 464.
   - History, Learn and Food: the right page starts with a stray hairline at about y 22pt.

## Per page

Two terms used below:
- "Fold" means x 475.5 sideways and y 475.5 upright.
- "At rest" means scroll 0. Upright, only chrome and at-rest headers and controls on the fold count as problems.

### Tabs

| Page | Sideways (951x587 and 669) | Upright (669x869) |
|---|---|---|
| Food | **Problem (minor).** The two pages work. The action chip row and the category chips are cut hard at the page edges (464, 867), with no fade. Stray hairline atop the right page. | **Problem.** One column. At rest "Add a food" and its search field sit on the fold (457–471). Pages (UX-138): the day on top, Add a food on the bottom. The mock reads well. |
| Progress | **Problem.** The jump-rail strip spans both pages, the fold and the clock column. The lift chips are clipped at the fold. Right-column text starts flush at 487.5. Empty right page beside the title and under "Sets per muscle". | **Problem (minor).** The chart crossing the fold at rest is content, which is acceptable. The strip is half-bleed. Proposal: the lead on the top page, the dashboard on the bottom (UX-138, render); the strip fixed (UX-142). |
| History | **Works** (month left; the day and PRs right). Stray hairline. | **Problem.** At rest the month's second week sits on the fold, and the month alone fills the first screen. At 44pt cells it needs about 288pt, more than the top page's about 260. So the month goes on the **bottom** page (thumb reach), the selected day on top: owner's pick. |
| Care | **Works.** | **Problem (minor).** A form label sits on the fold at rest. Pages: log on top; resting and stretches on the bottom. |
| Coach | **Works** (composer at the left page's foot). | **Problem.** At rest the privacy line sits on the fold and the composer is mid-screen. Pages: the conversation and composer on top (the mock puts it above the fold); form feedback on the bottom. |
| Learn | **Works.** Stray hairline. | **Problem (minor).** A row sits on the fold at rest. Pages: search and Recently Trained on top; fundamentals and masterclasses on the bottom. |
| Masterclass | **Problem (small).** learnView scrolls 2px sideways (harness check 3: 382/380). The left page's chevrons touch 463. | As Learn. |

### Sheets

| Sheet | Sideways | Upright |
|---|---|---|
| More | **Works.** | **Works** (top about 528), but it's a 520pt centred card, not full width like Settings. |
| Coach sheet | **Works** (right page). | **Problem.** A 520pt card from y about 183 that crosses the fold with its header and intro. |
| Search | **Works.** | **Works** (top about 643); narrow. |
| Lift history | **Works.** | **Problem.** It crosses the fold (chart labels at 446–467). |
| Set sheet | **Works.** | **Problem.** Its top is at about 381, so the "185" stepper sits on the fold. |
| Settings | **Works.** | **Problem.** The top edge is on the crease (447 on the device), and opening it shifts Today (evidence 3). Fixed by UX-130 and UX-136. |
| Finish | **Works** (spread). | **Problem.** The phone sheet crosses the fold through the plate image. |
| Weekly recap | **Works** (spread). | **Problem.** It crosses the fold (451–470). |

**Odd background splits** (the class the owner flagged):
- the undimmed strip under an open sheet upright;
- Today's fold strip appearing only when Settings opens (evidence 3);
- Progress's half-bleed strip;
- the stray top hairline on three right pages sideways.

**Consistency with Today's two pages:** the proposal gives every split tab the same grammar, so the screen reads as one book:
- the top page is a sheet ending 12pt above the fold with 28px bottom corners;
- the fold is ground;
- the bottom page sits on the ground.

On Today the top page is the cover colour. Elsewhere it's `--surface-1`, the Quiet cover's surface, so it's the same object in a quieter colour. Every upright sheet lands on the bottom page.

## Shared rules (rather than a card per screen)

1. **The fold is 50lvh in both postures** (UX-130). Sideways the fold is vertical, so height never matters for it. Nothing may assume the band exists or is absent; anything in the band is lvh-relative and harmless when lvh = svh.
2. **Layout never depends on scroll-lock state** (UX-136). Opening a sheet moves nothing behind it.
3. **Upright sheet docking** (UX-137). Every sheet is the bottom page, full width, its top at `calc(var(--fold-y) + 12px)`.
4. **Upright pages** (UX-138). One predicate, `isPagedLayout()` = `isOpenPosture() || fold-across`, for the existing arrange functions. The same nodes stack instead of sitting side by side.
5. **Sideways, nothing crosses or clips at a page edge** (UX-139).

## Proposed backlog items (by value to Duo users)

UX-130 and UX-131 (first review) still come first.

Revisions to the first review's items:
- **UX-132 is replaced by UX-136.** While the page scrolls, the bar is already in the band (evidence 1), so the paint-only extension is needed only for the locked state, and the bar's jump needs a fix of its own.
- **UX-133** becomes a confirmation, not a blocker (tab switches show the band takes taps). It's folded into UX-143's Diagnostics note.
- **UX-135 is dropped.** The bar already sits at the glass's foot with its indicator padding where the indicator is.

The coordinator asked where the "settings shift" fix belongs. I made it its own card, **UX-136**, rather than folding it into UX-130 or UX-132, because it covers two mechanisms (the fold re-measure and the fixed-layer collapse) and holds for every sheet and tab, not just the fold maths. UX-130's acceptance gains one line pointing to it.

### UX-136: Opening a sheet moves nothing behind it (layout independent of the scroll lock) — S
- **Problem:** upright on the Duo, opening Settings (or any sheet) makes two things move:
  - Today's cover reflows: Enter weight drops about 27pt, a 24px dark strip appears at 464–487, and the chips go under it, because `syncFoldAcross` re-measures on the `scroll-locked` class change, under iOS's `position:fixed` lock, and `fold-fits` flips false → true;
  - the tab bar jumps up 82pt, with an unpainted band under the sheet, because the fixed layer collapses from 951 (lvh) to 869 (svh) while locked.
- **Owner's words:** "The settings shift things around for some reason."
- **Spec** (the `body.scroll-locked` convention itself stays as it is):
  1. `syncFoldAcross` returns early while `body.classList.contains('scroll-locked')`, keeping its last `fold-fits`, `--fold-push` and `--fold-at`. It measures the fold from UX-130's 50lvh probe, never `innerHeight`. When it measures, the card's document top comes from `rect.top + scrollY` only when unlocked.
  2. The tab bar (upright) and the rail (sideways) are anchored with `top:calc(100lvh - var(--nav-rail-h))` (rail: `top:0; height:100lvh`) instead of `bottom:0` / `inset`, under the Duo scopes (`fold-across`, `open-posture`). Their position is then the same locked and unlocked. In Chromium and on phones lvh = innerHeight, so nothing changes there.
  3. Overlays (`.sub-modal-overlay`, `.coach-fab-modal`, `.settings-modal`, `#setSheetScrim`) use `top:0; height:100lvh`. Bottom-anchored panels add `box-shadow:0 calc(100lvh - 100svh) 0 0 var(--surface-1)`, so nothing unpainted shows under an open sheet. `html{background:var(--ground)}` under the same scopes.
- **Acceptance (jsdom):**
  - With `FOLD_ACROSS_QUERY` stubbed and Today's cover rendered, record `fold-fits`, `--fold-push` and `--fold-at`. Then add `scroll-locked` to body and change the stubbed `innerHeight` from 869 to 951 (what iOS reports under the lock); after the observer's frame, all three are unchanged. Remove the class: still unchanged.
  - **Sabotage:** deleting the early return fails the test.
  - CSSOM: under `fold-across`, the `.nav-pills` rule's `top` references `100lvh`, and no rule keyed on `scroll-locked` changes `.nav-pills`'s `top`/`bottom`. Overlay rules reference `100lvh`, scoped to the Duo classes.
- **Acceptance (Playwright, harness at 669x869):** `port-today-*` and `port-settings-*` give identical `#upNextLog` and `.cover-chips` rects with Settings open and closed. The 402 and sideways states are pixel-identical.
- **Device check:** open and close Settings upright with Paint test on. Nothing on Today moves, the bar stays at 864–951, and there's no magenta under the sheet.
- **Depends:** UX-130 (the probe). **Render first:** no. **Status:** ready. **UX-130 gains:** "toggling `scroll-locked` doesn't change `--fold-y`'s measured value (see UX-136)".

### UX-137: Upright, every sheet is the bottom page — S
- **Problem:** upright, the coach sheet, lift history and set sheet cross the fold. More and Search clear it but are 520pt cards, so they don't match Settings' full-width bottom page.
- **Owner's words:** "Check the other pages as well, not just today tab"; "Yes, go with the two pages design."
- **Spec:** under `body.fold-across`, for `.sub-modal-overlay:not(.finish-sheet) .sub-modal-sheet`, `.calendar-modal-sheet`, `.coach-fab-panel` and `.set-sheet`:
  - `max-width:none; width:100%`;
  - `max-height:calc(100dvh - var(--fold-y) - 12px)`, with the content scrolling;
  - the coach panel uses `height` (not `min-height:62vh`), so its composer stays at the foot;
  - the set sheet's Save row is `position:sticky; bottom:0`.

  Finish and recap are excluded (UX-140).
- **Acceptance (jsdom/CSSOM):** with fold-across, each family's `max-height` references `--fold-y` and `max-width` is `none`. The phone (402) keeps 520/560. **Sabotage:** dropping the coach panel's `height` override fails the test.
- **Acceptance (Playwright, port-* at 669x869):**
  - in chat, exhistory, setsheet, search and more, the sheet's top ≥ 487.5 and its width = 669;
  - Save is visible without scrolling;
  - check 4 passes;
  - 402 and sideways are pixel-identical.
- **Depends:** UX-130, UX-136. **Render first:** no (Settings is the approved precedent; the proposal sheet shows it). **Status:** ready.

### UX-138: Upright pages for every split tab (Food, History, Care, Coach, Learn; Progress's lead) — M
- **Problem:** upright, each tab is one long column. At rest, headers and controls sit on the fold, and only Today has pages, so it reads inconsistently once UX-131 ships.
- **Owner's words:** as UX-137.
- **Spec:**
  - `isPagedLayout()` is used by `arrangeSplitsForPosture` (plus `learnView`, whose nav pane is already a `.split-primary`), `arrangeFoodForPosture` and `arrangeLearnForPosture`, and called on the `fold-across` change.
  - Upright:
    - `.wrap` is `height:100dvh`, a flex column;
    - the split is a flex column with `overflow:hidden`;
    - `.split-primary` is `height:calc(var(--fold-y) - 12px - var(--split-top))`, scrolling, with an 18px foot and a 24px fade mask;
    - `.split-secondary` has `margin-top:24px; padding-top:12px` and scrolls, with the bar's room at its end.
  - `--split-top` is measured in `syncFoldAcross`, written only on change (and not while locked, per UX-136).
  - The top-page surface is a fixed `body::before` (`top:0; height:calc(var(--fold-y) - 12px)`, `--surface-1`, radii `0 0 var(--radius-card) var(--radius-card)`, `z-index:-1`). The status scrim is `--surface-1` on these tabs.
  - Two exceptions, for the owner's pick:
    - History puts the month on the bottom page and the day on top.
    - Progress's lead (`#progressLead`) is the top page and the dashboard the bottom page. `isAppScroll`, the posture anchor and the jump rail learn the new scrollers, each with a test.
- **Acceptance (jsdom):** with `FOLD_ACROSS_QUERY` stubbed, `#logView` gets a `.split-secondary` holding `#foodAddPane`. Unstubbed, the phone order is unchanged (`test-learn-tab-card-order.js` and Food's order pin pass as they are). **Sabotage:** skipping the move-back fails the test.
- **Acceptance (Playwright at 669x869, dark and light):**
  - `port-{food,history,care,coach,learn}` pass check 4 at rest;
  - the pixel at (334, 450) is `--surface-1` and at (334, 475) is the ground;
  - Coach's composer bottom ≤ 463.5;
  - 402 and sideways are pixel-identical.
- **Depends:** UX-130, UX-131, UX-136, UX-137. **Render first: yes.** Show `upright-*-now-vs-proposal.png`, plus a History-month-on-the-bottom and a Progress render (to make); the owner picks History's order. **Status:** ready after the pick. It doesn't drop a feature or change stored data.

### UX-139: Sideways, nothing crosses or clips at a page edge — S
- **Problem:** Progress's jump-rail strip spans both pages, the fold and the clock column. The lift chips and Food's action row are cut at 464. Right-page text is flush at 487.5. The left page's chevrons touch 463. Learn scrolls 2px sideways on Masterclass.
- **Spec:**
  - Open posture: `.analysis-index` spans the left page only, still sticky in it.
  - Chip scrollers in a page get `mask-image:linear-gradient(to right, #000 calc(100% - 24px), transparent)`.
  - Both pages get a 12px crease-side inner padding, so content sits 24pt from the crease, like the cover card.
  - `#learnView`'s pane gets `overflow-x:clip` (F5 extended to Learn).
- **Acceptance (harness `--duo` at both 951x587 and 951x669):**
  - no text or tap target intersects 463.5–487.5;
  - `scrollWidth ≤ clientWidth` in every pane, side-masterclass included;
  - the strip's right edge ≤ the left page's right edge.
  - CSSOM: the mask is scoped to open posture. **Sabotage:** the old full-width strip fails the test.
- **Depends:** none (UX-143's 669 size for the second run). **Render first:** no. **Status:** ready.

### UX-140: Upright, the finish sheet and weekly recap as a stacked spread — M
- **Problem:** upright, both are the phone sheet and cross the fold. Sideways they are the approved spread (UX-90).
- **Spec:** under `fold-across`, `.finish-sheet > .sub-modal-sheet` is a column with `gap:24px`:
  - `.sheet-page-l` (the result) runs from the top (under the clock) to fold−12, with 28 radii and scrolling inside;
  - `.sheet-page-r` (what's next, the card and Share/Done) runs from fold+12 to the foot;
  - DOM order is unchanged.
- **Acceptance:** jsdom: the rules exist and the phone rules are unchanged; **sabotage:** dropping the gap fails the test. Playwright: port-finish and port-recap pass check 4; the left page's bottom ≤ 463.5 and the right page's top ≥ 487.5; Share and Done are visible.
- **Depends:** UX-130, UX-137. **Render first: yes.** **Status:** ready after the render.

### UX-141: Sideways right pages: no stray hairline, no empty bands — S
- **Problem:** History, Learn and Food's right pages open with a hairline at about y 22 (the first section's top rule). Progress's right page is empty beside the title and under "Sets per muscle" (about 350–455).
- **Spec:**
  - `.split-secondary > :first-child` (and Learn's and Progress's right-column first child) gets `border-top:0`.
  - Progress, open posture: the dashboard's second column starts at the top with a running head ("This week"), and the first Analysis group's cards fill it under "Sets per muscle". That's grid placement only.
- **Acceptance (Playwright `--duo`):** the right page's pixel row at y 22 equals the ground; the Progress right column has no gap > 48pt above the strip. CSSOM: the first-child rule.
- **Depends:** UX-139. **Render first:** no for the hairline; a small render for Progress's column. **Status:** ready (Progress's part after the render).

### UX-142: Progress's jump-rail strip bleeds to the screen edges upright — S
- **Problem:** at 669 the strip runs from x 14.5 to 654 while content is at 32. It's half-bled, with an odd inset and an early fade.
- **Spec:** at ≥ 560, not open posture, the strip's negative margins and padding add `var(--wrap-side-margin, 0px)`, as `.cover` does (index.html ~1292).
- **Acceptance (Playwright `port-progress`):** the background spans 0–669, the first chip's left equals the content's left (32.5), and 402 is pixel-identical. **Sabotage:** the old margins fail the test.
- **Depends:** none. **Render first:** no. **Status:** ready.

### UX-143: The harness and Diagnostics know every viewport case — S (tooling + Diagnostics)
- **Problem:** the device has given 951x587 and 951x669 sideways. Upright it gives fixed = 951 while scrolling and 869 while locked. The harness models one case per posture, and the trigger for 587 against 669 is unknown.
- **Spec:**
  - Harness: add a 951x669 `duo-full` set, `DUO_PORT` 669x869 with `--fold-y:475.5px` injected, the crease check at 475.5, and port-* states for every tab and sheet (as in `harness-scratch.diff`). Add an open/close-Settings pair per posture that asserts UX-136's invariance.
  - Diagnostics' Screen row adds "viewport seen": the last 5 readings (time, orientation, innerHeight, 100lvh, 100svh, scroll-locked, after launch or after rotate). Kept in `window.storage` with the diagnostics state, not in backups. This absorbs UX-133.
- **Acceptance:** the harness is deterministic across two runs at both sideways sizes. jsdom: the note keeps at most 5 entries with the stubbed values. **Sabotage:** not trimming fails the test.
- **Depends:** none. **Render first:** no. **Status:** ready. It doesn't change stored user data (diagnostics state, like the paint test's).

**Order:** UX-130 → UX-131 → UX-136 → UX-137 → UX-139 → UX-138 (after the owner's pick) → UX-142 → UX-141 → UX-140 (after the render) → UX-143. UX-143's harness half can go first, because it makes every later contact sheet honest. UX-134 (rest-state status strip) stays as carded.

None of these drops a feature, changes stored user data, or adds a dependency or runtime file. Suites to re-pin deliberately, with dated notes:
- `test-open-screen-2-0.js`, `test-duo-open-posture-layout.js`, `test-duo-open-posture-log-split.js`;
- whatever pins UX-128/129's fold maths (grep `fold-across` in `test-*.js`).

`test-learn-tab-card-order.js` must pass unchanged.
