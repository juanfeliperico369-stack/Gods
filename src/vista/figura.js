// Une un cuerpo con sus poses. `anima` recibe el estado del combate (o una pose suelta) y mueve los huesos a saltos, como un cómic que se pasa rápido.
import * as THREE from 'three';
import { creaCuerpo } from './cuerpo.js'; import { posar, pasoDe, guardia } from './poses.js';
const RAD = Math.PI / 180, E = new THREE.Euler();
export class Figura {
  constructor(d, o = {}) { this.d = d; this.est = d.est || 'bravo'; this.c = creaCuerpo({ ...d.look, id: d.id }, o); this.g = this.c.grupo; this.act = {}; this.paso = Math.random() * 6; this.reloj = 0; this.flash = 0; this.lado = 1; this.fluido = o.fluido; this.gana = d.est === 'bravo' || d.est === 'trampa' || d.look.ex.includes('e') || ['lanza', 'espada', 'tridente', 'baston', 'guadana', 'hacha2', 'martillo'].includes(d.look.arma) ? 'win' : 'win2'; }
  pose(P, k) { const a = this.act; for (const h in this.c.huesos) { const q = P[h] || [0, 0, 0], v = a[h] ||= [0, 0, 0]; for (let i = 0; i < 3; i++) v[i] += (q[i] - v[i]) * k; } const y = (P.y || [0])[0]; a.y = (a.y ?? y) + (y - (a.y ?? y)) * k; }
  aplica(t, extra = {}) {
    const H = this.c.huesos, a = this.act, res = Math.sin(t * 2.6 + this.paso);
    for (const h in H) { const v = a[h]; if (!v) continue; H[h].rotation.set(v[0] * RAD, v[1] * RAD, v[2] * RAD); }
    // Vida propia: respiración, capa, alas, cola y brazos de más
    H.pec.rotation.x += res * .022; H.cab.rotation.x -= res * .015; H.cad.position.y = this.c.base.cad[1] + (a.y || 0) / 100 * (this.c.sier ? .35 : 1) + res * .006;
    const v = extra.v || 0, vi = Math.sin(t * 7) * .06; H.ca1.rotation.x = .1 + Math.min(1, v * 7) + vi * .5; H.ca2.rotation.x = .12 + Math.min(.8, v * 5) + vi;
    const al = extra.vuela ? Math.sin(t * 14) * .5 : Math.sin(t * 1.8) * .12; H.alL.rotation.set(0, .35 + al, .1); H.alR.rotation.set(0, -.35 - al, -.1);
    H.t1.rotation.set(.2, Math.sin(t * 2) * .3, 0); H.t2.rotation.set(.1, Math.sin(t * 2 - .8) * .5, 0); H.t3.rotation.set(-.3, Math.sin(t * 2 - 1.6) * .5, 0);
    for (const s of ['L', 'R']) { const S = s === 'L' ? 1 : -1, ho = H['ho' + s].rotation, co = H['co' + s].rotation; H['hb' + s].rotation.set(ho.x * .7 - .35 + Math.sin(t * 1.7 + S) * .12, ho.y, ho.z * .6 + S * .55); H['cb' + s].rotation.set(co.x * .6 - .5, 0, 0); }
    if (this.c.nube) { for (const h of ['pec', 'esp', 'cad']) { H[h].rotation.y += t * .6; H[h].scale.setScalar(1 + Math.sin(t * 5 + h.length) * .04); } H.cab.scale.set(1, 1 + Math.sin(t * 11) * .14, 1); }
    if (this.c.sier) { H.muL.rotation.set(0, 0, 0); H.muR.rotation.set(0, 0, 0); }
  }
  // Una pose de vitrina: menús, retratos y viñetas
  vitrina(nombre, t, dt) { if (nombre === 'win2') nombre = this.gana; this.pose(posar(nombre, nombre === 'corre' ? t * 1.6 % 1 : (Math.sin(t) + 1) / 2, this.est), Math.min(1, dt * 9)); this.aplica(t); this.unif(dt); }
  // f: luchador del combate · t: segundos · dt
  anima(f, t, dt, o = {}) {
    const s = f.st, v = Math.hypot(f.vx, f.vz); let P, k = .34;
    if (s === 'atk') { const g = f.mov, tot = g.ini + g.act + g.rec; P = posar(g.pose, f.t * f.rap / tot, this.est); k = .62; }
    else if (s === 'cast') { const tt = f.pw?.t; P = posar(tt === 'ult' ? 'ult' : ['proy', 'hielo', 'dren', 'inv'].includes(tt) ? 'cast1' : ['rayo', 'lluvia', 'zona'].includes(tt) ? 'cast2' : 'cast3', f.t / f.dur, this.est); k = .5; }
    else if (s === 'emb') { P = posar('emb', 0); k = .5; }
    else if (s === 'hit') { if (f.t <= 1) this.lado = f.lado2; P = posar(this.lado > 0 ? 'hit' : 'hit2', f.t / f.dur, this.est); k = .7; }
    else if (s === 'guard') { P = posar('guard', 0); k = .5; } else if (s === 'dodge') { P = posar('dodge', f.t / f.dur, this.est); k = .5; }
    else if (s === 'air' || (s === 'ko' && f.y > .05)) P = posar('air', 0); else if (s === 'down' || s === 'ko') P = posar('down', 0); else if (s === 'up') P = posar('up', f.t / f.dur, this.est);
    else if (s === 'stun') P = posar('stun', f.hielo > 0 ? 0 : f.t / 34 % 1); else if (s === 'verdad') P = posar('verdad', f.t / f.dur); else if (s === 'agarrado') P = posar('agarrado', 0); else if (s === 'atrapa') { P = posar('atrapa', f.t / f.dur, this.est); k = .55; }
    else if (s === 'win') P = posar(this.gana, 0);
    else if (s === 'walk' || v > .02) { this.paso += v * 3.4 * dt * 60; P = o.corre ? posar('corre', this.paso / 6.283 % 1) : pasoDe(this.est, this.paso); } else P = guardia(this.est);
    // «A saltos»: la pose cambia 24 veces por segundo; el cuerpo se desplaza suave
    this.reloj += dt; const cada = this.fluido || o.fluido ? 0 : 1 / 24; if (this.reloj >= cada) { this.pose(P, 1 - Math.pow(1 - k, Math.max(1, this.reloj * 60))); this.reloj = 0; this.aplica(t, { v, vuela: f.y > .1 }); }
    const al = o.al ?? 1, X = f.px + (f.x - f.px) * al, Y = f.py + (f.y - f.py) * al, Z = f.pz + (f.z - f.pz) * al; this.g.position.set(X + (f.vibra > 0 ? Math.sin(f.vibra * 9) * .04 : 0), Y, Z); this.g.rotation.y = f.rot;
    const m = this.c.mat.uniforms, ver = f.verdad > 0 ? 1 : 0; m.uVerdad.value += (ver - m.uVerdad.value) * .15; const e = this.c.look.esc * (1 + m.uVerdad.value * .13); this.g.scale.setScalar(e); m.uHielo.value = f.hielo > 0 ? 1 : 0;
    m.uAlfa.value = this.c.lin.uniforms.uAlfa.value = f.sombra > 0 ? .45 : 1; this.unif(dt);
  }
  unif(dt) { this.flash = Math.max(0, this.flash - dt * 9); this.c.mat.uniforms.uFlash.value = Math.min(.85, this.flash); }
  golpe(color, fuerza = 1) { this.flash = .85 * fuerza; this.c.mat.uniforms.uDestello.value.set(color); }
  libera() { this.g.parent?.remove(this.g); this.c.libera(); }
}
