'use strict';
// v3.974 (BL-220): on a call held to a JSON schema (output_config.format), a reply
// whose stop_reason isn't end_turn throws "No answer came back — the reply stopped
// early (<reason>)" before any JSON parse. Calls with end_turn, and calls without a
// schema, behave as before.
// Real: callClaudeChat, anthropicRequest, aiOutputConfig, withRefusalFallback and the
// real AI_JSON_SCHEMAS, in jsdom with fetch stubbed at the network boundary (as in
// test-ai-cross-metric-effort-fix.js).
// Sabotage: remove the check, and criterion 1 fails.
const { readIndexSource, extractFunction, extractConst, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-ai-schema-stop-reason.js');
const CHECK = "      if(payload.output_config && payload.output_config.format && data.stop_reason && data.stop_reason !== 'end_turn'){\n        throw new Error(`No answer came back — the reply stopped early (${data.stop_reason}).`);\n      }\n";
if(SRC.split(CHECK).length !== 2) throw new Error('anchor: the BL-220 check, once');

function setup(src = SRC){
  const chunks = [extractConst(src, 'AI_MODEL_DEFAULT'), extractConst(src, 'AI_FALLBACK_BETA'), extractFunction(src, 'withRefusalFallback'),
    extractConst(src, 'AI_JSON_SCHEMAS'), extractFunction(src, 'aiOutputConfig'), extractConst(src, 'AI_MAX_ATTEMPTS'),
    extractFunction(src, 'aiSleep'), extractFunction(src, 'anthropicRequest'), extractFunction(src, 'callClaudeChat')];
  const { window } = runJsdom('', `window.__sent = []; window.fetch = async (url, opts) => { window.__sent.push(JSON.parse(opts.body)); return window.__reply; };`, chunks);
  return window;
}
const reply = (stop_reason, text) => ({ ok: true, json: async () => ({ stop_reason, content: [{ type: 'text', text }] }) });
async function call(w, schema){
  try{ return {ok: await w.callClaudeChat('k', 'sys', [{role: 'user', content: 'hi'}], 1000, undefined, undefined, schema)}; }
  catch(e){ return {err: e.message}; }
}

test('1: a schema call that stopped with "schema_enforcement_failed", with text, throws the clear message', async assert => {
  const w = setup(); w.__reply = reply('schema_enforcement_failed', '{"items":[{"name":"egg"');
  const r = await call(w, w.eval('AI_JSON_SCHEMAS.foodItems'));
  assert.ok(w.__sent[0].output_config && w.__sent[0].output_config.format, 'anchor: the request carried a schema');
  assert.strictEqual(r.err, 'No answer came back — the reply stopped early (schema_enforcement_failed).');
});

test('2: end_turn with a schema, and any stop reason without one, return the text as before', async assert => {
  const w = setup();
  w.__reply = reply('end_turn', '{"items":[]}');
  assert.deepStrictEqual(await call(w, w.eval('AI_JSON_SCHEMAS.foodItems')), {ok: '{"items":[]}'});
  w.__reply = reply('schema_enforcement_failed', 'plain text');
  assert.deepStrictEqual(await call(w, undefined), {ok: 'plain text'}, 'no schema: unchanged');
  w.__reply = reply('max_tokens', 'cut off');
  assert.deepStrictEqual(await call(w, undefined), {ok: 'cut off'}, 'no schema, max_tokens with text: unchanged');
  w.__reply = reply('refusal', 'partial');
  assert.match((await call(w, w.eval('AI_JSON_SCHEMAS.foodItems'))).err, /declined/, 'a refusal keeps its own message');
  w.__reply = reply('max_tokens', '');
  assert.match((await call(w, w.eval('AI_JSON_SCHEMAS.foodItems'))).err, /limit was reached/, 'an empty answer keeps its budget message');
});

test('sabotage: without the check, criterion 1 returns the cut-off text to the parser', async assert => {
  const w = setup(SRC.replace(CHECK, '')); w.__reply = reply('schema_enforcement_failed', '{"items":[{"name":"egg"');
  const r = await call(w, w.eval('AI_JSON_SCHEMAS.foodItems'));
  assert.strictEqual(r.ok, '{"items":[{"name":"egg"', 'the half answer gets through');
});

run();
