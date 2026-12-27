// 山水小品（辋川/嵩山/庐山 共用）：曲线、地形缓存、高木、芦苇、残荷、蕨、光束、长草。不是场景，没有 default 导出。
import * as THREE from 'three';
import * as N from '../../../engine/nature.js';
import { rawMat, paintMat, G } from '../../../engine/paint.js';
const { lerp, smooth, mulberry } = N, C = (h) => new THREE.Color(h);
/** 平滑折线：dist(x,z)=到中线距离；at(t)=[x,z,tx,tz]；L 长度 */
export function curve(pts, n = 90) {
  const cu = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), P = cu.getSpacedPoints(n), L = cu.getLength();
  const near = (x, z) => { let b = 1e9, bt = 0; for (let i = 0; i < n; i++) { const a = P[i], c = P[i + 1], dx = c.x - a.x, dz = c.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); const d = (a.x + dx * t - x) ** 2 + (a.z + dz * t - z) ** 2; if (d < b) { b = d; bt = (i + t) / n; } } return [Math.sqrt(b), bt]; };
  const at = (t) => { const p = cu.getPointAt(Math.max(0, Math.min(1, t))), q = cu.getTangentAt(Math.max(0, Math.min(1, t))); return [p.x, p.z, q.x, q.z]; };
  return { near, dist: (x, z) => near(x, z)[0], at, L };
}
/** 把高度函数烘成网格（与地形网格同分辨率 → 人物脚底与地面严丝合缝，查询也便宜） */
export function bake(f, size, seg, cx = 0, cz = 0) {
  const n = seg + 1, a = new Float32Array(n * n), s = size / seg, x0 = cx - size / 2, z0 = cz - size / 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) a[j * n + i] = f(x0 + i * s, z0 + j * s);
  return (x, z) => { let u = Math.max(0, Math.min(seg - .0001, (x - x0) / s)), v = Math.max(0, Math.min(seg - .0001, (z - z0) / s)); const i = u | 0, j = v | 0; u -= i; v -= j; const k = j * n + i; // 与 PlaneGeometry 的三角剖分一致（a-b-d / b-c-d）
    const A = a[k], B = a[k + n], D = a[k + 1], E = a[k + n + 1]; return u + v <= 1 ? A + (D - A) * u + (B - A) * v : E + (B - E) * (1 - u) + (D - E) * (1 - v); };
}
/** 沿曲线的水带：wy(x,z) 水面高；half 半宽 */
export function streamWater(cu, half, wy, hf, o = {}) {
  const m = N.water({ w: 10, d: 10, seg: 2, flow: o.flow || [0, 1], ...o }), nx = 10, ny = Math.round(cu.L / 1.1), pos = [], dep = [], idx = [];
  for (let j = 0; j <= ny; j++) { const [x, z, tx, tz] = cu.at(j / ny); for (let i = 0; i <= nx; i++) { const u = (i / nx - .5) * 2 * half, px = x - tz * u, pz = z + tx * u, y = wy(px, pz); pos.push(px, y, pz); dep.push(y - hf(px, pz)); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('aDep', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); m.geometry = g; m.material.side = THREE.DoubleSide; return m;
}
const vary = (r) => (h, a = .14) => { const c = C(h), k = 1 + (r() - .5) * a * 2; return '#' + new THREE.Color(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)).getHexString(); };
/** 便宜的弯管（段数可控） */
export function limb(pts, radii, o = {}, seg = 4, n = 4) {
  const cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(cu, n, 1, seg, false), p = g.attributes.position, c = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { cu.getPointAt(i / n, c); const t = i / n * (radii.length - 1), k = Math.min(radii.length - 2, t | 0), r = lerp(radii[k], radii[k + 1], t - k); for (let j = 0; j <= seg; j++) { const q = i * (seg + 1) + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * r, c.y + (p.getY(q) - c.y) * r, c.z + (p.getZ(q) - c.z) * r); } } return N.part(g, o);
}
/** 竹丛（轻量） */
export function bamboo(seed = 1, { n = 6, h = 8, color = '#9dbb80', culm = '#9db57a', leaves = 7 } = {}) {
  const r = mulberry(seed * 399), R = (a, b) => a + r() * (b - a), v = vary(r), P = []; for (let i = 0; i < n; i++) { const bx = R(-1, 1), bz = R(-1, 1), H = h * R(.72, 1.1), lx = R(-1, 1), lz = R(-1, 1), rad = R(.045, .075); P.push(limb([[bx, -.3, bz], [bx + lx * .2, H * .5, bz + lz * .2], [bx + lx, H, bz + lz]], [rad, rad * .85, rad * .3], { color: v(culm, .16) }, 4, 5));
    for (let k = 0; k < leaves; k++) { const t = R(.45, 1), s = R(1.2, 1.95); P.push(N.card('bamboo', s, s, { color: v(color), pos: [bx + lx * t * t + R(-.6, .6), H * t - .1, bz + lz * t * t + R(-.6, .6)], rot: [R(-.35, .35), R(0, 6.28), R(-.3, .3)], center: [bx, H * .6, bz] })); } } return N.merge(P);
}
/** 水面墨线：贴着水的细纹，未着色时也留得住水的形状。pts=[[x,z,角度,长]...] */
export function inkWaves(pts, y, color = '#eef0e2') { const P = []; pts.forEach(([x, z, a, l], i) => { const n = 7, pos = [], idx = [], nor = []; for (let k = 0; k <= n; k++) { const t = k / n - .5, w = .022 * (1 - 4 * t * t) + .004, s = Math.sin(t * 5 + i) * .1, dx = Math.cos(a), dz = Math.sin(a); for (const q of [-1, 1]) { const X = x + dx * t * l - dz * (s + q * w), Z = z + dz * t * l + dx * (s + q * w); pos.push(X, (typeof y === 'function' ? y(X, Z) : y) + .045, Z); nor.push(.85, .2, .5); } if (k < n) { const b = k * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); P.push(N.part(g, { color })); }); return N.mesh(P, N.sharedMat(), { cast: false, receive: false }); }
/** 高木：长直的老干、露根、高处才有枝叶（深林用） */
export function tallTree(seed = 1, { h = 17, color = '#6f8f63', bark = '#6b5a4c', r0 = .5, cell = 'dab', crown = .5, cards = 34 } = {}) {
  const r = mulberry(seed * 733 + 5), R = (a, b) => a + r() * (b - a), v = vary(r), lx = R(-1, 1), lz = R(-1, 1), P = [];
  P.push(N.tube([[0, -.6, 0], [lx * .1, h * .12, lz * .1], [lx * .35, h * .45, lz * .5], [lx, h, lz]], [r0 * 1.25, r0 * .86, r0 * .62, r0 * .12], { color: bark, jitter: .55 }, 7));
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + R(-.3, .3), l = R(.9, 1.7) * r0 / .5; P.push(limb([[Math.cos(a) * r0 * .3, r0 * 1.7, Math.sin(a) * r0 * .3], [Math.cos(a) * r0 * 1.15, r0 * .45, Math.sin(a) * r0 * 1.15], [Math.cos(a) * l, -.3, Math.sin(a) * l]], [r0 * .42, r0 * .34, .06], { color: bark, jitter: .5 }, 4)); }
  const lim = 6; for (let i = 0; i < lim; i++) { const t = crown + (1 - crown) * (i + .4) / lim, a = i * 2.4 + R(-.4, .4), l = (1.15 - t * .75) * h * .34 * R(.8, 1.2), x = lx * t, y = h * t, z = lz * t, e = [x + Math.cos(a) * l, y + R(.2, 1.6), z + Math.sin(a) * l]; P.push(limb([[x, y, z], [x + Math.cos(a) * l * .5, y + .1, z + Math.sin(a) * l * .5], e], [r0 * .24, r0 * .15, .03], { color: bark }, 4));
    for (let k = 0; k < cards / lim; k++) { const q = R(.4, 1.15), s = R(2, 3.3) * h / 17; P.push(N.card(cell, s, s * .8, { color: v(color), pos: [x + Math.cos(a) * l * q + R(-.7, .7), y + R(0, 1.5) * q, z + Math.sin(a) * l * q + R(-.7, .7)], rot: [k % 2 ? -1.1 + R(-.3, .3) : R(-.3, .3), R(0, 6.28), 0], center: [x, y - 2.5, z] })); } }
  for (let i = 0; i < 3; i++) { const t = R(.2, crown), a = R(0, 6.28); P.push(limb([[lx * t * .8, h * t, lz * t * .8], [Math.cos(a) * .9, h * t + .15, Math.sin(a) * .9]], [.07, .02], { color: bark }, 3, 1)); } return N.merge(P);
}
/** 芦苇丛：带白穗 */
export function reeds(seed = 1, { h = 2.1, color = '#c7b479', plume = '#efe6d0', n = 5 } = {}) {
  const r = mulberry(seed * 91), R = (a, b) => a + r() * (b - a), v = vary(r), P = []; for (let i = 0; i < n; i++) { const hh = h * R(.75, 1.15), x = R(-.55, .55), z = R(-.55, .55); P.push(N.card('grass', hh * .62, hh, { color: v(color), pos: [x, hh * .48, z], rot: [0, R(0, 3.14), 0], center: [x, -2, z] })); }
  for (let i = 0; i < n; i++) { const hh = h * R(.95, 1.35), x = R(-.6, .6), z = R(-.6, .6), a = R(0, 6.28); P.push(limb([[x, 0, z], [x + .06, hh * .6, z], [x + Math.cos(a) * .22, hh, z + Math.sin(a) * .22]], [.014, .008], { color: '#b09a63' }, 3, 2)); P.push(N.card('willow', .17, .6, { color: plume, pos: [x + Math.cos(a) * .27, hh - .08, z + Math.sin(a) * .27], rot: [0, a, .35], center: [x, -2, z] })); } return N.merge(P);
}
/** 残荷：半枯的荷叶与莲蓬 */
export function lotus(seed = 1, col = ['#8fa56f', '#b19a5e', '#7f9a72', '#9c7b4d']) {
  const r = mulberry(seed * 57), R = (a, b) => a + r() * (b - a), P = []; for (let i = 0; i < 9; i++) { const x = R(-2.2, 2.2), z = R(-2.2, 2.2), s = R(.35, .75), up = r() < .55 ? R(.25, .95) : .02, g = new THREE.CircleGeometry(s, 11); const p = g.attributes.position, dr = up > .1 ? R(.1, .7) : .02; for (let k = 1; k < p.count; k++) { const a = Math.atan2(p.getY(k), p.getX(k)); p.setZ(k, up > .1 ? -s * dr * (.6 + .5 * Math.sin(a * 3 + i)) : Math.sin(a * 4) * .015); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); P.push(N.part(g, { color: col[i % col.length], pos: [x, up, z], rot: [R(-.2, .2) * (up > .1), 0, R(-.25, .25) * (up > .1)] })); if (up > .1) P.push(limb([[x + R(-.15, .15), -.5, z], [x, up, z]], [.018, .014], { color: '#8a7d52' }, 3, 1)); }
  for (let i = 0; i < 3; i++) { const x = R(-1.8, 1.8), z = R(-1.8, 1.8), h = R(.7, 1.25); P.push(limb([[x, -.5, z], [x + .05, h * .8, z], [x + .16, h - .02, z]], [.014, .012], { color: '#7d6a45' }, 3, 3)); P.push(N.cyl(.09, .03, .1, { color: '#7b6040', pos: [x + .17, h - .05, z], rot: [0, 0, 1.9] }, 7)); } return N.merge(P);
}
/** 蕨 */
export function fern(seed = 1, color = '#93ad6c', s = 1) { const r = mulberry(seed * 13), P = [], v = vary(r); for (let i = 0; i < 8; i++) { const a = i * .785 + r() * .4, l = s * (.7 + r() * .4); const g = N.card('willow', .34 * s, l, { color: v(color), pos: [0, -l * .5, 0] }); g.applyMatrix4(new THREE.Matrix4().makeRotationX(-(1.95 + r() * .35))); g.applyMatrix4(new THREE.Matrix4().makeRotationY(a)); g.translate(0, .1, 0); const n = g.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); P.push(g); } return N.merge(P); }
/** 草丛：密、浅色、法线朝上，与地面同色晕在一起；tip 混入花穗 */
export function turf(seed = 1, { h = .42, w = 1.1, n = 5, color = '#c6d29a', color2 = null, flower = null } = {}) { const r = mulberry(seed * 171), R = (a, b) => a + r() * (b - a), v = vary(r), P = []; for (let i = 0; i < n; i++) { const hh = h * R(.7, 1.2), x = R(-w / 2, w / 2), z = R(-w / 2, w / 2); const g = N.card('grass', hh * 1.7, hh, { color: v(color2 && i % 3 === 0 ? color2 : color, .08), pos: [x, hh * .46, z], rot: [R(-.2, .2), R(0, 3.14), 0] }); const q = g.attributes.normal; for (let k = 0; k < q.count; k++) q.setXYZ(k, 0, 1, 0); P.push(g); } if (flower) for (let i = 0; i < 5; i++) { const s = R(.032, .055), x = R(-w / 2, w / 2), z = R(-w / 2, w / 2), y = h * R(.4, .75); for (const a of [0, 1.57]) P.push(N.card('solid', s, s * .8, { color: v(flower, .1), pos: [x, y, z], rot: [-.5, a, .4], center: [x, -3, z] })); } return N.merge(P); }
/** 光束：list=[[顶xyz],[底xyz],宽,强度]；返回 mesh，mesh.on(0..1) */
export function shafts(list, { color = '#ffd694', gain = 1 } = {}) {
  const pos = [], b = [], uv = [], k = [], idx = []; list.forEach(([a, c, w, s = 1], i) => { for (const [u, v] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { pos.push(...a); b.push(...c); uv.push(u, v); k.push(w, s, i * .37); } const q = i * 4; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(b, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, rawMat({ transparent: true, additive: true, side: THREE.DoubleSide, uniforms: { uC: { value: C(color) }, uOn: { value: 0 }, uG: { value: gain } }, vert: 'attribute vec3 aB,aK;varying vec3 vK;void main(){vUv=uv;vK=aK;vec3 c=mix(position,aB,uv.y);vec3 ax=normalize(aB-position),e=normalize(cameraPosition-c),s=normalize(cross(ax,e));float w=aK.x*(1.+.35*uv.y);vec3 p=c+s*uv.x*w*.5;vWP=c;vec4 mv=viewMatrix*vec4(p,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}',
    frag: 'uniform vec3 uC;uniform float uOn,uG;varying vec3 vK;void main(){float e=1.-abs(vUv.x);float n=texture2D(uNoise,vec2(vUv.x*.16+vK.z+uTime*.004,vK.z*.7)).r,m=texture2D(uNoise,vec2(vUv.x*.05+vK.z,vUv.y*.35-uTime*.012)).r;float a=smoothstep(0.,.75,e)*smoothstep(.22,.75,n)*(.55+.7*m)*smoothstep(0.,.18,vUv.y)*(1.-.25*vUv.y);a*=vK.y*uOn*uG*smoothstep(1.5,7.,vD)*(1.-smoothstep(40.,110.,vD))*paintAt(vWP);gl_FragColor=vec4(uC,a);}' }));
  m.frustumCulled = false; m.renderOrder = 9; Object.defineProperty(m, 'on', { get: () => m.material.uniforms.uOn.value, set: (v) => { m.material.uniforms.uOn.value = v; m.visible = v > .003; } }); m.on = 0; return m;
}
/** 没骨草：只有色没有墨线（不写深度）。与 foliageMat 的有线草混用，七分晕染三分勾勒 */
let _wm; export const washMat = () => _wm ||= paintMat({ vertexColors: true, map: N.atlas(), alphaTest: .25, transparent: true, depthWrite: false, side: THREE.DoubleSide, foliage: true, line: 0, wind: 1, wash: .8, soft: .25 });
/** 草甸：places 里 ink 比例用有线材质，其余没骨 */
export function meadow(w, geo, places, { ink = .25, cell = 70 } = {}) { const a = [], b = []; places.forEach((p, i) => ((i * .618) % 1 < ink ? a : b).push(p)); if (a.length) scatterC(w, geo, N.foliageMat(), a, { cast: false }, cell); if (b.length) scatterC(w, geo, washMat(), b, { cast: false }, cell).forEach((m) => { m.renderOrder = 7; }); }
/** 镜头走廊：各地点身后 L 米（跟随镜头所在）与眼前 3 米内不种树。返回 ok(x,z) */
export function camClear(w, L = 8, r = 2.3) { const S = Object.values(w.points).map((p) => { const dx = Math.sin(p.yaw), dz = Math.cos(p.yaw); return [p.x + dx * 3.4, p.z + dz * 3.4, -dx, -dz]; }); return (x, z) => { for (const [a, b, dx, dz] of S) { const X = x - a, Z = z - b, t = Math.max(0, Math.min(L + 3.4, X * dx + Z * dz)), rr = r * (.7 + .3 * t / L); if ((X - dx * t) ** 2 + (Z - dz * t) ** 2 < rr * rr) return false; } return true; }; }
/** 分块实例化：按 cell 米切块，块外自动剔除（主镜头与阴影都省） */
export function scatterC(w, geo, mat, places, o, cell = 44) { const B = {}; for (const p of places) (B[Math.floor(p[0] / cell + .5) + ',' + Math.floor(p[2] / cell + .5)] ||= []).push(p); return Object.values(B).map((b) => w.scatter(geo, mat, b, o)); }
/** 蔓草石阶/汀步：扁石 */
export const slab = (seed = 1, color = '#b7b19c', top = '#c4c3a6') => N.rock(seed, { sy: .32, detail: 2, mid: color, top, base: '#8f8773' });
export { G };
