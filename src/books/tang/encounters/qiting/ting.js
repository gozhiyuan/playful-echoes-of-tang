// 玩法「听曲认诗」：隔着屏风，听是谁的诗。认出来就喊，越早越神气，也越可疑。
// 靠什么认：一、你背过；二、一句几个字（格子先画出来了，五言还是七言）；三、看脸，是谁的诗，谁先憋不住。四、谁都不动，那就谁的都不是。
// 喊对了，那个人把刀递给你（他们三个互相信不过），跟着最后一句的尾音往墙上划一道（hua.js）。
import { THREE, Layer } from '../_kit.js';
import { SONGS, beat } from './voice.js';
import { stroke, css } from './hua.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WHO = [['chl', '王昌龄'], ['gao', '高适'], ['zhi', '王之涣'], [null, '都不是']];
const ROUND = [
  { s: 'han', key: 'qt_s1', x: -.3, tilt: .05, noise: [[1, 4, 5, '（楼板响。有人端菜。）', 'creak']] },
  { s: 'qie', key: 'qt_s3', x: .3, tilt: .03, noise: [[0, 3, 4, '（高适打了个喷嚏。）', 'breath']] },
  { s: 'zhou', key: 'qt_s2', x: -.13, tilt: -.04, noise: [[0, 2, 3, '（火盆里爆了一下。）', 'hit_wood'], [1, 0, 1, '（王之涣叹气。）', 'breath']] },
  { s: 'pu', noise: [[0, 5, 6, '（王之涣咽了口唾沫，很响。）', 'breath']] },
];
const FACE = { chl: ['（王昌龄低头看自己的鞋。鞋没什么好看的。）', '（王昌龄嘴角压不住了。）'], gao: ['（高适坐直了。）', '（高适的耳朵红了。）'], none: ['（三个人互相看了一眼。）', '（三张脸，一张比一张失望。）'] };
const NO = { chl: ['王昌龄: 我倒想是我的。', '王昌龄: 不是。……你这么一喊，我差点认了。'], gao: ['高适: 不是我的。', '高适: 我写的我知道。'], zhi: ['王之涣: 不是！我写的比这个好！', '王之涣: 你别提我。'], none: ['王昌龄: 慢着。这里头有人脸红。', '高适: 有主的。再听。'] };
const FAST = ['王昌龄: 她嘴还没张圆呢，你就知道了？', '高适: 你听了几个字？', '王昌龄: 你是不是跟她们认识。'];
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), VO = w.voice, f = g.state.flags, act = (id) => w.actors.get(id), A = { chl: act('chl'), gao: act('gao'), zhi: act('zhi') }, port = () => w.camera.aspect < 1; css(); player.lock(true);
  const cam = (cut) => { const p = port(); w.shot(V(p ? -7.9 : -7.7, 1.66, -4.45), V(-3.6, p ? 1.05 : 1.2, -4.45), p ? 62 : 44, 5); if (cut) w.cut(); }; cam(1);
  let sel = 1, miss = 0, quick = 0, sum = 0, hit = 0, own = 0; const wait = (s) => new Promise((r) => { let t = 0; const off = ctx.tick((dt) => { L.update(dt); if ((t += Math.min(dt, .1)) >= s) { off(); r(); } }); });
  const say = (x, ms = 2300, by = null) => { const m = x.match(/^(.+?): (.+)$/), k = m && WHO.find((q) => q[1] === m[1])?.[0]; L.say(k || 'n', m ? m[2] : x, { at: k && A[k] ? A[k] : by || V(-3.3, .75, -3.5), ms, kind: m ? '' : 'think', dy: 1.45 }); };
  const one = async (R, no) => {
    const s = SONGS[R.s], n = [...s.lines[0]].length, me = s.who ? WHO.findIndex((q) => q[0] === s.who) : 3; await ctx.world.api.shade(g, '1', s.nan ? 'nan' : 'ji'); cam(no === 0);
    if (s.title) { say('（屏风那头有人报曲名：“凉州词。”）', 2400); await wait(1.1); A.zhi.play('cheer', .2); say('王之涣: 是我的！', 1700); await wait(1.7); A.zhi.play('sit', .3); ui.goal?.('曲名对了。词呢？', null); } else ui.goal?.(['第一支曲子。谁的诗？', '第二支。', '第三支。'][no], null);
    const row = L.add('qt-song'), who = L.add('qt-who'), cells = [], btn = WHO.map(([, name], i) => { const b = document.createElement('button'); b.textContent = name; b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); sel = i; paint(); call = 1; }; who.append(b); return b; }); const paint = () => btn.forEach((b, i) => { b.classList.toggle('at', i === sel); b.disabled = dead.has(i); }), dead = new Set(); let call = 0, heard = 0, rel = 0, lr = 0, lock = 0, done, over = 0; const end = new Promise((r) => { done = r; });
    const line = (li) => { row.replaceChildren(); cells.length = 0; for (let i = 0; i < n; i++) { const b = document.createElement('b'); b.textContent = '□'; row.append(b); cells.push(b); } void li; }; line(0); paint(); if (no === 0) L.tip(input.touch ? '听出来是谁的，就点他的名字。越早越好' : '左右选人，E（或空格）喊出来。越早越好', 6);
    let cur = 0; VO.sing(R.s, { char: (c) => { if (over) return; if (c.li !== cur) { cur = c.li; line(cur); } heard++; const z = R.noise.find((q) => q[0] === c.li && c.i >= q[1] && c.i <= q[2]); if (z && c.i === z[1]) { g.audio.sfx(z[4], .5); say(z[3], 1700); } cells[c.i].textContent = z ? '□' : c.ch; cells[c.i].className = z ? 'mu' : 'on'; sum++; w.api.arm(g, .25 + .5 * ((c.i * 5 % 7) / 7)); const k = s.who || 'none'; if (heard === Math.round(n * .8) || heard === n * 2 + 1) { say(FACE[k][heard > n ? 1 : 0], 2300, A[s.who || 'zhi']); if (s.who) A[s.who].play(heard > n ? 'laugh' : 'nod', .3); } }, end: () => { if (!over) { over = 1; done('own'); } } });
    const stop = ctx.tick((dt) => {
      dt = Math.min(dt, .1); L.update(dt); lock = Math.max(0, lock - dt); if (over) return; const x = input.move?.x || 0, d = Math.abs(x) > .5 ? Math.sign(x) : 0; if (d && d !== lr) { let i = sel; do i = (i + d + 4) % 4; while (dead.has(i)); sel = i; paint(); g.audio.sfx('page', .2); } lr = d;
      const b = input.buttons.has('interact'); if (!b) rel = 1; let go = call || (b && rel && !lock); if (b) rel = 0; call = 0; if (g.auto) { const bad = g.autoLose === 1; go = !lock && heard >= (bad ? 3 : 5) && !(bad && dead.size); if (go) sel = bad ? (me + 1) % 4 : me; }
      if (!go || heard < 1 || dead.has(sel)) return; if (sel === me) { over = 1; done('hit'); } else { miss++; lock = 1.2; dead.add(sel); const k = WHO[sel][0]; if (k) A[k].play('shake', .2); const T = NO[k || 'none']; say(T[miss % T.length]); g.audio.sfx('hit_wood', .4, .7); let i = 0; while (dead.has(i)) i++; sel = i; paint(); }
    });
    const r = await end; stop(); who.remove(); const n0 = heard; if (r === 'hit') { hit++; if (n0 <= 4) { quick++; } } else own++;
    if (!s.who) { VO.stop(); say(r === 'hit' ? '王昌龄: 都不是。这是王翰的。' : '高适: 这是王翰的。', 2300); await wait(2.1); A.zhi.play('sad', .3); say('王之涣: ……一个曲子，那么多人往里填词。', 2600); await wait(2.7); row.remove(); return; }
    VO.stop(); row.remove(); if (r === 'hit' && n0 <= 4) { const x = FAST[(quick - 1) % 3]; say(x, 2000); await wait(1.8); } else if (r !== 'hit') { say(s.who === 'gao' ? '高适: ……我的。' : '王昌龄: 咳。……是在下的。', 1900); await wait(1.7); } else { say(s.who === 'gao' ? '高适: 是我的。划吧。' : no ? '王昌龄: 又是我的！不好意思。真不好意思。' : '王昌龄: 哎呀，见笑见笑。快划。', 1900); await wait(1.6); }
    const sec = [n - 3, n - 2, n - 1].reduce((a, i) => a + beat(n, i), 0); let lead = 0; for (let i = 0; i < n - 3; i++) lead += beat(n, i); const q = await stroke(ctx, L, { sec, key: R.key, x: R.x, tilt: R.tilt, lead: lead + .05, song: R.s }); if (g.auto && !g.autoSlow) return;
    const T = q.l < .15 ? ['高适: 这是逗号。', '王昌龄: 太短了！你给我省着呢？'] : q.l > .36 ? ['王昌龄: 够了够了，划到墙根了。', '高适: 墙是人家的。'] : ['高适: 直的。', '王昌龄: 好刀法。你切过羊肉？']; say(T[no % 2], 1700); await wait(1.5);
  };
  try { for (let i = 0; i < ROUND.length; i++) await one(ROUND[i], i); } finally { VO.stop(); w.api.shade(g, '0'); L.dispose(); player.lock(false); for (const a of Object.values(A)) a?.play(a.basePose, .3); }
  // 记给后头用：早（四个字以内）认出来几回，喊错几回，平均听了几个字
  f.qt_quick = quick; f.qt_miss = miss; f.qt_hit = hit; return { result: hit >= 2 ? 'win' : 'lose', stars: hit === 4 && !miss ? 3 : hit >= 2 ? 2 : 1, score: Math.round(sum / 4), detail: [['认出来', hit + ' 支'], ['平均听了', Math.round(sum / 4) + ' 个字'], ['喊错', miss + ' 回']] };
}
