# 宣传文字

数字的来历见 README「怎么做出来的」，改数字时两边一起改。链接统一用游戏主页：https://play.pango.page/zh/games/echoes-of-tang/

## 一句话
掉进一卷空白的唐画，在诗还没写出来之前，先认识写诗的人。

## 短版（朋友圈、微博）
如果能穿越回大唐，跟李白做几天朋友呢？

《梦回大唐》：在浏览器里打开就能玩。去庐山看瀑布，去长安看灯，跟李白斗诗，陪杜甫走过空了的长安。一路能遇见十九位诗人，有四个结局。走完以后，你的选择和你写的诗会编成一本只属于你的穿越书。

整个游戏用 Claude Code 做的。第一版只用了一条需求、两个半小时。

## 长版（小红书、公众号开头）
小时候背过的诗，写诗的人是什么样的？

李白二十五岁的时候还没有名气。杜甫写“国破山河在”的那个春天，长安城里长满了草。我们背得出句子，却没见过人。

所以我做了一个游戏，让你去见他们。

你是西安的一个古籍修复师，掉进一卷空白的唐画。你会和李白斗诗，和贺知章换酒，在辋川陪王维坐着，在三峡跟船工一起拉纤。主线之外还有白居易、李商隐、李贺、薛涛……一共十九位诗人。你说过的话会有人记得，最后走向四个结局里的一个。

通关以后，这一趟会编成一本插图小说，主角是你，可以存成 PDF。换一种走法，就是另一本书。

## 制作过程（给技术读者）
《梦回大唐》是用 Claude Code 写的：引擎、剧本、场景、玩法、界面、配乐、短片和测试。

- 第一版：一条需求，约两个半小时，序章到四个结局能玩通。
- 现在这一版：约 40 条消息，五天半，AI 实际工作约 79 小时。
- 1 个主代理加 59 个子代理，写出约 1,960 万 token，连缓存共处理约 36 亿。
- 109 个三维人物由 Claude Code 照立绘改造，再由 Codex Astra 6.3 逐一精修；动物、道具、场景是 Claude Code 写代码做的。插画用 FLUX.2 klein 4B，朗诵用 VoxCPM2，都在本机跑。

代码公开：https://github.com/gozhiyuan/playful-echoes-of-tang

整套做法也写成了给 Claude 用的 skill，中英文各一份，就在仓库里。年代、主角、去见谁都由你定，引擎和画风由 agent 按题材自己定。

## English, short
What if you could go back to the Tang dynasty and be friends with Li Bai for a few days?

Echoes of Tang runs in your browser. Watch a waterfall with Li Bai at twenty-five, duel him in verse, and walk through an emptied Chang'an with Du Fu. Meet nineteen poets, reach one of four endings, and leave with an illustrated book of your own journey. In Chinese.

Built with Claude Code. The first playable version took one prompt and about two and a half hours.

Code: https://github.com/gozhiyuan/playful-echoes-of-tang . The way it was made is packaged there as a Claude skill, in English and Chinese, so you can make a time-travel game about any era and anyone.
