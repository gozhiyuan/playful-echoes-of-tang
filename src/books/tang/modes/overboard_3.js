// 扔下水：一张写得密密麻麻的纸，一行一样东西。扔一行，船轻一截，山走得快一点；扔到最后，纸上剩几个字。
// 内容在章的 js 里：lines.overboard = [{ t:'今{朝}一碗姜汤，{辞}不掉。', say:'扔的时候他说的话' }]，{} 里的字留在纸上。
// 点哪行扔哪行；键盘左右挑，空格、E、回车扔。一行也不扔，八秒后提醒一回。返回 'done'。
import { reduced } from '../../../ui/dom.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), HUE = ['#8fa6b2', '#5f7f8c', '#33505c'];
export default async function overboard(ctx) {
  const g = ctx.game, L = g.chapter?.lines?.overboard || []; if (g.fast || !L.length) return 'done';
  const touch = g.ui.input.touch || matchMedia('(pointer:coarse)').matches, calm = reduced(), key = touch ? '点一行，扔下水' : '点一行，扔下水　（← → 挑，空格扔）';
  const el = document.createElement('div'); el.className = 'v2mode overboard'; el.tabIndex = -1; el.style.cssText = 'overflow:hidden;opacity:0;transition:opacity .5s;background:linear-gradient(rgba(16,20,26,.42),rgba(16,20,26,.62))';
  el.innerHTML = `<style>
.overboard .ob-p{position:absolute;left:50%;top:max(4%,env(safe-area-inset-top));transform:translateX(-50%) rotate(-.6deg);display:flex;flex-direction:row-reverse;padding:1.1em .5em;box-sizing:border-box;background:#efe5cd;color:#1d1915;box-shadow:0 10px 30px rgba(8,10,14,.45);font:400 min(3.05vh,5.3vw,26px)/1 var(--kai)}
.overboard .ob-r{all:unset;box-sizing:border-box;cursor:pointer;writing-mode:vertical-rl;width:1.58em;height:${Math.max(...L.map((o) => o.t.replace(/[{}]/g, '').length))}em;display:flex;align-items:center;justify-content:flex-start;white-space:nowrap;border-radius:3px;transition:background .2s;-webkit-tap-highlight-color:transparent}
.overboard .ob-r.on,.overboard .ob-r:hover{background:rgba(150,60,40,.13)}.overboard .ob-r.off{cursor:default;background:none}
.overboard .ob-r span{display:inline-block;height:1em;width:1em;text-align:center}.overboard .ob-r.off b{font-weight:400;transition:color 1s;color:#8c2f22}.overboard .ob-r b{font-weight:400;display:inline-block;height:1em;width:1em;text-align:center}.overboard .ob-r.off span{visibility:hidden}
.overboard .ob-f{position:absolute;font:400 min(3.05vh,5.3vw,26px)/1 var(--kai);color:#f3ead4;text-shadow:0 1px 3px rgba(8,10,14,.8);pointer-events:none;will-change:transform,opacity}
.overboard canvas{position:absolute;left:0;bottom:0;width:100%;height:27%}
.overboard p{position:absolute;left:5%;right:5%;bottom:25.5%;margin:0;text-align:center;font:400 clamp(15px,2.5vmin,22px)/1.5 var(--kai);letter-spacing:.08em;color:#f5ecd7;text-shadow:0 1px 3px rgba(10,8,6,.95),0 0 12px rgba(10,8,6,.8);transition:opacity .35s;opacity:0}</style><canvas></canvas><div class="ob-p"></div><p role="status"></p>`;
  const page = el.querySelector('.ob-p'), tip = el.querySelector('p'), cv = el.querySelector('canvas'), x = cv.getContext('2d'); let sel = 0, left = L.length, idle = 0, busy = 0, done; const over = new Promise((r) => done = r);
  const say = (t) => { if (t) tip.textContent = t; tip.style.opacity = t ? 1 : 0; };
  const rows = L.map((o, i) => { const r = document.createElement('button'); r.type = 'button'; r.className = 'ob-r'; r.setAttribute('aria-label', o.t.replace(/[{}]/g, '')); for (const m of o.t.matchAll(/\{(.)\}|(.)/gu)) { const c = document.createElement(m[1] ? 'b' : 'span'); c.textContent = m[1] || m[2]; c.setAttribute('aria-hidden', 'true'); r.append(c); } r.addEventListener('click', () => toss(i)); page.append(r); return r; });
  const pick = (i) => { sel = i; rows.forEach((r, k) => r.classList.toggle('on', k === i && !touch && !r.off)); }, next = (d) => { for (let k = 1; k <= rows.length; k++) { const i = (sel + d * k + rows.length * k) % rows.length; if (!rows[i].off) return pick(i); } };
  // 船和山
  const S = { x: 0, v: 5, low: 1, drops: [], t: 0 }, hill = (u, k) => .5 + .28 * Math.sin(u * 1.1 + k * 2.3) + .2 * Math.sin(u * 2.7 + k) + .07 * Math.sin(u * 6.1 + k * 5);
  const draw = () => {
    const D = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); const y0 = H * .62;
    for (let k = 0; k < 3; k++) { x.fillStyle = HUE[k]; x.globalAlpha = .55 + k * .2; x.beginPath(); x.moveTo(0, y0); for (let i = 0; i <= W + 8; i += 8) x.lineTo(i, y0 - hill((i + S.x * (.35 + k * .4)) / 120, k) * H * (.5 - k * .1)); x.lineTo(W, y0); x.fill(); }
    x.globalAlpha = 1; const wg = x.createLinearGradient(0, y0, 0, H); wg.addColorStop(0, '#3d5a66'); wg.addColorStop(1, '#182730'); x.fillStyle = wg; x.fillRect(0, y0, W, H - y0);
    x.strokeStyle = 'rgba(235,240,235,.3)'; x.lineWidth = 1; for (let i = 0; i < 9; i++) { const u = ((i * 137.5 - S.x * (1 + i % 3 * .3)) % (W + 160) + W + 160) % (W + 160) - 80, y = y0 + 8 + i * (H - y0 - 10) / 9, l = 18 + S.v * .35; x.beginPath(); x.moveTo(u, y); x.lineTo(u + l, y); x.stroke(); }
    const s = Math.min(1.25, W / 520 + .35), bx = W * .5, by = y0 + 7 + S.low * 9 + (calm ? 0 : Math.sin(S.t * 2.1) * 1.4); x.save(); x.beginPath(); x.rect(0, 0, W, y0 + 12); x.clip(); x.translate(bx, by); x.scale(s, s); x.rotate(-(1 - S.low) * .05); x.fillStyle = '#2a1d15';
    x.beginPath(); x.moveTo(-58, -17); x.quadraticCurveTo(-40, 6, 0, 6); x.quadraticCurveTo(42, 6, 66, -22); x.quadraticCurveTo(38, -8, 0, -8); x.quadraticCurveTo(-38, -8, -58, -17); x.fill(); x.fillStyle = '#6e573d'; x.beginPath(); x.ellipse(-6, -9, 21, 15, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#efe8da'; x.beginPath(); x.ellipse(31, -20, 6, 10, .1, 0, 7); x.fill(); x.fillStyle = '#e8d5bd'; x.beginPath(); x.arc(32, -32, 4, 0, 7); x.fill(); x.fillStyle = '#f7f5f0'; x.beginPath(); x.arc(31, -34, 3.8, Math.PI, .4); x.fill(); x.fillStyle = '#4b3b30'; x.beginPath(); x.ellipse(-42, -23, 5, 11, -.1, 0, 7); x.fill(); x.beginPath(); x.arc(-41, -36, 4, 0, 7); x.fill(); x.strokeStyle = '#4b3b30'; x.lineWidth = 2; x.beginPath(); x.moveTo(-36, -30); x.lineTo(-68, 10); x.stroke(); x.restore();
    for (const d of S.drops) { const k = d.t / .9; x.strokeStyle = `rgba(240,244,238,${.7 * (1 - k)})`; x.lineWidth = 1.5; x.beginPath(); x.ellipse(d.x - (d.t * S.v * .8), y0 + 14, 8 + k * 34, 3 + k * 8, 0, 0, 7); x.stroke(); }
  };
  const tick = (dt) => { dt = Math.min(dt, .05); S.t += dt; const k = 1 - left / L.length; S.v += (5 + 330 * k * k - S.v) * Math.min(1, dt * 1.6); S.low += (1 - k - S.low) * Math.min(1, dt * 2); S.x += S.v * dt; for (const d of S.drops) d.t += dt; S.drops = S.drops.filter((d) => d.t < .9); if ((idle += dt) > 8 && left) { idle = -30; say(key); } if (g.auto && left && idle > 1.3) toss(sel); draw(); };
  function toss(i) {
    const r = rows[i]; if (!r || r.off || busy > 2) return; r.off = true; busy++; left--; idle = 0; const box = r.getBoundingClientRect(), run = []; let cur = null;
    for (const c of r.children) { if (c.tagName === 'B') { cur = null; continue; } if (!cur) run.push(cur = { y: c.getBoundingClientRect().top, t: '' }); cur.t += c.textContent; }
    r.classList.add('off'); r.disabled = true; ctx.audio.sfx('swish', .6); const H = innerHeight, drop = H * .9;
    run.forEach((q, n) => { const f = document.createElement('div'); f.className = 'ob-f'; f.style.cssText = `left:${box.left + box.width * .2}px;top:${q.y}px;writing-mode:vertical-rl`; f.textContent = q.t; el.append(f); const dx = (innerWidth / 2 - box.left) * (.35 + n * .16), turn = calm ? 0 : (n % 2 ? 1 : -1) * (50 + n * 14); const a = f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .4}px,${-H * .03}px) rotate(${turn * .3}deg)`, opacity: 1, offset: .28, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${dx}px,${drop - q.y}px) rotate(${turn}deg)`, opacity: .15 }], { duration: 820 + n * 110, easing: 'ease-out', fill: 'forwards' }); a.onfinish = () => { f.remove(); if (!n) { busy--; ctx.audio.sfx('splash', .55, .8 + Math.random() * .3); S.drops.push({ t: 0, x: box.left + dx }); } }; });
    if (!run.length) busy--; say(L[i].say ? g.interp(L[i].say) : ''); if (left) next(1); else setTimeout(done, L[i].say ? 1900 : 1200);
  }
  const kd = (e) => { if (['ArrowLeft', 'ArrowDown', 'KeyA', 'KeyS'].includes(e.code)) next(1); else if (['ArrowRight', 'ArrowUp', 'KeyD', 'KeyW'].includes(e.code)) next(-1); else if (['Space', 'KeyE', 'Enter'].includes(e.code)) { if (!e.repeat) toss(sel); } else return; e.preventDefault(); e.stopPropagation(); };
  g.ui.el.append(el); g.ui.hud(false); addEventListener('keydown', kd, true); const off = ctx.tick(tick); draw(); requestAnimationFrame(() => { el.style.opacity = 1; }); setTimeout(() => { pick(0); say(key); }, 700);
  try { await over; say(''); await wait(2600); } finally { off(); removeEventListener('keydown', kd, true); }
  el.style.opacity = 0; await wait(480); el.remove(); g.ui.hud(true); return 'done';
}
