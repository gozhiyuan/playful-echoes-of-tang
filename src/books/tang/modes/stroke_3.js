// 末一笔：前头几笔自己写好，剩最后一笔归你。按住，笔往前走；走到头还得再按一会儿。松早了，字就跑。
// 用法：故事里 @mode stroke；章的 js 里 lines: { stroke: { 节点名: { ch:'{word}', … } } }，按当前节点取。同一个节点里要写两回，先 @set _stroke 名字，再 @mode stroke。
//   ch    写哪个字（{word} 是教小满的字，{leave_word} 这样写取同名的 flag；下面 LAST 里没有的字，整个字当一笔）
//   skin  paper 纸（默认）| stone 石头 | wood 竹木
//   hint  底下那行小字；不写用默认；'' 不提示（一直不动，十二秒后还是会说）
//   miss  松早了说的话，一句或几句    ok 写成了说的话（也可以没有）
// 返回 'held' 一次写成 | 'ran' 跑过。一共跑四回就算写成，字歪着。手机按住屏幕，电脑按住空格或鼠标。
import { reduced } from '../../../ui/dom.js';
const clamp = (x) => Math.max(0, Math.min(1, x)), ease = (k) => k * k * (3 - 2 * k), wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 末笔的走势，字框十格；w 笔宽的一半；keep 是跟末笔交叉、不能一起擦掉的那一笔
const LAST = {
  人: { p: [[3.8, 4.5], [5.4, 5.7], [7.4, 7.2], [9.5, 7.5]], w: 1 }, 月: { p: [[4.4, 5.5], [6.5, 5.1]], w: .75 }, 家: { p: [[5.4, 5.2], [6.3, 6.6], [7.6, 7.5], [8.7, 7.3]], w: .85 },
  灯: { p: [[7, 2.6], [7.1, 6], [6.9, 8], [6.3, 8.9], [4.4, 7.7]], w: .8 }, 太: { p: [[3.1, 7.3], [4.4, 8.3]], w: .8 }, 等: { p: [[2.8, 7.3], [4.2, 7.9]], w: .75 },
  归: { p: [[5.2, 7.5], [8, 7]], w: .75 }, 轻: { p: [[3.5, 8.3], [9.5, 8]], w: .75, keep: [[[6.1, 5], [6.1, 7.5]], .55] }, 衡: { p: [[8, 4.8], [8, 7], [7.7, 8.6], [7.1, 9.1], [4.8, 7.3]], w: .75 },
  满: { p: [[7, 6.2], [7.6, 6.9]], w: .55 }, 淳: { p: [[3.4, 6.9], [9.1, 6.2]], w: .7, keep: [[[6.5, 5], [6.6, 9]], .5] }, 早: { p: [[5, 4], [4.8, 9.5]], w: .8, keep: [[[1, 6], [9, 5.3]], .55] }, 集: { p: [[5.2, 6.8], [6.4, 7.8], [8.6, 8.6]], w: .7 }, 字: { p: [[1.5, 6], [8.6, 5.6]], w: .75, keep: [[[5.2, 4.6], [5.2, 9]], .55] }, 见: { p: [[4.7, 4.9], [4.6, 7.8], [5.5, 9], [8, 8.9], [8.4, 6.6]], w: .85 },
};
const SKIN = { paper: { ink: '#1d1915', bg: '#efe5cd', edge: .55, snd: 'brush' }, stone: { ink: '#ece2cb', bg: '#4b4740', edge: .5, snd: 'hit_wood' }, wood: { ink: '#1d1915', bg: '#c9a973', edge: .5, snd: 'brush' } };
export default async function stroke(ctx) {
  const g = ctx.game; if (g.fast) return 'held';
  const L = g.chapter?.lines?.stroke || {}, F = g.state.flags, o = L[F._stroke] || L[g.node] || {}, ch = [...g.interp((o.ch || '满').replace(/\{(\w+)\}/g, (m, k) => F[k] || m))][0], sk = SKIN[o.skin] || SKIN.paper, touch = g.ui.input.touch || matchMedia('(pointer:coarse)').matches, calm = reduced(), D = LAST[ch], key = g.interp(o.hint ?? (touch ? '按住，写完最后一笔' : '按住空格，写完最后一笔')), miss = [].concat(o.miss ?? '松早了，字跑了。再来。');
  delete F._stroke; await document.fonts.load('200px "EOT Brush"', ch).catch(() => {});
  const el = document.createElement('div'); el.className = 'v2mode stroke'; el.tabIndex = -1; el.setAttribute('aria-label', `写“${ch}”的最后一笔`); el.style.cssText = 'display:grid;place-items:center;opacity:0;transition:opacity .5s;background:radial-gradient(circle at 50% 46%,rgba(20,16,12,.12),rgba(20,16,12,.5))';
  el.innerHTML = '<canvas style="grid-area:1/1;touch-action:none"></canvas><p role="status" style="position:absolute;left:6%;right:6%;bottom:max(9%,34px);margin:0;text-align:center;font:400 clamp(16px,2.5vmin,23px)/1.5 var(--kai);letter-spacing:.12em;color:#f5ecd7;text-shadow:0 1px 3px rgba(10,8,6,.95),0 0 12px rgba(10,8,6,.8);transition:opacity .4s;opacity:0"></p>';
  const cv = el.querySelector('canvas'), tip = el.querySelector('p'), say = (t) => { if (t) tip.textContent = t; tip.style.opacity = t ? 1 : 0; }; g.ui.el.append(el); g.ui.hud(false);
  const css = Math.round(Math.min(innerWidth * .86, innerHeight * .66, 520)), R = Math.min(2, devicePixelRatio || 1), W = Math.round(css * R), S = W * .72, X = (W - S) / 2, Y = W * .13; cv.width = cv.height = W; cv.style.width = cv.style.height = css + 'px';
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = W; return [c, c.getContext('2d')]; }, pt = ([x, y]) => [X + x * S / 10, Y + y * S / 10], x = cv.getContext('2d');
  const path = (c, P, w) => { c.lineWidth = w * 2 * S / 10; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...pt(q))); c.stroke(); };
  const glyph = () => { const [c, k] = mk(); k.fillStyle = sk.ink; k.font = `${S}px "EOT Brush","EOT Kai",serif`; k.textAlign = 'center'; k.fillText(ch, X + S / 2, Y + S * .86); return [c, k]; };
  // 底下这块料：四边毛毛的
  const [bg, b] = mk(); { const n = 26; b.fillStyle = sk.bg; b.beginPath(); for (let i = 0; i < n * 4; i++) { const s = i / n | 0, t = (i % n) / n, j = W * (.018 + .014 * Math.sin(i * 7.7) * Math.cos(i * 2.3)), q = [[t * W, j], [W - j, t * W], [W - t * W, W - j], [j, W - t * W]][s]; b[i ? 'lineTo' : 'moveTo'](Math.max(j, Math.min(W - j, q[0])), Math.max(j, Math.min(W - j, q[1]))); } b.closePath(); b.fill(); b.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { const r = (k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); }; b.fillStyle = r(1) > .5 ? 'rgba(255,250,235,.09)' : 'rgba(60,40,20,.055)'; o.skin === 'stone' ? b.fillRect(r(2) * W, r(3) * W, r(4) * W * .05, W * .006) : b.fillRect(r(2) * W, r(3) * W, W * (.03 + r(4) * .12), W * .003); } const q = b.createRadialGradient(W / 2, W / 2, W * .3, W / 2, W / 2, W * .72); q.addColorStop(0, 'rgba(60,40,20,0)'); q.addColorStop(1, `rgba(60,40,20,${sk.edge})`); b.fillStyle = q; b.fillRect(0, 0, W, W); }
  const [full] = glyph(), [head, hk] = glyph(), P = D?.p || [[1, 1], [9, 9]], w0 = D?.w || 9;
  if (D) { hk.globalCompositeOperation = 'destination-out'; path(hk, P, D.w); if (D.keep) { const [m, k] = mk(); path(k, ...D.keep); k.globalCompositeOperation = 'source-in'; k.drawImage(full, 0, 0); hk.globalCompositeOperation = 'source-over'; hk.drawImage(m, 0, 0); } } else hk.clearRect(0, 0, W, W);
  const [tail, tk] = mk(); path(tk, P, w0); tk.globalCompositeOperation = 'source-in'; tk.drawImage(full, 0, 0);
  const len = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), sum = len.reduce((a, c) => a + c, 0), at = (u) => { let d = u * sum; for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const k = clamp(d / len[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } d -= len[i]; } };
  const [work, wk] = mk(), DUR = Math.max(.75, Math.min(1.5, sum * .16)), S0 = { t: 0, u: 0, q: 0, ran: 0, off: 0, to: 0, lean: 0, idle: 0, hop: 0, ph: 'in', n: 0 }; let down = false, done; const over = new Promise((r) => done = r);
  const kd = (e) => { if (!['Space', 'KeyE', 'Enter'].includes(e.code)) return; e.preventDefault(); if (!e.repeat) down = true; }, ku = (e) => { if (['Space', 'KeyE', 'Enter'].includes(e.code)) down = false; }, pd = (e) => { e.preventDefault(); down = true; }, up = () => { down = false; }, cm = (e) => e.preventDefault();
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', up); el.addEventListener('pointerdown', pd); el.addEventListener('contextmenu', cm); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const draw = () => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W); x.drawImage(bg, 0, 0); const k = ease(clamp(S0.t / 1.1)), sh = calm ? 0 : S0.q * (S0.ph === 'go' ? 1 : 0) * W * .0025;
    x.save(); x.translate(W / 2 + S0.off * W + (sh ? Math.sin(S0.t * 71) * sh : 0), W * .8 - Math.abs(Math.sin(S0.hop * 9)) * W * .02); x.rotate(S0.lean); x.translate(-W / 2, -W * .8);
    if (k > 0) { x.save(); x.beginPath(); x.rect(0, 0, W, Y + (S * 1.05) * k); x.clip(); x.drawImage(head, 0, 0); x.restore(); }
    if (S0.u > 0) { wk.globalCompositeOperation = 'source-over'; wk.clearRect(0, 0, W, W); wk.strokeStyle = '#000'; const n = Math.max(2, Math.ceil(S0.u * 30)); path(wk, Array.from({ length: n + 1 }, (_, i) => at(S0.u * i / n)), w0); wk.globalCompositeOperation = 'source-in'; wk.drawImage(tail, 0, 0); x.drawImage(work, 0, 0); if (S0.q > 0) { const e = pt(at(1)), r = S * (.03 + .035 * ease(S0.q)); x.fillStyle = sk.ink; x.globalAlpha = .9; x.beginPath(); x.ellipse(e[0] - r * .4, e[1], r * 1.15, r * .85, -.3, 0, 7); x.fill(); x.globalAlpha = 1; } }
    // 笔
    if (S0.ph === 'go' && k >= 1) { const [a, c] = pt(at(S0.u)), lift = down ? 0 : W * (.03 + (calm ? 0 : .008 * Math.sin(S0.t * 3))), m = W * .3; x.translate(a, c - lift); x.rotate(.42); if (o.skin === 'stone') { x.fillStyle = '#8d8f90'; x.beginPath(); x.moveTo(-W * .016, 0); x.lineTo(-W * .022, -W * .07); x.lineTo(-W * .02, -m * .8); x.lineTo(W * .02, -m * .8); x.lineTo(W * .022, -W * .07); x.lineTo(W * .016, 0); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(-W * .012, -m * .78, W * .008, m * .6); } else { x.fillStyle = '#17130f'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-W * .03, -W * .05, -W * .015, -W * .095); x.lineTo(W * .015, -W * .095); x.quadraticCurveTo(W * .03, -W * .05, 0, 0); x.fill(); x.fillStyle = '#8a5a33'; x.fillRect(-W * .012, -m * 1.5, W * .024, m * 1.5 - W * .09); x.fillStyle = 'rgba(255,240,210,.25)'; x.fillRect(-W * .006, -m * 1.5, W * .005, m * 1.5 - W * .09); } }
    x.restore();
  };
  const tick = (dt) => {
    dt = Math.min(dt, .05); S0.t += dt; S0.off += (S0.to - S0.off) * Math.min(1, dt * 5); if (Math.abs(S0.to - S0.off) > .004) S0.hop += dt;
    if (S0.ph === 'in') { if (S0.t > 1.15) { S0.ph = 'go'; down = false; say(key); } }
    else if (S0.ph === 'go') {
      if (g.auto && S0.t > 1.8) down = true;
      if (down) { S0.idle = 0; if (!S0.held) { S0.held = 1; S0.k = -1; say(''); ctx.audio.sfx(sk.snd, .7); } S0.to *= Math.exp(-dt * 6); S0.lean += (0 - S0.lean) * Math.min(1, dt * 6); if (S0.u < 1) { S0.u = Math.min(1, S0.u + dt / DUR); if (o.skin === 'stone') { const n = Math.floor(S0.u * 4); if (n !== S0.k) { S0.k = n; ctx.audio.sfx('hit_wood', .5, .9 + n * .05); } } } else if ((S0.q += dt / .6) >= 1) { S0.q = 1; S0.ph = 'end'; done(S0.ran ? 'ran' : 'held'); } }
      else if (S0.held) { S0.held = 0; S0.ran++; S0.n = S0.ran - 1; S0.u = 0; S0.q = 0; const s = S0.ran % 2 ? 1 : -1; S0.to = s * .1; S0.lean = calm ? 0 : s * .16; ctx.audio.sfx('swish', .5); say(miss[S0.n % miss.length]); if (S0.ran >= 4) { S0.u = 1; S0.q = .4; S0.ph = 'end'; done('ran'); } }
      else if ((S0.idle += dt) > 12) { S0.idle = -30; say(key || (touch ? '按住' : '按住空格')); }
    }
    draw();
  };
  const off = ctx.tick(tick); draw(); requestAnimationFrame(() => { el.style.opacity = 1; el.focus({ preventScroll: true }); }); let r;
  try { r = await over; if (o.ok) say(g.interp(o.ok)); await wait(o.ok ? 1700 : 1000); } finally { off(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', up); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }
  el.style.opacity = 0; await wait(480); el.remove(); g.ui.hud(true); return r;
}
