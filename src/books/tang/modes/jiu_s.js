// 夜雨剪春韭：一只手拢住，一只手往下比，松手就剪。留一寸，它还长。
// 屋里两个人隔着窗纸对名单：问一个名字，剪一把，听一声回话。一个键：按住往下，松开剪断。不会失败。返回 'win' | 'deep'。
import { setPic } from '../../../engine/asset.js';
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2, R = (n) => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); };
const ROLL = [['张十二呢？', '走了。前年。'], ['刘四呢？', '在。瘸了一条腿，脾气没瘸。'], ['崔二？', '走了。……他还欠我一把伞。'], ['孟三？', '在，当和尚了。劝人吃素，自己躲着炖肉。'], ['苏大……', '走了。我以为你知道。'], ['何五呢？', '在南边。兴许还在。'], ['卫八呢？', '……在。头发白了。']];
const DEF = { first: '留一寸。剪到根，它就不长了。', good: '这一把齐。', high: '剪高了。阿娘要说你手松。', deep: '剪到根了……那一丛，明年得歇着。', last: '他不问了。', end: '剪了还长。人怎么不长？' };
const load = (p) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); setPic(i, p); });
export default async function jiu(ctx) {
  const g = ctx.game; if (g.fast) return 'win'; const T = { ...DEF, ...Object.fromEntries((g.chapter?.lines?.jiu || []).map((l) => [l.when, l.t])) }, el = document.createElement('div'); el.className = 'v2mode jiu'; el.style.cssText = 'background:#0c1218;color:#ece4cf;text-shadow:0 1px 6px rgba(4,8,10,.95);touch-action:none';
  const P = 'position:absolute;margin:0;text-align:center;letter-spacing:.1em;transition:opacity .6s;opacity:0;';
  el.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><p class="q" style="${P}left:6%;right:50%;top:13%;font-size:clamp(17px,2.7vmin,27px)"></p><p class="a" role="status" style="${P}left:42%;right:5%;top:21%;font-size:clamp(17px,2.7vmin,27px)"></p><p class="s" style="${P}left:8%;right:8%;bottom:14%;font-size:clamp(15px,2.2vmin,21px)"></p><p class="h" style="${P}left:0;right:0;bottom:5%;font-size:clamp(14px,2vmin,18px);opacity:.8"></p>`;
  g.ui.el.append(el); g.ui.hud(false); const $ = (c) => el.querySelector(c), cv = $('canvas'), c = cv.getContext('2d'), K = g.ui.input.touch ? '按住' : '按住空格', bg = await load('art/weiba/yard_759.webp');
  let W = 0, H = 0; const size = () => { const D = Math.min(1.5, devicePixelRatio || 1); W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; cv.width = W * D; cv.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); }; size(); addEventListener('resize', size);
  const put = (q, t) => { const p = $(q); if (t) p.textContent = t; p.style.opacity = t ? 1 : 0; }, hint = (t) => { $('.h').textContent = t; $('.h').style.opacity = .8; };
  let down = false, done; const over = new Promise((r) => done = r), KEYS = ['Space', 'KeyE', 'Enter', 'KeyS', 'ArrowDown'];
  const kd = (e) => { if (KEYS.includes(e.code)) { e.preventDefault(); if (!e.repeat) down = true; } }, ku = (e) => { if (!e.code || KEYS.includes(e.code)) down = false; }, pd = (e) => { e.preventDefault(); down = true; }, pu = () => down = false;
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', pu); el.addEventListener('pointerdown', pd); addEventListener('pointerup', pu); addEventListener('pointercancel', pu);
  const S = { i: 0, ph: 'ask', t: 0, w: .8, h: 1, cam: 0, lit: 1, deep: 0, cuts: [], fall: [] }, N = ROLL.length;
  // 一丛韭菜：二十来片细叶，h 是剪到的高度（1 没剪）
  const tuft = (x, y, s, k, h, hold, t) => { for (let j = 0; j < 22; j++) { const a = R(k * 40 + j), b = R(k * 77 + j * 3), len = s * (.72 + b * .4), bend = (a - .5) * s * .75 * (1 - hold * .72) + Math.sin(t * 1.3 + j) * s * .02, x0 = x + (a - .5) * s * .24, L = Math.min(1, h / (.72 + b * .4)); c.strokeStyle = `hsl(${88 + b * 26} ${34 + a * 16}% ${22 + b * 17}%)`; c.lineWidth = s * (.022 + a * .012); c.beginPath(); c.moveTo(x0, y); for (let q = 1; q <= 6; q++) { const z = q / 6 * L; c.lineTo(x0 + bend * z * z, y - len * z); } c.stroke(); if (h < 1) { c.fillStyle = '#c9d6a0'; c.beginPath(); c.arc(x0 + bend * L * L, y - len * L, s * .012, 0, TAU); c.fill(); } } };
  put('.s', T.first); hint(`${K}往下比，松手就剪`); g.fade('clear', 700);
  const tick = (dt) => {
    dt = Math.min(dt, .05); S.t += dt; const gap = Math.min(W * .3, H * .5), s = Math.min(H * .34, W * .3), y = H * .74; S.cam += (S.i - S.cam) * Math.min(1, dt * 2.4); S.lit += ((S.dim ? .62 : 1) - S.lit) * dt * 2;
    if (S.ph === 'ask') { S.w -= dt; if (S.w <= 0) { put('.a', ''); put('.q', '杜甫：' + ROLL[S.i][0]); S.ph = 'cut'; S.h = 1; S.dim = false; down = false; } }
    else if (S.ph === 'cut') {
      if (down) { S.held = true; S.h = Math.max(0, S.h - dt / 1.7); } if (S.held && (!down || S.h <= 0)) { const h = S.h; S.held = false; if (h > .86) S.h = 1; else { S.cuts[S.i] = Math.max(.05, h); ctx.audio.sfx('swish', .5); for (let j = 0; j < 12; j++) S.fall.push({ x: W / 2 + (R(j + S.i * 9) - .5) * s * .4, y: y - s * (h + .2), vx: (R(j * 3 + S.i) - .5) * 60, vy: -30, a: R(j) * 3, l: s * .5 }); const deep = h < .1; if (deep) S.deep++; put('.s', deep ? T.deep : h > .42 ? T.high : S.i === 0 || S.i === 3 ? T.good : ''); S.ph = 'say'; S.w = .9; S.said = false; } }
    } else if (S.ph === 'say') { S.w -= dt; if (S.w <= 0 && !S.said) { S.said = true; const r = ROLL[S.i][1]; put('.a', '卫八：' + r); S.dim = /走了/.test(r); S.w = S.i === N - 1 ? 3.2 : 1.7 + r.length * .07; } else if (S.w <= 0) { S.i++; put('.q', ''); if (S.i >= N) { S.ph = 'end'; S.w = 4.2; put('.a', ''); put('.s', '阿韭：' + T.end); hint(''); } else { S.ph = 'ask'; S.w = .7; put('.s', S.i === N - 1 ? T.last : ''); } } }
    else if (S.ph === 'end') { S.w -= dt; if (S.w <= 0 && !S.out) { S.out = true; done(); } }
    c.globalAlpha = 1; c.fillStyle = '#0c1218'; c.fillRect(0, 0, W, H); if (bg) { const z = Math.max(W / bg.width, H / bg.height) * 1.15; c.globalAlpha = .5; c.drawImage(bg, (W - bg.width * z) * .6 - S.cam * 14, H - bg.height * z, bg.width * z, bg.height * z); c.globalAlpha = 1; }
    let G = c.createLinearGradient(0, H * .55, 0, H); G.addColorStop(0, 'rgba(30,24,18,0)'); G.addColorStop(.35, 'rgba(30,24,18,.95)'); G.addColorStop(1, '#120e0a'); c.fillStyle = G; c.fillRect(0, 0, W, H);
    for (let k = -2; k < N + 2; k++) { const x = W / 2 + (k - S.cam) * gap; if (x < -s || x > W + s) continue; const on = k === S.i && S.ph === 'cut', grown = S.ph === 'end' ? .02 * (4.2 - S.w) : 0; tuft(x, y, s, k + 5, S.cuts[k] != null ? S.cuts[k] + grown : 1, on && down ? 1 : 0, S.t); if (on) { const yy = y - s * S.h * .95; c.strokeStyle = 'rgba(244,226,176,.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - s * .34, yy); c.lineTo(x + s * .34, yy); c.stroke(); c.fillStyle = 'rgba(244,226,176,.16)'; c.fillRect(x - s * .34, y - s * .42, s * .68, s * .3); } }
    for (const f of [...S.fall]) { f.vy += 380 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += dt; c.strokeStyle = '#5d7a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + Math.cos(f.a) * f.l, f.y + Math.sin(f.a) * f.l * .5); c.stroke(); if (f.y > H + f.l) S.fall.splice(S.fall.indexOf(f), 1); }
    // 灯光一圈，雨在灯光里才看得见
    const lx = W * .5, ly = H * .52, fl = 1 + Math.sin(S.t * 9) * .015; G = c.createRadialGradient(lx, ly, H * .06, lx, ly, H * .72 * S.lit * fl); G.addColorStop(0, 'rgba(255,196,110,.2)'); G.addColorStop(.45, 'rgba(60,44,30,.22)'); G.addColorStop(1, 'rgba(5,8,12,.9)'); c.fillStyle = G; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(214,222,226,.34)'; c.lineWidth = 1; c.beginPath(); for (let j = 0; j < 90; j++) { const x = (R(j) * 1.1 * W + S.t * 22) % (W * 1.1), yy = ((R(j * 7) + S.t * (.9 + R(j * 3) * .5)) % 1) * H * 1.1; c.moveTo(x, yy); c.lineTo(x - 3, yy + 16); } c.stroke();
  };
  const off = ctx.tick(tick); try { await over; } finally { off(); removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', pu); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); }
  await g.fade('black', 800); el.remove(); g.ui.hud(true); g.fade('clear', 800); return S.deep > 2 ? 'deep' : 'win';
}
