# Design vision: Plate & Press

Owner: design-engineer. Written 2026-11-07 against **v3.514**. Inputs: the owner's mandate (planning/README.md), `planning/research.md`, `roadmap.md`, `backlog.md`, `business.md`, `program-audit.md`, `PRODUCT.md` (inferred, see its header), the incumbent app in Playwright at 402×874 and 904×678, light and dark, and the impeccable, taste-skill (app screens), apple-hig and Emil Kowalski motion skills.

Mock-ups: `tools/design/*.html`, sharing `tools/design/world.css`. Renders: `tools/design/renders/`. Nothing in `tools/design/` is loaded by the app.

> **Status, 2026-11-07 (pre-D1 alignment, live v3.516).** The app is named **Liftnext** (v3.515) and wears the **Sash** icon, header mark and launch (v3.516). The owner chose Plate & Press for the app, with the race bib as the share card (`design-directions.md` §5–§6). The build order is `roadmap.md`'s unified sequence, not §7 below. Known gaps, tracked in `planning/alignment/design-engineer.md`:
> - **The day ink is not the data plate in live code.** `getDayPlateClass` (`index.html` ~26219) colours days by position from seven hues (`VIVID_PLATE_CLASSES`: red, blue, yellow, green, purple, orange, teal), ignoring each day's `plate` field. §2 and §3.2 below describe the intended rule, which still has to be decided and built (before MKT-03 and UX-05).
> - **R1 mock-up corrections: made 2026-11-08** (consensus gate G4), with the decisions since: the name **Platestep** and the Sash on cards, sets before tonnage (D15), plate-ink days via `dayInk` (D13), the `design-directions.md` §5 cover rules and marketing's bib notes. The list is in §5. Where a render and the backlog still disagree, the backlog wins.
> - **Mock-up name:** the mock-ups now print **Platestep** (owner, 2026-11-07, naming.md); the live app's display name is whatever `APP_NAME` says at the time.
> - Line numbers below are `index.html` at v3.514; re-grep before building.

---

## 1. North star

**Liftnext should feel like a coach handing you a loaded bar: the next set, already in plate colours, one tap from done.**

At the bar, between sets, the phone is a glance from a bench a metre away. The screen answers one question in under a second ("what do I lift now?") in type you can read without picking the phone up, in the colour of the plates you're about to load. Everything else (the program, the reasons, the history) is one step behind that answer, quiet, ruled, and exact.

Grand here means **scale and certainty, not decoration**. The answer is enormous; the chrome disappears; colour is ink printed in flat fields with a job, never glow. The mission sets the test for every decision: faster logging, clearer prescriptions, more motivating progress. A change that looks richer but adds a tap or hides a reason is rejected.

### What it must feel like
| Moment | Feeling | How |
|---|---|---|
| Opening on a training day | "I know exactly what to do." | The day's plate colour fills the top of Today as a printed field; the next set is the biggest thing on the screen. |
| Logging a set | Instant, physical, certain | One tap. The figure settles (a 120 ms press, a width-axis settle), the rest clock takes over the field. No modal. |
| Resting | Calm, counted | The spot field drains as the rest runs; the next set waits underneath with its adjusters. |
| A PR | Earned, not confetti | The screen floods with the day's colour once; the new best is set huge, with the arithmetic beside it. |
| Finishing | Closed, proud, brief | A one-screen result: sets, tonnage, bests, what changes next session and why. |
| The weekly recap | A printed page you want to keep | The week as a strip of plate blocks; three numbers; one sentence of coaching; a share card that looks the same. |

### What it must never feel like
- A dashboard of glass cards (the incumbent: blurred violet halos, gradient CTAs, glass pills, cards inside cards).
- A game: no streak guilt, no confetti, no badges, no XP. Motivation comes from the true numbers getting better.
- A social feed. No one else is in this app.

---

## 2. Decision record

- **Mode:** Operate. The world lends type, palette, density and one signature move; navigation and controls stay standard iOS patterns (bottom tab bar, sheets, steppers, segmented controls).
- **Direction:** *Plate & Press*: the calibrated plate colour code as printed spot inks. It is pinned by brief: the previous design-engineer run committed it in `tools/design/world.css`, and the product already owns it in data (`plate:'p-red', plateNum:'25'` on every program day, `index.html` ~9716; `--plate-*` tokens at 104–112). The owner's earlier taste-skill pilot (v3.275 comment at 626–630) already named it "the Olympic-plate colour this product owns".
- **Concept roll:** `impeccable concept-seed --scope direction --mode operate` ran this session, **seed:cb5e30efafc19f9d**. Grounded list by resonance: (1) the calibrated plate colour code, (2) the meet attempt card and three-light judging, (3) the Munich 1972 sports identity, (4) the box's chalk whiteboard, (5) sports-hall floor markings, (6) the stadium results board, (7) the paper training notebook (the literal reading of the name; the rut). The roll assigned (5). The brief-pinned direction (1) wins, per the skill's rule; the assigned world was not discarded but **raises** it (below). No decision page was served: this run is a subagent with no way for the owner to answer, so this choice is the owner's to overturn.
- **Raises kept from the roll** (discipline, not clothes):
  - *From sports-hall floor markings (assigned):* lines are the data. Charts are thin coloured lines on the ground, one line per series in its day's ink, never filled areas or boxes. Overlap is allowed and legible, as on a court floor.
  - *From the coded catalog sleeve (challenger, declined):* colour can stand in for words when the code is learned. The weekly strip spells the week in plate blocks; the label decodes it.
  - *From the variable-font specimen (challenger, declined):* one axis drives state. Archivo's width axis is the press: a logged figure settles from semi-condensed to condensed.
  - *From the lexicon (challenger, declined):* the header names where you are: "Set 2 of 4 · Bench Press" stays pinned while the session scrolls.
  - Declined outright: the design-annual plate section (registration marks are costume on a working screen), the convention catalog grid, the guide-map lobes.

---

## 3. The visual world

### 3.1 Scene, and light versus dark
A lifter under gym fluorescents or in a dim garage, phone on a bench, glancing between sets; and the same person at home in the morning checking the plan or logging breakfast. **Dark is the in-session default** (less glare, more battery on OLED, spot inks read hotter on ink); **light follows the phone** at home. Both are first-class; every token has a light value and every render is checked in both.

### 3.2 Colour: ink ground plus five spot inks
- **Ground and surfaces:** true neutral ink, not navy (`--ground #0C0C0D`, `--surface-1 #151516`, `--surface-2 #1E1E20`, rules `#29292C`). Light: chalk paper (`#F3F3F1`) with white surfaces. No gradients on grounds, buttons, cards or text. No glass, no blur, except the native-feeling sheet scrim.
- **Spot inks** (the plate code): red 25 kg / 55 lb, blue 20 kg / 45 lb, yellow 15 kg / 35 lb, green 10 kg / 25 lb, white 5 kg / 10 lb, and an "off" grey for rest days. Each is printed as a **flat field** with its own on-colour (`--on-red` etc.), checked for 4.5:1 text contrast.
- **The day sets the spot.** Each program day already carries a plate in its data (`plate`, `plateNum`). *(2026-11-07: the live app doesn't use it yet; see the status note at the top.)* That plate becomes `--spot` for the whole session: the Today cover field, the Log button, the rest field, the PR flood, the day's line in charts. One day, one ink. Two inks never compete on one screen except in the week strip and multi-day charts, where they are the data.
- **State colours** sit on top only where they mean something: `--positive` for a best or a progression, `--negative` for a regression or a missed target, `--warning` for a caution. Good/bad, never up/down.
- Retired: `--cta-gradient-*`, the violet chat FAB, blurred plate halos, glass fills.

### 3.3 Type
- **Display:** Archivo (variable, width 62–125, weight 100–900, OFL, to be self-hosted beside the app as `fonts/archivo-latin-wdth-wght-v1.woff2` if the owner approves UX-02; 90 KB). Used only for screen headlines and big figures, at 68% width (condensed) or 84% (semi). It is a grotesque with real competition-number energy; its width axis is the press move.
- **Text:** Geist (already shipped). Everything you read in sentences, labels, lists and controls.
- **Figures:** tabular lining figures everywhere; units smaller and grey ("160 lb").
- **Scale:** caption 12, meta 13, body 16, lead 18, title 22, headline 40 (display, condensed), sibling figure 34, answer figure 64, **cover numeral 150–176** (the next set only). The cover numeral is the one deliberate exception to the taste-skill "nothing over 48" app rule: it is read from a metre away, mid-set, and it is the screen's single answer.
- Geist Mono is retired from the UI (it was a costume); it stays for the build stamp only.

### 3.4 Material and depth
Printed, not lit. Flat fields of ink, 1px rules, one tone step between surfaces. Shadows only on what floats (sheets, the toast), with an offset and soft blur (`--float-shadow`). Radius: 14 for controls, 28 for sheets, 0 for the spot field (a printed bleed).

### 3.5 Iconography
One authored outline set, 1.75 stroke, 22–24 px, round caps, drawn in SVG (the incumbent's per-day pictograms survive as the day mark). No emoji anywhere in the UI (the incumbent puts emoji in program day labels; they move out of chrome into nothing).

### 3.5a The mark and the launch (added 2026-11-07)
- **Sash** (v3.516): the five inks as one rising band on an ink tile (`tools/design/icon/`, option B). It is the constant the daily colour lacks, and it belongs to this world: flat inks, no text, no glow, parted by ground so red and blue survive Tinted and Grayscale.
- Its fills are literal hex in the header mark and the launch (`#D42F25`, `#2C5BD8`, `#F2C200`, `#1E9E4A`, `#E6E6E2`, tile `#0C0C0D`). They equal the target `--spot-*` and `--ground` values. When UX-01 lands, a test should hold them equal, so the mark and the day inks never drift apart.
- **The launch still sits on the old world:** the dark launch paints `var(--aura)` (red, blue and violet halos) over `#050507`, the light launch two radial halos on `#F3F0EA`, and `manifest.json` says `#121417`. In this world the launch is the mark on flat `--ground` (`#0C0C0D` / `#F3F3F1`), and the manifest and `theme-color` match it. That belongs to UX-03.
- **The launch tells where the mark comes from** (UX-18, proposed 2026-11-17, prototype `tools/design/launch/prototype.html`): the Option A sleeve floats in, turns 60° so its plates lie on the -30° line, and the plates run out into the full-bleed Sash. Then the screen splits along the gap under the yellow band and the app opens out of the mark. It takes about 1.35 s to the app, using transform and opacity only. Reduce Motion gets the finished Sash and a cross-fade.

### 3.6 Data visualisation
- **Lines are the data** (raise from the court markings): 2 px straight lines, no area fill, no markers except the last point and a marked PR. One hue per chart, the day's spot ink or ink-grey; comparison series in `--text-3`.
- 3–4 faint gridlines, y ticks in their own lane, no legend for a single series, direct labels at line ends.
- **The plate stack** (signature move, below) is the load diagram everywhere a load appears large.
- **The per-muscle ledger** (BL-20/BL-30) is a row per muscle: a hairline target band and a bar in ink; under target in grey, inside the band in the day ink, over in `--warning`.
- **The week strip:** seven blocks in their plate inks; done = filled, planned = outlined, missed = outlined with a rule through, rest = off-grey.

### 3.7 The signature move: the plate stack
Wherever the next set's load is shown big, the bar is drawn beside it **loaded with the actual plates per side, in their competition colours and relative sizes**. The plates come from the person's own equipment profile (`getEquipment`, `BARBELL_STANDARDS` at `index.html:32700`, lb set 45/35/25/10/5/2.5) through a new greedy `platesPerSide` (UX-07). The old plate calculator is gone: only its comment survives at 31752 (flagged, not fixed). Colour by size: 45 lb blue (20 kg), 35 yellow (15 kg), 25 green (10 kg), 10 white (5 kg), 55 red (25 kg); change plates steel. 160 lb reads as a blue 45 and a white 10 and a 2.5 change plate. A lifter recognises the load before they read the number, and loads the bar without opening the plate calculator. It's functional (it replaces a tap) and only this product has it.

### 3.8 Motion
Tokens (Emil Kowalski): `--ease-out cubic-bezier(.23,1,.32,1)`, `--ease-in-out cubic-bezier(.77,0,.175,1)`, `--ease-drawer cubic-bezier(.32,.72,0,1)`; durations press 120, UI 220, sheet 420, moment 700 ms.
- **Frequent (every set):** the press. The Log button scales to .97 on press (120 ms); on release the logged figure's width axis settles 84%→68% and its set chip fills (220 ms ease-out). Transitions, not keyframes, so double taps retarget. That's all.
- **Rest:** the spot field shrinks with `transform: scaleY()` (linear, the rest length), composite-only.
- **Occasional:** sheets rise on the drawer curve (420 ms); view changes cross-fade 160 ms with no slide.
- **Rare (delight budget):** the PR flood (a clip-path circle from the Log button outward, 700 ms ease-out, once) and the finish screen's figures counting up (600 ms, once per session).
- **Reduce Motion:** every one of these becomes an instant state change, the rest field becomes a static fill with a number, the PR flood a cut. The existing `prefers-reduced-motion` handling is extended, not replaced.

---

## 4. Information architecture

The five destinations stay (they're tested and they're right), renamed to say what's in them, with the routing untouched (`VIEW_RENDERERS` / `showView()` keys stay `today`, `log`, `analysis`, `history`):

| Tab | Label now | Label proposed | One question it answers |
|---|---|---|---|
| `today` | Today | **Today** | What do I lift now? |
| `log` | Log | **Food** | What have I eaten against my target? |
| `analysis` | Analysis | **Progress** | Am I getting stronger, and is the plan working? |
| `history` | History | **History** | What did I do, and when? |
| more | More | **More** | Care, Coach, Learn, Settings |

Changes:
- **Today becomes the session.** The cover (day field + next set + plate stack) on top; the session's remaining work as a ruled list of exercises with set chips; Today's Priorities moves under the session, collapsed to one line ("2 notes · Readiness: shoulder resting"). The profile prompt, Training Style and Keep In Mind cards move to More (Training Style) and Progress (insights). Gym mode becomes unnecessary as a separate mode: the new Today *is* gym mode. It stays as a toggle until the owner approves retiring it (UX-17).
- **The floating chat button** goes into the header as a plain icon (it covers content today; see the 402 renders). That drops its drag, so it waits for the owner (UX-16).
- **Progress** leads with one lift's strength line and the weekly per-muscle ledger; the AI insights card moves below the evidence, with its key requirement stated (BIZ-06).
- **The tab bar** becomes opaque with a hairline, labels always on, the active tab in ink (not a white pill on glass).
- **Unfolded (the Duo's open screen, about 951×669 pt with the iOS status bar as an ~84 pt column on the right; inferred from the owner's v3.701 screenshots, to be measured on the device; see §10.1. The 904×678 used until 2026-11-30 was the wrong shape):** two pages either side of the crease. Left, the session (cover + list). Right, the selected exercise's history and plate stack (the incumbent already shows the lift's history there; it keeps that job). Every other tab follows the same left-page/right-page grammar, and the tabs move from the half-width bottom bar to a rail; see §10.

---

## 5. Signature moments

1. **The next set (Today).** `tools/design/today.html` → `renders/today-dark.png`, `renders/today-light.png`. A yellow day, with the dark-mode deep-ink cover and a dumbbell lift (no bar): `tools/design/today-yellow.html` → `renders/today-yellow-dark.png`, `renders/today-yellow-light.png`.
2. **Logging a set, then resting.** `tools/design/log-set.html` → `renders/log-set-dark.png`.
3. **A PR.** `tools/design/pr.html` → `renders/pr-dark.png`.
4. **Progress.** `tools/design/progress.html` → `renders/progress-dark.png`, `renders/progress-light.png`.
5. **The weekly recap.** `tools/design/recap.html` → `renders/recap-dark.png`.

**Corrections made 2026-11-08 (R1, my own B4, and the decisions since; consensus gate G4).** All renders are regenerated by `node tools/design/render.js` (Playwright Chromium; screens 402×874 at 2×, dark and light; cards 1080×1920 at 1×).
- `today.html` and `directions/a-today.html`: no "Intensification" (only "Week 3 of 5", F3); no "Readiness 72" (F2); the effort line is BL-10's `words` form for a strength-tier compound in default mode, "Stop 2–3 reps short; last set 1–2" (F8; RPE mode would print `rpeTargetFor`'s week-3 RPE 8.5 instead); "Holding at 160 until all 4 sets reach 6" (F7). The coach button sits in the header beside Settings (UX-16, approved in D2), and the day picker is the headline (UX-06b).
- The cover now meets `design-directions.md` §5 and UX-06/UX-07's criteria, checked in Playwright: no state colour on the field, meta text 15 px, a 16 px gap between Log and adjust, the Log button's top at y = 473 (< 480), a full-width bar (362 of 362 px) with the 45 against the inner collar. The reason line moved under the chips to make that room. The shared cover CSS lives in `world.css`.
- New `today-yellow.html`: a yellow day in the dark prints the cover in `--deep-yellow` with the numeral in the spot ink; in light mode it's the plain spot field.
- `pr.html`: "Heaviest weight yet" and "Bench Press, +5 lb over 155 (155 × 8 on Oct 24)", never "best" (F6); Bench next time holds at 160 (F7); the figures are Sets, Lifts, Time, with no volume (D15).
- `progress.html`: "Next session 160 × 5, held there until all 4 sets reach 6" (F7). The ledger is fractional, has a "10+" floor with no 20 ceiling, shows grey under the floor and the day's ink at or above it, caps the fill at the floor, puts no state colour on the numbers, and drops "Add 2 sets each" (R1.5, BL-20).
- `recap.html`: "Bench holds at 160 until all 4 sets reach 6" (F7); the Bench record is "Heaviest weight yet, +5 lb over 155" under "New records" (F6). The strip already followed the plate code (D13).
- `log-set.html`: meta text on the rest field at 15 px; later sets read "Set 3", "Set 4"; "Last time 160 × 5"; the reps-left choices are captioned with BL-10's words.
- Cards: `directions/c-card.html` is now MKT-16's session bib (see `design-directions.md` §3). `a-card.html` and `b-card.html` carry the Sash and Platestep, lead with sets, and no longer show total load.

Content in every mock-up is the app's own: Strength & Size (`programs.strength`), Day 1 Upper · Strength on the red 25 plate, Bench Press 4×4–6 leading, seeded history (Jordan, Bench 155×8 → e1RM 196 lb). Loads are computed from the app's own rules (Epley e1RM, RPE target table). Figures not in the seed (body weight trend, per-muscle sets) are plausible sample data, marked as such in each file.

---

## 6. Screen by screen: what changes and why

| Screen | Now | Proposed | Why (mission) |
|---|---|---|---|
| Today | 14 stacked glass cards; the next set is the 6th thing down; day picker of 7 glowing discs; floating chat button over content | Day field + cover numeral + plate stack in the first 60% of the screen; one Log button; the session list below; priorities collapsed | The answer in < 1 s from a metre away; one tap unchanged |
| Set logging | Set chip tap logs (good), Up-next card with fields, rest timer in a separate bar | Same one-tap chip; the cover Log button logs the ready set; rest takes over the cover field with a draining spot; adjusters (±5 lb, ±1 rep, RIR) beside the next set | Same tap count, enforced in tests; the adjusters move to where the eye already is |
| Workout complete / PR | Toast plus share card on canvas | A one-time flood in the day ink; the best set huge with the e1RM arithmetic; next session's change and why | Motivating with true numbers; "show the reason" |
| Progress (Analysis) | 13 collapsible cards led by an AI button | Leads with the strength line and the per-muscle ledger; insights after evidence; jump rail stays | Answer "am I getting stronger" first |
| History | Calendar + long list | Month of plate blocks (the week-strip grammar), sessions as two-line rows | Scan a month by colour |
| Food | Glass cards, gradient buttons | Same flows in the world's ink; recents on top (BL-18) | Speed |
| Weekly recap | Inside Analysis | Its own sheet each Monday and the share card redrawn in the same grammar | A moment worth keeping and sharing (MKT) |

---

## 7. How it ships

As 17 staged items, `UX-01` to `UX-17`, at the end of `planning/backlog.md`. *(2026-11-07: the order and splits below are superseded by `roadmap.md`'s unified sequence, builds 8 and 25–60: UX-06 and UX-09 are split into a/b, UX-14 moved up after UX-10, and UX-12, UX-13 and UX-15 come last.)* One version each, behind the same data and behaviour. The app is never half-redesigned: tokens arrive first as aliases (no visual change), then one version flattens the whole app at once, then each screen switches whole. *(2026-11-07: under the unified sequence this promise doesn't hold yet. Today switches at build 30, while Food and History wait until builds 58–59 and Gym mode keeps its glow until UX-17. That's about four weeks of mixed screens at one merge a day. The fix is proposed in `planning/alignment/design-engineer.md`.)*

| Step | Item | What changes | Status |
|---|---|---|---|
| 1 | UX-01 | Token set v2 as aliases; contrast of the target values tested | ready |
| 2 | UX-02 | Archivo display font file beside `index.html`, cached by `sw.js` | **needs-owner** (asset) |
| 3 | UX-03 | Flat ground everywhere: halos, glass and gradient buttons go | ready |
| 4 | UX-04 | Tab bar: opaque, icons and labels; Log → Food, Analysis → Progress (IDs and routing unchanged) | ready |
| 5 | UX-05 | The day publishes `--spot`, `--on-spot`, `--spot-deep` | ready |
| 6 | UX-06 | Today's cover: the next set huge, one Log button, chips | ready |
| 7 | UX-07 | The plate stack (new `platesPerSide`) | ready |
| 8 | UX-08 | Rest on the cover; steppers and "reps left" (stored as RPE) | ready |
| 9 | UX-09 | Finish screen with the PR flood and "Next time" | ready |
| 10 | UX-10 | Progress leads with the strength line (then BL-20's ledger) | ready |
| 11 | UX-11 | Weekly recap sheet with the week strip | ready |
| 12 | UX-12 | History as a month of plate blocks | ready |
| 13 | UX-13 | Food in the world's ink | ready |
| 14 | UX-14 | Unfolded two-pane Today (904×678) | ready |
| 15 | UX-15 | Dead CSS sweep of the old look | ready |
| 16 | UX-16 | Coach button into the header (drops the draggable FAB) | **needs-owner** (drops a feature) |
| 17 | UX-17 | Retire Gym mode once Today does its job | **needs-owner** (drops a feature) |

Without UX-02, every item still ships: `--font-display` falls back to Geist 800 and the cover numeral drops to about 120 px.

Constraints held: single file, no build step, `APP_VERSION` = `sw.js VERSION` per item, jsdom tests plus a Playwright visual check per item, Reduce Motion, 44 pt targets, AA contrast and VoiceOver names kept or improved. Share-card visuals belong to the marketing items (MKT-03, MKT-07); the design-engineer reviews their renders against this world.

## 8. Open questions for the owner
*(2026-11-07: 1–4 are bundled into the owner's D2 in `pitch.md`, still open. 5 is answered: the owner chose Plate & Press.)*
1. Ship the Archivo display face (90 KB woff2, OFL) beside `index.html`? (UX-02)
2. Move the floating chat button into the header, losing its drag? (UX-16)
3. Retire Gym mode once the new Today replaces it? (UX-17)
4. `PRODUCT.md` was inferred from the planning files, not from an interview with you. Please confirm or correct it.
5. The concept roll assigned a different world (sports-hall floor markings). This vision kept the plate world because it's already in the app's data and the earlier run committed it. Say so if you'd rather see the alternative.

## 9. Self-critique of the mock-ups (what to watch when building)
- **The cover numeral is the one rule broken on purpose** (app screens normally cap figures at 40–48 px). It is justified only while it is the single answer on the screen. If a second huge number appears on Today, one of them is wrong.
- **Red is the hardest ink.** At `#D42F25`, white is 4.9:1. Any tint over the red (the chip fills) must be re-checked; the first mock-up's tinted ready chip was 4.1:1 and was fixed by keeping it transparent with a border.
- **White plates on chalk** vanish in light mode. They need a rim (`--rule-strong` inset), as a real white plate has.
- **The ledger needs words.** Done versus planned isn't readable from the bars alone, so the sentence above the bars says it. It carries no advice: adding sets is BL-31's or BL-39's job, not a link on the chart (summit R1.5).
- **Sample data** in the mock-ups is labelled in each file's head comment: other lifts' loads, the session totals and the per-muscle sets. Only the program structure, the plate code and the Bench history come from the app and its seed.
- `impeccable detect` on the mock-ups is clean except: Geist flagged as overused (kept, because it already ships and is the text face only), row and stepper padding (deliberate: 64 px steppers fill edge to edge), and the hatched missed day (state, not decoration).

---

## 10. Foldables (iPhone Duo and others)

Added 2026-11-30 against **v3.701** by the design-engineer, from the owner's eight screenshots of the Duo unfolded (dark theme: Progress ×3, Today, Food, History, Coach, Learn) and the question "what could we do to improve the experience further on the Duo or any foldable". It is written for the business manager to turn into roadmap and backlog items. Proposal IDs here are `F1`–`F21`; they get `UX-nn` numbers (next free: UX-74) when itemised.

Mock-up: `tools/design/foldable/open-screen.html` (`?f=today|food|coach`), rendered by `node tools/design/foldable/render.js` into `tools/design/foldable/renders/`. `contact-sheet.png` puts the live v3.701 app at the real geometry beside the proposal. Nothing in `tools/` ships.

### 10.0 What it should feel like

**Open, it's a book at the bench: the left page is what you do now, the right page is why and what's next. Fold it and you're holding the same place.**

- **Two pages, one spine.** Each pane is a phone-width page with its own running head. Nothing you read or tap sits on the crease, and nothing floats across it.
- **The answer never scrolls.** Unfolded, as folded, Today shows the next set and **Log set** without a scroll. Today it doesn't (§10.2, D5). That is the single most important foldable fix for the mission: faster logging.
- **Chrome lives at the edges, not across a page.** The device takes the right edge for its status column; the app's own chrome takes the left edge, and the two pages sit symmetric about the crease between them.
- **Folding changes the layout, never your place.** It keeps the set you're on, the day you opened, the text you typed and the sheet you had open.
- **The device is the ground truth.** Chromium is a model of it; three of the defects below don't reproduce there.

### 10.1 What the screenshots show (the geometry)

The screenshots are 2853×2007 px. At @3x that's **951×669 pt**, and the layout math confirms it. On Today, Food, Progress and Learn (scale 1), every edge matches the open-posture rules evaluated at a 951 pt viewport, provided the right inset is about 84 pt:

| Edge on the device | Measured (pt) | The CSS that predicts it | Predicted |
|---|---|---|---|
| Tab bar, right edge | 463.6 | `18 + (951 − 36 − 24) / 2` (`--open-col-w` ignores the inset) | 463.5 |
| Left pane, right edge | 430.8 | `18 + (951 − 18 − 84 − 24) / 2` | 430.5 |
| Right pane, left edge | 454.6 | the same, plus the 24 pt gap | 454.5 |
| Header and right pane, right edge | 867 | `951 − 84` | 867 |
| Tab bar, top | 580 | Chromium, 951×669, insets right 84 and bottom 34 | 580 |

So, inferred (not measured; F1 measures it): **viewport 951×669, right inset ≈ 84 (the status column: clock, location, battery ring), bottom ≈ 34, top 0, left 0**. The 62 pt right inset assumed in the first Chromium repro is too small. The physical crease is presumably at the panel's middle, 475.5 pt (50vw), because the status column is drawn inside the viewport.

**History and Coach are about 2.6% larger than the other tabs.** On those two screenshots, every element is ×1.026: the bar ends at 475.5, not 463.5, and the labels are bigger. That is a visual-viewport zoom, not a different inset. It isn't iOS's focus-zoom, because every input is forced to 16 px (`input, select, textarea{font-size:16px !important}`, `index.html` 557). The cause is unknown: possibly a pinch. It is what puts the cog under the clock in those two shots (877 × 1.026 ≈ 900, and the status column starts at about 880). F1's readout settles it.

**Wrong sizes on record:**
- `tools/visual/harness.js` `SIZES` and this file used 904×678 (a 4:3 shape; the Duo is about 1.42).
- The `[OPEN POSTURE]` comment in `index.html` (~5505) says "about 890x626pt on the iPhone Duo".

That comment is flagged, not fixed (no drive-by); F2 corrects the harness.

### 10.2 The defects, with causes

Reproduced in Chromium at 951×669 with the right and bottom insets emulated (`Emulation.setSafeAreaInsetsOverride`, harness fixture) unless marked **device only**.

| # | What the owner sees | Cause | Fix |
|---|---|---|---|
| D1 | The cog under the clock (History, Coach) | `.settings-cog{right:-10px}` puts the header's last button 10 pt past the gutter, so it ends at 877 pt against a status column that starts at about 880. Any zoom (History, Coach) pushes it under the clock. | F4 |
| D2 | "ıis week" (Progress), "ov 24" (History), "/hat needs attention" (Today) | Not clipping: the **tab bar covers them**. `--open-col-w` is `(min(100vw, --wrap-max) − 36 − 24) / 2`, which ignores `--gutter-r`. So the bar, the date bar and the floating layer are 445.5 pt wide while the left pane is 412.5: the bar reaches 463.5, 9 pt into the right pane (which starts at 454.5). | F3 |
| D3 | The right pane's text starts on the crease | Two equal columns centre their gap on the **column's** middle (442.5), not the **screen's** (475.5), once the right inset shifts the column. The right pane's first 21 pt sit on the crease. | F6, or F9 |
| D4 | "Ɔf 2313 cal", "Ξaten", "\dd a food" (Food, left edge) | The left pane scrolls **sideways**. `.split-primary{overflow-y:auto}` makes `overflow-x` auto too, and the first card's collapse chevron (`#nutritionChevron`, and History's `#historyLogChevron`) overhangs the pane by 2 pt (scrollWidth 426 against clientWidth 424). A diagonal swipe drifts the pane about 2 pt and clips the first letter of every line. | F5 |
| D5 | Today's big target and Log set, Food's quick-add chips and Coach's input are cut off | Vertical budget. Today's header takes 237 pt (title, meta line, streak, date bar) and the bar plus its gap take 111, so the left pane's visible window is **321 pt (y 237–558), less than half a phone's**. **Log set sits at y 641–711**, off screen until you scroll the pane. Food's search is at y 763. | F10, F11, F9 |
| D6 | **Device only:** on Progress the tab bar rides up to the top of the screen while scrolling, then off it | Not reproduced in Chromium (the bar stays at y 580 after a 729 pt page scroll). Progress is the only tab that scrolls the *page* on the open screen, because Analysis is a dashboard and not a `.posture-split`. Candidates: WebKit's fixed positioning under a zoomed or panned visual viewport (see the 1.026 zoom above), or the page-scroll and pane-scroll models alternating as tabs switch. Not assumed. | F1 diagnoses; F14 removes the page scroll |
| D7 | Every pane is cut off at the bottom by "Platestep v3.701 · schema v9" | The unfolded footer is fixed under the right pane (20 pt + the inset), and the left pane's height formula assumes it. | F8 |
| D8 | "8 weeks in a row" spans both panes, over the crease | `#celebrateBanner` (from `triggerCelebration`) is full width. Sheets already dock to the right pane (v3.505); the banner doesn't. | F7 |
| D9 | Wasted space: Today's right pane has a 237 pt empty band beside the header; the cover field is mostly empty; Learn's lower half is empty; History's month is 128 pt per row | The header spans both pages but only fills the left. The cover is sized for a phone screen, not a pane. Learn's right page has no default content. The calendar cells scale to the pane's width. | F10, F11, F15, F16 |
| D10 | Tabs inconsistent with each other | D1's zoom on two tabs, and Progress's different scroll model. | F1, F14 |

Two stale references, flagged for the next backlog spec refresh rather than edited here:
- **UX-14 and UX-21 name `test-foldable-tabletop.js`, which no longer exists** (it went with Gym mode).
- The `[OPEN POSTURE]` comment's 890×626.

### 10.3 Navigation on the open screen

The geometry decides this: **669 pt of height is the scarce resource and width is the plentiful one**. The device already owns an 84 pt column on the right, so a band of chrome across the bottom is the costliest place to put the tabs.

| Option | Height it costs | Crease and status column | Thumb reach (two hands on a book) | Pane width | Verdict |
|---|---|---|---|---|---|
| **Now: half-width bottom bar** (v3.498) | 111 pt from the left page only | Overhangs the left pane by 33 pt (D2); reads as an unfinished half-bar | Left thumb, good | 412 left / 412 right, gap off the crease (D3) | Keep only as the stopgap (F3) |
| Full-width bottom bar | 89 pt from both pages | Crosses the crease; must stop at the status column | Spread over 849 pt; the centre tabs are a stretch | 412 / 412 | No: the costliest option in the scarce dimension |
| Bar in the right pane | 89 pt from the right page | Fine | Right thumb | 412 / 412 | No: it moves the cost rather than removing it, and sheets already dock there |
| Top segmented control | 50+ pt from both | Its right end runs into the clock | Poor: top centre of a 951 pt screen | 412 / 412 | No |
| **Left rail, 72 pt** (F9) | **None** | **Balances the status column**: 84 left (rail + 12) against 84 right, so the pages are **symmetric about the crease** | Left thumb at the edge; tabs bottom-weighted under it | **379.5 / 379.5** | **Recommended** |

**Why the rail now, though v3.498 rejected a sidebar.** That comment assumed a 116 pt sidebar and no right inset, which left a 300 pt session pane. With the real geometry, a 72 pt rail gives two 379.5 pt pages, wider than a 375 pt iPhone (the cover already fits 320, per UX-73). It returns 111 pt of height to the left page and fixes D2 and D3 by construction. It is also the standard large-screen pattern: iPadOS's compact sidebar and the navigation rail on Android's foldables.

**The rail's contents.** From the top:
- the mark (home);
- search and coach (moved from the header, so no app chrome shares the clock's row);
- space;
- the five tabs, bottom-weighted (Today, Food, Progress, History, More; icon and label, 44×54 pt each);
- Settings last.

The order, labels, `aria-label`s and `VIEW_RENDERERS` routing don't change: this is CSS on the same `.nav-pills` and header buttons inside the open-posture block, with no DOM move. More opens beside the rail. The floating layer (rest and undo pills, UX-61) sits at the left page's foot.

**The rail's width follows the inset:** `clamp(64px, env(safe-area-inset-right) − 12px, 96px)`. The pages stay symmetric if the measured inset isn't 84. Where both insets are 0 (an Android passport foldable), `[HINGE]` keeps the crease clear. If the Duo can be used rotated 180° (the status column on the left), the rail should take the side opposite the column. F1 tells us whether that happens.

### 10.4 Each tab on two pages

The pattern is list/detail where the tab has a list, and now/next where it has a task. Each page has its own running head, so the right page starts at the top of the screen instead of under the left page's header.

| Tab | Left page | Right page | What changes, and why (screenshot) |
|---|---|---|---|
| **Today** | Running head (name · program, streak), "Today" with the date stepper beside it on one row, then the cover sized to the page (the numeral at 120, the set chips and **Log set** on screen), then the session list | The lift you're on: name, plate stack, e1RM line, last sessions, cues (UX-14, unchanged) | The Today screenshot: "5 reps" fills the field while Log set is off screen; the right page opens on a 237 pt empty band. F10 and F11 fix both. The profile line ("6'2" · 245 lb · recomp") leaves the open header; it's in Settings. |
| **Food** | **The day:** calories left, the four macros, Eaten, then water and bodyweight as one-row strips | **Add to today:** search, recents chips ("Add from yesterday", saved foods), results with +; the grocery list as a row at the end | The Food screenshot: "Add a food" and its chips sit at the left pane's bottom, under the bar, while the right page holds the grocery list. Adding is the task; it gets a page (F12). The cards move with `arrangeLearnForPosture`'s existing pattern, so the phone order doesn't change. |
| **Progress** | The lead (UX-60's two columns stay) | (the dashboard's second column) | The dashboard scrolls inside itself like every other tab, so the page never scrolls unfolded (F14: consistency, and the likely end of D6). The index chips stick under the lead. A table-of-contents layout (index left, cards right) is the later option, and the owner's call, because UX-60 was his pick. |
| **History** | The month at ≥ 44 pt cells (not 128), then that month's sessions as rows | The selected day (exists), then the PR timeline | The History screenshot: the calendar alone fills the left page (F15). |
| **Coach** | The conversation, newest at the foot, the **composer docked at the page's bottom** (the Messages pattern) | Form feedback; the key and medical disclaimers as one line, not two cards | The Coach screenshot: the input is under the bar, and two disclaimer cards push the form below the fold (F13). |
| **Learn** | Library search, Recently trained, the fundamentals index (as now, `learnNavPane`) | **Never empty:** the opened exercise or technique shows here in place of a sheet; by default, the first lift of today's session | The Learn screenshot: a large empty lower half (F16). |
| **Sheets, More, Settings** | More opens beside the rail | Sheets dock here (v3.505, unchanged); the milestone banner joins them (F7) | D8 |

### 10.5 Continuity across fold and unfold

What exists, and works:
- `wirePostureContinuity` anchors the reading line and restores it in whichever scroller holds it (v3.509);
- `renderExerciseDetail` and `syncTodayChrome` re-render on the `OPEN_POSTURE_QUERY` change;
- `arrangeLearnForPosture` moves Learn's cards and back;
- `test-duo-posture-continuity.js` covers the anchor.

What to add (F17, F18):
1. **Keep the selection, not just the scroll.** Folding with History's Nov 24 open shows Nov 24 on the phone, scrolled to. Learn's open exercise becomes its phone sheet. Food's half-typed search keeps its text and focus. Where a selection isn't stored yet, it goes in `window.storage`, as the active view already does.
2. **An open sheet survives the change.** It re-docks between the right pane and the phone's bottom edge; it doesn't close and lose input.
3. **No motion on the switch.** For one frame after the media-query change, transitions are off, so `expand-wrap` and the sheets don't animate from their old geometry. Safari only reports a resize, after the fact, so there's no unfold animation to choreograph (View Transitions can't be started before the browser repaints). The right feel is instant and in place.
4. **The rest timer, the undo pill and the cover state carry straight through.** They already do; the item adds a check.

### 10.6 Premium touches, and what iOS allows

What a home-screen web app on iOS can and can't use:

| Capability | iOS Safari / home-screen app | Consequence |
|---|---|---|
| Device Posture API (half-open, tabletop) | No | A half-open mode can't be detected. It can only be offered (a button). |
| Viewport Segments (`horizontal-viewport-segments`, `env(viewport-segment-*)`) | No (Chrome on Android: yes) | Keep `[HINGE]` for Android. On the Duo, the crease is assumed at 50vw and checked by F1's crease guide. |
| Hinge angle | No | — |
| `visualViewport` (keyboard height, zoom) | Yes | Keyboard-aware panes; the zoom readout. |
| HTML drag and drop on touch | Yes, since iOS 15 (long press) | Possible, but see P4. |
| `getUserMedia` and `MediaRecorder` in a home-screen app | Yes on current iOS; the camera permission can be asked again per launch | A propped live form check is possible (P3). |
| Screen Wake Lock | Shipped in Safari; behaviour in home-screen apps needs a device check | Bench mode keeps the screen on, if it works there. |
| Keyboard placement | OS-owned, full width at the bottom | "The keyboard on the bottom half" doesn't apply to a book fold. We keep the focused field and its results above the keyboard instead (F21). |

Proposals, by value for cost:
- **P1 (F19): the signature moments as a two-page spread (M).** The finish sheet and the weekly recap open as a book spread. On the left page, the result: the week strip, three numbers, the best set huge. On the right, "Next time" and why, and the share card as it will look. It's the one place where open is better than folded, not just bigger, and it costs layout only (UX-09 and UX-11 own the content). Render it for the owner first.
- **P2 (F20): Bench mode, offered not detected (M).** A "Prop it up" control on the open Today. The left page becomes the next set at full height with the rest countdown; the right becomes the cues and the form video; Wake Lock if it works. It is for the Duo stood half-open on a bench like a book. Ask the owner whether he props it up before building.
- **P3: a propped live form check (L, later).** The camera preview on one page, the countdown and cues on the other, recorded with `MediaRecorder` into the existing feedback flow. It's a new capture path with permission friction on iOS, so it's parked until P2 shows propping is real.
- **P4: drag between pages (M, low).** Drag a food result onto the day, or a History session onto Today to repeat it. Honest assessment: a + tap is faster and more accessible, so only Food's, and only if the owner asks.
- **F21: keyboard-aware pages (S).** When `visualViewport.height` drops, the page that owns the focused field keeps the field and its results or thread above the keyboard. It belongs inside F12 and F13.

Not worth it on iOS: anything driven by hinge angle, automatic tabletop detection, and split-keyboard layouts.

### 10.7 Tooling and measurement

- **F1, the Screen readout (S, app):** a "Screen" row in Settings → Diagnostics (`runDiagnostics`, `diagRow`) reporting:
  - `innerWidth×innerHeight`;
  - `devicePixelRatio`;
  - `screen.width×height`;
  - `visualViewport.scale` and its offsets;
  - the four safe-area insets, read from a probe element padded with `env(safe-area-inset-*)`;
  - whether `OPEN_POSTURE_QUERY` and the viewport-segments query match;
  - orientation.

  Plus a **"Show crease guide"** button that draws, for ten seconds, a hairline at 50vw and the two pane edges. The owner photographs it folded and unfolded, in each orientation he uses. The row also runs on the phone (harmless). This turns every "inferred" in §10.1 into a measurement and is the first item to build.
- **F2, the harness (S, tooling only):**
  - add a `duo` size (951×669, overridden by F1's measurements) with the safe-area insets emulated through CDP `Emulation.setSafeAreaInsetsOverride` (right 84, bottom 34 until measured);
  - draw the status column and the crease on the contact sheet;
  - print a geometry report per tab: the bar within its pane; no button inside the right inset; no pane with `scrollWidth > clientWidth`; no text box across 50vw ± 12; Today's Log set above `innerHeight − inset-bottom`.

  Keep `904` as the generic 4:3 passport-foldable size, so existing backlog states (`*-904`) stay comparable, and add the Duo's front screen once F1 has measured it.
- **WebKit:** D6 is Safari-only. Playwright's WebKit (D10, waiting on the owner) is the only way to try reproducing it off the device.

### 10.8 The items

All CSS work is inside the existing open-posture block or `[HINGE]`. On the phone, every 402 harness state must stay pixel-identical; each item says where that's not literally true. Each item gets one version, a jsdom test plus a sabotage check, and the F2 harness at `duo`, light and dark.

| ID | Item | Size | Priority | Verify | Depends | Status to propose |
|---|---|---|---|---|---|---|
| F1 | Screen readout and crease guide in Diagnostics | S | P0 | jsdom: the row renders the stubbed values (`innerWidth`, DPR, `visualViewport`, probe insets); sabotage: drop the inset probe. Device: the owner's screenshot. | — | ready |
| F2 | Harness: `duo` size, emulated insets, overlays, geometry report | S | P0 | The report runs for real in the PR; deterministic across two runs (TOOL-01's criteria) | — | ready (tooling) |
| F3 | Chrome matches the panes: `--open-col-*` and `--open-col2-*` from the grid's real gutters (`--gutter-l`, `--gutter-r`) | S | P0 | CSSOM: the tokens reference `--gutter-r`. Harness: bar right ≤ left pane right; sheets inside the right pane. Sabotage: the old expression. | — | ready |
| F5 | Panes never scroll sideways: `overflow-x:clip` on `.posture-split > .split-primary`, with UX-23's 12 pt "now"-rule reach kept | S | P0 | CSSOM in jsdom; harness: `scrollWidth ≤ clientWidth` on every split pane in all six tabs. Device: Food's first letters intact. | — | ready |
| F4 | Header buttons stay out of the right inset (open posture: the cog at `right:0`, the others follow) | S | P0 | Harness: rightmost header button ≤ `100vw − inset-right`; CSSOM. Device: the cog clears the clock. | (absorbed by F9 if that ships) | ready |
| F10 | One row of chrome per page: the open header shrinks to the left page (title row with the date stepper and streak; profile line hidden), and the right page starts at the top with its running head | M | P0 | Harness: right page top ≤ 40; Today's left page ≥ 440 pt tall at `duo`. jsdom: the header's open rules. Risk: the header is global; move it with the marker pattern `syncTodayChrome` and `arrangeLearnForPosture` use, not a new layout layer. | F3 | ready |
| F11 | Log set on screen unfolded: the cover sized to the page; UX-67's action band pinned to the page's foot, not the screen's | M | P0 | Harness at `duo`: `.cover-log` bottom ≤ `innerHeight − inset-bottom − 12` in the ready, resting, warm-up and drop-offer states, with no pane scroll. `test-cover-band.js` re-pinned only for the open block, with a dated note. | F10 (fits with the bar; comfortable with F9) | ready |
| F9 | The rail (§10.3) | M | P1 | Harness: rail at `[0, 0, rail-w, 669]`; pages symmetric about 50vw ± 1; every rail target ≥ 44 pt. jsdom: tab order, `aria-label`s and routing unchanged; 402 untouched. | F3, F10 | **owner's pick** against keeping the bar (contact sheet); not a dropped feature |
| F13 | Coach: the composer docked at the left page's foot, the thread above it; the disclaimers as one line | S–M | P1 | Harness: the composer visible at first view; with a simulated `visualViewport` height drop, it stays above it (F21). jsdom: the send flow unchanged. | F3 | ready |
| F12 | Food: the day on the left, adding on the right (cards moved on posture change, phone order pinned) | M | P1 | jsdom with `matchMedia` stubbed: the search card's parent is the right page; unstubbed, the phone order equals today's (sabotage: skip the move-back). Harness: the search above y 200. | F3 | ready |
| F14 | Progress scrolls inside itself unfolded, like every other tab (the page never scrolls) | S–M | P1 | Harness: `scrollY` stays 0 after a wheel scroll; the bar fixed. **Device:** D6 gone. `test-analysis-collapse.js` and the jump rail's tests pass. Note: `isAppScroll` (~44575) knows only `.posture-split` and its `.split-primary`, so the posture anchor and the jump rail's scroll-to must learn the new scroller (`#analysisView`), each with a test. | F1 (confirm D6 first) | ready |
| F7 | The milestone banner docks to the right page like the sheets | S | P1 | CSSOM; harness: `#celebrateBanner` inside the right column | — | ready |
| F6 | The gutter on the crease (50vw), if the owner keeps the bar | S | P2 | Harness: no text box across 50vw ± 12 | F1's crease photo | ready (moot with F9) |
| F8 | The build stamp at the end of the right page, not a fixed strip | S | P2 | `test-open-screen-2-0.js` (the footer height pin) re-pinned with a dated note; harness: no fixed element over pane content | — | ready |
| F15 | History: a compact month, with that month's sessions under it | S | P2 | Harness: cell height 44–56; the month and ≥ 3 session rows on the left page | — | ready |
| F16 | Learn: the right page never empty (the opened item in place of a sheet; default, today's first lift) | M | P2 | jsdom: open posture puts the item in the pane, folded opens the sheet (sabotage: always the sheet) | — | ready |
| F17 | Folding keeps the selection: the day, the item, the typed text, an open sheet | M | P2 | Extend `test-duo-posture-continuity.js`; harness resize `duo` → 402 → `duo` with the selection asserted | — | ready |
| F18 | No transitions for one frame on the posture change | S | P3 | jsdom: the class is set and cleared on the media-query change; Reduce Motion unaffected | — | ready |
| F19 | The finish sheet and the weekly recap as a two-page spread | M | P2 | Owner render first; then jsdom (the open layout's rules) and the harness | UX-09, UX-11 | ready after the render |
| F20 | Bench mode ("Prop it up") on the open Today | M | P3 | Owner question first; device check for Wake Lock | F11 | needs a yes from the owner on the use, not a gate |
| F21 | Keyboard-aware pages | S | inside F12, F13 | As F13 | — | — |

None of these drops a feature, changes stored data, or adds a dependency or a runtime file. The one standing caution: three suites pin the open layout's maths (`test-open-screen-2-0.js`, `test-duo-open-posture-layout.js`, `test-duo-open-posture-log-split.js`), and `test-foldable-hinge.js` pins `[HINGE]`. Re-pin them deliberately, with dated notes, never silently.

### 10.9 Ranked, for the business manager

1. **F1: the Screen readout and crease guide.** Every number in §10.1 becomes a measurement, and D6 and the History/Coach zoom get diagnosed. S.
2. **F2: the harness at the Duo's real shape, with insets and overlays.** Every later contact sheet shows what the owner sees. S, tooling.
3. **F3: the bar, date bar, floating layer and sheets match the panes.** Ends the "clipped" text on Today, Progress and History (D2). S.
4. **F5: the panes stop scrolling sideways.** Ends Food's clipped first letters (D4). S.
5. **F4: the header leaves the status column.** The cog stops colliding with the clock (D1). S.
6. **F10 then F11: one row of chrome per page, and Log set on screen unfolded.** The mission item: you can log a set without scrolling (D5, D9). M + M.
7. **F9: the rail,** after the owner picks it from `tools/design/foldable/renders/contact-sheet.png`. It frees the band under the bar, centres the pages on the crease and settles navigation. M.
8. **F13 and F14: Coach's composer on screen, and Progress on the pane model** (the device-only bar drift). S–M each.

Next after those: F7, F12, F17, F8, F15, F16, then the premium F19 and F20.

### 10.10 Questions for the owner (answered 2026-11-30)

All five are answered (owner, 2026-11-30, recorded in `backlog.md` → "Design (UX): foldables" → "Owner's answers, 2026-11-30").

1. ~~**Rail or bar?**~~ **The rail** (F9, UX-82 option A): "Go with your recommendation". F6, the gutter on the crease with the bar kept, isn't built. F10 (UX-79) builds to the rail renders.
2. ~~Did you pinch History and Coach?~~ **No** ("no I did not"). So the 2.6% zoom is a defect to find, not user zoom. It isn't focus auto-zoom (every input has the 16 px floor). F1 (UX-92) measures `visualViewport.scale` per tab, and the cause becomes its own item once the readout shows it.
3. ~~Bench?~~ **Not tried yet** ("I have not tested it, so revisit"). F20 (UX-91) and the propped form check wait until he has.
4. ~~Rotated with the clock on the left?~~ **No**: "if you rotate the phone, the screen does too, clock is always on the right side." The rail stays on the left, with no mirrored variant.
5. ~~The version line?~~ **Yes**: it ends the right page unfolded and stays in Diagnostics (F8, UX-84).

Also answered the same day: the foldable fixes go ahead of the held migrations (roadmap 72g–72q); the owner wants a render of the two-page finish and recap (F19, UX-90), which the design-engineer makes after F11 (UX-80) ships; and he'll send F1's readout and a crease-guide photo once UX-92 ships.

### 10.11 What still needs the real device

- The true viewport, DPR, safe-area insets and the front screen's size (F1).
- Where the crease is: 50vw or not (F1's guide).
- Progress's bar drift (D6), before and after F14.
- The 1.026 zoom on History and Coach. The owner didn't pinch, so it's a defect whose cause is still unknown.
- Food's sideways drift (D4) after F5.
- The keyboard's height unfolded (F21).
- Screen Wake Lock in a home-screen app (F20).
- The feel of the rail under the thumb, propped and in hand.

## 11. The rest band reads as a timer (2026-12-08, against v3.794)

**Where this comes from.** The owner sent two phone screenshots of Today resting, on two different days: "is the color difference at the top on purpose or what am I missing? Seems to be on multiple days." He chose to keep a countdown band but make it read as one (his option 2; "leave it" and "remove it" were rejected).

**Why v3.794's band doesn't read as a timer** (`.cover-drain`, UX-08 v3.597, index.html:890):
- **Where it sits.** It runs along the cover's top edge, under the status bar and above the date row, about 180 px from the numeral it measures. Nothing ties the two together.
- **What it looks like.** It's 10 px of the day's bright ink with no track behind it. At 2:30 of 4:00 it is a red block across 62% of the top edge. With no empty part and no end, it reads as a two-tone header, not as "this much is left".
- **The vocabulary is already taken.** A stripe along the cover's top is Quiet's decoration (`box-shadow:inset 0 6px 0 var(--spot)`), and the finish flood has the same stripe. So the app has taught that a top stripe is ornament.
- **The colour is weak too.** The day's bright ink against its own deep ink is 2.1:1 (blue) to 2.9:1 (green). Against any light track, bright blue is 1.03:1: the edge would be a hue change only.

**The options** (renders: `tools/design/rest-band/renders/`, contact sheet `contact-sheet.png`, by `tools/design/rest-band/render.js` on the real v3.794 app at 402×874, red and blue, dark and light; the harness's rest state, 2:30 of 4:00):
- **A, the track under the numeral (recommended).**
  - What it is: a 12 px rounded track the width of the text column, 14 px under "2:30 of 4:00". The empty track is the numeral's ink at 22% (12% on Quiet). The fill is the numeral's ink at full strength (white on the deep field, the text ink on Quiet), shrinking from the right.
  - Why it works: it reads as a progress bar by convention, and it sits on the number it measures. The fill holds 4.4:1 (yellow) to 6.9:1 (red) against the track, and more on Quiet, so its edge is a light/dark edge for every ink and every eye.
  - What it costs: the real `#coverDrain` moves into the track, so `syncCoverRest` keeps writing it unchanged; the change is a markup move and CSS only. It adds 26 px above the steppers; Log and the rest buttons stay on the first screen at 402×874 and unfolded.
- **B, the fuse.** A full-bleed 40 px band between the lift and "Rest", edge to edge like the cover. The fill drains to the left with "2:30 left" riding its end, stepping outside the fill when it's too short. It's the loudest and the most literal, but:
  - it says the time twice, 60 px apart;
  - it pushes the action band down about 66 px: on the blue day the +30 s and Skip row slips under the tab bar at 402×874;
  - it needs JS (a CSS variable and a label written every second).
- **C, the ticks.** One segment per 30 s of the rest (8 for 4:00; one a minute past 10 minutes), under the numeral, the current one part-filled. Tapping +30 s visibly adds a segment, which is nice. But:
  - the segment count changes mid-rest;
  - eight boxes add another grid on top of the stepper grid and the set chips;
  - it needs JS to build the segments.
- **Rejected inside A: the day's bright ink as the fill.** Rendered (`Aspot-blue-dark.png`). It reads on red, but on blue the fill and the track differ by hue alone (1.03:1).

**Recommendation: A.** It is the smallest change that fixes the reading. The bar sits under the number it measures, and the empty track says "this is the whole rest". It works for colour-blind eyes and on Quiet, and it keeps UX-08's motion and its Reduce Motion rule unchanged.
- **Motion:** the fill's `transform:scaleX` runs linearly over 1 s per tick (composite-only). Under Reduce Motion it steps once a second with no transition. Both rules are as v3.597.
- **Quiet:** the top stripe stays as Quiet's decoration, now no longer confused with the band.
- **Unfolded:** the track spans the cover block's text column (344 px on the Duo's left page; `A-duo-red-*.png`).
- **Accessibility:** nothing is tappable. The band stays `aria-hidden`; `role="timer"` on the numeral is the source of truth for VoiceOver.

**Owner decision needed:** pick A, B or C (UX-112, `needs-owner`). UX-112 specifies A and notes what changes for B or C.
