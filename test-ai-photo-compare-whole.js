'use strict';
// v3.994 (BL-240, found building BL-237): the before/after progress-photo comparison passed
// max_tokens 400, which covers thinking as well as the answer, with no effort set, so its
// reply could stop partway and show as complete. Now, as BL-237's form feedback: 4000
// tokens, effort 'medium', 90 s, and {wholeAnswer:true} (a reply whose stop reason isn't
// end_turn throws "No answer came back — the reply stopped early").
// Real: the comparison's own call expression (taken from index.html and run as written),
// callClaudeVision, anthropicRequest, aiOutputConfig and withRefusalFallback, in jsdom with
// fetch stubbed at the network boundary.
// Sabotage: the old call (400, no options), and the cut-off reply is shown as complete.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-ai-photo-compare-whole.js');
const CALL_RE = /const raw = await (callClaudeVision\(apiKey, \[beforeB64, afterB64\], [^;]*\));/g;
const callOf = src => { const m = [...src.matchAll(CALL_RE)]; if(m.length !== 1) throw new Error('anchor: the comparison call, once (found ' + m.length + ')'); return m[0][1]; };

function setup(){
  const chunks = [extractConst(SRC, 'AI_MODEL_DEFAULT'), extractConst(SRC, 'AI_FALLBACK_BETA'), extractFunction(SRC, 'withRefusalFallback'),
    extractConst(SRC, 'AI_JSON_SCHEMAS'), extractFunction(SRC, 'aiOutputConfig'), extractConst(SRC, 'AI_MAX_ATTEMPTS'),
    extractFunction(SRC, 'aiSleep'), extractFunction(SRC, 'anthropicRequest'), extractFunction(SRC, 'callClaudeVision')];
  const { window } = runJsdom('', `window.__sent = []; window.fetch = async (url, opts) => { window.__sent.push(JSON.parse(opts.body)); return window.__reply; };`, chunks);
  return window;
}
const reply = (stop_reason, text) => ({ ok: true, json: async () => ({ stop_reason, content: [{ type: 'text', text }], usage: {output_tokens: 400} }) });
async function compare(w, call = callOf(SRC)){
  try{ return {ok: await w.eval(`(async () => { const apiKey = 'k', beforeB64 = 'b', afterB64 = 'a', prompt = 'compare'; return ${call}; })()`)}; }
  catch(e){ return {err: e.message}; }
}

test('BL-240 1: the comparison request carries 4000 tokens and effort medium, with both photos', async assert => {
  const w = setup(); w.__reply = reply('end_turn', 'More shoulder definition.');
  assert.deepStrictEqual(await compare(w), {ok: 'More shoulder definition.'});
  const p = w.__sent[0];
  assert.strictEqual(p.max_tokens, 4000);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(p.output_config)), {effort: 'medium'});
  assert.strictEqual(p.messages[0].content.filter(c => c.type === 'image').length, 2);
});

test('BL-240 2: a reply that stops at max_tokens with text says "the reply stopped early"', async assert => {
  const w = setup(); w.__reply = reply('max_tokens', 'Your shoulders look');
  assert.deepStrictEqual(await compare(w), {err: 'No answer came back — the reply stopped early (max_tokens).'});
});

test('BL-240 sabotage: the old call (400, no options) shows the cut-off reply as complete', async assert => {
  const w = setup(); w.__reply = reply('max_tokens', 'Your shoulders look');
  assert.deepStrictEqual(await compare(w, "callClaudeVision(apiKey, [beforeB64, afterB64], prompt, 400)"), {ok: 'Your shoulders look'});
});

run();
