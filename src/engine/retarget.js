// 换骨架：别处来的模型（Mixamo、VRM、外包的 T 字站姿……）骨名、静止朝向、身高都可以不同，
// 用我们自己的动作集（A 字站姿、静止旋转全为零）给它烘一套动作。人物表里写 rig: { map: 'mixamo' } 或自己的骨名对照。
import * as THREE from 'three';
const mix = (p = '') => { const o = { hips: 'Hips', spine: 'Spine', chest: 'Spine2', neck: 'Neck', head: 'Head' }; for (const [s, S] of [['L', 'Left'], ['R', 'Right']]) Object.assign(o, { ['upperarm_' + s]: S + 'Arm', ['forearm_' + s]: S + 'ForeArm', ['hand_' + s]: S + 'Hand', ['thigh_' + s]: S + 'UpLeg', ['shin_' + s]: S + 'Leg', ['foot_' + s]: S + 'Foot' }); for (const k in o) o[k] = p + o[k]; return o; };
const vrm = () => { const o = { hips: 'hips', spine: 'spine', chest: 'chest', neck: 'neck', head: 'head' }; for (const [s, S] of [['L', 'left'], ['R', 'right']]) Object.assign(o, { ['upperarm_' + s]: S + 'UpperArm', ['forearm_' + s]: S + 'LowerArm', ['hand_' + s]: S + 'Hand', ['thigh_' + s]: S + 'UpperLeg', ['shin_' + s]: S + 'LowerLeg', ['foot_' + s]: S + 'Foot' }); return o; };
/** 现成的骨名对照。GLTFLoader 会把 mixamorig:Hips 里的冒号去掉 */
export const MAPS = { mixamo: mix('mixamorig'), plain: mix(''), vrm: vrm() };
const CHILD = { hips: 'spine', spine: 'chest', chest: 'neck', neck: 'head' }; for (const s of ['L', 'R']) Object.assign(CHILD, { ['upperarm_' + s]: 'forearm_' + s, ['forearm_' + s]: 'hand_' + s, ['thigh_' + s]: 'shin_' + s, ['shin_' + s]: 'foot_' + s });
/** clips 按 src 骨架写的；返回给 dst 骨架用的一套（同名） */
export function retarget(clips, src, dst, map, { fps = 30 } = {}) {
  const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), names = Object.keys(map).filter((n) => src.getObjectByName(n) && dst.getObjectByName(map[n])), S = {}, D = {}, W = {}, P = {};
  src.updateMatrixWorld(true); dst.updateMatrixWorld(true);
  for (const n of names) { S[n] = src.getObjectByName(n); D[n] = dst.getObjectByName(map[n]); W[n] = D[n].getWorldQuaternion(Q()); }
  for (const n of names) { const c = CHILD[n]; if (!c || !S[c] || !D[c]) continue; const a = D[c].getWorldPosition(V()).sub(D[n].getWorldPosition(V())).normalize(), b = S[c].getWorldPosition(V()).sub(S[n].getWorldPosition(V())).normalize(); W[n].premultiply(Q().setFromUnitVectors(a, b)); } // 把它的静止姿势先摆成我们的 A 字
  for (const s of ['L', 'R']) for (const [a, b] of [['hand_', 'forearm_'], ['sleeve_', 'forearm_']]) if (D[a + s] && D[b + s]) { const r = D[b + s].getWorldQuaternion(Q()).invert(); W[a + s] = W[b + s].clone().multiply(r).multiply(D[a + s].getWorldQuaternion(Q())); }
  const order = names.slice().sort((a, b) => depth(D[a]) - depth(D[b])), hp = S.hips, dh = D.hips, h0 = hp && S.hips.position.clone(), d0 = dh?.position.clone(), foot = (O) => O.foot_L ? O.hips.getWorldPosition(V()).y - O.foot_L.getWorldPosition(V()).y : 1, ratio = hp && dh ? foot(D) / foot(S) : 1, inv = dh ? dh.parent.getWorldQuaternion(Q()).invert() : null, sc = dh ? 1 / dh.parent.getWorldScale(V()).y : 1;
  for (const n of order) { let p = D[n].parent, chain = []; while (p && !order.includes(back(p))) { chain.unshift(p.quaternion.clone()); p = p.parent; } P[n] = { up: p ? back(p) : null, mid: chain.reduce((a, q) => a.multiply(q), Q()) }; }
  function back(o) { return names.find((n) => D[n] === o) || ''; }
  const rest = new Map(names.map((n) => [n, [S[n].position.clone(), S[n].quaternion.clone()]])), mixer = new THREE.AnimationMixer(src), out = [];
  for (const c of clips) {
    const N = Math.max(2, Math.ceil(c.duration * fps) + 1), T = new Float32Array(N), R = {}, H = new Float32Array(N * 3); for (const n of order) R[n] = new Float32Array(N * 4); const a = mixer.clipAction(c); a.reset().play();
    for (let i = 0; i < N; i++) {
      T[i] = c.duration * i / (N - 1); mixer.setTime(Math.min(T[i], c.duration - 1e-4)); src.updateMatrixWorld(true); const G = {};
      for (const n of order) { G[n] = S[n].getWorldQuaternion(Q()).multiply(W[n]); const { up, mid } = P[n], q = (up ? G[up].clone() : Q()).multiply(mid).invert().multiply(G[n]); if (i) { const k = R[n], j = (i - 1) * 4; if (k[j] * q.x + k[j + 1] * q.y + k[j + 2] * q.z + k[j + 3] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); } q.toArray(R[n], i * 4); }
      if (dh) hp.position.clone().sub(h0).multiplyScalar(ratio * sc).applyQuaternion(inv).add(d0).toArray(H, i * 3);
    }
    a.stop(); mixer.uncacheAction(c); for (const [n, [p, q]] of rest) { S[n].position.copy(p); S[n].quaternion.copy(q); }
    const tr = order.map((n) => new THREE.QuaternionKeyframeTrack(D[n].name + '.quaternion', T, R[n])); if (dh) tr.push(new THREE.VectorKeyframeTrack(dh.name + '.position', T, H)); out.push(new THREE.AnimationClip(c.name, c.duration, tr));
  }
  return out;
}
const depth = (o) => { let n = 0; while ((o = o.parent)) n++; return n; };
