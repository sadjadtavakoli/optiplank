// One board at a time: layouts are valid, and never worth more than the limit.
import assert from 'node:assert/strict';
import { bestLayout, worthLimit } from '../js/layouts.js';

const kerf = 0.125;
const E = 1e-6;
const board = { width: 48, length: 96 + kerf };
let row = 0;
const item = (width, length, worth, max) => ({ row: row++, width, length: length + kerf, worth, max });
const worthOf = cuts => cuts.reduce((sum, c) => sum + c.item.worth, 0);

// Can be cut apart with straight cuts from edge to edge, one kerf each.
function separable(cuts) {
  if (cuts.length < 2) return true;
  for (const [at, size] of [['x', c => c.item.width + kerf], ['y', c => c.item.length]]) {
    const parts = [];
    let end = -Infinity;
    for (const cut of [...cuts].sort((a, b) => a[at] - b[at])) {
      if (cut[at] >= end - E) parts.push([]);
      parts[parts.length - 1].push(cut);
      end = Math.max(end, cut[at] + size(cut));
    }
    if (parts.length > 1) return parts.every(separable);
  }
  return false;
}

let seed = 7;
const random = (from, to) => from + (seed = (seed * 48271) % 2147483647) / 2147483647 * (to - from);
for (let job = 0; job < 150; job++) {
  const items = [];
  for (let n = Math.ceil(random(0, 8)); n > 0; n--) {
    const [w, l] = [Math.round(random(2, 40) * 2) / 2, Math.round(random(3, 90) * 2) / 2];
    items.push(item(w, l, w * l * random(0.6, 1.4), Math.ceil(random(0, 9))));
  }
  items.sort((a, b) => a.width - b.width);
  const cuts = bestLayout(board, items, kerf);
  for (const { item: i, x, y } of cuts) {
    assert.ok(x >= 0 && y >= 0 && x + i.width <= board.width + E && y + i.length <= board.length + E, 'inside the board');
  }
  for (const i of items) assert.ok(cuts.filter(c => c.item === i).length <= i.max, 'no more than useful');
  assert.ok(separable(cuts), 'straight cuts');
  assert.ok(worthOf(cuts) <= worthLimit(board, items, kerf) + E, 'within the limit');
}

// A column whose piece runs out is filled with another one: three columns of
// 30.5 stiles take all 8, and two rails fit below the last.
{
  const cuts = bestLayout({ width: 9.25, length: 96 + kerf }, [item(3, 30.5, 1, 8), item(3, 12.5, 0.3, 8)], kerf);
  assert.ok(Math.abs(worthOf(cuts) - 8.6) < E);
}

// One piece is not counted for two rows: the strip beside it is worth more.
{
  const cuts = bestLayout({ width: 11.25, length: 96 + kerf }, [item(3.5, 67.5, 5.5, 20), item(7.5, 47.5, 18, 1)], kerf);
  assert.equal(worthOf(cuts), 23.5);
}

// A piece and the same piece turned share their number.
{
  const upright = item(20, 30, 1, 3);
  const cuts = bestLayout(board, [upright, { ...upright, width: 30, length: 20 + kerf }], kerf);
  assert.equal(cuts.length, 3);
}

// Nothing to cut, or nothing that fits.
assert.deepEqual(bestLayout(board, [], kerf), []);
assert.equal(worthLimit(board, [item(49, 10, 1, 1)], kerf), 0);
console.log('test-layouts: all passed');
