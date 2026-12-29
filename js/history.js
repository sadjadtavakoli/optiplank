// CW13: per-project calculation history.
//
// Each successful optimize() pushes a CalcEntry onto the project. Entries
// are small (a few hundred bytes), stored newest-first in a ring buffer
// capped at HISTORY_CAP — so a very busy project might hold 50 runs worth
// of "what price did I get, with what pieces, which libraries active" but
// never grows unbounded.
//
// Everything in this module is pure. Callers pass in the project and get
// a new project back; history.js never writes to storage directly.

export const HISTORY_CAP = 50;

// Stable, order-insensitive hash of a piece list. Good enough to tell two
// calc entries apart by "the shape of the project at that moment". Not a
// cryptographic hash — it never leaves the browser.
function hashPieces(pieces) {
  const canon = (pieces || []).map(p => JSON.stringify([
    p.name ?? '', p.length, p.width, p.thickness, p.quantity ?? 1,
    p.canGlueWidth !== false, p.grainSensitive === true,
  ])).sort().join('|');
  let h = 2166136261;
  for (let i = 0; i < canon.length; i++) {
    h ^= canon.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) | 0;
  }
  // 32-bit unsigned hex.
  return (h >>> 0).toString(16);
}

// A collision-proof id survives two optimize clicks in the same millisecond.
// crypto.randomUUID is available in Node 19+ and every browser the app
// targets; fall back to ts + base36 randomness for ancient runtimes.
function newEntryId(ts) {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `${ts}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createCalcEntry({
  id, cost, strategyName, pieces,
  activeLibraries = [], activeStocks = [],
  boardsSummary = '', ts,
} = {}) {
  if (typeof cost !== 'number') throw new Error('cost (number) is required');
  if (typeof strategyName !== 'string' || strategyName === '') throw new Error('strategyName is required');
  if (!Array.isArray(pieces)) throw new Error('pieces (array) is required');
  if (!Array.isArray(activeLibraries)) throw new Error('activeLibraries must be an array');
  if (!Array.isArray(activeStocks)) throw new Error('activeStocks must be an array');
  const when = typeof ts === 'number' ? ts : Date.now();
  // Deep-freeze pieces to keep the entry a true snapshot. Storage will
  // JSON-roundtrip them anyway; this just guards in-memory callers.
  const frozenPieces = Object.freeze(pieces.map(p => Object.freeze({ ...p })));
  return Object.freeze({
    id: typeof id === 'string' && id !== '' ? id : newEntryId(when),
    ts: when,
    cost,
    strategyName,
    pieces: frozenPieces,
    piecesHash: hashPieces(pieces),
    activeLibraries: Object.freeze([...activeLibraries]),
    activeStocks: Object.freeze([...activeStocks]),
    boardsSummary,
  });
}

export function pushCalcEntry(project, entry) {
  const history = [entry, ...(project.history || [])].slice(0, HISTORY_CAP);
  return { ...project, history };
}

// Difference between two calc entries: enough for the UI's "what changed"
// strip. Always returns the same shape, even when `prev` is null (the
// first-ever calc has nothing to compare against).
export function diffCalcEntries(prev, next) {
  if (!prev) {
    return {
      costDelta: null,
      librariesAdded: [...next.activeLibraries],
      librariesRemoved: [],
      stocksAdded: [...next.activeStocks],
      stocksRemoved: [],
      piecesChanged: true,
    };
  }
  const prevLibs = new Set(prev.activeLibraries);
  const nextLibs = new Set(next.activeLibraries);
  const prevStocks = new Set(prev.activeStocks);
  const nextStocks = new Set(next.activeStocks);
  return {
    costDelta: Number((next.cost - prev.cost).toFixed(2)),
    librariesAdded:   [...nextLibs].filter(l => !prevLibs.has(l)),
    librariesRemoved: [...prevLibs].filter(l => !nextLibs.has(l)),
    stocksAdded:      [...nextStocks].filter(s => !prevStocks.has(s)),
    stocksRemoved:    [...prevStocks].filter(s => !nextStocks.has(s)),
    piecesChanged:    prev.piecesHash !== next.piecesHash,
  };
}

// Restore the project's live state to a historical entry. The entry has
// to actually belong to this project; we match on the entry's id (unique
// per entry) rather than ts (which can collide for two runs in the same
// millisecond and quietly rewind to the wrong snapshot).
export function restoreProjectFromEntry(project, entry) {
  const hit = (project.history || []).find(e => e.id === entry.id);
  if (!hit) throw new Error('entry not in this project history');
  // Rewind the surface fields the switcher chip reads too, so the UI
  // doesn't show a fresh cost for a stale pieces list after a restore.
  // History itself is preserved (newer entries aren't erased by a restore).
  return {
    ...project,
    pieces: hit.pieces.map(p => ({ ...p })),
    activeLibraries: [...hit.activeLibraries],
    activeStocks: [...hit.activeStocks],
    lastCost: hit.cost,
    lastAt: hit.ts,
  };
}
