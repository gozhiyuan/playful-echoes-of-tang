// 新建一本书：node tools/new_book.mjs <id> --title 书名 --en "English Title" [--craft 职业] [--relic 物件] [--era 年代] [--place 地点] [--host 历史人物] [--now 现代地点]
// 生成 src/books/<id>/：三章（现代 → 过去 → 现代），两块小场景，两个结局，能从头玩到尾。先跑通，再把“待写”一处处换成自己的内容。
// 玩：  EOT_BOOK=<id> npx vite --port 5180      打包：EOT_BOOK=<id> npm run build      体检：node tools/check_book.mjs <id>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), o = {}, pos = []; for (let a = process.argv.slice(2), i = 0; i < a.length; i++) a[i].startsWith('--') ? o[a[i].slice(2)] = a[++i] : pos.push(a[i]);
const die = (m) => { console.error(m); process.exit(1); }, [id] = pos;
if (!id || !o.title || !o.en) die('用法：node tools/new_book.mjs <id> --title 书名 --en "English Title" [--craft 职业] [--relic 物件] [--era 年代] [--place 地点] [--host 历史人物] [--now 现代地点]\n例：  node tools/new_book.mjs florence --title 未完成的人 --en "The Unfinished" --craft 湿壁画修复师 --relic 一页素描 --era "1504 年 · 春" --place 佛罗伦萨 --host 列奥纳多');
if (!/^[a-z][a-z0-9]{1,19}$/.test(id)) die('id 用小写字母开头，2 到 20 个字母或数字'); const dir = path.join(ROOT, 'src/books', id); if (fs.existsSync(dir)) die('已经有这个文件夹了：src/books/' + id);
const T = { craft: '待写职业', relic: '待写物件', era: '待写年代', place: '待写地点', host: '待写人物', now: '现代', ...o }, q = (x) => JSON.stringify(x); for (const k in T) if (/[\n`$\\]/.test(T[k])) die(`--${k} 里有不能用的字符`);
const put = (f, s) => { const p = path.join(dir, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
put('book.json', JSON.stringify({ title: T.title, en: T.en, description: `待写：一句话，让人想点进来。${T.era}，${T.place}。`, skip: ['audio/cine/', 'audio/studio/', 'audio/voice/', 'art/cg/', 'stills/'] }, null, 2) + '\n');
put('index.js', `// 《${T.title}》。kit.js 把没写的字段补成空的；字段说明见 docs/NEW_BOOK.md
import { makeBook } from '../kit.js'; import cast from './cast.js'; import codex from './codex.js'; import cards from './cards.js'; import endings from './endings.js'; import words from './words.js'; import novel from './novel.js'; import extra from './extra.js';
export default makeBook({
  id: ${q(id)}, title: ${q(T.title)}, en: ${q(T.en)}, order: ['ch0', 'ch1', 'ch2'], cast, codex, cards, endings, words, novel, ...extra,
  title3d: { scene: 'then', time: 'dusk', cam: [0, 3.2, 17, 0, 2.6, 0], fov: 44, actors: [] },   // 标题背后的景：相机位置 x,y,z，看向 x,y,z
}, {
  chapters: import.meta.glob('./chapters/*.js', { eager: true }), texts: import.meta.glob('./chapters/*.story', { query: '?raw', import: 'default' }),
  scenes: import.meta.glob('./scenes/*.js'), modes: import.meta.glob('./modes/*.js'), cinema: import.meta.glob('./cinema/*.js'), encounters: import.meta.glob('./encounters/*/index.js', { eager: true }),
});
`);
put('words.js', `// 界面上跟着书走的字。不写就是《梦回大唐》的说法，所以每一条都要换
export default {
  alias: '旅人',                        // 玩家没取名字时，信和画上落的款
  seal: '留白', foot: '史 · 有据可查　　演 · 我们虚构',
  mine: '重温我的旅程', again: '再走一遍', wrote: '在那边写下的',
  log: { title: '工作日志', no: '待写：编号　年月', rows: [['品　名', ${q(T.relic)}], ['现　状', '待写'], ['附　记', '待写：那个说不通的小细节']], who: ${q(T.craft)} },   // 取名字的那一页
};
`);
put('cast.js', `// 人物。alive 写生卒年；bio 写他这个人，不抄百科。史有其人的，性格和台词都要在 codex 里交代依据
export default {
  host: { name: ${q(T.host)}, model: 'villager_m', portrait: 'villager_m', alive: '待写：生卒年', bio: '待写：两三句话。' },   // model 先借用，有了自己的模型再换
};
`);
put('codex.js', `// 史料。type：史（写出处）疑（有争议）演（我们虚构）。拿不准就写疑，不要编出处
export default {
  ${id}_shi: { title: '待写：有出处的事', type: '史', text: '待写。', src: '待写：书名、篇名或馆藏编号' },
  ${id}_yi: { title: '待写：说法不一的事', type: '疑', text: '待写：有哪几种说法，这里取哪一种。', src: '待写' },
  ${id}_yan: { title: '哪些是虚构的', type: '演', text: '待写：这一章里，哪些是我们想象出来的。', src: '本作虚构' },
};
`);
put('cards.js', `// 见闻卡。cat：tian shui shan mu ren；mood：hao qing jing qi；ch 是第几章
export default { ${id}_look: { name: '待写', cat: 'ren', mood: 'jing', ch: 1, desc: '待写：一句话。' } };
`);
put('endings.js', `export default {
  end_back: { title: '归档', text: '待写：把东西还回去以后，日子怎么过。', hint: '待写：怎样走到这个结局，不说破。' },
  end_keep: { title: '留一页', text: '待写：另一种选择以后。', hint: '待写。' },
};
`);
put('novel.js', `// 成书材料：结局以后那本专属小说用的。剧本里的 @novel 段落是正文，这里是封面、题词、人物表和续写概要。字段说明见 src/novel/blank.js
export default {
  meta: {
    subtitle: (n) => \`\${n}的那一本\`, epigraph: ['待写：题词。', '待写：谁说的'], premise: '待写：两三句话说清楚这本书。', hero: ${q(T.now + '的' + T.craft)}, friends: [['host', ${q(T.host)}]], authors: ${q(T.host)},
    colophon: (n) => [\`本书由\${n}亲身走过，每一次选择都只属于这一册。\`, '待写：哪些人史有其人，哪些事史有其事。', '其余是艺术演绎，逐章说明见附录。'],
  },
  people: [{ id: 'host', ch: 'ch1', name: () => ${q(T.host)}, who: '待写', voice: '待写：他怎么说话。', line: '待写：一句样句。' }],
  facts: { ch1: { shi: ['待写。'], yan: ['待写。'], yi: [] } },
  hardFacts: [['ch1', '待写：续写时不可违背的史实。']], blanks: ['待写：史书没有写、可以想象的地方。'],
};
`);
put('extra.js', `// 可选的东西，用到再加：poems（作品：诗、歌词、引文）items props memos roads trials places achievements next …
export default {
  memos: { ${id}_told: { who: 'host', short: '你替他看过', line: '待写：他会记得的一句，四十五字以内。' } },          // @memo host ${id}_told
  roads: { ${id}_say: { ch: 'ch1', text: '你照实说了。', hint: '也可以照实说。' }, ${id}_hold: { ch: 'ch1', text: '你没有说。', hint: '也可以不说。' } },   // @road ${id}_say
};
`);
const ch = (c, no, title, sub, scene, time, rest) => put(`chapters/${c}.js`, `export default {
  id: '${c}', no: ${q(no)}, title: ${q(title)}, sub: ${q(sub)}, scene: '${scene}', variant: null, spawn: 'start', time: '${time}', weather: 'none', music: 'none', start: '${c}_start', paint: 'full', playerTang: false, letters: [], juan: { skip: true },
  v2: { eras: [0], eraNames: {}, cg: {} },
${rest}
};
`);
ch('ch0', '序章', '待写', `${T.now} · 夜`, 'now', 'night', `  actors: [], hotspots: [{ id: 'relic', at: 'desk', r: 2.2, label: ${q(T.relic.slice(0, 8))}, node: 'ch0_relic' }], gazes: [], sides: [],
  goals: [{ if: '', text: ${q('看看桌上的' + T.relic.slice(0, 10))}, at: 'desk' }],`);
ch('ch1', '第一章', '待写', `${T.era} · ${T.place}`, 'then', 'day', `  actors: [{ id: 'host', name: ${q(T.host)}, model: 'villager_m', at: 'host', if: '', talk: 'ch1_host' }],
  hotspots: [{ id: 'look', at: 'far', r: 3, label: '看看', node: 'ch1_look', if: 'flag.${id}_met && !flag.${id}_seen' }], gazes: [], sides: [],
  goals: [{ if: '!flag.${id}_met', text: '那边有个人，过去问问', at: 'host', actor: 'host' }, { if: '!flag.${id}_seen', text: '替他去看一眼', at: 'far' }, { if: '', text: '回去告诉他', at: 'host', actor: 'host' }],`);
ch('ch2', '尾声', '待写', `${T.now} · 清晨`, 'now', 'dawn', `  actors: [], hotspots: [{ id: 'relic', at: 'desk', r: 2.2, label: ${q(T.relic.slice(0, 8))}, node: 'ch2_relic' }], gazes: [], sides: [],
  goals: [{ if: '', text: '天亮了，回到桌前', at: 'desk' }],`);
put('chapters/ch0.story', `// 写法见 docs/CONTRACT.md、docs/V2/STAGING.md：先动作后台词；一行一句，四十五字以内；每六句左右换一次镜头
## ch0_start
@fade clear 1200
@cam me wide
: 待写：第一眼看见什么。一两句就够。
> 待写：我心里嘀咕的一句。
@cam free

## ch0_relic
@goto me desk
@cam me near
@nameentry
@cam me mid
@act me lookup 1.4
: 待写：那个说不通的细节。
? 伸手去碰
  > 待写。
? 先拍张照
  @set ${id}_photo
  > 待写。
@novel 待写：序章写进玩家小说里的一段。第一人称，六十到一百八十字。
@fade paper 1400
@chapter ch1
`);
put('chapters/ch1.story', `## ch1_start
@fade clear 1200
@cam host wide
: 待写：${T.place}。先写声音和气味，再写看见的。
@cam free

## ch1_host
@if !flag.${id}_met
@goto me host
@cam host~me mid
@act host think 1.4
${T.host}: 待写：他正为一件具体的小事发愁。
我: 待写？
${T.host}: 你替我去那边看一眼。看见什么，回来告诉我。
@act me nod
@set ${id}_met
@codex ${id}_shi
@cam free
@elif !flag.${id}_seen
@cam host mid
${T.host}: 不急。看仔细些。
@cam free
@else
-> ch1_end
@end

## ch1_look
@goto me far now
@cam me back
@act me crouch 1.4
: 待写：玩家替他看见的东西。这是这一章的“事”，最好能动手。
@set ${id}_seen
@image ${id}_look
@cam free

## ch1_end
@goto me host
@cam host~me mid
${T.host}: 看见了？
? 照实说
  @set ${id}_word 'say'
  @road ${id}_say
  @memo host ${id}_told
  @bond host 10
  我: 待写。
  @act host laugh 1.4
  ${T.host}: 待写。
? 只说一半
  @set ${id}_word 'hold'
  @road ${id}_hold
  @bond host 4
  我: 待写。
  @act host think 1.6
  ${T.host}: 待写。
@codex ${id}_yan
@if flag.${id}_word=='say'
@novel 待写：照实说了的那一种写法。
@else
@novel 待写：只说一半的那一种写法。
@end
@fade paper 1600
@chapter ch2
`);
put('chapters/ch2.story', `## ch2_start
@fade clear 1200
@cam me wide
: 待写：回来了。什么变了，什么没变。
@cam free

## ch2_relic
@goto me desk
@cam me near
@if flag.${id}_word=='say'
: 待写：东西上多出来的一处痕迹，是照实说了才有的。
@else
: 待写：空着的那一处，只有你知道空的是什么。
@end
@codex ${id}_yi
? 照原样归档
  @novel 待写：结局一的最后一段。
  @ending end_back
? 留下一页
  @novel 待写：结局二的最后一段。
  @ending end_keep
`);
put('scenes/now.js', `// 现代的工作间：9×7 米的一间屋。写法见 docs/SCENES.md
import * as N from '../../../engine/nature.js';
const W = 4.5, D = 3.5, H = 3.2, C = { wall: '#cfc6b2', floor: '#8a7458', wood: '#6b4a34', paper: '#efe4c8', glass: '#9fb6c6' };
export default {
  id: 'now',
  build(w) {
    w.navR = 6; w.hf = () => 0; w.shadowR = 7; w.cam.dist = 3.7; w.cam.pitch = .3; w.bounds((x, z) => Math.abs(x) < W - .3 && Math.abs(z) < D - .3);
    const P = (pw, ph, pos, rot, color) => N.part(new w.THREE.PlaneGeometry(pw, ph), { pos, rot, color }), b = (x, y, z, pos, color) => N.box(x, y, z, { color, pos });
    w.add(N.mesh([P(2 * W, 2 * D, [0, 0, 0], [-Math.PI / 2, 0, 0], C.floor), P(2 * W, H, [0, H / 2, -D], [0, 0, 0], C.wall), P(2 * D, H, [-W, H / 2, 0], [0, Math.PI / 2, 0], C.wall), P(2 * D, H, [W, H / 2, 0], [0, -Math.PI / 2, 0], C.wall), P(2 * W, H, [0, H / 2, D], [0, Math.PI, 0], C.wall),
      b(2.4, 1.3, .06, [0, 1.9, -D + .05], C.glass), b(2.4, .08, .95, [0, .78, -1.4], C.wood), ...[-1.1, 1.1].flatMap((x) => [-1.8, -1].map((z) => b(.08, .76, .08, [x, .38, z], C.wood))), b(.5, .01, .36, [0, .83, -1.4], C.paper), ...[0, 1, 2, 3].map((i) => b(.34, 1.9, 1.6, [-W + .25, .95, -2 + i * 1.3], i % 2 ? C.wood : '#7b5a41'))]));
    w.box(0, -1.4, 2.5, 1.05); w.lamp(.9, 1.5, -1.4, 5, '#ffcf8a', 1.1, false);
    w.point('start', 2.4, 2, 210); w.point('desk', 0, -.55, 180);   // 名字, x, z, 朝向（0 朝南，180 朝北）
  },
};
`);
put('scenes/then.js', `// 过去的一条街。屋子、颜色、比例都在上面两行；先改成对的时代，再添细节。写法见 docs/SCENES.md
import * as N from '../../../engine/nature.js';
const C = { wall: ['#e2c9a0', '#d9b48a', '#cfa67e', '#e6d6b8'], roof: '#a8583c', stone: '#b9ae98', door: '#5d4330', ground: '#c2b291' };
const HOUSES = [[-8, -6, 6, 5.5, 5], [-8.5, 1, 5.5, 6.5, 5], [-8, 8, 6, 5, 5], [8, -6, 6, 7, 5], [8.5, 1, 5.5, 5.2, 5], [8, 8, 6, 6.2, 5], [0, -13, 9, 8, 5]];   // x, z, 宽, 高, 深
export default {
  id: 'then', grade: [1.04, 1],
  build(w) {
    w.setTerrain({ size: 160, seg: 64, height: (x, z) => N.fbm(x * .02, z * .02) * 7 * N.smooth(18, 60, Math.hypot(x, z)), color: (x, z) => N.mixc(C.ground, '#a89c6a', N.smooth(14, 40, Math.hypot(x, z))) });
    w.bounds((x, z) => Math.abs(x) < 15 && Math.abs(z) < 13);
    const parts = []; HOUSES.forEach(([x, z, a, h, d], i) => {
      const roof = new w.THREE.CylinderGeometry(.01, 1, 1, 4, 1); roof.rotateY(Math.PI / 4); roof.scale((a + .9) / 1.414, h * .22, (d + .9) / 1.414);
      parts.push(N.box(a, h, d, { color: C.wall[i % 4], pos: [x, h / 2, z], jitter: .12 }), N.part(roof, { color: C.roof, pos: [x, h + h * .11, z] })); const s = x < -1 ? 1 : x > 1 ? -1 : 0, f = (w0, h0, y, t, c) => parts.push(s ? N.box(.1, h0, w0, { color: c, pos: [x + s * a / 2, y, z + t] }) : N.box(w0, h0, .1, { color: c, pos: [x + t, y, z + d / 2] }));
      f(1.1, 2.3, 1.15, 0, C.door); for (const t of [-1.5, 1.5]) for (let y = 1.9; y < h - .6; y += 2.2) f(.7, 1.1, y, t, '#4a5258'); w.box(x, z, a, d);
    });
    parts.push(N.cyl(.9, 1, .8, { color: C.stone, pos: [2.2, .4, -2] }, 12), N.cyl(.7, .7, .04, { color: '#3b5560', pos: [2.2, .8, -2] }, 12)); w.circle(2.2, -2, 1.1); w.add(N.mesh(parts));
    w.add(N.farHills({ layers: 3, r0: 120, r1: 320, h: 42, seed: 5 }));
    w.point('start', 0, 11, 180); w.point('host', -1.5, 2, 20); w.point('far', 2.2, -3.8, 0);
  },
};
`);
console.log(`写好了：src/books/${id}/\n\n接下来\n  1. node tools/check_book.mjs ${id}          体检：跳转、点位、出处、还有几处“待写”\n  2. EOT_BOOK=${id} npx vite --port 5180      打开 http://localhost:5180 玩一遍\n  3. 照 docs/NEW_BOOK.md 一章一章换成自己的内容`);
