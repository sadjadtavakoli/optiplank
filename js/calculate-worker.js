// Runs the solver off the page, so the page keeps working meanwhile.
import { optimize } from './optimizer.js';

globalThis.onmessage = ({ data }) => {
  try {
    postMessage({ plans: optimize(...data) });
  } catch (error) {
    postMessage({ error });
  }
};
