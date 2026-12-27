// 尾声 —— 2026，清晨，修复室
// flags: c8_scroll c8_peel c8_log c8_note c8_phone c8_book c8_window c8_dream
// 结局判定顺序：stay → liubai；gongyue → gongyue；来得太急（意象<22 且 四人知己合计<240）→ mengxing；其余 → guren

## ch8_start
@if flag.final=='stay'
  -> ch8_zhou
@end
@if !flag.gongyue && count.images<22 && bond.libai+bond.dufu+bond.wangwei+bond.xiaoman<240
  @set c8_dream
@end
@music none
@time dawn
@goto me desk now face=desk+0,0,1
@act me bow hold=.5 &
@cam desk wide
@wait 1400
: 台灯还亮着。
: 窗外也亮了。两种光搅在一起，灯就显得有点多余。
@wait 800
@cam me side
: 我脸底下压着修复日志。
@rest me
@cam lamp near
> 灯果然没关。
@cam me near
@act me think 3 &
@fx drip me/R .3
: 右边袖口是湿的。也许是江水，也许是昨晚润命纸的水。
> 我闻了闻。闻不出来。
: 猫不在。
@wait 700
@cam desk mid
: 手卷还摊在桌上。
@music studio
@cam free
@if flag.c8_dream
  @novel 我是被冻醒的。暖气早停了，台灯还亮着，脸上印着日志的横格。我记得做了一个很长的梦，梦里走了许多路，有人喊我一个别的名字。再往下想，就像拿湿手去捏旧纸，一碰就没了。
@else
  @novel 我是被冻醒的。暖气早停了，台灯还亮着，脸上印着日志的横格。桌上那把镊子还在我昨晚放下的地方，水碗里的水还没干。照这么算，我出去了不到一夜。我坐着没动，先数了数：庐山，长安，辋川，嵩山，长安，白帝，当涂。数完又数了一遍，一个也没少。
@end

## ch8_desk
@if !flag.c8_scroll
  -> ch8_scroll
@elif !flag.c8_peel
  -> ch8_peel
@elif !flag.c8_book
  : 手卷摊在桌上，晾着。
  > 还想查一个字。书架上应该有。
@end

## ch8_scroll
@set c8_scroll
@goto me desk face=desk+0,0,1
@cam desk near
@if flag.c8_dream
  : 手卷不全是空白了。
  : 最右边有一道瀑布，很淡。旁边几笔山，没有画完。往左，就又是白纸。
  > 三位专家看了一下午。这几笔，他们不会漏看的。
  : 瀑布底下站着一个人，朝着画外面招手。没有画脸。
  @wait 900
  > 我应该认得的。
  @novel 纸上多了一道瀑布，几笔山，剩下的还是白。瀑布底下有个人在招手，我凑到灯下看了半天，没有脸。做我们这一行的有句话，叫不能强补：原来没有的，补上去就是假的。可是我总觉得，这一回不是原来没有，是我没有好好看。
  @cam free
  -> ch8_scroll_end
@end
: 手卷满了。
@wait 1200
: 从右往左。一道瀑布，底下坐着个人，看样子正跟水吵架。
: 一座灯楼，一个提灯的小孩，手叉在腰上。
@if flag.silence=='mediated'
  : 一堵墙。这一边有人吹笛子，那一边有人弹琴。谁也没抬头。
@else
  : 一片竹子，竹子里一张琴。弹琴的人背对着我。
@end
: 一条从天上下来的黄河，几个人，满桌的酒。
@if flag.burned
  : 一间地窖。一堆火，十几个孩子围着。火画得很暖。
@else
  : 一间地窖。十几个孩子挤在一起，旁边几只箱子，摞得整整齐齐。
@end
: 一条小船，三个人，画了两个。
: 最后是一条江，江边一块石头，石头上一只盏子。
@if flag.gongyue
  @wait 900
  : 再往左，本来该是卷尾的地方，还有一张长桌。
  : 桌上有月亮。坐满了人。有两个人挨着，中间一只杯子。
  : 靠近画外的这一头，摆着一张空凳子。
  > 那张不晃的。
@end
@wait 1000
@cam me near
> 我看了两遍才看出来。
@cam desk near
@prop myhand at desk+-.3,.2,.5 model=hand_bone rot=180
@prop myhand to desk+-.1,.09,.98 1600 arc=.02
@wait 700
@prop myhand to desk+-.3,.25,.4 900 arc=.02
@prop myhand off
: 每一处，都有一小块地方没有画。瀑布边上，灯底下，船尾。
@cam me close
: 不大，正好是一个人。肩膀有点塌，像伏了许多年案。
@wait 1400
> 画画的人没有忘。是留着的。
@if flag.gongyue
  @novel 三尺七寸的纸，从右到左全满了。我一处一处看过去，每一处都有一小块空白，形状都一样，是个有点驼背的人。只有卷尾那张长桌边上没有留空，留的是一张凳子。我伸手过去，在离纸一寸的地方停住了。手上有汗，不能碰画心，这是规矩。
@else
  @novel 三尺七寸的纸，从右到左全满了。我一处一处看过去，瀑布，灯楼，竹子，黄河，地窖，小船，江。每一处都有一小块空白没有画，形状都一样，是个有点驼背的人。鉴定意见上写着：画的内容，无。他们说得对，那卷纸从前看着是空的。空的是我。
@end
@illus shot
@cam free
-> ch8_scroll_end

## ch8_scroll_end
: 昨晚只揭开三寸的命纸，还翻在那儿。底下还压着一截。

## ch8_peel
@set c8_peel
@cam desk near
@goto me desk face=desk+0,0,1
@prop myhand at desk+.1,.12,.8 model=hand_tweezers rot=180
@prop myhand to desk+.55,.02,1.0 800 arc=.03
@prop myhand to desk+1.05,.08,1.0 5200 arc=.05 &
: 我重新蘸了水。一寸，两寸。
: “别信诗里写的。去见他们。”
: 还是那行简体字。
@sfx paper
@wait 1400
@prop myhand off
@cam small near
: 命纸揭到了头。那行字的左下角，还有几个小字。
@wait 1600
: “师父，写好了。”
@music none
@wait 2600
@if flag.c8_dream
  @cam me near
  : 每个字的最后一笔，都按得很重。
  > 师父。
  > 我没有收过徒弟。
  : 不知道为什么，我把镊子放下，坐了好一会儿。
  @novel 那行字后头还有几个小字：“师父，写好了。”我没有徒弟。可我看着那几个字，心里忽然一阵着急，好像有人在很远的地方把作业举起来给我看，举了很久，我却想不起该叫什么名字。
@else
  @cam me close
  > 每个字的最后一笔，都按得很重。
  > 不按住，它跑了怎么办。
  @wait 1200
  @cam desk mid
  @act me give 1.4 &
  @wait 700
  @sfx paper
  : 我把修复日志拉过来。昨天夜里我说，这是我的字。
  : 是我的字。我教的。
  @bond xiaoman 5
  @novel 我昨晚跟自己打赌，这行字是我写的。起笔、走势、那个懒得写满的“见”，样样都对，只有收笔不对。现在我知道是谁了。她一辈子只有一个老师，那老师只会写简体字，还总共没教过她几天。她说过，写好了，想办法给我。隔着一千二百多年，她把作业交上来了。
@end
@cam log near
: 日志还摊着。最后一栏，修复人，{name}。
? 在底下补一行。
  @set c8_log
  @prop myhand at desk+-.2,.06,.4 model=hand_pen rot=180
  @prop myhand to desk+-.4,.03,.6 500 arc=.02
  @sfx brush
  @prop myhand to desk+-.28,.03,.6 1400 arc=.01
  @if flag.c8_dream
    : 书者：待考。
  @else
    : 书者：小满。
    @prop myhand to desk+-.28,.022,.62 500 arc=0
    : 写到最后一笔，我按了按。
    @heart qing 1
  @end
? 就这样吧。
  @act me pickup 1.6 &
  @wait 600
  @sfx paper
  @wait 900
  @sfx paper
  : 我把日志合上，又打开，让它晾着。
@prop myhand off
@music studio
@if flag.c8_dream
  > 有一首诗，梦里有人说我背错了一个字。这个我倒还记得。
@else
  > 还有一个字要查。他说他写的是“看”。
@end
@cam free

## ch8_phone
@set c8_phone
@goto me phone face=phone+0,0,1
@prop myhand at desk+-1.6,.2,.4 model=hand_bone rot=180
@cam me side
@act me give 1.6 &
@wait 900
@prop myhand off
: 手机黑着。我插上充电器，等了一会儿，它亮了。
@prop ph at me/R model=phone_on
@act me think 40 &
@cam me side
: 小周，凌晨一点零八分：饺子我吃了。
: 录音停在十几秒的地方。
@cam me close
? 接着放。
  @sfx kids_b
  @rest me
  @act me think 60 &
  孩子们: ……望——明——月——
  孩子们: 低——头——思——故——乡——
  : 那个慢半拍的孩子，最后一个念完。
  : 一阵桌椅响。老师说：下课。
  @if flag.c8_dream
    > 一分零七秒。平平常常的一段录音。我听得有点鼻酸，大概是着凉了。
  @else
    @wait 700
    > “望明月”。这儿也错了一个。他没听着。
    > 要是听着了，大概要说，错得好。
    @heart qing 1
  @end
? 先不听。
  @rest me
  @act me nod 1 &
  > 留着。这回电是满的。

## ch8_window
@set c8_window
@goto me window face=window+0,0,2
@cam me back
@fx breath window+0,1.5,.3 .6
@wait 500
@cam window near
: 雪停了。天亮得很浅，月亮还没有下去，薄薄的一片，挂在对面楼顶上。
: 三辆共享单车还埋在雪里。
@if !flag.c8_dream
  > 是同一个。
@end
@cam free

## ch8_grandma
@cam book near
@prop myhand at desk+1.62,.05,.62 model=hand_bone rot=180
@prop myhand to desk+1.66,.02,.8 700 arc=0
: 外婆那本《唐诗三百首》。镇纸压了一夜，书角平了。
: “诗是有人在场的证据。”
> 我问过她，谁在场啊。她说，写诗的人呗。
> 想了想又说，也不一定只有他一个。
@prop myhand off
@cam free

## ch8_lamp
@cam lamp near
: 灯还亮着。
@goto me lamp face=lamp+0,0,1
? 关上。
  @cam me side
  @act me give hold=.45 at=lamp+0,0,1 &
  @wait 1300
  @rest me
  : 我又把手拿开了。再亮一会儿吧。
? 让它亮着。
  @cam me side
  @act me give 1.2 at=lamp+0,0,1 &
  @wait 500
  @act me shake 1 &
  : 灯罩有点烫手。它亮了一整夜，也没个人告诉它可以歇了。

## ch8_door
@goto me door face=door+0,0,2
@cam me back
: 走廊里还没有人。
> 不急着走。
@cam free

## ch8_corner
@cam desk over
: 画心右下角，那滴墨回来了。指甲盖大，没干透的样子。
: 比昨晚胖了一点。
@cam free

## ch8_shelf
@if !flag.c8_peel
  : 架子上全是等着修的书。最上一格，立着一套《李太白全集》。
  > 先把桌上的做完。
@else
  -> ch8_book
@end

## ch8_book
@set c8_book
@cam shelf near
@goto me shelf face=shelf+0,0,1
@act me pointup 1.4 at=shelf+0,0,1 &
@wait 700
@prop vol at shelf+.1,1.75,.5 model=book scale=1.1
@prop vol to me/R 500 arc=.05
@wait 300
@face me shelf+3,0,.4
@cam me near
: 《李太白全集》。我修过它的明刻本，手头这套是普通的排印本，随时可翻。
? 翻到《静夜思》。
  @sfx paper
  @rest me
  @act me think hold=.45 &
  : 目录里找了一会儿。在第六卷。
@cam me near
@act me think hold=.45 &
@cam me near
: “床前看月光，疑是地上霜。举头望山月，低头思故乡。”
@wait 1200
@if flag.c8_dream
  > 真的是“看”。梦里那个人没有骗我。
@else
  @cam me close
  > 看月光。
  > 白纸黑字，一直在这儿。我修了十年书，没有翻开过这一页。
@end
@wait 800
? 合上书。
  @rest me
  @cam me near
  @act me shake 1 &
  @sfx paper
  : 书脊压得太久，合不拢。我一松手，它自己又翻开了，翻到后头的一页。
? 再往后翻一翻。
  @rest me
  @cam me near
  @act me wipe 1 &
  @sfx paper
  : 纸很薄，一翻就是一叠，停在后头的一页。
@sfx paper
@wait 900
@cam me near
@act me think hold=.45 &
: 第二十卷。《把酒问月》。
@wait 1400
@cam me near
: 题目底下，有一行小字。是他自己注的。
@music none
@wait 2200
@cam me close
: “故人贾淳令予问之。”
@wait 3600
? 再看一遍。
  : “故人贾淳令予问之。”
? 去看后人的注。
  : 注家只写了一句。
@wait 1200
@cam me near
: “贾淳，生平不详。”
@wait 2400
@if flag.c8_dream
  @cam me close
  > 贾淳。
  : 我念出了声。这两个字在嘴里很熟，像小时候住过的一条街。
  > 是谁呢。
@else
  @cam me close
  > 黄河边上，月亮刚出来。我说，你替我问问月亮吧。
  > 他说，行。
  > 我喝多了，随口说的。说完就忘了。
  @wait 1400
  > “你托我的事，我办了。”
  > “忘啦？……忘了就算了。”
  @wait 1800
  @cam me back
  我: 假……假的吧。
@end
@wait 1600
@rest me
@prop vol off
@cine c7_wenyue
@poem c7_wenyue
@codex z_jiachun
@codex z_bajiu
@illus c7_wenyue
@if flag.c8_dream
  -> ch8_end_mengxing
@elif flag.gongyue
  -> ch8_end_gongyue
@else
  -> ch8_end_guren
@end

## ch8_end_guren
@music ending
@time day
@goto me desk now face=desk+0,0,1
@show xiaozhou door
@goto xiaozhou door+-.3,0,-.3 now face=desk
@cam door wide cut
@act xiaozhou dust 1.6 &
@sfx step_snow
: 走廊里的声控灯亮了。有人在跺脚上的雪。
@act me nod .1 &
@goto xiaozhou door~desk:0.45 face=me &
@wait 900
@face me xiaozhou
@cam xiaozhou near
小周: 你又一晚上没走？
@cam me near
我: 走了。
@goto xiaozhou me d=1.4
@cam me~xiaozhou near
小周: 走哪儿去了？
@wait 700
@cam me close
我: 见了几个人。
@cam xiaozhou near
@act xiaozhou think 1.6 &
小周: ……谁啊？
? 几个老朋友。
  @cam me near
? 说了你也不信。
  @act xiaozhou laugh 1.4 &
  @cam me~xiaozhou near
? 我徒弟。
  @act me pat 1.4 at=desk+0,0,1 &
  @cam me near
@if flag.told_line
  @novel 他的诗，我十岁以前就会背几十首。背的时候从来没有想过，那是写给谁看的，写的时候边上有没有人。《把酒问月》我也读过，题目下面那行小字，眼睛扫过去就算了，跟所有人一样。注家说此人生平不详。这话不算错。他的生平统共只有那么几天，散在三十七年里，每回来都空着手，走的时候也不打招呼。
@else
  @novel 《把酒问月》我从前读过，题目下面那行小字，眼睛扫过去就算了，跟所有人一样。注家说此人生平不详。我想起庐山那个晚上，他一回头，满脸是水，问我听见没有。原来从那时候起他就在找一个听见的人。他找着了，还怕别人不知道，在题目底下，老老实实写上了我的名字。
@end
@novel 那卷东西后来送走了。鉴定意见重写了一份，专家们为画里那一块一块的空白开了两天会，有人说是避讳，有人说是虫蛀，有人说是未完成。会上问修复师的意见。我说，留白。他们都点头，记了下来。其实我说的不是那个意思。
@novel 上个月有小学又请我去讲座。我教孩子们写字，教到最后一笔，听见自己说：“按住，不然字会跑。”有个小姑娘按得特别用力，把纸都戳破了。我说，写得好。
@goto me desk+-.05,0,0 face=desk+0,0,1 &
@goto xiaozhou desk+-.85,0,.05 face=desk+0,0,1 &
@cam desk wide
@wait 1400
@fade paper 2600
@ending end_guren

## ch8_end_gongyue
@music ending
@time day
@prop mg at me/R model=mug
@cam window wide
@goto me shelf now face=shelf+0,0,1
@prop vol at me/L model=book scale=1.1
@cam me side cut
@act me pointup 1.6 &
@wait 600
@prop vol to shelf+.1,1.75,.5 400 arc=.03
@wait 600
@goto me window now face=window+0,0,2
@cam me back cut
@act me toast hold=.45 &
@wait 600
: 窗外那片月亮快要看不见了。我朝它举了举手里的杯子。是昨晚的凉白开。
@wait 1400
@cam me near
我: 问过了啊。
@wait 1200
@rest me
@show xiaozhou door
@goto xiaozhou door+-.3,0,-.3 now face=me
@act xiaozhou dust 1.6 &
@sfx step_snow
@goto xiaozhou me d=1.1
@face me xiaozhou
@cam me~xiaozhou near
小周: 你跟谁喝呢？
? 都在。
? 你也来一杯。
  @prop mg2 at desk+-1.4,.03,.75 model=mug
  @goto xiaozhou phone face=phone+0,0,1
  @act xiaozhou give 1.2 &
  @wait 500
  @prop mg2 to xiaozhou/R 260 arc=.05
  @wait 500
  @goto xiaozhou me d=.9
  @cam me~xiaozhou hands
  @act me toast 1.6 at=xiaozhou &
  @act xiaozhou toast 1.6 at=me &
  @wait 700
  @sfx clink
  @wait 700
  : 小周莫名其妙地跟我碰了一下。
@goto me phone+-.6,0,0 face=phone+-.6,0,1
@cam me hands
@act me give 1.3 at=phone+-.6,0,1 &
@wait 550
@prop mg to desk+-2.0,.04,.72 260 arc=.03
@sfx clink
: “当”的一声。很像一只小金龟。
@novel “今人不见古时月，今月曾经照古人。”他写的时候不知道有没有想过，有一天这两句会倒过来：有一个今人见过了古时的月亮，还有几个古人，见过了今天的我。这笔账杜甫大概算得清楚。
@novel 后来有人写文章，考证李白和王维为什么从不提到对方，列了七条理由，条条有出处。我读得很认真，在边上用铅笔写了一句，写完又擦了。没有证据的话不能乱讲，这是规矩。我只是知道，那天晚上的酒倒得很稳，一滴也没有洒。
@novel 每年上元，我都把灯开着，不关。桌上多摆几只杯子。小周问过一回，后来不问了，来的时候自己带饺子。晴天的晚上，月亮从那扇朝南的窗子进来，在每只杯子里都放一个，谁也不偏。
@prop mc1 at desk+-.9,.04,.72 model=cup
@prop mc2 at desk+-.6,.04,.8 model=cup
@prop mc3 at desk+-.75,.04,.62 model=cup
@cam window wide
@wait 900
@fade paper 2800
@ending end_gongyue

## ch8_end_mengxing
@music ending
@time day
@goto me desk now face=desk+0,0,1
@cam desk wide
@cam me near
@act me wipe 1.8 &
@wait 800
: 是水。
> 奇怪。
@show xiaozhou door
@goto xiaozhou door+-.3,0,-.3 now face=me
@cam door wide
@goto xiaozhou me d=1.3 &
@wait 1200
@face me xiaozhou
小周: 你又一晚上没走？……怎么了这是？
@cam me~xiaozhou near
我: 没事。一首诗。
小周: 写什么的？
@wait 900
@cam me close
我: 问月亮的。
@face me desk+0,0,1
@goto xiaozhou desk+-.8,0,.05 face=desk+0,0,1
@cam desk wide
@act xiaozhou bow_deep hold=.35 &
@wait 900
小周: 还是空的多。
@rest xiaozhou
@cam me near
我: 嗯。来得太急，没顾上看。
> 我说完，自己也不知道是什么意思。
@novel 那卷手卷后来又合上了。瀑布还在，招手的人还在，其余都是白的。我在病害情况那一栏写：画面大部缺失，原因不明。写完觉得不对，缺失的好像不是画。
@novel 贾淳，生平不详。我去图书馆查过几天，把能找的书都翻了，什么也没查到。奇怪的是，每次念到这个名字，我都想答应一声。
@novel 那滴墨还在右下角，指甲盖大，没干透的样子。有时候我加班晚了，会觉得它在看我，像是在等我什么时候有空，再走慢一点，重来一趟。
@fade paper 2600
@ending end_mengxing

// ───────── 留白：玩家没有回来 ─────────
## ch8_zhou
@set c8_scroll
@set c8_book
@hide player
@music none
@time dawn
@cam door wide
@wait 1200
: 早上八点一刻。修复室的门没有锁。
@show xiaozhou door
@goto xiaozhou door+-.1,0,-.2 now face=desk
@goto xiaozhou door+-.1,0,-.7 speed=1
@act xiaozhou dust 1.4 &
小周: 三楼的灯又亮了一宿，大爷让我来问问，电费算谁的——
@cam desk wide
@wait 1600
@cam xiaozhou back
@act xiaozhou startle .8 &
: 椅子是空的。
@cam desk mid
@goto xiaozhou desk &
: 台灯亮着。水碗里的水还没干，镊子搁在碗沿上。
@goto xiaozhou desk face=desk+0,0,1
@look xiaozhou door
@cam xiaozhou near
小周: ……人呢？
@look xiaozhou none
@cam log near
: 桌上摊着修复日志。日期，品名，病害情况。修复人：{name}。
: 旁边是那卷手卷。
@cam desk near
@wait 1000
@cam xiaozhou near
小周: 不是说空白的吗？
@cam desk near
: 从右到左，画满了。瀑布，灯楼，竹子，黄河，一条小船，一条江。
: 每一处都有同一个人。站在瀑布边上的，灯底下的，船尾的。肩膀有点塌。
: 到了江边，画里的季节变了。两个人抬着一口书箱，在开春的泥路上走。
: 前头那个女子回着头。后头那个抬起脸，正往画外面看。
@wait 1600
@act xiaozhou give 1.6 at=desk+-.6,0,1 &
@cam xiaozhou side
@sfx creak
@wait 1000
@wait 1400
@cam xiaozhou close
小周: ……你怎么穿成这样。
? 看看翻开的命纸底下
@act xiaozhou bow_deep hold=.35 &
@cam desk over
: 命纸底下有一行字。
: “别信诗里写的。去见他们。”
@rest xiaozhou
@cam xiaozhou near
小周: 简体字？
@look xiaozhou desk+-.5,0,.6
@wait 700
@look xiaozhou desk+.3,0,1
@wait 700
@look xiaozhou desk+-.5,0,.6
@wait 500
@look xiaozhou none
@wait 900
小周: 假……假的吧。
@wait 1600
@cam desk near
@prop myhand at desk+.1,.12,.8 model=hand_tweezers_z rot=180
@prop myhand to desk+.55,.02,1.0 800 arc=.03
@set c8_peel
@prop myhand to desk+1.05,.08,1.0 5200 arc=.05 &
: 命纸还剩一截没有揭。小周坐下来，蘸了水。
@sfx paper
@wait 1600
@prop myhand off
@cam small near
: 底下还有一行小字，同一个人写的。
: “小周：灯忘了关。饺子你吃吧。”
@wait 3000
@cam xiaozhou near
@act xiaozhou sad 6 &
: 小周坐了很久。
@illus shot
@novel 写到这里，纸不多了。小满问，我们自己的这些事，要不要也抄一份。我说抄吧。她又问，抄了给谁看？我想起那间屋子，那盏灯，还有一个每天来敲门、问我走不走的人。我说，给一个朋友。
@novel 画是请人画的。画师问我站在哪儿，我说哪儿都有我。他嫌麻烦，加了三十文。小满的话写在哪儿丢不了，我早就教过她了，如今轮到我自己写。我写了两行，一行给从前的我，一行给小周。写完把命纸覆上去，刷平，压好。手艺没有丢。
: 卷尾还有几个字，墨色浅些，两种笔迹，挤在一起。
: “小满、贾淳同抄。”
小周: 贾淳？
: 这两个字，是{name}的笔迹。
? 去书架上查一查
@cam shelf near
@goto xiaozhou shelf now face=shelf+0,0,1
@cam xiaozhou side cut
@act xiaozhou pointup 1.6 &
@wait 700
@prop vol at shelf+.1,1.75,.5 model=book scale=1.1
@prop vol to xiaozhou/R 500 arc=.05
@face xiaozhou shelf+3,0,.4
@wait 500
@act xiaozhou think hold=.45 &
@cam xiaozhou near
: 小周也不知道该从哪儿找起，就一页一页地翻。
: 窗外有人扫雪。翻到第二十卷，扫雪的声音停了。
@wait 1200
@cam xiaozhou mid
: 《把酒问月》。
: 题目底下，有一行小字。
@wait 2400
@cam xiaozhou close
: “故人贾淳令予问之。”
@wait 3600
: 后人的注只有一句：贾淳，生平不详。
@wait 2400
@rest xiaozhou
@prop vol off
@cine c7_wenyue
@poem c7_wenyue
@codex z_jiachun
@codex z_bajiu
@illus c7_wenyue
@music ending
@time day
@cam desk wide
: 太阳照到桌子上了。台灯还亮着，已经看不出来。
@goto xiaozhou lamp now face=lamp+0,0,1
@cam xiaozhou side cut
@act xiaozhou give 1.6 &
@wait 750
@api lamp off
@sfx tap
@wait 700
@wait 1200
@goto xiaozhou chair+.62,0,-.35 face=chair
@cam xiaozhou mid
@act xiaozhou think 1.2
@prop nt at xiaozhou/R model=note_up
@act xiaozhou give 1.5 at=chair &
@wait 600
@prop nt to chair+0,.88,-.23 350 arc=.02
@prop nt at chair+.045,.86,-.225 model=note_up rot=168
@wait 600
@cam nt near
: 四个字，贴在椅背上。
: “加班去了。”
@wait 1600
@novel 我们走了很多地方，收回来的诗，后来装满了十一口箱子。有的有名字，有的没有。小满老了，字还是一笔一笔按得很重。我也老了，这件事她盼了许多年。有天晚上她眯着眼睛看我的白头发，很满意地说：“师父，你总算有点样子了。”
@novel 太白的诗里没有写过我，这我早就不计较了。只有一件事一直惦记着：黄河边上我托他问月亮，他说问过了，我却忘了问他，月亮怎么说。前些天翻箱子，翻出一张他的旧稿。我看了看题目底下那行小字，把它放回去，跟别的诗放在一起，没有告诉小满。
@fade paper 2800
@ending end_liubai
