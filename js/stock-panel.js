// CW16: My Stock full-page view.
//
// The renderer is still a pure doc → DOM over a buildMyStockView
// view-model. The CW15 data-attribute contract is preserved:
//
//   data-panel="my-stock"
//   data-lib-row=<name>       (one per library row)
//   data-lib-selected="true"  (when selected)
//   data-orphan-tag=<name>    (stale tags)
//   data-stock-search         (search input)
//   data-stock-row=<id>       (one per stock table row)
//
// Everything else — layout, filter rail, bulk actions — is new.

function fmtPrice(p) {
  if (typeof p !== 'number' || Number.isNaN(p)) return '';
  return `$${p.toFixed(2)}`;
}

function typeLabel(t) {
  if (t === 'dimensional') return 'dimensional';
  if (t === 'sheet') return 'sheet';
  if (t === 'hardwood') return 'hardwood';
  return t || '';
}

function safeDim(v) {
  if (typeof v !== 'number' || Number.isNaN(v)) return '';
  return `${v}"`;
}

export function renderMyStockPanel(doc, view, handlers = {}) {
  const { selected = [], search = '' } = handlers;
  const sel = new Set((selected || []).map(x => String(x).normalize('NFC')));
  const { onToggleLibrary, onSearch, onStockClick, onDeleteStock, onAddStock, onScanStock, onClearFilters } = handlers;

  // Small wrapper so an unhandled throw from a host handler (prompt-based
  // flows that call createStock can reject with a validation error, and
  // storage writes can reject with Firestore/quota errors) becomes a
  // visible alert instead of a silent no-op.
  function runAsync(fn) {
    try {
      const r = typeof fn === 'function' ? fn() : undefined;
      if (r && typeof r.catch === 'function') {
        r.catch(err => {
          console.error('My Stock handler error:', err);
          alert(err && err.message ? err.message : String(err));
        });
      }
    } catch (err) {
      console.error('My Stock handler error:', err);
      alert(err && err.message ? err.message : String(err));
    }
  }

  const root = doc.createElement('div');
  root.className = 'mystock stock-panel';
  root.setAttribute('data-panel', 'my-stock');

  // ---- Left: filter rail
  const rail = doc.createElement('aside');
  rail.className = 'mystock-rail';

  // Filters header + status line
  const filtersWrap = doc.createElement('div');
  const filtersHead = doc.createElement('div');
  filtersHead.className = 'section-head';
  const filtersTitle = doc.createElement('div');
  filtersTitle.className = 'mystock-rail-head-title';
  filtersTitle.textContent = 'Filters';
  filtersHead.appendChild(filtersTitle);
  const clearLink = doc.createElement('a');
  clearLink.href = '#';
  clearLink.textContent = 'clear';
  clearLink.style.fontSize = '12px';
  clearLink.addEventListener('click', (ev) => {
    ev.preventDefault();
    // Prefer a single batched reset — toggling each selection
    // individually triggers one full DOM rebuild per library (N for N
    // chips), which stalls the UI when the user has many libraries
    // selected. Host apps that didn't supply onClearFilters fall back
    // to the per-item toggle so this remains a drop-in change.
    if (typeof onClearFilters === 'function') onClearFilters();
    else for (const name of selected) onToggleLibrary && onToggleLibrary(name);
  });
  filtersHead.appendChild(clearLink);
  filtersWrap.appendChild(filtersHead);

  const totalKnown = view.knownLibraries.length;
  // view.stocks is the FILTERED list (library chips + search applied);
  // view.totalCount is the pool total before filters. Use the pool
  // total for the stable "All my stock" subtitle so the header count
  // doesn't shrink when the user ticks a chip. The 'Showing N match
  // current filters' status line below still uses view.stocks.length.
  const totalStocks = typeof view.totalCount === 'number' ? view.totalCount : view.stocks.length;
  // match count is the visible-in-table stocks (already filtered by view).
  // Previously assigned totalStocks, which is the pool total — that
  // made the status line report the unfiltered count under a 'Showing
  // N match current filters' label.
  const matchCount = view.stocks.length;
  const status = doc.createElement('div');
  status.className = 'mystock-rail-head-status';
  const statusLead = doc.createElement('span');
  statusLead.textContent = 'Showing ';
  const statusStrong = doc.createElement('strong');
  statusStrong.textContent = String(matchCount);
  const statusTail = doc.createElement('span');
  statusTail.textContent = ' match current filters';
  status.appendChild(statusLead);
  status.appendChild(statusStrong);
  status.appendChild(statusTail);
  filtersWrap.appendChild(status);
  rail.appendChild(filtersWrap);

  // Libraries list
  const libsSection = doc.createElement('div');
  const libsHead = doc.createElement('div');
  libsHead.className = 'rail-section-title';
  const libsHeadTitle = doc.createElement('span');
  libsHeadTitle.textContent = 'Libraries';
  libsHead.appendChild(libsHeadTitle);
  libsSection.appendChild(libsHead);

  const libList = doc.createElement('div');
  libList.className = 'lib-list';
  for (const lib of view.knownLibraries) {
    const row = doc.createElement('button');
    row.setAttribute('type', 'button');
    row.setAttribute('data-lib-row', lib.name);
    row.className = 'lib-row';
    if (sel.has(String(lib.name).normalize('NFC'))) row.setAttribute('data-lib-selected', 'true');

    const dot = doc.createElement('span');
    dot.className = 'lib-dot';
    dot.style.background = lib.color || '#B5651D';
    row.appendChild(dot);

    const main = doc.createElement('div');
    main.className = 'lib-main';
    const nameEl = doc.createElement('div');
    nameEl.className = 'lib-name';
    nameEl.textContent = lib.name;
    main.appendChild(nameEl);
    const metaEl = doc.createElement('div');
    metaEl.className = 'lib-meta';
    const cnt = view.counts[String(lib.name).normalize('NFC')] ?? 0;
    metaEl.textContent = `${cnt} stock${cnt !== 1 ? 's' : ''}`;
    main.appendChild(metaEl);
    row.appendChild(main);

    const count = doc.createElement('span');
    count.className = 'lib-count';
    count.textContent = String(cnt);
    row.appendChild(count);

    row.addEventListener('click', () => onToggleLibrary && onToggleLibrary(lib.name));
    libList.appendChild(row);
  }

  if (view.untaggedCount > 0) {
    const row = doc.createElement('div');
    row.className = 'lib-row';
    row.setAttribute('data-lib-row', '__untagged__');
    const main = doc.createElement('div');
    main.className = 'lib-main';
    const nameEl = doc.createElement('div');
    nameEl.className = 'lib-name muted';
    nameEl.textContent = 'Untagged';
    main.appendChild(nameEl);
    const meta = doc.createElement('div');
    meta.className = 'lib-meta';
    meta.textContent = `${view.untaggedCount} stock${view.untaggedCount !== 1 ? 's' : ''}`;
    main.appendChild(meta);
    row.appendChild(main);
    const count = doc.createElement('span');
    count.className = 'lib-count';
    count.textContent = String(view.untaggedCount);
    row.appendChild(count);
    libList.appendChild(row);
  }
  libsSection.appendChild(libList);

  const libHelp = doc.createElement('div');
  libHelp.className = 'lib-help';
  libHelp.textContent = 'A library is a saved filter. Stocks can belong to any number of libraries.';
  libsSection.appendChild(libHelp);

  if (view.orphans.length > 0) {
    const head = doc.createElement('div');
    head.className = 'lib-orphan-head';
    head.textContent = 'Stale tags';
    libsSection.appendChild(head);
    for (const name of view.orphans) {
      const row = doc.createElement('div');
      row.className = 'lib-orphan';
      row.setAttribute('data-orphan-tag', name);
      row.textContent = name;
      libsSection.appendChild(row);
    }
  }

  rail.appendChild(libsSection);

  root.appendChild(rail);

  // ---- Right: main area
  const main = doc.createElement('section');
  main.className = 'mystock-main';

  const mainHead = doc.createElement('div');
  mainHead.className = 'mystock-main-head';
  const headLeft = doc.createElement('div');
  const headTitle = doc.createElement('div');
  headTitle.className = 'mystock-main-head-title';
  headTitle.textContent = 'All my stock';
  headLeft.appendChild(headTitle);
  const headMeta = doc.createElement('div');
  headMeta.className = 'mystock-main-head-meta';
  // Own-stock count comes from the pool total so it stays stable
  // across filter changes, matching the stocks + libraries subtitle.
  const ownCount = typeof view.totalOnHand === 'number'
    ? view.totalOnHand
    : view.stocks.filter(s => (s.onHand || 0) > 0).length;
  headMeta.textContent = `${totalStocks} stock${totalStocks !== 1 ? 's' : ''} · ${totalKnown} librar${totalKnown === 1 ? 'y' : 'ies'} · ${ownCount} ★ on-hand`;
  headLeft.appendChild(headMeta);
  mainHead.appendChild(headLeft);

  const headActions = doc.createElement('div');
  headActions.className = 'mystock-main-head-actions';
  const searchInput = doc.createElement('input');
  searchInput.setAttribute('type', 'search');
  searchInput.setAttribute('data-stock-search', '');
  searchInput.setAttribute('placeholder', '🔍 search by name');
  searchInput.value = search;
  searchInput.addEventListener('input', () => onSearch && onSearch(searchInput.value));
  headActions.appendChild(searchInput);
  const scanBtn = doc.createElement('button');
  scanBtn.type = 'button';
  scanBtn.className = 'btn-secondary';
  scanBtn.textContent = '📷 Scan tag';
  scanBtn.addEventListener('click', () => runAsync(onScanStock));
  headActions.appendChild(scanBtn);
  const addBtn = doc.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn-primary';
  addBtn.textContent = '+ Add stock';
  addBtn.addEventListener('click', () => runAsync(onAddStock));
  headActions.appendChild(addBtn);
  mainHead.appendChild(headActions);
  main.appendChild(mainHead);

  // Table
  const tableWrap = doc.createElement('div');
  tableWrap.className = 'mystock-table-wrap';
  const table = doc.createElement('table');
  table.className = 'mystock-table';
  const thead = doc.createElement('thead');
  const thr = doc.createElement('tr');
  // No leading checkbox column — the bulk-action strip was removed
  // and the per-row checkboxes had no handler; the half-wired UI is
  // dropped until a real selection state + bulk handlers land.
  for (const [cls, lbl] of [['', 'Name'], ['', 'Type'], ['num', 'Length'], ['num', 'Width'], ['num', 'Thick'], ['num', 'Price'], ['num', '★ Own'], ['', 'Libraries'], ['', '']]) {
    const th = doc.createElement('th');
    if (cls) th.setAttribute('class', cls);
    th.textContent = lbl;
    thr.appendChild(th);
  }
  thead.appendChild(thr);
  table.appendChild(thead);

  const tbody = doc.createElement('tbody');
  if (view.stocks.length === 0) {
    const tr = doc.createElement('tr');
    const td = doc.createElement('td');
    td.setAttribute('colspan', '9');
    td.setAttribute('data-stock-empty', '');
    td.className = 'muted';
    td.style.textAlign = 'center';
    td.style.padding = '28px';
    td.textContent = 'No stock matches the current filter.';
    tr.appendChild(td);
    tbody.appendChild(tr);
  } else {
    for (const s of view.stocks) {
      const tr = doc.createElement('tr');
      tr.setAttribute('data-stock-row', s.id);
      const own = (s.onHand || 0) > 0;
      if (own) tr.className = 'own-row';
      // Name (clickable)
      const nameTd = doc.createElement('td');
      nameTd.style.fontWeight = '500';
      nameTd.textContent = s.name || '(unnamed)';
      nameTd.style.cursor = 'pointer';
      // Route through runAsync so a throw from the host's onStockClick
      // (model validation or a storage write failure) surfaces as an
      // alert, matching onAddStock / onDeleteStock / onScanStock.
      // Previously the rejection was silently swallowed and the table
      // read as if the edit landed.
      nameTd.addEventListener('click', () => runAsync(() => onStockClick && onStockClick(s)));
      tr.appendChild(nameTd);
      // Type
      const typeTd = doc.createElement('td');
      typeTd.className = 'muted';
      typeTd.textContent = typeLabel(s.type);
      tr.appendChild(typeTd);
      // Dims
      for (const v of [s.length, s.width, s.thickness]) {
        const td = doc.createElement('td');
        td.className = 'num';
        td.textContent = safeDim(v);
        tr.appendChild(td);
      }
      // Price
      const priceTd = doc.createElement('td');
      priceTd.className = 'num';
      priceTd.textContent = fmtPrice(s.price);
      tr.appendChild(priceTd);
      // Own star
      const ownTd = doc.createElement('td');
      ownTd.className = 'num ' + (own ? 'own-star' : 'muted');
      ownTd.textContent = own ? `★${s.onHand}` : '0';
      tr.appendChild(ownTd);
      // Libraries
      const libsTd = doc.createElement('td');
      for (const l of (s.libraries || [])) {
        const tag = doc.createElement('span');
        // Own-ness is already shown by the row's ★ and green background;
        // library tags render plain so no English-name heuristic is needed.
        tag.className = 'tag';
        tag.textContent = l;
        libsTd.appendChild(tag);
      }
      tr.appendChild(libsTd);
      // Delete
      const delTd = doc.createElement('td');
      const delBtn = doc.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete-x';
      delBtn.title = 'Delete';
      delBtn.textContent = '×';
      delBtn.addEventListener('click', () => runAsync(() => onDeleteStock && onDeleteStock(s)));
      delTd.appendChild(delBtn);
      tr.appendChild(delTd);

      tbody.appendChild(tr);
    }
  }
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  main.appendChild(tableWrap);

  // Bulk action strip removed: the buttons were permanently disabled
  // and the per-row checkboxes had no handler, so the UI suggested a
  // multi-select / bulk-tag feature that isn't wired. Kept out of the
  // DOM entirely until the selection state + handlers land.

  root.appendChild(main);
  return root;
}
