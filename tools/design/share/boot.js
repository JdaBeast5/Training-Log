// Shared: serve the worktree, boot the real app with the harness fixture at a frozen clock.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const FROZEN_NOW = Date.parse('2026-11-02T23:10:00Z');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.css': 'text/css' };
function serve(root){ return new Promise(r => { const s = http.createServer((q, res) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, b) => { if(e){ res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => r(s)); }); }
async function boot(WT, { viewport = { width: 402, height: 874 }, theme = 'dark' } = {}){
  const fixture = JSON.parse(fs.readFileSync(path.join(WT, 'tools/visual/fixture.json'), 'utf8'));
  const appVersion = fs.readFileSync(path.join(WT, 'index.html'), 'utf8').match(/const APP_VERSION = '([^']+)'/)[1];
  const seed = {}; for(const [k, v] of Object.entries(fixture)) seed[k] = v === '__APP_VERSION__' ? appVersion : v;
  const ns = 'trainingLog_usr1:'; seed[ns + 'active-view'] = 'today'; seed[ns + 'weekly-recap-seen'] = '2026-11-02'; seed[ns + 'week-streak-last-celebrated'] = '8';
  const server = await serve(WT); const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--font-render-hinting=none'] });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, colorScheme: theme, timezoneId: 'America/New_York', locale: 'en-US', serviceWorkers: 'block' });
  await ctx.route('**/*', r => r.request().url().startsWith(origin) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  await ctx.addInitScript(({ seed }) => { try{ if(!sessionStorage.getItem('__s')){ localStorage.clear(); for(const k of Object.keys(seed)) localStorage.setItem(k, seed[k]); sessionStorage.setItem('__s', '1'); } sessionStorage.setItem('launch-played', '1'); }catch(e){} }, { seed });
  const page = await ctx.newPage(); await page.clock.setFixedTime(FROZEN_NOW);
  page.on('pageerror', e => console.error('pageerror', e.message));
  await page.goto(origin + '/index.html'); await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, { timeout: 30000 });
  return { page, browser, server, origin };
}
module.exports = { boot };
