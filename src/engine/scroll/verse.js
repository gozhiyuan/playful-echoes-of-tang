// 作诗与问诗的接线（内容：src/compose/ 与书的 askpoem.js）
import { h, enter, leave, btn, seal, CN } from '../../ui/dom.js';
const cond = (g, s) => !s.if || g.has(s.if);
const put = (g, kv) => { if (!kv) return; const [k, v = 'true'] = kv.split('='); g.state.flags[k.trim()] = v === 'true' ? true : v.trim(); };
/** 作诗：意象只有亲眼见过的；结果存 flag.verse_<场合>，并进“我的诗” */
export async function runCompose(g, id) {
  if (g.fast) { g.state.flags['verse_' + id] = ['一字', '两字']; g.result = 'win'; return; }
  const { compose } = await g.ui.loading(Object.values(import.meta.glob('../../compose/index.js'))[0]()); const s = g.state; g.ui.endTalk(); g.ui.letterbox?.(false); g.ui.hud(false); g.locks++; const L = document.createElement('div'); L.className = 'v2-layer'; g.ui.el.append(L); let r = null;
  try { r = await compose(L, { occasion: id, images: s.images.slice(), word: s.flags.leave_word || null, poet: g.chapter.composePoet || 'libai', game: g, book: g.book, audio: g.audio, onFx: (fx) => { const w = g.world; if (!w?.scroll) return; if (fx.mist != null) w.fogTo = fx.mist * .8; if (fx.shot && w.def.shots?.[fx.shot]) w.frame(...w.def.shots[fx.shot]); if (fx.tint) for (const e of w.eras) w.L(e).t.tint.setStyle(fx.tint, ''); if (fx.sat != null) for (const e of w.eras) w.L(e).t.sat = fx.sat; w.verseFx = fx; } }); } catch (e) { console.error('compose', e); }
  L.remove(); g.locks--; if (g.world?.scroll) { g.world.fogTo = 0; g.world.setTime(s.env.time); } g.ui.hud(true); if (r?.lines?.length) { s.flags['verse_' + id] = r.lines; s.flags['verse_' + id + '_t'] = r.title; const p = { ch: s.chapter, with: 'self', title: r.title, lines: r.lines, heart: r.heart, images: r.images, say: r.critique?.say, score: 0, v2: 1 }; s.myPoems.push(p); s.log.push({ t: 'verse', ...p }); g.result = 'win'; } else g.result = 'skip';
}
/** 问诗：原诗立在一旁，问到哪几个字，哪几个字亮 */
export async function runAsk(g, id) {
  const A = g.book.askpoem?.[id], P = g.book.poems[id]; if (!A || !P || g.fast) return; const s = g.state, ui = g.ui, who = g.book.cast[A.poet]; ui.endTalk(); const el = h('div.askp', null, h('div.askp-p', null, h('h3', { text: P.title }), ...P.lines.map((l) => h('p', null, [...l].map((c) => h('b', { text: c }))))), h('div.askp-s')); ui.el.append(el); enter(el); const rows = [...el.querySelectorAll('p')];
  const lit = (a) => { rows.forEach((r) => [...r.children].forEach((b) => b.classList.remove('lit'))); for (const [l, i, j] of a || []) for (let k = i; k < j; k++) rows[l]?.children[k]?.classList.add('lit'); el.classList.toggle('foc', !!a); }; const side = el.querySelector('.askp-s');
  const line = (x) => ui.say({ who: x.who === 'me' ? 'player' : x.who === 'narr' ? null : A.poet, name: x.who === 'me' ? s.player.name || '我' : x.who === 'narr' ? '' : who?.name, portrait: x.who === 'me' ? null : A.face, text: g.interp(x.t), expr: x.expr || 'normal', isPlayer: x.who === 'me', kind: x.who === 'narr' ? 'narr' : 'say' });
  const walk = async (N) => { for (const x of N) { if (!cond(g, x)) continue; if (x.choose) { const L = x.choose.filter((c) => cond(g, c)), k = await ui.choose(L.map((c) => ({ text: g.interp(c.t) }))); put(g, L[k].set); await walk(L[k].node); } else await line(x); } };
  const left = A.asks.filter((q) => cond(g, q)); await line({ who: 'libai', expr: 'smile', t: A.open }); let n = 0;
  while (left.length) { lit(null); side.replaceChildren(); const k = await ui.choose([...left.map((q) => ({ text: q.q })), { text: n ? '不问了。' : '没什么要问的。' }]); if (k >= left.length) break; const q = left.splice(k, 1)[0]; n++; lit(q.about); await walk(q.node); s.flags[`ask_${id}_${q.id}`] = true; if (q.src?.length) { side.replaceChildren(h('small', { text: '方才的对答是演绎。能查到的：' }), ...q.src.map((r) => h('div', null, seal(r.tag, { cls: 'tiny', color: r.tag === '史' ? '#2f5f80' : '#6b5a34' }), h('span', { text: r.t }), h('em', { text: r.from })))); side.classList.add('in'); await new Promise((r) => { const b = btn('eot-plain', '知道了', () => r()); side.append(b); ui.endTalk(); setTimeout(() => b.focus({ preventScroll: true }), 50); }); side.classList.remove('in'); } }
  if (n) await line({ who: 'libai', expr: 'smile', t: A.close }); (s.asked ||= {})[id] = n; await leave(el, 500);
}
