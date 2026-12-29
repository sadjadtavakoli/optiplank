// CW11: libraries are first-class entities with a name (which is their id)
// and a display colour. They're the labels stocks carry in Stock.libraries;
// migration from CW10 auto-creates one Library per legacy stock-list name
// so colour chips in the UI have somewhere to come from.
import assert from 'node:assert/strict';
import { createLibrary } from '../js/models.js';
import { createStorage } from '../js/storage.js';
import { createCompoundStorage } from '../js/compound-storage.js';
import { migrateToGlobalStock } from '../js/global-stock.js';

function mkStore() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    clear() { map.clear(); },
  };
}

// --- Shape: name is required (non-empty), colour has a sensible default,
//     a hex-string colour is accepted, anything else is rejected.
{
  const lib = createLibrary({ name: 'Home Depot' });
  assert.equal(lib.name, 'Home Depot');
  assert.match(lib.color, /^#[0-9a-fA-F]{6}$/, 'default colour is a 6-digit hex');
}
{
  const lib = createLibrary({ name: 'Rockler', color: '#B5651D' });
  assert.equal(lib.color, '#B5651D');
}
{
  assert.throws(() => createLibrary({}),              /name must be/);
  assert.throws(() => createLibrary({ name: '' }),    /name must be/);
  assert.throws(() => createLibrary({ name: '   ' }), /name must be/);
  assert.throws(() => createLibrary({ name: 'OK', color: 'red' }), /color must be/);
  assert.throws(() => createLibrary({ name: 'OK', color: '#xyz' }), /color must be/);
  // Rejects names that would make unsafe Firestore doc paths or localStorage keys.
  assert.throws(() => createLibrary({ name: 'Workshop/Scrap' }), /cannot contain/);
  assert.throws(() => createLibrary({ name: '.'  }), /cannot be/);
  assert.throws(() => createLibrary({ name: '..' }), /cannot be/);
  assert.throws(() => createLibrary({ name: '__reserved__' }), /reserved/);
}

// --- Default colours are deterministic per name, so the same library on a
//     different device gets the same colour without needing to sync it.
{
  const a = createLibrary({ name: 'Home Depot' });
  const b = createLibrary({ name: 'Home Depot' });
  const c = createLibrary({ name: 'Rockler' });
  assert.equal(a.color, b.color, 'same name → same default colour');
  assert.notEqual(a.color, c.color, 'different name → different default colour');
}

// --- Storage CRUD under both the raw driver and the compound wrapper.
{
  const s = createStorage(mkStore());
  const lib = createLibrary({ name: 'Home Depot', color: '#B5651D' });
  s.saveLibrary(lib);
  assert.deepEqual(s.loadLibrary('Home Depot'), lib);
  s.saveLibrary(createLibrary({ name: 'Rockler' }));
  assert.deepEqual([...s.listLibraries()].sort(), ['Home Depot', 'Rockler']);
  s.deleteLibrary('Home Depot');
  assert.equal(s.loadLibrary('Home Depot'), null);
  assert.deepEqual(s.listLibraries(), ['Rockler']);
}
{
  const s = createCompoundStorage(createStorage(mkStore()), null);
  await s.saveLibrary(createLibrary({ name: 'A' }));
  assert.equal((await s.loadLibrary('A')).name, 'A');
  assert.deepEqual(await s.listLibraries(), ['A']);
  await s.deleteLibrary('A');
  assert.deepEqual(await s.listLibraries(), []);
}

// --- Migration (CW10) now also creates a Library entity per legacy
//     stock-list it folds into the global pool. Pre-existing libraries
//     are kept — the user may have renamed one to a custom colour.
{
  const s = createCompoundStorage(createStorage(mkStore()), null);
  await s.saveStockList('Home Depot', { name: 'Home Depot', items: [
    { name: '1x12', type: 'dimensional', length: 96, width: 11.25, thickness: 0.75, price: 18.40 },
  ]});
  await s.saveStockList('My workshop', { name: 'My workshop', items: [
    { name: 'scrap', type: 'hardwood', length: 20, width: 4, thickness: 0.75, price: 0, onHand: 2 },
  ]});
  // Pre-existing user-customised library must be preserved (not clobbered).
  await s.saveLibrary(createLibrary({ name: 'Home Depot', color: '#123456' }));

  await migrateToGlobalStock(s, { idGen: (() => { let n = 0; return () => `m${++n}`; })() });

  const names = (await s.listLibraries()).sort();
  assert.deepEqual(names, ['Home Depot', 'My workshop']);
  assert.equal((await s.loadLibrary('Home Depot')).color, '#123456', 'user colour preserved');
  assert.match((await s.loadLibrary('My workshop')).color, /^#[0-9a-fA-F]{6}$/, 'auto-created library has a hex colour');
}

// --- Library delete does NOT cascade onto stock tags (loose coupling).
//     The orphaned tag just points at no library entity until the user
//     either recreates the library or retags the stocks.
{
  const s = createStorage(mkStore());
  s.saveLibrary(createLibrary({ name: 'Rockler' }));
  s.deleteLibrary('Rockler');
  assert.equal(s.loadLibrary('Rockler'), null);
}

// --- Same validation now applies to projects and stock-lists so they
//     don't hit the same Firestore-doc-id trap at sync time.
{
  const s = createStorage(mkStore());
  assert.throws(() => s.saveProject('Kitchen/Cabinets', { name: 'x', pieces: [] }), /cannot contain/);
  assert.throws(() => s.saveProject('..', { name: 'x', pieces: [] }), /cannot be/);
  assert.throws(() => s.saveStockList('Workshop/Scrap', { name: 'x', items: [] }), /cannot contain/);
}

// --- Export/import now carries global stocks and libraries too.
{
  const s = createStorage(mkStore());
  s.saveProject('P', { name: 'P', pieces: [] });
  s.saveLibrary(createLibrary({ name: 'HD', color: '#B5651D' }));
  s.saveStock({ id: 's1', name: '1x4', type: 'dimensional', length: 72, width: 3.5, thickness: 0.75, price: 7.8, quantity: null, onHand: 0, libraries: ['HD'] });
  const json = s.exportAll();
  const parsed = JSON.parse(json);
  assert.ok(parsed.stocks && parsed.stocks.s1, 'stocks exported');
  assert.ok(parsed.libraries && parsed.libraries.HD, 'libraries exported');

  const s2 = createStorage(mkStore());
  s2.importAll(json);
  assert.deepEqual(s2.listLibraries(), ['HD'], 'libraries restored');
  assert.deepEqual(s2.listStocks(), ['s1'], 'stocks restored');
  assert.equal(s2.loadLibrary('HD').color, '#B5651D');
}

console.log('test-libraries: all passed');
