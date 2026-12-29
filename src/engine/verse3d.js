// 作诗时的画面：给这一场合摆一个自己的机位，换一个字，江面、月亮、灯、雪跟着变。三维场景专用（长卷在 scroll/verse.js）。
//   open(g, 场合)   机位落到主角身上，记下当时的样子     fx(g, 参数)   约一秒变过去（参数见 src/compose/README.md）     close(g)   一样不落地还原
// 只改全局的光色雾月和场景里已有的水、灯、雪；另外最多补三样东西：一条船、一行鸟、雪，各一次绘制，关掉就拿走。
import * as THREE from 'three';
import { G } from './paint.js';
import { camRay, calm } from './camera.js';
import { boat as boatGeo, geo, uLit } from './arch.js';
import * as N from './nature.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, rgb = (h) => { const c = new THREE.Color().setStyle(h, ''); return [c.r, c.g, c.b]; };
/** 一处一个机位。at 站哪儿、to 看哪儿、fov；port 竖屏另给。moon 月亮该在的方向（那处本来没有月亮时才用）；boat、birds 主角在水上、天上的位置 */
export const VIEWS = {
  c6: { at: [-78, 2.5, -7], to: [-101, 7.6, -17], fov: 56, moon: [-.9, .34, -.36], boat: [-95.5, 0, -14.4, 2.35], birds: [-102, 13.5, -16], bird: 2.4, haze: 62, base: { moon: .6, boat: 'still' }, port: { to: [-102, 5.9, -15], fov: 84, moon: [-.9, .29, -.33], open: { x: 0, y: .42 }, boat: [-104, 0, -15.6, 2.35] } },
  ch1: { at: [20.5, 66.4, -53], to: [4, 68.4, -55.4], fov: 52, haze: 26, moon: [-.9, .32, .3], birds: [2, 72, -50] },
  ch2: { at: [47, 2.6, 38], to: [47.4, 5.2, 28], fov: 52, haze: 20, birds: [47, 9, 14], fly: 'petal', skip: /^(crowd|herd|plumes|sparks|reflections|signs|water|extra)/, tiny: .11 },
  ch3: { at: [22.6, 4.2, 12.8], to: [33.6, 7.4, 2.2], fov: 54, haze: 15, moon: [.506, .54, -.673], birds: [31, 10, 0], fly: 'leaves', port: { to: [32.6, 6, 1.2] } },
  ch4: { at: [5.3, 2.7, -.2], to: [7.9, 3.2, -.9], fov: 40, haze: 13, fly: 'leaves' },
  ch5: { at: [16, 7, -29], to: [25, 8.3, -24.2], fov: 52, haze: 20, moon: [.92, .42, .1], birds: [40, 16, -24], bird: 1.8, fly: 'petal', skip: /^(crowd|herd)/, port: { to: [25, 7, -25], fov: 56 } },
  ch7: { at: [.4, 4.8, 33], to: [-1.4, 4.6, 14], fov: 44, haze: 15, birds: [-3, 9, 10], tiny: .08, fly: 'snow', port: { to: [-1.4, 3.5, 14], fov: 50 } },
};
VIEWS.dui_ch4 = VIEWS.ch4;
/** 名字 → 光色。k 往那边靠几成，sat 饱和，ex 明暗，con 反差 */
const TONES = {
  dawn: { sunCol: '#ffd9bc', shade: '#8a84a8', mist: '#f0c9b0', top: '#8f9fc4', low: '#f8c49a', k: .62, sat: 1.1 },
  day: { sunCol: '#fff6e4', shade: '#8fa3b2', mist: '#e2e0d2', top: '#86b0c4', low: '#efe6d0', k: .55, sat: 1.05 },
  gold: { sunCol: '#ffcb72', shade: '#94744c', mist: '#eabb78', top: '#84785f', low: '#ffc060', k: .62, sat: 1.18 },
  dusk: { sunCol: '#ff9a68', shade: '#66567a', mist: '#c2745c', top: '#463f72', low: '#ee8450', k: .6, sat: 1.12 },
  night: { sunCol: '#7492c8', shade: '#22304e', mist: '#24365c', top: '#080f24', low: '#1d3058', k: .7, sat: .95 },
  ink: { sunCol: '#c4c4c0', shade: '#5c5e60', mist: '#9a9b98', top: '#4c4e50', low: '#a4a5a2', k: .55, sat: .08, con: 1.12 },
  green: { sunCol: '#d4f0a8', shade: '#3c6c58', mist: '#8fc09c', top: '#3f8078', low: '#bcdc96', k: .55, sat: 1.22 },
  snow: { sunCol: '#eef5fc', shade: '#94a6be', mist: '#dbe4ec', top: '#9db0c2', low: '#e8eef2', k: .62, sat: .5, snow: 1 },
};
const COL = { sunCol: 'uSunCol', shade: 'uShade', mist: 'uMist', top: 'uSkyTop', low: 'uSkyLow' }, OPEN = { x: .27, y: .35 }; // 绢占右边（竖屏占下边）：主角从画面正中往左（往上）挪这么多
const vec = (u) => u.value.toArray();
/** 没配过的场合：站在人身边，朝看得最开、有月亮或日头的那边看 */
export function fallback(w, p) { const o = V(p.x, w.heightAt(p.x, p.z) + 2.1, p.z), m = G.uMoon.value, S = m.w > 0 ? m : G.uSunDir.value; let best = null; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, d = V(Math.sin(a), .1, Math.cos(a)).normalize(), far = camRay(w, o, d, 60), s = Math.min(far, 45) / 45 + .35 * (d.x * S.x + d.z * S.z) / (Math.hypot(S.x, S.z) || 1); if (!best || s > best.s) best = { s, d, far }; } const L = Math.max(4, Math.min(30, best.far)); return { at: o.toArray(), to: [o.x + best.d.x * L, o.y + best.d.y * L, o.z + best.d.z * L], fov: 50, birds: [o.x + best.d.x * L, o.y + 6, o.z + best.d.z * L], moon: [best.d.x, .32, best.d.z] }; }
const keep = (c) => ({ ...c, pos: c.pos.clone(), look: c.look.clone(), sp: c.sp?.clone(), sl: c.sl?.clone() });
/** 机位归作诗：别处（对话取景会自己补一次）半路又摆了机位，记下来留给关掉以后用，画面还回这边 */
const aim = (S) => { const { w, v } = S; w.shot(V(...v.at), V(...v.to), v.fov, 2.4); w.cut(); S.sp = w.cam.sp; };
export function open(g, id) {
  const w = g.world; if (!w || w.scroll || !w.updateCam) return null; close(g); /* 上一回没收好的先收了 */ const c = w.cam, U = g.post.u, v = VIEWS[id] || fallback(w, g.pl?.pos || c.pos), port = g.h > g.w, q = port && v.port ? { ...v, ...v.port } : v, fog = w._fw ? w._f0 : G.uFog.value;
  const S = g._verse = { g, w, close: () => close(g), v: q, less: calm(g.settings), t: 0, cam: keep(c), view: w.camera.view && { ...w.camera.view }, fov: w.camera.fov, lay: new Map(), ct: 0, she: g.post.shEvery, water: [], fall: [], add: [], made: {}, amb: g.audio?.ambK };
  S.base = { ...Object.fromEntries(Object.entries(COL).map(([k, u]) => [k, vec(G[u])])), fog: fog.toArray(), moon: vec(G.uMoon), cloud: G.uCloud.value, stars: G.uStars.value, wind: G.uWind.value, disc: G.uSunDisc.value, sat: U.uSat.value, con: U.uCon.value, bloom: U.uBloom.value, lampK: w.lampK, wx: g.wx?.material.uniforms.uS.value };
  w.scene.traverse((o) => { const u = o.name === 'water' && o.material?.uniforms; if (u?.uOff) S.water.push({ u, rg: u.uRg.value, ln: u.uLn.value, f: Math.hypot(u.uFlow.value.x, u.uFlow.value.y) }); });
  w.scene.traverse((o) => { const u = o.name === 'sheet' && o.material?.uniforms; if (u?.uDn) S.fall.push({ u, dn: u.uDn.value, al: u.uAl.value }); });
  if (w.pass) { const own = Object.hasOwn(w, 'pass'), p0 = w.pass; S.unpass = () => { if (own) w.pass = p0; else delete w.pass; }; w.pass = (era, draw) => p0.call(w, era, () => { const k = uLit.value; uLit.value = k * Math.min(1.5, S.now.lamp); try { draw(); } finally { uLit.value = k; } }); } // 灯笼、窗纸：各年代自己定亮不亮，这里只乘一下
  w.verse = S; S.to = target(S, {}); S.now = structuredClone(S.to); need(S); S.up = (t, dt) => step(S, dt); w.updaters.push(S.up); aim(S); lens(S); cull(S); S.ct = .5; if (g.mobile) g.post.shEvery = 1e6; /* 机位和日头都不动，影子开头画一回就够 */ g.post._sc = null; return S;
}
/** 参数 → 每一样该到哪儿。没写到的照原样 */
export function target(S, f0) {
  const f = { ...S.v.base, ...f0 }, dim = f.tone === 'snow' && Math.max(...S.base.top) < .3 ? .5 : 1; /* 夜里的雪天是暗的，雪片才看得见 */
  const B = S.base, T = TONES[f.tone] || null, k = T?.k || 0, o = {}; for (const c in COL) { const a = B[c], b = T ? rgb(T[c]).map((x) => x * dim) : a; o[c] = a.map((x, i) => mix(x, b[i], k)); }
  o.sat = T ? B.sat * T.sat : f.sat != null ? B.sat * f.sat : B.sat; o.con = B.con * (T?.con || 1); const m = clamp(0, 1, f.mist ?? 0); o.fog = [B.fog[0] * .1 ** m, B.fog[1] * (Math.min(B.fog[1], S.v.haze || 34) / B.fog[1]) ** m, B.fog[2] + 10 * m, mix(B.fog[3], .97, Math.sqrt(m))]; /* 按倍数收近，半分雾也看得出 */ for (const c of ['mist', 'low']) o[c] = o[c].map((x) => mix(x, Math.min(.92, x * 1.45 + .05), m)); // 夜里的雾要比夜亮
  const n = f.moon, has = B.moon[3] > .01; o.moonR = n == null || !has && B.moon[3] ? B.moon[3] : has ? B.moon[3] * (.7 + 1.1 * n) : .03 + .045 * n; o.moonOn = n != null || B.moon[3] > 0 ? 1 : 0; if (n != null) for (const c of ['sunCol', 'shade']) o[c] = o[c].map((x) => x * (.85 + .5 * n)); /* 月色落在地上 */ o.cloud = n != null ? B.cloud * (1 - .6 * n) : B.cloud + .5 * m; const dark = f.tone === 'night' && S.v.moon && B.disc > 0; if (dark && n == null) o.moonR = .05, o.moonOn = 1; o.disc = dark || n != null && B.disc > 0 ? 0 : B.disc; o.stars = dark ? 1 : T && !/night|ink/.test(f.tone) ? B.stars * .25 : B.stars;
  o.lamp = f.lamp ?? f.light ?? null; o.lamp = o.lamp == null ? 1 : .25 + 1.9 * clamp(0, 1, o.lamp); o.bloom = B.bloom * mix(1, 1.6, clamp(0, 1, (o.lamp - 1) / 1.1)); { const q = clamp(0, .45, (o.lamp - .8) * .4), c = rgb('#ffb868'); if (q > 0) for (const c1 of ['sunCol', 'low']) o[c1] = o[c1].map((x, i) => mix(x, c[i] * Math.max(...o[c1]), q)); } /* 灯多了，光是暖的 */ const s = f.speed ?? null; { const q = Math.max(s ?? -1, f.wave == null ? -1 : f.wave * 1.5); o.flow = q < 0 ? 1 : .3 + 1.15 * Math.min(q, 1.5); } o.wave = f.wave ?? null; o.rg = o.wave == null ? 1 : .4 + 2.6 * o.wave; o.speed = s == null ? 1 : .15 + 1.7 * s; o.ln = o.wave == null && s == null ? 1 : .35 + 1.1 * Math.max(o.wave ?? 0, (s ?? 0) * .6); o.wind = B.wind * (s == null ? 1 : .4 + 1.3 * s); if (f.wind != null) o.wind = B.wind * (.3 + 2.2 * f.wind);
  o.stars *= 1 - .8 * m; o.fly = o.flow === 1 ? 0 : clamp(0, 1.5, (o.flow - .9) * 2.2); o.snow = f.snow ?? T?.snow ?? 0; if (S.v.fly === 'snow') { o.snow = Math.max(o.snow, o.fly); o.fly = 0; } o.birds = f.birds == null ? 0 : f.birds < 1 ? 3 : Math.round(f.birds) + 2; o.boat = f.boat ? 1 : 0; o.bp = BOAT[f.boat] || BOAT.still; return o;
}
// 船：[往近处几成, 左右, 吃水, 晃, 篷里的灯]
const BOAT = { still: [.0, 0, 0, .3, .5], light: [-.35, -3, .1, 1.4, .3], lone: [-.75, 2, .02, .6, .15], late: [-.2, 2.5, 0, .5, 1.6], full: [.3, 0, -.16, .4, 1] };
/** 同一个红点的几个候选字，参数常常只差一成，画面上看不出。在这几个字之间把差别拉开：大小次序不变，离得够远；本来就一样的不硬造 */
const SPAN = { speed: [.9, 2, .5], wave: [.6, 1, .4], mist: [.55, 1, 0], moon: [.65, 1, .5], lamp: [.65, 1, .4] }; // [至少隔多远, 上限, 没写时算多少]
export function spread(f, among) {
  if (!among || among.length < 2) return f; const o = { ...f };
  for (const k in SPAN) { const [w, top, d] = SPAN[k], L = among.map((x) => x[k] ?? d), a = Math.min(...L), b = Math.max(...L); if (b - a < 1e-6) continue; const t = ((f[k] ?? d) - a) / (b - a), W = Math.max(w, b - a), lo = clamp(0, Math.max(0, top - W), (a + b - W) / 2); o[k] = lo + W * clamp(0, 1, t); }
  return o;
}
export function fx(g, f = {}, meta = {}) { const S = g._verse; if (!S) return; const raw = JSON.stringify(f); if (meta?.among) { f = spread(f, meta.among); S.kept = [raw, f]; } else if (S.kept?.[0] === raw) f = S.kept[1]; /* 选定了，收起候选，画面不跳回去 */ S.f = f; S.to = target(S, f); need(S); if (S.less) step(S, 9); }
/** 要用到才做：船一条、鸟一行、雪一场 */
function need(S) {
  const { w, g, v, made: M, to } = S, add = (o) => { S.add.push(o); w.scene.add(o); return o; };
  if (to.boat && v.boat && !M.boat) { const m = add(N.mesh(geo(boatGeo({ l: 6, lit: false })), undefined, { cast: false })); m.name = 'verse-boat'; M.boat = { m, l: w.lamp(v.boat[0], v.boat[1] + 1.2, v.boat[2], 5, '#ffb25e', 0, false) }; }
  if (to.birds && v.birds && !M.birds) { const n = 9, a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.13, -.62, 0, .1, 0, 0, .07, 0, 0, -.13, 0, 0, .07, .62, 0, .1], 3)); const m = add(new THREE.InstancedMesh(a, w.rawMat({ side: THREE.DoubleSide, uniforms: { uB: { value: 0 } }, vert: 'uniform float uB;void main(){vec3 q=position;float i=instanceMatrix[3].w;q.y+=abs(q.x)*(.22+.34*sin(uTime*7.+instanceMatrix[3].x*3.));vec4 p=modelMatrix*instanceMatrix*vec4(q*uB,1.);vWP=p.xyz;vec4 mv=viewMatrix*p;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'void main(){gl_FragColor=vec4(mix(uInk,uMist,.12),1.);}' }), n)); m.frustumCulled = false; m.name = 'verse-birds'; M.birds = m; M.bp = Array.from({ length: n }, (_, i) => [((i + 1) >> 1) * (i % 2 ? 1.25 : -1.1), -((i + 1) >> 1) * .5 + (i * 7 % 3) * .14, (i % 3) * .5]); }
  if (to.fly > .05 && v.fly && !M.fly) { const m = add(N.weather(v.fly, g.mobile ? 1200 : 2600)); m.name = 'verse-fly'; M.fly = m; M.fs = m.material.uniforms.uS.value; m.material.uniforms.uS.value = 0; }
  if (to.snow && !g.wx && !M.snow) { const m = add(N.weather('snow', g.mobile ? 1100 : 2600)); m.name = 'verse-snow'; M.snow = m; M.ss = m.material.uniforms.uS.value; m.material.uniforms.uS.value = 0; }
}
const O = new THREE.Object3D();
function step(S, dt) {
  const { w, g, now, to, base: B, made: M, v } = S, U = g.post.u, k = S.less ? 1 : 1 - Math.exp(-dt * 3.4); S.t += dt; for (const i in to) { const a = now[i], b = to[i]; if (Array.isArray(b)) for (let j = 0; j < b.length; j++) a[j] += (b[j] - a[j]) * k; else if (typeof b === 'number') now[i] += (b - a) * k; else now[i] = b; }
  for (const c in COL) G[COL[c]].value.set(...now[c]); G.uFog.value.set(...now.fog); { const d = v.moon || B.moon; G.uMoon.value.set(d[0], d[1], d[2], now.moonOn > .02 ? now.moonR * now.moonOn : 0); } G.uCloud.value = now.cloud; G.uStars.value = now.stars; G.uSunDisc.value = now.disc; G.uWind.value = now.wind; U.uSat.value = now.sat; U.uCon.value = now.con; U.uBloom.value = now.bloom;
  w.lampK = (B.lampK ?? 1) * now.lamp; for (const q of S.fall) { q.u.uDn.value = q.dn + (now.flow - 1) * .26; q.u.uAl.value = q.al * clamp(.35, 1.1, .4 + .6 * now.flow); } if (g.audio) g.audio.ambK = clamp(.25, 1.6, now.flow); for (const q of S.water) { q.u.uRg.value = q.rg * now.rg; q.u.uLn.value = q.ln * now.ln; q.u.uOff.value += (now.speed - 1) * (q.f || .3) * dt; }
  if (g.wx && B.wx != null && g.wx.name === 'weather') g.wx.material.uniforms.uS.value = B.wx * (1 + 1.3 * now.snow); if (M.snow) M.snow.material.uniforms.uS.value = M.ss * 2.7 * now.snow, M.snow.visible = now.snow > .03;
  if (M.fly) M.fly.material.uniforms.uS.value = M.fs * 1.25 * now.fly, M.fly.visible = now.fly > .04;
  if (M.boat) { const b = M.boat, P = now.bp, y = now.boat, at = v.boat, cx = v.at[0] - at[0], cz = v.at[2] - at[2]; b.m.visible = y > .02; const go = clamp(-3, 5, (now.speed - 1) * 3.2); /* 水急，船走得远 */ b.m.position.set(at[0] + cx * P[0] * .5 + P[1] - go, at[1] + P[2] - (1 - y) * 1.2 + Math.sin(S.t * 1.1) * .06 * (1 + now.rg * .3), at[2] + cz * P[0] * .5 + Math.sin(S.t * .22) * 1.2 * P[3]); b.m.rotation.set(Math.sin(S.t * .9) * .02 * (1 + now.rg * .4), v.boat[3] ?? 1.1, Math.sin(S.t * 1.3) * .02 * (1 + now.rg * .4)); b.l.p.set(b.m.position.x, b.m.position.y + 1.1, b.m.position.z); b.l.k = P[4] * y; }
  if (M.birds) { const m = M.birds, n = now.birds, [x, y, z] = v.birds, r = V(v.at[2] - v.to[2], 0, v.to[0] - v.at[0]).normalize(); m.visible = n > .1; m.material.uniforms.uB.value = v.bird || 1.5; M.bp.forEach((q, i) => { const s = clamp(0, 1, n - i), f = (S.t * .16 % 1 - .5) * 3; O.position.set(x + r.x * (q[0] * 1.6 + f), y + q[1] * 1.6 + Math.sin(S.t * .8 + i) * .12, z + r.z * (q[0] * 1.6 + f)); O.rotation.set(-.35, Math.atan2(r.x, r.z) + 1, 0); O.scale.setScalar(s || .0001); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; }
  if (w.cam.mode !== 'shot' || w.cam.sp !== S.sp) { const c = w.cam, p = S.cam; S.cam = { ...keep(c), pos: p.pos, look: p.look }; aim(S); S.ct = 0; } lens(S); if ((S.ct -= dt) <= 0) { S.ct = .5; cull(S); }
}
/** 绢底下的不画：机位不动，隔半秒看一遍谁落在露出来的那一块里（横屏左边一半多，竖屏上边四成）；远得只剩一两个点的小物件、墙那边的人群（skip）也不画。用 layers，不碰 visible——那是年代和剧情在管 */
const _s = new THREE.Sphere(), _m = new THREE.Matrix4(), _p = new THREE.Vector3();
function cull(S) {
  const { g, w, v } = S, cam = w.camera, port = g.h > g.w; cam.updateMatrixWorld(); _m.copy(cam.matrixWorld).invert(); const e = cam.projectionMatrix.elements;
  const out = (c, r) => { _p.copy(c).applyMatrix4(_m); const z = -_p.z; if (z < -r) return true; if (z < r + .3) return false; const q = port ? (e[5] * _p.y + e[9] * _p.z) / z : (e[0] * _p.x + e[8] * _p.z) / z, k = r * (port ? e[5] : e[0]) * 1.25 / z; return port ? q + k < .26 : q - k > .08; };
  const behind = (o) => { const G0 = o.geometry; if (!G0.boundingBox) G0.computeBoundingBox(); const { min: a, max: b } = G0.boundingBox; for (let i = 0; i < 8; i++) if (_p.set(i & 1 ? a.x : b.x, i & 2 ? a.y : b.y, i & 4 ? a.z : b.z).applyMatrix4(o.matrixWorld).applyMatrix4(_m).z < 0) return false; return true; }; // 整个在镜头背后的远山
  const set = (o, off) => { const was = S.lay.get(o); if (off) { if (was === undefined) { S.lay.set(o, o.layers.mask); o.layers.mask = 0; } } else if (was !== undefined) { o.layers.mask = was; S.lay.delete(o); } };
  const mine = new Set(S.add); for (const a of w.actors.values()) { if (!a.g) continue; _s.center.copy(a.pos).y += .9; const off = out(_s.center, .95); a.g.traverse((o) => { mine.add(o); if (o.isMesh) set(o, off); }); }
  w.scene.traverse((o) => { if (!(o.isMesh || o.isPoints) || mine.has(o)) return; if (v.skip && (v.skip.test(o.name) || v.skip.test(o.parent?.name))) return set(o, true); if (o.isSkinnedMesh) return; if (!o.frustumCulled) { if (o.isMesh && !o.isInstancedMesh && !o.geometry.isInstancedBufferGeometry && o.parent !== w.scene) set(o, behind(o)); return; } if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere(); const b = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); if (!b || !(b.radius > 0)) return; _s.copy(b).applyMatrix4(o.matrixWorld); const far = _s.center.distanceTo(cam.position); set(o, out(_s.center, _s.radius) || (!o.material.uniforms && _s.radius * e[5] / far < (v.tiny || .05)) || (g.mobile && o.isInstancedMesh && !o.castShadow && !o.material.uniforms && _s.radius < 40 && far > 20)); });
}
/** 主角挪到没给绢盖住的那一块里 */
function lens(S) { const { g, w, v } = S, W = g.w, H = g.h, p = H > W; if (w.camera.view?.enabled && S.W === W && S.H === H) return; S.W = W; S.H = H; const o = v.open || OPEN; w.camera.setViewOffset(W, H, p ? 0 : W * o.x, p ? H * o.y : 0, W, H); }
export function close(g) {
  const S = g._verse; if (!S) return; g._verse = null; delete S.w.verse; const { w, base: B } = S, U = g.post.u; w.updaters = w.updaters.filter((f) => f !== S.up); for (const c in COL) G[COL[c]].value.set(...B[c]); G.uFog.value.set(...B.fog); G.uMoon.value.set(...B.moon); G.uCloud.value = B.cloud; G.uStars.value = B.stars; G.uSunDisc.value = B.disc; G.uWind.value = B.wind; U.uSat.value = B.sat; U.uCon.value = B.con; U.uBloom.value = B.bloom; if (B.lampK === undefined) delete w.lampK; else w.lampK = B.lampK;
  if (g.mobile) g.post.shEvery = S.she; g.post._sc = null; for (const [o, k] of S.lay) o.layers.mask = k; S.unpass?.(); for (const q of S.fall) { q.u.uDn.value = q.dn; q.u.uAl.value = q.al; } if (g.audio) { if (S.amb === undefined) delete g.audio.ambK; else g.audio.ambK = S.amb; }
  for (const q of S.water) { q.u.uRg.value = q.rg; q.u.uLn.value = q.ln; q.u.uOff.value = 0; } if (g.wx && B.wx != null) g.wx.material.uniforms.uS.value = B.wx; for (const o of S.add) { o.removeFromParent(); o.geometry.dispose(); if (o !== S.made.boat?.m) { /* 船用的是全书共用的材质 */ o.material.dispose(); o.dispose?.(); } } if (S.made.boat) { const l = S.made.boat.l; w.lamps = w.lamps.filter((x) => x !== l); if (w.all?.lamps) w.all.lamps = w.all.lamps.filter((x) => x !== l); w.lampT = 0; }
  if (S.view?.enabled) { const x = S.view; w.camera.setViewOffset(x.fullWidth, x.fullHeight, x.offsetX, x.offsetY, x.width, x.height); } else { w.camera.clearViewOffset(); w.camera.view = null; } Object.assign(w.cam, S.cam); w.camera.fov = S.fov; w.camera.aspect = g.w / g.h; w.camera.updateProjectionMatrix(); w.cut();
}
