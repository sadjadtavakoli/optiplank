// CW10: stock lives in ONE global list, not inside projects. Each stock has
// a stable id and a free-form libraries[] field (library tagging). Projects
// reference stock by id, not by value. A one-shot migration folds every
// legacy stock-list ("Home Depot", "Rockler", …) into the global pool,
// tagging each migrated stock with the list's name.
import assert from 'node:assert/strict';
import { createStock } from '../js/models.js';
import { createStorage } from '../js/storage.js';
import { createCompoundStorage } from '../js/compound-storage.js';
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
  // id is required for a stored stock — and must be a non-empty string.
  assert.throws(() => createStock({ name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1 }),
                /id is required/);
  assert.throws(() => createStock({ id: 0, name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1 }),
                /id is required/);
  assert.throws(() => createStock({ id: '   ', name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1 }),
                /id is required/);
}
{
  // libraries are deduped, not accepted as empty/whitespace strings.
  const s = createStock({ id: 'a', name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1, libraries: ['HD', 'HD', 'Shop'] });
  assert.deepEqual([...s.libraries].sort(), ['HD', 'Shop']);
  assert.throws(() => createStock({ id: 'a', name: 'x', type: 'dimensional', length: 1, width: 1, thickness: 1, price: 1, libraries: [''] }),
                /libraries must be non-empty strings/);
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
                /libraries must be .*strings/);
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
//     with the list name. Items shared across lists dedup and carry BOTH
//     library tags. Also works through the async compound driver.
{
  const base = createStorage(mkStore());
  const s = createCompoundStorage(base, null);
  await s.saveStockList('Home Depot', { name: 'Home Depot', items: [
    { name: '1x12 Poplar', type: 'dimensional', length: 96, width: 11.25, thickness: 0.75, price: 18.40 },
    { name: '1x6 Poplar',  type: 'dimensional', length: 96, width: 5.5,   thickness: 0.75, price: 12.60 },
  ]});
  await s.saveStockList('My workshop', { name: 'My workshop', items: [
    { name: '1x6 Poplar',  type: 'dimensional', length: 96, width: 5.5,   thickness: 0.75, price: 12.60, onHand: 2 },
    { name: 'Walnut scrap', type: 'hardwood',   length: 24, width: 4,    thickness: 0.75, price: 0, onHand: 3 },
  ]});

  let counter = 0;
  const idGen = () => `mig_${++counter}`;
  const report = await migrateToGlobalStock(s, { idGen });
  assert.equal(report.stocksCreated, 3, 'two uniques + one shared row → 3 distinct stocks');
  assert.equal(report.listsRemoved, 2);
  assert.deepEqual(await s.listStockLists(), [], 'legacy lists cleared');

  const ids = (await s.listStocks()).sort();
  assert.equal(ids.length, 3);
  const all = await Promise.all(ids.map(i => s.loadStock(i)));
  const shared = all.find(x => x.name === '1x6 Poplar');
  assert.ok(shared, '1x6 Poplar migrated once');
  assert.deepEqual([...shared.libraries].sort(), ['Home Depot', 'My workshop'],
                   'shared stock carries BOTH library tags');
  assert.equal(shared.onHand, 2, 'onHand from the list that supplied it carries over');
}

// --- Merging must not violate onHand<=quantity. Two lists with the same
//     content but different quantity + onHand pairs → merged stock keeps
//     the higher of each, clamping quantity if needed.
{
  const s = createStorage(mkStore());
  s.saveStockList('A', { name: 'A', items: [
    { name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8, quantity: 3, onHand: 3 },
  ]});
  s.saveStockList('B', { name: 'B', items: [
    { name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8, quantity: 10, onHand: 10 },
  ]});
  const report = await migrateToGlobalStock(s, { idGen: (() => { let n=0; return () => `m${++n}`; })() });
  assert.equal(report.stocksCreated, 1, 'single merged stock');
  const id = (await s.listStocks())[0];
  const merged = await s.loadStock(id);
  assert.equal(merged.onHand, 10, 'max onHand wins');
  assert.equal(merged.quantity, 10, 'max quantity, clamped above onHand');
  assert.deepEqual([...merged.libraries].sort(), ['A', 'B']);
}

// --- "Unlimited" wins when one source says null (= no cap).
{
  const s = createStorage(mkStore());
  s.saveStockList('A', { name: 'A', items: [
    { name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8, quantity: 10 },
  ]});
  s.saveStockList('B', { name: 'B', items: [
    { name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8, quantity: null },
  ]});
  await migrateToGlobalStock(s, { idGen: (() => { let n=0; return () => `m${++n}`; })() });
  const merged = await s.loadStock((await s.listStocks())[0]);
  assert.equal(merged.quantity, null, 'null (unlimited) wins over a finite cap');
}

// --- Idempotence under interruption: simulate crash by half-running (save
//     without delete), then re-run. The second pass must not duplicate.
{
  const s = createStorage(mkStore());
  s.saveStockList('A', { name: 'A', items: [
    { name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8 },
    { name: '1x6', type: 'dimensional', length: 96, width: 5.5, thickness: 0.75, price: 12.60 },
  ]});
  // Pretend a previous migration finished the first stock but then crashed:
  //   stock saved, list NOT deleted.
  s.saveStock(createStock({
    id: 'leftover_1',
    name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8,
    libraries: ['A'],
  }));
  const report = await migrateToGlobalStock(s, { idGen: (() => { let n=0; return () => `new_${++n}`; })() });
  assert.equal(report.stocksCreated, 1, 'only the second item is a new stock; the first is reused');
  const ids = (await s.listStocks()).sort();
  assert.equal(ids.length, 2, 'no duplicate');
  assert.ok(ids.includes('leftover_1'), 'pre-existing stock kept its id');
}

// --- Fresh install: nothing to migrate.
{
  const s = createStorage(mkStore());
  const report = await migrateToGlobalStock(s, { idGen: () => 'x' });
  assert.equal(report.stocksCreated, 0);
  assert.equal(report.listsRemoved, 0);
}

// --- A stock-list with null items is cleaned up without crashing.
{
  const s = createStorage(mkStore());
  s.saveStockList('Broken', { name: 'Broken' }); // no items
  const report = await migrateToGlobalStock(s, { idGen: () => 'x' });
  assert.equal(report.stocksCreated, 0);
  assert.equal(report.listsRemoved, 1, 'broken list is still removed');
  assert.deepEqual(s.listStockLists(), []);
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
