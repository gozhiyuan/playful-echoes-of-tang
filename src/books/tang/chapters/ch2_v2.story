// 第二章 长安（V2 长卷 changan）—— 天宝二年上元夜（743），揭开是至德二载春（757）
// 默认层 743。这回底下那层是“后来”：在 743 留下的，揭开就看得见它老了十四年。757 层只有痕迹，没有熟人（ch5 才见面）。
// 进度：c2_lesson（教过字）c2_free（能揭了）c2_meet（见着李白）c2_drank c2_danced c2_poem_done c2_leaving
// 时辰 4 个。按剩下的时辰换人：贺知章 3–4｜杜甫 2–4｜王维晁衡 1–3｜李白 0–2（之前院子空着）
// 四样“留”：xiaoman_word('人'|'月'|'家') cellar('deep'|'none') buried_lamp dufu_early('cake'|'poem'|'shy')
// 沿用 V1 给后章读的：silence('asked'|'mediated') my_verse c2_duel c2_hz_win c2_promise c2_shadow；新增 c2_warn（劝胡姬早走）c2_hung

## ch2_start
@peel off
@time dusk
@music changan
@cam start sky cut
@wait 1600
@plate c2_lamps
: 满街的灯。我掉在人堆里，先挨了一脚。
卖糖的: 眼睛呢！看灯也得看人！
@cam start wide
: 灯楼二十丈高，点了[[五万盏|a_denglou]]。人挤得脚不沾地，我是让人抬着往前走的。
@image denghuo
@prop ph at me/R model=phone
@cam me near
@act me think 1.8 &
> 手机，百分之三十八。天宝二年，正月十五。
> 上回见他，他二十五岁，刚下庐山。照我的日子，那是昨天。
@prop ph off
: 每年就这三夜，[[满城不关坊门|a_shangyuan]]。他就在这城里，不知道在哪张桌子底下。
@cam stall near
老儒: “大下大平”！诸位来看，这灯上写的是“大下大平”！
: 围着的人都笑。
@cam free
@novel 我落在长安最挤的一条街上，正月十五，鼻子前头是别人的后脑勺，脚背上是别人的脚。踩我的是个卖糖的，踩完回头骂我，骂得字正腔圆。我站在灯底下，忽然很高兴。我修过那么多写长安的书，没有一本提过，长安是有味道的：灯油，羊肉，汗，还有一点焦了的头发。

// ───────── 一、大下大平 ─────────

## ch2_xiaoman
@if !flag.c2_lesson
  -> ch2_lesson
@elif flag.c2_leaving
  -> ch2_bye
@else
  -> ch2_xm_roam
@end

## ch2_lesson
@goto me stall_me
@face laoru stall
@face xiaoman laoru
@cam stall near
: 灯摊后头站着个小姑娘，十岁上下，下巴抬得比灯还高。
@act xiaoman point 2 at=laoru &
小满: 能照亮就行。你念那么多书，念出来的亮，照得见路吗？
@act laoru startle 1.2 &
老儒: 你、你这小童……
@act xiaoman beckon 1.4 at=laoru &
@cam xiaoman near
小满: 不买别挡灯。
@goto laoru laoru+0,0,-4 &
@face xiaoman stall+-.5,0,.7
@hand xiaoman stall+-.5,1.2,.7 R 1500 &
@wait 350
@set c2_deng 'in'
@cam stall wide
: 人散了。她把那盏灯转了半圈，有字的一面朝里。
@face xiaoman me
@cam xiaoman~me near
小满: 你也来笑的？笑一回，两文。
? 挺好的，什么都大。
  @heart qi 1
  小满|smile: ……你这人会说话。可惜会说话的都没钱。
? 就少了两笔。我会补。
  @set c2_bu
  @heart jing 1
  小满: 补一笔多少钱？
  我: 不要钱。
  小满: 不要钱的最贵。阿翁说的。
? 这盏我买了。就要写错的。
  @heart qing 1
  小满|surprise: 你有钱吗？
  : 我摸遍全身，摸出半包纸巾。
  小满: 就知道。
@goto me stall+-1.2,0,1 face=xiaoman
@set c2_deng 'out'
@prop bi at xiaoman/R model=brush
@pass bi xiaoman me
@cam stall side
@act me write 5 at=stall+-.5,0,.7 &
@sfx brush
: 我借她的笔。一个“大”上加一横，一个“大”底下点一点。
@set c2_deng 'ok'
@goto me stall+-1.7,0,.07 face=stall+-.5,0,.7
@cam stall sign
: 天下太平。
@goto xiaoman stall+.1,0,.75 face=stall+-.5,0,.7
@look xiaoman stall+-.5,1.2,.7
: 她凑过去，鼻尖都要碰到墨了。
@look xiaoman me
@cam xiaoman~me near
小满: 就这么两下，它就不可笑了？
我: 就这么两下。
小满: 你再教我一个。就一个。我不认得，你挑。
> 我教过实习生，没教过这个。
@cam xiaoman near
? 人
  @set xiaoman_word '人'
  @heart hao 1
  @plate c2_word
  小满: 就两笔？你糊弄我。
  我: 两笔最难。少一笔就倒了，得互相撑着。
  @act xiaoman write 2.6 &
  : 她写了一个，倒了。又写一个，站住了。
  小满: ……它长得像在走路。
? 月
  @set xiaoman_word '月'
  @heart qi 1
  @act me pointup 1.6 &
  : 我指指天上。她抬头看看，又低头看看。
  小满: 不像。天上那个是圆的。
  我: 它有时候不圆。
  小满: 那行。月亮不要钱，这个字值。
? 家
  @set xiaoman_word '家'
  @heart qing 1
  小满: 这么多笔？
  我: 上头是屋顶。
  小满: 底下呢？
  我: ……一头猪。
  : 她没笑，数了数笔画。
  小满: 我没有。先学着吧，万一呢。
: 她握笔像握锤子。到最后一笔，把我的手也拽过去，按在上头。
@mode stroke
@cam xiaoman~me mid
@if result=='ran'
  我: 跑了。
  小满: 我就说！
@else
  我: 不用那么使劲。
@end
@hand xiaoman me/R R 1500 &
小满: 不按住，它跑了怎么办？
@look xiaoman me
小满: 你叫什么？
我: 贾淳。
> 说完自己愣了一下。顺嘴了。
小满: 我叫小满。阿翁起的，说小满就够了，别大满，满了就要洒。
@memo xiaoman c2_word
小满: 招牌你也写一个。就写“灯”，写大点。
@sfx brush
@set _stroke deng
@mode stroke
@prop bi off
@goto xiaoman pole+.3,0,-.75 face=pole &
@goto me pole+-.45,0,.4 face=pole
@prop zhaopai at pole+-.17,1.72,-.13 rot=-128 model=lamp_deng
@cam pole mid
@hand me pole+-.17,1.55,-.05 1800 &
@goto laoru pole+-1.45,0,1.7 face=pole &
: 火字边，加一个丁。挂上去，那位老先生又踱了回来。
@goto laoru pole+-1.45,0,1.7 face=pole
@cam laoru near
@act laoru scold 1.8 at=pole &
老儒: “灯”字怎么瘦成这样？[[俗字|a_jianti]]！误人子弟！
@face xiaoman laoru
@cam xiaoman near
小满: 我师父就这么写的。
@face me xiaoman
@cam me~xiaoman near
我: 谁是你师父？
小满: 你啊。教了四个字了。
@prop fee at xiaoman/R model=lamp_xm
@act xiaoman give 1.4 at=me &
@prop fee to me/R 300 arc=.03
@item xiaodeng 1
@if flag.c2_bu
  小满: 给，学费。两清了。不要钱的最贵。
@else
  小满: 给，学费。不是送的。
@end
: 一盏小纸灯，上头一个字，“{word}”。墨还没干。
@prop fee off
@set c2_lesson
@bond xiaoman 3
@quote 小满: 不按住，它跑了怎么办？
@novel 我教过不少实习生，最笨的一个把浆糊刷在了自己袖子上。没有一个像她这样，把笔当锤子使，写到末一笔，连眉毛都在用力。我说不用那么使劲，她回了我这么一句。我当时觉得好笑。
-> ch2_edge

// ───────── 二、起翘 ─────────

## ch2_edge
@goto me pole+-.4,0,.42 face=pole &
@goto xiaoman pole+.3,0,-.5 face=pole
@cam pole mid
@act xiaoman pointup 3 &
@hand me pole h=1.3 stay &
: 她踮着脚挂灯。我替她扶住竹竿。
@cam pole near
: 指甲底下，有什么翘起来一线。
? （按平它）
  @cam pole mid
  @hand me pole h=1.1 1600 &
  : 按平了。一松手，又翘起来。跟庐山那块石头一样。
? （顺着往上掀一线）
  @cam pole mid
  @hand me pole h=1.1 1600 &
  > 就看一眼。看一眼不算动手。
@prop zhaopai off
@era 757
@music none
@cam lantern sky cut
@wait 1200
@plate c2_ruin
: 声音没了。
@cam pole mid
: 竹竿还在我手里，旧了，裂了。灯没有了，剩一个竹圈。
@cam lantern wide
: 街上一个人也没有。草从石板缝里长出来，长过了我的腰。
@wait 1200
: 灯楼烧得只剩架子。架子上停着乌鸦，坐得很满。
@hand me none
@cam pole hoop
: 竹圈上拿刀刻了一个字，“{word}”。末一笔按得很重，收不住，划到了圈子外头。
> 她还在写。
@cam me near
> 庐山那回，底下好歹还有个人在骂水。
> 至德二载。我背过这个年号。十四年以后。
@wait 900
小满: 师父？
@prop zhaopai at pole+-.17,1.72,-.13 rot=-128 model=lamp_deng
@cam xiaoman~me mid cut
@era 743
@music changan
: 灯火声一下子灌进耳朵里，热的。
@cam xiaoman~me near
小满: 你手怎么这么凉？
? 没事。灯歪了没有？
  @heart jing 1
  小满: 没歪。你扶得太紧了，竿子都弯了。
? 小满，你往后想住在哪儿？
  @heart qing 1
  小满: 住这儿啊。长安。还有比长安好的地方？
  : 她等我答。我没有答上来。
? 你怕黑吗？
  @set c2_dark
  @heart qing 1
  小满: 谁怕黑了。
  : 她把手边那盏灯的芯子，往上拨了一点。
@bond xiaoman 1
: 远处敲了一下更。
小满: 天亮收灯，还有四个时辰。你找的那个写诗的，叫什么？
我: 李白。
小满: 他啊。宫里叫去了，不到后半夜不出来。住东头，花多的那个院子。
小满: 你先逛。长安这么大，四个时辰，你逛得完？
> 逛不完。一条街也逛不完。
@set c2_free
@peel on
@cam free
@novel 我只掀开了一线。底下是同一根竹竿，同一条街，草长到我腰这么高。那地方没有声音，连风都是一阵一阵试着吹的。我数过日子，十四年。然后有个小孩在上头喊师父，我就回来了，灯火热烘烘地扑了我一脸。她问我手怎么这么凉。我以为我是个修书的，见过的破损多了。可我见过的破损，都已经破完了。

// 头一回自己揭了又回来
## ch2_see
@set c2_seen
@if flag.buried_lamp || flag.cellar=='deep' || flag.c2_warn
  : 灯还亮着，人还挤着。没有人知道我刚从哪儿回来。
@else
  : 一街的灯。我站了一会儿，等眼睛信了。
@end

// ───────── 三、灯市 ─────────

## ch2_xm_roam
@cam xiaoman mid
@if hour<1
  小满: 你找的那个人回来了。我听见他唱歌，从东头一直唱到东头。
@elif flag.cellar=='deep'
  小满: 我胳膊抬不起来了。灯都是拿下巴挂的。
@elif flag.c2_x1
  小满: 灯，八文！不还价！……你又不买，站边上点，挡亮。
@else
  @set c2_x1
  : 她肚子响了一声。
  小满: 是灯响。
@end
? 给你，胡饼。 {if item.hubing}
  @prop bg at me/R model=cake
  @act me give 1.4 at=xiaoman &
  @prop bg to xiaoman/R 300 arc=.04
  小满: 我不饿。
  我: 卖剩的。再不吃就扔了。
  小满: 那不能扔。
  @act xiaoman give 1.4 &
  : 她掰成两半，大的那半用纸包了，塞进怀里。
  小满: 明天的。
  @prop bg off
  @item hubing -1
  @bond xiaoman 2
? 帮你把灯挂到灯楼上去。 {if !flag.c2_hung}
  -> ch2_hang
? 你家在哪儿？ {if !flag.c2_home}
  @set c2_home
  小满: 那块石板底下。从前是七娘酒肆藏酒的，她嫌浅，不要了。
  小满: 冬天暖和。就是矮，一坐起来就碰头。
  我: 挖深点呢？
  小满: 那得问七娘。窖是她的。
  @know c2_home
? 石板底下，夜里冷不冷？ {if flag.c2_home}
  小满: 不冷。灯点着就不冷。……卖剩的才点。
? 要是有一天，满城一盏灯都没有呢？ {if !flag.buried_lamp && hour>0}
  小满: 那我的灯就能卖十文了。
  @cam xiaoman near
  @look xiaoman me
  : 她笑完，看了看我的脸，不笑了。
  小满: ……会吗？
  -> ch2_bury_ask
? 你忙。
  小满: 师父，前头有人打架，你走右边。
@cam free

## ch2_hang
@set c2_hung
@goto me lantern d=1
@goto xiaoman lantern+-.8,0,0
@cam lantern low
: 灯楼最底下一圈，左边数，头两个钩子都有主了。
@cam lantern lift
@pose me hug
@warp xiaoman me+.05,.62,.3 face=lantern+0,0,3
@act xiaoman pointup 3.4 &
: 我把她抱起来。她把自己那盏挂在第三个，拿一根红绳缠了三道。
@pose me idle
@warp xiaoman lantern+-.8,0,0 face=me
@cam xiaoman~me mid
小满: 五万盏，就我这盏戳了个洞。昨天猫戳的。
我: 那正好认。
小满: 你说，皇帝看得见吗？
? 看得见。
  @heart qing 1
  小满: 你骗人。……你再骗一句。
? 他看不清是谁的。
  @heart jing 1
  小满: 不要紧。我看得清。
@road c2_hung
@bond xiaoman 2
@goto xiaoman stall
@cam free
@novel 灯楼上有五万盏灯，皇家的，王府的，拿金箔剪的，拿琉璃吹的。最底下一圈，左边数第三个，是一盏戳了个洞的纸灯，上头一个字。她要我把她抱高一点。她比看上去还轻。

## ch2_bury_ask
? 埋一盏。留到那时候点。（一个时辰）
  @hour
  @goto me pole+.7,0,.3
  @goto xiaoman pole+1.5,0,.1
  @cam me side
  小满: 埋灯？灯埋了还怎么卖？
  : 说归说，她已经把油罐子抱过来了。
  : 灯芯拿蜡封了，油拿鱼胶封了，外头裹三层油纸，再套一只瓦罐。
  > 防潮，防虫，避光。这个我真会。
  @act me crouch 2.4
  @sfx dig
  小满: 埋深点。浅的，狗会刨。
  小满: 上头摆三颗石子。我怕忘了。
  @set buried_lamp
  @road c2_buried
  @memo xiaoman c2_lamp
  @bond xiaoman 3
  小满: 师父，你别是知道什么吧？
  ? 我就是怕黑。
    @heart qi 1
    小满|smile: 我就说！我看你就像！
  ? 什么也不说，把土踩平。
    @heart jing 1
    @act me crouch 1.6 &
    : 她也不问了，跟着我踩。一大一小，两排脚印。
  @novel 我们在竹竿底下埋了一盏灯。灯芯封蜡，油罐封胶，油纸裹三层，这一套是我吃饭的手艺，头一回拿来对付十四年以后。她在上头摆了三颗石子，摆完退后两步，说这样我就忘不了了。
? 不会的。
  @heart qing 1
  小满: 我就说嘛。
  @act xiaoman wave &
  : 她转身接着吆喝，声音比刚才大了一点。
@cam free

## ch2_slab
@if flag.cellar=='deep'
  @act me crouch 2 &
  : 石板底下一股新土味。她在板上用炭写了个“{word}”。
@else
  : 一块石板，边上用炭画了盏灯。底下是小满住的地方。
@end
? 下去看看。
  @peel off
  @fade black 500
  @panel cellar
  @player cl_in
  @fade clear 600
  @if !flag.c2_cell
    @set c2_cell
    @cam cl_x wide
    : 原先是藏酒的。一张草铺，半截蜡烛，一只豁口碗。
    : 我直不起腰。墙是干的，土色很好。
    > 三尺。再往里挖三尺，就能站直一个大人。
  @end
  @cam free
? 盖好，走吧。
  @act me crouch 2 &
  : 我把石板照原样盖好，缝对着缝。

## ch2_cell_up
@fade black 500
@player slab_x
@fade clear 600
@peel on
@cam free

## ch2_cell_dig
@if flag.cellar=='deep'
  : 里头那一间能站直了。陈米码在墙根，八袋。
@elif !flag.c2_permit
  : 土很好挖。可这窖有主。
  > 得先问问酒肆的七娘。
@elif hour<1
  : 挖不动了。天快亮了。
@else
  ? 往里挖三尺。（一个时辰）
    @hour
    @set cellar deep
    @road c2_deep
    @show xiaoman
    @warp xiaoman cl_k1
    @goto me cl_d now face=cl_deep
    @act me crouch 2.4 &
    @sfx dig
    : 我挖，小满拿灯笼的竹圈往外滚土。
    小满: 你会修书，怎么还会挖土？
    我: 挖墓的跟我们一个楼。
    : 她想了想，离我远了一点。
    @act me crouch 2.4
    @sfx dig
    : 七娘的伙计把陈米一袋一袋放下来。八袋。
    小满: 这么多！我一个人，得吃到……
    : 她数不出来了。我数出来了，没有说。
    @if flag.c2_seen
      > 要是有十几个人呢。要是都是孩子呢。
    @end
    小满|smile: 师父你看，我站直了！碰不着头！
    @memo xiaoman c2_dig
    @bond xiaoman 3
    @warp xiaoman stall
    @novel 我把那间地窖往里挖深了三尺。她在里头站直了，伸手够了够顶，够不着，高兴得转了一圈。八袋陈米码在墙根，她数到吃不完就不数了。我接着往下数，数到十四年以后。那笔账我算了三遍，希望它是错的。
  ? 先不挖。
    @act me crouch 1.8 &
    : 我把草铺往里挪了挪，离风口远一点。
@end
@cam free

// ───────── 四、胡姬酒肆 ─────────

## ch2_huji
@cam huji mid
@if !flag.c2_hu1
  @set c2_hu1
  胡姬: 别跟我说话，我还在转呢。
  @act huji shake &
  : 她扶着柜台站了一会儿，眼睛才停下来。
  我: 不晕吗？
  胡姬: 晕。可是不能叫人看出来。
  @image huxuan
  胡姬: 叫我米七娘。[[米国|d_miguo]]来的。
  我: 美国？
  胡姬: 米国！康国往南。你们长安人，耳朵都白长了。
  胡姬: 我来的时候过轮台，八月里，一夜就白了。
  胡姬: 树上也是。我高兴坏了，以为到了春天。
  @lead baixue
@elif hour<3 && !flag.c2_duel && !flag.c2_hzmiss
  @set c2_hzmiss
  胡姬: 你来晚了。贺监坐了半宿，押下这个，自己走回去的。
  @prop gui at huji/R model=turtle
  @act huji give 2.6 hold=.5 at=me &
  @cam huji hands
  : 她手心里一只小金龟，背上有个牙印。
  @cam huji near
  @rest huji
  @image jingui
  我: 谁咬的？
  胡姬: 我。金的银的，都得咬过才算。
  @prop gui off
@elif flag.c2_warn
  胡姬: 十二年，我记着呢。你说话不像骗钱的，像欠钱的。
@else
  胡姬: 喝什么？
  我: 我没钱。
  胡姬: 今晚怎么净是你们这样的。白水在那边，自己倒。
@end
? 灯市那个地窖，能让人挖深点吗？ {if !flag.c2_permit}
  @set c2_permit
  胡姬: 卖灯那丫头住的？她给过我钱，我没要。她又塞回门缝里。
  胡姬: 挖。挖深了，我的陈米也搁进去，正没地方放。
  我: 那是她的地方了。
  胡姬|smile: 米又不占铺。让她替我看着，看到生虫，就算她的。
? 十二年以后，别在长安。 {if flag.c2_seen && !flag.c2_warn}
  @set c2_warn
  @road c2_warn
  @memo huji c2_warn
  @cam huji near
  胡姬: 十二年以后我四十六。你管我在哪儿。
  我: 冬天以前走。往西。
  @act huji give 1.8 &
  : 她拿布擦柜台，擦的是同一块地方。
  胡姬: 我来的时候，路上走了两年。……往西，倒是认得。
  @heart qing 1
? 墙上那三道杠，是谁划的？ {if hour<3 && !flag.c2_liang}
  -> ch2_liang
? 再转一回吧。
  @goto huji stage
  @cam stage wide
  @act huji cheer 3
  : 鼓一响，满街的灯都围着她跑。她脚底下，就踩着那么一小块地方。
  @goto huji hz+-3.8,0,2.3 face=stage
  胡姬: 看的人多，给的人少。你喊两声好也行。
? 喝口白水，走。
  胡姬: 碗放那儿。
@cam free

// 藏诗：旗亭画壁。贺知章走了，墙才露出来
## ch2_liang
@prop wan at huji/L model=bowl
@cam huabi wide
@goto me hz+1.9,0,-.1 face=hz+3.6,0,1.4 &
@goto huji hz+2.1,0,2.4 face=hz+3.6,0,1.6
@act huji point 1.6 at=hz+3.6,0,1.6 &
@wait 900
@cam huabi near
@cam huabi near
@plate c2_huabi
: 三道刀痕，齐胸高，让酒气熏黑了。两道挨着，一道在旁边。
胡姬: 打赌划的。十多年了。
胡姬: 那天下小雪，三个写诗的坐这儿，赊的账。来了四个唱曲的姑娘。
胡姬: 他们就赌，谁的诗叫人唱了，谁划一道。
@cam huabi wide
@face huji me
@hand huji huji/L &
胡姬: 王昌龄，两道。高适，一道。
? 还有一个呢？
  胡姬: 王之涣，一道也没有。
? （摸摸旁边空着的那块墙）
  @hand me hz+3.55,1.3,1 1800 &
  胡姬: 那块地方，是留给王之涣的。
胡姬: 他脸上挂不住，指着最好看的那个，说，等她。
@wait 300
@hand huji none
: 她擦碗的手停下来。声音很轻，跟说话差不多。
@prop wan to hz~seat:.5+.3,.44,0 300
@cam huji near
@act huji recite 9 &
胡姬: “黄河远上白云间，一片孤城万仞山。”
胡姬: “羌笛何须怨杨柳，春风不度玉门关。”
: 后头有一桌人跟着哼完了，接着喝酒。
我: 那是他赢了。怎么没划？
胡姬: 光顾着笑，忘了。
胡姬: 去年二月，[[他没了|c2_qiting]]。在河北做个小县尉。
@wait 900
胡姬: 我那会儿刚来，长安话听不懂几句。她唱了一晚上，我就听懂三个字。
胡姬: 玉门关。我是从那儿进来的。
胡姬: 后来学会了话，前头那四个字也懂了。我就不高兴了。
胡姬: 我们那儿有春天。
胡姬: 晚一点。杏花一开一条沟，驴都舍不得下脚。
我: 你跟他说了？
胡姬: 说了。他脸红了，说那一句是坐在屋里写的。他要替我改。
@cam huabi wide
@act huji shake 1.2 &
胡姬: 我没让。改了，就没那么好听了。
@prop wan to huji/R 260
@act huji nod 1 &
: 她把那只碗在袖子上又擦了一遍，其实早就干净了。
胡姬: 可是从那以后，这条街上人人可怜我。说，你们那儿没有春天吧。
@cam huji near
胡姬: 我说有。他们不信。诗里写着呢。
@wait 900
? 替她改一个字。就改给她一个人听。
  ? “春风晚度玉门关。”
    @set c2_liang wan
    @act huji recite 4 &
    : 她照着唱了一遍，唱到那个字，慢了半拍。
    胡姬: 不好听。
    胡姬: 可是对。
  ? “春风也度玉门关。”
    @set c2_liang ye
    胡姬: 也度！像在跟人吵架。
    胡姬: 我喜欢。
  ? “春风自度玉门关。”
    @set c2_liang zi
    胡姬: 它自己去的？
    我: 嗯。没跟长安的人说一声。
    胡姬: 那是。我来的时候，也没跟谁说。
  @look huji hz
  : 后头那桌有人喊，掌柜的，唱错了一个字！
  @act huji scold 1.2 &
  胡姬: 没错！喝你的！
  @heart qing 1
? 把他忘了的那一道，补上。
  @set c2_liang dao
  @prop dao at me/R model=knife
  @goto me hz+2.75,0,.95 face=hz+3.6,0,1
  @act me write 1.8 at=hz+3.6,0,1 &
  @cam huabi near
  @sfx dig
  : 我借她切羊肉的小刀，在墙上划了第四道。
  @prop dao off
  @cam huji near
  胡姬: 划深点。这面墙我不刷的。
  胡姬: 他那顿酒钱，我也没勾。人走了，账还在，这才叫做生意。
  @heart hao 1
@poem c2_liangzhou
@codex c2_qiting
@road c2_liang
@lead qiting
@memo huji c2_liang
@prop wan off
@cam free
@goto huji huji &
@novel 有个叫王之涣的人，后来只剩下六首诗。有一首里说，春风不度玉门关。我背了二十多年，替关外的人冷了二十多年。那天晚上，有个关外来的姑娘一边擦碗一边告诉我，她们那儿有春天，晚一点。一句诗写得太好，别人家的杏花就白开了。

## ch2_he
@if flag.c2_duel
  贺知章: 快去吧。酒凉了不要紧，人别凉了。
@else
  -> ch2_he_meet
@end

## ch2_he_meet
@cam hezhizhang mid
贺知章: 年轻人！来得正好。带钱了没有？
我: 没有。
贺知章|laugh: 好，同道中人。坐！
? 坐下，陪他喝。（一个时辰）
  -> ch2_he_sit
? 我找人，改天。
  贺知章: 改天？我八十五了，你跟我说改天。
  @cam free

## ch2_he_sit
@hour
@goto hezhizhang hz+0,0,.24 now face=seat
@goto me seat face=hezhizhang
@pose player sit
@goto huji hz+-1.3,0,1.3 face=hezhizhang &
@cam hezhizhang~me mid
@wait 700
胡姬: 贺监，三坛了。上回的也没结。
@act hezhizhang shake_sit 1.4 &
贺知章: 我堂堂秘书监，还能赖你的账？
@cam huji mid
@act huji scold 1.6 &
胡姬: 上回您也是这么说的。
@cam hezhizhang near
@hand hezhizhang hezhizhang/B 1700 &
@wait 1300
@prop gui at hezhizhang/R model=turtle
@act hezhizhang give_sit 1.2 at=seat &
@wait 450
@prop gui to hz+-.3,.42,.8 260 arc=.08
@sfx tap
: 他低头跟腰带较了会儿劲，解下一只小[[金龟|a_jingui]]，拍在桌上。
@cam gui~hezhizhang near
@plate c2_turtle
贺知章: 押这个！
@goto huji hz+-.78,0,.86 face=gui &
@cam hezhizhang~huji mid
@wait 700
@prop gui to huji/R 260
@wait 300
@cam huji near
@hand huji huji/H 2200 &
@wait 500
: 胡姬拿起来，先咬了一口。
胡姬: ……这我找不开。
@cam hezhizhang~me mid
贺知章: 谁叫你找了？拿酒来！
@image jingui
@prop gui off
@act huji nod 1 &
@goto huji hz+-3.8,0,2.3 &
@cam hezhizhang near
贺知章: 我等李白。叫宫里喊去了，写牡丹。正月里写牡丹！
贺知章: 我头一回见他，看了他半篇诗，手抖。我说你是天上犯了事，[[谪下来的|a_zhexian]]。
贺知章|smile: 他点点头，说有可能。
@prop tan at huji/R model=wjug
@goto huji hz+-1.3,0,1.3 face=hezhizhang &
@wait 900
@act huji give 1.2 at=hezhizhang
@prop tan to hz+-.3,.45,1.25 260 arc=.05
@goto huji hz+-3.8,0,2.3 &
@look hezhizhang huabi
@cam huabi ti cut
@wait 900
: 他身后立着一块题诗的板，写满了别人的句子。
@look hezhizhang me
@cam hezhizhang~me mid
贺知章: 干等没意思。你来一句，我接一句。接不上，我把胡子押给你。
? 拔剑惊星落。
  @set my_verse 拔剑惊星落
  @heart hao 1
  贺知章|laugh: 开坛放月来！……哎哟，谁把月亮放我碗里了。
? 有影陪人醉。
  @set my_verse 有影陪人醉
  @heart jing 1
  贺知章|laugh: 无钱遣酒来！这句是写我的，不许外传！
? 踏雪寻灯去。
  @set my_verse 踏雪寻灯去
  @heart qing 1
  贺知章|laugh: 呼童扫月来！扫一簸箕，给李白送去！
@set c2_hz_win
贺知章: 一句不过瘾。正经斗一场，来不来？
? 来。
  @duel hezhizhang
  @cam hezhizhang~me mid
  @if result=='win'
    贺知章|surprise: 哎呀。
    @act hezhizhang drink_sit 1.6 &
    : 他一口闷了杯里的酒，摸摸胡子，眼珠一转。
    贺知章|laugh: 胡子先欠着。没了它，我拿什么沾酒？
  @else
    贺知章|laugh: 承让承让！输给八十五岁的，不丢人。
    贺知章: 我这辈子，净赢人了。
  @end
? 一句就够了。
  贺知章: 年轻轻的，知道见好就收。难得。
贺知章: 你那一句留下。七娘，拿笔，我写墙上！
@pose hezhizhang idle
@prop bi at hezhizhang/R model=brush
@cam hz near
@goto hezhizhang hz+2.55,0,1 face=hz+3.6,0,1.3
我: 写谁的名字？
@look hezhizhang me
贺知章: 就写“小友”。没名字的句子，人人当是自己写的。
@look hezhizhang none
@memo hezhizhang c2_verse
@road c2_he
@act hezhizhang write 2.6 at=hz+3.6,0,1.3 &
@sfx brush_write
@wait 1900
@set c2_duel
@wait 900
@prop bi off
@goto hezhizhang hz face=seat &
: 他写完，酒劲上来，声音低了下去。
@goto hezhizhang hz face=seat
@pose hezhizhang sit
@cam hezhizhang~me near hold
贺知章: 我是四明人。出来的时候头发是黑的，话是土的。
贺知章: 如今头发白了，话还是土的。
? 想回去吗？
  @set c2_hz_home
  贺知章: 想啊。就怕[[村口的小孩问我|d_huixiang]]，老头儿，你找谁？
  我: 他不认得您。
  贺知章: 不认得才好。不认得，我就能从头再给他讲一遍。
  @heart qing 1
  @cine x_huixiang
  @poem huixiang
  @road c2_huixiang
? 给他添上酒。
  贺知章: 别老盯着我。我还没走呢。
  @heart jing 1
@prop tan off
@prop gj at hezhizhang/R model=gourd
@act hezhizhang give_sit 1.4 at=me &
@wait 500
@prop gj to me/R 300 arc=.04
贺知章: 我撑不住了。这壶你替我带给他，东头，花多的院子。
贺知章: 跟他说，这是拿乌龟换的，喝慢点。
@prop gj off
@set c2_jug
@pose player idle
@cam free
@novel 贺知章八十五岁，没有带钱，解下一只金龟押在柜上。胡姬咬了一口，说找不开。后来李白把这件事记了一辈子，写进诗里，写的时候他已经不在了。我那天坐在旁边，只觉得这个老头吵得很，胡子上沾着芝麻。他把一壶酒交给我，叮嘱了三遍要喝慢点。

// ───────── 五、旅店 · 榜墙 ─────────

## ch2_shi
@cam shisheng mid
@if !flag.c2_shi1
  @set c2_shi1
  @prop hb at shisheng/R model=cake
  @act shisheng toast 1.8 &
  石生: [[胡饼|a_hubing]]！刚出炉的胡饼！
  @cam shisheng near
  : 摊主四十来岁，左边眉毛断了一截。
  @prop hb off
  @if flag.granny_letter
    @look me shisheng+.6,1.2,.3
    : 炉子上头端端正正贴着一张发黄的包茶纸。
    @look me none
    @cam shisheng~me near
    > 我的字。照我的日子，墨才干了几天。
    @if flag.granny_letter=='said'
      石生: 我娘的信。屋顶，鸡，被子。先生念完说，就这些？
      @act shisheng wipe 1.8 &
      石生: 我说，就这些。我蹲在炉子后头哭了一下午，饼糊了两炉。
    @elif flag.granny_letter=='added'
      石生: 我娘的信。末了三个字，“想你了”。她打死也不会说这种话。
      @act shisheng laugh 1.6 &
      石生: 准是写信的人替她说的。我得谢谢那个人。
    @else
      石生: 我娘的信。“门没闩。”先生问我，这句什么意思。
      石生: 我说您别管了。我当天就收拾了包袱。
    @end
  @else
    石生: 我是庐山人。我娘在那儿开茶寮，放姜，放盐，放葱。
    > 我喝过。我没有说好喝。
  @end
@end
@if !item.hubing
  @prop hb at shisheng/R model=cake
  @act shisheng give 1.6 at=me &
  @act me take 1.6 at=shisheng &
  @wait 600
  @prop hb to me/R 260
  石生: 来一个？看你站着不走。拿着，不要钱，灯节。
  @prop hb off
  @item hubing 1
@else
  石生: 趁热。凉了能打狗。
@end
@cam free

## ch2_dufu
@if flag.dufu_early=='cake'
  杜甫: 芝麻我也吃了。不敢瞒兄台。
@elif flag.dufu_early=='poem'
  杜甫: 我又想了想，那句“凌绝顶”，兄台真听小孩背过？
@else
  -> ch2_du_meet
@end

## ch2_wallb
@if flag.dufu_early || hour<2
  : 去年的榜，雨水淋过，名字糊成一片。没中的人，倒是一个也没糊。
  @image jiubang
@else
  -> ch2_du_meet
@end

## ch2_du_meet
@goto me wall_me
@cam wallb wide
: 街边一堵[[贴榜的墙|c2_bang]]。去年的榜还在，雨淋得字都化了。
@act dufu point 4 at=wallb &
: 有个瘦高的年轻人站在底下，一个名字一个名字地看。看得很慢。
@image jiubang
> 三十出头。衣裳洗得发白，领口扣得很严。
@cam me near
> 我认得他。画像上他从来没有这么年轻过。
? 走过去，分他半张胡饼。（一个时辰） {if item.hubing}
  -> ch2_du_cake
? 走过去，念一句他的诗。（一个时辰）
  -> ch2_du_poem
? 站远一点。看一会儿就好。
  @set dufu_early shy
  @road c2_du
  @memo dufu c2_shy
  @heart jing 1
  @cam wallb wide
  @act dufu nod 1.6 &
  : 我站在卖灯的后头。他看完最后一行，往后退一步，朝那堵墙点了点头。
  @look dufu me
  : 临走他往我这边看了一眼。没看脸，看的是鞋。
  > 等他认得我，还要一年半。我不急。
  @hide dufu
  @cam free

## ch2_du_cake
@hour
@cam dufu~me mid
@goto me dufu d=1.2
@prop bg at me/R model=cake
@act me give 2.6 hold=.5 at=dufu &
@act dufu shake 1.4 &
: 我把饼掰开。他看看饼，又看看我，往两边看了看有没有别人。
@cam dufu near
@plate c2_dufu
杜甫: 兄台认得我？
我: 不认得。买多了。
@act dufu take 1.2 at=me &
@wait 450
@prop bg to dufu/R 260
@rest me
杜甫: ……那我替兄台吃半个。
@item hubing -1
@cam dufu~me mid
@hand dufu dufu/H 2400 &
: 他吃得很仔细，手在底下接着芝麻。
@prop bg off
我: 上头有你的名字吗？
杜甫: 没有。七年前也没有。
@look dufu wallb
杜甫: 我来看看，它改主意了没有。
@look dufu none
@call ch2_du_mid
@set dufu_early cake
@memo dufu c2_cake
@bond dufu 4
-> ch2_du_end

## ch2_du_poem
@hour
@goto me dufu d=1.5
我: 会当凌绝顶，一览众山小。
@act dufu startle 1 at=me &
@cam dufu near
@emote dufu ！
: 他一下子转过身来，脸都红了。
@cam dufu close
杜甫|surprise: 这首我只抄给过两个人看！
我: 我听小孩背的。
杜甫: 哪家的小孩？
我: 很多家的。
@cam dufu~me mid
@act dufu think 2.4 &
: 他认真想了一会儿。
@act dufu shake 1.2 &
杜甫: 那准是抄串了。不是我的。
我: 是你的。
杜甫|smile: 兄台这么说，我今晚就不看榜了。
@call ch2_du_mid
@set dufu_early poem
@memo dufu c2_poem
@bond dufu 4
-> ch2_du_end

## ch2_du_mid
@prop dbk at dufu/L model=benzi
@look dufu dufu/L
@cam dufu near
: 他手里一个小本子，翻开着。上头记的是灯：谁家的，几盏，灭了几盏。
@cam dufu~me near
@look dufu me
我: 记这个做什么？
杜甫: 明天就收了。总得有人记得挂过。
@if flag.c2_seen
  > 这条街往后没有灯的时候，他也在记。那时候记的是人。
@end
? 你会写出来的。
  @heart qing 1
  杜甫: 家父也这么说。他说的时候，眼睛看着别处。
? 长安没那么好。
  @heart hao 1
  杜甫: 我知道。我就是想让它亲口跟我说。
@prop dbk off
@look dufu none

// 藏诗：江南逢李龟年。第二遍才有
## ch2_gui
@set c2_gui
@prop dbk at dufu/L model=benzi
@prop dbi at dufu/R model=brush
@cam dufu~me mid
@act dufu write 3 hold=.5 &
@look dufu lantern
: 街那头过去一队提宫灯的，给人引路。当中有个人边走边开嗓，只试了半句。
@cam dufu near
: 杜甫的笔停在半空。
杜甫: 别说话。
@wait 1400
: 半句就过去了。满街的锣鼓又合上来。
@rest dufu
杜甫: 是[[李龟年|c2_guinian]]。
@look dufu none
@cam dufu~me mid
我: 你认得他？
@hand dufu dufu+-.42,.92,.2 2600 &
杜甫: 他不认得我。我那时候才这么高。
: 他拿手在腰那儿比了比。
杜甫: 在洛阳，岐王宅里，崔九家的堂前。大人带我去，叫我坐柱子后头，不许出声。
@cam dufu near
杜甫: 他一开口，蜡烛的火都是直的。
? 听过几回？
  @look dufu dufu/L
  @hand dufu dufu/L 2600 &
  : 他低头去翻那个小本子。翻到头，又翻回来。
  @look dufu none
  杜甫: ……没数过。
  杜甫: 那时候隔几天就听得见。谁会去数这个。
? 后来怎么不去了？
  杜甫: 岐王没了，崔九也没了。同一年的事。
  杜甫: 我才想起来，那样的晚上有过几回，我没有数。
@look dufu dufu/L
@act dufu write 2.6 &
@sfx brush_write
@cam dufu hands
: 他在今晚那一页添了一行，写得很用力。
: “李龟年，上元，半句。”
@look dufu none
@cam dufu near
杜甫: 从今晚起，我数着。
> 我知道下一回在哪儿。隔着二十七年，在潭州。
> “岐王宅里寻常见，崔九堂前几度闻。”
> “正是江南好风景，落花时节又逢君。”
> 什么都要记个数的人，写到那一句，只写得出“几度”。
? 你们还会见着的。
  杜甫: 在哪儿？
  我: 江南。春天。
  杜甫|smile: 江南好！我二十岁去过，满地都是花。
  : 他高高兴兴的，把“江南”两个字也记上了。
  @memo dufu c2_guijiang
? （不说）
  @look dufu lantern
  : 他侧着耳朵，又等了一会儿。街那头只剩下锣鼓。
  @look dufu none
  @memo dufu c2_gui
@prop dbk off
@prop dbi off
@poem c2_guinian
@codex c2_guinian
@road c2_guinian
@heart qing 1
@novel 杜甫是个记账的人。灯灭了几盏，酒喝了几坛，他都有数。可是有一样他没有记：小时候在别人家的堂前，听过李龟年几回。不是忘了，是那时候太多，用不着数。

## ch2_du_end
@if again && !flag.c2_gui
  @call ch2_gui
@end
杜甫: 在下杜二。明早就回[[洛阳|c2_luoyang]]了，家里有老人。
我: 贾淳。
@act dufu bow 1.4 at=me &
杜甫: 贾兄。灯底下看路，容易看不见坎。慢走。
@pose dufu idle
@goto dufu wall_me+0,0,-2.4
@wait 400
@cam wallb near
@goto dufu wallb d=.8
@hand dufu wallb h=1.4 1500 &
@sfx paper
: 他走出去几步，又回来，把墙上一片要掉的榜纸按平了。
@wait 600
@goto dufu wall_me+0,0,-4 &
@wait 1400
@road c2_du
@hide dufu
@cam free
@novel 我在一堵榜墙底下提前遇见了杜甫。史书上没有这一晚，他那几年多半在洛阳。他三十二岁，瘦，领口扣得很严，来看一张没有自己名字的榜，看它改主意了没有。走的时候，他把一片快掉下来的榜纸按平了。那上头也没有他。

// ───────── 六、菩提寺 ─────────

## ch2_ww
@if flag.silence
  王维: 墙那边还没有人。不急。
  @if !flag.c2_moon
    -> ch2_chao
  @end
@else
  -> ch2_ww_meet
@end

## ch2_ww_meet
@cam ww wide
: [[菩提寺|c2_puti]]的廊下，一个穿素袍的人在弹琴。旁边那位没有看他，在看月亮。
晁衡: 来，坐。他弹琴的时候，不许说好。
? 坐下来听。（一个时辰）
  -> ch2_ww_sit
? 站一会儿就走。
  : 琴声低下去，正好让过外头一阵锣鼓。锣鼓过了，它又起来。
  @cam free

## ch2_ww_sit
@hour
@goto me ww_me face=wangwei
@pose player sit
@hand wangwei ww+-.35,.52,.5 L 2600 &
@cam wangwei near
: 墙外是五万盏灯。墙里头，他把最低那根弦松了半圈。
@look wangwei me/R
王维: 您的手，是修东西的手。
@look wangwei none
@cam ww mid
@look me me/R
我: 您怎么知道？
@look me none
王维: 进门先看墙上哪里裂了。
@pose wangwei play
@cam ww mid
@wait 3200
@pose wangwei sit
@hand wangwei ww+.14,.82,.44 R 6000 &
@cam wangwei near
: 他弹到一半，停了。手还悬着。
@cam ww mid
我: 后头呢？
王维: 后头得有人接。
@face chaoheng me
@act chaoheng point 2 at=peony &
@cam chaoheng near
晁衡|smile: 墙那边住着个会吹笛子的。他弹半支，弹了一个月了，人家在宫里，听不见。
@cam me near
我: 墙那边是李白。
@cam wangwei near
@wait 900
@look wangwei gd_lb
王维: 听过这个名字。
@set silence asked
@codex a_silence
> 同一年生，同在一座城，朋友都是同一拨。[[谁也不提谁|a_tongsui]]。
? 我去叫他接。
  @set c2_half
  @heart hao 1
  王维: 不必说是谁弹的。
  王维: 说墙这边有半支，就行了。
? 您自己怎么不去？
  @set c2_half
  @heart jing 1
  王维: 灯挂得太近，两盏都看不清。
  晁衡: 他的意思是，劳驾你去。
? 不问了。
  @set c2_half
  @heart jing 1
  王维: 多谢。
@look wangwei me
@image qiangqin
@memo wangwei c2_half
@bond wangwei 3
@cam ww mid
我: 我叫贾淳。
@act wangwei nod 1 &
@cam wangwei near
王维: 贾君。辋川秋天好。人少。
@look wangwei none
@pose player idle
@cam free

## ch2_chao
@set c2_moon
@cam chaoheng near
我: 您在看什么？
晁衡: 灯是长安的。月亮，我家那边也有。
晁衡: 来了二十六年。[[三笠山|d_sanli]]上那一个，这会儿也该升起来了。
? 想回去吗？
  @heart qing 1
  晁衡: 想。每年都想，每年都有事。
? 两边都看得见它。
  @heart jing 1
  晁衡: 是啊。它不用选。
@road c2_moon
@bond wangwei 1
@cam free

## ch2_qin
@if hour>3
  : 琴在案上，人还没来。扫地的说，王补阙在宫里当值。
@else
  : 人散了。琴案上落着一瓣花，谁也没拂。
@end

## ch2_peony
@cam peony near
: 正月里开着一丛[[牡丹|a_mudan]]。拿炭火哄开的，花瓣边都焦了。
@image mudan
@if flag.c2_drank
  : 有人夸过它了。它好像站直了一点。
@else
  > 它开得那么用力，不知道自己早了两个月。
@end
@cam free

// ───────── 七、东头，花多的院子 ─────────

## ch2_garden
@if !flag.c2_g1
  @set c2_g1
  @cam garden wide
  : 花多的院子。一张石桌，一只杯子，没有人。
  : 高墙那边就是兴庆宫，灯火把半边天照成了橘子皮。
@else
  : 石桌还空着。月亮已经先到了。
@end
? 坐下来等。（一个时辰） {if !flag.c2_qing}
  -> ch2_qing
? 再坐一个时辰。 {if flag.c2_qing && !flag.c2_drank && hour>2}
  @hour
  @pose player sit
  : 花影子又挪了半尺。墙那边散了，有人在扫地，扫得很轻。
  > 等人这件事，坐着等比站着等快。
  @pose player idle
? 翻墙头看看，他又该练怎么笑了。 {if again && knows.c2_shadow && !flag.c2_early}
  -> ch2_early
? 闻闻那半杯酒。
  : 剑南的。底下沉着一片花瓣，泡得发胖。
  > 宫里的酒。他没喝完，是不爱喝。
? 我去别处转转。
  : 花多得让人不好意思走快。
@cam free

## ch2_qing
@hour
@goto me gd_me now
@pose player sit
@cam garden mid
: 我坐着等。花影子挪了半尺。
? 哼两句，解闷。
  : 我刚哼了半句，墙那边的乐声就停了，像有人在听。然后没有了。
  > 我把长安的一首歌哼没了。
? 不出声。
  @wait 1500
  : 墙那边有女孩子在排歌。有一个总快半拍，自己先笑了，又从头唱。
  宫墙那边: “云想衣裳花想容，春风拂槛露华浓。”
  > [[《清平调》|c2_qingping]]。墨大概还没干。
  ? 隔着墙，替她打拍子。
    @set c2_clap
    @act me clap 2.4
    : 我拍了几下。墙那边静了静，再开口，是齐的。
  ? 由她快着。
    : 又唱了一遍，她还是快半拍。没有人说她。
  宫墙那边: “若非群玉山头见，会向瑶台月下逢。”
  : 有个老嬷嬷说，轻点，“露华浓”那个“浓”字，要化掉。
  @codex c2_qingping
  @poem c2_qingping
  @know c2_qing
  @set c2_heard
  @road c2_qingping
  @memo libai c2_heard
  @heart jing 1
  @novel 我坐在李白的院子里等他。墙那边是兴庆宫，几个女孩子在学一首新歌，唱错了就笑。云想衣裳花想容。我小时候以为“想”是想念的想。一千多年里，人人都知道这首诗写得好，没有人说起过，它头一回唱出来的时候，有人唱跑了调。
@set c2_qing
@pose player idle
@cam free

## ch2_early
@set c2_early
@road c2_early
@cam palace mid
: 墙头上有几片松了的瓦。上回我不知道，这回知道了。
: 宫墙根底下，一个穿锦袍的人背对着我，朝一口水缸拱手。
李白: 陛下圣明。……不对。陛下，圣明！
@act libai laugh 1.6 &
: 他换了三种笑，对着水缸挑了挑，挑了中间那个。
? 缩回去。
  @heart jing 1
  > 他没有跟我说过。我也不说我看见了。
? 学一声鹦鹉。
  @heart qi 1
  我: 陛下圣明。
  李白|surprise: 谁！
  : 他往四下看了一圈，忽然自己笑了，拿水泼了缸里那个人一脸。
  @set c2_parrot
@cam free

// 李白回来了
## ch2_libai
@if flag.c2_leaving
  : 他枕着诗睡着了。墨印在脸上，是反的。
@elif flag.c2_drank
  李白: 坐下！月亮都比你坐得住。
@else
  -> ch2_meet
@end

## ch2_meet
@set c2_meet
@goto me libai d=1.3
@cam libai~me mid
: 他坐在石桌边上，锦袍，玉带，帽子歪着。四十三岁。
@if flag.c2_leaving
@else
  @cam libai side
  李白: 放那儿吧。跟陛下说，我病了。
@end
@cam me near
我: 我不是宫里的。
@wait 900
@face libai me
@cam libai close
: 他抬起头，看我的脸，又看我的头发。
李白|surprise: ……贾兄？
@cam me near
李白: 你怎么一点儿也没老？
? 我们那儿的人，晒得少。
  @set c2_sun
  @heart qi 1
  李白|laugh: 哪儿？我搬去！
? 是你走得太快了。
  @heart hao 1
  @cam libai near
  李白: 十八年！我是走得快，那也不能把你落下这么远。
? 对我来说，昨天你刚下山。
  @heart qing 1
  @memo libai c2_age
  @wait 700
  @cam libai near
  李白|serious: ……那你昨天，过得好长。
@if flag.told_line
  @cam libai~me near
  李白: 他们问我，“疑是银河落九天”怎么想的。我说一个姓贾的背给我听的。都说我谦虚。
  李白|laugh: 我！谦虚！
@else
  @cam libai~me near
  李白: 他们问我瀑布那首怎么来的。我说贾兄能作证。他们问，贾兄是谁。
@end
@if flag.verse_ch1_mis
  @cam libai near
  李白: 你那首，我也还背得。“{f:verse_ch1_mis}”。
  @if flag.verse_ch1_fate=='borrow'
    李白: 我拿它在酒楼上吹过牛。人家问谁写的，我说，一个怕出名的。
  @end
  @if flag.verse_ch1_off
    ? 错了一个字。
      @set verse_ch1_fix
      我: “{f:verse_ch1_best}”。
      李白: 十八年，就错一个字！你去翰林院问问，谁办得到？
    ? 一个字没错。
      @set verse_ch1_let
      @bond libai 1
      @cam libai mid
      : 他得意得很，又背了一遍。还是错在那个字上。
      > 替你记了十八年，那个字就归他了。
  @else
    李白: 一个字没掉吧？纸我也收着呢。收在哪儿，我忘了。
  @end
@end
@bond libai 3
@if flag.c2_jug
  @prop gj at me/R model=gourd
  @act me give 1.4 at=libai &
  @cam me~libai hands
  @prop gj to libai/R 300 arc=.04
  我: 贺监给你的。拿乌龟换的，叫你喝慢点。
  @cam libai near
  @hand libai libai/B 2500 &
  : 他抱着那壶酒，没有马上开。
  李白: 满长安，就他不叫我写花。
  @memo libai c2_jug
  @prop gj off
@else
  李白: 等着！我藏了一坛。藏在米缸里，他们以为我不做饭，就不会开米缸。
@end
@cam libai~me mid
李白: 坐。喝酒这个事，跟你欠了十八年了。
? 坐下，喝。 {if hour<1}
  -> ch2_drink
? 坐下，喝。剩下的时辰都给他。 {if hour>0}
  @hour set 0
  -> ch2_drink
? 我还想再转转。
  @set c2_wait
  李白: 去吧。墙根那棵花开得最傻，你替我夸夸它。
  @cam free

## ch2_wait_l
@cam libai mid
李白: 转完了？
? 坐下，喝酒。
  @hour set 0
  -> ch2_drink
? 再一会儿。
  李白: 月亮还早。
  @cam free

## ch2_drink
@set c2_drank
@peel off
@goto me gd_me now face=gd_lb
@goto libai gd_lb now face=gd_me
@pose player sit
@pose libai sit
@cam libai~me mid
@image mingyue
@if item.jiuzhan
  @prop zhan at me/R model=jiuzhan
  @act me give_sit 1.4 at=libai &
  @wait 500
  @prop zhan to gd_me~gd_lb:.42+-.3,.47,0 280 arc=.05
  : 我把那只缺口的酒盏摆上。缺口转到外头，就看不出来。
  @look libai zhan
  李白|serious: ……你还留着。
  我: 对我来说，没几天。
@end
@look libai none
@prop bei at libai/R model=cup
李白|serious: 贾兄。我现在什么都有了。
@cam libai near
@act libai wave_sit 2 &
李白: 皇帝给我[[调过一碗汤|d_tiaogeng]]。拿着勺，就这么调。
@cam libai~me mid
我: 那不是你想要的吗？
@act libai drink_sit 2 &
@wait 1200
李白: 是啊。
@wait 900
李白|sad: 他们叫我写花，我就写花。写得真好，满屋子都夸。
@if flag.c2_heard
  @if flag.c2_clap
    我: 我听见了。我还替她们打了拍子。
  @else
    我: 我听见了。墙那边在唱。
  @end
  李白: 好听吧？……你记得就好。我回来路上就忘了。
@end
@cam libai near
@act libai think_sit 2 &
李白|serious: 今晚出宫，经过一口水缸，往里看了一眼。你猜我看见什么？
@if flag.c2_parrot
  我: 陛下圣明。
  @cam libai near
  @wait 700
  李白|laugh: 是你！我说那鸟怎么有外地口音！
@else
  我: 什么？
  李白: 一只[[会念诗的鹦鹉|d_xueyi]]。
@end
? 你在庐山的时候，没人听你也喊。
  @heart hao 1
  李白|serious: 那时候我嗓子真好。
  李白|smile: ……现在也不坏。
? 鹦鹉不赊账。你欠阿婆四壶酒。
  @heart qi 1
  @cam libai near
  @act libai laugh_sit 2.2 &
  : 他愣了愣，笑得把酒洒在袖子上。
  李白|laugh: 对！欠着酒钱呢，那我还是个人！
? 什么也不说，把他的杯子添满。
  @prop hu at me/R model=wjug
  @act me give_sit 1.8 at=libai &
  @act libai give_sit 1.8 at=me &
  @sfx pour
  @wait 1300
  @prop hu off
  @heart jing 1
  李白: 你这个人，就这点好。别人都急着劝我。
@bond libai 2
@if flag.silence
  -> ch2_wall
@else
  : 墙那边有人弹琴。弹到一半，停了。
  李白: 天天夜里弹半截。也没个人过去问问。
  -> ch2_dance
@end

// ───────── 八、隔墙 ─────────

## ch2_wall
@prop bei at libai/R model=cup
我: 王维，你认得吗？
@cam libai near
@act libai drink_sit 2 &
@wait 1500
李白: 不熟。
@look libai me
李白: 你别跟他说我说的。
@look libai none
@if flag.c2_half
  @act libai drink_sit 3 hold=.42 &
  : 墙那边，琴响了。还是那半支，弹到一半，停了。
  : 李白的杯子停在嘴边。
  @wait 700
  @rest libai
  @cam libai~me mid
  李白: 谁家的？弹半截，存心叫人睡不着。
  ? 告诉他：后一半，等人接。
    李白|serious: 等谁？
    @cam me near
    我: 等个会吹笛子的。
    @cam libai near
    @wait 900
    李白|serious: 你别告诉我是谁。
    @prop bei off
    @face libai gd_lb+-6,0,-1
    @wait 700
    @prop di at libai/R model=flute
    @cam libai mid
    @act libai flute 60 &
    @wait 1600
    @cam garden moon
    @plate c2_wall
    : 他从袖子里摸出笛子，对着墙吹。第三段快了半拍。
    @wait 1800
    : 琴等了他半拍，跟上来了。
    @wait 2200
    : 外头五万盏灯，没有一个人知道。
    @cam libai near
    @wait 1200
    @rest libai
    @wait 500
    @set silence mediated
    @road c2_wall
    @bond libai 2
    @bond wangwei 3
    @codex a_geqiang
    @face libai gd_me
    李白|serious: ……他等我了。
    @act me nod_sit 1 &
    我: 嗯。
    @look libai none
    李白: 是直的。这人的琴，一点弯都不拐。真气人。
    @prop di off
    @novel 那天夜里墙这边是笛子，墙那边是琴。李白吹得快，到第三段，琴停下来等了他半拍。他们俩同一年生，同在一座城，朋友都是同一拨，往后一千多年里，人们翻遍两个人的集子，找不到一处提起对方。我想写一条注释，写了又划掉。
  ? 什么也不说。
    @heart jing 1
    @cam libai~me mid
    @look libai gd_gate
    : 那半支又弹了一遍。墙这边没有人接。
    @look libai none
    @act libai drink_sit 2 &
    @wait 1300
    李白|serious: 可惜了。
@end
-> ch2_dance

// ───────── 九、对影 ─────────

## ch2_dance
@api moonlit 1
@goto libai garden+.6,0,-.2
@pose libai idle
@pose player idle
@prop bei at libai/R model=cup
@cam libai mid
@act libai toast 1.8 &
@wait 1500
@act libai bow 1.8 &
: 他站起来，举着杯子，朝天上让了让，又低头朝地上让了让。
@cam garden wide
李白: 来，来，都别客气。
@goto me garden+.55,0,1.1 now face=libai
@cam garden shadow
@plate c2_three
@wait 1500
@cam garden ying
: 月亮在他背后。地上，他的影子旁边，是我的影子。
> 他四十三，我还是那天。影子倒看不出谁老。
@cam garden shadow
李白: 我跳，你别跟着我。你跟着它。
@cam libai mid
@act libai dance 1.8 &
@wait 1700
@rest libai
@cam garden shadow
@if again && knows.c2_shadow
  @act libai point 1.6 at=libai+0,0,1 &
  : 他指指地上。我知道他要说什么。
  我: 我知道。我是那个影子。
  李白|surprise: ……你怎么把我想说的先说了！
  @set c2_first
  @road c2_first
@else
  @act libai point 1.6 at=libai+0,0,1 &
  : 他指指地上。
@end
@prop bei off
@mode duiying
@if result=='win'
  @set c2_shadow_good
@end
@image yingzi
@codex a_duzhuo
@set c2_danced
@goto libai gd_lb
@goto me gd_me
@pose libai sit
@pose player sit
@cam libai near
@act libai cough_sit 1.2 &
李白: 晕了。……地上那个也晕了。
@if flag.c2_shadow_good
  李白: 你跟得真紧。有一会儿，我都分不清哪个是我的。
  @memo libai c2_step
@else
  李白: 你慢了。影子没有慢的。……慢也好，慢了我才知道你在。
@end
@prop jian at gd_me~gd_lb:.68+0,.47,0 model=sheet
@prop bi at libai/R model=brush
@pose libai write
@cam libai hands
: 他找纸。没有纸，扯过一张宫里的花笺，翻过来写。
@wait 1200
@cine c2_yuexia
@poem c2_yuexia
@illus c2_yuexia
@set c2_poem_done
@prop bi off
@pose libai sit
@prop jian to libai/R 260
@act libai give_sit 3 hold=.5 at=me &
@look me libai/R
@cam me~libai near
: 他吹吹墨，得意得很。我凑过去看。
我: “独酌无相亲”？
李白: 怎么样？
@look me libai
我: 我明明在这儿啊。
@rest libai
@prop jian to gd_me~gd_lb:.6+0,.47,0 300
@act libai shake_sit 1.2 &
@if flag.c2_sun
  李白: 你不算。写个晒得少、不会老的，没人信。要说是我编的。
@else
  李白: 你不算。你是不会老的，写了没人信。人家要说，李白编的。
@end
@act libai pointup_sit 1.8 &
李白: 所以月亮，影子，和我。
@cam libai close
@if flag.c2_first
  李白: 影子是你自己说的。我可没逼你。
@else
  李白: 你是那个影子。
@end
? 那“醒时同交欢”，也有我一份？
  @heart qing 1
  李白: 有啊。下一句也有你一份。
  > 下一句是，醉后各分散。
? 影子不喝酒。酒钱你自己结。
  @heart hao 1
  李白|laugh: 记阿婆账上！
? 影子就影子吧。跟得紧。
  @heart jing 1
  李白: 是啊。十八年才跟上来。
@set c2_shadow
@prop jian off
@look me none
@know c2_shadow
@memo libai c2_shadow
@codex a_yuexia
@if !flag.c2_first
  @quote 李白: 你是那个影子。
@end
@novel 他写“独酌无相亲”，我就坐在他对面。我提出抗议。他说你不算，你是不会老的，写了没人信。于是那天晚上有月亮，有影子，有他，没有我。一千多年里，所有人读到这首诗都替他寂寞。我想替自己说句公道话：那壶酒，有一半是我喝的。
-> ch2_verse

## ch2_verse
@show xiaoman gd_gate
@goto xiaoman me d=1.3 run
@cam xiaoman~libai mid
小满: 师父！要灯不要？七文，收摊价！
李白: 我要月亮。有没有？
@act xiaoman point 1.2 &
小满: 有。天上挂着那个，昨天卖剩的。
@goto xiaoman gd_gate run &
@cam libai~me near
李白|serious: ……这个写得比我好。
@hide xiaoman
李白: 影子从来不答话的。你今天话这么多，写下来。
我: 我不会。
李白: 你满街走了一夜，看见的比我多。写。
@compose ch2
@if flag.verse_ch2
  : 他拿过去，念了两遍，第二遍没有出声。
  李白: 影子写的，比我老实。
@else
  李白: 写不出？那欠着。你欠我一首，我欠你十八年。
@end
? 你那首里，有几个字我想问问。
  @ask c2_yuexia
? 不问了。喝完它。
  : 壶底还有两口。他一口，我一口。
李白|serious: 贾兄。下回别隔十八年。
: 我没敢应声。
@pose libai sleep
@wait 900
: 他枕着诗睡着了。墨还没干，印了半句在脸上。
> “相期邈云汉。”约在银河边上见。我们在庐山见过一次了。
@if flag.silence=='mediated'
  : 墙那边，琴把前一半又弹了一遍，很轻，像替谁掖被子。
@end
@set c2_leaving
@pose player idle
@sfx drum
@image gusheng
: 天边鼓响了。[[开门鼓|d_quejin]]，一声一声，把灯敲灭了。
@goto me gd_x
-> ch2_bye

## ch2_bye
@goto me gd_gate+1.5,0,2.2 now face=gd_x
@show xiaoman gd_x+-7,0,-.4
@prop deng at xiaoman/R model=dengchuan scale=.72
@cam gd_gate lane cut
@goto xiaoman gd_x+0,0,1.5 speed=1.5 &
@plate c2_bye
: 巷子那头，一串灯晃过来。小满把没卖掉的灯，全点着了提在手里。
@if flag.c2_dark
  小满: 卖不完的，提回去省得黑。……你别又问我怕不怕。
@else
  小满: 卖不完的，提回去省得黑。……我不是怕黑。
@end
@goto xiaoman me d=1.2
@cam xiaoman~me near
@if flag.cellar=='deep'
  小满: 七娘说米搁我那儿，叫我看着。我现在是有米的人了。
@elif flag.buried_lamp
  小满: 那三颗石子还在。我刚去看了。
@else
  小满: “{word}”我写了一晚上。最后那个，像你写的。
@end
小满: 师父，你明年还来吗？
? 来。
  @set c2_promise yes
  @heart qing 1
  小满: 说好了。摊子还摆老地方。
? 我说不准。
  @set c2_promise unsure
  @heart jing 1
  小满: 那我摆老地方。你说得准的时候，找得着。
? （蹲下来，在她手心写了一个“等”）
  @act me crouch 2.4 &
  @hand me xiaoman/R 1800 &
  @set c2_promise write
  @heart qing 1
  小满: 这个字念什么？
  我: 明年教你。
  小满: ……那我先不洗手。
? 长大以后，别住长安。 {if flag.c2_seen}
  @set c2_promise unsure
  @set c2_warn_xm
  @memo xiaoman c2_warn_xm
  小满: 那我住哪儿？
  我: 南边。哪儿都行。
  : 她把手里的灯一盏一盏看过去，数了一遍。
  小满: 灯会也搬去南边吗？
@if flag.cellar!='deep'
  @set cellar none
@end
@bond xiaoman 3
@cam gd_gate lane
@goto xiaoman gd_x speed=1.1 &
: 她提着灯往西走，走几步，回头看一眼灯，又看一眼我。
@goto xiaoman gd_x+-9,0,0 speed=1.1 &
@if flag.buried_lamp || flag.cellar=='deep' || flag.c2_warn || flag.c2_warn_xm || flag.c2_hung
@else
  @road c2_empty
@end
: 白从墙根漫过来，漫过花，漫过石桌。
> 不是月光。是纸。
@hide xiaoman
@illus shot
@novel 她问我明年还来吗。她十岁，她的明年有三百六十天，天天都得卖灯。我的明年有时候是一眨眼，有时候不来。
@novel 白漫上来的时候，那一串灯还在巷子里晃，越来越小，最后一盏转过墙角，墙角还亮了一会儿。
@fade paper 1600
@chapter ch3

// ───────── 757 层：痕迹 ─────────

## ch2_n_pole
@if flag.buried_lamp
  : 竹竿底下一个小土包，三颗石子，长了青苔。还是那么摆着。
  > 她没有忘。也还没到挖的时候。
@else
  : 竹圈让风吹得转半圈，又转回来。
@end

## ch2_n_slab
: 草里一块石板，边沿干净得有点奇怪。
@act me knock 1.5
: 我敲了一下，底下马上静了。原来刚才不是静的。
@if flag.cellar=='deep'
  : 石板缝里，漏出来一丝米汤味。
  > 八袋陈米。十四年了，还剩着底。
@else
  // 不演：人在石板底下，只听见
  : 有个孩子咳了一声，让人捂住了。
@end
> 里头有人。是谁，我不敢掀。

## ch2_n_lantern
: 架子是黑的，风从中间穿过去。
@if flag.c2_hung
  : 最底下一圈，左边数第三个，还钉着一只铁钩。钩子上缠着半截红绳。
@end

## ch2_n_tavern
: 酒肆塌了。瓦堆上蹲着一只黑猫，看见我，不叫。
@if flag.c2_warn
  : 半扇柜台板靠在墙上，刻着一行字：往西了。欠账的，下辈子还。
  > 她走了。她听了。
@elif flag.c2_duel
  : 半堵墙上还看得见一行字，落款是“小友”。底下半截，跟着墙没了。
@end
@if flag.c2_liang=='dao'
  : 墙根那儿还剩四道杠。第四道是我划的，比那三道都浅。
@elif flag.c2_liang
  : 墙根那儿有四道杠。第四道是新添的，旁边刻了三个小字：“有春天”。
@end

## ch2_n_wallb
: 榜没有了，墙还在。上头拿炭写着人名，一户一户，写得很小。
@if flag.dufu_early
  > 我认得这笔字。那晚上他拿它记灯。
@else
  > 这是谁的字？这么小，这么用力。
@end

## ch2_n_temple
: 佛像倒了一半，脸朝着门，还在笑。
: 跟隔壁院子当中那堵墙，塌得只剩半人高。
> 当时要是这么矮，他们俩就看见了。

## ch2_n_garden
: 石桌还在。桌上一只杯子，积着雨水。
@act me crouch 1.8 &
: 我低头看，里头有我，后头是天。
> 就两个。少了一个。

## ch2_n_gate
: 金光门关着。门洞里堆着沙袋，街鼓的鼓皮叫人割走了，剩一个木圈。

## ch2_gate
@cam drum mid
: 金光门。门上那面街鼓，比人还高。
@if !flag.c2_g_drum
  @set c2_g_drum
  @act me point 1.4 &
  : 我把手贴上去。没有人敲，它自己在抖。满城的人在跳。
  @image gusheng
@else
  : 守鼓的靠着它打盹，头一点一点的，每回都差一点磕上去。
@end
@cam free

## ch2_toys
: 卖糖的，卖面具的，卖泥鸟的。泥鸟尾巴上一个孔，一吹就叫。
: 还有个人在卖“去年的灯”，半价。居然有人买。
