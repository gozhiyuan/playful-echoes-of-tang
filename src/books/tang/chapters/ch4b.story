// 第四章外篇 天姥 —— 东鲁沙丘，天宝五载秋（746）。默认层是梦（1），揭开是醒着的院子（746）
// 梦里每一样奇景，底下都是院子里一件真东西。在院子里动一动，梦里就变。
// 进度 flag：tm_sleep m_moon m_flew m_stair m_sun m_beast m_gate tm_xian tm_woke tm_done
// 分支：tm_he(told|hint|kept) tm_bear tm_sew tm_ping(tell|keep) tm_end(saw|said|stay) leave_peach(him|all) tm_promise(tree|three|none)

## tm_start
@peel off
@era 746
@time night
@music qing
@cam start wide
: 嵩山下来，鞋底的泥还没干，画里已经过了一年。
@cam stair wide
@wait 700
: 东鲁，沙丘。一个小院，两层木楼，一口水缸，一只不大看得起人的鸡。
@cam boqin mid
@act boqin point 1
伯禽: 你找谁？
? 找你阿爷。
  伯禽: 他病着。见客要排队。
? 找一个喝了酒大声说话的人。
  伯禽: 那是他。病着。见客要排队。
我: 前头还有谁？
伯禽: 我。
@cam libai mid
// 不演：他本来就躺着
: 檐下支着一张竹榻。李白躺在上头，脸烧得发红，脚边搁着一个包袱。
@pose libai sit
李白|smile: 贾兄。你来得巧，我正要走。
我: 你站得起来吗？
@wait 500
@pose libai lie
李白: 明天的事，今天不谈。
@cam pingyang mid
平阳: 包袱他打了三天了。我数过，三双袜子，没有一双是一对的。
: 她在灶边看着药罐。十来岁，说话像管账的。
@pose libai sit
@cam libai~me near
李白: 我要往南去。越地。
? 去做什么？
  李白: 有个贩海货的，跟我说海上有仙山，叫瀛洲。
  李白: 我问他去过没有。他说没有。
? 刚从长安出来，又走？
  李白: 出长安那年，皇上赏了一包金子，叫我回家。
  李白|serious: 家我回过了。金子也没了。
@act libai think 2.6 &
李白: 又有个越地来的，说他们那儿有座[[天姥山|tm_tianmu]]。云一亮，山就在；云一暗，山就没了。
李白: 这个我信。他说着说着，自己也拿不准了。
我: 你去过没有？
李白|laugh: 越地我年轻时去过，没见着这座山。你呢？
我: 没有。
李白: 那就好办了。谁也不能说我们走错。
@pose libai sleep
: 他闭上眼，说歇一歇就动身。没说从哪儿动身。
@cam bed near
@warp cat bed_cat
@pose cat sleep
: 墨团跳上榻，在他胸口踩了两圈，趴下，一只爪子按在他眉心上。
> 画自己起了一角。
> 从前往底下揭，揭出来的是年头。这一回，底下是一个人正在做的梦。
@plate tm_layers
> 不对。梦在上头，院子在底下。
@set tm_sleep
@goto me lake_me now
@cam bed wide
@era 1
@time night
@peel on
@warp cat lake_cat
@pose cat sit
@cam lake wide
: 一片水，大得没有边。没有月亮，黑得像一缸墨。
@cam libai~me mid
李白: 到了。
我: 到哪儿了？
李白: 不晓得。你听，水声是越地口音。
李白|serious: 就是少个月亮。没有月亮，这湖过不去。
> 院子里也有一缸水。
: （按住“揭”，回院子里看看）
@novel 画里过了一年，李白病在东鲁沙丘的家里，躺在檐下的竹榻上，包袱打了三天，还说马上要走。他女儿平阳在灶边看着药罐，说她数过，三双袜子，没有一双是一对的。他闭上眼，说歇一歇就动身。没说从哪儿动身。
@novel 他睡着以后，那只黑猫把爪子按在他眉心上，像盖一个戳。我在修复台上揭过很多层绢，底下都是更早的年头。只有这一回，底下是院子，上头是他的梦，薄得透光。我站在梦里，听得见院子里有人在添柴。
@cam free

// ───────── 梦里 ─────────

## tm_idle
@cam free

## tm_libai
@if flag.tm_woke
  -> tm_farewell
@elif !flag.m_moon
  李白: 没有月亮，这湖过不去。
  : （按住“揭”，回院子里看看）
@elif !flag.m_flew
  -> tm_fly
@elif !flag.m_stair
  @act libai point 2 &
  李白: 梯子走到半当中，叫云吞了。云也不说一声。
@elif !flag.m_sun
  -> tm_sun
@elif !flag.m_beast
  @act libai startle 1.8 &
  李白|serious: 你听。有熊。还有个更大的，在烧水。
  李白: 我不怕。是腿怕。
@elif !flag.m_gate
  @act libai point 2 &
  李白: 门就开了一道缝。我推了，它不理。
  我: 说不定要从底下开。
@else
  -> tm_xian
@end

## tm_lake
@if !flag.m_moon
  @act me crouch 1.8 &
  : 水黑沉沉的，一点亮也没有。伸手摸，是凉的，还有点稻草味。
  > 镜湖里不该有稻草味。
@else
  : 月亮在水里，圆的，边上缺一小口，像是叫谁按了个指头印。
@end

## tm_fly
@cam libai~me mid
@act libai laugh 1.2 &
李白|laugh: 有了有了！走！
@cam lake wide
@goto me lake_edge &
@goto libai lake_w speed=2
@sfx water
: 他踩上水。水没有沉下去，他也没有。
@act libai beckon 1.6
@api fly
@wait 3600
@plate tm_fly
: 我们就这么过了湖。没有船，没有翅膀，也没有人问凭什么。
@api look back
: 月亮照着他，影子在底下跟着跑，跑得比他还高兴。
@api look low
李白: 贾兄！我飞着呢！你看见没有！
? 看见了。
  @heart qi 1
  我: 你袖子兜着风，像一条鱼。
? 你慢点！
  @heart qing 1
  我: 慢点！底下是缸！
  李白|surprise: 什么缸？
  我: ……没什么。
@image jinghuyue
@wait 1600
@fade paper 450
@set m_flew
@api land
@goto libai he_li now
@goto me he_me now
@cam shore mid cut
@fade clear 700
@novel 盖子一挪，满院子亮了一下，他在梦里就飞了起来。没有船，没有翅膀，也没有人问凭什么。他一路喊我，贾兄，我飞着呢，你看见没有！影子在水上跟着他跑，跑得比他还高兴。
@cam shore mid
@show he
: 落地的时候天还没有亮。水边停着一条小船，船头坐着一个老头，在钓月亮。
@bond libai 1
@cam free

## tm_he
@goto libai he_li now
@goto me he_me now
@cam he mid
贺知章: 小点声。快咬钩了。
@cam shore mid
李白|surprise: 季真！
贺知章|smile: 哟，[[谪仙人|a_zhexian]]。你也下来了？还是我上来了？
李白: 我正要去看你。到了越地，头一个找你。
贺知章: 好说。门口就是[[镜湖|tm_jinghu]]，皇上赏的，一钩子下去全是我的。
@if hour<1
  @act he laugh 1.6 &
  : 船漂远了。他冲我们举了举钓竿。时辰不多，没有追。
  -> tm_idle
@end
? 坐下陪他钓一会儿。（一个时辰）
  @hour
  @pose me sit
  @pose libai sit
  @cam shore mid
  @road tm_he
  贺知章: 回来那天，村口的小孩拦着我，问，老头儿，你从哪儿来？
  贺知章|laugh: 我笑死了。真的。
  @act libai laugh 2 &
  : 他说得很轻。李白也笑，笑得直拍腿。
  李白: 我带酒来。这回我不解金龟，我没有金龟。
  贺知章: 你带。放门口就行。
  @cam me close
  > 他前年就不在了。回乡没几个月的事。东鲁离得远，信还在路上。
  @cam libai~me mid
  @cam he near
  @hand he he/H 3200 &
  : 船头的老头看着我，把一根手指竖在嘴边。
  ? （悄声）太白，他不在了。
    @set tm_he told
    @memo libai tm_he_told
    李白|serious: 梦里说的话，不作数。
    @wait 900
    李白|serious: ……他刚才没喝我的酒。
    贺知章: 不喝了。喝了又要赊账。
  ? 去越地的时候，早点去看他。
    @set tm_he hint
    @memo libai tm_he_hint
    李白: 自然。头一个就去。
    李白|serious: ……你说“早点”的时候，没看我。
  ? （什么也不说）
    @set tm_he kept
    @memo libai tm_he_kept
    @hand me me/H 2400 &
    > 我把手指头也竖了起来。老头冲我点了点头。
    贺知章: 年轻人懂事。
  @codex tm_hejian
  @cam shore mid
  @pose me idle
  @pose libai idle
  @hide he
  @set tm_he_seen
  : 船一荡，人和钓竿都淡了，水上剩一个圈，慢慢大起来。
? 不打搅他。
  贺知章: 去吧，山在那边。上山慢点，你那鞋不行。
@set tm_he_seen
@cam free

## tm_shoes
@goto me shoes_me &
@cam stair mid
@act me crouch 2.4 &
: 山脚下一间旧屋，门口摆着一双木屐，底下的齿是活的。
> [[谢灵运|p_xiegongji]]的鞋。上山拆前齿，下山拆后齿。
@if !flag.m_flew
  : 鞋里落了层灰，像是等了很久。李白还在湖那头。
@elif !flag.tm_shoes
  @goto libai shoes_l speed=2
  @act libai crouch 1.5
  @set tm_shoes
  @cam libai~me wide
  @act libai laugh 1.8 &
  李白: 合脚！他等了我三百年。
  @act me point 1.8 &
  我: 你穿反了。
  @goto libai stair_b &
  李白: 那就是下山的时候合脚。
@else
  : 鞋不在了，在他脚上。左右还是反的。
@end
@cam free

## tm_stair
@cam stair wide
@if !flag.m_stair
  : 石壁上搭着一架梯子，升到一半，叫云吞了。再往上，又露出细细的一小截。
  : 云里头吱呀一声。不像云的声音，像木头。
  > 院子里那架梯子，好像也有一根横档不牢。
@elif !flag.m_flew
  : 云里头不响了。踩上去，是实的。可是李白还在湖那头，没有过来。
@elif !flag.m_sun
  : 云里头不响了。踩上去，是实的。当中有一级，踩着像根柴火棍。
  -> tm_sun
@else
  : 梯子还在，云还是一团一团地往上冒。
@end
@cam free

## tm_sun
@goto me stair_me
@cam libai~me mid
@act libai point 1.6 &
李白: 你先上。
@face me libai
我: 凭什么？
@act libai sad 1.1
李白: 我怕你在底下看见我腿抖。
@cam stair wide
@goto me stair_up &
@wait 1100
@goto libai stair_up &
@wait 2600
@fade paper 500
@goto me sea_me now
@goto libai sea_li now
@time dawn
@cam sea wide cut
@fade clear 1100
@plate tm_sun
: 爬到一半，云薄了。海就在脚底下，太阳刚从里头出来，还湿着。
@image qingyunti
@sfx rooster
@if flag.tm_cock
  : 头顶上一声鸡叫，亮得把云都叫散了一层。
@else
  : 头顶上，不知哪儿的一只鸡，睡过了头，慌慌张张补了一嗓子。
@end
@image tianji
@cam sea near
@act libai pointup 2.2 &
李白|laugh: 天鸡！那是天鸡！天下的鸡都听它的！
> 那只鸡我认得。它傍晚还叼了我一口。
? 跟他说，那是你家的鸡。
  @set tm_ownhen
  李白: 胡说。我家的鸡哪有这个嗓子。
  李白: ……不过它是有点傲。
? 是，天鸡。
  @heart hao 1
  李白: 你看，你也听见了。两个人听见，就不算做梦。
@set m_sun
@bond libai 1
@cam sea wide
@time night
: 再往前，路多了起来。每拐一个弯，就多出两个弯。花靠着石头，人靠着花，天忽然就黑了。
@goto libai wood_b now
@bark 李白 往东下，有一条坡！
@cam free

## tm_wood
@cam wood wide
@if !flag.m_beast
  : 林子深处有什么在吼。一声高，一声低，中间还停下来喘口气。
  : 另一边咕嘟咕嘟的，像有条龙在泉底下翻身。
  > 熊不会停下来想词儿。
@else
  : 安静了。云低下来，要下雨的样子。水面上起着一层烟，有点药味。
@end
@cam free

## tm_door
@cam gate wide
@if !flag.m_gate
  : 两扇石门，跟山一样高，当中一道缝，透着光。推一推，纹丝不动。
  @sfx thunder
  : 打雷了。咚，咚，咚。隔一会儿，又是三下。
  > 雷不会敲三下，停一停，再敲三下。
@else
  -> tm_xian
@end
@cam free

// ───────── 院子（746，夜） ─────────

## tm_bed
@if flag.tm_woke
  : 席子上还有一个人形的印子，竹篾压出来的。
  > 这就是“枕席”。
@elif flag.tm_stovedone && !flag.sq_seen
  -> tm_shaqiu
@else
  @cam bed mid
  : 他睡得很沉，嘴角往上翘，两只脚在被子里一蹬一蹬。
  @if !flag.m_flew
    > 大概在找能踩的水。
  @elif !flag.m_sun
    > 大概在爬梯子。
  @else
    > 梦里他说腿怕。腿是在抖。
  @end
@end
@cam free

// 藏诗：沙丘城下寄杜甫。药熬好了以后，回头看看他
## tm_shaqiu
@cam bed mid
// 不演：睡着的纸人不翻身
: 他翻了个身，被子掉了一半。枕头底下露出一角纸。
: 折痕都磨毛了。折起来，又打开过许多回。
? 抽出来看看。
  -> tm_shaqiu_read
? 给他把被子拉上。
  // 不演：他躺着，手在被子里
  : 他抓住我的袖子，含含糊糊地说：“……子美，你数错了。”
  : 抓了一会儿，自己松开了。
  @cam free

## tm_shaqiu_read
@set sq_seen
@pose me read
@prop sq at me/R model=letter
@cam me near
: 纸上有酒印子，一个圈，又一个圈。
> “我来竟何事，高卧沙丘城。城边有古树，日夕连秋声。”
> “鲁酒不可醉，齐歌空复情。思君若汶水，浩荡寄南征。”
: 题目写得很端正：[[寄杜甫|tm_shaqiu]]。没有写寄到哪儿。
@warp pingyang bed_girl
@pose pingyang carry
@prop med at pingyang/R model=bowl
@cam pingyang~me mid
平阳: 别念出声。他要醒的。
@cam pingyang near
: 她端着药站在后头，不知道站了多久。
平阳: 这张托人带过三回。
平阳: 人家都问，杜二是谁，做什么官的。
平阳: 没有官，就不好带。
> 这一年，满天下晓得杜甫的人，大概坐不满一张桌子。
@wait 900
平阳: 他写这个那天，一个人喝了一坛。坐到半夜，跟我说，这酒坏了。
? 坏了？
  平阳: 我尝了。没坏。
? 他也有喝不醉的时候。
  平阳: 他跟外头人喝，一碗就醉。跟自己喝，怎么也不醉。
@wait 1200
> “鲁酒不可醉”。集子底下有条注，说是鲁地的酒味道薄。
? 给我。我替他带到。
  @set sq_letter carry
  @memo pingyang tm_sqcarry
  @cam pingyang~me mid
  平阳: 你认得杜二？
  @act me point 1.6 &
  我: 认得。瘦，领口扣得很严，什么都记账。
  @pose me idle
  @wait 700
  @prop sq to pingyang/L 700
  : 她看了我一会儿，照原来的印子把纸折好，递给我。
  @pass sq pingyang me
  平阳: 那你跟他说，酒没有坏。
  @prop sq off
? 放回去。让他自己寄。
  @set sq_letter keep
  @memo pingyang tm_sqkeep
  @pose me idle
  @prop sq off
  @act pingyang crouch 1.8 &
  : 她把纸塞回枕头底下，塞得很深。
  平阳: 他夜里要摸一摸的。在就行。
@prop med off
@poem tm_shaqiu
@codex tm_shaqiu
@road tm_shaqiu
@heart qing 1
@if flag.m_beast
  @warp pingyang ygate_p
@else
  @warp pingyang stove
  @pose pingyang sit
@end
@cam free
@novel 后来的人替杜甫不平，说他给李白写了十几首，李白回他的只有两三首。我在沙丘的院子里见过一首，压在枕头底下，折痕都磨毛了。没寄出去，是因为没有人知道该寄给谁。天宝五载，“杜甫”两个字，拿去问路是问不着的。

## tm_jar
@cam jar mid
@if flag.m_moon
  : 缸敞着。踩着石头往里看，月亮在里头，漂了一片柿子叶。
  -> tm_idle
@end
@goto me jar_me now
: 柿子树底下一口大水缸，比我还高。上头扣着张草编的盖子，盖子上坐着一个小孩。
伯禽: 不许掀。
我: 里头有什么？
伯禽: 月亮。
伯禽: 阿爷说过，他要跟月亮走。我把它扣住了。
> 他坐得很直。看得出来，已经坐了好一阵，腿都麻了。
? 你掀条缝。他看一眼，看完还你。
  @set tm_owe
  @memo boqin tm_moonowe
  伯禽: 拉钩。
  : 拉了钩。他的手冰凉，全是稻草印子。
? 扣不住的。你看，天上那个还在。
  伯禽: ……天上怎么也有一个？
  伯禽: 那我白坐了。
  @goto boqin jar_by now
  @act boqin wipe 2.4 &
  : 他想了想，没哭。从盖子上滑下来，先揉腿，后揉眼睛。
? 我替你坐会儿，你去歇着。
  @heart qing 1
  @memo boqin tm_sat
  @goto boqin jar_by now
  @pose boqin idle
  @warp me jar_top
  @pose me sit
  @cam jar top hold
  : 我坐上去。盖子有点扎。他站在旁边看着我，不放心。
  伯禽: 你要往当中坐。月亮在当中。
  : 坐了有一袋烟的工夫。他自己过来，掀开了一条缝。
  @goto me jar_me now
  @pose me idle
  伯禽: 让他看看吧。他病着。
@goto boqin jar_by now
@pose boqin idle
@sfx water
@set m_moon
: 盖子一挪，满院子都亮了一下。
@cam jar near
伯禽: 他看见了没有？
我: 看见了。乐坏了。
: （松开“揭”，回梦里）
@cam free

## tm_ladder
@cam ladder mid
@if flag.m_stair
  : 梯子靠在楼前。新绑的那根横档是柴火棍，绑得很丑，很结实。
  -> tm_idle
@end
: 梯子靠在木楼前头，当中有根横档朽了，一踩就转。檐上立着那只鸡，站着睡，像个当官的。
? 找根柴火棍，绑上。
  @act me crouch 2
  @sfx creak
  @set m_stair
  : 灶边的柴，挑了一根直的，拿草绳绕了七八道。
? 扶着，先凑合。
  @act me hold 2
  : 我把肩膀顶在底下。梯子不晃了，鸡睁开了一只眼。
  @set m_stair
? （爬上去看看那只鸡）
  @act me climb 1.6
  : 爬到那根横档，脚底下一转，差点下来。只好先把它绑上。
  @set m_stair
: 檐上那位还睡着。
? 捅它一下。
  @set tm_cock
  @sfx rooster
  : 它蹦起来，冲着月亮叫了一声，叫完发现叫早了，装作没有这回事。
? 让它睡。
  : 鸡也有鸡的时辰。
@cam free

## tm_boqin
@if flag.m_gate
  伯禽: 他们进来了。我没有哭，是门太重。
@elif flag.m_beast
  -> tm_yardgate
@elif flag.m_moon
  -> tm_bearboy
@else
  -> tm_jar
@end

## tm_bearboy
@warp boqin pile
@pose boqin crouch
@goto me pile_me now
@cam pile wide
: 柴堆上蹲着一头熊。熊身上披着蓑衣，露出一截小孩的腿。
@act boqin cheer 1.6 &
伯禽: 嗷——呜——
我: 你做什么？
伯禽: 路上有熊，他就不去了。
@if !flag.m_sun
  伯禽: 他还没到有熊的地方。我先练练。
  -> tm_idle
@end
> 原来他不光会扣月亮。
? 陪他一起吼。（一个时辰） {if hour>0}
  @hour
  @set tm_bear
  @road tm_bear
  @memo boqin tm_bear
  @goto boqin pile_l now
  @cam pile mid
  @act boqin cheer 2 &
  @act me cheer 1.8 &
  : 我把外袍翻过来披上。两头熊，一大一小，绕着柴堆走。
  伯禽: 你要从肚子里吼。我阿爷教的，他写诗也这样。
  @act me cheer 1.6 &
  我: 嗷——
  伯禽|laugh: 你这个像牛！
  @cam bed mid
  : 榻上那位在被子里缩了缩脚。过一会儿，又把脚伸出来了。
  @cam pile mid
  伯禽: ……他还是要去，是不是？
  我: 他怕熊的时候，也是往前走的。
  伯禽: 嗯。我也是。
? 阿爷不怕熊。他怕你不睡觉。
  伯禽: 那我睡着吼。
  @warp boqin pile
  @pose boqin lie
  @cam pile wide
  : 他真的试了一下，躺在柴堆上，闭着眼睛，小声嗷了一句。
? 他听见了。听得一清二楚。
  @heart qi 1
  伯禽: 怕了没有？
  我: 他说，腿怕。
  @act boqin nod &
  : 他点点头，很满意，又有一点不好意思。
@set tm_beardone
@if flag.tm_stovedone
  @set m_beast
@end
: 还有一条“龙”，在灶上。
@cam free

## tm_pingyang
@cam stove mid
@if flag.m_gate
  平阳: 茶在灶上。客人的碗不够，用我们的。
  -> tm_idle
@end
@if flag.tm_stovedone
  平阳: 药好了。等他醒了，趁热。
  -> tm_idle
@end
@if !flag.m_sun
  平阳: 别跟我说话，我在数火候。
  -> tm_idle
@end
@pose pingyang play
@prop sock at pingyang/L model=sock
: 药罐开了，盖子顶得直跳，咕嘟咕嘟。她没有听见。她低着头，在缝一只袜子。
我: 罐子。
平阳: 啊。
@pose pingyang sit
@act pingyang pickup 1.2 &
@set tm_potoff
: 她一把端开，烫着了，捏住耳朵，没有吭声。龙一下子就不叫了。
? 坐下，陪她把这双缝完。（一个时辰） {if hour>0}
  @hour
  @set tm_sew
  @road tm_sew
  @warp me stove_me
  @pose me sit
  @pose pingyang play
  @prop sock at pingyang/L model=sock
  : 三双袜子，六只，六个样子。她在给它们配对。
  平阳: 他每回都说，三个月就回。
  我: 上回的三个月，是多久？
  平阳: 两年半。
  平阳: 我不怪他。他出门的时候是真的觉得三个月。
  : 灶里的柴塌了一下，火星子往上跑。
  平阳: 你说，外头是不是真的那么好？
  ? 有时候好。
    平阳: 那他怎么每回回来，都是病的。
  ? 没有这儿好。
    平阳: 你跟他说过没有？
    我: 他知道。
    平阳: 知道不顶用。
  ? 他在外头，也老往回看。
    平阳: 那他怎么不走慢点。
  @pose pingyang sit
  @act pingyang wipe 2.6 &
  : 她咬断线头，把袜子翻过来，拿袖口在眼睛上擦了一下。
  平阳: 药熏的。
  平阳: 你别告诉他。
  ? 不告诉。
    @set tm_ping keep
    @memo pingyang tm_ping_keep
    平阳: 嗯。
  ? 我要是告诉他呢？
    @set tm_ping tell
    平阳: ……
    平阳: 那你等他上了路再说。先说了，他就走不成了。
    > 她把两头都想过了。
  @pose me idle
  @goto me stove_out &
  @heart qing 1
? 你阿爷这趟，会早点回来的。
  平阳: 你跟他一个样。说得好听，不说日子。
? 你去睡，我看着。
  平阳: 你看不住。你们看着看着，就看月亮去了。
@set tm_stovedone
@if flag.tm_beardone
  @set m_beast
@else
  : 柴堆那边，还有人在学熊。
@end
@cam free

## tm_yardgate
@cam ygate mid
@if flag.m_gate
  : 院门开着。灯笼一个接一个进来，影子都很大。
  -> tm_idle
@end
@if !flag.m_beast
  : 院门上着闩。外头的路白白的，一个人也没有。
  -> tm_idle
@end
@goto boqin ygate_in now
@pose boqin idle
@goto pingyang ygate_p now
@pose pingyang idle
@goto me ygate_you now
@cam ygate mid
@sfx knock
: 咚，咚，咚。天没亮，外头已经有人了。有灯，有酒气，还有人在调弦。
老鲁: 太白！说好了天亮走，我们来送你！
// 不演：他已经站在门跟前
: 伯禽背靠着门，两只脚抵在地上。平阳站在他边上，手里还拿着袜子。
伯禽: 不开。开了他就走了。
: 又是三下。榻上的人在梦里皱了皱眉。
? 我来开。
  @set tm_opener me
  我: 你往旁边站站，门是往里开的。
  @goto me ygate_push now
  @act me hold 3 &
  @goto boqin ygate_side speed=.8 &
  : 他没有动。我就连他带门，一起慢慢推开了。
? 让平阳开。
  @set tm_opener ping
  : 平阳把袜子揣进怀里，理了理衣襟。
  平阳: 起来。客人站着呢。
  @goto boqin ygate_side &
  @goto pingyang ygate_push
  @act pingyang hold 3 &
  : 她拔门闩的样子，像做过很多回。
? 问伯禽：你想怎么办？
  @set tm_opener bo
  @memo boqin tm_opened
  伯禽: ……我开。
  伯禽: 我开的，就不是他们把他带走的。是我放他去的。
  @act boqin push 1.8
  @set tm_bolt
  @pose boqin carry
  @prop bolt at boqin/R model=bolt
  : 门闩比他的胳膊还粗。他拔了三下，拔出来了，抱在怀里不撒手。
  @goto boqin ygate_side &
@sfx creak
@set m_gate
@cam ygate open
@show laolu
: 门开了。灯笼、酒坛、琴，还有老鲁，一齐挤进来。
老鲁: 哎，人呢？还睡着？
@goto cat gate_b now
@goto cat qin_p &
: 琴往地上一搁，墨团走过去，踩了一脚。铮。
@goto me ygate_you &
> 梦里现在，不知道是什么动静。
@cam free

// ───────── 洞天 ─────────

## tm_xian
@peel off
@goto me xian_me now
@goto libai gate_b now
@cam gate wide
@sfx thunder
@api rumble
@set tm_gateopen
@act libai startle 1.4 &
@show xian_lu xian_lu
@show xian_du xian_du
@show xian_bird xian_bird
@if flag.tm_he_seen
  @show he xian_he
@end
@if flag.xiaoman_word
  @show xian_xm xian_xm
  @hold xian_xm lantern
@end
@wait 900
: 一声响，山塌了半边。石门从当中裂开。
@image shifei
@time dusk
@cam xian wide
@plate tm_gate
: 里头没有顶，也没有底。青的，一直青下去。日头和月亮都在，谁也不碍着谁。
李白|serious: ……
> 他没有喊。我头一回见他看见好东西不喊。
@cam xian wide
@image nichang
@novel 院门一开，他梦里的山也塌了半边，石门从当中裂开。有人下来了，穿着彩虹，骑着风，密密麻麻，像地里的麻。老虎在弹瑟，只会一个音。李白仰着脸，没有喊。我头一回见他看见好东西不喊。
@plate tm_xian
: 有人下来了。穿着彩虹，骑着风。一个，两个，密密麻麻，像地里的麻。
@cam xian_hu mid
@api tiger &
: 一头老虎在弹瑟，只会一个音。铮。
@cam xian wide
@if flag.tm_he_seen
  @cam xian_he mid
  @act he laugh 2 &
  : 贺知章坐在一团云上。替他拉云的大鸟嫌累，自己也站上来了。他不催，光冲我们乐。
@end
? 仔细看看他们的脸。
  @cam xian_lu mid
  @act xian_lu wave 1.6 &
  : 有一位腰里扎着围裙，一身酒气，长得很像隔壁老鲁。
  @cam xian_du mid
  @act xian_du bow 1.6 &
  : 有一位瘦的，见人就拱手，拱得袖子都是墨。
  @if flag.xiaoman_word
    @cam xian_xm mid
    : 还有一个小的，提着一盏灯，灯上写着“{word}”。
  @end
  > 他的神仙，全是他认识的人。
  @set tm_faces
  @heart jing 1
? 往人堆后头看。 {if again}
  @road tm_old
  @show xian_old xian_old
  @cam xian_old mid
  : 最后头站着一个老头，头发全白了，没有骑什么，也没有穿彩虹。
  : 他也在看李白，看得很高兴。
  白头发的人: 他醒了没有？
  我: 快了。
  白头发的人: 那别出声。让他多看一眼。
  : 他说话的时候，一边嘴角比另一边高。
? （看李白）
  @cam libai close
  : 他仰着脸，光照得他眼睛发亮。二十五岁那年看瀑布，也是这个样子。
@cam libai~me mid
李白|serious: 贾兄，我不回去了。
李白|serious: 他们说我是那上头掉下来的。你看，是真的。
李白|smile: 这儿没有人叫我等着。没有人叫我写牡丹。
? 掀开一角，让他看底下。
  @set tm_end saw
  @memo libai tm_saw
  @act me crouch 1.6
  : 我蹲下去，把脚边的云掀起来一点。
  @warp pingyang kid_a
  @pose pingyang sit
  @emote pingyang 闭眼
  @warp boqin kid_b
  @pose boqin sit
  @emote boqin 闭眼
  @era 746
  @cam bed wide cut
  : 榻边上，两个孩子靠着睡着了。一个披着蓑衣，一个手里攥着袜子。
  @wait 1400
  李白|serious: ……
  李白|serious: 那头熊，是他啊。
  @era 1
? 太白，这是梦。
  @set tm_end said
  @memo libai tm_said
  李白|sad: 我知道。
  李白|serious: 你别说出来。说出来就——
? （不说话，陪他站着）
  @set tm_end stay
  @memo libai tm_stay
  : 我们站了很久。没有时辰，所以我也不知道有多久。
  李白|serious: 你怎么不劝我？
  我: 你又不是不知道。
  : 他笑了一下。远处有一只鸡，这回是真的到时辰了。
@sfx rooster
@cam xian wide
@plate tm_wake
: 光一下子没了。人、马、彩虹、老虎，像水泼在沙子上。
@fade paper 700
@pose libai sit
@hide xian_lu
@hide xian_du
@hide xian_bird
@hide xian_xm
@hide xian_old
@hide he
@set tm_woke
@set tm_xian
@era 746
@time morning
@music qing
@goto me morning_me now
@warp libai bed_up
@pose libai sit
@warp boqin bed_kid
@pose boqin idle
@warp pingyang bed_girl
@pose pingyang idle
@warp cat bed_arm
@pose cat sit
@cam bed near cut
@fade clear 500
@act libai reach &
: 他猛地坐起来，两只手往前一抓。
: 抓住了一把席子。
@image zhenxi
@wait 900
@cam bed mid
李白|serious: 云呢？
@pose pingyang carry
@prop med at pingyang/R model=bowl
平阳: 什么云？喝药。
@pose libai sit
@act libai sad 2.6 &
@cam bed near
: 他低头看手里的席子，看了好一会儿，叹出一口长气。
@pose libai sit
@novel 他抓着那张席子，竹篾在手心里压出一道一道的红。刚才那里头还是彩虹。后来他写“惟觉时之枕席，失向来之烟霞”，读书的时候老师说，这是写梦醒后的失落。可是那天我站在榻边上看见的是，席子上有药味，有两个孩子的头发，有一只刚睡醒的猫。他失掉的那些东西都在这儿，就是不发光了。
@cam free

// ───────── 天亮，留别 ─────────

## tm_farewell
@if flag.tm_done
  李白: 送到这儿就行。再送，我要改主意了。
  -> tm_idle
@end
@cam libai near
李白: 我去了一趟。山是真的，月亮是真的。还有熊。
@if flag.tm_end=='saw'
  @look libai bed_kid
  : 他看着伯禽身上的蓑衣，没有说破。
  李白|smile: 那头熊厉害。我差点就不去了。
  伯禽: 真的？
  李白: 真的。腿都软了。
  @cam boqin mid
  @act boqin cheer 1.5
@else
  ? 告诉他，熊是谁。
    @set tm_told
    @memo libai tm_bearknown
    我: 月亮是缸里的。熊披着蓑衣。龙在灶上，加了三钱柴胡。
    @look libai bed_kid
    : 他慢慢转过头去。榻边上，蓑衣底下露着一截小腿。
    李白|serious: ……怪不得。
    李白: 我还想，这熊怎么吼两声，歇一歇，还打嗝。
  ? 不说。让他留着天姥山。
    @set tm_kept
    @heart jing 1
    > 伯禽在蓑衣里冲我摇头。我也冲他摇头。
@end
@if flag.tm_ping=='tell'
  > 平阳看着我。我想起来，要等他上了路再说。
@end
@cam laolu mid
老鲁: 太白，别走了。县里正缺人，我替你递个帖子。
@act laolu bow 1.3
老鲁: 太守那儿，你去弯个腰，说两句软话，年底就有米。
@pose libai sit
@act libai sad 2.6 &
@cam libai near
李白|serious: 弯过了。
李白|serious: 在长安弯了三年。弯到后来，它自己会弯，不用我使唤。
李白|serious: 有一天我照镜子，看见它弯着，屋里没有人。
: 院子里静了一下。连鸡都没有动。
@novel 隔壁老鲁劝他别走，去太守那儿弯个腰，说两句软话，年底就有米。他说弯过了，在长安弯了三年。弯到后来，它自己会弯，不用他使唤。有一天照镜子，看见它弯着，屋里没有人。
@cam bed pair
@pose libai sit
@act me give 1.8 &
李白: 贾兄，纸。
@prop tp at bed_up+0,.03,.5,y model=sheet
@cam libai near
@pose libai write
李白|serious: 世间行乐亦如此，古来万事东流水。
: 他写得很快，像怕那点云从笔尖上跑了。
@goto cat bed_arm+.5,0,-1.5 speed=1 &
@goto boqin bed_arm &
: 伯禽在他胳膊底下钻过来，仰着头。
伯禽: 阿爷，你几时回？
@wait 1300
@pose libai sit
@act libai think 2.6 &
: 笔停住了。
@quote 伯禽: 阿爷，你几时回？
李白|serious: ……别君去兮，何时还？
@pose libai write
@wait 600
: 他把这一句原样写了上去。底下空着，半天没有动。
? 三年。
  @set tm_promise three
  @memo boqin tm_three
  @cam pingyang mid
  @act pingyang startle 1.6 &
  : 所有人都看我。平阳看得最久。
  平阳: 你怎么晓得？
  @cam me near
  我: 猜的。
  @cam libai near
  @act libai laugh 1.8 &
  李白: 哪里要三年！三个月！
? （指一指地边上那棵桃树苗）等它长到楼那么高。
  @set tm_promise tree
  @memo boqin tm_tree
  @act me point 1.8 &
  伯禽: 那是多久？
  我: 你每天量一量。
  @goto boqin sap_b now
  @cam sap near
  @act boqin hug 2.4 &
  : 他真的去量了。桃树苗到他肚脐眼。
  @goto boqin bed_arm now
  @cam libai near
? （不替他答）
  @set tm_promise none
  @heart jing 1
  : 这一句，谁替他答都不对。
李白: 我把鹿放在青崖上。要走的时候，骑上就走，要回来，骑上就回来。
@cam boqin mid
@act boqin think 1.3
伯禽: 鹿是几月？
@image tm_bailu
: 没有人笑。李白也没有答出来。
@cam libai near
: 他低头，把最后一句写完了。笔按得很重，纸都透了。
李白|serious: 安能摧眉折腰事权贵，使我不得开心颜！
@pose libai sit
@poem tm_tianmu
@codex tm_bie
@novel 我小时候背这首诗，背到最后一句，全班都是喊的。老师说，好，有气势。那天在沙丘的院子里，他写到这一句，没有喊。他写完把笔搁下，去摸伯禽的头，摸到一手稻草。我才晓得这一句是写给谁听的：是写给他自己的腰，也是写给两个孩子。
? 问他几句。
  @ask tm_tianmu
? 不问了，天亮了。
  : 灯笼一个一个吹灭了。
-> tm_peach

## tm_peach
@fade paper 500
@warp libai peach_l
@pose libai idle
@warp boqin peach_b
@pose boqin idle
@warp pingyang peach_p
@pose pingyang idle
@goto me peach_me now
@cam peach mid cut
@fade clear 700
平阳: 走之前，把它种上。
: 一棵桃树苗，根上裹着湿泥。她昨天就从集上买好了。
李白: 种哪儿？
@act pingyang point 2 &
平阳: 楼东头。我在楼上，推窗就看见。
? 让他一个人种。
  @set leave_peach him
  @pose libai crouch
  : 他挖得很认真，挖歪了。平阳没有说。
  李白: 这树是我种的。往后开了花，算我在家。
? 叫上两个小的，一起种。
  @set leave_peach all
  @memo pingyang tm_peach
  @pose libai crouch
  @pose boqin hold
  @pose pingyang crouch
  : 伯禽扶着，平阳培土，他浇水，浇了自己一鞋。
  李白: 都别松手。松了它就歪着长。
  伯禽: 像阿爷。
@road tm_peach
@image taomiao
@sfx dig
@pose libai idle
@pose boqin idle
@pose pingyang idle
: 树苗站住了。风过来，它晃了晃，替所有人晃的。
@face libai gate now
@cam libai mid
: 他背上包袱。包袱里六只袜子，有三双是对的了。
@set tm_done
@if flag.tm_owe
  伯禽: 月亮还没还我。
  李白: 在缸里，一直在缸里。我就借了一夜。
@end
@cam gate out cut
@warp libai gate_in
@goto libai gate_far speed=2 &
@novel 树苗站住了。他背上包袱出了门，走得很快，没有回头。包袱里六只袜子，有三双是对的了。
: 他出了门，走得很快，没有回头。
@if flag.tm_ping=='tell'
  @memo libai tm_ping_told
  @goto libai gate_go now
  @goto me gate_me now
  : 我追了两步，在他耳朵边上说：平阳哭了。
  : 他脚下绊了一下，还是没有回头。拿袖子在脸上抹了一把。
  李白: 药熏的。
  > 一家人。
  @goto libai gate_far &
  @novel 我追了两步，在他耳朵边上说，平阳哭了。这是她交代的，要等他上了路再说。他脚下绊了一下，还是没有回头，拿袖子在脸上抹了一把，说，药熏的。
@end
@hide libai
@cam peach wide cut
: 我把画边按平。院子慢慢淡下去，先没了灯，再没了鸡叫。
@if flag.tm_promise=='tree' || flag.tm_sew
  @road tm_erzhi
  : 纸角上忽然多出几行小字，墨色新一点。是三年以后，从金陵寄来的。
  : 楼东一株桃，枝叶拂青烟。此树我所种，别来向三年。
  : 桃今与楼齐，我行尚未旋。
  @novel 三年以后他还没有回来，从金陵寄了一首诗。桃树已经跟楼一样高了，他在那边，也在量。
  @poem tm_erzhi
  @codex tm_erzhi
  > 他在那边，也在量。
@end
@heart qing 1
@illus shot
@fade paper 1600
@chapter ch5
