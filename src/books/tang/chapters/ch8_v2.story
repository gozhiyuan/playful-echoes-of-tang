// 尾声 晨光（V2）—— 2026，清晨，修复室。题注“故人贾淳令予问之”只在这一章说破
// flags 沿用 V1：c8_scroll c8_peel c8_log c8_phone c8_book c8_window c8_dream；新：c8_keeps_on c8_zhou_in c8_noted c8_cups c8_k1 c8_k2 c8_k3
// 结局判定顺序不变：stay → liubai；gongyue → gongyue；来得太急（意象<66 且 四人情分合计<172；随机走一遍意象 58–81、情分 155–269，约一成人）→ mengxing；其余 → guren

## ch8_start
@peel off
@if flag.final=='stay'
  -> ch8_zhou
@end
@if !flag.gongyue && count.images<66 && bond.libai+bond.dufu+bond.wangwei+bond.xiaoman<172
  @set c8_dream
@end
@music none
@cam m_desk wide
@wait 1000
: 台灯还亮着。窗外也亮了。两种光搅在一起，灯就显得有点多余。
@cam me near
> 灯果然没关。
: 我脸底下压着修复日志。右边袖口是湿的。
> 也许是江水，也许是昨晚润命纸的水。我闻了闻，闻不出来。
@if flag.leave_cup7=='take' && !flag.c8_dream
  @hand me me/B 700
  @prop cp at me/R model=cup
  @hand me m_desk_on+-.12,0,0,y stay
  @cam m_desk hands
  : 怀里硌着一样东西。我掏出来，放在灯底下。
  : 一只盏子，缺了口。还是凉的。
  > 这就不好写进日志了。
  @prop cp off
  @hand me none
@elif flag.c8_dream
  : 怀里好像该有样东西。摸了摸，没有。
@end
: 猫不在。手卷还摊在桌上。
@music studio
@cam free
@if flag.c8_dream
  @novel 我是被冻醒的。暖气早停了，台灯还亮着，脸上印着日志的横格。我记得做了一个很长的梦，梦里走了许多路，有人喊我一个别的名字。再往下想，就像拿湿手去捏旧纸，一碰就没了。
@else
  @novel 我是被冻醒的。暖气早停了，台灯还亮着，脸上印着日志的横格。桌上那把镊子还在我昨晚放下的地方，水碗里的水还没干。照这么算，我出去了不到一夜。我坐着没动，先数了数去过的地方。数完又数了一遍，一个也没少。
@end

## ch8_desk
@if !flag.c8_scroll
  -> ch8_scroll
@elif !flag.c8_peel
  -> ch8_peel
@else
  : 手卷摊着，晾着。凑近了看，画里还有几条很淡的路，没有上色。
  : 右下角那滴墨，朝着最右边那道瀑布，伸出了一只很小的爪子。
  > 不急。它认得路。
@end

## ch8_scroll
@set c8_scroll
@goto me m_desk_me
@if flag.c8_dream
  @cam m_desk near
  : 手卷不全是空白了。最右边有一道瀑布，很淡。旁边几笔山，没有画完。
  : 瀑布底下站着一个人，朝着画外面招手。没有画脸。
  @wait 700
  > 我应该认得的。
  @novel 纸上多了一道瀑布，几笔山，剩下的还是白。瀑布底下有个人在招手，我凑到灯下看了半天，没有脸。做我们这一行的有句话，叫不能强补：原来没有的，补上去就是假的。
  @cam free
  -> ch8_scroll_end
@end
@cg c8_full pan 12000
: 手卷满了。
@cg to fall
: 从右往左。一道瀑布，底下坐着个人，看样子正跟水吵架。
@cg to lamp
: 一座灯楼，一个提灯的小孩，手叉在腰上。
@cg to wang
@if flag.silence=='mediated'
  : 一堵墙。这一边有人吹笛子，那一边有人弹琴。谁也没抬头。
@elif flag.ww_friend=='friend'
  : 一张石桌，两只杯子。弹琴的人往边上让了让。
@else
  : 一片竹子，竹子里一张琴。弹琴的人背对着我。
@end
@cg to river
: 一条从天上下来的黄河，几个人，满桌的酒。
@cg to cellar
@if flag.burned
  : 一间地窖。一堆火，十几个孩子围着。火画得很暖。
@else
  : 一间地窖。十几个孩子挤在一起，旁边几只箱子，摞得整整齐齐。
@end
@cg to boat
: 一条小船，三个人，画了两个。
@if flag.leave_tree=='tree'
  @cg to tree
  : 岸上一棵大树，春天落着叶子。
@end
@if flag.w8_in
  @cg to door
  : 雨夜，一扇开着的门。两个白头发的人，中间一盏灯。
@end
@cg to rock
@if flag.leave_cup7=='take'
  : 最后是一条江，江边一块石头。石头上少了样东西，有个圆圆的印子。
@else
  : 最后是一条江，江边一块石头，石头上一只盏子。
@end
@if flag.gongyue
  @cg to table
  : 再往左，本来该是卷尾的地方，还有一张长桌。桌上有月亮，坐满了人。
  : 靠近画外的这一头，摆着一张空凳子。
@end
@wait 800
@cg to all 9000
> 我看了两遍才看出来。
@cg to fall 2600 1.7
: 每一处，都有一小块地方没有画。瀑布边上，灯底下，船上。
@cg to boat 2800 1.7
: 不大，正好是一个人。肩膀有点塌，像伏了许多年案。
@wait 1000
> 画画的人没有忘。是留着的。
@cg none
@if flag.gongyue
  @novel 三尺七寸的纸，从右到左全满了。我一处一处看过去，每一处都有一小块空白，形状都一样，是个有点驼背的人。只有卷尾那张长桌边上没有留空，留的是一张凳子。我伸手过去，在离纸一寸的地方停住了。手上有汗，不能碰画心，这是规矩。
@else
  @novel 三尺七寸的纸，从右到左全满了。我一处一处看过去。每一处都有一小块空白没有画，形状都一样，是个有点驼背的人。鉴定意见上写着：画的内容，无。
@end
@illus shot
@cam free
-> ch8_scroll_end

## ch8_scroll_end
: 昨晚只揭开三寸的命纸，还翻在那儿。底下还压着一截。

## ch8_peel
@set c8_peel
@goto me m_desk_me
@cam m_desk near
: 我重新蘸了水。一寸，两寸。“别信诗里写的。去见他们。”
@sfx paper
@wait 1000
: 命纸揭到了头。那行字的左下角，还有几个小字。
@music none
@wait 1400
: “师父，写好了。”
@wait 2200
@cam me near
> 每个字的最后一笔，都按到了底。
@if flag.c8_dream
  > 师父。我没有收过徒弟。
  @hand me m_desk_on 1200
  : 不知道为什么，我把镊子放下，坐了好一会儿。
  @novel 那行字后头还有几个小字：“师父，写好了。”我没有徒弟。可我看着那几个字，心里忽然一阵着急，好像有人在很远的地方把作业举起来给我看，举了很久，我却想不起该叫什么名字。
@else
  > 不按住，它跑了怎么办。
  : 我把修复日志拉过来。昨天夜里我说，这是我的字。
  : 是我的字。我教的。
  @novel 我昨晚跟自己打赌，这行字是我写的。起笔、走势、那个懒得写满的“见”，样样都对，只有收笔不对。现在我知道是谁了。她一辈子只有一个老师，那老师只会写简体字，还总共没教过她几天。她说过，写好了，想办法给我。隔着一千二百多年，她把作业交上来了。
@end
: 日志还摊着。最后一栏，修复人，{name}。
? 在底下补一行。
  @set c8_log
  @if flag.c8_dream
    @sfx brush
    : 书者：待考。
  @else
    : 书者：小满。
    @mode stroke
    @if result=='held'
      > 一个也没跑。
    @else
      : 跑了一点。我没有描。
    @end
    @heart qing 1
  @end
? 把修复人那一栏改一改。 {if !flag.c8_dream}
  @set c8_jia
  @sfx brush
  @cam m_desk hands
  @hand me m_desk_on 2200 &
  @if name=='贾淳'
    : 我把贾淳划掉一道，在旁边写上：贾淳。
    : 看了看，又描了一遍。
    > 划掉的那个是我爸起的。这个不是。
  @else
    : 我把{name}划掉一道，在旁边写上：贾淳。
    > 三十七年，叫顺口了。
  @end
? 就这样吧。
  @cam m_desk hands
  @hand me m_desk_on LR 1800 &
  : 我把日志合上，又打开，让它晾着。
@if !flag.c8_dream
  @bond xiaoman 5
@end
@music studio
@set c8_keeps_on
@if flag.c8_dream
  > 有一首诗，梦里有人说我背错了一个字。这个我倒还记得。
@else
  > 还有一个字要查。他说他写的是“看”。
@end
@cam free

## ch8_phone
@set c8_phone
@prop ph at me/R model=phone
@cam m_phone near
@if flag.c7_pct=='keep'
  : 手机还亮得起来。百分之一，它自己撑了一夜。
@else
  @hand me m_phone_on 1600 &
  : 手机黑着。我插上充电器，等了一会儿，它亮了。
@end
: 小周，凌晨一点零八分：饺子我吃了。改天再给你带。
@if flag.x_yeyu_done
  : 底下还有一条：你什么时候回来啊？
  > 有人也这么问过。那个人回了四句，没写哪天。
@end
@if flag.c7_pct=='rec'
  -> ch8_phone_rec
@elif flag.c7_pct=='keep'
  -> ch8_phone_keep
@end
: 录音停在十几秒的地方。
? 接着放。
  @road c8_rest
  @sfx kids_b
  孩子们: ……望——明——月——
  孩子们: 低——头——思——故——乡——
  : 那个慢半拍的孩子，最后一个念完。一阵桌椅响。老师说：下课。
  @if flag.c8_dream
    > 平平常常的一段录音。我听得有点鼻酸，大概是着凉了。
  @else
    > “望明月”。这儿也错了一个。他没听着。
    > 要是听着了，大概要说，错得好。
    @heart qing 1
  @end
? 先不听。
  > 留着。这回电是满的。
@prop ph off
@cam free

// 最后一点电，录了他
## ch8_phone_rec
: 录音那一栏，多了一段新的。四秒。
@music none
@road c8_rec
@wait 900
: 没有诗。有人咳了一声，灯花爆了一下。
: 有个人说：“……睡着了没有？”
@wait 2600
@if flag.c8_dream
  > 不认得这个声音。
  : 我又放了一遍。
@else
  我: 没有。
  @heart qing 1
@end
@wait 1200
@music studio
@prop ph off
@cam free

// 最后一点电，没有动
## ch8_phone_keep
: 那段录音，还剩五十几秒。
? 放完它。
  @road c8_rest
  @sfx kids_b
  孩子们: ……望——明——月——
  孩子们: 低——头——思——故——乡——
  : 那个慢半拍的孩子，最后一个念完。老师说：下课。三十几张凳子一起响。
  : 一分零七秒，头一回放到了头。屏幕黑了。
  @heart qing 1
? 还是留着。
  @if flag.c8_dream
    > 好像有人跟我约过，看谁先舍得。
  @else
    > 他那半首，不知道写完了没有。
  @end
@prop ph off
@cam free

## ch8_window
@cam m_window wide
: 雪停了。月亮还没有下去，薄薄的一片，挂在对面楼顶上。
: 三辆共享单车还埋在雪里。
@if !flag.c8_dream
  > 是同一个。
@end
@set c8_window
@cam free

## ch8_grandma
@if flag.c8_keeps_on && !flag.c8_kdone
  -> ch8_keeps
@end
@cam m_book near
: 外婆那本《唐诗三百首》。压了一夜，书角平了。
: “诗是有人在场的证据。”
> 我问过她，谁在场啊。她说，写诗的人呗。想了想又说，也不一定只有他一个。
@cam free

## ch8_keeps
@set c8_kdone
@goto me m_book
@cam m_kshu near
@if flag.c8_dream
  : 外婆的书旁边，多了一本线装的书。昨晚没有。
  @hand me m_kshu 1600
  @set c8_h_shu
  @prop kb at m_kshu y=0 model=tashu
  @sfx paper
  : 前头几页有字，还配了图。越往后，字越少，后来就全是白的。
  > 第一句是：“那年冬天我三十出头，在西安修古书。”
  @cam m_kshu face
  > 我没有写过书。
  ? 收进抽屉。
    @prop kb to me/R 500
    @act me reach
    : 抽屉里有个地方，大小正好。
    @prop kb off
  ? 就摊在桌上。
    @cam m_kshu near
    @sfx paper
    : 风从窗缝里进来，把它翻回了第一页。
  @cam free
@else
  : 外婆的书旁边，多了几样东西。昨晚没有。
  : 一本线装的书，一个小手卷，一叠用麻线捆着的信。
  -> ch8_keeps_look
@end

## ch8_keeps_look
? 翻开那本书。 {if !flag.c8_k1}
  @set c8_k1
  @cam m_kshu near
  @hand me m_kshu 1400
  @set c8_h_shu
  @prop kb at m_kshu y=0 model=tashu
  @sfx paper
  : 第一句是：“那年冬天我三十出头，在西安修古书。”
  @cam m_kshu face
  > 我没有写过书。
  @cam m_kshu near
  @hand me m_kshu r=.12 2600 &
  : 往后翻，每一夜都在，哪天说了什么，没说什么，都在。还配了图。
  > 图里那个人，肩膀画得也太塌了。
  @music dip 3
  @hand me m_kshu+.05,.01,.02 R stay 900
  @sfx paper .5
  : 有一页裂过，背面托了纸。手指头走过去，几乎觉不出来。
  @wait 700
  > 托纸的手法是我的。这本我没修过。
  @hand me none
  @sfx paper
  @prop kb off
  @set c8_h_shu false
  -> ch8_keeps_look
? 解开小手卷。 {if !flag.c8_k2}
  @set c8_k2
  @cam m_kshu near
  @hand me m_kjuan LR r=.1 1500
  @set c8_h_juan
  @sfx paper
  @if flag.verse_ch1 || flag.verse_ch2 || flag.verse_ch3 || flag.verse_ch4 || flag.verse_ch5 || flag.verse_c6 || flag.verse_ch7
    @prop kj at m_kjuan+0,0,-.045 model=juan_wo
    @cam m_kjuan near
    @wait 1200
    : 是我的诗。一句一句，都还记得是在哪儿接上的。
    > 有两处不通。他说过，别改。
    @if flag.verse_ch7_off
      : 末一首旁边，有一行小字。
      : “{f:verse_ch7_best}”，一作“{f:verse_ch7_mis}”。
      @cam m_kshu face
      > 我校过几千个“一作”。头一回知道，另外那个字是怎么来的。
    @end
  @else
    @prop kj at m_kjuan+0,0,-.045 model=juan_bai
    : 一卷白纸，裁好了，裱好了，连轴头都装上了。
    @cam m_kshu face
    > 有人给我留了地方。
  @end
  @prop kj off
  @set c8_h_juan false
  -> ch8_keeps_look
? 看看那叠信。 {if !flag.c8_k3}
  @set c8_k3
  @cam m_kshu near
  @hand me m_kxin 1200
  @cam m_kshu face
  @act me read 12 &
  : 收信人写的都是“贾兄”。有一封写的是“师父”。
  @if flag.w8_in
    : 有一封是包盐的纸，字很用力，开头是“阿叔”。
  @end
  > 没有贴邮票。
  @rest me
  -> ch8_keeps_look
? 捆好，放回去。
  @cam m_kshu near
  @hand me m_kxin LR r=.06 1600
  @cam free
? 让它们晾着。
  @cam m_kshu near
  : 光照过来，纸边上浮着一层细毛。
  @cam free

## ch8_lamp
@if flag.x_xuetao_done
  @cam m_lamp hands
  : 灯座底下压着一捆裁下来的白边，捋得很齐。
  > 补别人的。她的，别补。
  @cam free
@end
: 灯还亮着。
? 关上。
  : 我伸了手，又拿开了。再亮一会儿吧。
? 让它亮着。
  : 灯罩有点烫手。亮了一整夜，也没个人告诉它可以歇了。

## ch8_door
@if flag.x_zhuang_done
  : 门背后挂着一块小木牌，黑得发亮，字磨得只剩半边。
  @act me reach 2 at=m_door &
  @if flag.x_zhuang_cui
    : 摸得出来，头一个字上头有座山。
    > 崔。她刻得深。
  @else
    : 摸得出来，头一个字上头有个屋顶。
    > 客。你没说，她就没改。
  @end
@end
: 走廊里还没有人。
> 不急着走。

## ch8_idle
@cam free

## ch8_shelf
@if !flag.c8_peel
  : 架子上全是等着修的书。最上一格，立着一套《李太白全集》。
  > 先把桌上的做完。
@else
  -> ch8_book
@end

// 藏诗：长沙窑的酒壶。序章里翻过架子第二层的人才看得见
## ch8_hu
@goto me m_pot_me+.85,0,.1 face=m_pot
@cam m_pot near
@plate c8_hu
: 寄放的那只酒壶，不知道谁挪到了窗光底下。
: 缺的那片还缺着。字倒是看得比夜里清楚。
> “[[君生我未生|c8_hu]]，我生君已老。君恨我生迟，我恨君生——”
: 缺口就在这儿。
> 一千多年前，窑上的人把这四句写在壶肚子上，好多卖几文钱。
@cam me near
@if flag.c8_dream
  > 说的是谁和谁，我一时想不起来。
@else
  > 从前我以为，这是一男一女的事。
  > 有个人，我头一回见他，他二十五。再见，四十三。再见，六十二。
  > 我一天也没有老。
  > 他从来没说过恨我来得迟。他只说，下回，早点来。
@end
? 在日志上，替它补一个“早”。
  @set c8_hu zao
  @sfx brush
  @cam m_pot hands
  @prop nt at m_pot_on+-.26,-.095,.1,y model=note
  @hand me m_pot_on+-.26,-.08,.12,y stay &
  : 我写了一个“早”，写在纸上，没有写在壶上。
? 空着。原来没有的，不能补。
  @set c8_hu kong
  @cam m_pot hands
  @hand me m_pot_on r=.09 1800 &
  : 我拿软毛刷把缺口扫干净。谁念到这儿，都会自己念出来。
  > 缺的那一片，就在念的人嘴里。
@hand me m_pot_on LR r=.09 stay &
: 我把壶转过来。没有落款。底上一个指头印，是烧的时候留下的。
@if !flag.c8_dream
  > 没名没姓的诗，命最长。有人跟我说过。
@end
@poem c8_hu
@codex c8_hu
@road c8_hu
@heart qing 1
@prop nt off
@cam free
@novel 那只酒壶上的诗，没有收进《全唐诗》，因为没有人知道是谁写的。它在土里待了一千多年，跟一堆碎碗在一起。写的人大概也没想过要留下来，只想把壶卖出去。君生我未生，我生君已老。二十个字里，一个人和另一个人一直没有碰上。可是卖壶的把他们写在了一起。

// ───────── 一行小字 ─────────

## ch8_book
@set c8_book
@goto me m_shelf_me
@cam m_shelf near
@prop vol at me/R model=book
: 《李太白全集》。我修过它的明刻本，手头这套是普通的排印本，随时可翻。
: 目录里找了一会儿。《静夜思》，在第六卷。
@cam me near
: “床前看月光，疑是地上霜。举头望山月，低头思故乡。”
@poem c8_jingye
@wait 1000
@if flag.c8_dream
  > 真的是“看”。梦里那个人没有骗我。
@else
  > 看月光。
  > 白纸黑字，一直在这儿。我修了十年书，没有翻开过这一页。
@end
? 合上书。
  : 书脊压得太久，合不拢。我一松手，它自己又翻开了，翻到后头的一页。
? 再往后翻一翻。
  : 纸很薄，一翻就是一叠，停在后头的一页。
@sfx paper
: 第二十卷。《把酒问月》。
@wait 1200
: 题目底下，有一行小字。是他自己注的。
@music none
@wait 2200
: “故人贾淳令予问之。”
@wait 3200
? 再看一遍。
  : “故人贾淳令予问之。”
? 去看后人的注。
  : 注家只写了一句。
@wait 900
: “贾淳，生平不详。”
@wait 2000
@if flag.c8_dream
  @if name=='贾淳'
    > 跟我同名同姓。
    : 我念出了声。写了三十多年的两个字，头一回觉得是在叫别人。
  @else
    > 贾淳。
    : 我念出了声。这两个字在嘴里很熟，像小时候住过的一条街。
  @end
  > 是谁呢。
@else
  > 黄河边上，月亮刚出来。我说，你替我问问月亮吧。
  > 他说，行。
  > 我随口说的。说完就忘了。
  @wait 1200
  > “你托我的事，我办了。”
  > “忘啦？……忘了就算了。”
  @wait 1600
  我: 假……假的吧。
@end
@prop vol off
@if !flag.c8_dream
  @novel 第二十卷，《把酒问月》。题目底下有一行小字，是他自己注的：“故人贾淳令予问之。”后人的注只有一句，贾淳，生平不详。黄河边上我随口托过他一件事，说完就忘了。
@end
@wait 1200
@cam m_window wide
@plate c8_moon
@wait 2600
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

// ───────── 故人 ─────────

## ch8_end_guren
@road c8_guren
@music ending
@time day
@set c8_zhou_in
@show xiaozhou m_door_in
@warp player m_desk_me
@cam m_door wide
@sfx step_snow
: 走廊里的声控灯亮了。有人在跺脚上的雪。
@goto xiaozhou m_desk_b &
@cam m_desk wide
小周: 你又一晚上没走？
我: 走了。
小周: 走哪儿去了？
@cam me near
我: 见了几个人。
小周: ……谁啊？
? 几个老朋友。
? 说了你也不信。
? 我徒弟。
@if flag.c8_jia
  @goto xiaozhou m_desk_b face=m_desk
  @look xiaozhou m_desk_on
  @cam xiaozhou near
  @wait 600
  : 小周低头看见了日志。
  @look xiaozhou none
  @if name=='贾淳'
    小周: 你把自己划了，又写了一遍自己？
    我: 嗯。写错了一个。
    小周: ……这不一样的吗？
  @else
    小周: 贾淳又是谁？
    我: 我。
  @end
@end
@wait 900
我: 饺子还有没有？
小周: 你不是说改天么？
我: 今天。
: 小周看了我一眼，把羽绒服又穿上了。
小周: 那你等着。你别走啊。
我: 不走。
@novel 上个月有小学又请我去讲座。我教孩子们写字，教到最后一笔，听见自己说：“按住，不然字会跑。”有个小姑娘按得特别用力，把纸都戳破了。我说，写得好。
@fade paper 2400
@ending end_guren

// ───────── 共看明月 ─────────

## ch8_end_gongyue
@road c8_gongyue
@music ending
@time day
@warp player m_window
@prop mg at me/R model=mug
@cam m_window wide
: 窗外那片月亮快要看不见了。我朝它举了举手里的杯子。是昨晚的凉白开。
@wait 900
我: 问过了啊。
@set c8_zhou_in
@show xiaozhou m_door_in
@sfx step_snow
@goto xiaozhou m_lamp
小周: 你跟谁喝呢？
? 都在。
  : 小周往四下里看了看，什么也没说，把门关严了。
? 你也来一杯。
  @sfx clink
  : 小周莫名其妙地跟我碰了一下。
@prop mg off
: “当”的一声。很像一只小金龟。
@set c8_cups
@cam m_desk wide
@novel 后来有人写文章，考证李白和王维为什么从不提到对方，列了七条理由，条条有出处。我读得很认真，在边上用铅笔写了一句，写完又擦了。没有证据的话不能乱讲，这是规矩。我只是知道，那天晚上的酒倒得很稳，一滴也没有洒。
@novel 每年上元，我都把灯开着，不关。桌上多摆几只杯子。小周问过一回，后来不问了，来的时候自己带饺子。晴天的晚上，月亮从那扇朝南的窗子进来，在每只杯子里都放一个。
@wait 900
@fade paper 2600
@ending end_gongyue

// ───────── 梦醒 ─────────

## ch8_end_mengxing
@road c8_mengxing
@music ending
@time day
@warp player m_desk_me
@cam me near
@act me wipe 2.4 &
: 我抹了一把脸。是水。
> 奇怪。
@set c8_zhou_in
@show xiaozhou m_door_in
@goto xiaozhou m_desk_b
@cam me~xiaozhou near
小周|surprise: 你又一晚上没走？……怎么了这是？
我: 没事。一首诗。
小周: 写什么的？
@wait 700
我: 问月亮的。
@look xiaozhou m_desk
@goto xiaozhou m_desk_me~m_desk_b:.62 face=m_desk
@act xiaozhou bow 1.8 at=m_desk &
@cam me~xiaozhou near
: 小周凑过来看那卷手卷。
@cam m_desk near
小周: 还是空的多。
我: 嗯。来得太急，没顾上看。
> 我说完，自己也不知道是什么意思。
: 右下角那滴墨，不知道什么时候挪了地方，挨着那道瀑布。
@novel 那卷手卷后来又合上了。瀑布还在，招手的人还在，其余都是白的。我在病害情况那一栏写：画面大部缺失，原因不明。
@if name=='贾淳'
  @novel 贾淳，生平不详。跟我同名同姓。我去图书馆查过几天，把能找的书都翻了，什么也没查到。奇怪的是，别人喊我的时候，我偶尔会先想一想，他喊的是哪一个。
@else
  @novel 贾淳，生平不详。我去图书馆查过几天，把能找的书都翻了，什么也没查到。奇怪的是，每次念到这个名字，我都想答应一声。
@end
@novel 那滴墨还在，指甲盖大，没干透的样子。有时候我加班晚了，会觉得它在看我，像是在等我什么时候有空，再走慢一点，重来一趟。
@fade paper 2400
@ending end_mengxing

// ───────── 留白：玩家没有回来 ─────────

## ch8_zhou
@road c8_liubai
@set c8_scroll
@set c8_book
@hide player
@music none
@time dawn
@cam m_door wide
@wait 900
: 早上八点一刻。修复室的门没有锁。
@set c8_zhou_in
@show xiaozhou m_door_in
小周: 三楼的灯又亮了一宿，大爷让我来问问，电费算谁的——
@goto xiaozhou m_desk_me
@cam m_desk wide
: 椅子是空的。台灯亮着。水碗里的水还没干，镊子搁在碗沿上。
@cam xiaozhou near
小周|surprise: ……人呢？
: 桌上摊着修复日志。修复人：{name}。旁边是那卷手卷。
小周: 不是说空白的吗？
@cg c8_full pan 11000
@cg to all 11000
: 从右到左，画满了。瀑布，灯楼，竹子，黄河，一条小船，一条江。
@cg to fall 2600 1.7
: 每一处都有同一个人。站在瀑布边上的，灯底下的，坐在船上的。肩膀有点塌。
@cg to stay 3200
: 到了江边，画里的季节变了。两个人抬着一口书箱，在开春的泥路上走。
: 前头那个女子回着头。后头那个抬起脸，正往画外面看。
@wait 900
@cg none
小周|surprise: ……你怎么穿成这样。
? 看看翻开的命纸底下。
  : 命纸底下有一行字。“别信诗里写的。去见他们。”
? 先去关灯。
  : 小周的手碰到灯罩，又缩了回来。灯底下的命纸翻开着，压着一行字。
  : “别信诗里写的。去见他们。”
小周: 简体字？
: 小周看看日志，看看那行字，又看看日志。
小周|surprise: 假……假的吧。
@set c8_peel
@sfx paper
@hand xiaozhou m_desk_on stay
@cam m_desk hands
: 命纸还剩一截没有揭。小周挽起袖子，蘸了水。
@wait 1200
: 底下还有一行小字，同一个人写的。
: “小周：灯忘了关。饺子你吃吧。”
@wait 2600
: 小周坐了很久。
小周|sad: 你不是说改天么。
@illus shot
@novel 写到这里，纸不多了。小满问，我们自己的这些事，要不要也抄一份。我说抄吧。她又问，抄了给谁看？我想起那间屋子，那盏灯，还有一个每天来敲门、问我走不走的人。我说，给一个朋友。
@novel 画是请人画的。画师问我站在哪儿，我说哪儿都有我。他嫌麻烦，加了三十文。小满的话写在哪儿丢不了，我早就教过她了，如今轮到我自己写。我写了两行，一行给从前的我，一行给小周。写完把命纸覆上去，刷平，压好。手艺没有丢。
: 卷尾还有几个字，墨色浅些，两种笔迹，挤在一起。“小满、贾淳同抄。”
@if name=='贾淳'
  小周: ……你还自己署名。
  : 这两个字，跟修复日志上那两个字，收笔一模一样。
@else
  小周: 贾淳？
  : 这两个字，是{name}的笔迹。
@end
? 去书架上查一查。
  : 小周也不知道该从哪儿找起，就搬了把椅子，一页一页地翻。
? 问问手机。
  : 手机说，没有找到相关结果。小周只好去搬书架上那套《李太白全集》。
@goto xiaozhou m_shelf_me
@cam m_shelf wide
@prop vol at xiaozhou/R model=book
: 窗外有人扫雪。翻到第二十卷，扫雪的声音停了。
: 《把酒问月》。题目底下，有一行小字。
@wait 2000
: “故人贾淳令予问之。”
@wait 3200
: 后人的注只有一句：贾淳，生平不详。
@wait 1800
@prop vol off
@cam m_window wide
@plate c8_moon
@wait 2600
@cine c7_wenyue
@poem c7_wenyue
@codex z_jiachun
@codex z_bajiu
@illus c7_wenyue
@music ending
@time day
@set c8_keeps_on
@warp xiaozhou m_desk_b
@cam m_desk wide
: 太阳照到桌子上了。外婆那本书旁边，整整齐齐放着几样东西。
: 一本书，一个小手卷，一叠信。最上头写着：“替我收着。想看就看。”
小周: ……谁要看你的。
@goto xiaozhou m_book
@hand xiaozhou m_book_on LR stay
@cam m_book hands
: 小周把第一页翻开了。
> “那年冬天我三十出头，在西安修古书。”
@wait 900
@goto xiaozhou m_lamp
@hand xiaozhou m_lamp_on 900
@prop bj at xiaozhou/R model=note
@goto xiaozhou m_chair d=.65
@hand xiaozhou m_chair h=.82 stay
@cam m_chair hands
: 过了一上午，小周把灯关了，撕下一张便笺，写了四个字，贴在椅背上。
@sfx tap
@set c8_noted
@cam m_chair near
: “加班去了。”
@wait 1400
@novel 我们走了很多地方，收回来的诗，后来装满了十一口箱子。有的有名字，有的没有。小满老了，末一笔还是咬着牙往下按。我也老了，这件事她盼了许多年。有天晚上她眯着眼睛看我的白头发，很满意地说：“师父，你总算有点样子了。”
@novel 太白的诗里没有写过我，这我早就不计较了。只有一件事一直惦记着：黄河边上我托他问月亮，他说问过了，我却忘了问他，月亮怎么说。前些天翻箱子，翻出一张他的旧稿。我看了看题目底下那行小字，把它放回去，跟别的诗放在一起，没有告诉小满。
@fade paper 2600
@ending end_liubai
