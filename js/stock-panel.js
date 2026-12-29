// CW15: My Stock panel renderer. Pure doc → DOM over the view-model
// from buildMyStockView. The host passes `selected` (so the panel can
// mark rows checked) plus handlers for the three interactions:
// onToggleLibrary(name), onSearch(query), onStockClick(stock).

function fmtDims(s) {
  const bits = [];
  if (typeof s.length === 'number')    bits.push(`${s.length}"`);
  if (typeof s.width === 'number')     bits.push(`${s.width}"`);
  if (typeof s.thickness === 'number') bits.push(`${s.thickness}"`);
  return bits.join(' × ');
}

function fmtPrice(p) {
  if (typeof p !== 'number' || Number.isNaN(p)) return '';
  return `$${p.toFixed(2)}`;
}

export function renderMyStockPanel(doc, view, handlers = {}) {
  const { selected = [], search = '' } = handlers;
  const sel = new Set((selected || []).map(x => String(x).normalize('NFC')));
  const { onToggleLibrary, onSearch, onStockClick } = handlers;

  const wrap = doc.createElement('div');
  wrap.className = 'stock-panel';
  wrap.setAttribute('data-panel', 'my-stock');

  // Sidebar — libraries + badges, orphan tags with a visual flag.
  const aside = doc.createElement('aside');
  aside.className = 'stock-panel-sidebar';
  const asideHead = doc.createElement('div');
  asideHead.className = 'stock-panel-sidebar-head';
  asideHead.textContent = 'Libraries';
  aside.appendChild(asideHead);

  for (const lib of view.knownLibraries) {
    const row = doc.createElement('button');
    const name = lib.name;
    row.setAttribute('type', 'button');
    row.setAttribute('data-lib-row', name);
    if (sel.has(String(name).normalize('NFC'))) row.setAttribute('data-lib-selected', 'true');
    row.className = 'stock-panel-lib-row';
    const dot = doc.createElement('span');
    dot.className = 'stock-panel-lib-dot';
    dot.style.background = lib.color || '#ccc';
    row.appendChild(dot);
    const label = doc.createElement('span');
    label.className = 'stock-panel-lib-name';
    label.textContent = name;
    row.appendChild(label);
    const badge = doc.createElement('span');
    badge.className = 'stock-panel-lib-count';
    badge.textContent = String(view.counts[String(name).normalize('NFC')] ?? 0);
    row.appendChild(badge);
    row.addEventListener('click', () => onToggleLibrary && onToggleLibrary(name));
    aside.appendChild(row);
  }

  if (view.untaggedCount > 0) {
    const row = doc.createElement('div');
    row.className = 'stock-panel-lib-row stock-panel-lib-row-untagged';
    row.setAttribute('data-lib-row', '__untagged__');
    const label = doc.createElement('span');
    label.textContent = 'Untagged';
    row.appendChild(label);
    const badge = doc.createElement('span');
    badge.className = 'stock-panel-lib-count';
    badge.textContent = String(view.untaggedCount);
    row.appendChild(badge);
    aside.appendChild(row);
  }

  if (view.orphans.length > 0) {
    const header = doc.createElement('div');
    header.className = 'stock-panel-orphan-head';
    header.textContent = 'Stale tags';
    aside.appendChild(header);
    for (const name of view.orphans) {
      const row = doc.createElement('div');
      row.className = 'stock-panel-orphan';
      row.setAttribute('data-orphan-tag', name);
      row.textContent = name;
      aside.appendChild(row);
    }
  }
  wrap.appendChild(aside);

  // Main area — search box + stock rows.
  const main = doc.createElement('section');
  main.className = 'stock-panel-main';

  const searchInput = doc.createElement('input');
  searchInput.setAttribute('type', 'search');
  searchInput.setAttribute('data-stock-search', '');
  searchInput.setAttribute('placeholder', 'Search stock…');
  searchInput.className = 'stock-panel-search';
  // The renderer rebuilds its subtree on every state change. Without this
  // assignment the <input> comes back blank after the first keystroke and
  // the user cannot keep typing — the panel becomes unusable.
  searchInput.value = search;
  searchInput.addEventListener('input', () => onSearch && onSearch(searchInput.value));
  main.appendChild(searchInput);

  if (view.stocks.length === 0) {
    const empty = doc.createElement('div');
    empty.className = 'stock-panel-empty';
    empty.setAttribute('data-stock-empty', '');
    empty.textContent = 'No stock matches the current filter.';
    main.appendChild(empty);
  } else {
    for (const s of view.stocks) {
      const row = doc.createElement('button');
      row.setAttribute('type', 'button');
      row.setAttribute('data-stock-row', s.id);
      row.className = 'stock-panel-row';
      const name = doc.createElement('span');
      name.className = 'stock-panel-row-name';
      name.textContent = s.name || '(unnamed)';
      row.appendChild(name);
      const dims = doc.createElement('span');
      dims.className = 'stock-panel-row-dims';
      dims.textContent = fmtDims(s);
      row.appendChild(dims);
      const price = doc.createElement('span');
      price.className = 'stock-panel-row-price';
      price.textContent = fmtPrice(s.price);
      row.appendChild(price);
      row.addEventListener('click', () => onStockClick && onStockClick(s));
      main.appendChild(row);
    }
  }
  wrap.appendChild(main);
  return wrap;
}
