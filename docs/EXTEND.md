# 把你想见的诗人写进来

《梦回大唐》的每位“外传”诗人都是一个独立的文件夹。放进去就出现在舆图上，拿走就消失，主线和存档都不受影响。
你不需要会写程序。会读诗，会讲故事，会对 Claude Code 说“不对，再来”，就够了。

---

## 一、不会编程：照这五步

1. 装好 [Node.js](https://nodejs.org)（22 以上，准确版本见 `.node-version`）和 [Claude Code](https://claude.com/claude-code)。
2. 把这个项目下载到本机，在项目文件夹里打开 Claude Code。
3. 把下面这段话粘进去，方括号里换成你自己的：

```text
请先读 CLAUDE.md 和 docs/EXTEND.md，再帮我给《梦回大唐》加一篇外传。

诗人：[王翰]
诗：[凉州词]
诗的原文（我核对过）：[葡萄美酒夜光杯，欲饮琵琶马上催。醉卧沙场君莫笑，古来征战几人回。]
我想看见的那一刻：[酒刚倒上，催人的琵琶就响了。满桌的人没有一个站起来。]
玩家要动手做的事：[替每个人把酒倒满，不许洒，倒到最后一个，壶空了]
要玩家选的事：[把自己那杯给他，还是告诉他没有了]
语气：[先好笑，后安静]

请这样做：
1. 先不要写代码。查一查史实，告诉我哪些有出处、哪些有争议、哪些得编，再给我一页故事大纲，等我点头。
2. 用 tools/new_encounter.mjs 建好外传，人物先借现成的模型。
3. 写剧本，把台词里的动作都演出来。
4. 跑 tools/check_pack.mjs 和 tools/play_pack.cjs，自己看截图改，改到没有问题。
5. 告诉我怎么打开看。
```

4. 它会先给你大纲。**这一步最值得花时间**：不喜欢就直说，“太苦了”“他不会这么说话”“这里我想笑一下”。
5. 写好以后运行 `npm run dev`，浏览器打开 http://localhost:5173，进游戏，打开舆图，点那个地方。

之后想改哪里就说哪里，例如：
- “第二段对话太长，砍一半。”
- “我想让他真的把信折起来递给我。”
- “照着 jiadao 的做法，给他做一个自己的人物模型：四十岁，瘦，灰蓝色袍子，没有胡子。”
- “把这一段换到下雨的夜里。”

---

## 二、一篇外传里有什么

```
src/books/tang/encounters/liangzhou/
  index.js      这一篇的“资料页”：地点、时辰、人物站哪、目标、史料、诗、意象
  story.story   剧本
  （可选）pour.js   自己的小游戏      set.js   自己的布景      scene.js   自己的整块地方
```

先生成一篇能玩的，再改：

```bash
node tools/new_encounter.mjs liangzhou 王翰 凉州词 --scene songshan --place liangzhou \
     --lines "葡萄美酒夜光杯/欲饮琵琶马上催/醉卧沙场君莫笑/古来征战几人回"
node tools/check_pack.mjs liangzhou
```

生成的文件里，凡是“待写”的地方都等着你写。没写完也能跑，检查时会提醒你。

### 故事怎么想
一篇 6 到 10 分钟。三篇样板用的是同一副骨架：

| | 推敲 | 江雪 | 夜雨寄北 |
|---|---|---|---|
| 好笑的开头 | 驴冲进仪仗 | 全城的狗在骂雪 | 亭子漏了五处 |
| 玩家动手 | 牵驴、敲门 | 端汤不洒、钓鱼不动 | 接漏、替他看今晚的雨 |
| 要紧的选择 | 认不认师父 | 写不写上我 | 后来剪成了没有 |
| 诗漏掉了什么 | 敲门的是谁 | 岸上有脚印 | 石阶是别人数的 |

想不出来，就问自己最后一行：**这首诗里，他没说的那件事是什么？**

## 三、写剧本

```
## liangzhou_start              一个节点的开始
@fade clear 1200                @ 开头是命令
: 一桌人。杯子都是满的。           旁白
> 我数了数杯子，比人多一只。       心里话
王翰: 你也来一杯？                人物台词（名字和 index.js 里的一致）
王翰|laugh: 坐，坐下说。          带表情：smile laugh sad surprise serious drunk
我: 外头在催了。                  玩家说话
@act wanghan give 1.2           动作：先动作，后台词
王翰: 听见了。先喝。
? “多出来的那只，是谁的？”          选项
  @set x_liangzhou_word 'ask'    记住这个选择（缩进两格）
  王翰: ……去年坐这儿的。
? 不问，喝了
  @set x_liangzhou_word 'keep'
@if flag.x_liangzhou_word=='ask'  按选择走不同的话
@novel 写进玩家那本小说里的一段。
@else
@novel 另一段。
@end
@set x_liangzhou_done true       结尾固定三行
@fade paper 1600
@leave
```

最常用的命令：

| 想要 | 写法 |
|---|---|
| 镜头 | `@cam 人 near`，可用 near mid wide full side back low over；两人对话 `@cam 甲~乙 mid`；`@cam free` 还给玩家 |
| 走过去 | `@goto 人 位置`，跑：加 `run`；不等他走到：末尾加 `&` |
| 动作 | `@act 人 动作 [秒]`：bow give take nod shake wave push knock laugh think write recite wipe startle… |
| 坐下 / 站着 | `@pose 人 sit`、`@pose 人 idle` |
| 道具 | `@prop 名 at 位置 model=letter`，递过去 `@prop 名 to me/R 700`，收走 `@prop 名 off` |
| 天色 | `@time dusk`、`@weather snow`、`@music lushan`、`@sfx bell` |
| 世界褪成线稿 / 上色 | `@unpaint`、`@paint 位置 半径`、`@paintall` |
| 得东西 | `@image 卡`、`@codex 史料`、`@poem 诗` |
| 小游戏 | `@mode x_名字` |

全部命令、动作、点位名：`docs/CONTRACT.md`。

## 四、场景和布景

现成的场景：

| 名字 | 有什么 |
|---|---|
| lushan | 山路、瀑布、古松、茶寮 |
| changan | 大街、桥、运河、寺、酒肆、巷子、花园；`variant:'sheng'` 盛世，`'po'` 沦陷 |
| wangchuan | 竹里馆、溪桥、湖、深林 |
| songshan | 厅堂、临河露台、草坡、石门 |
| gorge | 城头院子、石阶、码头、夜泊的石滩 |
| caishi | 江边茅屋、矶石；配 `weather:'snow'` 是一场好雪 |

同一处换个时辰、天气，就是另一个地方：`江雪` 用的是采石矶，`夜雨寄北` 用的是白帝城头。

要加一条船、一座亭子、一扇能推开的门，写 `def.setup(w, game)`，照 `jiangxue/set.js`、`yeyu/set.js`、`tuiqiao/index.js` 的样子。亭台屋舍、桌椅、炉子、船，`src/engine/arch.js` 里都有现成的。要做全新的场景，读 `docs/SCENES.md`。

看清某处的坐标：运行 `npm run dev` 后打开 `http://localhost:5173/tools/scene.html?s=gorge&t=night`。

### 舆图上的地点
`place` 填 `src/books/tang/places.js` 里的名字。已经备好、专等外传来用的有洛阳 luoyang、成都 chengdu、武昌、扬州 yangzhou、凉州 liangzhou、玉门关、会稽、浔阳 xunyang、宣城、金陵 jinling、洪州、幽州 youzhou、鹳雀楼、终南山、永州 yongzhou 等。没有的照样子加一行，`ll` 是经纬度。

### 玩家怎么知道有这一篇
不弹窗，不列清单。主线某一章里**漏**出一点你这篇的东西，就一两句：一声弦，一幅没画人的画。剧本那一处写一行 `@lead liangzhou`，舆图上那个地方才洇出墨来。`index.js` 里配两样，都可以不写：

```js
lead: { ch: 'ch2', hear: '酒肆墙上，有人画了个多出来的杯子。', miss: '酒肆墙上那个杯子，你没有看见。' },   // 引子在哪一章；hear 听见了、miss 走过去了没听见，都在二十二字以内
back: { road: 'x_liangzhou_ask', text: '那只杯子，你没有问。' },              // 第二回真不一样才写；这条岔路走过了就不再说
```

不写 `lead`，就按 `unlock` 开。没听见的，那一章走完就补上。去过以后，主线里最好有一个人或一样东西认得它：条件 `flag.x_liangzhou_done`。想法和现有各篇的落点见 `docs/V2/x_entry.md`。

## 五、人物的样子

1. **先借。** `model: 'villager_m'`、`'monk'`、`'dufu'`、`'wangwei'`……所有名字在 `public/assets/models/`。故事立住了再做模型。
2. **做自己的。** 人物是用 Python 代码捏的。需要 Python 3 和 `numpy scipy pillow scikit-image`：
   - 在 `tools/characters/humans.py` 里照 `jiadao()` 或 `lishangyin()` 写一个函数：袍色、脸型、胡子、帽子。
   - 在同一文件开头的 `WHO` 表里加一行。男子长袍再把名字加进 `build.py` 的 `ROBED`。
   - `python tools/characters/build.py wanghan` 生成 `public/assets/models/wanghan.glb`，用 `tools/characters/preview.html` 看。
3. **立绘。** 在 `tools/portraits/chars4.js` 照 `jiadao` 加一段，运行 `PY=python3 tools/portraits/build.sh wanghan`，得到 `public/assets/portraits/wanghan_*.webp`。没有立绘也能玩，对话框里就只有名字。

跟 Claude Code 说“照贾岛的做法给王翰做模型和立绘，做完截图给我看”就行。

## 六、意象、史料、诗

都写在 `index.js` 里，名字一律以 `x_` 开头，免得和别人的撞上。

- **意象** `cards`：`cat` 境（tian 天、shui 水、shan 山、mu 木、ren 人），`mood` 情（hao 豪、qing 情、jing 静、qi 奇），`desc` 一句话。想自己画图，用 `addArt`，见 `yeyu/index.js`。
- **史料** `codex`：`title`、`type`、`text`、`src` 四样都要有。
- **诗** `poems`：`lines` 每行一句、不带标点；`en` 逐句英译；`fact` 写异文和作年；`lie` 写这首诗漏掉了什么。

## 七、小游戏、关卡、诗影

- **小游戏**：在自己的文件夹里写 `pour.js`，导出 `async function run(ctx)`，返回 `{ result, stars, score, detail }`；在 `index.js` 写 `modes: { x_pour: () => import('./pour.js') }`，剧本里 `@mode x_pour`。最短的样板是 `tuiqiao/knock.js`。必须能用摇杆加一个按钮玩，失败了也要能继续。见到 `game.auto` 就自己打完，方便自动测试。
- **关卡**：在 `trials` 里登记同一个 id，玩家以后可以单独重玩、刷星。
- **诗影**：在 `films: { x_liangzhou: () => import('./film.js') }` 和 `cinema: { x_liangzhou: { title, poem: 'x_liangzhou' } }` 里登记，剧本里 `@cine x_liangzhou`。写法见 `docs/CINEMA.md`；朗诵和配乐放 `public/assets/audio/cine/x_liangzhou.mp3` 和同名 `.json`。

## 七之二、新版的界面和命令（V2）

主线重做以后多了一套东西：没有框的对白、“他记得”、岔路、插画特写、两层年代、问诗、作诗、分层的声音。外传也能用。在 `def` 里写一项 `v2`，就全开了；不写，还是原来的样子。

```bash
node tools/new_encounter.mjs liangzhou 王翰 凉州词 --v2 --place liangzhou --lines "…"   # 不写 --scene，连自己的一小块地方（scene.js）也一起生成
```

```js
export default {
  id: 'liangzhou', …,
  scenes: { x_liangzhou: () => import('./scene.js') },          // 自带的三维场景，名字以 x_ 开头；写法见 docs/SCENES.md
  def: { scene: 'x_liangzhou', …,
    v2: {                                                       // 有这一项就是新版。下面每一样都可以不写
      eras: [735, 734], eraNames: { 735: '今夜', 734: '去年' },   // 两层年代：场景里 w.inEra(734, () => {…}) 造的东西只在那一层
      cg: { x_lz_cup: { art: 'cg/x_lz_cup', focus: [.5, .5], how: 'push' } },     // 插画的取景。图放 public/assets/art/cg/，没有图就跳过
      sound: ({ p, era, g, w, st }) => ({ amb: { wind_cloth: .6 }, mus: null }),   // 按站的地方 p 混声音，id 见 docs/V2/AUDIO.md
    },
    setup(w, g) { … } },                                        // 这里也能用 w.inEra / w.when / w.api
  memos: { x_liangzhou_cup: { who: 'liangzhou_poet', short: '你问了那只杯子', line: '“多出来的那只，他问了。”' } },
  roads: { x_liangzhou_ask: { ch: 'x_liangzhou', text: '你问了。', hint: '也可以问一句。' } },     // hidden:true 只说还有一条；again:true 重玩才有
  askpoem: { x_liangzhou: { poet: 'liangzhou_poet', face: 'villager_m', open: '…', close: '…', asks: […] } },   // 格式见 src/books/tang/askpoem.js
  compose: { x_liangzhou: () => import('./verse.js') },          // 作诗的场合，格式见 src/compose/README.md
};
```

| 想要 | 写法 |
|---|---|
| 他记住了 | `@memo liangzhou_poet x_liangzhou_cup`；条件 `memo.x_liangzhou_cup` |
| 走了哪条路 | `@road x_liangzhou_ask`；条件 `road.x_liangzhou_ask`。行卷“岔路”一页看得到 |
| 插画 | `@cg x_lz_cup push 8000`，收起 `@cg none` |
| 换一层年代 | `@era 734`；让玩家自己揭：`@peel on` |
| 问诗 / 作诗 | `@ask x_liangzhou`、`@compose x_liangzhou` |
| 知道了一件事，下回开口就能用 | `@know x_lz_name`；条件 `knows.x_lz_name` |
| 这是第二回来 | 条件 `again`（这篇外传以前走完过） |

记住三件事：
- `memos`、`roads` 的名字以 `x_<id>_` 开头。重玩时这一篇的从头记；存进主线的一条也不会丢。
- `x_` 开头的 flag 会一直跟着玩家，重玩也在。只在这一趟里用的，不要加 `x_`。
- 对白框用 `public/assets/art/face/<立绘名>_<表情>.webp`，没有就退回旧立绘。

## 八、测试

```bash
node tools/check_pack.mjs liangzhou                 # 几秒。“错”必须改，“注意”看着办
npm run dev                                         # 另开一个窗口，一直开着
npm ci && npx playwright install chromium   # 只需要一次
node tools/play_pack.cjs liangzhou --fast            # 自动从头走到尾，核对主线存档没被动过
node tools/play_pack.cjs liangzhou --fast --pick 1   # 第一个选择选第二项，再来一遍
node tools/play_pack.cjs liangzhou --fast --also door,snore:lz_quiet   # 顺路去碰这几个点（冒号后面是要先立起来的旗标），藏着的东西也走一遍
node tools/play_pack.cjs liangzhou --fast --again    # 当作第二遍来玩，查 {if again} 的选项
node tools/play_pack.cjs liangzhou --out out         # 真的渲染，每秒一格，拼成 out/liangzhou_0.png
```

看巡片时一张一张问：人站在墙里吗？镜头被树挡了吗？台词说“他把信递给我”，信在哪儿？

| 遇到 | 多半是 |
|---|---|
| 舆图上没有 | 刚建的文件夹，重启一次 `npm run dev`；或者 `unlock` 还没满足，先写成 `''` |
| 玩到一半不动了 | 目标 `goals` 的条件对不上剧本里的 `@set` |
| 某个字样子不一样 | 字体是裁过的，运行 `python tools/fonts.py`（需要 `fonttools brotli`） |
| 出不去 | 结尾少了 `@leave` |

## 九、史实核对单

发出去之前，逐条打勾：

- [ ] 诗的原文和一个可靠的本子（《全唐诗》、中华书局或上海古籍的校注本）逐字对过。题目、异文写进 `fact`。
- [ ] 年号、年龄、官职、地名对得上。诗人那一年真的可能在那里。
- [ ] 每条「史」都写了出处：书名加篇名。不是“据记载”。
- [ ] 有争议的标「疑」，把两边的说法都写上，不替古人下结论。
- [ ] 编出来的标「演」，明白告诉玩家编了什么。
- [ ] 后人的传说、笔记、诗话没有当成事实写。
- [ ] 真实人物没有被安上查无实据的恶行。
- [ ] 当时没有的东西没有出现（辣椒、玉米、椅背很高的椅子……），玩家带来的除外。

让 AI 写史料时要格外小心：它会很自信地编出处。每一条都自己查一遍。

## 十、版权

- 唐诗原文是公版。**今人的注释、白话译文、英译不是**，请自己写，不要抄。
- 音乐、图片、字体、模型只用自己做的、公版的，或许可证允许再发布的；用了就在 `docs/V2/LICENSES.md` 里加一行，写明来源和许可证。
- 不用真人演员的脸和声音，不用别的游戏、影视的形象。

## 十一、交给大家

1. 在 GitHub 上 Fork 这个仓库，新开一个分支。
2. 只提交自己的文件夹，加上你新做的模型、立绘。要动别的文件，在说明里写清楚为什么。
3. 推之前跑一遍 `npm test`。发 Pull Request，附上：一句话故事、两三张截图、`check_pack` 的输出、史料的主要出处。
4. 不想走 GitHub，把整个 `encounters/<id>/` 文件夹压缩发给朋友也行，放进同样的位置就能玩。

---

## In English, briefly
Each side-story poet is one folder under `src/books/tang/encounters/<id>/`, auto-registered. Run `node tools/new_encounter.mjs <id> <poet> <title>` for a playable skeleton, edit `index.js` and `story.story`, check with `node tools/check_pack.mjs <id>`, and play it with `npm run dev`. With Claude Code, paste the prompt in section 一 and answer its questions. Keep poem texts exact, label every fact 史 (sourced), 疑 (disputed) or 演 (invented), and use only public-domain or your own assets.
