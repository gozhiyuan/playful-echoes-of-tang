// 玩法「敲」：按住，把撞木往后拉；松手，撞过去。前一声没走远就敲下一声，两声会打架。
// 每一声过河，都碰见一个没睡的人。他们都以为只有自己醒着。
import { THREE, Layer, clamp, damp } from '../_kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// 声音走到哪里：灯、机位、那个人说的话（有的什么也不说）
const STOPS = [
  { shot: 'bell side', who: 'boy', say: '拉到底。松。……对，就是让它自己去。' },
  { shot: 'river wide', light: 'far1', me: '（对岸亮了一点。又亮了一点。）', light2: 'far2' },
  { shot: 'fish near', who: 'granny', say: '哟，换人敲了。……手生。' },
  { shot: 'niang near', light: 'niang', who: 'niang', say: '不怕，不怕。是钟。……你爹在的地方，兴许也有钟。' },
  { shot: 'soldier near', who: 'soldier', say: '九十……九十几了？算了。跟着它数。' },
  { shot: 'village near', light: 'village', me: '（村子是空的。有一扇窗，刚才亮了一下。）' },
  { shot: 'snore near', light: 'snore', wake: 1, who: 'snore', say: '（他睁着眼。）……呼噜。' },
  { shot: 'zhang close', who: 'zhang', say: '一百……' },
];
export default async function run(ctx) {
  const { game: g, world: w, player, ui } = ctx, L = new Layer(ctx), me = player.actor, E = w.ear, f = g.state.flags; player.lock(true); const want = +f.fq_want || 8, free = f.fq_count === 'none'; // want=小和尚按你报的数算出来还差几下
  let t = 0, k = 0, hold = 0, held = false, cool = 0, n = 0, muddy = 0, at = null, shotT = 0, back = 0, over = 0, stopT = 0, done, snorer = w.actors.get('snore'); const end = new Promise((r) => { done = r; });
  const home = () => { const a = w.shots['bell near']; w.shot(V(...a[0]), V(...a[1]), a[2], 3); w.cut(); at = null; };
  const go = (s) => { const a = w.shots[s.shot]; if (!a) return; w.shot(V(...a[0]), V(...a[1]), a[2], 2); w.cut(); at = s; if (s.light) w.api.wake(g, s.light); if (s.light2) setTimeout(() => w.scene && w.api.wake(g, s.light2), 1100); if (s.wake && snorer) { snorer._hold = false; snorer.play('lie', .4); } setTimeout(() => { if (over || !w.scene) return; if (s.who) L.say('v', s.who === 'zhang' ? zh() : s.say, { at: w.actors.get(s.who), ms: 2900, dy: ['granny', 'niang', 'snore', 'zhang'].includes(s.who) ? 1.25 : 2 }); else L.say('v', s.me, { ms: 2900, kind: 'think' }); }, 650); };
  const NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'], zh = () => `一百零${NUM[n]}。`; // 他数的是真的：93 + 7 + n
  const strike = async (kk) => { const early = cool > 0; n++; if (early) { muddy++; L.say('b', ['前一声还没走到呢。两声要打架的。', '师父说，敲急了，听的人会以为着火。', '等一等。等它走完。'][(muddy - 1) % 3], { at: w.actors.get('boy'), ms: 2400, dy: 1.5 }); } cool = 5.4; back = 0; me.once?.('push'); ui.interact(null); await w.api.strike(g, clamp(.55, 1, kk)); w.shake = g.settings?.shake === false ? 0 : .1; if (early) { back = 1.6; return; } const s = STOPS[n - 1]; if (n === 1) { L.say('b', STOPS[0].say, { at: w.actors.get('boy'), ms: 2600, dy: 1.5 }); back = 3.4; } else if (s) { shotT = .85; back = 4.9; } else back = 2.6; };
  const next = () => { if (over) return; if (at || w.cam.wantHome) home(); const left = want - n; if (left > 0) ui.goal?.(free ? '敲吧。敲到你觉得够了' : `还差 ${NUM[left] || left} 下`, null); else if (!stopT) { stopT = .001; done(); } };
  home(); w.cam.wantHome = 0;
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; cool -= dt; if (shotT > 0 && (shotT -= dt) <= 0) go(STOPS[n - 1]); if (back > 0 && (back -= dt) <= 0) next();
    const ready = !at && back <= 0 && !over && n < want, b = g.auto ? ready && hold < .95 && cool < 0 : ctx.input.buttons.has('interact'); if (ready) ui.interact(hold > .15 ? '松手' : cool > 0 ? '等它走远' : '按住，往后拉');
    if (b && ready) { held = true; hold = Math.min(1, hold + dt / .85); w.api.hold(hold); } else if (held) { held = false; const h = hold; hold = 0; w.api.hold(null); if (h > .3) strike(h); }
    me.pos.set(3.62, w.heightAt(3, -62.95), -62.75 + hold * .38); me.targetYaw = Math.PI; me.yaw = Math.PI; L.update(dt);
  });
  next(); L.tip(ctx.input.touch ? '按住圆钮往后拉，松手撞钟' : '按住 E（或空格）往后拉，松手撞钟', 5);
  try { await end; } finally { over = 1; stop(); w.api.hold(null); ui.interact(null); L.dispose(); player.lock(false); }
  f.fq_rung = n; f.fq_n = 100 + n; return { result: 'win', stars: muddy < 1 ? 3 : muddy < 4 ? 2 : 1, score: muddy, detail: [['敲了', n + ' 下'], ['打了架的', muddy + ' 声']] };
}
