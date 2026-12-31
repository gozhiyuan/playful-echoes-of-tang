// 第五章 春望（V2 长卷 changan）—— 至德二载春（757），揭开是天宝二年正月十六（743），你走后的第二夜
// 默认层 757（章定义 eras:[757,743]）。底下那层灯还亮着，十岁的小满在摊子上等你，等睡着了。
// 进度：c5_met_xiaoman c5_boxes c5_met_dufu c5_letters c5_read(之后能揭，时辰 4) c5_night c5_cold c5_dawn c5_song c5_dufu_gone xiaoman_leave
// 过夜的火四种：炭 c5_stash/c2_warn → item.charcoal｜灯楼木头 lantern_wood｜cellar=='deep'+埋的灯 c5_dug｜烧诗 burned(c5_burn_how)
// 前三种也要一张纸引火：c5_fire(charcoal|lantern|lamp) c5_lit_with(lv|jiu|yu)，第六、七章认这一张
// 先替兵写信再见裴迪：c5_pei_shut，蹲下陪他一个时辰 c5_pei_ok
// 读前章：c2_warn_xm c4_told_du xiaoman_word cellar buried_lamp dufu_early c2_warn c2_hung c2_promise my_verse c2_duel granny_letter | ww_friend c3_deer wang_ink | parting one_more_day
// 给后章：burned c5_burn_how ningbi c5_ningbi_way lantern_wood xiaoman_leave item.xiaoman_lamp c5_fourteen（窖深，多活一个孩子）c5_wait

## ch5_start
@peel off
@time day
@music none
@cam start gao hold
@plate c5_street
: 我认得这条街。
@wait 1200
@cam start cao hold
: 上回来的时候，人挤得脚不沾地。有个卖糖的踩了我一脚，还回头骂我。
: 草从石板缝里长出来，长过了我的腰。
@cam lantern wide
: 灯楼还站着，烧得只剩一副架子。架子上停着乌鸦，坐得很满。
@image hanya
@image chuncao
@prop ph at me/R model=phone
@cam me near
> 手机，百分之八。至德二载，三月。[[长安陷落|c_dufu_captive]]，第九个月。
@prop ph off
> 上回我替他们掀开看过一眼。那时候看完，还能盖回去。
@music ruin
@cam free
@novel 我落在同一条街上。上一回这里挤满了人，我被一个卖糖的踩了一脚。这一回我站在街心，能听见自己的鞋底。草长到腰那么高，开着小花。我找了一会儿那个卖糖的站过的地方，没有找着，都是草。

// ───────── 一、刀 ─────────

## ch5_pole
@if !flag.c5_met_xiaoman
  @cam pole hoop
  : 那根竹竿还在。灯没有了，剩一个竹圈，圈上刻着一个字：“{word}”。
  : 末一笔收不住，划到了圈子外头，像支箭，指着街那边一块石板。
@elif flag.buried_lamp && !flag.c5_dug
  -> ch5_dig
@elif flag.c5_dug
  // 不演：早先的事
  : 坑填平了。三颗石子，小满揣走了。
@else
  : 竹圈让风吹得转半圈，又转回来。
@end
@cam free

## ch5_slab
@if !flag.c5_met_xiaoman
  -> ch5_knife
@else
  : 石板底下是地窖。
  ? 下去。
    -> ch5_down
  ? 先不下去。
    : 我拿草把石板的边沿盖了盖。
@end

## ch5_down
@fade black 500
@panel cellar
@player cl_in
@fade clear 600
@cam free

## ch5_up
@if flag.c5_night && !flag.c5_dawn
  : 石板上压着雪。推不动，也不该推。
@else
  @fade black 500
  @player slab_x
  @fade clear 600
  @cam free
@end

## ch5_knife
@goto me slab d=.8
@cam slab near
@act me crouch 2.2 &
@wait 500
: 一块石板，边沿太干净了。我刚弯下腰，脖子上就凉了一下。
@show xiaoman slab_x
@goto xiaoman me+.08,0,-.62 now face=me
@prop kn at xiaoman/R model=knife
@hand xiaoman me+-.16,1.42,-.06 stay &
@cam me~xiaoman near
@plate c5_knife
小满: 手。举起来。
@hand me me+0,1.62,.24 LR stay
: 我把手举起来。那把刀很稳。
小满: 转过来。慢点。
@hand me none
@face me xiaoman
@cam xiaoman near
: 是个二十来岁的女子，袖子挽到胳膊肘，手指头是灰的。
: 她看我的脸。看了左边，又看右边。
@wait 900
小满: ……师父。
小满: 你怎么还是这个样子。
? 你长高了。
  @heart qing 1
  小满: 废话。十四年了。
  @hand xiaoman xiaoman+.14,.92,.1 stay
  : 她把刀插回腰里，插了两次才插进去。
? 先把刀放下。
  @heart hao 1
  小满: 你先说，我十岁那年，一盏灯卖多少钱。
  我: 八文。不还价。
  @hand xiaoman none
  : 刀放下了。
  小满: ……后来涨到九文了。
? （什么也说不出来）
  @heart jing 1
  @prop kn off
  @hand xiaoman me/H stay
  @cam me~xiaoman near
  : 她等了一会儿，把刀收了，拿袖子在我脸上抹了一把。
  小满: 你脸上有灰。
  : 她袖子上的灰更多。
@prop kn off
@hand xiaoman none
@cam xiaoman near
@bond xiaoman 5
@if flag.c2_warn_xm
  小满: 你叫我走。我走了。
  小满: 走到金光门，听见后头有个孩子哭。我就想，等他不哭了再走。
  @look xiaoman slab
  @wait 500
  小满: 你看，还没轮到呢。
  @look xiaoman none
  小满: 下来。别站在亮处。
@elif flag.c2_promise=='yes'
  小满: 你说明年来。
  我: ……嗯。
  小满: 我就是说一声。下来，别站在亮处。
@elif flag.c2_promise=='write'
  @hand xiaoman xiaoman+-.05,1.12,.38 stay
  @cam xiaoman hands
  : 她摊开手心给我看。什么也没有。
  @hand xiaoman none
  小满: “等”。我后来自己查着的。下来，别站在亮处。
@else
  小满: 下来。别站在亮处。
@end
@set c5_met_xiaoman
@fade black 600
@panel cellar
@player cl_in
@warp xiaoman cl_x
@fade clear 800
-> ch5_boxes

## ch5_boxes
@set c5_boxes
@cam cl_x wide
@if flag.cellar=='deep'
  : 里头那间比我挖的又大了一圈。墙上有新铲子印，一层叠一层。
@else
  : 地窖还是那么矮。我一直腰，碰着了头。
@end
小满: 都出来吧。这是我师父。
@if flag.cellar=='deep'
  @set c5_fourteen
  @prop jq at douya/B model=jiuqi
  @cam cl_x wide
  : 十四个孩子。最大的不过十一二，最小的裹在一面旧酒旗里。
  小满: 里头那间，本来只躺得下十三个。你多挖了三尺。
  @goto xiaodou cl_deep+-1.2,0,.3 now face=me
  @look xiaodou me
  @cam xiaodou near
  @wait 500
  : 有个缺门牙的从最里头探出脸来，看了我一眼，又缩回去。
  @goto xiaodou cl_deep &
  @cam cl_x wide
  @memo xiaoman c5_one
  @road c5_fourteen
@else
  @prop jq at douya/B model=jiuqi
  @cam cl_x wide
  : 十三个孩子。最大的不过十一二，最小的裹在一面旧酒旗里。
  @cam cl_x near
  : 墙上拿炭写着名字，十四个。末一个上头，画了一道。
  @cam cl_k1 mid
  : 我没有问。小满也没有说。
@end
@if flag.c2_warn_xm
  小满: 门口哭的那个，是大头。早就不哭了。
@end
石头: 你不是说你师父很老了吗？
小满: 我说的是，早该很老了。
@cam cl_box near
: 靠墙码着六口木箱，一口一张签。箱签上的字，横平竖直，全是简体。
> 整个长安，从前只有我一个人这么写字。
小满: 诗。酒肆墙上的，庙里的，人家搬家扔了的。李学士落在店里的，有大半箱。
@cam xiaoman near
小满: 起先抄来练字。后来灯卖不动了，就光抄。
@if flag.my_verse && flag.c2_duel
  小满: 这句也是墙上的，“{verse}”。落款就两个字，“小友”。
  我: 写得一般。
  小满: 我倒喜欢。孩子们学写字，头一句抄的就是它。
@end
小满: 有位老先生翻了两页，说我写的全是[[俗字|c_suzi]]。
小满: 我说，我师父就这么写。
? 他怎么说？
? ……其实那样写省墨。
  小满: 我也是这么跟他讲的。
小满: 说我师父是个白字先生。我把他请出去了。
小满: ……饭还是让他吃完的。
@bond xiaoman 3
小满: 墙角那个位子是杜先生的。天一亮就出去走，不听劝。
我: 哪个杜先生？
小满: 杜甫。写诗的，没什么名气。头发全白的那个。
小满: 你找黑头发的，会找不着。
@quote 小满: 我说，我师父就这么写。
@novel 小满二十四岁了。她在旧酒窖里藏着一窝孩子和六箱诗。她的字是跟我学的，一个老先生骂她写的全是俗字，她说，我师父就这么写。我看着那些箱签，每一笔都比我写得好。
@cam free

// ───────── 二、四十七户 ─────────

## ch5_dufu
@if flag.c5_song
  -> ch5_gate
@elif flag.c5_dawn
  -> ch5_dawn
@elif flag.c5_cold
  : 他的手还伸在那盆灰上。
  杜甫: 贾兄，那孩子几岁？
@elif flag.c5_read
  -> ch5_du_day
@elif flag.c5_met_dufu
  -> ch5_bag
@else
  -> ch5_du_meet
@end

## ch5_du_meet
@prop bb at dufu/L model=benzi
@cam dufu wide
: 断墙底下坐着一个老人，膝上摊着个本子。
@hand dufu dufu/H 2600 &
@cam dufu mid
: 风吹他的白头发，他用手按，按不住。
> 我数过日子。他四十六。
@goto me wall_me
@look dufu me+0,.1,0
: 我走近了。他没有抬头，先看见我的鞋。
杜甫: ……系得好好的。
@look dufu me
杜甫|smile: 贾兄。
@cam dufu~me mid
? 你的鞋。
  @heart qing 1
  : 麻编的，左脚前头开了口，用草绳扎着。
  杜甫: 啊。这双好，凉快。
? 你在记什么？
  @heart jing 1
  杜甫: 从前的毛病。
? 杜二，酒账结了没有？
  @heart hao 1
  @act dufu cough 2.6 &
  : 他愣了一下，笑了，笑着笑着咳起来。
  杜甫: 没有。三坛。他还欠我三坛。
@bond dufu 4
@if flag.dufu_early=='cake'
  杜甫: 你看这面墙。那年上元，你在这底下分我半张胡饼。
  杜甫: 我后来走到哪儿，都吃着差一点芝麻。
@elif flag.dufu_early=='poem'
  杜甫: 你看这面墙。那年上元，你在这底下念我的诗。
  杜甫: 如今我替它记名字。还是在这底下。
@elif flag.dufu_early=='shy'
  杜甫: 你看这面墙。那年上元，有个人隔着灯看了我半天。
  杜甫: 我认鞋。没说破，怕你要讨债。
@end
@if flag.c4_told_du
  杜甫: 石门那句话，我没有告诉他。十二年了，就咱们俩知道。
@elif flag.parting=='told'
  杜甫: 石门那天，他把我的包袱重新捆了一遍。捆了那么久。
  杜甫: 走出去三十里我才想明白，你跟他说了什么。
@elif flag.parting=='kept'
  杜甫: 石门那天，你有句话没说。你脸上写着呢。
  杜甫: 我当你是沙子进了眼。……不怪你。
@end
@if flag.verse_ch4_best
  杜甫: 那本账，逃难丢了大半。夹着你那首的一页，还在。
  杜甫: “{f:verse_ch4_best}”。……底下注着：未付。
@elif flag.verse_dui_ch4_l
  杜甫: 那本账，逃难丢了大半。剩下的里头，有你对的半副。
  杜甫: “{f:verse_dui_ch4_l}”。……那晚的灯，是真快没油了。
@end
@cam wallb near
: 本子前头是人名，后头也是人名。墙上拿炭写的，也是。
@image mingce
@cam dufu~me near
杜甫: 这条街，从前四十七户。我一户一户问过去。
杜甫: 二十三户问着了。还有二十四户。
@sfx crow
@tremble dufu .04
@hand dufu dufu/L R 1400 &
@cam dufu near
: 他一哆嗦，合上了本子。
杜甫: ……没事。是鸟。
@tremble dufu none
@prop bb off
@set c5_met_dufu
杜甫: 去年八月，我给家里寄过一封信。在鄜州，妻子，还有几个孩子。
杜甫: 七个月了。
杜甫: 有个姓胡的老卒，专替人偷着带信。他前几日没了，信袋藏在前头坊墙根下。
我: 你坐着，我去。
杜甫: 巡街的见人就搜。草里还有鸟。鸟一起来，他们就过来。
@novel 杜甫坐在断墙底下，头发全白了。他四十六岁。他没有认我的脸，先认了我的鞋带。那条街原来有四十七户，他问着了二十三户。
-> ch5_bag

## ch5_bag
@if flag.c5_letters
  -> ch5_read
@end
杜甫: 若是没有我的，也不要紧。你先回来。
? 弯下腰，进草里。
  -> ch5_go
? 再等等。
  : 风大一点再走。风大，草自己会响。
@cam free

// ───────── 三、惊鸟 ─────────

## ch5_go
@mode jingniao
@set c5_letters
@item letters 1
@if result=='caught'
  @set c5_caught
  @goto me letter d=.7 now
  @prop bg at me/R model=letterbag
  @show guard letter
  @goto guard me+.1,0,1 now face=me
  @cam me~guard near
  : 鸟全起来了。火把围过来，照着我的脸，照着我手里的油布袋。
  军士: 家信？念念。
  @hand guard me/R stay 900
  @prop lt at guard/R model=letter
  @sfx fire
  : 他抽出一叠，凑到火把上，一张一张看它们卷起来。
  军士: 都是娘啊儿的。没意思。
  @prop lt off
  @act guard dust 1.4
  @goto guard guard+0,0,-5 &
  @act me pickup 1.8 &
  @cam me mid
  : 他拍拍手，走了。剩下的散在草里，我弯着腰捡，捡回来九封。
  @prop bg off
  @hide guard
@else
  @goto me letter d=.6 now
  @prop bg at letter model=letterbag
  @cam letter mid
  @act me pickup 1.6 &
  @wait 700
  @prop bg to me/R 260 arc=.03
  @hand me me/B 1400 &
  : 墙根下一个洞，油纸裹了三层。我把它揣进怀里，十七封，隔着衣服硌人。
  : 草里那些鸟看了我一眼，接着低头找吃的。
  @prop bg off
@end
-> ch5_read

## ch5_read
@set c5_read
@fade black 600
@panel cellar
@player cl_k1
@warp dufu cl_d
@show dufu
@fade clear 800
@prop lt at dufu/L model=letterbag
@prop xt at dufu+0,0,.72 model=xin_tan
@cam cl_d wide hold
@hand dufu dufu+0,.34,.3 LR 1500 &
@plate c5_read
: 我把信摊在箱盖上。孩子们都不说话。他没有伸手，先把手擦了擦。
@if flag.c5_caught
  我: 原来有十七封。叫他们烧了八封。
  杜甫: 你人回来了。
@end
@prop lt at dufu/L model=letter
@hand dufu dufu/L R 2600 &
@cam dufu near
: 他只看封皮，翻得很快。翻完，码齐，又从头翻了一遍。
: 这一遍很慢。
杜甫: 没有。
? 也许还有别的信袋。
  @heart qing 1
  杜甫: 嗯。也许。
? （把手放在他背上）
  @hand me dufu/B stay
  @cam me hands
  @heart jing 1
  : 隔着衣服，全是骨头。
? 烧掉的那些里，说不定有。 {if flag.c5_caught}
  @heart hao 1
  杜甫: 也说不定没有。这样很好，两样都说得通。
@bond dufu 3
@hand me none
@cam dufu near
杜甫: 没有信，就是没有坏消息。
杜甫: 有时候夜里听见敲门，[[我倒怕是信来了|c_fanwei]]。
@prop xt off
@prop lt at dufu/R model=letter
@hand dufu dufu/R L
@cam dufu mid
杜甫|serious: 来，念信。有认得的，应一声。
: 念到第六个名字，后头有人动了一下。
杜甫: “永兴坊西巷，石二郎家。”
@look shitou dufu
石头: ……我爹。
杜甫: “吾儿石头。爹在潼关，饭管饱。鞋收到了，稍大，垫了草正好。”
杜甫: “你娘的腰，叫她别挑水，你挑。过年爹就回来。”
: 他念到末尾，停了一下。
杜甫: “天宝十五载五月。”
> [[潼关|c_tongguan]]是那年六月丢的。
石头: 他说过年回来。
杜甫: 是这么写的。
石头: 先生，“鞋”字是哪个？
@image jiashu
@prop lt off
@hand dufu none
@quote 杜甫: 没有信，就是没有坏消息。
@novel 信里没有一封是给杜甫的。他翻了两遍，第二遍很慢。然后他坐直了，把别人的信一封一封念给孩子们听。有一封是给石头的，他爹从潼关写来，说饭管饱，说过年回来。地窖里认得字的三个人都知道潼关是六月丢的。谁也没有说。石头问，“鞋”字是哪一个，杜甫指给他看。
@cam xiaoman mid
小满: 今晚要倒春寒，我看云就知道。
小满: 炭只剩底下一层了。离天黑还有四个时辰，师父，你帮我想想办法。
> 四个时辰。我能把这条街翻过来找一遍。
> 这条街，底下还有一条。
@warp dufu dufu
@fade black 500
@player slab_x
@fade clear 600
@peel on
@cam free

// ───────── 四、底下那层：正月十六 ─────────

## ch5_first743
@set c5_first743
@music changan
@goto me stall_me now
@look me lantern
@cam start wide hold
@plate c5_wait
: 灯。满街的灯。
@wait 1200
@cam me back hold
: 正月十六。昨天夜里，我刚从这儿走。
@look me none
@hand xm_c xm_lt R stay
@hand xm_c xm_rt L stay
@emote xm_c 闭眼
@face me xm_c
@prop c5_tiao at xm_tiao model=zitiao
@cam stall zhuo cut hold
// 不演：她本来就趴着
: 人散得差不多了。小满趴在摊子上，脸压着胳膊，睡着了。
@cam stall zi cut hold
: 摊上点着一盏灯。灯底下压着一张纸，歪歪扭扭写了一行：“师父，我一会儿就醒。”
@wait 1500
@cam me near
> 她等的是我。
> 十四年以后，就在那块石板边上，她刚拿刀指过我。
@cam free
@novel 我掀开三月的草，底下是正月十六的灯。我昨天夜里才从那儿走。十岁的小满趴在摊子上睡着了，怕我来了找不着她，点着一盏灯，灯下压了张字条，说我一会儿就醒。她在那儿，热的，流了一点口水。而同一个地方，十四年以后，她蹲在地底下数炭。

## ch5_wait
@if flag.c5_wait
  : 她还睡着。灯亮着。我没有再走近。
@else
  @goto me xm_me
  @hand xm_c xm_lt R stay
  @hand xm_c xm_rt L stay
  @emote xm_c 闭眼
  @prop qn at xm_qb model=qian
  @cam stall shou cut hold
  : 她手边有个铜钱，指头还搭着。睡着了也没松开。
  @cam stall tiao hold
  : 灯芯烧短了，火一跳一跳的。
  ? 把灯芯拨亮。不叫她。
    @set c5_wait wick
    @heart jing 1
    @hand me xm_deng R stay &
    @wait 800
    : 我挑起灯芯，添了油，把火拢圆了。够烧到天亮。
    @hand me none
    : 她动了一下，没有醒。
  ? 叫醒她。
    @set c5_wait wake
    @cam stall zhuo hold
    @goto me xm_bian
    @face me xm_c
    @hand me xm_c/B 1400
    @heart qing 1
    我: 小满。
    @api xing 1
    @emote xm_c 睁眼
    @look xm_c me
    十岁的小满: ……师父？
    我: 嗯。
    十岁的小满: 我梦见你走了。
    @wait 900
    我: 睡吧。
    十岁的小满: 那你看着点摊子。八文，不还价……
    @look xm_c none
    @api xing 0
    @emote xm_c 闭眼
    : 她又睡着了。明天她会当这是做梦。
  ? 坐在她旁边，守一会儿。（一个时辰） {if hour>0}
    @hour
    @set c5_wait sit
    @heart qing 1
    @cam stall zhuo cut hold
    @goto me xm_zuo+0,0,0 now face=stall_me
    @pose player sit
    @show c5_maike xm_ke
    @prop c5_wen at c5_maike/R model=coin
    @cam stall mai cut hold
    @goto c5_maike xm_mai face=me
    @hand c5_maike xm_qian R stay &
    @wait 900
    @prop c5_wen to xm_qian 200
    : 来了个买灯的。我收了八文，搁在她手边。
    @hand c5_maike none
    @wait 400
    @act c5_maike point &
    @wait 500
    @act me shake
    : 又来了一个。我说，不还价。
    @hide c5_maike
    @cam stall zhuo cut hold
    : 收摊的时候，铜钱码了三摞。她睡得很沉，肩膀让灯照着，是暖的。
    @pose player idle
    @goto me xm_me now
  @prop qn off
  @prop c5_wen off
  @road c5_wait
  @memo xiaoman c5_awake
@end
@cam free

## ch5_o_huji
@cam huji mid
@if !flag.c5_o_hu
  @set c5_o_hu
  胡姬: 打烊了。你昨晚的碗还在那儿，没人动。
  @if flag.x_baixue_done
    胡姬: 你靴子上的泥是白的。那是轮台的碱。
    胡姬: 还下雪吗？……八月就下？那就好，没改。
  @end
@else
  胡姬: 还有事？
@end
? 灶台后头，能替我藏半篓炭吗？ {if !flag.c5_stash && !flag.c2_warn}
  @set c5_stash
  胡姬: 藏多久？
  我: 十四年。
  @wait 700
  @act huji pickup 1.6 &
  @wait 800
  @prop kb at huji/R model=basket
  : 她看了我一会儿，弯腰去搬炭篓。搬完了，拿笔在木牌上记账。
  @prop kb off
  胡姬: 谁付钱？
  ? 记贺监账上。
    @heart qi 1
    胡姬: 那只乌龟还没找呢。行，正好。
  ? 我付。给你洗碗。
    @heart jing 1
    胡姬: 你洗。洗完我写“已付”。
  @memo huji c5_stash
? 你叫我往西，我记着呢？ {if flag.c2_warn}
  胡姬: 十二年。我数着。走以前，我把用不上的都留给那丫头。
? 你会跳到哪一天？
  胡姬: 跳到晕为止。晕了，就不叫跳了。
? 没事。碗我洗。
  : 我把昨晚那只碗洗了，倒扣在柜上。
@cam free

## ch5_o_lantern
@cam lantern wide
: 五万盏灯，最后一夜。底下有人搬梯子，明早要拆。
@if flag.c2_hung
  : 左边第三个，戳了洞的那盏，还亮着。
@end
@if flag.lantern_wood
  > 我记得每一根榫头在哪儿。我昨天刚把它们卸下来。
@else
  > 木头是好木头。松木，浸了一个月灯油。
@end
@cam free

## ch5_o_toys
@if item.whistle || flag.c5_whistle_given
  : 摊子收了。地上掉着一根泥鸟的尾巴。
@elif flag.c5_ajiu
  : 卖泥鸟的在收摊，筐里还剩一只，尾巴上一个孔。
  ? 就要这一只。
    : 他听说是给不肯说话的孩子，摆摆手，没要钱。
    @item whistle 1
    @heart qing 1
  ? 再看看。
    : 他也不急，把那只鸟摆在筐沿上，让它看灯。
@else
  : 卖泥鸟的在收摊。泥鸟尾巴上一个孔，一吹就叫，跟真的一样。
@end

## ch5_o_wallb
: 去年的榜糊了一半。底下没有人。那个人今早回洛阳去了。
> 再过十四年，他会坐在这儿写别人的名字。墙倒是同一堵。

## ch5_o_garden
: 石桌上一张宫里的花笺，压着砚台。人又叫宫里喊去了。
: 花笺反面写着：贾兄，你又没叫我。
> 他那会儿四十三。他这会儿五十七，在寻阳的牢里。

## ch5_o_cell
: 草铺空着，主人在上头等人。半截蜡烛，一只豁口碗，倒扣着，怕落灰。
@if flag.cellar=='deep'
  // 不演：她先前写的
  : 八袋陈米码在墙根。她在最上头那袋上写了个“{word}”。
@end
> 往后这儿要挤进十几个孩子。今晚只有一个，还不在家。

## ch5_o_gate
: 城门大开着。进城的，出城的，一个查的也没有。
> 走出去就是凤翔。早十四年，谁都能走。

// ───────── 五、白天的事 ─────────

## ch5_xiaoman
@if flag.c5_dufu_gone
  -> ch5_leave
@elif flag.c5_song
  小满: 他往金光门去了。走，送送他。
@elif flag.c5_dawn
  小满: 他天没亮就上去了，在断墙那边。你去看看他。
@elif flag.c5_cold
  -> ch5_choice
@elif !flag.c5_read
  小满: 杜先生在榜墙那边。草里走，别走石板，石板有声。
@else
  -> ch5_xm_day
@end

## ch5_xm_day
@goto me cl_x+-1.25,0,-.1 face=xiaoman
@face xiaoman me
@pose xiaoman sit
@prop lan at xiaoman+-.1,0,.6 model=basket
@prop tan at xiaoman+-.1,.14,.6 model=charcoal
@pose player sit
@wait 500
@cam xiaoman~me mid
@hand xiaoman lan+0,.3,0 R rub=.06 stay &
@if flag.c5_wait && !flag.c5_wait_told
  @set c5_wait_told
  @wait 900
  @hand xiaoman none
  @look xiaoman me
  小满: 师父，我一直有件事想不通。
  @cam xiaoman near
  小满: 你走的第二天，我守着摊子等你，等睡着了。
  @if flag.c5_wait=='wick'
    小满: 醒来天亮了，灯还亮着。那点油，烧不了一夜的。
    小满: 我不信神，可我谢了好几个神。
  @elif flag.c5_wait=='wake'
    小满: 梦见你叫了我一声。真真的。我还叫你看摊子。
    小满: 我醒来气坏了，梦里你都不肯多待一会儿。
  @else
    小满: 醒来手边三摞铜钱。灯少了二十四盏，钱一文不差。
    小满: 长安那会儿真好，没人看着也有人付钱。
  @end
  ? ……是啊。
    @heart jing 1
    : 她看着我。看了一会儿，把脸转过去数炭。
    @look xiaoman none
    @hand xiaoman lan+0,.3,0 R rub=.06 stay &
    小满: 我就问问。
  ? 是我。
    @heart qing 1
    @wait 900
    小满: ……你怎么不叫醒我。
    @cam xiaoman~me mid
    @look xiaoman none
    @hand xiaoman lan+0,.3,0 R rub=.06 stay &
    : 我答不上来。她也没有真的在等。
  @bond xiaoman 4
@elif again && knows.c5_cold && !flag.c5_early
  @set c5_early
  @road c5_early
  我: 小豆抱过来，放在里头。脚先搓热。
  @hand xiaoman none
  @look xiaoman me
  小满: 还没冷呢。
  我: 会的。后半夜。
  @prop bao at xiaoman/B model=babe
  @pass bao xiaoman me
  @hand me me+0,.42,.26 LR stay &
  : 她没有问我怎么知道。她把小豆抱过来，塞进我怀里，自己去找布。
@else
  @wait 700
  小满: 炭还是那一层。数了也不会多。
@end
? 灯楼上的木头，拆几根能烧一夜。 {if !flag.lantern_wood && hour>0}
  @hand xiaoman none
  @hand me none
  @prop bao off
  @prop lan off
  @prop tan off
  -> ch5_wood
? 那孩子怎么老捂着嘴？ {if !flag.c5_ajiu}
  @set c5_ajiu
  @hand xiaoman none
  @look xiaoman ajiu
  @look me ajiu
  @cam ajiu mid
  小满: 阿九。来的那天就不说话。不是哑巴，我听过他说梦话。
  @cam shitou near
  石头: 他从前有个泥哨子，会学鸟叫。跑的时候丢了。
? 写假信那个，一匹绢？ {if !flag.c5_fake}
  @set c5_fake
  小满: 她儿子两年没消息了，叫我照着口气写一封。
  我: 写了？
  小满: 写了。没收绢。饭管饱，鞋收到了。
? 天黑吧。今晚就守在这儿。
  @hand xiaoman none
  @hand me none
  @look xiaoman none
  @prop bao off
  @prop lan off
  @prop tan off
  @pose xiaoman idle
  @pose player idle
  -> ch5_dusk_ask
? 我再上去看看。
  @hand xiaoman none
  @look xiaoman me
  小满: 小心鸟。
@look xiaoman none
@look me none
@hand xiaoman none
@hand me none
@prop bao off
@prop lan off
@prop tan off
@pose xiaoman idle
@pose player idle
@cam free

## ch5_wood
@goto me cl_x+-1.25,0,-.1 face=xiaoman
@face xiaoman me
@pose player sit
@pose xiaoman sit
@wait 600
@look xiaoman none
@prop zh at xiaoman+0,.14,.36 model=draft
@hand xiaoman xiaoman+.1,.2,.36 L stay &
@hand xiaoman xiaoman+-.1,.24,.38 R r=.07 stay &
@cam xiaoman~me mid
: 她没有马上说话。她在订纸，一针，又一针。
@if flag.c2_hung
  小满: 最底下一层，左边数第三个钩子，是我的。你抱我挂上去的。
@else
  小满: 我那盏灯，挂过最底下一层。左边数第三个。
@end
@hand xiaoman none
? 那就不拆了。
  @heart qing 1
  小满: 拆。
? （等她自己说）
  @heart jing 1
  @wait 900
  小满: 拆吧。
@look xiaoman me
小满: 它本来就是拿来亮的。
? 走，一起去。（一个时辰）
  @hour
  @fade black 500
  @prop zh off
  @look xiaoman none
  @pose xiaoman idle
  @pose player idle
  @player lantern
  @goto xiaoman lantern+1.1,0,.5 now face=lantern
  @fade clear 600
  @cam lantern wide
  @hand me me+0,1.85,.36 LR stay &
  : 外头烧成了炭，里头的木头还是黄的。我顺着榫头，一根一根往下卸。
  > 榫卯。这个我会。
  : 最后一根上钉着一只铁钩，钩子上还缠着半截红绳。
  @hand me none
  @hand xiaoman xiaoman+-.1,1.75,.36 stay 900
  @prop hk at xiaoman/R model=hook
  @hand xiaoman xiaoman/R L &
  @cam xiaoman near
  : 小满把钩子摘下来，攥在手里，没说要烧。
  @prop hk off
  @set lantern_wood
  @image dengjia
  @road c5_wood
  @memo xiaoman c5_hook
  @bond xiaoman 3
  @warp xiaoman cl_x
  @novel 我和小满拆了灯楼。上元夜它有二十丈高，挂着五万盏灯，其中一盏上的字是我徒弟写的。外面烧成了炭，里头的木头还是黄的。我一根一根往下卸，每一根都看了看是谁做的。做得真好。
? 先想想别的办法。
  小满: 嗯。
@prop zh off
@look xiaoman none
@pose xiaoman idle
@pose player idle
@cam free

## ch5_dusk_ask
@if hour>0
  : 天还没黑透。
  ? 不找了。跟他们待在一起。
    @hour set 0
    -> ch5_night
  ? 还有工夫，再找找。
    小满: 那你快点。
@else
  -> ch5_night
@end

## ch5_n_lantern
@if flag.lantern_wood
  : 灯楼矮了一截。剩下的，还站着。
@else
  : 主梁烧成了炭，斜撑里头还是好木头，拆得下来。
  > 先问问小满。
@end

## ch5_n_tavern
@if flag.x_qiting_done
  @cam huabi near
  : 有一面墙没倒，上头那几道杠，熏得更黑了。
  > 那顿酒钱还挂着。再过七年，有人来结。
  @cam free
@end
@if item.charcoal || flag.c5_night
  : 瓦堆上一个浅坑。猫走了。
@elif flag.c5_stash || flag.c2_warn
  -> ch5_coal
@else
  @goto cat stove+-.72,.27,1.45,y now face=stove+-1.75,0,1.5
  : 酒肆塌了。瓦堆上蹲着一只黑猫，低头闻一条瓦缝，像是那底下应该有点什么。
@end

## ch5_coal
@goto cat stove+-.72,.27,1.45,y now face=stove+-1.75,0,1.5
@goto me stove+-1.75,0,1.5 face=stove+-.75,0,1.5
@cam me mid
: 黑猫蹲在瓦堆上，低头闻一条瓦缝。
? 扒开瓦片。（一个时辰） {if hour>0}
  @hour
  @goto cat stove+-.9,0,2.5 &
  @pose player crouch
  @hand me stove+-1.2,.24,1.5,y LR r=.07 stay &
  @cam me mid cut
  @sfx dig
  @wait 1500
  : 我扒到指甲劈了一个。灶台压塌了，后头斜着一只篓。
  @prop lou at stove+-1.3,.02,1.15,y model=basket
  @prop tan at stove+-1.3,.16,1.15,y model=charcoal
  @hand me lou+0,.2,0 LR rub=.03 stay &
  @if flag.c2_warn && !flag.c5_stash
    : 半篓炭，一点没烧着。木牌上刻着：往西了。炭留给卖灯的丫头。
    > 她数到了第十二年。她真走了。
  @else
    : 半篓炭，一点没烧着。木牌上记着账，头一行：贺监，金龟一只，不找。
    > 老头。这回算你请的。
  @end
  @hand me none
  @pose player idle
  @prop lou off
  @prop tan off
  @cam free
  @item charcoal 1
  @road c5_coal
  @heart qi 1
  @novel 我在酒肆的瓦堆底下扒出半篓炭，整整齐齐，一点没烧着，篓子上还挂着账牌。它在灶台后头等了十四年，等一场三月的雪。我抱着它往回走，抱得像偷来的。
? 天黑了，记住地方。 {if hour<1}
  : 猫在那条瓦缝上坐下来，像是替谁占着位子。
? 等会儿再来。
  : 猫看了我一眼，又低下头去闻。
@cam free

## ch5_dig
@cam pole near
: 竹竿底下，三颗石子，长着青苔。还是那么摆着。
? 挖出来。
  @act me crouch 2.4
  @sfx dig
  : 瓦罐没有裂。油纸裹了三层，一层一层剥开，里头是干的。
  : 灯芯是白的。油没有走。
  > 防潮，防虫，避光。十四年。我这辈子修得最好的一件东西。
  @set c5_dug
  @road c5_dug
  @memo xiaoman c5_stones
  @heart qing 1
? 再等等。还不到时候。
  @goto me pole d=.6
  @act me pickup 1.6
  : 我把歪了的那颗石子摆正。

## ch5_ajiu
@goto me ajiu d=.95
@cam ajiu near
@if flag.c5_whistle_given
  @prop ws at ajiu/R model=whistle
  @act ajiu give 1.6 at=me
  : 他把哨子举起来给我看，又藏回去。
  @prop ws off
@elif item.whistle
  @set c5_whistle_given
  @item whistle -1
  @prop ws at me/R model=whistle
  @act me give 1.8 at=ajiu &
  @look ajiu me/R
  : 阿九看着那只泥鸟，不敢接。
  @pass ws me ajiu
  @hand ajiu ajiu/H
  @look ajiu xiaoman
  : 他放到嘴边，没有吹，看了看小满。
  @cam xiaoman near
  小满: 夜里不能吹。
  @cam ajiu near
  @act ajiu nod 1.1
  @hand ajiu ajiu/H
  : 他点点头，把哨子含在嘴里。就那么含着。
  @hand ajiu none
  @prop ws off
  @road c5_whistle
  @bond xiaoman 3
@else
  @set c5_ajiu
  @hand ajiu ajiu/H LR &
  : 一个瘦小的男孩，两只手拢在嘴边，像捧着个东西。手里是空的。
  石头: 阿九。他从前有个泥哨子，会学鸟叫。跑的时候丢了。
@end
@cam free

## ch5_kids
@if flag.c5_night
  : 他们挤成一团，分不出谁是谁。
@elif flag.c5_willow && !flag.c5_liu
  -> ch5_liu
@elif flag.c5_kid1
  @look shitou shitou+-.1,.05,.42
  @hand shitou shitou+-.1,.05,.42 R r=.06 stay &
  @cam shitou near
  @wait 900
  石头: “鞋”字好难。我先写个“革”，剩下那半明天写。
  @hand shitou none
  @look shitou none
  @cam free
@else
  @set c5_kid1
  石头: 小满姐说你教过她三样东西。
  我: 哪三样？
  @act shitou think 1.6 &
  石头: 写字，不还价，还有灯油要省着用。
  > 后两样不是我教的。
@end

// 藏诗：咏柳。从地面上折一枝带下来
## ch5_liu
@set c5_liu
@cam cl_k2 mid
@hand me me/B 700
@prop lz at me/R model=liuzhi
@act me give 2 at=shitou &
@cam me near
: 我把柳枝拿出来。底下黑，过了一会儿他们才看清。
@cam shitou near
@plate c5_liu
石头: ……外头绿了？
> 他们是去年夏天下来的。没有人告诉过他们，已经是春天了。
@goto me shitou d=.85
@pass lz me shitou
@goto me cl_k1 &
@cam cl_k2 chuan hold
@goto ajiu shitou d=.75
@pass lz shitou ajiu
@hand ajiu ajiu/R L &
: 一只手一只手地传。谁也没有揪叶子，都是摸一摸，递给下一个。
@pass lz ajiu shitou
@cam shitou near
石头: 这么细，谁剪的？
? 有个老头也这么问过。
? 你猜呢？
  石头: 我娘。我娘剪鞋样，一点毛边都没有。
  : 没有人笑他。
我: “碧玉妆成一树高，万条垂下绿丝绦。”
我: “不知细叶谁裁出，二月春风似剪刀。”
石头: 写这个的人，几岁？
@if flag.c2_duel
  我: 我见着他的时候，八十五。拿一只金乌龟换酒喝。
@else
  我: 他活到[[八十六|c5_yongliu]]。
@end
石头: 八十多了，还不知道是谁剪的？
我: 不知道。他就是想问问。
: 石头很满意。原来大人也有不知道的。
@prop lz off
@cam xiaoman mid
小满: 是风剪的？
我: 诗里是这么说的。
@look xiaoman xiaoman+0,2.4,.7
@wait 500
: 她抬头看了看石板缝。风正从那儿钻进来，细细的一声。
小满: 那夜里得堵严实了。
小满: 剪刀又不认得叶子。
@wait 900
@hand xiaoman xiaoman+0,1.8,.34 stay
: 她撕了块旧布，把那条缝塞上，又拿手试了试。
@hand xiaoman none
@look xiaoman none
> 这首诗我背了二十多年，头一回觉得它冷。
@poem c5_yongliu
@codex c5_yongliu
@road c5_liu
@memo xiaoman c5_liu
@heart qing 1
@cam free
@novel 柳枝在地窖里传了一圈，回到我手里，一片叶子也没有少。我把那首诗念给他们听。外头念这首诗的人，都站在太阳底下，觉得春风手巧。小满听完，去把石板缝堵上了。

// 藏诗：逢入京使。信袋的夹层里
## ch5_ben
@pose player sit
@prop xd at me+0,.16,.36 model=letterbag
@hand me me+0,.24,.36 LR rub=.04 stay &
@cam cl_k1 mid
: 胡老卒的信袋，油布缝的，空了。底下还硬着一块。
? 拆开看看。
  @set c5_ben
  @prop xd to me+.62,0,.05 400 arc=.12 &
  @prop bz at me+0,.2,.4 model=benzi
  @hand me me+.13,.2,.4 L stay &
  @hand me me+-.13,.22,.4 R stay &
  @cam me hands
  : 夹层里一个巴掌大的本子，用别人扔掉的公文，翻过来订的。
  > 他不识几个字。画了人，画了马，旁边歪歪扭扭注两个字。
  @hand me me+-.03,.23,.4 R r=.05 stay &
  : “张家女，平安。”“赵队正，平安。”“卖柴的，平安。”
  > 没有纸笔的人，就托他带一句话。他怕忘，都记下来了。
  @hand me none
  @cam cl_k1 mid
  @look me xiaoman
  @wait 900
  @look me none
  @hand me me+.13,.2,.4 L stay &
  @hand me me+-.12,.22,.42 R stay &
  @sfx page
  @cam me hands
  : 最前头几页黄得厉害。有一页画着两匹马，头对着头。
  : “岑书记。无纸笔。平安。”
  > 这个人，杜甫认得。
  @hand me none
  @prop bz off
? 放着吧。人都不在了。
  @hand me none
  @prop xd to me+0,.02,.6 500 arc=.12
  : 我把信袋翻过来，口朝下，搁在箱子上。
@prop xd off
@hand me none
@pose player idle
@cam free

## ch5_box
@cam cl_box near
: 六口箱子。第三口最满，签上写着：李白。
: 纸裁得齐齐整整，订线用的是灯笼上的麻绳。
> 我想打开。我怕我一打开，今天就什么也不干了。
@cam free

// ── 裴迪 ──
## ch5_peidi
@if flag.ningbi
  裴迪: 他头一句问我，竹子浇了没有。我说浇了。我哪有空浇！
  @if flag.c5_pei_shut
    裴迪|serious: 那个兵的信，寄得到么？……寄得到就好。
  @end
  @if flag.c3_deer=='kept'
    裴迪: 等他出来，我要告诉他，那天真的是鹿。
    > 我张了张嘴。王维替我瞒了十三年，我也再瞒一阵。
  @end
@else
  -> ch5_pei_meet
@end

## ch5_pei_meet
@goto me peidi d=1.2
@cam peidi mid
: 庙门没了，佛像倒了一半，还在笑。墙角蹲着一个人，胡子拉碴。
我: ……裴迪？
@if flag.c5_soldier && !flag.c5_pei_ok
  -> ch5_pei_shut
@end
-> ch5_pei_sign

// 先替那个兵写了信，他看见了
## ch5_pei_shut
@set c5_pei_shut
@cam peidi near
@look peidi me
: 他抬头看见是我，眼睛亮了一下。然后看见了我手指头上的墨。
@prop pp at soldier/R model=sheet
@cam soldier mid
@hand soldier soldier/B 1800
: 从这儿正好望得见街口。那个兵在把一张纸往怀里塞。
@prop pp off
@cam peidi near
@look peidi peidi+-2,1,-1
: 裴迪把嘴闭紧了，脸转过去，对着墙。
> 他有话，不肯给我。他当我是那边的人了。
? 那是写给他娘的。
  : 他没有转过来。
  @cam free
? 在他边上蹲下，也对着墙。（一个时辰） {if hour>0}
  @hour
  @set c5_pei_ok
  @goto me peidi+.75,0,.1 face=soldier
  @pose player crouch
  @look peidi none
  : 外头过了两回巡街的。我们俩一起把头低下去。
  @hand peidi peidi+-.1,.04,.42
  : 他拿指头在灰上写：谁？
  我: 姓田，排第五。他娘当他打猎去了。
  : 他看着那个字，拿袖子慢慢抹掉了。
  @memo peidi c5_pei
  @hand peidi none
  @pose player idle
  -> ch5_pei_sign
? 不扰他了。
  @cam free

## ch5_pei_sign
@hand peidi peidi/H
: 他张开嘴，又马上用手捂住。
> 我认识的裴迪，掉进坑里都能讲一路。
@hand peidi peidi+-.1,1,.36
: 他竖起两根手指，又竖起八根。指指自己的脑袋，又做了个写字的手势。
? 二十八个字？拿纸来，我写。（一个时辰） {if hour>0}
  -> ch5_pei_write
? 把纸笔留给他。 {if hour<1}
  @hand peidi peidi+0,.75,.42 LR
  : 他把两只手伸给我看。十个指头都冻裂了，握不住笔。
? 你先歇着，我一会儿来。
  @hand peidi none
  : 他闭上眼，嘴唇一直在动，没有声音。
  @cam free

## ch5_pei_write
@hour
@hand peidi none
@if item.wang_ink
  @hand me me/B 700
  @prop ik at me/R model=inkstick
  @look peidi me/R
  : 我掏出辋川那半锭墨。裴迪看见它，不动了。
  @prop ik off
  @look peidi none
@end
@goto me peidi d=.85
@pose player write
: 他闭上眼睛，一个字一个字往外拿，像从怀里掏鸡蛋。
裴迪|sad: 万，户，伤，心，生，野，烟。
裴迪|sad: 百，官，何，日，再，朝，天。
裴迪|sad: 秋，槐，叶，落，空，宫，里。
裴迪|sad: [[凝碧池|c_ningbichi]]头，奏，管，弦。
@poem c5_ningbi
@sfx brush
@pass pp me peidi model=sheet
@pose player idle
: 他对着我写的，默默对了一遍口型。对完，长长地出了一口气。
裴迪: 对了。没掉。
裴迪|sad: 是摩诘兄的。他在洛阳，被他们关着，逼他做官。他吃药把嗓子弄哑了，还是不行。
裴迪|sad: 我走了十一天，一句话没说。怕一张嘴，就掉了一个字。
裴迪|smile: 贾兄，我憋死了。
裴迪|serious: 关他的那座庙，也叫[[菩提寺|c5_puti]]。我走到这儿，看见门上那三个字，腿就软了。
@if flag.ww_friend=='friend'
  裴迪|serious: 他说，贾君若在长安，会替你记。我说你怎么知道他在？
  裴迪|serious: 他说，他坐得住。坐得住的人，走不远。
  @memo wangwei c5_ww
@elif flag.ww_friend=='guest'
  裴迪|serious: 他还说起你。说你在山里坐不住，老想帮忙。
  裴迪|serious: 他说，这种时候，坐不住的人好。
  @memo wangwei c5_ww
@end
@if flag.verse_ch3_best
  裴迪|serious: 他嗓子哑着，拿手指头在地上写过一句。“{f:verse_ch3_best}”。
  裴迪|serious: 写完就抹了。我认得，是你那晚写的。一个字没错。
@end
@prop pp off
@item ningbi_poem 1
@set ningbi
@road c5_ningbi
@bond wangwei 4
裴迪|serious: 得送到凤翔去。让天子知道，他人在贼营，心不在。[[这能救他的命|c_wangwei_pardon]]。
裴迪|serious: 可城门搜得严，片纸都不许带。
? 藏在鞋底里。鞋我会修。
  @set c5_ningbi_way sole
  @heart qi 1
  裴迪: 踩着摩诘的诗走……他要是知道，准说，走轻点就是了。
? 糊进灯骨里。小满糊的灯，没人看得出来。
  @set c5_ningbi_way lantern
  @heart jing 1
  裴迪: 灯？……好。暗处的人，看不见灯里头。
? 不用纸。叫子美背下来。
  @set c5_ningbi_way memory
  @heart hao 1
  我: 他从前替人记过更长的。那位还打嗝。
  裴迪: 那我现在就去念给他听！我正愁没人听我说话！
@cam free
@novel 裴迪从洛阳走到长安，十一天，没有说过一句话。他脑子里装着王维的二十八个字，没有纸，怕一张嘴就掉了一个。我替他写了下来。他说他憋死了，接着给我讲了小半个时辰的话，全是关于一头鹿的。

// ── 田家老五 ──
## ch5_soldier
@if flag.c5_soldier
  守街的兵: 先生快走。换班的那个，脾气不好。
@else
  @cam soldier mid
  : 街口站着个兵，铁甲大了一圈，拿草绳在腰里勒着，打的是蝴蝶结。
  > 十六七岁。这条街上的草，是因为他们才长起来的。
  守街的兵: 你会写字？
  ? 会。（一个时辰） {if hour>0}
    -> ch5_sol_write
  ? 天黑了，改天吧。 {if hour<1}
    守街的兵: 改天……我也不知道我改天在哪儿。
  ? （摇头，走开）
    @act me shake 1.2
    守街的兵: 哦。
    @face soldier wallb
    : 他把脸转过去，对着墙站好。
@end
@cam free

## ch5_sol_write
@hour
@goto me soldier d=1.1
@face soldier me
@pose player write
@prop pp at me+-.05,.14,.42 model=sheet
@pose soldier crouch
@cam soldier~me mid
@look soldier pp
守街的兵: 我娘在幽州。我姓田，排第五。出来的时候，说是去打猎。
? 写你平安，叫她别惦记。
  @set c5_soldier safe
  @heart qing 1
  @look soldier me
  守街的兵: 对，对。平安。再写一句，说我长高了。
? 你想说实话吗？
  @set c5_soldier real
  @heart hao 1
  @wait 900
  @look soldier none
  守街的兵: ……写，娘，我不想打猎了。
  : 我照着写了，念了一遍。
  @act soldier nod 1.2
  : 他点点头，又叫我把那句划掉。
  @look soldier pp
  守街的兵: 别划太黑。
@pose player idle
@pose soldier idle
@look soldier none
@prop pp to me/R 300
@wait 320
@pass pp me soldier
@look soldier soldier/R
守街的兵: 你这字，怎么少笔画？
我: 我师门都这么写。
@hand soldier soldier/B 1200 &
守街的兵: 好。省墨。
@prop pp off
@look soldier none
@road c5_tian
@novel 我替一个叛军写了封家信。他十六七岁，姓田，幽州人，出门的时候别人告诉他是去打猎。我写的时候一直在想潼关那封信，想石头他爹。

// ── 杜甫，天黑以前 ──
## ch5_du_day
@goto me wall_me
@face me dufu
@prop bb at dufu/L model=benzi
@hand dufu dufu/L R rub=.02 stay &
@cam wall_me near
@if flag.c5_yueye
  杜甫: 贾兄，回去吧。天要冷了。
@elif !flag.c5_du1
  @set c5_du1
  @wait 700
  @hand dufu none
  @look dufu me
  杜甫: 有太白兄的消息没有？
  ? 没有。
    @heart jing 1
    杜甫: 有人说他上了永王的船。船头风大，他一定站在船头。
  ? 他会回来的。
    @heart qing 1
    @look dufu none
    @hand dufu dufu/L R rub=.03 stay &
    @sfx brush
    杜甫: 你说会，我就先记下。记在后头，等着勾。
    @hand dufu none
    @memo dufu c5_gou
@else
  杜甫: 第二十四户，问着了。姓陈，往南走了，有人看见。
  杜甫: 捎话回来，说苏州半夜还有人敲钟，敲得他睡不着。
  @lead fengqiao
@end
? 坐下，陪他一会儿。（一个时辰） {if hour>0 && !flag.c5_yueye}
  @prop bb off
  @hand dufu none
  -> ch5_yueye
? 信袋夹层里，有个小本子。 {if flag.c5_ben && !flag.c5_kou}
  @prop bb off
  @hand dufu none
  -> ch5_kou
? 有封信是给你的。十一年前的。 {if flag.sq_letter=='carry' && !flag.c5_sq}
  @prop bb off
  @hand dufu none
  -> ch5_sq
? 墙上还有二十四户？ {if hour<1 || flag.c5_yueye}
  @if !flag.x_seen_fengqiao && !flag.x_fengqiao_done
    杜甫: 昨天划了一户。姓陈，往南走了，有人看见。
    杜甫: 捎话回来，说苏州半夜还有人敲钟，敲得他睡不着。
    @lead fengqiao
  @end
  @hand dufu none
  @look dufu wallb
  杜甫: 有几户，怕是问不着了。先空着，不划掉。
? 我去别处看看。
  @hand dufu none
  @look dufu me
  杜甫: 草里走。
@prop bb off
@hand dufu none
@look dufu none
@cam free

## ch5_yueye
@hour
@set c5_yueye
@goto me wall_me
@pose player sit
@cam dufu~me mid
@look dufu moon
: 天上有个白月亮，薄薄的，天没黑就出来了。
: 他看了一会儿。
? 想家了？
  杜甫: 嗯。
  @look dufu none
  @prop bb at dufu/L model=benzi
  @hand dufu dufu/L R 2200 &
  : 他低头去翻本子，翻了几页，都是别人家的名字。
  @heart qing 1
? （不说话）
  @heart jing 1
  @wait 1200
  : 他也没说。过了一会儿，对着本子念了几句。
  杜甫: “今夜鄜州月，闺中只独看。”
  杜甫: “遥怜小儿女，未解忆长安。”
  @wait 900
  我: 是你想她。怎么写成了她看月亮？
  杜甫: 她那边的月亮，好看些。
  @act dufu wipe 2.2 &
  : 他用袖子擦了擦眼角，说，这儿风大。
  杜甫: 后头还有四句。那四句是写给她一个人的，不念了。
  > 后来人人都念了。
  @codex c5_yueye
  @poem c5_yueye
  @road c5_yueye
  @memo dufu c5_yueye
  @novel 他念了一首写给妻子的诗，[[《月夜》|c5_yueye]]。人在长安，诗里却没有长安，只有她一个人，站在鄜州的窗前看月亮。我问他，明明是你想她，怎么写成了她看月亮。他说，她那边的月亮好看些。
@prop bb off
@look dufu none
@bond dufu 3
@pose player idle
@cam free

## ch5_kou
@set c5_kou
@goto me wall_me+0,0,.7
@pose player sit
@cam wall_me near
@pass kb me dufu model=benzi
@hand dufu dufu/R L &
: 他接过去，先看本子是怎么订的。
杜甫: 跟我一个毛病。
: 翻到画着两匹马的那一页，他停住了。
杜甫: 岑参。我认得，我们一道登过[[慈恩寺塔|c5_censhen]]。
杜甫: 他那年头一回去安西，路上碰见个回京的使者，在马上写了四句。
杜甫: “故园东望路漫漫，双袖龙钟泪不干。”
杜甫: “马上相逢无纸笔，凭君传语报平安。”
> 那这个老卒，就是当时在底下牵马的。
: “平安”两个字底下，还有两个小字：“袖湿。”又拿墨涂掉了。
@wait 1200
> 他看见了。走到人家门口，没有说。
杜甫: 换了我，我也不说。
: 他往后翻。一页一页，几百句话，都是同两个字。
? 都说平安，那谁还信？
  杜甫: 都不信。都等着。
? 你去年那封信，写了什么？
  : 他想了想。
  杜甫: 平安。
@pass kb dufu me
@hand dufu dufu+0,.62,.4 LR stay &
: 翻到最后，还空着半页。他把本子推过来，把手伸给我看，裂得握不住笔。
杜甫: 贾兄，替我记一条。“杜甫，无纸笔。”
@hand dufu none
@pose player write
@sfx brush
: 我写了。底下该写什么，他没有说，等着我。
? “平安。”
  @pass kb me dufu
  @act dufu nod 1.2 &
  : 他看了看，点点头。
? “鞋开了口。手裂了。头发白了。”
  @pass kb me dufu
  @hand dufu dufu/R L &
  : 他一样一样看过去，拿起笔，一样一样涂掉，涂得很匀。
  杜甫: 平安。
? （空着，还给他）
  @wait 700
  @pass kb me dufu
  : 他等了一会儿，自己拿过去，慢慢添了两个字。写得很难看。
@wait 900
杜甫: 没有人带了。先记着。
@poem c5_censhen
@codex c5_censhen
@prop kb off
@hand dufu none
@road c5_kou
@memo dufu c5_kou
@heart jing 1
@bond dufu 2
@pose player idle
@cam free
@novel 那个本子上有几百句话，全是平安。岑参那首诗，我一直以为要紧的是眼泪。送信的人看见了袖子，他记下来，又涂掉了。

// 沙丘那封信到了（第四章外篇带来的）
## ch5_sq
@set c5_sq
@goto me wall_me+0,0,.7
@pose player sit
@cam wall_me near
@hand me me/B 700
@prop sq at me/R model=letter
@hand me me+0,.44,.36 LR stay &
: 我把那张纸拿出来。折痕早就磨毛了。
我: 托过三回人，没人肯带。都问杜二是谁。
@hand dufu dufu+0,.34,.3 LR stay 900
@pass sq me dufu
@hand me none
: 他先擦了手，才接过去。看得很慢。
杜甫: “鲁酒不可醉”。
杜甫|smile: 他也有喝不醉的时候。
我: 他女儿说，酒没有坏。
@wait 1500
@hand dufu dufu/B
@prop sq off
: 他没有说话，把纸贴着里衣收好，拿手按了按。
@hand dufu none
杜甫: 我还当他忘了回。
? 没有忘。是没有人认得你。
  杜甫: 那倒是。
  @act dufu laugh 1.8 &
  : 他笑了一下。这句话他听着，居然很高兴。
? （不说话）
  @hand dufu dufu/B 1600 &
  : 他隔着衣裳又摸了一回，看它在不在。
杜甫: 今天那袋信里没有我的。
杜甫: 你看，到底还是有我一封。
@road c5_sq
@memo dufu c5_sq
@heart qing 1
@bond dufu 4
@pose player idle
@cam free

## ch5_n_garden
: 石桌还在，杯子里积着雨水。墙那边的宫殿锁着门，柳树倒是绿了。
@if hour<3 && !flag.c5_aijiang
  @set c5_aijiang
  @road c5_aijiang
  : 墙根有一行炭字，写得很小：“江头宫殿锁千门，细柳新蒲为谁绿。”
  > [[《哀江头》|p_aijiangtou]]。他偷偷来过。哭都不敢出声。
@end
@if !flag.c5_willow
  ? 折一小枝，带下去给孩子们看。
    @set c5_willow
    @act me reach 1.4 &
    : 我挑了最细的一枝。折断的时候响了一声，草里的鸟都抬起头来。
    > 不能吃，也不能烧。小满要骂我。
  ? 不折。城里剩下的绿，没有几棵了。
    : 风一过，它们都朝着锁上的宫门弯腰。
@end

## ch5_n_gate
: 城门关着，只开半扇。守门的在搜一个老妇人的篮子，把鸡蛋一个个对着光看。
: 远远一点红，在城外的山上。
@image fenghuo
> 从前看见红光，我会当是灯。
: 城根底下立着一扇门。墙没有了，屋子也没有了，只剩门，和旁边半棵开着花的桃树。
: 门上有四个字，墨是湿的：“去年今日”。旁边没有人。
> 今年今日，这户人家在哪儿？……不对。这四个字，眼下还没有人写。
@lead zhuang

// ───────── 六、夜 ─────────

## ch5_night
@set c5_night
@peel off
@era 757
@fade black 900
@panel cellar
@time night
@weather snow
@music none
@player cl_k1
@warp xiaoman cl_x
@show dufu
@warp dufu cl_d
@pose dufu sit
@fade clear 1500
@cam cl_x wide
: 石板盖上了。后半夜，外头下了雪。三月的雪。
@image chunxue
@act dufu warm 4 &
: 炭烧完了。杜甫还伸着两只手，对着那盆灰烤。
石头: 先生，没有火。
杜甫: 你当它有，手就先热一点。
> “[[炉存火似红|c_duixue]]”。我以前以为那是个比喻。
@if flag.c5_early
  : 小豆在里头，裹了三层，脚是温的。这一回，她只是冷。
@else
  @prop xd at xiaoman/L model=babe
  @hand xiaoman xiaoman/B LR stay &
  : 最小的那个叫小豆，牙齿咬得直响。小满把她裹进自己衣服里，一下一下搓她的脚。
  > 小时候停暖气，外婆把我的脚揣在她肚子上。
  : 后来，不响了。
@end
小满: 师父。
小满: 她不抖了。
> 不抖了，不是暖和了。
: 小满看着那六口箱子，像是头一回看清楚那是什么做的。
小满: ……纸能烧。
@set c5_cold
@know c5_cold
-> ch5_choice

## ch5_choice
? 把那半篓炭倒进盆里。 {if item.charcoal}
  @item charcoal -1
  @set c5_fire charcoal
  -> ch5_kindle
? 把灯楼的木头架起来。 {if flag.lantern_wood}
  @set c5_fire lantern
  -> ch5_kindle
? 都挪到里间去。点那盏埋了十四年的灯。 {if flag.c5_dug && flag.cellar=='deep'}
  @set c5_fire lamp
  -> ch5_kindle
? 打开箱子。
  -> ch5_burn
? 再等一等，也许天就亮了。 {if !flag.c5_waited}
  @set c5_waited
  : 我掀开石板一条缝。雪往里飘。离天亮还有两个时辰。
  @goto me xiaoman d=.7
  @hand me xiaoman/B stay
  @cam me hands
  : 我把手放到小豆鼻子底下，数到十几下，才有一点气。
  -> ch5_choice
? 问问他们俩。 {if flag.c5_waited}
  杜甫: 贾兄，纸是干的。
  小满: 我抄的时候，挑的都是好纸。
  -> ch5_choice

// 有东西能烧，也还差一张纸引火。三首都是本作写的
## ch5_kindle
@cam cl_x mid
@if flag.c5_fire=='charcoal'
  @prop xd off
  @goto me cl_fire d=.6
  @act me pickup 1.6 &
  @prop cc at cl_fire model=charcoal
  : 黑的，沉的，哗啦一声。
  小满: ……你哪儿来的？
  我: 贺监请的。
  @goto xiaoman cl_fire d=.6
  @act xiaoman pickup 2.4 &
  : 她张了张嘴，低下头去摆炭，摆得很用力。
@elif flag.c5_fire=='lantern'
  @prop xd off
  @prop cc at cl_fire model=timber
  @prop hk at xiaoman/R model=hook
  @hand xiaoman xiaoman/R L &
  @goto me cl_fire d=.6
  @act me pickup 2 &
  : 我把木头架起来，拿刀劈了几片细的。小满把那只钩子握在手里，看着。
@else
  @prop xd off
  @goto xiaoman cl_fire d=.6
  @act xiaoman pickup 1.6 &
  @prop cc at cl_fire model=lamp
  : 里间窄，一个挨一个，正好躺满。小满把那盏灯摆在当中。
@end
@sfx tap
: 火石打了十几下。火星子落上去，都灭了。
小满: 得有张纸引一引。
杜甫: 用我的。
@cam dufu near
@hand dufu dufu/B 700
@prop dp at dufu/R model=draft
: 他从怀里摸出一叠纸，抽了一张。贴身捂得太久，潮了，光冒烟。
杜甫: ……连烧都烧不着。
@prop dp off
@prop hk off
@goto me cl_box+.75,0,.75 now face=cl_box
@goto xiaoman cl_box d=.7
@cam cl_box near
@act xiaoman pickup 1.6
@prop s3 at xiaoman/R model=sheet
@act xiaoman give 1.6 at=me &
: 小满掀开第三口箱子，从里头抽了三张，摊在我面前。
小满: 一张就够。师父，你挑。我抄的，我下不去手。
> 他传世的九百多首，我都认得。这三首，没见过。
? 《骑驴，撞着县官的轿子》。“我醉驴亦醉，何处避使君。”
  @set c5_lit_with lv
? 《谢新丰卖酒翁》。“翁数我酒钱，我数翁白发。”
  @set c5_lit_with jiu
? 《小雨》。“小雨似故人，入门无一声。”
  @set c5_lit_with yu
@prop s3 to me/R 260 arc=.02
@goto me cl_fire d=.6
@act me pickup 1.6 &
@prop s3 to cl_fire 700 arc=.02
@cam cl_x mid
: 我念了一遍，把它折成一条，塞到底下。
@prop s3 off
@sfx fire
: 火从纸角爬上来，先吃掉了题目。
@wait 900
@memo xiaoman c5_onesheet
@codex c5_yishi
@novel 火石打不着，差一张引火的纸。小满从李白那口箱子里抽了三张，叫我挑。三首后世都没有。我挑了一张，念给她听，折成一条，点着了。
-> ch5_unburned

## ch5_burn
@api huo 0
@set burned
@prop xd off
@goto xiaoman cl_box d=.6
@hand xiaoman cl_box h=.62 stay
@cam cl_box ren hold
: 小满的手按在箱盖上，没有用力，就是搁着。
> 一片虫蛀的残页，指甲盖那么大，我能趴着补三天。我没有烧过一张。
杜甫: 等一等。
@hand xiaoman none
@cam dufu near
@hand dufu dufu/B 700
@prop dp at dufu/R model=draft
: 他从怀里摸出一叠纸。字很小，写得很用力。
杜甫: 诗是给人写的。先烧我的。
@goto me cl_fire+-1.3,0,-.9 now face=cl_fire
@cam cl_fire jin hold
@goto dufu cl_fire d=.8
@hand dufu cl_fire R h=.72 1700 &
@wait 800
@prop dp to cl_fire+0,.55,0 420 arc=.03
@api huo 1
@sfx fire
@fx spark cl_fire+0,.7,0 2
@wait 900
@cam cl_fire hai hold
@plate c5_burn
: 火起来了。很亮。孩子们的脸一张一张从黑里浮出来。
@cam cl_x wide hold
: 一叠纸烧不了多久。
@prop dp off
@goto me cl_box+.8,0,-.15 now face=cl_box
@hand xiaoman cl_box LR h=.62 stay
@cam cl_box ren hold
: 小满把第三口箱子推到我面前。签上写着：李白。
小满: 师父，你来。我抄的，我下不去手。
> 他传世的九百多首，我都认得。这一首，没见过。第二首也没有。第三首也没有。
? 每烧一张，先念一遍给孩子们听。
  @set c5_burn_how read
  @hand xiaoman none
  @prop s4 at me/R model=sheet
  @hand me me/R L
  @cam me near
  @heart hao 1
  @act shitou laugh 2 &
  @act ajiu laugh 2 &
  : 有一首写他喝多了，骑驴撞上县官的轿子。孩子们笑了。小豆的眼皮动了动。
  石头: 再念一个。
? 不念。飞快地看，能记多少记多少。
  @set c5_burn_how memorize
  @hand xiaoman none
  @prop s4 at me/R model=sheet
  @hand me me/R L
  @cam me near
  @heart jing 1
  : 看一张，放一张。到后来，新的进来，就把前头的挤掉了。
  > 我一首完整的也没有留住。
? 把纸递给小满，让她自己放。
  @set c5_burn_how xiaoman
  @heart qing 1
  @hand xiaoman none
  @pass s4 me xiaoman model=sheet
  @cam me~xiaoman near
  : 我递，她放。修纸的人和抄纸的人，手都很稳。
  小满: “阳”字这儿，我写坏了，本来想重抄的。
@prop s4 off
@bond xiaoman 4
-> ch5_three

## ch5_three
@goto me dufu d=.95 now
@prop s3 at me/R model=sheet
@hand me me/R L
@cam me near
: 箱子底下，有三张是单独拿线订在一起的。我看了题目，手停住了。
@pass s3 me dufu
@hand dufu dufu/R L &
@cam dufu near
我: 子美。这个你看看。
> 后来的人说，他写了十几首给李白，李白回他的，[[就那么两三首|c_lidu_count]]。
杜甫: ……他写我数酒坛。
杜甫: 他写我数错了一个，他没有告诉我。
@if flag.burned
  : 他从头又看了一遍，嘴唇在动。小豆的手刚有一点热。
  ? 这三张留着。
    @heart qing 1
    杜甫: 贾兄。她的手才热。
  ? （什么也不说）
    @heart jing 1
    @wait 900
  杜甫|smile: 我记下了。
  杜甫: 他写了，我看见了。这就行了。
  : 火一直烧到天亮。
  > “[[当时著述，十丧其九|c_shisangqijiu]]。”我一直以为是战乱。
  > 原来是我。
  @codex c_burn
  @quote 杜甫: 诗是给人写的。先烧我的。
  @novel 李白的集子有一篇序，里面说：当时著述，十丧其九。我读过很多遍，替他可惜了很多年，一直怪罪于战乱。那天夜里我烧掉了整整一箱。有一个叫小豆的孩子活了下来。早上她醒了，说饿。
@else
  ? 你带走吧。
    @heart qing 1
    杜甫: 我过不了城门。放回去。
  ? （不说话）
    @heart jing 1
    杜甫: 放回去吧。
  杜甫: 在箱子里，总还有人会看见。
  > 没有人看见。我查过。[[十成里丢了九成|c_shisangqijiu]]，不是今夜，就是往后哪一夜。
  @pass s3 dufu me
  @goto me cl_box d=.55 now face=cl_box
  @cam cl_box near
  @act me pickup 2 &
  : 我把三张纸放回箱底，拿手压平。
  > 至少不是今夜。
  @quote 杜甫: 在箱子里，总还有人会看见。
  @novel 天亮以前，我在箱子底下翻到三首李白写给杜甫的诗，后世没有人见过。杜甫看完，叫我放回去，说在箱子里，总还有人会看见。我没有告诉他，这几箱诗后来还是散了。我只是把纸压平。那天早上小豆醒了，说饿。
@end
@prop s3 off
@prop cc off
@hand dufu none
@bond dufu 4
-> ch5_dawn_in

## ch5_unburned
@if flag.c5_fire=='charcoal'
  : 炭红了。先是一条边，后来是一片。
@elif flag.c5_fire=='lantern'
  : 木头里有陈年的灯油，火是黄的，带一点香。
  小满: 上元的味道。
@else
  小满: ……还点得着。
  : 一盏灯，四面土墙，十几个人的气。过了一会儿，墙上有了汗。
  @road c5_lampnight
  @memo xiaoman c5_lit
@end
@prop xd at xiaoman/L model=babe
@hand xiaoman xiaoman/B LR stay &
@cam xiaoman near
: 小豆又开始抖了。小满抱着她，自己也跟着抖。
小满: 好。抖就好。
@prop xd off
@hand xiaoman none
: 有了火，人就活泛了。石头去掀箱子，问哪个字念什么。
@bond xiaoman 4
-> ch5_three

// ───────── 七、簪 ─────────

## ch5_dawn_in
@set c5_dawn
@fade black 1200
@time dawn
@weather none
@player slab_x
@warp dufu dufu
@pose dufu sit
@fade clear 1500
@goto me wall_me
-> ch5_dawn

## ch5_dawn
@cam dufu wide
: 雪化了。草上全是水。
: 断墙的缝里开了一枝花。杜甫对着那枝花，不知道坐了多久。
@image luohua
@sfx crow
@tremble dufu .04
: 是鸟。
@tremble dufu none
@cam dufu jin hold
@hand dufu dufu/H L 1700 &
@wait 1700
@prop cs1 at dufu+.44,0,.4 model=cao_shi
@prop cs2 at dufu+-.12,0,.42 model=cao_shi
@prop cs3 at dufu+.36,0,.66 model=cao_shi
@prop dz at dufu+.14,1.02,.14 model=zan_fa
@prop dz to dufu+.17,.025,.5 620
@look dufu dufu+.17,0,.5
@cam wall_me zan cut hold
@plate c5_pin
: 他抬手去扶簪子。扶住了，松手，它又滑下来，掉进草里。
@if flag.c4_hairpin
  > 有一年他说，姑母嫌这孩子头发太多，费簪子。
@end
? 帮他找。
  @heart qing 1
  @goto me dufu+0,0,.62 face=dufu
  @prop dz off
  @prop zz at me/R model=hairpin
  @look dufu dufu+0,.1,.35
  @hand me dufu/H stay
  @cam me hands
  : 他低下头，让我替他簪。头发很少，很软。我试了三次。
? （坐到他旁边，一起找）
  @goto me wall_me+0,0,.7
  @hand me dufu+.17,.06,.5 1800
  @prop dz off
  @hand dufu dufu/H L stay 2600 &
  @cam dufu near
  @heart jing 1
  : 草是湿的。找着了，他自己簪，我看着。第三次才站住。
@prop zz off
@hand me none
@look dufu none
@image zanzi
@bond dufu 3
@memo dufu c5_pin
@cam dufu~me mid
杜甫: 贾兄。山还在。
杜甫: 我方才数的。南边那几座，都在。
: 本子翻到最后，还剩半页空白。
@cam wallb hua hold
@fx petal wallb+0,1.6,2.4 .4
@wait 2600
@cine c5_chunwang
@poem c5_chunwang
@illus c5_chunwang
@set c5_song
@plate c5_spring
: 他写完了，吹干，改了一个字，又改回去。
> 李白的诗里有一个影子，王维的诗里有一座假装没人的山。
> 这一首，我从头到尾找了一遍。都是真的。
杜甫: 还剩一点墨。贾兄，你也写几句。
我: 写在哪儿？
杜甫: 墙上。那二十四户底下，还有空。
@compose ch5
@if flag.verse_ch5
  @act dufu point 1.6 at=wallb &
  : 他把我写的看了一遍，拿袖子替我把墙上的灰掸掉了。
  杜甫: 好。这句是人话。
@else
  杜甫: 那就空着。空着也算一行。
@end
? 你那首里，有几个字我想问问。
  @ask c5_chunwang
? 天快亮了，走吧。
  @prop bb at dufu/L model=benzi
  @hand dufu dufu/L R 2000 &
  : 他把本子合上，拿草绳捆了两道。
  @prop bb off
杜甫: 今日雾大。雾大，好出城。
@if flag.ningbi && flag.c5_ningbi_way=='sole'
  @goto me wall_me+0,0,.75
  @hand me dufu/F stay
  @cam me hands
  : 他把脚伸过来。我把二十八个字缝进了鞋底，针脚朝里。
@elif flag.ningbi && flag.c5_ningbi_way=='lantern'
  : 小满连夜糊了一盏灯，二十八个字卷在竹骨里，外头看不见。
@elif flag.ningbi
  杜甫: 摩诘那二十八个字，背下了。裴君念了四遍，还想念第五遍。
@end
@novel 他们每个人的诗都骗过我一点。瀑布没有三千尺，山里不是没有人，月亮底下也不是三个人。我把杜甫这首从头到尾找了一遍，想找出哪怕一处。山在，草在，花上是水，鸟叫的时候他肩膀真的跳了一下，簪子真的掉进了草里。
-> ch5_gate

// ───────── 八、金光门 ─────────

## ch5_gate
@fade paper 800
@weather mist
@show xiaoman
@warp dufu gate
@warp xiaoman gate_k
@player gate_me
@fade clear 900
@cam gate wide
: 金光门开了半扇。雾里有几个人影在排队，谁也不出声。
: 小满领着孩子们站在墙后头。她给杜甫包了四个饼。
@cam dufu near
杜甫: 石头。双儿。阿九。大头。小豆……
@cam xiaoman wide
: 他一个一个看过去，一个没漏。
@if flag.c5_fourteen
  @cam dufu~xiaoman near
  杜甫: 我到了凤翔，就跟他们说，城里还有十四个。
  小满: 十五个。
  杜甫|smile: 十五个。
@else
  @cam dufu~xiaoman near
  杜甫: 我到了凤翔，就跟他们说，城里还有十三个。
  小满: 十四个。
  杜甫|smile: 十四个。
@end
@if flag.c5_whistle_given
  @pose ajiu idle
  @goto ajiu dufu+-.12,0,-.55 now face=dufu
  @hand ajiu dufu+-.05,.85,-.1 stay
  @cam dufu~ajiu near
  : 有人扯了扯他的衣角。
  阿九: 先生。
  @hand xiaoman xiaoman+-.05,1.1,.4 stay 900 &
  @cam xiaoman near
  : 小满的手停在半空。
  @cam dufu~ajiu near
  阿九: 鞋。
  @hand ajiu none
  @look dufu dufu+0,.05,.3
  @pose dufu crouch
  @hand dufu dufu/F LR &
  @cam dufu full
  : 杜甫低头。左脚的草绳松了。他蹲下去系，系好了，又拆开，重系。
  @hand dufu none
  @look dufu none
  @pose dufu idle
  @bond dufu 3
@end
? 路上别记账，看路。
  @heart qing 1
  @cam dufu near
  杜甫: 好。……那我记在心里。
  @memo dufu c5_lu
? 你的诗，会比城长久。
  @heart hao 1
  @cam dufu near
  @act dufu shake 1.6 &
  : 他想了想，摇头。
  杜甫: 我倒愿意换。
  @memo dufu c5_huan
@cam dufu~me near
杜甫: 见着太白兄，替我说一声。
@cam dufu side
杜甫: 那天他没有回头，我知道的。背挺得那么直，一看就是忍着。
@if flag.c4_look
  ? 他后来看了。等你走远以后。
    @cam dufu hands
    @prop bd at dufu/R model=bundle
    @hand dufu dufu/R L
    : 他正在系包袱，手停住了。
    @cam dufu near
    杜甫: 看见什么了？
    @cam me near
    我: 一条路。
    @wait 900
    @cam dufu close
    杜甫: ……“唯见长江天际流”。
    @cam dufu mid
    @hand dufu dufu/R L &
    : 他把包袱系好，系得比刚才慢。
    @prop bd off
    @hand dufu none
    杜甫: 这一句，我从前读错了。
  ? （没有说。他叫我别说）
    @cam me near
    > 我答应过他。
@end
@goto dufu gate_s
@cam dufu back
: 轮到他了。
@if flag.c5_soldier
  @show soldier gate_x
  @goto soldier gate_s d=.85
  @cam soldier~dufu near
  : 守门的把脸抬起来。是那个姓田的，甲还是大一圈。
  @if flag.ningbi && flag.c5_ningbi_way=='sole'
    @hand soldier dufu/F stay
    : 他摸到鞋底新的针脚。停住了。
  @elif flag.ningbi && flag.c5_ningbi_way=='lantern'
    @prop gl at soldier/R model=lantern
    @hand soldier soldier+-.12,1.45,.36 stay
    : 他举起那盏灯，竹骨上有一条很细的胶缝。
  @else
    @pass gl dufu soldier model=benzi
    @hand soldier soldier/R L
    : 他翻开杜甫的本子。一页一页，全是人名。
  @end
  @hand soldier none
  @look soldier me
  : 他看了看我。
  @if flag.c5_soldier=='real'
    守街的兵: ……这老丈，去打猎的？
    我: 嗯。打猎。
  @else
    守街的兵: 我娘也这个岁数。
  @end
  @prop gl off
  @look soldier none
  守街的兵: 走。快走。
@else
  @show guard gate_x
  @goto guard gate_s d=.85 now
  @prop gl at guard/R model=benzi
  @hand guard guard/R L
  @cam guard~dufu near
  : 饼一个一个掰开，本子抖了三遍，又去拆他的发髻。
  @if flag.ningbi && flag.c5_ningbi_way=='sole'
    @look guard dufu+0,.1,0
    : 军士看了看那双麻鞋，嫌脏，没有碰。
    @look guard none
  @elif flag.ningbi && flag.c5_ningbi_way=='lantern'
    @prop gl at guard/R model=lantern
    @hand guard guard+-.12,1.4,.36 stay
    : 军士拿起灯晃了晃，没有油，扔还给他。
  @end
  @hand guard dufu/H stay
  @prop gl at guard/R model=hairpin
  @hand guard guard+-.05,1.15,.34 stay
  @cam guard hands
  : 军士捏着那根簪子掂了掂。铜的。
  ? 军爷，那是我爹的。
    @heart hao 1
    军士: 你爹？你穿的这叫什么东西？
    我: 所以他才气白了头。
    : 后头有谁没忍住，笑了一声。那军士也扯了扯嘴角，把簪子扔在地上。
    @hand guard none
    @prop gl to guard+.3,.02,.5 450 arc=.1
    @cam dufu near
    杜甫: ……令尊知道吗？
  ? （低下头，不出声）
    @set c5_hairpin_lost
    @look me me+0,.2,.6
    @hand guard guard/B
    @prop gl off
    : 军士把簪子揣进了怀里。杜甫拔了根草，把头发绾上。
@end
@weather fog
@cam gate wu hold
@goto dufu gate+.6,0,2.6 speed=1.4
@goto dufu gate+.6,0,7 speed=1.1 &
@plate c5_gate
: 雾里只听得见草鞋的声音，一下轻，一下重。
@goto dufu gate+.6,0,7 speed=1.3
@face dufu me
: 停了一次。他回头了，我看不清脸。
@wait 1500
@goto dufu gate+.6,0,13 speed=1.2 &
@wait 1800
@hide dufu
@hide guard
@prop gl off
@look me none
@weather none
@set c5_dufu_gone
@codex c_jinguangmen
@novel 杜甫在一个有雾的早上，从金光门出了城。他回了一次头。他要走三百里山路去凤翔，脚上是一双开了口的麻鞋。后来他写自己见到天子的样子，两只袖子都露着胳膊肘。他没有写鞋。
@cam free
// 他走了，留一口气：门边还坐着一条狗（_changan_touch.js 的 c5_doggate）；小满在门里等，走过去才接 ch5_leave

// ───────── 九、小满 ─────────

## ch5_leave
@goto me xiaoman d=1.2
@prop fee at xiaoman/L model=lamp_xm_off
@cam xiaoman~me mid
@look xiaoman gate_k+1.6,1.2,1.4
@act xiaoman beckon 1.8 &
: 孩子们一个一个往回走。她数到最后一个，没有跟上去。
@look xiaoman me
小满: 你要走了。
我: 你怎么知道？
@look xiaoman me+0,.05,.1
小满: 你站的样子。脚尖朝外。十岁那年我就看见了。
@look xiaoman me
? 跟我走。出城，往南。
  @set xiaoman_leave urge
  @heart hao 1
  @if flag.c2_warn_xm
    小满: 你又叫我走。
  @else
    小满: 这些孩子，这些箱子。你扛哪个？
    我: 我都扛。
  @end
  小满: 你每回都是来了，做一件好事，走了。
  小满: 好事做完，剩下的日子是我过。
  @look xiaoman fee
  @wait 900
  : 她说完自己愣住了，像是不小心打翻了什么。
  @look xiaoman me
  小满: ……灯给你。拿着。
? 你留下，是想好了的？
  @set xiaoman_leave stay
  @heart jing 1
  小满: 总得有人在。人回来了，街上得有盏灯，不然他当走错了。
  我: 好。
  : 她等了等，等我劝她。我没有劝。
  小满: ……你倒是变了点。
@memo xiaoman c5_light
@prop fee to xiaoman/R 200
@wait 220
@pass fee xiaoman me
@hand me me+-.12,1.1,.34 R stay &
@look me fee
: 一盏灯，很小，糊得很匀，还没有点。上头一个字，墨没干透：“{word}”。
@wait 500
@look me none
@hand me none
@prop fee off
@item xiaoman_lamp 1
小满: 纸是边角料，没字的。别心疼。
@if flag.burned
  小满: 箱子我再抄。有些诗，外头还有人记得。
  小满: 杜先生问人，我问诗。差不多的活。
@else
  小满: 箱子我守着。守得住一天是一天。
@end
@bond xiaoman 5
小满: 师父。下回你来，我多大？
我: ……不知道。
小满: 那我尽量别长太快。
@if !flag.lantern_wood && !item.charcoal && !flag.c5_dug && !flag.ningbi && !flag.c5_soldier && !flag.c5_wait
  @road c5_empty
@end
@quote 小满: 那我尽量别长太快。
: 白从街那头漫过来，漫过灯楼，漫过草。
@look xiaoman none
@act xiaoman wipe 2.4 &
: 她没有挥手，拿袖子擦了一下脸，擦得满脸是灰。
@if flag.c5_whistle_given
  : 身后有鸟叫了两声。我知道是谁。
@end
@hide xiaoman
@illus shot
@novel 小满送给我一盏灯。她问，下回你来，我多大？我说不知道。她说，那我尽量别长太快。我听见底下有个孩子喊饿。她应了一声，下去了。白漫过来的时候，我最后看见的是那根竹竿，竹圈空着，让风吹得转半圈，又转回来。
@fade paper 1600
@chapter ch6

// 揭回 757：刚在底下留过东西
## ch5_back
@set c5_backed
: 酒肆的瓦堆上，多了一只黑猫。刚才没有的。它低头闻一条瓦缝。
