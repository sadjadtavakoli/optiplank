import { fits, countFit } from './geometry.js';
import { effort } from './effort.js';

const MAX_HEIGHTS = 300;

// Finds the most valuable way to cut one board.
//
// All cuts are straight and go from edge to edge: the board is crosscut into
// rows, each row is ripped into columns, each column is crosscut into blocks.
// A block is one item, or several of the same item side by side.
//
// item: { row, width, length, worth, max, strip, ... }. Items with the same `row`
// are one piece, upright and turned, and share `max`. A glue strip gets its own
// column, so strips are not tried side by side in one block. `length` includes
// the saw cut after it, and so does the `length` given for the board. `max` is
// how many are useful.

// Every item, and every number of it that fits side by side. Narrowest first.
function blocksOf(items, boardWidth, kerf) {
  const blocks = [];
  const supplies = new Map();
  for (const item of items) {
    if (!supplies.has(item.row)) supplies.set(item.row, { left: item.max, worth: item.worth });
    const supply = supplies.get(item.row);
    const most = item.strip ? 1 : Math.min(item.max, countFit(boardWidth + kerf, item.width + kerf));
    for (let across = 1; across <= most; across++) {
      blocks.push({
        item, supply, across, length: item.length, worth: item.worth * across,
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
  effort.spent += 2 * next.length + 2;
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
  effort.spent += a.length + b.length;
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
function stacksByWidth(blocks, length, widest) {
  const stacks = [];
  let fills = EMPTY;
  for (const block of blocks) { // narrowest first
    if (!fits(block.width, widest)) break;
    const max = Math.min(Math.floor(block.supply.left / block.across), countFit(length, block.length));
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
  for (const [{ block: { supply, across } }, n] of choicesOf(stack)) counts.set(supply, (counts.get(supply) || 0) + across * n * times);
  return counts;
}

function countRow(row, times = 1, counts = new Map()) {
  for (const [{ stack }, n] of choicesOf(row)) countStack(stack, n * times, counts);
  return counts;
}

// What they are worth, without those that are no longer there.
const worthThere = counts => [...counts].reduce((sum, [supply, n]) => sum + supply.worth * Math.min(n, supply.left), 0);

// How many times there are enough items left for that.
const enoughFor = counts => Math.min(...[...counts].map(([supply, n]) => Math.floor(supply.left / n)));

// The best stack for one more column of a width, after `times` of the best one.
function nextStack(fills, height, taken, times) {
  let best = { worth: 0, stack: null };
  for (let i = fills.indexOf(bestFill(fills, height)); i > 0 && fills[i].worth > best.worth + 1e-9; i--) {
    const worth = [...countStack(fills[i])].reduce((sum, [supply, n]) => sum
      + supply.worth * Math.max(0, Math.min(n, supply.left - times * (taken.get(supply) || 0))), 0);
    if (worth > best.worth + 1e-9) best = { worth, stack: fills[i] };
  }
  return best;
}

// The best columns for a row of this height.
function bestRow(stacks, height, width, kerf, relaxed) {
  let fills = EMPTY;
  let previous = 0;
  for (const { width: w, fills: stackFills, own } of stacks) {
    let stack = bestFill(stackFills, height);
    let counts = relaxed ? null : countStack(stack);
    let worth = relaxed ? stack.worth : worthThere(counts);
    if (worth <= previous + 1e-9) {
      // A narrower column holds as much. It may run out, so also offer this
      // width with the best block that needs it.
      if (relaxed || !fits(own[0].size, height)) continue;
      stack = bestFill(own, height);
      counts = countStack(stack);
      worth = worthThere(counts);
    }
    previous = Math.max(previous, worth);
    const room = countFit(width + kerf, w + kerf);
    const max = relaxed ? room : Math.min(room, Math.max(1, enoughFor(counts)));
    fills = addChoice(fills, { size: w + kerf, worth, max, width: w, stack }, width + kerf);
    if (relaxed || max === room) continue;
    // That one runs out before the row is full, so also offer the next best.
    const next = nextStack(stackFills, height, counts, max);
    if (next.worth > 1e-9) fills = addChoice(fills, { size: w + kerf, worth: next.worth, max: 1, width: w, stack: next.stack }, width + kerf);
  }
  return fills[fills.length - 1];
}

// Heights a row can have: lengths stacked on each other, lowest first. All of
// them, or only those of one length repeated up to `times`.
function rowHeights(blocks, room, times) {
  const lengths = [...new Set(blocks.filter(b => b.supply.left > 0).map(b => b.length))];
  const heights = new Map();
  const add = height => {
    const key = Math.round(height * 1000);
    if (!fits(height, room) || heights.has(key)) return false;
    heights.set(key, height);
    return true;
  };
  if (times < Infinity) {
    for (const length of lengths) for (let n = 1; n <= times; n++) add(n * length);
  } else {
    for (const open = [0]; open.length > 0 && heights.size <= MAX_HEIGHTS;) {
      const height = open.pop();
      for (const length of lengths) if (add(height + length)) open.push(height + length);
    }
  }
  return [...heights.values()].sort((a, b) => a - b);
}

// The best way to split the board into rows: { worth, rows: [height, ...] }.
function bestRows(blocks, board, kerf, relaxed) {
  const stacks = stacksByWidth(blocks, board.length, board.width);
  const memo = new Map();
  const row = height => {
    const key = Math.round(height * 1000);
    if (!memo.has(key)) memo.set(key, bestRow(stacks, height, board.width, kerf, relaxed));
    return memo.get(key);
  };
  const sideBySide = stacks.length > 0 && fits(2 * stacks[0].width + kerf, board.width);
  if (!sideBySide) return { worth: row(board.length).worth, rows: [board.length] };

  const heights = rowHeights(blocks, board.length, relaxed ? Infinity : 2);
  let fills = EMPTY;
  for (const height of heights) {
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
    return worthThere(counts);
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

// No layout of this board is worth more than this, except now and then one that
// fills the space beside a block very well. Infinity when there are too many
// possible rows to look at.
export function worthLimit(board, items, kerf) {
  const blocks = blocksOf(items, board.width, kerf);
  if (rowHeights(blocks, board.length, Infinity).length > MAX_HEIGHTS) return Infinity;
  return bestRows(blocks, board, kerf, true).worth;
}

// A very good layout: [{ item, x, y }, ...], x across the board and y along it.
// Cuts it twice, once with the best rows and once starting with the whole board
// as one row, and returns the better one.
export function bestLayout(board, items, kerf) {
  const worthOf = cuts => cuts.reduce((sum, { item }) => sum + item.worth, 0);
  return [[false, Infinity], [true, Infinity], [false, 1], [true, 1]]
    .map(([asOneRow, mostAcross]) => cutBoard(board, items, kerf, asOneRow, mostAcross))
    .reduce((best, cuts) => (worthOf(cuts) > worthOf(best) + 1e-9 ? cuts : best));
}

// Rows and columns are chosen together, then cut one by one; what is then left
// of the row, and of the board, is planned again.
function cutBoard(board, items, kerf, asOneRow, mostAcross) {
  const blocks = blocksOf(items, board.width, kerf).filter(block => block.across <= mostAcross);
  const cuts = [];
  let y = asOneRow ? cutRow(blocks, board.length, board.width, kerf, 0, cuts) : 0;
  for (; ;) {
    const plan = bestRows(blocks, { width: board.width, length: board.length - y }, kerf, false);
    if (plan.worth <= 1e-9) return cuts;
    y += cutRow(blocks, plan.rows[0], board.width, kerf, y, cuts);
  }
}

// Cuts one row into `cuts` and returns the length it used.
function cutRow(blocks, height, width, kerf, y, cuts, left = 0) {
  let used = 0;
  for (let x = 0; ;) {
    const columns = choicesOf(bestRow(stacksByWidth(blocks, height, width - x), height, width - x, kerf, false));
    if (columns.length === 0) return used;
    const inOrder = columns.sort((a, b) => b[0].worth - a[0].worth).flatMap(([column, n]) => Array(n).fill(column));
    for (const column of inOrder) {
      // The columns before this one may have used up its items: then plan again.
      if (column !== inOrder[0] && enoughFor(countStack(column.stack)) < 1) break;
      used = Math.max(used, cutColumn(blocks, column, left + x, y, kerf, cuts));
      x += column.width + kerf;
    }
  }
}

// Cuts one column and returns the length it used. What is left beside a block
// that is narrower than the column is then filled like a row.
function cutColumn(blocks, column, x, y, kerf, cuts) {
  let length = 0;
  const beside = [];
  for (const [{ block: { item, supply, across, width, length: size } }, times] of choicesOf(column.stack)) {
    for (let t = 0; t < times && supply.left >= across; t++) {
      for (let a = 0; a < across; a++) cuts.push({ item, x: x + a * (item.width + kerf), y: y + length });
      supply.left -= across;
      if (width < column.width) beside.push({ x: x + width + kerf, y: y + length, width: column.width - width - kerf, length: size });
      length += size;
    }
  }
  for (const rest of beside) cutRow(blocks, rest.length, rest.width, kerf, rest.y, cuts, rest.x);
  return length;
}
