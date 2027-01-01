# 推广手册：把一章搬上长卷（给改编者）

> 制作记录，写的是当时的安排，不再更新。现在的样子以剧本和代码为准；文档目录见 [docs/README.md](../README.md)。

样板是白帝城：`chapters/ch6.js` `ch6.story` `scrolls/baidi.js` `modes/haul_s.js` `memos.js` `roads.js` `askpoem.js` `tools/art/ch6.py`。先把这几份和 DESIGN.md、ENGINE.md、SLICE.md、docs/BIBLE.md（真相，别提前说破）、docs/CONTRACT.md（剧情语言）、CLAUDE.md（文风）读完再动手。

## 目标（用户原话，每写一段都问自己）
玩家应该会想：“我还想去长安另外一条街看看”“能不能提前认识杜甫”“如果我没告诉李白那个秘密会怎样”“能不能和王维成为朋友”“这里是不是还有隐藏的诗”“重玩能不能经历完全不同的故事”。成年人在这里重新读懂小时候背的诗，自己真的写过，走的时候有东西带走。

## 每章都要有
1. **两层年代**（`eras`，第一个是默认层）和“揭”。揭不是换装，是**看见后果**。
2. **时辰**：3–5 个，想做的事比时辰多，每样都舍不得。花不花都不提示失败。
3. **留**：2–4 样可以留下的东西或说破的事；同章揭开能看见它变老，后面的章有人提起。
4. **他记得**：5–10 条具体的事（memo），会进他的信和后章的对白。没有好感度条。
5. **路**：8–14 条（road），其中 2–4 条隐藏，至少一条 `again`（知道后事才走得通）。
6. **一个玩法**：手感就是这首诗的诗眼，不是小游戏拼盘。30–90 秒，不会卡关。
7. **作诗**一次（`@compose <chN>`，数据写 `src/compose/<chN>/`，照 `src/compose/c6/` 的结构）与**问诗**（askpoem）。
8. **特写 5–8 张**、**卷末手卷**（自动）、`letters`（谁给玩家写信）。
9. 长度：一条普通路线 4500–6500 字，10–15 分钟。V1 的好台词尽量留，啰嗦的删。每句 ≤45 字。不要旁白替玩家感动。

## 文件（一人一套，互不碰）
- `chapters/chN_v2.js` / `chN_v2.story`：`id` 仍写 `chN`。写了 `ready:true` 才顶替 V1；没有正式美术前不要写。开发时地址加 `?v2=chN` 强开。
- `scrolls/<场景>.js`；`memos_chN.js`（默认导出 memo 表，另可导出 `letter(who,state,ch)`，不是自己这章返回 ''）；`roads_chN.js`；`askpoem_chN.js`；`modes/<名>_s.js`；`docs/V2/chN.md`（一页：结构、分支、史实依据、给别章的 flag、没做完的）。
- 新人物、意象卡、史料写在章定义的 `add:{cards,cast,codex,items}`。
- 出图清单 `tools/art/chN.py`：`from sheets import *`，用 sheet/faces/things/scene/cg，最后 `dump()`。**不要自己运行出图**，由导演排队。写完 `python3 tools/art/chN.py | python3 -c "import json,sys;print(len(json.load(sys.stdin)))"` 数一下。
- 不动别人的文件、不动 `src/engine/`、`src/ui/`、`main` 分支。引擎缺什么，写进报告交给导演。

## 出图规矩
- 一张图约 2–3 分钟，配额见派工单，超了就砍。优先级：景（两层）> 人物定妆表 > 表情 > 特写 > 物件。
- 每幅景是一座**能走人的舞台**：下方一条平路横贯左右，活动物件（船、树苗、灯、桌上的东西）不要画进景里，另出物件。两层年代同构图（scene 的 other 参数）。
- 人物一律朝左画，一张四姿势；人物固定特征写成一个字符串反复用；同一个人的不同年龄用 `ref` 指向母本：李白 25 岁 `m/libai_young.png`、55 岁 `m/libai_old.png`；四十出头的他：`m/libai_mid.png`（导演会出）。别的人物先出定妆表，再用它当脸的参照。
- 每张图去哪儿写在 `tools/art/map/chN.txt`（照 map/ch6.txt：源图 方式 去处 名字 选项；--m 是那张里最高的人有几米），`tools/art/install.py` 照它自动切、抠、压缩装进游戏。清单里的每个 id 都要在 map 里有一行。
- 提示词写英文，写具体的东西：衣服形制（唐：圆领袍、幞头、襦裙、半臂）、手在干什么、光从哪来。不写画风（STYLE/LAND 会自动加）。不要出现文字、印章。
- 表情差分名：normal smile laugh sad surprise serious drunk。姿势名：idle talk laugh point sit sit_talk drink back walk1 walk2 read sad bow hold crouch sleep。

## 全书的暗线（谁写谁读，flag 名就用这些）
| flag | 在哪定 | 取值 | 后来 |
|---|---|---|---|
| `told_yong` | ch1：揭到 756 的庐山，看见永王三次来请他下山，回来要不要告诉二十五岁的他 | yes / hint / no | ch4 酒后提一句；ch6 火边“你早就晓得”；ch7 他说为什么还是去了。史书不变，他和你变 |
| `leave_ch1` | ch1 在山里留的东西 | pine / shoe / cup（三选一） | 756 层看得见；ch7 他带在身边或说起 |
| `dufu_early` | ch2 榜墙或旅店，遇见一个落第的、瘦的、还不出名的杜甫 | cake / poem / shy | ch4 他第一眼认出你；ch5；赠卫八 |
| `xiaoman_word` | ch2 教她第一个字（沿用 V1 的取值与用法） | 字 | ch5、ch7、ch8 |
| `cellar` | ch2 帮纸灯铺把地窖挖深、存粮 | deep / none | ch5 地窖里能多暖和一夜，多一个孩子 |
| `buried_lamp` | ch2 埋下一盏灯 | true | ch5 挖出来，点得着 |
| `ww_friend` | ch3 和王维能不能坐得住 | friend / guest | ch5 菩提寺里他被关着（凝碧池），愿不愿意见你；ch7 梦宴 |
| `parting` | ch4 李杜最后一别，你有没有提醒他们这是最后一次 | told / kept | ch5 杜甫问起；梦李白；ch7 |
| `leave_tree` `leave_wine` `leave_word` `c6_confess` `c6_t_dufu` | ch6 | 见 ch6.story | ch7 |

读别章的 flag 一律当它可能不存在（老存档、跳章）：没有就走中性的说法。

## 各章的两层年代
- ch1 庐山：725 秋 ｜ 756 冬（他避乱隐居屏风叠，永王的使者在山门外等）。
- ch2/ch5 长安：同一卷 `changan`，743 上元夜 ｜ 757 春。ch2 默认 743，揭开是废墟；ch5 默认 757，揭开是当年的灯。
- ch3 辋川：744 秋 ｜ 758（王维晚年，庄子已施为寺，人不在，青苔还在）。
- ch4 嵩山：745 秋 ｜ 2026 秋（景区：石阶修好了，立着诗碑和一个卖玉米的）。
- ch7 当涂采石：762 冬 ｜ 2026（墓园，有人放了一瓶白酒和半包花生）。
- ch0/ch8 修复室：沿用，换画。

## 检查
`node tools/v2_story_check.mjs chN_v2` 过；`BASE='http://localhost:5180/?v2=chN#dbg' timeout 58 node tools/bot.cjs <seed> chN <下一章> random 50` 三个种子能走到下一章（美术缺图不算错）。浏览器测试请用 `flock <scratch>/v2/browser.lock` 排队，一次一个，机器还要出图。
