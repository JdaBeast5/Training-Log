// Renders the baseline bib (the app's real drawStoryCard) and four alternative
// styles at 1080x1920 (and the pick at the app's 1080x1080 square), with the
// owner's exported card's data. node render-cards.js <worktree> <outdir>
const fs = require('fs'), path = require('path');
const { boot } = require('./boot.js');
const [WT, OUT] = process.argv.slice(2);
const BIB = { number: 9, milestone: 0, program: 'Powerbuilding', week: 1, weeks: 5, dateLabel: 'Tue, Dec 8', sets: 23, lifts: 7, minutes: 12,
  lead: { name: 'Squat', reps: ['5'], weightLabel: '205 lb', unit: 'lb', note: 'Every set reached the top of the range: up a step.', stepUp: null, plates: [45, 35] } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { page, browser, server } = await boot(WT);
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'share-styles.js'), 'utf8') });
  const shots = await page.evaluate(async (BIB) => {
    // The proposed fix: the display face pinned at the app's 68% through a FontFace of its own.
    const f = new FontFace('Archivo Display', 'url(fonts/archivo-latin-wdth-wght-v1.woff2)', { weight: '100 900', stretch: '68%' });
    await f.load(); document.fonts.add(f);
    await Promise.all(['800 100px Archivo', '600 30px Geist', '500 30px "Geist Mono"'].map(s => document.fonts.load(s)));
    const days = programs[activeProgram].days, dayOf = ink => Object.keys(days).find(k => dayInk(k, activeProgram) === ink);
    const out = {};
    const draw = (name, W, H, fn) => { const c = document.createElement('canvas'); c.width = W; c.height = H; fn(c.getContext('2d'), W, H); out[name] = c.toDataURL('image/png'); };
    const card = ink => ({ kind: 'session', dayId: dayOf(ink), ink, bib: JSON.parse(JSON.stringify(BIB)) });
    // Baselines: the real bib as Chromium draws it today (condensed = 75%), as the owner's iPhone drew it
    // (the stretch keyword dropped: Archivo at 100%), and with the fix (68%).
    const real = drawBibCard;
    draw('0-bib-today-chromium', 1080, 1920, (ctx, W, H) => drawStoryCard(ctx, card('red'), W, H));
    window.drawBibCard = (0, eval)('(' + real.toString().replace(/800 condensed \$\{px\}px Archivo/g, '800 ${px}px Archivo') + ')');
    draw('0-bib-as-iphone', 1080, 1920, (ctx, W, H) => drawStoryCard(ctx, card('red'), W, H));
    window.drawBibCard = (0, eval)('(' + real.toString().replace(/800 condensed \$\{px\}px Archivo/g, '800 ${px}px "Archivo Display", Archivo') + ')');
    draw('0-bib-fixed-font', 1080, 1920, (ctx, W, H) => drawStoryCard(ctx, card('red'), W, H));
    window.drawBibCard = real;
    const S = window.__shareStyles;
    draw('A-poster-red', 1080, 1920, (ctx, W, H) => S.poster(ctx, card('red'), W, H));
    draw('A-poster-yellow', 1080, 1920, (ctx, W, H) => S.poster(ctx, card('yellow'), W, H));
    draw('A-poster-red-square', 1080, 1080, (ctx, W, H) => S.poster(ctx, card('red'), W, H));
    draw('B-plates-dark', 1080, 1920, (ctx, W, H) => S.plates(ctx, card('red'), W, H, 'dark'));
    draw('B-plates-light', 1080, 1920, (ctx, W, H) => S.plates(ctx, card('red'), W, H, 'light'));
    draw('C-ladder-dark', 1080, 1920, (ctx, W, H) => S.ladder(ctx, card('red'), W, H, 'dark'));
    draw('C-ladder-light', 1080, 1920, (ctx, W, H) => S.ladder(ctx, card('red'), W, H, 'light'));
    const many = card('red'); many.bib.number = 147;
    draw('C-ladder-dark-no147', 1080, 1920, (ctx, W, H) => S.ladder(ctx, many, W, H, 'dark'));
    draw('D-logbook-red', 1080, 1920, (ctx, W, H) => S.logbook(ctx, card('red'), W, H));
    return out;
  }, BIB);
  for(const [n, url] of Object.entries(shots)) fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  // Contact sheet: each card at 360 wide, plus a 108x192 story-tray thumbnail beside it.
  const names = Object.keys(shots).filter(n => !/square/.test(n));
  const html = `<style>body{margin:0;background:#141416;color:#eee;font:600 15px Geist,system-ui;padding:20px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}figure{margin:0}img.f{width:300px;display:block;border-radius:6px}img.t{width:72px;border-radius:36px;height:72px;object-fit:cover;object-position:50% 40%;vertical-align:middle;margin-right:8px}img.p{width:108px;vertical-align:middle;border-radius:4px}figcaption{margin:6px 0}</style>
  <h2>Platestep share-card styles (planning render, real fonts, owner's card data)</h2><div class=g>${names.map(n => `<figure><figcaption>${n}</figcaption><img class=f src="${n}.png"><div style="margin-top:8px"><img class=t src="${n}.png"><img class=p src="${n}.png"> <span style="opacity:.6">tray / 10%</span></div></figure>`).join('')}</div>`;
  fs.writeFileSync(path.join(OUT, '_sheet.html'), html);
  await page.goto('file://' + path.join(OUT, '_sheet.html')).catch(() => {});
  const p2 = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await p2.goto('file://' + path.join(OUT, '_sheet.html')); await p2.waitForTimeout(600);
  await p2.screenshot({ path: path.join(OUT, 'contact-sheet.png'), fullPage: true });
  fs.unlinkSync(path.join(OUT, '_sheet.html'));
  await browser.close(); server.close();
  console.log('wrote', Object.keys(shots).length, 'cards');
})().catch(e => { console.error(e); process.exit(1); });
