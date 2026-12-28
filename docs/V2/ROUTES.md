# 藏着的路：走不走得到

自动生成：`npm run test:routes -- --write`（d49d92a）。别手改；想说的话写进 `HIDDEN.md`。

- **对账**：不开浏览器，用游戏自己的剧本执行器和条件，照一张明写的清单（`tools/test/routes/walks.json`：去哪个热点、揭到哪一年、答哪句话）从序章一步一步走过来，前一章的存档接后一章。不掷骰子。清单和剧本对不上就算没过。
- **真走**：同一张清单，在浏览器里真按键（方向键走、拖鼠标转头、E、F、Q、数字键、空格），不瞬移、不改旗标；章与章之间接的是上一段真走出来的存档。画面不渲染、诗影跳过。**没走过就写没走过**；走过以后剧本又改了，也注明。
- 条目从剧本里自动找：新写一条藏路、一处照应，没有走法能到，`npm run test:routes` 就报“没有覆盖”。

## 数

- 藏着的（隐藏路、重走才有的、四个结局）：78 条，对账过 78，真走过 0，走过一部分 0，没走过 47，没走通 31，还没有走法 0
- 前后照应：145 条，对账过 145，真走过 0，走过一部分 0，没走过 67，没走通 78，还没有走法 0
- 进诗卷的诗：39 条，对账过 39，真走过 0，走过一部分 0，没走过 9，没走通 30，还没有走法 0
- 其余写进卷末的路：95 条，对账过 95，真走过 1，走过一部分 0，没走过 35，没走通 59，还没有走法 0
- 走法 177 段，真走通 2 段

## 八条整本书

| 走法 | 章 | 意象 | 情分（李 杜 王 小满） | 对账 | 真走 | 小说与影片 |
|---|---|---|---|---|---|---|
| guren.ch8 | 11 | 68 | 98 59 45 51 | 过 → 故人 | 走了 1/11 段 | 对得上（121 段，54 句旁白） |
| liubai.ch8 | 11 | 58 | 100 48 37 28 | 过 → 留白 | 没走过 | 对得上（94 段，53 句旁白） |
| gongyue.ch8 | 11 | 72 | 97 48 48 40 | 过 → 共看明月 | 走了 1/11 段 | 对得上（103 段，55 句旁白） |
| mengxing.ch8 | 11 | 56 | 67 32 14 28 | 过 → 梦醒 | 没走过 | 对得上（84 段，53 句旁白） |
| guren2.ch8 | 22 | 62 | 85 55 20 33 | 过 → 故人 | 走了 1/22 段 | 对得上（87 段，54 句旁白） |
| liubai2.ch8 | 22 | 58 | 83 49 14 28 | 过 → 留白 | 没走过 | 对得上（89 段，51 句旁白） |
| gongyue2.ch8 | 22 | 69 | 96 42 50 39 | 过 → 共看明月 | 走了 1/22 段 | 对得上（96 段，56 句旁白） |
| mengxing2.ch8 | 22 | 56 | 68 32 14 28 | 过 → 梦醒 | 没走过 | 对得上（87 段，51 句旁白） |
| 岔2.ch8 | 11 | 66 | 93 59 45 51 | 过 → 故人 | 走了 1/11 段 | 对得上（116 段，54 句旁白） |
| 岔15.ch8 | 11 | 64 | 87 43 41 41 | 过 → 故人 | 走了 1/11 段 | 对得上（97 段，54 句旁白） |
| 岔24.ch8 | 11 | 66 | 90 59 45 51 | 过 → 故人 | 走了 1/11 段 | 对得上（115 段，54 句旁白） |

## 到不了的，和为什么

- `值:flag.c1_sc=x`：故意不成立的条件：这两个人这时候不许搭话

## 世界里有没有线索

| 条目 | 线索 | 判断 |
|---|---|---|
| c0_more | 重走才有。揭手卷时多出一问：那行字底下，还有没有 | 有 |
| c1_sit | 潭边平石能坐；他说话时瀑布停不下来，选“什么也不说”就听得见 | 有 |
| c1_deer | 樵夫开头就说：见过一回，下雪天，那天没带斧子。揭到雪天往林子看 | 有 |
| c1_paid | 年轻时墙上就贴着欠条，多年后同一面墙还在 | 有 |
| c1_door | 重走才有。上一遍替阿婆写过信，门边才有“推一下” | 有 |
| c2_qingping | 空院子里可以“坐下来等”，墙那边灯火通明 | 有 |
| c2_early | 重走才有。上一遍他说过影子那句，翻墙头的话才冒出来 | 有 |
| c2_liang | 贺知章起身以后，墙上三道杠露出来，胡姬跟前多一问 | 有 |
| c2_guinian | 重走才有。跟杜甫说完话，街上自己飘过来 | 有，不用找 |
| c2_first | 重走才有。喝酒那场多一句 | 有，不用找 |
| c3_pine | 老夫人身边能坐，坐着的时候问三回，接着坐 | 有 |
| c3_zhuli | 裴迪说他夜里弹琴；夜里竹林有声音，走近就停 | 有 |
| c3_first | 重走才有。石头上“右边还没有人坐过” | 有 |
| c3_jiu | 老夫人走时写明“蒲团忘在树根上了” | 有 |
| c4_look | 人散以后石门还能去，“两条路，一条往西，一条往东” | 有 |
| c4_day | 账上记着羊还剩一条腿，临别那句由它来 | 有 |
| c4_eight | 账本末一页没翻过，夜里菜单上一直在 | 有 |
| c4_corn | 揭到景区能买一根玉米；带回去，杜甫跟前多一句 | 有 |
| c4_again | 重走才有。临别多一句“把杜甫拉到一边” | 有 |
| tm_old | 重走才有。神仙队伍末尾多一个人 | 有，不用找 |
| tm_erzhi | 平阳请他种树，答应过才有后来的小字 | 有 |
| tm_shaqiu | 药熬好以后，竹榻还能点；他翻身，枕下露出纸角 | 有，回头看一眼才碰得到 |
| c5_yueye | 杜甫身边写着“陪他一会儿（一个时辰）” | 有 |
| c5_aijiang | 锁着的宫门外能去，墙根有炭字；得在头一个时辰过后 | 有 |
| c5_lampnight | 窖要在第二章挖深、灯要在第五章刨出来，两样都写在当场 | 有，要隔章准备 |
| c5_early | 重走才有。知道夜里会冷，白天多一句 | 有 |
| c5_liu | 花园里“折一小枝，带下去给孩子们看”，原话就说了去处 | 有 |
| c5_kou | 空信袋“底下还硬着一块” | 有 |
| c5_sq | 东鲁枕下那张纸，带走时写明是给杜二的 | 有 |
| c6_song | 茶棚坐下以后，一开口就错过；她“接着洗碗” | 有 |
| c6_third | 第二回揭到城头，就写“绢有点起毛，大概是我揭得太勤” | 有 |
| c6_early | 重走才有。上一遍知道雾里来船 | 有 |
| c6_god | 重走才有。上一遍知道船工不会水 | 有 |
| c6_shui | 上岸后水边有亮，跟火边两个方向；先去火边就没有了 | 有，只有一回机会 |
| w8_bet | 第四章他们约过两年再聚，这里多一句 | 有 |
| w8_mark | “新门框上有两道刻痕，旁边一把小刀” | 有 |
| w8_liasked | 重走才有。梦里多一句 | 有，不用找 |
| w8_di | 窗台上压着三封信，封好了没写地方 | 有 |
| r7_dapeng | 理完稿再看案头，砚台底下压着半张纸 | 有 |
| r7_sat | 床边直说“今天剩下的时候，就在这儿坐着” | 有 |
| r7_deng | 重走才有。上一遍守过夜 | 有 |
| r7_banquet | 四件事散在四章，单看都不提长桌。没走到时，卷末那句提示说了三件 | 偏难，提示够 |
| r7_lun | 门槛单独是一个能点的地方，雪地回来才有“跺两脚” | 有 |
| r7_heng | 第二章陪晁衡看过月亮；理完稿小满会提起他 | 有，要隔章准备 |
| r7_ditou | 重走才有。录音放完多一问 | 有 |
| c8_hu | 序章架子要看两回才看见碎酒壶，原来一点风声都没有 | 原来靠运气；这回在头一眼里加了一句“最里头还推着一样东西，不像书” |
| c8_rec | 第七章手机剩百分之一，可以录、可以放、可以关 | 有 |
| end_guren | 照常走完，选回去 | 有 |
| end_liubai | 末了直接问留不留 | 有 |
| end_gongyue | 同月下长桌 | 偏难，提示够 |
| end_mengxing | 哪里都不停，只赶路。结局页写“你却急着赶路” | 有。门槛改过才到得了 |

## 四个结局（4）

| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |
|---|---|---|---|---|---|---|
| `end_guren` | 故人 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `end_gongyue` | 共看明月 |  | gongyue.ch8 | 过 | 没过（走法 gongyue.ch8 没走通） | 787a67a |
| `end_mengxing` | 梦醒 |  | mengxing.ch8 | 过 | 没走过 | 787a67a |
| `end_liubai` | 留白 |  | liubai.ch8 | 过 | 没走过 | 787a67a |

## 隐藏的路（52）

| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |
|---|---|---|---|---|---|---|
| `c6_song` | 在茶棚坐了一个时辰，什么也没听见。 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_third` | 城头底下还有第三层。看了一眼，盖上了。 |  | gongyue.ch6 | 过 | 没过（走法 gongyue.ch6 没走通） | 787a67a |
| `c6_early` | 早到了几个时辰，听见他在练怎么介绍自己。 | 重走 且 上一遍知道 c6_fog 且 时辰>0 | guren2.ch6 | 过 | 没走过 | 787a67a |
| `c6_god` | 有人把你当成了河神，供了三十四年的饭。 |  | 岔13.ch6 | 过 | 没走过 | 787a67a |
| `c6_leaf` | 早上放的竹叶船，夜里在下游捡着了。它走了三十四年。 |  | 岔22.ch6 | 过 | 没走过 | 1d77658 |
| `c6_shui` | 夜里舀了一碗江水给他。他尝出来是哪儿的。 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c0_more` | 还想往下揭。有人在那一面按着。 | 重走 | guren2.ch0 | 过 | 没走过 | 787a67a |
| `c8_hu` | 一只碎酒壶，缺一片。二十个字，说的好像是我们。 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `c1_sit` | 陪他坐了一个时辰，听见瀑布的另一首。 |  | guren2.ch1 | 过 | 没走过 | 787a67a |
| `c1_deer` | 雪地里有两个黑点，眨了一下。 |  | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c1_paid` | 欠条底下多了一行字。四壶酒，还了。 | 没有 c1_paid | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c1_door` | 茶寮的门没有闩。里头的人认得你。 |  | gongyue2.ch1 | 过 | 没走过 | 787a67a |
| `c2_qingping` | 隔着宫墙，听见一首很有名的歌，头一回有人唱跑调。 |  | liubai.ch2 | 过 | 没走过 | 787a67a |
| `c2_early` | 看见他对着一口水缸，练怎么笑。 |  | guren2.ch2 | 过 | 没走过 | 787a67a |
| `c2_liang` | 听一个关外来的人说：我们那儿有春天，晚一点。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_guinian` | 街上过去半句歌。有个人后悔从前没有数过。 |  | guren2.ch2 | 过 | 没走过 | 787a67a |
| `c2_first` | 这一回，是我先说的：我是那个影子。 | 重走 且 上一遍知道 c2_shadow | guren2.ch2 | 过 | 没走过 | 787a67a |
| `c3_pine` | 松树底下，陪一位老夫人坐到底。得了三颗松子。 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_zhuli` | 半夜站在竹林外头，听见一首诗还没写出来的时候。 |  | liubai.ch3 | 过 | 没走过 | 787a67a |
| `c3_first` | 没有找人，先去石头上坐下，坐了他的位置。 |  | guren2.ch3 | 过 | 没走过 | 787a67a |
| `c3_jiu` | 四枝并排，一枝在旁边。她问我，哪个字是说她的。 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c4_look` | 人都走了，我还站着。后来有人回来，站在我旁边。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_day` | 羊还剩一条腿。多出来的一天，没有记。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_eight` | 本子最后一页，有八个还没醒的酒鬼。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_corn` | 给了杜甫一根玉米。他记在“还来”那一栏。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_again` | 告诉了杜甫。他说，我知道。 |  | guren2.ch4 | 过 | 没走过 | 787a67a |
| `tm_old` | 神仙堆里站着个白头发的，叫我别出声。 | 重走 | guren2.ch4b | 过 | 没走过 | 787a67a |
| `tm_erzhi` | 纸角上多了几行小字，是三年后从金陵寄来的。 | tm_promise=='tree' 或 tm_sew | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `tm_shaqiu` | 枕头底下有一张寄不出去的纸。 |  | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `c5_yueye` | 听他念了一首写给妻子的诗。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_aijiang` | 宫墙根底下有一行小字。他来过，没敢哭出声。 | 时辰<3 且 没有 c5_aijiang | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_lampnight` | 一盏灯，一间深三尺的屋子，熬过了一夜。 | 没有 (c5_fire=='charcoal') 且 没有 (c5_fire=='lantern') | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_early` | 这一回，天还没冷，你先把那孩子的脚搓热了。 | 重走 且 上一遍知道 c5_cold 且 没有 c5_early | guren2.ch5 | 过 | 没走过 | 787a67a |
| `c5_liu` | 带了一枝柳条下地窖。有个孩子问，叶子是谁剪的。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_kou` | 几百句口信，都是同两个字。有一条，涂掉了两个字。 |  | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 787a67a |
| `c5_sq` | 一封走了十一年的信，到了。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `w8_bet` | 二十年前赌的一顿饭，赢了。 | w8_word=='told' | guren2.ch6b | 过 | 没走过 | 787a67a |
| `w8_mark` | 门框上有你的一道。上个月，有人刚长过它。 | leave_mark | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_liasked` | 你在别人的梦里，问了李白一句话。 | 重走 | guren2.ch6b | 过 | 没走过 | 787a67a |
| `w8_di` | 三封信都封好了，没有写地方。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `c8_rec` | 最后一点电，录下四秒。没有诗。 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `r7_dapeng` | 看见了大鹏的尾巴。风还在刮。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_sat` | 三个时辰都没用，陪他坐到天黑。 |  | liubai.ch7 | 过 | 没走过 | 787a67a |
| `r7_deng` | 把灯吹了。这一回，他也看见了。 | 重走 且 上一遍知道 deng | guren2.ch7 | 过 | 没走过 | 787a67a |
| `r7_banquet` | 白纸中间有一张长桌，人都到齐了。 |  | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `r7_lun` | 在门槛上跺了两脚。他在里头喊了另一个人的名字。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_heng` | 有一首哭人的诗，哭错了。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_ditou` | 问了他一句：你为什么低头。 |  | guren2.ch7 | 过 | 没走过 | 787a67a |
| `x_baixue_stay` | 你一直站到雪上什么也没有了。 | bx_stay | 外1.x_baixue | 过 | 没走过 | 1d77658 |
| `x_fengqiao_snore` | 打鼾的那位没有睡。他打鼾，是为了让别人睡。 |  | 外1.x_fengqiao | 过 | 没走过 | d49d92a |
| `x_fengqiao_master` | 听不见的老和尚问：响么？ |  | 外1.x_fengqiao | 过 | 没走过 | d49d92a |
| `x_fengqiao_stay` | 没有过河。一河的人，一人一下，替那孩子敲满了。 |  | 外4.x_fengqiao | 过 | 没走过 | d49d92a |

## 重走才有的（22）

| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |
|---|---|---|---|---|---|---|
| `ch0/ch0_start/branch/again` | 我头一次见它。手却已经伸过去了，像回自己家开灯。 | 重走 | guren2.ch0 | 过 | 没走过 | 787a67a |
| `ch0/ch0_lift/choice/again/顺着这行字，再往下揭。` | 顺着这行字，再往下揭。 | 重走 | guren2.ch0 | 过 | 没走过 | 787a67a |
| `ch1/ch1_tea7/branch/again && flag.granny_letter` | 门锁是挂着的，没扣上。上一回来，我没伸手。 | 没有 (c1_door) 且 没有 (没有 c1_tea7)；重走 且 granny_letter | gongyue2.ch1 | 过 | 没走过 | 787a67a |
| `ch2/ch2_du_end/branch/again && !flag.c2_gui` | @call ch2_gui | 重走 且 没有 c2_gui | guren2.ch2 | 过 | 没走过 | 787a67a |
| `ch2/ch2_garden/choice/again && knows.c2_shadow && !flag.c2_early/翻墙头看看，他又该练怎么` | 翻墙头看看，他又该练怎么笑了。 | 重走 且 上一遍知道 c2_shadow 且 没有 c2_early | guren2.ch2 | 过 | 没走过 | 787a67a |
| `ch2/ch2_dance/branch/again && knows.c2_shadow` | 他指指地上。我知道他要说什么。 | 重走 且 上一遍知道 c2_shadow | guren2.ch2 | 过 | 没走过 | 787a67a |
| `ch3/ch3_moss/branch/again ｜｜ knows.c3_seat` | 石头上一层青苔。左边的印子大一点，是他的。右边还没有人坐过。 | 没有 c3_met_wang；重走 或 上一遍知道 c3_seat | guren2.ch3 | 过 | 没走过 | 787a67a |
| `ch4/ch4_shimen_first/choice/flag.c4_leg ｜｜ knows.c4_leg/“羊还剩一条腿。”` | “羊还剩一条腿。” | c4_leg 或 上一遍知道 c4_leg | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `ch4/ch4_part/choice/again ｜｜ knows.c4_last/把杜甫拉到一边，告诉他` | 把杜甫拉到一边，告诉他 | 重走 或 上一遍知道 c4_last | guren2.ch4 | 过 | 没走过 | 787a67a |
| `ch4b/tm_xian/choice/again/往人堆后头看。` | 往人堆后头看。 | 重走 | guren2.ch4b | 过 | 没走过 | 787a67a |
| `ch5/ch5_xm_day/branch/again && knows.c5_cold && !flag.c5_early` | 我：小豆抱过来，放在里头。脚先搓热。 | 重走 且 上一遍知道 c5_cold 且 没有 c5_early | guren2.ch5 | 过 | 没走过 | 787a67a |
| `ch6/ch6_pardon/choice/again/（不看纸，背给他听）` | （不看纸，背给他听） | 重走 | guren2.ch6 | 过 | 没走过 | 787a67a |
| `ch6/ch6_y_boatman/choice/again && knows.c6_swim/“你不会水。”` | “你不会水。” | 没有 (c6_y_helped) 且 没有 (c6_god)；重走 且 上一遍知道 c6_swim | 岔13.ch6 | 过 | 没走过 | 787a67a |
| `ch6/ch6_y_rock/choice/again && knows.c6_fog && hour>0/坐下来。我知道雾里会来一` | 坐下来。我知道雾里会来一条船。 | 重走 且 上一遍知道 c6_fog 且 时辰>0 | guren2.ch6 | 过 | 没走过 | 787a67a |
| `ch6/ch6_fogboat/choice/again/（这一回，说一句别的）` | （这一回，说一句别的） | 重走 | guren2.ch6 | 过 | 没走过 | 787a67a |
| `ch6b/w8_dreaming/choice/again/你说句准话。你好不好？` | 你说句准话。你好不好？ | 重走 | guren2.ch6b | 过 | 没走过 | 787a67a |
| `ch7/ch7_bed/choice/knows.peanut && flag.c7_peanut && !flag.c7_peanut_told/有人给你放了一瓶酒。` | 有人给你放了一瓶酒。 | 上一遍知道 peanut 且 c7_peanut 且 没有 c7_peanut_told | 岔18.ch7 | 过 | 没走过 | 787a67a |
| `ch7/ch7_phone_play/choice/again/底下一句是低头。你为什么` | 底下一句是低头。你为什么低头？ | 重走 | guren2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/ch7_phone_xm/choice/again/底下一句是低头。你为什么` | 底下一句是低头。你为什么低头？ | 重走 | liubai2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/ch7_askmoon/choice/again && knows.deng/你先等等。让它自己来。` | 你先等等。让它自己来。 | 重走 且 上一遍知道 deng | guren2.ch7 | 过 | 没走过 | 787a67a |
| `x_baixue/bx_night/choice/again/我叫贾淳。您叫什么？` | 我叫贾淳。您叫什么？ | 重走 | 外4.x_baixue | 过 | 没走过 | 1d77658 |
| `x_fengqiao/fq_silent/branch/again` | ？“我去看看。” | 重走 | 外4.x_fengqiao | 过 | 没走过 | d49d92a |

## 前后照应（145）

| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |
|---|---|---|---|---|---|---|
| `ch2/flag.granny_letter` | 炉子上头端端正正贴着一张发黄的包茶纸。 | granny_letter | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `ch2/flag.granny_letter=said` | 石生：我娘的信。屋顶，鸡，被子。先生念完说，就这些？ | granny_letter=='said' | gongyue2.ch2 | 过 | 没走过 | 787a67a |
| `ch2/flag.granny_letter=added` | 石生：我娘的信。末了三个字，“想你了”。她打死也不会说这种话。 | granny_letter=='added' | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `ch2/flag.told_line` | 李白：他们问我，“疑是银河落九天”怎么想的。我说一个姓贾的背给我听的 | told_line | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `ch2/flag.verse_ch1_mis` | 李白：你那首，我也还背得。“{f:verse_ch1_mis}”。 | verse_ch1_mis | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 1d77658 |
| `ch2/flag.verse_ch1_fate=borrow` | 李白：我拿它在酒楼上吹过牛。人家问谁写的，我说，一个怕出名的。 | verse_ch1_fate=='borrow' | 岔20.ch2 | 过 | 没走过 | 1d77658 |
| `ch2/flag.verse_ch1_off` | ？错了一个字。 | verse_ch1_off | 岔20.ch2 | 过 | 没走过 | 1d77658 |
| `ch3/flag.silence=mediated` | 裴迪：隔着墙叫人合曲子那个？他回来念叨了半个月！ | silence=='mediated' | gongyue.ch3 | 过 | 没过（走法 gongyue.ch3 没走通） | 787a67a |
| `ch3/flag.silence=asked` | 王维：你上回问我，我说听过这个名字。 | silence=='asked' | 岔16.ch3 | 过 | 没走过 | 787a67a |
| `ch4/flag.dufu_early` | → ch4_meet_old | dufu_early | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `ch4/flag.dufu_early=cake` | 杜甫：兄台！ | dufu_early=='cake' | guren2.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.dufu_early=poem` | 杜甫：兄台！ | dufu_early=='poem' | liubai2.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.c3_met_wang` | 去年也有人这么说我。他们俩要是坐一块儿，我就不用走路了。 | c3_met_wang | liubai.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.c1_jacket=care` | 李白：你那年说，山上冷，你拿着。 | c1_jacket=='care' | guren2.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.ww_friend=friend` | 李白：听说你去过王维的山。他跟你说什么了？ | ww_friend=='friend' | liubai.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.told_line` | 李白：庐山那句，我跟杜二说是天给的。你别拆我。 | told_line | liubai.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.told_yong=yes` | 李白：庐山那年你说，往后有人来请我，要请三回。 | told_yong=='yes' | gongyue.ch4 | 过 | 没过（走法 gongyue.ch4 没走通） | 787a67a |
| `ch4/flag.told_yong=hint` | 李白：你教过我，拿不准的时候，看看鞋朝哪边。 | told_yong=='hint' | liubai.ch4 | 过 | 没走过 | 787a67a |
| `ch4/flag.told_yong=no` | 李白：庐山那回你有句话没说。憋了二十年，还没熟？ | told_yong=='no' | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `ch4/flag.my_verse` | 李白：对了。“{verse}”，这一句是你的吧？ | my_verse | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `ch4/flag.verse_ch2_mis` | 杜甫：太白兄路上老念一句，“{f:verse_ch2_mis}”。他 | verse_ch2_mis | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 1d77658 |
| `ch4/flag.verse_ch2_off` | 杜甫：贾兄方才皱了一下眉。是哪个字？ | verse_ch2_off | 岔20.ch4 | 过 | 没走过 | 1d77658 |
| `ch4b/flag.xiaoman_word` | 还有一个小的，提着一盏灯，灯上写着“{word}”。 | xiaoman_word | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `ch5/flag.buried_lamp` | → ch5_dig | buried_lamp | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.c2_warn_xm` | 小满：你叫我走。我走了。 | c2_warn_xm | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.c2_promise=yes` | 小满：你说明年来。 | c2_promise=='yes' | liubai.ch5 | 过 | 没走过 | 787a67a |
| `ch5/flag.c2_promise=write` | 她摊开手心给我看。什么也没有。 | c2_promise=='write' | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 787a67a |
| `ch5/flag.cellar=deep` | 里头那间比我挖的又大了一圈。墙上有新铲子印，一层叠一层。 | cellar=='deep' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.my_verse` | 小满：这句也是墙上的，“{verse}”。落款就两个字，“小友”。 | my_verse | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.c2_duel` | 小满：这句也是墙上的，“{verse}”。落款就两个字，“小友”。 | c2_duel | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.dufu_early=cake` | 杜甫：你看这面墙。那年上元，你在这底下分我半张胡饼。 | dufu_early=='cake' | guren2.ch5 | 过 | 没走过 | 787a67a |
| `ch5/flag.dufu_early=poem` | 杜甫：你看这面墙。那年上元，你在这底下念我的诗。 | dufu_early=='poem' | liubai2.ch5 | 过 | 没走过 | 787a67a |
| `ch5/flag.dufu_early=shy` | 杜甫：你看这面墙。那年上元，有个人隔着灯看了我半天。 | dufu_early=='shy' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.c4_told_du` | 杜甫：石门那句话，我没有告诉他。十二年了，就咱们俩知道。 | c4_told_du | guren2.ch5 | 过 | 没走过 | 787a67a |
| `ch5/flag.parting=told` | 杜甫：石门那天，他把我的包袱重新捆了一遍。捆了那么久。 | parting=='told' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.parting=kept` | 杜甫：石门那天，你有句话没说。你脸上写着呢。 | parting=='kept' | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 787a67a |
| `ch5/flag.verse_ch4_best` | 杜甫：那本账，逃难丢了大半。夹着你那首的一页，还在。 | verse_ch4_best | liubai.ch5 | 过 | 没走过 | 1d77658 |
| `ch5/flag.verse_dui_ch4_l` | 杜甫：那本账，逃难丢了大半。剩下的里头，有你对的半副。 | verse_dui_ch4_l | 岔7.ch5 | 过 | 没走过 | 1d77658 |
| `ch5/flag.c2_warn` | 你叫我往西，我记着呢？ | c2_warn | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 787a67a |
| `ch5/flag.c2_hung` | 左边第三个，戳了洞的那盏，还亮着。 | c2_hung | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.c3_deer=kept` | 裴迪：等他出来，我要告诉他，那天真的是鹿。 | c3_deer=='kept' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.ww_friend=friend` | 裴迪：他说，贾君若在长安，会替你记。我说你怎么知道他在？ | ww_friend=='friend' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.ww_friend=guest` | 裴迪：他还说起你。说你在山里坐不住，老想帮忙。 | ww_friend=='guest' | 岔14.ch5 | 过 | 没走过 | 787a67a |
| `ch5/flag.verse_ch3_best` | 裴迪：他嗓子哑着，拿手指头在地上写过一句。“{f:verse_ch3 | verse_ch3_best | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 1d77658 |
| `ch5/flag.sq_letter=carry` | 有封信是给你的。十一年前的。 | sq_letter=='carry' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch5/flag.c4_hairpin` | 有一年他说，姑母嫌这孩子头发太多，费簪子。 | c4_hairpin | liubai.ch5 | 过 | 没走过 | 787a67a |
| `ch5/flag.c4_look` | ？他后来看了。等你走远以后。 | c4_look | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `ch6/flag.tm_done` | 乾元二年，春。离长安那个地窖，两年。离沙丘那个院子，十三年。 | tm_done | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `ch6/flag.c4_hair=pulled` | 李白：看什么？那年叫你拔了一根。它回去叫人了。 | c4_hair=='pulled' | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `ch6/flag.c4_hair=kept` | 李白：看什么？那年你说，就一根，留着吧。你看，它成家了。 | c4_hair=='kept' | gongyue.ch6 | 过 | 没过（走法 gongyue.ch6 没走通） | 787a67a |
| `ch6/flag.truth=told` | 李白：你在黄河边跟我说过，天下要大乱。 | truth=='told' | liubai.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.truth=half` | 李白：那年你说，诗都在。没说人。 | truth=='half' | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `ch6/flag.told_yong` | 又起翘了。庐山那回是石头，这回是木桩。 | told_yong | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `ch6/flag.one_more_day` | 我：多出来的那天，他听你的，没有记。所以他天天想一遍，怕忘了。 | one_more_day | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `ch6/flag.dufu_draft` | 我：还有张纸。他说，哪天你不热闹了，再给你看。 | dufu_draft | 岔7.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.burned` | 我：你有些诗，抄好了收在长安。整整一箱。 | burned | liubai.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.c5_fourteen` | 我：倒春寒。地窖里有十四个孩子，没有炭。 | c5_fourteen | 岔6.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.c5_burn_how=read` | 我：烧之前，一张一张念给他们听了。骑驴撞县官轿子那首，他们都笑了。 | c5_burn_how=='read' | liubai.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.c5_burn_how=memorize` | 我：我想背下来的。一首也没背全。 | c5_burn_how=='memorize' | 岔6.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.c5_lit_with` | 我：长安有个姑娘替你守着，跟别人的一起，六口箱子。 | c5_lit_with | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `ch6/flag.c5_lit_with=yu` | 李白：我写过一首小雨。怎么也想不起来了。在不在里头？ | c5_lit_with=='yu' | 岔3.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.c5_lit_with=lv` | 李白：骑驴撞着轿子那首，在不在里头？我就记得那头驴。 | c5_lit_with=='lv' | gongyue.ch6 | 过 | 没过（走法 gongyue.ch6 没走通） | 787a67a |
| `ch6/flag.told_yong=yes` | 李白：你二十五岁那年就告诉过我。 | told_yong=='yes' | liubai2.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.told_yong=hint` | 李白：你叫我看鞋。我看了。一只朝里，一只朝外。 | told_yong=='hint' | liubai.ch6 | 过 | 没走过 | 787a67a |
| `ch6/flag.told_yong=no` | 李白：你当年瞒了我一句话，你的手知道。 | told_yong=='no' | gongyue2.ch6 | 过 | 没走过 | 787a67a |
| `ch6b/flag.c4_told_du` | 杜甫：石门那天，你跟我说破了一句。今天我再问你一句。 | c4_told_du | guren2.ch6b | 过 | 没走过 | 787a67a |
| `ch6b/flag.parting=told` | 杜甫：石门那天，你跟他说了什么，我是自己猜着的。 | parting=='told' | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `ch6b/flag.parting=kept` | 杜甫：石门那天，你一直在看自己的手。你那时候就有话。 | parting=='kept' | gongyue.ch6b | 过 | 没过（走法 gongyue.ch6b 没走通） | 787a67a |
| `ch6b/flag.c6_t_dufu` | 我：你那句话，我也带到了。说他背挺得直，一看就是忍着。 | c6_t_dufu | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `ch7/flag.c6b_letter=carry` | 袖子里还有一封信。写信的人说，见着他，就给他。 | c6b_letter=='carry' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.leave_ch1=shoe` | 李白：草堂檐底下那只鞋，还挂着没有？ | leave_ch1=='shoe' | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_ch1=pine` | 李白：你种的那棵松，比房子高了。下雪的时候替我挡半边。 | leave_ch1=='pine' | mengxing.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_ch1=cup` | 李白：盏子带着没有？枕头底下，把我那只也拿出来。 | leave_ch1=='cup' | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.c2_moon` | → ch7_heng | c2_moon | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.verse_ch5_best` | 小满：长安那面墙要拆，我赶去抠下来一块。“{f:verse_ch5_ | verse_ch5_best | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 1d77658 |
| `ch7/flag.burned` | 小满：那年烧掉的那箱，抄过的手还记得一些，默出来三十一首。 | burned | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.c5_lit_with` | 小满：地窖里那六箱，就少一张。老鼠咬了个角，我把老鼠骂了一顿。 | c5_lit_with | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.cellar=deep` | 小满：你叫我们挖深的那三尺，多躺下一个孩子。 | cellar=='deep' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.cellar=none` | 小满：那年地窖浅，孩子们都是坐着睡。有几个到现在，躺下反而睡不着。 | cellar=='none' | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.buried_lamp` | 小满：埋下的那盏灯，我带来了。路上没舍得点。 | buried_lamp | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.xiaoman_word=人` | 小满：他们也嫌只有两笔。我说少一笔就倒，得互相撑着。 | xiaoman_word=='人' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.xiaoman_word=月` | 小满：有个孩子嫌它不像，说天上那个是圆的。我说，它有时候不圆。 | xiaoman_word=='月' | liubai2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.xiaoman_word=家` | 小满：从前我不肯教这个字。后来有个孩子说，先学着，万一呢。 | xiaoman_word=='家' | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.granny_letter` | 小满：过庐山的时候，见着石生叔了。那封信还贴在炉子上。鸡还叫芦花，第 | granny_letter | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.told_line` | 李白：贾兄。庐山那句“疑是银河落九天”，是你告诉我的。 | told_line | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.dufu_early=cake` | 李白：他那本子上还有半张饼，欠你的。你写上：饼不用还了。 | dufu_early=='cake' | 岔12.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.dufu_early=poem` | 李白：他没出名的时候，就你背得出他的诗。他跟我说了三回。 | dufu_early=='poem' | liubai2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.dufu_early=shy` | 李白：他说你在长安老远看见他就躲。你见我也躲，躲了三十七年。 | dufu_early=='shy' | 岔2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.verse_c6_mis` | 伯禽：等船的人在那儿唱，“{f:verse_c6_mis}”。唱得我 | verse_c6_mis | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 1d77658 |
| `ch7/flag.verse_c6_off` | 李白：唱错了一个字。……贾淳，是不是？ | verse_c6_off | 岔20.ch7 | 过 | 没走过 | 1d77658 |
| `ch7/flag.tm_bear` | 他把药放下，盯着我看，忽然压低了嗓子。 | tm_bear | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.tm_owe` | 他把药放下，看看我，伸出一根小指头。 | tm_owe | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.tm_done` | 伯禽：您来过我们家。那年我坐在水缸盖上，不肯起来。 | tm_done | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.leave_peach=all` | 伯禽：桃树比楼高了。四个人扶着种的，直。 | leave_peach=='all' | gongyue2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_peach=him` | 伯禽：桃树比楼高了。他一个人种的，歪的。 | leave_peach=='him' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.tm_promise=tree` | 伯禽：您叫我天天量一量。我量到够不着，才不量了。 | tm_promise=='tree' | mengxing.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.tm_promise=three` | 伯禽：您说三年。还真是三年。往后他再说日子，我就只信您的。 | tm_promise=='three' | mengxing2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.tm_ping=tell` | 伯禽：那回他走了没几天，捎回来一封信，就一句，叫姐姐别熏着眼睛。 | tm_ping=='tell' | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.told_yong=yes` | 李白：头一笔，庐山。你说往后有个[[永王｜c7_pishu]]来请， | told_yong=='yes' | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.c1_yong_w=unsure` | 李白：我问你是好事坏事，你说你不知道。我就喜欢你这一句。别人都知道。 | c1_yong_w=='unsure' | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.told_yong=hint` | 李白：头一笔，庐山。你叫我先看鞋。 | told_yong=='hint' | liubai.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.told_yong=no` | 李白：头一笔，庐山。你有件事没告诉我。 | told_yong=='no' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.told_yong` | @memo libai c7_yong | told_yong | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.ask_yao=self` | 李白：这回又有人要请我。换了新皇帝，听说很客气，[[帖子在路上｜c7 | ask_yao=='self' | 岔6.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.parting=told` | → ch7_zhang_shimen | parting=='told' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.c4_told_du` | → ch7_zhang_shimen | c4_told_du | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.ww_friend=friend` | → ch7_zhang_wang | ww_friend=='friend' | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.silence=mediated` | → ch7_zhang_wang | silence=='mediated' | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.c6_confess=no` | → ch7_zhang_baidi | c6_confess=='no' | 岔4.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.c6_confess=yes` | → ch7_zhang_baidi | c6_confess=='yes' | 岔4.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_word` | → ch7_zhang_baidi | leave_word | 岔4.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_tree=tree` | 李白：第二笔，白帝城。那棵春天落叶的树，我在底下歇过脚。你种的。 | leave_tree=='tree' | 岔8.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_tree=pier` | 李白：第二笔，白帝城。老丈那根橹，一路没吭声。那木头是你种的。 | leave_tree=='pier' | 岔9.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_wine` | 李白：第二笔，白帝城的土里那坛酒。我找了三十四年是谁埋的。 | leave_wine | 岔10.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_word=等` | 李白：你刻个“等”。你到底叫谁等谁？ | leave_word=='等' | 岔5.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_word=归` | 李白：你刻个“归”。我看见的时候，正好掉头。 | leave_word=='归' | 岔11.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_word=轻` | 李白：你刻个“轻”。我那首诗里也有一个。不知道是谁抄谁的。 | leave_word=='轻' | 岔4.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.ww_friend=guest` | 李白：你跟他熟不熟？ | ww_friend=='guest' | mengxing.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.leave_bamboo=window` | 李白：听说竹子从他佛堂地底下钻出来，他把房顶拆了个洞。……这个人，我 | leave_bamboo=='window' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.silence=asked` | 李白：那年我说跟他不熟。这话，你告诉他没有？ | silence=='asked' | 岔1.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.verse_ch1_let` | 李白：末一笔，是你庐山那首。“{f:verse_ch1_mis}”。 | verse_ch1_let | 岔20.ch7 | 过 | 没走过 | 1d77658 |
| `ch7/flag.verse_ch1_fix` | 李白：末一笔，是你庐山那首。“{f:verse_ch1_best}” | verse_ch1_fix | 岔21.ch7 | 过 | 没走过 | 1d77658 |
| `ch7/flag.c4_remember=children` | 李白：你说六七岁的小孩都会背。我当你是喝多了。 | c4_remember=='children' | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `ch7/flag.c4_remember=kings` | 李白：你说，比记得皇帝的人还多。我当你是哄我高兴。 | c4_remember=='kings' | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch7/flag.c4_remember=me` | 李白：你说就你一个。我说，够凑一桌了。 | c4_remember=='me' | guren2.ch7 | 过 | 没走过 | 787a67a |
| `ch7/flag.one_more_day` | → ch7_to_banquet | one_more_day | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `ch8/flag.final=stay` | → ch8_zhou | final=='stay' | liubai.ch8 | 过 | 没走过 | 787a67a |
| `ch8/flag.leave_cup7=take` | 怀里硌着一样东西。我掏出来，放在灯底下。 | leave_cup7=='take' | 岔2.ch8 | 过 | 没走过 | 787a67a |
| `ch8/flag.silence=mediated` | 一堵墙。这一边有人吹笛子，那一边有人弹琴。谁也没抬头。 | silence=='mediated' | gongyue.ch8 | 过 | 没过（走法 gongyue.ch8 没走通） | 787a67a |
| `ch8/flag.ww_friend=friend` | 一张石桌，两只杯子。弹琴的人往边上让了让。 | ww_friend=='friend' | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.burned` | 一间地窖。一堆火，十几个孩子围着。火画得很暖。 | burned | guren2.ch8 | 过 | 没走过 | 787a67a |
| `ch8/flag.leave_tree=tree` | 岸上一棵大树，春天落着叶子。 | leave_tree=='tree' | gongyue.ch8 | 过 | 没过（走法 gongyue.ch8 没走通） | 787a67a |
| `ch8/flag.w8_in` | 雨夜，一扇开着的门。两个白头发的人，中间一盏灯。 | w8_in | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.gongyue` | 再往左，本来该是卷尾的地方，还有一张长桌。桌上有月亮，坐满了人。 | gongyue | gongyue.ch8 | 过 | 没过（走法 gongyue.ch8 没走通） | 787a67a |
| `ch8/flag.c7_pct=keep` | 手机还亮得起来。百分之一，它自己撑了一夜。 | c7_pct=='keep' | 岔15.ch8 | 过 | 没走过 | 787a67a |
| `ch8/flag.c7_pct=rec` | → ch8_phone_rec | c7_pct=='rec' | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch1` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_ch1 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch2` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_ch2 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch3` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_ch3 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch4` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_ch4 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch5` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_ch5 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_c6` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_c6 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch7` | 是我的诗。一句一句，都还记得是在哪儿接上的。 | verse_ch7 | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `ch8/flag.verse_ch7_off` | 末一首旁边，有一行小字。 | verse_ch7_off | 岔24.ch8 | 过 | 没走过 | 1d77658 |
| `ch8/flag.c0_hu` | 碎酒壶 | c0_hu | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |

## 进诗卷的诗（39）

| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |
|---|---|---|---|---|---|---|
| `c1_lushan` | 望庐山瀑布 |  | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c2_liangzhou` | 凉州词二首 · 其一 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `huixiang` | 回乡偶书 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_guinian` | 江南逢李龟年 |  | guren2.ch2 | 过 | 没走过 | 787a67a |
| `c2_qingping` | 清平调词三首 · 其一 |  | liubai.ch2 | 过 | 没走过 | 787a67a |
| `c2_yuexia` | 月下独酌 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c3_jiuri` | 九月九日忆山东兄弟 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_luzhai` | 鹿柴 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_zhuliguan` | 竹里馆 |  | liubai.ch3 | 过 | 没走过 | 787a67a |
| `weicheng` | 送元二使安西 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c4_jiangjinjiu` | 将进酒 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_huanghelou` | 黄鹤楼送孟浩然之广陵 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `tm_shaqiu` | 沙丘城下寄杜甫 |  | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `tm_tianmu` | 梦游天姥吟留别 |  | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `tm_erzhi` | 寄东鲁二稚子（节） | tm_promise=='tree' 或 tm_sew | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `c5_yongliu` | 咏柳 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_ningbi` | 凝碧池 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_yueye` | 月夜 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_censhen` | 逢入京使 |  | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 787a67a |
| `c5_chunwang` | 春望 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c6_banu` | 巴女词 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_jingmen` | 渡荆门送别 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_baidi` | 早发白帝城 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `w8_shihao` | 石壕吏 |  | liubai.ch6b | 过 | 没走过 | 787a67a |
| `w8_weiba` | 赠卫八处士 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_shedi` | 月夜忆舍弟 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_meng1` | 梦李白二首 · 其一 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_meng2` | 梦李白二首 · 其二 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `c7_chaoheng` | 哭晁卿衡 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `c7_wanglun` | 赠汪伦 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `c7_xun` | 宿五松山下荀媪家 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `c8_hu` | 君生我未生 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `c8_jingye` | 静夜思 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `c7_wenyue` | 把酒问月 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `x_baixue` | 白雪歌送武判官归京 |  | 外1.x_baixue | 过 | 没走过 | 1d77658 |
| `x_fengqiao` | 枫桥夜泊 |  | 外1.x_fengqiao | 过 | 没走过 | d49d92a |
| `x_jiangxue` | 江雪 |  | 外1.x_jiangxue | 过 | 没走过 | 1d77658 |
| `x_tijubian` | 题李凝幽居 |  | 外1.x_tuiqiao | 过 | 没走过 | 1d77658 |
| `x_yeyu` | 夜雨寄北 |  | 外1.x_yeyu | 过 | 没走过 | 1d77658 |

## 写进卷末的路（95）

| 条目 | 是什么 | 要什么 | 走法 | 对账 | 真走 | 头一回走通 |
|---|---|---|---|---|---|---|
| `c6_tree_hill` | 半坡上种了一棵黄葛。他在底下歇过脸。 | (c6_has_tree 或 c6_has_wine) 且 没有 c6_two 且 时辰>0；c6_has_tree | gongyue.ch6 | 过 | 没过（走法 gongyue.ch6 没走通） | 787a67a |
| `c6_tree_pier` | 码头边种了一棵黄葛。它后来做了橹，没有断过。 | c6_has_tree 且 没有 c6_two 且 时辰>0 | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_wine_tea` | 酒埋在茶棚后头，当天就叫人刨走了，留了张条子。 |  | 岔19.ch6 | 过 | 没走过 | 787a67a |
| `c6_wine_tree` | 酒埋在半坡上，等了三十四年。 | (c6_has_tree 或 c6_has_wine) 且 没有 c6_two 且 时辰>0；c6_has_wine | 岔13.ch6 | 过 | 没走过 | 787a67a |
| `c6_wine_beach` | 酒埋在江滩上。江把它领走了，走得很慢。 | c6_has_wine 且 没有 c6_two 且 时辰>0 | gongyue.ch6 | 过 | 没过（走法 gongyue.ch6 没走通） | 787a67a |
| `c6_word` | 在水边的石头上刻了一个字。 |  | 岔4.ch6 | 过 | 没走过 | 787a67a |
| `c6_match` | 冲一个撑船的喊了一嗓子：柱子要倒了。 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_swim` | 老艄公说了为什么要坐中间。 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_dufu` | 子美的话，带到了。 |  | guren.ch6 | 过 | 没过（走法 guren.ch6 没走通） | 787a67a |
| `c6_empty` | 两只手来，两只手走，什么也没留。 | 没有 leave_tree 且 没有 leave_wine 且 没有 leave_word 且 没有 c6_empty | liubai.ch6 | 过 | 没走过 | 787a67a |
| `c0_sign` | 在日志上签了名，跟着一只猫走了。 |  | guren.ch0 | 过 | 过（1d77658） | 787a67a |
| `c8_guren` | 回来了。在一行小字里，看见了自己。 |  | guren.ch8 | 过 | 没过（走法 guren.ch8 没走通） | 787a67a |
| `c8_gongyue` | 回来了。桌上多摆了几只杯子。 |  | gongyue.ch8 | 过 | 没过（走法 gongyue.ch8 没走通） | 787a67a |
| `c8_liubai` | 没有回来。椅背上贴着：加班去了。 |  | liubai.ch8 | 过 | 没走过 | 787a67a |
| `c8_mengxing` | 回来了，忘了是谁在招手。 |  | mengxing.ch8 | 过 | 没走过 | 787a67a |
| `c8_rest` | 把录音听完了。一分零七秒。 |  | guren2.ch8 | 过 | 没走过 | 787a67a |
| `c1_letter` | 替阿婆写了一封信。屋顶，鸡，被子。 |  | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c1_pine` | 瀑布边种了一棵松。一掌高。 |  | mengxing.ch1 | 过 | 没走过 | 787a67a |
| `c1_shoe` | 一只漏底的鞋，替他在山里占了个座。 |  | liubai.ch1 | 过 | 没走过 | 787a67a |
| `c1_cup` | 一对酒盏，山留一只。 |  | gongyue.ch1 | 过 | 没过（走法 gongyue.ch1 没走通） | 787a67a |
| `c1_empty` | 那块空地，空着就空着了。 | 没有 leave_ch1 | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c1_second` | 第二回有人来请，背不出诗，叫喂马的孩子接上了。 |  | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c1_sweep` | 替白头发的他扫了一条路，倒着走的。 |  | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c1_yong_yes` | 告诉了他：会来三回。他听见的是，有人请。 |  | gongyue.ch1 | 过 | 没过（走法 gongyue.ch1 没走通） | 787a67a |
| `c1_yong_hint` | 只叫他看看鞋。 |  | liubai.ch1 | 过 | 没走过 | 787a67a |
| `c1_yong_no` | 说是山上风大。他没有信。 |  | guren.ch1 | 过 | 没过（走法 guren.ch1 没走通） | 787a67a |
| `c2_buried` | 在竹竿底下埋了一盏灯，上头三颗石子。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_deep` | 把一间地窖挖深了三尺，存了八袋陈米。 | 没有 (cellar=='deep') 且 没有 (没有 c2_permit) 且 没有 (时辰<1) | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_hung` | 灯楼最底下，左边第三个钩子，是她的。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_warn` | 劝一个人在十二年以后离开长安。她记着了。 | c2_seen 且 没有 c2_warn | gongyue.ch2 | 过 | 没过（走法 gongyue.ch2 没走通） | 787a67a |
| `c2_he` | 陪一个八十五岁的人喝了一只金龟。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_huixiang` | 他说，不认得才好，能从头再讲一遍。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_du` | 在一堵榜墙底下，提前遇见了一个人。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_moon` | 有个人在满街的灯里看月亮。陪他看了一会儿。 |  | guren.ch2 | 过 | 没过（走法 guren.ch2 没走通） | 787a67a |
| `c2_wall` | 一支曲子，墙两边各半。谁也没有问是谁。 | c2_half | gongyue.ch2 | 过 | 没过（走法 gongyue.ch2 没走通） | 787a67a |
| `c2_empty` | 逛了一夜灯，两只手空着走的。 | 没有 (buried_lamp 或 cellar=='deep' 或 c2_warn 或 c2_warn_xm 或 c2_hung) | liubai.ch2 | 过 | 没走过 | 787a67a |
| `c3_friend` | 他没有招呼你，也没有送你。水倒好了。 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_guest` | 他点了两支蜡烛，菜一样一样往你这边推。 |  | mengxing.ch3 | 过 | 没走过 | 787a67a |
| `c3_confide` | 他膝上横着琴，说了一段从前的事。 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_tracks` | 裴迪没找着鹿，找着了两句诗。 |  | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_window` | 竹子种在窗下。十四年后，它住进了屋里。 | 没有 (leave_bamboo=='window') 且 没有 (leave_bamboo=='path') 且 没有 (时辰<=0) | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_path` | 竹子种在路边。十四年后，没有路了。 | 没有 (leave_bamboo=='window') 且 没有 (leave_bamboo=='path') 且 没有 (时辰<=0) | liubai.ch3 | 过 | 没走过 | 787a67a |
| `c3_gate_open` | 卸了鹿柴的门。后来它们走得很熟。 | 没有 (leave_gap=='open') 且 没有 (leave_gap=='shut') 且 没有 (没有 c3_peidi 或 时辰<=0) | guren.ch3 | 过 | 没过（走法 guren.ch3 没走通） | 787a67a |
| `c3_gate_shut` | 修好了鹿柴的门。后来它们一直在外头转。 | 没有 (leave_gap=='open') 且 没有 (leave_gap=='shut') 且 没有 (没有 c3_peidi 或 时辰<=0) | liubai.ch3 | 过 | 没走过 | 787a67a |
| `c3_nothing` | 什么也没动。只在石头上坐了坐。 | 没有 leave_bamboo 且 没有 leave_gap | gongyue.ch3 | 过 | 没过（走法 gongyue.ch3 没走通） | 787a67a |
| `c4_told` | 告诉了李白，这是最后一回。他过去把杜甫的包袱重新捆了一遍。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_kept` | 什么也没说。眼睛里进了沙子。 |  | gongyue.ch4 | 过 | 没过（走法 gongyue.ch4 没走通） | 787a67a |
| `c4_truth` | 露台上，把十年后的事全告诉了他。 |  | liubai.ch4 | 过 | 没走过 | 787a67a |
| `c4_draft` | 替杜甫找回三张纸。第三张写的是李白。 |  | 岔7.ch4 | 过 | 没走过 | 787a67a |
| `c4_cen` | 听岑勋把话说完了。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_sword` | 陪李白去拔剑。没有拔出来。 |  | liubai.ch4 | 过 | 没走过 | 787a67a |
| `c4_fix` | 搬了七块石头，把露台垫平了。 |  | guren.ch4 | 过 | 没过（走法 guren.ch4 没走通） | 787a67a |
| `c4_board` | 挂了一块牌子。有人改了一个字。 |  | liubai.ch4 | 过 | 没走过 | 787a67a |
| `tm_he` | 在镜湖上陪一个老头钓过月亮。 |  | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `tm_bear` | 跟伯禽一起，做了两头熊。 | 时辰>0 | liubai.ch4b | 过 | 没走过 | 787a67a |
| `tm_sew` | 陪平阳给六只袜子配了对。 | 时辰>0 | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `tm_peach` | 看着他把桃树种在楼东头。 |  | guren.ch4b | 过 | 没过（走法 guren.ch4b 没走通） | 787a67a |
| `c5_fourteen` | 地窖深了三尺，多躺下一个孩子。 | cellar=='deep' | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_wait` | 回到你走后的那一夜，看见她等你。 | 没有 (c5_wait) | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_wood` | 拆了灯楼。它本来就是拿来亮的。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_coal` | 一篓炭，在灶台后头等了十四年。 | 时辰>0 | gongyue.ch5 | 过 | 没过（走法 gongyue.ch5 没走通） | 787a67a |
| `c5_dug` | 把埋了十四年的灯挖了出来。油没有走。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_ningbi` | 替一个憋了十一天的人，写下二十八个字。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_tian` | 替一个打猎去的人，写了封信回家。 |  | guren.ch5 | 过 | 没过（走法 guren.ch5 没走通） | 787a67a |
| `c5_whistle` | 一只泥鸟。他含着它，没有吹。 | item.whistle | 岔14.ch5 | 过 | 没走过 | 787a67a |
| `c5_empty` | 什么也没找着，两只手下去，陪了他们一夜。 | 没有 lantern_wood 且 没有 item.charcoal 且 没有 c5_dug 且 没有 ningbi 且 没有 c5_soldier 且 没有 c5_wait | liubai.ch5 | 过 | 没走过 | 787a67a |
| `w8_door` | 敲开了第七扇门。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_plant` | 替一个脸红的人，拿了一回主意。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_jiu` | 冒着雨剪了七把韭菜，听完了一份名单。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_sit` | 哪儿也没去，听了一夜的雨。 | w8_drink | liubai.ch6b | 过 | 没走过 | 787a67a |
| `w8_bye` | 他回了三次头。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_told` | 你告诉他，李白在船上，一路在吐。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `w8_letter` | 袖子里多了一封信，封口抹了三遍。 |  | guren.ch6b | 过 | 没过（走法 guren.ch6b 没走通） | 787a67a |
| `r7_wine` | 喝了一壶兑过三回水的酒，都说是好酒。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_rice` | 给他煮了半碗黑米饭，锅底糊了。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_copy` | 理了一下午诗稿。有一首他不认，又认了。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_reply` | 给子美回了一封信，叫他慢慢来。 |  | liubai.ch7 | 过 | 没走过 | 787a67a |
| `r7_pine` | 拿县令的扫帚，扶住了一棵树。 |  | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `r7_peanut` | 墓前有人放了一瓶酒，半包花生。 |  | gongyue.ch7 | 过 | 没过（走法 gongyue.ch7 没走通） | 787a67a |
| `r7_moon` | 舀了一盏月亮端回去。进门就没了。 | c7_cupmoon | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_river` | 扶他去江边。他跟月亮说了会儿话。 |  | liubai.ch7 | 过 | 没走过 | 787a67a |
| `r7_bed` | 守了他一夜，睡着了。床前白了一片。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_cup` | 那只盏，有了去处。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `r7_stay` | 接过砚台，留了下来。 |  | liubai.ch7 | 过 | 没走过 | 787a67a |
| `r7_return` | 跟着墨团，回去修完那卷画。 |  | guren.ch7 | 过 | 没过（走法 guren.ch7 没走通） | 787a67a |
| `x_baixue_wu` | 八月的早上，你把武判官叫起来看梨花。 |  | 外1.x_baixue | 过 | 没走过 | 1d77658 |
| `x_baixue_cen` | 你把岑参叫起来看梨花。他改了一个字。 |  | 外3.x_baixue | 过 | 没走过 | 1d77658 |
| `x_baixue_alone` | 你谁也没叫。有人比你早。 |  | 外2.x_baixue | 过 | 没走过 | 1d77658 |
| `x_baixue_xin` | 你看了案上那封旧信。 |  | 外1.x_baixue | 过 | 没走过 | 1d77658 |
| `x_baixue_self` | 你叫他自己说。雪里多了一根榆树枝。 | bx_say=='self' | 外3.x_baixue | 过 | 没走过 | 1d77658 |
| `x_baixue_me` | 你答应替他说。他在拐角后头跪下了。 | bx_say=='me' | 外1.x_baixue | 过 | 没走过 | 1d77658 |
| `x_baixue_none` | 你说不用说。他在雪上写了两个字。 | 没有 (bx_say=='self') 且 没有 (bx_say=='me') | 外2.x_baixue | 过 | 没走过 | 1d77658 |
| `x_fengqiao_107` | 少敲了一下。有人等那一下，等到天亮。 |  | 外3.x_fengqiao | 过 | 没走过 | d49d92a |
| `x_fengqiao_108` | 一百零八下，敲满了。他睡着了。 |  | 外2.x_fengqiao | 过 | 没走过 | d49d92a |
| `x_fengqiao_109` | 多敲了一下。不是给庙里的。 |  | 外1.x_fengqiao | 过 | 没走过 | d49d92a |
