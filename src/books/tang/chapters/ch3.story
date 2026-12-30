// 第三章 · 空山 —— 天宝三载(744) 秋 · 辋川
// flags: c3_stream c3_met_wang c3_peidi c3_argue wang_confide('listen'|'ask'|'silent') c3_dusk c3_poem c3_deer('kept'|'called')

## ch3_start
@mode stillness
@fade paper 0
@fade clear 2500
@cam start wide
@act me pat at=start+0,-1,1 &
@fx leaf me
: 脚底下是软的。松针铺得很厚，踩上去没有声音。
> 上一回落地，锣鼓差点把我耳朵震聋。这回我以为自己真聋了。
@goto me start+0,0,2.2 &
@cam me side
@wait 1300
@face me start
@cam me back
@emote me ？
: 我往前走了几步，回头一看，刚才那棵树没有了。原地是一块白纸。
@prop phone at me/R model=phone
@act me drink 2.2 &
@cam me near
> 手机亮了一下。24%。没有信号，这倒不奇怪。
@prop phone off
@sfx echo
@cam me wide
@act me startle at=me+-1,0,1 &
林子里的人: 往左！我看见尾巴了！
@face me me+1.5,0,.5
林子里另一个人: 那是我的扁担！
林子里的人: 你的扁担有毛？
@wait 900
@face me me+1,0,-1
@wait 600
@face me me+1,0,-1
: 又静了。我转了一圈。四面是山，一个人也没有。
@cam free
@novel 第三次落地，连一声响都没有。松针厚得像谁家晒了一山的被子。我站稳了才发现，这座山不肯让我看：我走到哪里，哪里就褪成白纸。远处明明有两个人在吵架，吵得很凶，为了一条尾巴。可是我把四面的山都看遍了，一个人影也没见着。

// ---------- 溪边：发现规则 ----------
## ch3_stream
@set c3_stream
: 一条溪横在面前，只有墨线，没有颜色，也没有声音。
@act me crouch hold &
@cam me side
: 我蹲下来系鞋带。
@wait 2000
@sfx water
@paint stream 9 2500
: 鞋带系好，水声有了。先是石头，再是石头上的水，一样一样地出来。
@rest me
> 我站起来走了两步。它又淡下去。
> 好吧。这座山怕生。
@cam free

## ch3_got_qingquan
: 水底一颗一颗的石子，数得清。有片叶子漂过来，在石头前面想了想，从左边走了。
@heart jing 1

// ---------- 王维 ----------
## ch3_wangwei
@if !flag.c3_met_wang
  -> ch3_wang_meet
@elif !flag.c3_peidi
  -> ch3_wang_wait
@elif !flag.wang_confide
  -> ch3_confide
@else
  -> ch3_wang_menu
@end

## ch3_wang_meet
@face wangwei wangwei+0,0,2
@prop cup1 at ww_c1 model=cup
@prop cup2 at ww_c2 model=cup
@prop pot at wangwei/R model=teapot
@goto me ww_me now face=wangwei
@cam wangwei back
@act wangwei give 1.4 at=cup2 &
@sfx pour
: 竹子中间坐着一个人，背对着我，正往两只杯子里倒水。
@prop pot to wangwei+.72,.02,.12 450 arc=.03 &
王维: 贾君。
@cam cup2 near
: 他没有回头。
@cam wangwei back
我: 你怎么知道是我？
王维: 山里的人，走路都比你慢。
@look wangwei player
@cam wangwei near
王维|smile: 去年上元一别。贾君气色如旧。
@wait 1000
@cam wangwei close
王维: ……太如旧了。
@look wangwei none
@cam cup2 near
@act wangwei give 1.4 at=cup2 &
@wait 500
@prop cup2 to ww_cup 600 arc=0 &
> 换个人就要追问了。他只是把第二只杯子往我这边推了一寸。
? 坐下，把水喝了
  @goto me ww_seat now face=cup1
  @pose player sit
  @cam me~wangwei near
  @prop cup2 to me/R 400 arc=.06
  @act me drink 2.2 &
  @heart jing 1
  @bond wangwei 5
  : 水是凉的，有一点竹叶味。
  王维: 就是水。
  我: 我还以为是什么好茶。
  王维: 茶喝完了。裴迪喝的。
  @prop cup2 to ww_cup 400 arc=.06
? “我刚才听见有人吵架。”
  @bond wangwei 3
  王维: 哦。
  王维: 那是我请来清静清静的客人。
? “你这山是怎么回事？走一步没一步。”
  @heart qi 1
  @bond wangwei 3
  王维: 山一直在这里。
  王维: 是你一直在走。
@wait 600
@cam wangwei mid
王维: 你走得太快了。
王维: 山来不及长出来。
@cam wangwei~me wide
@paint wangwei 12 3500
@wait 2200
: 他说这话的口气，跟说今天的菜淡了差不多。
: 我没敢动。竹子一竿一竿地绿起来，绿到他袖子边上，停住。
我: ……你看得见？
@cam wangwei near
王维: 看得见什么？
@prop cup1 to wangwei/R 400 arc=.05
@act wangwei drink 1.8 &
@fx breath cup1 .4
: 他低头吹了吹水。水是凉的。
@prop cup1 to ww_c1 400 arc=.05 &
@set c3_met_wang
@novel 王维坐在竹子里，给我留了一杯水，就好像我是约好了要来的。他说我走得太快，山来不及长出来。我站着没动，果然，竹子绿了。我问他是不是也看得见，他反问我看得见什么。我到今天也不知道他是真没看见，还是不愿意让我难堪。
@quote 王维: 你走得太快了。山来不及长出来。
@sfx echo
@act me startle at=ww_far &
@cam wangwei~me wide
裴迪: 摩诘兄——！它又跑啦——！
@wait 700
@face me wangwei
王维: 裴迪在找一头鹿。从早上找到现在。
我: 要我帮他找鹿？
王维: 帮我找裴迪。
王维: 鹿认得路。他不认得。
> 他说得很客气，但我听出来，他今天已经被喊了四十几声“摩诘兄”。
? 现在就去
  -> ch3_seek
? “让我先把这杯喝完。”
  王维: 不急。
  王维: 他一时半刻也停不下来。

## ch3_wang_wait
王维: 循着声音走。
王维: 听不清的时候，就站住。
? 去找裴迪
  -> ch3_seek
? “他一直这么能说吗？”
  王维: 他小我十几岁。
  王维: 我总想着，再过几年，他就没话了。
  @wait 900
  王维|smile: ……有几年了。

// ---------- 循声 ----------
## ch3_seek
@cam free
> 山看不住人，声音总骗不了人。停下，听；再走。
@mode echo_seek
@if result=='win'
  -> ch3_peidi_found
@else
  : 声音从三个方向一起来，全是他一个人的。我靠着树歇了口气。
  > 站住听清楚了再走。
@end

## ch3_peidi_found
@set c3_peidi
@show peidi
@warp peidi peidi3
@paint peidi3 10 1500
@cam peidi near
@goto me pd_me now face=pd_look
@goto peidi peidi3 now face=pd_me
@pose peidi crouch
@cam peidi~me mid
@act peidi pat at=me &
@wait 500
@act me fall &
@fx leaf me 1.5
: 树后头伸出一只手，把我拽了下去。
@pose me crouch
@cam peidi near
裴迪|serious: 嘘！趴下！
裴迪: ……你谁啊？
@cam peidi~me near
我: 贾淳。王维让我来——
@pose peidi idle
@pose me idle
@wait 350
@cam me~peidi near
@act peidi startle at=me &
裴迪|surprise: 贾淳？上元夜那个贾淳？
@if flag.silence=='mediated'
  裴迪|smile: 隔着墙叫人合曲子那个？他回来念叨了半个月！
  裴迪: 他念叨半个月，也就是说了三句话。
@else
  裴迪|smile: 他跟我提过你！提了一句！他提人很少满一句的！
@end
@act peidi bow at=me &
裴迪: 我是裴迪，关中裴迪，写诗的，你听过没有？没听过没关系，他也这么安慰我。
@act peidi cheer 1.6 &
@cam peidi mid
裴迪: 你看见鹿没有？这么高，角这么长，今天早上就在这儿——
@show woodcutter
@hold woodcutter none
@prop wood at woodcutter/B model=firewood
@goto woodcutter pd_wc now face=peidi
@cam woodcutter near
樵夫: 是羊。
@face peidi woodcutter
@face me woodcutter
@act peidi scold at=woodcutter &
@cam peidi~woodcutter mid
裴迪|sad: 辛伯，你见过长角的羊？
@act woodcutter shake &
樵夫: ……你没见过？
@emote peidi …
@cam peidi close
@wait 700
: 裴迪张着嘴，很久没有合上。
-> ch3_argue

## ch3_argue
@goto me pd_me now face=pd_mid
@goto peidi peidi3 now face=pd_mid
@goto woodcutter pd_wc now face=peidi
@prop wood at woodcutter/B model=firewood
@cam pd_mid wide
@act peidi point at=pd_left &
裴迪: 就算、就算羊也有角！它方才往左跑了！
@act woodcutter point at=pd_right &
樵夫: 往右。
@cam peidi near
@act peidi point hold at=pd_left &
裴迪: 往左！
@cam woodcutter near
@act woodcutter point hold at=pd_right &
樵夫: 往右。我在这山里四十年。
@act peidi scold at=woodcutter &
@cam peidi~woodcutter mid
裴迪: 四十年你管它叫羊！
@rest peidi
@rest woodcutter
@face peidi me
@face woodcutter me
@cam pd_mid near
@emote me 汗
: 他们一起转过头来看我。
? “往左。我听见左边有树枝响。”
  @heart hao 1
  @set c3_side left
  @bond wangwei 2
  @act peidi cheer 1.4 &
  裴迪|laugh: 听见没有！两票！
  樵夫: 那是我挂在树上的午饭。
  @prop lunch at pd_left+0,0,.6 model=lunch_tree
  @cam pd_left wide
  @goto peidi pd_left run face=lunch &
  @goto me pd_left+-.9,0,-.7 run face=lunch &
  @goto woodcutter pd_left+1,0,-1.2 face=lunch
  @cam lunch+0,1.1,0 near
  : 我们三个跑到左边。是他的午饭。
? “往右。听老人的。”
  @heart qing 1
  @set c3_side right
  樵夫|smile: 后生懂事。
  @cam pd_right wide
  @goto woodcutter pd_right+1.1,0,-2 &
  @goto me pd_right+-.9,0,-1.6 run &
  @goto peidi pd_right run
  @act peidi fall hold &
  @sfx step_wood
  @fx dust peidi 2
  @fx leaf peidi 2
  : 我们三个跑到右边。右边是个陡坡，裴迪第一个下去的，坐着下去的。
  @cam me~peidi mid
  裴迪: 我没事！就是裤子有事！
  @act peidi standup
  @act peidi dust 1.2 &
? “会不会根本就没有鹿？”
  @heart qi 1
  @set c3_side none
  @cam peidi~woodcutter near
  : 两个人都不吵了，用同一种眼神看我。
  @act woodcutter shake &
  樵夫: 城里来的。
  裴迪: 城里来的。
? 不说话，竖起一根手指让他们听
  @heart jing 1
  @set c3_side hush
  @cam me near
  @act me think 2.2 &
  @wait 1600
  @cam pd_mid wide
  @fx leaf pd_mid 2
  : 风从坡下上来。松针落在松针上。
  @cam peidi close
  @emote peidi 汗
  : 裴迪忍了大约五个数。
  裴迪: ……你们听见什么了？
  @cam woodcutter near
  樵夫: 听见你。
@set c3_argue
: 山谷把每句话都还了回来，还的时候少了几个字。
@sfx echo
> 远一点的人听着，大概只听得出有人，听不出在吵羊。
@prop lunch off
@prop wood off
@goto peidi peidi3 now face=pd_me
@goto me pd_me now face=peidi3
@goto woodcutter pd_wc now face=peidi
@cam pd_mid near
@act peidi wave at=me &
裴迪: 算了，歇口气。你先回去跟他说我没丢。我再找一刻钟，就一刻钟！
@goto peidi pd_left run &
@goto woodcutter woodcutter &
@if flag.c3_side=='left'
  @novel 裴迪是我在唐朝见过话最多的人。他趴在草里找一头鹿，一个砍柴的老人坚持说那是羊，为此他们从早上吵到下午。我说往左，因为左边有动静。我们三个扑过去，扑到了老人挂在树上的午饭，两块胡饼，一根葱。
@elif flag.c3_side=='right'
  @novel 裴迪是我在唐朝见过话最多的人。他趴在草里找一头鹿，一个砍柴的老人坚持说那是羊，为此他们从早上吵到下午。我说听老人的，往右。右边是个陡坡，裴迪坐着下去了，裤子破了一个洞，他一路捂着那个洞，继续讲鹿。
@elif flag.c3_side=='none'
  @novel 裴迪是我在唐朝见过话最多的人。他趴在草里找一头鹿，一个砍柴的老人坚持说那是羊，为此他们从早上吵到下午。我问会不会根本没有鹿，这两个吵了一天的人忽然站到了一边，一起说我是城里来的。
@elif flag.c3_side=='hush'
  @novel 裴迪是我在唐朝见过话最多的人。他趴在草里找一头鹿，一个砍柴的老人坚持说那是羊，为此他们从早上吵到下午。我竖起一根手指让他们听山，裴迪安静了五个数。老人说，听见什么？听见你。
@end
@cam free

## ch3_peidi
@if flag.c3_poem
  -> ch3_peidi_after
@end
@if flag.c3_tracks && !flag.c3_tracks_told
  -> ch3_tracks_tell
@end
@if !flag.c3_peidi_talk1
  @set c3_peidi_talk1
  @act peidi point &
  裴迪: 他要把这山谷里二十处景，一处写一首。叫我也写。
  裴迪: 同一个题目，他写一首，我写一首，抄在一起传出去。你懂这是什么滋味吗？
  ? “像跟李白一起上台喝酒。”
    裴迪|laugh: 你跟他喝过？——不行，先说完我的。
  ? “那你还写？”
    裴迪|smile: 写啊！一千个人看他的，总有一个翻错页，看见我的。
    > 我修过一册[[《辋川集》|c_wangchuanji]]的明刻本。他的诗在每一页的左边。真有。
    @bond wangwei 2
  @act peidi scold &
  裴迪: 就差“鹿柴”这一首。我得先看见鹿。没看见怎么写？
  裴迪: 他说没看见也能写。那是他！
  @set c3_side_tracks
@elif !flag.c3_peidi_talk2
  @set c3_peidi_talk2
  裴迪: 你说这栅栏叫[[鹿柴|c_luzhai]]，是圈鹿的，对吧？
  我: 应该是。
  裴迪: 那为什么他从来不关门？
  @act peidi push &
  裴迪: 我今天早上关了一回，他又去打开了。没说我，就是打开了。
  @goto peidi me d=.8
  @cam peidi close
  @act peidi think 1.8 &
  裴迪: ……我就不敢告诉他，鹿是我关门那一下吓跑的。
@else
  裴迪: 你说，鹿要是听见我叫它，它知道我是好意吗？
  @if heart.jing>=4
    我: 它可能就想吃口草。
    裴迪: ……你跟他待久了，说话也这样了。
  @else
    裴迪: 我再喊两声试试。
  @end
@end

## ch3_peidi_after
@act peidi cheer 1.5 &
裴迪: “你是下一句”。他说我是下一句！
裴迪|smile: 你说这算不算夸我？算吧？我觉得算。
@if flag.c3_deer=='kept'
  裴迪: 对了，你们坐了那么久，真没看见鹿？
  我: 没有。
  : 王维在旁边看远处的云。看得非常专心。
@end

// ---------- 支线：蹄印 ----------
## ch3_tracks
@if flag.c3_tracks
  @act me crouch 1.6 &
  : 蹄印还在。浅了一点，土在慢慢长回去。
@elif !flag.c3_side_tracks
  @act me crouch 1.8 &
  : 湿泥上有几个小坑，两瓣两瓣的。
  > 羊，或者鹿。这话我最好别在那两位面前说。
@else
  @set c3_tracks
  @goto me tr_pd face=tr_mud
  @act me crouch hold &
  @cam tr_mud near
  : 湿泥上一串两瓣的印子，从栅栏那边过来，在这儿停了很久，又进了林子。
  @cam tr_mud mid
  : 印子旁边还有一排脚印。人的，靴子，来回走了七八趟。
  @rest me
  > 裴迪在它眼皮底下走了七八趟。
  @cam free
@end

## ch3_tracks_tell
@set c3_tracks_told
我: 你要找的东西，我找到一半。
裴迪|surprise: 哪一半？头？
我: 脚印。
@fade paper 500
@goto peidi tr_pd now face=tr_mud
@goto me tr_me now face=tr_mud
@pose peidi kneel
@cam tr_mud mid
@fade clear 600
: 他跪在泥边上，看了很久。这是我头一次见他这么久不说话。
@cam tr_mud near
@wait 1200
裴迪: ……它就站在这儿。看着我走来走去。
@cam peidi close
裴迪: 我一天都在找它。它一天都在看我。
@cam me~peidi near
? “就写这个。没看见，也是写法。”
  @heart qi 1
  裴迪: 只写脚印？
  我: 只写脚印。
? “要不要顺着追？”
  @heart hao 1
  @pose peidi idle
  @wait 700
  @pose peidi kneel
  : 他站起来，又蹲下了。
  裴迪: 不追了。它都让我了七八趟了。
@pose peidi idle
@look peidi deep
@cam peidi low
裴迪|serious: “不知深林事，但有……但有麏麚迹。”
@look peidi me
裴迪: 深林里的事我不知道。我就知道有几个脚印。行吗？
我: 行。
> 一千二百多年以后，这两句还在书上。没有人知道他那天裤子是破的。
@bond wangwei 6
@codex c_wangchuanji
@novel 我帮裴迪找到了几个蹄印。他蹲在泥边，半天没说话，然后作出两句诗来：不知深林事，但有麏麚迹。后来的注家说这两句含蓄幽深，有禅意。我可以作证，不是的。他是真的没找着。

// ---------- 樵夫 ----------
## ch3_woodcutter
@if flag.c3_poem
  樵夫: 诗写完了？写我没有？
  我: 写了。有“人语响”。
  樵夫: 那是写他。我话少。
@elif flag.c3_pine=='answer'
  -> ch3_pine_tell
@elif flag.c3_pine=='done'
  樵夫: 松树底下我垫了块平的石头。
  樵夫: 你别跟王居士说是我垫的。他要是给钱，我又得退一回。
@elif !flag.c3_pine
  @set c3_pine asked
  樵夫: 你是居士的朋友，我问你个事。
  @act woodcutter point at=pine &
  樵夫: 坡上那棵老松，他每个月给我一百文，叫我别砍。
  我: 那你就别砍。
  樵夫: 我本来就没想砍。那树空的，烧起来净是烟。
  @wait 700
  @act woodcutter think 1.8 &
  樵夫: 可是钱我收了三年了。我心里不踏实。你去问问他，图什么。
  ? “行，我去问。”
    @bond wangwei 1
  ? “白拿的钱，你还不踏实？”
    樵夫: 白拿的才不踏实。砍一担柴，三十文，睡得着。
@else
  樵夫: 问了没有？我今晚想睡个好觉。
@end

## ch3_pine_tell
@set c3_pine done
我: 他母亲上山，走到那棵树，刚好要歇一次。
@wait 1200
樵夫: ……老太太歇脚的。
@act woodcutter angry 1.6 &
樵夫: 那他给我钱做什么？这种事，说一声不就完了！
@prop purse at woodcutter/R
@cam woodcutter hands
@act woodcutter give &
@wait 700
@act woodcutter dust 1.2 &
: 他把腰里的钱袋解下来，数了数，又系回去，又解下来。
@cam woodcutter near
樵夫: 三年，三千六百文。我花了一头驴。
@act woodcutter wave &
樵夫: 驴我不能退。往后的，叫他别给了。
@prop purse off
@bond wangwei 5
@heart qing 1
@novel 老樵夫收了王维三年的钱，替他不砍一棵本来也不想砍的树。原因很简单：王维的母亲上山，走到那里刚好要歇一歇。王维没有跟他解释，大概觉得花钱比开口容易。樵夫听完很生气，说这种事说一声不就完了。我觉得他们两个都对。

// ---------- 竹里馆：琴 ----------
## ch3_confide
@cam wangwei mid
王维: 找着了？
我: 找着了。鹿没有。
王维: 嗯。鹿不要紧。
@goto me ww_seat now face=wangwei
@face wangwei wangwei+0,0,2
@hold wangwei qin
@pose player sit
@cam wangwei mid
: 他膝上横着一张琴。看样子放了一阵子，没有弹。
@pose wangwei play
@cam wangwei hands
@music none
@wait 1200
@sfx qin
王维: 十九岁，还是二十岁，有人带我去见一位贵人。
王维: 他们叫我换身衣裳，扮成乐工，抱着琵琶进去。
@cam wangwei side
王维: 我弹了[[一支曲子|c_yulunpao]]。
我: 弹得好吗？
王维: 好。
@wait 1400
@cam wangwei close
王维: 好到弹完了，才有人想起来问，你还会不会写诗。
@cam wangwei~me wide
@sfx qin
: 那年秋天他考了京兆府的头名。这事史书上有。衣裳的事，史书上没有。
王维: 后来我常想。他们取的是那几卷诗呢，还是那身衣裳。
@pose wangwei sit
@fx leaf wangwei 1.2
@cam wangwei hands
: 竹叶落在琴上。他没有拂。
@cam wangwei near
? 听着，等他说下去
  @set wang_confide listen
  @bond wangwei 9
  @heart qing 1
  @wait 1800
  王维: 后来做了太乐丞。管乐工的。你看，又回去了。
  @cam wangwei~me mid
  王维: 手下人舞了一场[[黄狮子|c_huangshizi]]。那是只许圣人看的。
  王维: 起也因为一支曲子，落也因为一支曲子。
  @wait 900
  王维|smile: 所以如今弹琴，[[只弹给竹子听|d_zhuli]]。它们不取我。
  @novel 他说起二十岁那年扮成乐工去见贵人的事。说得很平，像在说一个不太熟的同乡。我没有插嘴。他便多说了一段，说到黄狮子，说到丢官，最后说如今只弹给竹子听，因为竹子不会录取他。我差点笑出来，又没有。他是在说笑话，也不全是。
? “你后悔吗？”
  @set wang_confide ask
  @bond wangwei 6
  @heart hao 1
  : 弦停了。
  @wait 2000
  > 我问得太快了。跟走路一样。
  王维: 后悔要力气。
  王维: 我把力气拿来种竹子了。
  @wait 1600
  王维: ……这一片，是那年种的。那一片，是第二年。
  @act wangwei point 2.4 at=ww_far &
  @look me ww_far
  @cam wangwei back
  : 他指给我看。竹林很大。
  @look me none
  @novel 我问他后悔不后悔，话出口就知道问急了。他没有生气，只说后悔要力气，他把力气拿来种竹子了。然后他指给我看，这一片是哪年，那一片是哪年。我顺着他的手看过去，那片竹林一直种到了山脚。
? 不说话，给他的杯子添上水
  @set wang_confide silent
  @bond wangwei 12
  @heart jing 1
  @prop cup1 at ww_c1 model=cup
  @prop pot at me/R model=teapot
  @cam cup1 near
  @act me give 1.8 at=cup1 &
  @wait 500
  @sfx pour
  @fx drip cup1+0,.15,0 .4
  : 我把他的杯子添满。水声很小，在这里显得很大。
  @prop pot to me+.45,.02,.3 450 arc=.03 &
  @cam wangwei~me wide
  @wait 2400
  王维: ……内人从前也这样。
  @wait 1600
  王维: 不问。添水。
  @cam cup1 close
  : 他没有再说，我也没有。杯子里的水一直晃到不晃。
  @cam wangwei side
  > [[她走了十几年了|c_wangqi]]。他一直一个人。
  @novel 我没有接话，只是把他的水添上了。过了很久他说，内人从前也这样，不问，添水。这是他第一次提起她，也是最后一次。那天下午剩下的时间我们什么也没说。我记得那杯水晃了多久才停。
@sfx qin
@wait 1000
@music wangchuan
王维: 日头还有一阵。贾君若不急，四处站站。
> 他说的是“站站”，不是“走走”。
@prop pot off
@pose player idle
@cam free

## ch3_wang_menu
@if flag.c3_poem
  -> ch3_farewell
@end
@if flag.c3_dusk
  -> ch3_moss
@end
王维: 贾君。
? “对几句？” {if !flag.c3_duel}
  @set c3_duel
  王维: 裴迪已经喊了一天。
  王维: ……不过，小声些的可以。
  @music duel
  @duel wangwei
  @music wangchuan
  @if result=='win'
    @bond wangwei 5
    @heart hao 1
    @wait 900
    王维: 贾君赢了。
    王维: 我有一会儿没输过了。原来是这样的。
    我: 哪样？
    王维|smile: 松快。
  @else
    @bond wangwei 4
    王维: 承让。
    > 他赢了我，还替我不好意思。
    王维: 你最后那句，字太满了。去掉一个，就是你赢。
  @end
? “李白离京了，你知道吧。” {if !flag.c3_ask_libai}
  @set c3_ask_libai
  -> ch3_ask_libai
? “坡上那棵松，为什么花钱不让砍？” {if flag.c3_pine=='asked'}
  @set c3_pine answer
  @bond wangwei 3
  @act wangwei think 2.4 &
  @cam wangwei near
  : 他想了一会儿怎么说。我看得出来，他想找一个听上去风雅些的理由。
  @wait 1000
  王维: 家母每旬[[上山礼佛|d_muqin]]。
  王维: 走到那棵树，刚好要歇一次。
  我: 就这个？
  王维: 就这个。
? 去林子里坐坐
  王维: 好。
  -> ch3_go_moss
? “没事，我再站站。”
  王维|smile: 学得很快。

## ch3_ask_libai
王维: 听说了。[[赐金放还|c_cijin]]。
@pose wangwei play
@cam wangwei hands
@sfx qin
: 他把琴弦一根一根地松下来。
@pose wangwei sit
@cam wangwei near
王维: 春天的事。他走的那日，我在当值。
@if flag.silence=='mediated'
  我: 他不知道墙那边是你。
  @wait 1200
  王维: 吹笛子那位，换气的地方不对。
  王维: 该停的地方他不停，气不够了，就硬往上走。
  @wait 1400
  王维|smile: ……很好听。
  我: 你知道是谁？
  王维: 贾君，那天墙很高。
  @bond wangwei 6
  > 他一个字也没有承认。
@elif flag.silence=='asked'
  我: 没去送他？
  王维: 没有。
  王维: 你上回问我，我说听过这个名字。
  @wait 1200
  王维: 只听过名字的人，忽然来城门口送他，他会奇怪的。
  @bond wangwei 4
@else
  我: 你们俩同年生，同在长安，朋友都是同一拨。
  王维: 是。
  我: 从来没说过话？
  @wait 1000
  王维: 点过头。
  @wait 900
  王维: 山也是这样。挨得太近，就只看见石头了。
  @bond wangwei 3
@end

// ---------- 静坐 ----------
## ch3_go_moss
@set c3_dusk
@prop cup1 off
@prop cup2 off
@pose wangwei idle
@hold wangwei none
@goto wangwei ww_go &
@cam wangwei back
: 他走得很慢，每一步底下都有颜色。
@time dusk
@fade paper 700
@warp wangwei moss
@pose wangwei sit
@face wangwei deep
@fade clear 700
@cam free

## ch3_moss
@set c3_dusk
@if flag.c3_poem
  : 光已经走了。苔还是绿的，摸上去有一点点暖。
@else
  -> ch3_sit
@end

## ch3_sit
@goto wangwei moss now face=ms_view
@goto me ms_me now face=ms_view
@pose player sit
@pose wangwei sit
@cam ms_mid wide
王维: 坐。
我: 坐着干什么？
王维: 坐着。
@music none
@wait 3500
@cam me near
@act me shiver 1.2 &
: 起先我只听见我自己。衣服，肚子，手指头敲膝盖。
@wait 2600
@cam ms_mid near
? 找句话说
  我: 你平时也——
  @act wangwei nod &
  王维: 嗯。
  @wait 2000
  > 他“嗯”得很有礼貌。意思是，不必。
? 把手机掏出来看一眼
  @prop phone at me/R model=phone
  @act me drink 2.6 &
  @cam me near
  : 24%。还是24%。我进山以后，它就没掉过。
  @wait 900
  @act me give at=ms_view &
  @wait 500
  @prop phone to me+.42,.06,.35 450 arc=.03
  > 我把它扣过去，放在石头上。
? 把手指按住，不敲了
  @heart jing 1
  @cam me hands
  @wait 2000
@cam ms_mid wide
@wait 3000
: 后来就没有我了。有水。水后面有虫子。虫子后面有风，风在很远的一排松树上，还没过来。
@fx leaf ms_mid+0,2.4,0 1.5
@wait 4500
@cam ms_mid over
@sfx echo
裴迪: ……没有……这边也没有……
@wait 2500
樵夫: ……羊……
@wait 3500
@cam ms_mid near
@act wangwei point 2 at=ms_deer &
: 王维的手指动了一下，指着林子那边。
@set c3_deer_here
@show deer
@goto deer ms_deer0 now
@look me ms_deer
@cam ms_mid over
@goto deer ms_deer
@pose deer graze
@cam deer mid
@wait 1500
: 它在那里不知道站了多久。
: 低头吃了一口，抬起来，嚼着，看我。
@wait 3000
? 喊裴迪过来看
  @set c3_deer called
  @heart qing 1
  @pose me idle
  @act me cheer 1.4 at=ms_deer &
  我: 裴迪！在这儿！
  @sfx echo
  @cam deer wide
  @act deer alert .7
  @goto deer ms_deer0 run
  @hide deer
  @fx leaf ms_deer 2
  : 它一跳就没了。树枝晃了三下。
  裴迪: ……什么在那儿？你在哪儿？我在哪儿？
  @cam ms_ww near
  @wait 900
  @act wangwei laugh 2 &
  : 王维笑了。没有出声，肩膀在动。这是我头一回见他笑成这样。
  @bond wangwei 4
  @pose me sit
? 不出声
  @set c3_deer kept
  @heart jing 1
  @bond wangwei 6
  @wait 1500
  @goto deer ms_deer+.9,0,.4 &
  @wait 1500
  : 它吃完那一丛，又吃了旁边一丛。
  @cam ms_mid near
  @pose deer idle
  @goto deer ms_in now face=ms_mid
  @goto deer ms_mid speed=1
  : 然后它从我们中间走了过去。
  @goto deer ms_out speed=1.1
  @hide deer
  @cam me close
  : 我闻到它了。湿的，热的，有一点草汁味。
  : 裴迪还在山那边喊。我和王维谁也没有告诉他。
@wait 2500
@cam moss low
: 这时候，光来了。
@wait 1800
@image fanjing
: 太阳已经落到山后头，又从山缺口那儿折回来一线，贴着地，穿过整座林子。
: 走到我们脚边，停在青苔上。
@wait 3500
王维: ……就是这个。
@wait 1200
@if flag.c3_deer=='kept'
  @novel 我们什么也没干。起先我嫌自己吵，后来把自己忘了。那头裴迪找了一整天的鹿从林子里走出来，在我们旁边吃草，吃完走了。我们谁也没出声。然后有一道光，从山的缺口折回来，低低地穿过整座林子，落在青苔上。王维说：就是这个。我才明白，他一下午，也许好几年，坐在这里等的就是这么一小会儿。
@else
  @novel 我们什么也没干。起先我嫌自己吵，后来把自己忘了。那头鹿从林子里走出来吃草，我忍不住喊了裴迪一声，它一跳就没了，王维在旁边笑得肩膀直抖。然后有一道光，从山的缺口折回来，低低地穿过整座林子，落在青苔上。王维说：就是这个。我才明白，他一下午，也许好几年，坐在这里等的就是这么一小会儿。
@end
@cine c3_luzhai
@poem c3_luzhai
@set c3_poem
@paintall 3000
@time dusk
@music wangchuan
-> ch3_after_poem

## ch3_after_poem
@show peidi
@show woodcutter
@goto wangwei moss now face=ms_view
@pose wangwei sit
@pose player idle
@goto peidi ms_back now face=wangwei
@cam ms_mid near
@prop page at wangwei/R model=poem_luzhai
@goto peidi ms_pd face=wangwei run
@fx leaf peidi 1.5
@pose peidi crouch
@cam ms_pd near
: 裴迪一头草屑地钻出来，凑过去看王维手里的纸。
@pose peidi idle
@act wangwei give at=peidi &
@wait 500
@prop page to peidi/R 300 arc=.03 &
裴迪: “空山不见人”。
@wait 1200
@act peidi scold at=wangwei &
裴迪|surprise: 不见人？我呢？辛伯呢？贾兄不是人？
@cam ms_ww near
@act wangwei give &
王维: 你往下看。
@cam ms_pd near
裴迪: “但闻人语响”……
@wait 900
@cam wangwei close
王维|smile: 你是下一句。
@cam peidi near
@emote peidi …
@wait 1300
@prop page off
@pose wangwei idle
@goto peidi ms_ask face=ms_me &
@cam ms_mid wide
@if flag.c3_deer=='kept'
  裴迪: 那你们这边，看见鹿没有？
  王维: 没有。
  @act me shake &
  @act wangwei shake &
  : 他说得又快又稳。我也跟着摇头。
@else
  裴迪: 你方才喊的那一嗓子，是不是看见了？
  王维: 是羊。
  @wait 800
  @goto woodcutter ms_wc now face=peidi
  @cam woodcutter near
  @act woodcutter laugh &
  樵夫: 我说什么来着。
@end
> 所以诗里那座山是空的。实际上那天傍晚，山里少说有四个人，外加一头不知道是什么的东西。
@quote 王维: 你是下一句。
@novel 诗的头一句是“空山不见人”。裴迪很不服气，问他算什么。王维说：你是下一句。下一句是“但闻人语响”。那天山里至少有四个人，正为一头鹿往哪边跑了吵得不可开交。后来一千多年，人们在这首诗里读出了空寂。王维没有解释过。
@cam free
@move wangwei exit
@pose wangwei idle

## ch3_exit
@if flag.c3_poem
  -> ch3_farewell
@else
  : 出谷的路。来都来了，还没坐下过。
@end

// ---------- 道别 ----------
## ch3_farewell
@goto me fw_me now face=wangwei
@goto wangwei exit now face=fw_me
@goto peidi fw_pd now face=fw_me
@cam wangwei~me wide
: 他送到谷口。纸边已经从山脚下浮上来了，他看了一眼，没有问。
@cam wangwei~me mid
@if flag.wang_confide=='silent'
  王维: 贾君下回来，杯子还在那里。
@elif flag.wang_confide=='ask'
  王维: 贾君那句话，我想了一下午。
  王维: 是。后悔的。
  @wait 1200
  王维: 说出来，倒也没有很费力气。
@else
  王维: 今日话说多了。贾君别记在心上。
  我: 记住了。
  王维: ……也好。
@end
@goto peidi me d=1.2 &
@cam peidi mid
裴迪: 对了！你不是认识李翰林吗？有人在洛阳见着他了！
@act peidi toast &
裴迪: 跟一个姓杜的在一块儿。那姓杜的三十出头，走哪儿都带个本子，记他喝了几杯！
@cam me near
> 姓杜的。
> 我手心出了一点汗。
@goto peidi fw_pd face=me &
@goto wangwei me d=1.05
@prop ink at wangwei/R
@cam wangwei~me hands
@act wangwei give at=me &
王维: 这个，贾君带着。
@wait 500
@prop ink to me/R 320 arc=.03 &
@act me take &
@item wang_ink 1
: 半锭墨。用过的那头磨成了斜的，另一头还有模子压的花。
@prop ink off
@cam wangwei near
王维: 山里潮，放着也是裂。
我: 我不会作诗。
王维: 会写字就行。
@cam me~wangwei near
@wait 1000
? “山里明明这么多人，你写它空。”
  王维: 山里人多的时候，我就[[写它是空的|d_kongshan]]。
  我: 那没人的时候呢？
  @cam wangwei close
  @wait 1500
  王维: ……没人的时候，就不用写了。
? “那首诗，把我也写没了。”
  @heart qi 1
  王维: 贾君介意？
  我: 有点。
  @wait 1000
  王维: 山里人多的时候，我就[[写它是空的|d_kongshan]]。
  王维|smile: 你若真不在，我大约会写你。
@quote 王维: 山里人多的时候，我就写它是空的。
@novel 临走时他给了我半锭墨，说山里潮，放着也是裂。又说，山里人多的时候，我就写它是空的。我走出谷口才回过味来。他屋里只有一张琴，两只杯子。纸从脚下漫上来的时候，裴迪还在挥手，喊我下回来帮他找鹿。王维没有挥手，他站着，等我走完。
@act peidi wave 3 at=me &
@cam peidi~wangwei mid
裴迪: 下回来啊！鹿的事还没完！
@cam fw_stop wide
@goto me fw_stop speed=1.1 face=wangwei &
@unpaint 5500
: 我这回走得很慢。走一步，看一眼。山跟着我，跟了好长一段。
@face me wangwei
@wait 1500
> 他也这样送过别人。那一回，他多倒了一杯酒。
@cine x_weicheng
@poem weicheng
@fade paper 2500
@chapter ch4

// ---------- 环境 ----------
## ch3_h_bridge
@if !flag.c3_h_bridge
  @set c3_h_bridge
  @act me crouch 1.8 &
  : 桥是三块木板。中间那块换过，钉子是新的，钉得很整齐，间距都一样。
  > 修桥的人和我是同行。这种间距，是量过的，或者是闲得厉害的。
@else
  : 站在桥中间，两头的山都在。往哪头走，另一头就没了。
@end

## ch3_h_lake
@if !flag.c3_h_lake
  @set c3_h_lake
  : 岸边系着一条小船，没有桨。
  : 船板上刻了一行字，刀口很新：“桨在裴迪处。勿借他。”
@elif flag.c3_peidi && !flag.c3_h_lake2
  @set c3_h_lake2
  : 那行字底下又多了一行，歪的：“已经借了。掉了。——迪”
  @heart qi 1
@else
  : 船在水上轻轻转，绳子有多长，它就转多大。
@end

## ch3_h_fence
@if !flag.c3_h_fence
  @set c3_h_fence
  : 一圈矮栅栏，鹿抬抬腿就能过去。门敞着，门轴上长了苔。
  > 这也叫[[鹿柴|c_luzhai]]？拦得住谁。
@elif flag.c3_poem
  : 门还开着。里头的草短了一截，是新啃的。
@else
  @act me push &
  : 我试着推了推门。推不动。它开了太久，已经不会关了。
@end

## ch3_h_pine
@if flag.c3_pine=='answer' || flag.c3_pine=='done'
  : 树根磨得很光，有一小块凹下去，正好坐一个瘦小的人。
@elif flag.c3_pine
  : 就是这棵。树心是空的，树根那儿有一块磨得发亮。
  > 不像是砍的，像是坐的。
@else
  : 一棵很老的松。有人在树洞里放了一小碟米。
  : 米少了一半。旁边搁着一颗松子，不知是谁付的账。
@end

## ch3_h_bamboo
@if !flag.c3_h_bamboo
  @set c3_h_bamboo
  : 屋里没什么可看的。一只茶铛，一个药臼，一张放经卷的矮桌，一张绳床。
  > 就这些。我租的房子东西都比这多，还没这么满。
@elif flag.wang_confide=='silent' && !flag.c3_h_bamboo2
  @set c3_h_bamboo2
  : 架子上杯子有三只。两只常用，一只倒扣着，底下垫了块布。
  : 我没有碰它。
  @bond wangwei 3
@else
  : 桌上摊着半封信，写给裴迪的，[[约他明年春天来|c_shanzhong]]。
  : 落款写着“天宝三[[载|c_gaizai]]”。“载”字底下，涂掉了一个“年”。
  > 裴迪人就在外头喊。他大概是预备着哪天能清静了，再想他。
@end

## ch3_h_deep
@if flag.c3_dusk
  : 林子里头暗下来了，暗得很匀。像在等什么。
@else
  : 越往里树越密。几丈外就只有墨线了。
  @if count.images>=14
    : 我站住数了三十下。墨线里浮出一只山雀，看了我一眼，又浮了回去。
  @end
@end

## ch3_h_moss
@if flag.c3_poem
  -> ch3_moss
@elif flag.c3_dusk
  -> ch3_sit
@else
  : 石头上一层青苔，厚的地方能没过指甲。
  : 有个印子，刚好是一个人盘腿坐着的大小。边上还有个小一圈的，是猫的。
@end

## ch3_got_qingtai
@act me crouch 2.6 &
: 凑近了看，青苔是一片极小的森林。里头有极小的雨，还没干。
> 我修书的时候最怕这东西。原来它好好长着的时候，是这样的。

## ch3_got_kongshan
: 我在这儿站了很久。山一层一层地长出来，长到最远那层，还剩一点白。
> 剩的那点白不是没画完。是雾。

## ch3_got_qinsheng
: 琴搁在竹子底下，没有人弹。
@wait 2500
: 风过来的时候，它自己响了一声。最低的那根弦。
@wait 1500
> 他刚才把弦都松了。独独留了这一根。
@heart qing 1
@bond wangwei 4
