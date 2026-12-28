// 换骨架：别处来的模型（Mixamo、VRM、虚幻、Rigify、3ds Max Biped、外包的 T 字站姿……）骨名、静止朝向、
// 单位、面朝哪边、身高都可以不同。这里把它“规整”成本游戏的骨架：摆成 A 字站姿，每根骨头静止旋转归零，
// 骨名换成 hips spine chest …，米制、朝 +z、脚底 y=0。规整以后它和自家模型没有区别：
// 动作、骑姿、坐姿、手持物、脚步、转头全都照用，别处一行不用改。
// 人物表里写 rig: { map: 'auto', height: 1.72 }，或给出自己的骨名对照。
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4();
const LR = [['L', 'Left', 'l'], ['R', 'Right', 'r']], LIMB = ['upperarm', 'forearm', 'hand', 'thigh', 'shin', 'foot'];
const names = (torso, limb) => { const o = { hips: torso[0], spine: torso[1], chest: torso[2], neck: torso[3], head: torso[4] }; for (const [s, S, l] of LR) LIMB.forEach((n, i) => { o[n + '_' + s] = limb(i, s, S, l); }); return o; };
/** 本游戏的骨名（语义名）。动作、玩法、道具只认这些 */
export const BONES = Object.keys(names([], () => ''));
/** 现成的骨名对照。一格可以写几个备选。GLTFLoader 会去掉名字里的 . : / [ ]，空格变下划线，这里照样处理 */
export const MAPS = {
  native: names(['hips', 'spine', 'chest', 'neck', 'head'], (i, s) => LIMB[i] + '_' + s),
  mixamo: names(['Hips', 'Spine', ['Spine2', 'Spine1'], 'Neck', 'Head'], (i, s, S) => S + ['Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot'][i]),
  vrm: names(['hips', 'spine', ['upperChest', 'chest'], 'neck', 'head'], (i, s, S) => S.toLowerCase() + ['UpperArm', 'LowerArm', 'Hand', 'UpperLeg', 'LowerLeg', 'Foot'][i]),
  vroid: names(['J_Bip_C_Hips', 'J_Bip_C_Spine', ['J_Bip_C_UpperChest', 'J_Bip_C_Chest'], 'J_Bip_C_Neck', 'J_Bip_C_Head'], (i, s) => `J_Bip_${s}_` + ['UpperArm', 'LowerArm', 'Hand', 'UpperLeg', 'LowerLeg', 'Foot'][i]),
  ue: names(['pelvis', 'spine_01', ['spine_05', 'spine_03', 'spine_02'], 'neck_01', 'head'], (i, s, S, l) => ['upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot'][i] + '_' + l),
  rigify: names(['DEF-spine', 'DEF-spine.001', ['DEF-spine.003', 'DEF-spine.002'], ['DEF-spine.004', 'DEF-neck'], ['DEF-spine.006', 'DEF-spine.005', 'DEF-head']], (i, s) => ['DEF-upper_arm', 'DEF-forearm', 'DEF-hand', 'DEF-thigh', 'DEF-shin', 'DEF-foot'][i] + '.' + s),
  biped: names(['Pelvis', 'Spine', ['Spine2', 'Spine1'], 'Neck', 'Head'], (i, s) => s + ' ' + ['UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot'][i]),
}; MAPS.plain = MAPS.mixamo;
const clean = (n) => THREE.PropertyBinding.sanitizeNodeName(n), low = (n) => clean(n).toLowerCase();
/** 骨名对照 → { 语义名: 骨头 }。map 是 MAPS 的名字、自写的对照，或 'auto'；mixamorig1、Bip01 这类前缀自动认 */
export function bonesOf(root, map = 'auto') {
  const all = new Map(); root.traverse((o) => { const k = low(o.name || ''); if (k && (o.isBone || !all.has(k))) all.set(k, o); });
  const read = (m) => { let best = {}; const heads = [m.hips].flat().map(low); for (const k of all.keys()) for (const h of heads) { if (!k.endsWith(h)) continue; const pre = k.slice(0, k.length - h.length), o = {}; for (const n in m) for (const c of [m[n]].flat()) { const b = c && (all.get(pre + low(c)) || all.get(low(c))); if (b) { o[n] = b; break; } } if (Object.keys(o).length > Object.keys(best).length) best = o; } return best; };
  if (map && typeof map === 'object') return read(map); if (map !== 'auto') return read(MAPS[map] || MAPS.mixamo);
  let best = {}; for (const k in MAPS) { const o = read(MAPS[k]); if (Object.keys(o).length > Object.keys(best).length) best = o; } return best;
}
const NEED = ['hips', 'spine', 'head', 'upperarm_L', 'forearm_L', 'upperarm_R', 'forearm_R', 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R'];
/** 缺了哪些必须有的骨头（空 = 可用） */
export const missingBones = (B) => NEED.filter((n) => !B[n]);
const UP = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', upperarm: 'chest', forearm: 'upperarm', hand: 'forearm', thigh: 'hips', shin: 'thigh', foot: 'shin' }, KID = { hips: 'spine', spine: 'chest', chest: 'neck', neck: 'head', upperarm: 'forearm', forearm: 'hand', thigh: 'shin', shin: 'foot' };
const rel = (T, n) => { const [a, s] = n.split('_'), u = T[a]; return u && (/^(hips|spine|chest|neck|head)$/.test(u) ? u : u + '_' + s); };
const wp = (o) => o.getWorldPosition(V()), wq = (o) => o.getWorldQuaternion(Q());
/** 让 b 绕世界轴转 r，子孙跟着走 */
const spin = (b, r) => { const p = wq(b.parent); b.quaternion.premultiply(p.clone().invert().multiply(r).multiply(p)); b.updateMatrixWorld(true); };
/**
 * 规整。scene 会被改动（摆姿势）；返回 { scene, bones, fix }，fix 供 ownClips 换算它自带的动作。
 * ref：本游戏骨架的一份（取四肢的静止方向）
 */
export function normalize(scene, map, ref, { height = 1.7 } = {}) {
  const root = new THREE.Group(); root.add(scene); root.updateMatrixWorld(true); const B = bonesOf(scene, map), miss = missingBones(B); if (miss.length) throw new Error('骨名对不上，缺：' + miss.join(' '));
  // 一、转正：头朝上、左手在 +x、脸朝 +z
  { const up = wp(B.head).sub(wp(B.hips)).normalize(), left = wp(B.thigh_L).sub(wp(B.thigh_R)); left.addScaledVector(up, -left.dot(up)).normalize(); const f = left.clone().cross(up), m = M4().makeBasis(left, up, f), q = Q().setFromRotationMatrix(m).invert(), a = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (a > .12) { scene.applyMatrix4(M4().makeRotationFromQuaternion(q)); root.updateMatrixWorld(true); } }
  // 二、四肢摆成我们的 A 字；躯干只在差得多时才动，留住原来的体态
  const R = bonesOf(ref, 'native'); ref.updateMatrixWorld(true); const foot = {}; for (const s of 'LR') foot[s] = wq(B['foot_' + s]);
  for (const n of ['spine', 'chest', 'neck', 'upperarm_L', 'upperarm_R', 'forearm_L', 'forearm_R', 'thigh_L', 'thigh_R', 'shin_L', 'shin_R']) { const c = rel(KID, n); if (!B[n] || !B[c] || !R[n] || !R[c]) continue; const a = wp(B[c]).sub(wp(B[n])), b = wp(R[c]).sub(wp(R[n])); if (a.lengthSq() < 1e-12) continue; a.normalize(); b.normalize(); if (/^(spine|chest|neck)$/.test(n) && a.angleTo(b) < .35) continue; spin(B[n], Q().setFromUnitVectors(a, b)); }
  for (const s of 'LR') { const b = B['foot_' + s]; b.quaternion.copy(wq(b.parent).invert().multiply(foot[s])); b.updateMatrixWorld(true); } // 脚掌保持原来放平的样子
  root.updateMatrixWorld(true);
  // 三、把皮按这个姿势烘进顶点
  const meshes = [], loose = []; scene.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); else if (o.isMesh) loose.push(o); }); const lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9), baked = meshes.map((m) => bake(m, lo, hi)); if (!meshes.length) { const b = new THREE.Box3().setFromObject(scene); lo.copy(b.min); hi.copy(b.max); }
  const k = height / Math.max(1e-6, hi.y - lo.y), h = wp(B.hips), X = M4().makeScale(k, k, k).multiply(M4().makeTranslation(-h.x, -lo.y, -h.z)), Xi = X.clone().invert();
  // 四、新骨架：位置照旧，静止旋转全为零；主干按我们的父子关系接，手指、头发这些挂在原来的上一级
  const out = new THREE.Group(), nu = new Map(), sem = new Map(Object.entries(B).map(([n, b]) => [b, n])), olds = new Set(Object.values(B)); for (const m of meshes) for (const b of m.skeleton.bones) olds.add(b); for (const b of [...olds]) for (let p = b.parent; p && p !== scene; p = p.parent) if (p.isBone) olds.add(p);
  for (const b of olds) { const n = new THREE.Bone(); n.name = sem.get(b) || (BONES.includes(b.name) ? 'x_' + b.name : b.name); n.userData.w = wp(b).applyMatrix4(X); nu.set(b, n); }
  const under = (b) => { const s = sem.get(b); if (s) { for (let u = rel(UP, s); u; u = rel(UP, u)) if (B[u]) return nu.get(B[u]); return out; } for (let p = b.parent; p; p = p.parent) if (nu.has(p)) { if (!hangs(p)) return nu.get(p); } return hangs(b) ? out : nu.get(B.hips); }, hangs = (b) => { for (let p = b; p; p = p.parent) if (sem.has(p)) return false; return true; }; // hips 之上的那些总控骨不要
  for (const [b, n] of nu) if (!hangs(b)) { const u = under(b); u.add(n); n.position.copy(n.userData.w); if (u !== out) n.position.sub(u.userData.w); } else nu.set(b, null);
  for (const n of nu.values()) if (n) delete n.userData.w; out.updateMatrixWorld(true); const home = nu.get(B.hips);
  meshes.forEach((m, i) => { const g = baked[i], P = g.attributes.position; for (let j = 0; j < P.count; j++) { V1.fromBufferAttribute(P, j).applyMatrix4(X); P.setXYZ(j, V1.x, V1.y, V1.z); } for (const a of g.morphAttributes.position || []) for (let j = 0; j < a.count; j++) a.setXYZ(j, a.getX(j) * k, a.getY(j) * k, a.getZ(j) * k); const bs = m.skeleton.bones.map((b) => nu.get(b) || home), s = new THREE.SkinnedMesh(g, m.material); s.name = m.name; if (m.morphTargetInfluences) { s.morphTargetInfluences = m.morphTargetInfluences.slice(); s.morphTargetDictionary = m.morphTargetDictionary; } out.add(s); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(bs), M4()); });
  for (const m of loose) { let p = m.parent; while (p && !nu.get(p)) p = p.parent; const n = p ? nu.get(p) : home, w = X.clone().multiply(m.matrixWorld), c = new THREE.Mesh(m.geometry, m.material); c.name = m.name; n.updateWorldMatrix(true, false); n.matrixWorld.clone().invert().multiply(w).decompose(c.position, c.quaternion, c.scale); n.add(c); } // 挂在骨头上的帽子、佩饰
  const rest = Object.fromEntries(Object.entries(B).map(([n, b]) => [n, wq(b).invert()])); return { scene: out, bones: Object.fromEntries(Object.entries(B).map(([n, b]) => [n, nu.get(b)])), fix: { src: root, B, rest, X, Xi, k } };
}
const V1 = V(), V2 = V();
function bake(m, lo, hi) {
  const g0 = m.geometry, g = new THREE.BufferGeometry(); g.index = g0.index; g.userData = { ...g0.userData }; for (const n in g0.attributes) if (n !== 'tangent') g.setAttribute(n, g0.attributes[n]); const P = g0.attributes.position, N = g0.attributes.normal, J = g0.attributes.skinIndex, W = g0.attributes.skinWeight, S = m.skeleton, bm = S.bones.map((b, i) => M4().multiplyMatrices(b.matrixWorld, S.boneInverses[i]).multiply(m.bindMatrix)), p = new Float32Array(P.count * 3), n = N && new Float32Array(P.count * 3), mt = (g0.morphAttributes.position || []).map((a) => [a, new Float32Array(P.count * 3)]), a = M4(), e = a.elements;
  for (let i = 0; i < P.count; i++) { e.fill(0); let t = 0; for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (!w) continue; t += w; const q = bm[J.getComponent(i, j)].elements; for (let c = 0; c < 16; c++) e[c] += q[c] * w; } if (!t) a.copy(m.matrixWorld); else for (let c = 0; c < 16; c++) e[c] /= t; V1.fromBufferAttribute(P, i).applyMatrix4(a).toArray(p, i * 3); lo.min(V1); hi.max(V1); if (N) V1.fromBufferAttribute(N, i).transformDirection(a).toArray(n, i * 3); for (const [s, d] of mt) { V2.fromBufferAttribute(s, i); if (!g0.morphTargetsRelative) V2.sub(V1.fromBufferAttribute(P, i)); const x = V2.x, y = V2.y, z = V2.z; d[i * 3] = e[0] * x + e[4] * y + e[8] * z; d[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z; d[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z; } }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); if (N) g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); if (mt.length) { g.morphAttributes.position = mt.map(([, d]) => new THREE.BufferAttribute(d, 3)); g.morphTargetsRelative = true; } return g;
}
/** 我们的动作给规整过的骨架用：旋转原样，髋的起落按腿长缩放，没有的骨头（衣摆、眼皮）略过 */
export function fitClips(clips, ref, dst) {
  ref.updateMatrixWorld(true); dst.updateMatrixWorld(true); const R = bonesOf(ref, 'native'), D = bonesOf(dst, 'native'), leg = (B) => wp(B.hips).y - wp(B.foot_L).y, k = leg(D) / leg(R), a = R.hips.position, b = D.hips.position, has = new Set(); dst.traverse((o) => has.add(o.name));
  return clips.map((c) => new THREE.AnimationClip(c.name, c.duration, c.tracks.filter((t) => has.has(t.name.split('.')[0]) && (t.name === 'hips.position' || !t.name.endsWith('.position'))).map((t) => { if (t.name !== 'hips.position') return t; const v = Float32Array.from(t.values); for (let i = 0; i < v.length; i += 3) { v[i] = b.x + (v[i] - a.x) * k; v[i + 1] = b.y + (v[i + 1] - a.y) * k; v[i + 2] = b.z + (v[i + 2] - a.z) * k; } return new THREE.VectorKeyframeTrack(t.name, t.times, v); })));
}
/** 它自带的动作换到规整过的骨架上。want = { 我们的动作名: 它的动作名 }；往前走的动作会改成原地走 */
export function ownClips(clips, want, { src, B, rest, X }, { fps = 30 } = {}) {
  const out = [], find = (n) => clips.find((c) => c.name === n) || clips.find((c) => c.name.toLowerCase().includes(String(n).toLowerCase())), keep = Object.values(B).map((b) => [b, b.position.clone(), b.quaternion.clone()]), mixer = new THREE.AnimationMixer(src), ns = Object.keys(B);
  for (const [name, from] of Object.entries(want || {})) { const c = find(from); if (!c) { console.warn('没有这个动作', from); continue; } const N = Math.max(2, Math.ceil(c.duration * fps) + 1), T = new Float32Array(N), K = Object.fromEntries(ns.map((n) => [n, new Float32Array(N * 4)])), H = new Float32Array(N * 3), a = mixer.clipAction(c); a.reset().play();
    for (let i = 0; i < N; i++) { T[i] = c.duration * i / (N - 1); mixer.setTime(Math.min(T[i], c.duration - 1e-4)); src.updateMatrixWorld(true); const G = {}; for (const n of ns) G[n] = wq(B[n]).multiply(rest[n]); for (const n of ns) { let u = rel(UP, n); while (u && !B[u]) u = rel(UP, u); const q = u ? G[u].clone().invert().multiply(G[n]) : G[n].clone(), k = K[n], j = (i - 1) * 4; if (i && k[j] * q.x + k[j + 1] * q.y + k[j + 2] * q.z + k[j + 3] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); q.toArray(k, i * 4); } wp(B.hips).applyMatrix4(X).toArray(H, i * 3); }
    a.stop(); mixer.uncacheAction(c); const e = (N - 1) * 3, dx = H[e] - H[0], dz = H[e + 2] - H[2]; if (Math.hypot(dx, dz) > .25) for (let i = 0; i < N; i++) { H[i * 3] -= dx * i / (N - 1); H[i * 3 + 2] -= dz * i / (N - 1); } if (Math.hypot(H[0], H[2]) > .3) { const x = H[0], z = H[2]; for (let i = 0; i < N; i++) { H[i * 3] -= x; H[i * 3 + 2] -= z; } }
    out.push(new THREE.AnimationClip(name, c.duration, [...ns.map((n) => new THREE.QuaternionKeyframeTrack(n + '.quaternion', T, K[n])), new THREE.VectorKeyframeTrack('hips.position', T, H)])); }
  for (const [b, p, q] of keep) { b.position.copy(p); b.quaternion.copy(q); } src.updateMatrixWorld(true); return out;
}
