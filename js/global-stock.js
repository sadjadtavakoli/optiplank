// CW10: global stock. One flat list, referenced by id, tagged with
// free-form library names. Projects pick stocks by id and/or by library
// tag; both filters union. Empty filters mean "every stock".
//
// migrateToGlobalStock() folds the legacy saveStockList storage into the
// new global pool. It is:
//   - async (production storage is async; see compound-storage)
//   - idempotent even under interruption: looks up existing global
//     stocks by content and merges into them rather than duplicating
//   - per-list atomic: the stock-list is only deleted after its items
//     are saved, so a crash halfway leaves work for the next run
//     without losing data or duplicating ids

import { createStock, createLibrary } from './models.js';

// A collision-proof content key: JSON-encoded tuple, so control chars
// in field values can't shift one field into another.
function contentKey(item) {
  return JSON.stringify([
    item.name ?? '',
    item.type ?? '',
    item.length,
    item.width,
    item.thickness,
    item.price,
  ]);
}

// quantity is a supply CAP where null means "unlimited". When merging
// the same content from two sources, "unlimited" wins; else max.
function mergeQuantity(a, b) {
  if (a === null || b === null) return null;
  return Math.max(a, b);
}

export async function migrateToGlobalStock(storage, { idGen } = {}) {
  const lists = await storage.listStockLists();
  if (lists.length === 0) return { stocksCreated: 0, listsRemoved: 0 };

  const gen = idGen || (() => `stock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  // Index existing global stocks by content so a re-run after interruption
  // merges rather than duplicates.
  const byContent = new Map();
  for (const id of await storage.listStocks()) {
    const stock = await storage.loadStock(id);
    if (stock) byContent.set(contentKey(stock), stock);
  }

  let stocksCreated = 0;
  let listsRemoved = 0;

  for (const listName of lists) {
    const list = await storage.loadStockList(listName);
    if (!list || !Array.isArray(list.items)) {
      await storage.deleteStockList(listName);
      listsRemoved++;
      continue;
    }

    // Collapse same-content rows within the list first so one list with
    // duplicate entries becomes one Stock with the right merged fields.
    const inList = new Map();
    for (const item of list.items) {
      const key = contentKey(item);
      if (!inList.has(key)) {
        inList.set(key, {
          name: item.name ?? '',
          type: item.type,
          length: item.length,
          width: item.width,
          thickness: item.thickness,
          price: item.price,
          quantity: item.quantity ?? null,
          onHand: item.onHand || 0,
        });
      } else {
        const slot = inList.get(key);
        slot.quantity = mergeQuantity(slot.quantity, item.quantity ?? null);
        slot.onHand   = Math.max(slot.onHand, item.onHand || 0);
      }
    }

    for (const [key, fields] of inList) {
      const existing = byContent.get(key);
      if (existing) {
        const mergedLibs = existing.libraries.includes(listName)
          ? existing.libraries
          : [...existing.libraries, listName];
        const mergedOnHand = Math.max(existing.onHand || 0, fields.onHand);
        let mergedQuantity = mergeQuantity(existing.quantity, fields.quantity);
        // Clamp so createStock's onHand<=quantity invariant holds.
        if (mergedQuantity !== null && mergedOnHand > mergedQuantity) mergedQuantity = mergedOnHand;
        const next = createStock({
          id: existing.id,
          name: existing.name,
          type: existing.type,
          length: existing.length,
          width: existing.width,
          thickness: existing.thickness,
          price: existing.price,
          quantity: mergedQuantity,
          onHand: mergedOnHand,
          libraries: mergedLibs,
        });
        await storage.saveStock(next);
        byContent.set(key, next);
      } else {
        let quantity = fields.quantity;
        if (quantity !== null && fields.onHand > quantity) quantity = fields.onHand;
        const fresh = createStock({
          id: gen(),
          name: fields.name,
          type: fields.type,
          length: fields.length,
          width: fields.width,
          thickness: fields.thickness,
          price: fields.price,
          quantity,
          onHand: fields.onHand,
          libraries: [listName],
        });
        await storage.saveStock(fresh);
        byContent.set(key, fresh);
        stocksCreated++;
      }
    }

    // CW11: ensure a Library entity exists for this list's name, but
    // don't clobber a user-customised one.
    if (typeof storage.loadLibrary === 'function') {
      const existing = await storage.loadLibrary(listName);
      if (!existing) await storage.saveLibrary(createLibrary({ name: listName }));
    }

    // Per-list delete: interruption leaves remaining lists but never
    // duplicates finished ones.
    await storage.deleteStockList(listName);
    listsRemoved++;
  }

  return { stocksCreated, listsRemoved };
}

// Union of stocks picked by direct id AND stocks that carry any active
// library tag. Empty filters (or none at all) mean "every stock".
export function resolveActiveStocks(project, allStocks) {
  const activeLibraries = project?.activeLibraries ?? [];
  const activeStocks    = project?.activeStocks    ?? [];
  const anyFilter = activeLibraries.length > 0 || activeStocks.length > 0;
  if (!anyFilter) return [...allStocks];

  const libSet = new Set(activeLibraries);
  const idSet  = new Set(activeStocks);
  const picked = [];
  const seen = new Set();
  for (const s of allStocks) {
    if (seen.has(s.id)) continue;
    const byLibrary = s.libraries?.some(l => libSet.has(l));
    const byId = idSet.has(s.id);
    if (byLibrary || byId) { picked.push(s); seen.add(s.id); }
  }
  return picked;
}
