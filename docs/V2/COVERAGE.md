# 剧情覆盖（随机走 1500 遍整本书）

“从没碰到”= 这么多遍里一次也没有。多半是条件互相矛盾、被前面的支路挡住，或者只有特别的走法才有；请写剧本的人逐条看：想让人看到的就松一松条件，防万一写的就不用管。
“很少”= 不到 2% 的人会看到。隐藏内容本来就该少，别的不该。
算法见 `tools/test/lib/sim.mjs`：条件和状态用的是游戏本身的代码，走路、小玩法的输赢是随机的，不含“走不走得过去”。

| 章 | 节点 | 选项 | 支路 | 从没碰到 | 很少 |
|---|---|---|---|---|---|
| ch0 留白 | 10/10 | 9/9 | 19/20 | 1 | 0 |
| ch1 银河 | 65/65 | 82/82 | 141/148 | 7 | 3 |
| ch2 长安 | 52/52 | 91/93 | 95/106 | 13 | 1 |
| ch3 空山 | 55/57 | 78/78 | 104/110 | 8 | 9 |
| ch4 将进酒 | 74/74 | 95/95 | 138/157 | 19 | 5 |
| ch4b 天姥 | 23/23 | 56/56 | 51/54 | 3 | 1 |
| ch5 春望 | 58/58 | 106/106 | 117/130 | 13 | 5 |
| ch6 轻舟 | 77/77 | 115/115 | 203/210 | 7 | 39 |
| ch6b 客秦州 | 31/31 | 77/77 | 42/50 | 8 | 0 |
| ch7 问月 | 81/81 | 130/130 | 150/173 | 23 | 15 |
| ch8 晨光 | 21/22 | 31/31 | 60/62 | 3 | 13 |

## ch0 留白（ch0_v2.story）

**从没碰到**

- 支路 `ch0_desk` 条件 `flag.c0_signed`：纸上那行字还在。

## ch1 银河（ch1_v2.story）

**从没碰到**

- 支路 `ch1_granny` 条件 `flag.c1_dawn`：走吧走吧。壶里还有，我不留你。
- 支路 `ch1_wood` 第 190 行 条件 `!flag.c1_bridge && image.gusong`：你看过它了？再看一眼。它认得你。
- 支路 `ch1_pine` 条件 `image.gusong && flag.c1_wood && !flag.c1_bridge`：-> ch1_got_gusong
- 支路 `ch1_libai` 条件 `!flag.c1_night`：-> ch1_ledge
- 支路 `ch1_porch7` 条件 `flag.c1_dusk`：门关着。灯亮着。
- 支路 `ch1_ledge` 条件 `flag.c1_ledge`：-> ch1_verse
- 支路 `ch1_v3` 条件 `else`：找个会写字的。

**很少**

- 支路 `ch1_spot` 条件 `hour<1`：天黑了。空着就空着吧。（1.5%）
- 选项 `ch1_door` 第 1158 行：信还在吗？（1.5%）
- 选项 `ch1_door` 第 1155 行：灯铺那个丫头呢？（1.8%）

## ch2 长安（ch2_v2.story）

**从没碰到**

- 支路 `ch2_xiaoman` 条件 `flag.c2_leaving`：-> ch2_bye
- 支路 `ch2_dufu` 条件 `flag.dufu_early=='cake'`：芝麻我也吃了。不敢瞒兄台。
- 支路 `ch2_dufu` 条件 `flag.dufu_early=='poem'`：我又想了想，那句“凌绝顶”，兄台真听小孩背过？
- 支路 `ch2_peony` 条件 `flag.c2_drank`：有人夸过它了。它好像站直了一点。
- 支路 `ch2_libai` 条件 `flag.c2_leaving`：他枕着诗睡着了。墨印在脸上，是反的。
- 支路 `ch2_libai` 条件 `flag.c2_drank`：坐下！月亮都比你坐得住。
- 支路 `ch2_meet` 条件 `flag.c2_leaving`
- 支路 `ch2_meet` 第 1003 行 条件 `flag.verse_ch1_mis`：你那首，我也还背得。“{f:verse_ch1_mis}”。
- 支路 `ch2_meet` 条件 `flag.verse_ch1_fate=='borrow'`：我拿它在酒楼上吹过牛。人家问谁写的，我说，一个怕出名的。
- 支路 `ch2_meet` 第 1003 行 条件 `flag.verse_ch1_off`
- 选项 `ch2_meet` 第 1003 行：错了一个字。
- 选项 `ch2_meet` 第 1007 行：一个字没错。
- 支路 `ch2_meet` 条件 `else`：一个字没掉吧？纸我也收着呢。收在哪儿，我忘了。

**很少**

- 支路 `ch2_cell_dig` 条件 `hour<1`：挖不动了。天快亮了。（1.0%）

## ch3 空山（ch3_v2.story）

**从没碰到**

- 支路 `ch3_wangwei` 条件 `flag.c3_night && !flag.c3_night_done`：-> ch3_night_talk
- 支路 `ch3_wangwei` 条件 `flag.c3_poem`：-> ch3_farewell
- 支路 `ch3_peidi` 条件 `flag.c3_poem`：-> ch3_peidi_after
- 支路 `ch3_woodcutter` 条件 `flag.c3_poem`：诗写完了？写我没有？
- 支路 `ch3_o_stone` 条件 `flag.c3_poem`：-> ch3_last
- 支路 `ch3_moss` 条件 `flag.c3_poem`：光已经走了。苔还是绿的，摸上去有一点点暖。
- 节点 `ch3_night_talk` 第 1154 行
- 节点 `ch3_peidi_after` 第 1158 行

**很少**

- 支路 `ch3_pine` 条件 `hour<=0`：松树底下空着。日头已经从树根上挪开了。（0.1%）
- 支路 `ch3_bamboo` 条件 `hour<=0`：墙角靠着一根竹鞭，带着泥。今天来不及了。（0.3%）
- 支路 `ch3_stream` 条件 `hour<=0`：溪水暗下来了，只剩声音。（0.7%）
- 支路 `ch3_qin` 条件 `else`：他正折一枝柳，折到一半，手停了。柳枝弹了回去。（0.7%）
- 支路 `ch3_farewell` 第 1202 行 条件 `memo.c3_jiu`：@call ch3_qin（1.1%）
- 支路 `ch3_qin` 第 1318 行 条件 `flag.ww_friend=='friend'`：壶嘴没有停。水满了，溢出来一点。他没有去擦。（1.3%）
- 选项 `ch3_jiu` 第 610 行：“思”。（1.3%）
- 支路 `ch3_to_last` 条件 `else`：老松底下那座小坟前，摆着五枝茱萸。四枝并排。（1.4%）
- 选项 `ch3_qin` 第 1328 行：不说。她说过，问了，他要脸红的。（1.4%）

## ch4 将进酒（ch4_v2.story）

**从没碰到**

- 支路 `ch4_dufu` 条件 `flag.c4_parted`：路上没有人了。
- 支路 `ch4_dufu` 条件 `flag.c4_song`：-> ch4_night
- 支路 `ch4_libai` 条件 `flag.c4_song`：他趴在桌上睡了，手里还握着杯子。我试着抽了一下，抽不动。
- 支路 `ch4_cenxun` 条件 `flag.c4_song`：贾兄，我方才那句客气话，还没说完……
- 支路 `ch4_danqiu` 条件 `flag.c4_song`：别动我。我在炼。
- 支路 `ch4_corner` 条件 `flag.c4_parted || !flag.c4_met_libai`：露台塌了一角，底下就是河。
- 支路 `ch4_o_corn` 条件 `flag.c4_parted`：-> ch4_o_last
- 支路 `ch4_o_kid` 条件 `flag.c4_parted`：-> ch4_o_last
- 支路 `ch4_o_shimen` 条件 `flag.c4_parted`：-> ch4_o_last
- 支路 `ch4_o_shimen` 条件 `flag.c4_extra_done`：“某某没走成。”底下六道。
- 支路 `ch4_hall` 条件 `flag.c4_song`：-> ch4_night
- 支路 `ch4_hall` 条件 `else`：堂上很吵。
- 支路 `ch4_feast` 条件 `flag.verse_ch2_mis`：太白兄路上老念一句，“{f:verse_ch2_mis}”。他说
- 支路 `ch4_feast` 条件 `flag.verse_ch2_off`：贾兄方才皱了一下眉。是哪个字？
- 支路 `ch4_night` 条件 `flag.c4_dufu_night`：-> ch4_night_menu
- 支路 `ch4_night_menu` 第 1343 行 条件 `flag.verse_dui_ch4_l`：他翻到新的一页，写上了。
- 支路 `ch4_night_menu` 第 1343 行 条件 `flag.verse_dui_ch4_how=='gong'`：@bond dufu 3
- 支路 `ch4_night_menu` 第 1345 行 条件 `else`：@bond dufu 2
- 支路 `ch4_shimen` 条件 `flag.c4_extra_done`：-> ch4_part

**很少**

- 支路 `ch4_cenxun` 条件 `hour<1`：贾兄，在下敬你，实不相瞒——（0.4%）
- 选项 `ch4_draft_return` 第 675 行：“看了。你这不是长短一样的句子。”（1.1%）
- 选项 `ch4_draft_return` 第 689 行：“现在就给他看。”（1.1%）
- 选项 `ch4_draft_return` 第 680 行：“第一张，别改。”（1.2%）
- 选项 `ch4_draft_return` 第 695 行：“先收着。”（1.2%）

## ch4b 天姥（ch4b.story）

**从没碰到**

- 支路 `tm_libai` 条件 `flag.tm_woke`：-> tm_farewell
- 支路 `tm_bed` 条件 `flag.tm_woke`：席子上还有一个人形的印子，竹篾压出来的。
- 支路 `tm_farewell` 条件 `flag.tm_done`：送到这儿就行。再送，我要改主意了。

**很少**

- 支路 `tm_he` 条件 `hour<1`：船漂远了。他冲我们举了举钓竿。时辰不多，没有追。（1.3%）

## ch5 春望（ch5_v2.story）

**从没碰到**

- 支路 `ch5_up` 条件 `flag.c5_night && !flag.c5_dawn`：石板上压着雪。推不动，也不该推。
- 支路 `ch5_dufu` 条件 `flag.c5_song`：-> ch5_gate
- 支路 `ch5_dufu` 条件 `flag.c5_dawn`：-> ch5_dawn
- 支路 `ch5_dufu` 条件 `flag.c5_cold`：他的手还伸在那盆灰上。
- 支路 `ch5_du_meet` 条件 `flag.verse_ch4_best`：那本账，逃难丢了大半。夹着你那首的一页，还在。
- 支路 `ch5_du_meet` 条件 `flag.verse_dui_ch4_l`：那本账，逃难丢了大半。剩下的里头，有你对的半副。
- 支路 `ch5_bag` 条件 `flag.c5_letters`：-> ch5_read
- 支路 `ch5_xiaoman` 条件 `flag.c5_dufu_gone`：-> ch5_leave
- 支路 `ch5_xiaoman` 条件 `flag.c5_song`：他往金光门去了。走，送送他。
- 支路 `ch5_xiaoman` 条件 `flag.c5_dawn`：他天没亮就上去了，在断墙那边。你去看看他。
- 支路 `ch5_xiaoman` 条件 `flag.c5_cold`：-> ch5_choice
- 支路 `ch5_kids` 条件 `flag.c5_night`：他们挤成一团，分不出谁是谁。
- 支路 `ch5_pei_write` 条件 `flag.verse_ch3_best`：他嗓子哑着，拿手指头在地上写过一句。“{f:verse_ch3_

**很少**

- 选项 `ch5_soldier` 第 898 行 条件 `hour<1`：天黑了，改天吧。（1.3%）
- 选项 `ch5_coal` 第 646 行 条件 `hour<1`：天黑了，记住地方。（1.4%）
- 选项 `ch5_choice` 第 1133 行 条件 `flag.c5_dug && flag.cellar=='deep'`：都挪到里间去。点那盏埋了十四年的灯。（1.9%）
- 支路 `ch5_kindle` 条件 `else`：里间窄，一个挨一个，正好躺满。小满把那盏灯摆在当中。（1.9%）
- 支路 `ch5_unburned` 第 1269 行 条件 `else`：……还点得着。（1.9%）

## ch6 轻舟（ch6.story）

**从没碰到**

- 支路 `ch6_start` 条件 `else`：乾元二年，春。离长安那个地窖，两年。离石门那个早上，十四年。
- 支路 `ch6_meet` 条件 `else`：看什么？白了。那年在黄河边说着玩的，老天当真了。
- 支路 `ch6_edge` 条件 `else`：起翘。裱过的画，两层没贴实，就是这个手感。
- 支路 `ch6_fire` 条件 `flag.c6_parting`：-> ch6_last
- 支路 `ch6_fire` 条件 `flag.c6_echo`：-> ch6_days
- 支路 `ch6_fire` 条件 `flag.c6_log3`：-> ch6_verse
- 支路 `ch6_t_girl` 第 2074 行 条件 `else`：长安有个姑娘替你守着，跟别人的一起，六口箱子。最冷那夜也没有动。

**很少**

- 支路 `ch6_n_rock` 条件 `!flag.c6_fog`：水再退一指，就到“寸”底下了。（0.3%）
- 选项 `ch6_sniff` 第 1488 行：是我埋的。（0.4%）
- 支路 `ch6_echo` 条件 `flag.c6_own`：早上你说，酒是你埋的。我还当你说笑。（0.4%）
- 选项 `ch6_sniff` 第 1493 行：真是好地方。（0.5%）
- 支路 `ch6_t_dufu` 第 1976 行 条件 `flag.dufu_draft && item.dufu_poem`：还有张纸。他说，哪天你不热闹了，再给你看。（0.5%）
- 选项 `ch6_y_god` 第 431 行：不是，我是修书的。（0.6%）
- 支路 `ch6_jar` 条件 `flag.leave_word`：“字石底下捡的。字不认得，酒认得。”（0.6%）
- 支路 `ch6_n_teanew` 条件 `flag.leave_wine=='tea' && !flag.c6_iou`：-> ch6_n_iou（0.7%）
- 选项 `ch6_y_god` 第 433 行：（不说话，指指江水）（0.7%）
- 支路 `ch6_roam` 条件 `flag.c6_iou && !flag.c6_iou_paid`：-> ch6_iou_pay（0.7%）
- 选项 `ch6_drink` 第 1532 行：是巧。（0.7%）
- 支路 `ch6_n_tea` 第 1054 行 条件 `flag.c6_match`：茶一文，钱搁碗底下。我爷在底下骂人呢，听见没有？（0.8%）
- 选项 `ch6_n_iou` 第 1110 行：先不动它。（0.8%）
- 支路 `ch6_iou_pay` 第 1217 行 条件 `flag.leave_tree!='tree'`：@goto libai libai &（0.8%）
- 选项 `ch6_drink` 第 1540 行：少喝点，要坐船。（0.8%）
- 支路 `ch6_iou_pay` 第 1219 行 条件 `else`：@goto libai tree_sit &（0.9%）
- 支路 `ch6_ready` 条件 `flag.leave_wine=='tea' && !flag.c6_iou`：-> ch6_sniff（0.9%）
- 节点 `ch6_sniff` 第 1480 行（0.9%）
- 支路 `ch6_y_child` 条件 `flag.c6_two`：你手上没地方了。明年再来买。（0.9%）
- 支路 `ch6_ready` 第 1417 行 条件 `flag.c6_iou && !flag.c6_iou_paid`：@call ch6_iou_pay（0.9%）
- 支路 `ch6_y_tree` 条件 `flag.leave_tree=='tree'`：就埋在苗底下。树要是渴了，兴许会尝一口。（1.0%）
- 支路 `ch6_n_post` 条件 `flag.c6_god`：桩子底下摆着一碗米饭，还冒着气。（1.0%）
- 支路 `ch6_drink` 第 1506 行 条件 `flag.leave_tree=='tree'`：坛子让树根抱死了，拔不出来。（1.1%）
- 支路 `ch6_y_boatman` 条件 `flag.c6_god`：您老人家还有什么吩咐？……我每天一碗饭，成不成？（1.2%）
- 选项 `ch6_y_boatman` 第 368 行 条件 `again && knows.c6_swim`：“你不会水。”（1.3%）
- 节点 `ch6_y_god` 第 423 行（1.3%）
- 支路 `ch6_n_rock` 条件 `flag.leave_word=='轻'`：“轻”字长了青苔，周围一圈摸得发亮。（1.4%）
- 支路 `ch6_n_tree` 条件 `flag.leave_wine=='tree'`：树根中间露出一截坛子口。它把那坛酒抱在怀里了。（1.5%）
- 选项 `ch6_n_iou` 第 1100 行：呵一口气，把浮灰揉掉。（1.7%）
- 节点 `ch6_iou_pay` 第 1183 行（1.7%）
- 支路 `ch6_n_tea` 条件 `flag.leave_wine=='tea' && !flag.c6_iou`：-> ch6_n_iou（1.7%）
- 支路 `ch6_ready` 第 1427 行 条件 `flag.leave_wine=='tea' && !flag.c6_iou && !flag.c6_whiff`：这地方我闻着熟。鼻子比我记得清楚。（1.7%）
- 选项 `ch6_carve` 第 647 行：轻（1.8%）
- 支路 `ch6_carve` 第 670 行 条件 `else`：石匠路过，站住了。（1.8%）
- 支路 `ch6_n_rock` 条件 `flag.leave_word=='等'`：“等”字长满青苔，竹字头还是像草字头。水正好齐着底下那个“寸”。（1.8%）
- 支路 `ch6_wordtalk` 条件 `else`：我那天就停在它旁边。上水，船沉得要命。（1.8%）
- 选项 `ch6_drink` 第 1536 行：有人替你存的。（1.8%）
- 支路 `ch6_n_rock` 条件 `flag.leave_word=='归'`：“归”字长了青苔。旁边多出几行小字，都刻得比我好。（1.9%）
- 支路 `ch6_board` 条件 `flag.leave_tree=='pier' && flag.leave_word`：老艄公拿旧橹在石头的字上点了一下，船才离岸。他说每回都这样。（1.9%）

## ch6b 客秦州（ch6b.story）

**从没碰到**

- 支路 `w8_du` 条件 `flag.w8_morn`：走吧。再不走，我又要坐下了。
- 支路 `w8_wei` 条件 `flag.w8_morn`：路上滑。看着点他。
- 支路 `w8_ajiu` 条件 `flag.w8_morn`：明年春天还长。你们看着办。
- 支路 `w8_dalang` 条件 `flag.w8_morn`：我送到路口。……就到路口。
- 支路 `w8_douzi` 条件 `flag.w8_morn`：你鞋真的没破。
- 支路 `w8_eaves` 条件 `flag.w8_eaves || hour<=0`：檐下的水滴成一条线。纸上那几行字，已经干了。
- 支路 `w8_39_post` 条件 `flag.leave_mark`：三道刻痕，都是新的，木屑还没有掉干净。
- 支路 `w8_morn` 条件 `flag.w8_morn`：-> w8_bye

## ch7 问月（ch7_v2.story）

**从没碰到**

- 支路 `ch7_xm_meet` 条件 `flag.verse_ch5_best`：长安那面墙要拆，我赶去抠下来一块。“{f:verse_ch5_b
- 支路 `ch7_xm_meet` 条件 `else`：地窖里那六箱，一张没少。老鼠咬了个角，我把老鼠骂了一顿。
- 支路 `ch7_xm_word` 条件 `else`：教哪个都一样，写出来，他们都要捧着看半天。
- 支路 `ch7_desk` 条件 `flag.c7_dawn`：-> ch7_preface
- 支路 `ch7_reply` 第 780 行 条件 `hour<=0`：天黑了，看不清字。……你替我跟他说，信在肚子里。
- 支路 `ch7_boqin` 条件 `flag.verse_c6_mis`：等船的人在那儿唱，“{f:verse_c6_mis}”。唱得我脚
- 支路 `ch7_boqin` 条件 `flag.verse_c6_off`：唱错了一个字。……贾淳，是不是？
- 支路 `ch7_boqin` 条件 `else`：听见没有？从江陵到这儿，它自己走来的。
- 支路 `ch7_boqin` 条件 `else`：您就是贾先生？他一喝多就讲您。
- 支路 `ch7_boqin` 条件 `else`：他在家种过一棵桃树，种完就走了。那树陪我们，比他陪得久。
- 支路 `ch7_zhang` 条件 `else`：头一笔。[[永王那条船|c7_pishu]]，别人都说我糊涂。你
- 支路 `ch7_zhang` 条件 `else`：-> ch7_zhang_baidi
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word=='等'`：你刻个“等”。你到底叫谁等谁？
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word=='轻'`：你刻个“轻”。我那首诗里也有一个。不知道是谁抄谁的。
- 支路 `ch7_zhang_baidi` 条件 `flag.c6_confess=='yes'`：雾里那一句，也是你。你认了的。
- 支路 `ch7_zhang_wang` 条件 `else`：一座城里住了那些年，一句话没说过。
- 支路 `ch7_zhang_wang` 条件 `flag.ww_friend=='guest'`：你跟他熟不熟？
- 支路 `ch7_zhang_wang` 条件 `flag.leave_bamboo=='window'`：听说竹子从他佛堂地底下钻出来，他把房顶拆了个洞。……这个人，我是
- 支路 `ch7_zhang_end` 条件 `flag.verse_ch1_let`：末一笔，是你庐山那首。“{f:verse_ch1_mis}”。
- 支路 `ch7_zhang_end` 条件 `flag.verse_ch1_fix`：末一笔，是你庐山那首。“{f:verse_ch1_best}”。
- 支路 `ch7_phone` 条件 `else`：你答是答了。我看你是哄我。
- 支路 `ch7_night_go` 条件 `!flag.c7_zhang`：-> ch7_zhang
- 支路 `ch7_banquet` 条件 `flag.gongyue`：杯子里的月亮，一个也没少。

**很少**

- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word`：第二笔，白帝城那块石头。少了好几笔的字，我一看就知道是谁刻的。（0.1%）
- 选项 `ch7_table` 第 2044 行：（数一数，人齐了没有）（0.1%）
- 支路 `ch7_table` 条件 `flag.ww_friend=='friend'`：你托贾兄带话，说我吹得太快。（0.1%）
- 选项 `ch7_table` 第 2042 行：（倒满自己的杯子）（0.1%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_word=='归'`：你刻个“归”。我看见的时候，正好掉头。（0.2%）
- 支路 `ch7_table` 条件 `flag.c7_reply`：信我收到了。走了三年。上头写着，不急。（0.2%）
- 选项 `ch7_table` 第 2039 行：这是真的吗？（0.2%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_wine`：第二笔，白帝城的土里那坛酒。我找了三十四年是谁埋的。（0.3%）
- 支路 `ch7_return` 条件 `flag.one_more_day && flag.silence=='mediated' && !flag.burned`：-> ch7_to_banquet（0.4%）
- 节点 `ch7_to_banquet` 第 1978 行（0.4%）
- 节点 `ch7_banquet` 第 1985 行（0.4%）
- 支路 `ch7_banquet` 条件 `else`：-> ch7_table（0.4%）
- 节点 `ch7_table` 第 1992 行（0.4%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_tree=='tree'`：第二笔，白帝城。那棵春天落叶的树，我在底下歇过脚。你种的。（0.5%）
- 支路 `ch7_zhang_baidi` 条件 `flag.leave_tree=='pier'`：第二笔，白帝城。老丈那根橹，一路没吭声。那木头是你种的。（0.8%）

## ch8 晨光（ch8_v2.story）

**从没碰到**

- 支路 `ch8_keeps_look` 条件 `flag.verse_ch7_off`：末一首旁边，有一行小字。
- 支路 `ch8_keeps_look` 条件 `else`：一卷白纸，裁好了，裱好了，连轴头都装上了。
- 节点 `ch8_idle` 第 333 行

**很少**

- 选项 `ch8_keeps` 第 273 行：收进抽屉。（0.1%）
- 选项 `ch8_keeps` 第 275 行：就摊在桌上。（0.1%）
- 支路 `ch8_hu` 条件 `flag.c8_dream`：说的是谁和谁，我一时想不起来。（0.1%）
- 选项 `ch8_end_gongyue` 第 513 行：你也来一杯。（0.1%）
- 支路 `ch8_keeps` 第 273 行 条件 `flag.c8_dream`：外婆的书旁边，多了一本线装的书。昨晚没有。（0.1%）
- 支路 `ch8_phone` 条件 `flag.c8_dream`：平平常常的一段录音。我听得有点鼻酸，大概是着凉了。（0.2%）
- 支路 `ch8_phone_keep` 条件 `flag.c8_dream`：好像有人跟我约过，看谁先舍得。（0.2%）
- 支路 `ch8_phone_rec` 条件 `flag.c8_dream`：不认得这个声音。（0.3%）
- 选项 `ch8_end_gongyue` 第 511 行：都在。（0.3%）
- 支路 `ch8_scroll` 条件 `flag.gongyue`：再往左，本来该是卷尾的地方，还有一张长桌。桌上有月亮，坐满了人。（0.4%）
- 支路 `ch8_scroll` 第 102 行 条件 `flag.gongyue`：@novel 三尺七寸的纸，从右到左全满了。我一处一处看过去，每（0.4%）
- 支路 `ch8_book` 条件 `flag.gongyue`：-> ch8_end_gongyue（0.4%）
- 节点 `ch8_end_gongyue` 第 496 行（0.4%）
