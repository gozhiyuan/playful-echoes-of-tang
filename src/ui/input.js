// 统一输入。契约：
//   move {x,y}  x 右为正，y 前为正（|v|≤1）   look {dx,dy} 像素（已乘灵敏度），引擎读后清零
//   pinch 累计缩放，正=拉近，引擎读后清零      buttons:Set 'run' 'gaze' 'interact'
//   on('interact'|'gaze'|'book'|'esc', cb)    gaze 回调参数为 true/false
//   block(key)/unblock(key)  有任一 block 时 move/look/buttons 皆归零（对话、菜单由 UI 自动处理；斗诗等可自行调用）
const typing = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== 'range' && t.type !== 'button');
const rolls = t => { for (; t?.matches && t !== document.body; t = t.parentElement) { if (t.matches('.eot-scroll,input,#duel')) return true; const s = getComputedStyle(t), on = v => v === 'auto' || v === 'scroll'; if ((on(s.overflowY) && t.scrollHeight > t.clientHeight + 1) || (on(s.overflowX) && t.scrollWidth > t.clientWidth + 1)) return true; } return false; };
export class Input {
  constructor(ui, pad) {
    this.ui = ui; this.pad = pad; this._mv = { x: 0, y: 0 }; this._stick = { x: 0, y: 0 }; this._zero = { x: 0, y: 0 }; this.look = { dx: 0, dy: 0 }; this.pinch = 0; this.buttons = new Set(); this.blocks = new Set(); this.keys = new Set(); this.cbs = {}; this.sens = 1; this.touch = matchMedia('(pointer:coarse)').matches; this.ptr = new Map(); this.gazeOn = false;
    addEventListener('keydown', e => this.down(e)); addEventListener('keyup', e => this.up(e)); addEventListener('blur', () => this.reset()); document.addEventListener('visibilitychange', () => document.hidden && this.reset());
    pad.addEventListener('pointerdown', e => this.pd(e)); addEventListener('pointermove', e => this.pm(e)); addEventListener('pointerup', e => this.pu(e)); addEventListener('pointercancel', e => this.pu(e)); pad.addEventListener('contextmenu', e => e.preventDefault());
    pad.addEventListener('wheel', e => { e.preventDefault(); if (!this.blocked) this.pinch -= Math.sign(e.deltaY) * Math.min(1, Math.abs(e.deltaY) / 100) * .5; }, { passive: false });
    // iOS：禁双击缩放、捏合缩放、回弹
    for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
    // 整页不许被手指拖动，真能滚的地方除外：看它滚不滚得动，不靠各处记得标 .eot-scroll（手卷就漏标过，在手机上从来拖不动）
    let roll = null; document.addEventListener('touchstart', () => { roll = null; }, { passive: true }); document.addEventListener('touchmove', e => { if (!(roll ??= rolls(e.target))) e.cancelable && e.preventDefault(); }, { passive: false });
    addEventListener('pointerdown', e => { const t = e.pointerType !== 'mouse'; if (t !== this.touch) { this.touch = t; ui.el.classList.toggle('touch', t); } }, true);
  }
  get blocked() { return this.blocks.size > 0; }
  get move() { if (this.blocked) { this._zero.x = this._zero.y = 0; return this._zero; } const k = this.keys, m = this._mv; m.x = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0) + this._stick.x; m.y = (k.has('u') ? 1 : 0) - (k.has('d') ? 1 : 0) + this._stick.y; const l = Math.hypot(m.x, m.y); if (l > 1) { m.x /= l; m.y /= l; } return m; }
  on(n, cb) { (this.cbs[n] ||= new Set()).add(cb); return () => this.cbs[n].delete(cb); }
  has(n) { return !!this.cbs[n]?.size; }
  emit(n, v) { this.cbs[n]?.forEach(f => f(v)); }
  block(k) { this.blocks.add(k); this.clear(); } unblock(k) { this.blocks.delete(k); }
  clear() { this.look.dx = this.look.dy = 0; this.pinch = 0; this.buttons.delete('run'); this.buttons.delete('interact'); this._stick.x = this._stick.y = 0; this.ui.stick?.(null); for (const [id, p] of this.ptr) if (p.kind === 'stick') this.ptr.delete(id); if (this.gazeOn) this.setGaze(false); }
  reset() { this.keys.clear(); this.ptr.clear(); this.clear(); }
  setGaze(on) { on = !!on; if (on === this.gazeOn || (on && this.blocked)) return; this.gazeOn = on; on ? this.buttons.add('gaze') : this.buttons.delete('gaze'); this.ui.el.classList.toggle('gazing', on); this.emit('gaze', on); }
  static MAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  down(e) {
    if (typing(e.target)) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.metaKey || e.altKey) return; const m = Input.MAP[e.code]; if (m) this.keys.add(m);
    if (this.ui.modalKey(e)) { e.preventDefault(); return; }
    if (e.ctrlKey) return; if (e.key === 'Shift') this.buttons.add('run'); if (this.blocked) { if (e.key === 'Escape' && !e.repeat) this.emit('esc'); return; }
    if (m && e.code.startsWith('Arrow')) e.preventDefault(); if (e.repeat) { if (e.code === 'Space' || e.code === 'Tab') e.preventDefault(); return; }
    switch (e.code) { case 'KeyE': case 'Space': case 'Enter': if (e.code !== 'KeyE' && document.activeElement?.tagName === 'BUTTON' && document.activeElement.matches(':focus-visible')) return; e.preventDefault(); this.buttons.add('interact'); this.emit('interact'); break; case 'KeyQ': this.setGaze(!this.gazeOn); break; case 'KeyU': { const L = ['full', 'less', 'none'], n = (L.indexOf(this.ui.settings.hud || 'full') + 1) % 3; this.ui.setSetting('hud', L[n]); this.ui.toast(['界面：全', '界面：简', '界面：隐。再按 U 回来'][n]); break; } case 'KeyM': e.preventDefault(); this.ui.requestMap?.(); break; case 'Tab': case 'KeyB': e.preventDefault(); this.ui.requestBook(); break; case 'Escape': if (this.gazeOn) this.setGaze(false); else this.emit('esc'); }
  }
  up(e) { const m = Input.MAP[e.code]; if (m) this.keys.delete(m); if (e.key === 'Shift') this.buttons.delete('run'); if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') this.buttons.delete('interact'); this.ui.modalKeyUp?.(e); }
  pd(e) {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (this.blocked) return; const mouse = e.pointerType === 'mouse';
    if (mouse && e.button === 2) { this.setGaze(true); this.ptr.set(e.pointerId, { kind: 'look', x: e.clientX, y: e.clientY, rmb: 1 }); return; }
    const stick = !mouse && e.clientX < innerWidth * .5 && ![...this.ptr.values()].some(p => p.kind === 'stick'); this.ptr.set(e.pointerId, { kind: stick ? 'stick' : 'look', x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY }); if (stick) this.ui.stick?.(e.clientX, e.clientY, 0, 0);
  }
  pm(e) {
    const p = this.ptr.get(e.pointerId); if (!p) return; if (this.blocked) return; const x = e.clientX, y = e.clientY;
    if (p.kind === 'stick') { const R = 54; let dx = x - p.ox, dy = y - p.oy, l = Math.hypot(dx, dy); if (l > R * 1.5) { p.ox = x - dx / l * R * 1.5; p.oy = y - dy / l * R * 1.5; dx = x - p.ox; dy = y - p.oy; l = R * 1.5; } const Z = p.live ? 5 : 10; /* 手指刚按下会抖：起步的死区大些，走起来以后小些 */ if (l > Z) p.live = 1; const k = l < Z ? 0 : Math.min(1, (l - Z) / (R * .86 - Z)) ** 1.25; this._stick.x = l ? dx / l * k : 0; this._stick.y = l ? -dy / l * k : 0; p.run = l > R * (p.run ? 1.08 : 1.28); /* 跑和走的分界留一段余地，不来回跳 */ p.run ? this.buttons.add('run') : this.buttons.delete('run'); const c = Math.min(l, R) / (l || 1); this.ui.stick?.(p.ox, p.oy, dx * c, dy * c, p.run); return; }
    const L = [...this.ptr.values()].filter(q => q.kind === 'look'); if (L.length === 2) { const o = L[0] === p ? L[1] : L[0], a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(x - o.x, y - o.y); this.pinch += (b - a) / 80; } else { const s = this.sens * (e.pointerType === 'mouse' ? 1 : 1.35); this.look.dx += (x - p.x) * s; this.look.dy += (y - p.y) * s; } p.x = x; p.y = y;
  }
  pu(e) { const p = this.ptr.get(e.pointerId); if (!p) return; this.ptr.delete(e.pointerId); if (p.kind === 'stick') { this._stick.x = this._stick.y = 0; this.buttons.delete('run'); this.ui.stick?.(null); } if (p.rmb) this.setGaze(false); }
}
