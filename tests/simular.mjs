// Pelea todos contra todos sin gráficos, repartido entre los núcleos del equipo: duración, equilibrio por figura y que nada se quede pegado.
//   node tests/simular.mjs [vueltas] [x = detalle por poder y dogma]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
import { DIOSES } from '../src/datos/dioses.js'; import { Combate } from '../src/nucleo/combate.js'; import { Mente } from '../src/nucleo/ia.js'; import { azar } from '../src/nucleo/azar.js';
if (!isMainThread) {
  const { V, k, K } = workerData, S = [];
  for (let v = 0; v < V; v++) for (let i = 0; i < DIOSES.length; i++) for (let j = 0; j < DIOSES.length; j++) {
    if (i === j || (i * 67 + j) % K !== k) continue; const a = DIOSES[i], b = DIOSES[j], c = new Combate(a, b, { semilla: i * 997 + j * 31 + v, sinIntro: 1 }), r = azar(i * 7 + j * 13 + v * 101);
    const m = new Mente(0, .55, a.est, r), o = new Mente(1, .55, b.est, r); let t = 0; while (!c.fin && t++ < 9000) c.paso(m.piensa(c), o.piensa(c));
    S.push([i, j, c.fin && ![c.fe, c.f[0].hp, c.f[1].hp, c.f[0].x].some(Number.isNaN) ? c.fin.g : -1, c.t / 60]);
  }
  parentPort.postMessage(S);
} else {
  const V = +process.argv[2] || 1, K = Math.max(1, Math.min(8, os.availableParallelism())), ini = Date.now();
  const R = (await Promise.all([...Array(K)].map((_, k) => new Promise((si, no) => new Worker(fileURLToPath(import.meta.url), { workerData: { V, k, K } }).on('message', si).on('error', no))))).flat();
  const g = {}, x = {}; let malos = 0; const suma = (o, k, w) => { (o[k] ??= [0, 0])[0] += w; o[k][1]++; };
  for (const [i, j, w] of R) { if (w < 0) { malos++; continue; } for (const [q, gana] of [[DIOSES[i], !w], [DIOSES[j], !!w]]) { suma(g, q.id, +gana); suma(x, 'dogma ' + q.dog, +gana); for (const p of q.p) suma(x, p.t, +gana); } }
  const T = R.map(r => r[3]).sort((a, b) => a - b), pc = ([a, b]) => Math.round(a / b * 100), L = Object.entries(g).map(([k, q]) => [k, pc(q)]).sort((a, b) => b[1] - a[1]);
  console.log(`${R.length} combates en ${((Date.now() - ini) / 1000).toFixed(1)} s · mediana ${T[T.length >> 1].toFixed(0)} s (p10 ${T[T.length * .1 | 0].toFixed(0)}, p90 ${T[T.length * .9 | 0].toFixed(0)})`);
  console.log('arriba:', L.slice(0, 8).map(q => q.join(' ')).join(' · ')); console.log('abajo:', L.slice(-8).map(q => q.join(' ')).join(' · '));
  if (process.argv[3]) console.log(Object.entries(x).map(([k, q]) => k + ' ' + pc(q)).join(' · '));
  const izq = pc([R.filter(q => q[2] === 0).length, R.length]); console.log(`el lado izquierdo gana el ${izq} %`);
  if (izq < 46 || izq > 54) { console.error('FALLA: un lado manda'); process.exit(1); }
  if (malos || L[0][1] > 62 || L.at(-1)[1] < 38) { console.error('FALLA:', malos, 'combates pegados o equilibrio fuera de 38–62 %'); process.exit(1); }
}
