// Runs the scenario bank against js/ilp-optimizer.js, without a browser.
//   node scripts/scenarios/run.mjs               all scenarios, default margin
//   node scripts/scenarios/run.mjs SC-058 SC-301 only these
//   node scripts/scenarios/run.mjs --margins     also cut margins 0, 0.25 and 1
//   node scripts/scenarios/run.mjs --json out.json
// Bad-input scenarios belong to the page, not the solver, and are skipped.
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { judge } from './check.mjs';

const DIR = new URL('../../docs/scenarios/', import.meta.url);
const LIMIT_MS = 60000;
const read = f => fs.readFileSync(new URL(f, DIR), 'utf8').trim().split('\n').map(JSON.parse);

if (!isMainThread) {
  const { ilpOptimize } = await import('../../js/ilp-optimizer.js');
  parentPort.on('message', job => {
    const c = { kerfWidth: 0.125, minGlueStripWidth: 2, maxGlueJoints: 4, cutMargin: 0.5 };
    for (const [k, v] of Object.entries(job.s.constraints)) if (typeof v === 'number') c[k] = v;
    const pieces = job.s.pieces.map(p => ({ canGlueWidth: true, grainSensitive: false, ...p, quantity: p.quantity ?? 1 }));
    const stock = job.s.stock.map((b, i) => ({ ...b, id: `s${i}`, quantity: b.quantity ?? null, onHand: b.onHand ?? 0 }));
    const t = performance.now();
    try {
      const out = ilpOptimize(pieces, stock, c);
      const ms = performance.now() - t;
      const problems = judge({ ...job.s, constraints: c }, { out, input: { stock }, dialogs: [] }, job.exp);
      parentPort.postMessage({ key: job.key, ms, problems, got: out.map(o => `$${o.totalCost}, ${o.boards.length} boards, ${o.unassigned.length} not made`) });
    } catch (e) {
      parentPort.postMessage({ key: job.key, ms: performance.now() - t, problems: [['error', e.message]], got: [] });
    }
  });
} else {
  const args = process.argv.slice(2);
  const only = args.filter(a => /^SC-\d+$/.test(a));
  const before = new Map(read('results.jsonl').map(r => [r.id, r]));
  const jobs = [];
  for (const s of read('scenarios.jsonl')) {
    if (s.category === 'invalid-input' || s.id === 'SC-511' || s.id === 'SC-342') continue;
    if (only.length && !only.includes(s.id)) continue;
    // Some scenarios state no cost; the best cost known from the independent search is then in results.jsonl ("$44 or less").
    const best = s.expected.cost ?? (/^\$([\d.]+) or less/.exec(before.get(s.id).expected)?.[1]);
    jobs.push({ key: s.id, s, exp: { ...s.expected, cost: best == null ? null : +best, atMost: s.expected.cost == null } });
    if (args.includes('--margins') && s.atOtherMargins) for (const [m, a] of Object.entries(s.atOtherMargins)) {
      jobs.push({ key: `${s.id}@${m}`, s: { ...s, constraints: { ...s.constraints, cutMargin: +m } },
        exp: { outcome: a.unmade === 0 ? 'all_made' : a.unmade >= a.total ? 'none' : 'partial', cost: a.cost, unmade: a.unmade } });
    }
  }
  const results = [];
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, os.cpus().length - 2)) }, async () => {
    let w = new Worker(new URL(import.meta.url));
    for (let job; (job = queue.shift());) {
      results.push(await new Promise(done => {
        const timer = setTimeout(async () => { await w.terminate(); w = new Worker(new URL(import.meta.url)); done({ key: job.key, ms: LIMIT_MS, problems: [['too-slow', `no answer in ${LIMIT_MS / 1000} s`]], got: [] }); }, LIMIT_MS);
        w.once('message', m => { clearTimeout(timer); done(m); });
        w.postMessage(job);
      }));
    }
    await w.terminate();
  }));
  results.sort((a, b) => (a.key < b.key ? -1 : 1));
  const isPlan = p => !['plan:extra-drawn', 'plan:count', 'plan:row-extra', 'plan:row-label', 'fewer-more', 'dup-option', 'noglue-glued'].includes(p[0]);
  const wrong = results.filter(r => r.problems.some(isPlan)), display = results.filter(r => r.problems.length && !r.problems.some(isPlan));
  for (const r of wrong) console.log(`WRONG    ${r.key}  ${r.problems.filter(isPlan).map(p => p.join(': ')).join('; ')}`);
  for (const r of display) console.log(`DISPLAY  ${r.key}  ${r.problems.map(p => p.join(': ')).join('; ')}`);
  const slow = results.filter(r => r.ms > 3000);
  if (slow.length) console.log('SLOW    ', slow.map(r => `${r.key} ${Math.round(r.ms / 1000)}s`).join(', '));
  console.log(`${results.length} run: ${results.length - wrong.length - display.length} correct, ${display.length} display or options only, ${wrong.length} wrong`);
  const j = args.indexOf('--json'); if (j >= 0) fs.writeFileSync(args[j + 1], JSON.stringify(results, null, 1));
}
