'use strict';
// Dev tooling for planning/design-vision.md §11 and UX-112 (not loaded by the app). Renders three ways to make the
// rest band on Today's cover read as time running out, on the REAL v3.794 app: the served index.html is unchanged;
// each option is CSS in the cover's own tokens plus a small DOM move applied in the page after boot. The fill's
// length always comes from the app's real state: option A moves the real #coverDrain (which the real syncCoverRest
// keeps writing), and B and C read the real restRemainingSeconds() and restTimerTotal.
//
// The rest is the visual harness's tday-rest state: resting after Bench set 2, 2:30 left of 4:00 (the clock frozen).
//
// Run from the repo root: node tools/design/rest-band/render.js
// Output: tools/design/rest-band/renders/*.png and contact-sheet.png (deviceScaleFactor 2).
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const D = __dirname, ROOT = path.resolve(D, '..', '..', '..'), OUT = path.join(D, 'renders');
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z'); // the harness's Monday 2 November 2026, 18:10 New York
const TODAY = '2026-11-02';
const NS = 'trainingLog_usr1:';
const PHONE = {width: 402, height: 874};
// The iPhone Duo's open screen, as tools/visual/harness.js (TOOL-03) shoots it.
const DUO = {width: 951, height: 669, insets: {top: 0, right: 84, bottom: 34, left: 0}};

// ---- The options (CSS in the cover's tokens; installed in the page) -------------------------------------------------
// Shared: the fill is the numeral's own ink (--on-rest: white on the deep field, the text ink on Quiet's card), the
// empty track the same ink at low strength, so the bar reads as "the whole rest" with the time left lit. Not the day's
// bright ink, as the v3.597 band: bright on deep is 1.03:1 against a light track on blue (2.1:1 on the bare field),
// so its edge is a hue change only. White on the 22% track holds 4.4:1 (yellow) to 6.9:1 (red).
const SHARED_CSS = `
  .cover{--rest-track:color-mix(in srgb, var(--on-rest) 22%, transparent); --rest-fill:var(--on-rest);}
  body.cover-quiet .cover{--rest-track:color-mix(in srgb, var(--on-rest) 12%, transparent);}
  .cover-drain{display:none;}
`;
const OPTION_CSS = {
  // A: the track under the numeral. A 12px rounded track the width of the text column, directly under
  // "2:30 of 4:00". The real #coverDrain moves inside it; nothing else changes.
  A: `
    .rb-track{position:relative; height:12px; margin-top:14px; border-radius:6px; background:var(--rest-track); overflow:hidden;}
    .rb-track .cover-drain{display:block; position:absolute; inset:0; height:auto; background:var(--rest-fill);}
    .cover:not(.is-resting) .rb-track{display:none;}
  `,
  // A in the day's bright ink (the v3.597 band's colour), shot once to show why the fill is the numeral's ink.
  Aspot: null,
  // B: the fuse. A full-bleed 40px band between the lift and the rest, edge to edge like the cover, its fill draining
  // to the left with the time left riding its end ("2:30 left"); when the fill is too short for the label, the label
  // steps outside it onto the track.
  B: `
    .rb-fuse{position:relative; height:40px; margin:14px calc(var(--gutter-r) * -1) 6px calc(var(--gutter-l) * -1); background:var(--rest-track);}
    .today-session-pane > .cover .rb-fuse{margin-left:-18px; margin-right:-18px;}
    .rb-fuse .rb-fill{position:absolute; inset:0 auto 0 0; width:calc(var(--left) * 100%); background:var(--rest-fill);}
    .rb-fuse .rb-at{position:absolute; top:0; bottom:0; display:flex; align-items:center; left:calc(var(--left) * 100%); transform:translateX(-100%); padding:0 12px; font:700 15px/1 var(--font-sans); font-variant-numeric:tabular-nums; color:var(--rest-field); white-space:nowrap;}
    .rb-fuse.is-short .rb-at{transform:none; color:var(--on-rest);}
  `,
  // C: the ticks. One segment per 30 s of the rest (8 for 4:00; a minute each past 10 minutes), under the numeral:
  // full ones lit, spent ones empty, the current one part-filled. +30 s visibly adds a segment.
  C: `
    .rb-ticks{display:flex; gap:5px; margin-top:14px; height:14px;}
    .rb-ticks i{flex:1; position:relative; border-radius:3px; background:var(--rest-track); overflow:hidden;}
    .rb-ticks i b{position:absolute; inset:0; background:var(--rest-fill); transform-origin:left center;}
  `,
};

OPTION_CSS.Aspot = OPTION_CSS.A + '.cover{--rest-fill:var(--spot);}';

// Runs in the page: applies option `opt` ('before' leaves the app as shipped).
function install({opt, css}){
  if(opt === 'before') return;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  const card = document.getElementById('upNext');
  const time = card.querySelector('.cover-rest-time');
  const left = restRemainingSeconds(), total = Math.max(1, restTimerTotal || left), frac = Math.max(0, Math.min(1, left / total));
  if(opt === 'A' || opt === 'Aspot'){
    const track = document.createElement('div'); track.className = 'rb-track'; track.setAttribute('aria-hidden', 'true');
    track.appendChild(document.getElementById('coverDrain'));
    time.after(track);
    syncCoverRest(); // the real writer sets the moved band's scaleX
  } else if(opt === 'B'){
    const fuse = document.createElement('div'); fuse.className = 'rb-fuse'; fuse.setAttribute('aria-hidden', 'true');
    fuse.style.setProperty('--left', frac.toFixed(4));
    fuse.innerHTML = `<div class="rb-fill"></div><span class="rb-at">${formatTimer(left)} left</span>`;
    card.querySelector('.cover-rest-label').before(fuse);
    const at = fuse.querySelector('.rb-at');
    if(at.getBoundingClientRect().width > fuse.getBoundingClientRect().width * frac) fuse.classList.add('is-short');
  } else if(opt === 'C'){
    const step = total > 600 ? 60 : 30, n = Math.ceil(total / step);
    const ticks = document.createElement('div'); ticks.className = 'rb-ticks'; ticks.setAttribute('aria-hidden', 'true');
    for(let i = 0; i < n; i++){
      const f = Math.max(0, Math.min(1, (left - i * step) / step));
      ticks.insertAdjacentHTML('beforeend', `<i><b style="transform:scaleX(${f.toFixed(4)})"></b></i>`);
    }
    time.after(ticks);
  }
}

// ---- Seeds, serving and booting (the harness's fixture and rest state) -----------------------------------------------
function seedOf(appVersion, {quiet} = {}){
  const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
  const seed = {};
  for(const [k, v] of Object.entries(fixture)) seed[k] = v === '__APP_VERSION__' ? appVersion : v;
  seed[NS + 'active-view'] = 'today';
  seed[NS + 'weekly-recap-seen'] = TODAY;
  seed[NS + 'week-streak-last-celebrated'] = '8';
  seed[NS + 'rest-timer-state'] = JSON.stringify({endsAt: FROZEN_NOW + 150 * 1000, total: 240});
  if(quiet) seed[NS + 'cover-style'] = 'quiet';
  return seed;
}
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, buf) => {
      if(err){ res.writeHead(404); return res.end(); }
      const t = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.svg': 'image/svg+xml'}[path.extname(file)] || 'application/octet-stream';
      res.writeHead(200, {'content-type': t, 'cache-control': 'no-store'}); res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
function initScript({seed}){
  try{
    if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); for(const k of Object.keys(seed)) localStorage.setItem(k, seed[k]); sessionStorage.setItem('__seeded', '1'); }
    sessionStorage.setItem('launch-played', '1');
  }catch(e){}
  let t = 0x5eed;
  Math.random = function(){ t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
async function settle(page){
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(res => { let tm; const done = () => { o.disconnect(); res(); }; const o = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(done, 400); }); o.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true}); tm = setTimeout(done, 400); setTimeout(done, 8000); }));
  await page.evaluate(() => { for(const a of document.getAnimations()){ try{ const t = a.effect.getComputedTiming(); if(t.endTime === Infinity){ a.pause(); a.currentTime = 0; } else a.finish(); }catch(e){} } });
}
async function boot(browser, origin, seed, {theme = 'dark', duo = false} = {}){
  const ctx = await browser.newContext({viewport: duo ? {width: DUO.width, height: DUO.height} : PHONE, deviceScaleFactor: 2, colorScheme: theme, timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block', hasTouch: true});
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return (u.origin === origin || u.protocol === 'data:' || u.protocol === 'blob:') ? r.continue() : r.abort('blockedbyclient'); });
  await ctx.addInitScript(initScript, {seed});
  const page = await ctx.newPage();
  if(duo){
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {insets: DUO.insets});
    await cdp.send('Emulation.setScrollbarsHidden', {hidden: true});
  }
  await page.clock.setFixedTime(FROZEN_NOW);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.goto(origin + '/index.html', {waitUntil: 'load'});
  await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
  await page.waitForSelector('#restTimer.active', {state: 'attached', timeout: 10000});
  await settle(page);
  return {ctx, page, errors};
}
// The day with ink `ink`, picked the way a person picks it (the day sheet), as the harness's pickDay does.
async function pickInk(page, ink){
  if(await page.evaluate(i => document.body.classList.contains('day-' + i), ink)) return;
  const n = await page.evaluate(i => Object.keys(programs[activeProgram].days).findIndex(k => dayInk(k, activeProgram) === i), ink);
  if(n < 0) throw new Error('no ' + ink + ' day in the fixture program');
  await page.click('#upNextDayBtn');
  await page.waitForSelector('#daySheet.active', {timeout: 10000});
  await page.click(`#daySheet #tabs .tab:nth-child(${n + 1})`);
  await settle(page);
  if(await page.$('#daySheet.active')) await page.click('#daySheetClose');
  await settle(page);
  if(!await page.evaluate(i => document.body.classList.contains('day-' + i), ink)) throw new Error('the day sheet did not land on ' + ink);
}

async function shoot(browser, origin, appVersion, {file, opt, ink, theme = 'dark', quiet = false, duo = false}){
  const s = await boot(browser, origin, seedOf(appVersion, {quiet}), {theme, duo});
  await pickInk(s.page, ink);
  const resting = await s.page.evaluate(() => document.getElementById('upNext').classList.contains('is-resting'));
  if(!resting) throw new Error(file + ': the cover is not resting');
  await s.page.evaluate(install, {opt, css: opt === 'before' ? '' : SHARED_CSS + OPTION_CSS[opt]});
  await settle(s.page);
  await s.page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('.split-primary, .split-secondary').forEach(p => { p.scrollTop = 0; }); });
  // Geometry of the band, for the proposal's numbers.
  const g = await s.page.evaluate(() => {
    const el = document.querySelector('.rb-track, .rb-fuse, .rb-ticks') || document.getElementById('coverDrain');
    const r = el.getBoundingClientRect(), n = document.querySelector('.cover-rest-time').getBoundingClientRect();
    return {band: [Math.round(r.top), Math.round(r.height), Math.round(r.width)], numeral: [Math.round(n.top), Math.round(n.bottom)], text: document.getElementById('coverRestTime').textContent + ' ' + document.getElementById('coverRestOf').textContent};
  });
  await s.page.screenshot({path: path.join(OUT, file), animations: 'disabled', caret: 'hide'});
  console.log(`renders/${file}  band top/h/w ${g.band.join('/')}  numeral ${g.numeral.join('-')}  "${g.text}"`, s.errors.length ? s.errors : '');
  await s.ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const appVersion = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars']});
  const shots = [];
  try{
    for(const ink of ['red', 'blue']){
      for(const opt of ['before', 'A', 'B', 'C']){
        for(const theme of ['dark', 'light']){
          const file = `${opt}-${ink}-${theme}.png`;
          await shoot(browser, origin, appVersion, {file, opt, ink, theme}); shots.push(file);
        }
      }
    }
    await shoot(browser, origin, appVersion, {file: 'Aspot-blue-dark.png', opt: 'Aspot', ink: 'blue'});
    // The recommended option (A) on Quiet and unfolded.
    for(const theme of ['dark', 'light']){
      await shoot(browser, origin, appVersion, {file: `A-quiet-red-${theme}.png`, opt: 'A', ink: 'red', theme, quiet: true});
      await shoot(browser, origin, appVersion, {file: `A-duo-red-${theme}.png`, opt: 'A', ink: 'red', theme, duo: true});
    }
  } finally {
    await browser.close(); server.close();
  }

  // ---- Contact sheet ----
  const fig = (f, label, cls = 't') => `<figure class="${cls}"><img src="${f}"><figcaption>${label}</figcaption></figure>`;
  const row = (ink, theme) => ['before', 'A', 'B', 'C'].map(o => fig(`${o}-${ink}-${theme}.png`, `<b>${o === 'before' ? 'v3.794 today' : 'Option ' + o}</b>${ink}, ${theme}`)).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0; padding:36px; background:#1E1E21; color:#F2F2F0; font:500 15px system-ui, sans-serif; width:1520px;}
    h1{font:800 32px system-ui; margin:0 0 6px} h2{font:700 20px system-ui; margin:30px 0 12px}
    p{margin:0 0 6px; color:#B4B4B0; max-width:1400px; line-height:1.45}
    .row{display:flex; gap:22px; flex-wrap:wrap; align-items:flex-start}
    figure{margin:0} figcaption{margin-top:8px; color:#D8D8D4} figcaption b{color:#fff; display:block; font-size:16px}
    .t img{width:340px; display:block; border-radius:10px; border:1px solid #3A3A3E}
    .w img{width:700px; display:block; border-radius:10px; border:1px solid #3A3A3E}</style>
    <h1>The rest band, made to read as time running out</h1>
    <p>Today resting after Bench set 2, 2:30 left of 4:00, on the real v3.${appVersion.split('.')[1]} app (tools/design/rest-band/render.js). A: a track under the numeral (the real #coverDrain moved into it). B: a full-bleed fuse with the time left riding its end. C: one tick per 30 s.</p>
    <h2>Red, dark</h2><div class="row">${row('red', 'dark')}</div>
    <h2>Blue, dark</h2><div class="row">${row('blue', 'dark')}</div>
    <h2>Red and blue, light</h2><div class="row">${row('red', 'light')}</div><div class="row" style="margin-top:22px">${row('blue', 'light')}</div>
    <h2>Recommended (A): Quiet, the Duo unfolded, and A in the day's bright ink (rejected)</h2><div class="row">
      ${fig('Aspot-blue-dark.png', '<b>A in bright blue (not proposed)</b>Bright blue against the track: 1.03:1, a hue edge only')}${fig('A-quiet-red-dark.png', '<b>A, Quiet</b>red, dark')}${fig('A-quiet-red-light.png', '<b>A, Quiet</b>red, light')}</div>
    <div class="row" style="margin-top:22px">${fig('A-duo-red-dark.png', '<b>A, unfolded (Duo 951 × 669)</b>red, dark', 'w')}${fig('A-duo-red-light.png', '<b>A, unfolded</b>red, light', 'w')}</div>`;
  const sheet = path.join(OUT, 'contact-sheet.html');
  fs.writeFileSync(sheet, html);
  const b2 = await chromium.launch();
  const p = await b2.newPage({viewport: {width: 1592, height: 800}, deviceScaleFactor: 1});
  await p.goto('file://' + sheet); await p.waitForLoadState('load');
  await p.screenshot({path: path.join(OUT, 'contact-sheet.png'), fullPage: true});
  await b2.close(); fs.unlinkSync(sheet);
  console.log('renders/contact-sheet.png');
})().catch(e => { console.error(e); process.exit(1); });
