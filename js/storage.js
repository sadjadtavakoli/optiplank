import { assertValidEntityName } from './models.js';

const PREFIX = 'optiplank_';
// The app was called CutWise before; data saved then lives under this prefix.
const LEGACY_PREFIX = 'cutwise_';
const PROJECT_PREFIX = PREFIX + 'project_';
const STOCK_PREFIX = PREFIX + 'stock_';
const CONSTRAINTS_KEY = PREFIX + 'constraints';
// CW10: individual stocks (not stock-lists) live under this prefix.
const STOCK_ITEM_PREFIX = PREFIX + 'stockitem_';
// CW11: libraries (name + color).
const LIBRARY_PREFIX = PREFIX + 'library_';

// Move data saved under the old name to the new prefix. A key that already
// exists under the new prefix is kept and the old copy is dropped.
function moveLegacyKeys(localStorage) {
  const legacyKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(LEGACY_PREFIX)) legacyKeys.push(key);
  }
  for (const key of legacyKeys) {
    const newKey = PREFIX + key.slice(LEGACY_PREFIX.length);
    if (localStorage.getItem(newKey) === null) {
      localStorage.setItem(newKey, localStorage.getItem(key));
    }
    localStorage.removeItem(key);
  }
}

export function createStorage(localStorage) {
  moveLegacyKeys(localStorage);
  return {
    saveProject(name, project) {
      assertValidEntityName(name);
      localStorage.setItem(PROJECT_PREFIX + name, JSON.stringify(project));
    },

    loadProject(name) {
      const data = localStorage.getItem(PROJECT_PREFIX + name);
      return data ? JSON.parse(data) : null;
    },

    deleteProject(name) {
      localStorage.removeItem(PROJECT_PREFIX + name);
    },

    listProjects() {
      const names = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith(PROJECT_PREFIX)) {
          names.push(key.slice(PROJECT_PREFIX.length));
        }
      }
      return names;
    },

    saveStockList(name, stockList) {
      assertValidEntityName(name);
      localStorage.setItem(STOCK_PREFIX + name, JSON.stringify(stockList));
    },

    loadStockList(name) {
      const data = localStorage.getItem(STOCK_PREFIX + name);
      return data ? JSON.parse(data) : null;
    },

    deleteStockList(name) {
      localStorage.removeItem(STOCK_PREFIX + name);
    },

    listStockLists() {
      const names = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith(STOCK_PREFIX)) {
          names.push(key.slice(STOCK_PREFIX.length));
        }
      }
      return names;
    },

    saveStock(stock) {
      if (!stock || stock.id == null) throw new Error('stock.id is required');
      localStorage.setItem(STOCK_ITEM_PREFIX + stock.id, JSON.stringify(stock));
    },

    loadStock(id) {
      const data = localStorage.getItem(STOCK_ITEM_PREFIX + id);
      return data ? JSON.parse(data) : null;
    },

    deleteStock(id) {
      localStorage.removeItem(STOCK_ITEM_PREFIX + id);
    },

    listStocks() {
      const ids = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STOCK_ITEM_PREFIX)) {
          ids.push(key.slice(STOCK_ITEM_PREFIX.length));
        }
      }
      return ids;
    },

    saveLibrary(library) {
      if (!library) throw new Error('library is required');
      assertValidEntityName(library.name);
      localStorage.setItem(LIBRARY_PREFIX + library.name, JSON.stringify(library));
    },

    loadLibrary(name) {
      const data = localStorage.getItem(LIBRARY_PREFIX + name);
      return data ? JSON.parse(data) : null;
    },

    deleteLibrary(name) {
      localStorage.removeItem(LIBRARY_PREFIX + name);
    },

    listLibraries() {
      const names = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(LIBRARY_PREFIX)) {
          names.push(key.slice(LIBRARY_PREFIX.length));
        }
      }
      return names;
    },

    saveConstraints(constraints) {
      localStorage.setItem(CONSTRAINTS_KEY, JSON.stringify(constraints));
    },

    loadConstraints() {
      const data = localStorage.getItem(CONSTRAINTS_KEY);
      return data ? JSON.parse(data) : null;
    },

    exportAll() {
      const projects = {};
      const stockLists = {};
      const stocks = {};
      const libraries = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        // Order matters: longer prefixes first so stockitem_ isn't caught by stock_.
        if (key.startsWith(STOCK_ITEM_PREFIX)) {
          stocks[key.slice(STOCK_ITEM_PREFIX.length)] = JSON.parse(localStorage.getItem(key));
        } else if (key.startsWith(LIBRARY_PREFIX)) {
          libraries[key.slice(LIBRARY_PREFIX.length)] = JSON.parse(localStorage.getItem(key));
        } else if (key.startsWith(PROJECT_PREFIX)) {
          projects[key.slice(PROJECT_PREFIX.length)] = JSON.parse(localStorage.getItem(key));
        } else if (key.startsWith(STOCK_PREFIX)) {
          stockLists[key.slice(STOCK_PREFIX.length)] = JSON.parse(localStorage.getItem(key));
        }
      }
      const constraints = this.loadConstraints();
      return JSON.stringify({ projects, stockLists, stocks, libraries, constraints }, null, 2);
    },

    importAll(jsonString) {
      const data = JSON.parse(jsonString);
      if (data.projects) {
        for (const [name, project] of Object.entries(data.projects)) this.saveProject(name, project);
      }
      if (data.stockLists) {
        for (const [name, stockList] of Object.entries(data.stockLists)) this.saveStockList(name, stockList);
      }
      if (data.stocks) {
        for (const stock of Object.values(data.stocks)) this.saveStock(stock);
      }
      if (data.libraries) {
        for (const lib of Object.values(data.libraries)) this.saveLibrary(lib);
      }
      if (data.constraints) this.saveConstraints(data.constraints);
    },
  };
}
