// CW12: project switcher. A pure state → DOM render plus a pure
// search function. No window / document globals here — the host passes
// its document in, which keeps unit tests fast and the code reusable
// under JSDOM, Node mock DOMs, and real browsers.
//
// Search is case- and diacritic-insensitive via Unicode NFD + combining-
// mark strip. No stop-word list, no language-specific tables — works for
// English, Persian, Spanish, French, Vietnamese, etc., and keeps CJK
// characters as-is (they have no combining marks to strip).

function foldForSearch(s) {
  return String(s).normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

export function searchProjects(projects, query) {
  const q = foldForSearch((query ?? '').trim());
  if (q === '') return [...projects];
  return projects.filter(p => foldForSearch(p.name).includes(q));
}

function fmtCost(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '';
  return `$${n.toFixed(2)}`;
}

// Age helpers: deliberately coarse. The UI needs "today / 2d / 1w", not
// seconds. Returns '' for missing timestamps so the caller renders nothing.
function fmtAge(ts, now = Date.now()) {
  if (typeof ts !== 'number' || Number.isNaN(ts)) return '';
  const h = (now - ts) / 36e5;
  if (h < 24) return 'today';
  const d = Math.floor(h / 24);
  if (d < 7)  return `${d}d`;
  if (d < 30) return `${Math.floor(d / 7)}w`;
  return `${Math.floor(d / 30)}mo`;
}

function row(doc, project, section, highlighted, onPick, onDelete) {
  // Row body is a div[role=button] so a nested Delete <button> is valid
  // HTML (nested <button> inside <button> is not). Keyboard activation
  // on the row still works via the keydown handler below.
  const el = doc.createElement('div');
  el.setAttribute('data-project-row', project.name);
  el.setAttribute('data-section', section);
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  if (highlighted) el.setAttribute('data-row-highlighted', 'true');
  el.className = 'switcher-row'
    + (section === 'current' ? ' switcher-row-current' : '')
    + (highlighted ? ' switcher-row-highlighted' : '');

  const name = doc.createElement('span');
  name.className = 'switcher-row-name';
  name.textContent = project.name;
  el.appendChild(name);

  const meta = doc.createElement('span');
  meta.className = 'switcher-row-meta';
  const bits = [];
  if (project.pieces != null) bits.push(`${project.pieces} pieces`);
  const age = fmtAge(project.lastAt);
  if (age) bits.push(age);
  meta.textContent = bits.join(' · ');
  el.appendChild(meta);

  const cost = doc.createElement('span');
  cost.className = 'switcher-row-cost';
  cost.textContent = fmtCost(project.lastCost);
  el.appendChild(cost);

  // Delete control. Only rendered when the host passes onDelete, so the
  // existing tests that leave it out stay unaffected.
  if (typeof onDelete === 'function') {
    const del = doc.createElement('button');
    del.setAttribute('type', 'button');
    del.setAttribute('data-project-delete', project.name);
    del.setAttribute('aria-label', `Delete project ${project.name}`);
    del.className = 'switcher-row-delete';
    del.textContent = '\u00D7'; // ×
    del.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onDelete(project.name);
    });
    el.appendChild(del);
  }

  el.addEventListener('click', () => onPick(project.name));
  el.addEventListener('keydown', (ev) => {
    // Only on the row itself — otherwise Enter on the Delete button
    // bubbles here and we'd cancel its native click.
    if (ev.target !== el) return;
    if (ev.key === 'Enter' || ev.key === ' ') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      onPick(project.name);
    }
  });
  return el;
}

// Visible-row order: Current first (if any), then the filtered Recent list.
// handleSwitcherKey indexes highlights against this order.
export function visibleProjectNames(state) {
  const { current, projects = [], search = '' } = state;
  const others = projects.filter(p => p.name !== current);
  const recents = searchProjects(others, search).map(p => p.name);
  const currentProject = current && projects.find(p => p.name === current);
  return currentProject ? [current, ...recents] : recents;
}

// Pure keyboard reducer. Returns { nextState, action }, where action is
// either null (host just re-renders), 'pick' (host opens pickName), or
// 'preventDefault' meta telling the host to swallow the native event.
export function handleSwitcherKey(state, ev) {
  const key = ev.key;
  const mod = ev.metaKey || ev.ctrlKey;

  // Cmd/Ctrl+K toggles the panel from anywhere, pre-empting the browser.
  if (mod && key && key.toLowerCase() === 'k') {
    return { nextState: { ...state, open: !state.open, highlighted: 0 }, action: null, preventDefault: true };
  }
  if (!state.open) return { nextState: state, action: null, preventDefault: false };

  if (key === 'Escape') {
    return { nextState: { ...state, open: false }, action: null, preventDefault: true };
  }
  const names = visibleProjectNames(state);
  if (names.length === 0) return { nextState: state, action: null, preventDefault: false };

  const current = state.highlighted ?? 0;
  if (key === 'ArrowDown') {
    return { nextState: { ...state, highlighted: (current + 1) % names.length }, action: null, preventDefault: true };
  }
  if (key === 'ArrowUp') {
    return { nextState: { ...state, highlighted: (current - 1 + names.length) % names.length }, action: null, preventDefault: true };
  }
  if (key === 'Enter') {
    return { nextState: state, action: 'pick', pickName: names[current], preventDefault: true };
  }
  return { nextState: state, action: null, preventDefault: false };
}

export function buildProjectSwitcher(doc, state) {
  const { current, projects = [], open, search = '', highlighted = 0,
          onToggle, onPick, onNew, onSearch, onDelete } = state;

  const wrap = doc.createElement('div');
  wrap.className = 'switcher';
  wrap.setAttribute('data-switcher', 'root');

  // Trigger button (always rendered)
  const trigger = doc.createElement('button');
  trigger.setAttribute('type', 'button');
  trigger.setAttribute('data-switcher-trigger', '');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  trigger.className = 'switcher-trigger';
  const label = doc.createElement('span');
  label.className = 'switcher-trigger-label';
  label.textContent = 'PROJECT';
  const name = doc.createElement('span');
  name.className = 'switcher-trigger-name';
  name.textContent = current || 'Untitled';
  const caret = doc.createElement('span');
  caret.className = 'switcher-trigger-caret';
  caret.textContent = open ? '\u25B4' : '\u25BE';
  trigger.appendChild(label);
  trigger.appendChild(name);
  trigger.appendChild(caret);
  trigger.addEventListener('click', () => onToggle && onToggle());
  wrap.appendChild(trigger);

  if (!open) return wrap;

  // --- Dropdown panel ---
  const panel = doc.createElement('div');
  panel.className = 'switcher-panel';
  panel.setAttribute('role', 'listbox');

  // Search
  const searchInput = doc.createElement('input');
  searchInput.setAttribute('type', 'search');
  searchInput.setAttribute('data-switcher-search', '');
  searchInput.setAttribute('placeholder', 'Search projects…');
  searchInput.className = 'switcher-search';
  searchInput.value = search;
  searchInput.addEventListener('input', (ev) => {
    const v = ev && ev.target ? ev.target.value : searchInput.value;
    onSearch && onSearch(v);
  });
  panel.appendChild(searchInput);

  const current_project = current ? projects.find(p => p.name === current) : null;
  const others = projects.filter(p => p.name !== current);
  const visible = searchProjects(others, search);

  // Row index runs across both sections so arrow-key nav is linear.
  let idx = 0;
  if (current_project) {
    const header = doc.createElement('div');
    header.className = 'switcher-section-head';
    header.textContent = 'Current';
    panel.appendChild(header);
    panel.appendChild(row(doc, current_project, 'current', idx === highlighted, onPick || (() => {}), onDelete));
    idx++;
  }
  if (visible.length > 0) {
    const header = doc.createElement('div');
    header.className = 'switcher-section-head';
    header.textContent = 'Recent';
    panel.appendChild(header);
    for (const p of visible) {
      panel.appendChild(row(doc, p, 'recent', idx === highlighted, onPick || (() => {}), onDelete));
      idx++;
    }
  }

  // Footer
  const footer = doc.createElement('div');
  footer.className = 'switcher-footer';
  const newBtn = doc.createElement('button');
  newBtn.setAttribute('type', 'button');
  newBtn.setAttribute('data-switcher-new', '');
  newBtn.className = 'switcher-new';
  newBtn.textContent = '+ New project';
  newBtn.addEventListener('click', () => onNew && onNew());
  footer.appendChild(newBtn);
  panel.appendChild(footer);

  wrap.appendChild(panel);
  return wrap;
}

// Section headings in the dropdown render as "Current" / "Recent". The
// A v2 mockup shows a dim backdrop behind the open panel; the host adds
// it once per open, outside the switcher element, so the switcher keeps
// its pure doc→DOM shape.
