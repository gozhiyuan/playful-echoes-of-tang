## tq_start
@music changan
@sfx wind
@ride jiadao donkey
@ride hanyu horse
@cam x_tq_ave wide
@fade clear 1400
: 长安。满地黄叶，风一推，它们就满街跑。
> 不对。我来过的那个长安，叶子没有这么黄。
> 手机上的年份在“元和”和“长庆”之间来回跳，拿不定主意。
> 后来我查过：[[这个故事|x_tq_year]]，确实没人说得准是哪一年。
@cam free
@goto me x_tq_me face=x_tq_far
@sfx bell
@cam x_tq_ave wide
街上的人: 京兆尹过街——！都让一让——！
@emote me ？
: 锣响了三声。满街的人往两边退，摊子来不及收，人先收了。
@set tq_clear true
@goto donkey x_tq_ride &
@wait 1700
@cam x_tq_ride wide
@goto donkey x_tq_ride
@cam jiadao full
@act jiadao push 1.4
@act jiadao knock 1.6
: 只有一头驴没退。驴背上的人伸手往前推了一把，又缩回来，敲了三下。
> 他前头什么也没有。没有门，连风都绕着他走。
@goto me donkey d=1.7
@look jiadao none
@cam jiadao mid
我: 先生，前面过不去，京兆尹的队伍——
@act jiadao push 1.2
贾岛: 推。
我: ……推谁？
@act jiadao knock 1.4
贾岛: 敲。
@emote me …
@cam donkey near
: 驴看了我一眼。那一眼的意思是：他这样，已经三条街了。
@fx leaf donkey+0,1,1.6
@sfx horse
@act me startle &
: 前头锣又响。驴耳朵一竖，自己迈开了腿。
@hold me none
> 缰绳正好从我手边过去。我就抓住了。
> 事后想想，这种事不抓也行的。
@set tq_met true
@mode x_donkey
-> tq_crash

## tq_crash
@set tq_crashed true
@ride hanyu horse
@warp donkey x_crash
@warp me x_crash_me
@cam x_crash wide
@shake .8
@sfx horse
@fx dust x_crash 2
@ride jiadao none
@warp jiadao x_crash_j
@act jiadao fall
@act g3a stumble &
@act g3b startle
: 第一节，过去了。第二节，也过去了。
: 第三节没过去。
@goto g3b x_crash+2.3,0,1.5 face=x_crash &
@wait 350
@goto donkey x_crash_dk &
@wait 900
@cam jiadao mid
@act jiadao standup
@act jiadao knock hold=.35 &
: 他从地上爬起来，手还举在半空。
@rest jiadao
@goto g3a jiadao d=1.3
@cam g3a~jiadao mid
@act g3a scold
差役: 大胆！京兆尹的仪仗你也敢冲！
@act jiadao knock 1.2
贾岛: 您来得正好。您说，是推，还是敲？
差役|surprise: ……跪下！
@act jiadao think 1.6
贾岛|serious: “僧跪月下门”？不行，这个字得是平声。
@emote g3a 怒
> 我修了十年书，见过为一个字吵架的。没见过为一个字挨打的。
@cam hanyu low
@look hanyu jiadao
韩愈: 什么推，什么敲？
@goto g3a x_row3a &
@goto jiadao x_crash_han face=hanyu
@cam jiadao~hanyu mid
@act jiadao push 3 hold &
贾岛: 我得了两句。“鸟宿池边树，僧推月下门。”
@act jiadao knock 3 &
贾岛: 又想，不如“敲”。
@pose jiadao idle
贾岛: 想着想着，就到您马前了。
@cam hanyu near
@act hanyu think 2 hold
: 马上那位没有说话。
@wait 900
: 还是没有说话。
@set tq_think true
@cam x_crash wide
@pose g1a sit
@wait 500
@pose g2a sit
@wait 500
@pose g3b sit
@time dusk
@wait 1600
: 太阳从东边的檐角，走到了西边的檐角。整条大街等着他想完一个字。
> [[书上写的是“立马良久”|x_tq_src]]。四个字，很轻巧。写书的人没在后头排队。
@cam hanyu near
@rest hanyu
韩愈: ……你叫什么？
@cam jiadao mid
@act jiadao bow &
贾岛: 贾岛。
韩愈: 牵驴的那个呢？
我: 贾淳。
@if flag.x_yanmen_done
  @look hanyu me
  @wait 400
  : 他低下头，看了我一会儿。
  韩愈: 洛阳。你替我展过一卷诗。
  我: 您记性真好。
  韩愈: 就那一卷记得住。
@end
@emote hanyu ？
韩愈: 你们姓贾的，今天是约好的？
@if flag.tq_hits>=3
@goto g3b hanyu d=1.6
差役: 大人，后头还跟着七八个卖瓜卖酱菜的，说要告状……
韩愈: 告谁？
差役: 告驴。
@elif flag.tq_hits
@goto g3b hanyu d=1.6
差役: 大人，后头还有个卖瓜的要告状。
韩愈: 赔他。瓜记我账上。
@else
@goto g3b hanyu d=1.6
差役: 大人，奇了，一路过来，一个摊子都没碰翻。
韩愈: 那就是会牵驴。牵驴的留下。
@end
@cam hanyu mid
韩愈: 我管长安四十件案子一天，件件有人证物证。你这一件，两样都没有。
@goto me hanyu+.95,0,.35 speed=2.4 face=hanyu
@cam hanyu~me hands
@pass pass hanyu me model=letter
@cam hanyu mid
韩愈: 今晚[[街鼓|x_tq_curfew]]响过，你们拿着这个，坊门随便走。
韩愈: 找几扇真的门，推一推，敲一敲。听明白了，来告诉我。
@act me bow
> 一个管宵禁的，给我们开条子去犯夜。为了一个字。
@act jiadao bow_deep
贾岛: 大人是？
韩愈|laugh: 韩愈。
@emote jiadao ！
: 贾岛的腿这才软下来。
@act jiadao stumble
@prop pass off
@codex x_tq_src
@codex x_tq_year
@image x_lvbei
@novel 我在长安街上牵过一头驴。驴背上的人姓贾，跟我同姓，一只手推一下，一只手敲三下，推敲的那扇门谁也看不见。京兆尹的队伍有三节，我们躲过了第一节，躲过了第二节。第三节是写在书上的，躲不过。韩愈勒着马想了很久，想得太阳换了一边，差役一个接一个坐到了地上。那天下午，长安最宽的一条街，被一个动词堵住了。
@fade black 900
@ride hanyu none
@warp hanyu x_han_wait
@set tq_night true
@time night
@weather none
@music wangchuan
@player x_n_me
@wait 500
@sfx drum
@fade clear 1200
@cam x_n_me wide
: 鼓敲了八百下。街上的人被敲得一个不剩。
@cam jiadao mid
@act jiadao shiver 1.6
贾岛: 先从哪扇门起？
我: 就近吧。先找户人家。
贾岛: 我敲门向来没有人应。你站前头。
@cam free

## tq_jia
@if !flag.tq_night
-> tq_start
@elif !flag.tq_d1
@emote jiadao …
贾岛: 就巷子里那扇红门。我看过了，它结实。
@elif !flag.tq_d2
@cam jiadao mid
@if flag.tq_jia2
贾岛: 慈恩寺在东北边。……你先走，我跟着。
@else
@set tq_jia2 true
贾岛: 下一扇……去庙里看看吧。
@act me nod
我: 你好像不太想去。
@look jiadao temple
贾岛: 路远。
> 其实不远。
@end
@elif !flag.tq_d3a
贾岛: 李凝那儿有池子，池边有树。鸟和门都是他家的。
贾岛|smile: 我上回去，他不在。上上回，也不在。
@elif !flag.tq_listen
贾岛: 嘘。
@else
贾岛: 我听见了。
@end
@cam free

## tq_door1
@set tq_d1menu true
@goto jiadao x_d1 face=x_d1f
@goto me x_d1me face=x_d1f
@cam x_d1 side
: 一扇普通人家的红门。门缝里漏出一点灯。
-> tq_door1_menu

## tq_door1_menu
? “推一下试试。” {if !flag.tq_d1p}
  -> tq_d1_push
? “敲一下试试。” {if !flag.tq_d1k}
  -> tq_d1_knock

## tq_d1_push
@set tq_d1p true
@act jiadao push
@sfx step_wood
@fx dust x_d1f+0,1.4,0 .5
: 门纹丝不动，门闩在里头“咯”了一声。
@act jiadao push
里头的人: 谁！
@act jiadao startle
贾岛: ……推门的。
里头的人: 推门的是贼！他娘！拿擀面杖！
@emote jiadao 汗
> 记下了。别人家的门，推，是贼。
@if flag.tq_d1k
-> tq_d1_done
@end
-> tq_door1_menu

## tq_d1_knock
@set tq_d1k true
@act jiadao knock
@sfx step_wood
@fx dust x_d1f+0,1.4,0 .3
@wait 700
里头的人: 谁呀？
贾岛: 贾岛。
里头的人: 哪个岛？
贾岛: 海岛的岛。
里头的人: 不认识！
@emote jiadao …
@act jiadao knock
里头的人: 欠你的钱，月底！月底一定！
> 记下了。这个时辰敲门的，不是债主，就是坏消息。
@if flag.tq_d1p
-> tq_d1_done
@end
-> tq_door1_menu

## tq_d1_done
@sfx clink
@act jiadao startle &
@act me startle
: 门里“当”地一声，像是擀面杖到位了。
@goto me x_d1away run &
@goto jiadao x_d1away2 run
@cam jiadao mid
@act jiadao laugh 1.4
贾岛|laugh: 头一回，有人隔着门跟我说这么多话。
@set tq_d1 true
@cam free
@novel 第一扇门在一条巷子里。推，里头说是贼；敲，里头说月底还钱。我们抱着头跑出半条街，贾岛靠着墙笑，笑得直不起腰。他说他作诗作了这么多年，写过许多扇门，这是头一回有一扇门跟他说了这么多话。

## tq_door2
@if !flag.tq_d1
> 寺门掩着。还是先找户近的人家试试。
@else
-> tq_temple
@end

## tq_temple
@set tq_d2 true
@goto me x_d2me face=x_d2f
@goto jiadao x_d2far face=x_d2f
@cam x_d2f wide
: 寺门合着。月光照在门环上，环是亮的，常有人摸。
@cam jiadao near
我: 推，还是敲？
@act jiadao shake
贾岛: 你试吧。我在这儿看着就行。
@goto me x_d2 face=x_d2f
@cam x_d2 side
@act me push
@set tq_gate2 true
@sfx step_wood
@wait 1300
: 我手刚搭上去，门就自己开了。没闩。
@prop tq_zhou at monk/R model=broom
@cam monk full
@act monk sweep 3 &
: 院里一个老僧在扫叶子。叶子不多，他扫得很慢。
@act monk nod
@goto monk x_d2 d=1.5
@cam monk~me mid
老僧: 门没闩。推就是了。
我: 夜里也不闩？
老僧: 有个徒弟，走的时候没说回不回来。
@look monk jiadao
@cam monk~jiadao mid
: 老僧朝我身后看。贾岛站在月光照不到的那半边。
老僧: 无本？
@act jiadao startle
@wait 700
贾岛: ……师父认错人了。
> 他进京以前，[[做过和尚。法名无本|x_tq_wuben]]。
@cam me near
? 告诉老僧：“是他。”
  @set x_tq_wuben 'told'
  @heart qing 1
  我: 师父，是他。他头发长出来了，所以不好认。
  @emote jiadao 怒
  贾岛: 你——
  @goto monk jiadao d=.9
  @prop tq_zhou at monk/L model=broom
  @cam monk~jiadao near
  @act monk pat
  老僧|smile: 嗯。是长出来了。
  老僧: 诗写得怎么样？
  @wait 600
  贾岛|sad: ……三年，两句。
  老僧: 不少了。我扫了三十年，院子里还是有叶子。
  @act jiadao bow_deep
  @act jiadao wipe
? 不说破
  @set x_tq_wuben 'kept'
  @heart jing 1
  我: 师父，天黑，是不好认。
  @act monk nod
  老僧: 是。老了，见谁都像他。
  @prop tq_zhou at monk/L model=broom
  @prop deng at monk/R model=lantern
  @goto monk jiadao d=1
  @cam monk~jiadao hands
  @pass deng monk jiadao
  @cam monk~jiadao near
  老僧: 路黑，施主拿着。不用还。
  @wait 500
  老僧: 要还，也不用敲门。
  @act jiadao bow_deep
  @prop deng off
  @hold jiadao lantern
  @tremble jiadao .06
  : 贾岛提着那盏灯，手一直在抖。灯影就在墙上一直抖。
  @tremble jiadao none
@goto monk x_d2in &
@wait 700
@cam jiadao mid
我: 你怎么不自己推？
贾岛: 自己家的门才能推。
@look jiadao x_d2f
贾岛: 我不知道，还算不算。
@cam free
@codex x_tq_wuben
@if flag.x_tq_wuben=='told'
@novel 第二扇门没有闩。扫地的老僧说，有个徒弟走的时候没说回不回来，所以门一直不闩。我替贾岛认了。老僧拍拍他的头，说，是长出来了。那只手在他头上停了一会儿，像在找从前那九个疤。我把脸转过去看墙，墙上什么也没有，我看了很久。
@else
@novel 第二扇门没有闩。扫地的老僧说，有个徒弟走的时候没说回不回来，所以门一直不闩。贾岛说师父认错人了，我也说天黑不好认。老僧便给了他一盏灯，说不用还；又说要还，也不用敲门。我们三个人都知道，谁也没有说。那盏灯后来一路没有灭。
@end

## tq_door3
@if !flag.tq_d2
> 门关着，里头黑着灯。先去别处吧，这扇他想留到最后。
@else
-> tq_gate
@end

## tq_gate
@set tq_d3a true
@goto me x_gate_me face=x_gate
@goto jiadao x_gate_out face=x_gate
@cam x_gate_out wide
: 巷子尽头一道圆墙门。没有灯，草从墙根一直长到路当中。
贾岛: 李凝家。他还是不在。
我: 你怎么知道？
贾岛: 他在的时候，草是倒的。
@cam jiadao side
贾岛: 我先推。
@act jiadao push
@set tq_gate3 'open'
@wait 1400
@cam x_garden wide
: 门开了，一点声音也没有。池子黑着，树黑着，月亮在水里一动不动。
@wait 1200
贾岛: ……像我没来过一样。
@cam x_gate_out near
@set tq_gate3 'shut'
@act jiadao beckon
贾岛: 换你。敲。
我: 我？
贾岛: 我敲了一天了，敲的都是空气。
@goto me x_gate_out face=x_gate
@goto jiadao x_gate_me face=x_gate
@mode x_knock
@set tq_gate3 'open'
@set tq_fly true
@cam x_garden wide
@fx leaf x_tree 2
@sfx crow
@wait 1700
: 池边的树里“扑”地一响。
@cam x_gate_me near
@act jiadao startle
贾岛|surprise: 树上有鸟！
贾岛: 我刚才推门进去，它们也在。我不知道。
@cam x_gate_in wide
@goto me x_gate_in face=x_tree &
@goto jiadao x_gate_in2 face=x_tree
@cam jiadao mid
贾岛: 别动。你听。
@cam free

## tq_got_bird
@set tq_listen true
@cam x_tree wide
@set tq_roost true
: 鸟在头顶绕了一圈。水皱了，月亮碎成几片，又慢慢拼起来。
@wait 1500
: 远处谁家的狗叫了一声，另一家的孩子哭了一声，都停了。
@cam jiadao mid
@if flag.tq_knock>=2
贾岛: 敲得好。不轻不重。
@else
贾岛: 敲得真难听。……可是真响。
@end
贾岛: 推，是一个人的事。敲一下，满院子都是人。
> 其实院子里一个人也没有。但我听懂了。
@goto hanyu x_han_night
@goto hanyu x_han_in face=jiadao
@cam hanyu full
@act hanyu cough
韩愈: 别行礼，我也是犯夜出来的。睡不着。
@act jiadao bow
韩愈: 听明白了没有？
@cam me near
: 贾岛看着我。韩愈也看着我。
? “敲。敲，是觉得里头有人。”
  @set x_tq_word 'qiao'
  @heart qing 1
  我: 敲。人是觉得里头有人，才敲的。
  @act jiadao nod
  @cam hanyu near
  @act hanyu think 1.6
  韩愈|smile: “敲”字佳。
  韩愈: 好在哪儿，明天我得跟人讲半天。你一句就讲完了。
? “推。夜这么静，别惊动它。”
  @set x_tq_word 'tui'
  @heart jing 1
  我: 推。这么静的夜，我舍不得。
  @cam hanyu near
  @act hanyu think 1.8
  韩愈: 有道理。静是静的。[[一千年后也会有人这么说|x_tq_tui]]，信不信？
  > 我信。那篇文章，中学课本里有。
  @look hanyu jiadao
  韩愈: 可他推了三十年门了。让他敲一回吧。
@cam jiadao near
@act jiadao knock 1.4
贾岛: 敲。
: 这回他面前真有一扇门。
@goto jiadao x_recite face=x_tree
@music studio
@cam x_garden wide
@act jiadao recite 3 &
贾岛: 闲居少邻并，草径入荒园。
@cam jiadao side
贾岛: 鸟宿池边树，僧敲月下门。
@cam x_tree wide
贾岛: 过桥分野色，移石动云根。
@cam jiadao near
@act jiadao recite 3 &
贾岛: 暂去还来此，幽期不负言。
@poem x_tijubian
@wait 700
@act jiadao wipe
@emote hanyu ？
韩愈: 哭什么？写成了。
贾岛|sad: [[两句三年得|x_tq_sannian]]。……一吟，它自己就下来了。
@goto hanyu jiadao d=1.1
@act hanyu pat
韩愈: 我一天断四十件案子，明天就忘。你这一个字，忘不了。
@wait 500
韩愈: 住哪儿？
贾岛: 还没找着。
@cam hanyu mid
韩愈|laugh: 我家。推也行，敲也行。
@cam x_garden wide
@wait 900
@fade black 900
@set tq_end true
@player x_end_me
@warp hanyu x_end_a
@warp jiadao x_end_b
@show donkey x_end_b
@show horse x_end_a
@ride jiadao donkey
@ride hanyu horse
@time dawn
@fade clear 1400
@cam x_end_me back
@goto horse x_end_a2 &
@goto donkey x_end_b2 &
@wait 1600
: 一匹马，一头驴，并排走。书上叫“并辔而归”。
@cam jiadao side
@act jiadao push 1.2
韩愈: 又怎么了？
@act jiadao knock 1.2
贾岛: “月下”，还是“月里”？
@emote hanyu 汗
@cam donkey near
@prop tq_gw at hanyu/L model=letter
@wait 500
@prop tq_gw to donkey+0,1.02,.95 600 arc=.1
@act donkey eat 4.8 &
: 驴停下来，把韩愈袖子里的公文抽出来一角，嚼了。
@wait 900
@prop tq_gw off
@wait 400
@cam x_end_me wide
@act me wave 1.6
> 他们走远了。那两只手，还在比划。
@image x_yuexiamen
@codex x_tq_yan
@if flag.x_tq_word=='qiao'
@novel 第三扇门是我敲的。敲之前，院子是空的；敲了三下，树上有了鸟，水里有了月亮，远处有了狗和孩子，全是原来就在的。推门的人不会知道。韩愈问我听明白没有，我说，敲，是觉得里头有人。贾岛这辈子敲过的门大多没人来开，可他把那三下写下来了，一千多年，路过的人都忍不住要替那扇门应一声。
@else
@novel 第三扇门推开的时候，什么也没有醒。我告诉韩愈，我选推，这么静的夜我舍不得。他想了想，说有道理，可他已经推了三十年门了，让他敲一回吧。于是贾岛抬起手，敲了三下。鸟飞起来，月亮碎了又圆。我站在旁边想，原来一个字好不好，有时候不看诗，要看写诗的人缺什么。
@end
@novel 天快亮时，他们一个骑马一个骑驴，并排走远了。韩愈说他家的门，推也行，敲也行。我在巷口站到看不见他们，才想起自己手里还攥着那张准许犯夜的条子。背面有人用指甲划了两个字，划得很深：谢了。
@set x_tuiqiao_done true
@fade paper 1600
@leave
