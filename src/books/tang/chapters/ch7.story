// 第七章 问月 —— 宝应元年冬，当涂
// flags: c7_yb c7_libai c7_winehint c7_wine c7_xm c7_copy c7_duel c7_phone c7_moon last_night('moon'|'bed') c7_gone c7_dawn c7_preface final('return'|'stay') banquet gongyue c7_dapeng c7_scroll

## ch7_start
@time day
@weather none
@music caishi
@cam start wide
: 雪停了有一阵子。江是灰的，江以外都是白的。
> 有那么一会儿，我以为是纸还没染上颜色。
: 墨团在雪地里走，一步一个梅花印，走出去老远，回头等我。
> 宝应元年，冬，当涂。
> 我修过一部他的集子。这个地名，在最后几页。
@prop ph at me/R model=phone_on
@cam me hands
@act me think 1.2 &
@wait 900
@prop ph at me/R model=phone_off
@act me dust 1.3 &
@wait 800
@prop ph off
: 手机还剩百分之一。我把它关了，揣进最里面那层衣裳。
@cam free
@novel 雪停在我到之前。当涂是个小县，靠着江，江边一块大石头伸进水里，叫采石矶。我认得这个地名。从前修一部旧诗集，翻到末几页，纸忽然比前头干净，因为少有人翻到那里。我那时还想，这几页真好修。
@novel 从三峡到这里，我只是闭了一下眼。袖口上还带着江水的腥气，火堆的烟味也没有散，他却已经又老了三岁。我在雪地里站了一会儿，不大想往前走。

## ch7_yb
@if !flag.c7_yb
  -> ch7_yb_meet
@elif !flag.c7_libai
  李阳冰: 进去吧。他听见你的声音了，正在装睡。
@elif !flag.c7_wine
  李阳冰: 他是不是跟你说松树的事了？
  我: 什么松树？
  李阳冰: 他说贾淳一撒谎就看自己的手。你们家，这也传代。
@elif !flag.c7_xm
  李阳冰: 路上有人。踩得这么深，背着重东西。你去迎一迎。
@elif !flag.c7_duel
  李阳冰: 那姑娘的字，横是横，竖是竖，骨头很好。
  李阳冰: 就是老丢笔画。跟她说，字不是包袱，丢了不会轻省。
@elif !flag.last_night
  李阳冰|sad: 他要做什么，由他。我耳朵不好，夜里什么都听不见。
@else
  -> ch7_preface
@end

## ch7_yb_meet
@cam liyangbing mid
@cam liyangbing wide
@pose liyangbing row
@prop brm at liyangbing/R model=broom
@wait 1500
: 一位穿官袍的先生在屋前扫雪。扫一道，退两步，端详，再扫一道。
@goto liyangbing yangbing+.3,0,-.7 face=yangbing speed=.8
@pose liyangbing idle
@cam yangbing+0,1,0 near
@prop brm to liyangbing+.42,.87,.12 350 arc=.02 &
@act liyangbing think 1.8 &
: 他扫出来的是一个字。篆书，“冰”。
@goto me liyangbing d=1.7
@act liyangbing scold 1.4 at=me &
@cam liyangbing mid
李阳冰: 别踩那一竖。
李阳冰: 你找谁？
@act me bow 1.4 &
@cam me~liyangbing near
我: 李太白。我姓……贾。
@cam liyangbing near
@act liyangbing startle 1 &
李阳冰|surprise: 贾淳？
李阳冰: 不对。他说贾淳是他二十五岁上认得的。你是贾淳的……
? 我是他儿子。
  @heart jing 1
  李阳冰: 难怪。令尊可好？
  我: 他……没怎么变。
? 我就是贾淳。
  @heart qi 1
  李阳冰: 哦。那我是[[李斯|z_liyangbing]]。
  李阳冰: 贤侄，令尊教你这么说的？
@set c7_yb
@cam me~liyangbing near
李阳冰: 老夫李阳冰，此地县令。按辈分，是他族叔。
李阳冰: 他大我二十来岁，见面叫我叔父，叫一声，笑半天。
我: 他怎么样？
@goto liyangbing yangbing+-.25,0,-1.3 face=yangbing+-.6,0,-2.2 &
@wait 200
@cam yangbing+-.45,1.05,-1.65 mid
@wait 1000
@act liyangbing give 1.2 at=yangbing+-.6,0,-2.2 &
@wait 450
@prop brm to yangbing+-.6,.78,-1.98 400 arc=.05
@sfx tap
@prop brm to yangbing+-.6,.1,-1.75 350 arc=0
@act liyangbing pickup 1.4 &
@wait 600
@prop brm to liyangbing/R 200 arc=.02
@wait 500
@act liyangbing give 1.2 at=yangbing+-.6,0,-2.2 &
@wait 450
@prop brm to yangbing+-.6,.78,-1.98 400 arc=.05
: 他没有马上说话。
@face liyangbing player
@cam liyangbing near
李阳冰|serious: 他会跟你要酒。不许给。
@act liyangbing point 1.6 at=hut &
李阳冰: 进去吧。跺跺脚，别把雪带进去。
@codex z_liyangbing
@cam free

## ch7_libai
@if !flag.c7_libai
  -> ch7_meet
@elif item.dapeng_gao && !flag.c7_dapeng
  -> ch7_dapeng
@elif item.xuejiu && !flag.c7_wine
  -> ch7_wine
@elif !flag.c7_wine
  李白|smile: 松树底下。东边那棵。快去，趁我叔父在练字。
@elif !flag.c7_xm
  李白: 外头有人走路。背着东西，走走停停。
  李白: 不是要账的。要账的走得轻快。
@elif !flag.c7_copy
  李白: 你去看看他们。我听见阳冰在叹气，那是要跟人讲字了。
@elif !flag.c7_duel
  -> ch7_duel
@elif !flag.c7_phone
  -> ch7_phone
@elif !flag.c7_moon
  李白: 去看呀。看仔细些，我要考你。
@elif !flag.last_night
  -> ch7_lastnight
@end

## ch7_meet
@cam bed mid
@prop pps at bed+.35,.04,.12 model=draft
@goto me bed+0,0,2.6 now face=libai
@cam libai mid cut
: 屋里有药味，还有很淡的墨味。
@act libai scold 1.2 &
李白: 站住。站门口，别动。
李白: 转过去。转回来。
@cam me mid
@face me me+0,0,-2
@wait 900
@face me libai
@wait 500
@cam libai near
李白|smile: ……没老。气人。
@cam libai~me mid
@act me think 1.6 &
我: 你也没怎么变。
李白: 你又看手。
@cam libai near
: 他瘦了很多。声音很轻，像一个字一个字都掂过才放出来。
: 可他一开口，屋里还是显得挤。
李白: 贾兄，你知道当涂的大夫怎么说我？
李白: 他说，“[[腐胁疾|z_fuxie]]”。肋下，坏了。
@act libai shake 1.4 &
李白|smile: 我说你这个词不好，换一个。他说这是病，不是诗。
? 那你给换一个。
  @heart hao 1
  @bond libai 2
  李白: 想了三天。……还是他那个准。
  李白|smile: 我服他了。我这辈子没服过几个人。
? 疼不疼？
  @heart qing 1
  @bond libai 2
  李白: 疼。
  李白: 你看，一个字就够了。早知道写诗这么省事。
? （在榻边坐下）
  @goto me bed+.5,0,.8
  @cam libai near
  @act libai push 1.4 &
  @wait 500
  @prop pps to bed+.35,.04,-.25 500 arc=.03
  @pose player sit
  @heart jing 1
  @bond libai 2
  : 给我腾出一块地方。
  李白: 坐稳。这回别急着走。
李白: [[伯禽|z_sunnv]]让我支去江对岸抓药了。阳冰在外头扫字。
@act libai beckon 1.6 &
@wait 500
@goto me bed+-.74,0,.02 now face=libai
@pose player sit
@face libai me
@cam libai~me near cut
@wait 300
@act libai pointup 1.2 &
@cam libai close
李白|serious: 门外往东，有棵大松树。树底下，雪里，我埋了一壶。
李白: 别让我叔父知道。
@cam libai~me near
? 他说了，不许给你酒。
  李白: 他说的是不许“给”。没说不许拿。
? 你是怎么走出去埋的？
  李白|smile: 走了一个下午。那天谁都以为我在睡觉。
李白: 去吧。带上你那个盏子。没丢吧？
@prop cp at me/R model=cup
@cam me hands
@act me dust 1.4 &
@wait 900
: 庐山脚下他给我的。
@cam libai near
李白: 三十七年了。还是那一个缺口，你一个也没给我添。
> 对我来说，那是前几天的事。
@prop cp off
@pose player idle
@goto me bedside now
@set c7_libai
@set c7_winehint
@codex z_caotangji
@quote 李白: 他说这是病，不是诗。
@novel 他让我站在门口，转过去，再转回来，看完了说：“没老。气人。”屋里很小，一张榻，一张案，窗户糊着旧诗稿。我看见其中一张是他自己的，涂得厉害，正好堵着风口。他瘦得只剩下一个架子，话却还是那么多，只是每说几句要停一停。停的时候他就看我，看一看，笑一下，好像我是他藏了多年，终于没被人搜出来的一件私货。
@cam free

## ch7_pine
@if !flag.c7_winehint
  : 一棵老松。枝上的雪压得很低，树底下有一小块雪，比别处新。
@elif !flag.c7_wine && !item.xuejiu
  @goto me snowpine face=snowpine+0,0,-2
  @pose player kneel
  @cam me side
  @act me reach 1.4 &
  @wait 500
  @fx snow me+0,0,.6 1
  @sfx dig
  @wait 700
  @act me reach 1.4 &
  @wait 500
  @fx snow me+0,0,.6 1
  @sfx dig
  @prop wj at me+0,-.05,.6 model=wjug
  @wait 500
  @act me pickup 1.6 &
  @wait 700
  @prop wj to me/R 300 arc=.05
  @cam me hands
  : 雪底下先摸到一块石头，石头底下是壶。红绳打了个死结。
  : 我刨雪的时候，墙那边的扫帚停了。
  @cam me near
  @wait 600
  李阳冰: ……天不早了，老夫去后头看看灶。
  : 脚步声走得很慢，也很响。
  @prop wj off
  @pose player idle
  @item xuejiu 1
  > 他是故意踩那么响的。
@else
  : 刨开的雪坑还在。墨团跳进去试了试，正好一只猫大。
@end

## ch7_wine
@cam bed near
@goto me bed+-.74,0,.02 now face=libai
@pose player sit
@face libai me
@prop wj at me/R model=wjug
@cam libai~me hands
@act me give 1.6 at=libai &
@wait 600
@act libai take 1.5 &
@prop wj to libai/L 300 arc=.04
@wait 700
@cam libai hands
@act libai wipe 1.8 &
@wait 500
: 他先摸那个绳结。
@cam libai near
李白: 解开过。
我: 我没有。
李白|smile: 不是你。是我叔父。他往里兑水，兑完照原样系上。兑三回了。
@cam libai~me near
我: 那你还喝？
李白: 他以为我不知道，我就不能知道。一个县令，半夜趴在雪里兑水，多不容易。
@prop cp at me/R model=cup
@act me give hold=.45 at=libai &
@cam libai~me hands
@wait 600
@act libai give 1.8 at=me &
@wait 500
@sfx pour
@fx drip me/R .4
@wait 1000
@rest me
@prop wj to libai+.32,.1,.1 400 arc=.03
@act libai take 1.2 &
@prop cp to libai/R 260 arc=.03
@wait 600
: 酒倒进那只旧盏里，颜色很浅。
@tremble libai .06
@act libai give hold=.45 at=me &
@wait 1300
@act me take hold=.45 at=libai &
@wait 2600
@prop cp to me/R 300 arc=.01
@rest libai
@wait 400
@rest me
@tremble libai none
李白: 你先。
? 喝一口。
  @prop cp off
  @cam me near
  @act me drink 1.8
  : 确实是水。水里有一点酒，还记得自己是酒。
  我: 好酒。
  李白|laugh: 你看，你也会了！
? 你先。
  @act me give 1.4 at=libai &
  @wait 500
  @act libai take 1.3 &
  @prop cp to libai/R 260 arc=.03
  @wait 600
  @cam libai near
  李白: 三十七年了，还跟我客气。
  @prop cp off
  @act libai drink 3 &
  : 他抿了一小口，闭着眼，含了很久才咽。
  李白: 嗯。水不错。
@prop cp off
@bond libai 3
@item xuejiu -1
@set c7_wine
@cam libai~me near
李白: 剩下的留着。夜里喝。
@if flag.told_line
  李白: 贾兄。庐山那句“疑是银河落九天”，是你告诉我的。
  我: 是你写的。
  @act libai think 2 &
  @cam libai near
  李白: 我想了三十七年，这个账算不明白。
  李白|smile: 不算了。反正那天夜里，银河是真的。
@else
  李白: 我这几天老想起庐山。两个人躺在石头上，谁都不肯先去睡。
  李白: 那会儿你有话没说。你知道下一句，是不是？
  我: ……你自己想出来的。
  李白|smile: 所以我记你一辈子好。
@end
@look libai porch
@look me porch
@cam libai~me mid
: 外头有脚步声，踩雪踩得很深。
@look libai none
@look me none
@act libai point 1.5 at=hut &
李白: 去看看。背着重东西呢。
@if flag.told_line
  @novel 我们喝的是兑了三回水的酒。阳冰以为他不知道，他也就当作不知道，这件事他嘱咐我不许说破。他又跟我算庐山那笔账：那句诗是我说给他的，我是从书上背来的，书上的是他写的，那么头一个想出它的人是谁？他掰着手指头，掰了三圈，最后把手缩回被子里，说银河是真的就行。
@else
  @novel 我们喝的是兑了三回水的酒。阳冰以为他不知道，他也就当作不知道，这件事他嘱咐我不许说破。他说起庐山那天夜里，说他早看出我憋着一句话，憋得脸都歪了，偏不说。“你要是说了，那句诗就是捡来的。”他说，“你没说，它才是我的。”他谢了我。隔了三十七年，端着一盏水。
@end
@prop wj off
@pose player idle
@goto me bedside now
@cam free

## ch7_xm
@if !flag.c7_wine
  小满: 师父先进去。先生等你等了好些天了。
@elif !flag.c7_xm
  -> ch7_xm_meet
@elif !flag.c7_copy
  -> ch7_copy
@elif !flag.c7_duel
  小满: 天要黑了。师父去陪先生吧，这儿有我。
@elif !flag.last_night
  小满: 我给灯添了油。够点一夜的。
@else
  -> ch7_final
@end

## ch7_xm_meet
@prop bx at xiaoman/B model=bookbox
@goto xiaoman path+.4,0,-7 now face=path
@goto me path+0,0,2.6 now face=path
@goto xiaoman path+.2,0,-3.4 speed=1 &
@cam path mid
@wait 1800
@act xiaoman shiver .8 &
@sfx step_snow
@wait 500
@goto xiaoman path speed=1.1 &
: 一个女子背着书箱，从雪路那头走过来。
: 看见我，她站住了。
@goto xiaoman path speed=1.6
@face xiaoman player
@cam xiaoman near
@wait 500
小满: 师父。
@goto me xiaoman d=1.1
@cam xiaoman~me near
小满|smile: 我就知道。还是这个样子。
? 你又长高了。
  @heart qing 1
  小满: 二十九了，师父。再长就出房顶了。
? 箱子给我。
  @act me take 1.8 at=xiaoman &
  @act xiaoman dust 1.6 &
  @wait 600
  @prop bx to me~xiaoman+0,1.05,.1 500 arc=.08
  @cam xiaoman~me hands
  @act xiaoman pat 1.4 at=me &
  @heart jing 1
  小满: 别抢，左边的带子是断的，得托着底……对，就这样。
  @prop bx to me/B 500 arc=.15
  @cam xiaoman near
  > 她托箱子底的手势，跟我托古书一个样。我不记得教过这个。
? 灯卖得怎么样？
  @heart hao 1
  小满|laugh: 早不卖灯了。亏本，老有人醉了不给钱。
  @look xiaoman hut
  @cam xiaoman close
  : 她声音放低了：先生还醉得动吗？
@look xiaoman none
@bond xiaoman 4
@cam xiaoman~me mid
小满: 长安、洛阳、宣城，走了一大圈。有先生诗的人家，我就住下抄。
小满: 有一首在庙墙上，半边让雨冲了。有一首在酒铺账本后头。
@if flag.burned
  小满: 那年烧掉的那箱，抄过的手还记得一些，默出来三十一首。
  @if flag.c5_burn_how=='read'
    小满: 骑驴那首不用我默。小豆背得出来，逢人就背，边背边笑。
  @else
    小满|sad: 剩下的，只记得头一句。有的只记得是写雪的。
  @end
  @if flag.c5_burn_how=='xiaoman'
    我: 先生叫我替他赔个不是。说叫你白费了笔墨。
    小满: 哪里白费。暖的。
  @end
  @cam me near
  我: 是我点的火。
  @cam xiaoman near
  小满: 那年十三个孩子，如今个个能写自己的名字。小豆还嫌“豆”字笔画多。
  小满: 师父，这个账我早替你算过了。
@else
  小满: 地窖里那六箱，一张没少。老鼠咬了个角，我把老鼠骂了一顿。
  我: 骂有用吗？
  小满: 没用。后来借了只猫。黑的。跟师父那只一个样。
  @goto cat me+.9,0,.4 now
  @look cat path+4,0,-4
  @cam cat mid
  @wait 700
@end
@look cat none
@cam xiaoman~me near
@act xiaoman write 2 &
小满: 路上我还教人认字，换口饭吃。头一个，都教“{word}”。
@if flag.xiaoman_word=='人'
  小满: 他们也嫌只有两笔。我说少一笔就倒，得互相撑着。
@elif flag.xiaoman_word=='月'
  小满: 有个孩子嫌它不像，说天上那个是圆的。我说，它有时候不圆。
@elif flag.xiaoman_word=='家'
  小满: 从前我不肯教这个字。后来小豆说，先学着，万一呢。
@else
  小满: 教哪个都一样，写出来，他们都要捧着看半天。
@end
@if flag.granny_letter
  小满: 过庐山的时候，见着石生叔了。饼铺开回去了，就在老茶寮那块地上。
  小满: 炉子上那封信还贴着。识字的客人笑它缺胳膊少腿，他就不卖人家饼。
  我: 鸡呢？
  小满|laugh: 还叫芦花。第九只了。
  @bond xiaoman 3
  @novel 小满说庐山脚下的老茶寮又冒烟了，石生把饼铺开了回去。炉子上还贴着我替阿婆写的那封信，纸黑得快要认不出，谁笑那上头的字，他就不卖给谁饼。鸡养到第九只，还叫芦花。我听完很高兴，高兴得有点不讲道理。史书改不动，一个字也改不动。可是庐山有一只鸡叫芦花，这件事是我经手的。
@end
@set c7_xm
@act me take 1.2 at=xiaoman &
@prop bx to me/B 400 arc=.12
@cam xiaoman~me mid
小满: 走吧，箱子沉。先生的叔父，凶不凶？
我: 他会嫌你的字。
小满: 嫌我的字，就是嫌你的字。
@act xiaoman beckon 1 &
@move xiaoman xiaoman &
@quote 小满: 我就知道。还是这个样子。
@if flag.burned
  @novel 她走到我面前，站住，把我从头到脚看了一遍，说：“我就知道。还是这个样子。”她二十九岁，眼角有了细纹，手上烟灰的颜色没有了，换成墨。她说默出来三十一首。我不敢问那一箱原来有多少首。那天夜里我们一张一张往火里送，她的手一直很稳，我当她是狠下了心。原来她是在背。
@else
  @novel 她走到我面前，站住，把我从头到脚看了一遍，说：“我就知道。还是这个样子。”她二十九岁，眼角有了细纹，比我更像个修书的。那几箱诗稿从长安的地窖里背出来，绕过兵、绕过水、绕过收税的，一张没少。我问她怎么做到的。她说，就跟背灯一样，走路别急，心里想着里头是亮的。
@end
@cam free

## ch7_copy
@set c7_copy
@prop bx at desk+1.75,.4,-.25 model=bookbox
@goto liyangbing desk now
@pose liyangbing sit
@goto xiaoman xm_desk now
@pose xiaoman write
@goto me desk+-1.2,0,1.75 now face=desk
@prop pa at desk+-.55,.46,.6 model=draft
@prop pb at desk+.3,.46,.75 model=draft rot=40
@prop pg at liyangbing/R model=sheet
@cam xiaoman mid
@act liyangbing give hold=.45 &
@cam desk near
@wait 500
: 案上摊开了几十张纸。李阳冰把手伸得老远，像拎着一条鱼。
李阳冰: 这个“阳”，右边怎么只剩个日头？
李阳冰: 这个“难”，左边哪儿去了？还有这个“万”……
@rest liyangbing
@cam liyangbing near
@act liyangbing scold 1.6 &
李阳冰|surprise: 一万的万！一共就给人家留了三笔！
@pose xiaoman sit
@cam xiaoman near
@act xiaoman point 1.4 at=me &
小满: 我师父就这么写。
@cam liyangbing near
@look liyangbing me
@wait 1200
? 写得快。
  @heart hao 1
  李阳冰: 快！投胎也快。
? 省纸。
  @heart jing 1
  李阳冰: ……你们这一门，是穷出来的。
? 好多年以后，人人都这么写。
  @heart qi 1
  李阳冰: 那我可得死得早些。
@look liyangbing none
@act liyangbing think 2 &
@cam liyangbing near
李阳冰: 话说回来，这个“万”，古印里倒真有[[这么刻的|a_jianti]]。
: 他把那张纸轻轻放平。
@act liyangbing give 1.6 at=desk+0,0,1 &
@wait 550
@prop pg to desk+-.1,.47,.62 350 arc=.02
@cam desk near
李阳冰: 每个字，末一笔都按得这么重。
@cam xiaoman near
小满: 不按住，它跑了怎么办？
> 十九年了。我叫她不用使那么大劲，她一个字也没听。
李阳冰: 跑过没有？
小满: 我写的，一个也没跑。
@prop pg to liyangbing/R 260 arc=.04
@act liyangbing shake 1.4 &
@cam liyangbing near
李阳冰: 这首！这首不像他的。来路也不明。
小满: [[泾县一个船家|d_wanglun]]唱给我的，一口咬定是先生写的。
@look liyangbing bed
@look xiaoman bed
@cam xiaoman mid
: 屋里头传来他的声音，隔着一道墙，懒洋洋的。
李白: 念两句。
@look xiaoman none
@act xiaoman recite 2.4 &
@cam xiaoman near
: 小满念了两句。
@cam libai near
李白: 不是我写的。
@wait 600
李白: ……再念两句。
李白: 是我写的。
@look liyangbing none
@prop pg off
@bond xiaoman 4
@pose xiaoman write
@pose liyangbing write
@pose player write
@cam xiaoman mid
: 我们三个人理了一下午。小满抄，李阳冰校，我补。
@prop bh at me+0,.46,.42 model=sheet
@cam me hands
@act me wipe 2 &
@wait 700
@prop bh to me/L 500 arc=.03
: 有一张背后托的纸烂了，我揭下来重裱。
@goto xiaoman me+-.65,0,.1 now face=me
@pose xiaoman sit
@cam xiaoman~me near
小满: 师父，要是想给很远的人留句话，写在哪儿丢不了？
我: 多远？
小满: 走不到的那么远。
? 刻在石头上。
  小满: 石头让人搬去垫猪圈了。我见过三块。
? 写进诗里。
  小满: 诗会叫人改的。我抄了这些年，还不晓得么。
? 多抄几份。
  小满: 抄了。我想要一份，只给一个人看的。
@prop bh to me+0,.47,.42 300 arc=.02
@act me pat 1.8 at=me+0,0,.5 &
@cam me hands
我: ……那就写在命纸底下。画心跟命纸中间。没人看得见，就没人动它。
@cam xiaoman near
小满: 那他怎么看得见？
@cam xiaoman~me near
我: 总有一天要坏的。坏了就要修。修的人，会揭开。
@act xiaoman nod 1.2
@goto xiaoman xm_desk now
@pose xiaoman write
@cam xiaoman near
: 她低下头接着抄。没再问。
@prop bh off
@pose player idle
@heart qing 1
@if flag.wang_confide
  -> ch7_news_deep
@else
  -> ch7_news
@end

## ch7_news
@goto me desk+-1.2,0,1.75 now face=desk
@pose xiaoman sit
@cam xiaoman near
小满: 还有一件事，不知道怎么跟先生说。王右丞去年秋天[[走了|z_wangwei]]。
@cam libai mid
@act libai sad 5 &
@wait 900
: 墙那边没有声音。过了一会儿——
李白: 我听见了。
李白: 他跟我一年生的。
-> ch7_news_b

## ch7_news_deep
@goto me desk+-1.2,0,1.75 now face=desk
@pose xiaoman sit
@cam xiaoman near
小满: 还有一件事，不知道怎么跟先生说。王右丞去年秋天[[走了|z_wangwei]]。
@if flag.wang_confide=='silent'
  > 辋川有一杯水，从晃到不晃，我们看了很久。
@elif flag.wang_confide=='ask'
  > 他跟我说过，后悔要力气。现在不用费这个力气了。
@else
  > 他说过，如今只弹给竹子听。那片竹子，今天也该落雪了。
@end
@cam libai mid
@act libai sad 5 &
@wait 900
: 墙那边没有声音。过了一会儿——
李白: 我听见了。
李白: 他跟我一年生的。
@bond wangwei 3
-> ch7_news_b

## ch7_news_b
@if flag.silence=='mediated'
  李白: 那年上元，隔着墙弹琴的，是他吧。
  我: 你不是叫我别告诉你吗？
  李白: 是叫你别说。没说我听不出来。
  我: 那你怎么不绕过去？
  李白: 他也没绕过来。一绕，就成应酬了。
  @bond wangwei 5
@elif flag.silence=='asked'
  李白: 那年你问我，我说不熟。这话，你告诉他没有？
  我: 你叫我别说的。
  @wait 900
  李白: ……你这个人，怎么这么听话。
  @bond wangwei 3
@else
  李白: 一座城里住了那些年，一句话没说过。
  李白: 他的诗我都背得。你别往外说。
  @bond wangwei 3
@end
@pose xiaoman idle
@goto xiaoman bx d=.6
@act xiaoman pickup 1.6 &
@wait 700
@prop bj at xiaoman/R model=bundle scale=.7
@cam xiaoman hands
@wait 800
@act xiaoman wipe 1.4 &
@wait 600
@prop bj off
@prop bj at xiaoman/R model=sheet
小满: 这是蜀中传来的。杜工部写的，题目就两个字，[[《不见》|z_bujian]]。
@cam me near
我: 他还活着。
@goto me xiaoman d=.9
@cam xiaoman~me hands
@act xiaoman give 1.4 at=me &
@wait 500
@act me take 1.3 &
@prop bj to me/R 260 arc=.04
@wait 500
@cam xiaoman~me near
小满: 在蜀中。听说种了菜，养了鸡，头发没剩几根了。
@goto me bed+0,0,1.5 now face=libai
@cam libai~me mid cut
@act me give 1.3 at=libai &
@act libai shake 1.3 &
@wait 900
@goto me bed+.55,0,.8 face=libai
@act me think 14 &
: 李白没接，叫我念。
我: “不见李生久，佯狂真可哀。世人皆欲杀，吾意独怜才。……”
@cam libai near
我: “……[[匡山|d_kuangshan]]读书处，头白好归来。”
@wait 900
@rest me
@cam libai close
李白: 我头上，他只见过一根白的。
@cam libai~me near
我: 剩下的他会算。
李白|smile: 是。他那个人，什么都算得清楚。
@cam libai~me hands
@act me give 1.4 at=libai &
@wait 500
@act libai take 1.3 &
@prop bj to libai/R 260 arc=.03
@wait 700
@cam libai hands
@act libai wipe 1.6 &
@wait 1000
@cam libai mid
@act libai pat 1.6 at=bed+.8,0,-.1 &
@wait 500
@prop bj to bed+.8,.05,-.2 400 arc=.04
@wait 900
@prop bj off
@wait 500
@act libai pat 1.8 at=bed+.8,0,-.1
@face libai me
@bond dufu 5
@bond libai 2
@codex z_bujian
@quote 李白: 我头上，他只见过一根白的。
@novel 那天下午，三个人围着一张案，理他剩下的诗。阳冰校字，见一个简体骂一声；小满只管抄，被骂了就说“我师父就这么写”。隔壁榻上那位竖着耳朵听，时不时隔墙认领一首，有的认得很勉强。我托裱烂纸，手上忙着，心里异常安静。我在西安那间屋子里修了十年，每一张纸到我手里都已经过了一千年，没有一回能扭头问一句：这个字，你当时想写什么？
@novel 小满带来了杜甫的诗，也带来了王维的死讯。诗念完了，他把纸折好压在枕头底下。王维的事，他只说了一句“他跟我一年生的”，然后请我把窗子推开一点。窗外什么也没有，一片白，几根枝子。他看了好一会儿。那景致倒很像那个人的手笔。
@goto xiaoman xm_desk now
@pose xiaoman write
@goto me desk+-1.2,0,1.75 now face=desk
@cam desk wide
: 天色暗下来了。
@time dusk
李白: 贾兄——灯底下伤眼睛，过来说话。
@prop pa off
@prop pb off
@cam free

## ch7_desk
@prop dg at desk+.45,.46,.7 model=sheet
@goto me desk+.55,0,1.75 face=desk
@cam me hands
@act me reach 1.6 &
@wait 600
@prop dg to me/R 350 arc=.06
@wait 500
@act me think 8 &
@cam me near
: 砚台底下压着半张纸，揉过，又抚平了。是他的字，抖得厉害。
: “大鹏飞兮振八裔，中天摧兮力不济……”
> 后头还有几行，没写完，让墨团了去。
@rest me
? 拿去问他。
  @item dapeng_gao 1
? 放回去。
  @act me reach 1.4 &
  @wait 500
  @prop dg to desk+.45,.46,.7 350 arc=.03
  : 我照原来的样子把它压好。过了一会儿，又觉得不该压着。
  @item dapeng_gao 1
  @act me reach 1.2 &
  @wait 500
  @prop dg to me/R 300 arc=.05
@prop dg off
@set c7_desk

## ch7_dapeng
@cam bed near
@goto me bed+.55,0,.8 face=libai
@prop dg at me/R model=sheet
@cam libai~me hands
@act me give 1.4 at=libai &
@wait 550
@prop dg to libai+0,.12,.3 350 arc=.02
@wait 500
@cam libai near
: 他低头看了一眼。
@act libai scold 1 &
李白: 谁叫你翻的。
李白: ……我二十几岁，在江陵，碰见一个老道士，说我有[[仙风道骨|d_xianfeng]]。
李白: 我高兴坏了，回去写了一篇赋，说我是大鹏。
@act libai cheer 1.8 &
@cam libai mid
李白|laugh: 一翅膀[[九万里|d_dapeng]]！写得那个长啊。
@cam libai near
@act libai take 1.2 &
@wait 450
@prop dg to libai/R 260 arc=.03
李白|normal: 这个是它的尾巴。那篇有头没尾，欠了快四十年。
? “中天摧兮”……是摔下来了？
  @heart qing 1
  李白: 飞到半当中，没力气了。大鸟都这样。麻雀才能善终。
  李白: 你往下看，还有一句：余风激兮万世。
  李白|smile: 它掉下来了，风还在刮。
? 九万里也不短了。
  @heart hao 1
  李白|laugh: 对！你会说话！中天，也是天！
@cam libai~me hands
@act libai give 1.4 at=me &
@wait 500
@act me take 1.3 &
@prop dg to me/R 260 arc=.03
@wait 600
@prop dg off
@act libai point 2 at=libai+-3,0,-2 &
@cam libai near
@wait 700
@cam start wide
: 江上的云正散开，有一片很大的影子从雪地上过去，没有声音。
@image dapeng
@item dapeng_gao -1
@bond libai 3
@set c7_dapeng
@codex z_linlu
@novel 砚台底下那半张纸，是他给自己写的收尾。二十几岁时他写过一篇赋，说自己是大鹏，写得没完没了；到头来补上的尾巴只有六句。他拿给我看的时候有点不好意思，像给人看自己小时候的画。“它掉下来了，”他说，“风还在刮。”说完他要喝水。那天外头确实有风。
@cam free

## ch7_got_guyan
: 一只雁，落了单，贴着江面往南飞。叫了一声，停很久，再叫一声。
> 像在等谁答应。我差点就答应了。

## ch7_duel
@time dusk
@cam bed mid
@goto liyangbing yangbing now
@pose liyangbing idle
@goto xiaoman xm_desk now
@goto me bed+.55,0,.8 face=libai
@prop rb at libai/B model=cape
@cam bed mid
: 他坐起来了，背后垫着三个枕头，还披了件袍子。小满在案边铺纸。
@cam libai near
李白: 贾兄。再来一首。
我: 你该歇着。
李白|smile: 往后有的是工夫歇。来。
@cam libai~me near
李白: 这回不比了。我起一句，你接一句。接不上，我等你。
> 从庐山到黄河，他从来没说过等我。
@pose xiaoman write
@cam xiaoman near
小满: 我来记。先生慢些念，我笔秃了。
@if item.wang_ink
  小满: 墨也见底了。
  @prop ik at me/R model=inkstick
  @cam me hands
  @act me dust 1.3 &
  @wait 700
  : 用过的那一头磨成了斜的。
  @cam libai near
  李白: 谁的？
  我: 辋川给的。
  @cam libai~me hands
  @act me give 1.4 at=libai &
  @wait 500
  @act libai take 1.3 &
  @prop ik to libai/R 260 arc=.03
  @wait 700
  @cam libai near
  @act libai think 3.4
  @goto xiaoman libai+-.75,0,1 now face=libai
  @pose xiaoman idle
  @goto me bed+1.9,0,.9 now face=libai
  @cam xiaoman~libai near cut
  @act libai give 1.4 at=xiaoman &
  @wait 500
  @act xiaoman take 1.3 &
  @prop ik to xiaoman/R 260 arc=.03
  @wait 500
  李白: 好墨。磨吧。
  > 他的诗，他的墨。两个人到底在一张纸上见了面。
  @goto me bed+.55,0,.8 face=libai &
  @bond wangwei 4
@end
@prop ik off
@goto xiaoman xm_desk now
@pose xiaoman write
@face libai me
@cam libai~me near
李白: 拿你一路上攒的东西来接。都带来了吧？
> 带来了。都在。
@duel finale
@set c7_duel
@bond libai 3
@cam xiaoman near
: 最后一句落下，屋里静了一会儿。小满还在写，笔尖沙沙响。
@cam libai near
李白: 好。……有两处不通。别改。
@pose xiaoman sit
@cam xiaoman near
小满: 先生，署谁的名？
? 署他的。
  李白: 想害我？里头一半不是我的，后人一查就露馅。
? 署两个人的。
  李白|laugh: 李白、贾淳！听着像一家米铺。
? 不署了。
  @heart jing 1
  李白: 这话对。没名没姓的诗，命最长。
小满: 那我写上“贾淳”？
@act libai shake 1.2 &
@cam libai near
李白: 别。写了，后人要查。查来查去，此人生平不详，多可怜。
@prop wb at desk+.75,.47,.8 model=book
@pose xiaoman write
@cam xiaoman hands
@sfx brush
@wait 1500
: 小满想了想，在封面上端端正正写了三个字：无名集。
: 每个字，最后一笔都按得很重。
@codex z_wumingji
@bond xiaoman 3
@quote 李白: 这回不比了。我起一句，你接一句。接不上，我等你。
@novel 天黑以前我们又写了一首。不是斗，是接。他起头，我往下续，续不上来他就等，手指在被面上轻轻打拍子，一点不催。我把这一路捡到的东西都放了进去。写完他说有两处不通，叫我别改。小满问署谁的名字，商量来商量去，谁的也没署。她在封面写了“无名集”三个字，搁下笔吹墨，吹得很小心，腮帮子鼓着，还是那年吹灯的样子。
@pose xiaoman idle

@hold xiaoman lantern
@cam xiaoman mid
@goto xiaoman porch &
@wait 2200
@sfx door
: 小满出去添油，把门带上了。
@cam free
@hold xiaoman none
@prop wb off
-> ch7_phone

## ch7_phone
@time night
@music none
@cam bed near
@goto me bed+-.74,0,.02 now face=libai
@pose player sit
@face libai me
@prop rb at libai/B model=cape
@act libai shiver 1.8 &
: 屋里只剩一盏灯。他把袍子拉紧了些。
@cam libai~me near
李白: 你托我的事，我办了。
我: 什么事？
李白: 忘啦？……忘了就算了。
> 我想了一圈，没想起来。这些天我托过他什么？
@cam libai near
李白: 我也问过你一件事。在黄河边上。
> 会有人记得我吗。
@if flag.c4_remember=='children'
  李白: 你说六七岁的小孩都会背。我当你是喝多了。
@elif flag.c4_remember=='kings'
  李白: 你说，比记得皇帝的人还多。我当你是哄我高兴。
@elif flag.c4_remember=='me'
  李白: 你说就你一个。我说，够凑一桌了。
  我: 那天我少算了几个。
@else
  李白: 你答是答了。我看你是哄我。
@end
@cam me hands
@act me dust 1.6 &
@wait 900
@prop ph at me/R model=phone_off
@wait 700
> 百分之一。也不知道还够不够它醒一回。
@prop ph at me/R model=phone_on
@act me give hold=.45 at=libai &
@cam libai~me hands
: 屏幕亮了。
@cam libai near
@act libai give 1.6 at=me &
李白: 这是什么宝贝？怎么一明一暗的。
我: 快灭了。……你听。
@wait 600
@cam libai~me hands
: 我按了播放。先是一阵桌椅响，有人咳嗽，有人在笑。
@sfx kids_a
孩子们: 床——前——明——月——光——
@cam libai close
: 李白不动了。
孩子们: 疑——是——地——上——霜——
@cam libai~me near
: 有一个孩子总比别人慢半拍，喊得最响。
孩子们: 举——头——
@wait 900
@prop ph at me/R model=phone_off
@cam libai~me hands
@sfx tap
: 屏幕黑了。
@wait 1600
> 一分零七秒，放了十几秒。我一直没舍得听完，现在听不到了。
@cam libai near
李白: ……多少个孩子？
我: 那一屋，三十几个。
李白: 一屋。
我: 有很多屋。所有的屋。
@rest me
@act me give 1.6 at=libai &
@wait 600
@act libai take 1.4 &
@prop ph to libai/R 300 arc=.02
@wait 600
@cam libai hands
@wait 1600
: 过了很久。
@cam libai close
李白: 他们念错了一个字。
@wait 900
李白: 我写的是，“床前[[看月光|z_kanyueguang]]”。
? 是后来的人改的。
  李白: 改它做什么？
  我: 大概是念着顺口。孩子好记。
? 要我去跟他们说吗？
  李白: 三十几个，嗓门那么大。你说得过谁。
? （没有说话）
@act libai recite 2.6 &
: 他嘴唇动了动，把两句放在一起，念了一遍，又念了一遍。
@look libai libai+-1.2,1.6,-.6
@cam libai near
李白: 看月光。明月光。
李白: 我那句里头，有个人在看。
李白: 他们这一句，没有人了。光是月亮。
@wait 1400
@look libai none
@cam libai close
李白|smile: 不过这样也好。
@wait 1200
@prop ph to me/R 400 arc=.04
@act me take 1.2 &
@wait 500
@prop ph off
@set c7_phone
@set c7_kanyueguang
@codex z_kanyueguang
@bond libai 3
@quote 李白: 他们念错了一个字。我写的是，“床前看月光”。……不过这样也好。
@novel 我把手机里最后一点电，给他放了一段录音。是上课的孩子，三十几个，扯着嗓子背他的诗。只放了两句半就灭了。他问多少个孩子，我说一屋，还有很多屋。他低头想了很久，说，他们念错了一个字。
@novel 他写的是“看月光”。一千多年里，不知道是谁，也许不止一个谁，嫌它拗口，顺手改成了“明月光”。我背了三十年，从来不知道是错的。他把两句比了比，说原来那句里有个人在看，现在这句没有人了，光是月亮。我想说点什么。他先说了：“不过这样也好。”
@cam libai~me near
李白: 贾兄，外头有月亮没有？
我: 应该有。雪停了。
@act libai point 1.6 at=libai+-1.2,0,-.6 &
李白: 我这儿看不见，窗子朝得不对。你替我去江边看一眼。
李白: 看仔细些，回来告诉我。
@prop rb off
@pose player idle
@goto me bedside now
@cam free

## ch7_moon
@if !flag.c7_moon
  @cam moon wide
  : 月亮在江心。不太圆，还差一点。
  : 江水一动，它就散成一片碎银子，江水一停，又慢慢拢回来。
  > 一千三百年以后我也看过它。隔着双层玻璃，看过一眼，就去关窗了。
  @call ch7_trial_moon
  @image jiangyue
  @set c7_moon
  @cam me back
  : 矶石上的雪没有人踩过。我站了一会儿，把它从头到尾看仔细。
  @cam free
@else
  : 月亮还在江心。
@end

## ch7_moon_again
: 月亮还在江心。潮水低下去一点，它也跟着低下去一点。

## ch7_got_moon
@set c7_moon
: 月亮在江心，不太圆。江水一动，它就散，一停，又慢慢拢回来。
> 一千三百年以后我也看过它。看过一眼，就去关窗了。

## ch7_lastnight
@cam bed near
@goto me bed+-.74,0,.02 now face=libai
@pose player sit
@face libai me
@prop wj at desk+-.75,.55,.7 model=wjug
@cam libai~me near
李白: 怎么样？
? 不圆，差一点。
  @heart jing 1
  李白: 差一点好。圆了，就只剩下缺了。
? 在江里，一碰就碎，碎了又自己合上。
  @heart qi 1
  李白|smile: 它就那样。从来不长记性。
? 跟庐山那晚一样。
  @heart qing 1
  李白: 庐山那晚没有月亮。只有银河。
  李白|smile: 你看，你也有记错的时候。
@cam desk near
: 案上还有半壶。灯花爆了一下。
@cam libai near
李白: 贾淳，你头一回说你叫什么，我听清楚了。
@cam me near
我: ……什么？
@cam libai close
李白: 你说的是，“假的吧”。
@wait 900
@cam libai~me near
李白: 我看你那个样子，衣裳不对，鞋不对，像个没有名字的人。
李白|smile: 我就送了你一个。
> 三十七年。他一次也没说过。
我: 我一直以为你听错了。
李白: 我耳朵好得很。那么响的瀑布，我都听得见它差一句。
@cam me close
我: 其实我叫{name}。
@cam libai near
@act libai recite 2.4 &
: 他念了一遍，停一停，又念了一遍，像在试平仄。
李白: 也是好名字。可惜，叫顺口了，改不过来了。
@bond libai 2
@quote 李白: 你说的是，“假的吧”。……我看你像个没有名字的人，就送了你一个。
@novel 他说，他一开始就听清楚了。庐山脚下，我说的是“假的吧”，不是什么贾淳。他看我衣裳不对，鞋也不对，一副没人认领的样子，就顺手送了我一个名字。我把真名告诉了他，他念了两遍，说也好，可是改不过来了。这个误会我当笑话笑了一路，原来只有我一个人在误会。
@look libai libai+-1.2,1.2,-.6
@cam libai near
: 他往窗子那边看。窗纸是暗的。
@look libai none
@act libai point 1.4 at=desk &
@cam libai~me mid
李白: 还剩半壶呢。
? 我扶你去江边，去看看它。
  @prop wj off
  @pose player idle
  @set last_night moon
  -> ch7_night_moon
? 不出去了。我守着你。
  @prop wj off
  @pose player idle
  @set last_night bed
  -> ch7_night_bed

## ch7_night_moon
@heart hao 1
@pose libai idle
@goto libai bed+0,0,1.05 now face=me
@goto me bed+0,0,2.1 now face=libai
@cam libai low cut
李白|smile: 你早说呀。我鞋都穿好了。
@cam libai~me mid
: 左右穿反了。
@fade black 900
@if item.xiaoman_lamp
  : 我点上小满给我的那盏小灯，一直没舍得点的那盏。灯上的“{word}”字在雪地上晃。
@end
@goto libai path+0,0,1 now
@goto me libai+.5,0,.1 now
@face libai path+0,0,-6
@face me path+0,0,-6
@prop wj at me/L model=wjug
@goto libai path+.0,0,6 speed=.7 &
@goto me path+.55,0,6 speed=.7 &
@cam libai~me mid cut
@fade clear 900
@wait 2600
: 我们从阳冰窗下过去。他屋里的灯灭了。
: 灭得太快。是听见我们开门，才吹的。
@fade black 700
@rest me
@rest libai
@set c7_atriver
@warp libai river
@warp player river_b
@pose libai sit
@wait 300
@goto me libai+-.8,0,.05 now face=moon
@goto cat river+2.6,0,1.2 now
@pose player sit
@face libai moon
@fade clear 1200
@cam libai~me back
@cam moon low
@act me give 2 at=river+.7,0,.1 &
@cam river+.7,.1,.1 near
@wait 600
@sfx pour
@prop wj to libai+-.1,.2,.4 300 arc=.1
@fx drip river+.7,.2,.1 .4
@wait 900
@prop wj to me+-.35,.1,.2 400 arc=.1
@cam moon low
: 他靠在我肩上走完了那段雪路，轻得像没有。
: 矶石上没有风。月亮就在盏子里。
@cam libai near
李白: 你别说话。它好不容易来一趟。
@wait 1600
? 后来有人说，你是[[下水捞月亮|z_zhuoyue]]去的。
  @heart qi 1
  李白: 谁说的？
  我: 好多人。画成画，编成戏。
  李白: 捞着没有？
  我: 没说。
  李白|laugh: 这个好！比大夫那个好多了！
  李白: 你别去更正。就让他们用这个。
? （跟他一起看月亮，不说话）
  @heart jing 1
  @cam moon low
  : 江水把月亮推过来，又收回去。推过来，又收回去。
  @cam libai near
  李白: 你看它，走了一路，也不嫌累。
  李白: 匡山，长安，白帝城。都是它。我换了那么多地方，它一回也没认错人。
@act libai shiver 1.4 &
@cam libai~me near
李白: 冷了。屋里还有半壶。你去拿来。
我: 兑了水的。
@cam libai near
@act libai wave 1.4 &
李白|smile: 兑了水的也是酒。去吧，我跟它说会儿话。
@prop wj off
@pose player idle
@goto me river_b speed=1.6
@face me libai
@cam libai back
@look libai libai+-3,0,3
@wait 600
: 他背对着我坐着，偏着头，跟江上说着什么。听不清。说一句，停一停。
@act libai nod 1.2 &
: 停的那一会儿，像是真有谁在答他。
@fade black 1800
@look libai none
@set c7_gone
@hide libai
@wait 1600
@fade clear 1600
@cam river near
@goto me river+-1.6,0,-3 now face=river
@prop wj at me/L model=wjug
@cam river mid
@goto me river+-.8,0,-.1 speed=.9
@wait 500
@wait 900
@cam river near
: 石头上搁着那只盏子。缺了口的那一边，转在外头。
@wait 900
: 盏子空了。月光照在里头。
@wait 1400
@goto cat river+1.7,0,.3 now
@pose cat sit
@cam cat mid
: 墨团蹲在旁边，看着水。
@cam moon low
: 水面很平。
@wait 1600
@pose player sit
@face me moon
@cam me near
@act me give 1.6 at=river+.7,0,.1 &
@sfx pour
@wait 1700
@act me drink 2
@wait 600
@act me give 1.6 at=river+.7,0,.1 &
@sfx pour
@wait 1500
: 倒了两回。
@image kongbei
@illus shot
@prop wj off
@pose player idle
@pose cat idle
@novel 他叫我回去拿酒。我知道屋里那半壶是什么成色，他也知道。我还是去了。去的时候走得很慢，回来的时候走得很快。石头上放着那只盏子，缺口朝着江。喝酒的时候把缺口转到外头，就看不出来，这是他二十五岁那年教我的。里头是空的，有一点月光。
@novel 我坐下来，等了一会儿。江上很亮，亮得看得见对岸的树。后来我把带来的酒倒进盏子里，喝了。又倒了一盏，搁在旁边，没有喝。
-> ch7_dawn

## ch7_night_bed
@heart qing 1
李白: 也好。外头冷。
李白: 那你把榻挪一挪，挪到窗子跟前。我不去了，让它自己来。
@goto me bed+0,0,1.05 face=bed
@cam me~libai mid
@act me push 1.8
@sfx creak
@goto me bedside+0,0,-.2 now face=libai
: 我把窗子支开一道缝。外头还没有光过来。
@warp libai bed_lie
@pose libai lie
@cam bed mid
@goto me bed+-.35,0,.95 now face=bed_lie
@pose player sit
@cam me~libai mid cut
李白: 你坐下。跟我说说，你们那儿的夜里，什么样子？
? 很亮。亮得看不见银河。
  @heart jing 1
  李白: 那可惜了。那你们看什么？
  我: 看手里那种会亮的石头。人人都有一块。
  李白: 里头有月亮么？
  我: 有。中秋的时候，人人都往里头装一个。
  李白|smile: 那就行。装得下就行。
? 有人在修一卷旧画，修到很晚。
  @heart qing 1
  李白: 修好了没有？
  我: 还没。都说上头什么也没有。
  李白: 你呢？
  我: 我现在知道有什么了。
? 很吵。你的诗，到处有人念。
  @heart hao 1
  李白: 念错的多不多？
  我: 多。
  李白|smile: 吵就好。别太安静了。
@cam libai~me near
李白: 盏子给我。我拿着，不喝。
@pose libai sit
@goto libai bed+.1,0,-.05 now
@goto me bed+-.72,0,0 now face=libai
@pose player sit
@face libai me
@cam libai~me near cut
@prop cp at me/R model=cup
@cam libai~me hands
@tremble libai .05
@act libai give hold=.45 at=me &
@act me give hold=.45 at=libai &
@wait 1300
@prop cp to libai/R 400 arc=.01
@wait 1200
@rest me
@rest libai
@act libai warm 30 &
: 他两只手捧着，像捧着个会飞的东西。
@cam libai near
李白: 贾兄，你先睡。我替你看着它。
我: 说好了是我守着你。
李白: 那就一块儿守。看谁先困。
@wait 1400
@cam bed near
: 灯油还剩一指深。远处的江，一下，一下。
@cam libai~me mid
@act me sad 8 &
: 他小声在念什么。我听着听着，头低下去了。
@fade black 2200
@prop cp off
@tremble libai none
@rest libai
@rest me
@set c7_gone
@hide libai
@wait 1800
@fade clear 1800
@goto me bed+-.35,0,.95 now face=bed
@cam bedside near
: 灯灭了。屋里却很亮。
: 床前白了一片。
> 我以为是雪飘进来了，伸手去摸。
@wait 1200
@cam me near
@act me reach 2
: 不是雪。
@wait 1600
@cam bedside near
: 窗台上搁着那只盏子。缺了口的那一边，转在外头。
@wait 900
: 盏子空了。月光照在里头。
@goto cat sill now
@pose cat sit
: 墨团蹲在窗台上，一动不动，看着外头。
@pose player idle
@goto me bed+.1,0,1 face=bed
@cam bedside near
@act me push 2 &
@sfx creak
@wait 900
: 我没有叫他。
@image kongbei
@illus shot
@pose player idle
@pose cat idle
@novel 说好一块儿守的，我先睡着了。醒来的时候灯已经灭了，屋里很亮，床前的地上白了一片。我以为是雪飘进来，伸手去摸，地是干的，冷的，什么也没摸着。我才抬起头。
@novel 窗台上放着那只盏子，空的，缺口转在外头。喝酒的时候这么拿着，就看不出它有缺，这是他二十五岁那年教我的。我没有喊人。我把窗子推大了些，好让它照得全一点。他写的是“看”。看的人不看了，月光还在那里。
-> ch7_dawn

## ch7_dawn
@fade paper 1600
@time dawn
@music caishi
@set c7_dawn
@warp player hut
@warp xiaoman river_b
@pose xiaoman kneel
@warp liyangbing desk
@pose liyangbing write
@wait 500
@fade clear 1600
@cam river mid
: 天亮了。雪地上多了一行脚印，从屋里到江边，是小满的。她在洗砚。
@cam desk near
: 李阳冰坐在案前写字，写了很久，没有抬头。
@cam free

## ch7_preface
@if !flag.c7_preface
  @set c7_preface
  @cam desk near
  @goto me desk+-1.2,0,1.75 face=desk
  @pose liyangbing write
  @wait 700
  @pose liyangbing sit
  : 他在给诗集写序。写到“公又疾亟”四个字，笔停在那里，停了很久。
  @cam liyangbing near
  李阳冰: 他把稿子塞给我的时候，说，叔父，你字好，你来写。
  李阳冰: 他从来没夸过我的字。
  @prop xu at desk+-.05,.47,.6 model=sheet
  @cam desk near
  @act liyangbing push 1.4 &
  @wait 500
  @prop xu to desk+-.65,.47,1.0 450 arc=0
  @act me nod 1.2 &
  : 他叫我看有没有错。
  : “当时著述，[[十丧其九|c_shisangqijiu]]，今所存者，皆得之他人焉。”
  @if flag.burned
    > 这篇序我背得出。十丧其九。有一箱去了哪儿，我是知道的。
    李阳冰: 不知都丢在什么地方了。
    我: ……有些，是暖了人的。
    @look liyangbing me
    @cam liyangbing near
    : 他看了看我，没有问。他想了想，也没有把这句写进去。
  @else
    > 这篇序我背得出。所以我知道，小满那几箱，往后也还是会散。
    > 不是今天。今天它们都在屋里，摞得整整齐齐。
  @end
  @look liyangbing none
  @cam liyangbing~me near
  李阳冰: 你姓贾。诗集里要不要提令尊一笔？
  我: 不用。
  李阳冰: 也好。他自己的事，都写在诗里了。
  @pose liyangbing write
  @prop xu off
  @heart jing 1
  @cam free
@else
  : 他在抄清稿。每一个“太白”，都写得比别的字慢。
@end

## ch7_cup
: 盏子还在那儿。我没有收。
> 有些东西，放在原处就是最好的修法。

## ch7_final
@warp player river_c
@face player xiaoman
@goto me xiaoman+1.5,0,-.3 now face=xiaoman
@pose xiaoman kneel
@prop ys at xiaoman+0,.04,.55 model=inkstone
@act xiaoman wipe 3 &
@cam xiaoman side
@fx ink xiaoman+0,0,.7 .5
@cam river mid
: 小满蹲在水边洗砚台。墨化进江里，一缕一缕，走得很慢。
@rest xiaoman
@look xiaoman me
@cam xiaoman near
小满: 师父。
: 她没有哭。眼睛是肿的，已经洗过脸了。
@goto me xiaoman+.95,0,0
@pose player kneel
@cam xiaoman~me near
小满: 我问过先生，你诗里写了那么多人。写汪伦送你，写岑夫子、丹丘生。
小满: 怎么没有我师父？
我: 他怎么说？
@cam xiaoman close
小满: 他笑。他说，“别信诗里写的。”
@wait 900
@prop ys to xiaoman/L 300 arc=.04
@act xiaoman shake 1.2 &
@cam xiaoman hands
@fx drip xiaoman/L .6
@wait 700
@look xiaoman none
@cam xiaoman near
小满: 收回来的诗，拢共还不到一成。
小满: 余下的，在谁家墙上，在哪个和尚的柜子里，在谁肚子里。
小满: 我打算一处一处去问。
@cam xiaoman~me near
我: 要走多少年？
小满: 走不动了，就不走了。
@cam xiaoman hands
@act xiaoman wipe 2.2
@act xiaoman wipe 2 &
@cam xiaoman near
小满: 师父，我算过。两个人问，能快一半。
小满: ……我就是说说。
@cam me near
> 我修了十年别人剩下的东西。每回都晚到一千年。
> 这一回，我来得及。哪几首会丢，天底下只有我知道。
@pose player idle
@goto cat xiaoman+2.6,0,2 &
@cam river mid
: 纸边从江对岸涌过来了，很轻，不催人。墨团走到白色的边上，坐下来。
@prop wb at xiaoman+.6,.06,.1 model=book
@cam wb near
@sfx paper
: 有风翻开《无名集》的末一页。那一页是空的。
@cam xiaoman~me mid
? 接过砚台，留下来。
  @prop wb off
  @set final stay
  -> ch7_stay
? 跟墨团走，回去。
  @prop wb off
  @set final return
  -> ch7_return
? 再站一会儿。
  @cam me back
  : 她没有催。江水从她脚边过去，带着一点墨色。
  @prop wb off
  @prop ys off
  @pose xiaoman idle
  @cam free

## ch7_stay
@heart qing 2
@bond xiaoman 10
@pose player idle
@goto me xiaoman d=.9
@act me beckon 1.2 &
@cam xiaoman~me near
我: 砚台给我。你洗得不干净。
小满: ……哪儿不干净？
我: 池子边上。宿墨不去掉，过几天就臭。
@cam xiaoman~me hands
@prop ys at xiaoman/L model=inkstone
@act xiaoman give 1.6 at=me &
@wait 650
@act me take 1.4 &
@prop ys to me/R 300 arc=.03
@wait 700
@pose player kneel
@face me river_c+0,0,3
@cam me side
@act me dust 1.2
@prop ys to me+0,.05,.45 300 arc=.02
@act me wipe 3 &
@fx ink me+0,0,.6 .5
: 水真冷。
@cam xiaoman~me near
小满: 师父，你那边，没有人等你吗？
? 有一盏灯，忘了关。
  小满: 那怎么办？
  我: 会有人替我关的。
? 有几个。我想想怎么跟他们说。
  小满: 那么远，怎么说？
  我: 我刚教过你。
@goto cat xiaoman+2.4,0,1.8 now face=me
@pose cat sit
@cam cat mid
@wait 900
: 墨团在白纸边上坐了一会儿，站起来。
@pose cat idle
@prop ys to me+.45,.05,.35 300 arc=.02
@goto cat ys
@pose cat sleep
@cam cat near
@cam xiaoman near
@act xiaoman startle .8 &
小满|laugh: 哎呀！刚洗的！
@cam river mid
: 纸边停在江心，没有再往前。过了一阵，慢慢退回去了。
@illus shot
@novel 我没有走。说不上是怎么决定的，看见她砚台没洗干净，手就先伸过去了。我这双手修了十年旧东西，头一回赶在它们还新的时候碰上。她问我那边有没有人等，我说有盏灯忘了关。白色在江心停着，像一扇没关严的门，风来了，一点一点合上。
@novel 开春我们往宣城去。箱子两个人抬，确实快一些。她走在前头，走几步就回头看一看，看了一路。后来我问她看什么，她说：“看师父会不会老。”那年冬天，我在鬓角拔下一根白的，拿给她看。她高兴了一整天。
@fade paper 2000
@chapter ch8

## ch7_return
@heart jing 1
@prop ys off
@pose player idle
@goto me xiaoman d=1.1
@cam xiaoman~me near
我: 小满，我得回去。
@cam xiaoman near
小满: 我知道。
? 有样东西在等人修。我不揭开它，就什么都没有了。
  小满: 那你快去。纸不等人。
? 你一个人，行不行？
  小满|smile: 师父，我一个人行了二十年了。
@pose xiaoman idle
@cam xiaoman hands
@act xiaoman wipe 1.2
@prop jr at xiaoman/R model=scroll scale=.6
@act xiaoman think 2 &
@wait 1500
@act xiaoman dust 1.2 &
@wait 600
@prop jr off
@cam xiaoman near
小满: 还没写好。写好了，我想办法给你。
@bond xiaoman 5
小满: 我不送了。送人的诗我抄得太多，没一首管用。
@goto xiaoman river_c+-1.2,0,-4.5 &
@wait 300
@cam river_c+-1.2,1.1,-4.5 over
@wait 2900
@face xiaoman me
: 她走出去几步，又回过头来，很大声地说：
@cam xiaoman mid
@act xiaoman wave 2 &
小满: 师父！{word}字，我一天也没写错过！
@wait 800
@goto cat me+-.6,0,1.1
@fx ink cat 1
@hide cat
@sfx splash
@cam me back
@wait 500
@act me cheer 1.6 &
@act xiaoman cheer 1.8 &
: 白色漫过矶石，漫过那只空盏子，漫到我脚边。
@illus shot
@novel 我跟她说我得回去。那卷东西还摊在桌上，命纸才揭了一半，我要是不在，谁来揭它呢。她说知道，说纸不等人。她站在江边，背后是雪，手冻得通红，举着一块洗了一半的砚台。我想把这一幕记清楚，偏偏那时候眼睛不大好使。
@novel 纸涌上来的时候一点声音也没有。她喊了一句什么，喊得很响，是夸自己字写得好。我来不及回话，朝她比了个大拇指。她不懂这是什么意思，也举起手，照着样子，朝我比了一个。
@fade paper 2000
@if bond.libai>=50 && bond.dufu>=50 && bond.wangwei>=50 && bond.xiaoman>=50 && flag.one_more_day && flag.silence=='mediated' && !flag.burned && count.images>=28
  -> ch7_to_banquet
@end
@chapter ch8

## ch7_to_banquet
// 画面此时停在“纸白”。节点结束后引擎刷新在场人物，再由 banquet_f 的 auto 热点进入 ch7_banquet
@set banquet
@time night
@weather none
@music ending
@warp player banquet_f

## ch7_banquet
@time night
@wait 1200
@fade clear 2400
@cam banquet wide
: 白纸没有把我送回去。
: 白纸中间有一张长桌，桌上全是月光。没有江，没有屋子，没有年份。
> 这一段，哪本书上都没有。
: 桌边坐满了人。年纪都对不上，人一个不少。
@cam banquet mid
@act hezhizhang beckon 1.8 &
贺知章: 来了来了！就等你，酒都不好意思倒！
@cam dufu mid
@act dufu pat 1.4 at=banquet &
杜甫: 贾兄，坐这边。这张凳子不晃，我试过了。
@hold xiaoman lantern
@cam xiaoman mid
小满: 灯钱算我的。今晚一共点了……算了，数不清，都是师父一路捡来的。
@act xiaoman think 1.6 &
: 她十岁，脚够不着地。
@hold xiaoman none
: 桌子那一头，两个人并排坐着。中间隔了一只杯子的距离。
: 谁也没有看谁。
@goto me banquet_f+-1.9,0,.1 now face=banquet_a
@cam banquet_a near cut
@wait 1800
王维: 那晚的笛子，第三段快了半拍。
@wait 1600
李白: 听出来了。你的琴等了我。
@wait 1800
@prop fl at wangwei/R model=flute
@act wangwei dust 1.4 &
@wait 900
@act wangwei give 1.5 at=banquet+.05,0,-.3 &
@wait 550
@prop fl to banquet+.05,.8,-.14 450 arc=.04
@sfx tap
@wait 400
王维: 墙头上拾的。
李白: 这些年，吹熟了没有？
王维: 没有。
@prop pt at banquet+.75,.78,-.35 model=teapot
@act wangwei reach 1.2 &
@wait 450
@prop pt to wangwei/R 260 arc=.03
@wait 300
@act wangwei give 1.8 at=banquet+0,0,-.3 &
@wait 650
@sfx pour
@fx drip banquet+0,.95,-.3 .4
@wait 900
@prop pt to banquet+.75,.78,-.35 400 arc=.04
: 倒得刚刚好，一滴也没有洒。
@cam hezhizhang near
@act hezhizhang startle 1 &
贺知章|surprise: 你们两个认得？
@cam banquet_a near
李白: 不认得。
王维: 今日初见。
@act libai give hold=.45 at=banquet+0,0,-.3 &
@act wangwei give hold=.45 at=banquet+0,0,-.3 &
@wait 1500
@rest libai
@rest wangwei
@wait 500
@face libai wangwei
@face wangwei libai
@act libai give 1.4 at=wangwei &
李白|laugh: 你先！
王维|smile: ……年长者先。
李白: 我们俩同岁！
王维: 所以我说了，等于没说。
> 有人笑了一声，很短。是王维。
@sfx echo
: 白纸很深的地方，有人在喊：摩诘兄——！它往那边跑啦——！
王维: 不必等他。
@cam banquet mid
杜甫: 太白兄。
@hold dufu cup
@act dufu toast hold=.4 &
@face libai dufu
@cam libai near
@wait 500
@cam dufu near
: 杜甫手里的酒太满，不敢动。
@cam libai near
李白: 石门那回，我——
@rest dufu
@cam dufu near
杜甫: 我知道。
李白: 你知道什么？
@cam dufu close
杜甫: 背挺得那么直。
@wait 1400
@cam libai near
李白|laugh: ……瘦了，你。
杜甫: 是。
李白|smile: 又是写诗写的。
杜甫|laugh: ……是。
@act libai beckon 1.4 &
@cam banquet mid
李白: 坐过来。坐近点。说好的，一樽酒，细论文。
@prop stl at banquet_a+-.95,0,0 model=stool scale=1.3
@goto dufu banquet_a+-.95,.44,0 now face=banquet_a+-.95,0,1
@pose dufu sit
@cam libai~dufu near cut
@hold dufu none
@act dufu drink 3.4
: 喝了很久，杯子早就空了。
杜甫: 对了，贾兄，你鞋带。
@cam me low
@act me pickup 1.8 &
@wait 800
: 这一回，是真的散了。
@cam hezhizhang near
贺知章: 今晚谁会账？老夫出来得急……
@act xiaoman point 1.4 at=hezhizhang &
@cam xiaoman near
小满: 您又没带钱！
@prop tt at hezhizhang/R model=turtle scale=1.3
@cam banquet+2.55,.8,-.35 near
@act hezhizhang give 1.4 at=banquet+2.55,0,0 &
@wait 500
@prop tt to banquet+2.45,.79,-.28 260 arc=.12
@sfx clink
@wait 500
@cam banquet wide
@act libai laugh 2.4 &
@act hezhizhang laugh 2.4 &
@act xiaoman laugh 2.2 &
@act wangwei nod 1.6 &
@act dufu point 2.6 at=xiaoman &
: 杜甫在数有几个人，好分菜。
? 这是真的吗？
  李白: 贾兄，你又来了。三十七年，见面还是这一句。
  王维: 纸上没有写不是。
? （倒满自己的杯子）
  @prop pt to me/R 400 arc=.2
  @act me give 1.6 at=banquet &
  @wait 600
  @sfx pour
  @fx drip banquet+.1,.95,.36 .4
  @wait 800
  @prop pt to banquet+.42,.78,.1 400 arc=.1
  @heart hao 1
  杜甫: 慢些喝。今晚长。
? （数一数，人齐了没有）
  @heart qing 1
  @prop stc at banquet_d+.75,0,0 model=stool
  @goto cat banquet_d+.75,.33,0 now face=banquet
  @pose cat sit
  @cam cat mid
  : 一个，两个，三个。都在。连猫也在，占了一张凳子。
@cam xiaoman near
@act xiaoman pat 1.4 at=me &
小满: 师父，坐呀。给你留着呢。
@goto me banquet_f+0,.44,.65 now face=banquet
@pose player sit
@cam banquet mid cut
: 月光铺在桌上，每只杯子里都有一个。没有谁的影子落单。
@cam banquet wide
@cam libai~dufu near
@prop led at dufu/L model=ledger
@act dufu pickup 1.2 &
@wait 700
@act dufu write 3 &
@wait 900
: 杜甫摸出本子，舔了舔笔。
@act libai give hold=.45 at=dufu &
@cam libai~dufu hands
@wait 1200
@rest dufu
@cam dufu near
杜甫: ……又是白来的？
@rest libai
@cam libai near
李白|smile: 白来的。
@cam banquet+-1.5,.25,-.35 near
@act dufu pickup 1.8 &
@wait 800
@prop led to banquet+-1.5,.03,-.38 450 arc=.03
@sfx tap
@wait 500
: 他把本子垫在了那条晃的桌腿底下。
@cam banquet wide
@bond libai 5
@bond wangwei 5
@bond dufu 5
@bond xiaoman 5
@wait 1800
@illus shot
@quote 王维: 那晚的笛子，第三段快了半拍。
@quote 李白: 听出来了。你的琴等了我。
@novel 白纸没有直接送我回去。它在半路上停了一下，停的地方摆着一张长桌。李白和王维坐在一起。这件事史书上没有，诗里也没有，后世的人找了一千多年，连一句客套话都没有找着。我坐在桌子这一头，亲耳听见他们的第一句话，说的是一支笛子快了半拍。
@novel 杜甫把菜分得很匀，每个人碗里都是三块肉，自己两块。贺老又把金龟押上了。小满的脚够不着地，晃来晃去，踢了我好几下。那一晚没有人写诗，也没有人记账。所以这件事没有凭据，只有我一个人作证。外婆说过，诗是有人在场的证据。我在场。
@set gongyue
@fade paper 2600
@chapter ch8

// ---------- 闯关：捞月（modes/moon_boat.js） ----------
## ch7_trial_moon
@if !flag.c7_trial_moon
@set c7_trial_moon
: 矶石底下拴着一条小船，桨横在船里，没有人。
? 解开绳子，划到江心去
  @mode moon_boat
  @cam moon wide
  @if result=='win'
    : 我把船拴回去。手是干的，袖子湿了一截。
  @else
    : 我划出去几丈，又回来了。月亮还在原处。
  @end
? 就站在这儿看
  : 船在水上轻轻碰着石头，一下，一下。
@end
