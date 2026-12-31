// CW16: New / Edit Stock — full-page form view.
//
// Rendered into #stock-form-mount by app.js. Replaces the earlier
// prompt() cascade. One form card with real fields, validation on
// submit, a library picker, and a Delete affordance when editing.
// Save/Cancel at the bottom. Keyboard: Enter submits, Esc cancels.

import { createStock } from './models.js';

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

export function renderStockForm(mount, {
  stock, knownLibraries, onSave, onDelete, onCancel,
}) {
  if (!mount) return;
  mount.innerHTML = '';

  const isEdit = !!(stock && stock.id);
  const initial = stock || {};
  const libs = Array.isArray(initial.libraries) ? initial.libraries.slice() : [];

  // Inputs.
  const nameIn = el('input', {
    type: 'text', className: 'form-input',
    value: initial.name || '',
    placeholder: 'e.g. 1x4 Poplar 72"', autocomplete: 'off',
  });
  const typeSel = el('select', { className: 'form-input' });
  for (const [v, l] of [['dimensional', 'Dimensional lumber'], ['hardwood', 'Hardwood'], ['sheet', 'Sheet goods']]) {
    typeSel.appendChild(el('option', { value: v, text: l }));
  }
  typeSel.value = initial.type || 'dimensional';
  const lengthIn = el('input', { type: 'number', className: 'form-input', step: '0.125', min: '0', value: String(initial.length ?? 96) });
  const widthIn  = el('input', { type: 'number', className: 'form-input', step: '0.125', min: '0', value: String(initial.width ?? 3.5) });
  const thickIn  = el('input', { type: 'number', className: 'form-input', step: '0.125', min: '0', value: String(initial.thickness ?? 0.75) });
  const priceIn  = el('input', { type: 'number', className: 'form-input', step: '0.01',  min: '0', value: String(initial.price ?? 0) });
  const onHandIn = el('input', { type: 'number', className: 'form-input', step: '1', min: '0', value: String(initial.onHand ?? 0) });

  // Library picker — one chip per known library; clicking toggles.
  const libWrap = el('div', { className: 'form-lib-picker' });
  function renderLibs() {
    libWrap.innerHTML = '';
    if (!knownLibraries || knownLibraries.length === 0) {
      libWrap.appendChild(el('div', { className: 'form-hint', text: 'No libraries yet. Create one from My Stock to tag this.' }));
      return;
    }
    for (const lib of knownLibraries) {
      const on = libs.includes(lib.name);
      const chip = el('button', { type: 'button', className: 'form-lib-chip' + (on ? ' form-lib-chip-on' : '') });
      const dot = el('span', { className: 'form-lib-chip-dot' });
      dot.style.background = lib.color || '#B5651D';
      chip.appendChild(dot);
      chip.appendChild(el('span', { text: lib.name }));
      chip.addEventListener('click', () => {
        const i = libs.indexOf(lib.name);
        if (i === -1) libs.push(lib.name);
        else libs.splice(i, 1);
        renderLibs();
      });
      libWrap.appendChild(chip);
    }
  }
  renderLibs();

  const errEl = el('div', { className: 'form-error', hidden: true });
  function showErr(msg) { errEl.textContent = msg; errEl.hidden = false; }

  async function submit() {
    errEl.hidden = true;
    const name = nameIn.value.trim();
    const length = parseFloat(lengthIn.value);
    const width = parseFloat(widthIn.value);
    const thickness = parseFloat(thickIn.value);
    const price = parseFloat(priceIn.value);
    const onHand = parseFloat(onHandIn.value);
    if (!name) return showErr('Name is required.');
    if ([length, width, thickness, price].some(v => Number.isNaN(v) || v < 0)) {
      return showErr('Length, width, thickness and price must be non-negative numbers.');
    }
    if (!Number.isInteger(onHand) || onHand < 0) {
      return showErr('On-hand must be a non-negative whole number (no decimals).');
    }
    try {
      const built = createStock({
        id: initial.id || `stock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name,
        type: typeSel.value,
        length, width, thickness, price,
        quantity: initial.quantity ?? null,
        onHand,
        libraries: libs.slice(),
      });
      await onSave(built);
    } catch (err) {
      showErr(err && err.message ? err.message : String(err));
    }
  }

  // ---- layout
  const root = el('div', { className: 'form-page' });
  const headRow = el('div', { className: 'form-page-head' });
  headRow.appendChild(el('h1', { className: 'form-page-title', text: isEdit ? 'Edit stock' : 'Add stock' }));
  const headHint = el('div', { className: 'form-page-hint', text: isEdit ? initial.name || '' : 'One new row in your global stock list.' });
  headRow.appendChild(headHint);
  root.appendChild(headRow);

  const card = el('div', { className: 'form-card' });

  card.appendChild(field('Name', nameIn, 'What you call this stock in the picker.'));

  const dims = el('div', { className: 'form-grid-4' }, [
    field('Type', typeSel),
    field('Length (in)', lengthIn),
    field('Width (in)', widthIn),
    field('Thickness (in)', thickIn),
  ]);
  card.appendChild(dims);

  const money = el('div', { className: 'form-grid-2' }, [
    field('Price ($)', priceIn, 'Per board. Leave 0 for scrap you already own.'),
    field('On-hand (own)', onHandIn, 'Boards you already have. Whole number.'),
  ]);
  card.appendChild(money);

  card.appendChild(field('Libraries', libWrap, 'Tag this stock so library filters include it.'));
  card.appendChild(errEl);

  // Footer actions.
  const foot = el('div', { className: 'form-foot' });
  if (isEdit && typeof onDelete === 'function') {
    const delBtn = el('button', {
      type: 'button', className: 'btn-danger',
      text: 'Delete',
      onclick: async () => {
        if (!confirm(`Delete "${initial.name}" from your stock?`)) return;
        try { await onDelete(initial.id); }
        catch (err) { showErr(err && err.message ? err.message : String(err)); }
      },
    });
    foot.appendChild(delBtn);
    foot.appendChild(el('div', { className: 'form-foot-spacer' }));
  }
  foot.appendChild(el('button', { type: 'button', className: 'btn-secondary', text: 'Cancel', onclick: () => onCancel && onCancel() }));
  foot.appendChild(el('button', { type: 'button', className: 'btn-primary', text: isEdit ? 'Save changes' : 'Add stock', onclick: submit }));
  card.appendChild(foot);

  // Keyboard: Enter from any text/number input submits; Escape cancels.
  card.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && ev.target.type !== 'checkbox') {
      ev.preventDefault();
      submit();
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      onCancel && onCancel();
    }
  });

  root.appendChild(card);
  mount.appendChild(root);

  // Autofocus name on open.
  setTimeout(() => nameIn.focus(), 0);
}
