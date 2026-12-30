// 外传 枫桥夜泊（张继）——天宝十五载（756）秋，苏州城外；尾声元丰六年（1083），同一个地方
// 这一趟里的 flag（不带 x_，重玩从头来）：fq_met fq_ladle(_how tie|take) fq_clap(_how stop|help|move) fq_crow(_how clap|wait|clod) fq_quiet fq_tree(feng|cun)
//   fq_ring 钟响了  fq_boat 上了划子  fq_land 过了河  fq_count(liu|qi|ba|none) fq_want 小和尚说还差几下  fq_n 一共敲了几下  fq_rang fq_home fq_song
//   真数：豆子撒的时候九十三，过河时又敲了七下，还差八下。报六就多敲一下（109），报八就少敲一下（107）。
// 暗的：fq_s1 听出他打鼾有数；fq_awake 他没睡；fq_door 空村的门从里头闩着；fq_master 听不见的老和尚

## fq_start
@peel off
@fade black 1
@time night
@music none
@wait 700
: 黑的。
: 有水声。有人打呼噜。有个东西在磕木头，磕一下，歇一下。
@wait 500
有人: 你踩着我的脚了。
我: 对不住。
有人: 不要紧。它反正也没睡。
@wait 400
有人: 小声些。一船人呢。
@fade clear 2200
@cam open wide cut
@wait 1500
: 一条夜航船，靠着岸。船里横着竖着，都是人，都睡了。
@cam zhang two
@act zhang beckon 1.6
张继: 坐。别踩左边那块板，它会叫。
? 坐下
  @pose me sit
  : 我挨着船帮坐下。船晃了一下，谁也没醒。
  @memo zhang x_fengqiao_foot
? 踩一下左边那块板
  @act me stumble 1 &
  @wait 250
  @sfx creak
  @emote zhang ！
  : “嘎——”。整条船翻了一个身。
  @wait 1100
  张继: ……告诉过你了。
  @pose me sit
  @memo zhang x_fengqiao_plank
@cam snore near
张继: 靠里那个打鼾的，卖漆的。上船时说自己觉轻。
@cam boatman near
张继: 船尾是船家。夜夜说梦话，跟人讲价。讲了五夜，还没成交。
@cam zhang close
我: 你都没睡？
@cam zhang near hold
张继: 睡了。睡过三回，加起来一盏茶。
张继: 我姓张，张继。字懿孙。读书人。
> 张继。写“夜半钟声到客船”的那个。我把那句咽回去了。他还没写。
我: 我听人说，你是……落了榜。
@emote zhang ？
张继: 谁说的？我中了。三年前就中了。
@act zhang think 1.4
张继: 中了，等着派官。官没派下来，长安没有了。
@wait 900
张继|smile: 所以也不算说错。是榜落了，人还在。
@codex x_fq_bang
@act zhang point 1.2
张继: 今晚有三样东西不让我睡。我坐这儿听了两更天，不敢动。
张继: 我一起来，那块板就叫。你已经站着了。
? “哪三样？”
  张继: 看不见。你站着别动，它们自己会来找你。
? “你要我去哄它们睡觉？”
  张继|smile: 哄也行，商量也行。别吵醒人。
@cam river wide
: 我不动，也不出声。黑水上慢慢有了纹路，一圈一圈，从响的地方推过来。
@codex x_fq_yan
@set fq_met
@pose me idle
@cam free

// ───────── 一、三样声音（先后随便） ─────────

## fq_zhang
@if flag.fq_home
  -> fq_ask
@elif flag.fq_ring
  张继: 桥在东头。去吧，我数着呢。
@elif flag.fq_ladle && flag.fq_clap && flag.fq_crow
  -> fq_silent
@else
  @cam zhang close
  @if !flag.fq_ladle
    张继: 有个东西一直在敲门。敲一下，等一等。很有礼貌。
  @elif !flag.fq_clap
    张继: 西边水上，三下三下的。像在催谁还钱。
  @else
    张继: 岸上那棵大树里还有一个。它一叫，我就想起还没写的信。
  @end
  张继: 站着别动，就听出来了。
@end

## fq_ladle_n
@face me ladle_c
@cam ladle_c near
: 一条空船。船帮上挂着只葫芦瓢。水推一下，它磕一下。
> 敲了半夜门的，是个瓢。
: 舱里有床叠好的被子，还有一双小孩的鞋。人不知道哪儿去了。
? 把绳子收短，系牢
  @goto me ladle_c+-.55,-.42,.85,y now
  @hand me ladle_c+0,-.1,0,y LR stay 1700 &
  @wait 900
  @set fq_ladle_how 'tie'
  : 收短了两寸。人要是回来，一伸手还摸得着。
? 把瓢取下来，带着
  @goto me ladle_c+-.55,-.42,.85,y now
  @hand me ladle_c+0,-.1,0,y stay
  @set fq_ladle_how 'take'
  @prop fq_piao at me/R model=piao
  @hand me none
  @cam me near
  @wait 700
  @hand me me/B 900
  @prop fq_piao off
  : 我把它揣在怀里。瓢底还留着一点水，凉的。
  > 借用一晚。
@set fq_ladle
@cam ladle_c near
@goto me ladle face=ladle_c now
@sfx clink
@api moon .3
@wait 900
: 静了一样。
-> fq_count_quiet

## fq_clap_n
@cam fish near
@face me fish
我: 大娘！
: 我压着嗓子喊。压着嗓子喊，跟没喊差不多。
渔婆: 谁？
我: 您能不能轻点儿？那边一船人在睡觉。
@act granny shake 1
渔婆: 鱼也在睡觉。我敲，就是不让它睡。
@act granny clap 1.4 &
@wait 250
@api knock fishlight hit_wood .8
: 三下。水底下有东西慌慌张张地跑。
渔婆: 它一慌，就往网里钻。跟人一样。
@wait 700
渔婆: 等那口钟响了，我就收。钟一响，鱼都沉底，敲也白敲。
? “半夜还有钟？”
  渔婆: 有。我娘打鱼那会儿就有。
  @set fq_ev_fish
? “就歇一会儿，行么？”
  渔婆: 歇一会儿，明早没有鱼。没有鱼，我歇得可就长了。
@look granny zhang
@act granny think 1 &
: 她朝那条黑着的客船看了一眼。
渔婆: 谁睡不着？
我: 一个读书的。姓张。
? “那您歇他这一觉。”
  @set fq_clap_how 'stop'
  渔婆: ……行。就他这一觉。
  @hand granny granny+0,.2,.38 LR stay
  @prop fq_muR to granny+-.1,.09,.36 500 arc=.02 &
  @prop fq_muL to granny+.1,.09,.36 500 arc=.02
  @hand granny none
  : 她把木头搁下了。搁得很轻，像怕它自己响。
? “我替您敲。敲完早点收。”
  @set fq_clap_how 'help'
  @prop fq_m1 at me/R model=bangzi
  @prop fq_m2 at me/L model=bangzi
  @cam me near
  @act me clap 2 &
  @wait 300
  @api knock clap hit_wood .9
  @wait 380
  @api knock clap hit_wood .8
  @wait 380
  @api knock clap hit_wood 1
  : 我在岸上捡了两块木头。敲了三十来下，胳膊酸了。
  @prop fq_m1 off
  @prop fq_m2 off
  @cam fish near
  渔婆|laugh: 你敲得像要债的。鱼倒信了。
  @act granny pickup 1.6 &
  @fx splash granny+.5,.1,.9 1
  @sfx splash
  : 网一提，白花花地响。她够了，收了。
? “您往河心挪一挪？”
  @set fq_clap_how 'move'
  渔婆: 河心没有鱼。河心只有钟。
  @prop fq_muR off
  @prop fq_muL off
  @prop fq_lu at granny/R model=oar_old
  @pose granny row
  : 话是这么说，她还是摇了两下橹。灯一点一点往外走。
  @pose granny sit
  @prop fq_lu off
@set fq_clap
@image x_yuhuo
@api moon .65
-> fq_count_quiet

## fq_crow_n
@cam crow look
: 树上黑乎乎的，一团一团。有一团在叫。叫一声，停一停，像忘了词。
? 拍一下手
  @cam me mid
  @act me clap .8
  @cam crow look
  @set fq_crow_how 'clap'
  @wait 500
  : 飞了一只。
  @api crows
  @wait 900
  : 然后是剩下的那十只。
? 扔个土块上去
  @prop fq_tu at me/R model=pebble scale=1.6
  @cam me mid
  @act me throw at=crow_c &
  @wait 640
  @prop fq_tu to crow_c 700 arc=.6 &
  @wait 250
  @cam crow look
  @set fq_crow_how 'clod'
  @wait 500
  @prop fq_tu off
  : 没打着它。打着了它邻居。
  @api crows
  @wait 900
? 站在底下，等它想起来
  @set fq_crow_how 'wait'
  @heart jing 1
  @act me think 2
  : 我陪它站了一会儿。它没想起来。
  @api moon .85
  @wait 1200
  : 月亮掉到河那边去了。树上一黑，它们忽然全都飞起来。
  @api crows
  @wait 900
: 一河都是乌鸦。
@cam niang near
@act niang startle 1.2
: 邻船的孩子哭了。整条河只有这一样，是真的能把人吵醒的。
邻船的娘子: ……哪个缺德的！
@pose me crouch
@cam me mid
> 我蹲下，假装是一截树根。
@wait 1400
@cam niang near
@hand niang niang/L rub=.03 stay 2600 &
: 她哼了两句，孩子不哭了。乌鸦换了个地方，也不叫了。
@pose me idle
@set fq_crow
@image x_wuti
@codex x_fq_wuti
-> fq_count_quiet

## fq_count_quiet
@if flag.fq_ladle && flag.fq_clap && flag.fq_crow
  @api moon 1
  : 三样都没有了。
  > 回去告诉他。他该睡得着了。
@end
@cam free

// ───────── 两样不在单子上的 ─────────

## fq_snore
@cam snore near
@if flag.fq_awake
  @goto me snore_me face=snore
  @hand me snore/B 1800 &
  : 他打得很匀。我替他掖了掖衣裳。
  打鼾的客人: ……多谢。
@elif flag.fq_s1 && flag.fq_quiet
  -> fq_snore2
@else
  : 他睡得很专心。吸气像拉锯，出气像吹哨。
  : 一、二、三……打到第九下，停一下。再从头打。
  > 停的那一下，像在听什么。
  @set fq_s1
  ? 捏一下他的鼻子
    @goto me snore_me face=snore
    @hand me snore/H 1500
    : 鼾声停了。过了一会儿，从别的地方冒了出来。
    @wait 700
    打鼾的客人: 别捏。
    : 眼睛没睁。
    @set fq_pinch
  ? 由他打
    @goto me zhang_me
    : 我走开两步，他打得更卖力了。
@end
@cam free

## fq_snore2
: 又是九下。停。
我: 你没睡。
打鼾的客人: 睡了。
我: 睡着的人不说“睡了”。
@wait 1300
@pose snore sit
@emote snore 睁眼
@look snore zhang
@wait 600
@look snore boatman
: 他睁开一只眼睛，看看左右。
@look snore me
打鼾的客人: 小声点。我一停，他们就都醒了。
我: 你是装的？
打鼾的客人: 逃出来这一路，夜里最怕静。一静，人人都在听。
打鼾的客人: 有个人打鼾，旁边的才敢睡。我闺女说的，爹打鼾，就是没有贼。
@wait 900
我: 那你自己呢？
打鼾的客人: 天亮睡。天亮就用不着我了。
@look snore none
@act snore cough 1.2
@pose snore sleep
@emote snore 闭眼
: 他咳了一声，把眼睛闭上，接着打。
@set fq_awake
@set x_fq_snorer
@codex x_fq_night
@road x_fengqiao_snore
@heart qing 1
@cam free

## fq_door_n
@cam village near
: 三间草房。锅还在灶上，锅里是雨水。
@goto me village_w+0,0,-.35 face=village_w+0,0,2
@act me push 1.6
: 我推了推中间那扇门。没推动。
> 空村子的门，怎么是从里头闩上的？
@wait 900
@goto me village+-1,0,-2.4 speed=1.5 &
: 我把手收回来，走开了。走得很响，好让里头听见我走了。
@set fq_door
@heart qing 1
@cam free

// ───────── 二、太静了，然后是钟 ─────────

## fq_silent
@set fq_quiet
@api moon 1
@goto me zhang_me face=zhang
@pose me sit
@cam zhang two
: 没有瓢。没有木头。没有乌鸦。打鼾的正好停在第九下。
@wait 2600
@cam zhang close
张继: ……
@wait 1500
张继: 太静了。
我: 你不是嫌吵么？
张继: 刚才睡不着，我还能怪那只瓢。
@wait 1000
@if flag.fq_clap_how=='stop'
  张继: 那位大娘也歇了。为我歇的？……这下更不好意思睡不着了。
@elif flag.fq_clap_how=='help'
  张继: 后来那三十下是你敲的吧。节拍不对。我数着难受。
@else
  张继: 灯倒是走远了。远了好看。
@end
@cam river wide
张继: 岸上黑的那一片，是什么？我看了半夜，没看出来。
? “枫树。”
  @set fq_tree 'feng'
  张继: 枫树好。夜里也是红的，就是没人看见。
? “是个村子。一盏灯也没有。”
  @set fq_tree 'cun'
  张继: 有村子，没有灯？
  我: 门都关着。
  @wait 900
  张继: 种地的都征去当水兵了。没走的，也不敢点灯。
  @codex x_fq_cun
@cam zhang close
@act zhang think 1.6
张继: 那就我、它，还有那点渔火。你看我，我看你。谁也不先睡。
@wait 1800
@api toll 1
@wait 2900
@cam river wide
: 有什么从水面上过来了。脚底下的船板先知道，然后才是耳朵。
@wait 1800
@cam zhang close
张继: 你听见了？
我: 听见了。
张继: 真听见了？
我: 真的。
@act zhang nod 1.2
张继|smile: 那就好。前几夜我也听见，不敢问人。
@cam snore near
打鼾的客人: ……半夜哪有敲钟的。睡觉。
> 说梦话还能接上茬。
@cam zhang close
@set fq_ring
张继: 对岸有座寺，白天看得见。这个时辰，敲给谁听？
@if again
  ? “我去看看。”
    -> fq_go
  ? “这回我不去了。陪你听。”
    -> fq_stay
@else
  -> fq_go
@end

## fq_go
我: 我去看看。
张继: 河上什么也看不见。
我: 听着走。
@act zhang point 1.2
张继: 桥在东头。……劳驾一件事。
张继: 从你离岸那一下起，你也数着。我一个人数，数到七就走神。
张继: 回来咱们对账。
@memo zhang x_fengqiao_count
@novel 船上人人都睡了，只有张继醒着，还有他的脚。他是中过进士的，不是后来人说的落榜。榜还在，长安不在了。我替他把一河的声音都哄睡了，瓢、木头、乌鸦。最后剩下的那个，在他自己身上，我哄不了。然后钟响了。
@pose me idle
@cam free

## fq_bridge
@cam soldier near
@face me soldier
守桥的兵: 站住。桥封了。
我: 我去对岸寺里。
守桥的兵: 日落封桥，日出开桥。天亮再来。
我: 这叫什么桥？
守桥的兵: 封桥。
我: 枫树的枫？
守桥的兵: 封起来的封。……还有枫树的枫？
@face soldier crow
@wait 700
: 他扭头看了看岸上那些树。看了好一会儿。
@face soldier me
守桥的兵|smile: 那敢情好。守了两年，我一直当它是骂人的。
@codex x_fq_bridge
我: 你听见钟了么？
守桥的兵: 当值，什么也不听。……九十了吧。响满了我换岗。
@wait 800
@act soldier point 1.2 at=skiff
守桥的兵: 桥底下有条小划子，寺里的。没人看着。
@face soldier crow
@wait 500
: 他把脸转过去，看枫树。
守桥的兵: 我也没看着。
@set fq_bridge_ok
@cam free

## fq_skiff
@cam skiff mid
: 一条小划子，一根篙。对岸什么也没有，只有黑。
@set fq_boat
@set fq_spill
@time night
@mode x_fq_pole
-> fq_landed

// ───────── 三、寺 ─────────

## fq_landed
@set fq_land
@cam land wide cut
@wait 700
: 石埠上有东西往下滚。嗒，嗒，掉进水里。
@cam me near
@act me pickup 1.4
@prop fq_dou1 at me/R model=dou1
@cam me hands
: 我捡起来一颗。是黄豆。
@prop fq_dou1 off
@cam free

## fq_boy1
@cam bell wide
: 钟亭里一盏灯。一个小和尚蜷在台基边上，睡着了。
: 脚边两只碗。一只空的，一只扣着。
@goto me boy d=1.3
@cam boy near
@act me pat 1
@pose boy idle
@emote boy ！
小和尚|surprise: 没睡！我没睡！
小和尚: 几下了？
@look boy beans
@cam beans near
@wait 600
@act boy startle 1 &
: 他低头看见碗，脸一下子白了。
@look boy none
@cam me~boy near
小和尚|sad: 豆子。
我: 拿豆子数的？
小和尚: 一百零八颗。敲一下，挪一颗。挪完睡觉。
小和尚: 我挪到九十三，闭了一下眼。睁开，碗就翻了。
我: 可是钟还在响。
小和尚: 手自己敲的。手没有数。
@codex x_fq_108
@wait 700
小和尚: 师父说，少一下也不行。
我: 少一下会怎样？
小和尚: 不知道。师父耳朵听不见，我问什么他都说“好”。
@wait 700
@act boy point 1
小和尚: 你从河上来的？你上了船，听见几下？
? “六下。”
  @set fq_count 'liu'
  @set fq_want 9
  小和尚: 九十三，加六……
  @call fq_bai
  小和尚: 还差九下。
? “七下。”
  @set fq_count 'qi'
  @set fq_want 8
  小和尚: 九十三，加七……一百！
  @act boy cheer 1.4 &
  : 他高兴坏了。整数好算。
  小和尚: 还差八下。
? “八下。”
  @set fq_count 'ba'
  @set fq_want 7
  小和尚: 九十三，加八……
  @call fq_bai
  小和尚: 还差七下。
? “没数。”
  @set fq_count 'none'
  @set fq_want 8
  @wait 900
  小和尚: 你也没数。
  我: 我也没数。
  @look me beans
  @look boy beans
  : 我们俩对着那只空碗，站了一会儿。
  @look me none
  @look boy none
  小和尚: 那就……敲到不亏心为止。
@if flag.fq_ladle_how=='take'
  @prop fq_piao at me/R model=piao
  @cam me~boy hands
  @pass fq_piao me boy
  : 碗磕了个口子，豆子往外漏。我把怀里那只瓢给了他。
  @cam boy near
  小和尚|smile: 这个好。这个翻不了。
  @set fq_gave
@end
@cam bell side
@prop fq_piao off
@act boy point 1.2 at=bell_c
小和尚: 你敲。我胳膊不是我的了。
我: 敲给谁听的？
小和尚: 没人听。都睡了。
我: 那敲它做什么？
@act boy think 1.4
小和尚: 师父说，万一有人没睡呢。
@wait 1100
@mode x_fq_bell
-> fq_rung

## fq_bai
@cam me~boy hands
@act boy think 1.2
@act me give hold=.5 &
@hand boy me/R stay 2400 &
: 他掰手指头。手指头不够，借了我的。
@rest me
@cam me~boy near

## fq_rung
@set fq_rang
@cam bell near cut
@if flag.fq_count=='none'
  小和尚: 亏心么？
  -> fq_more
@else
  @act boy cheer 1.4
  小和尚|laugh: 一百零八！够了够了！
  -> fq_more
@end

## fq_more
: 绳子还在我手里。最后那一声正在过河，还没走到头。
? 松手
  @goto me bell face=bell_c
  @hand me bell_c+0,-.36,2.6,y
  : 我把撞木扶稳，等它自己停。
  @hand me none
  -> fq_boysleep
? 再敲一下
  @goto me bell face=bell_c
  @act me push &
  @wait 350
  @api strike 1
  @if flag.fq_n==107
    @set fq_n 108
  @elif flag.fq_n==108
    @set fq_n 109
  @else
    @set fq_n 110
  @end
  @wait 1400
  @emote boy ！
  小和尚: 多了！
  我: 多的算我的。
  @set fq_extra
  @wait 700
  -> fq_boysleep

## fq_boysleep
@image x_yeban
@act boy think 1
小和尚: 你说，真有人没睡么？
? “有。”
  我: 有。我数了数，七八个。
  小和尚: 那他们怎么不说？
  我: 都以为就自己一个。
? “回去我替你问问。”
  小和尚: 有的话，你叫他早点睡。
  : 他想了想。
  小和尚: 不然我白敲了。
@pose boy sleep
@wait 900
: 说完他就睡着了。话是坐着说的，人是躺着的。
@novel 我替一个孩子敲了几下钟。绳子很粗，木头很沉，声音出去以后就不归我管了。它过了河，碰见一个哄孩子的，一个不许听钟的，一个装睡的，还有一扇从里头闩上的窗。他们都没有出声。钟是敲给没睡的人的，没睡的人都以为，全天下只剩自己一个。
@cam free

## fq_master_n
@goto me master d=1.4
@cam pillar near
@face me master
@hand master bell_c+1.77,-.72,1.77,y r=.12
: 柱子后头站着个老和尚，一只手掌贴着木头。
我: 师父，吵着您了？
@hand master master/H 900
@act master shake 1.2 &
: 他指指自己的耳朵，摇摇头。
@wait 700
老和尚: 响么？
: 听不见的人问我，响不响。
@act me nod 1.2
: 我使劲点头。怕他看不清，又点了一回。
老和尚: 那就好。
老和尚: 敲了四十年，后二十年没听见过。夜夜问那孩子，响么。他说响，我就去睡。
@goto master me d=.85
@cam master~me hands
@act me give hold=.5 &
@hand master me/R rub=.02 stay &
@wait 900
: 他拉过我的手，在掌心里慢慢写了个数。
@if flag.fq_n==107
  : 一百零七。
  > 他是拿手掌数的。一下也没漏。
  @wait 900
  @hand master me/R LR stay
  : 他没有别的话，只把我的手指头合上，像还我一样东西。
  @hand master none
  @rest me
  @cam pillar near
  ? 回去补一下
    @goto me bell face=bell_c
    @cam bell near
    @act me push &
    @wait 350
    @api strike 1
    @wait 1600
    @set fq_n 108
    @set fq_fixed
    @cam pillar near
    @hand master bell_c+1.77,-.72,1.77,y r=.12
    : 他的手掌在柱子上停了一会儿，拿下来了。
    @hand master none
    老和尚|smile: 好。
  ? 不补了
    我: 少一下，要紧么？
    : 他没听见。可是他答了。
    老和尚: 有人在等。
@elif flag.fq_n==108
  : 一百零八。
  > 他是拿手掌数的。一下也没漏。
  老和尚|smile: 好。
@else
  : 一百零八。又在旁边，另点了一个点。
  > 多的那一下，他单记着。
  老和尚: 这个，不是给佛的。
  @wait 700
  老和尚|smile: 也好。
@end
@hand master none
@rest me
@set fq_master
@road x_fengqiao_master
@heart jing 1
@cam free

## fq_back
@if !flag.fq_master
  @cam me mid
  @act me crouch 1.6
  @look me bell
  : 我解开划子。钟亭那边，柱子后头好像站着个人。
  @look me none
  ? 先回去看看
    @fade black 500
    @warp me bell
    @fade clear 700
    -> fq_master_n
  ? 走吧
    -> fq_leave_temple
@else
  -> fq_leave_temple
@end

## fq_leave_temple
@fade black 1300
: 回去的路短得多。
: 天有点灰了才看出来，我绕了半夜的那几片苇滩，一共就那么大。
-> fq_dawn

// ───────── 四、对账 ─────────

## fq_dawn
@set fq_home
@api skiffTo 3.2 1 -90
@api moon 1
@time dawn
@pose me sit
@prop fq_lu off
@if flag.fq_n==107
  @cam dawn wide cut
  @warp me zhang_me
  @fade clear 1800
  -> fq_d107
@elif flag.fq_n==108
  @pose zhang sleep
  @warp me zhang_me
  @cam dawn wide cut
  @fade clear 1800
  @if flag.fq_stayed
    -> fq_dstay
  @else
    -> fq_d108
  @end
@else
  @cam dawn wide cut
  @warp me zhang_me
  @fade clear 1800
  -> fq_d109
@end

## fq_d107
@road x_fengqiao_107
@memo zhang x_fengqiao_n107
: 张继坐在原来的地方，一动没动。眼睛是红的。
@cam zhang close
张继: 一百零七。
@wait 900
张继: 我知道该是一百零八。前几夜都是。所以我等。
张继: 等一下也不费事。我想，它总要来的。
@wait 700
张继: 鸡叫了。
? “是我数错了。”
  我: 末了那几下是我敲的。我数错了。
  @act me give hold=.5 &
  @cam me~zhang hands
  @emote zhang ！
  : 他看着我的手。手心有两个水泡。
  @rest me
? 把手藏到身后
  @hand me me+-.12,.35,-.14 LR stay &
  @cam me~zhang mid
  @look zhang me
  : 他还是看见了。两个水泡，很新。
  @hand me none
@cam zhang close
@act zhang shake 1
张继|smile: 不怪你。敲满了，我就睡着了。睡着了，谁写？
-> fq_poem

## fq_d108
@road x_fengqiao_108
@memo zhang x_fengqiao_n108
@call fq_xu
@cam boatman near
@hand boatman boatman/H stay &
船家: 嘘——
: 船家醒了，站在船尾，拿一根指头竖在嘴上。
@cam zhang close
: 张继坐着坐着，歪在船帮上，睡着了。
船家: 上船五夜，头一回。
@cam snore near
@act snore beckon 1.4
@hand snore snore/H rub=.05 stay 1800 &
: 一船人都醒了，谁也不出声。卖漆的比划着跟人借梳子。
@cam niang near
@hand niang niang/L stay
: 邻船的娘子捂着孩子的嘴。孩子没哭。她也捂着。
@cam zhang close
: 他手底下压着一张纸，墨是新的。
@wait 700
张继: ……一百零八。
@emote me ！
: 眼睛闭着。是梦话。
张继: 末了那八下，手生。
-> fq_poem

## fq_xu
// 天亮，他睡着了：纸压在他手底下
@prop fq_paper at zhang+.3,.02,.42 model=sheet
@hand zhang fq_paper stay &

## fq_dstay
@call fq_xu
@cam boatman near
@hand boatman boatman/H stay &
船家: 嘘——
: 船家站在船尾，拿一根指头竖在嘴上。一船人都醒了，谁也不出声。
@cam niang near
@hand niang niang/L stay
: 邻船的娘子捂着孩子的嘴。孩子没哭。她也捂着。
@prop fq_dd at soldier/R model=diaodou
@goto soldier plank+4.6,0,1 now
@cam plank wide cut
@goto soldier plank+.9,0,.5 speed=1.1 &
: 桥开了。守桥的换了岗，拎着刁斗往回走，走到咱们船边，踮起了脚。
@cam zhang close
: 张继歪在船帮上睡着，手底下压着一张纸，墨是新的。
> 他什么时候起来写的？我明明一直坐在这儿。
@emote me …
> ……我好像也睡着了。
-> fq_poem

## fq_d109
@road x_fengqiao_109
@memo zhang x_fengqiao_n109
@pose zhang write
: 张继盘着腿坐着，正拿船帮当桌子，写什么。
@cam zhang close
@pose zhang sit
@prop fq_paper at zhang/L model=sheet
张继: 多了。
我: 什么多了？
张继: 一百零八下，是敲给庙里的。我数得清楚。后头又来一下。
@wait 900
张继: 那一下，是给谁的？
? “给你的。”
  @wait 600
  @act zhang bow hold=.4 &
  @fx breath zhang/L .5
  : 他低头吹墨，吹了很久。墨早干了。
  @rest zhang
  张继|smile: 收着了。
? “手滑。”
  张继|smile: 滑得好。
  张继: 我那会儿正要哭。它一响，我愣了一下，忘了哭到哪儿了。
-> fq_poem

## fq_poem
@if flag.fq_n==108
  @hand me fq_paper stay
  @prop fq_paper at me/R model=sheet
  @hand me none
@else
  @prop fq_paper at zhang/R model=sheet
  @cam zhang~me hands
  @pass fq_paper zhang me
@end
@cam me near
@look me none
: 我拿过来看。字小，挤在一起，像船舱里的人。
@prop fq_paper off
@cam river wide
: 月落乌啼霜满天，
@if flag.fq_crow_how=='wait'
  > 乌鸦是自己飞的。
@else
  > 乌啼那一段，有我的份。
@end
: 江枫渔火对愁眠。
@if flag.fq_tree=='cun'
  > “枫”字写得潦草。你要说它是“村”，也行。
@else
  > “枫”字写得潦草，差一点就成了“村”。
@end
: 姑苏城外寒山寺，
: 夜半钟声到客船。
@wait 1400
@poem x_fengqiao
@codex x_fq_san
@cam zhang close
@if flag.fq_stayed
  我: 你又没写他们。
  : 我只是小声说了一句。没想到他答了，眼睛还闭着。
@elif flag.fq_n==108
  我: 那是我敲的。
  : 我只是小声说了一句。没想到他答了。
  张继: 知道。
  我: 那你怎么不写？
  @wait 700
  @face zhang river
  @wait 600
  : 他翻了个身。我以为他不说了。
@else
  我: 敲钟的是我。
  张继: 知道。手上有泡。
  我: 那你怎么不写？
  @wait 900
@end
张继: 一个人没睡，是诗。
@wait 700
张继: 两个人没睡，是聊天。
@if flag.fq_stayed
  我: 那七八个人没睡呢？
  @wait 900
  张继: 是夜市。
@end
@wait 1500
@if flag.fq_stayed
  > 行吧。夜市就夜市。
@elif flag.fq_awake || flag.fq_door
  > 何止两个。我想告诉他，那一夜这条河上，没有几个是睡着的。
@else
  > 我想起钟过河的时候，亮起来的那几点灯。何止两个。
@end
@if flag.fq_n==108
  : 他打起鼾来。很轻，像还不太会。
@else
  张继: 看它的人，多半也是半夜一个人看。
  张继: 知道有个人跟他一样，就够了。再多一个，就吵了。
@end
@wait 900
@api fishBy
@prop fq_lu at granny/R model=oar_old
@pose granny row
@cam dawn wide
@if flag.fq_clap_how=='stop'
  @wait 2600
  @act granny beckon 1.4 &
  : 渔婆从旁边划过去，篓子是空的。她看看船上，比了个“睡着没有”的手势。
@elif flag.fq_clap_how=='help'
  @wait 2600
  @prop fq_yu1 at granny/L model=yu
  @prop fq_yu1 to zhang_me+-.2,.05,.55 700 arc=1.1
  @prop fq_yu2 at granny/L model=yu
  @prop fq_yu2 to zhang_me+-.45,.05,.4 700 arc=1.1
  @sfx creak
  : 渔婆从旁边划过去，扔上来两条鱼。鱼在船板上跳，左边那块板又叫了。
@else
  : 渔婆从旁边划过去，篓子里有半篓。她说河心原来也有鱼。
@end
@if flag.fq_n==107
  @novel 我少敲了一下。就一下。他坐在船上，等那一下，等到鸡叫，等出了四句诗。二十八个字里，月亮、乌鸦、树、灯、城、寺、钟、船，都有了，没有敲钟的人。他说一个人没睡是诗，两个人没睡是聊天。我手心的泡，大概算聊天的那一半。
@elif flag.fq_stayed
  @novel 张继睡着以后，我也睡着了。醒来天亮，他手底下压着四句诗。二十八个字里，月亮、乌鸦、树、灯、城、寺、钟、船，都有了，没有敲木头的，没有敲碗的，也没有咳嗽的。他闭着眼睛说，一个人没睡是诗，两个人没睡是聊天。我问，七八个人呢？他说，是夜市。
@elif flag.fq_n==108
  @novel 我把钟敲满了，张继就睡着了，手底下压着四句诗。一船人为了他这一觉，天亮以后谁也没说话。二十八个字里，月亮、乌鸦、树、灯、城、寺、钟、船，都有了，没有敲钟的人。他闭着眼睛说，一个人没睡是诗，两个人没睡是聊天。
@else
  @novel 我多敲了一下。他数得清楚，前头一百零八下是庙里的，后头那一下不是。他没有写进去。二十八个字里，月亮、乌鸦、树、灯、城、寺、钟、船，都有了，没有敲钟的人，也没有多出来的那一下。他说一个人没睡是诗，两个人没睡是聊天。
@end
@pose me idle
@set fq_poemed
@pose granny sit
@prop fq_lu off
@prop fq_dd off
@cam free

## fq_ask
@if flag.fq_asked
  -> fq_ask_end
@end
@set fq_asked
@if flag.fq_n==108
  : 他闭着眼睛，靠在船帮上。像是还能答话。
@else
  : 他总算把眼睛闭上了，靠着船帮。嘴还没睡。
@end
? 问问他这首诗
  @ask x_fengqiao
  -> fq_ask_end
? 让他睡
  @hand me zhang/F 2000 &
  : 我把他那只脚往里挪了挪，免得再让人踩着。
  -> fq_ask_end

## fq_ask_end
: 纸角翘着。底下还有一层，也是黑的，也是这条河。
? 揭开
  -> fq_song
? 再坐一会儿
  @cam free

// ───────── 五、三百二十七年后 ─────────

## fq_song
@fade black 1100
@set fq_songtime
@time night
@era 1083 0
@warp me song_me
@prop fq_tan at song_a~song_b:.5+0,.02,.1 model=jar scale=.55
@cam song wide cut
@fade clear 1700
@wait 900
: 同一条河，同一个半夜。船比从前挤，灯比从前多。
@cam song table
圆脸客人: 子时到了。我赌一坛酒，没有钟。
瘦客人: 有。
圆脸客人: 欧公讲得明明白白，三更不是打钟的时候。欧阳公能错？
@act song2 think 1.2
瘦客人: 欧公没在这儿睡过。
圆脸客人: 你睡过？
瘦客人: ……我也是头一回来。
@wait 700
@look song1 me
@look song2 me
@wait 500
: 两个人一起转过来看我。
圆脸客人: 这位朋友，你说。半夜到底有没有钟？
-> fq_ev

## fq_ev
? “有。我敲过。” {if !flag.fq_e1 && flag.fq_rang}
  @set fq_e1
  @act me give hold=.5 &
  @cam me hands
  : 我把手心摊开。两个水泡，还没破。
  @rest me
  @cam song table
  瘦客人: 物证。
  圆脸客人|laugh: 他喝得比我还早。
  -> fq_ev
? “打鱼的大娘说有。钟一响，鱼都沉底。” {if !flag.fq_e2 && flag.fq_ev_fish}
  @set fq_e2
  瘦客人: 人证！
  圆脸客人: 哪位大娘？叫来。
  我: ……不大好叫。
  -> fq_ev
? “他朋友也听见过。‘夜半隔山钟’。” {if !flag.fq_e3}
  @set fq_e3
  @codex x_fq_youren
  瘦客人: 皇甫冉！对，对，皇甫冉的句子！
  圆脸客人: 朋友作证，不算数。两个人合着伙骗后人，更坏。
  -> fq_ev
? “等一等，听。”
  -> fq_ev2

## fq_ev2
@cam river wide
: 三个人都不说话了。
@wait 3200
圆脸客人: 你看，我说——
@api toll 1
@wait 3000
@cam song table
@emote song1 ！
: 它从水面上过来，还是先到船板，再到耳朵。
@wait 1200
瘦客人|smile: 酒。
圆脸客人: 慢着。万一它就响一下呢。
@cam song1 near
@act song1 nod 1.6 &
: 他真的数了起来。数到后来，不出声了，嘴唇还在动。
@fade black 900
@wait 500
@fade clear 1200
@cam song table
@goto song_monk song_side
@if flag.fq_n==107
  圆脸客人: 一百零七？别处都是一百零八。
  寺僧: 本寺就是一百零七。祖上传下来的。
  寺僧: 说有一年少敲了一下，河上有个人，等到天亮。
  @wait 900
  寺僧: 后来就把那一下留着。谁没睡，谁自己敲。
  @wait 1300
  @hand song2 song2+-.3,.1,.36 stay 1600 &
  @wait 450
  @api knock song_b knock
  : 瘦客人拿指节，在船板上轻轻碰了一下。
  圆脸客人: ……一百零八。
@elif flag.fq_stayed
  圆脸客人: 怎么敲到九十三，歇了一大口气？
  寺僧: 老规矩。到了九十三，要停一停。
  圆脸客人: 停下来做什么？
  寺僧: 不知道。只说停的时候，河上总有人接。
  @wait 1200
  : 谁也没说话。远处不知哪条船上，有人敲了一下碗。
  @api knock fishlight clink
@elif flag.fq_n==108
  圆脸客人: 一百零八。一下不少。
  寺僧: 不敢少。祖上说，有一年差一点数丢了，亏得河上来了个人，替他数着。
  圆脸客人: 什么人？
  寺僧: 没留名字。说是个手生的。
@else
  圆脸客人: 一百零九？别处都是一百零八。
  寺僧: 本寺多一下。祖上传下来的，多的那一下，不记在佛的账上。
  圆脸客人: 记在谁的账上？
  寺僧: 记在没睡的人账上。
@end
@if flag.fq_gave
  @prop fq_piao2 at song_monk/R model=piao_dou
  @cam song_monk near
  @act song_monk give hold=.45 &
  : 他手里托着一只葫芦瓢，瓢里是黄豆。
  寺僧: 数钟用的。瓢换过好几只了。头一只是谁给的，没人知道。
  @rest song_monk
@end
@set fq_bet
@codex x_fq_temple
@cam free

## fq_stele
@cam stele near
: 岸上立了块碑。四句，二十八个字。
@if flag.fq_tree=='cun'
  : 第二句刻的是“江村渔火对愁眠”。边上有人拿炭描了个“枫”，又有人把它擦了。
@else
  : 第二句刻的是“江枫渔火对愁眠”。边上有人拿炭写了一句：旧本作“江村”。
@end
@codex x_fq_feng
@goto song2 stele d=1.6 face=stele_c
瘦客人: 到底是“枫”，还是“村”？各家的本子都不一样。
? “他写得潦草。”
  瘦客人|surprise: 你怎么知道他写得潦草？
  我: ……猜的。
? “那天夜里，两样都有。”
  瘦客人: 那天夜里？
  我: 我是说，想来。
@wait 700
瘦客人: 诗里说得真孤单。一条河，就他一个醒着。
? “他漏写了几个。”
  我: 打鱼的，哄孩子的，守桥的，打鼾的。
  瘦客人: 打鼾的也算？
  我: 那个最算。
? 不说话
  @heart jing 1
  @wait 1300
  : 船上，圆脸的已经输了酒，喝了酒，打起鼾来。打到第九下，停了一停。
@wait 900
瘦客人|smile: 我还以为今晚只有我睡不着。
@cam river wide
@api toll 1
@wait 3400
: 这一声过来的时候，我们谁也没数。
-> fq_end

## fq_end
@set fq_over
@codex x_fq_moon
@codex x_fq_year
@novel 三百多年以后，还有人坐着船来这儿，不睡觉，赌半夜有没有钟。钟响了。寺里的和尚守着一条说不清来历的规矩，岸上的碑刻着一个说不清是什么的字。我没有告诉他们。知道的人说出来，也只会被当成喝多了。我在船帮上坐到天快亮，旁边还坐着两个人，都说自己一会儿就睡。
@set x_fengqiao_done true
@fade paper 1600
@leave

// ───────── 再来一回：不去了 ─────────

## fq_stay
我: 这回我不去了。陪你听。
张继: 你去过？
我: 去过。敲钟的是个孩子。数到九十三，要打瞌睡。
@wait 900
张继: 你这个人，睡着了也在赶路。
@cam boat top
@api toll 2 4200
: 我们并排坐着，数。
@wait 5200
@fade black 900
: 八十九。九十。九十一。九十二。
@fade clear 1100
@cam zhang two
张继: 九十三。
@wait 3400
张继: ……停了。
@wait 1600
: 河上一点声音也没有。没有人动。可是这一回，我知道谁醒着。
@wait 1500
@cam fish near
@prop fq_m1 at granny/R model=bangzi
@prop fq_m2 at granny/L model=bangzi
@act granny clap .8 &
@wait 250
@api knock fishlight hit_wood .8
@wait 700
: 渔婆那边，木头响了一下。
@wait 900
@cam village near
@api wake village
@api knock village_w clink .8
@wait 900
: 空村子里，有人敲了一下碗。
@wait 900
@cam soldier near
@api knock bridge clink .5
@wait 900
: 桥上，铁的，一声。当值的人什么也没听见，只是手滑。
@wait 900
@cam niang near
@api wake niang
@hand niang niang/L rub=.05 stay 3000 &
: 邻船的娘子拍着孩子。拍一下，算一下。
@api knock niang_c knock .6
@wait 1400
@cam snore near
@act snore cough_sit 1.2
: 打鼾的咳了一声。咳得很准。
@wait 1000
@cam zhang close
张继: 一百……零七。
@wait 1500
张继: 还差一下。
@look zhang me
@cam me~zhang mid
: 他看着我。
? 敲一下船板
  @hand me me+-.32,.1,.36 stay 1500 &
  @wait 450
  @api knock zhang_me knock .7
  @wait 900
  : 左边那块。它叫了一声。谁也没骂我。
? 看着他
  @wait 1200
  @cam zhang near
  @hand zhang zhang+-.32,.1,.36 stay 1800 &
  @wait 450
  @api knock zhang knock .9
  : 他伸出手，指节在船板上碰了一下。轻得只有我听见。
@wait 1500
张继: 一百零八。
@wait 1300
张继: 原来都没睡。
我: 都没睡。
@wait 1200
张继|smile: 那我睡了。
@prop fq_m1 off
@prop fq_m2 off
@pose zhang sleep
@wait 1200
@goto me zhang_me+.35,0,-.2 speed=.8
@pose me sit
: 说睡就睡了。我往旁边让了让，省得他踩着我的脚。
@set fq_stayed
@set fq_n 108
@road x_fengqiao_stay
@memo zhang x_fengqiao_stay
@heart qing 2
@image x_yeban
@novel 这一回我没有过河。钟敲到九十三，停了，我知道那孩子又睡着了。河上静了很久。然后渔婆敲了一下木头，空村子里敲了一下碗，桥上响了一声铁，有人拍孩子，有人咳嗽。谁也没有说话，谁也没有点破。凑到一百零八，张继说，原来都没睡。说完他就睡着了。
@fade black 1500
-> fq_dawn
