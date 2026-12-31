## yy_start
@music none
@cam x_yy_yuan wide
@fade clear 1600
@sfx wind
: 雨。不是下下来的，是一直就在那里的，我走进来了。
> 手机上只有“大中”两个字。哪一年，它转了半天圈，没转出来。
> 地方倒是有：巴山。四面八方都叫巴山。
@act me shiver 1.6
@cam x_yy_desk low
: 院子里有座亭子，亭子里有灯。叮，咚，叮叮，咚。有人在敲碗。
@cam free

## yy_li
@if !flag.yy_met
-> yy_meet
@elif flag.yy_look && flag.yy_pool && flag.yy_vat && flag.yy_draft && !flag.yy_told
-> yy_fold2
@elif flag.yy_look && !flag.yy_told
@cam li mid
李商隐: 看仔细些。那个人不好骗。
@cam free
@end

## yy_meet
@set yy_met true
@goto me x_yy_edge face=li
@cam x_yy_desk near
@hand li yy_b3 stay
@prop yy_b3 to x_yy_desk+.2,.4,.24 600 arc=.03 &
@hand li x_yy_desk+.2,.44,.24,y stay 1500 &
: 不是敲碗，是漏雨。桌上好几只碗，他一个人把它们挪来挪去。
@cam li~me mid
@act li startle
李商隐: 别站那儿。
@goto me x_yy_edge2 face=li
@wait 300
@fx drip me+0,1.9,0 1
@act me startle
李商隐: 那儿也漏。
@goto me x_yy_me face=li
@pose me sit
李商隐|smile: 坐吧。这块只湿一半。
@cam li near
我: 先生贵姓？
李商隐: 李。写信的。
我: 写给谁？
@act li cough
李商隐: ……雨大。
> 好几句话，他没有一句是答我的。
@cam x_yy_desk near
@look me x_yy_desk
: 桌上铺着一张信纸。开头五个字：君问归期，未……第六个字还没写。
@fx gold x_yy_desk+.2,.46,0 .5
@wait 450
@fx drip x_yy_edge+0,2.1,0 1
@api yyDrip
@wait 550
@cam li~me mid
我: 有人问您哪天回去？
@act li think 1.6
李商隐: 问了三封信了。
@fx drip x_yy_desk+0,.5,0 1
@api yyDrip &
@act li startle
@emote li ！
李商隐: 纸！纸！
@act me reach
@mode x_leak
-> yy_letter

## yy_letter
@prop yy_xin at x_yy_desk+0,.41,0 model=xin0 scale=1.3
@warp me x_yy_me
@pose me sit
@pose li sit
@cam li~me mid cut
@if flag.yy_wet>=7
李商隐: 十四个字，花了一半。
我: 对不住。
李商隐|smile: 不要紧。看不清的，对方会往好里猜。
@elif flag.yy_wet>=2
李商隐: 花了几个字。好在都是不要紧的字。
> 我看了一眼。有一个是“归”。
@else
李商隐: 你手真稳。替人抄过书？
我: 修过书。
李商隐: 哦。那是专门跟漏雨的人打交道的。
@end
@image x_louyu
@cam li near
我: 您还没说，写给谁。
李商隐: 你猜。
> [[为这个，后来的人吵了一千年|x_yy_who]]。有的本子题目写“寄内”，有的写“寄北”。
我: 有题目吗？
李商隐: 没有。有题目，就有人问。
@cam me near
? “是写给家里人的吧。”
  @set x_yy_guess 'she'
  @heart qing 1
  我: 是写给她的吧。
  @look li none
  @act li think 1.6
  李商隐: 你说是她，那灯那头，坐的就是她。
? “是个老朋友？”
  @set x_yy_guess 'friend'
  @heart hao 1
  我: 是个老朋友？
  @act li laugh 1.4
  李商隐|laugh: 也行。能听我说一夜下雨的，多半是老朋友。
? 不问了
  @set x_yy_guess 'none'
  @heart jing 1
  我: 那我不问了。
  @look li me
  @wait 700
  李商隐: 多谢。你是头一个。
@codex x_yy_who
@cam li near
李商隐: 信上问的是归期。我写了好些个日子，没有一个能作数。
李商隐: 我就想，不写哪天回去了。写回去以后。
我: 回去以后怎么样？
@act li pointup
李商隐: 回去以后，有一扇西窗，窗下有一支蜡烛。
@prop yy_scis at li/R model=jianzi
@cam li~x_yy_candle hands
@hand li x_yy_candle+0,.38,0,y r=.2 stay 2600 &
: 他拿起剪子，去剪烛花。
@sfx clink
@fx spark x_yy_candle+0,.4,0 .6
@wait 500
-> yy_fold1

## yy_fold1
@unpaint 1500
@weather none
@set yy_future true
@call yy_ta_in
@music studio
@wait 500
@paint x_yy_li 1.7 1400
@cam x_yy_desk wide
@wait 900
: 雨停了。不对，是雨还没有开始讲。
@wait 400
> 窗子先来了，墙没有来。他只想到了窗子。
@cam x_yy_ta mid
@if flag.x_yy_guess=='none'
: 灯那头坐着一个人。灯照不到脸。
@else
: 灯那头坐着一个人。没有画脸，他想不起来，或者不肯说。
@end
那个人: 你说，那天晚上的雨，到底有多大？
@cam li near
@act li laugh 1.2
李商隐|smile: 大。
那个人: 多大？
李商隐: ……很大。
@wait 700
那个人: 你又没留神。
@emote li 汗
@look li me
李商隐: （你去看看。）
我: 看什么？
李商隐: （今晚的雨。快去。这边等着呢。）
@set yy_future false
@call yy_ta_out
@set yy_look true
@weather rain
@paintall 900
@music none
@sfx river
@prop yy_scis off
@cam li~me mid
@wait 500
李商隐: 将来的人问起今晚，我总得答得出来。
李商隐: 池子涨到哪一级，雨打在什么上头。还有，我都写过些什么日子。
我: 您自己不能去看？
@act li shake
李商隐: 我一站起来，那盏灯就灭了。
@pose me idle
@cam free

## yy_ta_in
@hide me
@if flag.x_yy_guess=='she'
@show ta_she x_yy_ta
@elif flag.x_yy_guess=='friend'
@show ta_friend x_yy_ta
@end
@api yyBlank

## yy_ta_out
@if flag.x_yy_guess=='she'
@hide ta_she
@elif flag.x_yy_guess=='friend'
@hide ta_friend
@end
@show me

## yy_pool
@set yy_pool true
@set yy_w1 true
@goto me x_yy_pool face=x_yy_poolc
@cam x_yy_poolc over
@act me crouch 2.6 &
@api yyDrip &
: 池边四级石阶。水正往上走，走得很慢，可是不停。
@wait 1500
> 下头两级没了，上头两级还在。我数了两遍。
@fx splash x_yy_poolc .8
@if flag.yy_vat && flag.yy_draft
> 都看过了。回去告诉他。
@end
@cam free

## yy_vat
@set yy_vat true
@goto me x_yy_vat face=x_yy_vatc
@cam x_yy_vatc near
@hand me x_yy_vatc h=.82 r=.3
@sfx drum
: 声音是从这儿来的。一口倒扣的大缸，雨打在上头，像有人在里面敲门。
> 诗里写夜雨，都爱写打芭蕉。
@hand me none
@cam me full
@face me x_yy_poolc
@wait 700
@face me x_yy_in
@wait 700
@face me x_yy_draftc
> 我转了一圈。这院子里没有芭蕉。
@if flag.yy_pool && flag.yy_draft
> 都看过了。回去告诉他。
@end
@cam free

## yy_draft
@set yy_draft true
@goto me x_yy_draft face=x_yy_draftc
@act me pickup
@prop yy_d1 at me/R model=sheet
@cam x_yy_draft near
: 架子底下一团一团的纸。我展开一张：“三月”，划了。
: “端午”，划了。“中秋”，划了。“腊月，路若不冻”，划了两道。
@act me think 1.4
> 最后一张没有写日子。写的是“快了”。这两个字划得最重，纸都破了。
@prop yy_d1 off
@image x_guiqi
@if flag.yy_pool && flag.yy_vat
> 都看过了。回去告诉他。
@end
@cam free

## yy_fold2
@set yy_told true
@goto me x_yy_me face=li
@pose me sit
@cam li~me mid
李商隐: 看清了？
@act me nod
我: 看清了。
李商隐: 那我接着剪。你在旁边，小声提我。
@prop yy_scis at li/R model=jianzi
@cam li~x_yy_candle hands
@hand li x_yy_candle+0,.38,0,y r=.2 stay 1800 &
@wait 700
@sfx clink
@fx spark x_yy_candle+0,.4,0 .6
@wait 400
@unpaint 1300
@weather none
@set yy_future true
@call yy_ta_in
@music studio
@wait 500
@paint x_yy_li 1.6 1200
@cam x_yy_desk wide
@wait 800
那个人: 说呀。池子涨到哪儿了？
? “四级石阶，只剩上头两级。”
  @set yy_r1 true
  我: （四级，剩上头两级。）
  李商隐: 四级石阶，水吃掉两级。
  @paint x_yy_li 2.1 1400
  那个人: 哦，那是真涨了。
? “漫过岸了，鞋都漂起来了。”
  我: （漫过岸了，鞋都漂起来。）
  李商隐: 水漫过岸，鞋都漂起来了。
  那个人: 你坐在亭子里，鞋怎么漂的？
  @emote li 汗
@cam li~x_yy_candle hands
@hand li x_yy_candle+0,.38,0,y r=.2 stay 2600 &
: 烛花又长了，火苗矮下去。他伸手剪了一下。
@fx spark x_yy_candle+0,.4,0 .6
@sfx clink
@cam li near
那个人: 雨打在什么上头？
? “芭蕉。”
  我: （芭蕉。）
  李商隐: 打在芭蕉上，一夜没停。
  那个人: 你们写诗的，怎么家家都有芭蕉？
  @act li cough
? “一口倒扣的缸。”
  @set yy_r2 true
  我: （一口倒扣的缸。）
  李商隐: 院里有口倒扣的缸。咚，咚，像里头有人敲门。
  @paint x_yy_li 2.6 1400
  @wait 500
  那个人: 你给他开了没有？
  @act li laugh 1.6
  李商隐|laugh: 开了。进来一个修书的。
@cam x_yy_ta mid
@wait 700
那个人: 那你到底写了哪天回来？
@cam x_yy_desk mid
> 这个我也看见了。
? “写的是‘快了’，又划掉了。”
  @set yy_r3 true
  @set yy_said 'soon'
  我: （快了。……划掉了。）
  @cam li near
  @wait 900
  李商隐: 写了“快了”。又划了。
  @wait 900
  那个人: 我知道。纸背面摸得出来。
  @paint x_yy_li 3.2 1800
? “这个您自己说。”
  @set yy_r3 true
  @set yy_said 'self'
  我: （这个我不能提。您自己说。）
  @cam li near
  @act li think 1.8
  李商隐: 没有写日子。写不出来。
  @wait 900
  那个人: 嗯。写不出来，比写一个好。
  @paint x_yy_li 3.2 1800
@cam x_yy_desk wide
@wait 700
@if flag.yy_r1 && flag.yy_r2
@set yy_warm true
@api yyBlank
: 窗纸上有了颜色，杯子上有了热气。那只袖子，也一点一点地有了颜色。
@fx breath x_yy_desk+-.4,.5,0 1
@else
: 窗纸上有了一点颜色。灯那头，还是一片白。
@end
那个人: 剪得真短。再说一遍吧，从下雨说起。
@cam li near
@act li nod
李商隐: 好。从下雨说起。
@wait 900
@set yy_future false
@call yy_ta_out
@weather rain
@paintall 1200
@music wangchuan
@sfx river
@prop yy_scis off
@cam li~me mid
@wait 700
: 雨还在下。桌上只有一只杯子。
-> yy_poem

## yy_poem
@cam li near
@hand li yy_xin stay
@prop yy_xin at x_yy_desk+.36,.41,.12 model=xin0 scale=1.3 rot=90
@pose li write
: 他把信纸转过来，不划了，一口气往下写。
@cam li side
李商隐: 君问归期未有期，
@cam x_yy_poolc over
李商隐: 巴山夜雨涨秋池。
@set yy_window true
@cam x_yy_desk wide
李商隐: 何当共剪西窗烛，
@wait 500
@set yy_window false
@cam li near
李商隐: 却话巴山夜雨时。
@poem x_yeyu
@pose li sit
@prop yy_xin at x_yy_desk+.36,.41,.12 model=xin1 scale=1.3 rot=90
@act me think 1.4
我: 先生，[[“巴山夜雨”写了两遍|x_yy_twice]]。二十八个字，重了四个。
李商隐: 修书的毛病。
@act li give
李商隐: 头一遍是今晚。后一遍，是那天晚上说起的今晚。
李商隐|smile: 不是一场雨。
@emote me …
> 我把那四个字又看了一遍。确实不是一场。
@cam li near
@hand li yy_xin stay
@prop yy_xin at li/L model=xin1 scale=1.1
@hand li li/L stay 1500
@prop yy_xin at li/L model=letter
: 他把信折好。折了三折，没有封。
@look li me
@wait 700
李商隐: 你是从后头来的吧。
@emote me ！
李商隐: 不然你怎么知道，会有人吵一千年？
> 我只在心里说过那句话。
@wait 600
李商隐: 那我问一件事。那支蜡烛，后来剪成了没有？
@cam me near
> 手机上还是那两个字，大中。要是前几年，还来得及。
> 要是[[大中五年以后|x_yy_wife]]，灯那头就没有人了。
@codex x_yy_wife
? “剪成了。”
  @set x_yy_ans 'yes'
  @heart qing 1
  我: 剪成了。
  @cam li near
  @act li think 1.8
  @wait 600
  李商隐: 雨多大，也说了？
  我: 说了。四级石阶，剩两级。
  @wait 700
  @act li wipe
  李商隐|smile: 你答得太快了。不过，多谢。
? “书上没有写。”
  @set x_yy_ans 'no'
  @heart jing 1
  我: 书上没有写。
  @cam li near
  @wait 1200
  李商隐: 没写好。
  李商隐: 没写，就还没有剪完。
  @act li nod
@cam li~me hands
@prop yy_xin at li/R model=letter
@pass yy_xin li me
李商隐: 往北的船，天亮开。劳驾。
我: 收信的人写谁？
@wait 600
李商隐: 写“北”。他们认得。
@image x_xichuang
@pose me idle
@cam me near
@hand me me/B 900
@prop yy_xin off
@cam x_yy_yuan wide
@goto me x_yy_leave face=li
@act me wave 1.4
@prop yy_scis at li/R model=jianzi
@cam li full
@hand li x_yy_candle+0,.38,0,y r=.2 stay 2600 &
: 我走到雨里，回头看。他又剪了一下烛花。
@fx spark x_yy_candle+0,.4,0 .6
@sfx clink
@wait 700
@cam x_yy_desk wide
@set yy_window true
@call yy_ta_in
@wait 1700
: 窗子亮了一下。
@wait 900
@set yy_window false
@call yy_ta_out
@wait 1100
> 也许是我看错了。雨很大。
@codex x_yy_yan
@codex x_yy_ba
@if flag.x_yy_guess=='she'
@novel 巴山下雨的那一夜，亭子漏了五处，有个人在碗中间写信。我说是写给她的吧，他说，那灯那头坐的就是她。于是灯那头真的坐了一个人，没有脸，嗓子很轻，专问那种没有人会问的事：雨打在什么上头，水涨到第几级。我后来想，这世上肯问你这种话的人，一辈子大概也就一个。
@elif flag.x_yy_guess=='friend'
@novel 巴山下雨的那一夜，亭子漏了五处，有个人在碗中间写信。我猜是写给老朋友的，他笑了，说能听他说一夜下雨的，多半是。灯那头便坐了一个人，没有脸，专挑他的毛病：你坐在亭子里，看得见池子么？你们写诗的，怎么家家都有芭蕉？老朋友就是这样，你说的话他一句也不信，可他坐到了蜡烛烧完。
@else
@novel 巴山下雨的那一夜，亭子漏了五处，有个人在碗中间写信。我没有问写给谁，他说我是头一个。后来的一千年里，许多很有学问的人为这件事吵来吵去。我修书的时候也见过那些批注，字都很小，都很用力。我一直没有说，那天灯那头坐着一个人，我看见了。只是没有看见脸。
@end
@novel 他要的不是归期，是归期以后。在那里，今晚这场下不完的雨，已经是可以坐着讲的旧事了。我替他数过石阶，听过那口缸，这些他都没有写进去。二十八个字里有两场雨，一个窗子，一支蜡烛，没有漏雨的亭子，也没有替他数石阶的人。
@if flag.x_yy_ans=='yes'
@novel 他问我那支蜡烛后来剪成了没有，我说剪成了。我修了十年书，那是我头一回往里头添字。
@else
@novel 他问我那支蜡烛后来剪成了没有，我说书上没有写。他说没写好，没写，就还没有剪完。我修了十年书，头一回觉得，缺页也可以是一种好意。
@end
@set x_yeyu_done true
@fade paper 1800
@leave
