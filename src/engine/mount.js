// 上马（@ride 人 马 up）：走到镫边、转身、扶鞍、踩镫、撑起来、跨过马背、落座。站着的那几步是走过去的，从扶鞍起由骑手那一层（beasts.js 的 Rider）一帧一帧摆，
// 最后一帧的臀、脚、朝向就是骑着的样子，所以接得上，中间没有第二个人影。中途撤场（@ride 人 none）直接落地，不留尾巴。
import * as THREE from 'three';
import { reach } from './gait.js';
import { reachArm } from './arms.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const SEAT = V(), HIP = V(), G = V(), T = V(), A = V(), H = V(), P = V(), UP = V(0, 1, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
/** 一共多久（秒）；各步的起止 */
export const LONG = 2.7; const HANDS = [0, .4], FOOT = [.35, .85], RISE = [.9, 1.45], SWING = [1.45, 2.1], SIT = [2.1, 2.5];
/** 哪一侧上：人现在站在马的哪边。返回镫边站脚的地方 */
export function beside(r, m) { const s = Math.sin(m.yaw), c = Math.cos(m.yaw), o = (r.pos.x - m.pos.x) * c - (r.pos.z - m.pos.z) * s >= 0 ? 1 : -1; return { o, x: m.pos.x + c * o * .66 - s * .02, z: m.pos.z - s * o * .66 - c * .02, yaw: m.yaw - o * 1.45 }; }
export class Climb {
  /** rd 骑手；o 从哪一侧上；rest 换姿势以前衣摆那几根骨头的朝向 */
  constructor(rd, o, rest) { const r = rd.r; this.rd = rd; this.o = o; this.t = 0; this.rest = rest; this.yaw = r.g.rotation.y; r.g.updateMatrixWorld(true); this.h0 = rd.hips.getWorldPosition(V()); this.ft = rd.legs.L.map((l) => ({ p: l.ft.getWorldPosition(V()), q: l.ft.getWorldQuaternion(new THREE.Quaternion()) })); }
  /** 返回 false = 骑稳了，往后归 Rider */
  step(dt, w, base) {
    const R = this.rd, { r, m } = R, o = this.o; this.t += dt; if (this.t >= LONG) { R.climb = null; r._lp = null; return false; } const t = this.t, y = m.g.rotation.y, s = Math.sin(y), c = Math.cos(y), k = r.msc || 1; r.fly = true; r._lp = null;
    const up = ss(...RISE, t), over = ss(...SWING, t), sit = ss(...SIT, t), turn = ss(RISE[0] + .15, SWING[1], t), yaw = this.yaw + wrap(y - this.yaw) * turn; r.yaw = r.targetYaw = yaw; base.call(r, dt, w); if (!r.root) return true; r.g.rotation.y = yaw; m.g.updateMatrixWorld(true); r.g.updateMatrixWorld(true);
    // 臀：站着 → 踩着镫直起来（人在鞍侧）→ 挪到鞍上方 → 坐下去
    R.seat.getWorldPosition(SEAT); SEAT.y += .085 * k + R.up; const at = (side, y1, z1, out) => out.set(SEAT.x + c * side + s * z1, SEAT.y + y1, SEAT.z - s * side + c * z1); at(o * .34, .27 * k, -.02, T); HIP.copy(this.h0).lerp(T, up); HIP.y -= .07 * Math.sin(Math.PI * ss(FOOT[0], RISE[0] + .3, t)); /* 蹬之前先沉一下 */ at(0, .17 * k, 0, T); HIP.lerp(T, over); HIP.y += .05 * Math.sin(Math.PI * over); HIP.lerp(SEAT, sit);
    R.hips.getWorldPosition(A); r.g.position.add(T.subVectors(HIP, A)); r.g.updateMatrixWorld(true);
    // 身子往马那边俯
    const lean = .3 * ss(HANDS[0], RISE[0], t) * (1 - ss(SWING[0] + .2, SIT[1], t)) + .16 * Math.sin(Math.PI * over), sp = r.bone('spine'); if (sp && lean > .004) { const f = over > .3 ? 1 : 0; T.set(-c * o, 0, s * o).multiplyScalar(1 - turn).add(P.set(s, 0, c).multiplyScalar(turn)).normalize(); H.set(T.z, 0, -T.x); for (const [b, a] of [[sp, lean], [r.bone('neck'), -lean * .5]]) { if (!b) continue; q0.setFromAxisAngle(H, a); b.parent.getWorldQuaternion(q1); q2.copy(q1).invert(); b.quaternion.premultiply(q2.multiply(q0).multiply(q1)); b.updateMatrixWorld(true); } void f; }
    // 衣摆：站着时垂着，跨上去才撑开
    const open = ss(RISE[0] + .2, SIT[1], t); for (const [b, q] of this.rest) b.quaternion.copy(q0.copy(q).slerp(b.quaternion, open));
    // 脚：靠马的那只先进镫；另一只蹬地、跟着起来，从马屁股上头绕过去，落进那边的镫
    const n = o > 0 ? 0 : 1, iron = (i, out) => { const q = i ? -1 : 1; if (R.iron) { R.st[i].localToWorld(out.copy(R.loc[i]).divide(R.st[i].getWorldScale(P))); out.y += .085 * k; out.x -= s * .05; out.z -= c * .05; return out; } return at(q * .3, -.52 * k, .12, out); };
    R.legs.L.forEach((l, i) => {
      const q = i ? -1 : 1, F = this.ft[i], fin = q1.setFromAxisAngle(UP, y + q * .22).multiply(R.f0[i]).clone(); let turnK;
      if (i === n) { const e = ss(...FOOT, t); iron(i, G); T.copy(F.p).lerp(G, e); T.y += .16 * Math.sin(Math.PI * e); T.addScaledVector(P.set(c * o, 0, -s * o), .1 * Math.sin(Math.PI * e)); turnK = e * (1 - .6 * (1 - turn)); }
      else { const hang = A.copy(HIP).add(P.set(c * o * .1 - s * .12, -(l.l1 + l.l2) * .93, -s * o * .1 - c * .12)), lift = ss(RISE[0] + .12, RISE[1], t); T.copy(F.p).lerp(hang, lift); if (over > 0) { /* 三段弯路：往后抬高、过马臀、往前落镫 */ iron(i, G); const a = T.clone(), b = at(o * .30, .16, -.62, V()), d = at(-o * .40, .12, -.5, V()), u = 1 - over; T.copy(a).multiplyScalar(u * u * u).addScaledVector(b, 3 * u * u * over).addScaledVector(d, 3 * u * over * over).addScaledVector(G, over * over * over); T.y += .1 * Math.sin(Math.PI * over); } turnK = over; }
      q0.copy(F.q).slerp(fin, turnK); H.set(Math.sin(yaw), .25, Math.cos(yaw)).addScaledVector(P.set(c, 0, -s), q * .35 * turn); const Q = q0.clone(); reach(l, T, Q, H);
    });
    // 手：近马头的按鞍桥，另一只搭鞍后；跨腿时后头那只让开，挪到前头来；坐下以后去拿缰
    const near = o > 0 ? 'L' : 'R', far = o > 0 ? 'R' : 'L', kh = ss(...HANDS, t) * (1 - ss(SIT[0] + .15, LONG, t)), move = ss(SWING[0] - .1, SWING[0] + .3, t); at(o * .05, .13, .25, T); reachArm(r, near, T, kh); at(o * .10, .10, -.2, T).lerp(at(-o * .07, .13, .23, A), move); reachArm(r, far, T, kh); R.hold = R.rh = 0;
    return true;
  }
}
