// 外传 · 雁门太守行（李贺）。ym_ 开头的只在这一趟里用；x_ 开头的一直记着。

## ym_start
@time day
@ride lihe ym_lv
@cam start wide
@fade clear 1500
: 天很黑，可是没有下雨。云全压在东边那座小城上。
@image x_heiyun
@wait 900
@sfx paper
: 一张纸条飘过来，贴在我脸上。
@act me reach 1.2
@prop ym_tie at me/R model=x_tiaoren
> 上头写着：天上掉下来一个人。
> 底下还画了一个，脚朝上。
@wait 700
@cam he0 near
: 前头有匹驴，瘦得能数。驴背上那个人也差不多，手里的笔还没有收。
@cam lihe~me mid
? 这张是你的
  : 我把纸条举起来。他没有回头。
  李贺: 扔了的，不是我的。
? 我是走过来的，不是掉下来的
  李贺: 走过来的，脸上没有土。
  : 我摸了一把。没有土。
@prop ym_tie off
@cam batong mid
: 路边坐着个孩子，抱着一只脚，怀里还有一只破口袋。
巴童: 你会跑吗？
我: 会。
巴童: 那给你。
@prop ym_bag at batong/R model=x_nang scale=.9
@act batong give 1.2
@prop ym_bag to me/R 700 arc=.2
@prop ym_bag off
: 口袋是锦的。早先是。
@codex x_ym_nang
巴童: 他想到一句，写了就往后扔。我在后头接。
我: 他不回头？
巴童: 从来不回头。我扭了脚，喊了他三声，他写了三张。
@wait 500
? 口袋底下有个窟窿
  巴童: 有。你跑快了，它漏。你捏住它，你又跑不快。
  我: 怎么不补？
  巴童: 他说，漏掉的，都是该漏的。
? 他要是掉下来呢
  巴童: 那你接他。他比口袋轻。
@codex x_ym_he
@cam lihe near
: 他看着那座城。城很小。云很大。
李贺: 走。
: 他是跟驴说的。
@novel 我刚站稳，脸上就贴了一张纸条，上头写着，天上掉下来一个人，底下还画了一个，脚朝上。写的人骑在一匹瘦驴上，头也不回。他的书童扭了脚，把口袋塞给我，说他写一张扔一张，你在后头接。口袋底下有个窟窿。
-> ym_jie_n

## ym_jie_n
@mode x_ym_jie
@ride lihe none
@set ym_jie true
@time dusk
@api mise
@warp me gate
@cam gate wide
: 到了。一道篱笆，一棵柿子树，三间草屋。
@if flag.ym_n>=11
  巴童: 你比我强。你别跟他说。
@elif flag.ym_n>=6
  巴童: 还行。我头一天，就接着两张。
@else
  巴童: 这口袋，今天轻。
@end
: 巴童是抄近路回来的。单脚跳，也比驴快。
@cam free
@novel 他看见什么就写什么。城墙上压着黑云，他写一张。一竿子鱼晒出金光，他写一张。孩子吹牛角叫牛，酒家的旗子湿了卷上去一半，村口的鼓潮了敲不响，都是一张。我在后头跑，跑快了口袋漏，捏住了又跑不快。快和稳，只能要一样。

## ym_men
@set ym_men true
@warp me men_me
@prop ym_bag at me/L model=x_nang scale=.9
@warp limu men_mu
@warp lihe men_he
@cam men_mu wide
: 院里站着他母亲。她先看人，再看驴，再看我背上的口袋。
李母: 又一个。
> 我不知道她说的是人，还是口袋。
@goto limu men_me now
@face limu me
@act limu take 1.2
@prop ym_bag to limu/L 600 arc=.15
@cam limu near
: 她把口袋接过去，翻过来，抖。
@sfx paper
@api sa 1
: 纸条落了一地。她蹲下去，一张一张数。
李母: ……十七，十八，十九。
@wait 700
李母: {f:ym_zhang}张。
@cam limu~lihe mid
@if flag.ym_n>=6
  李母: 昨天才二十四。
  李贺: 昨天没有云。
@else
  李母: 昨天二十四。
  李贺: 昨天没有漏。
@end
李母: 你是要把心呕出来，才算完。
: 她说得很平，像在说米不够了。
@codex x_ym_ou
@wait 600
李贺: 有吃的吗？
李母: 有。先吃，再呕。
@cam jar wide
: 屋里有只罐子。她数一张，往里放一颗豆子。
? 问她放豆子做什么
  李母: 我不识字。我就数得清。
  李母: 他一年写了多少，我不知道写的什么，我知道有多沉。
? 帮她捡
  @act me pickup 1.4
  : 我捡起一张，看了一眼，写的是“欠酒钱三十”。
  李母: 这张写的什么？
  我: ……写得很实在。
  : 她也放了一颗豆子。
@api sa 0
@prop ym_bag off
@novel 他母亲不识字。她把口袋翻过来抖，一张一张数，数一张往罐子里放一颗豆子。她说你是要把心呕出来才算完，说完就去盛饭了。后来这句话传了一千多年，人人都当是心疼。那天我在旁边，听着更像是在报数。
-> ym_ye

## ym_ye
@fade black 700
@time night
@set ym_ye true
@api mise
@warp me desk
@warp lihe desk_he
@warp limu desk_mu
@cam desk wide
@fade clear 1100
: 吃过饭，他把纸条全摊在案上。
@cam desk near hold
李贺: 你挑。
我: 挑什么？
李贺: 挑两张不挨着的。
我: 不挨着的，怎么放一块？
李贺: 挨着的，还用我放？
@mode x_ym_cou
@warp me desk
@cam lihe mid
@codex x_ym_batong
@if flag.ym_ba
  @road x_yanmen_ba
  : 灶台后头有人打了个喷嚏。
@end
@if flag.ym_cuo>=4
  李贺: 你挑得真偏。
  李贺: 我喜欢。
@end
@wait 600
@api an 1
@cam desk_f near
: 第二联当中缺一个字。那张纸洇了，黑乎乎一团。
李贺: 这个字，你认认。
我: 你自己写的。
李贺: 所以我不认得。
@wait 500
: 甲光向什么，金鳞开。不是日，就是月。
? 日
  @set x_yanmen_zi 'ri'
  @set ym_ri 'ri'
  李贺: 黑云压着，哪来的日头？
  我: 有一道缝。全照在鱼身上了。
  @wait 700
  @cam lihe mid
  李贺|smile: 那是鱼的命好。
  @road x_yanmen_ri
? 月
  @set x_yanmen_zi 'yue'
  @set ym_ri 'yue'
  李贺: 看见鱼的时候，是过午。
  我: 诗里是夜里。底下就是夜了。
  @wait 700
  @cam lihe mid
  李贺|smile: 那我得让他们打到天黑。
  @road x_yanmen_yue
@cam desk_f near
@sfx brush
@api an 2
: 他蘸了笔，把那一团描实了。描得很黑，再也看不出原来是什么。
> 往后一千年，有人为这个字吵架。别问我。
@codex x_ym_riyue
@wait 500
@cam lihe mid
李贺: 还差两句。
: 桌上没有他要的了。他抬头看了一会儿灯。
@act lihe write 3
@sfx brush
@wait 1500
: 他写了一张，照老样子，往后一扔。
@sfx paper
@api an 0
: 这回后头没有人。
@cam limu mid
: 他母亲从地上捡起来，放在案上。
@api an 3
@wait 900
@cam desk wide
@warp lihe desk_sit
@pose lihe sad_sit
: 他坐下，头一低，就睡着了。笔还在手里。
@novel 夜里他叫我挑两张不挨着的纸条，我挑，他写。原来那首打仗的诗，是一条赶集的路。云是县城上的，金鳞是鱼，角是叫牛的。他没去过雁门，也没上过阵。有个字洇了，他自己也不认得，是我认的。我现在有点后悔认得那么快。
-> ym_deng

## ym_deng
@set ym_deng true
@warp limu mu_jar
@face limu jar_f
@cam free
@mode x_ym_deng
@if flag.ym_dou
  @road x_yanmen_dou
  > 我没有数。我听见的，大概是昨天那二十四张。
@end
-> ym_wen

## ym_wen
@goto me desk now
@goto limu desk_mu
@face limu me
@api an 3
@prop ym_bag at desk+.35,0,.95 model=x_nang scale=.9
@cam desk_f near
: 她把补好的口袋放下，拿起了案上那一张。
@api an 0
@prop ym_tiao at limu/R model=x_tiao
@cam limu~me mid
李母: 这张，写的什么？
: 是他最后写的那张。“提携玉龙为君死。”
> 七个字。她不识字，可是她数过。
@cg x_ym_deng still 9000
? 照着念
  @set ym_wen 'nian'
  @set x_yanmen_wen 'nian'
  我: 提携玉龙，为君死。
  @wait 1300
  李母: 哪个君？
  @wait 900
  我: ……还没有。
  @wait 1100
  李母: 还没有，就先死了。
  @road x_yanmen_nian
? 上头有一条龙
  @set ym_wen 'long'
  @set x_yanmen_wen 'long'
  李母: 他属马。
  我: 诗里的龙。
  : 她拿手指头，在纸上一个一个点过去。点了七下。
  李母: 七个字，就一条龙？
  @wait 900
  我: ……龙大。
  李母: 你扯谎，还不如他。
  @road x_yanmen_long
? 您问他吧
  @set ym_wen 'ta'
  @set x_yanmen_wen 'ta'
  李母: 问过。
  李母: 他说，打仗的。我说，谁打仗？他说，没有谁。
  @wait 900
  李母: 没有谁，那死的是谁？
  @road x_yanmen_ta
? 他后来，还说过另一句 {if again}
  @set ym_wen 'hou'
  @set x_yanmen_wen 'hou'
  李母: 哪一句？
  我: 他说，母亲老了，又病着。我不愿意去。
  @wait 1300
  李母: 去哪儿？
  : 我没有答。
  @wait 1100
  李母: 什么时候说的？
  我: 还没说。
  @wait 1100
  @codex x_ym_bailou
  @road x_yanmen_hou
@cg none
@wait 800
@prop ym_tiao off
@cam limu near
: 她把纸条折了一下，又折了一下，折到比豆子大不了多少。
@if flag.ym_wen=='long'
  李母: 龙我收着。
@else
  李母: 睡吧。
@end
@fade black 900
@if flag.ym_wen=='nian'
  @novel 她问我那张写的什么。我照着念了，为君死。她问哪个君，我说还没有。她说，还没有，就先死了。这首诗后来有几百个人作注，没有一个人问得比她早。
@elif flag.ym_wen=='long'
  @novel 她问我那张写的什么。我说上头有一条龙。她拿指头点了七下，问我，七个字就一条龙？我说龙大。她说我扯谎还不如她儿子。她儿子躺在旁边，手里捏着笔，一动不动，我怀疑他醒着。
@elif flag.ym_wen=='hou'
  @novel 我没有念那一句，说了另一句。他说母亲老了，病了，他不愿意去。她问去哪儿，我没有答。她问什么时候说的，我说还没说。她就把那张纸折起来了。她没有再问，我也没有再多嘴。我来的时候本来就不该带着这一句。
@else
  @novel 我叫她去问他。她说问过，他说是打仗的，她问谁打仗，他说没有谁。她说，没有谁，那死的是谁。我看了看桌上那个趴着的人，觉得这话还是得由她去问。
@end
-> ym_zao

## ym_zao
@time dawn
@set ym_zao true
@api mise
@warp me bed_me
@cam mu_pot near
@fade clear 1200
@sfx rooster
: 天亮了。她在灶前头，背对着我们。
@warp lihe desk_he
@pose lihe idle
@cam lihe mid
: 他把几张纸接成一卷，抄好了七句。抄到第八句，停了。
@act lihe reach 1.5
: 他掀起砚台，看了看底下。掀起灯，看了看底下。
@wait 900
李贺: 少一张。
@cam limu near
: 灶前头那个背影，搅了一下锅。只搅了一下。
@cam lihe~me mid
? 是我弄丢的
  @set ym_huang true
  李贺: 漏的吧。口袋底下有个窟窿。
  @cam desk_f near
  : 口袋就在他手边。窟窿补上了，针脚很密。
  @wait 900
  @cam lihe mid
  : 他用拇指摸了摸那块补丁。
  李贺: 那就是补以前漏的。
? 不说话，看了灶前头一眼
  : 他也看了一眼。
  @wait 1100
  李贺: 粥糊了。
  李母: 没糊。
  @wait 700
  李贺: 那就是我记错了。本来就是七句。
@cam desk_f near
: 他把卷子末尾空了一行，卷起来，系好。
李贺: 陪我去趟洛阳。
我: 找谁？
李贺: 韩愈。
李贺: 前头投了六家。都收了，没有下文。
我: 兴许是还没看。
李贺: 有一家看了。拿去盖酱菜坛子，大小正好。
@novel 早上那张纸不见了。他掀了砚台，掀了灯，没有问人。他母亲在灶前头搅锅，也没有回头。口袋上的窟窿已经补好了，补得很密，谁看了都知道不会再漏。他说，那就是补以前漏的。这一家人说话，都是这么说的。
-> ym_luo

## ym_luo
@fade paper 900
@prop ym_bag off
@time dusk
@set ym_luo true
@api mise
@api luoyang 1
@warp me h_gate
@cam h_gate wide
@fade clear 1200
: 第三天傍晚。洛阳，韩愈家。门开着半扇。
@goto lihe h_he now
@face lihe menfang
@cam menfang~lihe mid
门房: 投卷子的？放那儿。
: 他拿下巴指了指墙根。
@cam h_heap near
: 墙根有一堆卷子。凳子短了一条腿，底下垫着两卷，高矮正合适。
门房: 姓什么，叫什么，父亲名讳。
李贺: 李贺。父亲名晋肃。
@cam menfang near
: 门房舔了舔笔。
门房: 晋肃。晋……进……
@wait 900
门房: 没事。念着顺嘴。
@codex x_ym_hui
@cam lihe near
: 李贺没有把卷子放下。他看着凳子腿。
@wait 900
: 外头有车马声。韩愈送客回来了，一边走一边解带子。
@show hanyu h_gate
@goto hanyu h_yard
@cam h_yard wide
韩愈: 谁也别跟我说话。我说了一天了。
@cam hanyu~me mid
: 他从我跟前走过去，又退回来一步。
@face hanyu me
韩愈: 我们见过？
@if flag.x_tuiqiao_done
  > 见过。在长安，他骑着马，我牵着一匹驴，撞的。
@end
我: 还没有。
韩愈: 那你手上这道印子，像是牵过什么。
@if flag.x_tuiqiao_done
  我: 驴。以后牵的。
@else
  我: 驴。这两天的事。
@end
@wait 900
韩愈: 我太困了，听不懂。
? 把卷子从李贺手里拿过来，递上去
  @act me take 1.2
  : 我伸手一抽。他攥得很紧。攥了一下，松开了。
? 等李贺自己开口
  @wait 1700
  : 李贺不开口。他把卷子往我怀里一塞，转过去看竹子。
韩愈: 你是哪个门里的？算了。进来，替我拿着，我就看一眼。
> 我就这么当了一回门人。
@fade black 700
@set ym_nei true
@api mise
@warp hanyu h_han
@pose hanyu sit
@warp me h_in
@cam h_han wide
@fade clear 900
: 他坐在榻上，带子已经解了，搭在膝盖上。
韩愈: 你放。我看。我要是闭上眼睛，那是在想。
@novel 门房问父亲名讳，写的时候在嘴里念了两遍，晋，进，说念着顺嘴。没有人当回事。韩愈送客回来，困得站不住，看了我半天，问我们见过没有。我说还没有。我替他展卷子，他一边看一边解带子，那意思是，看完这一眼就睡。
-> ym_zhan_n

## ym_zhan_n
@mode x_ym_zhan
@warp hanyu h_han
@pose hanyu sit
@warp me h_in
@warp lihe h_zhu
@pose lihe idle
@cam h_han near
: 他睁着眼睛。两只都睁着。
@if flag.ym_ri=='yue'
  韩愈: 黑云底下，哪来的月亮？
  我: 打到天黑，就出来了。
@else
  韩愈: 黑云底下，哪来的日头？
  我: 有一道缝。
@end
韩愈: 你去过？
我: 我接过。
@wait 900
@cam hanyu~me mid
韩愈: 底下呢？
我: 没了。
韩愈: 鼓都敲不响了，他停在这儿？
@wait 1100
@cam h_yard wide
: 院子里有人开口。声音不大，背对着我们，像是跟竹子说的。
@act lihe recite 3
李贺: 报君黄金台上意，
@wait 700
李贺: 提携玉龙为君死。
@wait 2000
@cam h_han near
@cg x_ym_dai push 8000
: 韩愈低头找带子。找着了，往身上系。
@warp hanyu h_stand
@pose hanyu idle
: 系错了一个孔。他没有管。
韩愈: 请。
@cg none
@poem x_yanmen
@codex x_ym_jiedai
@codex x_ym_nian
@wait 900
@goto lihe h_in
@goto me h_side now
@face hanyu lihe
@cam hanyu~lihe mid
韩愈: 多大了？
李贺: 十九。
韩愈: 易水，黄金台，雁门。这三处不挨着。
李贺: 嗯。
韩愈: 你去过哪一处？
李贺: 福昌县城。
@codex x_ym_di
@wait 1100
@cam hanyu near
韩愈: 为君死。哪个君？
@wait 1100
@cam lihe near
李贺: 还没有。
@if flag.ym_wen=='nian'
  > 这句话，他母亲前天夜里问过了。
@end
@wait 1000
@cam hanyu~lihe mid
韩愈|laugh: 谢恩的话，先写好了。
韩愈: 去考进士。考上了，就有了。
@if flag.x_tuiqiao_done
  > 他这个人，见谁都劝人去考。
@end
@cam menfang near
: 门口，门房把那本簿子合上，嘴里又念了一遍。
门房: 晋……进……
? 他父亲的名字，有人会拿来说事
  @set ym_shuo true
  @cam hanyu near
  韩愈: 说什么事？
  我: 父亲叫晋肃，儿子就不能考进士。
  @wait 1000
  韩愈: 那父亲要是叫仁，儿子就不能做人了？
  : 他自己愣了一下，回头找笔。
  韩愈: 这句别丢。
  @road x_yanmen_hui
? 没有说
  > 我一个外人。说了，也不见得有人听。
@cam h_out wide
: 灯点上了。韩愈叫人拿酒，又叫人别拿酒，拿饭。
李贺: 你先回去吧。驴认得路。
李贺: 跟我母亲说，吃了。两碗。
我: 你一口还没动。
李贺: 这就动。
@if flag.ym_shuo
  @novel 我多了一句嘴，说有人会拿他父亲的名字说事。韩愈说，那父亲叫仁，儿子就不能做人了？说完回头找笔。后来他真写了一篇，写得很有道理。有道理，也没有用上。这个我没有告诉他们。那天晚上饭是热的。
@else
  @novel 韩愈看到第七句，底下是空的。李贺在院子里背对着我们，把后两句念出来了。韩愈把带子又系上，系错了一个孔，说，请。他问哪个君，李贺说还没有。门房在门口把那个名字又念了一遍。我听见了，没有说。那天晚上饭是热的。
@end
-> ym_hui

## ym_hui
@fade paper 900
@time late
@set ym_hui true
@api luoyang 0
@api mise
@warp me he_men
@prop ym_bag at me/L model=x_nang scale=.9
@cam gate wide
@fade clear 1300
: 又过了两天。驴走在前头，我跟着。口袋背在我身上，一张也没有。
@goto limu back_mu now
@face limu me
@cam limu~me mid
: 她先看驴。再看驴后头。再看我。
李母: 他呢？
我: 韩愈留他。
@wait 900
: 她把口袋接过去，翻过来，抖了抖。
@act limu take 1.3
@prop ym_bag to limu/L 600 arc=.15
@sfx swish
@wait 1100
: 什么也没有掉下来。她又抖了一下。
@wait 1300
李母: 两天，一张也没有？
我: 他在说话。
李母: 跟人说？
我: 跟人说。
@wait 1100
李母: 他吃了没有？
? 两碗
  : 她点了点头。
  李母: 那是他叫你说的。他从来不吃两碗。
? 他叫我说，两碗
  : 她点了点头。
  李母|smile: 那就是一碗。一碗也行。
@prop ym_bag off
@goto limu mu_jar
@goto me jar
@cam jar near
: 她走到罐子跟前。罐子满了，只差一点。
李母: 今天没有放的。
@wait 1100
@cam jar wide
: 她把罐子抱起来，走到灶前头，全倒进了锅里。
@api daodou
@wait 1300
我: 这不是数……
李母: 数到头了。煮了吧。放久了生虫。
@codex x_ym_dou
@wait 800
@cam jar near
: 罐子底下剩了两个小纸团。她先打开了一个。
@if flag.ym_wen=='nian'
  李母: 这张我留着。
  李母: 等有了那个君，叫他自己来拿。
@elif flag.ym_wen=='long'
  李母: 龙在这儿。
  : 她又点了一遍。还是七下。
@elif flag.ym_wen=='hou'
  李母: 你说的那句，他要是说了。
  @wait 900
  李母: 你就当没跟我说过。
@else
  李母: 他那天没睡着。我知道。
  李母: 他也没问我要。
@end
@memo limu x_yanmen_jiu
: 她把它放回去，盖上盖子。另一个递给了我。
李母: 这张上头画的，是你吧。
@prop ym_ren at limu/R model=x_tiaoren
@act limu give 1.3
@prop ym_ren to me/R 600 arc=.12
> 天上掉下来一个人。脚朝上。
我: 这张也数了？
李母: 数了。一颗。
@prop ym_ren off
@image x_ym_ren
@set ym_end true
@cam free
@if flag.ym_wen=='nian'
  @novel 我牵着空口袋回去。她抖了两下，一张也没有。她把一罐豆子倒进锅里煮了，罐底留着那句“提携玉龙为君死”，说等有了那个君，叫他自己来拿。那个君一直没有来。这首诗少说了一件事，谢恩的话写好的那天，恩还没有。
@else
  @novel 我牵着空口袋回去。她抖了两下，一张也没有。她把一罐豆子倒进锅里煮了。罐底留着那句“提携玉龙为君死”，她放回去，盖上了。天下人都会背这一句，只有写诗那天的卷子上没有。是他母亲拿走的。她不识字，可是她挑得很准。
@end

## ym_leave
@cam batong mid
巴童: 他不在，那明天谁扔？
@if flag.ym_ba
  : 他手里拿着一张纸，举得离鼻子很近。
  巴童: 这个“巨鼻”，说的是谁？
  我: ……一座山。
  巴童: 哦。
@else
  我: 你扔。
  : 他想了想，捡了块石子，往后一扔。没有回头。
  : 石子落在驴身上。驴回头看了他一眼。
@end
@set x_yanmen_done true
@fade paper 1600
@leave

## ym_shi
@goto me shi
@cam shi wide
: 树上的柿子没有人摘。够得着的那几个，鸟先尝过了。
@act me reach 1.6
: 我摘了一个。涩的。
@wait 900
李母: 那棵得等下了霜。
: 她在屋里说的。没有出来看。
@image x_ym_shi
@set ym_shi true
@cam free

## ym_mu_n
@face limu me
@if flag.ym_end
  李母: 粥好了。你也坐。
  李母: 他的那碗，我给他盛着。凉了再说。
@else
  李母: 别挡着灯。
@end

## ym_tong_n
@face batong me
@if flag.ym_end
  巴童: 明天还接不接？
@else
  巴童: 脚好了。我没跟他说。
@end

## ym_lv_n
: 驴在吃槽里的草。吃得很快，怕我后悔似的。

