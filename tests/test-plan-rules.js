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
console.log('test-plan-rules: all passed');
