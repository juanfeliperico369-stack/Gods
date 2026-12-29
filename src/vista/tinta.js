// La tinta del juego: tres tonos planos, trama de puntos en la sombra, borde de luz y contorno grueso. El relieve, la rugosidad, las sombras y los reflejos entran ANTES de los escalones: por eso salen dibujados y no fotografiados.
import * as THREE from 'three';
export const G = { uTiempo: { value: 0 }, uAlto: { value: 720 }, uLuz: { value: new THREE.Vector3(.5, .85, .65).normalize() }, uTrama: { value: 1 }, uSombra: { value: new THREE.Color('#2a1a5a') }, uLinea: { value: new THREE.Color('#14102b') }, uGrosor: { value: 1 }, uEstilo: { value: 0 }, uNiebla: { value: new THREE.Color('#8a7ac0') }, uBorde: { value: new THREE.Color('#fff2d0') },
  ...Object.fromEntries(['uTela', 'uForja', 'uPbr', 'uRefl', 'uSom', 'uCieloA', 'uCieloB'].map(k => [k, { value: null }])), ...Object.fromEntries(Object.entries({ uDirecto: 0, uFino: 1, uClip: -1e3, uSomOn: 0, uSomF: 1, uSomR: 1 / 1024, uReflOn: 0, uReflF: 0, uCaus: 0, uNieD: 0, uNoche: 0, uMez: 0, uEstr: 0, uBriF: .55 }).map(([k, v]) => [k, { value: v }])),
  ...Object.fromEntries(['uCa', 'uCm', 'uCb', 'uFresco', 'uSolCol', 'uAmb', 'uGan', 'uSub'].map(k => [k, { value: new THREE.Color(1, 1, 1) }])), uAstro: { value: new THREE.Vector3(0, 1, 0) }, uGra: { value: new THREE.Vector4(1.04, 1.05, 1.04, 1) }, uPbrF: { value: new THREE.Vector2(1, .35) }, uSomM: { value: new THREE.Matrix4() }, uReflM: { value: new THREE.Matrix4() } };
// Revelado: etalonaje por lugar y hora, y curva ACES. La curva se aplica al brillo y conserva el tono, para que el rojo siga siendo el rojo de la tinta
const TONO = `uniform float uDirecto; uniform vec3 uSolCol,uAmb,uGan,uSub; uniform vec4 uGra;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 tono(vec3 c){ c=max(c*uGan*uGra.x+uSub*(1.-min(c,1.)),0.); float m=max(c.r,max(c.g,c.b))+1e-4; vec3 a=c/m*aces(vec3(m)).r; c=mix(a,aces(c),.35); float g=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(g),c,uGra.y),0.); return clamp(pow(c*1.12,vec3(uGra.z)),0.,1.); }
vec3 alumbra(vec3 c,float l){ return c*mix(uAmb,uSolCol,smoothstep(0.,.3,l)); }
vec4 salida(vec3 c){ return vec4(uDirecto>.5?tono(c):c,1.); }
`;
const TRAMA = TONO + `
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
// Todo lo que un material necesita del mundo: sombra suave, relieve PBR, cielo HDR, cáusticas y reflejo
export const CIELO = `uniform sampler2D uCieloA,uCieloB; uniform vec3 uCa,uCm,uCb,uAstro; uniform float uMez,uEstr,uNoche;
vec3 cieloDe(vec3 q,float fino,vec2 px){ float h=q.y,an=atan(q.x,q.z); vec4 m; vec2 u=vec2(an/6.28318+1.,(h+.25)/1.25); m=texture2D(uCieloB,u); if(uMez<1.) m=mix(texture2D(uCieloA,u),m,uMez);
 float nub=sin(an*5.+sin(h*14.)*1.6)*.03; float t=clamp((h+nub+.06)*1.55,0.,1.); if(fino>.5) t=floor(t*7.)/7.+trama(px*.7,fract(t*7.)*.62)/7.; vec3 c=t<.42?mix(uCb,uCm,t/.42):mix(uCm,uCa,(t-.42)/.58);
 float mu=dot(q,uAstro),dia=1.-uNoche; float mie=pow(max(mu,0.),6.)*.5+pow(max(mu,0.),60.)*.7; mie*=mix(1.,.45,uNoche); if(fino>.5) mie=floor(mie*6.+trama(px*.7,.5)*.7)/6.; c+=mix(uCb,vec3(1.),.35)*uSolCol*mie*(.38+.3*(1.-t));
 if(fino>.5){ vec2 s=vec2(an*26.,h*42.); float r=ruido(s); vec2 f=fract(s)-.5; c+=step(.965-.02*uNoche,r)*step(length(f),.10+.08*fract(r*91.))*max(uEstr,uNoche)*smoothstep(.1,.35,h)*1.5; }
 float D=smoothstep(.9978,.9981,mu); vec3 z=normalize(cross(uAstro,vec3(0.,1.,0.))); float luna=D*(1.-smoothstep(.9972,.9976,dot(q,normalize(uAstro+z*.05+vec3(0.,.02,0.))))); c=mix(c,mix(vec3(1.5,1.35,1.05),vec3(1.25,1.3,1.5),uNoche)*1.7,mix(D,luna,step(.5,uNoche)));
 float a=fino>.5?max(smoothstep(.34,.37,m.r),trama(px*.8,clamp(m.r*1.5,0.,.5))*step(.14,m.r)*.7):m.r; float l=fino>.5?floor(m.g*4.+trama(px*.8,.42)*.7)/4.:m.g; vec3 nc=mix(mix(uCm,uCa,.35),mix(uCb,vec3(1.),.4)*mix(uAmb,uSolCol,.6)*1.05,clamp(l*1.5+.08,0.,1.)); nc+=uSolCol*pow(max(mu,0.),9.)*.35*(1.-m.r*.5); c=mix(c,nc,a*.94);
 float w=fino>.5?.02:.15; c=mix(c,mix(uCm,uCb,.38)*mix(.72,.9,dia),1.-smoothstep(.5-w,.5+w,m.b)); c=mix(c,mix(uCa,uCm,.45)*.8,1.-smoothstep(.5-w,.5+w,m.a)); return c; }`;
export const CAB = `uniform vec3 uLuz,uSombra,uNiebla,uLinea,uBorde,uFresco; uniform float uAlto,uTrama,uEstilo,uTiempo,uClip,uFino,uSomOn,uSomF,uSomR,uReflOn,uReflF,uCaus; uniform vec2 uPbrF; uniform sampler2D uTela,uForja,uPbr,uRefl; uniform highp sampler2DShadow uSom; uniform mat4 uSomM,uReflM; ${TRAMA} ${CIELO}
float sombraSol(vec3 p,vec3 n){ if(uSomOn<.5) return 1.; vec3 s=(uSomM*vec4(p+n*.05+uLuz*.03,1.)).xyz; vec2 b=min(s.xy,1.-s.xy); if(min(b.x,b.y)<0.||s.z>1.) return 1.; s.z-=.0012; float r=uSomR*2.1,k=0.; k+=texture(uSom,s)*2.; for(int i=0;i<8;i++){ float a=float(i)*.7854+.3; k+=texture(uSom,vec3(s.xy+vec2(cos(a),sin(a))*r*(i%2==0?1.:.55),s.z)); } k/=10.; return mix(1.,k,uSomF*smoothstep(0.,.06,min(b.x,b.y))); }
vec3 relieve(sampler2D t,vec3 p,vec3 n,float f,out vec2 rc){ rc=vec2(.6,1.); if(uFino<.5) return n; vec3 w=pow(abs(n),vec3(6.)); w/=w.x+w.y+w.z; vec4 a=texture2D(t,p.zy),b=texture2D(t,p.xz),c=texture2D(t,p.xy); vec3 d=vec3(0.,a.y-.5,a.x-.5)*w.x+vec3(b.x-.5,0.,b.y-.5)*w.y+vec3(c.xy-.5,0.)*w.z; rc=a.zw*w.x+b.zw*w.y+c.zw*w.z; return normalize(n-d*f*2.); }
float rs2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(ruido(i),ruido(i+vec2(1,0)),f.x),mix(ruido(i+vec2(0,1)),ruido(i+vec2(1,1)),f.x),f.y); }
float caustica(vec2 p){ float t=uTiempo*.35; vec2 w=vec2(rs2(p*.9+t),rs2(p*.9-t+5.))*1.3; float a=1.-abs(rs2(p*1.5+w+t)*2.-1.),b=1.-abs(rs2(p*1.9-w-t*1.2+9.)*2.-1.); return smoothstep(.8,.97,min(a,b)*.55+max(a,b)*.45); }
vec3 reflejo(vec3 c,vec3 p,vec3 n,vec3 v,float rug,float f,vec2 px){ if(uReflOn<.5||f<.02) return c; vec4 q=uReflM*vec4(p,1.); vec2 u=q.xy/q.w+n.xz*.05; float r=.002+rug*.012; vec3 m=(texture2D(uRefl,u).rgb*2.+texture2D(uRefl,u+vec2(0.,r)).rgb+texture2D(uRefl,u-vec2(0.,r)).rgb+texture2D(uRefl,u+vec2(r,0.)).rgb+texture2D(uRefl,u-vec2(r,0.)).rgb)/6.; float k=f*(1.-rug*.75)*(.42+.58*pow(1.-max(v.y,0.),3.)); k=floor(k*6.+trama(px*.9,.5)*.8)/6.; return mix(c,m*mix(vec3(1.),c*1.3,.35),clamp(k,0.,.8)); }
vec3 bruma(vec3 v){ float m=pow(max(dot(-v,uLuz),0.),4.); vec3 c=uNiebla*uAmb+uSolCol*mix(uCb,vec3(1.),.3)*m*.28; float g=dot(c,vec3(.3,.59,.11)); return uEstilo>1.5&&uEstilo<2.5?vec3(1.,.97,.92)*(.35+g*.9):uEstilo>3.5?(g<.28?vec3(.93,.22,.3):vec3(1.,.82,.22)):c; }`;
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 suave; attribute float brillo,mater; varying vec3 vN,vC,vP,vO,vM,vE1,vE2; varying float vB,vZ;
uniform float uEco; uniform float uTiempo;
void main(){ vC=color; vB=brillo; vO=position; vM=normal; vZ=mater;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
mat3 giro=mat3(modelMatrix);
#ifdef USE_SKINNING
giro=giro*mat3(skinMatrix);
#endif
vE1=giro[0]; vE2=giro[1];
vN=normalize((modelMatrix*vec4(objectNormal,0.)).xyz); vec4 w=modelMatrix*vec4(transformed,1.); if(uEco>0.) w.xyz+=vN*sin(uTiempo*9.+position.y*12.)*uEco; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
// vZ: 0 tela · 1 piel · 2 metal. El relieve se calcula en la pose de reposo (vO, vM) para que viaje pegado al cuerpo
const FRAG = `
uniform vec3 uBrillo,uDestello; uniform float uFlash,uVerdad,uHielo,uAlfa; varying vec3 vN,vC,vP,vO,vM,vE1,vE2; varying float vB,vZ;
${CAB}
void main(){ if(vP.y<uClip) discard; vec2 px=gl_FragCoord.xy*(150./uAlto); if(uAlfa<1.&&trama(gl_FragCoord.xy*(220./uAlto),.75)>uAlfa*1.2) discard;
 vec3 n0=normalize(vN),v=normalize(cameraPosition-vP),b=vC; float piel=step(.5,vZ)*step(vZ,1.5),metal=step(1.5,vZ),dist=distance(cameraPosition,vP),cer=1.-smoothstep(5.,11.,dist);
 vec3 m0=normalize(vM); vec2 rt,rf; vec3 mt=relieve(uTela,vO*2.6,m0,.55,rt),mf=relieve(uForja,vO*mix(2.4,3.2,metal),m0,mix(.16,.5,metal),rf); vec3 dn=(mix(mt,mf,max(piel,metal))-m0)*cer*(1.-clamp(vB,0.,1.)); vec2 rc=mix(rt,rf,max(piel,metal)); float rug=mix(mix(rc.x,.62,piel),rc.x*.6,metal);
 vec3 e1=normalize(vE1),e2=normalize(vE2); dn=mat3(e1,e2,cross(e1,e2))*dn; // del cuerpo en reposo al mundo
 vec3 n=normalize(n0+dn*.9); float s=sombraSol(vP,n0); float l0=dot(n0,uLuz),luz=dot(n,uLuz); luz=mix(min(luz,mix(-.12,luz,s)),luz,.3); float r=1.-max(dot(n0,v),0.);
 b=mix(b,b*b*.9,(1.-rc.y)*(1.-piel)*.7*cer*(1.-clamp(vB,0.,1.)));
 if(uVerdad>0.){ float f=sin(vO.y*22.+sin(vO.x*17.+uTiempo*2.)*2.2+uTiempo*3.); float ve=smoothstep(.86,.95,f); b=mix(b, mix(vec3(.09,.06,.17),b*.55,.35), uVerdad); vec3 c=alumbra(entinta(b,luz,uAlto,uSombra,uEstilo,uTrama),luz); c=mix(c,uBrillo*1.7,ve*uVerdad); c=mix(c,vC*1.8,clamp(vB,0.,1.)); float q=pow(r,2.2); c+=uBrillo*step(.42,q)*uVerdad*1.2; c=mix(c,uDestello*1.3,uFlash); gl_FragColor=salida(c);
 #include <colorspace_fragment>
 return; }
 vec3 c=entinta(b,luz,uAlto,uSombra,uEstilo,uTrama); bool color=uEstilo<1.5||uEstilo>2.5&&uEstilo<3.5;
 if(color){ // dispersión subsuperficial: la piel se enrojece donde la luz se acaba y deja pasar el sol a contraluz
  float te=smoothstep(-.3,.0,luz)*(1.-smoothstep(.02,.26,luz))*piel; c=mix(c,b*vec3(1.22,.62,.5)+vec3(.05,0.,0.),clamp(floor(te*3.+trama(px,.45)*.8)/3.,0.,1.)*.5);
  float tr=pow(max(dot(-v,uLuz),0.),3.)*r*piel*s; c+=vC*vec3(1.1,.32,.18)*floor(tr*4.+trama(px,.4)*.7)/4.*.8;
  vec3 h=normalize(uLuz+v); float e=pow(max(dot(n,h),0.),mix(80.,7.,rug)); float br=step(mix(.42,.8,rug),e)*(1.-rug)*step(.5,s); c+=uSolCol*br*mix(.16,.95,metal)*(1.-clamp(vB,0.,1.));
  if(metal>.5){ vec3 k=cieloDe(reflect(-v,n),0.,px); float g=dot(k,vec3(.3,.59,.11)); g=floor(g*4.+trama(px,.45)*.6)/4.; c=mix(c,mix(k,vC*(g*1.5+.12),.72),.5*(1.-rug)*(1.-clamp(vB,0.,1.))); }
 }
 c=alumbra(c,luz);
 c=mix(c,mix(b,uBorde,.65)*max(uSolCol,vec3(.8)),step(.66,r)*step(.1,dot(n0,normalize(vec3(-uLuz.x,.5,-uLuz.z))))*.85);
 c=mix(c,uFresco*1.1,step(.7,r+trama(px,.4)*.04)*step(l0,.08)*step(-.35,n0.y)*.6);
 c=mix(c,vC*(1.35+.9*vB),clamp(vB,0.,1.)*(.86+.14*sin(uTiempo*6.+vP.y*9.))); c=mix(c,vec3(.72,.92,1.)*1.15,uHielo*.62); c=mix(c,uDestello*1.3,uFlash); gl_FragColor=salida(c);
 #include <colorspace_fragment>
}`;
export function material() {
  return new THREE.ShaderMaterial({ vertexColors: true, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...G, uBrillo: { value: new THREE.Color('#fff') }, uDestello: { value: new THREE.Color('#fff') }, uFlash: { value: 0 }, uVerdad: { value: 0 }, uHielo: { value: 0 }, uEco: { value: 0 }, uAlfa: { value: 1 } } });
}
export function materialLinea() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...G, uPropio: { value: 1 }, uCol: { value: new THREE.Color('#000') }, uMz: { value: 0 }, uAlfa: { value: 1 } },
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
    fragmentShader: `uniform vec3 uLinea,uCol; uniform float uAlfa,uMz; ${TONO} void main(){ if(uAlfa<.5) discard; gl_FragColor=salida(mix(uLinea,uCol,uMz)*.8);
 #include <colorspace_fragment>
}` });
}
// Escenario: misma tinta, sin huesos, con niebla de color por distancia
export function materialMundo(o = {}) {
  return new THREE.ShaderMaterial({ vertexColors: true, side: o.doble ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...G, uNie: { value: new THREE.Vector2(o.n0 ?? 16, o.n1 ?? 46) } },
    vertexShader: `attribute float brillo; varying vec3 vN,vC,vP; varying float vB; void main(){ vC=color; vB=brillo; vec4 w=modelMatrix*vec4(position,1.); vN=normalize((modelMatrix*vec4(normal,0.)).xyz); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec2 uNie; varying vec3 vN,vC,vP; varying float vB; ${CAB}
void main(){ if(vP.y<uClip) discard; vec2 px=gl_FragCoord.xy*(150./uAlto); vec3 n0=normalize(vN); if(!gl_FrontFacing) n0=-n0; vec3 v=normalize(cameraPosition-vP); float d=distance(cameraPosition,vP),em=clamp(vB,0.,1.); vec2 rc; vec3 n=relieve(uPbr,vP*uPbrF.y,n0,uPbrF.x*(1.-em)*(1.-smoothstep(14.,40.,d)*.7),rc); bool color=uEstilo<1.5||uEstilo>2.5&&uEstilo<3.5;
 float s=sombraSol(vP,n0),l=dot(n,uLuz); l=mix(-.12,l,s); vec3 b=mix(vC,mix(vC*vC,uSombra,.35),smoothstep(.12,.6,1.-rc.y)*.62*(1.-em)); vec3 c=entinta(b,l,uAlto,uSombra,uEstilo,uTrama*.8); c=alumbra(c,l);
 if(color&&uFino>.5){ vec3 h=normalize(uLuz+v); float e=pow(max(dot(n,h),0.),mix(110.,8.,rc.x)); c+=uSolCol*step(mix(.4,.85,rc.x),e)*(1.-rc.x)*.42*step(.5,s)*(1.-em);
  if(uCaus>.02) c+=mix(uCb,vec3(1.),.5)*uSolCol*caustica(vP.xz*.85+vP.y*.7)*uCaus*(.35+.65*s)*step(-.2,n0.y)*.5;
  float piso=step(.9,n0.y)*step(abs(vP.y),.06); if(piso>.5) c=reflejo(c,vP,n,v,rc.x,uReflF*(1.-em),px); }
 c=mix(c,vC*(1.3+1.1*em),em*(.85+.15*sin(uTiempo*3.+vP.x))); float f=smoothstep(uNie.x,uNie.y,d)*(1.-.35*smoothstep(4.,26.,vP.y)); c=mix(c,bruma(v),floor(f*6.+trama(px,.4)*.6)/6.); gl_FragColor=salida(c);
 #include <colorspace_fragment>
}` });
}
export { TRAMA };
