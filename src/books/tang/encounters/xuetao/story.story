// 外传 · 筹边楼（薛涛）。xt_ 开头的只在这一趟里用；x_ 开头的一直记着。

## xt_start
@time day
@cam start wide
@fade clear 1600
: 溪水是红的。
> 我先看了看自己。没少什么。
@wait 700
: 红的旁边又漂下来一道黄的。两道水并排走，谁也不让谁。
> 上游有人在洗颜色。
@cam free
@novel 我落在一条溪边上。溪水是红的，过一会儿又添了一道黄的。我先检查了自己，然后才想到，上游大概有个人，在洗颜色。

## xt_meet
@set xt_met true
@cam floor wide
: 院子里没有人。绳上，墙上，挂的全是糊窗户的粗纸。
@warp me floor
@cam floor near
@sfx paper
: 脚底下“嚓”的一声。
薛涛: 别动。
@show xue xue_a
@prop xt_dao at xue/R model=knife
@face xue me
@look xue me+0,0,.2
@cam xue mid
: 屋檐底下站着个老太太，手里一把裁刀，看我的脚。
薛涛: 你踩着的那张，是全成都最后一张大的好纸。
? 把脚抬起来
  @act me wade .9
  薛涛: 我说别动！
  : 已经抬了。纸也跟着抬了，粘在鞋底上。
? 站住，一动不动
  : 风把纸角吹起来，一下一下打我的脚背。
  薛涛: 好。一般人都跳。
@cam floor near
> 湿纸不怕慢，怕急。从边上揭，斜着走。
@pose me crouch
@hand me me/F LR stay 2200
: 我趴在地上，把它从鞋底上请了下来。一处没破。
@api floor
@prop xt_dz at me/R model=x_dazhi
@pose me idle
@look xue none
@goto xue xue_b
@face xue me
@face me xue
@cam xue~me mid
薛涛: 你是做纸的？
我: 补纸的。
薛涛: 补什么？
我: 破的地方。
薛涛: 破了就是破了。补上去那块，也不是原来那块。
> 我师父也这么说。说完，接着补。
? 掏出那条白边给她看 {if again}
  -> xt_again
? 您怎么称呼
  薛涛: 姓薛。人家叫我校书，我没校过书。
  -> xt_meet2

## xt_again
@prop xt_dz to me/L 300
@prop xt_bb at me/R model=x_bian
@goto me xue d=.95
@cam me~xue hands
: 上回她给我的那捆白边，我一直带着。抽一条，递过去。
@prop xt_dao to xue/L 300
@pass xt_bb me xue
@cam xue near
@hand xue xue+.05,1.62,.36 1400
@hand xue xue/R L rub=.03 1200 &
: 她对着光看了看，又拿指甲刮了刮刀口。
薛涛: 我的刀口。
薛涛: 我今天还没裁呢。
我: 是明天裁的。
@wait 900
@cam me~xue hands
@pass xt_bb xue me
: 她没问什么叫明天裁的。她把白边还给我。
@prop xt_bb off
@prop xt_dao to xue/R 300
@cam xue~me mid
薛涛: 那明天那首，你看过了？
我: 看过了。
薛涛: 好不好？
? 好
  薛涛: 别告诉我是哪儿好。
? 有几位大人，不太高兴
  薛涛|smile: 那就是写成了。
@set xt_showed true
@road x_xuetao_bian
-> xt_meet2

## xt_meet2
@codex x_xt_ren
@cam me~xue hands
@prop xt_dz at me/R model=x_dazhi
@prop xt_dao to xue/L 300
@goto me xue d=.95
@pass xt_dz me xue
@goto xue desk_xue now
@goto me desk now
@prop xt_dz at desk+-.1,.82,1.0 model=x_dazhi
@prop xt_dao at xue/R model=knife
@cam desk wide cut
@hand xue xt_dz+-.18,.03,0,y L stay &
@hand xue xt_dz+.12,.05,0,y R rub=.16 stay 2600 &
@sfx paper
: 她把那张大纸拿过去，铺平，一刀一刀，裁成了八张小的。
@prop xt_dz at desk+-.1,.82,1.0 model=x_zhi
@hand xue none
@cam xue~me mid
我: 您不是说，这是最后一张大的了？
薛涛: 所以裁了省心。
薛涛: 会抄纸吗？
我: 见过。
薛涛: 见过的人最多了。
@wait 500
薛涛: 坊里原来四十二个人。前年冬天南诏人进城，点着名带走的。
@hand xue xue+.05,1.1,.36 L rub=.05 stay 2600 &
薛涛: 会抄纸的，要。会织锦的，要。会打铁的，要。
薛涛: 问到我，会什么。我说，写诗。
薛涛: 人家说，下一个。
@codex x_xt_nanzhao
? 他们不识字
  薛涛: 识。就是识，才没要。
? 那这两年谁抄纸
  薛涛: 我。胳膊比字长进大。
薛涛: 明天新楼摆宴，叫我去写一首好看的。纸得自己带。
薛涛: 料在碓里。碓停了三天了。
我: 坏了？
@act xue point 1.2 at=dui &
薛涛: 你自己去看。
@prop xt_dz off
@cam free
@novel 她说破了就是破了，补上去那块不是原来那块。她把全成都最后一张大纸裁成八张小的，说这样省心。我是补纸的，她是造纸的，头一句话就没谈拢。

## xt_dui_n
@goto me dui
@cam dui wide
: 水轮好好的，碓也好好的。碓头上睡着一只猫。
> 墨团。
: 轮子上别着一根木楔。不是坏了，是有人怕吵着它。
? 把猫抱下来
  @hand me me+0,1.2,.6 LR 1400
  : 我抱它。它像一匹湿布，从两头往下流。
  @api miao cat_b
? 等它自己醒
  @wait 2600
  : 我等了一会儿。水过去了一些。又等了一会儿。
  : 它翻了个身，自己掉下来了。
  @api miao cat_b
  : 它看着我，好像是我推的。
@goto me xie d=.75
@hand me xt_xiezi stay
@tremble me .05
@wait 500
@tremble me none
@prop xt_xie1 at me/R model=x_xie
@set xt_dui true
@api mise
@hand me none
@sfx creak
@wait 900
: 我拔了楔子。轮子哼了一声，转了。
@wait 1500
: 咚。……咚。……咚。
@goto xue dui_b now
@show xue
@cam xue~me mid
@look xue me/R
薛涛: 三天了。谁也没敢拔。
@look xue none
我: 您也没敢？
薛涛|smile: 它比我凶。
@codex x_xt_zao
@fade paper 700
@set xt_cao true
@prop xt_xie1 off
@api mise
@warp me cao_b
@goto xue cao now
@prop xt_gan at xue/R model=stick scale=1.5
@cam cao wide
@fade clear 900
@hand xue cao+0,.95,.95,y LR rub=.22 stay 3400 &
: 她把捣烂的麻倒进槽里，拿竹竿搅了三十来下。清水成了浑水。
@prop xt_gan at xue/R model=x_lian
@hand xue cao+0,.78,.95,y LR stay 700
@prop xt_gan at xue/R model=x_lianshi
@hand xue cao+0,1.12,.8,y LR stay 900 &
薛涛: 帘子下去，端平，起来。就这么点事。
@hand xue none
@prop xt_gan off
@goto xue cao_xue
薛涛: 学三年。
@mode x_chao
@set xt_chao true
@prop xt_z1 at xue/R model=x_zhi
@hand xue xue+0,1.72,.4 LR stay &
@look xue xue+0,2,.8
@if flag.xt_even
  @cam xue near
  : 她揭起一张，对着天照。照了半天，没找着毛病，有点失望。
  薛涛: 补纸的，手还行。
@else
  @cam xue near
  : 她揭起一张，对着天照。
  薛涛: 左边能写字，右边能糊窗户。一张顶两张。
@end
@hand xue none
@look xue none
@prop xt_z1 off
@sfx paper
: 棚子后头，咔嚓一声。咔嚓，咔嚓。
> 有人在吃纸。
-> xt_boy

## xt_boy
@set xt_boy true
@api mise
@api zhizui
@cam hay near
: 麻垛后头先出来一张马脸，叼着半张纸。马脸后头，出来一个少年。
少年: 它饿。
@cam xue near
薛涛: 它吃了我二十六张了。
@api zhizui off
@prop xt_lz at me/R model=x_lian
@goto qboy cao_b
@goto qboy cao
@goto me cao+-1,0,.1
@face me qboy
@cam cao wide
@act qboy shake 1
@pass xt_lz me qboy
@face qboy cao+0,0,1.5
@hand qboy cao+0,.72,.95,y LR stay 800
@sfx splash
@prop xt_lz at qboy/R model=x_lianshi
@hand qboy cao+0,1.05,.8,y LR stay &
: 少年看看我抄的那几张，摇头。他接过帘子，往水里一插，一端。
@cam qboy hands
: 平的。
@hand qboy none
@cam qboy~me mid
我: 你学了几年？
少年: 昨天。
@cam qboy near
少年: 我家擀毡。湿羊毛，也是这么弄平。
少年: 你们的麻，好好的，能搓绳子，能做鞋。为什么捣烂？
薛涛: 捣烂了，才写得上字。
少年: 字能做鞋吗？
@cam xue near
@wait 900
薛涛: 不能。
? 你叫什么
  : 他说了。四个音，头一个音我的舌头没有。
  薛涛: 我叫他小羌。他叫我老汉人。公平。
? 这马叫什么
  少年: 它不叫。它听得懂。
@cam cao wide
薛涛: 维州来的。一城的人都过来了，三百多口，住在城西头。
@prop xt_lz off
薛涛: 李尚书把城收了。底下人，要把马也收了。
@codex x_xt_weizhou
@cam qboy near
@look qboy ma
少年|sad: 它是我舅舅给我的。
: 他说得很小声，像怕马听见，知道自己值几个钱。
@look qboy none
@bond qboy 1
@cam free
@novel 棚子后头藏着一个羌人少年，一匹吃纸的马。我抄了三张纸，自己觉得还行。少年看了看，摇头，接过去，头一帘就是平的。他家擀毡。他问我，字能不能做鞋。

## xt_ran_n
@goto me ran
@set xt_ran0 true
@api mise
@cam ran wide
: 缸里是红的。旁边瓶子里插着一枝芙蓉。
@goto xue ran_fx face=ran_f
@cam ran_f near
@hand xue ran_f stay &
薛涛: 这花，早上白，晌午粉，天黑以前红透，明天就掉。
@hand xue none
@cam xue~me mid
薛涛: 我要它这会儿的颜色。
薛涛: 记着，湿的时候看着正好，干了就淡。
@goto xue ran_xue now
@mode x_ran
@set xt_ran true
@api mise
@cam xue near
@if flag.xt_c=='dan'
  @prop xt_ran at xue/L model=x_dan
@elif flag.xt_c=='shen'
  @prop xt_ran at xue/L model=x_shen
@else
  @prop xt_ran at xue/L model=x_hong
@end
@if flag.xt_c=='zheng'
  @prop xt_hua at xue/R model=x_hua
  @hand xue xue-.13,1.22,.36 L stay &
  @hand xue xue+.08,1.24,.4 R stay &
  @wait 500
  : 她把花凑到纸边上。看不出哪个是哪个。
  薛涛: 就是它。
  @set x_xuetao_zheng true
@elif flag.xt_c=='dan'
  薛涛: 淡了。像没睡醒。
  薛涛: 也好。纸不抢话，字就得自己有话。
@else
  薛涛: 深了。这颜色，适合骂人。
  @act xue think 1.2
  @cam xue mid
  @act xue pickup 1.4 &
  @wait 700
  @prop xt_ran to xue+.3,.02,.5 300
  : 她想了想，把它单独放到一边，压好了。
@end
@hand xue none
@prop xt_hua off
@codex x_xt_jian
@sfx knock
@wait 500
: 院门外头，有人咳嗽。咳得很有官气。
@if flag.xt_c=='dan'
  @novel 我替她染了一张纸。她要芙蓉这会儿的颜色，我提早了，淡。她说像没睡醒。又说，纸不抢话，字就得自己有话。
@elif flag.xt_c=='shen'
  @novel 我替她染了一张纸。她要芙蓉这会儿的颜色，我贪多了，深。她说这颜色适合骂人。说完，她把它单独收了起来。
@else
  @novel 我替她染了一张纸。她要芙蓉这会儿的颜色。湿的时候不像，干了以后，花和纸放在一起，分不出哪个明天会掉。
@end
牛虞候: 薛校书在吗？
@cam duo wide
@goto qboy ying_in run &
@goto ma ying_in d=1.6 run &
: 少年牵着马，往晾纸的绳子后头一钻。
@prop xt_ran off
@time dusk
@set xt_dusk true
@api mise
@warp qboy ying_boy
@warp ma ying_ma
@cam xue~me mid
薛涛: 你也去。拿个筐，挡着点。
我: 挡什么？
薛涛: 脖子。
@mode x_ying
@if flag.xt_seen
  -> xt_lost
@else
  -> xt_kept
@end

## xt_kept
@set xt_niu true
@api mise
@cam niu near
@plate x_xt_ying
: 牛虞候站了一会儿，把手里的册子合上了。
@hand niu niu/L R 900
@hand niu niu/H 1800 &
牛虞候|surprise: 今天这光，真晃眼。
牛虞候: 什么都看不清。
@cam niu~xue mid
牛虞候: 明天楼上，您可得写首好看的。
薛涛: 我哪首不好看？
牛虞候: ……有几首，看完了睡不着。
@goto niu gate speed=1.7 &
@wait 1500
@hide niu
@cam free
@road x_xuetao_cang
@fade paper 900
-> xt_ye

## xt_lost
@set xt_niu true
@api mise
@cam ying wide
@act ma eat 2.4 &
@act niu startle &
: 纸“刺啦”一声，破了个洞。洞里伸出一张马脸，还在嚼。
@cam niu~xue mid
@wait 900
: 三个人和一匹马，谁也没说话。
牛虞候: ……薛校书。
薛涛: 这张算我送您的。
牛虞候: 上头点着数的。一匹，两匹。我也有上头。
@prop xt_sheng at qboy/R model=rope scale=.8
@goto qboy ying_boy
@goto qboy niu d=.95
@face niu qboy
@cam qboy~niu hands
@pass xt_sheng qboy niu
: 少年没有喊。他把缰绳递过去。
@cam qboy near
少年: 它不吃豆子。
@wait 900
@cam niu near
@look niu niu+0,0,.35
: 牛虞候接过去，不知道该往哪儿看。
牛虞候|sad: 我那儿有草。
@look niu none
@goto niu gate speed=1.5 &
@api mazou &
@wait 1800
@hide niu
@cam free
@road x_xuetao_diu
@fade paper 900
-> xt_ye

## xt_ye
@time night
@set xt_night true
@api mise
@warp qboy boy_vat
@warp me desk
@face me desk_xue
@cam desk wide
@fade clear 1200
@prop xt_z2 at desk+-.1,.82,1.0 model=x_zhi
@hand me xt_z2+.12,.05,-.12,y LR stay &
@hand xue xt_z2+-.16,.03,.02,y L stay &
@hand xue xt_z2+.1,.06,.02,y R rub=.16 stay &
: 天黑了。她点了灯，裁纸。我压着尺子。
@sfx paper
@cam desk_xue near
: 一刀下去，一条白边。又一刀。
? 墙脚那匹马，是您画的？ {if flag.t_xt_hua}
  -> xt_ma
? 纸为什么裁这么小
  -> xt_xiao
? 元相公的事，我听说过一点
  -> xt_yuan
? （不说话，压着尺子）
  @wait 2600
  : 又裁了四张。灯花爆了一下。
  @cam desk_xue near
  薛涛: 你不问？
  我: 问什么？
  薛涛: 人来了都问。
  我: 一说话，尺子就歪。
  @wait 1200
  -> xt_ma

## xt_xiao
@road x_xuetao_zhi
@cam desk_xue near
薛涛: 我的诗，四句。写在大纸上，底下剩一片白。
@hand xue xt_z2+0,.03,.1,y L stay &
薛涛: 看的人都对着那片白叹气。说这底下，必有深情。
@wait 700
薛涛: 没有。就是没写。
薛涛: 后来我就裁了。正好四句，边上不剩。
> 我这一路，净替人琢磨留白是什么意思。
> 她把留白裁掉了。
@codex x_xt_chicun
@novel 我问她为什么把纸裁小。她说诗只有四句，写在大纸上，底下剩一片白，人人对着那片白叹气。其实没有，就是没写。我这一路都在替别人填那片白。她是头一个把它裁掉的人。
-> xt_bao

## xt_yuan
@road x_xuetao_yuan
@prop xt_z2 at desk+-.1,.82,1.0 model=x_zhi
@cam desk_xue near
@hand xue xt_z2+.1,.06,.02,y R stay &
: 刀停了一下。
薛涛: 你也是那一拨的。
薛涛: 七月到今天，来了十一拨。都来看我哭不哭。
薛涛: 带的点心倒都不错。在柜子里，自己拿。
@codex x_xt_yuan
@hand xue xt_z2+.1,.06,.02,y R rub=.2 stay 3000 &
@sfx paper
: 往后她没有再说话。裁得很快，每一张都一样大。
> 点心我没有拿。
@novel 我问起了元稹。她说七月到现在来了十一拨人，都来看她哭不哭，带的点心都不错。她让我自己去柜子里拿。后来她就不说话了。我知道我问错了，可是已经问了。
-> xt_bao

## xt_ma
@set xt_ma true
@road x_xuetao_ma
@cam desk_xue near
薛涛|sad: 我二十来岁，往松州走过一趟。罚的。
薛涛: 走到第六天，脚烂了。押送的说，歇吧，歇够了接着走。
@wait 600
@cam xue hands
@hand xue xue+0,.62,.4 L rub=.03 stay 9000 &
@plate x_xt_song
薛涛|sad: 对面来了个羌人，牵着马。看了看我的脚，就把马给我了。
@cam xue near
@look xue desk+.6,.3,2.4
薛涛: 一句话也没说。说了我也不懂。
薛涛: 那马自己认得路。到了地方，我一下来，它掉头就回去了。
@wait 1100
@hand xue none
@look xue me
薛涛: 后来我写诗，求人放我回来。写了苦，写了冷，写了不敢。
薛涛: 没写马。
我: 为什么？
@prop xt_z2 at xue/L model=x_zhi
@hand xue desk+-.1,.98,1.1,y L rub=.05 stay 1700 &
: 她把两张纸对齐，在案上磕了磕。
@prop xt_z2 at desk+-.1,.82,1.0 model=x_zhi
薛涛|sad: 收信的那位，正在打他们。
@wait 1600
薛涛|sad: 写了，我就回不来了。
@codex x_xt_songzhou
@memo xue x_xuetao_ma
@heart qing 1
@novel 她说她二十来岁罚去松州，走烂了脚，有个羌人把马让给她骑，一句话没说。后来她写诗求人放她回来，苦写了，冷写了，不敢也写了，没有写马。收信的那位正在打他们。写了，就回不来了。她说这话的时候一直在裁纸，四十年了，刀口还是直的。
-> xt_bao

## xt_bao
@cam desk wide
@sfx knock
: 院门响了。这回没有咳嗽。
@show niu desk_niu
@goto niu desk_niu now
@prop xt_z2 off
@cam niu near
@if flag.xt_seen
  牛虞候: 薛校书。……那匹马，我拴在最里头，有草。
@else
  牛虞候: 薛校书。……那匹马，不用找了。
@end
牛虞候: 京里的旨意下来了。维州城，还给人家。人，也还。
牛虞候: 天亮就走。
@wait 900
薛涛: 李尚书怎么说？
牛虞候: 上了三回表。楼上的灯，这会儿还亮着。
薛涛: 马呢？
@look niu niu+0,0,.35
@cam niu mid
: 牛虞候看着自己的鞋。
牛虞候: 旨意上，没提马。
薛涛: 没提是什么意思？
牛虞候|sad: 没提……就是留下。
@goto niu gate speed=1.6 &
@wait 1400
@hide niu
@look me qboy
@look xue qboy
@cam xue~me mid
: 我们都朝棚子那边看。
@cam cao wide
@hand qboy cao+0,.8,.95,y LR rub=.16 stay 5200 &
: 少年还在抄纸。一帘，又一帘，水声很匀。他没听见。
@look me none
@look xue none
@cam desk_xue near
薛涛: 看我干什么。你说。
? 去告诉他
  @set xt_told true
  @set x_xuetao_shuo 'told'
  @road x_xuetao_shuo
  -> xt_tell
? 先不告诉他
  @set xt_hushed true
  @set x_xuetao_shuo 'hush'
  @road x_xuetao_bushuo
  -> xt_hush

## xt_tell
@goto me cao_b
@face me qboy
@face qboy me
@cam qboy~me mid
我: 明天早上，你们那三百人，要送回去。
少年|smile: 回家？
@wait 1500
: 我没有接上话。
@prop xt_lianz to cao+.3,.92,.62,y 700
@wait 500
: 他看着我的脸，看了一会儿，把帘子放下了。
少年|sad: 我舅舅在那儿。
@if flag.xt_seen
  @goto qboy gate run &
@else
  @act ma alert 2 &
  : 马抬起头，跟了两步。他回头说了一个音，它站住了。
  @goto qboy gate run &
@end
@wait 1600
@hide qboy
@api boygone
@goto xue cao_xue
@cam xue near
@prop xt_dao2 off
@prop xt_z3 at xue/R model=x_zhi
@hand xue xue+0,1.5,.4 LR stay &
: 薛涛没有拦他。她把他抄的最后一张揭起来，看了看。
薛涛: 平的。
@fade black 1500
@prop xt_z3 off
@novel 我去告诉他了。我说你们要送回去了，他笑了，说回家？我不知道该怎么接这两个字。然后他看懂了我的脸。
-> xt_liang

## xt_hush
@cam cao wide
@prop xt_dao2 off
@prop xt_liao at xue/R model=x_liao scale=1.5
@hand xue xue/R L stay &
@goto xue cao_xue
@hand xue cao+1,.95,.9,y LR stay 700
@prop xt_liao to cao+.9,.72,1.1,y 350
@sfx splash
@prop xt_liao off
: 她捧了一捧料，走到棚子底下，倒进槽里。
@hand xue none
薛涛: 抄完这一槽，再睡。
少年: 这一槽，要抄到天亮。
薛涛: 嗯。
> 她拦人的办法，是给活干。
@fade black 1500
@novel 我没有去告诉他。薛涛也没有。她往他的纸槽里又倒了一捧料，说抄完再睡。那一槽料，要抄到天亮。
-> xt_liang

## xt_liang
@time dawn
@set xt_dawn true
@api mise
@warp me qiang
@face me door_w
@wait 600
@cam qiang wide
@fade clear 2200
@prop xt_z4 at me/R model=x_zhi
@goto me qiang+0,0,.9
@hand me me+0,1.4,.5 LR rub=.1 stay 2400 &
: 鸡叫以前，她叫我把湿纸贴到西墙上。贴好了，她就回屋了。
@prop xt_z4 off
@wait 1400
@cam free
@mode x_qiang
-> xt_after

## xt_after
@if flag.xt_told
  @set xt_back true
  @api mise
  @warp qboy door_w
  @face qboy men_me
  @show qboy
  @goto me men_me &
  @cam qboy mid
  : 西边的篱门开了。少年站在那儿，鞋上全是土。
  @wait 900
  少年: 我找着他们了。我站到队里去了。
  少年: 我舅舅看着我。
  @cam qboy near
  少年: 他说，“不认得。这是谁家的孩子。”
  @wait 1500
  少年: 他说的是汉话。
  @wait 1300
  少年|sad: 他不会说汉话。
  @wait 2200
  @warp xue qiang_x
  @cam xue mid cut
  @prop xt_lz at xue/R model=x_lian
  @goto xue qboy d=.95 speed=2.4 &
  : 薛涛从屋里出来，手里拿着他的帘子。
  @cam lian near
  @goto xue qboy d=.95 speed=2.4
  @face qboy xue
  @pass xt_lz xue qboy
  : 他接过去了。
  @memo qboy x_xuetao_shuo
  @heart qing 1
  @novel 他追上去了，站到队里。他舅舅看着他，用汉话说，不认得，这是谁家的孩子。他舅舅不会说汉话。那一夜，不知道是谁教的，也不知道他学了多久。
@else
  @cam cao wide
  : 棚子底下，水声停了。
  @wait 1200
  @cam qboy near
  少年: 外头走过去的，是下雨吗？
  @wait 1500
  : 没有人回答他。
  少年: 我抄一张，走过去二十个人。
  少年: 十五张。
  @wait 1800
  @cam qboy mid
  @prop xt_z5 at qboy/R model=x_zhi
  @hand qboy cao+.35,.95,.7,y stay 900
  @prop xt_z5 to cao+.35,.9,.7,y 300
  @prop xt_z6 at qboy/R model=x_zhi
  @hand qboy cao+-.3,.95,.7,y stay 900 &
  : 他把那一摞揭开，一张一张摆在槽沿上。每一张都是平的。
  @prop xt_z6 to cao+-.3,.9,.7,y 300
  @memo qboy x_xuetao_bushuo
  @heart jing 1
  @novel 我没有告诉他。天亮的时候墙外头有很多人走过去，他一直在抄纸。后来他问我，外头是下雨吗。他说抄一张纸，走过去二十个人。他抄了十五张。他什么都知道。那十五张，一张也没有抄坏。
@end
@if !flag.xt_seen
  @cam door_w mid
  : 马不在了。篱门自己开着，外头的土上，一行蹄印，朝西。
  > 没有人牵它。
@end
@prop xt_z5 off
@prop xt_z6 off
@goto xue qiang_x
@if flag.xt_c=='dan'
  @prop xt_ran at xue/L model=x_dan
@elif flag.xt_c=='shen'
  @prop xt_ran at xue/L model=x_shen
@else
  @prop xt_ran at xue/L model=x_hong
@end
@cam xue~me mid
@if flag.xt_torn
  : 我染的那张，上头豁了一块。揭早了。
  我: 我能补。
  薛涛: 不补。就带这张。
  @cam xue hands
  @hand xue xue/L R rub=.06 stay 1800 &
  : 她在豁口边上折了一道，折得很直。
  @cam xue~me mid
@elif flag.xt_wait
  : 六张纸，没有人揭，自己一张一张落在墙根底下。
  薛涛: 你倒坐得住。
  @road x_xuetao_deng
  @prop xt_ran to xue+.1,.02,.45 1
  @act xue pickup 1.4 &
  @wait 700
  @prop xt_ran to xue/L 200
  @wait 600
  @hand xue xue+0,1.42,.24 L stay 1300 &
  : 她捡起红的那张，吹了吹土。
@else
  @hand xue xue+-.1,1.3,.42 L rub=.05 stay 1500 &
  @sfx paper
  : 她拿起我染的那张，抖了抖，响的。
  薛涛: 干透了。就带这张。
@end
薛涛: 今天你跟我去。楼高，我眼睛不行了，十步以外是雾。
我: 那您怎么裁得那么直？
薛涛: 刀在十步以内。
@fade paper 1200
-> xt_lou

## xt_lou
@time late
@set xt_lou true
@prop xt_ran off
@api mise
@cam lou_out wide
@sfx crowd 0.35
@fade clear 1100
: 筹边楼，今年才盖好的。漆还没干。
@warp me lou_me
@goto xue lou_an now
@cam lou wide
: 八面窗子，全开着。左边画着往南的路，右边画着往西的路。
: 一座山，一个寨子，寨子里几口人，都写着字。
@codex x_xt_lou
@cam niu near
牛虞候: 别靠柱子。
@cam lou wide
: 晚了。已经有三位大人，背后一道红。
@cam deyu~xue mid
李德裕: 薛校书。你的笺，比我的奏章难得。
薛涛: 您的奏章，写了三回，也没用上。
@wait 1300
: 楼上忽然没有人咳嗽了。
李德裕|sad: ……是。没用上。
@cam deyu near
李德裕: 今天不唱曲。请你写一首。
薛涛: 我伺候过十来位节度使，您是头一个不叫唱的。
@cam lou wide
圆脸的大人: 写首好看的！要有云，有鸟！
瘦大人: 要壮！
@cam xue near
薛涛: 好。
@goto me xue d=.8
@cam xue~me mid
@hand xue me+.24,1.1,.05 rub=.05 stay 1800 &
: 她没有动笔。她拽了拽我的袖子。
薛涛: 带我到西边那扇窗。你看，我听。
薛涛: 看见什么说什么。别补。
@mode x_kan
@goto xue lou_xue now
@warp me lou_west
@face xue me
@cam xue~me mid
薛涛: 说完了？
@wait 500
薛涛: 就说一样。哪一样？
? 山。最远那层发白 {if flag.xt_k_shan}
  @set x_xuetao_kan 'shan'
  薛涛: 发白那层，我爬过。
  薛涛: 楼修这么高，也就看到那儿。
? 马。头都朝着西 {if flag.xt_k_ma}
  @set x_xuetao_kan 'ma'
  薛涛: 有人往那边赶它们吗？
  我: 没有。
  薛涛: 嗯。它们认得路。
? 路。草都踩平了 {if flag.xt_k_lu}
  @set x_xuetao_kan 'lu'
  : 她朝那边看了很久。那边对她来说，是一片雾。
  薛涛: 走了大半天了。
? 墙。溪边那面白墙 {if flag.xt_k_fang}
  @set x_xuetao_kan 'fang'
  薛涛: 从这儿都看得见？
  我: 看得见。灶上还有烟。
  薛涛: 那这些人，也看得见。
  @cam xue mid
  @goto xue lou_xue+-.55,0,.2
  @face xue me
  : 她把身子往右挪了挪，挡住了半扇窗。
? 您自己看
  @set x_xuetao_kan 'zi'
  @face xue lou_xue+0,0,4
  @hand xue xue/H stay 2600 &
  : 她真的看了。眯着眼，看了很久。
  薛涛: 雾。
  薛涛: 够了。
@road x_xuetao_kan
@goto xue lou_an
-> xt_xie

## xt_xie
@cam lou_an near hold
@api pu
@hand xue lou_an+.15,.82,1.15,y LR rub=.14 stay 2600 &
@sfx paper
@if flag.xt_torn
  : 她把纸铺开。红的，角上折着一道。
@elif flag.xt_c=='shen'
  : 她把纸铺开。很红。有位大人往后让了让。
@elif flag.xt_c=='dan'
  : 她把纸铺开。淡淡的，几乎看不出红。
@else
  : 她把纸铺开。芙蓉昨天傍晚的颜色。
@end
@if flag.xt_even
  : 纸是平的。笔走得很快。
@else
  : 纸有一边厚。她的笔走到那儿，自己慢了一下。
@end
@hand xue none
@prop xt_bi at xue/R model=brush
@hand xue lou_an+.12,.86,1.1,y R rub=.12 stay 30000 &
@sfx brush_write
@api xie 1
: 平临云鸟八窗秋。
圆脸的大人: 好！有云！有鸟！
@api xie 2
: 壮压西川四十州。
瘦大人: 好！壮！
@hand xue lou_an+.52,.86,1.2,y R rub=.05 stay 5000 &
: 她停下来，蘸了一回墨。蘸得很饱。
@hand xue lou_an+.12,.86,1.1,y R rub=.12 stay 30000 &
@api xie 3
@wait 400
: 诸将莫贪羌族马。
@cam lou wide
@wait 1400
: 圆脸的大人那个“好”字，已经出来了半个，收不回去。
: 没有人看别人。有几位往后退，又靠在了柱子上。
@cam lou_an near hold
@api xie 4
: 最高层处见边头。
@hand xue none
@wait 1600
@prop xt_bi off
@set xt_poem true
@poem x_choubianlou
@image x_furong
@cam deyu near
@look deyu lou_west
: 李德裕看了很久。看的不是字，是窗户。
李德裕: 我天天站在这儿。看见的是寨子，是粮，是路。
@wait 1000
@look deyu niu
李德裕|serious: 楼下的马，谁扣的？
@cam niu near
@act niu cough &
: 有人咳嗽了一声。一点官气也没有。
@cam deyu near
李德裕|serious: 开门。
瘦大人: 尚书，那可都是战马！
李德裕: 旨意上，没提马。
@wait 900
李德裕: 没提，就不是我们的。
@cam ma_yuan wide
@wait 700
@api fang &
@wait 2200
: 门开了。没有人赶，也没有人牵。
: 一匹先动，后头的全动了。
@if flag.xt_seen
  : 跑在头里的那匹，嘴里还嚼着东西。
@end
@wait 2600
@cam far wide
@wait 2600
@goto xue lou_xue now
@warp me lou_west
@cam xue near
@plate x_xt_ma
薛涛: 别说。我听见了。
@codex x_xt_fang
@heart hao 1
@fade paper 1400
@if flag.x_xuetao_kan=='ma'
  @novel 她让我只说一样，我说了马。她写“诸将莫贪羌族马”。叫好的那位大人，好字已经出了半个，收不回去。后来李德裕叫人开了院门。没有人赶，三十来匹马自己往西跑了。她看不见，她说她听见了。
@elif flag.x_xuetao_kan=='lu'
  @novel 她让我只说一样，我说了路，草都踩平了。她写的却是马。我想了一路才明白，她是写给还没走的那些听的。后来院门开了，马自己往西跑。她看不见，她说她听见了。
@elif flag.x_xuetao_kan=='fang'
  @novel 我告诉她，从楼上看得见她的白墙，看得见灶上的烟。烟底下有个人。她挪了一步，把那半扇窗挡住了。然后回去写诗，叫各位将军别贪人家的马。人的事，她一个字没提，只是挡着窗。
@elif flag.x_xuetao_kan=='zi'
  @novel 我叫她自己看。她看了很久，说，雾，够了。然后她回去写了“最高层处见边头”。这首诗传了一千多年，人人都说她站得高看得远。她那天什么也没看见。
@else
  @novel 我说有山，最远那层发白。她说那一层她爬过。后来她写“最高层处见边头”，人人都当是从楼上看见的。她是从底下看见的，四十年前，用脚。
@end
-> xt_wei

## xt_wei
@time dusk
@set xt_wei true
@api mise
@warp me wei_me
@cam wei_xue wide
@fade clear 1400
: 回到坊里，天快黑了。今天的芙蓉也红透了，掉了一地。
@goto xue wei_xue now
@goto qboy wei_boy now
@cam wei_boy wide
薛涛: 马放了。
少年: 空着回去的？
薛涛: 空着。
@wait 1700
少年|sad: 那家里就知道了。
@wait 2600
@goto qboy cao speed=2.6 &
@wait 1800
@cam cao wide
@goto qboy cao speed=2.6
@hand qboy cao+0,.72,.95,y LR stay 900 &
@sfx splash
: 他转身回到槽边，把帘子插进水里。
@hand qboy none
@sfx knock
: 院门外头，有人咳嗽。不是官气的那种。
来客: 薛校书在吗？元相公的事，我来……
@cam xue near
薛涛|smile: 十二。
薛涛: 点心放门口。
@wait 1300
@cam xue~me mid
@act xue pickup 1.4
@prop xt_bb at xue/R model=x_bian
@goto me xue d=.95
@cam xue~me hands
@hand xue xue/R L rub=.06 stay 1200
@pass xt_bb xue me
: 她把裁下来的白边一条一条捡起来，捋齐了，递给我。
@cam xue~me mid
薛涛: 你不是爱补吗？拿去。
薛涛: 补别人的。我的，别补。
@image x_baibian
@memo xue x_xuetao_bian
? 那首诗里，还是没写您骑过马 {if flag.xt_ma}
  @cam xue near
  薛涛: 写了。
  我: 哪一句？
  薛涛: 第三句。
  @wait 1300
  薛涛: 我骑过，我还了。
  @memo xue x_xuetao_huan
? 我不补。我收着
  薛涛|smile: 收着也行。能垫桌脚。
? 要是后来有人补您的呢
  薛涛: 会的。
  薛涛: 你见着了，替我裁掉。
  @memo xue x_xuetao_cai
@set xt_end true
@prop xt_bb off
@cam free
@if flag.xt_ma
  @novel 我说那首诗里还是没写她骑过马。她说写了，第三句。她给了我一捆白边，叫我补别人的去。后来我在书上看见别人写她，写了很多，哭的，等人的，站在江边的。都写在她裁掉的那块地方。
@else
  @novel 她给了我一捆白边，叫我补别人的去，别补她的。后来我在书上看见别人写她，写了很多，哭的，等人的，站在江边的。都写在她裁掉的那块地方。
@end

## xt_leave
@cam wai wide
: 溪水又红了。这回我知道是谁在洗颜色。
@set x_xuetao_done true
@fade paper 1600
@leave

## xt_sit
@pose player sit
@show xue desk_xue
@face xue desk
@cam bank wide
: 我在石头上坐了一会儿。
@wait 3200
: 少年抄纸，她裁纸。谁也没有跟谁说话。
@wait 3600
@cam cao wide
@sfx paper
@api mie
@prop xt_shi at xue/R model=pebble scale=1.6
@cam desk_xue near
@hand xue desk+-.1,.95,1.1,y stay 1100
@prop xt_shi off
@cam cao wide
: 她把裁好的一摞压上石头，灭了一盏灯。还剩一盏。
@wait 3000
: 那一盏，照着纸槽。
@wait 2600
@image x_dengcao
@road x_xuetao_zuo
@pose player idle
@set xt_sat true
@cam free

## xt_xue_n
@face xue me
@if !flag.xt_dui
  薛涛: 去看看碓。小声点。
@elif !flag.xt_ran
  薛涛: 缸在院子当中。纸别滴在地上。
@elif flag.xt_end
  薛涛: 还没走？那压着尺子。
@else
  薛涛: 别踩着纸。
@end

## xt_boy_n
@face qboy me
@if flag.xt_end && flag.xt_told
  少年: 明天抄什么颜色？
  我: 问她。
  少年: 她说，问花。
@elif flag.xt_end
  @act qboy nod 1.1 &
  : 他点了点头，没有停手。
  少年: 你走路，声音很大。
  我: 是吗？
  少年: 昨天夜里，你走到那根柱子，又走回去了。
  > 他听见了。
@else
  少年: 它不咬人。它只咬纸。
@end
