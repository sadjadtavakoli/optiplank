// Product rules the plan must follow: kerf, cut margin and glue joints.
import assert from 'node:assert/strict';
import { ilpOptimize } from '../js/ilp-optimizer.js';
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
console.log('test-plan-rules: all passed');
