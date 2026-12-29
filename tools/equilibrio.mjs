// Acerca el equilibrio: todos contra todos y un ajuste fino de vida y daño por figura (tope ±12 %). Escribe src/datos/equilibrio.js. Correr al agregar o cambiar una figura.
//   node tools/equilibrio.mjs [rondas=4]   (unos 15 segundos por ronda; parte de los ajustes actuales)
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import os from 'node:os'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { DIOSES } from '../src/datos/dioses.js'; import { Combate } from '../src/nucleo/combate.js'; import { Mente } from '../src/nucleo/ia.js'; import { azar } from '../src/nucleo/azar.js';
if (!isMainThread) {
  const { P, k, K, v, V } = workerData, S = {}; for (const d of DIOSES) d.k = P[d.id] || 1;
  for (let u = v; u < v + V; u++) DIOSES.forEach((a, i) => DIOSES.forEach((b, j) => { if (i === j || (i * 67 + j) % K !== k) return; const c = new Combate(a, b, { semilla: i * 991 + j * 37 + u * 7919, sinIntro: 1 }), r = azar('eq' + i + '/' + j + '/' + u), m = new Mente(0, .55, a.est, r), o = new Mente(1, .55, b.est, r); let t = 0; while (!c.fin && t++ < 9000) c.paso(m.piensa(c), o.piensa(c)); const g = c.fin?.g; for (const [d, n] of [[a, 0], [b, 1]]) { (S[d.id] ??= [0, 0])[1]++; if (g === n) S[d.id][0]++; } }));
  parentPort.postMessage(S);
} else {
  const K = Math.max(1, Math.min(8, os.availableParallelism())), P = Object.fromEntries(DIOSES.map(d => [d.id, d.k || 1])), RON = +process.argv[2] || 4;
  for (let n = 0; n < RON; n++) {
    const R = await Promise.all([...Array(K)].map((_, k) => new Promise((si, no) => new Worker(fileURLToPath(import.meta.url), { workerData: { P, k, K, v: 10 + n * 2, V: 2 } }).on('message', si).on('error', no)))), w = {};
    for (const S of R) for (const id in S) { w[id] ??= [0, 0]; w[id][0] += S[id][0]; w[id][1] += S[id][1]; } const q = Object.entries(w).map(([id, [a, b]]) => [id, a / b]).sort((a, b) => b[1] - a[1]);
    console.log(`ronda ${n + 1}: ${q[0][0]} ${(q[0][1] * 100).toFixed(0)} … ${q.at(-1)[0]} ${(q.at(-1)[1] * 100).toFixed(0)}`); const f = [.42, .34, .26, .2, .15][Math.min(4, n)]; for (const [id, x] of q) P[id] = Math.min(1.12, Math.max(.88, P[id] * (1 - (x - .5) * f)));
  }
  writeFileSync(new URL('../src/datos/equilibrio.js', import.meta.url), '// Ajuste fino de vida y daño por figura. Lo escribe tools/equilibrio.mjs: no editar a mano.\nexport const PESO = { ' + Object.entries(P).filter(([, x]) => Math.abs(x - 1) > .004).map(([id, x]) => `${id}: ${+x.toFixed(3)}`).join(', ') + ' };\n');
}
