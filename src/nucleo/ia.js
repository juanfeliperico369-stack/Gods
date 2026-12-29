// La mente del rival: `nivel` va de 0 (aprendiz) a 1 (dios furioso). Decide cada cierto número de cuadros, como una persona con reflejos.
export class Mente {
  constructor(n, nivel, estilo = 'bravo', r = Math.random) { Object.assign(this, { n, nivel, estilo, r, espera: 20, plan: null, dur: 0, lado: 1, harto: 0, ant: '' }); }
  piensa(c) {
    const yo = c.f[this.n], el = c.f[1 - this.n], r = this.r, N = this.nivel, i = { mx: 0, mz: 0 };
    const dx = el.x - yo.x, dz = el.z - yo.z, dist = Math.hypot(dx, dz) || .01, ux = dx / dist, uz = dz / dist;
    if (c.fin || c.listo) return i;
    // Leer la costumbre: cada golpe básico seguido se nota más; variar lo borra. Machacar un botón deja de servir
    if (el.st !== this.ant) { if (el.st === 'cast' || el.st === 'atrapa' || el.st === 'dodge') this.harto *= .5; this.ant = el.st; } if (el.st === 'atk' && el.t === 1) this.harto = el.mov.pose[0] === 'l' ? Math.min(16, this.harto + 1) : this.harto * .4; this.harto *= .9985;
    const leo = Math.min(1, Math.max(0, this.harto - 5) / 6) * Math.min(1, N * 1.5);
    // Reflejos: ver venir un golpe o un rayo
    const viene = el.st === 'atk' && el.fase === 0 && dist < el.mov.alc + .5 && el.t === Math.max(2, Math.round((9 - N * 6) * (1 - leo) + 4 * leo));
    const rayo = c.cosas.some(q => q.i !== this.n && ((q.k === 'rayo' || q.k === 'ult') && q.en - q.t < 14 && q.en > q.t && Math.hypot(q.x - yo.x, q.z - yo.z) < q.r + .3 || (q.k === 'proy' || q.k === 'hielo') && Math.hypot(q.x - yo.x, q.z - yo.z) < 2 || q.k === 'zona' && Math.hypot(q.x - yo.x, q.z - yo.z) < q.r));
    if (viene && r() < .12 + N * .6 + leo * .5) this.pon(el.mov.agarre ? (r() < .5 ? 'golpe' : 'esquiva') : r() < (this.estilo === 'muro' ? .85 : .62) ? 'guardia' : 'esquiva', 16 + r() * 10);
    else if (rayo && c.t % 9 === 0 && r() < .1 + N * .55) this.pon('esquiva', 3);
    else if (--this.espera <= 0) { this.decide(c, yo, el, dist); this.espera = Math.round(30 - N * 20 + r() * (22 - N * 10)); }
    if (this.dur-- <= 0) this.plan = 'sigue';
    const P = this.plan;
    if (P === 'guardia') i.G = 1;
    else if (P === 'esquiva') { i.D = 1; const s = this.lado; i.mx = -uz * s - ux * .4; i.mz = ux * s - uz * .4; this.pon('sigue', 10); }
    else if (P === 'golpe') { if (dist > 1.55) { i.mx = ux; i.mz = uz; } else if (c.t % 5 === 0) { const f = yo.st === 'atk' && yo.golpeado; if (!f || r() < .5 + N * .5) i[f && yo.mov.pose === 'l2' && r() < .55 ? 'H' : 'L'] = 1; } }
    else if (P === 'fuerte') { if (dist > 1.9) { i.mx = ux; i.mz = uz; } else { if (r() < .4) { i.mx = -ux; i.mz = -uz; } i.H = 1; this.pon('sigue', 14); } }
    else if (P === 'agarre') { if (dist > 1.25) { i.mx = ux; i.mz = uz; } else { i.T = 1; this.pon('sigue', 16); } }
    else if (P === 'aleja') { i.mx = -ux - uz * this.lado * .7; i.mz = -uz + ux * this.lado * .7; if (Math.hypot(yo.x, yo.z) > 6.8) { i.mx = -uz * this.lado; i.mz = ux * this.lado; } }
    else if (P === 'ronda') { i.mx = -uz * this.lado * .8 + ux * .15; i.mz = ux * this.lado * .8 + uz * .15; }
    else if (P && P[0] === 'P') { i[P] = 1; this.pon('sigue', 12); }
    else if (P === 'U' || P === 'V') { i[P] = 1; this.pon('sigue', 12); }
    else if (dist > 1.7) { i.mx = ux * .9; i.mz = uz * .9; }
    if (yo.st === 'agarrado' && yo.t === 6 && r() < N * .55) i.T = 1;
    return i;
  }
  pon(p, d) { this.plan = p; this.dur = d; }
  decide(c, yo, el, dist) {
    const r = this.r, N = this.nivel, E = this.estilo; if (r() < .4) this.lado *= -1;
    if (c.feDe(this.n) >= 68 && !yo.verdadUsada && r() < .25 + N * .6) return this.pon('V', 4);
    if (yo.es >= 300 && dist < 4 && r() < .25 + N * .5) return this.pon('U', 4);
    const caro = yo.verdad ? 60 : 100;
    if (yo.es >= caro && r() < (E === 'brujo' ? .6 : .3) + N * .15) {
      const op = yo.d.p.map((p, k) => [k, this.vale(p.t, yo, el, dist)]).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]);
      if (op.length) return this.pon('P' + (op[r() < .75 ? 0 : op.length - 1][0] + 1), 4);
    }
    if (el.st === 'stun') return this.pon(r() < .3 ? 'fuerte' : 'golpe', 40);
    if (el.st === 'ko') return this.pon('aleja', 30); if (el.st === 'down') return this.pon('ronda', 24);
    if (el.st === 'guard' && dist < 2.6 && r() < .3 + N * .5) return this.pon(r() < .75 ? 'agarre' : 'fuerte', 30);
    if (dist < 2.6) {
      const k = r(); const ag = E === 'bravo' ? .62 : E === 'muro' ? .42 : E === 'brujo' ? .5 : .52;
      if (k < ag * (.55 + N * .5)) return this.pon('golpe', 34); if (k < .62) return this.pon('fuerte', 26); if (k < .7) return this.pon('agarre', 26);
      if (k < .8) return this.pon('guardia', 22); return this.pon(E === 'brujo' || E === 'trampa' ? 'aleja' : 'ronda', 24);
    }
    if (E === 'brujo' && dist < 4 && r() < .3) return this.pon('aleja', 34);
    this.pon(r() < .22 ? 'ronda' : 'sigue', 30);
  }
  vale(t, yo, el, d) {
    const h = yo.hp / yo.hpMax;
    if (t === 'cura') return h < .6 ? 2 + (1 - h) * 3 : 0; if (t === 'esc') return yo.escudo > 0 ? 0 : 1.6; if (t === 'dren') return d < 4 ? 2.4 : 0;
    if (t === 'onda') return d < 3.4 ? 2.3 : 0; if (t === 'emb') return d > 1.6 && d < 5.5 ? 2.2 : 0; if (t === 'tele') return d > 2 ? 2.1 : .8;
    if (t === 'zona') return 1.7; return d > 2 ? 2 : 1.1;
  }
}
