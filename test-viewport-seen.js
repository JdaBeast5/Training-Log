'use strict';
// v3.938 (UX-143, owner's Go 2026-12-26): Diagnostics' Screen row shows "viewport seen",
// the last 5 viewport readings (time, orientation, innerHeight, 100lvh, 100svh,
// scroll-locked, after launch or a rotate), kept in their own localStorage key outside
// window.storage, so a backup never carries them.
// jsdom, the real readViewportSeen / recordViewportSeen / describeViewportSeen from
// index.html, with readViewportHeights stubbed at its boundary:
//  1. Seven readings keep the last five, oldest first, with the stubbed values.
//  2. The description names each one; with none it says so; a broken note reads as none.
//  3. The key is outside window.storage's namespace (the backup lists only that).
//  4. checkScreen shows the note; the watcher records after launch, a rotate, a height
//     change (not while typing) and a sheet's lock or unlock. Sabotage: a copy that doesn't trim keeps seven.
const { JSDOM } = require('jsdom');
const { makeRunner, readIndexSource, extractFunction, extractConst } = require('./testHelpers.js');
const { test, run } = makeRunner('test-viewport-seen.js');
const SRC = readIndexSource();

function load(src = SRC){
  const dom = new JSDOM('<!DOCTYPE html><body></body>', { url: 'https://example.test/', runScripts: 'outside-only' });
  const w = dom.window;
  w.eval(`
    var __h = {inner: 869, lvh: 951, svh: 869, dvh: 869, vv: 869, fold: 475.5, mode: 'standalone', screenHalf: 475.5};
    function readViewportHeights(){ return Object.assign({}, __h); }
    ${extractConst(src, 'VIEWPORT_SEEN_KEY').replace(/^const /, 'var ')}
    ${extractConst(src, 'VIEWPORT_SEEN_MAX').replace(/^const /, 'var ')}
    ${extractFunction(src, 'readViewportSeen')}
    ${extractFunction(src, 'recordViewportSeen')}
    ${extractFunction(src, 'describeViewportSeen')}
  `);
  return w;
}

test('1: seven readings keep the last five, oldest first, with the stubbed values', assert => {
  const w = load();
  for(let i = 0; i < 7; i++){ w.eval(`__h.inner = ${860 + i}; document.body.classList.toggle('scroll-locked', ${i % 2 === 1});`); w.recordViewportSeen(i === 0 ? 'launch' : 'rotate'); }
  const list = JSON.parse(w.localStorage.getItem(w.eval('VIEWPORT_SEEN_KEY')));
  assert.strictEqual(list.length, 5, 'five kept');
  assert.deepStrictEqual(list.map(e => e.inner), [862, 863, 864, 865, 866], 'the last five, oldest first');
  assert.deepStrictEqual([list[4].lvh, list[4].svh, list[4].locked, list[4].cause], [951, 869, false, 'rotate'], 'the stubbed heights, the lock and the cause');
  assert.strictEqual(list[3].locked, true, 'a reading under the lock says so');
  assert.ok(/^\d\d:\d\d:\d\d$/.test(list[0].at) && typeof list[0].orientation === 'string', 'a time and an orientation');
});

test('2: the description names each reading; none yet; a broken note reads as none', assert => {
  const w = load();
  assert.strictEqual(w.describeViewportSeen(w.readViewportSeen()), 'viewport seen: none yet');
  w.eval("document.body.classList.add('scroll-locked')");
  w.recordViewportSeen('launch');
  const d = w.describeViewportSeen(w.readViewportSeen());
  assert.ok(/viewport seen: \d\d:\d\d:\d\d \S+ 869\/951\/869 locked after launch \(innerHeight\/100lvh\/100svh\)$/.test(d), d);
  w.localStorage.setItem(w.eval('VIEWPORT_SEEN_KEY'), '{not json');
  assert.deepStrictEqual(Array.from(w.readViewportSeen()), [], 'broken JSON: none');
  w.localStorage.setItem(w.eval('VIEWPORT_SEEN_KEY'), '[null, 3, {"at":"10:00:00","orientation":"portrait","inner":869,"lvh":951,"svh":869,"locked":false,"cause":"launch"}]');
  assert.strictEqual(w.readViewportSeen().length, 1, 'entries that are not objects are dropped');
  assert.ok(/10:00:00 portrait 869\/951\/869 after launch/.test(w.describeViewportSeen(w.readViewportSeen())), 'and the rest still describe');
});

test('3: the key is outside window.storage\'s namespace, so a backup never lists it', assert => {
  const key = load().eval('VIEWPORT_SEEN_KEY');
  assert.ok(!/^trainingLog_/.test(key) && key === 'diag:viewport-seen', key);
  // window.storage keeps each user's keys under "trainingLog_<user>:"; the export lists window.storage only.
  assert.ok(/trainingLog_/.test(SRC) && SRC.includes("const res = await window.storage.list('');"), 'anchor: the export lists window.storage');
});

test('4: checkScreen shows the note (guarded); the watcher records after launch, a rotate, a height change and the lock', assert => {
  const body = extractFunction(SRC, 'checkScreen');
  assert.ok(body.includes("if(typeof describeViewportSeen === 'function' && typeof readViewportSeen === 'function') parts.push(describeViewportSeen(readViewportSeen()));"), 'the Screen row appends it');
  for(const cause of ["later('launch', 600)", "later('rotate', 400)", "later('resize', 400)", "later(now ? 'lock' : 'unlock', 300)"]) assert.ok(SRC.includes(cause), 'recorded: ' + cause);
});

test('1 (sabotage): a copy that doesn\'t trim keeps all seven', assert => {
  const site = '.concat([entry]).slice(-VIEWPORT_SEEN_MAX);';
  assert.strictEqual(SRC.split(site).length - 1, 1, 'anchor: one trim');
  const w = load(SRC.replace(site, '.concat([entry]);'));
  for(let i = 0; i < 7; i++) w.recordViewportSeen('rotate');
  assert.strictEqual(JSON.parse(w.localStorage.getItem(w.eval('VIEWPORT_SEEN_KEY'))).length, 7, 'seven kept');
});

run();
