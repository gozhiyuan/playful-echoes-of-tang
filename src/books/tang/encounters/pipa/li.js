// 玩法「良久立」：他的话说完了，她站着。有一句话一直在你嘴边。按，就说出来；不按，就是不说。没有对错，也没有进度。
import { THREE, Layer } from '../_kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), WORDS = ['你还好么？', '后来呢？', '对不起。'], LEN = 25;
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), act = (id) => w.actors.get(id), her = act('pipa'), f = g.state.flags; player.lock(true); let t = 0, n = -1, said = null, quiet = 0, over = 0, done; const end = new Promise((r) => { done = r; });
  // 不说话的时候，看得见的事
  const SEE = [[0, 'stand near'], [5, 'moon still'], [9.5, 'bai near', () => L.say('a', '（他的嘴张开，又合上了。）', { at: act('bai'), ms: 2400, kind: 'think', dy: 1.35 })], [13.5, 'ke near', () => L.say('a', '（客人把包袱放下了。）', { at: act('ke'), ms: 2400, kind: 'think', dy: 1.35 })], [17.5, 'stand near', () => L.say('a', '（她的手指在弦上走了一遍。没有拨。）', { at: her, ms: 2800, kind: 'think' })], [22, 'moon still']];
  const shot = (k) => { const a = w.shots[k]; w.shot(V(...a[0]), V(...a[1]), a[2], 2); w.cut(); }; shot('stand near'); w.hush = true; w.moonK = .6; let si = 0; ui.goal?.('她站着', null);
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; w.moonK += (1 - w.moonK) * dt * .25; while (si < SEE.length && t >= SEE[si][0]) { const [, k, fn] = SEE[si++]; if (si > 1) shot(k); fn?.(); }
    const k = Math.min(2, (t / 8) | 0); if (k !== n && t > 1.6) { n = k; } if (n >= 0 && !over) ui.interact('说：“' + WORDS[n] + '”');
    const b = g.auto ? f.pp_say_auto && t > 3 : input.buttons.has('interact') && t > 1.8; if (!input.buttons.has('interact')) quiet = 1; if (b && (quiet || g.auto) && !over && n >= 0) { over = 1; said = WORDS[n]; ui.interact(null); done('spoke'); } if (t > LEN && !over) { over = 1; ui.interact(null); done('still'); } L.update(dt);
  });
  let r; try { r = await end; } finally { over = 1; stop(); ui.interact(null); L.dispose(); w.hush = false; player.lock(false); }
  f.pp_li = r; f.pp_word = said || ''; return { result: r === 'still' ? 'win' : 'win', stars: 3, score: Math.round(t), detail: [['站了', Math.round(t) + ' 息'], ['说了', said || '没说']] };
}
