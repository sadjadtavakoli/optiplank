// A small linear program solver, built for adding columns one at a time:
//   minimise sum(cost * x)  so that  A x = rhs,  x >= 0.
// After solve(), `prices` says what one more unit of each row would cost, and
// amounts() how much of each column is used.
//
// column: { cost, entries: [[row, coefficient], ...] }
// `start` holds one column per row, with the single entry [row, 1] or [row, -1]
// and the same sign as rhs[row]: together they are a first valid answer.
import { effort } from './effort.js';

const TINY = 1e-9;
const SMALLEST_PIVOT = 1e-7;
const REFRESH_EVERY = 50;

export class LinearProgram {
  constructor(rhs, start) {
    this.size = rhs.length;
    this.rhs = rhs;
    this.columns = [...start];
    this.basis = start.map((_, i) => i);
    this.values = rhs.map(Math.abs);
    this.inverse = start.map((col, i) => {
      const row = new Float64Array(this.size);
      row[i] = col.entries[0][1];
      return row;
    });
    this.prices = new Float64Array(this.size);
  }

  add(column) {
    this.columns.push(column);
  }

  // Stops early after very many steps: the amounts are then still valid, only
  // perhaps not the cheapest.
  solve() {
    // Ties can make the method go round in circles. Always taking the first
    // usable column (instead of the best) cannot, so switch after many ties.
    let ties = 0;
    for (let steps = 1; steps <= 200 * this.size; steps++) {
      if (steps % REFRESH_EVERY === 0) this.#refresh();
      this.#updatePrices();
      const takeFirst = ties > 2 * this.size;
      const entering = this.#chooseColumn(takeFirst);
      if (entering < 0) return;
      ties = this.#bringIn(entering, takeFirst) > TINY ? 0 : ties + 1;
    }
  }

  // Work the inverse out again from the columns in use, to get rid of the
  // rounding noise that builds up.
  #refresh() {
    effort.spent += this.size ** 3 / 8;
    const rows = this.inverse.map((_, i) => {
      const row = new Float64Array(2 * this.size);
      row[this.size + i] = 1;
      return row;
    });
    this.basis.forEach((column, j) => {
      for (const [row, k] of this.columns[column].entries) rows[row][j] += k;
    });
    for (let j = 0; j < this.size; j++) {
      let top = j;
      for (let i = j + 1; i < this.size; i++) if (Math.abs(rows[i][j]) > Math.abs(rows[top][j])) top = i;
      [rows[j], rows[top]] = [rows[top], rows[j]];
      const pivot = rows[j][j];
      for (let k = j; k < 2 * this.size; k++) rows[j][k] /= pivot;
      for (let i = 0; i < this.size; i++) {
        const times = rows[i][j];
        if (i === j || times === 0) continue;
        for (let k = j; k < 2 * this.size; k++) rows[i][k] -= times * rows[j][k];
      }
    }
    this.inverse = rows.map(row => row.slice(this.size));
    this.values = this.inverse.map(row => row.reduce((sum, k, i) => sum + k * this.rhs[i], 0));
  }

  get cost() {
    return this.basis.reduce((sum, col, i) => sum + this.columns[col].cost * this.values[i], 0);
  }

  amounts() {
    const x = new Float64Array(this.columns.length);
    this.basis.forEach((col, i) => { x[col] = Math.max(0, this.values[i]); });
    return x;
  }

  #updatePrices() {
    this.prices.fill(0);
    for (let i = 0; i < this.size; i++) {
      const cost = this.columns[this.basis[i]].cost;
      if (cost === 0) continue;
      const row = this.inverse[i];
      for (let j = 0; j < this.size; j++) this.prices[j] += cost * row[j];
    }
  }

  #chooseColumn(takeFirst) {
    effort.spent += this.columns.length;
    let best = -1;
    // Large prices carry larger rounding noise.
    let bestGain = TINY + 1e-12 * this.prices.reduce((most, price) => Math.max(most, Math.abs(price)), 0);
    for (let c = 0; c < this.columns.length; c++) {
      const { cost, entries } = this.columns[c];
      let gain = -cost;
      for (let i = 0; i < entries.length; i++) gain += this.prices[entries[i][0]] * entries[i][1];
      if (gain > bestGain) {
        best = c;
        if (takeFirst) return best;
        bestGain = gain;
      }
    }
    return best;
  }

  // Use as much of the column as possible, in place of the one that runs out first.
  #bringIn(entering, takeFirst) {
    effort.spent += this.size * this.size / 8;
    const { entries } = this.columns[entering];
    const change = this.inverse.map(row => entries.reduce((sum, [r, k]) => sum + row[r] * k, 0));
    let leaving = -1;
    let amount = Infinity;
    for (let i = 0; i < this.size; i++) {
      if (change[i] <= SMALLEST_PIVOT) continue;
      const ratio = Math.max(0, this.values[i]) / change[i];
      // Of equals, the largest: dividing by a small number blows up rounding noise.
      const first = takeFirst ? this.basis[i] < this.basis[leaving] : change[i] > change[leaving];
      if (ratio < amount - TINY || (ratio < amount + TINY && first)) {
        amount = Math.min(amount, ratio);
        leaving = i;
      }
    }
    if (leaving < 0) throw new Error('linear program has no lowest cost');

    const pivotRow = this.inverse[leaving];
    const pivot = change[leaving];
    for (let j = 0; j < this.size; j++) pivotRow[j] /= pivot;
    for (let i = 0; i < this.size; i++) {
      if (i === leaving || change[i] === 0) continue;
      const row = this.inverse[i];
      for (let j = 0; j < this.size; j++) row[j] -= change[i] * pivotRow[j];
      this.values[i] -= change[i] * amount;
    }
    this.values[leaving] = amount;
    this.basis[leaving] = entering;
    return amount;
  }
}
