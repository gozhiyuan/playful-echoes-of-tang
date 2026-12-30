// 玩法「借过」：一车桃苗迎面过来，花把推车的人挡得严严实实。他让到路边，说好花。喊，还是不喊，车只过一次。
import { Layer, Snd } from '../_kit.js';
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), snd = new Snd(ctx), Z = w.zh, C = Z.C, act = (id) => w.actors.get(id), cui = act('cuihu'); let t = 0, step = 0, res = null, rel = 0, side = 0, cre = 0, done; const end = new Promise((r) => { done = r; });
  w.api.cart(null, 'at', 7.5, 4.9, 0); w.api.cart(g.fast ? { fast: false } : g, 'go', 44, 1.22); cui.play('walk', .3); ctx.hint('往前走');
  const flower = { get pos() { return { x: C.x - .2, y: .6, z: C.z }; } }, say = (id, x, ms = 2300, kind = '') => L.say(id, x, { at: id === 'hua' ? flower : id === 'me' ? player.actor : act(id), ms, kind, dy: id === 'hua' ? 1.95 : 2 });
  const LINES = [[4.6, () => say('laowei', '让一让，让一让。', 1700)], [3.1, () => { side = 1; say('cuihu', '……请。', 1300); }], [1.4, () => say('hua', '借过。', 1900)], [.2, () => say('cuihu', '好花。', 1700)], [-1.1, () => say('hua', '买么？', 1700)], [-2.3, () => say('cuihu', '今天不买。我去还样东西。', 2300)], [-4.6, () => say('hua', '那，让让轮子。', 2000)], [-5.8, () => say('me', '麻绳上那个结，绳头从底下穿回来，再塞进去。', 3000, 'think')], [-8, () => say('cuihu', '……真是好花。', 2000)]];
  const stop = ctx.tick((dt0) => {
    const dt = Math.min(dt0, .05) * (g.fast ? 6 : 1); t += dt; L.update(dt); if (g.fast && C.to != null) { C.x += Math.min(C.to - C.x, C.v * dt * .85); } if (!input.buttons.has('interact')) rel = 1;
    if (!side) { cui.pos.x -= (player.pos.x - cui.pos.x > 6 ? .45 : 1.05) * dt; /* 落下太远，他走慢些等你 */ cui.pos.z += (5.7 - cui.pos.z) * dt; cui.targetYaw = -Math.PI / 2; } else if (cui.pos.z < 7.15) { cui.pos.z += .9 * dt; cui.targetYaw = -.5; if (cui.pos.z >= 7.15) cui.play('idle', .3); } else cui.targetYaw = Math.atan2(C.x - cui.pos.x, C.z - cui.pos.z); cui.pos.y = w.heightAt(cui.pos.x, cui.pos.z);
    const d = cui.pos.x - C.x; while (step < LINES.length && d < LINES[step][0]) LINES[step++][1](); cre -= dt; if (cre < 0) { cre = 1.3; snd.play('creak', .18, .8 + Math.random() * .2); }
    if (g.auto) { const q = player.pos, k = q.x - cui.pos.x - 2.6; if (k > .05) { q.x -= Math.min(k, 1.5 * dt); q.z += (6.9 - q.z) * Math.min(1, dt); player.actor.yaw = player.actor.targetYaw = -Math.PI / 2; } }
    // 车不撞人：玩家挡在道上就往路边让
    const p = player.pos; if (Math.abs(p.x - C.x) < 2.6 && Math.abs(p.z - C.z) < 1.25) p.z = C.z + 1.25;
    const open = step >= 3 && C.x - p.x < 9 && d > -12; ui.interact(open && !res ? '出声' : null);
    if (open && !res) { const b = g.auto ? g.autoLose === 1 && d < -1.6 : rel && input.buttons.has('interact'); if (b) { res = 'call'; player.actor.once?.('beckon'); say('me', '等一等！', 1200); w.api.cart(null, 'stop'); setTimeout(done, g.fast ? 0 : 1300); } }
    if (!res && (d < -13 || t > 70)) { res = 'pass'; done(); }
  });
  if (import.meta.env?.DEV) g._bot = () => ({ open: step >= 3 && !res });
  try { await end; } finally { g._bot = null; stop(); ui.interact(null); L.dispose(); cui.play('idle', .2); const q = cui.pos; w.shots['che far'] = [[q.x - 2.4, 1.85, q.z + 1.1], [Math.max(C.x, q.x + 8), 1.15, C.z], 30]; } // 从他肩后头看车走远
  return res === 'call' ? 'call' : 'pass';
}
