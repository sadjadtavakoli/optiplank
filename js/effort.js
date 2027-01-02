// How long a search has been going on, in milliseconds of a fast laptop, by the
// work it has done. Stopping after the same work gives the same plan for the same
// job every time, on every computer. Stopping on the clock does not.
const PER_MS = 20000;
// Except where that takes this many times longer: then the clock counts.
const SLOWEST = 3;

// One unit is roughly one pass of an inner loop.
export const effort = { spent: 0 };
let started = 0;

export function startTimer() {
  effort.spent = 0;
  started = performance.now();
}

export function timer() {
  return Math.max(effort.spent / PER_MS, (performance.now() - started) / SLOWEST);
}
