// CW15: history panel renderer. Pure doc → DOM over a project's history
// array (newest-first, as produced by pushCalcEntry). Each row shows the
// cost, strategy, a cost delta vs the previous entry, and a Restore button.
import { diffCalcEntries } from './history.js';

function fmtWhen(ts, now = Date.now()) {
  if (typeof ts !== 'number') return '';
  const h = (now - ts) / 36e5;
  if (h < 1) return 'just now';
  if (h < 24) return `${Math.floor(h)}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  if (d < 30) return `${Math.floor(d / 7)}w ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

function fmtMoney(n) {
  return `$${n.toFixed(2)}`;
}

function fmtDelta(n) {
  const sign = n < 0 ? '-' : (n > 0 ? '+' : '');
  return `${sign}$${Math.abs(n).toFixed(2)}`;
}

export function renderHistoryPanel(doc, state, handlers = {}) {
  const { history = [] } = state;
  const { onRestore } = handlers;

  const wrap = doc.createElement('div');
  wrap.className = 'history-panel';
  wrap.setAttribute('data-panel', 'history');

  const head = doc.createElement('header');
  head.className = 'history-panel-head';
  head.textContent = 'Recent calculations';
  wrap.appendChild(head);

  if (history.length === 0) {
    const empty = doc.createElement('div');
    empty.className = 'history-panel-empty';
    empty.setAttribute('data-history-empty', '');
    empty.textContent = 'No calculations yet — hit Optimize to start a history.';
    wrap.appendChild(empty);
    return wrap;
  }

  // The project's history is newest-first. For each row the "previous"
  // entry (for diff purposes) is the one immediately after it in the
  // array, i.e. one step further back in time. Oldest row has no prev.
  for (let i = 0; i < history.length; i++) {
    const entry = history[i];
    const prev = history[i + 1] || null;
    const diff = diffCalcEntries(prev, entry);

    const row = doc.createElement('div');
    row.setAttribute('data-history-row', entry.id);
    row.className = 'history-panel-row';

    const cost = doc.createElement('span');
    cost.className = 'history-panel-cost';
    cost.textContent = fmtMoney(entry.cost);
    row.appendChild(cost);

    if (typeof diff.costDelta === 'number') {
      const delta = doc.createElement('span');
      delta.className = 'history-panel-delta' + (diff.costDelta <= 0 ? ' history-panel-delta-down' : ' history-panel-delta-up');
      delta.setAttribute('data-cost-delta', String(diff.costDelta));
      delta.textContent = fmtDelta(diff.costDelta);
      row.appendChild(delta);
    }

    const strat = doc.createElement('span');
    strat.className = 'history-panel-strategy';
    strat.textContent = entry.strategyName;
    row.appendChild(strat);

    const boards = doc.createElement('span');
    boards.className = 'history-panel-boards';
    boards.textContent = entry.boardsSummary || '';
    row.appendChild(boards);

    const when = doc.createElement('span');
    when.className = 'history-panel-when';
    when.textContent = fmtWhen(entry.ts);
    row.appendChild(when);

    // Hints only make sense against a previous entry; without one every
    // library the user had active would show as "added", which is noise.
    const hints = [];
    if (prev && diff.piecesChanged) hints.push('pieces changed');
    if (prev && diff.librariesAdded.length)   hints.push(`+${diff.librariesAdded.length} lib`);
    if (prev && diff.librariesRemoved.length) hints.push(`-${diff.librariesRemoved.length} lib`);
    if (hints.length > 0) {
      const hint = doc.createElement('span');
      hint.className = 'history-panel-hint';
      hint.textContent = hints.join(' · ');
      row.appendChild(hint);
    }

    const restore = doc.createElement('button');
    restore.setAttribute('type', 'button');
    restore.setAttribute('data-history-restore', entry.id);
    restore.className = 'history-panel-restore';
    restore.textContent = 'Restore';
    restore.addEventListener('click', () => onRestore && onRestore(entry));
    row.appendChild(restore);

    wrap.appendChild(row);
  }

  return wrap;
}
