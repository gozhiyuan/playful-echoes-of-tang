// 关卡「白茫」：三十步路。声音会骗人，脚会骗人，冻硬的红旗不会。三段：去取墨；抱着墨找人；领着人回来。
import { Layer, Snd, clamp, lerp, wrap } from '../_kit.js';
import { LAY } from './scene.js';
import { thought } from './fx.js';
const MARK = [ // 撞见的东西：第一回说什么，第二回说什么
  [11.5, 4.2, 3, '一口井。井也很意外。', '又是这口井。'], [-3.8, 15, 2.6, '有人！……是那副铁衣。', '铁衣。它站得比我直。'], [-9, -14.5, 3.4, '一辆车，没有牛。牛比我聪明。', '还是那辆车。'], [25.4, -8.4, 3.4, '车辙。车没动，是我在绕。', '这车今天哪儿也不去。'], [-21, -5, 4, '锅！灶还温着。', '再烤一会儿，就真不走了。'], [-6.6, -11.6, 3.4, '一堆草。看着像三个蹲着的人。', '草堆。你们好。'], [2.4, 17.4, 2.6, '一排枪，都披着雪。', '枪。绕过来了。'], [34, 0, 4, '城门关着。门神脸上也糊了雪。', '城门。走过头了。'],
];
const SPOT = (W, H) => [W / 2, H * (W < H ? .585 : .76)];   // 竖屏让开摇杆
const YUAN = [-5.7, 13.6];
export default async function run(ctx) {
  const { game: g, world: w, player, ui } = ctx, S = w.bx, F = g.state.flags, leg = F.bx_leg || 1, L = new Layer(ctx, true), snd = new Snd(ctx), me = player.actor, wu = g.actor('wu'); if (S.snow < .9) S.setSnow(1);
  const desk = w.P('desk_out'), horse = w.P('horse_c'), T = leg === 1 ? [desk.x, desk.z] : leg === 2 ? [horse.x, horse.z] : YUAN, R = leg === 2 ? 2.4 : 2.1;
  if (Math.hypot(me.pos.x - T[0], me.pos.z - T[1]) < R + 3) w.place(me, leg === 1 ? 'door' : leg === 2 ? 'desk_out' : 'horse_c');   // 单独重闯时
  let heat = leg === 1 ? 1 : F.bx_heat ?? 1, t = 0, done, say = 3, near = 0, far = 1e9, stuck = 0, cat = 0, dir = 1, gust = 1, voice = 2.5, vi = 0, flagSaid = 0, mine = [], lost = 0, falls = 0, puff = 0, grip = 1, tired = 0; const seen = new Set(), at0 = {}; const end = new Promise((r) => { done = r; }), life0 = S.prints.u.uLife.value; S.prints.u.uLife.value = 26; S.freeze = 1; S.white = Math.max(S.white, .5); S.whiteTo = 1;
  player.lock(false); w.follow(); const th = (s, ms = 2600) => { thought(L, s, ms, SPOT); say = 3.2; };
  if (leg === 1) { L.tip('三十步。风大，先站住', 4); ctx.hint('去文书帐取墨。风一停，抬头看旗'); } else if (leg === 2) { L.tip('墨在怀里。跑起来，风就往里灌', 4.5); ctx.hint('把墨带回中军帐'); } else { L.tip('他拽着你的袖子。别走太快', 4.5); ctx.hint('领他回中军帐。旗指着那边'); }
  const CALL = leg === 2 ? ['站住！……我说马。', '你冷不冷？……我说马。', '平安。平安。站好。'] : leg === 3 ? WALK(F) : []; const spd = g.speedK, stepOf = { x: me.pos.x, z: me.pos.z };
  const drop = () => { falls++; heat = Math.max(heat, .5); lost = 0; };
  const stop = ctx.tick((dt) => {
    t += dt; const p = me.pos, mv = g.pl.moving || g.auto, d = Math.hypot(p.x - T[0], p.z - T[1]), windy = S.calm < .35;
    if (g.auto) { const n = w.next(p.x, p.z, T[0], T[1]) || T, a = Math.atan2(n[0] - p.x, n[1] - p.z); w.tryMove(p, Math.sin(a) * 4.4 * dt, Math.cos(a) * 4.4 * dt); p.y = w.heightAt(p.x, p.z); me.targetYaw = a; me.moveSp = 3; me.play('walk'); }
    // 风：吹偏镜头，也就吹偏了路
    if (windy !== !!gust) { gust = windy ? 1 : 0; if (windy) { dir = Math.random() < .5 ? -1 : 1; snd.hiss(380, .5, 2.6, .8); } } if (windy && mv && !g.auto) w.cam.yaw += dir * dt * .2; if (windy && g.settings.shake) w.shake = Math.max(w.shake || 0, .025); g.speedK = windy ? .42 : .7;   // 雪深，跑不起来
    // 冷。站着不动、挨着马和灶，暖和得慢慢回来
    const warmBy = Math.min(Math.hypot(p.x - 1, p.z + 7.4), Math.hypot(p.x + 21, p.z + 5)) < 3.2; let loss = leg === 1 ? .0085 : .0062; if (windy) loss *= 1.7; if (g.pl.running && mv) loss += leg === 1 ? .004 : .02; heat = clamp(0, 1, heat + (warmBy ? .06 : -loss) * dt);
    ctx.meter(heat, leg === 1 ? heat > .5 ? '还暖和' : heat > .2 ? '手没了' : '脚也没了' : heat > .5 ? '墨是活的' : heat > .28 ? '墨稠了' : '墨要冻了'); if ((puff -= dt) < 0) { puff = 1.5; g.stage.fx(['breath', 'me', '.7']); }
    // 自己的脚印
    if (Math.hypot(p.x - stepOf.x, p.z - stepOf.z) > 1.5) { stepOf.x = p.x; stepOf.z = p.z; mine.push([p.x, p.z, t]); if (mine.length > 60) mine.shift(); } if (!seen.has('me') && mine.some((q) => t - q[2] > 9 && t - q[2] < 24 && Math.hypot(q[0] - p.x, q[1] - p.z) < .9)) { seen.add('me'); th('一行脚印！前头有人。', 1900); setTimeout(() => L.el.isConnected && th('……是我。', 2400), 2300); }
    say -= dt; if (say < 0) { for (const [i, m] of MARK.entries()) { const q = Math.hypot(p.x - m[0], p.z - m[1]); if (q < m[2] + .8) { if (at0[i] === undefined || t - at0[i] > 14) { th(at0[i] === undefined ? m[3] : m[4]); } at0[i] = t; break; } }
      if (say < 0 && !flagSaid && t > 5 && LAY.flags.some((f) => Math.hypot(p.x - f[0], p.z - f[1]) < 6)) { flagSaid = 1; th(leg === 1 ? '旗冻硬了。它指着中军帐，那我就倒着走。' : '旗指着中军帐。跟着它。', 3600); } if (say < 0 && leg === 1 && t > 9 && !seen.has('pipa')) { seen.add('pipa'); th('琵琶声从哪边来，它自己也说不准。', 3000); } }
    // 走不到，猫来
    if (d < far - 1.5) { far = d; stuck = 0; } else stuck += dt; if (stuck > 22 && !cat && g.cat) { cat = 1; th('有个黑点在动。', 2400); } if (cat && g.cat) { const c = g.cat, q = Math.hypot(c.pos.x - p.x, c.pos.z - p.z); if (q > 12 || cat === 1) { const n = w.next(p.x, p.z, T[0], T[1]) || T, a = Math.atan2(n[0] - p.x, n[1] - p.z); c.pos.set(p.x + Math.sin(a) * 5, 0, p.z + Math.cos(a) * 5); c.pos.y = w.heightAt(c.pos.x, c.pos.z); c.g.visible = true; cat = 2; } else if (q < 4.4 && !c.path) { const n = w.next(c.pos.x, c.pos.z, T[0], T[1]); if (n) { const l = Math.hypot(n[0] - c.pos.x, n[1] - c.pos.z), k = Math.min(1, 6 / l); c.walk([[lerp(c.pos.x, n[0], k), lerp(c.pos.z, n[1], k)]], true); } } }
    // 人声
    if (CALL.length) { voice -= dt; if (voice < 0 && vi < CALL.length) { if (leg === 2) { L.say('wu', CALL[vi++ % CALL.length], { at: { x: T[0], y: w.heightAt(...T), z: T[1] }, dy: 1.9, ms: 2300, kind: d > 9 ? 'far' : '' }); voice = 6.5; if (vi >= CALL.length) vi = 0; } else { const c = CALL[vi++]; if (c[0] === '我') L.say('me', c.slice(2), { at: me, ms: 2400 }); else L.say('wu', c, { at: wu || me, ms: 2700 }); voice = 4.3; } } }
    if (leg === 3 && wu) { const q = Math.hypot(wu.pos.x - p.x, wu.pos.z - p.z), run = g.pl.running && mv; if (grip) { const cy = w.cam.yaw, tx = p.x + Math.cos(cy) * .85 + Math.sin(cy) * .3, tz = p.z - Math.sin(cy) * .85 + Math.cos(cy) * .3, far2 = Math.hypot(tx - wu.pos.x, tz - wu.pos.z), a = Math.atan2(tx - wu.pos.x, tz - wu.pos.z);   /* 走在右后侧，不挡镜头 */ if (far2 > .3) { const v = Math.min(3.6, far2 * 3.2, 1.2 + far2 * 2.4) * dt; w.tryMove(wu.pos, Math.sin(a) * v, Math.cos(a) * v); wu.pos.y = w.heightAt(wu.pos.x, wu.pos.z); wu.targetYaw = a; wu.moveSp = 1.9; if (wu.pose !== 'walk') wu.play('walk'); } else if (wu.pose === 'walk') wu.play('idle'); tired = run ? tired + dt : Math.max(0, tired - dt * 2); if (!g.auto && (tired > 1.1 || q > 4.2)) { grip = 0; tired = 0; falls++; wu.play('idle'); L.say('wu', '袖子！袖子没了！', { at: wu, ms: 2400 }); L.tip('松手了。回头找他', 3); } } else if (q < 1.5) { grip = 1; L.say('wu', '……抓住了。', { at: wu, ms: 1800 }); voice = Math.max(voice, 2.4); } }
    if (heat <= .01 && leg === 1 && !g.auto) { lost += dt; if (lost > 2) { drop(); const n = LAY.flags.reduce((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) < Math.hypot(a[0] - p.x, a[1] - p.z) ? b : a); g.fade('paper', 700).then(() => { p.set(n[0] + 1, w.heightAt(n[0] + 1, n[1] + 1), n[1] + 1); return g.fade('clear', 900); }).then(() => L.el.isConnected && th('有人拽着我的领子，拖到旗杆底下，走了。', 3400)); } }
    L.update(dt); if (d < R && (leg !== 3 || grip)) done();
  });
  try { await end; } finally { stop(); ctx.meter(null); ui.interact(null); L.dispose(); g.speedK = spd; S.prints.u.uLife.value = life0; me.moveSp = undefined; if (wu) { wu.moveSp = undefined; wu.play(wu.basePose); } me.play('idle'); g.cat?.stop?.(); }
  if (leg === 1) return { result: 'win', stars: falls ? 1 : t < 75 ? 3 : 2, score: Math.max(5, Math.round(100 - t / 2 - falls * 20)), detail: [['走了', Math.round(t) + ' 秒'], ['照直只要', '三十步'], ['认错的东西', String(Object.keys(at0).length)]] };
  F.bx_heat = heat; if (leg === 3) F.bx_ink = heat > .28; F.bx_falls = (F.bx_falls || 0) + falls; return 'win';
}
/** 回去的路上，他一直在说话。不说话，就不知道彼此在哪儿 */
function WALK(F) { return ['你说话。别停。', '我 说什么？', '什么都行。不然我不知道你在哪儿。', ...(F.bx_wusaw ? ['早上那几棵树……我真往前走了两步。', '我想着，到家了。', '我 然后呢？', '然后烫着了。雪是烫的。'] : ['我家门口有两棵梨树。', '我 昨晚说过了。', '再说一遍。暖和。']), ...(F.bx_say === 'self' ? ['自己说。……头一句怎么说？', '我 “我没去。”', '太短了。', '我 那就慢点说。'] : F.bx_say === 'me' ? ['你别一进门就说。', '我 我又不傻。', '等我走远。'] : ['你说得对。话是送到了的。', '……是送到了的。']), '我看见红的了。是旗吧？', '是旗。']; }
