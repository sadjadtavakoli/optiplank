// CW15: renderers for the My Stock panel and the History panel.
//
// Both are pure doc → DOM functions over the view-models from CW13/CW14.
// Tests exercise the DOM shape and the handler wiring only; the visual
// layout is in CSS and not covered here.
import assert from 'node:assert/strict';
import { buildMyStockView } from '../js/stock-view.js';
import { renderMyStockPanel } from '../js/stock-panel.js';
import { renderHistoryPanel } from '../js/history-panel.js';
import { createCalcEntry } from '../js/history.js';

// Shared mock DOM — matches test-switcher.js's shape.
function mkDoc() {
  let nextId = 1;
  function el(tag) {
    const self = {
      _tag: tag.toLowerCase(),
      _id: nextId++,
      _attrs: {},
      _children: [],
      _listeners: {},
      style: {},
      className: '',
      _text: '',
      get textContent() { return this._text || this._children.map(c => c.textContent || '').join(''); },
      set textContent(v) { this._text = String(v); this._children = []; },
      get innerHTML() { return ''; },
      set innerHTML(_) { this._children = []; },
      setAttribute(k, v) { self._attrs[k] = String(v); },
      getAttribute(k) { return self._attrs[k] ?? null; },
      removeAttribute(k) { delete self._attrs[k]; },
      appendChild(c) { self._children.push(c); c.parent = self; return c; },
      removeChild(c) { self._children = self._children.filter(x => x !== c); return c; },
      addEventListener(ev, fn) { (self._listeners[ev] = self._listeners[ev] || []).push(fn); },
      dispatch(ev, payload) { for (const fn of self._listeners[ev] || []) fn(payload); },
      querySelector(sel) { return findAll(self).find(n => matches(n, sel)) ?? null; },
      querySelectorAll(sel) { return findAll(self).filter(n => matches(n, sel)); },
      focus() { self.focused = true; },
    };
    return self;
  }
  function findAll(root) {
    const out = [];
    (function walk(n) { out.push(n); for (const c of n._children || []) walk(c); })(root);
    return out;
  }
  function matches(n, sel) {
    if (sel.startsWith('.')) return (n.className || '').split(' ').includes(sel.slice(1));
    if (sel.startsWith('[data-')) {
      const m = sel.match(/^\[(data-[^=]+)(?:="([^"]+)")?\]$/);
      if (!m) return false;
      const got = n.getAttribute(m[1]);
      return m[2] == null ? got != null : got === m[2];
    }
    return n._tag === sel.toLowerCase();
  }
  return { createElement: tag => el(tag) };
}

// ========== My Stock panel ==========

// Renders the sidebar + the filtered stock table.
{
  const doc = mkDoc();
  const view = buildMyStockView({
    stocks: [
      { id: 'a', name: 'Pine 2x4', type: 'dimensional', length: 96, width: 3.5, thickness: 1.5, price: 6, libraries: ['HD'] },
      { id: 'b', name: 'Oak',      type: 'dimensional', length: 48, width: 4,   thickness: 1,   price: 18, libraries: ['HD', 'Scraps'] },
      { id: 'c', name: 'Birch',    type: 'sheet',       length: 48, width: 96,  thickness: 0.75, price: 55, libraries: ['Scraps'] },
    ],
    libraries: [
      { name: 'HD', color: '#aaa' },
      { name: 'Scraps', color: '#bbb' },
    ],
    selected: [],
  });
  const node = renderMyStockPanel(doc, view, { selected: [] });

  // Sidebar: one row per library + an untagged row (when nonzero).
  const libRows = node.querySelectorAll('[data-lib-row]');
  const libNames = libRows.map(r => r.getAttribute('data-lib-row'));
  assert.ok(libNames.includes('HD'));
  assert.ok(libNames.includes('Scraps'));

  // Stock table: 3 rows (all visible).
  const stockRows = node.querySelectorAll('[data-stock-row]');
  assert.equal(stockRows.length, 3);
}

// Checking a sidebar row fires onToggleLibrary with the name.
{
  const doc = mkDoc();
  const view = buildMyStockView({
    stocks: [{ id: 'a', name: 'Pine', type: 'dimensional', libraries: ['HD'] }],
    libraries: [{ name: 'HD', color: '#aaa' }],
    selected: [],
  });
  const picks = [];
  const node = renderMyStockPanel(doc, view, {
    selected: [],
    onToggleLibrary: name => picks.push(name),
  });
  const hdRow = node.querySelector('[data-lib-row="HD"]');
  hdRow.dispatch('click');
  assert.deepEqual(picks, ['HD']);
}

// When selected is non-empty, matching sidebar rows render with
// data-lib-selected=true; others don't.
{
  const doc = mkDoc();
  const view = buildMyStockView({
    stocks: [{ id: 'a', libraries: ['HD'] }, { id: 'b', libraries: ['Scraps'] }],
    libraries: [{ name: 'HD', color: '#aaa' }, { name: 'Scraps', color: '#bbb' }],
    selected: ['HD'],
  });
  const node = renderMyStockPanel(doc, view, { selected: ['HD'] });
  const hd = node.querySelector('[data-lib-row="HD"]');
  const sc = node.querySelector('[data-lib-row="Scraps"]');
  assert.equal(hd.getAttribute('data-lib-selected'), 'true');
  assert.equal(sc.getAttribute('data-lib-selected'), null);
}

// Orphan tags surface with a badge so the user can see which stocks
// reference a library that no longer exists.
{
  const doc = mkDoc();
  const view = buildMyStockView({
    stocks: [{ id: 'a', libraries: ['DeletedLib'] }],
    libraries: [],
    selected: [],
  });
  const node = renderMyStockPanel(doc, view, { selected: [] });
  const orphans = node.querySelectorAll('[data-orphan-tag]');
  assert.equal(orphans.length, 1);
  assert.equal(orphans[0].getAttribute('data-orphan-tag'), 'DeletedLib');
}

// Search box typing fires onSearch.
{
  const doc = mkDoc();
  const view = buildMyStockView({
    stocks: [{ id: 'a', libraries: [] }], libraries: [], selected: [], search: '',
  });
  const queries = [];
  const node = renderMyStockPanel(doc, view, {
    selected: [], onSearch: q => queries.push(q),
  });
  const input = node.querySelector('[data-stock-search]');
  input.value = 'pine';
  input.dispatch('input');
  assert.deepEqual(queries, ['pine']);
}

// --- CW15 review #4: the search <input> must carry its current value
//     across re-renders. Without this, each keystroke resets to '' and
//     the user cannot type more than one character.
{
  const doc = mkDoc();
  const view = buildMyStockView({
    stocks: [{ id: 'a', libraries: [] }], libraries: [], selected: [], search: 'pin',
  });
  const node = renderMyStockPanel(doc, view, { selected: [], search: 'pin' });
  const input = node.querySelector('[data-stock-search]');
  assert.equal(input.value, 'pin');
}

// ========== History panel ==========

function entry(cost, ts, strategy = 'Optimal') {
  return createCalcEntry({
    cost, strategyName: strategy, ts,
    pieces: [{ name: 'A', length: 10, width: 1, thickness: 1, quantity: 1 }],
  });
}

// Renders newest-first rows with cost + strategy.
{
  const doc = mkDoc();
  const history = [entry(48.50, 1000), entry(52.10, 900), entry(60.00, 800)];
  const node = renderHistoryPanel(doc, { history }, {});
  const rows = node.querySelectorAll('[data-history-row]');
  assert.equal(rows.length, 3);
  // Newest ts first.
  assert.equal(rows[0].getAttribute('data-history-row'), history[0].id);
  assert.equal(rows[2].getAttribute('data-history-row'), history[2].id);
}

// Diff strip: when newest is cheaper than the previous, cost delta
// shows negative; otherwise positive. First-ever row has no delta.
{
  const doc = mkDoc();
  const history = [entry(48.50, 1000), entry(52.10, 900)];
  const node = renderHistoryPanel(doc, { history }, {});
  const newest = node.querySelector('[data-history-row="' + history[0].id + '"]');
  const delta = newest.querySelector('[data-cost-delta]');
  assert.ok(delta);
  // The sign and the number are both in the text.
  assert.ok(/-/.test(delta.textContent));
  assert.ok(/3\.60|3\.6/.test(delta.textContent));
}

// Empty history renders an empty-state message, not a crash.
{
  const doc = mkDoc();
  const node = renderHistoryPanel(doc, { history: [] }, {});
  assert.ok(node.querySelector('[data-history-empty]'));
  assert.equal(node.querySelectorAll('[data-history-row]').length, 0);
}

// Clicking a row's Restore button fires onRestore with the entry.
{
  const doc = mkDoc();
  const history = [entry(48.50, 1000)];
  const restores = [];
  const node = renderHistoryPanel(doc, { history }, {
    onRestore: e => restores.push(e.id),
  });
  const btn = node.querySelector('[data-history-restore]');
  btn.dispatch('click');
  assert.deepEqual(restores, [history[0].id]);
}

// --- CW15 review #3: the oldest row must NOT show "+N lib" hints, since
//     it has no previous entry to compare against — the delta would be
//     "vs nothing", which the UI silently suggests is a change.
{
  const doc = mkDoc();
  const onlyEntry = (() => createCalcEntry({
    cost: 10, strategyName: 'x', ts: 1,
    pieces: [{ name: 'A', length: 10, width: 1, thickness: 1, quantity: 1 }],
    activeLibraries: ['HD', 'Scraps'],
  }))();
  const node = renderHistoryPanel(doc, { history: [onlyEntry] }, {});
  const row = node.querySelector('[data-history-row="' + onlyEntry.id + '"]');
  const hint = row.querySelector('.history-panel-hint');
  // Either no hint element at all, or an empty one — crucially, no "+2 lib".
  if (hint) assert.equal(hint.textContent, '', 'no hints on the first-ever entry');
}

console.log('test-panels: all passed');
