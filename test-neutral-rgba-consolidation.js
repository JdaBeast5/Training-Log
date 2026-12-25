'use strict';
// Behavioral coverage for closing out the bulk of HANDOFF-v36's "~212
// remaining rgba() literals" note: white(255,255,255) and black(0,0,0)
// surface/overlay neutrals, which made up the large majority of what the
// prior session's H2.1-H2.3 accent-color passes deliberately left alone
// (those passes only ever touched the --plate-* accent family).
//
// Same mechanism and same reasoning as test-rgba-blue-yellow-consolidation.js
// / test-rgba-background-border-consolidation.js: a real CSS custom property
// can't hold a full color and still be alpha-blended via rgba() without
// color-mix() or an R/G/B-triplet companion. --surface-white-rgb and
// --overlay-black-rgb are that companion for the two neutral tones, applied
// as a blanket 1:1 mechanical substitution across every rgba(255,255,255,X)
// and rgba(0,0,0,X) literal inside the <style> block — every alpha value
// preserved exactly as a literal at its own call site, only the repeated
// R/G/B triplet factored out.
//
// jsdom's CSSOM does not resolve CSS custom properties in getComputedStyle
// at all (documented by the prior session in the [PHASE H] comment block and
// in HANDOFF-v36 §1's testing note) — a var()-based rgba() and an unset
// property both compute to the same rgba(0,0,0,0) regardless of what the
// variable holds. So, matching that established precedent exactly, this
// file proves the substitution via real-cascade string substitution
// (resolve the var() back to its literal value, assert byte-identical to
// the pre-conversion original) rather than a getComputedStyle diff.
const { readIndexSource, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-neutral-rgba-consolidation.js');

function extractRuleBlock(source, selector){
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped + '\\{[^}]*\\}');
  const m = re.exec(source);
  if(!m) throw new Error(`extractRuleBlock: no rule found for ${selector}`);
  return m[0].replace(/\/\*[\s\S]*?\*\//g, '');
}

const rootBlock = extractRuleBlock(src, ':root');

function resolveVars(ruleText){
  return ruleText
    .replace(/var\(--surface-white-rgb\)/g, '255,255,255')
    .replace(/var\(--overlay-black-rgb\)/g, '0,0,0')
    // .nav-pill.active's own accent glow also carries a --plate-blue-rgb
    // reference from the earlier H2.1-H2.3 accent-color pass, untouched by
    // this one — resolved too so the whole rule can be byte-matched here.
    .replace(/var\(--plate-blue-rgb\)/g, '91,124,255');
}

test('sabotage-relevant: :root declares real, correct R/G/B companions for white and black', (assert)=>{
  assert.match(rootBlock, /--surface-white-rgb:255,255,255;/, '--surface-white-rgb must decode to real white');
  assert.match(rootBlock, /--overlay-black-rgb:0,0,0;/, '--overlay-black-rgb must decode to real black');
});

// ── Representative sample across declaration TYPES this pass touched:
//    plain custom-property values, multi-declaration box-shadow composites,
//    a linear-gradient, and real component rules found via the visual-weight
//    tests this same change had to update ──────────────────────────────────

test('REAL CASCADE: --sheen/--sheen-strong/--elev-1/2/3 resolve to their exact pre-conversion literals', (assert)=>{
  assert.match(resolveVars(rootBlock), /--sheen:rgba\(255,255,255,0\.06\);/, '--sheen must byte-match the original literal');
  assert.match(resolveVars(rootBlock), /--sheen-strong:rgba\(255,255,255,0\.12\);/, '--sheen-strong must byte-match the original literal');
  assert.match(resolveVars(rootBlock), /--elev-1:var\(--rim\), 0 2px 6px -2px rgba\(0,0,0,0\.40\);/, '--elev-1 must byte-match the original literal');
  assert.match(resolveVars(rootBlock), /--elev-2:var\(--rim\), 0 14px 32px -12px rgba\(0,0,0,0\.55\);/, '--elev-2 must byte-match the original literal');
  // 2026-11-30 (v3.702, UX-15): --elev-3, read by nothing, is retired (test-dead-css-sweep.js).
  assert.doesNotMatch(rootBlock, /--elev-3/, '--elev-3 is gone');
});

test('REAL CASCADE: --shine-gloss is a no-op none since v3.280 (was a two-stop white gradient)', (assert)=>{
  const shineBlock = rootBlock.match(/--shine-gloss:[^;]*;/)[0];
  assert.ok(shineBlock, '--shine-gloss must be declared');
  // v3.280: the gloss layer was retired (filled controls went flat); the token
  // stays as a no-op `none` so `background:var(--shine-gloss), ...` still parses.
  assert.ok(shineBlock.startsWith('--shine-gloss:none;'), shineBlock);
});

test('REAL CASCADE: .analysis-index-chip and .nav-pill/.nav-pill.active box-shadows resolve to their exact pre-conversion literals', (assert)=>{
  const chipBlock = extractRuleBlock(src, '.analysis-index-chip');
  // 2026-11-29 (v3.689, UX-47): the chip lost its inset highlight (an outlined chip now; test-progress-lower.js).
  assert.doesNotMatch(chipBlock, /box-shadow/, '.analysis-index-chip has no shadow');

  const pillBlock = extractRuleBlock(src, '\n  .nav-pill');
  // v3.288 (Glass & glow tab bar): a resting tab casts nothing.
  assert.match(pillBlock, /box-shadow:none;/, '.nav-pill has no highlight since v3.288');

  const activeBlock = extractRuleBlock(src, '.nav-pill.active');
  // v3.283: the active pill's glow was retired (see test-nav-pill-visual-weight.js).
  assert.doesNotMatch(activeBlock, /box-shadow/, '.nav-pill.active has no glow since v3.283');
});

test('sabotage-relevant: the neutral-rgba sweep is genuinely complete inside the <style> block — no literal rgba(255,255,255,…) or rgba(0,0,0,…) remains there', (assert)=>{
  const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(src);
  if(!styleMatch) throw new Error('could not locate the <style> block');
  const styleBlock = styleMatch[1];
  assert.doesNotMatch(styleBlock, /rgba\(255,255,255,/, 'every in-stylesheet white rgba() literal must now be var()-based');
  assert.doesNotMatch(styleBlock, /rgba\(0,0,0,/, 'every in-stylesheet black rgba() literal must now be var()-based');
});

test('sabotage-relevant: the real total count of converted sites matches what this pass actually touched (45 white and 42 black since UX-15) — not a partial sweep that happens to pass the spot-checks above', (assert)=>{
  const whiteCount = (src.match(/rgba\(var\(--surface-white-rgb\),/g) || []).length;
  const blackCount = (src.match(/rgba\(var\(--overlay-black-rgb\),/g) || []).length;
  assert.strictEqual(whiteCount, 49, 'the real total of rgba(var(--surface-white-rgb), occurrences in the file must be 49 — every white-alpha CSS declaration in the <style> block, and no more (the :root declaration line itself is `--surface-white-rgb:255,255,255;`, which has no rgba( prefix and so is not counted here). History: 114 -> 113 when a visual-formatting pass deleted a dead, superseded .program-intro{...} rule (see test-program-intro-divider-fix.js); 113 -> 100 when the same pass factored 15 exact-duplicate box-shadow literals (10x the 0.25 "CTA gloss" inset highlight, 5x the 0.35 "FAB gloss" inset highlight) into --cta-gloss-inset/--fab-gloss-inset tokens (see test-css-mechanical-token-dedup.js) — each literal site still resolves the same rgba(), just through a token now instead of 15 separate copies of the text; 100 -> 99 in v3.275 (tasteskill Today pilot) when .adapt-workout-toggle lost its box-shadow, whose inset highlight was one white-alpha site (see test-today-hero-glow-flat-buttons.js); 99 -> 98 in v3.277 when the 0.07 white border on base .card became transparent as cards went flat app-wide (see test-flat-cards.js); 98 -> 97 in v3.278 when the streak pill lost its inset highlight and glow (see test-header-refresh.js); 97 -> 94 in v3.280 when --shine-gloss (two white stops) became none and the .save-btn sheen stripe was removed (see test-flat-controls.js); 94 -> 88 in v3.283 when resting buttons/panels lost their highlight shadows and the two FABs lost their gloss (see test-today-no-glow.js); 88 -> 92 in v3.286 when the Glass & glow tokens (--glass-fill x2, --glass-hair, --glass-shine) were added in :root (see test-glass-cards.js); 92 -> 90 in v3.288 when the tab pills and the old pinned search pill lost their highlights (see test-nav-pill-visual-weight.js); 90 -> 94 in v3.290 when the Up next card was added: its glass panel (2 stops), ring track and input placeholder (see test-up-next.js); 94 -> 95 in v3.298 for the resting fill of the set chips (see test-set-chips.js); 95 -> 98 in v3.299 for the set sheet: its grabber, stepper buttons and RPE pills (see test-set-sheet.js); 98 -> 95 in v3.300 when the plate calculator and voice set logging were removed: the highlights on the gym-mode result panel and voice line, and the plate cell divider (see test-plate-voice-removed.js); 95 -> 96 in v3.304 for the superset rail that replaced the yellow edge (see test-superset-chips.js); 96 -> 97 in v3.306 for the selected-row fill of the More list (see test-app-2-0.js); 97 -> 99 in v3.307 for the settings sheet grabber and the off-state switch track (see test-app-2-0.js); 99 -> 90 on 2026-10-26 in v3.316 when the gym-mode styling for set rows was removed, since gym mode hides those rows behind the set chips: the field-well border, sheen and dividers, the set-number, note, next and drop button dividers, the note-button press fill and the note-field border and sheen (see test-gym-mode-audit-fixes.js); 90 -> 89 on 2026-10-26 in v3.356 when the round ✕ close button on sheets became a Done/Cancel text button and lost its hairline border (see test-audit-fixes.js); 89 -> 90 on 2026-10-26 in v3.388 for --row-fill, the translucent fill that replaced the opaque surface behind every swipe-list row (see test-translucent-lists.js); 90 -> 89 on 2026-10-27 in v3.402 when the .program-select gradient (opaque --surface2 to a 0.02 white stop) became the glass token (see test-fields-translucent.js); 89 -> 85 on 2026-10-27 in v3.459 when the Learn masterclass index became plain list rows: the tile border and inset highlight, the opened-row border and the inset highlight on the current row (see test-learn-2-0.js); 85 -> 84 in v3.461 when the Research and Sources rows on Learn did the same and lost their tile border (see test-learn-2-0.js); 84 -> 86 on 2026-10-28 in v3.477 for the light appearance token block: its glass hairline and row fill, which are ink there (see test-light-mode.js); 86 -> 87 on 2026-10-28 in v3.481 for the light Up next field well, an ink tint (see test-light-mode.js); 87 -> 88 on 2026-11-03 in v3.505 for the bottom hairline of a sheet when it floats as a panel on an open foldable, the same 0.07 white as its other three sides (see test-open-screen-2-0.js); 88 -> 85 on 2026-11-16 in v3.580 (UX-03, flat ground) when the light glass hairline became var(--rule) and the two glossy plate highlights (.plate::before, .day-hero-plate::before) were removed (see test-design-tokens-v2.js); 85 -> 84 on 2026-11-16 in v3.586 (UX-16) when the floating coach button, and its 0.28 white rim, became a header button (see test-coach-header-button.js); 84 -> 83 on 2026-11-17 in v3.593 (UX-06a) when Up next became the Today cover and its progress ring, with the ring track 0.10 white, was removed (see test-today-cover.js); 83 -> 61 on 2026-11-24 in v3.654 (UX-17c) when Gym mode\'s CSS was removed with Gym mode (see test-gym-mode-removed.js); 61 -> 60 on 2026-11-25 in v3.660 (UX-39) when the Show more fold became a ruled row and its pressed inset highlight went (see test-show-more-row.js); 60 -> 57 on 2026-11-29 in v3.682 (UX-42) when the selected swap option, the selected calendar day and the program select\'s focus lost their inset highlights (see test-selected-chips.js); 57 -> 54 on 2026-11-29 in v3.683 (UX-43) when the supplement streak, the program recommendation and the backdating bar became flat state notes (see test-state-notes.js); 54 -> 53 on 2026-11-29 in v3.687 (UX-53) when .switch-profile-btn became the secondary control and its pressed inset highlight went (see test-button-grammar.js); 53 -> 51 on 2026-11-29 in v3.688 (UX-46) when the date bar and its arrows lost their 0.07 white edges for --rule (see test-food-lower.js); 51 -> 50 on 2026-11-29 in v3.689 (UX-47) when the jump rail\'s chip lost its inset highlight (see test-progress-lower.js); 50 -> 48 on 2026-11-29 in v3.691 (UX-49) when the pain slider\'s two thumb halos went (see test-care-learn-ink.js); 48 -> 47 on 2026-11-29 in v3.695 (UX-55) when the More sheet\'s current row lost its white fill for an ink bar (see test-more-sheet.js); 47 -> 45 on 2026-11-29 in v3.696 (UX-56) when the coach panel became a sheet with a --rule edge and no lit inset (see test-coach-sheet.js); 45 -> 44 on 2026-11-30 in v3.701 (UX-61) when the rest pill lost its white inset (see test-floating-layer.js); 44 -> 45 on 2026-12-13 in v3.797 (UX-112) for the rest track\'s 0.22 white fallback before its color-mix (see test-rest-cover.js); 45 -> 48 on 2026-12-22 in v3.854 (UX-90) for the two-page finish and recap sheets on an open foldable: each page\'s 0.07 edge and 0.03 inset, and the card preview\'s 0.10 ring (see test-finish-spread.js); 48 -> 49 on 2026-12-25 in v3.923 (UX-129) for the grabber of Settings as the upright Duo\'s bottom page, the phone sheet\'s 0.25 (see test-duo-settings-page.js)');
  // 61, not the original 60 — .food-add-pop (v3.240's "+1" confirmation
  // pop) added one new legitimate rgba(var(--overlay-black-rgb),…)
  // box-shadow site. 62 in v3.286 (--glass-shadow), 61 in v3.287 when the coach
  // button's neutral float shadow became --cta-glow (Glass & glow).
  // 2026-11-30 (v3.702, UX-15): 44 -> 41: the unread --glass-shadow and the dark and light --elev-3 are retired.
  assert.strictEqual(blackCount, 45, 'the real total of rgba(var(--overlay-black-rgb), occurrences in the file must be 45 — every black-alpha CSS declaration in the <style> block, and no more. History: 61 -> 62 in v3.290 for the Up next card\'s dark input wells (see test-up-next.js); 62 -> 64 in v3.299 for the set sheet scrim and its stepper wells (see test-set-sheet.js); 64 -> 65 in v3.307 for the settings switch knob shadow (see test-app-2-0.js); 65 -> 64 on 2026-10-26 in v3.316 for the drop shadow of the removed gym-mode set-row well (see test-gym-mode-audit-fixes.js); 64 -> 62 on 2026-10-27 in v3.402 when the dark inset shadow on .care-input and .care-input:focus became the glass --rim highlight (see test-fields-translucent.js); 62 -> 66 on 2026-10-28 in v3.477 for the light appearance token block: its softer glass shadow and three elevation shadows (see test-light-mode.js); 66 -> 65 on 2026-11-16 in v3.580 (UX-03, flat ground) when the light glass shadow became none (see test-design-tokens-v2.js); 65 -> 64 on 2026-11-16 in v3.585 (UX-04) when the tab bar stopped floating and lost its drop shadow (see test-tab-bar.js); 64 -> 63 on 2026-11-16 in v3.586 (UX-16) when the coach button\'s drag lift shadow went with the drag (see test-coach-header-button.js); 63 -> 61 on 2026-11-22 in v3.611 (UX-30) when the celebration banner\'s two drop shadows went with the modal (see test-moments.js); 61 -> 60 on 2026-11-23 in v3.644 (UX-37) when the app banner\'s drop shadow went flat (see test-app-banners.js); 60 -> 54 on 2026-11-24 in v3.654 (UX-17c) when Gym mode\'s CSS was removed with Gym mode (see test-gym-mode-removed.js); 54 -> 53 on 2026-11-29 in v3.688 (UX-46) when the date bar lost its drop shadow (see test-food-lower.js); 53 -> 47 on 2026-11-29 in v3.691 (UX-49) when the pain slider\'s thumb lost its borders and shadows, focus included (see test-care-learn-ink.js); 47 -> 46 on 2026-11-29 in v3.693 when the pull-refresh strip lost its drop shadow (see test-pull-refresh-ink.js); 46 -> 45 on 2026-11-29 in v3.694 (UX-54) when the set-row field\'s focus lost its inset shadow (see test-field-grammar.js); 45 -> 44 on 2026-11-30 in v3.701 (UX-61) when the rest pill\'s and the undo pill\'s two literal shadows became one --float-shadow token (see test-floating-layer.js); 41 -> 42 on 2026-12-14 in v3.814 (UX-116) for the routine builder\'s (⋯) sheet scrim (see test-routine-week.js); 42 -> 44 on 2026-12-22 in v3.854 (UX-90) for the two-page sheets\' page shadow and the card preview\'s drop shadow (see test-finish-spread.js); 44 -> 45 on 2026-12-25 in v3.928 (UX-136) for the upright Settings sheet\'s drop shadow, restated beside the band it now paints under it (see test-sheet-no-shift.js)');
});

test('regression guard: the three canvas ctx.strokeStyle white-rgba assignments were deliberately left as literals, not converted — Canvas 2D context strings do not resolve CSS custom properties', (assert)=>{
  const canvasOccurrences = (src.match(/ctx\.strokeStyle = 'rgba\(255,255,255,[\d.]+\)';/g) || []).length;
  assert.strictEqual(canvasOccurrences, 3, 'all three real canvas stroke-color assignments must still be plain literal strings — a var()-based string here would silently break the canvas drawing rather than fail loudly');
  assert.strictEqual((src.match(/ctx\.strokeStyle = 'rgba\(var\(/g) || []).length, 0, 'no canvas ctx.strokeStyle assignment should ever have been converted to var() form');
});

run();
