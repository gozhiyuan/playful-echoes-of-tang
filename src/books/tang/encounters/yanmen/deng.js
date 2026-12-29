// 夜里。他趴在案上睡着了，她在灯底下补口袋。没有目标，也不提示。坐得住，就听得见豆子。躺下，或者过去跟她说话，就过去了。
import { Layer, Snd } from '../_kit.js';
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, S = w.ym, { N } = w, L = new Layer(ctx), snd = new Snd(ctx), F = g.state.flags, me = ctx.player.actor, mu = g.actor('limu'), bed = w.points.bed_me; let t = 0, still = 0, n = 0, bt = 0, done, was = false, lx = me.pos.x, lz = me.pos.z; const end = new Promise((r) => { done = r; }), fly = [];
  ctx.player.lock(false); w.follow(); const d0 = w.cam.dist; w.cam.dist = 3.2; w.cam.snap = 1; ctx.hint?.(''); const bean = N.ball(.02, { color: '#d9b25a' }, 1), mat = N.solidMat({ line: 0 });
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); t += dt; const mv = Math.hypot(me.pos.x - lx, me.pos.z - lz); lx = me.pos.x; lz = me.pos.z; if (mv > .004) still = 0; else still += dt; const near = Math.hypot(me.pos.x - S.jar[0], me.pos.z - S.jar[2]) < 7.5;
    if (near && still > 5 && t > 6) bt -= dt; if (near && still > 5 && t > 6 && n < 14 && bt < 0) { bt = n < 3 ? 2.1 : 1.35; n++; mu?.once?.('pickup', { sec: .9 }); const m = N.mesh([bean.clone()], mat, { cast: false }); m.position.set(S.jar[0] + .02, S.jar[1] + .3, S.jar[2] + .02); w.add(m); fly.push({ m, v: 0 }); }
    for (const f of fly) { if (f.end) continue; f.v += 5 * dt; f.m.position.y -= f.v * dt; if (f.m.position.y < S.jar[1] - .05) { f.end = 1; f.m.visible = false; snd.tone(1250 + (fly.length * 37) % 160, 760, .05, .13, 'triangle'); snd.hiss(2600, 2.4, .03, .1); } }
    const b = Math.hypot(me.pos.x - bed.x, me.pos.z - bed.z) < 1.5, m = !b && mu && Math.hypot(me.pos.x - mu.pos.x, me.pos.z - mu.pos.z) < 1.8; ui.interact(b ? '躺下' : m ? '跟她说话' : null); const on = input.buttons.has('interact'); if (on && !was && t > .8 && (b || m)) done(); was = on;
    if (n >= 14 && still > 3 && bt < -1.6) { F.ym_dou = true; done(); } if (g.auto && !g.ymWait && t > 1.5) done(); if (t > 240) done(); L.update(dt); if (import.meta.env?.DEV) S.dbg = { deng: 1, n, still, t };
  });
  try { await end; } finally { stop(); w.cam.dist = d0; for (const f of fly) w.scene.remove(f.m); ui.interact(null); L.dispose(); }
  return 'win';
}
