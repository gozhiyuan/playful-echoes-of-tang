// 宵禁送醉仙回家（喜剧）。鼓声滚过时一切声响都被盖住：静时屏息，鼓响快跑。李白会唱歌、会歪、会下来跟月亮打招呼。
import { stealth, puppet, clamp, pick, smooth, THREE } from './_stealth.js';
import { deck } from './_fx.js';
const LI = {
  tele: ['嗯——哼——', '贾兄，我有一句。', '起个调……', '喉咙痒。', '这巷子回声不错。'], mm: ['唔唔唔！', '唔——（好句）——唔。', '唔。唔唔？', '唔！……唔。'],
  after: [['li', '贾兄，你捂的是鼻子。'], ['li', '你手上有墨味。好墨。'], ['me', '求你。押韵也小声点。'], ['li', '捂得好。这句本来也不好。'], ['li', '你捂住的是绝句，还差两句。']],
  song: ['峨眉山月半轮秋', '影入平羌江水流', '夜发清溪向三峡', '思君不见下渝州'], stop: ['我还没唱到好的那句。', '……你怎么不和？', '停就停。月亮听见了。'],
  moon: ['停一停。她跟了我们一路，招呼总要打。', '月亮！下来，喝一杯！', '我给二位引见。这是月亮，这是贾兄。'], moon2: ['你站着别动，她脸皮薄。', '她说你走路太响。', '再近些！我够不着你！'], back: [['me', '她明晚还在。'], ['li', '你替她保证？']], back2: [['li', '她说她先走，前头等我们。']], back3: [['me', '你们聊完了？'], ['li', '她没说话。她最会听。']],
  leanL: ['左边。左边有酒味。', '墙在喊我。左边那堵。'], leanR: ['右边右边，楼要倒了。', '往右。我跟那棵树是旧识。'], wall: ['那是墙。', '墙也是朋友。'],
  hide: ['这儿黑。像酒缸里头。', '嘘——（很大声）', '我们在躲谁？……我也躲。'], roll: ['谁在天上敲门？', '好鼓！敲我心上了！', '他敲错了一下。'], run: ['慢些，我的诗要颠出来了。', '马！好马！', '贾兄，风是咱们的。'],
};
const G_ = {
  notice: ['谁？', '那墙根，刚才动了一下。', '站着别……你站着没有？', '出来，我看见你了。……大概。'], hear: ['听见没有？', '哪儿的响动？', '有人唱歌？'], run: ['谁在跑？！', '脚步声！'], nothing: ['没人。', '是猫。黑的。', '老房子，自己会响。', '好大一股酒味。……巡夜不许馋。', '唱得还行。人呢？'],
  chat: [
    [['a', '小六，站直。武侯要有武侯的样子。'], ['b', '什么样子？'], ['a', '冷的样子。']],
    [['b', '头儿，贼长什么样？'], ['a', '见了咱们就跑的样。'], ['b', '那满城都是。']],
    [['b', '我娘说巡夜费鞋。'], ['a', '官府发鞋。'], ['b', '发的两只都是左脚。']],
    [['b', '头儿，这灯晃得我眼晕。'], ['a', '灯是你提着的。'], ['b', '……那我晕我自己。']],
    [['a', '灯会放夜三天，抓了几个？'], ['b', '一个。'], ['a', '犯了什么？'], ['b', '迷路。是我。']],
    [['b', '头儿，方才那猫冲我点头。'], ['a', '点几下？'], ['b', '一下。'], ['a', '那是认错人了。']],
  ],
  caught: ['站住！', '又是你们？！', '站——住——！'],
};
import { briefing, key, phone } from './_trial.js';
export default async function run(ctx) {
  await briefing(ctx, 'stealth_curfew', { dark: true, rule: '三更鼓一响就是<b style="color:#a83a2a;font-weight:400">宵禁</b>：街上不许有人。背着李白，躲开武侯的灯，回坊里去。<br><small style="letter-spacing:0;color:#4b4139;font-size:.82em">鼓声一阵一阵：鼓响时脚步听不见，趁那会儿跑。墨影里能藏人。</small>', keys: `<span>${key('W')}${key('A', 'b')}${key('S', 'c')}${key('D')}<br>走，脚步没声</span><span>${key('Shift', 'hold')}<br>跑，有声</span>`, touch: `${phone([25, 62, 'drag'], [76, 36, 'drag d2'])}<span style="text-align:left">左边：走，推到底是跑<br>右边：转头看</span>` });
  const { game, world: w, player, ui, input } = ctx, cs = getComputedStyle; void cs;
  let li = w.actors.get('libai'); const mine = !li; if (!li) li = await w.spawn('libai', 'libai_mid', { x: player.pos.x + 1, z: player.pos.z, yaw: 0 }); li.stop(); li.g.visible = true; li.scripted = true; li.play('idle'); li.basePose = 'idle';
  const D = Object.fromEntries(['tele', 'mm', 'after', 'stop', 'moon', 'moon2', 'leanL', 'leanR', 'hide', 'roll', 'run'].map((k) => [k, deck(LI[k])])), DG = Object.fromEntries(['notice', 'hear', 'run', 'nothing', 'chat'].map((k) => [k, deck(G_[k])]));
  const me = player.actor; let S, ev = null, evT = 9, evN = 0, on = 1, songI = 0, off1, busyTalk = 0, lean = 0, leanTo = 0, drum = { t: 13, roll: 0, beat: 0, n: 0 }, wid, pips, sayT = 0, wob = 0, moonN = 0, runQ = 0, moved = 0;
  // 趴在背上：李白的腿搭在两侧，手垂在贾淳肩前；贾淳弓着腰，反手托着
  const RIDE = { hips: [.1, 0, 0], thigh_L: [-1.0, .1, .42], thigh_R: [-1.0, -.1, -.42], shin_L: [1.2, 0, -.1], shin_R: [1.2, 0, .1], foot_L: [.4, 0, 0], foot_R: [.4, 0, 0], skirt_F: [-.42, 0, 0], skirt2_F: [.5, 0, 0], skirt_L: [-.4, 0, .3], skirt_R: [-.4, 0, -.3], skirt2_L: [.7, 0, -.2], skirt2_R: [.7, 0, .2], skirt_B: [-.15, 0, 0], skirt2_B: [-.1, 0, 0], spine: [.22, 0, 0], chest: [.12, 0, 0], neck: [.1, 0, .1], head: [.12, .35, .28], upperarm_L: [-.75, -.9, -.25], upperarm_R: [-.75, .9, .25], forearm_L: [-.2, -.5, 0], forearm_R: [-.2, .5, 0] };
  const HAUL = { spine: [.26, 0, 0], chest: [.16, 0, 0], neck: [-.2, 0, 0], head: [-.14, 0, 0], upperarm_L: [.5, .3, -.45], upperarm_R: [.5, -.3, .45], forearm_L: [-.35, .9, .2], forearm_R: [-.35, -.9, -.2] };
  const pL = puppet(li, RIDE, 1), pM = puppet(me, HAUL, 1); const _d = new THREE.Vector3(); void _d;
  pL.after = (a) => { if (on < .02 || !S) return; const s = Math.sin(me.yaw), c = Math.cos(me.yaw), b = -.36, bob = Math.sin(S.t * (S.running ? 11 : 6.5)) * (S.moving ? .035 : .008); const X = me.pos.x + s * b + c * lean * .12, Z = me.pos.z + c * b - s * lean * .12, Y = me.pos.y + .27 + bob; a.pos.set(a.pos.x + (X - a.pos.x) * on, a.pos.y + (Y - a.pos.y) * on, a.pos.z + (Z - a.pos.z) * on); if (on > .9) { a.yaw = a.targetYaw = me.yaw; a.g.rotation.set(0, me.yaw, 0); } a.g.rotation.z = -lean * .22 * on; };
  const talk = async (seq) => { if (busyTalk || !S || S.dead) return; busyTalk = 1; for (const [who, t] of seq) { if (S.dead || S.phase !== 'play') break; S.bark(who === 'li' ? li : me, t, 1900, who === 'me' ? 'think' : ''); li.dy = on > .5 ? 1.75 : 2; await S.sleep(1.35 + t.length * .05); } busyTalk = 0; };
  const LS = (t, ms, kind) => { li.dy = on > .5 ? 1.75 : 2; S.bark(li, t, ms, kind); };
  const label = (t) => ui.interact?.(t, 'E');
  const act = () => { if (!S || S.phase !== 'play') return; if (ev?.k === 'tele' || ev?.k === 'sing') { const early = ev.k === 'tele'; ev = null; evT = 8 + Math.random() * 5; label(null); S.snd.mmph(); LS(D.mm(), 1100); lean = early ? -.5 : .5; me.play('idle'); if (Math.random() < .75) S.sleep(1.2).then(() => talk([D.after()])); return; }
    if (ev?.k === 'moon' && ev.t > .8 && near() < 2.7) { ev = null; evT = 9 + Math.random() * 5; label(null); S.rooted = true; pL.set(1); pM.set(1); ctx.audio.sfx('paper', .5, .8); const k = moonN; let q = 0; const f = ctx.tick((dt) => { q = Math.min(1, q + dt * 2.6); on = q * q * (3 - 2 * q); if (q >= 1) { f(); S.rooted = false; talk([LI.back, LI.back2, LI.back3][(k - 1) % 3]); } }); S.off.push(f); } };
  const near = () => Math.hypot(li.pos.x - me.pos.x, li.pos.z - me.pos.z);
  const start = (k) => { ev = { k, t: 0, n: 0 }; evN++; if (k === 'tele') { LS(D.tele(), 1500); label('捂住他的嘴'); } if (k === 'moon') { moonN++; on = 0; pL.set(0); pM.set(0); const s = Math.sin(me.yaw), c = Math.cos(me.yaw); let x = me.pos.x - s * .5 + c * .9, z = me.pos.z - c * .5 - s * .9; if (w.blocked(x, z, .3)) { x = me.pos.x - s * 1; z = me.pos.z - c * 1; } if (w.blocked(x, z, .3)) { x = me.pos.x; z = me.pos.z; } li.pos.set(x, w.heightAt(x, z), z); li.g.rotation.set(0, li.yaw, 0); const m = w.def?.times?.night?.moonDir || [.35, .5, -.8]; li.targetYaw = Math.atan2(m[0], m[2]); li.play('cheer'); LS(LI.moon[(moonN - 1) % 3], 2300); label('把他背回来'); }
    if (k === 'lean') { leanTo = Math.random() < .5 ? -1 : 1; LS(leanTo < 0 ? D.leanR() : D.leanL(), 1900); } };
  const r = await stealth(ctx, {
    key: 'curfew', night: true, keen: 1, model: 'soldier_tang', start: null, goal: 'garden', text: '趁鼓声跑，鼓停就贴着墙根。送李白回家', range: 8.6, pair: true, walk: 1.9, run: 3.7, cps: [.3, .56, .8], via: [{ at: 'stage', r: 2.6, text: '李白说他的壶落在胡旋台了。去取壶', on: (s) => { ctx.audio.sfx('clink', .6); const old = busyTalk; void old; talk([['li', '我的壶！一个人跳了半宿。'], ['me', '跳完了。回家。'], ['li', '它没跳够。']]); s.L.tip('壶取到了。送他回家', 3); } }], runNoise: 7.5, step: 'step_stone', goalR: 3.2,
    before: async (L, me_) => { on = 0; pL.set(0); pL.k = 0; pM.k = 0; pM.set(0); w.api?.setFestival?.(false); L.say('li', '贾兄。我的鞋，还在酒肆。', { at: li, ms: 2000 }); let t = 0; const f = ctx.tick((dt) => { t += dt; L.update(dt); }); while (t < 2) await ctx.wait(100); L.say('me', '……', { at: me_, ms: 700, kind: 'think' }); while (t < 2.6) await ctx.wait(100); f(); on = 1; pL.k = pM.k = 1; pL.set(1); pM.set(1); moved = 1; },
    setup: async (s) => { S = s; off1 = input.on('interact', act); li.id === 'libai' && (li.g.visible = true);
      const h = S.L.add('md-hud'); pips = document.createElement('div'); pips.className = 'md-pips'; pips.append(...[0, 1, 2].map(() => document.createElement('i'))); wid = document.createElement('div'); wid.className = 'md-drum'; const b = document.createElement('b'); b.textContent = '鼓'; wid.append(b); const sp = document.createElement('div'); sp.className = 'md-pips'; sp.style.visibility = 'hidden'; sp.append(...[0, 1, 2].map(() => document.createElement('i'))); h.append(pips, wid, sp); h.offsetWidth; h.classList.add('in'); },
    pips: (s) => [...pips.children].forEach((e, i) => e.classList.toggle('off', i < s.caught)),
    intro: async (s) => { s.inv = 9; s.rooted = false; await s.sleep(.5); if (moved) { s.bark(me, '鞋拿回来了。你怀里那只是酒杯。', 1900, 'think'); await s.sleep(2.1); } LS('贾兄，这楼怎么会走路？', 1900); await s.sleep(2.1); s.bark(me, '你在我背上。', 1500, 'think'); await s.sleep(1.6); LS('哦。那走得挺稳。', 1600); await s.sleep(1.9); s.bark(me, '从现在起，谁也不许出声。', 1700, 'think'); await s.sleep(1.8); if (s.dead) return; LS('好！！！', 1300, 'loud'); s.noise(li.pos.x, li.pos.z, 6, { quiet: true }); lean = .6; await s.sleep(1.1); s.L.tip('走路没有声音，跑起来有。鼓响的时候，跑也听不见。', 5.5); },
    tick: (s, dt) => {
      // 街鼓：静 → 三声预告 → 滚鼓 5 秒
      drum.t -= dt; if (!drum.roll) { wid.style.setProperty('--k', clamp(0, 1, 1 - drum.t / 14).toFixed(3)); if (drum.t < 1.5 && drum.pre !== Math.ceil(drum.t / .5)) { drum.pre = Math.ceil(drum.t / .5); s.snd.play('drum', .35, 1, () => s.snd.drum(.35)); hit(); } if (drum.t <= 0) { drum.roll = 1; drum.t = 4.8; drum.beat = 0; drum.n++; s.masked = true; wid.classList.add('roll'); if (s.phase === 'play') { if (drum.n === 1) { s.L.tip('鼓响了，跑！', 2.4); s.bark(me, '趁现在！', 1300, 'think'); } else if (!busyTalk && ev?.k !== 'sing') LS(D.roll(), 1800); } if (ev?.k === 'tele') { ev = { k: 'sing', t: 0, n: 0 }; } } }
      else { drum.beat -= dt; if (drum.beat <= 0) { drum.beat = .3; hit(); s.snd.play('drum', .8, 1, () => s.snd.drum(.75)); if (w.shake <= 0 || !w.shake) { if (game.settings?.shake !== false) w.shake = .05; } const p = me.pos, a = s.t * 1.7; s.rings.emit(p.x + Math.sin(a) * 5, p.z + Math.cos(a) * 5, 2.4, '#e9b45e', .4, .3); } if (drum.t < .9 && !drum.w) { drum.w = 1; wid.style.opacity = .55; } if (drum.t <= 0) { drum.roll = 0; drum.w = 0; drum.t = 14; s.masked = false; wid.classList.remove('roll'); wid.style.opacity = 1; } }
      // 李白
      wob += dt; if (ev?.k !== 'lean') leanTo = 0; const tl = leanTo * .95 + Math.sin(wob * 1.3) * .12 + Math.sin(wob * .53) * .12; lean += (tl - lean) * Math.min(1, dt * 3.2); if (s.phase !== 'play') { if (ev) { if (ev.k === 'moon') { on = 1; pL.set(1); pM.set(1); } ev = null; label(null); evT = 7; } return; }
      if (s.running && s.moving && !busyTalk && (runQ += dt) > 7) { runQ = 0; if (!ev) LS(D.run(), 1500); }
      if (!ev) { evT -= dt; if (evT <= 0 && s.t > 11 && s.top?.st !== 'alert' && s.sus < .35 && s.d > 9) { const open = !s.hidden && s.guards.every((g) => Math.hypot(g.pos.x - me.pos.x, g.pos.z - me.pos.z) > 7), c = evN % 5; start(c === 0 ? 'tele' : c === 1 ? 'lean' : c === 2 && open && !s.masked ? 'moon' : c === 4 ? 'lean' : 'tele'); } }
      else { ev.t += dt; if (ev.k === 'tele' && ev.t > 1.55) ev = { k: 'sing', t: 0, n: 0 };
        if (ev.k === 'sing') { if (ev.t > ev.n * 1.25) { if (ev.n >= 4) { const full = songI % 4 === 0; ev = null; evT = 10; label(null); if (!busyTalk) S.sleep(.4).then(() => LS(full && s.masked ? '唱完了。你看，没人打断就是好诗。' : D.stop(), 1700)); } else { LS(LI.song[songI++ % 4], 1200, 'sing'); s.snd.hum(songI % 6); s.snd.tone && s.snd.ac && setTimeout(() => !s.dead && s.snd.hum((songI * 2) % 6), 420); s.noise(li.pos.x, li.pos.z, 10.5, { color: '#ffd68a', src: 'sing' }); ev.n++; } } }
        if (ev?.k === 'lean' && ev.t > 2.3) { const hitW = s.bumped; s.bumped = 0; ev = null; evT = 7 + Math.random() * 4; if (hitW) talk([['me', LI.wall[0]], ['li', LI.wall[1]]]); }
        if (ev?.k === 'moon') { on = 0; if (ev.t > 2.8 + ev.n * 2.6) { ev.n++; LS(D.moon2(), 1700); s.noise(li.pos.x, li.pos.z, 6.5, { quiet: true, color: '#ffd68a' }); } label(near() < 2.7 ? '把他背回来' : null); if (near() > 4.6) { const dx = me.pos.x - li.pos.x, dz = me.pos.z - li.pos.z, d = near(); w.tryMove(me.pos, -dx / d * dt * 4, -dz / d * dt * 4); if (!s.leashed) { s.leashed = 1; s.bark(me, '不能把他撂在这儿。……想是真想。', 1900, 'think'); } } } }
      // 武侯闲话
      sayT -= dt; if (sayT <= 0) { const g = s.guards.find((g) => g.mate && g.st !== 'alert' && g.st !== 'hear' && g.sus < .1 && Math.hypot(g.pos.x - me.pos.x, g.pos.z - me.pos.z) < 15); if (g && s.t > 10) { sayT = 15; (async () => { g.a.dy = 2.45; g.mate.dy = 2.2; for (const [x, t] of DG.chat()) { if (s.dead || g.st === 'alert' || g.sus > .2 || s.phase !== 'play') break; s.bark(x === 'a' ? g.a : g.mate, t, 2000, 'guard'); await s.sleep(1.5 + t.length * .05); } })(); } else sayT = 1; } },
    drift: (s, dt) => { if (ev?.k === 'lean' && leanTo) { const c = w.cam.yaw, k = leanTo * 1.5 * smooth(0, .5, ev.t) * smooth(2.4, 1.7, ev.t); const vx = Math.cos(c) * -k, vz = -Math.sin(c) * -k; if (w.blocked(me.pos.x + vx * .35, me.pos.z + vz * .35, .3)) { if (!s.bumped) { s.bumped = 1; s.snd.drum(.5); s.noise(me.pos.x, me.pos.z, 4.5, { quiet: true }); } } return [vx, vz]; } return [0, 0]; },
    say: (s, k, g) => { if (k === 'hide') { if (!busyTalk && !ev && Math.random() < .45) LS(D.hide(), 1500); return; } if (k === 'phew') { S.sleep(1.4).then(() => talk(s.phewed ? [['me', '……']] : [['li', '他看见我了吗？'], ['me', '没有。'], ['li', '可惜。']])); s.phewed = 1; return; } if (s.saidT > s.t) return; s.saidT = s.t + 1.6; g.a.dy = 3; s.bark(g.a, k === 'hear' ? (g.src === 'run' ? DG.run() : DG.hear()) : DG[k](), 1500, 'guard'); },
    onCaught: async (s, g, n) => { g.a.dy = 2.95; s.bark(g.a, G_.caught[n - 1], 1500, 'guard loud'); await s.sleep(1.1); if (n === 1) { s.bark(me, '……喵。', 1300); await s.sleep(1.4); s.bark(g.a, '这猫，两个头。', 1500, 'guard'); await s.sleep(1.5); } else if (n === 2) { LS('他认得我。名气太大了。', 1700); await s.sleep(1.8); s.bark(me, '跑！', 900, 'loud'); await s.sleep(.6); } },
    onReset: () => { on = 1; pL.set(1); pM.set(1); drum.t = Math.max(drum.t, 2.5); },
    afterReset: (s) => { s.L.tip(s.caught === 1 ? '甩掉了。退回上一个拐角，等鼓。' : '再被撞见，就真跑不动了。', 3.6); },
    onCheckpoint: (s, n) => { ctx.audio.sfx('bell', .25); if (!busyTalk && !ev) talk(n === 1 ? [['li', '到哪儿了？'], ['me', '还在这条街。'], ['li', '长安真没必要这么大。']] : n === 2 ? [['li', '贾兄，你喘什么？'], ['me', '你重。'], ['li', '是酒重。我很轻。']] : [['li', '这条巷子我认得，摔过。'], ['me', '哪儿没摔过？'], ['li', '天上。']]); },
    onWin: async (s) => { ev = null; label(null); me.play('idle'); me.moving = false; ctx.audio.sfx('bell', .4); LS('到了。这门槛我认得，摔过。', 1900); await s.sleep(2); },
    cleanup: () => { off1?.(); label(null); pL.off(); pM.off(); li.g.rotation.set(0, li.yaw, 0); li.pos.y = w.heightAt(li.pos.x, li.pos.z); li.setPose('idle'); if (mine) w.remove('libai'); },
  });
  function hit() { wid.classList.remove('hit'); wid.offsetWidth; wid.classList.add('hit'); }
  return { result: r, stars: S.caught >= 3 ? 1 : S.caught ? S.caught > 1 ? 1 : 2 : 3, score: Math.round(S.t), detail: [['被撞见', S.caught + '回'], ['用时', Math.round(S.t) + '秒']] };
}
