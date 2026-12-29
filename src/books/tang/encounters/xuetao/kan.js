// 关卡「替她看」：她看不清十步以外。从最高那扇窗往西，看见什么说什么，别补。
import { Layer, Snd, clamp, lerp } from '../_kit.js';
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, S = w.xt, T = w.THREE, L = new Layer(ctx), snd = new Snd(ctx), F = g.state.flags, me = ctx.player.actor, [TX, TZ] = S.LAY.tower, FY = S.LAY.floorY, port = () => w.camera.aspect < 1, E = new T.Vector3(TX - 5.5, FY + 1.62, TZ - 1.9);
  const SEE = [
    { id: 'ma', at: [31, 1.2, -44], a: ['院子里有马。三十来匹。', '头都朝着西。'], q: '拴着的？', b: '没拴。门关着。' },
    { id: 'lu', at: [-62, 2, -35], a: ['有条路，往西去的。', '草都踩平了。'], q: '人呢？', b: '没有人。' },
    { id: 'shan', at: [-300, 62, -40], a: ['有山。三层。', '最远那层是白的。'], q: '山后头呢？', b: '看不见。' },
    { id: 'fang', at: [-13, 1.5, -4], a: ['溪边有一堵墙，白的。'], q: '那是我的。', b: '棚子底下有个人，弯着腰。' },
  ];
  ctx.player.lock(true); me.g.visible = false; const xue = g.actor('xue'), vx = xue?.g.visible; let yaw = 0, pit = -.02, z = 0, t = 0, dw = 0, cur = null, n = 0, busy = 0, still = 0, done, hint = 0; const end = new Promise((r) => { done = r; }), got = new Set(), dir = new T.Vector3(), q = new T.Vector3();
  const line = (k, s, ms, y) => { const o = L.say(k, s, { ms, kind: k === 'me' ? 'think' : '' }); o.screen = (W, H) => [W / 2, H * y]; if (k === 'me') { o.el.style.cssText += ';background:radial-gradient(closest-side,rgba(38,32,28,.66),rgba(38,32,28,.42) 62%,transparent);padding:.7em 2.4em'; o.w = o.h = undefined; } L.place(o); };
  ui.interact('眯起眼'); L.tip(ctx.input.touch ? '拖动看。按住，眯起眼看远处' : '移动鼠标或方向键看。按住 E，眯起眼看远处', 5); ctx.hint('看见什么，说什么'); line('xue', '你说。我听着。', 2400, .26);
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05) * (g.fast ? 3 : 1); t += dt; busy -= dt; if (import.meta.env?.DEV) S.dbg = { yaw, pit, n, got: [...got].join(), t }; const k = lerp(1, .42, z); let lx = input.move.x * 1.05 * dt * k + input.look.dx * .0026 * k, ly = input.move.y * .6 * dt * k - input.look.dy * .0022 * k; const zoom = g.auto ? true : input.buttons.has('interact');
    if (g.auto) { const s = SEE.find((e) => !got.has(e.id)); if (s) { q.set(...s.at).sub(E); const a = Math.atan2(-q.z, -q.x), b = Math.atan2(q.y, Math.hypot(q.x, q.z)); lx = clamp(-1.6 * dt, 1.6 * dt, a - yaw); ly = clamp(-dt, dt, b - pit); } } yaw = clamp(-1.0, .78, yaw + lx); pit = clamp(-.5, .3, pit + ly); z = lerp(z, zoom ? 1 : 0, Math.min(1, dt * 5));
    dir.set(-Math.cos(yaw) * Math.cos(pit), Math.sin(pit), -Math.sin(yaw) * Math.cos(pit)); w.shot(E, q.copy(E).addScaledVector(dir, 30).clone(), lerp(52, 19, z), 14);
    let best = null, bd = lerp(.12, .075, z); for (const s of SEE) { if (got.has(s.id)) continue; const v = new T.Vector3(...s.at).sub(E).normalize(), a = v.angleTo(dir); if (a < bd) { bd = a; best = s; } } if (best && best === cur && busy <= 0) { dw += dt * (z > .5 ? 1.7 : .7); if (dw > 1) { dw = 0; got.add(best.id); F['xt_k_' + best.id] = true; n++; const s = best; busy = g.auto ? .4 : s.a.length * 1.9 + 3.6; snd.play('page', .25); s.a.forEach((x, i) => setTimeout(() => L.el.isConnected && line('me', x, 1900, .74), i * 1900)); setTimeout(() => L.el.isConnected && line('xue', s.q, 1700, .26), s.a.length * 1900 + 100); setTimeout(() => L.el.isConnected && line('me', s.b, 1900, .74), s.a.length * 1900 + 1700); still = 0; } } else { dw = 0; cur = best; } still += dt; ctx.meter(null);
    if (busy <= 0 && n < 3 && still > 11 && hint < 3) { hint++; still = 4; line('xue', ['还有呢？', '近处呢？楼底下。', '往左边点。溪那边。'][hint - 1], 2200, .26); } if (busy <= 0 && (n >= 4 || n >= 3 && still > 7 || n >= 1 && t > 75 || t > 110)) done(); L.update(dt);
  });
  try { await end; } finally { stop(); me.g.visible = true; if (xue) xue.g.visible = vx; ui.interact(null); ctx.player.lock(false); L.dispose(); w.follow(); }
  return 'win';
}
