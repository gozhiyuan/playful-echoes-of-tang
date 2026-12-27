// 第五章 · 春望 —— 至德二载(757) 春 · 长安陷落
// 主线: c5_stall c5_met_xiaoman c5_met_dufu c5_letters c5_read c5_night burned c5_dawn c5_song c5_dufu_gone xiaoman_leave
// 支线: ningbi(c5_pei_met c5_poem_written c5_ningbi_way) / lantern_wood / item.charcoal / c5_whistle / c5_soldier

## ch5_start
@music none
@fade paper 0
@fade clear 3000
@cam start wide
: 我认得这条街。
@wait 2000
: 上回来的时候，人挤得脚不沾地。有个卖糖的踩了我一脚，还回头骂我。
@wait 1800
@cam lantern wide
: 灯楼还站着，烧得只剩一副架子。草从石板缝里长出来，长过了我的腰。
@sfx crow
@wait 1500
@prop ph at me/R model=phone
@cam me near
@act me think 1.8 &
> 手机。8%。我把它关了。
@prop ph off
@cam cat near
@goto cat me+0,0,6 &
: 猫走在前面。它走得很低，肚子快贴着地。
@music ruin
@cam free
@novel 我落在同一条街上。上一回这里挤满了人，我被一个卖糖的踩了一脚。这一回我站在街心，能听见自己的鞋底。草长到腰那么高，开着小花。我找了一会儿那个卖糖的站过的地方，没有找着，都是草。

// ---------- 灯摊 ----------
## ch5_stall
@if !flag.c5_stall
  @set c5_stall
  @cam xiaoman near
  : 小满摆灯摊的地方，剩下一根竹竿。
  : 竿子上挂着一个灯笼骨子，没有纸。竹圈上拿刀刻了一个字。
  @wait 1200
  @if flag.xiaoman_word
    : “{word}”。
    > 是我教她的那个字。最后一笔还是按得那么重。
  @else
    : “灯”。火字边，加一个丁。
    > 整个长安没有第二个人这么写。
  @end
  @wait 1200
  : 那一笔收不住，一直划到了竹圈外头，指着街东头。
  > 她小时候就这样。做生意，招牌要指路。
@else
  : 竹竿还立着。风一吹，灯笼骨子转半圈，又转回来。
@end
@cam free

// ---------- 小满 ----------
## ch5_xiaoman
@if !flag.c5_met_xiaoman
  -> ch5_xiaoman_meet
@elif !flag.c5_boxes
  -> ch5_boxes
@elif flag.c5_dufu_gone
  -> ch5_leave
@elif flag.c5_song
  小满: 他往金光门去了。走，送送他。
@elif flag.c5_dawn
  小满: 他天没亮就上去了，在断墙那边坐着。你去看看他。
@elif flag.c5_cold
  : 她抱着小豆，一下一下搓她的脚，没有停。
  小满: ……师父。
@elif flag.c5_read
  -> ch5_xiaoman_day
@elif flag.c5_letters
  -> ch5_read
@elif !flag.c5_met_dufu
  小满: 杜先生天一亮就出去。你出去往断墙那边找。
  小满: 头发全白的那个。
  @wait 800
  小满: ……你找黑头发的，会找不着。
@else
  小满: 送信的老卒姓胡。他死前把信袋藏在了坊墙根。
  小满: 巡街的两炷香走一趟。你蹲着走，草比你高。
@end

## ch5_xiaoman_meet
@cam cellar near
@goto me cellar+0,0,1.35 face=cellar
@act me pickup 1.4 &
@wait 900
: 一块石板，底下是黑的。我刚弯下腰，脖子上就凉了一下。
@wait 900
小满的声音: 手。举起来。
@act me startle hold=.35 &
: 我把手举起来。那把刀很稳。
小满的声音: 转过来。慢点。
@show xiaoman
@warp xiaoman cellar
@goto me cellar+0,0,1.25 now face=cellar
@prop kn at xiaoman/R model=knife scale=1.2
@act xiaoman give hold=.36 &
@face player xiaoman
@face xiaoman player
@cam xiaoman mid
@act me startle hold=.35 &
@wait 2500
@cam xiaoman~me hands
: 是个二十来岁的女子，袖子挽到胳膊肘，手指头是灰的。
: 刀没有放下来。她看我的脸，看了左边，又看右边。
@wait 2200
@cam xiaoman close
小满: ……师父。
@wait 1500
小满: 你怎么还是这个样子。
@rest me
? “你长高了。”
  @heart qing 1
  @bond xiaoman 6
  小满: 废话。十四年了。
  @wait 900
  @rest xiaoman
  @act xiaoman dust 1.1
  @act xiaoman dust 1.2 &
  @wait 600
  @prop kn off
  : 她把刀插回腰里，插了两次才插进去。
? “先把刀放下。”
  @heart hao 1
  @bond xiaoman 4
  小满: 你先说，我十岁那年一盏灯卖多少钱。
  我: 八文。不还价。
  @wait 1500
  @rest xiaoman
  @prop kn off
  : 刀放下了。
  小满: ……后来涨到九文了。
? 什么也说不出来
  @heart jing 1
  @bond xiaoman 6
  @rest xiaoman
  @prop kn off
  @goto xiaoman me d=.62
  @cam xiaoman~me near
  @act xiaoman pat 1.8 at=me
  : 她等了一会儿，把刀收了，拿袖子在我脸上抹了一把。
  小满: 你脸上有灰。
  : 她袖子上的灰更多。
@prop kn off
@rest xiaoman
@act xiaoman beckon 1.6 &
小满: 下来。别站在亮处。
@fade black 700
@warp xiaoman cellar_a
@player cellar_b
@set c5_met_xiaoman
@fade clear 900
@cam cellar_a wide
: 地窖不大。原先是藏酒的。靠墙码着六口木箱，箱子前头挤着一排眼睛。
@show kid1
@show kid2
@show ajiu
@show shitou
@prop babe at cellar_e+0,.3,.3
@act xiaoman beckon 1.6 &
小满: 都出来吧。这是我师父。
@wait 700
: 十三个孩子。最大的不过十一二，最小的被人抱着，裹在一面旧酒旗里。
@cam shitou mid
@act shitou point 1.4 at=me &
石头: 你不是说你师父很老了吗？
@cam xiaoman mid
小满: 我说的是，早该很老了。
: 她说这话的时候没有看我，在数箱子。
@wait 900
: 箱盖上写着字，每口箱子一张签。字是简体的。
> 整个长安，从前只有我一个人这么写字。
? “箱子里是什么？”
  -> ch5_boxes
? “这些孩子——”
  @heart qing 1
  @cam xiaoman near
  小满: 捡的。
  @wait 900
  小满: 一开始就捡了一个。后来他们自己会找。
  小满: 你自己看吧。别碰箱子。
  @wait 700
  小满: ……算了，你碰吧。
@prop babe off
@music ruin
@cam free

## ch5_boxes
@set c5_boxes
@cam cellar_a mid
小满: 诗。
小满: 酒肆墙上的，庙里的，人家搬家扔了的。李学士落在店里的，有大半箱。
小满: 起先抄来练字。后来卖灯不挣钱了，就光抄。
@if flag.my_verse && flag.c2_duel
  @act xiaoman pickup 1.4 &
  小满: 这句也是酒肆墙上的。“{verse}”。落款就两个字，“小友”。
  我: ……这墙还在吗？
  小满: 墙没了。我去的时候只剩半截，我是蹲在瓦堆上抄的。
  @cam me near
  @wait 700
  小满: 你认得这个人？
  我: 认得。写得一般。
  @cam xiaoman near
  小满: 我倒喜欢。孩子们学写字，头一句抄的就是它。
  @novel 小满从箱子里翻出一张纸，上面是一句无名氏的诗：“{verse}”。那是十四年前我在酒肆里跟贺知章斗诗，随口写的。墙已经没了。十三个孩子学写字，头一句抄的就是它。
@end
@goto me xiaoman d=.95
@act xiaoman pickup 1.6 &
@wait 750
@prop s1 at xiaoman/R model=draft
@wait 800
@cam xiaoman~me hands
@act xiaoman give 1.4 &
@wait 500
@act me take 1.3 &
@prop s1 to me/R 260 arc=.05
@wait 500
: 纸裁得整整齐齐，订线用的是灯笼上的麻绳。
@cam xiaoman near
小满: 有位老先生翻过两页，说我写的全是[[俗字|c_suzi]]。
小满: 说“难”字不能这么写，“万”字也不能。
小满: 我说我师父就这么写。
我: 他怎么说？
@act xiaoman shake 1.3 &
小满: 说我师父是个白字先生。
@wait 800
小满: 我把他请出去了。饭还是让他吃完的。
@bond xiaoman 4
@wait 700
@prop s1 to xiaoman/L 400 arc=.1
@act xiaoman pat 1.4 &
@cam xiaoman~me mid
小满: 这几箱东西，城里现在就剩我这儿有。你别拿那种眼神看我，我知道不能吃。
小满: 炭也快没了。
@quote 小满: 我说我师父就这么写。
@novel 小满二十四岁了。她在旧酒窖里藏了十三个孩子和六箱诗。她的字是跟我学的，一个老先生骂她写的全是俗字，她说，我师父就这么写。我看着那些箱签，横平竖直，每一笔都比我写得好。我一直在修别人留下来的东西，头一回看见有人替我留。
@prop s1 off
小满: 墙角那个位子是杜先生的。他白天要出去走，不听劝。
我: 哪个杜先生？
小满: 杜甫。写诗的，没什么名气。
@wait 1000
小满: 你认识？
? “认识。”
  小满: 那你去叫他回来。他那双鞋，走不了几步了。
? “他欠了谁的账没有？”
  @heart qi 1
  小满: 他？他还替别人记着呢。
  小满: 去叫他回来吧。那双鞋走不了几步了。
@music ruin
@cam free

// ---------- 杜甫 ----------
## ch5_dufu
@if flag.c5_dufu_gone
  : 他已经走远了。
@elif flag.c5_song
  -> ch5_gate
@elif flag.c5_dawn
  -> ch5_dawn
@elif flag.c5_cold
  : 他的手还伸在那盆灰上。
  杜甫: 贾兄，那孩子几岁？
  我: 小满说，三岁。
  @wait 1500
  @cam dufu near
  @act dufu dust 1.3 &
  @wait 900
  @prop qt at dufu/R model=cape
  @goto dufu cellar_a+.9,0,.2
  @act dufu give 1.4 at=xiaoman &
  @wait 500
  @prop qt to babe+0,.02,0 400 arc=.1
  : 他里头只剩一件单的。
  @goto dufu cellar_c face=cellar_a+.3,0,1.6 now
  @pose dufu sit
  @prop qt off
@elif flag.c5_read
  -> ch5_dufu_day
@elif flag.c5_letters
  -> ch5_read
@elif !flag.c5_met_dufu
  -> ch5_dufu_meet
@else
  杜甫: 贾兄，草里走。别走石板，石板有声。
  @if !flag.c5_dufu_wait
    @set c5_dufu_wait
    杜甫: 若是没有我的，也不要紧。
    @wait 900
    杜甫: 你先回来。
  @end
@end

## ch5_dufu_meet
@cam dufu wide
: 断墙底下坐着一个老人，膝上摊着个本子。风把他的白头发吹到前面，他用手按住，按不住。
@wait 2000
@act dufu think 1.8 &
@fx dust dufu+0,1.1,.2 .3
> 我数过日子。他四十六。
@cam dufu mid
@goto cat dufu+-1.1,0,.6 &
@goto me dufu+.25,0,1.5 face=dufu
@cam dufu~me mid
@look dufu me+0,-1.4,0
: 我走近了。他没有抬头，先看见我的鞋。
@wait 1800
杜甫: ……系得好好的。
@wait 1200
@face dufu player
@look dufu none
@cam dufu near
杜甫|smile: 贾兄。
@wait 1500
@cam dufu~me mid
@pose dufu idle
@act dufu bow .9 &
@wait 500
@goto me dufu d=.8
@act me pat 1.2 at=dufu &
@wait 350
@pose dufu sit
@pose player kneel
: 他的鞋是麻编的。左脚前头开了口，用草绳扎着。
? “你的鞋。”
  @heart qing 1
  @bond dufu 6
  杜甫: 啊。这双好，凉快。
? “你在记什么？”
  @heart jing 1
  @bond dufu 5
  杜甫: 从前的毛病。
? “杜二，酒账结了没有？”
  @heart hao 1
  @bond dufu 5
  @act dufu laugh 1.2
  @act dufu cough 2 &
  : 他愣了一下，笑了，笑着笑着咳起来。
  杜甫: 没有。三坛。他还欠我三坛。
@wait 1000
@cam bkD near
@act me pickup 1.4 &
@wait 700
@fx dust bkD .15
: 我看了看他的本子。前头是人名。我翻到后头，后头也是人名。
@cam dufu near
@act dufu point 1.6 at=lantern &
杜甫: 这条街，从前四十七户。
杜甫: 我一户一户问过去。陈家的往南走了，有人看见。卖饼的郑三，在井边。
杜甫: 二十三户问着了。还有二十四户。
@wait 1500
@if flag.truth=='told'
  > 他会一个一个地算。李白说过的。
@else
  > 他还是在记账。
@end
@set c5_met_dufu
@novel 杜甫坐在断墙底下，头发全白了。他四十六岁。他没有认我的脸，先认了我的鞋带，说，系得好好的。他膝上还是一个本子，从前正着记酒账，倒过来记李白的话，现在两头都是人名。那条街原来有四十七户，他问着了二十三户。
? “回地窖吧。小满叫你。”
  @cam dufu~me near
  杜甫: 我还等一样东西。
? 陪他坐一会儿
  @heart jing 1
  @bond dufu 3
  @wait 2500
  @sfx crow
  @act dufu startle 1.2 &
  @prop bkD off
  @prop bk2 at dufu/L model=book
  : 他一哆嗦，合上了本子。
  @wait 1000
  杜甫: ……没事。是鸟。
  杜甫: 我还等一样东西。
杜甫: 去年八月，我给家里寄过一封信。在[[鄜州|c_dufu_captive]]，妻子，还有四个孩子。
杜甫: 七个月了。
杜甫: 有个姓胡的老卒，专替人偷着带信。他前几日没了。都说他把信袋藏在西边坊墙根。
@pose dufu idle
@wait 500
@act me pat 1.4 at=dufu &
@wait 500
@pose dufu sit
@cam me near
我: 你坐着，我去。
杜甫: 巡街的是范阳兵，见了人就搜。贾兄——
我: 我走路太快，都这么说。总算用得上了。
@prop bk2 off
@pose player idle
@cam free

// ---------- 取信 ----------
## ch5_letter
@if flag.c5_letters
  : 坊墙根下一个空洞。我把土填回去了，踩平。
@elif !flag.c5_met_dufu
  : 墙根的砖有几块是松的。远处有甲片碰撞的声音，我没有多留。
@else
  : 前头就是坊墙。天没大亮，街口有火把，三个，走得很慢。
  ? 弯下腰，进草里
    @act me crouch 1
    -> ch5_stealth
  ? 再等等
    : 我退回墙角。
@end

## ch5_stealth
@mode stealth_ruin
@time day
@if result=='caught'
  -> ch5_caught
@else
  -> ch5_uncaught
@end

## ch5_uncaught
@set c5_letters
@item letters 17
@image jiashu
@cam letter mid
@goto me letter face=letter+0,0,1
@prop lb at letter+0,.35,.75 model=letterbag
@cam me side
@act me take 1.4 at=lb &
@wait 550
@prop lb to me/R 260 arc=.04
@fx dust me+0,.4,.6 .5
@wait 700
: 砖后头是个布袋，拿油纸裹了三层。
@cam me near
@act me hug hold=.45 &
: 我没敢当场数。抱在怀里，沉甸甸的，走了一路，怀里慢慢地热了。
@novel 信袋藏在坊墙的第三块松砖后头，油纸裹了三层。巡街的火把从草尖上过去的时候，我趴在土里，闻见草根的味道。我想这个姓胡的老卒是个很讲究的人，包得比我们库房还好。
@rest me
@prop lb off
@cam free

## ch5_caught
@set c5_letters
@set c5_caught
@item letters 9
@image jiashu
@fade black 500
@wait 800
@player letter
@show soldier letter_s
@goto me letter+0,0,.3 now face=soldier
@goto soldier me d=1.05 now
@prop lb at letter+.35,.02,.75 model=letterbag
@prop l1 at letter+.1,.02,.9 model=letter rot=30
@prop l2 at letter+-.25,.02,.6 model=letter rot=80
@prop l3 at letter+-.1,.02,1.1 model=letter rot=140
@prop to at soldier/L model=stick
@fx spark soldier/L .5
@fade clear 900
@cam letter near
@cam soldier~me near
@act soldier scold 1.4 &
@act me stumble 1.4 &
: 我被人拎着领子拽出草丛。布袋掉在地上，散了。
@act soldier pickup 1.6 &
@wait 750
@prop l1 to soldier/R 260
叛军军士: 什么东西？
我: 信。家信。
: 他拿起一封，对着火把看。看反了。然后他把它凑到火上。
@act soldier think 1.4 &
@wait 900
@prop l1 to soldier/L 300 arc=.05
@fx spark soldier/L 1.6
@prop l1 off
@sfx paint
@wait 1500
@prop l2 to soldier/L 500 arc=.4
@fx spark soldier/L 1.6
@prop l2 off
@wait 300
: 一封。又一封。烧到第八封，另一个兵说了句什么。
守街的兵: ……头儿，走吧。都是娘啊儿的。
@wait 1200
@goto soldier letter_s+0,0,-9 &
@wait 600
@prop to off
@cam me side
@act me kneel 3.4 &
@wait 900
@prop l3 to me/R 300 arc=.05
@prop lb to me/L 400 arc=.05
@wait 700
: 剩下九封。
@hide soldier
@cam l3 near
@fx ink letter+.1,.02,1 .15
: 灰里有半个字，是个“安”。
@novel 我被抓住了。那个军士把信一封一封凑到火把上，他不识字，拿倒了看，烧到第八封才嫌没意思。我跪在地上捡，剩下九封。我想记住那八封是写给谁的，可我一个名字也没来得及看见。
@prop l3 off
@prop lb off
@cam free

// ---------- 读信 ----------
## ch5_read
@set c5_read
@fade black 600
@player cellar_b
@warp dufu cellar_c
@warp xiaoman cellar_a
@pose dufu sit
@pose player sit
@goto me dufu+-1.05,0,.35 now face=dufu
@prop v0 at dufu+0,.04,.75 model=letter
@prop v1 at dufu+.16,.03,.7 model=letter rot=20
@prop v2 at dufu+-.17,.03,.72 model=letter rot=-14
@prop v3 at dufu+.3,.03,.85 model=letter rot=50
@prop v4 at dufu+-.32,.03,.88 model=letter rot=-35
@fade clear 900
@cam me~dufu mid
@act me pickup 1.6 &
: 我把信摊在箱盖上。孩子们都不说话。
@cam dufu hands
@act dufu dust 1.8 &
: 杜甫没有伸手。他先把手擦了擦。
@if flag.c5_caught
  我: 原来有十七封。叫他们烧了八封。
  @wait 1500
  杜甫: 你人回来了。
  : 他说完，低头去看那九封。
@end
@wait 1200
@prop vv at dufu/R model=letter
@act dufu pickup 1
@act dufu pickup 1 &
@prop vv to dufu/L 300 arc=.05
@wait 500
: 翻得很快，只看封皮。翻完，码齐，又从头翻了一遍。
@wait 2500
@prop vv to dufu/R 500 arc=.02
@tremble dufu .035
@act dufu think 4 &
: 这一遍很慢。
@wait 2000
@tremble dufu none
@prop vv to dufu+0,.05,.72 600 arc=.02 &
@cam dufu near
杜甫: 没有。
? “也许还有别的信袋。”
  @bond dufu 3
  @heart qing 1
  杜甫: 嗯。也许。
? 把手放在他背上
  @bond dufu 5
  @heart jing 1
  @goto me dufu+-.62,0,.05 face=dufu
  @cam me~dufu near
  @pose player kneel
  @act me pat 1.8 at=dufu &
  : 隔着衣服，全是骨头。
? “烧掉的那些里，说不定有。” {if flag.c5_caught}
  @heart hao 1
  @wait 1500
  杜甫: 也说不定没有。
  杜甫: 贾兄，这样很好。两样都说得通。
@wait 1500
杜甫: 没有信，就是没有坏消息。
@wait 900
杜甫: 有时候夜里听见人敲门，[[我倒怕是信来了|c_fanwei]]。
@wait 2000
@prop v0 to dufu/R 500 arc=.03
@cam dufu mid
@act dufu think 6 &
杜甫|serious: 来，念信。有认得的，应一声。
@cam cellar_a wide
: 他一封一封地念名字。念到第六个，后头有人动了一下。
@act shitou startle .9 &
杜甫: “永兴坊西巷，石二郎家。”
@cam shitou near
@pose shitou idle
石头: ……我爹。
@wait 1500
@cam dufu near
杜甫: “吾儿石头。爹在潼关，饭管饱。鞋收到了，稍大，垫了草正好。”
杜甫: “你娘的腰，叫她别挑水，你挑。过年爹就回来。”
@tremble dufu .05
@cam dufu hands
: 他念到末尾，停了一下。
杜甫: “天宝十五载五月。”
@tremble dufu none
@wait 3000
> [[潼关|c_tongguan]]是那年六月丢的。
@look me xiaoman
@look xiaoman xiaoman+0,-1,.6
@cam xiaoman near
@wait 1400
@look me none
@look xiaoman none
@goto shitou dufu d=.85
@cam shitou~dufu near
石头: 他说过年回来。
@wait 1800
杜甫: 是这么写的。
@wait 1500
@act dufu give 1.4 at=shitou &
@wait 500
@act shitou take 1.3 &
@prop v0 to shitou/R 260 arc=.03
@wait 600
@cam shitou near
@act shitou think 1.6
@act shitou dust 1.4 &
@wait 700
@prop v0 off
: 他看不懂，横着竖着看了半天，折起来塞进了衣服最里面。
石头: 先生，“鞋”字是哪个？
@prop v1 to dufu/L 300 arc=.05
@cam shitou~dufu near
@act dufu point 1.8 at=shitou &
@quote 杜甫: 没有信，就是没有坏消息。
@novel 信里没有一封是给杜甫的。他翻了两遍，第二遍很慢。他说没有信，就是没有坏消息。然后他坐直了，把别人的信一封一封念给孩子们听。有一封是给石头的，他爹从潼关写来，说饭管饱，说过年回来，落款是天宝十五载五月。地窖里认得字的三个人都知道潼关是六月丢的。谁也没有说。石头问，“鞋”字是哪一个，杜甫指给他看。
@wait 1500
@goto shitou cellar_g &
@pose shitou sit
@cam xiaoman near
小满: 这样一封信，昨天有人出一匹绢。
我: 买谁的？
小满: 谁的都行。她儿子两年没消息了，叫我照着口气写一封。
@if flag.granny_letter
  @wait 900
  > 庐山脚下那个阿婆。我也写过一封。
  我: 你写了？
@else
  我: 你写了？
@end
小满: 写了。没收绢。
@wait 1200
杜甫: 写了什么？
小满: 饭管饱。鞋收到了。
@wait 2500
@if !flag.c5_dusk_hint
  @set c5_dusk_hint
  小满: 天黑还有一阵。夜里要倒春寒，我看云就知道。
  小满: 炭只剩底下一层了。你们有什么事，趁亮去办。
@end
@pose player idle
@prop v0 off
@prop v1 off
@prop v2 off
@prop v3 off
@prop v4 off
@prop vv off
@cam free

// ---------- 白天：自由活动 ----------
## ch5_xiaoman_day
@if flag.c5_lantern_seen && !flag.c5_lantern_ok
  -> ch5_lantern_ask
@end
@if flag.c5_poem_written && !flag.ningbi
  -> ch5_ningbi_plan
@end
@if !flag.c5_xm1
  @set c5_xm1
  小满: 师父，灯会那晚我走到半路，又提着灯回去找你。坊门都关了。
  @wait 1200
  小满: 后来我想明白了。你这个人不是走了，是还没到。
  @if flag.xiaoman_word=='人'
    小满: “人”字我拿来教他们。一撇一捺，好写。他们都是从这个字学起的。
  @elif flag.xiaoman_word=='月'
    小满: “月”字我教给他们了。底下待久了，忘了长什么样，就写一个看看。
  @elif flag.xiaoman_word=='家'
    小满: “家”字我没教他们。
    @wait 900
    小满: 有个孩子自己学会了。
  @end
  @bond xiaoman 4
@elif !flag.c5_xm2
  @set c5_xm2
  ? “你怕黑，还住地窖？”
    小满: 谁怕黑了。
    @wait 900
    @cam xiaoman hands
    @act xiaoman pickup 1.4 &
    : 她把灯芯往上拨了一点点。
    小满: ……他们怕。我不能也怕。总得有个人不怕，轮到我了。
    @bond xiaoman 4
  ? “这些诗，你最喜欢哪首？”
    小满: 贺监那首，回家，小孩子不认识他。短，好卖。
    @wait 700
    小满: 李学士的也好。就是费纸。
    @bond xiaoman 3
@end
小满: 准备好了就下来，我把石板盖上。盖上就不能再开了。
? “好，盖上吧。”
  -> ch5_night
? “我再出去一趟。”
  小满: 天黑前回来。
  @if !item.charcoal && !flag.lantern_wood
    小满: ……看见能烧的，捎一点。
  @end

## ch5_dufu_day
@if flag.c5_poem_written && !flag.ningbi
  -> ch5_ningbi_plan
@end
@if !flag.c5_df1
  @set c5_df1
  @cam dufu near
  杜甫: 贾兄。你还是从前那个样子。
  杜甫: 我想过，你大概是走另一条路的。跟我们只在路口碰见。
  @wait 1200
  @if flag.truth=='told'
    杜甫: 石门那天早上，太白兄同我说了句怪话。他说，子美，十年后别住在长安。
    杜甫|smile: 我当他说的是房钱。
    @wait 1500
  @end
  杜甫: 那年你就知道。是不是？
  ? “……是。”
    @bond dufu 6
    @heart hao 1
    @wait 2500
    : 我等着他问我，为什么不说。
    @wait 1500
    杜甫: 难为你了。
    @novel 杜甫问我，那年在嵩山，你就知道，是不是？我说是。我等着他问为什么不说。他想了一会儿，说，难为你了。
  ? 不答
    @bond dufu 5
    @heart jing 1
    @wait 2500
    @if flag.one_more_day
      杜甫: 那天你叫我们再吃一条羊腿的样子，我还记得。
    @end
    杜甫: 难为你了。
    @novel 杜甫问我，那年在嵩山，你就知道，是不是？我没有回答。他想了一会儿，说，难为你了。
  @cam free
@elif !flag.c5_df2
  @set c5_df2
  杜甫: 有太白兄的消息没有？
  我: 没有。
  杜甫: 有人说他在庐山。有人说他跟了永王的船。
  @wait 1000
  杜甫: 他若在船上，一定站在船头。也不想想，船头风大。
  @if flag.dufu_draft
    @look dufu me+0,-.5,0
    @act me dust 1.2 &
    : 他看了看我放诗稿的口袋。
    杜甫: 那张，还没给他？
    我: 还没见着。
    杜甫: 不急。他还热闹着呢。
    @look dufu none
    @bond dufu 3
  @end
@else
  @cam dufu hands
  @prop st at dufu/R model=stick
  @act dufu write 3 &
  @wait 900
  : 他在教石头写“鞋”字。一笔一笔地，用木棍，写在土上。
  : 石头写错了。杜甫看了看，没有改。
  @prop st off
  @cam free
@end

// ---------- 环境热点 / 支线 ----------
## ch5_lantern
@if flag.lantern_wood
  : 灯楼矮了一截。剩下的，还站着。
@elif flag.c5_night
  : 天还没亮透，架子是黑的。
@elif flag.c5_lantern_ok
  @cam lantern low
  @prop kn at me/R model=knife
  @cam me side
  @act me push 2 at=lantern &
  @wait 1000
  @fx dust me+0,1,.6 .5
  : 我拿小满的刀去撬榫头。
  > 榫卯。这个我会。修了这么多年书，没想到用在这儿。
  @prop kn off
  @prop tb at me+0,1.2,.55 model=timber
  @prop tb to me+.1,.05,.75 380 arc=.02
  @fx dust me+.1,.1,.75 .8
  @act me pickup 1.6 &
  : 木头里面没有烧透，还是黄的。我拆下来七根，捆好。
  @wait 1000
  : 最后一根是最底下那层的。左边数第三个位置，钉着一只铁钩，钩子上还缠着半截红绳。
  @prop tb to me/L 400 arc=.05
  @act me pointup 1.6 &
  @wait 900
  @set lantern_wood
  @novel 我拆了灯楼。上元夜它有二十丈高，挂着五万盏灯，其中一盏上的字是我徒弟写的。外面烧成了炭，里头的木头还是黄的。我顺着榫头一根一根往下卸，每一根我都看了看，是谁做的，做得真好。
  @prop tb off
  @cam free
@else
  @if !flag.c5_lantern_seen
    @set c5_lantern_seen
    @cam lantern low
    : 我仰头看了一会儿。那年上元，二十丈高，五万盏灯。
    : 主梁烧成了炭，斜撑里头还是好木头。
    @wait 900
    > 拆得下来的。我看得出从哪儿下手。
    > ……先问问小满。
    @cam free
  @else
    : 风从架子中间穿过去。先问问小满。
  @end
@end

## ch5_lantern_ask
@set c5_lantern_ok
我: 灯楼上的木头，拆几根下来，能烧一夜。
@wait 2500
@cam xiaoman hands
@prop st at xiaoman+0,.2,.42 model=sheet
: 她没有马上说话。她手上在订纸，一针，又一针。
@cam xiaoman near
小满: 我那盏灯，挂在最底下一层。
@wait 1500
小满: ……左边数第三个。五万盏里头，就我那盏戳破了个洞。
@wait 1500
? “那就不拆了。”
  @heart qing 1
  @bond xiaoman 5
  小满: 拆。
  @wait 900
? 等她自己说
  @heart jing 1
  @bond xiaoman 5
  @wait 2000
小满: 它本来就是拿来亮的。
@prop st off
@goto me xiaoman d=.9
@prop kn at xiaoman/R model=knife
@cam xiaoman~me hands
@act xiaoman give 1.4 &
@wait 500
@act me take 1.3 &
@prop kn to me/R 260 arc=.03
@wait 700
: 刀柄朝着我。
@prop kn off
@cam free

## ch5_charcoal
@if item.charcoal
  : 瓦堆上一个浅坑。猫已经不在了。
@elif flag.c5_night
  : 瓦堆上落了一层霜。
@elif !flag.c5_charcoal_seen
  @set c5_charcoal_seen
  @goto cat charcoal+0,.1,.8 face=me &
  @cam cat mid
  : 酒肆塌了。瓦堆上蹲着那只猫，我过来，它不走。
  : 从前胡姬站在这儿，一个人能端八只碗。
  @cam free
@else
  @cam charcoal near
  @goto cat charcoal+0,.1,.8 &
  @act cat eat 2 &
  : 猫还蹲在老地方，低头闻一条瓦缝。
  ? 蹲下来，扒开瓦片
    @wait 1500
    @goto me charcoal+0,0,1.5 face=charcoal
    @cam me side
    @act me kneel 4 &
    @wait 500
    @fx dust me+0,.1,.6 .8
    @wait 800
    @fx dust me+0,.1,.6 1
    @wait 800
    @prop bs at me+0,.02,.75 model=basket
    @fx dust me+0,.1,.6 .6
    : 我扒了很久，指甲劈了一个。底下是酒肆的灶间，灶台压塌了，灶台后头斜着一只篓。
    : 半篓炭。一点没烧着。
    @wait 1200
    @cam bs near
    : 篓子上挂着块木牌，记的是酒账。头一行：“贺监，金龟一只，不找。”
    @wait 1000
    > 老头。这回算你请的。
    @act me pickup 1.5 &
    @wait 700
    @cam me near
    @prop bs to me/L 400 arc=.05
    @act me hug 1.4
    @prop bs off
    @item charcoal 1
    @heart qi 1
    @novel 猫蹲在酒肆的瓦堆上不肯走，我扒开瓦片，找到了半篓炭，整整齐齐，一点没烧着。篓子上还挂着酒账，头一行记着贺知章的金龟。他过世十三年了。我抱着那篓炭往回走，抱得像偷来的。
  ? 不打扰它
    : 它看了我一眼，又低下头去闻。
  @cam free
@end

## ch5_h_stage
@if !flag.c5_h_stage
  @set c5_h_stage
  : 胡旋台。台面上长了草，草当中有一圈秃的，踩得发亮。
  > 有人在这儿转过圈。不久以前。小孩的脚印。
@else
  : 风把草叶吹得团团转，转两圈，停了。
@end

## ch5_h_garden
@if !flag.c5_h_garden
  @set c5_h_garden
  : 李白住过的院子，墙倒了一面。石桌还在，石桌上有只杯子，积着雨水。
  @act me kneel 1.8 &
  @cam me side
  : 我低头看，里头有我，后头是天。
  @cam free
  @if flag.c5_met_xiaoman
    > “独酌无相亲”。这回是真的。
  @end
@else
  : 杯子里落进来一片花瓣，在我脸上的位置。
@end

## ch5_h_drum
@if !flag.c5_h_drum
  @set c5_h_drum
  : 鼓楼上没有鼓了。鼓皮被人割走，剩一个木圈，天从圈里漏下来。
  : 晚上不再有人催你回家。
@else
  : 乌鸦在木圈里做了窝。
@end

## ch5_h_canal
: 渠水还在流。水不管这些。
@if flag.c5_read
  @act me crouch 1.6 &
  : 有人在岸边插了一排小木片，每片上写着一个名字。墨是新的，字很小，写得很用力。
@end

## ch5_h_market
@if !flag.c5_h_market
  @set c5_h_market
  : 墙上贴着大燕的告示，说市面照常，百姓安居。底下一个人也没有。
  : 有个孩子拿炭在告示上画了一只乌龟。乌龟头上戴着官帽，画得很有想法。
@else
  : 乌龟旁边又多了一只小的。
@end

## ch5_h_wall
: 两个院子中间的那堵墙，塌得只剩半人高。
@if flag.silence=='mediated'
  @wait 1200
  : 那年墙这边是琴，那边是笛。现在站着就能看过去。
  > 当时要是这么矮，他们俩就见着了。
@elif flag.silence=='asked'
  > 我替他们俩传过两句话。都说不熟。
@else
  : 墙头上开了一排小黄花。
@end

## ch5_got_chuncao
: 草长得很好。没有人踩，没有车轧，春天一点没耽误。
@wait 1200
> 我从来没有这么怕过一样绿的东西。

## ch5_got_hanya
: 它歪着头看我，跳了一步，又看我。大概是很久没见过站着不跑的人了。

## ch5_got_fenghuo
: 西边天上一道烟，直的。过了一会儿，更西边又起了一道。
> 天天都有。小满说，哪天要是没有了，才要怕。

## ch5_got_luohua
: 从前有人为了这一丛牡丹，把半条街堵了三天。今年它照样开了，开给一面断墙看。
@wait 1500
: 我看了一会儿，花瓣就掉了一片。没有风。
@heart qing 1

// ---------- 支线：阿九的哨子 ----------
## ch5_ajiu
@if flag.c5_whistle_given
  @if flag.c5_night
    : 他睡着了，哨子还含在嘴里，一呼一吸，有很轻的声音。
  @else
    @prop wh at ajiu/R model=whistle scale=1.4
    @cam ajiu near
    @act ajiu pointup 1.3
    @act ajiu dust 1 &
    : 他把哨子举起来给我看，又藏回去。
    @prop wh off
    @cam free
  @end
@elif item.whistle
  @set c5_whistle_given
  @item whistle -1
  @cam ajiu near
  @prop wh at me/R model=whistle scale=1.4
  @goto me ajiu d=.75
  @pose player kneel
  @cam me~ajiu hands
  @act me give 1.4 at=ajiu &
  @wait 500
  @act ajiu take 1.3 &
  @prop wh to ajiu/R 260 arc=.02
  @wait 700
  @wait 1800
  @cam ajiu near
  @act ajiu dust 1.8
  @act ajiu drink 2.2 &
  @look ajiu xiaoman
  : 他放到嘴边，没有吹，看了看小满。
  小满: 夜里不能吹。
  @look ajiu none
  @act ajiu nod 1.1
  : 他点点头，把哨子含在嘴里。就那么含着。
  @bond xiaoman 6
  @heart qing 1
  @prop wh off
  @pose player idle
  @cam free
@elif !flag.c5_whistle_side
  @set c5_whistle_side
  : 一个瘦小的男孩，缩在箱子缝里。我跟他说话，他看着我的嘴。
  小满: 阿九。来的那天就不说话。不是哑巴，我听见过他说梦话。
  石头: 他从前有个泥哨子，会学鸟叫。跑的时候掉在庙里了。
@else
  @act ajiu drink 2 &
  : 他两只手拢在嘴边，像捧着个东西。手里是空的。
@end

## ch5_temple
@if flag.c5_whistle_side && !flag.c5_whistle_found
  @set c5_whistle_found
  : 佛像倒了一半，脸朝着门。供桌底下有很多小鞋印。
  @cam me side
  @act me reach 1.8 &
  @wait 900
  @fx dust me+0,.1,.6 .6
  : 我趴下去摸。灰，碎瓦，一只空碗。
  @prop wh at temple+0,.05,.6 model=whistle scale=1.4
  @act me reach 2 at=wh &
  @wait 1050
  @prop wh to me/R 260 arc=.02
  @wait 800
  @cam me close
  @act me think 1.6 &
  @wait 1200
  : 最里头有个硬东西。泥捏的，一只小鸟，尾巴上一个孔。
  @prop wh off
  @cam free
  @item whistle 1
@elif flag.c5_whistle_found
  @act me take 1.3 &
  : 供桌上那只空碗，我放正了。
@else
  : 庙门没了。佛像倒了一半，还在笑。
  @if flag.c3_met_wang
    > 从前王维在这儿坐过，坐得跟它差不多端正。
  @end
@end

// ---------- 支线：幽州的信 ----------
## ch5_soldier
@if flag.c5_soldier
  守街的兵: 先生快走。换班的那个，脾气不好。
@else
  @cam soldier mid
  : 街口站着个兵，铁甲大了一圈，拿草绳在腰里勒着。看脸，十六七岁。
  @wait 900
  @cam soldier mid
  @face soldier me
  @act soldier draw .7
  @act soldier dust .9 &
  : 他也看见我了。
  @if flag.c5_caught
    守街的兵: ……是你。那天的信，不是我烧的。
    @wait 900
  @end
  守街的兵: 你会写字？
  @cam soldier near
  ? “会。”
    -> ch5_soldier_write
  ? 摇头，走开
    @wait 900
    守街的兵: 哦。
    @goto soldier alley1+0,0,.3 face=alley1+0,0,-6
    @wait 500
    : 他把脸转过去，对着墙站好。
@end

## ch5_soldier_write
@cam soldier near
@goto me soldier d=.95
@prop pp at me/L model=sheet
@hold me brush
守街的兵: 我娘在幽州。你就写……就写我姓田，排第五。
守街的兵: 出来的时候说是去打猎。
@wait 1800
@act soldier dust 1.4 &
@cam me close
> 他是叛军。这条街上的草，是因为他们才长起来的。
> 他勒腰的草绳打的是蝴蝶结。
@cam soldier~me hands
@act me write 3 &
? 写“平安，勿念”
  @set c5_soldier safe
  @heart qing 1
  我: 写你平安，叫她别惦记。
  守街的兵: 对，对。平安。
  @wait 1000
  守街的兵: 再写一句，说我长高了。
? 问他：“你想说实话吗？”
  @set c5_soldier real
  @heart hao 1
  @wait 2200
  守街的兵: ……写，娘，我不想打猎了。
  @wait 1500
  @act me write 1.6
  @act soldier nod 1.2 &
  @wait 500
  @act me write 1 &
  @sfx brush
  : 我照着写了。他叫我念一遍，听完点点头，又叫我把那句划掉。
  @wait 900
  守街的兵: 别划太黑。
@hold me none
@cam soldier~me hands
@prop pp to me/R 200 arc=.02
@act me give 1.4 at=soldier &
@wait 500
@act soldier take 1.3 &
@prop pp to soldier/R 260 arc=.03
@wait 800
@cam soldier near
@act soldier dust 1.4 &
@wait 600
@prop pp off
守街的兵: 你这字，怎么少笔画？
我: 我师门都这么写。
守街的兵: 好。省墨。
@novel 我替一个叛军写了封家信。他十六七岁，姓田，幽州人，出门的时候别人告诉他是去打猎。他的铁甲大了一圈，拿草绳勒着。我写的时候一直在想潼关那封信，想石头他爹。写完我把笔洗了，水是黑的，跟写别的一样黑。
@cam free

// ---------- 支线：凝碧池 ----------
## ch5_peidi
@if flag.ningbi
  @if !flag.c5_pei_last
    @set c5_pei_last
    裴迪: 他在洛阳，关在庙里。我去看他，他头一句问我，竹子浇了没有。
    @wait 1200
    裴迪: 我说浇了。我哪有空浇！我跟他说，长得可好了，都快把山盖住了。
  @else
    裴迪: 等他出来，我要告诉他，那天真的是鹿。
    @if flag.c3_deer=='kept'
      > 我张了张嘴。王维替我保守了十三年，我也再守一阵。
    @end
  @end
@elif flag.c5_poem_written
  裴迪: 城门搜得严，片纸都不许带。你去跟小满姑娘商量商量。
@elif flag.c5_pei_met
  -> ch5_pei_write
@else
  -> ch5_pei_meet
@end

## ch5_pei_meet
@set c5_pei_met
@cam peidi near
: 墙角蹲着一个人，胡子拉碴，衣服上全是土。我差点走过去了。
@wait 1200
我: ……裴迪？
@goto me peidi d=1.1
@act peidi startle 1.2 &
@wait 700
@act peidi cough 1.4 &
: 他张开嘴，又马上用手捂住。
@wait 1500
: 裴迪没有说话。
> 我认识的裴迪，掉进坑里都能讲一路。
@cam peidi near
@act peidi pointup 1.5
@act peidi think 1.3
@act peidi write 1.4 &
: 他竖起两根手指，又竖起八根。指指自己的脑袋。又做了个写字的手势。
? “二十八……二十八个字？”
  @act peidi nod 1.4 &
  : 他拼命点头。
? 掏出纸笔
  @heart jing 1
  @bond wangwei 3
  @act peidi wipe 1.4 &
  : 他眼眶红了，使劲点头。
-> ch5_pei_write

## ch5_pei_write
@if item.wang_ink
  @goto me peidi d=1.1
  @pose player kneel
  @prop ik at me/R model=inkstick
  @cam me hands
  @act me give 1.4 at=peidi &
  : 辋川的那半锭。斜的那头还是斜的。
  @cam peidi near
  : 裴迪看见它，不动了。
  @wait 1500
@end
@goto me peidi d=1.1
@prop is at me+.3,.02,.3 model=inkstone
@prop ps at me+-.05,.03,.45 model=sheet
@pose player sit
@prop ik to me/R 100
@cam me hands
@act me dust 1.8
@prop ik off
@hold me brush
@act me write 40 &
@cam peidi close
: 他闭上眼睛，一个字一个字往外拿，像从怀里掏鸡蛋。
裴迪: 万，户，伤，心，生，野，烟。
@wait 1300
@cam me~peidi near
裴迪: 百，官，何，日，再，朝，天。
@wait 1300
@cam me~peidi hands
裴迪: 秋，槐，叶，落，空，宫，里。
@wait 1600
@cam peidi close
裴迪: [[凝碧池|c_ningbichi]]头……奏，管，弦。
@wait 2500
@rest me
@hold me none
@prop ps to me/L 300 arc=.05
@cam me~peidi near
@act me recite 3 &
@act peidi nod 1.2 &
: 他跟着默默地对口型。对完最后一个字，整个人往墙上一靠。
裴迪: 对。对了。没掉。
@wait 1200
裴迪: 是他的。他在洛阳，被他们关着，逼他做官。他吃了药，把嗓子弄哑了，不行，还是要他做。
裴迪: 他们在凝碧池开酒席，叫梨园的人奏乐。有个[[雷海青|c_leihaiqing]]，把琵琶砸了。
裴迪: 后来……后来摩诘兄听说了，念了这几句给我听。纸都不敢用。
裴迪: 我从洛阳一路走过来，十一天，一句话没说。我怕一张嘴，就掉了一个字。
@wait 2000
@cam peidi near
@act peidi laugh 1.8 &
裴迪|smile: 贾兄，我憋死了。
@set c5_poem_written
@item ningbi_poem 1
@bond wangwei 6
@novel 裴迪从洛阳走到长安，十一天，没有说过一句话。他脑子里装着王维的二十八个字，没有纸，怕一张嘴就掉了一个。我用王维给我的那半锭墨替他写了下来，他对着口型核了一遍，一个没少。然后他靠着墙说，贾兄，我憋死了。接着他给我讲了小半个时辰的话，全是关于那头鹿的。
裴迪: 这诗得送出去，送到凤翔。让天子知道，他人在贼营，心不在。
裴迪: 将来算账的时候，[[这二十八个字能救他的命|c_wangwei_pardon]]。
裴迪: 我出不了城，他们认得我。你想想办法。……你听我说，那鹿啊——
@prop ps off
@prop is off
@prop ik off
@pose player idle
@cam free

## ch5_ningbi_plan
@cam cellar_a mid
@goto xiaoman cellar_a+.1,0,.5 now face=cellar_a+.4,0,1.6
@goto dufu cellar_a+1,0,.7 now face=cellar_a+.4,0,1.6
@goto me cellar_a+-.8,0,1 now face=cellar_a+.3,0,.8
@pose dufu idle
@pose xiaoman idle
@prop pg at me/R model=sheet
@cam me~dufu near
@act me give 1.6 &
@look dufu pg
@look xiaoman pg
: 杜甫和小满都凑过来看。
@wait 2000
杜甫: 是摩诘的。
@wait 1200
杜甫: 我这两日就要出城，去凤翔。我带。
小满: 金光门搜身，连发髻都拆开看。前天有个人带了张药方，没回来。
@look dufu none
@look xiaoman none
? “缝进鞋底。”
  @set c5_ningbi_way sole
  @heart qing 1
  小满: 他那双鞋，本来就该补了。
  @prop pg to xiaoman/L 400 arc=.05
  @prop sh at xiaoman+0,.2,.42 model=shoe
  @pose xiaoman sit
  @cam xiaoman hands
  @act xiaoman write 2.6 &
  @wait 700
  @prop pg off
  : 她把纸折成一指宽，垫进麻鞋底，针脚走得又密又乱，跟旧的一样。
  @cam xiaoman~dufu near
  @act xiaoman give 1.4 at=dufu &
  @wait 500
  @act dufu take 1.3 &
  @prop sh to dufu/R 260 arc=.05
  杜甫: 踩着摩诘的诗走……
  小满: 你走路轻点就是了。
? “藏在灯笼骨里。”
  @set c5_ningbi_way lantern
  @heart qi 1
  @prop bb at xiaoman/L model=stick scale=.7
  @cam xiaoman hands
  @act xiaoman think 1.4
  @prop pg to xiaoman/L 400 arc=.04
  @wait 200
  @prop pg off
  @act xiaoman dust 1.4
  @prop bb off
  @prop ln at xiaoman/R model=lantern
  @act xiaoman pointup 1.8 &
  @cam xiaoman near
  : 小满挑了根竹骨，对着灯看了看，剖开，纸卷成一根签子塞进去，拿鱼胶合上。
  小满: 我扎的灯，谁也看不出来。
  小满: 他夜里赶路，正好也要一盏灯。
? “记在脑子里。”
  @set c5_ningbi_way memory
  @heart jing 1
  @prop pg to dufu/R 400 arc=.05
  @cam dufu near
  @act dufu think 2
  @cam me~dufu hands
  @act dufu give 1.4 at=me &
  @wait 500
  @act me take 1.3 &
  @prop pg to me/R 260 arc=.03
  @wait 600
  杜甫: 记住了。
  我: 一遍？
  杜甫: 从前替人记过更长的。那位还打嗝。
  @act me dust 1.4 &
  @wait 700
  @prop pg off
  : 收进怀里。墨是辋川的墨。
@prop sh off
@prop ln off
@prop pg off
@set ningbi
@item ningbi_poem -1
@bond wangwei 8
@bond dufu 2
@if flag.c5_ningbi_way=='sole'
  @novel 凝碧池那首诗，小满替我缝进了杜甫的麻鞋底。杜甫觉得踩着王维的诗走路不大恭敬，小满说，你走路轻点就是了。往后的事书上都有：两京收复，做过伪官的人一个个论罪，王维因为这二十八个字，活了下来。书上没写鞋。
@elif flag.c5_ningbi_way=='lantern'
  @novel 凝碧池那首诗，小满替我藏进了一根灯笼骨里，拿鱼胶合上，扎成一盏很普通的灯，交给杜甫赶夜路用。往后的事书上都有：两京收复，做过伪官的人一个个论罪，王维因为这二十八个字，活了下来。书上没写灯。
@else
  @novel 凝碧池那首诗，杜甫看了一遍就记住了，说从前替人记过更长的，那位还打嗝。往后的事书上都有：两京收复，做过伪官的人一个个论罪，王维因为这二十八个字，活了下来。书上没写是谁把它们从长安背到凤翔的。
@end
@goto xiaoman cellar_a now face=cellar_a+0,0,3
@pose xiaoman write
@goto dufu cellar_c now face=cellar_a+.3,0,1.6
@pose dufu sit
@cam free

// ---------- 寒夜 ----------
## ch5_night
@set c5_night
@fade black 1500
@time night
@weather snow
@music none
@player cellar_b
@pose player sit
@warp xiaoman cellar_a
@warp dufu cellar_c
@pose dufu sit
@pose xiaoman sit
@wait 1000
@call ch5_trial_cold
@prop ash at cellar_a+.3,.4,1.6
@prop babe at cellar_a+0,.3,.3 model=babe_cold
@goto me cellar_b now face=cellar_a+.3,0,1.6
@fade clear 2000
@cam cellar_a wide
: 石板盖上了。到半夜，外头下了雪。三月的雪。
@wait 1500
@cam ash near
: 炭烧完了。盆里只剩一层白灰。
@cam dufu near
@act dufu warm 4 hold &
: 杜甫还伸着两只手，对着那盆灰烤。
@cam cellar_a wide
@act ajiu warm 4 hold &
@wait 450
@act shitou warm 4 hold &
@wait 450
@act kid2 warm 4 hold &
@wait 300
@act kid1 warm 4 hold &
@wait 700
@wait 2000
石头: 先生，没有火。
杜甫: 你当它有，手就先热一点。
@wait 1200
@cam ash mid
> “[[炉存火似红|c_duixue]]”。我以前以为那是个比喻。
@wait 2000
@cam xiaoman near
@cam babe near
@act xiaoman dust 6 &
: 最小的那个叫小豆。她抖得牙齿响。小满把她裹在自己衣服里，抱着，来回搓她的脚。
@wait 2000
@rest xiaoman
@prop babe at cellar_a+0,.3,.3
@wait 1200
: 后来她不抖了。
@wait 2200
@cam xiaoman close
小满: 师父。
小满: 她不抖了。
@wait 1500
> 不抖了，不是暖和了。
@cam cellar_a mid
@look xiaoman cellar_a+3,-.6,-1.2
: 小满看着那六口箱子。她看了很久，像是头一回看清楚那是什么做的。
@wait 2500
小满: ……纸能烧。
@wait 2000
: 没有人说话。箱子离我七步远。
@look xiaoman none
@rest dufu
@rest ajiu
@rest shitou
@rest kid1
@rest kid2
@set c5_cold
@pose player idle
@cam free

## ch5_night_choice
? 把那半篓炭倒进盆里 {if item.charcoal}
  @item charcoal -1
  @set c5_fire charcoal
  -> ch5_unburned
? 把灯楼的木头架起来 {if flag.lantern_wood}
  @set c5_fire lantern
  -> ch5_unburned
? 打开箱子
  -> ch5_burn
? 再等一等，也许天就亮了 {if !flag.c5_waited}
  @set c5_waited
  @wait 3000
  @act me push 2 &
  @fx snow me+0,1.7,.5 1
  : 我掀开石板一条缝。外面是黑的，雪往里飘。离天亮还有两个时辰。
  @wait 1500
  @goto me xiaoman d=.9
  @pose player kneel
  @cam me~xiaoman hands
  @act me reach 2.4 at=babe &
  : 我把手放到小豆鼻子底下，等了很久，才有一点气。
  @wait 1500
  @pose player idle
  -> ch5_night_choice

// ---------- 烧 ----------
## ch5_burn
@set burned
@heart qing 1
@wait 1500
@goto dufu cellar_a+1.45,0,2.2 now face=cellar_a+.3,0,1.6
@prop box at cellar_a+-.75,0,.45 model=crate
@goto me cellar_a+-1.45,0,.75 now face=box
@goto xiaoman cellar_a now face=box
@cam xiaoman~me hands cut
@act me pickup hold=.5 &
@wait 700
@act xiaoman pickup hold=.5 &
@wait 700
: 小满的手按在箱盖上，没有用力，就是搁着。
@wait 2500
> 我修了这么多年纸。一片虫蛀的残页，指甲盖那么大，我能趴着补三天。
@cam me close
> 我没有烧过一张。
@wait 2000
@cam dufu near
杜甫: 等一等。
@rest me
@rest xiaoman
@prop ds at dufu/L model=bundle scale=.6
@cam dufu hands
@act dufu dust 1.8
@prop ds off
@prop d1 at dufu/R model=draft
: 一叠纸，字很小，写得很用力。
@wait 1500
@cam dufu near
杜甫: 诗是给人写的。
@wait 1200
杜甫: 先烧我的。
@wait 2000
@cam ash mid
@act dufu give 1.8 at=ash &
@wait 700
@prop d1 to ash+0,.14,0 700 arc=.03
@wait 600
@prop sk at dufu/R model=brush
@act dufu give 1.6 at=ash &
: 他没有挑。拿那支用秃了的笔杆子，把边角往里拨了拨。
@prop flame at ash+0,.05,0 scale=.4
@fx spark ash+0,.15,0 .7
@sfx fire
@wait 2500
@prop flame at ash+0,.05,0 scale=1.25
@fx spark ash+0,.2,0 1.4
@prop d1 off
@prop sk off
@cam cellar_a wide
: 火起来了。很亮。孩子们的脸一张一张从黑里浮出来。
@wait 1500
> 二十岁到四十五岁，吴越，齐赵，长安十年。年谱上这一段总写着：诗多不存。
@wait 2000
@prop flame at ash+0,.05,0 scale=.5
@cam ash near
: 一叠纸烧不了多久。
@wait 1800
@cam xiaoman near
@goto me cellar_a+-.55,0,1.35 now face=xiaoman
@act xiaoman push 1.6 at=me &
@wait 500
@prop box to cellar_a+-.35,0,.75 900 arc=0
: 小满把第三口箱子推到我面前。箱签上写着：李白。
小满: 这箱最满。纸也最干。
@cam xiaoman close
小满: 师父，你来。
@wait 1200
小满: 我抄的。我下不去手。
@wait 2000
@pose player sit
@cam me hands
@act me pickup 1.6 &
@wait 750
@prop q1 at me/R model=sheet scale=.8
@wait 700
@act me think 9 &
@cam me close
: 我拿起第一张。
> 我认得李白所有传世的诗。九百多首。这一首，我没见过。
> 第二张也没有。第三张也没有。
@wait 2500
@rest me
? 每烧一张，先念一遍给孩子们听
  @set c5_burn_how read
  @heart hao 1
  @bond xiaoman 6
  @cam me~ash:.3 near
  @act me recite 2.4
  @act me give 1.6 at=ash &
  @wait 550
  @prop q1 to ash+0,.16,0 500 arc=.06
  @fx spark ash+0,.2,0 .8
  @prop flame at ash+0,.05,0 scale=1.1
  @prop q1 at me/R model=sheet scale=.8
  @act me recite 6 &
  : 我念一张，放进去一张。念得很慢。不念完，就不放。
  @wait 1800
  @cam shitou near
  @act shitou laugh 1.8 &
  @act kid2 laugh 2 &
  : 有一首写他喝多了，骑着驴撞上县官的轿子。孩子们笑了。小豆的眼皮动了动。
  石头: 再念一个。
  @wait 1500
  : 我又念了一个。
? 不念。飞快地看，能记多少记多少
  @set c5_burn_how memorize
  @heart jing 1
  @bond xiaoman 4
  @cam me near
  @act me give 1 at=ash &
  @wait 400
  @prop q1 to ash+0,.16,0 350 arc=.06
  @fx spark ash+0,.2,0 .8
  @prop flame at ash+0,.05,0 scale=1.1
  @prop q1 at me/R model=sheet scale=.8
  @act me think .7
  @act me give 1 at=ash &
  @wait 400
  @prop q1 to ash+0,.16,0 350 arc=.06
  @fx spark ash+0,.2,0 .8
  @prop q1 at me/R model=sheet scale=.8
  @act me wipe 1.3
  @act me think 6 &
  : 我看一张，放进去一张。看，放。眼睛被烟熏得什么都看不清，还在看。
  @wait 2000
  : 到后来，新的一首进来，就把前头的一首挤掉了。
  @wait 1500
  > 我一首完整的也没有留住。
? 把纸递给小满，让她自己放
  @set c5_burn_how xiaoman
  @heart qing 1
  @bond xiaoman 8
  @cam xiaoman~me hands
  @act me give 1.4 at=xiaoman &
  @wait 500
  @act xiaoman take 1.3 &
  @prop q1 to xiaoman/R 260 arc=.03
  @wait 700
  @act xiaoman give 1.6 at=ash &
  @wait 550
  @prop q1 to ash+0,.16,0 500 arc=.06
  @fx spark ash+0,.2,0 .8
  @prop flame at ash+0,.05,0 scale=1.1
  @prop q1 at me/R model=sheet scale=.8
  : 她看我一眼，放进火里。
  @act me give 1.2 at=xiaoman &
  @wait 450
  @act xiaoman take 1.1 &
  @prop q1 to xiaoman/R 240 arc=.03
  @wait 500
  @face xiaoman ash
  : 下一张。下一张。我们俩的手都很稳。修纸的人和抄纸的人，手都很稳。
  @wait 2000
  @cam xiaoman near
  @act xiaoman think 3 &
  小满: “阳”字这儿，我写坏了，本来想重抄的。
  @wait 1500
  @face xiaoman ash
  @act xiaoman give 1.6 at=cellar_a+.3,0,1.6 &
  @cam ash mid
  @wait 600
  @prop q1 to ash+0,.16,0 700 arc=.03
  @wait 500
@wait 1800
@rest me
@prop q1 off
-> ch5_three_poems

## ch5_three_poems
@cam dufu near
@prop t1 at me/R model=sheet scale=.8
@prop t2 at me/L model=sheet scale=.8
@act me think 5 &
@cam me close
: 箱子快见底的时候，有三张是单独拿线订在一起的。
: 我看了题目，手停在半空。
@wait 2000
我: 子美。这个你看看。
@goto me dufu d=.9 now
@pose player sit
@cam me~dufu hands cut
@act me give 1.4 &
@wait 500
@act dufu take 1.3 &
@prop t1 to dufu/R 260 arc=.03
@prop t2 to dufu/L 300 arc=.03
@wait 500
@cam dufu near
@act dufu think 12 &
@tremble dufu .04
: 第一张。第二张。第三张。
@wait 3000
> 后来的人替杜甫不平了一千年。说他写了十几首诗给李白，李白回他的，[[就那么两三首|c_lidu_count]]。
@wait 2000
@cam dufu close
杜甫: ……他写我数酒坛。
@wait 1500
杜甫: 他写我数错了一个，他没有告诉我。
@wait 2500
: 他从头又看了一遍，嘴唇在动。火已经矮下去了，小豆的手刚有一点热。
@wait 2000
@rest dufu
@cam me~dufu near
? “这三张留着。”
  @bond dufu 6
  杜甫: 贾兄。
  @wait 1500
  杜甫: 她的手才热。
? 什么也不说
  @bond dufu 6
  @wait 2000
@wait 1200
@tremble dufu none
@cam dufu hands
@act dufu dust 2.2
@cam ash mid
@act dufu give 1.8 at=ash &
@wait 700
@prop t1 to ash+0,.16,0 800 arc=.03
@fx spark ash+0,.2,0 .7
@prop t1 off
@wait 900
@act dufu give 1.8 at=ash &
@wait 700
@prop t2 to ash+0,.16,0 800 arc=.03
@fx spark ash+0,.2,0 .7
@prop t2 off
@prop flame at ash+0,.05,0 scale=1.2
@wait 1200
@wait 2500
@cam dufu near
杜甫|smile: 我记下了。
@wait 1200
杜甫: 他写了，我看见了。这就行了。
@wait 3000
@cam cellar_a wide
: 火一直烧到天亮。
@wait 1500
> 李阳冰给李白编集子，序里有一句话，我背得出：
> “[[当时著述，十丧其九|c_shisangqijiu]]。”
@wait 2200
@cam ash near
> 我一直以为是战乱。
@wait 1800
> 原来是我。
@wait 2500
@if flag.truth=='half'
  > 我跟他说过：你的诗都在。
  @wait 2500
@end
@codex c_burn
@quote 杜甫: 诗是给人写的。先烧我的。
@if flag.c5_burn_how=='read'
  @novel 我烧掉了李白的诗。每一张我先念一遍，念完才放进火里。有一首写他骑驴撞了县官的轿子，孩子们都笑了。那首诗在世上被人听见过一次，听的是十三个孩子，一个写诗的，一个抄诗的，和一个修书的。
@elif flag.c5_burn_how=='memorize'
  @novel 我烧掉了李白的诗。我看一张放一张，拼命想记住，可是每记住一首，就挤掉前面一首，到最后一首完整的也没有留下。现在我有时候半夜醒来，会想起半句，坐起来找笔，就没有了。
@else
  @novel 我和小满烧掉了李白的诗。我递给她，她放进火里。那些字是她一笔一笔抄的，她抄了好些年。我们两个的手都很稳。烧到有一张，她说这儿的“阳”字写坏了，本来想重抄的。然后把它也放了进去。
@end
@novel 李白的集子有一篇序，里面说：当时著述，十丧其九。我读过很多遍，替他可惜了很多年，一直怪罪于战乱。那天夜里有一个叫小豆的孩子活了下来。早上她醒了，说饿。
@prop t1 off
@prop t2 off
@prop box off
-> ch5_to_dawn

// ---------- 不烧 ----------
## ch5_unburned
@goto dufu cellar_a+1.45,0,2.2 now face=cellar_a+.3,0,1.6
@goto me cellar_a+-.75,0,1.6 now face=cellar_a+.3,0,1.6
@bond xiaoman 6
@bond dufu 4
@if flag.c5_fire=='charcoal'
  @wait 1000
  @prop bs at me+.05,.1,.35 model=basket
  @cam me~xiaoman near
  @act me push 1.8 &
  @wait 600
  @prop bs to ash+0,.4,0 600 arc=.25
  @fx dust ash+0,.2,0 1
  @fx ink ash+0,.2,0 .4
  @wait 300
  @prop bs to cellar_a+-.6,.02,2.1 500 arc=.1
  : 黑的，沉的，哗啦一声。
  @sfx fire
  @wait 1500
  小满: ……你哪儿来的？
  我: 贺知章请的。
  @wait 1200
  @act xiaoman pickup 2.2 at=ash &
  @wait 700
  @fx breath ash+0,.15,-.2 .6
  @wait 400
  @fx spark ash+0,.2,0 1
  @prop flame at ash+0,.05,0 scale=.7
  : 她张了张嘴，低下头去吹火，吹得很用力。
@else
  @wait 1000
  @prop w1 at me/L model=timber scale=.5
  @cam me~xiaoman near
  @act me pickup 1.8 &
  @wait 700
  @prop w1 to ash+0,.08,0 500 arc=.15
  @prop w2 at ash+0,.17,0 model=timber scale=.5 rot=90
  @wait 500
  @act xiaoman give 1.6 at=ash &
  @wait 700
  @fx spark ash+0,.2,0 .5
  : 小满亲手点的。
  @sfx fire
  @wait 1800
  @prop flame at ash+0,.1,0 scale=1.1
  @fx spark ash+0,.25,0 1.2
  : 木头里头有陈年的灯油，火苗蹿起来，是黄的，暖的，带一点香。
  @wait 1200
  小满: 上元的味道。
  @wait 1500
  @cam xiaoman hands
  @act xiaoman pickup 1.4 &
  : 她把那只缠着红绳的铁钩单独摘下来，攥在手里，没有放进去。
@end
@wait 2000
@prop flame at ash+0,.05,0 scale=1.15
@prop babe at cellar_a+0,.3,.3 model=babe_cold
@cam babe near
@act xiaoman hug 3 &
: 小豆又开始抖了。小满抱着她，自己也跟着抖。
小满: 好。抖就好。抖就好。
@wait 2500
@cam cellar_a mid
@prop babe at cellar_a+0,.3,.3
@pose shitou idle
@prop box at cellar_a+-.75,0,.45 model=crate
@goto shitou cellar_a+-1.35,0,.75 face=box
@act shitou pickup 1.6 &
: 有了火，人就活泛了。石头去掀箱子，问小满哪个字念什么。
@wait 1000
@goto me cellar_a+-.55,0,1.2 now face=box
@cam me side
@act me pickup 1.6 &
@wait 750
@prop q1 at me/R model=sheet scale=.8
@wait 700
@cam me close
@act me think 9 &
: 箱签上写着：李白。
@wait 1500
> 我认得李白所有传世的诗。九百多首。这一首，我没见过。
> 第二张也没有。第三张也没有。
@wait 2000
@cam dufu near
@rest me
@goto me dufu d=.9 now
@pose player sit
@cam me~dufu hands cut
@act me give 1.4 &
@wait 500
@act dufu take 1.3 &
@prop q1 to dufu/R 260 arc=.03
@wait 600
: 箱子最底下，有三张是单独拿线订在一起的，写给杜甫。
@wait 2500
@cam dufu near
@act dufu think 12 &
@tremble dufu .035
: 他凑到火边上，看了很久。
杜甫: ……他写我数酒坛。
@wait 1500
杜甫: 他写我数错了一个，他没有告诉我。
@wait 2500
> 后来的人替杜甫不平了一千年。说他写了十几首诗给李白，李白回他的，[[就那么两三首|c_lidu_count]]。
@rest dufu
@tremble dufu none
@cam me~dufu near
? “你带走吧。”
  @bond dufu 4
  @heart qing 1
  杜甫: 我过不了城门。
  @wait 1500
  杜甫: 放回去。
? 不说话
  @bond dufu 3
  @heart jing 1
  @wait 1500
  杜甫: 放回去吧。
@act dufu give 1.4 at=me &
@wait 500
@act me take 1.3 &
@prop q1 to me/R 260 arc=.03
杜甫: 在箱子里，总还有人会看见。
@wait 3000
> 没有人看见。我查过。
> 不是今夜，就是往后哪一夜。[[十成里丢了九成|c_shisangqijiu]]。
@wait 1800
@pose player idle
@goto me cellar_a+-.55,0,1.2 now face=box
@cam box near cut
@act me pickup 1.8 &
@wait 750
@prop q1 to box+0,.31,0 300 arc=.02
@act me pat 1.8 at=box &
: 我把三张纸放回箱底，拿手压平。
我: 嗯。
@wait 2000
> 至少不是今夜。
@if flag.c5_fire=='charcoal'
  @novel 那半篓炭烧了一整夜。天亮以前，我在箱子底下翻到三首李白写给杜甫的诗，后世没有人见过。杜甫看完，叫我放回去，说在箱子里，总还有人会看见。我没有告诉他，这几箱诗后来还是散了，十成里丢了九成，我在别的书里读到过。我只是把纸压平。那天早上小豆醒了，说饿。
@else
  @novel 灯楼上拆下来的七根木头烧了一整夜，有陈年灯油的香味。小满说，上元的味道。天亮以前，我在箱子底下翻到三首李白写给杜甫的诗，后世没有人见过。杜甫看完，叫我放回去，说在箱子里，总还有人会看见。我没有告诉他，这几箱诗后来还是散了，十成里丢了九成，我在别的书里读到过。我只是把纸压平。那天早上小豆醒了，说饿。
@end
@prop q1 off
@prop bs off
@prop w1 off
@prop w2 off
@prop box off
-> ch5_to_dawn

## ch5_to_dawn
@set c5_dawn
@fade black 2500
@time dawn
@weather none
@warp dufu dufu
@pose dufu sit
@pose player idle
@player cellar_b
@prop flame off
@prop babe off
@prop ash off
@goto xiaoman cellar_a now face=cellar_a+0,0,3
@pose xiaoman write
@goto shitou cellar_g now face=cellar_a
@pose shitou sit
@pose shitou sleep
@pose ajiu sleep
@pose kid1 sleep
@pose kid2 sleep
@wait 1500
@fade clear 2500
: 石板缝里有一线光。孩子们挤成一堆睡着。
@if flag.c5_whistle_given
  : 有一只鸟在很近的地方叫。过了一会儿我才听出来，是阿九。
@end
: 墙角的位子空着。
@cam free

// ---------- 春望 ----------
## ch5_dawn
@cam dufu wide
@music none
: 雪已经化了。草上全是水。
@prop hp at dufu+0,1.02,-.06 model=hairpin scale=1.2
: 杜甫坐在断墙底下。墙缝里开了一枝花，他对着那枝花，不知道坐了多久。
@wait 2500
@cam dufu near
@sfx crow
@act dufu startle 1.2 &
: 是鸟。
@wait 2000
@cam dufu close
@act dufu think 1.5
@prop hp to dufu+.05,.96,.0 300 arc=0 &
@act dufu think 1.4 &
: 扶住了，松手，它又滑下来。
@if flag.c4_hairpin
  > 家母说，这孩子头发太多，费簪子。
@else
  > 石门那天，他走得很远了，也是这样抬了抬手。
@end
@wait 2000
@prop hp to dufu+.35,.04,.4 450 arc=.05
@cam hp near
@act dufu pickup 1.8 &
: 他低头找，没找着，坐在那儿不动了。
@wait 1800
? 帮他找
  @heart qing 1
  @bond dufu 4
  @goto me dufu+.55,0,.85 face=hp
  @cam me side
  @act me pickup 1.6 &
  @wait 750
  @prop hp to me/R 260 arc=.03
  @wait 700
  @act me dust 1.2
  @goto me dufu+.35,0,-.5 face=dufu
  @pose player kneel
  @cam me~dufu near
  @act me reach 2.2 at=dufu &
  @wait 1200
  @prop hp to dufu+0,1.02,-.06 300 arc=.02
  : 他低下头，让我替他簪。
  @wait 1500
  @act me take 1.4 at=dufu &
  : 头发很少。很软。我试了三次。
? 坐到他旁边
  @heart jing 1
  @bond dufu 4
  @goto me dufu+.85,0,.05 face=dufu+.85,0,4
  @pose player sit
  @cam me~dufu mid
  : 草是湿的。我们俩一起看那枝花。
  @wait 3000
杜甫: 贾兄。山还在。
@wait 1500
@act dufu point 1.8 at=dufu+-3,0,9 &
杜甫: 我方才数的。南边那几座，都在。
@wait 2500
@prop hp off
@prop nb at dufu+0,.3,.45 model=ledger
@cam nb near
@act dufu pickup 1.4 &
: 本子翻到最后，还剩半页空白。
@pose dufu write
@wait 2000
@cine c5_chunwang
@poem c5_chunwang
@set c5_song
@pose player idle
@fade clear 1500
@time dawn
@music ruin
@cam dufu mid
@wait 1500
@cam dufu hands
@act dufu dust 1.4
@cam dufu near
: 他写完了，吹干，又从头看了一遍，改了一个字，又改回去。
@wait 1500
> 李白的诗里有一件羽绒服。王维的诗里有一座假装没人的山。
> 这一首，我从头到尾找了一遍。
@wait 1500
> 都是真的。
@novel 他们每个人的诗都骗过我一点。瀑布没有三千尺，山里不是没有人，千金裘是鸭绒的。我把杜甫这首从头到尾找了一遍，想找出哪怕一处，山在，草在，花上是水，鸟叫的时候他肩膀真的跳了一下，簪子真的掉进了草里。没有谎。所以也就没有地方可以躲。
@prop nb off
@pose dufu idle
@goto me dufu d=1.1
@cam dufu~me mid
杜甫: 今日雾大。
@wait 900
杜甫: 雾大，好出城。
@set c5_gate_go
@move dufu gate
@cam free

// ---------- 金光门 ----------
## ch5_gate
@cam gate wide
@warp dufu gate
@show xiaoman
@warp xiaoman gate
@goto dufu gate+0,0,.2 now face=xiaoman
@goto xiaoman gate+1.3,0,.1 now face=dufu
@goto me gate+-1.2,0,-.5 now face=dufu
@show shitou
@show kid1
@show kid2
@show ajiu
@goto shitou gate+2,0,-.9 now face=dufu
@goto kid1 gate+2.6,0,-.4 now face=dufu
@goto kid2 gate+2.7,0,-1.3 now face=dufu
@goto ajiu gate+1.3,0,-1.1 now face=dufu
@pose shitou idle
@pose kid1 idle
@pose kid2 idle
@pose ajiu idle
@prop pk at dufu/B model=bundle
@if flag.ningbi && flag.c5_ningbi_way=='lantern'
@hold dufu lantern
@end
: 金光门开了半扇。雾里有几个人影，在排队，谁也不出声。
: 小满领着孩子们站在墙后头。她给杜甫包了四个饼。
@wait 1200
@prop bz at xiaoman/R model=bread scale=1.3
@cam xiaoman~dufu hands
@act xiaoman give 1.4 at=dufu &
@wait 500
@act dufu take 1.3 &
@prop bz to dufu/L 260 arc=.04
@wait 700
@cam dufu mid
@prop bz off
: 杜甫一个一个看过去。
@look dufu shitou
@cam shitou~kid1 near
杜甫: 石头。双儿。阿九。大头。小豆……
@look dufu none
@prop nb at dufu/L model=ledger
@cam xiaoman~dufu near
@act dufu write 1.2 &
: 十三个名字，他一个没漏。念完，在本子上点了一点。
@prop nb off
杜甫: 我到了凤翔，见着人，就跟他们说，城里还有十三个。
小满: 十四个。
@wait 900
杜甫|smile: 十四个。
@if flag.c5_whistle_given
  @wait 1500
  : 有人扯了扯他的衣角。
  @goto ajiu dufu d=.6
  @cam ajiu~dufu near
  @act ajiu take 1.3 at=dufu &
  阿九: 先生。
  @wait 2200
  @look xiaoman ajiu
  @cam xiaoman near
  : 小满的手停在半空。
  @cam ajiu near
  @act ajiu point 1.4 at=dufu &
  阿九: 鞋。
  @wait 1500
  @cam dufu~ajiu hands
  : 杜甫低头。左脚的草绳松了。
  @act dufu kneel 3 hold
  : 系了很久很久。
  @rest dufu
  @goto ajiu gate+1.3,0,-1.1 face=dufu &
  @bond dufu 5
  @bond xiaoman 5
@end
@wait 1000
? “凤翔远，路上别记账，看路。”
  @heart qing 1
  @bond dufu 3
  杜甫: 好。
  @wait 700
  杜甫: ……那我记在心里。
? “你的诗，会比城长久。”
  @heart hao 1
  @bond dufu 3
  @act dufu shake 1.4 &
  : 他想了想，摇头。
  杜甫: 我倒愿意换。
@wait 1200
@if flag.one_more_day
  杜甫: 石门那回，太白兄叫我歇一天，别记。
  @wait 1200
  杜甫: 我没有记。所以我天天要想一遍，怕忘了。
  @wait 1500
@end
@goto dufu me d=1
@cam me~dufu near
杜甫: 贾兄若见着太白兄，替我说一声。
杜甫: 那天他没有回头，我知道的。他背挺得那么直，一看就是忍着。
@wait 2500
-> ch5_gate_search

## ch5_gate_search
@show soldier gate_s
@goto dufu gate_s+0,0,1 face=soldier
@cam gate mid
@cam dufu~soldier near
: 轮到他了。
@if flag.c5_soldier
  @cam soldier near
  : 守门的把脸抬起来。是那个姓田的，甲还是大一圈。
  @wait 1500
  @if flag.ningbi && flag.c5_ningbi_way=='sole'
    @cam soldier~dufu mid
    @act soldier pickup hold=.5 &
    @wait 900
    : 他摸到新的针脚。停住了。
  @elif flag.ningbi && flag.c5_ningbi_way=='lantern'
    @act soldier take 1.3 &
    @wait 500
    @hold dufu none
    @hold soldier lantern
    @act soldier pointup 1.8 &
    : 竹骨上有一条很细的胶缝。
  @else
    @prop nb at soldier/L model=ledger
    @act soldier dust 1.8 &
    : 他翻开杜甫的本子。一页一页，全是人名。
  @end
  @wait 2500
  : 他看了看我。
  @rest soldier
  @look soldier me
  @cam soldier close
  @wait 1500
  @if flag.c5_soldier=='real'
    守街的兵: ……这老丈，去打猎的？
    @wait 900
    我: 嗯。打猎。
  @else
    守街的兵: 我娘也这个岁数。
  @end
  @wait 1000
  @look soldier none
  @if flag.ningbi && flag.c5_ningbi_way=='lantern'
  @act soldier give 1.4 at=dufu &
  @wait 500
  @hold soldier none
  @hold dufu lantern
  @end
  @prop nb off
  @cam soldier~dufu mid
  @act soldier beckon 1.6 &
  守街的兵: 走。快走。
@else
  @prop bz at soldier/L model=bread scale=1.3
  @act soldier dust 1.4
  @prop bz to soldier+.3,.03,.5 400 arc=.1 &
  @prop nb at soldier/R model=ledger
  @act soldier shake 1.2 &
  @wait 500
  @prop nb to soldier+.35,.03,.6 400 arc=.1
  @act soldier reach 1.6 at=dufu
  : 饼一个一个掰开，本子抖了三遍，又去拆杜甫的发髻。
  @wait 1500
  @if flag.ningbi && flag.c5_ningbi_way=='sole'
    @act soldier stumble 1 &
    : 他踢了踢那双麻鞋，嫌脏，没有碰。
  @elif flag.ningbi && flag.c5_ningbi_way=='lantern'
    @hold dufu none
    @hold soldier lantern
    @act soldier shake 1.2
    @act soldier throw 1.2 at=dufu &
    @wait 450
    @hold soldier none
    @hold dufu lantern
    : 他拿起灯晃了晃，没有油，扔还给他。
  @end
  @prop hp at soldier/R model=hairpin scale=1.3
  @cam soldier hands
  @act soldier think 1.8 &
  : 他捏着那根簪子掂了掂。铜的。
  ? 走上前去：“军爷，那是我爹的。” {need heart.hao>=5 "豪 5"}
    @bond dufu 6
    @goto me soldier d=1.2
    @cam soldier~me near
    @act soldier think 2 &
    : 他打量我，又打量杜甫。
    军士: 你爹？你穿的这叫什么东西？
    我: 所以他才气白了头。
    @wait 1500
    @act soldier laugh 1.2 &
    @wait 700
    @prop hp to me+.2,.03,.4 500 arc=.25
    : 后面排队的人里，有谁没忍住，笑了一声。那军士也扯了扯嘴角，把簪子扔在地上。
    军士: 滚。
    @wait 1000
    @act me pickup 1.6 &
    @wait 750
    @prop hp to me/R 260 arc=.03
    @wait 600
    @goto me dufu d=.6
    @cam me~dufu near
    @act me reach 1.8 at=dufu &
    @wait 1000
    @prop hp off
    : 杜甫小声说了一句，令尊知道吗。
  ? 低下头，不出声
    @act soldier dust 1.4 &
    @wait 600
    @prop hp off
    : 他把簪子揣进自己怀里。
    @wait 1200
    军士: 滚。
    @wait 1200
    @act dufu pickup 1.4
    @act dufu think 1.6 &
    : 他拿草把头发绾上。
    @set c5_hairpin_lost
@end
@pose dufu idle
@prop nb off
@prop bz off
@goto me gate+1.1,0,-.4 now face=gate+0,0,9
@goto dufu gate+0,0,1.8 now face=gate+0,0,20
@goto dufu gate+0,0,6 speed=1.1 &
@cam dufu over cut
: 雾里只听得见草鞋的声音，一下轻，一下重。
@wait 1500
@face dufu me
@wait 700
: 停了一次。他回头了，我看不清脸。
@goto dufu gate+0,0,15 speed=1.1 &
@wait 900
@fade paper 2200
: 我站得笔直，看着他，一直看到看不见。
@hide dufu
@fade clear 1500
@wait 1500
@set c5_dufu_gone
@codex c_jinguangmen
@if flag.c5_soldier
  @novel 杜甫在一个有雾的早上，从金光门出了城。搜他的是我替他写过家信的那个兵，姓田，他摸到了不该摸到的东西，看了看我，说，快走。他回了一次头。我想起李白的话，说看了他就走不成了。我还是看了，一直看到雾里什么也没有。他要走三百里山路去凤翔，脚上是一双开了口的麻鞋。后来他写自己见到天子的样子，两只袖子都露着胳膊肘。他没有写鞋是谁提醒他系好的。
@elif !flag.c5_hairpin_lost
  @novel 杜甫在一个有雾的早上，从金光门出了城。守门的军士要拿走他的簪子，我说那是我爹的。杜甫接过簪子，小声问我，令尊知道吗。他回了一次头。我想起李白的话，说看了他就走不成了。我还是看了，一直看到雾里什么也没有。他要走三百里山路去凤翔，脚上是一双开了口的麻鞋。
@else
  @novel 杜甫在一个有雾的早上，从金光门出了城。守门的军士抢走了他的簪子，他拔了一根草把头发绾上。他回了一次头。我想起李白的话，说看了他就走不成了。我还是看了，一直看到雾里什么也没有。他要走三百里山路去凤翔，脚上是一双开了口的麻鞋。后来他写自己见到天子的样子，两只袖子都露着胳膊肘。他没有写鞋是谁提醒他系好的。
@end
@prop pk off
@hold dufu none
@hide soldier
@hide shitou
@hide kid1
@hide kid2
@hide ajiu
@warp xiaoman cellar
@cam free

// ---------- 小满 ----------
## ch5_leave
@cam xiaoman mid
@show kid2
@show shitou
@goto me cellar+0,0,1.7 now face=xiaoman
@goto shitou xiaoman+.9,0,.2 now face=cellar
@goto kid2 xiaoman+-.7,0,.5 now face=cellar
@goto shitou xiaoman+.2,0,-.5 &
@act xiaoman pat 1.4 at=kid2 &
@wait 900
@goto kid2 xiaoman+0,0,-.5 &
@wait 500
@hide shitou
@wait 400
@hide kid2
@face xiaoman me
: 小满把孩子们一个一个数下去，最后自己站在石板边上。
小满: 你要走了。
我: 你怎么知道？
@look xiaoman me+0,-1.4,0
小满: 你站的样子。脚尖朝外。十岁那年我就看见了。
@look xiaoman none
@cam xiaoman near
@wait 1500
? “跟我走。出城，往南。”
  @set xiaoman_leave urge
  @heart hao 1
  @bond xiaoman 5
  @wait 1500
  @if flag.burned
    小满: 十三个孩子，五口箱子。你扛哪个？
  @else
    小满: 十三个孩子，六口箱子。你扛哪个？
  @end
  我: 我都扛。
  @wait 1200
  小满: 师父，你连自己哪天走都说了不算。
  @wait 2000
  : 她说得不重。我没有话可以回。
  小满: 你想让我好。我知道。
  @wait 900
  小满: 我就在这儿好。
  @novel 我叫小满跟我走。她问我，十三个孩子，加上这些箱子，你扛哪个？我说我都扛。她说，师父，你连自己哪天走都说了不算。她是对的。她说，你想让我好，我知道，我就在这儿好。
? “你留下，是想好了的？”
  @set xiaoman_leave stay
  @heart jing 1
  @bond xiaoman 8
  @wait 1500
  小满: 总得有人在。人回来了，街上得有盏灯，不然他当走错了。
  @wait 1500
  我: 好。
  : 她等了等，等我劝她。我没有劝。
  @wait 1500
  小满: ……你倒是变了点。
  @novel 我问小满，是不是想好了要留下。她说总得有人在，人回来了，街上得有盏灯，不然他当走错了。我说好。她等着我劝，我没有。我在心里劝了一百句，一句也没有比她说的更有道理。
@wait 1500
@goto me xiaoman d=.9
@prop lp at xiaoman/L model=lantern scale=.8
@cam xiaoman~me hands
@act xiaoman give 1.4 &
@wait 500
@act me take 1.3 &
@prop lp to me/R 260 arc=.04
@wait 700
: 很小，糊得很匀，还没有点。
小满: 纸是边角料，没字的。别心疼。
@if flag.xiaoman_word
  : 灯上写了一个字，墨还没干透。“{word}”。
@else
  : 灯上写了一个字，墨还没干透。“灯”。
@end
@item xiaoman_lamp 1
@if flag.burned
  @wait 1500
  我: 箱子——
  小满: 我再抄。
  @wait 1200
  小满: 有些诗，外头还有人记得。我一个一个问去。
  小满: 杜先生问人，我问诗。差不多的活。
@else
  @wait 1500
  小满: 箱子我守着。守得住一天是一天。
@end
@wait 1800
小满: 师父。下回你来，我多大？
@wait 2000
@cam me near
我: ……不知道。
@wait 1200
@cam xiaoman close
小满: 那我尽量别长太快。
@wait 1500
@quote 小满: 那我尽量别长太快。
@novel 小满送给我一盏灯。她问，下回你来，我多大？我说不知道。她说，那我尽量别长太快。纸从街那头漫过来，漫过鼓楼，漫过草。她站在石板边上，没有挥手，拿袖子擦了一下脸，擦得满脸是灰。我听见底下有个孩子喊饿。她应了一声，下去了。
@cam xiaoman full
@goto cat xiaoman+.5,0,.4
@goto cat xiaoman+-.3,0,-.6
@goto cat me+.4,0,-.5 &
@act xiaoman wipe 1.8 &
@if flag.c5_whistle_given
  : 身后有鸟叫了两声。我知道是谁。
@end
@cam player over
@wait 1500
@prop lp off
@unpaint 4000
@fade paper 2500
@chapter ch6

// ---------- 入口 ----------
## ch5_cellar
@if flag.c5_cold && !flag.c5_dawn
  : 石板从里头闩着。缝里往下掉雪。
@elif !flag.c5_stall && !flag.c5_met_xiaoman
  : 草丛里有块石板，边沿干净得有点奇怪。
  @act me knock 1.5
  : 底下马上静了。原来刚才不是静的。
  -> ch5_xiaoman_meet
@elif !flag.c5_met_xiaoman
  -> ch5_xiaoman_meet
@elif flag.c5_dufu_gone
  -> ch5_leave
@elif flag.c5_letters && !flag.c5_read
  -> ch5_read
@elif flag.c5_read && !flag.c5_dawn
  : 石板底下透出一点光。
  -> ch5_xiaoman_day
@else
  : 石板。边沿的草，小满每天早上重新摆一遍。
@end

## ch5_h_boxes
@if flag.c5_cold && !flag.c5_dawn
  @cam cellar_a near
  : 六口箱子。一只冷了的火盆。
  -> ch5_night_choice
@elif flag.c5_met_xiaoman && !flag.c5_boxes
  -> ch5_boxes
@elif flag.burned
  : 第三口箱子空了。小满在箱底垫了干草，小豆睡在里头。箱签没有揭。
@elif flag.c5_met_xiaoman
  @if !flag.c5_h_boxes
    @set c5_h_boxes
    : 箱签上除了人名，还有小字：“怕潮”“怕鼠”“怕石头（乱翻）”。
  @else
    @act me pickup 1.4 &
    : 我帮她把线头重新打了结。她看了一眼，拆了，又按自己的法子打了一遍。
    > 她的更结实。
  @end
@end

## ch5_kid
@if flag.c5_cold && !flag.c5_dawn
  @prop lt at shitou/R model=letter
  @cam shitou near
  @act shitou think 1.8
  @look shitou cellar_a+.3,.4,1.6
  @wait 700
  @look shitou none
  @act shitou dust 1.2 &
  @wait 500
  @prop lt off
  : 他看了看火盆，把信塞了回去。
  @cam free
@elif flag.c5_dawn
  石头: 小豆说饿。小豆说饿了！
  @wait 700
  @act shitou cheer 1.5 &
  : 他高兴得像捡了钱。
@elif flag.c5_read
  @act shitou write 1.6 &
  石头: 师祖，[[“回”字|d_huizi]]是不是一个口，里头再一个口？
  我: 对。
  石头: 那好写。
@else
  石头: 师祖，师父说她的字是你教的。
  石头: 那怎么她写得比你好？
@end

## ch5_h_gate
@if flag.c5_song
  -> ch5_gate
@else
  : 金光门。上头站着人，下头站着人，中间那条缝里是城外的天。
  > 杜甫是从这儿出去的。书上写了。还不是今天。
@end

// ---------- 闯关：寒夜（modes/cold_night.js） ----------
## ch5_trial_cold
@if !flag.c5_trial_cold
@set c5_trial_cold
@fade clear 1500
@cam cellar_a wide
小满: 炭还有六块。
石头: 先生，我不冷。
: 他说这话的时候，牙齿在打架。
: 头顶上有脚步声。过去一队，隔一阵，又是一队。
@mode cold_night
@if result=='win'
  > 我数了一遍人数，又数了一遍。
@else
  > 六块炭，怎么分都是六块。
@end
@fade black 900
@end
