import assert from 'node:assert/strict';
import { LinearProgram } from '../js/simplex.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

// Cutting stock: 97 pieces of 45 and 610 of 36 from boards of 100.
{
  const missing = i => ({ cost: 1000, entries: [[i, 1]] });
  const lp = new LinearProgram([97, 610], [missing(0), missing(1)]);
  lp.solve();
  near(lp.cost, 707000);
  lp.add({ cost: 1, entries: [[0, 2]] });
  lp.add({ cost: 1, entries: [[1, 2]] });
  lp.solve();
  near(lp.cost, 48.5 + 305);
  near(lp.prices[0], 0.5);
  // A better column, added later, is picked up from where it stopped.
  lp.add({ cost: 1, entries: [[0, 1], [1, 2]] });
  lp.solve();
  near(lp.cost, 305); // 97 mixed boards, 208 with two of 36
  near(lp.amounts()[4], 97);
}

// A limit (slack start) and a surplus start with a negative right side.
{
  const lp = new LinearProgram([5, 2, -1], [
    { cost: 100, entries: [[0, 1]] }, { cost: 0, entries: [[1, 1]] }, { cost: 0, entries: [[2, -1]] },
  ]);
  lp.add({ cost: 1, entries: [[0, 1], [1, 1]] }); // cheap, at most 2
  lp.add({ cost: 3, entries: [[0, 1]] });
  lp.solve();
  near(lp.cost, 2 * 1 + 3 * 3);
  near(lp.prices[0], 3);
  near(lp.prices[1], -2);
}

// A program known to cycle with the plain rule (Beale) ends.
{
  const slack = i => ({ cost: 0, entries: [[i, 1]] });
  const lp = new LinearProgram([0, 0, 1], [slack(0), slack(1), slack(2)]);
  lp.add({ cost: -0.75, entries: [[0, 0.25], [1, 0.5]] });
  lp.add({ cost: 20, entries: [[0, -8], [1, -12]] });
  lp.add({ cost: -0.5, entries: [[0, -1], [1, -0.5], [2, 1]] });
  lp.add({ cost: 6, entries: [[0, 9], [1, 3]] });
  lp.solve();
  near(lp.cost, -1.25);
}
console.log('test-simplex: all passed');
