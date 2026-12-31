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

// Library tag identity: "Café" typed in a browser (NFC) and "Café" from a
// macOS filename import (NFD) look identical to a human but are different
// strings. NFC-normalise both sides when matching so clicking the
// sidebar's "Café" row actually matches the NFD-tagged stock, and the
// badge count doesn't read 0 while a stock is visible.
//
// NFC (not NFD+mark-strip) is deliberate — we fold composed/decomposed
// representations of the SAME character, but we don't fold "Café" and
// "Cafe" into one identity (that would merge intentionally-distinct
// libraries).
function toLibKey(s) {
  return String(s ?? '').normalize('NFC');
}

// Case: no selection ⇒ every stock passes. Otherwise a stock passes if at
// least one of its library tags is in the selection (OR semantics). Null
// or undefined libraries are treated as an empty tag list.
export function filterStocksByLibraries(stocks, selected) {
  if (!Array.isArray(selected) || selected.length === 0) return [...stocks];
  const sel = new Set(selected.map(toLibKey));
  return stocks.filter(s => {
    const libs = s.libraries;
    if (!Array.isArray(libs)) return false;
    for (const l of libs) if (sel.has(toLibKey(l))) return true;
    return false;
  });
}

export function buildMyStockView({ stocks = [], libraries = [], selected = [], search = '' } = {}) {
  // Counts always come from the FULL pool, not from the filtered view —
  // the sidebar's badges should stay stable as the user toggles filters.
  // Keys are NFC-normalised so that counts["Café"] doesn't split into two
  // rows depending on which editor the tag was typed in.
  const counts = {};
  let untaggedCount = 0;
  for (const s of stocks) {
    const libs = Array.isArray(s.libraries) ? s.libraries : [];
    if (libs.length === 0) untaggedCount++;
    for (const l of libs) {
      const k = toLibKey(l);
      counts[k] = (counts[k] || 0) + 1;
    }
  }

  const known = new Set(libraries.map(l => toLibKey(l.name)));
  const orphans = Object.keys(counts).filter(name => !known.has(name));

  let visible = filterStocksByLibraries(stocks, selected);
  const q = foldForSearch(search.trim());
  if (q !== '') {
    visible = visible.filter(s =>
      foldForSearch(s.name).includes(q) || foldForSearch(s.type).includes(q)
    );
  }

  // Pool-wide totals computed from the full stocks array, independent
  // of the current filter. The renderer uses these for the heading
  // subtitle so "All my stock" doesn't shrink to the filter size when
  // the user ticks a chip.
  const totalCount = stocks.length;
  const totalOnHand = stocks.filter(s => (s.onHand || 0) > 0).length;
  return {
    stocks: visible,
    knownLibraries: [...libraries],
    counts,
    orphans,
    untaggedCount,
    totalCount,
    totalOnHand,
  };
}
