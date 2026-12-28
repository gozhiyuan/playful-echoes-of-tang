// 玩法「木头人」（再来一次才有）：换到她这边。按住，她就弹，那条船就过来；松手，她就停，看他们怎么定住。
import { THREE, Layer, clamp, lerp } from '../_kit.js';
import { BA, BB } from './scene.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const GOT = [
  [['bai', '（压着嗓子）嘎——嘎。'], ['pipa', '（用气声）那是司马。上回他学的也是这个。']],
  [['chuan', '是水獭！'], ['pipa', '（抱着琵琶，肩膀在抖。）', 1]],
  [['ke', '我能走了么？'], ['pipa', '哟，还有人质。']],
  [['bai', '（他单脚站着，举着一只杯子，一动不动。）', 1], ['pipa', '你看他站得多用心。']]];
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), E = w.ear, LU = w.lute, me = player.actor, B = w.boat, D = Math.hypot(BB[0] - BA[0], BB[1] - BA[1]), act = (id) => w.actors.get(id); player.lock(true);
  let s = 0, v = 0, t = 0, on = 0, off = 9, wary = 0, got = 0, empty = 0, tt = 0, wash = 0, over = 0, wasOn = false, cd = 0, st = 0, done; const end = new Promise((r) => { done = r; }), ST = ['sad', 'dance', 'low', 'high', 'mix'];
  const cam = (cut) => { const port = w.camera.aspect < 1, l = V(lerp(8, B.x, .55), 1, lerp(-14, B.z, .5)), a = V(9.6 + (port ? 1.4 : 1), port ? 3.6 : 2.9, -18.6 - (port ? 1.6 : 0)); w.shot(a, l, port ? 48 : 40, 3); if (cut) w.cut(); w.cam.yaw = Math.atan2(a.x - l.x, a.z - l.z); }; me.pos.set(9.7, w.heightAt(9.6, -15.6), -15.7); me.targetYaw = me.yaw = -.6; me.moving = false; me.basePose = 'crouch'; me.play('crouch', .3); cam(1); w.moonK = .5;
  const catchThem = () => { got++; cd = 3.4; const S = GOT[(got - 1) % GOT.length]; S.forEach(([who, x, th], i) => setTimeout(() => w.scene && L.say(who, x, { at: act(who) || me, ms: 2700, kind: th ? 'think' : '', dy: who === 'pipa' ? 1.4 : 1.9 }), i * 1800)); E.emit('splash', { at: { x: B.x + 5, z: B.z }, vol: .7, far: 50, color: '#fff', reach: 26, w: .4 }); w.moonK = .15; for (const id of ['bai', 'chuan', 'ke']) { const a = act(id); if (a) { a._was ??= a.basePose; a.play(id === 'bai' ? 'toast' : 'startle', .1); a.act?.setEffectiveTimeScale?.(.05); setTimeout(() => { a.act?.setEffectiveTimeScale?.(1); a.play(a.basePose, .3); }, 2600); } } };
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; cd -= dt; const b = !over && (g.auto ? cd <= 0 && (on < 3.4 || !wasOn && off > 1) : input.buttons.has('interact') && cd <= 0);
    if (b) { if (!wasOn) { on = 0; LU.play(ST[st++ % ST.length]); } on += dt; off = 0; } else { if (wasOn) { LU.stop(); off = 0; } off += dt; if (g.auto) on = off > 1 ? 0 : on; } wasOn = b;
    // 船上的人：听一会儿才敢动，停了也要反应一下
    const go = b && on > .7 + wary * .5, react = Math.max(.22, .7 - wary * .14), late = !b && off < react && v > .3; v += go || late ? (1 - v) * dt * 1.4 : -v * Math.min(1, dt * 2.4); s = Math.min(D, s + v * dt * .92);
    if (!b && off > .3 && off < .3 + dt * 1.5 && cd <= 0 && !over) { if (v > .22) { wary++; catchThem(); } else if (t > 2) { empty++; if (empty < 3) L.say('n', ['（停早了。他们还没敢动。）', '（没逮着。那边有人在憋气。）'][empty - 1], { at: me, ms: 1900, kind: 'think' }); } }
    const k = s / D; B.to(lerp(BA[0], BB[0], k), lerp(BA[1], BB[1], k), false); if (v > .25 && (wash -= dt) <= 0) { wash = .7; E.emit('oar', { at: { x: B.x + 6, z: B.z - 1 }, vol: .3 * v, far: 30, color: b ? '#7f9bb0' : '#ffffff', reach: 12, w: .24, k: v }); }
    w.moonK += ((b ? .4 : 1 - clamp(0, 1, v * 1.4)) - w.moonK) * Math.min(1, dt * 2); ui.interact(over || cd > 0 ? null : b ? '松手：停！' : '按住：弹'); if ((tt -= dt) <= 0 && !over) { tt = .6; ui.goal?.(got < 3 ? `逗他们三回　${got}／3` : '行了，让他们过来', null); } cam(); L.update(dt);
    if (!over && (s >= D - .05 || (got >= 3 && cd < -.4))) { over = 1; LU.stop(); setTimeout(done, 700); }
  });
  L.tip(input.touch ? '按住圆钮，她就弹，他们就敢划。松手，看他们怎么定住' : '按住 E（或空格），她就弹，他们就敢划。松手，看他们怎么定住', 6);
  try { await end; } finally { over = 1; stop(); LU.stop(); ui.interact(null); L.dispose(); B.to(...BB); me.basePose = 'idle'; me.play('idle', .3); player.lock(false); }
  g.state.flags.pp_got = got; return { result: 'win', stars: got >= 3 ? 3 : got >= 2 ? 2 : 1, score: got, detail: [['逮着', got + ' 回'], ['停早了', empty + ' 回']] };
}
