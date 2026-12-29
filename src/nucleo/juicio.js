// El Juicio: solo Herejía. Te muestran una figura y tres acusaciones, o una acusación y tres figuras. Tres velas y quince casos.
import { azar } from './azar.js'; import { DIOSES } from '../datos/dioses.js';
export const CASOS = 15, VELAS = 3;
export function juicio(semilla, filtro = () => true) {
  const r = azar('juicio' + semilla), l = DIOSES.filter(d => d.dato && filtro(d)), reo = r.baraja(l).slice(0, CASOS);
  return reo.map((d, i) => { const cerca = r.baraja(l.filter(q => q !== d && q.pan === d.pan)), lejos = r.baraja(l.filter(q => q.pan !== d.pan)), otros = [...(i < 4 ? [] : cerca.slice(0, i < 9 ? 1 : 2)), ...lejos].slice(0, 2), op = r.baraja([d, ...otros]); return { d, quien: i % 3 === 2, op, ok: op.indexOf(d), seg: Math.max(12, 24 - i) }; });
}
export const nuevoJuicio = () => ({ i: 0, velas: VELAS, bien: 0, racha: 0, mejor: 0 });
export function responde(j, caso, n) { const ok = n === caso.ok; j.i++; if (ok) { j.bien++; j.racha++; j.mejor = Math.max(j.mejor, j.racha); } else { j.velas--; j.racha = 0; } j.fin = j.velas <= 0 || j.i >= CASOS; return ok; }
