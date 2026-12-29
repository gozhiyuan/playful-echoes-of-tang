// 手递手：两只胳膊按肩、肘、腕伸到同一处，东西先跟着递的手，碰头时换到接的手上。只认语义骨名，换模型照用。
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), smooth = (t) => t * t * (3 - 2 * t), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const A = V(), K = V(), F = V(), T = V(), C = V(), D = V(), E = V(), P = V(), N = V(), W = V(), qa = Q(), qb = Q(), qc = Q(), q1 = Q(), q2 = Q();
export const PALM = .1; // 腕到手心
/** 一只胳膊；骨架里没有就是 null（猫、鸟、远处的低模） */
export function armOf(a, s) {
  const m = a._arms ||= {}; if (m[s] !== undefined) return m[s]; const b = ['upperarm_', 'forearm_', 'hand_'].map((n) => a.bone?.(n + s)); if (b.some((x) => !x)) return m[s] = null; a.g.updateMatrixWorld(true); const p = b.map((x) => x.getWorldPosition(V()));
  return m[s] = { up: b[0], fo: b[1], ha: b[2], l1: p[0].distanceTo(p[1]), l2: p[1].distanceTo(p[2]), side: s === 'L' ? 1 : -1 };
}
const world = (b, q) => { b.parent.getWorldQuaternion(qa); b.quaternion.premultiply(qa.clone().invert().multiply(q).multiply(qa)); };
/** 每帧由 Actor 在动作和转头之后调：a.grip = { R|L: { t 手腕要到的地方, k 0..1, to, sp 每秒, lean 弯腰多少 } } */
export function grips(a, dt) {
  let on = false; for (const s of ['R', 'L']) {
    const g = a.grip[s]; if (!g) continue; g.k = g.to > g.k ? Math.min(g.to, g.k + dt * g.sp) : Math.max(g.to, g.k - dt * g.sp); if (!g.k && !g.to) { a.grip[s] = null; continue; } on = true; const r = armOf(a, s), k = smooth(g.k); if (!r || !k) continue; a.g.updateMatrixWorld(true); const yaw = a.g.rotation.y, sp = a.bone('spine');
    if (g.lean && sp) { r.up.getWorldPosition(A); D.copy(g.t).sub(A).setY(0).normalize(); world(sp, q1.setFromAxisAngle(E.set(D.z, 0, -D.x), g.lean * k)); sp.updateMatrixWorld(true); }
    r.up.getWorldPosition(A); r.fo.getWorldPosition(K); r.ha.getWorldPosition(F); T.copy(F).lerp(g.t, k); D.copy(T).sub(A); const d = clamp(Math.abs(r.l1 - r.l2) + .06, (r.l1 + r.l2) * .985, D.length()); D.normalize(); T.copy(A).addScaledVector(D, d);
    N.copy(K).sub(A); N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() > 1e-6) N.normalize(); const sn = Math.sin(yaw), cs = Math.cos(yaw); W.set(cs * r.side * .45 - sn * .25, -1, -sn * r.side * .45 - cs * .25); W.addScaledVector(D, -W.dot(D)).normalize(); N.lerp(W, k).normalize(); // 肘朝下、略朝外
    const x = (r.l1 * r.l1 - r.l2 * r.l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r.l1 * r.l1 - x * x)); C.copy(A).addScaledVector(D, x).addScaledVector(N, h);
    q1.setFromUnitVectors(E.copy(K).sub(A).normalize(), P.copy(C).sub(A).normalize()); E.copy(F).sub(K).applyQuaternion(q1).normalize(); q2.setFromUnitVectors(E, P.copy(T).sub(C).normalize());
    r.up.parent.getWorldQuaternion(qa); r.up.getWorldQuaternion(qb).premultiply(q1); r.fo.getWorldQuaternion(qc).premultiply(q1).premultiply(q2); r.up.quaternion.copy(qa.invert().multiply(qb)); r.fo.quaternion.copy(qb.invert().multiply(qc)); r.up.updateMatrixWorld(true);
  } if (!on) a.grip = null;
}
const hold = (a, s, t, o) => { const g = (a.grip ||= {})[s] ||= { t: V(), k: 0 }; g.t.copy(t); Object.assign(g, o); return g; };
const letGo = (a, s, sec) => { const g = a.grip?.[s]; if (g) { g.to = 0; g.sp = 1 / sec; } };
/** 东西 p 从 q0 的手里到 q 的手里。返回 false = 这两位伸不出手，照老办法办 */
export async function handover(st, p, q, ms) {
  const w = st.w, a = p.q?.actor, b = q.actor, sa = p.q?.hand, sb = q.hand; if (!a || sa === 'B' || sb === 'B' || (a === b && sa === sb) || !a.g.visible || !b.g.visible || p.o.parent !== st.bone(p.q)) return false; const ra = armOf(a, sa), rb = armOf(b, sb); if (!ra || !rb) return false;
  const S1 = V(), S2 = V(), M = V(), dir = V(), reach = (r) => (r.l1 + r.l2) * .97, sh = () => { ra.up.getWorldPosition(S1); rb.up.getWorldPosition(S2); return dir.copy(S2).sub(S1).length(); }, gap = () => sh() - reach(ra) - reach(rb) - 2 * PALM, self = a === b, sat = (c) => /^(sit|drink|write|play|kneel|fish|warm|lie|sleep|crouch|astride|ride|row)/.test(c.basePose) || c.mount || c.fly || c.path || c.g.parent !== w.scene;
  if (!self) {
    if (gap() > .25) { // 够不着：站着的那位先挪近小半步
      const L = gap() - .04, go = (m, o) => { if (sat(m)) return null; const dx = o.pos.x - m.pos.x, dz = o.pos.z - m.pos.z, d = Math.hypot(dx, dz), s = Math.min(L, 1.2, d - .7); if (s < .1) return null; const x = m.pos.x + dx / d * s, z = m.pos.z + dz / d * s; return Math.abs(w.heightAt(x, z) - m.pos.y) < .4 && w.clear(m.pos.x, m.pos.z, x, z, .2) ? m.walk([[x, z]]).then(() => m.faceTo(o.pos.x, o.pos.z)) : null; };
      const mv = go(a, b) || go(b, a); if (mv) await Promise.race([mv, st.tween(1600, () => 0)]); if (p.off || st.w !== w) return true;
    }
    for (const [m, o] of [[a, b], [b, a]]) if (!sat(m) && Math.abs(wrap(Math.atan2(o.pos.x - m.pos.x, o.pos.z - m.pos.z) - m.targetYaw)) > .5) m.faceTo(o.pos.x, o.pos.z);
  }
  const lean = self ? 0 : clamp(0, .42, (gap() + .02) / 2 / .38), out = Math.max(.36, ms * .7 / 1000), o1 = p.o, up = Q(), aim = (k) => { // 手心在中间碰头，低于肩一拃
    const len = sh(); if (self) { M.copy(S1).add(S2).multiplyScalar(.5).add(E.set(Math.sin(a.yaw) * .3, -.24, Math.cos(a.yaw) * .3)); dir.set(Math.cos(a.yaw) * ra.side * -1, 0, -Math.sin(a.yaw) * ra.side * -1); } else { const f = reach(ra) / (reach(ra) + reach(rb)); M.copy(S1).addScaledVector(dir, f); M.y -= clamp(0, .24, (1.25 - len) * .6 + .05); dir.setY(0).normalize(); }
    hold(a, sa, E.copy(M).addScaledVector(dir, -PALM), { to: 1, sp: 1 / out, lean }); hold(b, sb, E.copy(M).addScaledVector(dir, PALM), { to: 1, sp: 1 / out, lean }); if (!o1.userData.level && !p.off) { /* 端平了递 */ o1.parent.getWorldQuaternion(qa).invert(); o1.quaternion.slerp(qa.multiply(up), Math.min(1, k * .5)); }
  };
  up.setFromAxisAngle(E.set(0, 1, 0), new THREE.Euler().setFromQuaternion(o1.getWorldQuaternion(Q()), 'YXZ').y);
  try {
    await st.tween(out * 1000 + 90, aim); if (p.off || st.w !== w) return true;
    a.g.updateMatrixWorld(true); b.g.updateMatrixWorld(true); const x0 = o1.getWorldPosition(V()), r0 = o1.getWorldQuaternion(Q()); st.attach(p, q); const x1 = o1.position.clone(), r1 = o1.quaternion.clone(), h = o1.parent; h.updateWorldMatrix(true, false); h.worldToLocal(x0); r0.premultiply(h.getWorldQuaternion(Q()).invert()); o1.position.copy(x0); o1.quaternion.copy(r0);
    letGo(a, sa, .4); await st.tween(200, (k) => { if (p.off || o1.parent !== h) return; const g = b.grip?.[sb]; if (g) { sh(); g.to = 1; } const e = smooth(k); o1.position.lerpVectors(x0, x1, e); if (!o1.userData.level) o1.quaternion.slerpQuaternions(r0, r1, e); });
  } finally { letGo(a, sa, .4); letGo(b, sb, .45); }
  return true;
}
