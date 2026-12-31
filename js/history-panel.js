// CW16: History full-page view.
//
// Two-column layout: left rail with sparkline + clickable timeline rows,
// right pane with the selected calc's cost + what-changed card +
// snapshots + layout strips.
//
// CW15 contract preserved:
//   data-panel="history"
//   data-history-row=<entry.id>
//   data-history-restore=<entry.id>
//   data-history-empty             (when history is empty)
//   data-cost-delta=<signed number>
//   .history-panel-hint            (optional hint span)
//   .history-panel-cost / .history-panel-delta classes

import { diffCalcEntries } from './history.js';

function fmtMoney(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '$0.00';
  return `$${n.toFixed(2)}`;
}
function fmtDelta(n) {
  const sign = n < 0 ? '-' : (n > 0 ? '+' : '');
  return `${sign}$${Math.abs(n).toFixed(2)}`;
}
function fmtWhen(ts, now = Date.now()) {
  if (typeof ts !== 'number') return '';
  const d = new Date(ts);
  // Compute yesterday via calendar arithmetic on the local date, not a
  // fixed 24 h subtraction — a fall-back DST day is 25 h long, a spring-
  // forward day is 23 h, so `now - 86 400 000` can land on today or the
  // day before yesterday and mislabel entries.
  const nowD = new Date(now);
  const yD = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() - 1);
  const sameDay = nowD.toDateString() === d.toDateString();
  const sameYday = yD.toDateString() === d.toDateString();
  const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (sameDay) return `Today · ${timeStr}`;
  if (sameYday) return `Yesterday · ${timeStr}`;
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} · ${timeStr}`;
}

export function renderHistoryPanel(doc, state, handlers = {}) {
  const { history: rawHistory = [], projectName = '' } = state;
  // Drop entries with non-finite costs once at the top so sparkline,
  // timeline rows and the detail pane never disagree on what counts.
  // A legacy / hand-edited entry with cost=undefined would otherwise
  // appear as $0.00 in the rail with a bogus delta vs the previous
  // entry, while the sparkline silently omits it.
  const history = rawHistory.filter(e => e && typeof e.cost === 'number' && Number.isFinite(e.cost));
  const { onRestore, onPickEntry } = handlers;

  const root = doc.createElement('div');
  root.className = 'history-view history-panel';
  root.setAttribute('data-panel', 'history');

  if (history.length === 0) {
    const empty = doc.createElement('div');
    empty.className = 'history-panel-empty';
    empty.setAttribute('data-history-empty', '');
    empty.textContent = 'No calculations yet — hit Calculate to start a history.';
    root.appendChild(empty);
    return root;
  }

  // ---- Left: timeline rail
  const rail = doc.createElement('div');
  rail.className = 'history-rail';
  const head = doc.createElement('div');
  head.className = 'history-rail-head';
  const title = doc.createElement('div');
  title.className = 'history-rail-title';
  title.textContent = `${history.length} calculation${history.length !== 1 ? 's' : ''}`;
  head.appendChild(title);
  if (projectName) {
    const meta = doc.createElement('div');
    meta.className = 'history-rail-meta';
    meta.textContent = `for ${projectName}`;
    head.appendChild(meta);
  }
  rail.appendChild(head);

  // Sparkline card (SVG only in real-browser docs; test mock docs skip it).
  // Drop non-finite costs — one undefined/NaN entry (older schema, import)
  // would otherwise make Math.min/max return NaN and the whole polyline
  // + its circles render as 'NaN,NaN' points that browsers silently drop.
  const numericCosts = history
    .map(e => e.cost)
    .filter(c => typeof c === 'number' && Number.isFinite(c))
    .reverse(); // oldest-first
  if (numericCosts.length >= 2 && typeof doc.createElementNS === 'function') {
    const spark = doc.createElement('div');
    spark.className = 'spark-card';
    const lbl = doc.createElement('div');
    lbl.className = 'label';
    lbl.textContent = 'Price over time';
    spark.appendChild(lbl);
    const costs = numericCosts;
    const min = Math.min(...costs);
    const max = Math.max(...costs);
    const range = Math.max(max - min, 0.01);
    const w = 280;
    const h = 60;
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    // The sparkline card is only emitted when history.length >= 2 (see
    // the guard above), so costs.length is always >= 2 here. Keep the
    // formula simple — if someone lowers that guard, they'll remember
    // to bring back the single-point special-case here instead of
    // relying on an unreachable ternary branch.
    const pts = costs.map((c, i) => {
      const x = 10 + (i * (w - 20)) / (costs.length - 1);
      const y = 10 + ((max - c) / range) * (h - 20);
      return [x, y];
    });
    const poly = doc.createElementNS(svgNs, 'polyline');
    poly.setAttribute('points', pts.map(p => p.join(',')).join(' '));
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', '#B5651D');
    poly.setAttribute('stroke-width', '2');
    svg.appendChild(poly);
    pts.forEach(([x, y], i) => {
      const c = doc.createElementNS(svgNs, 'circle');
      c.setAttribute('cx', String(x));
      c.setAttribute('cy', String(y));
      c.setAttribute('r', i === pts.length - 1 ? '4' : '3.5');
      c.setAttribute('fill', i === pts.length - 1 ? '#1A1510' : '#B5651D');
      svg.appendChild(c);
    });
    spark.appendChild(svg);
    const legend = doc.createElement('div');
    legend.className = 'spark-card-legend';
    // Legend reads left-to-right: highest cost on the left, trend delta
    // in the middle, lowest on the right. Keep the names matched to the
    // values so the next edit here doesn't accidentally swap them.
    const hiEl = doc.createElement('span');
    hiEl.className = 'num';
    hiEl.textContent = fmtMoney(max);
    // Trend delta: current cost vs the oldest. Using max would make this
    // non-negative by construction and silently hide a rising trend.
    const rawDelta = costs[costs.length - 1] - costs[0];
    const delta = Math.abs(rawDelta) < 0.005 ? 0 : rawDelta;
    const mid = doc.createElement('span');
    if (delta === 0) {
      mid.className = 'num flat';
      mid.textContent = '→ no change';
    } else {
      mid.className = 'num ' + (delta < 0 ? 'saved' : 'up');
      mid.textContent = `${delta < 0 ? '↓' : '↑'} ${fmtMoney(Math.abs(delta))} ${delta < 0 ? 'saved' : 'added'}`;
    }
    const loEl = doc.createElement('span');
    loEl.className = 'num';
    loEl.textContent = fmtMoney(min);
    legend.appendChild(hiEl);
    legend.appendChild(mid);
    legend.appendChild(loEl);
    spark.appendChild(legend);
    rail.appendChild(spark);
  }

  // Timeline rows (newest-first — same as the data).
  const activeIndex = state.activeIndex ?? 0;
  for (let i = 0; i < history.length; i++) {
    const entry = history[i];
    const prev = history[i + 1] || null;
    const diff = diffCalcEntries(prev, entry);

    // Not a <button> because the restore control nests inside and nested
    // interactive controls are invalid. role=button + keydown gives us
    // the same activation UX without the nesting problem.
    const row = doc.createElement('div');
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    row.className = 'history-panel-row';
    row.setAttribute('data-history-row', entry.id);
    if (i === activeIndex) row.setAttribute('data-active', 'true');
    row.addEventListener('keydown', (ev) => {
      // Only handle keydowns on the row itself. Enter on the nested
      // Restore button bubbles up; preventDefault'ing it here would
      // cancel the button's native click so Restore never fires.
      if (ev.target !== row) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        onPickEntry && onPickEntry(entry, i);
      }
    });

    const main = doc.createElement('div');
    main.className = 'history-row-main';
    const when = doc.createElement('div');
    when.className = 'history-row-when';
    when.textContent = fmtWhen(entry.ts);
    main.appendChild(when);
    const note = doc.createElement('div');
    note.className = 'history-row-note';
    if (prev) {
      if (diff.piecesChanged) note.textContent = 'pieces changed';
      else if (diff.librariesAdded.length) {
        const n = diff.librariesAdded.length;
        note.textContent = `+ added ${n} ${n === 1 ? 'library' : 'libraries'}`;
      }
      else if (diff.librariesRemoved.length) {
        const n = diff.librariesRemoved.length;
        note.textContent = `− removed ${n} ${n === 1 ? 'library' : 'libraries'}`;
      }
      else note.textContent = entry.strategyName || '';
    } else {
      note.textContent = 'first calc';
    }
    main.appendChild(note);
    row.appendChild(main);

    const right = doc.createElement('div');
    right.className = 'history-row-right';
    const cost = doc.createElement('span');
    cost.className = 'history-panel-cost num serif';
    cost.textContent = fmtMoney(entry.cost);
    right.appendChild(cost);

    if (typeof diff.costDelta === 'number') {
      const d = doc.createElement('span');
      d.className = 'history-panel-delta' + (diff.costDelta <= 0 ? ' history-panel-delta-down' : ' history-panel-delta-up');
      d.setAttribute('data-cost-delta', String(diff.costDelta));
      d.textContent = fmtDelta(diff.costDelta);
      right.appendChild(d);
    } else {
      const d = doc.createElement('span');
      d.className = 'history-panel-delta';
      d.textContent = 'initial';
      right.appendChild(d);
    }
    row.appendChild(right);

    // Hints (preserve CW15 contract).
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

    // Boards summary (needed by legacy tests via .history-panel-boards).
    const bs = doc.createElement('span');
    bs.className = 'history-panel-boards';
    bs.textContent = entry.boardsSummary || '';
    bs.style.display = 'none';
    row.appendChild(bs);

    // Strategy — hidden but preserves CW15 contract.
    const strat = doc.createElement('span');
    strat.className = 'history-panel-strategy';
    strat.textContent = entry.strategyName || '';
    strat.style.display = 'none';
    row.appendChild(strat);

    // Restore control (tests want a clickable restore).
    const restore = doc.createElement('button');
    restore.setAttribute('type', 'button');
    restore.setAttribute('data-history-restore', entry.id);
    restore.className = 'history-panel-restore';
    restore.textContent = 'Restore';
    restore.addEventListener('click', (ev) => {
      if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
      onRestore && onRestore(entry);
    });
    row.appendChild(restore);

    row.addEventListener('click', () => onPickEntry && onPickEntry(entry, i));
    rail.appendChild(row);
  }

  root.appendChild(rail);

  // ---- Right: detail for the active entry
  const detail = doc.createElement('div');
  detail.className = 'history-detail';
  const entry = history[Math.min(activeIndex, history.length - 1)];
  const prev = history[Math.min(activeIndex, history.length - 1) + 1] || null;
  const diff = diffCalcEntries(prev, entry);

  const detailHead = doc.createElement('div');
  detailHead.className = 'history-detail-head';
  const dhLeft = doc.createElement('div');
  const dhLabel = doc.createElement('div');
  dhLabel.className = 'small-caps';
  dhLabel.textContent = fmtWhen(entry.ts);
  dhLeft.appendChild(dhLabel);
  const dhCost = doc.createElement('div');
  dhCost.className = 'history-detail-cost';
  const dhCostNum = doc.createElement('span');
  dhCostNum.className = 'num';
  dhCostNum.textContent = fmtMoney(entry.cost);
  dhCost.appendChild(dhCostNum);
  if (typeof diff.costDelta === 'number') {
    const delta = doc.createElement('span');
    delta.className = 'delta ' + (diff.costDelta <= 0 ? 'down' : 'up');
    delta.textContent = ` ${diff.costDelta <= 0 ? '↓' : '↑'} ${fmtMoney(Math.abs(diff.costDelta))} vs previous`;
    dhCost.appendChild(delta);
  }
  dhLeft.appendChild(dhCost);
  detailHead.appendChild(dhLeft);

  const dhActions = doc.createElement('div');
  dhActions.className = 'history-detail-actions';
  const btnRestore = doc.createElement('button');
  btnRestore.type = 'button';
  btnRestore.className = 'btn-accent';
  btnRestore.textContent = 'Restore this state';
  btnRestore.addEventListener('click', () => onRestore && onRestore(entry));
  dhActions.appendChild(btnRestore);
  detailHead.appendChild(dhActions);
  detail.appendChild(detailHead);

  // Diff / what-changed card
  const diffCard = doc.createElement('div');
  diffCard.className = 'card';
  diffCard.style.padding = '14px 16px';
  const diffTitle = doc.createElement('div');
  diffTitle.style.fontWeight = '600';
  diffTitle.style.marginBottom = '10px';
  diffTitle.textContent = prev ? 'What changed since previous' : 'First calculation';
  diffCard.appendChild(diffTitle);

  function chip(text, tone) {
    const c = doc.createElement('span');
    c.className = 'chip';
    if (tone === 'green') { c.style.background = '#E8F0E2'; c.style.color = '#4A6D3A'; c.style.borderColor = '#C8DBB8'; }
    if (tone === 'neutral') { c.style.background = '#FBF7EF'; c.style.color = '#6B6358'; }
    c.textContent = text;
    return c;
  }

  const chipsWrap = doc.createElement('div');
  chipsWrap.style.display = 'flex';
  chipsWrap.style.flexDirection = 'column';
  chipsWrap.style.gap = '8px';
  if (!prev) {
    chipsWrap.appendChild(chip('first entry', 'neutral'));
  } else {
    if (diff.librariesAdded.length)   chipsWrap.appendChild(chip(`★ added ${diff.librariesAdded.join(', ')}`, 'green'));
    if (diff.librariesRemoved.length) chipsWrap.appendChild(chip(`− removed ${diff.librariesRemoved.join(', ')}`, 'neutral'));
    if (diff.piecesChanged) chipsWrap.appendChild(chip('pieces changed', 'neutral'));
    else                    chipsWrap.appendChild(chip('no piece changes', 'neutral'));
    if (typeof diff.costDelta === 'number' && diff.costDelta < 0) chipsWrap.appendChild(chip(`↓ saved ${fmtMoney(Math.abs(diff.costDelta))}`, 'green'));
    if (typeof diff.costDelta === 'number' && diff.costDelta > 0) chipsWrap.appendChild(chip(`↑ added ${fmtMoney(diff.costDelta)}`, 'neutral'));
  }
  diffCard.appendChild(chipsWrap);
  detail.appendChild(diffCard);

  // Snapshot grid
  const grid = doc.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = '1fr 1fr';
  grid.style.gap = '14px';

  const piecesCard = doc.createElement('div');
  piecesCard.className = 'card';
  piecesCard.style.padding = '12px 14px';
  const pcTitle = doc.createElement('div');
  pcTitle.style.fontWeight = '600';
  pcTitle.style.marginBottom = '6px';
  pcTitle.textContent = 'Pieces at this time';
  piecesCard.appendChild(pcTitle);
  for (const p of entry.pieces || []) {
    const row = doc.createElement('div');
    row.className = 'num muted';
    row.style.fontSize = '12px';
    row.textContent = `${p.name || 'piece'} · ${p.length}×${p.width}×${p.thickness} · ×${p.quantity ?? 1}${p.grainSensitive ? ' · long' : ''}`;
    piecesCard.appendChild(row);
  }
  grid.appendChild(piecesCard);

  const libCard = doc.createElement('div');
  libCard.className = 'card';
  libCard.style.padding = '12px 14px';
  const lcTitle = doc.createElement('div');
  lcTitle.style.fontWeight = '600';
  lcTitle.style.marginBottom = '6px';
  lcTitle.textContent = 'Stock libraries applied';
  libCard.appendChild(lcTitle);
  if (!entry.activeLibraries || entry.activeLibraries.length === 0) {
    const row = doc.createElement('div');
    row.className = 'muted';
    row.style.fontSize = '12px';
    row.textContent = '(all libraries)';
    libCard.appendChild(row);
  } else {
    for (const l of entry.activeLibraries) {
      const row = doc.createElement('div');
      row.style.fontSize = '12px';
      row.textContent = `✓ ${l}`;
      libCard.appendChild(row);
    }
  }
  grid.appendChild(libCard);
  detail.appendChild(grid);

  // Result-layout strips are not stored on history entries today (only
  // cost + pieces + active libraries are snapshotted). When we start
  // persisting the plan, re-enable a layout card here.

  root.appendChild(detail);
  return root;
}
