// CW16: UI builders.
//
// DOM construction never flows user-supplied text through innerHTML.
// textContent and .value property assignment are both XSS-safe; only
// static boilerplate (class names, headings) is ever interpolated.
//
// Public exports kept (callers + tests import):
//   buildPieceRow, addPieceRow,
//   parseNumber, markProblems,
//   readPiecesFromTable, checkPiecesTable,
//   readConstraints, setConstraints, checkSettings,
//   renderResults, renderResultCard, parsePastedPieces

import { renderBoardStrips } from './diagram.js';
import { isFreeStock, findNumberProblems, PIECE_NUMBERS, CONSTRAINT_NUMBERS, DEFAULT_CONSTRAINTS } from './models.js';
import { fmtMoney, planCost, shoppingLines } from './cost.js';

function td(doc, child, className) {
  const el = doc.createElement('td');
  if (className) el.setAttribute('class', className);
  if (child) el.appendChild(child);
  return el;
}

function input(doc, { type, className, value, placeholder, checked, title }) {
  const el = doc.createElement('input');
  el.setAttribute('type', type);
  el.setAttribute('class', className);
  if (placeholder != null) el.setAttribute('placeholder', placeholder);
  if (title != null) el.setAttribute('title', title);
  if (type === 'checkbox') el.checked = !!checked;
  else el.value = value == null ? '' : String(value);
  return el;
}

// A text input, because type="number" silently drops what it cannot read:
// "3 1/2" would arrive here as 312.
// No inputmode="decimal": in some regions that keypad has no period.
function numberInput(doc, className, value) {
  return input(doc, { type: 'text', className, value });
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
  tr.appendChild(td(doc, numberInput(doc, 'piece-length', piece.length), 'col-num'));
  tr.appendChild(td(doc, numberInput(doc, 'piece-width', piece.width), 'col-num'));
  tr.appendChild(td(doc, numberInput(doc, 'piece-thickness', piece.thickness), 'col-num'));
  const qty = numberInput(doc, 'piece-qty', piece.quantity ?? 1);
  qty.setAttribute('inputmode', 'numeric');
  tr.appendChild(td(doc, qty,  'col-qty'));
  // Grain cell: a single checkbox. The GRAIN column header already
  // names it; an extra inline 'long' label sat next to the red × from
  // the remove column and read as "loXg" when the two cells butted up.
  const grainTd = doc.createElement('td');
  grainTd.className = 'col-grain';
  const grainCb = input(doc, {
    type: 'checkbox',
    className: 'piece-grain',
    checked: piece.grainSensitive,
    title: 'Grain-sensitive (lock L as the along-grain side)',
  });
  grainTd.appendChild(grainCb);
  // Hidden canGlueWidth is still read by the optimizer path; default true.
  const glueCb = input(doc, { type: 'checkbox', className: 'piece-glue', checked: piece.canGlueWidth ?? true });
  glueCb.setAttribute('hidden', '');
  glueCb.style.display = 'none';
  grainTd.appendChild(glueCb);
  tr.appendChild(grainTd);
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

// Plain decimal text becomes a number. Anything else comes back as typed, so
// the checks can refuse it by name instead of reading part of it.
export function parseNumber(text) {
  const t = text.trim();
  const n = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? Number(t) : NaN;
  return Number.isFinite(n) ? n : t;
}

// Mark the inputs whose field has a problem and clear the rest.
export function markProblems(inputs, problems) {
  for (const [field, el] of Object.entries(inputs)) {
    if (problems[field]) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  }
}

function pieceInputs(tr) {
  return {
    length: tr.querySelector('.piece-length'),
    width: tr.querySelector('.piece-width'),
    thickness: tr.querySelector('.piece-thickness'),
    quantity: tr.querySelector('.piece-qty'),
  };
}

// Returns null for a row nothing was typed into.
function readPieceRow(tr) {
  const inputs = pieceInputs(tr);
  const piece = {
    name: tr.querySelector('.piece-name').value.trim(),
    length: parseNumber(inputs.length.value),
    width: parseNumber(inputs.width.value),
    thickness: parseNumber(inputs.thickness.value),
    quantity: parseNumber(inputs.quantity.value),
    canGlueWidth: tr.querySelector('.piece-glue').checked,
    grainSensitive: tr.querySelector('.piece-grain').checked,
  };
  const untouched = [piece.name, piece.length, piece.width, piece.thickness].every(v => v === '')
    && (piece.quantity === 1 || piece.quantity === '');
  return untouched ? null : piece;
}

// Bad values come back as typed; checkPiecesTable is what refuses them.
export function readPiecesFromTable(tbody) {
  return [...tbody.querySelectorAll('tr')].map(readPieceRow).filter(Boolean);
}

// Marks every bad field and returns one message for each.
export function checkPiecesTable(tbody) {
  return [...tbody.querySelectorAll('tr')].flatMap((tr, i) => {
    const piece = readPieceRow(tr);
    const problems = piece ? findNumberProblems(piece, PIECE_NUMBERS) : {};
    markProblems(pieceInputs(tr), problems);
    const label = `Piece ${i + 1}${piece && piece.name ? ` (${piece.name})` : ''}`;
    return Object.values(problems).map(p => `${label}: ${p}`);
  });
}

const SETTING_IDS = {
  kerfWidth: 'kerf-width',
  cutMargin: 'cut-margin',
  minGlueStripWidth: 'min-glue-strip',
  maxGlueJoints: 'max-glue-joints',
};

function settingInputs() {
  return Object.fromEntries(Object.entries(SETTING_IDS).map(([field, id]) => [field, document.getElementById(id)]));
}

// A blank setting uses its default.
export function readConstraints() {
  return Object.fromEntries(Object.entries(settingInputs()).map(([field, el]) => {
    const value = parseNumber(el.value);
    return [field, value === '' ? DEFAULT_CONSTRAINTS[field] : value];
  }));
}

export function setConstraints(c) {
  for (const [field, el] of Object.entries(settingInputs())) {
    el.value = c[field] ?? '';
    el.removeAttribute('aria-invalid');
  }
}

export function checkSettings() {
  const problems = findNumberProblems(readConstraints(), CONSTRAINT_NUMBERS);
  markProblems(settingInputs(), problems);
  return Object.values(problems).map(p => `Shop settings: ${p}`);
}

function pieceLabel(p) {
  return p.name || `${p.length}"\u00d7${p.width}"`;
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
  cost.textContent = fmtMoney(planCost(result));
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
  amount.textContent = fmtMoney(planCost(current));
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
    btn.textContent = `${letters[i] || `#${i + 1}`} · ${fmtMoney(planCost(r))}`;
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
  for (const p of shoppingLines(current)) {
    const row = document.createElement('div');
    const isFree = isFreeStock(p.stock);
    row.className = 'shopping-list-row' + (isFree ? ' own' : '');
    const name = document.createElement('span');
    const { length, width, thickness } = p.stock;
    name.textContent = `${p.quantity}× ${p.stock.name || 'stock'} · ${length}" × ${width}" × ${thickness}"${isFree ? ' ★' : ''}`;
    row.appendChild(name);
    const price = document.createElement('span');
    price.className = 'amount num';
    price.textContent = fmtMoney(p.cost);
    row.appendChild(price);
    shop.appendChild(row);
  }
  const total = document.createElement('div');
  total.className = 'shopping-list-total';
  const totLabel = document.createElement('span');
  totLabel.textContent = 'Total';
  const totAmt = document.createElement('span');
  totAmt.className = 'amount';
  totAmt.textContent = fmtMoney(planCost(current));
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

// true/false, or the cell itself when it is neither.
function parseYesNo(cell, whenBlank) {
  const t = (cell ?? '').trim().toLowerCase();
  if (t === '') return whenBlank;
  if (['true', 'yes', '1'].includes(t)) return true;
  if (['false', 'no', '0'].includes(t)) return false;
  return cell;
}

// Values stay as pasted: numbers go into the table, where they are checked
// like typed ones, and checkPastedYesNo refuses unclear yes/no cells. Only
// the empty lines are left out.
export function parsePastedPieces(text) {
  return text.split(/\r?\n/).flatMap((row, i) => {
    if (row.trim() === '') return [];
    const cols = row.split('\t');
    return {
      line: i + 1, // where it is in the pasted text, for messages
      name: cols[0],
      length: cols[1],
      width: cols[2],
      thickness: cols[3],
      quantity: cols[4] ?? 1,
      canGlueWidth: parseYesNo(cols[5], true),
      grainSensitive: parseYesNo(cols[6], false),
    };
  });
}

// A checkbox cannot hold an unclear value, so these must be fixed before the
// rows are added.
export function checkPastedYesNo(pieces) {
  return pieces.flatMap(p => [['can glue', p.canGlueWidth], ['grain', p.grainSensitive]]
    .filter(([, value]) => typeof value !== 'boolean')
    .map(([label, value]) => `Line ${p.line}${p.name ? ` (${p.name})` : ''}: ${label} "${value}" is not yes or no`));
}
