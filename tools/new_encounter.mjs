// 新建一篇外传：node tools/new_encounter.mjs <id> <诗人> <诗题> [--scene lushan] [--place 舆图地点] [--lines "诗句一/诗句二/…"]
// 生成 src/books/tang/encounters/<id>/index.js + story.story。生成的就是一篇能从头玩到尾的短外传，照着改即可。
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), pos = [], o = {}; const av = process.argv.slice(2); for (let i = 0; i < av.length; i++) av[i].startsWith('--') ? o[av[i].slice(2)] = av[++i] : pos.push(av[i]); const [id, poet, title] = pos;
const S = { // 场景: [默认舆图地点, 玩家出生点, 诗人站的点, 要去的点, 时辰, 音乐, 场景说明]
  lushan: ['lushan', 'start', 'granny', 'pine', 'day', 'lushan', '山路、瀑布、古松、茶寮'], changan: ['changan', 'start', 'market', 'bridge', 'day', 'changan', '大街、桥、寺、酒肆、巷子（variant: sheng 盛世 / po 沦陷）'], wangchuan: ['wangchuan', 'start', 'bridge', 'lake', 'dusk', 'wangchuan', '竹里馆、溪、湖、深林'], songshan: ['songshan', 'start', 'gate', 'terrace', 'dusk', 'songshan', '山居厅堂、临河露台、草坡'], gorge: ['gorge', 'start', 'pier', 'boatman', 'dawn', 'gorge', '城头、石阶、码头'], caishi: ['caishi', 'start', 'hut', 'river', 'day', 'caishi', '江边茅屋、矶石，配 weather: snow 是雪景'] };
const die = (m) => { console.error(m); process.exit(1); }; if (!id || !poet || !title) die('用法：node tools/new_encounter.mjs <id> <诗人> <诗题> [--scene 场景] [--place 地点] [--lines "句/句/句/句"]\n例：  node tools/new_encounter.mjs fengqiao 张继 枫桥夜泊 --scene gorge --place suzhou\n场景：' + Object.entries(S).map(([k, v]) => `\n  ${k}  ${v[6]}`).join(''));
if (!/^[a-z][a-z0-9]{1,19}$/.test(id)) die('id 用小写拼音，2 到 20 个字母或数字，例如 fengqiao'); const sc = o.scene || 'lushan'; if (!S[sc]) die('没有场景 ' + sc + '。可选：' + Object.keys(S).join(' ')); const [pl0, spawn, at, goal, time, music] = S[sc], place = o.place || pl0; const dir = path.join(ROOT, 'src/books/tang/encounters', id); if (fs.existsSync(dir)) die('已经有这个文件夹了：' + dir); const places = fs.readFileSync(path.join(ROOT, 'src/books/tang/places.js'), 'utf8'); if (!new RegExp(`^  ${place}: |\\['${place}', '`, 'm').test(places)) die(`舆图上没有地点 ${place}。先在 src/books/tang/places.js 里照样子加一条，或者换一个。`);
const lines = (o.lines || '').split(/[\/，。？！,]/).map((x) => x.trim()).filter(Boolean), L = lines.length ? lines : ['待写第一句', '待写第二句', '待写第三句', '待写第四句'], q = (x) => JSON.stringify(x), half = Math.ceil(L.length / 2), row = (l) => l.map((x, i) => x + (i % 2 ? '。' : '，')).join('');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.js'), `// 外传 · ${title}（${poet}）。写法见 docs/EXTEND.md；改完跑 node tools/check_pack.mjs ${id}
import story from './story.story?raw';
export default {
  id: ${q(id)}, title: ${q(title)}, poet: ${q(poet)}, year: '待写：哪一年', place: ${q(place)}, blurb: '待写：一句话，让人想点进来。',
  unlock: '',                       // 何时出现在舆图上。'' = 一开始就有；'reach.ch3' = 主线到过第三章；'meta.done' = 通关后
  def: {
    id: ${q(id)}, no: '外传', title: ${q(title)}, sub: '待写：年号 · 季节 · 地点', scene: ${q(sc)}, variant: ${sc === 'changan' ? "'sheng'" : 'null'}, spawn: ${q(spawn)}, time: ${q(time)}, weather: 'none', music: ${q(music)}, story, start: '${id}_start',
    // 场景里现成的点位名见 docs/CONTRACT.md「场景地点」。要加自己的点或布景：setup(w, game) { w.point('x_${id}_a', x, z, 朝向度); }
    actors: [{ id: 'poet', name: ${q(poet)}, model: 'villager_m', at: ${q(at)}, if: '', talk: '${id}_poet' }],   // model 先借用村民；有了自己的模型再换
    hotspots: [{ id: 'find', at: ${q(goal)}, r: 3, label: '看看', node: '${id}_find', if: 'flag.${id}_met && !flag.${id}_found' }],
    gazes: [],
    goals: [
      { if: '!flag.${id}_met', text: '前面有个人，过去问问', at: ${q(at)}, actor: 'poet' },
      { if: '!flag.${id}_found', text: '替他去看一眼', at: ${q(goal)} },
      { if: '', text: '回去告诉他', at: ${q(at)}, actor: 'poet' },
    ],
    sides: [],
  },
  cast: { ${id}_poet: { name: ${q(poet)}, model: 'villager_m', portrait: 'villager_m', alive: '待写：生卒年', side: ${q(id)}, bio: '待写：两三句话。写他这个人，不要抄百科。' } },
  codex: {
    x_${id}_shi: { title: '待写：有出处的事', type: '史', text: '待写。', src: '待写：哪本书、哪一篇' },
    x_${id}_yan: { title: '哪些是编的', type: '演', text: '待写：告诉玩家，这一篇里什么是虚构的。', src: '本作虚构' },
  },
  poems: { x_${id}: { title: ${q(title)}, author: ${q(poet)}, year: '待写', en_title: 'TODO', side: ${q(id)}, lines: ${q(L)}, en: ${q(L.map(() => 'TODO'))}, fact: '待写：版本、异文、作年。', lie: '待写：这首诗里，他漏掉了什么没说？' } },
  cards: { x_${id}_card: { name: '待写', cat: 'ren', mood: 'jing', ch: 'x', side: ${q(id)}, desc: '待写：一句话。' } },   // cat: tian 天 shui 水 shan 山 mu 木 ren 人；mood: hao 豪 qing 情 jing 静 qi 奇
};
`);
fs.writeFileSync(path.join(dir, 'story.story'), `## ${id}_start
@fade clear 1200
@cam poet wide
: 待写：第一眼看见什么。一两句就够。
> 待写：我心里嘀咕的一句。
@cam free

## ${id}_poet
@if !flag.${id}_met
@goto me poet
@cam poet~me mid
@act poet think 1.4
${poet}: ……差一个字。
我: 差什么字？
${poet}: 你替我去那边看一眼。看见什么，回来告诉我。
@act me nod
@set ${id}_met true
@cam free
@elif !flag.${id}_found
@cam poet mid
${poet}: 不急。看仔细些。
@cam free
@else
-> ${id}_end
@end

## ${id}_find
@set ${id}_found true
@goto me ${goal} now
@cam me back
@act me crouch 1.4
: 待写：玩家替他看见的东西。这是这一篇的“事”，最好能动手。
@image x_${id}_card
@cam free

## ${id}_end
@goto me poet
@cam poet~me mid
${poet}: 看见了？
? “看见了。”
  @set x_${id}_word 'yes'
  @heart qing 1
  我: 看见了。
  @act poet laugh 1.4
  ${poet}|laugh: 那就写进去。
? “什么也没有。”
  @set x_${id}_word 'no'
  @heart jing 1
  我: 什么也没有。
  @act poet think 1.6
  ${poet}: 没有，也是一种看见。
@codex x_${id}_shi
@cam poet near
@act poet recite 3 &
${poet}: ${row(L.slice(0, half))}
${poet}: ${row(L.slice(half)) || '……'}
@poem x_${id}
@cam poet wide
@codex x_${id}_yan
@if flag.x_${id}_word=='yes'
@novel 待写：第一种选择下，写进玩家小说里的一段话。第一人称，六十到一百八十字。
@else
@novel 待写：第二种选择下的一段话。
@end
@set x_${id}_done true
@fade paper 1600
@leave
`);
console.log(`写好了：src/books/tang/encounters/${id}/index.js 和 story.story\n\n接下来\n  1. 把两个文件里的“待写”换掉（写法见 docs/EXTEND.md）\n  2. node tools/check_pack.mjs ${id}\n  3. npm run dev，浏览器打开 http://localhost:5173 → 舆图 → ${place} → ${title}\n     （新建文件夹后若没出现，重启一次 npm run dev）`);
