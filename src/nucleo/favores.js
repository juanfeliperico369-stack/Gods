// Los favores de la gente de El Umbral y el templo. Solo reglas: el mundo los dibuja.
import { azar } from './azar.js';
export const CELDA = 34, TIPOS = ['lleva', 'busca', 'llama', 'dios'];
// Los puntos caen en las esquinas entre parcelas, donde nunca hay piedras. `casa`: la fogata de quien lo pide
export function nuevoFavor(semilla, x, z, { ant = '', dioses = true, textos = 3 } = {}) {
  const r = azar('favor' + semilla), k = r.de(TIPOS.filter(q => q !== ant && (dioses || q !== 'dios'))), i = Math.round(x / CELDA), j = Math.round(z / CELDA), esq = (a, b) => ({ x: (i + a + .5) * CELDA, z: (j + b + .5) * CELDA, ya: 0 }), lej = (n) => { const a = r.ent(2) ? n : -n - 1, b = r.ent(n + 1) - (r.ent(2) ? 0 : n + 1); return r.ent(2) ? esq(a, b) : esq(b, a); };
  const pts = k === 'busca' ? r.baraja([[0, 0], [-1, 0], [0, -1], [-1, -1]]).slice(0, 3).map(q => esq(...q)) : [lej(k === 'lleva' ? 2 : 1)], d = Math.hypot(pts[0].x - x, pts[0].z - z);
  return { k, n: r.ent(textos), s: String(semilla), casa: { x, z }, pts, seg: k === 'llama' ? Math.round(d / 6.2 * 1.3 + 4) : 0, t: 0, premio: { c: 6 + r.ent(5), ob: 30 + (k === 'dios' ? 30 : k === 'llama' ? 15 : 0) } };
}
// A dónde hay que ir ahora: los puntos que faltan y, en la búsqueda, la vuelta a casa
export const metas = (f) => { const l = f.pts.filter(q => !q.ya); return l.length ? l : f.k === 'busca' ? [{ ...f.casa, casa: 1 }] : []; };
export function cobra(p) { const f = p.mundo.favor; if (!f) return null; p.creyentes += f.premio.c; p.ob += f.premio.ob; p.stats.favores = (p.stats.favores || 0) + 1; p.mundo.ant = f.k; p.mundo.favor = null; return f.premio; }
export function sanoFavor(f) { const n = Number.isFinite; return f && TIPOS.includes(f.k) && n(f.casa?.x) && n(f.casa?.z) && Array.isArray(f.pts) && f.pts.length && f.pts.every(q => q && n(q.x) && n(q.z)) && n(f.premio?.c) && n(f.premio?.ob) && n(f.n) && n(f.t) ? f : null; }
// ---------- El templo: pide creyentes y óbolos. Nunca da ventaja al pelear ----------
export const TEMPLO = [[5, 40], [15, 80], [30, 140], [50, 220], [80, 320], [120, 450], [180, 600]].map(([c, ob]) => ({ c, ob })), ESTILOS = ['columnas', 'escalones', 'pagoda', 'circulo'];
export const puedeTemplo = (p) => { const q = TEMPLO[p.templo.n]; return !!q && p.creyentes >= q.c && p.ob >= q.ob; };
export function levanta(p) { if (!puedeTemplo(p)) return false; p.ob -= TEMPLO[p.templo.n].ob; if (!p.templo.n) p.templo.ult = p.stats.peleas; p.templo.n++; return true; }
// La limosna se junta con cada combate, hasta veinte. No caduca ni castiga por faltar
export const limosna = (p) => p.templo.n ? Math.min(20, Math.max(0, p.stats.peleas - p.templo.ult)) * p.templo.n * 2 : 0;
export function recoge(p) { const n = limosna(p); p.ob += n; p.templo.ult = p.stats.peleas; return n; }
