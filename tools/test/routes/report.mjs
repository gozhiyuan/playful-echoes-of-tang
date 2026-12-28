// docs/V2/ROUTES.md：每一条藏着的东西，要什么、对账对得上没有、真走过没有。没走过就写没走过。
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from '../lib/load.mjs';
const esc = (s) => String(s ?? '').replace(/\|/g, '｜').replace(/\n/g, ' '), NAME = { road: '路', poem: '诗', again: '重走', cross: '照应', ending: '结局' };
/** 把条件念成人话的一半：旗标留原名，运算换成字 */
const cn = (c) => esc(String(c).replace(/&&/g, '且').replace(/\|\|/g, '或').replace(/!\s*(?=[a-z(])/g, '没有 ').replace(/flag\./g, '').replace(/\bagain\b/g, '重走').replace(/knows\./g, '上一遍知道 ').replace(/hour/g, '时辰').replace(/road\./g, '走过 ').replace(/memo\./g, '记得 ').replace(/bond\./g, '情分 ').replace(/count\.images/g, '意象数'));
export function hiddenOf(e) { return e.kind === 'ending' || e.kind === 'again' || e.kind === 'road' && (e.hidden || e.again); }
export function writeRoutes({ X, R, A, P, K, F, L, commit, chapterHash, walkHash, chain }) {
  const I = X.I, segs = L.segs || {}, pe = L.entries || {}, stale = (id) => segs[id] && (segs[id].walk !== walkHash(R.W[id] || { }) || segs[id].content !== chapterHash(I.B, R.W[id]?.ch)); const spots = (a) => { if (!a.seg) return ''; const s = R.W[a.seg]; return s; };
  const played = (a) => { const p = pe[a.e.id]; if (!p) { const s = a.seg && segs[a.seg]; return s && !s.ok ? ['没过', `走法 ${a.seg} 没走通`] : ['没走过', '']; } const all = p.n.length === a.e.marks.length, old = !R.W[p.seg] || stale(p.seg); return [all ? '过' : `过 ${p.n.length}/${a.e.marks.length} 处`, `${p.commit}${old ? '，之后内容改过' : ''}`]; };
  const say = (u) => u[0] === '“' ? '答' + esc(u.slice(0, 18)) + '”' : cn(u); // 条件照剧本原样，换成中文连词
  const need = (e) => { const out = (e.where || []).slice(0, 2).map((w) => { const own = w.kind === 'actor' || w.kind === 'hotspot' || w.kind === 'gaze' || w.kind === 'touch' ? null : I.way(w.ch, w.node, w.up || []), h = own?.hub, c = [...new Set([...(own ? own.up : w.up || []), ...(w.cond && w.cond !== 'else' ? [w.cond] : [])])].filter((u) => u && u !== 'else'); if (w.need) c.push(w.need); return [h ? `去“${esc(h.name)}”${h.era ? `（${h.era}）` : ''}` : own ? '章里必经' : '', ...c.map(say)].filter(Boolean).join('；'); }).filter(Boolean); if (e.kind === 'cross') out.unshift(cn(`${e.key}${e.val != null ? `=='${e.val}'` : ''}`) + `（${(e.from || []).join('、')} 写下）`); return [...new Set(out)].join(' ／ ').slice(0, 260); };
  const how = (a) => { const s = a.seg && R.W[a.seg]; if (!s) return ''; return `${a.seg}`; }, seen = (a) => a.ok ? '过' : a.some ? `过 ${a.M.filter((x) => x.segs.length).length}/${a.M.length} 处` : a.M.some((x) => K[x.m]) ? '到不了' : '还没有走法';
  const row = (a) => { const [p, at] = played(a), e = a.e; return `| \`${esc(e.id.replace(/^[^:]+:/, ''))}\` | ${esc(e.name).slice(0, 34)} | ${need(e)} | ${how(a)} | ${seen(a)} | ${p}${at ? `（${at}）` : ''} | ${F[e.id] || '—'} |`; };
  const H = '| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |\n|---|---|---|---|---|---|---|', T = (n, L2) => `## ${n}（${L2.length}）\n\n${H}\n${L2.map(row).join('\n')}\n`; const hid = A.filter((a) => hiddenOf(a.e)), by = (k, f = () => true) => A.filter((a) => a.e.kind === k && f(a.e)); const cnt = (L2) => { const q = L2.map(played); return `${L2.length} 条，对账过 ${L2.filter((a) => a.ok).length}，真走过 ${q.filter(([p]) => p === '过').length}，走过一部分 ${q.filter(([p]) => /^过 /.test(p)).length}，没走过 ${q.filter(([p]) => p === '没走过').length}，没走通 ${q.filter(([p]) => p === '没过').length}，还没有走法 ${L2.filter((a) => !a.some).length}`; };
  const luck = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/test/routes/clues.json'), 'utf8')); } catch { return {}; } })();
  const txt = `# 藏着的路：走不走得到

自动生成：\`npm run test:routes -- --write\`（${commit}）。别手改；想说的话写进 \`HIDDEN.md\`。

- **对账**：不开浏览器，用游戏自己的剧本执行器和条件，照一张明写的清单（\`tools/test/routes/walks.json\`：去哪个热点、揭到哪一年、答哪句话）从序章一步一步走过来，前一章的存档接后一章。不掷骰子。清单和剧本对不上就算没过。
- **真走**：同一张清单，在浏览器里真按键（方向键走、拖鼠标转头、E、F、Q、数字键、空格），不瞬移、不改旗标；章与章之间接的是上一段真走出来的存档。画面不渲染、诗影跳过。**没走过就写没走过**；走过以后剧本又改了，也注明。
- 条目从剧本里自动找：新写一条藏路、一处照应，没有走法能到，\`npm run test:routes\` 就报“没有覆盖”。

## 数

- 藏着的（隐藏路、重走才有的、四个结局）：${cnt(hid)}
- 前后照应：${cnt(by('cross'))}
- 进诗卷的诗：${cnt(by('poem'))}
- 其余写进卷末的路：${cnt(by('road', (e) => !hiddenOf(e)))}
- 走法 ${Object.keys(R.W).length} 段，真走通 ${Object.keys(R.W).filter((i) => segs[i]?.ok).length} 段

## 八条整本书

| 走法 | 章 | 意象 | 情分（李 杜 王 小满） | 对账 | 真走 | 小说与影片（清单） | 小说与影片（真走出来的存档） |
|---|---|---|---|---|---|---|---|
${P.map((p) => { const C = chain(R.W, p.id), r = R.out.get(p.id), n = C.filter((c) => segs[c]?.ok).length; return `| ${p.id} | ${C.length} | ${r.state.images.length} | ${['libai', 'dufu', 'wangwei', 'xiaoman'].map((k) => r.state.bond[k]).join(' ')} | 过 → ${I.B.endings[r.end].title} | ${n === C.length ? '过' : n ? `走了 ${n}/${C.length} 段` : '没走过'} | ${p.bad.length ? '写错 ' + p.bad.length + ' 处' : `对得上（${p.paras} 段，${p.beats} 句旁白）`} | ${((b) => !b ? '没对过' : b.bad.length ? '写错 ' + b.bad.length + ' 处' : `对得上（${b.paras} 段，${b.beats} 句，${b.commit}${b.drift ? `；路上有 ${b.drift} 处跟清单不一样` : ''}）`)(L.books?.[p.id])} |`; }).join('\n')}

${Object.keys(K).length ? `## 到不了的，和为什么\n\n${Object.entries(K).map(([k, v]) => `- \`${esc(k)}\`：${v}`).join('\n')}\n\n` : ''}${Object.keys(luck).length ? `## 世界里有没有线索\n\n| 条目 | 线索 | 判断 |\n|---|---|---|\n${Object.entries(luck).map(([k, [c, j]]) => `| ${k} | ${esc(c)} | ${j} |`).join('\n')}\n` : ''}
${T('四个结局', by('ending'))}
${T('隐藏的路', by('road', hiddenOf))}
${T('重走才有的', by('again'))}
${T('前后照应', by('cross'))}
${T('进诗卷的诗', by('poem'))}
${T('写进卷末的路', by('road', (e) => !hiddenOf(e)))}`;
  fs.writeFileSync(path.join(ROOT, 'docs/V2/ROUTES.md'), txt.replace(/\n{3,}/g, '\n\n'));
  // HIDDEN.md 第一张表的末两列：按节点名认条目
  const f = path.join(ROOT, 'docs/V2/HIDDEN.md'); let on = 0; const H2 = fs.readFileSync(f, 'utf8').split('\n').map((l) => {
    if (/^\| 诗 \| 在哪 \|/.test(l)) { on = 1; return l.replace(/ 对账 \| 真走 \|$/, '') .replace(/\|\s*$/, '| 对账 | 真走 |'); } if (!on) return l; if (!l.startsWith('|')) { on = 0; return l; } const cut = l.split('|').slice(0, 6).join('|') + '|'; if (/^\|---/.test(l)) return cut + '---|---|';
    const N = [...l.matchAll(/`(\w+)`/g)].map((m) => m[1]), a = A.find((a) => a.e.kind === 'poem' && a.e.where.some((w) => N.some((n) => w.node === n || w.node.startsWith(n)))) || A.find((a) => a.e.where?.some((w) => N.some((n) => w.node.startsWith(n)))); if (!a) return cut + ' 没认出条目 | 没认出条目 |'; const [p, at] = played(a); return `${cut} ${seen(a)}（${a.seg || '—'}） | ${p}${at ? `（${at}）` : ''} |`; }).join('\n');
  fs.writeFileSync(f, H2);
}
