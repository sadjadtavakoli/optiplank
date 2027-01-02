export const DEFAULT_CONSTRAINTS = Object.freeze({
  kerfWidth: 0.125,
  minGlueStripWidth: 2,
  maxGlueJoints: 4,
  cutMargin: 0.5,
});

// The largest number of pieces or owned boards one row may have.
export const MAX_QUANTITY = 1000000;

const size = label => ({ label, above: 0 });

// The one set of rules for every number a user can enter, whether it was
// typed, pasted, imported or stored.
export const PIECE_NUMBERS = {
  length: size('length'),
  width: size('width'),
  thickness: size('thickness'),
  quantity: { label: 'quantity', whole: true, min: 1, max: MAX_QUANTITY },
};
export const STOCK_NUMBERS = {
  length: size('length'),
  width: size('width'),
  thickness: size('thickness'),
  price: { label: 'price', min: 0 },
  quantity: { label: 'quantity', whole: true, min: 0, optional: true }, // null = unlimited
  onHand: { label: 'on hand', whole: true, min: 0, max: MAX_QUANTITY },
};
export const CONSTRAINT_NUMBERS = {
  kerfWidth: { label: 'kerf', min: 0 },
  cutMargin: { label: 'cut margin', min: 0 },
  minGlueStripWidth: { label: 'min strip', min: 0 },
  maxGlueJoints: { label: 'max joints', whole: true, min: 0 },
};

function numberProblem(value, { label, whole, above, min, max, optional }) {
  if (value == null && optional) return null;
  if (value == null || value === '') return `${label} is required`;
  if (!Number.isFinite(value)) return `${label} "${value}" is not a number (write 3.5, not 3 1/2 or 3,5)`;
  if (whole && !Number.isInteger(value)) return `${label} must be a whole number, not ${value}`;
  if (above != null && value <= above) return `${label} must be above ${above}, not ${value}`;
  if (min != null && value < min) return `${label} must be ${min} or more, not ${value}`;
  if (max != null && value > max) return `${label} must be ${max.toLocaleString('en-US')} or less, not ${value}`;
  return null;
}

// Returns { field: message } for every number that breaks its rule.
export function findNumberProblems(record, rules) {
  const problems = {};
  for (const [field, rule] of Object.entries(rules)) {
    const problem = numberProblem(record[field], rule);
    if (problem) problems[field] = problem;
  }
  return problems;
}

function assertNumbers(record, rules) {
  const problems = Object.values(findNumberProblems(record, rules));
  if (problems.length > 0) throw new Error(problems.join('; '));
}

const VALID_STOCK_TYPES = ['dimensional', 'hardwood', 'sheet'];

export function createNeededPiece({ name = '', length, width, thickness, quantity = 1, canGlueWidth = true, grainSensitive = false } = {}) {
  assertNumbers({ length, width, thickness, quantity }, PIECE_NUMBERS);
  return Object.freeze({ name, length, width, thickness, quantity, canGlueWidth, grainSensitive });
}

export function createStockItem({ name = '', type, length, width, thickness, price, quantity = null, onHand = 0, id = null, libraries = [] } = {}) {
  if (type == null) throw new Error('type is required');
  if (!VALID_STOCK_TYPES.includes(type)) throw new Error(`type must be one of: ${VALID_STOCK_TYPES.join(', ')}`);
  assertNumbers({ length, width, thickness, price, quantity, onHand }, STOCK_NUMBERS);
  if (quantity !== null && onHand > quantity) throw new Error(`on hand (${onHand}) cannot exceed quantity (${quantity})`);
  if (!Array.isArray(libraries)) throw new Error('libraries must be an array');
  return Object.freeze({ name, type, length, width, thickness, price, quantity, onHand, id, libraries: Object.freeze([...libraries]) });
}

// CW10: a Stock is a StockItem that lives in the global pool. It carries an
// id so projects can reference it, and a libraries[] tag list so saved
// filters can scope the solver's view without copying data around.
export function createStock({ id, libraries = [], ...rest } = {}) {
  if (typeof id !== 'string' || id.trim() === '') throw new Error('id is required (non-empty string)');
  if (!Array.isArray(libraries)) throw new Error('libraries must be an array');
  if (libraries.some(l => typeof l !== 'string' || l.trim() === '')) throw new Error('libraries must be non-empty strings');
  const item = createStockItem(rest);
  // Dedupe library tags so re-tagging never produces a stock with ['HD','HD'].
  const uniqueLibs = Array.from(new Set(libraries));
  // Spread `...item` FIRST so the outer id/libraries overwrite item's
  // defaults (createStockItem now defaults id:null, libraries:[]).
  return Object.freeze({ ...item, id, libraries: Object.freeze(uniqueLibs) });
}

export function createConstraints(overrides = {}) {
  const constraints = { ...DEFAULT_CONSTRAINTS, ...overrides };
  assertNumbers(constraints, CONSTRAINT_NUMBERS);
  return Object.freeze(constraints);
}

// Single source of truth for "this board costs the user nothing".
// Shared by the diagram, the shopping list, and the hero meta so they
// can't disagree (e.g. one rendering a $0 stock with onHand=0 as
// 'bought' while the other calls it 'free').
//
// Strict: a board is free only when the optimizer flagged it as the
// owned-variant it minted from expandStocksWithOnHand. Falling back to
// price===0 here used to tag a legitimately-priced $0 stock (a free
// sample, or a user who left the price at 0 by mistake) as owned,
// painting the hero / shopping list / diagram green for inventory the
// user hasn't actually acquired.
export function isFreeStock(stock) {
  return !!stock && stock.isOwned === true;
}

// CW11: a Library is the display face of a stock tag — a colour swatch
// and (someday) icons, pinned-ness, etc. Its name IS its id; the same
// string in Stock.libraries names the library. Colours default to a
// deterministic hash of the name so two devices without sync still
// agree.
const LIBRARY_PALETTE = [
  '#B5651D', '#4A6D3A', '#8A2B2B', '#1F6F8B', '#6D4C93',
  '#C87533', '#2F6D5B', '#8E5572', '#7A5C3A', '#3C5A99',
];

function hashString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function defaultLibraryColor(name) {
  return LIBRARY_PALETTE[hashString(name) % LIBRARY_PALETTE.length];
}

// Cross-driver safe-name check: a user-chosen name that will become a
// storage key AND a Firestore doc id. Firestore rejects '/' (would change
// the path's segment count), '.', '..', and reserved '__…__' ids; our
// own localStorage prefix scheme is immune to those but still breaks if
// a name is empty. Centralising here means every save path applies the
// same rule.
export function assertValidEntityName(name) {
  if (typeof name !== 'string' || name.trim() === '') throw new Error('name must be a non-empty string');
  if (name.includes('/')) throw new Error('name cannot contain "/"');
  if (name === '.' || name === '..') throw new Error('name cannot be "." or ".."');
  if (/^__.*__$/.test(name)) throw new Error('name cannot be reserved (__…__)');
}

export function createLibrary({ name, color } = {}) {
  assertValidEntityName(name);
  const chosen = color ?? defaultLibraryColor(name);
  if (!/^#[0-9a-fA-F]{6}$/.test(chosen)) throw new Error('color must be a 6-digit hex (e.g. #B5651D)');
  return Object.freeze({ name, color: chosen });
}
