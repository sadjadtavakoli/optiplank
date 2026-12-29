// Local-first storage wrapper.
//
// Writes go to `primary` (localStorage-backed) synchronously; the user's
// data never waits on the network. If a `secondary` driver is attached
// (firestore after sign-in), writes are mirrored to it best-effort.
// Reads always come from `primary`. On attach, a one-shot bidirectional
// sync fills gaps in either store; on name conflict, local wins.

export function createCompoundStorage(primary, secondary) {
  let sec = secondary;

  function mirror(method, args) {
    if (!sec) return;
    try {
      const r = sec[method](...args);
      if (r && typeof r.catch === 'function') r.catch(e => console.warn(`cloud mirror ${method} failed:`, e));
    } catch (e) {
      console.warn(`cloud mirror ${method} failed:`, e);
    }
  }

  async function syncBidirectional() {
    if (!sec) return;
    // Projects
    const localProj = await primary.listProjects();
    let remoteProj = [];
    try { remoteProj = await sec.listProjects(); } catch (e) { console.warn('cloud listProjects failed:', e); return; }
    const localSet = new Set(localProj);
    const remoteSet = new Set(remoteProj);
    // Pull remote → local for names missing locally.
    for (const name of remoteProj) {
      if (!localSet.has(name)) {
        try { await primary.saveProject(name, await sec.loadProject(name)); } catch (e) { console.warn('pull project failed:', e); }
      }
    }
    // Push local → remote for everything else (local wins on conflict).
    for (const name of localProj) {
      try { await sec.saveProject(name, await primary.loadProject(name)); } catch (e) { console.warn('push project failed:', e); }
    }
    // Stock lists
    const localStock = await primary.listStockLists();
    let remoteStock = [];
    try { remoteStock = await sec.listStockLists(); } catch (e) { console.warn('cloud listStockLists failed:', e); return; }
    for (const name of remoteStock) {
      if (!localStock.includes(name)) {
        try { await primary.saveStockList(name, await sec.loadStockList(name)); } catch (e) { console.warn('pull stock failed:', e); }
      }
    }
    for (const name of localStock) {
      try { await sec.saveStockList(name, await primary.loadStockList(name)); } catch (e) { console.warn('push stock failed:', e); }
    }
    // Global stocks (CW10). Defensive: either side may be an older driver
    // that doesn't implement the stock methods — skip the leg if so.
    if (typeof primary.listStocks === 'function' && typeof sec.listStocks === 'function') {
      const localStockIds = await primary.listStocks();
      let remoteStockIds = [];
      try { remoteStockIds = await sec.listStocks(); } catch (e) { console.warn('cloud listStocks failed:', e); remoteStockIds = null; }
      if (remoteStockIds !== null) {
        const localStockSet = new Set(localStockIds);
        for (const id of remoteStockIds) {
          if (!localStockSet.has(id)) {
            try { await primary.saveStock(await sec.loadStock(id)); } catch (e) { console.warn('pull stock failed:', e); }
          }
        }
        for (const id of localStockIds) {
          try { await sec.saveStock(await primary.loadStock(id)); } catch (e) { console.warn('push stock failed:', e); }
        }
      }
    }
    // CW11: libraries. Defensive like the stocks leg.
    if (typeof primary.listLibraries === 'function' && typeof sec.listLibraries === 'function') {
      const localLibs = await primary.listLibraries();
      let remoteLibs = [];
      try { remoteLibs = await sec.listLibraries(); } catch (e) { console.warn('cloud listLibraries failed:', e); remoteLibs = null; }
      if (remoteLibs !== null) {
        const localSet = new Set(localLibs);
        for (const name of remoteLibs) {
          if (!localSet.has(name)) {
            try { await primary.saveLibrary(await sec.loadLibrary(name)); } catch (e) { console.warn('pull library failed:', e); }
          }
        }
        for (const name of localLibs) {
          try { await sec.saveLibrary(await primary.loadLibrary(name)); } catch (e) { console.warn('push library failed:', e); }
        }
      }
    }
    // Constraints: local is canonical, push to remote.
    const localC = await primary.loadConstraints();
    if (localC) {
      try { await sec.saveConstraints(localC); } catch (e) { console.warn('push constraints failed:', e); }
    }
  }

  return {
    async saveProject(name, project) {
      await primary.saveProject(name, project);
      mirror('saveProject', [name, project]);
    },
    async loadProject(name) {
      return await primary.loadProject(name);
    },
    async deleteProject(name) {
      await primary.deleteProject(name);
      mirror('deleteProject', [name]);
    },
    async listProjects() {
      return await primary.listProjects();
    },
    async saveStockList(name, list) {
      await primary.saveStockList(name, list);
      mirror('saveStockList', [name, list]);
    },
    async loadStockList(name) {
      return await primary.loadStockList(name);
    },
    async deleteStockList(name) {
      await primary.deleteStockList(name);
      mirror('deleteStockList', [name]);
    },
    async listStockLists() {
      return await primary.listStockLists();
    },

    // CW11: libraries. Writes mirror best-effort; reads come from primary.
    async saveLibrary(library) {
      await primary.saveLibrary(library);
      mirror('saveLibrary', [library]);
    },
    async loadLibrary(name) {
      return await primary.loadLibrary(name);
    },
    async deleteLibrary(name) {
      await primary.deleteLibrary(name);
      mirror('deleteLibrary', [name]);
    },
    async listLibraries() {
      return await primary.listLibraries();
    },

    // CW10: global stocks. Writes mirror best-effort; reads come from primary.
    async saveStock(stock) {
      await primary.saveStock(stock);
      mirror('saveStock', [stock]);
    },
    async loadStock(id) {
      return await primary.loadStock(id);
    },
    async deleteStock(id) {
      await primary.deleteStock(id);
      mirror('deleteStock', [id]);
    },
    async listStocks() {
      return await primary.listStocks();
    },
    async saveConstraints(c) {
      await primary.saveConstraints(c);
      mirror('saveConstraints', [c]);
    },
    async loadConstraints() {
      return await primary.loadConstraints();
    },

    // Attach or detach the secondary driver. Attach triggers sync.
    async setSecondary(driver) {
      sec = driver;
      if (driver) await syncBidirectional();
    },
  };
}
