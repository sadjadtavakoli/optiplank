// CW27: every price in the results pane is the real cost of the board.
import assert from 'node:assert/strict';
import { makeDoc, allText } from './_mockdom.js';
import { renderResults } from '../js/ui.js';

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

console.log('test-results-pane: all passed');
