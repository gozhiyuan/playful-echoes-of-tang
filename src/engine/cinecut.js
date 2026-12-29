// 短版：剧情里放的那一版诗影。正本（影阁里的全片）一帧不动，这里只把“成片时间”翻成“片内时间”。
// 剪辑表 src/books/tang/cinema/cuts.json → tools/audio/cine_cut.py → audio/cine/<id>_s.json（时间）与 <id>_s.mp3（声音），两头一起出，不会对不上。
// 片头（pre）在片内是负时间：影片模块自己在 t<0 时画那几镜（一般是画片，见 painted.js 的 duo）。
import * as THREE from 'three';
const cl = (x) => Math.max(0, Math.min(1, x)), io = (x) => x * x * (3 - 2 * x);
/** 成片时间 → 片内时间 */
export const toFilm = (J, T) => { if (T < J.pre) return T - J.pre; const g = J.segs, s = g.find((q) => T < q[1]) || g.at(-1); return s[2] + (Math.min(T, s[1]) - s[0]) * (s[3] - s[2]) / (s[1] - s[0]); };
/** 片内一段 → 成片一段；剪掉了返回 null */
export const toCut = (J, a, b) => { if (a < 0) return [a + J.pre, Math.min(b, 0) + J.pre]; for (const [A, B, s0, s1] of J.segs) { const k = (B - A) / (s1 - s0); if (b > s0 + .3 && a < s1 - .3) return [A + (Math.max(a, s0) - s0) * k, A + (Math.min(b, s1) - s0) * k]; } return null; };
/** 念完以后还挂着的诗句，遇上后头有话就早点收 */
export function yieldTo(L) { L.sort((x, y) => x.a - y.a); L.forEach((c, i) => { const n = L[i + 1]; if (n && c.b > n.a - .1) c.b = n.a - .1; }); return L; }
export function cutCaps(J, verse, says) {
  const L = J.lines.map((l, i) => { const c = verse.find((q) => q.i === l.i), n = J.lines[i + 1], s = J.segs.find((q) => l.start < q[1]); return { ...c, a: l.start, b: Math.min(l.end + 1.8, n ? n.start - .12 : 1e9, s ? s[1] - .05 : 1e9) }; });
  for (const c of says) { const q = toCut(J, c.a, c.b); if (q) L.push({ ...c, a: q[0], b: q[1] }); } return yieldTo(L);
}
export class Cut {
  constructor(S, J) {
    this.J = J; this.len = J.duration; this.caps = cutCaps(J, S.caps, S.says); this.title = J.title || null; this.t = 0;
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle(J.dip || '#efe6d2', THREE.LinearSRGBColorSpace), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); this.m.renderOrder = 7; this.m.frustumCulled = false; this.m.visible = false; S.ui.add(this.m);
  }
  at(T) { return toFilm(this.J, T); }
  /** 接口处一口气的明暗，盖住跳接 */
  veil(T) { let k = this.J.pre ? 1 - T / .8 : 0; for (const [i, s] of this.J.segs.entries()) if (s[0] > .01 && this.J.segs[i - 1]?.[3] !== s[2]) k = Math.max(k, 1 - Math.abs(T - s[0]) / .3); this.m.visible = k > 0; this.m.material.opacity = io(cl(k)); }
}
