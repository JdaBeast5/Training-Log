'use strict';
// Dev tooling (not loaded by the app). Renders the open-screen proposal in planning/design-vision.md §10:
// 951×669 at DPR 1, the Duo's open screen as inferred from the owner's v3.701 screenshots (§10.1).
// renders/now-today-v3.701.png is the live app at that geometry (Chromium, 84 pt right and 34 pt bottom insets
// emulated with Emulation.setSafeAreaInsetsOverride, harness fixture), kept for the side-by-side.
// Run: node tools/design/foldable/render.js
const path = require('path');
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const D = __dirname;
(async () => {
  const b = await chromium.launch();
  const shot = async (url, out, scheme, size, dpr) => {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: dpr, colorScheme: scheme });
    const p = await ctx.newPage();
    await p.goto(url); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(D, out) }); console.log(out); await ctx.close();
  };
  const W = { width: 951, height: 669 };
  for (const f of ['today', 'food', 'coach'])
    await shot('file://' + path.join(D, 'open-screen.html') + '?f=' + f, `renders/${f}-dark.png`, 'dark', W, 1);
  await shot('file://' + path.join(D, 'open-screen.html') + '?f=today', 'renders/today-light.png', 'light', W, 1);
  // Contact sheet: now versus proposed, at 1×.
  const cell = (src, cap) => `<figure><img src="${src}"><figcaption>${cap}</figcaption></figure>`;
  const html = `<style>body{margin:0;background:#1b1b1d;font:600 15px system-ui;color:#ddd;display:grid;grid-template-columns:951px 951px;gap:24px;padding:24px}
    figure{margin:0}img{width:951px;height:669px;display:block;border-radius:10px}figcaption{padding:8px 2px 0}</style>` +
    cell('renders/now-today-v3.701.png', 'Now (v3.701): Log set is below the pane (y 641–711 of 669); the bar overhangs the left pane by 33 pt; the gutter sits 33 pt left of the crease; the toast spans the fold') +
    cell('renders/today-dark.png', 'Proposed: rail balancing the status column, panes symmetric on the crease, Log set on screen, header actions in the rail') +
    cell('renders/food-dark.png', 'Proposed Food: the day on the left page, adding on the right page') +
    cell('renders/coach-dark.png', 'Proposed Coach: the composer docked at the left pane\'s foot; form check on the right');
  const ctx = await b.newContext({ viewport: { width: 1950, height: 1500 }, deviceScaleFactor: 1 });
  const tmp = path.join(D, '.sheet.html'); require('fs').writeFileSync(tmp, html);
  const p = await ctx.newPage(); await p.goto('file://' + tmp); require('fs').unlinkSync(tmp);
  await p.screenshot({ path: path.join(D, 'renders/contact-sheet.png'), fullPage: true }); console.log('renders/contact-sheet.png');
  await b.close();
})();
