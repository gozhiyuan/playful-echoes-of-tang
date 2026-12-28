// 评语：指着这一首说。近似，不是权威；不给总分。
// 台词里的 {l}=那一句，{c}=那个字，{d}=建议换的字，{w}=换了会怎样，{a}/{b}=改前改后的字
import { metre, rhyme } from './yun.js'; import { REPEAT_OK } from './core.js';
const pick = (a, n) => a[Math.abs(n) % a.length], fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k] ?? ''), hash = (s) => [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) | 0, 7);

const VOICE = {
  // 李白：跳、短、爱奇想；老了，轻
  libai: {
    like: 'qj', best: { q: ['“{l}”……这句是你想的？你走路那么小心，想得倒野。'], j: ['“{l}”！哈！再念一遍，我要记住。'], h: ['“{l}”。……话没说完就不说了。这个本事，我没有。'], s: ['“{l}”。实在。我写到这儿，就要飞起来了，你没飞。也好。'], z: ['“{l}”，直着就出来了。直着好，江也是直着下来的。'], '': ['“{l}”，这句有风。'] },
    out: ['“{c}”字跑出韵去了。……追它干什么。跑得好看就行。', '“{c}”不押韵。先生要打手心的。我没当过好学生，我不管。'],
    near: ['“{c}”借了隔壁的韵。借就借，喝酒还有借杯子的。'],
    twice: ['两个“{c}”。你数过没有？……我也不数，我就是说一声。'],
    weak: ['“{l}”，这个“{c}”字，太听话了。换成“{d}”试试？我就随口一说。', '“{c}”……不是不好。就是坐得太正。“{d}”歪一点，你看看。', '“{l}”，我要写，用“{d}”。你别听我的，我写错过一辈子。'],
    fine: ['没什么可挑的。……骗你的。“{c}”字，我还在想。', '挑毛病？我晕船，挑不动。就留着“{c}”。'],
    end: { qing: ['轻不轻，船知道。它方才没再晃了。', '写完了？肩膀是不是松了一点？我看你的松了。'], gui: ['归。……你有地方归么？没有的话，江陵我认得个酒家。', '一路念着这个字，倒把家念近了。'], xi: ['过去了就过去了。可你写下来，它就得在这儿待着了。', '别惜。惜也是要力气的，留着看明天。……我说的，我也做不到。'], yi: ['疑什么。冷是真的，酒是真的，你坐在这儿也是真的。……是吧？', '我也不信。咱们俩，明早起来再信。'], xie: ['谢来谢去，也没写出名字。……没名字好，没名字就都是。', '你替我谢了，我就不用开口了。我这人，不会说谢。'], yuan: ['远。……你是不是要走了？别说，先让我把酒喝了。', '写这么远干什么。人就坐在跟前。'] },
    again: ['换了？“{a}”换成“{b}”。……江面跟着动了一下，你看见没有？', '“{b}”！这个字从哪儿捡来的？比“{a}”腿长。', '“{a}”走了，“{b}”来了。我还有点舍不得“{a}”。'],
    same: ['一个字没动？好。改诗的人多，不改的人胆子大。', '还是原样？那就是这样了。落子无悔，你比我强。'],
  },
  // 杜甫：重沉实、结构；会算账，看得细
  dufu: {
    like: 'sh', best: { s: ['“{l}”，这一句站得住。一个字也推不动。'], h: ['“{l}”，忍着没说。我看出来了，你忍得很辛苦。'], q: ['“{l}”，太白兄看见，要拍桌子的。我也想拍，怕吵醒人。'], j: ['“{l}”，好笑。笑完了，心里有点沉，是不是？'], z: ['“{l}”，说得直。直的话要站在稳的地方，你放对了位置。'], '': ['“{l}”，我抄下来了。抄在账本背面，丢不了。'] },
    out: ['“{c}”字出韵了。我不敢放它过去。你再想想，不急，灯还有油。'],
    near: ['“{c}”借了邻韵，古人也借过。只是借了，要记得还。'],
    twice: ['“{c}”字用了两回。二十八个字，一个都不宽裕，省下一个是一个。'],
    weak: ['“{l}”，“{c}”字我想了很久。换“{d}”呢？……我也说不准，两个都写下来，睡一觉再看。', '第{i}句的“{c}”，轻了一两分。“{d}”会重一点。你掂掂。'],
    fine: ['都妥当。非要说，就是“{c}”。可我也想不出更好的。'],
    end: { qing: ['能写得这样轻，前头一定背过很重的东西。', '松快就好。我替你把这一首收在干的地方。'], gui: ['家里人要是看见，会先看第四句。', '归字最难写。写到了，就像真到了门口。'], xi: ['你舍不得的，我都数了，四样。', '可惜的事记下来，就不算全丢了。'], yi: ['不敢信，是因为从前信过。这一层，你写到了。', '信三分也够走路了。我就是这么走过来的。'], xie: ['没有名字，也该记一笔。你这一首，就是那一笔。', '受过的恩，写小了才是真的。'], yuan: ['路远，鞋要多带一双。我说的是真鞋。', '写的是远，我读着，觉得人还在。'] },
    again: ['“{a}”改成“{b}”。……是。这回四句的分量匀了。', '改了“{b}”字，前后都要跟着听一遍。我听过了，稳的。'],
    same: ['没改？也是。改到不能改，和一个字不改，看着是一样的。'],
  },
  // 王维：留白，话说一半
  wangwei: {
    like: 'h', best: { h: ['“{l}”。……嗯。', '“{l}”。停在这儿，很好。'], s: ['“{l}”，看见了。看见就够了。'], q: ['“{l}”，有点吵。……吵得还算好听。'], j: ['“{l}”。裴迪会笑出声的。我就不出声了。'], z: ['“{l}”，说出来了。……说出来也好。'], '': ['“{l}”，听得见水。'] },
    out: ['“{c}”字，弦外头的音。弹错了，也有人故意这么弹。'],
    near: ['“{c}”，隔壁屋里的声音。听得见，不碍事。'],
    twice: ['有两个“{c}”。……山里鸟叫，一声就够了。'],
    weak: ['“{c}”字还在响。“{d}”会静一些。', '“{l}”。……再轻一点呢？比如“{d}”。'],
    fine: ['不用动了。……“{c}”字旁边，再空一点就好。可惜没地方空。'],
    end: { qing: ['轻了，就不必说轻。你差一点没忍住。', '水平了。'], gui: ['到了，和没到，其实是一条路。', '门在那儿。不急着推。'], xi: ['过去的，就让它在诗里过去。', '……我也有一首，没写完。'], yi: ['疑，是还醒着。', '真的假的，灯底下看，差不多。'], xie: ['谢字写不写，他都不会知道。这样就好。', '无名最好。'], yuan: ['远处不必写满。你留了，我看见了。', '走的时候，不用告诉我。'] },
    again: ['“{b}”。……是比“{a}”静。', '“{a}”去了。屋子里空了一点。好。'],
    same: ['没动。……也好。'],
  },
};

/** 平实的说明，七个维度。v 是 0..5 的约数，不是分数 */
function notes(P) {
  const { lines: L, kernel: K, occ } = P, T = P.texts(), used = P.used(), avg = (f) => L.reduce((s, l) => s + f(l), 0) / 4, clamp = (n) => Math.max(1, Math.min(5, Math.round(n))), name = (i) => `“${occ.images[i].name}”`;
  const vi = L.reduce((b, l, i) => l.img.length && l.v > (L[b]?.v || 0) ? i : b, L.findIndex((l) => l.img.length)), rest = P.images.filter((i) => !used.includes(i));
  const pairs = []; for (let i = 0; i < used.length; i++) for (let j = i + 1; j < used.length; j++) { const t = occ.rel[[used[i], used[j]].sort().join('+')]; pairs.push([used[i], used[j], t]); } const rel = pairs.filter((p) => p[2]);
  const m = T.map((t, i) => metre(t, K.qi, i)), rh = T.map((t, i) => i === 2 ? 'in' : rhyme([...t].at(-1), K.yun)), sw = L.map((l, i) => P.swaps[i] && { i, c: P.swaps[i], from: [...l.text][l.at], note: P.option(i)?.note }).filter(Boolean), twice = Object.keys(REPEAT_OK).filter((c) => T.filter((t) => t.includes(c)).length > 1);
  const flaw = [...rh.map((r, i) => r === 'in' ? 0 : `“${[...T[i]].at(-1)}”${r === 'near' ? '借了邻韵' : '出了韵'}`), ...m.map((x, i) => x.bad.length ? `第${'一二三四'[i]}句念着有点拗` : x.soft.includes('拗救') ? `第${'一二三四'[i]}句拗了一下，又救回来了` : 0)].filter(Boolean);
  const hi = L.reduce((b, l, i) => l.n > L[b].n ? i : b, 0), lo = L.reduce((b, l, i) => l.n < L[b].n ? i : b, 0), four = L[3];
  return { m, rh, sw, twice, hi, lo, vi, list: [
    { k: '意象表达', w: 25, v: clamp(avg((l) => l.v) * 1.45 + (used.length > 2 ? .6 : 0)), t: `最看得见的一句是“${T[vi]}”。${rest.length ? `圈了${rest.map(name).join('、')}，没写进来。没写进来的，也是一种写法。` : '圈的几样，都写进来了。'}` },
    { k: '情思连贯', w: 20, v: clamp(3 + (four.v + four.n >= 5 ? 1.4 : four.v + four.n >= 4 ? .8 : 0) - (L[0].n + L[1].n < 3 ? .6 : 0)), t: `四句都朝着“${occ.hearts.find((h) => h.id === P.heart).name}”去。末句${/^[：。]/.test(four.note) ? '' : '：'}${four.note}` },
    { k: '意象关系', w: 15, v: rel.length > 1 ? 5 : rel.length ? 4 : 3, t: rel.length ? rel.slice(0, 2).map(([a, b, t]) => `${name(a)}和${name(b)}：${t}`).join('') : `${pairs[0] ? name(pairs[0][0]) + '和' + name(pairs[0][1]) : '这几样'}各在各的地方，中间那点空，靠第三句来接。` },
    { k: '推进结构', w: 15, v: clamp(2.2 + L[2].n * .8 + (L[2].v > 2 ? .5 : 0)), t: `${K.arc}转在“${T[2]}”：${L[2].note}` },
    { k: '用字', w: 10, v: clamp(3.4 + Math.min(1, sw.length) * .8 - twice.length * .7), t: (sw.length ? sw.map((s) => `“${s.from}”换成了“${s.c}”：${s.note}`).join('') : `还没有动过字。第${'一二三四'[lo]}句的“${P.char(lo)}”可以再掂一掂。`) + twice.map((c) => `“${c}”字出现在两句里，念的时候会撞一下。`).join('') },
    { k: '音韵', w: 10, v: clamp(5 - rh.filter((r) => r === 'out').length * 2 - rh.filter((r) => r === 'near').length - m.filter((x) => x.bad.length).length), t: `押平水韵“${K.yun}”部：${[0, 1, 3].map((i) => [...T[i]].at(-1)).join('、')}。${K.qi}起，首句入韵。${flaw.length ? flaw.join('，') + '。' : '平仄大致合律。'}` },
    { k: '新意', w: 5, v: clamp(avg((l) => l.n) * 1.75), t: L[lo].n < 2 ? `“${T[hi]}”不常见。“${T[lo]}”有点熟，像在哪儿听过。` : `“${T[hi]}”，没怎么见人这么说。` },
  ] };
}

/** critique(poem, poet, prev?)：poem 是 Poem；prev 是上一回给他看时的四句（第二次看时传）
 *  → {say:[台词], notes:[{k,w,v,t}], best:行号, doubt:{line,char,to,text}} */
export function critique(P, poet = 'libai', prev) {
  const V = VOICE[poet] || VOICE.libai, L = P.lines, T = P.texts(), N = notes(P), h = hash(T.join('')) >>> 3, own = poet === (P.occ.poet || 'libai');
  // 最好的一句：句子本身的分量 + 这个人的偏好 + 有没有话专门为它说
  const w = (l, i) => l.v + l.n * (poet === 'libai' ? 1.3 : .7) + (l.mood && [...l.mood].some((m) => V.like.includes(m)) ? 1.2 : 0) + (own && l.say ? 1.5 : 0) + (i > 1 ? .4 : 0) + (N.sw.some((s) => s.i === i) ? .3 : 0) + ((h >> i) & 1) * .5;
  const best = L.reduce((b, l, i) => w(l, i) > w(L[b], b) ? i : b, 0), mood = [...(L[best].mood || '')].sort((a, b) => V.like.includes(b) - V.like.includes(a))[0] || '';
  const moved = P.swaps[best] && L[best].say.includes([...L[best].text][L[best].at]); // 他那句话说的是原来那个字，字换了就不能再这么说
  const said = own && L[best].say && !moved ? L[best].say : fill(pick(V.best[mood], h), { l: T[best] });
  // 可再推敲之处
  let i = N.rh.indexOf('out'), kind = 'out'; if (i < 0) { i = N.rh.indexOf('near'); kind = 'near'; }
  if (i < 0 && own) { i = L.findIndex((l, j) => l.ask && j !== best); kind = 'ask'; }
  if (i < 0 && N.twice.length && h % 3 === 0) { i = T.findIndex((t) => t.includes(N.twice[0])); kind = 'twice'; }
  if (i < 0) { kind = 'weak'; i = L.reduce((b, l, j) => j !== best && (b < 0 || l.v + l.n + (N.sw.some((s) => s.i === j) ? 1.5 : 0) < L[b].v + L[b].n + (N.sw.some((s) => s.i === b) ? 1.5 : 0)) ? j : b, -1); if (L[i].v + L[i].n > 4 && h % 2) kind = 'fine'; }
  const c = kind === 'out' || kind === 'near' ? [...T[i]].at(-1) : kind === 'twice' ? N.twice[0] : P.char(i), alt = P.options(i).filter((o) => !o.on && !o.off), to = kind !== 'twice' && alt.length ? alt[poet === 'libai' ? alt.length - 1 : 0] : null;
  if (kind === 'weak' && !to) kind = 'fine';
  const doubt = { line: i, char: c, to: to?.c || null, text: kind === 'ask' ? L[i].ask : fill(pick(V[kind], h >> 2), { l: T[i], c, d: to?.c, i: '一二三四'[i] }) };
  const end = pick(V.end[P.heart] || V.end.qing, h >> 4);
  let say;
  if (prev) { const j = T.findIndex((t, k) => t !== prev[k]); if (j < 0) say = [pick(V.same, h), end]; else { const A = [...prev[j]], B = [...T[j]], k = B.findIndex((x, n) => x !== A[n]), many = T.filter((t, k) => t !== prev[k]).length > 1; const bad = N.rh.includes('out') || N.rh.includes('near'); say = [many && [...prev[j]].filter((x, n) => x !== B[n]).length > 1 ? said : fill(pick(V.again, h >> 1), { a: A[k], b: B[k] }), ...(bad ? [doubt.text] : j !== best ? [said] : []), end]; } }
  else say = [said, doubt.text, end];
  return { say, notes: N.list, best, doubt, poet, about: '以上是照着规矩和常识估的，不算定论。写诗的人自己说了算。' };
}
