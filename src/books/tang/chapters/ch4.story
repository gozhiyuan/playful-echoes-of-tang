// 第四章 · 将进酒 —— 天宝四载(745) 秋 · 嵩山 颍阳山居
// 主线: c4_met_dufu c4_met_libai c4_lamb c4_wine c4_feast truth c4_song c4_morning [one_more_day → c4_extra_done] c4_parted
// 支线: c4_grass1..3 dufu_draft / c4_fire* 丹炉

## ch4_start
@fade paper 0
@fade clear 2000
@cam river wide
@sfx river
: 这回是先听见的。很低，很远，在脚底下，像地在说话。
@wait 1500
> 是[[黄河|c_songshan_river]]。嵩山上看不见黄河，我修过这一带的旧地图，差着几十里。
> 可它就在那儿。我决定不跟它计较。
@cam gate mid
@paint gate 14 2500
: 山门口摆着一张小桌。桌后坐着个瘦高的人，三十出头，正拿笔往本子上记什么。
@prop feather at gate+-1.9,2.1,3.2
@prop feather to gate+.32,.5,.92 2400 arc=.35 &
@cam gate+.1,.45,.9 near
@wait 1500
: 一根白色的羽毛从门里飘出来，落在他的砚台上。
@prop feather to dufu/L 500 arc=.12 &
@act dufu take 1.2
: 他把羽毛捏起来，记了一笔。
@prop feather off
@cam free

// ---------- 杜甫初见 ----------
## ch4_dufu
@if flag.c4_parted
  : 路上没有人了。
@elif !flag.c4_met_dufu
  -> ch4_dufu_meet
@elif flag.one_more_day && !flag.c4_extra_done
  -> ch4_dufu_extra
@elif flag.c4_morning
  -> ch4_shimen
@elif flag.c4_grass1 && flag.c4_grass2 && flag.c4_grass3 && !flag.c4_draft_back
  -> ch4_draft_return
@elif flag.c4_song
  -> ch4_dufu_night
@else
  -> ch4_dufu_chat
@end

## ch4_dufu_meet
@cam dufu mid
杜甫|serious: 来客请留个名字。姓名，籍贯，能喝多少。
我: ……还要登记？
杜甫: 上个月有人喝完就走，连是谁都没弄清。柴米总得有个去处。
? “贾淳。能喝……一点。”
  @heart qing 1
  @cam dufu hands
  : 他写了个“贾”，笔停住了。
? “你这本子记的都是什么？”
  @heart qi 1
  杜甫: 酒，米，盐，灯油。还有太白兄说过的话。
  杜甫: 分开记的。前头是花出去的，后头是挣回来的。
  @prop acc at dufu+0,.62,.42 model=benzi
  @prop acc to dufu~me+0,.85,0 500 arc=.05
  我: 挺好。我叫贾淳。
  @prop acc off
  : 他的笔停住了。
  @look dufu me
@wait 1200
@act dufu standup .9
@pose dufu idle
@cam dufu near
杜甫|surprise: 贾淳？不老的那位？
杜甫: 太白兄每回喝到第七杯，就说你。说你在庐山接过他的话，说你在长安背过他回家。
杜甫: 我一直以为，你是个比喻。
@wait 1000
@cam dufu full
@act dufu bow_deep 2.2 &
@wait 1300
: 他端端正正行了个礼。行到一半，眼睛落在我脚上。
@act dufu point 1.6 at=me &
@cam dufu near
杜甫: 贾兄，你左边的鞋带散了。
> 他是唐朝第一个看出来这叫鞋带的人。
杜甫|smile: 在下杜甫，杜子美。排行第二，他们叫我杜二。
@wait 1500
> 我知道。
> 我书架上有你六个版本。最旧的那套，书脊是我自己补的。
? “久仰。”
  @bond dufu 5
  杜甫: 贾兄客气。我还没写出什么，没有什么可仰的。
  > 他是认真的。这一年他三十四岁，考试没考中，写的诗没几个人听过。
? “你比我想的年轻。”
  @bond dufu 6
  杜甫: 想？贾兄从前想过我？
  我: ……听人提过。
  @act dufu nod
  @cam dufu hands
  : 他很高兴，又不好意思高兴，低头去翻本子。那一页是空白的。
? 弯腰系鞋带，系了很久
  @bond dufu 5
  @heart jing 1
  @cam dufu~me mid
  @act me kneel 2.4 &
  @wait 900
  : 我需要一点时间。
  @goto dufu me d=.75
  @act dufu kneel 2.4 &
  @act me kneel 3 &
  @cam dufu~me near
  @wait 900
  @fx dust me+.1,.05,.2 .5
  : 他也蹲下来，拿袖子把我鞋面上的泥擦了。擦完才想起来这样有点唐突。
@set c4_met_dufu
@novel 山门口的小桌后头坐着一个记账的人，三十四岁，瘦，袖口有墨。他问我能喝多少。他说李白每喝到第七杯就讲起我，他一直以为我是个比喻。然后他告诉我鞋带散了。这就是我和杜甫说的头几句话。我书架上有他六个版本，没有一个版本告诉过我，他是这样的人：别人先看脸，他先看你的鞋。
杜甫: 进去吧，都在堂上。
杜甫: 有件事先说一声。酒没了。
@wait 900
杜甫: 他还不知道。
@paint hall 16 2500
@move dufu table
@cam free

## ch4_dufu_chat
@if !flag.c4_met_libai
  杜甫: 太白兄在里头。你先进去，我想看看他认不认得出来。
  杜甫: 我押了十文，说他认得。
@elif !flag.c4_dufu1
  @set c4_dufu1
  杜甫: 立秋到今日，一共[[喝了四十一回|c_lidu_meet]]。其中他说“最后一杯”，二百零三次。
  我: 你劝过他吗？
  杜甫: 劝过。他说我说得对，为我说得对，喝一杯。
  ? “你怎么跟着他？”
    @bond dufu 3
    @wait 800
    杜甫: 我三十四了，见过很多会作诗的人。
    杜甫: 他不是会作诗。他是走在路上，诗自己来撞他。
    杜甫|smile: 我就跟在后面，看看能不能也撞上一回。
  ? “账上还剩多少？”
    @bond dufu 2
    杜甫: 圣人[[赐的金子|c_cijin]]，他从长安出来，走到洛阳就散光了。
    杜甫: 他说[[千金散尽|d_qianjin]]，还会回来的。
    @prop acc at dufu+0,.62,.42 model=benzi
    @act dufu give hold=.4 &
    @prop acc to dufu~me+0,.95,0 500 arc=.05
    @cam dufu~me hands
    : 他把本子转过来给我看。
    杜甫: 这一栏是“散”。这一栏是“还来”。
    > “还来”那一栏，干净得能当镜子。
    @prop acc off
    @rest dufu
@elif !flag.c4_draft_ask
  -> ch4_draft_ask
@elif !flag.c4_dufu2
  @set c4_dufu2
  杜甫: 岑兄每回举起杯子，就要先说两句客气话。说到第二句，太白兄已经喝完了。
  杜甫: 所以岑兄其实没怎么喝。这个我没敢告诉太白兄。
@elif flag.c4_draft_ask && !flag.c4_draft_back
  杜甫: 风是往西北坡吹的。一共三张。
  杜甫: ……若是叫羊吃了，就算了。
@else
  @look dufu me+0,0,.4
  @act dufu point 1.4 at=me &
  杜甫: 贾兄的鞋底，外侧磨得多。走路是不是总急着往前赶？
  @if flag.c3_met_wang
    > 去年也有人这么说我。他们俩要是坐一块儿，我就不用走路了。
  @end
@end

// ---------- 李白重逢 ----------
## ch4_libai
@if !flag.c4_met_libai
  -> ch4_libai_meet
@elif flag.one_more_day && !flag.c4_extra_done
  -> ch4_libai_extra
@elif flag.c4_morning
  -> ch4_shimen
@elif flag.c4_song
  @act me take 1.4 at=libai &
  @cam libai hands
  @wait 700
  : 他趴在桌上睡了，手里还握着杯子。我试着抽了一下，抽不动。
@elif flag.c4_feast
  -> ch4_terrace
@elif flag.c4_lamb && flag.c4_wine
  -> ch4_feast
@else
  -> ch4_libai_chat
@end

## ch4_libai_meet
@goto libai seat1+0,0,.1 now face=seat1+0,0,-3
@prop pot at libai/R model=gourd
@goto me table+-2.2,0,-2.2 face=libai now
@cam hall mid
: 堂上三个人。一个道士躺着，一个老实人端着杯子正要说话。还有一个背对着门，拎着酒壶往下倒，一滴也没有。
@cam libai back
@act libai give hold=.4 &
@wait 700
@fx drip libai/R .3
@cam libai mid
> ……他身上那件，是我的羽绒服。
@wait 1600
: 二十年了。藏青色洗成了灰，拉链早坏了，换成一排盘扣。肩膀上补了一块绸子，绣着半只鹤。
@rest libai
@prop fe1 at libai/B model=feather
@prop fe2 at libai/B model=feather
@face libai player
@prop fe1 to libai+-.7,.05,.5 1900 arc=.5 &
@prop fe2 to libai+.6,.05,.2 2300 arc=.7 &
@cam libai mid
@wait 1000
: 他一转身，后背飘出两根毛。
@wait 700
李白|surprise: ……
@wait 1500
@prop fe1 off
@prop fe2 off
@act libai point 1.4 at=dufu &
李白|laugh: 杜二！给钱！
@face dufu libai
杜甫|smile: 是我押的认得。该你给我。
李白: 那就记上！
@wait 900
李白: 贾淳。你过来。站到亮的地方。
@act libai beckon 1.1 &
@goto me table+-2.1,0,-1.7 face=libai
@prop pot to table+-.75,.42,1.6 500 &
@goto libai me+.95,0,.35 now
@cam me full
@look me libai
@goto libai me+.75,0,-.75
@goto libai me+-.75,0,-.75
@goto libai me+-.8,0,.6 face=me
@look me none
@cam libai near
: 他绕着我走了一圈，像人家买马。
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
  李白: 离宫那天也穿着。[[高力士|d_lishi]]摸了一把，问我是什么皮子。
  李白: 我说，云的。这个不赐，是我自己的。
? “酒没了。”
  @heart qi 1
  @bond libai 5
  : 满堂寂静。杜甫闭上了眼睛。
  李白|surprise: 二十年，你就练了这个本事？
@wait 700
@act libai pat 1.4 at=me &
@cam libai~me mid
李白: 来，都见见！这位就是贾淳！
@act libai point 1.4 at=yuandanqiu &
@cam yuandanqiu side
李白: 躺着的是[[元丹丘|c_yuandanqiu]]，这山的主人。他是修道的，正在修躺着。
元丹丘|drunk: 失礼。起来一趟不容易。
@hold cenxun cup
@act libai point 1.2 at=cenxun &
@cam cenxun near
李白: 端着杯子的是[[岑勋|c_cenxun]]。岑夫子，把那杯喝了！
@act cenxun toast hold=.4 &
岑勋: 初次见面，幸会幸会，在下本不善饮，今日实在是——
李白: 他就是这样。那一杯端了一刻钟了。
@rest cenxun
@hold cenxun none
@bond libai 3
@set c4_met_libai
@quote 李白: 皱纹。一条都没多。
@novel 李白四十五岁，穿着我二十年前落在庐山的那件羽绒服。拉链坏了，换成一排盘扣，肩上补了块绸子，绣着半只鹤。他绕着我看了一圈，说一条都没多。说的是皱纹。然后他向满屋的人介绍我，得意得好像我是他种出来的。他是去年春天离开长安的，史书上写“赐金放还”，四个字，很体面。金子已经散光了。
@goto libai seat1 face=table
@cam libai mid
李白: 贾淳说酒没了。丹丘，酒没了？
元丹丘: 窖里还有十二坛。
杜甫: 那是初三的数目。今日十九。
@wait 1200
@prop pot at libai/R model=gourd
@cam libai hands
@act libai give 1.4 &
@wait 500
@prop pot to seat1+.35,.42,1.35 1100 arc=.02
@wait 400
: 他把空壶放回桌上，放得很慢，像放一个睡着的孩子。
李白|serious: 故人二十年来一回，没有酒，没有肉。
李白: 杜二，这一笔你别记。丢人。
@cam dufu mid
杜甫: 沽酒的孩子就在门外马棚边上，等着结上回的账。
元丹丘: 肉……我那丹炉，贾兄有空去看看。别声张。
@cam libai mid
@act libai point 1.4 at=me &
李白: 贾淳，你去！我在这儿替你想一句话！
@prop pot off
@pose libai drink
@paintall 4000
@cam free

## ch4_libai_chat
@if !flag.c4_libai1
  @set c4_libai1
  李白: 你看我像不像丢了官的人？
  ? “像丢了官，还像捡了钱。”
    @bond libai 3
    李白|laugh: 就是这个！杜二，记后头！
  ? “你难过吗？”
    @bond libai 3
    @heart qing 1
    @wait 1000
    李白: 我在长安写了三年牡丹。
    李白: 牡丹很好看。可是贾淳，三年。
    @cam libai hands
    @act libai nod 1
    : 他转了转空杯子。
    李白: 肉呢？
@elif !flag.c4_libai2
  @set c4_libai2
  李白: 杜二这个人，好。就是太认真。
  @act libai pointup 1.6 &
  李白: 我说我梦见[[骑鲸|d_qijing]]，他问我，鲸鱼什么价。
  我: 他很敬你。
  李白: 我知道。所以我每天早上起来，先想想今天别丢人。
  @wait 700
  李白|laugh: 一般想到中午。
@else
  @if flag.told_line
    李白: 庐山那句，我至今没跟人说是你给的。
    李白: 我跟杜二说是天给的。你别拆我。
  @else
    李白: 庐山那晚你憋着一句话没说，憋得脸都红了。
    李白: 我那会儿就想，这个人，能交。
  @end
  @if !flag.c4_lamb
    李白: 去看看丹丘的炉子。他一说“别声张”，准有好事。
  @end
@end

// ---------- 丹炉 ----------
## ch4_furnace
@if flag.c4_song
  : 炉子凉了。底下有一块烤焦的饼，丹丘给明天留的。
@elif flag.c4_lamb
  : 炉火还旺着。丹炉上刻着“九转还丹”，旁边有人用指甲补了两个字：“少盐”。
@elif !flag.c4_met_libai
  : 一座三尺高的铜丹炉，烧着火。闻着不像丹砂。
  > 像冬至。
@else
  -> ch4_furnace_open
@end

## ch4_furnace_open
@show yuandanqiu
@warp yuandanqiu furnace
@pose yuandanqiu idle
@goto yuandanqiu furnace+-1.1,0,1.2 now face=me
@goto me furnace+.5,0,.7 face=yuandanqiu now
@cam furnace mid
元丹丘|serious: 贾兄，此炉炼的是九转还丹，已经守了三天三夜。
@cam furnace+.1,1.5,2.6 mid
@fx breath furnace+.11,2.1,3.1 4
@shake .15
@wait 450
@fx breath furnace+.11,2.1,3.1 5
@shake .2
: 炉盖一跳一跳的，从缝里往外冒白气。
> 花椒。葱。还有一点橘皮。
@cam yuandanqiu mid
@look yuandanqiu me
? “丹丘生，你这丹，几成熟了？”
  @heart qi 1
  元丹丘: ……七成。
  @wait 800
  元丹丘: 筷子扎得透，还带点血丝。
? 拉开炉门
  @heart hao 1
  @goto me furnace+.1,0,1.75 face=furnace+.11,0,3.4
  @cam me side
  @act me take 1.4 &
  @wait 700
  @prop lid at me/R scale=.7
  @prop lamb at furnace+.12,1.14,2.62 model=lambleg scale=2.3 rot=95
  @fx breath furnace+.12,1.3,2.4 5
  @prop lid to furnace+.7,.1,1.6 500 arc=.1 &
  @goto me furnace+.85,0,1.7 face=furnace+.11,0,2.6 &
  @cam furnace+.12,1.25,2.6 near
  : 半只羊，端端正正坐在[[炼丹的炉子|c_liandan]]里，周围摆了一圈萝卜。
  元丹丘: 贾兄，道家讲究[[清静无为|d_wuwei]]。
  元丹丘: 它无为，我清静。
? “我什么都没闻见。”
  @heart qing 1
  元丹丘|smile: 贾兄有道心。
  元丹丘: 分你一条腿。
@cam yuandanqiu near
元丹丘: 前年真炼过一炉。炼出来黑乎乎一颗，太白要吃，我抢过来[[给了鸡|d_jiquan]]。
我: 鸡怎么样？
元丹丘: ……那天晚上我们吃的鸡。
@wait 1000
> 三个人里至少有两个是命大。
@prop fan at yuandanqiu/R
@act yuandanqiu point 1.4 at=me &
元丹丘: 火小了。你扇，我看着。我看着也累的。
@call ch4_fire
@set c4_lamb
@item lamb 1
@bond libai 2
@goto yuandanqiu me d=.9
@prop leg0 at yuandanqiu/R model=lambleg
@cam yuandanqiu~me hands
@act yuandanqiu give 1.4 &
@wait 500
@act me take 1.3 &
@prop leg0 to me/R 260 arc=.05
元丹丘: 端过去就说是山里捡的。杜二会问在哪儿捡的，你就说，丹炉里。
@novel 元丹丘的丹炉里煮着半只羊。他说这炉丹已经守了三天三夜，我拉开炉门，羊端坐在里头，周围是萝卜。他一点不脸红。后来那首诗里有一句“烹羊宰牛且为乐”，注家考证过酒，考证过杯子，没有人考证过锅。
@if flag.c4_wine
  > 酒有了，肉有了。回堂上。
@end
@prop leg0 off
@prop lid off
@prop lamb off
@prop fan off
@goto yuandanqiu seat4 &
@pose yuandanqiu lie
@cam free

## ch4_fire
@goto yuandanqiu me d=.9
@cam yuandanqiu~me hands
@act yuandanqiu give 1.4 &
@wait 500
@act me take 1.3 &
@prop fan to me/R 260 arc=.05
: 他把一把破蒲扇塞给我。
@goto me furnace+.1,0,1.6 face=furnace+.11,0,3.4
@cam me side
? 使劲扇
  @act me scold 1.8 &
  @wait 500
  @fx spark furnace+.12,1.2,2.4 1.5
  @wait 500
  @fx spark furnace+.12,1.2,2.3 4
  @act yuandanqiu startle 1.2 &
  @emote yuandanqiu ！
  : 火一下子蹿到炉口。元丹丘的眉毛短了一截。
  @cam yuandanqiu near
  元丹丘: ……无妨。修道之人，不在皮相。
  @set c4_brow
? 慢慢扇，听着锅里的声音
  @heart jing 1
  @act me wave 1.6 &
  @fx breath furnace+.11,2.1,3.1 4
  : 汤从大滚变成小滚，咕嘟，咕嘟，间隔越来越匀。
  元丹丘|surprise: 贾兄从前是做什么的？
  我: 熬浆糊的。
  > 修书用的小麦淀粉浆，也是这个火候。这话一点没骗他。

// ---------- 当马当裘 ----------
## ch4_boy
@if flag.c4_wine
  沽酒童子: 那匹马已经咬了我两口了。你跟李先生说，不退。
@elif !flag.c4_met_libai
  沽酒童子: 我等李先生结账。等了四天了。我把这儿的蚂蚁都认全了。
@else
  -> ch4_pawn
@end

## ch4_pawn
@cam horse mid
@goto wineboy horse+-2.3,0,1.6 now face=me
@goto me wineboy d=1.3
@cam wineboy~me mid
沽酒童子: 先说好，不赊。
我: 我还没开口呢。
沽酒童子: 你从那个门里出来的。
@act wineboy point 1.4 at=hall &
@cam wineboy near
: 他大约十一二岁，腰里别着算筹，身后驴车上码着酒坛。
? “小兄弟，你看我这人，可靠不可靠？”
  @heart qing 1
  沽酒童子: 上回李先生也问过我这句。
? “拿东西换，行不行？”
  @heart qi 1
  沽酒童子: 那要看什么东西。上回他要拿一首诗换。
  沽酒童子: 诗我也收了，我娘拿去糊窗户了。
  @goto me horse+-3.7,0,3.4 &
  > 李白的亲笔。糊窗户。我扶了一下驴车。
? “天下谁不认识李太白！”
  @heart hao 1
  沽酒童子: 认识。所以不赊。
@goto me wineboy d=1.3
@sfx horse_snort
@cam horse mid
@fx breath horse+0,1.5,1.3 2
@act horse toss &
: 棚里那匹马打了个响鼻。毛色青白相间，鬃毛剪成五瓣，每瓣扎了绳。
沽酒童子: 那匹[[五花马|c_wuhuama]]倒是行。
李白: 牵走！
@show libai
@pose libai idle
@goto libai horse+.75,0,2.6 now face=wineboy
@prop pot at libai/L model=gourd
@cam libai mid
: 李白不知什么时候站在后头，手里还拎着那只空壶。
@goto libai horse+.55,0,1.45 face=horse
@cam horse near
李白: 马是天子赐的。天子都不要我了，我还留着他的马？
@act libai pat 1.8 at=horse &
@act horse eat 2.4 &
@wait 500
: 那马伸过头来，把他的袖子含在嘴里嚼。他让它嚼了一会儿。
@wait 1200
沽酒童子: 马，换九坛。
@act wineboy point 1.2 at=horse &
李白: 不够。故人二十年来一回。
@goto wineboy horse+-3.1,0,3 face=libai &
@goto libai horse+-2.2,0,3.4 face=wineboy
@cam libai mid
@act libai dust 1.6 &
@wait 500
: 他低头看了看自己身上。
@wait 1500
李白: ……这件，换多少？
@prop pot to horse+-1.9,.02,3 400 &
? “别。这个你留着。”
  @set c4_coat keep
  @heart qing 1
  @bond libai 6
  李白: 这是你的衣裳，本来就是你的。我替你穿了二十年。
  李白: 我拿你的衣裳，请你喝酒。你说这账，杜二怎么记？
? “当吧。冬天还早。”
  @set c4_coat sell
  @heart hao 1
  @bond libai 4
  李白|laugh: 听听！这才是它的主人！
? “你问问他，识不识货。”
  @set c4_coat boast
  @heart qi 1
  @bond libai 4
  李白: 对！小子，你摸摸，这是什么？
@goto wineboy libai d=.62
@cam wineboy~libai near
@act wineboy take 1.3
@act wineboy think 1 &
: 童子上手捏了捏，又凑近闻了闻。
沽酒童子: 鸭毛。
@act libai shake 1 &
李白|surprise: 鹤！
沽酒童子: 鸭。我家养鸭。
@act libai pointup 1.6 &
李白: 天上的鸭！
沽酒童子: 两坛。
@wait 700
@cam libai near
@act libai pat 1.4 at=wineboy &
李白|serious: 小子，你听着。这领裘，值千金。
沽酒童子: 三坛。
李白: 成交。
@goto wineboy libai d=1.25
@cam libai mid
> 反季清仓，三百九十九，包邮。换算下来，他亏得不算厉害。
@cam libai near
@act libai dust 1.3 &
@wait 1100
@prop puffer off
@prop coat at libai/R model=jacket
@act libai shake 1.2 &
@wait 350
@prop fe1 at libai/R model=feather
@prop fe1 to libai+-.35,1.75,.5 700 arc=.3
@act libai take 1.2 &
@prop fe1 to libai/L 700 arc=.02
: 他脱得很慢。脱下来抖了抖，飘出一根毛，他伸手接住了。
李白: 对了，里头有你一样东西。
@goto me libai d=.85
@prop rcp at libai/L model=receipt
@prop fe1 off
@cam libai~me hands
@act libai give 1.4 &
@wait 500
@act me take 1.3 &
@prop rcp to me/R 260 arc=.05
: 他从内兜里摸出一张纸片，巴掌长，两指宽，叠得四四方方。折痕都快断了。
@item receipt 1
李白: 起先上头有字，小得很，横着的。一年比一年淡。
李白: 头几年我天天看，一个字也不认得。等我想着该抄下来，已经没有了。
@wait 1500
@cam me close
@act me think 1.8 &
: 是张超市小票。热敏纸，放久了就会褪成白的。
@cam libai near
李白: 写的什么？要紧吗？
? “牛奶，面包，一包猫粮。”
  @heart qi 1
  @wait 800
  李白: ……二十年，我以为是天书。
  李白|laugh: 好。好！神仙也喂猫！
? “我也忘了。”
  @heart jing 1
  李白: 忘了好。那它就什么都可以是。
? “要紧。你替我收着，就要紧。”
  @heart qing 1
  @bond libai 3
  @prop fe1 at libai/L model=feather
  @cam libai hands
  @act libai dust 1.2 &
  @wait 600
  @prop fe1 to libai+.12,.95,.17 260 arc=.02
  : 他没说话，把那根鸭毛别在了自己衣带上。
@novel 李白拿那匹五花马换了九坛酒，又拿我的羽绒服换了三坛。他坚持说那是千金裘，卖酒的孩子坚持说那是鸭。脱下来之前，他从内兜里掏出一张纸还给我，二十年，叠得方方正正。那是一张超市小票，热敏纸，字早就褪光了，他一直以为上头写着什么要紧的话。我把那张白纸收进口袋的时候，手不大听使唤。
@prop rcp off
@cam libai~wineboy near
@act libai give 1.4 &
@wait 500
@act wineboy take 1.3 &
@prop coat to wineboy/R 260 arc=.05
@wait 700
@codex c_qiu
@set c4_wine
@item newwine 12
@goto wineboy horse+-3.9,0,3.2 face=horse+-4.6,0,4.1
@prop coat to horse+-4.6,1.55,4.1 400 arc=.3
@cam wineboy mid
@goto wineboy horse+-3.2,0,2.8 face=libai &
沽酒童子: 十二坛。这匹马叫什么？
李白: 你问它。
@wait 600
@prop fe1 off
@prop pot off
@look libai none
@goto libai horse+-6,0,-6 &
@cam libai back
@wait 400
: 他说完就往堂上走，走得很快，没有回头看那匹马。
@move libai seat1 &
@wait 900
@cam horse mid
@wait 1200
@if flag.c4_lamb
  > 酒有了，肉有了。回堂上。
@end
@cam free

## ch4_horse
@if !flag.c4_wine
  @cam horse mid
  @act horse eat 2 &
  : 它看着我，慢慢把一嘴草咽下去。鬃毛上五个小辫，扎得比我鞋带整齐。
  > 一匹御马。它大概也不太清楚自己为什么会在这儿。
  @cam free
@else
  : 棚里空了。食槽里还剩半槽豆子，有人刚添过。
@end

// ---------- 岑勋、丹丘 ----------
## ch4_cenxun
@if flag.c4_song
  岑勋|drunk: 贾兄，我方才那句客气话，还没说完……
@elif flag.c4_feast
  岑勋: 我今日喝了六杯。真喝了。请子美兄务必记上。
@elif !flag.c4_cen1
  @set c4_cen1
  @hold cenxun cup
  @act cenxun toast 1.8 &
  @cam cenxun~me near
  岑勋: 贾兄，在下敬你——实不相瞒，我并不会喝酒。
  我: 那你怎么交上这班朋友的？
  岑勋: 我就是来访丹丘的。住三天。
  岑勋: 那是六月里的事。
  @hold cenxun none
  @cam free
  ? “你可以走啊。”
    岑勋: 每回收拾好包袱，太白兄就说，喝完这杯再走。
    @wait 700
    岑勋: 我从来没喝完过。
  ? “其实你挺高兴的。”
    @heart qing 1
    : 他想了想，脸红了，不是酒。
    岑勋|smile: 我在家里，没有人等我把话说完。
    岑勋: 在这儿也没有。但在这儿热闹。
@else
  岑勋: 他说我“杯莫停”。我没停，我是没开始。
@end

## ch4_danqiu
@if flag.c4_song
  元丹丘|drunk: 别动我。我在炼。
@elif flag.c4_feast
  元丹丘: 这羊，火候是贾兄扇的。
  @if flag.c4_brow
    元丹丘: 眉毛，也是贾兄扇的。
  @end
@elif !flag.c4_dan1
  @set c4_dan1
  元丹丘: 太白说你不会老。
  元丹丘: 我修了二十年，就想知道这个。你怎么弄的？
  ? “多睡觉。”
    @act yuandanqiu sit 1.4
    元丹丘|smile: 我就知道！路子是对的！
  ? “说实话，我也没觉得占了便宜。”
    @heart jing 1
    @wait 900
    元丹丘: ……那算了。那我还是躺着。
@else
  元丹丘: 这露台原来能躺四个人。去年塌了一角，现在躺三个半。
@end

// ---------- 支线：诗稿 ----------
## ch4_draft_ask
@set c4_draft_ask
杜甫: 贾兄，有件小事……
杜甫: 昨日起风，吹走了我几张纸。
我: 诗稿？
@act dufu shake 1.2 &
@cam dufu near
杜甫: 不算诗。是些……长短一样的句子。
杜甫: 别跟太白兄说。他若问，就说是账。
? “我去找。”
  @bond dufu 3
  @act dufu point 1.4 at=grass1 &
  杜甫: 三张。风是往西北坡吹的。
? “你怎么不给他看？”
  @bond dufu 2
  杜甫: 你会把自己种的菜，拿去给[[神农|d_shennong]]看吗？
  @wait 700
  @act dufu point 1.4 at=grass1 &
  杜甫: ……三张。往西北坡吹的。
@set c4_draft_side

## ch4_grass_a
@if flag.c4_grass1
  : 草里只有草。
@elif !flag.c4_draft_ask
  @cam pg1+0,.3,0 mid
  @act me kneel 1.6 &
  @wait 700
  @prop pg1 to pg1+.2,.03,.25 400 arc=.12 &
  : 草里压着一张纸，写满了字。我正要捡，风翻了个面，又压回去了。
  > 不知是谁的。先问问。
  @cam free
@else
  @set c4_grass1
  @item dufu_page 1
  @goto me pg1 d=.5
  @cam me side
  @act me pickup 1.6 &
  @wait 750
  @prop pg1 to me/R 260 arc=.1
  @fx leaf me+0,.2,.5 .5
  @wait 500
  @cam me close
  @act me think 5 &
  : 第一张卡在草根里。字很小，写得用力，纸背都凸出来了。
  : “会当凌绝顶，一览众山小。”
  @wait 1200
  > 他管这个叫长短一样的句子。
  : 旁边有行小注：“第二字太响？再想。”
  > 别想了。求你。
  @prop pg1 off
  @rest me
  @cam free
@end

## ch4_grass_b
@if flag.c4_grass2
  : 草被压平了一块，看样子有人在这儿躺过。两个人。
@elif !flag.c4_draft_ask
  @cam pg2+0,.3,0 mid
  : 一只蚂蚱停在一张纸上，像在看。
  @cam free
@else
  @set c4_grass2
  @item dufu_page 1
  @goto me pg2 d=.5
  @cam me side
  @act me pickup 1.6 &
  @wait 750
  @prop pg2 to me/R 260 arc=.1
  @wait 500
  @cam me close
  @act me think 4 &
  : 第二张被一只蚂蚱占着。写的是一匹马。
  : “所向无空阔，真堪托死生。”
  : 反面记着：“马料，十五文。”
  @heart hao 1
  @prop pg2 off
  @rest me
  @cam free
@end

## ch4_grass_c
@if flag.c4_grass3
  : 从这儿能看见堂屋的后窗。李白在里头大声说话，听不清，但能听出他很高兴。
@elif !flag.c4_draft_ask
  @cam pg3+0,.3,0 mid
  : 悬在崖边的一丛草，挂着点白的。
  @cam free
@else
  @set c4_grass3
  @item dufu_page 1
  @goto me pg3 d=.75
  @cam me side
  @act me reach 1.6 at=pg3
  : 第三张挂在崖边。差一点。
  @prop pg3 to grass3+.25,.1,1.15 700 arc=.25 &
  @act me reach 2.4 at=pg3 &
  @wait 1250
  @prop pg3 to me/R 260 arc=.05
  @fx dust me+0,.1,.5 .6
  @wait 700
  @cam me close
  @act me think 6 &
  : 题目是“赠李白”。
  : “痛饮狂歌空度日，飞扬跋扈为谁雄。”
  @wait 1500
  > 你这样喝，这样唱，日子就这么过去了。你这么张狂，是给谁看呢。
  > 整个大唐都在夸他。只有一个记账的，替他难过。
  : 纸角画了个很小的酒杯，又涂掉了。
  @prop pg3 off
  @rest me
  @cam free
@end

## ch4_draft_return
@cam dufu near
@goto dufu me d=.9
@prop drf at me/R model=draft
@cam me~dufu hands
@act me give 1.4 &
@wait 500
@act dufu take 1.3 &
@prop drf to dufu/R 260 arc=.05
@wait 500
@cam dufu near
: 我把三张纸给他。他接过去先数，再看，最后才看我。
杜甫: 贾兄看了？
? “看了。你这不是长短一样的句子。”
  @bond dufu 6
  @heart qing 1
  @wait 900
  @cam dufu hands
  @act dufu dust 1.8 &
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
杜甫: 这张……这张是写太白兄的。
@look dufu libai
: 他拿着第三张，往李白那边看了一眼，又低下头。
? “现在就给他看。”
  @set c4_draft_how now
  @bond dufu 3
  杜甫|surprise: 现在？
  @if flag.c4_song
    @goto dufu libai d=.9
    @cam dufu~libai mid
    : 他站起来，走到李白身边。李白打着鼾。他看了一会儿，又走回来。
    @goto dufu me d=.9
  @else
    @goto dufu dufu~libai:.3
    @cam dufu back
    @act dufu think 1.2
    @goto dufu me d=.9
    @cam dufu near
    : 他站起来，往李白那边走了几步，听见他在大笑，又走回来。
  @end
  杜甫: 他今日高兴。改日吧。
  我: 改日是哪日？
  杜甫: ……贾兄总能再见着他的，是不是？你替我收着。
? “先收着，会有他想看的时候。”
  @set c4_draft_how later
  @bond dufu 5
  @act dufu nod 1.2
  : 他点点头，把第三张折起来，放进我手里。
  杜甫: 那请贾兄替我收着。贾兄不老，比我收得久。
杜甫: 哪天他不热闹了，再给他看。
@cam dufu~me hands
@prop drf off
@prop dr3 at dufu/R model=sheet scale=.75
@act dufu give 1.4 &
@wait 500
@act me take 1.3 &
@prop dr3 to me/R 260 arc=.05
@act me dust 1.2 &
@wait 700
@prop dr3 off
@goto dufu table face=seat1 &
@pose dufu write
@set c4_draft_back
@set dufu_draft
@item dufu_page -3
@item dufu_poem 1
@novel 我替杜甫找回了三张被风吹走的纸。他管它们叫“长短一样的句子”，不肯叫诗。一张写山，一张写马，第三张写李白：痛饮狂歌空度日，飞扬跋扈为谁雄。他不敢给李白看，叫我收着，说我不老，比他收得久。等哪天他不热闹了，再给他看。我把它和那张褪白的小票放在了一处。
@cam free

// ---------- 隐藏：长剑 ----------
## ch4_h_cliffpine
@if !flag.c4_h_sword
  @set c4_h_sword
  : 崖边一棵歪松，树身上钉着一把剑，进去半尺。剑穗褪了色，在风里转。
  @if flag.c4_met_libai
    : 下面刻了几个字：“待我来取。白。”
    > 下头还有一行小的，字迹认真：“已等四十七日。甫记。”
  @end
@else
  @cam me side
  @act me take 1.3 at=cliffpine &
  @wait 500
  @act me angry 1.4 &
  @wait 700
  @act me stumble 1.4 &
  : 我握住剑柄试了一下。纹丝不动。
  > 他当时一定正在跟人说“你看着”。
@end

## ch4_got_changjian
: 剑身上映着一条河。
@wait 1200
李白: 十五学的。从前真[[杀过人|c_renxia]]。
: 他说这话的时候没有笑。然后又笑了。
李白|laugh: 也可能没有！我喝多了，跟谁都这么说！
@heart hao 1
@bond libai 4

// ---------- 开席 ----------
## ch4_hall
@if flag.one_more_day && !flag.c4_extra_done
  -> ch4_leg
@elif flag.c4_morning
  : 堂上收拾干净了。五只杯子扣成一排。
@elif flag.c4_song
  -> ch4_dufu_night
@elif flag.c4_feast
  : 席上只剩骨头和岑勋。
@elif flag.c4_lamb && flag.c4_wine
  -> ch4_feast
@elif flag.c4_met_libai
  : 五副碗筷摆好了，都是空的。杜甫连骨碟都摆了。
@else
  : 堂上很吵。
@end

## ch4_feast
@call ch4_trial_touhu
@set c4_feast
@fade black 700
@player seat5
@warp libai seat1
@warp dufu seat2
@warp cenxun seat3
@warp yuandanqiu seat4
@pose libai drink
@pose dufu sit
@pose cenxun sit
@pose yuandanqiu lie
@pose player sit
@cam table wide
@fade clear 900
@prop jar1 at libai/R model=jar scale=.62
@music songshan
@item lamb -1
@item newwine -12
: 十二坛酒，半只羊，五个人。
@pose libai idle
@goto libai me d=.82
@pose player idle
@prop cup at me+.28,.02,.42 model=cup scale=1.1
@cam libai~me near
@act libai give 1.3 &
@wait 500
@fx drip libai/R .6
@sfx pour
李白|laugh: 倒！都倒！从故人开始倒！
@prop jar1 to libai/L 200 &
@prop cup to libai/R 260 arc=.05
@cam libai~me hands
@act libai give 1.4 &
@wait 500
@act me take 1.3 &
@prop cup to me/R 240 arc=.03
@wait 650
@cam table wide
@act libai throw 1.3 at=cenxun &
@wait 550
@act cenxun startle 1.2 &
@prop jar1 to cenxun/R 650 arc=.9
@sfx pour
@act cenxun take 1 &
@hold cenxun cup
@prop jar1 to cenxun+-.55,0,.2 400 arc=.1 &
@cam cenxun near
岑勋: 诸位，今日良辰，在下虽不善饮，也想先说两——
李白: 岑夫子！
岑勋: ……句。
@pose yuandanqiu sit
@hold yuandanqiu cup
@hold dufu cup
@goto libai seat1 face=table
@hold libai cup
@cam table+0,.6,2 wide
@pose player sit
@act libai toast 1.8 &
@act cenxun toast 1.8 &
@act dufu toast 1.8 &
@act yuandanqiu toast 1.8 &
@act me toast 1.8
@cam yuandanqiu near
元丹丘: 喝吧。他说完天都黑了。
@prop cup to me+.28,.02,.42 300 &
@hold dufu none
@hold cenxun none
@hold yuandanqiu none
@hold libai none
@pose yuandanqiu lie
@pose libai sit
@cam dufu near
@prop zhang at dufu+-.04,0,.5 model=zhang
@pose dufu write
杜甫: 裘一领。这个怎么记？
李白: 千金！
杜甫: 换了三坛。
@cam libai near
@act libai scold 1.6 &
李白: 记千金！
: 杜甫看看他，又看看我。
? “记千金吧。”
  @bond libai 4
  @heart hao 1
  @act dufu write 2.4 &
  @cam dufu ink
  @wait 1300
  @prop zhang at dufu+-.04,0,.5 model=zhang2
  @wait 500
  : 他写了“千金”。笔提起来，停住了。
  @cam dufu near
  杜甫: 旁边还差一点。极小的一点。你来。
  @cam dufu ink
  @wait 500
  @prop zhang at dufu+-.04,0,.5 model=zhang3
  @sfx brush
  @wait 500
  : 我接过笔，在“千金”旁边轻轻点了一下。墨洇开，芝麻那么大。
  > 我后来懂了，那是他的记号：此处存疑。
? “如实记。”
  @bond dufu 4
  @heart jing 1
  李白|sad: 贾淳！
  杜甫: 那写“值千金，换三坛”。都是真的。
@prop zhang off
@cam libai mid
李白: 贾淳！二十年前在庐山，你跟我斗过一回，记得吧？
李白: 那时候我让着你。
我: 你那时候二十五，你会让着谁？
李白|laugh: 所以今天也不让！
@pose libai idle
@goto libai table+.6,0,-1.9 now face=table
@cam libai full cut
@act libai dance 3.6 &
@wait 1800
@fx leaf libai+0,.1,0 .6
元丹丘: 完了。上一个跟他对的，到现在还没下山。
@cam cenxun near
岑勋: 是我。
@cam dufu mid
杜甫: 我来记。输的喝，赢的也喝。
@cam libai mid
@act libai pointup 1.4 &
李白: 杜二这条规矩，千古！
@if flag.my_verse
  @cam libai near
  李白: 慢着。“{verse}”，这一句是你的吧？
  我: 你怎么知道？
  李白: 贺监走前抄给我的。我拿它下了三个月的酒。
  李白|laugh: 今天写句比它好的。写不出，这句归我！
@end
@prop cup off
@prop jar1 off
@music duel
@duel libai
@music songshan
@if result=='win'
  -> ch4_duel_win
@else
  -> ch4_duel_lose
@end

## ch4_duel_win
@set c4_duel win
@bond libai 8
@heart hao 1
@wait 1500
@hold cenxun cup
@cam cenxun near
@fx drip cenxun/R .8
@act cenxun startle 1.2 &
: 堂上没有人说话。岑勋的杯子歪了，酒流到膝盖上，他没发现。
@cam libai near
李白|surprise: ……
李白: 你再念一遍。
@wait 1200
@pose player idle
@goto libai me d=.9 now
@cam libai~me near cut
@act libai hug 2.2
李白|laugh: 好！！好！我输了！杜二，记上，天宝四载，李白输了！
杜甫: 记哪一栏？
李白: 收入！
@hold cenxun none
@pose player sit
@novel 我赢了李白。堂上静了很久，他让我把最后一句再念一遍，然后跳起来，叫杜甫记上：天宝四载，李白输了。杜甫问记哪一栏，他说，收入。我知道我是怎么赢的，我用的每一个字都是这一路上他们教给我的。可那一刻我还是很想打电话告诉谁。
-> ch4_after_duel

## ch4_duel_lose
@set c4_duel lose
@bond libai 6
@wait 900
李白|laugh: 喝！
@prop cup at me/R model=cup
@cam me near
@act me drink 1.6
: 我喝了。再对，再喝。
@act me toast 1.4 &
@prop cup off
@cam table wide
李白: 比庐山那回强！那回你接我三句，今天接了……杜二，几句？
杜甫: 按贾兄算的，七句。按我算的，八句。有一句贾兄自己没发觉是好的。
@goto libai me d=.9 now
@cam libai~me near cut
@act libai pat 1.6 at=me &
李白|smile: 听见没有？你还不知道自己哪句好。这种人最可恨。
@bond dufu 2
@novel 我输给了李白。输得很痛快，像在瀑布底下站了一回。他说比庐山那回强。杜甫替我数了，说我接住八句，其中有一句我自己没发觉是好的。这是我这辈子得到过的最好的评语，可惜说的人那时还没有名气。
-> ch4_after_duel

## ch4_after_duel
@time dusk
@wait 800
@cam cenxun mid cut
: 太阳斜到桌面上，把每只杯子的影子拉得老长。岑勋睡着了，坐得还是很端正。
@pose cenxun sleep
@pose yuandanqiu sleep
@warp libai terrace
@pose libai sit
@face libai river
@cam seat1 mid cut
: 李白不见了。
@warp libai terrace
@pose libai sit
@face libai river
@warp dufu table
@pose dufu write
@cam dufu near cut
@act dufu point 1.4 at=terrace &
杜甫: 去露台了。他每回都是这样，最热闹的时候，出去一会儿。
杜甫: 我一般不跟过去。
@wait 900
杜甫: 但今日贾兄在。
@prop cup off
@pose player idle
@cam free

## ch4_got_huanghe
: 河从天边直接掉下来，黄的，不带一点商量。
@wait 1000
: 我站的地方很高，可是风把水汽吹到了我脸上。
> 地图上没有它。去他的地图。

## ch4_got_luori
: 太阳掉到河里去了。河没有停，把它也带走了。
@heart hao 1

## ch4_got_qiufeng
: 风从坡底下上来，草一层一层地趴下，又一层一层地起来。
@if flag.c4_met_dufu
  : 远处杜甫按住了他的本子。
@end

// ---------- 露台 ----------
## ch4_terrace
@cam terrace wide
@player terrace_b
@pose player sit
@pose libai sit
@music none
@sfx river
@goto me terrace+.95,0,.05 now face=river
@prop pot at terrace+-.35,0,.3 model=cup
: 露台下面就是河。他坐在最边上，身上只剩一件单衣。
李白: 坐。小心那一角，塌的。
@wait 1500
@cam libai~me near
@act libai shiver 2.2 &
李白: 冷了。二十年没觉得秋天冷。
我: 去要回来？
李白: 不要。当了就是当了。
@wait 1200
@cam libai close
@fx leaf libai+0,.9,0 .5
: 风把他的鬓角掀起来。里头有一根白的。
李白: 看见了？
李白: 子美上个月就看见了。他没说。他那个人，不说的时候脸上写得最清楚。
@act libai beckon 1.4 &
李白: 你给我拔了。
? 拔掉它
  @set c4_hair pulled
  @heart qing 1
  @bond libai 3
  @cam libai~me close
  @act me reach 1.8 at=libai &
  @wait 1000
  @prop hair at me/R model=whitehair scale=1.3
  @act libai startle .8 &
  @wait 700
  @act me give 1.4 at=libai &
  @wait 500
  @act libai take 1.2 &
  @prop hair to libai/R 260 arc=.03
  @wait 800
  @look libai river
  @act libai pointup 5 &
  @cam libai low
  : 很细，很轻。他接过去，对着太阳看。
  @wait 1200
  李白: 早上还是黑的。
  @prop hair to libai+.9,1.9,1.4 1400 arc=.5 &
  @fx breath libai+0,1.1,.4 .5
? “留着吧。就一根。”
  @set c4_hair kept
  @heart jing 1
  @bond libai 3
  李白: 就一根？
  李白: 雪也是从一片开始下的。
@prop hair off
@look libai none
@image baifa
@wait 1500
@cam libai~me mid
李白: 头一回见你，我二十五。第二回，四十三。今天四十五。
李白: 我起先当你是仙人。
我: 后来呢？
李白: 后来看你啃羊腿。不像。
@wait 1800
@cam libai near
李白|serious: 你不老。你来一阵，走一阵。每回看我，都像在看一样快要没有的东西。
@wait 1200
@look libai me
@cam libai~me near
李白: 贾淳。你知道后来的事，是不是？
@wait 2000
@cam me close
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
@cam me near
我: 再过十年，会有一场大乱。从北边来。洛阳先丢，然后是长安。
@wait 1800
@cam libai near
李白: 死人吗。
我: 死人。
李白: 多少。
> 史书上有数字。户部的册子，前后差了三千多万。我张了两次嘴。
我: ……很多。
@wait 2200
李白: 拦得住吗？
我: 拦不住。我试过想。
@pose libai idle
@act libai angry 1.2 &
李白: 我可以上书——
@wait 1000
@wait 700
@pose libai sit
: 他自己停住了。去年春天，他刚从那扇门里被客客气气地请出来。
@wait 1500
李白: 那你今晚还喝得下？
我: 所以我今晚才喝。
@wait 1500
@prop bowl at me+.32,.03,.32 model=cup scale=1.5
@cam libai~me near
@act libai give 2.4 at=me &
@wait 400
@prop jarT to bowl+0,.3,.04 350 arc=.1
@sfx pour
@fx drip bowl+0,.22,0 1
@wait 700
@fx drip bowl+0,.16,0 1
@wait 500
@fx splash bowl+0,.1,0 .25
: 他把我的碗倒满，满到不能再满，端都没法端。
@prop jarT to terrace+-.3,0,-.4 500 &
@cam libai~me near
李白: 别告诉子美。他会去算的。
李白: 他会一个一个地算。
@novel 我全说了。十年以后，从北边来，洛阳，长安。他问死人吗，我说死人，他问多少，我说很多。我没敢说数字。他想上书，话说一半自己停住了，因为他去年刚被请出来。后来他把我的碗倒满，叫我别告诉杜甫。他说，他会一个一个地算。
@prop bowl off
-> ch4_remember

## ch4_truth_half
@cam me near
我: 我就说一句。
我: 你的诗，都在。
@wait 2200
@cam libai near
李白: 都在？
我: 都在。
@wait 1500
> 其实只剩十分之一。我做这一行的，我比谁都清楚。
: 他没有马上高兴。他把这两个字放在嘴里，像尝一口酒。
李白: 你说的是诗在。
@wait 1500
@cam libai~me near
李白|smile: 没说人。
我: ……
李白: 行了。你这个人，不会只撒一半的谎。
@goto libai me d=.7
@act libai pat 1.8 at=me &
@wait 400
@act me stumble 1 &
@wait 900
: 他拍得很重，倒像是在安慰我。
@novel 我只说了一句：你的诗都在。他听完没有马上高兴，说，你说的是诗在，没说人。我接不上话。他反过来拍了拍我的背。其实我连那一句也没说老实。他的诗，后来十成里只剩一成。我是修书的，这个数我记得比自己的生日还牢。
@goto libai terrace face=river &
@pose libai sit
-> ch4_remember

## ch4_truth_hidden
我: 不知道。
@wait 2500
@cam libai near
李白: 贾淳。
李白: 你一说谎，就看自己的手。
@cam me hands
@act me dust 1.4 &
: 我把手放到了膝盖底下。
@wait 1500
@cam libai~me near
李白|laugh: 庐山那回就这样！
@wait 1200
李白: 好。你不说，就是不好。不好的事，早一天知道，就多难受一天。
李白: 你替我省了好些天。
@prop b1 at libai/R model=cup
@prop b2 at me/R model=cup
@cam libai~me close
@act libai give 1.4 at=me &
@act me give 1.4 at=libai &
@wait 520
@sfx clink
@wait 900
: 碰得很轻。
@novel 他问我知不知道后来的事，我说不知道。他说，你一说谎就看自己的手。我把手藏起来，已经晚了。他倒没有再问，只说，不好的事早一天知道，就多难受一天，你替我省了好些天。他和我碰了一下碗，轻得不像他。
@prop b1 off
@prop b2 off
-> ch4_remember

## ch4_remember
@wait 1500
@cam river wide
: 太阳全下去了。河还有一点光，像一条没烧完的灰。
@wait 2000
@cam libai near
李白: 那我问个小的。
@wait 1800
李白: 会有人记得我吗？
@wait 1500
@look libai river
@cam libai hands
@act libai pickup 2.4 &
@wait 600
: 他没有看我。他一只手抠着露台上的木刺，像个等着分糖的孩子，又怕被人看出来。
@cam libai~me near
? “会。小孩子都会背。”
  @set c4_remember children
  @heart qing 1
  @bond libai 6
  李白: 小孩？
  我: 六七岁的，话还说不利索的那种。
  @wait 1200
  李白: 背哪首？
  我: ……短的。
  李白|laugh: 亏了！我长的写得好！
? “会。比记得皇帝的人多。”
  @set c4_remember kings
  @heart hao 1
  @bond libai 6
  李白|surprise: 小声点！
  @wait 900
  李白|laugh: ……再说一遍。
? “我记得。”
  @set c4_remember me
  @heart jing 1
  @bond libai 8
  李白: 就你一个？
  我: 就我一个。
  @wait 2000
  李白: ……够凑一桌了。
@look libai none
@quote 李白: 会有人记得我吗？
@if flag.c4_remember=='children'
  @novel 他问我，会不会有人记得他。问的时候没有看我，在抠栏杆上的木刺。那年他四十五岁，全天下都知道他的名字。我说会，六七岁的孩子都会背。他先是愣了，然后问背的哪首，我说短的，他说亏了，长的写得好。笑完他安静了一会儿，我猜他在想那些孩子长什么样。
@elif flag.c4_remember=='kings'
  @novel 他问我，会不会有人记得他。问的时候没有看我，在抠栏杆上的木刺。那年他四十五岁，全天下都知道他的名字。我说会，比记得皇帝的人还多。他吓了一跳，叫我小声点，过了一会儿，又叫我再说一遍。
@else
  @novel 他问我，会不会有人记得他。问的时候没有看我，在抠栏杆上的木刺。那年他四十五岁，全天下都知道他的名字。我没有替天下人回答，我说我记得。他问就你一个，我说就我一个。他想了想，说够凑一桌了。
@end
@time night
@wait 1500
: 月亮从河那头出来了，很大，黄的，还没洗干净。
@cam libai back
@act libai pointup 1.8 at=river &
李白: 它倒是谁都见过。
我: 嗯。
李白: 它记得谁？
: 酒劲上来了。我舌头有点大，月亮有两个。
@act me stumble 1.2 &
@cam libai~me near
我: 我哪知道。你替我问问月亮吧。
@act libai nod 1.2 &
李白: 行。
元丹丘: 羊——凉——了——！
@pose yuandanqiu lie
@cam libai~me near cut
@pose libai idle
@act libai wipe 1.5 &
@cam yuandanqiu mid cut
@pose yuandanqiu idle
@act yuandanqiu beckon 1.6 at=terrace &
李白|laugh: 来了！
@wait 1100
@pose player idle
@goto libai me d=.65
@act libai take 1.2 &
@wait 500
@act me stumble 1.1 &
@wait 500
@cam libai~me mid
@goto libai terrace+-1,0,-5.5 &
@goto me terrace+0,0,-5 &
@wait 350
@cam me back
@wait 900
: 他拿袖子抹了一把脸，拽着我就走。
李白: 走！进去。我想起来几句，热的，得趁热。
@prop pot off
-> ch4_song

## ch4_song
@fade black 800
@warp libai table
@prop stool at table
@goto libai table+0,.32,0 now face=seat3
@hold libai cup
@warp dufu seat2
@pose dufu write
@pose cenxun sleep
@pose yuandanqiu sit
@prop c5 at me/R model=cup
@player seat5
@pose player sit
@cam table wide
@fade clear 800
@wait 900
@cam libai low
@act libai pointup 1.6 hold
: 灯在他后头。
李白: 岑夫子！丹丘生！
@cam cenxun near
@hold cenxun cup
@act cenxun startle 1.3 &
@emote cenxun ！
@pose cenxun sit
岑勋: 在、在！在下不善——
@cam table wide
@act libai toast 1.6 &
李白|laugh: 杯莫停！
@wait 700
@act libai pointup 1.6 hold &
@music none
@wait 1200
@cam libai low
李白: 君不见——
@wait 900
@cine c4_jiangjinjiu
@hold libai none
@hold cenxun none
@rest libai
@prop c5 off
@prop stool off
@poem c4_jiangjinjiu
@set c4_song
@codex c_qiangjinjiu
@fade clear 1200
@time night
@warp libai seat1
@pose libai sleep
@pose cenxun sleep
@pose yuandanqiu sleep
@warp dufu table
@pose dufu write
@cam hall wide
@music songshan
@novel 那天晚上他站在凳子上，把桌上的每样东西都唱进去了：河，白发，羊，岑勋的杯子，丹丘，马，连我的羽绒服也在里头，叫“千金裘”。只有三样没有。没有杜甫，因为杜甫在埋头记，根本没抬头。没有那张小票。没有我。我倒是不意外了。
: 灯油快没了。睡着三个，醒着两个。
@wait 1000
@pose player idle
@cam free

// ---------- 夜 ----------
## ch4_dufu_night
@if flag.c4_dufu_night
  杜甫: 睡吧。灯我来吹。
  ? 去睡
    -> ch4_morning
  ? “再坐一会儿。”
    : 我们又坐了一会儿。他磨墨，我听着。
  @cam free
@else
  @set c4_dufu_night
  @cam dufu near
  @goto me dufu d=1
  杜甫: 记全了。我怕他明日一早自己都忘了。
  @prop nb at dufu+0,.46,.45 model=benzi
  @act dufu give 1.5 at=me &
  @wait 500
  @cam dufu~me near
  @act me take 1.3 &
  @prop nb to me/R 260 arc=.03
  @wait 700
  @cam me near
  @act me think 4 &
  : 每一个字都清清楚楚，连李白打了个嗝的地方，都空了一格。
  @cam dufu~me near
  杜甫: “千金裘”。账上是三坛。
  我: 要改吗？
  @wait 1500
  杜甫: ……账不改。诗也不改。
  杜甫: 两边都是真的。
  @wait 1200
  @prop nb to dufu/L 400 arc=.1 &
  @pose dufu idle
  @prop robe at libai+-.35,.03,-.3 model=cape
  @goto dufu libai+.55,0,.35 now face=libai
  @prop nb off
  @cam libai full cut
  @act dufu pickup 1.6 &
  @wait 750
  @prop robe to libai/B 700 arc=.15
  @act dufu pat 1.8 at=libai
  : 手势很熟。
  @cam dufu near
  杜甫: 贾兄。我有时候想，我这样的人，也写得出什么来吗？
  ? “写得出。”
    @bond dufu 5
    @heart hao 1
    杜甫: 像他那样的？
    我: 不像他。
    @wait 1200
    杜甫: ……那像谁？
    我: 还没有那个人。
  ? “你写的会是他看不见的东西。”
    @bond dufu 7
    @heart qing 1
    杜甫: 他还有看不见的？
    我: 他没看见我鞋带散了。
    @wait 1000
    : 杜甫笑了。他笑起来比平时年轻，像个三十四岁的人。
  ? “你先把头发簪好。”
    @bond dufu 4
    @heart qi 1
    @act dufu think 1.8 &
    @wait 500
    @prop pin at dufu/R model=hairpin
    @wait 700
    : 他抬手一摸，簪子早滑到耳朵后头了。满头黑发，又厚又硬，簪子根本管不住。
    杜甫|smile: 从小就这样。家母说，这孩子头发太多，费簪子。
    @prop pin off
    @set c4_hairpin
  @novel 三个人睡了，杜甫还在抄。他把李白的诗记得一字不差，打嗝的地方空了一格。我问他“千金裘”要不要改成三坛，他说账不改，诗也不改，两边都是真的。后来我常常想起这句话。我干了这么多年这一行，没有听过比这更好的。
  @prop nb off
  @goto dufu table now face=seat1
  @cam dufu mid cut
  @pose dufu write
  杜甫: 天快亮了。睡一会儿，明日我们从石门走。
  杜甫: 我往西，他往东。
  @cam free
@end

## ch4_morning
@set c4_morning
@fade black 1500
@time dawn
@weather leaves
@warp libai shimen
@warp dufu shimen_b
@pose libai idle
@pose dufu idle
@pose player idle
@player hall
@wait 800
@fade clear 1800
@music none
: 醒来的时候，人都到门口去了。羽毛扫成了一小堆，放在我枕头边上。
@player seat5
@pose player sit
@prop pile at seat5+0.45,0.05,0.35 model=feather scale=1.4 rot=0
@prop pile1 at seat5+0.52,0.06,0.3 model=feather scale=1.4 rot=70
@prop pile2 at seat5+0.4,0.07,0.28 model=feather scale=1.4 rot=140
@prop pile3 at seat5+0.47,0.1,0.33 model=feather scale=1.4 rot=210
@cam pile+0,.4,0 near
> 我是修古籍的。古籍上写得很清楚：天宝四载秋，两人在[[石门|c_shimen]]分手。
@pose player idle
> 此后，一直到死，没有再见过。
@cam free

// ---------- 石门 ----------
## ch4_shimen
@if flag.c4_parted
  : 石门。两块大石头，中间一条路。
@elif flag.one_more_day && !flag.c4_extra_done
  : 石门。两块大石头，中间一条路。
  @wait 900
  : 今天没有人从这里走。
  @set c4_day_gate
@elif flag.c4_extra_done
  -> ch4_part
@else
  -> ch4_shimen_first
@end

## ch4_shimen_first
@cam shimen wide
: 路在石门分成两条。一条往西，去长安。一条往东。
@goto me shimen~shimen_b:.5+-1.5,0,0 face=shimen~shimen_b:.5 &
@cam libai~dufu near
@act dufu pat 1.6 at=libai &
杜甫: 包袱里有六个饼。三个是软的，先吃软的。
李白: 你说了三遍了。
@look dufu libai+0,-1.3,0
@act dufu point 1.4 at=libai &
杜甫: 左边那只靴子，底子要换了。到了任城就换。
@look dufu none
@act libai shake 1.3 &
李白: 说了四遍了。
@wait 1200
杜甫: 那……明年秋天。
@cam libai near
李白: 明年秋天！
杜甫: 长安？
@act libai wave 1.6 &
李白: 哪儿都行！有酒的地方！
@wait 1500
@cam libai~dufu mid
: 他们说得很轻快。明年秋天，谁都有明年秋天。
@cam player near
@wait 1200
> 只有我知道。
> 这不是历史。历史上只写了他们分手，没写是哪一天，没写天气，没写那天早上有没有人多一句嘴。
? “羊还剩一条腿。” {need heart.qing>=4 || bond.dufu>=20 "情 4，或与杜甫更相知"}
  -> ch4_stay
? 目送他们
  @set c4_let_go
  > 我张了嘴，又合上了。
  -> ch4_part

## ch4_stay
@set one_more_day
@heart qing 1
@bond libai 5
@bond dufu 5
@wait 2000
@cam libai~dufu near
@face libai me
@face dufu me
@wait 500
李白: 什么？
我: 昨天那只羊。还剩一条腿。
@wait 1500
@face libai dufu
@prop packD to dufu+.45,0,.1 500 arc=.1
@pose dufu idle
@prop nb at dufu/L model=benzi
@cam dufu hands
@act dufu think 5 &
@wait 900
: 杜甫一页一页找到昨天。
@cam dufu near
杜甫|serious: 确实还剩一条腿。
@wait 900
@prop nb off
@cam libai near
@act libai hug 1.8 at=dufu &
李白|smile: 那得吃完。
@wait 700
李白: 走，回去。
@goto libai shimen+0,0,6 &
@goto dufu shimen_b+0,0,6 &
@cam libai~dufu wide
@wait 900
@fade paper 1500
@prop packD off
@time day
@weather none
@warp libai terrace
@pose libai sit
@warp dufu grass2
@pose dufu lie
@player hall
@wait 600
@fade clear 2000
@music songshan
@novel 我说，羊还剩一条腿。这是我想得出的最好的理由。杜甫翻开账本查了查，说确实还剩一条腿。李白说，那得吃完。就这样，他们把包袱又背了回来。我站在石门底下，腿有点软。我什么也没有改变。我只是知道这一天在书里是空的，就往里头放了一条羊腿。
> 今天没有什么事要做。
@cam free

// ---------- 多出来的一天 ----------
## ch4_libai_extra
@if !flag.c4_day_libai
  @set c4_day_libai
  @cam terrace mid
  @prop peb at libai/R model=pebble
  @act libai throw 1.4 at=river &
  @wait 650
  @prop peb to terrace+0,-14,60 2200 arc=5 &
  @wait 1500
  : 河太远了，扔下去要数到七，才没有声音。
  李白: 你听见响没有？
  我: 没有。
  李白: 我也没有。再来一个。
  ? 陪他扔
    @heart qi 1
    @bond libai 5
    @goto me terrace+.95,0,.05 face=river
    @cam me~libai mid
    @prop peb at me/R model=pebble
    @act me throw 1.4 at=river &
    @wait 650
    @prop peb to terrace+1,-14,60 2200 arc=5 &
    @wait 500
    @prop peb2 at libai/R model=pebble
    @act libai throw 1.4 at=river &
    @wait 650
    @prop peb2 to terrace+0,-14,60 2200 arc=6 &
    @wait 900
    : 我们扔了一上午。露台上能扔的都扔了，后来扔的是岑勋的棋子。
  ? 坐在旁边看
    @heart jing 1
    @bond libai 5
    @goto me terrace+.95,0,.05 face=river
    @pose player sit
    @cam libai~me mid
    @prop peb at libai/R model=pebble
    @act libai throw 1.4 at=river &
    @wait 650
    @prop peb to terrace+0,-14,60 2200 arc=5 &
    : 他扔一颗，说一个地方。扬州。洞庭。金陵。碎叶。
    李白: [[碎叶|d_suiye]]太远，那颗没扔到。
  @cam libai near
  李白: 贾淳。你早上那句，不是为了羊。
  @wait 1800
  我: 是为了羊。
  @prop peb at libai/R model=pebble
  @act libai nod 1
  @act libai throw 1.4 at=river &
  @wait 650
  @prop peb to terrace+0,-14,60 2200 arc=5 &
  @cam libai back
  @wait 1200
  @prop peb off
  @prop peb2 off
  @pose player idle
  @cam free
@else
  李白: 嘘。我什么都没干。别打断我。
@end

## ch4_dufu_extra
@if !flag.c4_day_dufu
  @set c4_day_dufu
  @cam dufu near
  @goto me dufu+1,0,.3 face=dufu
  @cam dufu full
  : 杜甫躺在草里，盯着天。躺得很不熟练，两只手不知道往哪儿放。
  杜甫: 太白兄叫我来的。说今天不准做事。
  @pose player sit
  @cam dufu~me near
  杜甫: 我已经躺了半个时辰了。接下来呢？
  ? “接下来还是躺。”
    @heart jing 1
    @bond dufu 5
    杜甫: ……云走得不齐。
    @look me dufu+0,6,3
    @wait 1500
    杜甫: 也挺好。
  ? “昨晚睡得好吗？”
    @heart qing 1
    @bond dufu 5
    杜甫: 山里冷，三个人两床被子。太白兄跟我[[盖一床|c_qiugongbei]]。
    @wait 700
    杜甫: 他抢被子。
    杜甫|smile: 我天亮的时候醒了一回，发现他把被子全给我了，自己盖着账本。
  @look me none
  @pose player idle
  @cam free
@else
  杜甫: 贾兄，你看那朵。像不像太白兄欠的那笔？
@end

## ch4_cen_extra
岑勋: 我包袱都收拾好了。太白兄说，吃完这条腿再走。
@wait 700
岑勋|smile: 我也不急。

## ch4_leg
@cam legcup near
: 那条羊腿搁在盘子当中，用一只碗扣着。扣碗的人怕猫。
@goto cat table+-1.9,0,1.6 now face=leg
@cam cat mid
: 猫坐在桌子对面，看着碗。
? 叫他们来吃吧
  -> ch4_leg_eat
? 再等等。不急
  : 我把碗重新扣好。

## ch4_leg_eat
@fade black 900
@time dusk
@warp libai seat1
@warp dufu seat2
@prop legcup off
@prop kn at dufu/R model=knife
@goto dufu table+0,0,.7 now face=leg
@prop leg to table+0,.43,1.35 0
@goto cat table+-1.9,0,1.6 now face=leg
@player seat5
@pose libai sit
@pose player sit
@cam dufu~leg near cut
@fade clear 1200
@act dufu knock 2 at=leg &
@wait 1900
@prop b1 at leg model=lambleg scale=.7
@prop b1 to cat+0,.05,.35 700 arc=.5
@cam cat near
@act cat eat 1.5 &
: 一条腿，五个人分。杜甫切的，每份一样大，剩下一小块骨头连着筋，给了猫。
@prop leg off
@prop kn off
@goto dufu seat2 now face=table
@pose dufu sit
@prop m1 at me/R model=lambleg scale=.8
@prop m2 at libai/R model=lambleg scale=.95
@prop m3 at cenxun/R model=lambleg scale=.8
@cam table wide
@act libai drink 3 &
@act me drink 3 &
@act cenxun drink 3 &
: 吃得很慢。谁也没有提石门。
@prop m1 off
@prop m2 off
@prop m3 off
@wait 1500
@prop nb at dufu+0,.3,.5 model=benzi
@cam dufu near
@pose dufu write
: 吃完了，杜甫翻开本子，舔了舔笔。
杜甫: 今日是九月——
@goto libai dufu d=.75 now
@cam libai~dufu hands cut
@act libai pickup hold=.5 &
@wait 1000
: 李白伸手，把那一页按住了。
@cam libai~dufu near
@wait 1500
李白: 今日不记。
杜甫: 不记？
李白: 你天天记，歇一天。今日是白来的。
@wait 2000
@cam dufu near
@rest libai
@goto libai libai+-.35,0,-.5 now face=dufu
@prop nb at dufu/L model=benzi
@pose dufu sit
@act dufu dust 1.4 &
@wait 700
@prop nb to dufu+.2,.02,.75 500 arc=.05
: 他把笔搁下，把本子合上，放到了桌子底下。
@pose dufu sit
杜甫|smile: 好。不记。
@wait 1500
> 所以后来的年谱、史传、考证，没有一本提过这一天。
> 我读到过那个空。我以前当是缺页。
@quote 李白: 今日不记。今日是白来的。
@novel 那一天什么也没有发生。李白在露台上往黄河里扔石子，杜甫躺在草里学着不做事，岑勋又没有走成。傍晚我们把那条羊腿吃了，分成五份，骨头给了猫。杜甫要把这天记下来，李白按住他的本子，说今日不记，今日是白来的。所以没有任何一本书提过这一天。我提一下：那天没有风，云走得不齐，李白的那块肉分得最大，是杜甫切的。
@bond libai 5
@bond dufu 5
@prop b1 off
@prop nb off
@set c4_extra_done
@fade black 1800
@time dawn
@weather leaves
@warp libai shimen
@warp dufu shimen_b
@pose libai idle
@pose dufu idle
@player gate
@pose player idle
@wait 900
@fade clear 1800
@music none
@cam free
: 又是早上。
@cam free

// ---------- 分别 ----------
## ch4_part
@pose libai idle
@pose dufu idle
@cam shimen wide
@if flag.one_more_day
  : 还是那块石头，还是那两条路。包袱里换成了十个饼。
  : 这回，我没有理由了。羊吃完了。
@end
@goto me shimen~shimen_b:.5+1.4,0,0 face=shimen~shimen_b:.5
@prop pot at libai/L model=gourd
@prop c1 at libai/R model=cup
@prop c2 at dufu/R model=cup
@prop c3 at me/R model=cup
@cam libai~dufu near
@act dufu give 1.6 at=libai &
@act libai give 1.6 at=dufu &
@wait 450
@fx drip dufu/R .5
@sfx pour
@wait 700
: 最后一点酒，三只杯子，一人半杯都不到。
@face libai me
@face dufu me
李白: “[[飞蓬|d_feipeng]]各自远。”
@wait 1500
李白: “且尽手中杯。”
@cam libai~dufu mid
@act libai toast 1.6 &
@act dufu toast 1.6 &
@act me toast 1.6
@act libai drink 2 &
@act dufu drink 2 &
@act me drink 2
@wait 1500
@pose libai idle
@prop pot off
@prop c1 to dufu/L 400 arc=.1 &
@prop c3 to dufu/L 400 arc=.1
@cam dufu hands
@act dufu dust 1.8
@prop c1 off
@prop c2 off
@prop c3 off
@goto dufu libai+.15,0,-.65 now face=libai
@cam dufu~libai near cut
@act dufu pat 1.8 at=libai &
: 他把三只杯子擦干净，叠好，包起来，放进李白的包袱里。
@if flag.dufu_draft
  @goto dufu me d=.9
  @cam dufu~me near
  @act me pat 1.3 &
  @act dufu nod 1.2 &
  : 他经过我身边的时候，看了一眼我放诗稿的那个口袋。我按了按。他点点头。
@end
杜甫: 贾兄，你鞋带。
@look me me+0,-1.6,.6
@cam me+0,.05,.15 near
@goto dufu shimen_b~shimen_c:.1 &
@face libai shimen+6,0,-2
: 我低头。系得好好的。
@look me none
@wait 900
: 再抬头，他已经转过身去了。
@goto dufu shimen+-2.6,0,5.4 now face=shimen+-9,0,12
@goto me shimen+0,0,2.6 now face=shimen+-9,0,12
@cam dufu over cut
@goto dufu shimen+-4,0,7 face=me
@wait 700
@goto dufu shimen+-7.5,0,10 face=me
@wait 700
@cam dufu over
@goto dufu shimen+-13,0,15 face=me
@act dufu think 1.8 &
@cam dufu wide
@wait 1500
: 三次。第三次走得太远，看不清脸了，只看见他抬手扶了一下簪子。
@goto dufu shimen_c &
@wait 2500
@hide dufu
@cam libai near
@goto me libai+.9,0,.2 now face=libai
@cam libai~me near cut
@face libai shimen+6,0,-2
李白: 他回头没有？
我: 回了三次。
@wait 1200
李白: 我就知道。
我: 你怎么不看？
@wait 2200
@cam libai close
李白: 我看了，他就走不成了。
@wait 1800
@cam libai~me near
李白|smile: 明年又不是见不着。
@wait 2000
? “嗯。明年。”
  @heart qing 1
  @bond libai 3
  @if flag.truth=='hidden'
    : 他看了看我。我没有看自己的手。我用了很大力气，没有看。
  @else
    : 我说得很快，很轻。他看了看我，没有说破。
  @end
? 什么也不说，把他的包袱带子系紧
  @heart jing 1
  @bond libai 4
  @prop fe at libai+.1,1.15,-.24 model=feather scale=.8
  @goto me libai+.05,0,-.65 face=libai
  @cam me~libai hands
  @act me take 1.3 at=libai
  @act me dust 1.4 at=libai
  @prop fe off
  : 带子上系着一根鸭毛。我绕过它，打了个死结。
? “你追上去，再说句话。”
  @heart hao 1
  @bond libai 3
  @bond dufu 2
  @wait 1200
  @cam libai mid
  @goto libai shimen_b face=shimen_c
  @act libai beckon 1.8 &
  李白: 杜二——！
  @sfx echo
  @wait 1800
  : 山把那两个字送出去很远，又送回来。没有人答。
  @wait 1200
  李白: ……饼有十个，他一个也没给自己留。
@if flag.truth=='told'
  李白: 十年是吧。
  @wait 1000
  李白: 那还能喝不少。
@elif flag.truth=='half'
  李白: 诗都在。你说的。
  我: 我说的。
@else
  李白: 贾淳，你下回来，早一点。
  @wait 900
  李白: 别老是等我又老了一截才来。
@end
@face libai shimen_d
@goto libai shimen_d &
@goto me shimen~shimen_d:.05 face=shimen_d &
@wait 1500
@cam libai over
@wait 3200
@cam me near
@wait 1200
@hide libai
@wait 1500
@set c4_parted
@quote 李白: 我看了，他就走不成了。
@if flag.one_more_day
  @novel 第三天早上，他们还是走了，一个往西，一个往东。杜甫回了三次头，李白一次也没有。他问我，他回头没有。我说回了三次。他说，我看了，他就走不成了。又说，明年又不是见不着。我比他们多知道一件事，但也比史书多知道一件事：那天之前，他们一起白过了一天。
@else
  @novel 他们在石门分手，一个往西，一个往东。杜甫回了三次头，李白一次也没有。他问我，他回头没有。我说回了三次。他说，我看了，他就走不成了。又说，明年又不是见不着。我当时要是开口说一句，哪怕说羊还剩一条腿呢。这句话我后来想了很多遍。
@end
@cam shimen wide
: 两条路上都没有人了。
@cam free

## ch4_exit
@if !flag.c4_parted
  : 下山的路。我还不想下山。
@else
  -> ch4_leave
@end

## ch4_leave
@prop note at gate+.05,.44,.8 model=sheet
@cam gate wide
: 我一个人走回山门。小桌还在，砚台里的墨还没干透。
@cam note+0,.1,0 near cut
: 桌上压着一片纸，字很小，写得很用力。
@wait 1200
: “贾淳。能饮。左鞋带常散。”
@wait 2000
@goto cat gate+.42,.44,.85 now face=note
@cam cat~note near
@fx ink gate+.15,.46,.82 .12
@goto me gate+.1,0,1.6 now face=gate
: 猫在“贾淳”旁边按了个爪印。
@prop ph at me/R model=phone
@act me think 2 &
@cam me near
> 手机。15%。
@wait 1200
@prop ph off
@cam gate wide
: 纸从山谷里漫上来，先是河没了声音，再是石门，再是路。
@unpaint 3500
@novel 我回到山门，杜甫记账的小桌还在，压着给我登的那条记录：贾淳，能饮，左鞋带常散。我想把它带走，纸已经从山谷里漫上来了。下一次再见到这个字迹，隔了十二年。那时他不用再替谁记酒账了。
@fade paper 2500
@chapter ch5

// ---------- 环境 ----------
## ch4_h_desk
@if flag.c4_met_dufu && !flag.c4_h_desk
  @set c4_h_desk
  @cam gate+0,.45,.84 near
  @act me pickup 1.4 &
  : 杜甫的账本摊在桌上。前头是账：“酒，酒，酒，盐，酒。”
  : 翻过来从后头看，是另一本：“太白兄云，昨夜月亮喝多了，扶着墙走的。”
  @cam free
  > 他说前头是花出去的，后头是挣回来的。后头那半本，已经快写不下了。
@else
  : “羽一根，白。”“羽一根，白。”“羽一根，灰。疑是鸽。”
@end

## ch4_h_hut
@if !flag.c4_h_terrace
  @set c4_h_terrace
  : 露台栏杆塌了一角，拿草绳拦着。草绳上挂了块木牌：“此处可死”。
  : 有人用朱笔把“死”划掉，改成“醉”。
@elif flag.c4_met_libai
  : 牌子背面还有字：“醉与死不同。甫。”下头是另一个人的笔迹：“差不多。白。”
@else
  : 牌子在风里翻来翻去。
@end

## ch4_h_seats
: 五个蒲团。最旧的那个中间磨穿了，露出稻草。那是岑勋的，说好住三天的那位。

## ch4_h_shimen
@if !flag.c4_h_shimen
  @set c4_h_shimen
  : 两块大石头对站着，中间过得去一匹马。石头上有不少人刻字，都是“某某到此”。
  : 有一处刻的是：“某某没走成”。
  > 看刀口，至少刻了五回。
@else
  : 风从石门中间过，声音有点像人吸气。
@end

// ---------- 闯关：投壶（modes/touhu.js） ----------
## ch4_trial_touhu
@if !flag.c4_trial_touhu
@set c4_trial_touhu
: 酒还没倒，岑勋先抱出来一只细脖子的壶。
岑勋: 开席之前，按古礼，先投壶。
李白: 什么古礼。就是不中的喝酒。
杜甫: 《礼记》上写着，每人四支。
李白: 你看，书上也让我们喝。
@mode touhu
@if result=='win'
  杜甫: 贾兄手稳。
  李白|laugh: 他是没喝。喝了你再看。
@else
  李白|laugh: 不中好！不中的有酒喝！
@end
@end
