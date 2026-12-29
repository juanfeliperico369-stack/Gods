// El reto del día: la fecha es la semilla, así que todo el mundo recibe lo mismo sin servidor. Un dios prestado, cinco rivales seguidos y la vida que te quede.
import { azar } from './azar.js'; import { DIOSES } from '../datos/dioses.js';
const LUG = ['olimpo', 'duat', 'fresno', 'mictlan', 'kailash', 'cueva', 'orun', 'babel', 'laguna', 'mercado'];
export const hoy = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const CURA = 1 / 3, PREMIO = 60;
export function retoDelDia(f, filtro = () => true) { // se baraja la lista entera y después se filtra: quien apaga las religiones vivas conserva casi el mismo reto
  const r = azar('dia' + f), l = r.baraja(DIOSES.filter(d => d.id !== 'nadie')), lu = r.baraja(LUG), m3 = r.de(['e', 'c', 'g', 't']), [yo, ...ri] = l.filter(filtro);
  return { f, yo, pasos: ri.slice(0, 5).map((b, i) => ({ b, lugar: lu[i], m: i === 4 ? 'v' : i === 2 ? m3 : '', nivel: [.28, .38, .48, .6, .72][i], semilla: 1 + r.ent(1e6) })) };
}
export const diaNuevo = (f, v = {}) => ({ f, i: 0, vida: 1, pts: 0, va: false, mejor: 0, gano: 0, dias: v.dias || 0, record: v.record || 0, premio: 0 });
// Cada victoria suma por ganar, por salir entero y por no demorarse
export const puntosDe = (r) => 500 + Math.round(r.vida * 300) + Math.max(0, 99 - Math.round(r.seg)) * 2;
export function anota(d, r) { // devuelve true si la ronda terminó
  const g = r.gana === 0; if (g) { d.pts += puntosDe(r); d.i++; d.vida = Math.min(1, Math.max(0, r.vida) + CURA); } if (!d.conto) { d.conto = 1; d.dias++; }
  d.gano = Math.max(d.gano, d.i); d.mejor = Math.max(d.mejor, d.pts); d.record = Math.max(d.record, d.pts); return !g || d.i >= 5;
}
