## ch1_start
@music lushan
@fade paper 10
@wait 500
@sfx water
: 先听见的是水声。
@fade clear 1800
@cam start low
@paint start 7 2600
@wait 1400
: 脚底下有一圈草。草是湿的，绿得很新，像刚画上去。
: 再往外一步，是白的。
> 不是雾。我蹲下去看，有帘纹，两指宽的一道一道。
> 是纸。
@cam player mid
: 手机：无服务。电量61%。日期那一栏转了很久，最后不转了。
> 无服务。这个我信。
@sfx cat
: 墨团蹲在前面的白地里。它走一步，脚下就洇出一块青石。
> 好。它认路。我只是出来捞猫的，捞着就回去。
@cam free
@novel 我掉在一条溪边。只有脚下那一圈是有颜色的，青草，湿泥，半块石头，往外全是白纸。我修过那么多残画，头一次站在残的那一边。猫在前面走，走过的地方慢慢有了石阶。我没有别的主意，就跟着它。

## ch1_stream
@if !flag.c1_stream
@set c1_stream true
: 溪水从白处流出来，流到我脚边才有了颜色。
: 我掬了一捧。凉的，有石头味。
> 纸上的水不该有味道。
@else
: 水里照得见我：羽绒服，黑眼圈，头发里一片雪还没化完。
@end

## ch1_granny
@if !flag.c1_granny
-> ch1_granny_first
@elif flag.c1_dawn && !flag.c1_granny_bye
-> ch1_granny_bye
@elif !flag.granny_letter
-> ch1_granny_letter
@elif !flag.c1_granny_c
@set c1_granny_c true
阿婆: 信我揣着呢。樵夫后天下山，去江州，船上人再往北带。
我: 这么走，要走多久？
阿婆: 快的话，明年。
阿婆|smile: 十年都等了，还差它走这几步？
@elif flag.met_libai && !flag.c1_granny_d
@set c1_granny_d true
阿婆: 见着那个疯子了？他吃东西了没有？
我: 他光顾着跟瀑布吵架。
: 阿婆往我怀里塞了两个熟鸡蛋。
阿婆: 你一个，他一个。别叫他两个都吃了。
@item egg 2
@else
阿婆: 茶在壶里，自己倒。我眼睛看着鸡呢。
@end

## ch1_granny_first
@paint tea 11 2200
@cam granny mid
阿婆: 哎，客人。站着不累啊？
@face granny player
我: 您这儿……外面怎么都是白的？
阿婆: 雾大。庐山嘛。
> 她脚边那只鸡，一半有颜色，一半没有。鸡自己也不在意。
阿婆: 打哪儿来？
我: 西安。
阿婆: 没听过。远不远？
我: 挺远的。
阿婆: 远客喝茶，近客也喝茶。坐。
@sfx pour
: [[茶里有姜，有盐|a_tea]]，还有一段葱。
> 我咽下去了。修书的人，什么糨糊没尝过。
: 阿婆捏了捏我的袖子。
阿婆: 你这身衣裳，塞了多少只鸭子？
我: ……标签上说，九成是鸭子。
阿婆|smile: 我说呢。暖和，就是走起路来沙沙响，打不着猎。
阿婆: 你要往上走，替我带个话。瀑布底下有个后生，赊了我三壶酒，说拿诗还。
我: 他还了吗？
阿婆: 还了，墙上贴着呢。我又不识字，你看看写得好不好？
@cam tea near
: 墙上那张纸糊着个破洞，墨迹飞得要从纸上跑掉：
: “欠酒三壶。来日还以金樽。李白。”
@music none
@wait 1500
> 我修过宋人刻他的集子，明人抄他的集子。我没见过他的字。
> 他的字，此刻在堵一个漏风的窟窿。
@wait 600
@music lushan
阿婆: 怎么样？
? “写得真好。”
  我: 写得真好。
  阿婆: 那就值三壶。
? “这是欠条。”
  我: 阿婆，这是张欠条。
  阿婆|laugh: 我就说嘛！写诗的人，哪有写得这么短的。
阿婆: 你再给他带一壶。就说再不给钱，我上去拿他的剑。
@item wine 1
@image hujiu
@set c1_granny true
阿婆: 顺着崖边走，先看见一棵歪脖子老松。它歪向哪边，路就在哪边。
@cam free
@novel 山腰有个茶寮，卖茶的阿婆请我喝了一碗放盐和葱的茶。墙上糊着张纸，她说是个后生拿来抵酒账的诗。我凑过去看，是一张欠条，落款两个字：李白。风从纸后面吹过来，把那两个字吹得一鼓一鼓的。我站在那儿看了很久，阿婆以为我在算账。

## ch1_iou
@if !flag.c1_granny
: 墙上破了个洞，拿张纸糊着，风一吹就鼓起来。
@elif !flag.c1_iou
@set c1_iou true
: 欠条边上沾着饭粒。阿婆是拿米汤贴的。
> 米汤其实不错，好揭，不伤纸。我忍住了。
? 把翘起的角抿平
  : 我用指甲把翘起的角一点点抿平。
  > 上不了博物馆，就让它再多挡一年风吧。
  @heart jing 1
? 不动它
  > 修旧如旧。它现在是一块补丁，补丁有补丁的活法。
@else
: “来日还以金樽。”金樽。口气不小。
@end

## ch1_granny_letter
@if !flag.c1_letter_ask
@set c1_letter_ask true
阿婆: 看你盯着那张纸看半天，你是识字的？
我: 识一些。
阿婆: 那替我写封信吧。我儿子石生，去长安学做饼，十年了。
我: 他来过信吗？
阿婆: 没有。他也不识字嘛。
@else
阿婆: 忙完了？那信，还写不写？
@end
? 替她写
  -> ch1_letter_write
? 先忙别的
  我: 等我下山再写，行吗？
  阿婆: 行。我又不走。

## ch1_letter_write
@pose player write
: 纸是包茶的纸。笔秃了一半。
阿婆: 你就写：屋顶漏了，我拿瓦盖上了。
阿婆: 芦花鸡死了。又买了一只，还叫芦花。
阿婆: 你那床被子我晒着呢，年年晒。
: 她停下来，拿袖子擦了擦桌子。桌子不脏。
阿婆: 没了。就这些。
> 屋顶，鸡，被子。她一个“想”字也没说。
? 一字不加，照写
  @set granny_letter 'said'
  @heart jing 1
  我: 就这些。一个字没多，一个字没少。
  阿婆: 那就好。写多了，他还当我出了什么事。
? 悄悄在末尾添三个字：想你了
  @set granny_letter 'added'
  @heart qing 1
  : 我添了三个字，没念出来。
  阿婆: 我说完了，你怎么还在写？
  我: ……写日子呢。
  : 她看着那三个字，看了好一会儿。她不识字。
  阿婆: 这日子写得好看。
? 停住笔：“夜里门闩吗？”
  @set granny_letter 'door'
  @heart qing 1
  我: 阿婆，您夜里闩门吗？
  : 她半天没作声，去把壶盖盖好，又揭开。
  阿婆: ……你写上吧。门没闩。
  我: 就写这个？
  阿婆: 就写这个。他知道的。
@pose player idle
> 吹干了墨我才发现，我写的全是简体。
@if flag.c1_wood
: 樵夫挑着柴路过，探头看了一眼。
@else
: 有个挑柴的路过，探头看了一眼。
@end
樵夫: 我瞅瞅。这字怎么缺胳膊少腿的？
阿婆: 缺胳膊少腿怎么了？缺胳膊少腿，也得回家。
@codex a_jianti
@if flag.granny_letter=='said'
@novel 我替阿婆写了一封信，给她十年没有音讯的儿子。屋顶漏了，鸡死了，被子年年在晒。她说就这些，我便只写了这些。修书的人知道，原纸上没有的字不能乱添。可我把“年年晒”那三个字写得比别的字慢。写完才发现用的是简体，但愿北边有人认得。
@elif flag.granny_letter=='added'
@novel 我替阿婆写了一封信。她交代了屋顶、鸡和被子，然后说没了。我在末尾多写了三个字。这是我入行以来头一回往别人的纸上添东西，按规矩该写检讨。她不识字，却指着那三个字说，这日子写得好看。
@else
@novel 阿婆说了屋顶，说了鸡，说了一床年年晒的被子，就说没了。我问她夜里闩不闩门。她把茶壶盖上，又揭开，说，你写上吧，门没闩。整封信我只记得这三个字。后来我见过许多写思乡的好句子，都不如它短。
@end

## ch1_granny_bye
@set c1_granny_bye true
阿婆: 要下山了？那疯子也走？
我: 也走。他说去长安。
阿婆: 都去长安。长安装得下这么多人吗？
@if flag.granny_letter
阿婆: 你要是碰见我儿子，左边眉毛断一截的，就是他。
@else
阿婆: 你要是碰见个左边眉毛断一截的，跟他说……
阿婆: 算了。跟他说茶寮还开着。
@end
我: 我记着了。

## ch1_woodcutter
@if !flag.c1_wood
@set c1_wood true
@face woodcutter player
樵夫: 别往前了，前头是涧。
我: 桥呢？
樵夫: 桥？桥就在——
: 他回头指。那里什么都没有，连“什么都没有”都没画。
樵夫|surprise: ……昨天还在的。
我: 昨天你走过？
樵夫: 走过啊。你这么一问，我倒想不起来了。
> 纸上这一段缺了。缺的地方，连记得它的人也跟着缺了一块。
@if !flag.c1_granny
樵夫: 先回茶寮坐坐吧。阿婆的茶，喝了就不想过桥了。
@end
@elif flag.c1_duel && !flag.c1_wood_song && flag.gully
@set c1_wood_song true
樵夫: 听说你跟瀑布下那位斗诗了？
樵夫: 他昨日也找我斗。我唱了一段，他听完闷头喝酒去了。
我: 你唱的什么？
樵夫: 就砍柴的调子。你敢不敢对？
? “来。”
  @duel woodcutter
  @if result=='win'
  樵夫|laugh: 行啊！你要是没饭吃了，来跟我砍柴。
  @heart hao 1
  @else
  樵夫|laugh: 你词是好词，没力气。唱这个得先出一身汗。
  @end
? “我不会唱歌。”
  樵夫: 谁会啊？山里没人听，才敢唱的。
@elif flag.gully && !flag.c1_wood_b
@set c1_wood_b true
@if flag.gully=='gudeng'
樵夫: 好家伙，灯搭的桥。这下夜里砍柴也看得见路了。
@elif flag.gully=='gusong'
樵夫: 这松树倒得真是地方。我砍了二十年柴，没一棵肯这么倒。
@elif flag.gully=='hujiu'
樵夫: 我从那桥上过来，头有点晕。是我的事，还是桥的事？
@elif flag.gully=='yunhai'
樵夫: 那云我踩了，是实的。我没敢跟我婆娘说。
@else
樵夫: 桥又有了。我就说昨天还在嘛。
@end
@elif !flag.c1_deer_tip
@set c1_deer_tip true
樵夫: 你见过白鹿没有？
我: 没有。
樵夫: 我见过一回，就在那座废庙后头。那天我没带斧子。
樵夫: 后来天天带斧子，就再没见过。
@elif image.bailu && !flag.c1_wood_deer
@set c1_wood_deer true
樵夫: 你见着了？……它胖了没有？
我: 挺好的。
樵夫|smile: 那就行。别跟人说在哪儿。
@else
樵夫: 走路看脚，砍柴看手，过日子看天。没了，我就会这三句。
@end

## ch1_got_gusong
> 那棵松歪得很有道理。风从左边来了几百年，它就往右让了几百年。
@paint pine 9 1800
: 墨团蹲在树根上，冲着涧那边甩了甩尾巴。

## ch1_pine
: 树皮上刻着一道一道的杠，像小孩量身高。最高那道，才到我腰。
> 不知道量的是哪家的孩子。后来大概长大了，走了。
@if !image.gusong
> 凑这么近，只看得见树皮。退两步，入神看看它整棵的样子。（按 Q，手机点眼睛）
@end

## ch1_got_yunhai
> 云从脚底下过去。我忽然想起来，窗外那场雪这会儿应该停了。
@paint cloud 12 2200

## ch1_cloud
@if !flag.c1_cloud
@set c1_cloud true
: 我朝云里喊了一声：“喂——”
@wait 900
: 过了一会儿，下面有人骂了一句。
> 听不清骂的什么。但很亲切。
@else
: 我没再喊。人家可能在睡觉。
@end

## ch1_shrine
@if !flag.c1_shrine
@set c1_shrine true
@paint shrine 9 2000
@cam shrine wide
: 一座荒了的小庙。瓦漏，门倒，佛像的头不知去向。
: 东墙上还剩半幅壁画：山，树，一头鹿。鹿是白的。
> 不对。不是白鹿。是没画完，画到鹿，那人就停了。
: 颜料碟还搁在墙根，干成了龟壳纹。
? 替它点上眼睛
  > 按规矩，不该动。
  : 我用口水化开一点墨，点了。
  @sfx brush
  @heart qi 1
  @set c1_deer 'eye'
? 只替它擦擦灰
  : 我拿袖口擦掉墙上的积灰，一点颜色也没添。
  > 人家停在这儿，也许有停在这儿的道理。
  @heart jing 1
  @set c1_deer 'dust'
@wait 900
@sfx wind
: 起了一阵风。我揉了揉眼。
@wait 500
: 墙上只剩山和树。
@cam deer wide
@wait 1200
@cam free
@novel 山里有座塌了半边的庙，墙上有头没画完的鹿。我替它收拾了一下，转个身的工夫，墙就空了。我在庙后头的林子边上看见了它，白的，安安静静地低头吃草。我想，它大概等了很久，等一个人来跟它说，画到这儿也行。
@elif image.bailu
: 墙上没有鹿。墙根多了几粒新鲜的鹿粪。
> 这个细节，我就不写进修复报告了。
@else
: 山和树还在。鹿出门了。
> 应该没走远。
@end

## ch1_got_bailu
@cam deer near
: 它抬起头。我们互相看了一会儿。
@if flag.c1_deer=='eye'
> 它左眼比右眼大一点。是我手抖。对不起。
@else
> 它没有眼睛，只有两块留白。可我知道它在看我。
@end
@cam free
@codex a_bailu

## ch1_bridge
@if count.images<2
: 前面是断的。纸上这一段什么也没有，风从底下往上吹。
> 得拿点什么填上。可我手里，只有一盏灯。
> 茶寮在后头。先去坐坐，问问路。
@else
@cam gully wide
: 山路走到这儿断了。对岸画得好好的，中间是一道白。
> 修画的行话叫“补白”。缺了的地方，要补得跟四周接得上气。
> 眼下我没有笔，也没有颜料。只有路上看进心里的那几样东西。
@fill gully
@if !flag.gully
> 再想想。
@cam free
@else
-> ch1_bridge_done
@end
@end

## ch1_bridge_done
@paint gully 13 2400
@cam gully_far wide
@wait 1500
@if flag.gully=='gudeng'
: 一盏，两盏，三盏。灯在白里亮起来，排成一条悬着的路。
> 是我桌上那盏。连灯罩上的污点都一样。
: 踩上去是暖的。
@heart qing 1
@novel 涧上没有桥。我想着修复室那盏台灯，伸出手，灯就一盏一盏地亮到了对岸。走在上面，脚底是暖的。我加了那么多年的班，头一回觉得，那盏灯也算给我照过路。
@elif flag.gully=='gusong'
: 白里先长出一条根，再是干。一棵老松横着倒过来，把两岸扣上了。
: 松针落了我一肩。
> 歪了几百年，原来是在练这个。
@heart jing 1
@novel 涧上没有桥。我把崖边那棵老松想了一遍，想到它的疙瘩和裂口，它就从白处长了出来，横着，刚好够到对岸。我从它背上走过去，走得很慢，怕它觉得重。它一声没吭，只掉了几根松针，落在我领子里，扎了我一路。
@elif flag.gully=='hujiu'
: 白里泼开一道酒，琥珀色的，流到半空就停住了，凝成一弯桥。
: 踩上去微微地晃。也可能是我在晃。
> 阿婆要是知道我拿她的酒修桥，账得记到我头上。
@heart hao 1
@novel 涧上没有桥。我没有别的，只想到怀里那壶赊来的酒，于是一道酒就悬在了半空，弯弯的，亮亮的。我滴酒未沾，过桥的时候却走不成直线。对岸的草都比这边香一些。
@elif flag.gully=='yunhai'
: 云从涧底涨上来，涨到齐了岸，不动了。
: 我伸脚试了试。软，但是托得住。
@heart jing 1
@novel 涧上没有桥。云却从底下漫上来，跟两岸一般平，等着我。修画的时候老师傅常说，最难补的是云，因为它什么都不是，又处处都接得上。我踩着云过了涧，没有低头看。
@elif flag.gully=='bailu'
: 那头鹿从白里走出来，前蹄搭着这岸，后蹄还在那岸，身子越拉越长。
: 它低头看看我，意思是快点。
@heart qi 1
@novel 涧上没有桥，那头白鹿替我当了桥。它站在两岸之间，背脊弯弯的，毛很短，踩上去有体温。我到了对岸回头，桥还在，鹿也还在林子里吃草。我决定不去想这件事。
@else
: 白里慢慢有了形状，伸到对岸，搭住了。
> 桥长得有点怪。能走。
@novel 涧上没有桥。我把路上看进心里的东西放了上去，它便成了桥。我这辈子补过许多窟窿，头一回需要自己从上面走过去验收。走到中间我停下来蹦了两下，结实，这才放心往前走。
@end
@cam free
: 对岸传来人声。有人在骂瀑布。

## ch1_bridge_look
@if flag.gully=='hujiu'
: 桥身上有几个浅浅的牙印。看高度，是猫。
@else
: 我蹲下敲了敲。结实。比我单位那座楼梯结实。
@end

## ch1_libai
@if !flag.c1_met
-> ch1_meet
@elif !flag.c1_shoe
李白: 鞋！漂到那边石头底下了！快，它要下山了！
@elif !flag.met_libai
-> ch1_name
@elif !flag.c1_duel
-> ch1_lines
@elif !flag.c1_dusk
-> ch1_to_dusk
@else
李白: 走啊，上石台。
@end

## ch1_meet
@paint pool 16 2600
@paint falls 26 3600
@cam falls low
@wait 1400
@cam libai mid
李白|serious: 你再说一遍！
: 瀑布又说了一遍。
李白: 听见没有？说来说去，就这一句！
我: ……我刚到。
@face libai player
李白|surprise: 你是人？
我: 应该是。
李白: 那正好，来评评理。我在这儿坐了三天，四句诗，它就是不肯给全。
: 他二十来岁，眼睛亮得不讲道理。头发上全是水，剑扔在一边，压着一双湿鞋。
> 课本上那张画像，画的是个喝多了的中年人。没人告诉我他年轻过。
我: 阿婆让我带壶酒给你。
李白|laugh: 好人！
我: 她还说，再不给钱，就上来拿你的剑。
李白: 上回就拿过了，她嫌沉。
@sfx pour
@pose libai drink
@item wine -1
@wait 700
@pose libai sit
李白: 你怎么过来的？
我: 从涧上。那儿没桥，费了点事。
李白: 没桥？我来的时候走得好好的啊。
: 他想了想，慢慢放下酒壶。
李白|surprise: 那天我喝了多少？
@set c1_met true
@bond libai 1
@prop shoe at pool~pool_b:.35+0,.1,0
@act libai stumble &
@wait 300
@prop shoe to pool_b+0,-.1,1.7 1300 arc=.9 float &
@wait 1150
@sfx splash
@fx splash pool_b+0,-.1,1.7
@emote libai ！
李白|surprise: 哎！我的鞋！
@cam pool_b mid
: 一只鞋顺着水漂了出去，在潭边打转。
@act libai pointup 1.4 &
李白: 贵客，劳驾！我手里有酒，腾不出来。
@cam free

## ch1_name
@prop shoe at me/R
@cam libai side
@act me give &
@wait 550
@prop shoe to libai/R 450 arc=.1 &
@act libai take
@act libai laugh 1.8 &
@wait 700
@cam libai near
李白|laugh: 救命之恩！这鞋跟了我三千里。
@prop shoe off
李白: 喝过酒，又救过鞋，就是朋友了。朋友得有个名字。
: 他一边说，一边揪着我的袖子看。水珠落在上面，滚下来，一点不湿。
李白: 这是什么皮子？雨打不透的？
: 我低头看我的羽绒服。瀑布，李白，打折的羽绒服。
我: 假……假的吧。
李白: 贾？
我: 我是说，这一切，纯属——
@wait 400
李白|laugh: 贾淳！好名字！
@wait 700
? “不是，我叫{name}。”
  我: 不是，我叫{name}。
  : 瀑布正好轰地一声。
  李白: 什么？
  我: 我叫——
  李白|smile: 贾淳嘛，听见了！淳，酒味厚也。你爹会起名字。
? “……对。贾淳。”
  我: ……对。贾淳。
  李白|smile: 淳，酒味厚也。这名字该配一壶好酒，可惜你带的是阿婆的。
? “那你呢？”（明知故问）
  我: 那你呢？
  李白: 李白。蜀中来的，要去天下。
  : 他说得很随便，说完偷偷看我一眼。
  我: 哦。
  李白: ……你就“哦”？
  我: 我该说什么？
  李白|laugh: 说久仰！不要紧，过几年再说也行。
@bond libai 2
@set met_libai true
@quote 李白: 贾淳！好名字！
@novel 瀑布底下坐着一个湿淋淋的年轻人，正在跟水吵架。他喝了我带的酒，问我叫什么。我当时正看着自己的羽绒服，说了句假的吧，纯属——后半句他没让我说完。从那以后，唐朝人就管我叫贾淳。我有名字的，我叫{name}。可瀑布太响了。
李白: 贾兄，你眼睛生。替我看两样东西，我看了三天，眼睛都看油了。
李白: 一样是香炉峰上那股烟。一样是这水，它到底是怎么下来的。
我: 就看看？
李白: 就看看。看进去了再回来，别拿两句好听的糊弄我。
@cam free

## ch1_got_ziyan
@paint censer 26 2600
@cam censer wide
> 太阳照在峰顶，水汽往上走。起初是白的。
> 盯久了，边上透出一点紫，像旧绢底子返出来的颜色。
@codex a_xianglu
@cam free
@set c1_ziyan true

## ch1_got_feiliu
@cam falls low
> 它没有“挂”着。它在掉。每一滴都是头朝下，不打算回头的那种掉法。
> 看久了，是山在往上飞。
@cam free
@set c1_feiliu true

## ch1_lines
@if image.ziyan && image.feiliu
-> ch1_lines_go
@elif !flag.c1_nag
@set c1_nag true
李白: 看完了？没看完。你眼睛里还是空的。
@if !image.ziyan
李白: 香炉峰在那边，顶上冒烟的那座。站定了，慢慢看。
@else
李白: 就剩这水了。你退两步，抬头，别眨眼。
@end
@else
李白: 还没看着？
? “你陪我去看。”
  我: 你陪我看吧。
  李白: 早说嘛！我还当你们远方人看山要清静。
  : 他光着脚跑过来，扳住我的脑袋。
  @if !image.ziyan
  @cam censer wide
  李白: 那儿！
  @image ziyan
  @call ch1_got_ziyan
  @end
  @if !image.feiliu
  @cam falls low
  李白: 再看这个！抬头！
  @image feiliu
  @call ch1_got_feiliu
  @end
  李白: 好，现在你眼睛里有东西了。说吧。
  -> ch1_lines_go
? “我再去看看。”
  李白: 去！鞋别湿，湿了难干。我就这一双。
@end

## ch1_lines_go
@cam libai mid
李白: 烟是什么颜色？
我: 紫的。
李白: 胡说。烟哪有紫的。
: 他扭头去看。看了很久。
李白|surprise: ……还真有。
李白: 我看了三天，光顾着想它像什么，没看它是什么。
@pose libai recite
李白: 日照香炉生紫烟。遥看瀑布挂前川，这句我早有了。
李白: 可它到底是怎么下来的？
? “它是直着掉下来的。”
  我: 直着掉下来的。不像挂着，像不要命。
  李白: 不要命。好！飞流，直下……
? “看久了，是山在往上飞。”
  我: 看久了，水不动，是山在往上飞。
  李白|laugh: 你也看见了？我还当是酒的事！飞流，直下……
  @heart qi 1
? “很高。”
  我: 很高。
  李白: 很高？你走了那么远的路，就为了说这个？
  李白: ……不过也是。真的很高。飞流，直下……
  @heart jing 1
李白|smile: 飞流直下三千尺！
我: 三千尺？你量过？
李白: 我量过吗？诗人不量，诗人赔。
我: 赔谁？
李白: 谁较真，赔谁。
@quote 李白: 诗人不量，诗人赔。
@bond libai 2
: 然后他卡住了。
李白: 最后一句。像什么呢……疑是白龙下九天。
我: 有点像庙里的。
李白: 疑是天孙织的布。
我: 像卖布的。
李白|sad: 我也觉得。
: 他往后一倒，躺在石头上，把湿袖子盖在脸上。
@wait 700
李白: 不想了！来，斗诗。脑子跟磨一样，得换一头驴拉。
我: 我不会作诗。
李白: 谁让你作了？你看见过什么，就往外扔什么。扔着扔着就成了。
-> ch1_duel

## ch1_duel
@music duel
@duel tutorial
@set c1_duel true
@music lushan
@if result=='win'
李白|surprise: 你说你不会？
我: 我是说我不会作。
李白|laugh: 骗子！好，我喜欢骗子。瀑布从来不骗人，没意思。
@bond libai 2
@novel 他教我斗诗。规矩很简单，看见过什么，就往外扔什么。我赢了一回，大概是他让着我，也大概是他真没提防。他一点也不恼，围着我转了一圈，要看看我是从哪儿漏出这些句子的。
@else
李白|laugh: 输了吧！你每回都要想它对不对。
我: 不然呢？
李白: 先扔出去。对不对，是后来的人操心的事。
> 我就是那个后来的人。我一直在操心。
@bond libai 2
@novel 他教我斗诗，我输了。他说我的毛病是每扔一句都先想它对不对，对不对是后来的人才操心的事。我没告诉他，我就是后来的人，十年来每天坐在灯底下，操心他们写得对不对。
@end
-> ch1_to_dusk

## ch1_to_dusk
@set c1_dusk true
@time dusk
@cam falls wide
: 太阳落到峰后面去了。瀑布从上往下，一截一截地暗下来。
李白: 天黑了正好。白天看不出它像什么，夜里再问它一遍。
李白: 上头有块大石台，躺得下两个人。我先去占着，有蛇就叫你。
我: 有蛇你叫我干什么？
李白: 让你也看看啊！
@cam free
@move libai ledge run &

## ch1_poolside
@if !flag.c1_met
: 一把剑，横在石头上，压着双湿鞋。剑鞘的穗子断了一半。
@elif !flag.c1_shoe
@set c1_shoe true
@prop shoe at pool_b+0,-.1,1.1 float
@goto me pool_b face=shoe
@cam me side
@act me reach 1.1 at=shoe &
@wait 900
@sfx splash
@fx splash shoe .6
: 差一点。水把它往外推了半尺。
@prop shoe to pool_b+.3,-.1,.95 600 arc=.05
@act me reach at=shoe &
@wait 1250
@fx splash shoe
@sfx splash
@prop shoe to me/R 420 arc=.3
@wait 900
@fx drip me/R
: 捞上来了。底子快磨穿了。
> 从四川走到这儿，用的就是这双。
@cam free
@elif !flag.c1_dusk
李白: 那是我的剑。好看吧？还没用过。
我: 一次都没有？
李白: 切过一回瓜。
@else
: 他把鞋忘在这儿了。
? 拎上鞋
  @if !flag.c1_shoes
  @set c1_shoes true
  : 我把鞋拎起来控了控水。
  > 下午白捞了。
  @bond libai 1
  @else
  : 鞋已经在我手上了。
  @end
? 不管他
  > 他总会想起来的。脚会提醒他。
@end

## ch1_ledge
@if flag.told_done
李白: 走吧，天要亮了。
@elif !flag.c1_night
-> ch1_ledge_first
@elif !flag.c1_ledge_hint
@set c1_ledge_hint true
李白: 别看我，看天。瀑布顶上，再往上。
李白: 你站定了，等眼睛自己认出来。
@else
李白: 还没看着？
? 躺回去，顺着他的手指看
  : 他抓着我的手腕，往天上一戳。
  李白: 那儿。瀑布从哪儿来，你就往哪儿看。
  @image yinhe
  -> ch1_got_yinhe
? 再自己找找
  李白: 不急。它又不会跑。
@end

## ch1_ledge_first
@time night
@paint ledge 16 2600
@cam ledge wide
@pose libai lie
@if item.egg
李白: 什么味道？鸡蛋？
我: 阿婆给的。一人一个。
: 他三口吃完，看着我手里那个。
我: 一人一个。
李白: 我没说话。
@item egg -2
@end
@if flag.c1_shoes
: 我把鞋放到他脚边。他愣了一下，把脚往袍子底下缩了缩。
李白: ……谢了。
@end
@wait 500
: 石头晒了一天，还是温的。水声在脚底下，看不见瀑布，只听见它。
李白: 贾兄，你说人写诗，图什么？
? “图有人记得。”
  我: 图有人记得吧。
  李白: 嗯。
  : 他很久没说话。这个人安静下来的时候，看着更年轻。
  @heart qing 1
? “图高兴。”
  我: 图个高兴。
  李白|laugh: 对！写完那一下，比喝酒还高兴。可惜就一下。
  @heart hao 1
? “你图什么？”
  我: 你呢？
  李白: 我？我图它自己跑出来。跟我没什么关系。
  : 过了一会儿。
  李白: ……有一点关系。
  @heart jing 1
李白: 我爹是做买卖的。这样的出身，[[考不了功名|a_shangren]]。
李白: 所以我得写得特别好。好到他们没法假装没看见。
@wait 700
李白|sad: 可要是写得特别好，还是没人看见呢？
@wait 1000
> 我张了张嘴。这个问题我知道答案，全世界都知道答案。
> 只有他不知道。
李白|smile: 算了，看天。最后一句就在那上头，我闻见了。
@pose player lie
@set c1_night true
@cam free

## ch1_got_yinhe
@set c1_night true
@music none
@cam falls low
: 云开了一道缝，又开了一道。
@wait 1200
: 银河就在瀑布顶上。一头连着天，一头接着水，分不清哪一截是哪一截。
@wait 1200
: 旁边那个人坐了起来。
@pose libai sit
@cam libai near
李白: 它……它是……
@wait 900
> 我知道那句。外婆教我的时候我五岁，还掉着门牙，漏风。
> 有口井的地方就有人会背这一句。他就差这一句。
? 告诉他
  @set told_line true
  @heart qi 1
  我: 疑是银河落九天。
  @wait 1400
  : 他慢慢转过头来。我第一次见他不笑的样子。
  李白|serious: 这句子不是你想的。
  我: ……
  李白: 是我的。它有我的味道。你是从哪儿把它背来的？
  ? “很远的地方。”
    我: 很远的地方。那儿的小孩都会。
    @wait 600
    李白: 都会？
    我: 掉门牙的都会。
    : 他张着嘴，愣了半天，忽然背过身去揉了揉眼睛。
    李白: 有虫子。
    @bond libai 3
  ? “你刚才说梦话说的。”
    我: 你刚才说梦话说的。
    李白: 我没睡着。
    我: 所以才稀奇。
    李白|laugh: ……好。不说拉倒。账先记着，跟阿婆的酒记在一起。
    @bond libai 2
? 什么也不说，等他
  @set c1_waited true
  @heart jing 1
  : 我把那句话咽了下去。它在喉咙里烫了一下。
  @wait 1600
  : 他抬着头，嘴唇动了动，又动了动。水声很大。
  @wait 1400
  @pose libai recite
  李白: ……疑是银河，落九天。
  @wait 1200
  : 说完他自己先吓了一跳，回过头来找我。
  李白|laugh: 贾兄！你听见没有？你听见了吧！
  ? “听见了。”
    我: 听见了。
    李白: 好，你听见了。那就不是我做梦。
    @bond libai 3
  ? “瀑布太响，你再说一遍。”
    我: 瀑布太响，你再说一遍。
    : 他站起来，对着整座山又喊了一遍。山也喊了一遍。
    @bond libai 3
@set told_done true
@wait 600
@cine c1_lushan
@poem c1_lushan
@codex a_lushan_year
@illus c1_lushan
@if flag.told_line
@novel 最后一句是我告诉他的。我没忍住。说出口我就后悔了，像在考场上递了纸条。他盯着我看了很久，说这句子不是你想的，是我的，你从哪儿背来的。所以这句诗到底是谁写的？他是从我这儿听来的，我是从外婆那儿学来的，外婆是从书上看来的，书上写着：李白。这个圈我后来想过很多次，没有找到接口。
@else
@novel 我知道那句诗，全中国的孩子都知道。我一声没吭。他仰着头等，我看着他等。然后那七个字从他嘴里出来了，轻轻的，自己先吓了一跳。他回头找我，满脸都是水，问我听见没有。外婆，我听见了。我是第一个听见的。
@end
-> ch1_after

## ch1_after
@set c1_dawn true
@paintall 5000
@time dawn
@music lushan
@pose libai idle
@pose player idle
@cam ledge wide
@wait 1200
: 天亮的时候，整座山都有颜色了。
我: 你诗里写的是白天。可最后这句是夜里看见的。
李白: 对啊。
我: 后来的人会以为你大白天看见了银河。
李白: 后来的人又不在这儿。
@wait 600
> 我在这儿。我把这句话记下了。
李白: 我收拾收拾，下山。山口见。你有什么要办的，快去办。
@move libai exit run &
@cam free

## ch1_ledge_spot
@if !flag.c1_dawn
: 石台上有两块磨得发亮的地方。以前也有人来这儿躺过。
@else
: 石头凉下来了。他躺过的那边落了片羽毛，白的。
> ……是我羽绒服里钻出来的。
@end

## ch1_farewell
李白: 都办完了？走了就不回头了啊。
@if flag.c1_deer && !image.bailu
> 庙后头的林子里好像还有什么在等我。
@end
? “走吧。”
  -> ch1_exit
? “再等等。”
  @if !flag.c1_linger
  @set c1_linger true
  李白: 你慢慢来。我给鞋底塞点草。
  @else
  李白: 不急。长安又不会塌。
  @end

## ch1_exit
@cam libai mid
李白: 我想好了。先去金陵，再去扬州，最后，长安。
我: 去长安做什么？
李白: 让皇帝下来走两步，接我。
> 他说得像在说中午吃什么。十七年后，皇帝真的下来走了两步。
@if flag.told_line
李白: 昨晚那句，算我欠你的。
我: 那是你的。
李白: 我知道是我的。可我是从你嘴里听见的。这算什么？
@else
李白: 昨晚那句，你在场。以后谁说不是我写的，你作证。
我: 我作证。
> 诗是有人在场的证据。我好像有点明白外婆的意思了。
@end
: 他绕着我走了一圈，又揪住我的袖子。
李白: 这袍子，轻得像没有。
? “送你了。”
  我: 送你了。
  @set c1_jacket 'gift'
  @bond libai 2
  李白: 真的？你可别反悔！
? “换点什么？”
  我: 换点什么？
  李白: 你倒会做买卖！我爹一定喜欢你。
  @set c1_jacket 'trade'
  @bond libai 1
? “山上冷，你拿着。”
  我: 你就这一身湿衣裳。拿着吧。
  : 他本来在笑，听了这句，反而不笑了。
  李白: ……出来这一年，你是头一个问我冷不冷的。
  @set c1_jacket 'care'
  @bond libai 2
: 他把羽绒服套在袍子外面，拉链研究了半天。上，下，上，下。
李白|laugh: 它会咬人！
> 诗仙。穿着我的羽绒服。像一只刚学会走路的鹅。
李白: 不白拿你的。给。
@item jiuzhan 1
: 一只旧酒盏，缺了个小口。
李白: 我从家里带出来的。喝酒的时候把缺口转到外头，就看不出来。
李白: 长安见，贾兄。
我: 你怎么知道我会去长安？
李白: 谁不去长安？
@move libai start &
@cam exit wide
: 他沙沙地走了，走出很远还在玩那条拉链。
@wait 1200
: 我把酒盏翻过来。盏底是白的。
@wait 600
: 白从盏底漫出来，漫过我的手。
@novel 天亮后我们在山口分了手。他穿走了我的羽绒服，给了我一只缺口的旧酒盏，说长安见。他走路没个正形，衣服沙沙响，拐过弯还能听见拉链声。我站着听，直到听不见。那年他二十五岁，还没有人知道他。我知道。我差一点就喊出来了。
@quote 李白: 长安见，贾兄。
@chapter ch2
