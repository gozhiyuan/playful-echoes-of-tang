# 梦回大唐 · 给 Claude Code 的说明

浏览器 3D 叙事游戏：Vite + 原生 ES modules + three.js，没有框架，没有后端。界面和剧情是简体中文。
玩家是现代古籍修复师，掉进唐代手卷，在诗写成之前先认识写诗的人。主线十一章写李白、杜甫、王维；其他诗人写成**外传**，现有十一篇。
已公测：https://tang.pango.page 。**推到 `main` 一两分钟后就自动上线**，所以没跑过检查的东西不要推。文档都列在 `docs/README.md`，里面标明了哪些是现在用的、哪些只是制作记录。

## 用户最常要的事：加一位诗人
**先读 `docs/EXTEND.md`**，照它做。最短路径：
1. `node tools/new_encounter.mjs <拼音id> <诗人> <诗题> --scene <场景> --place <舆图地点> --lines "句/句/句/句"`：生成一篇能玩的外传。
2. 先和用户对一遍故事：哪一年、在哪、那天发生了什么、玩家要动手做什么、哪个选择算数、这首诗漏掉了什么没说。
3. 只改 `src/books/tang/encounters/<id>/`。放进去就自动登记，不用改别的文件。
4. `node tools/check_pack.mjs <id>` 到没有“错”；`npm run dev` 后 `node tools/play_pack.cjs <id>` 出巡片，**自己看图**再交。
三篇样板：`tuiqiao`（喜剧、两个小游戏、开关门）、`jiangxue`（端汤、静坐、布景随剧情变）、`yeyu`（两段时间来回）。

## 做另一个历史穿越游戏
用 skill：`.claude/skills/history-time-travel-game`（中文）或 `history-time-travel-game-en`（英文）。它教流程和分工，引擎和样子由你按题材定。要借这个引擎，看 `docs/NEW_BOOK.md`。改 skill 时两种语言一起改。

## 命令
```bash
npm install && npm run dev                      # http://localhost:5173（热更新关着，改完刷新）
npm run build && npm run audit                  # 产物 dist/（Cloudflare，见 docs/DEPLOY.md）
node tools/clip.cjs out.mp4 剧本.json             # 录一段真游戏（带界面和声音），用法见文件头
node tools/duel_lines.mjs 6                     # 改了斗诗句子后校验韵脚、重句
node tools/lint_story.mjs                       # 主线 + 全部外传的静态检查
node tools/check_pack.mjs [id]                  # 只查外传，几秒
node tools/play_pack.cjs <id> --fast            # 无渲染跑一遍流程（需 npm run dev 开着、装有 playwright）
node tools/play_pack.cjs <id> --pick 1,0 --out /tmp/out   # 真渲染，换一条选择路线，出巡片
node tools/bot.cjs 1 ch0 end all 200            # 主线机器人从头跑到结局
npm test                                        # 全部检查；npm test -- 素材 只跑一部分；-- --shard 1/4 分份
npm run release:check                           # 发行前的完整检查，二十分钟左右
node tools/new_book.mjs <id> …                  # 另起一本书；check_book.mjs 查，EOT_BOOK=<id> npm run dev 玩，play_book.cjs 真按键试玩
```

## 结构
```
src/main.js            入口
src/engine/            与题材无关。改这里会影响整本书
  game.js              状态、章节、命令分发(command)、存档、explore/leaveExplore（外传的进出）
  mid.js               话说到一半、外传走到一半的存档，和“续卷”时怎么接上
  story.js             .story 语法：parse / expr / Runner
  stage.js             演出命令：@act @goto @prop @fx @emote @ride @hold @look
  world.js             地形、点位(points)、寻路、镜头(shot/follow)、天气、上色(paint)
  actors.js            人物模型与动作；缺动作会用相近的顶
  nature.js arch.js    山水树石水 / 亭台屋舍的生成器
  paint.js cinefx.js   水墨着色与后期；cinema.js 诗影舞台；audio.js 声音
  asset.js fonts.js    资源网址/重试/预取；字体按章切片
  eras.js              同一处地方的两个年代，和“揭”
  touch.js holds.js    走近就能摸的东西；手里怎么拿
  slim.js              手机档少画什么
  scroll/              早先的插画长卷，只在网址加 ?scroll 时用
src/platform/          画质档、手柄、存文件、跑不动时怎么让；外壳（桌面版）接在这里
src/compose/ src/studio/   作诗、影阁
src/ui/ src/duel/ src/novel/   界面、斗诗、成书
src/books/tang/        这一本书的内容
  index.js             汇总；自动收 encounters/*/index.js
  chapters/             主线。**有 chN_v2.{js,story} 的，游戏里用的就是它**，不带 _v2 的是第一版，别改错；
                        ch6、ch4b、ch6b 没有 _v2，改原文件
  encounters/<id>/     外传，一个文件夹一篇；_kit.js 是共用小工具
  scenes/ modes/ cinema/    场景、玩法、诗影
  cast cards codex_* poems places props trials .js   人物、意象、史料、诗、舆图、道具、关卡
public/assets/         模型 glb、立绘 webp、音频、字体
src/books/kit.js       给新书用的 makeBook
tools/                 检查(test/)、试玩、截图、出图(art/)、人物模型(models3d/)、配音配乐(audio/)、录切片(review/)
docs/                  README.md 是目录
.github/workflows/     每次推 main、每个 PR 自动跑打包、体检和 npm test
```
一次外传：舆图点开 → `game.explore(pack.def)` 另开临时状态 → 走 `story` → `@set x_<id>_done true` → `@leave` → 意象、史料、诗和 `x_` 开头的 flag 并回主线，其余丢弃。

## 规矩
- **史实**：诗文一字不差，用公版文本；异文、作年、有争议的写进史料。每条史料标 `史`（写明出处）/ `疑`（有争议）/ `演`（虚构，要说清楚编了什么）。拿不准就标 `疑`，不要编出处。
- **文字**：现代白话，短句，冷幽默，少形容词，不说教，不总结主题。一句台词不超过 45 字。玩家在唐朝叫“贾淳”，不写性别。
- **演出**：台词里写到的动作都要真的演出来，先动作，后台词，一拍不超过 6 秒。
- **母题**：每首诗都有一个小谎（通常是没写玩家在场），写在诗的 `lie` 字段里。
- 外传的卡、史料、诗、玩法 id 和要留下来的 flag 都以 `x_` 开头；其余 flag 随便起，离开就没了。
- 旧存档必须能用：localStorage `eot_save` / `eot_meta`（v:1），字段只加不改。
- 半段戏和外传里的进度另存在 `eot_mid` / `eot_side`（`src/engine/mid.js`），对不上存档或剧本就作废，退回 `eot_save`。加新的剧情命令时看一眼那里的 `redo`：台上看得见的要能补演，改状态的不用管。改完跑 `npm test -- half`。
- 不用：eval / new Function、外链资源、alert/confirm/prompt、表情符号。资源一律 `A('…')`（`src/engine/asset.js`），不要手写 `assets/…`，正式版文件名带哈希。localStorage 包 try/catch。
- 手机也要能玩：每个玩法都要支持摇杆和一个按钮；注册的 tick、监听、DOM 在 finally 里清干净。
- 用了生僻字，跑一次 `python tools/fonts.py`（字体是按内容裁过的），否则会显示成别的字体。

## 交活前
1. `node tools/lint_story.mjs` 没有新增问题；`npm run build` 通过。
2. 外传：`play_pack.cjs --fast` 把每条选择路线各跑一遍，都要“通过”；再真渲染一遍，逐张看：人有没有穿模、镜头有没有被挡、说到的东西画面里有没有。
3. 改了引擎：主线机器人至少跑一章，例如 `node tools/bot.cjs 1 ch1 ch2 all 90`。
4. 推之前跑 `npm test`。只改文档可以不跑。
5. 说法变了，把文档一起改：数字以 README 为准，`docs/PROMO.md` 跟着它。
