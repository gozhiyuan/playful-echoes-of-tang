// 静坐（鹿柴）：光从山缺口折回来，贴着地走，走一分钟，走到青苔上。
// 你能做的只有两件事：慢慢看，和忍住不应声。看得急，光就缩一缩；应了声，山就乱一阵。不会输，光总会到。
// 触屏：手指慢慢移＝看；屏上那个钮＝应声。键盘：方向键＝看；E 或空格＝应声。什么也不按，目光自己会跟着光走。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
const T = 58, ASK = [.14, .34, .54, .74], HOLD = 5.4;
const SEE = [
  { p: .10, x: 5.0, y: 2.7, t: '蛛丝上挂着一滴水。没有掉。' },
  { p: .26, x: 3.9, y: 1.0, t: '半颗松子。啃它的那位，啃到一半忘了。' },
  { p: .46, x: 2.8, y: 2.1, t: '树皮上抓着一只蝉蜕。里头的早走了，它还抓着。' },
  { p: .64, x: 2.0, y: .55, t: '一队蚂蚁，绕过了我的鞋。' },
  { p: .84, x: .9, y: .8, t: '苔上立着一根细杆，顶着一粒露水，比针尖大一点。' }];
export default async function jingzuo(ctx) {
  const g = ctx.game, w = ctx.world, S0 = w.P('stone'), x0 = S0.x, y0 = w.heightAt(x0); if (g.fast) return 'still';
  const L = (g.chapter?.lines?.jingzuo || []).filter((l) => g.has(l.if)), line = (k) => L.find((l) => l.when === k), nameOf = (id) => id === 'player' ? '我' : g.book.cast[id]?.name || '';
  const el = document.createElement('div'); el.className = 'v2mode'; el.innerHTML = `<style>
.jz-v{position:absolute;inset:0;pointer-events:none;transition:opacity 1.4s}.jz-e{position:absolute;left:0;top:0;width:9vmin;height:9vmin;margin:-4.5vmin 0 0 -4.5vmin;border-radius:50%;border:1px solid rgba(250,240,214,.5);box-shadow:0 0 22px rgba(255,238,196,.35),inset 0 0 18px rgba(255,238,196,.25);pointer-events:none;will-change:transform}
.jz-e i{position:absolute;inset:-1px;border-radius:50%;border:2px solid #f3e2b4;opacity:var(--f,0);transform:scale(calc(1.5 - .5*var(--f,0)))}
.jz-t{position:absolute;max-width:min(80vw,24em);transform:translate(-50%,0);font-size:clamp(15px,2.1vmin,21px);line-height:1.7;color:#f7ecd0;text-shadow:0 1px 8px rgba(20,24,18,.9),0 0 3px rgba(20,24,18,.8);opacity:0;transition:opacity 1.2s;text-align:center;pointer-events:none}.jz-t.in{opacity:1}
.v2mode button.jz-a{position:absolute;left:50%;bottom:max(12vh,env(safe-area-inset-bottom));transform:translateX(-50%);min-width:9em;min-height:48px;padding:.6em 1.3em;border:1px solid rgba(250,240,214,.65);border-radius:3px;background:rgba(34,38,30,.5);color:#f7ecd0;font:inherit;font-size:clamp(16px,2.2vmin,20px);opacity:0;pointer-events:none;transition:opacity .7s;overflow:hidden;text-shadow:none}.v2mode button.jz-a.in{opacity:1;pointer-events:auto}.jz-a u{position:absolute;left:0;bottom:0;height:2px;width:100%;background:#e8cf8d;transform-origin:left;transform:scaleX(var(--k,1))}.jz-a kbd{font:inherit;opacity:.65;margin-left:.6em}
.jz-h{position:absolute;left:50%;top:max(9vh,env(safe-area-inset-top));transform:translateX(-50%);width:min(88vw,30em);text-align:center;color:#f7ecd0;font-size:clamp(14px,2vmin,18px);line-height:1.7;text-shadow:0 1px 8px rgba(20,24,18,.95);transition:opacity 2s;pointer-events:none}</style>
<div class="jz-v"></div><div class="jz-e"><i></i></div><div class="jz-h" role="status"></div><button class="jz-a" type="button"><span></span><u></u></button>`;
  g.ui.el.append(el); const Q = (s) => el.querySelector(s), veil = Q('.jz-v'), eye = Q('.jz-e'), btn = Q('.jz-a'), hint = Q('.jz-h'), touch = g.ui.input.touch;
  hint.textContent = touch ? '手指慢慢移，跟着光看。急不得。' : '鼠标或方向键，慢慢移，跟着光看。急不得。';
  const st = { t: 0, p: 0, noise: 0, spoke: 0, stir: 0, seen: 0, ask: null, ai: 0, idle: 9, stirred: false }, E = { x: .7, y: .5, tx: .7, ty: .5 }, keys = new Set(), subs = [], off = [], snd = g.audio.v2 ? g.audio.v2.mode = { id: 'sit', p: 0, noise: 0 } : {}; const things = SEE.map((s) => ({ ...s, k: 0 }));
  const on = (t, n, f, o) => { t.addEventListener(n, f, o); off.push(() => t.removeEventListener(n, f, o)); };
  const text = (t, x, y, ms) => { const d = document.createElement('div'); d.className = 'jz-t'; d.textContent = t; d.style.left = clamp(.22, .78, x) * 100 + '%'; d.style.top = clamp(.14, .68, y) * 100 + '%'; el.append(d); requestAnimationFrame(() => d.classList.add('in')); subs.push(setTimeout(() => d.classList.remove('in'), ms)); };
  const show = (n) => { const l = line('ask' + n); if (!l) return; st.ask = { n, t: 0 }; if (l.who === 'player') text(l.t, .5, .62, 4600); else g.bark(l.who, l.t, 3400); if (l.who !== 'player') ctx.audio.sfx('echo', .35); btn.firstChild.textContent = l.btn || '应他一声'; if (!touch) btn.firstChild.insertAdjacentHTML('beforeend', '<kbd>E</kbd>'); btn.classList.add('in'); };
  const drop = () => { btn.classList.remove('in'); st.ask = null; };
  const answer = () => { const a = st.ask; if (!a || a.t < .35) return; const l = line('ans' + a.n); drop(); st.spoke++; st.noise = 1; st.p = Math.max(0, st.p - .06); ctx.audio.sfx(a.n % 2 ? 'echo' : 'page', .6); if (l) { if (l.who === 'player') text(l.t, .5, .6, 3600); else subs.push(setTimeout(() => g.bark(l.who, l.t, 3000), 900)); } };
  let done; const over = new Promise((r) => done = r), aim = (e) => { const r = el.getBoundingClientRect(); E.tx = (e.clientX - r.left) / r.width; E.ty = (e.clientY - r.top) / r.height; st.idle = 0; };
  on(el, 'pointermove', aim); on(el, 'pointerdown', (e) => { if (!btn.contains(e.target)) aim(e); }); on(btn, 'click', (e) => { e.stopPropagation(); btn.blur(); answer(); });
  on(window, 'keydown', (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) answer(); } else if (/^Arrow|^Key[WASD]$/.test(e.code)) { keys.add(e.code); e.preventDefault(); } }); on(window, 'keyup', (e) => keys.delete(e.code)); on(window, 'blur', () => keys.clear());
  ctx.player.lock(true); g.ui.hud(false); if (line('open')) subs.push(setTimeout(() => g.bark(line('open').who, line('open').t, 2600), 1500));
  const K = (a, b) => keys.has(a) || keys.has(b) ? 1 : 0;
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); st.t += dt; st.idle += dt; st.noise = Math.max(0, st.noise - dt * .28); const calm = 1 - st.noise * .8; if (st.t > 2) st.p = Math.min(1, st.p + dt / T * calm); if (st.t > 7) hint.style.opacity = 0;
    // 光在画里的位置：从山缺口落到地上，再贴着地走到石头
    const p = st.p, down = ease(clamp(0, 1, p / .22)), lx = x0 + mix(6.2, 0, p), ly = y0 + mix(4.2, .7, down), port = w.port; w.frame(mix(x0 + .4, lx, port ? .85 : .45), y0 + (port ? 2.1 : 1.95), port ? 5.6 : 5, 1.6);
    const [sx, sy] = w.screen(lx, ly), asp = g.w / g.h, dim = mix(.62, .4, p), rx = (mix(9, 21, p) / asp + 3) * (1 - st.noise * .35), ry = mix(17, 13, p) * (1 - st.noise * .35);
    veil.style.background = `radial-gradient(ellipse ${rx * 1.1}% ${ry * .8}% at ${sx * 100}% ${sy * 100}%, rgba(255,226,158,${.3 * calm}), rgba(255,226,158,0) 100%),radial-gradient(ellipse ${rx * 2.6}% ${ry * 2.4}% at ${sx * 100}% ${sy * 100}%, rgba(24,32,28,0) 25%, rgba(24,32,28,${dim}) 100%)`;
    // 目光
    const kx = K('ArrowRight', 'KeyD') - K('ArrowLeft', 'KeyA'), ky = K('ArrowDown', 'KeyS') - K('ArrowUp', 'KeyW'); if (kx || ky) { E.tx = clamp(.04, .96, E.x + kx * .06); E.ty = clamp(.06, .92, E.y + ky * .08); st.idle = 0; } if (st.idle > 3) { E.tx = sx; E.ty = sy; }
    const ox = E.x, oy = E.y, f = 1 - Math.exp(-dt * (st.idle > 3 ? .8 : 5)); E.x += (E.tx - E.x) * f; E.y += (E.ty - E.y) * f; const v = Math.hypot((E.x - ox) * asp, E.y - oy) / dt;
    if (v > 1.5 && st.t > 3) { if (!st.stirred) { st.stirred = true; st.stir++; ctx.audio.sfx('page', .35, 1.3); if (st.stir === 1) text('扑棱棱，飞走一只。看得太急了。', .5, .3, 3200); } st.noise = Math.min(1, st.noise + dt * 3); } else if (v < .5) st.stirred = false;
    eye.style.transform = `translate(${E.x * g.w}px,${E.y * g.h}px)`; eye.style.opacity = .35 + .5 * calm;
    let best = 0; for (const s of things) { if (s.done || p < s.p - .06) continue; const [ax, ay] = w.screen(x0 + s.x, y0 + s.y), d = Math.hypot((ax - E.x) * asp, ay - E.y); s.k = d < .13 && st.noise < .4 ? s.k + dt : Math.max(0, s.k - dt); best = Math.max(best, s.k); if (s.k > 1) { s.done = true; st.seen++; ctx.audio.sfx('paint', .4, 1.1); text(s.t, ax, ay + .06, 4600); } } eye.style.setProperty('--f', Math.min(1, best));
    if (st.ask) { st.ask.t += dt; btn.style.setProperty('--k', Math.max(0, 1 - st.ask.t / HOLD)); if (st.ask.t > HOLD) { drop(); st.noise = 0; st.p = Math.min(1, st.p + .015); } } else if (st.ai < ASK.length && p >= ASK[st.ai]) show(++st.ai);
    snd.p = p; snd.noise = st.noise; if (p >= 1 && !st.end) { st.end = 1; drop(); const l = line('end'); if (l) g.bark(l.who, l.t, 2600); subs.push(setTimeout(done, 3200)); }
  });
  try { await over; } finally { stop(); off.forEach((f) => f()); subs.forEach(clearTimeout); veil.style.opacity = 0; el.remove(); if (g.audio.v2) g.audio.v2.mode = null; ctx.player.lock(false); g.ui.hud(true); }
  g.state.flags._jz_seen = st.seen; return st.spoke <= 1 && st.stir <= 3 ? 'still' : 'loud';
}
