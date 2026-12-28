// 作诗内容校验：node tools/compose_check.mjs [每个场合印几首=20] [--occ c6] [--heart qing] [--kernel qing1] [--seed 7] [-v]
// 查：字数、缺字、平仄、韵脚、重字、今词、意象标注、句与句的衔接、推敲候选、与名句雷同；
//     每走一步至少有几句可选（按最不利的情形算：只见过起句里那一样，没有任何“经历”）；每样意象在每种心意里都写得进去。
// 最后抽样印出来，给人读。读比查要紧。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Poem, fits, REPEAT_OK } from '../src/compose/core.js'; import { metre, rhyme, YUNBU } from '../src/compose/yun.js'; import { OCCASIONS } from '../src/compose/occasions.js';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2), arg = (k) => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1]; }, V = argv.includes('-v');
const N = /^\d+$/.test(argv[0] || '') ? +argv[0] : 20; let seed = +(arg('seed') || Date.now() % 1e6), err = 0, warn = 0;
const rnd = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const E = (...a) => { err++; console.log('错', ...a); }, W = (...a) => { warn++; if (V) console.log('注', ...a); }, mix = (a) => a.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const DAY = 'dawn day dusk night'.split(' ');
// 唐朝没有的东西，和一开口就露馅的今话
const MODERN = /手机|电灯|电话|分钟|小时|钟头|秒|玻璃窗|玉米|花生|红薯|辣椒|番茄|香烟|椅|沙发|火车|飞机|照片|相机|的时候|因为|所以|但是|已经|非常|感觉|什么|怎么|我们|你们|他们|时间|世界|咱|呢|吗|吧|啊|哦|嘛|的$/;

// 名句库：本书收的诗 + 手记的熟句（与白帝、江行、舟月酒、归乡有关的多收些）
const KNOWN = `朝辞白帝彩云间 千里江陵一日还 两岸猿声啼不住 轻舟已过万重山 孤帆远影碧空尽 唯见长江天际流 天门中断楚江开 碧水东流至此回 两岸青山相对出 孤帆一片日边来 峨眉山月半轮秋 影入平羌江水流 夜发清溪向三峡 思君不见下渝州 飞流直下三千尺 疑是银河落九天 桃花潭水深千尺 不及汪伦送我情 仰天大笑出门去 我辈岂是蓬蒿人 长风破浪会有时 直挂云帆济沧海 两人对酌山花开 一杯一杯复一杯 我寄愁心与明月 随君直到夜郎西 天生我材必有用 抽刀断水水更流 举杯消愁愁更愁 人生在世不称意 明朝散发弄扁舟 白发三千丈 不知明镜里 何处得秋霜 清风朗月不用一钱买 玉山自倒非人推 总为浮云能蔽日 长安不见使人愁 黄牛滩 三朝上黄牛 三暮行太迟 三朝又三暮 不觉鬓成丝 朝发黄牛 暮宿黄牛 朝见黄牛 暮见黄牛
月落乌啼霜满天 江枫渔火对愁眠 姑苏城外寒山寺 夜半钟声到客船 春潮带雨晚来急 野渡无人舟自横 朱雀桥边野草花 乌衣巷口夕阳斜 旧时王谢堂前燕 飞入寻常百姓家 山围故国周遭在 潮打空城寂寞回 沉舟侧畔千帆过 病树前头万木春 杨柳青青江水平 闻郎江上唱歌声 东边日出西边雨 道是无晴却有晴 白帝城头春草生 白盐山下蜀江清 瞿塘嘈嘈十二滩 长恨人心不如水 等闲平地起波澜 巫峡苍苍烟雨时 清猿啼在最高枝 个里愁人肠自断 由来不是此声悲 曾经沧海难为水 除却巫山不是云 少小离家老大回 乡音无改鬓毛衰 儿童相见不相识 笑问客从何处来 近乡情更怯 不敢问来人 独在异乡为异客 每逢佳节倍思亲 劝君更尽一杯酒 西出阳关无故人 洛阳亲友如相问 一片冰心在玉壶 莫愁前路无知己 天下谁人不识君 海内存知己 天涯若比邻 同是天涯沦落人 相逢何必曾相识 醉吟商 别时茫茫江浸月 唯见江心秋月白 江流有声断岸千尺
无边落木萧萧下 不尽长江滚滚来 万里悲秋常作客 百年多病独登台 即从巴峡穿巫峡 便下襄阳向洛阳 白日放歌须纵酒 青春作伴好还乡 却看妻子愁何在 漫卷诗书喜欲狂 剑外忽传收蓟北 初闻涕泪满衣裳 风急天高猿啸哀 渚清沙白鸟飞回 听猿实下三声泪 奉使虚随八月槎 画省香炉违伏枕 山楼粉堞隐悲笳 窗含西岭千秋雪 门泊东吴万里船 两个黄鹂鸣翠柳 正是江南好风景 落花时节又逢君 飘飘何所似 天地一沙鸥 星垂平野阔 月涌大江流 名岂文章著 细草微风岸 危樯独夜舟 露从今夜白 月是故乡明 飞星过水白 落月动沙虚 沙上凫雏傍母眠 春江水暖鸭先知 人生不相见 动如参与商 今夕复何夕 共此灯烛光 少壮能几时 鬓发各已苍 夜雨剪春韭 新炊间黄粱 明日隔山岳 世事两茫茫 夜阑更秉烛 相对如梦寐
此情可待成追忆 只是当时已惘然 何当共剪西窗烛 却话巴山夜雨时 相见时难别亦难 东风无力百花残 春心莫共花争发 一寸相思一寸灰 烟笼寒水月笼沙 夜泊秦淮近酒家 清明时节雨纷纷 借问酒家何处有 牧童遥指杏花村 十年一觉扬州梦 山顶千门次第开 一骑红尘妃子笑 落魄江湖载酒行 停车坐爱枫林晚 白云生处有人家 多情自古伤离别 今宵酒醒何处 杨柳岸晓风残月 执手相看泪眼 竟无语凝噎 天寒白屋贫 柴门闻犬吠 风雪夜归人 青山遮不住 毕竟东流去 我见青山多妩媚 料青山见我应如是 众里寻他千百度 蓦然回首 那人却在灯火阑珊处 青山欲共高人语 联翩万马来无数 叠嶂西驰 万马回旋 小舟从此逝 江海寄余生 回首向来萧瑟处 归去 也无风雨也无晴 人生如逆旅 我亦是行人 人生到处知何似 应似飞鸿踏雪泥 泥上偶然留指爪 鸿飞那复计东西 不识庐山真面目 只缘身在此山中 明月几时有 把酒问青天 但愿人长久 千里共婵娟 大江东去浪淘尽 人生如梦 一尊还酹江月 惊涛拍岸 卷起千堆雪 青山一道同云雨 明月何曾是两乡 满船清梦压星河 醉后不知天在水 满船明月浸虚空 满船空载月明归 夜静水寒鱼不食 春风又绿江南岸 明月何时照我还 当时只道是寻常 人生若只如初见 应怜屐齿印苍苔 小扣柴扉久不开 庭院深深深几许 泪眼问花花不语 白头搔更短 浑欲不胜簪 人面不知何处去 桃花依旧笑春风 自在飞花轻似梦 无边丝雨细如愁 只恐双溪舴艋舟 载不动许多愁 问君能有几多愁 恰似一江春水向东流 流水落花春去也 剪不断理还乱 世事一场大梦 山重水复疑无路 柳暗花明又一村 小楼一夜听春雨 铁马冰河入梦来 纸上得来终觉浅 江上往来人 但爱鲈鱼美 君看一叶舟 出没风波里 一叶轻舟寄渺茫 寒雨连江夜入吴 平明送客楚山孤 秦时明月汉时关 黄河远上白云间 一片孤城万仞山 滚滚长江东逝水 浪花淘尽英雄 白发渔樵江渚上 惯看秋月春风 古今多少事 都付笑谈中 青箬笠绿蓑衣 斜风细雨不须归 西塞山前白鹭飞 孤舟蓑笠翁 独钓寒江雪 欸乃一声山水绿 烟销日出不见人 岩上无心云相逐 一枝一叶总关情 日暮乡关何处是 烟波江上使人愁 晴川历历汉阳树 白云千载空悠悠 客路青山外 行舟绿水前 潮平两岸阔 风正一帆悬 移舟泊烟渚 日暮客愁新 野旷天低树 江清月近人 山色有无中 行到水穷处 坐看云起时 江流天地外 君问归期未有期 树犹如此 人何以堪 木犹如此 春江潮水连海平 海上明月共潮生 江畔何人初见月 江月何年初照人 人生代代无穷已 江月年年只相似 不知江月待何人 但见长江送流水 此时相望不相闻 愿逐月华流照君 江水流春去欲尽 江潭落月复西斜 今人不见古时月 今月曾经照古人`.split(/\s+/);
for (const d of ['src/books/tang/poems.js']) KNOWN.push(...[...fs.readFileSync(path.join(ROOT, d), 'utf8').matchAll(/lines:\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])));
const grams = new Map(); for (const k of KNOWN) for (let i = 0; i + 4 <= k.length; i++) grams.set(k.slice(i, i + 4), k);
const MISS = new Set(), ALL = new Map(), stat = { 诗核: 0, 句: 0, 推敲候选: 0, 和句: 0 };
const full = (L, c) => [...L.text].map((x, j) => j === L.at ? c : x).join('');
const like = (at, s) => { for (let i = 0; i + 4 <= s.length; i++) if (grams.has(s.slice(i, i + 4))) E(at, '与名句雷同：', s, '~', grams.get(s.slice(i, i + 4))); };
for (const occ of Object.values(OCCASIONS)) {
  if (arg('occ') && occ.id !== arg('occ')) continue; if (occ.kind === 'dui') { const r = occ.check?.(E, W, { metre, rhyme, like }); stat.句 += r || 0; continue; }
  const ids = Object.keys(occ.images);
  for (const k of occ.kernels) {
    stat.诗核++; const five = k.qi[0] === '五', len = five ? 5 : 7; if (![...k.yun].every((y) => YUNBU.has(y))) E(k.id, '没有这个韵部', k.yun);
    const labels = k.pos.map((a) => a.map((l) => l.label).filter(Boolean)); k.pos.forEach((a, p) => { if (a.length < 3) E(k.id, '第', p + 1, '句候选不足 3'); });
    for (const L of k.pos.flat()) {
      stat.句++; const at = `${k.id} ${'起承转合'[L.p]}「${L.text}」`, m = metre(L.text, k.qi, L.p, L.open), foot = L.p !== 2 && !L.open;
      if ([...L.text].length !== len) E(at, '字数'); for (const c of m.miss) MISS.add(c); if (m.bad.length) E(at, '失替：第', m.bad.map((x) => x + 1).join('、'), '字'); if (m.soft.includes('三平尾') || m.soft.includes('孤平')) E(at, m.soft.join()); else if (m.soft.length) W(at, m.soft.join());
      if (foot && rhyme([...L.text].at(-1), k.yun) !== 'in') E(at, '韵脚不在', k.yun); if (MODERN.test(L.text)) E(at, '今话', L.text.match(MODERN)[0]);
      if (new Set(L.text).size < [...L.text].length - 1) W(at, '句内重字多'); if (ALL.has(L.text)) E(at, '与', ALL.get(L.text), '重复'); ALL.set(L.text, k.id);
      for (const c of L.text) if (occ.marks[c] && !L.img.includes(occ.marks[c]) && !/岁月|[一二三四五六七八九十几]月/.test(L.text)) E(at, `有“${c}”却没标 #${occ.marks[c]}`);
      for (const i of L.img) { const o = occ.images[i]; if (!o) E(at, '没有这个意象', i); else if (o.mark && ![...o.mark].some((c) => L.text.includes(c)) && !o.also?.test(L.text)) E(at, '标了', i, '句中看不见'); }
      for (const o of L.opts) like(at, full(L, o.c));
      if (L.p === 2 && !L.label) E(at, '转句没有 ^标签'); const from = L.p === 3 ? labels[2] : labels.slice(0, L.p).flat(); if (L.p) for (const x of L.after) if (!from.includes(x)) E(at, '没有这个标签', x); if (L.p > 1 && !L.note) E(at, '缺说明'); if (L.p === 3 && !L.after.length) E(at, '合句没写接哪个转句');
      if (L.cond && !occ.why?.[L.cond.replace('!', '')]) E(at, '经历没有写 why', L.cond);
      if (L.at < 0) E(at, '没有标推敲的字'); else {
        if (!L.opts.some((o) => o.c === [...L.text][L.at])) E(at, '候选里没有原字'); if (L.opts.length < 2) E(at, '推敲候选太少'); if (new Set(L.opts.map((o) => o.c)).size !== L.opts.length) E(at, '候选重复');
        for (const o of L.opts) { stat.推敲候选++; if (!o.note) E(at, '候选没写意思', o.c); if (o.note.length > 40) W(at, o.c, '说明太长', o.note.length); if (!Object.keys(o.fx).length) E(at, o.c, '没有画面参数'); const t = full(L, o.c), q = metre(t, k.qi, L.p, L.open); for (const c of q.miss) MISS.add(c); if (o.c !== [...L.text][L.at] && [...L.text].filter((x, j) => j !== L.at).includes(o.c)) E(at, '换字后句内重字', o.c); if (q.bad.length && !o.fx.wild) W(at, '换成', o.c, '失替（界面会标“拗”）'); const r = foot ? rhyme([...t].at(-1), k.yun) : 'in'; if (r === 'out' && !o.fx.wild) E(at, '换成', o.c, '出韵（故意的要写 wild=1）'); else if (r === 'near') W(at, '换成', o.c, '借邻韵'); }
      }
      if (L.hui) { stat.和句++; const [a, b] = L.hui; if (L.hui.length !== 2 || [...a].length !== len || [...b].length !== len) E(at, '和句不成两句', L.hui.join()); else { for (const [t, p] of [[a, 2], [b, 3]]) { const q = metre(t, k.qi, p); for (const c of q.miss) MISS.add(c); if (q.bad.length) E(at, '和句失替', t); if (q.soft.includes('三平尾') || q.soft.includes('孤平')) E(at, '和句', q.soft.join(), t); like(at, t); } if (rhyme([...b].at(-1), k.yun) !== 'in') E(at, '和句出韵', b); } }
    }
    // 出路：最不利的情形
    for (const A of k.pos[0]) { const P = new Poem(occ, A.img.length ? A.img : [ids[0]], k.heart, {}); if (!P.usable(A)) continue; P.kernels = [k]; const b = P.roads(k, [A]), g = b.filter((B) => P.roomy(k, [A, B]));
      if (g.length < 3) E(k.id, `起「${A.text}」只接得上 ${b.length} 句，宽的 ${g.length} 句：`, b.map((B) => { const c = P.roads(k, [A, B]); return `${g.includes(B) ? '✓' : ''}${B.text}（${c.map((C) => `${C.label}${P.roads(k, [A, B, C]).length}`).join(' ')}）`; }).join('；')); }
    for (const p of [1, 2, 3]) for (const L of k.pos[p]) { const P = new Poem(occ, ids, k.heart, new Proxy({}, { get: (_, k) => k === 'seen' ? [] : true })); const ok = k.pos[0].some((A) => { if (p === 1) return fits([A], L) && P.ways(k, [A, L]); return k.pos[1].some((B) => fits([A], B) && (p === 2 ? fits([A, B], L) && P.ways(k, [A, B, L]) : k.pos[2].some((C) => fits([A, B], C) && fits([A, B, C], L)))); }); if (!ok) E(k.id, '永远用不上：', L.text); }
  }
  for (const h of occ.hearts) for (const i of ids) { const n = occ.kernels.filter((k) => k.heart === h.id).flatMap((k) => k.pos[0]).filter((L) => !L.cond && L.img.length === 1 && L.img[0] === i).length; if (!n) E(occ.id, h.name, '没有写“' + occ.images[i].name + '”的起句'); }
  // 像玩家那样写：见过 6 到全部，圈三四样，从头五个候选里挑
  const M = 300, H = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0, 0]), ends = {}, out = new Set(), tot = [];
  for (let n = 0; n < M; n++) { const see = mix(ids).slice(0, 6 + (rnd() * (ids.length - 5) | 0)), P = new Poem(occ, see.slice(0, 3 + (n & 1)), occ.hearts[n % occ.hearts.length].id, { ...(n % 3 ? {} : occ.env(null)), seen: see }); for (let p = 0; p < 4; p++) { const c = P.next(rnd); H[p][Math.min(c.length, 5)]++; if (!c.length) { E(occ.id, P.heart, '写到一半没路了', P.texts().join('，')); break; } P.write(c[rnd() * Math.min(5, c.length) | 0]); } if (P.lines.length === 4) { const T = P.texts(); ends[T[3]] = (ends[T[3]] || 0) + 1; out.add(T.join('，')); tot.push(P); const cnt = {}; T.forEach((t) => { for (const c of new Set(t)) cnt[c] = (cnt[c] || 0) + 1; }); for (const c in cnt) if (cnt[c] > (REPEAT_OK[c] || 1)) E('重字', c, T.join('，')); let tm = 0; for (const l of P.lines) if (l.time) { const x = DAY.indexOf(l.time); if (x < tm) E('时辰倒了', T.join('，')); tm = x; } } }
  const top = Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 3); console.log(`\n场合 ${occ.id}：${ids.length} 样意象，${occ.kernels.length} 个诗核，${occ.kernels.flatMap((k) => k.pos.flat()).length} 句。试写 ${M} 首，写出 ${out.size} 首不同的；末句重得最多的：${top.map(([t, n]) => `${t}×${n}`).join('　')}`);
  H.forEach((h, p) => console.log(`    ${'起承转合'[p]}：${h.map((x, i) => x ? `${i}${i === 5 ? '+' : ''} 句 ${Math.round(x / M * 100)}%` : '').filter(Boolean).join('，')}`));
  if (N) console.log('');
  for (let i = 0, g = 0; i < N && g < N * 40; g++) { const h = arg('heart') || occ.hearts[rnd() * occ.hearts.length | 0].id, see = mix(ids).slice(0, Math.max(6, ids.length - 2)), P = new Poem(occ, see.slice(0, 3 + (rnd() * 2 | 0)), h, { ...occ.env(null), seen: see }); if (arg('kernel')) { P.kernels = occ.kernels.filter((k) => k.id === arg('kernel')); P.heart = P.kernels[0].heart; } while (P.lines.length < 4) { const n = P.next(rnd).slice(0, 5); if (!n.length) break; P.write(n[rnd() * n.length | 0]); } if (P.lines.length < 4) continue; i++; console.log(`${String(i).padStart(2)}. 〔${occ.hearts.find((x) => x.id === P.heart).name}·${P.kernel.id}〕${P.texts().join('，')}。`); }
}
if (MISS.size) E('字表里没有（跑 tools/compose_yun.mjs，还没有就写进 yun.js 的 HAND）：', [...MISS].join('')); console.log('\n', JSON.stringify(stat), `错 ${err}，注 ${warn}${V || !warn ? '' : '（-v 看注）'}`); process.exitCode = err ? 1 : 0;
