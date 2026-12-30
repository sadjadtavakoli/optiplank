import { createNeededPiece, createStockItem, createConstraints } from './models.js';
import { optimize } from './optimizer.js';
import { DIMENSIONAL_PRESETS, SHEET_PRESETS } from './presets.js';
import {
  addPieceRow, addStockRow,
  readPiecesFromTable, readStockFromTable,
  readConstraints, setConstraints,
  renderResults, parsePastedPieces,
} from './ui.js';
import { signInWithGoogle, signOut, initAuth, onAuthStateChanged } from './auth.js';
import { createStorage } from './storage.js';
import { createCompoundStorage } from './compound-storage.js';
import { buildProjectSwitcher, handleSwitcherKey, visibleProjectNames } from './switcher.js';
import { createCalcEntry, pushCalcEntry, restoreProjectFromEntry } from './history.js';
import { buildMyStockView } from './stock-view.js';
import { renderMyStockPanel } from './stock-panel.js';
import { renderHistoryPanel } from './history-panel.js';
import { migrateToGlobalStock } from './global-stock.js';

// --- Storage: local-first, cloud mirror is optional and attached on sign-in.
const localDriver = createStorage(window.localStorage);
const storage = createCompoundStorage(localDriver, null);

const piecesBody = document.getElementById('needed-pieces-body');
const stockBody = document.getElementById('stock-body');
const resultsContainer = document.getElementById('results-container');
const resultsSection = document.getElementById('results-section');

// --- Auth UI elements ---
const signInModal = document.getElementById('sign-in-modal');
const userIndicator = document.getElementById('user-indicator');
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');

function hideSignInModal() { signInModal.hidden = true; }

document.getElementById('btn-google-sign-in').addEventListener('click', async () => {
  try {
    await signInWithGoogle();
    hideSignInModal();
  } catch (e) {
    alert(e.message || 'Sign-in failed');
  }
});

document.getElementById('btn-modal-cancel').addEventListener('click', (e) => {
  e.preventDefault();
  hideSignInModal();
});

// --- Sign out ---
document.getElementById('btn-sign-out').addEventListener('click', async (e) => {
  e.preventDefault();
  await signOut();
});

// --- Auth state handler ---
async function handleAuthStateChanged(user) {
  if (user) {
    const { createFirestoreStorage } = await import('./firestore-storage.js');
    await storage.setSecondary(createFirestoreStorage(user.uid));
    hideSignInModal();
    userAvatar.src = user.photoURL || '';
    userName.textContent = user.displayName || user.email || 'User';
    userIndicator.hidden = false;
  } else {
    await storage.setSecondary(null);
    userIndicator.hidden = true;
    userAvatar.src = '';
    userName.textContent = '';
  }
  await refreshProjectList();
  await refreshStockList();
  const savedConstraints = await storage.loadConstraints();
  if (savedConstraints) setConstraints(savedConstraints);
}

// --- Needed Pieces ---
document.getElementById('btn-add-piece').addEventListener('click', () => addPieceRow(piecesBody));

document.getElementById('btn-paste-pieces').addEventListener('click', () => {
  const text = prompt('Paste tab-separated data:\nName\\tLength\\tWidth\\tThickness\\tQty\\tCanGlue\\tGrain');
  if (!text) return;
  const pieces = parsePastedPieces(text);
  for (const p of pieces) addPieceRow(piecesBody, p);
});

// --- Available Stock ---
document.getElementById('btn-add-stock').addEventListener('click', () => addStockRow(stockBody));

document.getElementById('btn-load-presets').addEventListener('click', () => {
  for (const p of DIMENSIONAL_PRESETS) addStockRow(stockBody, p);
  for (const p of SHEET_PRESETS) addStockRow(stockBody, p);
});

// --- Scan Label ---
const scanFile = document.getElementById('scan-file');
const scanPreview = document.getElementById('scan-preview');
const scanImageEl = document.getElementById('scan-image');
const scanStatus = document.getElementById('scan-status');

document.getElementById('btn-scan-label').addEventListener('click', () => {
  scanFile.click();
});

scanFile.addEventListener('change', async () => {
  const file = scanFile.files[0];
  if (!file) return;

  scanPreview.hidden = false;
  scanImageEl.src = URL.createObjectURL(file);
  scanStatus.textContent = 'Scanning...';
  scanStatus.className = 'scanning';

  try {
    const { scanImage } = await import('./scanner.js');
    const result = await scanImage(file);

    if (!result.thickness && !result.width && !result.length && !result.price) {
      scanStatus.textContent = "Couldn't read label — try a clearer photo";
      scanStatus.className = 'error';
    } else {
      scanStatus.textContent = 'Done! Review the row below.';
      scanStatus.className = 'success';
      addStockRow(stockBody, {
        name: result.name || '',
        type: result.type || 'dimensional',
        length: result.length || '',
        width: result.width || '',
        thickness: result.thickness || '',
        price: result.price || '',
        quantity: null,
      });
    }
  } catch (e) {
    scanStatus.textContent = 'Scanner unavailable';
    scanStatus.className = 'error';
    console.error('Scan error:', e);
  }

  scanFile.value = '';
});

// --- Project save/load: CW12 switcher is rendered into #project-switcher.
const projectSwitcherSlot = document.getElementById('project-switcher');
const projectName = document.getElementById('project-name');

const switcherState = {
  current: '',
  projects: [],
  open: false,
  search: '',
  highlighted: 0,
  _wasOpen: false,
};

async function openProject(name) {
  if (!name) return;
  const project = await storage.loadProject(name);
  if (!project) return;
  piecesBody.innerHTML = '';
  for (const p of project.pieces) addPieceRow(piecesBody, p);
  projectName.value = name;
  switcherState.current = name;
  switcherState.open = false;
  switcherState.search = '';
  switcherState.highlighted = 0;
  renderSwitcher();
}

function renderSwitcher() {
  // Preserve search focus + caret across re-renders so typing feels continuous.
  const prevSearchEl = projectSwitcherSlot.querySelector('[data-switcher-search]');
  const searchHadFocus = prevSearchEl && document.activeElement === prevSearchEl;
  const caretPos = searchHadFocus ? prevSearchEl.selectionStart : null;
  const justOpened = switcherState.open && !switcherState._wasOpen;

  const node = buildProjectSwitcher(document, {
    current: switcherState.current,
    projects: switcherState.projects,
    open: switcherState.open,
    search: switcherState.search,
    highlighted: switcherState.highlighted,
    onToggle: () => { switcherState.open = !switcherState.open; switcherState.highlighted = 0; renderSwitcher(); },
    onPick:   (name) => { openProject(name); },
    onNew:    () => { switcherState.open = false; switcherState.current = ''; projectName.value = ''; piecesBody.innerHTML = ''; addPieceRow(piecesBody); renderSwitcher(); },
    onSearch: (q) => { switcherState.search = q; switcherState.highlighted = 0; renderSwitcher(); },
  });
  projectSwitcherSlot.innerHTML = '';
  projectSwitcherSlot.appendChild(node);

  const nextSearch = projectSwitcherSlot.querySelector('[data-switcher-search]');
  if (nextSearch) {
    if (searchHadFocus) {
      nextSearch.focus();
      if (caretPos != null && nextSearch.setSelectionRange) {
        try { nextSearch.setSelectionRange(caretPos, caretPos); } catch {}
      }
    } else if (justOpened) {
      nextSearch.focus();
    }
  }
  switcherState._wasOpen = switcherState.open;
}

async function refreshProjectList() {
  const names = await storage.listProjects();
  switcherState.projects = [];
  for (const name of names) {
    const project = await storage.loadProject(name);
    switcherState.projects.push({
      name,
      pieces: project && Array.isArray(project.pieces) ? project.pieces.length : 0,
      lastCost: project && project.lastCost,
      lastAt:   project && project.lastAt,
    });
  }
  renderSwitcher();
}

document.getElementById('btn-save-project').addEventListener('click', async () => {
  const name = projectName.value.trim();
  if (!name) { alert('Enter a project name'); return; }
  const pieces = readPiecesFromTable(piecesBody);
  await storage.saveProject(name, { name, pieces });
  await refreshProjectList();
  switcherState.current = name;
  renderSwitcher();
});

document.getElementById('btn-delete-project').addEventListener('click', async () => {
  const name = switcherState.current;
  if (!name) return;
  if (!confirm(`Delete project "${name}"?`)) return;
  await storage.deleteProject(name);
  switcherState.current = '';
  piecesBody.innerHTML = '';
  projectName.value = '';
  await refreshProjectList();
});

// Click-outside closes the dropdown. We can't rely on `contains(ev.target)`
// alone because re-render replaces the slot's children synchronously during
// the click; the detached old nodes are no longer "contained." Checking
// closest('[data-switcher-trigger]') on the detached node still walks the
// (now orphan) parent chain, which is what we want.
document.addEventListener('click', (ev) => {
  if (!switcherState.open) return;
  if (projectSwitcherSlot.contains(ev.target)) return;
  if (ev.target && typeof ev.target.closest === 'function'
      && ev.target.closest('[data-switcher-trigger]')) return;
  switcherState.open = false;
  renderSwitcher();
});

// Keyboard: Cmd/Ctrl+K anywhere opens the panel; Escape closes; arrows move
// the highlighted row; Enter picks it.
document.addEventListener('keydown', (ev) => {
  const { nextState, action, preventDefault, pickName } = handleSwitcherKey(switcherState, ev);
  if (nextState !== switcherState) {
    switcherState.current     = nextState.current ?? switcherState.current;
    switcherState.open        = nextState.open;
    switcherState.search      = nextState.search ?? switcherState.search;
    switcherState.highlighted = nextState.highlighted ?? 0;
    renderSwitcher();
  }
  if (preventDefault && ev.preventDefault) ev.preventDefault();
  if (action === 'pick' && pickName) openProject(pickName);
});

// --- CW15: My Stock + History panels wired into the top-bar buttons.
const mystockMount = document.getElementById('mystock-mount');
const historyMount = document.getElementById('history-mount');
// Cache the stock + library snapshots we fetched on panel-open so that
// typing in the search box or toggling a library doesn't re-pull the
// whole pool from storage (and the cloud mirror) on every keystroke.
const mystockState = { selected: [], search: '', stocks: null, libraries: null };

async function reloadMyStockData() {
  const [stockIds, libNames] = await Promise.all([
    storage.listStocks(),
    storage.listLibraries(),
  ]);
  const [stocks, libraries] = await Promise.all([
    Promise.all(stockIds.map(id => storage.loadStock(id))),
    Promise.all(libNames.map(n  => storage.loadLibrary(n))),
  ]);
  mystockState.stocks = stocks.filter(Boolean);
  mystockState.libraries = libraries.filter(Boolean);
}

function renderMyStockFromCache() {
  // Preserve search caret across re-renders.
  const prev = mystockMount.querySelector('[data-stock-search]');
  const hadFocus = prev && document.activeElement === prev;
  const caret = hadFocus ? prev.selectionStart : null;

  const view = buildMyStockView({
    stocks: mystockState.stocks || [],
    libraries: mystockState.libraries || [],
    selected: mystockState.selected,
    search: mystockState.search,
  });
  const node = renderMyStockPanel(document, view, {
    selected: mystockState.selected,
    search: mystockState.search,
    onToggleLibrary: (name) => {
      const i = mystockState.selected.indexOf(name);
      if (i === -1) mystockState.selected = [...mystockState.selected, name];
      else          mystockState.selected = mystockState.selected.filter(n => n !== name);
      renderMyStockFromCache();
    },
    onSearch: (q) => { mystockState.search = q; renderMyStockFromCache(); },
  });
  mystockMount.innerHTML = '';
  mystockMount.appendChild(node);

  if (hadFocus) {
    const next = mystockMount.querySelector('[data-stock-search]');
    if (next) {
      next.focus();
      if (caret != null && next.setSelectionRange) {
        try { next.setSelectionRange(caret, caret); } catch {}
      }
    }
  }
}

async function renderHistory() {
  const name = switcherState.current;
  const project = name ? await storage.loadProject(name) : null;
  const history = (project && Array.isArray(project.history)) ? project.history : [];
  const node = renderHistoryPanel(document, { history }, {
    onRestore: async (entry) => {
      if (!name) return;
      try {
        // Re-read the live project so newer history or lastCost added
        // after this panel was rendered don't get clobbered. This is the
        // read-then-write guard the CW15 review flagged.
        const live = await storage.loadProject(name);
        if (!live) {
          alert('This project no longer exists.');
          historyMount.hidden = true;
          return;
        }
        const restored = restoreProjectFromEntry(live, entry);
        await storage.saveProject(name, restored);
        piecesBody.innerHTML = '';
        for (const p of restored.pieces) addPieceRow(piecesBody, p);
        historyMount.hidden = true;
        await refreshProjectList();
      } catch (err) {
        alert(`Could not restore: ${err && err.message ? err.message : err}`);
      }
    },
  });
  historyMount.innerHTML = '';
  historyMount.appendChild(node);
}

document.getElementById('btn-open-mystock').addEventListener('click', async () => {
  const willOpen = mystockMount.hidden;
  mystockMount.hidden = !willOpen;
  if (willOpen) {
    // Full reload only on open; keystrokes re-render from the cache.
    await reloadMyStockData();
    renderMyStockFromCache();
  }
});
document.getElementById('btn-open-history').addEventListener('click', async () => {
  const willOpen = historyMount.hidden;
  historyMount.hidden = !willOpen;
  if (willOpen) await renderHistory();
});

// CW15: run the one-shot migration from CW10 on boot. It's idempotent
// (content-key dedupe + per-list atomic delete) so re-running on every
// boot is safe and lets a user who stored data via the legacy per-list
// editor see it in the new My Stock panel without a manual step.
migrateToGlobalStock(storage).catch(err => console.warn('stock migration:', err));

// --- Stock list save/load ---
const stockSelect = document.getElementById('stock-select');
const stockName = document.getElementById('stock-name');

async function refreshStockList() {
  const names = await storage.listStockLists();
  stockSelect.innerHTML = '<option value="">— New list —</option>';
  for (const name of names) {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    stockSelect.appendChild(opt);
  }
}

document.getElementById('btn-save-stock').addEventListener('click', async () => {
  const name = stockName.value.trim();
  if (!name) { alert('Enter a stock list name'); return; }
  const items = readStockFromTable(stockBody);
  await storage.saveStockList(name, { name, items });
  await refreshStockList();
  stockSelect.value = name;
});

stockSelect.addEventListener('change', async () => {
  const name = stockSelect.value;
  if (!name) return;
  const list = await storage.loadStockList(name);
  if (!list) return;
  stockBody.innerHTML = '';
  for (const item of list.items) addStockRow(stockBody, item);
  stockName.value = name;
});

document.getElementById('btn-delete-stock').addEventListener('click', async () => {
  const name = stockSelect.value;
  if (!name) return;
  if (!confirm(`Delete stock list "${name}"?`)) return;
  await storage.deleteStockList(name);
  await refreshStockList();
  stockBody.innerHTML = '';
  stockName.value = '';
});

// --- Optimize ---
document.getElementById('btn-optimize').addEventListener('click', async () => {
  const rawPieces = readPiecesFromTable(piecesBody);
  const rawStock = readStockFromTable(stockBody);
  const rawConstraints = readConstraints();

  if (rawPieces.length === 0) { alert('Add at least one needed piece'); return; }
  if (rawStock.length === 0) { alert('Add at least one stock item'); return; }

  const pieces = rawPieces.map(p => createNeededPiece(p));
  const stock = rawStock.map(s => createStockItem(s));
  const constraints = createConstraints(rawConstraints);

  await storage.saveConstraints(constraints);
  const results = optimize(pieces, stock, constraints);

  renderResults(resultsContainer, results);
  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: 'smooth' });

  // CW13: record this run on the active project (if there is one). We
  // append a history entry and stamp lastCost/lastAt, but we DO NOT touch
  // project.pieces — "Save Project" stays the only explicit save. If the
  // project record was deleted in another tab we don't silently re-create
  // it; we clear the stale switcher reference and skip the write.
  const activeName = switcherState.current;
  if (activeName && Array.isArray(results) && results.length > 0) {
    const existing = await storage.loadProject(activeName);
    if (!existing) {
      switcherState.current = '';
      await refreshProjectList();
    } else {
      const best = results.reduce((a, b) => (a.totalCost <= b.totalCost ? a : b));
      const entry = createCalcEntry({
        cost: best.totalCost,
        strategyName: best.strategyName || best.name || 'Optimal',
        pieces,
        activeLibraries: [],
        activeStocks: [],
        boardsSummary: `${best.boardsUsed ?? best.bins?.length ?? 0} boards`,
      });
      const withHistory = pushCalcEntry(existing, entry);
      withHistory.lastCost = best.totalCost;
      withHistory.lastAt = entry.ts;
      await storage.saveProject(activeName, withHistory);
      await refreshProjectList();
    }
  }
});

// --- Import/Export ---
document.getElementById('btn-export').addEventListener('click', async () => {
  const projects = {};
  const stockLists = {};
  for (const name of await storage.listProjects()) projects[name] = await storage.loadProject(name);
  for (const name of await storage.listStockLists()) stockLists[name] = await storage.loadStockList(name);
  const constraints = await storage.loadConstraints();
  const data = JSON.stringify({ projects, stockLists, constraints }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'optiplank-data.json';
  a.click();
  URL.revokeObjectURL(url);
});

const importFile = document.getElementById('import-file');
document.getElementById('btn-import').addEventListener('click', () => importFile.click());
importFile.addEventListener('change', async () => {
  const file = importFile.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(reader.result);
      if (data.projects) {
        for (const [name, project] of Object.entries(data.projects)) await storage.saveProject(name, project);
      }
      if (data.stockLists) {
        for (const [name, stockList] of Object.entries(data.stockLists)) await storage.saveStockList(name, stockList);
      }
      if (data.constraints) await storage.saveConstraints(data.constraints);
      await refreshProjectList();
      await refreshStockList();
      alert('Data imported successfully');
    } catch (e) {
      alert('Import failed: ' + e.message);
    }
  };
  reader.readAsText(file);
  importFile.value = '';
});

// --- Init ---
async function init() {
  addPieceRow(piecesBody);
  addStockRow(stockBody);

  // Load local-first state so the app is useful immediately, before (and
  // without) sign-in.
  await refreshProjectList();
  await refreshStockList();
  const savedConstraints = await storage.loadConstraints();
  if (savedConstraints) setConstraints(savedConstraints);

  try {
    onAuthStateChanged(handleAuthStateChanged);
    await initAuth();
  } catch {
    console.warn('Firebase unavailable — running local-only');
  }
}

init();
