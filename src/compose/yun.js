// 音韵：平仄与平水韵。字表 yundata.js 由《广韵》音系推出（tools/compose_yun.mjs），这里只管剔掉用不着的读音
import { YUNSHU, PINYIN, ODD } from './yundata.js';
// 一个字有平有仄两读、而诗句里只用其中一读的，写在这里。没写的算“两可”
const ONLY_P = '奔汪苍三担伤光凉妨张汤狂王荒装沙忧收油犹留如宁疏除偏先扁旋煎牵穿钱零颠些医栖泥离题齐烘虫风披施摩番磨科驮临吟深针干滩澜乘扔能汀经腥挑屏枰生轻迎斤闻桠溟亲陈从封何输裁摸围衣闲摇桡浇漂烧饶巢抛敲沾浑帆';
const ONLY_Z = '比抢榜淡傍尚浪涨且若不句舀与便卷县浅溅燕挤冻梦种仔只氏示罢课任枕但汗胆盛请冷共缝几恶铺折要赶占渐反撞院翘';
const HAND = Object.fromEntries('你上纸 做去个 剑去艳 哪上哿 懂上董 托入药 拆入陌 捣上皓 搁入药 摔入质 撒入曷 擦入曷 滚上阮 着入药 煮上语 碗上旱 碰去敬 舔上俭 账去漾 赚去陷 踩上贿 躲上哿 躺上养 涯平支,平佳,平麻 辣入曷 簌入屋 样去漾 拽入屑 拿平麻 纤去霰 翘平萧,去啸 窝平歌 拖平歌 哑平麻,上马 吱平支 慌平阳 咳去队 份去问 咬上巧 间平删,去谏 骗去霰 匆平东 咚平东 扯上马 抬平灰 撑平庚 棋平支 歪平佳 潇平萧 窗平江 腮平灰 舱平阳 魂平元'.split(' ').map((x) => [x[0], x.slice(1).replaceAll(',', ' ')])); // 《广韵》没收的后起字，按今音和同声旁的字定：字 → 声调+韵部
const R = new Map(); for (const k in YUNSHU) for (const c of YUNSHU[k]) { if (k[0] === '平' ? ONLY_Z.includes(c) : ONLY_P.includes(c)) continue; if (!R.has(c)) R.set(c, []); R.get(c).push({ t: k[0], y: k.slice(1) }); }
for (const c in HAND) R.set(c, HAND[c].split(' ').map((k) => ({ t: k[0], y: k.slice(1) })));
const PY = new Map(Object.entries(PINYIN).flatMap(([p, s]) => [...s].map((c) => [c, p])));
/** 'P' 平 · 'Z' 仄 · 'D' 两可 · undefined 没收 */
export const tone = (c) => { const r = R.get(c); if (!r) return; const p = r.some((x) => x.t === '平'); return p && r.some((x) => x.t !== '平') ? 'D' : p ? 'P' : 'Z'; };
/** 是不是入声字（今天的普通话里没有入声了，好些字读成了阴平、阳平） */
export const ru = (c) => !!R.get(c)?.every((x) => x.t === '入');
/** 一句里每个字的今音 */
export const pinyin = (text) => { const a = [...text].map((c) => PY.get(c) || ''); for (const x of (ODD[text] || '').split(',').filter(Boolean)) a[+x[0]] = x.slice(1); return a; };
const NEAR = ['东冬', '江阳', '支微齐', '鱼虞', '佳灰', '真文元', '元寒删先', '萧肴豪', '庚青蒸', '覃盐咸', '屋沃', '觉药', '质物月曷黠屑', '陌锡职', '合叶洽']; // 邻韵：古人偶尔借用；入声古诗里常常通押
const SHANG = '东董送 冬肿宋 江讲绛 支纸寘 微尾未 鱼语御 虞麌遇 齐荠霁 佳蟹卦 灰贿队 真轸震 文吻问 元阮愿 寒旱翰 删潸谏 先铣霰 萧筱啸 肴巧效 豪皓号 歌哿个 麻马祃 阳养漾 庚梗敬 青迥径 尤有宥 侵寝沁 覃感勘 盐俭艳 咸豏陷'.split(' ');
export const YUNBU = new Set([...'东冬江支微鱼虞齐佳灰真文元寒删先萧肴豪歌麻阳庚青蒸尤侵覃盐咸屋沃觉质物月曷黠屑药陌锡职缉合叶洽', ...SHANG.map((x) => x.slice(1))]);
/** 末字和韵部的关系：'in' 押上 · 'near' 借邻韵 · 'out' 出韵。仄韵写成两个字，如“养漾”（上去通押）；入声一个字，如“屋” */
export const rhyme = (c, yun) => { const r = R.get(c) || []; if (r.some((x) => yun.includes(x.y))) return 'in'; return NEAR.some((n) => [...yun].some((y) => n.includes(y)) && r.some((x) => n.includes(x.y))) ? 'near' : 'out'; };
/** 平声韵的诗，句脚要读平声；一个字有平仄两读的，照平声那一读算 */
export const yunOf = (c) => R.get(c) || [];
const A = 'PPZZZPP', B = 'ZZPPZZP', C = 'ZZPPPZZ', E = 'PPZZPPZ';
export const FORM = { 平: [A, B, C, A], 仄: [B, A, E, B] }; // 平起、仄起，首句都入韵
const OPEN = { 平: E, 仄: C }; // 首句不入韵的起法
/** 第 i 句该是什么样。五言就是七言去掉头两个字：七言平起去掉两个字，成了五言仄起 */
export const formOf = (qi, i, open) => { if (qi === '五古') return null; const five = qi[0] === '五', k = five ? (qi[1] === '平' ? '仄' : '平') : qi, f = open && !i ? OPEN[k] : FORM[k][i]; return five ? f.slice(2) : f; };
/** 一句的声律：{bad:[失替的位置], soft:[说明]}；i 是句位 0..3。古绝不查平仄 */
export function metre(text, qi, i, open) {
  const f = formOf(qi, i, open), t = [...text].map(tone), bad = [], soft = [], miss = [...text].filter((c, k) => !t[k]); if (!f) return { bad, soft, miss };
  const n = f.length, at = n === 5 ? [1, 3, 4] : [1, 3, 5, 6]; for (const k of at) if (t[k] && t[k] !== 'D' && t[k] !== f[k]) bad.push(k);
  const p = (k) => t[k] === 'P' || t[k] === 'D', z = (k) => t[k] === 'Z', end = f.slice(-3);
  if (f[n - 1] === 'P' && t[n - 3] === 'P' && t[n - 2] === 'P' && t[n - 1] === 'P') soft.push('三平尾');
  if (f.slice(-5) === 'PPZZP') { const a = n - 5, b = n - 3; if (z(a) && z(b)) soft.push('孤平'); else if (z(a) && p(b)) soft.push('拗救'); }
  if (end === 'PZZ' && z(n - 3) && z(n - 2)) soft.push('三仄尾');
  return { bad, soft, miss };
}
