'use strict';
// v3.722 (UX-81): unfolded Coach. The conversation pane is a full-height
// column: the thread scrolls and the composer and Clear sit at its foot
// (with a long thread the composer used to end under the tab bar). While the
// keyboard is up, syncCoachViewportHeight sets --coach-vvh from
// visualViewport.height, on Coach only, and the pane follows it. On Coach, the
// key disclaimer and the clip note lose their boxes (their words are pinned:
// BIZ-06); Care's disclaimer and the photo note keep theirs.
//
// Real: syncCoachViewportHeight and its visualViewport listener (taken from
// the source as written), the Coach markup, sendCoachChatMessage with
// renderCoachChatLog, setCoachChatBusy and coachChatApiMessages (callClaudeChat
// stubbed at the network boundary), and the CSSOM of every <style> block.
//
// Sabotage: drop the visualViewport listener and criterion 1 fails.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, extractElementById, makeRunner } = require('./testHelpers.js');

const { test, run } = makeRunner('test-coach-open-composer.js');
const src = readIndexSource();
const LISTENER = "if(window.visualViewport) window.visualViewport.addEventListener('resize', syncCoachViewportHeight);";
const LISTENER_COUNT = src.split(LISTENER).length - 1;

function page(){
  const dom = new JSDOM(`<!DOCTYPE html><body>${extractElementById(src, 'careView')}${extractElementById(src, 'coachView')}</body>`, {runScripts: 'outside-only'});
  const w = dom.window;
  const vv = new w.EventTarget(); vv.height = 669;
  Object.defineProperty(w, 'visualViewport', {value: vv, configurable: true});
  // v3.971 (UX-144): the height goes through visualHeight(), which trusts a short one only while a text field has focus.
  w.eval(`${extractFunction(src, 'visualHeight')}\n${extractFunction(src, 'isTextEntry')}\n${extractFunction(src, 'syncCoachViewportHeight')}\n${LISTENER_COUNT ? LISTENER : ''}`);
  return { w, vv, coach: w.document.getElementById('coachView'), vvh: () => w.document.documentElement.style.getPropertyValue('--coach-vvh') };
}

test('anchor: exactly one visualViewport resize listener, calling syncCoachViewportHeight', (assert)=>{
  assert.strictEqual(LISTENER_COUNT, 1);
});

test('criterion 1: on Coach, a keyboard (visualViewport 669 then 360) sets --coach-vvh to 360px; on another view it is not set', (assert)=>{
  const p = page();
  p.coach.style.display = '';
  p.w.document.getElementById('coachChatInput').focus(); // the keyboard is up for the composer (UX-144)
  p.vv.dispatchEvent(new p.w.Event('resize'));
  assert.strictEqual(p.vvh(), '669px');
  p.vv.height = 360;
  p.vv.dispatchEvent(new p.w.Event('resize'));
  assert.strictEqual(p.vvh(), '360px');
  p.coach.style.display = 'none';
  p.vv.dispatchEvent(new p.w.Event('resize'));
  assert.strictEqual(p.vvh(), '', 'cleared off Coach');
  const q = page();
  q.coach.style.display = 'none';
  q.vv.height = 360;
  q.vv.dispatchEvent(new q.w.Event('resize'));
  assert.strictEqual(q.vvh(), '', 'never set off Coach');
});

test('criterion 2: the send flow is unchanged: one click on #coachChatSend appends the message once, then the reply', async (assert)=>{
  const { w } = page();
  w.__calls = 0;
  w.eval(`
    var coachChatBusy = false, coachChatHistory = [];
    ${extractConst(src, 'COACH_CHAT_CONTROLS')}
    ${['escapeHtml', 'setCoachChatBusy', 'coachChatApiMessages', 'renderCoachChatLog', 'sendCoachChatMessage'].map(f => extractFunction(src, f)).join('\n')}
    async function getApiKey(){ return 'sk-test'; }
    async function buildCoachChatContext(){ return 'ctx'; }
    async function saveCoachChatHistory(){}
    function renderSmartPrompts(){} function icon(){ return ''; }
    async function callClaudeChat(){ window.__calls++; return 'Drop the load ten percent.'; }
    document.getElementById('coachChatSend').addEventListener('click', ()=> sendCoachChatMessage('coachChatInput'));
  `);
  w.document.getElementById('coachChatInput').value = 'My shoulder feels tight';
  w.document.getElementById('coachChatSend').click();
  for(let i = 0; i < 20; i++) await new Promise(r => w.setTimeout(r, 0));
  const users = [...w.document.querySelectorAll('#coachChatLog .coach-chat-bubble.user')].map(b => b.textContent);
  assert.deepStrictEqual(users, ['My shoulder feels tight']);
  assert.strictEqual(w.__calls, 1, 'one network call');
  assert.match(w.document.getElementById('coachChatLog').textContent, /Drop the load ten percent\./);
});

test('criterion 3: the disclaimer\'s and the clip note\'s words are v3.701\'s, byte for byte', (assert)=>{
  const { w } = page();
  const text = sel => w.document.querySelector(sel).textContent.trim();
  assert.strictEqual(text('#coachView .care-disclaimer-card .care-disclaimer'),
    'Uses your Anthropic API key (Settings → AI Features Setup). Not medical advice, and not a substitute for an in-person coach or doctor.');
  assert.strictEqual(text('#coachView .privacy-note'),
    'Your clip goes straight to Anthropic with your own key — no other server. Only the written feedback is saved; the video never is.');
});

const OPEN_MEDIA = '(min-width:760px) and (min-height:560px), (horizontal-viewport-segments: 2) and (min-height:560px)';
const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const sheet = new JSDOM(`<!DOCTYPE html><style>${css}</style>`).window.document.styleSheets[0];
const norm = t => t.replace(/\s+/g, '');
const open = [...sheet.cssRules].filter(r => r.media && norm(r.media.mediaText) === norm(OPEN_MEDIA))[0];

test('criterion 5: the shared box rule is untouched outside the block; inside it, every disclaimer/note selector is scoped to #coachView', (assert)=>{
  const shared = [...sheet.cssRules].filter(r => r.selectorText === '.privacy-note, .care-disclaimer-card .care-disclaimer');
  assert.strictEqual(shared.length, 1);
  assert.strictEqual(shared[0].style.getPropertyValue('background'), 'var(--surface-2)');
  assert.strictEqual(shared[0].style.getPropertyValue('padding'), '12px 14px 12px 40px');
  const mine = [...open.cssRules].filter(r => /care-disclaimer|privacy-note/.test(r.selectorText || ''));
  assert.ok(mine.length >= 1, 'anchor: the open block unboxes them');
  for(const r of mine) for(const sel of r.selectorText.split(',')) assert.match(sel.trim(), /^#coachView /, sel);
});

test('the open pane is a column with the thread scrolling and the composer at its foot, following --coach-vvh', (assert)=>{
  const pane = [...open.cssRules].filter(r => r.selectorText === '#coachView > .split-primary');
  assert.strictEqual(pane.length, 1);
  assert.strictEqual(pane[0].style.getPropertyValue('display'), 'flex');
  assert.strictEqual(pane[0].style.getPropertyValue('flex-direction'), 'column');
  assert.match(pane[0].style.getPropertyValue('height'), /var\(--coach-vvh/);
  const log = [...open.cssRules].filter(r => r.selectorText === '#coachView > .split-primary > .coach-chat-log')[0];
  assert.strictEqual(log.style.getPropertyValue('max-height'), 'none');
  assert.strictEqual(log.style.getPropertyValue('min-height'), '0px');
});

run();
