// 轮台场景里会动的东西：白草、红旗、雪上的印子、吹雪、冰壑、开花的榆树、珠帘。每样一个函数，互不相干，换掉哪个都行。
import * as THREE from 'three';
import { G, rawMat } from '../../../../engine/paint.js';
import { atlas, CELL } from '../../../../engine/nature.js';
const D2R = Math.PI / 180, C = (h) => new THREE.Color(h), LIT = '(uSunCol*.72+uShade*.36)';
const inst = (base, attrs, n) => { const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); for (const [k, [a, s]] of Object.entries(attrs)) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, s)); g.instanceCount = n; return g; };
const addTo = (w, g, m, o = 0) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = o; q.castShadow = q.receiveShadow = false; w.add(q); return q; };

/** 白草。uFront：风头走到哪儿了（沿风向的米数），走过的地方草就折了；uSnow：雪压 */
export function makeGrass({ w, h, R, segD, LAY }) {
  const pos = [], nor = [], uv = [], ix = [], B = 12; // 一丛 12 根，每根两节：中间那个节就是折的地方
  for (let b = 0; b < B; b++) { const a = b * 2.4, r = .05 + .16 * Math.sqrt(b / B), l = .62 + .5 * ((b * 7) % 5) / 5, lean = .1 + .32 * ((b * 3) % 7) / 7, ca = Math.cos(a), sa = Math.sin(a), i0 = pos.length / 3; for (let j = 0; j <= 2; j++) { const t = j ? j === 1 ? .42 : 1 : 0, wd = .02 * (1 - t * .86), ox = ca * (r + lean * t * t), oz = sa * (r + lean * t * t); for (const s of [-1, 1]) { pos.push(ox - sa * wd * s, l * t, oz + ca * wd * s); nor.push(ca, .4, sa); uv.push(t, b / B); } if (j) { const q = i0 + j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } } }
  const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); base.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); base.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); base.setIndex(ix);
  const L = []; let g = 0; const put = (x, z, s) => { const y = h(x, z); L.push([x, y - .04, z, R(0, 6.28), s, Math.random()]); };
  const MAX = w.app?.mobile ? 2200 : 4300; while (L.length < MAX && g++ < 60000) { const x = R(39, 100), z = R(-46, 14), [rd] = segD(LAY.road, x, z), [gd] = segD(LAY.gully, x, z); if (rd < 2.6 || gd < 9.4 || h(x, z) > 9) continue; const near = x < 66 && z < -2 && z > -34 ? 1 : .22, clump = w.N.fbm(x * .11, z * .11, 2); if (Math.random() > near * (clump > .42 ? 1 : .3) + (rd < 4.2 ? .3 : 0)) continue; put(x, z, R(.75, 1.35)); }
  for (let i = 0; i < 160; i++) { const s = R(0, 1) < .5 ? -1 : 1; put(R(-33, 33), s * R(24.6, 26.8), R(.4, .75)); }
  const n = L.length, a = new Float32Array(n * 4), b = new Float32Array(n * 2); L.forEach((q, i) => { a.set(q.slice(0, 4), i * 4); b.set(q.slice(4), i * 2); });
  const u = { uSnow: { value: 0 }, uFront: { value: -999 }, uGale: { value: .25 }, uW: { value: new THREE.Vector2(...LAY.wind) }, uMe: { value: new THREE.Vector3(0, -99, 0) } };
  const m = addTo(w, inst(base, { aO: [a, 4], aS: [b, 2] }, n), rawMat({ side: THREE.DoubleSide, uniforms: u, vert: `attribute vec4 aO;attribute vec2 aS;uniform float uSnow,uFront,uGale;uniform vec2 uW;uniform vec3 uMe;varying float vT,vR,vB,vG;
    void main(){vUv=uv;vT=uv.x;vR=aS.y;float c=cos(aO.w),s=sin(aO.w);vec3 p=position*aS.x;p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);float along=dot(aO.xz,uW),side=dot(aO.xz,vec2(-uW.y,uW.x));
      float br=smoothstep(uFront+1.5,uFront-1.5,along)*step(aS.y+fract(uv.y*7.3)*.35,.93);float gust=.5+.5*sin(along*.22-uTime*3.4+sin(side*.13)*1.4);float edge=smoothstep(7.,0.,abs(along-uFront));vG=gust*uGale;vB=br;
      float y=p.y,k=.42*aS.x;float bend=(uGale*(.35+.75*gust)+edge*.9)*y*y*.62;p.xz+=uW*bend;p.y-=bend*.38*y;
      if(br>0.&&y>k){float o=y-k;p.y=mix(p.y,k*.92-o*.34+.02,br);p.xz+=uW*o*.86*br;}
      p.xz+=uW*sin(uTime*7.+aS.y*40.+y*5.)*.02*y*uGale;p.y*=1.-.42*uSnow*(.6+.4*aS.y);
      p*=smoothstep(1.6,4.8,distance(cameraPosition.xz,aO.xz));vec3 wp=aO.xyz+p;vec2 d=wp.xz-uMe.xz;float q=smoothstep(.85,.1,length(d))*step(abs(aO.y-uMe.y),2.);wp.xz+=normalize(d+1e-4)*q*.42*y;wp.y-=q*.35*y;
      vWP=wp;vec4 mv=viewMatrix*vec4(wp,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}`,
    frag: `uniform float uSnow,uGale;varying float vT,vR,vB,vG;void main(){float n=texture2D(uNoise,vWP.xz*.05).r;vec3 c=mix(vec3(.60,.50,.33),vec3(.93,.88,.72),smoothstep(.0,.85,vT+(vR-.5)*.3));c=mix(c,vec3(.80,.66,.42),smoothstep(.55,.8,n)*.5);c+=vG*.14*vT;c*=mix(1.,.9,vB);c=mix(c,vec3(.96,.975,1.),uSnow*smoothstep(.15,.6,vT+vR*.3)*.9);
      c*=${LIT}*(.72+.34*vT);c=mistMix(c,vWP,vD);c=unpainted(c,vWP,.8);gl_FragColor=vec4(c,.5);}` })); m.name = 'grass';
  return { u, m, all: n };   // 人在城里，城墙挡着，门洞里只望得见一小片：scene.js 里按机位少画
}

/** 红旗：冻住以前会飘，冻住以后一根筋地指着风去的方向。白茫里它比别的东西看得远一点 */
export function makeFlags({ w, N, h, S, snowable, LAY, S: bx }) {
  const list = [...LAY.flags.map(([x, z], i) => ({ x, z, H: 5.4, s: 1, i })), { x: 40.6, z: -4.4, H: 6.4, s: 1.1, i: 5 }, { x: 40.6, z: 4.6, H: 6.4, s: 1.1, i: 6 }, { x: 58, z: -3.4, H: 4.6, s: .8, i: 7 }], pole = [];
  for (const f of list) { f.y = h(f.x, f.z); pole.push(N.cyl(.045, .075, f.H, { color: '#5d4636', pos: [f.x, f.y + f.H / 2, f.z] }, 7), N.part(new THREE.ConeGeometry(.07, .34, 5), { color: '#b9bec6', pos: [f.x, f.y + f.H + .17, f.z] }), N.ball(.11, { color: '#a8321f', pos: [f.x, f.y + f.H - .04, f.z], scale: [1, .7, 1] }), N.cyl(.2, .34, .22, { color: '#a99a80', pos: [f.x, f.y + .08, f.z] }, 7)); w.circle(f.x, f.z, .16, 1); }
  w.add(snowable(N.mesh(pole), null, .3));
  const g0 = new THREE.PlaneGeometry(1, 1, 22, 9), n = list.length, a = new Float32Array(n * 4), b = new Float32Array(n * 2); list.forEach((f, i) => { a.set([f.x, f.y + f.H - .2, f.z, f.i * 1.7], i * 4); b.set([f.s, f.i], i * 2); }); g0.translate(.5, -.5, 0);
  const u = { uFr: { value: 0 }, uW: { value: new THREE.Vector2(...LAY.wind) }, uPierce: { value: 0 }, uSn: { value: 0 } };
  const m = addTo(w, inst(g0, { aO: [a, 4], aS: [b, 2] }, n), rawMat({ side: THREE.DoubleSide, uniforms: u, vert: `attribute vec4 aO;attribute vec2 aS;uniform float uFr;uniform vec2 uW;varying vec3 vN;varying float vF;
    float fl(float x,float y,float t){return (sin(x*5.2-t+aO.w)*.17+sin(x*9.-t*1.7+y*2.+aO.w)*.07)*x*(.35+x);}
    void main(){vUv=uv;float x=position.x,y=position.y;float live=1.-uFr;float t=mix(aO.w*3.,uTime*(5.5+sin(aO.w)),step(.001,live));vec2 D=normalize(uW+vec2(-uW.y,uW.x)*sin(uTime*.7+aO.w)*.35*live),Q=vec2(-D.y,D.x);
      float tail=x>.62?abs(fract((-y)*3.)-.5)*2.:0.;float cut=smoothstep(.62,1.,x);float len=2.25*aS.x,ht=1.25*aS.x;float X=x-cut*(.34)*tail;float amp=mix(.55,1.,live);float f=fl(X,y,t)*amp;float e=.02;float df=(fl(X+e,y,t)-fl(X-e,y,t))/(2.*e)*amp;
      float droop=X*X*mix(.1,.16+.08*sin(uTime*2.+aO.w),live);vec3 p=vec3(aO.x,aO.y,aO.z);p.xz+=D*(.05+X*len*(1.-.06*live*sin(uTime*3.)))+Q*f*len*.55;p.y+=y*ht*(1.-.18*X)-droop*len*.5;vF=df;vN=normalize(vec3(Q.x,.08,Q.y)-vec3(D.x,0.,D.y)*df*.6);
      vWP=p;vec4 mv=viewMatrix*vec4(p,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}`,
    frag: `uniform float uFr,uPierce,uSn;varying vec3 vN;varying float vF;void main(){float n=texture2D(uNoise,vUv*vec2(.6,.3)).b,n2=texture2D(uNoise,vUv*1.3).r;vec3 nn=normalize(vN)*(gl_FrontFacing?1.:-1.);float k=.5+.5*dot(nn,uSunDir);vec3 c=mix(vec3(.60,.10,.07),vec3(.86,.20,.12),smoothstep(.25,.8,k+(n-.5)*.4));c=mix(c,vec3(.94,.82,.55),step(vUv.x,.035));c=mix(c,c*.7,smoothstep(.6,.75,n)*.5);
      float ice=uFr*(smoothstep(.86,.99,vUv.y+(n2-.5)*.22)+smoothstep(.62,.8,n2+abs(vF)*.2)*.45+smoothstep(.035,.0,abs(fract(vUv.x*5.+n*1.5)-.5)-.0)*.35);c=mix(c,vec3(.93,.96,1.),clamp(ice,0.,.85));
      vec3 b=c;c*=${LIT};vec3 f=mistMix(c,vWP,vD*(1.-.5*uPierce));vec3 near=mix(b,uMist,.18+.45*smoothstep(8.,24.,vD));float seen=uPierce*smoothstep(27.,15.,vD);c=mix(f,near,seen*.85);c=unpainted(c,vWP,.8);gl_FragColor=vec4(c,.5);}` })); m.name = 'flags';
  w.onUpdate(() => { u.uFr.value = bx.freeze; u.uPierce.value = bx.white; });
  return { u, m, list };
}

/** 雪上的印子。kind：0 马蹄 1 靴 2 膝 3 手。life 秒内慢慢被雪填平；depth 0..1 印子深浅 */
export function makeDecals({ w, T }) {
  const CAP = 1500, g0 = new T.PlaneGeometry(1, 1), a = new Float32Array(CAP * 4), b = new Float32Array(CAP * 4), nn = new Float32Array(CAP * 3); g0.rotateX(-Math.PI / 2);
  const g = inst(g0, { aO: [a, 4], aS: [b, 4], aN: [nn, 3] }, 0), u = { uNow: { value: 0 }, uLife: { value: 1e9 }, uHold: { value: 0 } };
  const m = addTo(w, g, rawMat({ transparent: true, uniforms: u, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, vert: `attribute vec4 aO,aS;attribute vec3 aN;uniform float uNow,uLife;varying float vK,vAge;varying vec2 vL;
    void main(){vUv=uv;vK=aS.x;vAge=aS.z<0.?0.:clamp((uNow-aS.y)/(uLife*aS.w),0.,1.);float c=cos(aO.w),s=sin(aO.w);float sz=vK<.5?.34:vK<1.5?.42:vK<2.5?.62:.4;vec3 q=position*sz*(1.+.1*vAge);q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c);q.y=-(aN.x*q.x+aN.z*q.z)/max(aN.y,.3)+.028;vL=(uv-.5)*2.;vL.y=-vL.y;vWP=aO.xyz+q;vec4 mv=viewMatrix*vec4(vWP,1.);vD=length(mv.xyz);gl_Position=vAge>=1.?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
    frag: `varying float vK,vAge;varying vec2 vL;
    float ell(vec2 p,vec2 r){return length(p/r)-1.;}
    float shape(vec2 p){float n=(texture2D(uNoise,vWP.xz*.9).r-.5)*.22;
      if(vK<.5){float o=ell(p-vec2(0.,.02),vec2(.62,.7));float i=ell(p-vec2(0.,.3),vec2(.2,.52));return max(o,-i*.6)+n;}
      if(vK<1.5){float a=ell(p-vec2(0.,-.3),vec2(.3,.46));float b=ell(p-vec2(0.,.48),vec2(.25,.27));return min(a,b)+n;}
      if(vK<2.5)return ell(p,vec2(.56,.66))+n;
      float d=ell(p-vec2(0.,.22),vec2(.4,.36));for(int i=0;i<5;i++){float t=(float(i)-2.)*.34;vec2 q=p-vec2(sin(t)*.62,-cos(t)*.55+.18);d=min(d,ell(q,vec2(.12,.3)));}return d+n;}
    void main(){vec2 L=normalize(uSunDir.xz+1e-4);float fill=smoothstep(0.,1.,vAge);float d=shape(vL);float dep=smoothstep(.18,-.28-.4*fill,d)*(1.-fill);float e=shape(vL+vec2(.12,-.12))-shape(vL-vec2(.12,-.12));
      vec3 sh=mix(uShade*1.06,uMist,.12)*vec3(.80,.87,1.);float rim=smoothstep(.34,.08,d)*smoothstep(-.12,.1,d)*(1.-fill);vec3 c=mix(sh,sh*.82,smoothstep(0.,.5,e)*dep);c=mix(c,uSunCol*1.02,rim*.7);float al=max(dep*.92,rim*.45*(1.-fill));
      al*=smoothstep(uFog.y*1.05,uFog.x*.8,vD);c=mistMix(c,vWP,vD);if(al<.012)discard;gl_FragColor=vec4(c,al*paintAt(vWP));}` }), 3); m.name = 'prints';
  let i = 0, cnt = 0; const api = {
    u, m, list: [], add(x, z, yaw, kind = 0, { hold = 0, life = 1 } = {}) { const y = w.heightAt(x, z), e = .3, dx = (w.heightAt(x + e, z) - w.heightAt(x - e, z)) / (2 * e), dz = (w.heightAt(x, z + e) - w.heightAt(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz), k = i++ % CAP; a.set([x, y, z, yaw], k * 4); b.set([kind, u.uNow.value, hold ? -1 : 1, life * (.8 + .4 * Math.random())], k * 4); nn.set([-dx / l, 1 / l, -dz / l], k * 3); cnt = Math.min(CAP, cnt + 1); g.instanceCount = cnt; for (const q of ['aO', 'aS', 'aN']) g.attributes[q].needsUpdate = true; return k; },
    /** 印子还剩几成 */ left(k) { const q = b[k * 4 + 2] < 0 ? 0 : (u.uNow.value - b[k * 4 + 1]) / (u.uLife.value * b[k * 4 + 3]); return Math.min(1, Math.max(0, 1 - q)); },
    clear() { i = cnt = 0; g.instanceCount = 0; }, /** 停住的印子开始往下填。f(x,z,kind)→[隔几秒, 几秒填平]，不写就一起慢慢没 */ release(f) { for (let k = 0; k < cnt; k++) if (b[k * 4 + 2] < 0) { b[k * 4 + 2] = 1; b[k * 4 + 1] = u.uNow.value; if (f) { const [d, l] = f(a[k * 4], a[k * 4 + 2], b[k * 4]); b[k * 4 + 1] += d; b[k * 4 + 3] = l / u.uLife.value; } } g.attributes.aS.needsUpdate = true; },
  }; w.onUpdate((t) => { u.uNow.value = t; }); return api;
}

/** 吹雪：横飞的雪线 + 三层会走的雪幕。on 0..1 */
export function makeBlow({ w, T, S, LAY }) {
  const grp = new T.Group(), n = 1500, a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); const g0 = new T.PlaneGeometry(1, 1), u = { uK: { value: 0 }, uV: { value: new T.Vector3(LAY.wind[0] * 13, -1.5, LAY.wind[1] * 13) }, uC: { value: C('#ffffff') }, uCalm: { value: 0 } };
  const line = new T.Mesh(inst(g0, { aO: [a, 4] }, n), rawMat({ transparent: true, side: T.DoubleSide, uniforms: u, vert: `attribute vec4 aO;uniform vec3 uV;uniform float uK,uCalm;varying float vA;void main(){vUv=uv;vec3 bx=vec3(26.,11.,26.);float sp=.7+.6*aO.w;vec3 v=uV*mix(1.,.45,uCalm)*sp;vec3 p=aO.xyz*bx+uV*uTime*sp*.8+vec3(sin(uTime*1.3+aO.w*30.),sin(uTime*1.9+aO.x*20.)*.6,cos(uTime*1.1+aO.z*30.))*.5;vec3 c=cameraPosition-bx*vec3(.5,.45,.5);p=c+mod(p-c,bx);
      vec4 q=viewMatrix*vec4(p,1.);vec2 d=(viewMatrix*vec4(v,0.)).xy;float l=length(d);d/=max(l,.01);float ln=.05+.022*l*(.6+aO.w*.8);vec2 o=d*position.x*ln+vec2(-d.y,d.x)*position.y*(.016+.026*aO.y);q.xy+=o;vWP=p;vD=length(q.xyz);vA=step(aO.w*.98,uK)*smoothstep(.5,2.2,vD)*smoothstep(14.,8.,vD);gl_Position=projectionMatrix*q;}`, frag: `varying float vA;uniform vec3 uC;void main(){vec2 p=vUv-.5;float a=smoothstep(.5,.1,abs(p.y))*smoothstep(.5,.2,abs(p.x));gl_FragColor=vec4(mix(uC,uSunCol,.4),a*vA*.82);}` })); line.frustumCulled = false; line.renderOrder = 21; grp.add(line);
  for (const [r, k, s] of [[13, .62, .7], [7.5, .5, 1.05], [3.6, .3, 1.7]]) { const g = new T.CylinderGeometry(r, r, r * 1.7, 40, 6, true), m = new T.Mesh(g, rawMat({ transparent: true, side: T.BackSide, uniforms: { ...u, uA: { value: k }, uS: { value: s } }, vert: 'void main(){vUv=uv;vec3 p=position+cameraPosition;vWP=p;vec4 q=viewMatrix*vec4(p,1.);vD=length(q.xyz);gl_Position=projectionMatrix*q;}', frag: `uniform float uK,uA,uS,uCalm;uniform vec3 uV;void main(){vec2 W=normalize(uV.xz);float x=dot(vWP.xz,W),z=dot(vWP.xz,vec2(-W.y,W.x)),t=uTime*uS*mix(1.,.55,uCalm);float a=texture2D(uNoise,vec2(x*.021-t*.17,vWP.y*.075+z*.03+.02*sin(t*2.+x*.3))).r,b=texture2D(uNoise,vec2(x*.05-t*.36,vWP.y*.19+z*.06)).r,c=texture2D(uNoise,vec2(x*.012-t*.1,z*.02+vWP.y*.03)).r;
      float f=smoothstep(.42,.86,a*.55+b*.3+c*.35-.05);float y=abs(vUv.y-.5)*2.;f*=smoothstep(1.,.55,y);float low=smoothstep(.62,.12,vUv.y);f=f*(.55+.65*low);vec3 col=mix(uMist,vec3(1.),.45+.5*a);col=mix(col,uShade*1.12,smoothstep(.5,.25,b)*.34*(1.-low));gl_FragColor=vec4(col,clamp(f*uA*uK*uK*mix(1.,.55,uCalm),0.,.9));}` })); m.frustumCulled = false; m.renderOrder = 19; grp.add(m); }
  w.add(grp); const o = { m: grp, on: 0, u }; grp.visible = false; w.onUpdate((t, dt) => { const k = Math.max(S.white, S.gale || 0); o.on += (k - o.on) * Math.min(1, dt * 2); u.uK.value = o.on; u.uCalm.value += ((S.white > .5 ? S.calm : 0) - u.uCalm.value) * Math.min(1, dt * 1.5); }); return o;
}

/** 冰壑：挂冰、冰面上纵横的裂纹（“阑干”） */
export function makeIce({ w, N, T, h, r, R, segD, LAY }) {
  const { cyl, merge, mix } = { ...N, mix: N.mixc }, bunch = (sd) => { const o = [], q = N.mulberry(sd); for (let i = 0; i < 7; i++) { const l = 1.6 + q() * 4.6, x = (i - 3) * .42 + q() * .2, z = q() * .35; const rr = .17 + q() * .16, ic = (a, b) => mix(mix('#5e9cc4', '#a9d6ea', Math.max(0, Math.min(1, (b + l) / l + .1))), '#f4fbff', Math.max(0, (b + .6) / .8)), g = [cyl(rr, .015, l, { color: ic, pos: [x, -l / 2, z] }, 6), cyl(.03, rr, .7, { color: ic, pos: [x, .35, z - .1] }, 6)]; o.push(...g); } return merge(o); };
  const P = [[], [], []], L = LAY.gully; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l; for (let s = 0; s < l; s += R(1, 2.1)) for (const sd of [-1, 1]) { const d = R(5.9, 7.1), x = ax + dx * s - dz * d * sd, z = az + dz * s + dx * d * sd; if (segD(L, x, z)[0] < 5.2 || x > 118) continue; const y = Math.min(-.3, h(x, z) + R(2.4, 5.2)); P[r() * 3 | 0].push([x, y, z, Math.atan2(dz * sd, -dx * sd), R(.8, 1.7)]); } }
  [3, 8, 13].forEach((s, i) => { const m = N.scatter(bunch(s), N.solidMat({ strata: 0, wash: .5, line: .8, emissive: .16 }), P[i]); m.castShadow = false; w.add(m); });
  const g = new T.PlaneGeometry(110, 78, 1, 1).rotateX(-Math.PI / 2).translate(92, -13.2, 48); addTo(w, g, rawMat({ vert: 'void main(){vUv=uv;vWP=position;vec4 q=viewMatrix*vec4(position,1.);vD=length(q.xyz);gl_Position=projectionMatrix*q;}', frag: `void main(){vec2 p=vWP.xz;float n=texture2D(uNoise,p*.013).r,m=texture2D(uNoise,p*.05+.4).r;vec2 q=p+vec2(n,m)*9.;vec3 c=mix(vec3(.24,.42,.55),vec3(.56,.76,.86),smoothstep(.3,.7,n*.6+m*.4));float k=0.;for(int i=0;i<4;i++){float a=float(i)*.83+.35;vec2 d=vec2(cos(a),sin(a));float s=dot(q,d)*(.13+.03*float(i));float wv=(texture2D(uNoise,q*.03+float(i)*.21).r-.5)*1.6;k=max(k,smoothstep(.035,.0,abs(fract(s+wv)-.5))*(.5+.5*m));}c=mix(c,vec3(.93,.98,1.),k*.85);c=mix(c,vec3(.95,.97,1.),smoothstep(.56,.72,m)*.75);c*=${LIT};c=mistMix(c,vWP,vD);c=unpainted(c,vWP,.8);gl_FragColor=vec4(c,.5);}` }));
}

/** 白榆。平时几片黄叶；下雪挂白；bloom 推到 1，挂着的雪一朵一朵变成梨花 */
export function makeElms({ w, N, T, h, r, R, S, snowable, segD, LAY }) {
  const kinds = [1, 2, 3].map((sd) => { const q = N.mulberry(sd * 91), Q = (a, b) => a + q() * (b - a), o = [], fo = [], tips = []; const go = (p, d, l, rad, lv) => { const m = [p[0] + d[0] * l * .5 + Q(-.12, .12) * l, p[1] + d[1] * l * .5, p[2] + d[2] * l * .5 + Q(-.12, .12) * l], e = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; if (lv < 1) o.push(N.tube([p, m, e], [rad, rad * .62], { color: '#5c4d42', jitter: .4 }, 6)); else { const dv = new T.Vector3(e[0] - p[0], e[1] - p[1], e[2] - p[2]), g = new T.CylinderGeometry(rad * .55, rad, l, lv > 1 ? 3 : 5, 1, true).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dv.normalize())); o.push(N.part(g, { color: lv > 1 ? '#6a5a4c' : '#5c4d42', pos: [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2] })); } if (lv < 3) fo.push(o.at(-1)); if (lv >= 2) { const c = lv === 2 ? 3 : 4; for (let i = 0; i < c; i++) { const t = Q(.25, 1.02); tips.push([p[0] + (e[0] - p[0]) * t + Q(-.18, .18), p[1] + (e[1] - p[1]) * t + Q(-.05, .22), p[2] + (e[2] - p[2]) * t + Q(-.18, .18)]); } } if (lv === 3) return; const c = lv === 0 ? 5 : 4; for (let i = 0; i < c; i++) { const a = i / c * 6.28 + Q(-.5, .5), up = lv === 0 ? Q(.45, 1) : Q(-.05, .7), s = Math.sqrt(1 - Math.min(.95, up * up * .7)); const v = [Math.cos(a) * s + d[0] * .5, up + d[1] * .28, Math.sin(a) * s + d[2] * .5], k = Math.hypot(...v), b = lv === 0 ? Q(.72, 1) : Q(.45, 1); go([p[0] + d[0] * l * b, p[1] + d[1] * l * b, p[2] + d[2] * l * b], v.map((x) => x / k), l * Q(.5, .72), rad * .52, lv + 1); } };
    go([0, -.3, 0], [Q(-.12, .12), 1, Q(-.12, .12)], 2.9, .23, 0); return { g: N.merge(o), far: N.merge(fo), tips }; });
  const T0 = [[13.4, 16.6, 1.12, 0], [16.6, 21, 1, 1], [21.8, 19.8, 1.2, 2], [25.2, 14.6, 1.05, 0], [22, 9.4, .95, 1], [8.6, 21.2, 1.05, 2], [29.8, 9.6, .9, 1], [28.6, -3.6, 1, 2], [6.4, 15.6, .9, 1], [-12.5, 24.4, .9, 0], [-31, -14, 1, 1], [-14.4, -20.2, 1.1, 2]], fort = T0.length;
  const out0 = [[44.6, -10.8], [47.4, -17], [67, -20], [68, -14.5], [46.6, 7.6], [52.6, 10.4], [71.6, 7], [77.4, 4.4]]; out0.forEach(([x, z], i) => T0.push([x, z, R(.85, 1.15), i % 3]));   // 城外零星几棵，别挡着路
  let gd = 0; while (T0.length < 118 && gd++ < 4000) { const x = R(-58, 62), z = R(-68, -35); if (h(x, z) > 6 || T0.some((t) => Math.hypot(t[0] - x, t[1] - z) < 3.4)) continue; T0.push([x, z, R(.75, 1.15), r() * 3 | 0]); }
  const pl = [[], [], [], [], [], []], cards = []; T0.forEach(([x, z, s, k], i) => { const y = h(x, z), ro = r() * 6.28, far = i >= fort + out0.length; pl[far ? k + 3 : k].push([x, y, z, ro, s]); if (i < fort + out0.length) w.circle(x, z, .3 * s, 2.5); const ca = Math.cos(ro), sa = Math.sin(ro); kinds[k].tips.forEach((t, j) => { if (far && j % 3) return; cards.push([x + (t[0] * ca + t[2] * sa) * s, y + t[1] * s, z + (-t[0] * sa + t[2] * ca) * s, (far ? 1.3 : .6) * s * R(.7, 1.25), r(), r() * 6.28, x, z]); }); });
  const wood = kinds.map((q, i) => { const b = snowable(N.scatter(q.far, N.sharedMat(), pl[i + 3], { cast: false }), null, .05); w.add(snowable(N.scatter(q.g, N.sharedMat(), pl[i]), null, .05), b); return b; }), nNear = cards.length - T0.slice(fort + out0.length).reduce((k, t) => k + Math.ceil(kinds[t[3]].tips.length / 3), 0);   // 城外那片林子排在最后，进了帐就不画
  const n = cards.length, a = new Float32Array(n * 4), b = new Float32Array(n * 4); cards.forEach((c, i) => { a.set([c[0], c[1], c[2], c[3]], i * 4); b.set([c[4], c[5], c[6], c[7]], i * 4); });
  const cell = ([x, y]) => new T.Vector2(x / 4 + .004, y / 2 + .008), g0 = new T.PlaneGeometry(1, 1), u = { uMap: { value: atlas() }, uSn: { value: 0 }, uBl: { value: 0 }, uC1: { value: cell(CELL.dab) }, uC2: { value: cell(CELL.blossom) }, uEye: { value: new T.Vector3() } };
  const vert = `attribute vec4 aO,aS;uniform float uSn,uBl;varying float vS,vB,vR;varying vec3 vN;void main(){vUv=uv;vR=aS.x;float order=clamp(length(aO.xz-aS.zw)*.12+aS.x*.55,0.,1.);vB=smoothstep(order,order+.22,uBl*1.25);vS=smoothstep(aS.x*.5,aS.x*.5+.4,uSn);float leaf=step(.86,aS.x)*(1.-vS)*.62;float pop=vB<1.?sin(vB*3.14)*.28:0.;float k=aO.w*max(leaf,vS*(.82+.3*vB+pop));
      float sw=sin(uTime*1.3+aO.x*.5+aS.y)*.05*(1.-.6*vS);float c=cos(aS.y),s=sin(aS.y);vec3 X=vec3(c,sw,s),Y=normalize(vec3(-s*.55,1.,c*.55));vec3 cam=normalize(cameraPosition-aO.xyz);vec3 R=normalize(cross(vec3(0.,1.,0.),cam)),U=cross(cam,R);X=normalize(mix(X,R,.6));Y=normalize(mix(Y,U,.6));
      vec3 p=aO.xyz+(X*position.x+Y*position.y*.86)*k;vN=normalize(vec3(aO.x-aS.z,1.4,aO.z-aS.w));vWP=p;vec4 mv=viewMatrix*vec4(p,1.);vD=length(mv.xyz);gl_Position=k<.02?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`;
  const m = addTo(w, inst(g0, { aO: [a, 4], aS: [b, 4] }, n), rawMat({ side: T.DoubleSide, uniforms: u, vert, frag: `uniform sampler2D uMap;uniform vec2 uC1,uC2;varying float vS,vB,vR;varying vec3 vN;void main(){vec2 q=vUv*vec2(.242,.484);vec4 A=texture2D(uMap,uC1+q),B=texture2D(uMap,uC2+q);vec4 t=vB>.5?B:A;if(t.a<.42)discard;float k=.5+.5*dot(normalize(vN),uSunDir);vec3 leaf=mix(vec3(.66,.52,.24),vec3(.82,.68,.36),vR)*t.r*1.2;vec3 sn=mix(vec3(.84,.89,.97),vec3(1.),t.r);vec3 fl=mix(vec3(.45,.36,.30),mix(vec3(.93,.80,.62),vec3(1.,.985,.955),smoothstep(.5,.72,t.r)),smoothstep(.32,.45,t.r));vec3 c=mix(leaf,sn,vS);c=mix(c,fl,vB);
      c*=mix(uShade*1.15,uSunCol*1.03,smoothstep(.25,.75,k+(vR-.5)*.35));c=mistMix(c,vWP,vD);c=unpainted(c,vWP,.85);gl_FragColor=vec4(c,.5);}` })); m.name = 'elms';
  const pet = N.weather('petal', 240); pet.visible = false; w.add(pet);
  w.onUpdate(() => { u.uSn.value = S.snow; u.uBl.value = S.bloom; pet.visible = S.bloom > .35 && !S.indoor; });
  return { u, m, trees: T0, pet, inside(v) { wood.forEach((b) => { b.visible = !v; }); m.geometry.instanceCount = v ? nNear : n; } };
}

/** 中军帐门口的珠帘：人过，珠子让开，再晃回来 */
export function makeBeads({ w, T, S }, [x, y, z], deg) {
  const a = deg * D2R, NS = 19, NB = 24, n = NS * NB, A = new Float32Array(n * 4), B = new Float32Array(n * 2); let i = 0; for (let s = 0; s < NS; s++) for (let b = 0; b < NB; b++, i++) { const o = (s / (NS - 1) - .5) * 1.5; A.set([x + Math.cos(a) * o, y + 2.42 - b * .094, z - Math.sin(a) * o, b / NB], i * 4); B.set([(s * 7 + b) % 5 / 5, s], i * 2); }
  const g0 = new T.IcosahedronGeometry(.036, 0), u = { uP: { value: new T.Vector3(0, -99, 0) }, uK: { value: 0 }, uD: { value: new T.Vector2(Math.sin(a), Math.cos(a)) } }; const m = addTo(w, inst(g0, { aO: [A, 4], aS: [B, 2] }, n), rawMat({ uniforms: u, vert: 'attribute vec4 aO;attribute vec2 aS;uniform vec3 uP;uniform float uK;uniform vec2 uD;varying vec3 vN;varying float vR;void main(){vUv=uv;vR=aS.x;vN=normal;vec3 p=aO.xyz;float d=dot(uP.xz-p.xz,uD),l=length(uP.xz-p.xz);float q=smoothstep(.9,.15,l)*aO.w;float sw=(sin(uTime*2.3+aS.y*.7)*.035+sin(uTime*5.1+aS.y*2.1)*.09*uK)*aO.w;p.xz+=uD*sw;p.xz+=normalize(p.xz-uP.xz+1e-4)*q*.42;p.y+=q*q*.22;p+=position;vWP=p;vec4 mv=viewMatrix*vec4(p,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: `varying vec3 vN;varying float vR;void main(){vec3 n=normalize(vN);float k=.5+.5*dot(n,normalize(uSunDir+vec3(0.,.6,0.)));vec3 c=vR<.15?vec3(.75,.24,.16):vR<.35?vec3(.30,.52,.55):mix(vec3(.72,.76,.78),vec3(1.),k);vec3 v=normalize(cameraPosition-vWP);c=c*(uShade*.7+uSunCol*.5*k+lamps(vWP,n))+pow(max(0.,dot(reflect(-v,n),normalize(uSunDir+vec3(0.,.4,0.)))),16.)*.5;c=mistMix(c,vWP,vD);c=unpainted(c,vWP,.8);gl_FragColor=vec4(c,.5);}` })); m.name = 'beads';
  let side = 0; w.onUpdate((t, dt) => { const p = S.P; u.uK.value *= Math.exp(-dt * .9); if (!p) return; u.uP.value.copy(p); const d = (p.x - x) * Math.sin(a) + (p.z - z) * Math.cos(a), l = Math.hypot(p.x - x, p.z - z), s = d > 0 ? 1 : -1; if (l < 1.3 && s !== side && side) { u.uK.value = 1; S.onBead?.(s); } side = s; }); return { u, m };
}

/** 心里话垫一片淡纸：雪地上浅字看不清 */
export function thought(L, text, ms, screen) {
  const s = L.say('th', text, { ms, kind: 'think' }), e = s.el.style;
  e.background = 'radial-gradient(closest-side, rgba(244,237,222,.94), rgba(244,237,222,.8) 62%, rgba(244,237,222,0))'; e.padding = '12px 40px'; e.color = '#2b2622'; e.textShadow = 'none'; e.fontSize = '16px'; e.maxWidth = 'min(26em, 92vw)';
  s.w = s.h = undefined; s.screen = screen; return s;
}
