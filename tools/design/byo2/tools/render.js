'use strict';
// Renders the prototype frames inside the real app (origin/Branch-1 worktree):
// boots the harness lifter, opens the real #routineBuilder, swaps in the frame.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const { F } = require('./frames');
const WT = path.resolve(__dirname, '../wt'), OUT = path.join(__dirname, 'renders');
fs.mkdirSync(OUT, { recursive: true });
const CSS = fs.readFileSync(path.join(__dirname, 'proto.css'), 'utf8');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.ttf':'font/ttf' };
const fixture = JSON.parse(fs.readFileSync(path.join(WT, 'tools/visual/fixture.json'), 'utf8'));
const ver = fs.readFileSync(path.join(WT, 'index.html'), 'utf8').match(/const APP_VERSION = '([^']+)'/)[1];
const seed = {}; for (const [k, v] of Object.entries(fixture)) seed[k] = v === '__APP_VERSION__' ? ver : v;
seed['trainingLog_usr1:active-view'] = 'today'; seed['trainingLog_usr1:weekly-recap-seen'] = '2026-11-02';
seed['trainingLog_usr1:week-streak-last-celebrated'] = '8';
const server = http.createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(WT, path.normalize(p)), (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(b); }); });

async function shot(browser, origin, name, theme, size, build){
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, colorScheme: theme, timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block', hasTouch: true });
  await ctx.route('**/*', r => new URL(r.request().url()).origin === origin || r.request().url().startsWith('data:') ? r.continue() : r.abort());
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('__s')) { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); sessionStorage.setItem('__s', '1'); } sessionStorage.setItem('launch-played', '1'); }, seed);
  const page = await ctx.newPage();
  if (size.duo) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, right: 84, bottom: 34, left: 0 } }); }
  await page.clock.setFixedTime(Date.parse('2026-11-02T23:10:00Z'));
  await page.goto(origin + '/index.html');
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, { timeout: 30000 });
  await page.evaluate(async () => { await openRoutineBuilder('settings'); });
  await page.addStyleTag({ content: CSS });
  await page.evaluate(build);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250);
  await page.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }));
  const dest = path.join(OUT, `${name}-${theme}.png`);
  await page.screenshot({ path: dest }); await ctx.close(); console.log(dest);
}
function single(f){
  return new Function(`const f = ${JSON.stringify(f)};
    const rb = document.getElementById('routineBuilder');
    document.getElementById('rbBarTitle').textContent = f.title;
    document.getElementById('rbBody').innerHTML = f.body;
    const foot = document.getElementById('rbFoot'); foot.innerHTML = f.foot; if(f.footClass) foot.classList.add(f.footClass); if(!f.foot) foot.style.display='none';
    if(f.sheet){ const fr = rb.querySelector('.rb-frame'); fr.insertAdjacentHTML('beforeend', '<div class="scrim"></div><div class="sheet" role="dialog" aria-label="Copy">' + f.sheet + '</div>'); }`);
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--hide-scrollbars'] });
  const only = process.argv.slice(2);
  const frames = [['1-week', F.week()], ['2-day', F.day()], ['3-import', F.importEntry()], ['4-review', F.review()], ['5-edit', F.edit()]];
  for (const [n, f] of frames) if (!only.length || only.includes(n)) for (const t of ['dark', 'light']) await shot(browser, origin, n, t, { width: 402, height: 874 }, single(f));
  if (!only.length || only.includes('duo')) {
    const wk = F.week(), dy = F.day();
    const bar = (t, back) => `<div class="rb-bar"><button type="button" class="rb-back"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 5.5 8.5 12 15 18.5"/></svg>${back}</button><div class="rb-bar-title">${t}</div><span></span></div>`;
    const build = new Function(`document.getElementById('routineBuilder').hidden = true;
      document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(`<div class="duo"><div class="pane">${bar('Your week', 'Back')}<div class="rb-body">${wk.body}</div><div class="rb-foot">${wk.foot}</div></div><div class="crease"></div><div class="pane">${bar('Monday', '')}<div class="rb-body">${dy.body}</div></div><div></div></div>`)});`);
    for (const t of ['dark', 'light']) await shot(browser, origin, '6-duo', t, { width: 951, height: 669, duo: true }, build);
  }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
