// 个性化对账：玩家没做过的事，小说、影片旁白、字幕里一句都不许有；做过的，要写到。
// 依据是“走到过哪个节点、答过哪句话”（走法自己记的），不是旗标——旗标写错了，这里也看得出来。
import { load } from '../lib/load.mjs'; import { sides } from './extra.mjs';
/** [名字, 做过没有(seen, state), 小说里对应的话, 影片里对应的话]。对应的话写 null 表示那一边不提 */
export const FACTS = [
  ['烧了诗', (h) => h('ch5|node|ch5_burn'), null, /我们烧了诗/], ['没有烧诗', (h) => !h('ch5|node|ch5_burn'), null, /我们没有烧那几箱诗/],
  ['庐山把末句说给他', (h, F) => F.told_line === true, null, /最后那一句，是我告诉他的/], ['末句是他自己喊的', (h, F) => F.told_line !== true, null, /最后那一句，他自己喊出来了/],
  ['答应小满明年来', (h, F) => F.c2_promise === 'yes', null, /我说，来。我不知道我凭什么/], ['没有答应小满', (h, F) => F.c2_promise !== 'yes', null, /我说，我不知道。她点点头/],
  ['露台全说了', (h) => h('路:c4_truth'), null, /我都告诉他了/], ['多住一天', (h) => h('路:c4_day'), null, /再待一天吧/],
  ['扶他去江边', (h) => h('路:r7_river'), null, /我扶他去江边看月亮/], ['守了他一夜', (h) => h('路:r7_bed') || h('路:r7_deng') /* 吹了灯也是守着 */, null, /我们没有出门。我守着他/],
  ['留下', (h) => h('结局:end_liubai'), null, /这一次，我没有回去/], ['回来', (h) => !h('结局:end_liubai'), null, /我照旧上班/],
  ['跟他说子美过得苦', (h) => h('ch6|choice|ch6_t_dufu||他过得苦，可是每天都在写。'), null, /我说，他过得苦，可是每天都在写/], ['当涂见到小满', (h) => h('ch7|node|ch7_xm_meet'), null, /小满也来了，二十九岁/], ['托他问月亮', (h, F) => !!F.c4_remember, null, /你替我问问月亮吧/],
  ['天姥：掀开叫他看底下', (h) => h('ch4b|choice|tm_xian||掀开一角，让他看底下。'), null, /那头熊，是他啊/], ['天姥：陪他站着', (h) => h('ch4b|choice|tm_xian||（不说话，陪他站着）'), null, /你怎么不劝我/],
  ['在镜湖见过贺知章', (h, F) => !!F.tm_he, null, /水边有个老头在钓月亮/], ['一家人种桃树', (h, F) => F.leave_peach === 'all', null, /他们在楼东头种了一棵桃树/],
  ['告诉杜甫他遇赦了', (h) => h('路:w8_told'), null, /他遇赦了，坐船往回走/], ['什么也没告诉杜甫', (h) => h('ch6b|node|w8_li_kept'), null, /分了一半给我/], ['替杜甫把信带走', (h) => h('路:w8_letter'), null, /我见着他，就交给他/],
  ['月下长桌', (h) => h('路:r7_banquet'), /白纸中间有一张长桌，坐满了人/, null],
];
export async function makePerson(X) {
  const N = await load('/src/novel/compile.js'), PL = await load('/src/studio/plan.js'), F = (await load('/src/books/tang/films/index.js')).default, B = X.I.B, D = N.dataOf(B);
  const SD = sides(B), SP = Object.fromEntries(B.encounters.map((p) => ['x_' + p.id, p])); const NV = new Map(); // 剧本里每一句 @novel → 它在哪一章
  for (const c of [...B.chapters, ...sides(B)]) for (const m of c.story.matchAll(/^\s*@novel\s+(.+)$/gm)) NV.set(m[1].trim(), c.id);
  const fmt = (s, st) => String(s).replace(/\{name\}/g, st.player.name).replace(/\{word\}/g, st.flags.xiaoman_word || '月').replace(/[「『]/g, '“').replace(/[」』]/g, '”').replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1');
  const bare = (t) => String(t).replace(/\{(if|need)[^}]*\}/g, '').replace(/[^\p{L}\p{N}]/gu, ''); // 书里认选项时不看标点
  const text = (st) => { const n = N.compile(st, B); return { n, paras: n.chapters.flatMap((c) => c.blocks.map((b) => ({ ch: c.id, ...b }))), all: JSON.stringify([n.title, n.subtitle, n.author, n.colophon, n.chapters, n.appendix]) }; };
  const film = async (st) => { const s = F.stateOf(st), out = []; for (const id of F.movie(s)) { const J = await F.journey(id, s); for (const b of J.beats) { if (b.cap) out.push({ id: '', film: id, zh: b.cap[0], en: b.cap[1] }); if (b.say) { const say = b.pick ? PL.part({ dur: 9, at: 0 }, b, false)[1].say : b.say; out.push({ id: b.id, film: id, zh: say[0], en: say[1] }); } for (const q of b.shots || []) if (q.verse) out.push({ id: b.id || '', film: id, zh: q.verse.lines.join(''), by: q.verse.by, verse: 1 }); else if (q.words) out.push({ id: b.id, film: id, zh: JSON.stringify(q.words).replace(/\[\[/g, '['), word: 1 }); } } return out; };
  /** 一整本：st 末状态，seen 整条路上走过的记号 */
  async function check(st, seen) {
    const bad = [], h = (k) => seen.has(k), T = text(st), M = await film(st), L = st.log.flatMap((l) => l.t === 'side' ? l.log : [l]), said = new Set(L.filter((l) => l.t === 'novel').map((l) => l.text)), chosen = new Set(L.filter((l) => l.t === 'choice').map((l) => l.node + '|' + l.text)); const plain = T.paras.filter((b) => b.t === 'p');
    // 1 剧本里写给小说的每一段：走到的都在，没走到的一段都不在
    for (const [raw, ch] of NV) { const t = fmt(raw, st), got = plain.some((p) => p.text === t), run = [...said].some((s) => fmt(s, st) === t); if (got && !run) bad.push(`小说里有没走到的一段（${ch}）：${t.slice(0, 40)}`); if (!got && run) { const head = t.slice(0, 9); if (!plain.some((p) => p.text.startsWith(head))) bad.push(`小说丢了一段（${ch}）：${t.slice(0, 40)}`); } }
    // 2 不是剧本写的段落，必须是“选了这句话”换来的
    const table = D.choices || {}; const okText = new Set([...said].map((s) => fmt(s, st))); for (const p of plain) { if (okText.has(p.text)) continue; const src = []; for (const [node, TT] of [...new Set([...Object.keys(table), ...Object.keys(D.choiceFix || {})])].map((n) => [n, table[n] || {}])) for (const [k, v0] of Object.entries({ ...TT, ...(D.choiceFix?.[node]?.(st) || {}) })) { const v = typeof v0 === 'function' ? v0(st) : v0, vv = fmt(Array.isArray(v) ? v[1] : v[0] === '+' ? v.slice(1) : v, st); if (p.text.includes(vv.slice(0, 24))) src.push([node, k]); } if (!src.length) { if (!/^我说：/.test(p.text)) bad.push(`小说里来路不明的一段（${p.ch}）：${p.text.slice(0, 50)}`); continue; } if (!src.some(([node, k]) => [...chosen].some((c) => c.startsWith(node + '|') && bare(c.slice(node.length + 1)).startsWith(bare(k))))) bad.push(`小说写了没选过的话（${src[0][0]}）：${p.text.slice(0, 40)}`); }
    // 3 署名、结局、自己的诗、诗卷
    if (T.n.author !== st.player.name || !T.n.subtitle.includes(st.player.name)) bad.push('署名不对：' + T.n.author); const en = T.paras.filter((b) => b.t === 'ending'); if (en.length !== 1 || en[0].id !== st.endings.at(-1)) bad.push(`结局页不对：${en.map((e) => e.id)}，走的是 ${st.endings.at(-1)}`); for (const [id, e] of Object.entries(B.endings)) if (id !== st.endings.at(-1) && plain.some((p) => p.text.includes(e.text.slice(0, 18)))) bad.push('写进了别的结局：' + id);
    const my = T.paras.filter((b) => b.t === 'mypoem').map((b) => b.lines.join()); for (const p of st.myPoems) if (!my.includes(p.lines.join())) bad.push('自己的诗没收进去：' + p.lines[0]); const po = new Set(T.paras.filter((b) => b.t === 'poem').map((b) => b.id)); for (const id of st.poems) if (!po.has(id)) bad.push('诗没收进去：' + id); for (const id of po) if (!st.poems.includes(id)) bad.push('收了没得过的诗：' + id);
    // 外传：去过的单成一章，没去过的一章也没有；它的路、“他记得”、诗都跟着回到主线存档里
    const been = new Set([...seen].map((k) => /^(x_\w+)\|/.exec(k)?.[1]).filter(Boolean)); for (const c of SD) { const got = T.n.chapters.filter((q) => q.id === 'x:' + c.id).length; if (got !== +been.has(c.id)) bad.push(`外传《${c.title}》${been.has(c.id) ? '去过，小说里' + got + '章' : '没去过，小说里有'}`); for (const [B2, L2, zh2] of [['roads', st.roads, '路'], ['memos', st.memos, '记得']]) for (const [id, r] of Object.entries(SP[c.id][B2] || {})) { const was = B2 === 'roads' ? seen.has('路:' + id) : null; if (was !== null && (L2 || []).includes(id) !== was) bad.push(`外传带回来的${zh2}不对：${id} ${was ? '走过，没带回来' : '没走过，带回来了'}`); } if (been.has(c.id) && !st.flags[c.id + '_done']) bad.push(`外传《${c.title}》走完了，没有记号`); }
    // 4 对照表：小说、影片
    const zh = M.map((x) => x.zh).join('\n'), nv = plain.map((p) => p.text).join('\n'); for (const [name, did, rn, rf] of FACTS) { const d = !!did(h, st.flags); if (rn && rn.test(nv) !== d) bad.push(`小说：“${name}”${d ? '做过，没写' : '没做过，写了'}`); if (rf && rf.test(zh) !== d) bad.push(`影片：“${name}”${d ? '做过，没讲' : '没做过，讲了'}`); }
    if (st.flags.xiaoman_word && !M.some((x) => x.word && x.zh.includes(st.flags.xiaoman_word))) bad.push('影片里小满学的字不对'); for (const x of M) if (x.by && x.by !== st.player.name) bad.push('影片里诗的署名不对：' + x.by); if (/\{(name|word|verse)\}|undefined|null|\[\[/.test(nv + zh)) bad.push('有没填上的空');
    return { bad, paras: plain.length, words: T.n.words, beats: M.length, facts: FACTS.filter(([, d]) => d(h, st.flags)).map((f) => f[0]) };
  }
  return { check, text, film, NV };
}
