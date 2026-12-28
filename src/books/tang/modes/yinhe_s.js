// 疑：盯住一滴水，跟着它落。跟上了，水就停了，山往上走；再跟下去，分不清那是水还是星。
// 一个键就够：按住 = 盯住，松开 = 放它走；左右（方向键、摇杆、手指）挑哪一滴。没有失败，不按也会自己走完。
// 结果写进 flag.c1_yi：water | star | both（不知道）。
const TAU = Math.PI * 2, clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
const T = { start: '李白：别看一大片。认准一滴。', lost1: '李白：跟到头了？再找一滴。', still: '水停了。', which: '李白：是它停了，还是山上去了？', lost2: '李白：再来。这回别眨眼。', gone: '山没有了。声音也没有了。', fall: '掉下来的是星。停着的，是水。', ask: '李白：那是什么？' };
const HOLD = [1.7, 3.6, 5]; // 三回，各要盯多久（秒）
export default async function yinhe(ctx) {
  const g = ctx.game; if (g.fast) return 'win';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .45 : 1, touch = g.ui.input.touch, K = touch ? '按住' : '按住空格', el = document.createElement('div'); el.className = 'v2mode yinhe'; el.style.cssText = 'background:#070d1c;color:#ebe6d6;text-shadow:0 1px 8px rgba(4,8,20,.95)';
  el.innerHTML = '<canvas aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"></canvas><p class="yh-t" role="status" style="position:absolute;left:8%;right:8%;top:12%;margin:0;text-align:center;font-size:clamp(18px,2.8vmin,28px);letter-spacing:.12em;opacity:0;transition:opacity .8s"></p><div class="yh-a" role="group" aria-label="那是什么" style="position:absolute;left:0;right:0;bottom:16%;display:none;justify-content:center;gap:clamp(14px,5vw,64px)"></div><p class="hm-hint"></p>';
  g.ui.el.append(el); g.ui.hud(false); const cv = el.querySelector('canvas'), c = cv.getContext('2d'), tl = el.querySelector('.yh-t'), al = el.querySelector('.yh-a'), hl = el.querySelector('.hm-hint'); hl.style.color = 'inherit'; hl.style.textShadow = 'inherit';
  let W = 0, H = 0; const size = () => { const D = Math.min(1.5, devicePixelRatio || 1); W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; cv.width = W * D; cv.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); }; size();
  let tt = 0; const say = (t, ms = 3800) => { tl.textContent = t; tl.style.opacity = 1; clearTimeout(tt); if (ms) tt = setTimeout(() => tl.style.opacity = 0, ms); }, hint = (t) => { if (hl.textContent !== t) hl.textContent = t; };
  // 星点的小图：白、青、金三种
  const dot = ['255,255,250', '196,216,255', '255,226,170'].map((q) => { const s = document.createElement('canvas'); s.width = s.height = 48; const m = s.getContext('2d'), G = m.createRadialGradient(24, 24, 0, 24, 24, 24); G.addColorStop(0, `rgba(${q},1)`); G.addColorStop(.12, `rgba(${q},.85)`); G.addColorStop(.35, `rgba(${q},.18)`); G.addColorStop(1, `rgba(${q},0)`); m.fillStyle = G; m.fillRect(0, 0, 48, 48); return s; });
  const R = Math.random, V = .92, N = 330, drops = Array.from({ length: N }, () => { const a = (R() + R() + R()) / 3; return { x: (a - .5) * 2, y: R() * 1.3 - .15, v: V * (.9 + R() * .2), r: .7 + R() * R() * 2.4, k: R() < .7 ? 0 : R() < .6 ? 1 : 2, a: .35 + R() * .65, p: R() * TAU }; }), sky = Array.from({ length: 170 }, () => ({ x: R(), y: R(), r: .5 + R() * R() * 1.8, k: R() < .6 ? 1 : 0, a: .25 + R() * .6, v: .5 + R() * .5, p: R() * TAU }));
  const noise = (y, s) => Math.sin(y * 3.1 + s) * .5 + Math.sin(y * 7.7 + s * 2.3) * .28 + Math.sin(y * 17.3 + s * 5.1) * .12 + Math.sin(y * 41 + s) * .05;
  // 山上的皴：短短的斜笔，跟着山走，不然看不出山在动
  const cun = Array.from({ length: 150 }, () => ({ sd: R() < .5 ? -1 : 1, d: R() * R(), y: R(), l: .02 + R() * .05, a: .06 + R() * .16, w: .8 + R() * 2.4 }));
  const S = { t: 0, ph: 'play', round: 0, c: 0, m: 0, k: 0, x: 0, aim: 0, tgt: null, arm: true, idle: 0, mt: 1, tilt: 0, fall: 0, q: 0 }, snd = g.audio.v2 ? g.audio.v2.mode = { id: 'yi', c: 0, round: 0, ph: 'play' } : {}; let down = false, auto = false, lr = 0, done, ans = null; const over = new Promise((r) => done = r);
  const HK = ['Space', 'KeyE', 'Enter'], LK = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }, held = new Set();
  const kd = (e) => { if (S.ph === 'ask') return askKey(e); if (HK.includes(e.code)) { e.preventDefault(); if (!e.repeat) down = true; } if (LK[e.code]) { held.add(e.code); e.preventDefault(); } }, ku = (e) => { if (HK.includes(e.code)) down = false; held.delete(e.code); }, clear = () => { down = false; held.clear(); };
  const pm = (e) => { if (S.ph !== 'play') return; S.aim = clamp(-1, 1, (e.clientX - W / 2) / band()); }, pd = (e) => { if (S.ph !== 'play') return; e.preventDefault(); pm(e); down = true; }, pu = () => { down = false; };
  const band = () => Math.min(W * .3, H * .3), btns = [];
  const ask = () => { S.ph = 'ask'; hint(''); say(T.ask, 0); for (const [t, v] of [['水', 'water'], ['星', 'star'], ['不知道', 'both']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'min-width:88px;min-height:52px;padding:.3em .7em;background:none;border:0;border-bottom:1px solid rgba(235,230,214,.45);color:inherit;font-family:var(--brush);font-size:clamp(26px,5vmin,44px);text-shadow:inherit;cursor:pointer;outline-color:rgba(235,230,214,.6)'; b.addEventListener('click', () => pick(v, b)); btns.push(b); al.append(b); } al.style.display = 'flex'; if (!touch) btns[2].focus({ preventScroll: true }); };
  const pick = (v, b) => { if (ans) return; ans = v; ctx.audio.sfx('ui_tap', .5); for (const x of btns) x.style.opacity = x === b ? 1 : .15; g.state.flags.c1_yi = v; setTimeout(done, 1100); };
  const askKey = (e) => { const i = btns.indexOf(document.activeElement); if (LK[e.code]) { e.preventDefault(); btns[(Math.max(0, i) + LK[e.code] + 3) % 3].focus(); } else if (/^Digit[123]$/.test(e.code)) btns[+e.code[5] - 1].click(); else if (HK.includes(e.code) && i < 0) { e.preventDefault(); btns[2].click(); } };
  addEventListener('resize', size); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', clear); el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); addEventListener('pointerup', pu); addEventListener('pointercancel', pu);
  say(T.start, 5200); hint(`${touch ? '手指挪一挪，' : '左右挪一挪，'}${K}：盯住一滴`);
  const letGo = (t) => { S.round++; S.k = 0; S.arm = false; S.tgt = null; if (t) say(t); ctx.audio.sfx('splash', .25, 1.6); };
  const step = (dt) => {
    S.t += dt; lr = [...held].reduce((n, k) => n + LK[k], 0) || g.ui.input.move?.x || 0; if (Math.abs(lr) > .15) S.aim = clamp(-1, 1, S.aim + lr * dt * 1.1);
    if (S.ph === 'play') {
      if (!down) S.arm = true; S.idle = down ? 0 : S.idle + dt; if (S.idle > 14) auto = true; if (down) auto = false; const on = (down || auto) && S.arm;
      if (on && !S.tgt) { let b = null, bd = 9; for (const d of drops) { const q = Math.abs(d.x - S.aim) + Math.abs(d.y - .3) * .7; if (d.r > 1.1 && q < bd) { bd = q; b = d; } } S.tgt = b; ctx.audio.sfx('gaze_in', .35); }
      if (!on && S.tgt) { S.tgt = null; }
      S.c += ((on ? 1 : 0) - S.c) * Math.min(1, dt * (on ? 1.25 : 2)); if (on && S.c > .8) { const was = S.k; S.k += dt; if (S.round === 1 && was < .5 && S.k >= .5) say(T.still); if (S.round === 1 && was < 2 && S.k >= 2) say(T.which); if (S.round === 2 && was < 2.2 && S.k >= 2.2) say(T.gone); }
      if (S.round === 2) { const z = clamp(0, 1, S.k / 3); S.mt += ((on ? 1 - z : .9) - S.mt) * Math.min(1, dt * 1.2); S.tilt += ((on ? z : 0) - S.tilt) * Math.min(1, dt * 1.1); }
      if (S.k >= HOLD[S.round]) { if (S.round === 0) letGo(T.lost1); else if (S.round === 1) letGo(T.lost2); else { hint(auto || S.k > HOLD[2] + 6 ? '' : '松开'); if (!on || auto || S.k > HOLD[2] + 6) release(); } } else if (S.round === 2 && !on && S.k > 3) release();
      if (S.ph === 'play' && S.k < HOLD[S.round]) hint(on ? '' : `${touch ? '手指挪一挪，' : '左右挪一挪，'}${K}：盯住一滴`);
      if (!S.arm) hint('松开，再找一滴');
    } else if (S.ph === 'fall') { S.q += dt; S.fall = Math.min(1, S.fall + dt * .8); if (S.q > 3.6) ask(); } else S.fall = Math.max(.12, S.fall - dt * .35);
    S.x += ((S.tgt ? S.tgt.x : S.aim) - S.x) * Math.min(1, dt * 5); S.m += S.c * V * dt * calm; snd.c = S.c; snd.round = S.round; snd.ph = S.ph;
  };
  const release = () => { S.ph = 'fall'; S.tgt = null; down = auto = false; hint(''); say(T.fall, 3600); ctx.audio.sfx('gaze_lock', .5); };
  const draw = (dt) => {
    const f = ease(clamp(0, 1, S.c)), end = S.ph !== 'play', B = band(), cx = W / 2; c.globalAlpha = 1; let G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#0a1430'); G.addColorStop(.6, '#0b1428'); G.addColorStop(1, '#0a1020'); c.fillStyle = G; c.fillRect(0, 0, W, H);
    // 天上的星：平时不动；最后一次松手，是它们往下掉
    c.globalCompositeOperation = 'lighter'; for (const s of sky) { if (S.fall > 0) { s.y += s.v * S.fall * dt * calm; if (s.y > 1.05) s.y -= 1.1; } const x = s.x * W, y = s.y * H, len = s.v * S.fall * H * .11, a = s.a * (.45 + .4 * S.tilt + (end ? .3 : 0)) * (.8 + .2 * Math.sin(S.t * 1.3 + s.p)); if (len > 3) { c.strokeStyle = `rgba(214,226,255,${a * .6})`; c.lineWidth = s.r; c.beginPath(); c.moveTo(x, y - len); c.lineTo(x, y); c.stroke(); } c.globalAlpha = clamp(0, 1, a); const r = s.r * 5; c.drawImage(dot[s.k], x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
    c.save(); c.translate(cx, H / 2); c.rotate(-.42 * ease(S.tilt)); c.scale(1 + S.tilt * .25, 1 + S.tilt * .3); c.translate(0, -H / 2);
    // 水雾：跟上以后散开，变成一条淡淡的光
    G = c.createLinearGradient(-B * 1.15, 0, B * 1.15, 0); const wa = mix(.2, .11, f); G.addColorStop(0, 'rgba(150,176,220,0)'); G.addColorStop(.3, `rgba(168,190,228,${wa * .7})`); G.addColorStop(.52, `rgba(206,220,244,${wa})`); G.addColorStop(.75, `rgba(168,190,228,${wa * .6})`); G.addColorStop(1, 'rgba(150,176,220,0)'); c.fillStyle = G; c.fillRect(-B * 1.2, -H * .4, B * 2.4, H * 1.8);
    for (const d of drops) {
      const rel = end ? 0 : d.v * calm - S.c * (d === S.tgt ? d.v : V + (d.v - V) * .75) * calm; d.y += rel * dt; if (d === S.tgt) d.y += (.5 - d.y) * Math.min(1, dt * 1.4 * f); if (d.y > 1.16) { d.y -= 1.32; if (R() < .5) d.x = ((R() + R() + R()) / 3 - .5) * 2; } else if (d.y < -.17) d.y += 1.32;
      const x = d.x * B, y = d.y * H, len = Math.abs(rel) * H * .13, pt = clamp(0, 1, 1 - len / 26), me = d === S.tgt; if (len > 2) { c.strokeStyle = `rgba(206,220,246,${d.a * (1 - pt * .8) * .5})`; c.lineWidth = d.r * .8; c.beginPath(); c.moveTo(x, y - len); c.lineTo(x, y); c.stroke(); }
      const a = d.a * pt * (.78 + .22 * Math.sin(S.t * (1 + d.v) + d.p)); if (a > .02 || me) { c.globalAlpha = clamp(0, 1, me ? 1 : a); const r = d.r * (me ? 9 : 5.5); c.drawImage(dot[d.k], x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
    }
    c.restore(); c.globalCompositeOperation = 'source-over';
    // 两边的山：眼睛跟着水往下走，它们就往上走
    if (S.mt > .01) for (const [sd, s, col, w0, px] of [[-1, 1.7, '#141d33', 1.5, .55], [1, 4.4, '#141d33', 1.5, .55], [-1, 9.1, '#0c1323', 1.02, 1], [1, 6.2, '#0c1323', 1.02, 1]]) { c.globalAlpha = clamp(0, 1, S.mt); c.fillStyle = col; c.beginPath(); const X = sd < 0 ? 0 : W; c.moveTo(X, 0); for (let y = 0; y <= H + 10; y += 10) c.lineTo(cx + sd * B * (w0 + .24 * noise(y / H * 1.3 + S.m * px * 1.3, s) + .1 * (1 - y / H)), y); c.lineTo(X, H); c.closePath(); c.fill(); }
    if (S.mt > .01) { c.strokeStyle = '#7f93b8'; for (const s of cun) { const y = ((s.y - S.m * 1.0) % 1 + 1) % 1 * (H * 1.2) - H * .1, x = cx + s.sd * (B * (1.42 + .1 * (1 - y / H)) + s.d * (W / 2 - B) * .95), h = s.l * H; c.globalAlpha = S.mt * s.a * (1 - s.d * .6); c.lineWidth = s.w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s.sd * h * .3, y + h * .35, x + s.sd * h * .35, y + h); c.stroke(); } }
    c.globalAlpha = 1;
    // 眼睛：没盯住的时候，一个松松的圈
    if (S.ph === 'play') { const y = S.tgt ? S.tgt.y * H : H * .5, r = mix(30, 15, f); c.strokeStyle = `rgba(240,232,205,${mix(.6, .16, f)})`; c.lineWidth = 1.4; c.beginPath(); c.arc(cx + S.x * B, clamp(H * .1, H * .9, y), r, S.t * .5, S.t * .5 + TAU * .86); c.stroke(); }
  };
  g.fade('clear', 900); const off = ctx.tick((dt) => { dt = Math.min(dt, .05); step(dt); draw(dt); });
  try { await over; } finally { off(); if (g.audio.v2) g.audio.v2.mode = null; clearTimeout(tt); removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', clear); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); }
  await g.fade('black', 700); el.remove(); g.ui.hud(true); g.fade('clear', 1100); return 'win';
}
