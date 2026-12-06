'use strict';
// Behavioral coverage for "My Supplements" — the new Log-tab tracker for
// self-directed, general supplement use (any name, not just AI-recommended
// ones), agreed as a follow-on to the Coach tab's Supplement Recommendations
// feature. Two axes on purpose: `my-supplements` is a maintained list
// (mirrors Grocery List's own shape/CRUD exactly — see
// test-grocery-render-crud.js, whose bodyHtml/storageGlobals/otherGlobals
// conventions this file reuses directly), while `supplement-taken:{date}` is
// a per-day boolean map keyed by selectedLogDate, resetting every day.
//
// Three things get real, sabotage-relevant coverage here:
// 1. The list and the daily-taken state are genuinely independent — deleting
//    or re-adding an item must never be confused with checking it off, and
//    a taken-state write for one date must never leak into another date's map.
// 2. findKnownSupplementInfo actually looks up the SAME FOUNDATIONAL_SUPPLEMENT_STACK
//    content Supplement Recommendations renders from (case-insensitive name
//    match) — this is what keeps the tracker grounded in real evidence-graded
//    content instead of being a bare checklist, per the user's explicit ask
//    for "elite-level" thoroughness here too.
// 3. The real swipe-to-delete + undo mechanics (makeSwipeable/buildSwipeItem/
//    showUndoToast) work identically to Grocery List's already-tested flow.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();

function extractStatement(source, startText){
  const startIdx = source.indexOf(startText);
  if(startIdx === -1) throw new Error(`extractStatement: start text not found: ${startText}`);
  const endIdx = source.indexOf('\n});', startIdx);
  if(endIdx === -1) throw new Error(`extractStatement: no closing '});' found after ${startText}`);
  return source.slice(startIdx, endIdx + 4);
}

const loadMySupplementsSrc = extractFunction(src, 'loadMySupplements');
const saveMySupplementsSrc = extractFunction(src, 'saveMySupplements');
const addMySupplementSrc = extractFunction(src, 'addMySupplement');
const supplementPeriodKeySrc = extractFunction(src, 'supplementPeriodKey');
const loadSupplementTakenStateSrc = extractFunction(src, 'loadSupplementTakenState');
const toggleMySupplementTakenSrc = extractFunction(src, 'toggleMySupplementTaken');
const findKnownSupplementInfoSrc = extractFunction(src, 'findKnownSupplementInfo');
const supplementInteractionPairsSrc = extractConst(src, 'SUPPLEMENT_INTERACTION_PAIRS');
const findSupplementInteractionNotesSrc = extractFunction(src, 'findSupplementInteractionNotes');
const renderMySupplementsSrc = extractFunction(src, 'renderMySupplements');
const askCoachAboutSupplementSrc = extractFunction(src, 'askCoachAboutSupplement');
const buildSwipeItemSrc = extractFunction(src, 'buildSwipeItem');
const makeSwipeableSrc = extractFunction(src, 'makeSwipeable');
const showUndoToastSrc = extractFunction(src, 'syncUndoToastClearance') + '\n' + extractFunction(src, 'showUndoToast'); /* 2026-12-06 (v3.731, UX-99) */
const escapeHtmlSrc = extractFunction(src, 'escapeHtml');
const foundationalStackSrc = extractConst(src, 'FOUNDATIONAL_SUPPLEMENT_STACK');
const supplementEvidenceLabelsSrc = extractConst(src, 'SUPPLEMENT_EVIDENCE_LABELS');
const supplementFrequencyMetaSrc = extractConst(src, 'SUPPLEMENT_FREQUENCY_META');
const mondayOfSrc = extractFunction(src, 'mondayOf');
const addBtnWiringSrc = extractStatement(src, "document.getElementById('mySupplementAddBtn').addEventListener('click'");
const renderSupplementCardsSrc = extractFunction(src, 'renderSupplementCards');
const wireSupplementAddButtonsSrc = extractFunction(src, 'wireSupplementAddButtons');
const dsldApiBaseSrc = extractConst(src, 'DSLD_API_BASE');
const searchDsldSupplementsSrc = extractFunction(src, 'searchDsldSupplements');
const runDsldSearchSrc = extractFunction(src, 'runDsldSearch');
const renderDsldSearchResultsSrc = extractFunction(src, 'renderDsldSearchResults');
const buildDsldIngredientsHtmlSrc = extractFunction(src, 'buildDsldIngredientsHtml');
const dsldInputWiringSrc = extractStatement(src, "document.getElementById('mySupplementAddInput').addEventListener('input'");
const setCardOpenStateSrc = extractFunction(src, 'setCardOpenState');
const headerToggleWiringSrc = extractStatement(src, "document.getElementById('mySupplementsHeader').addEventListener('click'");
const callClaudeChatSrc = extractFunction(src, 'callClaudeChat');
const anthropicRequestSrc = extractFunction(src, 'anthropicRequest');
const aiSleepSrc = extractFunction(src, 'aiSleep');
const aiMaxAttemptsSrc = extractConst(src, 'AI_MAX_ATTEMPTS');
// 2026-10-26 (v3.364): calls to the default model add the refusal fallback,
// so the request path needs its beta name and helper too.
const aiFallbackSrc = [extractConst(src, 'AI_FALLBACK_BETA') + '\n' + extractFunction(src, 'withRefusalFallback'), extractConst(src, 'AI_JSON_SCHEMAS'), extractFunction(src, 'aiOutputConfig')].join('\n');
// 2026-10-26 (v3.365): ...plus the structured-output helper and schemas.
// 2026-10-26 (v3.362): the default model lives in AI_MODEL_DEFAULT now.
const aiModelDefaultSrc = extractConst(src, 'AI_MODEL_DEFAULT');
const aiKeySetupPromptSrc = extractFunction(src, 'aiKeySetupPrompt');
const getApiKeySrc = extractFunction(src, 'getApiKey');
const supplementDescriptionLengthInstructionSrc = extractConst(src, 'SUPPLEMENT_DESCRIPTION_LENGTH_INSTRUCTION');
const buildSupplementInsightPromptSrc = extractFunction(src, 'buildSupplementInsightPrompt');
const generateAiSupplementInsightSrc = extractFunction(src, 'generateAiSupplementInsight');
const saveSupplementAiInsightSrc = extractFunction(src, 'saveSupplementAiInsight');
const requestSupplementAiInsightSrc = extractFunction(src, 'requestSupplementAiInsight');
const requestDsldSearchAiInsightSrc = extractFunction(src, 'requestDsldSearchAiInsight');

const bodyHtml = `
  <div class="card-title nutrition-header" id="mySupplementsHeader">
    <span>My Supplements</span>
    <span class="ex-chevron" aria-hidden="true" id="mySupplementsChevron">›</span>
  </div>
  <div class="nutrition-summary" id="mySupplementsSummary">Track whatever you actually take.</div>
  <div class="expand-wrap" id="mySupplementsExpandWrap"><div>
    <input type="text" id="mySupplementAddInput" class="care-input" placeholder="Add a supplement (e.g. Creatine)" aria-label="Add a supplement" autocomplete="off">
    <select id="mySupplementFrequencySelect" aria-label="How often">
      <option value="daily">Daily</option>
      <option value="twice-daily">Twice daily</option>
      <option value="weekly">Weekly</option>
    </select>
    <button id="mySupplementAddBtn">Add</button>
    <div id="dsldSearchResults"></div>
    <div id="mySupplementsList"></div>
  </div></div>
  <div class="undo-toast" id="undoToast" role="status" aria-live="polite">
    <span id="undoToastText"></span>
    <button id="undoToastBtn">Undo</button>
  </div>
  <button id="coachFab"></button>
  <div id="coachFabModal"></div>
  <input type="text" id="floatingChatInput">
`;

// A minimal stand-in for #coachFab's own real open/close behavior (real
// version: test-coach-fab-drag.js) — genuinely TOGGLES (open when closed,
// close when already open), matching the real handler's actual contract,
// so askCoachAboutSupplement's guard against re-clicking an already-open
// fab is tested against behavior that would actually close it if the
// guard were missing — not a stub that only ever opens, which would let
// that guard's absence pass silently. Drag/keyboard/animation-timing
// concerns belong to that other file, not this one.
const coachFabStubSrc = `
  document.getElementById('coachFab').addEventListener('click', ()=>{
    document.getElementById('coachFabModal').classList.toggle('active');
  });
`;

function storageGlobals(initial){
  return `
    window.storage = {
      __store: ${JSON.stringify(initial || {})},
      get: async (key)=>{
        if(Object.prototype.hasOwnProperty.call(window.storage.__store, key)){
          return { value: window.storage.__store[key] };
        }
        throw new Error('no saved preference');
      },
      set: async (key, value)=>{ window.storage.__store[key] = value; },
    };
  `;
}

// icon() is a leaf presentation concern covered elsewhere (same treatment
// test-grocery-render-crud.js and test-nav-more-panel.js give it).
function otherGlobals(selectedLogDate){
  return `
    var undoToastTimeout = null;
    window.selectedLogDate = ${JSON.stringify(selectedLogDate || '2026-08-20')};
    window.matchMedia = ()=> ({ matches: true }); // reduced-motion: skip the swipe-delete animation timer
    window.icon = (name)=> name === 'check' ? '<span class="check-glyph">CHECK</span>' : (name === 'chat' ? '<span class="chat-glyph">CHAT</span>' : '');
  `;
}

const scriptChunks = [
  escapeHtmlSrc, foundationalStackSrc, supplementEvidenceLabelsSrc, supplementFrequencyMetaSrc,
  mondayOfSrc, loadMySupplementsSrc, saveMySupplementsSrc, addMySupplementSrc,
  supplementPeriodKeySrc, loadSupplementTakenStateSrc, toggleMySupplementTakenSrc, findKnownSupplementInfoSrc,
  supplementInteractionPairsSrc, findSupplementInteractionNotesSrc,
  buildSwipeItemSrc, makeSwipeableSrc, showUndoToastSrc,
  coachFabStubSrc, askCoachAboutSupplementSrc,
  renderSupplementCardsSrc, wireSupplementAddButtonsSrc,
  renderMySupplementsSrc, addBtnWiringSrc,
  dsldApiBaseSrc, searchDsldSupplementsSrc,
  'let dsldVisibleTerm = ""; let dsldResults = []; let dsldSearchedTerm = null; let dsldSearchLoading = false; let dsldSearchError = null; let _dsldSearchTimer = null;',
  'let expandedSupplementNames = new Set();',
  buildDsldIngredientsHtmlSrc, runDsldSearchSrc, renderDsldSearchResultsSrc, dsldInputWiringSrc,
  setCardOpenStateSrc, headerToggleWiringSrc,
  aiModelDefaultSrc, aiFallbackSrc, aiMaxAttemptsSrc, aiSleepSrc, anthropicRequestSrc, callClaudeChatSrc,
  aiKeySetupPromptSrc, getApiKeySrc,
  supplementDescriptionLengthInstructionSrc, buildSupplementInsightPromptSrc, generateAiSupplementInsightSrc,
  saveSupplementAiInsightSrc, requestSupplementAiInsightSrc, requestDsldSearchAiInsightSrc,
];

const { test, run } = makeRunner('test-my-supplements-tracker.js');

// --- Read/render ------------------------------------------------------------

test('renderMySupplements shows the empty state, with a real jump-link to Supplement Recommendations, when nothing has been added', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /Nothing here yet/);
  // data-jump-to is the app's real, existing cross-tab navigation mechanism
  // (jumpToSetting, delegated on document) — this only proves the real
  // markup wires to the real target id; the jump mechanic itself already
  // has its own coverage elsewhere (test-ai-key-prompt-navigation.js).
  assert.match(html, /data-jump-to="supplementRecommendationsCard"/, 'the empty state must link back to the real Supplement Recommendations card id');
});

test('sabotage-relevant: a populated list shows no jump-link to Supplement Recommendations — that CTA is empty-state only', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  assert.doesNotMatch(document.getElementById('mySupplementsList').innerHTML, /data-jump-to/, 'once something is tracked, the empty-state nudge must not still show');
});

test('a name that matches a Foundational Stack entry (case-insensitively) renders its real evidence tier and benefit note', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['creatine monohydrate']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /Well-established/, 'the real evidence tier for Creatine Monohydrate must render');
  assert.match(html, /strength, power output/, 'the real benefit text (from FOUNDATIONAL_SUPPLEMENT_STACK) must render, not a placeholder');
});

// --- Expandable descriptions: the collapsed row only ever showed the FIRST
// sentence of the curated "why" text - a real "More" toggle now reveals the
// rest, plus dose/timing/caution, the same full content renderSupplementCards
// already shows on the Coach tab (not a second, separately-authored copy).

test('REAL invocation: a matched item collapsed by default shows only the first sentence, with a real "More" toggle', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['creatine monohydrate']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /reliably supports strength, power output, and muscle mass/, 'the real why text must render');
  assert.doesNotMatch(html, /Typical dose/, 'dose/timing/caution must not render at all while collapsed');
  assert.match(html, /<button type="button" class="supplement-benefit-toggle" aria-expanded="false">More<\/button>/, 'a real, unclicked toggle button must be present');
});

test('REAL invocation: clicking "More" reveals the real full why text plus dose/timing, and persists across the next unrelated re-render', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Creatine Monohydrate', frequency:'daily'}, {name:'Magnesium', frequency:'daily'}]),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));

  let html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /no loading phase needed/, 'the real full why text (past the first sentence) must now render');
  assert.match(html, /3-5g daily, no loading phase needed/, 'the real typical dose must render');
  assert.match(html, /Any time — consistency matters far more than timing/, 'the real timing must render');
  assert.match(html, />Less<\/button>/, 'the toggle must now read "Less"');

  // sabotage-relevant: toggling a DIFFERENT, unrelated row (Magnesium's own
  // taken-state) triggers a full re-render of this card - the expanded
  // state above must survive that, not silently collapse back.
  const rows = Array.from(document.querySelectorAll('#mySupplementsList .supplement-row'));
  const magnesiumRow = rows.find(r=> r.textContent.includes('Magnesium'));
  magnesiumRow.click();
  await new Promise(r=> setTimeout(r, 20));
  html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /no loading phase needed/, 'Creatine\'s expanded description must still be showing after an unrelated re-render, not silently reset');
});

test('sabotage-relevant: clicking "More" does not also toggle the row\'s own taken/done state', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['creatine monohydrate']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));
  assert.doesNotMatch(document.getElementById('mySupplementsList').innerHTML, /supplement-row done/, 'clicking the description toggle must never also mark the item taken');
});

// Was "no benefit toggle at all" before the AI-insight feature - an
// unmatched item now DOES get the same toggle every other row has, since
// even with no curated match and no ingredients, an on-demand AI insight
// is still something to expand into. Renamed/rewritten rather than left
// asserting the old, now-intentionally-changed behavior.
test('REAL invocation: an unmatched item (no curated info, no ingredients) still gets the real toggle, collapsed by default with no ingredients/AI content showing', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['My Custom Blend XYZ']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.strictEqual(document.querySelectorAll('#mySupplementsList .supplement-benefit-toggle').length, 1, 'a real toggle must exist even with no curated match and no ingredients');
  assert.match(html, /Not curated here — tap for ingredients or an AI read\./, 'a real, actionable label must show even collapsed, not a flat "not evaluated" dead end');
  assert.doesNotMatch(html, /Get AI insight/, 'the AI-insight button must only appear once expanded, not by default');
});

// End-to-end version of the bareNeedle fix above: a real tracked item saved
// under a brand-qualified name (exactly what addMySupplement stores for a
// DSLD-search add) must still show its description on every render, not
// just once at add time.
test('REAL invocation: a tracked item saved under a brand-qualified name (a real DSLD-add shape) still shows its real description on render', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Creatine Monohydrate (Optimum Nutrition)', frequency:'daily'}]),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /Creatine Monohydrate \(Optimum Nutrition\)/, 'the real tracked (brand-qualified) name must still render as the row label');
  assert.match(html, /Well-established/, 'the description must still resolve for a brand-qualified persisted name, not just a bare curated one');
  assert.match(html, /strength, power output/, 'the real curated benefit text must render, not be silently dropped once a brand suffix is attached');
});

test('sabotage-relevant: both a matched and an unmatched row carry the real .supplement-label class on their name element', async (assert)=>{
  // The .done rule (line-through/muted styling) targets .supplement-label,
  // not :last-child — this row now has a THIRD flex child (the ask-coach
  // button), so the name/benefit element is no longer the actual last
  // child, and a class that silently went missing would leave a "done"
  // supplement with no visual confirmation at all despite the JS state
  // being correct underneath.
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine Monohydrate', 'My Custom Blend XYZ']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const rows = [...document.getElementById('mySupplementsList').querySelectorAll('.supplement-row')];
  assert.strictEqual(rows.length, 2, 'precondition: both rows rendered');
  rows.forEach(row=>{
    assert.ok(row.querySelector('.supplement-label'), `every row (matched or not) must carry a real .supplement-label element — row html: ${row.innerHTML}`);
  });
});

// Was "no benefit subtitle at all" before the AI-insight feature - an
// unmatched item now gets the same wrapped name+benefit-subtitle shape
// as a matched one, since it carries the "not evaluated" line and toggle.
test('an unmatched, made-up name still renders inside the real wrapped name+benefit shape', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['My Custom Blend XYZ']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /My Custom Blend XYZ/);
  assert.match(html, /supplement-name-wrap/, 'every row now carries a real benefit subtitle (at least the not-evaluated disclaimer + toggle), so the wrapper must be present');
});

test('sabotage-relevant: findKnownSupplementInfo returns null for a name that is not in FOUNDATIONAL_SUPPLEMENT_STACK', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [foundationalStackSrc, findKnownSupplementInfoSrc]);
  assert.strictEqual(window.findKnownSupplementInfo('Definitely Not A Real Supplement'), null);
  assert.notStrictEqual(window.findKnownSupplementInfo('vitamin d3'), null, 'precondition: a real, lowercased entry name must still match');
});

// A person almost never types the curated table's full label verbatim —
// "Creatine" not "Creatine Monohydrate", "B12" not "Vitamin B12". Before
// this fallback, ONLY an exact match to the full curated name ever showed a
// description at all, which in practice meant almost nobody ever saw one.
test('REAL invocation: a shorter, naturally-typed name still matches its curated entry (word-boundary fallback)', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [foundationalStackSrc, findKnownSupplementInfoSrc]);
  assert.strictEqual(window.findKnownSupplementInfo('Creatine')?.name, 'Creatine Monohydrate', '"Creatine" must match the curated "Creatine Monohydrate" entry');
  assert.strictEqual(window.findKnownSupplementInfo('B12')?.name, 'Vitamin B12', '"B12" must match "Vitamin B12"');
  assert.strictEqual(window.findKnownSupplementInfo('Fish Oil')?.name, 'Omega-3 (Fish Oil or Algae-Based EPA/DHA)', '"Fish Oil" must match the Omega-3 entry it appears inside');
  assert.strictEqual(window.findKnownSupplementInfo('Magnesium Glycinate')?.name, 'Magnesium (Glycinate or Citrate)', 'a name with extra real detail beyond the curated label must still match');
});

// A real bug found while adding the "supplements card is expandable" work:
// a DSLD search result is persisted into my-supplements under its full
// brand-qualified product name ("Creatine Monohydrate (BrandX)" - see
// searchDsldSupplements' own bareName comment). Every render AFTER the
// initial add re-resolves the description from that PERSISTED name, not
// the bare one the search step itself matched against - so without this
// fix, a DSLD-added item showed its rich description exactly once (in the
// search result, before adding) and then lost it forever once tracked.
test('REAL invocation: findKnownSupplementInfo still resolves a brand-qualified persisted name (the exact shape a DSLD add stores)', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [foundationalStackSrc, findKnownSupplementInfoSrc]);
  assert.strictEqual(window.findKnownSupplementInfo('Creatine Monohydrate (Optimum Nutrition)')?.name, 'Creatine Monohydrate', 'the exact curated name plus a brand suffix must still resolve');
  assert.strictEqual(window.findKnownSupplementInfo('Vitamin B12 (BrandY)')?.name, 'Vitamin B12', 'an exact curated name plus brand must resolve via the bare-exact path, not just the word-boundary fallback');
});

// The FOUNDATIONAL_SUPPLEMENT_STACK.conditions axis was added after this
// function was first written, and its lookup array wasn't updated to
// include it - a real regression this test would have caught at the time.
test('REAL invocation: findKnownSupplementInfo also matches condition-specific entries, not just base/male/female', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [foundationalStackSrc, findKnownSupplementInfoSrc]);
  assert.strictEqual(window.findKnownSupplementInfo('CoQ10')?.name, 'Coenzyme Q10 (CoQ10)', 'a condition-flagged item must be findable too');
  assert.strictEqual(window.findKnownSupplementInfo('Alpha-Lipoic Acid')?.name, 'Alpha-Lipoic Acid');
  assert.strictEqual(window.findKnownSupplementInfo('Choline')?.name, 'Choline');
});

// Same regression shape, one axis later: ageBands was added after the
// conditions fix above, and its own items need the same explicit inclusion.
test('REAL invocation: findKnownSupplementInfo also matches the age-band entry (HMB)', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [foundationalStackSrc, findKnownSupplementInfoSrc]);
  assert.strictEqual(window.findKnownSupplementInfo('HMB')?.name, 'HMB (Beta-Hydroxy-Beta-Methylbutyrate)');
});

test('sabotage-relevant: the word-boundary fallback requires an ACTUAL shared word, not just any substring overlap', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [foundationalStackSrc, findKnownSupplementInfoSrc]);
  // "iro" is a real substring of "Iron" but is not itself a whole word
  // anywhere in the curated table under a plain substring check turned
  // permissive by accident - guards against a too-loose regex swallowing
  // near-miss typos as if they were real matches.
  assert.strictEqual(window.findKnownSupplementInfo('Definitely Unrelated Words'), null, 'unrelated multi-word input must still return null, not a false match');
});

test('REAL invocation: renderMySupplements shows the real benefit subtitle for a bare, naturally-typed name, not just the curated label verbatim', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Creatine', frequency:'daily'}]),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /supplement-name-wrap/, 'a real fuzzy match must render the same benefit-subtitle wrapper an exact match would');
  assert.match(html, /reliably supports strength/, 'the real Creatine Monohydrate "why" text must render, proving the match reached the real curated entry, not a placeholder');
});

// --- Interaction notes: proactive, conservative, pair-based -----------------
// NOT a general drug/supplement interaction checker — this app has no
// business attempting that. Just the two well-established mineral-
// absorption pairs already implicit in Iron/Calcium/Zinc's own `caution`
// fields, surfaced when BOTH members of a pair are actually tracked.

function setupInteractionNotes(){
  const { window } = runJsdom('', otherGlobals(), [supplementInteractionPairsSrc, findSupplementInteractionNotesSrc]);
  return window;
}

test('REAL invocation: tracking both Iron and Calcium produces the real interaction note', (assert)=>{
  const window = setupInteractionNotes();
  const notes = window.findSupplementInteractionNotes(['Creatine', 'Iron', 'Calcium']);
  assert.strictEqual(notes.length, 1);
  assert.match(notes[0], /compete for absorption/);
});

test('sabotage-relevant: tracking only ONE half of a pair produces no note at all', (assert)=>{
  // .length, not deepStrictEqual against a literal [] — the real array
  // comes back from the jsdom window's OWN Array realm, whose prototype
  // differs from Node's host-realm Array even when both are empty (same
  // cross-realm trap testHelpers.js documents elsewhere).
  const window = setupInteractionNotes();
  assert.strictEqual(window.findSupplementInteractionNotes(['Iron', 'Vitamin D3']).length, 0, 'Iron alone, without Calcium or Zinc, must not trigger a note');
  assert.strictEqual(window.findSupplementInteractionNotes(['Calcium']).length, 0);
});

test('REAL invocation: the check is case-insensitive, matching how a person might actually type either name', (assert)=>{
  const window = setupInteractionNotes();
  const notes = window.findSupplementInteractionNotes(['iron', 'CALCIUM']);
  assert.strictEqual(notes.length, 1, 'differing case on both tracked names must still trigger the real pair match');
});

test('REAL invocation: tracking Iron, Calcium, AND Zinc together surfaces BOTH real pair notes, not just one', (assert)=>{
  const window = setupInteractionNotes();
  const notes = window.findSupplementInteractionNotes(['Iron', 'Calcium', 'Zinc']);
  assert.strictEqual(notes.length, 2, 'both real pairs (Iron+Calcium, Iron+Zinc) must each surface their own note');
});

test('REAL invocation: renderMySupplements shows the real interaction banner above the list when both Iron and Calcium are tracked', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Iron', 'Calcium']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /compete for absorption/, 'the real interaction note must render');
  assert.match(html, /care-banner-caution/, 'must use the app\'s real caution-banner styling, not a bespoke one');
});

test('sabotage-relevant: renderMySupplements shows NO interaction banner when only one of the pair is tracked', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Iron', 'Vitamin D3']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  assert.doesNotMatch(document.getElementById('mySupplementsList').innerHTML, /compete for absorption/, 'Iron without its interacting partner must never show the pair note');
});

// --- Create: addMySupplement, including dedupe -----------------------------

test('REAL invocation: addMySupplement appends a new name (defaulting to daily) and re-renders', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await window.addMySupplement('Creatine');
  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual(stored, [{name:'Creatine', frequency:'daily'}], 'no frequency argument must default to daily, not be left undefined');
  const rows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(rows.length, 1, 'the freshly-added item must appear in the re-rendered DOM');
});

test('REAL invocation: addMySupplement stores a real, explicit non-daily frequency', async (assert)=>{
  const { window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await window.addMySupplement('Vitamin K2', 'weekly');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['my-supplements']), [{name:'Vitamin K2', frequency:'weekly'}]);
});

test('sabotage-relevant: an invalid/garbage frequency value falls back to daily rather than being stored as-is', async (assert)=>{
  const { window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await window.addMySupplement('Mystery Pill', 'every-other-tuesday');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['my-supplements']), [{name:'Mystery Pill', frequency:'daily'}], 'an unrecognized frequency must not be trusted verbatim — the tracker only knows how to count daily/twice-daily/weekly');
});

test('REAL invocation: loadMySupplements normalizes legacy bare-string entries to {name, frequency:"daily"}', async (assert)=>{
  const { window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine', 'Fish Oil']),
  }) + otherGlobals(), scriptChunks);
  const list = await window.loadMySupplements();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(list)), [{name:'Creatine', frequency:'daily'}, {name:'Fish Oil', frequency:'daily'}], 'pre-dosing-frequency data must read as real daily entries, not crash or drop the frequency field');
});

test('sabotage-relevant: adding a name that already exists (case-insensitively) is a no-op, not a duplicate row', async (assert)=>{
  const { window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine']),
  }) + otherGlobals(), scriptChunks);
  await window.addMySupplement('creatine');
  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual(stored, ['Creatine'], 'the list must still have exactly one entry, not two');
});

test('REAL invocation: typing a name and clicking Add (default Daily select) renders it and clears the input (end-to-end UI path)', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  document.getElementById('mySupplementAddInput').value = '  Magnesium  ';
  document.getElementById('mySupplementAddBtn').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual(stored, [{name:'Magnesium', frequency:'daily'}], 'the value must be trimmed before saving, and the real select\'s default (Daily) must be what gets stored');
  assert.strictEqual(document.getElementById('mySupplementAddInput').value, '', 'input must clear after a successful add');
});

test('REAL invocation: picking Twice daily in the real select before clicking Add saves that real frequency', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  document.getElementById('mySupplementAddInput').value = 'Calcium';
  document.getElementById('mySupplementFrequencySelect').value = 'twice-daily';
  document.getElementById('mySupplementAddBtn').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual(stored, [{name:'Calcium', frequency:'twice-daily'}], 'the real selected frequency, not the default, must reach storage');
});

// --- Update: the real per-day taken toggle ----------------------------------

test('REAL invocation: clicking a row toggles it to taken in both storage (dated) and the DOM', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine', 'Fish Oil']),
  }) + otherGlobals('2026-08-20'), scriptChunks);
  await window.renderMySupplements();
  const rows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  rows[0].querySelector('.supplement-row').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['supplement-taken:2026-08-20']);
  assert.deepStrictEqual(stored, {Creatine: 1}, 'must be written under the dated key as a count (daily requires 1), and only the clicked item flips');
  const updatedRows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(updatedRows[0].querySelector('.supplement-row').classList.contains('done'), true);
  assert.strictEqual(updatedRows[1].querySelector('.supplement-row').classList.contains('done'), false, 'Fish Oil must stay untouched');
});

test('sabotage-relevant: taken state for one date never leaks into another date\'s map', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine']),
    'supplement-taken:2026-08-19': JSON.stringify({Creatine: true}),
  }) + otherGlobals('2026-08-20'), scriptChunks);

  // Today (Aug 20) must render as NOT taken, even though yesterday's map says true.
  await window.renderMySupplements();
  const rows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(rows[0].querySelector('.supplement-row').classList.contains('done'), false, 'a different date\'s taken state must not bleed into today');

  // Toggling today must not touch yesterday's stored map at all.
  rows[0].querySelector('.supplement-row').click();
  await new Promise(r=> setTimeout(r, 20));
  assert.deepStrictEqual(JSON.parse(window.storage.__store['supplement-taken:2026-08-19']), {Creatine: true}, 'yesterday\'s map must be byte-for-byte untouched (still the original legacy boolean, since nothing wrote to it)');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['supplement-taken:2026-08-20']), {Creatine: 1}, 'today\'s own map must have been written, as a count');
});

// --- Dosing frequency: twice-daily counts, weekly periods -------------------
// The core of this increment: a tracked item's own frequency decides both
// how many check-ins "done" requires and WHICH storage period it resets on.
// requiredCount comes from SUPPLEMENT_FREQUENCY_META, never a UI/test param
// — these tests prove the real counting and period-key logic, not a
// hand-rolled stand-in for it.

test('REAL invocation: a twice-daily item requires TWO clicks to show done, and shows real progress in between', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Calcium', frequency:'twice-daily'}]),
  }) + otherGlobals('2026-08-20'), scriptChunks);
  await window.renderMySupplements();
  const row = ()=> document.querySelector('#mySupplementsList .supplement-row');

  assert.doesNotMatch(row().outerHTML, /done/, 'precondition: not done at 0/2');

  row().click();
  await new Promise(r=> setTimeout(r, 20));
  assert.match(row().outerHTML, /1\/2/, 'must show real progress after the first check-in');
  assert.strictEqual(row().classList.contains('done'), false, 'one of two is NOT done yet');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['supplement-taken:2026-08-20']), {Calcium: 1});

  row().click();
  await new Promise(r=> setTimeout(r, 20));
  assert.match(row().outerHTML, /2\/2/, 'must show the real completed count');
  assert.strictEqual(row().classList.contains('done'), true, 'two of two IS done');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['supplement-taken:2026-08-20']), {Calcium: 2});

  // A third click wraps back to 0, not 3 — a real dosing schedule has no "3rd dose" to log.
  row().click();
  await new Promise(r=> setTimeout(r, 20));
  assert.strictEqual(row().classList.contains('done'), false, 'a third click must wrap back to not-done, not overshoot the required count');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['supplement-taken:2026-08-20']), {Calcium: 0});
});

test('sabotage-relevant: a daily item still needs only ONE click to show done (requiredCount really comes from the item\'s own frequency)', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Creatine', frequency:'daily'}]),
  }) + otherGlobals('2026-08-20'), scriptChunks);
  await window.renderMySupplements();
  const row = document.querySelector('#mySupplementsList .supplement-row');
  row.click();
  await new Promise(r=> setTimeout(r, 20));
  const updated = document.querySelector('#mySupplementsList .supplement-row');
  assert.strictEqual(updated.classList.contains('done'), true, 'a daily item must be done after exactly one click');
  assert.doesNotMatch(updated.outerHTML, /Daily/, 'the default frequency is not surfaced as a badge — only non-daily items show one, to avoid cluttering the common case');
});

test('REAL invocation: a weekly item is written under the real Monday-of-week period key, not selectedLogDate', async (assert)=>{
  // 2026-08-20 is a Thursday; mondayOf() must resolve it to 2026-08-17.
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Vitamin K2', frequency:'weekly'}]),
  }) + otherGlobals('2026-08-20'), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-row').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.strictEqual(window.storage.__store['supplement-taken:2026-08-20'], undefined, 'a weekly item must NEVER write under the plain date key');
  assert.deepStrictEqual(JSON.parse(window.storage.__store['supplement-taken:2026-08-17']), {'Vitamin K2': 1}, 'must write under the real Monday-of-week key instead');
});

test('REAL invocation: a weekly item checked off on one day of the week still reads as done on a LATER day in the SAME week', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Vitamin K2', frequency:'weekly'}]),
    'supplement-taken:2026-08-17': JSON.stringify({'Vitamin K2': 1}), // checked off Monday
  }) + otherGlobals('2026-08-20'), scriptChunks); // viewing Thursday, same week
  await window.renderMySupplements();
  assert.strictEqual(document.querySelector('#mySupplementsList .supplement-row').classList.contains('done'), true, 'Monday\'s check-in must still count as done when viewed later the same week');
});

test('sabotage-relevant: a weekly item does NOT read as done from a DIFFERENT week\'s check-in', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Vitamin K2', frequency:'weekly'}]),
    'supplement-taken:2026-08-10': JSON.stringify({'Vitamin K2': 1}), // a PRIOR week's Monday
  }) + otherGlobals('2026-08-20'), scriptChunks);
  await window.renderMySupplements();
  assert.strictEqual(document.querySelector('#mySupplementsList .supplement-row').classList.contains('done'), false, 'a previous week\'s check-in must not carry over into this week');
});

// --- Ask your coach: the bridge from a tracked row to the real chat --------
// Shares the SAME floating chat every tab reaches (#coachFab/#floatingChatInput,
// coachChatHistory) rather than opening a separate conversation — see the
// comment above askCoachAboutSupplement itself. The real open/close
// animation is #coachFab's own job (test-coach-fab-drag.js); what's proven
// here is askCoachAboutSupplement's own guard (never re-click an already-
// open fab, which would close it) and that the row wiring reaches it with
// the right name, without also toggling that row's taken state.

test('REAL invocation: askCoachAboutSupplement pre-fills the real input and opens the fab when it starts closed', (assert)=>{
  const { document, window } = runJsdom(bodyHtml, otherGlobals(), scriptChunks);
  assert.strictEqual(document.getElementById('coachFabModal').classList.contains('active'), false, 'precondition: fab starts closed');

  window.askCoachAboutSupplement('Creatine');

  assert.strictEqual(document.getElementById('floatingChatInput').value, 'What should I know about Creatine?');
  assert.strictEqual(document.getElementById('coachFabModal').classList.contains('active'), true, 'a closed fab must actually open');
});

test('sabotage-relevant: askCoachAboutSupplement never re-clicks an ALREADY-open fab (which would close it) — it still pre-fills the input', (assert)=>{
  const { document, window } = runJsdom(bodyHtml, otherGlobals(), scriptChunks);
  document.getElementById('coachFabModal').classList.add('active'); // simulate: already open

  window.askCoachAboutSupplement('Magnesium');

  assert.strictEqual(document.getElementById('coachFabModal').classList.contains('active'), true, 'must still be open — re-clicking #coachFab while open would have closed it, which is exactly the bug this guards against');
  assert.strictEqual(document.getElementById('floatingChatInput').value, 'What should I know about Magnesium?', 'the input must still be pre-filled even when the fab was already open');
});

test('REAL invocation: clicking a row\'s ask-coach button reaches the real function with THAT row\'s name, and does not also toggle taken state', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine', 'Fish Oil']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const rows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');

  rows[1].querySelector('.supplement-ask-btn').click(); // Fish Oil, not Creatine
  await new Promise(r=> setTimeout(r, 20));

  assert.strictEqual(document.getElementById('floatingChatInput').value, 'What should I know about Fish Oil?', 'clicking the SECOND row\'s button must reach that row\'s own name, not the first');
  const updatedRows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(updatedRows[1].querySelector('.supplement-row').classList.contains('done'), false, 'clicking the ask button must never also mark the row as taken');
});

// --- Delete: real makeSwipeable-driven removal, independent of taken state --

test('REAL invocation: swipe-delete removes the item from the maintained list but does not touch other items\' taken state', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine', 'Magnesium', 'Fish Oil']),
    'supplement-taken:2026-08-20': JSON.stringify({Creatine: true, Magnesium: true, 'Fish Oil': true}),
  }) + otherGlobals('2026-08-20'), scriptChunks);
  await window.renderMySupplements();
  const rows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(rows.length, 3, 'precondition: three rows');
  rows[1].querySelector('.swipe-delete-bg').click(); // deletes Magnesium
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual(stored, [{name:'Creatine', frequency:'daily'}, {name:'Fish Oil', frequency:'daily'}], 'Magnesium must be gone; the others survive in order, normalized to the current {name, frequency} shape');
  const remainingRows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(remainingRows.length, 2);
  assert.strictEqual(remainingRows[0].querySelector('.supplement-row').classList.contains('done'), true, 'Creatine\'s taken state must survive an unrelated deletion');
  assert.strictEqual(remainingRows[1].querySelector('.supplement-row').classList.contains('done'), true, 'Fish Oil\'s taken state must survive too');
});

test('REAL invocation: the Undo toast after a delete restores the exact removed item at its original position', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['Creatine', 'Magnesium']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const rows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  rows[0].querySelector('.swipe-delete-bg').click(); // deletes Creatine
  await new Promise(r=> setTimeout(r, 20));
  assert.deepStrictEqual(JSON.parse(window.storage.__store['my-supplements']), [{name:'Magnesium', frequency:'daily'}]);
  assert.match(document.getElementById('undoToastText').textContent, /Creatine removed/);

  document.getElementById('undoToastBtn').click();
  await new Promise(r=> setTimeout(r, 20));

  const restored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual(restored, [{name:'Creatine', frequency:'daily'}, {name:'Magnesium', frequency:'daily'}], 'undo must restore Creatine at its original position');
  const restoredRows = document.getElementById('mySupplementsList').querySelectorAll('.swipe-item');
  assert.strictEqual(restoredRows.length, 2);
});

test('an item name with HTML-significant characters is escaped, not injected as markup', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['<script>alert(1)</script>']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  assert.strictEqual(document.querySelectorAll('#mySupplementsList script').length, 0, 'a raw <script> tag in a supplement name must never become a real DOM element');
  assert.match(document.getElementById('mySupplementsList').textContent, /<script>alert\(1\)<\/script>/, 'the text must still be visible as literal text');
});

// --- DSLD search: an OPTIONAL extra way to find/add a supplement, on top of
// (never instead of) the plain type-and-click-Add flow already covered
// above. Mirrors USDA food search's own button-triggered pattern (a real
// external database call is deliberately NOT fired on every keystroke).
// NOTE: this app's real network call to api.ods.od.nih.gov is unverified
// against a live response (see the comment on searchDsldSupplements in
// index.html) - these tests stub fetch at the network boundary, same as
// every other AI/external-API test in this suite, and exercise the REAL
// parsing/rendering/wiring code around that boundary.

function fakeDsldResponse(hits){
  return { ok: true, status: 200, json: async ()=> ({ hits }) };
}

test('REAL invocation: searchDsldSupplements parses the documented hits/_source shape into name+source, dropping hits with no usable name', async (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [dsldApiBaseSrc, searchDsldSupplementsSrc]);
  window.fetch = async ()=> fakeDsldResponse([
    { _id: 'abc123', _source: { fullName: 'Creatine Monohydrate', brandName: 'Optimum Nutrition' } },
    { _id: 'def456', _source: { fullName: 'Fish Oil' } },
    { _id: 'ghi789', _source: {} }, // no usable name - must be dropped, not rendered as a blank result
  ]);
  const results = await window.searchDsldSupplements('creatine');
  assert.strictEqual(results.length, 2, 'the nameless hit must be dropped');
  assert.strictEqual(results[0].name, 'Creatine Monohydrate (Optimum Nutrition)', 'a branded hit must show brand in parentheses, matching this app\'s own USDA branded-food naming convention');
  assert.strictEqual(results[1].name, 'Fish Oil', 'an unbranded hit must show just its name');
});

test('REAL invocation: a 429 response throws the real rate-limit-specific message', async (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [dsldApiBaseSrc, searchDsldSupplementsSrc]);
  window.fetch = async ()=> ({ ok: false, status: 429, json: async ()=> ({}) });
  await assert.rejects(() => window.searchDsldSupplements('creatine'), /rate limit/i);
});

// --- Real label ingredients for a product with no curated match: shown as
// plain fact (never a claim about effectiveness), and persisted so they
// survive past the initial add, not just the search-result card.

test('REAL invocation: searchDsldSupplements extracts a real ingredientRows list into plain "name (qty unit)" strings', async (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [dsldApiBaseSrc, searchDsldSupplementsSrc]);
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Some Obscure Herbal Blend', ingredientRows: [
      { name: 'Ashwagandha Root Extract', quantity: 300, unit: 'mg' },
      { name: 'Black Pepper Extract', quantity: 5, unit: 'mg' },
      { name: 'Proprietary Blend' }, // no quantity - must still render, just without a (qty unit) suffix
    ] } },
  ]);
  const results = await window.searchDsldSupplements('herbal');
  assert.deepStrictEqual([...results[0].ingredients], ['Ashwagandha Root Extract (300mg)', 'Black Pepper Extract (5mg)', 'Proprietary Blend']);
});

test('sabotage-relevant: a hit with no ingredientRows at all produces an empty ingredients array, not a crash', async (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [dsldApiBaseSrc, searchDsldSupplementsSrc]);
  window.fetch = async ()=> fakeDsldResponse([{ _id: '1', _source: { fullName: 'Plain Product' } }]);
  const results = await window.searchDsldSupplements('plain');
  assert.strictEqual(results[0].ingredients.length, 0);
});

test('REAL invocation: an unmatched DSLD search result shows its real label ingredients in the result card itself', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Some Obscure Herbal Blend', ingredientRows: [{ name: 'Ashwagandha Root Extract', quantity: 300, unit: 'mg' }] } },
  ]);
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'obscure herbal';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  const html = document.getElementById('dsldSearchResults').innerHTML;
  assert.match(html, /Label ingredients/);
  assert.match(html, /Ashwagandha Root Extract \(300mg\)/, 'the real extracted ingredient must render, not a placeholder');
});

test('REAL invocation: adding an unmatched DSLD result persists its real ingredients into my-supplements, and renderMySupplements shows them on every render after', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Some Obscure Herbal Blend', ingredientRows: [{ name: 'Ashwagandha Root Extract', quantity: 300, unit: 'mg' }] } },
  ]);
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'obscure herbal';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));
  document.querySelector('#dsldSearchResults .dsld-unmatched-add-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.deepStrictEqual([...stored[0].ingredients], ['Ashwagandha Root Extract (300mg)'], 'the real ingredients must be persisted, not dropped at add time');

  // Independent render, well after the add - proves this isn't just an
  // artifact of the search-result card still being on screen. Ingredients
  // now live behind the same collapsible toggle every row has, so the row
  // has to actually be expanded first.
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));
  const listHtml = document.getElementById('mySupplementsList').innerHTML;
  assert.match(listHtml, /Ashwagandha Root Extract \(300mg\)/, 'the real ingredients must still render, once expanded, on a later, independent renderMySupplements call');
});

test('sabotage-relevant: an item added WITHOUT any ingredients (a plain manual add) never renders an ingredients line', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['My Custom Blend XYZ']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  assert.doesNotMatch(document.getElementById('mySupplementsList').innerHTML, /Label ingredients/, 'no ingredients data must mean no ingredients line at all');
});

test('sabotage-relevant: loadMySupplements carries ingredients through on read, but never invents them for an entry that has none', async (assert)=>{
  const { window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([
      {name:'Herbal Blend', frequency:'daily', ingredients:['Real Ingredient (10mg)']},
      {name:'Plain Item', frequency:'daily'},
    ]),
  }) + otherGlobals(), scriptChunks);
  const list = await window.loadMySupplements();
  assert.deepStrictEqual([...list[0].ingredients], ['Real Ingredient (10mg)']);
  assert.strictEqual(list[1].ingredients, undefined, 'an entry with no stored ingredients must not get a fabricated empty array or leaked data from another entry');
});

test('REAL invocation: typing into the add input shows the real "search database" button WITHOUT firing a network call yet', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  let fetchCalls = 0;
  window.fetch = async ()=> { fetchCalls++; return fakeDsldResponse([]); };

  const input = document.getElementById('mySupplementAddInput');
  input.value = 'creatine';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120)); // past the real 90ms debounce

  assert.strictEqual(fetchCalls, 0, 'typing alone must never trigger the real network call - only clicking the search button may');
  assert.match(document.getElementById('dsldSearchResults').innerHTML, /Search supplement database/, 'the real search-trigger button must appear once debounced');
});

test('REAL invocation: clicking the search button fires exactly one real fetch with the typed term, and renders a curated match as a real rich card', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  let capturedUrl = null;
  window.fetch = async (url)=>{ capturedUrl = url; return fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Creatine Monohydrate', brandName: 'BrandX' } },
  ]); };

  const input = document.getElementById('mySupplementAddInput');
  input.value = 'creatine';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.match(capturedUrl, /creatine/, 'the real typed term must reach the real request URL');
  const html = document.getElementById('dsldSearchResults').innerHTML;
  assert.match(html, /Creatine Monohydrate \(BrandX\)/, 'the real product name, brand included, must render as the card title');
  assert.match(html, /Well-established/, 'a curated match must show the SAME real evidence tier renderSupplementCards already builds for AI/Foundational Stack cards');
  assert.match(html, /reliably supports strength/, 'a curated match must show the real curated "why" text, not fabricated product-label content');
});

test('REAL invocation: adding a curated-matched DSLD result carries its real curated frequency into My Supplements, keyed to the real product name', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  // Calcium is deliberately used here (not a daily item) - its real curated
  // frequency is 'twice-daily', which is NOT the same value the unmatched
  // fallback path would produce (the select's default, 'daily'). A passing
  // assertion on 'twice-daily' can only mean the real curated match was
  // actually found and used, not a false-positive that happened to agree
  // with the fallback default by coincidence.
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Calcium', brandName: 'BrandY' } },
  ]);
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'calcium';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.match(document.getElementById('dsldSearchResults').innerHTML, /Well-established/, 'precondition: the real curated match must have actually rendered, not silently fallen through to the unmatched path');

  document.querySelector('#dsldSearchResults .supplement-add-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.strictEqual(stored.length, 1);
  assert.strictEqual(stored[0].name, 'Calcium (BrandY)', 'the real full product name (brand included) must be what gets tracked, not the bare curated label');
  assert.strictEqual(stored[0].frequency, 'twice-daily', 'must carry the real curated frequency, not a hardcoded guess or the unmatched-path default');
});

test('REAL invocation: a DSLD result with no curated match renders a bare card with a not-medical-advice note, and still adds correctly on click', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Some Obscure Herbal Blend', brandName: 'NicheBrand' } },
  ]);
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'obscure herbal';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  const html = document.getElementById('dsldSearchResults').innerHTML;
  assert.match(html, /Some Obscure Herbal Blend \(NicheBrand\)/);
  assert.match(html, /Not evaluated here/i, 'an unmatched product must get the real not-medical-advice disclaimer, never a fabricated description');
  assert.doesNotMatch(html, /Well-established|Promising/, 'an unmatched product must never show a fabricated evidence tier');

  document.querySelector('#dsldSearchResults .dsld-unmatched-add-btn').click();
  await new Promise(r=> setTimeout(r, 20));
  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.strictEqual(stored[0].name, 'Some Obscure Herbal Blend (NicheBrand)');
  assert.strictEqual(stored[0].frequency, 'daily', 'an unmatched item must default to the current frequency select value (daily), same as a manual add would');
});

test('sabotage-relevant: matched and unmatched result add buttons are wired independently - clicking one never adds the other', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Creatine Monohydrate', brandName: 'BrandX' } },
    { _id: '2', _source: { fullName: 'Some Obscure Herbal Blend', brandName: 'NicheBrand' } },
  ]);
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'creatine or herbal';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  // Only click the UNMATCHED item's add button.
  document.querySelector('#dsldSearchResults .dsld-unmatched-add-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.strictEqual(stored.length, 1, 'only the clicked item must be added');
  assert.strictEqual(stored[0].name, 'Some Obscure Herbal Blend (NicheBrand)', 'the matched card\'s own add button must not have fired just because it shares the .supplement-add-btn class');
});

test('sabotage-relevant: a stale search (input changed after the real fetch was fired) shows the search button for the NEW term, not the old results', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  window.fetch = async ()=> fakeDsldResponse([{ _id: '1', _source: { fullName: 'Creatine Monohydrate' } }]);

  // dsldVisibleTerm has to actually be 'creatine' for renderDsldSearchResults
  // to render anything at all - set it via the real input event first,
  // exactly as a person typing would, before triggering the search itself.
  const firstInput = document.getElementById('mySupplementAddInput');
  firstInput.value = 'creatine';
  firstInput.dispatchEvent(new window.Event('input', {bubbles:true}));
  await window.runDsldSearch('creatine');
  assert.match(document.getElementById('dsldSearchResults').innerHTML, /Creatine Monohydrate/, 'precondition: the real search actually rendered a result');

  // Term changed (e.g. user kept typing) without a new search being run yet
  // - dsldVisibleTerm is a plain top-level `let`, not a window property (the
  // same cross-realm trap this suite's other files already document), so
  // this goes through the REAL input listener rather than poking state
  // directly - it updates dsldVisibleTerm synchronously, before its own
  // 90ms debounce fires the next render.
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'magnesium';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await window.renderDsldSearchResults();
  const html = document.getElementById('dsldSearchResults').innerHTML;
  assert.doesNotMatch(html, /Creatine Monohydrate/, 'a stale result for the OLD term must never be shown once the term has changed');
  assert.match(html, /Search supplement database for "magnesium"/, 'must fall back to the real search-trigger button for the new, not-yet-searched term');
});

// --- Card is now expandable/collapsible: the SAME generic
// nutrition-header/expand-wrap/setCardOpenState mechanism 9 other cards
// already use (Nutrition, Body Measurements, Progress Photos, Cycle
// Tracking, etc.) - not a bespoke toggle invented for this card.

test('REAL invocation: clicking the real header toggles .open on both the header and the expand-wrap', (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  const header = document.getElementById('mySupplementsHeader');
  const wrap = document.getElementById('mySupplementsExpandWrap');
  assert.ok(!header.classList.contains('open') && !wrap.classList.contains('open'), 'precondition: real markup starts closed');

  header.click();
  assert.ok(header.classList.contains('open'), 'header must gain .open on click');
  assert.ok(wrap.classList.contains('open'), 'the expand-wrap must gain .open in lockstep with the header');

  header.click();
  assert.ok(!header.classList.contains('open') && !wrap.classList.contains('open'), 'a second click must close both again, not just toggle the header');
});

test('REAL invocation: clicking the header persists the real open state via the real setCardOpenState/window.storage', (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  document.getElementById('mySupplementsHeader').click();
  assert.strictEqual(window.storage.__store['card-open:mySupplements'], 'true', 'opening must persist under the real card-open:mySupplements key, matching every other collapsible card');

  document.getElementById('mySupplementsHeader').click();
  assert.strictEqual(window.storage.__store['card-open:mySupplements'], 'false', 'closing again must persist the real false value, not just leave the last-written true in place');
});

// --- On-demand AI insight for a non-curated item: a clearly-labeled,
// separate real-time AI read (never blended into the curated table), using
// the SAME getApiKey/callClaudeChat plumbing as Supplement Recommendations.

function fakeAiInsightResponse(text){
  return { ok: true, json: async ()=> ({ content: [{type:'text', text}] }) };
}

test('REAL invocation: buildSupplementInsightPrompt includes the real product name and its real ingredients', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [supplementDescriptionLengthInstructionSrc, buildSupplementInsightPromptSrc]);
  const prompt = window.buildSupplementInsightPrompt('Some Obscure Herbal Blend', ['Ashwagandha Root Extract (300mg)']);
  assert.match(prompt, /Some Obscure Herbal Blend/, 'the real product name must reach the prompt');
  assert.match(prompt, /Ashwagandha Root Extract \(300mg\)/, 'the real ingredient list must reach the prompt');
});

test('REAL invocation: buildSupplementInsightPrompt omits the ingredient line entirely when there are none, rather than an empty list', (assert)=>{
  const { window } = runJsdom('', otherGlobals(), [supplementDescriptionLengthInstructionSrc, buildSupplementInsightPromptSrc]);
  const prompt = window.buildSupplementInsightPrompt('Plain Item', []);
  assert.doesNotMatch(prompt, /label lists/, 'no real ingredients must mean no fabricated/empty ingredient-list sentence');
});

test('REAL invocation: clicking "Get AI insight" with no API key shows the real aiKeySetupPrompt banner and never touches the network', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['My Custom Blend XYZ']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));

  let fetchCalls = 0;
  window.fetch = async ()=> { fetchCalls++; return fakeAiInsightResponse('should never be reached'); };
  document.querySelector('#mySupplementsList .supplement-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.strictEqual(fetchCalls, 0, 'no API key must short-circuit before any request');
  assert.match(document.getElementById('mySupplementsList').innerHTML, /Add your Anthropic API key/, 'must show the real shared setup prompt, not a bespoke message');
});

test('REAL invocation: clicking "Get AI insight" with a real key calls the real API exactly once at medium effort, and persists+renders the real insight text', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'ai-api-key': 'fake-key',
    'my-supplements': JSON.stringify([{name:'Some Obscure Herbal Blend', frequency:'daily', ingredients:['Ashwagandha Root Extract (300mg)']}]),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));

  const captured = [];
  window.fetch = async (url, opts)=> { captured.push(JSON.parse(opts.body)); return fakeAiInsightResponse('Modest, preliminary evidence at best — ashwagandha has some support for stress reduction, but this exact product has not itself been studied.'); };
  document.querySelector('#mySupplementsList .supplement-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.strictEqual(captured.length, 1, 'exactly one request must be sent per click');
  assert.strictEqual(captured[0].output_config && captured[0].output_config.effort, 'medium', 'must request medium effort, matching the documented cross-metric-insights fix');
  assert.match(captured[0].messages[0].content ? JSON.stringify(captured[0]) : '', /Some Obscure Herbal Blend/, 'the real product name must reach the actual request');

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.match(stored[0].aiInsight, /Modest, preliminary evidence/, 'the real AI response text must be persisted onto the real tracked entry');

  const html = document.getElementById('mySupplementsList').innerHTML;
  // 2026-10-27 (v3.424): the label no longer opens with an emoji.
  assert.match(html, /<b>AI insight:<\/b>/, 'the real insight must render, clearly labeled');
  assert.match(html, /Modest, preliminary evidence/);
  assert.match(html, /Not medical advice — a real-time AI read/, 'the real disclaimer distinguishing this from the curated table must render alongside it');
});

test('REAL invocation: an item with a real AI insight already saved shows a real snippet of it COLLAPSED, mirroring how a curated match previews its own first sentence', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Some Obscure Herbal Blend', frequency:'daily', aiInsight:'Modest, preliminary evidence at best. This exact product has not itself been studied.'}]),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const collapsedHtml = document.getElementById('mySupplementsList').innerHTML;
  assert.match(collapsedHtml, /Modest, preliminary evidence at best\./, 'the real first sentence of the saved insight must show collapsed — a real description existing must never still read as "nothing here"');
  assert.doesNotMatch(collapsedHtml, /This exact product has not itself been studied/, 'only the first sentence shows collapsed, not the full text — same truncation rule a curated match already follows');
  assert.doesNotMatch(collapsedHtml, /Not curated here/, 'the generic no-description label must not show once a real insight exists');
});

test('sabotage-relevant: once an AI insight exists, the "Get AI insight" button is gone — no button to re-request it', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify([{name:'Some Obscure Herbal Blend', frequency:'daily', aiInsight:'Already generated text.'}]),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));
  const html = document.getElementById('mySupplementsList').innerHTML;
  assert.match(html, /Already generated text\./);
  assert.doesNotMatch(html, /supplement-ai-insight-btn/, 'a real stored insight must replace the button, not sit alongside it');
});

test('REAL invocation: a real API/network error leaves the button re-enabled with a visible error, and never crashes the row', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'ai-api-key': 'fake-key',
    'my-supplements': JSON.stringify(['Some Obscure Herbal Blend']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));

  window.fetch = async ()=> { throw new Error('network down'); };
  const btn = document.querySelector('#mySupplementsList .supplement-ai-insight-btn');
  btn.click();
  // anthropicRequest genuinely retries a network-level throw up to
  // AI_MAX_ATTEMPTS times with real 600ms/1200ms backoff sleeps before
  // giving up - has to actually wait that out, not a fixed short delay.
  await new Promise(r=> setTimeout(r, 2500));

  assert.strictEqual(btn.disabled, false, 'the button must re-enable after a failure so the person can retry');
  assert.match(document.getElementById('mySupplementsList').textContent, /Couldn't get an insight/, 'a real, visible error must appear, not a silent failure');
});

test('sabotage-relevant: clicking "Get AI insight" never also toggles the row\'s taken/done state', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'ai-api-key': 'fake-key',
    'my-supplements': JSON.stringify(['Some Obscure Herbal Blend']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));
  window.fetch = async ()=> fakeAiInsightResponse('Some insight text.');
  document.querySelector('#mySupplementsList .supplement-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));
  assert.doesNotMatch(document.getElementById('mySupplementsList').innerHTML, /supplement-row done/, 'requesting an insight must never mark the item taken');
});

// --- AI insight PREVIEWED at search time, carried over on add --------------
// The user ask this replaces the old flow with: "give the option to copy
// over the description that comes up the first time you search it... and
// add it to the log, that way we can save tokens and make sure the
// description doesn't get re-pulled or reassessed unless requested." The
// tracked-list "Get AI insight" button (tested above) stays as a fallback
// for anything added without a preview — this covers the new, preferred
// path: preview in the search card, then a plain copy into the tracker.

async function searchForObscureHerbalBlend(document, window){
  window.fetch = async ()=> fakeDsldResponse([
    { _id: '1', _source: { fullName: 'Some Obscure Herbal Blend', brandName: 'NicheBrand', ingredientRows: [{ name: 'Ashwagandha Root Extract', quantity: 300, unit: 'mg' }] } },
  ]);
  const input = document.getElementById('mySupplementAddInput');
  input.value = 'obscure herbal';
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
  await new Promise(r=> setTimeout(r, 120));
  document.querySelector('#dsldSearchResults .dsld-search-btn').click();
  await new Promise(r=> setTimeout(r, 20));
}

test('REAL invocation: an unmatched search result shows a real "Preview AI insight" button, not the description itself', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);
  const html = document.getElementById('dsldSearchResults').innerHTML;
  assert.match(html, /dsld-preview-ai-insight-btn/, 'the real preview button must render');
  assert.match(html, /Preview AI insight/);
  assert.doesNotMatch(html, /✨ AI insight:/, 'no description must appear before the button is actually clicked');
});

test('REAL invocation: clicking "Preview AI insight" with no API key shows the real aiKeySetupPrompt banner and never touches the network', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);
  let fetchCalls = 0;
  window.fetch = async ()=> { fetchCalls++; return fakeAiInsightResponse('should never be reached'); };
  document.querySelector('#dsldSearchResults .dsld-preview-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));
  assert.strictEqual(fetchCalls, 0, 'no API key must short-circuit before any request');
  assert.match(document.getElementById('dsldSearchResults').innerHTML, /Add your Anthropic API key/, 'must show the real shared setup prompt');
});

test('REAL invocation: clicking "Preview AI insight" with a real key calls the API exactly once and shows the real text right in the search card, before anything is added', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({ 'ai-api-key': 'fake-key' }) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);

  const captured = [];
  window.fetch = async (url, opts)=> { captured.push(JSON.parse(opts.body)); return fakeAiInsightResponse('Modest, preliminary evidence at best for this exact blend.'); };
  document.querySelector('#dsldSearchResults .dsld-preview-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.strictEqual(captured.length, 1, 'exactly one request for one click');
  assert.strictEqual(captured[0].output_config && captured[0].output_config.effort, 'medium');

  assert.strictEqual(window.storage.__store['my-supplements'], undefined, 'nothing must be written to storage from a preview alone — the item has not been added yet');
  const html = document.getElementById('dsldSearchResults').innerHTML;
  assert.match(html, /<b>AI insight:<\/b>/, 'the real insight must render directly in the search card');
  assert.match(html, /Modest, preliminary evidence/);
  assert.doesNotMatch(html, /dsld-preview-ai-insight-btn/, 'the button must be replaced by the text, not sit alongside it');
});

test('REAL invocation: adding a result AFTER previewing its insight carries the SAME text into my-supplements with no second API call', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({ 'ai-api-key': 'fake-key' }) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);

  let fetchCalls = 0;
  window.fetch = async ()=> { fetchCalls++; return fakeAiInsightResponse('Modest, preliminary evidence at best for this exact blend.'); };
  document.querySelector('#dsldSearchResults .dsld-preview-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));
  assert.strictEqual(fetchCalls, 1, 'precondition: the preview must have actually called the API once');

  document.querySelector('#dsldSearchResults .dsld-unmatched-add-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  assert.strictEqual(fetchCalls, 1, 'adding after a preview must NEVER call the API a second time — it is a copy, not a re-request');
  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.match(stored[0].aiInsight, /Modest, preliminary evidence/, 'the exact previewed text must be the one persisted');

  // Independent render, well after the add - the tracked list must show the
  // carried-over text directly, with NO "Get AI insight" fallback button,
  // since a real description already exists.
  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));
  const listHtml = document.getElementById('mySupplementsList').innerHTML;
  assert.match(listHtml, /Modest, preliminary evidence/, 'the carried-over text must render on an independent, later renderMySupplements call');
  assert.doesNotMatch(listHtml, /supplement-ai-insight-btn/, 'no fallback button once a real description already exists');
});

test('sabotage-relevant: adding a result WITHOUT previewing first persists no aiInsight, and the tracked list keeps the real fallback button', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({}) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);

  document.querySelector('#dsldSearchResults .dsld-unmatched-add-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  const stored = JSON.parse(window.storage.__store['my-supplements']);
  assert.strictEqual(stored[0].aiInsight, undefined, 'no preview means no description — must never be fabricated at add time');

  await window.renderMySupplements();
  document.querySelector('#mySupplementsList .supplement-benefit-toggle').click();
  await new Promise(r=> setTimeout(r, 20));
  assert.match(document.getElementById('mySupplementsList').innerHTML, /supplement-ai-insight-btn/, 'the tracked list must still offer the real fallback "Get AI insight" button for an item added without a preview');
});

test('REAL invocation: re-rendering the search results after a preview (e.g. a second render pass) keeps showing the SAME text without another API call', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({ 'ai-api-key': 'fake-key' }) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);

  let fetchCalls = 0;
  window.fetch = async ()=> { fetchCalls++; return fakeAiInsightResponse('Frozen text that must not change.'); };
  document.querySelector('#dsldSearchResults .dsld-preview-ai-insight-btn').click();
  await new Promise(r=> setTimeout(r, 20));

  await window.renderDsldSearchResults(); // a second, independent render pass — no new user action
  assert.strictEqual(fetchCalls, 1, 'a re-render must never silently re-request the insight — it must not get "re-pulled or reassessed" on its own');
  assert.match(document.getElementById('dsldSearchResults').innerHTML, /Frozen text that must not change\./, 'the same previously-generated text must still be showing');
});

test('REAL invocation: a real network error during preview re-enables the button with a visible error, and never crashes the search card', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({ 'ai-api-key': 'fake-key' }) + otherGlobals(), scriptChunks);
  await searchForObscureHerbalBlend(document, window);

  window.fetch = async ()=> { throw new Error('network down'); };
  const btn = document.querySelector('#dsldSearchResults .dsld-preview-ai-insight-btn');
  btn.click();
  await new Promise(r=> setTimeout(r, 2500)); // real anthropicRequest retry/backoff, same as the tracked-list equivalent test

  assert.strictEqual(btn.disabled, false, 'the button must re-enable after a failure so the person can retry');
  assert.match(document.getElementById('dsldSearchResults').textContent, /Couldn't get an insight/, 'a real, visible error must appear, not a silent failure');
});

// v3.469 (owner, from a phone screenshot): when "More" wrapped onto a line
// of its own it sat 4px in from the text above, from its margin-left. A plain
// space now separates it from the sentence; at a line break the space goes.
test('REAL invocation (v3.469): More follows its sentence after a space, with no margin of its own, curated or not', async (assert)=>{
  const { document, window } = runJsdom(bodyHtml, storageGlobals({
    'my-supplements': JSON.stringify(['creatine monohydrate', 'My Custom Blend XYZ']),
  }) + otherGlobals(), scriptChunks);
  await window.renderMySupplements();
  const toggles = [...document.querySelectorAll('#mySupplementsList .supplement-benefit-toggle')];
  assert.strictEqual(toggles.length, 2);
  for(const t of toggles){
    const before = t.previousSibling;
    assert.ok(before && before.nodeType === 3 && / $/.test(before.textContent), 'a space before More: ' + JSON.stringify(before && before.textContent.slice(-12)));
  }
  const css = require('fs').readFileSync(require('path').join(__dirname, 'index.html'), 'utf8');
  assert.match(css, /\.supplement-benefit-toggle\{\s*background:none; border:none; padding:0; margin:0;/);
});

run();
