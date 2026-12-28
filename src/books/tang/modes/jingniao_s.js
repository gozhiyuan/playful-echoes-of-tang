// 惊鸟（《春望》“恨别鸟惊心”）：趴在草里，从榜墙挪到坊墙根去取信袋。草里都是鸟，鸟一起来，巡街的火把就过来。
// 按住就往前挪，松手就不动。鸟低头啄食时可以动，抬头时一动它就飞；飞了，火把转过来，这时要一动不动，等它过去。
// 没有失败：惊起两回以内 'win'；三回以上，或者火把底下还在动，'caught'（信少八封，人没事）。约四十秒到一分钟。
// 鸟和火把是画在屏幕上的墨影，不要出图。台词在章定义 lines.jingniao。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a);
const X0 = 58.4, X1 = 70.2, NEAR = 1.9, TMAX = 110;
const BIRD = { // 朝左的乌鸦：啄、站、飞
  peck: 'M4 27 L10 24 C13 19 20 14 30 13 C38 12 45 9 53 8 L47 13 C42 19 35 23 27 24 L26 31 L24 31 L24 25 L21 25 L20 31 L18 31 L18 24 C14 25 9 27 4 27Z',
  look: 'M9 8 L16 6 C18 2 25 2 27 7 C30 11 36 14 44 18 L55 25 L44 24 C38 26 32 26 28 25 L28 31 L26 31 L26 25 L23 24 L23 31 L21 31 L21 23 C16 18 16 13 16 10Z',
  fly: 'M3 19 L11 16 C16 15 20 15 24 16 C26 8 32 2 43 0 C39 6 37 11 37 17 L54 20 L38 23 C40 27 42 30 47 33 C36 32 29 27 26 22 C19 22 14 21 10 20Z',
};
export default async function jingniao(ctx) {
  const g = ctx.game, w = ctx.world, me = ctx.player.actor; if (g.fast) return Math.random() < .5 ? 'win' : 'caught'; // 机器人两样都走走
  const LN = (g.chapter?.lines?.jingniao || []).filter((l) => g.has(l.if)), touch = g.ui.input.touch, el = document.createElement('div'); el.className = 'v2mode';
  el.innerHTML = `<style>
.jn-b{position:absolute;left:0;top:0;width:8.6vmin;pointer-events:none;will-change:transform;fill:#1d1f22;overflow:visible;transition:opacity .8s}.jn-b.up{fill:#0d0e10;filter:drop-shadow(0 0 5px rgba(245,232,200,.75))}
.jn-f{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s}.jn-v{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,rgba(26,32,26,.55),rgba(26,32,26,0) 34%)}
.jn-h,.jn-t{position:absolute;left:50%;transform:translateX(-50%);width:min(90vw,40em);text-align:center;color:#f7ecd0;line-height:1.7;text-shadow:0 1px 8px rgba(16,20,16,.98),0 0 3px rgba(16,20,16,.9);pointer-events:none;transition:opacity 1s}
.jn-h{top:max(9vh,env(safe-area-inset-top));font-size:clamp(14px,2vmin,18px)}.jn-t{top:24vh;font-size:clamp(16px,2.4vmin,22px);opacity:0}.jn-t.in{opacity:1}
.v2mode .jn-p{position:absolute;left:50%;bottom:max(7vh,env(safe-area-inset-bottom));transform:translateX(-50%);min-width:9em;min-height:52px;padding:.6em 1.4em;border:1px solid rgba(250,240,214,.65);border-radius:3px;background:rgba(34,38,30,.55);color:#f7ecd0;text-align:center;font:inherit;font-size:clamp(16px,2.2vmin,20px);touch-action:none;user-select:none;-webkit-user-select:none}.v2mode .jn-p.on{background:rgba(120,98,54,.75)}</style>
<div class="jn-v"></div><div class="jn-f"></div><div class="jn-h" role="status"></div><div class="jn-t"></div><button class="jn-p" type="button">按住，往前挪</button>`;
  g.ui.el.append(el); const Q = (s) => el.querySelector(s), glow = Q('.jn-f'), txt = Q('.jn-t'), btn = Q('.jn-p'), hint = Q('.jn-h');
  hint.textContent = (touch ? '按住往前挪，松手就不动。' : '按住 E、空格或右方向键往前挪，松手就不动。') + '鸟抬头的时候，别动。';
  const off = [], on = (t, n, f) => { t.addEventListener(n, f); off.push(() => t.removeEventListener(n, f)); }, held = new Set(), S = { t: 0, x: X0, v: 0, flush: 0, torch: 0, seen: 0, bad: false, done: 0, quiet: 0 }, snd = g.audio.v2 ? g.audio.v2.mode = { id: 'birds', torch: 0, v: 0, left: 1 } : {};
  let tm; const once = new Set(), say = (k) => { if (once.has(k)) return; once.add(k); const l = LN.find((x) => x.when === k); if (!l) return; txt.textContent = l.t; txt.classList.add('in'); clearTimeout(tm); tm = setTimeout(() => txt.classList.remove('in'), 3400); };
  const KEY = /^(KeyE|Space|Enter|ArrowRight|KeyD)$/; on(window, 'keydown', (e) => { if (KEY.test(e.code)) { held.add(e.code); e.preventDefault(); } }); on(window, 'keyup', (e) => held.delete(e.code)); on(window, 'blur', () => held.clear());
  on(el, 'pointerdown', (e) => { held.add('p'); e.preventDefault(); }); for (const n of ['pointerup', 'pointercancel']) on(window, n, () => held.delete('p')); on(el, 'contextmenu', (e) => e.preventDefault());
  // 鸟：一处一两只，隔两米来路
  const svg = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 56 34'); s.setAttribute('class', 'jn-b'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); el.insertBefore(s, hint); return [s, p]; };
  const birds = [60.4, 62.3, 62.8, 64.6, 66.5, 67, 68.7].map((x, i) => { const [s, p] = svg(BIRD.peck); return { x: x + rnd(-.2, .2), y: rnd(-.12, .3), s, p, st: 'peck', t: rnd(1.4, 3.4), i, flip: i % 3 === 1 ? -1 : 1, up: 0, k: rnd(.85, 1.1) }; });
  const set = (b, st, t) => { b.st = st; b.t = t; b.p.setAttribute('d', BIRD[st]); b.s.classList.toggle('up', st === 'look'); };
  const flush = (b) => { S.flush++; S.torch = 4.2; S.seen = 0; say('flush'); ctx.audio.sfx('crow', .6); ctx.audio.sfx('flock', .9); for (const o of birds) if (o.st !== 'fly' && Math.abs(o.x - b.x) < 1.1) { set(o, 'fly', 9); o.vx = rnd(-1, 1.6); } };
  ctx.player.lock(true); g.ui.hud(false); me.pos.x = X0; me.pos.z = .3; me.targetYaw = Math.PI / 2; me.play('crouch'); let done; const over = new Promise((r) => done = r); setTimeout(() => say('start'), 1200);
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); S.t += dt; const go = held.size > 0 && !S.done && S.t > .6; btn.classList.toggle('on', go); S.v += ((go ? .52 : 0) - S.v) * Math.min(1, dt * (go ? 5 : 12)); S.x = Math.min(X1, S.x + S.v * dt); me.pos.x = S.x; me.u && (me.u.uLean.value = -.05 - Math.abs(Math.sin(S.t * 5)) * .05 * (S.v > .1 ? 1 : 0)); if (S.v > .3 && (S.step = (S.step || 0) - dt) <= 0) { S.step = .55; ctx.audio.sfx('step_grass', .25); }
    for (const b of birds) {
      b.t -= dt; const d = b.x - S.x; if (b.st === 'peck' && b.t <= 0) { set(b, 'look', rnd(1.1, 2)); b.grace = .45; if (Math.abs(d) < NEAR * 1.6) say('near'); } else if (b.st === 'look' && b.t <= 0) set(b, 'peck', rnd(1.6, 3.4));
      if (b.st === 'look') { b.grace -= dt; if (b.grace < 0 && Math.abs(d) < NEAR && S.v > .16) flush(b); } if (b.st === 'fly') { b.up += dt * 2.6; b.x += b.vx * dt; if (b.up > 8) b.s.style.opacity = 0; }
      const [sx, sy] = w.screen(b.x, w.heightAt(b.x) + .1 - b.y + b.up), hop = b.st === 'peck' ? Math.max(0, Math.sin(S.t * 7 + b.i * 2)) * 3 : 0; b.s.style.transform = `translate(${sx * g.w}px,${sy * g.h}px) translate(-50%,-90%) scale(${b.flip * b.k},${b.k * (b.st === 'fly' ? 1 + Math.sin(S.t * 22 + b.i) * .35 : 1)}) rotate(${hop}deg)`;
    }
    if (S.torch > 0) { S.torch -= dt; say('torch'); const p = 1 - S.torch / 4.2, fx = 100 - p * 90, a = S.torch > 0 ? 1 : 0; glow.style.opacity = a; glow.style.background = `radial-gradient(ellipse 26% 60% at ${fx}% 55%,rgba(255,176,84,.55),rgba(255,150,60,.16) 55%,transparent 75%)`; if (S.torch < 3.2 && S.v > .22) { S.seen += dt; if (S.seen > .5) S.bad = true; } }
    snd.torch = S.torch > 0 ? Math.sin(Math.PI * Math.min(1, 1 - S.torch / 4.2)) : 0; snd.v = S.v; snd.left = birds.filter((b) => b.st !== 'fly').length / birds.length; if (S.x > X1 - 2.4) say('last'); w.frame(S.x + (w.port ? 1.1 : 1.6), w.port ? 2.5 : 2.3, w.port ? 6.6 : 4.9, 2.4); if (S.t > 9) hint.style.opacity = 0;
    if (!S.done && (S.x >= X1 - .02 || S.t > TMAX)) { S.done = 1; held.clear(); setTimeout(done, 900); }
  });
  try { await over; } finally { stop(); if (g.audio.v2) g.audio.v2.mode = null; off.forEach((f) => f()); clearTimeout(tm); el.remove(); if (me.u) me.u.uLean.value = 0; me.play('idle'); ctx.player.lock(false); g.ui.hud(true); }
  return S.bad || S.flush > 2 ? 'caught' : 'win';
}
