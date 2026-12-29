'use strict';
// v3.950 (BL-195, audit O4): two lines said balance work prevents shoulder impingement:
// the Rock Climbing tip ("skipping antagonist/external-rotation work is how shoulder
// impingement shows up months later") and the Scapular Control in Pressing masterclass
// ("add rowing and rear-delt work to prevent impingement"). Impingement as a mechanical
// cause is no longer the accepted model (Lewis 2016) and no trial shows the work prevents
// it. Both now say what the work does.
// Real: TIPS_BY_PROGRAM (every program) and STRENGTH_TECHNIQUE_DETAILS (content-masterclasses.js).
//  1. No tip or strength masterclass point says antagonist, rowing, rear-delt or
//     external-rotation work prevents impingement, or that skipping it causes it.
//  2. The two lines read as written.
//  Sabotage: the old masterclass point put back is caught.
const fs = require('fs');
const path = require('path');
const { readIndexSource, extractConst, runSandbox, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const MC = fs.readFileSync(path.join(__dirname, 'content-masterclasses.js'), 'utf8');
const { test, run } = makeRunner('test-shoulder-balance-evidence.js');
const CLAIM = /prevent(?:s|ing)? impingement|how (?:shoulder )?impingement shows up/i;
const TIP = 'Climbing is pull-heavy; pushing and external-rotation work keeps the shoulder balanced and strong (sensible practice, not proven prevention).';
const POINT = 'Common mistake: Blades drifting forward as sets get hard; rowing and rear-delt work help you hold them back.';
const lines = (src, mc) => {
  const [tips] = runSandbox([extractConst(src, 'TIPS_BY_PROGRAM')], `__capture.push(Object.entries(TIPS_BY_PROGRAM).flatMap(([p, l]) => (Array.isArray(l) ? l : []).map(t => ({at: 'tips.' + p, t: t.replace(/<[^>]+>/g, '')}))));`);
  const [points] = runSandbox([extractConst(mc, 'STRENGTH_TECHNIQUE_DETAILS')], `__capture.push(Object.entries(STRENGTH_TECHNIQUE_DETAILS).flatMap(([k, v]) => ((v && v.points) || []).map(t => ({at: 'mc.' + k, t}))));`);
  return [...tips, ...points];
};

test('1: no tip or masterclass point says balance work prevents impingement', assert => {
  const all = lines(SRC, MC);
  assert.ok(all.length > 150, 'anchor: tips and points read: ' + all.length);
  assert.deepStrictEqual(all.filter(x => CLAIM.test(x.t)).map(x => x.at), []);
});

test('2: the two lines read as written', assert => {
  const all = lines(SRC, MC);
  assert.ok(all.some(x => x.at === 'tips.climbing' && x.t.endsWith(TIP)), 'the climbing tip');
  assert.ok(all.some(x => x.at === 'mc.Scapular Control in Pressing' && x.t === POINT), 'the masterclass point');
});

test('1 (sabotage): the old masterclass point put back is caught', assert => {
  assert.strictEqual(MC.split(POINT).length - 1, 1, 'anchor: one point');
  const bad = lines(SRC, MC.replace(POINT, 'Common mistake: Blades drifting forward as sets get hard; add rowing and rear-delt work to prevent impingement.')).filter(x => CLAIM.test(x.t));
  assert.deepStrictEqual(bad.map(x => x.at), ['mc.Scapular Control in Pressing']);
});

run();
