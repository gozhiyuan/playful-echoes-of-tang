// 早发白帝城 · V2：整部用画。前两句还有地方可看，后两句快到只剩颜色；“已过”二字落下，一切停住，江忽然宽了。
import { painted } from '../../../engine/painted.js';
const cl = (x) => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export default { id: 'c6_baidi', async create(S) {
  const [L1, L2, L3, L4] = S.lines.map((l) => l.cut ?? l.start), D = S.dur, go = S.cue('launch') || 3.4, open = S.cue('open') || 24.6, v = S.aspect < 1; S.titleColor = '#2b2320'; S.titleEnd = go + 1.6; S.titleCard?.(); S.subtitles.color = '#2a2320';
  // 早年在这儿留过东西的，船过去的时候往回看一眼
  { const F = S.F, q = F.leave_word ? [`石头上那个“${F.leave_word}”字，已经看不见了。`, 'The word I cut in the rock was already out of sight.'] : F.leave_tree === 'tree' ? ['坡上那棵大树，已经看不见了。', 'The great tree on the slope was already out of sight.'] : F.leave_tree === 'pier' ? ['码头边那个树桩，已经看不见了。', 'The stump by the landing was already out of sight.'] : null; if (q) S.say(open + 4.2, open + 8.2, ...q); }
  const near = L2 - 1.1, wild = L3 - .9, blur = L4 - .8, boat = (o = {}) => ({ art: 'run/boat_l', sprite: 1, h: 2.9, cut: .02, order: 20, tilt: (t) => Math.sin(t * 2.3) * .02 + Math.sin(t * 5.1) * .008, ...o });
  const acc = (v0, a) => ({ D: (u) => -(v0 * u + a * u * u / 2), V: (u) => v0 + a * u }), run1 = acc(1.6, 2.6), run2 = acc(17, 5.5);
  const LY = (o = {}) => [{ art: 'run/sky', y: 0, h: 9.6, k: .015, order: 0, blur: 0 }, { art: 'run/far', tile: 1, y: 1.6, h: 5.6, k: .1, order: 2, haze: .28, off: .1 }, { art: 'run/mid', tile: 1, y: 1.5, h: 7.4, k: .34, order: 4, haze: .05, off: o.off || 0 }, { art: 'run/water', y: -1.4, h: 4.1, k: .85, order: 8, water: 1 }, boat(o.boat), { art: 'run/fg', y: -1.5, h: 3.2, k: 1.9, order: 60, blur: 1.4, off: .3, a: o.fg }];
  const P = await painted(S, [
    // 朝辞白帝彩云间：先在云上，再往下找到那条船
    { a: 0, b: go + 1.2, art: 'baidi/gate_759', from: [.5, .62, 1.12], to: [.5, .5, 1.02], par: .03, mist: .25, v: { from: [.5, .6, 1.1], to: [.52, .5, 1] } },
    { a: go, b: near + .5, art: 'cg/f6_dawn', from: [.5, .7, 1.25], to: [.46, .4, 1.06], par: .035, inn: 1.3, flow: 1, v: { from: [.62, .6, 1.1], to: [.44, .5, 1] } },
    // 千里江陵一日还：长卷越流越快。船往左走，和李白特写的朝向一致（人不能镜像，衣襟会反）
    { a: near, b: wild + .6, run: true, ...run1, cam: (u, d, p) => [0, p ? 4.7 : 3.6 + .2 * ss(0, d, u), (p ? 10.6 : 7.2) + (p ? .4 : 1.6) * ss(0, d, u)], layers: LY({ boat: { x: v ? 0 : 1.2, y: v ? .55 : 1, dx: (u, d) => -.8 * ss(0, d, u) }, fg: (u) => ss(0, 2, u) }) },
    // 两岸猿声啼不住：仰头，崖上一串影子
    { a: wild, b: wild + (blur - wild) * .56, art: 'cg/f6_gibbon', from: [.36, .62, 1.3], to: [.7, .5, 1.12], par: .05, inn: .55, lin: 1, v: { from: [.35, .6, 1.12], to: [.66, .5, 1.02] } },
    { a: wild + (blur - wild) * .5, b: blur + .3, art: 'cg/f6_prow', from: [.62, .5, 1.16], to: [.5, .52, 1.04], par: -.04, inn: .5, v: { from: [.62, .5, 1.06], to: [.52, .5, 1] } },
    // 轻舟已过万重山：山甩成颜色
    { a: blur, b: open + .9, run: true, ...run2, cam: (u, d, p) => [0, p ? 4.7 : 3.75, (p ? 10.6 : 8.4) - .9 * ss(0, d, u)], layers: LY({ off: .4, boat: { x: v ? 0 : -.3, y: v ? .6 : 1.05 } }) },
    // 已过：从船上一口气退出去，江越退越宽
    { a: open, b: D + 1, art: 'cg/c6_wide', from: [.5, .32, 2.15], to: [.5, .52, 1.0], par: .022, inn: 1.5, flow: 1, v: { from: [.5, .34, 1.7], to: [.5, .5, 1] } },
  ]);
  const U = S.post.u; return { update(t) { P.at(t); const F = U.uFade.value; F.set(.95, .92, .85, 0); if (t < .9) F.w = 1 - ss(0, .9, t); if (t > D - 1.8) F.w = ss(D - 1.8, D - .1, t); }, dispose: P.dispose };
} };
