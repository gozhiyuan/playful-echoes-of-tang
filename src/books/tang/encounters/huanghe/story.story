// 外传 · 黄鹤楼。760 春，大雾。李白写不出来的那一天。玩法：对壁 x_hh_dui，拼壁 x_hh_pin。
// flag：hh_met 台阶上说过话｜hh_saw 看过墙｜hh_up 他上楼了｜hh_dui 对过壁｜hh_wn/hh_ws/hh_ww 窗开着｜hh_ban 试写的板子搬出来了｜hh_let 墙皮掉的时候 jie 接/diao 让它掉｜hh_pin 拼好了｜hh_mo 缺口抹平了｜hh_cui 看见崔颢了｜hh_bu 补的字 bai/huang/kong｜hh_nan 南窗 wo 我开/ta 他开｜hh_he 看过江边那只鸟
//   hh_nk 他把南窗又关上了｜hh_hua 崔颢那句话｜hh_wen 你说了他问你什么
// 从玩法来：hh_f0..5 掉了哪几块｜hh_p0..5 补上了（歪几度）｜hh_yan 你指了“乡关何处是”｜hh_slip 松早了几回
// 读主线：poem.c4_huanghelou（听过孟浩然那首）；truth == 'told'（第四章跟他说破过后来）
// 留给以后：x_huanghe_bu 墙上补的是什么

## hh_start
@fade paper 0
@time day
@weather fog
@music none
@wait 500
: 江夏，黄鹤楼底下。春天，大雾。
@cam bank wide cut
@fade clear 1600
: 半座楼站在雾里。上半座还在不在，看不出来。
: 台阶走到一半的地方，坐着一个人。
@cam libai jie3
> 那个坐法，我认得。
@cam free

// 江边那只鸟
## hh_he
@set hh_he
@cam he near
: 水边站着一只大鸟，一条腿。雾里看，浑身是黄的。
> 黄鹤？
@goto me he_me d=.4
: 走近了，它把另一条腿放下来。腿也是黄的。
: 是泥。江边的泥是黄的，它在里头站了一早上。
> 白的。得洗一洗。
@codex x_hh_louming
@cam free

## hh_li1
@goto me li_me speed=2.2 &
@cam libai jie
@if again
  李白: 你鞋上有白灰。
  @look me me+0,0,.45
  @wait 500
  : 我低头看。没有。
  @look me none
  李白: 现在没有。墙还没刷呢。
  @if flag.x_huanghe_bu=='bai'
    李白: 上回你叫我写的，是“白云”。
  @elif flag.x_huanghe_bu=='huang'
    李白: 上回你叫我写的，是“黄鹤”。
  @elif flag.x_huanghe_bu=='kong'
    李白: 上回你叫我空着。
  @end
  我: 那您怎么还坐在这儿？
  李白: 上回归上回。墙又不记得。
@else
  李白: 慢点。台阶滑。
  : 他没有回头。
  我: 您怎么知道是我？
  李白: 你那个鞋，走路不响。
  @look me me+0,0,.45
  @wait 600
@end
@look me none
@face me libai
@cam libai jie2
我: 您坐这儿做什么？
李白: 歇脚。
@hand me li+.62,.02,.78,y R rub=.05 stay 1800 &
@look me li+.62,.02,.78,y
@wait 700
: 石头上都是水，只有他坐的那一块是干的。
@look me none
? 歇了多久？
  李白: 早上来的。
  : 现在过了晌午。
? 这儿才一半。
  @hand libai libai+-.3,1.25,-.1 R 900 &
  @wait 900
  @hand libai libai+-.2,.6,.6 R 1400 &
  李白: 一半好。往上是楼，往下是路。都还没有走错。
@cam libai jie
李白: 州里请我来题一首诗。
@prop hh_hu to libai/L 420 arc=.05
@wait 200
@prop hh_hu at libai/L model=wjug_dao
@hand libai libai+.22,.95,.42 L stay &
@look libai hh_hu
@wait 700
李白: 酒先喝了，推不掉。
@look libai none
@hand libai none
@prop hh_hu at li+.52,.1,.3,y model=wjug
@look me stair_top+0,3,0
我: 那怎么不上去？
李白|serious: 上头那面墙，已经有人了。
@look me none
@cam libai hands
@hand libai libai/R rub=.02 stay 2400 &
: 他手里转着一支笔。笔头是干的。
@hand libai none
@cam libai jie
@hand libai libai+-.38,1.3,-.12 R 1800 &
李白: 你眼睛好，替我上去看看。那首诗还在不在。
? 要是在呢？
  李白|serious: 在就在。我再歇会儿。
? 要是不在了呢？
  李白|serious: 那更难办。
@set hh_met
@image x_huanghe_bi
@cam free

// ───────── 楼上 ─────────

## hh_jiang1
@cam jiang near
@if !flag.hh_j1
  @set hh_j1
  @hand jiang jiang/H L 1100 &
  @wait 1100
  @look jiang me
  泥水匠: 楼上不卖酒。今天刷墙。
  我: 我来看墙上的诗。
  泥水匠: 看吧。天黑以前还有。
@else
  @act jiang point at=wall_me &
  泥水匠: 字在那一面。背着门的那面。
@end
@cam free

// 墙背后的木牌。看过，交差的时候有一句
## hh_pai
@set hh_pai
@goto me pai speed=2 &
@cam paizi near
@wait 500
: 墙背后挂着一块木牌，漆是新的。右边一行“题黄鹤楼”，左边一行“李白”。
> 题目有了，落款也有了。当中空着。
@if !flag.hh_pin
  我: 他还没有写呢。
  泥水匠: 州里叫木匠先做的。说到时候省事。
  ? 他要是不写呢？
    泥水匠: 那也是一块好木头。
  ? 他写得长，放不下呢？
    泥水匠: 木匠问过。州里说，叫他写短点。
@end
@cam free

## hh_wall
@set hh_saw
@cam wall wide
: 一面灰墙立在当中，把楼隔成两半。进门看见的是背面，绕过来才有字。
: 八行，从右往左。墨淡了，灰裂了，劲还在。
> 崔颢的《黄鹤楼》。这个我背过。
@cam que near
@hand me gap_c R r=.03 1500 &
@wait 500
: 头一行缺了一块。“昔人已乘”，底下是个黄泥窟窿，再底下一个“去”。
@goto me jiang_me speed=2.4 &
@cam jiang near
@hand jiang jiang+0,.8,.38 L stay &
@look jiang hh_wan
@wait 700
@prop hh_sui at jiang+.06,1.75,.4,y model=qiangpi scale=.3
@prop hh_sui to hh_wan 380 arc=0
@prop hh_sui off
@sfx water
@fx drip hh_wan .6
泥水匠: 上个月掉的。掉进长史的汤里了。
@look jiang none
我: 那两个字呢？
@hand jiang jiang/H L 1300 &
@wait 1300
泥水匠: 长史喝了。
@cam me near
我: ……喝了？
@cam jiang near
泥水匠: 他说汤咸。
? 长史后来怎么样？
  泥水匠: 后来就叫我来刷墙。
  -> hh_wall2
? 那两个是什么字？
  泥水匠: 我不认得字，我认得墙。
  @hand jiang jiang+-.12,1.22,.36 R 1100 &
  @wait 700
  @hand jiang jiang+-.12,.86,.42 R rub=.07 1500 &
  泥水匠: 是两个。上头那个小，底下那个大。
  -> hh_wall2

## hh_wall2
@prop hh_moz at jiang/R model=mozi
@cam jiang near
@hand jiang jiang+-.1,1.1,.42 R rub=.14 1700 &
泥水匠: 旧的刷掉，请台阶上那位题一首新的。
@hand jiang hh_tong+0,.36,0 R rub=.05 stay 2200 &
@look jiang hh_tong
@cam tong near
@wait 500
泥水匠: 石灰和好了，隔夜就死。天黑以前得上墙。
@look jiang none
@cam wall wide
泥水匠: 这面墙我刷过四回。有字这一块，回回绕开。
@cam jiang near
我: 为什么绕开？
@prop hh_moz off
@hand jiang jiang/B R 900 &
泥水匠: 我当是镇水的符。刷了要出事的。
? 它是首诗。
  泥水匠: 诗管用么？
  我: ……不大管用。
  泥水匠: 那刷了也行。
? 您就当它是符。
  @act jiang nod 1 &
  泥水匠: 我说呢。这楼一回也没叫水冲过。
@cam free

## hh_li2
@goto me li_me speed=2.4 &
@hand libai libai+0,.92,.3 LR stay &
@cam libai jie2
李白|serious: 还在么？
? 在。
  李白|serious: 可惜。
  @hand libai none
  @wait 600
  : 他说可惜，肩膀倒松下来了。
? 在，缺了两个字。
  @hand libai none
  @look libai me
  @wait 500
  : 他回过头来。今天头一回。
@look libai me
@cam libai~me near
我: 头一句缺了两个字。掉在汤里，叫人喝了。
@cam libai jie
李白: 喝了？
@hand me me/H R 900 &
我: 他说咸。
李白: 谁这么有福气。
@look libai none
@act libai standup &
@wait 700
@pose libai idle
@face libai me
: 他站起来了。
李白|serious: 缺哪两个？
@cam me near
@hand me me+0,1.2,.36 LR 1700 &
@wait 400
我: “昔人已乘”，底下那两个。
@goto cat li+-1.1,0,1.75 now face=li_up
@rest cat
@cam up low
@goto cat li_up+-1.3,0,-.2 speed=3.4 &
@wait 700
@goto libai li_up speed=2.6
@wait 300
: 他一步两级，上了四级，又停住。
@face libai me
李白: 我上去，是替他看看墙。不是去写。
@act me nod 1 &
我: 嗯。
@act libai point at=me &
李白: 你别嗯。
@goto libai stair_top speed=2.6 &
@wait 600
@fade paper 700
@set hh_up
@warp me round_b
@warp libai round_a
@pose libai idle
@warp jiang jiang_z
@cam hall door cut
@fade clear 700
@goto me round_a+.7,0,-.2 now
@goto libai round_a+0,0,2.2 speed=1.6
@hand libai libai+-.1,1.56,.27 R stay &
@cam libai near
@wait 700
: 进了门，他拿袖子挡着脸，贴着墙走过去。
@goto libai li_w &
@goto me round_b speed=1.6 &
@wait 700
@cam hall wide
: 走到西边窗跟前，站住，背对着墙。
@cam jiang near
泥水匠: 他怕墙？
我: 他怕字。
@api gap 0
@cam free

## hh_dui0
@face libai win_w
@face me libai
@cam libai w
@hand libai libai+-.12,1.28,.5 R 1500 &
李白: 墙归墙，景归景。我写外头，又不写墙。
李白: 替我把窗推开。
@goto me win_w d=.7
@act me push 1.2 &
@api win w 1
@set hh_ww
@wait 500
@fx breath win_w+0,1.5,.7 4
@wait 400
@cam libai wf
@fx breath win_w+.7,1.4,.5 4
: 窗一开，雾先进来，江声后进来。
@goto me win_w+.55,0,-.15 speed=1.4 face=libai &
@cam wall wide cut
@api dropnext 1
@wait 1200
: 身后“啪”的一声。
李白|surprise: 什么掉了？
@look jiang wall_me
@cam jiang near
泥水匠: 墙。开窗就潮，潮了就掉。
李白: 掉了几个字？
@cam jiang near
@hand jiang jiang+-.1,1.18,.42 R 1700 &
@wait 300
泥水匠: 一巴掌。
@look jiang none
@cam libai w
@hand libai lan+.1,.02,0,y LR stay &
李白|serious: ……开着吧。
@look me wall_me
@look libai me
李白: 我说一样，你在墙上替我找一样。他有的，我就不写。
@look libai none
@look me none
@hand libai none
@mode x_hh_dui
@set hh_dui
@cam libai hands cut
@hand libai libai+0,1.08,.3 LR rub=.03 stay 2600 &
@wait 400
: 云，树，草，楼，烟。五样，都叫人写过了。
@if flag.hh_yan
  @hand libai libai/L stay 2200 &
  : 还有一样，是我指的。他没有接话，把手收回袖子里。
@end
@cam libai wf
@hand libai lan+.1,.02,0,y LR stay &
@look libai win_w+0,1.2,9
李白|serious: 我年轻的时候就听人念过这首。
李白|serious: 那时候想，等我上来，再看。
@look libai none
@cam libai~me near
? 上来过么？
  李白: 上来过两回。都说天晚了，没绕到这边来。
? 您怕他写得好？
  李白: 不怕好。好的多了。
  @cam libai w
  @hand libai none
  @wait 900
  李白|serious: 怕他写完了。
@hand libai none
@prop hh_moz at jiang/R model=mozi
@hand jiang hh_tong+0,.38,0 R rub=.05 stay 2200 &
@cam jiang near
@sfx tap
泥水匠: 石灰不等人。
@cam libai~me mid
李白: 我也不等石灰。换个窗。
@prop hh_moz off
@novel 他站在窗口，把后背对着墙，一样一样说给我听。云、树、草、楼、烟。我一样一样在墙上找着了，指给他看。每找着一样，他就小声说一句什么。后来他不说了。
@cam free

// ───────── 再开一扇窗，或者说说话 ─────────

## hh_jiang2
@cam jiang near
@if !flag.hh_j2
  @set hh_j2
  @goto me jiang_me speed=2 &
  @look jiang libai
  @wait 500
  泥水匠: 我想起来了。前两天就是他。
  @look jiang none
  我: 哪个？
  @hand jiang jiang+-.1,.62,.42 R rub=.04 stay 1500 &
  @sfx knock
  @wait 450
  @sfx knock
  @cam jiang~me mid
  泥水匠: 喝多了，拍着底下的栏杆，说要捶碎这座楼。
  @hand jiang hh_tong+0,.36,0 LR r=.12 stay &
  泥水匠: 我就来问他，先捶哪面墙。我好把灰桶挪开。
  @cam jiang near
  ? 他怎么说？
    @emote jiang ！
    泥水匠: 他说桶也捶。
  ? 他说着玩的。
    @look jiang hh_tong
    泥水匠: 说着玩，也震下来半桶灰。
  @look jiang none
  @hand jiang none
  @if flag.hh_he
    我: 江边有只黄的鹤。
    @hand jiang jiang/B R rub=.06 1300 &
    泥水匠: 泥黄。我站一天，我也黄。
  @end
  @codex x_hh_chui
@else
  泥水匠: 还开窗？再开，墙就到地上去了。
@end
@cam free

## hh_win_n
@cam north view cut
@goto libai li_n &
@goto me win_n d=.6
@act me push 1.2 &
@api win n 1
@set hh_wn
@wait 1000
@api peek .4
: 北边是下水。雾里漏出几片帆，指甲那么大。
@api dropnext 1
@wait 900
@cam jiang near cut
@hand jiang jiang+-.1,1.18,.42 R 1300 &
泥水匠: 又一巴掌。
@cam libai n cut
@if poem.c4_huanghelou
  李白|serious: 这一扇，不推开我也知道外头是什么。
  我: 孟夫子。
  李白: 跟你说过了。说过的不说第二遍。
  : 他还是看了很久。
@else
  李白|serious: 我在这儿送过一个人。站到看不见船，看不见帆。
  李白|serious: 后来写了四句。
  我: 怎么没有题在墙上？
  李白|serious: 那时候年轻，觉得墙是给没人替他抄诗的人用的。
@end
李白|serious: 那回好写。有人走。
@face libai me
李白|serious: 今天没有人走。我写谁？
? 写那片帆。
  李白: 写过了。我不偷自己的。
? 写我。我一会儿就走。
  @act libai point at=me &
  李白|serious: 你走了又回来。没有完，写不成。
@api fogback
@cam free

## hh_win_s
@goto me win_s
@face me win_s+0,0,1
@cam libai s
@hand me win_s+0,1.2,.66 stay
: 南边这扇，插销是新的，没有人动过。我把手放上去。
李白|serious: 那扇别开。
? 推开看看。
  @hand me none
  @act me push 1.2 &
  @api win s 1
  @set hh_ws
  @cam south view cut
  @wait 900
  : 什么也看不见。只有水声，从那边过来。
  @api dropnext 1
  @wait 800
  @goto libai round_b now
  @cam sb wide cut
  @goto libai li_s
  @act libai push 1.2 &
  @api win s 0
  : 他走过来，把窗又关上了。
  李白: 风大。
  : 没有风。
  @set hh_nk
? 不开了。
  @hand me none
  李白|serious: 那边是上水。没什么好看。
  : 上水是他来的那一头。
@set hh_sdone
@face libai win_s
@cam free

## hh_li3
@cam libai w
@if !flag.hh_wn && !flag.hh_sdone && !flag.hh_l3
  @set hh_l3
  李白: 别站着。那边还有两扇窗。
  ? 我去开。
    李白: 开。墙的事，叫墙去愁。
    @cam free
  ? 别开了。墙要没了。
    李白: 也是。那就写。
    -> hh_xie
@else
  @act libai shake 1 &
  李白|serious: 窗都看过了。没有了。
  -> hh_xie
@end

// ───────── 试写 ─────────

## hh_xie
@fade paper 500
@set hh_ban
@warp libai ban
@face libai cui_me
@warp me ban_me
@api ban 0
@api fogback
@warp jiang ban+1.05,0,1.15
@pose jiang idle
@face jiang libai
@prop hh_moz at jiang/R model=mozi
@prop hh_b0 at libai/R model=brush
@cam board two cut
@fade clear 600
@act jiang give 1.2 at=libai &
: 泥水匠搬来一块新抹的灰板，叫他先在上头试。写坏了，刮掉不要钱。
@goto jiang jiang_z speed=1.6 &
@cam board near
@act libai write 2 at=cui_me &
@api ban 4
@sfx brush_write
@wait 1200
: 他写得很快。四个字。
我: “昔人已乘”。
@cam board two cut
@look me cui_me+0,1.2,0
@wait 900
: 他看着那四个字。我也看着。
李白|serious: ……这不是我写的。
@look me none
我: 是您写的。
@hand libai libai+-.05,1.18,.36 R stay &
@look libai libai/R
@cam libai hands
李白|serious: 手写的。我没有。
@look libai none
@hand libai none
@cam board two
? 换一个开头。
  @act libai point at=jiuban &
  李白: 换过了。这是第三块板子。
  @cam jiuban near cut
  @wait 500
  : 墙根还靠着两块。头一块是“昔人”，第二块是“昔”。
  @cam board near cut
? 您背得真熟。
  李白|surprise: 谁背它了！
@cam board near
@act libai write 1.6 at=cui_me &
@wait 500
@api ban 5
@sfx brush_write
: 他打了一个叉。叉打得很重，板子撞在地上，咚的一声。
@cam wall flat cut
@sfx creak
@wait 700
泥水匠: 要掉！
-> hh_diao

## hh_diao
@prop hh_moz off
@prop hh_b0 off
? 接住！
  @set hh_let jie
  @warp me kneel_a
  @act me reach 1.2 &
  @api dropnext 3
  @wait 1300
  @cam kneel wide cut
  : 我拿衣襟去兜。兜住了几块，还有几块砸在我脚上。
  泥水匠: 接它做什么？天黑就刷了。
  @pose me crouch
  @hand me me+0,.06,.4 stay 1600 &
  : 我也不知道。我蹲下去捡。
  @goto libai kneel_b
  @pose libai kneel
  : 他不看墙的那个人，也蹲下来了。
? 让它掉。
  @set hh_let diao
  @api dropnext 3
  @wait 1500
  @cam kneel wide cut
  : 我没有动。他也没有动。灰落了一地。
  @goto libai kneel_b
  @cam libai near
  李白: 好了。现在没有了。
  @wait 1600
  李白|serious: “日暮乡关何处是”。
  李白|serious: ……还在。
  李白: 墙上掉了，掉到我脑子里来了。
  @pose libai kneel
  @hand libai libai+0,.05,.42 stay 2000 &
  : 他蹲下去，一块一块地捡。
@warp libai kneel_b
@pose libai kneel
@warp jiang kneel_c
@pose jiang crouch
@warp me kneel_a
@pose me crouch
@prop hh_sp at libai/R model=qiangpi
@prop hh_sp1 at jiang/R model=qiangpi scale=.8
@cam kneel wide
@act libai give hold=.45 &
李白: 这块是“历历”。这块……这块朝哪边？
@rest libai
泥水匠: 你们补不补？补，我就和灰。
? 补。
  泥水匠: 按上去，要按住。等它吃住劲。松早了，往下滑。
? 您不是要刷掉它么？
  泥水匠: 州里叫我把墙弄好。补好了也是好。
  泥水匠: 按上去，要按住。松早了，往下滑。
@prop hh_sp off
@prop hh_sp1 off
@mode x_hh_pin
@set hh_pin
@set hh_mo
@pose libai idle
@pose jiang idle
@pose me idle
@warp libai wall_li
@warp me wall_b
@warp jiang jiang_w
@face jiang gap
@cam wall flat cut
@api mark
: 墙又是一面墙了。满脸的缝。
@cam wall wide
@look libai shu0
@wait 700
@look libai qi
@wait 700
: 他从头看到尾。今天头一回看它。
@look libai none
@cam libai near
李白|serious: 写得真好。
@wait 1200
@face libai me
李白: 这话别传出去。
@goto jiang gap_w speed=2.2 &
@cam que near
: 就剩头一句那两个字。那两个捡不回来，在长史肚子里。
@prop hh_moz at jiang/R model=mozi
@hand jiang gap_c R rub=.08 r=.05 stay 2200 &
泥水匠: 窟窿我抹平了。要写什么，趁湿写。干了不吃墨。
@if flag.hh_let=='jie'
  @novel 墙皮掉下来的时候，我拿衣襟去接。后来三个人蹲在地上拼一首诗。一个不认得字，一个不肯念，还有一个老拿反。灰浆按上去要数到二才能松手。数的时候谁也不说话。
@else
  @novel 墙皮掉下来的时候，我没有接。他说，好了，现在没有了。然后他把第七行念了出来，一个字也没有错。后来三个人蹲在地上，把它一块一块拼回去。灰浆按上去，要数到二才能松手。
@end
@hand jiang none
@goto jiang jiang_w &
@prop hh_moz off
@api gap 1
@cam free

## hh_jiang3
@cam jiang mid
@act jiang point at=gap_c &
泥水匠: 那块地方漏风。墙是整的，不知道从哪儿漏。
泥水匠: 你别忙着写。去跟前站一会儿，别动，就觉出来了。
@cam free

## hh_li4
@cam libai~me near
@if flag.hh_cui
  李白: 你刚才跟墙说什么话？
  @if flag.hh_wen
    我: 答一句问话。没答上来。
  @else
    我: 问它凉不凉。
  @end
@else
  李白: 你去补。你背过书的。
@end
李白: 灰要干了。
? 现在就补。
  -> hh_gap
? 再等一等。
  李白|serious: 等吧。我会等。
@cam free

// ───────── 暗路：站在缺口跟前不动。底下那层是崔颢写墙的那天 ─────────

## hh_lift
@set hh_cui
@era 735
@weather none
@api cui 4
@warp hh_cui cui
@prop hh_cb at hh_cui/R model=brush
@warp me cui_me
@cam hh_cui wide cut
@act hh_cui write 14 at=shu0 &
@wait 900
: 雾没有了。墙是新的，一道缝也没有。
: 有个人站在我刚才站的地方，袖子挽到胳膊肘，正在写字。
@cam hh_cui side
@rest hh_cui
@look hh_cui win_w
: “昔人已乘”。他停下来，往窗外看了一眼。
@cam cloud view cut
@wait 1500
: 外头有一朵云。
@look hh_cui none
@act hh_cui write 9 at=shu0 &
@cam que near cut
@api cui 7
@api wait
> 白云。
@rest hh_cui
@face hh_cui me
@cam hh_cui near
@hand hh_cui hh_cui+-.15,1.2,.42 R 900 &
崔颢: 你挡我光了。
@goto me cui_me+.35,0,-.2 speed=1.2 face=hh_cui &
我: 您是——
崔颢: 汴州来的，姓崔。
? 您写的是“白云”？
  @act hh_cui point at=win_w &
  崔颢: 外头明明有一朵。
? 您就这么往墙上写？
  @hand hh_cui hh_cui+.45,1.2,.0 L 900 &
  崔颢: 墙又不收钱。
@warp hh_cui cui2
@act hh_cui write 30 at=shu2 &
@cam hh_cui side
@api cui 28
@api wait
: 他写得很快。写到“黄鹤一去不复返”，我数了一下。
@act me point at=shu1 hold=.5 &
我: 两个“黄鹤”了。
崔颢: 两个。
@rest me
我: “白云”也两个。“空”两个，“去”两个。
@rest hh_cui
@face hh_cui me
@cam hh_cui near
崔颢: 你是来考我的？
? 考官看见，要扣分的。
  崔颢: 考过了。考中了，才敢这么写。
? 换一个字，不就行了？
  崔颢: 换了，就是我在写它。
  崔颢: 没有换，是它自己来的。
@warp hh_cui cui3
@act hh_cui write 20 at=han &
@cam hh_cui back cut
@api cui 42
@api wait
: 树，草，洲。写到这儿，都是外头看得见的。
@rest hh_cui
@warp hh_cui cui_b
@cam hh_cui out cut
: 他放下笔，转过身来，看着外头。看了很久。
崔颢: 你家在哪边？
@act me point hold=.5 &
: 我抬起手。
@face me win_s
@wait 800
@face me win_w
@wait 800
@face me win_n
@wait 600
: 手指头转了半圈，没有停住。
> 东、南、西、北，都不对。
@rest me
: 我把手放下来了。
@wait 1600
@warp hh_cui cui4
@act hh_cui write 30 at=qi &
@cam hh_cui back cut
: 他没有再问，转过去，接着写。
@api cui 49
@api wait
@cam wall wide cut
: “日暮乡关何处是”。
@wait 1400
> 考试的时候，这一句的答案是“思乡”。
@api cui 56
@api wait
@rest hh_cui
@warp hh_cui cui
@face hh_cui me
@cam hh_cui near cut
崔颢: 往后这面墙上，还有人要写吧？
? 有个人，在台阶上坐了一天，写不出来。
  崔颢: 那他是看见了。
  崔颢: 没看见的，写得都快。
  @set hh_hua
? 有。写得很多。没有人记得。
  崔颢: 那也得写。墙空着，招人钉钉子。
@hand hh_cui hh_cui/L stay 700
@prop hh_cb off
@goto hh_cui cui_door &
@wait 900
: 他把笔往袖子里一插，走了。走到门口，又回来。
@warp hh_cui cui5
@prop hh_cb at hh_cui/R model=brush
@act hh_cui write 6 at=luok &
@cam hh_cui luo cut
@api cui 57
@api wait
: 补了个名字。
@rest hh_cui
@goto hh_cui cui6 face=luok
@wait 500
@face hh_cui me
崔颢: 怕他们赖我。
@prop hh_cb off
@road x_huanghe_cui
@codex x_hh_baiyun
@heart qing 1
@novel 墙皮底下还有一层。我看见他写的是“白云”。这件事我没有办法证明。书上印的是“黄鹤”，后来的人为这两个字吵了一千年，都有道理。我只是看见了。还有一件事，书上没有。写第七行以前，他问过我，家在哪边。
@wait 500
@era 760
@weather fog
@api gap 0
@warp me gap_me
@warp libai gap_li
@face libai me
@face me libai
@cam libai~me near cut
李白: 你站那儿半天了。看见什么了？
? 他问我，家在哪边。
  李白: 谁？
  @look me qi
  @look libai qi
  : 我看了看墙。他也看了看墙。
  @cam wall wide
  @hand libai qi r=.03
  : 他把手按在第七行上，按了一下，拿开了。
  @hand libai none
  @look me none
  @look libai none
  @set hh_wen
? 没什么。漏风。
  李白: 春天的风。不碍事。
@fade paper 300
@warp libai wall_li
@face libai gap
@fade clear 300
@cam free

// ───────── 补那两个字 ─────────

## hh_gap
@api gap 0
@warp libai gap_li
@face libai gap_c
@warp me gap_me
@face me gap_c
@cam que near cut
@hand me gap_c R r=.03 stay 1100 &
@wait 700
: 两个字大的一块新灰，还湿着。
@face libai me
@cam libai~me near
李白|serious: 你书上背的，是什么？
-> hh_gap2

## hh_gap2
@api mark 0
? “黄鹤”。昔人已乘黄鹤去。
  @set hh_bu huang
  @hand libai libai+0,1.12,.3 LR rub=.03 stay 1800 &
  李白: 那他头三句，用了三回黄鹤。
  我: 不行么？
  @hand libai libai/H R stay 1300 &
  李白: 行。脸皮要厚。
? “白云”。昔人已乘白云去。
  @set hh_bu bai
  @look libai win_w+0,2,9
  @wait 500
  李白|serious: 白云。人坐着云走了，鹤怎么办？
  @look libai none
  我: 他没说。
  李白: 没说好。
  @if flag.hh_cui
    @look me qi
    @cam me near
    我: 我看见他写的。
    @look me none
    @hand libai me/B R stay 1300 &
    @cam libai~me near
    李白: 你看见的，说出去没有人信。
    我: 您信不信？
    @hand libai libai/B R stay 1500 &
    @cam libai near
    李白: 我？我说的话，也没几个人信。
  @end
? 空着。
  @set hh_bu kong
  @look libai gap_c
  李白: 空着？
  @look libai none
  我: 往后的人，要为这两个字吵架的。
  李白: 吵多久？
  @cam me near
  我: 一千多年。
  @act libai nod 1.2 &
  @cam libai near
  李白: 那得空着。别耽误人家。
? 您记得是什么？ {if !flag.hh_g1}
  @set hh_g1
  @hand libai libai+-.16,1.2,.32 R 700 &
  @wait 800
  @hand libai libai+.16,1.2,.32 L 900 &
  李白: 听人唱过两种。两种都说自己是真的。
  @act libai point at=me &
  李白: 你说一个。你说了，就是你的事了。
  -> hh_gap2
-> hh_bu1

## hh_bu1
@if flag.hh_bu!='kong'
  @hand libai libai+-.2,1.05,.42 R stay 1400 &
  李白: 笔给我。
  @hand me me/B R stay 600
  @prop hh_b2 at me/R model=brush
  @cam libai~me hands
  @pass hh_b2 me libai
  @face libai gap_c
  @cam que near
  @act libai write 2.4 at=gap_c &
  @wait 900
  @sfx brush_write
  @api mark
  @wait 900
  : 他写得很慢，照着旁边的样子写。学得不像。
  @goto me gap_me+.9,0,-.4 now face=gap_c
  @prop hh_b2 off
  @cam que end cut
  @wait 700
  泥水匠: 一看就是后补的。
  @cam libai near
  李白: 一看就是我补的。
  > 他这辈子在黄鹤楼的墙上，题了两个字。替别人题的。
@else
  @hand libai gap_c rub=.13 stay 2800 &
  : 他拿袖口把那一块的四边擦齐了，像给两个字留了座位。
  @cam que end cut
  泥水匠: 白抹了。
  李白|serious: 白抹的才值钱。
  > 他这辈子，在黄鹤楼的墙上一个字也没有题。
@end
@codex x_hh_shouju
-> hh_mu

// ───────── 雾散了 ─────────

## hh_mu
@fade paper 700
@time dusk
@weather none
@api peek 0
@warp libai li_w
@face libai win_w
@warp me win_w
@face me trees
@warp jiang jiang_z
@cam west view cut
@fade clear 1400
: 雾是那时候散的。没有人看见它走。
@cam trees view cut
@wait 1500
: 对岸的树，一棵一棵的。
@cam isle view cut
@wait 1500
: 江心那块地，草是绿的。
@cam water view cut
@wait 1500
: 太阳往下走，水上起了烟。
@cam libai wf cut
李白: 一样不多。
李白: 一样不少。
@if flag.truth=='told'
  李白: 你上回跟我说过后来的事。后来这座楼，算谁的？
  ? 算他的。
    李白: 应该的。
  ? 算你们两个的。
    @if flag.hh_bu=='kong'
      李白|serious: 我一个字也没写。
    @else
      李白: 我就写了两个字。
    @end
    我: 差不多就因为这个。
@end
@warp libai li_n
@warp me round_b
@cam libai sb cut
@look libai win_s
@wait 700
: 三面窗，还有一面关着。
@look libai none
? 替他推开。
  @set hh_nan wo
  @goto me win_s d=.6
  @act me push 1.2 &
  @api win s 1
  @set hh_ws
  @wait 1000
  @goto libai li_s d=.2
  @cam south view cut
  : 南边是上水。江从很远的地方过来，看不见头。
  @cam libai s
  @goto me win_s+.75,0,-.35 speed=1.4 face=libai &
  @hand libai lan_s+.1,.02,0,y LR stay &
  李白|serious: 去年从那边下来的。一天就到了。
  @look libai lan_s+0,.9,6
  李白|serious: 太快。没来得及回头。
  @look libai none
  @hand libai none
  @wait 700
  @act libai push 1.2 &
  @api win s .5
  : 他看了一会儿，把窗带上一半，留着一半。
? 等他自己去开。
  @set hh_nan ta
  @cam hall wide
  @wait 1600
  @goto libai li_w speed=1.6
  @wait 700
  : 他在北边站了一会儿，又到西边站了一会儿。
  @goto me win_s+.75,0,-.5 now face=win_s
  @cam sb wide cut
  @goto libai li_s
  @wait 600
  @hand libai li_s+0,1.2,.56 stay
  : 最后走到南边，手搭在窗上，没有推。
  @face me libai
  李白|serious: 那边没有什么。
  @wait 1800
  @hand libai none
  @act libai push 1.2 &
  @api win s 1
  @set hh_ws
  @wait 1200
  @cam south view cut
  @wait 1400
  -> hh_nan2
-> hh_jiao

## hh_nan2
@cam libai s
@hand libai lan_s+.1,.02,0,y LR stay &
@look libai lan_s+0,.6,6
李白|serious: 去年在白帝，听见赦了。
@hand libai lan_s+-.15,.5,.25,y R stay 2000 &
@wait 500
李白|serious: 家就在上头。再往上走，就是。
@look libai none
@hand libai libai+.5,1.02,.12 L 1900 &
@wait 500
李白|serious: 船头朝下。我就跟着船头走了。
@cam libai~me near
我: 想过掉头么？
@hand libai lan_s+.1,.02,0,y LR stay &
李白|serious: 船上的人问我，去哪儿。我说江陵。
@cam libai near hold
@wait 1100
李白|serious: 没有人问我，回哪儿。
@cam qi zi7 cut
@wait 900
: 第七行正对着他的后背。
@hand libai none
@look libai qi
@wait 700
李白|serious: 他倒问了。
@face libai qi
@wait 1200
@cam libai near
李白|serious: 问得我坐在台阶上，一天没上来。
@if flag.hh_cui
  @face libai me
  @cam libai~me near
  我: 他不是问您。
  李白|surprise: 那他问谁？
  ? 问我。
    李白|serious: 你答了？
    @act me shake 1 &
    我: 没有。
    @cam libai near
    李白: 那你也该去坐会儿台阶。
  ? 问谁都一样。
    @look libai qi
    @act libai nod 1.2 &
    李白: 嗯。所以写得好。
@end
@look libai none
@bond libai 3
@memo libai x_huanghe_nan
@road x_huanghe_nan
@heart qing 1
@novel 南边那扇窗，我没有替他开。等了很久，他自己去开了。他说去年遇赦的时候，家就在上水，船头朝下，他就跟着船头走了。船上的人问他去哪儿，没有人问他回哪儿。墙上倒是问了。原来他一天不肯上楼，不是怕写不过人家。
-> hh_jiao

// ───────── 交差 ─────────

## hh_jiao
@fade paper 500
@warp libai win_w
@face libai jiang_w
@warp me li_w
@face me jiang_w
@warp jiang jiao
@face jiang libai
@prop hh_b3 at libai/R model=brush
@prop hh_moz at jiang/R model=mozi
@prop hh_tong at jiao+-.55,0,.25 model=huitong
@cam jiang~libai mid cut
@fade clear 600
@act jiang point at=qi &
@wait 500
泥水匠: 天黑了。墙没有刷，诗没有写。我怎么跟州里说？
@face jiang libai
@hand jiang hh_tong+0,.37,0 R rub=.03 stay 2000 &
@look jiang hh_tong
@cam jiang near
@sfx tap
@wait 700
@look jiang none
? 就说雾大。
  @act jiang shake 1 &
  泥水匠: 上个月漏雨，也说的雾大。
? 就说他手疼。
  @cam libai near
  @hand libai libai+.2,1.25,.4 L rub=.05 stay 1600 &
  李白: 我手不疼。
  @cam jiang~libai mid
  @hand jiang jiang+.0,.95,.45 L rub=.04 1500 &
  @sfx knock
  泥水匠: 昨天还拍过栏杆。
? 照实说。
  @cam libai near
  李白: 实是什么？
  @look me qi
  @cam libai~me near
  @act me think 1.8 &
  @wait 500
  : 我想了想，说不上来。
  @look me none
@cam chuang near
@wait 300
@prop hh_b3 to chuang 420 arc=.04
@prop hh_b3 at chuang model=bi_ping rot=90
@look me hh_b3
@wait 1300
@cam libai near
@hand libai libai+-.3,1.25,.35 R 1500 &
李白: 你就说，眼前有景道不得，崔颢题诗在上头。
@look me none
: 说得很快，像早就备好了，拿来推事的。
@act libai wave 1.2 &
李白|serious: 别说雾。也别说我坐在台阶上。
@cam jiang near
@prop hh_moz off
@hand jiang jiang+0,1.1,.28 LR stay 2000 &
@look jiang jiang+0,3,1.5
泥水匠: 眼前有井，倒不得。
@look jiang none
@cam jiang~libai mid
@act libai point at=win_w+0,1,3 &
李白: 有景。
@act jiang point at=tong &
泥水匠: 有井。州里那口井是浑，倒了是可惜。
@cam jiang~libai near
@face libai jiang
@act libai scold 1.2 &
@wait 700
@act jiang nod .9 &
@wait 900
@act libai shake .9 &
@hand jiang jiang/H R 900 &
@wait 700
: 教了六遍。
@codex x_hh_yanqian
? 州里会信么？
  @hand jiang jiang+0,1.32,.14 R 1500 &
  @cam jiang near
  泥水匠: 两个字他都咽下去了。
? 传出去怎么办？
  李白: 谁传这个。
  > 后来的人抄了一千年。
@if flag.hh_hua
  @face me libai
  @cam libai~me near
  我: 有人跟我说，没看见的，写得都快。看见了的，才坐在台阶上。
  @face libai me
  @cam libai near
  @emote libai …
  @wait 700
  : 他愣了一下。
  李白: 谁说的？
  @look me qi
  @look libai qi
  @cam libai~me near
  我: 写墙的。
  @look me none
  @look libai none
  @act libai laugh 2.2 &
  李白|laugh: 他连这一句也先说了！
@end
@face libai jiang
@hand jiang jiang/B R stay 600
@prop hh_chuan at jiang/L model=qianchuan
@hand jiang jiang+-.02,1.12,.34 R rub=.02 stay &
@cam jiang mid
@sfx clink
泥水匠: 工钱照算。刷墙按墙，修墙也按墙。
李白: 题诗按什么？
泥水匠: 按字。
@hand jiang none
@if flag.hh_bu=='kong'
  @cam jiang~libai near
  @act libai shake 1 &
  李白|serious: 没有字。
  @hand jiang jiang/B L stay 600
  @prop hh_chuan off
  泥水匠: 那就没有钱。
@else
  @cam jiang~libai near
  @hand libai libai+-.12,1.2,.4 R 1300 &
  李白|serious: 两个字。
  @goto jiang libai d=.85
  @cam jiang~libai hands
  @hand jiang jiang/L R stay 700
  @sfx clink
  @prop hh_qian at jiang/R model=wen2
  @pass hh_qian jiang libai
  @look libai libai/R
  @hand libai libai+-.05,1.1,.38 R stay &
  @cam libai hands
  @wait 500
  : 泥水匠数了两文钱，放在他手心里。
  @hand libai libai/B R 600
  @prop hh_qian off
  @prop hh_chuan off
  @hand libai none
  @look libai none
@end
@if flag.hh_pai
  @cam jiang~libai mid
  @act jiang point at=pai &
  泥水匠: 后头那块牌子怎么办？名字都写好了。
  @face jiang libai
  @cam paizi near cut
  李白: 当中还空着？
  泥水匠: 空着。
  @cam libai near cut
  李白: 那就对了。挂着吧。我今天写的，就是这么一首。
@end
@prop hh_chuan off
-> hh_xue

## hh_xue
@goto libai shu0 near=.55 d=.6 speed=2.2 &
@goto jiang jiang_w &
@goto me shu_me speed=2 face=shu1 &
@cam wall shu
@wait 900
: 他又走到墙跟前去了。手指头一点一点，在数。
@if flag.hh_bu=='huang'
  @hand libai shu0 R stay
  @hand libai shu1 R near=.55
  @hand libai shu2 R near=.55
  李白: 黄鹤，黄鹤，黄鹤。三回！
@elif flag.hh_bu=='bai'
  @hand libai shu0 R stay
  @hand libai shu1 R near=.55
  @hand libai shu2 R near=.55
  @hand libai shu3 R near=.55
  李白: 白云，黄鹤，黄鹤，白云。四回！
@else
  @hand libai shu1 R near=.55
  @hand libai shu2 R near=.55
  @hand libai shu0 R near=.55
  李白: 黄鹤，黄鹤。空的那两个，说不定还是。三回！
@end
@hand libai none
@goto libai libai+0,0,-.6 back
@look libai shu2
@cam libai near
李白: 头四句，对也不对，调也不调。
@look libai none
@face libai me
@cam libai~me near
李白: 能这么写？
? 他写了。
  @act me nod 1 &
  @wait 900
? 考试要扣分的。
  李白: 我又不考。
@cam libai near
李白: 那我也能。
@prop hh_tong at tong3 model=huitong
@goto jiang guo_j now face=shu3
@cam jiang tui cut
@goto libai guo run &
@wait 500
@act jiang stumble &
@goto jiang guo_j+0,0,-.75 back &
@wait 700
@sfx tap
@goto libai out_li run &
: 他拔腿就往外跑。泥水匠让了一步，差点坐进灰桶里。
@fade paper 400
@warp libai out_li
@warp me out_me
@warp jiang out_jiang
@cam out top cut
@fade clear 400
@goto libai out_far run &
@wait 900
李白: 鹦鹉！
@cam run low cut
@wait 700
李白: 鹦鹉来过吴江水——
李白: 江上洲传鹦鹉名——
@cam run far cut
李白: 鹦鹉西飞——
: 他两级一步往下跳。今天早上，他在那儿坐了大半天。
> 鹦鹉，鹦鹉，鹦鹉。三回。
? 笔！您的笔！
  @cam me near cut
  @act me wave 1.4 &
  @wait 900
  @cam run far cut
  : 他没有听见。
? 让他跑。
  : 台阶上湿着，他一步也没有滑。
@hide libai
@poem x_hh_yingwu
@codex x_hh_yingwu
@cam dusk wide cut
@api fly
@wait 2200
@if flag.hh_he
  : 江边那只鸟飞起来了。洗过了，白的。
  泥水匠: 那只黄鹤飞了。
  我: 是白的。
  泥水匠: 那黄的呢？
  我: ……不回来了。
@else
  : 江边飞起来一只大鸟，白的。
  泥水匠: 早上还是黄的。
@end
: 江上人家点灯了。
@wait 900
-> hh_end

## hh_end
@prop hh_b3 at chuang model=bi_ping rot=90
@warp me jiao
@face me chuang
@cam chuang near cut
@wait 900
: 窗台上搁着一支笔。他忘了拿。
@cam que end cut
@wait 1400
@if flag.hh_bu=='huang'
  : 有两个字，灰是新的。
  @memo libai x_huanghe_huang
  @set x_huanghe_bu huang
  @novel 我说是“黄鹤”，他就写了“黄鹤”。字是新的，灰也是新的，一眼就看得出是后补的。等灰旧了，就看不出来了。
@elif flag.hh_bu=='bai'
  : 有两个字，灰是新的。
  @memo libai x_huanghe_bai
  @set x_huanghe_bu bai
  @novel 我说是“白云”，他就写了“白云”。我背了十几年的书，那两个字不是这样。可是那天窗外头，确实有一朵。
@else
  : 有两个字的地方，灰是新的，什么也没有写。
  @memo libai x_huanghe_kong
  @set x_huanghe_bu kong
  @novel 我说空着，他就空着了。后来往里头填字的人很多。每一个都说，本来就是这个。
@end
> 那天他一首诗也没有写成。写成是后来的事。
@image x_huanghe_gap
@poem x_huanghe
@codex x_hh_libai
@codex x_hh_cuihao
@novel 学校里讲这首诗，说李白看了，服了，走了。走了是真的。是跑着走的，笔也忘了拿。
@set x_huanghe_done true
@fade paper 1600
@leave
