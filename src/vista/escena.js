// El ojo del juego: un solo motor de dibujo, tres cámaras (panorámica, cenital y tercera persona) que se mezclan sin cortes, y la calidad que se ajusta sola.
import * as THREE from 'three'; import { G } from './tinta.js'; import { creaArena } from './arena.js'; import { Efectos } from './efectos.js'; import { Figura } from './figura.js';
export class Escena {
  constructor(lienzo, aj) {
    this.aj = aj; this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); this.r.outputColorSpace = THREE.SRGBColorSpace; this.r.info.autoReset = true;
    this.e = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(42, 1, .1, 200); this.fx = new Efectos(this.e); this.t = 0; this.temblor = 0; this.dpr = Math.min(2, window.devicePixelRatio || 1); this.lento = 0; this.rapido = 0; this.pos = new THREE.Vector3(0, 3, 9); this.mira = new THREE.Vector3(0, 1.2, 0); this.fov = 42; this.ang = 0; this.figs = []; this.sombras = []; this.arena = null; this.cine = null;
    this.mide(); addEventListener('resize', () => this.mide());
  }
  mide() { const w = innerWidth || 1, h = innerHeight || 1; this.w = w; this.h = h; const tope = this.aj.calidad === 'baja' ? 1 : this.aj.calidad === 'alta' ? 2 : 1.75; this.r.setPixelRatio(Math.min(this.dpr, tope)); this.r.setSize(w, h, false); this.cam.aspect = w / h; G.uAlto.value = h * this.r.getPixelRatio(); }
  // Si el aparato se cansa, baja la resolución de a poco; si le sobra, la sube
  regula(dt) { if (this.aj.calidad !== 'auto' || dt > .2) return; if (dt > .024) { this.lento++; this.rapido = 0; } else if (dt < .0185) { this.rapido++; this.lento = Math.max(0, this.lento - .5); } if (this.lento > 45 && this.dpr > .75) { this.dpr = Math.max(.75, this.dpr * .85); this.lento = 0; this.mide(); } if (this.rapido > 900 && this.dpr < Math.min(1.75, window.devicePixelRatio || 1)) { this.dpr *= 1.08; this.rapido = 0; this.mide(); } }
  lugar(id) { if (this.arena?.L.id === id) { this.arena.entra(); return; } this.arena?.libera(); this.arena = creaArena(id, { publico: this.aj.calidad === 'baja' ? 110 : 260 }); this.arena.entra(); this.e.add(this.arena.g); }
  sinLugar() { this.arena?.libera(); this.arena = null; }
  figuras(lista) { for (const f of this.figs) f.libera(); for (const s of this.sombras) this.fx.suelta(s); this.sombras = []; this.figs = lista.map(([d, o]) => { const f = new Figura(d, { fluido: this.aj.fluido, ...o }); this.e.add(f.g); const s = this.fx.malla('disco', '#000', 6); s.scale.setScalar(.55 * f.c.look.esc); s.position.y = .025; this.sombras.push(s); return f; }); return this.figs; }
  sombraPies() { this.figs.forEach((f, i) => { const s = this.sombras[i]; s.position.x = f.g.position.x; s.position.z = f.g.position.z; s.visible = f.g.visible; s.scale.setScalar(.55 * f.c.look.esc * Math.max(.4, 1 - f.g.position.y * .25)); }); }
  // Cámara del combate. `yo` es a quién sigue la tercera persona
  camara(modo, a, b, dt, yo = 0) {
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), alto = this.h > this.w * 1.05, P = this._p ||= new THREE.Vector3(), M = this._m ||= new THREE.Vector3(); let fov = alto ? 56 : 42, k = 4.5;
    if (this.cine) { const c = this.cine; c.t += dt; if (c.t > c.dur) this.cine = null; else { const f = c.f, an = f.rot + c.a0 + c.t * c.g, r = c.r; P.set(f.x + Math.sin(an) * r, .7 + c.y, f.z + Math.cos(an) * r); M.set(f.x, 1.35, f.z); this.pos.lerp(P, c.t < .05 ? 1 : .3); this.mira.lerp(M, c.t < .05 ? 1 : .3); this.pon(40); return; } }
    if (modo === 'ter') { const f = yo ? b : a, o = yo ? a : b, an = Math.atan2(o.x - f.x, o.z - f.z), r = alto ? 5 : 4.1; let q = (an - this.ang) % 6.2832; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; this.ang += q * Math.min(1, dt * 5); const s = Math.sin(this.ang), c = Math.cos(this.ang); P.set(f.x - s * r + c * 1.5, 2.5 + Math.min(1.2, d * .1) + (alto ? .5 : 0), f.z - c * r - s * 1.5); M.set(f.x + (o.x - f.x) * .55, 1.15, f.z + (o.z - f.z) * .55); fov = alto ? 62 : 52; k = 9; }
    else if (modo === 'cen') { const r = Math.max(6, 4.7 + d * .72) * (alto ? 1.5 : 1.08); P.set(mx, r, mz + r * .42); M.set(mx, 0, mz - .2); }
    else { // panorámica: de lado, y gira sola para que nunca se tapen
      const an = Math.atan2(dx, dz); let q = (an - Math.PI / 2 - this.ang) % 6.2832; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; if (Math.abs(q) > .1) this.ang += q * Math.min(1, dt * 2.4); const r = (3.3 + d * .78 + Math.max(a.y, b.y) * .5) * (alto ? 1.62 : 1); P.set(mx + Math.sin(this.ang) * r, 1.45 + r * .1, mz + Math.cos(this.ang) * r); M.set(mx, 1.12 + Math.max(a.y, b.y) * .3, mz); }
    const e = 1 - Math.exp(-dt * k); this.pos.lerp(P, e); this.mira.lerp(M, 1 - Math.exp(-dt * (k + 2))); this.pon(fov);
  }
  libre(p, m, fov, k = 1) { this._p ||= new THREE.Vector3(); this.pos.lerp(this._p.set(...p), k); this.mira.lerp(this._p.set(...m), k); this.pon(fov); }
  pon(fov) { this.fov += (fov - this.fov) * .15; const c = this.cam; c.position.copy(this.pos); if (this.temblor > .002 && !this.aj.quieto) { const s = this.temblor * this.aj.temblor; c.position.x += Math.sin(this.t * 91) * s; c.position.y += Math.sin(this.t * 77 + 1) * s; } c.fov = this.fov; c.lookAt(this.mira); c.updateProjectionMatrix(); }
  // Vector de cámara para que «arriba» en el control sea «hacia el fondo» de la vista
  base() { const x = this.mira.x - this.pos.x, z = this.mira.z - this.pos.z, l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
  aPantalla(x, y, z) { const v = this._v ||= new THREE.Vector3(); v.set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, v.z < 1]; }
  dibuja(dt) { this.t += dt; G.uTiempo.value = this.t; this.temblor *= Math.pow(.0009, dt); G.uGrosor.value = this.aj.contorno; G.uTrama.value = this.aj.trama; G.uEstilo.value = this.aj.tinta; this.fx.paso(dt); this.sombraPies(); this.r.render(this.e, this.cam); }
  // Retrato: dibuja la figura aparte y la devuelve como imagen, para menús y viñetas
  retrato(d, o = {}) {
    const n = o.n || 256, f = new Figura(d, o), e = this._er ||= new THREE.Scene(), c = this._cr ||= new THREE.PerspectiveCamera(26, 1, .1, 30), rt = this._rt?.width === n ? this._rt : (this._rt?.dispose(), this._rt = new THREE.WebGLRenderTarget(n, n, { samples: 4, colorSpace: THREE.SRGBColorSpace }));
    f.pose({}, 1); f.vitrina(o.pose || 'guard', 0, 9); if (!o.pose) { f.pose({ y: [0, 0, 0], esp: [2, 0, 0], cab: [4, 6, 0], hoL: [-8, 0, 12], coL: [-30, 0, 0], hoR: [-14, 0, -12], coR: [-46, 0, 0] }, 1); f.aplica(.6); }
    e.add(f.g); f.g.rotation.y = o.giro ?? -.42; f.g.updateMatrixWorld(true); if (o.verdad) f.c.mat.uniforms.uVerdad.value = 1;
    const s = d.look.esc, alt = (o.cuerpo ? .98 : 1.7) * s, dist = (o.cuerpo ? 5.6 : ['disco', 'plumas', 'astas', 'sombrero', 'plumas2', 'tocado', 'casco'].includes(d.look.corona) || d.look.pelo === 'fuego' ? 2.6 : 2.2) * Math.max(1, s * .95); c.position.set(0, alt + .06, dist); c.lookAt(0, alt, 0); c.updateProjectionMatrix();
    const ant = G.uAlto.value, gr = G.uGrosor.value, ti = G.uTiempo.value; G.uAlto.value = n * 1.6; G.uGrosor.value = .9; G.uTiempo.value = 1.3; const col = new THREE.Color(); this.r.getClearColor(col); const al = this.r.getClearAlpha(), pr = this.r.getPixelRatio();
    this.r.setRenderTarget(rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(e, c); const px = new Uint8Array(n * n * 4); this.r.readRenderTargetPixels(rt, 0, 0, n, n, px); this.r.setRenderTarget(null); this.r.setClearColor(col, al); G.uAlto.value = ant; G.uGrosor.value = gr; G.uTiempo.value = ti; f.libera();
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'), im = x.createImageData(n, n); for (let y = 0; y < n; y++) im.data.set(px.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4); x.putImageData(im, 0, 0); return cv;
  }
}
