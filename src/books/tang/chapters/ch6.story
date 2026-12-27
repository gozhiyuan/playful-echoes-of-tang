// 第六章 轻舟 —— 乾元二年春，白帝城
// flags: c6_met c6_fare c6_boarded c6_rapids('win'|'wet') c6_night c6_coat c6_fire c6_boatman c6_cloud

## ch6_start
@time dawn
@music gorge
@cam start wide
: 脚下是一截城墙。城墙下面是云，云下面听得见江。
: 太阳还没出来，云先红了，从底下一层一层烧透上来。
> 乾元二年。离长安那个地窖，过了两年。离黄河边那场酒，十四年。
@prop ph at me/R model=phone
@cam me near
@act me think 1.8 &
> 手机还剩百分之四。屏幕暗得像在省话。
@prop ph off
@cam cat mid
: 墨团蹲在墙根底下，尾巴绕着脚，往江边看。
@cam libai wide
@act boatman scold 1.8 &
@act libai laugh 2.4 &
@look me libai
: 码头上有人吵架。准确地说，是一个人在骂，另一个人在笑。
> 那笑声我认得。
@look me none
@cam free
@novel 纸边退下去的时候，我站在云上头。白帝城比我想的小，一截土墙，几户人家，全靠底下那片云撑着场面。天没亮透，云已经红了，红得很不庄重，有点像谁打翻了什么东西又懒得收拾。我想起上一次见他是在石门，他走得很快，没有回头。算起来十四年了。可我鞋底还沾着嵩山的泥。
@novel 码头上有个老人在笑。声音比从前薄了，像一面敲了许多年的锣，可是敲锣的人还舍得用那么大的力气。我站在城头听了一会儿，才往下走。

## ch6_got_caiyun
: 云从江面一直堆到城门口。有一朵停在台阶上，得绕着走。
> 他后来只用了三个字。我站在这儿，觉得三个字够了。

## ch6_libai
@if !flag.c6_met
  -> ch6_meet
@elif !flag.c6_fare
  李白|smile: 去，跟那位骂人的老丈说说好话。我刚夸了他两句，价钱涨了。
@elif !flag.c6_boarded
  -> ch6_board
@elif !flag.c6_fire
  -> ch6_fire
@else
  -> ch6_part
@end

## ch6_meet
@face libai boatman
@cam libai side
@act libai wave 1.6 &
@face libai player
@cam libai mid
李白|laugh: 贾兄！别端着了，快上船！
@goto me libai d=1.05
我: 你头都没抬，怎么知道是我？
李白|smile: 满天下就你一个人，走路像怕踩坏地。
@face libai player
@cam libai close
: 五十九岁，头发全白了，脸让江风吹得发红。
: 眼睛没变。还是二十五岁那年，瞪着瀑布吵架的那一双。
@if flag.c4_hair=='pulled'
  李白: 看什么？那年叫你拔了一根。它回去叫人了。
@elif flag.c4_hair=='kept'
  李白: 看什么？那年你说，就一根，留着吧。你看，它成家了。
@else
  李白: 看什么？白了。那年在黄河边说着玩的，老天当真了。
@end
@act libai dust 1.2 &
@cam libai~me near
? 白得挺好看。
  @heart qing 1
  @bond libai 2
  李白|smile: 是吧。我也这么想。衬云。
? 你跑什么？有人追你？
  @heart qi 1
  @bond libai 1
  李白|serious: 眼下没有。所以要快。
? 我以为你在去[[夜郎|z_yelang]]的路上。
  @heart jing 1
  @bond libai 1
  李白: 是在去夜郎的路上。走到这儿，路没了。
@prop sh at libai/L model=pardon
@cam libai hands
@act libai dust 1.4 &
@wait 700
@prop sh to libai/R 260 arc=.04
: 折痕已经磨毛了，一看就是翻来覆去打开过。
@cam libai near
@act libai think 6 &
李白|serious: “流罪以下，一切放免。”
@rest libai
@act libai pointup 1.6 &
李白|laugh: 一切！你听听这两个字。写诗的都不敢这么用。
@cam libai~me near
我: 为什么[[忽然放人|z_sheshu]]？
李白: 关中大旱。皇帝着急，把犯人放了，跟老天赔个不是。
李白|laugh: 我这辈子求过多少人啊。最后救我的，是不下雨。
@if flag.truth=='told'
  李白|normal: 你在黄河边跟我说过，天下要大乱。
  李白: 我后来天天等你说错。等了十年。
  我: ……对不起。
  李白|smile: 赔什么礼。你又不是写的人，你是抄的人。
@elif flag.truth=='half'
  李白|normal: 那年你说，诗都在。没说人。
  我: ……嗯。
  @cam libai near
  @act libai pat 1.8 at=libai+0,0,.3 &
  : 拍得咚咚响。
  李白|laugh: 人也在！你看，你也有说漏的时候！
@else
  李白|normal: 那年我问你后来的事，你把手藏到膝盖底下，说不知道。
  @cam me hands
  @act me dust 1.5 &
  > 我把手从袖子里拿出来，又不知道该往哪儿放。
  李白|smile: 多谢你撒谎。那十年，我过得挺高兴。
@end
@bond libai 2
@act libai dust 1.2 &
@wait 600
@prop sh off
@act libai beckon 1.6 &
@cam libai~boatman mid
李白: 好了，走。趁他们没反悔。
李白|smile: 只差一样，船钱。
@set c6_met
@quote 李白: 我这辈子求过多少人啊。最后救我的，是不下雨。
@novel 赦书他折了又开，开了又折，纸已经起毛。他给我念，念到“一切”两个字就笑，笑完从头再念，像小孩子得了一张不用上学的条子。流放的路他走了一年多，走到这里，忽然有人告诉他可以掉头。我想象不出那是什么滋味。他倒说得明白：“就好比梦里摔下悬崖，摔到一半，有人喊你吃早饭。”
@prop sh off
@cam free

## ch6_boatman
@if !flag.c6_met
  老艄公: 靠边站，靠边站！这儿有个白毛神仙，还没跟我把账算清呢。
@elif !flag.c6_fare
  -> ch6_fare
@elif !flag.c6_boarded
  老艄公: 还磨蹭！雾一散水就急，你当江是你家炕头，几时躺都行？
@elif !flag.c6_boatman
  -> ch6_boatman_night
@else
  老艄公: 睡去。明儿再吐，朝下风头吐，给你留个体面。
@end

## ch6_fare
@cam boatman mid
@goto me boatman d=1.3
@act boatman scold 1.6 &
老艄公: 你跟他一道的？那你说说，天底下有没有这种客人。
老艄公: 我说船钱三百。他说，他能把我写进诗里。
@face libai boatman
@cam libai near
李白|smile: 三百年后都有人念。
@cam boatman near
@act boatman angry 2 &
老艄公: 诗能压舱不能？能堵漏不能？风来了，拿它当帆？
? 他真能。你信我。
  @heart hao 1
  老艄公|surprise: 哟。骗子还带搭伙的。
  李白|laugh: 你看，说实话就是这个下场。
? 我来付。（摸遍了口袋）
  @heart qing 1
  @prop co at me/R model=coin scale=1.8
  @cam me~boatman hands
  @act me give 1.4 &
  @wait 500
  @act boatman take 1.3 &
  @prop co to boatman/R 260 arc=.05
  @wait 700
  @cam boatman near
  @act boatman think 4 &
  : 我掏出一张地铁卡，一枚一元硬币，半包纸巾。
  老艄公: 这个亮。啥钱？……菊花刻得倒细。
  > 他收下了那枚硬币。我不敢想以后哪位考古的同行会挖到它。
  @prop co off
  @set c6_coin
? 你不如问他，坐过几回船没吐。
  @heart qi 1
  @cam libai near
  @act libai startle 1 &
  李白|serious: 贾淳。
  @cam boatman near
  @act boatman laugh 1.8 &
  老艄公|laugh: 哈！晕船？早说！晕船的我最爱拉，不敢乱跑。
老艄公: 算了。看你这把白胡子，放回来的吧？
@prop sh at libai/R model=pardon
@cam libai hands
@act libai dust 1.6 &
@wait 900
@prop sh off
: 李白没说话。
@cam boatman near
老艄公|normal: 上水的时候，我拉过好些个你这样的。
老艄公: 下水的，你头一个。
@act boatman beckon 1.6 &
@cam boatman~libai mid
老艄公: 不要钱。上来。那位白毛的，坐中间！你要敢站，我拿你当桅杆使。
@set c6_fare
@bond libai 1
@quote 老艄公: 上水的时候，我拉过好些个你这样的。下水的，你头一个。
@cam free

## ch6_board
@cam libai mid
@if !image.caiyun
  李白: 等等。先别上船，抬头。
  @act libai pointup 2.4 &
  @cam libai back
  : 云已经红到了头顶，再有一刻就要散。
  @image caiyun
@end
@goto me libai d=1.05
@cam libai~me near
李白: 你说，江陵离这儿多远？
我: 书上说，一千二百里。
@cam libai near
李白: 来的时候，上水。有块石头像头[[黄牛|z_huangniu]]，我看了它三天三夜。
李白: 早上开船，它在那儿。晚上靠岸，它还在那儿。头发就是那几天白的。
@act libai cheer 1.5 &
李白|laugh: 今天我要坐在船头，看它从我眼前“嗖”地过去！
老艄公: 坐中间！
李白|sad: ……坐中间，看它过去。
@prop gg at boatman/R model=ginger scale=1.6
@cam boatman~me mid
@act boatman throw 1.3 at=me &
@wait 550
@act me take 1.2 &
@prop gg to me/R 420 arc=.6
@wait 600
: 一块老姜。
老艄公: 含着。止吐。还有一样好处，含着就说不了话。
@goto me libai d=.9
@act me give 1.4 at=libai &
@wait 500
@act libai take 1.2 &
@prop gg to libai/R 260 arc=.05
@wait 500
@act libai drink 1.4 &
@wait 600
@prop gg off
@item laojiang 1
? 上船。
  @goto libai boat &
  @goto boatman boat+-.6,0,-1 &
  @goto me boat+.8,0,-.8
  @fade paper 350
  @api board
  @pose libai idle
  @cam boat wide
  @fade clear 500
  @act boatman push 2 &
  @sfx oar
  @wait 500
  @sfx splash
  @api shove 15 6000 &
  @wait 1500
  @wait 700
  @act libai cheer 2.4 &
  @cam libai low cut
  @wait 2600
  -> ch6_rapids
? 再看一眼白帝城。
  李白: 看吧看吧。看完就不许回头了。

## ch6_rapids
@set c6_boarded
@novel 船一离岸，码头就没了，不是远了，是没了，叫云收走了。老艄公站在船尾，一篙下去骂一句，骂水，骂石头，骂风，骂坐在中间那个又想站起来的人。每一句都不重样，每一句骂完，船就刚好从石头边上让过去。后来我明白了，他是在跟那条江说话。他们认识太久，已经不会好好说了。
@fade paper 600
@mode rapids
@if result=='win'
  @set c6_rapids win
  @heart hao 1
  @bond libai 2
  @pose libai sit
  @cam boatman mid
  @act boatman laugh 1.6 &
  老艄公|laugh: 行啊！瞧着白白净净，手底下倒不糊弄。
  @cam libai near cut
  李白|laugh: 我的人！我二十五岁就认得！
@else
  @set c6_rapids wet
  @heart qi 1
  @bond libai 2
  @pose libai sit
  @cam boatman mid
  @act boatman scold 1.6 &
  老艄公: 好嘛，三峡的石头，你挨个儿去问了好。
  @cam libai near
  @fx drip libai+0,1.2,0 1
  @act libai wipe 1.8 &
  李白|laugh: 湿透了！痛快！贾兄，你头上有条鱼。
  @cam me near
  @act me take 1.3 &
  @wait 700
  @fx splash me+.9,0,0 .3
  > 真的有。很小。我把它放了回去。
@end
@image qingzhou
@image wanshan
@cam libai wide
: 船从最后一道窄门里出来，水忽然宽了，声音也跟着远了。
@cam libai mid
@act libai cough 1.8
@fx splash libai+.8,-.2,.1 .3
@act libai wipe 2 &
: 他用江水抹了把脸，慢慢坐直。
李白: 听。
@look libai libai+0,1.5,-12
@cam libai close
: 猿还在叫。可是已经在后头了，一声比一声薄。
@image yuansheng
@look libai none
@cam libai~me near
李白: 刚才那块黄牛石头，你看见没有？
我: 没有。太快了。
李白|smile: 我也没有。
@prop gg at libai/R model=ginger scale=1.6
@act libai drink 1.2 &
@cam libai near
@wait 600
: 他把老姜从嘴里拿出来，握在手里。老艄公难得没有骂人。
@prop gg off
@pose libai idle
@cam libai back
@fx breath libai+0,1.2,.3 .6
@act libai recite 5 &
@wait 900
李白: 朝辞白帝……
@wait 700
@cine c6_baidi
@poem c6_baidi
@illus c6_baidi
@codex z_jiangling
@codex z_yuan
@if flag.c6_rapids=='win'
  @novel 我掌了一段舵。说是掌舵，其实是老艄公骂到哪儿，我推到哪儿。礁石一块一块从船边擦过去，近得能看清上头的青苔。最快的那一截，浪把船托起来，底下忽然没有了声音，我听见他在前面放声大笑，两只手都松开了船舷。五十九岁的人，刚从死路上折回来，头一件事是松手。
@else
  @novel 三峡的石头我们差不多挨个儿拜访了一遍。船进了半舱水，老艄公一边舀一边骂，骂到后来自己也笑了。他湿得像只鸟，白头发贴在脸上，还要站起来数后头的山。数到第几重就乱了，又从头数。我拽着他的腰带。那条带子已经比在嵩山时多打了三个眼。
@end
@novel 他吐了一路。这件事诗里没有写。诗里也没有写老艄公，没有写那块姜，没有写有人死死拽着他的腰带。他只写了云、猿、山和一条船。我原先以为诗人是把经过的事记下来，那天才晓得，他是把重的东西一样一样扔下水，船才走得那么轻。
-> ch6_night

## ch6_night
@set c6_night
@fade paper 900
@time night
@music none
@warp player night
@warp libai night_b
@warp boatman night_c
@pose libai sit
@wait 300
@goto me libai+.95,0,.1 now face=fire
@pose player sit
@cam libai~me near cut
@fade clear 1200
: 天黑以后，船靠在一片石滩上。老艄公生了火，去船尾补漏。
老艄公: 江陵？早着呢！顺风也得两天！
> 按那首诗的说法，这会儿我们该在江陵城里了。
@cam libai near
@act libai cough 2
: 他拿袖子掩着，掩得太快了。
@pose player idle
@cam free

## ch6_boatman_night
@prop kn at boatman/R model=stick scale=.6
@cam boatman side
@act boatman knock 1.6 &
老艄公: 看什么，补船呢。你们那位先生，一天吐了我三舱。
@cam boatman near
我: 到江陵，真要两天？
老艄公: 他要再吐，三天。
我: 他诗里写，一日就到了。
老艄公|surprise: 啥？那是哪家的船？
@wait 500
老艄公: ……算了，叫他写。写快些好。路上那些事，记它作甚。
@if flag.c6_coin
  @prop co at boatman/R model=coin scale=1.8
  @act boatman think 1.8 &
  老艄公: 你那个亮钱，我给孙女留着。她属菊花的。
  > 没有这个属相。我没敢问。
@end
@prop kn off
@prop co off
@cam free
@set c6_boatman
@heart jing 1

## ch6_fire
@goto me libai+.66,0,.16 face=libai
@pose player sit
@cam libai near
我: 一日还？
李白: 嗯。
我: 老丈说还得两天。
李白|smile: 他算的是船。我心里只走了一日。
李白: 来的时候，每一里我都认得。回去，一里也不想认得了。
@set c6_fire
@prop stk at libai/R model=stick
@cam libai~me near
@act libai give 1.5 at=fire &
@wait 550
@prop stk to fire 420 arc=.12
@fx spark fire .8
@prop stk off
: 他等着我开口。像是知道我袖子里有东西。
@prop cp at libai+.25,.02,.4 model=cup scale=1.35
@act libai pickup 1.6 &
@wait 750
@prop cp to libai/R 260 arc=.04
@wait 700
@face libai me
@cam libai~me hands
@act libai give 2.2 at=me &
@wait 900
@act me take 1.6 &
@prop cp to me/R 420 arc=.02
@fx breath me/R .5
@wait 700
李白: 江水，烧开的。凑合。
@quote 李白: 他算的是船。我心里只走了一日。
@cam libai near
@prop cp to me+.3,.02,.3 300 &
我: 子美托我带句话。
李白|surprise: 你见着他了？在哪儿？
我: 长安。困在城里，后来走出来了，穿着一双破麻鞋，去了凤翔。
李白: 他托你说什么？
@cam me near
我: 他说，石门那天你没有回头，他知道的。
@wait 900
我: 他说，你背挺得那么直，一看就是忍着。
@cam libai~me near
@act libai sad 6 &
: 江水响了好一会儿。李白的背慢慢弯下去一点。
李白: ……他那个人。
@if flag.one_more_day
  我: 多出来的那天，他听你的，没有记。所以他天天想一遍，怕忘了。
  @cam libai near
  李白|sad: 早知道，就让他记了。
@end
@bond libai 2
@bond dufu 4
我: 你写给他的那三首，他也看见了。
李白: 哪三首？
我: 数酒坛的那个。
李白|smile: 他知道自己数错了？
我: 知道了。
@cam libai near
@act libai clap 1.6 &
李白|laugh: 好！我憋了十几年！
@if flag.dufu_draft
  我: 子美有张纸，叫我替他收着。他说，哪天你不热闹了，再给你看。
  李白|smile: 我看着像不热闹了？
  @act libai cough 1.6
  @prop dp at me/R model=draft
  @cam libai~me hands
  @act me give 1.6 at=libai &
  @wait 600
  @act libai take 1.4 &
  @prop dp to libai/R 300 arc=.02
  @wait 700
  @face libai fire
  @cam libai near
  @act libai think 12 &
  : 那张纸在嵩山的草里滚过，叫我折了十四年。他凑近火，一个字一个字地看。
  李白: “痛饮狂歌空度日，飞扬跋扈[[为谁雄|d_feiyang]]。”
  @wait 1500
  李白: 他骂我呢。
  我: 他不敢给你看。
  李白|smile: 有什么不敢。骂得好。
  @wait 900
  李白: ……为谁雄。这个人，那会儿就看出来了，也不说一声。
  @rest libai
  @cam libai hands
  @act libai dust 1.8 &
  @wait 900
  @prop dp off
  : 他把纸折好，没有还给我。
  @item dufu_poem -1
  @bond libai 3
  @bond dufu 5
  @novel 那张纸我替杜甫收了十四年，按我的日子算，是不到十天。“痛饮狂歌空度日，飞扬跋扈为谁雄。”他就着火看了很久，先说他骂我呢，又说骂得好。然后他把“为谁雄”三个字单独念了两遍，像有人在黑地里问了他一句话，他一时没有答上来。
@end
我: 他还写过，“[[何时一樽酒|d_lunwen]]，重与细论文”。
@cam fire near
@fx spark fire 1
@sfx fire
: 火里有根柴塌了下去。
李白: 明年吧。我那会儿是这么说的，明年又不是见不着。
@cam libai~me near
@face player fire
@act me warm 5 &
> 我知道他们没有再见。我把手伸到火上去烤，好让它有点事做。
? 他过得苦，可是每天都在写。
  @heart qing 1
  李白: 那就好。苦归苦，别停。
  李白: 停下来，苦就真是苦了。
? 他还欠你一顿酒。
  @heart hao 1
  李白|laugh: 是我欠他。你别替我赖账。
? （往火里添一根柴，不说话）
  @heart jing 1
  @prop stk at me/R model=stick
  @act me give 1.5 at=fire &
  @wait 550
  @prop stk to fire 420 arc=.12
  @fx spark fire .8
  @prop stk off
  @cam libai~me near
  : 两个人看着同一团火。过了很久，他把脚往火边挪了挪。
@if flag.burned
  @prop cp off
  -> ch6_burned
@end
@prop cp off
-> ch6_girl

## ch6_burned
@cam me near
> 有件事，我从长安一路揣到这里。
我: 你有些诗，抄好了收在长安。整整一箱。
我: 我烧了。
李白|surprise: 烧了？
我: 倒春寒。地窖里有十三个孩子，没有炭。
@look libai me
@cam libai close
: 他看着我。江水在黑地里响。
李白: 暖不暖？
我: ……暖。
李白|smile: 那就是好诗。
@wait 700
@look libai none
@cam libai~me near
@if flag.c5_burn_how=='read'
  我: 烧之前，一张一张念给他们听了。骑驴撞县官轿子那首，他们都笑了。
  李白|laugh: 我就说那首好！他们都说太闹，劝我扔了！
@elif flag.c5_burn_how=='memorize'
  我: 我想背下来的。一首也没背全。
  李白: 背它做什么。我再写就是了。
  @act libai cough 2
@else
  我: 抄诗的姑娘自己放进去的。她抄了好些年。
  李白: 你见着她，替我赔个不是。叫她白费了笔墨。
@end
@bond libai 4
@set c6_told_burn
@quote 李白: 暖不暖？……那就是好诗。
@novel 我把烧诗的事告诉了他。这句话我在心里排演过好几遍，准备好了挨骂，也准备好了他不骂。他只问我暖不暖。我说暖。他点点头，说那就是好诗。后来他翻了个身，背对着火，我以为他睡着了，听见他小声地在数：“有一首写丹阳的……有一首写雪的……”数了没有几首，不数了。
-> ch6_yongwang

## ch6_girl
@cam libai~me near
我: 长安有个姑娘，替你守着诗稿，跟别人的一起，六口箱子。最冷那夜也没有动。
李白|surprise: 守它干什么？又不下蛋。
我: 就是那年上元夜，卖灯的小孩。
李白|smile: 啊，提一串灯，嘴比灯还硬的那个。
@act libai nod 1.2 &
@cam libai near
李白: 那就放心了。她手里的东西，丢不了。
@bond libai 2
@bond xiaoman 3
@novel 我跟他说，小满把他的诗稿守住了，最冷的那个晚上也没有动。他先是说守它干什么，又不下蛋。过了一会儿他问，几箱？我说六箱，不全是你的。他说哦。又过了一会儿他说：“里头有几首不好的，你叫她扔了。”我问哪几首。他想了半天，一首也没想出来。
-> ch6_yongwang

## ch6_yongwang
? 问他：为什么去[[永王|z_yongwang]]那里？
  @heart qi 1
  @cam libai near
  @act libai pointup 1.4 &
  李白: 他派人上庐山，请了我三回。三回！
  李白: 我想，总算有件事，非我不可了。
  @wait 500
  李白|sad: 其实换谁都行。他们缺一个会写诗的。
  我: 后悔吗？
  李白: 坐牢的时候后悔。出来又忘了。
  李白|smile: 我这个人，不长记性，只长头发。
  @bond libai 2
? 让他早点睡。
  @heart qing 1
  李白: 你管我。……外头是不是有月亮？
  我: 让山挡着呢。
  李白: 山挡不了一夜。
  @bond libai 1
@cam libai side
@act libai cough 1.8
@act libai cough 2 &
: 这回没来得及掩。
我: 多久了？
@cam libai near
李白: 姜呛的。
> 那块姜，天没黑他就偷偷扔进江里了。我看见的。
@look me libai
@cam libai~me near
李白|normal: 贾兄，你别看我，看水。
李白: 你看人的时候，有时候像在算日子。别算。
@look me fire
? 好，不算。
  @heart hao 1
  李白|smile: 说好了。
? 你还想去哪儿？
  @heart qing 1
  李白: 洞庭。宣城。[[敬亭山|d_jingting]]还没看够。
  李白|smile: 你看，够我忙的。你慢慢来，不着急。
? （把外衣披在他肩上）
  @heart qing 1
  @pose player idle
  @prop coat6 at me/L model=cape
  @goto me libai+.1,0,-.5 face=libai
  @cam libai full
  @act me give 1.5 at=libai &
  @wait 550
  @prop coat6 to libai/B 350 arc=.1
  @act me pat 1.4 at=libai
  @goto me libai+.66,0,.16 face=libai
  @pose player sit
  @cam libai~me near
  @act libai pat 1.3 at=libai+0,0,.4 &
  @set c6_coat
  : 是在长安换的旧袍子，补过两回。他摸了摸料子。
  李白: 不如你头一件。那件轻得像没有。
@bond libai 2
@if flag.burned
  @novel 夜里江声很大。火小下去以后，咳嗽就藏不住了，一声一声，隔着火堆递过来。他说是姜呛的，我说哦。我修过许多古书，知道纸在坏之前是什么声音：不是脆响，是闷的，一翻动就掉一点粉。我躺在石头上听他咳，听见自己又在算日子。他叫我别算。我就去数江对岸的山，天太黑，一重也数不出来。
@else
  @novel 夜里江声很大。他说起永王，说起浔阳的牢房，都当笑话讲，讲到好笑的地方自己先笑，一笑就咳。火快灭的时候他睡着了，睡相很差，占了大半块干地方。我坐着守火。修书的人看见纸发黄，会忍不住估一估它还有多少年。我也这么看了他一眼，然后赶紧去看江。
@end
@look me none
@cam cat mid
@goto cat libai+.45,0,.55
@pose cat sleep
: 火低下去了。墨团在他脚边盘成一团。
李白|smile: 走之前叫我一声。你每回都不叫。
> 该走了。纸边已经从江面上漫过来了。
@pose libai lie
@pose player idle
@cam free

## ch6_part
@pose libai lie
@cam libai full
? 叫他一声，然后走。
  我: 太白，我走了。
  @act libai wave 2.4 &
  @wait 500
  @cam libai~me mid
  : 他没睁眼。
  李白|smile: 下回，早点来。
  @bond libai 1
  @novel 我叫了他。他没有睁眼，举起一只手晃了晃，像赶蚊子，又像在船头跟谁打招呼。“下回，早点来。”他说。纸从江上漫过来，先没了对岸的山，再没了船，最后没了火。那只手是最后不见的。
  -> ch6_leave
? 再坐一会儿。
  @prop stk at me/R model=stick
  @act me give 1.5 at=fire &
  @wait 550
  @prop stk to fire 420 arc=.12
  @fx spark fire .8
  @prop stk off
  : 江声还是那么大。你往火里添了一根柴。

## ch6_leave
@heart qing 1
@illus shot
@fade paper 1600
@chapter ch7

## ch6_cat
: 墨团在闻老艄公的鱼篓。闻完，很有礼貌地坐下来等。

## ch6_wall
: 城墙的土里夹着碎瓦。公孙述在这儿称过帝，说井里冒白气，是白龙。
> 于是叫[[白帝城|z_baidicheng]]。一口井冒气，管了两千年。
@codex z_baidicheng
