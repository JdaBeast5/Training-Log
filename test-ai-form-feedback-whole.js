'use strict';
// v3.990 (BL-237, from the owner's iPhone test, 2026-12-30): Coach's video form feedback
// was cut off partway through. The call passed max_tokens 700, which covers thinking as
// well as the answer, with no effort set; and anthropicRequest throws only on an empty
// answer, so a reply that stopped at max_tokens was shown, and saved, as if complete.
// Now: 5000 tokens, effort 'medium', 90 s, and {wholeAnswer:true}, so a reply that stops
// at max_tokens throws BL-220's "No answer came back — the reply stopped early" message.
// Other callers are unchanged.
// Real: the handler's own call expression (taken from index.html and run as written),
// callClaudeVision, anthropicRequest, aiOutputConfig and withRefusalFallback, in jsdom
// with fetch stubbed at the network boundary (as test-ai-schema-stop-reason.js does).
// Sabotage: remove the wholeAnswer check, and the cut-off reply is returned as complete.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-ai-form-feedback-whole.js');
const CALL = (()=>{
  const m = [...SRC.matchAll(/const feedback = await (callClaudeVision\(apiKey, frames, [^;]*\));/g)];
  if(m.length !== 1) throw new Error('anchor: the form-feedback call, once (found ' + m.length + ')');
  return m[0][1];
})();
const CHECK = "      if(opts && opts.wholeAnswer && data.stop_reason && data.stop_reason !== 'end_turn'){\n";
if(SRC.split(CHECK).length !== 2) throw new Error('anchor: the wholeAnswer check, once');

function setup(src = SRC){
  const chunks = [extractConst(src, 'AI_MODEL_DEFAULT'), extractConst(src, 'AI_FALLBACK_BETA'), extractFunction(src, 'withRefusalFallback'),
    extractConst(src, 'AI_JSON_SCHEMAS'), extractFunction(src, 'aiOutputConfig'), extractConst(src, 'AI_MAX_ATTEMPTS'),
    extractFunction(src, 'aiSleep'), extractFunction(src, 'anthropicRequest'), extractFunction(src, 'callClaudeVision')];
  const { window } = runJsdom('', `window.__sent = []; window.fetch = async (url, opts) => { window.__sent.push(JSON.parse(opts.body)); return window.__reply; };`, chunks);
  return window;
}
const reply = (stop_reason, text) => ({ ok: true, json: async () => ({ stop_reason, content: [{ type: 'text', text }], usage: {output_tokens: 5000} }) });
// The handler's call, exactly as written in index.html.
async function formCall(w){
  try{ return {ok: await w.eval(`(async () => { const apiKey = 'k', frames = ['a', 'b', 'c'], prompt = 'judge the set'; return ${CALL}; })()`)}; }
  catch(e){ return {err: e.message}; }
}

test('anchor: the call is real code, not a comment, and the handler saves only after it returns', assert => {
  const handler = SRC.slice(SRC.indexOf('const feedback = await ' + CALL), SRC.indexOf('const feedback = await ' + CALL) + 900);
  assert.ok(/await saveCoachEntry\(\{date: getTodayKey\(\), program: programs\[activeProgram\]\.label, exercise, feedback\}\);/.test(handler), 'saved after the answer, inside the same try: a throw saves nothing');
});

test('BL-237 1: the form-feedback request carries 5000 tokens and effort medium (not 700, no effort)', async assert => {
  const w = setup(); w.__reply = reply('end_turn', 'Good depth. Keep your chest up.');
  const r = await formCall(w);
  assert.deepStrictEqual(r, {ok: 'Good depth. Keep your chest up.'});
  const p = w.__sent[0];
  assert.strictEqual(p.max_tokens, 5000);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(p.output_config)), {effort: 'medium'});
  assert.strictEqual(p.model, w.eval('AI_MODEL_DEFAULT'));
  assert.strictEqual(p.messages[0].content.filter(c => c.type === 'image').length, 3, 'the frames go as images');
});

test('BL-237 2: a reply that stops at max_tokens with text shows "the reply stopped early", not half an answer', async assert => {
  const w = setup(); w.__reply = reply('max_tokens', 'Your hips rise first, which');
  assert.deepStrictEqual(await formCall(w), {err: 'No answer came back — the reply stopped early (max_tokens).'});
  // Review: any stop reason but end_turn (here one this app doesn't know) is treated the same.
  w.__reply = reply('model_context_window_exceeded', 'Your hips');
  assert.deepStrictEqual(await formCall(w), {err: 'No answer came back — the reply stopped early (model_context_window_exceeded).'});
});

test('BL-237 3: other callers are unchanged: without wholeAnswer, max_tokens with text is returned as before', async assert => {
  const w = setup(); w.__reply = reply('max_tokens', 'cut off');
  assert.strictEqual(await w.callClaudeVision('k', ['a'], 'p', 400), 'cut off');
  w.__reply = reply('max_tokens', '');
  const empty = await formCall(w);
  assert.match(empty.err, /limit was reached before any answer/, 'an empty answer keeps its budget message');
});

test('BL-237 sabotage: without the wholeAnswer check, the cut-off reply is returned as complete', async assert => {
  const w = setup(SRC.replace(CHECK, '      if(false){\n')); w.__reply = reply('max_tokens', 'Your hips rise first, which');
  assert.deepStrictEqual(await formCall(w), {ok: 'Your hips rise first, which'});
});

run();
