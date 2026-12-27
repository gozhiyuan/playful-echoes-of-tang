// 斗诗特效：单张 canvas 粒子（墨、金屑、酒滴、光带），空闲时停转；以及酒杯液面。
export class FX {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.p = []; this.raf = 0; this.size(); }
  size() { const r = this.c.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); this.d = d; this.c.width = r.width * d; this.c.height = r.height * d; }
  go() { if (!this.raf && !this.dead) { this.t = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); } }
  add(o) { if (this.p.length < 420) this.p.push({ a: 0, vx: 0, vy: 0, g: 0, drag: .94, ...o }); this.go(); }
  tick(t) {
    this.raf = 0; const dt = Math.min(.05, (t - this.t) / 1000), g = this.g; this.t = t; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height);
    for (const p of this.p) {
      p.a += dt; if (p.a < 0) continue; const k = p.a / p.life; if (k >= 1) continue;
      if (p.to) { const e = k * k * (3 - 2 * k), bx = p.x + (p.to[0] - p.x) * e + Math.sin(k * Math.PI) * p.bend[0], by = p.y + (p.to[1] - p.y) * e + Math.sin(k * Math.PI) * p.bend[1]; g.globalAlpha = Math.sin(k * Math.PI) * .9; g.fillStyle = p.col; g.beginPath(); g.arc(bx, by, p.r * (1 - k * .5), 0, 7); g.fill(); continue; }
      if (p.ring) { g.globalAlpha = (1 - k) * .8; g.strokeStyle = p.col; g.lineWidth = p.r * (1 - k); g.beginPath(); g.arc(p.x, p.y, p.ring * (1 - (1 - k) ** 3), 0, 7); g.stroke(); continue; }
      const f = Math.pow(p.drag, dt * 60); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = (1 - k) * (p.o ?? 1); g.fillStyle = p.col; g.beginPath();
      if (p.leaf) { g.ellipse(p.x, p.y, p.r, p.r * .35, p.a * 6 + p.r, 0, 7); } else g.arc(p.x, p.y, p.r * (p.grow ? .4 + k * p.grow : 1 - k * .6), 0, 7); g.fill();
    }
    this.p = this.p.filter(p => p.a < p.life); if (this.p.length) this.go(); else { g.clearRect(0, 0, this.c.width, this.c.height); }
  }
  ink(x, y, n = 14, s = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (40 + Math.random() * 260) * s; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (1 + Math.random() * 5) * s, life: .4 + Math.random() * .6, col: '#1b1410', drag: .86, o: .85 }); } this.add({ x, y, r: 16 * s, grow: 1.6, life: .5, col: '#1b1410', o: .3 }); }
  gold(x, y, n = 24, s = 1, cols = ['#ffe3a1', '#f0b24e', '#ff8a4a']) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (60 + Math.random() * 420) * s; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, r: 1 + Math.random() * 3, leaf: i % 3 === 0, life: .5 + Math.random() * .9, col: cols[i % cols.length], drag: .91 }); } this.add({ x, y, ring: 120 * s, r: 9 * s, life: .45, col: cols[0] }); }
  wine(x, y, n = 16) { for (let i = 0; i < n; i++) this.add({ x, y, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 260, g: 900, r: 1.5 + Math.random() * 3.5, life: .6 + Math.random() * .4, col: '#f1d9a0', drag: .98 }); }
  stream(x, y, tx, ty, n, col) { for (let i = 0; i < n; i++) this.add({ x: x + (Math.random() - .5) * 50, y: y + (Math.random() - .5) * 90, to: [tx, ty], bend: [(Math.random() - .5) * 190, (Math.random() - .5) * 90], r: 2 + Math.random() * 3, a: -i * .012, life: .5 + Math.random() * .2, col }); }
  petals(w, n = 40) { for (let i = 0; i < n; i++) this.add({ x: Math.random() * w, y: -20 - Math.random() * 200, vx: 20, vy: 40, g: 60, drag: .985, leaf: 1, r: 4 + Math.random() * 5, life: 3 + Math.random() * 2, col: ['#d98a7c', '#e8b7a0', '#f3dcb8'][i % 3], o: .9 }); }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); }
}
export class Cup {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.level = 0; this.to = 0; this.sl = 0; this.v = 0; canvas.width = 216; canvas.height = 160; this.draw(0); }
  set(level, kick = 1) { this.to = level; this.v += kick; this.run(); }
  run() { if (this.raf || this.dead) return; let last = performance.now(); const f = t => { const dt = Math.min(.04, (t - last) / 1000); last = t; this.v += (-this.sl * 90 - this.v * 1.9) * dt; this.sl += this.v * dt * 8; this.level += (this.to - this.level) * Math.min(1, dt * 5); this.draw(t / 1000); this.raf = (Math.abs(this.sl) + Math.abs(this.v) + Math.abs(this.to - this.level) > .02 && !this.dead) ? requestAnimationFrame(f) : 0; }; this.raf = requestAnimationFrame(f); }
  draw(t) {
    const g = this.g, L = Math.min(1, .12 + this.level * .82); g.clearRect(0, 0, 216, 160);
    const bowl = () => { g.beginPath(); g.moveTo(22, 40); g.bezierCurveTo(26, 104, 62, 132, 108, 132); g.bezierCurveTo(154, 132, 190, 104, 194, 40); g.closePath(); };
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(108, 149, 62, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#5c6a55'; g.fillRect(84, 130, 48, 14); bowl(); const bg = g.createLinearGradient(20, 0, 196, 0); bg.addColorStop(0, '#4f5d4b'); bg.addColorStop(.3, '#a9b99a'); bg.addColorStop(.6, '#8a9b7f'); bg.addColorStop(1, '#3e4a3c'); g.fillStyle = bg; g.fill();
    g.save(); bowl(); g.clip(); g.globalAlpha = .92; const y = 130 - L * 84, s = Math.max(-1, Math.min(1, this.sl)); const hot = this.level > .7; const w = g.createLinearGradient(0, y, 0, 132); w.addColorStop(0, hot ? '#e98a4a' : '#f0d28c'); w.addColorStop(1, hot ? '#8e3016' : '#a9722a'); g.fillStyle = w; g.beginPath(); g.moveTo(0, 160); for (let x = 0; x <= 216; x += 12) g.lineTo(x, y + s * (x - 108) * .2 + Math.sin(x * .06 + t * 9) * Math.abs(s) * 5); g.lineTo(216, 160); g.fill();
    g.globalAlpha = .55; g.strokeStyle = '#fff3cf'; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= 216; x += 12) { const Y = y + s * (x - 108) * .2 + Math.sin(x * .06 + t * 9) * Math.abs(s) * 5; x ? g.lineTo(x, Y) : g.moveTo(x, Y); } g.stroke(); g.restore();
    g.strokeStyle = '#d6dfc4'; g.lineWidth = 4; g.beginPath(); g.moveTo(20, 40); g.lineTo(196, 40); g.stroke(); g.globalAlpha = .4; g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(44, 56); g.quadraticCurveTo(50, 90, 74, 110); g.stroke(); g.globalAlpha = 1;
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); }
}
// 轻量拨弦：连锁时音高逐级上行（五声音阶）。音量随设置。
export class Pluck {
  constructor(sys, vol = .7) { this.sys = sys; this.vol = vol; }
  play(step, gain = 1, when = 0) {
    if (this.vol <= 0) return; try {
      const shared = this.sys?.ctx, A = shared || (this.ac ||= new (window.AudioContext || window.webkitAudioContext)()); if (A.state === 'suspended') A.resume();
      const sc = [0, 2, 4, 7, 9], f = 196 * 2 ** ((sc[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5)) / 12), sr = A.sampleRate, N = Math.round(sr / f), len = sr * 1.3 | 0, b = A.createBuffer(1, len, sr), d = b.getChannelData(0);
      for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1; for (let i = 1; i < N; i++) d[i] = (d[i] + d[i - 1]) * .5; for (let i = N; i < len; i++) d[i] = (d[i - N] + d[Math.max(0, i - N - 1)]) * .4975;
      const s = A.createBufferSource(), g = A.createGain(), lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; s.buffer = b; g.gain.value = .4 * gain * (shared ? 1 : this.vol); s.connect(lp).connect(g).connect((shared && this.sys.gS) || A.destination); s.start(A.currentTime + when);
    } catch {}
  }
  chord(base) { [0, 2, 3, 5, 7].forEach((n, i) => this.play(base + n, .8, i * .045)); }
  destroy() { try { this.ac?.close(); } catch {} }
}
