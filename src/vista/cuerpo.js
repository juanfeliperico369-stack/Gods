// Cuerpos hechos a mano por código: anillos que siguen los huesos (músculo continuo) + piezas (cascos, astas, armas). Una sola malla por figura.
import * as THREE from 'three';
import { material, materialLinea } from './tinta.js';

const LADO = { L: 1, R: -1 };
const HUESOS = [['cad', null, 0, 1.0, 0], ['esp', 'cad', 0, .14, 0], ['pec', 'esp', 0, .2, 0], ['cue', 'pec', 0, .27, 0], ['cab', 'cue', 0, .09, .01],
  ...['L', 'R'].flatMap(s => [['ho' + s, 'pec', .235 * LADO[s], .19, 0], ['co' + s, 'ho' + s, .03 * LADO[s], -.31, 0], ['ma' + s, 'co' + s, 0, -.29, 0], ['mu' + s, 'cad', .115 * LADO[s], -.03, 0], ['ro' + s, 'mu' + s, .02 * LADO[s], -.46, 0], ['pi' + s, 'ro' + s, 0, -.45, 0],
    ['hb' + s, 'pec', .2 * LADO[s], .04, -.09], ['cb' + s, 'hb' + s, .03 * LADO[s], -.3, 0], ['mb' + s, 'cb' + s, 0, -.28, 0], ['al' + s, 'pec', .1 * LADO[s], .1, -.15]]),
  ['ca1', 'pec', 0, .19, -.16], ['ca2', 'ca1', 0, -.55, -.02], ['t1', 'cad', 0, -.02, -.12], ['t2', 't1', 0, -.1, -.28], ['t3', 't2', 0, 0, -.32]];
export const IDX = Object.fromEntries(HUESOS.map((h, i) => [h[0], i]));
const BASE = {}; for (const [n, p, x, y, z] of HUESOS) { const q = p ? BASE[p] : [0, 0, 0]; BASE[n] = [q[0] + x, q[1] + y, q[2] + z]; }

class Malla {
  constructor() { this.p = []; this.n = []; this.s = []; this.c = []; this.i = []; this.si = []; this.sw = []; this.g = []; this.col = new THREE.Color(); }
  anillos(R, seg = 10, tapa = 3) { // R: [x,y,z,rx,rz,hueso1,hueso2,peso2,color,brillo]
    const b0 = this.p.length / 3, pos = [];
    const pon = (x, y, z, r) => { this.p.push(x, y, z); pos.push(new THREE.Vector3(x, y, z)); this.col.set(r[8]); this.c.push(this.col.r, this.col.g, this.col.b); this.si.push(IDX[r[5]], IDX[r[6] || r[5]], 0, 0); const w = r[7] || 0; this.sw.push(1 - w, w, 0, 0); this.g.push(r[9] || 0); };
    for (const r of R) for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2; pon(r[0] + Math.sin(a) * r[3], r[1], r[2] + Math.cos(a) * r[4], r); }
    const ind = []; const abajo = R[0][1] > R[R.length - 1][1];
    for (let j = 0; j < R.length - 1; j++) for (let k = 0; k < seg; k++) { const a = j * seg + k, b = j * seg + (k + 1) % seg, c = a + seg, d = b + seg; abajo ? ind.push(a, c, b, b, c, d) : ind.push(a, b, c, b, d, c); }
    const tapaEn = (j, arriba) => { const r = R[j], m = pos.length; pon(r[0], r[1], r[2], r); for (let k = 0; k < seg; k++) { const a = j * seg + k, b = j * seg + (k + 1) % seg; arriba ? ind.push(m, a, b) : ind.push(m, b, a); } };
    if (tapa & 1) tapaEn(0, abajo); if (tapa & 2) tapaEn(R.length - 1, !abajo);
    const N = pos.map(() => new THREE.Vector3()), u = new THREE.Vector3(), v = new THREE.Vector3();
    for (let t = 0; t < ind.length; t += 3) { const [a, b, c] = [ind[t], ind[t + 1], ind[t + 2]]; u.subVectors(pos[b], pos[a]); v.subVectors(pos[c], pos[a]); u.cross(v); N[a].add(u); N[b].add(u); N[c].add(u); }
    for (const q of N) { q.normalize(); this.n.push(q.x, q.y, q.z); this.s.push(q.x, q.y, q.z); }
    for (const t of ind) this.i.push(b0 + t); return this;
  }
  pieza(geo, hueso, m, color, brillo = 0) { // geometría de three, en coordenadas del hueso
    const g = geo.index ? geo : geo, b0 = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal, M = new THREE.Matrix4(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), B = BASE[hueso];
    const e = new THREE.Euler(...(m.r || [0, 0, 0]).map(x => x * Math.PI / 180)); const s = m.s === undefined ? [1, 1, 1] : Array.isArray(m.s) ? m.s : [m.s, m.s, m.s];
    M.compose(new THREE.Vector3(...(m.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(...s)); nm.getNormalMatrix(M);
    const sua = new Map(), key = []; this.col.set(color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const k = Math.round(v.x * 500) + ',' + Math.round(v.y * 500) + ',' + Math.round(v.z * 500); key.push(k); v.applyMatrix4(M); this.p.push(v.x + B[0], v.y + B[1], v.z + B[2]);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); if (!sua.has(k)) sua.set(k, new THREE.Vector3()); sua.get(k).add(v);
      this.c.push(this.col.r, this.col.g, this.col.b); this.si.push(IDX[hueso], 0, 0, 0); this.sw.push(1, 0, 0, 0); this.g.push(brillo);
    }
    for (const k of key) { const q = sua.get(k); const l = q.length() || 1; this.s.push(q.x / l, q.y / l, q.z / l); }
    const inv = M.determinant() < 0; const id = g.index ? Array.from(g.index.array) : [...Array(P.count).keys()];
    for (let t = 0; t < id.length; t += 3) inv ? this.i.push(b0 + id[t], b0 + id[t + 2], b0 + id[t + 1]) : this.i.push(b0 + id[t], b0 + id[t + 1], b0 + id[t + 2]);
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('suave', f(this.s, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('brillo', f(this.g, 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', f(this.sw, 4)); g.setIndex(this.i); return g;
  }
}
const G = {}; const geo = (k, f) => G[k] ||= f();
export const bola = () => geo('b', () => new THREE.SphereGeometry(1, 12, 9)), cono = (n = 8) => geo('c' + n, () => new THREE.ConeGeometry(1, 1, n)), cil = (n = 10) => geo('l' + n, () => new THREE.CylinderGeometry(1, 1, 1, n)), caja = () => geo('k', () => new THREE.BoxGeometry(1, 1, 1)), aro = (t = .12) => geo('o' + t, () => new THREE.TorusGeometry(1, t, 6, 20));
export const mezcla = (a, b, t) => '#' + new THREE.Color(a[0] === '#' ? a : '#' + a).lerp(new THREE.Color(b[0] === '#' ? b : '#' + b), t).getHexString(THREE.SRGBColorSpace);
const H = (c) => c[0] === '#' ? c : '#' + c;

export function creaCuerpo(look, o = {}) {
  const L = { ...look, ...(o.piel || {}) }, m = new Malla(), ex = L.ex, piel = H(L.piel), ropa = H(L.ropa), metal = H(L.metal), ac = H(L.acento), br = H(L.brillo), osc = mezcla(piel, '#1a0f2e', .28);
  const T = L.cuerpo, fem = T === 'f' || (T === 's' && L.id !== 'tiamat'), W = T === 'g' ? 1.24 : T === 'm' ? 1.08 : T === 'd' ? .84 : T === 't' ? .92 : .8, tun = T === 't' || ex.includes('r'), sier = T === 's', nube = T === 'n';
  const manga = tun ? ropa : null, calza = !tun && !sier && !ex.includes('k') && !['maquina', 'cthulhu'].includes(L.id), muslo = tun ? ropa : calza ? mezcla(ropa, '#1a0f2e', .34) : piel; // nadie sale sin ropa: el que no lleva faldón lleva calzas
  if (!nube) {
    // Tronco: pecho ancho, cintura marcada
    const pc = fem || tun ? ropa : piel, C = fem ? .72 : .88;
    m.anillos([[0, .93, 0, .15 * W * (fem ? 1.22 : 1), .115 * W, 'cad', 0, 0, ropa], [0, 1.02, 0, .172 * W * (fem ? 1.15 : 1), .125 * W, 'cad', 0, 0, ropa], [0, 1.1, 0, .16 * W * C * 1.08, .11 * W, 'cad', 'esp', .5, metal], [0, 1.15, 0, .152 * W * C * 1.08, .108 * W, 'esp', 0, 0, metal],
      [0, 1.19, .005, .155 * W * C * 1.08, .11 * W, 'esp', 0, 0, fem ? piel : pc], [0, 1.3, .01, .2 * W, .132 * W, 'esp', 'pec', .6, pc], [0, 1.41, .015, .252 * W, .15 * W, 'pec', 0, 0, pc], [0, 1.5, .01, .268 * W, .145 * W, 'pec', 0, 0, pc], [0, 1.565, -.005, .2 * W, .11 * W, 'pec', 0, 0, pc], [0, 1.61, -.01, .085 * W, .08 * W, 'pec', 'cue', .5, piel], [0, 1.72, .005, .068 * Math.max(1, W * .95), .07, 'cue', 0, 0, piel]], 14);
    if (!fem && !tun) { for (const s of [1, -1]) { m.pieza(bola(), 'pec', { p: [.105 * W * s, .07, .105 * W], s: [.118 * W, .078, .055] }, piel); for (let k = 0; k < 3; k++) m.pieza(bola(), 'esp', { p: [.043 * W * s, .16 - k * .058, .098 * W], s: [.036 * W, .026, .022] }, piel); } }
    if (fem) for (const s of [1, -1]) m.pieza(bola(), 'pec', { p: [.078 * s, .045, .1], s: [.082, .078, .07] }, ropa);
    m.pieza(bola(), 'esp', { p: [0, -.02, .125 * W], s: [.045, .045, .02] }, ac, .35);
    // Brazos (y brazos de más)
    const brazo = (h, c, a, s, k, esc) => {
      const B = BASE[h], A = W * esc * (fem ? .8 : 1), x = B[0], y = B[1], z = B[2], cl = manga || piel;
      m.anillos([[x - s * .02, y + .075, z, .055 * A, .055 * A, h, 'pec', .5, cl], [x + s * .015, y + .045, z, .092 * A, .09 * A, h, 'pec', .15, cl], [x + s * .025, y - .03, z, .098 * A, .094 * A, h, 0, 0, cl], [x + s * .02, y - .11, z, .076 * A, .078 * A, h, 0, 0, cl], [x + s * .025, y - .19, z + .01, .08 * A, .084 * A, h, 0, 0, cl], [x + s * .03, y - .28, z, .058 * A, .06 * A, h, c, .35, cl],
        [x + s * .03, y - .33, z, .058 * A, .06 * A, c, h, .25, cl], [x + s * .032, y - .4, z, .073 * A, .07 * A, c, 0, 0, cl], [x + s * .03, y - .47, z, .062 * A, .058 * A, c, 0, 0, k ? metal : cl], [x + s * .03, y - .57, z, .046 * A, .046 * A, c, 0, 0, k ? metal : cl], [x + s * .03, y - .605, z, .04 * A, .042 * A, a, 0, 0, piel]], 10);
      const gu = L.arma === 'guantes' ? 1.75 : L.arma === 'puños' ? 1.4 : 1;
      m.pieza(bola(), a, { p: [0, -.055, .008], s: [.052 * A * gu, .068 * A * gu, .06 * A * gu] }, gu > 1.5 ? '#c42a2a' : gu > 1 ? metal : piel, 0); if (gu < 1.5) m.pieza(bola(), a, { p: [-s * .035 * A, -.04, .045], s: [.02 * A, .036 * A, .02 * A] }, piel);
      if (L.arma === 'garras') for (let q = -1; q < 2; q++) m.pieza(cono(5), a, { p: [q * .03, -.15, .045], r: [165, 0, 0], s: [.014, .13, .014] }, metal, .2);
    };
    for (const s of ['L', 'R']) { brazo('ho' + s, 'co' + s, 'ma' + s, LADO[s], 1, 1); if (ex.includes('B')) brazo('hb' + s, 'cb' + s, 'mb' + s, LADO[s], 1, .86); }
    if (ex.includes('h')) for (const s of ['L', 'R']) { m.pieza(bola(), 'ho' + s, { p: [LADO[s] * .03, .05, 0], s: [.13 * W, .09, .13 * W], r: [0, 0, -14 * LADO[s]] }, metal); m.pieza(cono(6), 'ho' + s, { p: [LADO[s] * .09, .13, 0], s: [.035, .12, .035], r: [0, 0, -40 * LADO[s]] }, metal); }
    // Piernas, o cola de serpiente
    if (!sier) for (const s of ['L', 'R']) {
      const S = LADO[s], B = BASE['mu' + s], h = 'mu' + s, r = 'ro' + s, f = 'pi' + s, A = W * (fem ? 1.06 : 1), x = B[0], y = B[1], bota = ex.includes('k') || calza || T === 'm' ? metal : piel;
      m.anillos([[x - S * .02, y + .03, 0, .105 * A, .11 * A, 'cad', h, .4, ropa], [x, y - .06, 0, .115 * A, .122 * A, h, 'cad', .2, muslo], [x + S * .008, y - .2, .005, .102 * A, .11 * A, h, 0, 0, muslo], [x + S * .018, y - .36, .005, .074 * A, .078 * A, h, 0, 0, muslo], [x + S * .02, y - .44, .012, .066 * A, .07 * A, h, r, .4, muslo],
        [x + S * .02, y - .5, .01, .062 * A, .066 * A, r, h, .2, muslo], [x + S * .02, y - .6, -.014, .073 * A, .084 * A, r, 0, 0, bota], [x + S * .02, y - .75, -.004, .052 * A, .056 * A, r, 0, 0, bota], [x + S * .02, y - .88, 0, .042 * A, .046 * A, r, f, .4, bota]], 10);
      m.pieza(bola(), f, { p: [0, -.04, .055], s: [.056 * A, .044, .125 * A] }, bota); if (bota === metal) m.pieza(bola(), r, { p: [0, .0, .05 * A], s: [.06 * A, .07, .045 * A] }, ac);
    } else {
      const R = []; const N = 26; for (let k = 0; k <= N; k++) { const t = k / N, a = Math.max(0, t - .22) * 9.2, q = t < .22 ? 0 : .52 * (1 - (t - .22) * .75); const w = (.185 * (1 - t * .92) + .012) * (t < .1 ? .92 : 1.12); R.push([Math.sin(a) * q - 0, Math.max(w * .8, .98 - t * 4.2), t < .22 ? -t * .5 : -.11 - .52 + Math.cos(a) * q, w, w, t < .16 ? 'cad' : 'cad', 0, 0, k % 4 === 3 ? ac : L.ropa ? mezcla(piel, ropa, .55) : piel]); }
      // La cola va acostada: cada anillo es una esfera aplastada encadenada, así la tinta la recorta como una sola curva
      m.anillos(R.slice(0, 7), 12, 1); for (let k = 6; k < R.length; k++) { const r = R[k]; m.pieza(bola(), 'cad', { p: [r[0], r[1] - 1, r[2]], s: [r[3] * 1.05, r[3] * .86, r[3] * 1.25], r: [0, k * 20, 0] }, r[8]); }
    }
    // Falda, túnica, capa
    if (tun) m.anillos([[0, 1.1, 0, .17 * W, .13 * W, 'cad', 0, 0, ropa], [0, .8, 0, .235 * W, .2 * W, 'cad', 0, 0, ropa], [0, .45, 0, .3 * W, .27 * W, 'cad', 0, 0, ropa], [0, .12, 0, .38 * W, .35 * W, 'cad', 0, 0, ropa], [0, .07, 0, .39 * W, .36 * W, 'cad', 0, 0, metal], [0, .04, 0, .37 * W, .34 * W, 'cad', 0, 0, metal]], 14, 0);
    if (ex.includes('k')) { const n = 9; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; m.pieza(caja(), Math.abs(Math.sin(a)) > .35 ? (Math.sin(a) > 0 ? 'muL' : 'muR') : 'cad', { p: Math.abs(Math.sin(a)) > .35 ? [Math.sin(a) * .16 * W - (Math.sin(a) > 0 ? .115 : -.115), -.12, Math.cos(a) * .135 * W] : [0, -.15, Math.cos(a) * .15 * W], s: [.115 * W, .3, .025], r: [-Math.cos(a) * 9, a * 57.3, 0] }, k % 2 ? ropa : ac); } m.pieza(aro(.16), 'cad', { p: [0, .06, 0], s: [.165 * W, .125 * W, .16], r: [90, 0, 0] }, metal); }
    if (ex.includes('c')) { m.anillos([[0, 1.55, -.13, .2 * W, .035, 'ca1', 'pec', .5, ropa], [0, 1.3, -.19, .27 * W, .04, 'ca1', 0, 0, ropa], [0, 1.0, -.2, .31 * W, .04, 'ca1', 'ca2', .5, ropa], [0, .65, -.21, .35 * W, .045, 'ca2', 0, 0, ropa], [0, .3, -.23, .38 * W, .04, 'ca2', 0, 0, ac]], 12); }
    if (ex.includes('e')) { m.pieza(cil(20), 'coL', { p: [.09, -.17, .03], s: [.36, .05, .36], r: [0, 0, 90] }, metal); m.pieza(cil(20), 'coL', { p: [.12, -.17, .03], s: [.27, .03, .27], r: [0, 0, 90] }, ropa); m.pieza(bola(), 'coL', { p: [.14, -.17, .03], s: [.05, .09, .09] }, br, .4); }
    if (ex.includes('t')) { const cola = T === 'd' && L.cabeza !== 'mono' ? ac : piel; m.anillos([[0, .98, -.1, .03, .03, 't1', 0, 0, cola], [0, .93, -.24, .04, .04, 't1', 't2', .5, cola], [0, .88, -.4, .045, .045, 't2', 0, 0, cola], [0, .87, -.56, .05, .05, 't2', 't3', .5, cola], [0, .87, -.72, .06, .06, 't3', 0, 0, cola]].map((r, i, a) => { return r; }), 8); m.pieza(bola(), 't3', { p: [0, 0, -.14], s: [.06, .06, .12] }, metal); }
  } else {
    // Sin cuerpo: una columna de nube y fuego
    for (let k = 0; k < 15; k++) { const t = k / 14, a = k * 2.4, h = t < .3 ? 'cad' : t < .55 ? 'esp' : 'pec', y = .12 + t * 1.55 - (BASE[h][1]); const w = .3 - Math.abs(t - .55) * .22; m.pieza(bola(), h, { p: [Math.sin(a) * .13, y, Math.cos(a) * .13], s: [w, w * .82, w] }, k % 3 ? ropa : piel, k % 3 ? .05 : .9); }
    for (const s of ['L', 'R']) for (const [h, w] of [['ho', .15], ['co', .12], ['ma', .13]]) m.pieza(bola(), h + s, { p: [0, -.05, 0], s: w }, h === 'ma' ? br : ropa, h === 'ma' ? 1 : .1);
  }
  if (ex.toLowerCase().includes('a')) for (const s of ['L', 'R']) { const S = LADO[s], osa = ex.includes('A'); for (let k = 0; k < (osa ? 5 : 8); k++) { const a = osa ? 60 - k * 30 : 72 - k * 17, l = osa ? .95 - k * .07 : .95 - k * .065; const r = a * Math.PI / 180; m.pieza(osa ? cono(4) : bola(), 'al' + s, { p: [S * Math.cos(r) * l * .56, Math.sin(r) * l * .56 + .12, -.05 - k * .012], s: osa ? [.12, l, .015] : [.085, l * .5, .02], r: [0, 0, S * (a - 90)] }, osa ? (k % 2 ? ropa : ac) : k % 3 === 2 ? ac : ropa); } }
  cabeza(m, L, { piel, ropa, metal, ac, br, osc, W, fem });
  arma(m, L, { piel, ropa, metal, ac, br, W });
  if (ex.includes('z') && !nube) m.pieza(aro(.04), 'cad', { p: [0, -.93, 0], s: [.42, .42, .42], r: [90, 0, 0] }, br, 1);
  // Bendición del jugador: aureolas y máscaras de la tienda
  for (const c of o.adornos || []) ADORNOS[c]?.(m, { metal, ac, br, ropa });
  const g = m.geo(), zona = (() => { const q = [piel, metal].map(c => new THREE.Color(c)), a = g.attributes.color, z = new Float32Array(a.count); for (let i = 0; i < a.count; i++) z[i] = q.findIndex(c => Math.abs(c.r - a.getX(i)) + Math.abs(c.g - a.getY(i)) + Math.abs(c.b - a.getZ(i)) < 1e-4) + 1; return z; })(); g.setAttribute('mater', new THREE.BufferAttribute(zona, 1)); const bones = HUESOS.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; });
  HUESOS.forEach(([n, p, x, y, z], i) => { bones[i].position.set(x, y, z); if (p) bones[IDX[p]].add(bones[i]); });
  const grupo = new THREE.Group(), mat = material(), lin = materialLinea(), malla = new THREE.SkinnedMesh(g, mat), borde = new THREE.SkinnedMesh(g, lin); malla.add(bones[0]); malla.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(bones); malla.bind(sk); borde.bind(sk, malla.bindMatrix); malla.frustumCulled = borde.frustumCulled = false; malla.layers.enable(1); grupo.add(malla, borde); grupo.scale.setScalar(L.esc);
  mat.uniforms.uBrillo.value.set(br);
  return { grupo, malla, borde, mat, lin, huesos: Object.fromEntries(bones.map(b => [b.name, b])), base: Object.fromEntries(HUESOS.map(h => [h[0], h.slice(2)])), look: L, nube, sier, libera() { g.dispose(); mat.dispose(); lin.dispose(); sk.dispose(); } };
}

function cabeza(m, L, q) {
  const { piel, ropa, metal, ac, br, osc, fem } = q, h = 'cab', P = (g, x, c, b) => m.pieza(g, h, x, c, b), dos = (f) => { f(1); f(-1); };
  const K = L.cabeza, blanco = '#f6f1ff', tinta = '#17102b', pelo = L.colPelo ? H(L.colPelo) : ({ hel: '#d8e4f4', izanami: '#1a1020', zeus: '#e8e6f4', viracocha: '#d8d8e0', odin: '#a9aeb8', perun: '#c8ccd4', yaga: '#b8b4a8', cernunnos: '#5a3a20', thor: '#c8642a', ulf: '#a8662a', miguel: '#d8a03a', maui: '#1a1420', rangda: '#e8e4dc', mohan: '#3a2416' })[L.id] || '#1c1426';
  const ojos = (y = .11, z = .1, w = .044, e = .3) => dos(s => { P(bola(), { p: [.043 * s, y, z], s: [.027, .016, .018], r: [0, 0, 14 * s] }, blanco, .15); P(bola(), { p: [.041 * s, y - .001, z + .012], s: [.012, .015, .01] }, L.id === 'nadie' ? br : br, e + .5); P(caja(), { p: [.045 * s, y + .03, z + .006], s: [.056, .013, .022], r: [0, 0, 17 * s] }, pelo); });
  if (['hum', 'luchador', 'craneo', 'mono', 'mascara'].includes(K) || !K) {
    const c = K === 'luchador' ? metal : K === 'mascara' ? ropa : piel;
    P(bola(), { p: [0, .13, -.012], s: [.108, .122, .122] }, c); P(bola(), { p: [0, .045, .022], s: [fem ? .066 : .08, .068, .082] }, c);
    if (K === 'craneo') { dos(s => { P(bola(), { p: [.042 * s, .115, .092], s: [.033, .035, .02] }, tinta); P(bola(), { p: [.042 * s, .115, .108], s: .012 }, br, 1); P(bola(), { p: [.06 * s, .055, .07], s: [.03, .022, .03] }, c); }); P(cono(4), { p: [0, .07, .108], s: [.014, .035, .01] }, tinta); for (let k = -3; k < 4; k++) P(caja(), { p: [k * .014, .012, .1 - Math.abs(k) * .004], s: [.011, .03, .01] }, blanco); }
    else {
      ojos(); if (K !== 'mono') P(cono(4), { p: [0, .082, .118], s: [.017, .06, .024], r: [-14, 45, 0] }, c); P(bola(), { p: [0, .028, .096], s: [.03, .007, .012] }, K === 'mascara' ? ac : '#5a1a2a'); dos(s => P(bola(), { p: [.106 * s, .09, -.01], s: [.014, .032, .022] }, c));
      if (K === 'mono') { P(bola(), { p: [0, .045, .075], s: [.062, .046, .052] }, '#f0c8a0'); dos(s => P(bola(), { p: [.12 * s, .12, -.01], s: [.03, .045, .016] }, '#f0c8a0')); P(bola(), { p: [0, .115, .07], s: [.075, .04, .04] }, '#e8604a'); ojos(.118, .108, .04, .6); P(aro(.12), { p: [0, .175, 0], s: [.118, .13, .12], r: [80, 0, 0] }, metal, .3); }
      if (K === 'mascara') { dos(s => { P(bola(), { p: [.045 * s, .115, .1], s: [.036, .036, .022] }, blanco); P(bola(), { p: [.045 * s, .112, .118], s: .015 }, br, .9); P(cono(5), { p: [.028 * s, -.01, .115], s: [.011, .06, .011], r: [s > 0 ? 5 : -5, 0, 180 * 0] }, blanco); P(cono(5), { p: [.05 * s, .035, .105], s: [.011, -.05, .011] }, blanco); }); P(bola(), { p: [0, .01, .09], s: [.062, .03, .03] }, '#7a1020'); }
      if (K === 'luchador') { dos(s => P(bola(), { p: [.045 * s, .11, .088], s: [.042, .032, .02], r: [0, 0, 20 * s] }, ac)); ojos(); P(cono(4), { p: [0, .2, .07], s: [.04, .09, .02], r: [20, 0, 180] }, ac); }
    }
  } else if (['halcon', 'chacal', 'set', 'leon', 'serp', 'murci', 'coyote'].includes(K)) {
    P(bola(), { p: [0, .12, -.01], s: [.108, .115, .12] }, piel);
    if (K === 'halcon') { P(cono(6), { p: [0, .075, .14], s: [.036, .12, .042], r: [112, 0, 0] }, metal); dos(s => P(bola(), { p: [.075 * s, .07, .06], s: [.022, .05, .02], r: [20, 0, 10 * s] }, tinta)); }
    if (K === 'chacal' || K === 'coyote' || K === 'set') { const lar = K === 'set' ? .2 : .17; P(cono(7), { p: [0, .075, .08 + lar * .5], s: [.05, lar + .05, .046], r: [K === 'set' ? 108 : 96, 0, 0] }, piel); P(bola(), { p: [0, K === 'set' ? .03 : .078, .1 + lar], s: .017 }, tinta); dos(s => P(K === 'set' ? caja() : cono(5), { p: [.06 * s, K === 'set' ? .28 : .27, -.02], s: K === 'set' ? [.042, .15, .02] : [.035, K === 'chacal' ? .2 : .13, .024], r: [0, 0, -8 * s] }, piel)); if (K === 'coyote') P(bola(), { p: [0, .045, .1], s: [.05, .035, .09] }, blanco); }
    if (K === 'leon') { P(bola(), { p: [0, .055, .095], s: [.055, .045, .05] }, '#f4dcae'); P(bola(), { p: [0, .078, .142], s: [.018, .012, .012] }, tinta); dos(s => P(bola(), { p: [.08 * s, .225, -.01], s: [.034, .036, .02] }, piel)); for (let k = 0; k < 11; k++) { const a = k / 10 * Math.PI * 1.5 - Math.PI * .75; P(bola(), { p: [Math.sin(a) * .125, .1 + Math.cos(a) * .1, -.06], s: [.05, .06, .06] }, mezcla(piel, '#7a3a1a', .5)); } }
    if (K === 'serp') { P(bola(), { p: [0, .07, .1], s: [.075, .042, .13] }, piel); P(bola(), { p: [0, .035, .09], s: [.066, .022, .11] }, mezcla(piel, '#f4e8c0', .5)); dos(s => P(cono(5), { p: [.035 * s, .03, .19], s: [.01, -.05, .01] }, blanco)); P(cono(4), { p: [0, .045, .28], s: [.008, .12, .008], r: [95, 0, 0] }, '#e0304a'); }
    if (K === 'murci') { P(bola(), { p: [0, .07, .09], s: [.05, .042, .05] }, piel); P(cono(4), { p: [0, .13, .14], s: [.03, .09, .012] }, ac); dos(s => { P(cono(5), { p: [.085 * s, .27, -.02], s: [.055, .2, .02], r: [0, 0, -18 * s] }, piel); P(cono(5), { p: [.02 * s, .025, .13], s: [.009, -.045, .009] }, blanco); }); }
    dos(s => { P(bola(), { p: [.058 * s, .135, .082], s: [.026, .02, .022], r: [0, 25 * s, 16 * s] }, tinta); P(bola(), { p: [.06 * s, .136, .098], s: [.014, .013, .012] }, br, 1); });
  } else if (K === 'pulpo') { P(bola(), { p: [0, .17, -.05], s: [.15, .18, .18] }, piel); dos(s => { P(bola(), { p: [.085 * s, .12, .085], s: [.036, .028, .03], r: [0, 0, -20 * s] }, br, 1); }); for (let k = 0; k < 9; k++) { const x = (k - 4) * .024; for (let j = 0; j < 4; j++) P(bola(), { p: [x * (1 + j * .25), .02 - j * .07, .1 + (j % 2) * .025 - Math.abs(k - 4) * .008], s: [.022 - j * .003, .042, .022 - j * .003] }, k % 2 ? piel : osc); } }
  else if (K === 'moneda') { P(cil(24), { p: [0, .16, 0], s: [.2, .06, .2], r: [90, 0, 0] }, metal, .12); P(aro(.1), { p: [0, .16, .03], s: [.165, .165, .1] }, piel); dos(s => P(caja(), { p: [.06 * s, .2, .04], s: [.05, .014, .02], r: [0, 0, 18 * s] }, tinta)); dos(s => P(bola(), { p: [.06 * s, .17, .036], s: [.02, .022, .014] }, tinta)); P(aro(.14), { p: [0, .12, .036], s: [.05, .035, .06] }, tinta); }
  else if (K === 'maquina') { P(caja(), { p: [0, .12, 0], s: [.2, .22, .2] }, metal); P(caja(), { p: [0, .13, .1], s: [.17, .13, .02] }, tinta); P(bola(), { p: [0, .13, .11], s: [.045, .045, .015] }, br, 1); dos(s => { P(cil(6), { p: [.075 * s, .27, 0], s: [.008, .1, .008] }, metal); P(bola(), { p: [.075 * s, .33, 0], s: .02 }, br, 1); }); }
  else if (K === 'llama') { for (let k = 0; k < 9; k++) { const a = k * 2.4; P(cono(6), { p: [Math.sin(a) * .06, .12 + (k % 3) * .07, Math.cos(a) * .06], s: [.09, .28 + (k % 3) * .1, .09] }, k % 2 ? br : ac, 1); } }
  else if (K === 'vacio') { P(bola(), { p: [0, .12, 0], s: [.115, .15, .125] }, tinta); P(aro(.05), { p: [0, .12, .07], s: [.09, .12, .1] }, blanco, 1); for (let k = 0; k < 7; k++) { const a = k * .9; P(bola(), { p: [Math.sin(a) * .22, .14 + Math.cos(a) * .22, -.02], s: .012 }, blanco, 1); } }
  // Pelo
  const p = L.pelo;
  if (p && p !== 'calvo') {
    const cubre = ['casco', 'casco2', 'kabuto', 'oso', 'nemes', 'panuelo'].includes(L.corona);
    if (!cubre && !['serpientes', 'fuego', 'plumas'].includes(p)) { P(bola(), { p: [0, .155, -.032], s: [.121, .121, .126] }, pelo); P(bola(), { p: [0, .215, .035], s: [.092, .045, .075], r: [18, 0, 0] }, pelo); }
    if (p === 'largo' || p === 'melena' || p === 'trenzas') { const n = p === 'melena' ? 11 : 8, l = p === 'melena' ? 3 : 5; for (let k = 0; k < n; k++) { const a = (k / (n - 1) - .5) * 3.9; for (let j = 0; j < l; j++) P(bola(), { p: [Math.sin(a) * (.112 + j * (p === 'melena' ? .022 : .006)), .13 - j * .07 + (p === 'melena' ? .02 : 0), -Math.cos(a) * .112 - .02 - j * .008], s: p === 'trenzas' ? [.022, .04, .022] : [.042, .06, .036] }, j === l - 1 && p === 'trenzas' ? metal : pelo); } }
    if (p === 'mono') { P(bola(), { p: [0, .29, -.03], s: [.055, .06, .055] }, pelo); P(aro(.25), { p: [0, .25, -.03], s: [.045, .045, .06], r: [90, 0, 0] }, metal); }
    if (p === 'puas') for (let k = 0; k < 14; k++) { const a = k * 2.4, r = .02 + (k / 14) * .1; P(cono(5), { p: [Math.sin(a) * r * .95, .25 - r * .5, Math.cos(a) * r - .03], s: [.032, .15, .032], r: [Math.cos(a) * r * 620, 0, -Math.sin(a) * r * 620] }, pelo); }
    if (p === 'serpientes') for (let k = 0; k < 13; k++) { const a = k * 2.4, r = .03 + (k / 13) * .095; for (let j = 0; j < 4; j++) P(bola(), { p: [Math.sin(a) * (r + j * .032) + Math.sin(j * 2 + k) * .014, .22 - r * .5 + j * .034 - j * j * .008 * (r * 9), Math.cos(a) * (r + j * .03) - .03], s: j === 3 ? [.024, .02, .03] : [.021, .027, .021] }, j % 2 ? mezcla(piel, '#1a3a2a', .5) : ropa); }
    if (p === 'fuego') for (let k = 0; k < 16; k++) { const a = k * 2.4, r = .02 + (k / 16) * .11; P(cono(5), { p: [Math.sin(a) * r, .24 - r * .9, Math.cos(a) * r * .8 - .06], s: [.042, .2, .042], r: [Math.cos(a) * r * 300 - 25, 0, -Math.sin(a) * r * 420] }, k % 3 ? ac : br, .8); }
    if (p === 'plumas') for (let k = 0; k < 9; k++) { const a = (k / 8 - .5) * 3.4; P(bola(), { p: [Math.sin(a) * .19, .16 + Math.cos(a) * .16, -.05], s: [.028, .11, .012], r: [0, 0, -a * 57] }, [ropa, ac, metal][k % 3]); }
  }
  // Barba
  if (L.barba) { const lar = L.barba === 'larga'; P(bola(), { p: [0, .0, .06], s: [.078, .05, .055] }, pelo); dos(s => P(bola(), { p: [.072 * s, .05, .035], s: [.022, .055, .04] }, pelo)); dos(s => P(bola(), { p: [.024 * s, .048, .108], s: [.03, .012, .016], r: [0, 0, -16 * s] }, pelo)); if (lar) { P(cono(8), { p: [0, -.1, .066], s: [.074, -.2, .05] }, pelo); P(aro(.3), { p: [0, -.13, .066], s: [.036, .03, .05], r: [90, 0, 0] }, metal); } }
  // Lo que llevan en la cabeza
  const c = L.corona, brk = (n, f) => { for (let k = 0; k < n; k++) f(k, k / n * Math.PI * 2); };
  if (c === 'laurel') brk(12, (k, a) => k !== 0 && P(bola(), { p: [Math.sin(a) * .125, .19, Math.cos(a) * .125 - .02], s: [.014, .034, .024], r: [30, a * 57, 0] }, metal, .1));
  if (c === 'corona') { P(aro(.2), { p: [0, .2, -.015], s: [.122, .13, .13], r: [84, 0, 0] }, metal); brk(8, (k, a) => P(cono(4), { p: [Math.sin(a) * .122, .26, Math.cos(a) * .125 - .02], s: [.022, k % 2 ? .09 : .14, .022] }, metal)); P(bola(), { p: [0, .205, .118], s: .02 }, br, .8); }
  if (c === 'casco' || c === 'casco2') { P(bola(), { p: [0, .15, -.015], s: [.134, .14, .145] }, metal); dos(s => P(caja(), { p: [.08 * s, .06, .06], s: [.03, .14, .07], r: [0, 18 * s, 0] }, metal)); P(caja(), { p: [0, .13, .125], s: [.018, .13, .02] }, metal); dos(s => { P(bola(), { p: [.046 * s, .115, .118], s: [.03, .016, .014], r: [0, 0, 12 * s] }, tinta); P(bola(), { p: [.046 * s, .115, .13], s: [.012, .01, .01] }, br, 1); }); for (let k = 0; k < 9; k++) { const a = (k / 8 - .28) * 2.6; c === 'casco' ? P(caja(), { p: [0, .16 + Math.cos(a) * .19, -Math.sin(a) * .2], s: [.034, .1, .07], r: [-a * 57, 0, 0] }, ac) : P(caja(), { p: [(k - 4) * .04, .31 - Math.abs(k - 4) * .012, -.01], s: [.036, .09, .03], r: [0, 0, -(k - 4) * 6] }, ac); } }
  if (c === 'nemes') { P(bola(), { p: [0, .15, -.03], s: [.13, .13, .13] }, metal); dos(s => { for (let j = 0; j < 5; j++) P(caja(), { p: [(.115 + j * .006) * s, .1 - j * .055, -.005 + j * .014], s: [.05, .05, .12] }, j % 2 ? ac : metal); }); P(cono(5), { p: [0, .25, .1], s: [.02, .08, .02], r: [20, 0, 0] }, ac); }
  if (c === 'disco') { P(cil(24), { p: [0, .36, -.03], s: [.13, .03, .13], r: [90, 0, 0] }, ac, .55); P(aro(.1), { p: [0, .36, -.03], s: [.15, .15, .12] }, metal, .2); if (L.cabeza === 'hum') brk(12, (k, a) => P(cono(4), { p: [Math.sin(a) * .19, .36 + Math.cos(a) * .19, -.03], s: [.016, .07, .01], r: [0, 0, -a * 57] }, metal, .3)); }
  if (c === 'cuernos') dos(s => { for (let i = 0; i < 12; i++) { const j = i * .42; P(bola(), { p: [(.085 + j * .034 - j * j * .003) * s, .22 + j * j * .012 + j * .012, -.01], s: [.036 - j * .006, .036 - j * .005, .034 - j * .006] }, i % 3 === 2 ? ac : metal); } });
  if (c === 'astas') dos(s => { for (let j = 0; j < 7; j += .5) P(bola(), { p: [(.06 + j * .04) * s, .24 + j * .055, -.03 + Math.sin(j) * .01], s: [.022 - j * .0015, .045, .022 - j * .0015], r: [0, 0, -35 * s] }, metal); for (const [j, w] of [[2, .16], [4, .15], [6, .11]]) P(cono(5), { p: [(.06 + j * .04 + .01) * s, .26 + j * .055 + w * .4, .01], s: [.018, w, .018], r: [16, 0, 8 * s] }, metal); });
  if (c === 'plumas') { for (let k = 0; k < 13; k++) { const a = (k / 12 - .5) * 2.7; P(bola(), { p: [Math.sin(a) * .25, .17 + Math.cos(a) * .25, -.07], s: [.03, .16, .012], r: [0, 0, -a * 57] }, [ropa, ac, metal, br][k % 4]); } P(aro(.2), { p: [0, .19, -.015], s: [.122, .13, .14], r: [80, 0, 0] }, metal); }
  if (c === 'plumas2') dos(s => { for (let j = 0; j < 9; j++) P(bola(), { p: [(.03 + j * .016) * s, .27 + j * .045 - j * j * .0022, -.02 - j * j * .0062], s: [.013, .034, .016], r: [-j * 8, 0, 0] }, j === 8 ? ac : '#c42a2a'); });
  if (c === 'halo') { P(aro(.07), { p: [0, .2, -.16], s: [.24, .24, .2] }, br, 1); brk(12, (k, a) => P(cono(4), { p: [Math.sin(a) * .3, .2 + Math.cos(a) * .3, -.16], s: [.014, .08, .01], r: [0, 0, -a * 57] }, metal, .5)); }
  if (c === 'luna') { for (let j = 0; j < 7; j++) { const a = (j / 6 - .5) * 2.6; P(bola(), { p: [.09 + Math.sin(a) * .065, .3 - Math.cos(a) * .06, .05], s: [.016 - Math.abs(j - 3) * .003, .018, .012] }, blanco, 1); } P(bola(), { p: [0, .165, .108], s: [.012, .026, .012] }, ac, 1); }
  if (c === 'sombrero' || c === 'sombrero2') { const od = L.id === 'odin', cc = c === 'sombrero2' ? '#1a1a1a' : ropa; P(cil(18), { p: [0, .22, -.01], s: [od ? .26 : .2, .018, od ? .24 : .19], r: [od ? 8 : 0, 0, od ? 6 : 0] }, cc); if (od) { P(cono(10), { p: [.01, .32, -.02], s: [.13, .22, .13], r: [-10, 0, -6] }, cc); P(bola(), { p: [.043, .112, .108], s: [.034, .028, .016] }, tinta); } else { P(cil(16), { p: [0, .34, -.01], s: [.125, .24, .125] }, cc); P(cil(16), { p: [0, .25, -.01], s: [.129, .04, .129] }, ac); if (c === 'sombrero2') P(caja(), { p: [.065, .345, -.01], s: [.135, .235, .26] }, '#d8302a'); } }
  if (c === 'tocado') { P(cil(14), { p: [0, .29, -.015], s: [.135, .2, .135] }, metal); for (let k = 0; k < 4; k++) dos(s => P(bola(), { p: [(.13 + .0 * k) * s, .22 + k * .045, .05], s: [.022, .02, .05], r: [0, -20 * s, 0] }, k % 2 ? ac : metal)); P(bola(), { p: [0, .4, -.015], s: [.1, .03, .1] }, ac); }
  if (c === 'kabuto') { P(bola(), { p: [0, .17, -.02], s: [.14, .13, .15] }, ropa); dos(s => P(cono(4), { p: [.085 * s, .34, .09], s: [.026, .24, .012], r: [0, 0, -26 * s] }, metal, .1)); for (let j = 0; j < 3; j++) P(aro(.16), { p: [0, .1 - j * .04, -.03], s: [.145 + j * .018, .14 + j * .02, .15], r: [98, 0, 0] }, j % 2 ? metal : ac); }
  if (c === 'oso') { P(bola(), { p: [0, .2, -.03], s: [.15, .12, .16] }, ropa); P(bola(), { p: [0, .22, .12], s: [.055, .042, .07] }, ropa); P(bola(), { p: [0, .232, .185], s: .017 }, tinta); dos(s => { P(bola(), { p: [.1 * s, .31, -.02], s: [.04, .042, .022] }, ropa); P(cono(4), { p: [.03 * s, .18, .16], s: [.009, -.045, .009] }, blanco); }); }
  if (c === 'panuelo' || c === 'velo') { P(bola(), { p: [0, .15, -.03], s: [.133, .137, .137] }, c === 'velo' ? ropa : ac); if (c === 'velo') m.anillos([[0, 1.84, -.09, .12, .07, 'cab', 0, 0, ropa], [0, 1.6, -.15, .2, .06, 'pec', 'cab', .4, ropa], [0, 1.2, -.2, .24, .06, 'ca1', 0, 0, ropa], [0, .7, -.24, .28, .05, 'ca2', 0, 0, ropa]], 10); else dos(s => P(cono(5), { p: [.03 * s, -.03, .07], s: [.022, -.08, .014], r: [0, 0, 24 * s] }, ac)); }
}

function arma(m, L, q) {
  const { piel, ropa, metal, ac, br } = q, h = 'maR', P = (g, x, c, b) => m.pieza(g, h, { ...x, p: [x.p[0], x.p[1] - .055, x.p[2]] }, c, b), palo = (l, z0, c = '#5a3a28', r = .017) => P(cil(7), { p: [0, 0, z0], s: [r, l, r], r: [90, 0, 0] }, c), dos = (f) => { f(1); f(-1); };
  const hoja = (l, w, z, c = metal, b = .08) => { P(caja(), { p: [0, 0, z + l / 2], s: [.016, w, l] }, c, b); P(cono(4), { p: [0, 0, z + l + w * .5], s: [.011, w * 1.2, w * .7], r: [90, 0, 0] }, c, b); };
  const A = L.arma;
  if (A === 'rayo') { for (let k = 0; k < 5; k++) P(caja(), { p: [0, (k % 2 ? .035 : -.035), -.3 + k * .15], s: [.03, .05, .19], r: [k % 2 ? 30 : -30, 0, 0] }, k === 2 ? metal : br, 1); dos(s => P(cono(4), { p: [0, 0, s * .5], s: [.032, .2, .032], r: [90 * s, 0, 0] }, br, 1)); }
  if (A === 'espada') { palo(.16, 0, ropa); P(caja(), { p: [0, 0, .09], s: [.035, .18, .03] }, ac); hoja(.62, .058, .1); }
  if (A === 'daga' || A === 'cuchillo') { palo(.12, 0, ropa); hoja(.24, .05, .07, A === 'cuchillo' ? '#2a2038' : metal, .1); }
  if (A === 'machete') { palo(.14, 0, '#3a2418'); P(caja(), { p: [0, .01, .38], s: [.014, .085, .55] }, metal, .06); P(caja(), { p: [0, .045, .62], s: [.014, .06, .12], r: [-20, 0, 0] }, metal, .06); }
  if (A === 'khopesh') { palo(.18, 0, ac); for (let j = 0; j < 9; j++) { const t = j / 8; P(caja(), { p: [0, Math.sin(t * 3) * .11, .12 + t * .48], s: [.016, .062, .09], r: [-(Math.cos(t * 3)) * 38, 0, 0] }, metal, .08); } }
  if (A === 'lanza') { palo(1.7, .2); hoja(.2, .09, 1.05); P(cono(5), { p: [0, 0, -.7], s: [.03, .1, .03], r: [-90, 0, 0] }, metal); P(bola(), { p: [0, 0, 1.0], s: [.04, .04, .05] }, ac); }
  if (A === 'tridente') { palo(1.55, .15, metal); P(caja(), { p: [0, 0, .92], s: [.03, .3, .03] }, metal); for (const y of [-.14, 0, .14]) { P(caja(), { p: [0, y, 1.03], s: [.022, .026, .22] }, metal); P(cono(4), { p: [0, y, 1.2], s: [.028, .13, .028], r: [90, 0, 0] }, br, .5); } }
  if (A === 'martillo') { palo(.5, .16, '#4a2c1c', .021); P(caja(), { p: [0, 0, .42], s: [.17, .34, .19] }, metal); dos(s => P(caja(), { p: [0, .18 * s, .42], s: [.195, .035, .215] }, ac)); P(bola(), { p: [.09, 0, .42], s: [.016, .06, .05] }, br, 1); }
  if (A === 'hacha' || A === 'hacha2') { palo(.85, .22); const f = s => { P(caja(), { p: [0, .08 * s, .54], s: [.026, .12, .12] }, metal); for (let j = -2; j < 3; j++) P(caja(), { p: [0, (.17 - Math.abs(j) * .012) * s, .54 + j * .055], s: [.02, .06, .062], r: [j * 14 * s, 0, 0] }, metal, .1); }; f(1); if (A === 'hacha2') f(-1); }
  if (A === 'maza') { palo(.24, 0, '#5a3a28', .022); P(caja(), { p: [0, 0, .42], s: [.05, .12, .58] }, '#7a5232'); for (let j = 0; j < 6; j++) dos(s => P(cono(4), { p: [0, .08 * s, .19 + j * .09], s: [.012, .07 * s, .042] }, '#241a3a', .05)); }
  if (A === 'maza2') { palo(.62, .16, metal, .02); P(bola(), { p: [0, 0, .52], s: [.1, .1, .12] }, metal); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; P(cono(4), { p: [Math.sin(a) * .1, Math.cos(a) * .1, .52], s: [.022, .1, .022], r: [0, 0, -a * 57] }, ac); } }
  if (A === 'baston' || A === 'escoba') { palo(1.65, .12, A === 'baston' && L.id === 'wukong' ? '#b82a2a' : A === 'escoba' ? '#6a4a2a' : metal, .02); if (L.id === 'wukong') dos(s => P(cil(8), { p: [0, 0, .12 + .75 * s], s: [.03, .22, .03], r: [90, 0, 0] }, metal)); else if (A === 'escoba') for (let k = 0; k < 9; k++) P(cono(4), { p: [Math.sin(k * 2.4) * .04, Math.cos(k * 2.4) * .04, -.82], s: [.03, .34, .03], r: [90 + Math.cos(k * 2.4) * 9, 0, 0] }, '#b88a4a'); else { P(bola(), { p: [0, 0, .98], s: .07 }, br, .8); dos(s => P(cono(5), { p: [0, .075 * s, 1.0], s: [.025, .16 * s, .025], r: [25 * s, 0, 0] }, metal)); } }
  if (A === 'vajra') { palo(.16, 0, metal, .026); dos(s => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; P(bola(), { p: [Math.sin(a) * .055, Math.cos(a) * .055, s * .16], s: [.018, .018, .075] }, metal, .15); } P(cono(5), { p: [0, 0, s * .27], s: [.026, .13, .026], r: [90 * s, 0, 0] }, br, 1); }); }
  if (A === 'guadana') { palo(1.6, .1, '#3a2a3a'); for (let j = 0; j < 9; j++) { const t = j / 8; P(caja(), { p: [0, -.04 - t * .52, .88 - t * t * .22], s: [.014, .085, .1 * (1 - t * .75)], r: [t * 42, 0, 0] }, metal, .12); } }
  if (A === 'arco') { for (let j = 0; j < 11; j++) { const t = (j / 10 - .5) * 2; P(bola(), { p: [0, t * .5, .12 - t * t * .2], s: [.02, .062, .024], r: [t * 38, 0, 0] }, j === 5 ? ac : '#6a4226'); } P(cil(4), { p: [0, 0, -.08], s: [.004, 1.0, .004] }, '#f0e8ff'); }
  if (A === 'anzuelo') { palo(.4, .1, metal, .032); for (let j = 0; j < 9; j++) { const a = j / 8 * 3.9; P(bola(), { p: [0, .13 - Math.cos(a) * .15, .34 + Math.sin(a) * .17], s: [.03, .036, .036] }, metal, .05); } P(cono(5), { p: [0, .22, .22], s: [.03, .1, .03], r: [-120, 0, 0] }, metal); }
  if (A === 'bolsa') { P(bola(), { p: [0, -.1, .02], s: [.13, .15, .13] }, '#6a4a2a'); P(cil(8), { p: [0, .04, .02], s: [.045, .05, .045] }, ac); P(cil(12), { p: [0, -.1, .15], s: [.05, .015, .05], r: [90, 0, 0] }, metal, .3); }
}
// Adornos que se consiguen jugando (o en la tienda); van encima de cualquier figura
export const ADORNOS = {
  halo2: (m, q) => { m.pieza(aro(.06), 'cab', { p: [0, .42, 0], s: [.19, .19, .19], r: [82, 0, 0] }, q.br, 1); },
  ojos9: (m, q) => { for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; m.pieza(bola(), 'pec', { p: [Math.sin(a) * .5, .2 + Math.cos(a) * .5, -.2], s: [.06, .035, .03], r: [0, 0, -a * 57] }, '#f6f1ff', .3); m.pieza(bola(), 'pec', { p: [Math.sin(a) * .5, .2 + Math.cos(a) * .5, -.175], s: .02 }, q.br, 1); } },
  cadenas: (m, q) => { for (let k = 0; k < 12; k++) m.pieza(aro(.3), 'pec', { p: [-.24 + k * .043, .16 - k * .034, .17 - Math.abs(k - 6) * .009], s: [.026, .036, .03], r: [0, k % 2 ? 80 : 10, 45] }, q.metal); },
  mariposas: (m, q) => { for (let k = 0; k < 6; k++) for (const s of [1, -1]) m.pieza(bola(), k % 2 ? 'pec' : 'cab', { p: [Math.sin(k * 1.9) * .32 + s * .02, Math.cos(k * 2.3) * .2 + .1, Math.cos(k * 1.3) * .2], s: [.026, .036, .006], r: [0, s * 40, s * 20] }, k % 3 ? '#ffc93a' : '#ff8a2a', .4); },
  espadas: (m, q) => { for (let k = -2; k < 3; k++) { m.pieza(caja(), 'pec', { p: [k * .16, .28 - Math.abs(k) * .04, -.2], s: [.04, .85, .014], r: [0, 0, -k * 24] }, q.metal, .1); m.pieza(caja(), 'pec', { p: [k * .19 * .4, .02, -.2], s: [.12, .03, .03], r: [0, 0, -k * 24] }, q.ac); } },
  luna2: (m, q) => { m.pieza(aro(.09), 'pec', { p: [0, .3, -.28], s: [.42, .42, .3] }, '#f0ecff', .8); },
  raices: (m, q) => { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; m.pieza(cono(5), 'cad', { p: [Math.sin(a) * .3, -.75, Math.cos(a) * .3], s: [.045, .55, .045], r: [Math.cos(a) * 28, 0, -Math.sin(a) * 28] }, '#5a3a28'); } },
  bufanda: (m, q) => { m.pieza(aro(.35), 'cue', { p: [0, .0, .0], s: [.11, .11, .16], r: [88, 0, 0] }, '#e23b4a'); m.pieza(caja(), 'ca1', { p: [.1, -.12, -.02], s: [.09, .46, .02], r: [8, 0, 12] }, '#e23b4a'); },
  dados: (m, q) => { for (let k = 0; k < 4; k++) m.pieza(caja(), 'pec', { p: [Math.sin(k * 1.57) * .5, .35 + (k % 2) * .1, Math.cos(k * 1.57) * .5], s: .09, r: [k * 30, k * 50, 20] }, k % 2 ? '#f6f1ff' : '#e23b4a', .1); },
  vitral: (m, q) => { for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; m.pieza(cono(3), 'cab', { p: [Math.sin(a) * .33, .13 + Math.cos(a) * .33, -.14], s: [.07, .17, .008], r: [0, 0, -a * 57] }, ['#e23b4a', '#f5b81c', '#3a6ad8', '#2aa87a'][k % 4], .55); } }
};
