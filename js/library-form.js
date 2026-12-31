// CW16: New / Edit Library — full-page form view.
//
// Rendered into #library-form-mount by app.js. Name + color picker
// plus a "Stocks in this library" multi-select so libraries can be
// managed from either side (stock → libraries on stock-form, or
// library → stocks here). On edit the name field is locked —
// renaming would need to retag every stock that references the old
// name, a bigger change.

import { createLibrary } from './models.js';

const PALETTE = [
  '#B5651D', '#4A6D3A', '#8A2B2B', '#1F6F8B', '#6D4C93',
  '#C87533', '#2F6D5B', '#8E5572', '#7A5C3A', '#3C5A99',
];

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const c of children) if (c != null) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return node;
}

function field(labelText, inputEl, hint) {
  const wrap = el('div', { className: 'form-field' });
  wrap.appendChild(el('label', { className: 'form-label', text: labelText }));
  wrap.appendChild(inputEl);
  if (hint) wrap.appendChild(el('div', { className: 'form-hint', text: hint }));
  return wrap;
}

export function renderLibraryForm(mount, {
  library, allStocks, onSave, onDelete, onCancel,
}) {
  if (!mount) return;
  mount.innerHTML = '';

  const isEdit = !!(library && library.name);
  const initial = library || {};
  let color = initial.color || PALETTE[0];

  // Members: set of stock ids that should be tagged with this library
  // after save. Seeded from each stock's current libraries[] when
  // editing; empty when creating.
  const stocks = Array.isArray(allStocks) ? allStocks : [];
  const members = new Set(
    isEdit
      ? stocks.filter(s => (s.libraries || []).includes(initial.name)).map(s => s.id)
      : []
  );
  let search = '';

  // ---- Inputs
  const nameIn = el('input', {
    type: 'text', className: 'form-input',
    value: initial.name || '',
    placeholder: 'e.g. Home Depot, Garage leftovers',
    autocomplete: 'off',
  });
  if (isEdit) {
    nameIn.setAttribute('readonly', '');
    nameIn.style.color = 'var(--muted)';
  }

  const paletteWrap = el('div', { className: 'form-palette' });
  function renderPalette() {
    paletteWrap.innerHTML = '';
    for (const c of PALETTE) {
      const on = c.toLowerCase() === color.toLowerCase();
      const sw = el('button', {
        type: 'button',
        className: 'form-swatch' + (on ? ' form-swatch-on' : ''),
        'aria-label': c,
      });
      sw.style.background = c;
      sw.addEventListener('click', () => { color = c; renderPalette(); });
      paletteWrap.appendChild(sw);
    }
  }
  renderPalette();

  // ---- Stocks-in-library picker.
  const stocksWrap = el('div', { className: 'form-stocks' });
  const stocksSearchIn = el('input', {
    type: 'search', className: 'form-input form-stocks-search',
    placeholder: 'Search stock by name',
    'data-form-stocks-search': '',
  });
  stocksSearchIn.addEventListener('input', () => {
    search = stocksSearchIn.value.toLowerCase();
    renderStocks();
  });
  const stocksCount = el('div', { className: 'form-hint form-stocks-count' });
  const stocksList = el('div', { className: 'form-stocks-list', 'data-form-stocks-list': '' });

  function renderStocks() {
    stocksList.innerHTML = '';
    if (stocks.length === 0) {
      stocksList.appendChild(el('div', {
        className: 'form-stocks-empty muted',
        text: 'No stock yet. Add some from My Stock first, then come back to tag them.',
      }));
      stocksCount.textContent = '';
      return;
    }
    const q = search.trim();
    const filtered = q
      ? stocks.filter(s => (s.name || '').toLowerCase().includes(q))
      : stocks.slice();
    filtered.sort((a, b) => {
      const am = members.has(a.id) ? 0 : 1;
      const bm = members.has(b.id) ? 0 : 1;
      if (am !== bm) return am - bm;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
    for (const s of filtered) {
      const on = members.has(s.id);
      const row = el('label', {
        className: 'form-stocks-row' + (on ? ' form-stocks-row-on' : ''),
        'data-stock-member': s.id,
      });
      const cb = el('input', { type: 'checkbox' });
      cb.checked = on;
      cb.addEventListener('change', () => {
        if (cb.checked) members.add(s.id);
        else members.delete(s.id);
        row.classList.toggle('form-stocks-row-on', cb.checked);
        stocksCount.textContent = memberCountLabel();
      });
      row.appendChild(cb);
      const nameSpan = el('span', { className: 'form-stocks-name', text: s.name || '(unnamed)' });
      row.appendChild(nameSpan);
      const dims = [s.length, s.width, s.thickness].filter(v => typeof v === 'number').map(v => `${v}"`).join(' × ');
      if (dims) row.appendChild(el('span', { className: 'form-stocks-dims muted', text: dims }));
      stocksList.appendChild(row);
    }
    if (filtered.length === 0) {
      stocksList.appendChild(el('div', {
        className: 'form-stocks-empty muted',
        text: 'No stock matches "' + q + '".',
      }));
    }
    stocksCount.textContent = memberCountLabel();
  }
  function memberCountLabel() {
    return `${members.size} of ${stocks.length} stock${stocks.length === 1 ? '' : 's'} tagged`;
  }

  stocksWrap.appendChild(stocksSearchIn);
  stocksWrap.appendChild(stocksCount);
  stocksWrap.appendChild(stocksList);
  renderStocks();

  const errEl = el('div', { className: 'form-error', hidden: true });
  function showErr(msg) { errEl.textContent = msg; errEl.hidden = false; }

  async function submit() {
    errEl.hidden = true;
    const name = nameIn.value.trim();
    if (!name) return showErr('Name is required.');
    try {
      const lib = createLibrary({ name, color });
      await onSave({ library: lib, memberStockIds: Array.from(members) });
    } catch (err) {
      showErr(err && err.message ? err.message : String(err));
    }
  }

  // ---- Layout
  const root = el('div', { className: 'form-page' });

  const card = el('div', { className: 'form-card' });
  card.appendChild(field('Name', nameIn, isEdit
    ? 'Renaming a library would need to retag every stock that uses it — not supported yet.'
    : 'Short, no slashes.'));
  card.appendChild(field('Color', paletteWrap, 'Used for the filter chip and the pill in the stock table.'));
  card.appendChild(field('Stocks in this library', stocksWrap, 'Pick which stocks this library includes. You can also tag libraries on the stock form.'));
  card.appendChild(errEl);

  const foot = el('div', { className: 'form-foot' });
  if (isEdit && typeof onDelete === 'function') {
    foot.appendChild(el('button', {
      type: 'button', className: 'btn-danger',
      text: 'Delete library',
      onclick: async () => {
        if (!confirm(`Delete library "${initial.name}"? Stocks tagged with it keep their other libraries.`)) return;
        try { await onDelete(initial.name); }
        catch (err) { showErr(err && err.message ? err.message : String(err)); }
      },
    }));
    foot.appendChild(el('div', { className: 'form-foot-spacer' }));
  }
  foot.appendChild(el('button', { type: 'button', className: 'btn-secondary', text: 'Cancel', onclick: () => onCancel && onCancel() }));
  foot.appendChild(el('button', { type: 'button', className: 'btn-primary', text: isEdit ? 'Save changes' : 'Create library', onclick: submit }));
  card.appendChild(foot);

  card.addEventListener('keydown', (ev) => {
    // Enter from the stocks search should NOT submit — it would be
    // jarring while the user is still ticking boxes.
    if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && ev.target.type !== 'checkbox' && ev.target !== stocksSearchIn) {
      ev.preventDefault();
      submit();
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      onCancel && onCancel();
    }
  });

  root.appendChild(card);
  mount.appendChild(root);
  setTimeout(() => (isEdit ? paletteWrap.querySelector('button')?.focus() : nameIn.focus()), 0);
}
