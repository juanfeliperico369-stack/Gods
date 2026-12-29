// Las poses, en grados [x,y,z] por hueso. Adelante es +Z; X negativa levanta el brazo o la pierna hacia el frente.
// Cada animación es una lista [momento 0–1, pose]; se avanza a saltos de cuadro (como un dibujo animado) salvo que se pida fluido.
const p = (s) => { const o = {}; for (const t of s.trim().split(/\s+/)) { const [h, v] = t.split(':'); o[h] = v.split(',').map(Number); while (o[h].length < 3) o[h].push(0); } return o; };
// y: sube o baja la cadera en metros·100
const GUA = {
  bravo: p('y:-9 cad:0,-32,0 esp:9,8,0 pec:6,10,0 cab:-8,16,0 hoL:-52,12,14 coL:-92 hoR:-38,-10,-24 coR:-100 muL:-34,0,8 roL:34 piL:-4 muR:14,0,-12 roR:34 piR:-20,0,0'),
  muro: p('y:-11 cad:0,-38,0 esp:5,10,0 pec:4,10,0 cab:-4,18,0 hoL:-62,20,6 coL:-68 hoR:-10,-10,-34 coR:-74 muL:-40,0,10 roL:44 piL:-6 muR:12,0,-16 roR:40 piR:-22'),
  brujo: p('y:-2 cad:0,-18,0 esp:-4,4,0 pec:-4,6,0 cab:4,10,0 hoL:-44,0,34 coL:-48 hoR:-22,0,-30 coR:-46 muL:-12,0,6 roL:12 muR:8,0,-8 roR:14 piR:-10'),
  trampa: p('y:-15 cad:8,-40,0 esp:16,12,0 pec:10,14,0 cab:-22,16,4 hoL:-30,0,42 coL:-70 hoR:24,0,-38 coR:-58 muL:-52,0,16 roL:62 piL:-10 muR:16,0,-20 roR:52 piR:-30')
};
const Q = {
  l1a: p('y:-9 cad:0,-46,0 esp:8,-10,0 pec:4,-14,0 cab:-6,54,0 hoL:-40,30,10 coL:-120 hoR:-34,-10,-30 coR:-112 muL:-36,0,8 roL:38 muR:18,0,-12 roR:32'),
  l1b: p('y:-11 cad:0,22,0 esp:12,14,0 pec:8,14,0 cab:-10,-38,0 hoL:-92,-24,0 coL:-4 hoR:-22,0,-30 coR:-118 muL:-46,0,4 roL:40 muR:26,0,-8 roR:20 piR:-34'),
  l2b: p('y:-11 cad:0,-52,0 esp:12,-22,0 pec:8,-24,0 cab:-10,82,0 hoR:-92,28,0 coR:-4 hoL:-22,0,30 coL:-118 muL:-40,0,4 roL:38 muR:28,0,-8 roR:16 piR:-34'),
  l3a: p('y:-4 cad:0,60,0 esp:4,16,0 pec:0,14,0 cab:0,-70,0 hoL:-30,0,50 coL:-70 hoR:-30,0,-50 coR:-70 muL:4 roL:14 muR:-70,0,-10 roR:104'),
  l3b: p('y:0 cad:-14,70,-20 esp:-8,10,-14 pec:0,8,-12 cab:16,-70,14 hoL:-24,0,64 coL:-46 hoR:-10,0,-60 coR:-40 muL:10,0,6 roL:10 muR:-86,0,-28 roR:4 piR:30'),
  h1a: p('y:-4 cad:-8,-70,0 esp:-14,-26,0 pec:-10,-26,0 cab:12,96,0 hoR:-168,0,-26 coR:-72 hoL:-66,0,22 coL:-34 muL:-24,0,10 roL:18 muR:14,0,-16 roR:36'),
  h1b: p('y:-24 cad:20,34,0 esp:24,18,0 pec:20,18,0 cab:-30,-46,0 hoR:-62,20,10 coR:-6 hoL:30,0,44 coL:-40 muL:-74,0,8 roL:74 piL:-20 muR:40,0,-10 roR:30 piR:-40'),
  h2a: p('y:-28 cad:14,-40,0 esp:26,-18,0 pec:14,-18,0 cab:-26,56,0 hoR:36,0,-24 coR:-70 hoL:-50,0,20 coL:-90 muL:-72,0,10 roL:92 piL:-20 muR:-6,0,-16 roR:82 piR:-50'),
  h2b: p('y:7 cad:-14,20,0 esp:-16,14,0 pec:-14,10,0 cab:20,-26,0 hoR:-172,0,8 coR:-22 hoL:24,0,36 coL:-60 muL:-6,0,6 roL:6 piL:30 muR:10,0,-10 roR:22 piR:20'),
  aga: p('y:-8 cad:8,-6,0 esp:14 pec:8 cab:-16 hoL:-86,0,26 coL:-24 hoR:-86,0,-26 coR:-24 muL:-44,0,8 roL:36 muR:24,0,-10 roR:22'),
  agb: p('y:-8 cad:14,0,0 esp:18 pec:10 cab:-20 hoL:-92,-22,0 coL:-30 hoR:-92,22,0 coR:-30 muL:-48,0,8 roL:42 muR:28,0,-10 roR:20'),
  tira: p('y:-14 cad:-6,96,0 esp:26,24,0 pec:20,20,0 cab:0,-60,0 hoL:-120,0,-20 coL:-20 hoR:-120,0,20 coR:-20 muL:-50,0,16 roL:56 muR:18,0,-20 roR:40'),
  guardia: p('y:-13 cad:0,-26,0 esp:10,8,0 pec:8,8,0 cab:4,10,0 hoL:-84,-20,8 coL:-104 hoR:-80,22,-8 coR:-108 muL:-40,0,12 roL:48 muR:16,0,-14 roR:44 piR:-24'),
  esq1: p('y:-34 cad:44 esp:34 pec:20 cab:-30 hoL:-40,0,30 coL:-90 hoR:-40,0,-30 coR:-90 muL:-90,0,8 roL:108 muR:-20,0,-8 roR:100 piR:-40'),
  esq2: p('y:-22 cad:24,-20,0 esp:20 pec:10 cab:-20 hoL:-60,0,40 coL:-50 hoR:30,0,-50 coR:-40 muL:-60,0,14 roL:70 muR:30,0,-14 roR:50 piR:-30'),
  golpe1: p('y:-6 cad:-12,-20,6 esp:-22,-14,8 pec:-14,-14,6 cab:-34,-22,14 hoL:-30,0,52 coL:-50 hoR:-14,0,-58 coR:-60 muL:-26,0,12 roL:30 muR:20,0,-14 roR:40'),
  golpe2: p('y:-14 cad:26,-20,-6 esp:36,10,-8 pec:24,10,0 cab:16,10,-14 hoL:-50,0,20 coL:-70 hoR:-40,0,-26 coR:-80 muL:-36,0,10 roL:52 muR:6,0,-14 roR:52'),
  aire: p('y:6 cad:-64,0,8 esp:-18 pec:-14 cab:-24 hoL:-110,0,60 coL:-30 hoR:-120,0,-50 coR:-20 muL:-40,0,16 roL:40 muR:-16,0,-20 roR:66'),
  suelo: p('y:-84 cad:-88,0,0 esp:-2 pec:2 cab:0,30,0 hoL:-10,0,70 coL:-20 hoR:-20,0,-60 coR:-50 muL:-8,0,14 roL:16 muR:-34,0,-8 roR:60'),
  sube: p('y:-44 cad:30,-20,0 esp:34 pec:10 cab:-20 hoL:-60,0,10 coL:-10 hoR:-50,0,-14 coR:-60 muL:-96,0,14 roL:112 muR:-10,0,-10 roR:110 piR:-40'),
  mareo1: p('y:-10 cad:4,-14,8 esp:14,0,10 pec:14,0,6 cab:26,0,24 hoL:10,0,16 coL:-14 hoR:6,0,-18 coR:-12 muL:-20,0,10 roL:28 muR:6,0,-14 roR:36'),
  mareo2: p('y:-13 cad:4,-14,-8 esp:16,0,-10 pec:14,0,-6 cab:26,0,-24 hoL:4,0,18 coL:-12 hoR:12,0,-16 coR:-14 muL:-26,0,14 roL:36 muR:10,0,-10 roR:32'),
  cast1a: p('y:-14 cad:0,-40,0 esp:16,-14,0 pec:10,-14,0 cab:-10,60,0 hoL:-30,30,0 coL:-110 hoR:20,0,-30 coR:-100 muL:-40,0,10 roL:48 muR:10,0,-14 roR:46'),
  cast1b: p('y:-12 cad:0,16,0 esp:8,14,0 pec:4,12,0 cab:-8,-32,0 hoL:-94,0,14 coL:-6 maL:-40 hoR:-88,30,-4 coR:-10 muL:-56,0,6 roL:52 muR:28,0,-10 roR:18 piR:-34'),
  cast2a: p('y:-20 cad:8,-20,0 esp:28 pec:16 cab:10 hoL:-20,0,14 coL:-40 hoR:-20,0,-14 coR:-40 muL:-54,0,14 roL:72 muR:-14,0,-16 roR:76'),
  cast2b: p('y:4 cad:-6,0,0 esp:-14 pec:-16 cab:-20 hoL:-158,0,30 coL:-14 hoR:-162,0,-24 coR:-10 muL:-6,0,12 roL:8 muR:6,0,-14 roR:12'),
  cast3b: p('y:-6 cad:4 esp:4 pec:-8 cab:-10 hoL:-50,0,70 coL:-30 hoR:-50,0,-70 coR:-30 muL:-22,0,16 roL:26 muR:-10,0,-18 roR:26'),
  ulta: p('y:10 cad:0 esp:14 pec:10 cab:30 hoL:-60,-40,0 coL:-110 hoR:-60,40,0 coR:-110 muL:-60,0,10 roL:100 muR:-40,0,-10 roR:90'),
  ultb: p('y:26 cad:-14 esp:-20 pec:-22 cab:-26 hoL:-120,0,70 coL:-10 hoR:-150,0,-50 coR:-6 muL:10,0,14 roL:30 piL:40 muR:-24,0,-16 roR:60 piR:40'),
  verdad1: p('y:-26 cad:34 esp:36 pec:20 cab:34 hoL:-70,-20,0 coL:-120 hoR:-70,20,0 coR:-120 muL:-70,0,14 roL:90 muR:-40,0,-14 roR:90'),
  verdad2: p('y:-8 cad:-10 esp:-22 pec:-20 cab:-40 hoL:-20,0,84 coL:-44 maL:0,0,30 hoR:-20,0,-84 coR:-44 muL:-30,0,20 roL:36 muR:-6,0,-22 roR:36'),
  gana1: p('y:0 cad:0,-10,0 esp:-6 pec:-10 cab:-14,10,0 hoL:-4,0,34 coL:-60 hoR:-170,0,-14 coR:-8 muL:-6,0,10 roL:6 muR:4,0,-12 roR:8'),
  gana2: p('y:0 cad:0,-14,0 esp:-4 pec:-6 cab:6,14,0 hoL:-34,-50,20 coL:-112 hoR:-34,50,-20 coR:-112 muL:-4,0,12 roL:4 muR:2,0,-14 roR:6'),
  corre1: p('y:-6 cad:16,8,0 esp:12,-10,0 pec:6,-10,0 cab:-22,8,0 hoL:44,0,14 coL:-80 hoR:-52,0,-10 coR:-86 muL:-62,0,2 roL:48 muR:36,0,-2 roR:44 piR:-20'),
  corre2: p('y:-1 cad:16,0,0 esp:12 pec:6 cab:-22 hoL:0,0,14 coL:-86 hoR:0,0,-14 coR:-86 muL:-24 roL:84 muR:-8 roR:20 piR:20'),
  corre3: p('y:-6 cad:16,-8,0 esp:12,10,0 pec:6,10,0 cab:-22,-8,0 hoR:44,0,-14 coR:-80 hoL:-52,0,10 coL:-86 muR:-62,0,-2 roR:48 muL:36,0,2 roL:44 piL:-20'),
  corre4: p('y:-1 cad:16,0,0 esp:12 pec:6 cab:-22 hoL:0,0,14 coL:-86 hoR:0,0,-14 coR:-86 muR:-24 roR:84 muL:-8 roL:20 piL:20'),
  medita: p('y:-72 cad:0 esp:2 pec:0 cab:6 hoL:-24,0,24 coL:-62 hoR:-24,0,-24 coR:-62 muL:-84,0,52 roL:128,0,0 muR:-84,0,-52 roR:128'),
  pasoA: p('muL:-18 muR:18 roL:20 roR:6'), pasoB: p('muL:18 muR:-18 roL:6 roR:20')
};
const suma = (a, b) => { const r = { ...a }; for (const k in b) r[k] = r[k] ? r[k].map((v, i) => v + b[k][i]) : b[k]; return r; };
export const ANIM = {
  l1: [[0, Q.l1a], [.32, Q.l1b], [.55, Q.l1b], [1, null]], l2: [[0, Q.l1b], [.3, Q.l2b], [.55, Q.l2b], [1, null]], l3: [[0, Q.l3a], [.26, Q.l3a], [.32, Q.l3b], [.6, Q.l3b], [1, null]],
  h1: [[0, Q.h1a], [.38, Q.h1a], [.43, Q.h1b], [.72, Q.h1b], [1, null]], h2: [[0, Q.h2a], [.27, Q.h2a], [.33, Q.h2b], [.66, Q.h2b], [1, null]], ag: [[0, Q.aga], [.25, Q.agb], [.5, Q.agb], [1, null]], atrapa: [[0, Q.agb], [.4, Q.agb], [.62, Q.tira], [.85, Q.tira], [1, null]],
  guard: [[0, Q.guardia], [1, Q.guardia]], dodge: [[0, Q.esq1], [.5, Q.esq1], [.7, Q.esq2], [1, null]], hit: [[0, Q.golpe1], [.6, Q.golpe1], [1, null]], hit2: [[0, Q.golpe2], [.6, Q.golpe2], [1, null]], agarrado: [[0, Q.golpe1], [1, Q.golpe1]],
  air: [[0, Q.aire], [1, Q.aire]], down: [[0, Q.suelo], [1, Q.suelo]], up: [[0, Q.suelo], [.4, Q.sube], [1, null]], stun: [[0, Q.mareo1], [.5, Q.mareo2], [1, Q.mareo1]], ko: [[0, Q.suelo], [1, Q.suelo]],
  cast1: [[0, Q.cast1a], [.36, Q.cast1a], [.44, Q.cast1b], [.8, Q.cast1b], [1, null]], cast2: [[0, Q.cast2a], [.34, Q.cast2a], [.42, Q.cast2b], [.8, Q.cast2b], [1, null]], cast3: [[0, Q.cast2a], [.36, Q.cast2a], [.44, Q.cast3b], [.8, Q.cast3b], [1, null]],
  ult: [[0, Q.cast2a], [.15, Q.ulta], [.45, Q.ulta], [.62, Q.ultb], [.86, Q.ultb], [1, null]], verdad: [[0, Q.verdad1], [.35, Q.verdad1], [.45, Q.verdad2], [1, Q.verdad2]], emb: [[0, Q.l2b], [1, Q.l2b]], win: [[0, Q.gana1], [1, Q.gana1]], win2: [[0, Q.gana2], [1, Q.gana2]],
  corre: [[0, Q.corre1], [.25, Q.corre2], [.5, Q.corre3], [.75, Q.corre4], [1, Q.corre1]], medita: [[0, Q.medita], [1, Q.medita]]
};
export const guardia = (est) => GUA[est] || GUA.bravo;
const V0 = [0, 0, 0];
const mez = (a, b, t, base) => { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] || V0, y = b[k] || V0; r[k] = [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; } return r; };
export function posar(nombre, t, est) {
  const base = guardia(est), A = ANIM[nombre]; if (!A) return base; t = Math.min(1, Math.max(0, t));
  let i = 0; while (i < A.length - 2 && t > A[i + 1][0]) i++;
  const [t0, a] = A[i], [t1, b] = A[i + 1]; const k = t1 > t0 ? (t - t0) / (t1 - t0) : 1; return mez(a || base, b || base, k * k * (3 - 2 * k));
}
export const pasoDe = (est, f) => { const s = Math.sin(f), b = guardia(est), r = { ...b }; for (const [h, v] of [['muL', -22 * s], ['muR', 22 * s], ['roL', 16 * Math.max(0, Math.cos(f))], ['roR', 16 * Math.max(0, -Math.cos(f))]]) { const q = b[h] || V0; r[h] = [q[0] + v, q[1], q[2]]; } r.y = [b.y[0] + Math.abs(s) * 2.5 - 2, 0, 0]; return r; };
