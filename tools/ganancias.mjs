// Simulación de ganancias a 24 meses: 4.000 corridas por escenario. Todo supuesto está aquí arriba para que se pueda cambiar. Uso: node tools/ganancias.mjs
import { xpPara } from '../src/nucleo/progreso.js'; import { azar } from '../src/nucleo/azar.js';
const E = {
  pesimista: { inst: [300, 900], crece: .97, d: .52, ecpm: [1.2, 2.5], paga: [.002, .005], don: .0004, pc: [120, 350], cola: .045, precio: 3.3, promo: 0, web: .1 },
  base: { inst: [2000, 5500], crece: 1.01, d: .66, ecpm: [2, 4.5], paga: [.006, .012], don: .0008, pc: [900, 2600], cola: .065, precio: 3.5, promo: 100, web: .12 },
  optimista: { inst: [12000, 32000], crece: 1.03, d: .76, ecpm: [3.5, 8], paga: [.012, .024], don: .0012, pc: [7000, 18000], cola: .08, precio: 3.7, promo: 400, web: .15 }
};
const N = 4000, med = (l, q) => l[Math.floor(l.length * q)], $ = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n / 10) * 10).toLocaleString('es-CO');
// Cuántos niveles sube una persona: juega una cantidad de combates muy desigual (muchos prueban, pocos se quedan) y cada nivel es un anuncio
const nivelTras = (cmb) => { let x = 0; for (let i = 0; i < cmb; i++) x += (180 + Math.min(i, 99) * 14) * .8; let n = 1; while (n < 100 && x >= xpPara(n)) x -= xpPara(n++); return n; }, TAB = Array.from({ length: 400 }, (_, i) => nivelTras(i));
for (const k in E) {
  const e = E[k], r = azar('ganancias-' + k), F = { anuncios: [], abrir: [], pc: [], donaciones: [], total: [], neto: [], costo: [], inst: [], ano1: [] }; let ads = 0;
  { const m = 20000; for (let i = 0; i < m; i++) { let c = 0; while (r() < e.d && c < 6) c += 1; if (c === 6) c += Math.floor(-Math.log(1 - r()) * 34 * e.d); ads += TAB[Math.min(399, c)] - 1; } ads /= m; }
  for (let i = 0; i < N; i++) {
    let inst = 0, A = 0, T = 0, D = 0, P = 0, a1 = 0; const b = r.entre(...e.inst), ec = r.entre(...e.ecpm), pg = r.entre(...e.paga), sal = r.entre(...e.pc);
    for (let m = 1; m <= 24; m++) { const pl = m >= 3 ? b * Math.pow(e.crece, m - 3) * r.entre(.7, 1.3) * (m === 3 ? 1.6 : 1) : 0, ios = m >= 10 ? pl * .22 : 0, n = pl + ios; inst += n; const x = n * ads * .78 * ec / 1000, t = n * pg * 5 * .72 * .85, d = n * e.don * 3 * .85 + inst * e.web * .00006 * 5, u = m < 7 ? 0 : m === 7 ? sal * .55 : sal * e.cola * r.entre(.5, 1.5) * (m % 6 === 1 ? 2.2 : 1), v = u * e.precio * .92 * .7 + (m >= 10 ? u * .18 * e.precio * .88 : 0); A += x; T += t; D += d; P += v; if (m <= 12) a1 += x + t + d + v; }
    const c = 25 + 100 + 100 + 99 * 2 + 300 + 60 * 2 + e.promo * 22, tot = A + T + D + P; F.anuncios.push(A); F.abrir.push(T); F.donaciones.push(D); F.pc.push(P); F.total.push(tot); F.neto.push(tot - c); F.costo.push(c); F.inst.push(inst); F.ano1.push(a1);
  }
  for (const q in F) F[q].sort((a, b) => a - b); console.log(`\n${k.toUpperCase()} · instalaciones ${$(med(F.inst, .5))} · anuncios por persona ${ads.toFixed(1)}`); for (const q of ['anuncios', 'abrir', 'pc', 'donaciones', 'ano1', 'total', 'costo', 'neto']) console.log(' ', q.padEnd(11), $(med(F[q], .5)).padStart(9), `(${$(med(F[q], .1))} a ${$(med(F[q], .9))})`);
}
