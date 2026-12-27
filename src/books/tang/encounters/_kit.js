// 外传共用的小工具。各外传只需要用到其中几样；不想用也行。
import { THREE, rawMat, Snd } from '../modes/_fx.js';
export * from '../modes/_fx.js';

/** 在场景里加点：P(w, { 名: [x, z, 朝向度, y?] }) */
export const addPoints = (w, o) => { for (const [k, [x, z, d = 0, y = null]] of Object.entries(o)) w.point(k, x, z, d, y); };

/** 剧情里每次 @set 之后（以及进场时）都会调用 f(flags) —— 用来让布景跟着 flag 变 */
export const onFlags = (w, game, f) => { const api = (w.api ||= {}), old = api.sync; api.sync = (flags, ...r) => { old?.call(api, flags, ...r); f(flags); }; f(game.state.flags); };

/** 一对可以推开的门扇。o={x,z,deg 门面朝向,w 总宽,h,y,color}；返回 {open(k 0..1, 秒), shake(), k} */
export function doorLeaves(w, o) {
  const N = w.N, a = (o.deg || 0) * Math.PI / 180, W = o.w / 2, h = o.h || 2.5, c = o.color || '#6d4a34', g = new THREE.Group(); g.position.set(o.x, o.y ?? w.heightAt(o.x, o.z), o.z); g.rotation.y = a; w.add(g);
  const leaf = (s) => { const p = []; const n = 5; for (let i = 0; i < n; i++) p.push(N.box(W / n - .012, h - (o.rough ? (i * 7 % 3) * .05 : 0), .055, { color: '#' + N.mixc(c, '#3f2c22', (i * 5 % 4) * .12).getHexString(), pos: [-s * W * (i + .5) / n, h / 2, 0], jitter: .2 })); for (const y of [h * .2, h * .8]) p.push(N.box(W - .04, .1, .04, { color: '#4d3426', pos: [-s * W / 2, y, .045] })); p.push(N.part(new THREE.TorusGeometry(.055, .012, 6, 14), { color: '#b08a45', pos: [-s * (W - .16), h * .46, .07] })); const m = N.mesh(p), q = new THREE.Group(); q.add(m); q.position.x = s * W; g.add(q); return q; };
  const L = leaf(-1), R = leaf(1), box = w.box(o.x, o.z, o.w, .3, o.deg || 0, h); let to = o.k || 0, k = to, T = 1, sh = 0; const st = { g, get k() { return k; }, open(v, sec = 1.6) { to = v; T = sec; if (v > .4) w.removeBox(box); else if (!w.boxes.includes(box)) { w.boxes.push(box); w.navDirty = true; } }, shake() { sh = .35; } };
  if (to > .4) w.removeBox(box); w.onUpdate((t, dt) => { k += Math.max(-dt / T, Math.min(dt / T, to - k)); sh = Math.max(0, sh - dt); const e = k * k * (3 - 2 * k) * 1.75, j = sh ? Math.sin(sh * 70) * .025 * sh * 3 : 0; L.rotation.y = e + j; R.rotation.y = -e - j; }); return st;
}

/** 惊鸟：一群小黑影停在 at 附近，fly() 后绕一圈飞走，roost() 又落回来。at=[[x,y,z],…] */
export function birds(w, at, { color = '#2b2a30', size = 1 } = {}) {
  const N = w.N, body = N.merge([N.ball(.1, { color, scale: [.75, .75, 1.6], pos: [0, .1, 0] }, 1), N.ball(.06, { color, pos: [0, .17, .15] }, 1), N.box(.06, .015, .16, { color, pos: [0, .1, -.2] })]), wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .09, .42, 0, .02, 0, 0, -.1], 3)); wg.computeVertexNormals(); const wing = N.part(wg, { color }), mat = N.solidMat({ side: THREE.DoubleSide, line: .2 });
  const L = at.map((p, i) => { const g = new THREE.Group(), b = new THREE.Mesh(body, mat), l = new THREE.Mesh(wing, mat), r = new THREE.Mesh(wing, mat); l.position.y = r.position.y = .13; g.add(b, l, r); r.scale.x = -1; g.position.set(...p); g.scale.setScalar(size); g.rotation.y = i * 2.3; w.add(g); return { g, l, r, p, i, t: -1 }; });
  let on = 0; w.onUpdate((t, dt) => { for (const b of L) { if (b.t < 0) { b.l.scale.x = .25; b.r.scale.x = -.25; b.l.rotation.z = -1.1; b.r.rotation.z = 1.1; b.g.rotation.x = Math.sin(t * .8 + b.i * 3) > .93 ? .3 : 0; if (!on || b.down) continue; } b.t += dt; const u = b.t - b.i * .16; if (u < 0) continue; const T = on > 0 ? 5 : 3.2, f = Math.sin(t * 17 + b.i) * .9, a = b.i * 1.1 + u * 1.5; b.l.scale.x = 1; b.r.scale.x = -1; b.l.rotation.z = f; b.r.rotation.z = -f; if (on > 0) { const R = Math.min(9, u * 3.2); b.g.position.set(b.p[0] + Math.sin(a) * R, b.p[1] + u * 2 - (u > 3 ? (u - 3) * .4 : 0), b.p[2] + Math.cos(a) * R); b.g.rotation.y = a + 1.57; b.g.visible = u < 14; } else { const s = Math.min(1, u / T), o = b.from; b.g.visible = true; b.g.position.set(o.x + (b.p[0] - o.x) * s, o.y + (b.p[1] - o.y) * s, o.z + (b.p[2] - o.z) * s); if (s >= 1) { b.t = -1; b.down = 1; b.g.position.set(...b.p); if (L.every((q) => q.down)) on = 0; } } } });
  return { list: L, fly() { if (on > 0) return; on = 1; for (const b of L) { b.t = 0; b.down = 0; } }, roost() { if (on <= 0) return; on = -1; for (const b of L) { b.t = 0; b.from = b.g.position.clone(); b.from.y = Math.min(b.from.y, b.p[1] + 6); } } };
}

/** 力道盘：一滴墨来回荡，按下的一刻定轻重。返回 {el, set(x), flash(ok,text), dispose()}；x、区间都是 0..1 */
export function swingBar(L, { zone = [.42, .62], left = '轻', right = '重' } = {}) {
  const e = L.add('kit-bar'); e.innerHTML = ''; const S = (c, t) => { const d = document.createElement('div'); d.className = c; if (t) d.textContent = t; e.append(d); return d; }; S('kb-l', left); const tr = S('kb-t'); S('kb-r', right); const z = document.createElement('i'), d = document.createElement('b'); tr.append(z, d); const m = document.createElement('div'); m.className = 'kb-m'; e.append(m);
  if (!document.getElementById('kit-css')) { const s = document.createElement('style'); s.id = 'kit-css'; s.textContent = `.kit-bar{position:absolute;left:50%;bottom:max(17vh,108px);transform:translateX(-50%);display:grid;grid-template-columns:auto min(46vw,340px) auto;gap:4px 14px;align-items:center;font-size:clamp(16px,2.6vmin,22px);color:#f6eedd;text-shadow:0 1px 5px #14100c,0 0 12px #14100c}.kb-t{position:relative;height:16px;border-radius:9px 7px 10px 8px;background:rgba(243,235,217,.9);box-shadow:0 0 0 1px rgba(42,38,34,.6),0 4px 16px rgba(20,14,8,.4)}.kb-t i{position:absolute;top:0;bottom:0;background:rgba(184,67,47,.72);border-radius:4px}.kb-t b{position:absolute;top:50%;width:24px;height:24px;margin:-12px;border-radius:50% 46% 52% 48%;background:#1f1b19;box-shadow:0 0 0 2px rgba(243,235,217,.8)}.kb-m{grid-column:1/-1;text-align:center;min-height:1.6em;font-size:clamp(18px,3vmin,26px)}`; document.head.append(s); }
  const api = { el: e, zone(a) { z.style.left = a[0] * 100 + '%'; z.style.width = (a[1] - a[0]) * 100 + '%'; }, set(x) { d.style.left = x * 100 + '%'; }, text(t) { m.textContent = t; }, dispose() { e.remove(); } }; api.zone(zone); return api;
}
/** 沿折线取点：返回 (s)=>{x,z,yaw}，并带 .len */
export function polyline(P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const at = (s) => { s = Math.max(0, Math.min(S[S.length - 1] - .001, s)); let i = 1; while (S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1]), a = P[i - 1], b = P[i]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }; at.len = S[S.length - 1]; return at; }
/** 现合成的小声音（音频库里没有的）：dogs 远处狗叫一阵；drip(k) 水滴进碗里，k 0..4 音高 */
export const sounds = (game) => { const s = new Snd({ game, audio: game.audio }); return { dogs(n = 7) { for (let i = 0; i < n; i++) { const f = [250, 330, 210][i % 3], t = i * .27 + Math.random() * .12, v = .05 + .03 * (i % 2); s.tone(f * 1.25, f * .7, .11, v, 'sawtooth', t); s.hiss(f * 3, 1.4, .08, v * .7, t); } }, drip(k = 2, v = .12) { const f = [392, 440, 523, 587, 659][k] * 2; s.tone(f, f * .98, .4, v); s.tone(f * 2, f * 1.95, .12, v * .35); } }; };
