# 梦回大唐 · Echoes of Tang

**掉进一卷空白的唐代手卷，在诗还没写出来之前，先认识写诗的人。**

`公测版 · Public beta`　玩到不对劲的地方，请[告诉我们](https://github.com/gozhiyuan/playful-echoes-of-tang/issues/new/choose)。

**[现在就玩 · Play now](https://tang.pango.page)** · [游戏主页](https://play.pango.page/zh/games/echoes-of-tang/) · [English](#in-english) · [这游戏是怎么做出来的](#怎么做出来的)

![上元夜的长安，满街灯笼](docs/img/changan.webp)

你是今天西安的一个古籍修复师。桌上那卷唐画空无一字，直到你揭开背后的命纸，底下有一行现代的简体字：

> 别信诗里写的。去见他们。

于是你去了。你陪二十五岁的李白在庐山看瀑布，和贺知章拿金龟换酒，在辋川听王维不说话，跟杜甫走过一座空了的长安。你只过了几天，他们过完了一辈子。

## 你会遇到什么

- **十九位诗人。** 主线里有李白、杜甫、王维、贺知章、裴迪。另有十一篇外传，去见白居易、柳宗元、李商隐、李贺、薛涛、王昌龄、高适、王之涣、岑参、崔颢、张继、贾岛、韩愈、崔护。
- **四个结局。** 你一路上说过的话、留下的东西、记住的事，决定最后是哪一个。
- **一本只属于你的穿越书。** 走过的路、做过的选择、写下的诗，通关后编成一本插图小说，可以存成 PDF。换一种走法，就是另一本书。
- **动手，不只是看。** 和李白斗诗，在三峡喊号子拉纤，顺水过险滩，提着影子跳舞，端一碗月亮走过雪地，夜里剪春韭。
- **同一个地方，两个年代。** 按住一个键，把眼前这张纸揭起来，看见几十年前或几十年后的同一条街。
- **九部诗歌短片。** 《将进酒》《早发白帝城》《春望》……有朗诵，有配乐，可以重看，也可以导出成视频。

| | |
|---|---|
| ![斗诗](docs/img/duel.webp) 和李白同席斗诗 | ![盯住一滴水，直到银河落下来](docs/img/milkyway.webp) 盯住一滴水，直到银河落下来 |
| ![辋川，王维](docs/img/wangchuan.webp) 辋川，王维 | ![顺水下江陵](docs/img/rapids.webp) 顺水下江陵 |
| ![写一首自己的诗](docs/img/compose.webp) 写一首自己的诗 | ![这一趟编成的书](docs/img/book.webp) 这一趟编成的书 |

以上都是游戏实录画面。

**一点数字：** 主线十一章，外传十一篇，四十八首诗，一百一十六个意象，三百三十八条典故与史料。

**史与白。** 每条史料都标明「史」（有文献依据）、「疑」（有争议）或「演」（此处为虚构）。史已经落墨，改不了；白是史书没写的地方，由你来写。

## 怎么玩

浏览器直接玩，手机和电脑都行，自动存档，不用注册。需要支持 WebGL2 的浏览器，建议戴耳机。目前只有中文。

| | 电脑 | 手机 |
|---|---|---|
| 走 / 跑 | WASD / 按住 Shift | 左半屏拖动 / 推远 |
| 看 | 拖拽，滚轮远近 | 右半屏拖动，双指远近 |
| 交谈、查看 | E 或 空格 | 点按钮 |
| 入神（凝视风景，收意象） | Q 或 右键 | 眼形按钮 |
| 揭（看另一个年代） | 按住 F | 「揭」字按钮 |
| 行卷（诗、人物、史料、小说、设置） | B 或 Tab | 右上卷轴 |

## 怎么做出来的

这个游戏由 [Claude Code](https://claude.com/claude-code) 写成：引擎、剧本、场景、玩法、界面、配乐、短片、成书、测试，以及出图、配音、处理模型用的全部工具脚本。人负责提需求、试玩、挑毛病、拿主意。人物的脸和头发另有帮手，见下。

| | |
|---|---|
| 第一版 | **一条需求，约两个半小时**，从序章到四个结局就能玩通 |
| 到现在这一版 | 人一共发了约 40 条消息 |
| 时间 | 前后五天半（2026-12-26 至 2027-01-01），其中 AI 实际在工作约 79 小时 |
| 代理 | 1 个主代理，先后派出 59 个子代理，分头做场景、人物、声音、玩法、审稿和测试 |
| token | 写出约 1,960 万；连同反复读取的上下文，共处理约 36 亿，其中约 34 亿来自缓存 |
| 工具调用 | 约 2.4 万次 |
| 成果 | 游戏代码约 3.2 万行，剧本约 20 万字 |

<sub>由本机运行日志统计，截至 2027-01-01。“实际在工作”指相邻两条日志间隔不到 15 分钟的时间之和。</sub>

### 三维模型，一共多少，谁做的

| | 数量 | 怎么来的 |
|---|---|---|
| 人物 | 109 个，每个另有一份手机用的轻模型 | 身体和衣料的底子来自 Silk 3.2 模型包；Claude Code 照立绘重做脸、头发、衣色和表情并装进游戏；**Codex Astra 6.3** 再把 109 个逐一精修；Claude Code 验收、修口型、做手机版 |
| 动物 | 11 个：马四匹，猫、驴、鹿、鹤、鸦、猴、虎 | Claude Code 写代码雕出来。老虎弹瑟的样子由 Astra 改 |
| 人物动作 | 109 段 | Claude Code 写代码做；其中 8 段走路由 Astra 做 |
| 道具 | 模型文件 21 个，另有 215 种直接用代码拼 | Claude Code |
| 场景 | 17 处，多数有两三个年代的样子 | Claude Code 写代码搭，没有用现成的场景包 |

生成素材时用到的模型，都由 Claude Code 写脚本在本机跑：插画用 FLUX.2 klein 4B，朗诵与旁白用 VoxCPM2（不模仿任何真人）。有三条音效由 Astra 提供。游戏切片也请 Astra 审过几轮。

游戏运行时不调用任何模型，也没有后端。

## 在本机运行

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 产物在 dist/，任何静态服务器都能放；上线见 docs/DEPLOY.md
```

直接双击 `dist/index.html` 不行（浏览器禁止 file:// 加载模块），用 `npx vite preview`。

## 加一位你想见的诗人

一个文件夹就是一篇外传，不会编程也能用 Claude Code 写出来：

```bash
node tools/new_encounter.mjs liangzhou 王翰 凉州词 --scene gorge --place youzhou \
     --lines "葡萄美酒夜光杯/欲饮琵琶马上催/醉卧沙场君莫笑/古来征战几人回"
npm run dev      # 在舆图上点开，已经能从头走到尾
```

生成的是骨架，故事要你来写。提示词、剧本写法、史实核对单都在 **[docs/EXTEND.md](docs/EXTEND.md)**。

## 做你自己的历史穿越游戏

做这个游戏的整套流程，写成了给 Claude 用的 skill，[中文版](.claude/skills/history-time-travel-game/SKILL.md)和[英文版](.claude/skills/history-time-travel-game-en/SKILL.md)各一份。它教的是**怎么做**，不是拿《梦回大唐》换皮：

- **精髓**：现代人带着自己的本事过去，认识几个放不下的人，做过的事隔了年月会回来，史书写了的改不了。
- **流程**：从立意、史料、样章到上线分九步，每一步写明怎样才算过关。
- **分工**：几个 agent 设计、几个开发、谁来挑刺、分几波。《梦回大唐》用过的 59 个帮手、九波分工[都记在里面](.claude/skills/history-time-travel-game/references/team.md)，[走错过的几步](.claude/skills/history-time-travel-game/references/process.md)也是。

引擎、画风、界面和玩法都由 agent 按题材自己定；这个仓库的引擎可以借，也可以不借。年代、主角和去见的人由你定：刑警穿过去是破案，医生是救人；见的可以是名人、一条街上的普通人、虚构人物，或者你自己的曾祖母。

在 Claude Code 里打开这个仓库，直接说想去哪儿：

> 用 history-time-travel-game，帮我做一个穿越到 1504 年佛罗伦萨的游戏，先做一段十分钟能玩的。

想在别的项目里也能用，把 `.claude/skills/history-time-travel-game` （英文版是 `history-time-travel-game-en`）整个文件夹复制到 `~/.claude/skills/`。

不用 Claude 也能开始。一条命令生成一本三章、两个结局、能走通的小书，再把占位的文字换成你的：

```bash
node tools/new_book.mjs florence --title 未完成的人 --en "The Unfinished" --craft 湿壁画修复师 \
     --relic 一页素描 --era "1504 年 · 春" --place 佛罗伦萨 --host 列奥纳多 --now "2026 · 佛罗伦萨"
node tools/check_book.mjs florence
EOT_BOOK=florence npm run dev
```

文件怎么分、哪些地方还带着唐朝的样子，见 [docs/NEW_BOOK.md](docs/NEW_BOOK.md)。新游戏请放进自己的仓库，并换掉三维人物：它们不在授权里。

## 目录

```
src/engine/       与题材无关的引擎：绘画材质、世界、角色、剧本、演出、诗影舞台、音频
src/ui src/duel src/novel   界面、斗诗、成书
src/books/tang/   这一本书的全部内容：剧本 .story、场景、玩法、诗影、人物、史料、舆图
  encounters/     外传，一个文件夹一篇
.claude/skills/   做历史穿越游戏的 skill
tools/            检查、自动试玩、影片渲染、建模、立绘、配乐脚本
docs/             说明和制作记录，目录在 docs/README.md
.github/          报错表单、PR 模板、自动测试
```

## 测试

```bash
npx playwright install chromium # 只需一次，npm test 里有一项要开浏览器
npm test                        # 剧本、资源、走法等全部检查
npm run release:check           # 发行前的完整检查（要打包、开浏览器）
node tools/play_pack.cjs jiangxue --fast   # 自动把一篇外传从头玩到尾（需 npm run dev 开着）
```

推到 `main` 和每个 PR，GitHub 会自动跑打包、体检和 `npm test`。每条命令管什么，见 [docs/V2/TESTING.md](docs/V2/TESTING.md)。

## 素材与许可

诗文为公版，英译为本项目自撰。字体为 OFL，three.js 为 MIT，环境声和乐器采样为 CC0。每一类素材的来源和许可见 [docs/V2/LICENSES.md](docs/V2/LICENSES.md)，史料出处见 [docs/V2/SOURCES.md](docs/V2/SOURCES.md)。

- **代码**：[MIT](LICENSE)。
- **剧本、美术、音乐、短片**：[CC BY 4.0](LICENSE-CONTENT.md)，可以商用，必须署名 Pango。
- **三维人物模型**：转授权条款还在确认，暂时只能随本游戏使用。

想报错或者一起做，看 [CONTRIBUTING.md](CONTRIBUTING.md)。其余文档都列在 [docs/README.md](docs/README.md)。

## In English

**Fall into a blank Tang dynasty scroll and meet the poets before the poems are written.**

You restore old manuscripts in present-day Xi'an. The scroll on your table is empty, until you lift its backing and find one line in modern Chinese: *Don't trust what the poems tell you. Go and meet them.*

- **Nineteen poets.** Li Bai, Du Fu, Wang Wei, He Zhizhang and Pei Di in the main story, fourteen more in eleven side stories.
- **Four endings**, decided by what you said, kept and remembered.
- **A time-travel book of your own.** Your route, choices and poems become an illustrated novel you can save as a PDF.
- **Things to do, not just read.** Duel Li Bai in verse, haul a boat up the Three Gorges, run the rapids, carry the moon home in a bowl.
- **Nine short poem films** with recitation and music, which you can export as video.

It runs in the browser on desktop and mobile, and is currently in Chinese only: **[tang.pango.page](https://tang.pango.page)**. To run it yourself: `npm install && npm run dev`, then open http://localhost:5173 (WebGL2 required).

**How it was made.** Written with [Claude Code](https://claude.com/claude-code). The first version, playable from prologue to all four endings, came from a single prompt in about two and a half hours. This version took about 40 messages from one person over five and a half days, with about 79 hours of actual agent work: one lead agent and 59 subagents, 19.6 million tokens written, and about 3.6 billion processed in total, 3.4 billion of them read from cache. Claude Code also wrote every tool script used for art, voices and models. The game has 109 human characters (each with a lighter phone version), 11 animals, 109 character animation clips, 21 prop models plus 215 props built in code, and 17 places. The human bodies start from the Silk 3.2 model pack; Claude Code rebuilt the faces, hair and expressions, and Codex Astra 6.3 then refined all 109, along with 8 walk cycles, the zither-playing tiger and three sound effects. The animals, props, places and remaining animation are Claude Code's. Illustrations use FLUX.2 klein 4B and voices use VoxCPM2, both run locally. The game itself calls no model and has no backend.

**Make your own.** The whole process is packaged as a Claude skill, in [English](.claude/skills/history-time-travel-game-en/SKILL.md) and [Chinese](.claude/skills/history-time-travel-game/SKILL.md). It teaches how to make this kind of game rather than how to reskin this one: what to keep (a modern person brings their own skill, gets to know people, and sees what they did come back), nine steps from idea to release, and [how many agents to use in each wave](.claude/skills/history-time-travel-game-en/references/team.md), including who designs, who builds and who criticises. The agent chooses the engine, art, interface and mechanics to suit the subject. Any era, any modern hero, anyone they meet: send a detective back and it becomes a mystery. Borrowing this engine is optional; if you do, `node tools/new_book.mjs` generates a small playable book ([docs/NEW_BOOK.md](docs/NEW_BOOK.md)). Use your own repository and your own character models.

**Status and licence.** This is a public beta. Code is [MIT](LICENSE). Script, art, music and films are [CC BY 4.0](LICENSE-CONTENT.md): commercial use is fine with credit to Pango. The 3D character models may only be used as part of this game for now. Third-party sources are listed in [docs/V2/LICENSES.md](docs/V2/LICENSES.md). To report a bug or help out, see [CONTRIBUTING.md](CONTRIBUTING.md). All other documents, mostly in Chinese, are listed in [docs/README.md](docs/README.md).
