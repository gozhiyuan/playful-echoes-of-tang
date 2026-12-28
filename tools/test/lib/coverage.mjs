// 剧情覆盖：哪些节点、选项、支路，走了很多遍也没碰到。写成 out/coverage/story.md 给写剧本的人看。
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './load.mjs';
export function rows(S) { return [...S.COV.values()].map((c) => ({ ...c, rate: c.seen ? c.runs / c.seen : 0 })); }
export async function writeCoverage(S, B, N, file = 'out/coverage/story.md') {
  const R = rows(S), dir = path.join(ROOT, path.dirname(file)); fs.mkdirSync(dir, { recursive: true }); const K = { node: '节点', choice: '选项', branch: '支路' }, f = (c) => (B.chapters.find((x) => x.id === c)?.file || c) + '.story';
  const L = [`# 剧情覆盖（随机走 ${N} 遍整本书）`, '', '“从没碰到”= 这么多遍里一次也没有。多半是条件互相矛盾、被前面的支路挡住，或者只有特别的走法才有；请写剧本的人逐条看：想让人看到的就松一松条件，防万一写的就不用管。', '“很少”= 不到 2% 的人会看到。隐藏内容本来就该少，别的不该。', '算法见 `tools/test/lib/sim.mjs`：条件和状态用的是游戏本身的代码，走路、小玩法的输赢是随机的，不含“走不走得过去”。', '', '| 章 | 节点 | 选项 | 支路 | 从没碰到 | 很少 |', '|---|---|---|---|---|---|'];
  const T = {}; for (const c of B.chapters) { const r = R.filter((x) => x.ch === c.id), zero = r.filter((x) => !x.runs), rare = r.filter((x) => x.runs && x.rate < .02); T[c.id] = { zero, rare }; const n = (k) => { const q = r.filter((x) => x.kind === k); return `${q.filter((x) => x.runs).length}/${q.length}`; }; L.push(`| ${c.id} ${c.title} | ${n('node')} | ${n('choice')} | ${n('branch')} | ${zero.length} | ${rare.length} |`); }
  const line = (x) => `- ${K[x.kind]} \`${x.node}\`${x.line ? ` 第 ${x.line} 行` : ''}${x.cond ? ` 条件 \`${x.cond}\`` : ''}${x.need ? ` 需要 \`${x.need}\`` : ''}${x.text ? `：${x.text.slice(0, 32)}` : ''}${x.runs ? `（${(x.rate * 100).toFixed(1)}%）` : ''}`;
  for (const c of B.chapters) { const { zero, rare } = T[c.id]; if (!zero.length && !rare.length) continue; L.push('', `## ${c.id} ${c.title}（${f(c.id)}）`); if (zero.length) L.push('', '**从没碰到**', '', ...zero.map(line)); if (rare.length) L.push('', '**很少**', '', ...rare.sort((a, b) => a.rate - b.rate).map(line)); }
  fs.writeFileSync(path.join(ROOT, file), L.join('\n') + '\n'); fs.writeFileSync(path.join(dir, 'story.json'), JSON.stringify(R)); return T;
}
