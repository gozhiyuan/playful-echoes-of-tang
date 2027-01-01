// 成诗由返回值 poems 交给引擎存入 state.myPoems；诗眼记在 state.combos
// 斗诗：startDuel({root,id,game,book,audio,opts}) → {result, poems, combos}
import { setPic } from '../engine/asset.js';
import './duel.css';
import { CARDS, MOODS, CATS, POS, COMBOS, ABILITIES, DRUNK_NAME, DuelCore, fillDeck, autoDeck, evalLine } from './rules.js';
import { OPPONENTS } from './opponents.js';
import { linesFor, RHYMES, BLANK, FINALE } from './lines.js';
import { THEMES, endLine, linkLines, judge, TASTE, onRevise, RHYME_CHARS } from './theme.js';
import { FX, Cup, Pluck } from './fx.js';
import { ALLUSION, NOTE, STAKE, BARK } from './allusions.js';

const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const NUM = ['', '第一首', '第二首', '第三首'];
const dot = m => `<i class="dl-dot" style="font-style:normal;background:${MOODS[m].color}">${MOODS[m].name}</i>`;
const catDot = c => `<i class="dl-dot cat" style="font-style:normal">${CATS[c]}</i>`;
let art = null;
const artReady = import('../ui/cardart.js').then(m => (art = m)).catch(() => null);
const SFX = { card_hover: ['ui_tap', .25], duel_start: ['drum', .8], deal: ['page', .6], brush: ['brush', .6], drink: ['drink', .9], card: ['card_play', .9], combo: ['card_chain', 1], combo_him: ['card_chain', .4, .8], chain: ['card_chain', .4, 1.15], hit: ['drum', .7, 1.2], steal: ['stamp', .8, .8], sleep: ['paper', .6], still: ['bell', .35], morph: ['splash', .5, 1.3], cheer: ['crowd', .35], laugh: ['clink', .7], scroll: ['paper', .8], seal: ['stamp', 1], win: ['success', .9], lose: ['fail', .6] };
const HOT = { qimai: 1, qifeng: 1, huixiang: 1, duizhang: 1 };

export async function startDuel(o) {
  const d = new Duel(o);
  try { await artReady; return await (d.opp.quirk === 'coop' ? d.runCoop() : d.run()); }
  catch (e) { console.error('duel', e); return { result: 'lose', poems: d.poemsOut, combos: [...d.found] }; } // 出错也不阻塞剧情
  finally { d.destroy(); }
}
export { OPPONENTS, COMBOS };

class Duel {
  constructor({ root, id, game, book, audio, opts = {} }) {
    Object.assign(this, { root, id, book, opts });
    this.opp = OPPONENTS[id] || OPPONENTS.tutorial; if (!OPPONENTS[id]) console.warn('duel: unknown opponent', id);
    this.st = game?.state || {}; this.audio = audio || {}; this.speed = opts.speed || 1; this.used = new Set(); this.saidAt = {};
    this.st.duelUsed ||= {}; this.salt = Math.random() * 97 | 0; this.rhymes = Object.keys(RHYMES).sort(() => Math.random() - .5); this.rhyme = 'yang'; this.mineL = [];
    this.st.combos ||= []; this.newCombos = []; this.found = new Set; this.poemsOut = [];
    this.pl = new Pluck(game?.audio, game?.settings?.sfx ?? .7);
    this.build(); this.audio.music?.('duel');
  }
  // ---------- 搭台 ----------
  build() {
    const e = this.el = el('duel' + (this.opp.quirk === 'coop' ? ' coop' : ''));
    e.innerHTML = `<div class="dl-bg"></div><div class="dl-stage">
      <div class="dl-opp"><div class="dl-face"><div class="sil">${this.opp.name[0]}</div></div></div>
      <div class="dl-top"><div class="dl-names"><b>${this.opp.name}</b><b class="me"></b></div><div class="dl-tug"><div class="him"></div><div class="you"></div><div class="mid"></div><div class="knob">心</div></div></div>
      <div class="dl-scroll him"><div class="dl-cols"></div></div><div class="dl-scroll you"><div class="dl-cols"></div></div>
      <div class="dl-prev"></div><div class="dl-hand" role="group" aria-label="手牌"></div>
      <div class="dl-ctl"><button class="dl-blank" hidden>留白</button><button class="dl-wine" aria-label="饮酒"><canvas></canvas><span></span></button><button class="dl-go" disabled>落笔</button></div>
      <div class="dl-bubble" aria-live="polite"></div></div>
      <div class="dl-no no"></div><div class="dl-corner"><button data-a="sum" aria-label="显示算式" title="显示墨与势的算式">算</button><button data-a="help" aria-label="规矩">？</button><button data-a="quit" aria-label="搁笔认输">罢</button></div><div class="dl-streak"><b></b><span>连珠</span></div><canvas class="dl-fx"></canvas>`;
    const q = s => e.querySelector(s);
    Object.assign(this, { stage: q('.dl-stage'), face: q('.dl-face'), oppEl: q('.dl-opp'), hand: q('.dl-hand'), prev: q('.dl-prev'), bub: q('.dl-bubble'), wine: q('.dl-wine'), go: q('.dl-go'), blank: q('.dl-blank') });
    q('.me').textContent = this.st.player?.name || '你';
    this.root.appendChild(e); this.fx = new FX(q('.dl-fx')); this.cup = new Cup(q('.dl-wine canvas'));
    this.loadFace();
    this.ac = new AbortController(); const sig = { signal: this.ac.signal };
    addEventListener('resize', () => { this.fx.size(); }, sig);
    addEventListener('keydown', ev => this.key(ev), { signal: this.ac.signal, capture: true });
    addEventListener('keyup', ev => { if (this.el.isConnected) ev.stopPropagation(); }, { signal: this.ac.signal, capture: true });
    for (const t of ['pointermove', 'pointerdown', 'wheel', 'pointerup']) e.addEventListener(t, ev => { ev.stopPropagation(); if (t !== 'wheel') this.moved = performance.now(); if (t === 'pointerdown') this.hurry = true; }, sig);
    e.addEventListener('contextmenu', ev => ev.preventDefault(), sig);
    this.wine.onclick = () => this.act?.({ drink: 1 }); this.go.onclick = () => this.commitSel(); this.blank.onclick = () => this.sel === 'liubai' ? this.commitSel() : this.select('liubai');
    { const b = q('[data-a=sum]'), f = () => { e.classList.toggle('plain', !this.st.duelDetail); b.classList.toggle('on', !!this.st.duelDetail); b.setAttribute('aria-pressed', String(!!this.st.duelDetail)); }; f(); b.onclick = () => { this.st.duelDetail = !this.st.duelDetail; f(); if (this.act) this.showPreview(); }; } q('[data-a=help]').onclick = () => this.help(); q('[data-a=quit]').onclick = () => this.quit();
    this.cols('him'); this.cols('you'); this.setBar(0);
  }
  loadFace() {
    this.imgs = {}; for (const x of ['normal', 'smile', 'laugh', 'surprise', 'serious', 'drunk', 'sad']) { const i = new Image(); i.onload = () => { this.imgs[x] = i; this.face.append(i); this.face.querySelector('.sil')?.remove(); if (x === (this.expr || 'normal')) this.setFace(x); else if (!this.face.querySelector('.on')) i.className = 'on'; }; setPic(i, `portraits/${this.opp.portrait}_${x}.webp`); }
  }
  setFace(x, ms) { clearTimeout(this.ft); this.expr = x; const i = this.imgs[x] || this.imgs.normal; if (i) for (const k in this.imgs) this.imgs[k].className = this.imgs[k] === i ? 'on' : ''; if (ms) this.ft = setTimeout(() => this.setFace(this.baseFace || 'normal'), ms); }
  react(kind) { this.oppEl.classList.remove('hit', 'cheer'); void this.oppEl.offsetWidth; this.oppEl.classList.add(kind); }
  sfx(id) { const m = SFX[id]; if (m) try { this.audio.sfx?.(m[0], m[1], m[2]); } catch {} }
  wait(ms) { return new Promise(r => { if (this.dead) return; const t = ms * this.speed; const s = performance.now(); const f = () => { if (this.dead) return; const k = performance.now() - s; if (k >= t || (this.hurry && this.canHurry && k >= t * .25)) r(); else setTimeout(f, Math.min(24, t - k + 1)); }; f(); }); }
  say(kind, ms = 3200) { const a = this.opp.say[kind]; if (!a) return; let i = Math.floor(Math.random() * a.length); if (i === this.saidAt[kind]) i = (i + 1) % a.length; this.saidAt[kind] = i; this.speak(a[i], ms); }
  speak(t, ms = 3200, who = this.opp.name) { clearTimeout(this.bt); this.bub.innerHTML = `<em>${who}</em>${t}`; this.bub.classList.add('on'); if (ms) this.bt = setTimeout(() => this.bub.classList.remove('on'), ms * Math.max(this.speed, .3)); }
  cols(w) { const c = this.el.querySelector(`.dl-scroll.${w} .dl-cols`); c.innerHTML = ''; return this[w + 'Cols'] = POS.map(p => { const x = el('dl-col', `<div class="hd"><b>${p}</b><small></small></div><div class="dl-verse"></div><div class="ft"></div>`); c.append(x); return x; }); }
  center(e) { const r = e.getBoundingClientRect(), b = this.el.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, r]; }
  setBar(v, max = 1) { const p = 50 - 48 * v / max, t = this.el.querySelector('.dl-tug'); t.querySelector('.him').style.width = `calc(${p}% - 2px)`; t.querySelector('.you').style.width = `calc(${100 - p}% - 2px)`; t.querySelector('.knob').style.left = p + '%'; }

  // ---------- 牌 ----------
  cardEl(c, i) {
    const k = CARDS[c.id], b = this.book?.cards?.[c.id], e = el('dl-card'); e.style.setProperty('--mc', MOODS[k.mood].color); e.dataset.id = c.id;
    e.innerHTML = `<div class="in"><div class="art"></div><div class="md">${MOODS[k.mood].name}<u>${CATS[k.cat]}</u></div><div class="nm">${b?.name || k.name}</div><div class="pw">${k.ink}</div>${k.ab ? `<div class="ab">${ABILITIES[k.ab][0]}</div>` : c.lent ? '<div class="ab">借</div>' : ''}</div><div class="hot"></div>${i === undefined || i > 8 ? '' : `<div class="key">${i + 1}</div>`}`;
    const a = e.querySelector('.art'); try { a.style.backgroundImage = `url(${art.cardURL(c.id, 260)})`; } catch { a.style.background = `linear-gradient(160deg,#efe4cb,${MOODS[k.mood].color}55)`; }
    e.setAttribute('role', 'button'); e.setAttribute('aria-label', `${k.name}，${MOODS[k.mood].name}，${CATS[k.cat]}，墨${k.ink}`); return e;
  }
  renderHand(cards, fresh = []) {
    this.cards = cards; this.sel = null; this.hand.innerHTML = ''; const n = cards.length;
    cards.forEach((c, i) => {
      const e = this.cardEl(c, i), m = i - (n - 1) / 2; if (!this.coop) { e.style.setProperty('--r', m * 2.2 + 'deg'); e.style.setProperty('--y', m * m * 2.2 + 'px'); }
      this.hand.append(e); this.bindCard(e, c);
      if (fresh === true || (fresh && fresh.includes(c))) e.animate([{ transform: 'translate(60vw,20vh) rotate(40deg)', opacity: 0 }, {}], { duration: 380 * this.speed, delay: (fresh === true ? i : 0) * 60 * this.speed, easing: 'cubic-bezier(.2,.9,.3,1.1)', fill: 'backwards' });
    });
  }
  bindCard(e, c) {
    let s = null;
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && this.act && !this.stick) this.select(c.id, true); });
    e.addEventListener('pointerdown', ev => { if (!this.act) return; s = { x: ev.clientX, y: ev.clientY, was: this.sel === c.id && this.stick, id: ev.pointerId }; if (!this.coop) { try { e.setPointerCapture(ev.pointerId); } catch {} } });
    e.addEventListener('pointermove', ev => { if (!s || this.coop) return; const dy = Math.min(0, ev.clientY - s.y), dx = ev.clientX - s.x; if (dy < -10) { if (this.sel !== c.id) this.select(c.id); s.drag = 1; e.style.transition = 'none'; e.style.transform = `translate(${dx}px,${dy}px) scale(1.07)`; } });
    const end = ev => { if (!s) return; const k = s; s = null; e.style.transition = e.style.transform = ''; if (ev.type === 'pointercancel') return; const dy = ev.clientY - k.y, dx = Math.abs(ev.clientX - k.x); if (k.drag) { if (dy < -70) { this.select(c.id); this.commitSel(); } return; } if (dx > 14 && this.coop) return; if (k.was) this.commitSel(); else this.select(c.id); };
    e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
  }
  select(id, hover) {
    if (!this.act) return; if (this.sel !== id) this.sfx('card_hover'); this.sel = id; this.stick = !hover;
    [...this.hand.children].forEach(e => e.classList.toggle('sel', e.dataset.id === id)); this.blank.classList.toggle('sel', id === 'liubai'); this.go.disabled = false;
    if (this.coop) this.hand.querySelector('.sel')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    this.showPreview();
  }
  commitSel() { if (this.act && this.sel) this.act({ play: this.sel }); }
  key(ev) {
    if (!this.el.isConnected || this.dead) return; ev.stopPropagation(); this.moved = performance.now(); this.hurry = true; const k = ev.key;
    const ov = this.el.querySelector('.dl-over,.dl-intro'); if (ov) { if (k === 'Escape') ov.querySelector('[data-close]')?.click(); else if ((k === 'Enter' || k === ' ') && !(document.activeElement && ov.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON')) { ev.preventDefault(); ov.querySelector('.main')?.click(); } return; }
    if (k === '?' || k === 'h' || k === 'H') return this.help(); if (!this.act) { if (k === ' ' || k === 'Enter') ev.preventDefault(); return; }
    const n = this.cards.length, i = this.cards.findIndex(c => c.id === this.sel);
    if (k >= '1' && k <= '9' && +k <= n) { const c = this.cards[+k - 1]; if (this.sel === c.id && this.stick) this.commitSel(); else this.select(c.id); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft') this.select(this.cards[(i + (k === 'ArrowRight' ? 1 : n - 1) + (i < 0 && k === 'ArrowLeft' ? 1 : 0)) % n].id);
    else if (k === 'Enter') { ev.preventDefault(); if (this.sel) this.commitSel(); } else if (k === ' ') { ev.preventDefault(); if (!this.wine.disabled && !this.wine.hidden) this.act({ drink: 1 }); }
    else if ((k === '0' || k === 'b') && !this.blank.hidden && !this.blank.disabled) this.blank.click();
  }

  // ---------- 预告 ----------
  goalText() {
    const L = this.core.you.lines, p = L.length; if (p === 0) return this.id === 'tutorial' && this.core.no === 1 ? '第一句随便出。点一张牌，再点“落笔”' : '起句：随意。它定下这首诗的“情”与“景”';
    if (p === 1) return L[0].mood ? `承句：与起句同${dot(L[0].mood)}，<b style="color:#ffb27a">气脉</b>不断` : '承句：随意接';
    if (p === 2) { const m = [...new Set([L[0].mood, L[1].mood].filter(Boolean))]; return `转句：别再${m.map(dot).join('')}，换一种情，立起<b style="color:#ffb27a">奇峰</b>`; }
    if (this.theme) return `合句：把“${THEMES[this.theme].name}”收住${L[0].cat ? `；同写${catDot(L[0].cat)}，便有<b style="color:#ffb27a">回响</b>` : ''}`; return L[0].cat ? `合句：回头看起句，同写${catDot(L[0].cat)}，便有<b style="color:#ffb27a">回响</b>` : '合句：收住它';
  }
  hints() {
    const L = this.core.you.lines, c = this.youCols; c.forEach((x, i) => { x.classList.toggle('now', i === L.length && !!this.act); const s = x.querySelector('small'); if (i < L.length) s.textContent = '';
      else s.innerHTML = ['随意', L[0]?.mood ? '同' + dot(L[0].mood) : '同情', '换情', L[0]?.cat ? '同' + catDot(L[0].cat) : '同景'][i]; });
  }
  tagHtml(t) { if (t.id.startsWith('combo:')) { const k = t.id.slice(6); return `<span class="dl-tag eye">诗眼 · ${this.knows(k) ? t.label : '？？'}</span>`; } if (!t.label) return ''; const v = [t.ink ? '墨+' + t.ink : '', t.mom ? '势+' + t.mom : ''].filter(Boolean).join(' '); return `<span class="dl-tag ${HOT[t.id] ? 'hot' : ''}">${t.label}${v ? ' ' + v : ''}</span>`; }
  knows(k) { return this.st.combos.includes(k); }
  showPreview() {
    if (this.coop) return this.coopPreview(); const p = this.core.you.lines.length, col = this.youCols[p], v = col.querySelector('.dl-verse');
    if (!this.sel) { v.className = 'dl-verse'; v.innerHTML = ''; this.prev.innerHTML = `${this.last && !this.st.duelDetail ? `<div class="dl-last">上一句　${this.last}</div>` : ''}<div>${this.goalText()}</div>${this.stillBar()}`; return; }
    const e = this.core.preview(this.sel), o = e.out; v.className = 'dl-verse ghost'; v.innerHTML = this.sel === 'liubai' ? '<i class="dl-blankdot"></i>' : [...this.verse(this.sel, p)].map(c => `<span>${c}</span>`).join('');
    const ab = CARDS[this.sel]?.ab, un = e.combos.some(k => !this.knows(k));
    const ct = o.contest === 'win' ? '<span class="dl-tag hot">夺景！他这句作废</span>' : o.contest === 'lose' ? '<span class="dl-tag bad">同景相争，不敌：折半</span>' : '';
    const tags = e.tags.map(t => this.tagHtml(t)).join('');
    if (!this.st.duelDetail) { const d = o.you - o.him, hot = e.tags.filter(t => HOT[t.id] || t.id.startsWith('combo:') || t.id === 'theme').slice(-2).map(t => this.tagHtml(t).replace(/ (墨|势)\+[\d.]+/g, '')).join(''); const k0 = o.contest && CATS[e.cat]; this.prev.innerHTML = `<div class="dl-say">${k0 ? `都写“${k0}”，<b>${o.contest === 'win' ? '他那句作废' : '你这句折半'}</b>` : `这一句 <b>${d >= 20 ? '压他一头' : d >= 4 ? '比他高' : d > -4 ? '与他相当' : '不及他'}</b>`}</div><div class="dl-tags">${k0 ? `<span class="dl-tag${o.contest === 'win' ? ' hot' : ''}">${this.edge(e, o.contest)}</span>` : ''}${hot || (k0 ? '' : '<span class="dl-tag">平平一句</span>')}</div>${this.src(this.sel)}${this.stillBar()}`; return; }
    this.prev.innerHTML = `<div class="dl-eq"><span>墨</span><b class="ink">${e.ink}</b><span>× 势</span><b class="mom">${e.mom}</b><span>=</span><b class="sum">${o.you}${un ? '+' : ''}</b><span class="vs">　他 ${o.him}</span></div><div class="dl-tags">${ct}${tags}${ab && !tags.includes(ABILITIES[ab][0]) ? `<span class="dl-tag" style="background:none;opacity:.85">${ABILITIES[ab][0]}：${ABILITIES[ab][1]}</span>` : ''}${tags || ab || ct ? '' : '<span class="dl-tag">平平一句</span>'}</div>${this.src(this.sel)}${this.stillBar()}`;
  }
  /** 同写一景，凭什么分高下：带锋芒的直接赢，不然比分 */
  edge(e, c) { const h = this.core.cur, f = (l) => CARDS[l?.id]?.ab === 'fengmang'; return f(e) !== f(h) ? `“${CARDS[(f(e) ? e : h).id].name}”有锋芒，不比也赢` : c === 'win' ? '你的分高' : '他的分高'; }
  /** 一句落定的账：全用结算出来的数 */
  settle(ev) { const a = ev.line.score, b = this.core.cur?.score ?? 0, d = ev.delta; return `你 ${a}${ev.contest === 'lose' ? `，折半剩 ${ev.you}` : ''}　他 ${b}${ev.contest === 'win' ? '，作废' : ''}　<b class="${d < 0 ? 'lo' : ''}">${d > 0 ? '你多 ' + d : d < 0 ? '他多 ' + -d : '打平'}</b>`; }
  src(id) { const a = ALLUSION[id]; return a ? `<div class="dl-src">${CARDS[id].name}：典出${a[0]}“${a[1]}”</div>` : ''; }
  bark(k, ms = 2600) { const L = (BARK[this.id] || {})[k]; if (!L) return; (this.bk ||= {})[k] = ((this.bk[k] ?? -1) + 1) % L.length; this.speak(L[this.bk[k]], ms); }
  streak(n) { const e = this.el.querySelector('.dl-streak'); e.classList.toggle('on', n >= 2); if (n < 2) return; e.firstChild.textContent = '×' + n; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  stillBar() { return this.opp.quirk === 'silence' && !this.core.you.still ? '<div class="dl-still"><i></i></div>' : ''; }
  markHand() {
    [...this.hand.children].forEach((e, i) => { const c = this.cards[i]; if (!c) return; const p = this.core.preview(c.id), h = [];
      for (const t of p.tags) { if (HOT[t.id]) h.push(`<s>${t.label}</s>`); if (t.id.startsWith('combo:')) h.push(`<s class="eye">${this.knows(t.id.slice(6)) ? t.label : '诗眼？'}</s>`); }
      if (p.out.contest === 'win') h.unshift('<s>夺景</s>'); if (p.out.contest === 'lose') h.push('<s class="bad">不敌</s>');
      if (h.length > 2) { const eye = h.find(x => x.includes('eye')); h.splice(0, h.length, ...(eye ? [eye, h.find(x => x !== eye)] : h.slice(0, 2))); }
      e.querySelector('.hot').innerHTML = h.join(''); e.classList.toggle('glow', p.linked); });
  }
  wineUI() {
    const s = this.core.you, r = this.core.risk(); this.el.dataset.drunk = s.drunk; this.cup.set(s.drunk / 6, .0);
    this.wine.querySelector('span').innerHTML = `${DRUNK_NAME[s.drunk]}${r > 0 ? `　<span class="rk">醉倒 ${Math.round(r * 100)}%</span>` : ''}<br>饮 · <b>换牌 势+½</b>`;
    this.wine.hidden = this.id === 'tutorial' && this.core.no < 2; this.wine.style.display = this.wine.hidden ? 'none' : ''; this.blank.hidden = this.opp.quirk !== 'silence'; this.blank.disabled = this.core.blankUsed || s.lines.length === 0;
  }
  // 等你出手
  playerAction() {
    return new Promise(res => {
      this.canHurry = this.hurry = false; this.stick = false; this.sel = null; const t0 = this.moved = performance.now(); let idle = false;
      this.act = a => { this.act = null; clearInterval(iv); this.go.disabled = true; this.wine.disabled = this.blank.disabled = true; this.hand.classList.add('lock'); [...this.hand.children].forEach(e => e.classList.remove('bounce')); res(a); };
      this.hand.classList.remove('lock'); this.wine.disabled = false; this.wineUI(); this.hints(); this.showPreview(); this.markHand();
      if (this.rig) { const w = this.rig; [...this.hand.children].forEach((e, i) => { if (w(this.core.preview(this.cards[i].id))) e.classList.add('bounce'); }); this.rig = null; }
      const iv = setInterval(() => {
        if (this.dead) return clearInterval(iv); const now = performance.now(); if (this.el.querySelector('.dl-over')) { this.moved = now; return; }
        if (!idle && now - t0 > 26000) { idle = true; this.say('idle'); }
        if (this.opp.quirk === 'silence' && !this.core.you.still) { const k = Math.min(1, (now - this.moved) / 3200), b = this.prev.querySelector('.dl-still i'); if (b) b.style.width = k * 100 + '%'; if (k >= 1) { this.core.you.still = true; this.sfx('still'); this.pl.play(5, .5); this.showPreview(); this.toast('入静　势 +½'); } }
      }, 80);
    });
  }
  toast(t) { const e = el('dl-ban quiet', `<div class="bar"></div><h2>${t}</h2>`); this.stage.append(e); setTimeout(() => e.animate([{ opacity: 1 }, { opacity: 0 }], 300).onfinish = () => e.remove(), 900 * this.speed); }
  async banner(name, sub, step) {
    const f = el('dl-flash'); this.el.append(f); setTimeout(() => f.remove(), 420); const e = el('dl-ban', `<div class="bar"></div><h2>${[...name].map((c, i) => `<span style="animation-delay:${i * 70 * this.speed}ms">${c}</span>`).join('')}</h2>${sub ? `<p>${sub}</p>` : ''}`);
    this.el.append(e); this.pl.chord(step); this.sfx('combo'); const b = this.el.getBoundingClientRect(); this.fx.gold(b.width / 2, b.height * .42, 46, 1.4); this.shake(9); await this.wait(1050); e.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(-6%)' }], 160).onfinish = () => e.remove(); await this.wait(150);
  }
  shake(a) { this.stage.animate([{ transform: 'none' }, { transform: `translate(${a}px,${-a * .5}px)` }, { transform: `translate(${-a * .7}px,${a * .4}px)` }, { transform: `translate(${a * .3}px,0)` }, { transform: 'none' }], { duration: 260 }); }
  async write(col, text, ms = 78, cls = '') {
    const v = col.querySelector('.dl-verse'); v.className = 'dl-verse ' + cls; v.innerHTML = [...text].map(c => `<span>${c}</span>`).join(''); this.sfx('brush');
    for (const s of v.children) { void s.offsetWidth; s.classList.add('on'); if (ms > 60) { const [x, y] = this.center(s); this.fx.ink(x, y, 3, .5); } await this.wait(ms); }
  }
  foot(col, e, score) { const k = CARDS[e.id]; col.querySelector('.ft').innerHTML = `<span class="pt">${score}</span><span class="tg">${e.mood ? dot(e.mood) : ''}${e.cat ? catDot(e.cat) : ''}</span>`; col.classList.add('done'); if (k) col.title = k.name; }

  // ---------- 一局 ----------
  async run() {
    const o = this.opp; const own = (this.st.images || []).filter(i => CARDS[i]); let ids = Array.isArray(this.st.duelDeck) ? this.st.duelDeck.filter(i => own.includes(i)) : []; if (ids.length < 8 || (ids.length < 12 && own.length > 12 && !this.st.duelDeckManual)) ids = autoDeck(own);
    this.ids = ids; if (!this.opts.skipIntro) { await this.intro(own); if (!this.st.duelTaught && !this.coop) await this.teach(); }
    const lv = this.game?.settings?.duel, D = { easy: [-6, -.25], hard: [3, .15] }[lv] || [0, 0]; this.core = new DuelCore({ opp: { ...o, flat: (o.flat || 0) + D[0], skill: Math.max(0, Math.min(1, (o.skill ?? .5) + D[1])) }, deck: fillDeck(this.ids), heart: this.st.heart, owned: own }); if (this.opts.debug) window.__duel = this;
    let r;
    do { await this.poem(); r = await this.closePoem(); } while (!r.over);
    await this.finish(r); return { result: r.result, poems: this.poemsOut, combos: [...this.found], stars: this.stars };
  }
  intro(own) {
    return new Promise(res => {
      const o = this.opp, e = el('dl-intro', `<div class="pf"></div><div class="tx"><div class="ep">${o.tag}</div><h1>${o.name}</h1><div class="ru">${o.rule}</div><div class="stk">${STAKE[this.id] || ''}</div><div class="how"><span><u>★</u>写完</span><span><u>★★</u>赢他</span><span><u>★★★</u>赢他，还写出两处诗眼</span></div><div class="row"><button class="dl-btn main">开席</button>${own.length > 12 ? '<button class="dl-btn ghost dk">理诗囊</button>' : ''}</div></div>`);
      const f = this.face.cloneNode(true); e.querySelector('.pf').append(f); const src = this.face; setTimeout(() => { if (e.isConnected && src.querySelector('img') && !f.querySelector('img')) f.innerHTML = src.innerHTML; }, 500);
      this.el.append(e); this.sfx('duel_start'); this.pl.chord(0); e.querySelector('.main').onclick = () => { e.remove(); res(); }; const dk = e.querySelector('.dk'); if (dk) dk.onclick = () => this.deckUI(own);
    });
  }
  /** 头一回只讲三句：点牌、落笔、怎么算赢；承转合轮到那一句再讲。full：“？”里从头讲一遍，四步全摆出来 */
  teach(full) {
    return new Promise((res) => {
      if (!full) { this.st.duelTaught = 1; const e = el('dl-over', `<div class="sheet dl-card-ui dl-teach short"><h3>怎么斗诗</h3><div class="b"><p>他出一句，你点一张牌，看它接成什么，再落笔。</p><p>四句成一首。</p><p>最上头那一条，<b class="r">红的是你</b>，蓝的是他。写完谁长，谁赢。</p><p class="nt">怎么接分高，写到那一句再说。输了，故事照样往下走。</p><div class="row"><button class="dl-btn main" data-close>知道了</button></div></div></div>`), b = e.querySelector('.main'); this.el.append(e); b.onclick = () => { this.sfx('card'); e.remove(); res(); }; b.focus({ preventScroll: true }); return; }
      this.st.duelTaught = 1; const S = [['gudeng', '起', '随便出'], ['gusong', '承', '同颜色'], ['ziyan', '转', '换颜色'], ['hujiu', '合', '同一种景']], sc = ['', '分翻一番', '分翻一番', '翻一番半'];
      const e = el('dl-over', `<div class="sheet dl-card-ui dl-teach"><h3>怎么斗诗</h3><div class="a"><p>他写一句，你出一张牌接一句。四句成一首。</p><div class="tw"><div class="one"></div><ul><li><b class="m">静</b>颜色块上的字，叫<b>情</b>。有豪、情、静、奇四种，看颜色就行。</li><li><b class="k">人</b>底下的小字，叫<b>景</b>。有天、水、山、木、人五种。</li></ul></div></div><div class="b"><p>一首诗里，后三句这样接，分就高：</p><div class="fo">${S.map(([id, n, t], i) => `<div><i>${n}</i><div class="c" data-id="${id}"></div><b>${t}</b><small>${sc[i] || '　'}</small></div>`).join('')}</div><p>最上头那一条，<b class="r">红的是你</b>，蓝的是他。谁的句子分高，谁那边就长一截。写完谁长，谁赢。</p><p class="nt">接不上也能出，只是分低。输了，故事照样往下走。</p><div class="row"><button class="dl-btn main" data-close>知道了</button></div></div></div>`);
      const put = (q, id) => { const c = this.cardEl({ id }); c.disabled = true; c.querySelector('.hot')?.replaceChildren(); q.append(c); }; put(e.querySelector('.one'), 'gudeng'); e.querySelectorAll('.fo .c').forEach((q) => put(q, q.dataset.id));
      this.el.append(e); e.querySelector('.main').onclick = () => { this.sfx('card'); e.remove(); res(); }; e.querySelector('.main').focus({ preventScroll: true });
    });
  }
  deckUI(own) {
    const set = new Set(this.ids), e = el('dl-over', `<div class="sheet dl-card-ui"><h3>诗囊</h3><p>带八到十二张上席。同情成气脉，同景起回响；有些意象天生一对。　<b class="n"></b></p><div class="dl-deck"></div><div class="row"><button class="dl-btn main" data-close>系好</button><button class="dl-btn ghost au">替我理</button></div></div>`), g = e.querySelector('.dl-deck'), n = e.querySelector('.n'), ok = e.querySelector('.main');
    const up = () => { n.textContent = `${set.size} / 12`; ok.disabled = set.size < 8; ok.style.opacity = set.size < 8 ? .4 : 1; [...g.children].forEach(c => c.classList.toggle('pick', set.has(c.dataset.id))); };
    [...own].sort((a, b) => CARDS[a].mood < CARDS[b].mood ? -1 : 1).forEach(id => { const c = this.cardEl({ id }); c.onclick = () => { set.has(id) ? set.delete(id) : set.size < 12 && set.add(id); this.st.duelDeckManual = true; up(); }; const ab = CARDS[id].ab; if (ab) c.title = ABILITIES[ab].join('：'); g.append(c); });
    e.querySelector('.au').onclick = () => { set.clear(); autoDeck(own).forEach(i => set.add(i)); this.st.duelDeckManual = false; up(); }; ok.onclick = () => { if (set.size < 8) return; this.ids = [...set]; this.st.duelDeck = this.ids; e.remove(); }; up(); this.el.append(e);
  }
  async poem() {
    const c = this.core, tut = this.id === 'tutorial'; this.canHurry = true; this.hurry = false; const had = new Set(c.you.hand); c.startPoem(); this.rhyme = this.rhymes[(c.no - 1) % 3];
    if (tut && c.no === 1) this.rigStart();
    this.himCols.concat(this.youCols).forEach(x => { x.className = 'dl-col'; x.querySelector('.dl-verse').innerHTML = x.querySelector('.ft').innerHTML = x.querySelector('small').textContent = ''; }); this.hints();
    this.el.querySelector('.no').textContent = c.poems > 2 && c.no === 3 ? '末首' : NUM[c.no] + `　共${'零一二三'[c.poems]}首`; this.renderHand(c.you.hand, c.no === 1 ? true : c.you.hand.filter(x => !had.has(x))); this.hand.classList.add('lock'); this.wineUI(); this.sfx('deal');
    if (c.phase) { this.baseFace = ['normal', 'laugh', 'drunk'][c.no - 1]; this.setFace(this.baseFace); await this.banner(c.phase.name, c.phase.sub + `　押“${RHYMES[this.rhyme]}”韵`, c.no * 2); } else { this.toast(NUM[c.no] + `　押“${RHYMES[this.rhyme]}”韵`); await this.wait(700); }
    this.theme = tut ? null : await this.askTheme(); c.you.theme = this.theme ? THEMES[this.theme] : null; this.themeUI();
    if (c.no === 1) this.say('start'); if (tut && c.no === 2) this.speak('这回有酒了。喝一口，牌全换，下一句更有劲。<b>别贪杯。</b>', 6500);
    for (let p = 0; p < 4; p++) await this.exchange(p);
  }
  // 教学局：保证手里有可用的牌
  rigStart() { const c = this.core.you, all = [...c.hand, ...c.pile], take = id => { const i = all.findIndex(x => x.id === id); return i < 0 ? null : all.splice(i, 1)[0]; }; const h = ['gudeng', 'gusong', 'hujiu', 'mingyue', 'ziyan'].map(take).filter(Boolean); while (h.length < 5) h.push(all.shift()); c.hand = h; c.pile = all; }
  ensure(test) { const s = this.core.you; if (s.hand.some(x => test(CARDS[x.id]))) return; const i = s.pile.findIndex(x => test(CARDS[x.id])); if (i < 0) return; const j = s.hand.length - 1, t = s.hand[j]; s.hand[j] = s.pile[i]; s.pile[i] = t; }
  async exchange(p) {
    const c = this.core, tut = this.id === 'tutorial' && c.no === 1; this.canHurry = true;
    if (this.opp.quirk === 'joke' && (p === 2 || (p === 0 && c.no > 1))) await this.joke();
    if (tut && p === 1) this.ensure(k => k.mood === c.you.lines[0].mood); if (tut && p === 3) this.ensure(k => k.cat === c.you.lines[0].cat);
    // 他先落笔
    const t = c.oppTurn(), col = this.himCols[p]; if (p === 3 && c.no === c.poems) { const b = Math.round(c.bar); this.toast(b < 0 ? '末一句　还差他 ' + -b : b > 0 ? '末一句　你领先 ' + b : '末一句　平'); this.bark('last'); this.pl.chord(3); await this.wait(700); } col.classList.add('now'); this.renderHand(c.you.hand, this.fresh || []); this.fresh = null; this.hand.classList.add('lock');
    if (t.drank) { this.sfx('drink'); const [x, y] = this.center(this.oppEl); this.fx.wine(x, y * .9, 14); if (Math.random() < .5) this.say('drank', 1800); if (this.id !== 'libai') this.setFace('drunk', 1500); await this.wait(260); }
    if (t.slept) { (this.himL ||= [])[p] = this.pen('sleep', p); this.setFace('drunk', 3000); this.say('slept', 2600); await this.write(col, this.himL[p], 90); }
    else if (t.blank) { (this.himL ||= [])[p] = '（空着）'; col.querySelector('.dl-verse').innerHTML = '<i class="dl-blankdot"></i>'; this.speak('……', 1500); await this.wait(700); }
    else { if (t.line.tags.some(x => x.id === 'surge')) this.shake(5); await this.write(col, this.himText(t.line, p), 62); }
    this.foot(col, t.line, t.line.score); col.classList.remove('now');
    if (t.line.combos.length) { const k = t.line.combos[0]; const b = el('dl-hisc', COMBOS[k].name); this.el.querySelector('.dl-scroll.him').append(b); setTimeout(() => b.remove(), 1800 * this.speed); const [x, y] = this.center(col); this.fx.gold(x, y, 14, .7, ['#cfe3ea', '#8fb3c2', '#e8c06a']); this.sfx('combo_him'); this.pl.play(2, .6); await this.wait(350); }
    const m = c.morph(); if (m) { const e = this.hand.children[m.i]; if (e) { const [x, y] = this.center(e); this.fx.wine(x, y, 20); this.sfx('morph'); } this.renderHand(c.you.hand); this.float(m.i, CARDS[m.from].name + '……变成了' + CARDS[m.to].name); await this.wait(350); }
    if (tut) { const l0 = c.you.lines[0], m0 = l0?.mood && MOODS[l0.mood].name, k0 = l0?.cat && CATS[l0.cat], say = ['随手来。哪张顺眼，出哪张。', `接住上一句的气：再出一张<b>“${m0}”</b>。看牌上的颜色块，跳着的那张就是。`, '别顺着走！<b>换个颜色</b>，诗才有陡坡。', `回头看一眼起句，写的是<b>“${k0}”</b>。牌底下的小字也是“${k0}”的，再来一句，诗就圆了。`][p]; this.speak(say, 0); this.rig = [null, e => e.tags.some(x => x.id === 'qimai'), e => e.tags.some(x => x.id === 'qifeng'), e => e.tags.some(x => x.id === 'huixiang')][p]; }
    // 你
    for (;;) {
      const a = await this.playerAction(); this.canHurry = false; if (a.quit) throw a;
      if (a.drink) {
        const [x, y] = this.center(this.wine.querySelector('canvas')); this.sfx('drink'); this.fx.wine(x, y, 22); this.cup.set(c.you.drunk / 6, 3.2); const r = c.drink();
        if (r.bust) { this.sfx('sleep'); this.say('bust'); this.setFace('laugh', 2400); this.toast('醉倒'); this.renderHand(c.you.hand); this.hand.classList.add('lock'); await this.wait(900); this.wineUI(); await this.resolve('sleep', p); break; }
        if (Math.random() < .45 || c.you.cups === 1 && c.you.drunk === 1) this.say('drink', 2200); this.renderHand(c.you.hand, true); this.cup.v += 2; await this.wait(420); continue;
      }
      await this.resolve(a.play, p); break;
    }
  }
  /** 立意：三选一。同一局里不重样 */
  askTheme() {
    const used = this.themes ||= [], pool = Object.keys(THEMES).filter(k => !used.includes(k)).sort(() => Math.random() - .5).slice(0, 3);
    return new Promise(res => {
      const e = el('dl-over dl-yi', `<div class="sheet dl-card-ui"><h3>这一首，想说什么？</h3><div class="yl">${pool.map((k, i) => `<button class="yb${i ? '' : ' main'}" data-k="${k}"><b>${THEMES[k].name}</b><span>${THEMES[k].ask}</span><small>宜${THEMES[k].moods.map(dot).join('')}</small></button>`).join('')}</div><p class="nt">先定意思，再挑意象。末句会往这里收。</p></div>`); this.el.append(e); this.hand.classList.add('lock');
      e.querySelectorAll('.yb').forEach(b => b.onclick = () => { used.push(b.dataset.k); this.sfx('brush'); e.remove(); res(b.dataset.k); });
    });
  }
  themeUI() { let t = this.el.querySelector('.dl-ti'); if (!t) { t = el('dl-ti'); this.el.querySelector('.dl-scroll.you').append(t); } t.textContent = this.theme ? THEMES[this.theme].name : ''; t.hidden = !this.theme; }
  /** 这张牌在这一句能写的全部句子；末句先往题意上收 */
  options(id, p, who) { const a = linesFor(id, p, this.rhyme, who), t = !who && p === 3 && this.theme && endLine(this.theme, CARDS[id]?.cat, this.rhyme); return t ? [t, ...a] : a; }
  // 这张牌落在第 p 句写什么：先挑写得最少的；没落笔之前每次问都一样。写下去才记一笔（跨局、随存档）
  verse(id, p, who) { const a = this.options(id, p, who), n = (t) => this.st.duelUsed[t] || 0, o = (i) => (i + this.salt) % a.length, lead = who || (p === 3 && this.theme); return a.map((t, i) => [t, n(t), lead && i === 0 ? -1 : o(i)]).sort((x, y) => x[1] - y[1] || x[2] - y[2])[0][0]; }
  pen(id, p, who) { const t = this.verse(id, p, who); if (!who && !this.st.duelUsed[t]) this.fresh_ = (this.fresh_ || 0) + 1; this.st.duelUsed[t] = (this.st.duelUsed[t] || 0) + 1; return t; }
  himText(e, p) { return (this.himL ||= [])[p] = this.pen(e.id, p, this.opp.voice); }
  float(i, t) { const e = el('dl-shout', t); const [x, , r] = this.center(this.hand.children[i] || this.hand); e.style.left = Math.max(10, x - 70) + 'px'; e.style.top = (r.top - this.el.getBoundingClientRect().top - 46) + 'px'; this.el.append(e); setTimeout(() => e.remove(), 2400); }
  // 落笔结算：飞牌 → 写字 → 逐条加成 → 拍板 → 人心移动
  async resolve(id, p) {
    const c = this.core, col = this.youCols[p]; const before = new Set(c.you.hand), card = this.hand.querySelector(`[data-id="${id}"]`), ev = c.play(id), e = ev.line; this.fresh = c.you.hand.filter(x => !before.has(x));
    const v = col.querySelector('.dl-verse'); v.innerHTML = ''; v.className = 'dl-verse'; const [tx, ty] = this.center(v);
    if (card) { const [x, y] = this.center(card); this.sfx('card'); card.style.zIndex = 30; const an = card.animate([{ transform: getComputedStyle(card).transform }, { transform: `translate(${(tx - x) * .55}px,${(ty - y) * .8 - 30}px) scale(1.12) rotate(-5deg)`, offset: .6 }, { transform: `translate(${tx - x}px,${ty - y}px) scale(.42) rotate(3deg)`, opacity: .25 }], { duration: 300 * this.speed, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }); this.hand.style.zIndex = 21; await this.wait(290); an.commitStyles?.(); card.style.visibility = 'hidden'; this.hand.style.zIndex = ''; }
    this.fx.ink(tx, ty, 20, 1.1); this.sfx('ink'); this.shake(3); this.canHurry = true;
    if (id === 'liubai') { v.innerHTML = '<i class="dl-blankdot"></i>'; await this.wait(700); } else await this.write(col, this.mineL[p] = this.pen(id, p), 66);
    // 逐条加成
    let ink = e.base, mom = 1, step = Math.max(0, c.you.streak - 1); const box = this.prev; box.innerHTML = `<div class="dl-eq"><span>墨</span><b class="ink">${ink}</b><span>× 势</span><b class="mom">${mom}</b><span>=</span><b class="sum">${Math.round(ink)}</b></div><div class="dl-tags"></div>`; const B = k => box.querySelector('.' + k), bump = n => { n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); };
    if (id === 'sleep') box.innerHTML = '<div>伏案睡去，此句不计</div>';
    else for (const t of e.tags) {
      ink += t.ink; mom = Math.round((mom + t.mom) * 10) / 10; if (!t.label) { B('ink').textContent = ink; B('sum').textContent = Math.round(ink * mom); continue; }
      const k = t.id.startsWith('combo:') ? t.id.slice(6) : null; if (k) { const first = !this.knows(k); this.found.add(k); if (first) { this.st.combos.push(k); this.newCombos.push(k); } v.classList.add('gold'); await this.banner(COMBOS[k].name, first ? '初得诗眼 · ' + COMBOS[k].hint : '', step); }
      B('dl-tags').insertAdjacentHTML('beforeend', this.tagHtml(t).replace('dl-tag', 'dl-tag pop')); if (t.ink) { B('ink').textContent = ink; bump(B('ink')); } if (t.mom) { B('mom').textContent = mom; bump(B('mom')); } B('sum').textContent = Math.round(ink * mom); bump(B('sum'));
      this.pl.play(step++, HOT[t.id] ? 1 : .6); if (HOT[t.id]) { this.sfx('chain'); this.fx.gold(tx, ty, 12, .7); if (t.id === 'qimai' || t.id === 'huixiang') this.link(p, t.id === 'qimai' ? p - 1 : 0); } await this.wait(HOT[t.id] ? 250 : 150);
    }
    this.foot(col, e, ev.you); const big = ev.you >= 42;
    if (big) { await this.wait(110); this.fx.gold(tx, ty, 40, 1.3); this.shake(8); this.sfx('hit'); }
    const hc = this.himCols[p];
    if (ev.contest === 'win') { hc.classList.add('void'); hc.querySelector('.pt').textContent = '夺'; this.sfx('steal'); const [hx, hy] = this.center(hc); this.fx.ink(hx, hy, 24, 1.2); this.once('contest', '同写一景，<b>高者夺景</b>，低的那句作废。') || (Math.random() < .7 && this.say('win')); await this.wait(260); }
    else if (ev.contest === 'lose') { B('dl-tags')?.insertAdjacentHTML('beforeend', '<span class="dl-tag bad pop">不敌，折半</span>'); this.once('contest', /锋芒/.test(this.edge(e, 'lose')) ? '同写一景，本该比高低。他那张带<b>锋芒</b>，不比也赢，你这句折半。' : '同写一景，<b>高者夺景</b>，低的那句折半。') || (Math.random() < .7 && this.say('lose')); await this.wait(260); }
    // 人心
    const kn = this.el.querySelector('.knob'), [kx, ky] = this.center(kn); if (ev.delta) { if (ev.delta > 0) this.fx.stream(tx, ty, kx, ky, Math.min(34, 6 + ev.delta), '#ffb25e'); else { const [hx, hy] = this.center(hc); this.fx.stream(hx, hy, kx, ky, Math.min(34, 6 - ev.delta), '#a9c6d4'); } await this.wait(330); }
    this.setBar(ev.bar, c.max); this.sfx(ev.delta >= 0 ? 'tug_up' : 'tug_down');
    if (ev.delta >= 20) { this.react('hit'); this.setFace('surprise', 1900); if (!ev.contest && Math.random() < .65) this.say('youBig'); if (this.id === 'libai') this.crowd(); } else if (ev.delta <= -16) { this.react('cheer'); this.setFace('laugh', 1900); if (!ev.contest && Math.random() < .6) this.say('hisBig'); }
    if (id === 'liubai' && Math.random() < .8) this.say('blank');
    if (ev.penalty) { await this.wait(350); this.toast(ev.penalty === 'you' ? '罚酒一杯' : '他自罚一碗'); this.say(ev.penalty === 'you' ? 'penalty' : 'himPen'); const [wx, wy] = this.center(ev.penalty === 'you' ? this.wine : this.oppEl); this.fx.wine(wx, wy, 24); this.sfx('drink'); if (ev.penalty === 'you') this.cup.set(c.you.drunk / 6, 3); await this.wait(550); }
    { const n = c.you.streak || 0; this.streak(n); this.best = Math.max(this.best || 0, n); if (!ev.contest && !ev.penalty && id !== 'sleep' && this.id !== 'tutorial') { if (n >= 3 && n % 2) { this.bark('streak'); this.setFace('surprise', 1800); } else if (p === 1 && Math.abs(ev.bar) > c.max * .3) this.bark(ev.bar > 0 ? 'ahead' : 'lead'); } }
    this.last = id === 'sleep' ? '' : this.settle(ev); if (!this.st.duelDetail && this.last) { box.innerHTML = `<div class="dl-last now">${this.last}</div>${ev.contest ? `<div class="dl-tags"><span class="dl-tag">都写“${CATS[e.cat]}”　${this.edge(e, ev.contest)}</span></div>` : ''}`; await this.wait(this.id === 'tutorial' && c.no === 1 ? 1100 : 420); }
    await this.wait(480); this.wineUI(); this.hints();
  }
  once(k, t) { this.st.duelTips ||= {}; if (this.st.duelTips[k]) return false; this.st.duelTips[k] = 1; this.speak(t, 4200); return true; }
  link(a, b) { const [x, y] = this.center(this.youCols[a].querySelector('.dl-verse')), [u, w] = this.center(this.youCols[b].querySelector('.dl-verse')); this.fx.stream(x, y, u, w, 16, '#ff9a4a'); this.youCols[b].querySelector('.dl-verse').animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 12px #ff9a4a)', color: '#a83320' }, { filter: 'none' }], 520); }
  crowd() { const [w, t] = pick(this.opp.crowd), e = el('dl-shout', `<em>${w}</em>${t}`); e.style.left = 30 + Math.random() * 34 + '%'; e.style.top = 58 + Math.random() * 8 + '%'; this.el.append(e); setTimeout(() => e.remove(), 2400); this.sfx('cheer'); }
  joke() {
    const o = this.opp; let i; do i = Math.floor(Math.random() * o.jokes.length); while (this.jk?.has(i) && this.jk.size < o.jokes.length); (this.jk ||= new Set).add(i); this.setFace('laugh'); this.sfx('laugh');
    return new Promise(res => {
      const e = el('dl-over', `<div class="sheet dl-card-ui" style="width:min(560px,92vw)"><h3>贺监搁下笔，要讲笑话</h3><p style="font-size:1.2em">“${o.jokes[i]}”</p><div class="row"><button class="dl-btn main">笑出声</button><button class="dl-btn ghost">忍住</button></div><p style="font-size:.86em;color:#6b5539">笑：下一句势 +½，但一张牌会被笑飞　　忍：下一句墨 +5</p></div>`); this.el.append(e);
      const done = async l => { e.remove(); const r = this.core.joke(l); this.speak(pick(l ? o.laugh : o.hold), 2200); if (l) { this.shake(6); this.renderHand(this.core.you.hand, this.core.you.hand.slice(-1)); } this.setFace(l ? 'laugh' : 'sad', 1600); await this.wait(420); res(r); };
      e.querySelector('.main').onclick = () => done(true); e.querySelector('.ghost').onclick = () => done(false);
    });
  }
  // ---------- 成诗 ----------
  title(cards) {
    const c = cards.map(x => CARDS[x]).filter(Boolean); if (!c.length) return '醉中作'; const n = i => (c[i] || c[0]).name, cnt = {}; c.forEach(x => cnt[x.mood] = (cnt[x.mood] || 0) + 1); const m = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const T = [`${n(0)}`, `题${n(0)}`, `${n(0)}${n(c.length - 1)}`, `见${n(2)}有作`, { hao: `${n(0)}歌`, qing: `${n(0)}有怀`, jing: `夜对${n(0)}`, qi: `梦${n(0)}` }[m], { hao: `醉题${n(3)}`, qing: `寄${n(3)}`, jing: `独坐见${n(3)}`, qi: `${n(3)}异闻` }[m]].filter(t => !this.used.has(t)); const t = pick(T.length ? T : ['无题']); this.used.add(t); return t;
  }
  comment(ctx) {
    const E = this.opp.end, ok = E.filter(x => x.k === 'any' || (x.k === 'low' && ctx.low) || (x.k === 'high' && ctx.high) || (x.k === 'sleep' && ctx.sleep) || (x.k === 'blank' && ctx.blank) || x.k === 'mood:' + ctx.mood || (x.k.startsWith('combo:') && ctx.combos.includes(x.k.slice(6)))); const w = k => k === 'sleep' ? 9 : k === 'blank' ? 7 : k.startsWith('combo') ? 8 : k === 'high' ? 5 : k === 'low' ? 6 : k.startsWith('mood') ? 4 : 1;
    this.cmUsed ||= new Set; const f = ok.filter(x => !this.cmUsed.has(x.t)).sort((a, b) => w(b.k) + Math.random() * 3 - w(a.k) - Math.random() * 3)[0] || ok[0]; this.cmUsed.add(f.t); return f.t;
  }
  makePoem(L, score, texts) {
    const cards = L.map(l => l.id), lines = texts || L.map((l, i) => l.id === 'liubai' ? BLANK : this.mineL[i] || this.verse(l.id, i)); const p = { title: this.title(cards), lines, cards, score }; this.poemsOut.push(p); (this.rec ||= []).push({ p, him: (this.himL || []).slice(0, 4), hc: this.core?.him?.lines?.map((l) => l.id) || [] }); this.himL = []; this.mineL = [];
    return p;
  }
  poemSheet(p, side, btn = '续下去', rev) {
    const nm = [...(this.st.player?.name || '无名')].slice(0, 4), s = nm.length === 3 ? [...nm, '印'] : nm.length === 1 ? nm : nm;
    const e = el('dl-over', `<div class="sheet dl-done"><div class="top"><div class="tt">${esc(p.title)}</div><div class="vv">${p.lines.map((l, i) => `<div style="animation-delay:${(.35 + i * .42) * this.speed}s;animation-duration:${.55 * this.speed}s">${l === BLANK ? '<span style="opacity:.3">　○</span>' : l}</div>`).join('')}</div><div class="dl-seal ${s.length === 1 ? 'one' : ''}" style="animation-delay:${2.3 * this.speed}s">${s.map(c => `<span>${esc(c)}</span>`).join('')}</div></div><div class="dl-side">${side}<div class="row">${rev ? '<button class="dl-btn ghost rv">推敲一句</button>' : ''}<button class="dl-btn main">${btn}</button></div></div></div>`); if (rev) e.querySelector('.rv').onclick = () => rev(e);
    this.el.append(e); this.sfx('scroll'); setTimeout(() => !this.dead && this.sfx('seal'), 2350 * this.speed); return new Promise(r => e.querySelector('.main').onclick = () => { e.remove(); r(); });
  }
  /** 推敲：点一句，换一种写法，或自己写五个字。一首只改一处 */
  revise(e, p, L) {
    const D = e.querySelector('.dl-done'), vs = [...D.querySelectorAll('.vv>div')], box = e.querySelector('.cm'); if (D.classList.contains('rev')) return; D.classList.add('rev'); const rv = e.querySelector('.rv'); rv.disabled = true; const old = box.innerHTML; box.innerHTML = '<em>推敲</em>点一句，改它。只改这一处。';
    const done = () => { D.classList.remove('rev'); vs.forEach(v => { v.onclick = null; v.removeAttribute('role'); v.removeAttribute('tabindex'); v.onkeydown = null; }); };
    vs.forEach((v, i) => { if (!L[i] || p.lines[i] === BLANK || L[i].id === 'sleep') { v.classList.add('no'); return; } v.setAttribute('role', 'button'); v.tabIndex = 0; v.onkeydown = ev => { if (ev.key === 'Enter') v.click(); }; v.onclick = () => {
      const now = p.lines[i], opt = [...new Set([...this.options(L[i].id, i), ...(i === 1 ? linkLines(L[i].cat, this.rhyme) : [])])].filter(t => t !== now).slice(0, 4), foot = i % 2 ? `末字押“${RHYMES[this.rhyme]}”韵：${[...RHYME_CHARS[this.rhyme]].slice(0, 12).join(' ')} …` : '这一句不用押韵。';
      const w = el('dl-over', `<div class="sheet dl-card-ui dl-rv"><h3>${POS[i]}句 · 推敲</h3><p class="was">原句　${esc(now)}</p><div class="ol">${opt.map(t => `<button>${esc(t)}</button>`).join('')}</div><label>自己写五个字<input maxlength="5" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${esc(now)}"></label><p class="nt">${foot}</p><div class="row"><button class="dl-btn main ok" disabled>就用我写的</button><button class="dl-btn ghost" data-close>不改了</button></div></div>`); this.el.append(w);
      const put = (t, own) => { const ok = !(i % 2) || RHYME_CHARS[this.rhyme].includes([...t].at(-1)); p.lines[i] = t; if (own) p.own = i; else this.st.duelUsed[t] = (this.st.duelUsed[t] || 0) + 1; w.remove(); done(); rv.remove(); v.style.animation = 'none'; v.style.clipPath = 'none'; v.textContent = ''; [...t].forEach((c, k) => { const s = document.createElement('span'); s.textContent = c; s.style.cssText = `display:inline-block;animation:dl-slam .3s ${k * .09 * this.speed}s both`; v.append(s); }); this.sfx('brush'); box.innerHTML = ''; box.append(el('', this.opp.name, 'em'), onRevise(this.id, t, own, ok)); };
      const inp = w.querySelector('input'), ok = w.querySelector('.ok'), val = () => [...inp.value.replace(/[^\u3400-\u9fff]/g, '')].slice(0, 5).join(''); let comp = false; inp.addEventListener('compositionstart', () => { comp = true; }); inp.addEventListener('compositionend', () => { comp = false; ok.disabled = [...val()].length !== 5; }); inp.oninput = () => { if (!comp) ok.disabled = [...val()].length !== 5; }; inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter' && !comp && !ok.disabled) ok.click(); if (ev.key === 'Escape') w.remove(); });
      w.querySelectorAll('.ol button').forEach(b => b.onclick = () => put(b.textContent, false)); ok.onclick = () => put(val(), true); w.querySelector('[data-close]').onclick = () => { w.remove(); done(); rv.disabled = false; box.innerHTML = old; };
    }; });
  }
  /** 四样评语 + 点名的好句与松句 */
  verdict(L) {
    const J = judge(L, this.theme, Math.min(4, this.fresh_ || 0)), T = TASTE[this.id]; this.fresh_ = 0; const real = L.map((l, i) => [l, this.mineL[i]]).filter(([l, t]) => t && l.id !== 'sleep' && l.id !== 'liubai').sort((a, b) => b[0].score - a[0].score), fill = (a, t) => pick(a).replace('{l}', `<q>${esc(t)}</q>`).replace(/“<q>|<\/q>”/g, (m) => m[0] === '“' ? '“<q>' : '</q>”');
    const good = J.reduce((a, j) => a + j.v, 0) >= J.length * 2.4, q = T && real.length > 1 ? good ? fill(T.best, real[0][1]) : fill(T.weak, real.at(-1)[1]) : ''; return { html: `<div class="dl-jd">${J.map(j => `<div class="${T?.k === j.k ? 'key' : ''}" title="${T?.k === j.k ? this.opp.name + '最看重这一样' : ''}"><b>${j.n}</b><i>${'●'.repeat(j.v)}<u>${'●'.repeat(4 - j.v)}</u></i><span>${j.t}</span></div>`).join('')}</div>`, q };
  }
  /** 每一句是谁、凭哪张牌写下的 */
  who(L) { return `<div class="dl-who">${L.map(([w, id], i) => `<span class="${w === '你' ? 'me' : ''}"><i>${POS[i]}</i>${w}${CARDS[id] ? ' · ' + CARDS[id].name : id === 'sleep' ? ' · 睡着写的' : id === 'liubai' ? ' · 留白' : ''}</span>`).join('')}</div>`; }
  async closePoem() {
    const c = this.core, r = c.endPoem(), L = c.you.lines, cnt = {}; L.forEach(l => l.mood && (cnt[l.mood] = (cnt[l.mood] || 0) + 1)); const mood = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], combos = L.flatMap(l => l.combos);
    const avg = r.you / 4, cm = this.comment({ low: avg < 17, high: avg > 36, sleep: L.some(l => l.id === 'sleep'), blank: L.some(l => l.id === 'liubai'), mood, combos }); this.bub.classList.remove('on'); this.canHurry = false; await this.wait(350);
    const V = this.verdict(L), p = this.makePoem(L, r.you); if (this.theme) p.theme = this.theme; if (r.over) { this.sfx(r.result === 'win' ? 'win' : 'lose'); if (r.result === 'win') this.fx.petals(this.el.clientWidth); }
    await this.poemSheet(p, `<div><div class="sc">${r.you}<small>　他 ${r.him}</small></div><div class="cbs">${combos.map(k => `<span class="dl-tag eye">${COMBOS[k].name}</span>`).join('')}</div>${V.html}</div><div class="cm"><em>${this.opp.name}</em>${V.q ? V.q + '<br>' : ''}${cm}</div>`, '续下去', e => this.revise(e, p, L)); return r;
  }
  async finish(r) {
    const o = this.opp, w = r.result === 'win', eyes = this.found.size, stars = !w ? 1 : eyes >= 2 ? 3 : 2; this.stars = stars; const ds = this.st.duelStars ||= {}; ds[this.id] = Math.max(ds[this.id] || 0, stars); this.streak(0); this.setFace(w ? 'surprise' : 'laugh');
    const nm = esc(this.st.player?.name || '你'), row = (l, id) => `<div><span>${l === BLANK ? '　○　' : l}</span>${CARDS[id] ? `<em>${CARDS[id].name}</em>` : ''}</div>`, seen = [...new Set((this.rec || []).flatMap((x) => x.p.cards))].filter((x) => ALLUSION[x]);
    const e = el('dl-over', `<div class="sheet dl-card-ui dl-fin"><h3 class="${w ? 'w' : ''}">${r.ko && w ? '满座倾倒' : w ? '你胜一筹' : '他胜一筹'}</h3><div class="dl-stars">${[0, 1, 2].map((i) => `<i class="${i < stars ? 'on' : ''}" style="animation-delay:${(.35 + i * .28) * this.speed}s"></i>`).join('')}</div>
      <p class="sy"><span>${o.name}：</span>${w ? o.win : o.lose}</p><p class="st">诗眼 <b>${eyes}</b>　最长连珠 <b>${this.best || 0}</b>${this.newCombos.length ? `　初得 ${this.newCombos.map(k => `<b>${COMBOS[k].name}</b>`).join('、')}` : ''}</p>
      <div class="dl-book">${(this.rec || []).map((x, i) => `<section><h4>${NUM[i + 1] || ''}　${esc(x.p.title)}</h4><div class="two"><div class="me"><small>${nm} 写</small>${x.p.lines.map((l, k) => row(l, x.p.cards[k])).join('')}</div><div><small>${o.name} 写</small>${x.him.map((l, k) => row(l, x.hc[k])).join('')}</div></div></section>`).join('')}</div>
      <details><summary>这几张牌，原是谁的句子？</summary>${seen.map((x) => `<p><b>${CARDS[x].name}</b>　${ALLUSION[x][0]}“${ALLUSION[x][1]}”。${ALLUSION[x][2]}</p>`).join('')}</details>
      <p class="nt">${NOTE}</p><div class="row" style="justify-content:center"><button class="dl-btn main">收进行卷</button></div></div>`);
    this.el.append(e); this.pl.chord(w ? 5 : 0); for (let i = 0; i < stars; i++) setTimeout(() => !this.dead && this.pl.play(i * 2 + 2, .7), (380 + i * 280) * this.speed); await new Promise(q => e.querySelector('.main').onclick = q); e.remove(); this.el.classList.add('out'); await this.wait(450);
  }
  help() {
    if (this.el.querySelector('.dl-over')) return; const e = el('dl-over', `<div class="sheet dl-card-ui"><h3>席上规矩</h3><p><button class="dl-btn ghost tch">从头讲一遍</button></p><p>他写一句，你接一句。每句 <b>墨 × 势</b>，谁高，最上头谁的颜色就长一截。红的是你。</p><dl><dt>承 · 气脉</dt><dd>与起句同情（同色），势 +1</dd><dt>转 · 奇峰</dt><dd>换一种情，势 +1</dd><dt>合 · 回响</dt><dd>与起句同景，势 +1.5</dd><dt>对仗</dt><dd>相邻两句同景异情，墨 +5</dd><dt>夺景</dt><dd>与他同写一景，高者夺，低者折半</dd><dt>连珠</dt><dd>句句有名目，墨越滚越多</dd><dt>酒</dt><dd>换整手牌，此句势 +½。越醉越敢写，也越容易倒</dd></dl><p>诗眼（${this.st.combos.length} / ${Object.keys(COMBOS).length}）</p><p class="nt">${NOTE}</p><div class="dl-cblist">${Object.keys(COMBOS).map(k => this.knows(k) ? `<span title="${COMBOS[k].hint}">${COMBOS[k].name}</span>` : '<span class="un">？？？？</span>').join('')}</div><div class="row"><button class="dl-btn main" data-close>知道了</button></div></div>`); this.el.append(e); e.querySelector('.main').onclick = () => e.remove(); e.querySelector('.tch').onclick = () => { e.remove(); this.teach(1); };
  }
  quit() {
    if (this.el.querySelector('.dl-over,.dl-intro') || !this.act) return; const e = el('dl-over', `<div class="sheet dl-card-ui" style="width:min(440px,92vw)"><h3>搁笔？</h3><p>这一局算他赢。故事照样往下走。</p><div class="row"><button class="dl-btn main" data-close>再写写</button><button class="dl-btn ghost">搁笔</button></div></div>`); this.el.append(e); e.querySelector('.main').onclick = () => e.remove(); e.querySelector('.ghost').onclick = () => { e.remove(); this.giveUp?.(); };
  }

  // ---------- 终局：与老年李白联句 ----------
  async runCoop() {
    this.coop = true; const own = [...new Set((this.st.images || []).filter(i => CARDS[i]))]; const ids = own.length >= 6 ? own : fillDeck(own).map(c => c.id); if (this.opts.debug) window.__duel = this; this.core = { you: { lines: [], drunk: 0 } };
    this.hand.classList.add('strip'); this.hand.addEventListener('wheel', ev => { this.hand.scrollLeft += ev.deltaY + ev.deltaX; ev.preventDefault(); }, { passive: false }); this.wine.querySelector('span').textContent = '为他斟酒'; this.cup.set(0, 0); this.cards = []; let poured = 0; const mk = (id, extra) => ({ id, mood: CARDS[id].mood, cat: CARDS[id].cat, combos: [], ...extra }); let left = ids.slice();
    await this.wait(900); this.say('start', 4200); await this.wait(2600);
    const mine = async (L, p) => {
      this.renderHand(left.map(id => ({ id })), p < 2 && true); this.coopLines = L; this.coopPos = p;
      for (;;) {
        const a = await new Promise(res => { this.canHurry = this.hurry = false; this.sel = null; this.stick = false; this.act = x => { this.act = null; this.go.disabled = true; this.hand.classList.add('lock'); res(x); }; this.hand.classList.remove('lock'); this.wine.disabled = false; this.youCols.forEach((c, i) => c.classList.toggle('now', i === p)); this.coopPreview(); });
        if (a.drink) { this.wine.disabled = true; this.sfx('drink'); this.cup.set(Math.min(1, .5 + poured * .2), 2.2); this.speak(this.opp.say.drink[Math.min(poured++, 1)], 3000); this.setFace('smile', 3000); await this.wait(900); continue; }
        const card = this.hand.querySelector('.sel'), e = evalLine({ lines: L, drunk: 0, combos: new Set, streak: 0 }, a.play); left = left.filter(i => i !== a.play); L.push(e); const v = this.youCols[p].querySelector('.dl-verse'); if (card) card.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-60px)' }], { duration: 500, fill: 'forwards' });
        this.sfx('brush'); this.youCols[p].classList.remove('now'); v.innerHTML = ''; await this.write(this.youCols[p], this.mineL[p] = this.pen(a.play, p), 190); this.pl.play([0, 2, 3, 5][p], .6); for (const k of e.combos) { this.found.add(k); if (!this.knows(k)) this.st.combos.push(k); } return e;
      }
    };
    const his = async (L, p, text, mood) => { this.hand.classList.add('lock'); this.youCols.forEach((c, i) => c.classList.toggle('now', i === p)); await this.wait(900); this.say('mine', 2600); await this.write(this.youCols[p], text, 330, 'li'); this.youCols[p].classList.remove('now'); L.push({ id: 'libai', mood, cat: null, combos: [], text }); await this.wait(900); };
    for (let n = 0; n < 2; n++) {
      this.youCols.forEach(x => { x.className = 'dl-col'; x.querySelector('.dl-verse').innerHTML = x.querySelector('small').textContent = ''; }); const L = [], t = [];
      if (!n) { const a = await mine(L, 0); t.push(this.mineL[0]); await his(L, 1, FINALE.cheng[a.mood], a.mood); t.push(L[1].text); const b = await mine(L, 2); t.push(this.mineL[2]); this.say('yours', 3000); await his(L, 3, FINALE.he[b.mood], b.mood); t.push(L[3].text); }
      else { await his(L, 0, FINALE.qi, 'qing'); t.push(FINALE.qi); const a = await mine(L, 1); t.push(this.mineL[1]); this.say('yours', 3000); await his(L, 2, FINALE.zhuan[a.mood], a.mood); t.push(L[2].text); this.setFace('smile'); this.say('last', 0); const b = await mine(L, 3); t.push(this.mineL[3]); }
      await this.wait(1200); this.bub.classList.remove('on'); const m = L[n ? 3 : 2].mood; const real = L.filter(l => l.id !== 'libai'); const cm = this.comment({ mood: m, combos: real.flatMap(l => l.combos) }); this.used.add('无题');
      const p = { title: n ? '第三首' : '联句', lines: t, cards: L.map(l => l.id), score: 0 }; this.poemsOut.push(p);
      await this.poemSheet(p, `<div></div><div class="cm"><em>李白</em>${cm}</div>${n ? `<div class="cm">${this.opp.win}</div>` : ''}${this.who(L.map((l) => [l.id === 'libai' ? '李白' : '你', l.id]))}`, n ? '收好' : '再来一首');
    }
    this.el.classList.add('out'); await this.wait(500); return { result: 'win', poems: this.poemsOut, combos: [...this.found] };
  }
  coopPreview() {
    const p = this.coopPos, v = this.youCols[p].querySelector('.dl-verse'); if (!this.sel) { v.innerHTML = ''; this.prev.innerHTML = `<div>${['起一句，什么都行', '接他一句', '你来转', '末一句，你来'][p]}</div>`; return; }
    v.className = 'dl-verse ghost'; v.innerHTML = [...this.verse(this.sel, p)].map(c => `<span>${c}</span>`).join(''); this.prev.innerHTML = `<div style="opacity:.8">${this.book?.cards?.[this.sel]?.desc || ''}</div>`;
  }
  destroy() { this.dead = true; clearTimeout(this.bt); clearTimeout(this.ft); this.ac.abort(); this.fx.destroy(); this.cup.destroy(); this.pl.destroy(); this.el.remove(); }
}
// 搁笔：以“他胜”收场，不阻塞剧情
const run0 = Duel.prototype.run;
Duel.prototype.run = function () { return Promise.race([run0.call(this), new Promise(r => { this.giveUp = () => { this.act = null; r({ result: 'lose', poems: this.poemsOut, combos: [...this.found] }); }; })]); };
