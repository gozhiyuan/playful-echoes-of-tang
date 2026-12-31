// 序章 留白（V2）—— 2026，西安，腊月夜里。短：润纸 → 电话、外婆的书 → 揭命纸 → 落款 → 猫
// flags 沿用 V1：c0_soak c0_phone c0_heard c0_book c0_window c0_shelf c0_lamp c0_ready c0_lifted c0_signed；意象 gudeng

## ch0_start
@peel off
@music studio
@cam start wide
: 西安，腊月，夜里十一点四十。整栋楼只剩这一盏灯。
@cam desk near
> 桌上一卷唐朝的手卷。专家说，是货真价实的、一千三百年的空白。
@if again
  > 我头一次见它。手却已经伸过去了，像回自己家开灯。
@end
@player start
@cam free
@novel 那年冬天我三十出头，在西安修古书。修书这一行，手要稳，话要少，最好也别太好奇。前两样我还行。送来的那卷东西长三尺七寸，纸是唐代的纸，上面什么也没画。别人都替它可惜，我倒觉得省事：空白的东西，至少不会补错。

## ch0_desk
@if flag.c0_signed
  : 纸上那行字还在。
@elif !flag.c0_soak
  @goto me desk_me
  @cam desk hands
  : 背后那层[[命纸|a_mingzhi]]朽了。得先润透，揭了它，画才救得回来。
  @prop pb at me/R model=brush
  @hand me desk_on rub=.2 stay &
  @sfx brush
  > 画上什么也没有，只有右下角一滴墨。指甲盖大，像没干透。
  @set c0_soak
  @sfx phone
  -> ch0_phone
@else
  -> ch0_lift
@end

## ch0_phone
@if flag.c0_phone
  -> ch0_rec
@end
@set c0_phone
@if flag.c0_soak
  // 手上正忙：一边刷一边听。屏幕先亮，胳膊肘压下去，才接通
  @api phone on
  @cam desk ear
  @wait 500
  @hand me phone_on+-.02,.09,-.2 R 1100 &
  @wait 550
  @sfx tap
  : 腾不出手。我拿胳膊肘按了免提。
@end
@cam me near
@hand me desk_on rub=.2 stay &
小周: 还没走？门卫大爷问我，三楼那盏灯是不是忘关了。
小周: 我说那不是灯，那是我们科室的人。
? 闷着命纸呢，走不开。
  小周: 你对纸比对我好。纸又不会给你带饺子。
? 你先替我关了吧。
  小周: 关你还是关灯？
小周: 饺子放门卫那儿了。上回说改天一起吃，都改到腊月了。
@hand me none
@prop pb off
// 灯自己闪一下：想弄明白的，去碰台灯
@if !flag.c0_blink
  @cam inkdrop near
  @api lamp off
  @sfx tap
  @wait 500
  @api drop blink
  @api lamp on
  @bark me 灯闪了一下。那滴墨……刚才是不是眨眼了？
@end
@cam free
@bark 小周 对了，小学背《静夜思》那段录音还在吧？老师想要。

// 再点一次手机：录音
## ch0_rec
@if flag.c0_heard
  : 录音停在第十几秒。剩下的，留着。
@else
  @prop ph at me/R model=phone
  : 录音还躺在手机里。三十几个孩子，一分零七秒。
  ? 点开听两秒。
    @sfx kids_a
    孩子们: 床——前——明——月——光——
    > 有一个孩子总比别人慢半拍，喊得最响。
    > 我按了暂停。不知道为什么，没舍得一次听完。
    @set c0_heard
  ? 明天再发。
    > 手机还剩百分之八十七，够用。
  @prop ph off
@end
@cam free

## ch0_book
@if flag.c0_book
  : “诗是有人在场的证据。”钢笔水有些褪色了。
  -> ch0_idle
@end
@set c0_book
@cam book near
: [[《唐诗三百首》|d_sanbaishou]]，书脊用胶布粘过四回。外婆的。她在村里教了一辈子小学。
: 扉页有她的钢笔字：“诗是有人在场的证据。”
? 谁在场？
  @heart qi 1
  > 小时候我问过她。她说，写诗的人呗。
  > 想了想又说，也不一定只有他一个。
? 把书角压平。
  @heart qing 1
  > 我拿骨刀慢慢抿平，和小时候替她抿作业本一样。
@cam free
@novel 我手边常年放着外婆那本《唐诗三百首》。她走了以后，别的东西亲戚们分了，没人要这个。扉页上她写过一句话：诗是有人在场的证据。我修了十年古书，见过各种各样的题跋，有皇帝的，有大收藏家的，都没有这一句让我想得久。

## ch0_window
@if !flag.c0_window
  @set c0_window
  @cam window wide
  : 雪下得很大，把停车场、垃圾桶和三辆共享单车都盖成了一样的白。
  > 也只有这种时候，看不出是哪一年。
@else
  : 窗台上有一行猫脚印，走到玻璃跟前，没了。
  > 这可是三楼。
@end
@cam free

## ch0_shelf
@if !flag.c0_shelf
  @set c0_shelf
  : 架子上全是等着修的书。有的等了四年，有的等了四百年。
  > 它们都比我有耐心。
  : 最里头还推着一样东西，不像书。
@else
  : 最上面那格放着我的失败作品。小周贴了张条：“教训”。
  @if !flag.c0_hu
    @set c0_hu
    @act me take at=shelf
    @prop cs at shelf+.02,1.14,.36 model=cshu rot=180
    @hand me cs LR r=.08 stay
    @cam shelf hands
    : 旁边一只碎酒壶，青黄釉，长沙窑的。隔壁组寄放的，拼了三年，还缺一片。
    @cam shelf pot
    @prop cs at shelf+.02,1.14,.36 model=cshu rot=115
    @hand me none
    @hand me shelf+.02,1.05,.36 R r=.05 stay
    @sfx tap
    : 肚子上写着字，转到缺口，断了：“君生我未生，我生——”
    @prop cs to shelf+.02,1.14,.55 500
    @hand me none
    @prop cs off
    @cam me near
    > 不归我管。我把它往里推了推。
  @end
@end

## ch0_door
@if !flag.c0_soak
  : 现在走，明早命纸就干裂了。
@else
  : 走廊里黑着。我跺了一下脚，声控灯亮了，照着一条空走廊。
@end

## ch0_lampspot
@if !flag.c0_lamp
  @set c0_lamp
  @image gudeng
  : 修东西只要一盏台灯。光从侧面来，纸上的伤才看得见。
  > 一盏灯，一张桌子，一个不回家的人。从外面看，大概也算一幅画。
@elif !flag.c0_blink
  : 灯罩有点烫手。
@else
  : 灯罩有点烫手。那滴墨乖乖地黑着。
@end
@if !flag.c0_blink
  ? 关一下灯，歇歇眼。
    @set c0_blink
    @cam lamp hands
    @goto me lamp face=lamp_on
    @hand me lamp_on 900 stay
    @api lamp off
    @sfx tap
    @cam inkdrop near
    @wait 1200
    : 窗外的雪有一点光。纸是灰的，角上那滴墨是黑的。
    @api drop blink
    : 它眨了一下眼。
    @sfx tap
    @api lamp on
    : 我把灯打开。一滴墨。
    > 十一点多了。人到这个点，看什么都像在看我。
  ? 让它亮着。
    : 走的时候记得关。
@else
  ? 再关一次。
    @cam lamp hands
    @goto me lamp face=lamp_on
    @hand me lamp_on 900 stay
    @api lamp off
    @sfx tap
    @cam inkdrop near
    @wait 1600
    : 等了半天。它不肯了。
    @sfx tap
    @api lamp on
  ? 算了。
@end
@cam free

## ch0_idle
@cam free

## ch0_lift
@music none
@goto me desk_me
@cam desk hands
: 我用镊子挑起命纸的一角，屏住气。
@mode jiezhi
@set c0_ready
@if result=='frayed'
  @set c0_fray
  : 手快了，边上扯毛了一小块。日志上得写我的名字。
@end
@plate c0_lift
: “别信诗里写的。去见他们。”
> 简体字。
? 先查墨色。
  @heart jing 1
  > 墨吃进纸里，边上起了细裂纹。这个做不了假，少说一千年。
? 先看是谁在开玩笑。
  @heart hao 1
  我: 小周？
  > 没有人。墨都裂进纸纹里了。玩笑开不了一千年。
? 顺着这行字，再往下揭。 {if again}
  @heart qi 1
  @road c0_more
  : 揭不动了。底下的纸贴得很牢，像有人从那一面按着。
  > 不急。我心里冒出来的是这两个字，说不上为什么。
@if !image.gudeng
  @image gudeng
@end
@set c0_lifted
@act me write 2 &
: 遇到怪事，先记录。修复日志，最后一栏：修复人。
@nameentry
@sfx brush
> 两相一看，那行字是我的字。只有每个字的最后一笔，按得太重。
@set c0_signed
@road c0_sign
@novel 命纸揭到第三寸，底下露出一行字：“别信诗里写的。去见他们。”是简体字。我查了墨，墨是老的。然后我在修复日志上签了名，{name}，两相对照，那行字就是我的笔迹。我这辈子没有在唐代的纸上写过字，这一点我还是有把握的。
@if flag.c0_fray
  @novel 日志上还有一行：揭命纸时手快，边上扯毛一小块。底下也得签名。修书的人弄坏了东西，自己写自己。
@end
@if flag.c0_blink
  > 关灯那会儿，那滴墨眨过眼。我当是自己困了。
@end
@fx ink cat .6
@show cat
@sfx cat
@cam cat near
: 那滴墨不见了。桌上蹲着一只猫，湿漉漉的，一步一个墨印。
我: ……你别往画心上踩。
@cam desk low hold
@goto cat inkdrop+-.6,0,0 speed=.5 &
@plate c0_cat
: 它看了我一眼，踩了过去。白纸陷下去，像踩进雪里。
@hide cat 700
@cam desk over
> 职业病。我第一个念头是，得把它捞出来。
@fade paper 1200
@novel 后来有人问我，当时怕不怕。没来得及。一只墨点变的猫走进了我修的画里，我去捞它，手腕先没进去，然后是袖子。最后看见的是那盏台灯。我想，坏了，灯没关。
@cine c0_open
@illus c0_open
@chapter ch1
