// 外传 · 旗亭画壁。732 小雪天，三个人赊酒打赌；764 有人来结账。玩法：听曲认诗 x_qt_ting，拽袖子 x_qt_xiu，侧光 x_qt_zhao，补一刀 x_qt_hua。
// flag：qt_in 进了门｜qt_quan 作保的人 me/no｜qt_sat 坐下了｜qt_t1 听过三支｜qt_liu 六分之一｜qt_ya 押 zhi/no/none｜qt_told 说破｜qt_bribe 收买｜qt_know 上了那边的船（重走）｜qt_sung 唱了黄河｜qt_robe keep/lend/none｜qt_who 押谁结账｜qt_late 764｜qt_paper 账本拿出来了｜qt_found 找着刀痕｜qt_dao4 最后一道 me/gao/no/old｜qt_look 你怎么答他
// 从玩法来：qt_s1..s4 刀痕长短｜qt_quick 四个字以内认出来几回｜qt_miss｜qt_pop 王之涣跳起来几回｜qt_doubt｜qt_let 松手正好
// 读主线：c2_liang == 'dao'（743 年你替他补过第四道）

## qt_start
@fade paper 0
@time day
@set qt_s1 0
@set qt_s2 0
@set qt_s3 0
@set qt_s4 0
@music none
@wait 500
: 开元中，某年冬天。哪一年，写下这件事的人也说不清。
@cam street wide cut
@fade clear 1400
: 长安，西市边上。下小雪。
: 酒肆的门开着。门口站着三个人，谁也不进去。
@cam gate near
@act chl bow 1.3 &
王昌龄: 兄长先请。论年纪，兄长最长。
@act zhi push 1 &
王之涣: 你是进士！进士先请！
高适: 你们说完没有。
王昌龄: 那达夫先请？
高适: 我排第三。我等着。
: 三个人肩膀上的雪，一样厚。看得出来，让了有一阵了。
胡姬: 门！
@cam gate in
: 屋里有个姑娘抱着胳膊。刚到长安的样子。
胡姬: 门。冷。钱。
: 她会说的话，大概就这几个。
@cam gate near
-> qt_gate

## qt_gate
? 论年纪，王老先生先。 {if !flag.qt_g1}
  @set qt_g1
  王之涣: 听听！人家都这么说！
  @face zhi door
  @act zhi wade .9 &
  : 他抬脚。脚抬到一半，又放下了。
  @face zhi chl
  王之涣: 不行。我先进去，倒像我在乎这个。
  -> qt_gate
? 论科名，王进士先。 {if !flag.qt_g2}
  @set qt_g2
  王昌龄: 哎。科名算什么。
  @goto chl door d=1.25
  : 他往前挪了半步。
  @face chl zhi
  王昌龄: 算什么，也不能说一点不算。……不不，兄长先。
  -> qt_gate
? 谁最冷，谁先。
  @face chl gao
  @wait 300
  @face zhi gao
  : 三个人都不说话了。两个人慢慢转过去，看第三个。
  @act gao cough 1.2
  高适: 我不冷。
  : 他身上那件袍子是单的。
  王昌龄: 达夫请。
  王之涣: 快进去！冻死了，谁替我垫酒钱！
  高适: 我也没有酒钱。
  @set qt_cold
? 那我先。
  : 我从三个人中间走过去，进了门。
  @goto me in d=1
  @goto zhi door+0,0,-.35 &
  @goto chl door+.42,0,-.45 &
  @goto gao door+-.42,0,-.45
  @tremble chl .05
  : 后头三个人一起跟上来，卡在门框里了。
  @tremble chl none
  @sfx creak
  王之涣: 你退一步！
  王昌龄: 我没法退，我后头是达夫！
  高适: 我数三下。
@fade paper 500
@set qt_in
@warp me counter
@warp chl counter_b
@warp gao counter_c
@warp zhi counter_d
@cam counter near cut
@fade clear 600
掌柜: 几位？
王昌龄: 四位。一壶酒。
掌柜: 钱。
@hand chl chl/L R rub=.05 stay 2600 &
@hand gao gao/L R rub=.05 stay 2600 &
@hand zhi zhi/L R rub=.05 stay 2600 &
: 三个人都低头摸袖子。摸得很认真。
@prop qt_wen at chl/R model=x_san
@act chl give hold=.5 &
王昌龄: 我有四文。
@rest chl
@prop qt_wen off
高适: 没有。
王之涣: 我带了诗。
掌柜: 诗不收。
@if flag.x_qiting_done
  : 三十二年后，他会替四个人把这一壶也算进去。我没有说。
@end
王之涣: 那就记上！
掌柜: 记上可以。谁作保？
@look chl me
@look gao me
@look zhi me
: 三个人一起看着我。
@look chl none
@look gao none
@look zhi none
? 我作保。
  @set qt_quan me
  王之涣: 好！这位是……你是哪位？
  我: 路过的。
  王之涣: 路过的好！
? 我也没钱。
  @set qt_quan no
  掌柜: 没钱的多了。你画个押就行。
  高适: 他画了，往后来找他？
  掌柜: 找得着谁，找谁。
@goto me counter+0,0,.32
@prop qt_zhang1 at counter+0,1.08,1.05,y model=ledger rot=90
@prop qt_bi0 at me/R model=brush
@hand me qt_zhang1+0,.1,0 rub=.04 stay 2600 &
@wait 400
@sfx brush_write
: 账本翻开，“小雪，四人，酒一壶”。我在底下画了个圈。
@prop qt_bi0 off
掌柜: 火盆那边坐。别往屏风那头去，那头今天有人包了。
掌柜: 七娘，倒水。
@cam niang mid
@act niang nod 1 &
: 冻得发抖的那个姑娘应了一声。原来她叫七娘。
@prop qt_zhang1 off
@novel 开元年间，某一个下小雪的日子，我替三个没有钱的人作了保。账本上有我画的一个圈。当时我想，这种账，多半没人来结。
@cam free

// ───────── 坐下以前：三个人各说各的 ─────────

## qt_chl0
@cam chl mid
@if !flag.qt_c0
  @set qt_c0
  王昌龄: 王昌龄。江宁那边有人叫我“诗家夫子”，都是客气。
  我: 你自己信不信？
  王昌龄: 我说是客气。没说他们说错了。
@else
  王昌龄: 坐，坐。站着，像来收账的。
@end
@cam free

## qt_gao0
@cam gao mid
@if !flag.qt_a0
  @set qt_a0
  高适: 高适。二十岁来过长安一回，以为能做官。
  我: 后来呢？
  高适: 回去种地。种了好些年。
  高适: 上回来，这里一壶酒八文。现在十一文。
@else
  高适: 先坐。火是不要钱的。
@end
@cam free

## qt_zhi0
@cam zhi mid
@if !flag.qt_z0
  @set qt_z0
  王之涣: 王之涣！你听过没有？
  ? 听过。
    王之涣: 看！
    @face zhi chl
    @look chl huo
    @look gao huo
    : 他回头去找那两个人。那两个人在看火盆。
    @look chl none
    @look gao none
    @face zhi me
  ? 哪个涣？
    王之涣: 三点水！……回回都有人问。
@else
  王之涣: 今天谁也别跟我提做官。喝酒。
@end
@cam free

## qt_niang0
@cam niang mid
@if !flag.qt_n0
  @set qt_n0
  胡姬: 冷？
  我: 冷。
  胡姬: 钱？
  我: 没有。
  @act niang think 1
  @prop qt_wan0 at niang/R model=bowl
  @goto me niang d=.95
  @cam niang~me hands
  @pass qt_wan0 niang me
  : 她想了想，倒给我半碗热水，把碗往前一推。
  @cam niang mid
  胡姬: 这个，没有钱。
  @act me drink 1.4 &
  : 我想她说的是，这个不要钱。
  @prop qt_wan0 off
@else
  @act niang point 1.2 at=huo &
  胡姬: 冷。火。
  : 她指指火盆。
@end
@cam free

// ───────── 屏风 ─────────

## qt_sit
@set qt_sat
@goto me s_me d=.3 &
@fade paper 400
@warp me s_me
@pose me sit
@warp chl s_chl
@pose chl sit
@warp gao s_gao
@pose gao sit
@warp zhi s_zhi
@pose zhi sit
@face me s_zhi
@cam hide wide cut
@fade clear 500
@hand chl huo stay &
@hand gao huo stay &
@hand zhi huo stay &
@hand me huo stay &
: 火盆不大，四个人把手都伸过去，火就看不见了。
@hand chl none
@hand gao none
@hand zhi none
@hand me none
@sfx crowd
: 楼板忽然响成一片。来了十来个人，有男有女，抱着琴，拎着笛子。
@fade paper 300
@show qt_ji1 j1
@show qt_ji2 j2
@show qt_ji3 j3
@show shuang j4
@show qt_yue j5
@cam sing wide cut
@fade clear 300
@wait 900
王昌龄: 梨园的人。
王之涣: 梨园的人怎么上这儿来？
高适: 他们也喝酒。
@cam hide wide
王昌龄: 哎，屏风，屏风拉过来！躲一躲！
高适: 躲什么。
王昌龄: 他们要是唱我的诗呢？当着面，多不好意思。
王之涣: 也有可能唱我的！那我也不好意思！
@goto niang shadow+0,0,1.75 now
@face niang shadow
@hand niang shadow stay &
@api shade 1 ji
@sfx creak
: 七娘把屏风拽了过来。屏风挡到小腿，底下空着一截。
@hand niang none
@fade paper 200
@pose chl idle
@pose gao idle
@pose zhi idle
@pose me idle
@cam feet low cut
@fade clear 300
@wait 1500
: 四个人八只脚，还有几条袍子边，都露在外头。没有人说这件事。
@fade paper 200
@pose chl sit
@pose gao sit
@pose zhi sit
@pose me sit
@cam hide faces cut
@fade clear 300
王昌龄: 咱们三个，都算有点名气。
王昌龄: 可是谁高谁低，从来没有定过。今天正好。
王之涣: 怎么定？
王昌龄: 听她们唱。唱到谁的诗，谁在墙上划一道。道多的，算赢。
高适: 她们要是一首也不唱呢。
王昌龄: 那就是她们没眼光。
@prop qt_dao at niang/R model=knife
@goto niang dao_n
@face niang huo
@act niang give hold=.45 &
@wait 500
@hand chl niang/R stay &
@hand gao niang/R stay &
@hand zhi niang/R stay &
@wait 700
: 七娘切羊肉的小刀被借了过来。三个人都伸手去拿，又都缩回去。
@hand chl none
@hand gao none
@hand zhi none
王之涣: 不能让他拿。他一高兴，能给自己划三道。
高适: 让这位拿。他不写诗。
王昌龄: 你会听么？听得出来是谁的？
: 我看了看这三个人。小学课本上，三个人挨得很近。有一个还带插图。
? 会一点。
  王昌龄: 一点就够。
? 不太会。
  王之涣: 不会好！不会的，公道！
@prop qt_dao to me/R 600 arc=.1
@rest niang
@goto niang niang &
@codex x_qt_jiyi
@wait 300
@mode x_qt_ting
@cam wall near cut
@api shade 0
@wait 900
@set qt_t1
: 墙上三道。
@if flag.qt_quick>1
  高适: 有两支曲子，你听了四个字就喊了。
  ? 蒙的。
    高适: 蒙一回，是蒙的。
  ? 我背过。
    高适: 在哪儿背的。
    我: 学堂里。
    @cam hide faces
    @act gao think 1.4
    @act chl laugh 1.4 &
    : 高适想了想。王昌龄先笑了。
    王昌龄: 哪个学堂教我的诗！我也去念。
@elif flag.qt_miss>2
  王昌龄: 你一会儿喊他，一会儿喊我。你是真不会听。
  高适: 公道就行。
@end
@cam hide wide cut
王昌龄: 我两道。达夫一道。
高适: 我那首二十四句。她唱了四句。
王昌龄: 那就更不能算一道了。六分之一道。
王之涣: 对！六分之一！
高适: 你一道也没有，你对什么。
@look chl me
@look gao me
@look zhi me
@cam me near
: 三个人又看着我。刀在我手里。
@look chl none
@look gao none
@look zhi none
? 唱了就算。一道。
  @set qt_liu false
  高适: 公道。
? 六分之一，怎么划？
  @set qt_liu
  王昌龄: 我也不知道。我就是说说。
  高适: 我知道。他急了。
@cam hide faces
王昌龄: 还有一桩。头一支，“寒雨连江”，真是我的？
高适: 你不认得自己的诗？
王昌龄: 像我写的。就是想不起来，哪天写的。
: 照后来的人排的年份，那一首，他这会儿还没有写。
: 写这个故事的人没有查。我看了看他，没有告诉他。
@codex x_qt_nianfen
@memo chl x_qiting_yet
@cam hide zhi
王之涣: 这些人都没见识！唱的都是什么！巴人下里！
王昌龄: 唱我的时候你怎么不说。
王之涣: 我现在说！
@face zhi shadow
@hand zhi shadow stay &
: 他把屏风扒开一条缝，往外看。
王之涣: 看见没有？最边上那个，梳双鬟的，还没唱。
高适: 看见了。
王之涣: 这一屋子，就她像样。等她。
@hand zhi none
@face zhi huo
王之涣: 她唱的要不是我的，我这辈子，不跟你们俩争高低！
王昌龄: 要是你的呢？
王之涣: 你们两个，在这张榻底下磕头，叫我老师！
高适: 光说话不算。押东西。
王昌龄: 好！押！
: 那边在吃饭，双鬟一时半会儿不会唱。三个人都站起来活动腿。
@fade paper 400
@prop qt_dao off
@api screenup
@set qt_mid
@pose me idle
@warp me s_seat
@pose chl idle
@warp chl bet_chl
@warp gao bet_gao
@pose gao sit
@pose zhi idle
@warp zhi porch
@pose shuang idle
@warp shuang shuang
@warp niang niang_b
@pose niang crouch
@cam free cut
@fade clear 500

// ───────── 押东西 ─────────

## qt_bet
@cam bet wide
: 席子上已经摆了两样东西。一把铜酒壶，一件袍子。
@act chl point 1.4 at=qt_hu &
王昌龄: 壶是我的，袍子是达夫的。之涣兄押的是磕头。
高适: 磕头我不要。
王昌龄: 你呢？押哪一边？
? 押王先生。她唱的会是他的。
  @set qt_ya zhi
  @heart hao 1
  : 屋里静了一下。
  高适: 你想都没想。
  王昌龄: 他一道都没有，你押他？
  ? 我看他可怜。
    王昌龄: 这话别叫他听见。
  ? 我运气好。
    高适: 运气好的人，不到这儿来赊酒。
? 押别人的。
  @set qt_ya no
  王昌龄: 聪明！三个里头排除一个，剩下的都算你的。
  : 我知道我会输。输的人好说话。
? 不押。我记数。
  @set qt_ya none
  高适: 记数的不押。对。
王昌龄: 押定了，不许改。
@cam free

## qt_gao1
@cam gao mid
@if !flag.qt_a1
  @set qt_a1
  : 高适坐在火盆边上，离火最近。袍子押出去了，他身上只剩一层。
  我: 你就这一件？
  高适: 嗯。
  我: 输了怎么回去？
  高适: 跑回去。
  ? 要不你别押了。
    高适: 赌了就是赌了。
  ? 我那件给你披着。
    高适: 你那件我看不懂。没有缝的地方。
  高适: 今天这壶酒十一文。四个人，一个人两文七分五。
  高适: 我记着呢。我那份，我自己还。
  我: 什么时候还？
  高适: 有钱的时候。
@else
  高适: 离开曲还早。坐。
@end
@cam free

## qt_zhi1
@cam porch near
@if !flag.qt_z1
  @set qt_z1
  : 王之涣一个人站在檐底下看雪。背对着门，嗓门小了一半。
  @tremble zhi .04
  王之涣: 她要是唱的不是我的呢。
  王之涣: 他们两个写一首，传一首。我写完了，自己都找不着。
  ? 你写了多少？
    王之涣: 没数。几百首总有。
    王之涣: 塞在哪儿，也说不上来。鞋里都垫过。
    : 后来的人把天下的唐诗编在一起，翻遍了，他名下是六首。
    -> qt_zhi2
  ? 唱谁的，还不是一样喝酒。
    王之涣: 那是赢的人说的话。
    -> qt_zhi2
@else
  @if flag.qt_told
    王之涣: 我再站一会儿。
  @else
    王之涣: 雪小了没有？……没有。那我再看看。
  @end
@end
@cam free

## qt_zhi2
: 他还在看雪。有一句话就在我嘴边。
? 她会唱你的。
  王之涣: 你又不认得她。
  ? 我知道。就是会。
    @set qt_told
    @tremble zhi none
    @face zhi me
    @cam zhi near
    : 他转过脸来，看了我很久。
    王之涣: 你没在哄我。
    我: 没有。
    王之涣: ……哦。
    : 就这么一声。跟他今天说过的话，都不一样大。
  ? 我哄你的。
    王之涣|laugh: 哄得好！再哄一句！
? 进去吧，外头冷。
  王之涣: 冷才好。冷，他们就当我抖是冷的。
@cam free

## qt_shuang
@cam shuang near
@if !flag.qt_h1
  @set qt_h1
  @hand shuang shuang/R L stay &
  : 她在调嗓子，手里捧一碗热水，不喝，就捧着。
  双鬟: 找谁？
  ? 你一会儿唱什么？
    双鬟: 唱了就知道了。
  ? 能不能换一首唱？
    双鬟: 换谁的？
    我: 随便谁的。
    双鬟: 有人押了钱吧。
    @hand shuang none
    @prop qt_wan to shuang/L 300
    @cam shuang~me hands
    @act shuang give hold=.5 &
    : 她把手伸出来。手心朝上，不着急。
    @rest shuang
    ? 把那四文钱给她。
      @set qt_bribe
      @prop qt_wen at me/R model=x_san
      @goto me shuang d=.95
      @pass qt_wen me shuang
      @sfx clink
      : 王昌龄放在席子上的四文钱，我刚才顺手拿了。
      @prop qt_wen off
      双鬟: 四文，换一首。行。
    ? 我没钱。
      双鬟: 那就不换。
  @if flag.x_qiting_done && !flag.qt_know
    -> qt_know
  @end
@elif flag.x_qiting_done && !flag.qt_know
  -> qt_know
@else
  双鬟: 你再站这儿，她们该问我你是谁了。
@end
@cam free

// 重走才有：那边早就看见了
## qt_know
? 屏风后头那几个人，你们看见没有？
  @set qt_know
  @cam feet low
  双鬟: 八只脚。三双布鞋，还有一双，我没见过那种鞋。
  @cam shuang near
  双鬟: 刚坐下就看见了。姐姐们说，别盯着看，让他们躲。
  我: 知道是谁？
  双鬟: 穿绿袍子的写“洛阳亲友如相问”。去年他在我们那儿喝多了，自己唱过。
  我: 那你们唱的……
  双鬟: 大姐唱他的，看他脸红不红。二姐唱那个瘦的，看他认不认。
  双鬟: 我们也打了赌。赌我唱完，哪一个先蹦出来。
  ? 你押谁？
    双鬟: 嗓门大的那个。刚才吟了一句，屏风都跟着颤。
  ? 那你唱他的，是哄他高兴？
    双鬟: 不是。
    双鬟: 他那首好听。高的地方，真能上去。
  @road x_qiting_know
  @codex x_qt_yuegong
  @heart qing 1
? 没什么。你调嗓子吧。
  双鬟: 嗯。
@cam free

## qt_niang1
@cam niang mid
@if !flag.qt_n1
  @set qt_n1
  @look niang rug
  @hand niang niang+.1,.06,.55 rub=.22 stay 3000 &
  : 她在圆毯边上蹲着，拿手指头量毯子有多宽。
  胡姬: 我，跳。这里。
  我: 你会跳舞？
  胡姬: 会。
  : 这一个字她说得最准。
@else
  胡姬: 嘘。她们，唱。
@end
@cam free

// ───────── 等她 ─────────

## qt_wait
@if !flag.qt_ya
  -> qt_bet
@end
@fade paper 400
@warp me s_me
@pose me sit
@warp chl s_chl
@pose chl sit
@warp gao s_gao
@pose gao sit
@warp zhi s_zhi
@pose zhi sit
@pose shuang sit
@warp shuang j4
@pose niang idle
@warp niang niang
@face me s_zhi
@cam hide faces cut
@set qt_mid2
@fade clear 500
@if flag.qt_told
  -> qt_quiet
@end
: 那边的碗筷撤下去了。
王之涣: 要唱了。
王昌龄: 你坐下。
王之涣: 我坐着呢。
高适: 你那叫蹲着。
@look chl me
@look gao me
: 他们俩都看我。意思是：你离他近，你管着他。
@look chl none
@look gao none
@mode x_qt_xiu
@set qt_sung
@if flag.qt_let
  : 我把手松开了。
@end
@cam hide zhi cut
@act zhi cheer 2 &
王之涣: 田舍奴！我说什么来着！
@api sing he 1 .8 &
@wait 500
王之涣: “一片孤城万仞山”！谁的？你们说谁的！
王昌龄: 你的，你的。你先从屏风上下来。
高适: 它要倒了。
@api screenfall
@wait 1300
@cam sing wide cut
: 屏风倒了。
: 那边一屋子人，这边四个人，谁也没有说话。
@wait 700
@cam hide wide
@act gao laugh 2 &
: 高适头一个笑出来。他笑起来没有声音，肩膀一直抖。
@act chl laugh 2 &
: 然后是王昌龄。然后是所有的人。
-> qt_after

## qt_quiet
: 那边的碗筷撤下去了。
@cam hide zhi
@hand zhi zhi+0,.42,.34 LR stay &
: 王之涣坐得很稳。手放在膝盖上。
王昌龄: 你怎么不闹了？
王之涣: 不闹。等着。
@api shade 1 shuang
@wait 900
@api arm .8
@api sing he 0
@api sing he 1
@look chl zhi
@wait 400
@look gao zhi
: 王昌龄先转过头去看他。高适也看他。
@look chl none
@look gao none
@cam hide zhi
王之涣: ……哦。
@wait 900
王昌龄: 你就“哦”一声？
王之涣: 他先告诉我了。
@cam hide faces
@look chl me
@look gao me
: 两个人一起看着我。
高适: 那就没意思了。
@look chl none
@look gao none
王昌龄: 可不是。我都想好怎么磕这个头了。
高适: 押的东西都拿回去。不算。
@set qt_ya none
@set qt_sung
@api sing he 2 .7
@api sing he 3 .7
: 四句唱完。他一直听到最后一个字没有了，才动了一下。
王之涣: 我问你。
王之涣: 往后，就剩这一首？
? 不止。
  王之涣: 几首？
  我: 六首。
  @cam hide zhi
  @hand zhi zhi+.14,.44,.34 R rub=.03 stay 2600 &
  : 他拿手指头在膝盖上点了六下。
  王之涣: 六首。……够了。省纸。
  @set qt_six
? 这一首，人人会背。
  王之涣: 人人？
  我: 小孩也会。
  王之涣: 小孩背它做什么？
  我: 考试。
  @cam hide zhi
  @act zhi laugh 2 &
  : 他乐了半天。今天头一回，笑出来没有声音。
@heart qing 2
@road x_qiting_told
@memo zhi x_qiting_o
@wait 400
: 屏风不知道是谁碰的，这时候倒了。
@api screenfall
@wait 1100
@cam sing wide cut
-> qt_after

## qt_after
@set qt_fell
@api shade 0
@pose shuang idle
@warp shuang sing
@pose me idle
@pose chl idle
@pose gao idle
@pose zhi idle
@cam sing near cut
双鬟: 几位郎君，笑什么呢？
@if flag.qt_told
  王昌龄: 没笑。屏风倒了。
@else
  王昌龄: 对不住。我们几个，拿你们的曲子打赌来着。
@end
@act chl point 1.6 at=wall_c &
: 他把墙上那三道，前前后后说了一遍。说到自己那两道，声音大一点。
@act shuang bow 1.6
双鬟: 原来是几位先生。我们眼睛不好，没认出来。
@if flag.qt_know
  : 她说这话的时候，看了我一眼。眼睛好得很。
@end
双鬟: 过来一起坐吧。菜还是热的。
@cam sing wide
@goto gao g_b &
高适: 菜。
: 他已经走过去了。
@if flag.qt_bribe
  @prop qt_wen at shuang/R model=x_san
  @goto shuang me d=.95
  @cam shuang~me hands
  @pass qt_wen shuang me
  : 她走过我旁边，往我手里塞了两文钱。
  @cam shuang~me mid
  我: 你不是说换一首么？
  双鬟: 上去一开口，就是这个。退你一半。
  我: 那一半呢？
  双鬟: 我想过要换。想也费工夫。
  @prop qt_wen off
@end
@if flag.qt_ya=='zhi'
  -> qt_win
@elif flag.qt_ya=='no'
  王昌龄: 哎，你也输了。你押的什么？
  我: 我没说押什么。
  王昌龄: ……你这个人，会做生意。
@end
-> qt_feast

## qt_win
@warp me bet_me
@warp chl bet_chl
@goto gao bet_gao+.3,0,.35 now
@face gao me
@face chl me
@face me chl
@cam bet wide cut
: 我赢了。席子上那把铜壶，那件袍子，都归我。
@prop qt_hu to chl/R 400
@goto chl me d=.95
@prop qt_hu to me/L 500 arc=.05
王昌龄: 拿去！愿赌服输。壶底有个眼儿，你拿泥糊一糊。
@prop qt_hu to s_seat+-.25,0,.1 400
@prop qt_pao to gao/R 400
@hand gao gao/R L rub=.06 stay 1400
@goto gao me d=.95
@face me gao
@cam gao~me hands
@pass qt_pao gao me
: 高适把袍子叠好，递过来。叠得四四方方。
@cam gao~me mid
高适: 你押得对。
? 收下。
  @set qt_robe keep
  @hand me me/R L rub=.05 stay 2400 &
  : 袍子接过来是热的。他一直把它铺在火盆边上。
  : 我是知道结果才押的。这话我没有说。
  高适: 看什么。赌了就是赌了。
? 算你欠我一件袍子。先穿着。
  @set qt_robe lend
  @heart jing 1
  高适: 欠多久。
  我: 三十二年。
  高适: 你这个数，说得像真的。
  @pass qt_pao me gao
  @act gao dust 1.5 &
  @wait 500
  @prop qt_pao off
  : 他把袍子抖开，重新穿上了。
? 我听过这支曲子。不算我赢。
  @set qt_robe none
  @heart jing 2
  王昌龄: 你早听过？
  高适: 难怪。
  @pass qt_pao me gao
  @prop qt_pao off
  @hand gao gao+0,1.0,.17 LR rub=.04 stay 3000 &
  : 他把袍子穿上，系带子系了很久。
  高适: 你可以不说的。
-> qt_feast

// ───────── 结账的人 ─────────

## qt_feast
@fade paper 700
@time dusk
@set qt_feast
@set qt_fell false
@api screenup
@warp me f_me
@warp chl f_a
@warp gao f_b
@warp zhi f_c
@warp shuang f_n
@pose chl drink
@pose gao drink
@pose zhi drink
@pose me sit
@pose shuang sit
@pose niang idle
@warp niang f_z
@api lute dance
@cam feast wide cut
@fade clear 900
@prop qt_pao off
@prop qt_jiu1 at f_a+.25,0,1.0 model=wjug
@prop qt_wan1 at f_b+.3,0,.6 model=bowl
@prop qt_wan2 at f_c+-.3,0,.6 model=bowl
@prop qt_wan3 at f_me+-.25,0,.5 model=bowl
: 后来天黑了。席子拼到一起。磕头的事，没有人再提。
@if flag.qt_robe=='keep'
  @prop qt_pao2 at f_me+.5,0,.35 model=x_pao
  @look gao none
  : 高适坐在最靠火的地方。我把袍子搁在手边，他当没看见。
@end
掌柜: 几位。账我算了一下。酒，十一壶。
高适: 九壶。
掌柜: 十一壶。屏风一架，摔了一条腿。
高适: 屏风算他的。
王之涣: 算我的！记上！
@api lute sad
王昌龄: 我有个主意。咱们再赌一个。
王昌龄: 谁活到最后，谁回来结这笔账。
@cam feast low
王之涣: 那我占便宜了！我年纪最大！
王昌龄: 对啊！你走得早，一文不用掏！
@act zhi laugh 1.8 &
@act chl laugh 1.8 &
@act shuang laugh 1.6 &
@hand gao gao/L R rub=.03 stay 3000 &
: 一屋子都笑。高适没有笑，在掰指头。
高适: 利钱怎么算。
掌柜: 照算。
王之涣: 你！你别光喝。你说，谁来结？
@look zhi me
@look chl me
@look gao me
: 三个人都喝红了脸，等着我说一个名字。
? 你。
  @set qt_who zhi
  王之涣: 我？我活不过他们俩！我天天喝！
? 王昌龄。
  @set qt_who chl
  王昌龄: 那好。我慢慢走，我不急。
? 高适。
  @set qt_who gao
  王昌龄: 他？他今天连四文钱都没有！
  高适: 有钱就结。
? （不说话。）
  @set qt_who none
@api lute stop
@cam zhi near
@act zhi laugh 1.4
@pose zhi sit
@look zhi me
: 王之涣还在笑。笑着笑着，凑过来看我。
王之涣: 你看我干什么？
王之涣: 像看一个欠账的。
@wait 1400
@cam me near
@prop qt_wan3 at me/L model=bowl
@act me drink 1.8 &
: 我低头喝酒。酒是热的。
@look zhi none
@look chl none
@look gao none
@cam feast wide
高适: 那就这么定。
@sfx paper_unfold
@prop qt_zhang1 at f_a+.1,.03,1.05 model=ledger
@pose chl sit
@pose gao sit
@cam qt_zhang1 near
@hand chl qt_zhang1 700
@hand gao qt_zhang1 700
@hand zhi qt_zhang1 700 &
: 账本拿过来，三个人一人按了一个手印。我那个圈，还在最底下。
@cam niang mid
: 七娘站在边上，嘴里小声念着什么。三个字，翻来覆去。
胡姬: 玉。门。关。
我: 你听懂了？
胡姬: 这个，懂。我，那里来。
@if flag.c2_liang
  : 她还不知道前头那四个字是什么意思。过几年她就懂了。
@end
@codex x_qt_zhang
@novel 三个人喝醉了酒，打了最后一个赌：谁活到最后，谁回来结账。他们笑得很大声，把手印按在账本上。我也按了。满屋子的人里，只有一个知道这笔账最后是谁来结，那个人不敢抬头，一直在喝酒。
@fade paper 700
@prop qt_zhang1 off
@prop qt_pao2 off
@prop qt_jiu1 off
@prop qt_wan1 off
@prop qt_wan2 off
@prop qt_wan3 off
@if flag.qt_robe=='keep'
  @prop qt_pao3 at me/L model=x_pao
@end
@set qt_out
@pose chl idle
@pose gao idle
@pose zhi idle
@pose me idle
@warp zhi out_c
@warp chl in
@warp gao bet_me
@warp me out_me
@cam gate near cut
@fade clear 700
: 雪还在下。走的时候，门口又站住了。
: 这回没有人让。
@cam out wide cut
王之涣: 我先走了！
@goto zhi far_w d=1 &
@wait 1800
@goto chl far_e d=1 &
王昌龄: 我也走了。壶还我！……算了，不要了。
@wait 700
@goto gao door+0,0,.7 now
@goto gao door+0,0,-.75
@face gao door
@cam gate near
@act gao push 1.2 &
: 高适最后一个出来。他回身，把门带上了。
@sfx creak
@face gao me
@wait 500
@if flag.qt_robe=='keep'
  @cam out wide cut
  @goto gao far_e run &
  : 他穿着单衣，往东跑。跑得很快，真的是跑回去的。
  @prop qt_pao3 off
@else
  高适: 十一壶。
  我: 你说是九壶。
  高适: 是十一壶。我就是说说。
@end
@wait 600
: 墙上那三道，后来谁也没有再去管。
: 有一个人该有一道。光顾着笑，忘了划。
@fade paper 1600
-> qt_late0

// ───────── 764 ─────────

## qt_late0
@api hush
@set qt_late
@era 764
@time day
@warp me late
@warp gaolao late_gao
@pose gaolao idle
@cam y764 wide cut
@wait 500
@fade clear 1600
: 广德二年冬天。隔了三十二年，中间打了一场大仗。
: 酒肆没有了。塌得只剩一面墙，有人靠着墙搭了个草棚子，还在卖酒。
@cam y764 low
: 街口停着一辆车，几个跟班站在雪里，不敢过来。过来的只有一个老头。
@face gaolao me
@face me gaolao
@cam y764 meet cut
高适: 你没怎么变。
我: 您变了。
高适: 我做了官。
: 他说这话，跟说“我没有钱”是一个腔调。
@codex x_qt_gaoshi
? 做了多大？
  高适: 封了侯。渤海县侯。
  我: 那是不小。
  高适: 俸禄准时。
? 王昌龄呢？王之涣呢？
  @look gaolao wall_c
  : 他没有答。他往那面墙看。
  @look gaolao none
  高适: 先结账。
@cam y764 low
@goto gaolao late_door d=.4 &
@goto me late_me d=.4
@face gaolao in
: 走到门口，他站住了。
: 其实没有门。两根烧黑的柱子，中间是雪。
高适: 你先。
? 您先。
  高适: 你先。
  : 我们俩在没有门的地方，让了一会儿。
  高适: 他们俩要是在，能让到天黑。
? 一起。
  高适: 门窄。
  @look gaolao gaolao+2,1.5,.5
  @wait 700
  @look gaolao gaolao+-2,1.5,.5
  : 他看了看左右，都是空的。
  @look gaolao none
  高适: ……行。一起。
@goto gaolao keep_gao d=.4 &
@goto me keep_me d=.4 &
@wait 900
@cam keep near
@goto me keep_me d=.4
@goto gaolao keep_gao d=.4
@face gaolao niangzi
掌柜娘子: 老人家，喝什么？
高适: 结账。
掌柜娘子: 您还没喝呢。
高适: 三十二年前喝的。
@wait 700
掌柜娘子: ……姓什么？
高适: 高。
@cam guan near hold
@act niangzi pickup 1.6
@prop qt_guan at keep+.3,.85,.78,y model=jar scale=.6
@hand niangzi qt_guan+0,.2,0 LR rub=.05 stay 2600 &
: 她弯下腰，从墙根底下拖出一只瓦罐，解开三层油布。
@sfx paper_unfold
@prop qt_zb at niangzi/R model=ledger
掌柜娘子: 上家走的时候留下的。胡人，姓米。她说这笔账别扔，总有人来结。
掌柜娘子: 我问她，要是没人来呢？她说，那就再等等。
@set qt_paper
@prop qt_zb to keep+-.2,.86,.8,y 600
@cam zhang_book near hold
: 账本烧了一个角。那一页还在。“小雪，四人，酒十一壶。屏风一架。”
: 三个手印，一个圈。
@cam keep near
高适: 我记得是九壶。
@hand niangzi qt_zb stay 1400 &
掌柜娘子: 上头写十一。
高适: 墙上有数。看墙。
掌柜娘子: 墙？墙刷过两回了，上头什么也没有。
@prop qt_deng at niangzi/R model=lamp
@goto me keep+-.3,0,1.6
@face me niangzi
@cam niangzi~me hands
@pass qt_deng niangzi me
: 她递给我一盏灯。大白天的，棚子里也暗。
@cam free

## qt_gao2
@cam gaolao mid
高适: 灯给你。我眼睛不行了。
@if flag.qt_robe=='lend'
  高适: 那件袍子，我还欠着你的。
  我: 您身上这件就不错。
  高适: 这件是朝廷的。
@elif flag.qt_robe=='keep'
  高适: 我那件袍子呢？
  我: ……穿旧了。
  高适: 那天我跑回去，跑到一半，不冷了。到现在我也没想明白。
@elif flag.qt_robe=='none'
  高适: 你那天说，你听过那支曲子。
  高适: 后来我想，你听过的，恐怕不止那一支。
@else
  高适: 我那时候，一顿能吃三个胡饼。
@end
@cam free

## qt_bing
@cam bing near
@if !flag.qt_b1
  @set qt_b1
  : 火边上坐着一个老兵，右手少两根指头，守着一张饼。
  老兵: 从凉州来的。走了四个月。
  我: 凉州怎么样？
  老兵: 没了。今年没的。
  @prop qt_bing1 to qt_bing/L 600 arc=.3
  : 他把饼翻了个面。
  @prop qt_bing1 to qt_bing/R 300
  @codex x_qt_liangzhou
@else
  老兵: 饼还没好。
@end
@cam free

## qt_shu
@cam shu near
@if !flag.qt_w1
  @set qt_w1
  @pose shu sit
  @prop qt_bi at shu/R model=brush
  @hand shu shu/H stay 2600 &
  : 一个年轻人趴在小桌上写字，笔冻住了，拿嘴哈。
  @prop qt_bi off
  @pose shu write
  抄书人: 我在记长安的旧事。没人记，就都没有了。
  抄书人: 听说从前有几个诗人，在这儿听曲打赌。您知道是谁跟谁么？
  ? 那边那位老人家知道。
    抄书人: 他？他刚才说他结三十二年前的账。
    抄书人: 我看他脑子不大清楚。
  ? 王昌龄，高适，王之涣。
    抄书人: 慢点。王，涣，之……
    我: 之涣。
    抄书人: 哪个在前头？
    我: 之在前头。
    @act shu nod .9
    @pose shu write
    : 他点点头，写下“王涣之”。
    @set qt_wrong
@elif flag.qt_wrong
  抄书人: 王涣之，是吧。记着呢。
@else
  抄书人: 墨冻住了。
@end
@cam free

// ───────── 看墙 ─────────

## qt_zhaon
@fade paper 400
@prop qt_deng off
@warp me wall_b
@warp gaolao wall_gao
@face gaolao wall_c
@fade clear 400
@mode x_qt_zhao
@cam y764 face cut
@set qt_seen
@if flag.c2_liang=='dao'
  高适: 四道。
  高适: 我记得是三道。
  @goto gaolao wall_c d=.68
  @cam wall flat
  @hand gaolao wall_c+.2,0,-.05,y 700
  @hand gaolao wall_c+0,0,-.05,y 600
  @hand gaolao wall_c+-.25,0,-.05,y stay &
  : 他拿手指头一道一道摸过去。摸到最边上那一道，停住了。
  @cam y764 face
  高适: 这一道刀口新。是后来添的。
  ? 我添的。替他划的。
    高适: 哪一年？
    我: 他走的第二年。
  ? 不知道谁添的。
    @hand gaolao none
    @look gaolao me/R
    : 他看了看我的手。
    @look gaolao none
  高适: 划浅了。
  高适: 他要是看见，得嚷嚷三天。
  @set qt_dao4 old
  @if flag.qt_liu
    高适: 你划我那道，倒没有只划六分之一。
  @end
  -> qt_song
@end
@goto gaolao wall_c d=.68
@hand gaolao wall_c+.1,0,-.05,y rub=.06 stay &
高适: 三道。他两道，我一道。
@if flag.qt_liu
  高适: 你到底没有给我划成六分之一。
@end
@cam wall flat
@hand gaolao wall_c+-.25,0,-.05,y stay &
: 他的手指头往右边挪了一寸。那儿是平的。
@cam y764 face
@hand gaolao none
高适: 之涣兄那道呢？
我: 那天光顾着笑。忘了。
@wait 900
-> qt_song

## qt_song
: 棚子那头，火边上，有人唱起来了。
@cam bing near
@api sing he 0 .8
@hand qt_bing qt_bing+.14,.42,.34 R stay &
: 是那个老兵。少两根指头的那只手搁在膝盖上，眼睛看着火。
@api sing he 1 .8
@goto gaolao bing_gao d=.3 &
@goto me bing_me d=.3
@face gaolao bing
高适: 这个，谁教你的？
老兵: 没人教。凉州城里，人人都会。
高适: 谁写的，知道么？
老兵: 不知道。城里哪个当兵的写的吧。
老兵: 没在那儿待过，写不出来。
@cam zu two cut
: 高适不说话。我看见他的肩膀开始抖。
@act gaolao laugh 2 &
: 他笑起来还是没有声音。
高适: 他要是听见你这话，能高兴一年。
老兵: 您认得他？
高适: 他欠我九壶酒。
@cam bing near cut
老兵: 您贵姓？
高适: 高。也写诗。写边塞的。
老兵: 没听过。
@cam zu two cut
@act gaolao laugh 2.4
高适: 没听过好。没听过好。
@if flag.qt_w1
  @cam shu near
  @if flag.qt_wrong
    抄书人: 您说的是不是王涣之？
    高适: 之涣。
    抄书人: 对，涣之。
    : 高适张了张嘴，算了。
  @else
    抄书人: 等等，等等。写这首的，叫什么？
    高适: 王之涣。
    : 年轻人写：王涣之。
  @end
  @codex x_qt_ming
  @cam bing near
@end
@if flag.qt_dao4=='old'
  -> qt_pay
@end
@goto niangzi gaolao+-1.4,0,0 now
@prop qt_dao at niangzi/R model=knife
@cam zu two
高适: 刀呢。
@goto niangzi gaolao d=.95
@face gaolao niangzi
@cam niangzi~gaolao hands
@pass qt_dao niangzi gaolao
: 掌柜娘子递过来一把切羊肉的小刀。
@fade paper 500
@warp niangzi keep
@warp gaolao wall_gao
@warp me wall_b
@face gaolao wall_c
@face me wall_c
@cam y764 face cut
@fade clear 500
@tremble gaolao .03
@hand gaolao gaolao+.12,1.15,.35 stay &
: 他拿刀的手，有一点抖。
@hand gaolao none
@tremble gaolao none
? 您来。您跟他争了一辈子。
  @set qt_dao4 gao
  高适: 我划，他不服。
  @goto gaolao wall_c d=.68
  @cam wall flat
  @hand gaolao wall_c+-.25,.2,-.05,y 500
  @hand gaolao wall_c+-.25,-.2,-.05,y 700 &
  : 他还是划了。没有等尾音，从上到下，一下。
  @sfx brush_write
  @set qt_s4 .3
  @api mark
  @cam wall near
  : 比王昌龄那两道，长出一截。
  高适: 气死他。
  我: 哪个他？
  高适: 都气死。
? 我来。那天是我记的数。
  @set qt_dao4 me
  @goto me gaolao d=.95
  @cam gaolao~me hands
  @pass qt_dao gaolao me
  高适: 对。记数的不押。你最公道。
  : 老兵还在唱，唱到最后一句。
  @prop qt_dao off
  @mode x_qt_hua
  @cam wall near cut
  @if flag.qt_s4k=='duan'
    高适: 这么短。三十二年，你就攒了这么点。
  @elif flag.qt_s4k=='chang'
    高适: 太长了。他看见，尾巴要翘到梁上去。
  @else
    高适: 正好。
  @end
? 空着吧。
  @set qt_dao4 no
  高适: 空着？
  我: 空着，他就还欠我们一刀。
  @goto gaolao wall_c d=.72
  @cam wall flat
  @hand gaolao wall_c+-.25,.05,-.12,y rub=.05 stay 1800
  : 他拿着刀，在那块平的地方比了比。放下了。
  @cam y764 face
  高适: 行。这一笔不结。
@codex x_qt_liu
-> qt_pay

## qt_pay
@fade paper 400
@prop qt_dao off
@goto gaolao keep+.25,0,1.6 now
@warp me keep_me
@face gaolao keep
@cam keep near cut
@fade clear 500
高适: 算账。
掌柜娘子: 本钱一百二十一文。屏风，三十文。三十二年的利……
高适: 利钱照算，是我自己说的。
@if flag.qt_quan=='me'
  掌柜娘子: 这儿有个圈。作保的。这人还在不在？
  @hand me me+.28,1.75,.15 stay 1500 &
  : 我举了一下手。
  掌柜娘子: ……您今年贵庚？
@end
@hand gaolao gaolao/L R 600
@prop qt_q1 at gaolao/R model=x_qian
@prop qt_q1 to keep+.05,.86,1,y 500
@prop qt_q2 at gaolao/R model=x_qian
@prop qt_q2 to keep+-.17,.86,1,y 500 &
: 他从袖子里往外掏钱，一摞一摞码在板子上。码得四四方方。
@cam qt_q1 near
@hand gaolao qt_q1 stay &
高适: 这是我的。这是昌龄的。这是之涣兄的。
@prop qt_q3 at gaolao/R model=x_qian
@prop qt_q3 to keep+-.39,.86,1,y 500 &
高适: 这是你的。四分之一。我都替你算着。
@hand gaolao none
@wait 700
: 他忽然停下来，看着我。
@cam gaolao near
高适: 你又这么看人。
我: 怎么看？
高适: 那天晚上，你就是这么看之涣兄的。
@wait 1500
? 您看错了。
  @set qt_look no
  高适: 我写了一辈子诗，看人还行。
? 是灯晃的。
  @set qt_look deng
  高适: 嗯。灯晃的。
? （不说话。）
  @set qt_look none
  : 棚子上的雪往下滑，扑通一声。
@wait 900
高适: 行。
高适: 那今天来，来对了。
@cam keep near
掌柜娘子: 收您整数，找您三文。
高适: 留着。下回——
@wait 1400
高适: 不留了。给我。
@prop qt_wen at niangzi/R model=x_san
@cam niangzi~gaolao hands
@pass qt_wen niangzi gaolao
@prop qt_wen to gaolao/L 200
@hand gaolao gaolao/L R rub=.02 stay 1800 &
: 她把三文钱放在他手心里。他数了一遍，收好了。
@prop qt_wen off
@codex x_qt_si
@memo gaolao x_qiting_bill
@road x_qiting_bill
@heart qing 1
@heart hao 1
@if flag.qt_dao4=='no'
  @memo gaolao x_qiting_blank
@elif flag.qt_dao4=='gao'
  @memo gaolao x_qiting_long
@end
@if flag.qt_robe=='keep'
  @memo gaolao x_qiting_robe
@end
-> qt_end

## qt_end
@fade paper 400
@prop qt_q1 off
@prop qt_q2 off
@prop qt_q3 off
@prop qt_guan off
@prop qt_zb off
@warp gaolao late_out
@warp me out_me
@face gaolao wall_c
@cam y764 out cut
@fade clear 500
: 走到没有门的地方，他站住了，回头看那面墙。
高适: 那年他们俩先出去的。我在后头关的门。
我: 现在没有门了。
高适: 嗯。省事。
@wait 900
: 他忽然吸了一口气，冲着墙喊。
@act gaolao cheer 2.4 &
高适: 田舍奴！我说什么来着！
@cam y764 end
: 学得很像。声音大得棚子里的人都回了头。
@if flag.qt_b1
  老兵: 他骂谁呢？
@end
@wait 700
@cam y764 out
@act gaolao laugh 2 &
: 他自己先笑了。这一回，出声了。
@novel 三十二年后，三个人里活到最后的那个，回来结了账。十一壶酒，他一口咬定是九壶，还是照十一壶给了钱，连我的那一份一起。那时候他已经封了侯，天下有名。火边上一个从凉州来的老兵说，没听过。他听了很高兴。他说没听过好。
@poem x_qiting
@poem x_qt_ku
@poem x_qt_changxin
@codex x_qt_yiwen
@image x_qiting_dao
@if flag.qt_know
  @image x_qiting_jiao
@end
@set x_qiting_done true
@fade paper 1600
@leave
