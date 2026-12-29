// Teclado, mandos y dedos. Todo termina en lo mismo: dirección + botones, para el jugador 1 y el 2.
export const ACC = ['L', 'H', 'G', 'D', 'T', 'P1', 'P2', 'P3', 'U', 'V', 'Q', 'R'];
export const TECLAS = [
  { arr: 'KeyW', aba: 'KeyS', izq: 'KeyA', der: 'KeyD', L: 'KeyJ', H: 'KeyK', T: 'KeyL', G: 'ShiftLeft', D: 'Space', P1: 'KeyU', P2: 'KeyI', P3: 'KeyO', U: 'KeyF', V: 'KeyR', Q: 'KeyQ', R: 'KeyE' },
  { arr: 'ArrowUp', aba: 'ArrowDown', izq: 'ArrowLeft', der: 'ArrowRight', L: 'Numpad1', H: 'Numpad2', T: 'Numpad3', G: 'Numpad0', D: 'NumpadDecimal', P1: 'Numpad4', P2: 'Numpad5', P3: 'Numpad6', U: 'Numpad7', V: 'Numpad8', Q: 'Numpad9', R: 'NumpadAdd' }
];
export const MANDO = { L: 2, H: 3, D: 0, T: 1, G: 5, P1: 4, P2: 6, P3: 7, V: 11, U: 10, Q: 12, R: 8 };
// 9 es la pausa y 13–15 mueven: esos no se cambian. Los mandos de Sony se nombran con sus figuras.
export const LIBRES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 16, 17]; const XB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '⬆', '⬇', '⬅', '➡'], PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', '⬆', '⬇', '⬅', '➡'];
export class Entrada {
  constructor(aj) {
    this.aj = aj; this.ab = new Set(); this.nue = new Set(); this.tac = { mx: 0, my: 0, ab: new Set(), nue: new Set() }; this.mAnt = [{}, {}]; this.ultimo = matchMedia('(pointer:coarse)').matches ? 'tactil' : 'teclado'; this.alTocar = () => { };
    addEventListener('keydown', e => { if (e.target.matches?.('input,textarea,select')) return; if (!e.repeat) { this.ab.add(e.code); this.nue.add(e.code); } if (this.ultimo !== 'teclado') { this.ultimo = 'teclado'; this.alTocar(); } if (this.enJuego && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); });
    addEventListener('keyup', e => this.ab.delete(e.code)); addEventListener('blur', () => { this.ab.clear(); this.tac.ab.clear(); this.tac.mx = this.tac.my = 0; });
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && this.ultimo !== 'tactil') { this.ultimo = 'tactil'; this.alTocar(); } });
  }
  mapa(n) { const q = this.aj.teclas?.[n]; return !q ? TECLAS[n] : q.R ? q : { ...q, R: TECLAS[n].R }; }
  boton(a) { const b = this.aj.mando?.[a]; return LIBRES.includes(b) ? b : MANDO[a]; }
  nombreBoton(a) { const b = this.boton(a), g = this.mandos()[0]; return (/054c|sony|dualshock|dualsense|playstation/i.test(g?.id || '') ? PS : XB)[b] || 'M' + b; }
  // Cómo se llama una acción en lo que la persona está usando
  nombre(a, n = 0) { return this.ultimo === 'mando' ? this.nombreBoton(a) : nombreTecla(this.mapa(n)[a]); }
  mandos() { return navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected) : []; }
  // Lee al jugador n. `solo`: hay un único jugador, así que sirve cualquier mando
  lee(n, solo) {
    const k = this.mapa(n), r = { x: 0, y: 0, ab: {}, nue: {} };
    r.x = (this.ab.has(k.der) ? 1 : 0) - (this.ab.has(k.izq) ? 1 : 0); r.y = (this.ab.has(k.arr) ? 1 : 0) - (this.ab.has(k.aba) ? 1 : 0);
    for (const a of ACC) { r.ab[a] = this.ab.has(k[a]); r.nue[a] = this.nue.has(k[a]); }
    if (solo) { const f = TECLAS[1]; r.x ||= (this.ab.has(f.der) ? 1 : 0) - (this.ab.has(f.izq) ? 1 : 0); r.y ||= (this.ab.has(f.arr) ? 1 : 0) - (this.ab.has(f.aba) ? 1 : 0); }
    const G = this.mandos(), g = solo ? G[0] : G.length > 1 ? G[n] : n === 1 ? G[0] : null;
    if (g) { const ant = this.mAnt[n], x = g.axes[0] || 0, y = g.axes[1] || 0; if (Math.hypot(x, y) > .28) { r.x = x; r.y = -y; } for (const [a, b] of [['x', 15], ['x', 14]]) if (g.buttons[b]?.pressed) r[a] = b === 15 ? 1 : -1; if (g.buttons[13]?.pressed) r.y = -1; let algo = 0; for (const a of ACC) { const p = !!g.buttons[this.boton(a)]?.pressed; if (p) { r.ab[a] = true; algo = 1; if (!ant[a]) r.nue[a] = true; } ant[a] = p; } r.pausa = !!g.buttons[9]?.pressed && !ant.pausa; ant.pausa = !!g.buttons[9]?.pressed; if (algo && this.ultimo !== 'mando') { this.ultimo = 'mando'; this.alTocar(); } }
    if (n === 0) { const t = this.tac; if (Math.hypot(t.mx, t.my) > .1) { r.x = t.mx; r.y = t.my; } for (const a of t.ab) r.ab[a] = true; for (const a of t.nue) r.nue[a] = true; }
    return r;
  }
  fin() { this.nue.clear(); this.tac.nue.clear(); }
  // Palanca y botones en pantalla
  tactil(caja, n) {
    const pal = caja.querySelector('.palanca'), bot = pal.firstElementChild; let id = null, ox = 0, oy = 0; const R = 46;
    const zona = caja.querySelector('.zona'); const mueve = (e) => { let x = e.clientX - ox, y = e.clientY - oy; const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; } bot.style.transform = `translate(${x}px,${y}px)`; this.tac.mx = Math.abs(x) < 7 ? 0 : x / R; this.tac.my = Math.abs(y) < 7 ? 0 : -y / R; };
    zona.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; zona.setPointerCapture(id); ox = e.clientX; oy = e.clientY; const r = caja.getBoundingClientRect(); pal.style.left = ox - r.left + 'px'; pal.style.top = oy - r.top + 'px'; pal.classList.add('on'); e.preventDefault(); });
    zona.addEventListener('pointermove', e => { if (e.pointerId === id) mueve(e); }); const fin = e => { if (e.pointerId !== id) return; id = null; this.tac.mx = this.tac.my = 0; bot.style.transform = ''; pal.classList.remove('on'); pal.style.left = pal.style.top = ''; }; zona.addEventListener('pointerup', fin); zona.addEventListener('pointercancel', fin);
    for (const b of caja.querySelectorAll('[data-a]')) { const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (a === 'G' && this.aj.guardiaFija) { const on = !this.tac.ab.has('G'); on ? this.tac.ab.add('G') : this.tac.ab.delete('G'); b.classList.toggle('on', on); return; } this.tac.ab.add(a); this.tac.nue.add(a); b.classList.add('on'); }); const f = () => { if (a === 'G' && this.aj.guardiaFija) return; this.tac.ab.delete(a); b.classList.remove('on'); }; b.addEventListener('pointerup', f); b.addEventListener('pointercancel', f); }
  }
}
export function nombreTecla(c) { return ({ Space: '␣', ShiftLeft: '⇧', ShiftRight: '⇧', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', NumpadDecimal: 'Num .', NumpadAdd: 'Num +', ControlLeft: 'Ctrl', Enter: '↵', Tab: '⇥' })[c] || (c || '').replace(/^Key|^Digit/, '').replace('Numpad', 'Num '); }
