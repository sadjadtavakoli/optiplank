// Product rules the plan must follow: kerf, cut margin and glue joints.
import assert from 'node:assert/strict';
import { ilpOptimize, Search } from '../js/ilp-optimizer.js';
import { effort } from '../js/effort.js';
import { createNeededPiece, createStockItem, createConstraints } from '../js/models.js';

const piece = (name, length, width, more = {}) => createNeededPiece({ name, length, width, thickness: 0.75, ...more });
const board = (name, length, width, price, more = {}) => createStockItem({ id: name, name, type: 'dimensional', length, width, thickness: 0.75, price, ...more });
const plan = (pieces, stock, constraints = {}) => ilpOptimize(pieces, stock, createConstraints(constraints))[0];
function expectPlan(r, cost, boards, unmade = 0) {
  assert.deepEqual([r.totalCost, r.boards.length, r.unassigned.length], [cost, boards, unmade]);
}

// CW19: kerf is lost between cuts only, never after the last piece.
{
  // 47.4375 + 0.125 + 48.4375 = 96 exactly.
  const two = [piece('a', 46.9375, 5), piece('b', 47.9375, 5)];
  expectPlan(plan(two, [board('1x6', 96, 5.5, 8)]), 8, 1);
  expectPlan(plan(two, [board('1x6', 95.99, 5.5, 8)]), 16, 2);

  // One piece and its margin fill the board: no cut, no kerf.
  expectPlan(plan([piece('a', 95.5, 5)], [board('1x6', 96, 5.5, 8)]), 8, 1);

  // Full-width pieces first, the rest ripped: 48 + 0.125 + 47.875 = 96.
  expectPlan(plan(
    [piece('wide', 47.5, 9.5, { canGlueWidth: false }), piece('narrow', 47.375, 4.4375, { quantity: 2, canGlueWidth: false })],
    [board('1x10', 96, 10, 12)],
  ), 12, 1);

  // A full board counts as full, not as more than full: no spare owned boards,
  // and the returned cut lengths are wood only.
  const owned = plan([piece('a', 95.5, 5)], [board('1x6', 96, 5.5, 8, { onHand: 5 })]);
  expectPlan(owned, 0, 1);
  assert.equal(owned.boards[0].pieces[0].sections[0].length, 96);

  // Float noise does not lose a column: 3 x 1.7 + 2 x 0.1 = 5.3.
  expectPlan(plan(
    [piece('rip', 90, 1.2, { quantity: 3, canGlueWidth: false })],
    [board('b', 96, 5.3, 8)], { kerfWidth: 0.1 },
  ), 8, 1);
}

// CW20: no cut margin in a dimension that equals the board's own.
{
  const solid = { canGlueWidth: false };
  const x4 = board('1x4', 96, 3.5, 5.5), x6 = board('1x6', 96, 5.5, 8), sheet = board('ply', 96, 48, 45);

  // Width matches: cut at the full 3.5, not 4.
  const slat = plan([piece('slat', 30, 3.5, solid)], [x4, x6]);
  expectPlan(slat, 5.5, 1);
  assert.deepEqual(slat.boards[0].pieces[0].sections[0], { width: 3.5, length: 30.5 });
  // Length matches; both match; turned.
  expectPlan(plan([piece('trim', 96, 3, solid)], [x4]), 5.5, 1);
  expectPlan(plan([piece('panel', 96, 48, solid)], [sheet]), 45, 1);
  expectPlan(plan([piece('block', 3.5, 20, solid)], [x4]), 5.5, 1);
  // Each dimension on its own: 2 x 48 + 0.125 is over 96.
  expectPlan(plan([piece('rail', 47.5, 3.5, { ...solid, quantity: 2 })], [x4]), 11, 2);
  // Only an exact match counts, and only against the board the part is cut from.
  expectPlan(plan([piece('rail', 30, 3.25, solid)], [x4, x6]), 8, 1);
  expectPlan(plan([piece('rail', 30, 3.25, solid)], [x4]), 0, 0, 1);
  expectPlan(plan([piece('a', 30, 5.5, { ...solid, quantity: 2 })], [board('1x12', 96, 11.25, 18)]), 18, 1);
  // A glued panel keeps its margin: 7 wide needs 7.5, over two 3.5 strips.
  expectPlan(plan([piece('glued', 90, 7)], [x4]), 16.5, 3);
  // ... in length too: strips 96.5 long do not come from 96.
  expectPlan(plan([piece('glued', 96, 6)], [x4]), 0, 0, 1);
}

// CW21: a glue joint uses no wood, so strips count at their full width.
{
  // 5.5 + 5.5 = 11 covers 10.5 + 0.5 exactly.
  const r = plan([piece('panel', 90, 10.5)], [board('1x6', 96, 5.5, 4)]);
  expectPlan(r, 8, 2);
  assert.deepEqual(r.assignments[0].glueUp.stripWidths, [5.5, 5.5]);
  // Just over still needs a third strip.
  expectPlan(plan([piece('panel', 90, 10.51)], [board('1x6', 96, 5.5, 4)]), 12, 3);
  // Five strips, four joints, exactly enough.
  expectPlan(plan([piece('panel', 90, 12)], [board('1x3', 96, 2.5, 3)]), 15, 5);
}

// CW18: what cannot be made does not stop the rest. Most pieces, then lowest cost.
{
  const names = list => list.map(p => p.name).sort();
  const made = r => names(r.assignments.map(a => a.neededPiece));
  const solid = { canGlueWidth: false };

  // One impossible piece beside a good one.
  const r = plan([piece('ok', 30, 5), piece('huge', 200, 5)], [board('1x6', 96, 5.5, 8)]);
  expectPlan(r, 8, 1, 1);
  assert.deepEqual([made(r), names(r.unassigned)], [['ok'], ['huge']]);

  // Same name and same size, no matching thickness for one of them.
  const thick = plan([piece('rail', 40, 5), piece('rail', 40, 5, { thickness: 1.5 })], [board('1x6', 96, 5.5, 8)]);
  expectPlan(thick, 8, 1, 1);
  assert.equal(thick.unassigned[0].thickness, 1.5);

  // Too few boards: two small pieces beat one big one.
  const short = plan([piece('big', 40, 5, solid), piece('small', 20, 5, { ...solid, quantity: 2 })], [board('1x6', 48, 5.5, 6, { quantity: 1 })]);
  expectPlan(short, 6, 1, 1);
  assert.deepEqual(made(short), ['small', 'small']);

  // No board is bought for a panel that cannot be finished.
  expectPlan(plan([piece('panel', 24, 10.5, { quantity: 3 })], [board('1x6', 30, 5.5, 4, { quantity: 5 })]), 16, 4, 1);

  // Nothing can be made: one empty answer, and no free boards used for nothing.
  const none = ilpOptimize([piece('panel', 90, 30)], [board('1x6', 96, 5.5, 8, { quantity: 2, onHand: 2 })], createConstraints());
  assert.equal(none.length, 1);
  expectPlan(none[0], 0, 0, 1);

  // Every option makes as many pieces as the first one: solid wood makes only one here.
  const options = ilpOptimize([piece('p', 90, 10, { quantity: 2 }), piece('huge', 200, 5)],
    [board('1x12', 96, 11.25, 18, { quantity: 1 }), board('1x6', 96, 5.5, 8)], createConstraints());
  assert.ok(options.every(o => o.unassigned.length === 1 && o.unassigned[0].name === 'huge'));
}

// CW24: every stock row has its own limit and its own shopping line, whatever its name.
{
  const row = (id, name, length, width, price, more) => board(name, length, width, price, { ...more, id });
  const lines = r => r.purchases.map(p => [p.stock.id, p.stock.isOwned ? 'own' : 'buy', p.quantity]).sort();
  const shelves = n => [piece('Shelf', 90, 5, { quantity: n })];

  // Same name, two lengths.
  const oak = plan([piece('Long', 90, 5), piece('Short', 40, 5, { quantity: 4 })],
    [row('a', 'Oak', 96, 5.5, 8, { quantity: 1 }), row('b', 'Oak', 48, 5.5, 5, { quantity: 5 })]);
  expectPlan(oak, 28, 5);
  assert.deepEqual(lines(oak), [['a', 'buy', 1], ['b', 'buy', 4]]);

  // Names that differ only in punctuation, or are not in Latin letters.
  expectPlan(plan(shelves(4), [row('a', '1x6 A', 96, 5.5, 5, { quantity: 1 }), row('b', '1x6-A', 96, 5.5, 8, { quantity: 3 })]), 29, 4);
  expectPlan(plan(shelves(3), [row('a', 'بلوط', 96, 5.5, 5, { quantity: 1 }), row('b', 'گردو', 96, 5.5, 9, { quantity: 2 })]), 23, 3);

  // Same name and price, different sizes: two shopping lines.
  const pine = plan([piece('Long', 90, 5, { canGlueWidth: false }), piece('Square', 40, 10, { canGlueWidth: false })],
    [row('a', 'Pine', 96, 5.5, 8), row('b', 'Pine', 48, 11.25, 8)]);
  assert.deepEqual(lines(pine), [['a', 'buy', 1], ['b', 'buy', 1]]);

  // Owned and bought boards of one row stay two lines, each with its own limit.
  const own = plan(shelves(3), [row('a', 'Oak', 96, 5.5, 8, { quantity: 3, onHand: 1 })]);
  assert.deepEqual(lines(own), [['a', 'buy', 2], ['a', 'own', 1]]);

  // Rows without an id are still told apart.
  expectPlan(plan(shelves(2), [row(null, 'Oak', 96, 5.5, 5, { quantity: 1 }), row(null, 'Oak', 96, 5.5, 5, { quantity: 1 })]), 10, 2);
}

// CW26: boards show the pieces that were asked for, each under its own name, and nothing else.
{
  const drawn = r => r.boards.flatMap(b => b.pieces.map(p => p.piece.name)).sort();
  const laidOut = r => r.boards.flatMap(b => b.layout.map(i => i.name)).sort();
  const x6 = board('1x6', 96, 5.5, 8);

  const one = plan([piece('Shelf', 36, 5)], [x6]);
  assert.deepEqual([drawn(one), laidOut(one), one.totalCuts], [['Shelf'], ['Shelf'], 1]);

  // Two parts of one size keep their own names.
  const sides = plan([piece('Left side', 30, 5), piece('Right side', 30, 5)], [x6]);
  assert.deepEqual(drawn(sides), ['Left side', 'Right side']);
  assert.deepEqual(laidOut(sides), ['Left side', 'Right side']);

  // A glued panel: one drawn strip per strip used, marked as glued.
  const panel = plan([piece('Top', 30, 10.5)], [x6]);
  assert.deepEqual([drawn(panel), panel.totalCuts], [['Top', 'Top'], 2]);
  assert.ok(panel.boards[0].pieces.every(p => p.glueUp.stripCount === 2));
  assert.equal(panel.assignments[0].sourceStock, panel.boards[0].stock);

  // The turned piece is marked turned, the piece of the same cut size is not.
  const turned = plan([piece('Long', 30, 5), piece('Turned', 5, 30)], [x6]);
  const marks = Object.fromEntries(turned.boards.flatMap(b => b.pieces.map(p => [p.piece.name, p.rotated])));
  assert.deepEqual(marks, { Long: false, Turned: true });

  // No option uses a board that none of its pieces come from.
  const options = ilpOptimize([piece('Shelf', 36, 5)], [board('1x6', 96, 5.5, 8, { onHand: 10 })], createConstraints());
  for (const o of options) expectPlan(o, 0, 1);
}
// CW23: mixed layouts and glue-ups that the old list of patterns left out.
{
  const fixed = { canGlueWidth: false, grainSensitive: true };
  const sheet = board('ply', 96, 48, 45);
  // 40 + 28 + 28 in each of two columns.
  expectPlan(plan([piece('rail', 39.5, 5, { quantity: 2 }), piece('stile', 27.25, 5, { quantity: 4 })], [board('1x12', 96, 11.25, 18)]), 18, 1);
  // Two column widths, each twice; two sizes over many sheets.
  expectPlan(plan([piece('deep', 90, 14, { ...fixed, quantity: 2 }), piece('shallow', 90, 8, { ...fixed, quantity: 2 })], [sheet]), 45, 1);
  expectPlan(plan([piece('tall', 60, 23, { ...fixed, quantity: 20 }), piece('small', 34, 15, { ...fixed, quantity: 30 })], [sheet]), 450, 10);
  // Two rows, each ripped in its own way.
  const solid = { canGlueWidth: false };
  expectPlan(plan(
    [piece('a', 40, 20, solid), piece('b', 55, 12, solid), piece('c', 27, 11, { ...solid, quantity: 2 })],
    [board('p', 96, 23, 30)], { kerfWidth: 0, cutMargin: 0 },
  ), 30, 1);
  // The space below a column that ran out is used: 1x10 and 1x4, not two 1x8.
  expectPlan(plan(
    [piece('stile', 30, 2.5, { ...solid, quantity: 8 }), piece('rail', 12, 2.5, { ...solid, quantity: 8 })],
    [board('1x8', 96, 7.25, 11), board('1x4', 96, 3.5, 5.5), board('1x10', 96, 9.25, 14)],
  ), 19.5, 2);

  // Two short pieces under each other, beside a longer one that is scarce.
  const grain = { canGlueWidth: false, grainSensitive: true };
  expectPlan(plan(
    [piece('a', 47, 3, { ...grain, quantity: 4 }), piece('b', 59, 7, { ...grain, quantity: 2 }), piece('c', 12, 4, { ...grain, quantity: 2 })],
    [board('s', 117, 11, 4, { quantity: 2 })],
  ), 8, 2);

  // Four cheap strips, among many boards that make the panel from two.
  const wide = [5.5, 6, 6.5, 7.25, 7.5, 8, 8.5, 9, 9.25, 10].map((w, i) => board(`b${w}`, 96, w, 20 + i));
  expectPlan(plan([piece('panel', 90, 11.5)], [board('cheap', 96, 3.5, 2), ...wide]), 8, 4);
  // Strips limited to what the stock can give.
  expectPlan(plan([piece('panel', 90, 9)], [
    board('a', 96, 3.5, 5, { quantity: 2 }), board('b', 96, 3.5025, 6, { quantity: 1 }), board('c', 96, 3.5045, 50, { quantity: 1 }),
  ]), 16, 3);
}

// CW25: fewer boards only when the cost is really the same. Two short
// boards cost 2.0247, one long board 2.025.
{
  const hard = (...size) => board(...size, { type: 'hardwood' });
  const two = [piece('a', 30, 5, { quantity: 2, grainSensitive: true, canGlueWidth: false })];
  expectPlan(plan(two, [hard('short', 31, 5.5, 1.14), hard('long', 64, 11.25, 0.54)]), 2.02, 2);
}

// CW23: a panel cut whole from one board and glued from others is made once.
{
  const job = [[21, 5.5, 1], [57, 9.5, 3]].map(([l, w, quantity]) => piece(`${l}`, l, w, { quantity, grainSensitive: true }));
  const r = plan(job, [board('a', 96, 5.5, 8.41), board('b', 72, 5.5, 6.55), board('c', 120, 9.25, 12.09)]);
  assert.equal(r.assignments.length, 4);
}

// CW22: glue strips from what a board has left, down to the narrowest allowed.
{
  const short = (name, width, price, more) => board(name, 30, width, price, more);
  const legal = r => r.assignments.forEach(a => a.glueUp?.stripWidths.forEach(w => assert.ok(w >= 2 - 1e-9, `strip of ${w}`)));
  const expectStrips = (pieces, stock, cost, boards, constraints) => {
    const r = plan(pieces, stock, constraints);
    expectPlan(r, cost, boards);
    legal(r);
  };
  const noGlue = { canGlueWidth: false };
  // The third board is shared: 2 x 2.6875 + 0.125 = 5.5.
  expectStrips([piece('panel', 24, 7.6875, { quantity: 2 })], [short('1x6', 5.5, 5)], 15, 3);
  // Two offcuts make the third panel; 0.1 more and they do not.
  expectStrips([piece('panel', 24, 6.2, { quantity: 3 })], [short('1x6', 5.5, 5)], 20, 4);
  expectStrips([piece('panel', 24, 6.3, { quantity: 3 })], [short('1x6', 5.5, 5)], 25, 5);
  // A full-width strip would leave too narrow a rest, so both are ripped.
  expectStrips([piece('panel', 90, 6, { quantity: 2 })], [board('1x6', 96, 5.5, 8)], 24, 3);
  // The offcut beside a solid piece, exactly the narrowest strip.
  expectStrips([piece('a', 24, 8.625, noGlue), piece('b', 24, 7)], [short('1x12', 11.25, 10), short('1x6', 5.5, 5)], 15, 2);
  // The end of one board and the side of the other: nothing else is in stock.
  expectStrips(
    [piece('long', 66, 5, noGlue), piece('wide', 24, 8, noGlue), piece('panel', 24, 7.5)],
    [board('1x6', 96, 5.5, 9, { quantity: 1 }), short('1x12', 11.25, 10, { quantity: 1 })], 19, 2,
  );
  // No kerf and no narrowest strip: still ends.
  expectPlan(plan([piece('panel', 24, 7)], [short('1x6', 5.5, 5)], { kerfWidth: 0, minGlueStripWidth: 0 }), 10, 2);
  // Two tops from one sheet: 48, 48, and two of 12.5 side by side.
  expectStrips([piece('top', 30, 60, { quantity: 2, grainSensitive: true })], [board('ply', 96, 48, 45)], 45, 1);
}

// The space beside a block, and a second column of a width with other pieces.
{
  const noGlue = { canGlueWidth: false };
  const grain = { ...noGlue, grainSensitive: true };
  expectPlan(plan([piece('a', 46, 3.5, { ...grain, quantity: 3 }), piece('b', 40, 3.5, noGlue)], [board('1x12', 96, 11.25, 13)], { cutMargin: 0.25 }), 13, 1);
  expectPlan(plan([piece('a', 40, 16, { ...grain, quantity: 3 }), piece('b', 40, 16, noGlue)], [board('ply', 96, 48, 61.5)]), 61.5, 1);
  expectPlan(plan(
    [piece('a', 64, 8, { ...grain, quantity: 2 }), piece('b', 29, 15, { ...grain, quantity: 2 }), piece('c', 38, 15, { ...grain, quantity: 2 })],
    [board('ply', 96, 48, 41.5), board('half', 48, 48, 37.5)]), 41.5, 1);
  expectPlan(plan([piece('a', 22.5, 15, { ...grain, quantity: 3 }), piece('b', 27, 10, { ...noGlue, quantity: 3 })], [board('half', 48, 48, 30)], { cutMargin: 0 }), 30, 1);
  expectPlan(plan([piece('a', 20, 14, { ...noGlue, quantity: 3 }), piece('b', 42, 14, grain)], [board('half', 60, 30, 34.53, { quantity: 3 })]), 34.53, 1);
}

// Panels from sheets and boards together: leaving out the sheet is only one try.
{
  const grain = { grainSensitive: true };
  const stock = [board('half', 48, 48, 34), board('w24', 96, 24, 33), board('1x12', 96, 11.25, 18), board('1x6', 96, 5.5, 8)];
  expectPlan(plan([piece('a', 47, 8, { ...grain, quantity: 2 }), piece('b', 28, 12, { quantity: 2 }), piece('c', 22, 12, { ...grain, quantity: 3 })], stock), 42, 2);
  const more = [board('ply', 96, 48, 60), stock[0], stock[2], stock[3]];
  expectPlan(plan([piece('a', 46.5, 22.5, { quantity: 2 }), piece('b', 25, 10), piece('c', 28.5, 23, { ...grain, quantity: 3 })], more), 68, 2);
}

// More stock to choose from should not make a plan dearer, not even a sheet.
{
  const sheet = price => board('ply', 96, 48, price);
  const x6 = board('1x6', 30, 5.5, 5);
  const panels = [piece('panel', 24, 7.6875, { quantity: 2 })];
  expectPlan(plan(panels, [x6]), 15, 3);
  expectPlan(plan(panels, [x6, sheet(45)]), 15, 3);
  const boards = [[3.5, 5], [5.5, 8], [7.25, 11], [9.25, 15], [11.25, 20]].map(([w, price]) => board(`w${w}`, 96, w, price));
  const pieces = [piece('panel', 35, 15.875), piece('part', 10, 1.625, { canGlueWidth: false, grainSensitive: true })];
  expectPlan(plan(pieces, [...boards, sheet(55)]), 13, 2);
  const shelf = [piece('a', 18, 6.25), piece('b', 30, 10.25, { quantity: 3 }), piece('c', 48, 12.25), piece('d', 11, 9.75, { quantity: 4 })];
  const some = boards.filter(b => b.width !== 9.25);
  expectPlan(plan(shelf, some), 36, 6);
  expectPlan(plan(shelf, [...some, sheet(55)]), 36, 6);
}

// Strips that fit beside two different ones, and beside a part.
{
  const panels = [piece('panel', 30, 9.375, { quantity: 2, grainSensitive: true })];
  expectPlan(plan(panels, [board('1x4', 31, 3.5, 5), board('1x6', 31, 5.5, 8)]), 29, 4);
  const pieces = [piece('panel', 24, 14), piece('part', 24, 7, { canGlueWidth: false })];
  const stock = [board('long', 50, 11.25, 15), board('short', 30, 11.25, 8)];
  expectPlan(plan(pieces, stock, { cutMargin: 0.25 }), 15, 1);
}

// 'Fewer boards' is the cheapest plan with that many boards.
{
  const stock = [[1.5, 3], [2.5, 4.5], [3.5, 5.5], [5.5, 8], [7.25, 11], [9.25, 14], [11.25, 18]].map(([w, price]) => board(`w${w}`, 96, w, price));
  const fewer = pieces => ilpOptimize(pieces, stock, createConstraints({})).find(o => o.strategyName === 'Fewer boards');
  expectPlan(fewer([piece('a', 28, 5.5, { quantity: 2 }), piece('b', 75, 5, { quantity: 4 })]), 42, 3); // three 9.25 boards
  expectPlan(fewer([piece('a', 55, 2.5, { quantity: 2 }), piece('b', 56, 5, { grainSensitive: true }), piece('c', 26, 2.5, { quantity: 3 })]), 18.5, 2);
}

// Also where the long board costs far more.
{
  const options = ilpOptimize(
    [piece('a', 2, 2, { quantity: 20, canGlueWidth: false })], [board('short', 8, 2, 1), board('long', 10, 2, 100)],
    createConstraints({ kerfWidth: 0, cutMargin: 0 }),
  );
  assert.deepEqual(options.map(o => [o.totalCost, o.boards.length]), [[5, 5], [400, 4]]);
}

// A pause does not change the plan. A device so slow that the clock runs out
// does much less work, and still gets a whole plan.
{
  const stock = [[3.5, 5], [5.5, 8], [7.25, 11], [9.25, 15], [11.25, 20], [48, 55]].map(([w, price]) => board(`w${w}`, 96, w, price));
  const pieces = [
    piece('a', 28, 21.125, { quantity: 2 }), piece('b', 22, 2.25, { canGlueWidth: false, grainSensitive: true }),
    piece('c', 31, 4.75, { quantity: 2, canGlueWidth: false, grainSensitive: true }),
  ];
  const { now } = performance;
  const withPause = ms => {
    let calls = 0;
    performance.now = () => ((calls += 1) > 40 ? ms : 0);
    const result = plan(pieces, stock);
    performance.now = now;
    return { result, work: effort.spent };
  };
  const normal = withPause(0);
  assert.deepEqual(withPause(15000), normal);
  const slow = withPause(30000);
  assert.ok(slow.work < normal.work / 4, `${slow.work} of ${normal.work}`);
  assert.equal(slow.result.unassigned.length, 0);
}

// Large quantities are laid out many boards at a time.
{
  const many = { quantity: 20000, canGlueWidth: false };
  const r = plan([piece('a', 30, 5, many), piece('b', 20, 3, many)], [board('1x6', 96, 5.5, 8)]);
  assert.equal(r.unassigned.length, 0);
  assert.ok(effort.spent < 5e6, `${effort.spent}`);
}

// Only the wide boards can hold all pieces, and the narrow ones run out.
{
  const pieces = [piece('a', 71, 25, { quantity: 2 }), piece('b', 38, 9, { quantity: 3 }), piece('c', 77, 22, { grainSensitive: true })];
  const stock = [board('narrow', 96, 24, 34.5, { quantity: 2 }), board('wide', 96, 48, 89, { quantity: 3 })];
  expectPlan(plan(pieces, stock, { cutMargin: 0 }), 178, 2);
}

// Every option makes as many pieces as possible, also in a large job.
{
  const noGlue = { canGlueWidth: false };
  const grain = { grainSensitive: true };
  const pieces = [
    piece('a', 23, 4, { ...noGlue, quantity: 4 }), piece('b', 39, 5.375, { quantity: 4 }), piece('c', 34, 4.875, { ...noGlue, ...grain }),
    piece('d', 51, 10.125, { quantity: 2 }), piece('e', 18, 4.375, { ...noGlue, quantity: 4 }), piece('f', 15, 9, { ...noGlue, quantity: 4 }),
    piece('g', 12, 2.25, { quantity: 4 }), piece('h', 36, 4, { quantity: 2 }), piece('i', 52, 7.5, { quantity: 2 }),
  ];
  const stock = [
    board('a', 72, 3.5, 3.75), board('b', 96, 5.5, 7.5), board('c', 96, 7.25, 11.75), board('d', 120, 9.25, 20), board('e', 96, 48, 62),
  ];
  for (const o of ilpOptimize(pieces, stock, createConstraints({}))) assert.equal(o.unassigned.length, 0, o.strategyName);
}

// A piece that no board can hold does not keep the search going.
{
  const pieces = Array.from({ length: 12 }, (_, i) => piece(`p${i}`, 14 + 4.5 * i, 3 + (i * 5) % 11, { quantity: 1 + i % 4 }));
  const stock = [[3.5, 5], [5.5, 8], [7.25, 11], [9.25, 15], [48, 55]].map(([w, price]) => board(`w${w}`, 96, w, price));
  plan(pieces, stock);
  const usual = effort.spent;
  const r = plan([...pieces, piece('too long', 200, 5)], stock);
  assert.deepEqual(r.unassigned.map(p => p.name), ['too long']);
  assert.ok(effort.spent < 2 * usual, `${effort.spent} instead of ${usual}`);
}

// The search stops after the same work, not at the same time: twice the same plan.
{
  const pieces = [piece('a', 40, 5, { quantity: 4 }), piece('b', 20, 8, { quantity: 3 })];
  const stock = [[1.5, 3], [2.5, 4.5], [3.5, 5.5], [5.5, 8], [7.25, 11]].map(([w, price]) => board(`w${w}`, 96, w, price));
  // The order of the rows does not matter either.
  const shape = r => r.boards.map(b => [b.stock.name, b.layout]);
  assert.deepEqual(shape(plan(pieces, stock)), shape(plan([...pieces].reverse(), [...stock].reverse())));
}

// CW23: small jobs that the first version of the search made dearer.
{
  // [quantity, length, width, may be glued, grain] and [length, width, price, quantity, owned]
  const job = (pieces, stock) => [
    pieces.map(([quantity, l, w, glue, grain], i) => piece(`p${i}`, l, w, { quantity, canGlueWidth: !!glue, grainSensitive: !!grain })),
    stock.map(([l, w, price, quantity = null, onHand = 0], i) => board(`s${i}`, l, w, price, { quantity, onHand })),
  ];
  const cases = [
    [87.5, [[3, 23, 19], [2, 24, 21], [1, 72, 14]], [[96, 48, 87.5]]],
    [31.74, [[3, 66, 5.5, 1, 1]], [[96, 11.25, 15.87, 3], [48, 3.5, 2.78]]],
    [20.06, [[2, 96, 3.5, 1, 1], [2, 30, 4.5, 1], [1, 96, 3, 1]], [[96, 11.25, 22.9, 1], [96, 11.25, 20.06, null, 1]]],
    [26.2, [[3, 26, 5, 1], [1, 29, 4, 1], [3, 50, 6.5, 1, 1]], [[48, 3.5, 1.91, null, 1], [96, 11.25, 13.1]]],
    // A piece and the same piece turned are one piece.
    [8, [[1, 21, 20], [1, 24, 12], [1, 22, 48, 0, 1]].map(([q, l, w, ...m]) => [q, w, l, ...m]), [[96, 24, 8, 1]]],
    // Two side by side and two under each other are not four.
    [0, [[1, 43, 10, 0, 1], [2, 19, 10]], [[60, 30, 32.19, null, 1], [60, 30, 36.82, 2]]],
  ];
  for (const [cost, ...rows] of cases) {
    const [pieces, stock] = job(...rows);
    const r = plan(pieces, stock);
    assert.deepEqual([r.totalCost, r.unassigned.length], [cost, 0]);
  }
  // Very large quantities.
  expectPlan(plan([piece('a', 90, 5, { quantity: 200000 })], [board('1x6', 96, 5.5, 8)]), 1600000, 200000);
}

// The lower limit is never above a plan that exists, also where stock runs out.
{
  let seed = 3;
  const random = (from, to) => from + Math.floor((seed = (seed * 48271) % 2147483647) / 2147483647 * (to - from + 1));
  for (let n = 0; n < 150; n++) {
    const pieces = Array.from({ length: random(2, 3) }, (_, i) => piece(`p${i}`, random(6, 96), random(3, 30), {
      canGlueWidth: random(0, 2) === 0, grainSensitive: random(0, 1) === 1,
    }));
    const stock = [[96, 48, 0, 1], [96, 12, 1, 2]].map(([l, w, paid, quantity], i) => board(`s${i}`, l, w, paid * random(5, 40), { quantity }));
    const constraints = createConstraints({ kerfWidth: 0.25 });
    const goal = {
      boardCost: s => s.price, glueCost: 0, glue: true, missingCost: 1000,
      better: (a, b) => a.score < b.score, reaches: () => false,
    };
    const search = new Search(pieces, stock, constraints);
    const limit = search.lowerLimit(search.relax(search.start(), goal, {}), goal);
    const { score } = search.cheapest(goal, 50);
    assert.ok(limit <= score + 1e-6, `limit ${limit} above a plan of ${score}`);
  }
}

console.log('test-plan-rules: all passed');
