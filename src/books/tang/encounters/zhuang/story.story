// 外传 题都城南庄（崔护）——贞元十一年清明、十二年清明，长安城南，同一扇门
// 这一趟里的 flag（不带 x_，重玩从头来）：
//   第一年 zh_met 认识了崔护  zh_in 进了门  zh_n 替他找了几样事  zh_ji zh_hua zh_ma zh_shui 各样  zh_refill 偷偷添了水  zh_knife 刀还给她了  zh_toldknife 告诉他她看的是刀
//   第二年 zh_y2  zh_called 路上喊了  zh_looked 看过墙里了  zh_say(cup|branch|none) 跟他说了哪一句  zh_told 告诉他推车的是谁  zh_word 不知|只今  zh_wrote 写完了  zh_home 车回来了  zh_tag 木牌上的字
//   带回主线的 x_zhuang_cui 木牌上有没有他的姓（尾声门背后那块牌子）
//   暗路 zh_early 第二年催他早到
// 她嘴里有东西的时候不说话；她说话的时候他都不在跟前。只有路上喊了、或者早到，他才听得见她的声音。

## zh_start
@peel off
@fade paper 1
@time day
@goto cuihu cui0 now
@cam lu wide cut
: 清明。城南的路上都是人。扫墓的，踏青的，喝多了把别人家的墓也扫了的。
@fade clear 1600
: 走到这一段，没有人了。只有麦子，和一个走得很快的人。
@cam cuihu~me mid
崔护: 请问。这条路，是回城的么？
我: 不是。越走越远。
崔护: 那好。
@goto cuihu cui1
: 他接着往前走。走了几步，又回来了。
@goto cuihu cui0
@face cuihu me
@cam cuihu near
崔护: 你也不回？
? 我随便走走。
  崔护: 我也是。我随便走走，走了十五里。
? 你在躲谁？
  崔护: 今天出城的人里头，一半认得我。
  崔护: 另一半考中了。
@act cuihu bow 1.4
崔护: 博陵崔护。
> 崔护。“人面桃花相映红”的那个。
> 他还没有写。眼下他只是没考上。
我: 明年还有。
崔护: 都这么说。说的时候，都看着别处。
: 我发现我正看着麦子。
@cam men wide
: 前头有一堵矮墙。桃花比墙高。
崔护: 我渴了。
@codex x_zh_cui
@set zh_met
@goto cuihu cui_gate &
@cam free

## zh_gate
@goto cuihu cui_gate now face=gate_c
@cam men left cut
@face me gate_c
: 一扇旧门，虚掩着。
崔护: 我想好了，说三句。一，路过。二，口渴。三，叨扰。
@hand cuihu cuihu/L R rub=.04 stay 2400 &
: 他小声背了一遍。
@hand cuihu none
@act cuihu knock 1 &
@wait 400
@api gate 1 1.8 &
@sfx creak
@wait 1500
: 手刚碰着，门自己开了。
@cam men in
: 一院子的花苗。一棵大桃树底下站着个姑娘，靠着树，看着我们。
崔护: ……水。
> 三句话，他用了一个字。
@goto cuihu gate_in &
@goto me tub &
@cam tao near
@hand shiyi graft R stay
@act shiyi nod 1
: 她没有出声。拿下巴往水缸那边点了点，又往坐榻那边点了点。
: 她那只手搭在一根横出来的枝子上，没有动。
@goto cuihu seat_s &
@goto me tub
@cam gang two
@act me reach 1.1
@sfx water
@prop zcup at me/R model=cup scale=1.45
@cam cuihu~me mid
@goto me me_c
@cam cuihu~me hands
@pass zcup me cuihu
@hand cuihu cuihu+.08,1.18,.38 R stay 2200 &
: 水是我倒的。后来他跟人说，是她端来的。
@hand cuihu none
@goto cuihu seat now face=graft
@pose cuihu sit
@sfx clink
@cam zuo near
@act cuihu startle .9 &
: 他坐下去的时候，底下有个东西响了一声。他没好意思挪。
@cam tao near
@look shiyi cuihu
// 不演：嘴抿着是含着枝子，枝子在 scene.js 里跟着头走
: 她抿着嘴，眼睛一眨不眨，看着他。
@cam zuo near
崔护: 她在看我。
我: 看见了。
崔护: 我脸上有东西？
? 没有。
  崔护: 那更糟了。
? 你问她。
  崔护: 怎么问？“你看什么”？那是吵架。
@set zh_in
崔护: 喝完这杯就走。
: 一杯水，够他喝十口。没有人说话，他就尴尬。一尴尬，他就喝一口。
@codex x_zh_shui
@prop zcup off
@mode x_zh_cup
-> zh_empty

## zh_empty
@cam zuo near
@prop zcup at cuihu/R model=cup scale=1.45
@goto cuihu seat now face=graft
@pose cuihu sit
@hand cuihu cuihu+.06,.72,.42 R stay 2600 &
@look cuihu cuihu/R
@wait 500
: 杯子空了。他把杯子翻过来看了看。
@cam zuo near
@look cuihu none
@if flag.zh_refill
  崔护: 这杯子，比看着大。
  @road x_zhuang_refill
  @memo cuihu x_zhuang_shao
@else
  崔护: 没了。
@end
@goto cuihu seat_s now
@pose cuihu idle
@act cuihu bow 1.3
崔护: 多谢。叨扰了。
@goto cuihu cui_out
@cam out two
: 他走到门外头，站住了。背对着我们，嘴在动。他在排练怎么告辞。
@cam knife near
: 他坐过的地方，有一把刀。
@goto me me_tree
@cam tao near
@hand shiyi shiyi/H L stay 600
@set zh_twout true
@prop zzhi at shiyi/L model=x_zhi3
@hand shiyi shiyi+.05,1.12,.3 L rub=.06 stay 2600 &
: 她从嘴里拿出来三根小树枝，一根一根，在袖子上擦干。
姑娘: 刀给我。
> 她会说话。
姑娘: 他坐了我半天了。
@goto me seat_s
@face me seat
@act me pickup 1
@set zh_knife
@prop zknife at me/R model=knife
@goto me me_tree
@goto me shiyi d=.95
@cam me~shiyi hands
@prop zzhi off
@prop zknife to shiyi/L 600
@cam tao near
? 你一直看他，是看这个？
  姑娘: 我看他什么时候起来。
? 你怎么不说？
  姑娘: 嘴里含着接头。风一吹就干，干了就死。
@cam jie near
@hand shiyi graft+.1,.08,.05,y L rub=.06 stay 1800 &
@sfx paper
@wait 900
: 她在枝子上削了一刀，合上，吹了吹。搭着的那只手还是没有松。
@hand shiyi graft R stay
@prop zknife off
姑娘: 刚合上的口子，一松就错开。错开就白接了。
@codex x_zh_jie
姑娘: 他考什么的？
我: 进士。
姑娘: 考上了？
我: 没有。
姑娘: 哦。那明年再接。
我: 能活么？
姑娘: 十枝活三枝。活没活，过一年才知道。
@cam out two
: 门外头，他排练到第三遍了。
姑娘: 我缺一只手。扶着要一只，扎绳子要两只。
? 我来扶。
  @if flag.zh_n>=3
    姑娘: 你跑了一院子了，手抖。
  @else
    姑娘: 你站不住。我看你站不住。
  @end
? 我去叫他。
  姑娘: 他站得住。他坐那么久都没挪。
@cam out two
@act me wave 1.2
我: 崔兄！这儿缺只手！
@goto cuihu fu run
@cam tao near
: 他回来得很快，像是一直在等人叫。
@set zh_twout false
: 她已经把剩下的两根又含回嘴里了。
崔护: 扶哪儿？
@look shiyi graft
@act shiyi nod .9 &
: 她拿眼睛指了指。
@look shiyi none
@face cuihu shiyi
@hand cuihu graft R stay
@cam jie near
@prop zma at shiyi/L model=x_ma
@hand shiyi graft LR rub=.07 stay &
: 她腾出手来，绕麻皮。一圈，两圈。绳头从底下穿回来，再塞进去，拽紧。
> 这个结我没有见过。我多看了两眼。
@wait 900
@cg x_zh_tao
: 他连气也不敢喘。这一回他倒忘了尴尬。
@wait 1300
@cg none
@image x_taozhi
@prop zma off
@hand shiyi none
姑娘: 唔。
崔护: 什么？
姑娘: 唔唔。
我: 可以松手了。
@hand cuihu none
崔护: 哦。好。
@cam tao near
@act cuihu bow 1.2
: 这回他一句也没说。排练了三遍的那些，全没用上。
@goto cuihu cui_out
@goto me gate
@cam men near
@api gate .5 1.4 &
? 她一直看的，是你坐着的那把刀。
  @set zh_toldknife
  @emote cuihu ？
  崔护: 一直？
  我: 一直。
  : 他想了想，好像松了一口气，又好像没有。
? 不说。
  崔护: 她一直在看我。
  我: 嗯。
  : 我只“嗯”了一声。
@goto cuihu cui_gate
@wait 500
@prop zcup to cuihu/R 300
@look cuihu cuihu/R
@cam cuihu hands
: 他低下头，看自己的手。杯子还在手里。
@look cuihu none
@emote cuihu ！
我: 还回去？
崔护: 说什么？
我: 说，杯子。
崔护: ……明天。我想一句好的，明天来还。
@novel 贞元十一年清明，我陪一个没考上的人讨了一杯水。那姑娘靠着桃树，从头到尾没跟他说过话。他以为是自己脸上有东西。其实她嘴里含着树枝，手里捏着一处刚接上的口子，刀还让他坐着。她只跟我说过话。他带走了一只杯子，说明天还。
-> zh_year

## zh_year
@fade paper 1200
@prop zcup off
@api gate 0 0
: 明天下了雨。
: 后天有同乡来。再往后，他说想了一句，不好。
: 夏天，那只杯子搁在书桌上，里头插着笔。
: 再往后就不好意思了。空着手去，像是忘了还。专门去还，又像是没忘。
: 冬天他又考了一回。
@set zh_y2
@era 796 1
@prop zcup off
@goto cuihu cui2 now
@pose cuihu idle
@player y2
@cam lu wide cut
@weather petal
@wait 500
@fade clear 1600
: 第二年，清明。同一条路。
@cam cuihu~me mid
崔护: 你看这一身，是不是太新了？
我: 是新的。中了？
崔护: 中了。……我在墙上蹭过两回了，还是新。
我: 杯子带了？
@prop zbao at cuihu/R model=bundle scale=.34
@cam cuihu hands
@hand cuihu cuihu/R L stay 1500 &
崔护: 包了三层。
@cam cuihu~me mid
@prop zbao off
我: 话呢？
崔护: 想了一年，想好了五句。
@if again
  ? “不急。慢慢走。”
    -> zh_walk
  ? “快走。现在就走，用跑的。”
    -> zh_early
@else
  -> zh_walk
@end

## zh_walk
崔护: 走慢点。我把第四句再顺一顺。
@mode x_zh_cart
@if result=='call'
  -> zh_call
@elif result=='pass'
  -> zh_passed
@end

## zh_passed
@road x_zhuang_pass
@cam cuihu near
: 车过去了。花瓣掉了一路。
@cg x_zh_hua
崔护: 那车花真不错。
@cg none
@look cuihu far
: 他走出去好几步，还回了一次头。看花。
> 那个声音，我在哪儿听过。
@look cuihu none
@goto cuihu cui_gate &
@set zh_walked
@cam free

## zh_call
@set zh_called
@road x_zhuang_call
@warp cuihu meet_c
@face cuihu shiyi
@cam meet near cut
: 车停了。花自己又往前晃了一下。
: 花后头探出来一张脸。
@emote cuihu ！
@wait 900
老韦: 认得？
姑娘: 去年来讨水的。
崔护: 你会说话。
姑娘: 你也会？
@wait 700
@cam meet two
崔护: 去年你一句也没说。
姑娘: 我嘴里有东西。你呢？
崔护: ……我嘴里没东西。
@act laowei cough 1.2
老韦: 苗等着栽呢。晌午前到不了地，就是四十根柴。
姑娘: 你渴不渴？树底下有水。
崔护: 我不渴。我是来……
姑娘: 你考上了？
崔护: 考上了。
姑娘: 我那枝也活了。白的。
@cam meet near
: 他张着嘴。五句话全在，挤在门口，一句也出不来。
老韦: 走了！
@api cart go 40 1.3
@wait 900
姑娘: 门锁着！你从墙上看！
@cam lu back
: 车走远了。花瓣掉了一路。
@wait 1100
@cam cuihu near
@hand cuihu cuihu/L R rub=.05 stay 2400 &
: 他把手伸进袖子里，摸了摸，停住了。
崔护: 杯子。
? 追上去。
  @goto cuihu road_e run
  @wait 500
  @goto cuihu meet_c run
  : 他跑出去二十步，又跑回来了。
  崔护: 追上了，说什么？
? 先搁回去吧。
  崔护: 对。哪儿拿的，放回哪儿。这个我会。
@goto cuihu cui_gate &
@set zh_walked
@cam free

## zh_lock
@api cart off
@hide laowei
@hide shiyi
@goto cuihu cui_gate now face=gate_c
@cam lock near
: 锁。从外头挂上的。
@if flag.zh_called
  崔护: 她说了，锁着。
  @cam men left
  @act cuihu push 1.2 &
  : 他还是伸手推了推。
@else
  @wait 700
  @cam men left
  崔护: 扫墓去了。
  我: 也许。
  崔护: 也许搬走了。
  崔护: 也许嫁人了。
  : 他一句比一句说得快。
  我: 也许是出去卖树苗了。
  崔护: 卖什么树苗？
  > 他在里头坐了半天。他没看见那是个种树的院子。
@end
@cam men left
崔护: 你看一眼。踩着我。
我: 你这身是新的。
崔护: 正好。
@goto cuihu peek
@face cuihu gate_c
@pose cuihu crouch
@goto me peek d=.5
@cam qiang side
: 新科进士在墙根底下蹲好了。
@set zh_looked
@mode x_zh_wall
-> zh_down

## zh_down
@pose cuihu idle
@goto me hall now
@cam cuihu~me mid
@act cuihu dust 1.2
: 他腿一软，我就下来了。
崔护: 怎么样？……拣一句说。多了我受不了。
? 凳子搬到树底下了。上头有杯水，满的。
  @set zh_say 'cup'
  @wait 1200
  崔护: 给谁的？
  我: 没有别人来。
  @hand cuihu cuihu/L R stay 2400 &
  : 他把手伸进袖子，握着那只杯子。没有拿出来。
? 树上多了一枝白的。是你扶过的那枝。
  @set zh_say 'branch'
  崔护: 活了？
  我: 活了。还挂了块牌子，上头写着“客扶”。
  崔护: 客。
  @act cuihu nod 1.1 &
  : 他点了点头，像是领了一个官。
? 里头没有人。
  @set zh_say 'none'
  崔护: 嗯。
  : 他等着我说下一句。没有下一句。
  崔护: 那树呢？
  我: 开得挺好。跟去年一样。
  > 不一样。我没有说。
@if !flag.zh_called
  @cam lu back
  : 门口的地上有两道车辙，边上掉着花瓣。从这儿起，一路掉到大路上去。
  > “借过。”
  @cam cuihu~me mid
  ? 刚才推车的，就是她。
    @set zh_told
    @road x_zhuang_told
    崔护: 哪个推车的？
    我: 你说好花的那一车。
    @emote cuihu ！
    @goto cuihu road run
    @cam lu back
    : 新靴子，跑起来很难看。
    @wait 600
    : 路上没有车了。花瓣一直掉到拐弯的地方。
    @goto cuihu cui_out
    @cam cuihu~me mid
    崔护: 我给她让了路。
    我: 还夸了花。
    崔护: 我还说，今天不买。
  ? 不说。
    @set zh_kept
    : 他要是知道了，今天晚上就不用睡了。
    @goto me me+0,0,.35
    : 我把那片花瓣踩住了。
@end
-> zh_write

## zh_write
崔护: 有笔么？
我: 你是进士。
崔护: 对。我有。
@goto cuihu xie &
@goto me xie_me
@face cuihu door_c
@cam door near hold
@prop zbao at cuihu/L model=bundle scale=.34
@hand cuihu cuihu+-.06,1.12,.36 L stay 5200 &
@hand cuihu cuihu/L R rub=.06 stay 1300
@prop zbao off
@prop zcup at cuihu/L model=cup scale=1.45
@prop zbi at cuihu/R model=brush
@hand cuihu cuihu/L R rub=.04 stay 2600 &
: 没有砚台。他把那只杯子拿出来，解开三层布，在里头化了墨。
@hand cuihu door_c+0,.08,.08,y R rub=.16 stay 3600 &
@api ink 0 14 230
: 左边那扇门上。“去年今日此门中，人面桃花相映红。”
@api ink 14 16 300
@hand cuihu none
: 笔停了。
崔护: 人面。人面怎么了？
崔护: 七个字，我有五个。人面……何处去。
@mode x_zh_ti
@if result=='zhijin'
  @set zh_word '只今'
  @road x_zhuang_zhijin
@elif result=='buzhi'
  @set zh_word '不知'
@end
@cam door near
@if flag.zh_word=='只今'
  崔护: 只今。这会儿她在哪条街上。
  我: “今”字，头一句用过了。
  崔护: 那就用两回。去年一个今天，今年一个今天。我就这么两个。
@elif flag.zh_called || flag.zh_told
  我: 你知道的。她进城了。
  崔护: 知道。
  崔护: 我写“不知”，念的人就跟我一块儿站在这儿。我写“进城卖树”，他们就走了。
@else
  崔护: 是真不知道。你知道么？
  @wait 900
  我: ……不知道。
  > 这首诗里头，有一个人是知道的。
@end
@codex x_zh_yi
@cam door near
@face cuihu door_c
@hand cuihu door_c+0,-.05,.08,y R rub=.16 stay 2200 &
@api ink 21 28 240
@hand cuihu none
: “桃花依旧笑春风。”
@if flag.zh_say=='branch'
  我: 不是依旧。多了一枝。
  崔护: “桃花多了一枝笑春风。”九个字。
  @hand cuihu door_c rub=.2 stay 1800 &
  : 他在门上比了比。
  崔护: 挤不下。
@elif flag.zh_say=='cup'
  我: 那杯水呢？
  崔护: 没写。
  崔护: 那个是给我的。不是给他们的。
@else
  > 依旧。墙里头那一枝白的，去年没有。
@end
@set zh_wrote
@poem x_zhuang
我: 不落个款？
崔护: 她认得字么？
我: 不知道。
崔护: 那就不落了。认得的，不用我落。
@prop zbi off
@goto cuihu cui_kan
@cam men left hold
@prop zcup to cuihu/R 200
@pose cuihu crouch
@hand cuihu sill 600
@prop zcup to sill 300
@pose cuihu idle
@goto cuihu cui_out
@wait 300
@goto cuihu cui_kan
@pose cuihu crouch
@cam kan near
@hand cuihu sill stay 900 &
@wait 500
@prop zcup at sill model=cup scale=1.45 rot=180
@pose cuihu idle
: 他把杯子放在门槛上。走出去几步，又回来，把杯口转了半圈，再走。
@codex x_zh_benshi
@sfx drum
@wait 1100
@cam cuihu~me mid
: 城那边，鼓响了。
崔护: 关门鼓。八百下。
@hand cuihu cuihu+.12,.95,.2 LR rub=.05 stay 2400 &
: 他算了算路，把袍子撩起来，掖在腰里。
@codex x_zh_gu
崔护: 你不走？
我: 我再待一会儿。
崔护: 她要是回来……
@wait 1200
崔护: 算了。
@goto cuihu far run &
@cam lu back
@wait 1500
@novel 贞元十二年清明，门锁着。崔护踩不着自己，只好叫我踩着他。墙里头和去年差不多，差的那几样，我都看见了，只跟他说了一样。他把诗写在左边那扇门上，写到第三句停了很久，空着两个字。末了他写：人面{f:zh_word}何处去。杯子还回来了，里头是黑的，他拿它化过墨。
-> zh_dusk

// ───────── 暗路：早半个时辰 ─────────

## zh_early
@set zh_early
@road x_zhuang_early
@act me beckon 1
我: 别顺了。跑。
@goto cuihu cui_gate run &
@wait 900
@fade paper 700
: 他一边跑一边背，跑掉了三句。
@set zh_open
@api gate 1 0
@api cart at 3.4 4.4 0
@goto laowei lao_h now
@goto shiyi gate_in now
@goto cuihu cui_gate now
@player hall
@cam men side cut
@fade clear 900
: 门开着。门口停着一车花，捆好了。她手里拿着锁。
@cam men near
@wait 1000
崔护: ……
姑娘: 喝水么？
崔护: 你会说话。
姑娘: 你也会？
@goto shiyi shi_b run
@goto cuihu seat_s
@goto me me_y
@cam cup near
: 凳子已经搬到树底下了。上头一杯水，满的，早就倒好了。
@goto shiyi shi_tree
@set zh_drunk
@prop zcup at shiyi/R model=cup scale=1.45
@pass zcup shiyi cuihu
@cam tao two
@act cuihu drink 1.6
@act cuihu drink 1.6 &
: 他喝了一口。喝第二口，杯子里一点也没少。
@prop zcup to cuihu/L 300
老韦: 走了！苗等着栽！
@cam men side
@goto shiyi cart_h+-1.1,0,.2
@face shiyi cart_h
@hand shiyi shiyi+0,.85,.5 LR rub=.08 stay 5000 &
姑娘: 有根绳子松了，我再捆一捆。
: 绳子没有松。
老韦: 捆好没有？
@hand shiyi shiyi+.05,1,.55 R rub=.2 stay 3600 &
姑娘: 我数一数。四十棵。
@wait 700
: 她数到四十，又从头数了一遍。
姑娘: 鸡还没有喂。
: 鸡看着她。它刚吃过。
> 去年是他不肯走。今年换了人。
@goto shiyi shi_tree
@cam bai near
崔护: 白的那枝，是我扶的？
姑娘: 嗯。
崔护: 活了。
姑娘: 活了。
@wait 1600
: 两个人一起看树。看了很久，谁也没有话。
老韦: 你数了三遍了！
@goto shiyi shi_door &
@goto cuihu cui_gate
@goto me me_d
@api gate 0 1.2
@cam door near
崔护: 等等。我写几个字。
: 没有砚台。他就在刚喝空的那只杯子里化了墨。
@prop zbi at cuihu/R model=brush
@goto cuihu xie
@face cuihu door_c
@hand cuihu door_c+0,.08,.08,y R rub=.16 stay 5200 &
@api ink 0 14 170
@goto shiyi shi_h
@set zh_word '不知'
@api write 14 不知
@api ink 14 21 230
: 他写，她站在他背后，一个字一个字地认。
姑娘: 人面……不知……何处去。
姑娘: 我就在这儿。
崔护: 嗯。这么写好。
姑娘: 你骗人。
崔护: 诗嘛。
@hand cuihu door_c+0,-.05,.08,y R rub=.16 stay 2000 &
@api ink 21 28 200
@hand cuihu none
@prop zbi off
@set zh_wrote
@poem x_zhuang
@codex x_zh_yi
@goto cuihu cui_kan
@prop zcup to cuihu/R 200
@pose cuihu crouch
@prop zcup to sill 600
@pose cuihu idle
姑娘: 那我走了。我走了，你就不算骗人了。
@cam dusk two
崔护: 我也回城。
老韦: 回城就推车。
@goto cuihu cart_h+0,0,-1
@face cuihu cart_h
@act cuihu push 2 hold=.5 &
: 新袍子，去推车。
@rest cuihu
@api gate 0 0
@codex x_zh_benshi
@api cart go 30 1.2
@goto cuihu far &
@cam lu back
@wait 2600
: 三个人推着一车花走了。诗留在门上，说不知道她去了哪儿。
@set zh_named
@novel 贞元十二年清明，我们早到了半个时辰。她还没有走。那杯水早就倒好了。她把绳子捆了又捆，把四十棵苗数了三遍，鸡喂了两回。崔护在门上写，人面不知何处去。她站在他背后说，我就在这儿。他说，这么写好。写完他推着车，跟她一块儿走了。
-> zh_dusk

// ───────── 天黑以前 ─────────

## zh_dusk
@fade paper 1000
@weather none
@time dusk
@hide cuihu
@prop zcup at sill model=cup scale=1.45
@api cart at 3.4 4.2 0
@api cart load 0
@set zh_open
@set zh_home
@show laowei
@show shiyi
@goto laowei lao_h now
@goto shiyi shi_h now
@pose shiyi idle
@pose laowei idle
@player me_d
@cam dusk wide cut
@fade clear 1500
: 太阳搁在墙头上的时候，车回来了。空的。
@if flag.zh_early
  -> zh_dusk_named
@else
  -> zh_dusk_read
@end

## zh_dusk_read
老韦: 谁把字写我门上了？
@goto laowei gate
@face laowei door_c
@hand laowei laowei/H L stay 1000 &
: 他往袖口上吐了口唾沫。
@hand laowei door_c L 900 &
姑娘: 别擦。
@goto shiyi shi_door
@face shiyi door_c
@goto laowei lao_h &
@cam dusk door
@hand shiyi door_c+.05,.05,.12,y rub=.2 stay 4200 &
: 她凑近了认。手指头跟着走，不挨着门。
@cg x_zh_men
姑娘: 去年……今日……此门中。
姑娘: 人面。人面，是说人的脸？
我: 是。
@cg none
姑娘: 桃花我认得。牌子上天天写。
@if flag.zh_word=='只今'
  姑娘: 人面只今何处去。
  姑娘: 西市。卖了三十八棵，两棵死在路上了。
@else
  姑娘: 人面不知何处去。
  姑娘: 去西市了。他问门做什么，门又不知道。
@end
姑娘: 笑春风。这句是说树。
: 她又从头认了一遍。这一回快些。
@face shiyi me
@if flag.zh_called
  姑娘: 早上在路上，他怎么不说？
  我: 他说了。他说，杯子。你们已经走远了。
@else
  姑娘: 是去年讨水的那个？
  我: 嗯。早上你们碰见过。
  姑娘: 没有啊。
  我: 他说，好花。
  @wait 1300
  @look shiyi road
  姑娘: 那是他？
  : 她回过头，看了看那条路。
  姑娘: 我还问他买不买。
  @look shiyi none
@end
@cam dusk two
我: 树底下那杯水，是给他倒的？
姑娘: 去年他是这几天来的。我想，今年这几天，他兴许也渴。
我: 你等了多久？
姑娘: 等到苗不能再等。
@wait 900
@if flag.zh_toldknife
  我: 他知道了，你那天看的是刀。
@else
  我: 他一直以为，那天你在看他。
@end
姑娘: 头一眼，是看刀。
@wait 1400
姑娘: 后来不是。
-> zh_dusk_name

## zh_dusk_name
@wait 800
姑娘: 他叫什么？
? 姓崔，叫崔护。
  @set zh_name
  @set zh_tag '崔护扶'
  @set x_zhuang_cui true
  @road x_zhuang_name
  @memo shiyi x_zhuang_bu
  姑娘: 哪个护？
  我: 护着的护。
  姑娘: 那倒对。他扶得稳。
? 他没有落款。
  @set zh_tag '客扶'
  @set x_zhuang_cui false
  @road x_zhuang_ke
  姑娘: 我看见了。
  姑娘: 那就还是“客”。
我: 他也没问你叫什么。
姑娘: 他问也没用。我嘴里有东西。
-> zh_dusk_wei

## zh_dusk_named
@set zh_tag '崔护扶'
@set x_zhuang_cui true
@cam dusk two
老韦: 今天有人推车，省了我一条腿。
姑娘: 进城门的时候，守门的挨个问姓名。
姑娘: 他报了。我才知道，他叫崔护。
我: 你的呢？
姑娘: 我也报了。他听见了。
@wait 1100
我: 然后呢？
姑娘: 然后就没话了。一直走到西市，他说了一句，到了。
@wait 900
我: 去年你一直看他，是在看刀。
姑娘: 头一眼，是看刀。
@wait 1300
姑娘: 后来不是。
-> zh_dusk_wei

## zh_dusk_wei
姑娘: 我姓韦。排行十一。
我: 城南韦家？“去天尺五”的那个韦？
姑娘: 那是住大房子的韦。我们家去天远着呢，离粪坑倒是尺五。
@codex x_zh_wei
? 跟她问问这首诗。
  @ask x_zhuang
? 不问了。
  // 不演：是接下来要做的事，还没有推
  : 天快黑了。她还得把车推进去。
@codex x_zh_ming
-> zh_end

## zh_end
@cam dusk door
@act shiyi pickup 1
@prop zcup to shiyi/R 400
@cam shiyi near
@hand shiyi shiyi+.06,1.5,.32 stay 2800 &
@look shiyi shiyi/R
: 她把门槛上那只杯子捡起来，对着天光看。里头是黑的。
@look shiyi none
姑娘: 他拿它干什么了？
我: 化墨。
姑娘: 洗不出来了。
: 她没有扔。
@api gate 1 1.6 R
@sfx creak
@wait 900
: 她开门。只开了右边那一扇。
我: 左边呢？
姑娘: 左边写着字。一开一合，就蹭没了。
@cam men in
@goto shiyi shi_tree &
@prop zcup off
@goto me me_tree
@cam tag near
@if flag.zh_tag=='崔护扶'
  @prop zknife at shiyi/R model=knife
  @goto shiyi shi_b
  @hand shiyi pai LR rub=.03 stay 3600 &
  @wait 900
  @api tag 崔护扶
  : 她把那块木牌翻过来，拿刀尖重新刻。三个字，“护”字刻得最深。
  @prop zknife off
@else
  @goto shiyi shi_b
  @hand shiyi pai rub=.06 stay 2600 &
  : 她把那块木牌擦了擦。还是那两个字，“客扶”。
@end
@image x_beishui
@wait 1400
@cam last wide
@goto me hall now
: 我后来又路过几回。
: 右边那扇门，开开合合，门轴换过两根。左边那扇，一直关着。
@wait 1200
// 不演：这是书里的说法，画面里是空门
: 再后来，有人把这件事写进书里。说他第三回来，她已经想他想死了。他一哭，她又活了。
: 写书的人没有来问过她。她那几天在给葱分根。
@codex x_zh_hun
@codex x_zh_men
@codex x_zh_year
@novel 天快黑的时候她回来了，把门上那二十八个字认了两遍。她说，头一眼是看刀，后来不是。那天以后，她家出门只开右边一扇。树上白的那一枝挂着块木牌，写着“{f:zh_tag}”。诗里只有一张脸。手、刀、嘴里的树枝、四十棵苗，还有一杯水，都没有写进去。
@set x_zhuang_done true
@fade paper 1600
@leave
