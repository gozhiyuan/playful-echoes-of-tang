## ch2_start
@music none
@fade paper 10
@wait 500
@sfx crowd
: 先是声音。很多人的声音，多得像水。
@music changan
@fade clear 2000
@paint start 9 2600
@cam start low
@wait 1200
: 然后是灯。
@cam lantern wide
@paintall 7000
@wait 2600
: 灯从坊门一直挂到天边，把夜都烤薄了。
@codex a_shangyuan
@cam player mid
? 拉住一个路人：“今天几号？”
  我: 劳驾，今天几号？
  灯客: 上元啊！[[放夜三日|a_shangyuan]]，这是最后一晚，你是睡过去了？
  我: 哪一年？
  灯客|surprise: 天宝二年。……你这是睡了多久？
? 先看手机
  : 38%。没信号。日期栏写着“——”。
  灯客: 让让，让让！上元最后一晚，发什么愣呢！天宝二年就这一回！
> 天宝二年，743年。离庐山那个早晨，十八年。
@act me shiver 1.6 &
> 我鞋底的泥还没干。
@sfx cat
@goto cat me+.5,0,-.6 now
@goto cat me+-.3,0,5 run &
@cam me back
: 墨团从人腿中间钻过去，尾巴竖得像根桅杆。
@cam free
@novel 酒盏里的白漫过来，又退下去，我就站在了长安。天宝二年，上元节的最后一夜。对我来说只是眨了一下眼，对外面这个世界，是十八年。我第一件事是冷，羽绒服送人了。第二件事是想，他现在四十三岁了，不知道还认不认得我。

## ch2_xiaoman
@if !flag.xiaoman_word
-> ch2_xm_first
@elif flag.c2_drum
-> ch2_xm_promise
@elif !flag.c2_sign
-> ch2_xm_sign
@elif flag.c2_tower
-> ch2_xm_late
@elif item.hubing && !flag.c2_fed
-> ch2_xm_bing
@elif flag.c2_wall_done && !flag.c2_xm_wall
@set c2_xm_wall true
小满: 刚才墙那边是谁在弹琴？我一盏灯都忘了吆喝。
我: 好听吗？
小满: 耽误生意。
小满: ……好听。
@elif !flag.c2_xm_b
@set c2_xm_b true
小满: 师父，你那地方也过上元吗？
我: 过。灯比这儿还多，整夜不灭。
小满|surprise: 整夜？不用添油？
我: 不用。
小满: 那卖灯的怎么活？
> 我答不上来。
@bond xiaoman 2
@elif !flag.c2_fed && !flag.c2_hungry
@set c2_hungry true
@emote xiaoman ♪
@act xiaoman startle &
: 她肚子叫了一声，很响。
小满: 是灯响。
我: ……嗯。灯响。
@elif flag.c2_reunion && !flag.c2_xm_c
@set c2_xm_c true
小满: 你找的那个酒鬼找着了？
我: 找着了。
小满: 他会教写字吗？
我: 他会写。教就算了。
小满: 我就说嘛，还是我师父实在。
@elif !flag.c2_xm_d
@set c2_xm_d true
@pose xiaoman write
: 她在地上练字，“{word}”，一排十个。最后一笔全都按出一个坑。
我: 最后一笔不用使那么大劲。
小满: 不按住，它跑了怎么办？
@pose xiaoman idle
@else
@act xiaoman wave &
小满: 灯，八文！不还价！……你又不买，站边上点，挡亮。
@end

## ch2_xm_first
@paint xiaoman 9 1800
@show laoru xm_lao
@face laoru xiaoman
@prop badlamp at xm_lamp model=lamp_wrong
@goto me xm_me now face=badlamp
@cam badlamp near
@act laoru point at=badlamp &
老儒|laugh: “大下大平”！诸位来看，这孩子的灯上，写的是“大下大平”！
@cam xiaoman near
@act xiaoman angry 2.4 at=laoru &
: 围着的人都笑。灯摊后头站着个小姑娘，十岁上下，下巴抬得比灯还高。
@act xiaoman scold at=laoru &
小满: 能照亮就行。你念那么多书，念出来的亮照得见路吗？
@cam laoru near
@act laoru stumble at=xiaoman &
老儒: 你、你这小童……
@cam xiaoman~laoru mid
小满: 不买别挡灯。
@goto laoru xm_far &
@goto xiaoman xm_lampk face=badlamp
@cam badlamp near
@act xiaoman push 1.4 at=badlamp &
@wait 400
@prop badlamp at xm_lamp rot=90 model=lamp_wrong
@wait 250
@prop badlamp at xm_lamp rot=180 model=lamp_wrong
: 人散了。她把那盏灯转了半圈，有字的一面朝里。
@hide laoru
@face xiaoman me
@cam xiaoman mid
小满: 你也来笑的？笑一回，两文。
? “挺好的，什么都大。”
  我: “大下大平”，挺好的。什么都大。
  小满|smile: ……你这人会说话。可惜会说话的都没钱。
? “就少了两笔，我会补。”
  我: 就少了两笔。我是修东西的，能补。
  小满: 补一笔多少钱？
  我: 不要钱。
  小满: 不要钱的最贵。阿翁说的。
? “我买这盏。就要写错的。”
  我: 这盏我买了。就要这样的。
  小满|surprise: ……你有钱吗？
  @act me dust 1.2
  @prop cup at me/R
  @cam me hands
  : 我摸遍全身，摸出一只缺口的酒盏。
  @prop cup off
  @cam xiaoman near
  小满: 就知道。
@prop pen at xiaoman/R model=brush
@cam xiaoman~me hands
@act xiaoman give at=me &
@wait 500
@prop pen to me/R 260 arc=.03
@prop badlamp at xm_lamp model=lamp_wrong
@goto me xm_lampf face=badlamp
@goto xiaoman xm_lampk face=badlamp &
@cam badlamp near
@act me push hold at=badlamp &
@wait 500
@sfx brush
: 我借她的笔，在“大”上加一横，在另一个“大”底下点了一点。
@prop badlamp at xm_lamp model=lamp_right
@fx ink badlamp+0,0,.2 .3
: 天下太平。
@rest me
@prop pen off
@goto xiaoman badlamp d=.55
@cam xiaoman near
: 她凑过去，鼻尖都要碰到墨了。
@face xiaoman me
@face me xiaoman
@cam me~xiaoman near
小满: 就这么两下，它就不可笑了？
我: 就这么两下。
@set c2_stroke true
小满: 你再教我一个。就一个。我自己挑……我不认得，你挑。
> 一个字。我教过实习生，没教过这个。
@goto me xm_seatb now face=xm_paper
@goto xiaoman xm_seat now face=xm_paper
@prop paper at xm_paper model=word_blank
@prop box at xm_paper+0,-.42,0 model=stool scale=1.25
@pose xiaoman write
@cam xm_paper mid
? 人
  @set xiaoman_word '人'
  @call ch2_xm_guide
  @heart hao 1
  我: 这个。人。
  小满: 就两笔？你糊弄我。
  我: 两笔最难。少一笔就倒了，得互相撑着。
  @cam xm_paper near
  : 她写了一个。倒了。又写一个，站住了。
  小满: ……它长得像在走路。
? 月
  @set xiaoman_word '月'
  @call ch2_xm_guide
  @heart qi 1
  我: 这个。月。
  @cam xiaoman~me mid
  @act me pointup 2 at=lantern &
  @look xiaoman lantern
  : 我指指天上。她抬头看看，又低头看看。
  @look xiaoman none
  小满: 不像。天上那个是圆的。
  我: 它有时候不圆。
  小满: 那行。月亮不要钱，这个字值。
? 家
  @set xiaoman_word '家'
  @call ch2_xm_guide
  @heart qing 1
  我: 这个。家。
  小满: 这么多笔？
  我: 上头是屋顶。
  小满: 底下呢？
  我: ……一头猪。
  @cam xiaoman close
  : 她没笑，数了数笔画。
  小满: 我没有。先学着吧，万一呢。
@cam xiaoman near
@pose xiaoman write
: 她握笔像握锤子。写到最后一笔，咬着牙往下按。
@fx ink xm_paper .4
@pose me idle
@pose xiaoman idle
@prop box off
@prop paper to xiaoman/L 400 arc=.05 &
@goto xiaoman me d=1.1 &
@cam xiaoman~me mid
小满: 你叫什么？
我: 贾淳。
> 说完我自己愣了一下。顺嘴了。
小满: 我叫小满。阿翁起的，说小满就够了，别大满，满了就要洒。
我: 你阿翁呢？
小满: 前年没的。灯是他教的，字他也不会。
@act xiaoman point at=bridge &
小满: 你别看着我写。你上桥站会儿，桥上看得见整条街的灯。
@act xiaoman push 1.2 at=me &
小满: 等我写顺了，还有活儿给你。
@prop paper off
@prop badlamp off
@cam free

// 把着手写一遍
## ch2_xm_guide
@cam xiaoman~me hands
@goto me xm_guide now face=xm_paper
@cam xm_paper mid
@act me pat hold at=xiaoman &
@wait 900
@sfx brush
@prop paper at xm_paper model=word_{word}
@fx ink xm_paper .3
@wait 700
@rest me
@face me xiaoman

## ch2_xm_sign
@cam xiaoman mid
@if !flag.c2_br
小满: 这么快？我才写了七个。算了，第八个就挺好。
@else
小满: 看见我的摊子没有？从桥上看，就数它亮。
@end
小满: 招牌你也给我写一个吧，“卖灯”。写大点。
@prop sign at xm_sign model=sign
@goto me xm_signf face=xm_sign now
@cam xm_sign near
@act me push 1.6 &
@sfx brush
@show laoru xm_far
@goto laoru xm_lao face=xm_sign &
: 我写了两个大字，挂上去。那个老先生又踱了回来。
@cam laoru mid
@act laoru scold at=xm_sign &
老儒: 卖……灯？这“卖”字怎么秃了？“灯”字怎么瘦成这样？[[俗字|a_jianti]]！通篇俗字！
> 坏了。又是简体。
@act xiaoman point at=me &
@cam xiaoman~me mid
小满: 我师父就这么写的。
@act me startle &
我: 谁是你师父？
小满: 你啊。教了两回了。
@act laoru angry 1.8 at=me &
@cam laoru near
老儒: 误人子弟！
@cam xiaoman near
小满: 那你倒是教啊。你光会笑。
@cam laoru near
@emote laoru …
@wait 700
@goto laoru xm_far &
@cam laoru back
: 老先生站了一会儿，走了。走得比来时慢。
@cam xiaoman~me near
小满: 师父，你来长安干什么？
我: 找人。李白，认识吗？
@act xiaoman point at=bridge &
小满: 写诗那个？哪儿酒味大就在哪儿。桥那头的胡姬酒肆，桌子底下，找去吧。
@goto xiaoman me d=1.05
@prop fee at xiaoman/R model=lamp_{word}
@cam xiaoman~me hands
@act xiaoman give at=me &
@item xiaodeng 1
@set c2_sign true
@wait 500
@prop fee to me/R 320 arc=.03 &
@act me take 5 hold &
小满: 这个给你。不是送的，是学费。
@cam me hands
@prop fee to me+0,1.1,.5 300 arc=.03
: 一盏小灯，上面是她刚写的“{word}”。最后一笔戳破了纸，漏出一点光。
@prop fee off
@rest me
@bond xiaoman 5
@codex a_xiaoman
@cam free
@quote 小满: 我师父就这么写的。
@if flag.xiaoman_word=='人'
@novel 灯摊上的小姑娘叫小满，十岁，写了错字给人笑，嘴比灯还硬。她让我教她一个字，我教了“人”。她嫌只有两笔，写了一个，倒了，又写一个，站住了。她说它像在走路。我在长安收下的第一个徒弟，学费是一盏灯，灯上的那个人朝着我来的方向走。
@elif flag.xiaoman_word=='月'
@novel 灯摊上的小姑娘叫小满，十岁，写了错字给人笑，嘴比灯还硬。她让我教她一个字，我指着天，教了“月”。她抱怨说不像，又说月亮不要钱，这字划算。她把它写在一盏小灯上给我做学费。那天晚上长安有两个月亮，小的那个，边上戳破了一个洞。
@else
@novel 灯摊上的小姑娘叫小满，十岁，写了错字给人笑，嘴比灯还硬。她让我教她一个字，我教了“家”。上头是屋顶，底下是一头猪。她没有笑，说我没有，先学着吧，万一呢。然后她很用力地写了一整排，每个屋顶都不一样大。我后悔了一下，又觉得没教错。
@end

## ch2_xm_bing
小满: 你藏了什么？芝麻的。
我: 鼻子真灵。
: 她的肚子抢着答应了一声，很响。
@item hubing -1
@set c2_fed true
@prop bing at me/R model=bread
@cam xiaoman~me hands
@act me give at=xiaoman &
@wait 500
@prop bing to xiaoman/R 260 arc=.03
@prop bing off
@prop half1 at xiaoman/R model=halfbread
@prop half2 at xiaoman/L model=halfbread scale=.7
@act xiaoman give at=me &
@wait 700
@act xiaoman shake .8 &
@wait 400
@act xiaoman give at=me &
@wait 500
@prop half1 to me/R 260 arc=.03 &
: 她接过去，掰成两半。小的那半给我，想了想，又换成大的。
@cam xiaoman near
小满: 你高。
我: 我不饿。你吃大的，你肚子刚才叫了。
小满: 没叫。是灯响。
@prop half1 off
@act xiaoman think 1.6 &
@prop half2 off
: 她吃得很快，最后把手心里的芝麻一粒一粒舔干净。
@goto xiaoman me d=.85 &
@act xiaoman beckon &
@cam xiaoman~me near
小满: 师父，我跟你说个事，你别告诉别人。
小满: 灯卖不完，我不是心疼钱。回去的路黑，我就都点着，提一串。
小满: 人家问起来，我就说是招揽生意。
@bond xiaoman 5
@heart qing 1
@set c2_dark true
@novel 小满说她肚子没饿，是灯在响。我买不起饼，拿的是人家送的，跟她一人一半。她把大的给了我，因为我高。后来她告诉我，灯卖不完的晚上，她就全点着提回去，不是为了生意。我没说什么，只问她住得远不远。她说不远，就是黑。

## ch2_xm_late
@if !flag.c2_xm_late1
@set c2_xm_late1 true
@if flag.c2_hung
小满: 我那盏还亮着呢。你看见没有？左边数第三个。
我: 看见了。
小满: 你都没抬头。
我: 我一进来就看见了。
@else
小满: 今晚的灯真多。就是都不姓“满”。
@end
@elif !flag.c2_xm_late2
@set c2_xm_late2 true
@look xiaoman stage
小满: 那个转圈的姐姐，转完了头不晕吗？
我: 你去问问她。
小满: 我问了。她说晕，但是不能让人看出来。
小满: 我也是。
@else
小满: 看灯，别看我。
@end

## ch2_laoru
@if !flag.c2_lao1
@set c2_lao1 true
老儒: 你就是教她写俗字的那位？
我: 是我。
老儒: “灯”字右边那个“登”，教你写成了“丁”。登高之意，全没了。
我: 可她会写了。
老儒: ……这倒是。
@elif !flag.c2_lao2
@set c2_lao2 true
@prop laolamp at laoru/B model=lamp_wrong scale=.7
@cam laoru back
@look me laoru
: 他身后藏着一盏灯。我歪头看了看。大下大平。改过的那盏旁边，她还留着没改的一盏。
我: 您买的？
@cam laoru near
@act laoru startle &
老儒: 路黑！照个亮！
我: 八文？
老儒: 她收了我十二文！说有错字的，少见！
@bond xiaoman 1
@prop laolamp off
@else
老儒: 明日叫她来寻我。我那儿有些旧书。……别说是我说的。
@end

## ch2_shisheng
@if !flag.c2_shi1
@set c2_shi1 true
-> ch2_shi_first
@elif flag.c2_hungry && !flag.c2_bing_got && !flag.c2_fed
-> ch2_shi_bing
@elif !flag.c2_bing_got
@set c2_bing_got true
@prop bing at shisheng/R model=bread
@cam shisheng~me hands
@act shisheng give &
@wait 500
@prop bing to me/R 260 arc=.04 &
@act me take &
石生: 拿个饼走。别给钱，给钱我跟你急。
@item hubing 1
@fx dust me/R .3
> 热的。芝麻掉了我一手。
@prop bing off
@elif flag.granny_letter
石生: 今年开春，我还回去一趟。茶寮的瓦又该换了。人不在了，瓦得在。
@else
石生: 你说，她那茶里还放葱不放？
我: 放。
石生: ……唉。
@end

## ch2_shi_bing
@set c2_bing_got true
@act me point at=xiaoman &
我: 那边卖灯的小姑娘……
石生: 小满？又说是灯响吧。
@act shisheng take 1 at=stove &
@wait 700
@prop bing at shisheng/R model=leafbread
: 他拣了最大的一个，拿干荷叶包了。
@cam shisheng~me hands
@act shisheng give &
@wait 500
@prop bing to me/R 260 arc=.04 &
@act me take &
石生: 给她。就说卖剩的，要不她不收。
@item hubing 1
@prop bing off

## ch2_shi_first
@face shisheng me
@face me shisheng
@cam shisheng mid
石生: [[胡饼|a_hubing]]！刚出炉的胡饼！
: 摊主四十来岁，左边眉毛断了一截。
> 断了一截。
@if flag.granny_letter
: 炉子上方，端端正正贴着一张发黄的包茶纸。
@cam sh_letter near
: 那上面是我的字。对我来说，墨还没干透几天。
@cam shisheng~me near
我: 这信……
石生: 我娘的！十八年啦。这字缺胳膊少腿的，我找了三个先生，凑一块儿才认全。
@if flag.granny_letter=='said'
石生: 屋顶，鸡，被子。先生念完说，就这些？
@act shisheng wipe &
石生: 我说，就这些。我蹲在这炉子后头，哭了一下午，饼糊了两炉。
@elif flag.granny_letter=='added'
石生: 末了这三个字，“想你了”。我娘打死也不会说这种话。
@act shisheng wipe &
石生: 准是写信的人替她说的。我得谢谢那个人。
@else
石生: “门没闩。”先生说，这句什么意思？
@act shisheng wipe &
石生: 我说您别管了。我那天就收拾了包袱。
@end
我: 后来呢？
石生|smile: 第二年开春就回去啦。瓦是我换的，鸡也见着了，真叫芦花。
石生: 我娘八十走的，走前那几年，我年年回去陪她喝那个咸茶。
@wait 600
@cam shisheng close
@act shisheng think 1.6 &
: 他抬头看我，眯起眼睛。
石生: 我娘说，写信的人穿一身鸭子。你说怪不怪？
? “是挺怪的。”
  我: 是挺怪的。
  @prop bing at shisheng/R model=bread
  @cam shisheng~me hands
  @act shisheng give at=me &
  @wait 500
  @prop bing to me/R 260 arc=.04 &
  @act me take &
  : 他把饼塞过来，说什么也不要钱。也不知道认没认出来。
? “那鸭子送人了。”
  我: 那身鸭子，后来送人了。
  @prop tongs at shisheng/R
  @cam shisheng mid
  @wait 400
  @prop tongs to shisheng+-.35,.03,.3 350 arc=0
  @sfx clink
  @emote shisheng ！
  @act shisheng dust 1.2
  @act shisheng bow_deep &
  : 他手里的火钳掉在地上。半天，他用围裙擦了擦手，冲我深深弯下腰去。
  @prop tongs off
@set c2_bing_got true
@item hubing 1
@prop bing off
@codex a_granny
@novel 市集上卖胡饼的汉子断了半截左眉。他炉子上贴着一封信，纸黄了，字是我的。那是我前天写的，也是十八年前写的。史书上没有这个阿婆，没有她的儿子，也没有那只叫芦花的鸡。可他回去了，瓦换了，茶喝了。我站在炉火边上，忽然觉得，我好像真的到过庐山。
@else
我: 你是……庐山来的？
石生|surprise: 你怎么知道？
我: 有个卖茶的阿婆，让我跟你说，茶寮还开着。
@act shisheng startle &
@cam shisheng close
: 他手里的面停住了。
@goto shisheng me d=1.1 &
@cam shisheng~me near
石生: 你见过我娘？什么时候？
> 前天。十八年前。
我: ……有些年头了。
石生: 我出来那年，说学成了就回。后来有了铺子，有了人口，年年说明年。
石生: 前年托人去问，说茶寮早没了。墙还在，墙上糊着张纸，字都叫雨洗没了。
@wait 600
@cam shisheng side
@face shisheng stove
@act shisheng throw at=stove &
@wait 600
@fx dust shisheng+0,.9,.6
@sfx step_wood
: 他把面摔在案板上，摔得很响。
石生: 她怎么也不来封信呢。
> 她不识字。她问过我的。
@codex a_granny
@novel 市集上卖胡饼的汉子断了半截左眉，是庐山阿婆的儿子。我替她带了话，茶寮还开着。话在路上走了十八年，到的时候已经不是真的了。他问，她怎么也不来封信呢。那天阿婆问过我会不会写字，我说，等我下山再写。
@end
@cam free

## ch2_hezhi
@if !flag.c2_duel
-> ch2_hz_first
@elif flag.c2_tower && !flag.c2_hz_tower
@set c2_hz_tower true
@act hezhizhang clap 2 at=stage &
贺知章: 八十五回上元，我就看这个看不腻！
我: 您不累吗？
贺知章: 累。回家躺着就不累了？躺着更像那么回事。
@elif !flag.c2_reunion
@if !flag.c2_hz_win
贺知章: 愿赌服输。叫醒他，扛走。小心他吐。
@else
贺知章: 我八十五了，你好意思叫我扛？去，把他叫醒。
@end
@elif !flag.c2_hz_b
@set c2_hz_b true
贺知章: 我头一回见他，他把诗卷拿给我看。我看了半篇，看不下去了。
我: 写得不好？
@act hezhizhang shiver 1.4 &
贺知章: 手抖！这是人写的？我说你是天上犯了事，[[谪下来的|a_zhexian]]。
贺知章: 他倒好，点点头，说有可能。
@codex a_zhexian
@bond libai 1
@elif !flag.c2_hz_c
@set c2_hz_c true
贺知章: 我是四明人。出来的时候，头发是黑的，话是土的。
贺知章: 如今头发白了，话还是土的。你说我划算不划算？
我: 没想过回去看看？
贺知章: 想啊。就怕[[村口的小孩问我|d_huixiang]]，老头儿，你找谁？
> 他会写下来的。两句话，后来每个离家的人都背过。
@codex a_hezhizhang
@else
贺知章: 喝你的酒，别老盯着我。我还没走呢。
@end

## ch2_hz_first
@paint tavern 12 2000
@music changan
@cam hezhizhang mid
@act hezhizhang dust 2 &
: 酒肆里热气扑脸。靠门一桌，坐着个胡子雪白的老头，正把浑身的口袋往外翻。
@act hezhizhang beckon at=me &
贺知章: 年轻人！你来得正好。带钱了没有？
我: 没有。
贺知章: 好，同道中人。坐！
@goto huji hezhizhang d=1.25
@cam huji~hezhizhang near
@act huji scold at=hezhizhang &
胡姬: 贺监，三坛了。上回的也没结。
贺知章: 我堂堂秘书监，还能赖你的账？
胡姬: 上回您也是这么说的。
@act hezhizhang dust 1.6 &
@cam hezhizhang hands
: 老头在腰里摸了半天。
@goto huji hezhizhang d=.95 now
@prop turtle at hezhizhang/R scale=1.6
@act hezhizhang give 3 at=huji &
@wait 420
@cam turtle near
@fx gold turtle .5
@sfx clink
贺知章: 押这个！
@cam huji~hezhizhang near
@act huji take at=hezhizhang &
@wait 450
@prop turtle to huji/R 260 arc=.03
胡姬|surprise: 金的？
@cam huji near
@act huji think 1.5
@emote huji ！
: 她拿起来咬了一口。
胡姬: ……这我找不开。
@cam hezhizhang near
@act hezhizhang wave at=huji &
贺知章: 谁叫你找了？拿酒来！
@prop turtle off
@goto huji tavern_c &
@image jingui
@codex a_jingui
@if flag.c1_iou
> 在庐山，那个人用一张欠条抵三壶酒。看来写诗的都是这么结账的。
@else
> 我在修复室见过一条注，说有人[[拿金龟换酒|a_jingui]]。原来牙印是这么来的。
@end
贺知章: 小友怎么称呼？找谁？
我: 贾淳。找李白。
@act hezhizhang point at=libai &
贺知章: 找他？你坐着他脚呢。
@act me startle &
@cam libai full
@wait 900
: 桌子底下伸出一双靴子。靴子的主人枕着酒坛，睡得很香。
@cam hezhizhang~me mid
贺知章: 我们俩说好了，[[谁先倒谁请客|d_yinzhong]]。他倒是倒了，也没钱。
贺知章: 这样，咱们斗一场诗。谁输了，谁把他扛回家。
? “您多大年纪了？”
  我: 您多大年纪了？
  贺知章: 八十五。怎么，八十五不能赢你？
? “一言为定。”
  我: 一言为定。
  贺知章: 痛快！你要是输了可别哭，我见不得年轻人哭。
@music duel
@duel hezhizhang
@set c2_duel true
@music changan
@if result=='win'
@set c2_hz_win true
贺知章|surprise: 哎呀。
@act hezhizhang drink 2 &
@cam hezhizhang near
: 他一口闷了杯里的酒，抹抹胡子，眼珠一转。
贺知章|laugh: 我输了。可我八十五了，你好意思叫我扛？
我: 说好的——
@act hezhizhang point at=libai &
贺知章: 他就交给你了。这叫尊老！
@novel 酒肆里有个八十五岁的老头，拿腰上的金龟抵了酒钱，又跟我赌斗诗，输的人扛李白回家。我赢了。他说他八十五了，我好意思叫他扛吗。于是还是我扛。史书上说贺知章旷达，善谈笑。史书没说他耍赖。
@else
贺知章|laugh: 承让承让！输给八十五岁的，不丢人，我这辈子净赢人了。
我: 所以是我扛。
贺知章: 他看着瘦，喝了酒沉得很。那些诗都压在里头呢。
@novel 酒肆里有个八十五岁的老头，拿腰上的金龟抵了酒钱，又跟我赌斗诗，输的人扛李白回家。我输了。他高兴得直拍桌子，震得桌子底下那位翻了个身。老头叫贺知章，写过二月春风似剪刀。他的牙没剩几颗，剪起人来还是很快。
@end
@bond libai 1
@if flag.my_verse
  @cam hezhizhang near
  @act hezhizhang write 2 &
  贺知章: 且慢。“{verse}”，这句留下。酒肆这面墙，老夫包了。
  : 他踮着脚，把它题在两首旧诗中间。“{verse}”。落款写的是：“小友”。
  我: 我有名字。
  贺知章: 有名字的句子，过两年就没人念了。没名字的，人人当是自己写的。
@end
@cam free
: 桌子底下那位咂了咂嘴。

## ch2_libai
@if flag.c2_home
-> ch2_garden_talk
@elif flag.c2_drum
-> ch2_carry
@elif flag.c2_tower
-> ch2_lb_tower
@elif flag.c2_reunion
-> ch2_lb_after
@elif flag.c2_duel
-> ch2_reunion
@elif !flag.c2_zz1
@set c2_zz1 true
: 他在说梦话。
李白|drunk: ……退了三步……一步……一千尺……
> 他还记着呢。
@elif !flag.c2_zz2
@set c2_zz2 true
李白|drunk: ……阿婆……剑别拿……沉……
@else
: 他翻了个身，把酒坛抱得更紧。
@end

## ch2_reunion
@goto me libai d=.8
@cam libai~me near
@pose me crouch
@wait 500
@act libai shake .7 &
: 我蹲下来，推了推他的肩膀。
@pose libai sleep
@cam libai near
我: 太白。
李白|drunk: 不去。[[跟陛下说，我病了|d_buchuan]]。
我: 不是陛下。
李白: 那更不去。
@wait 400
? “阿婆问你要酒钱。”
  我: 阿婆问你要酒钱。四壶。
  @wait 900
  : 那双眼睛睁开了。
? 把那只缺口的酒盏搁在他眼前
  @prop cup at me/R
  @act me reach at=libai &
  @wait 1200
  @prop cup to libai~me:.35+0,.03,0 300 arc=0
  @cam cup close
  : 我把酒盏放在他鼻子跟前，缺口朝着他。
  @cam libai near
  @wait 900
  : 那双眼睛睁开了。
? 学瀑布的声音
  我: 哗——
  李白|drunk: 说来说去，就这一句……
  @wait 900
  : 他忽然不说了。那双眼睛睁开了。
  @heart qi 1
@pose libai sit
@music none
@face libai me
@pose me sit
@cam libai close
: 四十三岁。眼角有纹了，胡子修得很齐，袍子是好料子。眼睛还是那双眼睛。
@wait 900
李白: 贾兄。
我: 是我。
@cam libai~me near
@act libai pat hold at=me &
@wait 700
: 他伸手碰了碰我的脸，像碰一张怕掉色的画。
@rest libai
@cam libai near
李白: 你怎么一点儿也没老？
? “你倒是老了。”
  @set c2_age 'joke'
  我: 你倒是老了。
  @wait 500
  李白|laugh: 你这个人！十八年，就等着说这句呢吧？
  @heart hao 1
? “走得慢，刚到。”
  @set c2_age 'late'
  我: 我走得慢。刚到。
  李白: 刚到……从庐山走到长安，走了十八年？
  我: 路上起雾了。
  : 他看了我很久，没有再问。
  @heart jing 1
? “我也不知道怎么说。”
  @set c2_age 'honest'
  我: 我说不清。说了你也不信。
  李白: 你说说看。
  我: 对我来说，昨天你刚下山。
  @wait 900
  李白: ……那你昨天，过得好长。
  @heart qing 1
@music changan
@bond libai 3
@if flag.told_line
李白: 他们老问我，“疑是银河落九天”是怎么想出来的。我说，一个姓贾的背给我听的。
我: 他们信吗？
@act libai scold &
李白: 都说我谦虚。我！谦虚！
@else
李白: 他们老问我，“疑是银河落九天”是怎么想出来的。我说躺在石头上看见的，贾兄能作证。
我: 他们信吗？
李白: 他们说，贾兄是谁？
@end
@pose libai idle
@pose me idle
@prop cup off
@goto me libai d=1.2 &
@cam hezhizhang near
@act hezhizhang startle at=libai &
贺知章: 等等，你们认识？
@cam libai~me mid
@act libai pat at=me &
李白: 我二十五岁就认识贾兄了！
@cam hezhizhang near
贺知章: 那贾兄当时几岁？
@emote libai …
@emote me …
@cam libai~hezhizhang mid
@wait 600
: 三个人都没说话。
贺知章: ……我今晚也喝多了。
@set c2_reunion true
@cam free
@quote 李白: 你怎么一点儿也没老？
@novel 他在桌子底下睡着，身上是宫里的好料子。我叫了他一声。他睁开眼看了我很久，说贾兄。十八年里他从金陵走到扬州，娶过妻，散过千金，等到了皇帝降阶来迎。我只是眨了一下眼。他问我怎么一点儿也没老，我那句玩笑话到了嘴边，发觉自己不大敢看他眼角的纹。
李白: 走，看灯去！灯楼底下等我。我先把这坛喝完，倒了可惜。

## ch2_lb_coat
@set c2_coat true
我: 我的袍子呢？
@if flag.c1_jacket=='care'
李白: 在！冬天就靠它。每回有人问我冷不冷，我就想起它来。没几回。
@elif flag.c1_jacket=='trade'
李白: 在！宫里有人出二十匹绢，我没换。我爹要是知道，得打断我的腿。
@else
李白: 在！穿着进宫过一回。陛下问是哪国进贡的，我说，贾国。
@end
@if flag.c1_shoes
李白: 贾兄，那双鞋我后来又走了两年。底子掉了，我才扔的。
@end

## ch2_lb_after
@if !flag.c2_coat
@call ch2_lb_coat
@end
@if flag.c2_sil_start && !flag.c2_sil_l
-> ch2_sil_libai
@elif !flag.c2_lb_b
@set c2_lb_b true
我: 在宫里过得怎么样？
李白: 好啊。有吃有喝，有马骑。陛下一高兴，就叫我去写两句。
我: 不高兴呢？
李白: 不高兴的时候，才想得起叫我。
@act libai clap 1.6 &
@sfx clink
: 他说完，拿筷子敲了敲碗沿，敲得很好听。
@codex a_hanlin
@elif !flag.c2_lb_c
@set c2_lb_c true
李白: 贺监那个人，看着糊涂。满长安头一个叫我“[[谪仙|a_zhexian]]”的，是他。
李白: 我嘴上说有可能。回去一夜没睡。
@bond libai 1
@else
李白: 灯楼底下见！就快了，还剩半坛。
@end

## ch2_huji
@if flag.c2_tower && !flag.c2_dance
-> ch2_dance
@elif flag.c2_dance
胡姬: 别跟我说话，我还在转呢。
@elif !flag.c2_hj1
@set c2_hj1 true
胡姬: 喝什么？
我: 我没带钱。
胡姬: 今晚怎么净是你们这样的。
@prop water at huji/R model=bowl
@cam huji~me hands
@act huji give &
@wait 500
@prop water to me/R 260 arc=.03 &
@act me take &
胡姬|smile: 白水不要钱。坐远点，别挡着能给钱的。
@prop water off
@cam free
@codex a_huji
@elif !flag.c2_hj2
@set c2_hj2 true
我: 您是哪里人？
胡姬: [[米国|d_miguo]]。
我: ……美国？
胡姬: 米国！康国往南。你们长安人，耳朵都白长了。
胡姬: 叫我米七娘。我们家七个，就我会转，就把我送来了。
@elif flag.c2_duel && !flag.c2_hj_duel
@set c2_hj_duel true
胡姬: 听你跟贺监斗诗，斗得不坏。敢不敢跟我来一场？
胡姬: 我说汉话有口音，你别笑。
? “来。”
  @duel huji
  @if result=='win'
  胡姬: 你赢了。白水，再送你一碗。
  我: 不是本来就不要钱吗？
  胡姬: 这碗是热的。
  @else
  胡姬|laugh: 输给有口音的！我明天要写在门口。
  @end
? “改天。”
  胡姬: 你们都说改天。长安要是把改天都过了，得多出一百年来。
@elif !flag.c2_hj3
@set c2_hj3 true
@act huji dance 1.8 &
胡姬: 等下灯楼点了，我去台上转。你来看不看？
胡姬: 看的人多，给的人少。你反正没钱，来喊两声好也行。
@else
胡姬: 白水在那边。自己倒。
@end

## ch2_chaoheng
@if !flag.c2_sil_start
-> ch2_sil_start
@elif flag.silence=='mediated'
@if !flag.c2_ch_end
@set c2_ch_end true
晁衡: 我有时想，我大概也是这样一堵墙。
我: 怎么说？
晁衡: 那边是奈良，这边是长安。两边都听得见，两边都过不去。
@wait 500
? 陪他看一会儿月亮
  @goto me chaoheng+1.1,0,0 face=drum
  @act chaoheng pointup 1.4 at=drum &
  @cam chaoheng back
  : 我们站着，谁也没说话。月亮很大。
  晁衡: 它从东边来的。来之前，先照过我家的屋顶。
  @heart jing 1
? “总能回去的。”
  我: 总能回去的。
  晁衡|smile: 多谢贾君。说这话的人，都比我先回了家。
  @heart qing 1
@codex a_chaoheng
@else
晁衡: [[三笠山的月亮|d_sanli]]，这会儿也该升起来了。
@end
@elif flag.silence=='asked'
-> ch2_sil_mediate
@elif flag.c2_sil_w && flag.c2_sil_l
-> ch2_sil_report
@elif flag.c2_sil_w
晁衡: 摩诘怎么说？……果然。太白那边，也劳烦贾君。
@elif flag.c2_sil_l
晁衡: 太白怎么说？……果然。摩诘在寺里，他晚上爱一个人待着。
@else
晁衡: 不急的。他们不说话，也不是一天两天了。
@end

## ch2_sil_start
@paint chaoheng 8 1600
@cam chaoheng mid
@face chaoheng moon
@cam chaoheng back
: 一个穿绯袍的官员独自站着。人人都抬头看灯，只有他看月亮。
@face chaoheng me
@act chaoheng bow at=me &
@cam chaoheng mid
晁衡: 失礼。挡着您了？
我: 没有。您不看灯？
@act chaoheng pointup 1.4 at=moon &
晁衡: 灯是长安的。月亮我家那边也有。
晁衡: 在下晁衡。原先叫阿倍仲麻吕，日本国人。来了二十六年了。
> 汉话说得比我标准。
晁衡: 贾君从太白那边来？那我有一事相求，不大好开口。
晁衡: 我有两个朋友。[[同一年生|a_tongsui]]，同在一座城，写的都是当世第一等的诗。
晁衡: [[孟浩然|d_menghaoran]]是他们俩的朋友，玉真公主府上，他们俩都是客人。
我: 李白和王维。
晁衡: 他们从来不提对方。一个字也没有。
> 对。后世翻遍两部集子，也没有找到一个字。写过的论文倒有一柜子。
@goto chaoheng chaoheng+.9,0,.4 face=me &
晁衡: 我每回摆酒，请了这个，那个便病了。我想知道是为什么。
? “我去问问。”
  我: 我去问问。
  @set c2_sil_start true
  @heart qi 1
  晁衡: 多谢。摩诘在寺里，太白……太白您知道在哪儿。
? “也许人家就是不熟。”
  我: 也许人家就是不熟。
  晁衡: 不熟，会记得病得这样准时吗？
  @set c2_sil_start true
  我: ……我去问问。
@codex a_silence
@cam free

## ch2_wangwei
@if !flag.c2_ww1
-> ch2_ww_first
@elif flag.c2_sil_start && !flag.c2_sil_w
-> ch2_sil_wang
@elif flag.silence=='mediated' && !flag.c2_ww_end
@set c2_ww_end true
王维: 隔壁的笛子，第三段快了半拍。
我: 您没等他。
王维: 等了的。
@wait 600
王维: 他大概没听出来。
@bond wangwei 2
@elif !flag.c2_ww2
@set c2_ww2 true
王维: 贾君不去看灯？
我: 您不去？
王维: 从这儿看，正好。
: 从这儿只看得见半边天是红的。
@bond wangwei 1
@else
@act wangwei nod &
: 他冲我点点头。那意思是，坐也行，走也行。
@end

## ch2_ww_first
@set c2_ww1 true
@paint temple 12 2200
@paint wangwei 8 1600
@cam wangwei mid
: 寺里很静。外面几万盏灯，到这儿只剩廊下一盏。
@hold wangwei qin
@pose wangwei play
@sfx qin
: 有人坐在那里调弦，一根弦，调了很久。
我: 打扰了。
@act wangwei nod &
王维: 不打扰。
@goto me wangwei+1,0,1 face=wangwei
@pose me sit
@cam wangwei~me mid
@wait 500
: 他没有再说话。我也没有。过了一会儿我才发现，我已经坐下了。
@look wangwei me/R
@cam me hands
王维: 您的手，是修东西的手。
我: 您怎么看出来的？
@cam wangwei near
王维: 进门先看墙上哪里裂了。
> 他说得对。东墙，三道。
王维: 敝姓王。
我: 我知道。……贾淳。
@act wangwei bow &
@pose me idle
@pose wangwei sit
@bond wangwei 2
@codex a_wangwei
@cam free

## ch2_sil_wang
@cam wangwei near
我: 冒昧问一句。您认识李白吗？
@wait 900
王维: 听过这个名字。
> 弦都调错了，还“听过”。
王维: 他可曾说起过我？
我: ……还没有。
王维|smile: 那便是一样的。
? “你们有过节？”
  我: 你们有过节？
  王维: 没有。有过节，倒好写了。
? 不追问，指指他的弦
  @pose wangwei play
  @act me point at=wangwei &
  @cam wangwei hands
  : 我指了指他的弦。低了半个音。
  王维: ……是低了。
  @sfx qin
  @pose wangwei sit
  : 他把弦拧上去，拧到一半，停住了。
王维: 有一年在[[公主府上|d_yuzhen]]，隔着屏风，听人念诗。念的是庐山的瀑布。
王维: 我那天本来带了一首新的。听完，没有拿出来。
我: 为什么？
@wait 700
王维: 灯挂得太近，两盏都看不清。
@wait 500
王维: 贾君若见着他，不必提这个。
@set c2_sil_w true
@bond wangwei 2
@cam free
@quote 王维: 灯挂得太近，两盏都看不清。

## ch2_sil_libai
@cam libai near
我: 问你个人。王维。
李白: 谁？
我: 王维。画画那个，写诗也——
李白: 不熟。
: 答得太快了。
李白: “[[大漠孤烟直|d_guyan]]”，是他写的吧？直！烟哪有直的？
我: 你不是不熟吗？
李白: 我专门为这个，在边地等过一回没风的黄昏。
@act libai pointup 1.8 at=tavern &
@look libai tavern
@wait 700
@look libai me
李白|serious: 是直的。
李白: 真气人。
? “气什么？”
  我: 气什么？
  李白: 气他看见了，就写看见的，一点力气也不使。我使了多大力气啊。
? “那你当面跟他说。”
  我: 那你当面跟他说啊。
  李白: 说什么？说你写得好？那他要是说“哦”呢？
@act libai wave at=me &
李白: 你别跟他说。就说……就说我不熟。
@set c2_sil_l true
@bond libai 2
@cam free

## ch2_sil_report
@set silence 'asked'
晁衡: 贾君都问过了？
我: 一个说听过名字。一个说不熟。
晁衡: 就这样？
我: 一个调错了弦。一个为了一句诗，跑到边地去等烟。
@wait 700
@act chaoheng laugh 1.8 &
@cam chaoheng near
: 晁衡低下头，笑了很久，后来那笑慢慢淡了。
晁衡: 原来都在心里掂着呢。怕说轻了。
@heart jing 1
@novel 两个当世最好的诗人，在同一座城里住着，从来不提对方。晁衡托我去问。一个说听过这名字，说的时候弦都调错了。一个说不熟，却为对方一句诗，在边塞等过一个没风的黄昏。后世为这事写了很多文章，猜了很多恩怨。我问到了，可是他们俩都嘱咐我别说。我只告诉了晁衡一个人，现在又写在这里，不能算守信用。
-> ch2_sil_mediate

## ch2_sil_mediate
晁衡: 寺墙那一侧，有个空院子。我那儿有支好笛子。
晁衡: 若有人能请动他们……不见面。只隔一道墙。贾君觉得呢？
? “我来安排。” {need heart.jing>=3 || heart.qing>=3 "静 3 或 情 3"}
  我: 我来安排。跟这边说有人请教琴，跟那边说有好酒。
  晁衡: 若是问起隔壁是谁？
  我: 就说是个过路的。
  -> ch2_wall
? “还是由着他们吧。”
  我: 由着他们吧。
  晁衡: 也好。贾君若改了主意，灯会散之前，我都在这儿。

## ch2_wall
@fade black 700
@music none
@warp wangwei wall_w
@warp libai wall_e
@warp chaoheng wall_w
@player wall_e
@hide chaoheng
@hold wangwei qin
@pose wangwei play
@goto me wall_me now face=libai
@pose me sit
@pose libai sit
@prop flute at libai/L
@prop jug at libai/R model=gourd
@cam wall_mid wide
@fade clear 900
@wait 900
: 一道土墙，不高。墙这边是李白，手里一支笛子，一壶酒。
@cam libai mid
@act libai toast &
李白: 酒倒是好酒。隔壁是谁？
我: 过路的。
李白: 过路的还带琴？
@wait 700
@music wangchuan
: 墙那边，琴响了。
@cam wangwei mid
@wait 2600
@act libai toast hold &
@cam libai near
@wait 900
: 李白的酒壶停在嘴边。
@look libai wangwei
李白: ……这个过路的，手上功夫不坏。
@rest libai
@prop jug to libai+.45,.12,.2 500 arc=.02 &
@act libai dust 1.6 &
: 他听了一段，又听了一段。把酒壶放下，在袖子上擦了擦手。
@prop flute to libai/R 300 arc=.03
@look libai none
@act libai think hold &
@cam libai side
@wait 1300
: 笛子进去的时候很小心，像怕踩着谁的影子。
@fx petal wall_mid .6
@wait 1400
@cam wangwei hands
: 琴慢了一点，给它让出一条路。
@cam wall_mid wide
@wait 2000
: 后来就分不清谁跟着谁了。
@wait 2600
: 一曲完了。墙两边都没有出声。
@pose wangwei sit
@rest libai
@wait 1500
@cam libai~me near
李白: 贾兄。隔壁到底是谁？
? “一个听过你名字的人。”
  @set c2_wall_told true
  我: 一个听过你名字的人。
  @wait 1200
  @call ch2_wall_flute
  : 他没动。过了一会儿，把那支笛子轻轻搁在墙头上。
  李白: 那就别告诉我了。
  @heart qing 1
? “过路的。”
  我: 过路的。
  @wait 900
  李白|smile: 嗯。我也是。
  @call ch2_wall_flute
  : 他把那支笛子搁在了墙头上。
  @heart jing 1
@wait 700
@cam wall_mid wide
@pose wangwei idle
@hold wangwei none
@goto wangwei wall_wb face=wall_top
@act wangwei take &
@wait 450
@prop flute to wangwei/R 400 arc=.05
: 墙那边有人站起来，走了几步，停下。然后脚步声远了。
@goto wangwei wall_w &
@prop flute off
@cam wall_top near
@pose me idle
@look me wall_top
: 我抬头看的时候，墙头的笛子已经不在了。
@set silence 'mediated'
@set c2_wall_done true
@bond libai 3
@bond wangwei 5
@codex a_geqiang
@illus shot
@quote 李白: 那就别告诉我了。
@novel 我撒了两个小谎，把他们请到一堵墙的两边。琴先起，笛子跟进去，起初客客气气，后来就忘了客气。一曲终了，谁也没问，谁也没走近。李白把笛子留在墙头，再看时已被人取走了。这件事没有人写下来。两部诗集里仍然找不到对方的名字。后人说他们不和，也有人说他们不熟。我坐在墙根底下，哪边都听见了。
@fade black 700
@warp wangwei wangwei
@pose wangwei sit
@show chaoheng
@warp chaoheng chaoheng
@prop jug off
@warp libai tavern_b
@pose libai drink
@player temple
@music changan
@fade clear 900
@cam free

## ch2_wall_flute
@pose libai idle
@cam libai side
@goto libai wall_eb face=wall_top
@act libai give at=wall_top &
@wait 500
@prop flute to wall_top 500 arc=.1
@cam wall_top near
@wait 500

## ch2_lantern
@if !flag.c2_reunion || !flag.c2_sign
: 二十丈高的灯楼，还没点。工匠们吊在半空系最后几盏。
> 等人齐了再来看。
@else
: 工匠都下来了。底下的人越聚越多，李白拎着半坛酒，在人堆里等我。
@call ch2_trial_riddle
@if flag.c2_sil_start && flag.silence!='mediated'
> 灯一点，今晚就快到头了。晁衡托我的事，还没个了结。
@elif !flag.c2_sil_start || !flag.c2_shi1
> 灯一点，今晚就快到头了。城里还有些地方我没走到。
@end
? 挤到最前面去
  -> ch2_tower
? 再逛一会儿
  : 灯楼不急。它在等宫里的更漏。
@end

## ch2_tower
@fade black 500
@set c2_tower true
@player lantern
@show xiaoman tw_from
@show libai tw_lb
@goto me tw_me now face=tw_hang
@prop mylamp at xiaoman/R model=lamp_{word}
@fade clear 700
@cam lantern low
灯客: 要点了要点了！别挤！
@cam xiaoman near
@act xiaoman wave &
小满: 师父！这儿！
@goto me tw_me now face=xiaoman
@cam me wide
@goto xiaoman me run d=1.1
: 小满从人缝里钻出来，怀里抱着一盏灯，裹得很严。
@cam xiaoman~me near
小满: 我问过了，最底下那层缺一盏，工匠说随便谁挂。
小满: 我挂不挂？会不会……跟别的不配？
? “挂。”
  我: 挂。
  小满: 那可是我写的字。
  我: 所以才挂。
  @heart hao 1
? 把她举起来
  @goto me tw_hangf face=tw_hang
  @act me crouch hold &
  @cam me side
  : 我没说话，蹲下来，让她踩着我的肩膀。
  @goto xiaoman me+0,.78,-.05 now face=tw_hang
  @rest me
  小满: 你行不行啊？
  > 不太行。我是坐办公室的。
  @heart qing 1
? “你自己觉得呢？”
  我: 你自己觉得呢？
  @look xiaoman tw_hang
  @cam xiaoman back
  : 她看了看满楼的锦绣，又看了看怀里那盏。
  @cam xiaoman near
  @act xiaoman nod &
  小满: 我觉得它们该来配我。
  @heart qi 1
@set c2_hung true
@bond xiaoman 4
@goto xiaoman tw_hangk now face=tw_hang
@cam tw_hang mid
@wait 400
@act xiaoman pointup 1.6 at=tw_hang &
@wait 700
@prop mylamp to tw_hang 500 arc=.1
: 她把灯系在最底下，左边数第三个。纸上一个字：“{word}”。
@cam tw_hang close
@wait 700
@goto me tw_me face=tw_hang &
@goto xiaoman tw_xm face=tw_hang &
@music none
@cam lantern wide
: 鼓敲了一声。
@sfx drum
@wait 1400
: 整个长安都不说话了。
@wait 1200
@music changan
@sfx firework
@cam lantern low
@shake
@wait 700
: 灯从底下往上亮。一层，一层，一层。五万盏。火光像水倒着流上天去。
@wait 1800
@if !image.denghuo
@image denghuo
@end
@codex a_denglou
@cam tw_hang near
@fx gold tw_hang 1.2
: 最先亮的，是左边数第三个。
@wait 700
@act xiaoman cheer 2 at=tw_hang &
@cam xiaoman near
: 小满张着嘴。灯火在她眼睛里，一层一层地亮上去。
小满: 师父。我的字亮了。
@wait 900
@goto libai me+-1.05,0,.15 now face=tw_hang
@cam libai near
@act libai pointup 1.6 &
李白: 疑是银河……
@face libai me
@face me libai
@cam libai~me near
我: 换一句。这句用过了。
李白|laugh: 我自己的，用两回怎么了！
@novel 上元的最后一夜，灯楼点起来了。五万盏灯，从底下往上亮。最底下左边数第三盏，写着一个“{word}”，最后一笔戳破了纸。皇帝在宫墙上看，百官在楼上看，八十五岁的贺知章骑在栏杆上看。没有人知道哪盏灯是谁写的。小满说，师父，我的字亮了。我说嗯。我摸了摸手机，没有拿出来。后来我觉得这样也对。
@illus shot
@goto hezhizhang me+1.4,0,-2.6 now face=me
@cam hezhizhang near
@act hezhizhang beckon &
贺知章: 转起来了！胡旋台转起来了！快快快，扶我一把！
@prop mylamp off
@cam free

## ch2_lb_tower
@if !flag.c2_coat
@call ch2_lb_coat
@end
@if !flag.c2_lbt1
@set c2_lbt1 true
@act libai pointup 1.6 at=drum &
李白: 贾兄，你看陛下在那上头，看灯。
我: 你不上去陪着？
李白: 他没叫我。
@wait 500
李白|smile: 正好。上头看不见灯的背面。
@else
李白: 去看胡旋啊！站我边上有什么好看的。……我知道我好看。
@end

## ch2_dance
@set c2_dance true
@sfx bells
@goto huji stage_c now face=stage_f
@goto me stage_f now face=huji
@goto libai stage_l now face=huji
@show xiaoman stage_x
@face xiaoman huji
@cam huji full
@act huji bow &
: 米七娘站在一张小圆毯上，毯子大不过一张饭桌。
@pose huji dance
@fx petal huji 1.5
: 鼓点一起，她就没了。只剩一团风，和风里的铃铛。
@act libai clap 2 &
@act xiaoman clap 2 &
@wait 1200
@cam stage low
灯客: 一百圈了！脚没出过毯子！
@if !image.huxuan
@image huxuan
@end
@codex a_huxuan
@wait 700
@pose huji idle
@face huji me
@cam huji near
@act huji beckon hold &
胡姬: 谁上来！一个人转没意思！
: 她的手从风里伸出来，正对着我们。
@rest huji
? 自己上
  @goto me stage_d face=huji
  @pose huji dance
  @cam stage_c wide
  @act me dance 3 &
  @wait 1200
  : 我上去了。我转了三圈。
  @act me fall hold &
  @fx dust stage_d
  @act libai laugh 2 &
  > 第一圈看见灯。第二圈看见灯。第三圈看见的是地。
  @cam huji~me near
  胡姬|laugh: 三圈！比贺监强，他上回两圈！
  @rest me
  @set c2_dancer 'me'
? 把李白推上去
  @goto me libai d=.8
  @cam me~libai mid
  @act me push &
  @wait 600
  @goto libai stage_d face=huji &
  : 我在他背上轻轻一推。
  @wait 500
  @goto libai stage_d now face=huji
  @pose huji dance
  @pose libai dance
  @cam stage_c wide
  @prop boot at libai+0,.3,.2
  @wait 1200
  @prop boot to stage_f+-.6,.05,1.4 1100 arc=2.6 &
  : 他居然会。袖子甩开，像一只大鸟，转到第七圈，靴子飞了出去。
  @cam stage_f wide
  @wait 500
  @fx dust boot
  灯客: 哎哟！
  @pose libai idle
  @act libai laugh 2 &
  @cam libai near
  李白|laugh: 谁接住了？接住了归你！
  @bond libai 2
  @set c2_dancer 'libai'
? 把小满抱上去
  @goto me stage_d d=.6
  @goto xiaoman stage_d now face=huji
  @goto me stage_f &
  @cam xiaoman full
  : 小满站在圆毯中间，僵得像根灯杆。
  @cam huji~xiaoman near
  胡姬: 闭上眼。别管人，管铃铛。
  @pose huji dance
  @pose xiaoman dance
  @fx petal xiaoman
  @cam xiaoman full
  : 她闭上眼，转了一圈，又转了一圈。发绳松了，她没发现。
  @pose xiaoman idle
  @act xiaoman stumble at=me &
  @cam xiaoman near
  : 转完她睁开眼，四处找我。
  小满|laugh: 师父！天在转！不是我！
  @bond xiaoman 2
  @set c2_dancer 'xiaoman'
@wait 500
@pose huji idle
@prop boot off
@if flag.c2_dancer=='me'
@novel 胡旋台上的女子来自米国，在一张小圆毯上能转几百圈，脚不出毯子。她伸手邀人，我不知怎么就上去了，转了三圈，摔了一跤。满场的人都笑，李白笑得最响。我坐在毯子上也笑。在修复室那些年，我大概有很久没有当众摔过跤了。
@elif flag.c2_dancer=='libai'
@novel 胡旋台上的女子伸手邀人，我把李白推了上去。他转得比我想的好，袖子像翅膀。转到第七圈，一只靴子飞进了人堆，接住的人当场宣布要传给子孙。那天晚上他光着一只脚看灯，一点也不觉得有什么不对。
@else
@novel 胡旋台上的女子伸手邀人，我把小满抱了上去。她起初僵着，后来闭上了眼睛。她转起来的时候，整个人都松开了，像一盏灯被风吹得打转。她喊，天在转，不是我。她平时说话像三十岁，那一刻刚好十岁。
@end
@call ch2_trial_huxuan
-> ch2_drumfall

## ch2_drumfall
@music none
@sfx drum
@cam drum wide
@wait 1500
: 咚。
@sfx drum
@wait 1300
: 所有人都停住了。
灯客: 三更鼓！放夜到头了！要关坊门了！
@if !image.gusheng
@image gusheng
@end
@codex a_sangeng
@sfx crowd
@shake
@fade paper 500
@set c2_curfew true
@goto hezhizhang stage_h now face=me
@goto me stage_f+-1.6,0,-1.2 now face=hezhizhang
@goto huji stage_c+1.2,0,-1.2 now
@goto libai stage_x+-2.2,0,-3 now face=drum
@hide xiaoman
@fade clear 700
@prop mess1 at stage_f+1.2,.02,.8 model=shoe rot=50
@prop mess2 at stage_f+-1.4,.02,1.1 model=fan
@prop mess3 at stage_f+.2,.06,1.7 model=lamp_ rot=30
@cam stage_f wide
: 刚才还挤不动的街，一下子全是空的。只剩下满地的鞋，扇子，和踩扁的灯。
@goto hezhizhang me d=1.4 now
@face me hezhizhang
@cam hezhizhang~me mid
@act hezhizhang beckon &
贺知章: 贾小友！他归你了，说好的！家在前头那个坊，花多的院子就是！
贺知章: 我也该回家了。
@wait 500
@look hezhizhang moon
@cam hezhizhang near
贺知章|smile: 回远一点的那个家。熬过今年，我就跟陛下告老。
@look hezhizhang me
? “一路平安。”
  我: 一路平安，贺监。
  贺知章: 八十多年都平安过来了，就这一段路，还能怎么着？
? “村口的小孩会认得您的。”
  @goto hezhizhang hezhizhang+0,0,-3 &
  我: 村口的小孩会认得您的。
  @face hezhizhang me
  @cam hezhizhang mid
  : 老头已经走出几步，又回过头来，胡子在风里飘。
  贺知章: 不认得才好。不认得，我就能再给他讲一遍。
@act hezhizhang wave at=me &
@act me bow at=hezhizhang
@goto hezhizhang drum &
@cam hezhizhang back
@wait 900
> 他说到做到。第二年正月，他真的告了老。到家以后，写了二十八个字。
@cine x_huixiang
@poem huixiang
@set c2_drum true
@show xiaoman xiaoman
@wait 900
@cam xiaoman wide
: 整条街只剩一个摊子还亮着。
@cam free

## ch2_xm_promise
@prop lamps at xiaoman/R model=lampstring
@cam xiaoman mid
@act xiaoman dust 1.6 &
@fx gold xiaoman/R .8
: 小满在收摊。她把没卖完的灯都点着了，穿成一串。
@if flag.c2_dark
: 我没问她为什么。她看我一眼，知道我知道。
@end
小满: 还不走？别走大街，武侯专抓大街上的。贴着墙根，躲着火把走。
我: 你呢？
小满: 我就住这坊。你们才是外头的。
@wait 500
小满: 师父，你明年还来吗？
? “来。”
  @set c2_promise 'yes'
  我: 来。
  小满: 说好了。来了我就不收你学费。
  > 我答应了。我不知道我凭什么。
  @heart qing 1
? “我不知道。”
  @set c2_promise 'unsure'
  我: 我不知道。我说了不算。
  : 她点了点头，像个听惯了实话的大人。
  小满: 那我把摊子摆在老地方。你说了不算，摊子我说了算。
  @heart jing 1
? “等你把字练好我就来。”
  @set c2_promise 'write'
  我: 等你把字练好，我就来。
  小满: 练到多好？
  我: 练到比我好。
  小满: 那快。你那字也就那样。
  @heart hao 1
@bond xiaoman 4
@act xiaoman wave at=me
@goto xiaoman xm_home &
@wait 700
@cam xiaoman back
@wait 1000
: 她提着那串灯走了。巷子很黑，她走过的地方是亮的。
@prop lamps off
@hide xiaoman
@prop jar at libai~alley1:.5+.45,0,.3 model=jar scale=.8
@cam libai wide
: 墙根底下，李白抱着空坛子，坐着睡着了。
@cam free
@if flag.c2_promise=='yes'
@novel 鼓声一响，长安就空了。小满把卖剩的灯都点上，提成一串。她问我明年还来不来，我说来。话出口我才想起来，我连自己明天在哪儿都不知道。可她已经放心地走了，一串灯晃进巷子里，越来越小，最后剩一粒。我看着那粒光，把这句话又跟自己说了一遍。
@elif flag.c2_promise=='write'
@novel 鼓声一响，长安就空了。小满问我明年还来不来。我说等你把字练得比我好。她说那快，你那字也就那样。她提着一串没卖完的灯走进黑巷子，一路走，一路还用手指在空中写。我猜得出写的是哪个字，因为最后一笔，她整条胳膊都往下按。
@else
@novel 鼓声一响，长安就空了。小满问我明年还来不来，我说我不知道，我说了不算。她没有闹，只说摊子还摆在老地方。她提着一串没卖完的灯走进黑巷子。我宁可她闹一场。十岁的孩子不该这么会听实话。
@end

## ch2_carry
@if !flag.c2_promise
@look me xiaoman
: 他睡得正沉。我回头看了一眼，小满的摊子还亮着。
> 先去跟她说一声。
@else
-> ch2_carry_go
@end

## ch2_carry_go
@goto me libai d=.9
@act me crouch 2.6 &
@pose libai sit
@cam libai~me near
李白|drunk: 贾兄。瀑布怎么不响了？
我: 这儿是长安。能站起来吗？
李白|drunk: 能。
@emote libai …
: 他没有动。
@act libai cough &
李白|drunk: 我站起来了吗？
? 背上他
  @prop jar off
  @fade black 350
  @goto me cg_me now
  @ride libai me .85 .3
  @cam me~cg_wh near
  @fade clear 400
  @act me stumble &
  @emote me 汗
  > 贺监说得对。真沉。
  @goto me cg_wh &
  @wait 1200
  @fade black 350
  @ride libai none
  @goto libai me d=.9 now
  @fade clear 250 &
? 先歇口气
  我: 你先醒醒酒，我看看路。
  -> ch2_carry_wait
@time night
@mode stealth_curfew
@if result=='caught'
-> ch2_caught
@else
-> ch2_sneaked
@end

## ch2_carry_wait
李白|drunk: 路是直的。是长安歪了。
@cam free

## ch2_caught
@set c2_caught true
@goto me cg_me now
@ride libai me .85 .3
@show wuhou cg_wh
@goto wuhou cg_wh now face=me
@cam wuhou near
@prop torch at wuhou/L model=torch
@act wuhou scold at=me &
@act me startle &
武侯: 站住！犯夜！
@cam me~wuhou mid
: 两支火把，一左一右。领头那位胡子比刀还硬。
武侯: [[犯夜者，笞二十|a_xiaojin]]。背上那个，也算一个，四十。
我: 军爷，他病了。
> 律上说，有急病的不算犯夜。我修过那一卷。
武侯: 什么病？
李白|drunk: ……思乡……
@goto wuhou me d=.85
@cam me~wuhou near
@fx breath me+.2,1.6,.6 1.2
@wait 400
@act wuhou startle &
: 一股酒气喷了武侯一脸。
武侯: 这叫思乡？
? “这是李翰林。”
  我: 这是翰林院的李白。
  武侯|surprise: 哪个李白？写“床前”那个？
? “您闻闻，病得不轻。”
  我: 您闻闻，病得不轻。
  : 年轻些的那个凑过来闻了闻，忽然叫起来。
  武侯: 头儿，这是李学士！我娘会背他的诗！
武侯: 口说无凭。叫他现作一首，作得出来，就是真的。
@wait 500
我: 太白，作诗。
@cam me near
@act libai pointup 2 &
李白|drunk: 嗯……你家……门槛……
@wait 900
李白|drunk: ……真高。
@goto wuhou cg_wh face=me &
@cam me~wuhou mid
@fx leaf me 1.2
@wait 1100
: 夜风吹过去。两支火把都在等下一句。没有下一句了。
武侯: 完了？
我: 完了。翰林的诗，讲究个余味。
@wait 800
@cam wuhou near
@act wuhou think 1.8
@act wuhou nod &
: 领头那位皱着眉想了半天，慢慢点了点头。
武侯: 细想，是有点意思。小六，记下来！
: 二十板子没有打。他们一左一右举着火把，把我们一路“押”到了家门口。
武侯: 顺路。巡夜，顺路而已！
武侯: ……他醒了，能给签个名不？
@prop torch off
@hide wuhou
@codex a_wuhou
@novel 我背着李白，到底没躲过巡夜的武侯。他们要他当场作诗验明正身。他趴在我背上想了很久，作出来六个字：你家门槛真高。武侯反复品味，叫人记了下来，然后举着火把把我们送到家。这首诗没有传世，我替后来的研究者松了一口气。
-> ch2_home

## ch2_sneaked
@goto me cg_me now
@ride libai me .85 .3
@cam me~cg_wh wide
@goto me cg_wh+0,0,-3 &
@wait 400
: 最后一支火把拐过了街角。
李白|drunk: 贾兄，刚才那只猫，走在前头给我们看路呢。
@cam me near
我: 你醒着？
李白|drunk: 没有。
我: 醒着你自己走。
李白: 我睡着了。
@act me stumble &
@emote libai ♪
> 我把他往上颠了颠。他在我背上哼起歌来，蜀地的调子。
@bond libai 1
@novel 长安的坊墙一道接一道，火把在墙外头走，我们在墙根底下走。他很沉，酒气热烘烘地喷在我脖子上，嘴里还哼着歌。有一回武侯离我们只有三步，他忽然不哼了，等人走远，又从断掉的地方接着哼。我这才知道他是醒着的。我没拆穿，接着背。
-> ch2_home

## ch2_home
@fade black 900
@ride libai none
@set c2_home true
@time night
@warp libai garden_b
@player garden
@pose libai sit
@paint garden 18 2000
@music none
@fade clear 1400
@goto libai garden+.45,0,-.15 now
@pose libai idle
@cam garden wide
@wait 1200
: 院子不大。花开得不讲时令，月亮满得快要滴下来。
@act libai stumble &
@cam libai~me mid
李白: 到家了。放我下来吧，再背就要长在你背上了。
@act me dust 1.4 &
我: 你真醒着啊？
@act libai laugh 1.4 &
李白: 从第二个路口开始。
@goto libai garden_b &
李白: 你随便看看。我找找酒藏哪儿了，他们老给我藏起来。
@music caishi
@cam free

## ch2_peony
@if !flag.c2_peo
@set c2_peo true
: 正月里的牡丹。花根底下埋着炭盆，暖烘烘的。
@look libai peony
李白: 宫里赏的。[[拿火骗开的|a_mudan]]。它们还当是春天呢。
李白: 骗开的，也是花。就是谢得快。
@else
@act me crouch 1.6 &
@fx petal peony .4
: 有一朵开得太急，花瓣边都焦了。
@end

## ch2_got_mudan
> 它开得那么用力，不知道自己早了两个月。

## ch2_got_mingyue
> 庐山那晚没有月亮，只有星星。今晚只有月亮。
> 外婆阳台上也是这一个。

## ch2_got_yingzi
: 月亮在背后。地上，他的影子旁边，是我的影子。
> 他的四十三岁，我的还是那天。影子倒看不出谁老。
@cam libai~me low
: 两个影子碰了一下杯。我们俩谁都没动。
@codex a_duzhuo

## ch2_garden_c
@if item.jiuzhan
: 石桌上摆着一壶酒，一只杯。我把那只缺口的酒盏放在对面。
> 缺口转到外头，就看不出来。
@else
: 石桌上摆着一壶酒，一只杯。
@end

## ch2_garden_talk
@if !flag.c2_g1
@set c2_g1 true
@prop jug at libai/R model=gourd
@act libai cheer 1.4 &
@fx dust libai/R .4
李白: 找着了！藏在米缸里。他们以为我不做饭，就不会开米缸。
@prop jug at gd_table+.3,0,0,y model=gourd
李白: 你先转转。花也看看，月亮也看看。喝酒这个事，不能一上来就喝。
? “不转了，喝。”
  我: 不转了，喝。
  李白|laugh: 好！十八年了，是该急一急。
  -> ch2_drink
? “那我转转。”
  李白: 去吧。墙角那棵开得最傻，你替我夸夸它。
@else
李白: 转完了？
? 坐下，喝酒
  -> ch2_drink
? 再待一会儿
  李白: 月亮还早。
@end

## ch2_drink
@goto me gd_me now face=gd_table
@goto libai garden_b now face=gd_me
@pose player sit
@pose libai sit
@cam libai~me mid
@if item.jiuzhan
@prop cup at gd_table+0,.02,.1,y
@look libai cup
@look me cup
@prop jug at libai/L model=gourd
@cam libai~me hands
@wait 500
@emote libai …
: 他看见我那只酒盏，倒酒的手停了一下。
@cam libai near
李白: 你还留着。
我: 对你是十八年。
李白: 对你呢？
我: 没几天。
@wait 500
@else
@prop cup at gd_table+0,.02,.1,y
@prop jug at libai/L model=gourd
@end
@prop cup to libai/R 350 arc=.05
@cam libai~me hands
@sfx pour
@fx drip libai/L .6
@act libai give &
@wait 500
@prop cup to me/R 420 arc=.03 &
@act me take &
: 他把酒倒满，递过来。缺口朝着他自己。
@cam libai near
李白: 贾兄。我现在什么都有了。
@act libai give 1.8 &
李白: 皇帝给我[[调过一碗汤|d_tiaogeng]]。你信吗？拿着勺，就这么调。
我: 那不是你想要的吗？
李白: 是啊。
@wait 900
李白|sad: 他们[[叫我写花|d_qingping]]，我就写花。写人，就写人。写得真好，满屋子都夸。
@pose libai idle
@goto libai garden_b+.7,0,-.8 face=peony
@cam libai side
李白: 那天回来的路上，我经过一个水缸，往里头看了一眼。你猜我看见什么？
我: 什么？
@face libai me
@cam libai close
李白: 一只[[会念诗的鹦鹉|d_xueyi]]。
@wait 900
? “你在庐山的时候，没人听你也喊。”
  我: 你在庐山的时候，没人听，你也对着瀑布喊。
  @wait 600
  李白: 那时候我嗓子真好。
  李白|smile: ……现在也不坏。
  @heart hao 1
  @bond libai 3
? “鹦鹉不赊账。”
  我: 鹦鹉不赊账。你欠阿婆四壶酒。
  @cam libai near
  @act libai laugh 1.8 &
  @fx drip libai/L
  : 他愣了愣，笑得把酒洒在了袖子上。
  李白|laugh: 对！欠着酒钱呢，那我还是个人！
  @heart qi 1
  @bond libai 3
? 什么也不说，把他的杯子添满
  @prop jug to me/L 350 arc=.05
  @prop cup2 at libai/R model=cup
  @cam libai~me hands
  @act libai give &
  @act me give &
  @sfx pour
  : 我把他的杯子添满了，满得鼓起来一点，没有洒。
  李白: 你这个人，就这点好。
  李白: 别人都急着劝我。
  @heart jing 1
  @bond libai 3
@wait 600
@prop cup2 off
@pose libai idle
@goto libai garden_b face=me
@prop cup2 at libai/R model=cup
@cam libai~me near
@act libai toast at=me &
@act me toast at=libai &
李白: 喝。今天不写花，也不写人。
@goto libai gd_open face=moon
@cam gd_open low
@act libai toast at=moon &
: 他站起来，举起杯子，对着天上让了让，又低头对着地上让了让。
@act libai toast at=libai+0,0,-2 &
李白: 来，来，都别客气。
@prop cup2 off
@wait 400
@cine c2_yuexia
@poem c2_yuexia
@if !image.mingyue
@image mingyue
@end
@illus c2_yuexia
-> ch2_quarrel

## ch2_quarrel
@prop jug off
@prop cup off
@goto libai garden_b now face=gd_me
@goto me gd_me now face=garden_b
@pose libai sit
@pose player sit
@prop note at libai/R
@cam libai mid
@fx breath note .5
: 他写完，吹了吹墨，得意得很。我凑过去看。
@pose me idle
@goto me libai d=.85
@face libai me
@cam me~libai near
我: “独酌无相亲”？
李白: 怎么样？
@act me point at=note &
我: 我明明在这儿啊。
@act libai shake &
@cam libai near
李白: 你不算。
@cam me near
@act me angry 1.6 at=libai &
我: 我背了你半座城！
@cam me~libai mid
李白: 你是不会老的，写了没人信。人家要说，李白编的。
@act libai pointup 1.6 &
李白: 所以月亮，影子，和我。
@wait 500
@act libai point at=me &
@cam libai close
李白: 你是那个影子。
@wait 900
@cam me~libai near
? “那‘醒时同交欢’也有我一份？”
  我: 那“醒时同交欢”，也有我一份？
  李白: 有啊。下一句也有你一份。
  > 下一句是，醉后各分散。
  @wait 800
  @heart qing 1
? “影子不喝酒。”
  我: 影子不喝酒。酒钱你自己结。
  李白|laugh: 记阿婆账上！
  @heart hao 1
? “影子就影子。”
  我: 影子就影子吧。影子跟得紧。
  @wait 500
  李白: 是啊。你可是十八年才跟上来。
  @heart jing 1
@set c2_shadow true
@bond libai 3
@codex a_yuexia
@quote 李白: 你是那个影子。
@novel 他写“独酌无相亲”，我就坐在他对面。我提出抗议。他说你不算，你是不会老的，写了没人信。于是那天晚上有月亮，有影子，有他，没有我。一千多年里，所有人读到这首诗都替他寂寞。我想替自己说句公道话：那壶酒，有一半是我喝的。
-> ch2_end

## ch2_end
@cam garden wide
@wait 500
@cam libai near
李白: 贾兄。
我: 嗯。
李白: 下回别隔十八年。
@wait 900
@prop note to gd_table+0,.01,-.15,y 400 arc=.05
@pose libai sleep
@cam libai full
: 他趴在石桌边上，枕着刚写完的诗，睡着了。墨还没干，印了半句在他脸上。
@wait 900
> “相期邈云汉”。约在银河边上见。我们在庐山见过一次了。
@if flag.c2_wall_done
: 隔着几条街，有人在吹笛子。吹得不熟，吹到第三段，特意慢了半拍。
@wait 1200
@end
@act me pickup at=gd_table &
: 我把杯子收好，灯吹了。远处黑巷子的尽头，还有一粒小小的光没灭。
@cam garden wide
@wait 1200
@sfx cat
@goto cat gd_table+.55,.02,0,y now face=me
@cam gd_table near
: 墨团坐在石桌上，回头看我。
@cam garden wide
: 月光从石阶上漫过来，太白了。
@wait 700
> 不是月光。是纸。
@if flag.c2_caught
@novel 他枕着诗睡着了，墨印在脸上。我把院子收拾了一下。门缝里塞着武侯留下的一张纸条，请李学士醒后给那首诗赐个题目。我替他压在砚台底下。然后白就漫了上来，从石阶，到花，到他的袖子。他说下回别隔十八年。我没敢应声。
@else
@novel 他枕着诗睡着了，墨印在脸上，是反的。我坐着没动，怕一动这一夜就算完了。后来白还是漫了上来，从石阶，到花，到他的袖子。他睡前说，下回别隔十八年。我没敢应声。我们俩之间，这件事从来轮不到我说了算。
@end
@chapter ch3

## ch2_bridge_spot
@if !flag.c2_br
@set c2_br true
@cam me back
@act me think 2.4 &
: 水里也有一座长安，灯朝下挂着，人倒着走。
> 要是跳下去，不知道是哪一年。
@else
: 有人放的河灯在桥墩那儿卡住了，挤成一堆，像在开会。
@end

## ch2_canal
@if !flag.c2_canal
@set c2_canal true
@prop boatlamp at canal_w+0,.1,.75,y model=lamp_ scale=.8 float
@goto me canal_edge face=boatlamp
@cam me side
: 一盏河灯搁浅了，灯上写着“求功名”。
? 推它一把
  @act me reach at=boatlamp &
  @wait 1250
  @fx drip boatlamp
  @prop boatlamp to canal_w+.2,.1,-1.1,y 1500 arc=0
  @prop boatlamp to canal_w+.3,.1,.6,y 1500 arc=0 &
  : 我推了它一把。它转了个圈，又回来了。
  > 明年再考吧。
? 由它去
  @prop boatlamp2 at canal_w+1.2,.1,0,y model=lamp_ scale=.8
  @prop boatlamp2 to canal_w+-2.2,.1,-.2,y 4500 arc=0 &
  : 旁边另一盏漂得很稳，上头写着“求他别考了”。
  @prop boatlamp2 off
@else
: “求功名”还在原地打转。
@end
@if flag.c2_canal
@prop boatlamp off
@end

## ch2_gate
: 金光门。出了这道门，就往西去了。
@act me pat at=gate+0,0,4 &
> 门钉掉了一颗。我摸了摸那个窟窿，凉的。

## ch2_cellar
@if !flag.xiaoman_word
: 一个存菜的地窖，盖板上用炭画了道歪歪扭扭的线。线里头画了一盏灯。
@elif !flag.c2_cellar
@set c2_cellar true
: 一个存菜的地窖。盖板上新写了一个字：“{word}”。墨还没干。
@act me pickup at=cellar+0,0,1.2 hold &
@sfx step_wood
: 我掀开一条缝。底下有草铺，半截蜡烛，一只豁口碗。
> 她说她就住这坊。
? 把盖板轻轻盖回去
  @act me pat &
  @sfx step_wood
  : 我把盖板照原样盖好，缝对着缝。
  > 她没说的，我就当没看见。
  @heart jing 1
? 留点东西
  @act me dust 1
  @prop tissue at me/R
  @act me reach &
  @wait 1250
  @prop tissue to me+0,.03,.8 200 arc=0
  : 我浑身上下只剩一包纸巾。我把它压在了碗底下。
  @prop tissue off
  > 她明天得琢磨一上午。
  @heart qing 1
  @bond xiaoman 2
@else
: 盖板盖得好好的。
@end

## ch2_drum_spot
@if flag.c2_drum
: 鼓皮还在嗡嗡地颤。
@else
: 一面比人还高的鼓。守鼓的武侯靠着它打盹，头一点一点的，每回都差一点磕上去。
> 他要是真磕上去，满城人得白跑回家。
@end

## ch2_wuhou_talk
@if !flag.c2_wh1
@set c2_wh1 true
武侯: 今晚不抓人。[[金吾不禁|a_shangyuan]]。
我: 那您在这儿干什么？
武侯: 等今晚过完。
@else
武侯: 三更鼓一响，你最好已经在家了。你有家吧？
> 有。有点远。
@end

## ch2_market_spot
: 卖面具的，卖糖的，卖会叫的泥鸡的。还有个人在卖“去年的灯”，半价。
> 居然有人买。

## ch2_temple_spot
@if !flag.c2_tem
@set c2_tem true
@act me crouch 2.2 at=temple+0,0,2 &
: 东墙有三道裂。我蹲下来看了看，泥里掺的麻刀少了。
> 能撑两百年。前提是没人放火。
@else
: 廊下有人供了一碗元宵。……不对，是一碗汤饼。[[元宵还没发明|d_yuanxiao]]。
@end

## ch2_stage_spot
: 一张小圆毯，磨得中间快透了。就磨那一个地方。

// ---------- 闯关：灯谜街、胡旋（modes/lantern_riddles.js、huxuan.js） ----------
## ch2_trial_riddle
@if !flag.c2_trial_riddle
@set c2_trial_riddle
: 灯楼还没点。底下先挂出来一排灯谜，围了三层人。
崔九郎: 让一让，让一让。今年的谜，又是我包圆。
李白: 这人年年包圆？
灯客: 年年。去年他猜中一盏，猜错的都说是灯写错了。
李白|laugh: 贾兄，去，灭灭他的威风。
@mode lantern_riddles
@if result=='win'
  崔九郎: ……今年的灯，写得不好。
  李白: 你那盏给我，我照着喝酒。
@else
  李白: 不要紧。猜谜这种事，知道谜底的人都很闷。
@end
@end

## ch2_trial_huxuan
@if !flag.c2_trial_huxuan
@set c2_trial_huxuan
胡姬: 刚才那个不算！我给你们打鼓，听着鼓，重来！
@mode huxuan
@if result=='win'
  胡姬|laugh: 哎！这回脚是脚，鼓是鼓！
@else
  胡姬|laugh: 不会转也不要紧，会笑就行！
@end
@end
