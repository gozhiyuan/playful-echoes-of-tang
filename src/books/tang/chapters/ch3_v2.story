// 第三章 空山（V2 长卷）—— 辋川，天宝三载秋（744，默认层）与乾元元年（758，揭开）
// 这一章问一件事：能不能和王维成为朋友。答案不在选项里，在怎么待着。坐得住、不说话，各记一笔：
//   c3_q1 头一杯水没多问就喝了   c3_q2 竹里馆坐到杯子不晃   c3_q3 松树下陪老太太坐到底
//   c3_q4 听山那一段坐住了       c3_q5 鹿走过去没出声         c3_q6 溪边坐了一个时辰
//   六样里有三样，ww_friend=friend；不够，ww_friend=guest。两边都不亏待，只是两种夜晚，两种送别。
// 沿用 V1：c3_met_wang wang_confide('listen'|'ask'|'silent') c3_deer('kept'|'called') wang_ink c3_luzhai
// 留：leave_bamboo('window'|'path') leave_gap('open'|'shut')，青苔石上的座位由 ww_friend 决定
// 四个时辰：竹里馆坐、松下坐、溪边坐、种竹、收拾栅栏，各一个。找裴迪、蹄印不花时辰。

## ch3_start
@peel off
@time day
@weather fog
@music none
@cam start wide
@wait 900
: 脚底下是软的。松针铺得很厚，踩上去没有声音。
> 上一回落地，锣鼓差点把我耳朵震聋。这回我以为自己真聋了。
@cam me near
: 往前走了几步，回头一看，刚才那棵树没有了。原地是一块白。
> 手机亮了一下。24%。没有信号，这倒不奇怪。
@cam start wide
林子里的人: 往左！我看见尾巴了！
@wait 600
林子里另一个人: 那是我的扁担！
林子里的人: 你的扁担有毛？
@wait 1200
: 又静了。我转了一圈。四面是山，一个人也没有。
@cam cat mid
: 墨团坐下了，把尾巴收好，看着我。它坐的那一块，慢慢绿起来。
@cam free
@set c3_arrived
@novel 第三次落地，连一声响都没有。松针厚得像谁家晒了一山的被子。我站稳了才发现，这座山不肯让我看：我走到哪里，哪里就褪成白纸。远处明明有两个人在吵架，吵得很凶，为了一条尾巴。可是我把四面的山都看遍了，一个人影也没见着。

// ───────── 一、一杯水 ─────────

## ch3_wangwei
@if !flag.c3_met_wang
  -> ch3_wang_meet
@elif flag.c3_poem
  -> ch3_farewell
@elif hour<=0
  -> ch3_go_moss
@elif !flag.c3_peidi
  -> ch3_wang_wait
@else
  -> ch3_wang_menu
@end

## ch3_wang_meet
@cam wangwei mid
@prop hu3 at wangwei/R model=teapot
@act wangwei give_sit 3 hold=.5 at=cup &
@sfx pour
: 竹子中间坐着一个人，背对着我，正往两只杯子里倒水。
@rest wangwei
王维: 贾君。
: 他没有回头。
我: 你怎么知道是我？
王维: 山里的人，走路都比你慢。
@prop hu3 off
@pose wangwei sit
@goto me cup
@pose me sit
@act wangwei bow_sit 1.4 at=me &
@cam wangwei~me near
王维|smile: 去年上元一别。贾君气色如旧。
@wait 900
王维: ……太如旧了。
@act wangwei give_sit 1.8 at=me &
@wait 700
@cam cup2 jin
@hand wangwei cup2 R r=.03 stay &
@wait 600
@api cup 1
@sfx clink
> 换个人就要追问了。他只是把第二只杯子往我这边推了一寸。
@hand wangwei none
? 把水喝了
  @set c3_q1
  @heart jing 1
  @cam wangwei~me near
  @api cup 2
  @act me drink_sit 2.2 &
  @wait 900
  @plate c3_cup
  : 水是凉的，有一点竹叶味。喝完，杯底还沉着一小片光。
  @wait 1500
  : 他没说话。我也没想出什么要说的。
  @memo wangwei c3_cup
? “我刚才听见有人吵架。”
  @heart qi 1
  @cam wangwei~me near
  王维: 哦。
  王维: 那是我请来清静清静的客人。
? “你这山是怎么回事？走一步没一步。”
  @heart hao 1
  @cam wangwei~me near
  王维: 山一直在这里。
  王维: 是你一直在走。
@api cup 1
-> ch3_wang_slow

## ch3_wang_slow
@cam wangwei~me near
王维: 你走得太快了。
王维: 山来不及长出来。
@weather mist
@wait 1600
: 他说这话的口气，跟说今天的菜淡了差不多。
: 我没敢动。竹子一竿一竿地绿起来，绿到他袖子边上，停住。
@image zhuying
我: ……你看得见？
王维: 看得见什么？
@set c3_met_wang
@quote 王维: 你走得太快了。山来不及长出来。
@sfx echo
裴迪: 摩诘兄——！它又跑啦——！
@look wangwei peidi
@cam wangwei near
王维: 裴迪在找一头鹿。从早上找到现在。
@look wangwei me
我: 要我帮他找鹿？
@act wangwei shake_sit 1.2 &
王维: 帮我找裴迪。
王维: 鹿认得路。他不认得。
> 他说得很客气，但我听出来，他今天已经被喊了四十几声“摩诘兄”。
@pose me idle
-> ch3_peel1

## ch3_peel1
@goto me path
@cam me hands
: 我撑着地站起来。手底下的泥翘起一个角。
> 起翘。裱过的画，两层没贴实，就是这个手感。
? （揭起来看一眼）
  @act me crouch 1.6 &
  : 声音先没了。连裴迪都不喊了。
? （拿手掌压住它）
  @act me crouch 1.6 &
  : 压住了。手一抬，它自己起来了。
@era 758
@wait 1200
@cam zhuli wide
: 还是这片竹子。竹子中间那个人没有了。
: 屋子换了门脸，门口立着一只香炉。有人在扫地，扫得很慢。
@cam me near
> 我修过他一篇表文的残页。乾元年间，他把辋川的庄子捐了，做了寺。
> 十四年以后。人不在，竹子在。
@era 744
@wait 700
@cam wangwei near
: 他还坐在那里，往我那只杯子里添水。
王维: 贾君方才，去了哪里？
我: ……没去哪儿。
王维: 嗯。水还没凉。
> 天黑以前，约莫四个时辰。这山里能坐的地方，比时辰多。
@peel on
@cam free
@novel 王维坐在竹子里，给我留了一杯水，就好像我是约好了要来的。我站着没动，等了一会儿，果然，竹子绿了。我问他是不是也看得见，他反问我看得见什么。我到今天也不知道他是真没看见，还是不愿意让我难堪。

// 知道后事的人：不找人，先去石头上坐下
## ch3_first
@peel off
@set c3_first
@set c3_q1
@road c3_first
@goto me seat_l
@pose me sit
@weather mist
: 我没有找人。我径直走到林子深处那块石头跟前，坐下了。
: 坐了很久。白的地方一处一处长出来，先是苔，后是树，最后是人。
@goto wangwei stone+-2.6,0,0 now
@pose wangwei idle
@cam wangwei~me near
王维: ……
王维: 贾君坐的，是我的地方。
? 往旁边挪一挪
  @heart qing 1
  @goto wangwei seat_r
  @pose wangwei sit
  : 我挪了一尺。他坐下来，刚刚好。
? “我知道。”
  @heart qi 1
  王维|smile: 那就好。省得我认错了地方。
  : 他在右边坐下了。坐下以后，左右看了看，像头一回来。
@goto wangwei seat_r
@pose wangwei sit
@wait 1500
王维: 去年上元一别，贾君走路慢了。
我: 上回来，你说我走得太快。
王维: 我说过？
: 他想了一会儿，没想起来。也没有追问。
@set c3_met_wang
裴迪: 摩诘兄——！它又跑啦——！
王维: 裴迪在找鹿。劳驾，替我把裴迪找回来。
@pose me idle
@warp wangwei ww
@pose wangwei sit
@peel on
@cam free

// ───────── 二、人语响 ─────────

## ch3_wang_wait
@cam wangwei near
王维: 循着声音走。
王维: 听不清的时候，就站住。
? “他一直这么能说吗？”
  王维: 他小我十几岁。
  王维: 我总想着，再过几年，他就没话了。
  @wait 900
  王维|smile: ……有几年了。
? 去找裴迪
  @act wangwei nod &
  : 他点了点头，把裴迪那只杯子也倒满了。

## ch3_peidi
@if !flag.c3_peidi
  -> ch3_peidi_found
@elif flag.c3_tracks && !flag.c3_tracks_told
  -> ch3_tracks_tell
@elif !flag.c3_peidi_talk1
  @set c3_peidi_talk1
  @cam peidi near
  @prop juan at peidi/L model=scroll
  裴迪: 他要把这山谷里二十处景，一处写一首。叫我也写。
  裴迪: 同一个题目，他一首我一首，抄在一起传出去。你懂这是什么滋味吗？
  ? “像跟李白一起上台喝酒。”
    @set c3_lq
    @act peidi startle 1 at=me &
    裴迪|laugh: 你跟他喝过？……不行，先说完我的。
  ? “那你还写？”
    裴迪|smile: 写啊！一千个人看他的，总有一个翻错页，看见我的。
    > 我修过一册[[《辋川集》|c_wangchuanji]]的明刻本。他的诗在每一页的左边。真有。
  裴迪: 就差“鹿柴”这一首。我得先看见鹿。没看见怎么写？
  @prop juan off
  @act peidi angry 1.2 &
  裴迪: 他说没看见也能写。那是他！
@else
  @cam peidi near
  裴迪: 你说，鹿要是听见我叫它，它知道我是好意吗？
  ? “它可能就想吃口草。”
    裴迪: ……你跟他待久了，说话也这样了。
  ? “你叫它什么？”
    裴迪: 鹿兄。
    @wait 700
    裴迪: 万一是嫂子呢？怪不得它跑！
@end

## ch3_peidi_found
@set c3_peidi
@show woodcutter
@goto me peidi d=1.2
@pose peidi crouch
@cam peidi~me near
: 树后头伸出一只手，把我拽了下去。
@pose me crouch
裴迪|serious: 嘘！趴下！
裴迪: ……你谁啊？
我: 贾淳。王维让我来——
裴迪|surprise: 贾淳？上元夜那个贾淳？
@if flag.silence=='mediated'
  裴迪|smile: 隔着墙叫人合曲子那个？他回来念叨了半个月！
  裴迪: 他念叨半个月，也就是说了三句话。
@else
  裴迪|smile: 他跟我提过你！提了一句！他提人很少满一句的！
@end
裴迪: 我是裴迪，关中裴迪，写诗的。没听过没关系，他也这么安慰我。
@act peidi pointup 2 &
裴迪: 你看见鹿没有？这么高，角这么长，今天早上就在这儿——
@cam woodcutter near
樵夫: 是羊。
@pose me idle
@pose peidi idle
@cam peidi~woodcutter mid
裴迪|sad: 辛伯，你见过长角的羊？
樵夫: ……你没见过？
: 裴迪张着嘴，合不上。
@act peidi point 1.6 at=tracks &
裴迪: 它方才往左跑了！
@act woodcutter point 1.6 at=fence &
樵夫: 往右。我在这山里四十年。
@cam me near
@look peidi me
@look woodcutter me
: 他们一起转过头来看我。
? “往左。我听见左边有树枝响。”
  @set c3_side left
  @heart hao 1
  裴迪|laugh: 听见没有！两票！
  @act woodcutter sad 1.4 &
  樵夫: 那是我挂在树上的午饭。
  // 不演：跑的一段镜头不跟，直接说结果
  : 我们三个跑到左边。是他的午饭。
? “往右。听老人的。”
  @set c3_side right
  @heart qing 1
  : 右边是个陡坡，裴迪第一个下去的，坐着下去的。
  @act peidi dust 1.8 &
  裴迪: 我没事！就是裤子有事！
? “会不会根本就没有鹿？”
  @set c3_side none
  @heart qi 1
  : 两个人都不吵了，用同一种眼神看我。
  樵夫: 城里来的。
  裴迪: 城里来的。
? 不说话，竖起一根手指让他们听
  @cam me near
  @act me pointup 3 hold=.5 &
  @wait 900
  @cam peidi~woodcutter mid
  @set c3_side hush
  @heart jing 1
  : 风从坡下上来。松针落在松针上。
  : 裴迪忍了大约五个数。
  @rest me
  裴迪: ……你们听见什么了？
  @act woodcutter point 1.2 at=peidi &
  樵夫: 听见你。
@cam peidi wide
: 山谷把每句话都还了回来，还的时候少了几个字。
> 远一点的人听着，大概只听得出有人。
@cam peidi near
裴迪: 你回去跟他说我没丢。我再找一刻钟，就一刻钟！
裴迪: 对了，这圈栅栏你要是有空，帮我看看。门关不上，鹿都是从那儿跑的！
@pose me idle
@cam free
@image renyu
@novel 裴迪是我在唐朝见过话最多的人。他趴在草里找一头鹿，一个砍柴的老人坚持说那是羊，为此他们从早上吵到下午。他们让我评理。山谷把吵架声还回来，还的时候丢了几个字。

## ch3_tracks
@if flag.c3_tracks
  : 蹄印还在。浅了一点，土在慢慢长回去。
@elif !flag.c3_peidi
  : 湿泥上有几个小坑，两瓣两瓣的。
  > 羊，或者鹿。
@else
  @set c3_tracks
  @cam tracks near
  : 湿泥上一串两瓣的印子，从栅栏那边过来，在这儿停过，踩得深，又进了林子。
  : 印子旁边还有一排脚印。人的，靴子，来回走了七八趟。
  > 裴迪在它眼皮底下走了七八趟。
  @cam free
@end

## ch3_tracks_tell
@set c3_tracks_told
@image luji
@road c3_tracks
@cam peidi~me near
我: 你要找的东西，我找到一半。
裴迪|surprise: 哪一半？头？
我: 脚印。
@goto peidi tracks
@pose peidi crouch
@cam peidi near
: 他跪在泥边上看。这是我头一次见他这么久不说话。
裴迪|serious: ……它就站在这儿。看着我走来走去。
裴迪|serious: 我一天都在找它。它一天都在看我。
? “就写这个。没看见，也是写法。”
  @heart qing 1
  裴迪: 只写脚印？
  我: 只写脚印。
? “要不要顺着追？”
  @heart hao 1
  @act peidi crouch 1.8 &
  : 他站起来，又蹲下了。
  裴迪|serious: 不追了。它都让了我七八趟了。
裴迪|serious: “不知深林事，但有……但有[[麏麚|c_wangchuanji]]迹。”
裴迪|serious: 深林里的事我不知道。我就知道有几个脚印。行吗？
我: 行。
> 一千二百多年以后，这两句还在书上。没有人知道他那天裤子是破的。
@memo peidi c3_tracks
@bond peidi 2
@pose peidi idle
@cam free
@novel 我帮裴迪找到了几个蹄印。他蹲在泥边，作出两句诗来：不知深林事，但有麏麚迹。后来的注家说这两句含蓄幽深，有禅意。我可以作证，不是的。他是真的没找着。

## ch3_woodcutter
@cam woodcutter near
@if flag.c3_poem
  樵夫: 诗写完了？写我没有？
  我: 写了。有“人语响”。
  樵夫: 那是写他。我话少。
@elif !flag.c3_pine
  @set c3_pine asked
  樵夫: 你是居士的朋友，我问你个事。
  @act woodcutter point 1.6 at=pine &
  樵夫: 坡下那棵老松，他每个月给我一百文，叫我别砍。
  樵夫: 我本来就没想砍。那树空的，烧起来净是烟。
  樵夫: 可是钱我收了三年了。我心里不踏实。他图什么？
  ? “白拿的钱，你还不踏实？”
    樵夫: 白拿的才不踏实。砍一担柴，三十文，睡得着。
  ? “我去看看那棵树。”
    樵夫: 轻点走。这个时辰，树底下多半有人。
@elif flag.c3_pine=='known'
  @set c3_pine done
  我: 他母亲上山，走到那棵树，刚好要歇一次。
  @wait 900
  樵夫: ……老太太歇脚的。
  樵夫: 那他给我钱做什么？这种事，说一声不就完了！
  @prop qd at woodcutter/R model=purse
  @act woodcutter give 3 hold=.5 &
  @hand woodcutter woodcutter/R 1800 &
  @cam woodcutter hands
  : 他把腰里的钱袋解下来，数了数，又系回去，又解下来。
  @rest woodcutter
  @prop qd off
  @cam woodcutter near
  樵夫: 三年，三千六百文。我花了一头驴。
  樵夫: 驴我不能退。往后的，叫他别给了。
@elif flag.c3_pine=='done'
  樵夫: 松树底下我垫了块平的石头。
  樵夫: 你别跟王居士说是我垫的。他要是给钱，我又得退一回。
@else
  樵夫: 问了没有？我今晚想睡个好觉。
@end
@cam free

// ───────── 三、坐 ─────────

## ch3_wang_menu
@cam wangwei~me near
王维: 贾君。
? 坐下（一个时辰） {if hour>0 && !flag.wang_confide}
  -> ch3_confide
? “对几句？” {if !flag.c3_duel}
  @set c3_duel
  王维: 裴迪已经喊了一天。
  王维: ……不过，小声些的可以。
  @duel wangwei
  @cam wangwei~me near
  @if result=='win'
    @bond wangwei 5
    @heart hao 1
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
  @cam free
? “李白离京了，你知道吧。” {if !flag.c3_ask_libai && flag.c3_pine!='asked'}
  @set c3_ask_libai
  -> ch3_ask_libai
? “坡下那棵松，为什么花钱不让砍？” {if flag.c3_pine=='asked'}
  @set c3_pine known
  @cam wangwei near
  @act wangwei think_sit 2.4 &
  : 他想了一会儿怎么说。我看得出来，他想找一个听上去风雅些的理由。
  王维: 家母每旬[[上山礼佛|d_muqin]]。
  王维: 走到那棵树，刚好要歇一次。
  我: 就这个？
  王维: 就这个。
  @cam free
? “天色还早，去林子里坐坐？” {if flag.c3_spent}
  王维: 好。
  -> ch3_go_moss
? “你这儿真静。” {if !flag.c3_spent}
  @act wangwei pointup_sit 1.6 &
  王维: 贾君等一等。
  @cam wangwei side
  @wait 1400
  : 我们等了大约三口气。
  裴迪: 摩诘兄——！我的鞋——！
  @act wangwei nod_sit 1 &
  王维|smile: ……现在静了。
  @cam free
? “没事，我再站站。”
  王维|smile: 学得很快。
  @cam free

## ch3_ask_libai
@cam wangwei near
王维: 听说了。[[赐金放还|c_cijin]]。
@pose wangwei play
@prop qin3 at wangwei+0,.24,.34 model=qin
@hand wangwei wangwei+.25,.3,.34 2600 &
@cam ww hands
: 他把琴弦一根一根地松下来。
@pose wangwei sit
@cam wangwei side
王维: 春天的事。他走的那日，我在当值。
@if flag.silence=='mediated'
  王维: 吹笛子那位，换气的地方不对。该停的地方他不停。
  王维|smile: ……很好听。
  我: 你知道是谁？
  @look wangwei none
  王维: 贾君，那天墙很高。
  > 他一个字也没有承认。
@elif flag.silence=='asked'
  王维: 你上回问我，我说听过这个名字。
  王维: 只听过名字的人，忽然来城门口送他，他会奇怪的。
@else
  我: 你们俩同年生，同在长安，朋友都是同一拨。从来没说过话？
  @act wangwei nod_sit 1.2 &
  王维: 点过头。
  @look wangwei fence
  王维: 山也是这样。挨得太近，就只看见石头了。
@end
@prop qin3 off
@cam free

## ch3_confide
@hour 1
@pose wangwei play
@prop qin3 at wangwei+0,.24,.34 model=qin
@goto me cup
@pose me sit
@music none
@cam wangwei~me near
: 他膝上横着一张琴。看样子放了一阵子，没有弹。
@wait 1200
@cam wangwei side
王维: 十九岁，还是二十岁，有人带我去见一位贵人。
王维: 他们叫我换身衣裳，扮成乐工，抱着琵琶进去。
@cam wangwei near
王维: 我弹了[[一支曲子|c_yulunpao]]。
@cam me near
我: 弹得好吗？
@cam wangwei side
王维: 好。
王维: 好到弹完了，才有人想起来问，你还会不会写诗。
@cam wangwei close hold
王维: 后来我常想。他们取的是那几卷诗呢，还是那身衣裳。
@cam qin3 near
: 竹叶落在琴上。他没有拂。
? 听着，等他说下去
  @set wang_confide listen
  @heart qing 1
  @cam wangwei~me mid
  王维: 后来做了太乐丞。管乐工的。你看，又回去了。
  王维: 手下人舞了一场[[黄狮子|c_huangshizi]]。那是只许圣人看的。
  @cam wangwei near
  王维|smile: 所以如今弹琴，[[只弹给竹子听|d_zhuli]]。它们不取我。
? “你后悔吗？”
  @set wang_confide ask
  @heart hao 1
  : 弦停了。
  @cam me near
  > 我问得太快了。跟走路一样。
  @cam wangwei side
  王维: 后悔要力气。
  王维: 我把力气拿来种竹子了。
? 不说话，给他的杯子添上水
  @set wang_confide silent
  @heart jing 1
  @prop hu3 at me/R model=teapot
  @cam wangwei~me mid
  @act me give_sit 3 hold=.5 at=cup &
  @sfx pour
  : 水声很小，在这里显得很大。
  @rest me
  @prop hu3 off
  @wait 1500
  @cam wangwei side
  王维: ……内人从前也这样。
  @cam me near
  王维: 不问。添水。
  > [[她走了十几年了|c_wangqi]]。他一直一个人。
@road c3_confide
-> ch3_cup_still

// 坐不坐得住，从这里分
## ch3_cup_still
@cam cup hands
: 说完这些，他就不说了。杯子里的水还在晃，一圈一圈的。
? 接着问下去
  我: 后来呢？
  王维: 后来就是今天了。
  : 他说得很和气。我听出来，客人该起身了。
? “你平时一个人，都做些什么？”
  王维: 平时？
  @cam wangwei near
  @act wangwei think_sit 2 &
  : 他认真想了想。
  王维: 等客人走。
  @wait 900
  王维|smile: ……不是说贾君。
? 再坐一会儿
  @wait 1800
  : 有一只虫子爬上琴，走过七根弦，下去了。一声也没有。
  ? 该走了。跟他说一声
    @pose me idle
    @act me bow 1.2 at=wangwei &
    我: 那我先——
    @act wangwei nod_sit 1 &
    王维: 嗯。
  ? 再坐一会儿
    @wait 2400
    : 水晃得慢了。竹子的影子从杯子这一边，走到那一边。
    @wait 1800
    : 水停了。
    @set c3_q2
    @heart jing 2
    @memo wangwei c3_still
    @bond wangwei 3
    @cam wangwei near
    @look wangwei cup
    @wait 1100
    @look wangwei me
    : 他看了看杯子，又看了看我，什么也没说。
    > 我也不知道我们刚才干成了什么。好像是干成了。
@pose me idle
@pose wangwei sit
@music wangchuan
@prop qin3 off
-> ch3_tick

## ch3_pine
@if flag.c3_q3 && !flag.c3_jiu
  -> ch3_jiu_mat
@elif flag.c3_pine_sat
  : 树根那儿有一小块凹下去，正好坐一个瘦小的人。蒲团收走了。
@elif hour<=0
  : 松树底下空着。日头已经从树根上挪开了。
@else
  -> ch3_pine_sit
@end

## ch3_pine_sit
@cam cui mid
: 一棵很老的松。树底下坐着一位老太太，褐色的粗布衣裳，闭着眼。
// 不演：说的是树根
: 她旁边的树根磨得很光，还空着一块。
? 在旁边坐下（一个时辰）
  @hour 1
  @set c3_pine_sat
  @goto me pine_seat
  @pose me sit
  @cam cui~me near
  @wait 1500
  : 她没有睁眼。有颗松子落下来，滚到她膝盖边上，她也没有睁眼。
  ? “老夫人，您是王维的母亲吧？”
    : 她睁开眼，很和气地点了点头。
    @wait 900
    : 然后又闭上了。这回，是不想再睁开的那种闭。
    -> ch3_pine_end
  ? 掏手机看看过了多久
    : 24%。还是24%。进山以后，它就没掉过。
    @wait 1200
    : 屏幕的亮光照到了她手上。她把手收进了袖子里。
    -> ch3_pine_end
  ? 接着坐
    @wait 2200
    : 我数自己的气。数到二十几，忘了数到几。
    @wait 2200
    : 鸟换了一拨。云换了一拨。山底下有人喊羊，又有人喊鹿。
    ? 腿麻了，起来走走
      @pose me idle
      : 我站起来的时候，踩断了一根树枝。很响。
      -> ch3_pine_end
    ? 接着坐
      -> ch3_pine_deep
? 别打扰人家
  : 我绕开了。走出去好远，回头看，她还是那个姿势。
  @cam free

## ch3_pine_end
@pose me idle
@set c3_pine known
: 我轻轻起身，走远了。这一带的松针，叫人坐得很薄。
> 他每月一百文，买的是这一小块树荫。
-> ch3_tick

## ch3_pine_deep
@wait 2600
: 腿麻过去了，就不麻了。我不知道坐了多久。
: 有一只山雀落下来，在我鞋面上站了站。
@set c3_q3
@set c3_pine known
@heart jing 2
@road c3_pine
@cam cui near
: 她睁开眼，看看山雀，看看我。
@act cui give 1.6 at=me &
: 从袖子里摸出三颗松子，放在我手心。
@image songzi
老夫人: 摩诘小时候，坐不满半炷香。
@wait 1500
@pose cui idle
: 就这一句。她扶着树站起来，慢慢往山上去了。
: 蒲团忘在树根上了。
@memo wangwei c3_pine
@hide cui
> 他每月一百文，买的是这一小块树荫。
@pose me idle
@novel 松树底下坐着一位老太太，是王维的母亲。她信佛三十多年，坐在那里，跟树是一回事。我在她旁边坐了一个时辰。起先腿麻，后来不麻了，再后来有只山雀把我当成了木头。她临走给了我三颗松子，说摩诘小时候坐不满半炷香。我把这句话和松子一起收着，没有告诉他。
-> ch3_tick

// 藏诗：九月九日忆山东兄弟。陪她坐到底、又肯走回来的人才碰得到
## ch3_jiu_mat
@cam pine mid
: 蒲团还在树根上，落了一层松针。
? 拿起来抖干净，给她送去。
  -> ch3_jiu
? 放着。她会回来拿的。
  : 山雀在蒲团上站了站，又飞了。
  @cam free

## ch3_jiu
@goto me pine_m+0,0,.85 face=pine_m
@prop zy2 at pine_m+-.02,.035,.1 model=zhuyu_zhi
@prop zy3 at pine_m+.08,.035,.1 model=zhuyu_zhi
@prop zy4 at pine_m+.18,.035,.09 model=zhuyu_zhi
@prop zy5 at pine_m+.28,.035,.1 model=zhuyu_zhi
@prop zy1 at pine_m+-.33,.035,.12 model=zhuyu_zhi
@cam me near
@act me pickup 1.6
@set c3_jiu
@prop pt at me/R model=putuan
@sfx paper
@act me shake 1.4 &
: 我抖了两下。底下压着几枝红果子，摆得整整齐齐。
> 茱萸。再过几天就是重阳。
@goto me pine_m+.35,0,1.05 now face=pine_m
@look me pine_m
@cam pine_m jin cut
@plate c3_zhuyu
: 四枝并排。还有一枝，搁在一拃开外。
@wait 1200
@prop pt off
@set c3_ptn
@show cui pine_m
@pose cui idle
@warp cui pine_m+.1,0,2.6 face=me
@look me cui
@cam cui~me near
: 她不知道什么时候回来的，站在我后头，没有拿蒲团。
@goto cui pine_m+-.75,0,.95 face=pine_m
@face me cui
@cam cui~me near
@act cui point 1.6 at=zy1 &
老夫人: 那一枝是老大。
老夫人: 他十七岁那年，一个人在京里。家里过节，四个弟弟都插上了，我手里多出一枝。
@cam cui near
老夫人: 过些日子，他捎回来一首诗。老二念给我听的。
: 她念得很平，像念经。
@act cui recite 6 hold=.3 &
老夫人: “独在异乡为异客，每逢佳节倍思亲。”
老夫人: “遥知兄弟登高处，遍插茱萸少一人。”
@rest cui
@cam cui~me near
老夫人: 几个弟弟听完都哭了。[[题目上写着|c3_jiuri]]，是忆他们。
@wait 1200
老夫人: 你是识字的。这里头有一个字，是说我的。你看是哪个？
? “独”。
  老夫人: 那是他自己。
? “思”。
  老夫人: 思是他在思。我问的是，思谁。
? “亲”。
  @heart qing 1
  @look cui me
  @act cui nod
  : 她看了看我，点了点头。
@wait 900
老夫人: “亲”。
@cam cui near
老夫人: 他爹走得早。他嘴里说的亲，就剩我一个。
> 我一直念成“亲人”。老师教的，也是亲人。
@cam cui~me near
老夫人: 我想了二十多年，才敢这么想。没有问过他。
? 去问问他。
  @act cui wave 1 &
  老夫人: 问了，他要脸红的。四十好几的人了。
? 他就是写给您的。
  老夫人: 你又不是他。
  @act cui pickup 1.4 at=pine_m
  : 她把蒲团拿起来，又放下了。
  老夫人: 你再说一遍。
  我: 是写给您的。
  @act cui nod &
  老夫人: 嗯。
@hand cui zy1 R 900
@prop zy1 off
@prop zy at cui/R model=zhuyu
@cam cui~me near
@wait 700
@pass zy cui me
: 她弯下腰，把搁在一边的那枝拿起来，没有并过去，放进了我手里。
老夫人: 你从外头来的。过节，也没有人数你吧。
@act cui pickup 1.4 at=pine_m
@set c3_ptn false
@prop pt at cui/L model=putuan
@goto cui pine_m+2,0,6 &
@wait 900
: 她夹着蒲团上山去了。这回一样东西也没有忘。
@prop zy off
@prop pt off
@prop zy2 off
@prop zy3 off
@prop zy4 off
@prop zy5 off
@hide cui
@poem c3_jiuri
@codex c3_jiuri
@road c3_jiu
@memo wangwei c3_jiu
@pose me idle
@cam free
@novel 她问我，这首诗里哪个字是说她的。题目上写着忆兄弟，诗里写着兄弟，最后一句数来数去，数的还是兄弟。她一个字一个字找了二十多年，找着一个“亲”。她没有去问儿子。儿子大概也不会说。这家人有什么话都不对彼此说，都来跟我说，我又不能替他们说破。

## ch3_stream
@if flag.c3_q6
  : 水底一颗一颗的石子，都还在老地方。
@elif hour<=0
  : 溪水暗下来了，只剩声音。
@else
  @cam stream mid
  : 一条溪。走着看，它只有墨线。蹲下来系鞋带，水声就有了。
  : 先是石头，再是石头上的水，一样一样地出来。
  ? 坐下来听（一个时辰）
    @hour 1
    @set c3_q6
    @pose me sit
    @heart jing 1
    @wait 1800
    : 有片叶子漂过来，在石头前面想了想，从左边走了。
    @wait 1800
    : 又来一片。它没想，直接撞上去，转了两圈，也从左边走了。
    > 我在这儿看了一下午叶子过石头。一共四十一片，有一片走了右边。
    @image qingquan
    @pose me idle
    -> ch3_tick
  ? 鞋带系好了，走吧
    : 我站起来走了两步。它又淡下去了。
  @cam free
@end

// ───────── 四、留 ─────────

## ch3_bamboo
@if flag.leave_bamboo=='window'
  : 窗下那根竹鞭埋得很浅，土还是新的。
@elif flag.leave_bamboo=='path'
  : 路边那根竹鞭埋得很浅，土还是新的。
@elif hour<=0
  : 墙角靠着一根竹鞭，带着泥。今天来不及了。
@else
  @cam window near
  : 墙角靠着一根竹鞭，带着泥，发了三个芽。旁边放着锄头。
  : 锄头柄上压着张条子：“裴迪，种在何处，你定。”底下是另一种字：“想好了告诉你！”
  > 看日子，是四月的条子。
  ? 替他种在窗下（一个时辰）
    @hour 1
    @set leave_bamboo window
    @road c3_window
    : 离窗三尺。以后有风的晚上，影子会晃到他桌上。
    -> ch3_bamboo_done
  ? 替他种在来路边上（一个时辰）
    @hour 1
    @set leave_bamboo path
    @road c3_path
    : 就在进来的那条小路边上。以后来的人，先看见竹子。
    -> ch3_bamboo_done
  ? 放回去。让裴迪自己想
    : 我把条子照原样压好。
    @cam free
@end

## ch3_bamboo_done
@prop zb at me/R model=sapling
@pose me crouch
@cam me mid
@sfx dig
@wait 900
@prop zb off
@sfx plant
@wait 900
@pose me idle
@cam wangwei near
王维: 种下了？
我: 种下了。你也不问问种在哪儿。
王维: 它自己会走的。
@memo wangwei c3_bamboo
@set c3_fresh bamboo
-> ch3_tick

## ch3_fence
@if flag.leave_gap=='open'
  : 门没有了。栅栏敞着一个口子，两根柱子站在那儿，像在等谁。
@elif flag.leave_gap=='shut'
  : 门关得严丝合缝。裴迪系了根红绳，说是记号，他也说不清记什么。
@elif !flag.c3_peidi || hour<=0
  : 一圈矮栅栏，鹿抬抬腿就能过去。门敞着，门轴上长了苔。
  > 这也叫[[鹿柴|c_luzhai]]？拦得住谁。
@else
  @cam fence mid
  @goto me fence d=1.1
  @hand me fence h=1 1600 &
  : 栅栏门开了太久，已经不会关了。门轴上的苔有一指厚。
  裴迪: 我早上关了一回，他又来打开了。没说我，就是打开了。
  裴迪: 你说他到底要鹿，还是不要鹿？
  ? 把门修好，关得上（一个时辰）
    @hour 1
    @set leave_gap shut
    @road c3_gate_shut
    @heart hao 1
    @prop dz at me/R model=knife
    @pose me crouch
    @sfx dig
    @wait 1300
    @pose me idle
    @prop dz off
    @act me push 1.2 &
    : 我刮了苔，削了轴，垫了一片竹子。门关上的时候，“嗒”的一声。
    @act peidi cheer 1.4 &
    裴迪|laugh: 关上了！它再来，就走不了了！
    @wait 900
    裴迪|serious: ……可是它现在在外头啊。
    -> ch3_fence_done
  ? 干脆把门卸了（一个时辰）
    @hour 1
    @set leave_gap open
    @road c3_gate_open
    @heart qi 1
    @act me push 1.6 &
    @sfx creak
    @wait 1200
    : 我把门板抬下来，靠在树上。口子敞着，风从中间过。
    @act peidi startle 1 &
    裴迪|surprise: 你怎么拆了！
    我: 他想开着。你想它来。这样都行。
    裴迪: ……你等等，我算算这里头谁吃亏了。
    -> ch3_fence_done
  ? “我也看不出来。”
    裴迪: 你看，你也看不出来！我就说不是我的问题！
    @cam free
@end

## ch3_fence_done
@memo peidi c3_gate
@set c3_fresh gate
-> ch3_tick

// 每花一个时辰，看看天
## ch3_tick
@set c3_spent
@if hour<=0
  @time dusk
  @cam zhuli wide
  : 日头低了。山谷里先暗的是水，后暗的是竹子。
  王维: 贾君。去林子里坐坐？
@elif hour==1
  @time sunset
  : 树影长了一截。
@end
@cam free

// ───────── 五、揭开以后：乾元元年 ─────────

## ch3_see
@if flag.c3_fresh=='bamboo'
  @set c3_fresh none
  @if flag.leave_bamboo=='window'
    @cam window wide
    : 窗没有了。竹子从墙根底下钻进去，顶开地砖，在佛堂里长了七竿。
    : 房顶给它开了个洞。雨从那儿下来，正好落在竹子上。
    小和尚: 别砍。师父说，它先来的。
  @else
    @cam path wide
    : 进来的小路没有了。满谷都是竹子，密得侧着身才过得去。
    : 小和尚在竹子里喊：香客往这边！往那边是溪！
    @wait 700
    @sfx splash
    : 扑通一声。
    小和尚: ……都说了那边是溪。
  @end
  > 三个芽。十四年。它自己会走的。
@elif flag.c3_fresh=='gate'
  @set c3_fresh none
  @cam fence wide
  @if flag.leave_gap=='open'
    : 口子还敞着。两根柱子活了，长成两棵树，枝叶在上头搭在一起。
    : 三头鹿从中间走过来，看看我，走过去。走得很熟。
  @else
    : 栅栏活了，长成一圈密密的矮树。当年那扇门，长在了树里头。
    : 树墙外头，绕着一圈蹄印。踩得很深，走了很多年。
    > 它们一直在外头转。想进来看看里头有什么。
  @end
@end
@cam free

## ch3_o_monk
@cam monk near
@if !flag.c3_o1
  @set c3_o1
  @prop sz at monk_boy/R model=broom scale=.82
  @act monk_boy sweep 6 &
  : 小和尚十来岁，扫帚比他高。他扫一下，竹叶落两片。
  @look monk_boy me
  我: 这么扫，扫得完吗？
  小和尚: 扫不完。扫完了就得去背经。
  我: 王维在吗？
  小和尚: 王施主在长安当官。这庄子[[舍给寺里|c3_shizhuang]]了。
  @act monk_boy point 1.6 at=stone &
  小和尚: 他隔些日子来一回。来了也不进屋，往林子里头一坐，天黑才出来。
  ? “他好不好？”
    小和尚: 头发全白了。听说前两年吃了场官司，他弟弟拿自己的官，把他换回来的。
    @wait 900
    小和尚: 他给我糖吃。算好吧？
  ? “他坐着干什么？”
    小和尚: 我也问过。他说，坐着。
    @act monk_boy laugh 1.4 &
    小和尚: 我跟着坐了一回。睡着了。醒来身上盖着他的袍子。
  @look monk_boy none
@elif !flag.c3_o2
  @set c3_o2
  小和尚: 你是来看诗的吧？来这儿的都念那一首，空山不见人。
  小和尚: 念完了就问我，鹿呢？
  @if flag.leave_gap=='open'
    小和尚: 我说，早上还在香炉边上。把供果吃了。
  @elif flag.leave_gap=='shut'
    小和尚: 我说，在外头。门是好的，它们不会开。
  @else
    小和尚: 我说我来三年了，只见过羊。
  @end
@else
  小和尚: 你走路真轻。跟王施主说的那个人一样。
  我: 哪个人？
  小和尚: 他没说名字。他说，有个人，来的时候快，走的时候慢。
@end
@cam free

## ch3_o_hut
@cam hut near
: 屋里供着一尊小佛。除了佛，别的都没动：茶铛，药臼，经案，绳床。
: 经案上压着半幅画。一江雪，一条小船，船上没有人。
> 不像没画完。像是给谁留着。
@lead jiangxue
@if flag.c3_shelf
  : 架子上，杯子剩了两只。倒扣着的那一只不在了，垫布还在，上头有个圆印。
  > 他带走的是那一只。
@else
  : 架子上两只杯子，擦得很干净。架子边上空着一块圆印。
@end
@cam free

## ch3_o_pine
@cam pine near
: 老松还在，更空了，里头能站进一个孩子。
: 树底下多了一座小坟，朝着南边，收拾得很干净。没有供果，放着三颗松子。
@if flag.c3_q3
  @wait 1500
  : 我口袋里也有三颗。
  ? 放下一颗
    @heart qing 1
    : 现在是四颗，和两颗。
  ? 在旁边坐一会儿
    @heart jing 1
    : 树根上那块凹下去的地方，坐进去刚刚好。
@else
  > 那位每旬上山的老夫人，现在不用再上山了。
@end
@cam free

## ch3_o_fence
@cam fence near
@if flag.leave_gap=='open'
  : 门口两棵树底下，有小和尚放的一块盐。舔出了一个窝。
@elif flag.leave_gap=='shut'
  @act me push &
  : 当年那扇门还能动。我试着推了推，“嗒”的一声，和新的时候一样。
  : 外头有个影子抬起头来。
  ? 把门打开
    @act me push &
    : 我把门推到底。那个影子没有动。我走远了，回头看，它在门口站着，伸了伸脖子。
  ? 由它去
    : 我松了手。它又低下头，接着绕它的圈。
@else
  : 栅栏烂得只剩几根桩。桩子围出一块草地，草比外头的短。
@end
@cam free

## ch3_o_stream
: 水还是那些水声。石头让水磨小了一圈，叶子还是从左边走。
@if flag.c3_q6
  > 我数了十片。有一片走了右边。
@end

## ch3_o_stone
@if flag.c3_poem
  -> ch3_last
@else
  @cam stone near
  : 石头上青苔很厚。左边有一块磨得发亮，是人坐出来的。
  @if !flag.c3_o_stone
    @set c3_o_stone
    > 十四年，他还坐在老地方。
  @end
  @cam free
@end

// ───────── 六、鹿柴 ─────────

## ch3_moss
@if flag.c3_poem
  : 光已经走了。苔还是绿的，摸上去有一点点暖。
@elif !flag.c3_met_wang
  @if again || knows.c3_seat
    : 石头上一层青苔。左边的印子大一点，是他的。右边还没有人坐过。
    ? 不找人了。先坐下等他
      -> ch3_first
    ? 还是先去打个招呼
      : 竹林那边有倒水的声音。
  @else
    : 石头上一层青苔，厚的地方能没过指甲。有个印子，刚好是一个人盘腿坐着的大小。
  @end
@elif hour<=0
  -> ch3_go_moss
@else
  : 石头上一层青苔。凑近了看，是一片极小的森林，里头有极小的雨，还没干。
  > 我修书的时候最怕这东西。原来它好好长着的时候，是这样的。
  @image qingtai
@end

## ch3_go_moss
@peel off
@fade paper 900
@time dusk
@weather none
@warp wangwei seat_l
@warp player seat_r
@pose wangwei sit
@pose me sit
@cam stone wide
@fade clear 900
@cam wangwei~me near
王维: 坐。
我: 坐着干什么？
王维: 坐着。
@music none
@wait 1200
: 起先我只听见我自己。衣服，肚子，手指头敲膝盖。
? 找句话说
  我: 你平时也——
  王维: 嗯。
  > 他“嗯”得很有礼貌。意思是，不必。
? 把手机扣过去，放在石头上
  : 24%。它进山以后就没掉过。
? 把手指按住，不敲了
  @heart jing 1
@mode jingzuo
@if result=='still' || result=='win'
  @set c3_q4
@end
-> ch3_deer

## ch3_deer
@pose wangwei sit
@pose me sit
@goto cat seat_r+-1.15,0,-.5 now
@pose cat sit
@cam wangwei~me near
裴迪: ……没有……这边也没有……
樵夫: ……羊……
@wait 900
: 王维的手指动了一下，指着林子那边。
@set c3_deer_here
@show deer
@pose deer graze
@cam deer mid
: 它在那里不知道站了多久。
: 低头吃了一口，抬起来，嚼着，看我。
? 喊裴迪过来看
  @set c3_deer called
  @heart hao 1
  我: 裴迪！在这儿！
  @act deer alert .7
  @goto deer deer+-6,0,-7 run &
  @wait 1100
  @hide deer
  : 它一跳就没了。树枝晃了三下。
  裴迪: ……什么在那儿？你在哪儿？我在哪儿？
  @cam wangwei near
  @act wangwei laugh 2
  : 王维笑了。没有出声，肩膀在动。这是我头一回见他笑成这样。
  @memo wangwei c3_called
? 不出声
  @set c3_deer kept
  @set c3_q5
  @heart jing 2
  : 它吃完那一丛，又吃了旁边一丛。
  @look me deer
  @look wangwei deer
  @cam deer_a lai hold
  @goto deer deer_a speed=1.5 &
  @wait 2600
  @plate c3_deer
  : 然后它从我们中间走了过去。
  @cam deer_s jin cut hold
  @goto deer deer_s speed=.9
  @act deer alert .9 &
  : 我闻到它了。湿的，热的，有一点草汁味。
  @goto deer deer_x speed=1.1 &
  @wait 1500
  @look wangwei none
  @look me wangwei
  : 裴迪还在山那边喊。我和王维谁也没有告诉他。
  @hide deer
  @look me none
  @memo wangwei c3_kept
@wait 900
-> ch3_light

## ch3_light
@image qingtai
@cam stone wide
: 这时候，光来了。
@image fanjing
@cam stone lin hold
@api guang 1
@plate c3_moss
: 太阳已经落到山后头，又从山缺口那儿折回来一线，贴着地，穿过整座林子。
@cam stone tai hold
: 走到我们脚边，停在青苔上。
@wait 1800
@cam wangwei~me near
王维: ……就是这个。
@api guang none
@cine c3_luzhai
@poem c3_luzhai
@set c3_poem
@know c3_seat
@novel 我们什么也没干。起先我嫌自己吵，后来把自己忘了。裴迪找了一整天的那头鹿从林子里走出来吃草。然后有一道光，从山的缺口折回来，低低地穿过整座林子，落在青苔上。王维说：就是这个。我才明白，他一下午，也许好几年，坐在这里等的就是这么一小会儿。
@time dusk
@music wangchuan
@rest cat
-> ch3_after_poem

## ch3_after_poem
@goto peidi seat_l+-1.5,0,.5 now
@goto woodcutter stone+2.7,0,-.6 now
@pose peidi read
@pose me idle
@pose wangwei idle
@cam peidi~wangwei near
: 裴迪一头草屑地钻出来，凑过去看王维手里的纸。
裴迪|serious: “空山不见人”。
裴迪|surprise: 不见人？我呢？辛伯呢？贾兄不是人？
王维: 你往下看。
裴迪|serious: “但闻人语响”……
@wait 1000
王维|smile: 你是下一句。
@quote 王维: 你是下一句。
@if flag.c3_deer=='kept'
  裴迪: 那你们这边，看见鹿没有？
  王维: 没有。
  @act me shake &
  : 他说得又快又稳。我也跟着摇头。
@else
  裴迪: 你方才喊的那一嗓子，是不是看见了？
  王维: 是羊。
  樵夫: 我说什么来着。
@end
> 所以诗里那座山是空的。实际上那天傍晚，山里少说有四个人，外加一头不知道是什么的东西。
@cam wangwei~me near
王维: 贾君像是有话要问。
? 问问这首诗
  @ask c3_luzhai
? “没有。就是还想再看一眼。”
  @heart jing 1
  @act wangwei give &
  : 他把纸递过来。墨还没干，“青苔上”三个字反着光。
-> ch3_count

// 能不能成朋友，到这里已经定了
## ch3_count
@if flag.c3_q1 + flag.c3_q2 + flag.c3_q3 + flag.c3_q4 + flag.c3_q5 + flag.c3_q6 >= 3
  @set ww_friend friend
  @bond wangwei 34
@else
  @set ww_friend guest
  @bond wangwei 14
@end
@fade paper 1000
@set c3_night
@time night
@warp peidi peidi_n
@warp player listen
@warp wangwei ww
@if flag.ww_friend=='friend'
  -> ch3_night_friend
@else
  -> ch3_night_guest
@end

// ───────── 七、两种夜晚 ─────────

## ch3_night_guest
@warp player cup
@pose me sit
@pose wangwei sit
@prop zz1 at ww~cup:.4+0,.36,0 model=douzhou
@prop zz2 at ww~cup:.63+0,.36,0 model=douzhou
@prop jd at ww~cup:.5+.05,.37,0 model=jiangdie
@prop la1 at ww~cup:.46+.3,.35,0 model=zhu
@prop la2 at ww~cup:.54+-.27,.35,0 model=zhu
@fade clear 900
@cam cup hands
: 晚饭是干蕨，豆粥，一碟盐渍的姜。碗筷摆得很正。他坐在主位上，陪我。
@cam wangwei~me near
@act wangwei give_sit 1.4 at=me &
王维: 山居简慢。
@cam peidi mid
@act peidi point 1.6 at=ww~cup &
裴迪: 他今天点了两支蜡烛！平时就一支！
@cam wangwei near
王维: 有客。
@cam wangwei~me near
@act me nod_sit 1.2 &
: 他问我路上冷不冷，长安的房价如何，喜不喜欢吃姜。每一句都问得恰到好处。
> 我忽然有点想念下午。下午他一句也没问。
@road c3_guest
@novel 晚上他陪我吃饭，点了两支蜡烛，菜一样一样往我这边推。他问了我许多话，都问得很周到，我也答得很周到。吃完了，裴迪打着哈欠去睡，他起身替我铺床。我躺在那儿，两支蜡烛都还亮着。
-> ch3_ink

## ch3_night_friend
@pose me idle
@warp wangwei qin
@pose wangwei play
@prop gq at wangwei+0,.3,.4 model=qin
@fade clear 900
@cam me mid
: 晚饭他没有招呼我。锅里有粥，碗在架子上，自己盛。
裴迪: 他把你当自己人了。我头一年来，他天天陪我吃饭，我还以为他喜欢我呢！
@wait 900
: 半夜我醒了。隔壁的床是空的。竹林里头有琴声，断断续续的。
? 走过去
  @goto me qin d=1.6
  @cam wangwei~me near
  : 踩着竹叶，响了一路。琴声没有停，等我走到跟前，正好弹完。
  王维: 吵醒贾君了？
  我: 没有。你接着弹。
  @act wangwei give 1.4 &
  : 他把琴往旁边挪了挪，让出半块石头。
? 就站在竹子外头听
  @set c3_zhuli
  @heart jing 2
  @cam listen yin cut hold
  @sfx qin
  @plate c3_zhuli
  : 竹子很密，看不见人。琴一声，停很久，他长长地呼一口气，像吹哨子，又不成调。
  @cam qin xiang cut hold
  @api yue 1
  @wait 1800
  : 月亮从竹子缝里下来，一格一格的，先照到琴，再照到他。
  @api yue 2
  @cam qin xiao hold
  @look wangwei wangwei+0,2.6,3
  @fx breath wangwei/H 1.4
  @wait 1200
  > “[[独坐幽篁里|c3_zhuliguan]]，弹琴复长啸。深林人不知，明月来相照。”
  @look wangwei none
  @cam me mid
  > 深林人不知。我站在这儿，一动也没敢动。
  @road c3_zhuli
  @poem c3_zhuliguan
  @wait 1200
  : 我回屋的时候，门口石阶上放着一杯水。还是温的。
  > 他知道。
  @image qinsheng
@memo wangwei c3_night
@bond wangwei 3
@road c3_friend
@novel 那天晚上他没有招呼我。锅里有粥，碗在架子上。裴迪说这是好事，他头一年来，王维天天陪他吃饭，客气得他睡不着。半夜竹林里有琴声。我后来读到那首《竹里馆》，说深林人不知。
-> ch3_ink

## ch3_ink
@warp player cup
@warp wangwei ww
@pose wangwei sit
@pose me sit
@cam wangwei~me near
王维: 贾君会写字么。
我: 会写。不会作诗。
王维: 会写字就行。
@prop zz1 off
@prop zz2 off
@prop jd off
@prop la2 off
@prop la1 at ww~cup:.46+.3,.35,0 model=zhu
@prop mo at wangwei/R model=inkstick
@act wangwei give_sit 1.6 at=me &
@wait 600
@prop mo to me/R 320 arc=.04
@item wang_ink 1
: 半锭墨。用过的那头磨成了斜的，另一头还有模子压的花。
王维: 山里潮，放着也是裂。
@prop zhi at wangwei/L model=sheet
@prop zhi to ww~cup:.6+0,.37,0 420 arc=.04
@sfx paper_unfold
@hand wangwei la1 900 &
@wait 420
@prop la1 to ww~cup:.62+.27,.35,0 500 arc=0
@pose wangwei idle
@goto wangwei ww+-1.6,0,.4 &
: 他在石桌上铺开一张纸，把蜡烛往我这边推了一寸，自己转过去看山了。
@prop mo off
@compose ch3
@prop zhi off
@prop la1 off
@if flag.verse_ch3
  @cam wangwei near
  : 他看完了，看了比四句长得多的工夫。
  王维: 裴迪那一首底下，还空着一页。
  王维: 替贾君留着。
@else
  @act wangwei give 1.6 &
  : 纸到底是空着的。他把它折起来，收进了袖子。
  王维: 这一首很好。
  我: 我一个字也没写。
  王维: 嗯。
@end
@set c3_night_done
-> ch3_morning

// ───────── 八、送，与不送 ─────────

## ch3_morning
@fade paper 1200
@time morning
@weather mist
@warp player bridge
@goto peidi bridge+.55,0,2 now
@pose me idle
@pose peidi idle
@fade clear 1200
@if flag.ww_friend=='friend'
  -> ch3_farewell_friend
@else
  -> ch3_farewell
@end

## ch3_farewell
@goto wangwei bridge+-.4,0,5 now
@pose wangwei idle
@goto wangwei bridge+-.4,0,1.5 face=me &
@cam wangwei~me near
: 他送到桥头。走得很慢，我站着等了他一会儿。
@wait 600
@if flag.wang_confide=='ask'
  王维: 贾君那句话，我想了一夜。
  王维: 是。后悔的。
  王维|smile: 说出来，倒也没有很费力气。
@elif flag.wang_confide
  王维: 昨日话说多了。贾君别记在心上。
  我: 记住了。
  王维: ……也好。
@else
  王维: 贾君这一趟，尽在走路了。
  我: 下回我坐着。
  王维: 好。
@end
@pose peidi idle
@goto peidi bridge+1,0,6 now
@goto peidi bridge+.75,0,1.9 run face=me
@call ch3_rumour
@call ch3_empty_talk
@cam wangwei~me near
@act wangwei point 1.4 at=bridge &
王维: 我送贾君一程。
? 好。走慢点。
  @heart jing 1
  王维|smile: 贾君头一天，可不是这么走的。
? 不用送了。
  王维: 客人是要送的。
@pose me idle
@goto wangwei bridge+.1,0,-2.5 face=bridge+0,0,-5 &
@goto me bridge+0,0,-4.7 face=bridge
@cam wangwei~me mid
: 他真的送了一程，送到柳树底下。
@if memo.c3_jiu
  @call ch3_qin
@end
@cam wangwei~me mid
@act wangwei bow 2.6 at=me &
@wait 700
@act me bow 1.6 at=wangwei &
: 他作了个揖。揖得很深，很标准。
> 他也这样送过别人。那一回，他多倒了一杯酒。
@cine x_weicheng
@poem weicheng
-> ch3_to_last

## ch3_farewell_friend
@cam peidi~me near
: 早上没有人叫我。桌上扣着一碗粥，碗底压着张条子，上头一个字也没有。
裴迪|surprise: 他没来送你？他谁都送！送得可远了！
@cam zhuli wide
: 竹子那边有倒水的声音。先是一杯。停了停，又是一杯。
? 过去跟他说一声
  @warp wangwei ww
  @pose wangwei sit
  @goto me ww+.5,0,-1.9 now
  @face me wangwei
  @cam wangwei~me mid cut
  @sfx pour
  : 我走回去。他背对着我，手里正倒着第二杯。
  我: 我走了。
  王维: 嗯。
  @wait 900
  王维: 水给你倒上了。
  > 他没有问我几时回来。
  @if memo.c3_jiu
    @call ch3_qin
  @end
  @goto me bridge now
? 就这么走
  @heart jing 1
  @act me crouch 2 &
  : 我把鞋带系好，没有出声。水声停了一下，又接着倒。
@call ch3_rumour
@call ch3_empty_talk
裴迪: 他从前送一个姓元的，写了四句，满长安都在唱。你怎么就一碗粥？
? 粥挺好的。
  裴迪: ……是挺好。锅底那点，我刮了。
? 那碗粥，是他自己熬的吧？
  裴迪|surprise: 他会熬粥？！
@poem weicheng
@novel 王维没有来送我。裴迪很替我不平，说他谁都送，送得很远，还写诗。我走到桥上，听见竹子那边在倒水，倒了一杯，又倒了一杯。
-> ch3_to_last

## ch3_rumour
@cam peidi near
@act peidi cheer 1.6 &
裴迪: “你是下一句”。他昨天说我是下一句！
裴迪|smile: 你说这算不算夸我？算吧？我想了一夜，算。
@if flag.c3_side=='hush'
  @act peidi pointup 1.6 &
  裴迪: 你竖那根手指头，我昨晚试了。数到七！
@elif flag.c3_side=='left'
  裴迪: 我还是觉得在左边。你也投了左边的！
@elif flag.c3_side=='right'
  裴迪: 你下山替我看看右边。我裤子还没补。
@elif flag.c3_side=='none'
  裴迪: 有鹿的。……城里来的。
@end
@if flag.c3_lq
  裴迪: 对了！跟你上台喝酒那位，有人在洛阳见着他了！
@else
  裴迪: 对了！你不是认识李翰林吗？有人在洛阳见着他了！
@end
裴迪: 跟一个姓杜的在一块儿。那姓杜的三十出头，走哪儿都带个本子，记他喝了几杯！
> 姓杜的。
> 我手心出了一点汗。

## ch3_empty_talk
@if flag.ww_friend=='friend'
  裴迪: 我昨晚问他，山里明明这么多人，你怎么写它是空的？
  裴迪: 他说，山里人多的时候，我就[[写它是空的|d_kongshan]]。没人的时候，就不用写了。
  裴迪: 你听懂没有？我听懂了一半，剩下一半睡着了。
@else
  @cam wangwei~me near
  我: 山里明明这么多人，你写它空。
  王维: 山里人多的时候，我就[[写它是空的|d_kongshan]]。
  我: 那没人的时候呢？
  @wait 1000
  王维: ……没人的时候，就不用写了。
@end
@quote 王维: 山里人多的时候，我就写它是空的。

// ───────── 九、走之前，再坐一次 ─────────

## ch3_to_last
@if !flag.leave_bamboo && !flag.leave_gap
  @road c3_nothing
@end
@fade paper 1000
@era 758
@time dusk
@weather none
@music none
@goto me seat_r+1.4,0,0 now
@set c3_last_on
@fade clear 1200
: 手机亮了，在喊我回去。我又揭了一次。
: 乾元元年，也是傍晚。林子里没有人。
@if flag.c3_qin
  @cam pine hands cut
  @if flag.c3_qin=='told'
    : 老松底下那座小坟前，插着一枝新茱萸。
    : 旁边是干的，再旁边更干。一年一枝，数得出来。
  @else
    : 老松底下那座小坟前，摆着五枝茱萸。四枝并排。
    : 还有一枝，搁在一拃开外，没有并过去。
    > 他是照她的样子摆的。
  @end
  @wait 900
@end
@cam stone wide cut
@wait 1200
-> ch3_last

// 老夫人找着的那个“亲”字：告诉他，还是替她瞒着（九章里只问这一回）
## ch3_qin
? 告诉他，令堂找到了哪个字。
  @set c3_qin told
  我: 那首诗里，令堂找着一个字，说是写她的。
  我: “亲”。
  @if flag.ww_friend=='friend'
    @prop hu3 at wangwei/R model=teapot
    @act wangwei give 3 hold=.5 &
    @cam wangwei hands
    @sfx pour
    : 壶嘴没有停。水满了，溢出来一点。他没有去擦。
    @rest wangwei
    @prop hu3 off
    @cam wangwei near
  @else
    @act wangwei reach 2.4 hold=.5 &
    : 他正折一枝柳，折到一半，手停了。柳枝弹了回去。
    @rest wangwei
    @cam wangwei near
  @end
  @wait 900
  王维: 她……几时找着的？
  我: 早就找着了。没好意思问你。
  @memo wangwei c3_qin_told
? 不说。她说过，问了，他要脸红的。
  @set c3_qin hid
  王维: 贾君还有话？
  我: 没有。山里的水好喝。
  @memo wangwei c3_qin_hid

## ch3_last
@set c3_last_on
@goto me stone+1.6,0,0
@pose monk_boy idle
@warp monk_boy stone+2.7,0,1.1 face=me
@cam stone near
@if flag.ww_friend=='friend'
  @cam stone zuo hold
  @plate c3_seat
  : 石头左边磨得发亮，是十四年坐出来的。
  @cam stone near hold
  : 右边的苔很厚，绿得发黑。没有人坐过，一回也没有。
  @wait 900
  @cam monk_boy~me near
  @act monk_boy shake &
  小和尚: 右边不让坐。王施主说，有人。
  我: 谁？
  @cam monk_boy near
  小和尚: 我也问过。他说，还没来。
  @look me stone
  @wait 1500
@else
  : 石头上磨出来好几块亮的，左边一块，右边一块，中间也有。
  @cam monk_boy~me near
  @act monk_boy point 1.4 at=stone &
  小和尚: 随便坐。王施主说了，来的都是客。
  : 右边那块苔底下，有一个很浅的印子，比别的都旧。像是谁坐过一次，没有坐稳。
@end
? 坐下来
  @hide monk_boy
  @goto me seat_r
  @pose me sit
  @cam me near
  @heart jing 1
  @if flag.ww_friend=='friend'
    : 苔是凉的，有点湿。坐上去，刚刚好。
  @else
    : 我坐在那个浅印子上。这回坐稳了。
  @end
? 不坐了，替他把落叶拂掉
  @heart qing 1
  @hide monk_boy
  @goto me seat_r d=.8
  @hand me stone h=.45 2200 &
  : 左边扫干净了。右边的叶子，我留了一片。
@cam stone wide
@wait 1500
: 太阳已经落到山后头，又从那个缺口折回来一线。
: 走得跟从前一样慢。它不知道换了几个皇帝。
@wait 1800
: 先照到右边，再照到左边。
@if flag.ww_friend=='friend' || flag.c3_q4
  : 远远的，有人在笑，有人在喊。大概是香客。隔着林子，听不清喊什么。
  > “但闻人语响。”
@end
@wait 1500
> 一千二百多年了。小学生背这首诗，要背“复照”。老师说，复，就是又。
> 又。
@set c3_done
@novel 走之前我又去了一次那块石头。人不在。光来了，从山的缺口折回来，贴着地，走到青苔上，停住。我小时候背过这首诗，考过默写，“返景”的“景”扣过一分。我一直以为它写的是一座没有人的山。原来它写的是一个人，坐了很多个傍晚，等同一道光。
@peel off
@fade paper 2600
@chapter ch4

// ───────── 环境 ─────────

## ch3_h_bridge
@if !flag.c3_h_bridge
  @set c3_h_bridge
  : 桥是三块木板。中间那块换过，钉子是新的，间距都一样。
  > 修桥的人和我是同行。这种间距，是量过的，或者是闲得厉害的。
@else
  : 桥底下拴着条小船，没有桨。船板上刻着：“桨在裴迪处。勿借他。”
  @if flag.c3_peidi
    : 底下又多了一行，歪的：“已经借了。掉了。——迪”
  @end
@end

## ch3_h_hut
@set c3_shelf
@cam hut near
: 屋里一只茶铛，一个药臼，一张放经卷的矮桌，一张绳床。
@if !flag.c3_h_hut
  @set c3_h_hut
  : 架子上杯子有三只。两只常用，一只倒扣着，底下垫了块布。
  : 我没有碰它。
@else
  : 桌上摊着半封信，写给裴迪的，[[约他明年春天来|c_shanzhong]]。落款“天宝三[[载|c_gaizai]]”。
  > 裴迪人就在外头喊。他大概是预备着哪天能清静了，再想他。
@end
@cam free

## ch3_got_kongshan
: 我在这儿站了很久。山一层一层地长出来，长到最远那层，还剩一点白。
> 剩的那点白不是没画完。是雾。
