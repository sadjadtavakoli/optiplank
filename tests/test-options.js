// CW25: which options are offered, and in which order.
import assert from 'node:assert/strict';
import { ilpOptimize } from '../js/ilp-optimizer.js';
import { createNeededPiece, createStockItem, createConstraints } from '../js/models.js';

const piece = (name, length, width, more = {}) => createNeededPiece({ name, length, width, thickness: 0.75, ...more });
const board = (name, length, width, price, more = {}) => createStockItem({ id: name, name, type: 'dimensional', length, width, thickness: 0.75, price, ...more });
const solid = { canGlueWidth: false };
// [name, cost, boards, glued?] of every option
const options = (pieces, stock) => ilpOptimize(pieces, stock, createConstraints())
  .map(o => [o.strategyName, o.totalCost, o.boards.length, o.assignments.some(a => a.glueUp)]);

// Fewer boards is offered when it costs more, not only on a tie.
assert.deepEqual(
  options([piece('shelf', 30, 5, { ...solid, quantity: 3 })], [board('short', 36, 5.5, 3), board('long', 96, 5.5, 10)]),
  [['Optimal', 9, 3, false], ['Fewer boards', 10, 1, false]],
);

// Three different answers.
assert.deepEqual(
  options(
    [piece('p', 24, 10, { quantity: 2 })],
    [board('1x6', 30, 5.5, 4), board('1x6 long', 110, 5.5, 20), board('1x12', 30, 11.25, 15)],
  ),
  [['Optimal', 16, 4, true], ['Fewer boards', 20, 1, true], ['No glue-ups', 30, 2, false]],
);

// The no-glue plan survives when a solid part has the size of a glue strip.
assert.deepEqual(
  options([piece('panel', 24, 10), piece('rail', 24, 5, solid)], [board('1x6', 55, 5.5, 8), board('1x12', 55, 11.25, 18)]),
  [['Optimal', 16, 2, true], ['No glue-ups', 18, 1, false]],
);

// The no-glue plan with the fewest boards is one option, not two.
assert.deepEqual(
  options([piece('p', 90, 10)], [board('1x6', 96, 5.5, 8), board('1x12', 96, 11.25, 30)]),
  [['Optimal', 16, 2, true], ['No glue-ups', 30, 1, false]],
);

// Free boards are no reason to use more of them, and identical rows give one option.
assert.deepEqual(options([piece('p', 24, 5)], [board('a', 96, 5.5, 8, { onHand: 10 })]), [['Optimal', 0, 1, false]]);
assert.deepEqual(options([piece('p', 31, 1.5, solid)], [board('a', 96, 5.5, 8), board('a', 96, 5.5, 8)]), [['Optimal', 8, 1, false]]);

// Equal cost: fewer boards first, then no glue.
assert.deepEqual(
  options([piece('p', 30, 5, { ...solid, quantity: 2 })], [board('short', 36, 5.5, 4), board('long', 96, 5.5, 8)]),
  [['Optimal', 8, 1, false]],
);
assert.deepEqual(
  options([piece('p', 90, 10)], [board('1x6', 96, 5.5, 9), board('1x12', 96, 11.25, 18)]),
  [['Optimal', 18, 1, false]],
);
assert.deepEqual( // one board either way: two strips of it, or one turned part
  options([piece('p', 10, 40)], [board('1x12', 96, 11.25, 8)]),
  [['Optimal', 8, 1, false]],
);

console.log('test-options: all passed');
