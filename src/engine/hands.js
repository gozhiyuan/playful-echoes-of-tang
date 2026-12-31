// 手和东西：递到别人手里（handover）、搁到桌上（setdown）、从桌上拿起来（fetch）。都是一个办法：
// 先算好那样东西在世界里该在哪儿，再照它在手里的握法倒推手腕的位置和朝向，手去就它；东西一直跟着手，换手的那一刻不挪地方，接稳了递的人才松开。
// 只认语义骨名，换模型照用。剧本写 @pass 或 @prop 名 to 人/R 就行，不用自己摆手。
import * as THREE from 'three';
import { gripped, guess, gripOf, facing } from './holds.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), smooth = (t) => t * t * (3 - 2 * t), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const A = V(), K = V(), F = V(), T = V(), C = V(), D = V(), E = V(), P = V(), N = V(), W = V(), qa = Q(), qb = Q(), qc = Q(), q1 = Q(), q2 = Q();
export const PALM = .1; // 腕到手心
/** 一只胳膊；骨架里没有就是 null（猫、鸟、远处的低模） */
export function armOf(a, s) {
  const m = a._arms ||= {}; if (m[s] !== undefined) return m[s]; const b = ['upperarm_', 'forearm_', 'hand_'].map((n) => a.bone?.(n + s)); if (b.some((x) => !x)) return m[s] = null; a.g.updateMatrixWorld(true); const p = b.map((x) => x.getWorldPosition(V()));
  return m[s] = { up: b[0], fo: b[1], ha: b[2], l1: p[0].distanceTo(p[1]), l2: p[1].distanceTo(p[2]), side: s === 'L' ? 1 : -1 };
}
const world = (b, q) => { b.parent.getWorldQuaternion(qa); b.quaternion.premultiply(qa.clone().invert().multiply(q).multiply(qa)); };
/** 每帧由 Actor 在动作和转头之后调：a.grip = { R|L: { t 手腕要到的地方, k 0..1, to, sp 每秒, lean 弯腰多少 } }
 *  也可以写 { p 东西的原点要到的地方, off 东西在手骨里的位置, q 手骨的朝向 }，手腕在哪儿自己倒推 */
export function grips(a, dt) {
  let on = false, bent = 0; for (const s of ['R', 'L']) {
    const g = a.grip[s]; if (!g) continue; g.k = g.to > g.k ? Math.min(g.to, g.k + dt * g.sp) : Math.max(g.to, g.k - dt * g.sp); if (!g.k && !g.to) { a.grip[s] = null; continue; } on = true; const r = armOf(a, s), k = smooth(g.k); if (!r || !k) continue; a.g.updateMatrixWorld(true); const yaw = a.g.rotation.y, sp = a.bone('spine'), aim = g.p || g.t;
    if (g.most && sp) { /* 弯多少看差多少：动作里身子前后晃，手也不离开那样东西 */ r.up.getWorldPosition(A); if (g.p) { r.ha.getWorldQuaternion(qh); if (g.q) qh.copy(g.q); G.copy(g.off).multiplyScalar(r.ha.getWorldScale(F).x).applyQuaternion(qh); G.subVectors(g.p, G); } else G.copy(g.t); const R = (r.l1 + r.l2) * .965, y = A.y - G.y, m = Math.hypot(G.x - A.x, G.z - A.z) - Math.sqrt(Math.max(.01, R * R - y * y)), l = clamp(g.lean0 || 0, g.most, m / BACK); g.lean = (g.lean || 0) + (l - (g.lean || 0)) * (1 - Math.exp(-dt * 10)); }
    if (g.lean > bent && sp) { const l = g.lean - bent; bent = g.lean; r.up.getWorldPosition(A); D.copy(aim).sub(A).setY(0).normalize(); world(sp, q1.setFromAxisAngle(E.set(D.z, 0, -D.x), l * k)); sp.updateMatrixWorld(true); const nk = a.bone('neck'); if (nk) { world(nk, q1.setFromAxisAngle(E, -l * k * .55)); nk.updateMatrixWorld(true); } /* 腰弯下去，头还抬着看人 */ }
    if (g.p) { r.ha.getWorldQuaternion(qh); if (g.q) qh.slerp(g.q, k); G.copy(g.off).multiplyScalar(r.ha.getWorldScale(F).x).applyQuaternion(qh); G.subVectors(g.p, G); } else G.copy(g.t);
    r.up.getWorldPosition(A); r.fo.getWorldPosition(K); r.ha.getWorldPosition(F); T.copy(F).lerp(G, k); D.copy(T).sub(A); const d = clamp(Math.abs(r.l1 - r.l2) + .06, (r.l1 + r.l2) * .985, D.length()); D.normalize(); T.copy(A).addScaledVector(D, d);
    N.copy(K).sub(A); N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() > 1e-6) N.normalize(); const sn = Math.sin(yaw), cs = Math.cos(yaw); W.set(cs * r.side * .45 - sn * .25, -1, -sn * r.side * .45 - cs * .25); W.addScaledVector(D, -W.dot(D)).normalize(); N.lerp(W, k).normalize(); // 肘朝下、略朝外
    const x = (r.l1 * r.l1 - r.l2 * r.l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r.l1 * r.l1 - x * x)); C.copy(A).addScaledVector(D, x).addScaledVector(N, h);
    q1.setFromUnitVectors(E.copy(K).sub(A).normalize(), P.copy(C).sub(A).normalize()); E.copy(F).sub(K).applyQuaternion(q1).normalize(); q2.setFromUnitVectors(E, P.copy(T).sub(C).normalize());
    r.up.parent.getWorldQuaternion(qa); r.up.getWorldQuaternion(qb).premultiply(q1); r.fo.getWorldQuaternion(qc).premultiply(q1).premultiply(q2); r.up.quaternion.copy(qa.invert().multiply(qb)); r.fo.quaternion.copy(qb.invert().multiply(qc)); r.up.updateMatrixWorld(true);
    if (g.q) { r.fo.getWorldQuaternion(qa); r.ha.quaternion.copy(qa.invert().multiply(qh)); r.ha.updateMatrixWorld(true); }
  } if (!on) a.grip = null;
}
const G = V(), qh = Q(), UP = V(0, 1, 0), wpos = (b) => b.getWorldPosition(V()), wrot = (b) => b.getWorldQuaternion(Q());
export const hold = (a, s, t, o) => { const g = (a.grip ||= {})[s] ||= { t: V(), k: 0 }; if (t) { g.t.copy(t); g.p = g.q = null; } Object.assign(g, o); return g; };
export const letGo = (a, s, sec) => { const g = a.grip?.[s]; if (g) { g.to = 0; g.sp = 1 / sec; } };
const SITS = /^(sit|drink|write|play|kneel|fish|warm|lie|sleep|crouch|astride|ride|row)/;
/** 这位能不能挪步 */
const fixed = (c, w) => SITS.test(c.basePose) || c.mount || c.fly || c.path || c.g.parent !== w.scene;
/** 东西 p 在 act 这只手里：off 原点在手骨里的位置，quat 朝向，grip 握点在东西上的位置（米） */
function inHand(p, act, s) {
  const h = act.hands?.[s], ws = act.bone('hand_' + s).getWorldScale(V()).x || 1, sc = (p.scale || 1) / ws; if (h && (gripped(p.model) || !p.paper && guess(p.model, p.o))) { const g = gripOf(h, p.model, sc); return { off: g.pos.clone(), quat: g.quat.clone(), grip: V(...g.G.grip).multiplyScalar(g.sc * ws), G: g.G, curl: g.curl, h }; }
  return { off: V(0, -.07 / ws, .03 / ws), quat: Q(), grip: V(), G: {}, curl: null, h };
}
const mir = (s, v) => s === 'L' ? [-v[0], v[1], v[2]] : v, EASY = { f: [.38, .06, .92], t: [-.92, .12, .38] };
/** 手朝 yaw 那边伸出去、把东西端正时，手骨该是什么朝向 */
function wrist(I, s, yaw, pose) { if (!I.h) return null; const a = pose || I.G.arm || EASY, q = Q().setFromAxisAngle(UP, yaw).multiply(facing(I.h, mir(s, a.f), mir(s, a.t))); if (I.G.aim === 'level' && !pose) { const u = V(0, 1, 0).applyQuaternion(I.quat).applyQuaternion(q), t = Q().setFromUnitVectors(u, UP), an = 2 * Math.acos(Math.min(1, Math.abs(t.w))); if (an > 1.1) t.slerp(Q(), 1 - 1.1 / an); q.premultiply(t); } return q; }
/** 东西的外框（它自己的坐标，米） */
function boxOf(o, sc) { const B = new THREE.Box3(), m = new THREE.Matrix4(), b = new THREE.Box3(); o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(); o.traverse((c) => { const t = [c.material].flat()[0]; if (!c.isMesh || !c.geometry || t?.blending === THREE.AdditiveBlending) return; if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); B.union(b.copy(c.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, c.matrixWorld))); }); return B.isEmpty() ? null : { S: B.getSize(V()).multiplyScalar(sc), C: B.getCenter(V()).multiplyScalar(sc), lo: B.min.clone().multiplyScalar(sc) }; }
const BACK = .42; // 腰到肩，米：弯 θ 能往前多够 BACK·sinθ
/** 东西 p 从 q0 的手里到 q 的手里。返回 false = 这两位伸不出手，照老办法办 */
export async function handover(st, p, q, ms) {
  const w = st.w, a = p.q?.actor, b = q.actor, sa = p.q?.hand, sb = q.hand; if (!a || sa === 'B' || sb === 'B' || (a === b && sa === sb) || !a.g.visible || !b.g.visible || p.o.parent !== st.bone(p.q)) return false; const ra = armOf(a, sa), rb = armOf(b, sb); if (!ra || !rb) return false; if (a === b) return swap(st, p, q, ms);
  const body = p.body; p.body = 0; const o = p.o, S1 = V(), S2 = V(), dir = V(), gone = () => p.off || st.w !== w || p.o !== o, L = (r) => (r.l1 + r.l2) * .97 + .03, sh = () => { ra.up.getWorldPosition(S1); rb.up.getWorldPosition(S2); return dir.copy(S2).sub(S1).setY(0).length(); };
  /** 碰头的高度：矮的那位的胸口；一个站一个坐，就抬高一点，谁也不用趴下去 */
  const high = () => Math.min(S1.y, S2.y) - clamp(-.35, .24, Math.min(.24 - Math.abs(S1.y - S2.y) * .58, .36 - Math.abs(S1.y - S2.y))), flat = (r, S, y) => Math.sqrt(Math.max(.03, L(r) ** 2 - (S.y - y) ** 2)), short = () => { const d = sh(), y = high(); return d - flat(ra, S1, y) - flat(rb, S2, y); };
  for (const m of [a, b]) if (m._arm) m._arm.on = false; // 先前搁在别处的手收回来
  if (short() > .03) { // 够不着：站着的那位先挪近一步
    const go = (m, x) => { if (fixed(m, w)) return null; const dx = x.pos.x - m.pos.x, dz = x.pos.z - m.pos.z, d = Math.hypot(dx, dz), s = Math.min(short() + .1, 1.4, d - .62); if (s < .1) return null; for (const k of [s, s * .6]) { const X = m.pos.x + dx / d * k, Z = m.pos.z + dz / d * k; if (Math.abs(w.heightAt(X, Z) - m.pos.y) < .4 && (w.clear(m.pos.x, m.pos.z, X, Z, .2) || !w.blocked(X, Z, .12))) return m.walk([[X, Z]]).then(() => m.faceTo(x.pos.x, x.pos.z)); } return null; };
    const mv = go(a, b) || go(b, a); if (mv) await Promise.race([mv, st.tween(1500, () => 0)]); if (gone()) return true;
  }
  const inch = (m, x) => { const s = Math.min(.45, short() - .3), dx = x.pos.x - m.pos.x, dz = x.pos.z - m.pos.z, d = Math.hypot(dx, dz) || 1; if (s < .06 || !/^(sit|kneel|warm)$/.test(m.basePose) || m.mount || m.path || m.g.parent !== w.scene || d - s < .7) return null; const X = m.pos.x + dx / d * s, Z = m.pos.z + dz / d * s; if (w.blocked(X, Z, .1) && !w.blocked(m.pos.x, m.pos.z, .1)) return null; const x0 = m.pos.x, z0 = m.pos.z; return st.tween(420, (k) => { if (gone()) return; const e = smooth(k); m.pos.x = x0 + (X - x0) * e; m.pos.z = z0 + (Z - z0) * e; }); }; // 坐着的两位隔得远：往前挪一挪
  { const mv = inch(a, b); if (mv) await mv; const m2 = !gone() && inch(b, a); if (m2) await m2; if (gone()) return true; }
  for (const [m, x] of [[a, b], [b, a]]) if (!fixed(m, w) && Math.abs(wrap(Math.atan2(x.pos.x - m.pos.x, x.pos.z - m.pos.z) - m.targetYaw)) > .5) m.faceTo(x.pos.x, x.pos.z);
  if (gone() || o.parent !== st.bone(p.q)) return true; if (body && a.pose !== 'give') a.once('give', { sec: 1.5 });
  const Ia = inHand(p, a, sa), Ib = inHand(p, b, sb); Ia.off.copy(o.position); const box = boxOf(o, p.scale || 1), out = clamp(.42, .75, ms * 1.5 / 1000), D0 = sh(), y = high(), fa = flat(ra, S1, y), fb = flat(rb, S2, y); dir.normalize(); const yaw = Math.atan2(dir.x, dir.z), miss = Math.max(0, D0 - fa - fb), la = clamp(.3, .42, miss * .55 / BACK + .15), lb = clamp(.27, .36, miss * .45 / BACK + .15);
  const M = V().copy(S1).addScaledVector(dir, D0 * fa / (fa + fb)).setY(y), base = b.g.getWorldPosition(V()); M.sub(base); // 记成离接的人多远：船晃、马走，碰头的地方跟着走
  const qA = wrist(Ia, sa, yaw), qB = wrist(Ib, sb, yaw + Math.PI), oa = (qA || wrot(ra.ha)).clone().multiply(qA ? Ia.quat : o.quaternion), ob = (qB || wrot(rb.ha)).clone().multiply(Ib.quat);
  /** 东西原点离握点：两边各握各的一头（纸、碗）就对原点；握的是同一头（灯笼杆、竿）就对握点 */
  const long = box ? ['x', 'y', 'z'].reduce((m, k) => box.S[k] > box.S[m] ? k : m, 'x') : 'y', side = V().copy(Ia.grip).sub(box?.C || Ia.grip); side[long] = 0; const ends = box && box.S[long] > .3 && Math.abs(V(...['x', 'y', 'z'].map((k) => k === long ? 1 : 0)).applyQuaternion(oa).y) < .7, ga = Ia.grip.clone().applyQuaternion(oa), gb = Ib.grip.clone().applyQuaternion(ob), ta = V(), tb = V(); if (ends) { ta.copy(ga).negate(); tb.copy(gb).negate(); } else { ta.set(0, -ga.y, 0); tb.copy(ta); }
  /** 两只手挤在一处：接的手顺着东西让开一拃，接过去再滑回来；东西短就各托一边 */
  const palm = (I, qh, t, r) => { const s = r.ha.getWorldScale(V()).x; return I.h && qh ? I.h.F.clone().multiplyScalar(.075 * I.h.k).addScaledVector(I.h.N, .01 * I.h.k).sub(I.off).multiplyScalar(s).applyQuaternion(qh).add(t) : null; }, pa = palm(Ia, qA, ta, ra), pb = palm(Ib, qB, tb, rb); let slip = 0; if (pa && pb && pa.distanceTo(pb) < .085) { const ax = V(); ax[long] = 1; ax.applyQuaternion(oa); if (box && box.S[long] > .17) { const at = Ia.grip[long] - box.lo[long], room = box.S[long] - at; tb.addScaledVector(ax, slip = room > .1 ? .085 : -Math.min(.085, at)); } else tb.addScaledVector(dir, slip = .035); }
  const T = V(), aim = () => { b.g.getWorldPosition(base); T.copy(M).add(base); };
  if (Ib.h) { Ib.h.want = null; }
  try {
    await st.tween(out * 1000 + 60, (k) => { if (gone()) return; aim(); hold(a, sa, null, { p: V().copy(T).add(ta), off: Ia.off, q: qA, to: 1, sp: 1 / out, lean0: .04, most: la }); if (k > .1) hold(b, sb, null, { p: V().copy(T).add(tb), off: Ib.off, q: qB, to: 1, sp: 1 / (out * .88), lean0: .03, most: lb }); });
    const both = () => { aim(); a.grip?.[sa]?.p?.copy(T).add(ta); b.grip?.[sb]?.p?.copy(T).add(tb); }; if (gone()) return true;
    await st.tween(110, () => { both(); if (Ib.h && !Ib.h.obj) Ib.h.want = Ib.curl; }); if (gone() || o.parent !== st.bone(p.q)) return true; // 两只手都在上头
    a.g.updateMatrixWorld(true); b.g.updateMatrixWorld(true); const x0 = o.getWorldPosition(V()), r0 = o.getWorldQuaternion(Q()), ha = a.hands?.[sa]; st.attach(p, q); const x1 = o.position.clone(), r1 = o.quaternion.clone(), h = o.parent, lv = !!o.userData.level; h.updateWorldMatrix(true, false); h.worldToLocal(x0); r0.premultiply(h.getWorldQuaternion(Q()).invert()); o.position.copy(x0); o.quaternion.copy(r0);
    const slide = (k) => { if (gone() || o.parent !== h) return; const e = smooth(k); o.position.lerpVectors(x0, x1, e); if (!lv) o.quaternion.slerpQuaternions(r0, r1, e); };
    await st.tween(130, (k) => { both(); if (ha && !ha.obj) ha.want = Ia.curl; slide(k * .3); }); letGo(a, sa, .42); if (ha && !ha.obj) ha.want = null; // 接稳了，递的人才松手
    await st.tween(clamp(190, 330, 150 + r0.angleTo(r1) * 70 + Math.abs(slip) * 900), (k) => { aim(); T.addScaledVector(dir, .07 * smooth(k)); b.grip?.[sb]?.p?.copy(T).add(tb); slide(.3 + k * .7); }); slide(1);
  } finally { letGo(a, sa, .42); letGo(b, sb, .5); }
  return true;
}
/** 自己左手倒右手 */
async function swap(st, p, q, ms) {
  const w = st.w, a = p.q.actor, sa = p.q.hand, sb = q.hand, ra = armOf(a, sa), rb = armOf(a, sb), S1 = V(), S2 = V(), M = V(), dir = V(), out = Math.max(.36, ms * .7 / 1000), o = p.o, up = Q(), aim = (k) => { ra.up.getWorldPosition(S1); rb.up.getWorldPosition(S2); M.copy(S1).add(S2).multiplyScalar(.5).add(E.set(Math.sin(a.yaw) * .3, -.24, Math.cos(a.yaw) * .3)); dir.set(Math.cos(a.yaw) * ra.side * -1, 0, -Math.sin(a.yaw) * ra.side * -1); hold(a, sa, E.copy(M).addScaledVector(dir, -PALM), { to: 1, sp: 1 / out, lean: 0 }); hold(a, sb, E.copy(M).addScaledVector(dir, PALM), { to: 1, sp: 1 / out, lean: 0 }); if (!o.userData.level && !p.off) { o.parent.getWorldQuaternion(qa).invert(); o.quaternion.slerp(qa.multiply(up), Math.min(1, k * .5)); } };
  up.setFromAxisAngle(E.set(0, 1, 0), new THREE.Euler().setFromQuaternion(o.getWorldQuaternion(Q()), 'YXZ').y);
  try { await st.tween(out * 1000 + 90, aim); if (p.off || st.w !== w) return true; await take(st, p, q, 200); } finally { letGo(a, sa, .4); letGo(a, sb, .45); }
  return true;
}
/** 换到 q 的手里，世界里不挪地方，ms 毫秒里滑到握法上 */
async function take(st, p, q, ms) { const o = p.o, w = st.w; q.actor.g.updateMatrixWorld(true); const x0 = o.getWorldPosition(V()), r0 = o.getWorldQuaternion(Q()); st.attach(p, q); const x1 = o.position.clone(), r1 = o.quaternion.clone(), h = o.parent, lv = !!o.userData.level; h.updateWorldMatrix(true, false); h.worldToLocal(x0); r0.premultiply(h.getWorldQuaternion(Q()).invert()); o.position.copy(x0); o.quaternion.copy(r0); await st.tween(ms, (k) => { if (p.off || st.w !== w || o.parent !== h) return; const e = smooth(k); o.position.lerpVectors(x0, x1, e); if (!lv) o.quaternion.slerpQuaternions(r0, r1, e); }); }
/** 手从肩出发够不够得着 X；够得着返回要弯多少腰，够不着返回 -1 */
function within(act, s, X, max = .4) { const r = armOf(act, s); if (!r) return -1; r.up.getWorldPosition(A); const y = A.y - X.y, d = Math.hypot(X.x - A.x, X.z - A.z), R = r.l1 + r.l2 + .06; if (y > R * .97 + .1 || y < -.35) return -1; const m = d - Math.sqrt(Math.max(.02, R * R - y * y)); if (m > BACK * Math.sin(max) + .02) return -1; const f = Math.atan2(X.x - act.pos.x, X.z - act.pos.z); return Math.abs(wrap(f - act.yaw)) > 1.5 && d > .3 ? -1 : clamp(.03, max, m / BACK); }
const DOWN = { f: [.3, -.3, .9], t: [.95, 0, -.32] }; // 掌心朝下
/** 把手里的东西搁到 X（世界坐标，东西的原点），朝向 yaw。手带着它去，搁稳了手才抬起来。返回 false = 够不着，照老办法办 */
export async function setdown(st, p, X, yaw, ms) {
  const w = st.w, a = p.q?.actor, s = p.q?.hand, o = p.o; if (!a || !/[RL]/.test(s) || p.paper || !a.g.visible || a.path || a.act?.paused || o.parent !== st.bone(p.q) || a.beast) return false; const at = V(X.x, X.y, X.z), lean = within(a, s, at); if (lean < 0) return false;
  if (a._arm) a._arm.on = false; const I = inHand(p, a, s), h = a.hands?.[s], box = boxOf(o, p.scale || 1), small = h && box && I.G.sd && I.G.arm?.t[0] < -.8 && box.S.y < .1, face = Math.atan2(at.x - a.pos.x, at.z - a.pos.z), out = clamp(.34, .7, ms / 1000 + .12), qr = Q().setFromAxisAngle(UP, yaw), off = o.position.clone(), off0 = off.clone(), q = small ? wrist(I, s, face, DOWN) : wrist(I, s, face), r0 = o.quaternion.clone(), ws = armOf(a, s).ha.getWorldScale(V()).x; if (small) off.copy(h.F).multiplyScalar(.075 * h.k).addScaledVector(h.N, .02 * h.k).sub(box.C.clone().setY(box.lo.y + box.S.y).applyQuaternion(qr).applyQuaternion(q.clone().invert()).multiplyScalar(1 / ws)); // 小东西扣在掌心底下，手一抬就露出来
  const gone = () => p.off || st.w !== w || o.parent !== st.bone(p.q);
  try {
    await st.tween(out * 1000 + 30, (k) => { if (gone()) return; const e = smooth(k); hold(a, s, null, { p: V().copy(at).add(E.set(0, .09 * (1 - smooth(clamp(0, 1, (k - .6) / .4))), 0)), off, q, to: 1, sp: 1 / (out * .8), lean0: .03, most: lean + .12 }); if (small) o.position.lerpVectors(off0, off, e); if (!o.userData.level || small) { o.parent.getWorldQuaternion(qb).invert().multiply(qr); o.quaternion.slerp(qb, e * e); } });
    if (gone()) return p.off || st.w !== w; const x0 = o.getWorldPosition(V()), q0 = o.getWorldQuaternion(Q()); st.attach(p, X); o.position.copy(x0); o.quaternion.copy(q0); const q1 = Q().setFromAxisAngle(UP, (X.yaw || 0) + (p.rot || 0)); if (h) h.want = I.curl; await st.tween(90, (k) => { if (p.off || p.q) return; o.position.lerpVectors(x0, at, k); o.quaternion.slerpQuaternions(q0, q1, k); });
  } finally { if (h && !h.obj) h.want = null; letGo(a, s, .4); }
  return true;
}
/** 从桌上（或别处）拿起来：手先到，再离开桌面 */
export async function fetch(st, p, q, ms) {
  const w = st.w, a = q.actor, s = q.hand, o = p.o; if (p.q || !/[RL]/.test(s) || p.paper || !a.g?.visible || a.path || a.beast || o.parent !== w.scene || !st.bone(q)) return false; const at = o.getWorldPosition(V()); const free = !fixed(a, w), up = at.y - a.pos.y; if (up < .3 && !SITS.test(a.basePose)) return false; /* 地上的东西得弯腰捡，剧本自己写 */ if (free && Math.hypot(at.x - a.pos.x, at.z - a.pos.z) > 1.6) return false;
  const low = free && up < .62 && !SITS.test(a.pose); let lean = .3; if (low) { /* 矮桌：跪下去拿 */ a.faceTo(at.x, at.z); a._once?.(); a.play('kneel'); await st.tween(300, () => 0); if (p.off || st.w !== w || p.q || a.path) return true; } else lean = within(a, s, at); if (lean < 0) return false; const rise = () => { if (low && a.pose === 'kneel' && !a.path) a.play(a.basePose); };
  if (a._arm) a._arm.on = false; const I = inHand(p, a, s), h = a.hands?.[s], face = Math.atan2(at.x - a.pos.x, at.z - a.pos.z), qw = wrist(I, s, face), out = clamp(.34, .6, ms / 1000 + .1); if (h) h.want = null;
  try { await st.tween(out * 1000 + 30, () => { if (!p.off) hold(a, s, null, { p: at, off: I.off, q: qw, to: 1, sp: 1 / (out * .9), lean0: .03, most: lean + .12 }); }); if (p.off || st.w !== w || p.q) return true; await take(st, p, q, 160); } finally { letGo(a, s, .45); rise(); }
  return true;
}
