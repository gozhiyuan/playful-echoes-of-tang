// 放片子用的音轨：能跳、能换快慢，画面照着它的钟走。诗影（cinema.js）和影阁预览（studio/index.js）共用。
// 原速照旧用 AudioBufferSource。快放时它会变调，所以换成 <audio>（preservesPitch）：放的是同一份解好的声音，现写成 WAV，跳到哪儿都准，不受 mp3 找位置不准的影响。
// 没有声音可放（没解锁、没取到）时只当钟用。
export const RATES = [1, 1.5, 2];
/** 从 T 往后的下一个落点；没有了返回 null */
export const nextStop = (stops, T) => stops.find((s) => s > T + .45) ?? null;
/** 落点：每一句开口前一点，加上换景的地方；太近的并掉 */
export function stopsOf(starts, cuts = [], end = 1e9) { const L = starts.map((a) => Math.max(0, a - .35)), all = [...L, ...cuts.filter((c) => !L.some((a) => Math.abs(a - c) < 2.5))].filter((x) => x > .3 && x < end - .5).sort((a, b) => a - b); return all.filter((x, i) => !i || x - all[i - 1] > .8); }
const WAV = new WeakMap();
/** AudioBuffer → 16 位 WAV；同一份声音只写一次 */
export function wav(b) {
  if (WAV.has(b)) return WAV.get(b);   const C = Math.min(2, b.numberOfChannels), n = b.length, o = new DataView(new ArrayBuffer(44 + n * C * 2)), s = (p, t) => { for (let i = 0; i < 4; i++) o.setUint8(p + i, t.charCodeAt(i)); }, sr = b.sampleRate; s(0, 'RIFF'); o.setUint32(4, 36 + n * C * 2, true); s(8, 'WAVE'); s(12, 'fmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, C, true); o.setUint32(24, sr, true); o.setUint32(28, sr * C * 2, true); o.setUint16(32, C * 2, true); o.setUint16(34, 16, true); s(36, 'data'); o.setUint32(40, n * C * 2, true);
  const out = new Int16Array(o.buffer, 44); for (let c = 0; c < C; c++) { const d = b.getChannelData(c); for (let i = 0, j = c; i < n; i++, j += C) out[j] = Math.max(-1, Math.min(1, d[i])) * 32767; } const f = new Blob([o.buffer], { type: 'audio/wav' }); WAV.set(b, f); return f;
}
/** ctx、buf 可以是空的。out 接到哪儿；onmove(在哪儿, 几倍) 位置或快慢变了（重排音量曲线用） */
export function reel(ctx, buf, out, { onmove } = {}) {
  let src = null, el = null, eg = null, url = '', mode = '', rate = 1, base = 0, t0 = 0, tok = 0, live = false, over = 0; const now = () => mode === 'wall' ? performance.now() / 1000 : ctx.currentTime;
  const cut = (f = .05) => { if (src) { const [s, g] = src; src = null; g.gain.setTargetAtTime(0, ctx.currentTime, f / 3); setTimeout(() => { try { s.stop(); } catch { } g.disconnect(); }, f * 1000 + 120); } if (el && !el.paused) { eg.gain.setTargetAtTime(0, ctx.currentTime, f / 3); const e = el; setTimeout(() => { if (mode !== 'el' || !live) e.pause(); }, f * 1000 + 60); } };
  const plain = (t) => { cut(); if (!ctx || !buf) { mode = 'wall'; base = t; t0 = now(); return; } const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.connect(g); g.connect(out); if (t > .01) { g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, .012); } s.start(0, Math.min(t, buf.duration - .01)); src = [s, g]; mode = 'buf'; base = t; t0 = ctx.currentTime; };
  const make = () => { if (el) return; el = new Audio(); el.preload = 'auto'; el.playsInline = true; el.preservesPitch = el.webkitPreservesPitch = true; el.src = url = URL.createObjectURL(wav(buf)); eg = ctx.createGain(); eg.gain.value = 0; ctx.createMediaElementSource(el).connect(eg); eg.connect(out); };
  const time = () => !live ? base : mode === 'el' ? el.ended ? el.duration + (performance.now() - (over ||= performance.now())) / 1000 * rate /* 声音放完了，画面还有一点尾巴 */ : (over = 0, el.currentTime) : Math.max(base, base + (now() - t0) * (mode === 'wall' ? rate : 1));
  /* 切到后台：上下文会停，<audio> 自己不停，跟着停一停 */ const vis = () => { if (live && mode === 'el') document.hidden ? el.pause() : el.play().catch(() => 0); }; document.addEventListener('visibilitychange', vis);
  const R = {
    get rate() { return rate; }, get mode() { return mode; }, time, get duration() { return buf?.duration || 0; },
    start(t = 0, r = 1) { live = true; rate = 1; plain(t); onmove?.(t, 1); return r === 1 ? Promise.resolve(true) : R.setRate(r); },
    async seek(t) { if (!live) { base = t; return; } if (mode === 'el') { el.currentTime = t; base = t; } else plain(t); onmove?.(t, rate); },
    /** 换快慢。浏览器不让放就退回原速，返回 false */
    async setRate(r) {
      if (!live) return false; const my = ++tok; if (r === rate) { if (mode === 'buf') el?.pause(); return true; } if (!ctx || !buf) { base = time(); t0 = now(); rate = r; return true; }
      if (r === 1) { const t = time(); rate = 1; plain(t); onmove?.(t, 1); return true; }
      try {
        make(); el.playbackRate = el.defaultPlaybackRate = r; if (mode === 'el') { rate = r; onmove?.(time(), r); return true; }
        el.currentTime = time(); eg.gain.cancelScheduledValues(0); eg.gain.value = 0; await el.play(); if (!live) { el?.pause(); return false; } if (my !== tok) return false;
        const t = time(); if (Math.abs(el.currentTime - t) > .12) el.currentTime = t; mode = 'el'; rate = r; const s = src; src = null; if (s) { s[1].gain.setTargetAtTime(0, ctx.currentTime, .02); setTimeout(() => { try { s[0].stop(); } catch { } s[1].disconnect(); }, 160); } eg.gain.setTargetAtTime(1, ctx.currentTime, .02); onmove?.(el.currentTime, r); return true;
      } catch (e) { if (!live || my !== tok) return false; console.warn('换不了速', e?.message || e); return false; }
    },
    stop(f = 0) { if (live) base = time(); live = false; tok++; document.removeEventListener('visibilitychange', vis); cut(Math.max(.03, f)); const e = el, u = url; el = null; setTimeout(() => { e?.pause(); if (e) { e.removeAttribute('src'); e.load(); } eg?.disconnect(); if (u) setTimeout(() => URL.revokeObjectURL(u), 1000); }, f * 1000 + 300); },
  }; return R;
}
