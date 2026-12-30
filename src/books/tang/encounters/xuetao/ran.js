// 关卡「染纸」：按住，纸入缸；松开，提起来。湿的时候比干了深，得提前收手。浅了能再染一遍，深了回不去。
import { Layer, Snd, clamp, lerp } from '../_kit.js';
import { sheet, thTex, unpack, DYE } from './fx.js';
const WANT = .5;
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, S = w.xt, T = w.THREE, { N } = w, L = new Layer(ctx), snd = new Snd(ctx), F = g.state.flags, me = ctx.player.actor, [X, Z] = S.LAY.dye, V = (x, y, z) => new T.Vector3(x, y, z), port = () => w.camera.aspect < 1;
  const top = S.dyeTop, H = .6, W = .84, UP = 1.62, DN = top - .36, root = new T.Group(), p = sheet({ w: W, h: H, seed: 4, tr: .5 }), map = unpack(F.xt_map); if (map) { p.u.uTh.value = thTex().put(map.map((v) => v * .55 + .4)); p.u.uHas.value = 1; } p.m.position.y = 0; root.add(p.m, N.mesh([N.cyl(.02, .02, 1.7, { color: '#a08c58', pos: [0, H / 2 + .03, 0], rot: [0, 0, 1.571] }, 6), N.cyl(.006, .006, .9, { color: '#d8caa0', pos: [-.5, H / 2 + .46, 0] }, 4), N.cyl(.006, .006, .9, { color: '#d8caa0', pos: [.5, H / 2 + .46, 0] }, 4)])); root.position.set(X, UP, Z); w.add(root);
  // 她折的那一朵，插在瓶里：颜色就是要的颜色
  const want = N.mixc('#f8f2e2', DYE, WANT), fl = [], hex = '#' + want.getHexString(), hexL = '#' + want.clone().lerp(new T.Color('#fff4ea'), .3).getHexString(); for (let q = 0; q < 2; q++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + q * .52, r = q ? .062 : .1; fl.push(N.part(new T.SphereGeometry(.066, 8, 6), { color: q ? hexL : hex, scale: [1, .3, 1.15], pos: [Math.sin(a) * r, q ? .035 : 0, Math.cos(a) * r], rot: [-.5 - q * .4, a, 0] })); } fl.push(N.ball(.024, { color: '#e2bf5a', pos: [0, .06, 0] }, 1)); const flower = N.mesh(fl, N.solidMat({ line: .2, wash: .3 })); flower.scale.setScalar(1.35); flower.rotation.x = .95; const vase = N.mesh([N.part(new T.LatheGeometry([[.001, 0], [.08, 0], [.13, .12], [.05, .28], [.045, .36], [.065, .4]].map((q) => new T.Vector2(...q)), 14), { color: '#7f9c96' }), N.tube([[0, .3, 0], [.02, .5, .01], [.03, .62, .05]], [.012, .01, .008], { color: '#6f8a5a' }, 5), N.box(.4, .62, .4, { color: '#8d7355', pos: [0, -.31, 0], jitter: .2 })], N.solidMat({ side: T.DoubleSide })); const stand = new T.Group(); flower.position.set(.03, .66, .1); stand.add(vase, flower); stand.position.set(X + .98, .62, Z + .12); w.add(stand); if (S.ping) S.ping.visible = false;
  run.full = false; w.place(me, 'ran'); ctx.player.lock(true); me.g.visible = false; if (port()) w.shot(V(X + .32, 1.95, Z + 3.0), V(X + .3, 1.12, Z), 44, 3); else w.shot(V(X + .5, 1.75, Z + 2.5), V(X + .36, 1.1, Z), 44, 3); w.cut();
  let amt = 0, wet = 0, dep = 0, dips = 0, was = false, idle = 0, t = 0, told = 0, done, hold = 0, fin = 0, drip = 0; const end = new Promise((r) => { done = r; }), xue = (s, ms = 2700) => { const a = g.actor('xue'); L.say('xue', s, { at: a?.g.visible && !port() ? a : null, dy: 1.75, ms }); };
  ui.interact('入缸'); L.tip('按住入缸，松开提起来。照着那朵花染', 5); ctx.hint('湿的时候深，干了就淡');
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); t += dt; const want2 = !fin && (g.auto ? t > .6 && !run.full && !(run.full = amt >= WANT - .03) : input.buttons.has('interact')); if (want2 && !was) { snd.play('water', .4, 1.2); if (dep < .1) { dips++; hold = 0; } } if (!want2 && was) snd.play('splash', .3, 1.4); was = want2;
    dep = clamp(0, 1, dep + (want2 ? 2.3 : -1.9) * dt); root.position.y = lerp(UP, DN, dep * dep * (3 - 2 * dep)); const line = (top - (root.position.y - H / 2)) / H, inn = clamp(0, 1, line); p.u.uLine.value = line > 0 && line < 1 ? line : line >= 1 ? 1.2 : -1;
    if (inn > .5) { amt += (1 - amt) * .2 * dt * inn; wet = 1; hold += dt; idle = 0; } else { wet = Math.max(0, wet - dt / 3.1); if (dips && dep < .05) { idle += dt; if ((drip -= dt) < 0 && wet > .3) { drip = .5 + (1 - wet); snd.play('drip', .3 * wet); } } }
    p.u.uWet.value = wet; p.u.uAmt.value = clamp(0, 1, amt * (1 + .62 * wet));
    if (!want2 && dips && wet > .6 && !told) { told = 1; xue('湿的不算。等它干。'); }
    if (dips && !fin && dep < .05 && wet <= 0) { if (told < 2) { told = 2; const e = amt - WANT; if (e < -.09) { xue('淡了。可以再来一遍。'); L.tip('再按住，再染一遍。不动，就是它了', 4); } else if (e > .09) xue(e > .24 ? '……这能拿去唱戏。' : '深了。深了就回不去。'); else xue('就这个。'); if (e > -.09) fin = 2.4; } if (idle > 9.5) fin = 1; if (dips >= 4) fin ||= 2; } if (want2 && told === 2) told = 1;
    if (fin && (fin -= dt) <= .02) { fin = 9; done(); } if (!dips && t > 25) xue('它自己不会下去。', 2000), t = 14; L.update(dt);
  });
  try { await end; } finally { stop(); w.scene.remove(root, stand); if (S.ping) S.ping.visible = true; me.g.visible = true; ui.interact(null); ctx.player.lock(false); L.dispose(); w.follow(); }
  const e = amt - WANT; F.xt_amt = Math.round(amt * 100) / 100; F.xt_c = e < -.09 ? 'dan' : e > .09 ? 'shen' : 'zheng'; const o = Math.abs(e);
  return { result: 'win', stars: 1 + (o < .13) + (o < .06), score: Math.max(5, Math.round(100 - o * 180)), detail: [['离那朵花', o < .06 ? '几乎一样' : e < 0 ? '淡一些' : '深一些'], ['下了几回缸', dips + ' 回']] };
}
