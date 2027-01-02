// How long a search has been going on, in milliseconds of a fast laptop, by the
// work it has done. Stopping after the same work gives the same plan for the same
// job, however busy the computer is. Stopping on the clock does not.
const PER_MS = 20000;
// On a very slow device the clock ends the search after all, after this many
// milliseconds.
const HARD_STOP = 20000;
const OVER = 1e9;

// One unit is roughly one pass of an inner loop.
export const effort = { spent: 0 };
let started = 0;

export function startTimer() {
  effort.spent = 0;
  started = performance.now();
}

export function timer() {
  return performance.now() - started > HARD_STOP ? OVER : effort.spent / PER_MS;
}

// The time `ms` from now. Once the clock has ended the search, that is in the past.
export function timeIn(ms) {
  return Math.min(timer() + ms, OVER - 1);
}
