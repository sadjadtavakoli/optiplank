// CW16: UI builders.
//
// DOM construction never flows user-supplied text through innerHTML.
// textContent and .value property assignment are both XSS-safe; only
// static boilerplate (class names, headings) is ever interpolated.
//
// Public exports kept (callers + tests import):
//   buildPieceRow, buildStockRow,
//   addPieceRow, addStockRow,
//   readPiecesFromTable, readStockFromTable,
//   readConstraints, setConstraints,
//   renderResults, renderResultCard, parsePastedPieces

import { renderBoardStrips } from './diagram.js';
import { isFreeStock } from './models.js';

function td(doc, child, className) {
  const el = doc.createElement('td');
  if (className) el.setAttribute('class', className);
  if (child) el.appendChild(child);
  return el;
}

function input(doc, { type, className, value, step, min, placeholder, checked, title }) {
  const el = doc.createElement('input');
  el.setAttribute('type', type);
  el.setAttribute('class', className);
  if (step != null) el.setAttribute('step', String(step));
  if (min != null) el.setAttribute('min', String(min));
  if (placeholder != null) el.setAttribute('placeholder', placeholder);
  if (title != null) el.setAttribute('title', title);
  if (type === 'checkbox') el.checked = !!checked;
  else el.value = value == null ? '' : String(value);
  return el;
}

function removeButton(doc) {
  const btn = doc.createElement('button');
  btn.setAttribute('class', 'btn-remove');
  btn.setAttribute('title', 'Remove');
  btn.setAttribute('type', 'button');
  btn.textContent = '\u00d7';
  return btn;
}

// Pure constructor so tests can hand in a mock document.
export function buildPieceRow(doc, piece = {}) {
  const tr = doc.createElement('tr');
  tr.appendChild(td(doc, input(doc, { type: 'text',   className: 'piece-name',      value: piece.name, placeholder: 'Name' }),        'col-name'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'piece-length',    value: piece.length,    step: 0.125, min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'piece-width',     value: piece.width,     step: 0.125, min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'piece-thickness', value: piece.thickness, step: 0.125, min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'piece-qty',       value: piece.quantity ?? 1, step: 1, min: 1 }),  'col-qty'));
  // Grain cell: two checkboxes with inline labels. The glue checkbox is
  // kept so readPiecesFromTable can still find it, but it rides along in
  // the grain cell so the inline table stays compact.
  const grainTd = doc.createElement('td');
  const grainLabel = doc.createElement('label');
  grainLabel.setAttribute('class', 'grain-cell');
  grainLabel.style.display = 'flex';
  grainLabel.style.gap = '4px';
  grainLabel.style.alignItems = 'center';
  const grainCb = input(doc, { type: 'checkbox', className: 'piece-grain', checked: piece.grainSensitive, title: 'Grain-sensitive' });
  const grainText = doc.createElement('span');
  grainText.textContent = 'long';
  grainText.style.fontSize = '11px';
  grainText.style.color = piece.grainSensitive ? '#B5651D' : '#6B6358';
  grainLabel.appendChild(grainCb);
  grainLabel.appendChild(grainText);
  grainCb.addEventListener('change', () => {
    grainText.style.color = grainCb.checked ? '#B5651D' : '#6B6358';
  });
  grainTd.appendChild(grainLabel);
  // Hidden canGlueWidth is still read by the optimizer path; default true.
  const glueCb = input(doc, { type: 'checkbox', className: 'piece-glue', checked: piece.canGlueWidth ?? true });
  glueCb.setAttribute('hidden', '');
  glueCb.style.display = 'none';
  grainTd.appendChild(glueCb);
  tr.appendChild(grainTd);
  tr.appendChild(td(doc, removeButton(doc), 'col-remove'));
  return tr;
}

export function buildStockRow(doc, stock = {}) {
  const tr = doc.createElement('tr');
  tr.appendChild(td(doc, input(doc, { type: 'text', className: 'stock-name', value: stock.name, placeholder: 'Stock name' }), 'col-name'));

  const typeTd = doc.createElement('td');
  const sel = doc.createElement('select');
  sel.setAttribute('class', 'stock-type');
  for (const [v, label] of [['dimensional', 'Dim'], ['hardwood', 'HW'], ['sheet', 'Sheet']]) {
    const opt = doc.createElement('option');
    opt.setAttribute('value', v);
    opt.textContent = label;
    sel.appendChild(opt);
  }
  sel.value = stock.type || 'dimensional';
  typeTd.appendChild(sel);
  tr.appendChild(typeTd);

  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'stock-length',    value: stock.length,    step: 0.125, min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'stock-width',     value: stock.width,     step: 0.125, min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'stock-thickness', value: stock.thickness, step: 0.125, min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'stock-price',     value: stock.price,     step: 0.01,  min: 0 }), 'col-num'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'stock-qty',       value: stock.quantity ?? '', step: 1, min: 1, placeholder: '\u221e' }), 'col-qty'));
  tr.appendChild(td(doc, input(doc, { type: 'number', className: 'stock-onhand',    value: stock.onHand ?? 0,    step: 1, min: 0, placeholder: '0' }),       'col-qty'));
  tr.appendChild(td(doc, removeButton(doc), 'col-remove'));
  return tr;
}

export function addPieceRow(tbody, piece = {}) {
  const tr = buildPieceRow(document, piece);
  tr.querySelector('.btn-remove').addEventListener('click', () => {
    tr.remove();
    tbody.dispatchEvent(new Event('pieces-changed', { bubbles: true }));
  });
  tbody.appendChild(tr);
  tbody.dispatchEvent(new Event('pieces-changed', { bubbles: true }));
}

export function addStockRow(tbody, stock = {}) {
  const tr = buildStockRow(document, stock);
  tr.querySelector('.btn-remove').addEventListener('click', () => tr.remove());
  tbody.appendChild(tr);
}

export function readPiecesFromTable(tbody) {
  const pieces = [];
  for (const tr of tbody.querySelectorAll('tr')) {
    const length = parseFloat(tr.querySelector('.piece-length').value);
    const width = parseFloat(tr.querySelector('.piece-width').value);
    const thickness = parseFloat(tr.querySelector('.piece-thickness').value);
    if (isNaN(length) || isNaN(width) || isNaN(thickness)) continue;
    const glueEl = tr.querySelector('.piece-glue');
    pieces.push({
      name: tr.querySelector('.piece-name').value.trim(),
      length,
      width,
      thickness,
      quantity: parseInt(tr.querySelector('.piece-qty').value) || 1,
      canGlueWidth: glueEl ? glueEl.checked : true,
      grainSensitive: tr.querySelector('.piece-grain').checked,
    });
  }
  return pieces;
}

export function readStockFromTable(tbody) {
  const items = [];
  for (const tr of tbody.querySelectorAll('tr')) {
    const length = parseFloat(tr.querySelector('.stock-length').value);
    const width = parseFloat(tr.querySelector('.stock-width').value);
    const thickness = parseFloat(tr.querySelector('.stock-thickness').value);
    const price = parseFloat(tr.querySelector('.stock-price').value);
    if (isNaN(length) || isNaN(width) || isNaN(thickness) || isNaN(price)) continue;
    const qtyVal = tr.querySelector('.stock-qty').value;
    const onHandEl = tr.querySelector('.stock-onhand');
    const onHandVal = onHandEl ? onHandEl.value : '';
    items.push({
      name: tr.querySelector('.stock-name').value.trim(),
      type: tr.querySelector('.stock-type').value,
      length,
      width,
      thickness,
      price,
      quantity: qtyVal ? parseInt(qtyVal) : null,
      onHand: onHandVal ? parseInt(onHandVal) || 0 : 0,
    });
  }
  return items;
}

export function readConstraints() {
  const kerf = parseFloat(document.getElementById('kerf-width').value);
  const minGlue = parseFloat(document.getElementById('min-glue-strip').value);
  const maxJoints = parseInt(document.getElementById('max-glue-joints').value);
  const overage = parseFloat(document.getElementById('overage-margin').value);
  return {
    kerfWidth: isNaN(kerf) ? 0.125 : kerf,
    minGlueStripWidth: isNaN(minGlue) ? 2 : minGlue,
    maxGlueJoints: isNaN(maxJoints) ? 4 : maxJoints,
    overageMargin: isNaN(overage) ? 0.5 : overage,
  };
}

export function setConstraints(c) {
  document.getElementById('kerf-width').value = c.kerfWidth;
  document.getElementById('min-glue-strip').value = c.minGlueStripWidth;
  document.getElementById('max-glue-joints').value = c.maxGlueJoints;
  document.getElementById('overage-margin').value = c.overageMargin;
}

function pieceLabel(p) {
  return p.name || `${p.length}"\u00d7${p.width}"`;
}

function fmtMoney(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '$0.00';
  return `$${n.toFixed(2)}`;
}

// renderResultCard is used by XSS tests + as a legacy fallback. It produces
// a card-like node for a single result; renderResults no longer uses it
// but it stays exported.
export function renderResultCard(doc, result, index) {
  const card = doc.createElement('div');
  card.setAttribute('class', 'result-card' + (index === 0 ? ' best' : ''));

  const header = doc.createElement('div');
  header.setAttribute('class', 'result-header');
  const left = doc.createElement('div');
  const cost = doc.createElement('span');
  cost.setAttribute('class', 'result-cost');
  cost.textContent = fmtMoney(result.totalCost);
  const meta = doc.createElement('span');
  meta.setAttribute('class', 'result-meta');
  meta.textContent = `${result.totalCuts} cut${result.totalCuts !== 1 ? 's' : ''}`;
  left.appendChild(cost);
  left.appendChild(meta);
  const strategy = doc.createElement('div');
  strategy.setAttribute('class', 'result-meta');
  strategy.textContent = result.strategyName || '';
  header.appendChild(left);
  header.appendChild(strategy);
  card.appendChild(header);

  const purchaseTitle = doc.createElement('div');
  purchaseTitle.setAttribute('class', 'result-section-title');
  purchaseTitle.textContent = 'Purchase List';
  card.appendChild(purchaseTitle);
  const purchaseUl = doc.createElement('ul');
  purchaseUl.setAttribute('class', 'result-list');
  for (const p of result.purchases || []) {
    const li = doc.createElement('li');
    const ownedTag = p.stock.isOwned ? ' (owned)' : '';
    li.textContent = `${p.quantity}\u00d7 ${p.stock.name}${ownedTag}`;
    purchaseUl.appendChild(li);
  }
  card.appendChild(purchaseUl);

  const diagTitle = doc.createElement('div');
  diagTitle.setAttribute('class', 'result-section-title');
  diagTitle.textContent = 'Cut Diagrams';
  card.appendChild(diagTitle);
  const diagContainer = doc.createElement('div');
  diagContainer.setAttribute('class', 'diagram-container');
  card.appendChild(diagContainer);

  const assignTitle = doc.createElement('div');
  assignTitle.setAttribute('class', 'result-section-title');
  assignTitle.textContent = 'Cut Assignments';
  card.appendChild(assignTitle);
  const assignUl = doc.createElement('ul');
  assignUl.setAttribute('class', 'result-list assign-list');
  for (const a of result.assignments || []) {
    const li = doc.createElement('li');
    const parts = [pieceLabel(a.neededPiece), ' \u2190 ', a.sourceStock.name];
    if (a.glueUp) parts.push(` (glue-up: ${a.glueUp.stripCount} strips)`);
    if (a.rotated) parts.push(' (rotated)');
    li.textContent = parts.join('');
    assignUl.appendChild(li);
  }
  card.appendChild(assignUl);

  if (result.unassigned && result.unassigned.length > 0) {
    const warn = doc.createElement('div');
    warn.setAttribute('class', 'unassigned-warning');
    const names = result.unassigned.map(pieceLabel).join(', ');
    warn.textContent = `Could not fit: ${names}`;
    card.appendChild(warn);
  }

  return card;
}

// CW16: renderResults now writes into the A v2 results pane (cost hero,
// solution tabs, board strips, shopping list). Callers pass a container,
// but we read specific mount points off document for the rich layout. If
// those mounts aren't there (tests), we fall back to the legacy cards.
export function renderResults(container, results, { activeIndex = 0, onPickSolution, activeLibraries } = {}) {
  const hero  = document.getElementById('cost-hero');
  const tabs  = document.getElementById('solution-tabs');
  const diag  = document.getElementById('board-diagrams');
  const shop  = document.getElementById('shopping-list');
  const empty = document.getElementById('empty-results');
  const sect  = document.getElementById('results-section');
  const hasA2 = hero && tabs && diag && shop;

  if (!hasA2) {
    // Legacy fallback (test harnesses & older paths). Wire board strips
    // into each card's .diagram-container so a non-A2 caller still gets
    // the visual that pre-CW16 code produced.
    while (container.firstChild) container.removeChild(container.firstChild);
    results.forEach((result, i) => {
      const card = renderResultCard(document, result, i);
      container.appendChild(card);
      if (result.boards && result.boards.length) {
        const diagEl = card.querySelector && card.querySelector('.diagram-container');
        if (diagEl) renderBoardStrips(diagEl, result.boards, activeLibraries);
      }
    });
    return;
  }

  // Clear the old legacy container too.
  while (container.firstChild) container.removeChild(container.firstChild);

  if (!results || results.length === 0) {
    if (sect) sect.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }
  if (sect) sect.hidden = false;
  if (empty) empty.hidden = true;

  const idx = Math.min(Math.max(0, activeIndex | 0), results.length - 1);
  const current = results[idx];

  // Count own-free boards for the hero meta line.
  const ownFree = (current.boards || []).filter(b => isFreeStock(b.stock)).length;
  const totalBoards = (current.boards || []).length;
  const totalCuts = current.totalCuts || 0;
  const glueUps = (current.assignments || []).filter(a => a.glueUp).length;

  // Hero
  while (hero.firstChild) hero.removeChild(hero.firstChild);
  const heroLeft = document.createElement('div');
  heroLeft.className = 'cost-hero-left';
  const label = document.createElement('div');
  label.className = 'label';
  // Echo the same letter the solution tabs use so hero and tab labels
  // reference the same identifier. The first option is still marked
  // as 'cheapest'; previously the hero jumped from 'Cheapest' to
  // 'Option B' with no 'Option A', suggesting the UI was broken.
  const letter = String.fromCharCode(65 + idx);
  label.textContent = idx === 0 ? `Option ${letter} · cheapest` : `Option ${letter}`;
  heroLeft.appendChild(label);
  const costRow = document.createElement('div');
  costRow.className = 'cost-hero-cost';
  const amount = document.createElement('div');
  amount.className = 'cost-hero-amount num';
  amount.textContent = fmtMoney(current.totalCost);
  const meta = document.createElement('div');
  meta.className = 'cost-hero-meta';
  const bits = [`${totalBoards} board${totalBoards !== 1 ? 's' : ''}`, `${totalCuts} cut${totalCuts !== 1 ? 's' : ''}`];
  if (glueUps > 0) bits.push(`${glueUps} glue-up`);
  if (ownFree > 0) bits.push(`${ownFree} board${ownFree !== 1 ? 's' : ''} ★ free`);
  meta.textContent = bits.join(' · ');
  costRow.appendChild(amount);
  costRow.appendChild(meta);
  heroLeft.appendChild(costRow);
  hero.appendChild(heroLeft);

  // Tabs
  while (tabs.firstChild) tabs.removeChild(tabs.firstChild);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  results.forEach((r, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'solution-tab num';
    btn.setAttribute('data-solution-index', String(i));
    if (i === idx) btn.setAttribute('data-active', 'true');
    btn.textContent = `${letters[i] || `#${i + 1}`} · ${fmtMoney(r.totalCost)}`;
    btn.addEventListener('click', () => onPickSolution && onPickSolution(i));
    tabs.appendChild(btn);
  });
  tabs.hidden = results.length <= 1;

  // Board diagrams
  while (diag.firstChild) diag.removeChild(diag.firstChild);
  renderBoardStrips(diag, current.boards || [], activeLibraries);

  // Shopping list
  while (shop.firstChild) shop.removeChild(shop.firstChild);
  const title = document.createElement('div');
  title.className = 'shopping-list-title';
  title.textContent = 'Shopping list';
  shop.appendChild(title);
  // Build the itemized rows. Prefer the optimizer's `purchases`
  // aggregate; fall back to tallying `boards` per unique stock when
  // an older strategy returns only boards, so the pane always has an
  // itemization instead of showing nothing but a bare 'Rounding
  // adjustment' line equal to the hero cost.
  let purchases = Array.isArray(current.purchases) ? current.purchases : null;
  if ((!purchases || purchases.length === 0) && Array.isArray(current.boards) && current.boards.length > 0) {
    const bucket = new Map();
    for (const b of current.boards) {
      const stock = b && b.stock;
      if (!stock) continue;
      // Include own/bought in the dedupe key: expandStocksWithOnHand
      // mints owned variants that share stock.id with the bought
      // variant, so a key based on id alone would collapse 1 free
      // board + 2 bought boards into a single bucket; the first-seen
      // isOwned flag then paints every line as free or every line as
      // paid. Keep them in separate rows so the itemization matches
      // the hero cost.
      const ownFlag = isFreeStock(stock) ? 'own' : 'buy';
      const idPart = stock.id || stock.name || JSON.stringify([stock.name, stock.length, stock.width, stock.thickness, stock.price]);
      const key = `${idPart}::${ownFlag}`;
      const prev = bucket.get(key);
      if (prev) prev.quantity += 1;
      else bucket.set(key, { stock, quantity: 1 });
    }
    purchases = [...bucket.values()];
  }
  let subtotal = 0;
  for (const p of (purchases || [])) {
    const row = document.createElement('div');
    const isFree = isFreeStock(p.stock);
    row.className = 'shopping-list-row' + (isFree ? ' own' : '');
    const name = document.createElement('span');
    name.textContent = `${p.quantity}× ${p.stock.name || 'stock'}${isFree ? ' ★' : ''}`;
    row.appendChild(name);
    const price = document.createElement('span');
    price.className = 'amount num';
    const lineCost = isFree ? 0 : (p.stock.price || 0) * p.quantity;
    subtotal += lineCost;
    price.textContent = fmtMoney(lineCost);
    row.appendChild(price);
    shop.appendChild(row);
  }
  // The optimizer's board price may round differently from (stock.price
  // x count) — show the signed delta as a neutral "Rounding adjustment"
  // line so the shopping-list rows always reconcile to the Total. We
  // used to clamp this at zero, which hid the (rare) case where
  // Σ line-costs exceeds the hero cost: the user would then see rows
  // summing higher than Total with no explanation.
  const overage = +(current.totalCost - subtotal).toFixed(2);
  if (overage !== 0) {
    const row = document.createElement('div');
    row.className = 'shopping-list-overage';
    const name = document.createElement('span');
    name.textContent = 'Rounding adjustment';
    const amt  = document.createElement('span');
    amt.className = 'amount num';
    amt.textContent = (overage < 0 ? '\u2212' : '') + fmtMoney(Math.abs(overage));
    row.appendChild(name);
    row.appendChild(amt);
    shop.appendChild(row);
  }
  const total = document.createElement('div');
  total.className = 'shopping-list-total';
  const totLabel = document.createElement('span');
  totLabel.textContent = 'Total';
  const totAmt = document.createElement('span');
  totAmt.className = 'amount';
  totAmt.textContent = fmtMoney(current.totalCost);
  total.appendChild(totLabel);
  total.appendChild(totAmt);
  shop.appendChild(total);

  if (current.unassigned && current.unassigned.length > 0) {
    const warn = document.createElement('div');
    warn.className = 'unassigned-warning';
    const names = current.unassigned.map(pieceLabel).join(', ');
    warn.textContent = `Could not fit: ${names}`;
    shop.appendChild(warn);
  }

  const printBtn = document.createElement('button');
  printBtn.type = 'button';
  printBtn.className = 'btn-print';
  printBtn.textContent = 'Print cut sheet';
  printBtn.addEventListener('click', () => window.print());
  shop.appendChild(printBtn);
}

export function parsePastedPieces(text) {
  const rows = text.trim().split('\n');
  return rows.map(row => {
    const cols = row.split('\t');
    return {
      name: cols[0] || '',
      length: parseFloat(cols[1]) || 0,
      width: parseFloat(cols[2]) || 0,
      thickness: parseFloat(cols[3]) || 0,
      quantity: parseInt(cols[4]) || 1,
      canGlueWidth: cols[5] !== 'false' && cols[5] !== 'no' && cols[5] !== '0',
      grainSensitive: cols[6] === 'true' || cols[6] === 'yes' || cols[6] === '1',
    };
  }).filter(p => p.length > 0 && p.width > 0 && p.thickness > 0);
}
