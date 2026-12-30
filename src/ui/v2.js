// V2 界面层：长卷章节里的揭、时辰、“他记得”、年代题签、大像。挂在 UI 上，不动 V1 的章节。
import './ui3.css';
import { h, btn, enter, leave, sleep, CN, seal } from './dom.js'; import { firstMoves } from './tips.js'; import { setPic } from '../engine/asset.js';

export function install(UI) {
  const P = UI.prototype;
  P.firstMoves = function (dt, pl) { firstMoves(this, dt, pl); };
  /** 这会儿用不用新脸面（大像、宣纸对话框）：V2 的地方都用；早先写的几篇外传场景还是旧的，标了 look:'v2' 也用 */
  P.fresh = function () { const g = this.game; return !!g?.world?.v2 || g?.chapter?.look === 'v2'; };
  P.v2 = function (on) { this.el.classList.toggle('v2', !!on); if (!on) { this.peelEl?.classList.remove('in'); this.hourEl?.classList.remove('in'); this.eraEl?.classList.remove('in'); } };
  // ---------- 揭：按住撕开一角，按到底就过去；松手就落回 ----------
  P.peelBtn = function (on, names) {
    if (!this.peelEl) {
      const e = this.peelEl = btn('peel', [h('i.pc'), h('b', { text: '揭' }), h('kbd', { text: 'F' })], null, { 'aria-label': '按住：揭开这一层' }); this.hudEl.append(e); const g = () => this.game; let t0 = 0, raf = 0;
      const ok = () => { const G = g(); return G?.playing && G.world?.v2 && !G.runner.busy && !G.modeOn && !G.gazing && !G.locks && !G.paused && e.classList.contains('in') && !this.modals.length; };
      const stop = () => { if (!t0) return; t0 = 0; cancelAnimationFrame(raf); e.style.setProperty('--k', 0); e.classList.remove('hold'); g()?.world?.peelTo?.(0); this._pl2?.(); this._pl2 = null; };
      const step = () => { if (!t0) return; const G = g(), k = Math.min(1, (performance.now() - t0) / 900); e.style.setProperty('--k', k); if (!ok() && !this._held) return stop(); G.world.peekTo(.05 + k * .26); if (k >= 1) { t0 = 0; e.classList.remove('hold'); e.style.setProperty('--k', 0); this._pl2 = null; G.world.peel.want = null; commit(G); return; } raf = requestAnimationFrame(step); };
      const commit = async (G) => { const w = G.world, to = w.other(), back = to === w.eras[0]; G.locks++; e.classList.add('busy'); G.audio.sfx(back ? 'peel_back' : 'peel'); await w.lift(to, 1100); await G.sync(); G.locks--; e.classList.remove('busy'); const n = G.chapter.onEra?.find?.((x) => (x.era == null || x.era === to) && G.has(x.if)); if (n) G.start(n.node); else G.save(); };
      const start = () => { if (t0 || !ok()) return; t0 = performance.now(); e.classList.add('hold'); g().audio.sfx('peel_tick', .5); step(); };
      e.addEventListener('pointerdown', (v) => { v.preventDefault(); v.stopPropagation(); e.setPointerCapture?.(v.pointerId); start(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, stop); e.addEventListener('contextmenu', (v) => v.preventDefault());
      addEventListener('keydown', (v) => { if (v.code === 'KeyF' && !v.repeat && !v.metaKey && !v.ctrlKey) start(); }); addEventListener('keyup', (v) => { if (v.code === 'KeyF') stop(); }); addEventListener('blur', stop);
    }
    this.peelEl.classList.toggle('in', !!on);
  };
  P.eraTag = function (name, era) { const w = this.game?.world, back = era !== w?.eras?.[0]; this.el.classList.toggle('under', back); if (this.peelEl) this.peelEl.querySelector('b').textContent = back ? '落' : '揭'; this.eraEl?.remove(); const e = this.eraEl = h('div.eratag', { role: 'status' }, [...name].map((c, i) => h('b', { text: c, style: { '--i': i } }))); this.hudEl.append(e); enter(e); };
  // ---------- 时辰：一炷香一格 ----------
  P.hours = function (n, max = 6) { if (!this.hourEl) { this.hourEl = h('div.hours', { role: 'status' }, h('span'), h('em')); this.hudEl.append(this.hourEl); } const e = this.hourEl; e.classList.toggle('in', n > 0 || max > 0); e.classList.toggle('low', n <= 1); e.setAttribute('aria-label', `还剩${CN(n)}个时辰`); e.firstChild.replaceChildren(...Array.from({ length: max || 0 }, (_, i) => h('i' + (i < n ? '' : '.x')))); e.lastChild.textContent = n > 0 ? `天黑前还有${CN(n)}个时辰` : '天要黑了'; };
  P.juanwei = async function (g, ch, s) { this.endTalk(); this.hud(false); this.interact(null); return (await import('./juan.js')).juanwei(this, g, ch, s); };
  // ---------- 他会记得 ----------
  P.memo = function (who, m) { const e = h('div.memo', { role: 'status' }, h('i'), h('span', { text: `${who}会记得` }), m.short && h('em', { text: m.short })); this.unlockEl.append(e); enter(e); setTimeout(() => leave(e, 900), 3600); return true; };
  // ---------- 大像：长卷章节用插画，没有就退回 V1 的 ----------
  const url = P.portraitPath; P.portraitPath = function (id, expr) { return this.fresh() ? `art/face/${id}_${expr || 'normal'}.webp` : url.call(this, id, expr); };
  const pt = P.portrait; P.portrait = function (id, expr) { const s = this.fresh(); if (s !== this._ps) { this._ps = s; this.pf.clear(); } const r = pt.call(this, id, expr); if (!s || !id || !this.game.state?._x) return r; /* 外传的人还没有新像，先用旧的 */ const old = (x) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im.src); im.onerror = () => x === 'normal' ? ok(null) : old('normal').then(ok); setPic(im, url.call(this, id, x)); }); return r.then((u) => u || old(expr || 'normal')); };
}
