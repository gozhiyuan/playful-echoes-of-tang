# 剧情覆盖（随机走 3000 遍整本书）

“从没碰到”= 这么多遍里一次也没有。多半是条件互相矛盾、被前面的支路挡住，或者只有特别的走法才有；请写剧本的人逐条看：想让人看到的就松一松条件，防万一写的就不用管。
“很少”= 不到 2% 的人会看到。隐藏内容本来就该少，别的不该。
算法见 `tools/test/lib/sim.mjs`：条件和状态用的是游戏本身的代码，走路、小玩法的输赢是随机的，不含“走不走得过去”。

| 章 | 节点 | 选项 | 支路 | 从没碰到 | 很少 |
|---|---|---|---|---|---|
| ch0 留白 | 11/11 | 13/13 | 25/26 | 1 | 0 |
| ch1 银河 | 81/82 | 99/103 | 165/176 | 16 | 8 |
| ch2 长安 | 52/52 | 97/99 | 98/109 | 13 | 1 |
| ch3 空山 | 55/55 | 85/85 | 106/110 | 4 | 13 |
| ch4 将进酒 | 75/75 | 107/107 | 147/166 | 19 | 6 |
| ch4b 天姥 | 23/23 | 56/56 | 55/58 | 3 | 1 |
| ch5 春望 | 58/58 | 108/108 | 118/133 | 15 | 3 |
| ch6 轻舟 | 77/78 | 123/125 | 203/214 | 14 | 41 |
| ch6b 客秦州 | 31/31 | 82/84 | 42/50 | 10 | 0 |
| ch7 问月 | 81/82 | 134/136 | 159/181 | 25 | 15 |
| ch8 晨光 | 21/22 | 31/31 | 70/78 | 9 | 23 |

## ch0 留白（ch0_v2.story）

**从没碰到**

- 支路 `ch0_desk` 条件 `flag.c0_signed`：纸上那行字还在。

## ch1 银河（ch1_v2.story）

**从没碰到**

- 支路 `ch1_granny` 条件 `flag.c1_dawn`：走吧走吧。壶里还有，我不留你。
- 支路 `ch1_wood` 第 202 行 条件 `!flag.c1_bridge && image.gusong`：你看过它了？再看一眼。它认得你。
- 支路 `ch1_pine` 条件 `image.gusong && !flag.c1_bridge`：-> ch1_got_gusong
- 支路 `ch1_libai` 条件 `!flag.c1_night`：-> ch1_ledge
- 支路 `ch1_lines_go` 条件 `!memo.c1_snowhair`：-> ch1_xie
- 支路 `ch1_v1` 条件 `flag.c1_stuck`：-> ch1_free
- 支路 `ch1_roam` 条件 `flag.t_c1_shi && !flag.c1_shi_give`：-> ch1_shi
- 节点 `ch1_shi` 第 939 行
- 选项 `ch1_shi` 第 942 行：柿子。给你。
- 选项 `ch1_shi` 第 954 行：你没问。
- 选项 `ch1_shi` 第 957 行：你咬得太快。
- 选项 `ch1_shi` 第 960 行：没什么。
- 支路 `ch1_porch7` 条件 `flag.c1_dusk`：门关着。灯亮着。
- 支路 `ch1_ledge` 条件 `flag.c1_ledge`：-> ch1_verse
- 支路 `ch1_verse` 第 1700 行 条件 `else`：你先来一首。
- 支路 `ch1_v3` 条件 `else`：找个会写字的。

**很少**

- 选项 `ch1_door` 第 1539 行：信还在吗？（0.5%）
- 选项 `ch1_door` 第 1534 行：灯铺那个丫头呢？（0.7%）
- 支路 `ch1_tea7` 条件 `flag.c1_door`：门虚掩着，里头在和面。（1.0%）
- 选项 `ch1_tea7` 第 1505 行：不推（1.0%）
- 选项 `ch1_tea7` 第 1503 行：推一下（1.2%）
- 节点 `ch1_door` 第 1517 行（1.2%）
- 支路 `ch1_spot` 条件 `hour<1`：天黑了。空着就空着吧。（1.3%）
- 支路 `ch1_tea7` 第 1503 行 条件 `again && flag.granny_letter`：门锁是挂着的，没扣上。上一回来，我没伸手。（1.8%）

## ch2 长安（ch2_v2.story）

**从没碰到**

- 支路 `ch2_xiaoman` 条件 `flag.c2_leaving`：-> ch2_bye
- 支路 `ch2_dufu` 条件 `flag.dufu_early=='cake'`：芝麻我也吃了。不敢瞒兄台。
- 支路 `ch2_dufu` 条件 `flag.dufu_early=='poem'`：我又想了想，那句“凌绝顶”，兄台真听小孩背过？
- 支路 `ch2_peony` 条件 `flag.c2_drank`：有人夸过它了。它好像站直了一点。
- 支路 `ch2_libai` 条件 `flag.c2_leaving`：他枕着诗睡着了。墨印在脸上，是反的。
- 支路 `ch2_libai` 条件 `flag.c2_drank`：坐下！月亮都比你坐得住。
- 支路 `ch2_meet` 条件 `flag.c2_leaving`
- 支路 `ch2_meet` 第 1294 行 条件 `flag.verse_ch1_mis`：你那首，我也还背得。“{f:verse_ch1_mis}”。
- 支路 `ch2_meet` 条件 `flag.verse_ch1_fate=='borrow'`：我拿它在酒楼上吹过牛。人家问谁写的，我说，一个怕出名的。
- 支路 `ch2_meet` 第 1300 行 条件 `flag.verse_ch1_off`
- 选项 `ch2_meet` 第 1300 行：错了一个字。
- 选项 `ch2_meet` 第 1304 行：一个字没错。
- 支路 `ch2_meet` 条件 `else`：一个字没掉吧？纸我也收着呢。收在哪儿，我忘了。

**很少**

- 支路 `ch2_cell_dig` 条件 `hour<1`：挖不动了。天快亮了。（0.6%）

## ch3 空山（ch3_v2.story）

**从没碰到**

- 支路 `ch3_wangwei` 条件 `flag.c3_poem`：-> ch3_farewell
- 支路 `ch3_woodcutter` 条件 `flag.c3_poem`：诗写完了？写我没有？
- 支路 `ch3_o_stone` 条件 `flag.c3_poem`：-> ch3_last
- 支路 `ch3_moss` 条件 `flag.c3_poem`：光已经走了。苔还是绿的，摸上去有一点点暖。

**很少**

- 支路 `ch3_bamboo` 条件 `hour<=0`：墙角靠着一根竹鞭，带着泥。今天来不及了。（0.1%）
- 支路 `ch3_pine` 条件 `hour<=0`：松树底下空着。日头已经从树根上挪开了。（0.2%）
- 支路 `ch3_qin` 第 1616 行 条件 `else`：他正折一枝柳，折到一半，手停了。柳枝弹了回去。（0.2%）
- 支路 `ch3_stream` 条件 `hour<=0`：溪水暗下来了，只剩声音。（0.5%）
- 支路 `ch3_farewell` 第 1479 行 条件 `memo.c3_jiu`：@call ch3_qin（0.6%）
- 支路 `ch3_qin` 第 1607 行 条件 `flag.ww_friend=='friend'`：壶嘴没有停。水满了，溢出来一点。他没有去擦。（0.9%）
- 支路 `ch3_to_last` 条件 `flag.c3_qin=='told'`：老松底下那座小坟前，插着一枝新茱萸。（1.1%）
- 选项 `ch3_qin` 第 1602 行：告诉他，令堂找到了哪个字。（1.1%）
- 支路 `ch3_to_last` 条件 `else`：老松底下那座小坟前，摆着五枝茱萸。四枝并排。（1.5%）
- 选项 `ch3_qin` 第 1625 行：不说。她说过，问了，他要脸红的。（1.5%）
- 选项 `ch3_jiu` 第 752 行：“独”。（1.5%）
- 选项 `ch3_jiu` 第 754 行：“思”。（1.5%）
- 选项 `ch3_jiu` 第 756 行：“亲”。（1.9%）

## ch4 将进酒（ch4_v2.story）

**从没碰到**

- 支路 `ch4_dufu` 条件 `flag.c4_parted`：路上没有人了。
- 支路 `ch4_dufu` 条件 `flag.c4_song`：-> ch4_night
- 支路 `ch4_libai` 第 245 行 条件 `flag.c4_song`：他趴在桌上睡了，手里还握着杯子。我试着抽了一下，抽不动。
- 支路 `ch4_cenxun` 条件 `flag.c4_song`：贾兄，我方才那句客气话，还没说完……
- 支路 `ch4_danqiu` 条件 `flag.c4_song`：别动我。我在炼。
- 支路 `ch4_corner` 条件 `flag.c4_parted || !flag.c4_met_libai`：露台塌了一角，底下就是河。
- 支路 `ch4_o_corn` 条件 `flag.c4_parted`：-> ch4_o_last
- 支路 `ch4_o_kid` 条件 `flag.c4_parted`：-> ch4_o_last
- 支路 `ch4_o_shimen` 条件 `flag.c4_parted`：-> ch4_o_last
- 支路 `ch4_o_shimen` 条件 `flag.c4_extra_done`：“某某没走成。”底下六道。
- 支路 `ch4_hall` 条件 `flag.c4_song`：-> ch4_night
- 支路 `ch4_hall` 条件 `else`：堂上很吵。
- 支路 `ch4_feast` 第 1337 行 条件 `flag.verse_ch2_mis`：太白兄路上老念一句，“{f:verse_ch2_mis}”。他说
- 支路 `ch4_feast` 第 1337 行 条件 `flag.verse_ch2_off`：贾兄方才皱了一下眉。是哪个字？
- 支路 `ch4_night` 条件 `flag.c4_dufu_night`：-> ch4_night_menu
- 支路 `ch4_night_menu` 第 1826 行 条件 `flag.verse_dui_ch4_l`：他翻到新的一页，写上了。
- 支路 `ch4_night_menu` 第 1830 行 条件 `flag.verse_dui_ch4_how=='gong'`：@bond dufu 3
- 支路 `ch4_night_menu` 第 1832 行 条件 `else`：@bond dufu 2
- 支路 `ch4_shimen` 条件 `flag.c4_extra_done`：-> ch4_part

**很少**

- 支路 `ch4_cenxun` 条件 `hour<1`：贾兄，在下敬你，实不相瞒——（0.3%）
- 选项 `ch4_draft_return` 第 940 行：“先收着。”（1.0%）
- 选项 `ch4_draft_return` 第 923 行：“第一张，别改。”（1.1%）
- 选项 `ch4_draft_return` 第 917 行：“看了。你这不是长短一样的句子。”（1.2%）
- 选项 `ch4_draft_return` 第 932 行：“现在就给他看。”（1.3%）
- 支路 `ch4_grass_a` 条件 `hour<1`：天要黑了，草里什么也看不清。（1.3%）

## ch4b 天姥（ch4b.story）

**从没碰到**

- 支路 `tm_libai` 条件 `flag.tm_woke`：-> tm_farewell
- 支路 `tm_bed` 条件 `flag.tm_woke`：席子上还有一个人形的印子，竹篾压出来的。
- 支路 `tm_farewell` 条件 `flag.tm_done`：送到这儿就行。再送，我要改主意了。

**很少**

- 支路 `tm_he` 第 176 行 条件 `hour<1`：船漂远了。他冲我们举了举钓竿。时辰不多，没有追。（0.5%）

## ch5 春望（ch5_v2.story）

**从没碰到**

- 支路 `ch5_up` 条件 `flag.c5_night && !flag.c5_dawn`：石板上压着雪。推不动，也不该推。
- 支路 `ch5_dufu` 条件 `flag.c5_song`：-> ch5_gate
- 支路 `ch5_dufu` 条件 `flag.c5_dawn`：-> ch5_dawn
- 支路 `ch5_dufu` 条件 `flag.c5_cold`：他的手还伸在那盆灰上。
- 支路 `ch5_du_meet` 条件 `flag.verse_ch4_best`：那本账，逃难丢了大半。夹着你那首的一页，还在。
- 支路 `ch5_du_meet` 条件 `flag.verse_dui_ch4_l`：那本账，逃难丢了大半。剩下的里头，有你对的半副。
- 支路 `ch5_bag` 条件 `flag.c5_letters`：-> ch5_read
- 支路 `ch5_o_huji` 条件 `flag.x_baixue_done`：你靴子上的泥是白的。那是轮台的碱。
- 支路 `ch5_xiaoman` 条件 `flag.c5_dufu_gone`：-> ch5_leave
- 支路 `ch5_xiaoman` 条件 `flag.c5_song`：他往金光门去了。走，送送他。
- 支路 `ch5_xiaoman` 条件 `flag.c5_dawn`：他天没亮就上去了，在断墙那边。你去看看他。
- 支路 `ch5_xiaoman` 条件 `flag.c5_cold`：-> ch5_choice
- 支路 `ch5_n_tavern` 第 844 行 条件 `flag.x_qiting_done`：有一面墙没倒，上头那几道杠，熏得更黑了。
- 支路 `ch5_kids` 条件 `flag.c5_night`：他们挤成一团，分不出谁是谁。
- 支路 `ch5_pei_write` 条件 `flag.verse_ch3_best`：他嗓子哑着，拿手指头在地上写过一句。“{f:verse_ch3_

**很少**

- 选项 `ch5_soldier` 第 1238 行 条件 `hour<1`：天黑了，改天吧。（0.9%）
- 选项 `ch5_coal` 第 891 行 条件 `hour<1`：天黑了，记住地方。（1.5%）
- 选项 `ch5_pei_sign` 第 1155 行 条件 `hour<1`：把纸笔留给他。（1.5%）

## ch6 轻舟（ch6.story）

**从没碰到**

- 支路 `ch6_start` 条件 `else`：乾元二年，春。离长安那个地窖，两年。离石门那个早上，十四年。
- 支路 `ch6_meet` 条件 `else`：看什么？白了。那年在黄河边说着玩的，老天当真了。
- 支路 `ch6_edge` 条件 `else`：起翘。裱过的画，两层没贴实，就是这个手感。
- 支路 `ch6_fogboat` 条件 `flag.t_c6_watch_sail`：望台上看见的那一点白，到了。他还在见谁都挥手。
- 节点 `ch6_leaf` 第 2098 行
- 支路 `ch6_leaf` 第 2105 行 条件 `!flag.c6_poem_done`：捡着什么了？
- 支路 `ch6_leaf` 第 2110 行 条件 `else`：谁折的？船头翘成这样，不翻才怪。
- 选项 `ch6_leaf` 第 2115 行：放回水里。
- 选项 `ch6_leaf` 第 2121 行：收进袖子。
- 支路 `ch6_boatman_night` 条件 `flag.x_pipa_done`：再往下是浔阳。那一段夜里老有人弹琵琶，船上又没有人。
- 支路 `ch6_fire` 条件 `flag.c6_parting`：-> ch6_last
- 支路 `ch6_fire` 条件 `flag.c6_echo`：-> ch6_days
- 支路 `ch6_fire` 条件 `flag.c6_log3`：-> ch6_verse
- 支路 `ch6_t_girl` 第 2444 行 条件 `else`：长安有个姑娘替你守着，跟别人的一起，六口箱子。最冷那夜也没有动。

**很少**

- 支路 `ch6_n_rock` 第 1087 行 条件 `!flag.c6_fog`：水再退一指，就到“寸”底下了。（0.2%）
- 选项 `ch6_sniff` 第 1736 行：真是好地方。（0.3%）
- 支路 `ch6_jar` 条件 `flag.leave_word`：“字石底下捡的。字不认得，酒认得。”（0.5%）
- 支路 `ch6_n_tea` 第 1215 行 条件 `flag.c6_match`：茶一文，钱搁碗底下。我爷在底下骂人呢，听见没有？（0.6%）
- 选项 `ch6_sniff` 第 1730 行：是我埋的。（0.6%）
- 支路 `ch6_echo` 条件 `flag.c6_own`：早上你说，酒是你埋的。我还当你说笑。（0.6%）
- 支路 `ch6_roam` 条件 `flag.c6_iou && !flag.c6_iou_paid`：-> ch6_iou_pay（0.7%）
- 支路 `ch6_iou_pay` 第 1410 行 条件 `else`：@goto libai tree_sit &（0.7%）
- 支路 `ch6_drink` 第 1749 行 条件 `flag.leave_tree=='tree'`：坛子让树根抱死了，拔不出来。（0.7%）
- 支路 `ch6_t_dufu` 第 2338 行 条件 `flag.dufu_draft && item.dufu_poem`：还有张纸。他说，哪天你不热闹了，再给你看。（0.8%）
- 选项 `ch6_y_god` 第 511 行：（不说话，指指江水）（0.8%）
- 选项 `ch6_y_god` 第 509 行：不是，我是修书的。（0.9%）
- 支路 `ch6_n_teanew` 条件 `flag.leave_wine=='tea' && !flag.c6_iou`：-> ch6_n_iou（0.9%）
- 支路 `ch6_ready` 条件 `flag.leave_wine=='tea' && !flag.c6_iou`：-> ch6_sniff（0.9%）
- 节点 `ch6_sniff` 第 1722 行（0.9%）
- 选项 `ch6_drink` 第 1785 行：少喝点，要坐船。（1.0%）
- 支路 `ch6_y_child` 条件 `flag.c6_two`：你手上没地方了。明年再来买。（1.0%）
- 支路 `ch6_y_tree` 条件 `flag.leave_tree=='tree'`：就埋在苗底下。树要是渴了，兴许会尝一口。（1.0%）
- 支路 `ch6_n_rock` 条件 `flag.leave_word=='归'`：“归”字长了青苔。旁边多出几行小字，都刻得比我好。（1.1%）
- 选项 `ch6_drink` 第 1776 行：是巧。（1.1%）
- 支路 `ch6_n_tree` 条件 `flag.leave_wine=='tree'`：树根中间露出一截坛子口。它把那坛酒抱在怀里了。（1.2%）
- 支路 `ch6_n_rock` 第 1097 行 条件 `flag.leave_word=='轻'`：“轻”字长了青苔，周围一圈摸得发亮。（1.2%）
- 支路 `ch6_y_boatman` 第 396 行 条件 `flag.c6_god`：您老人家还有什么吩咐？……我每天一碗饭，成不成？（1.2%）
- 支路 `ch6_board` 第 1837 行 条件 `flag.leave_tree=='pier' && flag.leave_word`：老艄公拿旧橹朝石头上的字点了一下，船才离岸。他说每回都这样。（1.3%）
- 支路 `ch6_iou_pay` 第 1408 行 条件 `flag.leave_tree!='tree'`：@goto libai libai &（1.3%）
- 支路 `ch6_ready` 第 1659 行 条件 `flag.c6_iou && !flag.c6_iou_paid`：@call ch6_iou_pay（1.3%）
- 选项 `ch6_drink` 第 1781 行：有人替你存的。（1.3%）
- 支路 `ch6_n_post` 第 987 行 条件 `flag.c6_god`：桩子底下摆着一碗米饭，还冒着气。（1.4%）
- 选项 `ch6_n_iou` 第 1294 行：先不动它。（1.4%）
- 支路 `ch6_roam` 条件 `flag.leave_word && !flag.c6_word_talk`：-> ch6_wordtalk（1.5%）
- 选项 `ch6_carve` 第 734 行：归（1.6%）
- 选项 `ch6_carve` 第 736 行：轻（1.6%）
- 支路 `ch6_carve` 第 754 行 条件 `flag.leave_word=='归'`：石匠路过，站住了。（1.6%）
- 支路 `ch6_carve` 第 761 行 条件 `else`：石匠路过，站住了。（1.6%）
- 支路 `ch6_wordtalk` 第 1429 行 条件 `flag.leave_word=='归'`：我那天就停在它旁边。看了一夜，没认出来。（1.6%）
- 支路 `ch6_wordtalk` 条件 `else`：我那天就停在它旁边。上水，船沉得要命。（1.6%）
- 选项 `ch6_carve` 第 738 行：还没想好。（1.6%）
- 支路 `ch6_n_rock` 第 1081 行 条件 `flag.leave_word=='等'`：“等”字长满青苔，竹字头还是像草字头。水正好齐着底下那个“寸”。（1.7%）
- 选项 `ch6_y_boatman` 第 414 行 条件 `again && knows.c6_swim`：“你不会水。”（1.7%）
- 节点 `ch6_y_god` 第 501 行（1.7%）
- 支路 `ch6_boatman_night` 条件 `flag.c6_match`：你那个亮钱，我给孙女留着。她属菊花的。（1.8%）

## ch6b 客秦州（ch6b.story）

**从没碰到**

- 支路 `w8_du` 条件 `flag.w8_morn`：走吧。再不走，我又要坐下了。
- 选项 `w8_knock` 第 87 行 条件 `flag.x_tuiqiao_done`：问他：推，还是敲？
- 支路 `w8_wei` 条件 `flag.w8_morn`：路上滑。看着点他。
- 支路 `w8_ajiu` 条件 `flag.w8_morn`：明年春天还长。你们看着办。
- 支路 `w8_dalang` 条件 `flag.w8_morn`：我送到路口。……就到路口。
- 支路 `w8_douzi` 条件 `flag.w8_morn`：你鞋真的没破。
- 支路 `w8_eaves` 条件 `flag.w8_eaves || hour<=0`：檐下的水滴成一条线。纸上那几行字，已经干了。
- 支路 `w8_39_post` 条件 `flag.leave_mark`：三道刻痕，都是新的，木屑还没有掉干净。
- 支路 `w8_morn` 条件 `flag.w8_morn`：-> w8_bye
- 选项 `w8_autumn` 第 859 行 条件 `flag.x_fengqiao_done`：往南走的那个姓陈的，有信吗？

## ch7 问月（ch7_v2.story）

**从没碰到**

- 支路 `ch7_xm_meet` 第 294 行 条件 `flag.verse_ch5_best`：长安那面墙要拆，我赶去抠下来一块。“{f:verse_ch5_b
- 支路 `ch7_xm_meet` 第 308 行 条件 `else`：地窖里那六箱，一张没少。老鼠咬了个角，我把老鼠骂了一顿。
- 支路 `ch7_xm_word` 条件 `else`：教哪个都一样，写出来，他们都要捧着看半天。
- 支路 `ch7_desk` 条件 `flag.c7_dawn`：-> ch7_preface
- 支路 `ch7_copy` 第 641 行 条件 `flag.x_huanghe_done`：那这张呢？这张更不像。
- 支路 `ch7_copy` 条件 `flag.x_huanghe_bu=='kong'`：头一句怎么空着两个字？
- 支路 `ch7_copy` 条件 `flag.x_huanghe_bu=='huang'`：“昔人已乘黄鹤去”。“黄鹤”两个字，墨是后添的。
- 支路 `ch7_copy` 条件 `else`：“昔人已乘白云去”。“白云”两个字，墨是后添的。
- 选项 `ch7_copy` 第 641 行：编进去么？
- 选项 `ch7_copy` 第 643 行：您服不服？
- 支路 `ch7_reply` 第 1007 行 条件 `hour<=0`：天黑了，看不清字。……你替我跟他说，信在肚子里。
- 支路 `ch7_26_river` 第 1340 行 条件 `flag.x_jiangxue_done`：栏杆外头有个人坐着钓鱼，一身的雪。桶是空的。
- 支路 `ch7_boqin` 第 1472 行 条件 `flag.verse_c6_mis`：等船的人在那儿唱，“{f:verse_c6_mis}”。唱得我脚
- 支路 `ch7_boqin` 条件 `flag.verse_c6_off`：唱错了一个字。……贾淳，是不是？
- 支路 `ch7_boqin` 条件 `else`：听见没有？从江陵到这儿，它自己走来的。
- 支路 `ch7_boqin` 条件 `else`：您就是贾先生？他一喝多就讲您。
- 支路 `ch7_boqin` 条件 `else`：他在家种过一棵桃树，种完就走了。那树陪我们，比他陪得久。
- 支路 `ch7_zhang` 第 1613 行 条件 `else`：头一笔。[[永王那条船|c7_pishu]]，别人都说我糊涂。你
- 支路 `ch7_zhang_end` 第 1816 行 条件 `flag.verse_ch1_let || flag.verse_ch1_fix`：@cam libai~me near
- 支路 `ch7_zhang_end` 第 1823 行 条件 `flag.verse_ch1_let`：末一笔，是你庐山那首。“{f:verse_ch1_mis}”。
- 支路 `ch7_zhang_end` 条件 `flag.verse_ch1_fix`：末一笔，是你庐山那首。“{f:verse_ch1_best}”。
- 支路 `ch7_phone` 条件 `else`：你答是答了。我看你是哄我。
- 支路 `ch7_night_go` 条件 `!flag.c7_zhang`：-> ch7_zhang
- 支路 `ch7_banquet` 条件 `flag.gongyue`：杯子里的月亮，一个也没少。
- 节点 `ch7_shi` 第 2863 行

**很少**

- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word=='轻'`：你刻个“轻”。我那首诗里也有一个。不知道是谁抄谁的。（0.1%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word`：第二笔，白帝城那块石头。少了好几笔的字，我一看就知道是谁刻的。（0.2%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word=='等'`：你刻个“等”。你到底叫谁等谁？（0.2%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word=='归'`：你刻个“归”。我看见的时候，正好掉头。（0.2%）
- 支路 `ch7_zhang_baidi` 第 1717 行 条件 `flag.c6_confess=='yes'`：雾里那一句，也是你。你认了的。（0.3%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_tree=='pier'`：第二笔，白帝城。老丈那根橹，一路没吭声。那木头是你种的。（0.4%）
- 选项 `ch7_table` 第 2832 行：（倒满自己的杯子）（0.4%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_wine`：第二笔，白帝城的土里那坛酒。我找了三十四年是谁埋的。（0.4%）
- 支路 `ch7_table` 条件 `flag.c7_reply`：信我收到了。走了三年。上头写着，不急。（0.5%）
- 支路 `ch7_zhang_baidi` 第 1704 行 条件 `flag.leave_word`：@cam libai~me near（0.6%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_tree=='tree'`：第二笔，白帝城。那棵春天落叶的树，我在底下歇过脚。你种的。（0.6%）
- 选项 `ch7_table` 第 2829 行：这是真的吗？（0.8%）
- 选项 `ch7_table` 第 2837 行：（数一数，人齐了没有）（0.9%）
- 支路 `ch7_table` 第 2760 行 条件 `flag.ww_friend=='friend'`：你托贾兄带话，说我吹得太快。（1.2%）
- 选项 `ch7_deng` 第 2452 行：是看见它的人。（1.9%）

## ch8 晨光（ch8_v2.story）

**从没碰到**

- 支路 `ch8_phone` 条件 `flag.x_yeyu_done`：底下还有一条：你什么时候回来啊？
- 支路 `ch8_phone` 条件 `flag.c8_dream`：平平常常的一段录音。我听得有点鼻酸，大概是着凉了。
- 支路 `ch8_keeps_look` 第 373 行 条件 `flag.verse_ch7_off`：末一首旁边，有一行小字。
- 支路 `ch8_keeps_look` 第 377 行 条件 `else`：一卷白纸，裁好了，裱好了，连轴头都装上了。
- 支路 `ch8_lamp` 第 409 行 条件 `flag.x_xuetao_done`：灯座底下压着一捆裁下来的白边，捋得很齐。
- 支路 `ch8_door` 第 423 行 条件 `flag.x_zhuang_done`：门背后挂着一块小木牌，黑得发亮，字磨得只剩半边。
- 支路 `ch8_door` 条件 `flag.x_zhuang_cui`：摸得出来，头一个字上头有座山。
- 支路 `ch8_door` 条件 `else`：摸得出来，头一个字上头有个屋顶。
- 节点 `ch8_idle` 第 435 行

**很少**

- 支路 `ch8_phone_rec` 条件 `flag.c8_dream`：不认得这个声音。（0.0%）
- 支路 `ch8_phone_keep` 条件 `flag.c8_dream`：好像有人跟我约过，看谁先舍得。（0.0%）
- 支路 `ch8_hu` 条件 `flag.c8_dream`：说的是谁和谁，我一时想不起来。（0.0%）
- 选项 `ch8_keeps` 第 316 行：收进抽屉。（0.1%）
- 选项 `ch8_keeps` 第 321 行：就摊在桌上。（0.1%）
- 支路 `ch8_keeps` 第 308 行 条件 `flag.c8_dream`：外婆的书旁边，多了一本线装的书。昨晚没有。（0.2%）
- 支路 `ch8_book` 条件 `name=='贾淳'`：跟我同名同姓。（0.7%）
- 支路 `ch8_end_mengxing` 第 683 行 条件 `name=='贾淳'`：@novel 贾淳，生平不详。跟我同名同姓。我去图书馆查过几天，（0.7%）
- 支路 `ch8_peel` 第 161 行 条件 `flag.c8_dream`：书者：待考。（1.0%）
- 选项 `ch8_end_gongyue` 第 638 行：你也来一杯。（1.0%）
- 支路 `ch8_book` 条件 `else`：贾淳。（1.1%）
- 选项 `ch8_end_gongyue` 第 636 行：都在。（1.1%）
- 支路 `ch8_end_mengxing` 第 685 行 条件 `else`：@novel 贾淳，生平不详。我去图书馆查过几天，把能找的书都翻（1.1%）
- 支路 `ch8_start` 第 11 行 条件 `!flag.gongyue && count.images<66 && bond.libai+bond.dufu+bond.wangwei+bond.xiaoman<172`：@set c8_dream（1.8%）
- 支路 `ch8_start` 条件 `flag.c8_dream`：怀里好像该有样东西。摸了摸，没有。（1.8%）
- 支路 `ch8_start` 第 38 行 条件 `flag.c8_dream`：@novel 我是被冻醒的。暖气早停了，台灯还亮着，脸上印着日志（1.8%）
- 支路 `ch8_scroll` 第 58 行 条件 `flag.c8_dream`：手卷不全是空白了。最右边有一道瀑布，很淡。旁边几笔山，没有画完。（1.8%）
- 支路 `ch8_peel` 第 148 行 条件 `flag.c8_dream`：师父。我没有收过徒弟。（1.8%）
- 支路 `ch8_peel` 条件 `flag.c8_dream`：有一首诗，梦里有人说我背错了一个字。这个我倒还记得。（1.8%）
- 支路 `ch8_book` 条件 `flag.c8_dream`：真的是“看”。梦里那个人没有骗我。（1.8%）
- 支路 `ch8_book` 条件 `flag.c8_dream`：是谁呢。（1.8%）
- 支路 `ch8_book` 条件 `flag.c8_dream`：-> ch8_end_mengxing（1.8%）
- 节点 `ch8_end_mengxing` 第 653 行（1.8%）
