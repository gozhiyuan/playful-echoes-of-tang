// 墙上那张纸：756 年的草堂里，贴着玩家 725 年写的四句。只看，点一下收起来。
export default async function qiangshi(ctx) {
  const g = ctx.game, f = g.state.flags, L = Array.isArray(f.verse_ch1) ? f.verse_ch1.slice(0, 4) : null; if (g.fast || !L?.length) return 'win';
  const el = document.createElement('div'); el.className = 'v2mode qiangshi'; el.tabIndex = -1; el.style.cssText = 'display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 34% 62%,rgba(74,46,20,.5),rgba(16,12,12,.9) 72%);opacity:0;transition:opacity .9s;cursor:pointer';
  const mk = (tag, css, t) => { const e = document.createElement(tag); e.style.cssText = css; if (t != null) e.textContent = t; return e; };
  const paper = mk('div', 'position:relative;writing-mode:vertical-rl;padding:clamp(22px,5vh,46px) clamp(20px,4vw,48px);height:min(66vh,520px);display:flex;flex-direction:column;gap:clamp(8px,1.6vw,20px);color:#33261a;text-shadow:none;font-family:var(--brush);transform:rotate(-1.6deg);background:linear-gradient(100deg,#c9ab74,#dcc391 38%,#cfb27c 70%,#b8955c);box-shadow:0 14px 46px rgba(0,0,0,.55);clip-path:polygon(1% 2%,22% 0,48% 1.4%,77% 0,99% 2.4%,98.4% 34%,100% 61%,98% 97%,71% 99%,44% 98%,19% 100%,2% 97.4%,0 66%,1.6% 31%)');
  if (f.verse_ch1_t) paper.append(mk('div', 'font-size:clamp(17px,3vh,24px);opacity:.75;padding-top:1.6em', String(f.verse_ch1_t)));
  L.forEach((s, i) => { const p = mk('div', `font-size:clamp(23px,4.8vh,40px);letter-spacing:.1em;line-height:1.25;opacity:0;transition:opacity 1.1s ${.5 + i * .55}s`, String(s)); p.dataset.l = 1; paper.append(p); });
  // 落款是他替写的：写错一个，涂了重写
  const sg = mk('div', 'font-size:clamp(17px,3vh,24px);align-self:flex-end;opacity:.85'); const x = mk('span', 'text-decoration:line-through;text-decoration-thickness:.34em;opacity:.7', '淳'); sg.append('贾', x, '淳'); paper.append(sg);
  const lamp = mk('div', 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 30% 78%,rgba(255,190,96,.2),transparent 62%);mix-blend-mode:screen'), hint = mk('p', 'color:#e9dcc0;text-shadow:0 1px 6px #000;opacity:0;transition:opacity .8s', g.ui.input.touch ? '点一下' : '按空格'); hint.className = 'hm-hint';
  const live = mk('p', 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)', L.join('，')); live.setAttribute('role', 'status'); el.append(paper, lamp, live, hint); g.ui.el.append(el); g.ui.hud(false);
  let t = 0, ok = false, done; const over = new Promise((r) => done = r), go = () => { if (ok) done(); }, kd = (e) => { if (['Space', 'Enter', 'KeyE', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat) go(); } };
  const off = ctx.tick((dt) => { t += dt; lamp.style.opacity = .72 + .2 * Math.sin(t * 2.1) + .08 * Math.sin(t * 7.3); if (!ok && t > 2.8) { ok = true; hint.style.opacity = .85; } });
  el.addEventListener('pointerup', go); addEventListener('keydown', kd); requestAnimationFrame(() => { el.style.opacity = 1; for (const p of paper.querySelectorAll('[data-l]')) p.style.opacity = 1; }); ctx.audio.sfx('page', .5);
  try { await over; } finally { off(); removeEventListener('keydown', kd); }
  el.style.opacity = 0; ctx.audio.sfx('page', .35); await new Promise((r) => setTimeout(r, 700)); el.remove(); g.ui.hud(true); return 'win';
}
