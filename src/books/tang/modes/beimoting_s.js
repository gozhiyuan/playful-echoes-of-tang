// 杯莫停：一只杯子绕着席传，一拍一个人，谁手里也不许停。到你手里的那一下，接住，送出去。
// 越传越快；李白有时候倒着传，有时候不讲规矩直接扔回给你。然后人一个一个睡着，圈越来越小，拍子慢下来，
// 只剩你和他。最后一回到他手里，他没有再传。停是他停的，不是你。不会输：传早了洒半杯，没接住全桌喊你。
// 触屏点任意处；键盘 E／空格／回车。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const RING = ['me', 'libai', 'dufu', 'cenxun', 'yuandanqiu'], WIN = .2;
// 每一圈：谁在、每拍几秒、怎么传（back 倒着传，cheat 李白直接扔回来）
const LAPS = [[5, .84], [5, .8], [5, .74], [5, .7, 'cheat'], [5, .66], [5, .64, 'back'], [5, .6, 'back'], [5, .56, 'cheat'], [5, .52], [4, .5], [4, .52, 'cheat'], [3, .56], [3, .6], [2, .66], [2, .74], [2, .86], [2, 1.02]];
const GONE = { 4: 'yuandanqiu', 3: 'cenxun', 2: 'dufu' }, KEY = { yuandanqiu: 'out_y', cenxun: 'out_c', dufu: 'out_d' };
export default async function beimoting(ctx) {
  const g = ctx.game, w = ctx.world; if (g.fast) return 'flow';
  const L = (g.chapter?.lines?.beimoting || []).filter((l) => g.has(l.if)), used = {}, next = (k) => { const a = L.filter((l) => l.when === k); return a.length ? a[(used[k] = (used[k] ?? -1) + 1) % a.length] : null; };
  const el = document.createElement('div'); el.className = 'v2mode'; el.innerHTML = `<style>
.bm-g{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 70% 60% at 50% 62%,rgba(255,190,96,calc(.05 + .13*var(--b,0)*var(--w,1))),rgba(24,18,20,calc(.46 - .12*var(--w,1))) 100%)}
.bm-c{position:absolute;left:0;top:0;width:clamp(38px,7vmin,64px);aspect-ratio:1.5;margin:calc(clamp(38px,7vmin,64px)*-.4) 0 0 calc(clamp(38px,7vmin,64px)*-.5);will-change:transform;pointer-events:none;filter:drop-shadow(0 3px 5px rgba(20,14,10,.45))}
.bm-r{position:absolute;left:0;top:0;width:15vmin;height:15vmin;margin:-7.5vmin 0 0 -7.5vmin;pointer-events:none;border-radius:50%;opacity:var(--o,0);border:2px solid rgba(255,232,186,.75)}
.bm-r i{position:absolute;inset:-2px;border-radius:50%;border:3px solid #f6d48c;transform:scale(calc(1 + 1.5*var(--k,1)));opacity:calc(1 - .55*var(--k,1))}.bm-r.hit{background:radial-gradient(circle,rgba(255,226,160,.65),rgba(255,226,160,0) 70%)}
.bm-h{position:absolute;left:50%;top:max(8vh,env(safe-area-inset-top));transform:translateX(-50%);width:min(90vw,30em);text-align:center;color:#f9ecd0;font-size:clamp(15px,2.1vmin,19px);line-height:1.7;text-shadow:0 1px 8px rgba(20,14,10,.95);transition:opacity 1.6s;pointer-events:none}
.bm-d{position:absolute;left:0;top:0;width:6px;height:9px;border-radius:50% 50% 50% 50%/70% 70% 40% 40%;background:#efe3c4;opacity:.9;pointer-events:none}</style>
<div class="bm-g"></div><div class="bm-r"><i></i></div><svg class="bm-c" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 9C5 27 17 35 30 35S55 27 56 9Z" fill="#7d8f7c" stroke="#3f4a40" stroke-width="1.6"/><path d="M22 34.5h16l2 4H20Z" fill="#6c7d6c" stroke="#3f4a40" stroke-width="1.4"/><ellipse cx="30" cy="9" rx="26" ry="6.4" fill="#a9b8a2" stroke="#3f4a40" stroke-width="1.5"/><ellipse cx="30" cy="9.6" rx="21.5" ry="4.4" fill="#ecd9a4"/></svg><div class="bm-h" role="status"></div>`;
  g.ui.el.append(el); const Q = (s) => el.querySelector(s), cup = Q('.bm-c'), ring = Q('.bm-r'), hint = Q('.bm-h'), glow = Q('.bm-g'), touch = g.ui.input.touch, subs = [];
  hint.textContent = touch ? '圈合上的那一下，点屏幕，把杯子送出去。' : '圈合上的那一下，按 E 或空格，把杯子送出去。';
  const snd = g.audio.v2 ? g.audio.v2.mode = { id: 'cup', empty: 0 } : {}, y0 = w.heightAt(25.4), who = (id) => id === 'me' ? g.pl : g.actor(id);
  const hand = (id) => { const a = who(id), p = a?.pos || { x: 25.4, y: y0 }; const [x, y] = w.screen(p.x + (id === 'me' ? .45 : -.35), p.y + .95); return [clamp(.1, .9, x) * g.w, clamp(.12, .84, y) * g.h]; };
  const st = { from: 'libai', to: 'me', t: 0, T: .84, k: 0, pressed: null, good: 0, all: 0, hold: 0, beat: 0, said: 0, clock: 0, mode: 'fly', warm: 1, focus: 25.4 };
  const say = (k, force) => { if (!force && st.clock - st.said < 2.1) return; const l = next(k); if (!l) return; st.said = st.clock; g.bark(l.who, l.t, 1700); };
  const drops = (n) => { const [x, y] = hand('me'); for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'bm-d'; el.append(d); const dx = (Math.random() - .5) * 110, up = 30 + Math.random() * 50; d.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + dx * .6}px,${y - up}px)`, offset: .35 }, { transform: `translate(${x + dx}px,${y + 90}px)`, opacity: 0 }], { duration: 620, easing: 'ease-in' }).onfinish = () => d.remove(); } };
  let press = null; const tap = () => { if (st.mode === 'fly' && st.to === 'me' && st.pressed == null) st.pressed = (1 - st.k) * st.T; press?.(); };
  const key = (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) tap(); } }, down = (e) => { e.preventDefault(); tap(); }; addEventListener('keydown', key); el.addEventListener('pointerdown', down);
  ctx.player.lock(true); g.ui.hud(false); let land = null;
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); st.clock += dt; st.beat = Math.max(0, st.beat - dt * 3.2); glow.style.setProperty('--b', st.beat.toFixed(3)); glow.style.setProperty('--w', st.warm.toFixed(3)); snd.empty = 1 - st.warm;
    const A = hand(st.from), B = hand(st.to); if (st.mode === 'fly') { st.k = Math.min(1, st.k + dt / st.T); const x = mix(A[0], B[0], st.k), y = mix(A[1], B[1], st.k) - Math.sin(st.k * Math.PI) * (st.arc || 40); cup.style.transform = `translate(${x}px,${y}px) rotate(${Math.sin(st.k * Math.PI) * (B[0] > A[0] ? 14 : -14)}deg)`; if (st.k >= 1) { const f = land; land = null; f?.(); } } else cup.style.transform = `translate(${B[0]}px,${B[1] + Math.sin(st.clock * 2) * 1.5}px)`;
    const M = hand('me'); ring.style.transform = `translate(${M[0]}px,${M[1]}px)`; const on = st.to === 'me' && st.mode !== 'done'; ring.style.setProperty('--o', on ? 1 : .22); ring.style.setProperty('--k', on ? 1 - st.k : 1);
    const port = w.port, cx = port ? (who(st.to)?.pos.x ?? 25.4) : 25.9; st.focus += (clamp(23.6, 28.4, cx) - st.focus) * Math.min(1, dt * 2.2); w.frame(port ? st.focus : mix(23.6, 25.9, st.warm), y0 + (port ? 1.5 : 1.35), port ? 6.6 : mix(3.6, 4.7, st.warm), 2.4);
  });
  const fly = (a, b, T) => new Promise((r) => { Object.assign(st, { from: a, to: b, T, k: 0, pressed: null, mode: 'fly', arc: Math.abs(hand(a)[0] - hand(b)[0]) * .22 + 26 }); land = r; });
  const knock = (v = .5) => { st.beat = 1; ctx.audio.sfx('step_wood', v, .8); };
  /** 到我手里：准了就走；早了洒；没接就停，全桌等着 */
  const mine = async () => {
    st.all++; const early = st.pressed; let late = 0;
    if (early == null) { st.mode = 'wait'; const t0 = st.clock; await new Promise((r) => { press = r; subs.push(setTimeout(r, 330)); }); press = null; late = st.clock - t0; if (late >= .31) { hint.style.opacity = 0; say('slow', true); w.shake = .1; await new Promise((r) => { press = r; subs.push(setTimeout(r, 2100)); }); press = null; ctx.audio.sfx('drink', .4); return; } }
    if (early != null && early > WIN) { drops(7); ctx.audio.sfx('splash', .3, 1.5); say('spill'); return; }
    st.good++; ring.classList.add('hit'); subs.push(setTimeout(() => ring.classList.remove('hit'), 170)); ctx.audio.sfx('clink', .55, 1 + Math.min(.3, st.good * .02)); if (st.good === 2) hint.style.opacity = 0; say('pass');
  };
  try {
    say('open', true); knock(); await fly('libai', 'me', 1.7); knock(.6); await mine(); let at = 'me';
    for (const [i, [n, T, how]] of LAPS.entries()) {
      const prev = i ? LAPS[i - 1][0] : 5; if (n < prev) { const id = GONE[n]; g.actor(id)?.setPose?.('sleep'); say(KEY[id], true); st.warm = [0, 0, .2, .5, .78, 1][n]; if (n === 2) { await wait(500); say('last', true); } }
      let R = RING.slice(1, n); if (how === 'back') R = R.reverse(); if (how === 'cheat') R = ['libai']; if (i === LAPS.length - 1) R = ['libai'];
      for (const id of R) { await fly(at, id, T); at = id; knock(.32 + .2 * st.warm); }
      if (i === LAPS.length - 1) break; await fly(at, 'me', T); at = 'me'; knock(.4); await mine();
    }
    // 到他手里。没有再传
    st.mode = 'done'; hint.style.opacity = 0; st.warm = .08; await wait(3600);
  } finally { stop(); subs.forEach(clearTimeout); removeEventListener('keydown', key); el.remove(); if (g.audio.v2) g.audio.v2.mode = null; ctx.player.lock(false); g.ui.hud(true); }
  g.state.flags._bm_good = st.good; return st.good >= st.all * .6 ? 'flow' : 'spill';
}
