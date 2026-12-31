// 外传 · 白雪歌送武判官归京。bx_ 开头的只在这一趟里用；x_ 开头的一直记着。

## bx_start
@time day
@cam start wide
@fade clear 1600
: 草是白的。没下霜，它自己就这个颜色，齐腰高，一直长到城墙底下。
> 我站在草里，正想着这是哪儿。
@api front &
@wait 900
: 然后风来了。先听见的，后看见的。
: 草一排一排跪下去，从天边跪到我跟前。咔，咔，咔。
> “北风卷地白草折。”我背过。背的时候，没想到它有声音。
@set bx_wind true
@prop cao at chen/L model=grass_b
@hand chen chen+.04,1.1,.3 LR stay &
@goto horse field+.9,0,.2 speed=1.4 face=field_b &
@cam chen mid
: 风过去，草矮了一截，露出一个人，抱着一捆草，牵着一匹马。
@goto horse field_b+1.5,0,-.7 speed=1.7 face=me &
@goto chen field_b speed=1.8
@face chen me
@face me chen
@cam chen~me mid
陈金: 你也来割草？
我: 我路过。
陈金: 这儿没有路。
@look chen me+0,.2,0
@wait 600
@look chen me+0,.95,.15
: 他把我从头看到脚，看到手的时候，眼睛亮了。
@look chen none
陈金: 会写字不会？
? 会一点
  陈金: 一点就够。马的事，用不着大字。
? 看写什么
  陈金: 写马。吃了多少，写多少。
@prop cao to field_b+-.75,.09,.25 380 arc=.1
@cam chen near
@hand chen chen/B R 700
@prop zh at chen/L model=sheet
@prop bi at chen/R model=brush
@hand chen chen+-.08,1.12,.32 L stay &
@hand chen chen/H R 1900 &
: 他从怀里掏出一张纸，一截秃笔。笔尖是冻的，他放嘴里含化了。
@cam chen~me mid
@hand chen none
@act chen give 1.2 at=me &
@act me take 1.2 at=chen &
@wait 600
@prop zh to me/L 260
@prop bi to me/R 260
陈金: 岑判官的马，七匹，吃了青麦三斗五升。底下空着，我自己来。
@cam me near
@act me write 2.6 &
@wait 1500
: 我写了。
@act me give 1 at=chen &
@act chen take 1 at=me &
@wait 450
@prop zh to chen/L 260
@prop bi to chen/R 260
@wait 500
@goto chen horse+-.62,0,.05 speed=1.8 face=horse
@cam chen mid
@look chen chen/L
: 他接过去，正着看，倒着看。
@look chen none
@prop zh to horse+-.16,1.2,.05 260
@hand chen horse+-.2,1.24,.05 R rub=.03 2600 &
: 他趴在马背上，画了两个字。
@face chen me
@prop bi off
@prop zh to chen/R 220
陈金: “陈金”。这两个字我会。别的字不会。
@goto me chen d=1.1 speed=1.6
@hand chen chen+.05,1.15,.36 R stay &
@look me chen/R
@look chen chen/R
@cam chen hands
> 这张纸我见过。在博物馆的玻璃柜里，剪成半个圆，缺了一只角。
@codex x_bx_maliao
@cam chen~me near
@look me none
@look chen chen+0,3.2,1.2
陈金: 你抬头。
@weather snow
@look me me+0,3.2,1.2
@wait 700
@prop xue at chen/L model=snowbit
@look me chen/R
@look chen chen/R
@cam chen hands
: 一粒白的，落在账上。又一粒。
@prop xue off
@look me none
@look chen none
@cam chen~me mid
陈金: 八月。
我: 八月。
陈金: 天不识字，没看过历书。
@codex x_bx_nian
@set bx_snow 0.35
@prop zh off
@hand chen none
@cam horse mid
@act horse toss &
陈金: 平安，走。
@sfx horse_far
: 应声的是那匹马。
我: 它叫平安？
@hand chen horse+-.25,1.35,.55 R rub=.05 2200 &
陈金: 我起的。叫得贱，好养活。
@face chen me
陈金: 岑判官缺个写字的。进东门，往右，头一顶带蓝边的帐。
@prop cao off
@set bx_met true
@cam free
@novel 我掉进一片白草里。北风来的时候，草是一排一排断的，有声音，像很多人同时折断了筷子。然后下雪了，那天是八月。头一个跟我说话的人叫陈金，他会写两个字，刚好是他的名字。

## bx_cook
@prop bing at cook/R model=bread
@cam cook mid
@act cook knock 1.6 &
: 火长拿一块胡饼敲锅沿。当，当，当。
火长: 开饭！听听这声儿。去年的饼。
@prop bing off
? 掰一块，泡在汤里
  火长: 懂行。泡到半夜，它就肯了。
? 这个能防身
  火长: 上月真有人拿它砸跑一条狼。
  火长: 狼后来又回来了。来找饼。
火长: 这风，天天从文书帐那头刮过来，直刮到中军帐。
火长: 昨天刮来三张公文。我拿去引火了，火挺旺。
火长: 你别跟岑判官说。
@set bx_cook true
@cam free

## bx_tongue
@cam bing near
: 一个兵弯着腰，脸贴在一副铁衣上，一动不动。
我: 你在干什么？
小兵: 唔。
我: 你在闻它？
小兵: 唔唔唔。
> 他舌头粘住了。
? 替他呵气
  : 我朝铁甲呵了七八口。他的舌头一点一点回来了。
? 去锅里舀碗热汤，浇
  : 汤浇上去，甲片上立刻多了一层冰。
  小兵: 唔！
  : 还得呵气。我呵了七八口，他的舌头一点一点回来了。
小兵|sad: 他们跟我打赌，说都护的铁衣是咸的。
我: 是咸的吗？
小兵: 是凉的。
: 他想了想。
小兵: 有点咸。
@set bx_tongue true
@cam free
@novel 都护的铁衣放在帐外，冷得没有人肯穿。有个兵打赌去舔，把自己挂在了上面。他说铁衣有点咸。后来岑参写“都护铁衣冷难着”，没有写舌头的事。

## bx_desk
@warp me desk_me
@pose player sit
@prop bi at cen/R model=brush
@prop yan at cen+-.17,.46,.5 model=inkstone
@hand cen cen+-.17,.62,.46 R stay &
@look cen cen+-.17,.5,.5
@cam cen near
: 帐里有个人，在跟一支笔较劲。
@hand cen cen+-.17,.72,.44 R stay rub=.03 &
岑参: 松口。……松口。
@prop yan to cen+-.17,.66,.46 500
@hand cen cen+-.17,.84,.42 R stay &
: 笔冻在砚台里了。他一提，砚台跟着起来了。
@look cen me
@prop yan to cen+-.17,.46,.5 400
@hand cen none
@cam desk wide
岑参: 来得好。会写字？
@act me nod .8 &
我: 会。
岑参: 会呵气吗？
@prop yan off
@prop bi off
@cam ink near
岑参: 武判官明天归京。沿路换马，全凭这张牒。
岑参: 我写，你呵。墨一硬，就写不下去了。
@mode x_he
@cam ink near
岑参|smile: 成了。就是这儿不好看。
: 名字的地方，冻着一个墨疙瘩。上头还有半个字，涂掉了。
> 涂掉的半个字，是个“山”。
? 您刚才要写“岑”
  @set bx_shan true
  @cam cen near
  : 他拿袖子把那儿盖住了。
  岑参: 手顺。自己的名字，写惯了。
  @wait 1000
  > 归京的牒。他写着写着，写成了自己。
? （装作没看见）
  @cam cen near
  : 他看见我看见了。
  岑参: 天冷。手不听话。
岑参: 我头一回来安西，路上碰见个回京的使者。没有纸，没有笔。
岑参: 我说，替我报个平安。他说，好。
岑参|smile: 就是这位武判官。这个人情，我见一回，谢一回。
> “马上相逢无纸笔，凭君传语报平安。”原来那个使者，姓武。
@codex x_bx_shizhe
岑参: 今晚到中军帐里睡。一个人睡一顶帐，明早得拿锄头刨。
@set bx_desk true
@set bx_snow 0.7
@pose player idle
@cam free
@novel 那天我替人呵墨。岑参写一张牒，给武判官归京用。墨冻得比字快，我一口气，他两三个字。写到名字，墨偏偏冻成了疙瘩，前头还有半个涂掉的“山”。我后来一直想，这张牒送到驿站，人家看见的是谁。

## bx_night
@fade paper 900
@time night
@weather none
@music none
@set bx_night true
@api mise
@warp me hall_me
@pose player sit
@cam hall wide
@fade clear 1200
: 中军帐里睡了十来个人，一只猫。被子是锦的，好看，薄。
@prop qiu at gen/B model=cape
@cam gen near
将军: 我这件狐裘，拿两匹马换的。
@act gen hug 1.1
@act gen cough 1 &
: 他裹紧了，打了个喷嚏。
小兵: 将军，暖和吗？
将军: 一只狐狸，能有多大。
火长: 往里挤挤。再挤挤。这是谁的脚？
: 没有人承认。
@prop yi at seat_wu+0,.38,.72 model=yi_fold
@prop deng at seat_wu+-.55,.38,.85 model=lamp_
@look wu yi
@hand wu seat_wu+0,.56,.64 LR rub=.07 stay &
@cam wu mid
: 武判官没睡，在收行李。衣裳一件一件叠好，叠好了，又打开。
@look wu me
@cam wu near
武判官: 睡不着？
我: 冷。
武判官: 明晚上，我就不在这儿冷了。
? 家里什么样？
  武判官: 门口两棵梨树。我走那年，刚够着墙头。
? 高兴吧？
  武判官: 高兴。……腿不大高兴。它想明天走慢点。
  武判官: 家门口有两棵梨树。走那年，刚够着墙头。
? 我叫贾淳。您叫什么？ {if again}
  : 他抬起头。帐里没有风。
  @set bx_name true
  @know x_baixue_name
  : 他说了。我听得清清楚楚。
  武判官: 你是头一个问的。都叫我武判官。叫着叫着，我也忘了。
  > 我记住了。书上没有，我写在这儿，也没有人信。
  武判官: 家门口有两棵梨树。走那年，刚够着墙头。
我: 岑判官说，那年是您替他报的平安。
@hand wu none
@look wu yi
@wait 900
: 他叠衣裳的手停了。
@look wu me
武判官: 逢人就说？
我: 见一回，说一回。
武判官: 嗯。
@look wu deng
@hand wu deng R 1600 &
@wait 500
@prop deng off
: 他把手边那盏灯吹了。
@fade black 1000
@prop yi off
@prop qiu off
@look wu none
@set bx_dawn true
@set bx_snow 1
@api mise
@time dawn
@pose player idle
@warp me hall_me
@wait 700
@cam me mid
@fade clear 2200
: 我是被静醒的。
> 风没有了。鼾声也没有了。像有人把声音都收走了。
: 珠帘底下积了一小溜雪，是夜里自己进来的。罗幕湿了半边。
@cam free
@novel 十几个人挤一顶帐，被子薄，狐裘也不暖，谁的脚搭在谁身上，没有人承认。武判官一夜没睡，叠他那几件衣裳。他家门口有两棵梨树。天快亮的时候我醒了，是被静醒的。

## bx_bloom
@set bx_saw true
@cam elm wide
@api bloom 1 &
@wait 2600
: 院里这几棵榆树，昨天还挂着黄叶子。
> 我先以为是雪。看久了，就不是了。
@wait 1200
: 一朵一朵，从近处开到远处，翻过城墙，还在开。
> 是梨花。
@image x_lihua
: 没有人说过这句话。这会儿，还没有。
? 去叫武判官。他家门口有两棵
  @set x_baixue_wake 'wu'
  @road x_baixue_wu
  -> bx_wake_wu
? 去叫岑判官。这个得有人写
  @set x_baixue_wake 'cen'
  @road x_baixue_cen
  -> bx_wake_cen
? 谁也不叫
  @set x_baixue_wake 'none'
  @road x_baixue_alone
  -> bx_wake_none

## bx_wake_wu
@set bx_wusaw true
@fade paper 600
@warp me elm_b
@show wu elm
@pose wu idle
@prop bei at wu/B model=quilt_on
@fade clear 900
@cam wu mid
: 他披着被子出来，一只脚穿着靴子。
武判官: 谁家的……
: 他没说完，往前走。走得很快，像在走一条走熟了的路。
@goto wu elm_b speed=2.2
@cam wu mid
@act wu reach 2
: 走到树底下，伸手去摸。
@wait 900
武判官: 烫的。
: 冰到了头，就是烫的。他把手缩回来，看着手心化开的水。
武判官: 我当是到家了。
@wait 1400
: 他在那儿站着，被子上落了一层花。
@memo wu x_baixue_pear
@heart qing 1
@novel 我把武判官叫起来看花。他披着被子，穿着一只靴子，往前走了好几步，走得像回家。摸到树枝，他说是烫的。后来岑参写“千树万树梨花开”，天下人都看见了花。我看见的是一个人缩回来的手。
-> bx_woke

## bx_wake_cen
@fade paper 600
@warp me elm_b
@show cen elm
@pose cen idle
@fade clear 900
@cam cen mid
@act cen dust 2.4 &
: 他出来，看了一眼，就开始在身上摸。袖子，怀里，腰带。
@act cen hug 1.2 &
: 没有纸，也没有笔。他摸了三遍。
岑参: 昨晚谁在这儿种树了？
我: 种了一城。
岑参: 忽然一夜……不对。
@act cen shake 1.2 &
: 他自己跟自己摇头。
岑参: “忽如”。忽如一夜。
? 有什么不一样？
  岑参: “忽然”，是春天真来了。
  岑参: “忽如”，是我知道它没来。
? 有人记成“忽然”
  岑参: 那他比我高兴。
  岑参: “忽如”，是我知道它没来。
@wait 1000
: 他说完，还是站着看，看了很久。
@memo cen x_baixue_ruru
@codex x_bx_huru
@heart jing 1
@novel 我把岑参叫起来看花。他没带纸笔，摸了三遍。“忽如一夜春风来”，他先说的是“忽然”，自己改了。他说一个是春天真来了，一个是他知道没有来。可他站在树底下的样子，不像知道。
-> bx_woke

## bx_wake_none
: 我一个人看了一会儿。
@wait 2600
: 帐子后头，有人咳了一声。
@show cen elm_b
@pose cen idle
@cam cen mid
: 岑参站在那儿。雪没到脚面，来的脚印已经填平了。
我: 您什么时候来的？
岑参: 比你早一个时辰。
我: 怎么不叫人？
岑参: 怕他们说话。
@wait 1600
: 我们就都没有说话。
@bond cen 2
@heart jing 1
@codex x_bx_huru
@novel 榆树开了梨花，我谁也没有叫。看了半天，才发现岑参站在帐子后头，比我早一个时辰，脚印都填平了。我问他怎么不叫人，他说怕他们说话。那是我们聊得最好的一次。
-> bx_woke

## bx_woke
@set bx_woke true
@cam free

## bx_ice
@prop bei off
@goto cen ice
@cam ice wide
: 冰从崖上挂到底，一道一道，青的。底下是裂了又冻、冻了又裂的纹。
岑参: 你看。百丈。
我: 您量过？
岑参: 扔过一块石头。没听见响。
我: 也许是落在雪上了。
: 他想了想。
岑参: 那就二百丈。
@codex x_bx_hanhai
@set bx_ice true
@cam free
@novel 岑参领我看冰。他说有百丈，因为扔下去的石头没有响。我说也许落在雪上了，他说那就二百丈。写进诗里，又成了百丈。我猜是二百丈念着不顺。

## bx_wall
@cam wall_top wide
: 从城头往北看，树一直白到看不见的地方。
> 归京的路在另一头，往东。绕过那道山梁，人就没了。
@codex x_bx_luntai
@set bx_wall true
@cam free

## bx_flag
@cam yuan wide
: 辕门口的红旗冻住了。我弹了一下，当的一声。
: 它硬邦邦地伸着，指着中军帐。
> 风已经走了。旗还记得它往哪儿去。
@set bx_flag true
@cam free

## bx_feast
@if !flag.bx_flag
  @call bx_flag
@end
@fade paper 800
@set bx_feast true
@api mise
@time day
@warp me hall_me
@pose player sit
@cam hall wide
@sfx crowd 0.5
@fade clear 1100
: 送客的酒。炭火烧得人脸疼，后背还是冷的。
@cam gen near
将军: 拿我的角弓来！送人，得射一箭。
@pose gen idle
@prop gong at gen/L model=jiaogong
@cam gen mid
@wait 500
@tremble gen .09
: 弓抬上来了。将军拉，没动。
@tremble gen none
将军: 天太冷。筋冻硬了。
@prop gong off
@prop gong at cook/L model=jiaogong
@pose cook idle
@cam cook mid
@tremble cook .1
: 换了个人拉，也没动。
@tremble cook none
火长: 六月里也没动。
@prop gong off
@pose cook sit
@pose gen sit
@cam gen near
将军: 六月太热。
@cam pipa near
: 胡琴、琵琶、羌笛一起响，三个人三个调。手冻的。
: 弹着弹着，手暖了，才合到一处。
@cam cen mid
岑参: 诸位。这一杯，敬武判官。
@act cen toast 1.8
岑参: 那年我初出塞，马上相逢，没有纸笔。是他，把平安报到我家的！
@sfx clink
@prop bei2 at wu/R model=cup
@cam wu mid
@pose wu idle
@act wu drink 1.6 &
: 满帐叫好。武判官站起来，喝了。
@act cen toast 1.4 &
岑参: 再敬一杯！替我报过平安的人！
@act wu drink 1.4
@act wu stumble &
: 又喝了。这回没有站稳。
@prop bei2 off
武判官: 我去看看马。
@goto wu door speed=1.8
@hide wu
: 珠帘一响，他出去了。
@cam cen~me mid
岑参: 我给他写了首诗，还差两句。墨呢？
: 墨在文书帐里。
岑参: 出门，三十步。劳你跑一趟，墨冻了就没得写了。
@pose player idle
@bond wu 1
@set bx_leg 1
@set bx_white true
@fade paper 700
@api mise
@warp me door
@cam free
@fade clear 1400
: 我掀开帘子。外头没有了。
> 不是黑了。是白了。
@mode x_baimang
-> bx_qumo

## bx_qumo
@fade paper 600
@set bx_indesk true
@warp me desk_me
@cam desk wide
@fade clear 900
@act me pickup 1.2
@prop hulu at me/R model=gourd
@cam me mid
@look me me/R
@wait 500
@hand me me/B LR 2400 &
: 砚台煨在火盆边上，墨是活的。我倒进小葫芦，塞进怀里，贴着肚子。
@look me none
@prop hulu off
@act me shiver .9 &
> 凉得我叫了一声。
@cam desk wide
@look me ink
: 案上有张纸，写了大半。最后是：
: “轮台东门送君去，去时雪满天山路。”
: 底下空着。
: 纸旁边压着一封旧信，叠口都磨毛了，正好摊开着。
? 看一眼
  @set bx_letter true
  @road x_baixue_xin
  @prop xin at me/L model=letter
  @look me me/L
  @cam me near
  : 家里的来信。字很小，说的是五年前的事。
  : “来了个牵马的老人。站在门口，喝了一碗水，说平安，就走了。”
  : “那匹马真瘦。”
  > 牵马的老人。不是武判官。
  @prop xin off
  @look me none
? 不看。那是别人的信
  : 我把它叠好，压回砚台底下。
  > 叠的时候，眼睛还是扫到四个字。“喝了碗水。”我没有往下看。
: 外头还是白的。风里头，好像有人在说话。
@set bx_leg 2
@fade paper 600
@warp me desk_out
@set bx_indesk false
@set bx_wuout true
@api mise
@cam free
@fade clear 900
@mode x_baimang
-> bx_wu

## bx_wu
@api thick 1 now
@goto wu horse+.5,0,.72 now face=horse+0,0,.72
@hand wu horse+.02,1.42,.72 LR stay &
@goto me horse_c+-2.03,0,-2.19 now face=wu
@cam horse_c wide hold
@wait 700
: 马槽边上有个影子，抱着马脖子。
我: 武判官？
武判官: 站那儿。别过来。……看得见我的脸吗？
我: 看不见。
武判官: 那好说话。
@wait 900
: 风从我们中间过去。
武判官: 那年替他报平安的，不是我。
武判官: 我到了长安，先回的自己家。我娘杀了鸡。
武判官: 吃到第三天，我想起来了。叫了个牵马的老卒去的。
武判官: 他回来说，送到了。又说，有件事，他没跟人家讲。
武判官: 我没敢问是什么。
> 袖子是湿的。我知道。那个老卒记在本子上，又涂掉了。
武判官: 后来姓岑的见一回，谢一回。当着人谢。我就喝。
武判官: 一杯一杯，五年了。
? 他知道。案上有他家里的信 {if flag.bx_letter}
  @sfx horse_snort
  : 半天，只有马在喷气。
  武判官: 什么时候的信？
  我: 五年前的。
  武判官: ……那他敬的，是什么酒？
  @set bx_say 'self'
  @set bx_knew true
  我: 您自己问他。
? 您自己跟他说
  武判官: 说什么？说我娘的鸡炖得好？
  我: 就说这个。
  @set bx_say 'self'
? 我替您说
  武判官: 行。……等我走远了再说。
  @set bx_say 'me'
? 不用说。平安不是送到了吗
  : 雪里头，半天没有声音。
  武判官: 送到了。是送到了。
  @set bx_say 'none'
@if flag.bx_say=='self'
  @set x_baixue_say 'self'
  @road x_baixue_self
@elif flag.bx_say=='me'
  @set x_baixue_say 'me'
  @road x_baixue_me
@else
  @set x_baixue_say 'none'
  @road x_baixue_none
@end
@codex x_bx_wu
@hand wu none
武判官: 你在哪儿？伸手。
@goto me wu d=.85 speed=1.3
@hand me me+-.1,1.02,.4 R stay &
@face wu me
@hand wu me/R R stay &
@cam me hands
@wait 500
: 一只手摸过来，拽住了我的袖子。
@hand wu none
@hand me none
@api thick 0
@set bx_leg 3
@cam free
@mode x_baimang
-> bx_gate

## bx_gate
@fade paper 1400
@set bx_white false
@set bx_wuout false
@set bx_gate true
@api mise
@time dusk
@weather snow
@warp me gate_me
@cam gate_out wide
@fade clear 1800
: 酒散了，天也快黑了。风停了，雪还在下。
: 东门外头，平安已经备好了鞍。
@act horse paw &
@if flag.bx_ink
  @cam cen~me mid
  @hand me me/B R 700
  @prop hulu at me/R model=gourd
  @act me give 1.2 at=cen &
  @act cen take 1.2 at=me &
  @wait 600
  @prop hulu to cen/L 260
  : 我从怀里掏出葫芦。墨是活的，还带着肚子的热气。
  @cam cen mid
  岑参: 有纸，有笔，有墨。这回齐全了。
  @goto cen gate_cen+-1.4,0,-1.2 face=gate_cen+-1.4,0,-2
  @prop hulu off
  @prop zhi at gate_cen+-1.4,1.34,-1.86 model=sheet_wall
  @act cen write 4 at=gate_cen+-1.4,0,-2 &
  @cam zhi near
  : 他把纸按在城门上，提起笔，站了很久。
  @prop zhi off
  @prop jia at cen/R model=letter
  @cam cen~wu mid
  @goto cen gate_wu+-.95,0,.35 speed=1.9 face=wu
  @act cen give 1.2 at=wu &
  @act wu take 1.2 at=cen &
  @wait 600
  @prop jia to wu/R 260
  : 写完，折好，塞给武判官。
  @hand wu wu/B R 900 &
  @wait 500
  @prop jia off
  > 我看见了。还是那两个字。平安。
@else
  @cam cen~me mid
  @hand me me/B R 700
  @prop hulu at me/R model=gourd
  @hand me me+-.12,1.25,.42 R rub=.05 2600 &
  : 我从怀里掏出葫芦，倒过来。没有动静。冻成了一个葫芦样的墨。
  @prop hulu off
  @cam cen mid
  @act cen laugh 1.6
  岑参|laugh: 又没有纸笔了！
  岑参: 那还是老样子。到了京里，替我报个平安。
@end
@cam cen~wu mid
@if flag.bx_say=='self'
  @if flag.bx_knew
    武判官: 你早知道了。
    岑参: 知道什么？
    武判官: 那年不是我去的。
  @else
    武判官: 那年不是我去的。我叫了个牵马的老卒。
    : 陈金把脸扭过去，看马。
  @end
  @wait 1200
  岑参: 我知道。
  岑参: 家里来信说了。人家牵着马，喝了一碗水。
  武判官|angry: 那你还敬我！
  岑参: 平安是你托的人送的。不敬你，敬谁？
  岑参: 再说，我等着你骂我呢。
  : 武判官张了张嘴，哈出一团白气。
  武判官: 这回我自己送。送到你家门口，自己敲门。
  @bond wu 2
  @memo wu x_baixue_self
@elif flag.bx_say=='me'
  岑参: 武兄，到了京里——
  武判官: 知道。平安。
  : 他说得太快，说完，看了我一眼。
  @memo wu x_baixue_me
@else
  岑参: 武兄，到了京里——
  武判官: 知道。平安。
  : 两个人都笑了一下。谁也没有往下说。
  @memo wu x_baixue_none
@end
@cam chen near
陈金: 判官，它右前腿有旧伤。下坡，您慢点。
陈金: 它认生。您跟它说着话，它就走。
@if flag.t_pet_horse
  @cam horse~me near
  @act horse nod &
  : 平安把头伸过来，在我手心里闻了闻。
  陈金: ……它倒认得你。
  @cam chen near
@end
@goto chen wu d=.95 speed=1.7
@face wu chen
@prop sheng at chen/R model=rope
@cam chen~wu mid
@act chen give 1 at=wu
@wait 400
@act chen give 1.5 at=wu &
@act wu take 1.5 at=chen &
@wait 900
@prop sheng to wu/R 300
: 他把缰绳递过去，递了两回，才松开手。
陈金: 他们送人。我送马。
@prop sheng off
@cam chen wide
@goto chen gate_in speed=2.2 &
@wait 600
: 说完他转身进城了，走得很快。
@cam cen near
岑参: 我不送了。我一送人，话就多。
岑参: 你替我送一程。
@set bx_sent true
@cam free
@mode x_song
-> bx_back

## bx_back
@fade paper 700
@set bx_back true
@api mise
@warp me gate_me
@cam gate_me mid
@fade clear 1000
@if flag.bx_stay
  @prop deng2 at chen/R model=lantern
  @cam chen mid
  : 城门洞里亮着一盏灯。陈金提着它，站了不知道多久，肩上两寸雪。
  陈金: 看你没动。就没叫你。
  > 印子都没有了。雪上只剩我走回来的这一行。
  @image x_madeng
  @road x_baixue_stay
  @codex x_bx_yinzi
@end
@cam cen~me mid
岑参: 走了？
我: 走了。
岑参: 看见什么了？
? 他停过。在拐角后头 {if flag.bx_bend}
  @set bx_told true
  @if flag.bx_say=='self'
    我: 下了马，往回走了几步。在雪里插了根榆树枝。
  @elif flag.bx_say=='me'
    我: 跪下了。两个膝盖，两只手，朝着这边。
  @else
    我: 拿手指头在雪上写了两个字。
    岑参: 哪两个字？
    我: 您猜。
  @end
  @wait 1200
  : 他的笔停在半空，停到墨又硬了。
  陈金: 是平安自己站住的。它想回来吃料。
  : 没有人信他。他自己也不大信。
? 一行马蹄印
  岑参: 直的？
  @if flag.bx_bend
    我: 直的。
    > 我没有说拐角后头的事。
  @else
    我: 到拐角就看不见了。
  @end
? 什么也没有了 {if flag.bx_stay}
  岑参: 都没了？
  我: 我看着它填平的。
@if flag.bx_say=='me'
  我: 他有句话，托我带给您。那年——
  岑参: 牵马的老卒，喝了一碗水。我知道。
  我: 您知道？那您还当着人谢他？
  岑参: 他每回喝那杯酒，脸都红。
  岑参|smile: 我想，这个人真好。替我记着呢。
@elif flag.bx_say=='none'
  岑参: 他有话没说。我看得出来。
  我: 您也有话没说。
  岑参: 嗯。扯平了。
@end
@if flag.bx_shan
  岑参: 那张牒上，涂掉的那半个字，你没跟他说吧？
  我: 没有。
  岑参: 他要是问，就说是墨冻了。
@end
@cam cen near
: 他又把纸按在城门上，借着雪光，把最后两句补上。
@goto cen gate_cen+-1.4,0,-1.2 face=gate_cen+-1.4,0,-2
@prop zhi at gate_cen+-1.4,1.34,-1.86 model=sheet_wall
@act cen write 3.4 at=gate_cen+-1.4,0,-2 &
@cam zhi near
@wait 1800
岑参: “山回路转不见君，雪上空留马行处。”
@if flag.bx_told
  我: 雪上不是空的。
  岑参: 我知道。
  @wait 900
  岑参: 写了他回头，他就走不成了。
  @memo cen x_baixue_kong
@elif flag.bx_stay
  我: 这会儿，连马行处也没有了。
  岑参: 那就趁它还有的时候，写下来。
  @memo cen x_baixue_chen
@else
  我: 空？
  岑参: 空。
@end
@set bx_white false
-> bx_poem

## bx_poem
@pose player idle
@fade paper 900
@prop zhi off
@prop deng2 off
@weather none
@time day
@set bx_snow 0
@set bx_poem true
@api mise
@cam start wide
@fade clear 900
: 北风卷地白草折，胡天八月即飞雪。
@fade paper 500
@time dawn
@set bx_snow 1
@api bloom 1
@cam elm wide
@fade clear 700
: 忽如一夜春风来，千树万树梨花开。
@cam hall wide
: 散入珠帘湿罗幕，狐裘不暖锦衾薄。
: 将军角弓不得控，都护铁衣冷难着。
@time dusk
@cam ice wide
: 瀚海阑干百丈冰，愁云惨淡万里凝。
@cam hall wide
: 中军置酒饮归客，胡琴琵琶与羌笛。
@cam yuan wide
@weather snow
: 纷纷暮雪下辕门，风掣红旗冻不翻。
@api bloom 0
@cam road_b wide
: 轮台东门送君去，去时雪满天山路。
@cam bend wide
@api mayin
@wait 700
: 山回路转不见君，雪上空留马行处。
@wait 1600
@poem x_baixue
@image x_mayin
@heart qing 1
@heart hao 1
@if flag.bx_told
  @novel 诗写完了。最后两句，雪上是“空”的。其实不空。他停过，往回看过，我走过去看见了，也告诉了岑参。岑参说，写了他回头，他就走不成了。所以诗里他没有回头。去看脚印的那个人，也不在诗里。
@elif flag.bx_bend
  @novel 诗写完了。最后两句，雪上是“空”的。其实不空，拐角后头有东西，我看见了，没有说。岑参问我那行印子直不直，我说直的。这是我在唐朝撒的谎里，最不后悔的一个。
@elif flag.bx_stay
  @novel 我在路上站着，看着那行马蹄印一点一点浅下去，没有了。没有人叫我回去。回头的时候，城门洞里亮着灯。诗里说“空留马行处”，其实后来马行处也不留了。他是趁它还在的时候写的。
@else
  @novel 他绕过山梁，就看不见了。雪上一行马蹄印。我没有走过去看，自己转身回了城。后来读到“空留马行处”，总觉得那个拐角后头，也许还有点什么。
@end
@if flag.bx_name
  @novel 我知道武判官叫什么。他在没有风的帐里告诉我的，三个字。回到现在，我去查过那张马料账，写名字的地方正好是一个洞。
@elif flag.bx_asked
  @novel 我问过他叫什么，他也答了。风大，我没有听见。诗题上只有“武判官”三个字。写题目的人，那天也站在风里。
@end
@set x_baixue_done true
@fade paper 1600
@leave
