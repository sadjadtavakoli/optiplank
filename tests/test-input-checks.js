// CW28: numbers are read as typed or refused by name, never changed.
import assert from 'node:assert/strict';
import { makeDoc } from './_mockdom.js';
import { createNeededPiece, createStockItem, createConstraints, MAX_QUANTITY } from '../js/models.js';
import { buildPieceRow, readPiecesFromTable, checkPiecesTable, readConstraints, setConstraints, checkSettings, parsePastedPieces, checkPastedYesNo } from '../js/ui.js';

const PIECE = { name: 'Shelf', length: 30, width: 5, thickness: 0.75, quantity: 1 };
const BOARD = { name: '1x6', type: 'dimensional', length: 96, width: 5.5, thickness: 0.75, price: 8 };

// --- The models refuse what no screen should let through
for (const [bad, message] of [
  [{ length: -36 }, /length must be above 0/],
  [{ length: 0 }, /length must be above 0/],
  [{ width: -5 }, /width must be above 0/],
  [{ width: '' }, /width is required/],
  [{ thickness: 0 }, /thickness must be above 0/],
  [{ length: '3 1/2' }, /length "3 1\/2" is not a number/],
  [{ length: Infinity }, /length "Infinity" is not a number/],
  [{ length: NaN }, /length "NaN" is not a number/],
  [{ quantity: 0 }, /quantity must be 1 or more/],
  [{ quantity: -2 }, /quantity must be 1 or more/],
  [{ quantity: 2.7 }, /quantity must be a whole number/],
  [{ quantity: 1e9 }, /quantity must be 1,000,000 or less/],
]) assert.throws(() => createNeededPiece({ ...PIECE, ...bad }), message, JSON.stringify(bad));
assert.equal(createNeededPiece({ ...PIECE, quantity: MAX_QUANTITY }).quantity, 1000000);

for (const [bad, message] of [
  [{ width: 0 }, /width must be above 0/],
  [{ price: '' }, /price is required/],
  [{ price: -3 }, /price must be 0 or more/],
  [{ quantity: '' }, /quantity is required/],
  [{ quantity: 1.5 }, /quantity must be a whole number/],
  [{ quantity: -1 }, /quantity must be 0 or more/],
  [{ onHand: 1.5 }, /on hand must be a whole number/],
  [{ onHand: 1e8 }, /on hand must be 1,000,000 or less/],
  [{ onHand: -1 }, /on hand must be 0 or more/],
]) assert.throws(() => createStockItem({ ...BOARD, ...bad }), message, JSON.stringify(bad));
assert.equal(createStockItem({ ...BOARD, quantity: 0 }).quantity, 0, 'sold-out stock is valid');
assert.equal(createStockItem({ ...BOARD, price: 0 }).price, 0, 'free stock is valid');

for (const [bad, message] of [
  [{ kerfWidth: -0.125 }, /kerf must be 0 or more/],
  [{ cutMargin: -1 }, /cut margin must be 0 or more/],
  [{ cutMargin: '1/4' }, /cut margin "1\/4" is not a number/],
  [{ maxGlueJoints: -1 }, /max joints must be 0 or more/],
  [{ maxGlueJoints: 2.5 }, /max joints must be a whole number/],
]) assert.throws(() => createConstraints(bad), message, JSON.stringify(bad));
assert.equal(createConstraints({ maxGlueJoints: 0, kerfWidth: 0, cutMargin: 0, minGlueStripWidth: 0 }).maxGlueJoints, 0);

// --- The pieces table
const doc = makeDoc();
function table(...pieces) {
  const tbody = doc.createElement('tbody');
  for (const p of pieces) tbody.appendChild(buildPieceRow(doc, p));
  return tbody;
}
const marked = root => root.querySelectorAll('input').filter(i => i.getAttribute('aria-invalid')).map(i => i.value);

// Good text becomes a number; anything else is kept exactly as typed.
{
  const read = v => readPiecesFromTable(table({ ...PIECE, length: v }))[0].length;
  for (const [text, n] of [['36', 36], [' 3.5 ', 3.5], ['.75', 0.75], ['3.', 3], ['1e3', 1000], ['-36', -36]]) assert.equal(read(text), n, text);
  for (const text of ['3 1/2', '12,5', '12abc', 'NaN', 'Infinity', '1e999', '0x10', '1,000']) assert.equal(read(text), text);
}

// Every bad field is named with its row and marked; a good table is silent.
{
  const tbody = table(PIECE, { ...PIECE, name: 'Top', width: '', quantity: '2.7' }, { ...PIECE, name: '', length: '12,5' });
  const messages = checkPiecesTable(tbody);
  assert.equal(messages.length, 3);
  assert.match(messages[0], /^Piece 2 \(Top\): width is required/);
  assert.match(messages[1], /^Piece 2 \(Top\): quantity must be a whole number/);
  assert.match(messages[2], /^Piece 3: length "12,5" is not a number/);
  assert.deepEqual(marked(tbody), ['', '2.7', '12,5']);

  tbody.querySelectorAll('.piece-width')[1].value = '5';
  assert.equal(checkPiecesTable(tbody).length, 2);
  assert.deepEqual(marked(tbody), ['2.7', '12,5'], 'a corrected field loses its mark');

  // Saved with the project as typed, so the row is still there on reload.
  const again = table(...JSON.parse(JSON.stringify(readPiecesFromTable(tbody))));
  assert.deepEqual(checkPiecesTable(again), checkPiecesTable(tbody));
}
assert.deepEqual(checkPiecesTable(table(PIECE)), []);

// A cleared quantity is not turned into 1, here or after a reload.
{
  const saved = readPiecesFromTable(table({ ...PIECE, quantity: '' }));
  assert.match(checkPiecesTable(table(...saved))[0], /quantity is required/);
}

// An untouched new row is not a piece; one with anything typed in it is.
assert.deepEqual(readPiecesFromTable(table({})), []);
assert.deepEqual(checkPiecesTable(table({}, PIECE)), []);
assert.equal(checkPiecesTable(table({ name: 'Top' })).length, 3);

// --- Paste: same rules, nothing dropped, blank first column kept
{
  const pasted = parsePastedPieces('\t24\t5\t0.75\t1\tno\r\nقفسه\t24\t5\t0.75\r\nBad\tNaN\t11\t0.75\t0\r\n\r\n');
  assert.deepEqual(pasted.map(p => p.name), ['', 'قفسه', 'Bad']);
  const tbody = table(...pasted);
  const read = readPiecesFromTable(tbody);
  assert.deepEqual([read[0].length, read[0].width, read[0].quantity, read[0].canGlueWidth], [24, 5, 1, false]);
  assert.equal(read[1].quantity, 1, 'a missing quantity column means 1');
  assert.deepEqual(checkPiecesTable(tbody).map(m => m.slice(0, 13)), ['Piece 3 (Bad)', 'Piece 3 (Bad)']);
}

{
  const [piece] = parsePastedPieces('Shelf\t24\t5\t0.75\t\tno');
  assert.match(checkPiecesTable(table(piece))[0], /quantity is required/, 'an empty quantity cell is refused, as when typed');
}

// Yes/no cells in any case, as spreadsheets copy them; an unknown one is reported.
{
  const row = (glue, grain) => `a\t24\t5\t0.75\t1\t${glue}\t${grain}`;
  const read = (glue, grain) => parsePastedPieces(row(glue, grain))[0];
  for (const [glue, grain, want] of [['TRUE', 'FALSE', [true, false]], ['FALSE', 'TRUE', [false, true]], [' No ', ' Yes ', [false, true]], ['0', '1', [false, true]], ['', '', [true, false]]]) {
    const p = read(glue, grain);
    assert.deepEqual([p.canGlueWidth, p.grainSensitive], want, `${glue}/${grain}`);
    assert.deepEqual(checkPastedYesNo([p]), []);
  }
  const messages = checkPastedYesNo(parsePastedPieces(`${row('yes', 'no')}\n${row('maybe', 'x')}`));
  assert.equal(messages.length, 2);
  assert.match(messages[0], /^Line 2 \(a\): can glue "maybe"/);
  assert.match(messages[1], /^Line 2 \(a\): grain "x"/);
  const [afterBlank] = checkPastedYesNo(parsePastedPieces('ok\t1\t1\t1\n\nbad\t1\t1\t1\t1\tmaybe'));
  assert.match(afterBlank, /^Line 3 \(bad\)/, 'blank lines count, so the number matches the box');
}

// --- Shop settings
{
  const inputs = {};
  for (const id of ['kerf-width', 'min-glue-strip', 'max-glue-joints', 'cut-margin']) inputs[id] = doc.createElement('input');
  globalThis.document = { getElementById: id => inputs[id] };
  setConstraints({ kerfWidth: '', cutMargin: '1/4', maxGlueJoints: 2.5 });
  const messages = checkSettings();
  assert.equal(messages.length, 2);
  assert.match(messages.join(), /max joints must be a whole number/);
  assert.match(messages.join(), /cut margin "1\/4" is not a number/);
  assert.ok(inputs['cut-margin'].getAttribute('aria-invalid'));
  assert.ok(!inputs['kerf-width'].getAttribute('aria-invalid'));
  setConstraints({ cutMargin: 0.25 });
  assert.ok(!inputs['cut-margin'].getAttribute('aria-invalid'), 'replacing the settings clears their marks');
  assert.deepEqual(checkSettings(), []);
  assert.deepEqual(readConstraints(), { kerfWidth: 0.125, minGlueStripWidth: 2, maxGlueJoints: 4, cutMargin: 0.25 }, 'blank settings use the defaults');
}

console.log('test-input-checks: all passed');
