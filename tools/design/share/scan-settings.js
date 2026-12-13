// Planning-only: open Settings in the real app (harness fixture, frozen clock),
// expand every card, find every blue computed colour, screenshot before/after.
// usage: node scan-settings.js <worktree> <outdir> [afterCssFile]
const path = require('path'), fs = require('fs'), http = require('http');
const WT = process.argv[2], OUT = process.argv[3], AFTER = process.argv[4];
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const fixture = JSON.parse(fs.readFileSync(path.join(WT, 'tools/visual/fixture.json'), 'utf8'));
const src = fs.readFileSync(path.join(WT, 'index.html'), 'utf8');
const appVersion = src.match(/const APP_VERSION = '([^']+)'/)[1];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
function serve(){ return new Promise(r => { const s = http.createServer((q, res) => { const p = path.join(WT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, b) => { if(e){ res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => r(s)); }); }
function seed(){ const s = {}; for(const [k, v] of Object.entries(fixture)) s[k] = v === '__APP_VERSION__' ? appVersion : v; const ns = 'trainingLog_usr1:'; s[ns + 'active-view'] = 'today'; s[ns + 'weekly-recap-seen'] = '2026-11-02'; s[ns + 'week-streak-last-celebrated'] = '8'; return s; }
function init({ seed }){ try{ if(!sessionStorage.getItem('__s')){ localStorage.clear(); for(const k of Object.keys(seed)) localStorage.setItem(k, seed[k]); sessionStorage.setItem('__s', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }

function scanInPage(){
  const parse = s => { if(!s) return null; let m = s.match(/rgba?\(([\d.]+),?\s*([\d.]+),?\s*([\d.]+)(?:[,\s/]+([\d.]+%?))?\)/); if(m){ let a = m[4] == null ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]); return [+m[1], +m[2], +m[3], a]; }
    m = s.match(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/); if(m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]]; return null; };
  const hue = (r, g, b) => { [r, g, b] = [r, g, b].map(x => x / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if(d < 0.08) return null; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const blueIn = s => { const all = (s || '').match(/(rgba?\([^)]*\)|color\(srgb[^)]*\))/g) || []; for(const c of all){ const p = parse(c); if(p && p[3] > 0.04){ const h = hue(p[0], p[1], p[2]); if(h != null && h >= 190 && h <= 260) return c; } } return null; };
  const props = ['color', 'background-color', 'background-image', 'border-top-color', 'border-bottom-color', 'border-left-color', 'outline-color', 'box-shadow', 'fill', 'stroke', 'accent-color', 'text-decoration-color', 'caret-color'];
  const name = el => { let s = el.tagName.toLowerCase(); if(el.id) s += '#' + el.id; if(el.classList.length) s += '.' + [...el.classList].join('.'); return s; };
  const rulesFor = (el, pseudo, prop) => { const out = []; const walk = list => { for(const r of list){ if(r.cssRules && !r.style){ walk(r.cssRules); continue; } if(!r.style || !r.selectorText) continue; let ok = false; for(const sel of r.selectorText.split(',')){ try{ const base = pseudo ? sel.replace(/::?(before|after)\b/g, '') : sel; if((!pseudo || /::?(before|after)/.test(sel)) && el.matches(base)) ok = true; }catch(e){} } if(!ok) continue; const short = prop.replace(/-(top|bottom|left)-color/, ''); for(let i = 0; i < r.style.length; i++){ const p = r.style[i]; if(p === prop || p.startsWith(short) || (prop === 'background-color' && p.startsWith('background'))) out.push(r.selectorText + ' { ' + p + ': ' + r.style.getPropertyValue(p).trim() + ' }'); } } }; for(const sh of document.styleSheets){ try{ walk(sh.cssRules); }catch(e){} } return out.slice(-2); };
  const roots = [document.getElementById('settingsOverlay')];
  const hits = [];
  for(const root of roots) for(const el of [root, ...root.querySelectorAll('*')]){
    for(const pseudo of [null, '::before', '::after']){
      const cs = getComputedStyle(el, pseudo);
      if(pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
      for(const p of props){
        let v = cs.getPropertyValue(p);
        if(p.startsWith('border') && parseFloat(cs.getPropertyValue(p.replace('color', 'width'))) === 0) continue;
        if(p === 'outline-color' && cs.outlineStyle === 'none') continue;
        if(p === 'caret-color' || p === 'text-decoration-color') continue; // inherit currentColor; reported via color
        if((p === 'fill' || p === 'stroke') && !(el instanceof SVGElement)) continue;
        const b = blueIn(v);
        if(!b) continue;
        const vis = el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true;
        const r = el.getBoundingClientRect();
        hits.push({ el: name(el) + (pseudo || ''), prop: p, value: b, visible: vis && r.width > 0 && r.height > 0, text: (el.textContent || '').trim().slice(0, 40), rules: rulesFor(el, pseudo, p) });
      }
    }
  }
  return hits;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve(); const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--hide-scrollbars'] });
  const all = {};
  const sizes = { '402': { width: 402, height: 874 }, 'duo': { width: 951, height: 669 } };
  for(const [sz, vp] of Object.entries(sizes)) for(const theme of ['dark', 'light']){
    if(sz === 'duo' && theme === 'light') continue;
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, colorScheme: theme, timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block' });
    await ctx.route('**/*', r => r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort());
    await ctx.addInitScript(init, { seed: seed() });
    const page = await ctx.newPage(); await page.clock.setFixedTime(FROZEN_NOW);
    await page.goto(origin + '/index.html'); await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, { timeout: 30000 });
    if(AFTER) await page.addStyleTag({ content: fs.readFileSync(AFTER, 'utf8') });
    await page.click('#settingsCog'); await page.waitForSelector('#settingsOverlay.active'); await page.waitForTimeout(900);
    const tag = `${AFTER ? 'after' : 'before'}-${theme}-${sz}`;
    const shot = async (n) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, `${tag}-${n}.png`) }); };
    await shot('1-top');
    // Expand every collapsible card in the sheet (profile with backup + equipment, program, AI, diagnostics, health import).
    await page.evaluate(() => { for(const c of document.querySelectorAll('#settingsOverlay .card')){ if(!c.classList.contains('open')){ const h = c.querySelector('.card-title'); if(h) h.click(); } } });
    await page.waitForTimeout(800);
    if(sz === '402' || !AFTER){
      const body = '#settingsOverlay .settings-panel-body';
      const ids = ['profileCard', 'equipPlates', 'exportDataBtn', 'aiSettingsCard', 'diagCard', 'healthImportCard'];
      for(const id of ids){ const ok = await page.evaluate(id => { const e = document.getElementById(id); if(!e) return false; e.scrollIntoView({ block: 'start' }); return true; }, id); if(ok) await shot('2-' + id); }
    }
    // Checked native boxes (a condition, a diet) show accent-color; set in the DOM only, no change event.
    await page.evaluate(() => { for(const id of ['pfCond_hypertension', 'pfGlutenFree']){ const b = document.getElementById(id); if(b) b.checked = true; } });
    for(const [sel, n] of [['#pfCond_hypertension', 'cond'], ['#pfGlutenFree', 'diet'], ['#viewMasterclassBtn', 'masterclass']]){
      const h = await page.$(sel); if(!h) continue;
      await h.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
      const box = await h.evaluate(e => { const c = (e.closest('label,fieldset,.card') || e).getBoundingClientRect(); return { x: Math.max(0, c.x - 8), y: Math.max(0, c.y - 8), width: Math.min(innerWidth, c.width + 16), height: Math.min(260, c.height + 16) }; });
      await page.screenshot({ path: path.join(OUT, `${tag}-3-${n}.png`), clip: box });
    }
    all[tag] = await page.evaluate(scanInPage);
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, (AFTER ? 'after' : 'before') + '-scan.json'), JSON.stringify(all, null, 1));
  for(const [k, v] of Object.entries(all)){ const vis = v.filter(h => h.visible); console.log(k, 'hits', v.length, 'visible', vis.length); }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
