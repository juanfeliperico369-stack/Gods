// El Eco: un rival que pelea como tú. Mientras peleas, el Ojo parte el combate en ventanas de 10 cuadros y cuenta qué hiciste en cada situación;
// el Eco vuelve a esas situaciones y sortea con tus mismas proporciones. No graba teclas ni partidas: solo cuentas. Viaja como un texto corto.
import { DIOSES } from '../datos/dioses.js'; import { DOGMAS, PODERES, FE_VERDAD, ESMAX, COSTO } from './combate.js'; import { PARTES, NOMBRE_PODER } from './cronica.js'; import { PALETAS_L, ADORNOS_L } from './progreso.js'; import { Mente } from './ia.js'; import { huella } from '../datos/idiomas.js'; import { TX } from '../datos/textos.js';
const V = 10, SIM = ['nada', 'sigue', 'aleja', 'ronda', 'G', 'L', 'H', 'T', 'D'], NS = SIM.length, CTX = 21, TB = CTX * NS, PO = TB, PV = PO + 9, UL = PV + 3, VE = UL + 2, ZA = VE + 2;
export const LARGO = ZA + 2, MINIMO = 3, MAXECOS = 24;
export const ecoNuevo = () => ({ n: 0, t: Array(LARGO).fill(0) });
const lejos = (d) => d < 1.9 ? 0 : d < 4 ? 1 : 2, puntas = (c, n) => { const yo = c.f[n], el = c.f[1 - n], dx = el.x - yo.x, dz = el.z - yo.z, d = Math.hypot(dx, dz) || .01; return { yo, el, d, ux: dx / d, uz: dz / d }; };
// La situación: en qué golpe del combo vas o, si no, qué hace el rival y a qué distancia
function situacion(c, n, q) {
  const { yo, el, d } = q; if (yo.st === 'atk' && yo.golpeado) return 18 + (yo.mov.pose === 'l1' ? 0 : yo.mov.pose === 'l2' ? 1 : 2);
  const pe = c.cosas.some(w => w.i !== n && ((w.k === 'rayo' || w.k === 'ult') && w.en > w.t && Math.hypot(w.x - yo.x, w.z - yo.z) < w.r + .3 || (w.k === 'proy' || w.k === 'hielo') && Math.hypot(w.x - yo.x, w.z - yo.z) < 2.4 || w.k === 'zona' && Math.hypot(w.x - yo.x, w.z - yo.z) < w.r));
  const s = pe ? 5 : el.st === 'atk' && el.fase < 2 ? 1 : el.st === 'guard' ? 2 : el.st === 'stun' || el.st === 'hit' || el.st === 'air' ? 3 : el.st === 'down' ? 4 : 0; return s * 3 + lejos(d);
}
const caro = (f) => f.verdad ? 60 : COSTO;
export class Ojo {
  constructor(n = 0) { this.n = n; this.t = Array(LARGO).fill(0); this.k = 0; this.ag = 0; }
  mira(c, i) {
    if (!i || c.listo || c.fin) return; const n = this.n, T = this.t, q = puntas(c, n), { yo } = q;
    if (yo.st === 'agarrado') { if (!this.ag) { this.ag = 1; T[ZA + 1]++; } if (i.T && this.ag === 1) { this.ag = 2; T[ZA]++; } } else this.ag = 0;
    if (!this.k) { this.x = situacion(c, n, q); this.d = lejos(q.d); this.a = ''; this.g = 0; this.ce = this.la = 0; this.pp = yo.es >= caro(yo); this.pu = yo.es >= ESMAX; this.pv = c.feDe(n) >= FE_VERDAD && !yo.verdadUsada; }
    for (const a of ['V', 'U', 'P1', 'P2', 'P3', 'T', 'D', 'H', 'L']) if (i[a] && !this.a) this.a = a; if (i.G) this.g++; this.ce += (i.mx || 0) * q.ux + (i.mz || 0) * q.uz; this.la += Math.abs((i.mx || 0) * q.uz - (i.mz || 0) * q.ux);
    if (++this.k < V) return; this.k = 0; const a = this.a, m = this.ce / V, l = this.la / V;
    if (this.pv) { T[VE + 1]++; if (a === 'V') T[VE]++; } if (this.pu) { T[UL + 1]++; if (a === 'U') T[UL]++; } if (this.pp) { T[PV + this.d]++; if (a[0] === 'P') T[PO + this.d * 3 + +a[1] - 1]++; }
    const s = SIM.includes(a) ? a : this.g >= V / 2 ? 'G' : Math.hypot(m, l) < .25 ? 'nada' : m > Math.abs(l) * .8 ? 'sigue' : m < -Math.abs(l) * .8 ? 'aleja' : 'ronda'; T[this.x * NS + SIM.indexOf(s)]++;
  }
}
// Lo nuevo pesa más: cuando la cuenta crece, lo viejo se va borrando
export function aprende(eco, t) { if (suma(t) < 20) return eco; eco.t = eco.t.map((v, k) => v + t[k]); eco.n++; if (suma(eco.t) > 6000) eco.t = eco.t.map(v => Math.round(v / 2)); return eco; }
const suma = (t) => { let s = 0; for (let k = 0; k < TB; k++) s += t[k]; return s; };
export class Eco {
  constructor(n, t, est, r = Math.random) { Object.assign(this, { n, t, r, k: 0, s: '', lado: 1, base: new Mente(n, .5, est, r) }); }
  fila(x) { const T = this.t, f = T.slice(x * NS, x * NS + NS), s = f.reduce((a, b) => a + b, 0); if (s >= 8 || x >= 18) return s >= 4 ? f : null; const b = x - x % 3, g = f.map((_, k) => T[b * NS + k] + T[(b + 1) * NS + k] + T[(b + 2) * NS + k]); return g.reduce((a, q) => a + q, 0) >= 8 ? g : null; }
  sortea(f) { let w = this.r() * f.reduce((a, b) => a + b, 0); for (let k = 0; k < f.length; k++) if ((w -= f[k]) < 0) return k; return 0; }
  vez(k) { return this.t[k + 1] ? this.r() < this.t[k] / this.t[k + 1] : 0; }
  piensa(c) {
    const i = { mx: 0, mz: 0 }, n = this.n; if (c.fin || c.listo) return i; const q = puntas(c, n), { yo, ux, uz } = q, T = this.t; let nuevo = 0;
    if (yo.st === 'agarrado' && yo.t === 6 && this.vez(ZA)) i.T = 1;
    if (--this.k <= 0) {
      this.k = V; nuevo = 1; if (this.r() < .12) this.lado *= -1; const d = lejos(q.d); this.s = '';
      if (c.feDe(n) >= FE_VERDAD && !yo.verdadUsada && this.vez(VE)) this.s = 'V'; else if (yo.es >= ESMAX && this.vez(UL)) this.s = 'U'; else if (yo.es >= caro(yo) && T[PV + d]) { const p = T.slice(PO + d * 3, PO + d * 3 + 3); if (this.r() < (p[0] + p[1] + p[2]) / T[PV + d]) this.s = 'P' + (this.sortea(p) + 1); }
      if (!this.s) { const f = this.fila(situacion(c, n, q)); this.s = f ? SIM[this.sortea(f)] : 'base'; }
    }
    const s = this.s; if (s === 'base') return { ...this.base.piensa(c), ...(i.T ? { T: 1 } : {}) };
    if (s === 'G') i.G = 1; else if (s === 'aleja') { i.mx = -ux; i.mz = -uz; } else if (s === 'ronda') { i.mx = -uz * this.lado; i.mz = ux * this.lado; } else if (s !== 'nada') { i.mx = ux; i.mz = uz; if (s === 'D') { i.mx = -uz * this.lado - ux * .4; i.mz = ux * this.lado - uz * .4; } if (nuevo && s !== 'sigue') i[s] = 1; }
    return i;
  }
}
// El retrato de cómo peleas: cuatro barras de 0 a 100 y un apodo. Los divisores son lo normal en 600 combates de la máquina
export function retrato(t) {
  const s = suma(t) || 1, q = (l) => l.reduce((a, k) => { for (let x = 0; x < CTX; x++) a += t[x * NS + SIM.indexOf(k)]; return a; }, 0) / s, pv = t[PV] + t[PV + 1] + t[PV + 2]; let po = 0; for (let k = 0; k < 9; k++) po += t[PO + k];
  const b = [q(['L', 'H', 'T']) / .4, q(['G', 'D']) / .3, q(['aleja', 'ronda']) / .4, (pv ? po / pv : 0) / .25], m = Math.max(...b); return { b: b.map(v => Math.round(Math.min(1, v) * 100)), a: m < .45 ? 4 : b.filter(v => v > m * .88).length > 2 ? 5 : b.indexOf(m) };
}
// ---------- Mandar y recibir. Lo que llega de afuera se arma de nuevo pieza por pieza: nada del texto pasa sin revisar ----------
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '!').replace(/=+$/, ''), de64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/!/g, '/')), c => c.charCodeAt(0)));
const nombre = (q) => String(q ?? '').replace(/[\p{C}<>&"']/gu, '').trim().slice(0, 16), de = (l, v) => l.includes(v) ? v : l[0], HEX = (v) => /^[0-9a-f]{6}$/i.test(v) ? v : '8a86a8', ent = (v, a, b) => Math.min(b, Math.max(a, Math.round(+v) || a));
export function limpiaDios(d) {
  if (!d || typeof d !== 'object') return null; const k = d.look || {}, s = [0, 1, 2, 3].map(i => ent(d.s?.[i], 1, 5)); while (s.reduce((a, b) => a + b) > 12) s[s.indexOf(Math.max(...s))]--;
  const look = Object.fromEntries(['cuerpo', 'cabeza', 'pelo', 'barba', 'corona', 'arma'].map(q => [q, de(PARTES[q], k[q])])); look.ex = PARTES.extra.filter(x => String(k.ex ?? '').includes(x)).join(''); for (const q of ['piel', 'ropa', 'metal', 'acento', 'brillo', 'colPelo']) look[q] = HEX(k[q]); look.esc = Math.min(1.14, Math.max(.92, +k.esc || 1));
  return { n: nombre(d.n) || 'Nadie', pan: 'tu', s, dog: de(DOGMAS, d.dog), est: de(['bravo', 'muro', 'brujo', 'trampa'], d.est), look, p: [0, 1, 2].map(i => { const t = de(PODERES, d.p?.[i]?.t ?? d.p?.[i]); return { t, n: NOMBRE_PODER[t] }; }), ult: TX.creas, ...TX.mio };
}
export const limpiaCuenta = (t) => Array.isArray(t) && t.length === LARGO ? t.map(v => ent(v, 0, 99999)) : null;
export function limpiaEco(e) {
  if (!e || typeof e !== 'object') return null; const t = limpiaCuenta(e.t); if (!t || suma(t) < 20) return null; const of = typeof e.d === 'string' && DIOSES.find(q => q.id === e.d), c = of ? null : limpiaDios(e.d); if (!of && !c) return null;
  const k = 'eco' + huella(nombre(e.q) + t.join()); if (c) c.id = k; return { k, q: nombre(e.q) || 'Nadie', d: of ? of.id : c, w: { ad: (Array.isArray(e.w?.ad) ? e.w.ad : []).filter(a => ADORNOS_L.some(q => q.id === a)).slice(0, 3), pal: PALETAS_L.some(q => q.id === e.w?.pal) ? e.w.pal : '' }, nv: ent(e.nv, 1, 100), f: ent(e.f, 1, 99999), t, g: ent(e.g, 0, 9999), p: ent(e.p, 0, 9999) };
}
export function escribeEco(eco, d, w, q, nv) { // cada cuenta cabe en dos letras
  const M = Math.max(1, Math.max(...eco.t) / 1295), t = eco.t.map(v => Math.round(v / M).toString(36).padStart(2, '0')).join(''), f = d.pan === 'tu' ? { n: d.n, s: d.s, dog: d.dog, est: d.est, look: d.look, p: d.p.map(p => p.t) } : d.id, x = b64(JSON.stringify({ q: nombre(q), d: f, w: { ad: w?.ad || [], pal: w?.pal || '' }, nv, f: eco.n, t })); return `GOTG1.${x}.${huella(x)}.`;
}
export function leeEco(tx) { // sirve pegado dentro de un mensaje; null si viene cortado o cambiado
  const m = /GOTG1\.([A-Za-z0-9!-]{40,9000})\.([0-9a-z]+)\./.exec(String(tx).replace(/\s+/g, '').slice(0, 60000)); if (!m || huella(m[1]) !== m[2]) return null; try { const j = JSON.parse(de64(m[1])); return limpiaEco({ ...j, g: 0, p: 0, t: String(j.t).match(/../g).map(v => parseInt(v, 36)) }); } catch { return null; }
}
