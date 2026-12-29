// 玩法「墙头」：他蹲着，你踩着他。按住，纸上撕开一圈，圈里是去年的院子；松开，是今年的。慢慢对过去，少了什么，动了什么。
import { Layer, Snd, clamp, lerp } from '../_kit.js';
import { LAY, Y0 } from './scene.js';
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, T = w.THREE, L = new Layer(ctx), snd = new Snd(ctx), F = g.state.flags, me = ctx.player.actor, cui = w.actors.get('cuihu'), P = w.peel, E = new T.Vector3(LAY.peek[0], 2.72, LAY.peek[1]);
  const SEE = [
    { id: 'miao', at: [-7.6, .5, -6.4], a: ['去年那儿有四十棵苗。', '今年是四十个坑。土还是湿的。'], h: '崔护: 什么坑？' },
    { id: 'bei', at: [LAY.stool[0], .55, LAY.stool[1]], a: ['凳子去年在屋檐底下。', '搬到树底下来了。上头一杯水。', '满的。'], h: '崔护: 看见什么了？' },
    { id: 'bai', at: [LAY.graft[0] + .5, LAY.graft[1] + .7, LAY.graft[2] + .15], a: ['去年他扶着的那一处，', '长出来一枝，开的是白花。', '还挂着块小木牌。'], h: '崔护: 树还在么？' },
    { id: 'jiq', at: [LAY.hens[0], .2, LAY.hens[1]], a: ['去年是一只鸡。', '今年是一只，带着七只小的。'], h: '崔护: 别踩我耳朵。' },
  ];
  ctx.player.lock(true); me.g.visible = false; let yaw = -.32, pit = -.24, k = 0, t = 0, dw = 0, cur = null, n = 0, busy = 1.4, wob = 0, done, used = 0, hint = 0; const end = new Promise((r) => { done = r; }), got = new Set(), dir = new T.Vector3(), q = new T.Vector3(), LEG = 46;
  const line = (x, ms, y = .78, kind = 'think') => { const o = L.say(kind === 'think' ? 'me' : 'cui', x, { ms, kind }); o.screen = (W, H) => [W / 2, H * y]; if (kind === 'think') { o.el.style.cssText += ';background:radial-gradient(closest-side,rgba(38,32,28,.66),rgba(38,32,28,.42) 62%,transparent);padding:.7em 2.4em'; o.w = o.h = undefined; } L.place(o); };
  ui.interact('对着去年看'); ctx.hint('和去年比，少了什么，动了什么'); L.tip(input.touch ? '拖动看。按住圆钮，圈里是去年' : '鼠标或方向键看。按住 E，圈里是去年', 6);
  const ring = L.add('zh-ring'); ring.style.cssText = 'position:absolute;left:50%;top:50%;width:26vmin;height:26vmin;margin:-13vmin;border-radius:50%;border:1.5px dashed rgba(250,240,220,.5);transition:opacity .3s'; w.shot(E, q.set(-1, 1, -8).clone(), 52, 14); w.cut();
  const stop = ctx.tick((dt0) => {
    const dt = Math.min(dt0, .05) * (g.fast ? 4 : 1); t += dt; busy -= dt; L.update(dt); const on = g.auto ? true : input.buttons.has('interact'); if (on) used += dt; k = lerp(k, on ? 1 : 0, Math.min(1, dt * 6)); const sp = lerp(1, .55, k);
    let lx = input.move.x * .95 * dt * sp + input.look.dx * .0024 * sp, ly = input.move.y * .6 * dt * sp - input.look.dy * .002 * sp; if (g.auto) { const s = SEE.find((e) => !got.has(e.id)); if (s) { q.set(...s.at).sub(E); lx = clamp(-1.3 * dt, 1.3 * dt, Math.atan2(q.x, -q.z) - yaw); ly = clamp(-dt, dt, Math.atan2(q.y, Math.hypot(q.x, q.z)) - pit); } }
    const tired = clamp(0, 1, (t - LEG * .55) / (LEG * .45)); wob += dt * (5 + tired * 9); yaw = clamp(-1.25, .95, yaw + lx); pit = clamp(-.62, .16, pit + ly); const ey = E.y + Math.sin(wob) * .012 * (1 + tired * 4), y1 = yaw + Math.sin(wob * .7) * .012 * tired; dir.set(Math.sin(y1) * Math.cos(pit), Math.sin(pit), -Math.cos(y1) * Math.cos(pit)); w.shot(q.set(E.x, ey, E.z).clone(), q.set(E.x, ey, E.z).addScaledVector(dir, 20).clone(), lerp(54, 40, k), 18);
    P.other = Y0; P.x = P.y = .5; P.k = k * .115; P.want = null; ring.style.opacity = k > .5 ? 0 : 1; if (cui) cui.pos.y = Math.sin(wob) * .01 * tired;
    let best = null, bd = .13; for (const s of SEE) { if (got.has(s.id)) continue; const a = new T.Vector3(...s.at).sub(E).normalize().angleTo(dir); if (a < bd) { bd = a; best = s; } } if (best && best === cur && k > .6 && busy <= 0) { dw += dt; if (dw > .9) { dw = 0; n++; got.add(best.id); F['zh_s_' + best.id] = true; snd.play('page', .3); const s = best; s.a.forEach((x, i) => setTimeout(() => L.el.isConnected && line(x, 1900), g.fast ? 0 : i * 1850)); setTimeout(() => L.el.isConnected && line(s.h.slice(4), 1500, .93, ''), g.fast ? 0 : s.a.length * 1850); busy = g.auto ? .3 : s.a.length * 1.85 + 1.5; hint = t; } } else { dw = 0; cur = best; }
    if (busy <= 0 && t - hint > 12 && n < 4) { hint = t; line(n ? ['左边，那片地。', '树底下。', '右边墙根。'][Math.floor(t / 12) % 3] : '按住了，一处一处对。', 2000); } if (tired > .2 && !run.said) { run.said = 1; line('快……快点。', 1500, .93, ''); }
    if (busy <= 0 && (n >= 4 || t > LEG && got.has('bei') || t > LEG * 1.9)) done();
  });
  if (import.meta.env?.DEV) g._bot = () => { const s = SEE.find((e) => !got.has(e.id)); if (!s) return {}; q.set(...s.at).sub(E); return { yaw: Math.atan2(q.x, -q.z) - yaw, pit: Math.atan2(q.y, Math.hypot(q.x, q.z)) - pit }; };
  try { await end; } finally { g._bot = null; stop(); run.said = 0; P.k = 0; P.want = P.anim = null; me.g.visible = true; if (cui) cui.pos.y = w.heightAt(cui.pos.x, cui.pos.z); ui.interact(null); ctx.player.lock(false); L.dispose(); w.follow(); }
  F.zh_seen = n; return 'win';
}
