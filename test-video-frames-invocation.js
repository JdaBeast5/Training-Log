'use strict';
// v3.975 (BL-221): the real extractVideoFrames, driven in jsdom through a scripted
// video element (jsdom has no media pipeline, so the element's readyState, duration,
// seeking, play() and events are scripted per case). The source-level checks stay in
// test-video-frame-extraction-ios-fix.js.
//  1. play() rejected (NotAllowedError, as Low Power Mode does): the clear message,
//     and no seek is ever made.
//  2. A stale timeupdate while video.seeking is true doesn't resolve the seek; the
//     frame is drawn only after the seek settles.
//  3. A clip whose duration is Infinity and that never fires timeupdate fails with the
//     clear error within the probe's timeout.
//  4. Where requestVideoFrameCallback exists, the frame it presents is the one drawn.
// Sabotage: restore the empty catch and criterion 1 seeks; drop the seeking check and
// criterion 2 draws early.
// Review fixes: a refused play() stops only at readyState 1 (with data it reads on); a
// frame callback takes only a settled frame near its target; a timeupdate that comes
// while `seeking` never clears is taken after 1.5 s.
const { JSDOM } = require('jsdom');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-video-frames-invocation.js');

// One scripted case: `script(v, ev)` reacts to seeks; returns {result|error, seeks, draws, log}.
function runCase({ duration = 10, readyState = 2, play = 'ok', rvfc = false, onSeek, src = SRC, frames = 2, fake = {} }){
  const dom = new JSDOM('<!DOCTYPE html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const log = [], seeks = [], draws = [];
  let video;
  const realCreate = w.document.createElement.bind(w.document);
  w.document.createElement = (tag, ...a) => {
    const el = realCreate(tag, ...a);
    if(tag === 'video'){
      video = el;
      let t = 0, seeking = false, dur = duration;
      Object.defineProperty(el, 'readyState', { get: () => readyState, configurable: true });
      Object.defineProperty(el, 'duration', { get: () => dur, configurable: true });
      Object.defineProperty(el, 'videoWidth', { get: () => 320, configurable: true });
      Object.defineProperty(el, 'videoHeight', { get: () => 240, configurable: true });
      Object.defineProperty(el, 'seeking', { get: () => seeking, configurable: true });
      Object.defineProperty(el, 'currentTime', { get: () => t, set: v => { t = v; seeks.push(v); seeking = true;
        if(onSeek) onSeek({ el, w, time: v, settle: () => { seeking = false; }, setDuration: d => { dur = d; } }); }, configurable: true });
      el.play = () => { log.push('play'); return play === 'ok' ? Promise.resolve() : Promise.reject(Object.assign(new Error('blocked'), { name: play })); };
      el.pause = () => { log.push('pause'); if(fake.staleOnPause) setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 0); };
      if(rvfc) el.requestVideoFrameCallback = cb => { log.push('rvfc'); el.__rvfc = (now, meta) => { el.__lastMt = meta && meta.mediaTime; cb(now, meta); }; return 1; };
    }
    if(tag === 'canvas'){
      el.getContext = () => ({ drawImage: () => { draws.push({ t: video.currentTime, seeking: video.seeking, mt: video.__lastMt }); } });
      el.toDataURL = () => 'data:image/jpeg;base64,AAAA';
    }
    return el;
  };
  w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
  w.eval(`${extractConst(src, 'VIDEO_FRAME_MAX_DIM')}\n${extractFunction(src, 'extractVideoFrames')}`);
  const p = w.extractVideoFrames({}, frames, null).then(r => ({ result: r }), e => ({ error: e.message }));
  setTimeout(() => video.dispatchEvent(new w.Event('loadedmetadata')), 0);
  return p.then(r => ({ ...r, seeks, draws, log, w }));
}
const quick = ({ el, w, settle }) => setTimeout(() => { settle(); el.dispatchEvent(new w.Event('seeked')); }, 5);

test('1: play() rejected with NotAllowedError at readyState 1 gives the clear message, and no seek is made; with decoded data it reads on', async assert => {
  const r = await runCase({ play: 'NotAllowedError', readyState: 1, onSeek: quick });
  assert.strictEqual(r.error, 'Video playback was blocked on this device — if Low Power Mode is on, turn it off and try again.');
  assert.deepStrictEqual(r.seeks, [], 'never a seek after a refused play()');
  const other = await runCase({ play: 'AbortError', readyState: 1, onSeek: quick });
  assert.ok(other.result && other.seeks.length === 2, 'another failure tries the seek, as before (review): ' + other.error);
  const loaded = await runCase({ play: 'NotAllowedError', readyState: 2, onSeek: quick });
  assert.ok(loaded.result && loaded.draws.length === 2, 'readyState 2: reads on as before (review): ' + loaded.error);
});

test('2: a stale timeupdate while seeking does not resolve the seek; the frame is drawn after it settles', async assert => {
  const r = await runCase({ frames: 1, onSeek: ({ el, w, settle }) => {
    setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 2);   // stale: still seeking
    setTimeout(() => { settle(); el.dispatchEvent(new w.Event('seeked')); }, 30);
  } });
  assert.ok(r.result, r.error);
  assert.strictEqual(r.draws.length, 1);
  assert.strictEqual(r.draws[0].seeking, false, 'drawn only once the seek settled');
  // A timeupdate after the seek settles (no seeked, as some iOS builds do) still counts.
  const tu = await runCase({ frames: 1, onSeek: ({ el, w, settle }) => setTimeout(() => { settle(); el.dispatchEvent(new w.Event('timeupdate')); }, 5) });
  assert.ok(tu.result && tu.draws.length === 1 && tu.draws[0].seeking === false, tu.error);
});

test('3: an Infinity duration that never fires timeupdate fails clearly within the probe timeout', async assert => {
  const t0 = Date.now();
  const r = await runCase({ duration: Infinity, onSeek: () => {} });
  assert.strictEqual(r.error, "Could not determine that video's length — try re-exporting or trimming the clip.");
  assert.ok(Date.now() - t0 < 7000, 'within the probe timeout: ' + (Date.now() - t0) + ' ms');
  assert.deepStrictEqual(r.seeks, [1e101], 'only the probe seek');
});

test('2b: a build that fires timeupdate but never clears seeking still gets its frame after 1.5 s, not the 6 s timeout', async assert => {
  const t0 = Date.now();
  const r = await runCase({ frames: 1, onSeek: ({ el, w }) => { setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 5); setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 250); } });
  assert.ok(r.result && r.draws.length === 1, r.error);
  const ms = Date.now() - t0;
  assert.ok(ms >= 1600 && ms < 4000, 'taken 1.5 s after the second timeupdate: ' + ms + ' ms');
  // One stale timeupdate alone (the pause's) never starts that wait: the slow seek's own seeked draws it.
  const slow = await runCase({ frames: 1, onSeek: ({ el, w, settle }) => { setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 2); setTimeout(() => { settle(); el.dispatchEvent(new w.Event('seeked')); }, 2200); } });
  assert.ok(slow.result && slow.draws.length === 1 && slow.draws[0].seeking === false, 'a 2.2 s seek is drawn when it settles (review): ' + slow.error);
});

// v3.988 (BL-232): without requestVideoFrameCallback (iOS before 15.4), a build that fires
// ONE timeupdate during the seek, never clears seeking and never fires seeked gets its frame
// after 3 s, not the 6 s timeout. (2b's slow seek, settled at 2.2 s, is still drawn settled.)
const SINGLE_TICK = ({ el, w }) => { setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 250); }; // the playhead moving, after the pause's stale tick would have come
test('BL-232: no frame callback, one in-seek timeupdate and no seeked: the frame is taken after 3 s, not the timeout', async assert => {
  const t0 = Date.now();
  const r = await runCase({ frames: 1, onSeek: SINGLE_TICK });
  const ms = Date.now() - t0;
  assert.ok(r.result && r.draws.length === 1, 'a frame, not an error: ' + r.error);
  assert.ok(ms >= 3100 && ms < 5500, 'taken about 3 s after the tick: ' + ms + ' ms');
  // Review: the pause's stale tick (in the seek's first 100 ms) before a 4 s seek starts no wait: the seek's own seeked draws it, settled.
  const slow = await runCase({ frames: 1, onSeek: ({ el, w, settle }) => { setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 2); setTimeout(() => { settle(); el.dispatchEvent(new w.Event('seeked')); }, 4000); } });
  assert.ok(slow.result && slow.draws.length === 1 && slow.draws[0].seeking === false, 'a 4 s seek after a stale tick is drawn settled: ' + slow.error);
  // With the frame callback, one tick alone still starts nothing (BL-221): the frame callback draws.
  const cb = await runCase({ frames: 1, rvfc: true, onSeek: ({ el, w, settle }) => { setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 2); setTimeout(() => { settle(); el.__rvfc(0, {}); }, 400); } });
  assert.ok(cb.result && cb.draws.length === 1 && cb.draws[0].seeking === false, 'rVFC path unchanged: ' + cb.error);
});

test('BL-232 sabotage: with the two-tick rule for both paths again, the single-tick seek times out', async assert => {
  const site = "              else if(seekingTicks === 1 && !rvfc && !staleWait && Date.now() - seekStartedAt > 100){ staleWaitLong = true; takeLater(3000); }\n";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the one-tick wait, once');
  const r = await runCase({ frames: 1, onSeek: SINGLE_TICK, src: SRC.replace(site, '') });
  assert.ok(!r.result && /Got stuck reading frame 1/.test(String(r.error)), 'the 6 s timeout: ' + r.error);
});

test('4: with requestVideoFrameCallback, the frame it presents is drawn (before seeked)', async assert => {
  const r = await runCase({ frames: 1, rvfc: true, onSeek: ({ el, w, settle }) => setTimeout(() => { settle(); el.__rvfc(0, {}); setTimeout(() => el.dispatchEvent(new w.Event('seeked')), 100); }, 5) });
  assert.ok(r.result, r.error);
  assert.ok(r.log.includes('rvfc'), 'asked for a frame callback');
  assert.strictEqual(r.draws.length, 1, 'drawn once, from the callback');
  // A callback for a stale frame (mid-seek, or far from the target) isn't taken: it asks again.
  const stale = await runCase({ frames: 1, duration: 9, rvfc: true, onSeek: ({ el, w, settle }) => {
    setTimeout(() => el.__rvfc(0, { mediaTime: 0.03 }), 2);              // the opening frame, still on its way
    setTimeout(() => { settle(); el.__rvfc(0, { mediaTime: 0.03 }); }, 15); // even settled, too far from 4.5
    setTimeout(() => { settle(); el.__rvfc(0, { mediaTime: 4.5 }); }, 30); // the target's frame
  } });
  assert.ok(stale.result, stale.error);
  assert.strictEqual(stale.draws.length, 1);
  assert.strictEqual(stale.draws[0].seeking, false, 'drawn from the settled frame');
  assert.ok(stale.log.filter(x => x === 'rvfc').length >= 3, 'asked again after each stale one');
  // A short clip: 1.5 s with 8 frames, the first target at 0.167 s; a frame at 0.03 is not it (review).
  const short = await runCase({ frames: 8, duration: 1.5, rvfc: true, onSeek: ({ el, w, settle, time }) => setTimeout(() => { settle();
    if(time < 0.2 && !el.__sawShort){ el.__sawShort = true; el.__rvfc(0, { mediaTime: 0.03 }); setTimeout(() => el.__rvfc(0, { mediaTime: time }), 5); } else el.__rvfc(0, { mediaTime: time }); }, 3) });
  assert.ok(short.result && short.draws.length === 8, short.error);
  assert.ok(Math.abs(short.draws[0].mt - 1.5 / 9) < 1e-9, 'frame 1 is the 0.167 s frame, not the opening one: ' + short.draws[0].mt);
  // And if the callback never comes, seeked still gets the frame after a short wait.
  const none = await runCase({ frames: 1, rvfc: true, onSeek: quick });
  assert.ok(none.result && none.draws.length === 1, none.error);
});

test('sabotage: the empty catch restored seeks after a refused play(); without the seeking check the stale timeupdate draws early', async assert => {
  const site = "        try{ await video.play(); video.pause(); }\n        catch(e){";
  if(SRC.split(site).length !== 2) throw new Error('anchor: the play() check, once');
  const swallow = SRC.replace(/        try\{ await video\.play\(\); video\.pause\(\); \}\n        catch\(e\)\{[\s\S]*?\n        \}\n/, "        try{ await video.play(); video.pause(); }catch(e){ /* best effort */ }\n");
  assert.notStrictEqual(swallow, SRC);
  const a = await runCase({ src: swallow, play: 'NotAllowedError', readyState: 1, onSeek: quick });
  assert.ok(a.seeks.length > 0, 'the old code seeks anyway');
  const noCheck = SRC.replace("              if(!video.seeking){ onSeeked(); return; }", "              onSeeked(); return;");
  assert.notStrictEqual(noCheck, SRC);
  const b = await runCase({ src: noCheck, frames: 1, onSeek: ({ el, w, settle }) => {
    setTimeout(() => el.dispatchEvent(new w.Event('timeupdate')), 2);
    setTimeout(() => { settle(); el.dispatchEvent(new w.Event('seeked')); }, 30);
  } });
  assert.strictEqual(b.draws[0].seeking, true, 'drawn mid-seek without the check');
});

run();
