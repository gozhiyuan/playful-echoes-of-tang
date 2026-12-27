// 关卡公用骨架：开场卡（一句话目标＋会动的按法示意）、记分、连击、墨溅、定格、输入（键盘与单指）、结算。
// 一切计时走 tick（可快进自动试玩）；失败不挡剧情；右上角随时可以“不玩了”。
import { THREE, Layer, Snd, clamp, lerp, smooth, damp, pick, deck, puppet, rawMat, STDVERT, G } from './_fx.js';
const CSS = `
.tr{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden;font-family:"EOT Kai","Kaiti SC","STKaiti","KaiTi",serif;color:#2a2622;user-select:none;-webkit-user-select:none}
.tr-pad{position:absolute;inset:0;pointer-events:auto;touch-action:none}
.tr-top{position:absolute;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0;transition:opacity .4s;max-width:94vw}.tr.on .tr-top{opacity:1}
.tr-goal{padding:.34em 1.25em .38em;font-size:clamp(15px,2.3vmin,20px);letter-spacing:.06em;background:rgba(244,236,218,.93);border-radius:4px 12px 5px 13px;box-shadow:0 2px 14px rgba(30,24,18,.25);white-space:nowrap}
.tr-row{padding:.2em .9em .25em;border-radius:20px;background:rgba(30,25,21,.42);white-space:nowrap;display:flex;align-items:center;gap:14px;color:#fdf6e4;text-shadow:0 1px 4px rgba(20,16,12,.9),0 0 10px rgba(20,16,12,.6);font-size:clamp(15px,2.3vmin,20px)}.tr-row b{font:400 1.5em/1 "EOT Brush","EOT Kai",serif;margin:0 .12em}
.tr-stars{display:flex;gap:4px}.tr-stars i{width:1.35em;height:1.35em;background:rgba(30,25,21,.5);clip-path:polygon(50% 2%,62% 36%,98% 37%,69% 59%,80% 95%,50% 73%,20% 95%,31% 59%,2% 37%,38% 36%);transition:background .3s,transform .3s}.tr-stars i.on{background:#f2b94a;transform:scale(1.12)}
.tr-bar{width:min(44vw,300px);height:9px;border-radius:9px;background:rgba(30,25,21,.5);overflow:hidden;box-shadow:0 0 0 1.5px rgba(247,239,220,.55)}.tr-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c98a3a,#f3cf74)}.tr-bar.red i{background:linear-gradient(90deg,#8d2b1c,#d2583c)}
.tr-pop{position:absolute;font:400 34px/1.1 "EOT Brush","EOT Kai",serif;color:#2a2622;text-shadow:0 0 12px #fff3d4,0 0 4px #fff3d4,0 0 2px #fff3d4;white-space:nowrap;animation:tr-pop 1.05s ease-out forwards}.tr-pop.big{font-size:clamp(46px,9vmin,84px)}.tr-pop.gold{color:#a35a12}.tr-pop.red{color:#a83020}.tr-pop.lite{color:#fff3d4;text-shadow:0 0 12px rgba(20,14,8,.9),0 0 4px rgba(20,14,8,.9)}
@keyframes tr-pop{0%{opacity:0;transform:translate(-50%,0) scale(.5)}14%{opacity:1;transform:translate(-50%,-45%) scale(1.18)}30%{transform:translate(-50%,-50%) scale(1)}65%{opacity:1}100%{opacity:0;transform:translate(-50%,-140%) scale(1)}}
.tr-ink{position:absolute;pointer-events:none;animation:tr-ink .7s ease-out forwards}@keyframes tr-ink{0%{opacity:.95;transform:translate(-50%,-50%) scale(.25)}30%{transform:translate(-50%,-50%) scale(1.05)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.18)}}
.tr-combo{position:absolute;right:max(5vw,20px);top:24%;text-align:center;color:#fdf6e4;text-shadow:0 1px 6px rgba(20,14,8,.95);font-size:17px;opacity:0;transition:opacity .25s}.tr-combo.on{opacity:1}.tr-combo b{display:block;font:400 clamp(48px,9vmin,86px)/1 "EOT Brush","EOT Kai",serif;color:#ffd97a}.tr-combo.hit b{animation:tr-hit .22s ease-out}@keyframes tr-hit{0%{transform:scale(1.4) rotate(-5deg)}100%{transform:none}}
.tr .tr-quit{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));pointer-events:auto;border:0;background:rgba(30,25,21,.45);color:#f3ebd9;font:400 14px/1 "EOT Kai",serif;padding:.75em 1em;border-radius:20px;cursor:pointer;opacity:.75;min-height:36px}.tr .tr-quit:hover{opacity:1}
.tr-card{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 50%,rgba(26,21,17,.62),rgba(26,21,17,.3) 75%);pointer-events:auto;transition:opacity .3s;touch-action:none}
.tr-card.out{opacity:0;pointer-events:none}
.tr-sheet{width:min(560px,92vw);max-height:92vh;overflow:hidden;box-sizing:border-box;padding:22px 30px 20px;text-align:center;background:linear-gradient(170deg,#f7f0df,#eadfc4);border-radius:5px 16px 6px 18px;box-shadow:0 14px 60px rgba(10,8,6,.5);animation:tr-in .42s cubic-bezier(.2,.9,.3,1.15)}@keyframes tr-in{0%{opacity:0;transform:translateY(30px) rotate(-1.2deg)}100%{opacity:1}}
.tr-sheet small{color:#8e2f22;letter-spacing:.35em;font-size:14px}.tr-sheet h2{margin:.05em 0 .12em;font:400 clamp(36px,7vmin,54px)/1.15 "EOT Brush","EOT Kai",serif;letter-spacing:.08em}
.tr-sheet p{margin:0;font-size:clamp(17px,2.7vmin,21px);line-height:1.5}
.tr-demo{height:104px;margin:12px auto 10px;position:relative;display:flex;align-items:center;justify-content:center;gap:16px;font-size:16px;color:#4b4139;border-top:1px solid rgba(80,60,40,.2);border-bottom:1px solid rgba(80,60,40,.2)}
.tr-demo .k{display:inline-grid;place-items:center;min-width:42px;height:42px;padding:0 9px;box-sizing:border-box;border-radius:9px;background:#fffaf0;box-shadow:0 4px 0 #b9a887,0 0 0 1.5px #8d7c60;font-size:18px;animation:tr-key 1.8s infinite}.tr-demo .k.b{animation-delay:.6s}.tr-demo .k.c{animation-delay:1.2s}@keyframes tr-key{0%,24%,100%{transform:none;box-shadow:0 4px 0 #b9a887,0 0 0 1.5px #8d7c60;background:#fffaf0}8%,17%{transform:translateY(4px);box-shadow:0 0 0 #b9a887,0 0 0 1.5px #8e2f22;background:#ffe3a8}}
.tr-demo .k.hold{animation:tr-hold 2.4s infinite}@keyframes tr-hold{0%,100%{transform:none;background:#fffaf0;box-shadow:0 4px 0 #b9a887,0 0 0 1.5px #8d7c60}12%,68%{transform:translateY(4px);background:#ffe3a8;box-shadow:0 0 0 #b9a887,0 0 0 1.5px #8e2f22}76%{transform:none;background:#fffaf0}}
.tr-demo .ph{position:relative;width:132px;height:84px;border-radius:12px;border:2.5px solid #6d5d48;background:#fffaf0;overflow:hidden}.tr-demo .fg{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:rgba(168,58,42,.8);left:50%;top:55%;box-shadow:0 0 0 0 rgba(168,58,42,.5)}
.tr-demo .fg.tap{animation:tr-tap 1.2s infinite}@keyframes tr-tap{0%,100%{transform:scale(.7);opacity:.35;box-shadow:0 0 0 0 rgba(168,58,42,.5)}35%{transform:scale(1);opacity:1}60%{box-shadow:0 0 0 16px rgba(168,58,42,0)}}.tr-demo .fg.d2{animation-delay:.4s}.tr-demo .fg.d3{animation-delay:.8s}
.tr-demo .fg.drag{animation:tr-drag 2.2s ease-in-out infinite}@keyframes tr-drag{0%,100%{left:26%}50%{left:74%}}.tr-demo .fg.hold{animation:tr-fh 2.4s infinite}@keyframes tr-fh{0%,100%{transform:scale(.6);opacity:.3}15%,68%{transform:scale(1.15);opacity:1;box-shadow:0 0 0 9px rgba(168,58,42,.22)}78%{transform:scale(.6);opacity:.3}}
.tr-goals{margin:0 auto 14px;display:grid;gap:1px;justify-content:center;text-align:left;font-size:15px;color:#4b4139}.tr-goals u{text-decoration:none;color:#c4841f;letter-spacing:.08em;display:inline-block;width:3.6em}
.tr .tr-go{border:0;background:#a83a2a;color:#fdf3dd;font:400 22px/1 "EOT Brush","EOT Kai",serif;letter-spacing:.2em;padding:.55em 1.6em .6em 1.8em;border-radius:5px 12px 6px 13px;cursor:pointer;min-width:0;box-shadow:0 4px 0 #6f2418}.tr .tr-go::before,.tr .tr-go::after,.tr .tr-quit::before,.tr .tr-quit::after{display:none}.tr .tr-go:active{transform:translateY(3px);box-shadow:0 1px 0 #6f2418}
.tr-count{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font:400 clamp(70px,16vmin,150px)/1 "EOT Brush","EOT Kai",serif;color:#2a2622;text-shadow:0 0 26px #fff3d4,0 0 8px #fff3d4;animation:tr-cnt .62s ease-out forwards}@keyframes tr-cnt{0%{opacity:0;transform:translate(-50%,-50%) scale(1.9)}35%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.92)}}
.tr-flash{position:absolute;inset:0;opacity:0}
.tr.dark .tr-pop{color:#fff3d4;text-shadow:0 0 12px rgba(20,14,8,.9),0 0 4px rgba(20,14,8,.9)}.tr.dark .tr-pop.gold{color:#ffd97a}.tr.dark .tr-pop.red{color:#ff9a7c}.tr.dark .tr-count{color:#fff3d4;text-shadow:0 0 26px rgba(20,14,8,.9),0 0 8px rgba(20,14,8,.9)}
@media (max-width:560px){.tr-sheet{padding:18px 16px 16px}.tr-goal{white-space:normal;text-align:center;font-size:15px;max-width:66vw}.tr-top{top:calc(max(12px,env(safe-area-inset-top)) + 2px)}.tr-pop{font-size:27px}.tr .tr-quit{padding:.7em .8em}}
@media (max-height:470px){.tr-sheet{padding:10px 24px 12px}.tr-demo{height:88px;margin:6px auto}.tr-goals{margin-bottom:8px;font-size:14px}.tr-sheet h2{font-size:32px}.tr-sheet p{font-size:16px}.tr-sheet small{display:none}}
`;
const h = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
export const key = (t, c = '') => `<span class="k ${c}">${t}</span>`;
/** 手机示意：fg=[[x%,y%,'tap|drag|hold d2'],…] */
export const phone = (...fg) => `<span class="ph">${fg.map(([x, y, c]) => `<i class="fg ${c}" style="left:${x}%;top:${y}%"></i>`).join('')}</span>`;
let uid = 0;
export class Trial {
  /** o:{id,goal,keys:html,touch:html,pad:bool,hud:'left html',dark} */
  constructor(ctx, o) {
    Object.assign(this, { ctx, o, g: ctx.game, w: ctx.world, me: ctx.player.actor, input: ctx.input, t: 0, tk: 1, live: false, off: [], tms: [], keys: new Set(), stars: 0 }); this.def = this.g.book.trials?.[o.id] || { title: o.title || '', stars: [] };
    if (!document.getElementById('tr-css')) { const s = h('', '', 'style'); s.id = 'tr-css'; s.textContent = CSS; document.head.append(s); }
    this.L = new Layer(ctx, !o.dark); this.snd = new Snd(ctx); ctx.ui.hud?.(false); ctx.ui.interact?.(null); if (!o.move) ctx.player.lock(true);
    const e = this.el = h('tr' + (o.dark ? ' dark' : '')); if (o.pad) { this.pad = h('tr-pad'); e.append(this.pad); } this.fl = h('tr-flash'); this.top = h('tr-top'); this.gl = h('tr-goal', o.goal); this.row = h('tr-row'); this.st = h('tr-stars', '<i></i><i></i><i></i>'); this.top.append(this.gl, this.row); this.row.append(this.st); this.cb = h('tr-combo', '<b></b><span></span>'); this.q = h('tr-quit', '不玩了', 'button'); e.append(this.fl, this.top, this.cb, this.q); ctx.ui.el.append(e);
    this.q.onclick = () => this.finish({ result: 'lose', stars: 0, quit: true });
    this.over = new Promise((r) => { this._done = r; }); const ac = this.ac = new AbortController(), sg = { signal: ac.signal };
    const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'a', Enter: 'a', KeyE: 'a' };
    addEventListener('keydown', (ev) => { if (ev.metaKey || ev.ctrlKey || ev.altKey) return; const k = MAP[ev.code] || (/^Digit[1-9]$/.test(ev.code) ? ev.code[5] : null); if (this.card) { if (k === 'a' && !ev.repeat) { ev.preventDefault(); this.begin?.(); } return; } if (!k) return; if (o.move) return void (this.live && !ev.repeat && this.onKey?.(k, ev)); ev.preventDefault(); if (ev.repeat || this.keys.has(k)) return; this.keys.add(k); if (this.live) this.onKey?.(k, ev); }, { ...sg, capture: true });
    addEventListener('keyup', (ev) => { const k = MAP[ev.code] || (/^Digit[1-9]$/.test(ev.code) ? ev.code[5] : null); if (!k) return; this.keys.delete(k); if (this.live) this.onKeyUp?.(k, ev); }, { ...sg, capture: true }); addEventListener('blur', () => { this.keys.clear(); }, sg);
    if (this.pad) { const P = this.ptr = { id: null, x: 0, y: 0, x0: 0, y0: 0, down: false }, xy = (ev) => { const r = e.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top, r.width, r.height]; }; this.pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (P.down) { const [x, y, W, H] = xy(ev); if (this.live) this.onTap2?.(x, y, W, H); return; } const [x, y, W, H] = xy(ev); Object.assign(P, { id: ev.pointerId, x, y, x0: x, y0: y, down: true }); if (this.live) this.onDown?.(x, y, W, H); }, sg); addEventListener('pointermove', (ev) => { if (ev.pointerId !== P.id || !P.down) return; const [x, y, W, H] = xy(ev), dx = x - P.x, dy = y - P.y; P.x = x; P.y = y; if (this.live) this.onDrag?.(dx, dy, x, y, W, H); }, sg); const up = (ev) => { if (ev.pointerId !== P.id) return; P.down = false; P.id = null; const [x, y, W, H] = xy(ev); if (this.live) this.onUp?.(x, y, W, H, x - P.x0, y - P.y0); }; addEventListener('pointerup', up, sg); addEventListener('pointercancel', up, sg); this.pad.addEventListener('contextmenu', (ev) => ev.preventDefault()); }
    if (o.stick && this.pad) { // 全屏任意处按下都是摇杆：一根拇指就够
      const I = this.input, set = (dx, dy, x, y) => { const R = 50, l = Math.hypot(dx, dy), k = l < 6 ? 0 : Math.min(1, (l - 6) / (R - 6)); I._stick.x = l ? dx / l * k : 0; I._stick.y = l ? -dy / l * k : 0; I.buttons[l > R * 1.25 ? 'add' : 'delete']('run'); const c = Math.min(l, R) / (l || 1); x === undefined ? this.ctx.ui.stick?.(null) : this.ctx.ui.stick?.(x, y, dx * c, dy * c, l > R * 1.25); }; this.onDown = (x, y) => { this.sx = x; this.sy = y; set(0, 0, x, y); }; this.onDrag = (_a, _b, x, y) => { let dx = x - this.sx, dy = y - this.sy; const l = Math.hypot(dx, dy); if (l > 80) { this.sx = x - dx / l * 80; this.sy = y - dy / l * 80; dx = x - this.sx; dy = y - this.sy; } set(dx, dy, this.sx, this.sy); }; this.onUp = () => set(0, 0); this.stickOff = () => set(0, 0);
    }
    this.off.push(ctx.tick((dt) => { this.tk = Math.min(1, this.tk + dt * 3.2); const d = dt * (this.tk < 1 ? Math.max(.06, this.tk) : 1); for (const x of [...this.tms]) if ((x.t -= dt) <= 0) { this.tms.splice(this.tms.indexOf(x), 1); x.r(); } if (this.dead) return; if (this.live) this.t += d; try { this.step?.(d, dt); } catch (er) { console.error('trial', o.id, er); this.finish({ result: 'win', stars: 1 }); } this.L.update(dt); }));
    this.g.__trial = this;
  }
  sleep(s) { return new Promise((r) => this.tms.push({ t: s, r })); }
  later(s, f) { this.sleep(s).then(() => { if (!this.dead) f(); }); }
  /** 开场卡：看清楚了再开始。按键/点按钮开始；count=false 则不数拍 */
  async intro({ count = true } = {}) {
    const d = this.def, touch = this.input.touch, S = d.stars || []; const c = this.card = h('tr-card', `<div class="tr-sheet"><small>闯关</small><h2>${d.title}</h2><p>${this.o.rule || this.o.goal}</p><div class="tr-demo">${touch ? this.o.touch : this.o.keys}</div><div class="tr-goals">${S.map((s, i) => `<span><u>${'★'.repeat(i + 1)}</u>${s}</span>`).join('')}</div><button class="tr-go">开始</button></div>`); this.el.append(c); this.ctx.audio.sfx('paper', .7);
    await new Promise((r) => { let ok = 0; this.begin = () => { if (ok) return; ok = 1; r(); }; c.addEventListener('pointerup', (ev) => { if (ev.target.closest('.tr-go')) this.begin(); }); c.querySelector('.tr-go').onclick = this.begin; this.over.then(r); });
    this.ctx.audio.sfx('stamp', .8); c.classList.add('out'); setTimeout(() => c.remove(), 320); this.card = null; this.el.classList.add('on'); if (this.dead || this.ended) return;
    if (count) for (const x of ['三', '二', '一']) { const n = h('tr-count', x); this.el.append(n); this.snd.drum(.5); this.sleep(.62).then(() => n.remove()); await this.sleep(.5); if (this.ended) return; } this.keys.clear(); this.live = true; if (count) { this.snd.drum(1); this.pop('走！', { big: 1 }); }
  }
  goal(t) { if (this.gl.innerHTML !== t) this.gl.innerHTML = t; }
  stat(id, html) { const m = this.stats ||= {}; let e = m[id]; if (!e) { e = m[id] = h('', '', 'span'); this.row.append(e); } if (e._h !== html) { e._h = html; e.innerHTML = html; } }
  bar(k, red) { if (!this.br) { this.br = h('tr-bar', '<i></i>'); this.top.append(this.br); } this.br.firstChild.style.width = (clamp(0, 1, k) * 100).toFixed(1) + '%'; this.br.classList.toggle('red', !!red); }
  setStars(n) { if (n === this.stars) return; const up = n > this.stars; this.stars = n; [...this.st.children].forEach((e, i) => e.classList.toggle('on', i < n)); if (up && this.live) this.ctx.audio.sfx('heart', .6, 1 + n * .12); }
  /** 屏幕坐标：给世界点 */
  proj(x, y, z) { const v = _v.set(x, y, z).project(this.w.camera), W = this.el.clientWidth, H = this.el.clientHeight; return v.z > 1 ? null : [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; }
  pop(text, { at, x = .5, y = .36, big, cls = '' } = {}) { const e = h(`tr-pop ${big ? 'big' : ''} ${cls}`, text), W = this.el.clientWidth, H = this.el.clientHeight; let X = x * W, Y = y * H; if (at) { const p = this.proj(at[0], at[1], at[2]); if (p) [X, Y] = p; } e.style.left = clamp(70, W - 70, X) + 'px'; e.style.top = clamp(90, H - 40, Y) + 'px'; this.el.append(e); setTimeout(() => e.remove(), 1080); }
  ink(x, y, r = 90, c = '#26221f') { const n = 9 + Math.random() * 4 | 0; let s = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .5, d = 24 + Math.random() * 25, q = 1.5 + Math.random() * 6; s += `<circle cx="${50 + Math.cos(a) * d}" cy="${50 + Math.sin(a) * d}" r="${q}"/><path d="M50 50L${50 + Math.cos(a) * d * .8} ${50 + Math.sin(a) * d * .8}" stroke="${c}" stroke-width="${2 + Math.random() * 5}"/>`; } const e = h('tr-ink', `<svg width="${r * 2}" height="${r * 2}" viewBox="0 0 100 100" fill="${c}"><circle cx="50" cy="50" r="17"/>${s}</svg>`); if (x <= 1 && y <= 1) { x *= this.el.clientWidth; y *= this.el.clientHeight; } e.style.left = x + 'px'; e.style.top = y + 'px'; this.el.append(e); setTimeout(() => e.remove(), 720); }
  inkAt(x, y, z, r, c) { const p = this.proj(x, y, z); if (p) this.ink(p[0], p[1], r, c); }
  combo(n, label = '连') { this.cb.classList.toggle('on', n >= 2); if (n < 2) return; this.cb.firstChild.textContent = n; this.cb.lastChild.textContent = label; this.cb.classList.remove('hit'); void this.cb.offsetWidth; this.cb.classList.add('hit'); }
  flash(c = 'rgba(255,246,224,.6)', ms = 380) { const f = this.fl; f.style.transition = 'none'; f.style.background = c; f.style.opacity = 1; void f.offsetWidth; f.style.transition = `opacity ${ms}ms`; f.style.opacity = 0; }
  shake(k) { if (this.g.settings?.shake !== false) this.w.shake = Math.max(this.w.shake || 0, k); }
  /** 定格一瞬 */
  stop(k = .02) { this.tk = k; }
  fx(kind, x, y, z, mul = 1) { const n = '_tr' + (uid++ % 6); this.w.points[n] = { x, y, z, yaw: 0 }; this.g.stage.fx([kind, n, mul]); delete this.w.points[n]; }
  sfx(...a) { this.ctx.audio.sfx(...a); }
  say(who, text, ms = 1900, kind = '', dy) { return this.L.say(who.id || 'n', text, { at: who.pos ? who : this.me, ms, kind, dy: dy ?? who.dy ?? 2.05 }); }
  /** 结束：先收一个亮相，再把成绩交回 */
  async finish(r) { if (this.ended) return; this.ended = true; this.live = false; this.card?.remove(); this.card = null; this.result = r; if (!r.quit) { this.setStars(r.stars); this.combo(0); await this.sleep(r.hold ?? 1.6); } this._done(r); }
  dispose() { this.dead = true; this.stickOff?.(); this.ac.abort(); this.off.forEach((f) => f()); this.L.dispose(); this.el.remove(); this.ctx.player.lock(false); this.me.moving = false; this.ctx.ui.hud?.(true); delete this.g.__trial; for (const x of this.tms) x.r(); }
}
const _v = new THREE.Vector3();
/** 跑一关：body(T) 里布置并调用 T.intro()；返回引擎要的成绩。退场总会收拾干净 */
export async function trial(ctx, o, body) {
  const T = new Trial(ctx, o), g = ctx.game; let clean; try { clean = await body(T); const r = await T.over; const { result = r.stars > 0 ? 'win' : 'lose', stars = 0, score, detail = [] } = r; return r.quit ? { result: 'lose' } : { result, stars, score, detail }; } catch (e) { console.error('trial', o.id, e); return { result: 'win' }; } finally { try { await T.exit?.(); } catch (e) { console.error(e); } T.dispose(); try { clean?.(); } catch (e) { console.error(e); } if (g.post?.u.uFade.value.w > 0) g.fade('clear', 700); }
}
/** 只出一张开场卡（老关卡用）：讲清楚目标与按法，按键／点按钮后继续 */
export async function briefing(ctx, id, o) {
  if (ctx.game.fast) return; const T = new Trial(ctx, { id, goal: '', ...o }); T.top.style.display = T.q.style.display = 'none'; try { if (ctx.game.post?.u.uFade.value.w > 0) await ctx.game.fade('clear', 300); await T.intro({ count: false }); } finally { T.dispose(); }
}
/** 五声音阶拨弦，用于连击音高 */
export const pluck = (snd, n, v = .28, at = 0) => { const S = [0, 2, 4, 7, 9], f = 293.7 * 2 ** ((S[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); snd.tone(f, f * .998, .7, v, 'triangle', at, .004); snd.tone(f * 2, f * 2, .28, v * .35, 'sine', at, .003); snd.hiss(f * 3, 2, .025, v * .4, at); };
export const disposeTree = (root) => { root.traverse((o) => { if (o.isMesh || o.isPoints) { o.geometry?.dispose(); } }); root.removeFromParent(); };
export { THREE, clamp, lerp, smooth, damp, pick, deck, puppet, rawMat, STDVERT, G };
