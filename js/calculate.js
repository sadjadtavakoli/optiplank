// One calculation at a time, in a worker.
let running = null;

// The plans, or null if it was cancelled or started again.
export function calculate(pieces, stock, constraints) {
  cancelCalculation();
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./calculate-worker.js', import.meta.url), { type: 'module' });
    const finish = (settle, value) => {
      worker.terminate();
      running = null;
      settle(value);
    };
    worker.onmessage = ({ data }) => (data.plans ? finish(resolve, data.plans) : finish(reject, data.error));
    worker.onerror = event => finish(reject, new Error(event.message || 'the solver could not be loaded'));
    running = { cancel: () => finish(resolve, null) };
    worker.postMessage([pieces, stock, constraints]);
  });
}

export function cancelCalculation() {
  running?.cancel();
}

export function isCalculating() {
  return running !== null;
}
