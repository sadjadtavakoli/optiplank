// CW16: left-pane inline stock view on the workbench.
//
// Renders the library-filter chips + the filtered mini-table of stocks
// above the Calculate button. Pure doc → DOM over the view-model from
// buildMyStockView. The host passes:
//
//   onToggleLibrary(name)   — toggle a library chip
//   onSaveLibrary()         — "+ Save current as library" (TBD, inert for now)

function fmtMoney(p) {
  if (typeof p !== 'number' || Number.isNaN(p)) return '';
  return `$${p.toFixed(2)}`;
}

function libColor(libraries, name) {
  const found = libraries.find(l => l.name === name);
  return (found && found.color) || '#B5651D';
}

function isOwnLib(name) {
  return /shop|workshop|on.?hand|stash/i.test(name);
}

export function renderStockInlineChips(container, view, selected, handlers = {}) {
  if (!container) return;
  while (container.firstChild) container.removeChild(container.firstChild);

  const label = document.createElement('span');
  label.className = 'small-caps';
  label.textContent = 'Libraries';
  container.appendChild(label);

  const selSet = new Set((selected || []).map(x => String(x).normalize('NFC')));
  for (const lib of view.knownLibraries || []) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    if (selSet.has(String(lib.name).normalize('NFC'))) {
      chip.classList.add(isOwnLib(lib.name) ? 'on-own' : 'on');
    }
    const prefix = isOwnLib(lib.name) ? '★ ' : (selSet.has(String(lib.name).normalize('NFC')) ? '✓ ' : '');
    chip.textContent = `${prefix}${lib.name}`;
    chip.addEventListener('click', () => handlers.onToggleLibrary && handlers.onToggleLibrary(lib.name));
    container.appendChild(chip);
  }

  if ((view.untaggedCount || 0) > 0) {
    // Not a filter here — just a tally. Rendered as a plain span so it
    // doesn't look clickable (full untagged-only filtering lives in My Stock).
    const tally = document.createElement('span');
    tally.className = 'chip chip-inert';
    tally.textContent = `Untagged (${view.untaggedCount})`;
    container.appendChild(tally);
  }

  const save = document.createElement('button');
  save.type = 'button';
  save.className = 'chip dashed';
  save.textContent = '+ Save current as library';
  save.addEventListener('click', () => handlers.onSaveLibrary && handlers.onSaveLibrary());
  container.appendChild(save);
}

export function renderStockInlineTable(tbody, stocks, libraries, handlers = {}) {
  if (!tbody) return;
  while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
  if (!stocks || stocks.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.setAttribute('colspan', '4');
    td.className = 'muted';
    td.style.textAlign = 'center';
    td.style.padding = '18px';
    td.textContent = 'No stock in the selected libraries. Pick a library chip or add stock in My Stock.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const s of stocks) {
    const own = (s.onHand || 0) > 0;
    const tr = document.createElement('tr');
    tr.setAttribute('data-stock-inline-row', s.id);
    if (own) tr.style.background = '#F0F5EA';

    const name = document.createElement('td');
    const lenTxt = typeof s.length === 'number' ? `${s.length}"` : '';
    name.textContent = s.name + (lenTxt ? ` · ${lenTxt}` : '');
    tr.appendChild(name);

    const price = document.createElement('td');
    price.className = 'col-num num';
    price.textContent = fmtMoney(s.price);
    tr.appendChild(price);

    const star = document.createElement('td');
    star.className = 'col-num num';
    if (own) {
      star.style.color = '#4A6D3A';
      star.style.fontWeight = '600';
      star.textContent = `★${s.onHand}`;
    } else {
      star.textContent = '0';
    }
    tr.appendChild(star);

    const libs = document.createElement('td');
    for (const l of (s.libraries || [])) {
      const tag = document.createElement('span');
      tag.className = 'tag' + (isOwnLib(l) ? ' tag-own' : '');
      tag.textContent = l;
      libs.appendChild(tag);
    }
    tr.appendChild(libs);

    tr.addEventListener('click', () => handlers.onPick && handlers.onPick(s));
    tbody.appendChild(tr);
  }
}

export function renderStockInlineMeta(el, { visibleCount, totalCount, usedInCheapest } = {}) {
  if (!el) return;
  while (el.firstChild) el.removeChild(el.firstChild);
  el.appendChild(document.createTextNode('Showing '));
  const strong = document.createElement('strong');
  strong.textContent = `${visibleCount} of ${totalCount}`;
  el.appendChild(strong);
  el.appendChild(document.createTextNode(' stocks'));
  if (typeof usedInCheapest === 'number' && usedInCheapest > 0) {
    el.appendChild(document.createTextNode(` · ${usedInCheapest} used in cheapest plan`));
  }
}
