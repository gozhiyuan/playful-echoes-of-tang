# V2 引擎约定：长卷

> 现在各章都是三维走动（`src/engine/eras.js`），长卷只在网址加 `?scroll` 时出现。下面“新增剧情命令”“天气”两节三维照用，别的只和长卷有关。

V1 的 Game / Runner / 存档 / UI / 影阁都留着。章节定义里写 `scroll: '<id>'` 就走长卷：`src/engine/scroll/`。
剧本语言（docs/CONTRACT.md）不变，`@act @goto @cam @prop @fx @emote @look` 含义照旧，只是画法换成插画。

## 一卷 = 几幅图
`src/books/tang/scrolls/<id>.js`：
```js
export default { id:'baidi', eras:[759,725],            // 第一个是默认层
  panels:[{ id:'pier', x:[0,16], art:{759:'baidi/pier_759',725:'baidi/pier_725'}, ground:[[0,.4],[16,.2]], ... }],
  points:{ pier:{x:8,z:0}, rock:{x:13,z:.5}, ... },
  props:[{ id:'tree', art:'baidi/tree', at:'tree', era:759, if:"flag.leave_tree=='tree'", h:5 }] }
```
x 向右为正，单位米；z 是前后（-1.2 靠里，+1.2 靠外），人只在这条窄带里走。相邻两幅之间是绫子“隔水”，走到边上镜头滑过去。

## 新增剧情命令
- `@era 725`（整幅揭到那一层；`@era 759` 落回来）。当前层：`flag.era==725`。`@peel on|off` 允许/禁止玩家自己揭。
- `@cg <图id> [push|pull|pan|still] [毫秒]` 插画特写铺满全屏（有景深的慢推）；`@cg none` 收起。对白照常压在上面。
  - 长卷：书里登记过 `rolls[id]` 的（《大唐》是 `c8_full`，见 `src/books/tang/fulljuan.js`），不去找图，按这一局的旗标现拼一条，从右端开始看。`@cg to <幅名> [毫秒] [放大]` 移到那一幅（放大时对着玩家站的地方），`@cg to all [毫秒]` 从右到左走一遍。这一局没有的幅，写了也不动。
- `@panel <id>` 直接切到某一幅。
- `@plate 图id`：屏幕上不放图，只把 `art/cg/图id.webp` 记进成书当插图。剧情演成三维以后，原来的插画用它留在书里；放在那一拍的第一句前面。
- `@memo 人 记忆id` 他记得这件事（books/tang/memos.js：`记忆id:{who, line:'他会怎么说', letter:'写进给你的信里的一句'}`）。条件：`memo.记忆id`。
- `@road 路id` 走过这条路；卷末把没走过的列成淡墨（books/tang/roads.js：`路id:{ch, text, hint}`）。条件：`road.路id`。
- `@hour [n]` 花掉 n 个时辰（默认 1）；剩余 `hour`。
- `@compose <场合id>` 进作诗（src/compose/，见该目录 README）。结果 `flag.verse_<场合id>` 存诗。
- `@ask <诗id>` 问诗：三个可选问题的分支对谈。
- 条件里 `again` = 不是第一遍（meta.runs>0）；`knows.x` = 上一遍知道的事（meta.knows）。`@know x` 记下。

actors / hotspots / gazes / props 都可以写 `era:725`，只在那一层出现。

## 人物插画 public/assets/art/char/<角色>/<姿势>.webp（透明底，全身）
姿势（没有就按近似替）：idle talk laugh point sit sit_talk drink back walk1 walk2 read sad bow hold。
大像 public/assets/art/face/<角色>_<表情>.webp：normal smile laugh sad surprise serious drunk。

## 天气
- 剧本 `@weather rain|snow|fog|mist|none`。雨雪只下在当时那一层年代；`@weather snow` 紧接 `@era 756`，算是下在揭开的那一层。
- 某层年代一直下：长卷定义写 `wx: { 756: 'snow' }`，不必在剧本里开关。
- 雨雪由 render.js 合成时画，不占模型和贴图。
- `@ask` 的开场、收尾按 `askpoem` 里的 `poet` 说话，换诗人不用改引擎。
