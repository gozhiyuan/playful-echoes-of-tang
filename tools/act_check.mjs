// 说了动作却没演：node tools/act_check.mjs [ch6 ch7_v2 …] [--all] [--n]
// 查外传：node tools/act_check.mjs 外传（或写外传的 id）
// 规矩：台词里写到的动作都要真的演出来，先动作，后台词。这里把旁白里“谁 + 动作词”、括号选项里的动作挑出来，
// 前后三行（空行不算，不跨节点）没有演出指令的列出来。只是线索，不算错，永远返回 0。
// 行首“近”= 镜头正对着手或脸，先看；“走”= 旁边只有走位、道具、看，手上没动作。
// 默认只查旁白（:）和（括号选项）；--all 连人物台词、心里话一起查；--n 只报每章条数。
// 故意不演的（回忆、别处的事、插画里已经画了），在那行上面写一句注释 `// 不演：为什么`。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), D = path.join(ROOT, 'src/books/tang/chapters'), X = path.join(ROOT, 'src/books/tang/encounters');
const argv = process.argv.slice(2), ALL = argv.includes('--all'), ONLYN = argv.includes('--n'), want = argv.filter((x) => !x.startsWith('--'));
const LATE = ['ch5_v2', 'ch6', 'ch6b', 'ch7_v2', 'ch8_v2'], ids = want.includes('外传') ? fs.readdirSync(X).filter((f) => fs.existsSync(path.join(X, f, 'story.story'))) : want.length ? want : fs.readdirSync(D).filter((f) => /^(ch\d+b?_v2|ch6b?|ch4b)\.story$/.test(f)).map((f) => f.slice(0, -6));
// 演出指令：人动了、东西动了、插画盖住了、玩法接手了
const DO = /^@(act|hand|pass|goto|prop|look|emote|pose|hold|ride|walk|move|warp|face|rest|tremble|api|mode|compose|show|hide)\b/, PIC = /^@(cg|illus|cine)\b(?! none)/;
// 手上的活：光走过去、光摆道具不算，得有 @act / @pose 之类
const HAND = /^(扶|递|接过|接住|推|拉住|拉着|拽|摸|捡|拾|伸手|伸出|放下|放回|放进|搁|摆|喝|抿|灌|写|指|拍|敲|掰|揣|掏|抽|翻|折|卷|合上|打开|解|系|披|裹|盖|举|端|捧|抱|按|攥|抓|握|捏|拎|提|扯|撕|挖|埋|浇|舀|尝|扔|丢|塞|倒|斟|擦|抹|磨|搓|摊|铺|挂|摘|拔|插|剥|切|蹲|跪|弯|俯|作揖|行礼|拱手|磕头|鞠|招手|挥|搀|挽|拦|捂|掩|躺)/, MOVE = /^@(act|hand|pass|pose|rest|ride|api|mode|compose|tremble)\b/;
const VERB = '扶|递|接过|接住|坐下|坐到|坐回|坐起|蹲|站起|站住|站到|跪|推|拉住|拉着|拽|摸|捡|拾|转身|转过|转回|回头|扭头|抬头|低头|低下头|抬手|伸手|伸出|放下|放回|放进|搁|摆|喝了|喝完|抿|灌|写上|写下|写完|写了|写着写着|指着|指了|指向|拍了|拍拍|敲|掰|揣|掏|摸出|抽出|抽了|翻开|翻了|翻到|折好|折起|卷起|卷好|合上|打开|解开|解下|系上|系好|披|裹|盖上|盖好|举起|举着|端起|端着|端来|捧|抱起|抱着|抱住|背起|扛|扔|丢进|塞|倒了|倒满|倒进|斟|擦|抹|吹|点上|点了|点头|摇头|摆手|招手|挥|作揖|行礼|拱手|鞠|磕头|弯腰|弯下|俯|凑|退|走到|走过|走回|走开|走进|走近|跑|跳|爬|踩|踢|绊|捂|掩|按住|按了|按在|攥|抓|握|捏|拎|提着|提起|牵|扯|撕|挖|埋|浇|舀|尝|咬|嚼|吐|咳|笑|哭|躺|靠|倚|挪|让开|挡|拦|搀|挽|剥|切|磨|捶|搓|闻|数了|摊|铺|挂|摘|拔|插|戴|脱|穿上';
const WHO = '白居易|客人|船夫|琵琶女|笛童|薛涛|少年|李德裕|武判官|岑参|将军|火长|老陈|柳宗元|韩愈|贾岛|王昌龄|高适|王之涣|张继|李商隐|李贺|崔颢|[老小瘦胖]\\S{1,3}|大人|歌女|掌柜|和尚|孩子|我|他|她|[老小]\\S|李白|杜甫|王维|裴迪|伯禽|李阳冰|船工|石匠|大郎|卫八|老艄公|孩子|那个兵', A = new RegExp(`(?:${WHO})[^，。！？、；：“”]{0,12}?(${VERB})`), HEAD = new RegExp(`^(?:把|将|从|往|又|才|就|一把|轻轻|慢慢|跟着|顺手|低头|伸手)?[^，。]{0,8}?(${VERB})`), NOT = /(没有?|不|别|从前|那年|那天|昨|去年|当年|后来|想起|好像|像是|要是|如果|据说|听说)[^，。]{0,4}$/;
let sum = 0; for (const id of ids) {
  const L = fs.readFileSync(fs.existsSync(path.join(X, id)) ? path.join(X, id, 'story.story') : path.join(D, id + '.story'), 'utf8').split(/\r?\n/).map((s, i) => ({ s: s.trim(), n: i + 1 })).filter((x) => x.s), out = []; let node = '', cam = '';
  L.forEach((x, i) => {
    if (x.s.startsWith('## ')) { node = x.s.slice(3); cam = ''; return; } const c = x.s.match(/^@cam (\S+)(?: (\S+))?/); if (c) cam = c[1] + ' ' + (c[2] || ''); let t = '', kind = ''; if (/^: /.test(x.s)) { t = x.s.slice(2); kind = '旁白'; } else if (/^\? （/.test(x.s)) { t = x.s.slice(3).replace(/）.*/, ''); kind = '选项'; } else if (ALL && /^> /.test(x.s)) { t = x.s.slice(2); kind = '心里'; } else if (ALL && /^[^@#/?\->:]{1,14}: /.test(x.s)) { t = x.s.replace(/^[^:]+: /, ''); kind = '台词'; } if (!t) return;
    let hit = ''; t = t.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1').replace(/“[^”]*”/g, '“”'); for (const cl of t.split(/[。！？；]/)) { const m = A.exec(cl) || (kind === '选项' || /^(把|从|又|才|就|伸手|低头)/.test(cl) ? HEAD.exec(cl) : null); if (m && !NOT.test(cl.slice(0, m.index + m[0].length - m[1].length))) { hit = m[1]; break; } } if (!hit) return;
    if (L[i - 1]?.s.startsWith('// 不演')) return; const near = []; for (const [a, b] of [[-1, -1], [1, 1]]) for (let k = 1, j = i + a; k <= 3 && L[j] && !L[j].s.startsWith('## '); k++, j += b) near.push(L[j].s); if (near.some((s) => PIC.test(s) || MOVE.test(s))) return; const weak = near.some((s) => DO.test(s)); if (weak && !HAND.test(hit)) return;
    out.push({ weak, n: x.n, node, cam, kind, hit, t, hot: /hands|near|close/.test(cam) });
  });
  sum += out.length; console.log(`\n${id}  ${out.length} 条，其中近景 ${out.filter((x) => x.hot).length}，只走没动手 ${out.filter((x) => x.weak).length}`); if (!ONLYN) for (const x of out.sort((a, b) => b.hot - a.hot || a.n - b.n)) console.log(`  ${x.hot ? '近' : '　'}${x.weak ? '走' : '　'} ${String(x.n).padStart(4)} ${x.node}〔${x.cam || '—'}〕${x.hit}：${x.t}`);
}
console.log(`\n共 ${sum} 条线索（不算错）`);
