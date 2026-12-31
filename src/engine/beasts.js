// 走兽的腿脚：马、驴、鹿、猫。走、小跑、奔三种步子按地速自己换，踩着的蹄子钉在地上，坡上身子跟着仰俯，原地转身会倒脚。
// 只认骨名（fu fl fp 前腿，hu hl hk hp 后腿），动作由 tools/characters/gait4.py 出；缺哪种步子就拿相近的顶。骑的人也在这里：坐鞍上、脚在镫里、手在缰上。
import * as THREE from 'three';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { reach, legsOf } from './gait.js';
import { reachArm } from './arms.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), soft = (r, dt) => 1 - Math.exp(-r * dt), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const LEGS = [['fu_L', 'fl_L', 'fp_L'], ['fu_R', 'fl_R', 'fp_R'], ['hu_L', 'hl_L', 'hk_L', 'hp_L'], ['hu_R', 'hl_R', 'hk_R', 'hp_R']], GAITS = ['walk', 'trot', 'run'];
/** 相位对齐：小跑比走晚小半个步子，前后腿各差一点，过渡时脚不打架 */
const PH = { walk: 0, trot: .47, run: 0 };
/** 几种步子的分界（按腿长折算过的速度）：[起, 落]，中间一段不来回跳 */
const SHIFT = [[.62, .50], [1.60, 1.36]];
/** 身量：转身最快多少弧度每秒，闲着时自己会做的零碎 */
const KIND = { horse: { turn: 2.7, whim: ['nod', 'toss', 'paw', 'graze', 'alert'], cold: ['shake', 'toss', 'nod'] }, donkey: { turn: 2.9, whim: ['nod', 'shake', 'alert', 'graze'], cold: ['shake', 'nod'] }, deer: { turn: 5, whim: ['alert', 'graze', 'shake'], cold: ['shake', 'alert'] }, cat: { turn: 9, whim: ['wash', 'stretch'], cold: ['shake'] } };
const LEN = { graze: 8, alert: 3 };
/** 量一段步子：地速（米每秒）和每条腿踩着的时候。结果记在动作上，克隆的模型共用 */
const MEM = new WeakMap();
export function measure4(clip, root0) {
  if (MEM.has(clip)) return MEM.get(clip); const root = skClone(root0); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); const L = legs4(root), mx = new THREE.AnimationMixer(root), N = 48, T = clip.duration, P = L.map(() => []); mx.clipAction(clip).play();
  for (let i = 0; i < N; i++) { mx.setTime(T * i / N); root.updateMatrixWorld(true); L.forEach((l, k) => P[k].push(l.sole.map((s) => l.end.localToWorld(s.clone())))); }
  mx.stopAllAction(); mx.uncacheRoot(root); const v = [], on = P.map((S) => { const lo = Math.min(...S.flat().map((p) => p.y)); return S.map((s, i) => { const j = s[0].y < s[1].y ? 0 : 1, n = S[(i + 1) % N], ok = s[j].y - lo < L[0].h * .075; if (ok && n[j].y - lo < L[0].h * .075) v.push((s[j].z - n[j].z) * N / T); return ok; }); });
  v.sort((a, b) => a - b); const m = { T, speed: v[v.length >> 1] || 1, on: null }; m.on = P.map((S, k) => on[k].map((ok, i) => { const s = S[i], n = S[(i + 1) % N], b = S[(i + N - 1) % N], j = s[0].y < s[1].y ? 0 : 1; return ok && (b[j].z - n[j].z) * N / T / 2 > m.speed * .55; })); /* 低还不算踩着：要跟着地往后走才是 */ MEM.set(clip, m); return m;
}
export function legs4(root) {
  root.updateMatrixWorld(true); const L = []; const p = (o) => o.getWorldPosition(V()), y0 = p(root).y;
  for (const [i, n] of LEGS.entries()) { const b = n.map((x) => root.getObjectByName(x)); if (b.some((x) => !x)) return null; const A = p(b[0]), K = p(b[1]), E = p(b[2]), end = b.at(-1), F = p(end), h = F.y - y0, inv = end.matrixWorld.clone().invert(); L.push({ i, th: b[0], sh: b[1], ft: b[2], end, l1: A.distanceTo(K), l2: K.distanceTo(E), h: A.y - y0, y: h, x: F.x, z: F.z, sole: [V(F.x, y0, F.z + h * .16).applyMatrix4(inv), V(F.x, y0, F.z + h * .94).applyMatrix4(inv)], off: V(), on: null, lx: 0, lz: 0, gy: undefined }); }
  return L;
}
const F = V(), A = V(), T = V(), H = V(), P = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qr = new THREE.Quaternion(), RX = V(1, 0, 0);
export class Beast {
  static of(actor) { const L = legs4(actor.root); return L && actor.clips.walk ? new Beast(actor, L) : null; }
  constructor(a, L) {
    this.a = a; this.L = L; this.k = L[0].h; this.kind = KIND[a.kind] || KIND.horse; this.len = L[0].z - L[2].z; this.ph = .1; this.g = 0; this.w = [1, 0, 0]; this.S = 1; this.turn = 0; this.pit = 0; this.lift = 0; this.lean = 0; this.drop = 0; this.next = 6 + Math.random() * 14;
    this.G = GAITS.map((n) => { const c = a.clips[n] || (n === 'trot' ? a.clips.walk : a.clips.trot || a.clips.walk); return { n, c, m: measure4(c, a.root) }; }); this.bones = [...new Set(L.flatMap((l) => [l.th, l.sh, l.ft, l.end])), a.root.getObjectByName('ear_L'), a.root.getObjectByName('ear_R')].filter(Boolean);
  }
  /** 走着时三段动作各占多少，交给 Actor.weigh */
  get many() { return this._m ||= this.G.map((g) => { const x = this.a.start(g.c, false); x.timeScale = 0; return x; }); }
  live() { for (const x of this.many) { x.enabled = true; x.paused = false; x.timeScale = 0; if (!x.isRunning()) x.play(); } }
  /** 该用哪种步子：v 地速；force 原地踏步时按动作名 */
  choose(v, force) {
    if (force) return this.g = Math.max(0, GAITS.indexOf(force)); const u = v / Math.sqrt(9.8 * this.k); while (this.g < 2 && u > SHIFT[this.g][0]) this.g++; while (this.g > 0 && u < SHIFT[this.g - 1][1]) this.g--; return this.g;
  }
  /** 动作混合之前：定步子、推相位 */
  gait(dt, v, tread) {
    const a = this.a, n = this.choose(v, tread && (a.pose === 'run' ? 'run' : a.pose === 'trot' ? 'trot' : 'walk')); let sum = 0; this.w = this.w.map((x, i) => { x += ((i === n ? 1 : 0) - x) * soft(8, dt); sum += x; return x; }).map((x) => x / sum); const G = this.G, vn = G.reduce((s, g, i) => s + g.m.speed * this.w[i], 0), st = G.reduce((s, g, i) => s + g.m.speed * g.m.T * this.w[i], 0);
    let S = 1, f; if (tread) f = clamp(.75, 1.5, a.speed * (a.run ? 2.6 : 1) / vn) * vn / st; else { S = clamp(.42, [1.16, 1.12, 1.2][n], (Math.max(v, .05) / vn) ** .5); f = v / (st * S); } this.S += (S - this.S) * soft(10, dt); this.ph = (this.ph + dt * f) % 1; this.time();
  }
  time() { this.many.forEach((x, i) => { const g = this.G[i]; x.time = ((this.ph - PH[g.n] + 2) % 1) * g.m.T; }); }
  /** 混合之后：蹄子落地、坡、转身。o = { dt, world, loco 走路成分, v, om, ground, ux, uz } */
  settle(o) {
    const a = this.a, { dt, world } = o, g = a.g, r = a.root, sc = g.scale.x || 1, yaw = g.rotation.y, s = Math.sin(yaw), c = Math.cos(yaw), px = g.position.x, pz = g.position.z, y0 = g.position.y, at = (x, z) => { const h = world.heightAt(x, z); return Math.abs(h - y0) < this.k * .9 ? h : y0; };
    let hf = y0, hb = y0; if (o.ground) { const zf = this.L[0].z * sc, zb = this.L[2].z * sc; hf = at(px + s * zf, pz + c * zf); hb = at(px + s * zb, pz + c * zb); } const zm = (this.L[0].z + this.L[2].z) / 2; const slope = o.ground ? Math.atan2(hf - hb, this.len * sc) : 0, acc = clamp(-.07, .07, ((o.v - (this.v1 ?? o.v)) / Math.max(dt, .001)) * .010); this.v1 = o.v;
    this.pit += (clamp(-.42, .42, slope) - this.pit) * soft(7, dt); this.acc = (this.acc || 0) + (acc - (this.acc || 0)) * soft(5, dt); this.lean += (clamp(-.16, .16, -o.om * o.v * .03) - this.lean) * soft(5, dt); this.lift += (((hf + hb) / 2 - y0) / sc - this.lift) * soft(12, dt); r.rotation.set(-this.pit - this.acc, 0, this.lean); r.position.y = this.lift; g.updateMatrixWorld(true);
    const flat = Math.abs(this.pit) < .004 && Math.abs(this.lift) < .003 && Math.abs(this.acc) < .003 && Math.abs(this.lean) < .003, go = Math.max(o.loco, this.turn), S = go > .02 ? 1 + (this.S - 1) * go : 1, list = [], up = this.lift, dom = this.w.indexOf(Math.max(...this.w)), tab = this.G[dom].m.on, ti = Math.floor(((this.ph - PH[GAITS[dom]] + 2) % 1) * 48) % 48; let need = 0, work = !flat || go > .02;
    for (const l of this.L) {
      l.end.getWorldPosition(F); l.end.getWorldQuaternion(q0); const so = l.sole.map((q) => l.end.localToWorld(P.copy(q)).clone()); // 蹄子离地多高：在身子自己的坐标里量，坡和仰俯都不算进去
      const j = so[0].y < so[1].y - .004 * this.k ? 0 : 1, loc = r.worldToLocal(P.copy(so[j])), h = loc.y * sc, al = (r.worldToLocal(T.copy(F)).z - l.z) * sc * (S - 1), con = go > .35 ? tab[l.i][ti] : h < .05 * this.k; T.copy(F); T.x += s * al; T.z += c * al; const sx = so[j].x + s * al, sz = so[j].z + c * al;
      if (go > .35) { if (con) { if (l.on !== j) { if (l.on === null) world.app?.footfall?.(a, l.i, l.i < 2 ? 1 : .8, world); l.lx = sx + l.off.x; l.lz = sz + l.off.z; l.on = j; } l.off.set(l.lx - sx, 0, l.lz - sz); const m = l.off.length(), M = .22 * this.k; if (m > M) { l.off.multiplyScalar(M / m); l.lx = sx + l.off.x; l.lz = sz + l.off.z; } } else { l.on = null; l.off.multiplyScalar(Math.exp(-dt * 11)); } } else { l.on = null; l.off.multiplyScalar(Math.exp(-dt * 7)); }
      T.x += l.off.x; T.z += l.off.z; const gx = sx + l.off.x, gz = sz + l.off.z, gy = o.ground ? con ? at(gx, gz) : Math.max(at(gx, gz), at(gx + (o.ux || 0) * .12 * this.k * (1 + o.v * .3), gz + (o.uz || 0) * .12 * this.k * (1 + o.v * .3))) : y0; if (l.gy === undefined || Math.abs(l.gy - gy) > this.k * .6) l.gy = gy; l.gy += (gy - l.gy) * soft(con ? 26 : 16, dt); if (l.off.lengthSq() > 4e-6 || Math.abs(l.gy - y0) > .004) work = true;
      T.y = F.y - so[j].y + h + l.gy; need = Math.min(need, 0); const e = Math.atan2(at(gx + s * .12, gz + c * .12) - at(gx - s * .12, gz - c * .12), .24); l.tilt = (l.tilt || 0) + ((o.ground ? clamp(-.5, .5, e) * clamp(0, 1, 1 - h / (.12 * this.k)) : 0) - (l.tilt || 0)) * soft(12, dt); list.push([l, T.clone(), q0.clone()]);
    }
    if (!work && this.drop < .002) return; let drop = 0; // 够不着的那条腿说了算：身子压低一点
    for (const [l, t] of list) { l.th.getWorldPosition(A); l.ft.getWorldPosition(P); l.end.getWorldPosition(F); const ex = P.x + t.x - F.x, ey = P.y + t.y - F.y, ez = P.z + t.z - F.z, mx = (l.l1 + l.l2) * .996, ho = Math.hypot(ex - A.x, ez - A.z); drop = Math.max(drop, A.y - ey - Math.sqrt(Math.max(.001, mx * mx - ho * ho))); }
    this.drop += (clamp(0, .22 * this.k, drop) - this.drop) * soft(14, dt); if (this.drop > .001) { r.position.y = up - this.drop / sc; g.updateMatrixWorld(true); }
    H.set(s, 0, c); q1.setFromAxisAngle(P.set(-c, 0, s), 0); const un = q2.setFromEuler(EU.set(0, yaw, 0)).multiply(r.getWorldQuaternion(qr).invert()).clone(); // 身子仰着，蹄子不跟着仰
    for (const [l, t, q] of list) { const fq = q.premultiply(un); if (Math.abs(l.tilt) > .008) fq.premultiply(q1.setFromAxisAngle(P.set(-c, 0, s), l.tilt)); if (l.end === l.ft) reach(l, t, fq, H); else { l.end.getWorldPosition(F); l.ft.getWorldPosition(A); const hk = l.ft.getWorldQuaternion(new THREE.Quaternion()); A.add(t).sub(F); reach(l, A, hk, H); l.ft.getWorldQuaternion(q1).invert(); l.end.quaternion.copy(q1.multiply(fq)); l.end.updateMatrixWorld(true); } }
  }
  /** 耳朵先听见：朝着在看的人转过去，头再跟上。a 是头转过去的角度，k 是几分在意 */
  ears(a, k, dt) {
    const E = this.E ||= ['L', 'R'].map((s) => this.a.bone('ear_' + s)); if (!E[0] || !E[1]) return; this.ea = (this.ea || 0) + (a * k - (this.ea || 0)) * soft(9, dt); this.ek = (this.ek || 0) + (k - (this.ek || 0)) * soft(9, dt); if (this.ek < .02) return; const w = this.a.kind === 'cat' ? .5 : .8; q0.setFromAxisAngle(UP, clamp(-.9, .9, this.ea * w)); for (const e of E) { e.parent.getWorldQuaternion(q1); q2.copy(q1).invert(); e.quaternion.premultiply(q2.multiply(q0).multiply(q1)); }
  }
  /** 伸嘴够过去：脖子带着头，嘴唇真的碰到那样东西；chew 是含着嚼。N = { f(t) 目标, on, chew } 由 stage 的 @hand 给 */
  nose(N, dt) {
    const a = this.a, B = this.NB ||= ['head', 'neck2', 'neck'].map((n) => a.bone(n)).filter(Boolean), hd = B[0]; if (!hd) return a._nose = null; const jaw = this.jaw === undefined ? this.jaw = a.root.getObjectByName('jaw') || null : this.jaw; if (jaw) this.j0 ||= jaw.quaternion.clone(); if (N.alive && !N.alive()) N.on = false;
    N.k = (N.k || 0) + ((N.on ? 1 : 0) - (N.k || 0)) * soft(N.on ? 3.4 : 4.5, dt); if (!N.on && N.k < .01) { if (jaw) jaw.quaternion.copy(this.j0); return a._nose = null; } if (!N.f(T)) { N.on = false; return; }
    a.root.updateMatrixWorld(true); const tip = this.lips ||= lipsOf(a.root, hd), t = T.clone(); hd.localToWorld(A.copy(tip)); t.lerpVectors(A, t, N.k * N.k * (3 - 2 * N.k)); t.y += N.chew ? Math.sin(N.t = (N.t || 0) + dt * 5.2) * .008 * N.k : 0;
    for (let i = 0; i < 8; i++) for (const [j, b] of B.entries()) { hd.localToWorld(A.copy(tip)); b.getWorldPosition(P); A.sub(P).normalize(); F.copy(t).sub(P).normalize(); q0.setFromUnitVectors(A, F); q2.identity().slerp(q0, j ? .55 : .3); b.parent.getWorldQuaternion(q1); b.quaternion.premultiply(q1.clone().invert().multiply(q2).multiply(q1)); b.updateMatrixWorld(true); }
    if (jaw && N.chew) jaw.quaternion.copy(this.j0).multiply(q0.setFromEuler(EU.set((.10 + .09 * Math.sin(N.t)) * N.k, 0, 0)));
  }
  reset() { for (const l of this.L) { l.off.set(0, 0, 0); l.on = null; l.gy = undefined; } this.v1 = undefined; }
  /** 站久了自己找点事做：点头、甩头、刨蹄、低头啃两口。剧本在用它、背上有人时只做小的 */
  whim(dt, world) {
    const a = this.a; if (a.basePose === 'sit' && a.pose === 'sit' && a.clips.wash && !a.path && !a._once && !a._hold) { if ((this.next -= dt) < 0) { this.next = 16 + Math.random() * 24; a.once('wash'); } return; } if (a.pose !== 'idle' || a.basePose !== 'idle' || a.path || a._once || a._hold || a.still || !a.clips.nod && !a.clips.wash) { this.next = Math.max(this.next, 4); return; } if ((this.next -= dt) > 0) return; const cold = /snow|blizzard/.test(world.app?.state?.env?.weather || ''), L = (a.whims || (cold ? this.kind.cold : this.kind.whim)).filter((n) => a.clips[n] && (!a.rider || n === 'nod' || n === 'toss' || n === 'shake') && (!a.scripted || n !== 'graze')); this.next = (cold ? 7 : 11) + Math.random() * 16; const n = L[Math.random() * L.length | 0]; if (n) a.once(n, LEN[n] ? { sec: LEN[n] } : {});
  }
}
const EU = new THREE.Euler(0, 0, 0, 'YXZ');
/** 镫铁在马身上的位置（人物表里写了 bare 的没有鞍镫，两腿垂着夹住） */
const IRON = V(.346, .708, .058), ACT1 = /^(talk|nod|shake|think|look|listen|laugh|sad|recite|angry)/, TILT = V();
/** 骑手：胯骨落在鞍上，脚踩进镫里（没有镫就垂着），闲着的手拿缰。跟着坐骑一起更新，谁先谁后都不会错开一拍 */
export class Rider {
  constructor(r, m, up = 0, back = 0) {
    this.r = r; this.m = m; this.up = up; this.back = back; this.seat = m.bone('seat'); this.reinB = m.bone('rein'); this.st = ['L', 'R'].map((s) => m.bone('stir_' + s)); this.iron = m.kind === 'horse' && this.st[0] && !m.bare; this.hold = 0; this.fwd = 0; this.legs = r.legs || (r.root && legsOf(r.root)); this.hips = r.bone('hips'); this.rest = this.reinB?.position.clone();
    m.root.updateMatrixWorld(true); this.loc = this.iron && this.st.map((b, i) => { const p = V(IRON.x * (i ? -1 : 1), IRON.y, IRON.z); /* 从坐骑脚下算，不管它这会儿在摆什么姿势 */ const s = m.me?.stir_L || [.291, 1.067, .044]; return p.sub(V(s[0] * (i ? -1 : 1), s[1], s[2])); });
    this.f0 = this.legs && this.legs.L.map((l) => l.ft.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromAxisAngle(UP, -r.g.rotation.y)));
    const ub = r.update, um = m.update, self = this; this.idle = 0; this.skip = 0;
    m.update = function (dt, w) { um.call(this, dt, w); self.skip = 0; self.step(dt, w, ub); };
    r.update = function (dt, w) { if (++self.skip > 2) self.step(dt, w, ub); }; this.undo = () => { delete m.update; delete r.update; if (um !== Object.getPrototypeOf(m).update) m.update = um; if (ub !== Object.getPrototypeOf(r).update) r.update = ub; if (self.rest) self.reinB.position.copy(self.rest); };
  }
  step(dt, w, base) {
    if (this.climb?.step(dt, w, base)) return; const { r, m } = this, y = m.g.rotation.y, s = Math.sin(y), c = Math.cos(y); r.fly = true; r.yaw = r.targetYaw = m.yaw; r._lp = null; base.call(r, dt, w); if (!r.root || !m.g.visible && !r.g.visible) return; r.g.rotation.y = y; m.g.updateMatrixWorld(true); r.g.updateMatrixWorld(true);
    if (!this.seat || !this.hips) return; const run = m.beast ? m.beast.w[2] * clamp(0, 1, m.vel / 3) : 0, tr = m.beast ? m.beast.w[1] * clamp(0, 1, m.vel / 2) : 0; // 奔起来身子前探，臀离鞍一点；快步时随着起坐
    this.fwd += (run * .34 + tr * .10 + clamp(-.1, .1, -(m.beast?.pit || 0) * -.6) - this.fwd) * soft(5, dt); this.seat.getWorldPosition(T); this.hips.getWorldPosition(F); const k = r.msc || 1, post = tr > .2 && m.beast ? Math.max(0, Math.sin(m.beast.ph * Math.PI * 2)) * .045 * tr : 0; T.y += .085 * k + this.up + run * .05 + post; T.x -= s * this.back; T.z -= c * this.back; r.g.position.add(T.sub(F)); r.g.updateMatrixWorld(true);
    const sp = r.bone('spine'); if (sp && Math.abs(this.fwd) > .004) { q0.setFromAxisAngle(TILT.set(c, 0, -s), this.fwd); sp.parent.getWorldQuaternion(q1); q2.copy(q1).invert(); sp.quaternion.premultiply(q2.multiply(q0).multiply(q1)); const nk = r.bone('neck'); if (nk) { sp.updateMatrixWorld(true); q0.setFromAxisAngle(TILT, -this.fwd * .7); nk.parent.getWorldQuaternion(q1); q2.copy(q1).invert(); nk.quaternion.premultiply(q2.multiply(q0).multiply(q1)); } sp.updateMatrixWorld(true); }
    if (m.kind === 'donkey') { /* 驴臀高：后摆压在身下，和骑马一样只露两侧 */ this.sk ??= [['skirt_B', .35], ['skirt2_B', -.25]].map(([n, a]) => [r.bone(n), new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, 0))]).filter(([b]) => b); for (const [b, q] of this.sk) b.quaternion.copy(q); }
    if (this.legs) this.legs.L.forEach((l, i) => { const o = i ? -1 : 1; if (this.iron) this.st[i].localToWorld(T.copy(this.loc[i]).divide(this.st[i].getWorldScale(P))), T.y += .085 * k, T.x -= s * .05, T.z -= c * .05; else { l.th.getWorldPosition(A); const d = (l.l1 + l.l2) * .80; T.set(A.x + c * o * .17 + s * .15, A.y - d, A.z - s * o * .17 + c * .15); } l.th.getWorldPosition(A); H.set(s, .25, c).addScaledVector(P.set(c, 0, -s), o * .35); q0.setFromAxisAngle(UP, y + o * .22).multiply(this.f0[i]); if (!this.iron) q0.premultiply(q1.setFromAxisAngle(P.set(c, 0, -s), .35)); reach(l, T, q0, H); });
    const free = r._arm || r._once || r.pose !== 'idle' && !ACT1.test(r.pose), both = r.pose === 'idle'; this.hold += ((free || !this.reinB ? 0 : 1) - this.hold) * soft(5, dt); this.rh = (this.rh || 0) + ((both && !free ? 1 : 0) - (this.rh || 0)) * soft(5, dt); if (!this.reinB) return; const R = this.reinB;
    if (this.hold > .02) { this.seat.getWorldPosition(P); const h = m.kind === 'donkey' ? .22 : .25, z = .33 + run * .12, bob = m.beast && m.vel > .2 ? Math.sin(m.beast.ph * Math.PI * 4) * .012 : 0; for (const [i, sd] of ['L', 'R'].entries()) { const q = i ? this.rh : this.hold; if (q < .02) continue; const o = i ? -1 : 1; T.set(P.x + s * (z + bob) + c * o * .06, P.y + h * k, P.z + c * (z + bob) - s * o * .06); reachArm(r, sd, T, q); } }
    A.copy(this.rest); R.parent.localToWorld(A); const hd = r.bone('hand_L'); if (hd && this.hold > .02) { hd.localToWorld(P.set(0, -.07, .02)); A.lerp(P, this.hold); } R.parent.worldToLocal(A); R.position.copy(A); R.updateMatrixWorld(true);
  }
}
const UP = V(0, 1, 0);
/** 嘴唇在头骨坐标里的位置：摆正时头上最靠前的那一小撮点 */
function lipsOf(root, hd) { let best = null; root.traverse((m) => { if (!m.isSkinnedMesh || best) return; const i = m.skeleton.bones.indexOf(hd); if (i < 0) return; const g = m.geometry.attributes, inv = m.skeleton.boneInverses[i], L = []; for (let v = 0; v < g.position.count; v++) for (let c = 0; c < 4; c++) if (g.skinIndex.getComponent(v, c) === i && g.skinWeight.getComponent(v, c) > .5) { L.push(V().fromBufferAttribute(g.position, v).applyMatrix4(m.bindMatrix)); break; } if (!L.length) return; L.sort((a, b) => b.z - a.z); const top = L.slice(0, Math.max(3, L.length * .04 | 0)); best = top.reduce((s, p) => s.add(p), V()).divideScalar(top.length).applyMatrix4(inv); }); return best || V(0, .3, .1); }
