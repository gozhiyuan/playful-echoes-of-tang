## jx_start
@music none
@fx snow me+0,2,2 2
@cam x_jx_look wide
@fade clear 1800
@sfx wind
: 雪。上面是雪，下面是雪，中间也是。
> 手机说这里是永州，元和二年冬天。湖南往南，快到广西了。
> 这地方不该有雪。
@act me shiver 1.6 &
@api jxDogs &
: 四面八方都是狗叫。不是看家那种叫法，是没见过世面那种。
@cam free
@goto me x_jx_look face=hut
@cam me side
@act me wave &
我: 有人吗——？
@wait 900
: 没有人答应。连个脚印都没有。
> 门倒是一扇一扇关着，门缝后头有眼睛。
@cam free

## jx_dogs
@set jx_dogs true
@cam x_jx_path wide
@api jxDogs &
: 又叫了一阵。能听出来，嗓子都哑了。
> 后来我查到，那位先生在信里写过这事：[[南方的狗，对着雪叫|x_jx_dogs]]，叫到雪化了才停。
> 是狗没见过雪，还是雪没见过狗，他没说。
@cam free

## jx_granny
@if flag.jx_soup
@cam granny mid
阿婆: 快端去。你站着，它也凉。
@cam free
@else
@set jx_soup true
@goto me granny d=1.5
@cam granny mid
@act granny startle
阿婆|surprise: 别踩！
@act me startle
我: 踩什么？
@act granny scold
阿婆: 天上掉下来的，还不晓得是谁家的。
@cam granny full
@act granny pickup
@cam granny near
@hand granny granny/H stay 1600 &
: 她弯下腰，拈了一点，放进嘴里。
@act granny think 1.4
阿婆: 不咸。
> 原来她以为谁家的盐洒了。
@cam granny~me mid
我: 这叫雪。
阿婆: 我六十八了，没见过。外头一个人也没有，都怕是天漏了。
@look granny river
阿婆: 就一个人不怕。天没亮就下江去了。
我: 谁？
@act granny shake
阿婆: 庙里住的那个官。[[说是官，又不管事|x_jx_sima]]。北边来的，北边人见过这个。
阿婆: 他不冷，我看着都冷。
@goto granny x_jx_stove
@act granny pickup
@prop soup at granny/R model=bowl
@goto granny me d=1
@cam granny~me hands
@pass soup granny me
@fx breath me/R 1
阿婆: 姜汤。跑就洒，慢就凉，起风就站住。
阿婆: 碗是我嫁过来那年的。记着。
@codex x_jx_sima
@image x_jiangtang
@prop soup off
@cam free
@set jx_prints true
@mode x_warm
-> jx_shore
@end

## jx_shore
@set jx_here true
@prop soup at me/L model=bowl
@goto me x_jx_shore face=liu
@cam x_jx_far wide
: 江上什么也没有。看久了，才看出有一条船。
@cam liu back
@wait 900
: 船上什么也没有。看久了，才看出有一个人。
@cam me side
@act me wave 1.4
我: 老丈——！
@wait 900
@cam liu full
: 斗笠没有动。上面的雪有两指厚。
@cam me mid
我: 老丈！给您送汤——！
@cam liu near
@wait 700
柳宗元: 三十五。
@emote me ？
我: 什么三十五？
@pose liu sit
@hold liu none
@prop jx_rod at liu/L model=fishrod
@look liu me
柳宗元: 我三十五。
@act me stumble &
@emote me 汗
柳宗元: 上来吧。踩中间。踩边上，我们就都是老丈了。
@sfx splash 0.3
@wait 450
@goto me x_jx_boat_me+-.77,0,.64,y now face=liu
@fx splash x_jx_boat_me+0,-.2,1.2 1.4
@api jxRock
@cam x_jx_boat wide
@pose me sit
: 船晃了三晃。他斗笠上的雪滑下来半边，掉进江里，没有声音。
@prop soup at me/R model=bowl
@cam liu~me hands
@pass soup me liu
@act liu drink hold=.45 &
@cam liu near
@if flag.jx_heat>=3
@fx breath liu/R 1.4
柳宗元|surprise: ……烫的。
: 他一只手端着，没有喝，先把脸凑到热气里。
@elif flag.jx_heat>=2
@fx breath liu/R .8
柳宗元: 还热着。
: 他有点意外，像是不太信。
@else
柳宗元: 凉了。
我: 路上风大。
柳宗元: 走这么远，凉的也算热的。
@end
@rest liu
@cam liu near
@if flag.jx_dogs
柳宗元: 岸上的狗，还在骂雪？
我: 嗓子都哑了。
柳宗元|smile: 它们有理。少见的东西，先骂了再说。人也一样。
@else
柳宗元: 岸上没有人吧。
我: 一个都没有。
柳宗元|smile: 这里的人头一回见雪。怕它。
@end
@wait 500
柳宗元: 你替我拿一会儿竿。我腾不出手。
@cam liu~me hands
@prop jx_rod to me/R 700 arc=.05
@prop jx_rod off
@hold me fishrod
@set jx_drink true
@cam me near
我: 有鱼吗？
柳宗元: 别动就有。
@set jx_drinking true
@pose liu drink
@mode x_still
-> jx_after

## jx_after
@warp me x_jx_boat_me
@pose me sit
@pose liu sit
@prop soup at liu/R model=bowl
@hold me fishrod
@cam liu~me mid cut
@if flag.jx_fish
@cam me near
: 一条鱼。跟我的手指头差不多长。
@prop fish1 at me/L model=smallfish
@cam me hands
@wait 1100
@cam liu~me hands
@prop fish1 to liu/L 700 arc=.05
@cam liu near
@act liu think 1.4
柳宗元: 它也是从上游下来的。
@prop fish1 to x_jx_wat 800 arc=.5
@sfx splash
@fx splash x_jx_wat .7
@prop fish1 off
柳宗元: 天这么冷，让它回去吧。
> 他说“回去”的时候，看的是北边。
@else
@cam liu near
柳宗元: 走了就走了。
柳宗元: 我来这儿两年，也没钓着过什么。
@look liu x_jx_north
> 他说话的时候，看的是北边。
@end
@cam x_jx_north~liu mid
我: 您在等什么人？
@wait 900
柳宗元: 这条江往北走。
@cam liu near
柳宗元: 今年，[[我母亲的船|x_jx_mother]]从这里走的。回长安，下葬。
@wait 800
柳宗元: 我有罪，不许离开永州。送到这儿，水接过去了。
@emote me …
@cam x_jx_far wide
@wait 1600
: 雪下到江里，就没有了。下了一天，江还是那么高。
? 陪他坐着，什么也不说
  @set x_jx_sit 'quiet'
  @heart jing 1
  @cam x_jx_far back
  @look me x_jx_north
  @wait 2600
  : 我们一起看着北边。北边也是白的。
  @wait 1400
  柳宗元: 汤里姜放多了。
  @cam liu near
  @act liu wipe &
  : 他用袖子擦了擦脸。姜是放多了。
? “那碗汤，分她一口吧。”
  @set x_jx_sit 'pour'
  @heart qing 1
  我: 汤还有。分她一口吧。
  @look liu me
  @wait 700
  @cam liu side
  @hand liu x_jx_wat+0,.35,1.5,y stay
  @sfx pour
  @fx breath x_jx_wat 1.4
  : 他把剩下的半碗，慢慢倒进江里。水面上冒了一小团白气，往北漂了一点，散了。
  @hand liu none
  @cam liu near
  柳宗元: 她怕冷。来这里，没赶上过雪。
@codex x_jx_mother
@cam liu near
@act liu cough
柳宗元: 有笔吗？
我: ……没有。
柳宗元: 那你替我记着。冻成这样，也写不成字。
@cam x_jx_far wide
@act liu recite 3 &
@music studio
柳宗元: 千山鸟飞绝——
@sfx crow
@cam x_crowpine near
@act me point
我: 那棵松上有一只。
@cam liu near
@wait 600
柳宗元: 它不算。它是冻住了，不是不飞。
@set jx_crowfly true
@cam x_crowpine near
@wait 1200
: 乌鸦听见了似的，掉下一团雪，飞了。
柳宗元|smile: 你看。绝了。
@cam x_jx_look2 wide
柳宗元: 万径人踪灭——
@cam me near
> 我回头看岸上。从阿婆的门口到江边，一行脚印，清清楚楚，是我的。
@act me point
我: 先生，那边有。
@wait 700
@cam liu near
柳宗元: 看见了。
? “写上吧。就写有个人来过。”
  @set x_jx_word 'write'
  @heart qing 1
  我: 写上吧。就写今天有个人来过。
  @look liu me
  柳宗元: 写了，就有人要问，是谁。
  柳宗元: 问到了，就有人记在本子上：某年某月，与罪人同船。
  @act liu shake
  柳宗元: 你往后还要走路的。
? “那就写没有人。”
  @set x_jx_word 'none'
  @heart jing 1
  我: 那就写没有人。这样干净。
  @act liu think 1.4
  柳宗元: 你倒不争。
  我: 我修书的。书里没有的人，我见得多了。
  @look liu me
  柳宗元: 没写，不是没有。
@set jx_bury true
@cam x_jx_look2 wide
: 雪下大了。脚印从那一头开始，一个一个，慢慢平了。
柳宗元: 这行字，雪替你收着。
@wait 800
@unpaint 5200
@cam x_jx_look2 wide
@wait 3400
@paint x_jx_boat 5 1800
@cam x_jx_high wide
柳宗元: 千山鸟飞绝，万径人踪灭。
@cam x_jx_far wide
柳宗元: 孤舟蓑笠翁，独钓寒江雪。
@wait 1600
@poem x_jiangxue
@cam me near
> 船上明明是两个人。他写了一个。
> [[千，万，孤，独|x_jx_touch]]。四句的头一个字，我在心里念了一遍。
? 告诉他
  @set x_jx_head 'told'
  我: 先生，四句的头一个字，连起来是“千万孤独”。
  @cam liu near
  @wait 1200
  @emote liu …
  柳宗元: ……我没留神。
  @wait 800
  柳宗元: 也可能是它自己站到前头去的。
? 不告诉他
  @set x_jx_head 'kept'
  @cam liu~me back
  @wait 900
  : 我没有说。他自己写的，他要么知道，要么不必知道。
@cam liu near
我: 那“翁”呢？您才三十五。
@look liu me
柳宗元: 雪落在头上，就是翁。
@act liu nod
@image x_guzhou
柳宗元|smile: 回去吧。趁还认得出岸。
@fade paper 1400
@set jx_end true
@pose me idle
@player x_jx_look
@paintall 10
@prop soup off
@hold me none
@time dusk
@goto me granny d=1.5 now
@cam granny~me mid cut
@wait 600
@fade clear 1400
阿婆: 喝了没有？
我: 喝了。
阿婆: 碗呢？
@wait 700
@act me startle
@emote me ！
> 碗在船上。
我: ……我回去拿。
@act granny shake
阿婆: 不要你拿。
@look granny river
@cam granny near
阿婆|smile: 谁喝的谁还。他得自己上岸来，敲我的门。
@wait 900
@act granny nod
@emote me …
@cam x_jx_path wide
> 我忽然觉得，这个从没见过雪的老太太，什么都见过。
@image x_jiaoyin
@codex x_jx_yan
@codex x_jx_year
@if flag.x_jx_word=='write'
@novel 我在永州的江边送过一碗姜汤。那天全城的狗都在骂雪，人都躲在门后头，只有一个人在江上钓鱼。他说他三十五岁，斗笠上的雪有两指厚。我请他把我的脚印写进诗里，他说写了就有人要问是谁，问到了，就有人记在本子上。于是他写：万径人踪灭。后来一千多年，人人都夸那句诗干净。没有人知道，那是一个人替另一个人把门带上了。
@else
@novel 我在永州的江边送过一碗姜汤。那天全城的狗都在骂雪，人都躲在门后头，只有一个人在江上钓鱼。他说他三十五岁，斗笠上的雪有两指厚。念到“万径人踪灭”的时候，我的脚印还好好地印在岸上，从阿婆的门口一直到江边。我说那就写没有人。他想了想，说：没写，不是没有。这句他没有写进诗里，我替他记在这儿。
@end
@if flag.x_jx_sit=='pour'
@novel 他母亲的船是那一年从这条江上走的，他送到江边，就不能再送了。那碗汤他喝了一半，另一半倒进了江里。江水往北，热气也往北，走了大概一丈远。我想，有些信是只能寄一丈远的。
@else
@novel 他母亲的船是那一年从这条江上走的，他送到江边，就不能再送了。我们并排坐着，看着北边，谁也没有说话。后来他说姜放多了，拿袖子擦了擦脸。我修了十年书，那是我见过的最短的一篇祭文。
@end
@fade black 1200
@pose me idle
@time dawn
@set jx_morning true
@hide granny
@hide me
@pose liu idle
@warp liu x_jx_door
@fade clear 1600
@cam x_jx_door wide
: 第二天早上，雪停了。
@weather none
@wait 700
@prop soup2 at liu/L model=bowl
@cam x_jx_door near
@act liu knock
@wait 900
@act liu knock 1.2
: 有人在敲阿婆的门。身后一行脚印，从江边一直到这里。
> 这一行，诗里也没有。
@novel 第二天早上雪停了，江边到阿婆门口多了一行脚印，不是我的。万径人踪灭，说的是前一天。
@wait 1200
@set x_jiangxue_done true
@fade paper 1800
@show me
@leave

## jx_liu
@cam liu mid
柳宗元: 坐稳。
@cam free
