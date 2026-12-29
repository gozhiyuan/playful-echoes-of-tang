// 跟随镜头。world.cam 的字段（yaw pitch dist D tgt pos look idle snap fov）是公开的，玩法可以直接改；这里只管每帧怎么跟。
// 要点：臂长用弹簧，撞墙不跳；先用两侧的探针预先收臂；窄处抬高、偏肩、放宽视角；走着的时候慢慢转回身后，玩家一动视线就让开。
// 设置（只加不改）：camera 灵敏度 · invertY 上下反转 · camAuto 自动回正 · motion 'full'|'less' 少动 · shake 震动
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), k = (r, dt) => 1 - Math.exp(-r * dt), ease = (t) => t * t * (3 - 2 * t);
let mq = null; try { mq = matchMedia('(prefers-reduced-motion:reduce)'); } catch { }
/** 少动：设置里选了，或系统里开了 */
export const calm = (S) => S?.motion === 'less' || (S?.motion !== 'full' && !!mq?.matches);
/** 从 o 沿 d 看出去，多远碰到东西（墙、大石、地、屋顶）；连续值，不分格 */
export function camRay(w, o, d, max, pad = .18, land = true) {
  let D = max; const slab = (b, c, s, hw, hd, y0, y1) => { const px = o.x - b.x, pz = o.z - b.z, L = [px * c - pz * s, o.y, px * s + pz * c], R = [d.x * c - d.z * s, d.y, d.x * s + d.z * c], lo = [-hw, y0, -hd], hi = [hw, y1, hd]; let a = 0, z = D; for (let i = 0; i < 3; i++) { if (Math.abs(R[i]) < 1e-6) { if (L[i] < lo[i] || L[i] > hi[i]) return; continue; } let t0 = (lo[i] - L[i]) / R[i], t1 = (hi[i] - L[i]) / R[i]; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); z = Math.min(z, t1); if (a > z) return; } if (a <= 0 && z > 0) { /* 人贴着墙：起点已在墙的余量里，只在往墙里看时才算挡 */ const e = Math.min(z, .3), x = L[0] + R[0] * e, q = L[2] + R[2] * e; if (Math.abs(x) > hw - pad && Math.abs(q) < hd && Math.abs(x) >= Math.abs(L[0])) return; if (Math.abs(q) > hd - pad && Math.abs(x) < hw && Math.abs(q) >= Math.abs(L[2])) return; D = .3; return; } D = Math.min(D, a); };
  for (const b of w.boxes) { if (b.h < 1.6) continue; const R = b.hw + b.hd + max + 1; if (Math.abs(b.x - o.x) > R || Math.abs(b.z - o.z) > R) continue; slab(b, b.c, b.s, b.hw + pad, b.hd + pad, -1e4, (b.gy ??= w.hf(b.x, b.z)) + b.h); }
  for (const c of w.circles) { if (c.r < .8 || c.h < 1.8) continue; const x = o.x - c.x, z = o.z - c.z, r = c.r + pad * .5, A = d.x * d.x + d.z * d.z, B = x * d.x + z * d.z, C = x * x + z * z - r * r; if (C < 0 || A < 1e-6) continue; const q = B * B - A * C; if (q < 0) continue; const t = (-B - Math.sqrt(q)) / A; if (t > 0 && t < D && o.y + d.y * t < (c.gy ??= w.hf(c.x, c.z)) + c.h) D = t; }
  if (land) { const bad = (t) => { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; return w.hf(x, z) > y - .25 || w.ceiled(x, y, z); }; for (let t = .45, p = .1; ; t += .45) { const e = Math.min(t, D); if (bad(e)) { let a = p, b = e; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; bad(m) ? b = m : a = m; } D = a; break; } if (!(e < D)) break; p = e; } }
  if (w.camBox) { const [x0, x1, z0, z1] = w.camBox, t = (p, v, a, b) => v > 1e-6 ? (b - p) / v : v < -1e-6 ? (a - p) / v : 1e9; D = Math.min(D, Math.max(.9, Math.min(t(o.x, d.x, x0, x1), t(o.z, d.z, z0, z1)))); }
  return D;
}
const dirOf = (yaw, pitch, o = V()) => o.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), d0 = V(), d1 = V(), ta = V(), P = V(), L = V();
/** 臂长去追 want：速度和加速度都有上限，所以怎么撞都不会“跳” */
const arm = (c, want, dt) => { const e = want - c.D, vd = e < 0 ? -Math.min(15, -e < .8 ? -e * 10 : Math.sqrt(160 * (-e - .4))) /* 刹得住的最快速度：到点正好停，不会一头撞在下限上 */ : Math.min(3.6, e * 2.4), v = c.Dv || 0; c.Dv = v + clamp(-75 * dt, (v < 0 ? 95 : 16) * dt, vd - v); c.D += c.Dv * dt; if (c.D < .8) { c.D = .8; c.Dv = 0; } };
/** 落到一个新地方：身后是墙就从旁边找个看得开的角度 */
function open(w, c) { let best = 0, bs = -9; for (const a of [0, .3, -.3, .6, -.6, .95, -.95, 1.4, -1.4]) { const D = camRay(w, c.tgt, dirOf(c.yaw + a, c.pitch, d1), c.dist), s = Math.min(1, D / c.dist) - Math.abs(a) * .3; if (!a && s > .68) return 0; if (s > bs + .02) { bs = s; best = a; } } return best; }
export function followCam(w, dt, pl, input) {
  const c = w.cam, S = w.app?.settings || {}, less = calm(S), v = pl.vel || 0;
  if (input) { const lx = input.look.dx, ly = input.look.dy; if (lx || ly) { c.idle = 0; c.arr = 0; } c.yaw -= lx * .0045; c.pitch = clamp(-.18, 1.1, c.pitch + ly * .0035); c.dist = clamp(2.6, 11, c.dist * (1 + (input.zoom || 0) * .25)); } c.idle += dt;
  // 目标点：胸口高，朝走的方向略微前探；上下慢一点，走台阶不颠
  const tall = 1.45; let ahead = less ? 0 : Math.min(.5, v * .11); if (ahead > .05) ahead = Math.max(0, camRay(w, L.set(pl.pos.x, pl.pos.y + tall, pl.pos.z), dirOf(pl.yaw, 0, d1), ahead + .35, .18, false) - .35); ta.set(pl.pos.x + Math.sin(pl.yaw) * ahead, pl.pos.y + tall, pl.pos.z + Math.cos(pl.yaw) * ahead); if (c.snap || c.bt === 0 || Math.hypot(c.tgt.x - ta.x, c.tgt.z - ta.z) > 8 || Math.abs(c.tgt.y - ta.y) > 5) c.tgt.copy(ta); else { const q = k(8, dt); c.tgt.x += (ta.x - c.tgt.x) * q; c.tgt.z += (ta.z - c.tgt.z) * q; c.tgt.y += (ta.y - c.tgt.y) * k(6.5, dt); }
  if (c.snap && !c.keepYaw) { c.yaw += open(w, c); c.arr = less || w.app?.modeOn ? 0 : 1; }
  // 走着、玩家没在转镜头：慢慢转回身后。往镜头这边走时不转，免得打圈
  const auto = S.camAuto !== false && pl.moving && c.idle > 1.4; { const d = ang(pl.yaw + Math.PI - c.yaw), want = auto && Math.abs(d) < 2.2 ? clamp(-.85, .85, d * .6) * Math.min(1, v / 2.2) : 0; c.av = (c.av || 0) + (want - (c.av || 0)) * k(c.idle < .2 ? 20 : 2.6, dt); c.yaw += c.av * dt; if (auto) c.pitch += (.24 - c.pitch) * k(.4, dt); }
  // 臂长
  const full = c.dist * (1 + .2 * (c.arr || 0)), pit = clamp(-.18, 1.2, c.pitch + (c.lift || 0) + .06 * (c.arr || 0)), D0 = camRay(w, c.tgt, dirOf(c.yaw, pit, d0), full); let want = D0; const side = []; for (const [a, s] of [[.2, .22], [-.2, .22], [.42, .7], [-.42, .7]]) { const r = camRay(w, c.tgt, dirOf(c.yaw + a, pit, d1), full, .18, false); side.push(r); want = Math.min(want, r + full * s); }
  if (v > .5) { /* 照这样走下去，三分之一秒后会不会被挡：提前收 */ const q = .36 * v; L.set(c.tgt.x + (pl.ux || 0) * q, c.tgt.y, c.tgt.z + (pl.uz || 0) * q); if (!w.solidAt(L.x, L.y, L.z)) { const r = camRay(w, L, d0, full); want = Math.min(want, Math.max(r + full * .06, 1.4)); } }
  const cramp = D0 < full * .6; if (!w.app?.modeOn) { const up = cramp && camRay(w, c.tgt, dirOf(c.yaw, clamp(-.18, 1.2, c.pitch + .4), d1), full) > D0 * 1.2 ? .4 : 0; c.lift = (c.lift || 0) + (up - (c.lift || 0)) * k(up ? 3 : 1.2, dt); if (cramp && auto) { const t = side[0] + side[2] - side[1] - side[3]; if (Math.abs(t) > .6) c.yaw += Math.sign(t) * .5 * dt; } } else c.lift = 0;
  want = Math.max(.85, want); if (c.bt === 0 && across(w, pl, c.b0, P.copy(c.tgt).addScaledVector(d0, want))) c.snap = c.keepYaw = 1; if (c.snap || c.bt === 0 || c.D == null) { c.D = want; c.Dv = 0; } else arm(c, want, dt); if (c.arr) c.arr = Math.max(0, c.arr - dt / 2.6 * (pl.moving ? 2 : 1));
  // 贴得近时从肩上看过去，视角放宽一点
  const near = clamp(0, 1, (2.6 - c.D) / 1.6), sg = (side[0] + side[2] >= side[1] + side[3] ? 1 : -1); c.sh = (c.sh || 0) + (near * .38 * sg - (c.sh || 0)) * k(3, dt); c.wide = (c.wide || 0) + (near * 7 - (c.wide || 0)) * k(3, dt);
  P.copy(c.tgt).addScaledVector(d0, c.D); L.copy(c.tgt); if (c.sh) { const x = Math.cos(c.yaw) * c.sh, z = -Math.sin(c.yaw) * c.sh; P.x += x; P.z += z; L.x += x; L.z += z; } { /* 掠过坎子：提前看一眼左右，平着抬起来，不一帧跳上去 */ const g = w.hf(P.x, P.z) + .22, X = Math.cos(c.yaw) * .5, Z = -Math.sin(c.yaw) * .5, near = Math.max(g, w.hf(P.x + X, P.z + Z) + .1, w.hf(P.x - X, P.z - Z) + .1), up = Math.max(0, near - P.y); c.gu = Math.max(g - .2 - P.y, (c.gu || 0) + (up - (c.gu || 0)) * k(up > (c.gu || 0) ? 9 : 3, dt)); if (c.gu > 0) P.y += c.gu; }
  if (c.snap) { c.pos.copy(P); c.look.copy(L); c.snap = c.keepYaw = 0; c.bt = 1; return; } const q = k(14, dt); if (c.bt < 1) { /* 从特写回来：匀着走，不甩 */ c.bt = Math.min(1, c.bt + dt / c.bT); const u = ease(c.bt); c.pos.lerpVectors(c.b0, P, u); c.look.lerpVectors(c.b1, L, u); return; } c.pos.lerp(P, q); c.look.lerp(L, q);
}
/** 从 a 平移到 b，会不会从谁的脸上擦过去、或者绕到人背后要转大半圈：会就直接切 */
function across(w, pl, a, b) { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, L2 = X * X + Y * Y + Z * Z || 1; const da = ang(Math.atan2(a.x - pl.pos.x, a.z - pl.pos.z) - Math.atan2(b.x - pl.pos.x, b.z - pl.pos.z)); if (Math.abs(da) > 1.75) return true; for (const o of w.actors.values()) { if (!o.g.visible || (w.here && !w.here(o))) continue; const x = o.pos.x - a.x, y = o.pos.y + (o.legs ? 1.3 : .3) - a.y, z = o.pos.z - a.z, t = clamp(0, 1, (x * X + y * Y + z * Z) / L2); if (Math.hypot(x - X * t, y - Y * t, z - Z * t) < (o === pl ? 1.1 : .6)) return true; } return false; }
/** 从别的镜头回到跟随 */
export function backToFollow(w) { const c = w.cam, was = c.mode; c.mode = 'follow'; c.fov = 46; c.k = 4; if (was === 'follow') return; const far = Math.hypot(c.pos.x - c.tgt.x, c.pos.z - c.tgt.z); c.D ??= null; if (calm(w.app?.settings) || far > 16) { c.keepYaw = c.snap = 1; return; } (c.b0 ||= V()).copy(c.pos); (c.b1 ||= V()).copy(c.look); c.bt = 0; c.bT = was === 'gaze' ? .4 : .75; }
