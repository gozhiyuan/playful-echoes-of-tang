# 一起来修 · Contributing

[English below](#in-english)

## 发现了毛病
到 [Issues](https://github.com/gozhiyuan/playful-echoes-of-tang/issues/new/choose) 选一张表填：
- **游戏出错**：卡住、黑屏、按键没反应、画面不对、声音不对
- **史实或诗句有误**：请附上出处
- **建议**：想见哪位诗人，哪里不好玩

写清哪一章、什么设备和浏览器，附一张截图，就能省下大半来回。

## 想自己改
- 错字、史料、小毛病：直接提 PR。
- 新玩法、改引擎、改剧情：先开一个 Issue 说说想法，免得白做。
- 改做游戏的 skill：`.claude/skills/` 里中英文两份一起改。
- 加一位诗人：照 [docs/EXTEND.md](docs/EXTEND.md) 写一篇外传，一个文件夹，不用改别的文件。

步骤：Fork → 新建分支 → 改 → 跑检查 → 提 PR。

```bash
npm ci                                   # Node 版本见 .node-version
npx playwright install chromium          # 只需一次：npm test 里有一项要开浏览器
npm run build
npm run audit
node tools/lint_story.mjs
npm test
node tools/check_pack.mjs <外传 id>      # 只改外传时
```

提了 PR，GitHub 会自动把打包、体检和 `npm test` 再跑一遍。合进 `main` 以后，网站自动更新。

文档在哪，看 [docs/README.md](docs/README.md)。

几条规矩：
- 诗文一字不差。史料标明「史」（写出处）、「疑」（有争议）或「演」（虚构），拿不准就标「疑」，不要编出处。
- 旧存档要能继续用，字段只加不改。
- 手机也要能玩。
- 只放你有权放的素材，在 PR 里写清来源和许可。用 AI 生成的也请说明用了什么工具。

提交 PR 就表示你同意：代码按 [MIT](LICENSE)、内容按 [CC BY 4.0](LICENSE-CONTENT.md) 授权。

## In English
Found a bug? [Open an issue](https://github.com/gozhiyuan/playful-echoes-of-tang/issues/new/choose) with the chapter, your device and browser, and a screenshot. Small fixes can go straight to a pull request; please open an issue before changing gameplay, story or the engine. To add a poet, follow [docs/EXTEND.md](docs/EXTEND.md). Run the commands above before you submit. By contributing you agree that your code is licensed under MIT and your content under CC BY 4.0.
