# 新的一本书

引擎（`src/engine` `src/ui` `src/novel`）只认一个 `book` 对象。一本书就是 `src/books/<id>/` 一个文件夹。从立意到上线的整套做法写在 `.claude/skills/history-time-travel-game/`；这一页只讲文件。

```bash
node tools/new_book.mjs <id> --title 书名 --en "English Title" --craft 职业 --relic 物件 --era 年代 --place 地点 --host 人物 --now 现代地点
node tools/check_book.mjs <id>              # 体检；发布前加 --strict，“待写”要清零
EOT_BOOK=<id> npx vite --port 5180          # 玩；不写 EOT_BOOK 就是《梦回大唐》
EOT_BOOK=<id> npm run build                 # 打包
BASE="http://localhost:5180/#dbg" node tools/bot.cjs 1 ch0 end all 60    # 机器人走一遍：种子 起点 终点 走法 秒
```

生成的是三章两结局、能走通的小书。每本书的存档各存各的（《梦回大唐》沿用老键名）。

## 文件

| 文件 | 写什么 |
|---|---|
| `book.json` | 网页标题、简介；`skip`：打包时不带的素材目录 |
| `index.js` | 把下面这些交给 `kit.js` 的 `makeBook`；`order` 是章节次序，`title3d` 是标题背后的景 |
| `words.js` | 界面上跟着书走的字：印章、取名页、结局菜单 |
| `cast.js` `codex.js` `cards.js` `endings.js` | 人物、史料（史 / 疑 / 演）、见闻卡、结局 |
| `novel.js` | 专属小说的封面、题词、人物表、续写概要；正文来自剧本里的 `@novel`。没写的字段见 `src/novel/blank.js` |
| `extra.js` | `poems` `items` `props` `memos` `roads` `models` `places` `trials` `achievements` `next` 等，用到再加 |
| `chapters/chN.js` + `chN.story` | 一章的人物、热点、目标；剧本（[CONTRACT.md](CONTRACT.md)，[V2/STAGING.md](V2/STAGING.md)） |
| `scenes/*.js` | 场景（[SCENES.md](SCENES.md)），文件名就是章节里的 `scene` |
| `modes/*.js` `cinema/*.js` `encounters/<id>/` | 小玩法、短片（[CINEMA.md](CINEMA.md)）、支线（[EXTEND.md](EXTEND.md)）。有短片才出现“诗影”“影阁”，有 `places` 才出现“舆图” |

## 眼下的界限

- 斗诗（`src/duel`）和作诗（`src/compose`）是照唐诗写的，别的书不写 `@duel` `@compose` 就不会进去。
- 界面词汇还有一部分是《梦回大唐》的说法（展卷、落款、意象……），要改就像 `words.js` 那样加一个可换的字段，默认值不动。
- `npm test`、`release:check`、`lint_story`、`fonts.py` 查的和算的是《梦回大唐》。
- 影阁片尾的书名还写死着《梦回大唐》（`src/studio/cards.js`），给新书加短片时一起改。
- 打包会带上 `public/assets/` 里没被 `skip` 的全部素材；换成自己的以后，把旧的删掉。
- 人物模型不能拿到别的游戏里用，见 [LICENSE-CONTENT.md](../LICENSE-CONTENT.md)。
