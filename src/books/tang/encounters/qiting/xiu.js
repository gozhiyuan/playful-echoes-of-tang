// 玩法「拽袖子」：王之涣一听有动静就要跳起来。他要起，你拽住（按住）；他坐稳了，松手，不然他会问你为什么拽他。
// 前几回都是假的。真唱起来那一回，拽到“黄河远上”，该松手了：这一回不拦。
import { THREE, Layer, clamp } from '../_kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// at 第几秒；up 他起身有多急；why 屏风那头出了什么事；he 他嘴里的话
const CUES = [
  { at: 2.2, up: .62, len: 1.9, why: '（双鬟的影子站起来了。）', he: '王之涣: 是她！', then: '（她去添炭。）', arm: 0 },
  { at: 8, up: .8, len: 1.9, why: '（琵琶调了一声弦。）', he: '王之涣: 起调了！', then: '（调完了。没有唱。）', lute: 'one', arm: .3 },
  { at: 13.6, up: .95, len: 2, why: '（她清了清嗓子。）', he: '王之涣: 听！', then: '王昌龄: 那是咳嗽。', arm: .5 },
  { at: 19.4, up: 1.25, len: 2.4, why: '（有人问，唱什么。她说，凉州词。）', he: '王之涣: 凉州词！凉州词！', then: '高适: 刚才那支也叫凉州词。', arm: .4 },
];
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), act = (id) => w.actors.get(id), zhi = act('zhi'), VO = w.voice, f = g.state.flags; player.lock(true);
  let t = 0, i = 0, cue = null, lift = 0, hold = 0, idle = 0, doubt = 0, pop = 0, over = 0, sung = 0, freed = 0, pose = 'sit', cool = 0, rel = 0, done; const end = new Promise((r) => { done = r; }), y0 = zhi.pos.y, x0 = zhi.pos.x;
  const port = w.camera.aspect < 1; w.shot(V(port ? -6.9 : -6.7, 1.55, -3.95), V(-4, port ? 1.05 : 1.15, -4.5), port ? 52 : 42, 5); w.cut(); w.api.shade(g, '1', 'shuang');
  const say = (x, ms = 2200) => { const m = x.match(/^(.+?): (.+)$/), id = m && { 王昌龄: 'chl', 高适: 'gao', 王之涣: 'zhi' }[m[1]]; L.say(id || 'n', m ? m[2] : x, { at: id ? act(id) : V(-3.3, .75, -3.5), ms, kind: m ? '' : 'think', dy: 1.45 + (id === 'zhi' ? lift * .5 : 0) }); };
  const pop1 = () => { pop++; cool = 2.4; lift = 1; cue = null; w.api.lute(g, 'stop'); g.audio.sfx('hit_wood', .8, .8); zhi.play('surprise' in zhi.clips ? 'surprise' : 'startle', .1); say(['王之涣: ……我找鞋。', '王之涣: 这屏风不错。多少钱买的？', '王之涣: 腿麻了。站站。'][(pop - 1) % 3], 2200); };
  L.tip(input.touch ? '他要跳起来，就按住圆钮拽他的袖子。坐稳了就松开' : '他要跳起来，就按住 E（或空格）拽他的袖子。坐稳了就松开', 6); ui.goal?.('拽住王之涣', null);
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; L.update(dt); cool = Math.max(0, cool - dt); if (!input.buttons.has('interact')) rel = 1;
    if (!cue && i < CUES.length && t >= CUES[i].at && !cool) { cue = { ...CUES[i++], t: 0 }; say(cue.why, 1900); w.api.arm(g, cue.arm); if (cue.lute) w.api.lute(g, cue.lute); }
    if (cue) { cue.t += dt; if (cue.t > .55 && !cue.said) { cue.said = 1; say(cue.he, 1600); } if (cue.t > .55 + cue.len) { const x = cue.then; cue = null; say(x, 2300); } }
    if (i >= CUES.length && !cue && !sung && t > CUES[3].at + 5.6 && !cool) { sung = .001; ui.goal?.('……', null); w.api.arm(g, .8); VO.sing('he', { to: 0, char: (c) => { sung = c.i + 1; L.say('song', '黄河远上白云间'.slice(0, c.i + 1), { ms: 2600, kind: 'sing', at: w.points.w_zhi && V(-3.4, .4, -5.1), dy: 1.9 }); }, end: () => { sung = 9; } }); }
    const want = cue && cue.t > .55 ? cue.up : sung >= 2 ? 1.5 : 0, b = g.auto ? (g.autoLose === 1 ? false : (cue && cue.t > .5) || (sung >= 1 && sung < 4)) : rel && input.buttons.has('interact');
    ui.interact(sung >= 4 ? '松手' : '拽住他');
    if (b) { hold += dt; if (hold - dt <= 0) { player.actor.once?.('reach'); g.audio.sfx('cloth', .3); } } else hold = 0;
    if (!cool) lift = clamp(0, 1, lift + dt * (want ? want * (b ? -.55 : .95) : -1.6)); else if (cool < 1.2) lift = Math.max(0, lift - dt * 1.2);
    if (b && !want && !sung && !cool) { idle += dt; if (idle > 1.5) { idle = -2.5; doubt++; say(['王之涣: 你拽我做什么？', '王之涣: 你是不是知道什么？', '王之涣: 袖子要掉了！'][Math.min(2, doubt - 1)]); } } else if (idle > 0 && !b) idle = 0;
    zhi.pos.y = y0 + lift * .34; zhi.pos.x = x0 + Math.sin(t * 23) * .012 * lift * (b ? 1.6 : .5); const p = lift > .55 ? 'crouch' : 'sit'; if (p !== pose && !cool) { pose = p; zhi.play(p, .16); } if (cool && cool < 1.2 && pose !== 'sit') { pose = 'sit'; zhi.play('sit', .3); }
    if (lift >= 1 && !cool && !sung) pop1();
    if (!over && sung >= 4 && (!b || sung >= 9)) { freed = b ? 2 : 1; over = 1; if (b) say('王之涣: 你倒是松手啊！', 1200); setTimeout(() => done('ok'), b ? 1300 : 500); }
  });
  try { await end; } finally { over = 1; stop(); ui.interact(null); L.dispose(); VO.stop(); w.api.lute(g, 'stop'); zhi.pos.y = y0; zhi.pos.x = x0; zhi.play(zhi.basePose, .2); player.lock(false); }
  f.qt_pop = pop; f.qt_doubt = doubt; f.qt_let = freed === 1; return { result: pop > 2 ? 'lose' : 'win', stars: !pop && !doubt && freed === 1 ? 3 : pop <= 1 ? 2 : 1, score: pop, detail: [['拽住了', CUES.length - Math.min(CUES.length, pop) + ' 回'], ['他跳起来', pop + ' 回'], ['松手', freed === 1 ? '正好' : '晚了一点']] };
}
