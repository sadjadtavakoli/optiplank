// CW14: My Stock page view-model.
//
// Pure functions that take the global stock pool + all libraries + the
// user's filter selection and produce the data shape the renderer uses.
// No DOM, no storage — easy to unit test and reuse under any renderer.
//
// Search uses the same Unicode NFD + combining-mark strip the switcher
// does, so matches work across Latin accents, Persian, Vietnamese, CJK.

function foldForSearch(s) {
  return String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

// Case: no selection ⇒ every stock passes. Otherwise a stock passes if at
// least one of its library tags is in the selection (OR semantics). Null
// or undefined libraries are treated as an empty tag list.
export function filterStocksByLibraries(stocks, selected) {
  if (!Array.isArray(selected) || selected.length === 0) return [...stocks];
  const sel = new Set(selected);
  return stocks.filter(s => {
    const libs = s.libraries;
    if (!Array.isArray(libs)) return false;
    for (const l of libs) if (sel.has(l)) return true;
    return false;
  });
}

export function buildMyStockView({ stocks = [], libraries = [], selected = [], search = '' } = {}) {
  // Counts always come from the FULL pool, not from the filtered view —
  // the sidebar's badges should stay stable as the user toggles filters.
  const counts = {};
  let untaggedCount = 0;
  for (const s of stocks) {
    const libs = Array.isArray(s.libraries) ? s.libraries : [];
    if (libs.length === 0) untaggedCount++;
    for (const l of libs) counts[l] = (counts[l] || 0) + 1;
  }

  const known = new Set(libraries.map(l => l.name));
  const orphans = Object.keys(counts).filter(name => !known.has(name));

  let visible = filterStocksByLibraries(stocks, selected);
  const q = foldForSearch(search.trim());
  if (q !== '') {
    visible = visible.filter(s =>
      foldForSearch(s.name).includes(q) || foldForSearch(s.type).includes(q)
    );
  }

  return {
    stocks: visible,
    knownLibraries: [...libraries],
    counts,
    orphans,
    untaggedCount,
  };
}
