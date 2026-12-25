'use strict';
// v3.822 (BL-141): Upload a .txt, .csv or Word file, read on the phone. The real
// unzipEntry (the ZIP's central directory, inflated with DecompressionStream
// ('deflate-raw'), Node's own), docxText (paragraphs as lines, table rows as
// tab-joined cells, through jsdom's DOMParser), readRoutineFile and the import
// screen's "Upload a file" row into UX-118's review.
//
// The .docx is written by this test (zlib's deflateRaw, a hand-built ZIP), so
// no binary fixture is committed. Its paragraphs carry tab stops (no tab in the
// text) and one sits in a content control (w:sdt), as Word writes them.
//
// Sabotage: inflate with 'deflate' (zlib framing) and criterion 1 fails.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { JSDOM } = require('jsdom');
const { boot } = require('./test-routine-builder.js');
const { extractFunction, extractConst, makeRunner } = require('./testHelpers.js');
const { test, run } = makeRunner('test-routine-file.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

// A ZIP of [name, text, method] entries (method 8: deflated, 0: stored).
function zip(entries){
  const locals = [], central = [];
  let off = 0;
  for(const [name, text, method] of entries){
    const raw = Buffer.from(text, 'utf8'), data = method === 8 ? zlib.deflateRawSync(raw) : raw, nm = Buffer.from(name, 'utf8');
    const crc = zlib.crc32(raw);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(method, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nm.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(method, 10);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, nm, data); central.push(ch, nm);
    off += 30 + nm.length + data.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return new Uint8Array(Buffer.concat([...locals, cd, end]));
}
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (...runs) => `<w:p><w:pPr><w:pStyle w:val="Normal"/><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr>${runs.map(r => `<w:r><w:t xml:space="preserve">${r}</w:t></w:r>`).join('')}</w:p>`;
const cell = t => `<w:tc><w:tcPr/>${p(t)}</w:tc>`;
const DOC = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>
  ${p('Monday: Push')}${p('Bench ', '4x6-8 rest 3min')}<w:sdt><w:sdtPr/><w:sdtContent>${p('OHP 3x8-10 @8')}</w:sdtContent></w:sdt>
  ${p('Thursday: Legs')}
  <w:tbl><w:tblPr/><w:tr>${cell('Exercise')}${cell('Sets')}${cell('Reps')}</w:tr><w:tr>${cell('Squat')}${cell('3')}${cell('5')}</w:tr><w:tr>${cell('Leg Curl')}${cell('3')}${cell('10-12')}</w:tr></w:tbl>
  <w:sectPr/></w:body></w:document>`;
const LINES = ['Monday: Push', 'Bench 4x6-8 rest 3min', 'OHP 3x8-10 @8', 'Thursday: Legs', 'Exercise\tSets\tReps', 'Squat\t3\t5', 'Leg Curl\t3\t10-12'];
const DOCX = zip([['[Content_Types].xml', '<Types/>', 8], ['word/document.xml', DOC, 8], ['word/styles.xml', '<w:styles/>', 8]]);

// The real functions, in this realm: DOMParser from jsdom; Blob, Response, DecompressionStream and TextDecoder are Node's own.
const { window } = new JSDOM('');
function load(patch = s => s){
  const src = patch([extractConst(html, 'RB_FILE_MAX'), extractConst(html, 'RB_FILE_FALLBACK'), extractConst(html, 'RB_DOCX_INFLATE_MAX'), extractConst(html, 'DOCX_WRAPPERS'), extractConst(html, 'DOCX_SKIP'), extractFunction(html, 'unzipEntry'), extractFunction(html, 'docxText'), extractFunction(html, 'readRoutineFile')].join('\n'));
  return new Function('DOMParser', `${src}\nreturn {unzipEntry, docxText, readRoutineFile, RB_FILE_FALLBACK};`)(window.DOMParser);
}
const real = load();
const fileOf = (name, bytes, type = '') => ({name, type, size: bytes.length, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), text: async () => Buffer.from(bytes).toString('utf8')});

test('criterion 1: a .docx made here (two days, one table) yields the expected lines, inflated by DecompressionStream(\'deflate-raw\')', async (assert)=>{
  const xml = await real.unzipEntry(DOCX, 'word/document.xml');
  assert.strictEqual(xml, DOC);
  assert.deepStrictEqual(real.docxText(xml).split('\n'), LINES);
  const res = await real.readRoutineFile(fileOf('My plan.docx', DOCX));
  assert.deepStrictEqual(res, {ok: true, text: LINES.join('\n'), source: 'docx-text'});
});

test('criterion 2: a stored (uncompressed) entry reads too; a missing entry is null', async (assert)=>{
  const stored = zip([['word/document.xml', DOC, 0]]);
  assert.strictEqual(await real.unzipEntry(stored, 'word/document.xml'), DOC);
  assert.strictEqual(await real.unzipEntry(stored, 'word/missing.xml'), null);
});

test('criterion 3: a non-ZIP file named .docx gives the message and parses nothing; .txt and .csv read as text; over 5 MB and other kinds are refused', async (assert)=>{
  assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.docx', new Uint8Array(Buffer.from('Squat 3x5 (not a zip)')))), {ok: false, error: real.RB_FILE_FALLBACK});
  assert.strictEqual(real.RB_FILE_FALLBACK, 'Open it in Word or Pages, copy the text, and paste it here.');
  assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.txt', new Uint8Array(Buffer.from('Squat 3x5')))), {ok: true, text: 'Squat 3x5', source: 'txt'});
  assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.csv', new Uint8Array(Buffer.from('Exercise,Sets,Reps\nSquat,3,5')))), {ok: true, text: 'Exercise,Sets,Reps\nSquat,3,5', source: 'csv'});
  const big = fileOf('plan.txt', new Uint8Array(4)); big.size = 5 * 1024 * 1024 + 1;
  assert.match((await real.readRoutineFile(big)).error, /over 5 MB/);
  assert.match((await real.readRoutineFile(fileOf('plan.pdf', new Uint8Array(4)))).error, /can't be read here/);
  // Without deflate-raw (iOS below 16.4): the same message, nothing parsed.
  const old = globalThis.DecompressionStream; globalThis.DecompressionStream = undefined;
  try{ assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.docx', DOCX)), {ok: false, error: real.RB_FILE_FALLBACK}); }
  finally{ globalThis.DecompressionStream = old; }
});

test('criterion 4 (sabotage): inflating with \'deflate\' (zlib framing) fails criterion 1', async (assert)=>{
  const anchor = "new DecompressionStream('deflate-raw')";
  assert.strictEqual(html.split(anchor).length - 1, 1, 'anchor: one patch site');
  const bad = load(s => s.replace(anchor, "new DecompressionStream('deflate')"));
  assert.strictEqual(await bad.unzipEntry(DOCX, 'word/document.xml'), null, 'nothing comes out');
  assert.notDeepStrictEqual(await bad.readRoutineFile(fileOf('My plan.docx', DOCX)), {ok: true, text: LINES.join('\n'), source: 'docx-text'});
});

test('the import screen: "Upload a file" (the card\'s accept list) reads the file into the review; a bad file says why and writes nothing', async (assert)=>{
  const EXTRA = ['var importNameIndex = null, activeMedicalStyle = null, MEDICAL_STYLES = {};',
    ...['EXERCISE_ALIASES', 'EXERCISE_CANONICAL', 'DUMBBELL_LIFTS', 'BAR_OR_DB_LIFTS', 'BARBELL_EXERCISES', 'CATEGORY_TO_REGIONS', 'EXERCISE_REGION_OVERRIDE', 'WARMUP_ELIGIBLE_CATEGORIES',
      'SUBSTITUTION_MAP', 'SUB_CALF_HOLD', 'SUB_FEET_ON_HANG', 'SUB_NECK_ISO', 'SUB_VEST_CARRY', 'SUB_BIRD_DOG', 'SUB_LYING_RAISE', 'SUB_FLOOR_RAISE', 'SUB_WALKING', 'SUB_SHOULDER_HOLD' /* v3.909 (BL-181) */, 'EXERCISE_SUBSTITUTE_OVERRIDE', 'REGION_RELIEF',
      'RB_WD_KEYS', 'RB_SVG', 'RB_IMPORT_ICON', 'RB_ROW_STATUS', 'RB_FLAG_TEXT', 'RB_WARNING_TEXT', 'RB_FILE_MAX', 'RB_FILE_ACCEPT', 'RB_FILE_FALLBACK', 'RB_DOCX_INFLATE_MAX', 'DOCX_WRAPPERS', 'DOCX_SKIP'].map(n => extractConst(html, n)),
    ...['getApiKey' /* v3.824 (BL-142) */, 'canonicalExName', 'buildImportNameIndex', 'importAliasFor', 'importEquipmentFits', 'matchImportName', 'isBarbellExercise', 'regionsForExercise', 'suggestSubstitute', 'getRestingRegions',
      'routineRowState', 'routineReviewRows', 'routineReviewCounts', 'routineClinicalLabel', 'routineClinicalCheck', 'routineReviewFrom', 'routineReadPaste', 'routineExerciseFromRow',
      'routineDraftFromReview', 'routineRowRx', 'routineReviewRowHtml', 'routineSearchHtml', 'renderRoutineImport', 'renderRoutinePaste', 'renderRoutineReview', 'openRoutineImportFromWeek',
      'openRoutineImport', 'routineIsIOS', 'routineLiveTextHelp', 'routinePasteCopied', 'routineReviewClick', 'routineSetReviewWeekday', 'startRoutineFromReview', 'unzipEntry', 'docxText', 'readRoutineFile', 'routineReadFile'].map(n => extractFunction(html, n)),
    html.slice(html.indexOf('// [ROUTINE TEXT PARSER]'), html.indexOf('// [/ROUTINE TEXT PARSER]'))].join('\n');
  const b = boot(SRC => SRC + '\n' + EXTRA);
  let writes = 0; const set = b.w.storage.set; b.w.storage.set = async (k, v) => { writes++; return set(k, v); };
  b.tap(b.$('importRoutineBtn')); await b.settle();
  const input = b.$('rbFileInput');
  assert.strictEqual(input.getAttribute('accept'), '.txt,.csv,.docx,text/plain,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  assert.match(b.$('rbSrcFile').textContent, /Upload a file.*Read on this phone; nothing is sent\./);
  let clicked = 0; input.click = () => { clicked++; };
  b.tap(b.$('rbSrcFile'));
  assert.strictEqual(clicked, 1, 'the row opens the file picker');
  const choose = async f => { Object.defineProperty(input, 'files', {value: [f], configurable: true}); input.dispatchEvent(new b.w.Event('change', {bubbles: true})); await b.settle(); };
  await choose(fileOf('plan.docx', new Uint8Array(Buffer.from('not a zip'))));
  assert.strictEqual(b.$('rbError').textContent, 'Open it in Word or Pages, copy the text, and paste it here.');
  assert.ok(b.$('rbSrcFile'), 'still on the entry screen');
  await choose(fileOf('plan.txt', new Uint8Array(Buffer.from('Monday: Push\nBench 4x6-8\n\nThursday: Legs\nSquat 3x5'))));
  assert.strictEqual(b.$('rbBarTitle').textContent, 'Check it');
  assert.deepStrictEqual([...b.w.document.querySelectorAll('.rv-day h3')].map(h => h.textContent), ['Push', 'Legs']);
  assert.strictEqual(writes, 0, 'reading a file writes nothing');
});


const docOf = body => `<w:document ${W} xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><w:body>${body}</w:body></w:document>`;
test('review fixes: soft breaks are lines; a column-per-day table reads by column; rows in content controls, AlternateContent and deletions', (assert)=>{
  const br = docOf('<w:p><w:r><w:t>Bench 4x6-8</w:t><w:br/><w:t>OHP 3x8</w:t><w:br/><w:t>Dips 3x10</w:t></w:r></w:p>');
  assert.deepStrictEqual(real.docxText(br).split('\n'), ['Bench 4x6-8', 'OHP 3x8', 'Dips 3x10']);
  const cols = docOf(`<w:tbl><w:tr>${cell('Monday')}${cell('Friday')}</w:tr><w:tr><w:tc>${p('Squat 3x5')}${p('Leg Curl 3x10')}</w:tc><w:tc>${p('Deadlift 1x5')}</w:tc></w:tr></w:tbl>`);
  assert.deepStrictEqual(real.docxText(cols).split('\n').filter(Boolean), ['Monday', 'Squat 3x5', 'Leg Curl 3x10', 'Friday', 'Deadlift 1x5']);
  const sdtRows = docOf(`<w:tbl><w:tr>${cell('Exercise')}${cell('Sets')}</w:tr><w:sdt><w:sdtContent><w:tr>${cell('Squat')}${cell('3')}</w:tr></w:sdtContent></w:sdt></w:tbl>`);
  assert.deepStrictEqual(real.docxText(sdtRows).split('\n'), ['Exercise\tSets', 'Squat\t3']);
  const alt = docOf('<w:p><w:r><mc:AlternateContent><mc:Choice><w:t>Week 1</w:t></mc:Choice><mc:Fallback><w:t>Week 1</w:t></mc:Fallback></mc:AlternateContent></w:r><w:del><w:r><w:tab/><w:t>gone</w:t></w:r></w:del><w:r><w:t> Push</w:t></w:r></w:p>');
  assert.strictEqual(real.docxText(alt), 'Week 1 Push');
});

test('review fixes: a UTF-16 .txt (with its byte-order mark) reads; a file the browser won\'t open says so', async (assert)=>{
  const u16 = new Uint8Array(Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from('Squat 3x5\nBench 3x8', 'utf16le')]));
  assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.txt', u16)), {ok: true, text: 'Squat 3x5\nBench 3x8', source: 'txt'});
  const locked = {name: 'plan.docx', type: '', size: 10, arrayBuffer: async () => { throw new Error('NotReadableError'); }};
  assert.match((await real.readRoutineFile(locked)).error, /couldn't be opened here/);
});


test('review fixes (2): a two-line note keeps a row-per-lift table as rows; a text box\'s lines follow its paragraph; Windows-1252 CSV keeps its ×', async (assert)=>{
  const rowsT = docOf(`<w:tbl><w:tr>${cell('Exercise')}${cell('Sets')}${cell('Notes')}</w:tr><w:tr>${cell('Squat')}${cell('3x5')}<w:tc>${p('Belt on')}${p('Pause')}</w:tc></w:tr><w:tr>${cell('Bench')}${cell('4x8')}${cell('')}</w:tr></w:tbl>`);
  assert.deepStrictEqual(real.docxText(rowsT).split('\n'), ['Exercise\tSets\tNotes', 'Squat\t3x5\tBelt on Pause', 'Bench\t4x8\t']);
  const box = docOf(`<w:p><w:r><w:t>Week 1</w:t></w:r><w:r><mc:AlternateContent><mc:Choice><w:drawing><w:txbxContent>${p('Bench 4x8')}${p('Row 3x10')}</w:txbxContent></w:drawing></mc:Choice><mc:Fallback><w:pict><w:txbxContent>${p('Bench 4x8')}</w:txbxContent></w:pict></mc:Fallback></mc:AlternateContent></w:r></w:p>`);
  assert.deepStrictEqual(real.docxText(box).split('\n'), ['Week 1', 'Bench 4x8', 'Row 3x10']);
  const cp1252 = new Uint8Array([...Buffer.from('Bench,4'), 0xD7, ...Buffer.from('8')]);
  assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.csv', cp1252)), {ok: true, text: 'Bench,4×8', source: 'csv'});
});


const CAP = 2 * 1024 * 1024;
const BOMB = zip([['word/document.xml', 'a'.repeat(CAP + 1), 8]]);
test('the inflate cap: a document.xml that inflates one byte past 2 MB (from a few KB) gives the paste message; exactly 2 MB reads; a stored entry is capped too', async (assert)=>{
  assert.strictEqual(new Function(extractConst(html, 'RB_DOCX_INFLATE_MAX') + '\nreturn RB_DOCX_INFLATE_MAX;')(), CAP);
  assert.ok(BOMB.length < 20 * 1024, 'a few KB compressed (' + BOMB.length + ' bytes)');
  assert.strictEqual(await real.unzipEntry(BOMB, 'word/document.xml'), null);
  assert.deepStrictEqual(await real.readRoutineFile(fileOf('plan.docx', BOMB)), {ok: false, error: real.RB_FILE_FALLBACK});
  assert.strictEqual((await real.unzipEntry(zip([['word/document.xml', 'b'.repeat(CAP), 8]]), 'word/document.xml')).length, CAP, 'at the cap: reads');
  assert.strictEqual(await real.unzipEntry(zip([['word/document.xml', 'c'.repeat(CAP + 1), 0]]), 'word/document.xml'), null, 'stored, past the cap');
  assert.strictEqual(await real.unzipEntry(zip([['word/document.xml', 'Squat 3x5 é', 8]]), 'word/document.xml'), 'Squat 3x5 é', 'streamed decoding keeps UTF-8');
});

test('sabotage: without the cap, the bomb inflates in full', async (assert)=>{
  const anchor = 'if(total > RB_DOCX_INFLATE_MAX)';
  assert.strictEqual(html.split(anchor).length - 1, 1, 'anchor: one patch site');
  const uncapped = load(s => s.replace(anchor, 'if(false)'));
  assert.strictEqual((await uncapped.unzipEntry(BOMB, 'word/document.xml')).length, CAP + 1);
});

run();
