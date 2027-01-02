import { LinearProgram } from './simplex.js';
import { bestLayout, worthLimit } from './layouts.js';
import { effort, startTimer, timer, timeIn } from './effort.js';
import { stockCost } from './cost.js';
import { EPS, sameThickness, sameDim, fits, countFit } from './geometry.js';

/**
 * OptiPlank Optimizer — cutting stock by column generation.
 *
 * 1. A linear program covers what is needed with the board layouts and glue-ups
 *    known so far. It gives a price: what one more of each piece or strip costs.
 * 2. At those prices, look for a layout worth more than its board, or a glue-up
 *    cheaper than its panel. Add it and go back to 1. When there is none, no
 *    plan can cost less than the linear program says.
 * 3. That answer uses parts of boards. Fix the strongest layout as a whole board
 *    and repeat with what is still needed, in several different orders, until a
 *    plan reaches the lower limit from step 2 or the tries run out.
 */

// For the cheapest plan and for each other option, in milliseconds (see effort.js)
// and in plans tried.
const TIME_LIMIT = 4000;
const OPTION_TIME_LIMIT = 1500;
const TRIES = 100;
const NEARLY_BEST = 30;
const BRANCH_EVERY = 30;
const BRANCHES = 1500;
// Once the cost is as low as the limit, this many tries look for fewer boards at that cost.
const TIE_TRIES = 4;
const ROUNDS_WHEN_INCOMPLETE = 30;
// How hard to look for new layouts while completing a plan.
const KNOWN_ONLY = { rounds: 0 };
const IN_A_TRY = { rounds: 10, blurredTries: 0 };
// Most strip widths to try, for one panel length and for the whole job.
const MAX_STRIP_WIDTHS = 20;
const MAX_STRIPS = 100;
const STRIP_ROUNDS = 4;
const TINY = 1e-6;

// ──────────────────────────────────────────────
// What is needed, and what it can be cut from
// ──────────────────────────────────────────────

// The order of the rows on the page must not change the plan, so sort them.
const bySize = (a, b) => a.thickness - b.thickness || a.width - b.width || a.length - b.length;

// Pieces of one size are one group, whatever their names.
function groupPieces(pieces) {
  const groups = new Map();
  for (const piece of pieces) {
    if (!(piece.quantity > 0)) continue;
    const key = [piece.length, piece.width, piece.thickness, !!piece.canGlueWidth, !!piece.grainSensitive].join('|');
    if (!groups.has(key)) groups.set(key, { piece, pieces: [], quantity: 0 });
    groups.get(key).pieces.push(piece);
    groups.get(key).quantity += piece.quantity;
  }
  return [...groups.values()].sort((a, b) => bySize(a.piece, b.piece)
    || !!a.piece.canGlueWidth - !!b.piece.canGlueWidth || !!a.piece.grainSensitive - !!b.piece.grainSensitive);
}

// The strips that could make up each glued panel. Panels of one length and
// thickness share their strips.
function createStrips(groups, stocks, constraints) {
  const families = new Map();
  for (const group of groups) {
    const { piece } = group;
    group.strips = [];
    if (!piece.canGlueWidth) continue;
    group.glueWidth = piece.width + constraints.cutMargin;
    const length = piece.length + constraints.cutMargin;
    const key = [length.toFixed(4), piece.thickness.toFixed(4)].join('|');
    if (!families.has(key)) families.set(key, { length, thickness: piece.thickness, panels: [] });
    families.get(key).panels.push(group);
  }
  const strips = [];
  const most = Math.min(MAX_STRIP_WIDTHS, MAX_STRIPS / families.size);
  for (const { length, thickness, panels } of families.values()) {
    // Also boards that are too short: a longer one may have room for two strips of
    // that width.
    const boards = stocks.filter(s => sameThickness(s.thickness, thickness));
    const parts = groups.filter(g => sameThickness(g.piece.thickness, thickness)).map(g => g.piece);
    for (const width of stripWidths(panels.map(g => g.glueWidth), boards.map(b => b.width), parts, most, constraints)) {
      const strip = { width, length, thickness, whole: boards.some(b => sameDim(b.width, width)) };
      strips.push(strip);
      // As wide as the panel is not a strip, it is a solid part.
      for (const panel of panels) if (!fits(panel.glueWidth, width)) panel.strips.push(strip);
    }
  }
  return strips;
}

// Strip widths worth cutting, widest first: whole boards and the narrowest strip
// allowed, then again and again what a panel still needs beside those, and what
// a board has left beside those or beside a part.
function stripWidths(panelWidths, boardWidths, parts, most, { cutMargin, kerfWidth, minGlueStripWidth, maxGlueJoints }) {
  const widths = new Map();
  const add = width => {
    const key = width.toFixed(4);
    if ((widths.size >= most && !boardWidths.includes(width)) || widths.has(key)) return;
    if (!(width > EPS) || !fits(minGlueStripWidth, width) || panelWidths.every(w => fits(w, width)) || !boardWidths.some(w => fits(width, w))) return;
    widths.set(key, width);
  };
  const addRest = (whole, used, times) => {
    for (let n = 1; n <= times && whole - n * used > 0 && widths.size < most; n++) add(whole - n * used);
  };
  boardWidths.forEach(add);
  add(minGlueStripWidth);
  for (const part of parts) {
    const sides = part.grainSensitive ? [part.width] : [part.width, part.length];
    for (const board of boardWidths) for (const side of sides) addRest(board, side + cutMargin + kerfWidth, Infinity);
  }
  for (let round = 0; round < STRIP_ROUNDS; round++) {
    const known = [...widths.values()];
    for (const width of known) for (const panel of panelWidths) addRest(panel, width, maxGlueJoints);
    // Narrow boards first: what is left of a sheet is rarely of use.
    for (const board of boardWidths) for (const width of known) addRest(board, width + kerfWidth, Infinity);
  }
  return [...widths.values()].sort((a, b) => b - a);
}

// Everything that fits on a board, narrowest first. A part as wide or as long
// as the board itself needs no cut margin in that dimension.
function itemsFor(stock, groups, strips, { cutMargin, kerfWidth }) {
  const items = [];
  const add = (source, width, length, rotated) => {
    if (fits(width, stock.width) && fits(length, stock.length)) {
      items.push({ row: source.row, width, length: length + kerfWidth, rotated, strip: !source.piece });
    }
  };
  const cut = (size, full) => (sameDim(size, full) ? full : size + cutMargin);
  for (const group of groups) {
    const { width, length, thickness, grainSensitive } = group.piece;
    if (!sameThickness(thickness, stock.thickness)) continue;
    add(group, cut(width, stock.width), cut(length, stock.length), false);
    if (!grainSensitive && !sameDim(width, length)) add(group, cut(length, stock.width), cut(width, stock.length), true);
  }
  for (const strip of strips) {
    if (sameThickness(strip.thickness, stock.thickness)) add(strip, strip.width, strip.length, false);
  }
  return items.sort((a, b) => a.width - b.width);
}

// The cheapest strips that cover `width`, at the given price per strip, using no
// more of a strip than `available`. Returns null, or { cost, strips }.
function cheapestGlueUp(strips, prices, available, width, maxStrips) {
  let best = null;
  // For each number of strips: the sets worth keeping, narrow and cheap to wide and dear.
  const sets = Array.from({ length: maxStrips }, () => []);
  sets[0].push({ width: 0, cost: 0, strip: null, rest: null, times: 0 });
  for (const strip of strips) {
    const price = prices[strip.row];
    const most = available[strip.row];
    if (most < 1) continue;
    // Fewest strips first, so a set can get this strip again, up to `most` times.
    for (let count = 0; count < maxStrips; count++) {
      const more = [];
      for (const set of sets[count]) {
        const cost = set.cost + price;
        const times = set.strip === strip ? set.times + 1 : 1;
        if (times > most || (best && cost >= best.cost - 1e-9)) continue;
        const next = { width: set.width + strip.width, cost, strip, rest: set, times };
        if (fits(width, next.width)) best = next;
        else more.push(next);
      }
      effort.spent += 8 * sets[count].length + 8;
      if (count + 1 < maxStrips && more.length > 0) sets[count + 1] = worthKeeping([...sets[count + 1], ...more]);
    }
  }
  if (!best) return null;
  const chosen = [];
  for (let set = best; set.strip; set = set.rest) chosen.push(set.strip);
  return { cost: best.cost, strips: chosen };
}

// Without those that are no wider than a set that costs the same or less.
function worthKeeping(sets) {
  let widest = -1;
  return sets.sort((a, b) => a.cost - b.cost || b.width - a.width).filter(set => {
    if (set.width <= widest + 1e-9) return false;
    widest = set.width;
    return true;
  });
}

// ──────────────────────────────────────────────
// The search
// ──────────────────────────────────────────────

// Repeatable "random" numbers: the same job always gives the same plan.
function repeatableRandom() {
  let state = 1;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

// The first stage of a search uses only strips as wide as a board.
const allowed = (strip, goal) => strip.whole || !goal.wholeStrips;

export class Search {
  constructor(pieces, stocks, constraints) {
    this.stocks = stocks;
    this.kerf = constraints.kerfWidth;
    this.maxStrips = constraints.maxGlueJoints + 1;
    this.groups = groupPieces(pieces);
    this.pieceCount = this.groups.reduce((n, g) => n + g.quantity, 0);
    // More boards than any plan uses.
    this.maxBoards = this.pieceCount * this.maxStrips;
    this.strips = createStrips(this.groups, stocks, constraints);
    [...this.groups, ...this.strips].forEach((source, row) => { source.row = row; });
    // Large ones are harder to place, so they count for a little more.
    this.area = [...this.groups.map(g => g.piece), ...this.strips].map(({ width, length }) => (width * length) ** 1.05);
    this.boards = stocks.map((stock, i) => ({
      stock, limitRow: this.groups.length + this.strips.length + i,
      size: { width: stock.width, length: stock.length + this.kerf },
      items: itemsFor(stock, this.groups, this.strips, constraints),
    }));
    // Columns found so far, shared by all goals: a board layout or a glue-up.
    //   { board, cuts, counts, entries } or { group, strips, counts, entries }
    this.known = new Map();
    this.widest = Infinity; // boards wider than this are left out
    this.random = repeatableRandom();
  }

  // What is still to be made. A negative number of strips is a stock of spares.
  start() {
    return {
      most: new Map(), // how often a column may still be used, where that is limited
      needed: [...this.groups.map(g => g.quantity), ...this.strips.map(() => 0)],
      left: this.stocks.map(s => (s.width > this.widest ? 0 : s.quantity ?? this.maxBoards)),
      chosen: [],
    };
  }

  columnCost(column, goal) {
    return column.board ? goal.boardCost(column.board.stock) : goal.glueCost;
  }

  // Out of time.
  late() {
    return timer() > this.finishBy;
  }

  // How many of each item are of any use.
  useful({ needed }) {
    const useful = needed.map(n => Math.max(0, n));
    for (const { row, strips, glueWidth } of this.groups) {
      for (const strip of strips) {
        useful[strip.row] += useful[row] * Math.min(this.maxStrips, Math.ceil(glueWidth / strip.width));
      }
    }
    return useful.map((n, row) => (needed[row] < 0 ? Math.max(0, n + needed[row]) : n));
  }

  // How many of each strip there can ever be: spares, and what the boards still give.
  available({ needed, left }, goal) {
    const available = needed.map(n => Math.max(0, -n));
    this.boards.forEach(({ stock, items }, i) => {
      for (const { row, width, length } of items) {
        available[row] += left[i] * countFit(stock.width + this.kerf, width + this.kerf) * countFit(stock.length + this.kerf, length);
      }
    });
    for (const strip of this.strips) if (!allowed(strip, goal)) available[strip.row] = 0;
    return available;
  }

  // Steps 1 and 2: the linear program for what is still needed, with every
  // layout and glue-up that helps it.
  // `rounds` and `until` stop it early: the answer is then still right, but a
  // better layout may have been missed.
  relax(state, goal, { rounds = Infinity, until = Infinity, blurredTries = 0 }) {
    const { needed, left } = state;
    const useful = this.useful(state);
    const available = this.available(state, goal);
    for (const strip of this.strips) if (available[strip.row] === 0) useful[strip.row] = 0;
    const spare = needed.map((n, row) => ({
      // Not made at all, or made and not used.
      cost: n > 0 ? goal.missingCost : 0, entries: [[row, n > 0 ? 1 : -1]],
    }));
    const unused = left.map((_, i) => ({ cost: 0, entries: [[this.boards[i].limitRow, 1]] }));
    const limited = [...state.most].filter(([, most]) => most > 0);
    const unlimited = limited.map((_, i) => ({ cost: 0, entries: [[needed.length + left.length + i, 1]] }));
    const lp = new LinearProgram([...needed, ...left, ...limited.map(([, most]) => most)], [...spare, ...unused, ...unlimited]);
    needed.forEach((n, row) => { if (n > 0) lp.add({ cost: 0, entries: [[row, -1]] }); });
    const columns = [];
    const firstColumn = lp.columns.length;
    const use = column => {
      if (state.most.get(column) === 0) return;
      if (column.board) {
        if (left[this.boards.indexOf(column.board)] < 1) return;
      } else if (!goal.glue || needed[column.group.row] <= 0 || [...column.counts].some(([row, n]) => n > available[row])) return;
      columns.push(column);
      // A board cannot help with more than is needed, so count no more than that.
      let { entries } = column;
      if (entries.some(([row, n]) => n > useful[row])) entries = entries.map(([row, n]) => [row, Math.min(n, useful[row] ?? n)]);
      const limit = limited.findIndex(([c]) => c === column);
      if (limit >= 0) entries = [...entries, [needed.length + left.length + limit, 1]];
      lp.add({ cost: this.columnCost(column, goal), entries });
    };
    this.known.forEach(use);
    effort.spent += 3 * this.known.size;

    for (let round = 0; ; round++) {
      lp.solve();
      // A piece that looks impossible may only need a layout not seen yet, so
      // give those a few more rounds.
      const incomplete = rounds > 0 && round < ROUNDS_WHEN_INCOMPLETE
        && lp.amounts().some((amount, row) => needed[row] > 0 && amount > TINY);
      if ((round >= rounds || timer() > Math.min(until, this.until)) && !incomplete) break;
      let found = false;
      const add = column => {
        if (!this.remember(column)) return;
        found = true;
        use(column);
      };
      const tryBoards = blur => this.boards.forEach((board, i) => {
        if (left[i] < 1 || this.late()) return;
        const price = goal.boardCost(board.stock) - lp.prices[board.limitRow];
        const column = this.layOut(board, lp.prices, useful, blur);
        if (column.cuts.reduce((sum, { item }) => sum + lp.prices[item.row], 0) > price + TINY) add(column);
      });
      tryBoards(0);
      if (goal.glue) {
        for (const group of this.groups) {
          if (needed[group.row] <= 0) continue;
          const glueUp = cheapestGlueUp(group.strips, lp.prices, available, group.glueWidth, this.maxStrips);
          if (glueUp && glueUp.cost + goal.glueCost < lp.prices[group.row] - TINY) add(this.glueColumn(group, glueUp.strips));
        }
      }
      // The layouts are not always the best possible. Before giving up, look
      // again with slightly different prices, which leads to other mixes.
      for (let t = 0; t < blurredTries && !found && timer() < until; t++) tryBoards(0.5);
      if (!found) break;
    }
    const amounts = lp.amounts().slice(firstColumn);
    return { lp, useful, used: columns.map((column, i) => ({ column, amount: amounts[i] })).filter(u => u.amount > TINY) };
  }

  // False if it was known already.
  remember(column) {
    const key = column.entries.map(e => e.join(':')).sort().join('|');
    if (this.known.has(key)) return false;
    this.known.set(key, column);
    return true;
  }

  // The best mix of parts of boards needs few layouts and glue-ups. The best plan
  // of whole boards may need others that are nearly as good, so add some of those:
  // the best ones with at most a few of this strip or that piece. Every second time
  // by area, as the best mix gives no price to what it has no use for.
  addNearlyBest({ lp, useful }, goal) {
    const state = this.start();
    const available = this.available(state, goal);
    const aFew = n => (this.random() < 0.5 ? n : Math.min(n, Math.floor(this.random() * this.maxStrips)));
    for (let t = 0; t < NEARLY_BEST && timer() < this.until; t++) {
      const prices = (t % 2 === 0 ? lp.prices : this.area).map(price => price * (1 + 0.5 * this.random()));
      for (const [i, board] of this.boards.entries()) {
        if (state.left[i] < 1) continue;
        const column = this.layOut(board, prices, useful.map(aFew), 0);
        if (column.cuts.length > 0) this.remember(column);
      }
      if (!goal.glue) continue;
      for (const group of this.groups) {
        // By area, each strip costs something extra at times: few strips are easier to place.
        const extra = t % 2 === 0 ? 0 : this.area[group.row] * 0.5 * this.random();
        const glueUp = cheapestGlueUp(group.strips, prices.map(price => price + extra), available.map(aFew), group.glueWidth, this.maxStrips);
        if (glueUp) this.remember(this.glueColumn(group, glueUp.strips));
      }
    }
  }

  // What is worth cutting from this board at these prices. `blur` changes each
  // price a little at random, which leads to other mixes.
  worthCutting(board, prices, useful, blur = 0) {
    return board.items
      .map(item => ({ ...item, worth: prices[item.row] * (1 + blur * this.random()), max: useful[item.row] }))
      .filter(item => item.worth > TINY && item.max > 0)
      // A wider strip is of no use where a narrower one is worth as much.
      .filter((item, i, all) => !item.strip || !all.slice(0, i).some(o => o.strip && o.length === item.length && o.worth >= item.worth));
  }

  layOut(board, prices, useful, blur) {
    const cuts = bestLayout(board.size, this.worthCutting(board, prices, useful, blur), this.kerf);
    const counts = new Map();
    for (const { item } of cuts) counts.set(item.row, (counts.get(item.row) || 0) + 1);
    return { board, cuts, counts, entries: [...counts, [board.limitRow, 1]] };
  }

  glueColumn(group, strips) {
    const counts = new Map();
    for (const strip of strips) counts.set(strip.row, (counts.get(strip.row) || 0) + 1);
    return { group, strips, counts, entries: [[group.row, 1], ...[...counts].map(([row, n]) => [row, -n])] };
  }

  // No plan costs less than this. The layouts and glue-ups found are very good but
  // perhaps not the best possible, so lower the prices until none can beat its
  // board or its panel. What is needed, at those prices, is the limit; a board
  // that runs out has a negative price, which stays as it is.
  lowerLimit({ lp, useful }, goal) {
    const state = this.start();
    const prices = lp.prices.map((price, row) => (row < state.needed.length ? Math.min(Math.max(0, price), goal.missingCost) : Math.min(0, price)));
    if (goal.glue) {
      for (const { row, strips, glueWidth } of this.groups) {
        const glueUp = cheapestGlueUp(strips, prices, this.available(state, goal), glueWidth, this.maxStrips);
        if (glueUp) prices[row] = Math.min(prices[row], glueUp.cost + goal.glueCost);
      }
    }
    let scale = 1;
    for (const [i, board] of this.boards.entries()) {
      if (state.left[i] < 1) continue;
      const limit = worthLimit(board.size, this.worthCutting(board, prices, useful), this.kerf);
      const price = goal.boardCost(board.stock) - prices[board.limitRow];
      if (limit > price) scale = Math.min(scale, price / limit);
    }
    return this.groups.reduce((sum, g) => sum + g.quantity * prices[g.row] * scale, 0)
      + this.boards.reduce((sum, b, i) => sum + state.left[i] * prices[b.limitRow], 0);
  }

  choose(state, column, times) {
    for (let n = 0; n < times; n++) state.chosen.push(column);
    if (column.board) {
      state.left[this.boards.indexOf(column.board)] -= times;
      for (const [row, n] of column.counts) {
        state.needed[row] -= n * times;
        if (row < this.groups.length) state.needed[row] = Math.max(0, state.needed[row]);
      }
    } else {
      state.needed[column.group.row] -= times;
      for (const [row, n] of column.counts) state.needed[row] += n * times;
    }
  }

  // Step 3: from parts of boards to whole boards.
  complete(relaxed, goal, state, vary) {
    for (; ;) {
      const { used } = relaxed;
      // Out of time: only the first plan is worth finishing. Any other then lacks
      // pieces and loses.
      if (used.length === 0 || this.late()) break;
      const covered = ({ column }) => (column.board ? Infinity
        : Math.min(...[...column.counts].map(([row, n]) => Math.floor(-state.needed[row] / n))));
      let whole = false;
      for (const u of used) {
        let times = Math.min(Math.floor(u.amount + TINY), covered(u));
        if (vary && this.random() < 0.5) times -= 1;
        if (times < 1) continue;
        this.choose(state, u.column, times);
        whole = true;
      }
      if (!whole) {
        // A glue-up whose strips are not cut yet may go first too: they are then needed.
        const weight = vary ? u => u.amount * this.random() : u => u.amount + (u.column.board ? 1 : 0);
        let { column } = used.map(u => [weight(u), u]).reduce((a, b) => (b[0] > a[0] ? b : a))[1];
        if (vary && column.board && this.random() < 0.5) column = this.layOut(column.board, relaxed.lp.prices, relaxed.useful, 0.5);
        this.choose(state, column, 1);
      }
      relaxed = this.relax(state, goal, IN_A_TRY);
    }
    return state;
  }

  // Goes through the plans that use only the layouts and glue-ups known so far:
  // where the best mix has 1.4 of a column, those with 2 or more, then those with
  // 1 or less, and so on. Follows one line to its end, then takes up the most
  // promising one left open. Skips what cannot beat the best plan. Returns the
  // best one found.
  branch(best, goal, until) {
    const open = [];
    let next = { state: this.start(), least: 0 };
    for (let n = 0; n < BRANCHES && next && timer() < until; n++) {
      const { state } = next;
      const cannotWin = least => least >= best.score - 1e-9 || goal.reaches(best, least);
      const { lp, used } = this.relax(state, goal, KNOWN_ONLY);
      const least = lp.cost + state.chosen.reduce((sum, c) => sum + this.columnCost(c, goal), 0);
      const parts = used.filter(u => Math.abs(u.amount - Math.round(u.amount)) > TINY);
      next = null;
      if (!cannotWin(least)) {
        if (parts.length === 0) {
          for (const u of used) this.choose(state, u.column, Math.round(u.amount));
          const plan = this.finish(state, goal);
          if (goal.better(plan, best)) best = plan;
        } else {
          const { column, amount } = parts.reduce((a, b) => (b.amount % 1 > a.amount % 1 ? b : a));
          const most = state.most.get(column) ?? Infinity;
          const more = { most: new Map(state.most), needed: [...state.needed], left: [...state.left], chosen: [...state.chosen] };
          this.choose(more, column, Math.ceil(amount));
          if (most < Infinity) more.most.set(column, most - Math.ceil(amount));
          state.most.set(column, Math.floor(amount));
          open.push({ state, least });
          next = { state: more, least };
        }
      }
      while (!next && open.length > 0) {
        const [line] = open.splice(open.reduce((low, o, k) => (o.least < open[low].least ? k : low), 0), 1);
        if (!cannotWin(line.least)) next = line;
      }
    }
    return best;
  }

  leaveOutBoards({ left }) {
    if (this.random() < 0.5) return;
    left.forEach((_, i) => { if (this.random() < 0.3) left[i] = 0; });
  }

  // Another plan: do without some of what the best mix relies on.
  completeWithout(root, goal) {
    const state = this.start();
    for (const { column } of root.used) if (this.random() < 0.2) state.most.set(column, 0);
    this.leaveOutBoards(state);
    return this.complete(this.relax(state, goal, IN_A_TRY), goal, state, true);
  }

  // Another plan: as many boards of each kind as the best mix has, but each
  // filled as full as possible.
  completeByArea(root, goal) {
    const state = this.start();
    const boards = new Map();
    for (const { column: { board }, amount } of root.used) boards.set(board, (boards.get(board) || 0) + amount);
    for (const [board, amount] of boards) {
      let n = Math.floor(amount + this.random());
      while (n > 0 && !this.late()) {
        const useful = this.useful(state);
        const column = this.layOut(board, this.area, useful, 0.1);
        // Where a lot is needed, many boards get the same layout.
        const enough = Math.min(...[...column.counts].map(([row, count]) => useful[row] / count));
        const times = Math.min(n, Math.max(1, Math.floor(enough / 2)));
        this.choose(state, column, times);
        n -= times;
      }
    }
    return this.complete(this.relax(state, goal, IN_A_TRY), goal, state, true);
  }

  // Another plan: first decide how the panels are glued, one way for all of a
  // size, then look for boards that give those strips. Mostly ways with few strips
  // and little waste.
  completeGluedFirst(goal) {
    const state = this.start();
    const width = glueUp => glueUp.strips.reduce((sum, strip) => sum + strip.width, 0);
    const glueUps = [...this.known.values()].filter(c => c.group && c.strips.every(strip => allowed(strip, goal)))
      .sort((a, b) => a.strips.length - b.strips.length || width(a) - width(b));
    for (const group of this.groups) {
      const ways = glueUps.filter(c => c.group === group);
      if (ways.length === 0 || this.random() < 0.2) continue;
      this.choose(state, ways[Math.floor(this.random() ** 3 * ways.length)], group.quantity);
    }
    return this.complete(this.relax(state, goal, IN_A_TRY), goal, state, true);
  }

  // Another plan: take a few boards of the best one apart and plan those again.
  completeAgain(best, goal) {
    const state = this.start();
    const count = best.boards.length + best.glueUps.length;
    const again = Math.min(0.6, 3 / count);
    for (const column of [...best.boards, ...best.glueUps]) if (this.random() > again) this.choose(state, column, 1);
    this.leaveOutBoards(state);
    return this.complete(this.relax(state, goal, IN_A_TRY), goal, state, true);
  }

  // A glue search goes in stages, each starting from the best plan so far. First
  // with strips as wide as a board only, a much smaller search, then with all. Both
  // first without the boards that are wider than any panel: a sheet takes long to
  // lay out, and the best mix likes its room too much.
  cheapest(goal, timeLimit) {
    const glued = goal.glue && this.strips.some(s => !s.whole);
    const widest = Math.max(...this.groups.map(g => g.glueWidth || 0));
    const narrow = this.stocks.filter(s => s.width <= widest).length;
    const sizes = glued && narrow > 0 && narrow < this.stocks.length ? [widest, Infinity] : [Infinity];
    const goals = glued ? [{ ...goal, wholeStrips: true }, goal] : [goal];
    const stages = goals.flatMap(g => sizes.map(size => ({ goal: g, widest: size })));
    let best = null;
    const end = timeIn(timeLimit);
    for (const [i, stage] of stages.entries()) {
      this.widest = stage.widest;
      best = this.stage(best, stage.goal, (end - timer()) / (stages.length - i));
    }
    return best;
  }

  stage(best, goal, timeLimit) {
    const start = timer();
    this.until = timeIn(timeLimit);
    // The very first plan is always finished. While pieces are missing, the first
    // plan of a stage gets twice the time: perhaps they cannot be made at all.
    this.finishBy = !best ? Infinity : timeIn(best.missingCount > 0 ? 2 * timeLimit : timeLimit);
    const root = this.relax(this.start(), goal, { until: start + timeLimit / 4, blurredTries: 12 });
    const limit = this.lowerLimit(root, goal);
    const solid = root.used.every(u => u.column.board);
    for (let i = 0; i < TRIES && (i === 0 || timer() < this.until); i++) {
      const state = i === 0 ? this.complete(root, goal, this.start(), false)
        : i % 4 === 0 || (solid && i % 4 === 2) ? this.completeAgain(best, goal)
          : i % 4 === 3 ? this.completeWithout(root, goal)
            : solid ? this.completeByArea(root, goal) : this.completeGluedFirst(goal);
      const plan = this.finish(state, goal);
      this.finishBy = this.until;
      if (!best || goal.better(plan, best)) best = plan;
      if (i % BRANCH_EVERY === 0 && best.score > limit + TINY) this.addNearlyBest(root, goal);
      if (i % BRANCH_EVERY === 0) best = this.branch(best, goal, Math.min(this.until, timer() + timeLimit / 4));
      if (best.score <= limit + TINY) break;
      if (i >= TIE_TRIES && goal.reaches(best, limit)) break;
    }
    return best;
  }

  // Put the chosen columns in order: give up glue-ups that lack a strip, leave
  // out boards nobody needs, and work out what the plan counts for.
  finish({ chosen, needed }, goal) {
    const glueUps = chosen.filter(c => c.group);
    const missing = this.groups.map((_, row) => needed[row]);
    const spare = needed.map((n, row) => (row < this.groups.length ? 0 : -n));
    const giveUp = isIt => {
      const [glueUp] = glueUps.splice(glueUps.findIndex(isIt), 1);
      missing[glueUp.group.row] += 1;
      for (const [row, n] of glueUp.counts) spare[row] += n;
    };
    for (const { row } of this.strips) while (spare[row] < 0) giveUp(c => c.counts.has(row));
    // The panel is also cut whole elsewhere.
    for (const { row } of this.groups) while (missing[row] < 0) giveUp(c => c.group.row === row);
    this.groups.forEach((group, row) => { spare[row] = missing[row] - group.quantity; });
    glueUps.forEach(({ group }) => { spare[group.row] += 1; });
    let boards = chosen.filter(c => c.board);
    for (const { counts } of boards) for (const [row, n] of counts) if (row < this.groups.length) spare[row] += n;
    boards = boards.sort((a, b) => this.columnCost(b, goal) - this.columnCost(a, goal)).filter(({ counts }) => {
      if (![...counts].every(([row, n]) => spare[row] >= n)) return true;
      for (const [row, n] of counts) spare[row] -= n;
      return false;
    });
    const missingCount = missing.reduce((a, b) => a + b, 0);
    return {
      boards, glueUps, missing, missingCount,
      cost: boards.reduce((sum, c) => sum + stockCost(c.board.stock), 0),
      score: [...boards, ...glueUps].reduce((sum, c) => sum + this.columnCost(c, goal), 0) + missingCount * goal.missingCost,
    };
  }

  // The plan as the page needs it: every cut belongs to a piece. A layout may
  // hold more than was needed; those cuts are left out and stay whole wood.
  describe(plan, strategyName) {
    const assignments = [];
    const claims = [...this.groups, ...this.strips].map(() => []);
    const unassigned = [];
    for (const group of this.groups) {
      const pieces = group.pieces.map(piece => ({ piece, count: piece.quantity }));
      let next = 0;
      const take = () => {
        while (pieces[next].count === 0) next += 1;
        pieces[next].count -= 1;
        return pieces[next].piece;
      };
      const claim = glueUp => {
        const assignment = { neededPiece: take(), sourceStock: null, rotated: false, glueUp };
        assignments.push(assignment);
        return assignment;
      };
      const glueUps = plan.glueUps.filter(c => c.group === group);
      for (const { strips } of glueUps) {
        const assignment = claim({ stripCount: strips.length, stripWidths: strips.map(s => s.width) });
        for (const strip of strips) claims[strip.row].push(assignment);
      }
      const solid = group.quantity - glueUps.length - plan.missing[group.row];
      for (let i = 0; i < solid; i++) claims[group.row].push(claim(null));
      for (let i = 0; i < plan.missing[group.row]; i++) unassigned.push({ ...take(), quantity: 1 });
    }

    claims.forEach(list => list.reverse());
    const boards = plan.boards.map(({ board: { stock }, cuts }) => {
      const board = { stock, pieces: [], layout: [] };
      for (const { item: { row, width, length: withKerf, rotated }, x, y } of cuts) {
        const assignment = claims[row].pop();
        if (!assignment) continue;
        const { neededPiece: piece, glueUp } = assignment;
        const length = withKerf - this.kerf;
        assignment.sourceStock ??= stock;
        assignment.rotated = rotated;
        board.pieces.push({ piece, rotated, glueUp, sections: [{ width, length }] });
        // Where to cut: x across the board, y along it.
        board.layout.push({ name: piece.name, x, y, width, length });
      }
      return board;
    });

    const purchases = new Map();
    for (const { stock } of boards) {
      if (!purchases.has(stock)) purchases.set(stock, { stock, quantity: 0 });
      purchases.get(stock).quantity += 1;
    }

    return {
      totalCost: Math.round(plan.cost * 100) / 100,
      totalCuts: boards.reduce((n, b) => n + b.pieces.length, 0),
      purchases: [...purchases.values()],
      assignments, unassigned, strategyName, boards,
    };
  }
}

// Split each stock with on-hand inventory into two "effective stocks":
//   - an owned variant (price 0, quantity = onHand, marked isOwned)
//   - a paid variant (original price, quantity reduced by onHand)
// The optimiser then treats owned boards as free supply while still
// respecting the overall quantity cap.
function expandInventory(availableStock) {
  const out = [];
  for (const s of availableStock) {
    const onHand = s.onHand || 0;
    if (onHand > 0) {
      out.push({ ...s, price: 0, quantity: onHand, isOwned: true });
      if (s.quantity === null || s.quantity > onHand) {
        out.push({ ...s, quantity: s.quantity === null ? null : s.quantity - onHand });
      }
    } else {
      out.push(s);
    }
  }
  return out;
}

// Every total is a whole number of these, in dollars. Hardwood is priced by the
// board-foot, so its totals can be anything.
function priceStep(stocks) {
  const cents = stocks.map(s => stockCost(s) * 100);
  if (cents.some(c => Math.abs(c - Math.round(c)) > TINY)) return 0;
  const divisor = (a, b) => (b === 0 ? a : divisor(b, a % b));
  return cents.map(Math.round).reduce(divisor, 0) / 100;
}

export function ilpOptimize(neededPieces, availableStock, constraints) {
  startTimer();
  const stocks = expandInventory(availableStock).sort((a, b) => bySize(a, b)
    || stockCost(a) - stockCost(b) || (a.quantity ?? Infinity) - (b.quantity ?? Infinity) || 0);
  const search = new Search(neededPieces, stocks, constraints);

  // At equal cost: fewer boards, then fewer glue-ups. For the linear program they
  // cost a little too, all together at most `ties`.
  const ties = 0.0002;
  const boardTie = ties / 2 / (search.maxBoards + 1);
  const glueCost = boardTie / (search.pieceCount + 1);
  // Leaving a piece out is worse than any price, so most pieces come first.
  const goalFor = (boardCost, better, reaches) => ({
    boardCost, glueCost, glue: true, better, reaches,
    missingCost: Math.max(0, ...stocks.map(boardCost)) * Math.min(search.maxBoards, search.start().left.reduce((a, b) => a + b, 0)) + 1,
  });

  const inOrder = (...numbers) => (a, b) => {
    const number = numbers.find(n => Math.abs(n(a) - n(b)) > TINY);
    return number !== undefined && number(a) < number(b);
  };
  const [missing, cost, boards, glueUps] = [p => p.missingCount, p => p.cost, p => p.boards.length, p => p.glueUps.length];
  const cheaper = inOrder(missing, cost, boards, glueUps);

  const step = priceStep(stocks);
  // No plan that costs at least `least` is cheaper than this one.
  const cannotCostLess = (plan, least) => plan.cost <= (step > 0 ? Math.ceil((least - ties) / step - TINY) * step : least - ties) + ties;
  const cheapest = goalFor(stock => stockCost(stock) + boardTie, cheaper,
    (plan, limit) => cannotCostLess(plan, limit - plan.missingCount * cheapest.missingCost));

  // As many pieces as possible, at the lowest cost.
  let optimal = search.cheapest(cheapest, TIME_LIMIT);

  // The cheapest plan without glue-ups.
  let noGlue = null;
  if (optimal.glueUps.length > 0) {
    noGlue = search.cheapest({ ...cheapest, glue: false }, OPTION_TIME_LIMIT);
  }

  // The fewest boards, then the lowest cost among those.
  let fewer = null;
  if (optimal.boards.length > 1) {
    // A board counts for more than a plan with fewer boards can cost extra, but not
    // for much more: then the search would hardly look at the prices.
    const highest = Math.max(...stocks.map(stockCost));
    const boardWeight = Math.max(2 * highest, highest * (optimal.boards.length - 1) - optimal.cost) + 1;
    const fewest = goalFor(stock => boardWeight + cheapest.boardCost(stock), inOrder(missing, boards, cost, glueUps), (plan, limit) => {
      const least = limit - plan.missingCount * fewest.missingCost;
      return plan.boards.length <= Math.ceil(least / (boardWeight + highest + ties) - TINY)
        && cannotCostLess(plan, least - plan.boards.length * boardWeight);
    });
    fewer = search.cheapest(fewest, OPTION_TIME_LIMIT);
  }

  // A large job is not always solved to the last cent, so the later searches can
  // find a plan that is better than the first one.
  if (fewer && cheaper(fewer, optimal)) optimal = fewer;
  if (noGlue && cheaper(noGlue, optimal)) optimal = noGlue;
  // Only offer what makes as many pieces as that.
  if (noGlue && noGlue.missingCount > optimal.missingCount) noGlue = null;
  if (fewer && fewer.missingCount > optimal.missingCount) fewer = null;

  const options = [search.describe(optimal, 'Optimal')];
  if (noGlue && optimal.glueUps.length > 0) options.push(search.describe(noGlue, 'No glue-ups'));
  // Offered if it saves a board and the no-glue plan is not just as good.
  if (fewer && fewer.boards.length < optimal.boards.length && !(noGlue && noGlue.boards.length <= fewer.boards.length && cost(noGlue) <= cost(fewer) + TINY)) {
    options.push(search.describe(fewer, 'Fewer boards'));
  }
  return options.sort((a, b) => a.totalCost - b.totalCost);
}
