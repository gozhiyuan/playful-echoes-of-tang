// 一幅画 → 有景深的“匣子”：按深度图把画面往后推，镜头一动，远近就分开；从正面看与原画一模一样。
import * as THREE from 'three';
import { tex, untex, white } from './tex.js';
import { NOISE } from './glsl.js';
const VERT = `uniform sampler2D uD;uniform float uNear,uFar,uDist,uK,uBias;uniform vec3 uRef;varying vec2 vUv;varying vec3 vW;varying float vDep;
void main(){vUv=uv;float d=texture2D(uD,uv).r;vDep=d;vec3 b=(modelMatrix*vec4(position,1.)).xyz;float z=mix(uFar,uNear,pow(d,uBias))*uK;vec3 p=uRef+(b-uRef)*((uDist-z)/uDist);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FRAG = `uniform sampler2D uT,uM;uniform float uTime,uX0,uX1,uSat,uEx,uMist,uAlpha,uHasM,uFlow;uniform vec3 uTint,uMistC;uniform vec4 uWat;varying vec2 vUv;varying vec3 vW;varying float vDep;${NOISE}
void main(){float X=cameraPosition.x+(vW.x-cameraPosition.x)*cameraPosition.z/max(.01,cameraPosition.z-vW.z);if(X<uX0||X>uX1)discard;
vec2 u=vUv;float wm=uHasM>.5?texture2D(uM,vUv).r:smoothstep(uWat.x,uWat.x+.02,u.y)*(1.-smoothstep(uWat.y-.02,uWat.y,u.y))*uWat.z;
if(wm>.01){float n=vn(vec2(u.x*26.-uTime*uFlow*1.6,u.y*90.+uTime*.35)),m=vn(vec2(u.x*60.-uTime*uFlow*3.,u.y*190.-uTime*.5));u+=vec2(n-.5,(m-.5)*.35)*.0065*wm;}
vec3 c=texture2D(uT,u).rgb;if(wm>.01){/* 只晃水：晃到的颜色和原处差得多，说明碰着了桩子、柱子、石头，那里不动 */vec3 o=texture2D(uT,vUv).rgb;float e=0.;for(int i=0;i<4;i++){vec2 q=i==0?vec2(.006,0.):i==1?vec2(-.006,0.):i==2?vec2(0.,.007):vec2(0.,-.007);e=max(e,distance(texture2D(uT,vUv+q).rgb,o));}float still=smoothstep(.1,.22,max(distance(c,o),e*.8));c=mix(c,o,still);wm*=1.-still;float s=vn(vec2(vUv.x*70.-uTime*uFlow*2.4,vUv.y*260.+uTime*.9));c+=smoothstep(.8,.98,s)*wm*.16*vec3(1.,.96,.88);}
float mist=fbm(vec2(vUv.x*3.-uTime*.012,vUv.y*5.+uTime*.006))*uMist*smoothstep(.75,.15,vDep);c=mix(c,uMistC,clamp(mist,0.,.85));
gl_FragColor=vec4(grade(c,uTint,uSat,uEx),uAlpha);}`;
export class Panel {
  /** def: {id,x:[a,b],H,art:{era:path},depth?,near,far,bias,water:[v0,v1,k]|{era:..},wmask,mist,flow,ground} */
  constructor(w, def, era, layer) {
    this.w = w; this.def = def; this.era = era; const [a, b] = def.x; this.a = a; this.b = b; this.path = def.art[era] ?? def.art[w.eras[0]] ?? def.art; this.H = def.H || (b - a) / 1.75; const wat = def.water?.[era] || (Array.isArray(def.water) ? def.water : [0, 0, 0]);
    const W = b - a, H = this.H, g = new THREE.PlaneGeometry(W, H, 128, 72); g.translate((a + b) / 2, H / 2, 0);
    // 两侧和底下各多出一截镜像，镜头偏过去也不露底
    const ext = .12, L = new THREE.PlaneGeometry(W * ext, H, 14, 72), R = L.clone(); L.translate(a - W * ext / 2, H / 2, 0); R.translate(b + W * ext / 2, H / 2, 0); for (const [q, s] of [[L, -ext], [R, 1]]) { const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, s + uv.getX(i) * ext); }
    const u = this.u = { uT: { value: white() }, uD: { value: white() }, uM: { value: white() }, uHasM: { value: 0 }, uNear: { value: def.near ?? .6 }, uFar: { value: def.far ?? -7 }, uBias: { value: def.bias ?? 1 }, uDist: { value: w.D }, uK: { value: 0 }, uRef: { value: new THREE.Vector3((a + b) / 2, w.camY(H), w.D) }, uTime: w.uTime, uX0: { value: a }, uX1: { value: b }, uTint: w.tint(era), uSat: w.sat(era), uEx: w.ex(era), uMist: { value: def.mist ?? .15 }, uMistC: { value: new THREE.Color(def.mistC || '#efe6d6') }, uAlpha: { value: 1 }, uWat: { value: new THREE.Vector4(wat[0], wat[1], wat[2] ?? 1, 0) }, uFlow: { value: def.flow ?? .25 } };
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, depthWrite: false, depthTest: false, transparent: false });
    this.g = new THREE.Group(); const eb = .08, B = new THREE.PlaneGeometry(W * (1 + ext * 2), H * eb, 128, 6); B.translate((a + b) / 2, -H * eb / 2, 0); { const uv = B.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (1 + ext * 2) - ext, (uv.getY(i) - 1) * eb); }
    for (const q of [g, L, R, B]) { const m = new THREE.Mesh(q, this.mat); m.frustumCulled = false; m.renderOrder = -50; m.layers.set(layer); this.g.add(m); }
  }
  async load() { const p = 'art/' + this.path, [t, d, m] = await Promise.all([tex(p + '.webp', { mirror: true }), tex(p + '.d.webp', { mirror: true }), this.def.wmask ? tex(p + '.w.webp', { mirror: true }) : null]); if (t) this.u.uT.value = t; if (d) { this.u.uD.value = d; this.u.uK.value = 1; } if (m) { this.u.uM.value = m; this.u.uHasM.value = 1; } return this; }
  dispose() { const p = 'art/' + this.path; untex(p + '.webp'); untex(p + '.d.webp'); if (this.def.wmask) untex(p + '.w.webp'); this.g.traverse((o) => o.geometry?.dispose()); this.mat.dispose(); this.g.removeFromParent(); }
}
/** 绫子隔水：两幅画之间的装裱 */
export function mount(x, w, H, layer, time) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H * 1.6), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uS: { value: new THREE.Vector2(w, H * 1.6) } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec2 uS;varying vec2 vUv;${NOISE}
void main(){vec2 p=vUv*uS;vec2 q=p/.62;q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-.5;float r=length(f),k=smoothstep(.36,.33,r)*smoothstep(.27,.3,r)+smoothstep(.13,.1,r);float an=atan(f.y,f.x);k+=smoothstep(.26,.23,r)*smoothstep(.12,.15,r)*step(.35,sin(an*5.))*.7;vec3 c=mix(vec3(.70,.66,.55),vec3(.77,.735,.63),k*.8);c*=.95+.06*vn(p*vec2(140.,20.))+.04*vn(p*vec2(18.,150.));float e=min(vUv.x,1.-vUv.x)*uS.x;c*=mix(.72,1.,smoothstep(0.,.1,e));c=mix(vec3(.36,.29,.2),c,smoothstep(.028,.04,abs(e-.075)));gl_FragColor=vec4(c,1.);}` }));
  m.position.set(x, H / 2, 0); m.renderOrder = 90; m.layers.set(layer); return m;
}
