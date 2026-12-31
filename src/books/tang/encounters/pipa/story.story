// 外传 琵琶行（白居易）——元和十一年（816）秋，浔阳江头；揭开底下是贞元十六年（800）春，曲江
// 这一趟里的 flag（不带 x_，重玩从头来）：pp_met pp_feud(山歌) pp_heard pp_yi(移船) pp_caught pp_near pp_call(wine|flute|hush) pp_out1(她出来了)
//   pp_seat(us|over) pp_link pp_on(她过来坐下) pp_lamp pp_wine pp_drink(me|her|bai) pp_xiang(dou|zhu|none) pp_jing(win|lose) pp_hush 静了几息
//   pp_qu pp_girl pp_slip pp_name pp_gave  pp_told|pp_keep  pp_out(那张纸抽出来了)  pp_li(still|spoke) pp_cloth  pp_back pp_morning pp_counted
// 暗的：客人三回都理他了 pp_ke1 pp_ke2 → 路 guest；岸上的笛子 pp_boy1；再来一次才有：pp_first 先上她的船 → @mode x_pp_kan
// 白居易说“恬然自安”，我数着：开头一回，回灯一回，夜深一回，天亮序里一回。

## pp_start
@peel off
@fade black 1
@time night
@music none
@wait 900
@api squeak
: 黑的。有人在吹笛子。
@wait 1500
: 吹的人，大概是昨天才认识它的。
@wait 700
有人: 好了好了。歇一歇。让笛子也歇一歇。
@prop di at boy/R model=flute
@prop bcup at bai/R model=cup
@prop kcup at ke/R model=cup
@fade clear 2000
@cam party wide cut
@wait 1300
: 一条船，一桌酒，几个人。灯只点了一盏，谁也没什么话说。
@cam boy near
@act boy shake 1 &
@prop di to boy/B 420 arc=.02
: 吹笛子的孩子把笛子藏到身后。
@cam bai near
白居易: 送客不能没有音乐。这里没有。这里有这个。
白居易: 我到江州两年，恬然自安。没听过一声像样的丝竹，也恬然自安。
> 白居易。今晚是《琵琶行》。这首我背过。背到“大弦嘈嘈”，就趴下了。
@cam ke near
客人: 司马，今晚顺风。我该走了。
白居易: 急什么。喝完这杯。
@act ke drink 1.1
@look ke ke/R
客人: 这杯是空的。
@look ke none
@cam chuan near
@set pp_feud
@act chuan recite 1.6 &
: 船尾的船夫自己唱了起来。
@cam bai near
白居易|smile: 你听。山歌，村笛。呕哑嘲哳，难为听。
@goto chuan bai+-.1,0,-.75 face=bai &
@wait 2300
: 歌停了。船夫就站在他背后。
我: ……他在您后头。
@face bai chuan
@wait 700
白居易: 我说的是笛子。
@goto chuan table+-3.15,0,.1 face=table &
@emote boy ？
@codex x_pp_jiangzhou
@set pp_met
@if flag.x_pipa_done
  : 这一晚我来过。她的船就在对面，灯亮着，没有声音。
  ? 还坐在这儿，等琵琶响
    > 不急。先陪他们把这杯空的喝完。
  ? 这一回，先到她船上去
    -> pp_first
@end
@face bai table
@cam free

// ───────── 一、没有音乐的酒 ─────────

## pp_bai
@if flag.pp_morning
  -> pp_bai3
@elif flag.pp_feast
  白居易: 灯，酒。快。她要是改了主意，我可没有第二段官衔。
@else
  @cam bai near
  @look bai moon
  白居易: 你看这江。两年，没有一个人跟我说过长安话。
  @look bai bai/R
  我: 那您跟谁说话？
  @hand bai bai+-.06,.62,.36 R rub=.03 stay 2400 &
  白居易: 杜鹃。猿。都不大会聊。
  @look bai none
  @act bai point 1.4 at=bow &
  白居易: 你去船头站站。那边风大，笛子听不见。
  @face bai table
@end

## pp_ke
@cam ke near
@if flag.pp_feast
  客人: 灯都点上了。这是要到天亮了。
  @if flag.pp_ke1
    客人: 你又来看我了。今天晚上，就你一个人记得是给谁送行。
    @goto me ke d=.95
    @prop hu at me/R model=wjug
    @prop kcup at ke/R model=cup
    @cam me~ke hands
    @hand me ke/R+0,.16,0 R stay 900
    @sfx pour
    @prop hu off
    @prop mcup at me/R model=cup
    @hand ke me/R R stay 900 &
    @act me toast 1.4 at=ke
    : 我倒了一杯真有酒的，跟他碰了一下。
    @cam ke near
    @act ke drink 1.4
    客人|smile: 一路平安。这句本来该别人对我说。
    @prop mcup off
    @prop kcup off
    @set pp_ke2
  @else
    客人: 你去听吧。我也听。反正走不了。
    @set pp_ke3
  @end
@else
  @look ke ke/R
  客人: 你说，我什么时候能走？
  @look ke none
  我: 您怎么不直接走？
  @hand ke ke+.2,.06,.42 L rub=.05 stay 2600 &
  @cam ke hands
  客人: 这是我的船。
  @wait 700
  @look ke bai
  @cam ke near
  客人: 他们不下去，我走不了。
  @look ke none
  @cam party wide
  : 我看了看这一船的人。没有一个像是要下去的。
  @set pp_ke1
@end

## pp_boy
@cam boy near
@if flag.pp_feast
  @prop di to boy/R 260 arc=.02
  @look boy ppnu
  吹笛的孩子: 她弹的那个，比我的多三根弦……
  @look boy boy/R
  @wait 600
  吹笛的孩子: 不对，我没有弦。
  @look boy none
  @prop di to boy/B 260 arc=.02
@else
  @look boy bai
  吹笛的孩子: 他说的是笛子，我听见了。
  @look boy none
  ? “你吹得挺响的。”
    吹笛的孩子: 响，还是好？
    我: ……响。
    @act boy point 1.2 at=sky &
    吹笛的孩子|smile: 那也行。我爷爷在山上，他要听得见才行。
    @face boy table
  ? “你学了多久？”
    吹笛的孩子: 今天第二天。昨天比今天难听。
    > 那明天就比今天好听。账是这么算的。
  @set pp_boy1
@end

## pp_chuan
@cam chuan near
@if flag.pp_feast
  船夫: 我唱我的，他嫌他的。明天他就想听了，这地方没别的。
@else
  船夫: 我唱得不好？
  ? “好。”
    船夫: 你也没听过好的。
  ? “我没听懂词。”
    船夫: 唱的是船。船好，水好，人就那样。
  @face chuan moon
  @look chuan her
  @wait 500
  : 他往江心看了一眼。
  @act chuan point 1.4 at=her &
  @cam her far
  船夫: 那边有条茶船，停了半个月了。夜里有时候有响动。不是山歌。
  @look chuan none
  @face chuan table
@end

## pp_bow
@face me moon
@cam river wide
: 船头没有人。月亮在江心里，碎成一片一片的。
@wait 900
@set pp_heard
@api lute tune
@wait 2400
: 水上有个声音。不是笛子。
@cam bai near
@act bai drink 3 hold=.45 &
@look bai her
@emote bai ！
@wait 1200
: 白居易的杯子停在嘴边。
@prop kcup off
@prop bao at ke/B model=bundle
@pose ke idle
@cam ke~bai mid
@goto ke ke_up &
@wait 1200
: 客人背着包袱，已经走到跳板跟前，也停住了。
@cam bai near
白居易: 琵琶。
@cam ke mid
客人: 那我就——
@rest bai
@hand bai bai/H R stay 1300 &
白居易: 嘘。
@goto ke table+-1.4,0,.35 face=table &
白居易: 这个手法不是这里的。这是长安的。
? “喊她一声？”
  白居易: 我来。
? “先别出声。”
  白居易: 我就问一句。
@prop bcup off
@pose bai idle
@act bai wave 1.2
白居易|serious: 敢问——弹琵琶的，是哪一位？
@api lute stop
@api hush 1
@cam both wide cut
@wait 2200
: 停了。不弹了，也不答。
@goto chuan me d=1 &
@cam bai near
白居易: ……我声音是不是大了？
船夫: 对岸的鸭子都坐起来了。
@api hush 0
客人: 那我能走了么？
白居易: 不能。划过去。轻轻地划。
@prop lan at chuan/R model=rope
@goto chuan me d=1
@cam chuan~me mid
船夫: 她弹，咱们就动。她一停，这江上连滴水都听得见。
@cam chuan~me hands
@pass lan chuan me
: 他把拉缆的活给了我，说他要掌舵。
@prop lan off
@warp chuan chuan
@look chuan jars
@cam chuan near cut
@wait 500
@look chuan none
: 船尾没有舵。
@mode x_pp_yi
@set pp_near
@prop bao off
@warp ke ke
@pose ke sit
@pose bai sit
@face bai table
@if result=='win'
  @cam her awn cut
  @wait 900
  : 船帮挨着船帮。她拨完那一下，抬起头，看见一船的人。
  @emote ppnu ！
  @wait 700
  她: ……你们什么时候来的？
  我: 刚来。
  @look ppnu moon
  : 船头拖着一道很长的水印子。她看见了，没说。
  @look ppnu none
@else
  @cam her awn cut
  @wait 900
  : 两条船挨上了。她没有躲，也没有出来。
  她: 水鸟一只，水獭一只，人五个。
@end
-> pp_callher

// ───────── 二、千呼万唤 ─────────

## pp_callher
@cam bai near
@pose bai idle
@act bai bow 1.4 at=her
白居易: 在下江州司马，太原白居易。夜闻雅奏，不胜——不胜——
@cam her awn
@wait 1200
: 篷里没有动静。
客人: 太长了。
? “娘子，酒还热着。”
  @set pp_call 'wine'
  她: 你们船上没生火。我看得见。
? “娘子，那笛子实在太难听了。”
  @set pp_call 'flute'
  @emote ppnu 笑
  她: 我听了一个晚上了。
? “您接着弹。我们不说话。”
  @set pp_call 'hush'
  她: 你们说了一个晚上了。
@cam call wide
@act bai wave 1.6 at=her &
@act ke wave 1.6 &
@act chuan wave 1.6 at=her &
@wait 600
: 又叫了三遍。司马叫的是官话，客人叫的是“劳驾”，船夫叫的是“哎”。
@wait 600
@pose ppnu idle
@api pipa veil
@goto ppnu her
@set pp_out1
@face ppnu me
@cam her near
@wait 700
: 她出来了。琵琶竖着抱在怀里，挡住半边脸。
@hand bai bai/H R stay 1500 &
白居易: （小声）她怕生。
@hand ppnu ppnu/B R rub=.05 stay 2000 &
她: 江上潮，弦受不了。我给它挡挡风。
> 犹抱琵琶半遮面。遮的是琵琶。
-> pp_look

## pp_look
@goto chuan rail face=her &
@look ppnu ke
@wait 500
@look ppnu bai
@wait 500
@look ppnu me
: 她把我们看了一圈。看到我，停了一下。
她: 你……
我: 我？
她: 没什么。像一个递东西的。
@look ppnu none
@cam link near
@pose chuan crouch
@hand chuan rail+0,.1,.45 LR stay 1400 &
@wait 500
@set pp_link
@sfx hit_wood
@wait 500
: 两条船中间一道黑水。船夫搭了块板。
@pose chuan idle
@goto chuan table+-3.15,0,.1 face=table &
? “您过来坐？”
  @set pp_seat 'us'
  她: 你们那边几个人？
  我: 五个。
  @look ppnu tea
  @cam her awn
  她: 我这边三千斤茶。是我过去方便。
  @look ppnu none
? “我们过去坐坐？”
  @set pp_seat 'over'
  : 话还没说完，白居易已经踩上板子了。
  @goto bai her_in face=tea
  @cam tea near
  @look bai tea
  @wait 700
  @look bai box
  : 他在她船上站了一会儿。看了看茶，看了看灯，没地方坐。
  @look bai none
  @cam ke near
  @hand ke ke/H R stay 1600 &
  客人: （小声）她当家的不在。
  @goto bai table+.7,0,.95 face=table
  @cam bai near
  白居易: 我看看茶。
  > 就这么一盏茶的工夫。后来有人为它吵了几百年。
  @codex x_pp_hongmai
  她: 还是我过去吧。你们会压着我的货。
@api pipa hold
@cam link near
@goto ppnu her_a
@set pp_on
@pose ppnu sit
@codex x_pp_chuan
@prop bao at ke/B model=bundle
@pose ke idle
@cam party wide
@act bai wave 1.6 at=lampA_c &
白居易|laugh: 添酒！把灯都点上！重来！
@face ke bai
@cam ke near
客人: 重来？
@face bai ke
@hand bai bai+-.05,.75,.5 R rub=.05 stay 1600 &
白居易: 你坐下。
@prop bao off
@pose ke sit
@face ke table
@wait 500
@face bai ppnu
@cam bai~ppnu mid
她: 司马在这里，天天这么热闹？
白居易: 哪里。平日恬然自安，早早就睡了。
> 恬然自安。第二回了。
@set pp_feast
@pose bai sit
@cam free

## pp_lampn
@face me lampA_c
@cam lamp near
@goto me lampA face=lampA_c
@hand me lampA_c+0,-.72,.25,y R stay 1400 &
@wait 900
@set pp_lamp
@wait 700
@cam party wide
: 一盏，又一盏。脸一张一张亮出来。
@cam play near
: 她比声音年轻。手上没有镯子，有茶渍。
@look ppnu me
@cam play near
她: 看什么？
我: 看灯。
@look ppnu lampA_c
@wait 400
她: 灯在上头。
@look ppnu none

## pp_winen
@face me stove_c
@cam stove near
@prop hu at me/R model=wjug
@hand me stove_c+0,.12,.05,y R stay 1300 &
@wait 700
@sfx pour
@fx breath stove_c 2
: 壶坐上炉子，酒有了一点热气。
@prop hu off
@cam party wide
@pose bai idle
@prop wan at bai/R model=bowl
@goto me ppnu+.65,0,1.6 face=ppnu &
@goto bai ppnu+.15,0,.95 face=ppnu speed=1.9
@hand bai ppnu+-.02,.72,.5 R stay &
白居易|smile: 娘子先饮！不饮，不成席。
@look ppnu bai/R
@cam wine near
: 递过去的不是杯子。是碗。
@cam bai~ppnu hands
: 她看着那碗酒，没接，也没推。
@look ppnu none
? 接过来，替她喝了
  @set pp_drink 'me'
  @hand bai none
  @cam wine near
  @pass wan bai me
  @act me drink 1.6
  : 酒是温的，后劲是烫的。
  @look ppnu me
  @cam me~ppnu mid
  她: 我没叫你挡。
  我: 顺手。
  她: 下回先问。
  @look ppnu none
  @act me stumble 1.1 &
  : 甲板开始有一点斜。
? 不动，看她怎么办
  @set pp_drink 'her'
  @cam wine near
  @hand ppnu bai/R R stay 1300 &
  @wait 600
  @hand bai bai+-.03,1,.36 R stay 1800 &
  @wait 800
  : 她把碗推回去，一直推到他面前。
  @look ppnu ppnu/L
  @cam ppnu near
  她: 我这手，一会儿要按弦的。手抖了，错一个音，算您的，还是算我的？
  @look ppnu bai
  @cam wine near
  白居易: ……算我的。
  她: 那您喝。
  @look ppnu none
  @act bai drink 1.6
  @look ke bai
  @look boy bai
  @cam party wide
  : 他喝了。一桌人都觉得有道理，说不出道理在哪儿。
? “司马，您先。”
  @set pp_drink 'bai'
  @hand bai none
  @look ke bai
  @look boy bai
  @look chuan bai
  @look ppnu bai
  @cam party wide
  : 一桌人都转过去看他。
  @cam bai mid
  白居易: 我——我自然先。
  @act bai drink 1.6
  白居易|drunk: 好酒。
  @act bai cough 1
  @act bai wipe 1.6 &
  : 他眼睛红了。他说是呛的。
  @look ppnu me
  @cam me~ppnu mid
  她: 这位小友，会看账。
@look ke none
@look boy none
@look chuan none
@look ppnu none
@prop wan off
@goto bai table+.7,0,.95 face=table speed=2.2
@pose bai sit
@set pp_wine

// ───────── 三、说尽 ─────────

## pp_play
@goto me me_sit now
@face me ppnu
@pose me sit
@pose ppnu play
@api pipa play
@cam play wide cut
@wait 900
@cam ppnu hands cut
@api lute tune
@wait 600
: 她坐下，先拧轴。
@cam play near
@pose ppnu sit
@api pipa hold
@prop zhi at ppnu/R model=iou_slip scale=.7
@look ppnu ppnu/R
: 有一根轴是松的。底下垫着张纸，折得很小。她抽出来看了看，又垫回去。
@look ppnu none
@prop zhi off
@pose ppnu play
@api pipa play
白居易: 垫的什么？
她: 纸。
白居易: 什么纸？
她: 垫了十六年的纸。
@pose chuan crouch
: 拨了三两声，还没成调子，船夫已经蹲下了。
@api lute low
@cam play wide
@wait 2400
@cam chuan near
船夫: 下雨了？
@look chuan moon
: 他抬头看。天上是月亮。
@api lute high
@cam boy near
@wait 2000
吹笛的孩子: 有人在说悄悄话。
@look chuan none
@prop jiu at table+.4,-.02,.25,y model=wine_zi
@cam desk near
@act bai write 2.6 &
: 白居易蘸着酒，在桌上写字。嘈嘈，切切。
@api lute mix
@cam play over
@wait 2200
@cam bai near
白居易: （凑过来）你说，这个像什么？
? “一把豆子，撒在铜盆里。”
  @set pp_xiang 'dou'
  白居易: 豆子……圆的，脆的。再贵一点。
  @look bai table
  @cam desk near
  @wait 500
  : 他看了看桌上的盘子。
  @look bai none
  @cam bai near
  白居易|smile: 珠子。
  > 大珠小珠落玉盘。它本来是豆子。
? “珠子，掉在盘子里。”
  @set pp_xiang 'zhu'
  白居易: 你等等。
  @act bai write 2 &
  : 他把这句写在桌上，写了两遍。
  白居易: 这个我要了。
  我: 本来就是您的。
  白居易: 什么？
? “说不出来。”
  @set pp_xiang 'none'
  白居易: 说不出来就对了。
  @wait 900
  白居易: 可我得说出来。
@api lute ying
@cam play over
@wait 1800
: 滑过去了。像鸟在花底下叫了一声。
@api lute choke
@cam play near
@wait 1600
: 慢下来了。低下去了。弦像冻住了一样。
@cam boy near
吹笛的孩子: （小声）她忘了？
白居易: 没忘。她在那儿停着。
白居易: 谁都别动。
: 我站起来。这条船上有七样东西，正准备动。
@pose me idle
@mode x_pp_jing
@if result=='win'
  -> pp_held
@else
  -> pp_broke
@end

## pp_held
@api hush 1
@api moon 1
@cam moon still cut
@wait 2600
: 江心里的月亮，圆了。
@wait 1500
@cam play near cut
@wait 1000
@api hush 0
@api lute burst
@api moon .1
@wait 1800
: 她自己把它打破了。
: 像瓶子裂开，水全涌出来。像有马队冲过去。没有一个人眨眼。
@memo bai x_pipa_hush
@set pp_ok
-> pp_split

## pp_broke
@cam ewer near cut
@wait 1000
: 那只银瓶从架子上掉下来，水泼了一甲板。
@cam play near cut
@wait 500
@api lute burst
: 她没有抬头。她接着那一声，弹下去了。
@wait 1600
@cam desk near
白居易: 银瓶……乍破。
@act bai write 2.4 &
: 他低头就写。水流到他鞋边上，他没有挪。
> 我背的时候一直以为，那是打比方。
@memo bai x_pipa_broke
-> pp_split

## pp_split
@pose chuan idle
@cam play over
@wait 1100
@api lute split
@wait 900
: 四根弦，一下。
@api hush 1
@api moon 1
@cam both wide cut
@wait 1800
: 东边的船，西边的船，都没有声音。它们是什么时候围过来的，没人知道。
@cam moon still cut
@wait 3000
@cam ke near cut
@api hush 0
@pose ke idle
客人: 我能——
@look ke chuan
@wait 500
@look ke bai
@wait 500
@look ke ppnu
: 他看了看大家。
@look ke none
@pose ke sit
@face ke ppnu
客人: 我能再听一遍么。
-> pp_tale

## pp_tale
@goto me stand now
@cam play near
@hand ppnu ppnu+-.08,.5,.24 R stay 1000
@pose ppnu idle
@api pipa hold
@cam stand near
@hand ppnu ppnu+.1,.8,.18 L rub=.07 stay 1900 &
@wait 700
: 她把拨子插进弦里，理了理衣裳，站起来。
@face ppnu bai
@cam bai side
白居易: 你不是这里人。
@cam stand near
她: 长安人。家在虾蟆陵底下。
@cam ppnu near
她: 十三岁学成，名字在教坊第一部。一曲下来，红绡不知道有多少。
@codex x_pp_jiaofang
@look ppnu moon
: 她说得很顺。说过很多遍的那种顺。
@look ppnu none
@look ke ppnu
@look boy ppnu
@cam party low
她|sad: 后来弟弟从军，阿姨没了，门口的车马也没了。年纪大了，嫁了个做茶叶生意的。
@look ppnu tea
@cam bai near
白居易|sad: 商人……
@cam ppnu near
她: 上个月去浮梁了。
@codex x_pp_fuliang
@look ppnu none
她|sad: 夜深了，忽然梦见小时候的事。梦里哭，妆都花了。
@cam bai near
@look bai table
@act bai wipe 2.2 &
@wait 700
@cam ppnu side
> 她脸上没有妆。
@cam stand near
@face ppnu me
: 他低头擦眼睛的工夫，她转过来，跟我说话。
@look bai none
@look ke none
@look boy none
她: 他爱听这一段。
我: 是编的？
她: 都是真的。顺序是挑过的。
@wait 600
她|smile: 没挑过的，你想看么？
? “想。”
  -> pp_peel
? “上回看过了。” {if flag.x_pipa_done}
  : 她想了想。
  她: 那你替我记着。我有时候也记不清了。
  @set pp_gave
  @set pp_name
  -> pp_after

## pp_peel
@cam me~ppnu hands
@pass bo ppnu me
: 她把拨子放在我手里。凉的。
@codex x_pp_bo
@set pp_seen
@api lute stop
@prop bo off
@era 800
-> pp_qu

// ───────── 四、十六年前 ─────────

## pp_qu
@player qu_me
@cam qu wide cut
@api lute dance
@wait 1400
: 白天。春天。太阳晃眼睛。
: 水还是那片水，岸还是那道岸。她坐的还是那个地方。她十三岁。
@cam qu shore
@wait 700
: 曲江宴。新进士请客，全长安来看。
@codex x_pp_qujiang
@set pp_qu
@cam free

## pp_girl1
@face me girl
@cam girl near
@api lute stop
小姑娘: 你挡着我的光了。
我: 对不住。
小姑娘: 你是送绢的，还是听的？
我: 听的。
小姑娘|smile: 那站这边。这边不晃眼。
@goto me girl_me+-.95,0,-.35 face=girl
@look girl girl/L
@cam girl hands
@wait 500
: 她的手指头，有两个缠着布。
@look girl me
@cam girl~me mid
我: 疼么？
小姑娘: 弹快了就不疼。弹慢了才疼。
@look girl heap_c
@cam heap near
小姑娘: 他们扔红绡的时候最吵。我每回都在那儿弹错一个音。没有人听出来。
@look girl young
@cam girl near
小姑娘: 今天有一个听出来了。他皱了一下眉头。
@hand girl girl+-.35,1.15,.5 R stay 1800 &
@cam qu shore
小姑娘: 岸上，柳树后头那个。就他没坐下。
@look girl none
@set pp_girl
@api lute dance

## pp_heapn
@face me heap_c
@goto me heap
@cam heap near
: 红绡，青绫，整匹的锦，堆到膝盖。
@hand me heap_c+-.05,-.05,.42,y R rub=.04 stay &
@prop ming at heap_c+-.05,-.02,.42,y model=x_pp_ming
@look me ming
@cam ming near
: 每一匹上别着名字。张三郎，李十一，崔家五哥。字都写得很大。
@hand me none
@look me none
@cam heap near
> 一曲红绡不知数。数是有人数的。十七匹。
@codex x_pp_chantou
@set pp_heap

## pp_shann
@goto me shan_me
@face me shan
@cam shan mid
@prop bo2 at shan/R model=bo
@look shan girl
@hand shan shan+.1,1.2,.42 L stay 1500 &
老师傅: 别跟我说话。她在弹。
@look shan shan/R
@cam shan hands
: 他手里拿着自己的拨子，没有用。
@look shan girl
@cam shan near
老师傅: 我教了她两年。上个月起，我不在她前头弹了。
我: 为什么？
@look shan me
@cam shan~me mid
老师傅: 你爬山爬到顶，看见一个孩子坐在那儿吃果子。你还好意思喘么？
@look shan none
@codex x_pp_shancai
@set pp_shan

## pp_youngn
@face me young
@prop qian at young/L model=x_pp_qian
@hand young young/L R rub=.025 stay &
@look young young/L
@cam young near
@wait 700
: 柳树后头站着一个人，白袍子，袖口补过。
@cam qian near hold
@wait 900
: 他在数钱。数了两遍，还是七文。
@hand young none
@look young me
@cam young~me mid
新进士: 你是席上的？
我: 算是。
@look young girl
@cam young near
新进士: 我听了三支曲子。别人都送了绢。不能白听。
@look young me
我: 您也是新进士？
@prop qian off
@hand young young/B R 700 &
@cam young~me mid
新进士|smile: 十七个人里头，我最小。也最穷。
@cam young close
> 我看了看他的眉毛。四十五岁的时候，它们还是这样。
@codex x_pp_shiqi
@hand young young/B R 700
@prop zhi at young/L model=iou_blank
@prop bi at young/R model=brush
@look young young/L
@hand young young/H R 1500 &
@cam young near
: 他摸出一张纸，裁得很小，想了半天。
@look young girl
新进士: 我给她写首诗。……现在写不出来。太吵了。
@look young young/L
@act young write 2.4 &
@wait 1300
: 他写了三个字。
@prop zhi at young/L model=iou_slip
@cam young hands
我: “欠一首。”
@look young me
@cam young~me mid
新进士: 写下来，就赖不掉。
? “把名字也写上。”
  @set pp_name
  新进士: 写上名字，就是真欠了。
  @look young young/L
  @act young write 2 &
  @wait 1100
  : 他想了想，还是写了。写得比前头三个字小。
? “名字就别写了吧。”
  新进士: 也是。她又不认得我。
  @look young young/L
  @hand young young/L R rub=.02 stay 1500 &
  @cam young hands
  : 他把纸折起来。
  @look young me
  新进士: 认得字就够了。
@prop bi off
@prop zhi to young/R 200
@cam young~me hands
@pass zhi young me
@look young girl
@cam young~me mid
新进士: 劳驾，你替我递上去。那边坐的，都是送过绢的。
@look young none
@look me me/R
@cam me hands
: 纸很轻。比七文钱还轻。
@look me none
@set pp_slip

## pp_girl2
@face me girl
@api lute stop
@goto me girl+.15,0,.95 now face=girl
@cam me~girl hands cut
@pass zhi me girl model=iou_slip
@cam girl near
小姑娘: 这是什么？
我: 缠头。
@goto me girl_me+-.95,0,-.35 face=girl
@look girl girl/R
@hand girl girl+-.05,.46,.36 R stay &
@cam girl slip
@wait 500
: 她打开看了一眼，翻过来，又看了一眼。
小姑娘: 欠一首。
@wait 700
@look girl heap_c
@cam heap near
小姑娘: 十七匹红绡，一张欠条。
@look girl girl/R
@cam girl slip
: 她没有往那一堆里放。琵琶有一根轴是松的。
@api peg girl 1500
@prop zhi off
: 她把纸折小，垫在底下，拧了拧。
@look girl none
@hand girl none
@api lute one
@look girl me
@cam girl near
小姑娘|smile: 正好。
? “他会还的。”
  小姑娘: 你怎么知道？
  我: 我背过。背到一半趴下了。
  : 她没听懂，但是笑了。
? “他要是不还呢？”
  小姑娘: 那我就垫着。反正轴是松的。
小姑娘: 你下回来，他要是还了，我弹一支长的。
@look girl none
@cam qu wide
@prop xiao at girl_me+1.6,1.3,-3.2 model=x_pp_xiao
@prop xiao to heap+0,.12,-.2 1500 arc=1.3 &
@wait 900
: 又有人往台上抛红绡。她低下头，弹错了一个音。
@api lute dance
@image x_qiantiao
@set pp_gave
@novel 他们都往台上抛红绡，一匹一匹，别着写得很大的名字。只有一个人什么也抛不出来。他躲在柳树后头，借了一张巴掌大的纸，写了三个字，托我递上去。我走过那座木桥的时候想，这大概是我送过的最轻的一样东西。她把它折小了，垫在松了的琴轴底下。拧了拧，正好。
@wait 1400
@api lute stop
@prop xiao off
@prop ming off
@prop bo2 off
@era 816
-> pp_after

// ───────── 五、那一句 ─────────

## pp_after
@player stand
@face me ppnu
@pose ppnu idle
@api pipa hold
@cam stand near cut
@wait 500
@if flag.pp_seen
  @prop bo at me/R model=bo
  @look me me/R
  @cam me hands
  : 拨子还在我手里，已经焐热了。
  @look me none
  @cam me~ppnu mid
  她: 看见了？
  我: 递条子的那个……
  她: 跟你有点像。我刚才就想说。
@else
  她: 递条子的那个，跟你有点像。我一直想说。
@end
我: 他知道么？
@look ppnu bai
@look me bai
@cam bai side
她: 你看他像知道的样子么。
@look me none
@look bai moon
@cam bai near
白居易|sad: 我去年从长安来。住在湓江边上，黄芦，苦竹。早晚除了杜鹃，就是猿。
@look bai none
@act bai wipe 1.6 &
@wait 600
白居易: 两年了。恬然自安。
> 第三回。说这四个字的时候，鼻子是塞的。
白居易: 今天晚上听了你弹，才知道不是。
@codex x_pp_xu
@wait 900
白居易: 同是天涯沦落人。
@wait 800
白居易: 相逢，何必曾相识。
@wait 1200
@look ppnu me
@cam ppnu near
: 船上静了一下。她看着我。
@cam peg near
: 我看着琴轴底下那张纸。
@look ppnu none
? “其实，见过。”
  -> pp_tell
? 不说
  -> pp_keepn
? 看她 {if flag.pp_first}
  -> pp_hersay

## pp_tell
@set pp_told
@cam bai near
白居易: 谁跟谁见过？
@hand me ppnu/L R stay 1300 &
@cam me~ppnu mid
我: 琴轴底下。
-> pp_open

## pp_hersay
@set pp_told
@set pp_said
@wait 900
: 我看她。她也看我。我把嘴闭上了。
@cam stand near
她: 司马。
她: 你欠我一首。
@cam bai near
@emote bai ？
@wait 900
-> pp_open

## pp_open
@prop jiu at table+.4,-.02,.25,y model=wine_zi
@cam peg near
@api peg ppnu 1500
@set pp_out
@prop zhi at ppnu/R model=iou_slip
@api lute one
@look ppnu ppnu/R
@wait 500
@look ppnu none
@cam party low
@goto ppnu table+1.2,0,.22 face=bai
@cam ppnu~bai hands
@pass zhi ppnu bai
: 她把轴拧松，抽出那张纸，递给他。
@look bai bai/R
@cam bai side
@wait 600
@prop zhi to table+.02,-.018,.26,y 260 arc=.03
@prop zhi off
@if flag.pp_name
  @prop ban at table+.02,-.018,.26,y model=iou_half
@else
  @prop ban at table+.02,-.018,.26,y model=iou_half0
@end
@cam ban near
@sfx paper_unfold
: 折得太久了。一打开，断成两半。
@if flag.pp_name
  : “欠一首。白居易。”
  @wait 1000
  白居易: 这字不像我的。
  我: 名字也不像？
  白居易: 同名的人多。
@else
  : “欠一首。”
  @wait 1000
  白居易: 这字不像我的。
@end
@hand ppnu table+.6,.05,.2,y R stay 1900 &
@look bai jiu
@cam desk near
@wait 700
: 她指了指桌上。他蘸着酒写了一个晚上，还没有干。
@cam ban near
: 两个“一”字，都往上翘。
@look bai ppnu
@cam bai side
@wait 900
白居易: ……你是阿软？
@cam bai~ppnu mid
她: 不是。阿软住隔壁。
@cam ppnu near
她: 她那张我见过。“渌水红莲一朵开，千花百草无颜色。”
@look ppnu ban
她: 给她的是现成的。给我的，是欠着。
@look ppnu none
@emote bai 汗
@codex x_pp_aruan
@cam bai~ppnu mid
白居易: 你怎么不早说？
她: 你一上来就报官衔。我想，再听听。
@look bai ban
@hand bai ban LR rub=.012 stay 3200 &
@cam ban near
@wait 1100
: 他把两半纸拼在一起，拼了很久。
@look bai ppnu
@cam bai side
白居易: 我还。
她: 连本带利？
白居易: 连本带利。
@look bai jiu
白居易: ……那句“何必曾相识”，得改。
@cam ppnu near
她: 别改。你写“何必”，认得我的人就看得懂。
@look bai none
@heart qing 1
-> pp_ask

## pp_keepn
@set pp_keep
@prop zhi off
@wait 900
: 我没有说。
@cam stand near
@look ppnu me
@wait 900
@act ppnu nod 1
: 她等了一会儿，朝我点了点头。
@look ppnu none
@api peg ppnu 1700 &
她: （小声）留着吧。这句好。
我: 可它是错的。
她: 错的才有人写下来。
@heart jing 1
-> pp_ask

## pp_ask
@prop zhi off
@pose ppnu idle
@api pipa hold
@goto ppnu her_a face=bai &
@look bai moon
@cam bai side
白居易: 去年在鹦鹉洲，也有个人，夜里唱完了哭。我问她，她什么也不说。
@codex x_pp_yewen
@prop ban off
@look bai ppnu
@goto ppnu her_a face=bai
@if flag.pp_seen
  @cam me~ppnu hands
  @pass bo me ppnu
  @prop bo off
@end
@face bai ppnu
@hand bai bai+-.1,.85,.5 R stay 2200 &
@cam bai near
白居易: 你再坐下，弹一支。我替你写一首《琵琶行》。
@face ppnu bai
@look bai none
@cam stand near
@wait 700
: 她没有坐。
@mode x_pp_li
@cam stand near cut
@if flag.pp_li=='still'
  : 谁也没有说话。她站了很久，自己坐下了。
  @memo ppnu x_pipa_stand
@else
  @if flag.pp_word=='你还好么？'
    我: 你还好么？
    @wait 800
    她: 三千斤茶，一斤也没受潮。你呢？
    我: ……还行。
    她|smile: 你看，都是这么答的。
  @elif flag.pp_word=='后来呢？'
    我: 后来呢？
    @wait 800
    她: 后来就是今天晚上。
  @else
    我: 对不起。
    @wait 800
    她: 替谁说的？
    : 我答不上来。
    她: 那先放着。等你知道了再说。
  @end
  @memo ppnu x_pipa_word
@end
@pose ppnu sit
@pose ppnu play
@api pipa play
@cam play near
@api peg ppnu 2200 &
@wait 500
@if flag.pp_out
  : 轴底下没有纸了。她把弦拧紧，比刚才紧。
@else
  : 她把弦拧紧，紧到轴“吱”了一声。
@end
@api lute tight 3
@api moon .5
@wait 2400
: 跟刚才不一样。刚才那支，是弹给客人的。
@cam party low
@wait 500
@face bai home
@wait 300
@face ke home
@wait 300
@face boy home
@face chuan home
@act chuan sad 5 &
@act ke wipe 2.4 &
@wait 900
: 一船的人，都把脸转到没有灯的那边去了。
@hand me me/B R 700
@prop bu at me/R model=x_pp_bu
@look me me/R
@cam me hands
: 我身上有一块干净的布。只有一块。
@look me none
? 给白居易
  @set pp_cloth 'bai'
  @cam party wide
  @goto me table+1.55,0,1 face=bai
  @cam me~bai hands
  @pass bu me bai
  @look bai bai/R
  @cam bai near
  @wait 600
  @prop bu to bai/L 260
  @look bai none
  @act bai wipe 2 &
  @wait 600
  : 他接过去，看了看，拿袖子擦了脸。
  @cam me~bai mid
  我: 布是干净的。
  白居易: 袖子是九品的。湿了不心疼。
? 给她
  @set pp_cloth 'her'
  @cam me~ppnu hands
  @api lute stop
  @pass bu me ppnu
  @look ppnu me
  @cam play near
  她: 我没哭。
  @look ppnu none
  @hand ppnu ppnu+.02,.52,.26 R rub=.07 stay 3000 &
  @wait 600
  : 她是没哭。布她收下了，拿去擦了琵琶。
? 给船夫
  @set pp_cloth 'chuan'
  @cam party wide
  @goto me chuan d=.95
  @fx breath stove_c 3
  @cam me~chuan hands
  @pass bu me chuan
  @goto me chuan+1.35,0,.55 face=chuan
  @face chuan me
  @cam chuan mid
  船夫: 炉子熏的！
  @fx breath stove_c 3
  @act chuan wipe 2.4 &
  @wait 600
  : 炉子在他前头，烟往后飘。他哭得最响。
@api lute stop
@face bai table
@face ke bai
@cam ke near
客人: 哭得最多的，是谁啊？
@face boy bai
@face chuan bai
@cam party wide
@wait 900
: 大家都看司马。
@look bai bai/L
@hand bai bai+.06,.86,.4 L stay 3000 &
@cam bai side
@wait 500
: 司马看自己的袖子。青布，湿了以后更青。
@look bai none
@prop bu off
@codex x_pp_qingshan
@novel 我说不清那天晚上谁哭得最多。船夫说是炉子熏的，客人说是风吹的，吹笛子的孩子说他没有哭，他是在打喷嚏。只有她没有哭。她低着头，把一根弦拧得很紧，好像那根弦是她的，别的都是我们的。白居易的袖子湿了一大片。他说，九品的衣裳，不心疼。
-> pp_dawn

// ───────── 六、天亮 ─────────

## pp_dawn
@fade paper 1200
@api moon 0
@set pp_back
@set pp_morning
@api boat A
@time dawn
@warp bai shore_b
@pose bai write
@prop jiu off
@api pipa off
@warp ppnu home
@pose ppnu idle
@prop yan at ppnu/L model=x_pp_yan
@prop kcup at ke/R model=cup
@pose ke idle
@warp ke ke_up
@face ke shore
@warp boy shore_c
@player shore
@pose me idle
@cam dawn wide cut
@wait 500
@fade clear 1500
: 天亮了。船回到了岸边。
@cam ke near
客人: 各位。
@wait 700
客人: 这是我的船。
@wait 900
: 我们已经一个一个，从他船上下来了。
@if flag.pp_ke1 && flag.pp_ke2
  @act ke wave 1.4 at=shore
  客人|smile: 你！以后送人，记得让人家走！
  @api depart &
  @wait 1200
  @cam ke mid
  @act ke toast 5 hold=.5 at=shore &
  @wait 1200
  : 他把一只杯子举过头顶。是昨晚跟我碰的那一只。
  @cam dawn wide
  @road x_pipa_guest
  @memo ke x_pipa_guest
@else
  @api depart &
  @wait 2600
  @cam dawn wide
  : 他走了。好像没有人跟他说一路平安。
  @act me wave 1.4 at=ke &
  我: ……一路平安！
  @look ke shore
  @hand ke ke/H L stay 3500 &
  @cam ke near
  @wait 700
  : 太远了。他把手放在耳朵边上。
  @cam dawn wide
@end
@wait 900
: 风早就停了。船是撑着走的。
@cam free

## pp_bai3
@cam bai near
@if !flag.pp_counted
  @prop gao at bai+0,.34,.34,y model=juan_wo scale=1.2
  @prop bi at bai/R model=brush
  : 他坐在石头上，膝盖上摊着纸。一夜没睡，字倒是稳的。
  @pose bai sit
  @prop bi off
  @prop gao to bai/R 260 arc=.02
  @cam bai~me hands
  @pass gao bai me
  @cam bai~me mid
  白居易: 写完了。你数数。
  @look me me/R
  @cam me near
  : 太长了。从背面看都长。
  ? 数
    @hand me me/R L rub=.06 stay 3400 &
    @cam me hands
    @wait 1300
    : 我数了两遍。八十八句，六百一十六个字。
    @look me none
    @cam bai near
    白居易: 我序里写的是六百一十二。
    我: 多了四个。
    @if flag.pp_told
      白居易|smile: 多的四个，算利息。
    @else
      白居易: 那是我数错了。
      @wait 700
      白居易: 或者就让它错着。总有人会来数。
    @end
  ? “我信您。”
    白居易: 别信。我序里写六百一十二，我自己数的是六百一十六。
    @if flag.pp_told
      白居易|smile: 多的四个，算利息。
    @else
      白居易: 我想了想，没改。
    @end
  @look me none
  @codex x_pp_612
  @poem x_pipa
  @cam me~bai mid
  我: 序里怎么还写着“恬然自安”？
  @look bai me/R
  白居易: 写着呢。第四回了吧？
  @look bai me
  我: 您知道我在数？
  @act bai laugh 1.4 &
  白居易: 你数得很大声。
  @cam me~bai hands
  @pass gao me bai
  @look bai moon
  @cam bai near
  白居易: “恬然自安”，是写给长安看的。
  @look bai bai/R
  白居易: 后头那半句“是夕始觉有迁谪意”，是写给我自己的。
  @look bai none
  @set pp_counted
@else
  白居易: 还有要问的？
@end
? 指着诗问他
  @ask x_pipa
? “您歇歇吧。”
  白居易: 睡不着。我现在满脑子都是琵琶。

## pp_her3
@cam ppnu near
@if !flag.pp_named
  @look ppnu ppnu/L
  : 她搭他们的船过来，买盐。
  @look ppnu bai
  她: 写我了？
  @prop gao2 at me/R model=draft
  @look ppnu me
  @cam ppnu~me mid
  我: 写了。八十八句。
  她: 写名字了么？
  我: 没有。他没问。
  @look ppnu bai
  @cam ppnu near
  她: 我知道他没问。我等了一个晚上，看他问不问。
  @look ppnu none
  @goto ppnu me d=.62 speed=1.2
  @cam ppnu~me near
  @hand ppnu me/H R stay 2000 &
  @wait 1300
  : 她告诉了我。两个字。
  @cam ppnu near
  她: 你别写。
  我: 好。
  > 这里本来应该有两个字。
  @codex x_pp_mingzi
  @set pp_named
  @if flag.pp_told
    她: 他说多了四个字，是利息？
    我: 哪四个，他说你自己挑。
    @prop yan to ppnu+.42,.28,.05 260 arc=.02
    @cam ppnu~me hands
    @pass gao2 me ppnu
    @look ppnu ppnu/R
    @hand ppnu ppnu+-.08,1.02,.4 R rub=.03 stay &
    @cam ppnu near
    @wait 900
    : 她接过去，从头看到尾，看得很慢。
    @hand ppnu ppnu/R L stay &
    @cam ppnu hands
    她: “此时无声”。
    @look ppnu none
    @cam ppnu near
    她: 就这四个。这四个是我弹的。
    @hand ppnu none
    @prop gao2 to me/R 260
    @prop yan to ppnu/L 260 arc=.02
  @else
    她: 他写我“梦啼妆泪红阑干”。
    我: 您自己说的。
    @look ppnu moon
    她|laugh: 我知道。写得像我掉进河里了。
    @act ppnu point 1.4 at=her &
    @cam ppnu mid
    她: 我二十九，会看账，有一船茶。昨天晚上就是想弹琴。
    @look ppnu none
  @end
  @prop gao2 off
@else
  @look ppnu bai
  她: 他过几年就调回去了。你信不信？
  我: 您怎么知道？
  她: 会写这么长的人，朝廷舍不得老放在这儿。
  @look ppnu none
  我: 那您呢？
  @look ppnu her
  她: 我等茶价。
  @look ppnu none
@end

## pp_boy3
@prop di to boy/R 260 arc=.02
@look boy boy/R
@cam boy near
吹笛的孩子: 她把拨子给我看了。她说笛子没有拨子，只能靠自己。
@look boy ppnu
吹笛的孩子: 她说我第二天，她第二天的时候，邻居搬走了。

## pp_end
@prop jiu off
@face bai boy
@hand bai bai+-.05,.85,.45 R stay 1800 &
@cam boy~bai mid
白居易: 你那笛子，再吹一个。
@look boy bai
吹笛的孩子: 您说难听。
白居易: 难听。吹吧。
@look boy none
@prop di off
@cam boy mid
@api squeak
@wait 2200
@cam dawn her
: 还是难听。没有一个人让他停。
@if flag.pp_first
  @road x_pipa_first
@end
@if flag.pp_told
  @road x_pipa_told
  @memo bai x_pipa_told
  @image x_sixian
  @novel 诗写好了，八十八句。序里说六百一十二个字，我数了两遍，是六百一十六。他说多出来的四个字算利息。十六年前他欠她一首诗，欠条垫在琴轴底下，垫到纸都脆了。这件事他没有写进去。他写的是“相逢何必曾相识”。她说别改，认得她的人看得懂。我想了想，我大概是第一个看懂的。
@else
  @road x_pipa_kept
  @memo ppnu x_pipa_kept
  @image x_sixian
  @novel 他写“相逢何必曾相识”。我知道写错了，她也知道。那张欠条还在琴轴底下，纸已经折成了木头的一部分。我本来可以说的。话到了嘴边，她朝我点了点头，我就没有说。后来全天下的人都会背这一句，背得很顺。只有两个人背到这里，会停一下。其中一个，现在在岸边买盐。
@end
@if flag.pp_first
  @cam ppnu mid
  @goto ppnu plank speed=1.3
  @look ppnu bai
  @wait 700
  : 上船之前，她回头看了司马一眼。
  她: 告诉他，水鸟学得不像。
@end
@set x_pipa_done true
@fade paper 1600
@leave

// ───────── 再来一次才有：先上她的船 ─────────

## pp_first
@set pp_first
@set pp_heard
@fade paper 900
@player box_me
@api pipa off
@pose ppnu sit
@goto ppnu box+-.62,0,-.3 now face=box
@prop bi at ppnu/R model=brush
@hand ppnu box+-.05,.13,-.02 R rub=.04 stay &
@look ppnu box
@cam box near cut
@fade clear 1200
: 一条打鱼的小划子把我放在她船边。篷里一盏灯，一个人，一本账。
@look ppnu me
她: 买茶？
我: 听琴。
@look ppnu box
她: 那得等会儿。账没算完。
@look ppnu moon
: 对岸那条船上，笛子又响了。
@api squeak
@wait 1400
@hand ppnu none
她: 一个晚上了。我算错三回。
@look ppnu none
@codex x_pp_chabu
@cam free

## pp_boxn
@face me box
@cam box near
: 账本摊着。左边记茶，右边是空的，空的地方写着几行小字。
: “九月十四。司马船上请客。没有乐工。有笛子。”
: “笛子还在。”
: “笛子还在。”
她: 看账收钱。
@set pp_box

## pp_her1
@cam box near
@hand ppnu box+-.05,.1,0 R stay 900
@prop bi off
@goto ppnu her_in now
@pose ppnu sit
@api pipa hold
@cam her awn cut
: 她合上账本，把琵琶抱过来。
她: 没有人的时候，我弹这个。
@pose ppnu play
@api pipa play
@api lute dance
@wait 3000
@cam her awn hold
: 很快，很亮。她一只脚在底下打拍子。
我: 这是……《绿腰》？
@cam peg near hold
她: 别跟人说。都以为我夜里弹的是伤心的。
@codex x_pp_lvyao
@wait 900
@api lute stop
@cam both wide cut
有人: 敢问——弹琵琶的，是哪一位？
@wait 1500
@cam her awn
@api hush 1
@wait 1200
: 她没有动。
@look ppnu table
她: 这个嗓子。
@look ppnu none
@pose ppnu sit
@api pipa hold
@cam peg near
@api peg ppnu 900
@prop zhi at ppnu/R model=iou_slip
@look ppnu ppnu/R
@hand ppnu ppnu+.0,.46,.4 R stay 1700 &
@wait 900
: 她抽出琴轴底下那张纸，看了一眼，又垫回去。
@api peg ppnu 700
@prop zhi off
@look ppnu none
@api hush 0
她: 十六年前，柳树后头有个人跟人说话，就是这么咬字。
我: 那您答应一声？
@look ppnu bai
@cam peg near hold
她: 急什么。他让我等了十六年。让他划一会儿。
她|smile: 我一弹，他们就敢动。我一停，你看着。
@mode x_pp_kan
@set pp_near
@pose bai idle
@goto bai rail+-.55,0,0 now face=her
@cam bai mid cut
@fx drip bai/R 2
@wait 700
: 船帮挨着船帮。白居易站在船头，很体面，袖子上全是水。
@fx drip bai/L 2
白居易: 我们刚到。
@emote ppnu 笑
她: 是。我也刚看见。
@pose ppnu idle
@api pipa veil
@goto me her_side now
@goto ppnu her
@set pp_out1
@face ppnu bai
@cam her near
白居易: （小声，对客人）她怕生。
@act ppnu nod 1 &
@emote ppnu 笑
: 她把琵琶又往上抱了抱。我看见她在后头笑。
@goto bai table+.7,0,.95 face=ppnu &
-> pp_look
