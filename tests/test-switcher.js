// CW12: top-left project switcher. buildProjectSwitcher renders the dropdown
// shell; searchProjects does the filtering. Search is case- AND
// diacritic-insensitive via Unicode normalisation — never via a word list,
// so it works for Persian, Spanish, French, Vietnamese, etc.
import assert from 'node:assert/strict';
import { buildProjectSwitcher, searchProjects } from '../js/switcher.js';

// Minimal mock DOM covering what the switcher uses.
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

// --- searchProjects: empty query returns all; otherwise normalised match.
{
  const all = [
    { name: 'Walnut dresser' },
    { name: 'Spice rack' },
    { name: 'Wall shelf' },
    { name: 'Café table' },
    { name: 'میز قهوه' }, // "coffee table" in Persian
  ];
  assert.deepEqual(searchProjects(all, '').map(p => p.name), all.map(p => p.name));
  assert.deepEqual(searchProjects(all, 'wa').map(p => p.name), ['Walnut dresser', 'Wall shelf'], 'case-insensitive prefix');
  assert.deepEqual(searchProjects(all, 'CAFE').map(p => p.name), ['Café table'], 'diacritic-insensitive');
  assert.deepEqual(searchProjects(all, 'cafe').map(p => p.name), ['Café table'], 'and case-insensitive');
  assert.deepEqual(searchProjects(all, 'قهوه').map(p => p.name), ['میز قهوه'], 'works in Persian');
  assert.deepEqual(searchProjects(all, 'xyz').map(p => p.name), [], 'no match');
}

// --- buildProjectSwitcher: renders a trigger button; opening it does NOT
//     mutate state directly — it fires onToggle.
{
  const doc = mkDoc();
  let toggled = 0;
  const node = buildProjectSwitcher(doc, {
    current: 'Walnut dresser',
    projects: [{ name: 'Walnut dresser' }, { name: 'Spice rack' }],
    open: false, search: '',
    onToggle: () => toggled++, onPick: () => {}, onNew: () => {}, onSearch: () => {},
  });
  const trigger = node.querySelector('[data-switcher-trigger]');
  assert.ok(trigger, 'trigger button rendered');
  assert.ok(trigger.textContent.includes('Walnut dresser'), 'trigger shows current project name');
  trigger.dispatch('click');
  assert.equal(toggled, 1, 'click fires onToggle');
}

// --- Open state renders a search input + Current + Recent sections.
//     The current project NEVER appears in Recent (no duplication).
{
  const doc = mkDoc();
  const node = buildProjectSwitcher(doc, {
    current: 'Walnut dresser',
    projects: [
      { name: 'Walnut dresser', lastCost: 47.80 },
      { name: 'Spice rack',     lastCost: 12.40 },
      { name: 'Wall shelf' },
    ],
    open: true, search: '',
    onToggle: () => {}, onPick: () => {}, onNew: () => {}, onSearch: () => {},
  });
  const items = node.querySelectorAll('[data-project-row]');
  const names = items.map(i => i.getAttribute('data-project-row'));
  // One Current + the two non-current Recents
  assert.equal(items.length, 3);
  assert.equal(names.filter(n => n === 'Walnut dresser').length, 1, 'current appears exactly once');
  assert.ok(names.includes('Spice rack'));
  assert.ok(names.includes('Wall shelf'));
  // Current section is marked
  const current = items.find(i => i.getAttribute('data-project-row') === 'Walnut dresser');
  assert.equal(current.getAttribute('data-section'), 'current');
}

// --- Picking a project row fires onPick with that name.
{
  const doc = mkDoc();
  const picks = [];
  const node = buildProjectSwitcher(doc, {
    current: 'A', projects: [{ name: 'A' }, { name: 'B' }, { name: 'C' }],
    open: true, search: '',
    onToggle: () => {}, onPick: n => picks.push(n), onNew: () => {}, onSearch: () => {},
  });
  const bRow = node.querySelectorAll('[data-project-row]').find(r => r.getAttribute('data-project-row') === 'B');
  bRow.dispatch('click');
  assert.deepEqual(picks, ['B']);
}

// --- The search input in open state fires onSearch on each keystroke.
{
  const doc = mkDoc();
  const queries = [];
  const node = buildProjectSwitcher(doc, {
    current: 'A', projects: [{ name: 'A' }],
    open: true, search: '',
    onToggle: () => {}, onPick: () => {}, onNew: () => {}, onSearch: q => queries.push(q),
  });
  const input = node.querySelector('[data-switcher-search]');
  assert.ok(input, 'search input rendered');
  input.value = 'wa';
  input.dispatch('input');
  assert.deepEqual(queries, ['wa']);
}

// --- When search is set, only matching recents are listed (current stays).
{
  const doc = mkDoc();
  const node = buildProjectSwitcher(doc, {
    current: 'Walnut dresser',
    projects: [
      { name: 'Walnut dresser' },
      { name: 'Spice rack' },
      { name: 'Wall shelf' },
    ],
    open: true, search: 'wal',
    onToggle: () => {}, onPick: () => {}, onNew: () => {}, onSearch: () => {},
  });
  const names = node.querySelectorAll('[data-project-row]').map(r => r.getAttribute('data-project-row'));
  // Walnut dresser (current, always shown) + Wall shelf (matches). Spice rack filtered.
  assert.ok(names.includes('Walnut dresser'));
  assert.ok(names.includes('Wall shelf'));
  assert.ok(!names.includes('Spice rack'), 'non-matching recent filtered out');
}

// --- '+ New project' button fires onNew.
{
  const doc = mkDoc();
  let newed = 0;
  const node = buildProjectSwitcher(doc, {
    current: '', projects: [], open: true, search: '',
    onToggle: () => {}, onPick: () => {}, onNew: () => newed++, onSearch: () => {},
  });
  const btn = node.querySelector('[data-switcher-new]');
  btn.dispatch('click');
  assert.equal(newed, 1);
}

console.log('test-switcher: all passed');
