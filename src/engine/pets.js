// 伸手摸一摸：马、驴、鹿、猫。走到边上，手掌真的贴着毛顺过去，掌心照着皮肉的弧度走；它有它的反应，头几回和后来不一样。
// 剧情没用着它、背上没人、它没在走路的时候才能摸。摸过几回记在 flags['t_pet_'+种类]，剧情里可以直接写条件。
import * as THREE from 'three';
import { armFor, bend, facing, turnTo } from './holds.js';
import { finger, HAND_POSE as H } from './fingers.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, soft = (r, dt) => 1 - Math.exp(-r * dt);
/** 沿哪两根骨头之间顺、往哪边贴（模型朝 +z，左手边是 +x）；says 第一回、第二回……说完了轮着来 */
const KIND = {
  horse: { label: '摸摸马脖子', from: 'neck2', to: 'neck', side: 1, r: 2.1, act: ['alert', 'nod', 'nod', 'toss'], says: ['皮底下有一根筋，跳了一下。是热的。', '它把头低了低。行，够得着了。', '它往你袖子里闻了闻。没有吃的。', '鬃毛比看着硬。', '你停手，它拿鼻子拱了你一下。'] },
  donkey: { label: '摸摸驴', from: 'neck2', to: 'neck', side: 1, r: 1.9, shy: 1, act: ['shake', 'nod', 'nod'], says: ['驴把头扭开了。', '这回没躲。耳朵还是背着的。', '它往你手上靠了靠，装作没靠。', '驴毛里全是灰。你拍了两下，灰更多了。'] },
  deer: { label: '伸手', from: 'neck2', to: 'neck', side: 1, r: 1.9, shy: 2, act: ['alert', 'alert', 'nod'], says: ['它看着你的手。手里没有东西。', '它没跑，也没过来。', '它让你碰了一下。毛是顺着长的。'] },
  cat: { from: 'neck', to: 'hips', side: 0, r: 1.5 },
}, TAG = { horse: '摸马', donkey: '摸驴', deer: '摸鹿' };
export const petFlag = (kind) => 't_pet_' + kind;
/** 从 from 到 to 的一条线，投到皮上：每个点记住长在哪根骨头上，动起来跟着走。side ±1 左右侧，0 背上 */
export function track(root, from, to, side, n = 7) {
  let best = null; root.traverse((o) => { if (o.isSkinnedMesh && (!best || o.geometry.attributes.position.count > best.geometry.attributes.position.count)) best = o; }); if (!best) return null;
  const K = '_trk' + from + (side?.isVector3 ? side.toArray() : side), G = best.geometry; if (G.userData[K]) return bindTo(best, G.userData[K]);
  const pos = G.attributes.position, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, S = best.skeleton, at = (name) => { const i = S.bones.findIndex((b) => b.name === name); return i < 0 ? null : V().setFromMatrixPosition(S.boneInverses[i].clone().invert()); }, a = at(from), b = at(to); if (!a || !b) return null;
  const d = b.clone().sub(a), L = d.length(); d.normalize(); const P = [], p = V(), q = V(), R = Array.from({ length: n }, () => ({ s: -1e9, i: -1 })), N = side?.isVector3 ? side.clone() : side ? V(side, 0, 0) : V(0, 1, 0);
  for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i).applyMatrix4(best.bindMatrix); q.subVectors(p, a); const t = q.dot(d) / L; if (t < -.2 || t > 1.2) continue; q.addScaledVector(d, -t * L); const h = q.dot(N), off = Math.sqrt(Math.max(0, q.lengthSq() - h * h)); if (h <= 0) continue; for (let k = 0; k < n; k++) { const dt = Math.abs(t - k / (n - 1)) * L, s = h - off * 1.5 - dt * 2.2; if (s > R[k].s) { R[k].s = s; R[k].i = i; } } }
  for (const r of R) { if (r.i < 0) continue; let j = 0; for (let c = 1; c < 4; c++) if (sw.getComponent(r.i, c) > sw.getComponent(r.i, j)) j = c; const bi = si.getComponent(r.i, j), M = S.boneInverses[bi]; p.fromBufferAttribute(pos, r.i).applyMatrix4(best.bindMatrix); P.push({ bi, p: p.clone().applyMatrix4(M), n: N.clone().transformDirection(M) }); }
  if (P.length < 3) return null; G.userData[K] = P; return bindTo(best, P);
}
function bindTo(mesh, P) { const B = mesh.skeleton.bones, a = V(), b = V(); return { at(u, out, nrm) { const x = Math.max(0, Math.min(.9999, u)) * (P.length - 1), i = Math.floor(x), k = x - i; out.copy(P[i].p).applyMatrix4(B[P[i].bi].matrixWorld); a.copy(P[i + 1].p).applyMatrix4(B[P[i + 1].bi].matrixWorld); out.lerp(a, k); nrm?.copy(b.copy(P[i].n).transformDirection(B[P[i].bi].matrixWorld)); return out; } }; }
const kindOf = (a) => KIND[a.kind || a.model] ? a.kind || a.model : null;
/** 跟前有没有能摸的；game.proximity 问 */
export function petting(g, cand) {
  const w = g.world, me = g.pl; if (w.scroll || g._petting || me.mount || me.fly) return; const p = me.pos;
  for (const [id, a] of w.actors) { const k = a.beast && kindOf(a); if (!k || k === 'cat' || a.entry?.talk || a.rider || a.path || a.fly || !a.g.visible || !w.here(a) || a.basePose !== 'idle') continue; const d = Math.hypot(a.pos.x - p.x, a.pos.z - p.z); if (d > 3.4) continue; const b = a.bone('neck'); if (!b) continue; b.getWorldPosition(T); const e = Math.hypot(T.x - p.x, T.z - p.z); if (Math.abs(a.pos.y - p.y) < 1) cand(e, KIND[k].r, { label: KIND[k].label, kind: 'cat', at: a.pos, run: () => pet(g, a, k) }); }
}
const T = V(), N = V(), F = V(), W = V(), X = V(), th = V(), FP = [V(), V(), V(), V()], q0 = new THREE.Quaternion(), q1 = q0.clone(), q2 = q0.clone();
const free = (h) => h && !h.item && !h.want;
/** 走过去、伸手、顺两把、收手。推摇杆就走，随时放开 */
export async function pet(g, a, k) {
  const w = g.world, me = g.pl, D = KIND[k], fl = petFlag(k), n = g.state.flags[fl] = (+g.state.flags[fl] || 0) + 1, I = g.ui.input, cat = k === 'cat'; if (g._petting) return; g._petting = a; g.locks++;
  const live = () => g.world === w && a.g.parent && !g.runner.busy, frames = (sec, f) => new Promise((ok) => { let s = 0; const tk = (dt) => { s += dt; const m = I.move; if (!live() || (s > .15 && Math.hypot(m.x, m.y) > .45)) { g.ticks.delete(tk); ok(false); return; } f?.(s, dt); if (s >= sec) { g.ticks.delete(tk); ok(true); } }; g.ticks.add(tk); });
  let done = false; const was = me.basePose;
  if (cat) { a.stop(); a.pet = 9; }
  try {
    const s = Math.sin(a.yaw), c = Math.cos(a.yaw), lx = (me.pos.x - a.pos.x) * c - (me.pos.z - a.pos.z) * s, side = cat ? 0 : lx >= 0 ? 1 : -1, tr = track(a.root, D.from, D.to, side); a.g.updateMatrixWorld(true);
    if (tr && !g.fast) {
      tr.at(.45, T, N); if (cat) { T.x = a.pos.x; T.z = a.pos.z; } const away = cat ? F.set(me.pos.x - T.x, 0, me.pos.z - T.z) : F.set(c * side, 0, -s * side); if (away.lengthSq() < 1e-4) away.set(0, 0, 1); away.normalize(); const reach = cat ? .43 : .5; if (cat) a.targetYaw = Math.atan2(away.x, away.z) + (Math.sin(a.yaw) * away.z - Math.cos(a.yaw) * away.x > 0 ? 1 : -1) * 1.45; let gx = T.x + away.x * reach - (cat ? 0 : s * .10), gz = T.z + away.z * reach - (cat ? 0 : c * .10);
      if (w.blocked(gx, gz, .16)) { gx = me.pos.x; gz = me.pos.z; } const far = Math.hypot(gx - me.pos.x, gz - me.pos.z); let ok = true; if (far > .1) { const t0 = me.walk([[gx, gz]], false); ok = await Promise.race([t0.then(() => true), frames(1.6)]); if (me.path) me.stop(); }
      if (ok && live()) {
        me.faceTo(T.x, T.z); const R = me.hands?.R, L = me.hands?.L, want = side < 0 ? L : R, h = free(want) ? want : free(R) ? R : free(L) ? L : null, shy = n <= (D.shy || 0); if (cat) me.setPose('crouch'); a.stop?.();
        if (h) { armFor(me, h); me._pet = { h, tr, u: .1, k: 0, on: true, cat, off: shy ? .11 : 0, a }; } done = true; if (!cat) a.once(D.act[Math.min(n, D.act.length) - 1] || 'nod'); else { a.basePose = 'sit'; a.once('rub'); }
        const S = me._pet; if (cat) g.audio.sfx('cat_purr', .8);
        await frames(shy ? 1.9 : 3.9, (t) => { if (!S) return; if (shy) { S.u = .25; S.off = .11 + ss(.7, 1.1, t) * .1; if (t > 1.3) S.on = false; return; } const q = (t % 1.85) / 1.85; S.u = .08 + .84 * ss(.12, .78, q); S.lift = ss(.78, .88, q) * (1 - ss(.94, 1, q)) * .05; });
      }
    } else { me.faceTo(a.pos.x, a.pos.z); done = true; if (cat) g.audio.sfx('cat_purr', .8); }
    if (done && !cat && g.world === w) g.ui.toast(D.says[n <= D.says.length ? n - 1 : 1 + (n - 1) % (D.says.length - 1)]);
  } finally { if (cat) a.pet = .8; if (me._pet) me._pet.on = false; if (cat && me.basePose === 'crouch') me.setPose(was === 'crouch' ? 'idle' : was); g._petting = null; g.locks--; }
  return done;
}
/** 每帧：胳膊、手腕、手掌。在人的动作算完以后调（actors.js） */
export function stroke(me, dt) {
  const S = me._pet; if (me.path || me.moving) S.on = false; S.k += ((S.on ? 1 : 0) - S.k) * soft(S.on ? 7 : 8, dt); if (!S.a.g.parent || (!S.on && S.k < .02)) { S.h.want = null; me._pet = null; return; } const h = S.h, k = ss(0, 1, S.k);
  S.tr.at(S.u, T, N); T.addScaledVector(N, (S.off || 0) + (S.lift || 0) + (1 - k) * .1); // 指尖朝哪：猫背上顺着手臂，马脖子上斜着朝上
  if (S.cat) F.set(Math.sin(me.yaw), -.12, Math.cos(me.yaw)); else F.set(Math.sin(me.yaw) * .25, 1, Math.cos(me.yaw) * .25).addScaledVector(X.set(Math.sin(S.a.yaw), 0, Math.cos(S.a.yaw)), .75); F.addScaledVector(N, -F.dot(N)).normalize(); W.copy(N).negate(); h.side === 'R' ? th.crossVectors(F, W) : th.crossVectors(W, F);
  const q = facing(h, F.toArray(), th.toArray()); h.want = H.cover; finger(h, h.cur || H.cover, 1, FP); { // 够不着：腰弯下去一点
    const sp = me.bone('spine'); h.up.getWorldPosition(X); const need = X.distanceTo(T) - (h.l1 + h.l2) * .97; S.lean = Math.max(0, Math.min(.7, (S.lean || 0) + need * 7 * dt)); if (sp && S.lean * k > .004) { q0.setFromAxisAngle(W.set(Math.cos(me.yaw), 0, -Math.sin(me.yaw)), S.lean * k); sp.parent.getWorldQuaternion(q1); q2.copy(q1).invert(); sp.quaternion.premultiply(q2.multiply(q0).multiply(q1)); } } X.lerpVectors(FP[0], FP[1], .55).addScaledVector(h.N, h.r || .008).multiplyScalar(h.hand.getWorldScale(W).x).applyQuaternion(q); T.sub(X); me.g.updateMatrixWorld(true); bend(me, h, T, k); turnTo(h, q, k);
}
