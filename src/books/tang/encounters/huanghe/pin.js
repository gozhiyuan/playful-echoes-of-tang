// 玩法「拼壁」：掉下来的墙皮一块一块补回去。捡一块，挪，点一下转四分之一圈；对上茬口就按住，等灰浆吃住劲再松手。
// 松早了会往下滑。背过诗的人看字就知道该放哪儿，没背过的看茬口。补歪了几度，墙上就歪几度（flag hh_p0..5）。
import { THREE, Layer, clamp, lerp } from '../_kit.js';
import { PIECES, W, H, CH, X as BX, Y0 as BY, zOf, yOf } from './bi.js';
import { css, tipLow } from './dui.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), NEAR = .17, SOAK = 1.35, PI2 = Math.PI / 2;
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, f = g.state.flags, bi = w.bi, L = new Layer(ctx), port = () => w.camera.aspect < 1, me = player.actor; player.lock(true); css(); const hid = ['player', 'libai', 'jiang'].map((k) => w.actors.get(k)).filter((a) => a?.g.visible); hid.forEach((a) => { a.g.visible = false; });
  bi.draw(); const list = bi.left(), n = list.length, bar = L.add('hh-eat'), fill = document.createElement('i'); bar.append(fill); let cur = 0, hold = null, soak = 0, press = 0, was = false, t = 0, T = 0, slip = 0, bad = 0, over = 0, said = 0, cool = 0, fails = g.autoLose ? 1 : 0, rep = 0, ht = 0, done; const end = new Promise((r) => { done = r; });
  // 还没补的，在墙根底下排成一溜；转过的角度是乱的
  const P = list.map((i, k) => ({ i, o: bi.frag[i], rot: 1 + (i * 7 + 2) % 3, a: 0, z: lerp(-2.3, 2.3, n > 1 ? k / (n - 1) : .5), y: BY - .3, hz: zOf(PIECES[i].cx), hy: yOf(PIECES[i].cy), off: 0 })); P.forEach((p) => { p.a = p.rot * PI2; p.o.userData.held = true; p.o.visible = true; p.z0 = p.z; p.y0 = p.y; });
  const lay = () => P.forEach((p) => { if (p.fixed) return; const h = p === hold, s = h ? 1 : .82; p.o.position.set(BX - (h ? .1 - .07 * clamp(0, 1, press / .3) : .42), p.y, p.z); p.o.rotation.set(p.a + p.off, 0, 0); p.o.scale.setScalar(p === P[cur] && !hold ? s * (1 + .05 * Math.sin(T * 5)) : s); });
  const cam = (cut) => { const q = hold || P[cur] || P[0], p = port(), z = p ? clamp(-1.7, 1.7, q?.z || 0) : 0; w.shot(V(p ? BX - 4.4 : -4.5, BY + 1.02, z), V(BX, BY + .92, z), p ? 46 : 42, 5); if (cut) w.cut(); }; cam(1); w.peek(.5);
  const say = (who, s, ms = 2300, y = .17) => { const o = L.say(who, (who === 'li' ? '李白：' : who === 'jiang' ? '泥水匠：' : '') + s, { ms, kind: who === 'me' ? 'think' : '' }); o.screen = (A, B) => [A / 2, B * y]; L.place(o); };
  const free = () => P.filter((p) => !p.fixed), label = () => ui.interact(hold ? '转 / 按住' : '捡起来'), key = input.touch ? '圆钮' : 'E'; tipLow(L, input.touch ? '推杆选一块，按圆钮捡起来' : '左右选一块，按 E 捡起来', 6); ui.goal?.('把字拼回墙上', null); label();
  const pick = () => { hold = P[cur]; hold.y = BY + .35; press = 0; soak = 0; ht = 0; g.audio.sfx('step_pebble', .5); if (!said) { said = 1; tipLow(L, `推着走。点一下${key}转一转；对上了就按住${key}，等灰吃住再松手`, 8); } label(); };
  const fits = () => Math.hypot(hold.z - hold.hz, hold.y - hold.hy) < NEAR && hold.rot % 4 === 0;
  const fix = () => { const p = hold, d = clamp(-1, 1, (p.z - p.ez) * 9 + p.er); p.fixed = true; f['hh_p' + p.i] = +(d * 2.2).toFixed(1) || 'ok'; p.o.visible = false; hold = null; bi.draw(); g.audio.sfx('knock', .7); const l = free(); if (l.length) { cur = P.indexOf(l[0]); const say1 = { 0: ['li', '“乡关何处”。这块要紧，按结实了。'], 1: ['jiang', '边上还有灰，抹平了。'], 2: ['li', '“不复返”。它倒回来了。'], 3: ['li', '“晴川历历”。轻点，数得清的东西。'], 4: ['jiang', '这块字多。费灰。'], 5: ['li', '“一去”，“千载”。放在一处，还真是放在一处的。'] }[p.i]; say(...say1); } else { over = 1; setTimeout(() => done(), g.fast ? 40 : 1500); } label(); };
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1) * (g.fast ? 6 : 1); t += dt; T += dt; cool -= dt; L.update(dt); if (over) return; let mx = input.move?.x || 0, my = input.move?.y || 0, b = input.buttons.has('interact');
    if (g.auto) { mx = my = 0; if (!hold) b = !was && t > .5; else { const p = hold, dz = p.hz - p.z, dy = p.hy - p.y; if (p.rot % 4) b = !was; else if (Math.hypot(dz, dy) > .03 && soak <= 0) { mx = clamp(-1, 1, dz * 5); my = clamp(-1, 1, dy * 5); b = false; } else b = !(fails && soak > .5); } }
    const down = b && !was, up = !b && was; was = b;
    if (!hold) { const l = free(); if (Math.abs(mx) > .4) { if ((rep -= dt) <= 0) { rep = .26; const k = l.indexOf(P[cur]); cur = P.indexOf(l[clamp(0, l.length - 1, k + Math.sign(mx))]); g.audio.sfx('ui_tap', .15); } } else rep = 0; if (down && cool <= 0) { pick(); press = -9; } }
    else { const p = hold; if (b && press > -5) press += dt; if (!b && press < -5) press = 0;
      const on = press > .24; if (!on && Math.hypot(mx, my) > .15) { p.z = clamp(-W / 2 + .2, W / 2 - .2, p.z + mx * dt * 1.7); p.y = clamp(BY + .15, BY + H - .2, p.y + my * dt * 1.5); }
      if (up && press > 0 && press <= .24) { p.rot++; g.audio.sfx('page', .3); }
      if (on && !soak) { if (fits()) { soak = .001; p.ez = p.hz; p.er = clamp(-1, 1, (p.y - p.hy) * 5); g.audio.sfx('brush', .4); } else if (!p.no) { p.no = 1; bad++; say('jiang', p.rot % 4 ? '字倒着呢。我不认得字，也看得出来。' : ['茬口对不上。', '那儿没有窟窿。', '往边上挪挪。'][bad % 3], 2000); g.audio.sfx('step_pebble', .4); } } if (!on) p.no = 0;
      if (soak) { if (on) { p.z += (p.hz - p.z) * Math.min(1, dt * 6) * .92; p.y += (p.hy - p.y) * Math.min(1, dt * 6) * .92; soak += dt; if (soak >= SOAK && !p.ok) { p.ok = 1; bar.classList.add('ok'); g.audio.sfx('clink', .3); ui.interact('松手'); } if (soak > SOAK + 2.2 || (g.auto && soak > SOAK + .1)) { bar.className = 'hh-eat'; soak = 0; fix(); } } else if (up || !b) { if (soak >= SOAK) { bar.className = 'hh-eat'; soak = 0; fix(); } else { fails = 0; slip++; soak = 0; p.ok = 0; p.drop = .34; bar.className = 'hh-eat'; g.audio.sfx('step_pebble', .6); say('jiang', ['松早了。它还没吃住。', '灰要等。急什么。', '你按一会儿，数到二。'][(slip - 1) % 3], 2200); } } if (soak) { bar.classList.add('in'); fill.style.transform = `scaleX(${clamp(0, 1, soak / SOAK)})`; } }
      if (hold && p.drop > 0) { const d = Math.min(p.drop, dt * .9); p.drop -= d; p.y -= d; } if (up) press = 0; }
    P.forEach((p) => { p.a += (p.rot * PI2 - p.a) * Math.min(1, dt * 12); if (!p.fixed && p !== hold) { p.z += (p.z0 - p.z) * Math.min(1, dt * 8); p.y += (p.y0 - p.y) * Math.min(1, dt * 8); } }); lay(); cam();
    if (hold && (ht += dt) > 26) { ht = 6; say('me', `（看字。这一块该在从右往左第${'一二三四五六七八'[PIECES[hold.i].row]}行。）`, 3400, .72); }
  });
  try { await end; } finally { over = 1; stop(); ui.interact(null); L.dispose(); P.forEach((p) => { p.o.userData.held = false; p.o.scale.setScalar(1); if (!p.fixed) w.rest(p.o); }); bi.draw(); w.tidy(); w.api.fogback(); hid.forEach((a) => { a.g.visible = true; }); player.lock(false); }
  f.hh_slip = slip; return { result: 'win', stars: !slip && !bad ? 3 : slip + bad < 4 ? 2 : 1, score: slip, detail: [['补回去', n + ' 块'], ['松早了', slip + ' 回'], ['对错茬口', bad + ' 回']] };
}
