// 江雪的布景：一条没有篷的小船，和一行从屋门口走到江边的脚印。关卡单开时也要用，所以单独放。
import { THREE } from '../_kit.js';
export const BOAT = { x: 6.2, z: -39.4, deg: 100 }, D = [Math.sin(BOAT.deg / 57.2958), Math.cos(BOAT.deg / 57.2958)];
export const LV = .23, SIT = .17, on = (k, s = 0) => [BOAT.x + D[0] * k + D[1] * s, BOAT.z + D[1] * k - D[0] * s];
export const TRAIL = [[-1.2, 20.6], [2, 19.4], [6.4, 11], [7.4, 2], [4.4, -8], [2.8, -16], [1.4, -28], [3.6, -34.4]];
export function boat(w) {
  if (w._jxBoat) return w._jxBoat; const N = w.N, g = new THREE.Group(), P = w.arch.boat({ l: 5.6, lit: false, canopy: false }); g.add(N.mesh(N.merge(P.s)));
  // 船帮上的积雪、船里的鱼篓
  const snow = [], n = 16; for (const s of [-1, 1]) for (let i = 1; i < n; i++) { const t = i / n, q = Math.abs(t * 2 - 1), W = .84 * Math.pow(Math.max(0, 1 - Math.pow(q, 2.6)), .75) + .1, K = .36 + .62 * Math.pow(q, 3); if (i % 5) snow.push(N.ball(.13, { color: i % 2 ? '#f6f4ee' : '#e6ebf0', scale: [.7, .42, 1.75], pos: [s * W, K, (t - .5) * 5.6] }, 1)); }
  g.add(N.mesh(snow), N.mesh([N.cyl(.2, .15, .3, { color: '#a5814e', pos: [.12, .14, -1.75], jitter: .3 }, 12), N.cyl(.13, .2, .08, { color: '#8a683c', pos: [.12, .32, -1.75] }, 12)]));
  // 孤舟就是孤舟：把场景里原来的两条船收起来
  const bx = new THREE.Box3(); w.scene.updateMatrixWorld(true); w.scene.traverse((m) => { if (m.name !== 'arch' || !m.isMesh) return; bx.setFromObject(m); const X = (bx.min.x + bx.max.x) / 2, Z = (bx.min.z + bx.max.z) / 2, s = Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z); if (s < 9 && (Math.hypot(X + 26, Z + 78) < 5 || Math.hypot(X - 11.4, Z + 22.6) < 5)) m.visible = false; });
  g.rotation.y = BOAT.deg / 57.2958; g.position.set(BOAT.x, LV, BOAT.z); w.add(g); const st = w._jxBoat = { g, rock: 0 }; w.onUpdate((t, dt) => { st.rock *= Math.exp(-dt * .9); g.rotation.z = Math.sin(t * 2.1) * (.008 + st.rock * .07); g.position.y = LV + Math.sin(t * .8) * .012; }); return st;
}
export function trail(w, game) {
  const N = w.N, parts = [], S = [0]; for (let i = 1; i < TRAIL.length; i++) S.push(S[i - 1] + Math.hypot(TRAIL[i][0] - TRAIL[i - 1][0], TRAIL[i][1] - TRAIL[i - 1][1]));
  for (let s = 0, k = 0; s < S.at(-1); s += .62, k++) { let i = 1; while (S[i] < s) i++; const a = TRAIL[i - 1], b = TRAIL[i], u = (s - S[i - 1]) / (S[i] - S[i - 1]), dx = (b[0] - a[0]) / (S[i] - S[i - 1]), dz = (b[1] - a[1]) / (S[i] - S[i - 1]), f = k % 2 ? .13 : -.13, x = a[0] + (b[0] - a[0]) * u + dz * f + Math.sin(k * 1.7) * .05, z = a[1] + (b[1] - a[1]) * u - dx * f; parts.push(N.ball(.15, { color: k % 3 ? '#8f9aa8' : '#7f8a99', scale: [.62, .16, 1.25], rot: [0, Math.atan2(dx, dz), 0], pos: [x, w.heightAt(x, z) + .012, z] }, 1)); }
  // 走到哪儿露到哪儿；埋的时候从屋门口那头一个一个平掉
  const m = N.mesh(parts); m.castShadow = false; m.frustumCulled = false; w.add(m); const G = m.geometry, n = parts.length, per = (G.index ? G.index.count : G.attributes.position.count) / n; let a = 0, b = 0, mode = 0; const draw = () => { m.visible = b > a; G.setDrawRange(Math.floor(a) * per, Math.max(0, Math.floor(b) - Math.floor(a)) * per); }; draw();
  w.onUpdate((t, dt) => { if (mode === 1 && b < n) { const p = game?.pl?.pos; if (p) { let best = 9, bi = 0; for (let i = 1; i < TRAIL.length; i++) { const A = TRAIL[i - 1], B = TRAIL[i], X = B[0] - A[0], Z = B[1] - A[1], u = Math.max(0, Math.min(1, ((p.x - A[0]) * X + (p.z - A[1]) * Z) / (X * X + Z * Z))), d = Math.hypot(p.x - A[0] - X * u, p.z - A[1] - Z * u); if (d < best) { best = d; bi = (S[i - 1] + (S[i] - S[i - 1]) * u) / .62; } } if (best < 6 && bi > b) { b = bi; draw(); } } } if (mode === 2 && a < n) { a += dt * 7; draw(); } });
  return { show() { if (!mode) mode = 1; }, all() { mode = 1; a = 0; b = n; draw(); }, bury() { mode = 2; }, m };
}
