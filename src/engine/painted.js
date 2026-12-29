// 画片：用整幅插画拍诗影。一镜 = 一幅带深度的画慢慢推（paint），或几层长卷以不同速度流过（run）。画面完全由 t 决定，离线渲染与播放一致。
// 用法：在影片模块里  const P = await painted(S, [镜头…]);  return { update: (t) => P.at(t), dispose: P.dispose };
// paint 镜：{ a, b, art, from:[x,y,z], to:[x,y,z], par, inn, tint, ex, sat, v:{from,to} }   x,y=画面中心落在画上的位置(0..1)，z=放大几倍，par=深度错动幅度，inn=洇开秒数，v=竖屏另取景
// run 镜（层里 tile:true = 首尾相接的图，否则镜像接）：{ a, b, run:true, D:(u,d)=>走了多远, V:(u,d)=>速度, cam:(u,d)=>[x,y,vh], layers:[…], boat:{…} }
import * as THREE from 'three';
import { tex, untex, white, clear } from './scroll/tex.js';
import { NOISE } from './scroll/glsl.js';
const cl = (x) => Math.max(0, Math.min(1, x)), io = (x) => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
const V = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const PF = `uniform sampler2D uT,uZ;uniform vec2 uC,uS,uPar;uniform float uA,uK,uTime,uSat,uEx,uFlow,uMist,uHas;uniform vec3 uTint;varying vec2 v;${NOISE}
void main(){vec2 q=uC+(v-.5)*uS;float z=.5;if(uHas>.5){z=texture2D(uZ,q).r;vec2 o=uPar*(z-.45);z=texture2D(uZ,q+o*.6).r;}vec2 u=q+uPar*(z-.45);
if(uFlow>0.){float m=smoothstep(.62,.2,u.y)*uFlow;u.x+=(vn(vec2(u.x*18.-uTime*.35,u.y*60.))-.5)*.004*m;}
u=clamp(u,.003,.997);vec3 c=grade(texture2D(uT,u).rgb,uTint,uSat,uEx);
if(uMist>0.){float f=fbm(vec2(v.x*2.2-uTime*.03,v.y*3.6+uTime*.008));c=mix(c,vec3(.95,.92,.86),smoothstep(.42,.95,f+(.5-v.y)*.5)*uMist);}
float w=vn(gl_FragCoord.xy*vec2(.9,.16))*.5+vn(gl_FragCoord.xy*vec2(.16,.9))*.5;c*=1.+(w-.5)*.045;vec2 e=v-.5;c*=1.-dot(e,e)*.3;
float n=fbm(v*vec2(3.4,2.4)+uK*7.)*.72+vn(v*vec2(26.,17.))*.12+.5*distance(v,vec2(.5,.42));float a=smoothstep(uA*1.5-.32,uA*1.5-.52,n);if(uA>=.999)a=1.;gl_FragColor=vec4(c,a);}`;
const RF = `uniform sampler2D uT;uniform float uO,uW,uA,uTime,uWater,uBlur,uHaze,uSat,uEx,uSp,uCut,uSide;uniform vec3 uTint,uHz;varying vec2 v;${NOISE}
void main(){vec2 u=vec2(v.x*uW+uO,v.y);if(uWater>0.){float n=vn(vec2(u.x*22.-uTime*(.4+uSp*.8),u.y*26.+uTime*.3)),m=vn(vec2(u.x*70.-uTime*2.,u.y*90.));u+=vec2(n-.5,(m-.5)*.6)*.016*uWater;}vec4 c;
if(uBlur>.0008){float j=h21(gl_FragCoord.xy)-.5,a=0.;vec3 s=vec3(0.);for(int i=-7;i<8;i++){vec4 p=texture2D(uT,u+vec2((float(i)+j)/7.*uBlur,(vn(vec2(u.y*90.,float(i)))-.5)*uBlur*.05));s+=p.rgb*p.a;a+=p.a;}c=vec4(s/max(a,.001),a/15.);}else c=texture2D(uT,u);
if(uCut>0.)c.a*=smoothstep(uCut-.03,uCut+.05,v.y+.02*sin(v.x*40.));if(c.a*uA<.01)discard;if(uSide>0.)c.a*=smoothstep(0.,.07,u.x)*smoothstep(0.,.07,1.-u.x)*smoothstep(0.,.08,v.y);gl_FragColor=vec4(mix(grade(c.rgb,uTint,uSat,uEx),uHz,uHaze),c.a*uA);}`;
export async function painted(S, shots, { order = -60, mix = false } = {}) {
  if (!mix) S.ext = 'none'; const asp = S.aspect, port = asp < 1, held = []; const T = async (p, o) => { held.push(p); return tex(p, o); }; const col = (s) => new THREE.Color().setStyle(s || '#fff', THREE.LinearSRGBColorSpace);
  const add = (geo, frag, u, z) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: V, fragmentShader: frag, uniforms: u })); m.frustumCulled = false; m.renderOrder = z; S.ui.add(m); return m; };
  const L = await Promise.all(shots.map(async (q, i) => {
    if (!q.run) { const base = `art/${q.art}`, [t, z] = await Promise.all([T(base + '.webp'), T(base + '.d.webp')]); const ia = t ? t.userData.w / t.userData.h : 16 / 9; const u = { uT: { value: t || white() }, uZ: { value: z || white() }, uHas: { value: z ? 1 : 0 }, uC: { value: new THREE.Vector2(.5, .5) }, uS: { value: new THREE.Vector2(1, 1) }, uPar: { value: new THREE.Vector2() }, uA: { value: 1 }, uK: { value: i * 1.37 + 1 }, uTime: { value: 0 }, uSat: { value: q.sat ?? 1 }, uEx: { value: q.ex ?? 1 }, uFlow: { value: q.flow || 0 }, uMist: { value: q.mist || 0 }, uTint: { value: col(q.tint) } }; return { q, u, ia, m: add(new THREE.PlaneGeometry(2, 2), PF, u, order + 20 + i * .1) }; }
    const g = { q, ms: [] }; for (const l0 of q.layers) { const l = port && l0.v ? { ...l0, ...l0.v } : l0; const t = await T(l.art[0] === '/' ? l.art.slice(1) + '.webp' : `art/${l.art}.webp`, l.sprite ? {} : l.tile ? { tile: true } : { mirror: true }), ta = t ? t.userData.w / t.userData.h : 2; const u = { uT: { value: t || clear() }, uO: { value: 0 }, uW: { value: 1 }, uA: { value: 1 }, uTime: { value: 0 }, uWater: { value: l.water || 0 }, uBlur: { value: 0 }, uHaze: { value: l.haze || 0 }, uSat: { value: l.sat ?? q.sat ?? 1 }, uEx: { value: l.ex ?? q.ex ?? 1 }, uSp: { value: 0 }, uCut: { value: l.cut || 0 }, uSide: { value: l.side || 0 }, uTint: { value: col(l.tint || q.tint) }, uHz: { value: col(q.hz || '#ede3d1') } }; g.ms.push({ l, u, ta, m: add(new THREE.PlaneGeometry(1, 1), RF, u, order + (l.order || 0) * .1 + i * .001) }); } return g;
  }));
  return {
    at(t) {
      S.ext = !mix || shots.some((q) => t >= q.a && t < q.b && !(q.over)) ? 'none' : null;
      for (const s of L) { const q = s.q, on = t >= q.a - (q.run ? 0 : 0) && t < q.b, d = q.b - q.a, u = t - q.a, k = cl(u / d);
        if (!q.run) { s.m.visible = on; if (!on) continue; const asp = S.aspect, port = asp < 1; const P = port && q.v ? q.v : q, f = P.from || [.5, .5, 1.08], g = P.to || f, e = q.lin ? k : io(k) * .5 + k * .5, z = lerp(f[2], g[2], e), r = asp / s.ia, sx = (r < 1 ? r : 1) / z, sy = (r < 1 ? 1 : 1 / r) / z; const cx = Math.max(sx / 2, Math.min(1 - sx / 2, lerp(f[0], g[0], e))), cy = Math.max(sy / 2, Math.min(1 - sy / 2, lerp(f[1], g[1], e))); s.u.uS.value.set(sx, sy); s.u.uC.value.set(cx, cy); const p = q.par ?? .018; S.look ? s.u.uPar.value.set(S.look[0] * p, S.look[1] * p) : s.u.uPar.value.set((k - .5) * p * (q.dir || 1), (k - .5) * p * .35 * (q.dirY || 0)); s.u.uA.value = q.inn ? cl(u / q.inn) : 1; if (q.out) s.u.uA.value *= cl((q.b - t) / q.out); s.u.uTime.value = t; continue; }
        const D = on ? q.D(u, d) : 0, sp = on ? q.V(u, d) : 0, [cx, cy, vh] = on ? q.cam(u, d, port) : [0, 0, 9], K = 2 / vh; for (const { l, u: U, ta, m } of s.ms) { m.visible = on; if (!on) continue; const y = (l.y || 0) + (l.dy ? l.dy(u, d) : 0); if (l.sprite) { const w = l.h * ta, x = (l.x || 0) + (l.dx ? l.dx(u, d) : 0); m.scale.set(w * K / asp, l.h * K, 1); m.position.set((x - cx) * K / asp, (y + l.h / 2 - cy) * K, 0); m.rotation.z = l.tilt ? l.tilt(t, u, d) : 0; U.uW.value = l.flip ? -1 : 1; U.uO.value = l.flip ? 1 : 0; } else { const W = vh * asp + 2; m.scale.set(W * K / asp, l.h * K, 1); m.position.set(0, (y + l.h / 2 - cy) * K, 0); U.uW.value = W / (l.h * ta); U.uO.value = (l.off || 0) + (D * l.k + cx * l.k) / (l.h * ta); U.uBlur.value = Math.min(.16, Math.max(0, sp * l.k - 3) * .0016 * (l.blur ?? 1)); U.uSp.value = sp * l.k; } U.uTime.value = t; U.uA.value = l.a ? l.a(u, d) : 1; if (l.hazeAt) U.uHaze.value = l.hazeAt(u, d); } }
    },
    dispose() { held.forEach(untex); },
  };
}

/** 对话镜：一幅画作底（虚一点、暗一点），前面站一两个人。人是立绘，下半身自己化掉。
 *  face:true 用新画的胸像（art/face，都朝左看；站左边的自动翻过来，两人对着），不写就用旧立绘；某个人还没有新画，就给他 old:true
 *  who:[{ m:'libai_mid_sad', x, h, y, in:几秒后走进来, d:错动 }]，x 是画面中心为 0、半高为 .5 的坐标 */
export const duo = ({ a, b, bg, face, x0 = 0, y0 = 0, H = 1.5, who, tint, sat, ex, z = [1.02, .9], pan = [0, 0], v = {} }) => ({
  a, b, run: true, tint, sat, ex, D: () => 0, V: () => 0, cam: (u, d, p) => { const k = io(cl(u / d)) * .6 + cl(u / d) * .4; return [lerp(-pan[0], pan[0], k) * (p ? .3 : 1), lerp(-pan[1], pan[1], k), lerp(z[0], z[1], k) * (p ? v.z || 1.22 : 1)]; },
  layers: [{ art: bg, sprite: 1, x: x0, y: y0 - H / 2, h: H, order: 0, dx: (u, d) => (cl(u / d) - .5) * -.03 }, ...who.map((w, i) => ({ ...(face && !w.old ? { art: 'face/' + w.m, x: w.x, y: -.6, h: 1, side: 1, flip: w.x < 0, v: { x: w.x * .36, y: -.61, h: .7 } } : { art: '/portraits/' + w.m, x: w.x, y: w.y ?? -.72, h: w.h ?? 1.05, v: { x: w.x * .4, y: (w.y ?? -.72) * .62, h: (w.h ?? 1.05) * .64 } }), sprite: 1, order: 10 + i, tint: w.tint || '#fff', sat: 1, ex: 1, a: (u) => cl((u - (w.in || 0)) / .5) * (w.out ? 1 - cl((u - w.out) / .4) : 1), dx: (u, d) => (cl(u / d) - .5) * (w.d ?? .03) }))],
});

/** 标题页：一幅画，跟着指针微微错动；按住画面，底下还有一层 */
export class TitlePaint {
  constructor(g) { this.g = g; this.S = { aspect: 1, ui: new THREE.Scene(), look: [0, 0] }; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1); this.t = 0; this.p = [0, 0]; this.f = (e) => { this.p = [(e.clientX / innerWidth - .5) * 1.4, (e.clientY / innerHeight - .5) * -.8]; }; addEventListener('pointermove', this.f); }
  async load(def) { this.S.aspect = this.g.w / this.g.h; const port = this.S.aspect < 1, d = { ...def, ...(port ? def.v : {}) }; this.P = await painted(this.S, [{ a: 0, b: 1e9, par: .035, flow: 1, mist: .12, from: [.5, .5, 1.06], ...d }]); return this; }
  frame(dt) { if (!this.P) return; const r = this.g.renderer, S = this.S; this.t += dt; S.aspect = this.g.w / this.g.h; for (const i of [0, 1]) S.look[i] += (this.p[i] + Math.sin(this.t * (.17 + i * .06)) * .35 - S.look[i]) * Math.min(1, dt * 1.6); this.P.at(this.t); r.setRenderTarget(null); r.render(S.ui, this.cam); }
  dispose() { removeEventListener('pointermove', this.f); this.S.ui.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); this.P?.dispose(); this.P = null; }
}
