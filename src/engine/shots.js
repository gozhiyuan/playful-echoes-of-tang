// 选机位：给一个要看的头，绕着它摆一圈候选，按“看得见、不贴墙、不压人、不越轴、离原来想要的角度近”打分，挑最便宜的。
// 剧本只说看谁、多近（docs/CONTRACT.md 的 @cam）；挡没挡、装不装得下、叫台词框和大像压没压住，都在这里管。
import * as THREE from 'three';
import { around, hit, seen, shoulders } from './sight.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x));
const _h = V(0, 0, 0), _p = V(0, 0, 0), _f = V(0, 0, 0), _r = V(0, 0, 0), _u = V(0, 0, 0);
const LOW = /^(sit|lie|sleep|play|write|drink|kneel|crouch|doze|sew|read_sit)/, FLAT = /^(lie|sleep)/;
export const isLow = (a) => LOW.test(a?.basePose || '');
/** 头骨在下巴根，脸在它上头一点 */
export function face(a, out = V(0, 0, 0)) { if (a.head && a.root) { a.head.getWorldPosition(out); if (a.legs || a.bone('chest')) out.y += .1; return out; } return out.set(a.pos.x, a.pos.y + (a.kind === 'cat' ? .3 : isLow(a) ? .85 : 1.45), a.pos.z); }
/** 两只手中间；手离得太开就只认离镜头近的那只 */
function palms(a, out = V(0, 0, 0), wide = .55) { if (a._arm?.on && a._arm.at) { const q = a._arm.at; return out.set(q.x * .85 + a.pos.x * .15, q.y + .05, q.z * .85 + a.pos.z * .15); } /* 手正搁在什么东西上 */ const l = a._hL ??= a.bone('hand_L'), r = a._hR ??= a.bone('hand_R'); if (!l || !r) return face(a, out).setY(a.pos.y + .95); const p = l.getWorldPosition(out), q = r.getWorldPosition(V(0, 0, 0)); return p.distanceTo(q) < wide ? p.lerp(q, .5) : p.y > q.y ? p : p.copy(q); }
/** 正走着的人：落脚点当他已经站在那儿；一路上（mid）只管别撞上镜头 */
function going(p) { const P = p.path; if (!P?.length) return [p]; const as = (x, z, mid) => ({ pos: { x, y: p.pos.y, z }, kind: p.kind, basePose: 'idle', src: p, mid }), L = [p, as(...P[P.length - 1], 0)]; let [x, z] = [p.pos.x, p.pos.z]; for (const q of P) { const d = Math.hypot(q[0] - x, q[1] - z), n = Math.min(12, Math.floor(d / .6)); for (let i = 1; i <= n && L.length < 40; i++) L.push(as(x + (q[0] - x) * i / (n + 1), z + (q[1] - z) * i / (n + 1), 1)); [x, z] = q; } return L; }
/** 有人走到镜头跟前（不到半米多）糊住了画面 */
const inLens = (o, c) => o.kind !== 'cat' && c.y > o.pos.y - .2 && c.y < o.pos.y + (isLow(o) ? 1.2 : 1.9) && Math.hypot(o.pos.x - c.x, o.pos.z - c.z) < (o.kind === 'horse' ? 1.1 : .6);
const bodies = (w, cat) => [...w.actors.values()].filter((o) => o.g.visible && o !== cat && w.here(o));
/** 视线离一个人的身子多近（米） */
function gap(o, a, b) { const y0 = o.pos.y + (FLAT.test(o.basePose) ? .1 : .35), y1 = o.pos.y + (FLAT.test(o.basePose) ? .35 : isLow(o) ? 1.05 : 1.62); let m = 9; for (let i = 1; i <= 12; i++) { const s = i / 12.5, x = a.x + (b.x - a.x) * s, y = a.y + (b.y - a.y) * s, z = a.z + (b.z - a.z) * s, dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0, d = Math.hypot(x - o.pos.x, z - o.pos.z, dy); if (d < m) m = d; } return m; }
/**
 * t 要看的地方（多半是头）；yaw 正面朝向；angs 依次想要的角度；side 往旁边让多少（给大像留地方）。
 * o.keep 可以靠近镜头的人；o.two=[甲,乙] 说话的两个，镜头不越过他俩的连线；o.heads 都得看得见的头；o.wantCut
 */
export function frameShot(g, t, yaw, dist, up, fov, angs, side = 0, k = 3.2, o = {}) {
  const w = g.world, keep = o.keep || [], L = around(w, t, dist + 1.6), ppl = bodies(w, g.cat).filter((p) => p !== o.self && (o.heads || Math.hypot(p.pos.x - t.x, p.pos.z - t.z) > .5 || Math.abs(p.pos.y - t.y) > 2.2)).flatMap((p) => going(p)), C = [], two = o.two, ax = two && axis(g, two);
  if (FLAT.test(o.self?.basePose || '')) o.lie = 1; const put = (da, f, u, b) => C.push({ da, f, u, b }); angs.forEach((da, i) => { for (const [f, c] of [[1, 0], [.72, .45], [.5, 1]]) put(da, f, up, i * .11 + c); put(da, .9, up + .75, i * .11 + .8); put(da, .9, up - .5, i * .11 + .7); put(da, .6, up - .45, i * .11 + 1); /* 棚檐底下往里看，得放低 */ }); for (let i = 0; i < 12; i++) { const da = angs[0] + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .52; put(da, 1, up + .1, 1.7 + i * .06); put(da, .6, up + .2, 2.1 + i * .06); put(da, .8, up + 1.3, 2.6 + i * .06); } C.sort((a, b) => a.b - b.b);
  const th = Math.tan(Math.min(FOVMAX, fov * (w.camera.aspect < 1 ? 1.32 : 1)) * Math.PI / 360), tw = th * w.camera.aspect; let best = null; const p = V(0, 0, 0), q = V(0, 0, 0), T = o.heads || [t];
  for (const c of C) { if (best && c.b >= best.c) break; const a = yaw + c.da, D = dist * c.f; p.set(t.x + Math.sin(a) * D, t.y + c.u * (c.f + 1) / 2, t.z + Math.cos(a) * D); let s = c.b; const fl = w.hf(p.x, p.z);
    if (fl > p.y - .3) { p.y = fl + .3; s += p.y - t.y > dist * .6 ? 8 : .5; } if (w.ceiled(p.x, p.y, p.z) || w.solidAt(p.x, p.y, p.z)) s += 9; if (best && s >= best.c) continue;
    if (ax && (p.x - ax.x) * ax.nx + (p.z - ax.z) * ax.nz < -.05) s += .75;
    if (o.duo) s += apart(p, o.duo[0], o.duo[1], th, tw, o.Z) * 3; if (best && s >= best.c) continue;
    for (const h of ppl) { const d = Math.hypot(h.pos.x - p.x, h.pos.z - p.z), in_ = p.y > h.pos.y - .2 && p.y < h.pos.y + (isLow(h) ? 1.3 : 2); if (in_ && d < (h.kind === 'horse' ? 1.2 : h.mid ? .7 : .5)) s += 6; if (h.mid) continue; for (const e of T) { if (Math.hypot(h.pos.x - e.x, h.pos.z - e.z) < .3) continue; const m = gap(h, p, e); if (m < (keep.includes(h.src || h) ? .2 : h.kind === 'horse' ? .6 : .32)) s += keep.includes(h.src || h) ? 2.5 : 4; } } if (best && s >= best.c) continue;
    for (const e of T) { const v = seen(L, p, e); s += (1 - v) * 4 + (v < .5 ? 3 : 0); if (!o.lie && (o.heads || o.self) && e === T[0]) { const b = shoulders(L, p, e); s += (1 - b) * 1.6 + (b < .5 ? 1.6 : 0); } } if (o.duo && T.length < 2) s += (1 - seen(L, p, o.duo[1])) * 1.4; if (best && s >= best.c) continue;
    for (const [x, y, z] of [[Math.cos(a), 0, -Math.sin(a)], [-Math.cos(a), 0, Math.sin(a)], [Math.sin(a), 0, Math.cos(a)], [0, -1, 0], [0, 1, 0]]) if (hit(L, p, q.set(p.x + x * .26, p.y + y * .26, p.z + z * .26), 0) != null) { s += 1.6; break; }
    if (!best || s < best.c) best = { c: s, a, p: p.clone() }; }
  const { a, p: P } = best, far = P.distanceTo(w.cam.pos) > 7; w.shot(P, V(t.x - Math.cos(a) * side, t.y - .1 * dist * (o.flat ? 0 : 1), t.z + Math.sin(a) * side), fov, k); w.cam.cost = best.c; if (far || w.cam.wantCut) { w.cut(); w.cam.wantCut = 0; } if (two) settleAxis(g, two, P); return best;
}
/** 从 p 看，两颗头隔得开不开：0 正好都装得下 … 1 根本装不下 */
function apart(p, A, B, th, tw, Z) {
  _f.copy(A).sub(p).normalize(); _u.copy(B).sub(p).normalize(); _f.add(_u); if (_f.lengthSq() < .4) return 1.3; _f.normalize(); _r.set(-_f.z, 0, _f.x).normalize(); _u.crossVectors(_r, _f); const P = [A, B].map((h) => { _p.copy(h).sub(p); const z = _p.dot(_f); return z < .35 ? null : [_p.dot(_r) / z / tw / 2, _p.dot(_u) / z / th / 2]; }); if (!P[0] || !P[1]) return 1.3;
  const x = Math.abs(P[0][0] - P[1][0]) - (Z.dir ? .86 : Z[1] - Z[0] + .06), y = Math.abs(P[0][1] - P[1][1]) - (Z[3] - Z[2] - .1); return clamp(0, 1.2, Math.max(0, x) * 4 + Math.max(0, y) * 4) + (Z.dir && (P[1][0] - P[0][0]) * Z.dir < 0 ? .3 : 0); // 开口的人站在没有大像的那半边
}
/** 两个人说话有一条线，镜头只在一边待着：不然一切镜头，两个人就都朝同一头看 */
function axis(g, [a, b]) { const k = [a.id, b.id].sort().join(), A = g._axis; if (A?.k !== k || A.w !== g.world) return null; const [p, q] = a.id < b.id ? [a, b] : [b, a], x = q.pos.x - p.pos.x, z = q.pos.z - p.pos.z, l = Math.hypot(x, z) || 1; return { x: p.pos.x, z: p.pos.z, nx: z / l * A.s, nz: -x / l * A.s }; }
function settleAxis(g, [a, b], P) { const [p, q] = a.id < b.id ? [a, b] : [b, a], x = q.pos.x - p.pos.x, z = q.pos.z - p.pos.z; g._axis = { k: [a.id, b.id].sort().join(), w: g.world, s: ((P.x - p.pos.x) * z - (P.z - p.pos.z) * x) < 0 ? -1 : 1 }; }
// ---------- 取景：说话的人不能叫台词框、大像、黑边压住；人动了，镜头轻轻跟一点 ----------
/** 画面里能放人的地方（左右上下，0..1）。数和 ui.css 的 .band/.mist/.pt 对过 */
export function zone(g, pair) { const l = pair && pair.some((a) => a !== g.pl && bust(g, a.model)) ? { kind: 'say', bust: 1 } : g._line || {}, port = g.w < g.h, say = l.kind === 'say', H = g.root?.clientHeight || g.h; if (port) { const b = clamp(.4, .66, 1 - 262 / H - .05); if (!say) return [.1, .9, .1, .7]; if (!l.bust) return [.1, .9, .1, b]; const Z = l.me ? [.64, .9, .11, .5] : [.1, .36, .11, .5]; Z.dir = l.me ? -1 : 1; return Z; } /* 竖屏的大像占掉半边：三维里的人让到另外半边 */ if (!say || !l.bust) return [.08, .92, .11, say ? .66 : .7]; return l.me ? [.36, .62, .11, .66] : [.07, .57, .11, .66]; }
/** 两个人比能放的地方宽：开口的贴着自己那条边，听的人往画边上靠；还差一点，两个人各让一点 */
function fit(x0, x1, Z, right, me) { const W = x1 - x0; if (Z.dir) return right ? [Z[1] - W - .02, Z[1], Z[2], Z[3]] : [Z[0], Z[0] + W + .02, Z[2], Z[3]]; if (right) { const b = Math.min(me ? .9 : Z[1] + .05, Math.max(Z[1], W + .04)); return [b - W - .02, b, Z[2], Z[3]]; } const a = Math.max(me && Z[0] > .3 ? .3 : .05, Math.min(Z[0], .96 - W)); return [a, a + W + .02, Z[2], Z[3]]; }
/** who：[{ a:人, how:'头'|'手' }]，头一个最要紧 */
export function watch(w, who) { w.cam.who = who; w.cam.fresh = 1; w.cam.fix = w.cam.fa = 0; }
export function hold(g, dt) {
  const w = g.world, c = w?.cam; if (!c || c.mode !== 'shot' || !c.who?.length || !c.sp) return; const n = c.fresh ? 5 : 1; c.fa = (c.fa || 0) + dt; let Z = zone(g), W = c.who; /* 开口的人排头 */ if (W.length > 1 && g._line?.kind === 'say') { const i = W.findIndex((h) => h.a && (h.a.id === g._dir?.who)); if (i > 0) W = [W[i], ...W.filter((_, j) => j !== i)]; }
  for (let it = 0; it < n; it++) {
    _f.copy(c.sl).sub(c.sp); const D = _f.length(); if (D < .05) return; _f.multiplyScalar(1 / D); _r.set(-_f.z, 0, _f.x).normalize(); _u.crossVectors(_r, _f); const port = w.camera.aspect < 1, th = Math.tan(Math.min(FOVMAX, c.fov * (port ? 1.32 : 1)) * Math.PI / 360), tw = th * w.camera.aspect; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, m = null;
    if (W[0].how === '手') Z = [Math.max(Z[0], .2), Math.min(Z[1], .8), .26, .5]; for (const h of W) { if (h.p) _p.copy(h.p).sub(c.sp); else if (h.at) { const q = w.points[h.at]; if (!q) continue; _p.set(q.x, (q.y ?? w.heightAt(q.x, q.z)) + .6, q.z).sub(c.sp); } else { if (h.a.g && !h.a.g.visible) continue; (h.how === '手' ? palms(h.a, _p, port ? .24 : .55) : face(h.a, _p)).sub(c.sp); } const z = _p.dot(_f); if (z < .15) continue; let x = .5 + _p.dot(_r) / z / tw / 2; if (m && x > Z[1] && Z[1] < .8) x = Math.max(Z[1], x - .1); /* 听的人让大像的边压着一点不要紧 */ const y = .5 - _p.dot(_u) / z / th / 2, r = h.at || h.p || h.how === '手' ? 0 : Math.min(.12, .13 / z / th / 2); if (!m) m = [x, y - r]; else if (Math.abs(x - m[0]) > Z[1] - Z[0] + .12) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); } if (!m) return;
    if (x1 - x0 > Z[1] - Z[0]) { const e = (x1 - x0 - Z[1] + Z[0]) / 2; Z = m[0] > (x0 + x1) / 2 ? fit(x0, x1, Z, 1, g._line?.me) : fit(x0, x1, Z, 0, g._line?.me); } /* 装不下就让听的人往边上靠，开口的人不动 */ if (y1 - y0 > Z[3] - Z[2]) { if (m[1] > (y0 + y1) / 2 - .05) y0 = y1 - Z[3] + Z[2]; else y1 = y0 + Z[3] - Z[2]; } /* 一高一矮装不下：先保开口的 */ const I = c.fix || c.fresh ? .02 : 0; let ex = 0, ey = 0; if (x0 < Z[0] + I) ex = x0 - Z[0] - I; else if (x1 > Z[1] - I) ex = x1 - Z[1] + I; if (y0 < Z[2] + I) ey = y0 - Z[2] - I; else if (y1 > Z[3] - I) ey = y1 - Z[3] + I;
    if (!ex && !ey) { c.fix = 0; break; } c.fix = 1; const k = c.fresh ? 1 : 1 - Math.exp(-dt * (c.fa < .7 ? 12 : 3.5 + 8 * Math.hypot(ex, ey))) /* 刚切过来、人还在坐下，跟紧些 */; c.sl.addScaledVector(_r, ex * 2 * tw * D * k).addScaledVector(_u, -ey * 2 * th * D * k);
  }
  if (c.fresh) { tidy(g, W, Z); if (c.pos.distanceToSquared(c.sp) < 1e-6) c.look.copy(c.sl); c.fresh = 0; }
}
/** 镜头最多张这么开（竖着量，度）。world.js 画的时候也按它收口，两边必须是同一个数 */
export const FOVMAX = 82;
/** 张到头还装不下一首诗：镜头最多往后退几米，一个字最少多少像素 */
const BACK = 1.5, GLYPH = 24;
/** 这个机位拍的是写在墙上、门上的一首诗。box 是字占的地方：[左上, 右下, 一竖行几个字]，世界坐标；area() 给出屏幕上能放字的 [上沿, 下沿]（像素），不写就是黑边以下、对话框以上 */
export function setPage(w, box, area) { const c = w.cam; c.page = { box, area, sp: c.sp.clone(), sl: c.sl.clone(), fov: c.fov, k: '' }; }
const plain = (c, P) => { c.sp.copy(P.sp); c.sl.copy(P.sl); c.fov = P.fov; }, corners = ([[x0, y0, z0], [x1, y1, z1]]) => [V(x0, y0, z0), V(x1, y0, z1), V(x0, y1, z0), V(x1, y1, z1)];
/** 从原来看的地方起，把 Q 这四个角装进画面的 [左, 右, 下, 上]（-1 到 1）：装不下先拉开，再挪，挪到刚好够。两边的大像让得开就让。装不下还 0，镜头没动 */
function into(c, P, Q, A, [m0, n0, lo, hi], gap) {
  if (hi - lo < .1) return 0; const port = A < 1 ? 1.32 : 1, max = Math.tan(FOVMAX * Math.PI / 360), sl = P.sl.clone(); let th = Math.tan(P.fov * port * Math.PI / 360);
  for (let i = 0; i < 24; i++) {
    const [l, r, d, t, D] = onto(c, sl, th, A, Q); if (!(D > 0)) return 0; let s = Math.max(1, (t - d) / (hi - lo), (r - l) / (n0 - m0)), wide = (r - l) / s; const G = gap ? gap[1] - gap[0] : 0; if (wide > G && wide < G * 1.15) { s *= wide / G; wide = G; } /* 就差一点：字小一点，两边的大像都留得住 */ if (th * s > max * 1.001) return 0;
    const [m, n] = gap && wide <= G ? gap : gap && wide <= gap[1] - m0 ? [m0, gap[1]] : [m0, n0]; /* 两边让不开，先让右边那位：对着诗说话的多半是他 */
    const off = (a, b, u, v) => (b / s > v ? b / s - v : a / s < u ? a / s - u : 0), ex = off(l, r, m, n), ey = off(d, t, lo, hi); if (s < 1.001 && Math.abs(ex) + Math.abs(ey) < .002) { c.sl.copy(sl); c.fov = Math.atan(th) * 360 / Math.PI / port; return 1; }
    th *= s; sl.addScaledVector(_r, ex * th * A * D).addScaledVector(_u, ey * th * D);
  } return 0;
}
/** 张到头还装不下：顺着来路直直往后退，刚够就停。退的路上、退了以后到字之间，都不许多出墙、树、人来 */
function back(w, cat, P, Q, A, safe, H) {
  const c = w.cam, n = P.box[2] || 1, dir = V(P.sp.x - P.sl.x, 0, P.sp.z - P.sl.z).normalize(); if ((safe[3] - safe[2]) * H / 2 / n < GLYPH) return 0;
  for (let d = .05; d <= BACK + 1e-6; d += .05) {
    c.sp.copy(P.sp).addScaledVector(dir, d); if (!into(c, P, Q, A, safe)) continue; const [, , y0, y1] = onto(c, c.sl, Math.tan(c.fov * (A < 1 ? 1.32 : 1) * Math.PI / 360), A, Q); if ((y1 - y0) * H / 2 / n < GLYPH) return 0;
    const L = around(w, P.sl, P.sl.distanceTo(c.sp) + 1), B = bodies(w, cat), pts = [...Q, Q[0].clone().lerp(Q[3], .5)], bad = (p) => pts.filter((q) => hit(L, p, q) != null || B.some((o) => gap(o, p, q) < .3)).length; return hit(L, c.sp, P.sp, 0) == null && !w.solidAt(c.sp.x, c.sp.y, c.sp.z) && !B.some((o) => inLens(o, c.sp)) && bad(c.sp) <= bad(P.sp);
  } return 0;
}
/** 这几个点在画面上占的 [左, 右, 下, 上]，和到看的地方多远；有点跑到镜头后头，远近就是 0 */
function onto(c, sl, th, A, Q) { _f.copy(sl).sub(c.sp); let D = _f.length(); _f.multiplyScalar(1 / D); _r.set(-_f.z, 0, _f.x).normalize(); _u.crossVectors(_r, _f); let l = 1e9, r = -1e9, d = 1e9, t = -1e9; for (const p of Q) { _p.copy(p).sub(c.sp); const z = _p.dot(_f); if (z < .05) D = 0; const x = _p.dot(_r) / z / th / A, y = _p.dot(_u) / z / th; l = Math.min(l, x); r = Math.max(r, x); d = Math.min(d, y); t = Math.max(t, y); } return [l, r, d, t, D]; }
/** 哪边的大像收起来（ui.css 的 .pt.paged） */
function veil(g, L = 0, R = 0) { const u = g?.ui; u?.ptP?.classList?.toggle('paged', !!L); u?.ptN?.classList?.toggle('paged', !!R); }
/** 换场景时收拾干净 */
export function endPage(g) { veil(g); }
/** 字不许叫对话框压住，每帧问一次，屏幕、刘海、框高变了才重算，每次都从原机位算起：拉开、挪，不够再往后退，还不行就照原机位。大像只有真盖住字才收 */
export function page(g, w) {
  const c = w.cam, P = c.mode === 'shot' && c.page; if (!P) { c.page = null; /* 视角已经是跟随、凝视或新机位自己定的，不许再动 */ if (w._pg) { w._pg = null; veil(g); } return false; } const W = g?.root?.clientWidth, H = g?.root?.clientHeight, u = g?.ui; if (!(W > 0 && H > 0)) return false;
  const px = (v, d) => (typeof v === 'number' ? v : d), [a0, b0] = P.area?.() || [], sat = typeof getComputedStyle === 'function' && u.el ? parseFloat(getComputedStyle(u.el).getPropertyValue('--sat')) || 0 : 0, a = Math.max(H * .055, sat, px(a0, 0)), b = px(b0, px(u?.bandEl?.offsetTop, H - (W < H * .8 ? 256 : H <= 500 ? 142 : clamp(168, 250, H * .27) - 6)));
  const at = (e) => (e && e.offsetWidth > 0 ? [e.offsetLeft + e.offsetWidth * .03, e.offsetLeft + e.offsetWidth * .96, e.offsetTop] : null), L = at(u?.ptP), R = at(u?.ptN); if (R) R[0] -= 14; /* 画边上空着一条；听着的时候往左退 14 像素 */ const k = [W, H, a, b, L, R].join(); if (k === P.k) return true; P.k = k; w._pg = P;
  const A = W / H, Q = corners(P.box), X = (x) => 2 * x / W - 1, safe = [-.92, .92, 1 - 2 * (b - 8) / H, 1 - 2 * (a + 8) / H], room = L && R && !P.area ? [Math.max(-.92, X(L[1] + 8)), Math.min(.92, X(R[0] - 8))] : null;
  c.sp.copy(P.sp); if (!into(c, P, Q, A, safe, room) && !back(w, g.cat, P, Q, A, safe, H)) plain(c, P); if (c.fs) { c.pos.copy(c.sp); c.look.copy(c.sl); }
  const [l, r, d] = onto(c, c.sl, Math.tan(Math.min(FOVMAX, c.fov * (A < 1 ? 1.32 : 1)) * Math.PI / 360), A, Q), over = (q) => q && X(q[0]) < r && X(q[1]) > l && 1 - 2 * q[2] / H > d; veil(g, over(L), over(R)); return true;
}
/** 刚摆好的镜头，画边上要是切着旁人半张脸：往旁边转一点，让他整个出去；出不去就让他整个进来。要看的人仍得留在他该在的地方 */
export function tidy(g, W, Z) {
  const w = g.world, c = w.cam; if (!W[0]?.a || W[0].how === '手') return 0; _f.copy(c.sl).sub(c.sp); const D = _f.length(); if (D < .05) return 0; _f.multiplyScalar(1 / D); _r.set(-_f.z, 0, _f.x).normalize(); _u.crossVectors(_r, _f); const th = Math.tan(Math.min(FOVMAX, c.fov * (w.camera.aspect < 1 ? 1.32 : 1)) * Math.PI / 360), tw = th * w.camera.aspect;
  const at = (a) => { face(a, _p).sub(c.sp); const z = _p.dot(_f); return z < .3 ? null : { x: .5 + _p.dot(_r) / z / tw / 2, y: .5 - _p.dot(_u) / z / th / 2, r: .17 / z / tw / 2 }; }, X = W.map((h) => h.a && at(h.a)).filter(Boolean); if (!X.length) return 0;
  const lo = Math.min(...X.map((q) => q.x)) - Z[0], hi = Z[1] - Math.max(...X.map((q) => q.x)); let best = 0; // 整个画面最多能往左、往右挪多少
  for (const o of bodies(w, g.cat)) { if (o.kind === 'horse' || W.some((h) => h.a === o)) continue; const q = at(o); if (!q || q.r > .3 || q.y < -.08 || q.y > .95) continue; const L = q.x < q.r && q.x > -q.r, R = q.x > 1 - q.r && q.x < 1 + q.r && !(g._line?.kind === 'say' && g._line.bust && !g._line.me) /* 那边有大像盖着 */; if (!L && !R) continue; const out = (L ? q.x : 1 - q.x) + q.r + .01, in_ = q.r - (L ? q.x : 1 - q.x) + .02, room = L ? [lo, hi] : [hi, lo]; if (out <= room[0]) best = L ? out : -out; else if (in_ <= room[1]) best = L ? -in_ : in_; if (best) break; }
  if (best) c.sl.addScaledVector(_r, best * 2 * tw * D); return best;
}
/** 头露出几成；肩膀挡掉一大半的（船帮、矮墙后头），算看不见 */
const clear = (L, c, h, a) => { const v = seen(L, c, h); return v < .4 || FLAT.test(a?.basePose || '') || shoulders(L, c, h) > .5 ? v : .3; };
/** 该两个人都在画里的，横着隔了多宽（占画面几成） */
function spread(g) { const w = g.world, c = w.cam, o = (c.both || c.ots) && c.who[1]?.a; if (!o || !o.g.visible) return 0; const T = Math.tan(Math.min(FOVMAX, c.fov * (w.camera.aspect < 1 ? 1.32 : 1)) * Math.PI / 360) * w.camera.aspect; _f.copy(c.sl).sub(c.sp).normalize(); _r.set(-_f.z, 0, _f.x).normalize(); const x = (h) => { face(h, _p).sub(c.sp); const z = _p.dot(_f); return z < .2 ? 9 : _p.dot(_r) / z / T / 2; }; return Math.abs(x(o) - x(c.who[0].a)); }
/** 摆出来的双人镜头不成立：太宽、一高一矮差太多、听的人整个叫东西挡着 */
function lost(g) { const w = g.world, c = w.cam, o = (c.both || c.ots) && c.who[1]?.a, a = c.who[0]?.a; if (!o || c.who.some((h) => h.a?.path)) return false; if (spread(g) > (port(g) ? .92 : g._line?.bust && !g._line.me ? .6 : .72)) return true; const p = face(o), q = face(a, _h), d = Math.min(c.sp.distanceTo(p), c.sp.distanceTo(q)), T = Math.tan(Math.min(FOVMAX, c.fov * (port(g) ? 1.32 : 1)) * Math.PI / 360); if (Math.abs(p.y - q.y) / d / T / 2 > .7) return true; return seen(around(w, p, c.sp.distanceTo(p) + 1), c.sp, p) < .5; }
/** 地方太挤，两个人怎么摆都装不下：改成一人一个近景，谁开口拍谁 */
function solo(g, a, b) { if (!(g.world.cam.cost > 3.4) && !lost(g)) return; camTo(g, a.id, 'near'); g.world.cam.solo = b.id; }
/** 旁边摆着谁的大像，三维里就得有谁：镜头要是单给了听的人，改成两个人都在。真要拍听的人什么脸色，放在旁白那句，或者写 hold */
function own(g) { const w = g.world, c = w.cam, l = g._line, s = l?.kind === 'say' && l.bust && w.actors.get(g._dir?.who), o = c.who?.[0]?.a; if (!s || c.mode !== 'shot' || c.hold || !o || o === s || c.who.some((h) => h.a === s || h.how === '手') || !s.g.visible || !w.here(s) || s.pos.distanceTo(o.pos) > 7) return false; const m = g.camManual; c.wantCut = 1; g.twoShot(s, o); c.wantCut = 0; g.camManual = m; return true; }
/** 要开口了：镜头还是刚才那个，可人走开了、让谁挡住了，就照原来的话重选一次 */
export function recheck(g) { const w = g.world, c = w.cam; if (own(g)) return; if (c.mode !== 'shot' || !c.re || !c.who?.[0]?.a || c.who[0].how === '手') return; const a = c.who[0].a; if (a.path || !a.g.visible) return; const h = face(a), D = c.sp.distanceTo(h), L = around(w, h, D + 1); if (!(g._line?.bust && !c.hold && g._dir?.who === a.id && HEAD / (2 * D * Math.tan(c.fov * (port(g) ? 1.32 : 1) * Math.PI / 360)) > .2) /* 旁白里凑得很近，这会儿他开口了、大像也上来了：切开一点 */ && clear(L, c.sp, h, a) >= .6 && !bodies(w, g.cat).some((o) => o !== a && (gap(o, c.sp, h) < .16 || inLens(o, c.sp))) && c.sp.distanceTo(h) > .7 && !lost(g)) return; const re = c.re; c.wantCut = 1; re(); }
// ---------- 剧本里的叫法 ----------
const AROUND = [.45, -.45, .8, -.8, .1, 1.3, -1.3, 2.2, -2.2, 3.1], port = (g) => g.w < g.h * .8, headOf = (a) => V(a.pos.x, a.pos.y + tall(a), a.pos.z);
/** 脸离脚多高：姿势站定了就量骨头（矮棚檐底下差十公分就挡住了），正换着姿势就按常数 */
function tall(a) { if (a.kind === 'cat') return .3; if (FLAT.test(a.basePose)) return .35; const low = isLow(a), y = a.legs || a.bone?.('chest') ? face(a, _h).y - a.pos.y : 0; return low ? (y > .45 && y < 1.1 ? y : .82) : y > 1.2 && y < 1.75 ? y : 1.45; }
const heads = (...L) => L.filter(Boolean).map((a) => ({ a, how: '头' }));
/** 从这会儿到下一次换镜头，a 要开口、旁边会摆他的大像：脸交给大像，三维里看他站在哪、手在做什么 */
function talky(g, a) { if (!a || !bust(g, a === g.pl ? g.playerModel() : g.chapter?.actors?.find((x) => x.id === a.id)?.face || a.model)) return false; const R = g.runner, s = R?.at?.[0]?.[R.at[1]]; if (s?.k === 'cmd' && s.a?.includes('hold')) return false; const L = R?.coming?.() || []; return L.length ? L.some((l) => l.kind === 'say' && (l.who === '我' || l.who === g.state.player.name ? g.pl : g.world.actors.get(g.castOf(l.who))) === a) : !!g._line?.bust && g._dir?.who === a.id; }
const HEAD = .29, part = (g) => port(g) ? .115 : .15; // 连帽带髻的头有多高（米）；有大像时最多占画面高的几成（竖屏只剩左边一条，再小一点）
/** 机位不动，视角放宽到三维的头不抢大像 */
function yieldTo(g, a) { const c = g.world.cam; if (c.mode !== 'shot' || !talky(g, a)) return; const D = c.sp.distanceTo(face(a, _h)), f = Math.atan(HEAD / (2 * D * part(g))) * 360 / Math.PI / (port(g) ? 1.32 : 1); if (f > c.fov) c.fov = Math.min(port(g) ? 46 : 54, f); }
/** 摆好以后：盯着谁，和“人走开了照原话重选”用的那句话 */
const done = (g, who, re) => { const c = g.world.cam; if (who[0]?.a && who[0].how === '头') yieldTo(g, who[0].a); watch(g.world, who); c.re = re || null; c.both = 0; c.hold = 0; c.ots = c.solo = null; splice(g); };
/** 说话人这会儿有没有大像摆在旁边（有的话三维里就该拍两个人，不必再凑近拍一张脸） */
export function bust(g, id) { if (!id) return 0; const B = g._bust ||= {}; const v = !!g.ui.fresh?.(); if (g._bw !== v) { g._bw = v; for (const k in B) delete B[k]; } if (!(id in B)) { B[id] = 0; (g._bp ||= {})[id] = Promise.resolve(g.ui.portrait?.(id, 'normal')).then((u) => { if (u) B[id] = 1; }, () => 0); } return B[id]; }
/** 头一回开口的人，大像取没取来还不知道：等一小会儿，不然机位先按没有大像摆，再改就是跳一下 */
export const know = (g, id) => { if (bust(g, id) || !id) return; const p = g._bp?.[id]; return p && Promise.race([p, new Promise((r) => setTimeout(r, 350))]); };
/** 两个人说话：横屏两个人都在画里（one：只凑近拍说话的）；竖屏太窄，从听的人肩后看过去 */
export function twoShot(g, a, b, one) {
  const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d > 7 || d < .3) return g.camTo(a.id, 'near'); const y = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z), re = () => twoShot(g, a, b), o = { two: [a, b], keep: [b], self: a, heads: [headOf(a)] };
  if (port(g) && d > .7 && d < 4.5) { over(g, a, b, d, y, o); done(g, heads(a, b), re); g.world.cam.ots = b.id; solo(g, a, b); return; }
  if (!port(g) && !one && d > .7 && d < 3.6) { pair(g, a, b, d, y, g._line?.bust ? 1.12 : .95, o); done(g, heads(a, b), re); g.world.cam.both = 1; solo(g, a, b); return; }
  frameShot(g, headOf(a), y, 2.55, .22, 38, [.62, -.62, .95, -.95, .3, -.3], a === g.pl ? .3 : -.3, 3.2, o); done(g, heads(a), re);
}
/** 从 b 肩后看 a */
function over(g, a, b, d, y, o) { const q = Math.min(.62, .42 / d); return frameShot(g, headOf(a), y, d + 2.2, .3, 36, [q, -q, q + .16, -q - .16, .7, -.7, 1.1, -1.1], 0, 3.2, { ...o, duo: [headOf(a), headOf(b)], Z: zone(g, [a, b]) }); }
/** 两个人都在画里，turn 是离两人连线多斜：越小越正对着 a 的脸 */
function pair(g, a, b, d, y, turn, o, D0 = 0, up = .32, fov = 38) { const A = headOf(a), B = headOf(b), t = A.clone().lerp(B, .5), Z = zone(g, [a, b]), w = Math.tan(fov * (port(g) ? 1.32 : 1) * Math.PI / 360) * g.world.camera.aspect * 2 * (Z[1] - Z[0]), D = clamp(2.3, 6.4, Math.max(D0, (d * Math.sin(turn) + .62) / w + d * .5 * Math.cos(turn))); return frameShot(g, t, y, D, up, fov, [turn, -turn, turn + .3, -turn - .3, turn - .3, .3 - turn, 1.57, -1.57], 0, 3.2, { ...o, heads: [A, B], keep: [a, b], duo: [A, B], Z }); }
/** 拍手的镜头，画边别把脸切掉一半：只露个下巴就往下让一点，整张脸快进来了就放宽到连头带手都在 */
function whole(g, a, h) {
  const c = g.world.cam; if (c.mode !== 'shot' || FLAT.test(a.basePose || '')) return; _f.copy(c.sl).sub(c.sp).normalize(); _r.set(-_f.z, 0, _f.x).normalize(); _u.crossVectors(_r, _f); const k = port(g) ? 1.32 : 1, at = (p) => { _p.copy(p).sub(c.sp); const z = _p.dot(_f); return { y: _p.dot(_u) / z, z }; }, m = face(a, _h), q = at(m), th = Math.tan(c.fov * k * Math.PI / 360); if (q.z < .3) return;
  const top = q.y + .2 / q.z, chin = q.y - .13 / q.z; if (top < th * .97 || chin > th) return; const D = c.sl.distanceTo(c.sp), up = (v) => c.sl.addScaledVector(_u, v * D), low = at(h).y;
  if (th - chin < th * .26) { up(chin - th); return; } const hi = top + .03 / q.z, lo = Math.min(low - .17 / q.z, hi - .3), f = Math.atan((hi - lo) / 2) * 360 / Math.PI / k; up((hi + lo) / 2); c.fov = Math.min(50, Math.max(c.fov, f));
}
export function camTo(g, id, how = 'mid') {
  const w = g.world; if (id === 'free') { g.camManual = false; w.follow(); return; } const a = g.actor(id), re = () => camTo(g, id, how), sh = w.shots?.[id + ' ' + how];
  if (sh && (!a || Math.hypot(a.pos.x - sh[1][0], a.pos.z - sh[1][2]) < 4.5)) { const p = V(...sh[0]), two = !a && /^(.+)~([^:]+)/.exec(id), who = a ? [a] : two ? [g.actor(two[1]), g.actor(two[2])].filter(Boolean) : []; /* 定点机位也得看得见人：叫后来摆的东西挡死了，就回到规矩上 */ if (!who.length || clear(around(w, headOf(who[0]), p.distanceTo(headOf(who[0])) + 1), p, headOf(who[0]), who[0]) >= .4) { const far = p.distanceTo(w.cam.pos) > 7; w.shot(p, V(...sh[1]), sh[2] || 42, 3); if (far || w.cam.wantCut) { w.cut(); w.cam.wantCut = 0; } done(g, /hands|ink/.test(how) || sh[3] /* 对着地上、桌上一样小东西的机位：摆好了就不动 */ ? [] : who.length ? heads(...who) : w.points[id] ? [{ p: V(...sh[1]) /* 盯机位自己写明的目标，不是那个点位脚下的地 */ }] : []); if (sh[4]) setPage(w, sh[4]); return; } }
  if (how === 'close' && talky(g, a)) how = 'near'; // 大像已经是特写了
  const q = a ? null : w.points[id] || (id.includes('~') ? null : g.stage.at(id)); if (!a && id.includes('~')) return g.camPair(id, how); if (!a && !q) { console.warn('cam?', id); return; }
  const pos = a ? a.pos : V(q.x, q.y ?? w.heightAt(q.x, q.z), q.z), p = g.pl?.pos || pos, off = Math.hypot(p.x - pos.x, p.z - pos.z), yaw = a ? a.targetYaw : off > 1.5 ? Math.atan2(p.x - pos.x, p.z - pos.z) : (q.yaw || 0);
  // 远处的山、江、城：站在人身后往那边望
  if (!a && how !== 'near' && (w.hf(pos.x, pos.z) > p.y + 6 || off > 30)) { const e = V(p.x, p.y + 2, p.z), d = V(pos.x - p.x, 0, pos.z - p.z).normalize(), c = e.clone().addScaledVector(d, how === 'wide' ? -5 : -3); c.y = Math.max(w.hf(c.x, c.z) + .8, e.y + (how === 'low' ? -.9 : .8)); w.shot(c, V(pos.x, pos.y + (how === 'low' ? 14 : 7), pos.z), 48, 2); return done(g, []); }
  const t = a ? headOf(a) : V(pos.x, pos.y + (w.points[id] ? 1 : .08), pos.z), o = { self: a || undefined }, F = (T, y, D, up, fov, A = AROUND, side = 0, k = 3.2, oo = o) => frameShot(g, T, y, D, up, fov, A, side, k, oo), npc = a && a !== g.pl, U = (y) => V(t.x, t.y + y, t.z); let who = a ? heads(a) : w.points[id] && /near|mid|close/.test(how) ? [{ at: id }] : [];
  switch (how) {
    case 'ink': { const y0 = a ? a.yaw : yaw, f = V(Math.sin(y0), 0, Math.cos(y0)), r = V(f.z, 0, -f.x), y = pos.y, e = V(pos.x, y + .52, pos.z).addScaledVector(f, .42), c = e.clone().addScaledVector(f, 1.15).addScaledVector(r, .75); c.y = y + 1.55; w.shot(c, V(e.x, y + .47, e.z).addScaledVector(f, -.02), 42, 3); who = []; break; }
    case 'near': F(t, yaw, a ? (port(g) && talky(g, a) ? 2.5 : 1.9) : 2.4, .12, 36, AROUND, npc ? -.2 : .1); break;
    case 'wide': F(t, yaw, 9.5, 3.2, 44, AROUND, 0, 2); break;
    case 'low': F(U(.5), yaw, 4.2, -.9, 46, AROUND, .3, 2, { ...o, heads: a ? [t] : undefined }); break;
    case 'over': if (npc && off > .5 && off < 9) { over(g, a, g.pl, off, Math.atan2(p.x - pos.x, p.z - pos.z), { two: [a, g.pl], keep: [g.pl], self: a, heads: [t] }); break; } { const d = Math.atan2(pos.x - p.x, pos.z - p.z), c = V(p.x - Math.sin(d) * 1.9 + Math.cos(d) * .8, p.y + 1.9, p.z - Math.cos(d) * 1.9 - Math.sin(d) * .8); w.shot(c, t, 44, 3); } break;
    case 'close': F(U(.08), yaw, 1.15, .04, 32, AROUND, npc ? -.12 : .08); break;
    case 'hands': { const h = a ? palms(a, undefined, port(g) ? .24 : .55) : U(-.5); F(h, yaw, a ? 1.05 : 1.4, .24, port(g) ? 27 : 32, AROUND, 0, 3.2, { ...o, flat: 1 }); if (a) whole(g, a, h); who = a ? [{ a, how: '手' }] : []; break; }
    case 'side': F(t, yaw + 1.35, 3, .1, 40, [0, .3, -.3, 1.6, -2.7]); break;
    case 'back': F(t, yaw + Math.PI, 3.4, .7, 44, AROUND, .3); break;
    case 'full': F(U(-.5), yaw, 4.6, .5, 40, AROUND, 0, 3.2, { ...o, heads: a ? [t] : undefined }); break;
    default: F(t, yaw, 3.7, .5, 42, AROUND, npc ? -.35 : .2);
  } done(g, who, a && how !== 'ink' ? re : null);
}
/** @cam 甲~乙[:k] hands|palm|near|mid|wide：侧面拍两人之间（递东西用；甲总在画左）。palm 只看两双手 */
export function camPair(g, id, how = 'hands') {
  const m = id.match(/^(.+)~([^:]+)/), A = m && g.actor(m[1]), q = g.stage.at(id); if (!q) return; const B = g.actor(m[2]), both = A && B && !/close|hands|palm/.test(how), y = (how === 'palm' ? -.1 : 0) + (both ? (headOf(A).y + headOf(B).y) / 2 - .12 : ((A || B ? (A || B).pos.y : q.y) + ((A || B)?.pos.y !== undefined && isLow(A || B) ? .74 : 1.24) + (B || A ? (B || A).pos.y : q.y) + (isLow(B || A) ? .74 : 1.24)) / 2);
  if (both && Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z) > 9) return camTo(g, A.id, how === 'wide' ? 'wide' : 'near'); // 隔这么远，一个画框里都成了小点
  if (A && B && !both && Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z) > 2.4) return camTo(g, A.id, 'near'); // 两双手隔着半个院子，拍正中间就是空地
  let [D, up, fov] = { palm: [1.4, .3, 33], close: [1.15, .12, 32], hands: [1.85, .16, 36], near: [2.5, .25, 38], mid: [3.3, .5, 40], wide: [6.5, 1.8, 44] }[how] || [1.55, .2, 34]; const o = { keep: [A, B].filter(Boolean) };
  if (how === 'palm' && port(g) && A && B) D = clamp(D, 3.4, (Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z) + .5) / (Math.tan(fov * 1.32 * Math.PI / 360) * g.world.camera.aspect * 2)); // 竖屏窄：退到两个人都在
  if (both) { const d = Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z); o.heads = o.duo = [headOf(A), headOf(B)]; const Z = o.Z = zone(g, [A, B]), w = Math.tan(fov * (port(g) ? 1.32 : 1) * Math.PI / 360) * g.world.camera.aspect * 2 * (how === 'wide' ? .9 : Z[1] - Z[0]); D = clamp(D, 8.5, (d + .62) / w); }
  if (both && port(g) && B.kind === 'horse') return camTo(g, A.id, 'mid'); // 竖屏从马后头看不见人
  if (both && port(g) && D > 4.4 && how !== 'wide') { const d = Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z); over(g, A, B, d, q.yaw, { two: [A, B], keep: [B], self: A, heads: [headOf(A)] }); done(g, heads(A, B), () => camPair(g, id, how)); g.world.cam.ots = B.id; solo(g, A, B); return; }
  frameShot(g, V(q.x, y + (how === 'mid' ? .15 : 0), q.z), q.yaw - Math.PI / 2, D, up, fov, [0, .3, -.3, .6, -.6, .9, -.9, Math.PI, Math.PI - .4, Math.PI + .4], 0, 3.2, o); if (A && B) settleAxis(g, [A, B], g.world.cam.sp); done(g, both ? heads(A, B) : [], both ? () => camPair(g, id, how) : null); if (both) { g.world.cam.both = 1; if (how !== 'wide') solo(g, A, B); }
}
// ---------- 剪接 ----------
/** 换机位是推过去还是直接切：转头太大、或者推的路上要从谁脑袋里穿过去，就切 */
function splice(g) {
  const w = g.world, c = w.cam, P = c.pos, Q = c.sp; if (c.mode !== 'shot' || !Q || P.distanceToSquared(Q) < 1e-6) return; const d0 = _f.copy(c.look).sub(P).normalize(), d1 = _u.copy(c.sl).sub(Q).normalize(); if (d0.dot(d1) < .72) { w.cut(); return; }
  for (const o of w.actors.values()) { if (!o.g?.visible) continue; const X = Q.x - P.x, Z = Q.z - P.z, k = clamp(0, 1, ((o.pos.x - P.x) * X + (o.pos.z - P.z) * Z) / (X * X + Z * Z || 1)), y = P.y + (Q.y - P.y) * k - o.pos.y; if (y > .1 && y < 2 && Math.hypot(P.x + X * k - o.pos.x, P.z + Z * k - o.pos.z) < .65) { w.cut(); return; } }
}
const near = (a, b, r) => a && b && a !== b && a.g.visible && b.g.visible && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < r;
/** 这会儿跟 a 说话的是谁：上一个开口的别人，没有就是玩家和他找的那个人 */
function mate(g, a) { const w = g.world, L = [w.actors.get(g._dir?.prev), g.talkTo, g.pl]; return L.find((b) => b && b !== g.cat && w.here(b) && near(a, b, 7)) || null; }
/**
 * 每句话开口前问一次。剧本点了 @cam，就先照剧本的；同一个机位撑过三句还没人管，这里接着排：两个人都在画里、说话的近一点、听的人什么脸色，轮着来。
 * 剧本真要一直盯着，写 @cam 谁 near hold。
 */
export function direct(g, a, id) {
  const w = g.world, c = w.cam, D = g._dir ||= { n: 0, seq: 0 }; if (D.w !== w) { D.w = w; D.sp = D.prev = D.who = null; D.n = D.seq = 0; } if (c.mode !== 'shot') D.sp = null; if (D.sp !== c.sp) { D.sp = c.sp; D.n = 0; } if (a && D.who && D.who !== a.id) D.prev = D.who; if (a) D.who = a.id; D.n++;
  const has = (x) => c.mode === 'shot' && c.both && c.who?.some((h) => h.a === x);
  if (a && c.mode === 'shot' && c.solo === a.id && !c.hold) { const o = c.who?.[0]?.a?.id, m = g.camManual; c.wantCut = 1; g.camTo(a.id, 'near'); c.wantCut = 0; c.solo = o; g.camManual = m; }
  else if (a && c.ots === a.id && !c.hold) { const o = c.who?.find((h) => h.a && h.a !== a)?.a; if (o) { const m = g.camManual; g.twoShot(a, o); g.camManual = m; D.sp = c.sp; D.n = 1; } } // 竖屏过肩：开口的是背对镜头那个，就反打
  else if (!g.camManual && a && g.speaker !== id && !(has(a) && D.n <= 3)) g.autoCam(a);
  else if (c.mode === 'shot' && !c.hold && D.n > (a ? 3 : 4)) {
    const s = a || w.actors.get(D.who) || g.talkTo; if (!s || !s.g.visible || !w.here(s) || Math.hypot(s.pos.x - g.pl.pos.x, s.pos.z - g.pl.pos.z) > 9) return; const b = mate(g, s); g.camManual = false; const L = b ? (a ? (g._line?.bust ? ['two', 'near', 'side'] : ['two', 'react', 'near', 'two']) : ['two', 'near']) : ['near', 'mid', 'side']; let k = L[D.seq++ % L.length]; if (k === D.k) k = L[D.seq++ % L.length]; D.k = k;
    c.wantCut = 1; if (k === 'two') g.twoShot(s, b, c.both); else if (k === 'react') { g.camTo(b.id, 'near'); } else g.camTo(s.id, k); c.wantCut = 0;
  } else return; D.sp = c.sp; D.n = 1;
}
