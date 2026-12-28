// 评语：指着这一首说。近似，不是权威；不给总分。
// 台词里的 {l}=那一句，{c}=那个字，{d}=建议换的字，{w}=换了会怎样，{a}/{b}=改前改后的字
import { metre, rhyme } from './yun.js'; import { REPEAT_OK } from './core.js';
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k] ?? ''), hash = (s) => [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) | 0, 7);

const BASE_FATE = { wild: ['这个字不合规矩。……留着。'], answer: ['我接两句。'], borrow: ['“{l}”，这句借我用用。'], mock: ['我也学着写两句。……学不像。'], keep: ['（他把那张纸折好，收进了袖子里。）'] };
// 没有场合自己的口气（chN/voice.js）时的底子：不带年纪、地方、船和酒。like 是偏好，跟着人走，不跟着场合走
const VOICE = {
  libai: {
    like: 'qj', best: { q: ['“{l}”……这句是你想的？想得真野。'], j: ['“{l}”！哈！再念一遍。'], h: ['“{l}”。……话没说完就不说了。这个本事，我没有。'], s: ['“{l}”。实在。也好。'], z: ['“{l}”，直着就出来了。'], '': ['“{l}”，这句有风。'] },
    out: ['“{c}”字跑出韵去了。跑得好看就行。'], near: ['“{c}”借了隔壁的韵。借就借。'], twice: ['两个“{c}”。我就是说一声。'], weak: ['“{l}”，这个“{c}”字，太听话了。换成“{d}”试试？'], fine: ['没什么可挑的。“{c}”字，我还在想。'],
    end: { '': ['好。收着吧。', '再念一遍给我听。', '这一首，我记住了。'] }, again: ['“{b}”！比“{a}”腿长。'], same: ['一个字没动？好。'],
  },
  dufu: {
    like: 'sh', best: { s: ['“{l}”，这一句站得住。'], h: ['“{l}”，忍着没说。我看出来了。'], q: ['“{l}”，想得奇，落得稳。'], j: ['“{l}”，好笑。笑完了，心里有点沉。'], z: ['“{l}”，说得直。直的话要站在稳的地方。'], '': ['“{l}”，我抄下来了。'] },
    out: ['“{c}”字出韵了。你再想想，不急。'], near: ['“{c}”借了邻韵，古人也借过。'], twice: ['“{c}”字用了两回。二十八个字，省下一个是一个。'], weak: ['“{l}”，“{c}”字换“{d}”呢？两个都写下来，睡一觉再看。'], fine: ['都妥当。我也想不出更好的。'],
    end: { '': ['我抄一份，留着。', '四句都站住了。', '记下来，就不算丢。'] }, again: ['“{a}”改成“{b}”。是。这回匀了。'], same: ['没改？也是。'],
  },
  wangwei: {
    like: 'h', best: { '': ['“{l}”。……嗯。'] }, out: ['“{c}”字，弦外头的音。'], near: ['“{c}”，隔壁屋里的声音。'], twice: ['有两个“{c}”。'], weak: ['“{d}”会静一些。'], fine: ['不用动了。'],
    end: { '': ['好。', '听见了。', '……就这样。'] }, again: ['“{b}”。……也好。'], same: ['没动。……也好。'], brief: true,
  },
};
/** 这个人在这个场合怎么说话：底子上面盖一层场合自己的 */
export function voiceOf(occ, poet) {
  const base = VOICE[poet] || VOICE.libai, v = poet === (occ.poet || 'libai') ? occ.voice : null;
  return v ? { ...base, ...v, best: { ...base.best, ...v.best }, end: { ...base.end, ...v.end } } : base;
}

/** 平实的说明，七个维度。v 是 0..5 的约数，不是分数 */
function notes(P) {
  const { lines: L, kernel: K, occ } = P, T = P.texts(), used = P.used(), avg = (f) => L.reduce((s, l) => s + f(l), 0) / 4, clamp = (n) => Math.max(1, Math.min(5, Math.round(n))), name = (i) => `“${occ.images[i].name}”`;
  const vi = L.reduce((b, l, i) => l.img.length && l.v > (L[b]?.v || 0) ? i : b, L.findIndex((l) => l.img.length)), rest = P.images.filter((i) => !used.includes(i));
  const pairs = []; for (let i = 0; i < used.length; i++) for (let j = i + 1; j < used.length; j++) { const t = occ.rel[[used[i], used[j]].sort().join('+')]; pairs.push([used[i], used[j], t]); } const rel = pairs.filter((p) => p[2]);
  const m = T.map((t, i) => metre(t, K.qi, i, L[i].open)), rh = T.map((t, i) => i === 2 || L[i].open ? 'in' : rhyme([...t].at(-1), K.yun)), sw = L.map((l, i) => P.swaps[i] && { i, c: P.swaps[i], from: [...l.text][l.at], note: P.option(i)?.note }).filter(Boolean), twice = Object.keys(REPEAT_OK).filter((c) => T.filter((t) => t.includes(c)).length > 1);
  const flaw = [...rh.map((r, i) => r === 'in' ? 0 : `“${[...T[i]].at(-1)}”${r === 'near' ? '借了邻韵' : '出了韵'}`), ...m.map((x, i) => x.bad.length ? `第${'一二三四'[i]}句念着有点拗` : x.soft.includes('拗救') ? `第${'一二三四'[i]}句拗了一下，又救回来了` : 0)].filter(Boolean);
  const hi = L.reduce((b, l, i) => l.n > L[b].n ? i : b, 0), lo = L.reduce((b, l, i) => l.n < L[b].n ? i : b, 0), four = L[3];
  return { m, rh, sw, twice, hi, lo, vi, list: [
    { k: '意象表达', w: 25, v: clamp(avg((l) => l.v) * 1.45 + (used.length > 2 ? .6 : 0)), t: `最看得见的一句是“${T[vi]}”。${rest.length ? `圈了${rest.map(name).join('、')}，没写进来。没写进来的，也是一种写法。` : '圈的几样，都写进来了。'}` },
    { k: '情思连贯', w: 20, v: clamp(3 + (four.v + four.n >= 5 ? 1.4 : four.v + four.n >= 4 ? .8 : 0) - (L[0].n + L[1].n < 3 ? .6 : 0)), t: `四句都往“${occ.hearts.find((h) => h.id === P.heart).name}”上去。末句：${four.note}` },
    { k: '意象关系', w: 15, v: rel.length > 1 ? 5 : rel.length ? 4 : 3, t: rel.length ? rel.slice(0, 2).map(([a, b, t]) => `${name(a)}和${name(b)}：${t}`).join('') : `${pairs[0] ? name(pairs[0][0]) + '和' + name(pairs[0][1]) : '这几样'}各在各的地方，中间那点空，靠第三句来接。` },
    { k: '推进结构', w: 15, v: clamp(2.2 + L[2].n * .8 + (L[2].v > 2 ? .5 : 0)), t: `${K.arc}转在“${T[2]}”：${L[2].note}` },
    { k: '用字', w: 10, v: clamp(3.4 + Math.min(1, sw.length) * .8 - twice.length * .7), t: (sw.length ? sw.map((s) => `“${s.from}”换成了“${s.c}”：${s.note}`).join('') : `还没有动过字。第${'一二三四'[lo]}句的“${P.char(lo)}”可以再掂一掂。`) + twice.map((c) => `“${c}”字出现在两句里，念的时候会撞一下。`).join('') },
    { k: '音韵', w: 10, v: clamp(5 - rh.filter((r) => r === 'out').length * 2 - rh.filter((r) => r === 'near').length - m.filter((x) => x.bad.length).length), t: `押平水韵${[...K.yun].map((y) => `“${y}”`).join('')}部：${[0, 1, 3].filter((i) => !L[i].open).map((i) => [...T[i]].at(-1)).join('、')}。${K.qi === '五古' ? '仄声韵的五言古绝，不讲平仄。' : `${K.qi[0] === '五' ? '五言，' + K.qi[1] : '七言，' + K.qi}起${L[0].open ? '，首句不入韵' : ''}。`}${flaw.length ? flaw.join('，') + '。' : K.qi === '五古' ? '' : '平仄大致合律。'}` },
    { k: '新意', w: 5, v: clamp(avg((l) => l.n) * 1.75), t: L[lo].n < 2 ? `“${T[hi]}”不常见。“${T[lo]}”有点熟，像在哪儿听过。` : `“${T[hi]}”，没怎么见人这么说。` },
  ] };
}

/** 他拿这首诗怎么办：和两句 answer · 借去用 borrow · 学你的腔取笑 mock · 不声不响收起来 keep · 明知出格还叫好 wild
 *  定下来以后存进存档，后面几章他会想起来 */
function fateOf(P, L, best, own, h) {
  if (L.some((l, i) => P.option(i)?.fx.wild)) return 'wild'; if (own && L.some((l) => l.hui)) return 'answer';
  const m = L[best].mood || ''; return m.includes('j') ? 'mock' : L[best].n > 2 || m.includes('q') ? (h & 1 ? 'borrow' : 'keep') : h % 3 ? 'keep' : 'borrow';
}
/** 过了许多年，他把你最好的那句背错一个字：错成当时没选的那一个。只挑不出韵的；没有就背对了 */
export function misquote(P, i) { const o = P.options(i).filter((x) => !x.on && !x.off && !x.fx.wild); return o.length ? o.at(-1).text : P.text(i); }

/** critique(poem, poet, prev?, turn?)：poem 是 Poem；prev 是上一回给他看时的四句（第二次看时传）
 *  turn(键, 几句) → 这回轮到第几句。界面传进来的那个会记住说到哪儿了，一轮说完才从头；不传就按诗算一个
 *  → {say:[台词], notes:[{k,w,v,t}], best:行号, doubt:{line,char,to,text}} */
export function critique(P, poet = 'libai', prev, turn) {
  const V = voiceOf(P.occ, poet), L = P.lines, T = P.texts(), N = notes(P), h = hash(T.join('')) >>> 3, own = poet === (P.occ.poet || 'libai'), who = own ? P.occ.id : poet, his = (i) => own && !!P.occ.lian?.includes(i); // his：联句里他自己写的那几句
  const say1 = (key, a) => a[turn ? turn(who + '.' + key, a.length) : (h >> key.length) % a.length];
  // 最好的一句：句子本身的分量 + 这个人的偏好 + 有没有话专门为它说
  const w = (l, i) => l.v + l.n * (poet === 'libai' ? 1.3 : .7) + (l.mood && [...l.mood].some((m) => V.like.includes(m)) ? 1.2 : 0) + (own && l.say ? 1.5 : 0) + (i > 1 ? .4 : 0) + (N.sw.some((s) => s.i === i) ? .3 : 0) + ((h >> i) & 1) * .5 - (his(i) ? 9 : 0);
  const best = L.reduce((b, l, i) => w(l, i) > w(L[b], b) ? i : b, 0), mood = [...(L[best].mood || '')].sort((a, b) => V.like.includes(b) - V.like.includes(a))[0] || '';
  const moved = P.swaps[best] && L[best].say.includes([...L[best].text][L[best].at]); // 他那句话说的是原来那个字，字换了就不能再这么说
  const bm = V.best[mood] ? mood : '', said = own && L[best].say && !moved ? L[best].say : best === 3 && V.grab ? fill(say1('grab', V.grab), { l: T[3] }) : fill(say1('best' + bm, V.best[bm]), { l: T[best] });
  // 可再推敲之处
  let i = N.rh.indexOf('out'), kind = 'out'; if (i < 0) { i = N.rh.indexOf('near'); kind = 'near'; }
  if (i < 0 && own) { i = L.findIndex((l, j) => l.ask && j !== best && !his(j)); kind = 'ask'; }
  if (i < 0 && N.twice.length && h % 3 === 0) { i = T.findIndex((t) => t.includes(N.twice[0])); kind = 'twice'; }
  if (i < 0) { kind = 'weak'; i = L.reduce((b, l, j) => j !== best && !his(j) && (b < 0 || l.v + l.n + (N.sw.some((s) => s.i === j) ? 1.5 : 0) < L[b].v + L[b].n + (N.sw.some((s) => s.i === b) ? 1.5 : 0)) ? j : b, -1); if (L[i].v + L[i].n > 4 && h % 2) kind = 'fine'; }
  const c = kind === 'out' || kind === 'near' ? [...T[i]].at(-1) : kind === 'twice' ? N.twice[0] : P.char(i), alt = P.options(i).filter((o) => !o.on && !o.off), to = kind !== 'twice' && alt.length ? alt[poet === 'libai' ? alt.length - 1 : 0] : null;
  if (kind === 'weak' && !to) kind = 'fine';
  const doubt = { line: i, char: c, to: to?.c || null, text: kind === 'ask' ? L[i].ask : fill(say1(kind, V[kind]), { l: T[i], c, d: to?.c, i: '一二三四'[i], e: to && kind === 'weak' ? [...T[i]].map((x, j) => j === L[i].at ? to.c : x).join('') : '' }), mark: !!V.hand && kind === 'weak' };
  const ek = V.end[P.heart] ? P.heart : '', end = say1('end' + ek, V.end[ek]), quiet = V.brief && (kind === 'fine' || kind === 'weak' && h % 3 > 0); // 话少的人，多半只说两句
  let say;
  if (prev) { const j = T.findIndex((t, k) => t !== prev[k]); if (j < 0) say = [say1('same', V.same), end]; else { const A = [...prev[j]], B = [...T[j]], k = B.findIndex((x, n) => x !== A[n]), many = T.filter((t, k) => t !== prev[k]).length > 1; const bad = N.rh.includes('out') || N.rh.includes('near'); say = [many && [...prev[j]].filter((x, n) => x !== B[n]).length > 1 ? said : fill(say1('again', V.again), { a: A[k], b: B[k] }), ...(bad ? [doubt.text] : []), end]; } }
  else say = quiet ? [said, end] : [said, doubt.text, end];
  if (quiet) doubt.to = null;
  const fate = fateOf(P, L, best, own, h), hui = fate === 'answer' ? L.find((l) => l.hui).hui : null, F = V.fate?.[fate] || BASE_FATE[fate], after = prev && fate !== 'wild' ? '' : fill(say1('fate' + fate, F), { l: T[best] });
  if (!prev && (fate === 'answer' || fate === 'wild') && say.length > 2) say.pop(); // 他有正事要做，客套就省了
  return { say, fate, after, hui, notes: N.list, best, quote: T[best], mis: misquote(P, best), doubt, poet, about: '以上是照着规矩和常识估的，不算定论。写诗的人自己说了算。' };
}
