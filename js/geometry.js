// Shared tolerance for all dimension comparisons.
// Woodworking fractions bottom out around 1/32" = 0.03125"; a 0.001" epsilon
// is tight enough to never confuse adjacent sizes, loose enough to eat
// floating-point noise from arithmetic like (0.1 + 0.2).
export const EPS = 0.001;

// Two numbers refer to the same dimension (thickness, width, length, ...).
// NaN never matches anything, including itself.
export function sameDim(a, b) {
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  return Math.abs(a - b) < EPS;
}

// Thickness-specific alias — same semantics, name the comparison at the call site.
export const sameThickness = sameDim;

// a fits into b (a <= b), forgiving float noise at the boundary. Tighter than
// EPS: a piece 0.001" too long is a real overflow, not noise.
const FIT_EPS = EPS / 2;
export function fits(a, b) {
  return a <= b + FIT_EPS;
}

// How many pieces of `size` go into `space`, with the same tolerance.
export function countFit(space, size) {
  return Math.floor((space + FIT_EPS) / size);
}
