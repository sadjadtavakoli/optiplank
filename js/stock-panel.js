// CW16: My Stock full-page view — B1 layout.
//
// One column: page head (title + + Add stock), filter card (library
// chips + type + show + search), then the stock table card. No left
// filter rail. The CW15 data-attribute contract is preserved so the
// existing tests + renderer-driven behavior keep working:
//
//   data-panel="my-stock"
//   data-lib-row=<name>       (one per library chip)
//   data-lib-selected="true"  (when selected)
//   data-orphan-tag=<name>    (stale tags still tagged on some stock)
//   data-stock-search         (search input)
//   data-stock-row=<id>       (one per stock table row)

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

// For a hex like "#1F6F8B", the pill background should be the same
// hue at low alpha so the colored dot and the pill text read as one
// family. Fall back to a neutral tint when the color is malformed.
function pillTint(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return 'rgba(181,101,29,0.12)';
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return `rgba(${r},${g},${b},0.12)`;
}

export function renderMyStockPanel(doc, view, handlers = {}) {
  const { selected = [], search = '' } = handlers;
  const sel = new Set((selected || []).map(x => String(x).normalize('NFC')));
  const {
    onToggleLibrary, onSearch, onStockClick, onDeleteStock,
    onAddStock, onScanStock, onClearFilters,
    onNewLibrary, onEditLibrary,
  } = handlers;

  // Unhandled host rejections become visible alerts, not silent no-ops.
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
  root.className = 'mystock-page stock-panel';
  root.setAttribute('data-panel', 'my-stock');

  // ---- Page head: title + stats on the left, Scan + Add on the right.
  const head = doc.createElement('div');
  head.className = 'mystock-page-head';

  const headLeft = doc.createElement('div');
  const title = doc.createElement('h1');
  title.className = 'mystock-page-title';
  title.textContent = 'My stock';
  headLeft.appendChild(title);

  const totalStocks = typeof view.totalCount === 'number' ? view.totalCount : view.stocks.length;
  const totalKnown = view.knownLibraries.length;
  const ownCount = typeof view.totalOnHand === 'number'
    ? view.totalOnHand
    : view.stocks.filter(s => (s.onHand || 0) > 0).length;
  const meta = doc.createElement('div');
  meta.className = 'mystock-page-meta';
  meta.innerHTML = `<strong>${totalStocks}</strong> stock${totalStocks !== 1 ? 's' : ''} · `
                 + `<strong>${totalKnown}</strong> librar${totalKnown === 1 ? 'y' : 'ies'} · `
                 + `<strong>${ownCount}</strong> ★ on-hand`;
  headLeft.appendChild(meta);
  head.appendChild(headLeft);

  const headActions = doc.createElement('div');
  headActions.className = 'mystock-page-actions';
  const scanBtn = doc.createElement('button');
  scanBtn.type = 'button';
  scanBtn.className = 'btn-secondary';
  scanBtn.textContent = 'Scan tag';
  scanBtn.addEventListener('click', () => runAsync(onScanStock));
  headActions.appendChild(scanBtn);
  const addBtn = doc.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn-primary';
  addBtn.textContent = '+ Add stock';
  addBtn.addEventListener('click', () => runAsync(onAddStock));
  headActions.appendChild(addBtn);
  head.appendChild(headActions);
  root.appendChild(head);

  // ---- Filter card: row 1 (libraries), row 2 (search + show).
  const filterCard = doc.createElement('div');
  filterCard.className = 'mystock-filter-card';

  // Row 1: libraries
  const libRow = doc.createElement('div');
  libRow.className = 'mystock-filter-row';
  const libHead = doc.createElement('div');
  libHead.className = 'mystock-filter-head';
  const libLabel = doc.createElement('div');
  libLabel.className = 'mystock-filter-label';
  libLabel.textContent = 'Libraries';
  libHead.appendChild(libLabel);
  const libHint = doc.createElement('div');
  libHint.className = 'mystock-filter-hint';
  libHint.textContent = 'Click a chip to include · multi-select · hover to edit';
  libHead.appendChild(libHint);
  const libClear = doc.createElement('button');
  libClear.type = 'button';
  libClear.className = 'mystock-filter-clear';
  libClear.textContent = 'Clear';
  libClear.addEventListener('click', () => {
    if (typeof onClearFilters === 'function') onClearFilters();
    else for (const name of selected) onToggleLibrary && onToggleLibrary(name);
  });
  libHead.appendChild(libClear);
  libRow.appendChild(libHead);

  const chipWrap = doc.createElement('div');
  chipWrap.className = 'mystock-chips';

  for (const lib of view.knownLibraries) {
    const isOn = sel.has(String(lib.name).normalize('NFC'));
    const chip = doc.createElement('span');
    chip.className = 'lib-chip' + (isOn ? ' lib-chip-on' : '');
    chip.setAttribute('data-lib-row', lib.name);
    if (isOn) chip.setAttribute('data-lib-selected', 'true');
    const dot = doc.createElement('span');
    dot.className = 'lib-chip-dot';
    dot.style.background = lib.color || '#B5651D';
    chip.appendChild(dot);
    const name = doc.createElement('span');
    name.className = 'lib-chip-name';
    name.textContent = lib.name;
    chip.appendChild(name);
    const cnt = view.counts[String(lib.name).normalize('NFC')] ?? 0;
    const cntEl = doc.createElement('span');
    cntEl.className = 'lib-chip-count';
    cntEl.textContent = String(cnt);
    chip.appendChild(cntEl);
    // Edit affordance — reveals on hover; stops propagation so a
    // click on the gear doesn't also toggle the filter.
    if (typeof onEditLibrary === 'function') {
      const gear = doc.createElement('button');
      gear.type = 'button';
      gear.className = 'lib-chip-edit';
      gear.setAttribute('aria-label', `Edit ${lib.name}`);
      gear.textContent = '✎';
      gear.addEventListener('click', (ev) => {
        ev.stopPropagation();
        runAsync(() => onEditLibrary(lib));
      });
      chip.appendChild(gear);
    }
    chip.addEventListener('click', () => onToggleLibrary && onToggleLibrary(lib.name));
    chipWrap.appendChild(chip);
  }

  // Untagged (0 means the user has no untagged stocks; still show as
  // a toggleable pseudo-chip so the behaviour is discoverable).
  if (view.untaggedCount > 0) {
    const chip = doc.createElement('span');
    chip.className = 'lib-chip lib-chip-untagged';
    chip.setAttribute('data-lib-row', '__untagged__');
    const dot = doc.createElement('span');
    dot.className = 'lib-chip-dot';
    dot.style.background = '#8A8278';
    chip.appendChild(dot);
    const name = doc.createElement('span');
    name.className = 'lib-chip-name';
    name.textContent = 'Untagged';
    chip.appendChild(name);
    const cntEl = doc.createElement('span');
    cntEl.className = 'lib-chip-count';
    cntEl.textContent = String(view.untaggedCount);
    chip.appendChild(cntEl);
    chipWrap.appendChild(chip);
  }

  // New library button — always available.
  if (typeof onNewLibrary === 'function') {
    const addChip = doc.createElement('button');
    addChip.type = 'button';
    addChip.className = 'lib-chip-add';
    addChip.textContent = '＋ New library';
    addChip.addEventListener('click', () => runAsync(onNewLibrary));
    chipWrap.appendChild(addChip);
  }

  libRow.appendChild(chipWrap);

  // Orphan (stale) tag warnings: a stock's library list references a
  // library that doesn't exist. Surface so the user can see why some
  // filter chips might not match anything.
  if (Array.isArray(view.orphans) && view.orphans.length > 0) {
    const orphanWrap = doc.createElement('div');
    orphanWrap.className = 'mystock-orphans';
    const lead = doc.createElement('span');
    lead.textContent = 'Stale tags on your stock:';
    lead.className = 'mystock-orphans-lead';
    orphanWrap.appendChild(lead);
    for (const name of view.orphans) {
      const o = doc.createElement('span');
      o.className = 'mystock-orphan';
      o.setAttribute('data-orphan-tag', name);
      o.textContent = name;
      orphanWrap.appendChild(o);
    }
    libRow.appendChild(orphanWrap);
  }

  filterCard.appendChild(libRow);

  // Row 2: search + result count.
  const toolsRow = doc.createElement('div');
  toolsRow.className = 'mystock-filter-row mystock-filter-row-tools';

  const searchWrap = doc.createElement('div');
  searchWrap.className = 'mystock-search';
  const searchIcon = doc.createElement('span');
  searchIcon.textContent = '⌕';
  searchIcon.className = 'mystock-search-icon';
  searchWrap.appendChild(searchIcon);
  const searchInput = doc.createElement('input');
  searchInput.setAttribute('type', 'search');
  searchInput.setAttribute('data-stock-search', '');
  searchInput.setAttribute('placeholder', 'Search by name, size, or type');
  searchInput.value = search;
  searchInput.addEventListener('input', () => onSearch && onSearch(searchInput.value));
  searchWrap.appendChild(searchInput);
  toolsRow.appendChild(searchWrap);

  const resultCount = doc.createElement('div');
  resultCount.className = 'mystock-filter-count';
  const matchCount = view.stocks.length;
  resultCount.innerHTML = `Showing <strong>${matchCount}</strong>${matchCount !== totalStocks ? ` of ${totalStocks}` : ''}`;
  toolsRow.appendChild(resultCount);

  filterCard.appendChild(toolsRow);
  root.appendChild(filterCard);

  // ---- Table card.
  const tableCard = doc.createElement('div');
  tableCard.className = 'mystock-table-card';
  const table = doc.createElement('table');
  table.className = 'mystock-table';
  const thead = doc.createElement('thead');
  const thr = doc.createElement('tr');
  for (const [cls, lbl] of [
    ['', 'Name'],
    ['', 'Type'],
    ['num', 'Length'],
    ['num', 'Width'],
    ['num', 'Thick'],
    ['num', 'Price'],
    ['num', '★ Own'],
    ['', 'Library'],
    ['', ''],
  ]) {
    const th = doc.createElement('th');
    if (cls) th.setAttribute('class', cls);
    th.textContent = lbl;
    thr.appendChild(th);
  }
  thead.appendChild(thr);
  table.appendChild(thead);

  // Library color lookup for row pills.
  const libColor = Object.create(null);
  for (const lib of view.knownLibraries) libColor[String(lib.name).normalize('NFC')] = lib.color || '#B5651D';

  const tbody = doc.createElement('tbody');
  if (view.stocks.length === 0) {
    const tr = doc.createElement('tr');
    const td = doc.createElement('td');
    td.setAttribute('colspan', '9');
    td.setAttribute('data-stock-empty', '');
    td.className = 'muted mystock-empty';
    td.textContent = selected.length > 0 || search
      ? 'No stock matches the current filter.'
      : 'No stock yet. Click + Add stock to start.';
    tr.appendChild(td);
    tbody.appendChild(tr);
  } else {
    for (const s of view.stocks) {
      const tr = doc.createElement('tr');
      tr.setAttribute('data-stock-row', s.id);
      const own = (s.onHand || 0) > 0;
      if (own) tr.className = 'own-row';

      // Name (clickable → edit).
      const nameTd = doc.createElement('td');
      nameTd.className = 'col-name';
      nameTd.style.fontWeight = '500';
      nameTd.style.cursor = 'pointer';
      nameTd.textContent = s.name || '(unnamed)';
      nameTd.addEventListener('click', () => runAsync(() => onStockClick && onStockClick(s)));
      tr.appendChild(nameTd);

      // Type.
      const typeTd = doc.createElement('td');
      typeTd.className = 'muted';
      typeTd.textContent = typeLabel(s.type);
      tr.appendChild(typeTd);

      // Dims.
      for (const v of [s.length, s.width, s.thickness]) {
        const td = doc.createElement('td');
        td.className = 'num';
        td.textContent = safeDim(v);
        tr.appendChild(td);
      }

      // Price.
      const priceTd = doc.createElement('td');
      priceTd.className = 'num';
      priceTd.textContent = fmtPrice(s.price);
      tr.appendChild(priceTd);

      // Own star.
      const ownTd = doc.createElement('td');
      ownTd.className = 'num ' + (own ? 'own-star' : 'muted');
      ownTd.textContent = own ? `★${s.onHand}` : '0';
      tr.appendChild(ownTd);

      // Library pills.
      const libsTd = doc.createElement('td');
      const libs = Array.isArray(s.libraries) ? s.libraries : [];
      if (libs.length === 0) {
        const untag = doc.createElement('span');
        untag.className = 'lib-pill lib-pill-untagged';
        untag.textContent = 'untagged';
        libsTd.appendChild(untag);
      } else {
        for (const l of libs) {
          const color = libColor[String(l).normalize('NFC')] || '#8A8278';
          const pill = doc.createElement('span');
          pill.className = 'lib-pill';
          pill.style.background = pillTint(color);
          pill.style.color = color;
          const d = doc.createElement('span');
          d.className = 'lib-pill-dot';
          d.style.background = color;
          pill.appendChild(d);
          const t = doc.createElement('span');
          t.textContent = l;
          pill.appendChild(t);
          libsTd.appendChild(pill);
        }
      }
      tr.appendChild(libsTd);

      // Actions: edit + delete.
      const actTd = doc.createElement('td');
      actTd.className = 'col-actions';
      const editBtn = doc.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'row-edit';
      editBtn.title = 'Edit';
      editBtn.setAttribute('aria-label', `Edit ${s.name || 'stock'}`);
      editBtn.textContent = '✎';
      editBtn.addEventListener('click', () => runAsync(() => onStockClick && onStockClick(s)));
      actTd.appendChild(editBtn);
      const delBtn = doc.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete-x';
      delBtn.title = 'Delete';
      delBtn.textContent = '×';
      delBtn.addEventListener('click', () => runAsync(() => onDeleteStock && onDeleteStock(s)));
      actTd.appendChild(delBtn);
      tr.appendChild(actTd);

      tbody.appendChild(tr);
    }
  }
  table.appendChild(tbody);
  tableCard.appendChild(table);
  root.appendChild(tableCard);

  return root;
}
