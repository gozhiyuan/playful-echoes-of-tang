// 作诗。接口和流程见 README.md
import { Poem, paint, POS } from './core.js'; import { critique } from './critique.js'; import { OCCASIONS } from './occasions.js'; import './compose.css';
export { critique } from './critique.js'; export { Poem } from './core.js'; export { OCCASIONS } from './occasions.js';

const el = (sel, props, ...kids) => { const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' '); for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAMES = { libai: '李白', dufu: '杜甫', wangwei: '王维' };
const LEAD = ['第一句，写眼前。', '第二句，顺着它再看一眼。', '第三句，忽然想到别处去。', '最后一句，落下来。'];

/** @returns {Promise<{lines,title,heart,images,swaps,critique,...}|null>} null=玩家说今晚不写 */
export function compose(root, { occasion = 'c6', images = [], heart, poet, game = null, onFx, restore = null, onDraft, audio = game?.audio, word } = {}) {
  const occ = OCCASIONS[occasion]; if (!occ) return Promise.reject(new Error('没有这个作诗场合：' + occasion));
  poet ||= occ.poet; const env = occ.env(game, { word }), who = game?.state?.player?.name || '贾淳', per = 5;
  const seen = [...new Set(images)].filter((i) => occ.images[i]); for (const i of ['qingzhou', 'jiangyue', 'wanshan']) if (seen.length < 3 && occ.images[i] && !seen.includes(i)) seen.push(i); // 江、月、山，抬头就有
  const st = { step: 'images', images: [], heart: heart || null, title: '', tries: 0, first: null, shown: null };
  let P = null, done, over = false; const order = new Map(), ac = new AbortController();
  const box = el('div.cmp', { role: 'dialog', 'aria-label': '作诗' }), silk = el('div.silk'), page = el('div.page'), live = el('p.sr', { 'aria-live': 'polite' }); box.append(silk, page, live); root.append(box);
  const sfx = (id, v = .6, r = 1) => { try { audio?.sfx?.(id, v, r); } catch {} };
  let last = ''; const fx = (o, meta) => { const f = paint(o || {}), k = JSON.stringify(f); if (k === last) return; last = k; try { onFx?.(f, meta || {}); } catch (e) { console.warn('onFx', e); } };
  const mood = () => { if (!P?.lines.length) return; const i = P.lines.length - 1; fx(P.fx(i), { line: i, text: P.text(i) }); };
  const draft = () => { try { onDraft?.({ ...(P ? P.save() : { occasion, images: st.images, heart: st.heart, path: [], swaps: [] }), step: st.step, title: st.title, tries: st.tries, first: st.first }); } catch {} };
  const seal = (t, cls = '') => el('span.seal' + (cls ? '.' + cls : ''), { 'aria-hidden': 'true' }, [...t].slice(0, 4).map((c) => el('i', { text: c })));

  // ── 零件 ──────────────────────────
  const act = (t, fn, main) => el('button.act' + (main ? '.main' : ''), { type: 'button', text: t, onclick: () => { sfx('ui_tap', .4); fn(); } });
  const bar = (...b) => el('div.bar', null, b);
  /** 写在绢上的诗。mode：''｜'tweak'；ghost：末尾那一列淡影 */
  const verse = (mode, hot) => {
    const cols = [0, 1, 2, 3].map((i) => {
      const c = el('div.col', { 'data-i': i }); if (!P?.lines[i]) { c.classList.add('empty'); return c; }
      const slots = mode === 'tweak' ? P.slots(i).filter((j) => (j === P.lines[i].at ? P.options(i) : P.wordOptions(i)).length > 1) : [];
      [...P.text(i)].forEach((ch, j) => { const s = slots.includes(j), on = hot && hot.i === i && hot.j === j; c.append(s ? el('button.ch.dot' + (on ? '.on' : ''), { type: 'button', text: ch, 'aria-label': `第${i + 1}句，“${ch}”，可以换`, 'aria-pressed': !!on, onclick: () => open(i, j) }) : el('span.ch', { text: ch })); }); return c;
    });
    return el('div.verse' + (mode ? '.' + mode : ''), null, st.title && mode !== 'write' && mode !== 'tweak' ? el('div.head', null, el('b', { text: st.title })) : null, cols, mode === 'final' ? el('div.tail', null, el('span', { text: occ.when + (occ.where ? '　' + occ.where : '') }), el('span.nm', { text: who }), seal(who.length > 1 ? who : who + '印')) : null);
  };
  const show = (...kids) => { page.replaceChildren(...kids.filter(Boolean)); box.dataset.step = st.step; page.classList.remove('in'); void page.offsetWidth; page.classList.add('in'); draft(); };
  const focus = (q) => setTimeout(() => { if (over || matchMedia('(pointer:coarse)').matches) return; (page.querySelector(q) || page.querySelector('button'))?.focus({ preventScroll: true }); }, 60);

  // ── 一、摊开意象 ───────────────────
  function stepImages() {
    st.step = 'images'; const [min, max] = [Math.min(occ.pick[0], seen.length), occ.pick[1]], on = new Set(st.images);
    const note = el('p.note', { text: '点一样，想一想它。' }), go = act('就这几样', () => { if (on.size < min) return; st.images = seen.filter((i) => on.has(i)); P = null; st.heart ? begin() : stepHeart(); }, 1);
    const upd = () => { go.disabled = on.size < min; go.textContent = on.size < min ? `再圈${'零一二三'[min - on.size]}样` : '就这几样'; };
    const slips = seen.map((id) => { const o = occ.images[id], b = el('button.slip' + (on.has(id) ? '.on' : ''), { type: 'button', 'aria-pressed': on.has(id), 'aria-label': `${o.name}。${o.seen}` }, el('b', { text: o.name })); const look = () => { note.textContent = o.seen; };
      b.addEventListener('focus', look); b.addEventListener('pointerenter', look);
      b.addEventListener('click', () => { if (on.has(id)) on.delete(id); else if (on.size >= max) { note.textContent = '四样，满了。放下一样再拿。'; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } else { on.add(id); sfx('brush', .5); } look(); const v = on.has(id); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); if (v) fx(o.fx, { image: id }); upd(); }); return b; });
    upd(); show(el('div.ask', null, el('h2', { text: '这一路，你看见了这些。' }), el('p', { text: '圈三四样，写进今晚这一首。' })), el('div.slips', { role: 'group', 'aria-label': '意象' }, slips), el('div.foot', null, note, bar(act('今晚不写', () => finish(null)), go))); focus('.slip');
  }
  // ── 二、这首诗想说什么 ────────────────
  function stepHeart() {
    st.step = 'heart'; const hs = occ.hearts.filter((h) => { const p = new Poem(occ, st.images, h.id, env); return p.kernels.reduce((n, k) => n + p.ways(k, []), 0) >= 3; });
    show(el('div.ask', null, el('h2', { text: '今天的事，哪一件还在心里？' }), el('p', { text: '就从那儿写。' })), el('div.hearts', null, hs.map((h) => el('button.heart', { type: 'button', onclick: () => { st.heart = h.id; sfx('page', .5); begin(); } }, el('span', { text: !env.left && h.plain || h.ask }), el('em', { text: h.sub })))), el('div.foot', null, bar(act('重新圈', stepImages)))); focus('.heart');
  }
  function begin() { P = new Poem(occ, st.images, st.heart, env); order.clear(); st.title = ''; st.tries = 0; st.first = null; stepLine(); }
  // ── 三、一句一句写 ───────────────────
  function stepLine(off = 0) {
    st.step = 'line'; const p = P.lines.length; if (p > 3) return stepTweak(); const key = P.lines.map((l) => l.id).join('|'); if (!order.has(key)) order.set(key, P.next()); const all = order.get(key), n = all.length > per ? per : all.length, list = Array.from({ length: n }, (_, i) => all[(off + i) % all.length]);
    const v = verse('write'), ghost = v.querySelector(`[data-i="${p}"]`); let busy = false, tm; ghost.classList.add('next');
    const peek = (L) => { if (busy) return; ghost.replaceChildren(...[...L.text].map((c) => el('span.ch', { text: c }))); ghost.classList.add('ghost'); clearTimeout(tm); tm = setTimeout(() => { const keep = P.lines.length; P.lines.push(L); const f = P.fx(keep); P.lines.pop(); fx(f, { line: p, text: L.text, preview: true }); }, 140); };
    const put = async (L, b) => { if (busy) return; busy = true; clearTimeout(tm); const me = page.firstChild; b.classList.add('gone'); cands.classList.add('off'); P.write(L); st.shown = L.text; mood(); live.textContent = L.text; ghost.classList.remove('ghost'); ghost.replaceChildren(...[...L.text].map((c, i) => el('span.ch.ink', { text: c, style: `animation-delay:${i * 95}ms` }))); sfx('brush', .7, .95 + Math.random() * .1); await wait(calm() ? 200 : 1050); if (over || page.firstChild !== me) return; P.lines.length < 4 ? stepLine() : stepTweak(); };
    const cands = el('div.cands', { role: 'group', 'aria-label': '接哪一句' }, list.map((L) => { const b = el('button.cand', { type: 'button', text: L.text, onclick: () => put(L, b), onpointerenter: (e) => e.pointerType === 'mouse' && peek(L), onfocus: () => peek(L) }); return b; }));
    cands.addEventListener('pointerleave', () => { if (!busy) { ghost.replaceChildren(); ghost.classList.remove('ghost'); clearTimeout(tm); mood(); } });
    show(v, el('div.side', null, el('p.lead', { text: LEAD[p] }), cands), el('div.foot', null, bar(act(p ? '抹去一句' : '换件事写', back), all.length > n && act('再想几句', () => stepLine((off + n) % all.length))))); focus('.cand'); v.classList.add('still');
  }
  // ── 四、推敲 ─────────────────────
  let hot = null, open = () => {};
  function stepTweak(at) {
    st.step = 'tweak'; hot = null; const v = () => page.querySelector('.verse'), side = el('div.side.opts'), idle = () => side.replaceChildren(el('p.lead', { text: '有红点的字，可以换。' }), el('p.lead.dim', { text: '换一个，抬头看看江面。' }));
    open = (i, j) => {
      hot = { i, j }; sfx('ui_tap', .3); const main = j === P.lines[i].at, opts = main ? P.options(i) : P.wordOptions(i); page.replaceChild(verse('tweak', hot), v()); v().classList.add('still'); fx(P.fx(i), { line: i, text: P.text(i) });
      side.replaceChildren(el('p.lead', { text: P.text(i) }), ...opts.map((o) => el('button.opt' + (o.on ? '.on' : ''), { type: 'button', 'aria-pressed': o.on, onclick: () => { if (o.on) return; if (main) P.swap(i, o.c); else P.words[i] = o.c === env.word ? 1 : 0; sfx('brush', .5, 1.1); open(i, j); const ch = v().querySelector('.on'); ch?.classList.add('ink'); fx(main ? P.fx(i) : { ...P.fx(i), ...o.fx }, { line: i, char: o.c, text: P.text(i) }); live.textContent = P.text(i); draft(); setTimeout(() => side.querySelector('.opt.on')?.focus({ preventScroll: true }), 30); }, onpointerenter: (e) => e.pointerType === 'mouse' && fx(main ? P.fx(i, o.c) : { ...P.fx(i), ...o.fx }, { line: i, char: o.c, preview: true }) }, el('b', { text: o.c }), el('span', null, o.note, o.off ? el('i', { text: o.off }) : null))));
    };
    idle(); show(verse('tweak'), side, el('div.foot', null, bar(act('抹去末句', back), act(st.tries ? '再给他看' : '就这样', () => st.tries ? stepPoet() : stepTitle(), 1)))); mood(); v().classList.add('still');
    if (at) open(at.i, at.j); focus('.dot');
  }
  // ── 五、诗题与落款 ───────────────────
  function stepTitle() {
    st.step = 'title'; const ts = occ.titles(st.heart, P.used()), inp = el('input', { type: 'text', maxLength: 10, placeholder: '自己题', value: ts.includes(st.title) ? '' : st.title, 'aria-label': '自己题一个', autocomplete: 'off', spellcheck: false }); st.title ||= ts[0];
    const slips = ts.map((t) => el('button.slip.tt' + (st.title === t ? '.on' : ''), { type: 'button', 'aria-pressed': st.title === t, onclick: () => { inp.value = ''; set(t); } }, el('b', { text: t }))), set = (t) => { st.title = t; slips.forEach((s, i) => { s.classList.toggle('on', ts[i] === t); s.setAttribute('aria-pressed', ts[i] === t); }); const hd = page.querySelector('.head b'); if (hd) hd.textContent = t; };
    inp.addEventListener('input', () => { const t = [...inp.value.replace(/[<>\s]/g, '')].slice(0, 10).join(''); set(t || ts[0]); }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ok(); } });
    const ok = () => { sfx('stamp', .8); stepPoet(); };
    show(verse('named'), el('div.side', null, el('p.lead', { text: '给它个名字。' }), el('div.slips.t', null, slips), inp), el('div.foot', null, bar(act('再改字', () => stepTweak()), act('落款', ok, 1)))); page.querySelector('.verse').classList.add('still'); focus('.tt.on');
  }
  // ── 六、给他看 ─────────────────────
  async function stepPoet() {
    st.step = 'poet'; const now = P.texts(), C = critique(P, poet, st.tries ? st.first : null); st.tries++; const lastTime = st.tries > 1; if (!lastTime) st.first = now; st.critique = C;
    const lines = el('div.says'), more = el('div.more', { hidden: true }, el('dl', null, C.notes.flatMap((n) => [el('dt', null, n.k, el('i', { 'aria-label': `约${n.v}成` }, [1, 2, 3, 4, 5].map((k) => el('u' + (k <= n.v ? '.f' : ''))))), el('dd', { text: n.t })])), el('p.about', { text: C.about }));
    const tog = act('细看', () => { more.hidden = !more.hidden; box.classList.toggle('wide', !more.hidden); tog.textContent = more.hidden ? '细看' : '合上'; }), revise = act(C.doubt.to ? `再掂掂“${C.doubt.char}”` : '再改改', () => { box.classList.remove('wide'); const i = C.doubt.line, j = P.lines[i].at; stepTweak(P.options(i).length > 1 ? { i, j } : null); }), b = bar(tog, !lastTime && revise, act('收好', () => finish(C), 1)); b.classList.add('late');
    const v = verse('final'); show(v, el('div.side.talk', null, el('div.who', null, seal(NAMES[poet] || poet, 'sm')), lines, more), el('div.foot', null, b)); v.children[1 + C.best]?.classList.add('best'); mood(); if (lastTime) v.classList.add('still');
    await wait(calm() ? 100 : lastTime ? 500 : 1500); for (const s of C.say) { if (over || st.step !== 'poet' || !lines.isConnected) return; lines.append(el('p', { text: s })); live.textContent = s; await wait(calm() ? 150 : 700 + [...s].length * 55); }
    b.classList.remove('late'); focus('.main');
  }

  const back = () => {
    if (st.step === 'heart') return stepImages(); if (st.step === 'line') { if (!P.lines.length) return heart ? stepImages() : stepHeart(); P.undo(); sfx('page', .4); mood(); return stepLine(); }
    if (st.step === 'tweak') { if (hot) { hot = null; return stepTweak(); } P.undo(); st.tries = 0; st.first = null; mood(); return stepLine(); } if (st.step === 'title') return stepTweak();
  };
  function finish(C) {
    if (over) return; over = true; draft(); ac.abort(); box.classList.add('out');
    const swaps = P ? P.lines.map((l, i) => P.swaps[i] ? { line: i, from: [...l.text][l.at], to: P.swaps[i] } : null).filter(Boolean) : [];
    const res = C && P ? { lines: P.texts(), title: st.title, heart: st.heart, images: P.used(), swaps, critique: C, occasion, sign: who, when: occ.when, by: 'player', draft: { ...P.save(), title: st.title, step: 'poet' } } : null;
    setTimeout(() => { box.remove(); done(res); }, calm() ? 0 : 450);
  }

  // ── 键盘：方向键走，回车落笔，退格反悔，数字直选 ─────────
  addEventListener('keydown', (e) => {
    if (over || !box.isConnected) return; const inp = e.target?.tagName === 'INPUT'; if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return; const btns = [...page.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent), D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (inp && !(e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.stopImmediatePropagation(); if (e.key === 'Enter') { e.preventDefault(); page.querySelector('.act.main')?.click(); } return; }
    if (D) { const a = btns.includes(document.activeElement) ? document.activeElement : null; if (!a && !inp) btns[0]?.focus(); else { const r = (a || e.target).getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let best = null, bs = 1e9; for (const b of btns) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = q.x + q.width / 2 - cx, dy = q.y + q.height / 2 - cy, f = dx * D[0] + dy * D[1], o = Math.abs(dx * D[1]) + Math.abs(dy * D[0]); if (f < 4) continue; const s = f + o * 2.4; if (s < bs) { bs = s; best = b; } } best?.focus({ preventScroll: true }); } e.preventDefault(); }
    else if (/^[1-9]$/.test(e.key)) page.querySelectorAll('.side .opt,.cand,.slip,.heart')[e.key - 1]?.click();
    else if (e.key === 'Backspace' || e.key === 'Escape') { back(); e.preventDefault(); } else if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Tab') { if (/^F\d+$/.test(e.key)) return; }
    e.stopImmediatePropagation();
  }, { capture: true, signal: ac.signal });
  addEventListener('keyup', (e) => { if (!over && box.isConnected) e.stopPropagation(); }, { signal: ac.signal });

  // ── 开始，或接着上回的草稿 ─────────────────
  if (restore?.path && restore.occasion === occasion) { st.images = restore.images.filter((i) => occ.images[i]); st.heart = restore.heart || st.heart; st.title = restore.title || ''; P = Poem.load(occ, { ...restore, images: st.images }, env); st.tries = P.lines.length === 4 && restore.tries ? 1 : 0; st.first = st.tries ? restore.first || P.texts() : null; mood(); if (P.lines.length === 4) stepTweak(); else if (st.heart && st.images.length > 1) stepLine(); else stepImages(); } else stepImages();
  requestAnimationFrame(() => box.classList.add('open'));
  return new Promise((r) => { done = r; });
}
