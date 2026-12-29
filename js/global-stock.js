// CW10: global stock. One flat list, referenced by id, tagged with
// free-form library names. Projects pick stocks by id and/or by library
// tag; both filters union. Empty filters mean "every stock".
//
// migrateToGlobalStock() folds the legacy saveStockList storage into the
// new global pool exactly once per stored list. Same-content items across
// lists dedup — the merged stock carries every list's name as a tag.

import { createStock } from './models.js';

// Content key used only for migration dedup. Not a stock id — real ids are
// opaque so a price edit never orphans references on a project.
function contentKey(item) {
  return [item.name, item.type, item.length, item.width, item.thickness, item.price].join('\u0001');
}

export function migrateToGlobalStock(storage, { idGen } = {}) {
  const lists = storage.listStockLists();
  if (lists.length === 0) return { stocksCreated: 0, listsRemoved: 0 };

  const gen = idGen || (() => `stock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const bucketByContent = new Map(); // contentKey -> { fields, libraries: Set, onHand }

  for (const listName of lists) {
    const list = storage.loadStockList(listName);
    if (!list || !Array.isArray(list.items)) continue;
    for (const item of list.items) {
      const key = contentKey(item);
      if (!bucketByContent.has(key)) {
        bucketByContent.set(key, { fields: { ...item }, libraries: new Set(), onHand: item.onHand || 0 });
      }
      const slot = bucketByContent.get(key);
      slot.libraries.add(listName);
      // If any list marks this content as on-hand, keep the largest count —
      // owning more never hurts the plan.
      if (typeof item.onHand === 'number' && item.onHand > slot.onHand) slot.onHand = item.onHand;
    }
  }

  let created = 0;
  for (const { fields, libraries, onHand } of bucketByContent.values()) {
    const stock = createStock({
      id: gen(),
      name: fields.name ?? '',
      type: fields.type,
      length: fields.length,
      width: fields.width,
      thickness: fields.thickness,
      price: fields.price,
      quantity: fields.quantity ?? null,
      onHand,
      libraries: [...libraries],
    });
    storage.saveStock(stock);
    created++;
  }

  let removed = 0;
  for (const listName of lists) {
    storage.deleteStockList(listName);
    removed++;
  }
  return { stocksCreated: created, listsRemoved: removed };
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
