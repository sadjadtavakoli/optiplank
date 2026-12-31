// CW16: New / Edit Library — full-page form view.
//
// Rendered into #library-form-mount by app.js. Name + color picker;
// on edit the name field is locked (renaming would need to retag
// every stock that references the old name — a bigger change).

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
  library, onSave, onDelete, onCancel,
}) {
  if (!mount) return;
  mount.innerHTML = '';

  const isEdit = !!(library && library.name);
  const initial = library || {};
  let color = initial.color || PALETTE[0];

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

  const errEl = el('div', { className: 'form-error', hidden: true });
  function showErr(msg) { errEl.textContent = msg; errEl.hidden = false; }

  async function submit() {
    errEl.hidden = true;
    const name = nameIn.value.trim();
    if (!name) return showErr('Name is required.');
    try {
      const lib = createLibrary({ name, color });
      await onSave(lib);
    } catch (err) {
      showErr(err && err.message ? err.message : String(err));
    }
  }

  const root = el('div', { className: 'form-page' });
  const headRow = el('div', { className: 'form-page-head' });
  headRow.appendChild(el('h1', { className: 'form-page-title', text: isEdit ? 'Edit library' : 'New library' }));
  headRow.appendChild(el('div', {
    className: 'form-page-hint',
    text: isEdit ? initial.name : 'A library is a named filter. Tag stocks with it to pull them together on the workbench.',
  }));
  root.appendChild(headRow);

  const card = el('div', { className: 'form-card' });
  card.appendChild(field('Name', nameIn, isEdit
    ? 'Renaming a library would need to retag every stock that uses it — not supported yet.'
    : 'Short, no slashes.'));
  card.appendChild(field('Color', paletteWrap, 'Used for the filter chip and the pill in the stock table.'));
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
    if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') {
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
