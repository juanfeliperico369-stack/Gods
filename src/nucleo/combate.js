// El combate, sin gráficos: avanza a 60 pasos por segundo y deja en `ev` lo que la vista y el sonido deben mostrar.
// Se puede correr en Node (tests/simular.mjs), así el equilibrio se mide sin abrir el navegador.
import { azar } from './azar.js';

export const RADIO = 8.6;
// ini: cuadros antes de pegar · act: cuadros que pega · rec: recuperación · emp: empuje · atu: aturdimiento
export const GOLPES = {
  l1: { ini: 6, act: 3, rec: 10, d: 4, alc: 1.75, emp: .055, atu: 17, gu: 7, av: .06, pose: 'l1' },
  l2: { ini: 6, act: 3, rec: 11, d: 4, alc: 1.8, emp: .06, atu: 18, gu: 7, av: .07, pose: 'l2' },
  l3: { ini: 8, act: 4, rec: 16, d: 7, alc: 1.95, emp: .17, atu: 24, gu: 11, av: .08, pose: 'l3' },
  h1: { ini: 16, act: 4, rec: 20, d: 12, alc: 2.15, emp: .2, atu: 28, gu: 26, av: .07, pose: 'h1', fuerte: 1 },
  h2: { ini: 11, act: 5, rec: 22, d: 9, alc: 1.95, emp: .05, atu: 30, gu: 18, av: .06, pose: 'h2', lanza: .2, fuerte: 1 },
  ag: { ini: 8, act: 3, rec: 24, d: 13, alc: 1.45, pose: 'ag', agarre: 1, av: .05 }
};
export const COSTO = 100, SIGUE = 50, ESPERA = 240, ESMAX = 300, FE_VERDAD = 68, DUR_VERDAD = 600;
export const PODERES = ['proy', 'rayo', 'onda', 'emb', 'zona', 'dren', 'cura', 'esc', 'tele', 'hielo', 'lluvia', 'inv'];
export const DOGMAS = ['trueno', 'balanza', 'sangre', 'engano', 'marea', 'forja', 'muerte', 'sol', 'noche', 'destino', 'cosecha', 'guerra', 'caos', 'silencio'];
const LIM = (v, a, b) => v < a ? a : v > b ? b : v;
export const NADA = Object.freeze({ mx: 0, mz: 0 });

function luchador(d, lado, m = {}) {
  const [fue, vel, def, esp] = d.s;
  const k = d.k || 1, hp = Math.round((196 + def * 17) * k * (m.vida || 1)); // k: ajuste fino de src/datos/equilibrio.js
  return {
    d, lado, x: lado ? 2.6 : -2.6, y: 0, z: 0, px: lado ? 2.6 : -2.6, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, rot: lado ? -Math.PI / 2 : Math.PI / 2,
    hp, hpMax: hp, guardia: 100, es: 60 + (m.es || 0), st: 'idle', t: 0, dur: 0, mov: null, buf: null, bufT: 0, golpeado: false,
    combo: 0, comboT: 0, recibidos: 0, esquivaT: 0, inv: 0, escudo: 0, escudoT: 0, verdad: 0, verdadUsada: 0, gT: 99, hereje: 1,
    dano: (.82 + .06 * fue) * k * (m.dano || 1), rap: .88 + .045 * vel, res: m.res || 1, ganaEs: (.8 + .09 * esp) * (m.ganaEs || 1), ganaFe: m.ganaFe || 1, ven: m.ven || 8,
    lejos: 0, sinGolpe: 0, destino: d.dog === 'destino' ? 1 : 0, sombra: 0, stats: { golpes: 0, max: 0, parry: 0, dano: 0, poder: 0, agarre: 0 }
  };
}

export class Combate {
  constructor(a, b, o = {}) {
    this.r = azar(o.semilla ?? 1); this.f = [luchador(a, 0, o.modA), luchador(b, 1, o.modB)];
    this.o = o; this.fe = 50; this.t = 0; this.pausa = 0; this.ev = []; this.cosas = []; this.fin = null; this.lim = (o.tiempo ?? 99) * 60; this.listo = o.sinIntro ? 0 : 100;
    // Dúo: quien espera en la banca, el que cayó y va a ser reemplazado, el descanso entre relevos y lo que cuesta un rescate
    this.banca = [o.a2 ? luchador(o.a2, 0, o.modA) : null, o.b2 ? luchador(o.b2, 1, o.modB) : null]; this.caido = [0, 0]; this.relT = [0, 0]; this.precio = [o.conA ? 60 : 100, o.conB ? 60 : 100];
    this.duo = !!(o.a2 || o.b2); if (this.duo) this.f.forEach((f, n) => { const q = this.banca[n], v = (n ? o.vidasB : o.vidasA) || [1, 1]; [f, q].forEach((w, k) => { if (!w) return; w.pu = k; w.hpMax = Math.round(w.hpMax * .62); w.hp = w.hpIn = w.tope = Math.max(1, w.hpMax * v[k]); w.stats = f.stats; }); }); this.total = this.f.map((f, n) => f.hpMax + (this.banca[n]?.hpMax || 0));
    this.quietud = o.quietud || 0;           // prueba de la quietud: gana quien aguanta sin pegar
  }
  feDe(i) { return i ? 100 - this.fe : this.fe; }
  mueveFe(i, n) { const f = this.f[i], o = this.f[1 - i]; n *= f.ganaFe; if (o.d.dog === 'silencio' && n > 0) n *= .45; this.fe = LIM(this.fe + (i ? -n : n), 0, 100); }
  e(k, x = {}) { this.ev.push({ k, ...x }); }
  pon(f, st, dur = 0) { f.st = st; f.t = 0; f.dur = dur; f.mov = null; f.golpeado = false; }
  libre(f) { return f.st === 'idle' || f.st === 'walk' || f.st === 'guard'; }

  paso(inA = NADA, inB = NADA) {
    if (this.fin && this.fin.t++ > 9999) return;
    if (this.pausa > 0) { this.pausa--; this.guarda(this.f[0], inA); this.guarda(this.f[1], inB); return; }
    this.t++; for (const f of this.f) { f.px = f.x; f.py = f.y; f.pz = f.z; }
    if (this.listo > 0) { this.listo--; if (!this.listo) this.e('pelea'); inA = inB = NADA; }
    if (this.fin) inA = inB = NADA;
    if (this.duo && !this.fin && !this.listo) { this.releva(0); this.releva(1); }
    const [a, b] = this.f;
    this.controla(a, inA, b, 0); this.controla(b, inB, a, 1);
    this.mueve(a, b); this.mueve(b, a); this.separa(a, b);
    if (this.t & 1) { this.pega(a, b, 0); this.pega(b, a, 1); } else { this.pega(b, a, 1); this.pega(a, b, 0); } // si chocan en el mismo cuadro, la prioridad se alterna: ningún lado manda
    this.cosasPaso(); if (!this.fin && !this.listo) { this.dogma(0); this.dogma(1); }
    if (!this.fin && !this.listo) {
      if (this.quietud) { if (a.stats.golpes > 0) this.acaba(1, 'ira'); else if (--this.quietud <= 0) this.acaba(0, 'quietud'); }
      if (this.lim > 0 && !this.quietud && --this.lim <= 0) { const pa = this.vidaDe(0), pb = this.vidaDe(1); this.acaba(pa === pb ? (this.fe >= 50 ? 0 : 1) : pa > pb ? 0 : 1, 'tiempo'); }
    }
  }
  vidaDe(n) { return (this.f[n].hp + (this.banca[n]?.hp || 0)) / this.total[n]; }
  // Un solo botón, tres relevos: en calma es gratis, a mitad de un golpe sigue el combo y si te están pegando es un rescate
  releva(n) {
    const f = this.f[n], q = this.banca[n]; if (this.relT[n] > 0) this.relT[n]--; if (this.caido[n]) { if (!--this.caido[n]) this.cambia(n, 'cae'); return; } if (!q) return; if (q.hp < q.tope) q.hp = Math.min(q.tope, q.hp + .045);
    if (!(f.rB > 0)) return; f.rB--; if (this.relT[n]) return;
    if (this.libre(f)) this.cambia(n, 'calma'); else if (f.st === 'atk' && f.golpeado && !f.mov.agarre && f.es >= SIGUE) this.cambia(n, 'golpe'); else if ((f.st === 'hit' || f.st === 'air') && f.es >= this.precio[n]) this.cambia(n, 'rescate');
  }
  cambia(n, modo) {
    const f = this.f[n], q = this.banca[n], o = this.f[1 - n], dx = o.x - f.x, dz = o.z - f.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, at = modo === 'golpe' ? .1 : modo === 'cae' ? 5 : 1.1;
    f.tope = Math.min(f.hpMax, f.hp + Math.max(0, f.hpIn - f.hp) * .4); f.verdad = f.escudo = f.escudoT = f.rB = f.vy = f.hielo = 0; f.y = 0; this.f[n] = q; this.banca[n] = f.hp > 0 ? f : null; this.relT[n] = modo === 'cae' ? 90 : ESPERA;
    Object.assign(q, { x: f.x - ux * at, z: f.z - uz * at, y: 0, vx: 0, vy: 0, vz: 0, rot: Math.atan2(dx, dz), hpIn: q.hp, es: f.es - (modo === 'golpe' ? SIGUE : modo === 'rescate' ? this.precio[n] : 0), guardia: Math.max(60, f.guardia), hereje: f.hereje, combo: modo === 'golpe' ? f.combo : 0, comboT: modo === 'golpe' ? 70 : 0, recibidos: 0, lejos: 0, sinGolpe: 0, buf: null, bufT: 0, rB: 0, esquivaT: 0, inv: modo === 'cae' ? 60 : modo === 'rescate' ? 34 : 12, proyectado: 0 }); this.dentro(q); q.px = q.x; q.py = 0; q.pz = q.z;
    if (modo === 'golpe') { this.ataca(q, 'l3', 3); q.t = 1; } else { this.pon(q, 'dodge', 16); q.ex = ux; q.ez = uz; }
    if (modo === 'rescate') { q.stats.rescate = (q.stats.rescate || 0) + 1; this.pausa = 8; if (d < 3.4 && !this.invul(o)) { this.pon(o, 'stun', 30); this.empuja(o, q, .24); o.combo = 0; } }
    this.e('relevo', { i: n, modo, x: q.x, z: q.z, sale: f });
  }
  guarda(f, i) { if (i.R) f.rB = 9; for (const k of ['V', 'U', 'P1', 'P2', 'P3', 'T', 'D', 'H', 'L']) if (i[k]) { f.buf = k; f.bufT = 9; f.bmx = i.mx; f.bmz = i.mz; break; } }

  controla(f, i, o, n) {
    f.t++; f.gT++; if (f.bufT > 0 && --f.bufT === 0) f.buf = null; if (f.esquivaT > 0) f.esquivaT--; if (f.inv > 0) f.inv--;
    if (f.escudoT > 0 && --f.escudoT === 0) f.escudo = 0;
    if (f.verdad > 0 && --f.verdad === 0) this.e('verdadFin', { i: n });
    if (f.comboT > 0 && --f.comboT === 0) f.combo = 0;
    f.sinGolpe++;
    if (!this.fin && f.sinGolpe > 60 && f.st !== 'guard') f.guardia = Math.min(100, f.guardia + (f.d.dog === 'forja' ? .45 : .28));
    this.guarda(f, i);
    const dx = o.x - f.x, dz = o.z - f.z, dist = Math.hypot(dx, dz) || .001, mira = Math.atan2(dx, dz);
    if (f.st === 'atk') {
      const g = f.mov, k = f.rap; f.fase = f.t * k < g.ini ? 0 : f.t * k < g.ini + g.act ? 1 : 2;
      if (f.fase === 0) { f.rot = giro(f.rot, mira, .16); if (dist > 1.05) { f.vx += Math.sin(f.rot) * g.av * .32; f.vz += Math.cos(f.rot) * g.av * .32; } }
      // Encadenar: si el golpe conectó (o fue bloqueado) se puede soltar el siguiente antes de recuperar
      if (f.golpeado && f.t * k >= g.ini + g.act + 1 && f.buf && f.cad < 5) {
        const s = f.buf === 'L' ? (g === GOLPES.l1 ? 'l2' : g === GOLPES.l2 ? 'l3' : null) : f.buf === 'H' && !g.fuerte && !g.agarre ? (this.hacia(f, i, dx, dz, dist) > .3 ? 'h1' : 'h2') : null;
        if (s) { this.ataca(f, s, f.cad + 1); return; }
        if ((f.buf[0] === 'P' || f.buf === 'U') && this.poder(f, o, n, f.buf)) return;
      }
      if (f.t * k >= g.ini + g.act + g.rec) this.pon(f, 'idle');
      return;
    }
    if (f.st === 'cast') { if (f.t < f.lanzaEn) f.rot = giro(f.rot, mira, .2); if (f.t === f.lanzaEn) this.suelta(f, o, n); if (f.t >= f.dur) this.pon(f, 'idle'); return; }
    if (f.st === 'emb') { f.vx = Math.sin(f.rot) * .3; f.vz = Math.cos(f.rot) * .3; if (!f.golpeado && dist < 1.5 && o.y < 1.4) { f.golpeado = true; this.dana(n, f.pd, { emp: .16, lanza: .17, atu: 30, gu: 22, poder: 1 }); this.pon(f, 'cast', 16); f.lanzaEn = -1; return; } if (f.t > f.dur) this.pon(f, 'idle'); return; }
    if (f.st === 'dodge') { if (f.t < 13) { f.vx = f.ex * .19 * (.9 + f.rap * .15); f.vz = f.ez * .19 * (.9 + f.rap * .15); } if (f.t >= f.dur) this.pon(f, 'idle'); return; }
    if (f.st === 'hit' || f.st === 'stun' || f.st === 'verdad' || f.st === 'atrapa') { if (f.t >= f.dur) { this.pon(f, 'idle'); if (f.recibidos) f.recibidos = 0; } return; }
    if (f.st === 'agarrado') { if (f.t < 9 && f.buf === 'T') { f.buf = null; this.pon(f, 'idle'); this.pon(o, 'hit', 18); f.vx = -Math.sin(f.rot) * .15; f.vz = -Math.cos(f.rot) * .15; this.e('zafa', { i: n }); } else if (f.t >= 22) { this.lanzado(f, o, 1 - n); } return; }
    if (f.st === 'air') { if (f.y <= 0 && f.vy <= 0) { this.pon(f, 'down', 34); this.e('cae', { x: f.x, z: f.z }); } return; }
    if (f.st === 'down') { if (f.t >= f.dur) { this.pon(f, 'up', 20); f.inv = 26; f.recibidos = 0; } return; }
    if (f.st === 'up') { if (f.t >= f.dur) this.pon(f, 'idle'); return; }
    if (f.st === 'ko' || f.st === 'win') return;
    // ---- libre ----
    f.rot = giro(f.rot, mira, .22);
    const B = f.bufT > 0 ? f.buf : null, mh = Math.hypot(i.mx, i.mz);
    if (B) {
      f.buf = null; f.bufT = 0;
      if (B === 'D' && f.esquivaT <= 0) {
        const m = Math.hypot(f.bmx, f.bmz); f.ex = m > .2 ? f.bmx / m : -dx / dist; f.ez = m > .2 ? f.bmz / m : -dz / dist;
        this.pon(f, 'dodge', 21); f.esquivaT = 30; this.e('esquiva', { i: n }); return;
      }
      if (B === 'V' && this.feDe(n) >= FE_VERDAD && !f.verdadUsada) { f.verdadUsada = 1; f.verdad = DUR_VERDAD; this.pon(f, 'verdad', 40); f.inv = 44; this.pausa = 14; this.e('verdad', { i: n }); if (dist < 3) this.empuja(o, f, .22); return; }
      if ((B[0] === 'P' || B === 'U') && this.poder(f, o, n, B)) return;
      if (B === 'T') { this.ataca(f, 'ag', 1); return; }
      if (B === 'L') { this.ataca(f, 'l1', 1); return; }
      if (B === 'H') { this.ataca(f, this.hacia(f, { mx: f.bmx, mz: f.bmz }, dx, dz, dist) < -.3 ? 'h2' : 'h1', 1); return; }
    }
    if (i.G) { if (f.st !== 'guard') { this.pon(f, 'guard'); f.gT = 0; } f.vx *= .7; f.vz *= .7; if (mh > .3) { f.vx += i.mx * .006; f.vz += i.mz * .006; } return; }
    if (mh > .15) { if (f.st !== 'walk') this.pon(f, 'walk'); const v = .0135 * (.8 + .06 * f.d.s[1]) * Math.min(1, mh) * (f.verdad ? 1.15 : 1); f.vx += i.mx / Math.max(1, mh) * v; f.vz += i.mz / Math.max(1, mh) * v; }
    else if (f.st !== 'idle') this.pon(f, 'idle');
  }
  hacia(f, i, dx, dz, dist) { const m = Math.hypot(i.mx, i.mz); return m < .2 ? 0 : (i.mx * dx + i.mz * dz) / (m * dist); }
  ataca(f, k, cad) { this.pon(f, 'atk'); f.mov = GOLPES[k]; f.cad = cad; f.fase = 0; f.buf = null; f.bufT = 0; this.e('ataca', { i: f.lado, k }); }

  poder(f, o, n, B) {
    if (B === 'U') { if (f.es < ESMAX) return false; f.es = 0; this.pon(f, 'cast', 62); f.lanzaEn = 40; f.pw = { t: 'ult' }; f.inv = 40; this.pausa = 26; this.e('ult', { i: n }); f.buf = null; return true; }
    const costo = f.verdad ? COSTO * .6 : COSTO; if (f.es < costo) { this.e('seco', { i: n }); return false; }
    const p = f.d.p[+B[1] - 1]; f.es -= costo; f.buf = null; f.stats.poder++;
    this.pon(f, 'cast', p.t === 'rayo' || p.t === 'lluvia' ? 32 : 28); f.lanzaEn = p.t === 'cura' ? 20 : 12; f.pw = p; this.e('poder', { i: n, n: +B[1] - 1, t: p.t }); return true;
  }
  suelta(f, o, n) {
    const p = f.pw, esp = (.8 + .08 * f.d.s[3]) * f.dano / (.82 + .06 * f.d.s[0]), D = v => v * esp, s = Math.sin(f.rot), c = Math.cos(f.rot);
    const cosa = (x) => this.cosas.push({ i: n, t: 0, ...x });
    if (p.t === 'ult') { cosa({ k: 'ult', x: o.x, z: o.z, d: D(34), r: 3.1, en: 14, vida: 34 }); return; }
    if (p.t === 'proy') cosa({ k: 'proy', x: f.x + s * .8, z: f.z + c * .8, vx: s * .23, vz: c * .23, d: D(11), r: .75, vida: 90 });
    if (p.t === 'hielo') cosa({ k: 'hielo', x: f.x + s * .8, z: f.z + c * .8, vx: s * .17, vz: c * .17, d: D(9), r: .85, vida: 100 });
    if (p.t === 'inv') cosa({ k: 'inv', x: f.x + s * .9, z: f.z + c * .9, vx: 0, vz: 0, d: D(4.6), r: .85, vida: 260, g: 3, cd: 0 });
    if (p.t === 'rayo') cosa({ k: 'rayo', x: o.x, z: o.z, d: D(13), r: 1.25, en: 26, vida: 40 });
    if (p.t === 'lluvia') for (let j = 0; j < 6; j++) cosa({ k: 'rayo', chico: 1, x: LIM(o.x + this.r.entre(-1.7, 1.7), -RADIO, RADIO), z: LIM(o.z + this.r.entre(-1.7, 1.7), -RADIO, RADIO), d: D(7), r: 1, en: 20 + j * 9, vida: 32 + j * 9 });
    if (p.t === 'onda') cosa({ k: 'onda', x: f.x, z: f.z, d: D(11), r: .4, vida: 26 });
    if (p.t === 'zona') cosa({ k: 'zona', x: o.x, z: o.z, d: D(2.7), r: 2, vida: 210 });
    if (p.t === 'dren') { this.e('dren', { i: n }); if (Math.hypot(o.x - f.x, o.z - f.z) < 4.4 && !this.invul(o)) { const q = this.dana(n, D(9), { emp: .02, atu: 26, gu: 14, poder: 1 }); this.cura(f, q * .8); } }
    if (p.t === 'cura') { this.cura(f, 13 * (.8 + .08 * f.d.s[3])); this.mueveFe(n, 4); }
    if (p.t === 'esc') { f.escudo = 16 * (.8 + .08 * f.d.s[3]); f.escudoT = 420; this.e('escudo', { i: n }); }
    if (p.t === 'tele') { this.e('tele', { x: f.x, z: f.z, i: n }); const os = Math.sin(o.rot), oc = Math.cos(o.rot); f.x = o.x - os * 1.2; f.z = o.z - oc * 1.2; f.rot = Math.atan2(o.x - f.x, o.z - f.z); this.dentro(f); this.e('tele', { x: f.x, z: f.z, i: n }); this.ataca(f, 'h1', 3); f.t = 7; }
    if (p.t === 'emb') { f.pd = D(10); this.pon(f, 'emb', 26); }
  }
  cura(f, v) { if (f.hp <= 0) return; v = Math.min(v, f.hpMax - f.hp); if (v > 0) { f.hp += v; this.e('cura', { i: f.lado, v }); } }
  invul(o) { return o.inv > 0 || (o.st === 'dodge' && o.t >= 2 && o.t <= 14) || o.st === 'down' || o.st === 'up' || o.st === 'ko' || o.st === 'agarrado'; }

  pega(f, o, n) {
    if (f.st !== 'atk' || f.fase !== 1 || f.golpeado) return;
    const g = f.mov, dx = o.x - f.x, dz = o.z - f.z, dist = Math.hypot(dx, dz);
    if (dist > g.alc * (f.verdad ? 1.12 : 1) || o.y > 2.1) return;
    if (Math.cos(Math.atan2(dx, dz) - f.rot) < .55) return;
    if (this.invul(o)) { if (o.st === 'dodge' && !o.premio) { o.premio = 1; setPremio(o); this.gana(o, 1 - n, 14, 3); if (o.d.dog === 'engano') { o.es = Math.min(ESMAX, o.es + 35); this.e('doble', { i: 1 - n, x: o.x, z: o.z }); } if (o.d.dog === 'noche') o.sombra = 90; this.e('casi', { i: 1 - n }); } return; }
    f.golpeado = true;
    if (g.agarre) {
      if (o.st === 'air' || (o.st === 'atk' && o.fase === 1)) return;
      this.pon(o, 'agarrado'); this.pon(f, 'atrapa', 34); o.rot = f.rot + Math.PI; o.x = f.x + Math.sin(f.rot) * .85; o.z = f.z + Math.cos(f.rot) * .85; o.quien = f; f.stats.agarre++; this.e('agarra', { i: n }); return;
    }
    this.dana(n, g.d * f.dano, { emp: g.emp, atu: g.atu, gu: g.gu, lanza: g.lanza, fuerte: g.fuerte });
  }
  lanzado(o, f, n) {
    const d = GOLPES.ag.d * f.dano; this.pon(o, 'air'); o.vy = .15; o.y = .3; o.vx = Math.sin(f.rot) * .25; o.vz = Math.cos(f.rot) * .25; o.proyectado = 1; this.resta(o, d, n); this.pausa = 6; this.gana(f, n, 12, 5); this.e('golpe', { i: n, x: o.x, z: o.z, y: 1, d, fuerte: 1, lanza: 1 });
  }
  gana(f, n, es, fe) { f.es = Math.min(ESMAX, f.es + es * f.ganaEs * (f.d.dog === 'sol' ? 1.6 : 1)); if (fe) this.mueveFe(n, fe); }
  empuja(o, f, v) { const a = Math.atan2(o.x - f.x, o.z - f.z); o.vx += Math.sin(a) * v; o.vz += Math.cos(a) * v; }

  dana(n, d, g) {
    const f = this.f[n], o = this.f[1 - n]; if (this.fin || this.caido[1 - n]) return 0;
    d *= .92 + this.feDe(n) / 620; if (f.verdad) d *= 1.2; if (f.sombra > 0) { d *= 1.35; f.sombra = 0; this.e('sombra', { i: n }); }
    if (f.d.dog === 'muerte' && f.hp < f.hpMax * .42) d *= 1.32;
    if ((f.d.dog === 'balanza' || o.d.dog === 'balanza') && o.hp / o.hpMax > f.hp / f.hpMax) d *= 1.1;
    d *= o.res;
    const frente = Math.cos(Math.atan2(f.x - o.x, f.z - o.z) - o.rot) > .1;
    if (o.st === 'guard' && frente && !g.irrompible) {
      if (o.gT <= o.ven && !g.ult) {              // desvío perfecto
        o.stats.parry++; this.pausa = 9; this.gana(o, 1 - n, 30, 9); o.inv = 12; if (!g.lejos) { this.pon(f, 'stun', 46); if (o.d.dog === 'forja') this.resta(f, d * .8, 1 - n); }
        this.e('desvio', { i: 1 - n, x: (f.x + o.x) / 2, z: (f.z + o.z) / 2 }); return 0;
      }
      o.guardia -= g.gu || 8; o.sinGolpe = 0; this.empuja(o, f, (g.emp || .05) * .8); this.gana(f, n, 3, .6); this.gana(o, 1 - n, 4, 0); this.pausa = 3; o.vibra = 6;
      const chip = g.ult ? d * .45 : g.poder ? d * .15 : 0; if (chip) this.resta(o, chip, n);
      this.e('bloqueo', { i: 1 - n, x: (f.x + o.x) / 2, z: (f.z + o.z) / 2 });
      if (o.guardia <= 0) { o.guardia = 60; this.pon(o, 'stun', 74); this.mueveFe(n, 8); this.e('rompe', { i: 1 - n, x: o.x, z: o.z }); }
      return chip;
    }
    f.combo = f.comboT > 0 ? f.combo + 1 : 1; f.comboT = 70; f.stats.golpes++; f.stats.max = Math.max(f.stats.max, f.combo); o.recibidos++;
    if (f.d.dog !== 'guerra') d *= Math.max(.42, 1 - .1 * Math.max(0, o.recibidos - 2)); else d *= Math.max(.7, 1 - .05 * Math.max(0, o.recibidos - 2));
    const contra = o.st === 'atk' && o.fase === 0; if (contra) d *= 1.2;
    if (o.escudo > 0) { const q = Math.min(o.escudo, d); o.escudo -= q; d -= q; this.e('escudoGolpe', { i: 1 - n }); if (d <= 0) return 0; }
    this.resta(o, d, n); f.stats.dano += d; o.sinGolpe = 0;
    if (f.d.dog === 'sangre' && g.fuerte) this.cura(f, d * .28);
    this.gana(f, n, 7 + d * .9, 1.2 + d * .22); this.gana(o, 1 - n, 3 + d * .45, 0);
    this.pausa = g.ult ? 16 : g.fuerte || g.lanza ? 8 : 4;
    this.empuja(o, f, g.emp || .05);
    const aire = o.y > .05 || o.st === 'air';
    if (o.hp > 0) {
      if (o.verdad && !g.fuerte && !g.poder && !g.ult) o.vibra = 8;                         // en su forma verdadera no se inmuta con golpes leves
      else if (g.lanza || aire || g.ult) { this.pon(o, 'air'); o.vy = g.ult ? .24 : aire ? Math.max(.085, .13 - o.recibidos * .008) : g.lanza; o.proyectado = g.fuerte || g.ult || g.poder ? 1 : 0; }
      else if (g.hielo) { this.pon(o, 'stun', 58); o.hielo = 58; }
      else { this.pon(o, 'hit', g.atu || 18); o.lado2 = this.r() < .5 ? -1 : 1; }
    }
    this.e('golpe', { i: n, x: o.x, z: o.z, y: o.y + 1.25, d, fuerte: g.fuerte || g.poder || g.ult ? 1 : 0, combo: f.combo, contra, lanza: !!g.lanza, ult: g.ult });
    return d;
  }
  resta(o, d, n) {
    if (this.fin || this.caido[o.lado]) return; o.hp -= d;
    if (o.hp <= 0) {
      if (o.destino) { o.destino = 0; o.hp = 1; o.inv = 70; this.e('destino', { i: o.lado }); return; }
      if (this.banca[o.lado]) { o.hp = 0; this.pon(o, 'ko'); o.vy = .15; o.y = Math.max(o.y, .05); this.empuja(o, this.f[n], .12); this.caido[o.lado] = 95; this.pausa = 18; this.mueveFe(n, 6); this.e('cae1', { i: o.lado, d: o.d, m: this.banca[o.lado].d }); return; }
      o.hp = 0; this.acaba(n, 'ko');
    }
  }
  acaba(n, por) { if (this.fin) return; const o = this.f[1 - n]; this.fin = { g: n, por, t: 0 }; if (por === 'ko') { this.pon(o, 'ko'); o.vy = .17; o.y = Math.max(o.y, .05); this.empuja(o, this.f[n], .16); this.pausa = 26; } else this.pon(o, 'stun', 9999); this.e('fin', { g: n, por }); }

  mueve(f) {
    const aire = f.y > 0 || f.vy > 0, r = aire ? .985 : f.st === 'dodge' || f.st === 'emb' ? .8 : .84;
    if (f.st === 'agarrado') { f.vx = f.vz = 0; return; }
    f.x += f.vx; f.z += f.vz; f.vx *= r; f.vz *= r;
    if (aire) { f.vy -= .0085; f.y += f.vy; if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.st === 'ko') this.e('cae', { x: f.x, z: f.z }); } }
    if (f.st !== 'dodge') f.premio = 0; if (f.sombra > 0) f.sombra--; if (f.vibra > 0) f.vibra--; if (f.hielo > 0) f.hielo--;
    this.dentro(f);
    if (f.st === 'win') return; if (this.fin && this.fin.g === f.lado && this.fin.t > 40 && this.libre(f)) this.pon(f, 'win');
  }
  dentro(f) {
    const d = Math.hypot(f.x, f.z); if (d <= RADIO) return; const v = Math.hypot(f.vx, f.vz);
    f.x *= RADIO / d; f.z *= RADIO / d;
    // El borde duele si llegas volando (y el doble bajo el dogma de la marea)
    if (f.proyectado && f.st === 'air' && v > .1) { f.proyectado = 0; const rival = 1 - f.lado; const m = this.f.some(q => q.d.dog === 'marea') ? 2 : 1; this.resta(f, 5 * m, rival); this.mueveFe(rival, 3); f.vx *= -.45; f.vz *= -.45; f.vy = Math.max(f.vy, .1); this.pausa = 6; this.e('muro', { x: f.x, z: f.z, y: f.y + 1 }); }
  }
  separa(a, b) { if (a.st === 'agarrado' || b.st === 'agarrado' || Math.abs(a.y - b.y) > 1.3) return; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, m = .82 - d; if (m > 0) { const x = dx / d * m / 2, z = dz / d * m / 2; a.x -= x; a.z -= z; b.x += x; b.z += z; } }

  cosasPaso() {
    for (const q of this.cosas) {
      q.t++; const f = this.f[q.i], o = this.f[1 - q.i], dist = Math.hypot(o.x - q.x, o.z - q.z), inv = this.invul(o);
      if (q.k === 'proy' || q.k === 'hielo') { q.x += q.vx; q.z += q.vz; if (dist < q.r && o.y < 1.9 && !inv) { q.vida = 0; this.dana(q.i, q.d, { emp: .1, atu: 24, gu: 12, poder: 1, lejos: 1, hielo: q.k === 'hielo' }); this.e('estalla', { x: q.x, z: q.z, i: q.i }); } }
      else if (q.k === 'inv') { const s = .0042; q.vx = (q.vx + (o.x - q.x) / (dist || 1) * s) * .965; q.vz = (q.vz + (o.z - q.z) / (dist || 1) * s) * .965; q.x += q.vx; q.z += q.vz; if (q.cd > 0) q.cd--; else if (dist < q.r && !inv && o.y < 1.9) { q.cd = 34; if (--q.g <= 0) q.vida = 0; this.dana(q.i, q.d, { emp: .05, atu: 20, gu: 7, poder: 1, lejos: 1 }); this.e('estalla', { x: q.x, z: q.z, i: q.i, chico: 1 }); } }
      else if (q.k === 'rayo') { if (q.t === q.en) { this.e('rayo', { x: q.x, z: q.z, i: q.i, chico: q.chico }); if (dist < q.r && !inv) this.dana(q.i, q.d, { emp: .05, atu: 28, gu: 14, lanza: q.chico ? 0 : .13, poder: 1, lejos: 1 }); } }
      else if (q.k === 'onda') { q.r += .17; if (!q.ya && dist < q.r && o.y < .9) { q.ya = 1; if (!inv) this.dana(q.i, q.d, { emp: .24, atu: 28, gu: 18, poder: 1, lejos: 1 }); } }
      else if (q.k === 'zona') { if (q.t % 22 === 0 && dist < q.r && !inv && o.y < 1) { this.resta(o, o.st === 'guard' ? q.d * .4 : q.d * o.res, q.i); this.mueveFe(q.i, .8); o.vx *= .5; o.vz *= .5; o.sinGolpe = 0; this.e('quema', { i: 1 - q.i }); } }
      else if (q.k === 'ult') { if (q.t === q.en) { this.e('ultCae', { x: q.x, z: q.z, i: q.i }); if (dist < q.r && !(o.st === 'dodge' && o.t <= 14)) { if (o.st === 'down' || o.st === 'up') this.pon(o, 'idle'); this.dana(q.i, q.d, { emp: .22, ult: 1, gu: 50, poder: 1 }); } } }
      if (q.t > q.vida || Math.hypot(q.x, q.z) > RADIO + 3) q.vida = 0;
    }
    if (this.cosas.some(q => q.vida <= 0)) this.cosas = this.cosas.filter(q => q.vida > 0);
  }
  dogma(n) {
    const f = this.f[n], o = this.f[1 - n], k = f.d.dog, T = this.t;
    if (k === 'trueno') { const d = Math.hypot(f.x - o.x, f.z - o.z); if (d > 5.2) { if (++o.lejos > 150) { o.lejos = 0; this.cosas.push({ i: n, k: 'rayo', t: 0, x: o.x, z: o.z, d: 7, r: 1.1, en: 30, vida: 44 }); this.e('dogma', { i: n }); } } else o.lejos = 0; }
    if (k === 'cosecha' && f.sinGolpe > 150 && T % 30 === 0) this.cura(f, 1);
    if (k === 'marea' && T % 400 === 0) { this.e('dogma', { i: n }); this.e('ola', { i: n }); const d = Math.hypot(o.x, o.z) || 1; if (!this.invul(o) && o.st !== 'guard') { o.vx += o.x / d * .3 + .05; o.vz += o.z / d * .3; this.resta(o, 5 * o.res, n); } }
    if (k === 'caos' && T % 480 === 0) {
      this.e('dogma', { i: n }); const c = this.r.ent(4);
      if (c === 0) this.mueveFe(n, 18); if (c === 1) { f.es = Math.min(ESMAX, f.es + 80); o.es = Math.min(ESMAX, o.es + 40); }
      if (c === 2) for (let j = 0; j < 4; j++) this.cosas.push({ i: n, k: 'rayo', chico: 1, t: 0, x: this.r.entre(-5, 5), z: this.r.entre(-5, 5), d: 6, r: 1.1, en: 30 + j * 8, vida: 44 + j * 8 });
      if (c === 3) o.guardia = Math.max(20, o.guardia - 40);
    }
  }
  // La Herejía: una vez por combate se le dice al rival algo sobre él. Si es verdad, su fe se quiebra; si es mentira, la tuya.
  puedeHerejia(n) { const f = this.f[n]; return !this.fin && !this.listo && !this.caido[0] && !this.caido[1] && f.hereje > 0 && f.es >= 50 && this.f[1 - n].d.dato && !this.quietud; }
  herejia(n, verdad) {
    const f = this.f[n], o = this.f[1 - n]; if (!f.hereje) return; f.hereje--; f.es = Math.max(0, f.es - 50);
    if (verdad) { this.mueveFe(n, 24); this.pon(o, 'stun', 96); o.y = 0; o.verdad = 0; o.escudo = 0; this.resta(o, 5, n); } else { this.mueveFe(1 - n, 18); this.pon(f, 'stun', 40); }
    this.e('herejia', { i: n, verdad });
  }
}
const setPremio = (o) => { o.inv = Math.max(o.inv, 4); };
function giro(a, b, k) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + LIM(d, -k, k); }
