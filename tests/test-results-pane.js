// CW27: every price in the results pane is the real cost of the board.
import assert from 'node:assert/strict';
import { makeDoc, allText } from './_mockdom.js';
import { renderResults } from '../js/ui.js';
import { planCost } from '../js/cost.js';

const oak = { id: 'oak', name: 'Oak 4/4', type: 'hardwood', length: 96, width: 6, thickness: 1, price: 8 };
const pine = { id: 'pine', name: '1x6', type: 'dimensional', length: 30, width: 5.5, thickness: 0.75, price: 4 };

function render(stockCounts, totalCost) {
  const mounts = {};
  const doc = makeDoc();
  for (const id of ['cost-hero', 'solution-tabs', 'board-diagrams', 'shopping-list']) mounts[id] = doc.createElement('div');
  globalThis.document = {
    ...doc,
    createElementNS: (_ns, tag) => doc.createElement(tag),
    getElementById: id => mounts[id] ?? null,
  };
  const purchases = stockCounts.map(([stock, quantity]) => ({ stock, quantity }));
  const boards = purchases.flatMap(p => Array.from({ length: p.quantity }, () => ({ stock: p.stock, pieces: [] })));
  renderResults(doc.createElement('div'), [{ totalCost, totalCuts: 0, purchases, boards, assignments: [], unassigned: [] }]);
  const shop = mounts['shopping-list'];
  return {
    text: allText(shop),
    lines: shop.children.filter(c => c.className.startsWith('shopping-list-row')).map(r => r.children.map(allText)),
    hero: allText(mounts['cost-hero']),
    tabs: allText(mounts['solution-tabs']),
    boards: mounts['board-diagrams'].children.map(allText),
  };
}

// --- Hardwood: price per board-foot × 4 board-feet, in the list and on the diagram (SC-196)
{
  const r = render([[oak, 1]], 32);
  assert.deepEqual(r.lines, [['1× Oak 4/4 · 96" × 6" × 1"', '$32.00']]);
  assert.match(r.boards[0], /\$32\.00/);
  assert.doesNotMatch(r.text, /Rounding/);
}

// --- Fractional board-feet: the single line equals the total (SC-198, SC-213)
{
  const cherry = { ...oak, name: 'Cherry', length: 37, width: 5.25, thickness: 0.75, price: 7.35 };
  assert.deepEqual(render([[cherry, 3]], 22.31).lines[0][1], '$22.31');
  const ash = { ...oak, name: 'ash', length: 48, width: 4, thickness: 1, price: 5.99 };
  assert.deepEqual(render([[ash, 7]], 55.91).lines[0][1], '$55.91');
}

// --- A half-cent rounds the same way in the line, the diagram and the total
{
  const r = render([[{ ...oak, length: 48, width: 4.5, price: 5.99 }, 1]], 8.99);
  assert.equal(r.lines[0][1], '$8.99');
  assert.match(r.boards[0], /\$8\.99/);
}

// --- Owned boards are free; bought boards of the same stock are not
{
  const ownedOak = { ...oak, price: 0, isOwned: true };
  const r = render([[ownedOak, 1], [oak, 1], [pine, 2]], 40);
  assert.deepEqual(r.lines.map(l => l[1]), ['$0.00', '$32.00', '$8.00']);
  assert.match(r.boards[0], /free/);
  assert.match(r.boards[2], /\$4\.00/);
}

// --- Every plan cost shown is the sum of the rounded lines
{
  const a = { ...oak, id: 'a', name: 'OakA', length: 48, width: 4.5, thickness: 1, price: 5.99 };
  const b = { ...oak, id: 'b', name: 'OakB', length: 48, width: 4.5, thickness: 2, price: 2.995 };
  const r = render([[a, 1], [b, 1]], 17.97);
  assert.deepEqual(r.lines.map(l => l[1]), ['$8.99', '$8.99']);
  for (const where of ['hero', 'tabs', 'text']) assert.match(r[where], /\$17\.98/, where);
  assert.doesNotMatch(r.hero + r.tabs + r.text, /17\.97/);
  assert.equal(planCost({ boards: [{ stock: a }, { stock: b }] }), 17.98);
  const cherry = { ...oak, length: 37, width: 5.25, thickness: 0.75, price: 7.35 };
  assert.equal(planCost({ boards: [1, 2, 3].map(() => ({ stock: cherry })) }), 22.31, 'rounded per line, not per board');
  assert.equal(planCost({ boards: [] }), 0);
}

// --- Same name and price, different sizes: two lines, each with its own size (SC-366)
{
  const r = render([[{ ...pine, id: 'x', length: 96 }, 1], [{ ...pine, id: 'y', length: 48 }, 1]], 8);
  assert.deepEqual(r.lines.map(l => l[0]), ['1× 1x6 · 96" × 5.5" × 0.75"', '1× 1x6 · 48" × 5.5" × 0.75"']);
}

console.log('test-results-pane: all passed');
