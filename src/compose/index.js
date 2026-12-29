// 作诗。接口和流程见 README.md
import { Poem, paint, POS } from './core.js'; import { critique } from './critique.js'; import { OCCASIONS } from './occasions.js'; import { prosody, LEGEND } from './prosody.js'; import { duiju } from './dui/ui.js'; import './compose.css';
import { getJSON, setJSON } from '../platform/index.js';
export { critique } from './critique.js'; export { Poem } from './core.js'; export { OCCASIONS } from './occasions.js';

const el = (sel, props, ...kids) => { const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' '); for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAMES = { libai: '李白', dufu: '杜甫', wangwei: '王维' };
const WORDS = { images: ['这一路，你看见了这些。', '圈三四样，写进这一首。'], heart: ['今天的事，哪一件还在心里？', '就从那儿写。'], skip: '今天不写', look: '换一个，看看画里哪儿动了。', lead: ['第一句，写眼前。', '第二句，顺着它再看一眼。', '第三句，忽然想到别处去。', '最后一句，落下来。'] }; // 场合可以在 words 里换掉任何一样

// 说过的话记着，同一个场合、同一种心意的收尾一轮说完才会重来。单独存，不进存档
const TURN = 'eot_verse_turns', mem = {}, turn = (k, n) => { let o = mem; o = getJSON(TURN, mem); const i = o[k] | 0; o[k] = i + 1; mem[k] = i + 1; setJSON(TURN, o); return i % n; };

/** @returns {Promise<{lines,title,heart,images,swaps,critique,...}|null>} null=玩家说不写 */
export function compose(root, { occasion = 'c6', images = [], heart, poet, game = null, onFx, restore = null, onDraft, audio = game?.audio, word, occ = OCCASIONS[occasion] } = {}) {
  const words = { ...WORDS, ...occ?.words }; if (!occ) return Promise.reject(new Error('没有这个作诗场合：' + occasion));
  poet ||= occ.poet; const dui = occ.kind === 'dui', env = dui ? {} : occ.env(game, { word }), who = game?.state?.player?.name || '贾淳', per = 5;
  const seen = [...new Set(images)].filter((i) => occ.images?.[i]); for (const i of occ.always || []) if (seen.length < 3 && occ.images[i] && !seen.includes(i)) seen.push(i); // 这个场合抬头就有的
  env.seen = seen; const card = (i) => ({ ...occ.images[i], name: game?.book?.cards?.[i]?.name || occ.images[i].name });
  const st = { step: 'images', images: [], heart: heart || null, title: '', tries: 0, first: null, shown: null, snd: game?.state?.settings?.way === 'scholar' || game?.settings?.way === 'scholar', c1: null, his: {} };
  let P = null, done, over = false; const order = new Map(), ac = new AbortController();
  const box = el('div.cmp', { role: 'dialog', 'aria-label': '作诗' }), silk = el('div.c-silk'), page = el('div.c-page'), live = el('p.c-sr', { 'aria-live': 'polite' }); box.append(silk, page, live); root.append(box);
  const sfx = (id, v = .6, r = 1) => { try { audio?.sfx?.(id, v, r); } catch {} };
  let last = ''; const fx = (o, meta) => { const f = paint(o || {}), k = JSON.stringify([f, meta?.among]); if (k === last) return; last = k; try { onFx?.(f, meta || {}); } catch (e) { console.warn('onFx', e); } };
  const mood = () => { if (!P?.lines.length) return; const i = P.lines.length - 1; fx(P.fx(i), { line: i, text: P.text(i) }); };
  const draft = () => { try { onDraft?.({ ...(P ? P.save() : { occasion, images: st.images, heart: st.heart, path: [], swaps: [] }), step: st.step, title: st.title, tries: st.tries, first: st.first }); } catch {} };
  const seal = (t, cls = '') => el('span.c-seal' + (cls ? '.c-' + cls : ''), { 'aria-hidden': 'true' }, [...t].slice(0, 4).map((c) => el('i', { text: c })));

  // ── 零件 ──────────────────────────
  const act = (t, fn, main) => el('button.c-act' + (main ? '.c-main' : ''), { type: 'button', text: t, onclick: () => { sfx('ui_tap', .4); fn(); } });
  const bar = (...b) => el('div.c-bar', null, b);
  /** 写在绢上的诗。mode：''｜'tweak'；ghost：末尾那一列淡影 */
  const verse = (mode, hot) => {
    const cols = [0, 1, 2, 3].map((i) => {
      const c = el('div.c-col', { 'data-i': i }); if (!P?.lines[i]) { c.classList.add('c-empty'); return c; }
      const slots = mode === 'tweak' ? P.slots(i).filter((j) => (j === P.lines[i].at ? P.options(i) : P.wordOptions(i)).length > 1) : [];
      [...P.text(i)].forEach((ch, j) => { const s = slots.includes(j), on = hot && hot.i === i && hot.j === j; c.append(s ? el('button.c-ch.c-dot' + (on ? '.c-on' : ''), { type: 'button', text: ch, 'aria-label': `第${i + 1}句，“${ch}”，可以换`, 'aria-pressed': !!on, onclick: () => open(i, j) }) : el('span.c-ch', { text: ch })); }); return c;
    });
    return el('div.c-verse' + (mode ? '.c-' + mode : ''), null, st.title && mode !== 'write' && mode !== 'tweak' ? el('div.c-head', null, el('b', { text: st.title })) : null, cols, mode === 'final' ? el('div.c-tail', null, el('span', { text: occ.when + (occ.where ? '　' + occ.where : '') }), el('span.c-nm', { text: occ.lian && poet === occ.poet ? `${NAMES[poet]}　${who}` : who }), seal(who.length > 1 ? who : who + '印')) : null);
  };
  const show = (...kids) => { page.replaceChildren(...kids.filter(Boolean)); box.dataset.step = st.step; page.classList.remove('c-in'); void page.offsetWidth; page.classList.add('c-in'); draft(); };
  const focus = (q) => setTimeout(() => { if (over || matchMedia('(pointer:coarse)').matches) return; (page.querySelector(q) || page.querySelector('button'))?.focus({ preventScroll: true }); }, 60);

  // ── 一、摊开意象 ───────────────────
  function stepImages() {
    st.step = 'images'; const [min, max] = [Math.min(occ.pick[0], seen.length), occ.pick[1]], on = new Set(st.images);
    const note = el('p.c-note', { text: '点一样，想一想它。' }), go = act('就这几样', () => { if (on.size < min) return; st.images = seen.filter((i) => on.has(i)); P = null; st.heart ? begin() : stepHeart(); }, 1);
    const upd = () => { go.disabled = on.size < min; go.textContent = on.size < min ? `再圈${'零一二三'[min - on.size]}样` : '就这几样'; };
    const slips = seen.map((id) => { const o = card(id), b = el('button.c-slip' + (on.has(id) ? '.c-on' : ''), { type: 'button', 'aria-pressed': on.has(id), 'aria-label': `${o.name}。${o.seen}` }, el('b', { text: o.name })); const look = () => { note.textContent = o.seen; };
      b.addEventListener('focus', look); b.addEventListener('pointerenter', look);
      b.addEventListener('click', () => { if (on.has(id)) on.delete(id); else if (on.size >= max) { note.textContent = '四样，满了。放下一样再拿。'; b.classList.remove('c-no'); void b.offsetWidth; b.classList.add('c-no'); return; } else { on.add(id); sfx('brush', .5); } look(); const v = on.has(id); b.classList.toggle('c-on', v); b.setAttribute('aria-pressed', v); if (v) fx(o.fx, { image: id }); upd(); }); return b; });
    upd(); show(el('div.c-ask', null, el('h2', { text: words.images[0] }), el('p', { text: words.images[1] })), el('div.c-slips', { role: 'group', 'aria-label': '意象' }, slips), el('div.c-foot', null, note, bar(act(words.skip, () => finish(null)), go))); focus('.c-slip');
  }
  // ── 二、这首诗想说什么 ────────────────
  function stepHeart() {
    st.step = 'heart'; const hs = occ.hearts.filter((h) => { const p = new Poem(occ, st.images, h.id, env); return p.kernels.reduce((n, k) => n + p.ways(k, []), 0) >= 3; });
    show(el('div.c-ask', null, el('h2', { text: words.heart[0] }), el('p', { text: words.heart[1] })), el('div.c-hearts', null, hs.map((h) => el('button.c-heart', { type: 'button', onclick: () => { st.heart = h.id; sfx('page', .5); begin(); } }, el('span', { text: !env.left && h.plain || h.ask }), el('em', { text: h.sub })))), el('div.c-foot', null, bar(act('重新圈', stepImages)))); focus('.c-heart');
  }
  function begin() { P = new Poem(occ, st.images, st.heart, env); order.clear(); st.title = ''; st.tries = 0; st.first = null; stepLine(); }
  // ── 三、一句一句写 ───────────────────
  function stepLine(off = 0) {
    st.step = 'line'; const p = P.lines.length; if (p > 3) return stepTweak(); if (occ.lian?.includes(p) && poet === occ.poet) return stepHis(p); const key = P.lines.map((l) => l.id).join('|'); if (!order.has(key)) order.set(key, P.next()); const all = order.get(key), n = all.length > per ? per : all.length, list = Array.from({ length: n }, (_, i) => all[(off + i) % all.length]);
    const v = verse('write'), ghost = v.querySelector(`[data-i="${p}"]`); let busy = false, tm; ghost.classList.add('c-next');
    const peek = (L) => { if (busy) return; ghost.replaceChildren(...[...L.text].map((c) => el('span.c-ch', { text: c }))); ghost.classList.add('c-ghost'); clearTimeout(tm); tm = setTimeout(() => { const keep = P.lines.length; P.lines.push(L); const f = P.fx(keep); P.lines.pop(); fx(f, { line: p, text: L.text, preview: true }); }, 140); };
    const put = async (L, b) => { if (busy) return; busy = true; clearTimeout(tm); const me = page.firstChild; b.classList.add('c-gone'); cands.classList.add('c-off'); P.write(L); st.shown = L.text; mood(); live.textContent = L.text; ghost.classList.remove('c-ghost'); ghost.replaceChildren(...[...L.text].map((c, i) => el('span.c-ch.c-ink', { text: c, style: `animation-delay:${i * 95}ms` }))); sfx('brush', .7, .95 + Math.random() * .1); await wait(calm() ? 200 : 1050); if (over || page.firstChild !== me) return; P.lines.length < 4 ? stepLine() : stepTweak(); };
    const cands = el('div.c-cands', { role: 'group', 'aria-label': '接哪一句' }, list.map((L) => { const ex = P.extra(L).map((i) => card(i).name).join('、'), b = el('button.c-cand' + (ex ? '.c-ex' : ''), { type: 'button', 'aria-label': ex ? `${L.text}。又想起${ex}` : L.text, onclick: () => put(L, b), onpointerenter: (e) => e.pointerType === 'mouse' && peek(L), onfocus: () => box.classList.contains('c-kb') && peek(L) }, el('span', { text: L.text }), ex ? el('small', { text: '又想起' + ex }) : L.cond && occ.why?.[L.cond] ? el('small.c-why', { text: occ.why[L.cond] }) : null); return b; }));
    cands.addEventListener('pointerleave', () => { if (!busy) { ghost.replaceChildren(); ghost.classList.remove('c-ghost'); clearTimeout(tm); mood(); } });
    show(v, el('div.c-side', null, el('p.c-lead', { text: words.lead[p] }), cands), el('div.c-foot', null, bar(act(p ? '抹去一句' : '换件事写', back), all.length > n && act('再想几句', () => stepLine((off + n) % all.length))))); focus('.c-cand'); v.classList.add('c-still');
  }
  /** 联句：这一句是他的。他先写出来，不顺耳可以请他换，换两回他就不肯了 */
  async function stepHis(p, again = 0) {
    const key = 'his' + P.lines.map((l) => l.id).join('|'), H = st.his[key] ||= { all: P.next().slice(0, 5), i: 0 }, V = occ.voice.lian || {}, L = H.all[H.i % H.all.length], say = (k) => V[k]?.[turn(`${occ.id}.lian${k}`, V[k].length)] || '';
    const v = verse('write'), col = v.querySelector(`[data-i="${p}"]`), line = again ? say('again') : say(p ? 'turn' : 'open'); col.replaceChildren(...[...L.text].map((c, i) => el('span.c-ch.c-ink', { text: c, style: `animation-delay:${400 + i * 120}ms` })));
    const next = act('我来接', () => { P.write(L); mood(); P.lines.length < 4 ? stepLine() : stepTweak(); }, 1); show(v, el('div.c-side', null, el('p.c-lead', { text: words.lead[p] }), line && el('p.c-lead.c-his', { text: line })), el('div.c-foot', null, bar(act(p ? '抹去我那句' : '换件事写', back), again < 2 && H.all.length > 1 && act('请他换一句', () => { H.i++; stepHis(p, again + 1); }), next)));
    v.classList.add('c-still'); P.lines.push(L); const f = P.fx(p); P.lines.pop(); fx(f, { line: p, text: L.text }); live.textContent = L.text; sfx('brush', .7); focus('.c-main');
  }
  // ── 四、推敲 ─────────────────────
  const sound = (is) => { const R = prosody(P); return el('div.c-snd', null, is.map((i) => el('div.c-row', { role: 'img', 'aria-label': `${P.text(i)}。${R[i].want ? '该是' + R[i].want : ''}` }, R[i].chars.map((x) => el('span' + (x.bad ? '.c-bad' : ''), null, el('i', { text: x.py }), el('b', { text: x.c }), el('u.c-t' + x.mark, null, x.ru ? el('small', { text: '入' }) : null))), el('em', { text: R[i].tail })))); };
  let hot = null, open = () => {};
  function stepTweak(at) {
    st.step = 'tweak'; hot = null; const v = () => page.querySelector('.c-verse'), side = el('div.c-side.c-opts'), idle = () => side.replaceChildren(...(st.snd ? [sound([0, 1, 2, 3]), ...LEGEND(P).map((t, n) => el('p.c-leg', null, n ? t : ['P', 'Z', 'D'].flatMap((k, j) => [el('u.c-t' + k), ['平　', '仄　', '两读都有　'][j]]), n ? null : t))] : [el('p.c-lead', { text: '有红点的字，可以换。' }), el('p.c-lead.c-dim', { text: words.look })]));
    open = (i, j) => {
      hot = { i, j }; sfx('ui_tap', .3); const main = j === P.lines[i].at, opts = main ? P.options(i) : P.wordOptions(i), among = opts.map((o) => main ? P.fx(i, o.c) : { ...P.fx(i), ...o.fx }); page.replaceChild(verse('tweak', hot), v()); v().classList.add('c-still'); fx(P.fx(i), { line: i, text: P.text(i), among });
      side.replaceChildren(st.snd ? sound([i]) : el('p.c-lead', { text: P.text(i) }), ...opts.map((o) => el('button.c-opt' + (o.on ? '.c-on' : ''), { type: 'button', 'aria-pressed': o.on, onclick: () => { if (o.on) return; if (main) P.swap(i, o.c); else P.words[i] = o.c === env.word ? 1 : 0; sfx('brush', .5, 1.1); open(i, j); const ch = v().querySelector('.c-on'); ch?.classList.add('c-ink'); fx(main ? P.fx(i) : { ...P.fx(i), ...o.fx }, { line: i, char: o.c, text: P.text(i), among }); live.textContent = P.text(i); draft(); setTimeout(() => side.querySelector('.c-opt.c-on')?.focus({ preventScroll: true }), 30); }, onpointerenter: (e) => e.pointerType === 'mouse' && fx(main ? P.fx(i, o.c) : { ...P.fx(i), ...o.fx }, { line: i, char: o.c, preview: true, among }) }, el('b', { text: o.c }), el('span', null, o.note, o.off || o.fx.wild ? el('i', { text: o.off || '出格' }) : null))), !st.snd && among.length > 1 && among.every((f) => JSON.stringify(f) === JSON.stringify(among[0])) ? el('p.c-lead.c-dim', { text: '这个字只改意思，景不动。' }) : '');
    };
    idle(); show(verse('tweak'), side, el('div.c-foot', null, bar(act('抹去末句', back), act(st.snd ? '收起声律' : '看声律', () => { st.snd = !st.snd; const h = hot; stepTweak(h); }), act(st.tries ? '再给他看' : '就这样', () => st.tries ? stepPoet() : stepTitle(), 1)))); mood(); v().classList.add('c-still');
    if (at) open(at.i, at.j); focus('.c-dot');
  }
  // ── 五、诗题与落款 ───────────────────
  function stepTitle() {
    st.step = 'title'; const ts = occ.titles(st.heart, P.used()), inp = el('input', { type: 'text', maxLength: 10, placeholder: '自己题', value: ts.includes(st.title) ? '' : st.title, 'aria-label': '自己题一个', autocomplete: 'off', spellcheck: false }); st.title ||= ts[0];
    const slips = ts.map((t) => el('button.c-slip.c-tt' + (st.title === t ? '.c-on' : ''), { type: 'button', 'aria-pressed': st.title === t, onclick: () => { inp.value = ''; set(t); } }, el('b', { text: t }))), set = (t) => { st.title = t; slips.forEach((s, i) => { s.classList.toggle('c-on', ts[i] === t); s.setAttribute('aria-pressed', ts[i] === t); }); const hd = page.querySelector('.c-head b'); if (hd) hd.textContent = t; };
    inp.addEventListener('input', () => { const t = [...inp.value.replace(/[<>\s]/g, '')].slice(0, 10).join(''); set(t || ts[0]); }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ok(); } });
    const ok = () => { sfx('stamp', .8); stepPoet(); };
    show(verse('named'), el('div.c-side', null, el('p.c-lead', { text: '给它个名字。' }), el('div.c-slips.c-t', null, slips), inp), el('div.c-foot', null, bar(act('再改字', () => stepTweak()), act('落款', ok, 1)))); page.querySelector('.c-verse').classList.add('c-still'); focus('.c-tt.c-on');
  }
  // ── 六、给他看 ─────────────────────
  async function stepPoet() {
    st.step = 'poet'; const now = P.texts(), C = critique(P, poet, st.tries ? st.first : null, turn); st.tries++; const lastTime = st.tries > 1; if (!lastTime) st.first = now; if (lastTime && st.c1) { C.hui ||= st.c1.hui; if (C.fate !== 'wild') C.fate = st.c1.fate; } else st.c1 = C; st.critique = C;
    const lines = el('div.c-says'), more = el('div.c-more', { hidden: true }, el('dl', null, C.notes.flatMap((n) => [el('dt', null, n.k, el('i', { 'aria-label': `约${n.v}成` }, [1, 2, 3, 4, 5].map((k) => el('u' + (k <= n.v ? '.c-f' : ''))))), el('dd', { text: n.t })])), el('p.c-about', { text: C.about }));
    const tog = act('细看', () => { more.hidden = !more.hidden; box.classList.toggle('c-wide', !more.hidden); tog.textContent = more.hidden ? '细看' : '合上'; }), revise = act(C.doubt.to ? `再掂掂“${C.doubt.char}”` : '再改改', () => { box.classList.remove('c-wide'); const i = C.doubt.line, j = P.lines[i].at; stepTweak(P.options(i).length > 1 ? { i, j } : null); }), b = bar(tog, !lastTime && revise, act('收好', () => finish(C), 1)); b.classList.add('c-late');
    const v = verse('final'); show(v, el('div.c-side.c-talk', null, el('div.c-who', null, seal(NAMES[poet] || game?.book?.cast?.[poet]?.name || poet, 'sm')), lines, more), el('div.c-foot', null, b)); v.children[1 + C.best]?.classList.add('c-best'); const zhu = !lastTime && C.doubt.mark && C.doubt.to && v.children[1 + C.doubt.line]?.children[P.lines[C.doubt.line].at]; if (zhu) zhu.append(el('small.c-zhu', { text: C.doubt.to, 'aria-hidden': 'true' })); // 杜甫会动笔，在旁边写一个小字 mood(); if (lastTime) v.classList.add('c-still');
    await wait(calm() ? 100 : lastTime ? 500 : 1500); for (const s of C.say) { if (over || st.step !== 'poet' || !lines.isConnected) return; lines.append(el('p', { text: s })); live.textContent = s; await wait(calm() ? 150 : 700 + [...s].length * 55); }
    if (C.after) { lines.append(el('p' + (/^（/.test(C.after) ? '.c-narr' : ''), { text: C.after })); live.textContent = C.after; await wait(calm() ? 150 : 900); if (over || !lines.isConnected) return; }
    if (C.hui && !lastTime) { lines.append(el('div.c-hui', null, C.hui.map((t, n) => el('p', { text: t + '，。'[n], style: `animation-delay:${n * .9}s` })))); live.textContent = C.hui.join('，'); sfx('brush', .6); lines.lastChild.scrollIntoView?.({ block: 'nearest' }); await wait(calm() ? 150 : 1800); if (over || !lines.isConnected) return; }
    b.classList.remove('c-late'); focus('.c-main');
  }

  const back = () => {
    if (st.step === 'heart') return stepImages(); if (st.step === 'line') { if (!P.lines.length) return heart ? stepImages() : stepHeart(); P.undo(); sfx('page', .4); mood(); return stepLine(); }
    if (st.step === 'tweak') { if (hot) { hot = null; return stepTweak(); } P.undo(); st.tries = 0; st.first = null; mood(); return stepLine(); } if (st.step === 'title') return stepTweak();
  };
  function finish(C) {
    if (over) return; over = true; if (!dui) draft(); ac.abort(); box.classList.add('c-out');
    const swaps = P ? P.lines.map((l, i) => P.swaps[i] ? { line: i, from: [...l.text][l.at], to: P.swaps[i] } : null).filter(Boolean) : [];
    const res = dui ? C && { ...C, occasion, kind: 'dui', by: 'player', sign: who, when: occ.when } : C && P ? { lines: P.texts(), title: st.title, heart: st.heart, images: P.used(), swaps, critique: C, poet, occasion, sign: who, ...(occ.lian && poet === occ.poet ? { lian: { with: poet, lines: occ.lian } } : {}), when: occ.when, by: 'player', draft: { ...P.save(), title: st.title, step: 'poet' } } : null;
    setTimeout(() => { box.remove(); done(res); }, calm() ? 0 : 450);
  }

  // 只有真在用键盘的时候，才画焦点
  for (const [t, f] of [['keydown', (e) => /^(Arrow|Tab)/.test(e.key) && box.classList.add('c-kb')], ['pointerdown', () => box.classList.remove('c-kb')]]) addEventListener(t, f, { capture: true, signal: ac.signal });

  // ── 键盘：方向键走，回车落笔，退格反悔，数字直选 ─────────
  addEventListener('keydown', (e) => {
    if (over || !box.isConnected) return; const inp = e.target?.tagName === 'INPUT'; if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return; const btns = [...page.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent), D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (inp && !(e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.stopImmediatePropagation(); if (e.key === 'Enter') { e.preventDefault(); page.querySelector('.c-act.c-main')?.click(); } return; }
    if (D) { const a = btns.includes(document.activeElement) ? document.activeElement : null; if (!a && !inp) btns[0]?.focus(); else { const r = (a || e.target).getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let best = null, bs = 1e9; for (const b of btns) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = q.x + q.width / 2 - cx, dy = q.y + q.height / 2 - cy, f = dx * D[0] + dy * D[1], o = Math.abs(dx * D[1]) + Math.abs(dy * D[0]); if (f < 4) continue; const s = f + o * 2.4; if (s < bs) { bs = s; best = b; } } best?.focus({ preventScroll: true }); } e.preventDefault(); }
    else if (/^[1-9]$/.test(e.key)) page.querySelectorAll('.c-side .c-opt,.c-cand,.c-slip,.c-heart')[e.key - 1]?.click();
    else if (e.key === 'Backspace' || e.key === 'Escape') { back(); e.preventDefault(); } else if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Tab') { if (/^F\d+$/.test(e.key)) return; }
    e.stopImmediatePropagation();
  }, { capture: true, signal: ac.signal });
  addEventListener('keyup', (e) => { if (!over && box.isConnected) e.stopPropagation(); }, { signal: ac.signal });

  // ── 开始，或接着上回的草稿 ─────────────────
  if (dui) duiju(box, page, { occ, el, act, bar, turn, sfx, fx, who, names: NAMES, scholar: () => st.snd, finish, focus, isOver: () => over }); else if (restore?.path && restore.occasion === occasion) { st.images = restore.images.filter((i) => occ.images[i]); st.heart = restore.heart || st.heart; st.title = restore.title || ''; P = Poem.load(occ, { ...restore, images: st.images }, env); st.tries = P.lines.length === 4 && restore.tries ? 1 : 0; st.first = st.tries ? restore.first || P.texts() : null; mood(); if (P.lines.length === 4) stepTweak(); else if (st.heart && st.images.length > 1) stepLine(); else stepImages(); } else stepImages();
  requestAnimationFrame(() => box.classList.add('c-open'));
  return new Promise((r) => { done = r; });
}
