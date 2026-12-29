// La luz del juego: hora del día, cielo HDR con nubes volumétricas, sombra del sol, espejo del piso y texturas PBR. Todo se fabrica por código al abrir; ningún archivo de imagen.
import * as THREE from 'three'; import { G } from './tinta.js';
const col = (h) => new THREE.Color(h[0] === '#' ? h : '#' + h), V3 = THREE.Vector3, paso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const RUIDO = `
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float r3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return r3(p)*.52+r3(p*2.1+7.)*.27+r3(p*4.3+3.)*.14+r3(p*8.7+1.)*.07; }`;
// Un triángulo que tapa la pantalla: con esto se fabrican texturas y se revela la foto final
export class Prensa {
  constructor(r) { this.r = r; this.e = new THREE.Scene(); this.c = new THREE.Camera(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.m = new THREE.Mesh(g); this.m.frustumCulled = false; this.e.add(this.m); }
  mat(frag, u = {}) { return new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 uv_; void main(){ uv_=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 uv_;\n' + frag }); }
  va(m, rt) { this.m.material = m; this.r.setRenderTarget(rt || null); this.r.render(this.e, this.c); }
}
export const lienzoHDR = (r, w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, ...o });
// ---- Texturas PBR: pendiente en x y y (mapa de normales), rugosidad y oclusión de las grietas. 256 px que se repiten sin costura
const TELA = `uniform float tipo; ${RUIDO}
float n2(vec2 p,float P){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(mod(i,P)),h2(mod(i+vec2(1,0),P)),f.x),mix(h2(mod(i+vec2(0,1),P)),h2(mod(i+vec2(1,1),P)),f.x),f.y); }
float f2(vec2 u,float P){ return n2(u*P,P)*.5+n2(u*P*2.,P*2.)*.27+n2(u*P*4.,P*4.)*.15+n2(u*P*8.,P*8.)*.08; }
vec2 celdas(vec2 u,float P){ vec2 p=u*P,i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),c=mod(i+g,P); float d=length(g+vec2(h2(c+.5),h2(c+9.5))*.8+.1-f); if(d<a){ b=a; a=d; } else b=min(b,d); } return vec2(a,b-a); }
float alto(vec2 u){ if(tipo<.5){ float w=f2(u,4.); vec2 c=celdas(u+(w-.5)*.12,3.); return .9-.55*(1.-smoothstep(0.,.035,c.y))-.18*(1.-smoothstep(0.,.03,abs(f2(u+.3,3.)-.5))); }
 if(tipo<1.5){ float y=u.y*4.+(f2(u,4.)-.5)*.35; float j=smoothstep(0.,.09,abs(fract(y)-.5)*-1.+.5); float x=fract(u.x*2.+h2(vec2(mod(floor(y),4.),3.))); return .25+.5*j*smoothstep(0.,.03,min(x,1.-x))+.3*f2(u,8.); }
 if(tipo<2.5){ float w=f2(u*vec2(1.,1.),4.); float r=abs(fract(u.x*7.+(w-.5)*2.2)-.5)*2.; return r*.7+n2(u*vec2(24.,4.),24.)*.3; }
 if(tipo<3.5){ vec2 c=celdas(u+(f2(u,6.)-.5)*.06,5.); return .35+.5*smoothstep(0.,.16,c.y)+(f2(u,8.)-.5)*.35; }
 if(tipo<4.5){ vec2 q=u*vec2(4.,4.); q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5); float b=smoothstep(.5,.455,max(f.x,f.y)); vec2 g=fract(u*8.)-.5; return b*.75+.2*h2(mod(floor(q),4.))*b-.12*smoothstep(.07,.05,length(g)); }
 if(tipo<5.5){ float a=sin(u.x*201.06),b=sin(u.y*201.06); float k=smoothstep(.2,.75,f2(u,4.)); return .5+.12*a*b+.42*k; }
 vec2 c=celdas(u,7.); return .3+.6*smoothstep(0.,.6,c.x)+.06*f2(u,16.); }
void main(){ float e=1./256.,h=alto(uv_),x=alto(uv_+vec2(e,0))-alto(uv_-vec2(e,0)),y=alto(uv_+vec2(0,e))-alto(uv_-vec2(0,e)); float A=(alto(uv_+vec2(.02,0))+alto(uv_-vec2(.02,0))+alto(uv_+vec2(0,.02))+alto(uv_-vec2(0,.02)))*.25;
 float R=tipo<.5?.16:tipo<1.5?.9:tipo<2.5?.8:tipo<3.5?.72:tipo<4.5?.24:tipo<5.5?.95:.3; gl_FragColor=vec4(clamp(vec2(x,y)*3.+.5,0.,1.),clamp(R+(f2(uv_+.4,4.)-.5)*.5+(1.-h)*.25,.04,1.),clamp(1.-(A-h)*2.4,0.,1.)); }`;
export const MATERIALES = { marmol: 0, arenisca: 1, corteza: 2, roca: 3, panel: 4, tejido: 5, forja: 6 };
// ---- Cielo: nubes marchadas por capas y dos cordilleras. r: espesor · g: luz · b y a: distancia a cada horizonte
const NUBES = `uniform vec3 uAstro; uniform vec4 uMonte; uniform float uViento,uCubre,uPasos; ${RUIDO}
float den(vec3 p){ return smoothstep(uCubre,uCubre+.2,fbm(vec3(p.xz*.62+uViento,p.y*2.6+uViento*.35))); }
float monte(vec2 d,float s,float a){ vec3 p=vec3(d*s,uMonte.z); float n=fbm(p); if(uMonte.w>.5){ n=h2(floor(vec2(atan(d.x,d.y)*s*4.,uMonte.z)))*.9+.1; } else n=mix(n,1.-abs(r3(p*1.7)*2.-1.),uMonte.y); return n*a*uMonte.x; }
void main(){ float an=uv_.x*6.28318,h=uv_.y*1.25-.25; float c=sqrt(max(0.,1.-h*h)); vec3 d=vec3(sin(an)*c,h,cos(an)*c); float T=1.,L=0.; vec3 s=normalize(uAstro+vec3(0.,.25,0.));
 if(h>.015){ for(float i=0.;i<uPasos;i++){ vec3 p=d*((1.+i/uPasos*.5)/(h+.11)); float q=den(p); if(q>.01){ float o=den(p+s*.22)*.6+den(p+s*.5)*.4; float luz=exp(-o*2.6)*(1.-exp(-q*5.))*1.25; float a=1.-exp(-q*4.5/uPasos*2.); L+=T*a*luz; T*=1.-a; if(T<.03) break; } } }
 float a=(1.-T)*smoothstep(.015,.16,h); vec2 z=normalize(d.xz); gl_FragColor=vec4(a,L/max(1.-T,.001),(h-monte(z,3.4,.23)+.02)*4.+.5,(h-monte(z+9.,4.6,.13)+.035)*4.+.5); }`;
// hora: 0 medianoche · .25 amanece · .5 mediodía · .75 atardece
const DIA = 240, NOCHE = { a: col('0a1038'), m: col('27306e'), b: col('5a62a8') }, TARDE = col('ff8a52'), BLANCO = col('ffffff');
export class Luz {
  constructor(r) {
    this.r = r; this.p = new Prensa(r); this.hora = .5; this.ciclo = true; this.vel = 1 / DIA; this.L = null; this.nivel = 2; this.viento = 0; this.franja = 0; this.q = { ca: new THREE.Color(), cm: new THREE.Color(), cb: new THREE.Color(), n: new THREE.Color(), s: new THREE.Color() };
    this.tex = {}; this.mTela = this.p.mat(TELA, { tipo: { value: 0 } }); 
    this.uN = { uAstro: G.uAstro, uMonte: { value: new THREE.Vector4(1, .3, 1, 0) }, uViento: { value: 0 }, uCubre: { value: .46 }, uPasos: { value: 9 } }; this.mN = this.p.mat(NUBES, this.uN);
    // sombra
    this.cs = new THREE.OrthographicCamera(-13, 13, 13, -13, 1, 70); this.cs.layers.set(1); this.mS = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\ngl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
    this.B = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); this.ce = new THREE.PerspectiveCamera(); this.ce.layers.set(0); this.v = new V3();
  }
  pbr(n) { let t = this.tex[n]; if (!t) { t = this.tex[n] = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }); this.mTela.uniforms.tipo.value = MATERIALES[n]; this.p.va(this.mTela, t); this.r.setRenderTarget(null); } return t.texture; }
  // El mapa se limpia al crearlo: una textura de sombra sin estrenar da error en la tarjeta
  mapa(s) { const t = new THREE.WebGLRenderTarget(s, s), d = t.depthTexture = new THREE.DepthTexture(s, s, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.r.setRenderTarget(t); this.r.clear(); this.r.setRenderTarget(null); return t; }
  talla(n) {
    this.nivel = n; const w = n > 2 ? 1536 : n ? 1024 : 512, k = n > 1 ? 9 : n ? 6 : 4; this.uN.uPasos.value = k; if (this.ci?.[0].width !== w) { this.ci?.forEach(t => t.dispose()); this.ci = [0, 1, 2].map(() => lienzoHDR(this.r, w, w / 4, { wrapS: THREE.RepeatWrapping })); if (this.L) this.cielo(); }
    const s = n > 2 ? 2048 : n ? 1024 : 0; if (!G.uSom.value || (this.rs?.width || 0) !== s) { this.rs?.dispose(); this.rs = null; if (s) this.rs = this.mapa(s); G.uSom.value = (this.rs || (this.nada ||= this.mapa(4))).depthTexture; } G.uSomOn.value = s ? 1 : 0; this.telas();
  }
  espejoDe(w, h) { if (this.re?.width === w && this.re.height === h) return; this.re?.dispose(); this.re = w ? lienzoHDR(this.r, w, h, { depthBuffer: true }) : null; G.uRefl.value = this.re?.texture || null; }
  // Entra a un lugar. `suave`: los colores viajan (El Umbral) en vez de saltar
  lugar(L, suave) {
    const ya = this.L === L; this.L = L; const q = this.q; q.ca.copy(col(L.c[0])); q.cm.copy(col(L.c[1])); q.cb.copy(col(L.c[2])); q.n.copy(col(L.niebla)); q.s.copy(col(L.sombra)); this.telas(); G.uPbrF.value.set(L.pf, L.pe); if (!suave) this.hora = L.h; G.uEstr.value = L.estr; this.uN.uMonte.value.set(...L.monte); this.uN.uCubre.value = L.cubre; this.meta = { refl: L.refl, caus: L.caus || 0, nie: L.nie, sat: L.sat || 1.16 }; if (!suave || !this.act) { this.act = { ...this.meta }; this.cn = Object.fromEntries(Object.entries(q).map(([k, c]) => [k, c.clone()])); } this.tinta(); if (!ya || !suave) this.cielo(); this.luzca();
  }
  telas() { if (!this.nivel) return; G.uTela.value = this.pbr('tejido'); G.uForja.value = this.pbr('forja'); if (this.L) G.uPbr.value = this.pbr(this.L.mat); }
  cielo() { this.uN.uViento.value = this.viento; this.p.va(this.mN, this.ci[1]); this.r.setRenderTarget(null); this.franja = 0; G.uCieloA.value = G.uCieloB.value = this.ci[1].texture; G.uMez.value = 1; }
  // El cielo se repinta por tiras: cada cuadro cuesta una fracción y las nubes pasan de una foto a la otra sin saltos
  nubes(dt) {
    const N = 24, t = this.ci[2], w = Math.ceil(t.width / N); if (this.franja === 0) { this.viento += .02; this.uN.uViento.value = this.viento; }
    if (this.franja < N) { t.scissorTest = true; t.scissor.set(this.franja * w, 0, w, t.height); this.p.va(this.mN, t); t.scissorTest = false; this.franja++; } G.uMez.value = Math.min(1, G.uMez.value + dt * .5);
    if (this.franja >= N && G.uMez.value >= 1) { this.ci.push(this.ci.shift()); G.uCieloA.value = this.ci[0].texture; G.uCieloB.value = this.ci[1].texture; G.uMez.value = 0; this.franja = 0; }
  }
  tinta() { const a = this.act, m = this.meta; G.uReflF.value = a.refl; G.uCaus.value = a.caus; G.uNieD.value = a.nie; }
  luzca() {
    const h = this.hora, e = Math.sin((h - .25) * Math.PI * 2), dia = paso(-.12, .3, e), tar = Math.exp(-Math.pow((e - .06) * 3.6, 2)) * (this.L.noche ? 0 : 1), c = this.cn, sol = e > 0 || this.L.noche === 0, az = (h - .25) * Math.PI * 1.35 + (this.L.az ?? .3) + (e > 0 ? 0 : -1.2), el = Math.min(.84, .46 + Math.abs(e) * .4), cz = Math.sqrt(1 - el * el);
    G.uLuz.value.set(Math.sin(az) * cz, el, Math.cos(az) * cz); const ea = Math.max(.1, Math.abs(e) * .8), ca = Math.sqrt(1 - ea * ea); G.uAstro.value.set(Math.sin(az) * ca, ea, Math.cos(az) * ca); G.uNoche.value = 1 - dia; G.uSomF.value = paso(0, .16, Math.abs(e)) * (this.L.noche ? .75 : 1);
    G.uCa.value.copy(NOCHE.a).lerp(c.ca, .16 + dia * .84); G.uCm.value.copy(NOCHE.m).lerp(c.cm, .18 + dia * .82).lerp(TARDE, tar * .25); G.uCb.value.copy(NOCHE.b).lerp(c.cb, .24 + dia * .76).lerp(TARDE, tar * .3);
    G.uNiebla.value.copy(NOCHE.m).lerp(c.n, .25 + dia * .75); G.uSombra.value.copy(NOCHE.a).lerp(c.s, .45 + dia * .55); G.uBorde.value.copy(G.uCb.value).lerp(BLANCO, .25); G.uFresco.value.copy(G.uCa.value).lerp(BLANCO, .45).lerp(col('7ac8ff'), .35);
    G.uSolCol.value.setRGB(.72 + dia * .32 + tar * .14, .8 + dia * .22 - tar * .1, 1.12 - dia * .14 - tar * .3); G.uAmb.value.setRGB(.62 + dia * .36, .66 + dia * .33, .98 + dia * .05);
    // Etalonaje: ganancia, sombras, y (exposición, saturación, contraste, fuerza)
    G.uGan.value.setRGB(1 + tar * .05, 1, 1 - tar * .04 + (1 - dia) * .05); G.uSub.value.copy(G.uSombra.value).multiplyScalar(.045); G.uGra.value.set((this.L.exp || 1) - (1 - dia) * .02, this.act.sat, 1.2, 1);
  }
  paso(dt) { if (!this.L) return; if (this.ciclo && !this.L.noche && !this.L.fijo) { this.hora = (this.hora + dt * this.vel) % 1; } const k = Math.min(1, dt * 1.2); for (const n in this.q) this.cn[n].lerp(this.q[n], k); for (const n in this.meta) this.act[n] += (this.meta[n] - this.act[n]) * k; this.tinta(); this.luzca(); if (this.nivel > 0 && dt > 0) this.nubes(dt); }
  sombra(e, x, z, r) {
    if (!this.rs) return; const c = this.cs, u = r * 2 / this.rs.width; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); x = Math.round(x / u / 8) * u * 8; z = Math.round(z / u / 8) * u * 8; c.position.copy(G.uLuz.value).multiplyScalar(34).add(this.v.set(x, 0, z)); c.lookAt(x, 0, z); c.updateMatrixWorld();
    e.overrideMaterial = this.mS; this.r.setRenderTarget(this.rs); this.r.clear(); this.r.render(e, c); e.overrideMaterial = null; G.uSomM.value.multiplyMatrices(this.B, c.projectionMatrix).multiply(c.matrixWorldInverse); G.uSomR.value = 1 / this.rs.width;
  }
  // Reflejo planar: la misma escena vista desde debajo del piso
  espejo(e, cam, mira) {
    if (!this.re || this.act.refl < .04 || cam.position.y < .2) { G.uReflOn.value = 0; return; } const c = this.ce; c.position.set(cam.position.x, -cam.position.y, cam.position.z); c.up.set(0, 1, 0); c.lookAt(mira.x, -mira.y, mira.z); c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.fov = cam.fov;
    G.uRefl.value = null; G.uReflOn.value = 0; G.uClip.value = .03; const a = G.uAlto.value; G.uAlto.value = this.re.height; this.r.setRenderTarget(this.re); this.r.clear(); this.r.render(e, c); G.uAlto.value = a; G.uClip.value = -1e3; G.uRefl.value = this.re.texture; G.uReflM.value.multiplyMatrices(this.B, c.projectionMatrix).multiply(c.matrixWorldInverse); G.uReflOn.value = 1;
  }
  // Luz de estudio para los retratos: la de siempre, sin hora ni sombra
  estudio(f) {
    const g = ['uSomOn', 'uDirecto', 'uFino', 'uClip', 'uNoche'].map(k => [G[k], G[k].value]), c = ['uSolCol', 'uAmb', 'uGan', 'uSub', 'uGra', 'uLuz', 'uFresco', 'uSombra', 'uBorde'].map(k => [G[k].value, G[k].value.clone()]);
    G.uSomOn.value = 0; G.uDirecto.value = 1; G.uFino.value = this.nivel ? 1 : 0; G.uNoche.value = 0; G.uSolCol.value.setRGB(1, 1, 1); G.uAmb.value.setRGB(1, 1, 1); G.uGan.value.setRGB(1, 1, 1); G.uSub.value.setRGB(0, 0, 0); G.uGra.value.set(1.04, 1.05, 1.04, 1); G.uLuz.value.set(.5, .85, .65).normalize(); G.uFresco.value.set('#a8c8ff'); G.uSombra.value.set('#2a1a5a'); G.uBorde.value.set('#fff2d0'); const r = f(); for (const [o, v] of g) o.value = v; for (const [o, v] of c) o.copy(v); return r;
  }
}
