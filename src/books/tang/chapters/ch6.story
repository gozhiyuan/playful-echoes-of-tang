// 第六章 轻舟（V2 长卷）—— 白帝城，乾元二年春（759）与开元十三年春（725）
// 两层：759 是默认层；揭开是 725。旧层里的李白还不认识玩家（庐山是这年秋天），不许他看清脸，只许雾里说话。
// 进度 flag：c6_met c6_fare c6_free c6_fog c6_boarded c6_rapids('win'|'wet') c6_night c6_fire c6_boatman
// 三样“留”：leave_tree('tree'|'pier') leave_wine('beach'|'tea'|'tree') leave_word('等'|'归'|'轻')，至多两样：c6_one c6_two
// 手里拿着：c6_has_tree c6_has_wine c6_has_chisel
// 旧层小事：c6_paw(猫脚印) c6_swim(他不会水) c6_match(撮合) c6_song(听见歌) c6_third(第三层) c6_god(河神) c6_early(早到)
// 雾里那句：fog_line('jiangling'|'huilai'|'zhongjian'|'tianxia'|'silent'|'name'|'huangniu')，认不认：c6_confess('yes'|'no'|'ask')
// 念赦书信不信：c6_xin(yes|no|fold)  水边往西往东：c6_home(said|kept)  夜里三根柴：c6_log1 c6_log2 c6_log3
// 花时辰的事：种、埋、刻、绑橹、坐着听歌，各一个。章初三个时辰（ch6.js hours）。

## ch6_start
@peel off
@time dawn
@music gorge
@cg c6_layers push 5200
: 修复台上，这卷画我揭过。揭到白帝城，镊子停了。
: 这一段的绢有两层。底下也是白帝城，同一座山，同一个码头。
> 我在日志上写：疑为画了两遍。存疑，不动。
> 手没有写日志。手想知道，底下那层画的是哪一天。
@cg none
@cam start wide
: 脚下是一截城墙。城墙下面是云，云下面听得见江。
: 太阳还没出来，云先红了，从底下一层一层烧透上来。
@if flag.tm_done
  > 乾元二年，春。离长安那个地窖，两年。离沙丘那个院子，十三年。
@else
  > 乾元二年，春。离长安那个地窖，两年。离石门那个早上，十四年。
@end
@prop ph at me/R model=phone
@cam me near
@act me think 1.8 &
> 手机还剩百分之四。屏幕自己调暗了。
@prop ph off
@cam cat mid
: 墨团蹲在墙根底下，尾巴绕着脚，往江边看。
@cam libai wide
@act boatman scold 1.8 &
@act libai laugh 2.4 &
: 码头上有人吵架。准确地说，是一个人在骂，另一个人在笑。
> 那笑声我认得。
@cam free
@novel 纸边退下去的时候，我站在云上头。白帝城比我想的小，一截土墙，几户人家，全靠底下那片云撑着场面。天没亮透，云已经红了，红得很不庄重。我把上一回见他到今天，在心里算了算，十好几年。可我鞋底的泥还没干。

## ch6_got_caiyun
: 云从江面一直堆到城门口。有一朵停在台阶上，得绕着走。
> 他后来只用了三个字。我站在这儿，觉得三个字够了。

// ───────── 一、赦书 ─────────

## ch6_libai
@if !flag.c6_met
  -> ch6_meet
@elif !flag.c6_fare
  李白|smile: 去，跟那位骂人的老丈说说好话。我刚夸了他两句，价钱涨了。
@elif flag.c6_night
  -> ch6_fire
@elif !flag.c6_fog
  -> ch6_roam
@else
  -> ch6_ready
@end

## ch6_meet
@cam libai side
@act libai wave 1.6 &
李白|laugh: 贾兄！别端着了，快下来！
@goto me libai d=1.05
我: 你头都没抬，怎么知道是我？
@face libai player
@cam libai mid
李白|smile: 满天下就你一个人，走路像怕踩坏地。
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
  李白|serious: 是在去夜郎的路上。走到这儿，路没了。
李白|serious: 牢里四个月，你也没来看我一眼。
@wait 600
李白|serious: ……不说了。
@pose libai hold
李白|serious: 你先别说话。替我念个东西。
: 他从怀里摸出一张纸。折痕已经磨毛了，对着光能透过来。
李白|serious: 我念了四十几遍。我念的不作数。我念什么都像诗。
@pose me read
-> ch6_pardon

## ch6_pardon
@cam libai near
@image shezhi
@plate c6_pardon
: 起头几行是官话，绕了三个弯。要紧的在末尾。
? 往下念。
  我: “[[天下见禁囚徒|c6_zhe]]——”
? （不看纸，背给他听） {if again}
  我: “天下见禁囚徒——”
  李白|surprise: 你没看纸。
  我: 我眼神好。
  李白: 你眼睛闭着呢。
  @set c6_recite
? （先看他一眼）
  : 他把脸转开了，去看江。耳朵没有转开。
  我: “天下见禁囚徒——”
: 他闭着眼。嘴唇在动，比我快两个字。
? 接着念。
  我: “死罪从流——”
? 停一停。
  @set c6_slow
  : 江水响了一阵。他的嘴唇自己把下一句说完了，没有声音。
  我: “死罪从流——”
李白: 这句不是我。底下。
我: “流罪以下——”
? 一口气念完。
  我: “一切放免。”
? 停在这儿，看着他。
  @set c6_slow
  李白|serious: ……你存心的。
  李白|serious: 四十几遍，每回念到这儿，我都怕底下那句改了。
  @wait 900
  我: 没改。“一切放免。”
@pose me idle
@cam libai near
李白: 末了那四个字。再来一遍。
我: 一切放免。
@act libai laugh 2 &
李白|laugh: 一切！你听听这两个字。写诗的都不敢这么用。
@if flag.c6_slow
  @memo libai c6_pardon
@end
李白|normal: 你信吗？
? 信。盖着印呢。
  @set c6_xin yes
  @heart hao 1
  李白: 印我也有。刻得比这个好。
? 你不信？
  @set c6_xin no
  @heart qi 1
  李白|serious: 上回也说没事了。我出了牢门，还没住热一张床，又判了长流。
  李白|smile: 所以这回，我先笑着。笑错了再说。
? （把纸折好，放回他手里）
  @set c6_xin fold
  @heart jing 1
  @act me give 1.4 at=libai &
  : 沿着旧折痕折的。他低头看了看，没找到新的印子。
  李白: 你手真轻。它再折两回，就该断了。
@pose libai idle
@cam libai~me near
我: 为什么[[忽然放人|z_sheshu]]？
李白|serious: 关中大旱。皇帝着急，把犯人放了，跟老天赔个不是。
@cam libai near
李白|laugh: 我这辈子求过多少人啊。最后救我的，是不下雨。
@if flag.truth=='told'
  李白|normal: 你在黄河边跟我说过，天下要大乱。
  李白|serious: 我后来天天等你说错。等了十年。
  我: ……对不起。
  李白|smile: 赔什么礼。你又不是写的人，你是抄的人。
@elif flag.truth=='half'
  李白|normal: 那年你说，诗都在。没说人。
  我: ……嗯。
  @act libai laugh 1.8 &
  李白|laugh: 人也在！你看，你也有说漏的时候！
@else
  李白|normal: 那年我问你后来的事，你把手藏到膝盖底下，说不知道。
  @cam me near
  > 我把手从袖子里拿出来，又不知道该往哪儿放。
  李白|smile: 多谢你撒谎。那十年，我过得挺高兴。
@end
@bond libai 2
@act libai point 1.6 at=boatman &
@cam libai mid
李白: 好了，走。趁他们没反悔。
李白|smile: 只差一样，船钱。
@set c6_met
@quote 李白: 我这辈子求过多少人啊。最后救我的，是不下雨。
@novel 他让我念赦书。他自己念过四十几遍，说不作数，因为他念什么都像诗。我一句一句往下念，他闭着眼，嘴唇动得比我快。他说：“就好比梦里摔下悬崖，摔到一半，有人喊你吃早饭。”
@cam free

// ───────── 二、船钱，和一根断橹 ─────────

## ch6_boatman
@if !flag.c6_met
  @act boatman scold 1.8 at=me &
  老艄公: 靠边站，靠边站！这儿有个白毛神仙，还没跟我把账算清呢。
@elif !flag.c6_fare
  -> ch6_fare
@elif flag.c6_poem_done && !flag.c6_joke
  -> ch6_boatman_joke
@elif flag.c6_night && !flag.c6_boatman
  -> ch6_boatman_night
@elif flag.c6_night
  @act boatman beckon 1.6 &
  老艄公: 睡去。明儿再吐，朝下风头吐，给你留个体面。
@elif flag.leave_tree=='pier' && !flag.c6_oar_talk
  -> ch6_n_oar
@elif flag.c6_swim && !flag.c6_swim_talk
  -> ch6_n_swim
@elif flag.c6_match && !flag.c6_match_talk
  @set c6_match_talk
  @memo boatman c6_match
  @cam boatman near
  @look boatman tea
  老艄公: 你从茶棚下来的？她赶集回来没有？
  我: 没看见。
  @look boatman none
  @act boatman shake 1.5 &
  老艄公: 没回来好。……没回来，这一上午都没人骂我。
  @face boatman tea
  : 他往坡上看了三回。
@elif flag.c6_fog
  老艄公: 还磨蹭！雾散水就急，你当江是你家床头，几时躺都行？
@else
  @prop oar_broken at boatman/L model=oar_broken
  @act boatman scold 1.8 at=me &
  老艄公: 看我作甚？看橹！看它能自己长好不能！
@end

## ch6_fare
@cam boatman mid
@goto me boatman d=1.3
@act boatman scold 1.6 &
老艄公: 你跟他一道的？那你说说，天底下有没有这种客人。
老艄公: 我说船钱三百。他说，他能把我写进诗里。
@cam libai near
李白|smile: 三百年后都有人念。
@cam boatman near
@act boatman scold 2 &
老艄公: 诗能压舱不能？能堵漏不能？风来了，拿它当帆？
? 他真能。你信我。
  @heart hao 1
  老艄公|surprise: 哟。骗子还带搭伙的。
  李白|laugh: 你看，说实话就是这个下场。
? 我来付。（摸遍了口袋）
  @heart qing 1
  @hand me me/B 700
  @prop co at me/R model=coin
  : 我掏出一张地铁卡，一枚一元硬币，半包纸巾。
  @pass co me boatman
  @cam boatman near
  老艄公: 这个亮。啥钱？……菊花刻得倒细。
  > 他收下了那枚硬币。我不敢想以后哪位考古的同行会挖到它。
  @prop co off
  @set c6_coin
? 你不如问他，坐过几回船没吐。
  @heart qi 1
  @cam libai near
  李白|serious: 贾淳。
  @cam boatman near
  @act boatman laugh 1.8 &
  老艄公|laugh: 哈！晕船？早说！晕船的我最爱拉，不敢乱跑。
老艄公: 算了。看你这把白胡子，放回来的吧？
@prop sh at libai/R model=pardon
@hand libai libai/R L
@cam libai hands
: 李白没说话。那张纸在他手里又折了一折。
@prop sh off
@hand libai none
@cam boatman near
老艄公|normal: 上水的时候，我拉过好些个你这样的。
老艄公: 下水的，你头一个。
@cam boatman mid
老艄公: 不要钱。上来。那位白毛的，坐中间！你要敢站，我拿你当桅杆使。
@quote 老艄公: 上水的时候，我拉过好些个你这样的。下水的，你头一个。
@bond libai 1
@set c6_fare
@prop oar_broken at boatman/L model=oar_broken
@sfx hit_wood
@shake .4
: 他把橹往水里一送。橹断了。
@cam boatman mid
@act boatman scold 2.4 &
老艄公: 断！你再断！你祖宗是柴火，你也是柴火！
@cam libai near
李白|smile: 骂得真好。我都想记下来。
@cam boatman mid
老艄公: 没橹，走不了！雾没散，有橹也走不了！等着！
-> ch6_edge

## ch6_edge
@goto me post
@hand me post_w r=.17
@cam me~post_w near
: 我扶了一把码头的木桩。指甲底下，有什么翘起来一线。
@if flag.told_yong
  > 又起翘了。庐山那回是石头，这回是木桩。
@else
  > 起翘。裱过的画，两层没贴实，就是这个手感。
@end
? 揭一下。就看一眼。
  > 这话我跟主任说过很多次。
? 叫李白来看。
  @look libai post_w
  @cam libai near
  李白: 哪儿？……木头就是木头。
  @look libai none
  @cam post_w hands
  : 那一线，他看不见。
-> ch6_peel1

## ch6_peel1
@prop oar_broken off
@era 725
@time morning
@wait 900
: 木桩还在我手底下。是新的。
@cam boatman_y mid
@act boatman_y scold 2.4 &
船工: 断！你再断！你祖宗是柴火，你也是柴火！
: 同一个码头，同一根桩，同一句骂。骂人的这个二十出头，牙是齐的。
@cam boat_new near
: 岸边架着条新船，木屑还没扫。船头漆着一行字：开元十三年造。
> 日志写错了。不是画了两遍，是两天。中间隔着三十四年。
@if flag.told_yong
  > 这是春天。他要到秋天，才在庐山认得我。
@end
@face boatman_y me
@cam boatman_y near
船工|surprise: 你哪儿冒出来的？……手！桐油没干！
@prop palm_wet at post_w+.06,0,-.12,y rot=154
@hand me none
@cam post_w near
: 我抬起手。桩子上一个手印，五个指头，清清楚楚。
我: ……对不住。
船工: 算了，印都印了。你别再摸别的。
> 手一离开木桩，那层绢自己落了下来。
@prop palm_wet off
@era 759
@time dawn
@hand me none
@prop palm_old at post_w+.06,0,-.12,y rot=154
@goto me post_w+.89,0,-1.67 now face=post_w
@goto libai post_w+-.54,0,-.44 now face=post_w
@cam post_w near
: 木桩旧了，裂了三道口子。手印还在，让人摸得发亮。
@hand libai post_w+.06,0,-.12,y r=.05 stay
: 李白正把自己的手往上按。
我: 你干什么？
李白: 老丈说，上船前摸一摸，不晕。
@cam boatman mid
老艄公: 灵得很！三十多年了，多少人摸过！河神按的！
@hand libai none
@hand me me/L 900 &
@cam me near
> 我把那只手揣进了袖子里。
@image shouyin
@cam libai near
李白: 你身上怎么一股桐油味？
? 刚才摸了条新船。
  李白: 这码头上，哪来的新船？
? 那得问河神。
  @act libai laugh 1.4 &
  李白|laugh: 那你坐远些。我怕他认错人。
> 底下动一笔，上头就老三十四年。
> 天亮到起雾，约莫三个时辰。两只手，顶多留两样东西。
@set c6_free
@peel on
@novel 我扶着一根旧木桩，揭起来一线绢，底下是同一根木桩，新的。前后不到一碗茶的工夫，我在开元十三年按了一个手印，回头它已经被人摸了三十四年，摸得比铜器还亮。老艄公说那是河神按的，专治晕船。
@goto libai libai &
@cam free

// ───────── 三、旧层 · 725 ─────────

## ch6_old_post
: 新木桩。手印还湿着。

## ch6_y_boatman
@face boatman_y me
@cam boatman_y mid
@if flag.c6_y_helped
  @if flag.c6_match
    @hand boatman_y tea_pole LR h=1.45 r=.1 stay &
    船工: 橹？什么橹？你让让，我得去扶柱子。
  @else
    @prop sheng at boatman_y/L model=rope
    @hand boatman_y boatman_y/L R &
    @wait 500
    船工: 你那个扣，我又打了一遍。这回拽不开了，把我自己也系进去了。
  @end
@elif flag.c6_god
  @act boatman_y bow_deep 3 &
  @wait 900
  船工: 您老人家还有什么吩咐？……我每天一碗饭，成不成？
@else
  @prop duan at boatman_y/R model=oar_broken
  @act boatman_y scold 1.8 &
  船工: 新橹！上个月才打的！断在这儿，第三根了。
  @cam boatman_y~me near
  @look me boatman_y/L
  我: 三根都断在这儿？
  船工: 都断在这儿。你说邪门不邪门。
  @face boatman_y tea
  @cam boatman_y near
  @wait 500
  : 他说这话的时候没看橹。看的是坡上的茶棚。
  ? 帮他把橹绑上。（一个时辰） {if hour>0}
    @prop duan off
    -> ch6_y_help
  ? “你不会水。” {if again && knows.c6_swim}
    @prop duan off
    -> ch6_y_god
  ? 问他前头水急不急。
    @face boatman_y me
    @cam boatman_y~me near
    @emote boatman_y 闭眼
    船工: 急！不过我闭着眼都能过。
    @look me none
    我: 那你还是睁着。
    @emote boatman_y 睁眼
    @act boatman_y startle 1.1 &
    船工: ……我是睁着的。我就那么一说。
  ? 让他接着骂。
    @cam boatman_y mid
    @act boatman_y throw 1.3 at=boat &
    @wait 420
    @prop duan to boat+-1.6,0,1 480 arc=.5
    @sfx splash
    @fx splash boat+-1.6,0,1 .5
    @prop duan off
    @act boatman_y scold 2 &
    船工: 你祖宗十八代都是柴火！
@end
@look me none
@hand boatman_y none
@prop duan off
@prop sheng off
@cam free

## ch6_y_help
@hour
@goto me boatman_y d=.9
@pose me sit
@pose boatman_y sit
@prop ob at me~boatman_y model=oar_mend
@hand me me~boatman_y LR h=.3 &
@hand boatman_y me~boatman_y LR h=.3
@cam me hands
: 断口对断口，麻绳绕七圈。打结我在行。
@cam boatman_y~me near
船工: 你这扣怪。越拽越紧。
我: 捆书的。
船工: 书还会跑？教我。
: 他学了三遍。第三遍把自己的手指头捆进去了。
船工: 我跟你说个事，你别往外说。
船工|serious: 我不会水。
我: ……你是撑船的。
船工: 所以我撑得好啊！会水的才敢翻船。
@set c6_swim
@know c6_swim
@set c6_y_helped
@hand me none
@hand boatman_y none
@prop ob off
@goto tealady tea_pole+-.45,0,-.05 now face=tea_pole
@hand tealady tea_pole LR h=1.25 r=.1 stay &
@cam tealady mid
: 坡上，茶棚的娘子一个人扶着根柱子。柱子往左倒，她往右拽。
@cam boatman_y near
: 他也看见了。他把绳子绕了第八圈，第九圈。
? 喊他：“柱子要倒了！”
  @heart qing 1
  @set c6_match
  @set c6_fresh
  @road c6_match
  @pose boatman_y idle
  @goto boatman_y tea_post run &
  @cam boatman_y wide
  : 他橹也不要了，跑得比江水快。
  @wait 900
  @goto boatman_y tea_pole+.42,0,.12 now face=tea_pole
  @hand boatman_y tea_pole LR h=1.45 r=.1 stay &
  @cam tealady~boatman_y mid
  : 柱子没有倒。他还是扶住了。
  > 以后的事，不归我管。
  @hand boatman_y none
? 装作没看见。让他自己想。
  @heart jing 1
  : 第十圈。第十一圈。柱子她自己扶稳了。
  船工: ……绑得真结实。
  我: 嗯。
@pose me idle
@pose boatman_y idle
@novel 年轻的船工告诉我一件丢人的事：他不会水。我说你是撑船的，他说所以我撑得好，会水的才敢翻船。他的橹上个月才打的，三根都断在同一个码头。我没有问他为什么。他也没有问自己。
@cam free

## ch6_y_god
@cam boatman_y near
: 他的脸一下子白了。
船工|surprise: 谁跟你说的？
我: 你自己。
船工: 我没跟人说过！我娘都不知道！
: 他看看木桩上那个湿手印，又看看我，慢慢往后退。
船工: 您……您是江里那位？
? 不是，我是修书的。
  船工: 对对对，修书的。……江里也有书。
? （不说话，指指江水）
  @act me point 1.8 at=boat &
  @wait 700
  @pose boatman_y bow
  船工: 明白了！往后我慢慢撑！客人全坐中间！
@set c6_god
@road c6_god
@pose boatman_y idle
@cam free

## ch6_y_tea
@face tealady me
@cam tealady mid
@if !flag.c6_y_tea
  @set c6_y_tea
  茶棚娘子: 喝茶坐，不喝茶也坐。棚子没支好，站着的要挨砸。
  我: 就你一个人？
  茶棚娘子: 我男人下江去了，说十月回来。
  我: 哪年十月？
  茶棚娘子|smile: 你这人，一问就问到要紧的地方。
  茶棚娘子: 旁人叫我寡妇。我说，没见着人，不算。
@elif flag.c6_match
  茶棚娘子: 底下那个撑船的，扶着我的柱子，扶了半天了。
  茶棚娘子|smile: 柱子早稳了。我没告诉他。
@elif flag.c6_song
  茶棚娘子: 你又来了。这回可没什么好听的。
@else
  茶棚娘子: 坐。柱子今天比昨天直些。
@end
? 帮她搬酒坛。 {if !flag.c6_has_wine && !flag.leave_wine && !flag.c6_two && hour>0}
  @goto me tea_jars
  @act me hold 2.6
  : 十二坛。搬到第九坛，我想起来自己是修书的。
  @cam tealady~me near
  @act tealady give 1.4 at=me &
  茶棚娘子: 给，工钱。新酿的，别急着喝。
  我: 放多久好？
  茶棚娘子: 越久越好。放到你忘了，最好。
  @set c6_has_wine
  > 一坛酒，抱着。总得找个地方忘了它。
? 把酒埋在棚子后头。（一个时辰） {if flag.c6_has_wine && !flag.c6_two && hour>0}
  -> ch6_bury_tea
? 坐下来，不说话。（一个时辰） {if hour>0 && !flag.c6_song}
  -> ch6_y_song
? 要一碗茶。
  茶棚娘子: 葱多还是葱少？
  我: 有不放葱的吗？
  茶棚娘子: 那叫热水。
? 走了。
  茶棚娘子: 慢走。看着灰浆。
@cam free

## ch6_y_song
@hour
@goto me tea_seat
@pose me sit
@prop c6_xi at tealady/L model=bowl
@hand tealady tealady+0,1.02,.36 LR rub=.04 stay &
@cam tealady hands
: 我坐下。她看我一眼，接着洗碗。
? 跟她说点什么。
  -> ch6_y_songmiss
? 再坐一会儿。
  @wait 1200
  : 第七只碗。第八只碗。底下骂橹的声音，慢慢远了。
? 问她碗怎么这么多。
  -> ch6_y_songmiss
? 再坐一会儿。
  @wait 1500
  : 太阳挪过一根柱子。她忘了我在这儿。
@cam tealady near
@plate c6_song
茶棚娘子: “巴水急如箭，巴船去若飞。”
: 说不上调子，跟说话差不多轻。碗一只一只扣过来。
@prop c6_xi off
@hand tealady none
茶棚娘子: “十月三千里，郎行几岁归。”
@wait 1200
> 这首我修过。集子上写着：李白，[[《巴女词》|c6_banu]]。
> 集子上没写，是谁先唱的。
@cam tealady~me near
茶棚娘子|surprise: 你还在啊？
我: 在。
茶棚娘子: 那你刚才什么也没听见。
我: 没听见。
@set c6_song
@know c6_song
@poem c6_banu
@image bage
@codex c6_banu
@road c6_song
@heart jing 1
@pose me idle
@novel 我在茶棚里坐了一个时辰，什么也没干，听见一个洗碗的女人念了四句话。后来的集子里，这四句归在李白名下。我修那一页的时候，还在“郎行几岁归”旁边补过一个虫眼。纸上看不出来，这句话是对着一摞碗说的。
@cam free

## ch6_y_songmiss
@prop c6_xi off
@hand tealady none
茶棚娘子|smile: 你看，正要想起个什么，叫你一说，没了。
茶棚娘子: 碗也洗完了。
@act tealady give 1.3 &
: 她把水泼在地上。这个时辰就这么过去了。
@pose me idle
@cam free

## ch6_bury_tea
@goto me tea_back
@act me crouch 2.4
@sfx dig
: 棚子后头，第三根柱子底下。
茶棚娘子: 埋那儿啊？上岸歇脚的客人，鼻子都灵。
我: 不要紧。
> 我那时候是这么想的。
@set leave_wine tea
@road c6_wine_tea
-> ch6_left

## ch6_y_child
@face child me
@cam child mid
@if flag.leave_tree
  卖苗的孩子: 栽了？浇水没有？……算了，江边的，它自己会喝。
@elif flag.c6_has_tree
  卖苗的孩子: 怎么还抱着？它又不是猫。
@elif flag.c6_two
  卖苗的孩子: 你手上没地方了。明年再来买。
@else
  卖苗的孩子: [[黄葛|c6_huangge]]！好活！插根筷子都活！
  我: 筷子也活？
  卖苗的孩子: 我家的筷子，长过叶子。
  ? 拿半包纸巾跟他换。
    @pass ts me child model=tissue
    卖苗的孩子: 这是啥？
    我: 抽一张，还有一张。
    @hand child child/R L &
    @cam child near
    : 他抽了一张。又抽一张。一直抽到没有了。
    @hand child none
    卖苗的孩子: ……没了。
    我: 嗯。都这样。
    @prop ts off
    @cam child~me near
    卖苗的孩子: 给。我爷说，哪个季节栽它，它就哪个季节落叶。
    @pass sp child me model=sapling
    卖苗的孩子: 你今天栽，它往后年年春天掉叶子。别人笑它，你别管。
    @prop sp off
    @set c6_has_tree
  ? 先不要。
    卖苗的孩子: 那你看着它点儿。它想跟你走。
@end
@cam free

## ch6_y_mason
@face mason me
@cam mason mid
@if !flag.c6_y_mason
  @set c6_y_mason
  石匠|serious: 绕着走！灰浆没干！
  : 石阶是新凿的，棱角能割手。
@elif flag.leave_word
  石匠: 凿子还我。……刃都叫你啃豁了。
@else
  石匠: 看着脚底下。
@end
? 跟他借一把凿子。 {if !flag.c6_has_chisel && !flag.leave_word && !flag.c6_two && hour>0}
  石匠: 刻什么？
  我: 刻个字。
  石匠: 刻深点。浅的，三十年就没了。
  我: 三十四年呢？
  石匠: ……那再深点。
  @pass cz mason me model=chisel
  @prop cz off
  @set c6_has_chisel
? 把墨团往前推一推。 {if !flag.c6_paw}
  @hand me cat 700
  @goto cat steps_wet
  @cam cat near
  : 墨团在湿灰浆上走了四步，回头看了看自己的字。
  @cam mason near
  石匠: ……
  石匠|smile: 算了。就当是花样。
  @set c6_paw
  @heart qi 1
? 夸他凿得直。
  石匠: 直有什么用。人走路，都往中间踩。
  石匠: 等中间踩凹了，这台阶才算成了。
? 绕着走。
  : 我贴着边走了过去。
@cam free

## ch6_y_rock
@cam rock mid
@if flag.leave_word
  : 刚刻的那个字，石粉还是白的。水上来舔了一下，又回去了。
@else
  : 水边一块大石头，光的。雨走过，猴子走过，字还没有来过。
@end
@if hour<1
  : 雾从江心起来了。
@end
? 刻一个字。（一个时辰） {if flag.c6_has_chisel && !flag.c6_two && hour>0}
  -> ch6_carve
? 坐下来，等雾。 {if !again || !knows.c6_fog || hour<1}
  @if hour>0
    > 剩下的时辰，就这么给了江水。
  @end
  -> ch6_fog
? 坐下来。我知道雾里会来一条船。 {if again && knows.c6_fog && hour>0}
  @set c6_early
  @road c6_early
  -> ch6_early
? 再走走。
  : 石头不着急。
@cam free

## ch6_carve
@goto me rock_w d=.62
@hand me rock_w L r=.04
@cam me hands
> 刻什么？这一层的人都要看它三十四年。
? 等
  @set leave_word 等
? 归
  @set leave_word 归
? 轻
  @set leave_word 轻
? 还没想好。
  @hand me none
  : 我把凿子又揣了回去。
  @cam free
  -> ch6_y_rock
@prop cz at me/L model=chisel
@act me knock 2.4 &
@fx dust rock_w 1
@mode stroke
@prop cz off
@hand me rock_w r=.04
@cam me hands
@if flag.leave_word=='等'
  : 头两笔凿滑了。竹字头，看着像草字头。
  > 就这样吧。草也是要等的。
@elif flag.leave_word=='归'
  @goto mason rock+1.2,0,0
  @face mason rock
  : 石匠路过，站住了。
  石匠: 你这字，缺胳膊。
  我: 我们那儿就这么写。
  石匠: 你们那儿，日子挺紧。
@else
  @goto mason rock+1.2,0,0
  @face mason rock
  : 石匠路过，站住了。
  石匠: 你这个字，偷工。
  我: 它是个“轻”。
  石匠|smile: ……那倒是有理。
@end
@set c6_has_chisel false
@hand me none
@road c6_word
-> ch6_left

## ch6_y_beach
@cam beach mid
: 江滩上晒着网。新船架在滚木上，肚子上画了头牛，黄颜料还没干。
> 画的是下游那块石头。上水的船都怕它，先画下来，坐在上头。
@if flag.c6_has_wine && !flag.c6_two && hour>0
  ? 把酒埋在滩上。（一个时辰）
    @act me crouch 2.4
    @sfx dig
    : 沙子好挖。坛子放下去，水就从底下渗上来。
    @set leave_wine beach
    @road c6_wine_beach
    -> ch6_left
  ? 换个地方。
    : 抱着坛子走沙地，一步一个坑。
@end
@cam free

## ch6_y_tree
@cam tree wide
@if flag.leave_tree=='tree'
  : 一根筷子粗的苗，两片叶子。风一来，它先站稳，再晃。
@else
  : 半山腰一块平地。什么也没有，所以什么都看得见。整条江都在脚底下。
@end
@if (flag.c6_has_tree || flag.c6_has_wine) && !flag.c6_two && hour>0
  ? 把树苗种在这儿。（一个时辰） {if flag.c6_has_tree}
    @act me crouch 2.6
    @sfx dig
    : 坑挖得不深。我把它扶正，它自己又歪了一点。
    @set leave_tree tree
    @road c6_tree_hill
    @set c6_has_tree false
    -> ch6_left
  ? 把酒埋在这儿。（一个时辰） {if flag.c6_has_wine}
    @act me crouch 2.6
    @sfx dig
    @if flag.leave_tree=='tree'
      : 就埋在苗底下。树要是渴了，兴许会尝一口。
    @else
      : 离江远，离人也远。我数了步子，从石阶过来，三十四步。
    @end
    @set leave_wine tree
    @road c6_wine_tree
    -> ch6_left
  ? 换个地方。
    : 风把平地扫了一遍，算是留座。
@end
@cam free

## ch6_y_pier
@cam pier mid
: 新木头，踩上去还会叫。码头边有一小块泥地，没铺板。
@if flag.c6_has_tree && !flag.c6_two && hour>0
  ? 把树苗种在码头边。（一个时辰）
    @act me crouch 2.6
    @sfx dig
    船工: 种那儿？来往的船都拿它拴绳子。
    我: 那它就长结实点。
    @set leave_tree pier
    @road c6_tree_pier
    @set c6_has_tree false
    -> ch6_left
  ? 换个地方。
    : 苗在我怀里抖了抖叶子。
@end
@cam free

// 每留一样都走这里：花一个时辰，记数
## ch6_left
@hour
@set c6_fresh
@if flag.leave_wine
  @set c6_has_wine false
@end
@if flag.c6_one
  @set c6_two
  @set c6_has_tree false
  @set c6_has_wine false
  @set c6_has_chisel false
  > 两样了。手里空出来，倒有点不习惯。
@else
  @set c6_one
  > 上头那一层，这会儿已经过了三十四年。
@end
@if hour<1
  @cam rock wide
  : 江心起了一线白。雾要来了。
@end
@cam free

## ch6_y_gate
@cam gate wide
@if !flag.c6_gate1
  @set c6_gate1
  : 云海铺到墙根。城是空的，门开着，没人进，也没人出。
  : 墙土里夹着碎瓦。公孙述在这儿称过帝，说井里冒白气，是白龙。
  > 于是叫[[白帝城|z_baidicheng]]。一口井冒气，管了两千年。
  @codex z_baidicheng
@elif flag.c6_gate2 && !flag.c6_third
  : 我来回揭了几趟，墙根这一块，绢起了毛。
  : 毛边底下，又翘起来一线。
  > 这一层底下，还有。
  ? 揭。
    -> ch6_third
  ? 按回去。
    @hand me me+0,.12,.5
    @cam me hands
    : 我按了按。它不肯平。
    @hand me none
@elif flag.c6_third
  : 墙根那一线，贴得很平。不知道的人看不出来。
@else
  : 云海还在。空城还空着。
@end
@cam free

## ch6_third
@music none
@cg c6_third pull 8000
: 没有颜色，只有墨线。一间屋，一盏灯。
: 一个人躺着，一个人跪着。边上站着个孩子，不知道该看谁。
@wait 1200
> [[永安宫|c6_yongan]]。章武三年。
> 墨比上头两层都重。画的人，一笔都没有改过。
? 再看一眼。
  : 躺着的那个人伸着手，不知道是要拉谁，还是要推谁。
  > 这一层，不是我的活儿。
? 盖上。
  > 有的画，揭到这儿就行了。
@cg none
@music gorge
@cam me hands
@hand me me+0,.95,.42 LR rub=.09 2600 &
@wait 500
: 我把它按回去。按了三遍，才按平。
@set c6_third
@know c6_third
@image yongdeng
@codex c6_yongan
@road c6_third
@heart jing 1
@cam free

// ───────── 四、新层 · 759，看后果 ─────────

// 落回 759 的第一眼：刚才留下的东西，老成了什么样（ch6.js onEra 触发；雾散后也补看一次）
## ch6_see
@set c6_fresh false
@if flag.leave_tree && !flag.c6_saw_tree
  @set c6_saw_tree
  @if flag.leave_tree=='tree'
    @cam tree wide
    @wait 1200
    : 半坡上那块空地，没有了。
    : 站着一棵树。它落下一片叶子。
  @else
    @cam pier mid
    @wait 1200
    : 码头边多了个树桩，坐得下两个人。
    @goto boatman boatman now face=boatman+0,0,2
    @look boatman boatman+0,1.1,.5
    @prop oar_old at boatman+.04,0,.38 model=oar_old
    @hand boatman boatman+.08,.92,.34 L stay &
    @hand boatman boatman+.04,1.18,.34 R rub=.08 stay &
    @cam boatman mid
    @wait 600
    > 树呢？……老艄公在擦一根黑亮的橹。
  @end
@end
@if flag.leave_wine && !flag.c6_saw_wine
  @set c6_saw_wine
  @if flag.leave_wine=='tea'
    @cam iou near cut
    @wait 900
    : 茶棚墙上多了张纸，熏得漆黑。
  @elif flag.leave_wine=='beach'
    @cam beach mid
    @wait 900
    : 江滩上多了一汪水，方方正正，正好一只坛子大。
  @else
    @cam tree mid
    @wait 900
    : 半坡上，风里有一点酒味。只有一点。
  @end
@end
@if flag.leave_word && !flag.c6_saw_word
  @set c6_saw_word
  @cam rock_w near cut
  @wait 900
  : 大石头长了青苔。青苔底下，是我的字。
@end
@if flag.c6_match && !flag.c6_saw_match
  @set c6_saw_match
  @cam teagirl mid
  @act teagirl beckon 1.8 at=boatman &
  @wait 900
  : 坡上有人喊：“爷！吃饭！”
  @cam boatman mid
  @face boatman tea
  : 码头上的骂声停了一下。
  > 早上他还是一个人。
@end
@hand boatman none
@look boatman none
@prop oar_old off
@cam free

## ch6_n_post
@cam post_w near
: 手印的五个指头，磨得比桩子别处都亮。
@if flag.c6_god
  : 桩子底下摆着一碗米饭，还冒着气。
  老艄公: 别动！供河神的！一天一碗，三十四年没断过！
  李白: ……今天那碗不是给客人的？
  @act libai wipe 1.6 &
  @cam libai near
  : 他把嘴角的饭粒抹掉了。
@else
  @goto me post_w+-.54,0,-.44 face=post_w
  @hand me post_w+.06,0,-.12,y r=.05
  @cam post_w near
  : 我把手放上去。一点不差。
  @hand me none
@end
@cam free

## ch6_n_pier
@cam pier mid
@if flag.leave_tree=='pier'
  : 码头边一个树桩，两个人都抱不过来。桩面让人坐得溜光。
  > 我种的时候，它有两片叶子。
  老艄公: 坐你的。那是客座。
@else
  : 旧木头，不叫了。踩上去只是沉一沉。
@end
@cam free

## ch6_n_oar
@set c6_oar_talk
@act boatman pickup 1.2
@prop oar_new at boatman/R model=oar_old
@hand boatman boatman/R L &
@cam boatman mid
: 他从舱底抽出另一根橹。黑亮黑亮的，柄上磨出两只手的窝。
老艄公: 断的那根是杉木。这根是黄葛。
我: 黄葛木软，不是做橹的料。
老艄公|surprise: 哟，懂行。人人都这么说。
老艄公: 三十多年前，不知哪个闲人在这儿插了根棍子。
老艄公: 它长起来，拴船，勒得一身是疤。前些年大水，把它推倒了。
@cam boatman near
老艄公: 我没舍得烧，做了根橹。这根木头不认命，下水从不断。
> 我看了看它的疤。绳子勒的，一道一道，都长好了。
我: 那你刚才怎么用杉木？
老艄公: 好东西，能随便使吗？……今天使。
@prop oar_new off
@image jiulu
@memo boatman c6_oar
@pose boatman idle
@cam free

## ch6_n_swim
@set c6_swim_talk
@cam boatman~me near
? 你那个扣，打得怪。
  @face boatman me
  @prop rp at boatman/R model=rope scale=1.3
  @hand boatman boatman+0,1.08,.42 LR stay
  @cam boatman hands
  : 他手里的麻绳，绕七圈，越拽越紧。
  老艄公: 年轻时候一个外乡人教的。脸记不得了，手白，不像干活的。
  @look boatman me/R
  @hand me me/L 1200 &
  @cam me hands
  : 他看了一眼我的手。我又把它揣了回去。
  @look boatman none
  @prop rp off
  @hand boatman none
? （压低声音）你还是不会水。
  @cam boatman near
  老艄公|surprise: 谁说的！
  老艄公: ……小点声。
@cam boatman near
老艄公: 那我也跟你说一句。我不会水。
老艄公: 所以谁上我的船，都得坐中间。掉下去一个，我救不了。
老艄公|normal: 四十年，一个也没掉下去过。
> 原来他骂人，是这个意思。
@memo boatman c6_swim
@road c6_swim
@heart qing 1
@quote 老艄公: 掉下去一个，我救不了。所以都得坐中间。
@novel 老艄公骂了一辈子“坐中间”。上他船的人都当他脾气坏。其实是他不会水，掉下去一个，他救不了，只好在还没掉下去的时候就开始骂。他撑了四十年，一个也没有掉。
@cam free

## ch6_n_rock
@hand me rock_w r=.04 rub=.05 &
@cam rock_w near
@wait 700
@if !flag.c6_nrock
  @set c6_nrock
  : 石头腰上一圈一圈的槽，手指能放进去。
  > 是纤绳勒的。绳子换过几百根，石头就这一块。
  @image qianhen
@end
@if flag.leave_word
  @image zitai
@end
@if flag.leave_word=='等'
  : “等”字长满青苔，竹字头还是像草字头。水正好齐着底下那个“寸”。
  @cam boatman near
  @act boatman point 2.6 at=rock_w &
  老艄公: 等字石！水淹到草头，谁也别走。退到寸字底下，走！
  @act boatman nod 1.2 at=me &
  老艄公: 三十多年，这码头上就它说话算数。
  @if !flag.c6_fog
    @cam rock_w near
    > 水再退一指，就到“寸”底下了。
  @end
@elif flag.leave_word=='归'
  : “归”字长了青苔。旁边多出几行小字，都刻得比我好。
  : “此字何意？”底下一行：“不识。”
  : 再底下：“想是歸字。刻的人急着走。”
  > 三十四年，三个人，替我开了个会。
@elif flag.leave_word=='轻'
  : “轻”字长了青苔，周围一圈摸得发亮。
  @cam boatman near
  @act boatman shake 1.5 at=me &
  老艄公: 没人认得！老辈传下来的，水齐着它，船最好走。
  @act boatman pat 1.8 &
  老艄公: 新嫁娘的船，都来摸一把。你别笑。
  @cam rock_w near
  > 没人认得，可是都用对了。
@else
  : 石头光着。水在底下，一遍一遍地看它。
@end
@if flag.leave_word && !flag.c6_word_seen
  @set c6_word_seen
@end
@hand me none
@cam free

## ch6_n_steps
@cam steps mid
: 台阶磨圆了，中间凹下去一条，积着昨夜的雨。
@if flag.c6_y_mason
  > 都往中间踩了。石匠说，这才算成了。
@else
  > 不知道刚凿出来的时候，是什么样子。
@end
@if flag.c6_paw
  @cam cat near
  : 第六级上有四个梅花印，汪着水。
  @goto cat steps
  : 墨团把前脚放进去试了试。正好。
@end
@cam steps_wet near
: 积雨里映着一扇窗，点着蜡烛。
> 我抬头看。崖上没有人家。
@lead yeyu
@cam free

## ch6_n_beach
@cam beach mid
: 船烂在滩上，剩几根肋骨。船底那头牛还在，只剩一只眼。
@if flag.leave_wine=='beach'
  : 埋酒的地方是一汪水。坛子没了。
  > 江拿走的。江不写欠条。
@else
  : 一排拴船石立在水边。
@end
@cam free

## ch6_n_tree
@cam tree wide
@if flag.leave_tree=='tree'
  : 一棵大黄葛，根把半个坡都抱住了。大春天的，它在落叶子。
  : 金黄的，一片，隔一会儿，又一片。
  > 我种的时候，两片叶子。它一片一片，还了三十四年。
  @image dashu
  @if flag.leave_wine=='tree'
    : 树根中间露出一截坛子口。它把那坛酒抱在怀里了。
  @end
@elif flag.leave_wine=='tree'
  : 平地上长满了草。从石阶过来，三十四步，那儿的草比别处绿。
@else
  : 平地还是平地，草换过三十几茬了。这儿看得见整条江。
@end
@cam free

## ch6_n_gate
@cam gate wide
: 云海没变。城头多了面旗，破得只剩一条边，还在动。
@if flag.c6_gate1 && !flag.c6_gate2
  @set c6_gate2
  : 墙根这一块，绢有点起毛。大概是我揭得太勤。
@end
@if flag.leave_tree && !flag.c6_guard
  @set c6_guard
  @goto me guard d=1.4
  @cam guard mid
  @act guard point 2.6 at=child &
  守城的汉子: 我小时候卖出去过一棵黄葛苗。就在底下。
  @cam guard near
  @act guard take 1.3 at=me &
  守城的汉子: 买主给了我一沓白纸，抽一张，还有一张。
  我: 后来呢？
  守城的汉子: 后来没有了。可我跟人讲了三十多年，没一个信。
  @hand me me/B 700
  @prop zhi at me/R model=tissue
  @cam me~guard near
  @act me give 1.4 at=guard &
  @wait 500
  @look guard me/R
  @emote guard ！
  我: 我信。
  @wait 900
  @prop zhi off
  @look guard none
@elif !flag.c6_guard0 && !flag.leave_tree
  @set c6_guard0
  @cam guard mid
  @look guard gate_sky
  守城的汉子: 没人来攻，也没人叫我守。我看云。
@end
@cam free

## ch6_n_tea
@face teagirl me
@if !flag.c6_n_tea
  @set c6_n_tea
  @prop wan at teagirl/L model=bowl scale=1.3
  @prop hu at teagirl/R model=teapot
  @goto teagirl tea_tab d=.62 &
  @cam teagirl~me mid
  @wait 1900
  @prop wan to tea_tab 300 arc=.04
  @act teagirl give 1.4 at=tea_tab &
  @sfx pour
  @fx drip tea_tab+0,.14,0,y .5
  @wait 700
  @if flag.c6_match
    茶棚丫头: 茶一文，钱搁碗底下。我爷在底下骂人呢，听见没有？
    我: 听见了。
    @look teagirl boatman
    茶棚丫头: 那就好。哪天没听见，我奶奶就得下去看看。
    @look teagirl me
    我: 你奶奶呢？
    茶棚丫头: 赶集去了。她嫌我爷在家，碎碗。
    @act teagirl scold 1.4 at=me &
    @wait 900
    @goto teagirl tea_pole+.42,0,.25 face=tea_pole &
    @wait 900
    @cam teagirl mid
    @hand teagirl tea_pole h=1.25 r=.1 rub=.04 stay &
    @wait 500
    : 第三根柱子上，有一块让手扶出来的亮。
    > 橹不断了。他也没走远。
  @else
    茶棚丫头: 茶一文，钱搁碗底下。
    我: 从前这儿有位娘子。
    @look teagirl tea_pole
    茶棚丫头: 我娘盘下来的。那位娘子收了棚子，下江找人去了。
    我: 找着没有？
    @look teagirl me
    @act teagirl shake 1.5 &
    茶棚丫头: 不知道。没回来，兴许就是找着了。
    > 没见着人，不算。
  @end
  @look teagirl none
  @hand teagirl none
  @prop hu off
  @prop wan off
@elif flag.c6_match && !flag.c6_tea_new
  -> ch6_n_teanew
@else
  @cam teagirl mid
  @act teagirl wipe 2 &
  茶棚丫头: 又是你。茶钱还在碗底下呢，没跑。
@end
@if flag.c6_match
  @set c6_tea_new
@end
@if flag.leave_wine=='tea' && !flag.c6_iou
  -> ch6_n_iou
@end
@cam free

// 先见过“盘下来的”，再回旧层撮合，回来人就换了
## ch6_n_teanew
@set c6_tea_new
@cam teagirl near
: 还是那件围裙。眉毛换了一双。这双我见过。
茶棚丫头: 看什么？我爷说，盯着人看的，都是想赊账的。
我: 你爷是——
@cam boatman wide
@act boatman scold 1.8 &
: 底下，老艄公正在骂一根橹。
茶棚丫头: 喏。骂人那个。
> 刚才还没有他的。
@if flag.leave_wine=='tea' && !flag.c6_iou
  -> ch6_n_iou
@end
@cam free

## ch6_n_iou
@cam iou near
: 墙上钉着张纸，让灶烟熏得漆黑。
茶棚丫头: 早年有人偷挖了一坛酒，还留了条子。三十多年，没人来认。
茶棚丫头: 老话说了，谁来认，先白吃一顿。敢回来认账的，准是没钱了。
? 呵一口气，把浮灰揉掉。
  @hand me iou r=.05
  @cam me hands
  @wait 700
  @prop iou_clean at iou
  @hand me none
  : 墨从灰底下露出来。字很大，很得意。
  : “借酒一坛，来日十倍还。蜀人李白。”
  > 他的欠条，我不是头一回见。
  @set c6_iou
  @know c6_iou
  @image qiantiao
  茶棚丫头|surprise: 哎！它能擦啊？
? 先不动它。
  : 纸脆成这样，一碰就掉渣。我把手收了回来。
@cam free

// 自由走动时跟李白说话
## ch6_roam
@if flag.leave_tree=='tree' && !flag.c6_shade
  -> ch6_shade
@elif flag.c6_iou && !flag.c6_iou_paid
  -> ch6_iou_pay
@elif flag.leave_word && !flag.c6_word_talk
  -> ch6_wordtalk
@elif flag.c6_paw && !flag.c6_paw_talk
  @set c6_paw_talk
  @cam libai near
  李白: 台阶上有虎脚印。小的。
  李白: 老丈说，三十多年前来过一只虎崽子。
  @cam cat mid
  : 墨团在舔脚。
@elif !flag.c6_roam1
  @set c6_roam1
  @cam libai near
  李白: 你去哪儿了？刚说一句话，你就没影了。
  我: 就在这儿。
  李白: 身上一股新木头味儿。这码头上哪有新木头。
  李白|smile: 去吧去吧。我看着船。它不走，我也不走。
@elif !flag.c6_roam2
  @set c6_roam2
  @hand libai libai/B 600
  @prop sh at libai/R model=pardon
  @pose libai read
  @cam libai hands
  : 他又把那张纸掏出来，看了一眼，放回去。
  @pose libai idle
  @prop sh off
  @hand libai libai/B 600 &
  李白: 看看还在不在。
@else
  李白: 雾还没散。你再转转。
@end
@cam free

## ch6_shade
@set c6_shade
@image dashu
@goto me tree_seat face=libai
@pose me sit
@cam libai mid
@plate c6_tree
: 他坐在树根上。叶子落在他头上，他不掸。
李白: 这棵树怪。春天掉叶子。
我: 兴许种它的人是春天来的。
李白: 那人够急的，不肯等到秋天。
@cam libai near
李白: 贾兄，我跟你说句实话。
李白|serious: 接了赦书，我没敢笑。先看了看后头有没有人。
李白|serious: 笑，是后来补的。
? 现在没人。不笑也行。
  @heart qing 1
  @bond libai 3
  : 他就不笑了。坐了一会儿，脸上空空的，倒年轻了几岁。
  李白: ……这么着，还挺省力气。
? 补得挺像。
  @heart hao 1
  @bond libai 2
  李白|laugh: 练了半辈子！在翰林院练的！
? （不说话，替他看着后头）
  @heart jing 1
  @bond libai 3
  @look me gate
  @face me gate
  @wait 600
  李白: 有人吗？
  我: 没有。就一只猫。
  李白: 那行。
@memo libai c6_shade
@pose me idle
@novel 那棵树是我早上种的，现在两个人坐在它底下还嫌宽。它在春天落叶子，别的树都在长。他坐了一会儿，说赦书来的时候他没敢笑，先回头看了看，笑是后来补上的。他说得很平常，像说鞋是后来补的。
@cam free

## ch6_iou_pay
@set c6_iou_paid
@goto me libai d=1.05
@cam libai~me near
我: 你在这儿欠过一坛酒。
李白: 胡说。……什么酒？
我: 埋在茶棚后头的。
@cam libai near
李白|surprise: 那不是地里长的？
我: 地里不长酒。
李白: 那年我船在这儿歇脚，闻着味儿刨出来的。我高兴了一路！
李白: 我逢人就说，夔门的土里长酒！
@goto libai tea
@goto me tea_seat
@goto teagirl libai d=1.2
@cam teagirl~libai mid
茶棚丫头: 十坛。
李白: 十倍？谁写的？
茶棚丫头: 你写的。
李白|serious: 年轻人说的话，怎么能当真。
@act teagirl laugh 1.6 &
茶棚丫头: 坐下吃饭。条子上没写利息，算你走运。
@pose libai sit
@pose me sit
@cam libai near
: 一碗汤饼，卧了两个蛋。他吃得很慢。
李白: 人家欠账，挨打。我欠账，挨了一顿饭。
李白: 这地方，难怪我出门的时候那么高兴。
@bond libai 3
@memo libai c6_iou
@pose me idle
@pose libai idle
@novel 我在开元十三年埋了一坛酒，指望三十四年以后和他喝。结果当天就让他自己刨走了，还留了张条子，说来日十倍奉还。他坐在茶棚里吃那碗面，两个蛋，吃得很慢。他说他欠了一辈子账，头一回有人见了他，先问饿不饿。
@if flag.leave_tree!='tree'
  @goto libai libai &
@else
  @goto libai tree_sit &
@end
@cam free

## ch6_wordtalk
@set c6_word_talk
@goto me libai d=1.05
@cam libai~me near
@look libai rock
@act libai point 1.6 &
李白: 水边那块石头，你看见没有？上头有个字。
@if flag.leave_word=='等'
  李白|serious: 我那天就停在它旁边。
  李白|serious: 差人拿着赦书跑下来，喊我的名字。我正看着那个“等”。
  @cam libai near
  李白|serious: 我心想，还等什么？……就等着了。
@elif flag.leave_word=='归'
  李白|serious: 我那天就停在它旁边。看了一夜，没认出来。
  李白: 天亮差人来了，念完，我回头再看它，忽然就认得了。
  @cam libai near
  李白|serious: 归。少了一多半，还是个归。
@else
  李白: 我那天就停在它旁边。上水，船沉得要命。
  李白: 差人念完，我一回头，水正好齐着它。
  李白: 老丈说这叫“好走石”。我说，早说啊。
@end
@bond libai 2
@look libai none
李白: 刻的人是个急性子。该有的笔画，没给够。
@look libai me
@cam me near
李白: 跟你写字，一个毛病。
@look me rock
: 我看水。水没有要帮我的意思。
@memo libai c6_word
@look me none
@look libai none
@cam free

// ───────── 五、雾里的一句话 ─────────

## ch6_early
@peel off
@time dusk
@pose me sit
@cam rock wide
: 剩下的时辰，我都坐在石头上。上一回我来晚了，只赶上他过去。
@weather fog
: 雾起来的时候，上游有条船在歇着。船上有个人在跟江水说话。
雾里的人: 在下李白——不好，矮了。
雾里的人: 蜀人李白！——硬了。
雾里的人: 李白。蜀中来的，要去天下。
@wait 900
雾里的人: 这个好！
: 他又练了好几遍。要练得像随口说的。
> 庐山底下，他就是这么跟我说的。说完，还偷偷看了我一眼。
> 我那时候只“哦”了一声。
@heart qing 1
-> ch6_fogboat

## ch6_fog
@peel off
@time dusk
@pose me sit
@cam rock wide
@weather fog
: 雾从江心爬上来，先没了对岸，再没了船，再没了我的脚。
-> ch6_fogboat

## ch6_fogboat
@music none
@if flag.c6_song
  : 坡上有人在念那四句，念给碗听。雾把它送得很远。
@end
@show fogman rock_w
@api fogboat in &
@act me startle 1 at=rock+-6,0,9 &
@sfx oar
: 上游有人念诗，念得很响，像怕江听不见。
@pose me idle
@act fogman recite 7 &
@cam fogman mid
雾里的人: “[[夜发清溪向三峡|c6_emei]]，思君不见下渝州！”
@cam fogman wide
@plate c6_fog
: 一条船从白里出来。船头站着个人，看不清脸，腰上横着一把剑。
> 剑是新的。后来他说，切过一回瓜。
@cam me near
> 二十五岁。他还不认识我。庐山，要等到秋天。
@if flag.t_c6_watch_sail
  > 望台上看见的那一点白，到了。他还在见谁都挥手。
@end
@api fogboat see
@cam fogman mid
@act fogman wave 1.8 &
@if flag.leave_wine=='tea'
  雾里的人: 岸上那位！你们这儿的土里长酒，你知不知道！
  > ……原来是他。
@end
@if flag.c6_song
  雾里的人: 谁在唱？先别停！
@end
雾里的人: 岸上那位！前头是什么地方？
@cam me near
? “江陵。一千二百里。”
  @set fog_line jiangling
  @memo libai c6_fog_jiangling
  @heart qi 1
  @act me point 2.4 at=rock+16,0,14 &
  我: 江陵！一千二百里！
  @cam fogman near
  @act fogman laugh 2.6 &
  : 船上静了一下，然后大笑。
  雾里的人: 才一千二百里？那不是睡一觉就到！
? “是你会回来的地方。”
  @set fog_line huilai
  @memo libai c6_fog_huilai
  @heart qing 1
  我: 是你会回来的地方。
  @cam fogman near
  @act fogman think 4 &
  : 笑声停了。只剩下水。
  雾里的人: ……我才出门啊！
? “水急。坐中间。”
  @set fog_line zhongjian
  @memo libai c6_fog_zhongjian
  @heart jing 1
  @act me beckon 1.8 at=fogman &
  我: 水急！坐中间！
  @cam fogman near
  @act fogman cheer 1.5 &
  雾里的人: 中间能看见什么！
  @api fogboat step
  @wait 900
  : 他又往船头走了一步。
? “天下。”
  @set fog_line tianxia
  @memo libai c6_fog_tianxia
  @heart hao 1
  我: 天下。
  @cam fogman near
  @act fogman pointup 2.6 &
  雾里的人: 好！就去那儿！
? （不出声） {if !again}
  -> ch6_fog_silent
? （这一回，说一句别的） {if again}
  ? 喊他的名字。
    @set fog_line name
    @memo libai c6_fog_name
    @heart qing 1
    我: 李白！
    @cam fogman near
    @act fogman startle 1.3 &
    @wait 700
    : 船头的人一下子站直了。
    雾里的人: 你认得我？
    @act fogman cheer 1.5 &
    雾里的人: ……有人认得我！
  ? “前头有块石头像黄牛。下回上水，别看它。”
    @set fog_line huangniu
    @memo libai c6_fog_huangniu
    @heart qi 1
    @act me point 2.4 at=rock+16,0,14 &
    我: 前头有块石头像黄牛！下回上水，别看它！
    @cam fogman near
    @act fogman laugh 2.4 &
    雾里的人: 下回？谁还上水啊！
  ? （不出声）
    -> ch6_fog_silent
-> ch6_fogpass

## ch6_fog_silent
@set fog_line silent
@memo libai c6_fog_silent
@heart jing 1
@act me reach 1.6 hold=.35 at=fogman &
: 我张了张嘴。前头是什么地方，我都知道。
@cam fogman near
雾里的人: 没有人？
@rest me
: 他等了一会儿。我听见自己喘气。
@api fogboat step
@act fogman pointup 2.6 &
雾里的人: 那我自己看！
-> ch6_fogpass

## ch6_fogpass
@api fogboat pass
@cam rock wide
@sfx oar
@look me fogman
@wait 2600
@plate c6_fogpass
: 船过去了。先没了人，再没了剑，最后没了声音。
@wait 1500
@api fogboat off
@cam me near
@if flag.fog_line=='huilai' || flag.fog_line=='silent'
  > 我站在原地，把后头的话咽了回去。
@else
  > 秋天见。
@end
@know c6_fog
@pose me idle
@quote 雾里的人: 岸上那位！前头是什么地方？
@novel 雾里过去一条船。船头那个人问我，前头是什么地方。我知道前头是什么地方：江陵，扬州，长安，然后是长安以外的所有地方，牢房，流放，再回到这块石头。三十四年，从他左手边过来，往他右手边去，中间只有一句话的工夫。船过去以后我才发觉，我一直站着，手里还攥着一把沙子。
@weather none
: 雾合上了。这一层的绢，自己贴了回去。
@era 759
@time morning
@music gorge
@set c6_fog
-> ch6_back

// ───────── 六、回到 759，上船 ─────────

## ch6_back
@call ch6_see
@goto me rock now
@cam rock wide
: 雾散了。江面亮得睁不开眼。
@cam boatman mid
@if flag.leave_word=='等'
  老艄公: 水退到寸字底下了！走不走？再不走我收钱了！
@else
  老艄公: 雾散了！走不走？再不走我收钱了！
@end
@if flag.leave_word
  @image zitai
@end
@if flag.leave_tree=='pier'
  : 他把那根黑亮的旧橹架上了船。
@elif flag.c6_swim
  : 断橹绑好了。绕七圈，越拽越紧。
@else
  : 断橹绑好了。绑得很难看，绑的时候骂得也很难听。
@end
@if !image.jiulu
  @image jiulu
@end
@cam free

## ch6_ready
@goto me libai d=1.05
@cam libai~me near
@if flag.leave_tree=='tree' && !flag.c6_shade
  @call ch6_shade
@end
@if flag.c6_iou && !flag.c6_iou_paid
  @call ch6_iou_pay
@end
@if flag.leave_word && !flag.c6_word_talk
  @call ch6_wordtalk
@end
@cam libai~me near
@if flag.leave_wine=='tree' && !flag.c6_drank && !flag.c6_whiff
  @set c6_whiff
  李白: 半坡上有股酒味。你闻见没有？……坐一会儿再走？
@elif flag.leave_wine=='tea' && !flag.c6_iou && !flag.c6_whiff
  @set c6_whiff
  李白: 这地方我闻着熟。鼻子比我记得清楚。
@end
@if !flag.leave_tree && !flag.leave_wine && !flag.leave_word && !flag.c6_empty
  @set c6_empty
  @road c6_empty
  李白: 你转了一早上，手里什么也没有。
  我: 嗯。没落下什么。
  李白|smile: 好。空着手来，空着手走，最体面。
  李白: ……你手上那股桐油味，洗洗。
@end
李白: 走？
? 上船。
  -> ch6_board
? 再坐一会儿。 {if !flag.c6_sat}
  @set c6_sat
  @if flag.leave_wine=='tree'
    -> ch6_drink
  @elif flag.leave_wine=='tea' && !flag.c6_iou
    -> ch6_sniff
  @else
    -> ch6_sit
  @end
? 再看一眼白帝城。 {if !image.yuancheng}
  @cam gate wide
  : 从底下看，城小得能拿手盖住。云正从门口往外走。
  @image yuancheng
  李白: 看完就不许回头了。
? 我再去转转。
  李白: 去。我看着船。
@cam free

## ch6_sit
@pose libai sit
@pose me sit
@cam libai~me mid
@cam libai near
李白|serious: 你说，我要是走慢了，会不会有人追上来，说念错了？
? 不会。我念的，我认得字。
  @heart hao 1
  李白|smile: 盖印的人也认得字。
? 那就走快点。
  @heart qi 1
  李白: 对。快到他们喊不着。
? （不说话，陪他坐着）
  @heart jing 1
  : 江水从左边来，往右边去。看久了，是我们在动。
李白|serious: 昨夜我没睡。睡着了，怕醒。
@bond libai 2
@pose libai idle
@pose me idle
@cam free

## ch6_sniff
@pose libai sit
@pose me sit
@cam libai near
李白: 这地方我来过。
李白: 年轻时候，船在这儿歇过脚。我在茶棚后头，从地里刨出一坛酒。
@act libai laugh 1.8 &
李白|laugh: 你说这是什么地方！土里长酒！
? 是我埋的。
  @set c6_own
  @heart qi 1
  李白: 你埋的。你那年在哪儿呢？咱们秋天才认得。
  @look libai me
  : 他笑着笑着，不笑了，看了我一眼。
? 真是好地方。
  @heart hao 1
  李白: 可不是。我给人留了条子的。……留了吧？
@bond libai 2
@memo libai c6_iou
@pose libai idle
@pose me idle
@cam free

## ch6_drink
@goto libai tree
@goto me tree_seat
@if flag.leave_tree=='tree'
  @cam tree near
  : 坛子让树根抱死了，拔不出来。
  : 老艄公扔过来两根芦管。敲开泥封，插进去，趴着喝。
  @pose libai sit
  @pose me sit
  @cam libai near
  李白|laugh: 五十九岁，趴在地上，跟树抢酒！
@else
  @act me crouch 2.4
  @sfx dig
  : 从石阶过来，三十四步。一锄头下去，当的一声。
  @prop jar_old at tree_seat+.4,0,.2 model=wjug
  @hand me jar_old LR h=.2 r=.12 900
  @pose libai sit
  @pose me sit
  @cam libai near
  : 泥封敲开，酒只剩半坛，稠得挂碗。
@end
@act libai drink 3 &
@wait 900
: 他含着，没咽。
李白: 开元的。
我: 你喝得出年份？
李白: 那几年雨水匀，米是甜的。后来的米，都有点苦。
李白: 开元十三年。春天。
@cam libai~me near
李白: 你说巧不巧。那年春天，我就从这底下过去。
? 是巧。
  @heart jing 1
  李白: ……嗯。巧。
  @act libai drink 2.2 &
  : 他又喝了一口，没再问。
? 有人替你存的。
  @heart qing 1
  李白|serious: 谁会存给我？那时候没人认得我。
  李白: 那我替他喝了。
? 少喝点，要坐船。
  @heart qi 1
  李白: 三十四年都没醒的酒，你叫我少喝点。
@bond libai 3
@memo libai c6_rootwine
@set c6_drank
@prop jar_old off
@image kongtan
: 剩下的，他浇在地上了。浇得很匀，一人一份。
@novel 那坛酒在地底下待了三十四年。他只喝了一口，就说出是哪一年的。他说开元的米是甜的，后来的米都有点苦。我不会喝酒，只觉得它很厚。
@pose libai idle
@pose me idle
@cam free

## ch6_board
@if flag.leave_tree=='tree'
  @fade paper 400
  @warp libai libai
  @player post
  @fade clear 500
  : 下坡的时候，他肩上还带着一片叶子。谁也没告诉他。
@end
@cam libai near
@if !image.caiyun
  : 云在头顶散得只剩一道红边。李白仰着头，绊了一跤。
  @image caiyun
@end
@cam boatman mid
老艄公: 坐中间！
@cam libai near
@if flag.fog_line=='zhongjian'
  : 李白的脚停在半空。
  李白|serious: ……这句，我听过。
@elif flag.c6_swim_talk
  > 这回我听着，不像骂人。
@else
  李白|sad: ……坐中间。
@end
@prop gg at boatman/R model=ginger
@act boatman throw 1.3 at=me &
@wait 550
@hand me me+.05,1.15,.42 stay 900 &
@prop gg to me/R 420 arc=.6
@cam me near
: 一块老姜。
老艄公: 给他含着。止吐。还有一样好处，含着就说不了话。
@prop gg off
@item laojiang 1
@if flag.leave_wine=='tree' && !flag.c6_drank
  > 那坛酒还在半坡上。没人知道，也就没人喝得完。
@end
@if flag.leave_tree=='pier' && flag.leave_word
  @prop oar_new at boatman/R model=oar_old
  @act boatman point 1.8 at=rock &
  @cam boatman mid
  : 老艄公拿旧橹朝石头上的字点了一下，船才离岸。他说每回都这样。
  @prop oar_new off
@end
@fade paper 500
@set c6_boarded
@panel river
@warp libai boat_b
@warp boatman boat_c
@warp player boat
@pose libai sit
@fade clear 600
@sfx oar
@cam boat wide
: 船一离岸，码头就没了。不是远了，是没了，叫云收走了。
@cam libai~me near
李白: 你说，江陵离这儿多远？
我: 书上说，一千二百里。
@if flag.fog_line=='jiangling'
  @prop gg at libai/R model=ginger
  @hand libai libai+.08,1.02,.34 700
  @look libai me
  : 他把姜拿出来，看了我一会儿，又放回去。
  @prop gg off
  @hand libai none
@end
@if flag.fog_line=='huangniu'
  李白: 来的时候，上水。有块石头像头[[黄牛|z_huangniu]]。有人嘱咐过我，别看它。
  李白: 我就闭着眼过。三天。闭着眼，更慢。
@else
  李白|serious: 来的时候，上水。有块石头像头[[黄牛|z_huangniu]]，我看了它三天三夜。
  李白|serious: 早上开船，它在那儿。晚上靠岸，它还在那儿。头发就是那几天白的。
@end
@pass rp libai me model=rope
@cam me~libai hands
: 船舱里盘着一条旧纤绳，黑的，叫肩膀磨的。他把绳头递给我。
李白: 你拉一把。不拉，你不知道今天有多快。
-> ch6_haul

// ───────── 七、逆水三天，顺水一天 ─────────

## ch6_haul
@fade paper 500
@mode haul
@prop rp off
@act me stumble 1.2
@hand me me+0,1.02,.36 LR stay
@cam me near cut
@fade clear 700
@image huangniu
@image qianhen
@codex c6_shangxia
: 绳子一松，我往前跌了两步。手心里两道红的。
@hand me none
@cam libai~me near
李白: 你看见没有？第三天傍晚，它才往后挪了那么一点。
@cam libai side
李白|serious: 我坐在船上，一步没走。拉的是他们，白的是我。
@cam libai near
李白|serious: “[[三朝又三暮|c6_shangxia]]，不觉鬓成丝。”
@cam libai close
李白: 写完了，看看水里，还真是。
@cam boatman mid
@act boatman scold 1.4 &
老艄公: 抓稳喽！要念经的趁现在！
-> ch6_rapids

## ch6_rapids
@novel 老艄公站在船尾，一橹下去骂一句，骂水，骂石头，骂风，骂坐在中间那个又想站起来的人。每一句都不重样，每一句骂完，船就刚好从石头边上让过去。
@mode rapids
@panel river
@warp player boat
@warp libai boat_b
@warp boatman boat_c
@pose libai sit
@if result=='win'
  @set c6_rapids win
  @heart hao 1
  @bond libai 2
  @cam boatman mid
  @act boatman laugh 1.6 &
  老艄公|laugh: 行啊！坐船的都死攥着，头一回见有人肯松手！
  @cam libai near
  李白|laugh: 我的人！我二十五岁就认得！
@else
  @set c6_rapids wet
  @heart qi 1
  @bond libai 2
  @image bailang
  @cam boatman mid
  @act boatman scold 1.6 &
  老艄公: 好嘛，三峡的石头，你挨个儿去问了好！船帮都叫你攥出印子了！
  @cam libai near
  李白|laugh: 湿透了！痛快！贾兄，你头上有条鱼。
  @cam me near
  @act me take 1.3 &
  @fx splash me+.9,0,0 .3
  > 真的有。很小。我把它放了回去。
@end
@image qingzhou
@image wanshan
@image yuansheng
@codex z_yuan
@if flag.leave_wine=='beach'
  -> ch6_jar
@end
-> ch6_upstream

## ch6_jar
@prop jar_float at boat+2.4,-.3,.6 model=wjug float
@cam jar_float near
: 回水湾里漂着个坛子，口朝天，慢慢地转。
李白|surprise: 捞它！
@goto me libai+-.1,0,-.55 now face=libai
@pose libai idle
@act libai reach 2.4 at=jar_float &
@hand me libai/B LR stay
@cam libai~me mid
: 他探出半个身子。我拽着他的腰带。老艄公已经骂不出新的了。
@prop jar_float to libai/R 400 arc=.2
@pose libai sit
@hand libai libai+0,.55,.42 LR stay &
@hand me none
@cam libai hands
: 空的。里头有几片竹片，每片一行字，笔迹都不一样。
@cam libai near
李白: “酒好。谢了。”
李白: “来晚了，没喝着。谢什么。”
李白: “水大，别下船。家里的。”
@if flag.leave_word
  李白: “字石底下捡的。字不认得，酒认得。”
@end
> 埋在江滩上的那坛。江转着它，走了三十四年，还没走出三峡。
: 最后一片是空的。
? 让他写。
  @heart hao 1
  @hand libai none
  @act libai write 2.4
  : 他写：“李白到此。空的。”
  李白|laugh: 骗他们的。我这辈子，头一回不带酒味地说实话。
  @set c6_jar_wrote
? 原样放回去。
  @heart jing 1
  李白: 对。后头还有人呢。
@prop jar_float to boat+2.8,-.3,.6 500 arc=.4
@hand libai none
@sfx splash
: 坛子转了个身，接着走它的。
@prop jar_float off
@image kongtan
@memo libai c6_jar
-> ch6_upstream

## ch6_upstream
@cam boat wide
@prop boat_up at boat+-9,0,26 model=boat_up
@wait 1600
@cam boat_up wide
: 有条上水的船，贴着岸，跟我们擦过去。几个人在前头拉着，背弯得快碰着地。
@cam boat_up near
: 舱口站着个人，身上挂着链子。他抬头看我们。
? （朝他招招手）
  @act me wave 1.6 &
  : 他把手抬起来一点，链子响了一声。
? （把眼睛挪开）
  : 我看着水。他还在看我们。
@cam libai mid
@pose libai idle
: 李白站起来了。老艄公没有骂他。
@wait 1200
@set c6_uppass
: 两条船错开，也就一眨眼。
@cam libai close
李白|serious: ……他到黄牛滩，还有三天。
@prop boat_up off
@pose libai sit
-> ch6_wide

## ch6_wide
@fade paper 500
@api open
@cam boat far cut
@fade clear 900
@music none
@plate c6_wide
: 两岸忽然退开了。江面宽得没有边，水声也没了。
@wait 1500
: 谁也不说话。耳朵里还在响。
@cam boat side hold
李白: 刚才那块黄牛石头，你看见没有？
我: 没有。太快了。
李白|smile: 我也没有。
@hand libai libai/H 700
@prop gg at libai/R model=ginger
: 他把姜从嘴里拿出来，握在手里。
@prop gg off
李白|serious: 听。
@cam boat face hold
: 猿还在叫。可是已经在后头了，一声比一声薄。
李白: 朝辞——
@wait 1200
: 他停住了。
李白: 不急。
@if flag.c6_rapids=='win'
  @novel 老艄公叫我松手，说坐船的一攥，他就没法使橹。我把手指头从船帮上一根一根掰下来。礁石一块一块擦过去，近得能看清上头的青苔。最快的那一截，浪把船托起来，底下忽然没有了声音，我听见李白放声大笑，他也两只手都松着。
@else
  @novel 三峡的石头我们差不多挨个儿拜访了一遍。我攥着船帮不肯放，老艄公说我攥住的不是船，是他的橹。船进了半舱水，老艄公一边舀一边骂，骂到后来自己也笑了。他湿得像只鸟，白头发贴在脸上，还要站起来数后头的山。数到第几重就乱了，又从头数。我拽着他的腰带。那条带子已经比在嵩山时多打了三个眼。
@end
-> ch6_night

// ───────── 八、夜泊 ─────────

## ch6_night
@set c6_night
@fade paper 900
@time night
@panel night
@warp player night
@warp libai night_b
@warp boatman night_c
@pose libai sit
@pose player sit
@fade clear 1200
@cam libai~me mid
: 天黑以后，船靠在一片石滩上。老艄公生了火，去船尾补漏。
老艄公: 江陵？早着呢！顺风也得两天！
> 按那首诗的说法，这会儿我们该在江陵城里了。
@cam libai near
@act libai cough 2
: 李白咳了两声，拿袖子掩着，掩得太快了。
? 着凉了吧？
  李白: 烟呛的。
  > 风是往江上吹的。
? （往火里添根柴）
  @act me give 1.4 at=fire &
  @fx spark fire .6
  : 火高了一点。他往前挪了挪，没说什么。
@image jiangyue
: 柴捡得不多。火边还剩三根。
> 一根柴，够说一件事。
@pose player idle
@cam free

// 藏诗：渡荆门送别。不急着去火边，先去水边
## ch6_shui
@goto me night_w
@cam night_w mid
: 离火远一点，江就看得清了。黑的，宽得没有对岸。
> 山到这儿就没有了。再往东，一路都是平地。
: 头顶上很高的地方，有一只鹤叫了一声，往东去了。
: 我抬头找。天是黑的。
@lead huanghe
? 舀一碗水，给他端过去。
  -> ch6_shui_go
? 听一会儿就回去。
  : 水从西边来，往东边去，一点也不犹豫。
  @cam free

// 725 在江滩放的竹叶船（上手 c6_leaf），夜里在下游等着
## ch6_leaf
@road c6_leaf
: 一只竹叶船。干透了，叶脉还在。
: 船头朝着下游。卡在两块石头中间，差一点就又走了。
> 我早上折的。
> 一千二百里。它走了三十四年，我们走了一天。
@if !flag.c6_poem_done
  @cam libai near
  李白: 捡着什么了？
  我: 一条船。
  李白|smile: 比老丈那条稳。
@else
  @cam boatman near
  老艄公: 谁折的？船头翘成这样，不翻才怪。
  我: 它没翻。
  老艄公: ……那是水好。
@end
? 放回水里。
  @set c6_leaf_go
  @act me pickup 1.6
  : 我把它从石头中间拿出来，放平，松手。
  @sfx splash
  : 它转了一圈，走了。还是头也不回。
? 收进袖子。
  @set c6_leaf_keep
  @act me pickup 1.6
  @hand me me/B 800 &
  : 我把它夹进书里。它总算到了一个地方。
@novel 夜里我在水边捡到一只竹叶船，干透了，叶脉一根一根还在。是我自己折的，折它的时候李白二十五岁，还没有路过那片江滩。我们一天走完的一千二百里，它走了三十四年。我后来想，走得慢也有慢的好处：它把每一块石头都碰过了。

## ch6_shui_go
@set c6_shui
@sfx water
@act me pickup 1.6
@prop bw at me/R model=bowl
: 水凉得扎手。碗里有一小块天。
@goto me libai d=.95
@pose player sit
@pass bw me libai
@cam libai~me near
@hand libai libai/H 1100 &
: 他接过去喝了一口，没有咽，含了一会儿。
李白: 家里的。
我: 什么？
李白: 水。上头下来的。我小时候喝的就是它。
李白|serious: 头一回出来，也是走到这儿，[[荆门|c6_jingmen]]。两边的山一下子没了，我有点慌。
李白: 那时候年轻，慌也不肯说。写了八句，写得很大。
李白: “渡远荆门外，来从楚国游。山随平野尽，江入大荒流。”
李白: “月下飞天镜，云生结海楼。”
: 他朝江那边抬了抬下巴。
李白|serious: 末了两句，是跟它说的。
李白|serious: “仍怜故乡水，万里送行舟。”
? “过了白帝城，再往西，是你小时候的家。”
  @set c6_home said
  @heart qing 1
  @wait 900
  李白: 是啊。
  @look libai libai+-3,0,1
  @wait 700
  @look libai libai+3,0,1
  : 他端着碗，看看西边，又看看东边。
  @look libai none
  李白: 写信的人在东边。骂我的人也在东边。
  李白|smile: 她说，回来的时候，鞋朝里放。
  @memo libai c6_home
? （没有说）
  @set c6_home kept
  @heart jing 1
  @hand libai me/R 1400 stay &
  : 他把碗底亮给我看，一滴也没剩。
  李白|smile: 好水。
  @memo libai c6_water
: 走开这一会儿，火里少了一根柴。
@set c6_log1
@prop bw off
@poem c6_jingmen
@codex c6_jingmen
@road c6_shui
@bond libai 1
@pose player idle
@cam free
@novel 他二十五岁从这里出来，写故乡的水送他，送了一万里。他把那碗水喝完，看看西边，又看看东边。西边是他小时候的家，东边有人等着骂他。

## ch6_boatman_night
@cam boatman side
@act boatman knock 1.6 &
老艄公: 看什么，补船呢。你们那位先生，一天吐了我三舱。
@if flag.x_pipa_done
  老艄公: 再往下是浔阳。那一段夜里老有人弹琵琶，船上又没有人。
  > 是还没有。再等五十七年。
@end
@cam boatman near
我: 到江陵，真要两天？
老艄公: 他要再吐，三天。
@if flag.c6_coin
  @prop co at boatman/R model=coin
  @if flag.c6_match
    老艄公: 你那个亮钱，我给孙女留着。她属菊花的。
    > 没有这个属相。我没敢问。
  @else
    老艄公: 你那个亮钱，我钉在船头了。夜里它自己会亮。
  @end
@end
@if flag.leave_tree=='pier'
  @prop oar_new at boatman/R model=oar_old
  @hand boatman boatman/R L 1500 &
  : 他补一会儿船，摸一下那根旧橹。
  @prop oar_new off
@end
@prop co off
@cam free
@set c6_boatman
@heart jing 1

## ch6_boatman_joke
@set c6_joke
@cam boatman near
老艄公: 他在那边比划什么呢？
我: 写诗。说从白帝到江陵，一日就到了。
老艄公|surprise: 啥？那是哪家的船？
老艄公: ……算了，叫他写。写快些好。路上那些事，记它作甚。
我: 诗里没写你。
老艄公|laugh: 没写好！写了，人都来找我一日到江陵！
@cam free

// 三根柴，一根一件事。说不完的，下回再说
## ch6_fire
@if flag.c6_parting
  -> ch6_last
@elif flag.c6_echo
  -> ch6_days
@elif flag.c6_poem_done
  -> ch6_echo
@elif flag.c6_log3
  -> ch6_verse
@end
@goto me libai+.7,0,.2 face=libai
@pose player sit
@cam libai~me near
@if !flag.c6_fire
  @set c6_fire
  : 他等着我开口。他知道我袖子里有东西。
@end
? 子美托我带句话。（一根柴） {if !flag.c6_t_dufu}
  -> ch6_t_dufu
? 你的诗稿，在长安。（一根柴） {if !flag.c6_t_girl}
  -> ch6_t_girl
? 为什么去[[永王|z_yongwang]]那里？（一根柴） {if !flag.c6_t_yong}
  -> ch6_t_yong
? 等他先说。（一根柴）
  -> ch6_t_wait
? 不说了。看火。
  @heart jing 1
  @look libai fire
  @look me fire
  @act libai warm 3 &
  : 两个人看着同一团火。他把手往火边挪了挪。
  -> ch6_verse

## ch6_log
@prop stk at me/R model=stick
@act me give 1.5 at=fire &
@wait 550
@prop stk to fire 420 arc=.12
@fx spark fire .8
@prop stk off
@if flag.c6_log2
  @set c6_log3
  : 最后一根柴添进去了。
  -> ch6_verse
@elif flag.c6_log1
  @set c6_log2
  : 还剩一根。
  -> ch6_fire
@else
  @set c6_log1
  : 烧掉一根。还剩两根。
  -> ch6_fire
@end

## ch6_t_wait
@if flag.c6_t_wait
  : 这一回，是江先不说了。
  -> ch6_log
@end
@set c6_t_wait
@heart qing 1
@cam libai~me mid
@prop gun at libai/R model=stick
@hand libai fire R r=.3 rub=.08 &
@wait 500
@fx spark fire .4
: 江替他说了一阵。
@look libai me
李白: 你比牢头有耐性。他等到第三句，就要拍桌子。
@hand libai none
@wait 600
@cam libai near
李白|serious: 早上那句话，你没接。
我: 你在牢里，我没来。
@look libai fire
@act libai nod 1.2 &
李白|serious: 嗯。
? 我来不了。
  李白|serious: 我知道。
  @look libai me
  李白|smile: 我就是想有个人可以怪。
? 对不起。
  @look libai me
  @act libai shake 1.5 &
  李白|serious: 别。我就你一个能怪的，你一认错，我就没人了。
@look libai none
@prop gun off
@memo libai c6_blame
@bond libai 2
-> ch6_log

## ch6_t_dufu
@set c6_t_dufu
@road c6_dufu
@cam libai near
李白|surprise: 你见着他了？在哪儿？
我: 长安。困在城里，后来走出来了，穿着一双破麻鞋，去了凤翔。
李白|serious: 他托你说什么？
@cam me near
我: 他说，石门那天你没有回头，他知道的。
我: 他说，你背挺得那么直，一看就是忍着。
@cam libai mid
@act libai sad 4 &
: 李白的背慢慢弯下去一点。
李白|serious: ……他那个人。
@if flag.one_more_day
  我: 多出来的那天，他听你的，没有记。所以他天天想一遍，怕忘了。
  李白|sad: 早知道，就让他记了。
@end
@bond libai 2
@bond dufu 4
@if flag.dufu_draft && item.dufu_poem
  我: 还有张纸。他说，哪天你不热闹了，再给你看。
  李白|smile: 我看着像不热闹了？
  @act libai cough 1.6
  @hand me me/B 700
  @pass dp me libai model=draft
  @hand libai libai+0,.66,.36 LR stay &
  @cam libai mid
  : 那张纸在嵩山的草里滚过，叫我折了十四年。他凑近火，一个字一个字地看。
  @cam libai near
  李白|serious: “痛饮狂歌空度日，飞扬跋扈[[为谁雄|d_feiyang]]。”
  @wait 1200
  李白: 他骂我呢。
  我: 他不敢给你看。
  李白|smile: 有什么不敢。骂得好。
  李白|serious: ……为谁雄。这个人，那会儿就看出来了，也不说一声。
  @hand libai libai/B 800
  @prop dp off
  : 他把纸折好，没有还给我。
  @item dufu_poem -1
  @bond libai 3
  @bond dufu 5
  @novel 那张纸我替杜甫收了十四年，按我的日子算，是不到十天。“痛饮狂歌空度日，飞扬跋扈为谁雄。”他就着火看，先说他骂我呢，又说骂得好。然后他把“为谁雄”三个字单独念了两遍。
@else
  我: 他还写过，“[[何时一樽酒|d_lunwen]]，重与细论文”。
  李白: 明年吧。我那会儿是这么说的，明年又不是见不着。
@end
@pose libai sit
@goto me fire d=1.05 face=fire
@pose player crouch
@hand me me+0,.62,.46 LR stay 600 &
@cam me mid
> 我把手伸到火上去烤，好让它有点事做。
@hand me none
@pose player idle
@cam libai~me near
? 他过得苦，可是每天都在写。
  @set c6_ku
  @heart qing 1
  李白: 那就好。苦归苦，别停。
? 他还欠你一顿酒。
  @heart hao 1
  李白|laugh: 是我欠他。你别替我赖账。
-> ch6_log

## ch6_t_girl
@set c6_t_girl
@if flag.burned
  @cam me near
  我: 你有些诗，抄好了收在长安。整整一箱。
  我: 我烧了。
  李白|surprise: 烧了？
  @if flag.c5_fourteen
    我: 倒春寒。地窖里有十四个孩子，没有炭。
  @else
    我: 倒春寒。地窖里有十三个孩子，没有炭。
  @end
  @look libai me
  @cam libai close
  : 他看着我。江水在黑地里响。
  李白: 暖不暖？
  我: ……暖。
  李白|smile: 那就是好诗。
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
    李白|serious: 你见着她，替我赔个不是。叫她白费了笔墨。
  @end
  @bond libai 4
  @set c6_told_burn
  @quote 李白: 暖不暖？……那就是好诗。
  @novel 我把烧诗的事告诉了他。这句话我在心里排演过好几遍，准备好了挨骂，也准备好了他不骂。他只问我暖不暖。后来他背对着火，我以为他睡着了，听见他小声地在数：“有一首写丹阳的……有一首写雪的……”数了没有几首，不数了。
@elif flag.c5_lit_with
  @cam libai~me near
  我: 长安有个姑娘替你守着，跟别人的一起，六口箱子。
  李白|surprise: 守它干什么？又不下蛋。
  @cam libai near
  @if flag.c5_lit_with=='yu'
    李白: 我写过一首小雨。怎么也想不起来了。在不在里头？
    我: “小雨似故人，入门无一声。”
  @elif flag.c5_lit_with=='lv'
    李白: 骑驴撞着轿子那首，在不在里头？我就记得那头驴。
    我: “我醉驴亦醉，何处避使君。”
  @else
    李白: 新丰卖酒那老头，我谢过他一首。在不在里头？
    我: “翁数我酒钱，我数翁白发。”
  @end
  李白|laugh: 对！就是它！底下呢？
  @cam me near
  我: 没有底下了。倒春寒，差一张纸引火。我挑的。
  @look libai me
  @cam libai close
  : 他看着我。江水在黑地里响。
  李白: 点着了？
  我: 着了。一屋子孩子。
  李白: 那它走运。别的都在箱子里喂虫呢。
  @memo libai c6_yizhang
  @bond libai 3
  @bond xiaoman 3
  @quote 李白: 那它走运。别的都在箱子里喂虫呢。
  @novel 他问我那首诗的底下是什么。我说没有底下了，我拿它引了火。他把那两句又念了一遍，问我点着了没有。我说着了，他就高兴起来，说那它走运。
@else
  @cam libai~me near
  我: 长安有个姑娘替你守着，跟别人的一起，六口箱子。最冷那夜也没有动。
  李白|surprise: 守它干什么？又不下蛋。
  我: 就是那年上元夜，卖灯的小孩。
  李白|smile: 啊，提一串灯，嘴比灯还硬的那个。
  @cam libai near
  李白: 那就放心了。她手里的东西，丢不了。
  @bond libai 2
  @bond xiaoman 3
  @novel 我跟他说，小满把他的诗稿守住了，最冷的那个晚上也没有动。他说守它干什么，又不下蛋。过了一会儿他说：“里头有几首不好的，你叫她扔了。”我问哪几首。他想了半天，一首也没想出来。
@end
-> ch6_log

## ch6_t_yong
@set c6_t_yong
@heart qi 1
@cam libai near
@look libai me
@act libai pointup 2.4 &
李白: 他派人上庐山，请了我三回。三回！
@if flag.told_yong=='yes'
  李白: 你二十五岁那年就告诉过我。
  李白|serious: 我光记住有人请，忘了问后头。
@elif flag.told_yong=='hint'
  @hand libai libai/F LR 5200 &
  @wait 500
  李白|serious: 你叫我看鞋。我看了。一只朝里，一只朝外。
  李白|serious: 我把朝里那只，也转过来了。
@elif flag.told_yong=='no'
  @look libai me/R
  @hand me me/B LR 2600 &
  李白|serious: 你当年瞒了我一句话，你的手知道。
  李白|serious: 瞒就瞒了。说了我也会去。
@end
@look libai fire
@hand libai libai/B 3200 &
@wait 500
李白|serious: 我想，总算有件事，非我不可了。
@fx spark fire .4
@wait 700
李白|sad: 其实换谁都行。他们缺一个会写诗的。
我: 后悔吗？
@cam libai~me near
@look libai me
李白|serious: 坐牢的时候后悔。出来又忘了。
@hand libai libai/H 2600 &
@wait 500
李白|smile: 我这个人，不长记性，只长头发。
@look libai none
@bond libai 2
-> ch6_log

## ch6_verse
@goto me libai+.7,0,.2 face=libai
@pose player sit
@cam libai~me near
李白: 江上我起了个头，你听见了吧。
李白: 别告诉我底下。我看见你嘴动了。
我: ……没有。
李白|smile: 你先写你的。今天是两个人过的，凭什么只有一首。
@compose c6
@if flag.verse_c6
  @cam libai near
  : 他把我那四句又念了一遍，念得比我写的好。
  李白: 行。你的归你，我的归我。江不收两份钱。
  @bond libai 2
@else
  李白: 写不出来？对了。今天太快，手跟不上。
@end
-> ch6_poem

// 他把今天全记在一张纸上。扔到最后，剩二十八个字
## ch6_poem
@hand libai libai+0,.35,-.2 stay 700
@prop dp at libai/R model=draft
@act libai give 1.6 at=me &
@cam libai~me near
: 他从背后摸出一张纸，密密麻麻，写得纸都翘起来了。
李白: 我也写了。今天的事，一样没落。
李白: 念着不动。你说是哪儿不对？
? 太沉了。
? （不说话，指指船帮的吃水）
  : 船早靠岸了，他还是低头看了看。
李白: 那你帮我扔。
@prop dp off
@mode overboard
@if flag.c6_xin=='yes'
  李白: 早上你说，盖着印呢。……那句留着也没用，扔对了。
@elif flag.c6_xin=='no'
  李白: 早上你不信，我也没信。这会儿我有点信了。
@else
  李白|serious: 那张赦书真断了。断在你折的那一道上。
@end
@cam libai back
: 他拿着那张纸走到水边。纸上剩二十八个字，东一个，西一个。
@pose libai back
@wait 900
李白: 朝辞白帝——
@cine c6_baidi
@poem c6_baidi
@illus c6_baidi
@codex z_jiangling
@set c6_poem_done
@pose libai sit
@pose player sit
@cam libai near
我: 一日还？老丈说还得两天。
李白|smile: 他算的是船。我心里只走了一日。
李白|serious: 来的时候，每一里我都认得。回去，一里也不想认得了。
@quote 李白: 他算的是船。我心里只走了一日。
@novel 他吐了一路。这件事诗里没有写。诗里也没有写老艄公，没有写那碗姜汤，没有写有人死死拽着他的腰带，没有写擦肩过去的那条船。都是我帮他扔的，一样一样，扔进水里。扔到最后剩二十八个字，船才走得那么轻。
? 有几个字，想问问你。
  @ask c6_baidi
? 不问了。让它就这样。
  @heart jing 1
@pose player idle
: 船尾还在叮叮当当。他坐回火边，没有要睡的意思。
@cam free

// ───────── 九、三十四年前那句话 ─────────

## ch6_echo
@set c6_echo
@goto me libai+.7,0,.2 face=libai
@pose player sit
@music none
@cam fire near
: 火只剩一点红。
@cam libai side
李白|serious: 有件事，我没跟人说过。
李白|serious: 二十五岁那年，出蜀，也从那个码头过。雾大，什么都看不见。
@cam libai near
李白: 我就喊了一嗓子：前头是什么地方？
@wait 1000
@cam me near
@if flag.fog_line=='jiangling'
  李白: 有个人应我：江陵，一千二百里。
  @cam libai near
  李白|serious: 我后来到哪儿都想问他，还有多少里。再没有人告诉过我。
  李白|smile: 今天写“千里”，把他那二百抹了。他要是知道，得心疼。
  @cam me near
  我: 他不心疼。
@elif flag.fog_line=='huilai'
  李白: 有个人应我：是你会回来的地方。
  @cam libai near
  李白: 我气了好几年。我才出门，他说我会回来。
  @cam libai side
  李白|serious: 后来在牢里，我把这句话想起来了。
  李白|serious: 我想，他说会回来。那就是说，还出得去。
@elif flag.fog_line=='zhongjian'
  李白: 有个人应我：水急，坐中间。
  @cam libai near
  李白: 我偏坐船头。坐了三十四年船头。
  李白: 今天头一回坐中间。原来中间，两边都看得见。
@elif flag.fog_line=='tianxia'
  李白: 有个人应我：天下。就两个字。
  @cam libai near
  李白: 我就信了，去了。逢人问我去哪儿，我都这么说。
  李白|smile: 他少说了两个字。很远。
@elif flag.fog_line=='name'
  李白|serious: 有个人喊我：李白。
  @cam libai near
  李白|serious: 那时候，天底下还没有人认得我。
  李白|serious: 我后来不想写了，就想想那一声。总不能叫他喊错了人。
@elif flag.fog_line=='huangniu'
  李白: 有个人应我：前头有块石头像黄牛，下回上水，别看它。
  @cam libai near
  李白: 我笑了一路。谁还上水啊。
  李白|serious: 去年冬天，差人押着我，过黄牛滩。我想起来了。
  @cam libai close
  李白|smile: 我把眼睛闭上了。心里说，听你的。
@else
  李白|serious: 没有人应我。
  李白|serious: 可我听见他喘气了。
  @cam libai near
  李白|serious: 有个人在那儿，不肯告诉我。我想，那准是不好说。
  @cam libai side
  李白|serious: 后来每回遇上难处，我就想：哦，这就是他不肯说的那个。
  李白: 这么一想，就好像有人陪着。
@end
@pose libai idle
@goto libai me+.12,0,.62 speed=.9 face=me
@pose libai sit
@cam libai~me mid
李白|serious: 三十四年了，我一直想，那是谁。
@hand me me+-.06,.5,.5 9000 &
@hand libai me+-.06,.45,.52 5200 &
@wait 500
@cam libai~me hands
@plate c6_palm
: 他拉过我的手，翻过来，就着火光看。
@cam libai~me mid
李白|serious: 早上那根桩子上的手印，比我的小一圈。
@hand me me+-.06,.5,.5 4000 &
@hand libai me+-.06,.56,.51 2600 &
@cam libai~me hands
: 他把自己的手按上来，又拿开。
李白|serious: 跟你的，一般大。
@if flag.leave_word
  李白: 石头上那个字，也缺胳膊。
@end
@if flag.c6_own
  李白: 早上你说，酒是你埋的。我还当你说笑。
@elif flag.c6_drank
  李白: 开元十三年的酒，也只有你知道在哪儿。
@end
@wait 900
? 是我。
  @set c6_confess yes
  @bond libai 4
  李白|serious: ……我就知道。
  李白|serious: 不对。我不知道。我是盼着它是。
? 你认错人了。
  @set c6_confess no
  @bond libai 3
  : 我说这话的时候，看的是自己的手。
  李白|smile: 贾淳。你一撒谎，就看手。
? 你找他做什么？
  @set c6_confess ask
  @bond libai 3
  李白|serious: 不做什么。就想告诉他一声，我过来了。
  我: ……他听见了。
@cam libai near
@if flag.fog_line=='silent'
  李白: 庐山底下，你爬上来，先喘了一阵。我就觉得耳熟。
@else
  李白|serious: 庐山底下你一开口，我就觉得耳熟。
@end
@cam libai close hold
李白|serious: 没敢问。怕你说不是。
@quote 李白: 三十四年了，我一直想，那是谁。
@if flag.fog_line=='silent'
  @novel 他说那年雾里没有人应他，可是他听见那个人喘气。他说往后每回遇上难处，就想，哦，这就是他不肯说的那个。我修书的时候遇到缺字，不补，留一个空框，旁边注：原缺。没想过有人会对着空框，看三十四年。
@else
  @novel 他把那句话原样说了出来，一个字没有差。我说出口的时候，没有怎么想。他带着它走了三十四年，到金陵，到长安，到牢里，到夜郎的半路上，又带回来还给我。
@end
-> ch6_days

## ch6_days
@cam libai side
@act libai cough 2
: 他又咳了两声。这回没来得及掩。
我: 多久了？
@cam libai near
李白: 姜呛的。
> 那块姜，天没黑他就偷偷扔进江里了。我看见的。
@look me libai
李白|normal: 贾兄，你别看我，看水。
李白|serious: 你看人的时候，有时候像在算日子。别算。
@look me fire
? 好，不算。
  @heart hao 1
  李白|smile: 说好了。
? 你还想去哪儿？
  @heart qing 1
  李白: 先回去，把鞋放好。
  李白: 然后洞庭，宣城。[[敬亭山|d_jingting]]还没看够。
? （把外衣披在他肩上）
  @heart qing 1
  @goto me libai+.1,0,-.42 face=libai
  @prop jk at me/R model=jacket
  @hand me libai/B LR stay
  @prop jk to libai/B 300 arc=.03
  @set c6_coat
  @hand libai libai/B 1200 &
  : 是在长安换的旧袍子，补过两回。他摸了摸料子。
  李白: 不如你头一件。那件轻得像没有。
@bond libai 2
@if flag.burned
  @novel 夜里江声很大。火小下去以后，咳嗽就藏不住了，一声一声，隔着火堆递过来。他说是姜呛的，我说哦。他叫我别算日子。我就去数江对岸的山，天太黑，一重也数不出来。
@else
  @novel 夜里江声很大。火快灭的时候他睡着了，睡相很差，占了大半块干地方。我坐着守火。
@end
@look me none
@goto cat libai+.45,0,.55 now
@pose cat sleep
@cam cat near
@wait 500
: 火低下去了。墨团在他脚边盘成一团。
李白|smile: 走之前叫我一声。你每回都不叫。
> 该走了。纸边已经从江面上漫过来了。
@if !flag.c6_t_dufu
  : 袖子里那句子美的话，还在袖子里。
@end
@set c6_parting
-> ch6_last

## ch6_last
@pose libai sit
@pose player idle
@cam libai~me mid
? 叫他一声，然后走。
  @set c6_called
  我: 太白，我走了。
  @act libai wave 2.4 &
  @cam libai near
  : 他没睁眼，举起一只手晃了晃。
  李白|smile: 下回，早点来。
  @if flag.c6_confess
    李白|serious: ……你也没有更早的了。
  @end
  @bond libai 1
  @novel 我叫了他。他没有睁眼，举起一只手晃了晃，赶蚊子似的。“下回，早点来。”他说。纸从江上漫过来，先没了对岸的山，再没了船，最后没了火。那只手是最后不见的。
  -> ch6_leave
? 再坐一会儿。
  : 没有柴了。江上还有一点亮。
  ? 叫他一声，然后走。
    @set c6_called
    我: 太白，我走了。
    李白|smile: 听见了。
    李白|smile: 下回，早点来。
    -> ch6_leave
  ? 不叫了，让他睡。
    @pose player idle
    @act me standup 1.2
    : 我站起来的时候，他说了句梦话。好像在问路。
    @novel 我没有叫他。他说过走之前叫一声，我走到水边，又走回来，他睡得正沉，嘴里含含糊糊，在问谁前头是什么地方。我站着听了一会儿，没有人应。我就小声应了一句。
    -> ch6_leave

// 卷末（长卷图、短片、信、没走的路）由引擎在换章时接
## ch6_leave
@heart qing 1
@illus shot
@fade paper 1600
@chapter ch7
