# 新的一本书（宋朝 / 三国 / 任意书籍）
引擎（`src/engine` `src/ui` `src/duel` `src/novel`）不包含唐朝内容，只读一个 `book` 对象。做第二本：
1. 复制 `src/books/tang/` 为 `src/books/<id>/`，清空内容；`index.js` 导出同样的字段（title / cast / cards / poems / endings / codex / items / chapters / cinema / cinemaModules / scenes / modes / facts / title3d）。
2. 写章节：`chapters/chN.story`（剧情 DSL，见 CONTRACT.md）+ `chapters/chN.js`（人物、热点、入神、目标、支线）。`node tools/lint_story.mjs` 做静态检查。
3. 搭场景：`scenes/*.js`（SCENES.md）。青绿山水/建筑/植被/水/天气/时辰都是现成的生成器，换色与比例即可得到新时代。
4. 拍诗影：`cinema/*.js`（CINEMA.md）；音轨 `public/assets/audio/cine/<id>.{mp3,json}`；`node tools/render.cjs <id> out.mp4` 导出 1080p 成片。
5. `src/main.js` 改为导入新书（或按 URL/菜单选择）。
存档按 `book` 分开时，把 `game.js` 里的 `eot_` 前缀换成 book.id 即可。
- 影阁：给出 `films` 就有故事版、深度讲解、我的故事和整部电影（`docs/FILMS.md`）。不给也能导出诗境版。
