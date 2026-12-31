// 第一章 银河（V2 长卷 lushan）—— 庐山，开元十三年秋（725）与至德元载冬（756）
// 默认层 725。756 这一层只到“还没有答案”的那几天：他没答应，也没拒绝。后面的事一个字不说。
// 756 的他绝不能看见玩家：只许偷听、留痕迹（ch6 说石门以后十四年没见）。
// 教学次序：走（跟猫）→ 说话、喝茶（上色）→ 入神（松、桥）→ 见他 → 揭 → 时辰、留 → 作诗 → 疑（玩法 yinhe）→ 说不说
// 进度 flag：c1_cat c1_granny c1_bridge c1_met c1_shoe met_libai c1_stuck c1_free c1_dusk c1_night c1_yong c1_dawn
// 场上谁在（756）：c1_sc = v1 | v2 | sweep | v3 | echo | none
// 给后章：told_yong(yes/hint/no) leave_ch1(pine/shoe/cup) told_line granny_letter c1_jacket c1_iou c1_shoes c1_second c1_sit verse_ch1

## ch1_start
@peel off
@music lushan
@cam start wide
@sfx water
: 先听见的是水声。水声底下，好像有个人在骂谁。
@goto cat cat1 now face=me
@cam cat mid
@sfx cat
@set c1_cat 1
@cam free
@bark me 山是墨的，树是墨的。猫本来就黑，在这儿最不吃亏。
@novel 我掉在一条溪边。山、树、石头都只有墨线，还没有人上色。我修过那么多褪了色的画，头一次站在褪色的那一边。猫在前面走，走得很熟，像回自己家。我没有别的主意，就跟着它。

## ch1_cat1
@set c1_cat 2
@act me reach 1.2 at=cat &
@goto cat cat2 run &
@sfx cat
: 捞了个空。
@bark me 我只是出来捞猫的。捞着就回去。

## ch1_cat2
@set c1_cat 3
@goto cat cat3 run &
@emote me 汗
@bark me 不是我捞它。是它遛我。

## ch1_cat
@sfx cat
@if era==756
  : 墨团站在雪里，四只脚轮流抬。它不喜欢这一层。
@elif flag.c1_dusk
  : 它卧在石头最热的那一块上，不打算让。
@elif flag.met_libai
  : 它在水边等鱼。鱼在水里等它走。
@else
  @bark - 它绕着我的腿走了一圈，确认是我，又走开了。
@end

## ch1_stream
@if !flag.c1_stream
  @set c1_stream
  @act me crouch 1.6 &
  @sfx water
  : 我掬了一捧。只有手是手的颜色。水是几根线，从指头缝里漏下去，凉的。
  > 纸上的水，不该有石头味。
@else
  @bark - 水里照得见我：羽绒服，黑眼圈，头发里一片雪还没化完。
@end

// ───────── 一、咸茶 ─────────

## ch1_granny
@if !flag.c1_granny
  -> ch1_tea
@elif flag.c1_dawn
  阿婆: 走吧走吧。壶里还有，我不留你。
@elif flag.c1_free && !flag.granny_letter
  -> ch1_letter
@elif flag.granny_letter && !flag.c1_letter_c
  @set c1_letter_c
  阿婆: 信我揣着呢。樵夫后天下山，船上人再往北带。
  我: 这么走，要走多久？
  阿婆: 快的话，明年。
  阿婆|smile: 十年都等了，还差它走这几步？
@elif flag.met_libai && !flag.c1_egg
  @set c1_egg
  阿婆: 见着那个疯子了？他吃东西了没有？
  我: 他光顾着跟瀑布吵架。
  @act granny give 1.4 at=me &
  : 她往我怀里塞了两个熟鸡蛋。
  阿婆: 你一个，他一个。别叫他两个都吃了。
  @item egg 2
@elif !flag.c1_tea_b
  -> ch1_tea_b
@elif flag.c1_met && !flag.c1_tea_c
  -> ch1_tea_c
@else
  @bark granny 茶在壶里，自己倒。我眼睛看着鸡呢。
@end

## ch1_tea
@set c1_cat 4
@cam granny mid
@face granny me
阿婆: 客人，站着不累啊？喝茶。
@goto me granny d=1.2
@cam granny~me near
我: 您这儿……怎么都没有颜色？
阿婆: 雾大。庐山嘛。
@prop bowl at granny/R model=bowl
@act granny give 1.4 at=me &
@prop bowl to me/R 420 arc=.05
@pose me hold
: 有姜，有葱，有[[盐|a_tea]]。第四样浮上来看了我一眼，又沉下去了。
@act me drink 2 &
@paintall 4200
@wait 300
@prop bowl off
@pose me idle
@cam start wide
: 那口热的走到肚子里，山就绿了。
@image xiancha
@cam falls_look wide
@sfx water
: 最上头挂下来一道白的。底下有个人影，指着它跳脚。
@cam granny near
阿婆: 你看，雾散了。都是没喝茶闹的。
阿婆: 那个后生，跟瀑布吵了三天了。赊我三壶酒，拿诗还的。
@act granny point 1.6 at=iou &
阿婆: 贴墙上了。我不识字，你看看写得好不好？
@cam iou near
: “欠酒三壶。来日还以[[金樽|d_jinzun]]。李白。”
@music none
@wait 700
> 我修过一千年里别人抄他、刻他的书。他自己的字，在这儿堵窟窿。
@music lushan
@cam granny~me near
? 写得真好。
  阿婆: 那就值三壶。
? 阿婆，这是张欠条。
  阿婆|laugh: 我就说嘛！写诗的人，哪有写得这么短的。
@prop jug at granny/R model=gourd
@prop jug to me/R 320 arc=.04
阿婆: 你再给他带一壶。就说再不给钱，我上去拿他的剑。
@item wine 1
@image hujiu
@prop jug off
@set c1_granny
@cam free
@bark granny 崖边有棵歪脖子松。好好看它一眼，桥才肯出来。
@novel 山腰有个茶寮，卖茶的阿婆请我喝了一碗放盐和葱的茶。咽下去，山就有了颜色。墙上糊着张纸，她说是个后生拿来抵酒账的诗。我凑过去看，是一张欠条，落款两个字：李白。风从纸后面吹过来，把那两个字吹得一鼓一鼓的。我站在那儿看，阿婆以为我在算账。

// 再问一句才有：她也有话要问
## ch1_tea_b
阿婆: 还有什么要问的？
? 就问问，您贵姓？
  @set c1_tea_b
  @cam granny~me near
  阿婆: 叫阿婆就行。山里就我一个阿婆。
  @hand granny me/L 1400 &
  阿婆: 你这身衣裳，塞了多少只鸭子？
  我: ……标签上说，九成是鸭子。
  阿婆|smile: 我说呢。暖和，就是走路沙沙响，打不着猎。
? 没了。我上去看看。
  @bark granny 去吧。看着脚底下。
@cam free

// 再问：打哪儿来
## ch1_tea_c
@set c1_tea_c
阿婆: 还没问你，打哪儿来？
我: 西安。
阿婆: 没听过。远不远？
? 挺远的。
  @heart jing 1
  阿婆: 那再喝一碗。
? 睡一觉就到。
  @heart qi 1
  阿婆: 那不远。明天还来。

## ch1_iou
@if !flag.c1_granny
  @bark - 墙上破了个洞，拿张纸糊着，风一吹就鼓起来。
@elif !flag.c1_iou
  @set c1_iou
  : 墨迹飞得要从纸上跑掉。欠条边上沾着饭粒。阿婆是拿米汤贴的。
  > 米汤其实不错，好揭，不伤纸。我忍住了。
  ? 把翘起的角抿平
    @act me reach 1.4 at=iou &
    @heart jing 1
    > 上不了博物馆，就让它再多挡一年风吧。
  ? 不动它
    @heart qi 1
    > 它现在是一块补丁。让它先挡着风。
@else
  @bark me “来日还以金樽。”金樽。口气不小。
@end

// ───────── 二、樵夫和桥：学会“看” ─────────

## ch1_wood
@if !flag.c1_wood && !flag.c1_granny
  // 没去过茶寮：山还没上色，酒也没拿，先劝回去
  樵夫: 你从底下上来的？没在阿婆那儿喝一口？
  樵夫: 喝了再来。空着肚子，看山都是白的。
@elif !flag.c1_wood && flag.c1_bridge
  -> ch1_wood_after
@elif !flag.c1_wood
  -> ch1_wood_first
@elif !flag.c1_bridge && image.gusong
  樵夫: 你看过它了？再看一眼。它认得你。
  @cam pine wide
  -> ch1_got_gusong
@elif !flag.c1_bridge
  樵夫: 别拿眼睛扫。站住，看那棵松。
  樵夫: 看到它也看你，就行了。
@elif flag.c1_free && !flag.c1_wood_b
  @set c1_wood_b
  @goto me woodcutter d=1.3
  @cam woodcutter~me near
  @act woodcutter point 1.6 at=spot &
  @look me spot
  @wait 500
  樵夫: 瀑布边上那块空地，看见没有？背风，朝阳。
  樵夫: 我早想在那儿盖个草棚。一直没工夫。
  @look me none
  @hand woodcutter woodcutter/R L rub=.05 1800 &
  我: 后来呢？
  樵夫: 什么后来？我现在就没工夫。
  @cam woodcutter near
  @look woodcutter deer_look
  @wait 500
  樵夫: 你见过白鹿没有？我见过一回，下雪天。那天我没带斧子。
  @look woodcutter woodcutter/R
  @wait 600
  樵夫: 后来天天带斧子，就再没见过。
  @look woodcutter none
  @cam free
@elif image.bailu
  @face woodcutter me
  @cam woodcutter~me near
  樵夫: 你见着了？……它胖了没有？
  我: 挺好的。
  @goto woodcutter me d=.75
  @hand woodcutter woodcutter/H L 1800 &
  @wait 350
  樵夫|smile: 那就行。别跟人说在哪儿。
  @goto woodcutter wood &
  @cam free
@else
  @look woodcutter woodcutter/F
  @wait 450
  @look woodcutter woodcutter/R
  @wait 450
  @look woodcutter woodcutter+0,6,2
  @wait 350
  樵夫: 走路看脚，砍柴看手，过日子看天。没了，我就会这三句。
@end

## ch1_wood_first
@set c1_wood
@face woodcutter me
@cam woodcutter~me near
樵夫: 别往前了，前头是涧。
我: 桥呢？
@act woodcutter point 1.8 at=gully &
樵夫|surprise: 桥就在——……昨天还在的。
我: 昨天你走过？
@act woodcutter think 1.6 &
樵夫: 走过啊。你这么一问，我倒想不起来了。
> 纸上这一段缺了。连记得它的人，也跟着缺一块。
樵夫: 我爹说过，山里的东西，没人好好看它，它就懒得待着。
@cam free

// 先看了松、桥已经在了，才来找他说话
## ch1_wood_after
@set c1_wood
@face woodcutter me
@cam woodcutter~me near
我: 刚才这儿没有桥。
樵夫: 一直有。我昨天还走过。
我: 昨天？
@act woodcutter think 1.6 &
樵夫: ……你这么一问，我倒想不起来了。
樵夫: 我爹说过，山里的东西，没人好好看它，它就懒得待着。
@cam free

## ch1_got_gusong
: 它歪得很有道理。风从左边来了几百年，它就往右让了几百年。
@cam gully wide
@set c1_bridge
@sfx paint
@wait 2200
@cam free
@bark - 白的地方洇出颜色来。先是木头，再是青苔，最后是对岸。
@bark 樵夫 看！我就说昨天还在嘛。
@novel 涧上没有桥，只有一片白绢，像画到这儿忘了。阿婆叫我站住，把那棵歪松好好看一眼。我就看。看它的疙瘩，看它往哪边让，看着看着，它的根就伸了出去，根底下搭着一座独木桥。

## ch1_pine
@if image.gusong && !flag.c1_bridge
  -> ch1_got_gusong
@elif !image.gusong
  @bark me 太近了，只看得见树皮。退两步，看整棵。
@elif !flag.c1_pine_a
  @set c1_pine_a
  : 树皮上刻着一道一道的杠，像小孩量身高。最高那道，才到我腰。
  @bark - 底下一条根从石头里爬出来，搭着一根倒了多年的老木头。
@else
  @bark - 最高那道杠，才到我腰。
@end

## ch1_seedling
@goto me seedling
@face me seedling+0,0,.9
@cam seedling near
: 老松脚底下冒出几棵小的，一掌高，挤在一起晒太阳。
@if flag.leave_ch1
  : 少了哪一棵，看不出来。
@elif flag.c1_has_pine
  : 我怀里已经有一棵了。
@else
  ? 连土挖一棵，带上
    @set c1_has_pine
    @hand me seedling+0,0,.76 h=.08 stay &
    @wait 700
    @sfx dig
    : 我拿地铁卡挖的。边口正好。
    @hand me none
    > 种哪儿，还没想好。
  ? 不挖。它们挤着挺好。
    @heart jing 1
    : 一只蚂蚁从这棵走到那棵，中间歇了一回。
@end
@cam free

## ch1_pine7
: 三十一年，它又往右让了一点。
@if !flag.c1_pine_b
  @set c1_pine_b
  : 树皮上的杠多了七八道。最高的，到我眉毛了。
  > 后来长大了。那就好。
@else
  : 雪压着它。它不着急。
@end

## ch1_got_bailu
@road c1_deer
@codex a_bailu
: 雪地里有两个黑点。黑点眨了一下。
@wait 900
: 然后才看出耳朵，脖子，背。白的，站在白的里头。
> 它一直在那儿。画它的人大概想，这样省墨。
@goto me me+0,0,-.8 &
: 它低头接着找草。我退着走，踩自己来时的脚印。

## ch1_gully7
: 独木桥上积了一尺雪。只有一行小蹄印，两瓣的。

// ───────── 三、瀑布底下的人 ─────────

## ch1_libai
@if !flag.c1_met
  -> ch1_meet
@elif !flag.c1_shoe
  @bark libai 鞋！往左，再往左！快，它要下山了！
@elif !flag.met_libai
  -> ch1_name
@elif flag.c1_qiao && !memo.c1_snowhair
  @bark libai 你蹲那儿看什么呢？一只鞋，又不会长脚。
@elif flag.c1_xie && !memo.c1_snowhair
  @bark libai 鞋在那块大石头上。我够不着，懒得够。
@elif !flag.c1_stuck
  -> ch1_lines
@elif !flag.c1_dusk
  -> ch1_roam
@elif !flag.c1_night
  -> ch1_ledge
@else
  李白: 走吧，天要亮了。
@end

// 走到看得见整挂瀑布的地方，他先喊人。远远一个小人，背对着
## ch1_hail
@cam platform wide
@act libai scold 2 at=falls_look &
李白: 后头有没有喘气的？过来评评理！
@goto me libai+.6,0,1.6 now
-> ch1_meet

## ch1_meet
@cam libai~me mid
: 有个人背对着我，站在水雾里，头发还在滴水。
@act libai scold 2 at=falls_look &
李白: 你再说一遍！
: 瀑布又说了一遍。
@goto me libai d=1.3
@emote libai ！
@face libai me
@cam libai near
李白|surprise: 你是人？
? 应该是。
  @heart jing 1
? 今天早上还是。
  @heart qi 1
李白: 那正好。四句诗，它三天都不肯给全！
@cam libai close
> 课本上那张画像，画的是个喝多了的中年人。没人告诉我他年轻过。
@prop jug at me/R model=gourd
@cam me~libai hands
@prop jug to libai/R 300 arc=.04
@item wine -1
我: 阿婆给你的。她说再不给钱，就上来拿你的剑。
@cam libai near
@act libai laugh 1.8 &
李白|laugh: 好人！剑上回就拿过了。切了一回瓜，嫌沉。
@prop jug off
@bond libai 1
@set c1_met
@cam libai mid
@face libai falls_look
@act libai scold 1.6 at=falls_look &
李白: 你看看人家！来了还带酒！你呢？
@prop shoe at libai+.3,.1,0 model=shoe
@prop shoe to shoe_w 900 arc=1.3
@sfx splash
@fx splash shoe_w
@emote libai ！
: 他抬脚去踢瀑布。鞋先到了。
李白|surprise: 哎！我的鞋！贵客，劳驾！我手里有酒，腾不出来。
@cam free

## ch1_shoe
@goto me shoe_near face=shoe_w
@cam shoe_w near
@act me reach 1.2 at=shoe_w &
@prop shoe to shoe_w+.7,0,0 700 arc=0
@sfx splash
: 差一根指头。水把它往外推了半尺。
? 趴下去，再够一回
  @heart hao 1
  @act me crouch 1.4 &
  @prop shoe to me/R 420 arc=.1
  @fx splash shoe_w
  : 捞上来了。袖子湿到胳膊肘。
? 等它自己转回来
  @heart jing 1
  @wait 1200
  @prop shoe to shoe_w 900 arc=0
  @prop shoe to me/R 320 arc=.1
  : 它转了一圈，自己回来了。水比人讲理。
@set c1_shoe
@image shixie
@cam free
@bark me 底子快磨穿了，透得过光。

## ch1_name
@goto me libai d=1.1
@cam libai~me near
@prop shoe to libai/R 300 arc=.05
李白|laugh: 救命之恩！这鞋跟了我三千里。
@prop shoe to slab 500 arc=.5
@act libai throw &
李白: 救过鞋，就是朋友了。朋友得有个名字。
@hand libai me/L 1400 &
李白|surprise: 这是什么皮子？雨打不透的？
@cam me near
@act me think 1.6 &
我: 假……假的吧。
李白: 贾？
我: 我是说，这一切，纯属——
@cam libai near
@act libai clap 1.6 &
李白|laugh: 贾淳！好名字！
? 不是，我叫{name}。 {if name!='贾淳'}
  : 瀑布正好轰地一声。
  李白|surprise: 什么？
  我: 我叫——
  李白|smile: 贾淳嘛，听见了！淳，酒味厚也。你爹会起名字。
? ……你怎么知道的？ {if name=='贾淳'}
  : 瀑布正好轰地一声。
  李白|surprise: 什么？
  我: 我本来就叫——
  李白|smile: 贾淳嘛，听见了！淳，酒味厚也。你爹会起名字。
  > 我爸确实会起名字。
? ……对。贾淳。
  李白|smile: 淳，酒味厚也。这名字该配一壶好酒，可惜你带的是阿婆的。
? 那你呢？（明知故问）
  李白: 李白。[[蜀中来的|d_chushu]]，要去天下。
  : 他说得很随便，说完偷偷看我一眼。
  我: 哦。
  李白: ……你就“哦”？
  我: 我该说什么？
  李白|laugh: 说久仰！不要紧，过几年再说也行。
@bond libai 2
@set met_libai
@quote 李白: 贾淳！好名字！
@if name=='贾淳'
  @novel 瀑布底下坐着一个湿淋淋的年轻人，正在跟水吵架。他喝了我带的酒，问我叫什么。我当时正看着自己的羽绒服，说了句假的吧，纯属——后半句他没让我说完，拍着手喊贾淳，好名字。我确实叫贾淳，身份证上就是。他听错了，可是蒙对了。瀑布太响，这件事我一直没有说清楚。
@else
  @novel 瀑布底下坐着一个湿淋淋的年轻人，正在跟水吵架。他喝了我带的酒，问我叫什么。我当时正看着自己的羽绒服，说了句假的吧，纯属——后半句他没让我说完。从那以后，唐朝人就管我叫贾淳。我有名字的，我叫{name}。可瀑布太响了。
@end
-> ch1_xie

## ch1_got_ziyan
@codex a_xianglu
: 太阳照在峰顶，水汽往上走。起初是白的。
: 盯久了，边上透出一点紫，像旧绢底子返出来的颜色。

## ch1_got_feiliu
: 它没有“挂”着。它在掉。每一滴都是头朝下。
: 看久了，是山在往上飞。

## ch1_lines
@if !image.ziyan || !image.feiliu
  @if !flag.c1_nag
    @set c1_nag
    李白: 看完了？没看完。你眼睛里还是空的。
    @if !image.ziyan
      李白: 香炉峰在那边，顶上冒烟的那座。站定了，慢慢看。
    @else
      李白: 就剩这水了。抬头，别眨眼。
    @end
  @else
    李白: 还没看着？
    ? 你陪我看。
      李白: 早说嘛！我还当你们远方人看山要清静。
      @goto libai me d=.8 run
      : 他光着一只脚跑过来，扳住我的脑袋。
      @if !image.ziyan
        @cam censer_look wide
        李白: 那儿！
        @image ziyan
        @call ch1_got_ziyan
      @end
      @if !image.feiliu
        @cam falls_look wide
        李白: 再看这个！抬头！
        @image feiliu
        @call ch1_got_feiliu
      @end
      -> ch1_lines_go
    ? 我再去看看。
      李白: 去！鞋别湿，湿了难干。我就这一双。
  @end
@else
  -> ch1_lines_go
@end

## ch1_lines_go
@goto me libai d=1.2
@cam libai~me near
李白: 烟是什么颜色？
我: 紫的。
李白: 胡说。烟哪有紫的。
@act libai think 2 at=censer_look &
@wait 1200
@emote libai ！
李白|surprise: ……还真有。
李白: 我看了三天，光顾着想它像什么，没看它是什么。
@pose libai point
李白: 日照香炉生紫烟。遥看瀑布[[挂前川|d_changchuan]]，这句我早有了。
李白: 可它到底是怎么下来的？
? 直着掉下来的。像不要命。
  @set c1_fall die
  @heart hao 1
  李白: 不要命。好！飞流，直下……
? 看久了，水不动，是山在往上飞。
  @set c1_fall fly
  @heart qi 1
  李白|laugh: 你也看见了？我还当是酒的事！飞流，直下……
? 很高。
  @set c1_fall high
  @heart jing 1
  李白: 你走了那么远的路，就为了说这个？
  李白|serious: ……不过也是。真的很高。飞流，直下……
@pose libai idle
@cam falls_look wide
@goto libai libai+0,0,-1.1 back
: 他仰起头，噔噔噔，倒退了三步。
@cam libai mid
@act libai cheer 1.8 at=falls_look &
李白: 飞流直下三千尺！
我: [[三千尺|d_sanqianchi]]？你量过？
李白: 量了。你没看见？我刚才吓退了三步。
李白|smile: 一步，一千尺。
我: 要是有人较真，说没那么高呢？
李白: 请他站底下抬头。他要是一步没退，我改。
@quote 李白: 我吓退了三步。一步，一千尺。
@bond libai 2
@cam libai near
@act libai think 2 &
: 然后他卡住了。
李白: 最后一句。像什么呢……疑是白龙下[[九天|d_jiutian]]。
我: 有点像庙里的。
李白: 疑是[[天孙|d_tiansun]]织的布。
我: 像卖布的。
李白|sad: 我也觉得。
@set c1_stuck
// 老存档可能还没揭过那一角：先去揭
@if !memo.c1_snowhair
  -> ch1_xie
@else
  -> ch1_free
@end

// ───────── 四、第一次揭 ─────────

// 头一回揭，归玩家自己动手：走过去拿鞋（ch1_xie）→ 石头起翘（ch1_peel）→ 按住揭（ch1_peel0，onEra 接过去）
## ch1_xie
@pose libai sit
@set c1_xie
@cam free
@bark libai 鞋晾在那块大石头上呢。替我拿过来！

// 有空的时候再去找他：桥的事
## ch1_which
@set c1_which
@cam libai~me near
李白: 你从涧上来的？那桥好走不好走？
我: 刚长出来的。
李白|surprise: ……那我来的时候，走的是什么？
@cam libai side
李白: 那天我喝了多少？
@cam free

## ch1_peel
@set c1_qiao
@goto me slab
@cam me hands
@prop shoe off
: 鞋一拿开，石头翘起一个角。薄薄的，像绢。
> 这幅画，底下还有一层。
@peel on
@cam free

// 没按住揭，又来点那个角：也算揭开，不让人卡在这儿
## ch1_qiao
@act me crouch 1.6 &
@bark me 只看一眼。这话我跟主任说过很多次。
@era 756 2200
-> ch1_peel0

## ch1_peel0
@peel off
@heart qi 1
@set c1_sc v1
@show libai_o fallsfoot
@goto me hide now face=porch
@weather snow
@wait 900
: 水声没了。
: 瀑布冻住了大半，张着嘴，一点声音也没有。雪落在我睫毛上。
@image bingpu
@cam porch wide
: 还是这块石头，还是这个潭。潭边多了一间草堂。
@cam libai_o mid
@face libai_o falls_look
@act libai_o scold 2 at=falls_look &
白头发的人: 你倒是说话啊！
: 有个白头发的人，指着冰骂。
白头发的人: 年轻的时候吵不过你，是你嗓门大。
白头发的人: 现在你一声不吭，我倒没词了。
> 这个指着水骂人的手势，我一盏茶以前刚见过。
@cam libai_o close
@plate c1_two
> 是他。一边嘴角还是比另一边高。头发全白了。
: 屋里有人喊。
@cam porch wide
宗氏: 太白！又跟它吵？进来，药凉了。
老李白: 它先不理我的。
> 他还是他。只是有人管他吃药了。
? （往柴垛后头缩一缩）
  @act me crouch 1.6 &
  : 柴垛上掉下来一块雪，落进我领子里。没敢出声。
? （探头，再看清楚一点）
  @hand me hide h=1.1 1400 &
  : 他左边袖口磨破过，补上了，针脚很密。
-> ch1_v1

## ch1_v1
@show envoy yard
@show horse7 horse
@cam envoy~libai_o mid
@goto libai_o porch
@sfx horse
: 雪地里来了两匹马，一个穿公服的。
@codex c1_pingfeng
使者: [[永王|c1_sanzheng]]殿下的信，请先生过目。绢二十匹，马两匹。
使者: 北边没了两座都城。殿下东下，正缺先生这样的人。
老李白: 我这样的人，是哪样的？
使者: ……会写诗的。
@cam libai_o near
老李白|smile: 诗有现成的。你拿一首走，比我听话，还不吃饭。
: 他真进屋拿了一张出来。
老李白: “[[吾非济代人|c1_pingfeng]]，且隐屏风叠。”念给殿下听。
使者: 这是……答应了？
老李白: 这是说，我不行，我先躲躲。绢驮回去，马也驮回去。
@cam envoy near
使者: 殿下说了，还会再来请的。
老李白|serious: 来喝茶，行。
@hide envoy
@hide horse7
@cam porch wide
: 马蹄声下山去了。
宗氏: 绢呢？
老李白: 退了。
宗氏: 一匹没留？
老李白: 摸了一下。
@cam libai_o mid
@pose libai_o back
@wait 1200
: 屋里关了门。他没有跟进去，站着看雪地上的马蹄印。
? （把翘起来的那一角，慢慢按平）
  @act me crouch 1.8 &
  > 退得很痛快。看得也很仔细。
? （再看一会儿）
  @wait 1600
  : 雪把马蹄印盖住了一半，他还没有进屋。
@know c1_yong
@codex c1_sanzheng
@peel off
@goto me slab now face=libai
@weather none
@set c1_sc none
@era 725 1500
@hide libai_o
@wait 500
: 水声轰地回来了。
@cam libai~me near
@emote libai ？
李白|surprise: 拿只鞋拿这么久？……贾兄，你头上怎么有雪？
@hand me me/H 1300 &
: 我摸了一把。真是雪，化在手心里。
李白|serious: 才入秋。
? 山上掉下来的。
  @heart jing 1
  李白: 山上也没有。……你这人，藏雪。
? （把手心伸给他看）
  @set c1_xue shou
  @heart qing 1
  : 他拿指头蘸了一点，放进嘴里。
  李白|surprise: 真的！
? 我去了一趟冬天。
  @set c1_xue dong
  @heart qi 1
  李白|serious: 远不远？
  我: 就在这块石头底下。
  李白|laugh: 你比我还会说。
@image toushang
@memo libai c1_snowhair
: 他光着一只脚，头发还在滴水。
> 三十一年以后，这个人会站在这儿看马蹄印。我看着他的后脑勺，说不出话。
@novel 我只是过去拿一只鞋。石头翘起一个角，我挑开看了一眼。底下是冬天，同一座瀑布冻得张着嘴，潭边有间草堂，一个白头发的人在骂它。有人骑马来请他下山，他推掉了，推得很痛快，然后站在那儿看马蹄印。我回来的时候，他二十五岁，光着脚，问我头上怎么有雪。
@if flag.c1_stuck
  -> ch1_free
@else
  -> ch1_ask
@end

## ch1_ask
@pose libai idle
李白: 鞋还湿着，再晾晾。
@cam libai mid
李白: 贾兄，你眼睛生。替我看两样东西，我看了三天，眼睛都看油了。
@act libai point 1.6 at=censer_look &
李白: 一样是香炉峰上那股烟。
@act libai point 1.6 at=falls_look &
李白: 一样是这水，它到底是怎么下来的。
李白: 看进去了再回来，别拿两句好听的糊弄我。
@cam free

// 第一次作诗。白天就写：他卡住了，换你来。没写，夜里石台上他还会再问
## ch1_verse_day
@set c1_vday
@goto me libai d=1.2
@cam libai~me near
李白: 不想了。你先来一首。
我: 我不会作诗。
@act libai throw &
李白: 谁让你作了？你今天看见了什么，往外扔就是。
@look libai falls_look
李白: 山听见了不往外说。瀑布聋的。我喝多了。你怕谁？
@look libai none
@hand libai libai/B 700 &
@wait 450
@prop shizhi at libai/R model=teapaper
@prop shizhi to me/R 380 arc=.03
@hand me me/H R 1100 &
: 他把纸和笔塞过来。纸是包茶的纸，还有葱味。
@compose ch1
@if flag.verse_ch1
  @prop shizhi to libai/L 380 arc=.03
  @call ch1_verse_read
  @prop shizhi off
@else
  @hand me me/B 900 &
  @wait 450
  @prop shizhi off
  李白: 那先揣着。夜里再写，夜里胆子大。
@end
-> ch1_free

## ch1_verse_read
@cam libai near
@if flag.c1_dusk
  : 他就着星光看。看到第三句，不出声了。
@else
  : 水珠往纸上蹦。他看到第三句，不出声了。
@end
李白|surprise: 你说你不会？
我: 我是说我不会作。
@cam libai full
@pose libai idle
@face libai falls_look
@act libai cheer 2.4 at=falls_look &
: 他站起来，把末一句冲着山喊了出去。
: 山也喊了一遍。山的口音不好，可是一个字没漏。
@face libai me
@cam libai~me near
李白|laugh: 听见没有？有人念你的诗了。头一个是山。
@if flag.c1_dusk
  @pose libai sit
  @wait 500
@end
@cam libai hands
@act libai write 2.4 &
: 他拿过笔，替我写落款。写了个“贾”，想了想，“淳”少写了一点。
@cam libai near
李白: 归我了。哪天我穷了，拿它换酒。
@memo libai c1_verse
@bond libai 3

## ch1_free
@if !flag.verse_ch1 && !flag.c1_vday
  -> ch1_verse_day
@end
@pose libai sit
@goto me libai d=1.3
@cam libai~me mid cut
李白: 太阳还高，离天黑有三个时辰。末句不来，我就在这儿等它。
李白: 你爱去哪儿去哪儿。别走丢，丢了我没处赔。
@set c1_hours
@wait 200
@hour set 3
@set c1_free
> 石头那个角还翘着。上头过一个时辰，底下就过去好些天。
> 下山的路上，阿婆问过我识不识字。那块空地，也还空着。
@peel on
@cam free

// ───────── 五、三个时辰 ─────────

## ch1_roam
@goto me libai d=1.3
@cam libai~me mid
@if hour<1
  李白: 天要黑了。走，上石台。白天看不出它像什么，夜里再问它一遍。
  ? 走。
    -> ch1_dusk
  ? 等我一下，还有点事。
    李白: 快些。月亮不等人，蛇也不等人。
@elif flag.t_c1_shi && !flag.c1_shi_give
  -> ch1_shi
@elif !flag.c1_roam_a
  @set c1_roam_a
  李白: 疑是……疑是什么来着。你别说话，它刚才来过。
  : 他等了一会儿。
  李白|sad: 走了。
  -> ch1_duel_ask
@elif !flag.c1_which
  -> ch1_which
@elif flag.leave_ch1 && !flag.c1_roam_b
  @set c1_roam_b
  李白|serious: 你在那块空地上折腾什么呢？
  @if flag.leave_ch1=='pine'
    我: 种棵树。
    李白: 你下山以后，谁给它浇水？
    @act me point 1.4 at=falls_look &
    李白|laugh: ……对，它倒是不缺。
  @elif flag.leave_ch1=='shoe'
    李白: 鞋挂那儿，会不会叫鸟占了？
    我: 会。
    李白|laugh: 那我也算有房客的人了。
  @else
    李白: 那只盏，我娘给的，一对。你塞牢了没有？
    我: 塞牢了。
    李白: 塞牢了，我就有借口回来拿。
  @end
@else
  李白: 都办完了？天还没黑透呢。
  ? 天黑了吧。上石台去。
    -> ch1_dusk
  ? 斗诗去。 {if !flag.c1_duel}
    -> ch1_duel
  ? 还没有。我再转转。
    李白: 转。替我问问它，到底像什么。
@end
@cam free

// 斗诗：头一局。白天跟他搭话就提；白天没搭上，夜里石台上补提一回。不斗也行，往后还能再找他
## ch1_duel_ask
@set c1_duel_ask
@cam libai~me near
李白: 不想了！脑子跟磨一样，得换一头驴拉。
李白: 来，斗诗。
? 怎么个斗法？
  李白: 我写一句，你接一句。四句成一首，一共两首。
  李白: 你看见过的东西，就是你手里的牌。紫烟，古松，一壶酒，都算。
  李白: 谁写得响，算谁赢。输的去舀水。
  ? 来。
    -> ch1_duel
  ? 先欠着。
    李白: 欠着。我跟瀑布斗。它天天赢，也不嫌腻。
? 来。
  -> ch1_duel
? 这会儿不行。
  李白: 那我跟瀑布斗。它天天赢，也不嫌腻。
-> ch1_duel_back

## ch1_duel
@set c1_duel_ask
@duel tutorial
@set c1_duel
@cam libai~me near
@if result=='win'
  李白|surprise: 停停停。你刚才那句，再说一遍？
  我: 哪句？
  李白|laugh: 忘了？忘了好。忘了就归我。
  : 他真去潭边舀了一瓢水。端回来，自己先喝了一半。
  @novel 他教我斗诗。规矩很简单，看见过什么，就往外扔什么。我赢了一回，大概是他让着我，也大概是他真没提防。他一点也不恼，围着我转了一圈，要看看我是从哪儿漏出这些句子的。
@else
  李白|laugh: 输了吧！你每回都要想它对不对。
  我: 不然呢？
  李白: 先扔出去。对不对，是后来的人操心的事。
  > 我就是那个后来的人。我一直在操心。
  : 我去潭边舀了一瓢水。凉得牙疼。
  @novel 他教我斗诗，我输了。他说我的毛病是每扔一句都先想它对不对，对不对是后来的人才操心的事。我没告诉他，我就是后来的人，十年来每天坐在灯底下，操心他们写得对不对。
@end
@bond libai 2
-> ch1_duel_back

## ch1_duel_back
@if flag.c1_dusk
  -> ch1_verse
@end
@cam free

// 袖子里的柿子（上手 c1_shi）
## ch1_shi
@cam libai near
李白: 你袖子里鼓的是什么？
? 柿子。给你。
  @set c1_shi_give yes
  @memo libai c1_shi
  @bond libai 1
  @act me give 1.4 at=libai &
  : 他接过去，在袍子上蹭了蹭，咬了一大口。
  @wait 700
  @act libai startle 1.2 &
  : 他不动了。
  李白|surprise: ……我舌头呢？
  我: 这种是涩的，要放软了才能吃。
  李白|surprise: 你怎么不早说！
  ? 你没问。
    : 他瞪着我，把剩下的也吃完了。
    李白: 扔了可惜。它长了一年呢。
  ? 你咬得太快。
    李白|laugh: 我做什么都太快！
    : 他皱着脸，把剩下的也吃完了。
? 没什么。
  @set c1_shi_give no
  李白: 没什么，怎么是圆的？
  @hand me me/B 1500 &
  : 我把袖子捏紧了一点。他很大度地看了会儿瀑布。
@cam free

// 潭边坐一个时辰（隐：望庐山瀑布其一）
## ch1_sit
@if flag.c1_sit
  : 石头上两块干印子，一块是我的，一块是他的。
@elif hour<1
  : 石头凉下来了。
@else
  : 潭边有块平石头，坐得下两个人。
  ? 坐一会儿
    @goto me sit_me now face=falls_look
    @pose me sit
    @goto libai sit_li now face=falls_look
    @pose libai sit
    @cam libai~me mid
    : 他也坐着。我们一起看水。
    ? 问他：想出来没有？
      李白: 刚要来，叫你问跑了。
      @pose me idle
      @goto libai libai now
      @pose libai idle
    ? 什么也不说
      @wait 1200
      : 又过了一会儿。他嘴唇在动。
      ? 问他：念什么呢？
        李白|serious: 没念什么。
        : 他把嘴闭上了。
        @pose me idle
        @goto libai libai now
        @pose libai idle
      ? 还是不说
        -> ch1_sit_poem
  ? 不坐了
    : 水溅得到处都是，坐下就起不来了。
@end

## ch1_sit_poem
@set c1_sit
@hour
@road c1_sit
@cam falls_look wide
@wait 1200
: 他念得很小声，像怕瀑布听见。
李白: 西登香炉峰，南见瀑布水。挂流三百丈，喷壑数十里。
: 他停住了。水从一百种声音，慢慢变成一种。
李白: ……[[海风吹不断|c1_lushan1]]，江月照还空。
@wait 1200
@cam libai near
: 这两句他没有喊。
@look libai me
: 他一扭头，看见我还在。
李白|surprise: 你没走啊。
? 这首也是你的？
  李白: 嗯。太长，写了二十来句，它越听越得意。
  李白: 收尾是“永愿辞人间”。写着玩的。我才二十五，人间还没去过呢。
? （摇摇头，什么都没听见）
  @act me shake &
  @heart jing 1
  李白|smile: 没听见就好。后头那句“永愿辞人间”，是写着玩的。
  李白: 我才二十五，人间还没去过呢。
@memo libai c1_sit
@bond libai 2
@codex c1_lushan1
@pose me idle
@goto libai libai now
@pose libai idle
@cam free
@novel 我陪他坐了一个时辰，一句话没说。水声听久了就不是水声了，是很安静的一种东西。他以为我走了，小声念了另一首，很长，写的也是这座瀑布，里头有两句，“海风吹不断，江月照还空”，念完自己先不响了。那首诗后来也传下来了，只是孩子们不背。

// 写信
## ch1_letter
@if !flag.c1_letter_ask
  @set c1_letter_ask
  @goto me granny d=1.25
  @look me iou
  @cam granny~me near
  阿婆: 看你盯着那张纸看，你是识字的？
  @look me none
  我: 识一些。
  @hand granny granny/B R 700 &
  @wait 450
  @prop xin at granny/R model=teapaper
  阿婆: 那替我写封信吧。我儿子石生，去长安学做饼，十年了。
  我: 他来过信吗？
  @look granny granny/R
  @hand granny granny/R L rub=.04 1800 &
  阿婆: 没有。他也不识字嘛。
@else
  @goto me granny d=1.25
  @cam granny~me near
  @prop xin at granny/R model=teapaper
  阿婆: 忙完了？那信，还写不写？
@end
@look granny none
@if hour<1
  @hand granny granny/B R 900 &
  @wait 500
  @prop xin off
  : 天要黑了。她把包茶的纸又收回了柜子里。
  阿婆: 不急。十年了，它又不会馊。
  @cam free
@else
  ? 替她写（一个时辰）
    -> ch1_letter_write
  ? 先忙别的
    @hand granny granny/B R 900 &
    @wait 450
    @prop xin off
    阿婆: 行。我又不走。
    @cam free
@end

## ch1_letter_write
@hour
@goto granny lt_granny now face=lt_seat
@prop hu at lt_table+-.12,-.02,.06,y model=teapot_open
@prop gai at lt_table+-.12,.045,.06,y model=hugai
@goto me lt_seat now face=lt_wood
@prop xin at me/L model=teapaper
@pose me write_stand
@cam granny~me near
: 纸是包茶的纸。笔秃了一半。
阿婆: 你就写：屋顶漏了，我拿瓦盖上了。
@look granny me/L
阿婆: 芦花鸡死了。又买了一只，还叫芦花。
@cam granny near
阿婆: 你那床被子我晒着呢，年年晒。
@pose me idle
@look granny none
@cam granny~me mid
@hand granny lt_table L rub=.16 stay &
@wait 700
: 她停下来，拿袖子擦了擦桌子。桌子不脏。
@hand granny none
阿婆: 没了。就这些。
@look me me/L
> 屋顶，鸡，被子。她一个“想”字也没说。
? 一字不加，照写
  @set granny_letter said
  @heart jing 1
  @look me none
  @act granny nod &
  我: 就这些。一个字没多，一个字没少。
  阿婆: 那就好。写多了，他还当我出了什么事。
? 悄悄在末尾添三个字：想你了
  @set granny_letter added
  @heart qing 1
  @act me write 2.2 &
  @look granny me/L
  @wait 900
  阿婆: 我说完了，你怎么还在写？
  我: ……写日子呢。
  @goto granny me d=.7
  @cam granny~me hands
  @hand granny me/L rub=.03 2600 &
  @wait 400
  : 她拿指头挨个点了点那三个字。她不识字。
  阿婆: 这日子写得好看。
? 停住笔：夜里门闩吗？
  @set granny_letter door
  @heart qing 1
  @cam granny near
  @cam hu near
  @hand granny gai R stay &
  @wait 700
  @prop gai to granny/R 200 arc=.01
  @wait 500
  : 她去把壶盖盖好，又揭开。
  阿婆: ……你写上吧。门没闩。
  我: 就写这个？
  阿婆: 就写这个。他知道的。
@hand granny none
@prop gai at lt_table+-.12,.045,.06,y model=hugai
@look granny none
@pose me idle
@cam me near
@hand me me/H L 1400 &
@fx breath me/L .5
> 吹干了墨我才发现，我写的全是[[简体|a_jianti]]。
@goto woodcutter lt_wood now face=me
@cam woodcutter~me near
@look woodcutter me/L
樵夫: 我瞅瞅。这字怎么缺胳膊少腿的？
@goto granny me d=.8
@cam granny~me near
@prop xin to granny/R 360 arc=.03
阿婆: 缺胳膊少腿怎么了？缺胳膊少腿，也得回家。
@hand granny granny/B R 900 &
@wait 500
@prop xin off
@look woodcutter none
@goto woodcutter wood now
@goto granny granny now
@prop hu off
@prop gai off
@road c1_letter
@memo granny c1_letter
@codex a_jianti
@cam free
@if flag.granny_letter=='said'
  @novel 我替阿婆写了一封信，给她十年没有音讯的儿子。屋顶漏了，鸡死了，被子年年在晒。她说就这些，我便只写了这些。修书的人知道，原纸上没有的字不能乱添。可我把“年年晒”那三个字写得比别的字慢。写完才发现用的是简体，但愿北边有人认得。
@elif flag.granny_letter=='added'
  @novel 我替阿婆写了一封信。她交代了屋顶、鸡和被子，然后说没了。我在末尾多写了三个字。这是我入行以来头一回往别人的纸上添东西，按规矩该写检讨。她不识字，却指着那三个字说，这日子写得好看。
@else
  @novel 阿婆说了屋顶，说了鸡，说了一床年年晒的被子，就说没了。我问她夜里闩不闩门。她把茶壶盖上，又揭开，说，你写上吧，门没闩。整封信我只记得这三个字。
@end

// 空地：留
## ch1_spot
@if flag.leave_ch1=='pine'
  : 一棵一掌高的小松树，自己站着，还不大会。
@elif flag.leave_ch1=='shoe'
  : 一只鞋挂在矮枝上，漏底朝下。风一吹，像在走路。
@elif flag.leave_ch1=='cup'
  : 石头缝里塞着一只酒盏。不弯腰看不见。
@else
  @if !flag.c1_spot
    @set c1_spot
    : 一块空地。草长得很好，背后是山，抬头是瀑布。
    @look me falls_look
    @wait 700
    @look me none
    @act me crouch 2.2 &
    > 三十一年以后，这儿有一间草堂。现在只有蚱蜢。
  @else
    : 空地还空着。
  @end
  @if hour<1
    > 天黑了。空着就空着吧。
  @else
    ? 把小松树种在这儿（一个时辰） {if flag.c1_has_pine}
      -> ch1_leave_pine
    ? 替他把那只漏底的鞋挂在这儿（一个时辰）
      -> ch1_leave_shoe
    ? 跟他要一样东西，塞进石头缝（一个时辰）
      -> ch1_leave_cup
    ? 先不留
      : 蚱蜢跳到我鞋上，又跳走了。
  @end
@end

## ch1_leave_pine
@hour
@act me crouch 2 &
@sfx dig
: 我拿地铁卡刨了个坑，把它放进去，土拍实。
> 种在屋子后头半步。那间屋现在还没有。
@set leave_ch1 pine
@set c1_fresh
@road c1_pine
@memo libai c1_left_pine
@act me reach &
: 它歪了一下。我扶了扶，它又歪回去。
> 行。看得出是谁家的。
@novel 我在瀑布边上种了一棵松。一掌高，叶子还是软的。我修东西，讲究的是别留下自己的手，这回是头一次成心要留。我退开两步，它已经歪了。

## ch1_leave_shoe
@hour
@goto me spot
@goto libai spot_li
@prop poxie at libai/R model=shoe
@cam libai~me near
@look libai libai/R
@hand libai libai/R L rub=.03 1500 &
李白: 左边这只底穿了。扔了吧。
@prop poxie to me/R 360 arc=.03
我: 别扔。挂这儿。
李白: 挂鞋做什么？
? 替你占个座。
  @heart hao 1
  李白|laugh: 好！跟瀑布说，这儿有人了，我去去就回。
? 它走了三千里，让它歇歇。
  @heart qing 1
  @hand libai me/R LR rub=.02 1800 &
  : 他想了想，把鞋带系了个活扣。
  李白: 那就歇着。我光一只脚，走得还轻些。
@look libai none
@goto me shoetree d=.55
@hand me shoetree+0,1.05,0 900 &
@wait 500
@prop poxie off
@set leave_ch1 shoe
@set c1_fresh
@road c1_shoe
@memo libai c1_left_shoe
@goto libai libai &
@cam free
@novel 他的左脚那只鞋磨穿了底，我们把它挂在瀑布边的矮树上。他系了个活扣，说好了，去去就回。我没有告诉他这“去去”有多久。鞋在风里一荡一荡，脚尖朝着外头。

## ch1_leave_cup
@hour
@goto me libai d=1.1
@cam libai~me near
我: 你身上有没有什么，是丢了会心疼的？
李白: 有啊。你问这个做什么？
我: 借一样，塞石头缝里。往后你好回来拿。
@act libai think 1.8 &
@wait 600
@hand libai libai/B LR 900 &
@wait 500
@prop zhan1 at libai/R model=cup
@prop zhan2 at libai/L model=cup
: 他从怀里摸出两只旧酒盏。一只缺了口，另一只也缺了口。
李白: 家里带出来的，一对。磕了一下，磕成两个豁。
@emote libai 闭眼
: 他挑不出哪只好一点，闭上眼睛抽了一只。
@prop zhan1 to me/R 380 arc=.03
李白: 就它。你塞。我不看，看了就惦记。
@prop zhan2 off
@emote libai 睁眼
@goto me cuprock d=.75
@cam me mid
@hand me cuprock+0,.38,0 1500 &
@wait 700
@prop zhan1 off
: 我把它塞进空地边上的石头缝，豁口朝里。
@set leave_ch1 cup
@set c1_fresh
@road c1_cup
@memo libai c1_left_cup
@cam free
@novel 他有一对酒盏，从家里带出来的，磕了一下，各缺一个口，拼在一起正好严丝合缝。他闭着眼睛抽了一只，叫我塞进石头缝里，说看了就惦记。我塞得很深。

// 头一回自己动手揭
## ch1_peel1
@set c1_p1
> 这回是我自己揭的。手感像揭旧裱：稳住，别急，一口气。
: 雪地上没有别人。天黑以前，两头我都能走。
@if flag.c1_fresh
  @call ch1_see
@end

// 揭回底下，刚留的东西先看一眼
## ch1_see
@set c1_fresh false
@goto me hide
@cam spot wide
@if flag.leave_ch1=='pine'
  : 草堂后头有一棵松，高过屋脊，半边树冠替它挡着雪。
  : 屋梁有一头直接架在树杈上。盖房的人省了一根柱子。
  > 一掌高。我今天上午拿地铁卡种的。
@elif flag.leave_ch1=='shoe'
  : 草堂檐下挂着一只旧鞋，硬得像块树皮。里头塞着草，草里有一只麻雀。
  > 鞋带还是那个活扣。没人解过它，也没人换。
@else
  : 草堂窗台上搁着一只缺口的酒盏。盏里有酒，结了一层薄冰。
  > 他回来拿了。拿了，又没带走。
@end
@cam free

// 756：空着的那几天
## ch1_porch7
@if flag.c1_dusk
  : 门关着。灯亮着。
@elif !flag.c1_second && flag.c1_v2_gone
  : 门口的雪又踩乱了。两匹马，一个大人，一个小孩。来过，又走了。
@elif flag.c1_second
  : 屋里有人在小声说话。说着说着，没声了。
@elif hour<1
  : 门关着。门口的雪踩乱了：两匹马，一个大人，一个小孩。
  > 第二回，我没赶上。
  @set c1_v2_gone
@else
  @act me crouch 2.4 &
  @look me wall
  : 屋里有人咳嗽。窗纸是新糊的，漏一点光。
  ? 在窗根底下站一会儿（一个时辰）
    -> ch1_v2
  ? 绕开，别踩出声
    // 不演：玩家自己在走
: 我踩着马蹄印走。这样只算马的。
@end

## ch1_v2
@hour
@set c1_second
@road c1_second
@set c1_sc v2
@show libai_o porch
@show envoy yard
@show groom groom
@show horse7 horse
@goto me hide now face=porch
@pose me crouch
@cam envoy~libai_o mid
: 马又来了。这回多了个牵马的孩子，袖子长得盖住手。
使者: 殿下说，先生的诗，他都读过。
老李白: 都读过？背一句。
使者: 疑是……疑是银河……
@act envoy cough
@cam groom near
牵马的孩子: 落九天。
@wait 1100
: 孩子以为自己闯了祸，往马肚子底下躲。
@cam libai_o near
老李白: 你会背？
牵马的孩子: 都会啊。我们营里喂马的都会。
老李白: 谁教的？
牵马的孩子: 我阿婆。她说念这个，不困。
> 我外婆说的是，念这个，不哭。
@cam libai_o close
@wait 1200
: 老李白张了张嘴。外头这么大的雪，他忘了把门关上。
老李白: 进来，喝口热的。你也进来。马也进来！
宗氏: 马不进来。
@hide envoy
@hide groom
@hide horse7
@cam porch wide
: 天快黑的时候，他们走了。绢还是没留。话留下了。
@show zongshi door7
@cam zongshi~libai_o near
宗氏: 他们夸的是你的诗。没说要听你的主意。
老李白: 听见了。
宗氏: 你听见的是前半句。
老李白|smile: 喂马的都会背。你听见没有？喂马的。
@cam zongshi near
: 宗氏没接话。她把门槛边上的雪踢下去，关了门。
@hide zongshi
@hide libai_o
@set c1_sc none
@codex c1_zong
@pose me idle
@cam free
@novel 第二回来的人说殿下读过他所有的诗，背一句却背不下来，是牵马的孩子替他接上的。孩子说营里喂马的都会。我看见老头张了张嘴。他二十五岁那年说过，要写得特别好，好到没人能假装没看见。原来真到了那一天，来报信的是个袖子太长的小孩，还以为自己闯了祸。

// 扫雪
## ch1_snow7
@if flag.c1_sweep
  : 门前一条干净的路，刚好走一个人。边上堆着雪。
  @if flag.c1_second
    > 路扫开了，他好走。马也好走。我扫的时候没想这个。
  @end
@elif hour<1
  : 雪把门前的路埋了。扫帚靠在墙上，柄磨得发亮。
@else
  : 雪把门前的路埋了。扫帚靠在墙上，柄磨得发亮。
  ? 趁没人，替他扫了（一个时辰）
    -> ch1_sweep
  ? 别动。扫了就知道有人来过。
    : 屋檐上掉下一块雪，正好掉进我领子里。
@end

## ch1_sweep
@hour
@set c1_sweep
@road c1_sweep
@act me hold 2.4 &
@sfx swish
: 我扫得很慢。扫快了有声音。
: 扫到最后，我倒着走，把自己的脚印也扫了。
@set c1_sc sweep
@goto me hide now face=porch
@pose me crouch
@show libai_o porch
@cam libai_o mid
@emote libai_o ？
老李白|surprise: ……谁扫的？
宗氏: 不是我。我腰疼。
: 他探头看了看路，又看了看山。山上一个脚印也没有。
@act libai_o bow 1.8 &
老李白: 多谢！进来喝一口！
@wait 900
: 没有人应。我蹲在柴垛后头，把喘气咽下去。
老李白|smile: 走得真快。
@prop bw at doorstep model=bowl
@act libai_o give 1.6 &
: 他倒了一碗酒，放在门槛外头，回屋去了。门没有关严。
@hide libai_o
@set c1_sc none
@goto me doorstep
@cam me near
@act me drink 1.8 &
@prop bw off
: 我走过去喝了。是热的。
@if flag.leave_ch1=='cup'
  > 比三十一年前阿婆那壶好。他总算买得起了。
@else
  > 我把碗倒扣在门槛上。这样他就知道，喝完了。
@end
@memo libai c1_sweep
@pose me idle
@cam free
@novel 我替他扫了一条路，刚好够一个人走。他开门看见了，朝空山里拱了拱手，请那个人进去喝一口。我没有应。他就把酒放在门外。那碗酒是热的，我端着它站在雪里，离他一扇没关严的门。后来我想，路扫开了，别人的马也就好走了。

## ch1_wall7
@goto me hide face=porch
@cam porch wide
: 草堂的窗纸后头有灯。墙上贴满了纸，看不清写的什么。
@if flag.c1_sit
  : 只认出最边上一行：“永愿辞人间”。墨旧得发灰。
  > 他二十五岁说是写着玩的。这会儿贴在墙上，外头有人请他下山。
@else
  : 灯晃了一下。有人在里头走来走去，走六步，回头，再走六步。
@end
@if flag.c1_fall=='fly'
  : 另有一条，写着：“贾兄云，水不动，山飞。”
@elif flag.c1_fall=='die'
  : 另有一条，写着：“贾兄云，此水不要命。”
@elif flag.c1_fall=='high'
  : 另有一条，写着：“贾兄云：很高。”就两个字，也裱起来了。
@end
@cam free

## ch1_falls7
: 冰底下有水在走，得把耳朵贴上去才听得见。

// 756 的茶寮
## ch1_tea7
@if flag.c1_door
  : 门虚掩着，里头在和面。
@elif !flag.c1_tea7
  @set c1_tea7
  @cam door7t wide
  @hand me door7_leaf 1600 &
  : 茶寮锁着门。炉子是冷的，壶倒扣着。
  @look me roof7
  @cam roof7 wide
  @if flag.granny_letter
    : 屋顶上的瓦有几片是新换的，颜色浅一点。
    > 有人回来过。不止一回。
  @else
    : 屋顶塌了一角，雪从那儿落进去，落在桌子上。
    > 她说拿瓦盖上了。盖得住一年，盖不住三十一年。
  @end
  @cam me near
  @look me stream
  @sfx qin
  @wait 500
  : 山底下，江那边，有人拨了三两下弦，停了。
  > 这一层的江上没有船。大概是哪一层漏过来的。
  @look me none
  @lead pipa
  @cam free
@else
  @if again && flag.granny_letter
    > 门锁是挂着的，没扣上。上一回来，我没伸手。
    ? 推一下
      -> ch1_door
    ? 不推
      @goto me door7_leaf d=.42
      @cam me near
      @hand me door7_leaf 1800 &
      : 我把耳朵贴上去。里头有鸡。
  @else
    @goto me door7_leaf d=.6
    @act me crouch 1.8 &
    : 门锁着。门缝里塞着一把干葱。
  @end
@end

## ch1_door
@set c1_door
@road c1_door
@know c1_shisheng
@show shisheng door7t
@cam shisheng~me near
@prop lu at door7t+-.95,0,-.15 model=stove_b rot=5
@prop mian at shisheng/L model=dough
@face shisheng me
石生|surprise: 谁……
石生|laugh: 哟！长安那个！问灯的那个！你一点没变！
> 这句话我听得懂。上一回走到这儿，我是听不懂的。
我: 你怎么回来了？
@look shisheng lu
@hand shisheng lu+0,.62,0 R stay &
石生: 长安丢了。我背着炉子走的，走了四个月。
石生: 路上人家背爹背娘，我背个炉子。我娘不在了，我就剩它了。
? 灯铺那个丫头呢？
  @hand shisheng none
  @look shisheng none
  石生: 我喊她一块儿走。她说，灯还没收。
  > 我知道她收了多久。我没说。
? 信还在吗？
  石生: 在！贴炉子上，跟着一块儿背回来的。糊了一个角。
  @cam door7t near
  @wait 600
  石生: 你说怪不怪，糊的那个角，正好没字。
@hand shisheng none
@look shisheng none
@prop ji at door7t+-.5,0,.55 model=hen rot=0
@cam shisheng~me mid
@prop ji to door7t+.55,0,.7 1500 arc=.0 &
@look me ji
@look shisheng ji
: 一只鸡从他脚边走过去，看了我一眼。
我: 芦花？
石生|smile: 第八只。
@look me none
@look shisheng none
@prop ji off
@prop mian off
@prop cha at shisheng/R model=bowl
石生: 坐，喝茶。我照我娘的法子煮的，一个客人也留不住。
@prop cha to me/R 400 arc=.03
@pose me hold
@act me drink 2 &
: 有姜，有盐，有葱。跟今天早上那碗，一个味道。
@pose me idle
@prop cha off
@prop lu off
@hide shisheng
@cam free
@novel 茶寮的门没有闩。石生在里头和面，他从长安背了一只炉子回来，走了四个月。他认得我，说我一点没变。他给我煮了一碗茶，咸得和他娘煮的一模一样。对他来说，那碗茶隔了几十年；对我来说，是早上刚喝过。我们俩都说，就是这个味。

## ch1_iou7
@if !flag.c1_paid
  @set c1_paid
  @road c1_paid
  @cam iou near
  : 欠条还在墙上，黑得像块膏药。底下多了一行小字，墨新一些：
  : “四壶，还了。樽是瓦的，金的先欠着。白。”
  > 四壶？上头写的是三壶。
  : 墙根底下，并排放着四只酒壶，雪埋到了脖子。
  > 他来还过。屋里没有人收。
  @bond libai 1
  @cam free
@else
  : 四只壶，排得整整齐齐。没有人动过。
@end

// ───────── 六、石台 ─────────

## ch1_dusk
@set c1_dusk
@if !flag.leave_ch1
  @road c1_empty
@end
@peel off
@hour set 0
@time dusk
@cam falls_look wide
: 太阳落到峰后面去了。瀑布从上往下，一截一截地暗下来。
@cam libai mid
李白: 上头有块大石台，躺得下两个人。我先去占着，有蛇就叫你。
我: 有蛇你叫我干什么？
李白|laugh: 让你也看看啊！
@panel ledge
@goto me ledge_me now face=ledge_b
@goto libai ledge_b now face=ledge_me
@time night
@pose libai sit
@pose me sit
@cam ledge wide
: 石头晒了一天，还是温的。水声在脚底下，看不见瀑布，只听见它。
@if !image.yunhai
  : 往下看，山脚没有了，全是白的。分不清是云，还是没画完。
  李白: 别往边上走。踩上去是软的，底下是硬的。
  @image yunhai
@end
-> ch1_ledge

## ch1_ledge
@if flag.c1_ledge
  -> ch1_verse
@end
@set c1_ledge
@cam libai~me near
@if item.egg
  李白: 什么味道？鸡蛋？
  @prop eg at me/R model=egg
  我: 阿婆给的。一人一个。
  @prop eg to libai/R 280 arc=.05
  @item egg -2
  : 他三口吃完，看着我手里那个。
  我: 一人一个。
  李白: 我没说话。
  @prop eg off
@end
@if flag.leave_ch1!='shoe'
  @prop xies at me/R model=shoes
  @wait 400
  @prop xies to ledge_b+-.52,.01,.55 500 arc=.05
  : 我把两只鞋从背后拿出来，放到他脚边。他忘在潭边了。
  @prop xies off
  @set c1_shoes
  : 他愣了一下，把脚往袍子底下缩了缩。
  李白: ……谢了。
@end
@hand libai libai/H R 1400 &
李白: 嘘。小点声。这儿离天近，[[怕吵着上头的人|c1_yexiu]]。
@act libai laugh 2 &
: 说完他自己先笑出了声。
李白: 贾兄，你说人写诗，图什么？
? 图有人记得。
  @set c1_tu ji
  @heart qing 1
  李白: 嗯。
  @hand libai libai/F LR 5000 &
  : 他把腿收回来，抱住了。这个人安静下来的时候，看着更年轻。
? 图高兴。
  @set c1_tu gao
  @heart hao 1
  李白|laugh: 对！写完那一下，比喝酒还高兴。可惜就一下。
? 你图什么？
  @set c1_tu zi
  @heart jing 1
  李白: 我？我图它自己跑出来。跟我没什么关系。
  李白|serious: ……有一点关系。
@cam libai near
李白|serious: 我爹是做买卖的。这样的出身，[[考不了功名|a_shangren]]。
李白|serious: 所以我得写得特别好。好到他们没法假装没看见。
@cam libai close
李白|sad: 可要是写得特别好，还是没人看见呢？
@wait 1000
? 喂马的都会背。 {if flag.c1_second}
  @heart qing 1
  李白|surprise: 什么喂马的？
  我: ……我随便说说。
  李白|smile: 喂马的好。喂马的不会假装。
? （这个问题我知道答案。只有他不知道。）
  @heart jing 1
  > 我张了张嘴，又闭上了。
? 那就再写一首。
  @heart hao 1
  李白: 你说得轻巧。
  李白|smile: ……也对。反正也不会干别的。
李白|serious: 算了，不说这个。最后一句就在天上，我闻见了。它不肯下来。
-> ch1_verse

// 白天没写的，夜里他再问一次
## ch1_verse
@if !flag.c1_duel && !flag.c1_duel_ask
  -> ch1_duel_ask
@end
@if flag.verse_ch1
  -> ch1_lie
@end
@cam libai~me near
@if flag.c1_vday
  李白: 你那首呢？白天说好了，夜里写。
@else
  李白: 你先来一首。
  我: 我不会作诗。
  @act libai throw &
  李白: 谁让你作了？你今天看见了什么，往外扔就是。
@end
@look libai falls_look
李白: 山听见了不往外说。瀑布聋的。我喝多了。你怕谁？
@look libai none
@hand libai libai/B 700 &
@wait 450
@prop shizhi at libai/R model=teapaper
@prop shizhi to me/R 380 arc=.03
@hand me me/H R 1100 &
: 他把纸和笔塞过来。纸是包茶的纸，还有葱味。
@compose ch1
@if flag.verse_ch1
  @prop shizhi to libai/L 380 arc=.03
  @call ch1_verse_read
  @prop shizhi off
@else
  @set c1_owe
  李白: 写不出？那先欠着。
  @prop shizhi to libai/L 380 arc=.03
  @cam libai near
  @act libai write 2.2 &
  : 他在纸上写：“贾淳欠诗一首。李白记。”跟阿婆那张，是同一种纸。
  @hand libai libai/B L 900 &
  @wait 450
  @prop shizhi off
  @act libai laugh 1.6 &
  李白: 我也算有人欠我的了。
  @memo libai c1_owed
  @bond libai 2
@end
-> ch1_lie

## ch1_lie
@goto libai ledge_b now face=sky
@pose libai lie
@cam ledge wide
: 他枕着胳膊躺下去，盯着天，不说话了。
-> ch1_v3

// ───────── 七、第三回 ─────────

## ch1_v3
@cam ledge_edge near
@act me crouch 2.4 &
: 石台边上也翘起来一线。我顺着那道缝往下摸，一直摸到潭边。
@set c1_sc v3
@panel pool
@goto me hide now face=porch
@pose me crouch
@show libai_o h7_li
@pose libai_o sit
@show zongshi h7_zong
@era 756 2200
@cam porch wide
: 雪停了。草堂里点着灯。
@goto me h7_eye now face=h7_li
@pose me crouch
@cam h7_eye near cut
@wait 900
@cam wall near
@plate c1_wall
: 我凑到窗纸的破洞跟前。墙上全是纸，灯底下那张最旧。
@if flag.verse_ch1
  : 那张纸有葱味。隔着三十一年，我还是觉得有葱味。
  @cam wall near
  @mode qiangshi
  @if flag.c1_sit
    : 旁边一张是他自己的：“永愿辞人间”。两张挨着，一样旧。
  @end
  @look zongshi wall
  @cam h7_li mid
  宗氏: 这张总也不揭。谁写的？
  老李白: 一个朋友。写得怎么样？
  宗氏: 字像没长全。
  老李白: 诗呢？
  宗氏: ……字像没长全。诗倒是长全了。
  老李白|laugh: 我就说！那年山也这么说！
@else
  @cam wall near
  : “贾淳欠诗一首。李白记。”
  @look zongshi wall
  @cam h7_li mid
  宗氏: 三十一年了，还贴着。他还得了吗？
  老李白: 急什么。欠着，他就得来。
@end
@look zongshi none
@cam h7_eye near
@sfx knock
@look me yard
@show weizichun yard
@prop jiu at weizichun/R model=gourd
: 有人敲门。没有马，没有绢。一个人，提着半壶酒。
@look me h7_li
@goto weizichun h7_in now
@goto weizichun h7_wei
@face weizichun libai_o
@cam h7_li mid
老李白|surprise: [[子春|c1_wei]]！你也替他跑腿？
韦子春: 我替我自己。
@goto zongshi lampside
@face zongshi libai_o
@cam h7_wei near
韦子春: 洛阳没了，长安没了。太白，你在这儿写雪。
@cam h7_li near
老李白: 雪又没得罪谁。
@cam h7_wei near
韦子春: 殿下有兵，有船。缺一个人，告诉天下，这船是去做什么的。
@if flag.c1_tu=='ji'
  老李白|serious: 从前有人跟我说，写诗，图个有人记得。
  韦子春: 那就写一首有人记得的。
@elif flag.c1_tu=='gao'
  老李白: 从前有人跟我说，写诗，图个高兴。
  韦子春: 那是太平年月。
@elif flag.c1_tu=='zi'
  老李白|serious: 诗是它自己跑出来的，跟我没什么关系。
  韦子春: 有一点关系。
@else
  老李白: 找个会写字的。
  韦子春: 会写字的，有的是。
@end
@cam h7_wei near
@wait 600
韦子春: 非你不可。
@music none
@emote libai_o 沉眼
@cam h7_li near
@plate c1_third
: 灯芯爆了一下。
? （数他不说话的工夫）
  : 数到十一。他还是没有说话。
? （看他的手）
  @cam libai_o hands
  @hand libai_o libai_o+0,.42,.34 LR stay &
  @wait 500
  : 他把手平放在膝盖上按着，像按一张要翘起来的纸。
@cam h7_li near
@emote libai_o 沉眼
: 老李白没有笑。我认识他以来，头一回看见他接不上话。
> 他二十五岁等的，就是这四个字。
@wait 900
@hand libai_o none
@goto zongshi libai_o d=.85
@cam h7_li mid
宗氏: 太白，鞋湿了。脱下来烤。
@act zongshi crouch 1.8 &
@wait 700
@prop xie at zongshi/R model=shoes
@wait 900
@goto zongshi xie_z face=shoes7 &
@cam h7_li wide
@wait 1100
@act zongshi crouch 2.6 &
@hand zongshi shoes7+.1,.12,.18 R 1300 &
@wait 900
@prop xie off
@set c1_xie7
: 宗氏把他的两只鞋拿走，搁在火边。没有鞋，今晚谁也走不了。
@cam h7_wei near cut
@goto zongshi h7_zong now face=libai_o
韦子春: ……我在山下等三天。
@goto weizichun h7_in
@prop jiu off
@hide weizichun
@cam porch wide
: 脚步声下山去了。
@if flag.leave_ch1=='pine'
  // 不演：人在屋后，看不见
  : 走到屋后，他扶了一下那棵松。松上的雪落了他一肩膀。
@elif flag.leave_ch1=='shoe'
  : 檐下那只旧鞋晃了两下。麻雀没有醒。
@elif flag.leave_ch1=='cup'
  : 窗台上那只缺口的盏里，酒满着。没有人喝。
@end
@goto zongshi h7_zong now face=shoes7
@cam shoes7 near
: 火边两只鞋，一只朝里，一只朝外。
@cam h7_li near
@goto zongshi xie_z speed=1.1
@face zongshi shoes7
@cam shoes7 near
@act zongshi crouch 3.2 &
@hand zongshi shoes7+.1,.12,.18 R 1500 &
@wait 900
@set c1_xz true
: 宗氏过去摆正。
@goto zongshi h7_zong speed=1.1 &
@cam h7_li near
@wait 1500
@set c1_xz false
@cam shoes7 near
: 过了一会儿，又是一只朝里，一只朝外。
@cam h7_li mid
宗氏: 去不去，先睡觉。
老李白|serious: 嗯。
: 灯没有灭。
> 后来的事，书上有。我把那一页按住了，没翻。
@image caotang
@hide libai_o
@hide zongshi
@set c1_sc none
@era 725 1500
@panel ledge
@goto me ledge_me now face=ledge_b
@goto libai ledge_b now face=sky
@pose me sit
@pose libai lie
@music lushan
@cam ledge wide
: 石台上，他还枕着胳膊，姿势都没变。
李白: 贾兄，过来，躺下。别看我，看上头。
@goto me ledge_b+-1.05,0,.15 face=sky
@pose me lie
-> ch1_yinhe

// ───────── 八、疑是 ─────────

## ch1_yinhe
@set c1_night
@cam sky wide
: 云开了一道缝，又开了一道。
李白: 你看那儿。瀑布从哪儿来，你就往哪儿看。
李白: 别看一大片。认准一滴，跟着它。
@cam sky far
@wait 1600
@set c1_yi both
@mode yinhe
@image yinhe
@music none
@cam libai near
@if flag.c1_yi=='water'
  @plate c1_yinhe
  李白: 水？……是水。水从哪儿来的？
@elif flag.c1_yi=='star'
  李白|surprise: 星？……是星。那我脸上湿的是什么？
@else
  李白: 不知道！对，就是这个，不知道！
@end
@pose libai sit
@cam libai close
: 他坐了起来。声音很轻，跟下午骂瀑布的不是一个人。
李白: 它……它是……
> 我知道那句。外婆教我的时候我五岁，还掉着门牙，漏风。
> [[有口井的地方|d_jingshui]]就有人会背这一句。他就差这一句。
? 告诉他
  -> ch1_line_told
? 什么也不说，等他
  -> ch1_line_wait

## ch1_line_told
@set told_line
@heart qi 1
@pose me sit
@cam libai~me near
我: 疑是银河落九天。
@wait 1300
@cam libai close
@face libai me
: 他慢慢转过头来。我第一次见他不笑的样子。
李白|serious: 这句子不是你想的。
我: ……
李白: 是我的。它有我的味道。你是从哪儿把它背来的？
? 很远的地方。那儿的小孩都会。
  李白|surprise: 都会？
  我: 掉门牙的都会。
  @face libai ledge_edge
  @hand libai libai/H rub=.02 2200 &
  : 他张着嘴，忽然背过身去揉了揉眼睛。
  李白: 有虫子。
  @face libai me
  @bond libai 3
? 你刚才说梦话说的。
  @act libai shake &
  李白: 我没睡着。
  我: 所以才稀奇。
  李白|laugh: ……好。不说拉倒。账先记着，跟阿婆的酒记在一起。
  @bond libai 2
@memo libai c1_told
-> ch1_poem

## ch1_line_wait
@set c1_waited
@heart jing 1
@cam libai~me mid
@hand me me/H 1800 &
: 我把那句话咽了下去。它在喉咙里烫了一下。
@look libai sky
@cam libai close
@wait 1500
: 他抬着头，嘴唇动了动，又动了动。
@wait 1100
李白: ……疑是银河，落九天。
@wait 1200
@look libai none
@emote libai ！
@face libai me
@pose me sit
@cam libai~me near
: 说完他自己先吓了一跳，回过头来找我。
李白|laugh: 贾兄！你听见没有？你听见了吧！
? 听见了。
  李白: 好，你听见了。那就不是我做梦。
? 瀑布太响，你再说一遍。
  @act libai cheer 2.4 at=falls_look &
  @sfx echo
  : 他站起来，对着整座山又喊了一遍。山也喊了一遍。
@bond libai 3
@memo libai c1_waited
-> ch1_poem

## ch1_poem
@set told_done
@cine c1_lushan
@poem c1_lushan
@codex a_lushan_year
@illus c1_lushan
@music lushan
@if flag.told_line
  @novel 最后一句是我告诉他的。我没忍住。说出口我就后悔了，像在考场上递了纸条。他盯着我看，说这句子不是你想的，是我的，你从哪儿背来的。所以这句诗到底是谁写的？他是从我这儿听来的，我是从外婆那儿学来的，外婆是从书上看来的，书上写着：李白。这个圈我后来想过很多次，没有找到接口。
@else
  @novel 我知道那句诗，全中国的孩子都知道。我一声没吭。他仰着头等，我看着他等。然后那七个字从他嘴里出来了，轻轻的，自己先吓了一跳。他回头找我，满脸都是水，问我听见没有。外婆，我听见了。我是第一个听见的。
@end
@cam libai~me near
李白|smile: 二十八个字。它总算说全了。
? 有几个字，想问问你。
  @ask c1_lushan
? 不问了。让它就这样。
  @heart jing 1
  李白: 对。问它，它又要吵。
-> ch1_thirst

// 三个高潮中间，放人自己走一段：下去打壶水
## ch1_thirst
@set c1_water go
李白: 喊渴了。你下去打壶水？我得看着它，怕它改主意。
@fade black 700
@panel pool
@goto me spot now face=falls_look
@goto cat spot_li now
@pose me idle
@fade clear 900
@if flag.leave_ch1=='pine'
  : 小松树还在。月光底下，影子比它自己高。
@elif flag.leave_ch1=='shoe'
  : 那只鞋挂在枝上，一荡一荡。底子上的洞，漏下来一颗星。
@elif flag.leave_ch1=='cup'
  @act me crouch 2 &
  : 我弯腰看了看石头缝。那只盏里积了一口水，晃着一颗星。
@else
  : 空地上落满了月光。没有人占。
@end
@cam free

## ch1_fill
@set c1_water full
@goto me shoe_near face=shoe_w
@cam me side
@prop wj at me/R model=gourd
@act me crouch 1.8 &
@sfx water
@fx drip shoe_w
: 我把壶按进水里。咕咚，咕咚，灌进去半壶星星。
@prop wj off
@cam free

## ch1_up
@if flag.c1_water!='full'
  : 壶还是空的。
@else
  @set c1_water done
  @fade black 700
  @panel ledge
  @goto me ledge_me now face=ledge_b
  @goto libai ledge_b now face=ledge_me
  @pose libai sit
  @fade clear 900
  @cam libai~me mid
  @prop wj at me/R model=gourd
  @prop wj to libai/R 320 arc=.05
  @act libai drink 1.8
  : 他喝了一口，没有往下咽。他不是在看天，是在看我上来的那条路。
  @prop wj off
  @novel 天黑透了，他喊渴，叫我下去打壶水。我把壶按进潭里，咕咚咕咚，灌进去半壶星星。爬上来的时候，他没有在看天，在看我上来的那条路。他说，贾兄，我作诗以前，你去哪儿了？我说没去哪儿。他说，你头上又有雪。
  -> ch1_yong
@end

// ───────── 九、说不说 ─────────

## ch1_yong
@pose libai sit
@pose me sit
@cam libai near
李白|serious: 贾兄。我作诗以前，你去哪儿了？
我: 没去哪儿。
@fx snow me/H .5
@cam libai~me near
@hand libai me/H 1500 &
@wait 700
@prop xue at libai/R model=snowbit
李白: 你头上又有雪。
@if flag.c1_xue=='dong'
  李白: 你又去了一趟冬天。……那边，有我没有？
@elif flag.c1_xue=='shou'
  @hand libai libai/H R 1200 &
  @wait 500
  @prop xue off
  : 他又拿指头蘸了一点，放进嘴里。
  李白|serious: 还是真的。……你那边，是冬天？
@else
  李白|serious: 今天第二回了。……你那边，是冬天？
@end
@prop xue off
@look libai ledge_edge
: 他问得很随便，眼睛没看我。
@cam libai~me near
? 告诉他：很多年以后，有人来请你。请三回。
  -> ch1_yong_yes
? 说件小事：往后谁请你三回，先看看鞋。
  -> ch1_yong_hint
? 没什么。山上风大。
  -> ch1_yong_no

## ch1_yong_yes
@set told_yong yes
@road c1_yong_yes
@heart qi 1
@look libai none
我: 也在这座山上。下着雪。你头发白了。
@hand libai libai/H L 1600 &
李白|serious: 我头发白了，还有人请？
我: 请了三回。
? 你别去。
  @set c1_yong_w dont
? 我没看见后来。
  @set c1_yong_w unsure
@cam libai near
@hand libai libai+-.1,.66,.42 R stay &
@look libai libai/R
@wait 600
李白|surprise: 三回……
@hand libai none
@look libai none
李白|smile: 那他们一定很看得起我。
@if flag.c1_yong_w=='dont'
  我: 你听见后半句没有？
  李白|serious: 听见了，别去。前半句我也听见了。
@else
  我: 我说的是，我不知道那是好事还是坏事。
  李白: 有人请，还能是坏事？
@end
@look libai libai/F
@hand libai libai/F LR stay &
李白|serious: 贾兄，我二十五了。还没人请过我一回。
@cam me near
@look me libai
> 我是想在坑边插块牌子。他看见的是：那儿有个坑，专门给他挖的。
@look me none
@look libai none
@cam libai~me near
@hand libai libai/B R stay &
李白|serious: 我记着了。我留神。……三回，是吧？
@memo libai c1_yong_yes
@novel 我告诉他了。我说很多年以后有人来请你，三回，别去。我以为我说的是“别去”，他听见的是“三回”。他二十五岁，在瀑布底下坐了三天，除了阿婆的酒账，还没有人请过他。我那句话本来是块挡路的石头，他捡起来，擦了擦，揣进怀里了。
-> ch1_after

## ch1_yong_hint
@set told_yong hint
@road c1_yong_hint
@heart jing 1
李白|serious: 鞋怎么了？
我: 看看它朝哪边。
李白: ……你这人说话，像庙里的签。
@hand libai libai/F 1500 &
: 他低头看自己的脚。
@if flag.leave_ch1=='shoe'
  李白: 我就一只。
  我: 往后会有两只的。
@end
李白|serious: 记住了。三回，看鞋。
@if flag.c1_shoes
  @hand libai xie2 1400 &
  @wait 600
  @prop xie2 at ledge_b+-.52,.01,.62 model=shoe rot=180
  @cam libai~me hands
  @wait 500
@end
李白|serious: 要是一只朝里，一只朝外呢？
@cam me near
> 我没说过这个。
我: ……那就先睡觉。
李白|laugh: 这个我会！
@memo libai c1_yong_hint
@novel 我没有把话说破。我说往后要是有人接连请你三回，先看看鞋。他当成一句笑话记下了，还问，要是一只朝里一只朝外呢。我后脊梁一凉。我看见的事一个字都没有说，他自己猜中了那双鞋。
-> ch1_after

## ch1_yong_no
@set told_yong no
@road c1_yong_no
@heart qing 1
李白|serious: 哦。
@hand libai me/B 1300 &
@wait 700
@prop xue at libai/R model=snowbit
@wait 500
@look libai libai/R
: 他把雪从我肩膀上拈下来，看着它在指头上化掉。
@prop xue off
@look libai me
@look me me/R
李白|serious: 你撒谎的时候，看自己的手。
@hand me me/F LR stay &
我: ……
李白|serious: 不问了。要是好事，你早憋不住了。
@look libai none
@hand libai libai+0,.72,.42 LR r=.15 stay &
@wait 500
: 他想了想，拿两只手比了一下，大概一尺。
李白: 这么大的事？
? （不动）
  @hand libai libai+0,.72,.42 LR r=.34 stay &
  @wait 500
  : 他又比大了一点。我还是没动。他把手放下了。
  @hand libai none
? （点点头）
  @act me nod &
  : 我点了头。其实不止。
  @hand libai none
李白|smile: 行。反正是往后的。往后的事，往后的我去管。他比我有经验。
@memo libai c1_yong_no
@novel 我什么也没说。我说山上风大。他把我肩上的雪拈下来看着它化，说你撒谎的时候看自己的手。他没有再问，只说，要是好事你早憋不住了。我一辈子都在补别人缺掉的字，那天晚上，是我自己把一个字抠了下来，藏在袖子里。
-> ch1_after

## ch1_after
@bond libai 2
@pose libai lie
@cam ledge wide
: 他睡着了，睡相很差，占了大半块石头。
: 石台边上那道缝，还翘着。
? 再看一眼
  -> ch1_echo
? 按平，不看了
  @heart jing 1
  : 我按到水声换了一个调子才松手。它没有再翘。
  -> ch1_dawn

## ch1_echo
@set c1_echo
@set c1_sc echo
@panel pool
@goto me hide now face=porch
@show libai_o hearth
@show zongshi lampside
@face zongshi hearth
@era 756 1800
: 还是那盏灯。
@cam hearth wide hold
@if flag.told_yong=='yes'
  宗氏: 还不睡？
  老李白|serious: 有个人早跟我说过，会来三回。
  宗氏: 他还说什么了？
  @if flag.c1_yong_w=='dont'
    老李白|serious: 说别去。
    宗氏: 那就别去。
  @else
    老李白|serious: 说他也不知道，是好是坏。
    宗氏: 那就是没说。
  @end
  老李白|serious: 可他说有三回。我等这三回，等了三十一年。
  @hand zongshi lamp7 1600 &
  @wait 500
  : 宗氏把灯拨亮了一点。
@elif flag.told_yong=='hint'
  @pose libai_o crouch
  @look libai_o shoes7
  : 老李白弯着腰，在看火边那两只鞋。
  老李白|serious: 三回，看鞋。一只朝里，一只朝外。……他怎么知道的？
  宗氏: 谁？
  老李白: 他说，那就先睡觉。
  // 不演：灯暗下去以后的事
  @cam porch wide hold
  : 他真的躺下了。过了一会儿，又坐了起来。
@else
  宗氏: 想什么呢？
  老李白|serious: 从前有个朋友，有句话没跟我说。
  宗氏: 什么话？
  老李白|serious: 没说嘛。我猜了三十一年，猜的都是好事。
  老李白|serious: 今天晚上，头一回猜着别的。
@end
@cam porch wide
: 天快亮了。鸡没有叫，雪太厚。
? （等他开门）
  @wait 1600
  : 等了一会儿。灯灭了，门没有开。
? （不等了，按平）
  @act me crouch 1.6 &
  > 他要是开门，我就会看见他往哪边走。
@hide libai_o
@hide zongshi
@set c1_sc none
@era 725 1500
-> ch1_dawn

// ───────── 十、长安见 ─────────

## ch1_dawn
@set c1_dawn
@time dawn
@panel tea
@pose me idle
@pose libai idle
@goto me bye_me now face=bye_li
@goto libai bye_li now face=bye_me
@cam start wide
: 天亮的时候，整座山都有颜色了。
@cam libai~me near
我: 你诗里写的是白天。可最后那句，是夜里看见的。
李白: 对啊。
我: 后来的人会以为你大白天看见了银河。
李白: 后来的人又不在这儿。
> 我在这儿。我把这句话记下了。
@face granny me
@cam granny~libai near
阿婆: 都要下山？那疯子也走？欠我的呢？
李白: 三壶。墙上写着呢，来日还以金樽。
阿婆: 四壶。
李白|surprise: ……四壶。
阿婆: 都去长安。长安装得下这么多人吗？
@if flag.granny_letter
  阿婆: 你要是碰见我儿子，左边眉毛断一截的，就是他。
@else
  阿婆: 你要是碰见个左边眉毛断一截的，跟他说……
  阿婆: 算了。跟他说茶寮还开着。
@end
? 我记着了。
  阿婆: 光记着没用，要碰得见。
? 谁的左边？
  @set c1_brow
  阿婆: 他的左边。你站对面，就是右边。别认反了。
@set c1_granny_bye
@cam libai mid
李白: 我想好了。先去金陵，再去扬州，最后，长安。
我: 去长安做什么？
李白: 让皇帝下来走两步，接我。
> 他说得像在说中午吃什么。十七年后，皇帝真的下来走了两步。
@if flag.told_line
  李白: 昨晚那句，我知道是我的。可我是从你嘴里听见的。这算什么？
@else
  李白: 昨晚那句，你在场。以后谁说不是我写的，你作证。
  我: 我作证。
@end
@cam me mid
@goto libai me+-1,0,0
@goto libai me+0,0,-1
@goto libai me+1,0,0 &
: 他绕着我走了一圈，又揪住我的袖子。
@goto libai me+.35,0,.7 face=me
@hand libai me/L R 1800 &
@cam libai~me near
李白: 这袍子，轻得像没有。
? 送你了。
  @set c1_jacket gift
  @bond libai 2
  李白|surprise: 真的？你可别反悔！
? 换点什么？
  @set c1_jacket trade
  @bond libai 1
  李白|laugh: 你倒会做买卖！我爹一定喜欢你。
? 山上冷，你拿着。
  @set c1_jacket care
  @bond libai 2
  @act libai think 1.6 &
  : 他本来在笑，听了这句，反而不笑了。
  李白|serious: ……出来这一年，你是头一个问我冷不冷的。
@memo libai c1_jacket
@act libai take 1.2 at=me &
@wait 600
@prop coat at libai/B model=puffer
@cam libai near
@hand libai libai+0,1.05,.24 R rub=.07 2600 &
: 他把羽绒服套在袍子外面，研究那条拉链。上，下，上，下。
@emote libai ！
李白|surprise: 它会咬人！
@cam libai mid
@goto libai me+1.5,0,.9 speed=.7 &
@plate c1_jacket
> 诗仙。穿着我的羽绒服。像一只刚学会走路的鹅。
@if flag.leave_ch1=='shoe'
  : 脚上一只布鞋，一只草鞋。草鞋是樵夫给的。
@end
@prop cup at libai/R model=jiuzhan
@cam libai~me hands
李白: 不白拿你的。给。
@prop cup to me/R 420 arc=.04
@item jiuzhan 1
@if flag.leave_ch1=='cup'
  : 剩下的那只酒盏。缺口跟石头缝里那只，对得上。
  李白: 你一只，山一只。我空着手，走得快。
@else
  : 一只旧酒盏，缺了个小口。
  李白: 我从家里带出来的。喝酒的时候把缺口转到外头，就看不出来。
@end
@prop cup off
@cam libai~me mid
李白: 长安见，贾兄。
我: 你怎么知道我会去长安？
李白|laugh: 谁不去长安？
@if flag.told_yong=='yes'
  @act libai wave &
  : 走出几步，他回头，冲我竖起三根指头。笑得很高兴。
@elif flag.told_yong=='hint'
  : 走出几步，他抬起一只脚，给我看鞋底。
@else
  : 走出几步，他回头，拿两只手比了一尺长。又冲我摇摇头，意思是不问。
@end
@goto libai exit &
@wait 1600
@cam start wide
: 他沙沙地走了，走出很远还在玩那条拉链。
-> ch1_exit

## ch1_exit
@cam me hands
: 我把酒盏翻过来。盏底是白的。
: 白从盏底漫出来，漫过我的手。
@novel 天亮后我们在茶寮分了手。他穿走了我的羽绒服，给了我一只缺口的旧酒盏，说长安见。他走路没个正形，衣服沙沙响，拐过弯还能听见拉链声。那年他二十五岁，还没有人知道他。我知道。我还知道一间草堂，一盏没有灭的灯。我差一点就喊出来了。
@quote 李白: 长安见，贾兄。
@unpaint
@fade paper 1600
@chapter ch2
