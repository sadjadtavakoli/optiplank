// CW13: per-project calculation history. Each optimize() run appends a
// CalcEntry recording cost, strategy, which libraries + stocks were in
// play, and a hash of the pieces at that moment. The project's history
// is a ring-buffered newest-first array capped at 50 entries. A later
// "Restore" button on the history view replays an entry by writing its
// pieces + active-ids back onto the project.
import assert from 'node:assert/strict';
import {
  createCalcEntry,
  pushCalcEntry,
  diffCalcEntries,
  restoreProjectFromEntry,
  HISTORY_CAP,
} from '../js/history.js';

// --- CalcEntry shape: required fields validated; ts auto-filled when
//     omitted so callers don't have to inject a clock everywhere.
{
  const e = createCalcEntry({
    cost: 47.80,
    strategyName: 'Optimal',
    pieces: [{ name: 'Top', length: 48, width: 18, thickness: 0.75, quantity: 1 }],
    activeLibraries: ['Home Depot'],
    activeStocks: [],
    boardsSummary: '3 boards · 7 cuts · 1 glue-up',
  });
  assert.equal(typeof e.ts, 'number');
  assert.equal(e.cost, 47.80);
  assert.equal(typeof e.piecesHash, 'string');
  assert.ok(e.piecesHash.length > 0);
  assert.ok(Object.isFrozen(e));
}
{
  assert.throws(() => createCalcEntry({}), /cost/);
  assert.throws(() => createCalcEntry({ cost: 1 }), /strategyName/);
  assert.throws(() => createCalcEntry({ cost: 1, strategyName: 's' }), /pieces/);
}

// --- Same pieces → same piecesHash (deterministic) even if row order
//     flips. Different pieces → different hash.
{
  const a = createCalcEntry({ cost: 1, strategyName: 'x', pieces: [
    { name: 'Top',  length: 48, width: 18, thickness: 0.75, quantity: 1 },
    { name: 'Side', length: 28, width: 18, thickness: 0.75, quantity: 2 },
  ]});
  const b = createCalcEntry({ cost: 1, strategyName: 'x', pieces: [
    { name: 'Side', length: 28, width: 18, thickness: 0.75, quantity: 2 },
    { name: 'Top',  length: 48, width: 18, thickness: 0.75, quantity: 1 },
  ]});
  assert.equal(a.piecesHash, b.piecesHash, 'hash is order-insensitive');

  const c = createCalcEntry({ cost: 1, strategyName: 'x', pieces: [
    { name: 'Top',  length: 48, width: 18, thickness: 0.75, quantity: 2 },
  ]});
  assert.notEqual(a.piecesHash, c.piecesHash);
}

// --- pushCalcEntry prepends (newest-first), returns a NEW project object,
//     and ring-buffers at HISTORY_CAP entries.
{
  let project = { name: 'P', pieces: [], history: [] };
  for (let i = 0; i < HISTORY_CAP + 15; i++) {
    const entry = createCalcEntry({
      cost: 10 + i, strategyName: 'Optimal',
      pieces: [{ name: 'X', length: 10, width: 1, thickness: 1, quantity: 1 }],
      ts: 1_700_000_000_000 + i * 1000,
    });
    project = pushCalcEntry(project, entry);
  }
  assert.equal(project.history.length, HISTORY_CAP, 'capped at HISTORY_CAP');
  // Newest first.
  assert.ok(project.history[0].ts > project.history[1].ts);
  // Oldest entries dropped off the tail.
  const earliestKept = project.history[project.history.length - 1].ts;
  assert.equal(earliestKept, 1_700_000_000_000 + 15 * 1000);
}

// --- pushCalcEntry is a pure function (project not mutated in place).
{
  const before = { name: 'P', pieces: [{ name: 'Top' }], history: [] };
  const after = pushCalcEntry(before, createCalcEntry({
    cost: 1, strategyName: 'x', pieces: [{ name: 'Top', length: 1, width: 1, thickness: 1, quantity: 1 }],
  }));
  assert.equal(before.history.length, 0);
  assert.equal(after.history.length, 1);
  assert.notStrictEqual(before, after);
}

// --- diffCalcEntries: tells the UI what changed between two runs, in
//     human-readable terms. Never a crash on nulls or empty arrays.
{
  const prev = createCalcEntry({
    cost: 52.00, strategyName: 'Optimal',
    pieces: [{ name: 'Top', length: 48, width: 18, thickness: 0.75, quantity: 1 }],
    activeLibraries: ['Home Depot'],
    activeStocks: [],
  });
  const next = createCalcEntry({
    cost: 47.80, strategyName: 'Optimal',
    pieces: [{ name: 'Top', length: 48, width: 18, thickness: 0.75, quantity: 1 }],
    activeLibraries: ['Home Depot', 'My workshop'],
    activeStocks: [],
  });
  const d = diffCalcEntries(prev, next);
  assert.equal(d.costDelta, -4.20);
  assert.deepEqual(d.librariesAdded.sort(),   ['My workshop']);
  assert.deepEqual(d.librariesRemoved,        []);
  assert.equal(d.piecesChanged, false);
}
{
  const prev = createCalcEntry({
    cost: 20, strategyName: 'x',
    pieces: [{ name: 'A', length: 10, width: 1, thickness: 1, quantity: 1 }],
  });
  const next = createCalcEntry({
    cost: 25, strategyName: 'x',
    pieces: [
      { name: 'A', length: 10, width: 1, thickness: 1, quantity: 1 },
      { name: 'B', length: 20, width: 2, thickness: 1, quantity: 1 },
    ],
  });
  const d = diffCalcEntries(prev, next);
  assert.equal(d.piecesChanged, true);
  assert.equal(d.costDelta, 5);
}
{
  // A null "previous" happens on the first-ever calc. Diff still works.
  const first = createCalcEntry({
    cost: 10, strategyName: 'x',
    pieces: [{ name: 'A', length: 10, width: 1, thickness: 1, quantity: 1 }],
  });
  const d = diffCalcEntries(null, first);
  assert.equal(d.costDelta, null);
  assert.deepEqual(d.librariesAdded, first.activeLibraries);
  assert.equal(d.piecesChanged, true, 'everything is "changed" vs nothing');
}

// --- restoreProjectFromEntry: rebuilds the pieces + active-ids on the
//     project, preserving history and name. Returns a NEW project.
{
  const entry = createCalcEntry({
    cost: 100, strategyName: 'Optimal',
    pieces: [
      { name: 'Top',  length: 48, width: 18, thickness: 0.75, quantity: 1 },
      { name: 'Side', length: 28, width: 18, thickness: 0.75, quantity: 2 },
    ],
    activeLibraries: ['HD'],
    activeStocks: ['s1'],
  });
  const before = { name: 'P', pieces: [{ name: 'X' }], activeLibraries: [], activeStocks: [], history: [entry] };
  const after = restoreProjectFromEntry(before, entry);
  assert.equal(after.name, 'P', 'name preserved');
  assert.strictEqual(after.history, before.history, 'history preserved');
  assert.deepEqual(after.activeLibraries, ['HD']);
  assert.deepEqual(after.activeStocks, ['s1']);
  assert.equal(after.pieces.length, 2);
  assert.notStrictEqual(before, after, 'pure, returns a new project');
}

// --- Picking an entry that does NOT belong to the project throws;
//     the UI shouldn't accidentally restore from a stale reference.
{
  const entry = createCalcEntry({
    cost: 100, strategyName: 'x', ts: 7,
    pieces: [{ name: 'Top', length: 48, width: 18, thickness: 0.75, quantity: 1 }],
  });
  const project = { name: 'P', pieces: [], history: [] };
  assert.throws(() => restoreProjectFromEntry(project, entry), /not in this project/);
}

// --- CW13 review #2: two entries with identical ts (same millisecond)
//     must each round-trip to their OWN snapshot via restore. We match
//     entries by unique id, not by ts.
{
  const e1 = createCalcEntry({
    cost: 10, strategyName: 'x', ts: 42,
    pieces: [{ name: 'A', length: 10, width: 1, thickness: 1, quantity: 1 }],
    activeLibraries: ['HD'],
  });
  const e2 = createCalcEntry({
    cost: 20, strategyName: 'x', ts: 42, // same ts as e1
    pieces: [{ name: 'B', length: 20, width: 2, thickness: 1, quantity: 2 }],
    activeLibraries: ['Scraps'],
  });
  assert.notEqual(e1.id, e2.id, 'two entries at the same ts still get distinct ids');
  const project = { name: 'P', pieces: [], history: [e2, e1] };
  const restored = restoreProjectFromEntry(project, e1);
  assert.equal(restored.pieces[0].name, 'A', 'restored by the entry we actually passed, not the other one');
  assert.deepEqual(restored.activeLibraries, ['HD']);
}

// --- createCalcEntry validates that activeLibraries / activeStocks are
//     arrays, so a stray string doesn't silently spread into characters.
{
  assert.throws(() => createCalcEntry({
    cost: 1, strategyName: 'x',
    pieces: [{ name: 'A', length: 1, width: 1, thickness: 1, quantity: 1 }],
    activeLibraries: 'HD',
  }), /activeLibraries/);
  assert.throws(() => createCalcEntry({
    cost: 1, strategyName: 'x',
    pieces: [{ name: 'A', length: 1, width: 1, thickness: 1, quantity: 1 }],
    activeStocks: 's1',
  }), /activeStocks/);
}

console.log('test-history: all passed');
