export function stockCost(stockItem) {
  if (stockItem.type === 'hardwood') {
    const boardFeet = (stockItem.length * stockItem.width * stockItem.thickness) / 144;
    return stockItem.price * boardFeet;
  }
  // Dimensional and sheet are priced per piece/sheet
  return stockItem.price;
}

const roundCents = n => Math.round(n * 100) / 100;

// toFixed alone turns 8.985 into 8.98.
export function fmtMoney(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '$0.00';
  return `$${roundCents(n).toFixed(2)}`;
}

// What to take to the shop: one line per stock, owned and bought apart (they
// share an id), each with its cost rounded to the cent.
export function shoppingLines(plan) {
  const lines = new Map();
  for (const { stock } of plan.boards) {
    const key = `${stock.id}::${!!stock.isOwned}`;
    if (!lines.has(key)) lines.set(key, { stock, quantity: 0 });
    lines.get(key).quantity += 1;
  }
  return [...lines.values()].map(l => ({ ...l, cost: roundCents(stockCost(l.stock) * l.quantity) }));
}

// The cost of a plan everywhere it is shown or saved: what its lines add up to.
export function planCost(plan) {
  return roundCents(shoppingLines(plan).reduce((sum, l) => sum + l.cost, 0));
}
