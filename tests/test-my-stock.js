// CW14: My Stock page — global pool with library filter sidebar.
//
// Pure view-model only. The DOM render is a thin pass; keyboard, add/edit
// flows, and the full workbench integration ride along with CW15.
import assert from 'node:assert/strict';
import { filterStocksByLibraries, buildMyStockView } from '../js/stock-view.js';

// --- filterStocksByLibraries: empty selection = pass-through; selected
//     names match stocks with ≥1 matching library tag.
{
  const stocks = [
    { id: 'a', libraries: ['HD'] },
    { id: 'b', libraries: ['HD', 'Scraps'] },
    { id: 'c', libraries: ['Scraps'] },
    { id: 'd', libraries: [] },              // untagged
    { id: 'e', libraries: ['UnknownLib'] },  // tag with no library row
  ];
  assert.deepEqual(filterStocksByLibraries(stocks, []).map(s => s.id),
    ['a','b','c','d','e'], 'empty selection returns everything');
  assert.deepEqual(filterStocksByLibraries(stocks, ['HD']).map(s => s.id), ['a','b']);
  assert.deepEqual(filterStocksByLibraries(stocks, ['Scraps']).map(s => s.id), ['b','c']);
  assert.deepEqual(filterStocksByLibraries(stocks, ['HD','Scraps']).map(s => s.id),
    ['a','b','c'], 'multi-select is OR');
  assert.deepEqual(filterStocksByLibraries(stocks, ['UnknownLib']).map(s => s.id), ['e']);
}

// --- Returns a NEW array; never mutates input.
{
  const stocks = [{ id: 'a', libraries: ['HD'] }];
  const out = filterStocksByLibraries(stocks, ['HD']);
  assert.notStrictEqual(out, stocks);
}

// --- Defensive on nulls: stock.libraries may be undefined or null.
{
  const stocks = [
    { id: 'a' },                     // no libraries key
    { id: 'b', libraries: null },    // null
    { id: 'c', libraries: ['HD'] },
  ];
  // No selection: all pass.
  assert.deepEqual(filterStocksByLibraries(stocks, []).map(s => s.id), ['a','b','c']);
  // Selection: null-libraries don't match.
  assert.deepEqual(filterStocksByLibraries(stocks, ['HD']).map(s => s.id), ['c']);
}

// --- buildMyStockView: visible stocks respect selection; counts always
//     reflect the FULL pool (so sidebar badges don't flicker when the
//     user toggles a filter on and off).
{
  const stocks = [
    { id: 'a', libraries: ['HD'] },
    { id: 'b', libraries: ['HD', 'Scraps'] },
    { id: 'c', libraries: ['Scraps'] },
    { id: 'd', libraries: ['UnknownLib'] },
    { id: 'e', libraries: [] },
  ];
  const libraries = [
    { name: 'HD', color: '#aaa' },
    { name: 'Scraps', color: '#bbb' },
  ];
  const view = buildMyStockView({ stocks, libraries, selected: [] });
  assert.equal(view.stocks.length, 5);
  assert.deepEqual(view.counts, { HD: 2, Scraps: 2, UnknownLib: 1 });
  assert.deepEqual(view.orphans, ['UnknownLib']);
  assert.equal(view.untaggedCount, 1);
  // Known libraries are returned in input order for stable sidebar rendering.
  assert.deepEqual(view.knownLibraries.map(l => l.name), ['HD', 'Scraps']);
}
{
  const stocks = [
    { id: 'a', libraries: ['HD'] },
    { id: 'b', libraries: ['Scraps'] },
  ];
  const libraries = [{ name: 'HD', color: '#aaa' }, { name: 'Scraps', color: '#bbb' }];
  const view = buildMyStockView({ stocks, libraries, selected: ['HD'] });
  assert.deepEqual(view.stocks.map(s => s.id), ['a'], 'selection filters visible');
  assert.deepEqual(view.counts, { HD: 1, Scraps: 1 }, 'counts come from full pool');
}

// --- Empty inputs: no crashes.
{
  const view = buildMyStockView({ stocks: [], libraries: [], selected: [] });
  assert.deepEqual(view.stocks, []);
  assert.deepEqual(view.knownLibraries, []);
  assert.deepEqual(view.orphans, []);
  assert.deepEqual(view.counts, {});
  assert.equal(view.untaggedCount, 0);
}

// --- Search: buildMyStockView accepts an optional search term that
//     filters stocks by name/type AFTER library filtering. Diacritic-
//     insensitive (same NFD fold the switcher uses).
{
  const stocks = [
    { id: 'a', name: 'Pine 2x4',  type: 'dimensional', libraries: ['HD'] },
    { id: 'b', name: 'Café plank',type: 'dimensional', libraries: ['HD'] },
    { id: 'c', name: 'Birch ply', type: 'sheet',       libraries: ['HD'] },
  ];
  const libraries = [{ name: 'HD', color: '#aaa' }];
  const view = buildMyStockView({ stocks, libraries, selected: ['HD'], search: 'cafe' });
  assert.deepEqual(view.stocks.map(s => s.id), ['b'], 'diacritic-insensitive match');

  const view2 = buildMyStockView({ stocks, libraries, selected: ['HD'], search: 'ply' });
  assert.deepEqual(view2.stocks.map(s => s.id), ['c']);

  const view3 = buildMyStockView({ stocks, libraries, selected: ['HD'], search: 'sheet' });
  assert.deepEqual(view3.stocks.map(s => s.id), ['c'], 'matches type too');
}

// --- CW14 review #1: library-tag identity is NFC-insensitive so a tag
//     typed in NFC and a tag imported in NFD match the same library row.
{
  const nfc = 'Caf\u00E9';           // 'Café' composed, 1 code point
  const nfd = 'Cafe\u0301';          // 'Café' decomposed, 2 code points
  assert.notEqual(nfc, nfd, 'different strings as far as === is concerned');

  const stocks = [
    { id: 'a', libraries: [nfd], name: 'oak',  type: 'dimensional' },
    { id: 'b', libraries: [nfc], name: 'pine', type: 'dimensional' },
  ];
  const libraries = [{ name: nfc, color: '#aaa' }];

  // Filter: selecting the NFC form still matches the NFD-tagged stock.
  assert.deepEqual(
    filterStocksByLibraries(stocks, [nfc]).map(s => s.id),
    ['a', 'b'],
    'NFC selection matches both NFC- and NFD-tagged stocks',
  );
  assert.deepEqual(
    filterStocksByLibraries(stocks, [nfd]).map(s => s.id),
    ['a', 'b'],
    'NFD selection matches both too (the fold is symmetric)',
  );

  // View: single bucket, no orphan.
  const view = buildMyStockView({ stocks, libraries, selected: [] });
  assert.deepEqual(view.orphans, [], 'no orphan when identity folds match');
  // Counts key is NFC (both tags fold to the same key).
  assert.equal(view.counts[nfc], 2, 'both stocks counted under the NFC key');
  assert.equal(Object.keys(view.counts).length, 1, 'single bucket, not split by normalisation form');
}

// --- NFC fold does NOT collapse "Café" and "Cafe" into one library
//     (that would over-merge intentionally different libraries).
{
  const stocks = [
    { id: 'a', libraries: ['Café'] },
    { id: 'b', libraries: ['Cafe'] },
  ];
  const libraries = [
    { name: 'Café', color: '#aaa' },
    { name: 'Cafe', color: '#bbb' },
  ];
  const view = buildMyStockView({ stocks, libraries, selected: [] });
  assert.equal(Object.keys(view.counts).length, 2, 'Café and Cafe stay distinct');
  assert.deepEqual(view.orphans, []);
}

console.log('test-my-stock: all passed');
