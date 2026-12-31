// 第四章 将进酒（V2 长卷）—— 嵩山颍阳山居，天宝四载秋（745，默认层）与 2026 年秋（揭开）
// 这一章只有一个晚上和一个早上。最热闹的一夜，往下翻一面，就是最难过的。
// 揭开是景区：诗碑，修好的石阶，卖玉米的。好笑，好笑，然后忽然有一样东西还在。
// 沿用 V1：c4_coat(keep|sell|boast) truth(told|half|hidden) c4_hair(pulled|kept) c4_remember(children|kings|me)
//          c4_hairpin dufu_draft one_more_day c4_parted，物件 receipt dufu_poem
// 新增：parting(told|kept) leave_corner(fix|board) leave_cup(in|keep) c4_told_du（重走才有）
// 读：dufu_early told_yong ww_friend c3_met_wang c1_jacket my_verse told_line
// 三个时辰：找诗稿、修露台、听岑勋把话说完、陪李白去看剑，各一个。羊和酒不花时辰。

## ch4_start
@peel off
@time day
@weather none
@music none
@sfx river
@cam start wide
@wait 1200
: 这回是先听见的。很低，很远，在脚底下，像地在说话。
> 是[[黄河|c_songshan_river]]。嵩山上看不见黄河。我修过这一带的旧地图，差着几十里。
> 可它就在那儿。我决定不跟它计较。
@goto me shimen
@cam shimen wide
: 两块大石头对站着，中间过得去一匹马。
@goto me desk_me
@cam dufu mid
: 石头里头摆着一张小桌。桌后坐着个瘦高的人，三十出头，正往本子上记什么。
@act dufu write 2 &
: 一根白羽毛从堂里飘出来，落在他的砚台上。他捏起来，记了一笔。
-> ch4_meet

// ───────── 一、杜甫 ─────────

## ch4_meet
@cam dufu~me near
@if flag.dufu_early
  -> ch4_meet_old
@else
  -> ch4_meet_new
@end

## ch4_meet_old
@cam dufu~me near
@act dufu write hold=.35 &
@look dufu me
@wait 500
: 他抬起头，笔停在半空。
@if flag.dufu_early=='cake'
  杜甫|surprise: 兄台！
  杜甫: 上元夜，榜墙底下，半张胡饼。
  我: 你还记着？
  @act dufu give &
  : 他把本子翻到最前头，转过来给我看。头一行：“饼，半张。欠。”
  杜甫: 一直没找着人还。
@elif flag.dufu_early=='poem'
  杜甫|surprise: 兄台！
  杜甫: 你说那句诗，是听小孩背的。
  杜甫: 我回去问了一路，没有一个小孩背过。
  我: 再等等。
@else
  杜甫|surprise: 是你。
  杜甫: 上元夜，你在卖灯的后头，站到灯都换了一茬。
  我: 你看见我了？
  杜甫: 看见鞋了。左边那只，鞋带是散的。
  @look dufu me/F
  @look me me/F
  @wait 500
  : 他探头往桌子底下看了一眼。
  @look dufu me
  杜甫|smile: 现在也是散的。
  @look me none
@end
@rest dufu
@bond dufu 4
我: 我叫贾淳。
-> ch4_meet_name

## ch4_meet_new
杜甫|serious: 来客请留个名字。姓名，籍贯，能喝多少。
我: ……还要登记？
杜甫: 上个月有人喝完就走，连是谁都没弄清。柴米总得有个去处。
我: 贾淳。能喝……一点。
@act dufu write 2 &
: 他写了个“贾”，笔停住了。
-> ch4_meet_name

## ch4_meet_name
@pose dufu idle
@cam dufu near
杜甫|surprise: 贾淳？不老的那位？
杜甫: 太白兄每回喝到第七杯，就说你。说你在庐山接过他的话。
杜甫: 我一直以为，你是个比喻。
@act dufu bow 2.2
: 他端端正正行了个礼。行到一半，眼睛落在我脚上。
@if flag.dufu_early!='shy'
  杜甫: 贾兄，你左边的鞋带散了。
@end
杜甫|smile: 在下杜甫，杜子美。他们叫我杜二。
@wait 1200
> 我知道。我书架上有你六个版本。最旧的那套，书脊是我自己补的。
? “久仰。”
  @bond dufu 5
  杜甫: 贾兄客气。我还没写出什么，没有什么可仰的。
  > 他是认真的。这一年他三十四岁，考试没考中，写的诗没几个人听过。
? “你比我想的年轻。”
  @bond dufu 6
  杜甫: 想？贾兄从前想过我？
  我: ……听人提过。
  : 他很高兴，又不好意思高兴，低头去翻本子。那一页是空白的。
? 弯腰系鞋带，系得很慢
  @bond dufu 5
  @heart jing 1
  @act me crouch 3
  : 我需要一点时间。
  : 他也蹲下来，拿袖子把我鞋面上的泥擦了。擦完才想起来，这样有点唐突。
@set c4_met_dufu
@novel 山门口的小桌后头坐着一个记账的人，三十四岁，瘦，袖口有墨。他说李白每喝到第七杯就讲起我，他一直以为我是个比喻。然后他告诉我鞋带散了。我书架上有他六个版本，没有一个版本提过这件事。
杜甫: 进去吧，都在堂上。
杜甫: 有件事先说一声。酒没了。
杜甫: 他还不知道。
@move dufu sd
@cam me near
: 他夹着本子先进去了。我回头看了一眼来路。
-> ch4_first_peel

## ch4_first_peel
@era 2026
@cam shimen wide
@wait 1200
: 两块大石头还在原处，拉了铁链子。链子上挂满了锁，锁上刻着人名。
: 石阶修过了，一级一级，一样高。
@goto kid kid_sign+0,0,.75 now
@pose kid crouch
@look kid kid_sign
@goto me desk_me
@prop yumi at corn/R model=yumi
@face corn me
@cam corn mid
卖玉米的: 玉米，十块。
@look corn me/F
@wait 500
@look corn me
卖玉米的: 你是演杜甫的？
我: ……不是。
@act corn point 1.6 at=shimen &
卖玉米的: 演李白的昨天中暑了。你要是替他，走后门，别走这儿。
@set c4_corn_met
@prop yumi off
@cam desk near
: 她的车就停在刚才那张小桌的地方。车上也摊着个本子，记到一半。
> “二十六根。一个没给钱。”
@cam kid mid
: 旁边立着块牌子：“门票六十。背出《将进酒》免票。”
@hand kid kid/H 1500 &
: 牌子底下蹲着个小孩，背到“岑夫子，丹丘生”，卡住了。
@look kid corn
小孩: 岑夫子是谁啊？
@cam corn mid
@face corn kid
卖玉米的: 背你的。不考这个。
@wait 1000
@look kid none
@pose kid idle
@goto kid kid now
@era 745
@cam me near
> 我知道他是谁。他就在里头，还没醉。
@peel on
@cam free

## ch4_dufu
@if flag.c4_parted
  : 路上没有人了。
@elif flag.one_more_day && !flag.c4_extra_done
  -> ch4_day_dufu
@elif flag.c4_morning
  -> ch4_shimen
@elif flag.c4_song
  -> ch4_night
@elif flag.c4_feast
  杜甫: 贾兄去看看他吧。我在这里，替你们看着灯。
@elif !flag.c4_met_libai
  杜甫: 太白兄在里头。你先进去，我想看看他认不认得出来。
  杜甫: 我押了十文，说他认得。
@elif flag.c4_grass1 && flag.c4_grass2 && flag.c4_grass3 && !flag.c4_draft_back
  -> ch4_draft_return
@elif flag.c4_corn=='bought'
  -> ch4_corn_give
@else
  -> ch4_dufu_chat
@end

## ch4_dufu_chat
@cam dufu~me near
@if !flag.c4_dufu1
  @set c4_dufu1
  杜甫: 立秋到今日，一共[[喝了四十一回|c_lidu_meet]]。其中他说“最后一杯”，二百零三次。
  我: 你劝过他吗？
  杜甫: 劝过。他说我说得对，为我说得对，喝一杯。
  ? “你怎么跟着他？”
    @bond dufu 3
    杜甫: 我三十四了，见过很多会作诗的人。
    杜甫: 他不是会作诗。他是走在路上，诗自己来撞他。
    杜甫|smile: 我就跟在后面，看看能不能也撞上一回。
  ? “账上还剩多少？”
    @bond dufu 2
    杜甫: 圣人[[赐的金子|c_cijin]]，他从长安出来，走到洛阳就散光了。
    @act dufu give &
    : 他把本子转过来。这一栏是“散”，这一栏是“还来”。
    > “还来”那一栏，干净得能当镜子。
@elif !flag.c4_draft_ask
  @set c4_draft_ask
  杜甫: 贾兄，有件小事……昨日起风，吹走了我几张纸。
  我: 诗稿？
  杜甫: 不算诗。是些……长短一样的句子。
  杜甫: 三张，往草坡那边吹的。别跟太白兄说。他若问，就说是账。
  ? “你怎么不给他看？”
    @bond dufu 2
    杜甫: 你会把自己种的菜，拿去给[[神农|d_shennong]]看吗？
  ? “找着了，我能看吗？”
    @bond dufu 2
    @act dufu write 2 &
    : 他把本子合上，又打开。
    杜甫: ……捡的时候，总要看清是不是纸。
@elif !flag.c4_draft_back && !flag.c4_grass1
  杜甫: 草坡那边。一共三张。
  杜甫: ……若是叫羊吃了，就算了。
@else
  杜甫: 贾兄方才走了四趟，三趟都在赶。
  @if flag.c3_met_wang
    > 去年也有人这么说我。他们俩要是坐一块儿，我就不用走路了。
  @end
@end
@cam free

// ───────── 二、李白 ─────────

## ch4_libai
@if !flag.c4_met_libai
  -> ch4_libai_meet
@elif flag.one_more_day && !flag.c4_extra_done
  -> ch4_day_libai
@elif flag.c4_morning
  -> ch4_shimen
@elif flag.c4_song
  @act me reach &
  : 他趴在桌上睡了，手里还握着杯子。我试着抽了一下，抽不动。
@elif flag.c4_feast
  -> ch4_terrace
@elif flag.c4_lamb && flag.c4_wine
  -> ch4_feast_ask
@else
  -> ch4_libai_chat
@end

## ch4_libai_meet
@goto libai sl now face=sl+0,0,-3
@pose libai idle
@prop hu at libai/R model=wjug_dao
@goto me seat_me
@cam table wide
: 堂上三个人。一个道士躺着。一个老实人端着杯子，正要说话。
@cam libai side
: 还有一个背对着门，拎着酒壶往下倒，一滴也没有。
@cam libai back
> ……他身上那件，是我的羽绒服。
@wait 1400
: 二十年了。颜色洗没了，拉链早坏了，换成一排布带子。
: 肩膀上补了一块绸子，绣着半只鹤。
@prop mao at libai/B model=feather
@face libai me
@prop hu at libai/R model=wjug
@prop mao to libai+.45,.05,.35 2400 arc=.12 &
@cam libai mid
@wait 500
: 他一转身，后背飘出两根毛。
@image luoyu
李白|surprise: ……
@wait 1200
@prop mao off
@act libai laugh 1.6 &
李白|laugh: 杜二！给钱！
@cam dufu near
@act dufu shake 1.2 &
杜甫|smile: 是我押的认得。该你给我。
李白: 那就记上！
@act dufu write 2.4 &
@goto me seat_me+0,0,-1.3 face=sl &
@goto libai seat_me+.1,0,-.2 face=me &
@cam libai~me mid
李白: 贾淳。你过来。站到亮的地方。
@goto libai seat_me+1,0,-1.2 speed=2.4
@goto libai seat_me+.1,0,-2.3 speed=2.4
@goto libai seat_me+-1,0,-1.4 speed=2.4
@face me sl
@goto libai seat_me+.1,0,-.35 speed=2.4 face=me &
@cam libai~me near
: 他绕着我走了一圈，像人家买马。
@hand libai me/H 1500 &
李白: 一条都没多。
我: 什么？
李白: 皱纹。
@wait 1000
? “你倒是多了几条。”
  @heart hao 1
  @bond libai 6
  李白|laugh: 多了七条！四条是圣人给的，两条是酒，一条是笑的！
? “衣服你一直穿着？”
  @heart qing 1
  @bond libai 7
  @if flag.c1_jacket=='care'
    李白: 你那年说，山上冷，你拿着。
    李白|serious: 我就想，什么时候不冷了，再还你。
  @else
    李白: 离宫那天也穿着。[[高力士|d_lishi]]摸了一把，问我是什么皮子。
    李白: 我说，云的。这个不赐，是我自己的。
  @end
? “酒没了。”
  @heart qi 1
  @bond libai 5
  : 满堂寂静。杜甫闭上了眼睛。
  李白|surprise: 二十年，你就练了这个本事？
@act libai point 1.4 at=yuandanqiu &
@cam yuandanqiu mid
李白: 躺着的是[[元丹丘|c_yuandanqiu]]，这山的主人。他是修道的，正在修躺着。
@cam yuandanqiu near
元丹丘: 失礼。起来一趟不容易。
@cam cenxun mid
@look libai cenxun
李白: 端着杯子的是[[岑勋|c_cenxun]]。岑夫子，把那杯喝了！
@cam cenxun near
@act cenxun toast 1.8 &
岑勋: 初次见面，幸会幸会，在下本不善饮，今日实在是——
李白: 他就是这样。那一杯端了一刻钟了。
@set c4_met_libai
@memo libai c4_jacket
@novel 李白四十五岁，穿着我二十年前落在庐山的那件羽绒服。拉链坏了，换成一排布带子，肩上补了块绸子，绣着半只鹤。他绕着我看了一圈，说一条都没多。说的是皱纹。他是去年春天离开长安的，史书上写“赐金放还”，四个字，很体面。金子已经散光了。
@look libai none
@goto libai sl face=yuandanqiu &
@cam table wide
李白: 贾淳说酒没了。丹丘，酒没了？
元丹丘: 窖里还有十二坛。
@cam dufu near
杜甫: 那是初三的数目。今日十九。
@goto libai sl face=table &
@wait 900
@goto libai sl face=table
@cam libai mid
@pose libai sit
@wait 500
@act libai give 2 &
@wait 500
@prop hu to sl+.55,.54,.95 900 arc=.02
: 他把空壶放回桌上，放得很慢，像放一个睡着的孩子。
李白|serious: 故人二十年来一回，没有酒，没有肉。
李白: 杜二，这一笔你别记。丢人。
杜甫: 沽酒的孩子就在门外，等着结上回的账。
元丹丘: 肉……我那丹炉，贾兄有空去看看。别声张。
@cam libai~me mid
@act libai point 1.6 &
李白: 贾淳，你去！离天黑还有三个时辰，不急！
@cam free

## ch4_libai_chat
@goto me sl+-1.1,0,.05 face=libai
@cam me~libai near
@if hour>0 && flag.c4_h_sword && !flag.c4_sword
  李白: 崖边那把剑？我的。
  @act libai standup 1 &
  李白: 走，我去跟它打个招呼。
  ? 陪他去（一个时辰）
    -> ch4_sword_go
  ? “先办酒肉。”
    李白: 对。它又不会走。
@elif !flag.c4_libai1
  @set c4_libai1
  @prop hu at libai/R model=wjug
  @pose me sit
  @hand libai libai/H 2600 &
  @wait 900
  : 他把空壶贴在耳朵上，摇了两下。
  @look libai me
  李白|serious: 你看我像不像丢了官的人？
  ? “像丢了官，还像捡了钱。”
    @bond libai 3
    @act libai laugh 1.6 &
    李白|laugh: 就是这个！杜二，记后头！
    @look libai dufu
    @cam dufu near
    @act dufu write 2 &
    @wait 1500
  ? “你难过吗？”
    @bond libai 3
    @heart qing 1
    @prop hu to sl+.55,.54,.95 420 arc=.04
    @look libai none
    @cam libai near
    李白: 我在长安写了三年牡丹。
    李白|serious: 牡丹很好看。可是贾淳，三年。
    @cam libai hands
    @prop bei at libai/R model=jiuzhan
    @hand libai libai/R L rub=.03 2600 &
    @wait 700
    : 他转了转空杯子。
    @cam me~libai near
    @prop bei off
    @look libai me
    李白: 肉呢？
  @prop hu at sl+.55,.54,.95 model=wjug
@elif flag.ww_friend=='friend' && !flag.c4_ask_ww
  @set c4_ask_ww
  @pose me sit
  @look libai me
  李白: 听说你去过王维的山。他跟你说什么了？
  我: 没说什么。
  李白: 没说了多久？
  我: 一下午。
  @cam libai near
  @act libai nod 1 &
  @wait 900
  @act libai nod 1 &
  李白|laugh: 那是真拿你当朋友！他冲我点头，点了三年！
@elif !flag.c4_libai2
  @set c4_libai2
  @pose me sit
  @look libai dufu
  @cam dufu mid
  @act dufu write 3 &
  @wait 900
  李白: 杜二这个人，好。就是太认真。
  @cam libai near
  李白: 我说我梦见[[骑鲸|d_qijing]]，他问我，鲸鱼什么价。
  @cam me~libai near
  我: 他很敬你。
  @look libai none
  李白|serious: 我知道。所以我每天早上起来，先想想今天别丢人。
  @look libai me
  李白|laugh: 一般想到中午。
@elif flag.told_line
  @pose me sit
  @look libai dufu
  @wait 500
  @look libai me
  @hand libai libai/H 1300 &
  李白: 庐山那句，我跟杜二说是天给的。你别拆我。
@else
  @pose me sit
  @look libai me
  李白: 庐山那晚你憋着一句话，憋得脸都红了。
  李白: 我那会儿就想，这个人，能交。
@end
@look libai none
@pose me idle
@cam free

// ───────── 三、肉 ─────────

## ch4_furnace
@goto me furnace+-1.3,0,0
@cam furnace mid
@if flag.c4_song
  : 炉子凉了。底下有一块烤焦的饼，丹丘给明天留的。
@elif flag.c4_lamb
  : 丹炉上刻着“九转还丹”。旁边有人用指甲补了两个字：“少盐”。
@elif !flag.c4_met_libai
  : 一座三尺高的铜丹炉，烧着火。闻着不像丹砂。
  > 像冬至。
@else
  -> ch4_furnace_open
@end
@cam free

## ch4_furnace_open
@goto yuandanqiu furnace+1.3,0,0 now
@pose yuandanqiu idle
@look yuandanqiu me
元丹丘|serious: 贾兄，此炉炼的是九转还丹，已经守了三天三夜。
: 炉盖一跳一跳的，从缝里往外冒白气。
> 花椒。葱。还有一点橘皮。
? “丹丘生，你这丹，几成熟了？”
  @heart qi 1
  元丹丘: ……七成。
  元丹丘: 筷子扎得透，还带点血丝。
? 拉开炉门
  @heart hao 1
  : 半只羊，端端正正坐在[[炼丹的炉子|c_liandan]]里，周围摆了一圈萝卜。
  元丹丘: 道家讲究[[清静无为|d_wuwei]]。它无为，我清静。
? “我什么都没闻见。”
  @heart qing 1
  @set c4_legme
  元丹丘|smile: 贾兄有道心。分你一条腿。
元丹丘: 前年真炼过一炉，黑乎乎一颗。太白要吃，我抢过来[[给了鸡|d_jiquan]]。
我: 鸡怎么样？
元丹丘: ……那天晚上我们吃的鸡。
@act me take &
: 他把一把破蒲扇塞给我，自己又找地方躺下了。
? 使劲扇
  @set c4_brow
  : 火一下子蹿到炉口。元丹丘的眉毛短了一截。
  元丹丘: ……无妨。修道之人，不在皮相。
? 慢慢扇，听着锅里的声音
  @heart jing 1
  : 汤从大滚变成小滚，咕嘟，咕嘟，间隔越来越匀。
  元丹丘|surprise: 贾兄从前是做什么的？
  我: 熬浆糊的。
@set c4_lamb
@item lamb 1
元丹丘: 端过去就说是山里捡的。杜二会问在哪儿捡的，你就说，丹炉里。
@move yuandanqiu sy_d
@if flag.c4_wine
  > 酒有了，肉有了。
@end

// ───────── 四、酒 ─────────

## ch4_boy
@if flag.c4_wine
  沽酒童子: 那匹马已经咬了我两口了。你跟李先生说，不退。
@elif !flag.c4_met_libai
  沽酒童子: 我等李先生结账。等了四天了。我把这儿的蚂蚁都认全了。
@else
  -> ch4_pawn
@end

## ch4_pawn
@goto me horse+-1.9,0,-.95
@cam wineboy~me near
沽酒童子: 先说好，不赊。
我: 我还没开口呢。
沽酒童子: 你从那个门里出来的。
? “拿东西换，行不行？”
  @heart qi 1
  沽酒童子: 上回他要拿一首诗换。
  沽酒童子: 诗我也收了，我娘拿去糊窗户了。
  > 李白的亲笔。糊窗户。我扶了一下驴车。
? “天下谁不认识李太白！”
  @heart hao 1
  沽酒童子: 认识。所以不赊。
@sfx horse_snort
@cam horse mid
@act horse toss &
: 棚里那匹马打了个响鼻。青白相间，鬃毛剪成五瓣，每瓣扎了绳。
沽酒童子: 那匹[[五花马|c_wuhuama]]倒是行。
@goto libai horse+-1.2,0,.3 now face=horse
@prop hu at libai/R model=wjug
@look libai me
@face me libai
@cam me~libai near
李白: 牵走！
@cam libai mid
: 李白不知什么时候站在后头，手里还拎着那只空壶。
@cam libai near
李白|serious: 马是天子赐的。天子都不要我了，我还留着他的马？
@cam libai~horse near
@hand horse libai/L chew &
@look libai horse
@wait 800
: 那马伸过头来，把他的袖子含在嘴里嚼。他让它嚼了一会儿。
@hand horse none
@look libai none
@goto libai horse+-2.1,0,.55 face=wineboy speed=1.1 &
@cam wineboy near
沽酒童子: 马，换九坛。
@cam libai near
李白|serious: 不够。故人二十年来一回。
@prop hu to libai+.42,.0,.05 500
@hand libai libai/B 1500 &
: 他低头看了看自己身上。
@cam me near
李白: ……这件，换多少？
? “别。这个你留着。”
  @set c4_coat keep
  @heart qing 1
  @bond libai 6
  @cam libai near
  李白: 本来就是你的。我替你穿了二十年。
  李白: 我拿你的衣裳，请你喝酒。你说这账，杜二怎么记？
? “当吧。冬天还早。”
  @set c4_coat sell
  @heart hao 1
  @bond libai 4
  @cam libai near
  李白|laugh: 听听！这才是它的主人！
? “你问问他，识不识货。”
  @set c4_coat boast
  @heart qi 1
  @bond libai 4
  @cam libai near
  李白: 对！小子，你摸摸，这是什么？
@goto wineboy libai+.1,0,.72 now face=libai
@cam wineboy~libai hands
: 童子上手捏了捏，又凑近闻了闻。
沽酒童子: 鸭毛。
@cam libai~wineboy near
李白|surprise: 鹤！
沽酒童子: 鸭。我家养鸭。
李白: 天上的鸭！
沽酒童子: 两坛。
@cam libai low
李白|serious: 小子，你听着。这领裘，值千金。
@cam wineboy near
沽酒童子: 三坛。
@cam libai near
李白: 成交。
> 反季清仓，三百九十九，包邮。换算下来，他亏得不算厉害。
@set c4_wine
@codex c_qiu
@item newwine 12
@act libai wipe 1.6 &
@wait 700
@cam wineboy near
@act wineboy think 2 &
@wait 900
@wear libai libai_mid
@prop qiu at libai/L model=downvest
@hand libai libai+-.2,1.22,.4 L rub=.05 stay 1200 &
@look libai libai/L
@cam libai mid
: 他脱得很慢。脱下来抖了抖，飘出一根毛，他伸手接住了。
@cam libai near
李白: 对了，里头有你一样东西。
@hand libai libai/L R 1100
@prop slip at libai/R model=receipt scale=1.25
@hand libai libai+.1,1.18,.36 R stay 1200 &
@look libai libai/R
@cam libai near
: 他从内兜里摸出一张纸片，巴掌长，两指宽，叠得四四方方。折痕都快断了。
@item receipt 1
@cam libai near
李白|serious: 起先上头有字，小得很，横着的。一年比一年淡。
李白|serious: 等我想着该抄下来，已经没有了。
@goto me libai d=.85 face=libai
@look libai me
@act me take 1.3 &
@prop slip to me/R 320 arc=.03
@hand libai none
@hand me me+.08,1.2,.34 R stay 900 &
@look me me/R
@cam me near
: 是张超市小票。热敏纸，放久了就会褪成白的。
@cam libai~me near
李白|serious: 写的什么？要紧吗？
? “牛奶，面包，一包猫粮。”
  @set c4_slip milk
  @heart qi 1
  李白|serious: ……二十年，我以为是天书。
  李白|laugh: 好。好！神仙也喂猫！
? “我也忘了。”
  @set c4_slip forgot
  @heart jing 1
  李白: 忘了好。那它就什么都可以是。
? “要紧。你替我收着，就要紧。”
  @set c4_slip keep
  @heart qing 1
  @bond libai 3
  : 他把那根鸭毛别在了自己衣带上。
@prop slip off
@hand me none
@look me none
@look libai none
@novel 李白拿那匹五花马换了九坛酒，又拿我的羽绒服换了三坛。他坚持说那是千金裘，卖酒的孩子坚持说那是鸭。脱下来之前，他从内兜里掏出一张纸还给我，二十年，叠得方方正正。那是一张超市小票，字早就褪光了，他一直以为上头写着什么要紧的话。
@prop qiu to wineboy/R 420 arc=.05
@hand libai none
@cam wineboy~libai near
沽酒童子: 十二坛。这匹马叫什么？
李白: 你问它。
@cam horse mid
: 他说完就往堂上走。那匹马跟了两步，让缰绳拽住了。
@move libai sl &
@prop hu off
@wait 1200
@if flag.c4_lamb
  > 酒有了，肉有了。
@end
@cam free

// ───────── 五、三个时辰 ─────────

## ch4_cenxun
@cam cenxun~me near
@if flag.c4_song
  岑勋: 贾兄，我方才那句客气话，还没说完……
@elif flag.c4_cen_heard
  岑勋|smile: 我今日已经说完了。往后就只喝酒了。
@elif hour<1
  岑勋: 贾兄，在下敬你，实不相瞒——
  : 那边喊开席了。
@else
  @act cenxun toast 1.8 &
  岑勋: 贾兄，在下敬你——实不相瞒，我——
  @cam yuandanqiu~cenxun near
  元丹丘: 岑夫子，你压着我袖子了。
  @look cenxun yuandanqiu
  @hand cenxun yuandanqiu/B L 1100 &
  @wait 500
  岑勋: ……失礼。
  @look cenxun me
  ? 坐下，听他把话说完（一个时辰）
    -> ch4_cen_hear
  ? “你先喝，我待会儿来。”
    @cam cenxun near
    岑勋: 好，好。我等着。
    > 他真的端着杯子等。
@end
@look cenxun none
@cam free

## ch4_cen_hear
@hour 1
@set c4_cen_heard
@goto me sc+-1,0,.5 face=cenxun
@pose me sit
@cam me~cenxun near
@look cenxun me
岑勋: 实不相瞒，我并不会喝酒。
@cam cenxun near
@look cenxun yuandanqiu
@wait 800
@look cenxun libai
@wait 800
: 我等着。他也等着，才发现没有人打断他。
@look cenxun me
岑勋|surprise: ……还可以往下说？
@act me nod 1 &
我: 你说。
@look cenxun yuandanqiu
岑勋: 我是来看丹丘的。说好住三天。
@look cenxun me
岑勋: 那是六月里的事。
@cam me~cenxun near
@act cenxun toast 1.4 &
岑勋: 每回收拾好包袱，太白兄就说，喝完这杯再走。我从来没喝完过。
? “你可以偷偷走。”
  @look cenxun shimen
  岑勋: 走过一回。走到石门，听见里头在笑。
  @look cenxun me
  岑勋: 我就想，笑什么呢？回来一问，忘了。
? “其实你挺高兴的。”
  @heart qing 1
  @look cenxun cenxun+0,.3,.6
  @wait 700
  : 他想了想，脸红了，不是酒。
@cam cenxun near
@look cenxun cenxun+0,.3,.6
岑勋: 我在家里，没有人等我把话说完。
@look cenxun libai
岑勋: 在这儿也没有。但在这儿热闹。
@look cenxun me
岑勋: 石头上有我刻的字，贾兄看见没有？走不成一回，刻一道。
岑勋|smile: 我说完了。
@cam cenxun near
@act cenxun drink 1.8
@act cenxun cough &
: 他把那杯端了一上午的酒喝了，呛得直咳。
@look cenxun none
@memo cenxun c4_cen
@road c4_cen
@novel 岑勋是来看朋友的，说好住三天，住到了秋天。每回要走，李白就叫他喝完这杯。他的客气话从来说不到第三句。我那天坐下来听他说完了，也就一盏茶的工夫。说完他自己都有点不习惯。
@pose me idle

## ch4_danqiu
@if !flag.c4_song
  @goto me sy_d+1.05,0,-.1 face=yuandanqiu
  @pose me sit
@end
@cam yuandanqiu~me near
@if flag.c4_song
  元丹丘: 别动我。我在炼。
@elif flag.leave_corner=='fix'
  元丹丘: 我躺过了。四个人，还能翻身。
@elif flag.leave_corner=='board'
  元丹丘: 牌子挂上了，心里就踏实了。跟修好了一样。
@elif flag.c4_brow && !flag.c4_brow2
  @set c4_brow2
  @pose yuandanqiu sit
  @look yuandanqiu me
  @hand yuandanqiu yuandanqiu/H 2200 &
  @wait 600
  元丹丘: 你看我这眉毛，像不像真人？
  我: 像少了半个。
  @look yuandanqiu none
  @pose yuandanqiu lie
@elif !flag.c4_dan1
  @set c4_dan1
  元丹丘: 太白说你不会老。
  @pose yuandanqiu sit
  @look yuandanqiu me
  @wait 700
  元丹丘: 我修了二十年，就想知道这个。你怎么弄的？
  ? “多睡觉。”
    元丹丘|smile: 我就知道！路子是对的！
    @look yuandanqiu none
    @pose yuandanqiu lie
    @emote yuandanqiu 闭眼
    @wait 900
  ? “说实话，我也没觉得占了便宜。”
    @heart jing 1
    @look yuandanqiu none
    @pose yuandanqiu lie
    @wait 600
    元丹丘: ……那算了。那我还是躺着。
@else
  元丹丘: 那露台原来能躺四个人。去年塌了一角，现在躺三个半。
  元丹丘: 我一直想修。一直。
@end
@pose me idle
@cam free

## ch4_corner
@goto me corner
@cam corner mid
@if flag.leave_corner=='fix'
  : 石头垫得很丑，但是稳。我踩了踩。
@elif flag.leave_corner=='board'
  : 木牌在风里翻来翻去。背面还有字：“醉与死不同。甫。”
  : 底下是另一个人的笔迹：“差不多。白。”
@elif flag.c4_parted || !flag.c4_met_libai
  : 露台塌了一角，底下就是河。
@else
  : 露台塌了一角，拿草绳拦着。底下空的，河在很远的地方响。
  ? 搬石头，把它垫起来（一个时辰） {if hour>0}
    -> ch4_corner_fix
  ? 写块牌子，拦一拦
    -> ch4_corner_board
  ? 先不管
    > 塌都塌了一年了。
@end
@cam free

## ch4_corner_fix
@hour 1
@set leave_corner fix
@set c4_fresh corner
@goto yuandanqiu corner+-1.4,0,0 now
@pose yuandanqiu idle
: 我搬了七块石头。元丹丘在旁边指点，躺着指点。
元丹丘: 往左。左边那块再高一点。
我: 你来？
元丹丘: 我在看水平。
@sfx dig
: 最后一块塞进去，栏杆不晃了。底下那块石头歪着，露出半边。
元丹丘: 好手艺。能用几年？
> 我没学过这个。我只会补纸。
@memo yuandanqiu c4_fix
@road c4_fix
@move yuandanqiu sy_d

## ch4_corner_board
@set leave_corner board
@set c4_fresh corner
: 我找杜甫借了笔，写了块木牌，挂在草绳上：“此处可死”。
: 走开没多远，听见有人笑。回头一看，李白拿朱笔把“死”划了，改成“醉”。
@road c4_board

## ch4_grass_a
@goto me grass1
@if flag.c4_grass1
  : 草里只有草。
@elif !flag.c4_draft_ask
  @act me pickup &
  : 草里压着一张纸，写满了字。我正要捡，风翻了个面，又压回去了。
  > 不知是谁的。先问问。
@elif hour<1
  : 天要黑了，草里什么也看不清。
@else
  ? 往坡上找（一个时辰）
    @hour 1
    @set c4_grass1
    @act me crouch 2
    @cam me near
    : 第一张卡在草根里。字很小，写得用力，纸背都凸出来了。
    : “会当凌绝顶，一览众山小。”
    > 他管这个叫长短一样的句子。
    : 旁边有行小注：“第二字太响？再想。”
    > 别想了。求你。
  ? 等会儿再来
    : 风把那一片草按下去，又放开。
@end
@cam free

## ch4_grass_b
@goto me grass2
@if flag.c4_grass2
  : 草被压平了一块，看样子有人在这儿躺过。两个人。
@elif !flag.c4_grass1
  : 一只蚂蚱停在草尖上，底下好像压着点白的。
@else
  @set c4_grass2
  @act me crouch 2
  : 第二张被一只蚂蚱占着。写的是一匹马。
  : “所向无空阔，真堪托死生。”
  : 反面记着：“马料，十五文。”
@end

## ch4_grass_c
@goto me grass3
@if flag.c4_grass3
  : 从这儿能听见李白在堂上大声说话。听不清，但能听出他很高兴。
@elif !flag.c4_grass1
  : 再往前就是崖。有丛草悬在外头，挂着点白的。
@else
  @set c4_grass3
  @cam me near
  : 第三张挂在崖边。题目是[[“赠李白”|c4_zenglibai]]。
  : “痛饮狂歌空度日，飞扬跋扈为谁雄。”
  > 你这样喝，这样唱，日子就这么过去了。你这么张狂，是给谁看呢。
  > 整个大唐都在夸他。只有一个记账的，替他难过。
  : 纸角画了个很小的酒杯，又涂掉了。
  @cam free
@end

## ch4_draft_return
@cam dufu~me near
@act me give &
@act dufu take &
: 我把三张纸给他。他接过去先数，再看，最后才看我。
杜甫: 贾兄看了？
? “看了。你这不是长短一样的句子。”
  @bond dufu 6
  @heart qing 1
  @act dufu write 2.4 &
  : 他把纸在膝盖上抹平，抹了好几遍。纸早就平了。
  杜甫: ……头一个这么说的。
? “第一张，别改。”
  @bond dufu 6
  @heart hao 1
  杜甫: 第二个字——
  我: 不响。正好。
  杜甫: 贾兄不是说不懂诗？
  我: 我懂纸。写成这样的纸，都会留很久。
  > 这话有一半是骗他的。纸不挑诗。但这张真留下来了。
: 他拿着第三张，往李白那边看了一眼，又低下头。
? “现在就给他看。”
  @bond dufu 3
  @pose dufu idle
  @look dufu libai
  : 他站起来，往李白那边走了几步，听见他在大笑，又走回来。
  杜甫: 他今日高兴。改日吧。
  我: 改日是哪日？
  杜甫: ……贾兄总能再见着他的，是不是？
? “先收着。”
  @bond dufu 5
  @act dufu nod &
  : 他点点头，把第三张折起来。
杜甫: 那请贾兄替我收着。贾兄不老，比我收得久。
杜甫: 哪天他不热闹了，再给他看。
@set c4_draft_back
@set dufu_draft
@item dufu_poem 1
@memo dufu c4_draft
@road c4_draft
@novel 我替杜甫找回了三张被风吹走的纸。他管它们叫“长短一样的句子”，不肯叫诗。一张写山，一张写马，第三张写李白：痛饮狂歌空度日，飞扬跋扈为谁雄。他叫我收着，说我不老，比他收得久。我把它和那张褪白的小票放在了一处。
@cam free

## ch4_h_sword
@goto me pine
@cam pine mid
@if flag.c4_sword
  : 剑还在。剑穗在风里转。它打算一直等。
@else
  @set c4_h_sword
  : 崖边一棵歪松，树身上钉着一把剑，进去半尺。
  : 树皮上刻着：“待我来取。白。”
  > 下头还有一行小的，字迹认真：“已等四十七日。甫记。”
@end
@cam free

## ch4_sword_go
@hour 1
@set c4_sword
@goto me pine+-1.4,0,0 now
@goto libai pine+1,0,0 now
@look libai me
@cam pine wide
@act libai draw &
: 他握住剑柄，脚蹬着树，往外拔。松针落了我们一头。
李白|serious: ……它不肯。
李白|serious: 十五岁学的剑。从前真[[杀过人|c_renxia]]。
: 他说这话的时候没有笑。然后又笑了。
李白|laugh: 也可能没有！我喝多了，跟谁都这么说！
: 剑身上映着一条河，弯弯曲曲的，在动。
@image changjian
@heart hao 1
@bond libai 4
李白: 钉上去那天，我说，等有用得着我的地方，我来拿。
李白|serious: 四十七天了。
我: 再等等？
李白|serious: 让它等。树比我有耐心。
@memo libai c4_sword
@road c4_sword
@move libai sl
@cam free

## ch4_shimen_look
@goto me shimen
@if !flag.c4_h_shimen
  @set c4_h_shimen
  @cam shimen mid
  : 石头上有不少人刻字，都是“某某到此”。
  : 有一处刻的是：“某某没走成”。底下五道。
  : 右边那块石头裂了条缝，一只手刚伸得进去。凉的，深得很。
@else
  : 风从两块石头中间过，声音有点像人吸气。
@end
@cam free

## ch4_got_huanghe
@cam river wide hold
: 河从天边直接掉下来，黄的，不带一点商量。
@look me river
@cam me near
@fx breath me/H 1.2
@plate c4_river
: 我站的地方很高，可是风把水汽吹到了我脸上。
> 地图上没有它。去他的地图。
@look me none
@cam free

## ch4_got_qiufeng
: 风从坡底下上来，草一层一层地趴下，又一层一层地起来。

// ───────── 六、二〇二六 ─────────

## ch4_see
@set c4_fresh none
-> ch4_o_tai

## ch4_o_corn
@goto me desk_me
@cam corn~me near
@if flag.c4_parted
  -> ch4_o_last
@elif !flag.c4_corn
  卖玉米的: 又是你。绕了一圈，没进去？
  ? 买一根
    @set c4_corn bought
    @prop sj at me/R model=phone_on
    : 我扫了码。手机跳了一下，15% 变成 14%。
    @prop sj off
    @prop yumi at corn/R model=yumi
    @prop yumi to me/R 380 arc=.03
    卖玉米的: 趁热。甜的。
    @look corn desk
    @hand corn ben26 R rub=.03 1800 &
    @cam desk near
    : 她在本子上划了一道。二十七。
    @look me me/R
    @cam me near
    > 唐朝没有这个。还差八百多年。
    @look me none
    @look corn none
    @prop yumi off
  ? “你天天记账？”
    @set c4_corn_book
    @hand corn ben26 L stay &
    卖玉米的: 不记，晚上不知道这一天去哪儿了。
    > 这话我听着耳熟。
@elif flag.c4_corn=='given'
  卖玉米的: 你那根呢？吃完了？
  我: 送人了。
  卖玉米的: 他爱吃不？
  @act corn laugh 1.6 &
  我: 他数了数有几行。
@else
  卖玉米的: 吃啊。凉了就硬了。
@end
@cam free

## ch4_corn_give
@set c4_corn given
@cam dufu~me near
我: 杜二，这个给你。
@act dufu take &
: 他双手接过去，前后看了看，又竖起来看。
杜甫|surprise: 这是……庄稼？
我: 路上捡的。能吃。
@act dufu write 2.4 &
: 他没有吃。他先数了数，横着数一遍，竖着数一遍。
杜甫: 粒如齿，排得甚齐。贾兄家乡的人，种地也这样规矩？
杜甫: 这一笔，记在哪一栏呢。
: 他想了很久，记在了“还来”那一栏。那一栏，头一回有了字。
@bond dufu 4
@heart qi 1
@memo dufu c4_corn
@road c4_corn
@cam free

## ch4_o_kid
@goto me kid+1.5,0,0
@cam kid~me near
@if flag.c4_parted
  -> ch4_o_last
@elif !flag.c4_kid1
  @set c4_kid1
  小孩: 与尔同销……万古愁。
  我: 背完了？
  小孩: 背完了。愁是啥？
  ? “就是作业。”
    @heart qi 1
    小孩: 哦。
    小孩: 那万古……是得写到什么时候啊。
  ? “我也说不好。你先背着。”
    @heart jing 1
    小孩: 老师也这么说。
@else
  小孩: 你别挡着，我看不见牌子了。
@end
@cam free

## ch4_o_shimen
@goto me shimen
@if flag.c4_parted
  -> ch4_o_last
@else
  @cam shimen mid
  @if flag.c4_extra_done
    : “某某没走成。”底下六道。
  @else
    : “某某没走成。”底下五道。
  @end
  : 旁边有块牌子：“古代计数符号，含义待考。”
@end
@cam free

## ch4_o_stele
@goto me stele+-1.6,0,0
@cam stele wide
: 堂没有了。平台上立着块两人高的石碑，刻着《将进酒》，金粉是今年新描的。
: 碑前五只石头杯子，每只有脸盆大。有个人坐在“岑夫子”里头照相。
: 牌子上写：“岑夫子、丹丘生，李白友人，生平不详。”
@if flag.c4_corn=='given'
  : 边上还有一块小的：“杜甫佚句‘粒如齿，排得甚齐’，学者疑为咏石榴。”
  > ……我对不起学者。
@else
  > 碑上刻的是通行的本子。[[敦煌那份抄本|c_qiangjinjiu]]，有好几个字不一样。
@end
@cam free

## ch4_o_furnace
@goto me furnace+-1.3,0,0
@cam furnace mid
: 玻璃罩子里，一截发绿的铜炉脚。
: “唐代炼丹遗址。炉内残留物经检测，为羊油。用途不明，或与祭祀有关。”
> 我笑得太响，保安看了我两眼。
@heart qi 1
@cam free

## ch4_o_pine
@goto me pine
@cam pine mid
: 一棵很老的松树，底下撑着三根铁管子。树身上鼓着个大疙瘩。
: 牌子上写：“雷击痕。”
@if flag.c4_h_sword
  @act me reach &
  : 我凑近了看。疙瘩当中露着一点铁，锈得跟树皮一个颜色。
  > 树把它长进去了。
  > 待我来取。
@else
  : 疙瘩当中露着一点铁。大概是谁钉的钉子。
@end
@cam free

## ch4_o_monk
@cam door26 wide
@if !flag.c4_o_monk
  @set c4_o_monk
  @act monk26 push &
  : 他举着手，比划一下推，又比划一下敲。
  我: 师父，写着推呢。
  和尚: 这个字，是谁定的？
  我: 物业。
  @act monk26 nod &
  : 他点点头，像是记下了一个人的名字。
  @lead tuiqiao
@else
  和尚: 你先请。我再想想。
@end
@cam free

## ch4_o_tai
@goto me ter_me
@cam terrace wide
@if flag.leave_corner=='fix'
  : 观景台，不锈钢栏杆。最外头一角没有铺木板，罩着玻璃，底下一块歪石头。
  : “唐代垫石。做工粗糙，疑为游人所为。”
  > 我站在自己的手艺前头，没好意思照相。
@elif flag.leave_corner=='board'
  : 观景台缺了一角，拿铁链拦着。牌子上写：“危险，请勿靠近”。
  : “危险”两个字叫人拿钥匙划了，改成“醉”。
  > 一千多年，没有一个人想起来修。改字的倒是没断过。
@else
  : 观景台，不锈钢栏杆，投币的望远镜。塌了一角，围着绳子。
@end
@if !flag.c4_o_river
  @set c4_o_river
  @look me river
  : 我往下看。没有河。
  : 一片麦地，一条高速公路，再远是灰的。喇叭里说：“诗人在此运用了夸张。”
  > 地图是对的。
  @cam door26 wide
  : 身后是游客中心，玻璃门上贴着个“推”字。
  : 一个和尚站在门口，举着手，不敲，也不推。
  : 保安朝他喊：“师父，往里推！……师父？”
  @lead tuiqiao
@else
  : 高速公路上有辆车，走得很慢。没有河。
@end
@cam free

// ───────── 七、开席 ─────────

## ch4_hall
@if flag.one_more_day && !flag.c4_extra_done
  -> ch4_leg
@elif flag.c4_morning && !flag.c4_leg
  @set c4_leg
  @know c4_leg
  @goto cat sl+1.2,0,2.85 now
  @cam table mid
  : 杯盘都没有收。当中扣着一只大碗，猫坐在碗跟前。
  : 我掀开一条缝。一条羊腿。碗底压着张条子：“余一腿。防猫。”
  @cam free
@elif flag.c4_morning
  : 猫还在等那只碗自己掀开。
@elif flag.c4_song
  -> ch4_night
@elif flag.c4_feast
  : 席上只剩骨头和岑勋。
@elif flag.c4_lamb && flag.c4_wine
  -> ch4_feast_ask
@elif flag.c4_met_libai
  : 五副碗筷摆好了，都是空的。杜甫连骨碟都摆了。
@else
  : 堂上很吵。
@end

## ch4_feast_ask
@if hour>0
  @cam table wide
  李白: 贾淳！酒到了！肉也到了！
  ? “开席！”
    -> ch4_feast
  ? “等一等。天还没黑。”
    李白: 天黑是天的事！……行，等你。
    @cam free
@else
  -> ch4_feast
@end

## ch4_feast
@set c4_feast
@peel off
@fade black 700
@time dusk
@goto me seat_me now
@pose me sit
@goto libai sl now
@pose libai sit
@goto dufu sd now
@pose dufu write
@goto cenxun sc now
@goto yuandanqiu sy now
@pose yuandanqiu sit
@fade clear 900
@cam table wide
@item lamb -1
@item newwine -12
: 十二坛酒，半只羊，五个人。
@sfx pour
李白|laugh: 倒！都倒！从故人开始倒！
岑勋: 诸位，今日良辰，在下也想先说两——
@cam libai~cenxun mid
@look libai cenxun
李白: 岑夫子！
@look cenxun libai
岑勋: ……句。
@look libai table_mid
@look cenxun table_mid
@wait 700
@look libai cenxun
@look cenxun libai
@wait 700
@if flag.c4_cen_heard
  我: 让他说完。
  : 满桌人都看着岑勋。他张了张嘴。
  岑勋: ……忘了。喝吧。
@end
@look libai none
@look cenxun none
@cam dufu near
杜甫: 裘一领。这个怎么记？
@cam libai~dufu mid
李白: 千金！
杜甫: 换了三坛。
李白: 记千金！
? “记千金吧。”
  @set c4_ledger gold
  @bond libai 4
  @heart hao 1
  @cam dufu hands
  @act dufu write 2 &
  : 他写了“千金”，又在旁边点了极小的一点。芝麻那么大。
  > 我后来懂了，那是他的记号：此处存疑。
? “如实记。”
  @bond dufu 4
  @heart jing 1
  @cam libai near
  李白|sad: 贾淳！
  @cam dufu near
  @act dufu write 2 &
  杜甫: 那写“值千金，换三坛”。都是真的。
@cam table mid
@if flag.told_yong=='yes'
  李白: 庐山那年你说，往后有人来请我，要请三回。
  李白: 圣人请了一回。还差两回。
  我: ……我说的不是圣人。
  : 他看了看我，没有再问，把杯子举起来了。
@elif flag.told_yong=='hint'
  李白: 你教过我，拿不准的时候，看看鞋朝哪边。
  李白: 出宫那天我看了。朝外。
@elif flag.told_yong=='no'
  李白|serious: 庐山那回你有句话没说。憋了二十年，还没熟？
  我: 没熟。
  李白: 那就再焖着。
@end
@if flag.my_verse
  李白: 对了。“{verse}”，这一句是你的吧？
  我: 你怎么知道？
  李白: 贺监走前抄给我的。我拿它下了三个月的酒。
@end
@if flag.verse_ch2_mis
  杜甫: 太白兄路上老念一句，“{f:verse_ch2_mis}”。他说，是影子写的。
  杜甫: 我翻了三个月的集子，没查到影子这个人。
  李白|laugh: 查不到就对了！
  @if flag.verse_ch2_off
    杜甫: 贾兄方才皱了一下眉。是哪个字？
    我: “{f:verse_ch2_best}”。
    @act dufu write 2.2 &
    : 他当场掏出本子，把那个字改了。改完，吹了吹。
  @end
@end
李白: 贾兄，斗一场？写不出好的，罚三杯。
? 来。
  @duel libai
  @cam table wide
  @if result=='win'
    @set c4_duel win
    @bond libai 6
    @heart hao 1
    : 堂上没有人说话。岑勋的杯子歪了，酒流到膝盖上，他没发现。
    @cam libai near
    李白|laugh: 好！我输了！杜二，记上，李白输了！
    杜甫: 记哪一栏？
    李白: 收入！
  @else
    @set c4_duel lose
    @bond libai 4
    李白|laugh: 罚！三杯！
    : 我喝了三杯。他陪了三杯，说是怕我一个人喝着闷。
  @end
? 今天喝酒，不写。
  李白: 那就喝！
李白: 光喝没意思。杯子传着走，踩着拍子，谁手里也不许停！
元丹丘: 停了呢？
李白: 停了就喝！
岑勋: 那……不停呢？
李白: 不停也喝！
-> ch4_pass

## ch4_pass
@mode beimoting
@image chuanbei
@cam table wide
@if result=='flow' || result=='win'
  @bond libai 5
  @set c4_flow
@else
  : 地上洒了一半。猫舔了一口，走路成了斜的。
@end
: 先是元丹丘不接了。然后是岑勋。杜甫的头点了两点，笔还拿着。
: 杯子只在我和李白之间走。
@cam me~libai near
@pass bei me libai model=jiuzhan
@hand libai none
@look libai libai+-.05,.62,.42
@cam sl bei hold
@plate c4_cup
: 又到他手里。他接过去，没有再传。
@wait 1600
: 拍子停了。
@wait 1000
@look libai none
@hand libai none
李白: ……今天这杯子，走得真快。
@pose libai idle
@cam table wide
@goto libai terrace speed=1.4 &
: 他站起来，出去了。
@novel 我们把一只杯子传了一晚上。规矩是不许停。起先五个人，人人都在喊，喊得房梁上往下掉灰。后来睡了一个，又睡了一个，杯子到我手里的次数越来越多。最后它停在李白那里。没有人喊停，也没有人罚他。
@goto libai terrace now
@pose libai sit
@pose cenxun sleep
@pose yuandanqiu sleep
@pose me idle
@time sunset
@cam dufu near
杜甫: 去露台了。他每回都是这样，最热闹的时候，出去一会儿。
杜甫: 我一般不跟过去。
杜甫: 但今日贾兄在。
@cam free

// ───────── 八、露台 ─────────

## ch4_terrace
@music none
@prop bei at libai/R model=jiuzhan
@goto me terrace+1.15,0,-.1 face=river
@cam terrace wide
@wait 1200
: 露台下面就是河。他坐在最边上，身上只剩一件单衣。
@if flag.leave_corner=='fix'
  @look libai corner
  李白: 坐。这一角谁修的？真丑。……真稳。
@else
  @look libai me
  李白: 坐。小心那一角，塌的。
@end
@pose me sit
@look libai none
@cam libai~me near
@act libai shiver 2.2 &
李白|serious: 冷了。二十年没觉得秋天冷。
@if flag.c4_coat=='keep'
  李白: 你说留着，我没听。……你别得意。
@elif flag.c4_coat=='sell'
  李白: “冬天还早。”谁说的？
  我: 我说的。
@end
@look me libai
我: 去要回来？
@act libai shake 1.2 &
李白: 不要。当了就是当了。
@prop bfb at libai/H model=baifa_bin
@cam terrace bin hold
@fx leaf terrace+.2,.9,.4 .5
: 风把他的鬓角掀起来。里头有一根白的。
@look libai me
@hand libai libai/H L 1500 &
李白|serious: 看见了？
@look libai table
李白|serious: 子美上个月就看见了。他没说。他那个人，不说的时候，脸上写得最清楚。
@look libai me
@cam libai~me near
李白: 你给我拔了。
? 拔掉它
  @set c4_hair pulled
  @heart qing 1
  @bond libai 3
  @hand me libai/H 1500 &
  @wait 1100
  @prop bfb off
  @prop bf at me/R model=baifa_si
  @hand me libai+.2,.8,.5 700 &
  @hand libai me/R L 700
  @prop bf to libai/L 260
  @hand me none
  @face libai river
  @hand libai libai+.14,.98,.46 L stay
  @look libai libai+.14,1.02,.6
  @cam terrace fa hold
  @plate c4_hair
  : 很细，很轻。他接过去，对着太阳看。
  李白: 早上还是黑的。
  @hand libai none
  @prop bf off
? “留着吧。就一根。”
  @set c4_hair kept
  @heart jing 1
  @bond libai 3
  @hand libai libai/H L stay
  @cam terrace bin hold
  李白|serious: 就一根？
  李白|serious: 雪也是从一片开始下的。
@image baifa
@memo libai c4_hair
@hand libai none
@look libai none
@look me none
@cam me~libai near
李白: 头一回见你，我二十五。第二回，四十三。今天四十五。
李白: 我起先当你是仙人。
@look me libai
我: 后来呢？
@look libai me
@cam libai~me near
李白: 后来看你啃羊腿。不像。
@look libai river
李白|serious: 你来一阵，走一阵。每回看我，都像在看一样快要没有的东西。
@cam libai near
@look libai me
李白|serious: 贾淳。你知道后来的事，是不是？
@cam terrace wide
@wait 1000
> 河在下面响。
? 把知道的，都告诉他
  @set truth told
  @bond libai 10
  @heart hao 1
  -> ch4_truth_told
? “你的诗，都在。”只说这一句
  @set truth half
  @bond libai 8
  @heart qing 1
  -> ch4_truth_half
? “不知道。”
  @set truth hidden
  @bond libai 5
  @heart jing 1
  -> ch4_truth_hidden

## ch4_truth_told
@road c4_truth
@cam libai~me near
@look libai none
@look me river
我: 再过十年，会有一场大乱。从北边来。洛阳先丢，然后是长安。
@cam libai near
李白|serious: 死人吗。
我: 死人。
@look libai me
李白|serious: 多少。
@cam me near
@look me me+0,.3,.7
> 史书上有数字。户部的册子，前后差了三千多万。我张了两次嘴。
我: ……很多。
@cam libai~me near
李白|serious: 拦得住吗？
@act me shake 1.2 &
我: 拦不住。我想过。
@prop bei to terrace+.55,.01,.35 240 arc=.03
@look libai table
@cam libai~me mid
@pose libai idle
@wait 300
李白|serious: 我可以上书——
@wait 700
@pose libai sit
@look libai none
: 他自己停住了。去年春天，他刚从那扇门里被客客气气地请出来。
@look libai me
李白|serious: 那你今晚还喝得下？
@cam me near
@prop bei to me/R 320 arc=.04
@act me drink 1.8
我: 所以我今晚才喝。
@cam libai near
@look libai table
李白|serious: 别告诉子美。他会去算的。
@wait 600
@look libai none
李白|serious: 他会一个一个地算。
@novel 我全说了。十年以后，从北边来，洛阳，长安。他问死人吗，我说死人，他问多少，我说很多。我没敢说数字。他想上书，话说一半自己停住了，因为他去年刚被请出来。后来他叫我别告诉杜甫。他说，他会一个一个地算。
-> ch4_remember

## ch4_truth_half
@cam libai~me near
@look me libai
我: 你的诗，都在。
@look libai me
李白|serious: 都在？
我: 都在。
> 其实只剩十分之一。我做这一行的，我比谁都清楚。
@cam libai near
@look libai none
@act libai drink 1.8 &
: 他没有马上高兴。他把这两个字放在嘴里，像尝一口酒。
李白|serious: 你说的是诗在。
@look libai me
李白|smile: 没说人。
@look me me+0,.3,.7
我: ……
@cam libai~me near
李白|serious: 行了。你这个人，不会只撒一半的谎。
@hand libai me/B 1500 &
: 他拍了拍我的背，倒像是在安慰我。
@novel 我只说了一句：你的诗都在。他听完没有马上高兴，说，你说的是诗在，没说人。我接不上话，他反过来拍了拍我的背。其实我连那一句也没说老实。他的诗，后来十成里只剩一成。我是修书的，这个数我记得比自己的生日还牢。
-> ch4_remember

## ch4_truth_hidden
@cam libai~me near
@look me me+-.15,.4,.35
@look libai me
李白|serious: 贾淳。
李白|serious: 你一说谎，就看自己的手。
@cam me near
@hand me me/F 2600 &
@wait 500
: 我把手放到了膝盖底下。
@cam libai~me near
@look me libai
李白|laugh: 庐山那回就这样！
@look libai none
李白|serious: 好。你不说，就是不好。不好的事，早一天知道，就多难受一天。
李白|serious: 你替我省了好些天。
@novel 他问我知不知道后来的事，我说不知道。他说，你一说谎就看自己的手。我把手藏起来，已经晚了。他倒没有再问，只说，不好的事早一天知道，就多难受一天，你替我省了好些天。
-> ch4_remember

## ch4_remember
@time dusk
@cam terrace wide
@wait 900
: 太阳全下去了。河还有一点光，像一条没烧完的灰。
@image luori
@prop bei at terrace+.55,.01,.35 model=jiuzhan
@look libai none
@look me none
李白: 那我问个小的。
@hand libai terrace+-.42,.62,.5 rub=.03 stay &
@cam libai~me near
李白|serious: 会有人记得我吗？
@look me libai
@cam libai side
: 他没有看我。他一只手抠着栏杆上的木刺，像个等着分糖的孩子，又怕被人看出来。
? “会。小孩子都会背。”
  @set c4_remember children
  @heart qing 1
  @bond libai 6
  @hand libai none
  @look libai me
  @cam libai~me near
  李白: 小孩？
  我: 六七岁的，话还说不利索的那种。
  李白: 背哪首？
  我: ……短的。
  李白|laugh: 亏了！我长的写得好！
? “会。比记得皇帝的人多。”
  @set c4_remember kings
  @heart hao 1
  @bond libai 6
  @look libai table
  @hand libai libai/H 1300 &
  @cam libai~me near
  李白|surprise: 小声点！
  @look libai me
  李白|laugh: ……再说一遍。
? “我记得。”
  @set c4_remember me
  @heart jing 1
  @bond libai 8
  @hand libai none
  @look libai me
  @cam libai~me near
  李白: 就你一个？
  @act me nod 1 &
  我: 就我一个。
  @prop bei to terrace+.8,.01,.45 500 arc=0
  李白: ……够凑一桌了。
@memo libai c4_remember
@novel 他问我，会不会有人记得他。问的时候没有看我，在抠栏杆上的木刺。
@time night
@hand libai none
@look libai river+0,30,0
@look me river+0,30,0
@cam terrace wide
: 月亮从河那头出来了，很大，黄的，还没洗干净。
@cam me~libai near
李白|serious: 它倒是谁都见过。它记得谁？
: 酒劲上来了。我舌头有点大，月亮有两个。
@act me pointup 1.8 &
我: 我哪知道。你替我问问月亮吧。
@act libai nod 1 &
李白: 行。
@sfx echo
元丹丘: 羊——凉——了——！
@look libai table
@wait 500
@cam libai~me near
@act libai wipe 1.6
@look libai none
@pose libai idle
@pose me idle
@wait 500
@hand libai me/B stay 1200 &
: 他拿袖子抹了一把脸，拽着我就走。
@prop bei off
@cam terrace wide
@goto libai terrace+.3,0,-6 run &
@goto me terrace+1.2,0,-5.2 run &
李白: 走！我想起来几句，热的，得趁热。
-> ch4_song

## ch4_song
@fade black 800
@goto me seat_me now
@pose me sit
@goto libai sl now
@pose libai recite
@pose cenxun sit
@pose yuandanqiu sit
@goto dufu sd now
@pose dufu write
@fade clear 800
@cam table wide
: 他站到凳子上。灯在他后头。
李白: 岑夫子！丹丘生！
岑勋: 在、在！在下不善——
李白|laugh: 杯莫停！
@music none
李白: 君不见——
@cine c4_jiangjinjiu
@poem c4_jiangjinjiu
@set c4_song
@codex c_qiangjinjiu
@fade clear 1200
@cam libai mid
: 他唱完了，还站在凳子上，不知道怎么下来。
李白|serious: 贾淳。扶我一把。
@pose libai sit
@ask c4_jiangjinjiu
李白|serious: ……这杯是谁的？
: 没有人应。他把那杯也喝了，趴下，一口气就睡着了。
@pose libai sleep
@pose cenxun sleep
@pose yuandanqiu sleep
@novel 那天晚上他站在凳子上，把桌上的每样东西都唱进去了：河，白发，羊，岑勋的杯子，丹丘，马，连我的羽绒服也在里头，叫“千金裘”。只有三样没有。没有杜甫，因为杜甫在埋头记，根本没抬头。没有那张小票。没有我。
-> ch4_night

// ───────── 九、灯底下 ─────────

## ch4_night
@if flag.c4_dufu_night
  -> ch4_night_menu
@else
  -> ch4_night_first
@end

## ch4_night_first
@set c4_dufu_night
@set c4_oil 0
@goto me sd+1.15,0,.25 face=sd
@pose me sit
@cam sd wide hold
@plate c4_night
: 灯油快没了。睡着三个，醒着两个。
@image candeng
@cam dufu~me near
杜甫: 记全了。我怕他明日一早，自己都忘了。
: 每一个字都清清楚楚。连李白打了个嗝的地方，都空了一格。
@if flag.c4_ledger=='gold'
  杜甫: “千金裘”。账上听了贾兄的，也是千金。可换来的是三坛。
@else
  杜甫: “千金裘”。账上是三坛。
@end
我: 要改吗？
: 他想了一会儿。
杜甫: ……账不改。诗也不改。
杜甫: 两边都是真的。
@image zhangben
@goto cat sl+1.2,0,2.85 now
@pose cat sit
: 猫守着桌上一只倒扣的碗，伸了伸爪子。杜甫低头去拦，簪子滑进了砚台。
? 替他捞出来
  @bond dufu 5
  @heart qi 1
  @act dufu wipe &
  : 满头黑发散下来，又厚又硬。他拿袖子把簪子擦了擦。
  杜甫|smile: 从小就这样。[[姑母|c4_gumu]]说，这孩子头发太多，费簪子。
  @set c4_hairpin
? “他唱了一桌子的人，没有唱你。”
  @bond dufu 5
  @heart qing 1
  杜甫: 我没有抬头。他看见的，是个头顶。
  @act dufu laugh 1.4 &
  : 他说着笑了，把头顶上的簪子重新插好。
@novel 三个人睡了，杜甫还在抄。他把李白的诗记得一字不差，打嗝的地方空了一格。我问他“千金裘”要不要改成三坛，他说账不改，诗也不改。桌子当中扣着一只碗，猫守在碗跟前，一夜没有睡。
杜甫: 灯油还够说两件事的。
-> ch4_night_menu

## ch4_night_menu
@if flag.c4_oil>1
  -> ch4_night_end
@end
? 看看今天的账 {if !flag.c4_leg}
  @set c4_leg
  @know c4_leg
  @cam dufu~me near
  @look me dufu/L
  @act dufu give 1.6 at=me &
  : 酒十二坛，空。羊半只。底下注了一行小字：“余一腿，扣碗下，防猫。”
  @look me kouwan
  @look cat kouwan
  @cam cat~kouwan near
  : 猫看看那行字，又看看碗。
  @call ch4_oil
? 翻到本子最后一页 {if !flag.c4_eight}
  -> ch4_eight
? 给李白盖件衣裳 {if !flag.c4_cover}
  @set c4_cover
  @heart qing 1
  @prop pao at me/R model=quilt_fold
  @pose me idle
  @goto me sl+0,0,-.8 face=sl
  @cam sl near
  @hand me libai/B LR 1800 &
  @wait 600
  @prop pao off
  @prop pao2 at libai/B model=pao_gai
  @goto me sl+-1.35,0,-.9 face=sl
  @hand libai libai/B R 1600 &
  : 我把自己的外袍盖在他身上。他动了动，拿它把杯子裹住了。
  @cam dufu near
  @look dufu libai
  杜甫: 他夜里踢被子。
  杜甫: ……他抢被子，也踢被子。
  @look dufu none
  @goto me sd+1.15,0,.25 face=sd
  @pose me sit
  @call ch4_oil
? 替他对半副对子 {if !flag.c4_dui && (flag.c4_leg || flag.c4_eight)}
  @set c4_dui
  @cam dufu~me near
  @look me dufu/L
  : 账本空白的地方，东一句西一句，全是半截的。
  杜甫: 有上句，没下句。困的时候，对不出来。
  @compose dui_ch4
  @if flag.verse_dui_ch4_l
    @act dufu write 2.4 &
    : 他翻到新的一页，写上了。
    : “{f:verse_dui_ch4_u}，{f:verse_dui_ch4_l}。”
    @if flag.verse_dui_ch4_how=='gong'
      @bond dufu 3
    @else
      @bond dufu 2
    @end
    @memo dufu c4_dui
  @else
    杜甫: 不急。半句也不占地方。
  @end
  @call ch4_oil
? “明天，你们怎么走？”
  @look dufu libai
  杜甫: 我往西，去长安。他往东。
  @look dufu none
  @act dufu nod &
  杜甫: 说好了，明年秋天再碰头。
  > 他说得很平常，像说明天早上吃饼。
  @call ch4_oil
? “够了。省着点油。”
  -> ch4_night_end
-> ch4_night_menu

## ch4_oil
@if flag.c4_oil==1
  @set c4_oil 2
@else
  @set c4_oil 1
@end
: 灯花跳了一下，矮下去一截。

## ch4_eight
@set c4_eight
: 本子最后一页，记着几个名字，一个名字底下一句话，有的还空着。
杜甫: 太白兄喝多了，就讲[[长安的酒友|c4_baxian]]。我记下来，还没想好是什么。
: 头一行：“知章骑马似乘船。”底下是空的。
杜甫: 贺监骑着马，像坐船，后来呢？他讲到这里就不讲了。
? “后来掉井里了。就在井底下睡着了。”
  @heart qi 1
  杜甫|surprise: 井里？
  我: 他老人家说，凉快。
  @act dufu write 2.2 &
  : 他低头写了几个字，写着写着，自己笑出了声，赶紧拿袖子捂住。
? “你怎么不写他死了？”
  @heart qing 1
  @act dufu give 1.4 &
  : 他把笔搁下了。
  杜甫: 太白兄还不晓得。他讲的时候，贺监是活的。
  杜甫: 我就照活的记。
: 再往下是李白。“斗酒诗三百篇”。“三”字涂掉了，旁边改了个“一”。
杜甫: 是不是写多了？
我: 写少了。
@memo dufu c4_eight
@road c4_eight
@call ch4_oil
-> ch4_night_menu

## ch4_night_end
@goto me sd+1.15,0,.25 face=sd
@pose me sit
@look dufu me
@cam dufu~me near
杜甫: 还剩一点亮。贾兄，你也写一首吧。
我: 他睡着了，我才敢写。
杜甫|smile: 我也是。
@compose ch4
杜甫: 天快亮了。睡一会儿，明日从石门走。
-> ch4_morning

## ch4_morning
@set c4_morning
@fade black 1500
@time dawn
@goto me seat_me now
@pose me idle
@goto libai sm_r now
@pose libai idle
@goto dufu sm_l now
@pose dufu idle
@hide cenxun
@hide yuandanqiu
@fade clear 1800
@music none
: 醒来的时候，人都到门口去了。桌上那只碗还扣着，猫还没走。
> 我是修古籍的。古籍上写得很清楚：天宝四载秋，两人在[[石门|c_shimen]]分手。
> 此后，一直到死，没有再见过。

// ───────── 十、石门 ─────────

## ch4_shimen
@if flag.c4_parted && !flag.c4_look
  -> ch4_look
@elif flag.c4_parted
  : 石门。两块大石头，中间一条路。
@elif flag.one_more_day && !flag.c4_extra_done
  : 石门。今天没有人从这里走。
@elif flag.c4_extra_done
  -> ch4_part
@else
  -> ch4_shimen_first
@end

## ch4_shimen_first
@goto me shimen
@prop bf at dufu/B model=bundle_b
@prop bf2 at libai/B model=bundle_b
@cam shimen wide
: 路在石门分成两条。一条往西，去长安。一条往东。
@cam dufu~libai near
@hand dufu dufu/B R 1500 &
杜甫: 包袱里有六个饼。三个是软的，先吃软的。
李白: 你说了三遍了。
@look dufu libai/F
@look libai libai/F
@wait 350
杜甫: 左边那只靴子，底子要换了。到了任城就换。
@look libai none
@look dufu none
李白: 说了四遍了。
杜甫: 那……明年秋天。
李白: 明年秋天！
杜甫: 长安？
@act libai wave 1.6 &
李白: 哪儿都行！有酒的地方！
@cam me near
@look me dufu
@wait 900
: 他们说得很轻快。谁都有明年秋天。
> 只有我知道。
? “羊还剩一条腿。” {if flag.c4_leg || knows.c4_leg}
  -> ch4_stay
? “再住一天吧。”
  李白: 有事？
  @look me me/F
  : 我张着嘴。没有事。
  @look me none
  李白|laugh: 没事住什么！走了走了，趁凉快！
  > 我少一个理由。哪怕是很小的一个。
  ? “杜二，昨天的账，对完了没有？”
    -> ch4_stay
  ? 算了。
    -> ch4_part
? 不说话
  -> ch4_part

## ch4_stay
@prop bf off
@prop bf2 off
@set one_more_day
@heart qing 1
@bond libai 5
@bond dufu 5
@if flag.c4_leg || knows.c4_leg
  李白|surprise: 什么？
  我: 昨天那只羊。还剩一条腿。
  @act dufu write 2.2 &
  : 杜甫把本子翻开，一页一页找到昨天。
  杜甫|serious: 确实还剩一条腿。
@else
  杜甫: 对完了……等一等。
  @act dufu write 2.2 &
  : 他把本子翻开，一页一页找到昨天。
  杜甫|serious: 羊半只。还剩一条腿。
@end
@if flag.c4_legme
  杜甫: 丹丘注过，这一条，是分给贾兄的。
@end
李白|smile: 那得吃完。
李白: 走，回去。
@road c4_day
@fade paper 1500
@time day
@goto me seat_me now
@goto libai terrace now
@pose libai sit
@goto dufu grass2 now
@pose dufu sit
@show cenxun
@goto cenxun sc now
@pose cenxun sit
@peel on
@fade clear 2000
@if flag.c4_leg || knows.c4_leg
  @novel 我说，羊还剩一条腿。这是我想得出的最好的理由。杜甫翻开账本查了查，说确实还剩一条腿。李白说，那得吃完。就这样，他们把包袱又背了回来。我站在石门底下，腿有点软。我什么也没有改变。我只是知道这一天在书里是空的，就往里头放了一条羊腿。
@else
  @novel 我问杜甫，昨天的账对完了没有。他说对完了，又把账本翻开查了查，说羊还剩一条腿。李白说，那得吃完。就这样，他们把包袱又背了回来。我站在石门底下，腿有点软。我什么也没有改变。我只是知道这一天在书里是空的，就往里头放了一条羊腿。
@end
> 今天没有什么事要做。

// ───────── 多出来的一天 ─────────

## ch4_day_libai
@cam libai~me near
@if !flag.c4_day_libai
  @set c4_day_libai
  @cam terrace wide
  @prop shizi at libai/R model=pebble scale=1.4
  @act libai throw &
  @wait 520
  @prop shizi to libai+0,-2,17 900 arc=2.4 &
  : 他往河里扔石子。河太远了，扔下去要数到七，才没有声音。
  李白|serious: 你听见响没有？
  我: 没有。
  李白: 我也没有。再来一个。
  ? 陪他扔
    @heart qi 1
    @bond libai 5
    @goto me terrace+1.15,0,-.1
    @prop shizi at libai/R model=pebble scale=1.4
    @prop shizi2 at me/R model=pebble scale=1.4
    @act libai throw &
    @act me throw &
    @wait 520
    @prop shizi to libai+0,-2,17 900 arc=2.4 &
    @prop shizi2 to me+0,-2,15 900 arc=2 &
    : 我们扔了一上午。露台上能扔的都扔了，后来扔的是岑勋的棋子。
  ? 坐在旁边看
    @heart jing 1
    @bond libai 5
    @goto me terrace+1.15,0,-.1
    @pose me sit
    @prop shizi at libai/R model=pebble scale=1.4
    @act libai throw &
    @wait 520
    @prop shizi to libai+0,-2,17 900 arc=2.4 &
    : 他扔一颗，说一个地方。扬州。洞庭。金陵。碎叶。
    李白: [[碎叶|d_suiye]]太远，那颗没扔到。
  李白|serious: 贾淳。你早上那句，不是为了羊。
  我: 是为了羊。
@else
  李白: 嘘。我什么都没干。别打断我。
@end
@cam free

## ch4_day_dufu
@cam dufu~me near
@if !flag.c4_day_dufu
  @set c4_day_dufu
  @look dufu dufu+0,7,5
  @hand dufu dufu/F LR 1100
  @hand dufu dufu/B LR 1100 &
  : 杜甫坐在草里，盯着天。两只手不知道往哪儿放。
  @look dufu none
  杜甫: 太白兄叫我来的。说今天不准做事。
  杜甫: 我已经坐了半个时辰了。接下来呢？
  ? “接下来还是坐。”
    @heart jing 1
    @bond dufu 5
    @goto me dufu+1.0,0,.1 face=dufu
    @pose me sit
    @look me dufu+0,7,5
    @look dufu dufu+0,7,5
    @wait 700
    杜甫: ……云走得不齐。
    杜甫: 也挺好。
  ? “昨晚睡得好吗？”
    @heart qing 1
    @bond dufu 5
    杜甫: 太白兄跟我[[盖一床被子|c_qiugongbei]]。他抢。
    杜甫|smile: 我天亮醒了一回，发现他把被子全给我了，自己盖着账本。
@else
  杜甫: 贾兄，你看那朵。像不像太白兄欠的那笔？
@end
@cam free

## ch4_day_cen
岑勋: 我包袱都收拾好了。太白兄说，吃完这条腿再走。
岑勋|smile: 我去石门刻一道。一会儿就回来。

## ch4_leg
@goto me seat_me
@cam table mid
: 那条羊腿搁在盘子当中，用一只碗扣着。猫坐在桌子对面，看着碗。
? 叫他们来吃吧
  -> ch4_leg_eat
? 再等等。不急
  : 我把碗重新扣好。
  @cam free

## ch4_leg_eat
@peel off
@fade black 900
@time dusk
@pose me sit
@goto libai sl now
@goto dufu sd now
@show cenxun
@goto cenxun sc now
@show yuandanqiu
@goto yuandanqiu sy now
@fade clear 1200
@prop yangtui at table_mid+0,.0,0,y model=lambleg
@prop dao at dufu/R model=knife
@cam table wide
: 一条腿，五个人分。杜甫切的，他说每份一样大。李白那块最大。骨头给了猫。
: 吃得很慢。谁也没有提石门。
@prop dao off
@prop zb at dufu/L model=benzi
@cam dufu~libai near
@act dufu write 2 &
: 吃完了，杜甫翻开本子，舔了舔笔。
杜甫: 今日是九月——
@pose libai idle
@goto libai dufu d=.8
@hand libai dufu/L stay &
@wait 600
: 李白伸手，把那一页按住了。
李白|serious: 今日不记。
李白: 你天天记，歇一天。今日是白来的。
@wait 1200
@hand libai none
@hand dufu dufu/F L 1300 &
@wait 600
@prop zb off
: 他把笔搁下，把本子合上，放到了桌子底下。
杜甫|smile: 好。不记。
> 所以后来的年谱、史传、考证，没有一本提过这一天。
> 我读到过那个空。我以前当是缺页。
@memo dufu c4_day
@novel 那一天什么也没有发生。李白在露台上往黄河里扔石子，杜甫坐在草里学着不做事，岑勋又没有走成。傍晚我们把那条羊腿吃了，分成五份，骨头给了猫。杜甫要把这天记下来，李白按住他的本子，说今日不记，今日是白来的。所以没有任何一本书提过这一天。我提一下：那天没有风，云走得不齐，李白的那块肉分得最大，是杜甫切的。
@set c4_extra_done
@fade black 1800
@time dawn
@goto me shimen now
@pose me idle
@goto libai sm_r now
@pose libai idle
@goto dufu sm_l now
@pose dufu idle
@hide cenxun
@hide yuandanqiu
@fade clear 1800
: 又是早上。
-> ch4_part

## ch4_part
@goto me shimen
@peel off
@if flag.one_more_day
  @cam shimen wide
  : 还是那两块石头，还是那两条路。这回，我没有理由了。羊吃完了。
@end
@if flag.truth=='told'
  李白|serious: 杜二。十年以后，别住在长安。
  杜甫: 为什么？
  李白: 贵。
@end
@sfx pour
@goto libai sm_r
@goto dufu sm_l &
@prop bf at dufu/B model=bundle_b
@prop bf2 at libai/B model=bundle_b
@prop bj1 at libai/R model=qingbei
@prop bj2 at dufu/R model=qingbei
@prop bj3 at me/R model=qingbei
@face libai dufu
@face dufu libai
@face me shimen+0,0,2
@cam shimen mid
: 最后一点酒，三只杯子，一人半杯都不到。
李白|serious: “[[飞蓬|d_feipeng]]各自远。”
@act me toast &
@act dufu toast &
@act libai toast &
李白|serious: “且尽手中杯。”
@act me drink 1.4 &
@act dufu drink 1.4 &
@act libai drink 1.4
@wait 600
: 喝完了。三个人都还举着空杯子。谁也没有先放下。
? 把李白拉到石头后头，告诉他
  -> ch4_tell
? 什么也不说
  -> ch4_keep
? 把杜甫拉到一边，告诉他 {if again || knows.c4_last}
  -> ch4_tell_du

## ch4_tell
@set parting told
@heart qing 1
@road c4_told
@prop bj2 off
@prop bj3 off
@goto libai crack
@goto me libai d=1.05
@cam libai~me near
我: 你多看他一眼。
李白: 看他做什么？
我: ……这是你们最后一回。
@wait 1600
@look libai me
: 他看着我，等我笑。我没有笑。
@hand libai libai/R L rub=.03 stay &
李白|serious: 谁先死？
我: 不是死。就是……再没碰上。
李白: 就这样？
我: 就这样。
@hand libai none
@face libai crack
@cam libai back
@wait 1600
: 他站了一会儿，把脸上的东西收拾好，才转过身去。
@face libai dufu
@cam libai near
李白|laugh: 杜二！你那包袱捆的什么！过来！
@goto dufu libai d=1.0
@prop bf off
@prop bfz at dufu~libai:0.5 model=bundle
@pose libai crouch
@cam dufu~libai near
@hand libai bfz LR r=.13 rub=.03 stay &
@wait 500
: 他把杜甫的包袱解下来，重新捆了一遍。捆得很难看，也捆得很慢。
杜甫: 太白兄，天不早了。
李白|serious: 就好。
@cam libai near
@wait 700
李白|serious: 就好。
@hand libai none
@pose libai idle
@prop bfz off
@prop bf at dufu/B model=bundle_b
@memo libai c4_told
-> ch4_cups

## ch4_keep
@set parting kept
@heart jing 1
@road c4_kept
> 我张了嘴，又合上了。
杜甫: 贾兄怎么一直看着我们？
@cam me near
@hand me me/H R rub=.03 2200 &
@wait 500
我: 眼睛里进了沙子。
@cam libai near
李白|serious: 山上哪来的沙子。
: 他看了我一眼。看得有点久。
@memo libai c4_kept
-> ch4_cups

## ch4_tell_du
@set parting told
@set c4_told_du
@heart qing 1
@road c4_again
@prop bj2 off
@prop bj3 off
@goto dufu sm_l
@goto me dufu d=1.05
@cam dufu~me near
我: 子美。往后，你们见不着了。
@wait 1800
@look dufu dufu/L
@hand dufu dufu/L R rub=.05 2400 &
: 他低着头，把本子上的绳子绕了一圈，又绕了一圈。
杜甫: 我知道。
我: ……你知道？
杜甫: 他每回说明年，都说得很响。说得响的，都没有成。我记过。
@look dufu libai
@wait 400
杜甫: 贾兄，别告诉他。让他今天走得高兴。
@look dufu none
@bond dufu 6
@memo dufu c4_known
-> ch4_cups

## ch4_cups
@prop bj2 at dufu/R model=qingbei
@prop bj3 at me/R model=qingbei
@prop bj1 at libai/R model=qingbei
@goto libai crack d=.85 &
@goto dufu crack+.75,0,1.3 face=crack &
@goto me crack+-.8,0,1.35 face=crack
@cam crack wide
李白: 杯子别带了。叮叮当当的。
@hand libai crack_in+0,.04,.04,y R 1900 &
@wait 700
@prop bj1 to crack_in+-.068,0,0,y 350 arc=.0
@cam crack mid
: 右边那块石头上有条缝。他把自己那只杯子放了进去，放得很深。
@if flag.parting=='told' && !flag.c4_told_du
  @prop bj1 at crack_in+-.068,0,0,y model=qingbei_dao
  : 他那只，是口朝下扣着放的。杜甫看见了，以为他喝多了。
@end
@goto libai crack+-.1,0,1.8 face=dufu
@cam libai~dufu near
李白: 明年来取。谁先到，谁先喝。
@cam dufu near
@look dufu dufu/R
@hand dufu dufu/R L rub=.03 1400
@goto dufu crack d=.85
@cam crack mid
@hand dufu crack_in+0,.04,.04,y R 1700 &
@wait 600
@prop bj2 to crack_in+.066,.004,0,y 350 arc=.0
@look dufu none
: 杜甫也放了一只。放之前，拿袖子擦了擦。
@goto dufu crack+.95,0,1.3 face=crack &
李白: 贾淳，你的呢？
? 也放进去
  @heart hao 1
  @goto me crack d=.85
  @hand me crack_in+0,.1,.04,y R 1700 &
  @wait 600
  @prop bj3 to crack_in+0,.085,0,y 350 arc=.0
  @set leave_cup in
  @prop bj1 off
  @prop bj2 off
  @prop bj3 off
  @cam crack mid
  : 三只挨在一块儿，碰了一下，很轻。
? 揣进怀里，留着
  @set leave_cup keep
  @heart jing 1
  @cam me near
  @hand me me/B R 1300 &
  @wait 500
  @prop bj3 off
  @prop bj1 off
  @prop bj2 off
  @goto libai me d=1.1
  @cam me~libai near
  李白: 也好。你路远，路上要喝水。
-> ch4_go

## ch4_go
@goto libai crack+-1.9,0,1.3 face=crack &
@goto me crack+-.8,0,2.2 face=dufu &
@goto dufu crack+.5,0,2.3 face=me
@face me dufu
@cam dufu~me near
@if flag.dufu_draft
  @act dufu nod &
  : 杜甫经过我身边，看了一眼我放诗稿的那个口袋。我按了按。他点点头。
@end
@look dufu me/F
杜甫: 贾兄，你鞋带。
@look me me/F
@look dufu none
@wait 600
: 我低头，系得好好的。再抬头，他已经转过身去了。
@look me none
@cam west wide hold
@goto dufu west_a
@face dufu me
@wait 900
@goto dufu west_b &
@plate c4_part
: 他回了头。走一段，又回了一次头。
@goto dufu west_b
@face dufu me
@wait 1100
@goto dufu west_c
@face dufu me
@hand dufu dufu/H L 2600 &
: 第三次走得太远，看不清脸了，只看见他抬手扶了一下簪子。
@goto dufu west &
@wait 2200
@hide dufu
@wait 1200
@goto libai sm_r
@cam libai back
李白|serious: 他回头没有？
@cam me near
我: 回了三次。
@cam libai back hold
李白|serious: 我就知道。
@if flag.parting=='told' && !flag.c4_told_du
  : 他脸朝着石头，一直没有转过来。
  我: 你怎么不看？最后一眼了。
  @wait 1200
  @cam libai side
  李白|serious: 我看了，他就走不成了。
  李白|serious: 他走不成，就不是最后一回了，是不是？
  @cam me near
  我: ……
  @cam libai near
  李白|serious: 我想过。刚才捆包袱的时候，想了三遍。
  李白|serious: 他家里等着他呢。
@else
  我: 你怎么不看？
  @cam libai side
  李白|serious: 我看了，他就走不成了。
  @cam libai near
  李白|smile: 明年又不是见不着。
  ? “嗯。明年。”
    @heart qing 1
    @bond libai 3
    @cam me near
    : 我说得很快，很轻。他看了看我，没有说破。
  ? 什么也不说，把他的包袱带子系紧
    @heart jing 1
    @bond libai 4
    @cam me~libai hands
    : 带子上系着一根鸭毛。我绕过它，打了个死结。
  ? “你喊他一声。”
    @heart hao 1
    @bond libai 3
    @cam libai near
    李白: 杜二——！
    @sfx echo
    @cam shimen wide
    : 山把那两个字送出去很远，又送回来。没有人答。
    @cam libai back
    李白|serious: ……饼有六个，他一个也没给自己留。
@end
@if flag.truth=='told'
  @cam libai~me mid
  李白|serious: 十年是吧。
  李白: 那还能喝不少。
@elif flag.truth=='half'
  @cam libai~me mid
  李白: 诗都在。你说的。
  我: 我说的。
@else
  @cam libai~me mid
  李白|serious: 贾淳，你下回来，早一点。
  李白: 别老是等我又老了一截才来。
@end
@if flag.c4_slip=='milk'
  李白: 回去记得买猫粮。二十年了，它该饿了。
@elif flag.c4_slip=='forgot'
  李白: 那张纸，哪天想起来写的什么，告诉我一声。
@elif flag.c4_slip=='keep'
  李白|serious: 那张纸收好。要紧。
@end
@goto libai sm_r+1.2,0,-.8 &
@wait 1800
@hide libai
@set c4_parted
@know c4_last
@quote 李白: 我看了，他就走不成了。
@novel 他们在石门分手，一个往西，一个往东。杜甫回了三次头，李白一次也没有。他问我，他回头没有。我说回了三次。走之前，他们把杯子留在石头缝里，说明年来取，谁先到，谁先喝。
@cam shimen wide
: 两条路上都没有人了。
@cam free

// 藏诗：黄鹤楼送孟浩然。人都走了，还肯接着站的人才等得到
## ch4_look
@goto me shimen
@cam shimen wide
: 石门底下空了。两条路，一条往西，一条往东。
? 再站一会儿。
  @wait 1300
  : 往西那条上，草还在晃。不知道是人碰的，还是风。
  ? 再站一会儿。
    @wait 1700
    : 草不晃了。
    -> ch4_look2
  ? 走吧。
    @look me crack
    : 我转过身。后头风又起来了。
    @cam free
? 走吧。
  : 人都走了，站着也没有谁看。
  @cam free

## ch4_look2
@set c4_look
@show libai sm_r
@pose libai idle
@prop bf2 at libai/B model=bundle_b
@prop ymao at libai/B model=feather_b
@cam libai near hold
: 有人走到我旁边，也站住了。肩膀上沾着一根鸭毛。
@cam libai~me near
我: ……你不是走了吗？
李白: 走了。又绕回来了。
李白|serious: 他看不见了吧？
我: 看不见了。
李白|serious: 那我看看。
@cam libai side hold
@face libai west
@wait 900
@cam west kong hold
@plate c4_kong
: 他这才把脸转向西边。路上什么也没有。
@wait 1800
@cam libai near
李白|serious: 我送[[孟夫子|c4_huanghelou]]，也是这么站着。在黄鹤楼。
李白|serious: 船看不见了，我就看帆。帆小得像片指甲。
李白|serious: “故人西辞黄鹤楼，烟花三月下扬州。”
李白|serious: “孤帆远影碧山尽，唯见长江天际流。”
@face libai me
? 你站了多久？
  李白|serious: 没数。等我想起来要走，楼上都点灯了。
? 后来还见着没有？
  李白: 那会儿谁想这个。扬州又不远。
  李白|serious: 他前几年没了。
? 考试常考这一句：他看见了什么。
  李白|serious: 你们怎么答的？
  我: 长江。
  李白|laugh: 谁要看长江！
@cam libai near
李白|serious: 贾淳，你替我看看，那条路上还有什么。
? 一棵树，一只鸟。
? 有朵云，往西走。
? 什么也没有。
李白|serious: “唯见”。
李白|serious: 就是都找过了。
@wait 1400
李白|serious: 那回我敢看到底，总觉得还要见的。
李白|serious: 今天不敢。
@hand libai libai/B L 1200 &
@wait 500
@goto libai sm_r+.9,0,-1.1
@cam libai back
: 他把包袱往肩上提了提，走出去两步，又停住。
李白|serious: 你别跟他说。
@goto libai sm_r+1.8,0,-3 &
@wait 1500
@hide libai
@poem c4_huanghelou
@codex c4_huanghelou
@road c4_look
@memo libai c4_look
@heart qing 1
@cam free
@novel 老师教这首诗，说李白的感情像长江一样长。我那天站在石门底下试了试。人变小，变成一个点，点没有了，路还在。你要是这时候还不走，就只好说自己是在看路。“唯见长江天际流”，他把能看的都写上了，没有写他在找什么。

## ch4_exit
@goto me desk_me
@cam desk mid
: 小桌还在，砚台里的墨还没干透。桌上压着一片纸，字很小，写得很用力。
: “贾淳。能饮。左鞋带常散。”
@if flag.c4_corn=='given'
  : 底下还有一行：“赠异谷一。未敢食。”
@end
: 猫在“贾淳”旁边按了个爪印。
@wait 1200
@if flag.c4_corn
  > 手机亮了。14%。有一格，是玉米。
@else
  > 手机亮了。15%。
@end
? （把那片纸翻过来看看）
  @hand me desk 1500 &
  : 背面只有一个“不”字，后头叫墨点盖住了。他没想好怎么写。
? （把纸压回砚台底下）
  @hand me desk 1500 &
  : 我把它压回去，压得比原来紧一点。这儿风大。
@time dusk
@era 2026
-> ch4_o_last

// ───────── 十一、还在 ─────────

## ch4_o_last
@set c4_last_on
@goto me shimen
@cam corn mid
: 还是那两块石头。天晚了，卖玉米的在收车。
卖玉米的: 关门了啊。明天再来。
@cam crack mid
@goto me crack d=1.1 &
: 我走到右边那块石头跟前。那条缝还在，窄了一点。
卖玉米的: 别掏了，够不着。
卖玉米的: 我小时候掏过。我爸小时候也掏过。看得见，拿不出来。
? 里头是什么？
  卖玉米的: 杯子。拿手电照过，说是唐朝的。
? （打开手机，往里照）
  @hand me crack 2000 &
  : 灰底下有一点青色，圆的。
  卖玉米的: 杯子。说是唐朝的。
卖玉米的: 要取，就得把石头劈了。没舍得。
@hand me none
@cam crack jin hold
@wait 1800
@if flag.leave_cup=='keep'
  @plate c4_crack2
  : 两只。挤在一边，像是给谁留了个空。
  : 我怀里那只，还是凉的。
@else
  @plate c4_crack
  : 三只，挨在一块儿。
@end
@if flag.parting=='told' && !flag.c4_told_du
  : 有一只扣着，底下是干的。上头的积着雨水，水里有一小块天。
@else
  : 最底下那只埋了半截。上头的积着昨天的雨水，水里有一小块天，晃了一下，又平了。
@end
@wait 1800
> 明年来取。谁先到，谁先喝。
@cam kid~me near
小孩: 岑夫子，丹丘生……
: 他又卡在这儿了。
小孩: 岑夫子到底是谁啊？
@if flag.c4_cen_heard
  ? 他来山里看朋友，说好住三天。
    小孩: 后来呢？
    我: 住到了秋天。每回要走，都有人叫他，喝完这杯。
    小孩: 那他喝完了没有？
    我: 没有。
  ? 一个老被人打断的人。
    小孩: 那他本来想说什么？
    我: 说他挺高兴的。就这一句，说了一个夏天。
  : 小孩想了想，从头又背了一遍。这回没有卡住。
@else
  : 我张了张嘴。他就坐在我旁边，端着杯子，端了一下午。
  > 我没有听他把话说完。
  ? 是个朋友。
    小孩: 谁的朋友？
    我: ……都是。
  ? 我也只知道他姓岑。
    小孩: 那你坐这儿干什么？
@end
@cam shimen wide
: 他背完了，一路往山下跑，边跑边喊“杯莫停”。
@sfx echo
@wait 1400
: 山把那三个字送回来。过了一会儿，又送回来几个字，不是他喊的。
@wait 1200
: “羊——凉——了——”
@wait 1800
卖玉米的: 这山回音怪。一到傍晚，就有这么一声。景区说是风。
@wait 1600
> 我站了很久。
> 来了。
@novel 景区关门的时候，我还站在石门底下。石头缝里的杯子，看得见，拿不出来。明年来取，谁先到，谁先喝。一千二百八十一年了，没有人来过。我想伸手，又想，还是给他们留着吧。万一呢。
@set c4_done
@peel off
@fade paper 2600
@chapter ch5
