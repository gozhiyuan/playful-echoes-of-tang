// 重新生成 src/compose/yundata.js（诗句用到的字的平水韵部、声调、今音）。只有加了新字才要跑：node tools/compose_yun.mjs <资料目录>
// 资料目录里要有（都是开源的，不进仓库）：npm 包 tshet-uinh（《广韵》音系）解到 tu/，opencc 的简繁单字表 st.txt（每行“简<TAB>繁 繁”），pip 包 pypinyin 解到 py/。
// 平水韵部由《广韵》韵目按通行的并韵办法推出；同一个简体字对着几个繁体字的，读音都收。用不着的读音在 yun.js 的 FIX 里剔。
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.resolve(process.argv[2] || ''), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), T0 = createRequire(import.meta.url)(path.join(DIR, 'tu/package/index.js')), T = T0.default || T0;
const P = Object.fromEntries('東东 冬冬 鍾冬 江江 支支 脂支 之支 微微 魚鱼 虞虞 模虞 齊齐 佳佳 皆佳 灰灰 咍灰 真真 臻真 諄真 文文 殷文 欣文 元元 魂元 痕元 寒寒 桓寒 刪删 山删 先先 仙先 蕭萧 宵萧 肴肴 豪豪 歌歌 戈歌 麻麻 陽阳 唐阳 庚庚 耕庚 清庚 青青 蒸蒸 登蒸 尤尤 侯尤 幽尤 侵侵 覃覃 談覃 鹽盐 添盐 嚴盐 咸咸 銜咸 凡咸'.split(' ').map((x) => [...x]));
const tab = (s) => Object.fromEntries(s.split(' ').map((x) => [...x]));
const UP = tab('东董 冬肿 江讲 支纸 微尾 鱼语 虞麌 齐荠 佳蟹 灰贿 真轸 文吻 元阮 寒旱 删潸 先铣 萧筱 肴巧 豪皓 歌哿 麻马 阳养 庚梗 青迥 蒸迥 尤有 侵寝 覃感 盐俭 咸豏'), QU = tab('东送 冬宋 江绛 支寘 微未 鱼御 虞遇 齐霁 佳卦 灰队 真震 文问 元愿 寒翰 删谏 先霰 萧啸 肴效 豪号 歌个 麻祃 阳漾 庚敬 青径 蒸径 尤宥 侵沁 覃勘 盐艳 咸陷'), RU = tab('东屋 冬沃 江觉 真质 文物 元月 寒曷 删黠 先屑 阳药 庚陌 青锡 蒸职 侵缉 覃合 盐叶 咸洽');
const ST = new Map(fs.readFileSync(path.join(DIR, 'st.txt'), 'utf8').split('\n').map((l) => l.split('\t')).map(([a, b]) => [a, (b || '').split(' ')]));
export const read = (c) => { const out = new Set(); for (const x of new Set([...(ST.get(c) || []), c])) for (const e of T.資料.query字頭(x)) { const t = e.音韻地位.聲, r = e.音韻地位.韻, p = P[r]; out.add(t + (r === '祭' ? '霁' : r === '泰' ? '泰' : r === '夬' ? '卦' : r === '廢' ? '队' : t === '平' ? p : t === '上' ? UP[p] : t === '去' ? QU[p] : RU[p])); } return [...out]; };
const lines = new Set();
const { OCCASIONS } = await import('../src/compose/occasions.js'); for (const o of Object.values(OCCASIONS)) { for (const k of o.kernels || []) for (const L of k.pos.flat()) { for (const p of L.opts) lines.add([...L.text].map((c, j) => j === L.at ? p.c : c).join('')); lines.add(L.text); for (const h of L.hui || []) lines.add(h); } for (const x of o.texts?.() || []) lines.add(x); }
const chars = [...new Set([...lines].join(''))].filter((c) => /\p{Script=Han}/u.test(c)).sort(), G = {}, none = []; for (const c of chars) { const r = read(c); if (!r.length) none.push(c); for (const x of r) G[x] = (G[x] || '') + c; }
const py = JSON.parse(execFileSync('python3', ['-I', '-c', `import sys,json;sys.path.insert(0,${JSON.stringify(path.join(DIR, 'py'))})
from pypinyin import pinyin,Style
L=json.load(sys.stdin);print(json.dumps([[p[0] for p in pinyin(l,style=Style.TONE)] for l in L]))`], { input: JSON.stringify([...lines]), maxBuffer: 1 << 26 }).toString()), cnt = {};
[...lines].forEach((l, i) => [...l].forEach((c, j) => { (cnt[c] ||= {})[py[i][j]] = (cnt[c][py[i][j]] || 0) + 1; })); const main = {}, by = {}, odd = {};
for (const c in cnt) { main[c] = Object.entries(cnt[c]).sort((a, b) => b[1] - a[1])[0][0]; by[main[c]] = (by[main[c]] || '') + c; } [...lines].forEach((l, i) => [...l].forEach((c, j) => { if (py[i][j] !== main[c] && /[̀-ͯ]/.test(py[i][j].normalize("NFD"))) (odd[l] ||= []).push(j + py[i][j]); }));
fs.writeFileSync(path.join(ROOT, 'src/compose/yundata.js'), `// 由 tools/compose_yun.mjs 生成，别手改。YUNSHU：声调+平水韵部 → 字；PINYIN：今音 → 字；ODD：某一句里读法不同的字（位置+音）\nexport const YUNSHU = ${JSON.stringify(G)};\nexport const PINYIN = ${JSON.stringify(by)};\nexport const ODD = ${JSON.stringify(Object.fromEntries(Object.entries(odd).map(([k, v]) => [k, v.join()])))};\n`);
console.log(`字 ${chars.length}，广韵没有的：${none.join('')}`);
