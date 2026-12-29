// CW10: stock lives in ONE global list, not inside projects. Each stock has
// a stable id and a free-form libraries[] field (library tagging). Projects
// reference stock by id, not by value. A one-shot migration folds every
// legacy stock-list ("Home Depot", "Rockler", …) into the global pool,
// tagging each migrated stock with the list's name.
import assert from 'node:assert/strict';
import { createStock } from '../js/models.js';
import { createStorage } from '../js/storage.js';
import { migrateToGlobalStock, resolveActiveStocks } from '../js/global-stock.js';

// Minimal localStorage shim — enough for the storage driver.
function mkStore() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    clear() { map.clear(); },
    _dump() { return Object.fromEntries(map); },
  };
}

// --- Stock shape: gains id and libraries[], validates both.
{
  const s = createStock({ id: 's1', name: '1x12 Poplar', type: 'dimensional', length: 96, width: 11.25, thickness: 0.75, price: 18.40, libraries: ['Home Depot'] });
  assert.equal(s.id, 's1');
  assert.deepEqual(s.libraries, ['Home Depot']);
  assert.equal(s.onHand, 0, 'inherits StockItem defaults');
}
{
  // id is required for a stored stock
  assert.throws(() => createStock({ name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1 }),
                /id is required/);
}
{
  // libraries defaults to []
  const s = createStock({ id: 'a', name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1 });
  assert.deepEqual(s.libraries, []);
}
{
  // libraries must be an array of strings
  assert.throws(() => createStock({ id: 'a', name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1, libraries: 'nope' }),
                /libraries must be an array/);
  assert.throws(() => createStock({ id: 'a', name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1, libraries: [1] }),
                /libraries must be strings/);
}

// --- Storage CRUD: saveStock, loadStock, listStocks, deleteStock.
{
  const s = createStorage(mkStore());
  const stock = createStock({ id: 's1', name: '1x12 Poplar', type: 'dimensional', length: 96, width: 11.25, thickness: 0.75, price: 18.40 });
  s.saveStock(stock);
  assert.deepEqual(s.loadStock('s1'), stock);
  s.saveStock(createStock({ id: 's2', name: '1x6 Poplar', type: 'dimensional', length: 96, width: 5.5, thickness: 0.75, price: 12.60 }));
  assert.deepEqual([...s.listStocks()].sort(), ['s1', 's2']);
  s.deleteStock('s1');
  assert.equal(s.loadStock('s1'), null);
  assert.deepEqual(s.listStocks(), ['s2']);
}

// --- Migration: legacy saveStockList entries become global stocks tagged
//     with the list name. Idempotent. Items shared across lists dedup and
//     carry BOTH library tags.
{
  const store = mkStore();
  const s = createStorage(store);
  s.saveStockList('Home Depot', { name: 'Home Depot', items: [
    { name: '1x12 Poplar', type: 'dimensional', length: 96, width: 11.25, thickness: 0.75, price: 18.40 },
    { name: '1x6 Poplar',  type: 'dimensional', length: 96, width: 5.5,   thickness: 0.75, price: 12.60 },
  ]});
  s.saveStockList('My workshop', { name: 'My workshop', items: [
    { name: '1x6 Poplar',  type: 'dimensional', length: 96, width: 5.5,   thickness: 0.75, price: 12.60, onHand: 2 },
    { name: 'Walnut scrap', type: 'hardwood',   length: 24, width: 4,    thickness: 0.75, price: 0, onHand: 3 },
  ]});

  let counter = 0;
  const idGen = () => `mig_${++counter}`;
  const report = migrateToGlobalStock(s, { idGen });
  assert.equal(report.stocksCreated, 3, 'two uniques + one shared row → 3 distinct stocks');
  assert.equal(report.listsRemoved, 2);
  assert.deepEqual(s.listStockLists(), [], 'legacy lists cleared');

  const ids = s.listStocks().sort();
  assert.equal(ids.length, 3);
  const all = ids.map(i => s.loadStock(i));
  const shared = all.find(x => x.name === '1x6 Poplar');
  assert.ok(shared, '1x6 Poplar migrated once');
  assert.deepEqual([...shared.libraries].sort(), ['Home Depot', 'My workshop'],
                   'shared stock carries BOTH library tags');
  assert.equal(shared.onHand, 2, 'onHand from the list that supplied it carries over');
}

// --- Migration is idempotent: a second run with nothing to migrate is a no-op.
{
  const store = mkStore();
  const s = createStorage(store);
  s.saveStockList('A', { name: 'A', items: [{ name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1 }] });
  const first = migrateToGlobalStock(s, { idGen: (() => { let n = 0; return () => `one_${++n}`; })() });
  const second = migrateToGlobalStock(s, { idGen: () => 'should_not_be_used' });
  assert.equal(second.stocksCreated, 0);
  assert.equal(second.listsRemoved, 0);
  assert.equal(s.listStocks().length, first.stocksCreated);
}

// --- Fresh install: nothing to migrate.
{
  const s = createStorage(mkStore());
  const report = migrateToGlobalStock(s, { idGen: () => 'x' });
  assert.equal(report.stocksCreated, 0);
  assert.equal(report.listsRemoved, 0);
}

// --- resolveActiveStocks: union of active-stock-ids AND stocks carrying any
//     active-library tag. Empty filters mean "everything".
{
  const all = [
    createStock({ id: 'a', name: 'HD-1x12', type: 'dimensional', length: 96, width: 11.25, thickness: 0.75, price: 18.40, libraries: ['Home Depot'] }),
    createStock({ id: 'b', name: 'HD-1x6',  type: 'dimensional', length: 96, width: 5.5,   thickness: 0.75, price: 12.60, libraries: ['Home Depot', 'My workshop'] }),
    createStock({ id: 'c', name: 'walnut',  type: 'hardwood',    length: 24, width: 4,     thickness: 0.75, price: 0,     libraries: ['My workshop'] }),
    createStock({ id: 'd', name: 'orphan',  type: 'dimensional', length: 10, width: 1,     thickness: 1,    price: 1,     libraries: [] }),
  ];

  // Everything when nothing is picked.
  assert.deepEqual(resolveActiveStocks({ activeLibraries: [], activeStocks: [] }, all).map(s => s.id).sort(), ['a', 'b', 'c', 'd']);

  // Only libraries.
  assert.deepEqual(resolveActiveStocks({ activeLibraries: ['Home Depot'], activeStocks: [] }, all).map(s => s.id).sort(), ['a', 'b']);

  // Only direct ids.
  assert.deepEqual(resolveActiveStocks({ activeLibraries: [], activeStocks: ['c'] }, all).map(s => s.id).sort(), ['c']);

  // Union with dedupe.
  assert.deepEqual(resolveActiveStocks({ activeLibraries: ['Home Depot'], activeStocks: ['b', 'c'] }, all).map(s => s.id).sort(), ['a', 'b', 'c']);

  // Missing filter fields are treated as empty.
  assert.deepEqual(resolveActiveStocks({}, all).map(s => s.id).sort(), ['a', 'b', 'c', 'd']);

  // Unknown ids / libraries silently ignored (don't throw).
  assert.deepEqual(resolveActiveStocks({ activeLibraries: ['Nope'], activeStocks: ['missing'] }, all), []);
}

console.log('test-global-stock: all passed');
