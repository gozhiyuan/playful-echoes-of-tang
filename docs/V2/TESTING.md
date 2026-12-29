# 怎么知道游戏还好着

| 命令 | 管什么 | 多久 | 要不要浏览器 |
|---|---|---|---|
| `npm test` | 剧本走不走得完、存档读不读得进、作诗规矩、文字规矩、素材在不在、分包上限 | 半分钟左右 | 不要 |
| `npm run coverage` | 哪些话谁也听不到 | 半分钟 | 不要 |
| `npm run test:play` | 真按键把每一章走到底，外传各走一遍 | 每章一到两分钟，机器忙时更久 | 要（不渲染） |
| `npm run test:look` | 二十来个固定的地方拍小图，查黑屏、缺贴图、主角在不在、按钮出没出界、绘制量 | 几分钟 | 要 |
| `npm run test:build` | 打正式包，量大小，从只许同源的服务器上真开一遍 | 两分钟左右 | 要 |
| `npm run test:compose` | 作诗的长考（旧有的 `compose_check`） | 一分半 | 不要 |

**每次交之前跑 `npm test`。** 动了某一章，再跑那一章的 `test:play` 和 `test:look`。

## npm test

- 只跑一部分：`npm test -- 素材`、`npm test -- 剧情`（按名字里的字找）。
- `✗` 是错，要修。`§提醒` 是还在路上的东西（画没到、模型没到、字体没重做），不拦人，清单在 `out/test/提醒/`。发行前用 `STRICT=1 npm test`，提醒也算错。
- `WALKS=2000 npm test -- 剧情`：多走几遍。`POEMS=60 npm test -- 作诗`：多写几首。
- 加检查：在 `tools/test/unit/` 放一个 `名字.test.mjs`（node 自带的 `node:test`），会自动跑到。整本书用 `lib/load.mjs` 的 `book()` 拿，和游戏拿到的是同一份。

剧情模拟（`tools/test/lib/sim.mjs`）不开浏览器，条件、改状态的命令、存档字段都用游戏自己的代码，只跳过走路和演出。小玩法的输赢是掷骰子。它答得了“会不会走死”“哪句话听不到”，答不了“走不走得过去”“按键灵不灵”，那归 `test:play`。

没有模型的人：在 `src/books/tang/models.js`（或本章 `add.models`）写 `stand: '借谁的身子'`，文件一到自动让位。两样都没有，`npm test` 会报错。

## 剧情覆盖（给写剧本的人）

`npm run coverage -- 3000 --doc` 更新 [COVERAGE.md](COVERAGE.md)。

- “从没碰到”：几千遍里一次也没有。先看是不是条件写反了、被前面的支路挡住了，或者那一层根本打不开。防万一写的支路不用管。
- “很少”：不到 2% 的人看得到。藏起来的东西本来就该少，别的不该。
- 模拟的人有六成跟着目标走，四成爱翻、先看没看过的，所以百分比是个大概，不是真人的数字。

## test:play

```
npm run test:play -- --ch ch6,ch7 --seeds 3     只跑这几章，各三个种子
npm run test:play -- --shard 2/6                分片
npm run test:play -- --book                     整本书连走
BASE=http://localhost:5203 npm run test:play    用已经开着的开发服务器；不给就自己开一个
```

报“does not provide an export”：开发服务器还拿着旧文件。`wt.sh` 只关得掉外面那层壳，旧服务器常常还占着端口；先 `readlink /proc/进程号/cwd` 认准是自己的，关掉，再跑 `wt.sh`。

整本连走在空闲的机器上要半小时以上，忙的时候一个多小时；不写 `--secs` 就给足两小时。

没过的：报错、画面一直是白的、卡住、朝着目标走不过去六次以上。“注意”是走不到某个旁支的地方。报告在 `out/test/play/report.md`，每一条都附重走的命令。旁边有 `slot2.sh` 时自动排队，也可以用 `SLOT=脚本` 指定；没有就直接跑。 时间到了还在往前走的记作“～”，说明没走完，退出码 3，不算走通。

## test:look

看哪些地方写在 `tools/test/views.json`，加一行就多看一处。拼图 `out/look/sheet.jpg`，和上次比变得多的在 `out/look/diff.jpg`；`-- --save` 把这次存成“上次”。`out/` 不进仓库，“上次”只在你自己这里。

`-- --self` 是查检查：故意给它一张黑的、一块粉的、一个被挡住的主角、一个推出屏幕的按钮，每一样都得抓到。`npm run test:play -- --self` 同理：堵住出口、抛一个错。

“主角在不在”是真比出来的：藏起主角再拍一张，两张一样就是没看见他。

## 上限

包的大小、每处的绘制调用、三角形、贴图数，全写在 `tools/test/budget.json`。看图那一步超了只提醒，不算错（`STRICT=1` 才算）；比上次多出四分之一也会提一句。某一章要放宽：`look.chapters.ch2 = { "tris": 1600 }`。

## 云上自动跑

没有配。仓库是私有的，自动化分钟数算在账号额度里，这边查不到额度和付费设置，不敢说一定不花钱。要开的话，把下面这段存成 `.github/workflows/test.yml`（只跑 `npm test`，不要浏览器，不要密钥）：

```yaml
name: test
on: { workflow_dispatch: {}, pull_request: {} }
concurrency: { group: test-${{ github.ref }}, cancel-in-progress: true }
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 8
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci --ignore-scripts
      - run: npm test
```

## 每样检查都故意弄坏过一次

信得过的检查，得先见过它报错。弄坏什么、报没报，记在这里；新加检查也请补一行。

| 弄坏什么 | 谁抓到的 |
|---|---|
| 删掉第七章的 `@peel on` | 剧情走法 |
| 一句对白加到 57 个字 | 内容与文字 |
| 源码里塞一个外域地址 | 内容与文字 |
| 一条史料标成“传” | 内容与文字 |
| 意象表里同一个名字写两遍 | 内容与文字 |
| `@sfx nosuch` | 素材引用 |
| 去掉石匠的替身 | 素材引用 |
| 条件语言的 `&&` 改坏 | 剧本语法 |
| 分包路径改坏 | 平台与分包 |
| 平台层换掉 localStorage | 存档 |
| 长卷第四章外篇梦里那层算不出脚下高度（真出过） | 长卷 |
| 序章出口堵住；页面里抛一个错（`test:play -- --self`） | 按键试玩 |
| 黑幕不揭、主角不见、贴图变粉、预算压低、按钮出界、两个按钮叠住、提示盖住按钮（`test:look -- --self`） | 看图 |
| 真出过的 404（`models/mason.json`） | 打包体检 |
