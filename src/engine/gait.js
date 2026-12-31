// 步态：脚底对得上地。量出每段走/跑动作自己的步幅与触地时刻，按实际地速定步频和步幅，触地的脚钉在原处，
// 坡和台阶按左右脚分别落。只认语义骨名（thigh_L shin_L foot_L hips …），所以换了模型、换了动作都照用，不必手填数字。
import * as THREE from 'three';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), TAU = Math.PI * 2, clamp = (a, b, x) => Math.max(a, Math.min(b, x)), smooth = (t) => t * t * (3 - 2 * t);
const LEG = .745; // 本游戏骨架的腿长（髋到踝，米）。其他身量按比例换算
const SIDES = ['L', 'R'], SKIRT = ['skirt_F', 'skirt_B', 'skirt2_F', 'skirt2_B'];
/** 找出两条腿；量腿长和脚底两个点（跟、掌）。骨架不全返回 null */
export function legsOf(root) {
  root.updateMatrixWorld(true); const b = (n) => root.getObjectByName(n), hips = b('hips'), L = []; if (!hips) return null; const p = (o) => o.getWorldPosition(V());
  for (const s of SIDES) { const th = b('thigh_' + s), sh = b('shin_' + s), ft = b('foot_' + s); if (!th || !sh || !ft) return null; const A = p(th), K = p(sh), F = p(ft), l1 = A.distanceTo(K), l2 = K.distanceTo(F), k = (l1 + l2) / LEG, y0 = root.getWorldPosition(V()).y, inv = ft.matrixWorld.clone().invert(); L.push({ th, sh, ft, l1, l2, k, sole: [V(F.x, y0, F.z - .045 * k).applyMatrix4(inv), V(F.x, y0, F.z + .125 * k).applyMatrix4(inv)], off: V(), dy: 0, on: null, lx: 0, lz: 0, px: 0, pz: 0, pa: 0, st: 0, sx: 0, sz: 0, sa: 0 }); }
  return { hips, L, k: L[0].k, leg: L[0].l1 + L[0].l2, skirt: SKIRT.map(b), drop: 0 };
}
const MEM = new WeakMap(), KNOWN = { slow: 1.05, fast: 1.6 }; // 外面做好的走路，两步多长是给定的（脚跟到脚掌滚过去，按脚底一点量会量短）
/** 量一段原地走/跑：{ T 周期, speed 触地那只脚往后扫的速度 = 该配的地速, ph 左脚触地中点, low 脚底最低处 }。量不出返回 null */
export function measureGait(clip, root0) {
  const L0 = legsOf(root0); if (!L0) return null; const key = L0.leg.toFixed(2); let m = MEM.get(clip); if (!m) MEM.set(clip, m = {}); if (key in m) return m[key];
  const root = skClone(root0); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); const legs = legsOf(root), mx = new THREE.AnimationMixer(root), N = 48, T = clip.duration, S = [[], []]; mx.clipAction(clip).play();
  for (let i = 0; i < N; i++) { mx.setTime(T * i / N); root.updateMatrixWorld(true); legs.L.forEach((l, f) => S[f].push(l.sole.map((s) => l.ft.localToWorld(s.clone())))); }
  const low = Math.min(...S.flat(2).map((p) => p.y)); let sum = 0, n = 0, cx = 0, cy = 0, on = 0; for (const f of [0, 1]) { const lo = Math.min(...S[f].flat().map((p) => p.y)); for (let i = 0; i < N; i++) { const a = S[f][i], b = S[f][(i + 1) % N], j = a[0].y < a[1].y ? 0 : 1; if (a[j].y - lo > .022 * legs.k) continue; if (f === 0) { cx += Math.cos(i / N * TAU); cy += Math.sin(i / N * TAU); on++; } if (b[j].y - lo > .022 * legs.k) continue; sum += (a[j].z - b[j].z) / (T / N); n++; } }
  mx.stopAllAction(); mx.uncacheRoot(root); const kn = KNOWN[/^w_.*_(slow|fast)$/.exec(clip.name)?.[1]], speed = kn ? kn * L0.leg / LEG / T : n ? sum / n : 0; return m[key] = speed > .1 ? { T, speed, ph: (Math.atan2(cy, cx) / TAU + 1) % 1, duty: on / N, low } : null;
}
/** 地速 → 跑的成分 a、快走的成分 b、步幅倍数、每秒几个周期。m：有慢走快走两段时的快走，w 就是慢走 */
export function pace(v, w, r, leg, m) {
  if (m) { const sf = Math.sqrt(leg / LEG), u = v / sf, a = r ? smooth(clamp(0, 1, (u - 2.05) / 2.3)) : 0, b = clamp(0, 1, (u - .95) / .65), nat = (w.speed * w.T * (1 - b) + m.speed * m.T * b) * (1 - a) + (r ? r.speed * r.T * a : 0), fw = u < .95 ? .5 + .43 * u : .909 + .14 * (u - .95), f = (fw * (1 - a) + (1.18 + .16 * (u - 2)) * a) / sf, S = clamp(.4, 1.32 + .16 * a, v / f / nat); return { a, b, S, f: v / (nat * S) }; }
  const sf = Math.sqrt(leg / LEG), u = v / sf, a = r ? smooth(clamp(0, 1, (u - 2.05) / 2.3)) : 0, nat = w.speed * w.T * (1 - a) + (r ? r.speed * r.T * a : 0), f = (u < 1.4 ? .55 + .32 * u : u < 2 ? 1 + .3 * (u - 1.4) : 1.18 + .16 * (u - 2)) / Math.sqrt(leg / LEG), S = clamp(.55, 1.32 + .16 * a, v / f / nat); return { a, S, f: v / (nat * S) };
}
const qa = Q(), qb = Q(), qc = Q(), qd = Q(), q1 = Q(), q2 = Q(), A = V(), K = V(), F = V(), T = V(), C = V(), D = V(), E = V(), P = V(), N = V(), H = V(), UPV = V(0, 1, 0), I = Q();
/** 把腿掰到踝在 T 处；脚掌保持世界朝向 fq。hipsQ：thigh 父级的世界旋转 */
export function reach(l, T, fq, lift) {
  l.th.getWorldPosition(A); l.sh.getWorldPosition(K); l.ft.getWorldPosition(F); D.copy(T).sub(A); let d = D.length(); const max = (l.l1 + l.l2) * .997, min = Math.abs(l.l1 - l.l2) + .05; d = clamp(min, max, d); D.normalize(); T.copy(A).addScaledVector(D, d);
  N.copy(K).sub(A); N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() < 1e-6) N.copy(lift).addScaledVector(D, -lift.dot(D)); N.normalize(); const x = (l.l1 * l.l1 - l.l2 * l.l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l.l1 * l.l1 - x * x)); C.copy(A).addScaledVector(D, x).addScaledVector(N, h); // 新的膝
  q1.setFromUnitVectors(E.copy(K).sub(A).normalize(), P.copy(C).sub(A).normalize()); E.copy(F).sub(K).applyQuaternion(q1).normalize(); P.copy(T).sub(C).normalize(); q2.setFromUnitVectors(E, P);
  l.th.parent.getWorldQuaternion(qa); l.th.getWorldQuaternion(qb).premultiply(q1); l.sh.getWorldQuaternion(qc).premultiply(q1).premultiply(q2); l.th.quaternion.copy(qa.invert().multiply(qb)); l.sh.quaternion.copy(qb.invert().multiply(qc)); l.ft.quaternion.copy(qc.invert().multiply(fq)); l.th.updateMatrixWorld(true);
}
/** 大腿、小腿在前后方向上的摆角（前为正） */
const swing = (l, h) => { l.th.getWorldPosition(A); l.sh.getWorldPosition(K); l.ft.getWorldPosition(F); return [Math.atan2((K.x - A.x) * h.x + (K.z - A.z) * h.z, A.y - K.y), Math.atan2((F.x - K.x) * h.x + (F.z - K.z) * h.z, K.y - F.y)]; };
/** 每帧：骨骼已由动作摆好，这里让脚落实。o = { g 人物根, dt, S 步幅倍数, loco 走路成分 0..1, low 脚底最低处, ux,uz 走的方向, stand 站定的姿势, world, ground 踩在地上, onStep } */
export function settle(G, o) {
  const { g, dt, S, loco, ux, uz, world } = o, k = G.k, px = g.position.x, pz = g.position.z, base = g.position.y, yaw = g.rotation.y, lowY = base + o.low, out = []; let need = 0, work = Math.abs(S - 1) * loco > .01; H.set(Math.sin(yaw), 0, Math.cos(yaw));
  for (const [i, l] of G.L.entries()) {
    l.ft.getWorldPosition(F); l.ft.getWorldQuaternion(qd); const s = l.sole.map((q) => l.ft.localToWorld(C.copy(q)).clone()), al = ((F.x - px) * ux + (F.z - pz) * uz) * (S - 1) * loco, t = V(F.x + ux * al, F.y, F.z + uz * al); for (const q of s) { q.x += ux * al; q.z += uz * al; } let j = s[0].y < s[1].y - .004 ? 0 : 1; const h = s[j].y - lowY, con = h < .028 * k; let spinA = 0;
    if (loco > .35) { // 走着：触地就钉住，离地慢慢放开
      if (!con) l.go = false; if (con && !l.go) { if (l.on !== j) { if (l.on === null) o.onStep?.(i); l.lx = s[j].x + l.off.x; l.lz = s[j].z + l.off.z; l.on = j; } l.off.set(l.lx - s[j].x, 0, l.lz - s[j].z); const m = l.off.length(), M = .17 * k; if (m > M) { l.off.multiplyScalar(M / m); l.lx = s[j].x + l.off.x; l.lz = s[j].z + l.off.z; if (j && l.off.x * ux + l.off.z * uz < 0) l.go = true; /* 拖在身后够不着了：这一步该抬了，别在地上蹭 */ } } else { l.on = null; l.off.multiplyScalar(Math.exp(-dt * 13)); }
      l.px = t.x + l.off.x; l.pz = t.z + l.off.z; l.pa = yaw; l.st = 0; l.planted = true;
    } else if (o.stand && o.still) { // 站着：脚留在原地，偏得多了挪一小步
      l.on = 0; if (!l.planted) { l.planted = true; l.px = t.x + l.off.x; l.pz = t.z + l.off.z; l.pa = yaw; l.st = 0; } const other = G.L[1 - i]; let da = Math.atan2(Math.sin(yaw - l.pa), Math.cos(yaw - l.pa)); const e = Math.hypot(t.x - l.px, t.z - l.pz);
      if (!l.st && !other.st && (e > .13 * k || Math.abs(da) > .42 || (G.idleT > .5 && (e > .035 * k || Math.abs(da) > .1)))) { l.st = 1e-4; l.sx = l.px; l.sz = l.pz; l.sa = l.pa; l.sd = clamp(.2, .34, .18 + e * .35); } let up = 0;
      if (l.st) { l.st = Math.min(1, l.st + dt / l.sd); const u = smooth(l.st), lead = Math.atan2(Math.sin(yaw - l.sa), Math.cos(yaw - l.sa)); l.px = l.sx + (t.x - l.sx) * u; l.pz = l.sz + (t.z - l.sz) * u; l.pa = l.sa + lead * u; up = Math.sin(Math.PI * l.st) * .055 * k; if (l.st >= 1) { l.st = 0; o.onStep?.(i, .35); } }
      da = Math.atan2(Math.sin(l.pa - yaw), Math.cos(l.pa - yaw)); l.off.set(l.px - t.x, 0, l.pz - t.z); t.y += up; spinA = da; if (l.off.lengthSq() > 4e-5 || Math.abs(da) > .02 || up) work = true;
    } else { l.planted = false; l.on = null; l.off.multiplyScalar(Math.exp(-dt * 10)); }
    t.x += l.off.x; t.z += l.off.z; if (o.low < -.004) { t.y -= o.low; work = true; } /* 有的动作脚底踩得比地低 */ if (l.off.lengthSq() > 4e-6) work = true; let dy = 0, pit = 0;
    if (o.ground) { const ahead = (.16 + .07 * (o.v || 0)) * loco /* 高低是慢慢跟上的，走得快就看远一点，上坡摆腿才不蹭地 */, x = s[j].x + l.off.x, z = s[j].z + l.off.z, y = world.heightAt(x, z), y2 = con ? y : Math.max(y, world.heightAt(x + ux * ahead, z + uz * ahead)); if (l.hy === undefined || Math.abs(l.hy - base) > .7) l.hy = y2; l.hy += (y2 - l.hy) * (1 - Math.exp(-dt * 20)); /* 记的是地面的绝对高：人在下坡，踩着的脚不跟着往下沉 */ dy = clamp(-.34 * k, .34 * k, l.hy - base); l.dy = dy; const f = Math.sin(yaw), c = Math.cos(yaw), dh = world.heightAt(x + f * .1, z + c * .1) - world.heightAt(x - f * .1, z - c * .1); if (Math.abs(dh) < .13) pit = -Math.atan2(dh, .2) * clamp(0, 1, 1 - h / (.1 * k)); }
    if (!o.ground) { l.dy *= Math.exp(-dt * 20); l.hy = undefined; } l.pit = (l.pit || 0) + (pit - (l.pit || 0)) * (1 - Math.exp(-dt * 14)); t.y += l.dy; if (Math.abs(l.dy) > .006 || Math.abs(l.pit) > .02) work = true; need = Math.min(need, l.dy); out.push([l, t, qd.clone(), spinA]);
  }
  if (!work && G.drop < .002) { G.drop = 0; return false; }
  const a0 = loco > .05 ? G.L.map((l) => swing(l, H)) : 0;
  // 髋：低的那只脚够得着为准
  let drop = -need; for (const [l, t] of out) { l.th.getWorldPosition(A); const ho = Math.hypot(t.x - A.x, t.z - A.z), mx = (l.l1 + l.l2) * .995, v = Math.sqrt(Math.max(.01, mx * mx - ho * ho)); drop = Math.max(drop, Math.min(-need + .05 * k, A.y - t.y - v)); } G.drop += (clamp(0, .4 * k, drop) - G.drop) * (1 - Math.exp(-dt * 16));
  if (G.drop > .001) { const p = G.hips.parent, sy = p.getWorldScale(E).y; p.getWorldQuaternion(qa).invert(); G.hips.position.add(E.set(0, -G.drop / sy, 0).applyQuaternion(qa)); G.hips.updateMatrixWorld(true); }
  for (const [l, t, fq, a] of out) { if (a) fq.premultiply(q1.setFromAxisAngle(UPV, a)); if (Math.abs(l.pit) > .01) fq.premultiply(q1.setFromAxisAngle(P.set(H.z, 0, -H.x), l.pit)); reach(l, t, fq, H); }
  // 衣摆跟着腿多迈出去的那一点走：前片随前腿，后片随后腿
  if (loco > .05) { const a1 = G.L.map((l) => swing(l, H)), d = (i, f) => f(a1[0][i], a1[1][i]) - f(a0[0][i], a0[1][i]), R = [clamp(-.3, .3, d(0, Math.max) * .7), clamp(-.6, .2, d(0, Math.min)), clamp(-.3, .3, d(1, Math.max) * .4), clamp(-.6, .2, d(1, Math.min) * .8)]; R[2] -= R[0]; R[3] -= R[1]; G.skirt.forEach((b, i) => { if (b && Math.abs(R[i]) > .01) { b.parent.getWorldQuaternion(qa); b.quaternion.premultiply(qb.copy(qa).invert().multiply(q1.setFromAxisAngle(P.set(H.z, 0, -H.x), -R[i])).multiply(qa)); } }); }
  return true;
}
/** 人被挪走、换场：忘掉脚原来在哪儿 */
export function lift(G) { if (G) for (const l of G.L) { l.off.set(0, 0, 0); l.on = null; l.planted = false; l.st = 0; l.hy = undefined; } }
// ---------- 长袍 ----------
const PANEL = ['B', 'L', 'R'], BK = V(), M4 = new THREE.Matrix4(), domi = (J, W, i) => { let b = -1, k = 0; for (let c = 0; c < 4; c++) if (W.getComponent(i, c) > b) { b = W.getComponent(i, c); k = J.getComponent(i, c); } return k; };
/** 靴筒外侧有些顶点错绑在衣摆的骨头上，走起来扯成尖刺：比前后摆还低一截的，改跟最近的那只脚。模型取来时做一次 */
export function mendHem(root) {
  root.traverse((o) => { if (!o.isSkinnedMesh) return; const G = o.geometry, J = G.attributes.skinIndex, W = G.attributes.skinWeight, P = G.attributes.position, N = o.skeleton.bones.map((b) => b.name); if (G.userData.hem || !N.includes('skirt2_B')) return; const y = [], leg = [], side = [], v = V(), at = (i) => v.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix).applyMatrix4(M4.copy(o.skeleton.boneInverses[0]).premultiply(o.skeleton.bones[0].matrixWorld)).clone(); root.updateMatrixWorld(true); const hem = {};
    for (let i = 0; i < P.count; i++) { const n = N[domi(J, W, i)]; if (/^(foot|shin)_/.test(n)) leg.push([i, at(i)]); else if (/^skirt2_/.test(n)) { const q = at(i); (hem[n.at(-1)] ||= []).push([i, q]); if (/[FB]$/.test(n)) y.push(q.y); else side.push([i, q]); } }
    if (y.length < 8) return; y.sort((a, b) => a - b); const low = y[y.length * .06 | 0] - .03; let n = 0; if (leg.length) for (const [i, q] of side) if (q.y < low) { let b = 1e9, k = -1; for (const [j, r] of leg) { const d = q.distanceToSquared(r); if (d < b) { b = d; k = j; } } if (b > .01) continue; for (let c = 0; c < 4; c++) { J.setComponent(i, c, J.getComponent(k, c)); W.setComponent(i, c, W.getComponent(k, c)); } n++; q.y = 9; }
    const out = {}; for (const s of PANEL) { const L = (hem[s] || []).filter((e) => e[1].y < 5).sort((a, b) => a[1].y - b[1].y), m = L.slice(0, Math.max(4, L.length * .2 | 0)); if (m.length) out[s] = { y: m.reduce((t, e) => t + e[1].y, 0) / m.length, z: Math.min(...m.map((e) => e[1].z)) }; } G.userData.hem = out; }); }
/** 后摆和两侧那几片：记下摆脚在各自骨头里的位置。不穿长袍的返回 null */
export function robeOf(root) {
  let h = null; root.traverse((o) => { if (o.isSkinnedMesh) h ||= o.geometry.userData.hem; }); if (!h?.B) return null; root.updateMatrixWorld(true); const r = {}; for (const s of PANEL) { const b = root.getObjectByName('skirt2_' + s); if (!b || !h[s]) continue; const p = b.getWorldPosition(V()); r[s] = { b, end: b.worldToLocal(V(p.x, h[s].y, h[s].z)), a: 0 }; } return r.B ? r : null;
}
/** 后脚往后一扬，衣摆让脚跟顶出去，不让脚从布里穿出来；落下来慢一点 */
export function drape(R, G, yaw, dt) {
  BK.set(-Math.sin(yaw), 0, -Math.cos(yaw)); const k = G.k, need = [0, 0]; const pts = G.L.map((l) => { l.sh.getWorldPosition(K); l.ft.getWorldPosition(F); const heel = l.ft.localToWorld(l.sole[0].clone()), toe = l.ft.localToWorld(l.sole[1].clone()); return [[V().lerpVectors(K, F, .55), .09], [F.clone(), .1], [heel, .05], [toe, .03]]; });
  const push = (p, i) => { p.b.getWorldPosition(A); T.copy(p.end); p.b.localToWorld(T).sub(A); const len = T.length(), now = Math.atan2(T.dot(BK), -T.y); let m = 0; for (const [q, r] of pts[i]) { E.copy(q).sub(A); const b = E.dot(BK), d = Math.hypot(b, E.y); if (E.y > -.02 && b < .05 || d > len + .1 * k) continue; m = Math.max(m, Math.atan2(b, -E.y) + Math.asin(Math.min(.9, r * k / Math.max(d, .08))) - now); } return Math.min(p === R.B ? 1.25 : .8, m); };
  const set = (p, m) => { p.a = Math.max(m, p.a * Math.exp(-dt * 9)); if (p.a < .004) { p.a = 0; return; } p.b.parent.getWorldQuaternion(qa); p.b.quaternion.premultiply(qb.copy(qa).invert().multiply(q1.setFromAxisAngle(P.set(-BK.z, 0, BK.x), p.a)).multiply(qa)); };
  for (const i of [0, 1]) need[i] = push(R.B, i); const s = [R.L ? push(R.L, 0) : 0, R.R ? push(R.R, 1) : 0]; set(R.B, Math.max(...need)); if (R.L) set(R.L, s[0]); if (R.R) set(R.R, s[1]);
}
// ---------- 短衣 ----------
/** 短衣（下摆在膝盖上下）的四片：迈步时大腿会从前片里顶出来，得让布跟着腿掀。穿长袍的、没有衣摆骨头的返回 null。r 大腿连裤子多粗 */
export function apronOf(root, legs) {
  if (!legs || robeOf(root)) return null; const P = {}; for (const s of 'FBLR') { const b = root.getObjectByName('skirt_' + s); if (!b) return null; P[s] = { b, a: 0 }; } let low = 9, r = 0; root.updateMatrixWorld(true); const v = V(), hip = legs.L[0].th.getWorldPosition(V()), kn = legs.L[0].sh.getWorldPosition(V()), y0 = root.getWorldPosition(V()).y;
  root.traverse((o) => { if (!o.isSkinnedMesh) return; const G = o.geometry; let c = G.userData.apron; if (!c) { c = G.userData.apron = { low: 9, r: 0 }; const N = o.skeleton.bones.map((b) => /^skirt_/.test(b.name) ? 1 : b.name === 'thigh_L' ? 2 : 0); if (!N.includes(1)) return; M4.copy(o.skeleton.boneInverses[0]).premultiply(o.skeleton.bones[0].matrixWorld).multiply(o.bindMatrix); for (let i = 0; i < G.attributes.position.count; i++) { const t = N[domi(G.attributes.skinIndex, G.attributes.skinWeight, i)]; if (!t) continue; v.fromBufferAttribute(G.attributes.position, i).applyMatrix4(M4); if (t === 1) c.low = Math.min(c.low, v.y); else if (v.y < hip.y - .1) c.r = Math.max(c.r, Math.abs(v.z - hip.z)); } } low = Math.min(low, c.low); r = Math.max(r, c.r); });
  if (low > 8 || low - y0 < .25 * legs.k) return null; const k = legs.k; P.r = clamp(.06 * k, .13 * k, r || .085 * k) + .012 * k; for (const s of 'FBLR') { const p = P[s].b.getWorldPosition(V()); P[s].end = P[s].b.worldToLocal(V(p.x, low, p.z + (s === 'F' ? .06 : s === 'B' ? -.06 : 0) * k)); } P.knee = kn.y; return P;
}
/** 前片、后片让腿顶起来，两侧跟着自己那条腿走 */
export function apron(P, G, yaw, dt, on) {
  BK.set(Math.sin(yaw), 0, Math.cos(yaw)); const fall = Math.exp(-dt * 10);
  for (const s of 'FBLR') {
    const p = P[s], dir = s === 'B' ? -1 : 1, side = s === 'L' ? 0 : s === 'R' ? 1 : -1; let m = 0; p.b.getWorldPosition(A); T.copy(p.end); p.b.localToWorld(T).sub(A); const len = T.length(), now = Math.atan2(T.dot(BK) * dir, -T.y);
    if (on) for (let i = 0; i < 2; i++) { if (side >= 0 && side !== i) continue; const l = G.L[i]; l.th.getWorldPosition(H); l.sh.getWorldPosition(K); if (side >= 0) { D.subVectors(K, H); const th = Math.atan2(D.dot(BK), -D.y) * .85; m = Math.sign(th) * Math.max(0, (th - now) * Math.sign(th)); continue; } for (let q = 3; q <= 11; q++) { E.lerpVectors(H, K, q / 10).sub(A); const f = E.dot(BK) * dir, d = Math.hypot(f, E.y); if (d > len + P.r || E.y > -.02) continue; m = Math.max(m, Math.atan2(f, -E.y) + Math.asin(Math.min(.95, P.r / Math.max(d, .06))) - now); } }
    m = clamp(-1.1, 1.25, m); p.a = Math.abs(m) >= Math.abs(p.a) || m * p.a < 0 ? p.a + (m - p.a) * (1 - Math.exp(-dt * 30)) : m + (p.a - m) * fall; if (Math.abs(p.a) < .004) { p.a = 0; continue; } p.b.parent.getWorldQuaternion(qa); N.set(BK.z, 0, -BK.x); p.b.quaternion.premultiply(qb.copy(qa).invert().multiply(q1.setFromAxisAngle(N, -p.a * dir)).multiply(qa));
  }
}
