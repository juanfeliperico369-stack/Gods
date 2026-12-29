// Un combate de principio a fin: une núcleo, vista, sonido, marcador, controles y la Herejía.
import { Eco, Ojo } from './nucleo/eco.js'; import { Combate, COSTO, FE_VERDAD, ESMAX, NADA } from './nucleo/combate.js'; import { Mente } from './nucleo/ia.js'; import { azar } from './nucleo/azar.js';
import { DIOSES } from './datos/dioses.js'; import { t, L } from './datos/idiomas.js'; import { suena, musica, emocion, vibra } from './audio.js'; import { nombreTecla } from './entrada.js'; import { $, el, esc as X } from './dom.js';
const ONO = { golpe: ['¡ZAS!', '¡PAF!', '¡TOC!', '¡PUM!'], fuerte: ['¡KRAK!', '¡BOOM!', '¡CRUNCH!', '¡TRAZ!'], muro: ['¡CATAPLÁN!'], rompe: ['¡KRRSH!'], desvio: ['¡TIN!'], agarra: ['¡JUM!'] };
export const CD = { clar: c => c[0] === '#' ? c : '#' + c };
export class Pelea {
  // o: { a, b, modA, modB, lugar, nivel, cond, dos, tiempo, entrena, vesA, vesB, fin(res) }
  constructor(J, o) {
    this.J = J; this.o = o; const E = J.esc, k = o.cond || '', B = k === 'g' ? { ...o.b, s: [o.b.s[0], Math.max(1, o.b.s[1] - 2), o.b.s[2], o.b.s[3]], look: { ...o.b.look, esc: o.b.look.esc * 1.24 } } : o.b;
    const mA = { ...(o.modA || {}) }, mB = { ...(o.modB || {}) }; if (k === 'g') { mB.vida = (mB.vida || 1) * 1.2; mB.dano = (mB.dano || 1) * 1.12; } if (k === 'f') { mA.vida = (mA.vida || 1) * .5; mB.vida = (mB.vida || 1) * .5; } if (k === 'e') mB.es = 220;
    if (J.p.aj.desvioFacil) mA.ven = 15; const q = !!o.b.quieto;
    this.c = new Combate(o.a, B, { semilla: o.semilla || Date.now() % 1e6, modA: mA, modB: mB, tiempo: o.entrena ? 0 : k === 't' ? 60 : o.tiempo ?? 99, quietud: q ? 1800 : 0 }); if (o.vida0) this.c.f[0].hp = Math.max(1, this.c.f[0].hpMax * o.vida0);
    if (k === 'v') { const f = this.c.f[1]; f.verdad = 1e6; f.verdadUsada = 1; } if (k === 'c') this.c.fe = 28; else if (o.fe) this.c.fe = 50 + o.fe;
    this.quieto = q; this.ia = [o.demo ? new Mente(0, .6, o.a.est) : null, o.dos || q || o.entrena ? null : o.eco ? new Eco(1, o.eco, B.est) : new Mente(1, o.nivel ?? .4, B.est)]; this.ojo = o.dos || q || o.entrena || o.demo ? null : new Ojo(0); this.iaH = !o.dos && !q && !o.entrena && (o.nivel ?? 0) > .45 ? 600 + Math.random() * 900 : 0;
    E.lugar(o.lugar); this.F = E.figuras([[o.a, o.vesA], [B, o.vesB]]); this.col = [o.vesA?.piel?.brillo || o.a.look.brillo, o.vesB?.piel?.brillo || B.look.brillo].map(CD.clar); if (this.col[0] === this.col[1]) this.col[1] = '#ffffff';
    const pc = J.p.aj.dalton ? ['#ffb000', '#3a7bff'] : ['#f6b91f', '#4a50e0']; E.arena.publico.cA.value.set(pc[0]); E.arena.publico.cB.value.set(pc[1]); E.fx.limpia(); E.ang = 0; E.cine = { f: this.c.f[1], a0: -.5, g: .35, r: 3, y: .55, t: 0, dur: .85 };
    this.acum = 0; this.lenta = 0; this.bulla = 0; this.res = null; this.t = 0; this.v = [1, 1]; this.her = null; this.mus = .35; musica(E.arena.L, .35); J.en.enJuego = true; this.marcador(); this.fila = [];
  }
  marcador() {
    const J = this.J, o = this.o, q = this.quieto, lado = (d, i) => `<div class="lado l${i}"><canvas class="cara" width="160" height="160"></canvas><div class="datos"><div class="nom"><b>${X(d.n)}</b><i>${X(L(d.tit))}</i></div><div class="vida"><s></s><u></u><em></em></div><div class="gua"><u></u></div><div class="ese"><u></u><u></u><u></u></div></div></div>`;
    const B = (a, c, x) => `<button class="tb ${c}" data-a="${a}" tabindex="-1">${x}</button>`, pn = o.a.p.map(p => L(p.n));
    this.h = el(`<div class="hud ${J.p.aj.zurdo ? 'zurdo' : ''} ${q ? 'esq' : ''}">${lado(o.a, 0)}<div class="centro"><b class="reloj"></b><div class="fe" role="meter" aria-label="${t('fe')}"><u></u><span>${t('fe')}</span></div><button class="ico pau" aria-label="${t('pausa')}"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button></div>${lado(o.b, 1)}
      <div class="combo c0"></div><div class="combo c1"></div><div class="grito" aria-live="polite"></div><div class="aviso"></div><div class="onos"></div>
      <div class="listos"><button data-l="Q">${t('herejia')}</button><button data-l="V">${t('verdadera')}</button><button data-l="U">${t('apocalipsis')}</button></div>
      <div class="tactil"><div class="zona"></div><div class="palanca"><i></i></div><div class="bots">${B('L', 'g', t('golpe'))}${B('H', 'm', t('fuerte'))}${B('G', 'm', t('guardia'))}${B('D', 'm', t('esquive'))}${B('T', 'p', t('agarre'))}${B('P1', 'q', pn[0])}${B('P2', 'q', pn[1])}${B('P3', 'q', pn[2])}</div></div></div>`);
    $('#ui').replaceChildren(this.h); const s = (x) => this.h.querySelector(x); this.n = { vida: [0, 1].map(i => s(`.l${i} .vida u`)), retra: [0, 1].map(i => s(`.l${i} .vida s`)), esc: [0, 1].map(i => s(`.l${i} .vida em`)), gua: [0, 1].map(i => s(`.l${i} .gua u`)), ese: [0, 1].map(i => [...this.h.querySelectorAll(`.l${i} .ese u`)]), fe: s('.fe u'), reloj: s('.reloj'), combo: [s('.c0'), s('.c1')], grito: s('.grito'), aviso: s('.aviso'), onos: s('.onos'), listos: [...this.h.querySelectorAll('.listos button')], p: ['P1', 'P2', 'P3'].map(a => s(`[data-a=${a}]`)) };
    [o.a, o.b].forEach((d, i) => { const c = s(`.l${i} canvas`), r = J.cara(d, i ? o.vesB : o.vesA); c.getContext('2d').drawImage(r, 0, 0, 160, 160); });
    s('.pau').onclick = () => J.pausa(); J.en.tactil(s('.tactil')); for (const b of this.n.listos) b.onpointerdown = (e) => { e.preventDefault(); J.en.tac.nue.add(b.dataset.l); }; this.teclas(); this.ant = {};
    this.h.style.setProperty('--tam', J.p.aj.tactil); this.h.style.setProperty('--alfa', J.p.aj.tactilAlfa);
  }
  teclas() { const J = this.J, k = J.en.mapa(0), m = J.en.ultimo; this.h.classList.toggle('cont', m === 'tactil'); for (const b of this.n.listos) b.dataset.k = m === 'teclado' ? nombreTecla(k[b.dataset.l]) : m === 'mando' ? J.en.nombreBoton(b.dataset.l) : ''; }
  grita(x, cl = '', dur = 900) { const g = this.n.grito; g.className = 'grito'; void g.offsetWidth; g.textContent = x; g.className = 'grito on ' + cl; clearTimeout(this.gt); this.gt = setTimeout(() => g.className = 'grito', dur); }
  avisa(x, dur = 1600) { const a = this.n.aviso; a.textContent = x; a.classList.add('on'); clearTimeout(this.at); this.at = setTimeout(() => a.classList.remove('on'), dur); }
  ono(k, x, y, z, c, g = 1) { if (this.n.onos.childElementCount > 5) return; const [px, py, ok] = this.J.esc.aPantalla(x, y, z); if (!ok) return; const l = ONO[k], e = document.createElement('b'); e.textContent = l[Math.random() * l.length | 0]; e.style.cssText = `left:${px + (Math.random() - .5) * 70}px;top:${py - 40 - Math.random() * 50}px;color:${c};--r:${(Math.random() * 26 - 13).toFixed(0)}deg;--g:${g}`; this.n.onos.append(e); setTimeout(() => e.remove(), 560); }
  control(n) {
    const J = this.J, solo = !this.o.dos, r = J.en.lee(n, solo); if (r.pausa) J.pausa(); const [fx, fz] = J.esc.base(), i = { mx: r.x * -fz + r.y * fx, mz: r.x * fx + r.y * fz }; for (const a in r.nue) if (r.nue[a]) i[a] = 1; i.G = r.ab.G; i.Q = r.nue.Q;
    if (n === 0 && J.p.aj.auto && r.ab.L) { const f = this.c.f[0], cd = this.c.t % 7 === 0; delete i.L; if (cd) { if (f.es >= ESMAX) i.U = 1; else if (f.es >= 200) i['P' + (1 + this.c.t % 3)] = 1; else i[f.st === 'atk' && f.golpeado && f.mov.pose === 'l2' ? 'H' : 'L'] = 1; } if (this.c.feDe(0) >= FE_VERDAD && !f.verdadUsada) i.V = 1; if (Math.hypot(i.mx, i.mz) < .1) { const o = this.c.f[1], d = Math.hypot(o.x - f.x, o.z - f.z); if (d > 1.5) { i.mx = (o.x - f.x) / d; i.mz = (o.z - f.z) / d; } } }
    return i;
  }
  paso(dt) {
    const J = this.J, c = this.c, E = J.esc; this.t += dt; if (this.her) { this.herejiaPaso(dt); this.pinta(dt, 0); return; }
    const vel = J.p.aj.velocidad * (this.lenta > 0 ? .28 : 1); this.lenta -= dt; this.acum = Math.min(this.acum + dt * vel, .09); let i0 = null, i1 = null;
    while (this.acum >= 1 / 60) {
      this.acum -= 1 / 60; if (!i0) { i0 = this.ia[0] ? null : this.control(0); i1 = this.o.dos ? this.control(1) : null; if (i0?.Q) this.abreHerejia(0); if (i1?.Q) this.abreHerejia(1); J.en.fin(); } else { i0 = i0 && { mx: i0.mx, mz: i0.mz, G: i0.G }; i1 = i1 && { mx: i1.mx, mz: i1.mz, G: i1.G }; }
      if (this.quieto && !c.fin && !c.listo) { const n = c.t, cad = n < 700 ? 64 : 44; if (n % cad === 0) { const a = c.f[0]; for (let k = 0; k < (n > 1000 ? 2 : 1); k++) c.cosas.push({ i: 1, k: 'rayo', t: 0, x: a.x + (k ? (Math.random() - .5) * 5 : a.vx * 14), z: a.z + (k ? (Math.random() - .5) * 5 : a.vz * 14), d: 15, r: 1.3, en: 40, vida: 54 }); } }
      if (this.o.entrena && !c.fin) { const b = c.f[1]; if (b.st === 'idle' && b.hp < b.hpMax) b.hp = Math.min(b.hpMax, b.hp + 1.5); c.f[0].hp = Math.min(c.f[0].hpMax, c.f[0].hp + .4); if (b.hp < 30) b.hp = 60; }
      if (this.iaH && !c.fin && c.t > this.iaH) { this.iaH = 0; if (c.puedeHerejia(1) && this.o.a.dato) { const ok = Math.random() < .5; c.herejia(1, ok); this.avisa(this.o.b.n + ': «' + L(ok ? this.o.a.dato : DIOSES[(c.t * 7) % 60].dato) + '»', 3600); } }
      this.ojo?.mira(c, i0); c.paso(this.ia[0] ? this.ia[0].piensa(c) : i0, this.entrenaIA?.(c) || (this.ia[1] ? this.ia[1].piensa(c) : i1 || NADA)); this.eventos(); if (this.her) break;
    }
    this.pinta(dt, Math.min(1, this.acum * 60));
    if (c.fin) { if (!this.res) { this.res = { gana: c.fin.g, por: c.fin.por, s: c.f[0].stats, seg: c.t / 60, vida: c.f[0].hp / c.f[0].hpMax, ojo: this.ojo?.t }; this.fint = 0; } this.fint += dt; if (this.fint > 3.1 && !this.listo) { this.listo = 1; J.en.enJuego = false; this.o.fin(this.res); } }
  }
  pinta(dt, al) {
    const J = this.J, c = this.c, E = J.esc, [a, b] = c.f; this.F.forEach((f, i) => f.anima(c.f[i], this.t, dt, { al })); if (this.quieto && b.st !== 'stun') this.F[1].vitrina('medita', this.t, dt);
    E.camara(J.p.aj.cam, a, b, dt); if (this.o.dos && J.p.aj.cam === 'ter') E.camara('pan', a, b, dt); E.fx.sigue(c.cosas, this.col, this.t); E.arena.publico.uFe.value += (c.fe / 100 - E.arena.publico.uFe.value) * .08; this.bulla *= Math.pow(.25, dt); E.arena.publico.uBulla.value = Math.min(1, .1 + this.bulla);
    const N = this.n, A = this.ant, pon = (k, e, v, p = 'transform') => { if (A[k] !== v) { A[k] = v; e.style[p] = v; } };
    c.f.forEach((f, i) => { const h = Math.max(0, f.hp / f.hpMax); this.v[i] += (h - this.v[i]) * Math.min(1, dt * (f.st === 'hit' || f.st === 'air' ? .6 : 4)); pon('v' + i, N.vida[i], `scaleX(${h.toFixed(3)})`); pon('r' + i, N.retra[i], `scaleX(${this.v[i].toFixed(3)})`); pon('e' + i, N.esc[i], `scaleX(${(Math.max(0, f.escudo) / 40).toFixed(2)})`); pon('g' + i, N.gua[i], `scaleX(${Math.max(0, f.guardia / 100).toFixed(2)})`); N.ese[i].forEach((u, k) => { const x = Math.min(1, Math.max(0, (f.es - k * 100) / 100)); pon('s' + i + k, u, `scaleX(${x.toFixed(2)})`); if (A['q' + i + k] !== (x >= 1)) { A['q' + i + k] = x >= 1; u.classList.toggle('ll', x >= 1); } }); });
    pon('fe', N.fe, `scaleX(${(c.fe / 100).toFixed(3)})`); const rl = this.quieto ? Math.ceil(c.quietud / 60) : c.lim > 0 ? Math.ceil(c.lim / 60) : '∞'; if (A.rl !== rl) { A.rl = rl; N.reloj.textContent = rl; N.reloj.classList.toggle('poco', rl <= 10); }
    const pu = [c.puedeHerejia(0) && this.o.b.dato, c.feDe(0) >= FE_VERDAD && !a.verdadUsada && !c.fin, a.es >= ESMAX && !c.fin]; N.listos.forEach((x, k) => { if (A['l' + k] !== !!pu[k]) { A['l' + k] = !!pu[k]; x.classList.toggle('on', !!pu[k]); if (pu[k] && k) suena('campana'); } }); N.p.forEach((x, k) => { const si = a.es >= (a.verdad ? 60 : COSTO); if (A['p' + k] !== si) { A['p' + k] = si; x.classList.toggle('no', !si); } });
    const em = Math.min(1, .38 + (1 - Math.min(a.hp / a.hpMax, b.hp / b.hpMax)) * .5 + (a.verdad || b.verdad > 0 && b.verdad < 1e5 ? .2 : 0)); if (Math.abs(em - this.mus) > .04) { this.mus = em; emocion(em); }
  }
  eventos() {
    const c = this.c, E = this.J.esc, fx = E.fx, C = this.col, aj = this.J.p.aj, tie = (n) => E.temblor = Math.max(E.temblor, n), fl = (i, col, f) => aj.destellos && this.F[i].golpe(col, f * aj.destellos);
    for (const e of c.ev) switch (e.k) {
      case 'pelea': this.grita(this.quieto ? L(this.o.b.frase) : t('pelea'), 'chi', this.quieto ? 2600 : 1000); suena('campana'); break;
      case 'ataca': suena('aire'); break;
      case 'golpe': { fx.impacto(e.x, e.y, e.z, C[e.i], e.fuerte ? 1 : .35); fl(1 - e.i, '#ffffff', e.fuerte ? 1 : .6); suena(e.fuerte ? 'fuerte' : 'golpe'); tie(e.ult ? .3 : e.fuerte ? .12 : .035); this.bulla += e.fuerte ? .5 : .12; if (e.fuerte || Math.random() < .3) this.ono(e.fuerte ? 'fuerte' : 'golpe', e.x, e.y, e.z, C[e.i], e.fuerte ? 1.25 : .8); if (e.i === 1) vibra(e.fuerte ? 45 : 15); else if (e.fuerte) vibra(12); if (e.combo > 1) { const x = this.n.combo[e.i]; x.textContent = e.combo; x.classList.remove('on'); void x.offsetWidth; x.classList.add('on'); } if (e.contra) this.ono('golpe', e.x, e.y + .4, e.z, '#fff', .7); break; }
      case 'bloqueo': suena('bloqueo'); fx.part(4, e.x, 1.3, e.z, .7, '#ffffff', { vida: .2 }); break;
      case 'desvio': suena('desvio'); fx.part(4, e.x, 1.3, e.z, 1.5, C[e.i], { vida: .35 }); fx.part(0, e.x, 1.3, e.z, .8, '#ffffff', { vida: .2 }); this.ono('desvio', e.x, 1.6, e.z, '#fff', 1.1); this.bulla += .5; vibra(25); break;
      case 'rompe': suena('fuerte'); this.ono('rompe', e.x, 1.7, e.z, '#fff', 1.4); tie(.12); break;
      case 'esquiva': suena('esquiva'); fx.polvo(c.f[e.i].x, c.f[e.i].z, 3); break; case 'casi': this.lenta = .22; suena('desvio', .5); break; case 'doble': fx.polvo(e.x, e.z, 6, C[e.i]); break;
      case 'agarra': this.ono('agarra', c.f[e.i].x, 2, c.f[e.i].z, C[e.i]); suena('bloqueo'); break; case 'zafa': suena('desvio'); break;
      case 'cae': fx.polvo(e.x, e.z, 8); tie(.07); suena('golpe'); break; case 'muro': this.ono('muro', e.x, e.y, e.z, '#fff', 1.3); fx.polvo(e.x, e.z, 10); tie(.18); suena('fuerte'); this.bulla += .8; break;
      case 'poder': { suena('poder'); const f = c.f[e.i], p = f.d.p[e.n]; fx.part(4, f.x, 1.3, f.z, 1.2, C[e.i], { vida: .35 }); this.letrero(e.i, L(p.n)); break; } case 'seco': if (!this.ia[e.i]) { suena('error', .4); } break;
      case 'rayo': fx.rayo(e.x, e.z, C[e.i], e.chico); suena('rayo', e.chico ? .3 : 1); tie(e.chico ? .05 : .13); break; case 'estalla': fx.impacto(e.x, 1.2, e.z, C[e.i], e.chico ? .3 : .8); break; case 'tele': fx.polvo(e.x, e.z, 10, C[e.i]); suena('esquiva'); break;
      case 'dren': { const a = c.f[e.i], b = c.f[1 - e.i]; for (let k = 0; k < 14; k++) { const q = k / 14; fx.part(1, b.x + (a.x - b.x) * q, 1.2 + Math.sin(q * 3.1) * .5, b.z + (a.z - b.z) * q, .09, C[e.i], { vida: .25 + q * .3 }); } break; }
      case 'cura': if (e.v > 3) { suena('cura'); for (let k = 0; k < 7; k++) fx.part(1, c.f[e.i].x + Math.random() - .5, .4 + Math.random(), c.f[e.i].z + Math.random() - .5, .08, '#7affb0', { vy: 3.6, vida: .6 }); } break;
      case 'escudo': suena('poder'); fx.uno('bola', C[e.i], 5, 7, (m, k) => { const f = c.f[e.i]; m.position.set(f.x, f.y + 1.05, f.z); m.scale.set(.95, 1.25, .95); m.visible = f.escudo > 0; m.material.uniforms.k.value = Math.max(0, k * 5 - 4); }); break; case 'escudoGolpe': suena('bloqueo'); break;
      case 'verdad': { const f = c.f[e.i]; suena('verdad'); this.grita(L(this.J.tx.verdad).replace('{n}', f.d.n), 'ver', 1700); fx.anillo(f.x, f.z, C[e.i], 5.5, .7); fx.part(0, f.x, 1.3, f.z, 2.4, C[e.i], { vida: .4 }); E.cine = { f, a0: -.4, g: .7, r: 2.7, y: .3, t: 0, dur: 1.05 }; tie(.2); this.bulla = 1; vibra(80); break; }
      case 'ult': { const f = c.f[e.i]; suena('ult'); this.grita(L(f.d.ult), 'ult', 1500); E.cine = { f, a0: .5, g: -.9, r: 2.6, y: .1, t: 0, dur: .95 }; this.telon(e.i, f.d); break; } case 'ultCae': fx.rayo(e.x, e.z, C[e.i], 0, 1); suena('ultCae'); tie(.42); this.bulla = 1; vibra(120); break;
      case 'ola': fx.anillo(0, 0, '#5fe8ff', 10, .9); suena('esquiva'); break; case 'dogma': this.letrero(e.i, t('dogma') + ' · ' + L(this.J.tx.dog[c.f[e.i].d.dog][0]), 'dg'); break; case 'destino': this.grita(L(this.J.tx.destino), 'ver', 1300); suena('acierto'); this.lenta = .7; break; case 'quema': fl(e.i, '#ff9a3a', .35); break;
      case 'herejia': suena(e.verdad ? 'acierto' : 'error'); if (e.verdad) { const f = c.f[1 - e.i]; fx.anillo(f.x, f.z, '#ffffff', 4, .6); this.bulla = 1; tie(.15); } break;
      case 'fin': { suena('ko'); this.lenta = 1.1; this.bulla = 1; const g = c.f[e.g]; clearTimeout(this.gt); this.grita(this.quieto ? (e.g ? L(this.J.tx.ira) : L(this.J.tx.paz)) : e.por === 'ko' ? L(this.J.tx.ko) : t('gana_n', { n: g.d.n }), 'fin', 2300); setTimeout(() => { if (this.J.juego === this) E.cine = { f: g, a0: -.35, g: .22, r: 4.1, y: 1, t: 0, dur: 60 }; }, 1250); vibra(150); }
    }
    c.ev.length = 0;
  }
  letrero(i, x, cl = '') { const e = document.createElement('div'); e.className = `letrero i${i} ${cl}`; e.textContent = x; this.h.querySelector('.letrero.i' + i)?.remove(); this.h.append(e); setTimeout(() => e.remove(), 1300); }
  telon(i, d) { if (this.J.p.aj.quieto) return; const e = el(`<div class="telon i${i}" style="--c:${this.col[i]}"><canvas width="512" height="512"></canvas></div>`); e.firstElementChild.getContext('2d').drawImage(this.J.cara(d, i ? this.o.vesB : this.o.vesA, 1), 0, 0, 512, 512); this.h.append(e); setTimeout(() => e.remove(), 1000); }
  // ---------- Herejía ----------
  abreHerejia(n) {
    const c = this.c; if (this.her || !c.puedeHerejia(n)) return; const o = c.f[1 - n].d, r = azar(c.t + o.id), v = L(o.dato), otros = r.baraja(DIOSES.filter(d => d.id !== o.id && d.pan !== o.pan)).slice(0, 2).map(d => L(d.dato)), op = r.baraja([v, ...otros]); suena('herejia');
    const e = el(`<div class="herejia" role="dialog" aria-label="${t('herejia')}"><h2>${X(t('hint_h', { n: o.n }))}</h2><div class="ops">${op.map((x, k) => `<button data-i="${k}"><kbd>${this.J.en.ultimo === 'mando' ? this.J.en.nombreBoton('LHT'[k]) : k + 1}</kbd><span>${X(x)}</span></button>`).join('')}</div><div class="mecha"><u></u></div></div>`); this.h.append(e); this.her = { n, op, v, e, t: 0, u: e.querySelector('.mecha u') }; for (const b of e.querySelectorAll('button')) b.onclick = () => this.cierra(+b.dataset.i); if (!this.J.en.ultimo.startsWith('t')) e.querySelector('button').focus(); this.J.en.fin();
  }
  herejiaPaso(dt) { const h = this.her, en = this.J.en; h.t += dt; const max = this.J.p.aj.dificultad === 0 ? 25 : 14; h.u.style.transform = `scaleX(${Math.max(0, 1 - h.t / max)})`; for (const [k, i] of [['Digit1', 0], ['Digit2', 1], ['Digit3', 2]]) if (en.nue.has(k)) { en.fin(); return this.cierra(i); } const r = en.lee(h.n, !this.o.dos); if (en.ultimo === 'mando') { if (r.nue.L) return this.cierra(0); if (r.nue.H) return this.cierra(1); if (r.nue.T) return this.cierra(2); } en.fin(); if (h.t > max) this.cierra(-1); }
  cierra(i) { const h = this.her; if (!h) return; this.her = null; const ok = h.op[i] === h.v; h.e.remove(); this.c.herejia(h.n, ok); if (ok && h.n === 0) this.J.p.stats.herejias++; this.avisa(ok ? t('acertaste') : t('fallaste'), 2400); this.J.en.fin(); }
  deja() { this.J.esc.cine = null; this.J.esc.fx.limpia(); this.J.en.enJuego = false; clearTimeout(this.gt); clearTimeout(this.at); }
}
