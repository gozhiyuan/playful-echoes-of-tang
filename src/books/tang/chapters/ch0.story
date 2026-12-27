## ch0_start
@music studio
@cam desk wide
@wait 900
: 西安，腊月，夜里十一点四十。
: 整栋楼只剩这一盏灯。
@cam desk near
: 桌上躺着一卷手卷。鉴定意见写得很客气：唐纸，唐墨，年代可信。
: 画的内容：无。
> 三位专家看了一下午，结论是，这是一件货真价实的、一千三百年的空白。
> 只有右下角有一滴墨。指甲盖大，没干透的样子。
> 我是修东西的，不管它值不值钱。它破了，我就修。
@cam free
@novel 那年冬天我三十出头，在西安修古书。修书这一行，手要稳，话要少，最好也别太好奇。前两样我还行。送来的那卷东西长三尺七寸，纸是唐代的纸，上面什么也没画。别人都替它可惜，我倒觉得省事：空白的东西，至少不会补错。

## ch0_desk
@if flag.c0_signed
> 纸上那行字还在。
@elif flag.c0_ready
-> ch0_lift
@elif flag.c0_soak
@if !flag.c0_phone
: 水还没吃透。手机在另一头嗡嗡地震，震得镊子都跟着响。
@elif !flag.c0_book
: 还差几分钟。外婆那本书摊在旁边，书页拱着，该拿镇纸压一压。
@else
-> ch0_lift
@end
@else
@cam desk near
: 背后那层[[命纸|a_mingzhi]]朽得厉害，一碰就掉渣。得先揭了它，画心才救得回来。
> 命纸贴着画心，叫这个名字，是因为揭坏了就没命了。
@prop myhand at desk+.0,.04,.92 model=hand_brush rot=180
@prop myhand to desk+.72,.04,.98 900 arc=.05
@sfx brush
@prop myhand to desk+.72,.004,.98 200 arc=0
@prop myhand to desk+.18,.004,.94 900 arc=0 &
: 我蘸了温水，一刷一刷，把它润透。
@prop myhand to desk+.7,.004,1.1 260 arc=.06
@sfx brush
@prop myhand to desk+.16,.004,1.06 900 arc=0
@prop myhand off
@set c0_soak true
: 得闷上一会儿。这段时间最难熬，手闲着，眼睛也不能走远。
@cam free
@sfx phone
: 手机震了。
@end

## ch0_phone
@if !flag.c0_phone
@set c0_phone true
@prop phone at me/R model=phone
@api phoneAt hand
@act me take 1 hold &
@cam me close
小周: 还没走？门卫大爷问我，三楼那盏灯是不是忘关了。
小周: 我说那不是灯，那是我们科室的人。
? “闷着命纸呢，走不开。”
  我: 闷着命纸呢，走不开。
  小周: 你对纸比对我好。纸又不会给你带饺子。
? “你先替我关了吧。”
  我: 你先替我关了吧。
  小周: 关你还是关灯？……算了，饺子放门卫那儿了，韭菜的。
@act me take 1 hold &
@cam me hands
小周: 对了，上周小学讲座的录音你还留着吗？老师想要一份。
> 留着。三十几个孩子，背《静夜思》。
? 点开听两秒
  @sfx kids_a
  : “床——前——明——月——光——”
  > 有一个孩子总比别人慢半拍，喊得最响。
  > 我按了暂停。不知道为什么，没舍得一次听完。
  @set c0_heard true
? 明天再发
  > 明天再发吧。手机还剩87%的电，够用。
@prop phone off
@api phoneAt desk
@rest me
@cam free
@elif !flag.c0_lifted
: 录音还躺在手机里。一分零七秒。
@else
: 小周发来一张饺子的照片。照片里的饺子已经少了两个。
@end

## ch0_book
@if !flag.c0_book
@set c0_book true
@cam book near
: [[《唐诗三百首》|d_sanbaishou]]，书脊用胶布粘过四回。外婆的。
: 她在村里教了一辈子小学。扉页有她的钢笔字：
: “诗是有人在场的证据。”
? 问题是，谁在场？
  > 小时候我问过她，谁在场啊？
  > 她说，写诗的人呗。想了想又说，也不一定只有他一个。
  @heart qi 1
? 合上书，压平
  @prop myhand at desk+1.62,.05,.62 model=hand_bone rot=180
  @prop myhand to desk+1.66,.02,.66 300 arc=0
  @prop myhand to desk+1.66,.02,.8 700 arc=0 &
  > 书角卷了。我拿骨刀慢慢抿平，和小时候替她抿作业本一样。
  @prop myhand to desk+1.66,.02,.66 600 arc=.03
  @prop myhand to desk+1.66,.02,.8 700 arc=0
  @prop myhand off
  @heart qing 1
@cam free
@novel 我手边常年放着外婆那本《唐诗三百首》。她走了以后，别的东西亲戚们分了，没人要这个。扉页上她写过一句话：诗是有人在场的证据。我修了十年古书，见过各种各样的题跋，有皇帝的，有大收藏家的，都没有这一句让我想得久。
@elif !flag.c0_lifted
: 随手一翻，又是《望庐山瀑布》。这一页最松，小时候翻得太多了。
@else
: “诗是有人在场的证据。”钢笔水有些褪色了。
@end

## ch0_window
@if !flag.c0_window
@set c0_window true
@goto me window face=window+0,0,2
@cam window near
@fx breath window+.3,1.5,.2
: 雪下得很大，把停车场、垃圾桶和三辆共享单车都盖成了一样的白。
> 城里也只有这种时候，看不出是哪一年。
@cam free
@else
: 雪地上有一行猫脚印，走到墙根，没了。
> 这可是三楼的窗台。脚印在窗台上。
@end

## ch0_shelf
@if !flag.c0_shelf
@set c0_shelf true
@act me pointup 1.2 at=shelf+0,0,1.5 &
@cam shelf mid
: 架子上全是等着修的书。有的等了四年，有的等了四百年。
> 它们都比我有耐心。
@cam free
@else
: 最上面那格放着我的失败作品。小周贴了张条：“教训”。
@end

## ch0_door
@if !flag.c0_soak
: 现在走，明早命纸就干裂了。
@else
@act me shiver 1.6 &
: 暖气早停了。我把羽绒服的拉链拉到顶。
> 去年打折买的。袖口沾过浆糊，洗不掉。
@end

## ch0_lampspot
@if !flag.c0_lamp
@set c0_lamp true
@cam lamp near
: 我把大灯关了。修东西只要一盏台灯：光从侧面来，纸上的伤才看得见。
@cam free
@else
: 灯罩上落了只小虫的影子。虫子早不在了，影子大概是个污点。
@end

## ch0_got_gudeng
> 一盏灯，一张桌子，一个不回家的人。
> 从外面看，大概也算一幅画。

## ch0_lift
@if !image.gudeng
@image gudeng
> 我把台灯拉近了些。整间屋子就剩这一圈光。
@end
@music none
@cam desk near
@prop myhand at desk+-.1,.12,.8 model=hand_tweezers rot=180
@prop myhand to desk+.2,.01,1.0 900 arc=.02 &
: 命纸润透了。我用镊子挑起一角，屏住气。
@set c0_ready true
@sfx paper
@prop myhand to desk+.62,.07,1.0 3200 arc=.05 &
@wait 1400
: 一寸。两寸。纸和纸分开的时候，有一声很轻的响。
@prop myhand off
: 底下有字。
@wait 500
> 不该有字的。命纸和画心之间，除了浆糊，一千三百年没进过别的东西。
@wait 400
@cam words near
: “别信诗里写的。去见他们。”
@wait 1600
> 简体字。
? 先查墨色
  > 我把灯压低。墨已经吃进纸里，边上起了细细的裂纹。
  > 这种裂纹做不了假。少说也得一千年。
  @heart jing 1
? 先看是谁在开玩笑
  @cam me mid
  @act me startle at=door &
  我: 小周？
  : 走廊里的声控灯亮了一下，又灭了。没有人。
  @face me desk
  @cam desk near
  > 我把灯压低再看。墨裂了，裂进纸纹里。玩笑开不了一千年。
  @heart hao 1
@set c0_lifted true
> 遇到怪事，先记录。这是规矩。
@cam log near
@prop myhand at desk+-.2,.06,.4 model=hand_pen rot=180
@prop myhand to desk+-.3,.03,.56 500 arc=.02 &
: 我翻开修复日志。日期，品名，病害情况。最后一栏：修复人。
@nameentry
@sfx brush
@prop myhand to desk+-.4,.03,.56 900 arc=.01
@prop myhand off
: {name}。
@wait 500
@cam words near
: 我看看日志，又看看那行字。
> 起笔的角度，横的走势，那个懒得写满的“见”。是我的字。
> 只有一处不像。那行字每个字的最后一笔都按得太重。我没这毛病。
@set c0_signed true
@novel 命纸揭到第三寸，底下露出一行字：“别信诗里写的。去见他们。”是简体字。我查了墨，墨是老的。然后我在修复日志上签了名，{name}，两相对照，那行字就是我的笔迹。我这辈子没有在唐代的纸上写过字，这一点我还是有把握的。
@cam desk near
@wait 400
: 右下角那滴墨不见了。
@fx ink cat .6
@show cat
@cam cat near
@sfx cat
@emote cat …
: 桌子边上蹲着一只猫。黑的，湿漉漉的，爪子底下一步一个墨印。
@wait 700
我: ……你别往画心上踩。
@cam desk wide
@goto cat scroll &
: 它看了我一眼，往画心上踩了过去。
@wait 500
@fx ink scroll
@act cat sit &
: 猫脚落下的地方，白纸陷了下去，像踩进雪里。
@hide cat
@fx ink scroll 1.6
> 职业病是种很可怕的东西。我第一个念头是，得把它捞出来。
@cam me side
@act me reach hold at=scroll &
: 我伸了手。
@fx ink me/R 1.4
@fade paper 1800
@novel 后来有人问我，当时怕不怕。没来得及。一只墨点变的猫走进了我修的画里，我去捞它，手腕先没进去，然后是袖子。最后看见的是那盏台灯。我想，坏了，灯没关。
@cine c0_open
@illus c0_open
@chapter ch1
