# 第二轮制作简报（所有人先读这页，再读 docs/CONTRACT.md 末尾「第二轮新增」）

> 制作记录，写的是当时的安排，不再更新。现在的样子以剧本和代码为准；文档目录见 [docs/README.md](README.md)。

玩家玩完第一版的原话：
- 情节和对话里带动作的场景没有体现——“李白说去江边捞剑和鞋，两个人只傻傻地站在那儿”。
- “任务性非常低，像是在浏览，寓教于乐的电子教科书，没有被游戏吸引进去；应该有一些闯关、完成任务。”
- “人物太假了，而且不好看。” “其他人物都没脸。” “西安城都不热闹，不够还原，npc 都没脸，就会显得无聊。” “精美度不够。”
- “里面收集的典故哪里能看？” “有些对白有典故但没有显出来。” “文字有快进吗？” “鼓声游戏是什么？”
- “能选地图地址就好了。” “有其他诗人吗？别人能用 Claude Code 扩展他们想见的人物吗？” “游戏里不能直接续写吗？”
- 外部评审：概念 9.5、美术 8.5；人物模型 5、表演 5；字幕太小、旁白偏平；要短片导出工作室（原诗版/讲解/预告，16:9 与 9:16）。
目标：先是好玩、好看的沉浸式 RPG，其次才学到东西。现有的好东西（水墨青绿画风、文案气质、入神、补白、斗诗、猫、四结局、小说）全部保留。
基调：现代白话、冷幽默、留白、不说教；玩家性别中性；史/演/疑分清。《把酒问月》题注的反转在尾声前绝不提。
质量标准：自己渲染截图、放大看、挑毛病、再改。报告只说真正验证过的，没做到的直说。最终报告 ≤ 25 行。

| 组 | 名下文件 |
|---|---|
| A 人物动画 | tools/characters/* tools/portraits/* public/assets/models/* public/assets/portraits/* src/engine/actors.js |
| B 长安人群场景 | src/engine/arch.js src/engine/nature.js src/books/tang/scenes/* |
| C 玩法关卡 | src/books/tang/modes/* trials.js src/duel/* |
| D 界面舆图小说 | src/ui/* src/novel/* places.js codex_*.js |
| E1 剧情演出 | chapters/ch0–ch3.{js,story} props.js |
| E2 剧情演出 | chapters/ch4–ch8.{js,story} |
| F 影片工作室 | src/engine/cinema.js cinefx.js src/books/tang/cinema/* cinelib/* src/studio/* tools/render.cjs |
| G 外传与扩展 | src/books/tang/encounters/* docs/EXTEND.md CLAUDE.md tools/new_encounter.mjs |
| 总导演 | src/engine/game.js stage.js story.js（需要接口就小范围插入并在报告里说明） |
