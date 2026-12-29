// El templo que levanta la gente: siete obras y cuatro maneras de construir, con los colores de tu dios. El frente mira hacia +x.
import { bola, cono, cil, caja, aro } from './cuerpo.js';
export function templo(z, X, Z, n, e, c) {
  const P = (g, x, y, w, s, r, col, b) => z.pon(g, [X + x, y, Z + w], s, r, col, b), { p, q, m, b } = c, luz = (x, w, y = 0, s = 1) => { P(cil(6), x, y + .35 * s, w, [.12 * s, .7 * s, .12 * s], 0, m); P(cono(5), x, y + .95 * s, w, [.18 * s, .5 * s, .18 * s], 0, 'ffb03a', 1); };
  if (!n) { P(cil(20), 0, .05, 0, [3.4, .1, 3.4], 0, 'c8bcd8'); for (let k = 0; k < 9; k++) P(bola(), Math.sin(k * .7) * 3.4, .16, Math.cos(k * .7) * 3.4, [.3, .22, .3], 0, 'a89ab8'); luz(0, 0); return; }
  const red = e === 'circulo'; // 1: la base y el altar
  if (red) { P(cil(26), 0, .2, 0, [4.6, .4, 4.6], 0, p); P(cil(26), 0, .45, 0, [3.9, .2, 3.9], 0, 'e8dcc8'); } else { P(caja(), 0, .2, 0, [9, .4, 9], 0, p); P(caja(), 0, .5, 0, [8, .3, 8], 0, 'e8dcc8'); }
  P(caja(), -.6, 1.05, 0, [.9, .8, 1.7], 0, m); P(caja(), -.6, 1.5, 0, [1.1, .14, 1.9], 0, q); P(bola(), -.6, 1.95, 0, .26, 0, b, 1);
  if (n > 1) { // 2: lo que sostiene
    if (red) for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI * 2; P(caja(), Math.sin(a) * 3.4, 2.1, Math.cos(a) * 3.4, [.9, 3.4, .55], [0, a * 57.3, 0], k % 2 ? 'b8a8c8' : 'c8bcd8'); }
    else if (e === 'escalones') for (const x of [-3, 3]) for (const w of [-3, 3]) { P(caja(), x, 2, w, [1.3, 3, 1.3], 0, 'd8c8a8'); P(caja(), x, 2, w, [1.36, .5, 1.36], 0, q); }
    else for (const x of [-3.1, 0, 3.1]) for (const w of [-3.1, 3.1]) { if (e === 'pagoda') P(cil(10), x, 2.1, w, [.26, 3.2, .26], 0, 'c4302a'); else { P(cil(14), x, 2.1, w, [.36, 2.9, .36], 0, 'f4ecd8'); for (const y of [.75, 3.6]) P(caja(), x, y, w, [1, .25, 1], 0, m); } }
  }
  if (n > 2) { // 3: el techo
    if (red) for (let k = 0; k < 8; k += 1) { const a = k / 8 * Math.PI * 2; P(caja(), Math.sin(a) * 3.3, 4, Math.cos(a) * 3.3, [2.75, .5, .8], [0, a * 57.3, 0], k % 2 ? p : 'c8bcd8'); }
    else if (e === 'pagoda') [[6.4, 4.2], [4.7, 5.7], [3.1, 7]].forEach(([s, y], k) => { P(cono(4), 0, y, 0, [s, 1.5, s], [0, 45, 0], k % 2 ? q : p); if (k < 2) P(caja(), 0, y + .7, 0, [s * .55, 1, s * .55], 0, 'c4302a'); });
    else if (e === 'escalones') for (let k = 0; k < 4; k++) P(caja(), 0, 3.85 + k * .75, 0, [8.2 - k * 1.8, .75, 8.2 - k * 1.8], 0, k % 2 ? p : 'd8c8a8');
    else { P(caja(), 0, 3.95, 0, [8, .5, 8], 0, 'f4ecd8'); P(caja(), 0, 4.25, 0, [8.4, .16, 8.4], 0, m); P(cono(4), 0, 5.2, 0, [5.9, 1.8, 5.9], [0, 45, 0], p); }
  }
  if (n > 3) { for (const w of [-2.2, 2.2]) { luz(4.9, w, 0, 1.6); P(cil(6), 5.3, 1.9, w * 1.6, [.06, 3.8, .06], 0, m); P(caja(), 5.3, 2.9, w * 1.6 + (w > 0 ? .5 : -.5), [.05, 1.5, .95], 0, w > 0 ? p : q); } for (let k = 0; k < 3; k++) P(caja(), 4.7 + k * .4, .4 - k * .13, 0, [.42, .15, 2.6], 0, 'e8dcc8'); } // 4: estandartes y escalera
  if (n > 4) { P(cil(16), 6.8, .3, 0, [1, .6, 1], 0, m); P(cil(16), 6.8, .64, 0, [.85, .1, .85], 0, q); } // 5: el pedestal; la estatua la pone el mundo
  if (n > 5) for (const w of [-5.9, 5.9]) { P(cil(9), -2.6, 2.6, w, [.75, 5.2, .75], 0, 'd8c8d8'); P(cil(9), -2.6, 4.2, w, [.82, .3, .82], 0, q); P(cono(9), -2.6, 6, w, [1.15, 1.8, 1.15], 0, p); P(bola(), -2.6, 7.05, w, .2, 0, b, 1); } // 6: dos torres
  if (n > 6) { const y = red ? 6.4 : 9; P(aro(.05), 0, y, 0, 2.3, [80, 0, 0], b, 1); P(aro(.03), 0, y, 0, 2.9, [100, 20, 0], m, .5); P(bola(), 0, y, 0, .55, 0, b, 1); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; P(cono(4), Math.sin(a) * 3.6, y, Math.cos(a) * 3.6, [.14, .7, .14], [90, a * 57.3, 0], m, .6); } } // 7: la corona
}
export function tumba(z, x, w, k) { const c = ['b8a8c8', 'c8bcd8', 'a89ab8'][k % 3]; z.pon(caja(), [x, .1, w], [1.1, .2, 1.5], 0, '8a7a9a'); if (k % 3 === 1) { z.pon(cil(12), [x, .85, w], [.5, .16, .5], [0, 0, 90], c); z.pon(caja(), [x, .5, w], [.16, .8, 1], 0, c); } else { z.pon(caja(), [x, .75, w], [.18, 1.2, .9], [0, 0, k % 2 ? 4 : -3], c); z.pon(cono(4), [x, 1.5, w], [.5, .35, .5], [0, 45, 0], c); } }
