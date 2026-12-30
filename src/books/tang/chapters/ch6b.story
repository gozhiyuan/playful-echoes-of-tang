// 第六章外篇 客秦州（V2 长卷 'weiba'）—— 杜甫，乾元二年（759）：春，洛阳回华州路上，卫八家；秋，秦州客舍
// 进度：w8_in w8_hall w8_cut w8_night │ 花时辰的事：w8_drink w8_post w8_ash w8_doze w8_eaves（各一个）│ w8_morn w8_autumn w8_dream
// 揭：739，二十年前，同一个院子。不花时辰。leave_jiu(jiu|hua) leave_mark w8_word(told|kept)
// 给后文的：c6b_li(told|half|kept 有没有告诉杜甫李白还活着) c6b_letter(carry|keep) w8_age w8_bye
// 不能让他们“约成”：诗里写着“世事两茫茫”，史书上也没有下一回

## w8_start
@time night
@weather rain
@music qing
@cam start wide
: 春天，雨。天刚黑透。
> 从白帝城出来，我以为该到当涂了。画没有翻到那一页。
> 乾元二年。还是这一年，隔着一千多里。
@goto shouma tree+1.5,0,.5 now face=tree+2.2,0,3
@hand dufu dufu+.24,1.1,.2 L stay &
@cam tree mid
: 路边一棵槐树底下站着个人，衣裳湿透了，牵着一匹比他还瘦的马。
@goto me dufu d=1.4
@wait 500
@look dufu me
@cam dufu near
杜甫: 贾兄。
@cam dufu~me mid
杜甫: 我一犯难，你就从哪儿冒出来。
? 你又瘦了。
  @look dufu shouma
  杜甫: 马也瘦了。我们俩商量好的。
? 怎么不去敲门？
  @look dufu door
  @wait 600
  杜甫: 正在想。
@look dufu none
@hand dufu none
@cam free
@novel 他站在一棵槐树底下淋雨，前头十几步就有一扇门。我问他怎么不敲。他说正在想。我后来才晓得，那扇门他想了二十年，到了跟前，还要再想一想。

## w8_du
@if !flag.w8_in
  -> w8_du_tree
@elif flag.w8_morn
  杜甫: 走吧。再不走，我又要坐下了。
@elif !flag.w8_cut
  杜甫: 他家灶上有烟。我鼻子先进门的。
@elif hour<=0
  -> w8_morn
@else
  -> w8_drink
@end

## w8_du_tree
@goto shouma tree+1.5,0,.5 now face=tree+2.2,0,3
@goto me dufu d=1.4
@cam dufu~me near
杜甫: 我从洛阳回华州。天黑了，前头没有店。
杜甫: 这一家，二十年前[[姓卫，排行第八|w8_weiba]]。如今姓什么，我不晓得。
杜甫: 这一趟出来，我敲过六扇门。开了三扇。
> 他说的不是门。
@set w8_asked
@look dufu door
@cam dufu~me mid
@act dufu wipe 2.2 &
: 他抬手抹了一把脸上的雨，还是没有动。
> 那扇门旧得发黑。不知道二十年前是什么样子。
: （按住“揭”，看看二十年前）
@look dufu none
@peel on
@cam free

## w8_knock
@if !flag.w8_asked
  -> w8_du_tree
@end
@goto me door_me
@cam door wide
? 我来敲。
  @goto me door d=.62
  @act me knock 1.8 &
  @sfx knock
  : 我敲了三下。
? 你来敲。你敲，他才认得。
  @hand dufu dufu+0,.92,.16 LR 900
  @goto dufu door d=.62
  @act dufu knock 1.8 &
  @sfx knock
  : 他把手在衣裳上擦干，敲了三下。衣裳是湿的，白擦了。
? 问他：推，还是敲？ {if flag.x_tuiqiao_done}
  杜甫: 敲。半夜推门进来的，都是官差。
  > 有个和尚为这个字，撞过京兆尹。他没问过屋里的人。
  @goto dufu door d=.62
  @act dufu knock 1.8 &
  @sfx knock
  : 他敲了三下。
@wait 900
: 屋里的灯，灭了。
: 墙那边扑通一声，像有人翻了出去。
女人的声音: 家里没有男人！都在[[邺城|w8_shihao]]！
@cam dufu near
: 杜甫闭了一下眼睛。
杜甫: 石壕村也是这样。半夜敲门，老头子就翻墙。
杜甫: 前几天我住在那儿。他们当我也是来抓人的。
? 你报个名字。
  杜甫: 报了，他们也当是官差编的。
? 他不在，咱们就走吧。
  : 杜甫没有动。他的手还按在门板上。
? （往后退一步，让他自己喊）
  : 我退到雨里。门前就剩他一个。
@act dufu wave 1.4 &
杜甫: 我找卫八！
男人的声音: 没有这个人！
杜甫: 没有就算了！二十年前，有个姓卫的，欠我一顿饭！
@wait 1300
: 里头半天没有声音。
男人的声音: ……是谁欠谁？
: 灯又亮了。
@set w8_in
@show weiba door_in
@pose weiba idle
@goto dufu door_du
@goto weiba door_in now face=dufu
@prop lp at weiba/L model=lantern
@hand weiba weiba+.12,1.25,.3 L stay &
@cam door near
@plate w8_lamp
: 门开了。两个人隔着一盏灯，你看我，我看你。
@image yizhandeng
卫八: 你找谁？
杜甫: ……找你。
卫八: 子美？你怎么——
: 他看着杜甫的头发，把后半句咽了回去。
卫八|serious: 你怎么淋成这样。
杜甫: 你也是。
? （看看卫八，又看看外头的雨）
  > 卫八站在屋里，一滴雨也没有淋着。
? 先让他进屋吧。
  卫八: 对，对。你看我。
  : 他嘴上说着，脚没有动，还在看。
@quote 卫八: 你怎么淋成这样。
@show dalang wall
@cam wall mid
: 墙头上露出半张脸，全是泥。
大郎: 阿爷，走了没有？
卫八: 下来！是客！
@goto dalang door_me+.6,0,-.5 run &
@look dufu dalang
@cam dufu near
@goto dufu dufu+0,0,.7 speed=1.2 &
: 一个十八九岁的后生滑下来。杜甫看着他，往前走了一步。
杜甫: 卫八……
卫八: 那是我大郎。
@wait 900
@cam dalang~dufu near
@look dufu weiba
: 杜甫看看小的，又看看老的，像看一页书的正面和背面。
@memo weiba w8_dalang
@road w8_door
@bond dufu 2
@novel 灯先照见的是头发。两个人的头发都白了，谁也没有先说。卫八说，你怎么淋成这样。杜甫说，你也是。卫八明明站在屋里。后来他的儿子从墙头滑下来，十八九岁，跟二十年前的卫八长得一模一样，杜甫冲着那孩子，喊出了他父亲的名字。
@look dufu none
@prop lp off
卫八: 进来，进来！叫你阿娘别躲了！
@cam free

// ───────── 堂屋 ─────────

## w8_wei
@if !flag.w8_hall
  -> w8_hall_in
@elif flag.w8_morn
  卫八|serious: 路上滑。看着点他。
@elif !flag.w8_cut
  卫八: 后头那一畦，随便剪。阿韭给你掌灯。
@elif hour<=0
  -> w8_morn
@else
  -> w8_drink
@end

## w8_hall_in
@set w8_hall
@warp weiba t_wei
@pose weiba sit
@warp dufu t_du
@pose dufu sit
@warp dalang line1
@goto me t_me
@cam line2 wide
: 三个孩子从高到矮站成一排，衣裳都是刚扯平的。
卫八: 叫人。
孩子们: 阿伯。
@cam douzi near
豆子: 阿伯从哪儿来？
杜甫: 洛阳。
豆子: 那你呢？
? 很远。要走一千多年。
  豆子: 那你鞋怎么没破？
? 跟他一道来的。
  豆子: 那你怎么没湿？
? 从画里来的。
  阿韭: 他在别家喝过了。
@cam weiba near
卫八: 你猜猜，哪个的脾气像我？
@cam line2 wide
> 大郎在抠指甲缝里的泥。姑娘在拧客人的湿衣裳，拧得很用力。小的盯着我的鞋。
? 大郎。
  卫八: 脸像。胆子不像。我哪会翻墙，我都是钻狗洞的。
? 姑娘。
  @set w8_guess
  @heart jing 1
  卫八|serious: ……你怎么看出来的？
  我: 谁说话，她都先嫌一句。
  阿韭: 我没有。
? 小的。
  卫八: 他像他娘。什么都要问到底。
杜甫: 你从前说，一辈子不成家。
卫八|sad: 我说过？
女人的声音: 他说过！跟我也说过！
: 里屋灶上，水开了。
女人的声音: 家里没什么菜！
卫八: 后头有韭菜！
女人的声音: 下着雨呢！
卫八: 下着雨才嫩！
? 我去剪。
? （已经在找剪刀了）
@cam ajiu near
@prop lp at ajiu/R model=lantern
@hand ajiu ajiu+-.12,1.15,.3 stay &
@look ajiu me
: 姑娘摘了墙上的灯，看了我一眼。
阿韭: 你会剪么？别给我剪秃了。
@prop lp off
@look ajiu none
@cam free
@quote 杜甫: 你也是。

## w8_ajiu
@if !flag.w8_hall
  阿韭: 你们先进屋说话。雨往脖子里灌呢。
@elif flag.w8_morn
  阿韭: 明年春天还长。你们看着办。
@elif !flag.w8_cut
  -> w8_cut_go
@elif flag.w8_ash || hour<=0
  阿韭: 灰撒匀了。下场雨就冒尖。
@else
  -> w8_ash
@end

## w8_cut_go
@goto me bed_me
@prop lp at ajiu/R model=lantern
@cam bed wide
@if flag.leave_jiu=='jiu'
  阿韭: 这一畦是阿爷没成家的时候种的。剪了二十年，没断过。
  > 那天我把根递给他的时候，只有一小把。
@elif flag.leave_jiu=='hua'
  阿韭: 那边的花是阿爷种的，开了二十年。这边的韭菜是阿娘种的，她说花又不能吃。
@else
  阿韭|smile: 阿娘种的。她嫁过来头一天就种，说这个人靠不住，韭菜靠得住。
@end
阿韭: 我就叫阿韭。她说好养。
@hand ajiu ajiu+-.12,1.62,.26 stay
: 她把灯举高了。窗纸上有两个人影，头凑着头。
杜甫的声音: 张十二呢？
@prop lp off
@hand ajiu none
@mode jiu
@set w8_cut
@image chunjiu
@road w8_jiu
@if result=='deep'
  阿韭: 秃了三丛。……算了，你们说那些话，我也剪不好。
@else
  阿韭|smile: 齐的。比我阿娘剪得还齐。
@end
阿韭: 他们说的那些人，我一个也不认得。
阿韭|sad: 怎么说着说着，屋里就没声音了。
? 他们在数人。
  阿韭|sad: 数来数去，不是少了么。
? 你阿爷头发白了多久了？
  阿韭: 他今天才晓得。平日没有人跟他比。
@memo ajiu w8_cut
@novel 雨里剪韭菜，灯照着一小圈绿。窗纸上两个人影，一个报名字，一个答。张十二，走了。刘四，在。崔二，走了。报一个，我剪一把。报到后来杜甫不问了，卫八说你问，还有一个呢。杜甫就问，卫八呢。里头停了很久，说，在。头发白了。阿韭在我旁边说，剪了还长，人怎么不长。
-> w8_meal

## w8_meal
@set w8_ate
@warp player t_me
@pose me sit
@cam table near cut
@wait 1500
@plate w8_table
: 热气一上来，谁的头发是什么颜色，都看不清了。
@image huangliang
女人的声音: 米不够，[[掺了黄米|w8_huangliang]]。将就吃。
杜甫: 香。
卫八|serious: 他从前在我家，也是这个字。我娘天天等着听第二个。
@cam douzi near
豆子: 阿伯吃三碗了。
@cam table wide
@goto ajiu douzi d=.55
@hand ajiu douzi/B 1200 &
: 阿韭在后头拽了他一把。大郎的碗早空了，不好意思添。
> 锅里还剩一碗。每个人都看见了，每个人都说饱了。
? 盛给杜甫。
  @set w8_bowl du
  @goto me dufu d=.9
  @pass wb me dufu model=bowl
  @goto me t_me face=dufu
  @pose player sit
  @goto douzi dufu d=.8
  @cam dufu~douzi near
  @pass wb dufu douzi
  @pass wb douzi dufu
  : 他推给豆子。豆子又推回来。碗转了一圈，还在他跟前。
  @cam dufu near
  杜甫: ……那我吃。
  @hand dufu dufu/H stay &
  : 他吃得很慢，一粒也没有剩。
? 盛给大郎。
  @set w8_bowl dalang
  大郎: 我不饿。
  阿韭: 你翻墙的时候肚子叫，我在屋里都听见了。
  @goto me dalang d=.9
  @pass wb me dalang model=bowl
  @face dalang dalang+0,0,-1
  @cam dalang near
  @hand dalang dalang/H stay &
  : 他端过去，背过身吃。
? 盛给还在灶上的人。
  @set w8_bowl niang
  @heart qing 1
  @prop wb at me/R model=bowl
  @hand me me/R L &
  @goto me stove d=.9
  : 灶房里安静了一下。
  女人的声音: ……放那儿吧。
  @act me give 1.6 at=stove &
  : 帘子后头，她坐在门槛上吃。一晚上，那边头一回没有脚步声。
  @memo weiba w8_niang
@prop wb off
@hand dufu none
@hand dalang none
@cam table wide
卫八: 今天谁也不许先睡。
杜甫: 明天——
卫八|serious: 没有说明天。
@set w8_night
@quote 卫八: 没有说明天。
> 我有个老同学，每回说的都是“改天吃饭”。上一个改天，是四年前。
> 离天亮还有三个时辰。
@cam free

// ───────── 夜里，三个时辰 ─────────

## w8_drink
@if flag.w8_drink
  卫八: 还没到十杯呢。他赖账。
  ? 你们喝。我去外头转转。
    @cam free
  ? 不走了，就坐这儿，坐到天亮。
    @hour set 0
    @set w8_sit
    @heart qing 1
    @road w8_sit
    : 话说完了，就听雨。雨说完了，又有话了。
    -> w8_morn
  -> w8_idle
@end
? 坐下来，跟他们喝。（一个时辰）
  @hour 1
? 你们先喝，我等会儿来。
  @cam free
  -> w8_idle
@set w8_drink
@goto me t_me
@pose player sit
@warp weiba t_wei
@pose weiba sit
@warp dufu t_du
@pose dufu sit
@prop b1 at weiba/R model=cup
@prop b2 at dufu/R model=cup
@prop b3 at me/R model=cup
@cam t_me wide
@act weiba toast 2 at=dufu &
卫八: 头一杯，是你欠我的。
杜甫: 那顿饭是你欠我的。
卫八: 你在外头喊的，全村都听见了。这也算一杯。
@act weiba drink 3 &
@act dufu drink 3 &
: 两个人为谁欠谁，喝了四杯。
@if flag.w8_word=='told'
  卫八|serious: 走之前那天，有个人说，再见面要二十年。我说不可能，赌一顿饭。
  @look weiba me
  @cam weiba near
  @wait 600
  : 他转过头，把我看了好一会儿。
  卫八|serious: 那个人，跟你有点像。
  我: 那今天这顿……
  卫八|laugh: 我输的！我想起来了，是我输的！
  @memo weiba w8_bet
  @road w8_bet
@elif flag.w8_word=='kept'
  卫八|serious: 那年说好了，过两年再聚。边上还站着个人，嘴张了两回，没出声。
  杜甫: 我也看见了。
  @look weiba me
  @look dufu me
  @act me drink 3 &
  @cam me near
  : 两个人一起看我。我低头喝酒。
  @memo weiba w8_mouth
@else
  杜甫: 那年说好的，过两年再聚。
  卫八|sad: 两年。
  @act weiba drink 3 &
  : 他把这两个字放在嘴里嚼了一下，跟酒一块儿咽了。
@end
@look weiba none
@look dufu none
@prop b2 off
@pose dufu idle
@goto dufu post d=.5
@hand dufu post LR h=1.25 r=.1
@cam dufu near
: 第六杯，杜甫站起来念诗，抱住了门框。
杜甫: 我没有醉。
我: 你跟门框说。
杜甫: 它比你们讲道理。
? 替他喝第七杯。
  @cam me near
  @act me drink 3 &
  @heart hao 1
  卫八: 行，算他的。你们俩，一个喝，一个赖。
? 给他拿件干衣裳。
  @heart jing 1
  @pose player idle
  @goto me dufu d=.9
  @hand dufu none
  @pass gw me dufu model=cape
  @hand dufu dufu/R L &
  @cam dufu hands
  : 他拉着袖子看，是卫八的旧衣裳，肘上补过两层。他摸了摸那块补丁。
  杜甫: ……你也不容易。
@prop gw off
@hand dufu none
@goto dufu t_du face=weiba
@pose dufu sit
@prop b2 at dufu/R model=cup
@cam weiba~dufu near
@act weiba toast 2.4 at=dufu &
@act dufu toast 2.4 at=weiba &
: 第十杯是空的。坛子见底了，两个人还是碰了一下。
@prop b1 off
@prop b2 off
@prop b3 off
@pose player idle
@bond dufu 3
@cam free

## w8_dalang
@if !flag.w8_hall
  大郎|sad: 我以为又是来抓人的。上回翻的也是这堵墙。
@elif flag.w8_morn
  大郎: 我送到路口。……就到路口。
@elif flag.w8_post || !flag.w8_night || hour<=0
  大郎: 雨大了。这样的天，他们不会来。
@else
  -> w8_post
@end

## w8_post
@goto dalang post d=.32
@face dalang post_me
@hand dalang dalang+0,1.72,.05 stay
@cam post mid
: 大郎背靠着门框站直了，拿手比自己的头顶。门框上一道一道，全是刀刻的。
? 来，我替你刻。（一个时辰）
  @hour 1
? 你先站着，我马上回来。
  @cam free
  -> w8_idle
@set w8_post
@goto me post_me
@hand dalang none
@if flag.leave_mark
  : 最旧的三道挨在一起。两道旧得发黑，边上有一道，歪一点。
  大郎: 这一道，阿爷不许人刨。说是个姓贾的，要回来比的。
  > 我刻的。对我来说，刀口还是新的。
  大郎|smile: 我上个月刚过它。
  : 他站直了，高出一根手指头。
  我: 是你长了，不是我矮了。
  @memo dalang w8_mark
  @road w8_mark
@else
  : 最旧的两道挨在一起，高低只差一粒米。
  大郎: 阿爷跟杜阿伯。两个人比谁高，差一点打起来。
  > 一粒米。二十年了，刻痕没有动。人都矮了一点。
@end
@prop kn at me/R model=knife
@hand me post h=1.55 r=.1
@cam me hands
: 我替他刻了新的一道。刀尖划过去，木头里头还是白的。
@hand me none
@prop kn off
@cam me~dalang near
大郎|sad: 阿叔，外头真的见人就抓么？
> 杜甫说，新安县里，[[十八岁的也开始点名了|w8_xinan]]。
? 你今年十六。
  @set w8_age 16
  大郎: 我十八。
  我: 你十六。
  : 他想了一会儿。
  大郎|sad: ……我十六。
  @heart jing 1
? 下回翻墙，往东边翻。西边是泥。
  @set w8_age east
  大郎: 我晓得。两回都是西边。
  大郎: 东边是阿韭的菜地。踩了，她比官差凶。
  @heart hao 1
@cam free

## w8_ash
@cam bed mid
阿韭: 剪完要撒一层灰，不撒烂根。你来不来？
? 来。（一个时辰）
  @hour 1
? 等一会儿。
  @cam free
  -> w8_idle
@set w8_ash
@goto me bed_me
@act me throw 1.6 &
@act ajiu throw 1.8 &
: 灶灰还是温的。一把一把撒下去，雨点砸出一个一个的小坑。
阿韭|sad: 你们大人分开了，怎么不写信？
? 写过。不晓得往哪儿寄。
  阿韭: 那就往老地方寄。人会搬家，门不会。
? 总觉得还有下一回。
  阿韭: 韭菜才有下一回。
? 忘了。
  阿韭: 你这个人倒老实。
  @act ajiu pickup 1.6 &
  : 她又抓了一把灰。
  阿韭: 阿爷没忘。他一喝多，就讲有个人天天写诗，写得很难懂。
> 我手机里那个“改天”，还在最上面一行。
@heart qing 1
@memo ajiu w8_ash
@cam free

## w8_douzi
@if !flag.w8_hall
  豆子|laugh: 我叫豆子。
@elif flag.w8_morn
  豆子|surprise: 你鞋真的没破。
@elif flag.w8_doze || !flag.w8_night || hour<=0
  : 他睡着了，手里还攥着一粒没舍得吃的黄米。
@else
  -> w8_doze
@end

## w8_doze
@cam mat mid
豆子: 我不困。
@emote douzi 闭眼
@act douzi nod 1.8 &
: 他的头已经点了三下了。
@emote douzi 睁眼
? 给他讲个故事，哄他睡。（一个时辰）
  @hour 1
? 那你再坐会儿。
  @cam free
  -> w8_idle
@set w8_doze
? 讲一个人掉进画里。
  豆子|surprise: 掉进去，疼不疼？
  我: 不疼。就是老赶不上吃饭。
? 讲一只猫，走到哪儿跟到哪儿。
  豆子: 是不是外头那只？它把我的鱼头吃了。
? 讲一条船，一天走一千里。
  豆子: 骗人。
  我: 船上的人自己也不信。
@fade black 300
@goto douzi dufu+.42,0,.02 now face=dufu+.42,0,2
@pose douzi sit
@look douzi dufu+.3,.1,.5
@emote douzi 闭眼
@fade clear 500
@cam dufu near
: 他靠着杜甫的胳膊睡着了，睡得一下子很沉。
: 杜甫没有动。胳膊麻了，也没有动。
杜甫: 五岁？
我: 他说五岁半。
@wait 1000
杜甫: ……我那个小的，[[要是还在|w8_youzi]]，也这么重了。
@hand dufu douzi+-.02,.8,.3 L stay
: 他拿袖子替那孩子挡着灯。
@hand dufu none
@heart qing 1
@bond dufu 3
@memo dufu w8_doze
@novel 豆子睡着了，头沉在杜甫的胳膊上。杜甫一动不动，后来问，五岁？我说五岁半。他说，我那个小的，要是还在，也这么重了。他说得很平，像在说米价。然后他抬起另一只手，拿袖子替那孩子挡住灯光。
@cam free

## w8_eaves
@if flag.w8_eaves || hour<=0
  : 檐下的水滴成一条线。纸上那几行字，已经干了。
  -> w8_idle
@end
@warp dufu eaves
@pose dufu write
@cam eaves mid
: 杜甫从屋里出来，蹲在檐下，拿膝盖当桌子，在写什么。
? 过去，陪他蹲一会儿。（一个时辰）
  @hour 1
? 不打搅他。
  -> w8_idle
@set w8_eaves
@goto me eaves_me
@pose player crouch
@cam eaves mid
> “暮投[[石壕村|w8_shihao]]，有吏夜捉人。”
杜甫: 老头子翻墙走了。他们把老太太带走了。
@wait 900
杜甫: 我是个官。我一句话也没说。
? 你写下来了。
  杜甫: 写下来，她也回不来。
  我: 写下来，她就没有白去。
  : 他没有答话，把那一行又描了一遍。
  @memo dufu w8_wrote
? 你说了，他们也不听。
  杜甫: 我晓得。可是那天晚上，我连试都没有试。
? （不说话，替他挡着风）
  @heart jing 1
  @hand me me~dufu:.6 LR h=.5 stay &
  : 灯芯晃了一下，又站直了。他接着写。
@wait 900
: 他把末两句也写上了：“天明登前途，独与老翁别。”
> 一百二十个字，里头没有一个“我”。
> 是谁去投宿，是谁一夜没睡，听见有人在哭，他都没有写。
@poem w8_shihao
: 雨小了一点。
杜甫: 太白去年流放夜郎。这一路，我见人就问别人的消息。
杜甫: 他的，我没敢问。问了，怕有人答。
> 他三月里就遇赦了。这会儿多半在哪条船上晕着。
> 话到嘴边，屋里喊添酒，他就起身了。
@pose dufu idle
@pose player idle
@set w8_libai
@bond dufu 2
@cam free

## w8_idle
@cam free

// ───────── 739 ─────────

## w8_39_first
@set w8_39
@music qing
: 雨没有了。是二十年前的一个傍晚，也是春天。
: 门是新的，木头还带着树皮的味道。院子里有两个年轻人在吵架。
> 一个是二十八岁的杜甫。头发黑得发亮。
> 另一个，跟方才墙头上那张脸一样，只是没有泥。
@novel 揭开那一层，雨就停了。二十年前的傍晚，太阳照着一扇刚装上去的门。两个二十几岁的人蹲在院子里，为一件很小的事吵得很认真。他们还不知道今天晚上要数那些名字。那些名字，这会儿都还活着。

## w8_39_wei
@cam weiba_y near
@if flag.leave_jiu
  少年卫八: 你看着，过两年，这院子就是另一个样子。
  -> w8_idle
@end
少年卫八: 你来得正好，评评理。这块地，种花还是种菜？
年轻的杜甫: 种花。隔壁那位姑娘天天从这儿过。
少年卫八|serious: 我说了，我不成家。
年轻的杜甫: 那你脸红什么？
? 种韭菜。
  @set leave_jiu jiu
  @act me pickup 1.6
  @pass jg me weiba_y model=chives
  : 墙根下有一把别人扔的韭菜根。我捡起来递给他。
  我: 花她看一眼。韭菜，她年年要来剪。
  少年卫八: ……年年？
  @hand weiba_y weiba_y/R L 1600 &
  : 他捧着那把根，手上的泥都没有擦。
  @prop jg off
? 种花。
  @set leave_jiu hua
  我: 她要是不看，你自己看。
  @act weiba_y pickup 2.6 &
  @pose dufu_y crouch
  @cam bed mid
  : 他挖得很深。杜甫蹲在边上念了四句，没有一句跟花有关系。
  @pose dufu_y idle
@road w8_plant
@memo weiba w8_plant
@cam free

## w8_39_du
@cam dufu_y near
年轻的杜甫: 我明天往东去，[[齐、赵那边|w8_qizhao]]。看山，打猎，喝酒，写诗。
@if flag.w8_word
  年轻的杜甫: 过两年，过两年我就回来。
  -> w8_idle
@end
少年卫八|laugh: 过两年再来！到时候我给你杀鸡！
年轻的杜甫: 过两年！
> 他们说“两年”的口气，跟我那个老同学说“改天”，一模一样。
? 要二十年。
  @set w8_word told
  @look weiba_y me
  @look dufu_y me
  @act dufu_y laugh 2 &
  @act weiba_y laugh 2 &
  : 两个人一齐看我，然后一齐笑了。
  少年卫八|laugh: 二十年！那我都老了！赌一顿饭！
  我: 赌。
  > 他答应得真快。
? （张了张嘴，没有说）
  @set w8_word kept
  @heart jing 1
  : 我张了两回嘴。他们等了我一会儿，又去争那块地了。
  > 说了，今天这个傍晚就不是这个傍晚了。
@cam free

## w8_39_post
@if flag.leave_mark
  : 三道刻痕，都是新的，木屑还没有掉干净。
  -> w8_idle
@end
: 新门框上有两道刻痕，挨得很近，旁边一把小刀。
少年卫八|laugh: 他垫脚了！你看见没有，他垫脚了！
? 靠上去，也刻一道。
  @set leave_mark me
  @goto me post d=.34
  @face me post_me
  @prop kn at weiba_y/R model=knife
  @goto weiba_y post_me
  @hand weiba_y post h=1.68 r=.1
  @cam me near
  : 我站直了。刀在头顶上轻轻一响。
  @hand weiba_y none
  @prop kn off
  年轻的杜甫: 贾兄比我们都……歪一点。
  少年卫八: 留着！回来再比！
? 不刻了。
  @goto me post d=.6
  @prop kn at me/R model=knife
  @act me pickup 1.6 &
  : 我把小刀搁回门边。
  @prop kn off
  > 门是他家的。留两个人的就好。
  @set w8_nomark

// ───────── 天亮 ─────────

## w8_morn
@if flag.w8_morn
  -> w8_bye
@end
@set w8_morn
@time dawn
@weather none
@warp player door_me
@warp dufu door_du
@warp weiba door_in
@cam door wide
: 雨停了。山露出来，一层一层的，洗得很干净。
@pose weiba idle
@prop lp at weiba/L model=lantern
@hand weiba weiba+.14,1.12,.28 L stay &
: 卫八提着灯送到门口。天早就亮了，他忘了吹。
@goto dufu weiba d=.95
@cam weiba~dufu near
@pass jc weiba dufu model=chives
卫八: 拿着，路上吃。
: 一把韭菜，扎了根草绳。
杜甫: 到华州就蔫了。
卫八: 蔫了也是韭菜。
-> w8_bye

## w8_bye
@look dufu weiba
@look weiba dufu
@cam dufu~weiba mid
: 两个人站在门口。谁也不说“下回”。
> 史书上没有下回。
? 替他们说：下回见。
  @set w8_bye said
  卫八|sad: 哎，下回！
  杜甫: 下回。
  : 他们答得都很快，像怕慢一点，那个词就凉了。
? （不说）
  @set w8_bye quiet
  @heart jing 1
  卫八|sad: 走吧。再站，雨又来了。
? 问卫八：下回是几时？ {if flag.w8_word=='told'}
  @set w8_bye bet
  @heart qi 1
  卫八|laugh: 你别说！你上回一说，就是二十年！
  @act dufu laugh 1.8 &
  : 杜甫也笑了。笑着笑着，两个人都去看那座山。
@look dufu none
@cam door wide
@goto dufu door_du+0,0,-3.2 speed=1.5
@face dufu weiba
@act weiba wave 1.8 &
@wait 900
@goto dufu tree speed=1.5
@face dufu weiba
@cam tree mid
@act dufu wave 1.6 &
@plate w8_door
: 杜甫走出去二十来步，回头。又走，又回头。
@cam weiba mid
: 第三回，卫八还在，灯也还提着。
@look weiba none
@bond dufu 3
@road w8_bye
@poem w8_weiba
@codex w8_weiba
@quote 卫八: 蔫了也是韭菜。
@novel 他回了三次头。我见过另一个人，跟他分手的时候走得飞快，一次也没有回。那天我以为不回头的那个比较难过。今天我不敢说了。
? 路上问他几句。
  @ask w8_weiba
? 让他走一段，不说话。
  : 走出去很远，他才开口。
  杜甫: 他家那碗饭，黄米比白米多。
  杜甫: 他说是三七，其实是倒三七。
-> w8_autumn

// ───────── 秋，秦州 ─────────

## w8_autumn
@fade paper 1200
@peel off
@set w8_autumn
@era 759
@panel inn
@warp player inn_me
@time night
@fade clear 1200
@cam cot wide
: 同一年，秋天。[[秦州|w8_qinzhou]]。
: 客舍的窗子漏风。两个孩子挤在一头睡，中间隔着一只空锅。
: 帘子那头，有人就着月亮补一只袜子。
@cam dufu near
杜甫: 官我不做了。
帘子那头: 饭还是要吃的。
杜甫: 长安捎来一句话，小满的。孩子送回家九个了，箱子一口没丢。
杜甫: 还说，叫你别回信，省纸。
? 我猜到了。
  杜甫: 你看，连你都猜到了，吏部还没猜到。
? 那吃什么？
  杜甫: 采药，晒干了卖。柴胡我认得十几样，真的只有一样。
  杜甫: 也有人劝我去成都，说浣花溪的水好，纸做得好。
  杜甫: 我说，纸又不能吃。
  @lead xuetao
? 往南走的那个姓陈的，有信吗？ {if flag.x_fengqiao_done}
  杜甫: 有。说苏州有一夜的钟，听着不像和尚敲的。
  杜甫: 去问，庙里不肯认。
  : 我把手往袖子里缩了缩。
? 窗台上那三封信，怎么没写地方？
  @call w8_dixiong
@prop ch at dufu/R model=stick
@look dufu dufu+-.25,-.3,.7
@hand dufu dufu+-.2,.05,.62 R 2600 &
: 他往火里添了一根柴，添得很小心，像在添钱。
@prop ch off
@look dufu me
杜甫: 贾兄，他来过了。
我: 谁？
杜甫: 太白。连着两夜，在梦里。
@look dufu inn_door
杜甫: 他进门不坐，老看外头。说，来一趟不容易，江上风大，怕翻船。
杜甫: 他从前哪里会说“不容易”。
@look dufu none
@wait 900
杜甫: 死了的，哭一场，也就过去了。活不见人的，天天要从头想一遍。
@look dufu me
杜甫: 今夜你别走。他要是再来，你替我看看，是人，是梦。
? 我不走。
  @look dufu none
  @pose player sit
  @act dufu nod 1
  @prop xz at cot+0,.01,.62 model=shoes
  @hand dufu xz LR stay
  @cam dufu mid
  : 他点点头，把鞋摆正了。像要出门。
  @hand dufu none
? 你想他是人，还是梦？
  杜甫: 我想他鞋是干的。
-> w8_dreaming

// 藏诗：月夜忆舍弟。问他一句才有
## w8_dixiong
@set w8_di
@cam dufu~me near
: 窗台上压着三封信，封好了，上头只写了名字：颖，观，丰。
杜甫: 我弟弟。最小的那个跟着我，在后头喂马。
杜甫: 不是忘了写。是不晓得写哪儿。
? 写从前的家。
  杜甫: 洛阳那个家？如今谁也不在了。信送到门口，喊谁出来接？
? 写他们去年住的地方。
  杜甫: 去年在山东。山东今年又在打仗。
@hand dufu dufu+-.2,.2,.4 stay 700
@prop pp at dufu/R model=sheet
@act dufu give 1.6 at=me &
: 他从底下抽出一张纸，压在灯跟前。
杜甫: [[白露|w8_shedi]]那天写的。
杜甫: “戍鼓断人行，边秋一雁声。露从今夜白，月是故乡明。”
? 月亮到处都一样。
  杜甫: 我晓得，就那一个。
? 那边的，真的亮些？
  杜甫: 不亮。我看过，一样的。
@wait 900
杜甫: 我记了一辈子账，就这一笔是假的。
杜甫: 那边的屋子，那边的人，我一样也保不住了。让它亮一点，不碍着谁。
@wait 900
杜甫: “有弟皆分散，无家问死生。寄书长不达，况乃未休兵。”
我: 送不到，还封上做什么？
杜甫: 先写好了。哪天有人问着路找来，就省得现写。
@prop pp off
@hand dufu dufu+0,.45,.42 LR stay
: 他把三封信码齐，拿锅盖压上，怕夜里风大。
@hand dufu none
@poem w8_shedi
@codex w8_shedi
@road w8_di
@memo dufu w8_di
@heart qing 1
@cam dufu near

## w8_dreaming
@fade black 1200
@panel dream
@pose player idle
@warp player dream_me
@goto me maple+2.2,0,2.2 now face=maple
@look dufu none
@goto dufu dream_du now face=maple
@pose dufu sit
@set w8_dream
@show libai maple
@fade clear 1400
@cam maple wide
: 一片枫树林，青得发黑。再过去是关塞，一点灯也没有。
: 月亮落得很低，照着一根屋梁。这儿没有屋子，只有那根梁。
@cam libai near
@look libai dufu
李白|serious: 子美，不能久坐。
@cam dufu~libai mid
杜甫: 你手上不是还有枷么？怎么出来的？
@look libai me
@cam libai mid
: 李白没有答。他看见了我，也没有觉得奇怪。
@cam libai near
@plate w8_dream
: 月光照在他脸上，亮得看不清。
@image luoyue
? 看他的鞋。
  @look me libai+0,.05,.1
  @look libai libai+0,.05,.2
  @prop moss at maple model=shoe_moss
  @cam maple feet
  @wait 300
  : 湿的，沾着青苔。
  @prop moss off
  @cam libai~me mid
  李白: 来得急，没挑路。
? 问他：江上怎么样？
  李白|serious: 浪大。你叫他别来找我，他不会凫水。
? 你说句准话。你好不好？ {if again}
  @road w8_liasked
  @memo dufu w8_dreamli
  李白|serious: 贾兄，我是他梦里的。
  李白|serious: 他不知道的，我也不知道。你倒是知道。
  : 他看着我，等着。
@look me none
@look libai none
@goto libai libai+0,0,.9 speed=1.2
@cam libai near
@hand libai libai+-.17,1.62,.05 R rub=.03 2200 &
: 他走了两步，拿手挠了挠头发，全白了。
@look dufu libai
@cam dufu~libai mid
@act dufu reach 1.8 &
杜甫: 再坐一会儿。
李白|serious: 每回都是你留，我走。换一回吧。
@face libai maple+0,0,-4
: 他没有走成。是梦先走了。
@fade black 1200
@panel inn
@warp player inn_me
@pose player sit
@look dufu none
@warp dufu cot
@pose dufu sit
@fade clear 1200
@cam dufu near
: 杜甫坐在黑地里。月光从屋梁上斜下来，照着对面一块空地方。
@look dufu paper+0,.2,0
杜甫: 第三夜了。
杜甫: 来得这样勤，我反倒怕。活着的人，哪有空天天来。
@cam dufu~me near
@if flag.c4_told_du
  杜甫: 石门那天，你跟我说破了一句。今天我再问你一句。
@elif flag.parting=='told'
  杜甫: 石门那天，你跟他说了什么，我是自己猜着的。
  杜甫: 今天我不猜了。
@elif flag.parting=='kept'
  杜甫: 石门那天，你一直在看自己的手。你那时候就有话。
@end
@look dufu me
杜甫: 你走的地方多。他……有没有消息？
? 有。他三月里就遇赦了。
  -> w8_li_told
? 他在梦里怎么说，你就怎么信。
  -> w8_li_half
? 没有。
  -> w8_li_kept

## w8_li_told
@set c6b_li told
@road w8_told
: 他坐着，一动不动，像怕一动，这句话就洒了。
@wait 900
杜甫: 你见着他了？
我: 见着了。白帝城，坐船往回走，一路在吐。
@if flag.c6_t_dufu
  我: 你那句话，我也带到了。说他背挺得直，一看就是忍着。
  杜甫: 他怎么说？
  我: 他说，“他那个人。”
  : 杜甫把这四个字在嘴里转了一圈，笑了。
  杜甫: 是他说的。
@else
  杜甫: 吐了？
  我: 吐了三回。
  @emote dufu laugh
  @hand dufu dufu/H 2600 &
  : 他笑了，拿袖子挡着脸，肩膀一抖一抖的。
  杜甫: 那是他。梦里那个，太稳当了。
@end
@look dufu none
杜甫: 你的话我信。……可是他没有写信来。
? 他当你还在长安。
  杜甫: 是。我搬了四回，他一回也不晓得。
? 他在船上，拿不稳笔。
  杜甫: 你又替他说话。
杜甫: 那我就写“无消息”。消息是你带来的，不是他的。
> “江南瘴疠地，逐客无消息。”他一个字也没有写错。
@memo dufu w8_told
@bond dufu 3
-> w8_write

## w8_li_half
@set c6b_li half
@heart qi 1
杜甫: 你在绕。
杜甫: 绕，就是有话。有话不说……那就不是坏话。
@cam dufu mid
@look dufu dufu+0,.1,.6
@hand dufu dufu+0,.36,.34 LR 2600 &
@wait 500
: 他的背慢慢松下来，两只手落到膝盖上。
@look dufu me
> 坏消息，人是绕不出这个样子的。他听得出来。
杜甫: 行了。你不用说。我就当他鞋湿，是过河过的。
@memo dufu w8_half
-> w8_write

## w8_li_kept
@set c6b_li kept
@pose player sit
@hand me me+0,.56,.34 LR stay
@look me me+0,.02,.3
@cam me hands
: 我看着自己的手。
杜甫: 你手怎么了？
我: 冷。
@look me none
@hand me none
@pose player idle
@goto me dufu d=.9
@cam dufu~me near
@pass qt dufu me model=quilt
: 他把自己那床被子分了一半过来，没有再问。
@if flag.parting=='kept'
  杜甫: 石门那天，你也冷。
  杜甫: 你不说，总有不说的道理。我等着就是了。
@else
  杜甫: 秦州是冷。
@end
> 被子很薄，带着柴胡味。我一夜没有睡着。
@heart jing 1
@memo dufu w8_kept
-> w8_write

// ───────── 写下来 ─────────

## w8_write
@prop qt off
@pose player idle
@look dufu none
@goto dufu paper face=paper+0,0,2
@pose dufu write
@cam paper near
: 他爬起来，把灯芯剪短了一点，省油。然后写。
杜甫: “落月满屋梁，犹疑照颜色。”
@look dufu dufu+0,2.6,.5
: 写到这一句，他抬头，看了看那根屋梁。
@look dufu none
@poem w8_meng1
@codex w8_meng
@hand dufu paper+.36,.46,.6,y L 1600 &
: 帘子那头咳了一声。他把灯往那边挪了挪。
@cam paper mid
杜甫: 还有一首。
: 他写得慢，写一句，听一听，像有人在边上说，他在记。
杜甫: “千秋万岁名，寂寞身后事。”
@poem w8_meng2
? 千秋万岁，是真的。
  @heart hao 1
  杜甫: 我晓得。
  杜甫: 寂寞也是真的。
? 他还没到身后。 {if flag.c6b_li=='told'}
  @heart qi 1
  杜甫: 那就先替他写着。省得到时候手忙脚乱。
? 写你自己呢？
  @heart qing 1
  杜甫: 我？
  : 他看了看锅，看了看两个孩子。
  杜甫: 我明天还要晒药。
@quote 杜甫: 寂寞也是真的。
@novel 史书上说，杜甫写这两首诗的时候，不知道李白已经遇赦。课本底下也有这么一条注。从前我读到那里，替他着急，恨不得朝书里喊一声。现在我就坐在书里头，火快灭了，被子上有柴胡味。原来在这儿喊一声，也没有那么容易。
? 问他几句。
  @ask w8_meng2
? 不问了，火快灭了。
  @act me pickup 1.6 &
  : 我把最后一根柴添上。他没有拦。
-> w8_letter

## w8_letter
@pose dufu sit
@goto me dufu d=.9
@face dufu me
@pose player sit
@cam dufu~me near
@prop lt at dufu/R model=letter
@hand dufu dufu/R L &
: 他把两首抄在一张纸上，折好，封口抹了三遍，抹得很平。
@if flag.c6b_li=='told'
  杜甫: 江那么长，不晓得他在哪一段。
@else
  杜甫: 夜郎那么大，不晓得往哪儿寄。
@end
? 给我。我见着他，就交给他。
  @set c6b_letter carry
  @road w8_letter
  @pass lt dufu me
  杜甫: 路上别折。
  杜甫: ……折了也不要紧。你替我跟他说，鞋湿了，要拿火烤，别放在太阳底下晒。
  @memo dufu w8_letter
? 你留着。等他来，自己给他。
  @set c6b_letter keep
  @hand dufu cot+.2,.12,0,y stay
  @prop lt off
  : 他想了想，把信压在枕头底下。
  杜甫: 也好。他要是今夜还来，我就念给他听。
  @memo dufu w8_keep
@hand dufu dufu+.15,.2,.5 LR 1500 &
: 天快亮了。他把锅挪开，给我腾出一块能坐直的地方。
> 纸边已经卷过来了。外头不是秦州的山，是一片白。
@if flag.c6b_letter=='carry'
  @hand me me/L 1300 &
  > 我摸了摸袖子。信在。
@end
@prop lt off
@fade paper 1600
@chapter ch7
