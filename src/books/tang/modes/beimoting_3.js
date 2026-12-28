// 杯莫停（三维）：真的一只杯子，绕着一张真的桌子飞。镜头坐在你身后，圈合上的那一下把它送出去。
// 人一个一个睡着，镜头就从你背后绕到席边上：先是五个人的背影和笑，后来只剩两个人，和他们后面那条河。
// 最后一回到他手里，他没有再传。停是他停的，不是你。
// 规则、台词、结果和长卷版（beimoting_s.js）一样：传早了洒半杯，没接住全桌喊你，不会输。触屏点任意处；键盘 E／空格／回车；手柄互动键。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, wait = (ms) => new Promise((r) => setTimeout(r, ms)), ease = (k) => k * k * (3 - 2 * k);
const RING = ['me', 'libai', 'dufu', 'cenxun', 'yuandanqiu'], WIN = .2;
const LAPS = [[5, .84], [5, .8], [5, .74], [5, .7, 'cheat'], [5, .66], [5, .64, 'back'], [5, .6, 'back'], [5, .56, 'cheat'], [5, .52], [4, .5], [4, .52, 'cheat'], [3, .56], [3, .6], [2, .66], [2, .74], [2, .86], [2, 1.02]];
const GONE = { 4: 'yuandanqiu', 3: 'cenxun', 2: 'dufu' }, KEY = { yuandanqiu: 'out_y', cenxun: 'out_c', dufu: 'out_d' };
export default async function beimoting(ctx) {
  const g = ctx.game, w = ctx.world; if (g.fast) return 'flow'; const { N, THREE: TH } = w, V = (x, y, z) => new TH.Vector3(x, y, z);
  const L = (g.chapter?.lines?.beimoting || []).filter((l) => g.has(l.if)), used = {}, next = (k) => { const a = L.filter((l) => l.when === k); return a.length ? a[(used[k] = (used[k] ?? -1) + 1) % a.length] : null; };
  const TB = w.api.table, touch = g.ui.input.touch, el = document.createElement('div'); el.className = 'v2mode cups d3'; el.style.background = 'none'; el.innerHTML = `<style>
.bm-g{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 75% 75% at 50% 55%,rgba(24,18,20,0) 50%,rgba(24,18,20,calc(.62 - .22*var(--w,1))) 100%)}
.bm-r{position:absolute;left:0;top:0;width:15vmin;height:15vmin;margin:-7.5vmin 0 0 -7.5vmin;pointer-events:none;border-radius:50%;opacity:var(--o,0);border:2px solid rgba(255,232,186,.75)}
.bm-r i{position:absolute;inset:-2px;border-radius:50%;border:3px solid #f6d48c;transform:scale(calc(1 + 1.5*var(--k,1)));opacity:calc(1 - .55*var(--k,1))}.bm-r.hit{background:radial-gradient(circle,rgba(255,226,160,.65),rgba(255,226,160,0) 70%)}
.bm-h{position:absolute;left:50%;top:max(8vh,env(safe-area-inset-top));transform:translateX(-50%);width:min(90vw,30em);text-align:center;color:#f9ecd0;font-size:clamp(15px,2.1vmin,19px);line-height:1.7;text-shadow:0 1px 8px rgba(20,14,10,.95);transition:opacity 1.6s;pointer-events:none}</style>
<div class="bm-g"></div><div class="bm-r"><i></i></div><div class="bm-h" role="status"></div>`;
  g.ui.el.append(el); const Q = (s) => el.querySelector(s), ring = Q('.bm-r'), hint = Q('.bm-h'), glow = Q('.bm-g'), subs = [], root = new TH.Group(); w.scene.add(root);
  hint.textContent = touch ? '圈合上的那一下，点屏幕，把杯子送出去。' : '圈合上的那一下，按 E 或空格，把杯子送出去。';
  const snd = g.audio.v2 ? g.audio.v2.mode = { id: 'cup', empty: 0 } : {}, who = (id) => id === 'me' ? g.pl : g.actor(id);
  // 杯子落在各人面前的桌沿上
  const C = V(TB.x, TB.y, TB.z), hand = (id) => { const p = who(id)?.pos || { x: C.x, z: C.z + 2 }, dx = p.x - C.x, dz = p.z - C.z, d = Math.hypot(dx, dz) || 1, m = clamp(.5, 1.7, 1 / Math.max(Math.abs(dx / d) / (TB.w / 2 - .18), Math.abs(dz / d) / (TB.d / 2 - .16))); return V(C.x + dx / d * m, C.y, C.z + dz / d * m); };
  const cup = N.mesh([N.cyl(.075, .046, .1, { color: '#8fa58c', pos: [0, .055, 0] }, 18), N.cyl(.03, .045, .02, { color: '#74886f', pos: [0, .008, 0] }, 12), N.cyl(.066, .066, .005, { color: '#f0dca2', pos: [0, .098, 0] }, 18)], N.sharedMat()); cup.scale.setScalar(1.25); root.add(cup);
  const light = w.lamp(C.x, C.y + 1.25, C.z, 5.4, '#ffbd72', .6, false), drops = [];
  const st = { from: 'libai', to: 'me', t: 0, T: .84, k: 0, pressed: null, good: 0, all: 0, beat: 0, said: 0, clock: 0, mode: 'fly', warm: 1, w: 1, az: 0, n: 5, lean: {} }; if (import.meta.env?.DEV) w._bm = st;
  const say = (k, force) => { if (!force && st.clock - st.said < 2.1) return; const l = next(k); if (!l) return; st.said = st.clock; g.bark(l.who, l.t, 1700); };
  const spill = (n) => { const o = hand('me'); for (let i = 0; i < n; i++) { const m = N.mesh([N.ball(.016 + Math.random() * .012, { color: '#f3e4b4' }, 1)], N.sharedMat(), { cast: false }); m.position.copy(o); m.position.y += .12; root.add(m); drops.push({ m, v: V((Math.random() - .5) * 1.6, 1.4 + Math.random() * 1.2, (Math.random() - .5) * 1.6), t: 0 }); } };
  let press = null; const tap = () => { if (st.mode === 'fly' && st.to === 'me' && st.pressed == null) st.pressed = (1 - st.k) * st.T; press?.(); };
  const key = (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) tap(); } }, down = (e) => { e.preventDefault(); tap(); }; addEventListener('keydown', key); el.addEventListener('pointerdown', down);
  ctx.player.lock(true); g.ui.hud(false); w.cam.mode = 'ext'; let land = null, ini = 0;
  const amb = [...(g.audio.ambs?.values() || [])].map((x) => [x.a, x.a.vol ?? .7, /river|water|stream|wave/.test(x.a.id)]), A = V(0, 0, 0), B = V(0, 0, 0), P = V(0, 0, 0), K = V(0, 0, 0);
  // 镜头：五个人时在我身后；人越少越往席的东头绕，最后隔着席看过去，两个人，后面是河
  const AZ = { 5: .1, 4: .22, 3: .5, 2: 1.3 }, view = (dt) => { const port = w.port, a = st.az, u = clamp(0, 1, (a - .1) / 1.2), r = mix(port ? 5 : 4.1, port ? 5.2 : 4.3, u), h = mix(port ? 1.75 : 1.5, .92, u) + Math.sin(u * Math.PI) * .55; P.set(C.x + Math.sin(a) * r - .5 * (1 - u), C.y + h, C.z + Math.cos(a) * r); K.set(C.x + .15 * (1 - u) - .6 * u, C.y + mix(.32, .42, u), C.z - .7 * (1 - u) + .1 * u); const f = !ini ? 1 : Math.min(1, dt * 3); ini = 1; w.cam.pos.lerp(P, f); w.cam.look.lerp(K, f); w.cam.fov = mix(port ? 62 : 47, port ? 56 : 40, u); };
  for (const id of RING) { const q = who(id); if (q?.pos && q.pose !== 'lie') { q.look = null; q.targetYaw = Math.atan2(C.x - q.pos.x, C.z - q.pos.z); } }   // 都朝着席
  const stop = ctx.tick((dt) => {
    dt = Math.max(0, Math.min(.05, dt || 0)); st.clock += dt; st.beat = Math.max(0, st.beat - dt * 3.2); st.w += (st.warm - st.w) * Math.min(1, dt * .8); st.az += ((w.port && st.n < 3 ? .62 : AZ[st.n]) - st.az) * Math.min(1, dt * .55); glow.style.setProperty('--w', st.w.toFixed(3)); snd.empty = 1 - st.warm; light.k = (.35 + .75 * st.beat) * (.25 + .75 * st.w);
    A.copy(hand(st.from)); B.copy(hand(st.to)); if (st.mode === 'fly') { st.k = Math.min(1, st.k + dt / st.T); const s = Math.sin(st.k * Math.PI); cup.position.lerpVectors(A, B, st.k); cup.position.y += s * st.arc; cup.rotation.set((B.z - A.z) * s * .16, st.k * 2.2, -(B.x - A.x) * s * .16); if (st.k >= 1) { const f = land; land = null; f?.(); } } else { cup.position.copy(B); cup.rotation.set(0, 0, 0); }
    for (const d of [...drops]) { d.t += dt; d.v.y -= 7 * dt; d.m.position.addScaledVector(d.v, dt); if (d.t > .9) { root.remove(d.m); d.m.geometry.dispose(); drops.splice(drops.indexOf(d), 1); } }
    // 传杯的人身子往前一送
    for (const id of RING) { const a = who(id); if (!a?.g) continue; const v = st.lean[id] = Math.max(0, (st.lean[id] || 0) - dt * 2.6); if (a.root && a.pose !== 'sleep') a.root.rotation.x = v * .13; }
    view(dt); const M = hand('me'), q = V(M.x, M.y + .06, M.z).project(w.camera), x = (q.x + 1) / 2, y = (1 - q.y) / 2, on = st.to === 'me' && st.mode !== 'done'; ring.style.transform = `translate(${x * el.clientWidth}px,${y * el.clientHeight}px)`; ring.style.setProperty('--o', st.mode === 'done' ? 0 : on ? 1 : .22); ring.style.setProperty('--k', on ? 1 - st.k : 1); el.classList.toggle('now', on && st.mode === 'fly' && st.pressed == null && (1 - st.k) * st.T < WIN * .8);
    for (const [a, v, river] of amb) a.vol = river ? v * mix(1.7, 1, st.w) : v * mix(.5, 1, st.w);
  });
  const fly = (a, b, T) => new Promise((r) => { Object.assign(st, { from: a, to: b, T, k: 0, pressed: null, mode: 'fly', arc: hand(a).distanceTo(hand(b)) * .16 + .16 }); st.lean[a] = 1; land = r; });
  const knock = (v = .5) => { st.beat = 1; ctx.audio.sfx('step_wood', v, .8); };
  /** 到我手里：准了就走；早了洒；没接就停，全桌等着 */
  const mine = async () => {
    st.all++; const early = st.pressed; let late = 0;
    if (early == null) { st.mode = 'wait'; const t0 = st.clock; await new Promise((r) => { press = r; subs.push(setTimeout(r, 330)); }); press = null; late = st.clock - t0; if (late >= .31) { hint.style.opacity = 0; say('slow', true); w.shake = .1; await new Promise((r) => { press = r; subs.push(setTimeout(r, 2100)); }); press = null; ctx.audio.sfx('drink', .4); return; } }
    if (early != null && early > WIN) { spill(9); ctx.audio.sfx('splash', .3, 1.5); say('spill'); return; }
    st.good++; ring.classList.add('hit'); subs.push(setTimeout(() => ring.classList.remove('hit'), 170)); ctx.audio.sfx('clink', .55, 1 + Math.min(.3, st.good * .02)); if (st.good === 2) hint.style.opacity = 0; say('pass');
  };
  try {
    say('open', true); knock(); await fly('libai', 'me', 1.7); knock(.6); await mine(); let at = 'me';
    for (const [i, [n, T, how]] of LAPS.entries()) {
      const prev = i ? LAPS[i - 1][0] : 5; if (n < prev) { const id = GONE[n]; g.actor(id)?.setPose?.('sleep'); say(KEY[id], true); st.n = n; st.warm = [0, 0, .2, .5, .78, 1][n]; if (n === 2) { await wait(500); say('last', true); } }
      let R = RING.slice(1, n); if (how === 'back') R = R.reverse(); if (how === 'cheat') R = ['libai']; if (i === LAPS.length - 1) R = ['libai'];
      for (const id of R) { await fly(at, id, T); at = id; knock(.32 + .2 * st.warm); }
      if (i === LAPS.length - 1) break; await fly(at, 'me', T); at = 'me'; knock(.4); await mine();
    }
    // 到他手里。没有再传
    st.mode = 'done'; hint.style.opacity = 0; st.warm = .08; await wait(3600);
  } finally { stop(); subs.forEach(clearTimeout); removeEventListener('keydown', key); el.remove(); for (const id of RING) { const a = who(id); if (a?.root) a.root.rotation.x = 0; } for (const [a, v] of amb) a.vol = v; w.lamps.splice(w.lamps.indexOf(light), 1); root.removeFromParent(); root.traverse((o) => { o.geometry?.dispose(); }); if (g.audio.v2) g.audio.v2.mode = null; ctx.player.lock(false); g.ui.hud(true); w.follow(); }
  g.state.flags._bm_good = st.good; return st.good >= st.all * .6 ? 'flow' : 'spill';
}
