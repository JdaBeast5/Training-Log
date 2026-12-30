'use strict';
// v3.979 (ENG-18): showWhatsNew (checkWhatsNew) kept only the last five unseen entries
// (unseen.slice(-5)), so a release bundle of more hid its oldest. Now every unseen entry
// goes to the sheet, newest first: the five newest show, the rest sit under "And <n> more".
// Real: checkWhatsNew, showWhatsNewConfirm, openWhatsNew, renderWhatsNewEntries, the real
// What's New sheet markup and compareVersions, in jsdom with stubbed storage.
//  1. With eight unseen entries, all eight are in the sheet (five shown, three under
//     "And 3 more"), newest first; whats-new-last-seen is written exactly as today.
//  2. With three, nothing changes: three entries and no "And more".
// Sabotage: restore slice(-5), and criterion 1 finds five.
const { readIndexSource, extractFunction, extractElementById, runJsdom, makeRunner } = require('./testHelpers.js');

const SRC = readIndexSource();
const { test, run } = makeRunner('test-whats-new-bundle.js');

async function sheet(n, src = SRC){
  const log = {}; for(let i = 1; i <= n; i++) log['4.' + (100 + i)] = {headline: 'Change ' + i, points: ['p' + i]};
  const current = '4.' + (100 + n);
  const { window } = runJsdom(`<div id="appBannerRail"></div><div id="updateBanner"></div><div id="storageBanner"></div>${extractElementById(SRC, 'whatsNewOverlay')}`, `
    window.__sets = [];
    window.storage = {get: async k => k === 'whats-new-last-seen' ? {value: '4.100'} : k === 'whats-new-pending-confirm' ? {value: 'true'} : null,
      set: async (k, v) => { window.__sets.push([k, v]); }};
    var APP_VERSION = '${current}'; var WHATS_NEW = ${JSON.stringify(log)};`,
    ['escapeHtml', 'compareVersions', 'renderWhatsNewEntries', 'openWhatsNew', 'showWhatsNewConfirm', 'checkWhatsNew'].map(f => extractFunction(src, f)));
  await window.checkWhatsNew();
  window.document.getElementById('whatsNewMoreInfoBtn').click();
  const body = window.document.getElementById('whatsNewBody');
  const versions = [...body.querySelectorAll('.whats-new-version')].map(e => e.textContent);
  const more = body.querySelector('details.whats-new-more');
  return {versions, more: more ? {summary: more.querySelector('summary').textContent, inside: [...more.querySelectorAll('.whats-new-version')].map(e => e.textContent)} : null,
    sets: JSON.parse(JSON.stringify(window.__sets))};
}

test('1: eight unseen: all eight in the sheet, five shown and three under "And 3 more", newest first', async assert => {
  const r = await sheet(8);
  assert.deepStrictEqual(r.versions, ['v4.108', 'v4.107', 'v4.106', 'v4.105', 'v4.104', 'v4.103', 'v4.102', 'v4.101']);
  assert.deepStrictEqual(r.more, {summary: 'And 3 more', inside: ['v4.103', 'v4.102', 'v4.101']});
  assert.deepStrictEqual(r.sets.filter(([k]) => k === 'whats-new-last-seen'), [['whats-new-last-seen', '4.108']], 'last-seen written as today');
});

test('2: three unseen: three entries, no "And more"', async assert => {
  const r = await sheet(3);
  assert.deepStrictEqual(r.versions, ['v4.103', 'v4.102', 'v4.101']);
  assert.strictEqual(r.more, null);
});

test('sabotage: with slice(-5) restored, eight unseen show only five', async assert => {
  const site = "  const shown = unseen.slice().reverse().map(v=> [v, WHATS_NEW[v]]);";
  if(SRC.split(site).length !== 2) throw new Error('anchor');
  const r = await sheet(8, SRC.replace(site, "  const shown = unseen.slice(-5).reverse().map(v=> [v, WHATS_NEW[v]]);"));
  assert.strictEqual(r.versions.length, 5);
});

run();
