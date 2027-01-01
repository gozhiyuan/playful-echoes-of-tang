// 场景运行时：地形/碰撞/导航/相机/灯/角色。场景作者用 World 实例的 API 搭建（见 docs/SCENES.md）
import * as THREE from 'three';
import * as N from './nature.js';
import { G, NLAMP, NSPOT, applyTime, makeSky, TIMES, paintMat, rawMat } from './paint.js';
import { Actor, hasModel, loadModel } from './actors.js';
import { followCam, backToFollow, calm } from './camera.js';
import { hold, page, endPage, FOVMAX } from './shots.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x));
/** 人走了，把他那份骨骼贴图和脸还给显卡。模型本身留在缓存里；万一又画到他，会自动重传 */
const strip = (o) => { o.skeleton?.dispose(); if (o.userData.own) o.geometry.dispose(); };
const EIGHT = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];
export class World {
  constructor(app) {
    this.app = app; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(46, 16 / 9, .25, 900); this.N = N; this.THREE = THREE; this.paintMat = paintMat; this.rawMat = rawMat; this.G = G;
    this.points = {}; this.circles = []; this.boxes = []; this.decks = []; this.lamps = []; this.updaters = []; this.blanks = {}; this.actors = new Map(); this.times = {}; this.hf = () => 0; this.inB = () => true; this.navR = 80; this.time = 0; this.navDirty = true;
    this.scene.add(makeSky()); this.sun = new THREE.DirectionalLight(0xffffff, Math.PI); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(app.q.shadow, app.q.shadow); s.camera.near = 1; s.camera.far = 160; this.shadowR = 24; s.bias = -.0006; s.normalBias = .05; s.radius = 3; this.scene.add(this.sun, this.sun.target);
    this.cam = { yaw: Math.PI, pitch: .28, dist: 6.2, tgt: V(0, 0, 0), mode: 'follow', pos: V(0, 3, 8), look: V(0, 1, 0), idle: 9, fov: 46 };
  }
  // ---------- 作者 API ----------
  add(...o) { this.scene.add(...o); return o[0]; }
  point(name, x, z, deg = 0, y = null) { this.points[name] = { x, z, yaw: deg * Math.PI / 180, y }; }
  P(n) { const p = typeof n === 'string' ? this.points[n] : n; if (!p) { console.warn('no point', n, this.def?.id); return { x: 0, z: 0, yaw: 0 }; } return p; }
  setTerrain(o) { this.hf = o.height; if (o.nav) this.navR = o.nav; const m = N.terrain(o); this.land = { p: m.geometry.attributes.position, x0: (o.cx || 0) - (o.size || 160) / 2, z0: (o.cz || 0) - (o.size || 160) / 2, n: o.seg || 160, s: (o.size || 160) / (o.seg || 160) }; this.add(m); return m; }
  /** 镜头要躲的地面高度：算出来的 hf 和画出来的网格（一格一米上下，坎子边会高出一截）取高的 */
  landY(x, z) { const h = this.hf(x, z), L = this.land; if (!L) return h; const u = (x - L.x0) / L.s, v = (z - L.z0) / L.s, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= L.n || j >= L.n) return h; const a = u - i, b = v - j, W = L.n + 1, y = (c, d) => L.p.getY((j + d) * W + i + c), q = y(1, 0), r = y(0, 1); return Math.max(h, a + b <= 1 ? y(0, 0) * (1 - a - b) + q * a + r * b : y(1, 1) * (a + b - 1) + r * (1 - a) + q * (1 - b)); }
  bounds(f) { this.inB = f; }
  circle(x, z, r, h = 3) { this.circles.push({ x, z, r, h }); this.navDirty = true; }
  box(x, z, w, d, deg = 0, h = 4) { const a = deg * Math.PI / 180; const b = { x, z, hw: w / 2, hd: d / 2, c: Math.cos(a), s: Math.sin(a), h }; this.boxes.push(b); this.navDirty = true; return b; }
  removeBox(b) { this.boxes = this.boxes.filter((q) => q !== b); this.navDirty = true; }
  /** 可行走平台（桥、台基、楼梯）：局部坐标矩形内，y 为常数或 (lx,lz)=>y；优先级高于地形（取较高者，除非 force）；surf 脚步声：wood（默认）stone earth grass snow water */
  deck({ x, z, w, d, deg = 0, y, force = false, surf, top = false /* 桌面、榻面：人不该站上去 */, stand = false /* 有人本来就蹲在上头 */ }) { const a = deg * Math.PI / 180, k = { x, z, hw: w / 2, hd: d / 2, c: Math.cos(a), s: Math.sin(a), y, force, surf, top, stand }; this.decks.push(k); this.navDirty = true; return k; }
  lamp(x, y, z, r = 9, color = '#ffb25e', k = 1, nightOnly = true) { const c = new THREE.Color(color), l = { p: V(x, y, z), r, c, k, nightOnly, on: 1 }; this.lamps.push(l); return l; }
  onUpdate(f) { this.updaters.push(f); }
  /** 补白：apply(cardId, world, instant) 负责把桥之类造出来并放开通行 */
  blank(id, def) { this.blanks[id] = def; }
  scatter(geo, mat, places, o) { return this.add(N.scatter(geo, mat, places, o)); }
  /** 在区域内随机撒布：f(x,z)->概率或0；返回 places，y 自动取地形 */
  /** 一块半径 r 的东西落在 (x,z)，脚下最低处有多高：陡坡上的石头按它埋，不悬空 */
  footY(x, z, r, h = this.hf) { let y = h(x, z); for (let k = 0; k < 6; k++) y = Math.min(y, h(x + Math.sin(k * 1.047) * r, z + Math.cos(k * 1.047) * r)); return y; }
  places(n, seed, R, f, { s = [.8, 1.2], sink = 0, gap = 0, keep = 2.5, foot = n > 200 ? 0 : .34 } = {}) { const r = N.mulberry(seed), out = []; const pts = Object.values(this.points); let g = 0; while (out.length < n && g++ < n * 30) { const x = (r() - .5) * 2 * R, z = (r() - .5) * 2 * R; if (r() > f(x, z)) continue; if (keep && pts.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < keep * keep)) continue; if (gap && out.some((p) => (p[0] - x) ** 2 + (p[2] - z) ** 2 < gap * gap)) continue; const ry = r() * 6.28, sc = N.lerp(s[0], s[1], r()), q = foot * sc; let y = this.hf(x, z); if (q) y = Math.min(y, this.hf(x + q, z), this.hf(x - q, z), this.hf(x, z + q), this.hf(x, z - q)); /* 陡坡上按最低的一边落脚，树根不悬空 */ out.push([x, y - sink, z, ry, sc]); } return out; }
  // ---------- 查询 ----------
  heightAt(x, z) { let h = this.hf(x, z); for (const k of this.decks) { const dx = x - k.x, dz = z - k.z, lx = dx * k.c - dz * k.s, lz = dx * k.s + dz * k.c; if (Math.abs(lx) <= k.hw && Math.abs(lz) <= k.hd) { const y = typeof k.y === 'function' ? k.y(lx, lz) : k.y; h = k.force ? y : Math.max(h, y); } } return h; }
  deckAt(x, z) { return this.decks.findLast((k) => { const dx = x - k.x, dz = z - k.z; return Math.abs(dx * k.c - dz * k.s) <= k.hw && Math.abs(dx * k.s + dz * k.c) <= k.hd; }); }
  onDeck(x, z) { return !!this.deckAt(x, z); }
  /** 可走的范围里不到半尺的细缝不算墙：两头都站得住就当它是连着的 */
  slit(x, z) { const on = (a, b) => this.inB(a, b) || this.onDeck(a, b); for (const [a, b] of [[.13, 0], [0, .13], [.092, .092], [.092, -.092]]) if (on(x + a, z + b) && on(x - a, z - b)) return true; return false; }
  blocked(x, z, r = .3, grid) { if (!this.inB(x, z) && !this.onDeck(x, z) && (grid || !this.slit(x, z))) return true; for (const c of this.circles) if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + r) ** 2) return true; for (const b of this.boxes) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw + r && Math.abs(dx * b.s + dz * b.c) < b.hd + r) return true; } return false; }
  /** 从 p 迈一小步到 (x,z) 行不行：没墙，台阶不太高，前头半步不是陡坎 */
  canStep(p, x, z, r = .3) { if (this.blocked(x, z, r)) return false; const h0 = this.heightAt(p.x, p.z), up = this.stepUp || .5, st = Math.hypot(x - p.x, z - p.z), h = this.heightAt(x, z); return h - h0 < up && h - h0 > -1.0 && (st < .001 || Math.abs(this.heightAt(p.x + (x - p.x) / st * .5, p.z + (z - p.z) / st * .5) - h0) < up + .25); }
  /** 十二个方向里有几个迈得出去；够 n 个就不往下数 */
  legRoom(p, n = 12, r = .3) { let k = 0; for (let a = 0; a < 12 && k < n; a++) if (this.canStep(p, p.x + Math.cos(a * .524) * .08, p.z + Math.sin(a * .524) * .08, r)) k++; return k; }
  /** 是不是困在一小块里：按迈步的规则一拳一格铺开，铺不满 n 格（约半平方米）就算 */
  pocket(p, r = .3, n = 60) { const S = .09, G = new Set(['0,0']), Q = [[0, 0]]; for (let h = 0; h < Q.length; h++) { if (Q.length >= n) return false; const [i, j] = Q[h], x = p.x + i * S, z = p.z + j * S; for (let q = 0; q < 9; q++) { const a = q % 3 - 1, b = (q / 3 | 0) - 1, k = (i + a) + ',' + (j + b); if (G.has(k)) continue; const m = { x: x + a * S / 2, z: z + b * S / 2 }; if (!this.canStep({ x, z }, m.x, m.z, r) || !this.canStep(m, x + a * S, z + b * S, r)) continue; G.add(k); Q.push([i + a, j + b]); } } return true; }
  /** 走一小步，撞上就顺着滑。先按墙和柱子的法线把人推出来（滑得匀、不抖），边界和高台再用转角度的办法试 */
  tryMove(p, dx, dz, r = .3) {
    const ok = (x, z) => this.canStep(p, x, z, r);
    if (this.blocked(p.x, p.z, r - .02)) { /* 卡住自救：先近处细找；揭到另一个年代、那边整片不能站的，再往远处找 */ for (const [st, n, m] of [[.15, 30, 12], [.4, 75, 24]]) for (let k = 1; k < n; k++) for (let a = 0; a < m; a++) { const t = a * 6.2832 / m, x = p.x + Math.cos(t) * k * st, z = p.z + Math.sin(t) * k * st; if (!this.blocked(x, z, r) && (st < .2 || this.legRoom({ x, z }, 8, r) >= 8)) { p.x = x; p.z = z; p.y = this.heightAt(x, z); return true; } } }
    if (ok(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; p._sl = 0; return true; } const len = Math.hypot(dx, dz); if (len < 1e-6) return false;
    { const q = this.pushOut(p.x + dx, p.z + dz, r + .002), mx = q[0] - p.x, mz = q[1] - p.z, m = Math.hypot(mx, mz), k = m > len && !(m < len + .05 && this.blocked(p.x, p.z, r)) ? len / m : 1; /* 剧本把人停在椅子边上，差一两厘米算压着：一步一步蹭永远蹭不出来，这时一次推出去 */ if (mx * dx + mz * dz > len * len * .02 && ok(p.x + mx * k, p.z + mz * k)) { p.x += mx * k; p.z += mz * k; return true; } }
    const side = p._sl || 1; for (let a = .2; a < 1.5; a += .16) for (const s of [side, -side]) { const c = Math.cos(a), x = (dx * c - dz * Math.sin(a * s)) * c, z = (dx * Math.sin(a * s) + dz * c) * c; if (ok(p.x + x, p.z + z)) { p.x += x; p.z += z; p._sl = s; return true; } }
    if (!this.legRoom(p, 1, r) || ((p._pk = (p._pk || 0) + 1) % 15 === 0 && this.pocket(p, r))) { /* 滑下坎，哪边都迈不出去，或者只能在巴掌大一条缝里来回挪（下得去一米，上不来半米）：挪回最近一处走得开的地方 */ const h0 = this.heightAt(p.x, p.z); for (const thru of [0, 1]) /* 先找不隔着墙的，实在没有再隔着墙挪 */ for (let k = 1; k < 20; k++) for (let a = 0; a < 12; a++) { const ux = Math.cos(a * .524) * .15, uz = Math.sin(a * .524) * .15, q = { x: p.x + ux * k, z: p.z + uz * k }; if (this.blocked(q.x, q.z, r) || Math.abs(this.heightAt(q.x, q.z) - h0) > 1.2 || this.legRoom(q, 8, r) < 8 || this.pocket(q, r)) continue; if (!thru) { let w = 0; for (let i = 1; i < k && !w; i++) w = this.blocked(p.x + ux * i, p.z + uz * i, .06); if (w) continue; } p.x = q.x; p.z = q.z; p.y = this.heightAt(q.x, q.z); return true; } }
    return false;
  }
  /** 把 (x,z) 推到所有圆和方块外面 r 米处 */
  pushOut(x, z, r) { for (let n = 0; n < 4; n++) { let hit = 0; for (const c of this.circles) { const dx = x - c.x, dz = z - c.z, R = c.r + r, d2 = dx * dx + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-4; x = c.x + dx / d * (R + 1e-4); z = c.z + dz / d * (R + 1e-4); hit = 1; } } for (const b of this.boxes) { const dx = x - b.x, dz = z - b.z; let u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; const eu = b.hw + r - Math.abs(u), ev = b.hd + r - Math.abs(v); if (eu > 0 && ev > 0) { if (eu < ev) u = Math.sign(u || 1) * (b.hw + r + 1e-4); else v = Math.sign(v || 1) * (b.hd + r + 1e-4); x = b.x + u * b.c + v * b.s; z = b.z - u * b.s + v * b.c; hit = 1; } } if (!hit) break; } return [x, z]; }
  // ---------- 导航（1m 网格，从目标做距离场） ----------
  buildNav() { const R = this.navR, c = this.navC || (R <= 50 ? .5 : 1), n = Math.ceil(R * 2 / c), w = new Uint8Array(n * n), H = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * c - R, z = (j + .5) * c - R; H[j * n + i] = this.heightAt(x, z); w[j * n + i] = this.blocked(x, z, .34, 1) ? 0 : 1; } const C = new Float32Array((n + 1) * (n + 1)), lip = new Uint8Array(n * n); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) C[j * (n + 1) + i] = this.heightAt(i * c - R, j * c - R); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i, h = H[j * n + i]; if (Math.max(Math.abs(C[q] - h), Math.abs(C[q + 1] - h), Math.abs(C[q + n + 1] - h), Math.abs(C[q + n + 2] - h)) > .3) lip[j * n + i] = 1; } /* 格子里有台沿的记一笔，铺路时细查 */ this.nav = { R, n, w, H, c, lip, ok: new Uint8Array(n * n * 9) }; /* ok：每格往八面迈得出去吗，查过一次就记住 */ this.navDirty = false; this._field = {}; }
  /** 相邻两格之间有没有一道跨不上的台沿（平缓的坡不算）：和 tryMove 同一个高度 */
  stepOK(k, m) { const N = this.nav, d = m - k, y = d > 1 ? 1 : d < -1 ? -1 : 0, q = k * 9 + (y + 1) * 3 + d - y * N.n + 1; return (N.ok[q] ||= this._step(k, m) ? 2 : 1) === 2; }
  _step(k, m) { const { H, n, R, c } = this.nav, st = (this.stepUp || .5) - .04; if (!this.nav.lip[k] && !this.nav.lip[m] && Math.abs(H[m] - H[k]) < .3) return true; const X = (q) => (q % n + .5) * c - R, Z = (q) => ((q / n | 0) + .5) * c - R, N = Math.ceil(c / .06); let h = H[k]; for (let i = 1; i <= N; i++) { const y = this.heightAt(X(k) + (X(m) - X(k)) * i / N, Z(k) + (Z(m) - Z(k)) * i / N); if (Math.abs(y - h) >= st) return false; h = y; } return true; }
  /** lim：只铺到这么多格远为止（猫只走几步路，不必把全城铺一遍）；这种半张的不留底 */
  field(tx, tz, lim = 1e8) { if (this.navDirty || !this.nav) this.buildNav(); const { R, n, w, H, c: S } = this.nav, key = (tx / S | 0) + ',' + (tz / S | 0), up = S < 1 ? .6 : .95; if (this._field[key]) return this._field[key]; const D = new Float32Array(n * n).fill(1e9), q = []; let i0 = clamp(2, n - 3, Math.floor((tx + R) / S)), j0 = clamp(2, n - 3, Math.floor((tz + R) / S)); const own = w[j0 * n + i0] ? 0 : 2; /* 目标自己那格站得住，就只认那一格：隔墙的不算到了 */ for (let j = -own; j <= own; j++) for (let i = -own; i <= own; i++) { const k = (j0 + j) * n + i0 + i; if (w[k]) { D[k] = Math.hypot(i, j); q.push(k); } } if (!q.length) { D[j0 * n + i0] = 0; q.push(j0 * n + i0); } for (let h = 0; h < q.length; h++) { const k = q[h], x = k % n, y = k / n | 0; if (D[k] > lim) continue; for (const [dx, dy, c] of EIGHT) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= n || b >= n) continue; const m = b * n + a; if (!w[m] || Math.abs(H[m] - H[k]) > up || !this.stepOK(k, m)) continue; if (dx && dy && (!w[y * n + a] || !w[b * n + x])) continue; const nd = D[k] + c; if (nd < D[m] - .01) { D[m] = nd; q.push(m); } } } if (lim < 1e8) return D; const ks = Object.keys(this._field); if (ks.length > 12) delete this._field[ks[0]]; return this._field[key] = D; }
  /** 近处的路：先只铺一小块，铺不到再铺全场 */
  near(x, z, tx, tz, max) { const lim = Math.hypot(tx - x, tz - z) / (this.nav?.c || 1) * 1.8 + 8; return this.route(x, z, tx, tz, max, this.field(tx, tz, lim)) || this.route(x, z, tx, tz, max); }
  route(x, z, tx, tz, max = 400, F) { const D = F || this.field(tx, tz), { R, n, c: S } = this.nav; let i = clamp(6, n - 7, Math.floor((x + R) / S)), j = clamp(6, n - 7, Math.floor((z + R) / S)); if (D[j * n + i] > 1e8) { let b = null; for (let r = 1; r < 6 && !b; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const k = (j + a) * n + i + c; if (D[k] < 1e8) { const v = this.clear(x, z, (i + c + .5) * S - R, (j + a + .5) * S - R, .29) ? 0 : 1e6; /* 先挑直走得到的，别隔着墙挑 */ if (!b || D[k] + v < b[3]) b = [k, i + c, j + a, D[k] + v]; } } if (!b) return null; i = b[1]; j = b[2]; } const out = []; for (let s = 0; s < max; s++) { const d = D[j * n + i]; if (d < 1.2) break; let bi = i, bj = j, bd = d; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const q = (j + a) * n + i + c, m = D[q]; if (m < bd && !(a && c && (!this.nav.w[j * n + i + c] || !this.nav.w[(j + a) * n + i])) /* 不斜穿墙角 */ && this.stepOK(j * n + i, q)) { bd = m; bi = i + c; bj = j + a; } } if (bd >= d) break; i = bi; j = bj; out.push([(i + .5) * S - R, (j + .5) * S - R]); } out.push([tx, tz]); return out; }
  /** 直线走得过去吗（不撞、不出界） */
  clear(x, z, a, b, r = .32) { const d = Math.hypot(a - x, b - z), n = Math.ceil(d / .2); let h = this.heightAt(x, z); for (let i = 1; i <= n; i++) { const u = x + (a - x) * i / n, v = z + (b - z) * i / n, k = this.heightAt(u, v); if (this.blocked(u, v, r) || Math.abs(k - h) > (this.stepUp || .5)) return false; h = k; } return true; }
  /** 下一个该朝着走的点：路上最远的、直线能到的那个 */
  next(x, z, tx, tz) { const r = this.route(x, z, tx, tz); if (!r) return null; let t = r.find((e) => Math.hypot(e[0] - x, e[1] - z) > .3) || r[r.length - 1]; let ok = 0; for (let i = 0; i < Math.min(r.length, 14); i++) if (this.clear(x, z, ...r[i])) { t = r[i]; ok = 1; } if (!ok) for (let i = 0; i < Math.min(r.length, 2); i++) if (this.clear(x, z, ...r[i], .29)) { t = r[i]; ok = 1; } /* 贴着墙站，离墙不到半尺 */ if (!ok && this.ledge(x, z, ...t)) { const { R, c } = this.nav, X = (Math.floor((x + R) / c) + .5) * c - R, Z = (Math.floor((z + R) / c) + .5) * c - R; if (Math.hypot(X - x, Z - z) > .06 && this.clear(x, z, X, Z)) return [X, Z]; } /* 站偏了，眼前哪儿都直走不到：先退回这一格当中 */ return t; }
  /** 直着走过去，路上有没有跨不上的台沿 */
  ledge(x, z, a, b) { const n = Math.ceil(Math.hypot(a - x, b - z) / .1); let h = this.heightAt(x, z); for (let i = 1; i <= n; i++) { const k = this.heightAt(x + (a - x) * i / n, z + (b - z) * i / n); if (Math.abs(k - h) > (this.stepUp || .5)) return true; h = k; } return false; }
  dist(x, z, tx, tz) { const D = this.field(tx, tz), { R, n, c: S } = this.nav; const v = D[clamp(0, n - 1, Math.floor((z + R) / S)) * n + clamp(0, n - 1, Math.floor((x + R) / S))]; return v > 1e8 ? Math.hypot(x - tx, z - tz) : v * S; }
  // ---------- 角色 ----------
  /** 场景道具：有 models/prop_<id>.glb 就用它（底边中心为原点、朝 +z），没有就用代码搭的 fallback。换文件即换东西 */
  prop(id, fallback, { pos, yaw = 0, scale = 1 } = {}) { const g = new THREE.Group(), n = 'prop_' + id; g.name = n; if (fallback) g.add(fallback); if (hasModel(n)) loadModel(n).then((m) => { if (m.missing) return; g.clear(); m.root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); m.root.scale.multiplyScalar(scale); m.root.rotation.y += yaw; g.add(m.root); }); if (pos) g.position.set(...pos); return g; }
  async spawn(id, model, at, pose = 'idle') { let a = this.actors.get(id); if (a && a.model !== model) { this.remove(id); a = null; } if (!a) { a = new Actor(id, model); this.actors.set(id, a); await a.load(); this.scene.add(a.g); } this.place(a, at); a.setPose(pose); a.g.visible = true; return a; }
  place(a, at) { const p = this.P(at); a.pos.set(p.x, p.y ?? this.heightAt(p.x, p.z), p.z); a.yaw = a.targetYaw = p.yaw || 0; a.path = null; }
  /** 有年代之分的世界另有判断（eras.js） */
  here() { return true; }
  remove(id) { const a = this.actors.get(id); if (a) { a.stop(); this.scene.remove(a.g); a.g.traverse((o) => { if (o.isSkinnedMesh) strip(o); }); this.actors.delete(id); } }
  // ---------- 时辰/颜料 ----------
  setTime(t) { this.timeName = t; const p = applyTime(t, { ...(this.def?.times?.[t] || {}), ...(this.times[t] || {}) }); this.isNight = t === 'night'; this.sun.intensity = Math.PI; this.lampT = 0; return p; }
  paintSpot(x, y, z, r, ms = 2600) { if (this._spots === undefined) this._spots = 0; const s = G.uSpots.value[this._spots++ % NSPOT]; s.set(x, y, z, 0); (this._sp ||= []).push({ s, r, t: 0, T: ms / 1000 }); }
  clearSpots() { G.uSpots.value.forEach((s) => s.set(0, 0, 0, 0)); this._spots = 0; this._sp = []; }
  paintAll(to = 1, ms = 3000) { this._pa = { a: G.uPaint.value, b: to, t: 0, T: Math.max(.001, ms / 1000) }; }
  // ---------- 相机 ----------
  shot(pos, look, fov = 40, k = 3) { Object.assign(this.cam, { mode: 'shot', sp: pos.clone(), sl: look.clone(), fov, k, who: null, re: null, both: 0, ots: null, solo: null, page: null }); }
  cut() { if (this.cam.mode === 'shot') { this.cam.pos.copy(this.cam.sp); this.cam.look.copy(this.cam.sl); this.cam.fs = 1; /* 视角也一次到位，不慢慢拉 */ } }
  follow() { backToFollow(this); }
  updateCam(dt, player, input) {
    const c = this.cam, cam = this.camera, paged = page(this.app, this);
    if (c.mode === 'follow' && player) { followCam(this, dt, player, input);
    } else if (c.mode === 'shot') { if (!paged) hold(this.app, dt); const k = 1 - Math.exp(-dt * c.k); c.pos.lerp(c.sp, k); c.look.lerp(c.sl, k); }
    else if (c.mode === 'gaze' && player) { c.yaw -= input.look.dx * .0032; c.gp = clamp(-1.0, 1.35, (c.gp ?? .1) - input.look.dy * .003); const e = V(player.pos.x, player.pos.y + 1.55, player.pos.z); c.pos.lerp(e, Math.min(1, dt * 8)); const a = c.yaw + Math.PI; c.look.copy(c.pos).add(V(Math.sin(a) * Math.cos(c.gp) * 10, Math.sin(c.gp) * 10, Math.cos(a) * Math.cos(c.gp) * 10)); }
    cam.position.copy(c.pos); if (this.shake > 0 && (this.shake -= dt, !calm(this.app?.settings))) { cam.position.x += (Math.random() - .5) * this.shake * .25; cam.position.y += (Math.random() - .5) * this.shake * .25; } cam.lookAt(c.look); const port = cam.aspect < 1 ? 1.32 : 1; cam.fov += (Math.min(FOVMAX, c.fov * port + (c.mode === 'follow' ? c.wide || 0 : 0)) - cam.fov) * (c.fs ? 1 : Math.min(1, dt * 5)); c.fs = 0; cam.updateProjectionMatrix();
    const cut = G.uCut.value, on = c.mode === 'follow' && player; if (on) cut.set(c.tgt.x, c.tgt.y - .25, c.tgt.z, Math.min(1, cut.w + dt * 5)); else cut.w = Math.max(0, cut.w - dt * 6);
  }
  /** 屋顶：w.ceils=[{x,z,hw,hd,deg,y}]，镜头不得穿到 y 之上（出檐范围内） */
  ceiled(x, y, z) { for (const b of this.ceils || []) { const a = (b.deg || 0) * Math.PI / 180, dx = x - b.x, dz = z - b.z; if (y > b.y && y < b.y + 6 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < b.hw && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < b.hd) return true; } return false; }
  solidAt(x, y, z) { for (const b of this.boxes) { if (b.h < 1.6) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hw + .15 && Math.abs(dx * b.s + dz * b.c) < b.hd + .15 && y < this.hf(b.x, b.z) + b.h) return true; } return false; }
  // ---------- 每帧 ----------
  update(dt, player, input) {
    this.time += dt; G.uTime.value = this.time;
    if (this._pa) { const p = this._pa; p.t = Math.min(1, p.t + dt / p.T); G.uPaint.value = p.a + (p.b - p.a) * N.smooth(0, 1, p.t); if (p.t >= 1) this._pa = null; }
    if (this._sp) this._sp = this._sp.filter((q) => { q.t = Math.min(1, q.t + dt / q.T); q.s.w = q.r * (1 - (1 - q.t) ** 3); return q.t < 1; });
    for (const f of this.updaters) f(this.time, dt, this);
    for (const a of this.actors.values()) a.update(dt, this);
    this.updateCam(dt, player, input);
    const f = player?.pos || this.camera.position; const c = this.cam.mode === 'shot' ? this.cam.look : f, L = G.uSunDir.value, R = this.shadowR, sc = this.sun.shadow.camera; const tx = 2 * R / this.app.q.shadow * 4; const sx = Math.round(c.x / tx) * tx, sz = Math.round(c.z / tx) * tx, sy = Math.round(c.y); this.sun.target.position.set(sx, sy, sz); this.sun.position.set(sx + L.x * 80, sy + L.y * 80, sz + L.z * 80); if (sc.right !== R) { sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.updateProjectionMatrix(); }
    this.lampT = (this.lampT || 0) - dt; if (this.lampT <= 0) { this.lampT = .25; const act = this.lamps.filter((l) => l.on && (!l.nightOnly || this.isNight)).sort((a, b) => a.p.distanceToSquared(c) - b.p.distanceToSquared(c)).slice(0, NLAMP); this._act = act; }
    for (let i = 0; i < NLAMP; i++) { const l = this._act[i], p = G.uLampP.value[i], q = G.uLampC.value[i]; if (l) { p.set(l.p.x, l.p.y, l.p.z, l.r); q.set(l.c.r, l.c.g, l.c.b, l.k * l.on * (this.lampK ?? 1) * (.9 + .1 * Math.sin(this.time * 7 + i * 3) * Math.sin(this.time * 3.1 + i))); } else q.w = 0; }
  }
  dispose() { this.verse?.close(); /* 诗写到一半就走了 */ endPage(this.app); this.scene.traverse((o) => { if (o.isSkinnedMesh) strip(o); if (o.geometry && !o.geometry.userData.srgb && !o.isSkinnedMesh) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) if (m) for (const t of [m.map, ...Object.values(m.uniforms || {}).map((u) => u?.value)]) if (t?.isCanvasTexture) t.dispose(); /* 匾额、墙画这些现画的贴图；共用的下次用到会自动重传 */ }); this.sun.shadow.map?.dispose(); }
}
