// 看得见看不见：从镜头到人头这条线上有没有墙、树、旗、棚子。认的是真网格，不靠场景作者另外登记。
// 每个网格按三角形的次序切成小包，各记一个盒子（合并过的几何，相邻三角本来就挨着）；选机位时只留话说的地方附近的包，几十条线一两毫秒。
import * as THREE from 'three';
const K = 40, V = (x, y, z) => new THREE.Vector3(x, y, z), PK = new WeakMap();
/** 几何 → 小包：{ n, b:盒子×6, p:坐标, i:序号 } */
function pack(ge) {
  let q = PK.get(ge); if (q) return q; const A = ge.attributes.position, idx = ge.index?.array || null, N = (idx ? idx.length : A.count) / 3 | 0, n = Math.ceil(N / K), b = new Float32Array(n * 6), a = A.array, st = A.isInterleavedBufferAttribute ? A.data.stride : 3, of = A.offset || 0;
  for (let c = 0; c < n; c++) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let t = c * K * 3, e = Math.min(N, (c + 1) * K) * 3; t < e; t++) { const i = (idx ? idx[t] : t) * st + of, x = a[i], y = a[i + 1], z = a[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } b.set([x0, y0, z0, x1, y1, z1], c * 6); }
  q = { n, N, b, a, idx, st, of }; PK.set(ge, q); return q;
}
const _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _v = V(0, 0, 0), _a = V(0, 0, 0), _b = V(0, 0, 0);
/** 附近（c 周围 R 米）会挡住视线的东西。人、天、水面、烟雨、矮草不算 */
export function around(w, c, R) {
  const was = w._sight; if (was && was.w === w && was.era === w.era && w.time - was.t < .02 && was.c.distanceTo(c) < R * .25 && was.R >= R) return was.L;
  const L = [], skip = new Set(), on = new Set(); for (const l of w.layers || []) if (l.era !== w.era) skip.add(l.g); for (const q of w.conds || []) if (q.on && (q.era == null || q.era === w.era)) on.add(q.obj); else skip.add(q.obj); for (const a of w.actors.values()) skip.add(a.g);
  const take = (ge, mw) => { const P = pack(ge), inv = _m.copy(mw).invert().clone(), s = inv.getMaxScaleOnAxis(), o = _v.copy(c).applyMatrix4(inv), r2 = (R * s) ** 2, C = [], b = P.b; for (let i = 0; i < P.n; i++) { const j = i * 6, dx = Math.max(b[j] - o.x, 0, o.x - b[j + 3]), dy = Math.max(b[j + 1] - o.y, 0, o.y - b[j + 4]), dz = Math.max(b[j + 2] - o.z, 0, o.z - b[j + 5]); if (dx * dx + dy * dy + dz * dz < r2) C.push(i); } if (C.length) L.push({ P, inv, C }); };
  const go = (o) => {
    if (skip.has(o) || (!o.visible && !on.has(o)) || o.userData.see) return; const ge = o.geometry, m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.isMesh && !o.isSkinnedMesh && ge?.attributes.position && m && m.depthWrite !== false && !(m.transparent && m.opacity < .5)) {
      if (!ge.boundingSphere) ge.computeBoundingSphere(); const r = ge.boundingSphere.radius;
      if (r > .06 && r < 900 && !ge.userData.grass) { o.updateWorldMatrix(true, false); if (o.isInstancedMesh) { if (r > .55) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); const M = _m.clone().premultiply(o.matrixWorld); _s.copy(ge.boundingSphere).applyMatrix4(M); if (_s.center.distanceTo(c) < R + _s.radius) take(ge, M); } } else { _s.copy(ge.boundingSphere).applyMatrix4(o.matrixWorld); if (_s.center.distanceTo(c) < R + _s.radius) take(ge, o.matrixWorld); } }
    } for (const k of o.children) go(k);
  }; go(w.scene); w._sight = { w, era: w.era, t: w.time, c: c.clone(), R, L }; return L;
}
/** a→b 之间撞上东西没有；返回撞在路上几成处（0..1），没有是 null。slack：离 b 多近就不算 */
export function hit(L, a, b, slack = .15) {
  const len = a.distanceTo(b); if (len < 1e-3) return null; const T = 1 - Math.min(.9, slack / len); let best = null;
  for (const { P, inv, C } of L) {
    _a.copy(a).applyMatrix4(inv); _b.copy(b).applyMatrix4(inv); const ox = _a.x, oy = _a.y, oz = _a.z, dx = _b.x - ox, dy = _b.y - oy, dz = _b.z - oz, ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12), { b: B, a: A, idx, st, of, N } = P;
    for (const c of C) { const j = c * 6; let u = (B[j] - ox) * ix, v = (B[j + 3] - ox) * ix, lo = Math.min(u, v), hi = Math.max(u, v); u = (B[j + 1] - oy) * iy; v = (B[j + 4] - oy) * iy; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); u = (B[j + 2] - oz) * iz; v = (B[j + 5] - oz) * iz; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); if (hi < Math.max(0, lo) || lo > (best ?? T)) continue;
      for (let t = c * K, e = Math.min(N, t + K); t < e; t++) { const i = (idx ? idx[t * 3] : t * 3) * st + of, k = (idx ? idx[t * 3 + 1] : t * 3 + 1) * st + of, l = (idx ? idx[t * 3 + 2] : t * 3 + 2) * st + of; const x0 = A[i], y0 = A[i + 1], z0 = A[i + 2], ax = A[k] - x0, ay = A[k + 1] - y0, az = A[k + 2] - z0, bx = A[l] - x0, by = A[l + 1] - y0, bz = A[l + 2] - z0; const px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-12) continue; const f = 1 / det, sx = ox - x0, sy = oy - y0, sz = oz - z0, U = (sx * px + sy * py + sz * pz) * f; if (U < 0 || U > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, W = (dx * qx + dy * qy + dz * qz) * f; if (W < 0 || U + W > 1) continue; const h = (bx * qx + by * qy + bz * qz) * f; if (h > 0 && h < (best ?? T)) best = h; } }
  } return best;
}
/** 肩膀露出几成：船帮、矮墙、栏杆只挡下半截，光问头是问不出来的 */
export function shoulders(L, c, h) { const dx = h.x - c.x, dz = h.z - c.z, l = Math.hypot(dx, dz) || 1, sx = -dz / l * .17, sz = dx / l * .17, y = h.y - .3; let n = 0; for (const p of [V(h.x, y, h.z), V(h.x + sx, y, h.z + sz), V(h.x - sx, y, h.z - sz)]) if (hit(L, c, p, .24) == null) n++; return n / 3; }
/** 一颗头露出几成：中间、两边、头顶、下巴 */
export function seen(L, c, h, r = .1) { const dx = h.x - c.x, dz = h.z - c.z, l = Math.hypot(dx, dz) || 1, sx = -dz / l * r, sz = dx / l * r; let n = 0; for (const p of [h, V(h.x + sx, h.y, h.z + sz), V(h.x - sx, h.y, h.z - sz), V(h.x, h.y + r, h.z), V(h.x, h.y - r, h.z)]) if (hit(L, c, p) == null) n++; return n / 5; }
