# 梦回大唐 · Echoes of Tang

「好玩的书」系列第一部。一个古籍修复师掉进一卷空白的唐代手卷，在李白、杜甫、王维写下那些诗之前，先认识了他们。

主线九章、四个结局、八部诗影，写李白、杜甫、王维。另有**外传**：贾岛的推敲、柳宗元的江雪、李商隐的夜雨寄北，在舆图上点开。
想见的诗人还没有？**[自己加一位](docs/EXTEND.md)**：一个文件夹一篇，不会编程也能用 Claude Code 写出来。

浏览器直接玩，手机和电脑都行，自动存档。

## 运行

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 产物在 dist/，任何静态服务器都能放，也能放在子路径下；上线见 docs/DEPLOY.md
```

需要支持 WebGL2 的浏览器。直接双击 `dist/index.html` 不行（浏览器禁止 file:// 加载模块），用 `npx vite preview` 或任意静态服务器。

## 操作

| | 电脑 | 手机 |
|---|---|---|
| 走 / 跑 | WASD / 按住 Shift | 左半屏拖动 / 推远 |
| 看 | 拖拽，滚轮远近 | 右半屏拖动，双指远近 |
| 交谈、查看 | E 或 空格 | 点按钮 |
| 入神（凝视风景，收意象） | Q 或 右键 | 眼形按钮 |
| 行卷（意象、诗、人物、史料、小说、设置） | B 或 Tab | 右上卷轴 |

## 三样东西

- **游戏**：探索、入神收意象、以意象补画中的空白、行酒令式的斗诗、潜行、静观、循声、行船，牵一头驴穿过长安，端一碗姜汤走过雪地。玩过的关卡可以在舆图上重闯。
- **影像**：每首诗一部 34–125 秒的短片。行卷→诗卷里可以重放，也可以“导出影片”（实时录制，无界面）。
  离线高画质导出：`node tools/render.cjs c4_jiangjinjiu out.mp4 1920 1080 24`（需先 `npm run dev`，并装有 ffmpeg 与 Playwright）。
- **小说**：一路上的对话、选择、斗诗得句和画面自动成书。行卷→小说里可导出 PDF、Markdown，以及给其他 AI 续写用的“续写概要”。

## 史与白

史料页每一条都标明「史」（有文献依据）、「疑」（有争议）或「演」（本作虚构）。游戏里的规则也是这样：**史**已经落墨，改不了；**白**是史书没写的地方，由你来写。

## 加一位诗人

```bash
node tools/new_encounter.mjs fengqiao 张继 枫桥夜泊 --scene gorge --place suzhou \
     --lines "月落乌啼霜满天/江枫渔火对愁眠/姑苏城外寒山寺/夜半钟声到客船"
npm run dev      # 舆图 → 姑苏 → 枫桥夜泊，已经能从头走到尾
```

生成的是骨架，故事要你来写。可以直接粘给 Claude Code 的提示词、剧本写法、人物模型、史实核对单、怎么把作品交给大家，都在 **[docs/EXTEND.md](docs/EXTEND.md)**。Claude Code 打开项目时会自动读 `CLAUDE.md`。

想做宋词、三国，或者任何一本书：在 `src/books/` 下另开一个目录，照 `docs/NEW_BOOK.md` 来。

## 目录

```
src/engine/       与题材无关的引擎：绘画材质、世界、角色、剧本、演出、诗影舞台、音频
src/ui src/duel src/novel   界面、斗诗、成书
src/books/tang/   这一本书的全部内容：剧本 .story、场景、玩法、诗影、意象、人物、史料、舆图
  encounters/     外传，一个文件夹一位诗人
tools/            检查、自动试玩、巡片、影片渲染、建模、立绘、配乐脚本
docs/             EXTEND 加诗人 · CONTRACT 接口 · SCENES 场景 · CINEMA 诗影 · BIBLE 设定 · NEW_BOOK 做下一本书
CLAUDE.md         给 Claude Code 的项目说明
```

## 测试

```bash
node tools/lint_story.mjs                 # 剧本语法、跳转、资源引用（含外传）
node tools/check_pack.mjs jiangxue        # 只查一篇外传
node tools/play_pack.cjs jiangxue --fast  # 自动把一篇外传从头玩到尾，并核对主线存档
node tools/bot.cjs 1 ch0 end all 200      # 机器人从头玩到结局（参数：种子 起 止 策略 秒数）
node tools/nav.cjs                        # 各场景点位能否走到
node tools/integ.cjs save|novel|cine|rec 输出目录
```

## 素材与许可

诗文为公版，英译为本项目自撰。三维模型、贴图、立绘、音乐、音效均为本项目用代码生成。朗诵、旁白和影片人声用 VoxCPM2（Apache-2.0）在本地合成；V1 用的是 Kokoro-82M v1.1-zh（Apache-2.0）。字体（霞鹜文楷、Ma Shan Zheng、Zhi Mang Xing、EB Garamond）均为 OFL，见 `public/assets/fonts/LICENSE-OFL.txt`。渲染使用 three.js（MIT）。

## In English

*Echoes of Tang* is a browser RPG told in Chinese. You are a book conservator who falls into a blank Tang-dynasty scroll and meets Li Bai, Du Fu and Wang Wei before their poems are written. Three side stories feature Jia Dao, Liu Zongyuan and Li Shangyin.

`npm install && npm run dev`, then open http://localhost:5173 (WebGL2 required).

Each extra poet is one self-contained folder. `node tools/new_encounter.mjs <id> <poet> <title>` creates a playable skeleton; [docs/EXTEND.md](docs/EXTEND.md) explains the rest and includes a prompt to paste into Claude Code. In-game notes mark every claim as sourced (史), disputed (疑) or invented (演).
