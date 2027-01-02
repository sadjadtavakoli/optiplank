export function stockCost(stockItem) {
  if (stockItem.type === 'hardwood') {
    const boardFeet = (stockItem.length * stockItem.width * stockItem.thickness) / 144;
    return stockItem.price * boardFeet;
  }
  // Dimensional and sheet are priced per piece/sheet
  return stockItem.price;
}

// Rounds half-cents up like the solver's total; toFixed alone turns 8.985 into 8.98.
export function fmtMoney(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '$0.00';
  return `$${(Math.round(n * 100) / 100).toFixed(2)}`;
}
