// 坐下、跪下时的衣摆（丝绸人一路）。动作集里八根衣摆骨头已经把袍子摊到了地上；模型自带的 sit / kneel 两个形态键是照“骨头没动”雕的，
// 叠上去等于摊了两遍：下摆反被提起一拃，小腿和靴子全露在外头。所以这两个键在模型取来时重算一遍：
// 先照坐姿把骨头摆好，看腿占了哪些地方（一张高度图），再把布搭上去，低于腿的抬到腿上、短了的往外放一点，抹平，折回静止姿势记成形态键。
// 只算一次，平常不花一分力气。离线烘好的模型在 geometry.userData.seated 里写 1，这里就不再算。
import * as THREE from 'three';
const SK = /^skirt/, LEG = /^(thigh|shin|foot|toe)_/, N = 128, HALF = .8, PX = 2 * HALF / N, clamp = (a, b, x) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };
const cell = (x) => clamp(0, N - 1, (x + HALF) / PX | 0);
/** 每个顶点的混合矩阵：12 个数一组，列优先 */
function blends(o) {
  const J = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, n = J.count, A = new Float32Array(n * 12), Q = o.skeleton.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, o.skeleton.boneInverses[i]).multiply(o.bindMatrix));
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) { const w = W.getComponent(i, c); if (!w) continue; const e = Q[J.getComponent(i, c)].elements, k = i * 12; for (let q = 0; q < 4; q++) for (let r = 0; r < 3; r++) A[k + q * 3 + r] += w * e[q * 4 + r]; }
  return A;
}
/** 圆锥段的上表面压进高度图 */
function capsule(H, a, b, ra, rb) { for (let s = 0; s <= 20; s++) { const t = s / 20, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t, r = ra + (rb - ra) * t; for (let j = cell(z - r); j <= cell(z + r); j++) for (let i = cell(x - r); i <= cell(x + r); i++) { const dx = i * PX - HALF + PX / 2 - x, dz = j * PX - HALF + PX / 2 - z, q = r * r - dx * dx - dz * dz; if (q > 0) H[j * N + i] = Math.max(H[j * N + i], y + Math.sqrt(q)); } } }
const box = (A, r) => { const T = new Float32Array(A.length); for (const [sx, sy] of [[1, N], [N, 1]]) { for (let j = 0; j < N; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[clamp(0, N - 1, i) * sx + j * sy]; for (let i = 0; i < N; i++) { T[i * sx + j * sy] = s / (2 * r + 1); s += A[clamp(0, N - 1, i + r + 1) * sx + j * sy] - A[clamp(0, N - 1, i - r) * sx + j * sy]; } } A.set(T); } return A; };
/** 布底下的高度：先把腿之间的小沟填上，再放缓坡，但不低于腿本身 */
function field(root, meshes, k) {
  const raw = new Float32Array(N * N), p = (n) => root.getObjectByName(n)?.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3();
  for (const s of 'LR') { const a = p('thigh_' + s), b = p('shin_' + s), f = p('foot_' + s), ft = root.getObjectByName('foot_' + s); if (!a || !b || !f) continue; capsule(raw, a, b, .088 * k, .074 * k); capsule(raw, b, f, .064 * k, .05 * k); capsule(raw, f, ft.localToWorld(v.set(0, -.03, .13)), .048 * k, .034 * k); }
  for (const { o, P, leg } of meshes) { const I = o.geometry.index.array; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (!leg[a] || !leg[b] || !leg[c]) continue; for (let u = 0; u <= 4; u++) for (let w = 0; w <= 4 - u; w++) { const q = 4 - u - w, x = (P[a * 3] * u + P[b * 3] * w + P[c * 3] * q) / 4, y = (P[a * 3 + 1] * u + P[b * 3 + 1] * w + P[c * 3 + 1] * q) / 4, z = (P[a * 3 + 2] * u + P[b * 3 + 2] * w + P[c * 3 + 2] * q) / 4, m = cell(z) * N + cell(x); if (y > raw[m]) raw[m] = y; } } }
  const top = raw.slice(), r = 2; for (const st of [1, N]) { const S = top.slice(); for (let i = 0; i < N * N; i++) { let m = S[i]; for (let d = 1; d <= r; d++) { m = Math.max(m, S[i - d * st] || 0, S[i + d * st] || 0); } top[i] = m; } }
  const soft = box(box(top.slice(), 2), 2), H = new Float32Array(N * N); for (let i = 0; i < H.length; i++) H[i] = Math.max(soft[i], raw[i]); return { raw, H };
}
const at = (H, x, z) => { const u = clamp(0, N - 1.001, (x + HALF) / PX - .5), w = clamp(0, N - 1.001, (z + HALF) / PX - .5), i = u | 0, j = w | 0, a = u - i, b = w - j; return (H[j * N + i] * (1 - a) + H[j * N + i + 1] * a) * (1 - b) + (H[(j + 1) * N + i] * (1 - a) + H[(j + 1) * N + i + 1] * a) * b; };
/** 同一处的顶点并成一个，记下谁挨着谁 */
function weld(G, on) {
  const P = G.attributes.position, id = new Int32Array(P.count).fill(-1), m = new Map(); let n = 0; for (let i = 0; i < P.count; i++) if (on[i]) { const k = Math.round(P.getX(i) * 4000) + '_' + Math.round(P.getY(i) * 4000) + '_' + Math.round(P.getZ(i) * 4000); let q = m.get(k); if (q === undefined) m.set(k, q = n++); id[i] = q; }
  const I = G.index.array, T = [], E = Array.from({ length: n }, () => new Set()); for (let t = 0; t < I.length; t += 3) { const a = id[I[t]], b = id[I[t + 1]], c = id[I[t + 2]]; if (a < 0 || b < 0 || c < 0 || a === b || b === c || a === c) continue; T.push(a, b, c); E[a].add(b).add(c); E[b].add(a).add(c); E[c].add(a).add(b); } return { id, n, T, E: E.map((s) => [...s]) };
}
const normals = (P, T) => { const R = new Float32Array(P.length); for (let t = 0; t < T.length; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { R[q] += x; R[q + 1] += y; R[q + 2] += z; } } return R; };
/** 要不要算：有形态键的脸（丝绸人），衣料又没烘过 */
export function needSeat(root) { let face = false, cloth = false; root.traverse((o) => { const d = o.isSkinnedMesh && o.morphTargetDictionary; if (!d) return; if ('Blink' in d) face = true; if ('sit' in d && 'kneel' in d && !o.geometry.userData.seated) cloth = true; }); return face && cloth; }
/** 重算 root 里衣料的 sit / kneel 两个键。clips 是我们的动作集 */
export function reseat(root, clips) {
  if (!needSeat(root)) return false; const L = []; root.traverse((o) => { const d = o.isSkinnedMesh && o.morphTargetDictionary; if (d && 'sit' in d && 'kneel' in d && !o.geometry.userData.seated) L.push(o); });
  const mx = new THREE.AnimationMixer(root); let done = false; root.updateMatrixWorld(true); const hip = root.getObjectByName('thigh_L'), kn = root.getObjectByName('shin_L'), ft = root.getObjectByName('foot_L'); if (!hip || !kn || !ft) return false; const wp = (b) => b.getWorldPosition(new THREE.Vector3()), k = (wp(hip).distanceTo(wp(kn)) + wp(kn).distanceTo(wp(ft))) / .745;
  const S = L.map((o) => { const G = o.geometry, J = G.attributes.skinIndex, W = G.attributes.skinWeight, nm = o.skeleton.bones.map((b) => SK.test(b.name) ? 1 : LEG.test(b.name) ? 2 : 0), n = J.count, sk = new Float32Array(n), leg = new Uint8Array(n), on = new Uint8Array(n); for (let i = 0; i < n; i++) { let l = 0; for (let c = 0; c < 4; c++) { const w = W.getComponent(i, c), t = nm[J.getComponent(i, c)]; if (t === 1) sk[i] += w; else if (t === 2) l += w; } leg[i] = l > .5 ? 1 : 0; on[i] = !leg[i] && sk[i] > .03 ? 1 : 0; } return { o, sk, leg, on, w: weld(G, on) }; });
  for (const name of ['sit', 'kneel']) {
    const c = clips.find((x) => x.name.replace(/^.*\|/, '') === name); if (!c) continue; const a = mx.clipAction(c); a.play(); mx.setTime(0); root.updateMatrixWorld(true); done = true;
    for (const s of S) { const P0 = s.o.geometry.attributes.position, n = P0.count; s.A = blends(s.o); s.P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), q = i * 12; for (let r = 0; r < 3; r++) s.P[i * 3 + r] = s.A[q + r] * x + s.A[q + 3 + r] * y + s.A[q + 6 + r] * z + s.A[q + 9 + r]; } }
    const { raw, H } = field(root, S, k), hp = wp(root.getObjectByName('hips'));
    for (const s of S) lay(s, name, raw, H, hp, k); a.stop(); mx.uncacheClip(c);
  }
  mx.uncacheRoot(root); root.updateMatrixWorld(true); return done;
}
/** 滚边、贴边是另外几圈布，各抹各的就和袍子脱开了：照它静止时挨着的那块大布走 */
function follow(w, G, D) {
  const n = w.n, C = new Int32Array(n).fill(-1), size = []; for (let u = 0; u < n; u++) { if (C[u] >= 0) continue; const c = size.length, st = [u]; C[u] = c; let m = 0; while (st.length) { const x = st.pop(); m++; for (const y of w.E[x]) if (C[y] < 0) { C[y] = c; st.push(y); } } size.push(m); } const big = size.indexOf(Math.max(...size)); if (size.length < 2) return;
  const R = new Float32Array(n * 3), P0 = G.attributes.position; for (let i = 0; i < w.id.length; i++) { const u = w.id[i]; if (u >= 0) { R[u * 3] = P0.getX(i); R[u * 3 + 1] = P0.getY(i); R[u * 3 + 2] = P0.getZ(i); } } const M = []; for (let u = 0; u < n; u++) if (C[u] === big) M.push(u);
  for (let u = 0; u < n; u++) { if (C[u] === big) continue; const q = u * 3, bd = [9, 9, 9], bi = [-1, -1, -1]; for (const v of M) { const x = R[v * 3] - R[q], y = R[v * 3 + 1] - R[q + 1], z = R[v * 3 + 2] - R[q + 2], d = x * x + y * y + z * z; if (d >= bd[2]) continue; const j = d < bd[0] ? 0 : d < bd[1] ? 1 : 2; bd.splice(j, 0, d); bi.splice(j, 0, v); bd.length = bi.length = 3; } if (bi[2] < 0 || bd[0] > .0025) continue; let t = 0, x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { const k = 1 / (bd[j] + 1e-7), v = bi[j] * 3; t += k; x += D[v] * k; y += D[v + 1] * k; z += D[v + 2] * k; } D[q] = x / t; D[q + 1] = y / t; D[q + 2] = z / t; }
}
function lay(s, name, raw, H, hp, k) {
  const { o, w, A, P, sk } = s, G = o.geometry, n = w.n, U = new Float32Array(n * 3), K = new Float32Array(n), cnt = new Uint8Array(n); for (let i = 0; i < w.id.length; i++) { const u = w.id[i]; if (u < 0 || cnt[u]) continue; cnt[u] = 1; for (let r = 0; r < 3; r++) U[u * 3 + r] = P[i * 3 + r]; K[u] = ss(.03, .45, sk[i]); }
  // 往外放：每个方位上，腿伸到多远、下摆到多远
  const B = 48, far = new Float32Array(B), hem = new Float32Array(B), az = (x, z) => ((Math.atan2(x, z) / (Math.PI * 2) + 1.5) * B) % B; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (raw[j * N + i] > .02) { const x = i * PX - HALF + PX / 2 - hp.x, z = j * PX - HALF + PX / 2 - hp.z, b = az(x, z) | 0; far[b] = Math.max(far[b], Math.hypot(x, z)); }
  let low = 9; for (let u = 0; u < n; u++) { const x = U[u * 3] - hp.x, z = U[u * 3 + 2] - hp.z, b = az(x, z) | 0; hem[b] = Math.max(hem[b], Math.hypot(x, z)); } const P0 = G.attributes.position; for (let i = 0; i < w.id.length; i++) if (w.id[i] >= 0) low = Math.min(low, P0.getY(i)); const long = low < .42 * k; // 静止时下摆在膝盖以下才算袍子，短衣不放
  const grow = new Float32Array(B); if (long) { for (let b = 0; b < B; b++) grow[b] = hem[b] > .05 ? clamp(1, 1.4, (far[b] + .035 * k) / hem[b]) : 1; for (let t = 0; t < 3; t++) { const g = grow.slice(); for (let b = 0; b < B; b++) grow[b] = Math.max(t ? 0 : g[b], (g[(b + B - 1) % B] + 2 * g[b] + g[(b + 1) % B]) / 4); } }
  const D = new Float32Array(n * 3), thick = .02 * k, floor = .006;
  for (let u = 0; u < n; u++) { const q = u * 3; if (long) { const x = U[q] - hp.x, z = U[q + 2] - hp.z, f = az(x, z), b = f | 0, a = f - b, g = grow[b] * (1 - a) + grow[(b + 1) % B] * a, r = Math.hypot(x, z) / Math.max(.05, hem[b]), m = (g - 1) * ss(.35, 1, r) * K[u]; D[q] = x * m; D[q + 2] = z * m; } D[q + 1] = Math.max(0, Math.max(at(H, U[q] + D[q], U[q + 2] + D[q + 2]) + thick, floor) - U[q + 1]) * K[u]; }
  const E = new Float32Array(n * 3); for (let t = 0; t < 10; t++) { for (let u = 0; u < n; u++) { const nb = w.E[u], q = u * 3; if (!nb.length) { E[q] = D[q]; E[q + 1] = D[q + 1]; E[q + 2] = D[q + 2]; continue; } let x = 0, y = 0, z = 0; for (const v of nb) { x += D[v * 3]; y += D[v * 3 + 1]; z += D[v * 3 + 2]; } const m = nb.length; E[q] = (D[q] + x / m) / 2; E[q + 1] = (D[q + 1] + y / m) / 2; E[q + 2] = (D[q + 2] + z / m) / 2; } for (let u = 0; u < n; u++) { const q = u * 3; D[q] = E[q] * Math.min(1, K[u] * 4); D[q + 2] = E[q + 2] * Math.min(1, K[u] * 4); const x = U[q] + D[q], z = U[q + 2] + D[q + 2], need = Math.max(at(raw, x, z) + thick * .7, floor) - U[q + 1]; D[q + 1] = Math.max(E[q + 1], need * K[u]); } }
  follow(w, G, D);
  // 折回静止姿势：位移除以混合矩阵；法线照布转了多少跟着转
  const n0 = normals(U, w.T), V = U.slice(); for (let i = 0; i < V.length; i++) V[i] += D[i]; const n1 = normals(V, w.T), N0 = G.attributes.normal, di = o.morphTargetDictionary[name], cntAll = P0.count, dp = new Float32Array(cntAll * 3), dn = new Float32Array(cntAll * 3), m = new THREE.Matrix3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), v = new THREE.Vector3();
  for (let i = 0; i < cntAll; i++) { const u = w.id[i]; if (u < 0) continue; const e = i * 12; m.set(A[e], A[e + 3], A[e + 6], A[e + 1], A[e + 4], A[e + 7], A[e + 2], A[e + 5], A[e + 8]); a.fromArray(n0, u * 3); b.fromArray(n1, u * 3); v.fromBufferAttribute(N0, i); const has = a.lengthSq() > 1e-14 && b.lengthSq() > 1e-14; if (has) { q.setFromUnitVectors(a.normalize(), b.normalize()); v.applyMatrix3(m).normalize().applyQuaternion(q); } m.invert(); if (has) { v.applyMatrix3(m).normalize(); dn[i * 3] = v.x - N0.getX(i); dn[i * 3 + 1] = v.y - N0.getY(i); dn[i * 3 + 2] = v.z - N0.getZ(i); } a.fromArray(D, u * 3).applyMatrix3(m).toArray(dp, i * 3); }
  G.morphAttributes.position[di] = new THREE.BufferAttribute(dp, 3); if (G.morphAttributes.normal) G.morphAttributes.normal[di] = new THREE.BufferAttribute(dn, 3); G.morphTargetsRelative = true;
}
