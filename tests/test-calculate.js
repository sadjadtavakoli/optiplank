// CW29: calculating happens in a worker, one calculation at a time.
import assert from 'node:assert/strict';
import { calculate, cancelCalculation, isCalculating } from '../js/calculate.js';

const workers = [];
globalThis.Worker = class {
  constructor(url, options) { Object.assign(this, { url, options }); workers.push(this); }
  postMessage(job) { this.job = job; }
  terminate() { this.stopped = true; }
};

// The plans come back, and the worker is gone.
const first = calculate('pieces', 'stock', 'constraints');
assert.ok(isCalculating());
assert.deepEqual(workers[0].job, ['pieces', 'stock', 'constraints']);
assert.equal(workers[0].options.type, 'module');
workers[0].onmessage({ data: { plans: ['a plan'] } });
assert.deepEqual(await first, ['a plan']);
assert.ok(workers[0].stopped && !isCalculating());

// Starting again drops the calculation that was going.
const dropped = calculate();
const second = calculate();
assert.equal(await dropped, null);
assert.ok(workers[1].stopped && !workers[2].stopped && isCalculating());

// Cancelling drops it too, and is harmless when nothing is going.
cancelCalculation();
assert.equal(await second, null);
assert.ok(workers[2].stopped && !isCalculating());
cancelCalculation();

// An error in the solver, or a worker that does not load, is an error here.
const failed = calculate();
workers[3].onmessage({ data: { error: new Error('broken') } });
await assert.rejects(failed, /broken/);
const unloaded = calculate();
workers[4].onerror({});
await assert.rejects(unloaded, /could not be loaded/);
assert.ok(!isCalculating());

// The worker itself runs the solver and answers with plans or an error.
const answers = [];
globalThis.postMessage = answer => answers.push(answer);
await import('../js/calculate-worker.js');
const settings = { kerfWidth: 0.125, minGlueStripWidth: 2, maxGlueJoints: 4, cutMargin: 0.5 };
const piece = { name: 'a', length: 24, width: 3, thickness: 0.75, quantity: 1 };
const board = { id: 's', name: '1x6', type: 'dimensional', length: 96, width: 5.5, thickness: 0.75, price: 8, quantity: null, onHand: 0 };
globalThis.onmessage({ data: [[piece], [board], settings] });
assert.equal(answers[0].plans[0].totalCost, 8);
globalThis.onmessage({ data: [null, [board], settings] });
assert.ok(answers[1].error instanceof Error);

console.log('test-calculate: all passed');
