'use strict';
// TOOL-01: the visual harness. Dev tooling only; it never changes the app.
//
//   node tools/visual/harness.js                 shoot the working tree
//   node tools/visual/harness.js --base <rev>    ...and diff every state against <rev>
//
// Options:
//   --rev <rev>     shoot a commit instead of the working tree (git archive, so
//                   the checkout is never touched)
//   --base <rev>    also shoot <rev> and report a per-state diff against it
//   --out <dir>     output root (default tools/visual/out)
//   --only <ids>    comma-separated state ids, for a quick look at a few
//   --store         store-screenshot mode: shoot the store-* frames at 440x956
//                   DPR 3 and compose the Apple (1320x2868) and Play (1080x1920)
//                   images (planning/store/screenshots.md). Output in <out>/store/
//   --today         Today audit mode: Today top to bottom (full page) and its
//                   states (rest, finish, rest day, backdated, Quiet, first run,
//                   the day sheet, the streak milestone, the 904 panes), at DPR 1.
//                   Output in <out>/today/. --base, --rev and --only work.
//   --tabs          tab audit mode (TOOL-02): every other tab top to bottom (Food,
//                   Progress with every Analysis group open, History, Care, Coach,
//                   Learn, an open masterclass, Settings), dark and light at 402,
//                   plus Progress and Learn at 904, full page at DPR 1. Output in
//                   <out>/tabs/. --base, --rev and --only work.
//   --duo           iPhone Duo open-screen mode (TOOL-03): 951x669 at DPR 1 with
//                   the safe-area insets emulated (DUO.insets), each of the six
//                   tabs and Today's states, dark and light, the status column
//                   and the crease drawn on the contact sheet, and a geometry
//                   report (ok / FAIL per check) per state. Output in <out>/duo/.
//                   --base, --rev and --only work.
//   --duo-closed    the Duo's folded outer screen (UX-146): 461x678 @3, portrait,
//                   insets 59/0/34/0 (inferred): Today ready and resting, the set
//                   sheet, Settings and Food (the tab bar on another tab), dark and
//                   light. Output in <out>/duo-closed/. --base, --rev and --only work.
//   --toast         toast-clearance mode (UX-99): Today's cover with the undo pill
//                   up, at 320x693 (a small-phone stress size, no current iPhone),
//                   375x812 and 402x874 (dark, DPR 1): resting
//                   after a set, after warm-up Done and Skip, a superset's
//                   second lift, the drop offer, and r0's Skip-rest tap. Prints
//                   "toast check ok / FAIL" per state: elementFromPoint at the
//                   centre of every visible cover control returns it. Output in
//                   <out>/toast/. --base, --rev and --only work.
//   --css-coverage  also record Chromium's CSS coverage in every state (UX-15):
//                   <label>/css-coverage.json, the used ranges of each stylesheet
//                   unioned over the run's states. tools/visual/css-sweep.js reads it.
//
// Output (all under --out, which is gitignored):
//   <label>/<state>.png      one PNG per state (label = "worktree" or a short sha)
//   <label>/run.json         state list, request counts, timings
//   contact-sheet.png        every state on one sheet (changed states framed red
//                            when --base is given)
//   diff/<state>.png         base vs head diff image, changed states only
//   diff/report.json         per-state result: same | changed (pixels) | missing
//   store/...                --store only: capture/, apple/, play/, contact-sheet.png
//
// Determinism comes from: a committed fixture (fixture.json, Jordan on
// Strength & Size with Bench history), a frozen Date, the launch animation
// preset as already played, a seeded Math.random, a fixed timezone and locale,
// blocked service workers, document.fonts.ready awaited, a quiet-DOM settle, and
// every animation finished before the shot. Every request that is not to the
// harness's own localhost server is aborted and counted; a non-zero count fails
// the run.
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const { chromium } = require('playwright');

const HERE = __dirname;
const ROOT = path.resolve(HERE, '..', '..');

// Monday 2 November 2026, 18:10 in New York (EST, UTC-5). The fixture's
// "today" is this date; Day 1 is in progress.
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const TODAY_KEY = '2026-11-02';
const TIMEZONE = 'America/New_York';
const LOCALE = 'en-US';
const DPR = 2;

let CSS_COVERAGE = false; // --css-coverage (UX-15)
// 904x678 is a generic 4:3 foldable (not an iPhone: Play's 4:3 foldable class),
// kept so every *-904 state stays comparable. The iPhone Duo's open screen is
// DUO (TOOL-03), shot only by --duo.
const SIZES = { 402: { width: 402, height: 874 }, 904: { width: 904, height: 678 } }; // 904: generic 4:3 foldable (not an iPhone)

// ---- The iPhone Duo's open screen (--duo, TOOL-03) ---------------------------
// planning/design-vision.md §10.1: inferred from the owner's v3.701 screenshots
// (2853x2007 px at @3x), not yet measured. The right inset is the status column
// (clock, location, battery ring) drawn inside the viewport; the bottom is the
// home indicator. UX-92's Settings > Diagnostics > Screen readout measures all
// of these: replace them here, in this one place, when it does.
// DPR 2, not 1: at 951 the panes are 412.5 px wide, so the bar, the left pane
// and their contents sit on half pixels, and at DPR 1 those layers rasterised
// differently run to run (a few anti-aliased pixels at the pane edge and the
// tab icons). At DPR 2 every half pixel is a whole device pixel and two runs
// give the same bytes (TOOL-01's rule). Geometry is in CSS px either way.
// Height 587, not 669 (2026-12-25): the owner's v3.910 screenshots, and the
// Screen readout, put the open screen's viewport at 951x587; the 82pt band
// under it is outside the page (the paint test, UX-92's follow-up, probes it).
const DUO = {
  width: 951, height: 587, dpr: 2,
  insets: { top: 0, right: 84, bottom: 34, left: 0 },
  creaseBand: 12, // check 4: no text within 50vw +/- this many px
};
SIZES.duo = { width: DUO.width, height: DUO.height };
// v3.938 (UX-143): the device has also given 951x669 sideways (the screen without the
// 82pt band under it; the trigger against 587 is unknown), so --duo shoots both.
const DUO_FULL = { width: 951, height: 669 };
SIZES['duo-full'] = { width: DUO_FULL.width, height: DUO_FULL.height };
// The Duo held upright (2026-12-25), inferred from the owner's IMG_0244 at
// 2.103 px/pt: 669 wide, the clock in an 82pt band on top, the home indicator
// at the foot. Narrower than 760, so it is the single column; the fold runs
// across it, side to side, at half its height.
// v3.925 (UX-130): the device's own page is 669x869 (the paint-test photo:
// innerHeight 869, 100lvh 951), and the glass folds at half the SCREEN, 475.5
// (50lvh). Chromium's lvh can't exceed innerHeight, so the run sets --fold-y
// to the device's fold (foldPx) and the crease checks use it.
const DUO_PORT = { width: 669, height: 869, dpr: 2, insets: { top: 82, right: 0, bottom: 34, left: 0 }, foldPx: 475.5 };
SIZES['duo-port'] = { width: DUO_PORT.width, height: DUO_PORT.height };
// UX-146: the folded outer screen, the one the owner uses closed. 461x678 @3 is the
// device's own readout (window.screen, read while open: "screen 461×678"); Duet's
// developer-measured 466x678 loses to it. The insets aren't measured yet: 59/0/34/0
// are the usual Pro-class portrait values, inferred, until a folded Diagnostics photo.
const DUO_CLOSED = { width: 461, height: 678, dpr: 3, insets: { top: 59, right: 0, bottom: 34, left: 0 }, insetsSource: 'inferred' };
SIZES['duo-closed'] = { width: DUO_CLOSED.width, height: DUO_CLOSED.height };
const VIEWS = [
  // [state name, VIEW_RENDERERS key]
  ['today', 'today'],
  ['food', 'log'],
  ['progress', 'analysis'],
  ['history', 'history'],
];

// ---- Store mode (--store) ------------------------------------------------------
// planning/store/screenshots.md. Shot at the 6.9" iPhone logical size, 440x956
// at DPR 3, which is exactly Apple's 1320x2868. Play's 1080x1920 is composed
// from the same capture (2868/1320 is over Play's 2:1 limit, so it can't be
// reused as-is).
const STORE = {
  viewport: { width: 440, height: 956 }, dpr: 3,
  apple: { width: 1320, height: 2868, band: 516, pad: 64, font: 92, radius: 60 },
  play: { width: 1080, height: 1920, band: 300, pad: 44, font: 60, radius: 36 },
  ground: '#0b0b0e', ink: '#f5f5f7', accent: '#ff453a', // near-black; Day 1's plate red as a hairline
};

// In-page steps for the store frames. Each runs after boot, before the settle,
// and only calls the app's own functions or the elements a user would tap.
// Scrolls put the target just under the sticky header.
const STORE_STEPS = {
  // The day's workout card leads, with the first exercise open.
  today: () => {
    const first = document.querySelector('#exerciseList > .exercise-block');
    if(first && !first.classList.contains('open')) setExerciseBlockOpen(first, true);
    return 'workoutCard';
  },
  // Overhead Press (slot 2) open, so its double-progression badge reads.
  progression: () => {
    const idx = document.querySelector('#exerciseList [data-ex-idx="2"]');
    const block = idx && idx.closest('.exercise-block');
    if(!block) throw new Error('store-progression: no exercise block for slot 2');
    if(!block.classList.contains('open')) setExerciseBlockOpen(block, true);
    return block;
  },
  // The Training Style card: overview (open by default), the program
  // description and "What this is based on" opened, as two taps would.
  // v3.608 (UX-28): the card lives in Settings now, so open Settings first.
  program: () => {
    document.getElementById('settingsCog').click();
    const head = document.getElementById('programHeader');
    const wrap = document.getElementById('programExpandWrap');
    if(wrap && !wrap.classList.contains('open')) head.click();
    const basis = document.querySelector('#programSourceNote .program-basis-toggle[aria-expanded="false"]');
    if(basis) basis.click();
    return head.closest('.card');
  },
  // Training Trends open (seeded), scrolled to Exercise Progress. (The PR
  // timeline the storyboard names lives on History, not Analysis.)
  progress: () => document.getElementById('exerciseProgress').closest('.card'),
  // Settings, at the backup and restore rows.
  backup: () => {
    document.getElementById('settingsCog').click();
    return document.querySelector('#settingsOverlay [data-jump-to="exportDataBtn"]').closest('.settings-section');
  },
};

function buildStoreStates(){
  const base = { group: 'store', theme: 'dark', size: 'store', viewport: STORE.viewport, dpr: STORE.dpr, motion: 'no-preference', fixture: 'store' };
  return [
    { ...base, n: 1, id: 'store-today', caption: 'Tells you what to lift next', view: 'today', step: 'today' },
    // v3.653 (UX-17b): Gym mode is gone; frame 2 is Today's cover (its Log set is the one tap).
    { ...base, n: 2, id: 'store-cover', caption: 'One tap logs the set', view: 'today' },
    { ...base, n: 3, id: 'store-progression', caption: 'Adds weight when you earn it', view: 'today', step: 'progression' },
    { ...base, n: 4, id: 'store-program', caption: 'Programs that show their sources', view: 'today', step: 'program' },
    { ...base, n: 5, id: 'store-progress', caption: 'Every record, every week', view: 'analysis', step: 'progress',
      storage: { 'analysis-group-collapsed:insights': 'true', 'analysis-group-collapsed:body-health': 'true', 'analysis-group-collapsed:training': 'false' } },
    { ...base, n: 6, id: 'store-deload', caption: 'Deload weeks are planned in', view: 'today', step: 'today', fixture: 'store-deload' },
    { ...base, n: 7, id: 'store-backup', caption: 'Your log stays on your phone', view: 'today', step: 'backup' },
  ];
}

// ---- The state matrix ------------------------------------------------------
function buildStates(){
  const states = [];
  for(const w of [402, 904]){
    for(const theme of ['dark', 'light']){
      for(const [name, view] of VIEWS){
        states.push({ id: `${name}-${theme}-${w}`, group: `${w}`, view, theme, size: w, motion: 'no-preference' });
      }
    }
  }
  for(const theme of ['dark', 'light']){
    states.push({ id: `rest-${theme}-402`, group: 'extra', view: 'today', theme, size: 402, motion: 'no-preference', rest: true });
    states.push({ id: `firstrun-${theme}-402`, group: 'extra', theme, size: 402, motion: 'no-preference', firstRun: true });
    // v3.598 (UX-09a): the finish sheet, opened on the fixture's session the
    // way the completing set opens it.
    states.push({ id: `finish-${theme}-402`, group: 'extra', view: 'today', theme, size: 402, motion: 'no-preference', finish: true });
    // v3.623 (UX-11): the weekly recap sheet, as the first Today of the week opens it
    // (the streak milestone already celebrated, so its banner doesn't cover the sheet).
    states.push({ id: `recap-${theme}-402`, group: 'extra', view: 'today', theme, size: 402, motion: 'no-preference', recap: true,
      storage: { 'week-streak-last-celebrated': '8' } });
    // v3.645 (MKT-05): the block-complete variant of the recap sheet. The
    // fixture's last week is not a block's end, so this opens the real sheet
    // with the real block variant (blockRecap, blockShareCardData) built from
    // the fixture's own data: a look preview, not the week arithmetic.
    states.push({ id: `recap-block-${theme}-402`, group: 'extra', view: 'today', theme, size: 402, motion: 'no-preference', recapBlock: true,
      storage: { 'week-streak-last-celebrated': '8' } });
    // v3.644 (UX-37): the app banner rail, as the real writers draw it: the
    // update prompt (a waiting worker) and the storage-full warning.
    states.push({ id: `banner-update-${theme}-402`, group: 'extra', view: 'today', theme, size: 402, motion: 'no-preference', banner: 'update',
      storage: { 'week-streak-last-celebrated': '8' } });
    states.push({ id: `banner-urgent-${theme}-402`, group: 'extra', view: 'today', theme, size: 402, motion: 'no-preference', banner: 'urgent',
      storage: { 'week-streak-last-celebrated': '8' } });
  }
  // v3.745 (UX-74): the routine builder's Day 1, as the render's frame 2 shows it
  // (Push named, three lifts picked, "lat" typed). A base without the builder
  // shoots plain Today.
  for(const w of [402, 904]) states.push({ id: `builder-day-${w}`, group: 'extra', view: 'today', theme: 'dark', size: w, motion: 'no-preference', builder: true });
  // v3.814 (UX-116): the builder's week, as frame 1 shows it: PPL over the week
  // with the (⋯) sheet open on Monday, Thu and Fri picked (402); the week
  // alone on the Duo's open screen. A base without the week shoots its summary.
  states.push({ id: 'builder-week-402', group: 'extra', view: 'today', theme: 'light', size: 402, motion: 'no-preference', builderWeek: 'sheet' });
  states.push({ id: 'builder-week-duo', group: 'extra', view: 'today', theme: 'dark', size: 'duo', viewport: { width: DUO.width, height: DUO.height }, dpr: DUO.dpr,
    insets: DUO.insets, motion: 'no-preference', builderWeek: 'week' });
  // v3.820 (UX-118): Bring your routine (frame 3), and its review (frame 4) with
  // a pasted PPL: matched, to check, not found and skipped lines. A base
  // without the import shoots plain Today.
  // v3.821 (UX-120): the week as the editor of a routine in use (the PPL saved, then opened again from Settings).
  // v3.825 (UX-121): the day sheet of a routine set to weekdays: Mon to Sun, today marked.
  states.push({ id: 'daysheet-week-402', group: 'extra', view: 'today', theme: 'light', size: 402, motion: 'no-preference', builderWeek: 'rail' });
  states.push({ id: 'editor-week-402', group: 'extra', view: 'today', theme: 'light', size: 402, motion: 'no-preference', builderWeek: 'edit' });
  states.push({ id: 'import-402', group: 'extra', view: 'today', theme: 'light', size: 402, motion: 'no-preference', builderImport: 'import' });
  // v3.824 (BL-142): with a saved key, "Read it for me" joins the list (a placeholder key; nothing is sent).
  states.push({ id: 'import-key-402', group: 'extra', view: 'today', theme: 'light', size: 402, motion: 'no-preference', builderImport: 'import', storage: { 'ai-api-key': 'sk-ant-placeholder' } });
  states.push({ id: 'review-402', group: 'extra', view: 'today', theme: 'light', size: 402, motion: 'no-preference', builderImport: 'review' });
  // The Reduce Motion pass: the states where motion matters most, with
  // prefers-reduced-motion: reduce emulated.
  states.push({ id: 'today-dark-402-rm', group: 'reduce', view: 'today', theme: 'dark', size: 402, motion: 'reduce' });
  states.push({ id: 'rest-dark-402-rm', group: 'reduce', view: 'today', theme: 'dark', size: 402, motion: 'reduce', rest: true });
  states.push({ id: 'firstrun-dark-402-rm', group: 'reduce', theme: 'dark', size: 402, motion: 'reduce', firstRun: true });
  return states;
}

// ---- Today audit mode (--today) ------------------------------------------------
// The Today coherence audit (planning/backlog.md, UX-19 onward). The default
// matrix shoots one viewport per view; this one shoots Today top to bottom and
// the states its items change. It never changes the default mode's states or
// bytes. Every state except "milestone" seeds the 8-week streak as already
// celebrated, so the milestone moment shows only where it is the subject.
// Steps only call what a user taps (or the finish sheet's own opener, as the
// default finish state does).
const SEEN_MILESTONE = { 'week-streak-last-celebrated': '8' };
// v3.648 (MKT-23): the fixture's Bench log with 19 and 26 October at the top of
// 4-6 on every set, and no entry today (as tools/design/cheer/render.js seeds it).
const STEPUP_BENCH = (()=>{
  const f = JSON.parse(fs.readFileSync(path.join(HERE, 'fixture.json'), 'utf8'));
  const log = JSON.parse(f['trainingLog_usr1:ex:strength:d1:0']);
  return JSON.stringify(log.filter(e => e.date !== '2026-11-02').map(e => (e.date === '2026-10-19' || e.date === '2026-10-26') ? {...e, sets: e.sets.map(st => ({...st, reps: 6}))} : e));
})();
// v3.656 (UX-62): the fixture's Bench log without today's entry, so its warm-up is still to do.
const BENCH_NOT_STARTED = (()=>{
  const f = JSON.parse(fs.readFileSync(path.join(HERE, 'fixture.json'), 'utf8'));
  return JSON.stringify(JSON.parse(f['trainingLog_usr1:ex:strength:d1:0']).filter(e => e.date !== '2026-11-02'));
})();
function buildTodayStates(){
  const states = [];
  const t = (id, size, theme, extra) => states.push({
    id, group: 'today', view: 'today', theme, size, motion: 'no-preference', dpr: 1,
    storage: SEEN_MILESTONE, ...extra,
  });
  for(const theme of ['dark', 'light']){
    t(`tday-${theme}-402`, 402, theme, { fullPage: true });
    // v3.648 (MKT-23): Bench's last two sessions at the top of the range and today
    // not started, so the real engine raises it and the cover cheers.
    t(`tday-stepup-${theme}-402`, 402, theme, { storage: { ...SEEN_MILESTONE, 'ex:strength:d1:0': STEPUP_BENCH } });
    t(`tday-rest-${theme}-402`, 402, theme, { fullPage: true, rest: true });
    t(`tday-quiet-${theme}-402`, 402, theme, { fullPage: true, storage: { ...SEEN_MILESTONE, 'cover-style': 'quiet' } });
    t(`tday-restday-${theme}-402`, 402, theme, { fullPage: true, pickDay: 7 });
    t(`tday-backdated-${theme}-402`, 402, theme, { fullPage: true, back: 7 });
    t(`tday-finish-${theme}-402`, 402, theme, { finish: true });
    t(`tday-daysheet-${theme}-402`, 402, theme, { daySheet: true });
    t(`tday-dropset-${theme}-402`, 402, theme, { dropSheet: true });
    // v3.656 (UX-62): Bench not started (no entry today) and warm-ups on (the
    // default since v3.655): the cover's warm-up line, and the plates for its step.
    // (v3.652's version of this state opened Bench in the list to show its chips.)
    t(`tday-warmup-${theme}-402`, 402, theme, { storage: { ...SEEN_MILESTONE, 'ex:strength:d1:0': BENCH_NOT_STARTED } });
    // v3.657 (UX-63): the lifts before the superset ticked done (as the flow render
    // ticks them), so DB Curl, the pair's first lift, is next: the cover's "Then" line.
    t(`tday-superset-${theme}-402`, 402, theme, { supersetNext: 'DB Curl' });
    // v3.658 (UX-64): Lateral Raise's sets logged on the cover, so its drop set is offered.
    t(`tday-dropoffer-${theme}-402`, 402, theme, { dropOffer: 'Lateral Raise' });
    // v3.748 (UX-94): a 5-pose flow (BL-101's group) mid-round (round 2, pose 3)
    // and at round end (round 1 logged, its rest on the cover). Installed as a
    // day in memory: no program has a group yet (BL-103 adds them).
    t(`tday-flow-mid-${theme}-402`, 402, theme, { flowAt: 'mid' });
    t(`tday-flow-end-${theme}-402`, 402, theme, { flowAt: 'end' });
    // v3.749 (UX-95): a Tabata (an interval group of one) ready, and running
    // (round 3, 6 s into work), in memory as the flow states.
    t(`tday-interval-ready-${theme}-402`, 402, theme, { intervalAt: 'ready' });
    t(`tday-interval-run-${theme}-402`, 402, theme, { intervalAt: 'run' });
    t(`tday-milestone-${theme}-402`, 402, theme, { storage: {} });
    t(`tday-firstrun-${theme}-402`, 402, theme, { fullPage: true, firstRun: true, createProfile: true, storage: {} });
    t(`tday-${theme}-904`, 904, theme, {});
    t(`tday-left-${theme}-904`, 904, theme, { scrollPane: ['.posture-split > .split-primary', 650] });
    t(`tday-right-${theme}-904`, 904, theme, { scrollPane: ['#todayView', 1000] });
  }
  return states;
}

// ---- Tab audit mode (--tabs) ---------------------------------------------------
// TOOL-02, for the tab audit (planning/backlog.md, UX-38 to UX-50). The default
// matrix shoots one viewport per view and never reaches Care, Coach, Learn,
// Settings or an open masterclass, so a 2.0 leftover below the fold never shows
// in a PR's contact sheet. This mode shoots each of them top to bottom. It never
// changes the default mode's states or bytes.
//
// "Top to bottom" means full page, and where the content scrolls inside a panel
// instead of the page (the Settings sheet, a split tab's panes at 904), the
// viewport is first made tall enough that the panel no longer scrolls (TABS_GROW).
// Progress opens every Analysis group through the app's own storage keys, and
// the run checks the shot is taller than the tab with the default groups
// collapsed (acceptance criterion 3), so a group that failed to open fails the
// run rather than passing as a short page.
const ALL_GROUPS_OPEN = {
  'analysis-group-collapsed:insights': 'false',
  'analysis-group-collapsed:body-health': 'false',
  'analysis-group-collapsed:training': 'false',
};
const TABS_GROW = {
  settings: ['#settingsOverlay .settings-panel-body'],
  split: ['.wrap > .posture-split:not([style*="none"])', '.wrap > .posture-split:not([style*="none"]) > .split-primary'],
};
function buildTabsStates(){
  const states = [];
  const t = (name, theme, size, extra) => states.push({
    id: `tabs-${name}-${theme}-${size}`, tab: name, group: 'tabs', theme, size, motion: 'no-preference', dpr: 1, fullPage: true,
    ...extra, storage: { ...SEEN_MILESTONE, ...(extra.storage || {}) },
  });
  const tabs = [
    ['food', { view: 'log' }],
    ['progress', { view: 'analysis', storage: ALL_GROUPS_OPEN, groupsOpen: true }],
    ['history', { view: 'history' }],
    ['care', { view: 'care' }],
    ['coach', { view: 'coach' }],
    ['learn', { view: 'learn' }],
    ['masterclass', { view: 'learn', masterclass: true }],
    ['settings', { view: 'today', settings: true, grow: TABS_GROW.settings }],
    ['more', { view: 'today', more: true }], // v3.695 (UX-55): the More sheet, opened from the tab bar
    ['chat', { view: 'today', chat: true, fullPage: false }], // v3.696 (UX-56): the coach sheet, opened from the header (a viewport shot: a full-page capture misplaces fixed sheets)
    ['exhistory', { view: 'today', exhistory: true, fullPage: false }], // v3.697 (UX-57): a lift's history sheet (its first History button)
    ['search', { view: 'today', search: true, fullPage: false }], // v3.697 (UX-57): the Search sheet
    ['switch', { view: 'today', switcher: true, fullPage: false }], // v3.698 (UX-58): the profile switcher (a sheet)
    // v3.701 (UX-61): the floating layer. Resting scrolled past the cover; Log tapped on the cover; Log tapped then scrolled (both pills).
    ['rest-scrolled', { view: 'today', rest: true, scrollPast: true, fullPage: false }],
    ['undo', { view: 'today', logSet: true, fullPage: false }],
    ['undo-scrolled', { view: 'today', logSet: true, scrollPast: true, stackCheck: true, fullPage: false }],
  ];
  for(const theme of ['dark', 'light']) for(const [name, extra] of tabs) t(name, theme, 402, extra);
  // At 904 (a generic 4:3 foldable, not an iPhone): Progress (the dashboard grid) and Learn (a split tab).
  t('progress', 'dark', 904, { ...tabs[1][1], leadCheck: true }); // v3.700 (UX-60): prints the lead's geometry
  t('learn', 'dark', 904, { ...tabs[5][1], grow: TABS_GROW.split });
  // A grown viewport already holds the whole panel; a full-page shot would add
  // the page under the Settings sheet (Today) as an empty tail.
  for(const st of states) if(st.grow) st.fullPage = false;
  return states;
}

// --tabs steps: the taps a person would make (a masterclass's index button, the
// cog), then the viewport grown until the named panels stop scrolling. A base
// without the element fails loudly, never silently.
// v3.938 (UX-143): the openers a state's flags ask for, shared by --tabs and --duo.
async function openStateMasterclass(page, state){
  if(state.masterclass){
    const btn = await page.$('#masterclassIndex .masterclass-index-btn:not(.current)');
    if(!btn) throw new Error(`${state.id}: no masterclass index button outside the program's own`);
    await btn.click();
    await settle(page);
    await page.waitForSelector('#masterclassIndex .masterclass-index-btn[aria-expanded="true"]:not(.current)', { timeout: 10000 });
  }
}
async function openStateSheets(page, state){
  if(state.exhistory){
    await page.evaluate(() => { const b = document.querySelector('#exerciseList .ex-history-btn'); if(!b) throw new Error('no History button'); b.click(); });
    await page.waitForSelector('#exHistoryOverlay.active', { timeout: 10000 });
    await settle(page);
  }
  if(state.search){
    await page.click('#globalSearchBtn');
    await page.waitForSelector('#globalSearchOverlay.active', { timeout: 10000 });
    await settle(page);
  }
  if(state.chat){
    await page.click('#coachFab');
    await page.waitForSelector('#coachFabModal.active', { timeout: 10000 });
    await settle(page);
  }
  if(state.more){
    await page.click('#navMore');
    await page.waitForSelector('#navMoreOverlay.active', { timeout: 10000 });
    await settle(page);
  }
  if(state.setsheet){ // the set sheet, from the cover's chip (a done set, else the first)
    await page.evaluate(() => { const c = document.querySelector('#upNext .cover-chip.is-done') || document.querySelector('#upNext .cover-chip'); if(!c) throw new Error('no cover chip'); c.click(); });
    await page.waitForSelector('#setSheet.open', { timeout: 10000 }); // the sheet opens by losing hidden and gaining .open
    await settle(page);
  }
}

async function runTabsStep(page, state){
  await settle(page);
  await openStateMasterclass(page, state); // v3.938 (UX-143): shared with --duo
  if(state.logSet){
    await page.click('#upNextLog');
    await page.waitForSelector('#undoToast.active', { timeout: 10000 });
  }
  if(state.scrollPast){
    await page.evaluate(() => { const c = document.getElementById('upNext'); const y = c ? c.getBoundingClientRect().bottom + scrollY + 200 : 1200; window.scrollTo(0, y); });
    await settle(page);
  }
  if(state.stackCheck){
    // UX-61 criterion 2: with the cover out of view, the rest pill and the undo
    // pill never overlap, the undo pill above. Printed, not thrown.
    const g = await page.evaluate(() => {
      const box = id => { const el = document.getElementById(id); if(!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), shown: getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.5 }; };
      return { rest: box('restTimer'), undo: box('undoToast'), coverInView: document.body.classList.contains('cover-in-view') };
    });
    const both = g.rest && g.undo && g.rest.shown && g.undo.shown;
    const ok = both && !g.coverInView && g.undo.bottom <= g.rest.top;
    console.log(`stack check ${ok ? 'ok' : 'FAIL'} ${state.id}: ${JSON.stringify(g)}`);
  }
  if(state.leadCheck){
    // UX-60 criterion 1: at 904 x 678 the e1RM chart is <= 460px wide (its axis
    // labels <= 16px) and the next line and the ledger sit beside it, their
    // tops above the fold. Printed, not thrown, so a --base run still shoots.
    const g = await page.evaluate(() => {
      const r = sel => { const el = document.querySelector('#progressLead ' + sel); return el ? el.getBoundingClientRect() : null; };
      const chart = r('.e1rm-chart'), next = r('.pl-next'), ledger = r('.muscle-ledger');
      const axis = document.querySelector('#progressLead .e1rm-axis');
      // The rendered font size: its viewBox size times the chart's scale (600 wide).
      const axisPx = axis && chart ? parseFloat(getComputedStyle(axis).fontSize) * chart.width / 600 : null;
      const fold = innerHeight;
      return { chartW: chart && Math.round(chart.width), axisPx: axisPx && Math.round(axisPx * 10) / 10,
        nextTop: next && Math.round(next.top - (chart ? chart.top : 0)), ledgerTop: ledger && Math.round(ledger.top - (chart ? chart.top : 0)),
        nextBeside: !!(chart && next && next.left >= chart.right - 1), ledgerBeside: !!(chart && ledger && ledger.left >= chart.right - 1),
        nextAboveFold: !!(next && next.top < fold), ledgerAboveFold: !!(ledger && ledger.top < fold) };
    });
    const ok = g.chartW != null && g.chartW <= 460 && g.axisPx <= 16 && g.nextBeside && g.ledgerBeside && g.nextAboveFold && g.ledgerAboveFold;
    console.log(`lead check ${ok ? 'ok' : 'FAIL'} ${state.id}: ${JSON.stringify(g)}`);
  }
  if(state.switcher){
    await page.evaluate(() => showUserPicker());
    await page.waitForSelector('#userPickerOverlay.active', { timeout: 10000 });
    await settle(page);
  }
  await openStateSheets(page, state); // v3.938 (UX-143): shared with --duo
  if(state.settings){
    await page.click('#settingsCog');
    await page.waitForSelector('#settingsOverlay.active', { timeout: 10000 });
    await settle(page);
  }
  if(state.grow){
    const vp = { ...page.viewportSize() };
    for(let pass = 0; pass < 12; pass++){
      const over = await page.evaluate(sels => {
        let most = 0, found = 0;
        for(const s of sels) for(const el of document.querySelectorAll(s)){
          found++;
          most = Math.max(most, el.scrollHeight - el.clientHeight);
        }
        return found ? most : -1;
      }, state.grow);
      if(over < 0) throw new Error(`${state.id}: none of ${state.grow.join(', ')} is on the page`);
      if(over <= 1) break;
      // A panel capped at a share of the viewport (Settings: 88vh) grows by
      // less than the viewport does, so overshoot; the panel sizes to content.
      vp.height += Math.ceil(over / 0.8);
      await page.setViewportSize(vp);
      await settle(page);
      if(pass === 11) throw new Error(`${state.id}: ${state.grow.join(', ')} still scrolls after 12 passes`);
    }
  }
  if(!state.scrollPast) await page.evaluate(() => window.scrollTo(0, 0)); // a scrolled state keeps its scroll (UX-61)
}

// ---- Toast mode (--toast) -----------------------------------------------------
// UX-99: while the cover is in view, the undo pill never covers its controls.
// Each state sets the cover up (as --today does), makes the tap that raises the
// pill, and checks every visible control in #upNext and the tab bar with
// elementFromPoint while the pill is up. Printed, never thrown, so a --base run
// still shoots both sides.
const TOAST_SIZES = { 320: { width: 320, height: 693 }, 375: { width: 375, height: 812 }, 402: { width: 402, height: 874 } }; // 320x693: a small-phone stress size (no current iPhone)
function buildToastStates(){
  const states = [];
  const t = (id, w, extra) => states.push({
    id: `toast-${id}-${w}`, group: 'toast', view: 'today', theme: 'dark', viewport: TOAST_SIZES[w], size: 402,
    motion: 'no-preference', dpr: 1, storage: SEEN_MILESTONE, ...extra,
  });
  for(const w of [320, 375, 402]){
    t('rest', w, { toastTap: '#upNextLog' });
    // BL-180: Done on a warm-up is hidden since v3.792 (UX-108); Log logs the warm-up set.
    t('warmup-done', w, { toastTap: '#upNextLog', storage: { ...SEEN_MILESTONE, 'ex:strength:d1:0': BENCH_NOT_STARTED } });
    t('warmup-skip', w, { toastTap: '#coverWarmupSkip', storage: { ...SEEN_MILESTONE, 'ex:strength:d1:0': BENCH_NOT_STARTED } });
    t('superset', w, { toastTap: '#upNextLog', supersetNext: 'DB Curl' });
    t('drop', w, { dropOffer: 'Lateral Raise' });
    t('skiptap', w, { toastTap: '#upNextLog', skipTap: true });
  }
  return states;
}
async function runToastStep(page, state){
  await settle(page);
  const done = () => page.evaluate(() => document.querySelectorAll('#upNextChips .cover-chip.is-done').length);
  const before = await done();
  if(state.toastTap){
    const el = await page.$(state.toastTap + ':visible');
    if(!el) return { state: state.id, result: 'FAIL', why: `no ${state.toastTap} on screen` };
    await el.click();
  }
  // r0.js: Skip rest at 60% across, within a second of Log.
  if(state.skipTap){
    await page.waitForSelector('#coverRestSkip:visible', { timeout: 3000 });
    // At 320 the band sits under the tab bar until scrolled: scroll it into view, as a thumb would.
    await page.evaluate(() => {
      const r = document.getElementById('coverRestSkip').getBoundingClientRect(), bar = document.querySelector('.nav-pills').getBoundingClientRect();
      if(r.top + r.height / 2 > bar.top) window.scrollBy(0, r.bottom - bar.top + 16);
    });
    await page.waitForTimeout(300);
    const b = await (await page.$('#coverRestSkip')).boundingBox();
    const logged = await done();
    await page.mouse.click(b.x + b.width * 0.6, b.y + b.height / 2);
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({ resting: !!document.querySelector('#restTimer.active'), toast: !!document.querySelector('#undoToast.active') }));
    const after = await done();
    const ok = logged === before + 1 && after === logged && !r.resting;
    return { state: state.id, result: ok ? 'ok' : 'FAIL', why: `done chips ${before} -> ${logged} after Log -> ${after} after Skip rest; resting ${r.resting}` };
  }
  const up = await page.waitForSelector('#undoToast.active', { timeout: 3000 }).then(() => true, () => false);
  if(!up) return { state: state.id, result: 'n/a', why: 'no undo pill up' };
  await page.waitForTimeout(500); // the rest's re-layout and the pill's 0.25 s slide
  const g = await page.evaluate(() => {
    const shown = el => { if(el.closest('[hidden]')) return false; const cs = getComputedStyle(el); if(cs.visibility === 'hidden' || cs.display === 'none') return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; };
    const name = el => '#' + (el.id || (el.closest('[id]') || {}).id || '?') + (el.id ? '' : ' ' + (el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 14));
    const ctrls = [...document.querySelectorAll('#upNext button, .nav-pills .nav-pill')].filter(shown);
    const missed = [], other = [], pill = document.getElementById('undoToast');
    for(const el of ctrls){
      const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if(hit && el.contains(hit)) continue;
      // Only the pill's cover is this check's: a control the tab bar already
      // hides (at 320 the band sits under it until scrolled) is noted, not failed.
      (hit && pill.contains(hit) ? missed : other).push(name(el) + ' under ' + (hit ? (hit.id || hit.className || hit.tagName) : 'nothing'));
    }
    const t = pill.getBoundingClientRect();
    return { inView: document.body.classList.contains('cover-in-view'), toast: [Math.round(t.top), Math.round(t.bottom)], checked: ctrls.length, missed, other };
  });
  return { state: state.id, result: g.missed.length ? 'FAIL' : 'ok', why: `${g.checked} controls, pill ${g.toast[0]}-${g.toast[1]}, cover in view ${g.inView}${g.missed.length ? '; under the pill: ' + g.missed.join(', ') : ''}${g.other.length ? '; under other chrome (not the pill): ' + g.other.join(', ') : ''}` };
}

// ---- Duo mode (--duo) ------------------------------------------------------------
// TOOL-03 (planning/backlog.md; design-vision.md §10.7, F2). The 904 states are
// a generic 4:3 foldable with no insets, so no contact sheet showed what the
// owner sees on the Duo: three defects (D1 the cog under the clock, D2 the bar
// over the right pane, D3 the gutter off the crease) appear only once the right
// inset is emulated. This mode shoots the open screen at DUO's size with the
// insets set through CDP (Emulation.setSafeAreaInsetsOverride), viewport shots
// (what is on screen, no scrolling), and measures each state after its shot.
// It never changes another mode's states or bytes.
const DUO_TABS = [
  ['today', 'today'], ['food', 'log'], ['progress', 'analysis'],
  ['history', 'history'], ['coach', 'coach'], ['learn', 'learn'],
];
function buildDuoStates(){
  const states = [];
  const t = (id, theme, extra) => states.push({
    id, group: 'duo', theme, size: 'duo', insets: DUO.insets, motion: 'no-preference', dpr: DUO.dpr,
    ...extra, storage: extra.storage || SEEN_MILESTONE,
  });
  // Dark then light of each state, so the contact sheet's rows pair them.
  const both = (id, extra) => { for(const theme of ['dark', 'light']) t(id(theme), theme, extra); };
  for(const [name, view] of DUO_TABS) both(th => `duo-${name}-${th}`, { view });
  // Today's states, set up as --today sets them up: ready (the fixture's Bench
  // set 3), resting (2:30 of 4:00), the warm-up line (Bench not started) and the
  // drop offer (Lateral Raise's sets logged on the cover).
  both(th => `tday-${th}-duo`, { view: 'today' });
  both(th => `tday-rest-${th}-duo`, { view: 'today', rest: true });
  both(th => `tday-warmup-${th}-duo`, { view: 'today', storage: { ...SEEN_MILESTONE, 'ex:strength:d1:0': BENCH_NOT_STARTED } });
  both(th => `tday-dropoffer-${th}-duo`, { view: 'today', dropOffer: 'Lateral Raise' });
  // The 8-week streak milestone as it opens on load: the one state where
  // check 6 (#celebrateBanner inside the right column, D8) has a banner to measure.
  both(th => `tday-milestone-${th}-duo`, { view: 'today', storage: {} });
  // v3.854 (UX-90): the finish sheet and the weekly recap as their two-page spread.
  both(th => `finish-${th}-duo`, { view: 'today', finish: true });
  both(th => `recap-${th}-duo`, { view: 'today', recap: true, storage: { ...SEEN_MILESTONE, 'week-streak-last-celebrated': '8' } });
  // v3.923 (UX-129): Settings, docked to the right page.
  both(th => `settings-${th}-duo`, { view: 'today', settings: true });
  // Held upright (DUO_PORT): Today ready and resting.
  const port = { size: 'duo-port', insets: DUO_PORT.insets, portrait: true };
  both(th => `port-today-${th}-duo`, { view: 'today', ...port });
  both(th => `port-rest-${th}-duo`, { view: 'today', rest: true, ...port });
  both(th => `port-settings-${th}-duo`, { view: 'today', settings: true, ...port }); // v3.923 (UX-129): the bottom page
  both(th => `port-finish-${th}-duo`, { view: 'today', finish: true, ...port }); // v3.937 (UX-140): the stacked spread
  both(th => `port-recap-${th}-duo`, { view: 'today', recap: true, ...port, storage: { ...SEEN_MILESTONE, 'week-streak-last-celebrated': '8' } });
  // v3.932 (UX-138): the split tabs upright, as two pages (the day on top on History).
  for(const [name, view] of [['food', 'log'], ['progress', 'analysis'], ['history', 'history'], ['care', 'care'], ['coach', 'coach'], ['learn', 'learn']]) both(th => `port-${name}-${th}-duo`, { view, ...port });
  // v3.938 (UX-143): every sheet upright too, and the 951x669 sideways case.
  const SHEETS = [['masterclass', { view: 'learn', masterclass: true }], ['more', { view: 'today', more: true }], ['chat', { view: 'today', chat: true }],
    ['search', { view: 'today', search: true }], ['exhistory', { view: 'today', exhistory: true }], ['setsheet', { view: 'today', setsheet: true }]];
  for(const [name, extra] of SHEETS) both(th => `port-${name}-${th}-duo`, { ...extra, ...port });
  const full = { size: 'duo-full' };
  for(const [name, view] of DUO_TABS) both(th => `full-${name}-${th}-duo`, { view, ...full });
  both(th => `full-settings-${th}-duo`, { view: 'today', settings: true, ...full });
  // Opening and closing Settings moves nothing behind it (UX-136), in each posture: printed ok or FAIL.
  both(th => `pair-settings-${th}-duo`, { view: 'today', settingsPair: true });
  both(th => `pair-settings-full-${th}-duo`, { view: 'today', settingsPair: true, ...full });
  both(th => `pair-settings-port-${th}-duo`, { view: 'today', settingsPair: true, ...port });
  return states;
}

// ---- The Duo's outer screen (--duo-closed, UX-146) ------------------------------
// Portrait, one column, as a phone: Today ready and resting, the set sheet, Settings,
// and Food (the tab bar with another tab active). No crease and no geometry checks:
// the outer screen has no fold. Its own states and folder; no other mode changes.
function buildDuoClosedStates(){
  const states = [];
  const both = (name, extra) => { for(const theme of ['dark', 'light']) states.push({
    id: `closed-${name}-${theme}`, group: 'duoclosed', theme, size: 'duo-closed', insets: DUO_CLOSED.insets, dpr: DUO_CLOSED.dpr,
    motion: 'no-preference', ...extra, storage: extra.storage || SEEN_MILESTONE }); };
  both('today', { view: 'today' });
  both('rest', { view: 'today', rest: true });
  both('setsheet', { view: 'today', setsheet: true });
  both('settings', { view: 'today', settings: true });
  both('food', { view: 'log' });
  return states;
}
async function runDuoClosedStep(page, state = {}){
  await settle(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  if(state.settings){
    await page.click('#settingsCog');
    await page.waitForSelector('#settingsOverlay.active', { timeout: 10000 });
    await page.waitForTimeout(500); // the sheet's 420 ms rise
  }
  await openStateSheets(page, state);
}

// A --duo state is shot as the screen opens: the page and every pane at the top
// (check 5 is "with no pane scroll"; a set logged on the cover can leave the
// left pane scrolled by a timing-dependent amount, so the shot differed run to run).
async function runDuoStep(page, state = {}){
  if(state.portrait){ // v3.925 (UX-130): the device's fold, then the cover re-measured against it
    await page.addStyleTag({ content: `body.fold-across{--fold-y:${DUO_PORT.foldPx}px !important}` });
    await page.evaluate(() => { if(typeof syncFoldAcross === 'function') syncFoldAcross(); });
  }
  await settle(page);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    for(const el of document.querySelectorAll('.wrap > .posture-split, .posture-split > .split-primary')) el.scrollTop = 0;
  });
  if(state.settings){ // v3.923 (UX-129): Settings, docked to a page
    await page.click('#settingsCog');
    await page.waitForSelector('#settingsOverlay.active', { timeout: 10000 });
    await page.waitForTimeout(500); // the sheet's 420 ms rise
  }
  await openStateMasterclass(page, state); // v3.938 (UX-143)
  await openStateSheets(page, state);
  if(state.settingsPair){ // v3.938 (UX-143): UX-136's invariance, open then closed
    const at = () => page.evaluate(() => { const v = [...document.querySelectorAll('.wrap > [id$=View]')].find(x => x.style.display !== 'none');
      const els = [document.querySelector('.wrap > header'), v, v && [...v.querySelectorAll('.card, .cover')].find(c => c.getClientRects().length)].filter(Boolean);
      return els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top * 2) / 2, Math.round(r.left * 2) / 2]; }); });
    const before = await at();
    await page.evaluate(() => document.getElementById('settingsCog').click()); // not page.click: it would scroll the cog into view
    await page.waitForSelector('#settingsOverlay.active', { timeout: 10000 });
    await page.waitForTimeout(500);
    const open = await at();
    await page.evaluate(() => { const c = document.querySelector('#settingsOverlay .settings-close, #settingsOverlay [aria-label^="Close"], #settingsClose'); if(c) c.click(); else closeSettings(); });
    await page.waitForTimeout(600);
    const closed = await at();
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    console.log(`settings pair ${same(before, open) && same(before, closed) ? 'ok' : 'FAIL'} ${state.id}: ${JSON.stringify({ before, open, closed })}`);
  }
}

// The geometry report, measured in the page after the shot (it reads, never
// writes, so it can't change the PNG). Each check is ok, FAIL or n/a (nothing
// to measure in this state). Numbers are CSS px, rounded to 0.1.
async function duoGeometry(page, state){
  return page.evaluate(({ ins, band, portrait, foldPx }) => {
    const r1 = x => Math.round(x * 10) / 10;
    const W = innerWidth, H = innerHeight, crease = portrait ? foldPx : W / 2; // v3.925 (UX-130): upright, the glass's fold
    const shown = el => {
      if(!el) return false;
      const cs = getComputedStyle(el);
      if(cs.display === 'none' || cs.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    // The open layout's two panes, from the visible grid's own tracks: a split
    // tab (.posture-split) or Progress's dashboard (#analysisView).
    const grid = [...document.querySelectorAll('.wrap > .posture-split, #analysisView')]
      .find(el => shown(el) && getComputedStyle(el).display === 'grid');
    let panes = null;
    if(grid){
      const cs = getComputedStyle(grid), r = grid.getBoundingClientRect();
      const tracks = cs.gridTemplateColumns.split(' ').map(parseFloat);
      const left = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
      const gap = parseFloat(cs.columnGap) || 0;
      if(tracks.length >= 2) panes = { grid: grid.id, l: [left, left + tracks[0]], r: [left + tracks[0] + gap, left + tracks[0] + gap + tracks[1]] };
    }
    const fmtPanes = panes && `left ${r1(panes.l[0])}-${r1(panes.l[1])}, right ${r1(panes.r[0])}-${r1(panes.r[1])}`;
    // Where an element is actually visible: its box cut by every ancestor that
    // clips (a pane scrolls, so it clips) and by the viewport.
    const clipped = (el, rect) => {
      let { left, top, right, bottom } = rect;
      for(let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement){
        const cs = getComputedStyle(a);
        if(cs.overflowX !== 'visible' || cs.overflowY !== 'visible'){
          const b = a.getBoundingClientRect();
          if(cs.overflowX !== 'visible'){ left = Math.max(left, b.left); right = Math.min(right, b.right); }
          if(cs.overflowY !== 'visible'){ top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); }
        }
      }
      left = Math.max(left, 0); top = Math.max(top, 0); right = Math.min(right, W); bottom = Math.min(bottom, H);
      return right - left > 0.5 && bottom - top > 0.5 ? { left, top, right, bottom } : null;
    };
    const opaque = el => { let o = 1; for(let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; return o > 0.05; };
    const checks = [];
    const add = (n, name, result, detail) => checks.push({ n, name, result, detail });

    // 1. The tab bar ends inside the left pane (D2).
    const bar = document.querySelector('.nav-pills');
    if(!shown(bar) || !panes) add(1, 'tab bar inside the left pane', 'n/a', !panes ? 'no two-pane grid' : 'no tab bar');
    else{
      const b = bar.getBoundingClientRect();
      add(1, 'tab bar inside the left pane', b.right <= panes.l[1] + 0.5 ? 'ok' : 'FAIL',
        `bar ${r1(b.left)}-${r1(b.right)}, top ${r1(b.top)}; left pane ends ${r1(panes.l[1])}`);
    }
    // 2. No header button inside the right inset (D1).
    const limit = W - ins.right;
    const btns = [...document.querySelectorAll('.wrap > header button')].filter(shown);
    const over = btns.filter(b => b.getBoundingClientRect().right > limit + 0.5);
    add(2, 'header buttons clear of the right inset', !btns.length ? 'n/a' : over.length ? 'FAIL' : 'ok',
      `limit ${r1(limit)}; ` + btns.map(b => `#${b.id} ${r1(b.getBoundingClientRect().right)}`).join(', '));
    // 3. No left pane that scrolls sideways (D4).
    const prim = [...document.querySelectorAll('.posture-split > .split-primary')].filter(shown);
    const wide = prim.filter(p => p.scrollWidth > p.clientWidth);
    add(3, 'left pane does not scroll sideways', !prim.length ? 'n/a' : wide.length ? 'FAIL' : 'ok',
      prim.map(p => `${p.parentElement.id} scrollWidth ${p.scrollWidth} / clientWidth ${p.clientWidth}`).join(', ') || 'no .split-primary');
    // 4. No visible text within 50vw +/- band (D3): each element's own text
    // nodes, measured as glyph boxes, cut by their clipping ancestors.
    const lo = crease - band, hi = crease + band, hits = [];
    // Held upright (UX-128) the fold runs across: the same test on y.
    {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for(let n = walker.nextNode(); n; n = walker.nextNode()){
      if(!n.nodeValue.trim()) continue;
      const el = n.parentElement;
      if(!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
      const cs = getComputedStyle(el);
      if(cs.visibility === 'hidden') continue;
      range.selectNodeContents(n);
      for(const rc of range.getClientRects()){
        const a0 = portrait ? rc.top : rc.left, a1 = portrait ? rc.bottom : rc.right;
        if(rc.width < 2 || rc.height < 2 || a1 <= lo || a0 >= hi) continue;
        const v = clipped(el, rc);
        if(!v || (portrait ? v.bottom : v.right) <= lo || (portrait ? v.top : v.left) >= hi || !opaque(el)) continue;
        hits.push(portrait ? `"${n.nodeValue.trim().slice(0, 24)}" y${r1(v.top)}-${r1(v.bottom)} @x${r1(v.left)}` : `"${n.nodeValue.trim().slice(0, 24)}" ${r1(v.left)}-${r1(v.right)} @y${r1(v.top)}`);
        break;
      }
    }
    add(4, `no text across the crease (${portrait ? 'y ' : ''}${r1(lo)}-${r1(hi)})`, hits.length ? 'FAIL' : 'ok',
      hits.length ? `${hits.length} text box(es): ${hits.slice(0, 4).join('; ')}${hits.length > 4 ? '; ...' : ''}` : 'none');
    }
    // 5. Today: Log set on screen, no pane scrolled (D5).
    const todayShown = shown(document.getElementById('todayView'));
    const log = document.getElementById('upNextLog');
    if(!todayShown) add(5, 'Log set on screen', 'n/a', 'not Today');
    else if(!shown(log)) add(5, 'Log set on screen', 'n/a', '#upNextLog not shown');
    else{
      const b = log.getBoundingClientRect(), floor = H - ins.bottom, v = clipped(log, b);
      const ok = b.bottom <= floor + 0.5 && v && v.bottom >= b.bottom - 0.5;
      add(5, 'Log set on screen', ok ? 'ok' : 'FAIL',
        `#upNextLog ${r1(b.top)}-${r1(b.bottom)}; screen floor ${r1(floor)}; visible to ${v ? r1(v.bottom) : 'none (clipped)'}`);
    }
    // 6. The celebration banner, when active, inside the right column (D8).
    const cb = document.querySelector('#celebrateBanner.active');
    if(!cb) add(6, 'celebration banner inside the right column', 'n/a', 'not active');
    else{
      const b = cb.getBoundingClientRect();
      const col = panes ? panes.r : [crease, limit];
      add(6, 'celebration banner inside the right column', b.left >= col[0] - 0.5 && b.right <= col[1] + 0.5 ? 'ok' : 'FAIL',
        `banner ${r1(b.left)}-${r1(b.right)}; right column ${r1(col[0])}-${r1(col[1])}`);
    }
    // 7. The rail's buttons are hit where they're drawn (UX-100): UX-79's
    // header stacking context put the cog, Search, Coach and the mark under
    // the rail (.nav-pills), so a tap on them landed on the rail.
    if(!panes) add(7, 'rail buttons hit', 'n/a', 'no two-pane grid');
    else{
      const ids = ['brandHome', 'globalSearchBtn', 'coachFab', 'settingsCog', 'navToday', 'navLog', 'navAnalysis', 'navHistory', 'navMore'];
      const miss = [];
      for(const id of ids){
        const el = document.getElementById(id);
        if(!shown(el)){ miss.push(`#${id} not shown`); continue; }
        const b = el.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        if(!hit || !el.contains(hit)) miss.push(`#${id} under ${hit ? (hit.id ? '#' + hit.id : '.' + String(hit.className).split(' ')[0]) : 'nothing'}`);
      }
      add(7, 'rail buttons hit', miss.length ? 'FAIL' : 'ok', miss.length ? miss.join(', ') : ids.length + ' buttons');
    }
    const vv = window.visualViewport;
    return { viewport: `${W}x${H}`, insets: `${ins.top} / ${ins.right} / ${ins.bottom} / ${ins.left}`,
      crease: r1(crease), panes: fmtPanes || 'none', scale: vv ? vv.scale : 1, checks };
  }, { ins: (state && state.insets) || DUO.insets, band: DUO.creaseBand, portrait: !!(state && state.portrait), foldPx: DUO_PORT.foldPx });
}

async function duoRailTaps(page){
  const tap = async id => { const b = await (await page.$('#' + id)).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(400); };
  const shownView = () => page.evaluate(() => ['todayView', 'logView'].filter(id => getComputedStyle(document.getElementById(id)).display !== 'none').join(','));
  const steps = [];
  await tap('navLog'); steps.push(`Food tab -> ${await shownView()}`);
  await tap('navToday'); steps.push(`Today tab -> ${await shownView()}`);
  await tap('settingsCog');
  const open = await page.evaluate(() => !!document.querySelector('#settingsOverlay.active'));
  steps.push(`cog -> Settings ${open ? 'open' : 'not open'}`);
  const ok = steps[0].endsWith('-> logView') && steps[1].endsWith('-> todayView') && open;
  return { n: 8, name: 'rail taps (touch)', result: ok ? 'ok' : 'FAIL', detail: steps.join('; ') };
}

function geometryText(label, id, g){
  return [`geometry ${label} ${id}: ${g.viewport}, insets ${g.insets} (t/r/b/l), crease ${g.crease}, panes ${g.panes}`]
    .concat(g.checks.map(c => `  ${c.result.padEnd(4)} ${c.n}. ${c.name}: ${c.detail}`)).join('\n');
}

// Criterion 3: the Progress shot (every group seeded open) must be taller than
// the same tab with the groups at their defaults (Body & Health and Training
// collapsed). Measured after the shot, in the same page, so it can't change it.
async function checkGroupsOpen(page, state, file){
  const shot = pngInfo(file).height / (state.dpr || DPR);
  const r = await page.evaluate(() => {
    const headers = [...document.querySelectorAll('#analysisView > .analysis-group-header')];
    const open = headers.filter(h => h.getAttribute('aria-expanded') === 'true').length;
    for(const h of headers) setAnalysisGroupCollapsed(h, !!ANALYSIS_GROUP_DEFAULT_COLLAPSED[h.dataset.group]);
    return { groups: headers.length, open };
  });
  await settle(page);
  const collapsed = await page.evaluate(() => document.documentElement.scrollHeight);
  return { shot, collapsed, groups: r.groups, open: r.open, pass: shot > collapsed };
}

// ---- CLI -------------------------------------------------------------------
function parseArgs(argv){
  const a = { rev: null, base: null, out: path.join(HERE, 'out'), only: null, store: false, today: false, tabs: false, duo: false, duoClosed: false, toast: false };
  for(let i = 0; i < argv.length; i++){
    const k = argv[i];
    const v = () => { const x = argv[++i]; if(x === undefined) throw new Error(`${k} needs a value`); return x; };
    if(k === '--rev') a.rev = v();
    else if(k === '--base') a.base = v();
    else if(k === '--out') a.out = path.resolve(v());
    else if(k === '--only') a.only = v().split(',').map(s => s.trim()).filter(Boolean);
    else if(k === '--store') a.store = true;
    else if(k === '--today') a.today = true;
    else if(k === '--tabs') a.tabs = true;
    else if(k === '--duo') a.duo = true;
    else if(k === '--duo-closed') a.duoClosed = true;
    else if(k === '--toast') a.toast = true;
    else if(k === '--css-coverage') CSS_COVERAGE = true;
    else if(k === '-h' || k === '--help'){ console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 45).join('\n')); process.exit(0); }
    else throw new Error(`unknown option ${k}`);
  }
  return a;
}

function git(args){ return execSync(`git ${args}`, { cwd: ROOT, encoding: 'utf8' }).trim(); }

// A commit's files, extracted to a temp dir. The checkout is never touched.
function snapshot(rev){
  const sha = git(`rev-parse --verify ${JSON.stringify(rev + '^{commit}')}`);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `visual-${sha.slice(0, 8)}-`));
  execSync(`git archive --format=tar ${sha} | tar -x -C ${JSON.stringify(dir)}`, { cwd: ROOT, shell: '/bin/bash' });
  return { dir, label: sha.slice(0, 8), sha, temp: true };
}

// ---- A tiny static server (localhost only) ----------------------------------
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon',
};
function serve(dir){
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let p = decodeURIComponent(url.pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(dir, path.normalize(p));
    if(!file.startsWith(dir + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// ---- Seeding -----------------------------------------------------------------
function appVersionOf(dir){
  const m = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/);
  if(!m) throw new Error(`no APP_VERSION in ${dir}/index.html`);
  return m[1];
}

function seedFor(state, fixture, appVersion){
  if(state.firstRun) return {}; // an empty device: no profiles at all
  const seed = {};
  for(const [k, v] of Object.entries(fixture)) seed[k] = v === '__APP_VERSION__' ? appVersion : v;
  const ns = 'trainingLog_usr1:';
  seed[ns + 'active-view'] = state.view;
  // v3.623 (UX-11): this week's recap sheet already seen, except in the recap states
  // (the fixture's today is Monday 2 November 2026), so it covers no other state.
  if(!state.recap) seed[ns + 'weekly-recap-seen'] = TODAY_KEY;
  if(state.rest){
    // Resting after Bench set 2: 2:30 left of 4:00. restoreRestTimer resumes it.
    seed[ns + 'rest-timer-state'] = JSON.stringify({ endsAt: FROZEN_NOW + 150 * 1000, total: 240 });
  }
  // Store frames only: window.storage preferences (e.g. Analysis groups).
  if(state.storage) for(const [k, v] of Object.entries(state.storage)) seed[ns + k] = v;
  return seed;
}

// Runs in the page before any of its scripts, on every navigation.
function initScript({ seed }){
  try{
    if(!sessionStorage.getItem('__visual_seeded')){
      localStorage.clear();
      for(const k of Object.keys(seed)) localStorage.setItem(k, seed[k]);
      sessionStorage.setItem('__visual_seeded', '1');
    }
    // The launch preset: the cold-launch mark has already played this session.
    sessionStorage.setItem('launch-played', '1');
  }catch(e){}
  // A seeded Math.random (mulberry32), so any rotating copy picks the same line.
  let t = 0x5eed;
  Math.random = function(){
    t = (t + 0x6D2B79F5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Shooting ----------------------------------------------------------------
async function settle(page){
  await page.evaluate(() => document.fonts.ready);
  // Wait for the DOM to go quiet: 400 ms with no mutation, at most 8 s.
  await page.evaluate(() => new Promise(resolve => {
    let timer = null;
    const done = () => { obs.disconnect(); clearTimeout(cap); resolve(); };
    const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 400); });
    obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    timer = setTimeout(done, 400);
    const cap = setTimeout(done, 8000);
  }));
  await page.evaluate(() => document.fonts.ready);
  // TOOL-04: and until the celebrate banner's and the undo pill's clearances (body's
  // --celebrate-clear and --toast-clear, set from their measured heights) hold for two
  // frames, at most 3 s. A late DOM change (a launch reading, the milestone banner) can
  // restart the quiet timer at a different point on each path, and the banner's clearance
  // then wasn't final when one side was shot (today-dark-402-rm, about 6% apart).
  await page.evaluate(() => new Promise(resolve => {
    const read = () => { const st = document.body && document.body.style; return st ? st.getPropertyValue('--celebrate-clear') + '|' + st.getPropertyValue('--toast-clear') : ''; };
    let last = read(), same = 0;
    const end = performance.now() + 3000;
    const tick = () => {
      const v = read();
      if(v === last) same++; else { same = 0; last = v; }
      if(same >= 2 || performance.now() > end) resolve(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  await page.evaluate(() => document.fonts.ready);
  // Finish what can finish; park what loops at its start.
  await page.evaluate(() => {
    for(const a of document.getAnimations()){
      try{
        const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        if(t && t.endTime === Infinity){ a.pause(); a.currentTime = 0; }
        else a.finish();
      }catch(e){}
    }
    if(document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// A store frame's step: let the boot render finish, run the step in the page,
// then bring what it returns (an element or an id) to the top of the screen,
// just under whatever sticky bars sit there.
async function runStoreStep(page, state){
  await settle(page);
  const fn = STORE_STEPS[state.step];
  if(!fn) throw new Error(`${state.id}: unknown store step ${state.step}`);
  await page.evaluate(`(() => {
    const t = (${fn})();
    const el = typeof t === 'string' ? document.getElementById(t) : t;
    if(!el) throw new Error(${JSON.stringify(state.id)} + ': store step found no target');
    window.__storeTarget = el;
  })()`);
  await settle(page);
  // Two passes: scrolling can reveal a sticky bar (Today's compact day title)
  // that wasn't there before, so the second pass measures again.
  for(let pass = 0; pass < 2; pass++){
    await page.evaluate(() => {
      const el = window.__storeTarget;
      // A target inside a scrolling panel (Settings) is centred in that panel.
      let box = el.parentElement;
      while(box && box !== document.body){
        const oy = getComputedStyle(box).overflowY;
        if((oy === 'auto' || oy === 'scroll') && box.scrollHeight > box.clientHeight) break;
        box = box.parentElement;
      }
      if(box && box !== document.body){
        const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
        box.scrollTop += (r.top - b.top) - (box.clientHeight - r.height) / 2;
        return;
      }
      // Otherwise the page scrolls, and the target sits below the lowest
      // sticky or fixed bar pinned to the top of the screen.
      let under = 0;
      for(const n of document.querySelectorAll('body *')){
        const cs = getComputedStyle(n);
        if(cs.position !== 'sticky' && cs.position !== 'fixed') continue;
        if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
        const r = n.getBoundingClientRect();
        if(r.height > 0 && r.height < 200 && r.top <= 1 && r.bottom > 0 && r.width > innerWidth / 2) under = Math.max(under, r.bottom);
      }
      const top = el.getBoundingClientRect().top + scrollY - under - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    });
    await settle(page);
  }
  await page.evaluate(() => { delete window.__storeTarget; });
}

// --today steps: the taps a person would make (the day sheet, the date bar),
// or a pane scrolled. A base without the element fails loudly, never silently.
async function runTodayStep(page, state){
  if(state.firstRun) return;
  await settle(page);
  if(state.daySheet || state.pickDay){
    await page.click('#upNextDayBtn');
    await page.waitForSelector('#daySheet.active', { timeout: 10000 });
    if(state.pickDay){
      await page.click(`#daySheet #tabs .tab:nth-child(${state.pickDay})`);
      await settle(page);
      if(await page.$('#daySheet.active')) await page.click('#daySheetClose');
    }
  }
  if(state.back) for(let i = 0; i < state.back; i++){ await page.click('#logDatePrev'); await settle(page); }
  if(state.scrollPane){
    const [sel, y] = state.scrollPane;
    await page.evaluate(([s, top]) => {
      const el = document.querySelector(s);
      if(!el) throw new Error('no pane ' + s);
      el.scrollTop = top;
    }, [sel, y]);
  }
}

async function shootAll({ dir, label }, states, outRoot, fixtures){
  const server = await serve(dir);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const appVersion = appVersionOf(dir);
  const outDir = path.join(outRoot, label);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars', '--disable-lcd-text'],
  });
  const run = { label, appVersion, origin, frozenNow: new Date(FROZEN_NOW).toISOString(), states: [], blocked: [], localRequests: 0, pageErrors: [] };
  try{
    for(const state of states){
      const t0 = Date.now();
      const context = await browser.newContext({
        viewport: state.viewport || SIZES[state.size], deviceScaleFactor: state.dpr || DPR, isMobile: false, hasTouch: true,
        colorScheme: state.theme, reducedMotion: state.motion, forcedColors: 'none',
        timezoneId: TIMEZONE, locale: LOCALE, serviceWorkers: 'block',
      });
      // Everything outside the harness's own server is aborted and counted.
      await context.route('**/*', route => {
        const u = new URL(route.request().url());
        if((u.hostname === '127.0.0.1' || u.hostname === 'localhost') && u.origin === origin){ run.localRequests++; return route.continue(); }
        if(u.protocol === 'data:' || u.protocol === 'blob:') return route.continue();
        run.blocked.push({ state: state.id, url: route.request().url() });
        return route.abort('blockedbyclient');
      });
      // WebSockets don't go through route(); none are expected, but count them too.
      context.on('page', p => p.on('websocket', ws => run.blocked.push({ state: state.id, url: ws.url() })));
      await context.addInitScript(initScript, { seed: seedFor(state, fixtures[state.fixture || 'default'], appVersion) });
      const page = await context.newPage();
      // --duo (TOOL-03): the open screen's safe-area insets, before the page loads.
      if(state.insets){
        const cdp = await context.newCDPSession(page);
        await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: state.insets });
        // The panes' overlay scrollbars flash and fade on their own clock, which
        // made a shot differ run to run; iOS shows none at rest either.
        await cdp.send('Emulation.setScrollbarsHidden', { hidden: true });
      }
      if(CSS_COVERAGE) await page.coverage.startCSSCoverage({ resetOnNavigation: false });
      await page.clock.setFixedTime(FROZEN_NOW);
      page.on('pageerror', e => run.pageErrors.push({ state: state.id, message: String(e.message || e) }));

      await page.goto(origin + '/index.html', { waitUntil: 'load' });
      if(state.firstRun){
        await page.waitForSelector('#userPickerOverlay.active', { timeout: 15000 });
        if(state.createProfile){
          // --today: a first profile made the way a person makes one.
          await page.fill('#newUserNameInput', 'Sam');
          await page.click('#newUserCreateBtn');
          await page.waitForFunction(() => !document.querySelector('#userPickerOverlay.active') && typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, { timeout: 30000 });
        }
      }else{
        await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, { timeout: 30000 });
        // v3.609 (UX-29): the timer running, not the pill showing. With the
        // cover in view the pill steps aside (the cover shows the rest).
        if(state.rest) await page.waitForSelector('#restTimer.active', { state: 'attached', timeout: 10000 });
        if(state.finish){
          // A base from before v3.598 has no finish sheet: it shoots plain Today.
          const opened = await page.evaluate(async () => {
            if(typeof openFinishSheet !== 'function') return false;
            openFinishSheet(await finishSheetModel(document.getElementById('exerciseList'), selectedLogDate, activeProgram));
            return true;
          });
          if(opened) await page.waitForSelector('#finishSheet.active', { timeout: 10000 });
        }
        if(state.intervalAt){
          const ok = await page.evaluate(async at => {
            if(typeof startInterval !== 'function') return false;
            programs['custom:harnessint'] = {label: 'Jump Rope', custom: true, blocks: false, days: {d1: {label: 'Day 5', sub: 'HIIT Intervals', plate: 'p-green', plateNum: '10',
              exercises: [{name: 'Jump Rope — Tabata Intervals', sets: '8×20s', noWeight: true, group: {kind: 'interval', size: 1, work: 20, roundRest: 10, maxRounds: 8}},
                {name: 'Jump Rope — Freestyle Flow', sets: '4×2min', noWeight: true}]}}};
            await enterProgram('custom:harnessint');
            await new Promise(r => setTimeout(r, 400));
            if(at === 'run'){
              // The page clock is frozen, so the countdown is moved by its own deadline: 66 s in (round 3, 6 s of work done).
              startInterval();
              intervalRun.deadline -= 66000; intervalRun.workStart -= 66000;
              const realCue = playCue; playCue = () => {}; intervalTick(); playCue = realCue;
            }
            document.getElementById('undoToast').classList.remove('active');
            window.scrollTo(0, 0);
            return true;
          }, state.intervalAt);
          if(ok) await page.waitForTimeout(600);
        }
        if(state.flowAt){
          const ok = await page.evaluate(async at => {
            if(typeof exerciseGroups !== 'function' || typeof renderCoverRound !== 'function') return false;
            const poses = ['Tree Pose', 'Triangle Pose', 'Warrior II', 'Bridge Hold', 'Seated Forward Fold'];
            programs['custom:harnessflow'] = {label: 'Yoga', custom: true, blocks: false, days: {d1: {label: 'Day 1', sub: 'Hatha Flow', plate: 'p-yellow', plateNum: '15',
              exercises: poses.map((name, i) => ({name, sets: i === 0 || i === 2 ? '3×30s/side' : i === 4 ? '3×45s' : '3×20-30s', noWeight: true, ...(i === 0 ? {group: {kind: 'flow', size: 5, roundRest: 30}} : {})}))}}};
            await enterProgram('custom:harnessflow');
            await new Promise(r => setTimeout(r, 400));
            const list = document.getElementById('exerciseList');
            const logRow = (e, r) => {
              const row = list.querySelector(`.round-group .set-row[data-ex-idx="${e}"][data-set-idx="${r}"]`);
              const chip = list.querySelector(`.set-chip[data-ex-idx="${e}"][data-set-idx="${r}"]`);
              commitSet(row, chip && chip._values && chip._values.reps ? chip._values : {reps: String(coverTimedValue(row.closest('.round-group').querySelector(`.exercise input[data-idx="${e}"]`).closest('.exercise').querySelector('.ex-sets > span')))});
            };
            const settle = () => new Promise(r => setTimeout(r, 120));
            for(let e = 0; e < 5; e++){ logRow(e, 0); await settle(); }
            if(at === 'mid'){
              if(restTimerEndsAt) document.getElementById('restTimerClose').click();
              logRow(0, 1); await settle(); logRow(1, 1); await settle();
            }
            document.getElementById('undoToast').classList.remove('active');
            renderUpNext(); window.scrollTo(0, 0);
            return true;
          }, state.flowAt);
          if(ok) await page.waitForTimeout(600);
        }
        if(state.builder){
          const opened = await page.evaluate(async () => {
            if(typeof openRoutineBuilder !== 'function') return false;
            await openRoutineBuilder('settings');
            return true;
          });
          if(opened){
            // v3.814 (UX-116): the builder opens on the week; Monday's row opens Day 1.
            if(await page.$('#routineBuilder .rb-wk-open')) await page.click('#routineBuilder .rb-wk-open[data-day="0"]');
            await page.click('#routineBuilder .rb-chip[data-sub="Push"]');
            for(const q of ['bench', 'overhead', 'incline db press']){
              await page.fill('#rbSearch', q);
              await page.click('#rbResults .rb-result');
            }
            // v3.818 (UX-117): the first row open with its own rest, RPE and note, rows 2-3 a superset.
            if(await page.$('#rbList .rb-row-head')){
              await page.click('#rbList .rb-group[data-k="1"]').catch(() => {});
              await page.click('#rbList .rb-row-head[data-k="0"]');
              for(const [cls, v] of [['rb-rest', '3:00'], ['rb-rpe', '8'], ['rb-note', 'Pause on chest']]){
                await page.fill(`#rbList .${cls}[data-k="0"]`, v); await page.dispatchEvent(`#rbList .${cls}[data-k="0"]`, 'change');
              }
            }
            await page.fill('#rbSearch', 'lat');
            await page.waitForTimeout(300);
          }
        }
        if(state.builderWeek){
          const opened = await page.evaluate(async () => {
            if(typeof openRoutineBuilder !== 'function') return false;
            await openRoutineBuilder('settings');
            return true;
          });
          if(opened && await page.$('#routineBuilder .rb-wk-open')){
            const days = [['Push', ['bench', 'overhead', 'incline db press', 'lateral', 'tricep', 'dip']], ['Pull', ['barbell row', 'lat pull', 'face', 'ez', 'hammer', 'chin']], ['Legs', ['back squat', 'romanian', 'leg press', 'standing calf']]];
            await page.click('#routineBuilder .rb-wk-open[data-day="0"]');
            for(let d = 0; d < days.length; d++){
              await page.click(`#routineBuilder .rb-chip[data-sub="${days[d][0]}"]`);
              for(const q of days[d][1]){ await page.fill('#rbSearch', q); await page.click('#rbResults .rb-result'); }
              await page.click(d < days.length - 1 ? '#rbNext' : '#rbFinish');
            }
            await page.fill('#rbName', 'PPL, 6 days');
            await page.click('#routineBuilder .rb-wk-more[data-wd="2"]'); await page.click('#rbSheet .rb-pick-day[data-wd="5"]'); await page.click('#rbSheetPut');
            await page.click('#routineBuilder .rb-wk-more[data-wd="0"]'); await page.click('#rbSheet .rb-pick-day[data-wd="3"]'); await page.click('#rbSheetPut');
            await page.click('#routineBuilder .rb-wk-more[data-wd="4"]'); await page.click('#rbSheet .rb-pick-day[data-wd="1"]'); await page.click('#rbSheetPut');
            if(state.builderWeek === 'rail'){
              await page.click('#rbStart');
              await page.waitForTimeout(800);
              await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.hidden = true, c.classList.remove('active', 'show'); if(typeof openDaySheet === 'function') openDaySheet(); });
            }
            if(state.builderWeek === 'edit'){
              await page.click('#rbStart');
              await page.waitForTimeout(600);
              await page.evaluate(async () => { await openRoutineBuilder('settings', activeProgram); });
            }
            if(state.builderWeek === 'sheet'){
              await page.click('#routineBuilder .rb-wk-more[data-wd="0"]');
              await page.click('#rbSheet .rb-pick-day[data-wd="6"]');
            }
            await page.waitForTimeout(300);
          }
        }
        if(state.builderImport){
          const opened = await page.evaluate(async () => {
            if(typeof openRoutineImport !== 'function') return false;
            await openRoutineImport('settings');
            return true;
          });
          // v3.823 (UX-119): frame 3 shows "Photo or PDF?" open.
          if(opened && state.builderImport === 'import' && await page.$('#rbSrcPhoto')) await page.click('#rbSrcPhoto');
          if(opened && state.builderImport === 'review'){
            await page.click('#rbSrcPaste');
            await page.fill('#rbPasteText', 'Monday: Push\nBench 4x6-8 rest 3min\nOHP 3x8-10 @8\nDB press 3x10\nwhatever feels good\n\nTuesday: Pull\nHammer strength iso row 3x12\nPull ups 4x8\nHamer curls 3x12');
            await page.click('#rbRead');
          }
          await page.waitForTimeout(300);
        }
        // v3.652 (UX-17a): open the first exercise from its header, as a tap does.
        if(state.openFirst){
          await page.click('#exerciseList .exercise-block .exercise .ex-name');
          await page.waitForSelector('#exerciseList .exercise-block.open', { timeout: 10000 });
          await page.waitForTimeout(400);
          // Its warm-up chips (or, on a base without them, the open exercise) in the middle of the viewport.
          await page.evaluate(() => {
            const el = document.querySelector('#exerciseList .exercise-block.open > .warmup-chips') || document.querySelector('#exerciseList .exercise-block.open');
            el.scrollIntoView({ block: 'center' });
          });
          await page.waitForTimeout(300);
        }
        if(state.supersetNext){
          // As tools/design/flow/render.js's tickBefore does it.
          await page.evaluate(name => {
            for(const b of document.querySelectorAll('#exerciseList > .exercise-block')){
              if([...b.querySelectorAll('.set-row-owner')].some(o => o.textContent.trim() === name)) break;
              b.querySelectorAll('.exercise input[type=checkbox]').forEach(c => { c.checked = true; });
            }
            renderAllSetChips(); renderUpNext();
            if(restTimerEndsAt) document.getElementById('restTimerClose').click();
            window.scrollTo(0, 0);
          }, state.supersetNext);
          await page.waitForTimeout(500);
        }
        // v3.658 (UX-64): the lifts before ticked (as supersetNext), then the
        // lift's sets logged on the cover (Log set, as a person taps it) until the
        // drop is offered, closing each rest. On a base without the offer, its sets
        // are simply logged.
        if(state.dropOffer){
          await page.evaluate(name => {
            for(const b of document.querySelectorAll('#exerciseList > .exercise-block')){
              if([...b.querySelectorAll('.set-row-owner')].some(o => o.textContent.trim() === name)) break;
              b.querySelectorAll('.exercise input[type=checkbox]').forEach(c => { c.checked = true; });
            }
            renderAllSetChips(); renderUpNext();
            if(restTimerEndsAt) document.getElementById('restTimerClose').click();
          }, state.dropOffer);
          for(let i = 0; i < 10; i++){
            const lift = await page.evaluate(() => document.getElementById('upNextLift').textContent.trim());
            // v3.676 (UX-69): the cover now stays on the lift while its drop is offered.
            if(lift !== state.dropOffer || await page.evaluate(() => typeof coverDropOffer !== 'undefined' && !!coverDropOffer)) break;
            await page.click('#upNextLog');
            await page.waitForTimeout(500);
            await page.evaluate(() => { const d = document.getElementById('coverDrop'); if(!(d && !d.hidden) && restTimerEndsAt) document.getElementById('restTimerClose').click(); });
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(300);
        }
        // v3.651 (BL-79): a logged set's sheet, then Drop set (two taps, as a person makes them).
        if(state.dropSheet){
          const chip = page.locator('#upNextChips .cover-chip.is-done:visible, #exerciseList .set-chip.is-done:visible').first();
          if(await chip.count()){
            await chip.click();
            await page.waitForSelector('#setSheet.open', { timeout: 10000 });
            const drop = await page.$('#setSheetDropBtn:not([hidden])');
            if(drop) await drop.click();
            await page.waitForTimeout(400);
          }
        }
        if(state.recapBlock){
          const opened = await page.evaluate(async () => {
            if(typeof blockRecap !== 'function') return false; // a base from before v3.645
            const m = await weeklyRecapModel(dateKeyMinusDays(mondayOf(getTodayKey()), 7));
            if(!m) return 'no recap model';
            const cs = ((await window.storage.get('program-cycle-start')) || {}).value || dateKeyMinusDays(m.weekStartKey, 28);
            // Every block of the fixture counted, so the variant shows on this week.
            const days = []; for(let d = cs; d <= m.end; d = dateKeyMinusDays(d, -1)) days.push(d);
            await window.storage.set('activity-dates', JSON.stringify(days));
            const start = dateKeyMinusDays(m.end, 7 * DELOAD_CYCLE_WEEKS - 1);
            await window.storage.set('program-cycle-start', start);
            m.block = await blockRecap(start, m.weekStartKey, m.end, m.planned);
            if(!m.block) return 'no block';
            m.title = 'Block complete';
            m.share = blockShareCardData(m.block, m.program, (m.strip.filter(d => d.state === 'trained').pop() || {}).id || activeDay);
            openRecapSheet(m);
            return true;
          });
          if(opened !== true && opened !== false) throw new Error(`${state.id}: the block sheet did not open (${opened})`);
          if(opened) await page.waitForSelector('#recapSheet.active', { timeout: 10000 });
        }
        if(state.banner){
          await page.evaluate(async (kind) => {
            if(kind === 'urgent'){
              storageHealth.degraded = true; storageHealth.spilled.add('harness-a'); storageHealth.spilled.add('harness-b');
              renderStorageBanner();
              return;
            }
            // showUpdateBanner lives inside the service-worker registration
            // closure; the harness has no waiting worker, so it runs the
            // page's own function source with a stand-in worker.
            const html = await (await fetch('/index.html')).text();
            // v3.924 (BL-179): it's async and asks the worker's version through waitingWorkerVersion.
            const fnSrc = name => { const start = html.indexOf(name); let i = html.indexOf('{', start), depth = 0;
              for(; i < html.length; i++){ if(html[i] === '{') depth++; else if(html[i] === '}' && --depth === 0) break; }
              return html.slice(start, i + 1); };
            (0, eval)(fnSrc('function waitingWorkerVersion(worker){'));
            (0, eval)('(' + fnSrc('async function showUpdateBanner(worker){') + ')')({ postMessage(){} });
          }, state.banner);
          await page.waitForSelector(state.banner === 'urgent' ? '#storageBannerExport' : '#updateReloadBtn', { timeout: 10000 });
          await page.evaluate(() => window.scrollTo(0, 0));
        }
      }
      if(state.group === 'today') await runTodayStep(page, state);
      if(state.group === 'tabs') await runTabsStep(page, state);
      if(state.group === 'duo') await runDuoStep(page, state);
      if(state.group === 'duoclosed') await runDuoClosedStep(page, state);
      if(state.group === 'toast') (run.toastChecks = run.toastChecks || []).push(await runToastStep(page, state));
      if(state.step) await runStoreStep(page, state);
      await settle(page);
      const file = path.join(outDir, `${state.id}.png`);
      await page.screenshot({ path: file, animations: 'disabled', caret: 'hide', scale: 'device', fullPage: !!state.fullPage });
      run.states.push({ id: state.id, ms: Date.now() - t0, bytes: fs.statSync(file).size });
      if(state.group === 'duo'){
        const g = await duoGeometry(page, state);
        // 8. (UX-100) On the Today tab, real touchscreen taps: Food's tab, Today's tab, then the cog opens Settings.
        if(/^duo-today-/.test(state.id)) g.checks.push(await duoRailTaps(page));
        (run.geometry = run.geometry || []).push({ state: state.id, ...g });
      }
      if(state.groupsOpen){
        const c = await checkGroupsOpen(page, state, file);
        (run.groupChecks = run.groupChecks || []).push({ state: state.id, ...c });
      }
      process.stdout.write(`  ${label} ${state.id.padEnd(22)} ${String(Date.now() - t0).padStart(5)} ms\n`);
      if(CSS_COVERAGE){
        // Keyed by the sheet's own text, so the inline <style> unions across states.
        for(const e of await page.coverage.stopCSSCoverage()){
          if(!e.text) continue;
          const c = (run.cssCoverage = run.cssCoverage || {})[e.text] = (run.cssCoverage || {})[e.text] || { url: e.url, ranges: new Set(), states: 0 };
          c.states++;
          for(const r of e.ranges) c.ranges.add(`${r.start}:${r.end}`);
        }
      }
      await context.close();
    }
  }finally{
    await browser.close();
    server.close();
  }
  if(run.cssCoverage){
    const sheets = Object.entries(run.cssCoverage).map(([text, c]) => ({ url: c.url.replace(origin, ''), states: c.states, text,
      ranges: [...c.ranges].map(r => r.split(':').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]) }));
    fs.writeFileSync(path.join(outDir, 'css-coverage.json'), JSON.stringify({ label, appVersion, states: run.states.map(s => s.id), sheets }) + '\n');
    delete run.cssCoverage;
  }
  fs.writeFileSync(path.join(outDir, 'run.json'), JSON.stringify(run, null, 1) + '\n');
  return { outDir, run };
}

// ---- Diff and contact sheet (both drawn by Chromium; no image deps) --------
async function withPage(fn){
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'] });
  try{
    const context = await browser.newContext({ viewport: { width: SHEET_WIDTH, height: 900 }, deviceScaleFactor: 1 });
    await context.route('**/*', r => (r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    return await fn(await context.newPage());
  }finally{ await browser.close(); }
}

const dataUrl = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');

async function diffStates(states, headDir, baseDir, diffDir){
  fs.rmSync(diffDir, { recursive: true, force: true });
  fs.mkdirSync(diffDir, { recursive: true });
  const report = {};
  const pending = [];
  for(const s of states){
    const h = path.join(headDir, `${s.id}.png`), b = path.join(baseDir, `${s.id}.png`);
    if(!fs.existsSync(h) || !fs.existsSync(b)){ report[s.id] = { result: 'missing' }; continue; }
    if(fs.readFileSync(h).equals(fs.readFileSync(b))){ report[s.id] = { result: 'same', pixels: 0 }; continue; }
    pending.push(s.id);
  }
  if(pending.length){
    await withPage(async page => {
      await page.setContent('<canvas id="c"></canvas>');
      for(const id of pending){
        const r = await page.evaluate(async ([a, b]) => {
          const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
          const [A, B] = await Promise.all([load(a), load(b)]);
          const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height);
          const px = img => { const c = new OffscreenCanvas(w, h); const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
          const pa = px(A), pb = px(B);
          const c = document.getElementById('c'); c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          const out = ctx.createImageData(w, h);
          let n = 0;
          for(let i = 0; i < pa.length; i += 4){
            const same = pa[i] === pb[i] && pa[i + 1] === pb[i + 1] && pa[i + 2] === pb[i + 2] && pa[i + 3] === pb[i + 3];
            if(same){ const g = (pa[i] + pa[i + 1] + pa[i + 2]) / 3 * 0.3 + 160; out.data[i] = out.data[i + 1] = out.data[i + 2] = g; }
            else{ n++; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 64; }
            out.data[i + 3] = 255;
          }
          ctx.putImageData(out, 0, 0);
          return { pixels: n, total: w * h, sizeChanged: A.width !== B.width || A.height !== B.height, png: c.toDataURL('image/png') };
        }, [dataUrl(path.join(headDir, `${id}.png`)), dataUrl(path.join(baseDir, `${id}.png`))]);
        fs.writeFileSync(path.join(diffDir, `${id}.png`), Buffer.from(r.png.split(',')[1], 'base64'));
        report[id] = r.pixels === 0 && !r.sizeChanged
          ? { result: 'same', pixels: 0, note: 'bytes differ, pixels identical' }
          : { result: 'changed', pixels: r.pixels, share: +(r.pixels / r.total * 100).toFixed(3) };
      }
    });
  }
  fs.writeFileSync(path.join(diffDir, 'report.json'), JSON.stringify(report, null, 1) + '\n');
  return report;
}

const SHEET_WIDTH = 980;
const GROUP_TITLES = {
  402: 'iPhone 402×874: Today, Food, Progress, History (dark, then light)',
  904: 'Generic 4:3 foldable (not an iPhone) 904×678: Today, Food, Progress, History (dark, then light)',
  extra: 'Gym mode, rest timer, first-run sheet, finish sheet (402×874, dark and light)',
  reduce: 'Reduce Motion pass (402×874, dark)',
  today: 'Today audit (--today): 402 full page top to bottom, the states, and 904 viewports (dark, then light; DPR 1)',
  duo: `iPhone Duo open screen (--duo): ${DUO.width}×${DUO.height} @${DUO.dpr}x, insets ${DUO.insets.top} / ${DUO.insets.right} / ${DUO.insets.bottom} / ${DUO.insets.left} (t/r/b/l, inferred; UX-92 measures them), the six tabs then Today's states, each row dark | light. Hatched: the safe-area insets (the status column, the home indicator). Cyan: the crease at 50vw. Under each: geometry checks 1-8. Last two rows: held upright, ${DUO_PORT.width}×${DUO_PORT.height}, insets ${DUO_PORT.insets.top} / 0 / ${DUO_PORT.insets.bottom} / 0 (inferred), the fold across at ${DUO_PORT.foldPx} (50lvh, the screen's half; check 4 on y).`,
  duoclosed: `iPhone Duo outer screen, folded (--duo-closed): ${DUO_CLOSED.width}×${DUO_CLOSED.height} @${DUO_CLOSED.dpr}x (device readout), insets ${DUO_CLOSED.insets.top} / ${DUO_CLOSED.insets.right} / ${DUO_CLOSED.insets.bottom} / ${DUO_CLOSED.insets.left} (t/r/b/l, ${DUO_CLOSED.insetsSource}): Today ready and resting, the set sheet, Settings, Food, each pair dark | light. Hatched: the insets.`,
  tabs: 'Tab audit (--tabs): Food, Progress, History, Care, Coach, Learn, a masterclass, Settings, the More sheet, the coach sheet, a lift history, Search, the profile switcher, and the rest and undo pills, top to bottom (402 dark, then light; then 904 dark; DPR 1)',
};

async function contactSheet(states, headDir, file, meta, report){
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fig = s => {
    const r = report && report[s.id];
    const changed = r && r.result === 'changed';
    if(s.group === 'duo'){
      // TOOL-03: the status column (the right inset) hatched and the crease (50vw)
      // drawn over the shot, on the sheet only; the checks' results under it.
      const g = meta.geometry && meta.geometry[s.id];
      const ins = s.insets || DUO.insets;
      const res = g ? g.checks.map(c => `<span class="${c.result === 'FAIL' ? 'f' : c.result === 'ok' ? 'k' : 'na'}">${c.n} ${esc(c.result)}</span>`).join(' ') : '';
      const D = s.portrait ? DUO_PORT : DUO;
      return `<figure class="dw${s.portrait ? ' port' : ''}${changed ? ' changed' : ''}"><div class="frame"><img src="${dataUrl(path.join(headDir, `${s.id}.png`))}">`
        + (ins.right ? `<i class="inset-r" style="left:${(D.width - ins.right) / D.width * 100}%"></i>` : '')
        + (ins.top ? `<i class="inset-b" style="top:0;bottom:auto;height:${ins.top / D.height * 100}%;right:0"></i>` : '')
        + (ins.bottom ? `<i class="inset-b" style="top:${(D.height - ins.bottom) / D.height * 100}%;right:${ins.right / D.width * 100}%"></i>` : '')
        + (s.portrait ? `<i class="crease across" style="top:${DUO_PORT.foldPx / D.height * 100}%"></i><b class="crease-l across" style="top:${DUO_PORT.foldPx / D.height * 100}%">crease (50lvh, ${DUO_PORT.foldPx})</b></div>` : `<i class="crease"></i><b class="crease-l">crease (50vw)</b></div>`)
        + `<figcaption>${esc(s.id)}${changed ? ` · ${r.pixels} px` : ''}<span class="checks">${res}</span></figcaption></figure>`;
    }
    if(s.group === 'duoclosed'){ // UX-146: the insets hatched, labelled with their source in the title
      const D = DUO_CLOSED, ins = D.insets;
      return `<figure class="dc${changed ? ' changed' : ''}"><div class="frame"><img src="${dataUrl(path.join(headDir, `${s.id}.png`))}">`
        + `<i class="inset-t" style="height:${ins.top / D.height * 100}%"></i><i class="inset-f" style="height:${ins.bottom / D.height * 100}%"></i></div>`
        + `<figcaption>${esc(s.id)}${changed ? ` · ${r.pixels} px` : ''}</figcaption></figure>`;
    }
    if(s.group === 'today' || s.group === 'tabs') return `<figure class="${s.size === 904 ? 'tw' : 'tp'}${changed ? ' changed' : ''}"><img src="${dataUrl(path.join(headDir, `${s.id}.png`))}"><figcaption>${esc(s.id)}${changed ? ` · ${r.pixels} px` : ''}</figcaption></figure>`;
    return `<figure class="${s.size === 904 ? 'w' : 'p'}${changed ? ' changed' : ''}"><img src="${dataUrl(path.join(headDir, `${s.id}.png`))}"><figcaption>${esc(s.id)}${changed ? ` · ${r.pixels} px` : ''}</figcaption></figure>`;
  };
  const section = g => {
    const gs = states.filter(s => s.group === g);
    return gs.length ? `<section><h2>${esc(GROUP_TITLES[g])}</h2><div class="row g${g}">${gs.map(fig).join('')}</div></section>` : '';
  };
  const html = `<!doctype html><html><head><style>
    *{box-sizing:border-box;margin:0}
    body{background:#16161a;color:#e8e8ec;font:12px/1.3 "DejaVu Sans",sans-serif;padding:16px;width:${SHEET_WIDTH}px}
    h1{font-size:15px;font-weight:600;margin-bottom:2px} .meta{color:#9a9aa4;margin-bottom:6px}
    h2{font-size:12px;font-weight:600;color:#c4c4cc;margin:12px 0 6px}
    .row{display:flex;flex-wrap:wrap;gap:8px} .g904{max-width:760px}
    .pair{display:flex;gap:28px}
    figure{display:flex;flex-direction:column;gap:3px}
    img{display:block;border:1px solid #2c2c33;border-radius:3px}
    .p img{width:84px} .w img{width:178px}
    .p{width:84px} .w{width:178px}
    .tp img,.tp{width:112px} .tw img,.tw{width:236px} .gtoday,.gtabs{align-items:flex-start}
    figcaption{color:#9a9aa4;font-size:9px;overflow-wrap:anywhere}
    .changed img{border:3px solid #ff2d55} .changed figcaption{color:#ff6b86}${states.some(s => s.group === 'duo') ? `
    .dw,.dw img{width:466px} .gduo{align-items:flex-start} .dw.port,.dw.port img{width:328px}
    .dw .crease.across{top:50%;bottom:auto;left:0;right:0;width:auto;height:1px;margin:-0.5px 0 0} .dw .crease-l.across{top:50%;left:3px;margin:3px 0 0}
    .dw .frame{position:relative;line-height:0} .dw .frame i,.dw .frame b{position:absolute;display:block}
    .dw .inset-r{top:0;bottom:0;right:0;background:repeating-linear-gradient(135deg,rgba(255,196,0,.55) 0 1.5px,rgba(255,196,0,.08) 1.5px 6px);border-left:1px solid #ffc400}
    .dw .inset-b{left:0;bottom:0;background:repeating-linear-gradient(135deg,rgba(255,196,0,.3) 0 1px,transparent 1px 6px)}
    .dw .crease{top:0;bottom:0;left:50%;width:1px;margin-left:-0.5px;background:#00e5ff}
    .dw .crease-l{top:3px;left:50%;margin-left:4px;font:600 9px/1 "DejaVu Sans",sans-serif;color:#00131a;background:#00e5ff;padding:2px 3px;border-radius:2px}
    .dw figcaption{font-size:10px;display:flex;justify-content:space-between;gap:6px}
    .checks span{margin-left:4px} .checks .f{color:#ff6b86;font-weight:600} .checks .k{color:#7ddc9a} .checks .na{color:#6c6c76}` : ''}${states.some(s => s.group === 'duoclosed') ? `
    .dc,.dc img{width:230px} .gduoclosed{align-items:flex-start}
    .dc .frame{position:relative;line-height:0} .dc .frame i{position:absolute;display:block;left:0;right:0}
    .dc .inset-t{top:0;background:repeating-linear-gradient(135deg,rgba(255,196,0,.4) 0 1px,transparent 1px 6px);border-bottom:1px dashed #ffc400}
    .dc .inset-f{bottom:0;background:repeating-linear-gradient(135deg,rgba(255,196,0,.3) 0 1px,transparent 1px 6px);border-top:1px dashed #ffc400}` : ''}
  </style></head><body>
  <h1>Platestep visual harness: ${esc(meta.label)} (v${esc(meta.appVersion)})</h1>
  <div class="meta">${esc(meta.line)}</div>
  ${section('402')}${section('904')}
  <div class="pair">${section('extra')}${section('reduce')}</div>
  ${section('today')}${section('tabs')}${section('duo')}${section('duoclosed')}
  </body></html>`;
  await withPage(async page => {
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    await page.screenshot({ path: file, fullPage: true });
  });
  return fs.statSync(file).size;
}

// ---- Store frames: caption composite and contact sheet ------------------------
// Both stores' images are drawn by Chromium from the 1320x2868 capture: the
// caption in a band at the top on an opaque near-black ground, the capture
// scaled into the rest with rounded corners. No network, no image deps. The
// caption is set in Geist, the app's own font, read from the shot's fonts/.
function fontFace(dir){
  const f = path.join(dir, 'fonts', 'geist-latin-wght-normal.woff2');
  return fs.existsSync(f)
    ? `@font-face{font-family:"StoreCaption";src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format("woff2");font-weight:100 900}`
    : '';
}

function storeFrameHtml(spec, caption, capture, face){
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // The capture is fitted into the space under the band, keeping its ratio.
  const h = spec.height - spec.band - spec.pad;
  const w = Math.round(h * STORE.apple.width / STORE.apple.height);
  return `<!doctype html><html><head><style>${face}
    *{box-sizing:border-box;margin:0}
    html,body{width:${spec.width}px;height:${spec.height}px;background:${STORE.ground};overflow:hidden}
    body{font-family:"StoreCaption","DejaVu Sans",sans-serif;color:${STORE.ink}}
    .band{height:${spec.band}px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 ${spec.pad}px;gap:${Math.round(spec.font * 0.42)}px}
    .rule{width:${Math.round(spec.font * 0.9)}px;height:${Math.max(3, Math.round(spec.font / 18))}px;border-radius:2px;background:${STORE.accent}}
    h1{font-size:${spec.font}px;font-weight:700;line-height:1.06;letter-spacing:-0.025em;text-align:center;text-wrap:balance;max-width:${spec.width - spec.pad * 2}px}
    .shot{display:block;margin:0 auto;width:${w}px;height:${h}px;border-radius:${spec.radius}px;
      box-shadow:0 0 0 ${Math.max(2, Math.round(spec.radius / 20))}px rgba(255,255,255,0.14)}
  </style></head><body><div class="band"><div class="rule"></div><h1>${esc(caption)}</h1></div>
  <img class="shot" src="${capture}"></body></html>`;
}

async function composeStore(states, captureDir, outRoot, face){
  const made = { apple: [], play: [] };
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'] });
  try{
    for(const store of ['apple', 'play']){
      const spec = STORE[store];
      const dir = path.join(outRoot, store);
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });
      const context = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });
      await context.route('**/*', r => (r.request().url().startsWith('data:') ? r.continue() : r.abort()));
      const page = await context.newPage();
      for(const s of states){
        await page.setContent(storeFrameHtml(spec, s.caption, dataUrl(path.join(captureDir, `${s.id}.png`)), face), { waitUntil: 'load' });
        await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
        const file = path.join(dir, `${String(s.n).padStart(2, '0')}-${s.id}.png`);
        // An opaque page and omitBackground off: Chromium writes no alpha, which
        // Play requires. Checked below, not assumed.
        await page.screenshot({ path: file, omitBackground: false });
        const info = pngInfo(file);
        if(info.width !== spec.width || info.height !== spec.height) throw new Error(`${file}: ${info.width}x${info.height}, want ${spec.width}x${spec.height}`);
        if(info.alpha) throw new Error(`${file}: has an alpha channel (PNG colour type ${info.colorType})`);
        made[store].push({ id: s.id, file, ...info });
      }
      await context.close();
    }
  }finally{ await browser.close(); }
  return made;
}

// Width, height and colour type from a PNG's IHDR (types 4 and 6 carry alpha).
function pngInfo(file){
  const b = fs.readFileSync(file);
  if(b.readUInt32BE(12) !== 0x49484452) throw new Error(`${file}: not a PNG`);
  const colorType = b[25];
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), colorType, alpha: colorType === 4 || colorType === 6, bytes: b.length };
}

async function storeContactSheet(states, made, file, meta){
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const row = (store, title, w) => `<section><h2>${esc(title)}</h2><div class="row">${made[store].map((m, i) =>
    `<figure style="width:${w}px"><img style="width:${w}px" src="${dataUrl(m.file)}"><figcaption>${i + 1}. ${esc(states[i].caption)}<br><span>${esc(m.id)}</span></figcaption></figure>`).join('')}</div></section>`;
  const html = `<!doctype html><html><head><style>
    *{box-sizing:border-box;margin:0}
    body{background:#16161a;color:#e8e8ec;font:12px/1.3 "DejaVu Sans",sans-serif;padding:16px;width:${SHEET_WIDTH + 260}px}
    h1{font-size:15px;font-weight:600;margin-bottom:2px} .meta{color:#9a9aa4;margin-bottom:6px}
    h2{font-size:12px;font-weight:600;color:#c4c4cc;margin:14px 0 6px}
    .row{display:flex;flex-wrap:wrap;gap:10px}
    figure{display:flex;flex-direction:column;gap:4px}
    img{display:block;border:1px solid #2c2c33;border-radius:3px}
    figcaption{color:#c4c4cc;font-size:10px} figcaption span{color:#8a8a94}
  </style></head><body>
  <h1>Platestep store frames: ${esc(meta.label)} (v${esc(meta.appVersion)})</h1>
  <div class="meta">${esc(meta.line)}</div>
  ${row('apple', 'App Store, iPhone 6.9": 1320×2868 PNG', 160)}
  ${row('play', 'Google Play, phone: 1080×1920 PNG, no alpha', 160)}
  </body></html>`;
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'] });
  try{
    const context = await browser.newContext({ viewport: { width: SHEET_WIDTH + 260, height: 900 }, deviceScaleFactor: 1 });
    await context.route('**/*', r => (r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    await page.screenshot({ path: file, fullPage: true });
  }finally{ await browser.close(); }
  return fs.statSync(file).size;
}

async function mainStore(args, fixtures){
  if(args.base) throw new Error('--store does not diff; shoot each side with --store [--rev <commit>] and compare the folders');
  let states = buildStoreStates();
  if(args.only){
    const unknown = args.only.filter(id => !states.some(s => s.id === id));
    if(unknown.length) throw new Error(`unknown store frame id(s): ${unknown.join(', ')}`);
    states = states.filter(s => args.only.includes(s.id));
  }
  const root = path.join(args.out, 'store');
  fs.mkdirSync(root, { recursive: true });
  const head = args.rev ? snapshot(args.rev) : { dir: ROOT, label: 'worktree', temp: false };
  try{
    console.log(`store mode: shooting ${head.label} (${states.length} frames, ${STORE.viewport.width}x${STORE.viewport.height} @${STORE.dpr})`);
    const H = await shootAll({ dir: head.dir, label: 'capture' }, states, root, fixtures);
    const blocked = H.run.blocked.length;
    const made = await composeStore(states, H.outDir, root, fontFace(head.dir));
    const line = `${states.length} frames · frozen ${H.run.frozenNow} (${TIMEZONE}) · Chromium · ${STORE.viewport.width}×${STORE.viewport.height} @${STORE.dpr}`
      + ` · ${head.label}${head.sha ? ' ' + head.sha.slice(0, 8) : ''} · outbound requests blocked: ${blocked}`;
    const sheet = path.join(root, 'contact-sheet.png');
    const bytes = await storeContactSheet(states, made, sheet, { label: head.label, appVersion: H.run.appVersion, line });
    fs.writeFileSync(path.join(root, 'store.json'), JSON.stringify({
      label: head.label, appVersion: H.run.appVersion,
      frames: states.map((s, i) => ({ n: s.n, id: s.id, caption: s.caption, apple: path.relative(root, made.apple[i].file), play: path.relative(root, made.play[i].file) })),
    }, null, 1) + '\n');

    console.log('');
    console.log(`captures:      ${states.length} -> ${path.relative(process.cwd(), H.outDir)}/ (1320x2868)`);
    console.log(`apple:         ${made.apple.length} -> ${path.relative(process.cwd(), path.join(root, 'apple'))}/ (1320x2868)`);
    console.log(`play:          ${made.play.length} -> ${path.relative(process.cwd(), path.join(root, 'play'))}/ (1080x1920, no alpha)`);
    console.log(`local requests: ${H.run.localRequests}`);
    console.log(`outbound requests blocked: ${blocked}`);
    for(const b of H.run.blocked) console.log(`  BLOCKED ${b.state}: ${b.url}`);
    if(H.run.pageErrors.length){ console.log(`page errors: ${H.run.pageErrors.length}`); for(const e of H.run.pageErrors) console.log(`  ${e.state}: ${e.message}`); }
    console.log(`contact sheet: ${path.relative(process.cwd(), sheet)} (${(bytes / 1e6).toFixed(2)} MB)`);
    if(blocked > 0) process.exitCode = 2;
  }finally{
    if(head.temp) fs.rmSync(head.dir, { recursive: true, force: true });
  }
}

// ---- Main ----------------------------------------------------------------------
async function main(){
  const args = parseArgs(process.argv.slice(2));
  const readFixture = name => JSON.parse(fs.readFileSync(path.join(HERE, name), 'utf8'));
  if(args.store){
    return mainStore(args, {
      default: readFixture('fixture.json'),
      store: readFixture('fixture-store.json'),
      'store-deload': readFixture('fixture-store-deload.json'),
    });
  }
  if([args.today, args.tabs, args.duo, args.duoClosed, args.toast].filter(Boolean).length > 1) throw new Error('--today, --tabs, --duo, --duo-closed and --toast are separate modes; run one at a time');
  let states = args.today ? buildTodayStates() : args.tabs ? buildTabsStates() : args.duo ? buildDuoStates() : args.duoClosed ? buildDuoClosedStates() : args.toast ? buildToastStates() : buildStates();
  if(args.today) args.out = path.join(args.out, 'today');
  if(args.tabs) args.out = path.join(args.out, 'tabs');
  if(args.duo) args.out = path.join(args.out, 'duo');
  if(args.duoClosed) args.out = path.join(args.out, 'duo-closed');
  if(args.toast) args.out = path.join(args.out, 'toast');
  if(args.only){
    const unknown = args.only.filter(id => !states.some(s => s.id === id));
    if(unknown.length) throw new Error(`unknown state id(s): ${unknown.join(', ')}`);
    states = states.filter(s => args.only.includes(s.id));
  }
  const fixtures = { default: readFixture('fixture.json') };
  fs.mkdirSync(args.out, { recursive: true });

  const head = args.rev ? snapshot(args.rev) : { dir: ROOT, label: 'worktree', temp: false };
  const base = args.base ? snapshot(args.base) : null;
  // Its own folder even when --rev names the same commit.
  if(base) base.label = `base-${base.label}`;
  try{
    console.log(`shooting ${head.label} (${states.length} states)`);
    const H = await shootAll(head, states, args.out, fixtures);
    let B = null, report = null;
    if(base){
      console.log(`shooting base ${base.label}`);
      B = await shootAll(base, states, args.out, fixtures);
      report = await diffStates(states, H.outDir, B.outDir, path.join(args.out, 'diff'));
    }

    const blocked = H.run.blocked.length + (B ? B.run.blocked.length : 0);
    const errors = H.run.pageErrors.concat(B ? B.run.pageErrors : []);
    const line = `${states.length} states · frozen ${H.run.frozenNow} (${TIMEZONE}) · Chromium · DPR ${args.duo ? DUO.dpr : args.today || args.tabs || args.toast ? 1 : DPR}`
      + ` · outbound requests blocked: ${blocked}` + (base ? ` · diff vs ${base.label.replace(/^base-/, '')}` : '');
    const sheet = path.join(args.out, 'contact-sheet.png');
    // --duo: the geometry report, one block per state, written beside the PNGs
    // (geometry.txt: no timings, so two runs give the same bytes) and printed below.
    const geometry = {};
    for(const R of [H, B].filter(Boolean)){
      if(!R.run.geometry) continue;
      const text = R.run.geometry.map(g => geometryText(R.run.label, g.state, g)).join('\n') + '\n';
      fs.writeFileSync(path.join(R.outDir, 'geometry.txt'), text);
      R.geometryText = text;
    }
    if(H.run.geometry) for(const g of H.run.geometry) geometry[g.state] = g;
    const bytes = await contactSheet(states, H.outDir, sheet, { label: head.label, appVersion: H.run.appVersion, line, geometry }, report);

    console.log('');
    console.log(`states:        ${states.length} -> ${path.relative(process.cwd(), H.outDir)}/`);
    console.log(`local requests: ${H.run.localRequests}${B ? ` (base ${B.run.localRequests})` : ''}`);
    console.log(`outbound requests blocked: ${blocked}`);
    for(const b of H.run.blocked.concat(B ? B.run.blocked : [])) console.log(`  BLOCKED ${b.state}: ${b.url}`);
    if(errors.length){ console.log(`page errors: ${errors.length}`); for(const e of errors) console.log(`  ${e.state}: ${e.message}`); }
    console.log(`contact sheet: ${path.relative(process.cwd(), sheet)} (${(bytes / 1e6).toFixed(2)} MB)`);
    if(report){
      const changed = Object.entries(report).filter(([, r]) => r.result !== 'same');
      console.log(`diff vs ${base.label}: ${changed.length} of ${states.length} states differ`);
      for(const [id, r] of Object.entries(report)) console.log(`  ${r.result === 'same' ? 'same   ' : r.result.padEnd(7)} ${id}${r.pixels ? `  ${r.pixels} px (${r.share}%)` : ''}`);
    }
    if(blocked > 0) process.exitCode = 2;
    if(args.duo){
      // TOOL-03: the report is printed, never thrown: a FAIL is a defect being
      // measured (UX-75 to UX-77 fix them), so a --base run still shoots both sides.
      // Page errors fail the run (exit 3), as in --tabs.
      for(const R of [H, B].filter(Boolean)) if(R.geometryText){ console.log(''); process.stdout.write(R.geometryText); }
      for(const R of [H, B].filter(Boolean)) if(R.run.geometry){
        const n = r => R.run.geometry.reduce((a, g) => a + g.checks.filter(c => c.result === r).length, 0);
        console.log(`geometry ${R.run.label}: ${n('ok')} ok, ${n('FAIL')} FAIL, ${n('n/a')} n/a over ${R.run.geometry.length} states -> ${path.relative(process.cwd(), path.join(R.outDir, 'geometry.txt'))}`);
      }
      if(errors.length && !process.exitCode) process.exitCode = 3;
    }
    if(args.toast){
      // UX-99: printed per state; a FAIL sets exit 5, page errors exit 3.
      for(const R of [H, B].filter(Boolean)) for(const c of R.run.toastChecks || []){
        console.log(`toast check ${c.result.padEnd(4)} ${R.run.label} ${c.state}: ${c.why}`);
        if(c.result === 'FAIL' && R === H && !process.exitCode) process.exitCode = 5;
      }
      if(errors.length && !process.exitCode) process.exitCode = 3;
    }
    if(args.tabs){
      // TOOL-02's gates: no page errors, and every Progress shot taller than the
      // tab with its groups at their defaults (criterion 3).
      if(errors.length && !process.exitCode) process.exitCode = 3;
      for(const R of [H, B].filter(Boolean)) for(const c of R.run.groupChecks || []){
        console.log(`groups open ${c.pass ? 'ok    ' : 'FAILED'} ${R.run.label} ${c.state}: shot ${c.shot} px, defaults collapsed ${c.collapsed} px (${c.open} of ${c.groups} groups open)`);
        if(!c.pass && !process.exitCode) process.exitCode = 4;
      }
    }
  }finally{
    for(const s of [head, base]) if(s && s.temp) fs.rmSync(s.dir, { recursive: true, force: true });
  }
}

main().catch(e => { console.error(e && e.stack || e); process.exit(1); });
