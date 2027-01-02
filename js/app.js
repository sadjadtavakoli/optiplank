// CW16: OptiPlank — A v2 workbench.
//
// Three views (workbench / my-stock / history) sharing the same top bar,
// stock comes from the global pool filtered by library chips.

import { createNeededPiece, createStockItem, createStock, createConstraints, createLibrary, defaultLibraryColor, DEFAULT_CONSTRAINTS } from './models.js';
import { calculate, cancelCalculation, isCalculating } from './calculate.js';
import { planCost } from './cost.js';
import { DIMENSIONAL_PRESETS, SHEET_PRESETS } from './presets.js';
import {
  addPieceRow,
  readPiecesFromTable, checkPiecesTable,
  readConstraints, setConstraints, checkSettings,
  renderResults, parsePastedPieces, checkPastedYesNo,
} from './ui.js';
import { signInWithGoogle, signOut, initAuth, onAuthStateChanged } from './auth.js';
import { createStorage } from './storage.js';
import { createCompoundStorage } from './compound-storage.js';
import { buildProjectSwitcher, handleSwitcherKey } from './switcher.js';
import { createCalcEntry, pushCalcEntry, restoreProjectFromEntry } from './history.js';
import { buildMyStockView, filterStocksByLibraries } from './stock-view.js';
import { renderMyStockPanel } from './stock-panel.js';
import { renderHistoryPanel } from './history-panel.js';
import { renderStockForm } from './stock-form.js';
import { renderLibraryForm } from './library-form.js';
import { migrateToGlobalStock } from './global-stock.js';
import {
  renderStockInlineChips,
  renderStockInlineTable,
  renderStockInlineMeta,
} from './stock-inline.js';

const localDriver = createStorage(window.localStorage);
const storage = createCompoundStorage(localDriver, null);

// ---- Element refs -----------------------------------------------------

const $ = (id) => document.getElementById(id);

const body            = document.body;
const piecesBody      = $('needed-pieces-body');
const resultsContainer = $('results-container');
const resultsSection  = $('results-section');
const emptyResults    = $('empty-results');
const signInModal     = $('sign-in-modal');
const userIndicator   = $('user-indicator');
const userAvatar      = $('user-avatar');
const userName        = $('user-name');

const viewWorkbench   = $('view-workbench');
const viewMyStock     = $('view-mystock');
const viewHistory     = $('view-history');
const viewStockForm   = $('view-stock-form');
const viewLibraryForm = $('view-library-form');
const mystockMount    = $('mystock-mount');
const historyMount    = $('history-mount');
const stockFormMount   = $('stock-form-mount');
const libraryFormMount = $('library-form-mount');

const stockInlineChips = $('stock-inline-chips');
const stockInlineBody  = $('stock-inline-body');
const stockInlineMeta  = $('stock-inline-meta');
const stockInlineWrap  = $('stock-inline-wrap');

const piecesTableWrap  = $('pieces-table-wrap');
const piecesEmptyState = $('pieces-empty-state');
const piecesCountEl    = $('pieces-count');
const autosaveNote     = $('autosave-note');
const topBreadcrumbProject = $('top-breadcrumb-project');
const btnOptimize      = $('btn-optimize');

// ---- View routing -----------------------------------------------------

// Hash-route table. Workbench is the empty hash so a fresh visit to
// the root URL lands on it with no redirect noise; sub-pages get a
// stable hash so the browser back/forward buttons can navigate
// between them the way users expect. Edit forms share the "new"
// hash — reaching the form directly via URL always lands on the
// New version; Edit mode is entered by clicking a row in My Stock.
const VIEW_TO_HASH = {
  workbench:     '',
  mystock:       '#/stock',
  history:       '#/history',
  'stock-form':  '#/stock/new',
  'library-form':'#/library/new',
};
const HASH_TO_VIEW = {
  '':                   'workbench',
  '#/':                 'workbench',
  '#/workbench':        'workbench',
  '#/stock':            'mystock',
  '#/stock/new':        'stock-form',
  '#/library/new':      'library-form',
  '#/history':          'history',
};

function viewFromLocation() {
  const h = window.location.hash || '';
  return HASH_TO_VIEW[h] || 'workbench';
}

// `push` defaults true: a user-initiated navigation adds a history
// entry so the browser back button can undo it. The popstate handler
// below calls showView(name, { push: false }) so following the
// browser's back/forward doesn't re-push the entry we just
// navigated to.
function showView(name, { push = true } = {}) {
  if (push) {
    const target = VIEW_TO_HASH[name] ?? '';
    const current = window.location.hash || '';
    const same = target === current || (target === '' && (current === '' || current === '#/'));
    if (!same) {
      // Use pushState rather than assigning location.hash so we can
      // keep the hash blank for the root view (assigning '' would
      // trigger a scroll-to-top and still leave a stray '#').
      const url = target || window.location.pathname + window.location.search;
      try { window.history.pushState({ view: name }, '', url); }
      catch { /* some sandboxes block pushState; fall back silently */ }
    }
  }
  body.setAttribute('data-view', name);
  viewWorkbench.hidden    = name !== 'workbench';
  viewMyStock.hidden      = name !== 'mystock';
  viewHistory.hidden      = name !== 'history';
  viewStockForm.hidden    = name !== 'stock-form';
  viewLibraryForm.hidden  = name !== 'library-form';
  // Topbar slot show/hide.
  for (const el of document.querySelectorAll('[data-topbar-views]')) {
    const views = (el.getAttribute('data-topbar-views') || '').split(/\s+/);
    el.hidden = !views.includes(name);
  }
  // The scanner preview is one shared element, triggered from either
  // the workbench or My Stock. Switching views should clear a leftover
  // preview / error status so the next pane doesn't inherit it — but
  // NOT while a scan is in flight, otherwise the user switching tabs
  // mid-OCR would wipe the status element that the completion callback
  // is about to write "Done! Saved to My Stock." into, leaving them
  // with no acknowledgement that the scan succeeded.
  if (!scanInFlight) {
    const sp = document.getElementById('scan-preview');
    const si = document.getElementById('scan-image');
    const ss = document.getElementById('scan-status');
    if (sp) sp.hidden = true;
    if (ss) { ss.textContent = ''; ss.className = ''; }
    if (si) si.removeAttribute('src');
  }
}

// ---- Auth UI ----------------------------------------------------------

function hideSignInModal() { signInModal.hidden = true; }
function showSignInModal() { signInModal.hidden = false; }

$('btn-sign-in').addEventListener('click', showSignInModal);
$('btn-google-sign-in').addEventListener('click', async () => {
  try { await signInWithGoogle(); hideSignInModal(); }
  catch (e) { alert(e.message || 'Sign-in failed'); }
});
$('btn-modal-cancel').addEventListener('click', (e) => { e.preventDefault(); hideSignInModal(); });
$('btn-sign-out').addEventListener('click', async (e) => { e.preventDefault(); await signOut(); });

let lastAuthUid = undefined; // undefined = pre-auth; null = signed-out; string = user uid
let authSeq = 0;
async function handleAuthStateChanged(user) {
  // Serialize across overlapping auth transitions. Without this an
  // in-flight sign-in that is still awaiting the dynamic import can
  // land AFTER a later sign-out, writing Alice's createFirestoreStorage
  // into storage.setSecondary while the UI shows "signed-out" — every
  // subsequent write (autosave, chip toggle, Calculate append) would
  // then silently go to Alice's Firestore. The seq counter makes each
  // await a cancel-point for superseded handlers.
  const myCall = ++authSeq;
  const uid = user ? user.uid : null;
  const principalChanged = lastAuthUid !== undefined && lastAuthUid !== uid;

  // On a principal change (sign-out, or sign-in as a different user),
  // Alice's pending edits must land in Alice's storage — NOT in Bob's
  // Firestore after setSecondary swaps the mirror underneath. Flush
  // and clear the per-project UI BEFORE swapping storage.secondary.
  // mystockState's chip selection + search belong to the previous
  // principal too, so they're cleared here as well; otherwise the
  // next user opens My Stock with Alice's library filter applied
  // (silently hiding their stock) and a scan done there auto-tags
  // their new stock with Alice's library names.
  // Stage 1: flush Alice's pending edits while her secondary is still
  // attached — write her work to her own storage, not Bob's. Scan
  // state is view-local and safe to reset eagerly; the broader UI
  // state cleanup stays deferred to Stage 2 (after the new secondary
  // is successfully attached), so a Firestore init failure doesn't
  // leave the user looking at an empty workbench they didn't expect.
  if (principalChanged) {
    ++scanSeq;
    scanInFlight = false;
    if (scanPreview) scanPreview.hidden = true;
    if (scanStatus) { scanStatus.textContent = ''; scanStatus.className = ''; }
    if (scanImageEl) scanImageEl.removeAttribute('src');
    if (scanFile) scanFile.value = '';
    if (currentScanObjectUrl) {
      URL.revokeObjectURL(currentScanObjectUrl);
      currentScanObjectUrl = null;
    }
    await flushPendingAutosave();
    if (myCall !== authSeq) return;
  }

  // Capture the seed gate value BEFORE this transition marks it.
  // Scope per-uid for signed-in users (so Bob signing into the same
  // browser after Alice doesn't skip his seed), fall back to a
  // per-browser flag when signed out. Previously the flag was
  // single-key and gated out every secondary user on the same device.
  const seedKey = user ? `optiplank:seeded:${user.uid}` : 'optiplank:seeded:anon';
  let hasSeededForThisPrincipal = false;
  try { hasSeededForThisPrincipal = localStorage.getItem(seedKey) === '1'; } catch {}

  // Storage swap FIRST, state cleanup AFTER. If the swap fails, we
  // bail with lastAuthUid rolled back and Alice's UI intact.
  if (user) {
    try {
      const { createFirestoreStorage } = await import('./firestore-storage.js');
      if (myCall !== authSeq) return;
      await storage.setSecondary(createFirestoreStorage(user.uid));
      if (myCall !== authSeq) return;
    } catch (err) {
      console.error('firestore attach failed:', err);
      // Firebase thinks the user is signed in but the cloud mirror
      // failed to attach. Without this signOut, the top bar keeps the
      // signed-out chrome (Sign In button visible, user indicator
      // hidden with its Sign Out trapped inside), so the user has no
      // way back to a clean state. Roll Firebase auth back to match
      // the local reality.
      alert('Sign-in storage is unavailable — signing you out so local and cloud stay in sync. Try again when the connection recovers.');
      try { await signOut(); } catch (e2) { console.error('signOut after attach failure also failed:', e2); }
      return;
    }
  } else {
    try {
      await storage.setSecondary(null);
      if (myCall !== authSeq) return;
    } catch (err) {
      // Sign-out mirror detach failed (perms, transient). Without
      // this guard the rejection bubbles out and lastAuthUid stays
      // at the previous uid — then the next sign-in computes
      // principalChanged against the stale uid and may skip the
      // Stage-2 cleanup for a real principal change. Log, continue
      // anyway: the user asked to sign out, their local-only session
      // is still usable.
      console.error('setSecondary(null) on sign-out failed:', err);
    }
  }

  // Commit the principal transition only once the swap succeeded.
  lastAuthUid = uid;

  // Stage 2: now that the new secondary is in place, clear the
  // per-user UI tied to the previous principal.
  if (principalChanged) {
    switcherState.current = '';
    switcherState.open = false;
    switcherState.search = '';
    switcherState.highlighted = 0;
    piecesBody.innerHTML = '';
    activeLibraries = [];
    historyState.activeIndex = 0;
    mystockState.selected = [];
    mystockState.search = '';
    hidePlan();
    if (topBreadcrumbProject) topBreadcrumbProject.textContent = 'Project';
    clearAutosaveStamp();
    if (autosaveNote) autosaveNote.textContent = '';
    updatePiecesEmptyState();
  }

  if (user) {
    hideSignInModal();
    if (user.photoURL) userAvatar.src = user.photoURL;
    else userAvatar.removeAttribute('src');
    userName.textContent = user.displayName || user.email || 'User';
    userIndicator.hidden = false;
    $('btn-sign-in').hidden = true;
  } else {
    userIndicator.hidden = true;
    userAvatar.removeAttribute('src');
    userName.textContent = '';
    $('btn-sign-in').hidden = false;
  }
  await refreshProjectList();
  await reloadStockPool();
  // Seed preset lumber when the stock pool is empty AND this browser
  // has never seen a signed-in principal — covers:
  //   (a) first-time visitor, not signed in                → seeds to local
  //   (b) first-time visitor who signs in straight away    → seeds to local; the
  //       compound-storage mirror pushes them to the user's fresh Firestore
  // maybeSeedPresets re-checks pool.length internally, so a returning
  // user whose cloud has stocks (pulled into local by syncBidirectional)
  // is a no-op here. We call it regardless of `user` so case (b) is
  // not skipped.
  // Guarded: maybeSeedPresets calls reloadStockPool internally; a
  // transient Firestore read failure there would otherwise reject
  // the whole auth handler before the final renderInlineStock /
  // loadConstraints block runs.
  if (!hasSeededForThisPrincipal) {
    try { await maybeSeedPresets(); }
    catch (e) { console.warn('maybeSeedPresets failed:', e); }
  }
  // Only mark this principal as seeded when the pool actually has
  // stock after the attempt. A failed seed (offline, perms) leaves
  // the flag unset so the next transition retries. The key is
  // per-uid so each user on a shared browser is evaluated on their
  // own merits.
  if (stockPool.stocks.length > 0) {
    try { localStorage.setItem(seedKey, '1'); } catch {}
  }
  renderInlineStock();
  const savedConstraints = await storage.loadConstraints();
  if (savedConstraints) setConstraints(savedConstraints);
}

// The input has changed, so a calculation that is still going is of no use.
function stopCalculating() {
  cancelCalculation();
  updatePiecesEmptyState();
}

function hidePlan() {
  stopCalculating();
  resultsSection.hidden = true;
  emptyResults.hidden = false;
}

// ---- Pieces UI --------------------------------------------------------

function updatePiecesEmptyState() {
  const count = piecesBody.querySelectorAll('tr').length;
  if (piecesCountEl) piecesCountEl.textContent = ` · ${count}`;
  if (piecesEmptyState && piecesTableWrap) {
    piecesEmptyState.hidden = count > 0;
    piecesTableWrap.hidden = count === 0;
  }
  if (btnOptimize) {
    btnOptimize.disabled = count === 0;
    btnOptimize.textContent = isCalculating() ? 'Calculating…'
      : count === 0 ? '⌁ Calculate (add pieces first)' : '⌁ Calculate';
  }
}

piecesBody.addEventListener('pieces-changed', stopCalculating);
piecesBody.addEventListener('input', stopCalculating);
document.querySelector('.settings-grid').addEventListener('input', stopCalculating);

function addPieceAndFocus(ev) {
  if (ev) ev.preventDefault();
  addPieceRow(piecesBody);
  // Focus the new row's name input so the user can start typing right
  // away. The last tr is the one we just added.
  const rows = piecesBody.querySelectorAll('tr');
  const lastRow = rows[rows.length - 1];
  const nameInput = lastRow && lastRow.querySelector('.piece-name');
  if (nameInput) nameInput.focus();
}
$('btn-add-piece').addEventListener('click', addPieceAndFocus);
$('btn-add-piece-empty').addEventListener('click', addPieceAndFocus);
$('btn-add-piece-bottom').addEventListener('click', addPieceAndFocus);
// An in-page box, because prompt() has one line and can lose line breaks and
// a blank first column.
const pasteDialog = $('paste-dialog');
const pasteText = $('paste-text');
const pasteError = $('paste-error');
function openPasteDialog() {
  pasteText.value = '';
  pasteError.hidden = true;
  pasteDialog.showModal();
  pasteText.focus();
}
function addPastedPieces() {
  const pieces = parsePastedPieces(pasteText.value);
  const unclear = checkPastedYesNo(pieces);
  if (unclear.length > 0) {
    pasteError.textContent = `Nothing was added. Please fix:\n${unclear.join('\n')}`;
    pasteError.hidden = false;
    return;
  }
  pasteDialog.close();
  if (pieces.length === 0) return;
  for (const p of pieces) addPieceRow(piecesBody, p);
  const problems = checkPiecesTable(piecesBody);
  if (problems.length > 0) alert(`Some values need fixing:\n${problems.join('\n')}`);
}
$('btn-paste-add').addEventListener('click', addPastedPieces);
$('btn-paste-cancel').addEventListener('click', () => pasteDialog.close());
$('btn-paste-pieces').addEventListener('click', (ev) => { ev.preventDefault(); openPasteDialog(); });
$('btn-paste-pieces-empty').addEventListener('click', (ev) => { ev.preventDefault(); openPasteDialog(); });

// ---- Presets (empty-state quick-start) --------------------------------

const PRESET_PIECES = {
  'table-top':      [{ name: 'Top', length: 48, width: 18, thickness: 0.75, quantity: 1, grainSensitive: true }],
  'bookcase':       [
    { name: 'Side',  length: 48, width: 11, thickness: 0.75, quantity: 2, grainSensitive: true },
    { name: 'Shelf', length: 30, width: 11, thickness: 0.75, quantity: 4, grainSensitive: true },
    { name: 'Back',  length: 48, width: 30, thickness: 0.25, quantity: 1 },
  ],
  'cutting-board':  [{ name: 'Board', length: 14, width: 10, thickness: 1.5, quantity: 1 }],
  'drawer-box':     [
    { name: 'Side',   length: 18, width: 5, thickness: 0.5, quantity: 2 },
    { name: 'Front',  length: 12, width: 5, thickness: 0.5, quantity: 1 },
    { name: 'Back',   length: 12, width: 5, thickness: 0.5, quantity: 1 },
    { name: 'Bottom', length: 12, width: 18, thickness: 0.25, quantity: 1 },
  ],
};

document.querySelectorAll('.preset').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-preset');
    const pieces = PRESET_PIECES[key] || [];
    for (const p of pieces) addPieceRow(piecesBody, p);
  });
});

$('btn-reset-settings').addEventListener('click', async (ev) => {
  ev.preventDefault();
  setConstraints(DEFAULT_CONSTRAINTS);
  stopCalculating();
  // Persist, or the old values rehydrate on the next load.
  await storage.saveConstraints(DEFAULT_CONSTRAINTS);
});

// ---- Scan Label -------------------------------------------------------

const scanFile = $('scan-file');
const scanPreview = $('scan-preview');
const scanImageEl = $('scan-image');
const scanStatus = $('scan-status');

$('btn-scan-label').addEventListener('click', (ev) => { ev.preventDefault(); scanFile.click(); });

// The Blob URL of the previous scan preview, held so we can revoke it
// before replacing scanImageEl.src on the next scan. Without this, each
// scan registers another URL that pins its Blob in memory for the
// lifetime of the page.
let currentScanObjectUrl = null;
// Scan sequence number. If the user picks a second file while OCR on
// the first is still running, the first's completion must not save,
// render, or overwrite the second's status — both would complete and
// the user would end up with two near-duplicate stocks.
let scanSeq = 0;
let scanInFlight = false;
scanFile.addEventListener('change', async () => {
  const file = scanFile.files[0];
  if (!file) return;
  const myScan = ++scanSeq;
  scanInFlight = true;
  // Snapshot the auto-tag libraries at scan-START, not at save-time.
  // Only use the workbench's activeLibraries, since that chip is a
  // filter that also seeds the saved project's library set — a tag
  // the user has already applied to this project. My Stock's
  // mystockState.selected is a DISPLAY filter ("show me HD rows");
  // treating it as a library assignment would permanently mis-tag
  // scanned stock (user filters HD to find a row, snaps a Rockler
  // label, row is saved as 'HD'). When the scan is triggered from
  // My Stock we therefore leave the new stock untagged and let the
  // user assign libraries explicitly.
  const inWorkbench = body.getAttribute('data-view') === 'workbench';
  const scanLibs = inWorkbench ? [...activeLibraries] : [];
  // Single try / finally guarantees scanFile.value and scanInFlight
  // always reset, even when reloadStockPool or any other post-save
  // step rejects — otherwise an intermittent Firestore read would
  // leave scanInFlight=true (so showView never clears the stale
  // preview) and scanFile.value set (so re-selecting the same file
  // silently no-ops).
  try {
    scanPreview.hidden = false;
    if (currentScanObjectUrl) URL.revokeObjectURL(currentScanObjectUrl);
    currentScanObjectUrl = URL.createObjectURL(file);
    scanImageEl.src = currentScanObjectUrl;
    scanStatus.textContent = 'Scanning…';
    scanStatus.className = 'scanning';
    let result;
    try {
      const { scanImage } = await import('./scanner.js');
      if (myScan !== scanSeq) return; // superseded
      result = await scanImage(file);
      if (myScan !== scanSeq) return;
    } catch (e) {
      if (myScan !== scanSeq) return;
      scanStatus.textContent = 'Scanner unavailable';
      scanStatus.className = 'error';
      console.error('Scan error:', e);
      return;
    }
    if (!result.thickness && !result.width && !result.length && !result.price) {
      scanStatus.textContent = "Couldn't read label — try a clearer photo";
      scanStatus.className = 'error';
      return;
    }
    // Both createStock (validation) AND storage.saveStock (persistence)
    // can throw. Wrap them together so a scanner that returns an
    // unrecognized `type` doesn't leave the status text stuck on
    // 'Scanning…'.
    try {
      // Re-check library membership at save-time: another tab or device
      // may have deleted one of the ticked libraries during OCR, which
      // would otherwise leave the saved row pointing at an orphan tag.
      const liveLibNames = new Set((stockPool.libraries || []).map(l => l && l.name));
      const scanLibsSafe = scanLibs.filter(n => liveLibNames.has(n));
      const stock = createStock({
        id: `stock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name: result.name || 'Scanned stock',
        type: result.type || 'dimensional',
        length: result.length || 96,
        width: result.width || 1,
        thickness: result.thickness || 0.75,
        price: result.price || 0,
        quantity: null,
        onHand: 0,
        libraries: scanLibsSafe,
      });
      // Supersession check BEFORE the persistence call.
      if (myScan !== scanSeq) return;
      await storage.saveStock(stock);
      if (myScan !== scanSeq) return;
    } catch (e) {
      if (myScan !== scanSeq) return;
      scanStatus.textContent = `Scan succeeded, couldn't save: ${e && e.message ? e.message : e}`;
      scanStatus.className = 'error';
      console.error('Scan save error:', e);
      return;
    }
    try {
      await reloadStockPool();
    } catch (e) {
      if (myScan !== scanSeq) return;
      // Save landed but the follow-up pool refresh failed. The row is
      // saved; the table will pick it up on next reload.
      console.warn('reloadStockPool after scan failed:', e);
    }
    if (myScan !== scanSeq) return;
    renderInlineStock();
    // If the user opened the scanner from the My Stock full-page view,
    // re-render it too so the just-scanned row appears in the table in
    // front of them. Otherwise the scan looks lost.
    if (body.getAttribute('data-view') === 'mystock') renderMyStock();
    // Scans from My Stock save with scanLibs = [] (no library tag).
    // If the user has chip filters active in My Stock, the new row is
    // hidden by their own filter and a plain "Done! Saved to My
    // Stock." toast would read as if nothing happened. Call out the
    // visibility gap so the user knows to clear chips if they want to
    // see it.
    const mystockFilterActive =
      body.getAttribute('data-view') === 'mystock' &&
      mystockState.selected.length > 0 &&
      (!Array.isArray(scanLibs) || scanLibs.length === 0);
    scanStatus.textContent = mystockFilterActive
      ? 'Done! Saved to My Stock. Clear filters to see the new row (no tags).'
      : 'Done! Saved to My Stock.';
    scanStatus.className = 'success';
  } finally {
    // Only clear per-scan state for THIS scan's invocation. A newer
    // scan may have superseded; its own invocation owns the flags.
    if (myScan === scanSeq) {
      scanFile.value = '';
      scanInFlight = false;
    }
  }
});

// ---- Project switcher -------------------------------------------------

const projectSwitcherSlot = $('project-switcher');

const switcherState = {
  current: '',
  projects: [],
  open: false,
  search: '',
  highlighted: 0,
  _wasOpen: false,
};

let openSeq = 0;
async function openProject(name) {
  if (!name) return;
  // Claim the next sequence number BEFORE any await. Otherwise an onNew
  // or onDelete clicked while this handler is still waiting on the
  // initial flushPendingAutosave would bump openSeq first, then this
  // openProject's later bump would supersede the user's follow-up
  // click, writing project 'name' into piecesBody after onNew already
  // cleared it.
  const myCall = ++openSeq;
  // Flush any pending debounced autosave against the OUTGOING project
  // before we swap state — otherwise the 500 ms timer fires with the
  // new project's pieces and writes them to the old project (or vice
  // versa, depending on timing). This is what loses the last typed
  // character when the user switches projects quickly.
  await flushPendingAutosave();
  if (myCall !== openSeq) return;
  // Serialize openProject against itself: if the user clicks A then
  // quickly clicks B and B's loadProject resolves first, A's would
  // otherwise resolve later and overwrite B's piecesBody while
  // switcherState.current already says 'B'. Only the newest call writes.
  let project;
  try {
    project = await storage.loadProject(name);
  } catch (err) {
    if (myCall !== openSeq) return;
    console.error('loadProject failed:', err);
    alert(`Couldn't open "${name}": ${err && err.message ? err.message : err}`);
    switcherState.open = false;
    renderSwitcher();
    return;
  }
  if (myCall !== openSeq) return; // a newer openProject has taken over
  if (!project) {
    // The switcher row the user clicked is stale — the project was
    // deleted by another tab or device. Close the dropdown, refresh
    // the list, and let the user know why nothing happened.
    switcherState.open = false;
    renderSwitcher();
    await refreshProjectList();
    alert(`"${name}" is no longer available — it may have been deleted elsewhere.`);
    return;
  }
  // Suspend autosave while we rebuild piecesBody AND while
  // reloadStockPool runs. addPieceRow dispatches 'pieces-changed' per
  // row, and reloadStockPool's prune step can mutate activeLibraries
  // and call autosaveSoon — neither should schedule a debounced write
  // (or fire stampAutosave for "auto-saved just now") when the user
  // didn't actually edit anything. Keeping the flag through both
  // means autosaveSoon short-circuits for the whole load.
  isLoadingProject = true;
  try {
    piecesBody.innerHTML = '';
    // Default to [] so a stored project with no `pieces` key (older
    // record, partial Firestore read, hand-edited import) doesn't throw
    // and leave switcherState half-updated below.
    for (const p of (project.pieces || [])) addPieceRow(piecesBody, p);
    hidePlan(); // it belongs to the project that is open until now
    switcherState.current = name;
    switcherState.open = false;
    switcherState.search = '';
    switcherState.highlighted = 0;
    // Restore activeLibraries (used for library-chip filter state).
    activeLibraries = Array.isArray(project.activeLibraries) ? [...project.activeLibraries] : [];
    historyState.activeIndex = 0; // land on the newest entry in the new project
    // Reload the stock pool so reloadStockPool's prune step can drop any
    // name from activeLibraries that is no longer a live library (another
    // tab or device may have deleted it since this project was saved).
    try { await reloadStockPool(); } catch (e) { console.warn('reloadStockPool on openProject failed:', e); }
  } finally {
    isLoadingProject = false;
  }
  // If the prune actually dropped a ghost library, persist the fix
  // directly (silently, no stamp) so the saved record catches up to
  // the in-memory state. Without this the autosave was gated above
  // and the fix would sit only in memory until the next real edit.
  const projectLibs = Array.isArray(project.activeLibraries) ? project.activeLibraries : [];
  if (projectLibs.length !== activeLibraries.length ||
      projectLibs.some((n, i) => n !== activeLibraries[i])) {
    try {
      await withProjectLock(name, async () => {
        const existing = await storage.loadProject(name);
        if (!existing) return;
        await storage.saveProject(name, { ...existing, activeLibraries: [...activeLibraries] });
      });
    } catch (e) { console.warn('post-prune save failed:', e); }
  }
  // Final supersession check — a newer openProject / onNew / onDelete
  // that fired while reloadStockPool was in flight already updated
  // switcherState.current + piecesBody. Without this guard the older
  // call's tail (renderSwitcher, breadcrumb, view re-render) runs over
  // the newer state.
  if (myCall !== openSeq) return;
  renderSwitcher();
  renderInlineStock();
  updatePiecesEmptyState();
  if (topBreadcrumbProject) topBreadcrumbProject.textContent = name;
  // Don't claim 'auto-saved' on load — nothing has been saved. Stay
  // blank until the first real write runs stampAutosave(). Also
  // cancel any decay timer armed against the previous project so it
  // can't fire later and paint 'auto-saved' here by accident.
  clearAutosaveStamp();
  if (autosaveNote) autosaveNote.textContent = '';
  // Re-render whatever view is currently showing so its per-project
  // panel (history timeline, My Stock crumbs) reflects the new project
  // instead of continuing to show the old one under a new breadcrumb.
  const view = body.getAttribute('data-view');
  if (view === 'history') renderHistoryView();
  else if (view === 'mystock') renderMyStock();
}

function renderSwitcher() {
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
    onNew:    async () => {
      // Bump openSeq so an in-flight openProject whose loadProject is
      // still pending bails out when it resolves, instead of writing its
      // project into piecesBody after onNew has already cleared it.
      // Without this, "click Recent A → + New" while A is still loading
      // lands the user back on A.
      ++openSeq;
      // Same flush-before-state-swap as openProject: a pending autosave
      // against the previous project must land before we clear it.
      await flushPendingAutosave();
      switcherState.open = false;
      switcherState.current = '';
      piecesBody.innerHTML = '';
      activeLibraries = [];
      historyState.activeIndex = 0;
      // Reset the results pane the same way openProject does — without
      // this, the previous project's hero cost, strips and shopping
      // list stay visible under the new project's empty pieces table.
      hidePlan();
      clearAutosaveStamp();
      if (autosaveNote) autosaveNote.textContent = '';
      renderSwitcher();
      // Mirror openProject: re-render the per-project view so a user in
      // History doesn't keep seeing the previous project's entries.
      const v = body.getAttribute('data-view');
      if (v === 'history') renderHistoryView();
      else if (v === 'mystock') renderMyStock();
      renderInlineStock();
      updatePiecesEmptyState();
      if (topBreadcrumbProject) topBreadcrumbProject.textContent = 'Project';
    },
    onSearch: (q) => { switcherState.search = q; switcherState.highlighted = 0; renderSwitcher(); },
    onDelete: async (name) => {
      if (!confirm(`Delete project "${name}"?`)) return;
      // Flush any pending autosave against the outgoing project before
      // we remove it, otherwise the debounced write can land on the
      // name we're about to delete and recreate it.
      await flushPendingAutosave();
      try {
        await storage.deleteProject(name);
      } catch (err) {
        alert(`Could not delete project: ${err && err.message ? err.message : err}`);
        return;
      }
      // Close the dropdown panel on delete, mirroring onPick / onNew,
      // so the user doesn't have to hunt for an escape once their row
      // disappears from under the cursor.
      switcherState.open = false;
      if (switcherState.current === name) {
        ++openSeq; // cancel any in-flight openProject on the deleted name
        switcherState.current = '';
        piecesBody.innerHTML = '';
        activeLibraries = [];
        historyState.activeIndex = 0;
        hidePlan();
        updatePiecesEmptyState();
        if (topBreadcrumbProject) topBreadcrumbProject.textContent = 'Project';
        clearAutosaveStamp();
        if (autosaveNote) autosaveNote.textContent = '';
        // Re-render inline library chips so the workbench doesn't keep
        // showing them with the previous project's ✓ state. openProject
        // and onNew already do this; onDelete missed it.
        renderInlineStock();
        const v = body.getAttribute('data-view');
        if (v === 'history') renderHistoryView();
        else if (v === 'mystock') renderMyStock();
      }
      await refreshProjectList();
    },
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

  // Do NOT touch autosaveNote here. renderSwitcher runs on every search
  // keystroke / toggle / pick, and clobbering this text would erase the
  // 10-second "auto-saved just now" stamp stampAutosave writes. The
  // label is now owned by openProject / onNew / onDelete / stampAutosave.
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

// Per-project save queue: chains writes so Calculate's history append and
// autosave's piece write never race. Without this, read-modify-write can
// drop whichever write landed last (seen when a keystroke's autosave and
// a Calculate click both resolve "existing" from the same older snapshot).
const saveQueues = new Map();
function withProjectLock(name, fn) {
  const prev = saveQueues.get(name) || Promise.resolve();
  const next = prev.catch(() => {}).then(fn);
  saveQueues.set(name, next);
  // Clean up when the chain quiesces so the Map doesn't grow unbounded
  // as the user cycles through projects.
  next.finally(() => {
    if (saveQueues.get(name) === next) saveQueues.delete(name);
  }).catch(() => {});
  return next;
}

// Autosave: any edit to the pieces body saves to the current project,
// debounced so a keystroke storm doesn't become a Firestore round-trip
// storm for signed-in users.
async function autosaveProject() {
  const name = switcherState.current;
  if (!name) return;
  return withProjectLock(name, async () => {
    const existing = await storage.loadProject(name);
    if (!existing) {
      // The project was deleted by another tab/device while this user
      // was editing. Silently bailing would throw every subsequent
      // keystroke on the floor with 'auto-saved' still stamped from
      // the last successful write. Make the loss visible and clear
      // switcherState.current so the next edit materialises a fresh
      // Untitled via ensureProject instead of targeting a ghost.
      if (switcherState.current === name) {
        switcherState.current = '';
        clearAutosaveStamp();
        if (autosaveNote) autosaveNote.textContent = 'project removed elsewhere — edits not saved';
        if (topBreadcrumbProject) topBreadcrumbProject.textContent = 'Project';
      }
      await refreshProjectList();
      renderSwitcher();
      return;
    }
    const pieces = readPiecesFromTable(piecesBody);
    await storage.saveProject(name, { ...existing, pieces, activeLibraries: [...activeLibraries] });
    stampAutosave();
  });
}

// "auto-saved just now" decays to "auto-saved" after 10 s so a user who
// comes back to the tab 30 min later doesn't see the stale "just now".
let autosaveStampTimer = null;
// Cancel any in-flight stamp timer. Call from every state swap that
// clears autosaveNote (openProject, onNew, onDelete, principal change)
// so a stamp armed against the outgoing project can't fire later and
// paint 'auto-saved' over a different project that was never saved.
function clearAutosaveStamp() {
  if (autosaveStampTimer) {
    clearTimeout(autosaveStampTimer);
    autosaveStampTimer = null;
  }
}
function stampAutosave() {
  if (!autosaveNote) return;
  autosaveNote.textContent = 'auto-saved just now';
  if (autosaveStampTimer) clearTimeout(autosaveStampTimer);
  autosaveStampTimer = setTimeout(() => {
    if (autosaveNote) autosaveNote.textContent = 'auto-saved';
  }, 10000);
}
let autosaveTimer = null;
// Set true while openProject is swapping piecesBody from storage, so
// the per-row 'pieces-changed' events it dispatches don't schedule a
// redundant autosave of content that just came from disk.
let isLoadingProject = false;
function autosaveSoon() {
  if (isLoadingProject) return;
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    // Null the id as the first thing the callback does, so after the
    // timer fires flushPendingAutosave's `if (autosaveTimer)` check
    // correctly reads "no pending save" instead of thinking the dead
    // id means a save is still queued.
    autosaveTimer = null;
    autosaveProject().catch(() => {});
  }, 500);
}
// Cancel any pending debounced autosave and let every in-flight save
// finish before returning. Call before any state swap (openProject,
// onNew) that would make a late write land on the wrong project.
//
// Three paths write to a project: the debounced keystroke autosave
// (autosaveSoon → setTimeout → autosaveProject), the chip-toggle
// autosave (direct autosaveProject call), and Calculate's history
// append. The first is caught by the timer flush; the other two sit
// on withProjectLock's chain, so we also have to await whatever is
// queued for the current project name before we swap state.
async function flushPendingAutosave() {
  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
    autosaveTimer = null;
    await autosaveProject().catch(() => {});
  }
  const name = switcherState.current;
  if (name) {
    const queued = saveQueues.get(name);
    if (queued) await queued.catch(() => {});
  }
}
piecesBody.addEventListener('pieces-changed', autosaveSoon);
piecesBody.addEventListener('input', autosaveSoon);
// A field marked as bad loses its mark as soon as it is edited.
document.addEventListener('input', (ev) => ev.target.removeAttribute('aria-invalid'));

// If there's no current project when the user types pieces, materialise
// one as "Untitled" on first calculate. The *entire* check-then-create
// (including the switcherState.current short-circuit) sits under a
// single serialising lock keyed to the creation step — NOT a global
// registry lock, so it does not serialise against per-project autosave
// or openProject on other names. Its only job is to keep two very
// rapid Calculates from both passing the "current===''" gate and
// creating two Untitled projects.
async function ensureProject(seed) {
  const candidate = await withProjectLock('__create-untitled__', async () => {
    // Re-check inside the lock. Click 1 already set switcherState.current
    // before releasing; click 2 sees it here and returns the same name.
    if (switcherState.current) return switcherState.current;
    let base = 'Untitled';
    let name = base;
    let i = 2;
    const names = await storage.listProjects();
    while (names.includes(name)) { name = `${base} ${i}`; i++; }
    // Seed fields come from the caller's snapshot when supplied, so the
    // just-materialised Untitled project reflects exactly what the user
    // clicked Calculate on. Falling back to live DOM state would let a
    // keystroke landing during Calculate's awaits bleed into the
    // initial project record while the history entry still carries
    // the pre-click snapshot.
    const pieces = (seed && seed.pieces) || readPiecesFromTable(piecesBody);
    const activeLibs = (seed && seed.activeLibraries) || [...activeLibraries];
    await storage.saveProject(name, { name, pieces, activeLibraries: activeLibs });
    // Set current inside the lock so the next waiter sees it on their
    // re-check above and skips re-creating a project.
    switcherState.current = name;
    return name;
  });
  await refreshProjectList();
  if (topBreadcrumbProject) topBreadcrumbProject.textContent = candidate;
  return candidate;
}

document.addEventListener('click', (ev) => {
  if (!switcherState.open) return;
  if (projectSwitcherSlot.contains(ev.target)) return;
  if (ev.target && typeof ev.target.closest === 'function'
      && ev.target.closest('[data-switcher-trigger]')) return;
  switcherState.open = false;
  renderSwitcher();
});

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

// ---- Global stock pool ------------------------------------------------

let activeLibraries = []; // selected library chip filter — per project

const stockPool = { stocks: [], libraries: [] };

async function reloadStockPool() {
  const [stockIds, libNames] = await Promise.all([
    storage.listStocks(),
    storage.listLibraries(),
  ]);
  const [stocks, libraries] = await Promise.all([
    Promise.all(stockIds.map(id => storage.loadStock(id))),
    Promise.all(libNames.map(n  => storage.loadLibrary(n))),
  ]);
  const before = JSON.stringify(stockPool);
  stockPool.stocks = stocks.filter(Boolean);
  stockPool.libraries = libraries.filter(Boolean);
  if (JSON.stringify(stockPool) !== before) stopCalculating();
  // Prune ghost names from activeLibraries: a library the user had
  // selected whose last tagged stock was just deleted still lives in
  // activeLibraries, which filterStocksByLibraries would use to
  // return an empty pool and leave the user with a "no stock in
  // selected libraries" alert and no visible chip to clear.
  if (activeLibraries.length) {
    const live = new Set(stockPool.libraries.map(l => l && l.name));
    const pruned = activeLibraries.filter(n => live.has(n));
    if (pruned.length !== activeLibraries.length) {
      activeLibraries = pruned;
      autosaveSoon();
    }
  }
}

function renderInlineStock() {
  const view = buildMyStockView({
    stocks: stockPool.stocks,
    libraries: stockPool.libraries,
    selected: activeLibraries,
    search: '',
  });
  renderStockInlineChips(stockInlineChips, view, activeLibraries, {
    onToggleLibrary: (name) => {
      const i = activeLibraries.indexOf(name);
      if (i === -1) activeLibraries = [...activeLibraries, name];
      else          activeLibraries = activeLibraries.filter(n => n !== name);
      stopCalculating();
      renderInlineStock();
      autosaveProject().catch(() => {});
    },
  });
  // No onPick: the workbench's left-pane stock table is read-only
  // (editing lives in My Stock). renderStockInlineTable only attaches
  // the row click + cursor:pointer when an onPick function is passed,
  // so omitting it here leaves rows static instead of advertising
  // interactivity that goes nowhere.
  renderStockInlineTable(stockInlineBody, view.stocks, stockPool.libraries, {});
  renderStockInlineMeta(stockInlineMeta, {
    visibleCount: view.stocks.length,
    totalCount: stockPool.stocks.length,
    usedInCheapest: 0,
  });
}

// ---- Nav buttons ------------------------------------------------------

async function openMyStock() {
  try { await reloadStockPool(); }
  catch (e) { console.warn('reloadStockPool in openMyStock failed:', e); }
  // Still render + switch with whatever cached data we have, so a
  // Firestore blip doesn't make the My Stock button look dead.
  renderMyStock();
  showView('mystock');
}
async function openHistory() {
  try { await renderHistoryView(); }
  catch (e) { console.warn('renderHistoryView in openHistory failed:', e); }
  showView('history');
}

$('btn-nav-mystock').addEventListener('click', (ev) => { ev.preventDefault(); openMyStock(); });
$('btn-nav-history').addEventListener('click', (ev) => { ev.preventDefault(); openHistory(); });
$('btn-manage-all-stock').addEventListener('click', (ev) => { ev.preventDefault(); openMyStock(); });
$('btn-back-workbench').addEventListener('click', () => showView('workbench'));
// Clicking the OptiPlank wordmark anywhere takes the user back to the
// workbench — standard behaviour for a brand mark in the top bar.
$('wordmark').addEventListener('click', (ev) => { ev.preventDefault(); showView('workbench'); });
// The History view's top-bar breadcrumb reads "<project> › History".
// Clicking the project crumb should take the user back to the workbench,
// not follow the placeholder href="#" which would jump the page.
if (topBreadcrumbProject) {
  topBreadcrumbProject.addEventListener('click', (ev) => {
    ev.preventDefault();
    showView('workbench');
  });
}

// ---- Stock / Library form views ---------------------------------------
//
// Carry the entity being edited across the showView transition.
// The hash router can only resolve to "new" via URL (back-button lands
// on a blank form), so edit mode is only reachable by clicking a row
// in My Stock, which sets these first and then showViews.
let editingStock = null;
let editingLibrary = null;

function updateStockFormTitle() {
  const t = $('crumb-stock-form-title');
  if (t) t.textContent = editingStock ? 'Edit stock' : 'Add stock';
}
function updateLibraryFormTitle() {
  const t = $('crumb-library-form-title');
  if (t) t.textContent = editingLibrary ? 'Edit library' : 'New library';
}

function openStockForm(stock) {
  editingStock = stock || null;
  updateStockFormTitle();
  showView('stock-form');
  renderStockForm(stockFormMount, {
    stock: editingStock,
    knownLibraries: stockPool.libraries,
    onSave: async (built) => {
      await storage.saveStock(built);
      await reloadStockPool();
      renderInlineStock();
      editingStock = null;
      showView('mystock');
      renderMyStock();
    },
    onDelete: async (id) => {
      await storage.deleteStock(id);
      await reloadStockPool();
      renderInlineStock();
      editingStock = null;
      showView('mystock');
      renderMyStock();
    },
    onCancel: () => {
      editingStock = null;
      showView('mystock');
    },
  });
}

function openLibraryForm(library) {
  editingLibrary = library || null;
  updateLibraryFormTitle();
  showView('library-form');
  renderLibraryForm(libraryFormMount, {
    library: editingLibrary,
    allStocks: stockPool.stocks,
    onSave: async ({ library: lib, memberStockIds }) => {
      await storage.saveLibrary(lib);
      // Reconcile stock.libraries[]: add lib.name to any ticked stock
      // that doesn't already carry it, remove it from any that was
      // untocked. Only write the stocks that actually change.
      const want = new Set(memberStockIds || []);
      for (const s of stockPool.stocks) {
        const libs = Array.isArray(s.libraries) ? s.libraries : [];
        const has = libs.includes(lib.name);
        const should = want.has(s.id);
        if (has === should) continue;
        const next = should ? [...libs, lib.name] : libs.filter(n => n !== lib.name);
        await storage.saveStock({ ...s, libraries: next });
      }
      await reloadStockPool();
      renderInlineStock();
      editingLibrary = null;
      showView('mystock');
      renderMyStock();
    },
    onDelete: async (name) => {
      await storage.deleteLibrary(name);
      // Drop the deleted library from any active filter and from the
      // current project's saved activeLibraries, otherwise the chip
      // stays stuck on and buildMyStockView filters against a ghost.
      mystockState.selected = mystockState.selected.filter(n => n !== name);
      activeLibraries = activeLibraries.filter(n => n !== name);
      await reloadStockPool();
      renderInlineStock();
      editingLibrary = null;
      showView('mystock');
      renderMyStock();
    },
    onCancel: () => {
      editingLibrary = null;
      showView('mystock');
    },
  });
}

// Breadcrumb "My Stock" links from each form page.
const crumbA = $('crumb-mystock-from-stockform');
if (crumbA) crumbA.addEventListener('click', (ev) => { ev.preventDefault(); editingStock = null; showView('mystock'); });
const crumbB = $('crumb-mystock-from-libform');
if (crumbB) crumbB.addEventListener('click', (ev) => { ev.preventDefault(); editingLibrary = null; showView('mystock'); });

// ---- My Stock view ----------------------------------------------------

const mystockState = { selected: [], search: '' };

function renderMyStock() {
  const prev = mystockMount.querySelector('[data-stock-search]');
  const hadFocus = prev && document.activeElement === prev;
  const caret = hadFocus ? prev.selectionStart : null;

  const view = buildMyStockView({
    stocks: stockPool.stocks,
    libraries: stockPool.libraries,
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
      renderMyStock();
    },
    onClearFilters: () => { mystockState.selected = []; renderMyStock(); },
    onSearch: (q) => { mystockState.search = q; renderMyStock(); },
    onStockClick: (s) => openStockForm(s),
    onDeleteStock: async (s) => {
      if (!confirm(`Delete "${s.name}" from your stock?`)) return;
      await storage.deleteStock(s.id);
      await reloadStockPool();
      renderMyStock();
      renderInlineStock();
    },
    onAddStock: () => openStockForm(null),
    onNewLibrary: () => openLibraryForm(null),
    onEditLibrary: (lib) => openLibraryForm(lib),
    onScanStock: () => scanFile.click(),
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

// ---- History view -----------------------------------------------------

const historyState = { activeIndex: 0 };

async function renderHistoryView() {
  const name = switcherState.current;
  const project = name ? await storage.loadProject(name) : null;
  const history = (project && Array.isArray(project.history)) ? project.history : [];
  // renderHistoryPanel drops entries with non-finite cost once at the
  // top; clamp activeIndex against the same filtered length so the
  // rail highlight and the detail pane agree on which entry is active.
  const visibleLen = history.filter(e => e && typeof e.cost === 'number' && Number.isFinite(e.cost)).length;
  historyState.activeIndex = Math.min(historyState.activeIndex, Math.max(0, visibleLen - 1));

  const node = renderHistoryPanel(document, {
    history,
    projectName: name || '',
    activeIndex: historyState.activeIndex,
    boards: [],
  }, {
    onRestore: async (entry) => {
      if (!name) return;
      try {
        // Flush any pending autosave against the workbench FIRST, so a
        // 500 ms timer armed by pre-restore typing can't fire DURING
        // the load+save below and clobber the restored record with
        // the stale pieces still in piecesBody.
        await flushPendingAutosave();
      } catch (err) {
        console.warn('flushPendingAutosave before restore failed:', err);
      }
      try {
        // Serialize the load+save under the per-project lock so an
        // autosave queued between flush and the save below (debounce
        // armed, or a chip toggle) waits its turn instead of racing.
        await withProjectLock(name, async () => {
          const live = await storage.loadProject(name);
          if (!live) {
            alert('This project no longer exists.');
            showView('workbench');
            return;
          }
          const restored = restoreProjectFromEntry(live, entry);
          await storage.saveProject(name, restored);
          // Suspend autosave while rebuilding piecesBody. Every
          // addPieceRow dispatches 'pieces-changed'; without this guard
          // each row schedules an autosaveSoon that writes the restored
          // state back 500 ms later (a redundant write) AND fires
          // stampAutosave for content the user didn't actually edit.
          isLoadingProject = true;
          try {
            piecesBody.innerHTML = '';
            for (const p of (restored.pieces || [])) addPieceRow(piecesBody, p);
          } finally {
            isLoadingProject = false;
          }
          activeLibraries = [...(restored.activeLibraries || [])];
          hidePlan();
        });
        showView('workbench');
        updatePiecesEmptyState();
        renderInlineStock();
        await refreshProjectList();
      } catch (err) {
        alert(`Could not restore: ${err && err.message ? err.message : err}`);
      }
    },
    onPickEntry: (entry, idx) => {
      historyState.activeIndex = idx;
      renderHistoryView();
    },
  });
  historyMount.innerHTML = '';
  historyMount.appendChild(node);

  if (topBreadcrumbProject) topBreadcrumbProject.textContent = name || 'Project';
}

// ---- Migration (CW10 → CW16 still valid) ------------------------------

migrateToGlobalStock(storage).catch(err => console.warn('stock migration:', err));

// ---- Calculate --------------------------------------------------------

btnOptimize.addEventListener('click', async () => {
  const rawPieces = readPiecesFromTable(piecesBody);
  if (rawPieces.length === 0) { hidePlan(); alert('Add at least one needed piece'); return; }

  const filtered = filterStocksByLibraries(stockPool.stocks, activeLibraries);
  if (filtered.length === 0) {
    hidePlan();
    alert(activeLibraries.length > 0
      ? 'No stock in the selected libraries. Pick a different library chip or add stock in My Stock.'
      : 'Your stock list is empty. Open My Stock to add some.');
    return;
  }

  const problems = [...checkPiecesTable(piecesBody), ...checkSettings()];
  const stock = [];
  for (const s of filtered) {
    // Carry id + libraries through so the diagram can render the library
    // pill and the shopping list can tell apart own vs bought stock.
    try { stock.push(createStockItem(s)); }
    catch (err) { problems.push(`Stock "${s.name}" (fix it in My Stock): ${err.message}`); }
  }
  if (problems.length > 0) {
    // Don't leave an older plan on screen next to input it was not made from.
    hidePlan();
    alert(`Nothing was calculated. Please fix:\n${problems.join('\n')}`);
    return;
  }

  // Snapshot the inputs NOW, before any await. The history entry and the
  // project save must both reflect what the user clicked on, not what
  // piecesBody or activeLibraries read some milliseconds later while
  // optimize was running.
  const piecesSnapshot = rawPieces;
  const activeLibrariesSnapshot = [...activeLibraries];
  const projectSnapshot = switcherState.current;

  const rawConstraints = readConstraints();
  let pieces;
  let constraints;
  let results;
  try {
    pieces = piecesSnapshot.map(p => createNeededPiece(p));
    constraints = createConstraints(rawConstraints);
    // Cheapest first by the cost the page shows, which can differ by a cent
    // from the solver's own total.
    // Don't wait for this: a storage failure (quota, offline, perms) must not
    // stop the calculation.
    (async () => storage.saveConstraints(constraints))()
      .catch(err => console.warn('saveConstraints failed:', err));
    hidePlan();
    const calculation = calculate(pieces, stock, constraints);
    updatePiecesEmptyState();
    results = await calculation;
    updatePiecesEmptyState();
    if (!results) return; // the input changed, or clicked again
    results.sort((a, b) => planCost(a) - planCost(b));
  } catch (err) {
    // optimize can throw on an internal invariant; without a visible
    // error, the handler would silently reject with no plan and no
    // explanation.
    console.error('Calculate error:', err);
    hidePlan();
    alert(`Couldn't compute a plan: ${err && err.message ? err.message : err}`);
    return;
  }
  function paintSolution(idx) {
    renderResults(resultsContainer, results, {
      activeIndex: idx,
      onPickSolution: paintSolution,
      activeLibraries: activeLibrariesSnapshot,
    });
  }
  paintSolution(0);
  // renderResults flips sect/empty visibility based on results.length,
  // so only override when we have something to show. Otherwise a
  // pathological optimize that returns [] would end up with the
  // empty-state card hidden under a blank results pane.
  if (results.length > 0) {
    resultsSection.hidden = false;
    emptyResults.hidden = true;
  }

  // Record on the active project (materialise one if needed). Done under
  // the project's save lock so an in-flight autosave can't clobber the
  // history entry we're about to append (it'd re-read the snapshot the
  // autosave saw and overwrite our just-appended entry).
  //
  // Wrapped in try/catch: a storage rejection (quota, offline, perms)
  // would otherwise be an unhandled rejection and leave the user
  // thinking the plan was saved when it wasn't. We show the results
  // regardless — they're a pure in-memory render — but we surface a
  // visible error on the persistence failure.
  // Only create/mutate the project when we actually produced a plan.
  // A click that returns zero results (e.g. every piece bigger than every
  // stock) would otherwise still materialise an 'Untitled' project and
  // show it in the switcher despite no history entry.
  if (!Array.isArray(results) || results.length === 0) return;
  try {
    // Seed the just-materialised Untitled project with the SAME
    // snapshot the optimizer consumed, so a keystroke landing during
    // Calculate's awaits doesn't bleed into the initial project
    // record.
    const activeName = projectSnapshot || await ensureProject({
      pieces: piecesSnapshot,
      activeLibraries: activeLibrariesSnapshot,
    });
    if (activeName) {
      await withProjectLock(activeName, async () => {
        const existing = await storage.loadProject(activeName);
        if (!existing) return;
        const best = results[0];
        const entry = createCalcEntry({
          cost: planCost(best),
          strategyName: best.strategyName || best.name || 'Optimal',
          pieces,
          activeLibraries: activeLibrariesSnapshot,
          activeStocks: [],
          boardsSummary: (() => {
            // Use the same source the hero reads from — (best.boards ||
            // []).length — so the hero and the history row can't
            // disagree on how many boards this run used when a
            // strategy sets boardsUsed to a different count (e.g.
            // after onHand expansion).
            const n = (best.boards && best.boards.length) || 0;
            return `${n} board${n === 1 ? '' : 's'}`;
          })(),
        });
        const withHistory = pushCalcEntry(existing, entry);
        withHistory.lastCost = entry.cost;
        withHistory.lastAt = entry.ts;
        // Do NOT overwrite withHistory.pieces / .activeLibraries with the
        // pre-optimize snapshot. withProjectLock queues this write *after*
        // any pending autosave, so `existing` already carries the user's
        // current edits; clobbering those fields with the snapshot would
        // silently roll back anything typed while optimize was running.
        // The snapshot is still preserved on entry.pieces /
        // entry.activeLibraries inside the history entry itself.
        await storage.saveProject(activeName, withHistory);
      });
      await refreshProjectList();
      // The page may show History by now: then show the new entry, which is first.
      historyState.activeIndex = 0;
      if (body.getAttribute('data-view') === 'history') await renderHistoryView();
    }
  } catch (err) {
    console.error('Calculate save error:', err);
    alert(`Plan computed, but couldn't save it: ${err && err.message ? err.message : err}`);
  }
});

// ---- Import / Export --------------------------------------------------

$('btn-export').addEventListener('click', async () => {
  const projects = {};
  const stockLists = {};
  const stocks = {};
  const libraries = {};
  for (const name of await storage.listProjects()) projects[name] = await storage.loadProject(name);
  for (const name of await storage.listStockLists()) stockLists[name] = await storage.loadStockList(name);
  for (const id   of await storage.listStocks())    stocks[id] = await storage.loadStock(id);
  for (const name of await storage.listLibraries()) libraries[name] = await storage.loadLibrary(name);
  const constraints = await storage.loadConstraints();
  const data = JSON.stringify({ projects, stockLists, stocks, libraries, constraints }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'optiplank-data.json';
  a.click();
  URL.revokeObjectURL(url);
});

const importFile = $('import-file');
$('btn-import').addEventListener('click', () => importFile.click());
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
      // Validate each row via createStock / createLibrary before
      // persisting so a hand-edited or cross-version JSON doesn't
      // write malformed records that later load as blank rows.
      // Collect what was skipped and name it in the success message.
      const skipped = [];
      if (data.stocks) {
        for (const stock of Object.values(data.stocks)) {
          try {
            const safe = createStock({
              id: stock.id || `stock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              name: stock.name,
              type: stock.type,
              length: stock.length,
              width: stock.width,
              thickness: stock.thickness,
              price: stock.price,
              quantity: stock.quantity ?? null,
              onHand: stock.onHand ?? 0,
              libraries: Array.isArray(stock.libraries) ? stock.libraries : [],
            });
            await storage.saveStock(safe);
          } catch (err) {
            skipped.push(`Stock "${stock?.name}": ${err.message}`);
            console.warn('Skipping malformed stock during import:', stock, err);
          }
        }
      }
      if (data.libraries) {
        for (const lib of Object.values(data.libraries)) {
          try {
            const safe = createLibrary({ name: lib.name, color: lib.color || defaultLibraryColor(lib.name) });
            await storage.saveLibrary(safe);
          } catch (err) {
            skipped.push(`Library "${lib?.name}": ${err.message}`);
            console.warn('Skipping malformed library during import:', lib, err);
          }
        }
      }
      if (data.constraints) await storage.saveConstraints(data.constraints);
      await refreshProjectList();
      await reloadStockPool();
      renderInlineStock();
      alert(['Data imported successfully', ...(skipped.length ? ['Skipped:', ...skipped] : [])].join('\n'));
    } catch (e) {
      alert('Import failed: ' + e.message);
    }
  };
  reader.readAsText(file);
  importFile.value = '';
});

// ---- Mobile segment switcher -----------------------------------------
//
// On narrow viewports (≤720 px) only one of Pieces / Stock / Plan shows
// at a time. Desktop ignores the segment and lays all three out side by
// side. Needs an initial pass (on load and on resize) so the mobile
// user doesn't see the three sections stacked before their first tap.

function applyMobileSegment(which) {
  for (const b of document.querySelectorAll('#mobile-segment button[data-segment]')) {
    b.setAttribute('data-active', b.getAttribute('data-segment') === which ? 'true' : 'false');
  }
  const isNarrow = window.matchMedia('(max-width: 720px)').matches;
  for (const el of document.querySelectorAll('[data-mobile-segment]')) {
    el.hidden = isNarrow && el.getAttribute('data-mobile-segment') !== which;
  }
}

function currentSegment() {
  const active = document.querySelector('#mobile-segment button[data-active="true"]');
  return (active && active.getAttribute('data-segment')) || 'pieces';
}

for (const btn of document.querySelectorAll('#mobile-segment button[data-segment]')) {
  btn.addEventListener('click', () => {
    applyMobileSegment(btn.getAttribute('data-segment'));
  });
}
// Re-apply on viewport resize so a user who rotates their phone or
// drags a desktop browser narrow lands in a consistent state.
window.addEventListener('resize', () => applyMobileSegment(currentSegment()));
// Initial pass so a mobile first-paint doesn't show all three segments
// on top of each other before any tap.
applyMobileSegment(currentSegment());

// ---- Init -------------------------------------------------------------

// Stable preset id so re-seeding a user who already has them is a no-op
// (compound-storage upsert by id) instead of duplicating the row. Type is
// in the slug so a dimensional and a sheet preset that happen to share
// name + L×W×T don't collide to the same id.
function presetStockId(preset) {
  const slug = `${preset.type || 'x'} ${preset.name || 'preset'} ${preset.length}x${preset.width}x${preset.thickness}`
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `preset:${slug}`;
}

// Per-boot guard so maybeSeedPresets is a strict no-op after its first
// completed call, regardless of which code path (auth-null, Firebase-
// unavailable catch) calls it. The stable presetStockId already makes
// repeat seeds idempotent, but a future preset with a random id would
// quietly duplicate on second-call without this.
let presetsSeeded = false;
async function maybeSeedPresets() {
  if (presetsSeeded) return;
  if (stockPool.stocks.length > 0) { presetsSeeded = true; return; }
  // Try the library write first. If it fails (quota, perms, offline),
  // bail out of the whole seed — seeding stocks tagged with a library
  // that never got persisted would leave the user with 16 "orphan tag"
  // rows in My Stock and no way to filter on "Home Depot" until they
  // re-create it by hand.
  const hdLib = createLibrary({ name: 'Home Depot', color: defaultLibraryColor('Home Depot') });
  try {
    await storage.saveLibrary(hdLib);
  } catch (err) {
    console.warn('preset library write failed, skipping seed:', err);
    return;
  }
  const seed = [];
  for (const p of DIMENSIONAL_PRESETS) {
    seed.push(createStock({ id: presetStockId(p), ...p, libraries: ['Home Depot'] }));
  }
  for (const p of SHEET_PRESETS) {
    seed.push(createStock({ id: presetStockId(p), ...p, libraries: ['Home Depot'] }));
  }
  // Per-stock try/catch: a failure on one stock (quota, 5xx, offline)
  // shouldn't abort the whole loop and leave presetsSeeded=false,
  // which would retry the entire list on every subsequent auth event
  // and spam console with the same rejection.
  let seedFailures = 0;
  for (const s of seed) {
    try { await storage.saveStock(s); }
    catch (err) { seedFailures++; console.warn('preset seed failed for', s.id, err); }
  }
  await reloadStockPool();
  // Only mark the session as "seeded" when at least one preset
  // actually landed. If every save failed (offline, Firestore perms,
  // quota) we leave presetsSeeded=false so the next call can retry;
  // the per-boot gate that suppresses re-seed lives in
  // handleAuthStateChanged via the per-uid optiplank:seeded:<uid>
  // localStorage flag, which is only set when the stock pool has
  // rows after this call.
  if (seedFailures < seed.length) {
    presetsSeeded = true;
  } else {
    console.warn('all preset stocks failed to seed; will retry on next call');
  }
}

// Browser back / forward: when the user pops a history entry, reflect
// the URL's view without pushing a new entry (otherwise back-then-back
// would cycle through our own push and never actually go back).
// Form views also need their mount re-rendered when the URL bounces
// back to them — otherwise a back-into-new-stock lands on a blank div.
window.addEventListener('popstate', () => applyURLView({ push: false }));

function applyURLView({ push }) {
  const v = viewFromLocation();
  if (v === 'stock-form') {
    editingStock = null;
    openStockForm(null);
  } else if (v === 'library-form') {
    editingLibrary = null;
    openLibraryForm(null);
  } else {
    showView(v, { push });
  }
}

async function init() {
  // Apply the view the URL already asks for (bookmarking /#/stock
  // should land on My Stock, not force a round trip through
  // workbench first). push:false so we don't bloat history with a
  // self-replacing entry on boot.
  applyURLView({ push: false });
  await reloadStockPool();
  renderInlineStock();

  // Load local-first state so the app is useful immediately.
  await refreshProjectList();
  const savedConstraints = await storage.loadConstraints();
  if (savedConstraints) setConstraints(savedConstraints);
  updatePiecesEmptyState();

  try {
    onAuthStateChanged(handleAuthStateChanged);
    await initAuth();
  } catch {
    // Firebase unavailable — running local-only. Seed presets here so a
    // first-time visitor still has something to work with.
    console.warn('Firebase unavailable — running local-only');
    await maybeSeedPresets();
    renderInlineStock();
  }
}

init();
