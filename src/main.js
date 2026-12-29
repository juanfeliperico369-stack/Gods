// Arranque: una escena, una partida, un bucle. Las pantallas viven en ui.js; el combate, en pelea.js; el mundo, en mundo.js.
import { Escena } from './vista/escena.js'; import { Entrada, LIBRES } from './entrada.js'; import { carga, guarda, vestir, logrosNuevos } from './nucleo/progreso.js'; import { DIOSES, POR_ID, esFeViva } from './datos/dioses.js'; import { QUIETOS } from './datos/historia.js'; import { dioOlvidado } from './nucleo/cronica.js';
import { ponIdioma, detecta, t, L } from './datos/idiomas.js'; import { TX } from './datos/textos.js'; import { enciende, tictac, duerme, suena, musica } from './audio.js'; import { $, $$, el, esc as X } from './dom.js'; import { CANAL } from './config.js'; import { limpiaCuenta, limpiaEco, ecoNuevo, MAXECOS } from './nucleo/eco.js'; import { conecta } from './tienda.js'; import { PANTALLAS } from './ui.js';
import { Pelea } from "./pelea.js";
export class Juego {
  constructor() {
    this.p = carga(); this.limpiaEcos(); this.tx = TX; this.juego = null; this.parado = false; this.caras = new Map(); this.cola = []; this.pila = [];
    if (!this.p.visto.canal) { this.p.visto.canal = 1; this.p.todo = CANAL !== 'normal'; } if (matchMedia('(prefers-reduced-motion:reduce)').matches && !this.p.visto.inicio) { this.p.aj.quieto = true; this.p.aj.temblor = 0; this.p.aj.destellos = .3; }
    ponIdioma(this.p.aj.idioma || detecta()); this.esc = new Escena($('#lienzo'), this.p.aj); this.en = new Entrada(this.p.aj); this.en.alTocar = () => { this.juego?.teclas?.(); document.body.dataset.uso = this.en.ultimo; }; document.body.dataset.uso = this.en.ultimo; this.viste_css();
    addEventListener('keydown', e => this.tecla(e)); document.addEventListener('visibilitychange', () => { duerme(document.hidden); if (document.hidden) { this.guarda(); if (this.juego?.c && !this.juego.c.fin) this.pausa(); } }); document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.closest('.tactil') && !b.disabled) suena(b.classList.contains('pri') ? 'ok' : 'ui'); });
    this.esc.r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); this.guarda(); }); this.esc.r.domElement.addEventListener('webglcontextrestored', () => location.reload());
    conecta(this, (k) => this.brinda(`<b>${X(L(TX.compra[k] || TX.compra.error))}</b>`)); this.ult = 0; this.portada(); requestAnimationFrame(q => this.cuadro(q));
  }
  cuadro(q) {
    requestAnimationFrame(w => this.cuadro(w)); const dt = Math.min(.1, (q - this.ult) / 1000 || .016); this.ult = q; if (document.hidden) return;
    if (this.juego && !this.parado) this.juego.paso(dt); else { if (this.juego && this.parado) this.en.fin(); if (!this.juego) { this.fondo?.paso(dt); this.en.fin(); } this.navega(dt); }
    this.pinta(); this.esc.regula(dt); this.esc.dibuja(this.parado ? 0 : dt); tictac();
  }
  // ---- cosas que usan todas las pantallas ----
  guarda() { guarda(this.p); }
  dios(id) { return POR_ID[id] || QUIETOS[id] || this.p.mios.find(d => d.id === id) || this.p.ecos.find(e => e.k === id && e.d.look)?.d || (id?.startsWith('fo') ? dioOlvidado(id.slice(2)) : POR_ID.atenea); }
  limpiaEcos() { const p = this.p, t = limpiaCuenta(p.eco?.t); p.eco = t ? { n: Math.max(0, p.eco.n | 0), t } : ecoNuevo(); p.ecos = p.ecos.map(limpiaEco).filter(Boolean).slice(0, MAXECOS); p.apodo = String(p.apodo || '').slice(0, 16); }
  miDios() { return this.dios(this.p.dios); }
  viste(d) { return vestir(this.p, d); }
  vale = (d) => this.p.aj.vivas || !esFeViva(d);
  todos() { return DIOSES.filter(this.vale); }
  tengo(d) { return this.p.todo || d.pan === 'tu' || this.p.dioses.includes(d.id); }
  sabe(d) { return this.p.todo || d.gen || d.pan === 'tu' || this.p.verdades.includes(d.id); }
  cara(d, ves, verdad) { const k = d.id + (verdad ? '!' : '') + JSON.stringify(ves || 0) + (d.pan === 'tu' ? JSON.stringify(d.look) : '') + this.p.aj.tinta; let c = this.caras.get(k); if (!c) { c = this.esc.retrato(d, { ...ves, n: verdad ? 512 : 256, verdad, pose: verdad ? 'win' : '' }); if (this.caras.size > 150) this.caras.delete(this.caras.keys().next().value); this.caras.set(k, c); } return c; }
  // Los retratos de una pantalla se dibujan de a dos por cuadro para que nada se trabe
  caritas(raiz) { this.cola = $$('canvas[data-d]', raiz); }
  pinta() { for (let n = 0; n < 2 && this.cola.length; n++) { const c = this.cola.shift(); if (!c.isConnected) { n--; continue; } const d = this.dios(c.dataset.d), r = this.cara(d, c.dataset.v ? this.viste(d) : undefined); c.width = c.height = c.dataset.n || 128; c.getContext('2d').drawImage(r, 0, 0, c.width, c.height); c.classList.add('ya'); } }
  viste_css() { const a = this.p.aj, b = document.body; b.style.setProperty('--letra', a.texto); b.classList.toggle('contraste', !!a.contraste); b.classList.toggle('quieto', !!a.quieto); b.dataset.dalton = a.dalton || ''; }
  empieza(j) { this.fondo?.deja(); this.fondo = null; this.juego?.deja(); this.parado = false; this.juego = null; this.pila = []; this.esc.cam.clearViewOffset(); this.juego = j(); }
  termina() { if (this.juego) { const j = this.juego; this.juego = null; j.deja(); } this.parado = false; }
  logros() { for (const l of logrosNuevos(this.p)) { suena('premio'); this.brinda(`<b>${X(L(l.n))}</b><i>${X(L(l.d))} · +${l.ob} ${t('obolos')}</i>`); } }
  brinda(h) { const e = el(`<div class="brindis" role="status">${h}</div>`); $('#avisos').append(e); setTimeout(() => e.remove(), 4200); }
  tecla(e) {
    if (e.target.matches?.('input,textarea')) { if (e.code === 'Escape') e.target.blur(); return; } if (this.capta) { e.preventDefault(); const f = this.capta; this.capta = null; f(e.code); this.en.fin(); return; }
    if (e.code === 'Escape' || e.code === 'KeyP' && this.juego && !this.parado) { if (this.juego?.c) this.pausa(); else if (this.juego) this.menu(); else this.atras?.(); return; }
    if ((!this.juego || this.parado || this.juego.her) && e.code.startsWith('Arrow')) { e.preventDefault(); this.mueve(...{ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]); }
  }
  // Mover el foco con flechas o con el mando: busca el botón más cercano hacia ese lado
  mueve(dx, dy) { const a = document.activeElement, capa = $('.capa') || $('#ui'); if (a?.matches?.('input[type=range]') && dx) { a.value = +a.value + dx * +(a.step || 1); a.dispatchEvent(new Event('input', { bubbles: true })); return; } const l = $$('button:not(:disabled),input,select,a[href]', capa).filter(q => q.offsetParent && q.tabIndex >= 0); if (!l.length) return; if (!capa.contains(a) || a === document.body) return l.find(q => q.classList.contains('pri'))?.focus() || l[0].focus(); const r = a.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let m = null, md = 1e9; for (const q of l) { if (q === a) continue; const s = q.getBoundingClientRect(), x = s.x + s.width / 2 - cx, y = s.y + s.height / 2 - cy, ad = x * dx + y * dy; if (ad < 6) continue; const d = ad + Math.abs(x * dy + y * dx) * 2.4; if (d < md) { md = d; m = q; } } if (m) { m.focus(); m.scrollIntoView({ block: 'nearest', inline: 'nearest' }); suena('ui', .5); } }
  navega(dt) { const g = this.en.mandos()[0]; if (!g) return; if (this.captaM) { const ya = LIBRES.filter(n => g.buttons[n]?.pressed), n = ya.find(q => !this.gB?.includes(q)); this.gB = ya; if (n !== undefined && this.gB0) { const f = this.captaM; this.captaM = null; this.gB0 = 0; this.gA = { a: 1, b: 1 }; f(n); } else this.gB0 = 1; return; } this.gB = LIBRES.filter(n => g.buttons[n]?.pressed); this.gB0 = 1; const b = (n) => !!g.buttons[n]?.pressed, A = this.gA ||= {}, x = (g.axes[0] || 0) + (b(15) - b(14)), y = (g.axes[1] || 0) + (b(13) - b(12)); this.gR = (this.gR || 0) - dt; if (Math.hypot(x, y) > .55) { if (this.gR <= 0) { this.gR = this.gQ ? .13 : .34; this.gQ = 1; Math.abs(x) > Math.abs(y) ? this.mueve(Math.sign(x), 0) : this.mueve(0, Math.sign(y)); } } else { this.gR = 0; this.gQ = 0; } if (b(0) && !A.a) document.activeElement?.click?.(); if (b(1) && !A.b) this.atras?.(); A.a = b(0); A.b = b(1); }
}
Object.assign(Juego.prototype, PANTALLAS); window.__Pelea = Pelea;
try { window.GOTG = new Juego(); } catch (e) { console.error(e); $('#ui').innerHTML = `<div class="falla"><h1>God Of The Gods</h1><p>Este aparato no pudo abrir los gráficos 3D (WebGL). Prueba con otro navegador o actualízalo.</p><p>This device could not start 3D graphics (WebGL). Try another browser or update it.</p></div>`; }
document.addEventListener('pointerdown', () => window.GOTG && enciende(window.GOTG.p.aj), { capture: true }); document.addEventListener('keydown', () => window.GOTG && enciende(window.GOTG.p.aj), { capture: true });
