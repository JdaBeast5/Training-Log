'use strict';
// v3.938 (UX-143): localStorage snapshots leave out 'diag:' keys, the device's diagnostics note (viewport seen), which the app writes on its own after launch and on resizes.
// v3.879 (QA-MIN-C, QA review 2026-12-22): Profile and restore say what happened.
//  - QA-6: cancelling the restore confirm left "Reading backup file…" showing.
//  - QA-7: an age of -5, 0 or 7 was kept (or the old one kept) under "Saved". Ages run
//    13 to 100 now; a refused one is named in the status and the rest of the profile saves.
// Real app in Chromium; the confirm is the real browser dialog, dismissed.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-profile-import-status.js');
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
async function app({scheme = 'dark', width = 402, view = 'today'} = {}, fn){
  const { chromium } = require('playwright');
  const server = await serve(); const browser = await chromium.launch();
  try{
    const origin = `http://127.0.0.1:${server.address().port}`;
    const seed = {};
    for(const [k, v] of Object.entries(FIX)) seed[k] = v === '__APP_VERSION__' ? APP_VERSION : v;
    Object.assign(seed, {[NS + 'active-view']: view, [NS + 'weekly-recap-seen']: '2026-11-02'});
    const context = await browser.newContext({viewport: {width, height: 874}, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: scheme});
    await context.route('**/*', r => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await context.addInitScript(s => { try{ localStorage.clear(); for(const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('launch-played', '1'); }catch(e){} }, seed);
    const page = await context.newPage(); page.on('dialog', d => (page.__dialog = d.message(), page.__accept ? d.accept() : d.dismiss()));
    const errors = []; page.on('pageerror', e => errors.push(String(e.message || e)));
    await page.goto(origin + '/index.html', {waitUntil: 'load'});
    await page.waitForFunction(() => typeof BOOT_MARKS !== 'undefined' && BOOT_MARKS.initEnd, null, {timeout: 30000});
    await page.evaluate(() => { const c = document.getElementById('celebrateBanner'); if(c) c.style.display = 'none'; });
    return await fn(page, errors);
  }finally{ await browser.close(); server.close(); }
}


test('QA-6: cancelling the restore confirm says "Nothing was changed." and changes nothing', async (assert)=>{
  const r = await app({view: 'settings'}, async page => {
    const before = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort().map(k => [k, localStorage.getItem(k)])));
    const backup = {exportedAt: '2026-11-01T00:00:00Z', schemaVersion: 1, data: {'trainingLog_usr1:water-2026-11-01': '3'}};
    await page.setInputFiles('#importDataInput', {name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup))});
    await page.waitForFunction(() => !/Reading/.test(document.getElementById('importDataStatus').textContent), null, {timeout: 5000}).catch(() => {});
    await page.waitForTimeout(200);
    const after = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('diag:')).sort().map(k => [k, localStorage.getItem(k)])));
    return {dialog: page.__dialog || '', status: await page.textContent('#importDataStatus'), same: before === after};
  });
  assert.ok(/^Restore backup/.test(r.dialog), 'anchor: the real confirm opened: ' + r.dialog.slice(0, 40));
  assert.strictEqual(r.status.trim(), 'Nothing was changed.');
  assert.ok(r.same, 'storage untouched');
});

test('QA-7: age -5, 0 or 7 keeps the stored age and the status names Age, while the rest saves; 31 saves', async (assert)=>{
  const r = await app({view: 'settings'}, async page => {
    const out = [];
    for(const typed of ['-5', '0', '7', '31']){
      out.push(await page.evaluate(async (typed) => {
        const was = userProfile.age, name = 'Q' + typed;
        document.getElementById('pfStatus').textContent = ''; document.getElementById('pfAge').value = typed; document.getElementById('pfName').value = name;
        document.getElementById('pfSave').click();
        for(let k = 0; k < 40 && !document.getElementById('pfStatus').textContent; k++) await new Promise(r => setTimeout(r, 50));
        const raw = await window.storage.get('user-profile').catch(() => null); const stored = raw && raw.value ? JSON.parse(raw.value) : null;
        return {typed, was, age: userProfile.age, storedAge: stored && stored.age, storedName: stored && stored.name, name, status: document.getElementById('pfStatus').textContent};
      }, typed));
    }
    return out;
  });
  for(const x of r.slice(0, 3)){
    assert.strictEqual(x.age, x.was, 'age kept for ' + x.typed + ': ' + JSON.stringify(x));
    assert.strictEqual(x.storedAge, x.was, 'stored age kept for ' + x.typed);
    assert.ok(/Age/.test(x.status) && /13 to 100/.test(x.status), 'status names Age: ' + x.status);
    assert.strictEqual(x.storedName, x.name, 'the rest of the profile saved for ' + x.typed);
  }
  const ok = r[3];
  assert.ok(ok.age === 31 && ok.storedAge === 31 && ok.status === 'Saved', JSON.stringify(ok));
});

test('QA-7 review fix: a refused age right after a good save keeps its message (the first save\'s close timer is cancelled)', async (assert)=>{
  const r = await app({view: 'settings'}, page => page.evaluate(async () => {
    const st = document.getElementById('pfStatus'), wrap = document.getElementById('profileExpandWrap');
    document.getElementById('pfAge').value = '31'; document.getElementById('pfSave').click();
    for(let k = 0; k < 40 && st.textContent !== 'Saved'; k++) await new Promise(r => setTimeout(r, 25));
    const first = st.textContent;
    wrap.classList.add('open');
    st.textContent = ''; document.getElementById('pfAge').value = '7'; document.getElementById('pfSave').click();
    for(let k = 0; k < 40 && !st.textContent; k++) await new Promise(r => setTimeout(r, 25));
    await new Promise(r => setTimeout(r, 1200));
    return {first, status: st.textContent, open: wrap.classList.contains('open')};
  }));
  assert.strictEqual(r.first, 'Saved', 'anchor: the first save finished');
  assert.ok(/Age/.test(r.status), 'the Age message is still there: ' + JSON.stringify(r));
  assert.ok(r.open, 'the form stayed open');
});

run();
