// 《梦回大唐》UI 总入口。契约见 docs/UI.md。
import { dot } from '../engine/ink.js';
import { startPad } from '../platform/index.js'; import { RATES } from '../engine/reel.js';
import { install as installV2 } from './v2.js';
import './ui.css';
import { h, btn, seal, sleep, enter, leave, CN, reduced, trapFocus } from './dom.js';
import { installTextures, Bleed, GazeFrame } from './ink.js';
import { Input } from './input.js';
import { cardURL, MOODS, CATS, CHAPTER_ART } from './cardart.js';
import { Book } from './book.js';
import './ui2.css';
import * as Q from './quest.js';
import { tip, seenTip, readLine, isRead, flushRead } from './tips.js';
import { setPic } from '../engine/asset.js'; import { register } from '../engine/fonts.js'; import { waitInk } from './loading.js';
import { titleScreen, nameEntry, chapterCard, endingPage } from './screens.js';

export const DEFAULT_SETTINGS = { music: .7, sfx: .8, voice: 1, textSpeed: 1, quality: 'auto', camera: 1, shake: true, talkSize: 1, auto: false, fps: false };
export { seal, cardURL };
const CPS = [22, 38, 70, 1e9];
const STAMP = { 史: { c: '#a8321f', t: '史有其事' }, 演: { c: '#2f5f80', t: '本作演绎' }, 疑: { c: '#a06a12', t: '史有争议' } };
const UNLOCK = { image: ['象', '得意象'], codex: ['史', '典故·史料'], side: ['闲', '闲笔 · 新的一桩'], sidedone: ['成', '闲笔 · 了却'], poem: ['诗', '诗入行卷'], bond: ['知', '知己'], heart: ['心', '心性'], item: ['物', '入行囊'], ending: ['终', '结局'], cine: ['影', '诗影入藏'], cat: ['猫', '墨团'] };

export class UI {
  constructor(root, bus = {}, book = {}) {
    this.root = root; this.bus = bus; this.book_ = book; this.history = []; this._lines = 0; this.modals = []; this.pf = new Map();
    root.classList.add('eot-ui'); this.el = root; installTextures(document.documentElement);
    const L = c => { const e = h('div.' + c); root.append(e); return e; };
    this.pad = L('eot-pad'); this.gazeEl = L('eot-gaze'); this.hudEl = L('eot-hud'); this.boxEl = L('eot-letterbox'); this.fadeEl = L('eot-fade'); this.talkEl = L('eot-talk'); this.chooseEl = L('eot-choose'); this.unlockEl = L('eot-unlock'); this.toastEl = L('eot-toasts'); this.layer = L('eot-layer'); this.cineEl = L('eot-cine'); this.topEl = L('eot-top'); this.live = L('eot-live'); this.live.setAttribute('aria-live', 'polite');
    this.bleed = new Bleed(this.fadeEl); this.buildHud(); this.buildTalk(); this.buildGaze(); this.boxEl.append(h('i'), h('i'));
    this.input = new Input(this, this.pad); startPad(this.input); root.classList.toggle('touch', this.input.touch); this.applySettings();
    this.unlockQ = []; bus.on?.('state', () => this.syncHud()); bus.addEventListener?.('state', () => this.syncHud());
    register();
  }
  get game() { return this.bus.game; }
  get state() { return this.game?.state || this.game || {}; }
  get actions() { return this.game?.actions || {}; }
  get settings() { return { ...DEFAULT_SETTINGS, ...(this._settings || {}), ...(this.game?.settings || this.state.settings || {}) }; }
  setSetting(k, v) { this._settings = { ...this.settings, [k]: v }; if (this.actions.setSetting) this.actions.setSetting(k, v); else if (this.state.settings) this.state.settings[k] = v; this.applySettings({ ...this.settings, [k]: v }); }
  applySettings(s = this.settings) { this.cps = CPS[s.textSpeed] ?? 38; this.el.style.setProperty('--ts', [1, 1.1, 1.24, 1.42][s.talkSize] ?? 1.1); this.auto = !!s.auto; this.el.dataset.hud = s.hud || 'full'; this.autoBtn?.classList.toggle('on', this.auto); }

  // ---------------------------------------------------------------- 模态与按键
  open(key, onKey) { if (key !== 'talk') tip(this, null); const m = { key, onKey }; this.modals.push(m); this.input.block(key); this.el.classList.add('modal-' + key); return () => { const i = this.modals.indexOf(m); if (i >= 0) this.modals.splice(i, 1); if (!this.modals.some(x => x.key === key)) { this.input.unblock(key); this.el.classList.remove('modal-' + key); } }; }
  modalKey(e) { if (e.key === 'Control') { if (!e.repeat) seenTip('read'); this.fast = true; this.advance?.(); return false; } const m = this.modals[this.modals.length - 1]; return m ? !!m.onKey?.(e) : false; }
  modalKeyUp(e) { if (e.key === 'Control') this.fast = false; }
  /** 等一样东西：快的话什么也不出现；慢了才浮出一笔墨 */
  loading(p, o) { return waitInk(this, p, o); }
  requestBook() { if (this.modals.length) return; if (this.input.has('book')) this.input.emit('book'); else this.book(); }

  requestMap() { if (this.modals.length || this.game && (!this.game.playing || this.game.runner.busy || this.game.modeOn || this.game.gazing)) return; this.map(); }
  map(o) { return this._map || (this._map = import('./map.js').then((m) => m.openMap(this, o)).finally(() => this._map = null)); }
  // ---------------------------------------------------------------- 平视信息
  buildHud() {
    const H = this.hudEl; this.goalEl = h('div.goal', null, h('i.tick'), h('div', null, h('span.gt'), h('span.gl', null, h('i.ga', { text: '↑', 'aria-hidden': 'true' }), h('em.gd'))));
    this.battEl = h('div.batt', { title: '手机电量' }, h('i', null, h('b')), h('span'));
    this.bookBtn = btn('hbtn.hb-book', [h('i.ico-scroll'), h('span', { text: '行卷' }), h('kbd', { text: 'B' }), this.dotEl = h('i.udot')], () => this.requestBook(), { 'aria-label': '打开行卷' });
    this.mapBtn = btn('hbtn.hb-map', [h('i.ico-map'), h('span', { text: '舆图' }), h('kbd', { text: 'M' }), h('i.inkdot')], () => this.requestMap(), { 'aria-label': '打开舆图' }); this.backBtn = btn('hbtn.hb-back', [h('i.ico-back'), h('span', { text: '归卷' })], () => { if (!this.modals.length) this.game?.leaveExplore?.(); }, { 'aria-label': '归卷，回到主线' });
    this.gazeBtn = btn('hbtn.hb-gaze', [h('i.ico-eye'), h('span', { text: '入神' }), h('kbd', { text: 'Q' })], () => this.input.setGaze(!this.input.gazeOn), { 'aria-label': '入神' });
    this.actBtn = btn('act', [h('i.ring'), h('span')], () => this.input.emit('interact'), { 'aria-label': '交互' }); this.actBtn.addEventListener('pointerdown', () => this.input.buttons.add('interact')); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) this.actBtn.addEventListener(n, () => this.input.buttons.delete('interact'));
    this.promptEl = h('div.prompt', null, h('kbd', { text: 'E' }), h('span')); this.stickEl = h('div.stick', null, h('i'), h('b'));
    H.append(this.goalEl, h('div.hud-r', null, this.battEl, h('span.roam', { text: '漫游' }), this.backBtn, this.bookBtn, this.mapBtn, this.gazeBtn), this.promptEl, this.actBtn, this.stickEl);
  }
  hud(on) { this.el.classList.toggle('hud-on', !!on); if (on) this.syncHud(); else { this.stopSkip(); this.promptEl.classList.remove('in'); this.actBtn.classList.remove('in'); this._ilab = null; } }
  syncHud() { if (!this._talk) this.stopSkip(); this.el.classList.toggle('exploring', !!this.state._x); this.syncDot(); this.inkDot(); { const B = this.book_, c0 = this.game?.chapter; if (B.id !== 'tang') { const off = (e, x) => x ? e.style.setProperty('display', 'none', 'important') : e.style.removeProperty('display'); off(this.mapBtn, !Object.keys(B.places || {}).length); off(this.gazeBtn, !c0?.gazes?.length); } } /* 书里没有舆图、这一章没有可入神的东西，就不摆按钮 */ Q.watchSides(this); const s = this.state, c = this.book_.chapters?.find(x => x.id === s.chapter); const b = c?.battery; this.battEl.style.display = b == null ? 'none' : ''; if (b != null) { this.battEl.lastChild.textContent = b + '%'; this.battEl.querySelector('b').style.width = Math.max(6, b) + '%'; this.battEl.classList.toggle('low', b <= 15); } this.applySettings(); }
  // dir：目标相对镜头的方位（弧度，0 为正前，顺时针为正）；look：远远看着就行，不用走过去
  goal(text, dist, dir = null, look = false) { const A = this.goalEl.querySelector('.ga'); A.style.display = dir == null || (!look && dist != null && dist < 1.3) ? 'none' : ''; if (dir != null) A.style.transform = `rotate(${dir.toFixed(2)}rad)`; const G = this.goalEl; if (!text) { G.classList.remove('in'); this._goal = null; return; } const shown = text.replace(/（([^（）]*?)，手机([^（）]*)）/, this.input?.touch ? '（$2）' : '（$1）'); /* 按键说明只给手上这一种 */ if (text !== this._goal) { const old = this._goal, k = (this.state._x ? 'x' : '') + this.state.chapter; const finish = Q.goalDone(this, old, text, k); this._goal = text; if (finish) { G.classList.remove('in'); setTimeout(() => { if (this._goal !== text) return; G.querySelector('.gt').textContent = shown; G.classList.add('fresh'); G.offsetWidth; G.classList.add('in'); setTimeout(() => G.classList.remove('fresh'), 2600); }, 1750); return; } const set = () => { G.querySelector('.gt').textContent = shown; G.classList.remove('in'); G.offsetWidth; G.classList.add('in'); }; if (G.classList.contains('in')) { G.classList.remove('in'); setTimeout(() => this._goal === text && set(), 350); } else set(); } const era = this.game?.goal?.era, away = era != null && era !== this.game.world?.era && !/按住/.test(text) && this.peelEl?.classList.contains('in'); /* 要去的地方在另一层：没有箭头可指，说清怎么过去 */ const d = away ? `在另一层（按住${this.input?.touch ? `“${this.peelEl.querySelector('b').textContent}”` : ' F'}）` : look ? '不用走过去，在这儿就能看' : dist == null || !isFinite(dist) ? '' : dist < 5 ? '就在近旁' : `约 ${CN(dist < 30 ? Math.round(dist / 1.5) : Math.round(dist / 15) * 10)} 步`; const e = G.querySelector('.gd'); if (e.textContent !== d) e.textContent = d; }
  // 附近有可入神之物：点亮“入神”
  gazeCue(on) { this.gazeBtn.classList.toggle('call', !!on); }
  gazeHint(on) { this.gazeCue(on); }
  // 局内墨条：v 0..1；null 收起
  meter(v, label) { let m = this.meterEl; if (v == null) { if (m) { leave(m, 400); this.meterEl = null; } return; } if (!m) { m = this.meterEl = h('div.meter', null, h('span'), h('i', null, h('b'))); this.unlockEl.append(m); enter(m); } if (label !== undefined && m.firstChild.textContent !== (label || '')) m.firstChild.textContent = label || ''; m.querySelector('b').style.width = Math.max(0, Math.min(1, v)) * 100 + '%'; m.classList.toggle('hot', v > .72); }
  // 行走中的短句：不暂停、不拦截、排队。who 为角色 id / 名字 / 空
  bark(who, text, ms = 2600) {
    const id = who && typeof who === 'object' ? who.id : who, me = ['player', 'me', '我'].includes(id), c = this.book_.cast?.[id] || this.book_.cast?.[this.game?.castOf?.(id)]; const name = me ? this.state.player?.name || '我' : this.game?.chapter?.actors?.find(a => a.id === id)?.name || c?.name || (/[\u4e00-\u9fff]/.test(id || '') ? id : ''); (this.barkQ ||= []).push({ name, text, ms }); if (this.barkQ.length > 5) this.barkQ.splice(0, this.barkQ.length - 5);
    if (!this._bq) this._bq = (async () => { while (this.barkQ.length) { const b = this.barkQ.shift(), e = h('div.bark', null, b.name && h('b', { text: b.name }), h('span', { text: b.text })); this.unlockEl.append(e); this.live.textContent = (b.name ? b.name + '：' : '') + b.text; enter(e); await sleep(this.barkQ.length > 1 ? Math.min(b.ms, 1500) : b.ms); leave(e, 300); await sleep(220); } })().finally(() => this._bq = null); return true;
  }
  get bookOpen() { return !!this._book; }
  // 当前底色是否为白纸（UI 自己的 fade 或引擎后期的 uFade）
  onPaper() { const f = this.game?.post?.u?.uFade?.value; if (f && f.w > .5) return f.x > .5; return this.el.dataset.fade === 'paper' && this.bleed.v > .5; }
  interact(label, key = 'E') { if (label === this._ilab) return; this._ilab = label; const P = this.promptEl, A = this.actBtn; if (!label) { P.classList.remove('in'); A.classList.remove('in'); return; } P.firstChild.textContent = key || 'E'; P.lastChild.textContent = label; A.lastChild.textContent = label.replace(/^(与.{1,5})(说话)$/, '$1\n$2'); for (const e of [P, A]) { e.classList.remove('in'); e.offsetWidth; e.classList.add('in'); } }
  stick(x, y, dx = 0, dy = 0, run) { const s = this.stickEl; if (!s) return; if (x == null) { s.classList.remove('in'); return; } s.classList.add('in'); s.classList.toggle('run', !!run); s.style.transform = `translate(${x}px,${y}px)`; s.lastChild.style.transform = `translate(${dx}px,${dy}px)`; }
  letterbox(on) { this.el.classList.toggle('boxed', !!on); }
  async fade(kind, ms = 900) { this.el.dataset.fade = kind; await this.bleed.to(kind, ms); }

  // ---------------------------------------------------------------- 对话
  buildTalk() {
    const T = this.talkEl; /* NPC 画作朝左放右侧，玩家朝右放左侧，对视 */ this.ptN = h('div.pt.pr'); this.ptP = h('div.pt.pl'); this.bandEl = h('div.band', null, h('i')); this.nameEl = h('div.name', null, h('span')); this.txtEl = h('div.txt'); this.nextEl = h('i.next'); this.mistEl = h('div.mist');
    this.toolsEl = h('div.tools', null, btn('', '回看', e => { e.stopPropagation(); this.showHistory(); }, { 'aria-label': '回看对话记录' }), this.autoBtn = btn('', '自动', e => { e.stopPropagation(); this.setAuto(!this.auto); }, { 'aria-label': '自动播放', title: 'A' }), this.fastBtn = btn('', '疾读', null, { 'aria-label': '按住快进', title: '按住 Ctrl' }), this.skipBtn = btn('sk', '跳过', e => { e.stopPropagation(); this.startSkip(); }, { 'aria-label': '跳过读过的这一段', title: 'S' }));
    T.append(this.mistEl, this.ptN, this.ptP, this.bandEl, this.nameEl, this.txtEl, this.nextEl, this.toolsEl);
    const hold = on => e => { e.stopPropagation(); this.fast = on; if (on) seenTip('read'); this.fastBtn.classList.toggle('on', on); on && this.advance?.(); }; this.fastBtn.addEventListener('pointerdown', hold(true)); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) this.fastBtn.addEventListener(n, e => { if (this.fast) hold(false)(e); });
    let lp; T.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; clearTimeout(lp); this._held = false; lp = setTimeout(() => { this._held = true; this.fast = true; seenTip('read'); this.advance?.(); }, 550); });
    const end = () => { clearTimeout(lp); if (this._held) this.fast = false; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
    T.addEventListener('click', e => { if (e.target.closest('button')) return; if (this._held) { this._held = false; return; } this.advance?.(); });
  }
  charInfo(who, isPlayer) { const c = this.book_.cast?.[who] || Object.values(this.book_.cast || {}).find(x => x.name === who); if (isPlayer) return { id: this.fresh() ? this.game.playerModel() : 'player_' + (this.state.player?.body === 'f' ? 'f' : 'm') }; return c ? { ...c, id: c.portrait || c.model || who } : { id: who }; }
  portraitPath(id, expr) { return `portraits/${id}_${expr || 'normal'}.webp`; }
  // 依次尝试 表情 → normal；都缺则返回 null。结果缓存
  portrait(id, expr = 'normal', near = false) { if (this.book_?.cast?.[id]?.portrait === null && id !== 'cat') return Promise.resolve(null); const k = id + '_' + expr; if (this.pf.has(k)) return this.pf.get(k); const p = new Promise(res => { if (!id) return res(null); const im = new Image(); im.onload = () => res(im.src); im.onerror = () => { const o = { smile: 'laugh', laugh: 'smile' }[expr]; expr === 'normal' ? res(null) : this.portrait(id, o && !near ? o : 'normal', !!o && !near).then(res); }; /* 没有微笑先用笑，没有笑先用微笑 */ setPic(im, this.portraitPath(id, expr)); }); this.pf.set(k, p); return p; }
  /** 行卷里的画像：新画的大像还没有时，先用旧的那张；都没有才写名字 */
  async bookPic(slot, id, expr, name) { const get = (p) => new Promise((r) => { const im = new Image(); im.onload = () => r(im.src); im.onerror = () => r(null); setPic(im, p); }), old = await this.portrait(id, expr) || await get(this.v1Path(id, expr)) || await get(`art/face/${id}_${expr || 'normal'}.webp`) /* 只有新大像的人，在旧界面里翻行卷也看得见 */; slot.replaceChildren(old ? h('img', { src: old, alt: '', draggable: 'false' }) : h('div.glyph', { data: { n: Math.min(4, [...(name || '')].length) } }, [...(name || '？')].slice(0, 4).map((c) => h('b', { text: c })))); enter(slot.firstChild); }
  v1Path(id, expr) { return `portraits/${id}_${expr || 'normal'}.webp`; }
  async setPortrait(slot, id, expr, name) { const key = id + '|' + (expr || 'normal') + '|' + name; if (slot._k === key) return; const same = slot._id === id; slot._k = key; slot._id = id; const src = await this.portrait(id, expr); if (slot._k !== key) return; const old = [...slot.children]; const n = src ? h('img', { src, alt: '', draggable: 'false' }) : this.el.classList.contains('v2') ? h('span') /* 三维里人就站在眼前，没有大像就不摆，别拿名字挡住他 */ : h('div.glyph', { data: { n: Math.min(4, [...(name || '')].length) } }, [...(name || '？')].slice(0, 4).map(c => h('b', { text: c }))); if (same) n.classList.add('swap'); slot.append(n); if (src) { try { await n.decode(); } catch { } } enter(n); old.forEach(o => { o.classList.add('gone'); setTimeout(() => o.remove(), same ? 260 : 420); }); }
  parse(text) { const out = []; String(text ?? '').split(/(\[\[.+?\]\])/).forEach(s => { const m = /^\[\[(.+?)(?:\|(.+?))?\]\]$/.exec(s); if (m) out.push({ t: m[1], codex: m[2] || Object.keys(this.book_.codex || {}).find(k => k === m[1] || this.book_.codex[k].title === m[1]) || null }); else if (s) out.push({ t: s }); }); return out; }
  async say({ who, name, portrait, text, expr, isPlayer, kind = 'say' }) {
    if (!this._talk) { this._talk = this.open('talk', e => this.talkKey(e)); }
    const T = this.talkEl, seg = this.parse(text), plain = seg.map(s => s.t).join(''), old = isRead(plain), met = seg.filter(s => s.codex && this.game?.meetCodex?.(s.codex, name || '', plain)); if (met.length) this.syncDot(); if (this.skip) { if (old) { this.history.push({ kind, name: kind === 'say' ? name || '' : '', text: plain, me: !!isPlayer }); await sleep(4); return; } this.stopSkip(); } readLine(plain); T.classList.toggle('old', old); const info = { ...this.charInfo(who, isPlayer) }; if (portrait) info.id = portrait; name = name ?? (isPlayer ? null : info.name) ?? (isPlayer ? this.state.player?.name || '我' : who) ?? ''; const inkPage = this.onPaper(); this.history.push({ kind, name: kind === 'say' ? name : '', text: plain, me: !!isPlayer }); if (this.history.length > 300) this.history.shift(); this.live.textContent = (kind === 'say' ? name + '：' : '') + plain;
    T.dataset.kind = kind; T.classList.toggle('onpaper', inkPage); T.classList.add('open'); T.classList.toggle('me', !!isPlayer); T.classList.toggle('rt', !isPlayer); T.classList.remove('done');
    if (kind === 'say') { const nm = this.nameEl.firstChild; if (nm.textContent !== name) { nm.textContent = name; this.nameEl.classList.remove('in'); enter(this.nameEl); } this.nameEl.dataset.n = [...name].length; const slot = isPlayer ? this.ptP : this.ptN; this.setPortrait(slot, info.id, expr, name); (isPlayer ? this.ptP : this.ptN).classList.add('on'); this.ptN.classList.toggle('dim', !!isPlayer); this.ptP.classList.toggle('on', !!isPlayer); this.ptN.classList.toggle('on', !isPlayer || !!this.ptN._id); }
    // 逐字
    const X = this.txtEl; X.textContent = ''; const box = h('p'); X.append(box); const cs = []; let nb = null; for (const s of seg) { const tgt = s.codex ? h('button.word', { type: 'button', onclick: e => { e.stopPropagation(); this.codexNote(s.codex, e.currentTarget); } }) : box; if (s.codex) box.append(nb = h('span.nb-w', null, tgt)); for (const c of s.t) { const sp = h('span', { text: c }); (!s.codex && nb && /[，。！？、；：”’》）…—]/.test(c) ? nb : (s.codex || (nb = null), tgt)).append(sp); cs.push(sp); } }
    X.classList.remove('in'); if (kind !== 'say') T.style.setProperty('--th', X.offsetHeight + 'px'); enter(X); let i = 0, full = false, resolve, tm; const finish = () => { full = true; clearTimeout(tm); cs.forEach(c => c.classList.add('on')); T.classList.add('done'); if (this.fast) tm = setTimeout(go, 90); else arm(); if (!this.fast && seg.some(s => s.codex)) tip(this, 'word', X.querySelector('.word')); }; const arm = this.armAuto = () => { clearTimeout(tm); if (full && this.auto) tm = setTimeout(() => this.modals.at(-1)?.key === 'talk' && !this.noteEl ? go() : arm(), 900 + plain.length * [150, 105, 72, 60][this.settings.textSpeed ?? 1]); }; const go = () => { if (this.skip) { clearTimeout(tm); this.advance = null; resolve(); return; } if (!this.advance) return; clearTimeout(tm); this.advance = null; resolve(); };
    const p = new Promise(r => resolve = r); this.advance = () => { if (this.noteEl) { this.closeNote(); return; } full ? go() : finish(); };
    const tick = () => { if (full) return; if (this.fast || this.cps > 1e4) return finish(); if (i >= cs.length) return finish(); const c = cs[i++]; c.classList.add('on'); const ch = c.textContent; tm = setTimeout(tick, 1000 / this.cps * (/[。！？…—]/.test(ch) ? 7 : /[，、；：]/.test(ch) ? 3.6 : 1)); };
    this.jump = () => { clearTimeout(tm); full = true; this.advance = null; resolve(); }; tm = setTimeout(tick, kind === 'say' ? 90 : 160); if (++this._lines > 1) tip(this, 'read'); await p; this.armAuto = this.jump = null; T.classList.remove('done');
  }
  talkKey(e) { if (this.noteEl && e.key === 'Escape') { this.closeNote(); return true; } if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (document.activeElement?.classList?.contains('word') && e.code !== 'KeyE') return false; if (!e.repeat) this.advance?.(); return true; } if (e.code === 'KeyH') { this.showHistory(); return true; } if (!e.repeat) switch (e.code) { case 'KeyA': this.setAuto(!this.auto); return true; case 'KeyS': this.startSkip(); return true; case 'KeyC': { const w = this.noteEl ? null : this.txtEl.querySelector('.word'); this.noteEl ? this.closeNote() : w?.click(); return true; } } return e.key === 'Escape'; }
  setAuto(on) { this.setSetting('auto', on); this.auto = on; this.autoBtn.classList.toggle('on', on); seenTip('read'); this.armAuto?.(); this.toast(on ? '自动播放：开' : '自动播放：关'); }
  // 跳过读过的台词：遇到没读过的句子、选择、诗影、关卡就停
  startSkip() { if (this.skip || !this.talkEl.classList.contains('old')) return; this.skip = true; this._pf = this.game?.fast; if (this.game) this.game.fast = true; this.jump?.(); }
  stopSkip() { if (!this.skip) return; this.skip = false; if (this.game) this.game.fast = this._pf; }
  endTalk() { this.jump?.(); flushRead(); tip(this, null); this.closeNote(); this.talkEl.classList.remove('open', 'done', 'me'); this.advance = null; for (const s of [this.ptN, this.ptP]) { s.classList.remove('on', 'dim'); const k = s._k; s._k = null; s._id = null; const ch = [...s.children]; setTimeout(() => ch.forEach(c => c.remove()), 420); } this.nameEl.firstChild.textContent = ''; this.nameEl.classList.remove('in'); this._talk?.(); this._talk = null; this.flushMinor(); }
  codexNote(id, anchor) { const c = this.book_.codex?.[id]; if (!c) return; this.closeNote(); tip(this, null); seenTip('word'); this.markRead(id); const s = STAMP[c.type] || STAMP.史; const n = this.noteEl = h('div.note', { role: 'dialog', onclick: e => { e.stopPropagation(); this.closeNote(); } }, h('div.note-h', null, seal(c.type || '史', { color: s.c }), h('strong', { text: c.title }), h('em', { text: s.t })), h('p.eot-scroll', { text: c.text }), c.src && h('small', { text: c.src }), btn('n-go', '已收入行卷·典故 ›', e => { e.stopPropagation(); this.closeNote(); this.book('codex', { open: id }); })); this.topEl.append(n); const r = anchor.getBoundingClientRect(), w = n.offsetWidth, H = n.offsetHeight; n.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px'; n.style.top = Math.max(12, r.top - H - 16) + 'px'; enter(n); this._noteOff = e => { if (!n.contains(e.target) && !this.talkEl.contains(e.target)) this.closeNote(); }; setTimeout(() => addEventListener('pointerdown', this._noteOff)); }
  closeNote() { if (!this.noteEl) return; leave(this.noteEl, 220); this.noteEl = null; removeEventListener('pointerdown', this._noteOff); }
  showHistory() { if (this._hist) return; const list = h('div.eot-scroll.hist-l', { tabindex: '0' }, this.history.slice(-160).map(l => h('div.hl.' + l.kind + (l.me ? '.me' : ''), null, l.kind === 'say' && h('b', { text: l.name }), h('p', { text: l.text })))); const el = this._hist = h('div.hist', { role: 'dialog', 'aria-label': '回看' }, h('div.hist-p', null, h('h2', { text: '回看' }), list, btn('x', '合上', () => close()))); const pop = this.open('hist', e => { if (e.key === 'Escape' || e.code === 'KeyH') { close(); return true; } return false; }); const close = () => { pop(); this._hist = null; leave(el, 320); }; el.addEventListener('click', e => e.target === el && close()); this.topEl.append(el); trapFocus(el); enter(el); list.scrollTop = 1e6; list.focus({ preventScroll: true }); }

  // ---------------------------------------------------------------- 选择
  async choose(opts) {
    this.stopSkip(); tip(this, null);
    return new Promise(res => {
      const C = this.chooseEl; C.textContent = ''; const t0 = performance.now(); let cur = -1, done = false; const wrap = h('div.opts', { role: 'listbox', 'aria-label': '选择' }); this.talkEl.classList.add('choosing');
      const rows = opts.map((o, i) => { const hk = typeof o.heart === 'object' && o.heart ? Object.keys(o.heart)[0] : o.heart, m = MOODS[hk]; const b = h('button.opt' + (o.locked ? '.locked' : ''), { type: 'button', role: 'option', style: { '--i': i }, 'aria-disabled': o.locked ? 'true' : null, onclick: e => { e.stopPropagation(); pick(i); }, onpointerenter: e => e.pointerType === 'mouse' && hi(i), onfocus: () => hi(i, false) }, h('i.obg'), h('span.no', { text: CN(i + 1) }), h('span.ot', { text: this.parse(o.text).map(s => s.t).join('') }), o.locked ? h('span.lk', { text: o.lockText || '未得其心' }) : m ? seal(m.name, { color: m.color, cls: 'tiny' }) : null); return b; });
      const hi = (i, f = true) => { cur = i; rows.forEach((r, j) => r.classList.toggle('cur', j === i)); f && rows[i]?.focus({ preventScroll: true }); };
      const pick = i => { if (done || performance.now() - t0 < 260) return; const o = opts[i]; if (!o) return; if (o.locked) { rows[i].classList.remove('nope'); rows[i].offsetWidth; rows[i].classList.add('nope'); return; } done = true; pop(); this.history.push({ kind: 'pick', text: this.parse(o.text).map(s => s.t).join('') }); rows.forEach((r, j) => r.classList.add(j === i ? 'chosen' : 'fadeout')); setTimeout(() => { wrap.remove(); C.classList.remove('open'); this.talkEl.classList.remove('choosing'); res(i); }, reduced() ? 60 : 420); };
      const step = d => { let i = cur; for (let k = 0; k < opts.length; k++) { i = (i + d + opts.length) % opts.length; if (!opts[i].locked) break; } hi(i); };
      const pop = this.open('choose', e => { if (/^[1-9]$/.test(e.key)) { const i = +e.key - 1; if (i < opts.length) { hi(i); pick(i); } return true; } if (e.code === 'ArrowDown' || e.code === 'KeyS') { step(1); return true; } if (e.code === 'ArrowUp' || e.code === 'KeyW') { step(-1); return true; } if (['Enter', 'Space', 'KeyE'].includes(e.code)) { if (e.repeat) return true; cur < 0 ? step(1) : pick(cur); return true; } if (e.code === 'KeyH') { this.showHistory(); return true; } return e.key === 'Escape'; });
      wrap.append(...rows); C.append(wrap); C.classList.add('open'); wrap.classList.toggle('lf', this.talkEl.classList.contains('rt')); C.classList.toggle('solo', !this._talk || this.talkEl.dataset.kind !== 'say'); this.talkEl.style.setProperty('--ol', Math.max(0, Math.min(118, wrap.offsetHeight - 104)) + 'px'); this.talkEl.classList.toggle('crowd', wrap.offsetTop < innerHeight * .17); /* 竖屏矮，选项又多：脸全被盖住只剩一截额头，干脆先收起来 */ /* 竖屏：选项多了才把大像往上让，让的不超过它藏在字底下的那一截 */ enter(wrap); if (!this.input.touch) setTimeout(() => !done && cur < 0 && step(1), 420);
    });
  }

  // ---------------------------------------------------------------- 提示
  toast(text, icon) { text = String(text); const key = text.replace(/\d+/g, '#'), old = key !== text && [...this.toastEl.children].find(x => x._k === key && !x.classList.contains('out')); if (old) { old.lastChild.textContent = text; clearTimeout(old._t); old._t = setTimeout(() => leave(old, 500), 3000); return; } const t = h('div.toast', { role: 'status' }, icon ? seal([...String(icon)][0], { cls: 'tiny' }) : h('i.drop'), h('span', { text })); this.toastEl.append(t); enter(t); while (this.toastEl.children.length > 3) this.toastEl.firstChild.remove(); t._k = key; t._t = setTimeout(() => leave(t, 500), 2600 + text.length * 40); }
  unlock(u) { if (u.kind === 'heart' || u.kind === 'bond') return this.minor(u); this.unlockQ.push(u); if (!this._uq) this._uq = this.runUnlock().finally(() => this._uq = null); }
  /** 说话时不冒情分提示，攒到这段戏演完、镜头还给玩家，同一个人的并成一条 */
  get staging() { return !!this._talk || (this.game?.world?.cam?.mode === 'shot' && !this.game.modeOn); }
  flushMinor() { if (this.staging) return; const L = this._mq; this._mq = null; if (L) for (const u of L.values()) if (u.delta) this.minor(u); }
  minor(u) { if (this.staging) { const k = u.kind + u.id, o = (this._mq ||= new Map()).get(k); this._mq.set(k, { ...u, delta: (o?.delta || 0) + (u.delta ?? 1) }); return; } const B = this.book_, m = MOODS[u.id], nm = u.title || B.cast?.[u.id]?.name || m?.name || ''; const d = u.delta ?? 1, e = h('div.minor.' + u.kind + (d < 0 ? '.neg' : ''), { style: { '--seal': m?.color || '#a8321f' } }, m ? seal(m.name, { color: m.color, cls: 'tiny' }) : h('i.knot'), h('span', { text: u.kind === 'bond' ? `${nm}　${d >= 0 ? '近了一些' : '远了一些'}` : { 豪: '豪气', 情: '情意', 静: '静心', 奇: '奇思' }[m?.name] || nm }), h('em', { text: (d >= 0 ? '＋' : '－') + Math.abs(d) })); let box = this.minorBox; if (!box) this.unlockEl.append(box = this.minorBox = h('div.minors')); box.append(e); enter(e); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => leave(e, 500), 2600); }
  /** 得意象的大卡片不许压住大像的脸：右边有人就放左边，两边都有人（或竖屏手机）就等他说完 */
  cardHits(el) { const c = el.getBoundingClientRect(), W = innerWidth, H = innerHeight; for (const p of document.querySelectorAll('.eot-talk.open[data-kind=say] .pt.on')) { const r = p.getBoundingClientRect(); if (r.width < 8) continue; const x0 = r.left + r.width * .14, x1 = r.right - r.width * .14, y0 = r.top, y1 = r.top + r.height * .62; if (c.left < Math.min(W, x1) && c.right > Math.max(0, x0) && c.top < Math.min(H, y1) && c.bottom > y0) return true; } return false; }
  sideOf(el) { for (const k of ['', 'at-l']) { el.classList.toggle('at-l', !!k); if (!this.cardHits(el)) return true; } el.classList.remove('at-l'); return false; }
  async freeSide(el) { this.unlockEl.append(el); for (let t = 0; t < 40000 && !this.sideOf(el); t += 200) await sleep(200); }
  /** 卡片还亮着，那边忽然换了人说话：淡掉挪到另一边，两边都不空就提前收 */
  async holdCard(el, ms) { for (let t = 0; t < ms && el.isConnected; t += 150) { await sleep(150); if (!this.cardHits(el)) continue; if (t > ms * .6) return; el.classList.add('mv'); await sleep(180); if (!this.sideOf(el)) return; el.classList.remove('mv'); } }
  async runUnlock() {
    while (this.unlockQ.length) {
      const u = this.unlockQ.shift(), B = this.book_; let el, dur; const [g, lab] = UNLOCK[u.kind] || ['得', '新得'];
      if (u.kind === 'image') { const c = B.cards?.[u.id] || {}, m = MOODS[c.mood]; el = h('div.uimg', { role: 'status' }, h('i.halo'), h('div.uc', null, h('img', { src: cardURL(u.id, 360, c.cat), alt: '' })), h('div.uname', null, h('em', { text: lab }), h('strong', { text: u.title || c.name || u.id }), m && seal(m.name, { color: m.color, cls: 'tiny' })), (c.desc || u.sub) && h('p.ud', { text: c.desc || u.sub })); dur = 4000; }
      else { const c = B.codex?.[u.id], st = u.kind === 'codex' ? STAMP[c?.type] : null, p = u.kind === 'poem' && B.poems?.[u.id], sch = u.kind === 'codex' && this.game?.settings.way === 'scholar' && c?.text; el = h('div.uline' + (sch ? '.wide' : ''), { role: 'status' }, h('i.bg'), seal(st ? c.type : g, { color: st?.c }), h('div', null, h('em', { text: lab }), h('strong', { text: u.title || c?.title || p?.title || B.items?.[u.id]?.name || B.cinema?.[u.id]?.title || B.endings?.[u.id]?.title || u.id }), sch ? h('p.sch', null, sch, c.src && h('small', { text: '据：' + c.src })) : u.kind === 'codex' ? h('span', { text: '点开细看 ›' }) : u.sub && u.kind !== 'poem' && h('span', { text: u.sub }))); dur = sch ? Math.min(11000, 3000 + sch.length * 70) : 2500; }
      if (u.kind === 'codex' || u.kind === 'side' || u.kind === 'sidedone' || u.kind === 'poem') { el.classList.add('tap', 'k-' + u.kind); el.setAttribute('role', 'button'); el.addEventListener('click', () => { if (this.game?.modeOn) return; this.book(u.kind === 'codex' ? 'codex' : u.kind === 'poem' ? 'poems' : 'quests', u.kind === 'codex' ? { open: u.id } : {}); leave(el, 200); }); if (u.kind === 'codex') setTimeout(() => el.isConnected && !this.modals.length && tip(this, 'codex', el), 900); } if (u.kind === 'image') { await this.freeSide(el); enter(el); await this.holdCard(el, this.unlockQ.length > 2 ? dur * .6 : dur); } else { this.unlockEl.append(el); enter(el); await sleep(this.unlockQ.length > 2 ? dur * .6 : dur); } leave(el, 600); await sleep(320);
    }
  }

  // ---------------------------------------------------------------- 入神
  buildGaze() { this.gf = new GazeFrame(this.gazeEl); this.gazeLab = h('div.gz-lab', null, h('span')); this.gazeHint = h('div.gz-hint', { text: '凝神，把它留在眼里' }); this.gazeDirEl = h('div.gz-dir', { 'aria-hidden': 'true' }, h('i', { text: '↑' })); this.gazeEl.append(this.gazeLab, this.gazeHint, this.gazeDirEl); addEventListener('resize', () => this.gazeEl.classList.contains('on') && this.gf.resize()); }
  gaze(on) { if (on) { this.gf.resize(); this.gazeProgress(0, ''); } this.gazeEl.classList.toggle('on', !!on); this.el.classList.toggle('gazing', !!on); if (!on && this.input.gazeOn) this.input.setGaze(false); }
  gazeDir(a) { const D = this.gazeDirEl; D.classList.toggle('on', a != null); if (a != null) D.style.transform = `rotate(${a.toFixed(2)}rad)`; }
  gazeProgress(p, label) { this.gf.progress(p); this.gazeEl.classList.toggle('tgt', p > 0 || !!label); if (label !== undefined && label !== this._gl) { this._gl = label; this.gazeLab.firstChild.textContent = label || ''; } if (p >= 1 && !this._gd) { this._gd = 1; this.gazeEl.classList.remove('hit'); this.gazeEl.offsetWidth; this.gazeEl.classList.add('hit'); setTimeout(() => { this.gazeEl.classList.remove('hit'); }, 900); } if (p < 1) this._gd = 0; }

  // ---------------------------------------------------------------- 补白
  async pickImage({ title = '补白', hint = '', cards = [] }) {
    return new Promise(res => {
      const B = this.book_; let cur = -1, done = false, went = 0; const els = cards.map((id, i) => { const c = B.cards?.[id] || { name: id }, m = MOODS[c.mood]; const b = h('button.pk', { type: 'button', style: { '--i': i, '--n': cards.length }, 'aria-label': c.name, onclick: () => cur === i ? ok() : hi(i), ondblclick: () => ok() }, h('img', { src: cardURL(id, 360, c.cat), alt: '', draggable: 'false' }), h('span.pn', { text: c.name }), m && seal(m.name, { color: m.color, cls: 'tiny' })); return b; });
      const desc = h('p.pd'), okB = btn('eot-ink', '落笔', () => ok(), { disabled: true }), row = h('div.pk-row.eot-scroll', null, h('div.pk-in', null, els.length ? els : h('p.none', { text: '行囊里还没有意象。去看看这个世界吧。' }))); const el = h('div.pick', { role: 'dialog', 'aria-label': title }, h('div.pk-h', null, h('h2', { text: title }), h('p', { text: hint })), row, h('div.pk-f', null, desc, h('div', null, btn('eot-plain', '先留着白', () => end(null)), okB)));
      const hi = i => { cur = i; els.forEach((e, j) => e.classList.toggle('cur', i === j)); okB.disabled = false; const c = B.cards?.[cards[i]] || {}; desc.textContent = c.desc || ''; els[i].focus({ preventScroll: true }); els[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
      const ok = () => { if (cur >= 0) { els[cur].classList.add('used'); end(cards[cur], 520); } }; const end = (v, d = 0) => { if (done) return; done = true; setTimeout(async () => { pop(); leave(el, 420); res(v); }, reduced() ? 0 : d); };
      const pop = this.open('pick', e => { const n = els.length; if (e.key === 'Escape') { end(null); return true; } if (e.code === 'ArrowRight' || e.code === 'KeyD') { n && hi((cur + 1) % n); return true; } if (e.code === 'ArrowLeft' || e.code === 'KeyA') { n && hi((cur - 1 + n) % n); return true; } if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') && !e.repeat) { if (document.activeElement?.className.includes('eot-')) return false; ok(); return true; } return e.key !== 'Tab'; });
      row.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { row.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false }); this.layer.append(el); trapFocus(el); enter(el);
    });
  }

  // ---------------------------------------------------------------- 动画控件
  /** 放片时的按钮，一直看得见：下一句（→）、快放（F）、跳过（Esc）。录制时只留“作罢” */
  cineOverlay({ onSkip, onNext, onRate, onExport, replay, recording, unit = '下一句' } = {}) {
    this.stopSkip(); this.cineOverlayEnd(); this.el.classList.add('cine'); const C = this.cineEl; let tm, rate = 1, busy = false; const show = () => { C.classList.add('show'); clearTimeout(tm); if (!recording) tm = setTimeout(() => C.classList.remove('show'), 3200); };
    const lab = () => rate === 1 ? '快放' : rate === 2 ? '两倍' : '一倍半', one = (k, t, key, f, al) => { const b = btn('cbt', [h('span', { text: t }), key && h('kbd', { text: key })], () => { f(); if (k !== 'skip') b.blur(); }, { 'data-k': k, 'aria-label': al || t }); return b; };
    const speed = async () => { if (busy || !onRate) return; busy = true; const want = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; rate = await onRate(want); busy = false; if (!this._cine) return; fb.firstChild.textContent = lab(); fb.classList.toggle('on', rate !== 1); fb.setAttribute('aria-label', '快放，现在' + (rate === 1 ? '原速' : lab())); if (rate !== want) this.toast('这台机器快放不了，按原速接着放。'); show(); }, next = () => { onNext?.(); show(); };
    const fb = onRate && !recording ? one('rate', '快放', 'F', speed, '快放，现在原速') : null; C.append(h('div.cb' + (recording ? '.rec' : ''), null, recording && h('span', null, h('i'), '正在录制，请保持此页在前台'), onExport && btn('cbt', '导出影片', () => onExport(), { title: '导出为不含界面的视频文件' }), onNext && !recording && one('next', unit, '→', next), fb, onSkip && one('skip', recording ? '作罢' : replay ? '合上' : '跳过', recording ? '' : 'Esc', () => onSkip())));
    const pop = this.open('cine', e => { if (e.key === 'Escape') { if (!e.repeat && (!recording || C.classList.contains('show'))) onSkip?.(); return true; } if (e.key === 'Tab') { show(); return false; } if (/Shift|Control/.test(e.key)) return false; if (!recording && !e.repeat) { if (e.code === 'ArrowRight' && onNext) { next(); return true; } if (e.code === 'KeyF' && onRate) { speed(); return true; } } show(); return !['Enter', 'Space'].includes(e.code) || document.activeElement?.tagName !== 'BUTTON'; });
    addEventListener('pointermove', show); addEventListener('pointerdown', show); this._cine = () => { pop(); clearTimeout(tm); removeEventListener('pointermove', show); removeEventListener('pointerdown', show); C.textContent = ''; C.classList.remove('show'); this.el.classList.remove('cine'); }; show();
  }
  cineOverlayEnd() { this._cine?.(); this._cine = null; }

  // ---------------------------------------------------------------- 大屏
  title(o = {}) { return titleScreen(this, o); }
  trialResult(r) { return Q.trialResult(this, r); }
  /** 章末：舆图点亮、小结、下一步。next 下一章的 id，没有就是全书走完 */
  async chapterEnd(ch, s, next) { if (!ch || this.game?.fast) return; return (await this.loading(import('./zhangmo.js'))).zhangmo(this, ch, s, next); }
  // 典故未读
  unread(s = this.state) { return (s.codex || []).filter(id => s.cx?.[id] && !s.cx[id].r && this.book_.codex?.[id]); }
  markRead(id) { const s = this.state; if (!s.codex?.includes(id)) return; const c = (s.cx ||= {})[id] ||= {}; if (!c.r) { c.r = 1; this.syncDot(); } }
  /** 舆图两个字边上那一点墨：听见了外传的引子，还没打开舆图看过 */
  inkDot() { const g = this.game; if (!g?.book || !g.has) return; const on = dot(g); this.mapBtn.classList.toggle('wet', on); this.mapBtn.setAttribute('aria-label', on ? '打开舆图，有一处墨还没干' : '打开舆图'); }
  /** 行卷各栏还没点进去看过的：{ 栏: [编号] }。点进那一栏就算看过（sawNew）；典故点进栏里算看过，一条条读没读另记在 cx[id].r */
  news(s = this.state) { if (!s?.codex) return {}; const { last, ...n } = s.nw || {}; return { ...n, codex: this.unread(s).filter(id => !s.cx[id].s) }; }
  sawNew(k, s = this.state) { if (k === 'codex') for (const id of this.news(s).codex || []) s.cx[id].s = 1; else if (s.nw) delete s.nw[k]; }
  syncDot() { const n = Object.values(this.news()).reduce((a, L) => a + L.length, 0); this.dotEl.textContent = n > 9 ? '9+' : n || ''; this.dotEl.classList.toggle('on', n > 0); this.bookBtn.setAttribute('aria-label', n ? `打开行卷，有 ${n} 样新的` : '打开行卷'); }
  nameEntry() { return nameEntry(this); }
  chapterCard(o) { return chapterCard(this, o); }
  ending(o) { return endingPage(this, o); }
  book(tab, o) { const B = this.book_; if (B.stories && !B.storiesReady() && !this._bw) { this._bw = 1; return this.loading(Promise.race([B.stories(), sleep(9000)])).catch(() => 0).then(() => this.book(tab, o)).finally(() => { this._bw = 0; }); }
    if (this._book) { if (o?.open) { this._book.want = o.open; this._book.page?.remove(); this._book.page = null; } tab && this._book.show(tab); return this._book.closed; } this._book = new Book(this, tab, o); return this._book.closed.finally(() => this._book = null); }
  hideAll() { this.endTalk(); this.hud(false); this.gaze(false); this.goal(null); this.letterbox(false); }
  static STAMP = STAMP;
}
export default UI;
installV2(UI);
