// 作诗内容校验：node tools/compose_check.mjs [随机打印几首=20] [--occ c6] [--heart qing] [--kernel qing1] [--seed 7]
// 查：字数、缺字、平仄、韵脚、重字、意象标注、标签衔接、推敲候选、与名句雷同、每种意象组合的出路；最后随机打印供人读。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Poem, fits, REPEAT_OK } from '../src/compose/core.js'; import { metre, rhyme, tone, YUN } from '../src/compose/yun.js'; import { OCCASIONS } from '../src/compose/occasions.js';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2), arg = (k) => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1]; };
const N = /^\d+$/.test(argv[0] || '') ? +argv[0] : 20; let seed = +(arg('seed') || Date.now() % 1e6), err = 0, warn = 0;
const rnd = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const E = (...a) => { err++; console.log('错', ...a); }, W = (...a) => { warn++; console.log('注', ...a); };

// 名句库：本书收的诗 + 手记的熟句（与白帝、江行、舟月酒、归乡有关的多收些）
const KNOWN = `朝辞白帝彩云间 千里江陵一日还 两岸猿声啼不住 轻舟已过万重山 孤帆远影碧空尽 唯见长江天际流 天门中断楚江开 碧水东流至此回 两岸青山相对出 孤帆一片日边来 峨眉山月半轮秋 影入平羌江水流 夜发清溪向三峡 思君不见下渝州 飞流直下三千尺 疑是银河落九天 桃花潭水深千尺 不及汪伦送我情 仰天大笑出门去 我辈岂是蓬蒿人 长风破浪会有时 直挂云帆济沧海 两人对酌山花开 一杯一杯复一杯 我寄愁心与明月 随君直到夜郎西 天生我材必有用 抽刀断水水更流 举杯消愁愁更愁 人生在世不称意 明朝散发弄扁舟 白发三千丈 不知明镜里 何处得秋霜 清风朗月不用一钱买 玉山自倒非人推 总为浮云能蔽日 长安不见使人愁 黄牛滩 三朝上黄牛 三暮行太迟 三朝又三暮 不觉鬓成丝 朝发黄牛 暮宿黄牛 朝见黄牛 暮见黄牛
月落乌啼霜满天 江枫渔火对愁眠 姑苏城外寒山寺 夜半钟声到客船 春潮带雨晚来急 野渡无人舟自横 朱雀桥边野草花 乌衣巷口夕阳斜 旧时王谢堂前燕 飞入寻常百姓家 山围故国周遭在 潮打空城寂寞回 沉舟侧畔千帆过 病树前头万木春 杨柳青青江水平 闻郎江上唱歌声 东边日出西边雨 道是无晴却有晴 白帝城头春草生 白盐山下蜀江清 瞿塘嘈嘈十二滩 长恨人心不如水 等闲平地起波澜 巫峡苍苍烟雨时 清猿啼在最高枝 个里愁人肠自断 由来不是此声悲 曾经沧海难为水 除却巫山不是云 少小离家老大回 乡音无改鬓毛衰 儿童相见不相识 笑问客从何处来 近乡情更怯 不敢问来人 独在异乡为异客 每逢佳节倍思亲 劝君更尽一杯酒 西出阳关无故人 洛阳亲友如相问 一片冰心在玉壶 莫愁前路无知己 天下谁人不识君 海内存知己 天涯若比邻 同是天涯沦落人 相逢何必曾相识 醉吟商 别时茫茫江浸月 唯见江心秋月白 江流有声断岸千尺
无边落木萧萧下 不尽长江滚滚来 万里悲秋常作客 百年多病独登台 即从巴峡穿巫峡 便下襄阳向洛阳 白日放歌须纵酒 青春作伴好还乡 却看妻子愁何在 漫卷诗书喜欲狂 剑外忽传收蓟北 初闻涕泪满衣裳 风急天高猿啸哀 渚清沙白鸟飞回 听猿实下三声泪 奉使虚随八月槎 画省香炉违伏枕 山楼粉堞隐悲笳 窗含西岭千秋雪 门泊东吴万里船 两个黄鹂鸣翠柳 正是江南好风景 落花时节又逢君 飘飘何所似 天地一沙鸥 星垂平野阔 月涌大江流 名岂文章著 细草微风岸 危樯独夜舟 露从今夜白 月是故乡明 飞星过水白 落月动沙虚 沙上凫雏傍母眠 春江水暖鸭先知 人生不相见 动如参与商 今夕复何夕 共此灯烛光 少壮能几时 鬓发各已苍 夜雨剪春韭 新炊间黄粱 明日隔山岳 世事两茫茫 夜阑更秉烛 相对如梦寐
此情可待成追忆 只是当时已惘然 何当共剪西窗烛 却话巴山夜雨时 相见时难别亦难 东风无力百花残 春心莫共花争发 一寸相思一寸灰 烟笼寒水月笼沙 夜泊秦淮近酒家 清明时节雨纷纷 借问酒家何处有 牧童遥指杏花村 十年一觉扬州梦 山顶千门次第开 一骑红尘妃子笑 落魄江湖载酒行 停车坐爱枫林晚 白云生处有人家 多情自古伤离别 今宵酒醒何处 杨柳岸晓风残月 执手相看泪眼 竟无语凝噎 天寒白屋贫 柴门闻犬吠 风雪夜归人 青山遮不住 毕竟东流去 我见青山多妩媚 料青山见我应如是 众里寻他千百度 蓦然回首 那人却在灯火阑珊处 青山欲共高人语 联翩万马来无数 叠嶂西驰 万马回旋 小舟从此逝 江海寄余生 回首向来萧瑟处 归去 也无风雨也无晴 人生如逆旅 我亦是行人 人生到处知何似 应似飞鸿踏雪泥 泥上偶然留指爪 鸿飞那复计东西 不识庐山真面目 只缘身在此山中 明月几时有 把酒问青天 但愿人长久 千里共婵娟 大江东去浪淘尽 人生如梦 一尊还酹江月 惊涛拍岸 卷起千堆雪 青山一道同云雨 明月何曾是两乡 满船清梦压星河 醉后不知天在水 满船明月浸虚空 满船空载月明归 夜静水寒鱼不食 春风又绿江南岸 明月何时照我还 当时只道是寻常 人生若只如初见 应怜屐齿印苍苔 小扣柴扉久不开 庭院深深深几许 泪眼问花花不语 白头搔更短 浑欲不胜簪 人面不知何处去 桃花依旧笑春风 自在飞花轻似梦 无边丝雨细如愁 只恐双溪舴艋舟 载不动许多愁 问君能有几多愁 恰似一江春水向东流 流水落花春去也 剪不断理还乱 世事一场大梦 山重水复疑无路 柳暗花明又一村 小楼一夜听春雨 铁马冰河入梦来 纸上得来终觉浅 江上往来人 但爱鲈鱼美 君看一叶舟 出没风波里 一叶轻舟寄渺茫 寒雨连江夜入吴 平明送客楚山孤 秦时明月汉时关 黄河远上白云间 一片孤城万仞山 滚滚长江东逝水 浪花淘尽英雄 白发渔樵江渚上 惯看秋月春风 古今多少事 都付笑谈中 青箬笠绿蓑衣 斜风细雨不须归 西塞山前白鹭飞 孤舟蓑笠翁 独钓寒江雪 欸乃一声山水绿 烟销日出不见人 岩上无心云相逐 一枝一叶总关情 日暮乡关何处是 烟波江上使人愁 晴川历历汉阳树 白云千载空悠悠 客路青山外 行舟绿水前 潮平两岸阔 风正一帆悬 移舟泊烟渚 日暮客愁新 野旷天低树 江清月近人 山色有无中 行到水穷处 坐看云起时 江流天地外 君问归期未有期 树犹如此 人何以堪 木犹如此 春江潮水连海平 海上明月共潮生 江畔何人初见月 江月何年初照人 人生代代无穷已 江月年年只相似 不知江月待何人 但见长江送流水 此时相望不相闻 愿逐月华流照君 江水流春去欲尽 江潭落月复西斜 今人不见古时月 今月曾经照古人`.split(/\s+/);
for (const d of ['src/books/tang/poems.js']) KNOWN.push(...[...fs.readFileSync(path.join(ROOT, d), 'utf8').matchAll(/lines:\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])));
const grams = new Map(); for (const k of KNOWN) for (let i = 0; i + 4 <= k.length; i++) grams.set(k.slice(i, i + 4), k);

const MISS = new Set(); let stat = { 诗核: 0, 句: 0, 推敲候选: 0 };
for (const occ of Object.values(OCCASIONS)) {
  if (arg('occ') && occ.id !== arg('occ')) continue;
  const seen = new Map();
  for (const k of occ.kernels) {
    stat.诗核++; if (!YUN[k.yun]) E(k.id, '没有这个韵部', k.yun);
    const labels = k.pos[2].map((l) => l.label); k.pos.forEach((a, p) => { if (a.length < 3) E(k.id, '第', p + 1, '句候选不足 3'); });
    for (const L of k.pos.flat()) {
      stat.句++; const at = `${k.id} ${'起承转合'[L.p]}「${L.text}」`, m = metre(L.text, k.qi, L.p);
      if ([...L.text].length !== 7) E(at, '字数'); for (const c of m.miss) MISS.add(c); if (m.bad.length) E(at, '失替：第', m.bad.map((x) => x + 1).join('、'), '字'); if (m.soft.includes('三平尾') || m.soft.includes('孤平')) E(at, m.soft.join()); else if (m.soft.length && argv.includes('-v')) W(at, m.soft.join());
      if (L.p !== 2 && rhyme([...L.text].at(-1), k.yun) !== 'in') E(at, '韵脚不在', k.yun);
      if (seen.has(L.text)) E(at, '与', seen.get(L.text), '重复'); seen.set(L.text, k.id);
      for (const c of L.text) if (occ.marks[c] && !L.img.includes(occ.marks[c]) && !/岁月|三月/.test(L.text)) E(at, `有“${c}”却没标 #${occ.marks[c]}`);
      for (const i of L.img) { if (!occ.images[i]) E(at, '没有这个意象', i); else if (occ.images[i].mark && ![...occ.images[i].mark].some((c) => L.text.includes(c)) && !occ.images[i].also?.test(L.text) && !(i === 'dashu' && /枝|阴/.test(L.text)) && !(i === 'shezhi' && /纸|书/.test(L.text))) E(at, '标了', i, '句中看不见'); }
      for (const s of [L.text, ...L.opts.map((o) => [...L.text].map((c, j) => j === L.at ? o.c : c).join(''))]) for (let i = 0; i + 4 <= s.length; i++) if (grams.has(s.slice(i, i + 4))) E(at, '与名句雷同：', s, '~', grams.get(s.slice(i, i + 4)));
      if (L.p === 2 && !L.label) E(at, '转句没有 ^标签'); if (L.p === 3) for (const x of L.after) if (!labels.includes(x)) E(at, '没有这个转句', x); if (L.p > 1 && !L.note) E(at, '缺说明');
      if (L.at < 0) E(at, '没有标推敲的字'); else {
        if (!L.opts.some((o) => o.c === [...L.text][L.at])) E(at, '候选里没有原字'); if (L.opts.length < 2 || L.p > 1 && L.opts.length < 2) E(at, '推敲候选太少'); if (new Set(L.opts.map((o) => o.c)).size !== L.opts.length) E(at, '候选重复');
        for (const o of L.opts) { stat.推敲候选++; if (!o.note) E(at, '候选没写意思', o.c); if (o.note.length > 40) W(at, o.c, '说明太长', o.note.length); if (!Object.keys(o.fx).length) W(at, o.c, '没有画面参数'); const t = [...L.text].map((c, j) => j === L.at ? o.c : c).join(''), q = metre(t, k.qi, L.p); for (const c of q.miss) MISS.add(c); if (o.c !== [...L.text][L.at] && [...L.text].includes(o.c)) E(at, '换字后句内重字', o.c); if (q.bad.length) W(at, '换成', o.c, '失替（界面会标“拗”）'); const r = L.p === 2 ? 'in' : rhyme([...t].at(-1), k.yun); if (r === 'out') E(at, '换成', o.c, '出韵'); else if (r === 'near' && argv.includes('-v')) W(at, '换成', o.c, '借邻韵'); }
      }
    }
    for (const t of k.pos[2]) { const n = k.pos[3].filter((l) => l.after.includes(t.label)).length; if (n < 3) E(k.id, '转句', t.text, '只有', n, '个合句'); }
  }
  // 意象组合
  const ids = Object.keys(occ.images), combos = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (let l = j + 1; l < ids.length; l++) { combos.push([ids[i], ids[j], ids[l]]); for (let q = l + 1; q < ids.length; q++) combos.push([ids[i], ids[j], ids[l], ids[q]]); }
  const totals = {}, poor = {};
  for (const c of combos) for (const h of occ.hearts) for (const env of [{ fog: true }]) { const P = new Poem(occ, c, h.id, env); let n = 0, nk = 0; for (const k of P.kernels) { const w = P.ways(k, []); n += w; if (w) nk++; } (totals[h.id] ||= []).push(n); if (n < 3) (poor[h.id] ||= []).push(c.map((x) => occ.images[x].name).join('/') + '=' + n); }
  console.log(`场合 ${occ.id}：${ids.length} 个意象，${combos.length} 种圈法`);
  for (const h of occ.hearts) { const t = totals[h.id].sort((a, b) => a - b); console.log(`  ${h.name}：每种圈法的出路 最少 ${t[0]}，中位 ${t[t.length >> 1]}，最多 ${t.at(-1)}`); if (poor[h.id]) E(h.name, poor[h.id].length, '种圈法不足 3 首：', poor[h.id].slice(0, 12).join(' ')); }
  // 穷举全部诗（十三样意象都圈上），逐首复核
  const all = Object.keys(occ.images); let total = 0; const byH = {}, uses = new Map();
  for (const k of occ.kernels) { if (arg('kernel') && k.id !== arg('kernel') || arg('heart') && k.heart !== arg('heart')) continue; const P = new Poem(occ, all, k.heart, {}); const go = (ls) => { if (ls.length === 4) { if (P.used(ls).length < 2) return; total++; byH[k.heart] = (byH[k.heart] || 0) + 1; for (const l of ls) uses.set(l.text, (uses.get(l.text) || 0) + 1); const s = ls.map((l) => l.text).join(''), cnt = {}; ls.forEach((l) => { for (const c of new Set(l.text)) cnt[c] = (cnt[c] || 0) + 1; }); for (const c in cnt) if (cnt[c] > (REPEAT_OK[c] || 1)) E('重字', c, s); return; } for (const L of k.pos[ls.length]) if (P.usable(L) && fits(ls, L)) go([...ls, L]); }; go([]); if (k.pos.flat().some((l) => !uses.get(l.text))) W(k.id, '永远用不上的句子：', k.pos.flat().filter((l) => !uses.get(l.text)).map((l) => l.text).join(' ')); }
  console.log(`  全部可写成的诗（不算推敲）：${total}　`, JSON.stringify(byH));
  // 随机打印：和玩家一样，圈三四个意象，从头五个候选里挑
  // 每一步摆出来几句可选：只数“能写成几首”会漏掉“这一步其实没得选”
  if (!arg('kernel')) { const H = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), ids = Object.keys(occ.images), M = 240, mix = (a) => a.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); for (let n = 0; n < M; n++) { const seen = mix(ids).slice(0, 9), P = new Poem(occ, seen.slice(0, 3 + (n >> 3 & 1)), occ.hearts[n % occ.hearts.length].id, { ...occ.env(null), seen }); for (let p = 0; p < 4; p++) { const c = P.next(rnd); H[p][Math.min(c.length, 3)]++; if (!c.length) { E(P.heart, '写到一半没路了', P.texts().join('，')); break; } P.write(c[Math.floor(rnd() * Math.min(5, c.length))]); } }
    console.log(`  见过 9 样、圈三四样时，每一步有几句可选（抽 ${M} 首）：`); H.forEach((h, p) => console.log(`    ${'起承转合'[p]}：只有一句 ${Math.round(h[1] / M * 100)}%，两句 ${Math.round(h[2] / M * 100)}%，三句以上 ${Math.round(h[3] / M * 100)}%`)); }
  console.log(`\n随机 ${N} 首（seed 可用 --seed 重现）\n`);
  for (let i = 0; i < N; i++) { let h = arg('heart') || occ.hearts[(rnd() * occ.hearts.length) | 0].id; if (arg('kernel')) h = occ.kernels.find((k) => k.id === arg('kernel')).heart; const pick = [...all].sort(() => rnd() - .5).slice(0, 3 + (rnd() * 2 | 0)), P = new Poem(occ, pick, h, {}); if (arg('kernel')) P.kernels = P.kernels.filter((k) => k.id === arg('kernel')); let dead = 0; while (P.lines.length < 4) { const n = P.next(rnd).slice(0, 5); if (!n.length) { dead = 1; break; } P.write(n[(rnd() * n.length) | 0]); } if (dead) { if (!arg('kernel')) E('走进死路', pick.join()); else i -= 0; continue; } console.log(`${String(i + 1).padStart(2)}. 〔${occ.hearts.find((x) => x.id === h).name}·${P.kernel.id}〕${P.texts().join('，')}。　（${pick.map((x) => occ.images[x].name).join(' ')}）`); }
}
if (MISS.size) E('yun.js 缺字：', [...MISS].join('')); console.log('\n', JSON.stringify(stat), `错 ${err}，注 ${warn}`); process.exitCode = err ? 1 : 0;
