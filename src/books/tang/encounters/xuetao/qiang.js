// 天亮，纸墙。没有目标，也没有提示。太阳从东边照过来，纸一张一张自己干，干透了松开一个角。墙外头有人走过去。
// 去揭早了会破；一直不动，它们会自己掉下来。
import { Layer, Snd, clamp, smooth } from '../_kit.js';
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, S = w.xt, { N } = w, L = new Layer(ctx), snd = new Snd(ctx), F = g.state.flags, me = ctx.player.actor, ma = g.actor('ma'), boy = g.actor('qboy'), hid = !F.xt_seen, hush = !!F.xt_hushed, W = S.wall, MINE = 2, K = g.auto ? 5 : 1;
  const DRY = [15, 23, 31, 39, 47, 55], ORD = [4, 1, 3, 0, 2, 5], fly = []; let t = 0, was = false, step = 6, vat = 9, cnt = 0, done, horse = 0, tore = 0, took = 0, fell = 0, cur = null; const end = new Promise((r) => { done = r; });
  W.forEach((q, i) => { q.dry = 0; q.off = 0; q.at = DRY[ORD.indexOf(i)]; q.m.visible = true; q.u.uWet.value = 1; q.u.uCurl.value = 0; q.u.uAmt.value = i === MINE ? F.xt_amt ?? .5 : 0; q.u.uHole.value.set(0, 0, 0); q.m.position.set(S.LAY.wallX + .2, 1.45, q.z); q.m.rotation.set(0, Math.PI / 2, 0); });
  const dust = N.puffs({ n: 26, at: [-19.4, 2.2, -6], spread: [1.1, .7, 15], size: [1.4, 3.6], rise: .25, color: '#eadcc0', alpha: .34, life: 7, drift: [.1, -.5], seed: 9 }); dust.visible = false; w.add(dust);
  ctx.player.lock(false); w.follow(); const dist0 = w.cam.dist; w.cam.dist = 3.1; w.cam.yaw = Math.PI / 2 + .15; w.cam.keepYaw = w.cam.snap = 1; ctx.hint?.('');
  const off = (q, how) => { q.off = 1; const n = q.m.clone(); void n; fly.push({ q, t: 0, how }); if (how === 'tear') { tore++; snd.play('peel_tick', .8, .7); snd.play('paper', .8, .7); q.u.uHole.value.set(.34, .74, .34); if (q === W[MINE]) F.xt_torn = true; } else { snd.play('peel_back', .5); if (how === 'fall') fell++; else took++; } };
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .06) * K; t += dt; if (import.meta.env?.DEV) S.dbg = { t, dry: W.map((q) => (q.off ? 2 : q.dry ? 1 : 0)).join('') };
    for (const [i, q] of W.entries()) { const k = clamp(0, 1, t / q.at); if (!q.off) q.u.uWet.value = 1 - smooth(.35, 1, k); if (k >= 1 && !q.dry) { q.dry = t; snd.tone(1500, 900, .035, .12, 'triangle'); snd.play('peel_tick', .55, 1.1); } if (q.dry && !q.off) { q.u.uCurl.value = Math.min(.52, (t - q.dry) * 1.6) + Math.sin(t * 1.7 + i) * .03 + Math.min(.45, Math.max(0, t - q.dry - 14) * .03); if (t - q.dry > (i === MINE ? 24 : 31)) off(q, 'fall'); } }
    for (const f of fly) { if (f.t > 2.2) continue; f.t += dt / K * (K > 1 ? 2 : 1); const k = f.t, m = f.q.m; if (f.how === 'fall') { const y = 1.45 - k * k * .55; m.position.y = Math.max(.08, y); m.position.x = S.LAY.wallX + .2 + k * .55; m.rotation.x = -Math.min(1.5, k * .9) * (y < 1 ? 1 : .4); if (f.t > 2.2) { m.rotation.set(-Math.PI / 2, 0, .3); m.position.y = .05; f.q.u.uCurl.value = .12; } } else { m.position.x = S.LAY.wallX + .2 + k * .55; m.position.y = 1.45 - k * .35; m.rotation.z = Math.sin(k * 2) * .12; if (k > 1.1) m.visible = false; } }
    // 走近了，手自己知道
    const p = me.pos; cur = null; if (p.x < -12.4) for (const q of W) if (!q.off && Math.abs(p.z - q.z) < .95 && (!cur || Math.abs(p.z - q.z) < Math.abs(p.z - cur.z))) cur = q; ui.interact(cur ? '揭' : null); const on = input.buttons.has('interact'); if (on && !was && cur) { me.targetYaw = -Math.PI / 2; me.once?.('reach'); off(cur, cur.dry ? 'peel' : 'tear'); } was = on; if (g.auto && !g.xtWait) for (const q of W) if (q.dry && !q.off) { off(q, 'peel'); break; }
    // 墙外头
    const n = smooth(5, 16, t) * smooth(66, 50, t); dust.visible = n > .12; if (n > .02 && (step -= dt * (3 + n * 11)) < 0) { step = .5 + Math.random(); const a = .05 + .16 * n; snd.hiss(210 + Math.random() * 190, .9, .07 + Math.random() * .05, a * (.5 + Math.random()), 0, .012); if (Math.random() < .12) snd.hiss(900 + Math.random() * 600, 1.6, .05, a * .35); }
    if (hush && cnt < 15 && (vat -= dt) < 0) { vat = 3.5; cnt++; snd.play('splash', .22, 1.25); if (boy && boy.pose !== 'knead') boy.once?.('reach'); }
    if (hid && ma && t > 57) { if (!horse) { horse = 1; ma.walk?.([[-13.4, 8.2]]); } S.door.rotation.y = -smooth(59.5, 61, t) * 1.5; if (horse === 1 && t > 60.6) { horse = 2; ma.path = null; snd.play('horse', .25, .9); } if (horse === 2) { const T = t - 60.6, x = T < 3.4 ? -13.4 - T * 1.75 : -19.3, z = T < 3.4 ? 8.2 : 8.2 - (T - 3.4) * 2.1; ma.pos.set(x, w.heightAt(x, z), z); ma.targetYaw = T < 3.4 ? -Math.PI / 2 : Math.PI; ma.moveSp = 1.9; if (ma.pose !== 'walk') ma.play('walk'); if ((S.clop = (S.clop || 0) - dt) < 0) { S.clop = .34; snd.hiss(520, 2.2, .05, .3 * smooth(16, 3, T)); snd.tone(190, 120, .05, .12 * smooth(16, 3, T), 'triangle'); } } }
    L.update(dt); if (t > (hid ? 74 : 68) && W[MINE].off && fly.every((f) => f.t > 1.4)) done();
  });
  try { await end; } finally { stop(); w.cam.dist = dist0; w.scene.remove(dust); ui.interact(null); L.dispose(); if (!hid) S.door.rotation.y = 0; if (ma) { ma.moveSp = undefined; if (hid) ma.g.visible = false; } for (const q of W) if (!q.off) q.m.visible = false; }
  F.xt_gone = hid; F.xt_wait = !tore && !took; return 'win';
}
