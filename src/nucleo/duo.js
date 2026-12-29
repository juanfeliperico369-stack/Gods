// El Dúo: dos dioses por lado. Aquí, quién sale en la escalera de parejas y cuándo pide relevo el rival. El relevo mismo vive en combate.js
import { azar } from './azar.js'; import { LAZOS, lazo } from '../datos/lazos.js'; import { POR_ID } from '../datos/dioses.js';
export const SANA = .35, VUELVE = .25;
export const seConocen = (a, b) => !!(a && b && a.id !== b.id && lazo(a, b));
// La pareja que toca: las del mito, barajadas, sin repetir hasta que salgan todas y sin nadie de los tuyos
export function parejaDe(sem, n, fuera = [], vale = () => true) { const l = LAZOS.map(z => z.par.map(q => POR_ID[q])).filter(p => p.every(d => d && vale(d) && !fuera.includes(d.id))); return azar('duo' + sem + '.' + Math.floor(n / l.length)).baraja(l)[n % l.length]; }
export const durezaDuo = (n) => ({ nivel: Math.min(.92, .14 + n * .06), mod: { vida: 1 + Math.max(0, n - 10) * .04, dano: 1 + Math.max(0, n - 10) * .025 } });
export const nuevaRacha = () => ({ n: 0, v: [1, 1], s: Date.now() % 1e9 });
// Entre peleas los dos se curan un poco; quien cayó vuelve con un cuarto de vida
export const descansa = (v) => v.map(h => h <= 0 ? VUELVE : Math.min(1, h + SANA));
export function sanaDuo(d) { const ok = (x) => Number.isFinite(x), v = d?.va; return { con: typeof d?.con === 'string' ? d.con : '', mejor: Math.max(0, d?.mejor | 0), va: v && ok(v.n) && v.n >= 0 && ok(v.s) && Array.isArray(v.v) && v.v.length === 2 && v.v.every(h => ok(h) && h > 0 && h <= 1) ? v : null }; }
export function pideRelevo(c, n, N, r = Math.random) {
  const f = c.f[n], q = c.banca[n]; if (!q || c.fin || c.listo || c.caido[n] || c.relT[n] > 0) return false; const mio = f.hp / f.hpMax, su = q.hp / q.hpMax;
  if (f.st === 'hit' || f.st === 'air') return f.recibidos > 1 && f.es >= c.precio[n] && su > .12 && r() < .012 + N * .05;
  if (f.st === 'atk') return f.golpeado && f.mov.pose === 'l3' && f.es >= 150 && su > mio - .2 && r() < N * .06;
  return c.libre(f) && c.t % 20 === 0 && su > mio + .18 && r() < .12 + N * .35 + (mio < .25 ? .3 : 0);
}
