// 关卡「一碗姜汤」：从屋门口端到江边。跑，会洒；慢，会凉；风来的时候站住，背过身护着碗。
import { Layer, Snd, clamp, polyline } from '../_kit.js';
import { TRAIL } from './set.js';
const SPILL = ['烫！', '洒了，洒了。', '……又一口。'], END = [3.6, -34.2];
export default async function run(ctx) {
  const { game: g, world: w, player, ui } = ctx, L = new Layer(ctx, true), snd = new Snd(ctx), me = player.actor, at = polyline(TRAIL.map((p) => [...p])); let heat = 1, spill = 0, t = 0, gust = 5, blow = 0, warn = 0, ss = 0, done, sayT = 0, si = 0, shieldT = 0, kept = 0, gusts = 0, puff = 0; const end = new Promise((r) => { done = r; });
  if (Math.hypot(me.pos.x - END[0], me.pos.z - END[1]) < 14) w.place(g.pl, 'hut'); player.lock(false); w.follow(); g.stage.prop(['x_bowl', 'at', 'me/R', 'model=bowl', 'scale=1.2']); L.tip('端到江边。跑会洒，慢会凉', 5); ctx.hint('把姜汤端给江上那个人');
  const amb = setInterval(() => { if (Math.random() < .45 && me.pos.z > -8) { snd.tone(260 + Math.random() * 90, 170, .1, .06, 'sawtooth'); snd.tone(240, 160, .1, .05, 'sawtooth', .2); } }, 2300);
  const stop = ctx.tick((dt) => {
    t += dt; const p = me.pos, mv = g.auto ? blow <= 0 : g.pl.moving, rn = !g.auto && g.pl.running && mv;
    if (g.auto) { if (mv) ss += dt * 4.2; const q = at(ss); p.set(q.x, w.heightAt(q.x, q.z), q.z); me.targetYaw = q.yaw; me.moveSp = mv ? 2 : 0; me.play(mv ? 'walk' : 'idle'); }
    gust -= dt; if (gust < 1 && !warn) { warn = 1; snd.hiss(420, .6, 1.5, .5); L.tip('起风了。站住，护着碗', 2.6); } if (gust < 0) { gust = 7 + Math.random() * 3; blow = 2.3; warn = 0; gusts++; shieldT = 0; snd.hiss(620, .5, 2.2, .9); }
    let loss = .0062; if (rn) loss += .05; if (blow > 0) { blow -= dt; if (mv) loss += .085; else shieldT += dt; if ((puff -= dt) < 0) { puff = .28; g.stage.fx(['snow', 'me+-1.4,.8,.8', '1.3']); } if (blow <= 0 && shieldT > 1.4) { kept++; L.say('me', '还烫。', { at: me, ms: 1300 }); } } else if ((puff -= dt) < 0) { puff = 1.1 - heat * .5; if (heat > .25) g.stage.fx(['breath', 'me/R', (.4 + heat * .5).toFixed(2)]); }
    heat = clamp(0, 1, heat - loss * dt); if (rn) { spill += dt; if (sayT <= 0) { sayT = 2.4; L.say('me', SPILL[si++ % 3], { at: me, ms: 1300, kind: 'loud' }); g.stage.fx(['drip', 'me/R', '1.2']); snd.play('pour', .3); } } sayT -= dt;
    ctx.meter(heat, heat > .72 ? '烫手' : heat > .45 ? '还热着' : heat > .2 ? '温的' : '快凉了'); w.shake = blow > 0 && g.settings.shake ? .04 : w.shake; L.update(dt);
    if (Math.hypot(p.x - END[0], p.z - END[1]) < 2.6) done();
  });
  try { await end; } finally { stop(); clearInterval(amb); ctx.meter(null); ui.interact(null); L.dispose(); me.moveSp = undefined; me.basePose = 'idle'; me.play('idle'); g.stage.prop(['x_bowl', 'off']); }
  g.state.flags.jx_heat = heat > .72 ? 3 : heat > .45 ? 2 : 1; return { result: 'win', stars: g.state.flags.jx_heat, score: Math.round(heat * 100), detail: [['还剩的热气', Math.round(heat * 100) + ' 分'], ['挡住的风', `${kept} / ${gusts} 阵`], ['用时', Math.round(t) + ' 秒']] };
}
