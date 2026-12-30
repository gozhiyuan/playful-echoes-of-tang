// 手指。61 根骨头的人物（丝绸人一路）每只手十五节指骨，动作集里没有它们的轨，所以在这里补：站着是松开的手，走着微蜷，跑起来攥拳，
// 作揖、递东西是平掌，指人伸食指；手里有东西时按那件东西的形状一节一节弯下去，碰着就停（wrap），拇指从对面压上来。
// 弯多少只在换姿势、换东西时算一次，按手的大小记住；平时每帧只是把三十个角度往目标挪一点。31 根骨头的模型（手机）只借这里的手形去算怎么拿，手指不动。
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), DIG = ['index', 'middle', 'ring', 'little', 'thumb'], RE = /^Silk_([LR])_(little|ring|middle|index|thumb)_([123])$/, clamp = (a, b, x) => Math.max(a, Math.min(b, x));
export const CH = 20; // 一只手二十个数：四指各 [根节 中节 末节 张开]，拇指 [根节 中节 末节 对掌]，弧度
const TH = 16, HAND = .06; // HAND：大人腕到中指根，米
// 省料的身子（手机、低画质）只有手骨没有指骨。手骨的朝向和精细身子一样，照着补十五节看不见的，拿东西、扶东西的算法就都能用；手指本身不动
const GHOST = [[-.0497, -.0336, .023], [-.0226, -.0228, .0023], [-.0109, -.0164, .0013], [-.0497, -.0336, .0077], [-.0259, -.025, .0008], [-.0129, -.0177, .0004], [-.0497, -.0336, -.0077], [-.0243, -.0239, -.0008], [-.0119, -.0171, -.0004], [-.0497, -.0336, -.023], [-.0185, -.02, -.0023], [-.0085, -.0148, -.0013], [-.0146, -.0087, .014], [-.0133, -.0089, .011], [-.024, -.027, .018]];
function ghosts(root) {
  const S = {}; for (const s of ['R', 'L']) { const o = root.getObjectByName('hand_' + s), p = o?.position; if (!o?.isBone) return null; const len = p.length(), e = s === 'R' ? 1 : -1; if (len < .1 || len > .4 || Math.abs(p.x / len * e + .829) > .03 || Math.abs(p.y / len + .559) > .03) return null; const k = len / .2363; S[s] = { side: s, bones: GHOST.map((v, i) => { const b = new THREE.Bone(); b.name = `Silk_${s}_${DIG[i / 3 | 0]}_${i % 3 + 1}`; b.position.set(v[0] * e, v[1], v[2]).multiplyScalar(k); b.parent = o; return b; }) }; }
  S.ghost = true; return S;
}
/** 找齐两只手的指骨；不全就是 null。手的坐标：F 指尖方向，N 掌心朝外，T 拇指那一侧 */
export function handsOf(root) {
  let S = { R: null, L: null }, n = 0; root.traverse((o) => { const m = o.isBone && RE.exec(o.name); if (!m) return; (S[m[1]] ||= { side: m[1], bones: [] }).bones[DIG.indexOf(m[2]) * 3 + +m[3] - 1] = o; n++; }); if (n !== 30 && !(n === 0 && (S = ghosts(root)))) return null;
  for (const s of ['R', 'L']) {
    const h = S[s], b = h.bones, ax = (o) => V().fromArray(o.userData.curlAxis || (o.name.includes('thumb') ? [0, s === 'R' ? -.83 : .83, s === 'R' ? .55 : -.55] : [0, 0, s === 'R' ? 1 : -1])).normalize(); h.hand = b[0].parent; h.F = b[3].position.clone().setZ(0).normalize(); h.flex = ax(b[3]); h.N = V().crossVectors(h.flex, h.F).normalize(); h.T = b[0].position.clone().sub(b[9].position); h.T.addScaledVector(h.F, -h.T.dot(h.F)).addScaledVector(h.N, -h.T.dot(h.N)).normalize();
    h.fan = V().crossVectors(h.F, h.T); h.opp = V().crossVectors(h.T, h.N); h.tflex = ax(b[12]); h.k = V(b[3].position.x, b[3].position.y, 0).length() / HAND; h.r = .0076 * h.k; h.off = b.map((o) => o.position.clone()); h.tip = [0, 1, 2, 3, 4].map((i) => h.off[i * 3 + 2].clone().multiplyScalar(i === 4 ? .5 : .82)); h.basis = new THREE.Matrix4().makeBasis(h.F, h.N, V().crossVectors(h.F, h.N)); /* 左手 F×N 是 -T */ h.key = s + Math.round(h.k * 1000);
  }
  return S;
}
// ---------- 角度 → 骨头 ----------
const q1 = Q(), q2 = Q();
/** 第 d 指第 j 节该转成什么样 */
function joint(h, c, d, j, out) { const i = d * 4; if (d < 4) { out.setFromAxisAngle(h.flex, c[i + j]); if (!j && c[i + 3]) out.premultiply(q2.setFromAxisAngle(h.fan, c[i + 3])); } else { out.setFromAxisAngle(h.tflex, c[i + j]); if (!j && c[i + 3]) out.premultiply(q2.setFromAxisAngle(h.opp, c[i + 3])); } return out; }
export function put(h, c) { for (let d = 0; d < 5; d++) for (let j = 0; j < 3; j++) joint(h, c, d, j, h.bones[d * 3 + j].quaternion); }
/** 第 d 指四个点（三个关节、指尖）在手骨坐标里的位置 */
export function finger(h, c, d, P) { q1.identity(); P[0].copy(h.off[d * 3]); for (let j = 0; j < 3; j++) { q1.multiply(joint(h, c, d, j, qj)); P[j + 1].copy(j < 2 ? h.off[d * 3 + j + 1] : h.tip[d]).applyQuaternion(q1).add(P[j]); } return P; }
const qj = Q();
// ---------- 空手的样子 ----------
/** 一个数 = 整根手指弯多少；[a,b,c] = 三节分别写。sp 张开，op 拇指对掌 */
const pose = (i, m, r, l, t = .1, op = .25, sp = 0) => { const c = new Float32Array(CH); [i, m, r, l].forEach((v, d) => { const a = Array.isArray(v) ? v : [v * .85, v * 1.1, v * .72]; c.set(a, d * 4); c[d * 4 + 3] = sp * [1, .25, -.45, -1.2][d]; }); c.set(Array.isArray(t) ? t : [t * .5, t, t], TH); c[TH + 3] = op; return c; };
export const HAND_POSE = {
  relax: pose(.2, .3, .38, .46, .18, .45), walk: pose(.42, .5, .58, .64, .3, .6), fist: pose([1.25, 1.4, .9], [1.3, 1.42, .9], [1.32, 1.42, .9], [1.3, 1.4, .9], [.35, .55, .6], 1.15), loose: pose(.72, .82, .9, .95, .45, .8), palm: pose(-.06, -.05, -.02, .02, 0, .1, .06), spread: pose(-.1, -.08, -.06, -.04, -.1, -.1, .2), give: pose(.06, .12, .2, .26, .05, .2, .04), rest: pose(.14, .18, .24, .32, .12, .35, .05), reach: pose(.3, .32, .36, .42, .15, .75, .06), clasp: pose(.5, .55, .6, .66, .2, .3), cover: pose(.3, .34, .38, .44, .1, .2), point: pose([-.02, .04, .02], [1.2, 1.35, .8], [1.28, 1.38, .85], [1.28, 1.36, .85], [.3, .55, .5], 1.05), sword: pose([.02, .03, .02], [.02, .04, .02], [1.28, 1.35, .8], [1.3, 1.35, .8], [.3, .6, .5], 1.15), orchid: pose([.04, .1, .08], [.62, .62, .3], [.24, .3, .2], [-.04, .12, .1], [.15, .3, .25], .9, .08), chin: pose([.7, .95, .5], [.95, 1.1, .6], [1.05, 1.15, .7], [1.1, 1.15, .7], .3, .7), asleep: pose(.5, .56, .62, .7, .25, .5), string: pose([.35, .6, .35], [.42, .66, .4], [.34, .5, .3], [.15, .3, .2], [.1, .3, .25], .7, .05), press: pose([.62, .85, .5], [.6, .85, .5], [.58, .8, .5], [.5, .75, .45], [.1, .25, .2], .95), hole: pose([.22, .4, .25], [.24, .42, .25], [.24, .4, .22], [.12, .3, .2], [.1, .3, .3], 1.15), hush: pose([-.02, .06, .04], [1.1, 1.2, .7], [1.2, 1.25, .8], [1.2, 1.25, .8], [.25, .5, .4], .95),
};
// 动作名 → [右手, 左手]；写一个就是两手一样。没写的按走、坐、站给
const H = HAND_POSE, POSES = {
  walk: ['walk'], carry_walk: ['clasp'], wade: ['spread'], run: ['fist'], climb: ['clasp'], bow: ['clasp', 'cover'], bow_deep: ['clasp', 'cover'], give: ['give', 'relax'], take: ['reach', 'relax'], beckon: ['give', 'relax'], wave: ['palm', 'relax'], push: ['palm'], hold: ['clasp'], haul: ['fist'], point: ['point', 'relax'], pointup: ['point', 'relax'], scold: ['point', 'loose'], pat: ['cover', 'relax'], hug: ['cover'], clap: ['palm'], cheer: ['fist'], laugh: ['rest'], angry: ['fist'], knock: ['fist', 'relax'], shiver: ['fist'], cough: ['fist', 'relax'], wipe: ['cover', 'relax'], sad: ['loose'], startle: ['spread'], stumble: ['spread'], fall: ['spread'], throw: ['give', 'relax'], pickup: ['reach', 'relax'], reach: ['reach', 'rest'], warm: ['palm'], dust: ['cover'], think: ['chin', 'loose'], recite: ['orchid', 'loose'], dance: ['orchid'], swordform: ['fist', 'sword'], draw: ['fist', 'fist'], sit: ['rest'], kneel: ['rest'], crouch: ['relax'], sleep: ['asleep'], lie: ['asleep'], fish: ['fist'], row: ['fist'], ride: ['fist'], ride_think: ['chin', 'fist'], carry: ['clasp'], play: ['string', 'press'], pipa: ['clasp', 'press'], pipa_fast: ['clasp', 'press'], pipa_still: ['clasp', 'press'], pipa_split: ['clasp', 'press'], pipa_hold: ['cover', 'cover'], pipa_veil: ['cover', 'cover'], flute: ['hole'], write: ['string', 'palm'], drink: ['clasp', 'cover'], toast: ['clasp', 'cover'], talk: ['relax'], talk2: ['give', 'relax'], talk3: ['relax', 'give'], nod: ['relax'], shake: ['relax'], pray: ['palm'], hush: ['hush', 'relax'], sew: ['string', 'press'], standup: ['rest'], sitdown: ['rest'],
}, BARE = {}; for (const k in POSES) { const [r, l = r] = POSES[k]; BARE[k] = { R: H[r], L: H[l] }; }
/** 这个动作里空着的手是什么样 */
export function bare(clip, base, side) { return (BARE[clip] || BARE[(clip || 'idle').replace(/_(sit|robe)$/, '')] || (SAT.test(base) ? BARE.sit : null))?.[side] || H.relax; }
const SAT = /^(sit|drink|write|play|kneel|warm)$/;
// ---------- 照着东西的形状握下去 ----------
const P4 = [V(), V(), V(), V()], pt = V(), pr = V(), pq = Q(), c0 = new Float32Array(CH);
/** 东西的形状：sd(p) = 点到表面多远（里头是负的），p 在东西自己的坐标里 */
export const SHAPE = {
  rod: (ax, r, o = [0, 0, 0]) => { const a = V(...ax).normalize(), t = V(), c = V(...o); return (q) => { const p = pr.copy(q).sub(c); t.copy(p).addScaledVector(a, -p.dot(a)); return t.length() - r; }; },
  lathe: (L) => (p) => { const r = Math.hypot(p.x, p.z), y = p.y; let best = 1e9, inside = false; for (let i = 1; i < L.length; i++) { const [r0, y0] = L[i - 1], [r1, y1] = L[i], dr = r1 - r0, dy = y1 - y0, u = clamp(0, 1, ((r - r0) * dr + (y - y0) * dy) / (dr * dr + dy * dy || 1)); best = Math.min(best, Math.hypot(r - r0 - dr * u, y - y0 - dy * u)); if ((y0 <= y) !== (y1 <= y) && r < r0 + dr * (y - y0) / dy) inside = !inside; } return inside ? -best : best; },
  box: (x, y, z, o = [0, 0, 0]) => (p) => { const a = Math.abs(p.x - o[0]) - x, b = Math.abs(p.y - o[1]) - y, c = Math.abs(p.z - o[2]) - z; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0); },
};
const gapAt = (g, p) => g.sd(pt.copy(p).sub(g.pos).applyQuaternion(pq.copy(g.quat).conjugate())), SEG = [0, .25, .5, .75, 1], q3 = V();
/** 第 j 节离东西多远（减去指头的半径） */
const segGap = (h, g, P, j) => { let m = 1e9; for (const u of SEG) m = Math.min(m, gapAt(g, q3.lerpVectors(P[j], P[j + 1], u))); return m - h.r; };
/** g = { pos, quat 东西在手骨坐标里的位置, sd 形状, on 用哪几指 0..4, op 拇指对掌的范围, curl 不用的手指弯成什么样 }。返回二十个角度 */
export function wrap(h, g) {
  const c = new Float32Array(g.idle || H.loose), LIM = [1.5, 1.65, 1.15], use = g.on || [0, 1, 2, 3, 4];
  for (const d of use) if (d < 4) { // 四指：三节一起弯，哪一节先碰着，它和它前头的就停，后头的接着弯
    const i = d * 4; c[i] = -.3; c[i + 1] = c[i + 2] = -.05; if (g.fan) c[i + 3] = g.fan[d]; let j = 0; const open = () => { finger(h, c, d, P4); for (let s = 2; s >= j; s--) if (segGap(h, g, P4, s) < .0004) return s; return -1; };
    for (let n = 0; n < 140 && j < 3; n++) { const hit = open(); if (hit >= 0) { j = hit + 1; if (n === 0) break; continue; } let moved = false; for (let s = j; s < 3; s++) { const st = .028 * [1, 1.15, .8][s]; if (c[i + s] < LIM[s]) { c[i + s] += st; moved = true; } } if (!moved) break; }
  }
  if (use.includes(4)) { // 拇指：对掌、弯多少都试一遍，要指肚挨着、别的地方不陷进去，还要离食指中指近
    const [o0, o1] = g.op || [.2, 1.7], aim = V(); let n = 0; for (const d of use) if (d < 2) { finger(h, c, d, P4); aim.add(P4[3]); n++; } if (n) aim.multiplyScalar(1 / n); else aim.copy(g.pos); if (g.thumb) { aim.set(...g.thumb).applyQuaternion(g.quat).add(g.pos); }
    c0.set(c); let best = 1e9; const near = V(); for (let o = o0; o <= o1; o += .1) for (let a = -.5; a <= .75; a += .125) for (let b = -.1; b <= .9; b += .14) { c0[TH] = a; c0[TH + 1] = b; c0[TH + 2] = b * .8; c0[TH + 3] = o; finger(h, c0, 4, P4); const pad = segGap(h, g, P4, 2); let deep = 0; for (let s = 0; s < 2; s++) deep = Math.min(deep, segGap(h, g, P4, s)); near.lerpVectors(P4[2], P4[3], .6); const e = Math.abs(pad) * 6 + Math.max(0, -pad) * 20 + Math.max(0, -deep - .001) * 30 + near.distanceTo(aim) * (g.thumb ? 1.2 : .5) + Math.abs(b - .3) * .002; if (e < best) { best = e; c[TH] = a; c[TH + 1] = b; c[TH + 2] = b * .8; c[TH + 3] = o; } }
  }
  for (let i = 0; i < CH; i++) if (!Number.isFinite(c[i])) c[i] = 0; return c;
}
// ---------- 每个人 ----------
/** 会动的手指：抚琴轮着拨，招手一收一放，按弦揉一揉。u 是动作走到第几秒 */
const LIVE = {
  play: (c, s, u) => { if (s === 'R') for (let d = 0; d < 3; d++) { const k = Math.max(0, Math.sin(u * 6.283 + d * 2.1)) ** 3; c[d * 4] += .34 * k; c[d * 4 + 1] += .3 * k; } else for (let d = 0; d < 3; d++) c[d * 4 + 1] += .12 * Math.sin(u * 2.1 + d); },
  beckon: (c, s, u) => { if (s === 'R') { const k = .5 - .5 * Math.cos(u * 7); for (let d = 0; d < 4; d++) { c[d * 4] += .7 * k; c[d * 4 + 1] += .5 * k; } } },
  pipa: (c, s, u) => { if (s === 'L') for (let d = 0; d < 4; d++) c[d * 4 + 1] += .1 * Math.sin(u * 3.1 + d * 1.7); }, pipa_fast: (c, s, u) => { if (s === 'L') for (let d = 0; d < 4; d++) c[d * 4 + 1] += .16 * Math.sin(u * 9.4 + d * 1.7); },
  flute: (c, s, u) => { for (let d = 0; d < 3; d++) { const k = Math.max(0, Math.sin(u * (2.2 + d * .7) + d * 2 + (s === 'R' ? 1.3 : 0))) ** 4; c[d * 4] -= .22 * k; } },
}, tmp = new Float32Array(CH), STRAIGHT = Q();
/** 每帧在动作、胳膊都算完以后调。F = { R, L }（handsOf），F.R.want 是手里东西的握法（holds.js 给），没有就按动作 */
export function fingers(a, F, dt, t) {
  if (F.seed === undefined) { F.seed = 0; for (const c of String(a.id)) F.seed = (F.seed * 31 + c.charCodeAt(0)) % 97; } /* 录片子要每次一样，不用随机数 */ if (F.of !== a.clip) { F.of = a.clip; F.clip = (a.clip || '').replace(/_(sit|robe)$/, ''); } const clip = F.clip, live = LIVE[clip], u = a.act?.time || 0, k = 1 - Math.exp(-dt * 11);
  const aim = /^(point|pointup|scold)$/.test(clip) && !F.R.item ? .75 : 0; F.aim = (F.aim || 0) + (aim - (F.aim || 0)) * k; if (F.aim > .01) F.R.hand.quaternion.slerp(STRAIGHT, F.aim); // 指人的时候腕子是直的，食指才指得准
  if (F.ghost) { for (const s of ['R', 'L']) { const h = F[s]; h.cur ||= new Float32Array(CH); h.cur.set(h.want || bare(clip, a.basePose, s)); } return; }
  for (const s of ['R', 'L']) {
    const h = F[s], g = h.want, to = g || bare(clip, a.basePose, s), c = h.cur || (h.cur = new Float32Array(to)); tmp.set(to); if (live && !(g && s === 'R' && clip !== 'play')) live(tmp, s, u); const life = g ? .006 : .035;
    for (let d = 0; d < 5; d++) { const w = Math.sin(t * (.43 + d * .07) + F.seed + d * 1.9 + (s === 'L' ? 2.4 : 0)) * life; tmp[d * 4] += w; tmp[d * 4 + 1] += w * .8; } // 手指从不真的一动不动
    for (let i = 0; i < CH; i++) c[i] += (tmp[i] - c[i]) * k; put(h, c);
  }
}
