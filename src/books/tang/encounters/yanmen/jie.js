// 关卡「接句」：他骑着驴在前头，想到一句，写了就往后扔，头也不回。口袋归我背。
// 口袋底下有个窟窿：跑快了漏；按住把它捏上，又跑不快。落了地的，趁风没来还能捡。
import { Layer, Snd, clamp, lerp } from '../_kit.js';
import { STRIPS, strip, blot, bag, NUM, M } from './fx.js';
const X0 = -50, X1 = 30, FLY = 2.05;
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, S = w.ym, T = w.THREE, L = new Layer(ctx, true), snd = new Snd(ctx), F = g.state.flags, me = ctx.player.actor, rz = S.rz;
  const lv = w.actors.get('ym_lv') || await w.spawn('ym_lv', M.lv, { x: X0, z: rz(X0), yaw: Math.PI / 2 }), he = w.actors.get('lihe') || await w.spawn('lihe', M.he, { x: X0, z: rz(X0), yaw: Math.PI / 2 }), tong = g.actor('batong'); lv.g.visible = he.g.visible = true; if (!he.mount) g.stage.ride(['lihe', 'ym_lv']); if (tong) { tong.path = null; }
  const list = STRIPS.map((s, i) => ({ ...s, txt: s.t, i, st: 'wait' })), live = [], V3 = () => new T.Vector3(), sack = bag(w), tmp = V3(); w.add(sack); let x = X0, sp = 0, hold = 0, t = 0, n = 0, lost = 0, leaks = 0, leak = 0, px = X0 - 3.4, pz = rz(X0 - 3.4) + .5, yaw = Math.PI / 2, vx = 0, vz = 0, next = 0, done, fin = 0, tipd = 0, was = false, step = 0; const end = new Promise((r) => { done = r; });
  lv.path = null; lv.basePose = 'idle'; ctx.player.lock(true); me.path = null;
  const spd = 2.45, port = () => w.camera.aspect < 1, say = (k, s, a, ms = 1900, dy = 1.3) => L.say(k, s, { at: a, ms, dy });
  const toss = (q) => { q.st = 'fly'; q.t = 0; const a = Math.sin(q.i * 2.39 + 1) * (q.i < 2 ? 1.1 : 3), X = x - 2.6 - (q.i * 7 % 5) * .42; q.to = V3().set(X, 0, clamp(rz(X) - 3.2, rz(X) + 3.4, rz(X) + a)); q.to.y = w.heightAt(q.to.x, q.to.z); q.from = V3().set(x - .1, w.heightAt(x, rz(x)) + 2.15, rz(x)); q.m = strip(w, q.txt, { W: .3, H: .8 }); q.b = blot(w); q.b.position.set(q.to.x, q.to.y + .1, q.to.z); q.b.visible = true; w.add(q.m); live.push(q); he.once?.('throw', { sec: .9 }); snd.play('page', .5); if (q.say) say('he', q.say, he, 2000); };
  const got = (q, how) => { q.st = 'got'; q.gt = 0; n++; snd.play('paper', .6, 1.1); q.b.visible = false; say('st', q.txt || '（空的）', me, 1500, 2.15); if (!q.txt) setTimeout(() => L.el.isConnected && say('st', '他扔顺手了。', me, 1500, 2.15), 1100); void how; };
  const drop = (q, X, Z) => { q.st = 'down'; q.t = 0; q.m.visible = true; q.to.set(X, w.heightAt(X, Z), Z); q.m.position.set(X, q.to.y + .06, Z); q.m.rotation.set(-Math.PI / 2, 0, q.i); q.u0 = 1; };
  L.tip(input.touch ? '推摇杆，跑到影子底下接' : '方向键，跑到影子底下接', 4.5); ctx.hint('他扔他的，你接你的'); ui.interact('捏住窟窿');
  const bagN = [];   // 袋里的顺序，漏的是最后进去的
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05) * (g.fast ? 2.5 : 1); t += dt; const F0 = live.filter((q) => q.st === 'fly' || q.st === 'down');
    // 驴自己走，他要写字的时候慢下来
    hold = Math.max(0, hold - dt); const q0 = list[next]; if (q0 && x >= q0.x) { next++; hold = .9; toss(q0); } const go = x < X1 && t > 1 ? (hold > 0 ? .9 : spd) : 0; sp = lerp(sp, go, Math.min(1, dt * 4)); x += sp * dt; const zz = rz(x), dz = rz(x + .5) - zz, ya = Math.atan2(.5, dz); lv.pos.set(x, w.heightAt(x, zz), zz); lv.targetYaw = ya; lv.moveSp = sp; if (sp > .2) { if (lv.pose !== 'walk') lv.play('walk'); } else if (lv.pose !== 'idle') lv.play('idle');
    // 我
    let ix = input.move.x, iy = input.move.y, pin = input.buttons.has('interact'); if (g.auto) { const a = F0.sort((p, q) => (p.st === 'fly' ? p.t : 9) - (q.st === 'fly' ? q.t : 9))[0], tx = a ? a.to.x : x - 3.4, tz = a ? a.to.z : rz(x - 3.4), dx = tx - px, dd = tz - pz, d = Math.hypot(dx, dd); pin = d < 1.6; const k = d > .15 ? Math.min(1, d) / d : 0; iy = dx * k; ix = dd * k; }   // 镜头朝东：上是往前（+x），右是往南（+z）
    const mg = Math.hypot(ix, iy), v = (pin ? 1.7 : 4.5) / Math.max(1, mg); vx = lerp(vx, iy * v, Math.min(1, dt * 8)); vz = lerp(vz, ix * v, Math.min(1, dt * 8)); px = clamp(x - 9, x - 1.25, px + vx * dt); pz = clamp(rz(px) - 3.9, rz(px) + 4.3, pz + vz * dt); const ms = Math.hypot(vx, vz); me.pos.set(px, w.heightAt(px, pz), pz); if (ms > .4) yaw = Math.atan2(vx, vz); me.targetYaw = ms > .4 ? yaw : Math.PI / 2; me.moveSp = ms; const ps = ms > 3.2 ? 'run' : ms > .35 ? 'walk' : 'idle'; if (me.pose !== ps && !me._once) me.play(ps); if (pin !== was) { was = pin; if (pin) snd.play('cloth', .3); }
    // 窟窿
    if (ms > 3 && !pin && bagN.length) { leak += dt * (ms / 4.5); if (leak > 2.3) { leak = 0; leaks++; const q = bagN.pop(); n--; drop(q, px - Math.sin(yaw) * .7, pz - Math.cos(yaw) * .7); q.lk = 1; snd.play('peel_tick', .7); say('me', leaks === 1 ? '漏了！' : '又漏了。', me, 1300, 2.1); if (tipd < 2) { tipd = 2; L.tip(input.touch ? '跑快了底下漏。按住，捏上窟窿' : '跑快了底下漏。按住 E，捏上窟窿', 4.5); } } } else leak = Math.max(0, leak - dt * .8);
    for (const q of live) {
      if (q.st === 'fly') { q.t += dt; const k = q.t / FLY; if (k >= 1) { q.t = 0; drop(q, q.to.x, q.to.z); if (tipd < 1) { tipd = 1; L.tip('掉地上的，趁风没来，走过去捡', 4); } } else { const s = k * k * (3 - 2 * k), sw = Math.sin(q.t * 5 + q.i) * .75 * k * (1 - k) * 2.4; q.m.position.set(lerp(q.from.x, q.to.x, s), lerp(q.from.y, q.to.y + .1, k * k) + Math.sin(k * 3.14) * 1.5, lerp(q.from.z, q.to.z, s) + sw); q.m.rotation.set(.5 + Math.sin(q.t * 6) * .9, Math.PI / 2 + Math.sin(q.t * 3.1) * 1.1 + 3.14, Math.cos(q.t * 4) * .7); q.b.u.uA.value = .45 + .55 * k; q.b.scale.setScalar(1.3 - .55 * k); const d = Math.hypot(q.m.position.x - px, q.m.position.z - pz); if (d < .85 && q.m.position.y - me.pos.y < 1.85 && k > .45) { got(q, 'air'); bagN.push(q); } } }
      else if (q.st === 'down') { q.t += dt; q.b.position.set(q.to.x, q.to.y + .1, q.to.z); q.b.visible = q.t < 3.6; q.b.u.uA.value = .35; if (q.t > .7 && Math.hypot(q.to.x - px, q.to.z - pz) < .85) { me.once?.('pickup', { sec: .7 }); got(q, 'pick'); bagN.push(q); } else if (q.t > 5.4 || q.to.x < x - 11) { q.st = 'gone'; q.t = 0; lost++; q.b.visible = false; } }
      else if (q.st === 'gone') { q.t += dt; q.m.position.x -= dt * 1.5; q.m.position.y += dt * (1.2 - q.t * .3); q.m.position.z += dt * 2.6; q.m.rotation.x += dt * 4; q.m.rotation.z += dt * 3; if (q.t > 3.4) q.m.visible = false; }
      else if (q.st === 'got') { q.gt += dt; const k = Math.min(1, q.gt / .28); sack.getWorldPosition(tmp); q.m.position.lerp(tmp, k); q.m.scale.setScalar(1 - k * .8); if (k >= 1) { q.m.visible = false; q.m.scale.setScalar(1); } }
    }
    const sx = Math.sin(me.yaw), cz = Math.cos(me.yaw); sack.position.set(px + sx * .3 + cz * .16, me.pos.y + 1.02 + Math.sin(t * ms * 2.2) * .03, pz + cz * .3 - sx * .16); sack.rotation.y = me.yaw; sack.rotation.z = Math.sin(t * ms * 2) * .08;
    if (ms > 1 && (step -= dt * ms) < 0) { step = 1.5; snd.play('step_grass', .25); } if (tong) { const k = X0 - 5; void k; }
    const f = port() ? 1.25 : 1, cxx = Math.min(px, x - 3), Cz = lerp(pz, rz(x), .5); w.shot(new T.Vector3(cxx - 5.2 * f, me.pos.y + 3.2 * f, Cz + 3.5 * f), new T.Vector3(cxx + 5, me.pos.y + 1.1, Cz - 1.1), port() ? 58 : 50, t < .1 ? 60 : 4.2); if (t < .1) w.cut();
    if (import.meta.env?.DEV) S.dbg = { x, px, pz, n, leaks, lost, live: live.filter((q) => q.st === 'fly' || q.st === 'down').map((q) => ({ x: q.to.x, z: q.to.z, st: q.st, t: q.t })) };
    ctx.meter(clamp(0, 1, (x - X0) / (X1 - X0)), `袋里 ${NUM(Math.max(0, n))} 张`); if (x >= X1 && !fin) fin = t; if (fin && (t > fin + 6 || !live.some((q) => q.st === 'fly' || q.st === 'down'))) done(); L.update(dt);
  });
  try { await end; } finally { stop(); w.scene.remove(sack); for (const q of live) { w.scene.remove(q.m, q.b); q.m.geometry.dispose(); } ctx.meter(null); ui.interact(null); me.moveSp = lv.moveSp = undefined; me.play('idle'); lv.play('idle'); ctx.player.lock(false); L.dispose(); w.follow(); }
  F.ym_n = n; F.ym_lost = 12 - n; F.ym_zhang = NUM(19 + n); const kept = n / 12;
  return { result: 'win', stars: 1 + (n >= 8) + (n >= 11), score: Math.max(5, Math.round(kept * 100 - leaks * 2)), detail: [['进了口袋', n + ' 张'], ['漏掉过', leaks + ' 回'], ['叫风吹走', (12 - n) + ' 张']] };
}
