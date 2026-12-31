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

export function renderStockInlineChips(container, view, selected, handlers = {}) {
  if (!container) return;
  while (container.firstChild) container.removeChild(container.firstChild);

  const label = document.createElement('span');
  label.className = 'small-caps';
  label.textContent = 'Libraries';
  container.appendChild(label);

  // Own-ness is a stock-level fact (onHand > 0). It is NOT derived from
  // the library's name — a hardcoded regex like /shop|workshop/i would
  // misclassify "Atelier", "کارگاه" and every other non-English name.
  const selSet = new Set((selected || []).map(x => String(x).normalize('NFC')));
  for (const lib of view.knownLibraries || []) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    const isSel = selSet.has(String(lib.name).normalize('NFC'));
    if (isSel) chip.classList.add('on');
    chip.textContent = `${isSel ? '✓ ' : ''}${lib.name}`;
    chip.addEventListener('click', () => handlers.onToggleLibrary && handlers.onToggleLibrary(lib.name));
    container.appendChild(chip);
  }

  // No "Untagged (N)" tally on the workbench chip row. The count is
  // computed against the whole pool, not the current filter, so it
  // misleads when any library chip is ticked — it sits in the chip row
  // and reads like one of the filters while describing hidden rows
  // that are not actually part of the current filtered set. Full
  // untagged-only filtering lives in My Stock where it has meaning.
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
    // Only tag the row with its stable id. A stock minted outside
    // createStock (legacy import, hand-edited JSON) may lack an id;
    // writing `data-stock-inline-row="null"` on multiple such rows
    // would collide on data-attribute selectors and let a lookup land
    // on the wrong element.
    if (s.id) tr.setAttribute('data-stock-inline-row', String(s.id));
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
      // Own-ness lives on the stock row (★N), not on the library tag.
      tag.className = 'tag';
      tag.textContent = l;
      libs.appendChild(tag);
    }
    tr.appendChild(libs);

    // Only wire a row-click when the host passes an onPick. The
    // workbench's inline table is read-only (editing lives in My
    // Stock); attaching a silent no-op would make rows read as
    // interactive without doing anything on tap.
    if (typeof handlers.onPick === 'function') {
      tr.style.cursor = 'pointer';
      tr.addEventListener('click', () => handlers.onPick(s));
    }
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
