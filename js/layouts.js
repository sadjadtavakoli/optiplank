import { fits, countFit } from './geometry.js';

// Finds the most valuable way to cut one board.
//
// All cuts are straight and go from edge to edge: the board is crosscut into
// rows, each row is ripped into columns, each column is crosscut into blocks.
// A block is one item, or several of the same item side by side.
//
// item: { width, length, worth, max, ... }. `length` includes the saw cut after
// it, and so does the `length` given for the board. `max` is how many are useful.

// Every item, and every number of it that fits side by side. Narrowest first.
function blocksOf(items, boardWidth, kerf) {
  const blocks = [];
  for (const item of items) {
    const stock = { item, left: item.max };
    const most = Math.min(item.max, countFit(boardWidth + kerf, item.width + kerf));
    for (let across = 1; across <= most; across++) {
      blocks.push({
        stock, across, length: item.length, worth: item.worth * across,
        width: item.width * across + kerf * (across - 1),
      });
    }
  }
  return blocks.sort((a, b) => a.width - b.width);
}

// ── Filling one direction ─────────────────────
// Every useful way to fill up to `capacity`: a list with growing size and growing
// worth. Each entry points back to how it was made: { size, worth, from, choice, count }.
const EMPTY = [{ size: 0, worth: 0, from: null, choice: null, count: 0 }];

// The fills with one more of `choice`.
function oneMore(fills, choice, capacity) {
  const next = [];
  for (const fill of fills) {
    const size = fill.size + choice.size;
    if (!fits(size, capacity)) break;
    const again = fill.choice === choice;
    next.push({ size, worth: fill.worth + choice.worth, from: again ? fill.from : fill, choice, count: again ? fill.count + 1 : 1 });
  }
  return next;
}

// The fills with 1 up to choice.max more of `choice`.
function withChoice(fills, choice, capacity) {
  let result = [];
  let layer = fills;
  for (let count = 1; count <= choice.max && layer.length > 0; count++) {
    const next = oneMore(layer, choice, capacity);
    result = mergeUseful(result, next);
    layer = next.filter(fill => fill.useful);
  }
  return result;
}

const addChoice = (fills, choice, capacity) => mergeUseful(fills, withChoice(fills, choice, capacity));

// Drop a fill when another one is as small and worth as much. The rest of them
// are marked useful.
function mergeUseful(a, b) {
  const merged = [];
  let worth = -1;
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    const takeA = j >= b.length || (i < a.length && (a[i].size < b[j].size || (a[i].size === b[j].size && a[i].worth >= b[j].worth)));
    const fill = takeA ? a[i++] : b[j++];
    if (fill.worth > worth + 1e-9) {
      fill.useful = true;
      merged.push(fill);
      worth = fill.worth;
    }
  }
  return merged;
}

function bestFill(fills, capacity) {
  let low = 0;
  let high = fills.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (fits(fills[mid].size, capacity)) low = mid;
    else high = mid - 1;
  }
  return fills[low];
}

function choicesOf(fill) {
  const list = [];
  for (let f = fill; f.choice; f = f.from) list.push([f.choice, f.count]);
  return list;
}

// ── Columns, rows, board ──────────────────────
// For each column width: every useful stack of blocks no wider than that (fills),
// and of those the ones with a block that needs the full width (own).
function stacksByWidth(blocks, length) {
  const stacks = [];
  let fills = EMPTY;
  for (const block of blocks) { // narrowest first
    const max = Math.min(Math.floor(block.stock.left / block.across), countFit(length, block.length));
    if (max < 1) continue;
    const choice = { size: block.length, worth: block.worth, max, block };
    let stack = stacks[stacks.length - 1];
    if (stack?.width !== block.width) {
      stack = { width: block.width, own: [] };
      stacks.push(stack);
    }
    const withIt = withChoice(fills, choice, length);
    stack.own = mergeUseful(stack.own, withIt);
    fills = mergeUseful(fills, withIt);
    stack.fills = fills;
  }
  return stacks;
}

// How many of each item a column takes, and a row of columns.
function countStack(stack, times = 1, counts = new Map()) {
  for (const [{ block: { stock, across } }, n] of choicesOf(stack)) counts.set(stock, (counts.get(stock) || 0) + across * n * times);
  return counts;
}

function countRow(row, times = 1, counts = new Map()) {
  for (const [{ stack }, n] of choicesOf(row)) countStack(stack, n * times, counts);
  return counts;
}

// How many times there are enough items left for that.
const enoughFor = counts => Math.min(...[...counts].map(([stock, n]) => Math.floor(stock.left / n)));

// The best columns for a row of this height.
function bestRow(stacks, height, width, kerf, relaxed) {
  let fills = EMPTY;
  let previous = 0;
  for (const { width: w, fills: stackFills, own } of stacks) {
    let stack = bestFill(stackFills, height);
    if (stack.worth <= previous + 1e-9) {
      // A narrower column holds as much. It may run out, so also offer this
      // width with the best block that needs it.
      if (relaxed || !fits(own[0].size, height)) continue;
      stack = bestFill(own, height);
    }
    previous = Math.max(previous, stack.worth);
    const room = countFit(width + kerf, w + kerf);
    const max = relaxed ? room : Math.min(room, Math.max(1, enoughFor(countStack(stack))));
    fills = addChoice(fills, { size: w + kerf, worth: stack.worth, max, width: w, stack }, width + kerf);
  }
  return fills[fills.length - 1];
}

// The best way to split the board into rows: { worth, rows: [height, ...] }.
function bestRows(blocks, board, kerf, relaxed) {
  const stacks = stacksByWidth(blocks, board.length);
  const memo = new Map();
  const row = height => {
    const key = Math.round(height * 1000);
    if (!memo.has(key)) memo.set(key, bestRow(stacks, height, board.width, kerf, relaxed));
    return memo.get(key);
  };
  const sideBySide = stacks.length > 0 && fits(2 * stacks[0].width + kerf, board.width);
  if (!sideBySide) return { worth: row(board.length).worth, rows: [board.length] };

  const heights = new Map();
  for (const { length, stock } of blocks) {
    if (stock.left <= 0) continue;
    for (let h = length, n = 0; n < 2 && fits(h, board.length); h += length, n++) heights.set(Math.round(h * 1000), h);
  }
  let fills = EMPTY;
  for (const height of [...heights.values()].sort((a, b) => a - b)) {
    const columns = row(height);
    const { worth } = columns;
    if (worth <= bestFill(fills, height).worth + 1e-9) continue; // lower rows do as well
    const room = countFit(board.length, height);
    const max = relaxed ? room : Math.min(room, Math.max(1, enoughFor(countRow(columns))));
    fills = addChoice(fills, { size: height, worth, max, height, columns }, board.length);
  }
  // Rows chosen apart can count on the same item, so see what is really there.
  const worthOf = (fill, rest) => {
    if (relaxed) return fill.worth + rest.worth;
    const counts = countRow(rest);
    for (const [{ columns }, n] of choicesOf(fill)) countRow(columns, n, counts);
    return [...counts].reduce((sum, [stock, n]) => sum + stock.item.worth * Math.min(n, stock.left), 0);
  };
  let best = { worth: worthOf(EMPTY[0], row(board.length)), rows: [board.length] };
  for (const fill of fills) {
    const rest = row(board.length - fill.size);
    if (fill.worth + rest.worth <= best.worth + 1e-9) continue;
    const worth = worthOf(fill, rest);
    if (worth > best.worth + 1e-9) {
      best = { worth, rows: choicesOf(fill).flatMap(([c, n]) => Array(n).fill(c.height)).concat(board.length - fill.size) };
    }
  }
  return best;
}

// No layout of this board can be worth more than this.
export function worthLimit(board, items, kerf) {
  return bestRows(blocksOf(items, board.width, kerf), board, kerf, true).worth;
}

// A very good layout: [{ item, x, y }, ...], x across the board and y along it.
// Rows and columns are chosen together, then cut one by one; what is then left
// of the row, and of the board, is planned again.
export function bestLayout(board, items, kerf) {
  const blocks = blocksOf(items, board.width, kerf);
  const cuts = [];
  for (let y = 0; ;) {
    const rest = { width: board.width, length: board.length - y };
    const plan = bestRows(blocks, rest, kerf, false);
    if (plan.worth <= 1e-9) return cuts;
    y += cutRow(blocks, plan.rows[0], board.width, kerf, y, cuts);
  }
}

// Cuts one row into `cuts` and returns the length it used.
function cutRow(blocks, height, width, kerf, y, cuts) {
  let used = 0;
  for (let x = 0; ;) {
    const columns = choicesOf(bestRow(stacksByWidth(blocks, height), height, width - x, kerf, false));
    if (columns.length === 0) return used;
    const inOrder = columns.sort((a, b) => b[0].worth - a[0].worth).flatMap(([column, n]) => Array(n).fill(column));
    for (const column of inOrder) {
      // The columns before this one may have used up its items: then plan again.
      if (column !== inOrder[0] && enoughFor(countStack(column.stack)) < 1) break;
      used = Math.max(used, cutColumn(column.stack, x, y, kerf, cuts));
      x += column.width + kerf;
    }
  }
}

// Cuts one column and returns the length it used.
function cutColumn(stack, x, y, kerf, cuts) {
  let length = 0;
  for (const [{ block: { stock, across, length: size } }, times] of choicesOf(stack)) {
    for (let t = 0; t < times && stock.left >= across; t++) {
      for (let a = 0; a < across; a++) cuts.push({ item: stock.item, x: x + a * (stock.item.width + kerf), y: y + length });
      stock.left -= across;
      length += size;
    }
  }
  return length;
}
