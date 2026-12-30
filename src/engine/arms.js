// 把手真的放到东西上（剧本 @hand，见 docs/CONTRACT.md）。叠在任何动作上：先照原动作算完，再把胳膊掰过去，够不着就探一点身子。
// 目标可以是定点，也可以是别人的手、肩（每帧跟着走）。人一走路、剧情一停，手自己收回来。
import * as THREE from 'three';
const V = () => new THREE.Vector3(), A = V(), B = V(), C = V(), T = V(), E = V(), n = V(), d = V(), q = new THREE.Quaternion(), p = new THREE.Quaternion(), pi = new THREE.Quaternion(), soft = (r, dt) => 1 - Math.exp(-r * dt);
/** 让骨头在世界里转一下（v1 方向 → v2 方向，k 份） */
const swing = (b, v1, v2, k) => { q.setFromUnitVectors(v1.normalize(), v2.normalize()); if (k < 1) q.slerp(pi.identity(), 1 - k); b.parent.getWorldQuaternion(p); pi.copy(p).invert(); b.quaternion.premultiply(pi.multiply(q).multiply(p)); b.updateWorldMatrix(false, true); };
/** 一只手伸到 T（世界坐标），肘朝下略朝外；k 用几分力 */
export function reachArm(act, s, T, k = 1) {
  const a = act.bone('upperarm_' + s), f = act.bone('forearm_' + s), h = act.bone('hand_' + s); if (!h) return; a.getWorldPosition(A); f.getWorldPosition(B); h.getWorldPosition(C); const l1 = A.distanceTo(B), l2 = B.distanceTo(C);
  d.subVectors(T, A); const L = Math.min((l1 + l2) * .985, Math.max(Math.abs(l1 - l2) + .04, d.length())); d.normalize(); T.copy(A).addScaledVector(d, L);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), out = s === 'R' ? -1 : 1; n.set(Math.cos(act.yaw) * out * .55, -1, -Math.sin(act.yaw) * out * .55); n.addScaledVector(d, -n.dot(d)).normalize(); E.copy(A).addScaledVector(d, x).addScaledVector(n, y);
  swing(a, B.clone().sub(A), E.clone().sub(A), k); f.getWorldPosition(B); h.getWorldPosition(C); swing(f, C.clone().sub(B), T.clone().sub(B), k);
}
/** act._arm = { side: { R: 目标函数, L: 目标函数 }, k, on, alive } */
export function arms(act, dt) {
  const S = act._arm; if (!S) return; if (act.path || act.loco || S.alive && !S.alive()) S.on = false; S.k += ((S.on ? 1 : 0) - S.k) * soft(S.on ? 7 : 9, dt); if (!S.on && S.k < .02) { act._arm = null; if (S.low && act.pose === 'crouch' && !act.path) act.play(act.basePose); return; }
  const k = Math.min(1, S.k * 1.03), list = Object.keys(S.side), bone = (x) => act.bone(x); act.g.updateMatrixWorld(true);
  // 够不着：腰往那边弯一点
  { let need = 0; for (const s of list) { const a = bone('upperarm_' + s), f = bone('forearm_' + s), h = bone('hand_' + s); if (!h || !S.side[s](T)) continue; a.getWorldPosition(A); f.getWorldPosition(B); h.getWorldPosition(C); need = Math.max(need, A.distanceTo(T) - (A.distanceTo(B) + B.distanceTo(C)) * .96); } S.lean = (S.lean || 0) + (Math.min(.85, Math.max(0, need) * 2.2) - (S.lean || 0)) * soft(6, dt); const sp = bone('spine'); if (sp && S.lean * k > .004) { n.set(Math.cos(act.yaw), 0, -Math.sin(act.yaw)); q.setFromAxisAngle(n, S.lean * k); sp.parent.getWorldQuaternion(p); pi.copy(p).invert(); sp.quaternion.premultiply(pi.multiply(q).multiply(p)); sp.updateWorldMatrix(false, true); } }
  for (const s of list) if (act.bone('hand_' + s) && S.side[s](T)) reachArm(act, s, T, k);
}
