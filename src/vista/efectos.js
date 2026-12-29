// Chispas, rayos, ondas y manchas de tinta. Todo sale de dos fondos comunes (partículas y piezas), así no se crea nada en plena pelea.
import * as THREE from 'three'; import { G, TRAMA } from './tinta.js';
const NP = 220;
export class Efectos {
  constructor(escena) {
    this.g = new THREE.Group(); escena.add(this.g); this.n = 0; this.vivas = [];
    const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
    this.pos = new Float32Array(NP * 4); this.inf = new Float32Array(NP * 4); this.col = new Float32Array(NP * 3); this.vel = new Float32Array(NP * 4); this.vida = new Float32Array(NP * 2);
    q.setAttribute('pp', this.aP = new THREE.InstancedBufferAttribute(this.pos, 4)); q.setAttribute('ii', this.aI = new THREE.InstancedBufferAttribute(this.inf, 4)); q.setAttribute('cc', this.aC = new THREE.InstancedBufferAttribute(this.col, 3)); q.instanceCount = NP;
    for (const a of [this.aP, this.aI, this.aC]) a.setUsage(THREE.DynamicDrawUsage);
    // tipo: 0 estallido de cómic · 1 mancha · 2 raya · 3 humo · 4 anillo
    this.m = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...G }, vertexShader: `attribute vec4 pp,ii; attribute vec3 cc; varying vec2 u; varying vec4 i; varying vec3 c; void main(){ u=position.xy; i=ii; c=cc; float a=ii.y,s=sin(a),k=cos(a); vec4 v=viewMatrix*vec4(pp.xyz,1.); vec2 p=position.xy*pp.w; if(ii.x>1.5&&ii.x<2.5) p.y*=.13; v.xy+=vec2(p.x*k-p.y*s,p.x*s+p.y*k); v.z+=.3; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 u; varying vec4 i; varying vec3 c; uniform float uAlto; uniform vec3 uLinea; ${TRAMA} void main(){ float r=length(u),t=i.z,a=atan(u.y,u.x); vec3 k=c; if(t>=1.) discard;
 if(i.x<.5){ float n=9.+floor(i.w*4.); float e=.52+.4*abs(fract(a/6.2832*n+i.w)-.5)*2.; e*=1.-t*t*.6; if(r>e) discard; if(r>e-.075) k=uLinea; else if(r<e*.45) k=vec3(1.); if(t>.5&&r<(t-.5)*1.7) discard; }
 else if(i.x<1.5){ if(r>1.-t) discard; if(r>.8-t) k=uLinea; } else if(i.x<2.5){ if(abs(u.y)>1.-abs(u.x)||abs(u.x)<t*.9-.1) discard; }
 else if(i.x<3.5){ float e=.8+.14*sin(a*5.+i.w*9.); if(r>e) discard; if(trama(gl_FragCoord.xy*(110./uAlto),.75)<t*1.2) discard; if(r>e-.12) k=uLinea; else if(u.y<-.1) k*=.78; }
 else { float e=.3+t*.68; if(abs(r-e)>.13*(1.-t)) discard; }
 gl_FragColor=salida(k*(i.x<2.6?1.55:i.x>3.5?1.7:1.));
 #include <colorspace_fragment>
}` })); this.m.frustumCulled = false; this.m.renderOrder = 5; this.g.add(this.m); this.k = new THREE.Color(); for (let i = 0; i < NP; i++) this.inf[i * 4 + 2] = 1;
    // Piezas reutilizables: discos de suelo, columnas de rayo y bolas
    this.disco = new THREE.CircleGeometry(1, 40); this.disco.rotateX(-Math.PI / 2); this.cil = new THREE.CylinderGeometry(1, 1, 1, 12, 14, true); this.bola = new THREE.IcosahedronGeometry(1, 2);
    this.libres = { disco: [], cil: [], bola: [] }; this.mapa = new Map(); this.unos = [];
  }
  part(tipo, x, y, z, tam, color, o = {}) {
    const i = this.n = (this.n + 1) % NP, a = i * 4; this.pos[a] = x; this.pos[a + 1] = y; this.pos[a + 2] = z; this.pos[a + 3] = tam; this.inf[a] = tipo; this.inf[a + 1] = o.ang ?? Math.random() * 6.28; this.inf[a + 2] = 0; this.inf[a + 3] = Math.random();
    this.k.set(color); this.col.set([this.k.r, this.k.g, this.k.b], i * 3); this.vel.set([o.vx || 0, o.vy || 0, o.vz || 0, o.crece || 0], a); this.vida[i * 2] = 0; this.vida[i * 2 + 1] = o.vida || .35; this.aC.needsUpdate = true;
  }
  malla(tipo, color, modo) { // modo: 0 aviso en el suelo · 1 onda · 2 charco · 3 rayo · 4 proyectil · 5 escudo · 6 sombra de los pies
    const l = this.libres[tipo]; let m = l.pop();
    if (!m) m = new THREE.Mesh(this[tipo], new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...G, c: { value: new THREE.Color() }, k: { value: 0 }, modo: { value: 0 }, dir: { value: 0 } },
      vertexShader: `varying vec3 p; varying vec3 vN,vP; uniform float modo,uTiempo,k; void main(){ p=position; vec3 q=position; if(modo>2.5&&modo<3.5){ float s=floor(position.y*9.+.5); float o=sin(s*7.3+floor(uTiempo*24.)*2.1); q.x+=o*1.4*step(-.45,position.y); q.z+=cos(s*5.1+floor(uTiempo*24.)*3.)*1.4*step(-.45,position.y); } if(modo>3.5&&modo<4.5) q*=1.+.22*sin(position.x*9.+uTiempo*30.)*sin(position.y*8.); vN=normalize((modelMatrix*vec4(normal,0.)).xyz); vec4 w=modelMatrix*vec4(q,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `varying vec3 p,vN,vP; uniform vec3 c,uLinea; uniform float k,modo,uTiempo,uAlto,uSomOn; ${TRAMA} void main(){ float r=length(p.xz); vec3 o=c; vec2 px=gl_FragCoord.xy*(150./uAlto);
 if(modo<.5){ float an=atan(p.x,p.z); if(r>.96) o=c; else if(r>.88) o=uLinea; else if(r<k) { if(trama(px,.42)<.5) discard; } else if(abs(fract(an*1.273+uTiempo)-.5)>.12||r<.7) discard; }
 else if(modo<1.5){ if(r<.8) discard; if(r<.85||r>.97) o=uLinea; else if(r<.9) o=vec3(1.); if(k>.6&&trama(px,.7)<(k-.6)*2.5) discard; }
 else if(modo<2.5){ float an=atan(p.x,p.z)+r*5.-uTiempo*3.; float s=sin(an*3.); if(r>.93+.05*sin(an*4.)) discard; if(r>.87) o=uLinea; else if(s>.45) o=mix(c,vec3(1.),.55); else if(s<-.3&&trama(px,.45)<.5) discard; if(trama(px*.7,.75)<k) discard; }
 else if(modo<3.5){ float f=abs(dot(normalize(vN),normalize(cameraPosition-vP))); o=f>.55?vec3(1.):f>.25?c:uLinea; if(trama(px,.75)<k) discard; }
 else if(modo<4.5){ float f=dot(normalize(vN),normalize(cameraPosition-vP)); o=f>.72?vec3(1.):f>.32?c:uLinea; }
 else if(modo<5.5){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vP))); float h=trama(vec2(atan(p.x,p.z)*4.,p.y*6.+uTiempo*.6),.3); if(f<.62&&h<.5) discard; o=f>.86?vec3(1.):c; if(trama(px,.75)<k) discard; }
 else { if(r>.98||trama(px,mix(.55,.4,uSomOn)*(1.-r*.35))<.5) discard; o=uLinea; }
 gl_FragColor=salida(modo<5.6&&modo>.6?o*(modo>2.5&&modo<4.5?2.1:1.5):o);
 #include <colorspace_fragment>
}` }));
    m.tipo = tipo; m.material.uniforms.c.value.set(color); m.material.uniforms.modo.value = modo; m.material.uniforms.k.value = 0; m.visible = true; m.renderOrder = tipo === 'disco' ? 1 : 4; m.frustumCulled = false; m.layers.set(tipo === 'disco' ? 2 : 0); m.rotation.set(0, 0, 0); this.g.add(m); return m;
  }
  suelta(m) { this.g.remove(m); this.libres[m.tipo].push(m); }
  uno(tipo, color, modo, dur, f) { const m = this.malla(tipo, color, modo); f(m, 0); this.unos.push({ m, t: 0, dur, f }); return m; }
  // Sigue las «cosas» del combate (proyectiles, zonas, avisos)
  sigue(cosas, col, t) {
    for (const q of cosas) {
      const c = col[q.i]; let v = this.mapa.get(q);
      if (!v) { v = q.k === 'proy' || q.k === 'hielo' || q.k === 'inv' ? this.malla('bola', q.k === 'hielo' ? '#c8f4ff' : c, 4) : q.k === 'onda' ? this.malla('disco', c, 1) : q.k === 'zona' ? this.malla('disco', c, 2) : this.malla('disco', c, 0); this.mapa.set(q, v); }
      const u = v.material.uniforms;
      if (v.tipo === 'bola') { const s = q.k === 'inv' ? .36 : .27; v.position.set(q.x, 1.15 + (q.k === 'inv' ? Math.sin(t * 9) * .2 : 0), q.z); v.scale.set(s, s, s * 1.4); v.rotation.y = Math.atan2(q.vx, q.vz); if (Math.random() < .55) this.part(q.k === 'inv' ? 3 : 1, q.x, v.position.y, q.z, .16 + Math.random() * .12, Math.random() < .3 ? '#ffffff' : c, { vida: .3, vy: .4 }); }
      else { v.position.set(q.x, q.k === 'onda' ? .3 : .035, q.z); v.scale.setScalar(q.r); u.k.value = q.k === 'onda' ? q.t / q.vida : q.k === 'zona' ? Math.max(0, .8 - (q.vida - q.t) / 25) : Math.min(1, q.t / q.en); if (q.en && q.t > q.en) v.visible = false; if (q.k === 'zona' && Math.random() < .3) { const a = Math.random() * 6.28, d = Math.random() * q.r; this.part(3, q.x + Math.sin(a) * d, .2, q.z + Math.cos(a) * d, .2, c, { vy: 1.6, vida: .5 }); } }
    }
    for (const [q, v] of this.mapa) if (!cosas.includes(q)) { this.suelta(v); this.mapa.delete(q); }
  }
  rayo(x, z, c, chico, enorme) {
    const w = enorme ? .75 : chico ? .1 : .2, al = 15; this.uno('cil', c, 3, enorme ? .55 : .28, (m, k) => { m.position.set(x, al / 2, z); m.scale.set(w * (1 - k * .5), al, w * (1 - k * .5)); m.material.uniforms.k.value = Math.max(0, k * 1.6 - .6); });
    this.anillo(x, z, c, enorme ? 5 : chico ? 1.1 : 1.9, enorme ? .5 : .3); for (let i = 0; i < (enorme ? 18 : chico ? 4 : 9); i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5; this.part(i % 3 ? 2 : 1, x, .3, z, .22 + Math.random() * .25, i % 2 ? c : '#ffffff', { vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: 2 + Math.random() * 5, vida: .45 }); }
    this.part(0, x, .8, z, enorme ? 2.6 : chico ? .6 : 1.2, c, { vida: .22 });
  }
  anillo(x, z, c, r, dur = .35) { this.uno('disco', c, 1, dur, (m, k) => { m.position.set(x, .06, z); m.scale.setScalar(.3 + r * Math.sqrt(k)); m.material.uniforms.k.value = k; }); }
  impacto(x, y, z, c, f = 1) { this.part(0, x, y, z, .3 + f * .42, c, { vida: .13 + f * .05, crece: 1.5 }); for (let i = 0; i < 4 + f * 7; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - .6, v = 3 + Math.random() * 5 * f; this.part(i % 3 === 0 ? 1 : 2, x, y, z, .1 + Math.random() * .24 * f, i % 2 ? c : '#fff6d8', { vx: Math.sin(a) * v, vy: b * 3, vz: Math.cos(a) * v, vida: .28, ang: Math.random() * 6.28 }); } }
  polvo(x, z, n = 6, c = '#e8dcf0') { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2; this.part(3, x, .15, z, .2 + Math.random() * .22, c, { vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: .5 + Math.random(), vida: .45, crece: .3 }); } }
  paso(dt) {
    for (let i = 0; i < NP; i++) { const a = i * 4; if (this.inf[a + 2] >= 1) continue; const v = this.vida; v[i * 2] += dt; this.inf[a + 2] = Math.min(1, v[i * 2] / v[i * 2 + 1]); const T = this.inf[a]; this.pos[a] += this.vel[a] * dt; this.pos[a + 1] += this.vel[a + 1] * dt; this.pos[a + 2] += this.vel[a + 2] * dt; this.pos[a + 3] += this.vel[a + 3] * dt; if (T === 1 || T === 2) this.vel[a + 1] -= 9 * dt; }
    this.aP.needsUpdate = this.aI.needsUpdate = true;
    for (const u of this.unos) { u.t += dt; u.f(u.m, Math.min(1, u.t / u.dur)); } if (this.unos.some(u => u.t >= u.dur)) { for (const u of this.unos) if (u.t >= u.dur) this.suelta(u.m); this.unos = this.unos.filter(u => u.t < u.dur); }
  }
  limpia() { for (const v of this.mapa.values()) this.suelta(v); this.mapa.clear(); for (const u of this.unos) this.suelta(u.m); this.unos = []; for (let i = 0; i < NP; i++) this.inf[i * 4 + 2] = 1; }
}

// Partículas del lugar: polvo, brasas, nieve, pétalos o lluvia. Se mueven solas en la tarjeta gráfica, alrededor de la cámara
export class Aire {
  constructor(escena) {
    const N = this.N = 150, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(N * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4)); this.gg = g;
    this.u = { ...G, c: { value: new THREE.Color() }, q: { value: new THREE.Vector4() }, cen: { value: new THREE.Vector3() } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `attribute vec4 s; uniform vec4 q; uniform vec3 cen; uniform float uTiempo; varying vec2 u; varying float k; void main(){ u=position.xy; vec3 B=vec3(20.,8.,20.); vec3 p=s.xyz*B; float t=uTiempo; p.y-=t*q.y*(.6+s.w*.8); p.x+=sin(t*(.4+s.w)+s.y*40.)*.7+t*.25; p.z+=cos(t*(.3+s.x)+s.w*30.)*.7; p=mod(p-cen,B)-B*.5+cen; p.y+=2.6; k=q.x<1.5?.45+.55*sin(t*(1.5+s.w*3.)+s.x*60.):1.; vec4 v=viewMatrix*vec4(p,1.); float a=t*(s.w*3.-1.5)+s.x*6.,c=cos(a),n=sin(a); vec2 o=position.xy*q.z*(.6+s.w*.9); if(q.x>2.5) o.x*=.35+.65*abs(sin(t*(1.+s.w*2.)+s.y*9.)); if(q.x>1.5&&q.x<2.5&&q.y>1.) o.y*=7.; else o=vec2(o.x*c-o.y*n,o.x*n+o.y*c); if(-v.z<1.6) o*=0.; v.xy+=o; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform vec3 c; uniform vec4 q; varying vec2 u; varying float k; ${TRAMA} void main(){ float r=length(u); if(q.x>2.5){ if(length(vec2(u.x*1.5,u.y))>1.-.25*u.y) discard; } else if(q.x<1.5){ if(abs(u.x)+abs(u.y)>max(k,.12)) discard; } else if(r>1.) discard; gl_FragColor=salida(q.w>0.?c*(1.+q.w):alumbra(c*(u.x>0.?1.:.82),.3));
 #include <colorspace_fragment>
}` })); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.layers.set(2); escena.add(this.m);
  }
  pon(a, n) { this.m.visible = !!a && n > 0; if (!a) return; this.u.c.value.set('#' + a[1]); this.u.q.value.set(a[0], a[2], a[3], a[4]); this.gg.instanceCount = n; }
}
