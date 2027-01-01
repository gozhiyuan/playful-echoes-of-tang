# 部署：tang.pango.page（Cloudflare Workers Static Assets，免费档）

纯静态。没有 Worker 脚本，没有 R2，没有后端，没有付费服务。

## 现在怎么上线
仓库已经接在 Cloudflare 上：**推到 `main` 就自动打包上线**，一两分钟后刷新 https://tang.pango.page 就是新的。构建命令 `npm run build && npm run audit`，部署命令 `npx wrangler deploy`；体检不过就不会上线，网站还是旧的那一版。

GitHub 上的自动测试（`.github/workflows/test.yml`）和上线是两回事，测试没过并不会拦住上线。所以推之前先在本机跑 `npm test`，或者走 PR，等四份测试都过了再合并。

上线后看三样：标题页出得来、能开新游戏、旧存档能“续卷”。出了问题：`git revert` 那个提交再推，或者在 Cloudflare 后台的 Deployments 里退回上一版。

发一个版本：在 GitHub 的 Releases 里新建，标签照 `v2.0.0-beta.1` 往下排。标签只是记号，不影响上线。

游戏主页 https://play.pango.page/games/echoes-of-tang/ 是另一个仓库（`pango-play`），文案和截图在那边改。

## 从头配一遍（换账号、换域名时）
1. `npm install && npm run build && npm run audit`，体检通过再往下。
2. `npx wrangler login`，再 `npx wrangler deploy`。配置在 `wrangler.jsonc`。
3. 自定义域名 `tang.pango.page` 已写进配置。前提是 `pango.page` 这个域名在同一个 Cloudflare 账号里。

4. 在 Cloudflare 后台把 GitHub 仓库接上（Workers → 导入仓库），构建命令和部署命令照上面填，以后推送就自动上线。
5. 换了域名，`index.html` 里的 canonical、Open Graph 网址也要改。分享卡片 `share.jpg`、图标 `favicon.ico` 和 `apple-touch-icon.png` 在 `public/` 根上。

## 两种产物
| 命令 | 目录 | 用在哪 |
|---|---|---|
| `npm run build` | `dist/` | Cloudflare。文件名带内容哈希；模型 gzip 成 `.bin`；带 `_headers` |
| `npm run build:artifact` | `dist-artifact/` | 只认普通文件类型的托管。文件名固定；模型封成 JSON |

`npm run serve` 在本机 8788 端口模拟 Cloudflare（Brotli、304、`_headers`）。

## 缓存
- `/assets/*`：缓存一年、`immutable`。内容一变文件名就变，不用清缓存。
- 首页：每次核对。新版本发布后，刷新即生效。
- 开着旧页面的玩家取不到旧分片时：自动存档、刷新一次（`src/main.js`）。

## 加载顺序
1. 首页自带书名字形和一张 198 字节的底图，第一眼就有画。
2. 引擎、开场字体片、底图、标题用的两个模型并行下载。菜单先出来，3D 山水随后换上。
3. 玩家看标题时，后台取序章（或存档所在那一章）。
4. 进了第 N 章：先取本章的影片、关卡、立绘，再取第 N+1 章。慢网只取要紧的；省流量模式不预取。
5. 影片工作室、成书与 PDF、斗诗、舆图、各玩法、各影片：用到才取。

## 代码里要遵守的
- 引用静态资源一律 `import { A, grab, json } from 'src/engine/asset.js'`，写 `A('ui/x.webp')`。不要手写 `assets/…`：正式版文件名带哈希，手写会 404。
- 画布上写字之前先等字体：`fontSlices(...)`、`cineFonts(...)` 或 `loadFonts()`（`src/engine/fonts.js`）。
- 改了文案就跑 `python tools/fonts.py`，它按章重新切字体。
- 章节剧本是懒加载的：`await book.story(ch)` 之后才有 `ch.story`。

## 量一量
`node tools/coldstart.cjs http://localhost:8788/ slow4g [--mobile] [--repeat] [--saver] [--shots 前缀]`

文件名只用字母、数字、点、横线、下划线：带 `@` 的地址会被 Cloudflare 来回跳转，取不到文件。打包时已经把 `@lo` 改成 `-lo`，`npm run audit` 会再查一遍。
