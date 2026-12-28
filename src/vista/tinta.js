// La tinta del juego: tres tonos planos, trama de puntos en la sombra, borde de luz y contorno grueso. Nada de texturas.
import * as THREE from 'three';
export const G = { uTiempo: { value: 0 }, uAlto: { value: 720 }, uLuz: { value: new THREE.Vector3(.5, .85, .65).normalize() }, uTrama: { value: 1 }, uSombra: { value: new THREE.Color('#2a1a5a') }, uLinea: { value: new THREE.Color('#14102b') }, uGrosor: { value: 1 }, uEstilo: { value: 0 }, uNiebla: { value: new THREE.Color('#8a7ac0') }, uBorde: { value: new THREE.Color('#fff2d0') } };
const TRAMA = `
float trama(vec2 p, float t){ float s=sin(.72),c=cos(.72); p=mat2(c,-s,s,c)*p; vec2 q=fract(p)-.5; return step(length(q), t); }
float lineas(vec2 p, float t){ return step(abs(fract(p.x*.7+p.y*.7)-.5), t*.62); }
float ruido(vec2 p){ return fract(sin(dot(floor(p),vec2(127.1,311.7)))*43758.5); }
vec3 entinta(vec3 base, float luz, float alto, vec3 sombra, float estilo, float trm){
  vec2 px = gl_FragCoord.xy * (150./alto);
  vec3 osc = mix(base*base*1.05, sombra, .42);
  float medio = smoothstep(.02,.05,luz), alta = smoothstep(.72,.75,luz);
  float t = clamp(.62-luz*1.7,0.,.62)*trm;
  vec3 c = mix(osc, base, medio);
  float pt = estilo>1.5&&estilo<2.5 ? lineas(px*1.2,t) : trama(px,t*.8);
  c = mix(c, osc, pt*step(.05,luz)*.75);
  c = mix(c, min(vec3(1.),base*1.16+.06), alta*.7);
  if(estilo>.5&&estilo<1.5){ float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.45); c=floor(c*6.+.5)/6.; }
  if(estilo>1.5&&estilo<2.5){ float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(.10,.07,.16),vec3(.93,.9,.84),smoothstep(.12,.6,g)); }
  if(estilo>2.5&&estilo<3.5){ float g=dot(c,vec3(.3,.59,.11)); c=mix(c,mix(vec3(.16,.2,.42),vec3(.98,.86,.72),g),.5); }
  if(estilo>3.5){ float g=dot(c,vec3(.3,.59,.11)); c=g<.33?vec3(.09,.06,.2):g<.58?vec3(.93,.22,.3):vec3(1.,.82,.22); }
  return c; }`;
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 suave; attribute float brillo; varying vec3 vN; varying vec3 vC; varying float vB; varying vec3 vP; varying vec3 vO;
uniform float uEco; uniform float uTiempo;
void main(){ vC=color; vB=brillo; vO=position;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vN=normalize((modelMatrix*vec4(objectNormal,0.)).xyz); vec4 w=modelMatrix*vec4(transformed,1.); if(uEco>0.) w.xyz+=vN*sin(uTiempo*9.+position.y*12.)*uEco; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `
uniform vec3 uLuz,uSombra,uBrillo,uDestello,uBorde; uniform float uAlto,uTrama,uFlash,uVerdad,uTiempo,uEstilo,uHielo,uAlfa; varying vec3 vN; varying vec3 vC; varying float vB; varying vec3 vP; varying vec3 vO;
${TRAMA}
void main(){ if(uAlfa<1.&&trama(gl_FragCoord.xy*(220./uAlto),.75)>uAlfa*1.2) discard;
 vec3 n=normalize(vN), v=normalize(cameraPosition-vP); float luz=dot(n,uLuz); vec3 b=vC;
 if(uVerdad>0.){ float f=sin(vO.y*22.+sin(vO.x*17.+uTiempo*2.)*2.2+uTiempo*3.); float ve=smoothstep(.86,.95,f); b=mix(b, mix(vec3(.09,.06,.17),b*.55,.35), uVerdad); vec3 c=entinta(b,luz,uAlto,uSombra,uEstilo,uTrama); c=mix(c,uBrillo,ve*uVerdad); c=mix(c,vC*1.2,clamp(vB,0.,1.)); float r=pow(1.-max(dot(n,v),0.),2.2); c+=uBrillo*step(.42,r)*uVerdad*.8; c=mix(c,uDestello,uFlash); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 return; }
 vec3 c=entinta(b,luz,uAlto,uSombra,uEstilo,uTrama); float r=1.-max(dot(n,v),0.); c=mix(c,mix(b,uBorde,.65),step(.66,r)*step(.1,dot(n,normalize(vec3(-uLuz.x,.5,-uLuz.z))))*.85);
 c=mix(c,min(vC*1.3,vec3(1.)),clamp(vB,0.,1.)*(.86+.14*sin(uTiempo*6.+vP.y*9.))); c=mix(c,vec3(.72,.92,1.),uHielo*.62); c=mix(c,uDestello,uFlash); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function material() {
  return new THREE.ShaderMaterial({ vertexColors: true, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, uBrillo: { value: new THREE.Color('#fff') }, uDestello: { value: new THREE.Color('#fff') }, uFlash: { value: 0 }, uVerdad: { value: 0 }, uHielo: { value: 0 }, uEco: { value: 0 }, uAlfa: { value: 1 } } });
}
export function materialLinea() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...G, uPropio: { value: 1 }, uCol: { value: new THREE.Color('#000') }, uMez: { value: 0 }, uAlfa: { value: 1 } },
    vertexShader: `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 suave; uniform float uAlto,uGrosor,uPropio;
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#ifdef USE_SKINNING
 vec3 s=(bindMatrixInverse*(skinWeight.x*(boneMatX*bindMatrix*vec4(suave,0.))+skinWeight.y*(boneMatY*bindMatrix*vec4(suave,0.)))).xyz;
#else
 vec3 s=suave;
#endif
 vec4 p=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize((modelViewMatrix*vec4(s,0.)).xyz); float d=max(-p.z,.6); p.xyz+=n*(.0026*pow(d,.8)+.0052)*uGrosor*uPropio; p.z-=.004; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 uLinea,uCol; uniform float uMez,uAlfa; void main(){ if(uAlfa<.5) discard; gl_FragColor=vec4(mix(uLinea,uCol,uMez),1.);
 #include <colorspace_fragment>
}` });
}
// Escenario: misma tinta, sin huesos, con niebla de color por distancia
export function materialMundo(o = {}) {
  return new THREE.ShaderMaterial({ vertexColors: true, side: o.doble ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...G, uNie: { value: new THREE.Vector2(o.n0 ?? 16, o.n1 ?? 46) } },
    vertexShader: `attribute float brillo; varying vec3 vN,vC,vP; varying float vB; void main(){ vC=color; vB=brillo; vec4 w=modelMatrix*vec4(position,1.); vN=normalize((modelMatrix*vec4(normal,0.)).xyz); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uLuz,uSombra,uNiebla; uniform float uAlto,uTrama,uEstilo,uTiempo; uniform vec2 uNie; varying vec3 vN,vC,vP; varying float vB; ${TRAMA}
void main(){ vec3 n=normalize(vN); float l=dot(n,uLuz); vec3 c=entinta(vC,l,uAlto,uSombra,uEstilo,uTrama*.8); c=mix(c,vC*1.25,clamp(vB,0.,1.)*(.85+.15*sin(uTiempo*3.+vP.x))); float d=distance(cameraPosition,vP); float f=smoothstep(uNie.x,uNie.y,d); c=mix(c,uNiebla,floor(f*6.+trama(gl_FragCoord.xy*(150./uAlto),.4)*.6)/6.); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}` });
}
export { TRAMA };
