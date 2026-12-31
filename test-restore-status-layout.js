'use strict';
// v3.907 (BL-172, QA F1, 2026-12-24): a restore's failure message is readable and
// in the warning colour. #importDataStatus was a .status-msg fixed at 16 px, so
// ENG-1's 3-5 line quota message ran under "Check a backup file" and hid its
// instruction, in the success green. Real app in Chromium at 320 and 390 px,
// with test-restore-quota.js's quota stub; the message's text box is measured
// against the button under it.
// Sabotage: remove the height rule and criterion 1 fails; drop .warn on the
// failure branch and criterion 2 fails.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-restore-status-layout.js');
const ROOT = __dirname, NS = 'trainingLog_usr1:';
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/visual/fixture.json'), 'utf8'));
const APP_VERSION = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/const APP_VERSION\s*=\s*'([^']+)'/)[1];
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
function serve(){
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); if(p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, path.normalize(p));
    if(!file.startsWith(ROOT + path.sep)){ res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => { if(err){ res.writeHead(404); res.end(); return; } res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'}); res.end(buf); });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}
async function app({scheme = 'dark', width = 402, height = 874, view = 'today', quota = false} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(([s, q]) => {
      try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){}
      // As test-restore-quota.js: a value over 200 KB doesn't fit on this device.
      if(q){ const orig = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(String(v).length > 200000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return orig.call(this, k, v); }; }
    }, [seed, quota]);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), d.accept()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}

// Restores `backup` (or raw text) from Settings and measures the message
// against the button under it, after the handler has finished.
async function restoreAndMeasure(opts, backup){
  return app({view: 'settings', ...opts}, async (page, errors) => {
    const buffer = Buffer.from(typeof backup === 'string' ? backup : JSON.stringify(backup));
    await page.setInputFiles('#importDataInput', {name: 'backup.json', mimeType: 'application/json', buffer});
    await page.waitForFunction(() => { const t = document.getElementById('importDataStatus').textContent; return t && (!/…\s*$/.test(t) || /reloading/.test(t)); }, null, {timeout: 20000});
    if(!/reloading/.test(await page.textContent('#importDataStatus'))) await page.waitForTimeout(300); // a success reloads at 900 ms
    return page.evaluate(() => {
      const st = document.getElementById('importDataStatus'), btn = document.getElementById('verifyBackupBtn');
      st.scrollIntoView({block: 'center'});
      const a = st.getBoundingClientRect(), b = btn.getBoundingClientRect();
      // The text's own height: a range over its contents (overflow is visible).
      const r = document.createRange(); r.selectNodeContents(st); const t = r.getBoundingClientRect();
      return {text: st.textContent, warn: st.classList.contains('warn'), color: getComputedStyle(st).color,
        textBottom: t.bottom, boxBottom: a.bottom, buttonTop: b.top, shown: a.height > 0 && b.height > 0, lines: Math.round(t.height / 14)};
    }).then(m => ({...m, errors}));
  });
}
const BIG = 'x'.repeat(300000);
const QUOTA_BACKUP = {exportedAt: '2026-11-01T12:00:00Z', schemaVersion: 1, data: {'progress-photo:legacy1': BIG, 'grocery-list': '[]', 'weekly-recap-seen': '2026-11-02'}};

for(const width of [320, 390]){
  test(`criterion 1 at ${width} px: the quota failure's whole message sits above the next button, in the warning colour`, async (assert)=>{
    const m = await restoreAndMeasure({width, height: 693, quota: true}, QUOTA_BACKUP);
    // v3.999 (BL-245): the quota failure now puts the log back and says so.
    assert.match(m.text, /^Nothing was changed: this device's storage is full\. Your log is as it was\./, 'anchor: the ENG-1 failure: ' + m.text.slice(0, 80));
    assert.ok(m.shown, 'anchor: both on screen');
    assert.ok(m.lines >= 2, 'anchor: the message wraps (' + m.lines + ' lines)');
    assert.ok(m.textBottom <= m.buttonTop + 0.5, `the text ends at ${m.textBottom.toFixed(1)}, the button starts at ${m.buttonTop.toFixed(1)}`);
    assert.strictEqual(m.warn, true, 'criterion 2: .warn');
    assert.notStrictEqual(m.color, 'rgb(24, 122, 51)', 'not the success green');
    assert.deepStrictEqual(m.errors, []);
  });
}

test('criterion 2: the two-line errors are above the button and warn; a success does not warn', async (assert)=>{
  const bad = await restoreAndMeasure({width: 390}, '{not json');
  assert.match(bad.text, /isn't valid JSON/);
  assert.strictEqual(bad.warn, true);
  assert.ok(bad.textBottom <= bad.buttonTop + 0.5, `${bad.textBottom} vs ${bad.buttonTop}`);
  const shape = await restoreAndMeasure({width: 390}, {hello: 1});
  assert.match(shape.text, /doesn't look like a .* backup file/);
  assert.strictEqual(shape.warn, true);
  const empty = await restoreAndMeasure({width: 390}, {exportedAt: '2026-11-01T12:00:00Z', schemaVersion: 1, data: {}});
  assert.match(empty.text, /no data in it/);
  assert.strictEqual(empty.warn, true);
  const ok = await restoreAndMeasure({width: 390}, {exportedAt: '2026-11-01T12:00:00Z', schemaVersion: 1, data: {'weekly-recap-seen': '2026-11-02'}});
  assert.match(ok.text, /^Restored 1 item — reloading…$/, 'anchor: a successful restore: ' + ok.text);
  assert.strictEqual(ok.warn, false);
});

test('criterion 2: a failed restore, then a good one in the same session: the warning clears', async (assert)=>{
  const r = await app({view: 'settings', width: 390}, async page => {
    await page.setInputFiles('#importDataInput', {name: 'a.json', mimeType: 'application/json', buffer: Buffer.from('{not json')});
    await page.waitForFunction(() => /valid JSON/.test(document.getElementById('importDataStatus').textContent));
    const first = await page.evaluate(() => document.getElementById('importDataStatus').classList.contains('warn'));
    await page.setInputFiles('#importDataInput', {name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({exportedAt: '2026-11-01T12:00:00Z', schemaVersion: 1, data: {'weekly-recap-seen': '2026-11-02'}}))});
    await page.waitForFunction(() => /reloading/.test(document.getElementById('importDataStatus').textContent));
    return {first, second: await page.evaluate(() => document.getElementById('importDataStatus').classList.contains('warn'))};
  });
  assert.strictEqual(r.first, true, 'anchor: the first failed');
  assert.strictEqual(r.second, false);
});

test('criterion 2 (the store app quick start): the mirror copies the warning colour and grows too', async (assert)=>{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = html.slice(0, html.indexOf('</style>'));
  assert.match(css, /#importDataStatus, #quickStartImportStatus\{height:auto; min-height:16px;\}/);
  assert.strictEqual((html.match(/o\.classList\.toggle\('warn', src\.classList\.contains\('warn'\)\)/g) || []).length, 1);
});

run();
