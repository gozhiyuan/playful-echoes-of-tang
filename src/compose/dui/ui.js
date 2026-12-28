// 对句的界面：右边是他的上句，左边一格一格把下句填出来。样式沿用 compose.css，多出来的几条在末尾
import { pinyin, tone } from '../yun.js';
import { optionsFor, judge, SAY, HIT, RULES } from './index.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), MARK = { P: '平', Z: '仄', D: '两读' };
export function duiju(box, page, { occ, el, act, bar, turn, sfx, fx, who, names, scholar, finish, focus, isOver }) {
  let U = null, picks = [], hot = 0, kept = false, tried = 0; const say = (k) => SAY[k][turn('dui.' + k, SAY[k].length)], n = () => U.slots.length;
  const show = (step, ...k) => { box.dataset.step = step; page.replaceChildren(...k.filter(Boolean)); page.classList.remove('c-in'); void page.offsetWidth; page.classList.add('c-in'); };
  const chars = (t, cls = '') => [...t].map((c) => el('span.c-ch' + cls, { text: c }));
  const verse = (live) => {
    const J = picks.length === n() ? judge(U, picks) : null, up = el('div.c-col', null, chars(U.text)), low = el('div.c-col.c-low', null, U.up.flatMap((u, i) => { const x = picks[i], len = [...u.c].length;
      if (!x) return [el('span.c-ch.c-hole' + (i === picks.length ? '.c-now' : ''), { text: '' }), ...(len > 1 ? [el('span.c-ch.c-hole')] : [])];
      return live ? [el('button.c-ch.c-dot' + (i === hot ? '.c-on' : ''), { type: 'button', 'aria-label': `“${x.c}”，对“${u.c}”，可以换`, onclick: () => step(i), style: len > 1 ? 'height:auto' : '' }, [...x.c].map((c) => el('span.c-ch', { text: c })))] : chars(x.c, J?.cells[i].off ? '.c-bad' : ''); }));
    return el('div.c-verse.c-still', null, up, low, live ? null : el('div.c-tail', null, el('span', { text: occ.when + '　' + occ.where }), el('span.c-nm', { text: `${names.dufu}　${who}` })));
  };
  function pick() {
    box.dataset.kind = 'dui'; show('heart', el('div.c-ask', null, el('h2', { text: '账本里有三个上句。' }), el('p', { text: '都没有下句。挑一个，替他对。' })), el('div.c-hearts', null, occ.ups.map((x) => el('button.c-heart', { type: 'button', onclick: () => { U = x; picks = []; sfx('page', .5); step(0); } }, el('span', { text: x.from }), el('em', { text: x.text })))), el('div.c-foot', null, bar(act('不对了', () => finish(null))))); focus('.c-heart');
  }
  /** 填第 i 格 */
  function step(i) {
    hot = i; const before = picks.slice(0, i), L = optionsFor(U, before), u = U.up[i], ready = picks.length === n();
    const need = [1, 3, 4].some((k) => { let at = 0; for (let j = 0; j < i; j++) at += [...U.up[j].c].length; return k >= at && k < at + [...u.c].length; });
    const side = el('div.c-side.c-opts', null, el('p.c-lead', { text: `“${u.c}”，拿什么对？` }), ...L.map((x) => { const J = judge({ ...U }, [...before, x]), c = J.cells[i], on = picks[i]?.c === x.c; return el('button.c-opt' + (on ? '.c-on' : '') + ([...x.c].length > 1 ? '.c-two' : ''), { type: 'button', 'aria-pressed': on, onclick: () => put(i, x) }, el('b', { text: x.c }), el('span', null, x.note, scholar() ? el('i.c-q', { text: `${pinyin(x.c).join(' ')}　${[...x.c].map((k) => MARK[tone(k)] || '').join('')}　${c.k}` }) : null)); }),
      scholar() ? el('p.c-leg', { text: `上句“${u.c}”是${[...u.c].map((k) => MARK[tone(k)] || '').join('')}声。${need ? '这一格平仄要跟它错开。' : '这一格平仄从宽。'}` }) : null);
    show('tweak', verse(true), side, el('div.c-foot', null, bar(act(picks.length ? '抹掉一个字' : '换个上句', () => { if (picks.length) { picks.pop(); step(picks.length); } else pick(); }), ready && act('给他看', done, 1)))); focus('.c-opt');
  }
  function put(i, x) {
    sfx('brush', .6, 1 + i * .04); fx({ lamp: .5 + i * .08, tone: 'night' }); const rest = picks.slice(i + 1); picks = [...picks.slice(0, i), x];
    for (const r of rest) { const y = optionsFor(U, picks).find((k) => k.c === r.c); if (!y) break; picks.push(y); } // 后头接得上的留着
    if (picks.length < n()) return step(picks.length); step(i); page.querySelectorAll('.c-low .c-dot')[i]?.classList.add('c-ink');
  }
  async function done() {
    const J = judge(U, picks), bad = [...J.text][J.bad[0]] || '', heC = J.cells.find((c) => c.k === '合掌')?.l || '', fill = (s) => s.replace('{c}', bad || heC).replace('{l}', J.text), good = J.how === 'gong' || J.how === 'kuan', again = tried++ > 0 && !good;
    const L = [HIT[J.text] && !J.bad.length ? HIT[J.text] : good ? fill(say(J.how)) : again ? say('keep') : fill(say(J.san ? 'san' : J.how)), ...(good ? [say('done')] : [])]; kept = again;
    const lines = el('div.c-says'), more = el('div.c-more', { hidden: true }, el('dl', null, J.cells.flatMap((c) => [el('dt', null, `${c.u}　对　${c.l}`, el('i', null, el('u.c-word', { text: c.k + (c.off ? '，平仄没有错开' : '') }))), el('dd', { text: c.t })])), ...RULES.map((t) => el('p.c-about', { text: t })));
    const tog = act('细看', () => { more.hidden = !more.hidden; box.classList.toggle('c-wide', !more.hidden); tog.textContent = more.hidden ? '细看' : '合上'; });
    show('poet', verse(false), el('div.c-side.c-talk', null, el('div.c-who', null, el('span.c-seal.c-sm', { 'aria-hidden': 'true' }, [...names.dufu].map((c) => el('i', { text: c })))), lines, more), el('div.c-foot', null, bar(tog, act('再换一个字', () => { box.classList.remove('c-wide'); step(J.bad.length ? J.cells.findIndex((c) => c.off) : Math.max(0, J.cells.findIndex((c) => c.k === '合掌'))); }), act(good || kept ? '记进账本' : '就这样', () => finish({ lines: [U.text, J.text], how: J.how, cells: J.cells.map((c) => c.k), say: L }), 1))));
    for (const s of L) { await wait(500); if (isOver() || !lines.isConnected) return; lines.append(el('p' + (/^（[^）]*）$/.test(s) ? '.c-narr' : ''), { text: s })); await wait(600 + s.length * 45); } focus('.c-main');
  }
  pick();
}
