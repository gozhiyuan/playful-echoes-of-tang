// 第七章 问月（V2 长卷）—— 当涂，宝应元年冬（762）与 2026 年冬，墓园
// 进度：c7_yb c7_libai c7_xm │ 花时辰的事（各一个）：c7_wine c7_copy c7_rice c7_reply leave_pine7
// 夜里：c7_night → @compose ch7 → c7_zhang（算两笔，读前面各章留下的东西）→ 揭一回 c7_26n（可不去）→ c7_phone c7_pct(play|rec|keep) → c7_moon → last_night('moon'|'bed')
// 天亮：c7_gone c7_dawn leave_cup7('stay'|'xiaoman'|'take') final('stay'|'return') banquet gongyue
// 揭：2026 那一层不花时辰。c7_26 c7_peanut(knows.peanut) c7_peanut_told
// 不许说破：他说“你托我的事，我办了”，到此为止。那是什么事，尾声才知道。

## ch7_start
@peel off
@time day
@music caishi
@cam start wide
: 雪停了有一阵子。江是灰的，江以外都是白的。
> 有那么一会儿，我以为是纸还没染上颜色。
> 宝应元年，冬，当涂。
> 我修过一部他的集子。这个地名，在最后几页。
@prop ph at me/R model=phone
@cam me near
@act me dust 1.3 &
: 手机还剩百分之一。我把它关了，揣进最里面那层衣裳。
@prop ph off
@if flag.c6b_letter=='carry'
  > 袖子里还有一封信。写信的人说，见着他，就给他。
@end
@cam free
@novel 雪停在我到之前。当涂是个小县，靠着江。我认得这个地名。从前修一部旧诗集，翻到末几页，纸忽然比前头干净，因为少有人翻到那里。我那时还想，这几页真好修。从三峡到这里，我只是闭了一下眼，他却又老了三岁。我在雪地里站了一会儿，不大想往前走。

// ───────── 一、扫雪的人 ─────────

## ch7_yb
@if !flag.c7_yb
  -> ch7_yb_meet
@elif flag.c7_dawn
  -> ch7_preface
@elif !flag.c7_libai
  @act liyangbing beckon 1.6 &
  李阳冰: 进去吧。他听见你的声音了，正在装睡。
@elif flag.c7_night
  李阳冰|sad: 他要做什么，由他。我耳朵不好，夜里什么都听不见。
@elif flag.leave_pine7 && !flag.c7_broom
  @set c7_broom
  @cam liyangbing near
  李阳冰: 老夫的扫帚呢？
  我: 在树底下。它在扶树。
  @look liyangbing pine
  @wait 900
  : 他朝树底下看了好一会儿。
  @look liyangbing none
  李阳冰: ……笔画是对的。撇长了些。
@elif item.xuejiu
  @act liyangbing scold 1.4 at=me &
  李阳冰: 他是不是跟你说松树的事了？
  @hand me me/B R 1800 &
  我: 什么松树？
  @look liyangbing pine
  @wait 600
  李阳冰: ……没什么。老夫耳朵不好。
@elif !flag.c7_want
  @set c7_want
  李阳冰: 昨夜他说梦话，要吃[[雕胡饭|c7_gumi]]。那是穷人秋天去水边捋的野米。
  @act liyangbing shake 1.5 &
  李阳冰: 老夫是县令，上哪儿给他找穷人的饭去。
  @face me gu
  > 江边那片枯水草，我来的时候看见了。
@else
  @hand liyangbing liyangbing+-.1,1.15,.4 R rub=.09 2600 &
  李阳冰: 那姑娘的字，横是横，竖是竖，骨头很好。就是老丢笔画。
  李阳冰: 你跟她说，字不是包袱，丢了不会轻省。
@end
@look liyangbing none

## ch7_yb_meet
@prop br at liyangbing/R model=broom
@act liyangbing sweep 9 &
@cam yangbing wide
: 一位穿官袍的先生在屋前扫雪。扫一道，退两步，端详，再扫一道。
@goto me yangbing d=1.8
: 他扫出来的是一个字。篆书，“冰”。
@act liyangbing scold 1.4 at=me &
@cam liyangbing mid
李阳冰: 别踩那一竖。
? （收住脚）
  @set c7_step
  @act me bow 1.2 &
  : 我的脚停在半空，换了个地方落。
  李阳冰: 嗯。知道让字。
  @memo liyangbing c7_bing
? 哪一竖？
  @look me me+0,.05,.3
  @wait 500
  : 我低头看。已经踩了。
  @look me none
  李阳冰: ……就是这一竖。
  @act liyangbing sweep 2.6 &
  @cam liyangbing mid
  : 他拿扫帚补了两笔。补得比原来还好，他自己也看出来了。
  @cam liyangbing mid
李阳冰: 你找谁？
我: 李太白。我姓……贾。
@cam liyangbing near
@act liyangbing startle 1 &
李阳冰|surprise: 贾淳？
李阳冰: 不对。他说贾淳是他二十五岁上认得的。你是贾淳的……
? 我是他儿子。
  @heart jing 1
  李阳冰: 难怪。令尊可好？
  我: 他……没怎么变。
? 我就是贾淳。
  @heart qi 1
  李阳冰: 哦。那我是[[李斯|z_liyangbing]]。
  李阳冰: 贤侄，令尊教你这么说的？
@set c7_yb
@cam me~liyangbing near
李阳冰: 老夫李阳冰，此地县令。按辈分，是他族叔。
李阳冰: 他大我二十来岁，见面叫我叔父，叫一声，笑半天。
我: 他怎么样？
@cam liyangbing mid
@act liyangbing sweep 2.4 &
: 他拿扫帚在“冰”字旁边点了一点，又把那一点扫掉了。
李阳冰|serious: 他会跟你要酒。不许给。
李阳冰: 进去吧。跺跺脚，别把雪带进去。
@codex z_liyangbing
@cam free

// ───────── 二、没老，气人 ─────────

## ch7_libai
@if !flag.c7_yb
  -> ch7_yb_meet
@elif !flag.c7_libai
  -> ch7_meet
@elif !flag.c7_xm
  李白|serious: 外头有人走路。背着东西，走走停停。
  李白: 不是要账的。要账的走得轻快。
@elif flag.c7_night
  -> ch7_night_go
@elif item.xuejiu && hour>0
  -> ch7_wine
@elif flag.c7_ricewarm && !flag.c7_rice
  -> ch7_rice
@elif hour<=0
  -> ch7_dusk
@else
  -> ch7_bed
@end

## ch7_meet
@cam bed mid
@goto me bedside
@cam libai near cut
: 屋里有药味，还有很淡的墨味。
@act libai scold 1.2 &
李白: 站住。站门口，别动。
李白: 转过去。转回来。
@cam me mid
@wait 700
@cam libai near
李白|smile: ……没老。气人。
@act me think 1.6 &
我: 你也没怎么变。
李白|serious: 你又看手。
: 他瘦了很多。声音很轻，像一个字一个字都掂过才放出来。
: 可他一开口，屋里还是显得挤。
: 榻底下两只鞋，都朝里。
李白: 贾兄，你知道当涂的大夫怎么说我？
李白|serious: 他说，“[[腐胁疾|z_fuxie]]”。肋下，坏了。
李白|smile: 我说你这个词不好，换一个。他说这是病，不是诗。
? 那你给换一个。
  @heart hao 1
  @bond libai 2
  李白|serious: 想了三天。……还是他那个准。
  李白|smile: 我服他了。我这辈子没服过几个人。
? 疼不疼？
  @heart qing 1
  @bond libai 2
  李白|serious: 疼。
  李白: 你看，一个字就够了。早知道写诗这么省事。
? （在榻边坐下）
  @heart jing 1
  @bond libai 2
  @hand libai libai+.24,.34,.3 L 1600 &
  @pose player sit
  : 他把被子往里拢了拢，给我腾出一块地方。
  李白: 坐稳。这回别急着走。
@pose player idle
李白: [[伯禽|z_sunnv]]让我支去江对岸抓药了。阳冰在外头扫字。
@cam libai close
李白|serious: 门外往东，有棵大松树。树底下，雪里，我埋了一壶。
李白: 别让我叔父知道。
? 他说了，不许给你酒。
  李白: 他说的是不许“给”。没说不许拿。
? 你是怎么走出去埋的？
  李白|smile: 走了一个下午。那天谁都以为我在睡觉。
-> ch7_kept

## ch7_kept
// 第一章留在庐山的那样东西
@cam libai near
@if flag.leave_ch1=='shoe'
  李白: 草堂檐底下那只鞋，还挂着没有？
  我: 挂着。里头住了麻雀。
  李白|smile: 我系的是活扣。说好去去就回的。
  李白: 三十七年，没好意思去解。
@elif flag.leave_ch1=='pine'
  李白: 你种的那棵松，比房子高了。下雪的时候替我挡半边。
  李白: 我跟人说是我种的。你别拆我的台。
@elif flag.leave_ch1=='cup'
  李白: 盏子带着没有？枕头底下，把我那只也拿出来。
  @hand me me/B 700
  @prop cp at me/R model=cup
  @prop c2 at libai/R model=cup
  @hand libai me/R stay &
  @act me give 2.6 at=libai &
  @cam me~libai hands
  : 我从怀里摸出我的，两只搁在一块儿。
  @cam libai near
  李白: 你那只，我这只，口子对口子。
  李白|smile: 对上了，不漏。
  @hand libai none
  @prop c2 off
@else
  @prop cp at me/R model=cup
  李白: 盏子没丢吧？
  : 庐山脚下他给我的。我从怀里拿出来。
  李白: 三十七年了。还是那一个缺口，你一个也没给我添。
@end
> 对我来说，那是前几天的事。
@prop cp off
@set c7_libai
@codex z_caotangji
@quote 李白: 他说这是病，不是诗。
@novel 他让我站在门口，转过去，再转回来，看完了说：“没老。气人。”屋里很小，一张榻，一张案，窗户糊着旧诗稿。我看见其中一张是他自己的，涂得厉害，正好堵着风口。他瘦得只剩下一个架子，话却还是那么多，只是每说几句要停一停。停的时候他就看我，看一看，笑一下。
@look libai porch
: 外头有脚步声，踩雪踩得很深。
李白: 去看看。背着重东西呢。
@look libai none
@peel on
@cam free

// ───────── 三、背书箱的人 ─────────

## ch7_xm
@if !flag.c7_xm
  -> ch7_xm_meet
@elif flag.c7_dawn
  -> ch7_final
@elif flag.c7_night
  小满: 我给灯添了油。够点一夜的。
@elif flag.c7_copy && flag.c2_moon && !flag.c7_heng
  -> ch7_heng
@elif flag.c7_copy
  小满: 师父去陪先生吧。这儿有我。
@else
  -> ch7_desk
@end

## ch7_xm_meet
@goto me path d=1.5
@cam path mid
: 一个女子背着书箱，从雪路那头走过来。看见我，她站住了。
@wait 600
@cam xiaoman near
小满: 师父。
@cam xiaoman~me near
小满|smile: 我就知道。还是这个样子。
? 你又长高了。
  @heart qing 1
  @hand xiaoman xiaoman/H R 1500 &
  @wait 350
  小满: 二十九了，师父。再长就出房顶了。
? 箱子给我。
  @heart jing 1
  @act xiaoman give 1.4 at=me &
  @act me take 1.3 at=xiaoman &
  @wait 600
  @prop xiang at me/B model=bookbox_f
  @hand me me+0,.94,.36 LR stay &
  @hand xiaoman me+-.2,.94,.4 L 2600 &
  小满: 左边的带子是断的，得托着底……对，就这样。
  > 她托箱子底的手势，跟我托古书一个样。我不记得教过这个。
? 灯卖得怎么样？
  @heart hao 1
  小满|laugh: 早不卖灯了。亏本，老有人醉了不给钱。
  @look xiaoman yangbing
  @act xiaoman think 2.4 &
  : 她声音放低了：先生还醉得动吗？
@bond xiaoman 4
@look xiaoman none
@cam xiaoman~me mid
小满: 长安、洛阳、宣城，走了一大圈。有先生诗的人家，我就住下抄。
小满: 有一首在庙墙上，半边让雨冲了。有一首在酒铺账本后头。
@if flag.verse_ch5_best
  小满: 长安那面墙要拆，我赶去抠下来一块。“{f:verse_ch5_best}”。
  @cam me near
  我: ……这句是我写的。
  小满: 我知道。不然我抠它做什么。
@end
@if flag.burned
  小满: 那年烧掉的那箱，抄过的手还记得一些，默出来三十一首。
  我: 是我点的火。
  小满: 那年那些孩子，如今个个能写自己的名字。
  小满: 师父，这个账我早替你算过了。
@else
  @if flag.c5_lit_with
    @act xiaoman scold 1.6 &
    小满: 地窖里那六箱，就少一张。老鼠咬了个角，我把老鼠骂了一顿。
  @else
    @act xiaoman scold 1.6 &
    小满: 地窖里那六箱，一张没少。老鼠咬了个角，我把老鼠骂了一顿。
  @end
  我: 骂有用吗？
  小满: 没用。后来借了只猫。黑的。跟师父那只一个样。
@end
@if flag.cellar=='deep'
  小满: 你叫我们挖深的那三尺，多躺下一个孩子。
  @act xiaoman point 2.4 at=path+0,0,-6 &
  小满: 如今他替我背另一只箱子。腿短，落在后头，天黑能到。
@elif flag.cellar=='none'
  小满: 那年地窖浅，孩子们都是坐着睡。有几个到现在，躺下反而睡不着。
@end
@if flag.buried_lamp
  @prop dengl at xiaoman/R model=lamp_xm_off
  @cam xiaoman near
  小满: 埋下的那盏灯，我带来了。路上没舍得点。
  @prop dengl off
@end
-> ch7_xm_word

## ch7_xm_word
@cam xiaoman~me near
@prop zhi at xiaoman/R model=stick
@hand xiaoman xiaoman+.12,.04,.55 R rub=.06 3600 &
@wait 900
小满: 路上我还教人认字，换口饭吃。头一个，都教“{word}”。
@if flag.xiaoman_word=='人'
  小满: 他们也嫌只有两笔。我说少一笔就倒，得互相撑着。
@elif flag.xiaoman_word=='月'
  小满: 有个孩子嫌它不像，说天上那个是圆的。我说，它有时候不圆。
@elif flag.xiaoman_word=='家'
  小满: 从前我不肯教这个字。后来有个孩子说，先学着，万一呢。
@else
  小满: 教哪个都一样，写出来，他们都要捧着看半天。
@end
@hand xiaoman none
@prop zhi off
@if flag.granny_letter
  小满: 过庐山的时候，见着石生叔了。那封信还贴在炉子上。鸡还叫芦花，第九只了。
@end
@cam xiaoman near
@look xiaoman me/F
@wait 500
小满|sad: 还有件事，不知道怎么跟先生说。王右丞，去年秋天[[走了|z_wangwei]]。
? 我去说。
  @set c7_news me
  @look xiaoman me
  @act xiaoman nod 1.2 &
  小满: 那你慢慢说。他们是一年生的。
? 先不说。
  @set c7_news none
  @look xiaoman yangbing
  小满: 嗯。……他那双耳朵，瞒得住谁。
? 你去说。你见过他。
  @set c7_news xm
  @look xiaoman none
  @hand xiaoman xiaoman+0,1.12,.3 LR 3000 &
  小满: 我见过他一回。他给我倒了一杯水，倒得刚刚好。
@set c7_xm
@cam xiaoman~me mid
@look xiaoman yangbing
小满: 走吧，箱子沉。先生的叔父，凶不凶？
我: 他会嫌你的字。
@look xiaoman me
小满: 嫌我的字，就是嫌你的字。
@look xiaoman none
@quote 小满: 我就知道。还是这个样子。
> 天黑以前还有三个时辰。我数了数想做的事，比三样多。
@novel 小满二十九岁了，背着一只书箱，从雪路那头走过来，叫我师父。她走了许多州县，凡是有他诗的人家，就住下来抄。我教她写第一个字的时候，她踮着脚还够不着案子。那是前几天的事。
@hand me none
@prop xiang off
@cam free

// ───────── 四、天黑以前 ─────────

## ch7_bed
@goto me bedside
@cam libai near
李白: 坐。外头冷不冷？
? 不冷。陪你说会儿话。 {if !flag.c7_talk}
  -> ch7_talk
? 子美那封信，我们回一个？ {if !flag.c7_reply}
  -> ch7_reply
? 有人给你放了一瓶酒。 {if knows.peanut && flag.c7_peanut && !flag.c7_peanut_told}
  -> ch7_told_peanut
? 你睡一会儿。我还有事要忙。
  李白: 你忙。我听着呢。
  @cam free
? 不忙了。今天剩下的时候，就在这儿坐着。
  @heart qing 1
  @hour set 0
  @set c7_sat
  @memo libai c7_sat
  @road r7_sat
  -> ch7_dusk

## ch7_talk
@set c7_talk
@cam libai~me near cut
李白: 我这几天老想起一口吃的。你猜是什么。
? 烤羊腿。
  @act libai shake 1.5 &
  李白: 那是丹丘的羊。他烤，他看着，他自己吃。
? 御膳。
  李白: 皇帝给我[[调过羹|c7_tiaogeng]]。我喝了，回来吹了二十年。
  @hand libai libai+-.1,.5,.34 R rub=.05 2800 &
  李白: 什么味道，不记得了。光顾着看他的手。
@cam libai near
@hand libai libai+0,.44,.3 LR 4200 &
@wait 500
李白: 是一碗黑米饭。五松山底下，一个老太太给的。
@look libai me
李白|normal: 雕胡。你们那儿还有么？
我: 长是还长。不结米了。
@hand libai none
@look libai none
李白: 哦。那可惜了。
@set c7_want
@cam libai near
@hand libai libai/H R 1700 &
@wait 500
: 他咂了咂嘴，像是真尝到了一点。
@act libai wave 1.5 &
李白: 我随口说的。江边都枯了，你别去。
@look libai window
@cam libai~me near
@wait 400
> 他说别去的时候，看着窗子那边。
@look libai none
@cam free

## ch7_rock
: 江边一块大石头，伸进水里老远。雪没有人踩过。
> 后来有许多人画过这块石头。画上他都站着，手伸得很长。

## ch7_got_guyan
: 一只雁，落了单，贴着江面往南飞。叫了一声，停一停，再叫一声。
> 像在等谁答应。我差点就答应了。

// 松树：酒不花时辰；支树花一个
## ch7_pine
@goto me pine_dig
@cam pine mid
@if !flag.c7_wine && !item.xuejiu && !flag.c7_night
  @act me reach 1.4 &
  @sfx dig
  @wait 700
  : 雪底下先摸到一块石头，石头底下是壶。红绳打了个死结。
  @prop wj at me/R model=wjug
  : 我刨雪的时候，墙那边的扫帚停了。
  李阳冰: ……天不早了，老夫去后头看看灶。
  : 脚步声走得很慢，也很响。
  > 他是故意踩那么响的。
  @prop wj off
  @item xuejiu 1
@elif !flag.leave_pine7 && hour>0 && !flag.c7_night
  @image laosong
  : 最低那根枝子让雪压得贴了地，根那儿已经裂开一道口子。
  > 这道口子，再下一场雪就到头了。
  ? 找根棍子，把它支起来。
    -> ch7_strut
  ? 抖抖雪就算了。
    @act me push 1.4 &
    @fx snow pine 1
    : 雪落了我一领子。枝子抬起来一寸，又慢慢低下去。
@elif flag.leave_pine7
  : 枝子架在扫帚柄上，像一个人把胳膊搁在朋友肩膀上。
@else
  @image laosong
  : 刨开的雪坑还在。墨团跳进去试了试，正好一只猫大。
@end
@cam free

## ch7_strut
@hour
@set leave_pine7
@road r7_pine
: 屋前屋后找了一圈，只有一样东西长短正好。
@prop br at me/R model=broom
: 李阳冰的扫帚。
@cam pine near
@act me hold 1.6 &
: 我拆下扫帚头，把柄削平，垫了块旧布，顶在裂口底下，用麻绳缠了三道。
> 修东西都是一个道理：别拉，托着它，它自己会长。
@prop br off
@sfx tap
: 枝子抖了一下，站住了。雪从高处一把一把往下掉。
李白|surprise: 外头在干什么！
我: 扶一棵树！
李白|surprise: 扶它做什么！它比我结实！
@cam free

## ch7_wine
@hour
@goto me bedside
@cam libai near cut
@prop wj at me/R model=wjug
@pass wj me libai
@hand libai libai+0,.42,.34 LR rub=.03 stay &
: 他接过去，先摸那个绳结。
李白|serious: 解开过。
@hand libai none
我: 我没有。
李白|smile: 不是你。是我叔父。他往里兑水，兑完照原样系上。兑三回了。
我: 那你还喝？
@cam libai near
李白: 他以为我不知道，我就不能知道。一个县令，半夜趴在雪里兑水，多不容易。
@prop wj off
@prop zc at libai/R model=cup
@sfx pour
@hand libai libai+-.05,.5,.36 LR stay &
@hand me libai/R L stay &
: 倒进盏里，颜色很浅。他的手抖，我扶住盏底，两个人一块儿端平了。
@hand me none
李白: 你先。
@hand libai none
? 喝一口。
  @prop zc to me/R 400 arc=.06
  @cam me near
  @wait 450
  @act me drink 1.8
  : 确实是水。水里有一点酒，还记得自己是酒。
  我: 好酒。
  @cam libai near
  @act libai laugh 1.8 &
  李白|laugh: 你看，你也会了！
? 你先。
  @act libai drink 2.4 &
  : 他抿了一小口，闭着眼，含着，才咽。
  李白: 嗯。水不错。
@prop zc off
@bond libai 3
@item xuejiu -1
@set c7_wine
@road r7_wine
@if flag.told_line
  李白|serious: 贾兄。庐山那句“疑是银河落九天”，是你告诉我的。
  我: 是你写的。
  李白|serious: 我想了三十七年，这个账算不明白。
  李白|smile: 不算了。反正那天夜里，银河是真的。
@else
  李白|serious: 庐山那天夜里，你有话没说。你知道下一句，是不是？
  我: ……你自己想出来的。
  李白|smile: 所以我记你一辈子好。
@end
李白: 剩下的留着。夜里喝。……别跟我叔父说我知道。
? 不说。
  @set c7_keep
  @memo libai c7_water
? 他要是问呢？
  李白: 就说我醉了。他要高兴好几天。
  @set c7_keep
  @memo libai c7_water
@novel 我们喝的是兑了三回水的酒。阳冰以为他不知道，他也就当作不知道，这件事他嘱咐我不许说破。我后来见过许多注本，没有一本提到这壶酒。
@cam free

// 案上：理稿花一个时辰
## ch7_desk
@if flag.c7_dawn
  -> ch7_preface
@elif flag.c7_copy && !flag.c7_dapeng_got && !flag.c7_dapeng
  -> ch7_under
@elif flag.c7_copy
  : 六箱纸，理出来两箱。剩下的，她说不急。
@elif hour<=0
  : 案上摊开了几十张纸。天光不够了，字都沉在纸里。
@else
  @goto liyangbing desk now face=desk_me
  @pose liyangbing sit
  @goto me desk_me
  @face me desk
  @cam desk mid
  @prop yz at liyangbing/R model=draft
  @act liyangbing give 1.6 hold=.5 &
  : 案上摊开几十张纸。李阳冰把手伸得老远，像拎着一条鱼。
  李阳冰: 这个“阳”，右边怎么只剩个日头？
  ? 坐下来，一起理。
    -> ch7_copy
  ? 你们先忙。
    小满: 师父快些回来。他要改我的“万”字了。
    @cam free
@end

## ch7_copy
@prop yz off
@hour
@set c7_copy
@road r7_copy
@goto liyangbing desk now face=desk_me
@pose liyangbing sit
@goto me desk_me
@face me desk
@pose player sit
@cam desk~desk_b near
李阳冰: 这个“难”，左边哪儿去了？还有这个“万”……
李阳冰|surprise: 一万的万！一共就给人家留了三笔！
小满: 我师父就这么写。
? 写得快。
  李阳冰: 快！投胎也快。
? 省纸。
  李阳冰: ……你们这一门，是穷出来的。
? 好多年以后，人人都这么写。
  李阳冰: 那我可得死得早些。
@prop yz at liyangbing/R model=draft
李阳冰: 话说回来，这个“万”，古印里倒真有[[这么刻的|a_jianti]]。
@prop yz to desk+-.35,.02,.45,y 600 arc=.02
: 他把那张纸轻轻放平。
李阳冰: 每个字，末一笔都按得这么重。
小满: 不按住，它跑了怎么办？
李阳冰: 跑过没有？
小满: 我写的，一个也没跑。
李阳冰: 这首！这首不像他的。来路也不明。
小满: [[泾县一个船家|d_wanglun]]唱给我的，一口咬定是先生写的。
: 榻那头传来他的声音，懒洋洋的。
李白: 念两句。
: 小满念了两句。
李白: 不是我写的。
李白|serious: ……再念两句。
李白|smile: 是我写的。
@if flag.x_huanghe_done
  李阳冰: 那这张呢？这张更不像。
  小满: 这张是崔颢的。先生自己抄的，夹在里头。
  @if flag.x_huanghe_bu=='kong'
    李阳冰: 头一句怎么空着两个字？
    李白: 空着。往后有人要吵，别耽误人家。
  @elif flag.x_huanghe_bu=='huang'
    李阳冰: “昔人已乘黄鹤去”。“黄鹤”两个字，墨是后添的。
    李白: 后添的。那两个算我的。
  @else
    李阳冰: “昔人已乘白云去”。“白云”两个字，墨是后添的。
    李白: 后添的。那两个算我的。
  @end
  ? 编进去么？
    李白: 别。叫人看见，以为我服了。
  ? 您服不服？
    李白: 服。别写下来。
  @prop xz at xiaoman/R model=draft
  @hand xiaoman desk+.1,.03,0,y 1500 &
  @wait 700
  @prop xz to desk+.1,.03,0,y 400 arc=.02
  : 小满把那张纸放回去，压在最底下。
  @prop xz off
@end
-> ch7_mingzhi

// 藏诗：哭晁卿衡。上元夜陪晁衡看过月亮的人才碰得到
## ch7_heng
@goto me desk_me
@face me desk
@pose player sit
@cam xiaoman near
小满: 师父，有一首，我拿不准收不收。
@prop gao at desk+.75,.03,.3,y model=sheet rot=90
@hand xiaoman desk+.6,.03,.35,y L 1500 &
@wait 500
@prop gao to desk+.22,.03,.42,y 600 arc=0 rot=0
@cam me~xiaoman near
: 她把一张纸转过来，推到我跟前。
> “日本晁卿辞帝都，征帆一片绕蓬壶。明月不归沉碧海，白云愁色满苍梧。”
@look xiaoman libai
小满: 先生听说晁大人回国，船沉了，哭着写的。
@look xiaoman me
小满: 可是我在长安见过晁大人。是后来见的。
> 船没有沉。[[漂到安南去了|c7_chaoheng]]。他走了一年，又走回了长安。
> 那年上元，他在廊下看月亮。他说，灯是长安的，月亮我家那边也有。
@cam xiaoman near
@look xiaoman libai
小满: 没有人敢跟先生说，他哭错了。
@look xiaoman none
? 我去说。
  @prop gao off
  -> ch7_heng_tell
? 别说了。哭都哭过了。
  @set c7_heng kept
  小满: 那这一首，收不收？
  我: 收。哭是真的。
  @pose xiaoman write
  @cam xiaoman hands
  : 她提笔写上题目：哭晁卿衡。
  @cam xiaoman near
  小满: 晁大人要是自己看见这一首，该怎么办？
  我: 该高兴吧。没有几个人看得见别人是怎么哭他的。
  @prop gao off
  -> ch7_heng_end

## ch7_heng_tell
@set c7_heng told
@goto me bedside
@cam libai~me near
我: 晁衡没有死。
@wait 1400
李白|surprise: 哪个晁衡？
我: 你写“明月不归沉碧海”的那个。船漂到南边去了。他又走回了长安。
@wait 1800
@look libai libai+0,2.6,.6
: 他靠着，看着屋顶，看了好一会儿。
@look libai none
李白|surprise: 那我白哭了？
? 白哭了。
  李白|laugh: 好！
  @act libai laugh 1.5
  @act libai cough 2.4 &
  : 他笑得咳起来，咳完了还在笑。
? 也不算白哭。
  李白: 白哭了好。你别安慰我。
@wait 900
李白|serious: 我这辈子哭过那么多人，就这一个，哭错了。
李白: 别的，一个也没错。
@wait 1500
李白|serious: 我写他是明月，沉下去了。
李白: 我那会儿糊涂。月亮哪天不往海里沉？第二天，不是又上来了。
@cam xiaoman near
小满: 先生，那这首撕了？
@cam libai near
李白: 留着！托人寄给他，叫他自己看。
李白|smile: 有几个人，看得见别人是怎么哭他的。
@memo libai c7_heng
@bond libai 2
-> ch7_heng_end

## ch7_heng_end
@poem c7_chaoheng
@codex c7_chaoheng
@road r7_heng
@heart qing 1
@cam free
@novel 晁衡后来活到七十多岁。李白死的时候，他还活着。集子里那首哭他的诗，一个字也没有改。做注的人在底下老老实实写一行：此系误传。我从前觉得可笑。

// 藏诗：赠汪伦。鞋上有雪，在门槛上跺两脚
## ch7_door
@goto me door
@cam door mid
: 鞋上全是雪，没到脚踝。
? 跺两脚再进去。
  -> ch7_lun
? 脱了鞋，踮着脚进去。
  李白: 别踮着。地板认得你。
  @cam free

## ch7_lun
@set c7_lun
@sfx knock
: 咚，咚。门框上的雪掉下来一块。
@wait 700
@look libai door
@cam libai near
李白: 汪伦？
@wait 1300
@goto me bedside
@cam libai near
@look libai me
李白|serious: ……哦。是你。
李白: 他来，先听见脚，后看见人。
@if flag.c7_copy
  李白: 白天丫头念的那两句，就是写他。
@end
? [[踏着歌送你的|c7_tage]]那个？
  @act libai wave 1.5 &
  李白: 哪是他要送。是我要溜。
? 泾县那个酿酒的？
  李白: 好酒，好嗓子。留我住了不晓得几天，我不好意思说走。
@cam libai~me near
@act libai beckon 1.6 &
李白|serious: 我是偷着走的。天没亮，船解开了，我叫船家别点灯。
@cam libai near
@look libai libai+1.2,1,2
@act libai startle 1.2 &
李白: 岸上忽然就响了。咚，咚，咚。
李白|serious: 一村子的人，手拉着手，跺着脚唱。没有一个人喊我，也没有一个人哭。
@look libai me
李白|smile: 他晓得我要溜。他给我留着脸呢。
@hand libai libai+-.1,.36,.36 stay
@cam libai hands
: 他拿手指头在被面上敲，敲的就是那个点子。
@cam libai near
@hand libai none
@look libai window
李白: “李白乘舟将欲行，忽闻岸上踏歌声。”
李白|serious: “桃花潭水深千尺，不及汪伦送我情。”
> “忽闻”。课本上说，这是意外的惊喜。
> 惊是真的。他是被人逮着了。
? 你怕人送？
  李白|serious: 怕。我见不得人站在那儿。
? 为什么不当面说？
  李白|serious: 当面说走，就得说几时再来。我说了一辈子“明年”。
@wait 900
@cam libai~me near
@look libai me
李白: 贾兄，你每回走，也不叫我。
李白|serious: 我不怪你。我自己就是这样的人，晓得那是什么毛病。
李白: 下回，跺两脚。我听见了，就行。
? 跺给他听。
  @cam me~libai mid
  @sfx knock
  @shake .1
  @fx dust me .4
  @wait 450
  @shake .1
  @fx dust me .4
  : 咚，咚。
  @act libai clap 1.2 &
  李白|smile: 响。
? 好。
  @look me lampb
  李白|serious: 你说“好”的时候，眼睛看着别处。跟我一个样。
@look me none
@look libai none
@poem c7_wanglun
@codex c7_tage
@road r7_lun
@memo libai c7_lun
@heart qing 1
@bond libai 2
@cam free
@novel 二十八个字里，头两个字是他的名字，后头还有汪伦的名字。把两个全名都写上，像一张欠条。

## ch7_mingzhi
@set c7_mingzhi
@goto me desk_me
@face me desk
@pose player sit
@prop zhang7 at desk+0,.02,.42,y model=sheet
@hand me desk+0,.03,.42,y LR rub=.05 stay &
@pose xiaoman sit
@look xiaoman me/R
@cam me~xiaoman near
@wait 700
: 有一张背后托的纸烂了，我揭下来重裱。她在旁边看着。
@cam xiaoman near
@look xiaoman me
小满: 师父，要是想给很远的人留句话，写在哪儿丢不了？
@cam me near
我: 多远？
@cam xiaoman near
小满: 走不到的那么远。
? 刻在石头上。
  @act xiaoman shake 1.5 &
  小满: 石头让人搬去垫猪圈了。我见过三块。
? 写进诗里。
  @cam xiaoman near
  小满: 诗会叫人改的。我抄了这些年，还不晓得么。
@cam me near
@hand me desk+.08,.05,.42,y R stay &
@prop zhang7 to desk+0,.07,.42,y 700 arc=0
我: ……写在命纸底下。画心跟命纸中间。没人看得见，就没人动它。
@cam xiaoman near
@look xiaoman zhang7
小满: 那他怎么看得见？
@cam me~xiaoman mid
@prop zhang7 to desk+0,.02,.42,y 500 arc=0
我: 总有一天要坏的。坏了就要修。修的人，会揭开。
@hand me none
@look xiaoman none
@pose xiaoman write
@cam xiaoman near
: 她低下头接着抄。没再问。
@memo xiaoman c7_mingzhi
@novel 我们理了一下午的稿子。小满抄，阳冰校，我补，榻上那个人负责不承认。阳冰骂她丢笔画，骂着骂着，把她写的那张单独放在一边，压平了。我知道这里头大半以后还是会散。我一张一张看过去，恨不得多长几个脑子。
@prop zhang7 off
@pose player idle
@cam free

## ch7_under
@cam desk near
: 砚台底下压着半张纸，揉过，又抚平了。是他的字，抖得厉害。
: “大鹏飞兮振八裔，中天摧兮力不济……”
> 后头还有几行，没写完，让墨团了去。
? 拿去问他。
  @set c7_dapeng_got
  @item dapeng_gao 1
  -> ch7_dapeng
? 照原样压好。
  @set c7_under_put
  @hand me desk h=.5 1400 &
  : 我把它放回去。墨团跳上来，趴在砚台上，不走了。
  @cam free

## ch7_dapeng
@goto me bedside
@prop dp at me/R model=draft
@pass dp me libai
@hand libai libai+.12,.4,.32 L stay &
@look libai dp
@cam libai near
@wait 900
: 他低头看了一眼。
李白|serious: 谁叫你翻的。
@look libai me
李白: ……我二十几岁，在江陵，碰见一个老道士，说我有[[仙风道骨|d_xianfeng]]。
李白: 我高兴坏了，回去写了一篇赋，说我是大鹏。
@prop dp to libai+-.05,.45,.38 250
@hand libai libai+.55,.95,.1 L 1500 &
@hand libai libai+-.55,.95,.1 R 1500 &
李白|laugh: 一翅膀[[九万里|d_dapeng]]！写得那个长啊。
@look libai dp
@hand libai dp+0,.05,0 R rub=.03 2000 &
李白|normal: 这个是它的尾巴。那篇有头没尾，欠了快四十年。
@cam libai near
? “中天摧兮”……是摔下来了？
  @look libai me
  李白|serious: 飞到半当中，没力气了。你往下看，还有一句：余风激兮万世。
  李白|smile: 它掉下来了，风还在刮。
? 九万里也不短了。
  李白|laugh: 对！你会说话！中天，也是天！
@image dapeng
@prop dp off
@hand libai none
@look libai none
@item dapeng_gao -1
@set c7_dapeng
@road r7_dapeng
@codex z_linlu
@cam free

// 雕胡饭：捋籽不花时辰，煮饭花一个
## ch7_gu
@goto me gu
@cam gu near
: 枯水草比人高，穗子空了大半。剩下的籽细长，黑的，一捋就掉。
@act me reach 1.6 &
@sfx step_snow
: 我捋了一衣襟。煮一碗，用不了这么多。
? 剩下的，撒回水边。
  @set leave_rice
  @act me push 1.4 &
  : 籽落在冰碴子上，沙沙响。有几颗弹起来，掉进水里了。
? 都带走。
  : 我把衣襟兜紧了。风从江上过来，又替我撒掉一把。
@set c7_gu
> 他说别去。屋里有个药炉，炉子上能煮饭。

## ch7_stove
@if hour<=0
  : 炉子上坐着药罐。天要黑了，来不及了。
@else
  @hour
  @set c7_ricewarm
  @goto me stove
  @cam stove near
  @hand me stove+.1,0,.62 h=.75 stay &
  : 我把药罐挪开，架上小锅。黑米要泡，要搓，要小火。
  : 煮了一个时辰。起初是草味，后来忽然香了。
  : 榻那边没有声音。我知道他没睡。
  李白|serious: ……糊了。
  我: 没糊。
  李白: 锅底糊了。快端过来。
  @cam free
@end

## ch7_rice
@goto me bedside
@prop rb at me/R model=ricebowl
@cam me~libai near
@hand me me/R L &
: 没有白盘子。我找了只白瓷药碟，扣了半碗在里头。
@pass rb me libai
@cam libai hands
@image diaohu
@plate c7_xun
李白: 那天借住在她家。七十来岁，姓荀。家里什么也没有。
李白|serious: 隔壁有个姑娘在舂米，咚，咚，天那么冷，舂了一夜。
@cam libai near
李白|serious: 她跪着把盘子递过来。我一看，黑的饭，白的盘，月亮照在上头。
李白: 她说，先生将就吃一口。
李白|serious: 我推了三回。
? 怕她自己没得吃？
  李白|serious: 是。她就站在边上看着。我推一回，她往前递一回。
  李白|serious: 她手上全是裂口。
? 不好意思？
  李白|serious: 我见皇帝都没跪好过。她跪得那么端正，我脸上烧得慌。
? 不好吃？
  李白|serious: 香。我是怕一吃下去，就得写诗。那天我一个字也不想写。
我: 后来吃了没有？
李白|smile: 诗里说没吃。……一粒没剩，盘子我都舔了。
@hand libai libai/H 1500
@act libai give 1.8 at=me &
: 他吃得很慢。吃到第三口，把碟子往我这边推了推。
@prop rb off
李白|serious: 我写过那么多好酒好菜。临了想的，是这个。
@set c7_rice
@bond libai 3
@memo libai c7_rice
@road r7_rice
@poem c7_xun
@codex c7_xunao
@codex c7_gumi
@ask c7_xun
@if flag.leave_rice
  我: 剩的籽，我撒回江边了。
  李白: 好。叫它们自己找饭吃去。
@end
@novel 他说起一个姓荀的老太太，在五松山底下，给过他一盘黑米饭。没有典故，没有神仙，只说月光照在盘子里。我从前修到这一首，觉得不大像他写的。
@cam free

// 给子美回信：花一个时辰
## ch7_reply
@if hour<=0
  李白|serious: 天黑了，看不清字。……你替我跟他说，信在肚子里。
  @cam free
@else
  @hour
  @set c7_reply
  @prop lt at me/R model=letter
  @if flag.c6b_letter=='carry'
    -> ch7_reply_carry
  @else
    -> ch7_reply_xm
  @end
@end

## ch7_reply_carry
@cam libai~me near
我: 子美在秦州写的。他叫我见着你就给你。
@pass lt me libai
@hand libai libai/R L &
: 他接过去，没有拆，先看封口。
李白: 你看看这封口。抹得比我的字都齐。
: 拆开，两首。他看得很慢，念出声来的只有两句。
李白|serious: “三夜频梦君，情亲见君意。”
李白|serious: ……三夜。那三夜我在江上，有一夜在吐。
? 他说你来得匆忙，鞋是湿的。
  李白|laugh: 鞋湿倒是真的！
? 他以为你不在了。
  李白|serious: 我知道。他写得那么小心，一个“死”字，绕着走了两首。
@cam libai near
李白|serious: 我什么时候说过“来一趟不容易”？我去他那儿，从来都容易。
@hand libai libai+.25,.12,.05 L 900
@hand libai libai/R L
: 他把信折好，放进枕头底下，又拿出来，看了看最后一行。
李白|serious: “千秋万岁名，寂寞身后事。”他把后头的都替我写了。
@prop lt off
@hand libai none
@set c7_got_letter
@codex c7_huixin
-> ch7_reply_write

## ch7_reply_xm
@cam xiaoman near
小满: 蜀中传来的。杜工部写的，题目就两个字，[[《不见》|z_bujian]]。
我: 他还活着。
小满: 在蜀中。听说种了菜，养了鸡，头发没剩几根了。
@cam libai near
: 李白没接，叫我念。
@look me lt
@hand me me+-.05,1.2,.34 LR stay &
@cam me near
我: “不见李生久，佯狂真可哀。世人皆欲杀，吾意独怜才。……”
我: “……[[匡山|d_kuangshan]]读书处，头白好归来。”
@look me none
@hand me none
@cam libai near
@hand libai libai+.16,.74,.04 L rub=.03 1800 &
李白|serious: 我头上，他只见过一根白的。
我: 剩下的他会算。
李白|smile: 是。他那个人，什么都算得清楚。
@prop lt off
@codex z_bujian
@codex c7_huixin
@quote 李白: 我头上，他只见过一根白的。
-> ch7_reply_write

## ch7_reply_write
@pose player write
李白: 拿笔。我说，你写。
李白|serious: 子美。头白了。没回匡山。
: 我写完，等着。
@if flag.dufu_early=='cake'
  李白: 他那本子上还有半张饼，欠你的。你写上：饼不用还了。
  李白|serious: ……别写。写了他难受。让他欠着。
@elif flag.dufu_early=='poem'
  李白: 他没出名的时候，就你背得出他的诗。他跟我说了三回。
  李白: 你写上：贾淳还背着呢。……这句不骗他吧？
  我: 不骗他。
@elif flag.dufu_early=='shy'
  李白|serious: 他说你在长安老远看见他就躲。你见我也躲，躲了三十七年。
  李白|smile: 你写上：这回没躲。这几个字就是贾淳写的。
@end
李白: 后头写什么好？
? 写你好好的。
  李白|serious: 他一个字都不骗人。我不好骗他。
  李白: ……写“还能吃饭”。
  @set c7_reply_way rice
? 写那坛还没喝的酒。
  李白: 对，他欠我一顿细论文。写：酒我先喝了，文章你慢慢论。
  @set c7_reply_way wine
? 什么也别写了。
  李白: 这话对。写多了，他要一个字一个字地看，伤眼睛。
  @set c7_reply_way short
李白: 末了写上，不用急着来。
: 我写到这儿，笔停了停。他没有催。
? 就写“不急”。
? 写“慢慢来”。
  李白|smile: 慢慢来。这个好。像你说的话。
@pose player idle
@prop lt at xiaoman/R model=letter
@cam xiaoman near
@hand xiaoman xiaoman/H 900
@hand xiaoman xiaoman+.25,.2,.35 1500 &
: 小满把信吹干，收进箱子最底下那一层。
@prop lt off
小满: 蜀中远。我一站一站托人。
@memo libai c7_reply
@road r7_reply
@novel 他给子美回了一封信，统共没有几句话。头白了，没回匡山，不用急着来。我写的时候想，以后的书里没有这封信，一个字也没有提到过。大概是在哪一站丢了。小满把它放在箱子最底下，说一站一站托人。
@cam free

// ───────── 五、揭：2026 ─────────

## ch7_26_first
@set c7_26
@cam start wide
: 路还是那条路，铺了石板。雪扫在两边。
: 路边一只垃圾桶。松树的地方，立着一块牌子。
> 2026 年。我自己的年份。
> 手机还是百分之一。没有信号。
: 屋子没有了。原来是榻的那个地方，圆圆的，是一个土堆。
> 我往下没有想。隔着一层绢，他正在里头咳嗽。
@cam free

## ch7_26_back
@set c7_26back
: 雪是新的，没有石板。屋里在咳嗽。
> 我从来没有觉得咳嗽声这么好听。

## ch7_26_after
@set c7_26b
: 天也刚亮。土堆上的草结了一层霜。
@if flag.c7_peanut
  : 那瓶酒还在。花生少了几颗，壳堆得整整齐齐。
  > 墨团不吃花生。
@else
  : 墓前一排酒瓶，最边上搁着半包花生。
@end
@if flag.leave_cup7=='stay'
  > 老谷的窗台上有一只盏。我走过去看。
@end

## ch7_26_gu
@goto me guard d=1.4
@cam laogu mid
@if !flag.c7_26gu
  @set c7_26gu
  : 一个大爷在扫地。扫一道，退两步，再扫一道。
  老谷|serious: 别踩那一竖。
  : 我脚底下是块旧地砖，磨得只剩一个影子。篆书的“冰”。
  我: 这是什么字？
  老谷: 不晓得。我爷爷说的，别踩那一竖。他爷爷也这么说。
  老谷|smile: 你们拍视频的，衣裳倒是一年比一年像。
  ? 您在这儿多少年了？
    老谷: 我三十一年。我们家，[[一千来年|c7_mu]]。
  ? 这些酒瓶都是哪儿来的？
    老谷: 人放的。不收，明天放不下。收了，后天又满了。
    老谷: 他爱喝哪种我不晓得。没托过梦。没托梦，就是还行。
  老谷: 天冷，看完早点回。
@elif flag.leave_cup7=='stay' && !flag.c7_26cup
  @set c7_26cup
  @cam laogu near
  @prop cg at laogu/R model=cup
  @hand laogu laogu+-.08,1.12,.3 stay
  : 他手里端着一只旧盏，喝的是茶。
  我: 这个哪儿来的？
  老谷: 家里传下来的。不值钱，有个口子。
  @hand laogu none
  @act laogu drink 3 &
  : 他喝的时候，把缺口转到外头去了。
  老谷|smile: 我爷爷说的，这么拿，就看不出来。
@elif flag.leave_rice && !flag.c7_26rice
  @set c7_26rice
  老谷|smile: 中午吃了没有？茭白炒肉。江边那片，自己长的。
  老谷: 我奶奶说，早先它还结米呢。黑的。谁信。
@elif flag.leave_pine7 && !flag.c7_26pine2
  @set c7_26pine2
  老谷: 那棵松？专家来看过，说里头长着一根木头棍子。
  老谷: 问我是谁插的。我说我三十一年没插过。
@else
  老谷|smile: 地扫不完。你扫完了，它还落。落了好，说明有树。
@end
@cam free

## ch7_26_driver
@goto me driver d=1.4
@cam driver mid
@if !flag.c7_peanut
  -> ch7_26_wine
@else
  送货的: 再坐五分钟。车停在外头，贴条就贴条吧。
  @cam free
@end

## ch7_26_wine
@set c7_peanut
@know peanut
@image banhuasheng
@cam offer near
@plate c7_offer
: 墓前摆着一排酒瓶。最边上一瓶白酒，刚拧开。半包花生。
@cam driver near
送货的: 本来是一整包。等装货等了俩钟头，我吃了半包。
? 他不喝这么烈的。
  送货的: 那他喝什么？
  我: 甜的，[[度数很低|c7_baijiu]]。跟醪糟差不多。
  送货的|laugh: ……那我下回带醪糟。
? 你认识他？
  送货的: 小学三年级，背不出来，罚站。站了一节课，就看墙上他那张像。
  送货的|laugh: 我当时恨死他了。
? （帮他把酒倒上）
  @prop wj at me/R model=wjug
  @hand me offer h=.35 2200 &
  : 他自己没倒。他说开车。
送货的|sad: 去年我爸走。半夜往家开，四百多公里，脑子里什么也没有。
送货的|sad: 就剩这个。床前明月光。一遍，一遍。
送货的: 小时候背了有什么用？我就是来跟他说一声，有用。
@prop wj off
@pose driver idle
@look driver me
@act driver dust 1.8 &
: 他站起来，拍了拍裤子，看看我。
送货的: 你在这儿上班？衣裳挺像。
? 算是吧。
  送货的: 那麻烦你，晚上起风，帮我把瓶子扶一扶。
? 我认识他。
  送货的: 嗯。我也觉得我认识他。
@road r7_peanut
@novel 墓前有个送货的，放了一瓶白酒，半包花生。他小学三年级背不出《静夜思》，罚站，恨了这个人许多年。他专门绕了一趟路，来跟他说一声。
@cam free

## ch7_told_peanut
@set c7_peanut_told
@cam libai near
我: 有人来看你。走的时候，给你放了一瓶酒。
@look libai me
李白: 谁？
我: 一个赶车的。不认得你，走了很远。
李白: 光有酒？
我: 还有半包花生。
@hand me me+-.05,1.1,.36 R 1800 &
李白: 另外半包呢？
我: 他自己吃了。
@act libai laugh 2 &
李白|laugh: 好！这人实在！
李白|serious: 他为什么来？
? 他说，小时候背过你的诗。有用。
  @look libai none
  @cam libai hands
  @hand libai libai+.2,.34,.3 LR 2600 &
  @wait 600
  : 他没有笑。过了一会儿，把被角折了一折。
  @cam libai near
  李白|serious: 有用。……皇帝都没跟我说过这两个字。
? 他说，路过。
  李白|smile: 路过好。专门来的，都是有事求我。
@look libai none
@memo libai c7_peanut
@bond libai 3
@cam free

## ch7_26_kids
@goto me kids d=1.5
@cam pupil mid
@if !flag.c7_26kids
  @set c7_26kids
  : 一队小学生，黄帽子。老师起了个头，三十几个人一起背。
  @act pupil1 nod 2.4 &
  @act pupil3 nod 2.4 &
  孩子们: 床——前——明——月——光——
  @act pupil cheer 1.8 &
  : 有一个总比别人慢半拍，喊得最响。
  @look pupil me
  @look me pupil
  我: 这句原来是“看月光”。
  小学生: 考试考哪个？
  @wait 700
  我: ……“明”。
  小学生|laugh: 那就“明”。
  > 他说得对。
@else
  @look pupil me/H
  @act pupil point 1.6 &
  小学生|surprise: 你这个头发是真的吗？
  @hand me me/B L 1200 &
  我: 真的。衣裳是借的。
@end
@look pupil none
@look me none
@cam free

## ch7_26_pine
@cam pine mid
@if flag.leave_pine7
  : 一棵老松，枝子伸过半条路。最低那根，根上鼓着一个大疙瘩。
  : 牌子上写着：古松，树龄约一千二百年。枝内有异物，疑为木棍，原因不明。
  > 是扫帚柄。原因我知道。
@else
  : 一截树桩，围着小栅栏。
  : 牌子上写着：古松遗址。某年大雪，枝断，后枯。
  > 某年。我来的那天，雪刚停。
@end
@cam free

## ch7_26_bing
: 地砖上刻着一个篆字，周围的砖都换过了，就它没换。
: 磨得只剩一个影子。那一竖，倒还是深的。
> 一千多年，没有人踩它。

## ch7_26_bei
@cam bei near
: 墙上嵌着一排诗碑。《静夜思》那块最亮，叫人摸的。
: 床前明月光。
> 我那边的他，还不知道这件事。

## ch7_26_tomb
@cam tomb wide
: 圆圆的土堆，石头围着一圈，草很密。
: 碑上的字我没有念。
: 榻的位置，枕头朝哪边，我都知道。
> 我站的地方，是他叫我坐稳的地方。
@cam free

## ch7_26_water
@if flag.leave_rice
  : 水边绿着一片，杆子白胖。有人割过，断口很新。
  > 茭白。它生了病，就不结米了，长成了菜。
  > 一千多年，它也换了个活法。
@else
  : 水泥护坡。缝里长着两根草。
@end

## ch7_26_river
: 江上有一座桥，灯是蓝的，一直在变。货船一条接一条。
: 江边那块石头围了栏杆，牌子写着：禁止攀爬，禁止捞月。
@if flag.x_jiangxue_done
  @cam angler wide
  : 栏杆外头有个人坐着钓鱼，一身的雪。桶是空的。
  我: 有鱼吗？
  : 他没有回头：“小声点。”
  > 这个坐法，我见过。
  @cam free
@end
> 后头四个字是用记号笔添的。

// ───────── 六、夜 ─────────

## ch7_dusk
@set c7_unlit
@set c7_night
@peel off
@time night
@era 762
@warp player bedside+0,0,-1.15
@face player libai
@warp xiaoman lampb_x
@face xiaoman lampb
@cam libai~me mid cut
: 天黑得很快。
@cam lampb mid
@hand xiaoman lampb+0,.45,0 LR h=.5 stay &
@wait 1100
@set c7_unlit false
@if flag.buried_lamp
  : 小满点了灯，放在榻边。灯座的缝里还有长安的土。
  小满: 在地底下待了十几年，一点就着。
@else
  : 小满点了灯，放在榻边，拿手拢了拢。
@end
@hand xiaoman none
@cam libai~me mid
@prop zhen at bed+0,0,-.36,y model=pillows
@prop pao at libai/B model=cape
// 不演：已经坐着了
: 他坐起来了，背后垫着三个枕头，还披了件袍子。
李白: 贾兄。再来一首。
我: 你该歇着。
李白|smile: 往后有的是工夫歇。来。
李白: 这回不比了。我起一句，你接一句。接不上，我等你。
> 从庐山到黄河，他从来没说过等我。
@prop bi at xiaoman/R model=brush
@prop ben at xiaoman/L model=benzi
@cam xiaoman near
@look xiaoman xiaoman/R
小满: 我来记。先生慢些念，我笔秃了。
@if item.wang_ink
  @look xiaoman none
  @prop mo at libai/R model=ink
  @hand libai libai+-.02,.52,.34 R stay &
  @look libai libai/R
  @cam libai near
  李白: 这墨是谁的？
  我: 辋川给的。
  李白: 好墨。磨吧。
  @look libai none
  @hand libai none
  @prop mo off
  > 他的诗，他的墨。两个人到底在一张纸上见了面。
@end
@prop bi off
@prop ben off
@look xiaoman none
@compose ch7
@if flag.verse_ch7
  @prop bi at xiaoman/R model=brush
  @prop ben at xiaoman/L model=benzi
  @hand xiaoman xiaoman/L R rub=.02 stay &
  @cam xiaoman near
  : 屋里静了一会儿。小满还在写，笔尖沙沙响。
  @cam libai near
  @act libai nod 1.2 &
  李白: 好。……有两处不通。别改。
@else
  李白: 接不上？接不上好。留着，往后有人接。
@end
小满: 先生，署谁的名？
? 署他的。
  @cam libai near
  @act libai shake 1.5 &
  李白: 想害我？里头一半不是我的，后人一查就露馅。
? 署两个人的。
  @cam libai near
  李白|laugh: 李白、贾淳！听着像一家米铺。
  @memo libai c7_mipu
? 不署了。
  李白: 这话对。没名没姓的诗，命最长。
小满: 那我写上“贾淳”？
@cam libai near
@act libai wave 1.6 &
李白: 别。写了，后人要查。查来查去，此人生平不详，多可怜。
@prop bi at xiaoman/R model=brush
@prop ben at xiaoman/L model=benzi
@hand xiaoman xiaoman/L R rub=.02 1600 &
@cam xiaoman~me near
@wait 1300
@pass bi xiaoman me
: 小满在封面上写：无名集。写到最后一笔，她把笔递给我。
小满: 师父按。
@prop bi off
@prop ben off
@mode stroke
@cam libai~me mid
@if result=='held'
  李白|serious: 按得那么死。怕它跟人走了？
@else
  李白|smile: 跑得好。没名没姓的，让它跑。
@end
@codex z_wumingji
@quote 李白: 这回不比了。我起一句，你接一句。接不上，我等你。
@goto xiaoman door &
@wait 900
@look libai door
: 她出去添油，在门口跟人撞了个满怀。
@look libai none
-> ch7_boqin

// 儿子回来了。第四章外篇《天姥》留下的：桃树、熊、拉钩借月亮（没走过那章就是初见）
## ch7_boqin
@set c7_boqin
@show boqin_b door
@cam stove mid
@prop yg at boqin_b/R model=bundle scale=.5
@goto boqin_b stove
: 一个二十出头的后生进来，一身的雪，怀里的药包是干的。
@cam boqin_b near
伯禽: 渡口雪大，没有船，绕了三十里。
@if flag.verse_c6_mis
  伯禽: 等船的人在那儿唱，“{f:verse_c6_mis}”。唱得我脚都不冷了。
  @cam libai near
  @if flag.verse_c6_off
    李白: 唱错了一个字。……贾淳，是不是？
    我: 是错了一个。
    李白: 别去改。唱错了，才是唱开了。
  @else
    李白: 听见没有？从江陵到这儿，它自己走来的。
  @end
@end
@cam libai~boqin_b mid
李白: 大夫没加黄连吧？
伯禽: 加了。我叫他加的。
@cam boqin_b near
@act boqin_b pickup 1.6 &
@wait 700
@prop yg to boqin_b+.4,.02,.3 300 arc=.02
@face boqin_b me
@look boqin_b me
@if flag.tm_bear
  : 他把药放下，盯着我看，忽然压低了嗓子。
  伯禽: 您吼一声，我听听。
  我: ……嗷。
  伯禽|laugh: 是您！还是像牛！
@elif flag.tm_owe
  @hand boqin_b boqin_b+-.08,1.12,.42 stay
  @cam boqin_b hands
  : 他把药放下，看看我，伸出一根小指头。
  @cam boqin_b~me near
  伯禽: 月亮还没还我。
  李白: 在缸里。一直在缸里。
@elif flag.tm_done
  伯禽: 您来过我们家。那年我坐在水缸盖上，不肯起来。
@else
  伯禽: 您就是贾先生？他一喝多就讲您。
  李白: 不喝多也讲。
@end
@if flag.leave_peach=='all'
  伯禽: 桃树比楼高了。四个人扶着种的，直。
  伯禽|sad: 姐姐在的时候，每年头一枝都折下来，插在那口缸里。
@elif flag.leave_peach=='him'
  伯禽: 桃树比楼高了。他一个人种的，歪的。
  李白: 歪着也开花。
@else
  伯禽: 他在家种过一棵桃树，种完就走了。那树陪我们，比他陪得久。
@end
@if flag.tm_promise=='tree'
  伯禽: 您叫我天天量一量。我量到够不着，才不量了。
@elif flag.tm_promise=='three'
  伯禽: 您说三年。还真是三年。往后他再说日子，我就只信您的。
@end
@if flag.tm_ping=='tell'
  伯禽: 那回他走了没几天，捎回来一封信，就一句，叫姐姐别熏着眼睛。
  伯禽: 姐姐把信缝在袜子里了。
@end
: 榻上没有声音。他在听。
? 你气不气他？
  伯禽|sad: 气过。后来有人抄给我一首诗，写我跟姐姐在桃树底下走，[[没有人拍我们的背|c7_boqin]]。
  伯禽: 他都知道。知道，人还在外头。
  伯禽|sad: 气到一半，剩下那半不晓得往哪儿放。
? （把榻边的位子让给他）
  @heart qing 1
  @memo libai c7_bei
  @goto me bedside+1,0,-.3 face=bed
  @goto boqin_b bedside+0,0,.35
  @goto boqin_b bed+-.72,0,.2,y now
  @face boqin_b bed+-2,0,1 now
  @pose boqin_b sit
  @cam libai~boqin_b near
  : 他坐下来，坐得很直，像坐在什么盖子上头。
  @cam libai~boqin_b hands
  @pat libai boqin_b
  : 李白伸出手，在他背上拍了两下。
  李白: 有雪。
  : 雪早就化了。
  @pose boqin_b idle
  @goto boqin_b bedside+0,0,.2 now
? 药给我，我来煎。
  @heart jing 1
  伯禽|laugh: 您不会。他说您煮什么都糊。
  > 这话也传下来了。
@pose boqin_b idle
@cam stove mid
@prop yg to boqin_b/R 300 arc=.1
@goto boqin_b stove
@face boqin_b stove+0,0,1
@prop yg off
@hand boqin_b stove+.1,0,.62 h=.75 stay &
: 他提着药去了灶边，把背对着我们。水开得很慢。
@codex c7_boqin
-> ch7_zhang

## ch7_boqin_t
@if flag.c7_dawn
  : 他把没煎的那包药照原样包好，绳子打了个结，又拆开，重新打了一个。
  伯禽: 够三天的。我抓多了。
@else
  伯禽: 药要煎三遍。头一遍的，最苦。
  伯禽|sad: 您去陪他吧。我在这儿，他反倒要装精神。
@end

// 算账：前面各章留下的东西，他一样一样说
## ch7_zhang
@cam libai near
李白: 贾兄，我躺着没事，替你算了一笔账。
李白: 你在我这儿存了些什么，我都记着呢。
@hand libai libai+0,.42,.34 LR rub=.03 stay &
@wait 350
@cam libai hands
@wait 600
: 他从被子里伸出手，掰手指头。
@if flag.told_yong=='yes'
  @cam libai~me near
  李白: 头一笔，庐山。你说往后有个[[永王|c7_pishu]]来请，请三回。
  @if flag.c1_yong_w=='unsure'
    李白: 我问你是好事坏事，你说你不知道。我就喜欢你这一句。别人都知道。
  @end
  我: 你还是去了。
  李白|serious: 天下烂成那样，门口站着个人，说，先生，来救一救。
  @hand libai none
  @cam libai near
  李白|serious: 这句话我等了三十年。
  李白|smile: 假的，我也想听它说完。
@elif flag.told_yong=='hint'
  @cam libai~me near
  李白: 头一笔，庐山。你叫我先看鞋。
  李白|serious: [[永王的人|c7_pishu]]来第三回，我看了。一只朝里，一只朝外。
  @hand libai none
  @look libai bed+.2,-.5,.7,y
  @cam libai near
  李白|serious: 我看了一夜。天亮，把朝里那只转过来了。
  @look libai me
  李白|smile: 你的话没有错。是我的脚不听。
@elif flag.told_yong=='no'
  @cam libai~me near
  李白|serious: 头一笔，庐山。你有件事没告诉我。
  李白|serious: 上[[永王的船|c7_pishu]]那晚，我想起你看我的样子，像看一个要掉下去的人。
  @hand libai none
  @look libai me
  我: 我该告诉你的。
  李白|serious: 告诉了，我也去。那就得两个人一块儿难受。你给我省了一个。
@else
  @cam libai~me near
  李白|serious: 头一笔。[[永王那条船|c7_pishu]]，别人都说我糊涂。你见了我，一句也没提。
  @hand libai none
  @look libai me
  @cam me near
  我: 我以为你不想提。
  @cam libai near
  李白|serious: 那船要翻，我上去就知道。可是它有帆，还有人喊我先生。
  李白|smile: 这话我没跟别人说过。
@end
@if flag.told_yong
  @memo libai c7_yong
@end
@if flag.ask_yao=='self'
  李白: 这回又有人要请我。换了新皇帝，听说很客气，[[帖子在路上|c7_zhao]]。
  @look libai me
  李白: 你答应过我的。念。
  我: 安能摧眉折腰事权贵——
  @cam libai near
  @emote libai 闭眼
  李白|serious: ……使我不得开心颜。
  @emote libai 睁眼
  李白|smile: 去是去不了了。可去不了，跟不去，是两回事。这回算我不去。
  @codex c7_zhao
  @memo libai c7_yao
@end
@look libai none
// 只再算一笔，挑最重的。白帝城那一笔留给第六章撒过谎的人（这里还能补一句“是我”），和认了账、又刻过字的人
@if flag.parting=='told' || flag.c4_told_du
  -> ch7_zhang_shimen
@elif flag.ww_friend=='friend' || flag.silence=='mediated'
  -> ch7_zhang_wang
@elif flag.c6_confess=='no' || flag.c6_confess=='yes' && flag.leave_word
  -> ch7_zhang_baidi
@else
  -> ch7_zhang_shimen
@end

## ch7_zhang_shimen
@hand libai libai+0,.42,.34 LR rub=.03 2200 &
@wait 350
@cam libai hands
@wait 500
@if flag.c4_told_du
  李白|serious: 第二笔，石门。你把那句话告诉子美了，没告诉我。
  @cam libai~me near
  李白|serious: 他那天回了三次头。他平常只回一次。
  我: 你怎么不问？
  @act libai shake 1.5 &
  李白|serious: 问了，他就得说。他不会撒谎，多为难人。
@elif flag.parting=='told'
  李白|serious: 第二笔，石门。你跟我说，这是最后一回。
  @cam libai near
  @hand libai libai+0,.34,.36 LR rub=.06 4200 &
  @wait 400
  李白|serious: 我把他的包袱重新捆了一遍。捆得慢，好多看两眼。
  @hand libai libai/L R rub=.02 3200 &
  @look libai libai+.3,.4,.4
  @wait 400
  李白|serious: 他左边袖口磨破了一块。你不说，我不会去看袖口。
@else
  李白|serious: 第二笔，石门。你两只眼睛看着我们俩，看得我背上发烫。
  @cam libai~me near
  @look libai me
  李白|serious: 你知道那是最后一回。你怎么不说？
  ? 说了，那顿酒就不好喝了。
    李白: ……那顿酒是好。你这个算盘，打得过。
  ? 我不敢。
    李白|serious: 我也不敢。所以走那么快。
@end
@look libai none
@call ch7_zhang_ww
-> ch7_zhang_end

## ch7_zhang_baidi
@hand libai libai+0,.42,.34 LR rub=.03 2200 &
@wait 350
@cam libai hands
@wait 500
@if flag.leave_tree=='tree'
  李白: 第二笔，白帝城。那棵春天落叶的树，我在底下歇过脚。你种的。
@elif flag.leave_tree=='pier'
  李白: 第二笔，白帝城。老丈那根橹，一路没吭声。那木头是你种的。
@elif flag.leave_wine
  李白: 第二笔，白帝城的土里那坛酒。我找了三十四年是谁埋的。
@elif flag.leave_word
  李白: 第二笔，白帝城那块石头。少了好几笔的字，我一看就知道是谁刻的。
@else
  李白: 第二笔，白帝城。
@end
@if flag.leave_word
  @cam libai~me near
  @hand libai libai+.02,.36,.36 R rub=.05 3200 &
  @wait 600
@end
@if flag.leave_word=='等'
  李白: 你刻个“等”。你到底叫谁等谁？
  我: ……互相等。
@elif flag.leave_word=='归'
  李白: 你刻个“归”。我看见的时候，正好掉头。
@elif flag.leave_word=='轻'
  李白: 你刻个“轻”。我那首诗里也有一个。不知道是谁抄谁的。
@end
@if flag.c6_confess=='yes'
  @cam libai near
  @look libai me
  李白: 雾里那一句，也是你。你认了的。
@elif flag.c6_confess=='no'
  @cam libai near
  @look libai me/R
  李白: 雾里那一句，你说不是你。说的时候看着手。
  @cam me near
  @look me me/R
  ? 是我。
    @set c7_confess
    李白|smile: 三年才认。行，记上了。
  ? （不看手，看他）
    @look me libai
    @wait 700
    @cam libai~me near
    @look libai me
    李白|laugh: 学会了！
@end
@look me none
@look libai none
@call ch7_zhang_ww
-> ch7_zhang_end

// 不算账，只问一声：摩诘
## ch7_zhang_ww
@cam libai near
@look libai desk
@if flag.c7_news=='xm'
  李白|serious: 摩诘的事，小满跟我说了。她先说了一路的柿子，才说到。
@else
  李白|serious: 摩诘走了，是吧。你进来三回，看了三回那块墨。
@end
@if flag.ww_friend=='guest'
  @look libai me
  李白: 你跟他熟不熟？
  我: 不熟。他给我倒茶，很客气。
  李白|laugh: 跟我一样！客气了一辈子！
@end
@look libai window
李白|serious: 一座城里住了那些年，一句话没说过。
@cam libai~me near
@look libai me
@act libai beckon 1.6 &
李白: 他的诗我都背得。你别往外说。
@if flag.leave_bamboo=='window'
  @look libai libai+.2,2.4,1.2
  李白: 听说竹子从他佛堂地底下钻出来，他把房顶拆了个洞。……这个人，我是该认得的。
@end
@look libai none

## ch7_zhang_wang
@cam libai~me near
@if flag.c7_news=='me'
  ? 摩诘他……
    李白|serious: 走了。你一进门，我就看出来了。你憋着话的样子，三十七年没变。
  ? （还是没说出口）
    李白|serious: 摩诘走了，是吧。你进来三回，看了三回那块墨。
@elif flag.c7_news=='xm'
  李白|serious: 摩诘的事，小满跟我说了。她先说了一路的柿子，才说到。
@else
  李白|serious: 摩诘走了。你们在外头嘀咕，当我听不见。
@end
@cam libai near
@look libai window
@wait 700
李白|serious: 他跟我一年生的。
@if flag.silence=='mediated'
  @hand libai libai+.02,.36,.36 R rub=.07 3000 &
  @wait 500
  李白|serious: 那年上元，隔着墙弹琴的，是他吧。
  我: 你不是叫我别告诉你吗？
  李白|serious: 是叫你别说。没说我听不出来。
  @if flag.ww_friend=='friend'
    我: 他说，你的笛子吹得太快。
    @cam libai near
    @look libai me
    @wait 500
    李白|smile: ……他听见了。好。
  @end
  @look libai none
  李白|serious: 我没绕过去，他也没绕过来。一绕，就成应酬了。
@elif flag.ww_friend=='friend'
  @look libai me
  李白: 你跟他坐得住，是吧？他肯让谁坐在旁边不说话，就是当朋友了。
  @if flag.silence=='asked'
    李白|serious: 那年我说跟他不熟。这话，你告诉他没有？
    我: 你叫我别说的。
    @cam libai~me near
    @hand libai me/R R stay 2200 &
    李白|serious: ……你这个人，怎么这么听话。
  @end
  李白|smile: 你坐的那些下午，就算我去过了。
@end
@look libai none
-> ch7_zhang_end

## ch7_zhang_end
@if flag.verse_ch1_let || flag.verse_ch1_fix
  @cam libai~me near
  @hand libai libai/L R rub=.03 2400 &
  @wait 500
@end
@if flag.verse_ch1_let
  李白: 末一笔，是你庐山那首。“{f:verse_ch1_mis}”。
  小满: 先生，原先那张纸上，不是这个字。
  @look libai me
  李白: 那是那张纸写错了。
  > 他看了我一眼。他一直知道。
@elif flag.verse_ch1_fix
  李白: 末一笔，是你庐山那首。“{f:verse_ch1_best}”。这回没错吧？
  我: 一个字没错。
  李白|smile: 练了十九年。
@end
@look libai none
@cam libai hands
@hand libai libai/L R 2600 &
@wait 600
: 他把手指头一根一根收回去了。
@cam libai near
@act libai wave 1.6 &
李白|serious: 不算了。再算下去，像交代后事。
? 你漏了一样：你送我的名字。
  @heart qi 1
  @set c7_lou
  @look libai me
  李白: 没漏。那个我留着，最后说。
? 我欠你的更多。
  @heart qing 1
  @look libai me
  李白: 那就欠着。欠着的人，才会再来。
? 记这些做什么。
  @heart jing 1
  @hand libai me/R R stay 3000 &
  @wait 500
  李白|serious: 怕我不在了，没人告诉你，你来过。
@bond libai 3
@set c7_zhang
@novel 他躺着没事，把我留在他那儿的东西算给我听。有的我自己都忘了。
@look libai none
@act libai cough 1.8 &
@wait 900
李白: 出去透口气吧。这屋里都是药味。
@peel on
@cam free

// 夜里再揭一回：老谷关灯
## ch7_26_night
@set c7_26n
@cam guard wide
: 墓园关了门。雪地上扫出一条路。
@cam laogu mid
: 老谷挨着个儿关灯。关到土堆跟前那一盏，他把手缩回来了。
老谷: 这盏留着。
我: 规定的？
老谷: 没规定。黑咕隆咚的。
> 隔着一层绢，那边也点着一盏。
@cam free

## ch7_phone
@peel off
@goto me bedside+0,0,.35 face=libai
@pose me sit
@cam libai near
李白: 你托我的事，我办了。
我: 什么事？
@look libai me
@act libai laugh 1.6 &
李白: 忘啦？……忘了就算了。
> 我想了一圈，没想起来。这些天我托过他什么？
李白|serious: 我也问过你一件事。在黄河边上。
@look libai window
> 会有人记得我吗。
@if flag.c4_remember=='children'
  李白: 你说六七岁的小孩都会背。我当你是喝多了。
@elif flag.c4_remember=='kings'
  李白: 你说，比记得皇帝的人还多。我当你是哄我高兴。
@elif flag.c4_remember=='me'
  李白: 你说就你一个。我说，够凑一桌了。
  我: 那天我少算了几个。
@else
  李白: 你答是答了。我看你是哄我。
@end
@look libai none
@hand me me/B R 700
@prop ph at me/R model=phone_on
@hand me me+-.05,.55,.42 R stay &
@sfx tap
@cam me~libai near
: 屏幕亮了。百分之一。
@look libai me/R
@act libai point 1.8 at=me &
李白: 这是什么宝贝？怎么一明一暗的。
我: 快灭了。
@cam me hands
> 里头有一段没听完的录音。它也能录。够做一样，不够两样。
? 放给他听。
  @set c7_pct play
  -> ch7_phone_play
? 录他。
  @set c7_pct rec
  -> ch7_phone_rec
? 哪样也不做。留着。
  @set c7_pct keep
  -> ch7_phone_keep

## ch7_phone_play
@hand me me+0,.72,.5 LR stay &
@look libai me/R
我: 你听。
@sfx kids_a
孩子们: 床——前——明——月——光——
@cam me~libai near
@wait 700
@cam libai near hold
: 李白不动了。
孩子们: 疑——是——地——上——霜——
@cam me hands
: 有一个孩子总比别人慢半拍，喊得最响。
孩子们: 举——头——
@prop ph at me/R model=phone_off
@sfx tap
@wait 500
: 屏幕黑了。
> 一分零七秒，放了十几秒。剩下的，听不到了。
@hand me none
@cam libai near
@look libai me
李白|surprise: ……多少个孩子？
我: 那一屋，三十几个。
李白|serious: 一屋。
我: 有很多屋。所有的屋。
@wait 1400
@prop ph off
@cam libai near
@look libai window
李白|serious: 他们念错了一个字。
李白: 我写的是，“床前[[看月光|z_kanyueguang]]”。
? 是后来的人改的。
  @look libai me
  李白: 改它做什么？
  我: 大概是念着顺口。孩子好记。
? 要我去跟他们说吗？
  @look libai me
  @act libai shake 1.5 &
  李白: 三十几个，嗓门那么大。你说得过谁。
? 底下一句是低头。你为什么低头？ {if again}
  -> ch7_ditou
@look libai none
@memo libai c7_kids
@novel 手机亮了十几秒。三十几个孩子扯着嗓子喊他的诗，喊到“举头”，没电了。他听得一动不动。然后他说，他们念错了一个字。我以为他要生气。
-> ch7_word

## ch7_phone_rec
@act me give 1.4 at=libai &
@wait 500
@prop ph to bed+.8,.13,.12,y 320 arc=.03
@hand me none
@cam bed near
@look libai ph
@wait 500
@prop ph at bed+.8,.13,.12,y model=phone_rec
@sfx tap
: 我把它搁在他枕头边上，按了一下。一个红点亮起来。
@cam libai near
李白|surprise: 你那块东西怎么亮着？
我: 它在听。
@look libai me
李白: 听什么。我又没念诗。
: 我没答话。他等了等，也不说了。
@look libai window
@cam libai~me near
@wait 1500
: 他好像又说了句什么。灯花正好爆了一下，我没听清。
@fx spark lampb+0,.45,0,y .3
@wait 500
@cam bed near
@prop ph at bed+.8,.13,.12,y model=phone_off
@look libai none
: 屏幕黑了。
> 也不知道它听见了没有。
@prop ph off
@memo libai c7_rec
@novel 我用最后一点电录了他。没有叫他念诗，也没有告诉他这是什么。他不说话，我也不说话，屋里只有灯。屏幕很快就黑了。
-> ch7_phone_xm

## ch7_phone_keep
@prop ph at me/R model=phone_off
@hand me me/B R 900
@prop ph off
@cam libai~me near
@look libai none
: 我把屏幕按灭，揣回怀里。
李白: 舍不得？
我: 里头有一段没听完。听完就没有了。
李白|smile: 那别听。我有半首诗，也是这么留着的。
@memo libai c7_half
@novel 里头那段录音还剩五十几秒，我没有放。屏幕黑着，揣在怀里，贴着胸口那一块是温的。
-> ch7_phone_xm

// 没放录音，错的那个字由小满带进来
## ch7_phone_xm
@pose xiaoman idle
@warp xiaoman lampb_x
@face xiaoman lampb
@prop you at xiaoman/R model=wjug scale=.8
@hand xiaoman lampb+0,.5,0 R h=.55 stay &
@cam xiaoman mid
@wait 900
: 小满进来添油，添完了，没有走。
@hand xiaoman none
@prop you off
@face xiaoman libai
@cam xiaoman near
小满: 先生，我在宣州听见一个小孩背你的诗。背错了一个字。
小满: “床前明月光。”
@cam libai near
@look libai xiaoman
李白: 我写的是，“床前[[看月光|z_kanyueguang]]”。
@cam xiaoman near
@act xiaoman shake 1.5 &
小满: 我跟他说了。他说他们村都这么背。
李白: 你跟他争了？
@hand xiaoman xiaoman+-.4,.98,.32 R 2400 &
@wait 400
小满: 争了。没争过。他六岁。
@cam libai near
? 六岁的都会背了。
  @look libai xiaoman
  李白|surprise: ……一个村？
  @act xiaoman nod 1.2 &
  小满: 我走过的，都会。
? 听着也顺口。
  李白: 是顺口。他倒会改。
? 底下一句是低头。你为什么低头？ {if again}
  -> ch7_ditou
@look libai none
-> ch7_word

## ch7_ditou
: 他往窗子那边看了一眼。
李白|serious: 它两头都照着。我看它，那边也有人看它。
李白|serious: 我出门的时候说，三年就回。
@wait 900
李白|serious: 不敢跟它对着看。
> 考试的时候，标准答案是“思念”。他没有说不对。
@road r7_ditou
@heart qing 1
-> ch7_word

## ch7_word
@cam libai near
@look libai window
@hand libai libai+.02,.36,.36 R rub=.02 3400 &
: 他嘴唇动了动，把两句放在一起，念了一遍，又念了一遍。
李白|serious: 我那句里头，有个人在看。
李白|serious: 他们这一句，没有人了。光是月亮。
@look libai me
李白|smile: 不过这样也好。
@look libai none
@pose me idle
@set c7_phone
@set c7_kanyueguang
@codex z_kanyueguang
@quote 李白: 他们念错了一个字。我写的是，“床前看月光”。……不过这样也好。
-> ch7_askmoon

## ch7_askmoon
@goto me libai d=1
@cam libai~me near
@hand me libai+-.05,.38,.55 L &
@wait 300
@hand libai me/L stay
@cam me~libai hands
: 灯芯跳了一下。他忽然攥住我的手腕，攥得很疼。
@cam me~libai near
李白|serious: 贾兄，我怕。
@wait 1600
// 不演：他没有说
: 我等着他说下半句，等他把它说成笑话。
李白|serious: ……没有了。就这一句。你别记。
@wait 1400
@hand libai none
@wait 300
@hand me none
: 他把手松开了。
@cam libai near
李白|serious: 外头有月亮没有？
我: 应该有。雪停了。
李白|serious: 我这儿看不见，窗子朝得不对。你替我去江边看一眼。
李白: 看仔细些，回来告诉我。
? 好。你等着。
  : 我把那只盏也带上了。
  @cam free
? 你一个人，行不行？
  李白: 我跟你叔祖的扫帚做伴。快去。
  @cam free
? 你先等等。让它自己来。 {if again && knows.deng}
  @road r7_deng
  -> ch7_deng

## ch7_night_go
@if !flag.c7_zhang
  -> ch7_zhang
@elif !flag.c7_phone
  -> ch7_phone
@elif !flag.c7_moon
  李白: 去看呀。看仔细些，我要考你。
@else
  -> ch7_lastnight
@end

// ───────── 七、月亮 ─────────

## ch7_moon
@goto me rock
@cam moon wide
@wait 900
@look me rock+0,-.4,-6
: 月亮在江心。不太圆，还差一点。
: 江水一动，它就散成一片碎银子。一停，又慢慢拢回来。
> 一千三百年以后我也看过它。隔着双层玻璃，看过一眼，就去关窗了。
@image jiangyue
@set c7_moon
@prop zh at me/R model=cup
@hand me me/R L stay &
@cam me mid
@look me zh
> 他要我看仔细。看是带不回去的。我把盏子拿出来了。
? 舀一盏，端回去给他。
  @prop zh off
  @hand me none
  @look me none
  @mode moon
  @set c7_cupmoon
  @if result=='win'
    : 到了屋檐底下，我低头看。它还在盏里，一点没少。
  @else
    : 到了屋檐底下，只剩小半盏了。月亮倒还是整个的。
  @end
? 不舀。站在这儿，替他看完。
  @heart jing 1
  @prop zh off
  @hand me none
  @cam moon wide
  @look me rock+0,-.4,-6
  @wait 1200
  : 矶石上的雪没有人踩过。我把它从头到尾看仔细，像看一张要还给人家的画。
@novel 我拿他的盏子去江边舀月亮。水要等它静，手也要静。端着往回走的那段路，我一直低着头看盏里。脚底下一会儿是雪，一会儿好像是石板，我没有顾上看。
@look me none
@cam free

## ch7_lastnight
@goto me bedside
@cam libai near
@if flag.c7_cupmoon
  李白: 怎么样？
  @prop cp at me/R model=cup
  : 我把盏子递过去。一进门，它就没了。盏里只有江水。
  @pass cp me libai
  @hand libai libai/R L
  @look libai libai+0,.2,.4
  : 他两只手捧着，低头看。
  @look libai none
  李白: 嗯。来过。
  李白|smile: 你摸，水还是凉的。
  @memo libai c7_moon
  @road r7_moon
@else
  我: 看仔细了。
  李白|smile: 那我考你。圆不圆？
@end
? 不圆，差一点。
  李白|serious: 差一点好。圆了，就只剩下缺了。
? 在江里，一碰就碎，碎了又自己合上。
  李白|smile: 它就那样。从来不长记性。
? 跟庐山那晚一样。
  李白: 庐山那晚没有月亮。只有银河。
  李白|smile: 你看，你也有记错的时候。
-> ch7_name

## ch7_name
@cam libai near cut
@if flag.c7_lou
  李白: 好。漏的那一样，现在说。
@end
@goto me bedside+0,0,.35 face=libai
@pose me sit
@look libai me
@wait 700
李白|serious: 贾淳，你头一回说你叫什么，我听清楚了。
@cam me near
我: ……什么？
@cam libai~me near
李白: 你说的是，“假的吧”。
@cam libai near
@hand libai libai+.2,.5,.5 R 2200 &
李白: 我看你那个样子，衣裳不对，鞋不对，像个没有名字的人。
@act libai give 1.6 at=me &
@wait 500
李白|smile: 我就送了你一个。
@cam me near
> 三十七年。他一次也没说过。
我: 我一直以为你听错了。
@cam libai near
@hand libai libai+-.15,.74,.06 R 2400 &
@wait 400
李白: 我耳朵好得很。那么响的瀑布，我都听得见它差一句。
@if name=='贾淳'
  我: 其实我本来就叫贾淳。
  @cam libai hands
  @hand libai libai+.02,.36,.36 R rub=.02 2200 &
  @wait 500
  : 他愣住了。手指头在被面上点了两下，像在对一笔老账。
  @cam libai~me near
  @act libai laugh 2.2 &
  李白|laugh: 那我还得意了三十七年！
  李白|serious: ……不要紧。同一个名字，你爹起的是你爹起的，我起的是我起的。
@else
  我: 其实我叫{name}。
  @cam libai near
  @hand libai libai+.02,.36,.36 R rub=.02 2600 &
  @wait 500
  : 他念了一遍，停一停，又念了一遍，像在试平仄。
  @cam libai~me near
  李白: 也是好名字。可惜，叫顺口了，改不过来了。
@end
@quote 李白: 你说的是，“假的吧”。……我看你像个没有名字的人，就送了你一个。
@look libai pine
@if flag.c7_wine
  李白: 还剩半壶呢。
@else
  李白: 松树底下那壶，还在雪里呢。我叔父今天又去看了它一回。
@end
@look libai none
? 我扶你去江边，去看看它。
  @set last_night moon
  @road r7_river
  -> ch7_night_moon
? 不出去了。我守着你。
  @set last_night bed
  @road r7_bed
  -> ch7_night_bed

## ch7_night_moon
@pose me idle
@prop beizi off
李白|smile: 你早说呀。我鞋都穿好了。
: 左右穿反了。
@if item.xiaoman_lamp || flag.buried_lamp
  @prop ld at me/R model=lamp_xm
  @hand me me+-.16,1.12,.26 stay
  @cam me near
  : 我提着小满那盏灯。灯上的“{word}”字在雪地上晃。
@end
@hide liyangbing
@pose libai idle
@warp player door+.5,0,.2
@warp libai door+-.3,0,.5
@goto me yangbing+-1.2,0,.4 &
@goto libai yangbing+-.5,0,.9 &
@cam yangbing mid
: 我们从阳冰窗下过去。他屋里的灯灭了。
: 灭得太快。是听见我们开门，才吹的。
@prop ld off
@set c7_atriver
@warp player rock_b
@warp libai rock
@pose libai sit
@cam moon wide
: 他靠在我肩上走完了那段雪路，轻得像没有。
@prop cp at me/R model=cup
@prop wj at me/L model=wjug
@hand me me/R L stay
@cam me near
: 矶石上没有风。我倒了一盏，月亮就在盏子里。
@prop wj off
@hand me none
@cam river face
李白|serious: 你别说话。它好不容易来一趟。
? 后来有人说，你是[[下水捞月亮|z_zhuoyue]]去的。
  李白: 谁说的？
  我: 好多人。画成画，编成戏。
  李白: 捞着没有？
  我: 没说。
  @act libai laugh 1.8 &
  李白|laugh: 这个好！比大夫那个好多了！你别去更正，就让他们用这个。
? （跟他一起看月亮，不说话）
  : 江水把月亮推过来，又收回去。推过来，又收回去。
  李白|serious: 匡山，长安，白帝城，都是它。我换了那么多地方，它一回也没认错人。
@cam river face
李白: 冷了。屋里还有半壶。你去拿来。
@if flag.c7_wine
  我: 兑了水的。
  李白|smile: 兑了水的也是酒。去吧，我跟它说会儿话。
@else
  我: 在雪里呢。
  李白|smile: 那就慢慢刨。去吧，我跟它说会儿话。
@end
@goto me river+3.4,0,6.4 now
@face me river
@cam river back
@act libai talk2 3 &
@plate c7_river
: 他背对着我坐着，偏着头，跟江上说着什么。听不清。说一句，停一停。
@look libai moon
: 停的那一会儿，像是真有谁在答他。
@set c7_gone
@hide libai
@wait 1400
@goto me rock_b &
@cam river cup cut
@plate c7_cup
: 石头上搁着那只盏子。缺了口的那一边，转在外头。
: 盏子空了。月光照在里头。
@cam river wide
: 墨团蹲在旁边，看着水。
@prop wj at me/R model=wjug
@face me moon
@act me throw 1.6 &
@cam me mid
: 我倒了一盏，洒在江里。又倒了一盏。
@prop wj off
@image kongbei
@novel 我拿着那半壶酒回来的时候，石头上只有一只盏子。月亮在江心，也在盏子里。我没有喊他。他话那么多的一个人，走的时候一句也没有说，这不像他。后来我想，也许他说了，是跟别人说的。
-> ch7_dawn

## ch7_night_bed
李白: 也好。外头冷。
李白: 那你把榻挪到窗子跟前。我不去了，让它自己来。
@goto me window face=sill
@hand me sill+0,.3,0,y 2600 &
@sfx paper
@cam bed mid
: 我把窗子支开一道缝。外头还没有光过来。
@goto me bedside &
@cam libai near
李白: 你坐下。跟我说说，你们那儿的夜里，什么样子？
@pose player sit
? 很亮。亮得看不见银河。
  李白: 那可惜了。那你们看什么？
  我: 看手里那种会亮的石头。中秋的时候，人人都往里头装一个月亮。
  李白|smile: 那就行。装得下就行。
? 有人在修一卷旧画，修到很晚。
  李白: 修好了没有？
  我: 还没。都说上头什么也没有。
  李白: 你呢？
  我: 我现在知道有什么了。
? 很吵。你的诗，到处有人念。
  李白: 念错的多不多？
  我: 多。
  李白|smile: 吵就好。别太安静了。
李白: 盏子给我。我拿着，不喝。
@pass cp me libai model=cup
@hand libai libai/R L
@cam libai near
: 他两只手捧着，像捧着个会飞的东西。
李白: 贾兄，你先睡。我替你看着它。
我: 说好了是我守着你。
李白: 那就一块儿守。看谁先困。
@prop cp off
@hand libai none
: 灯油还剩一指深。他小声在念什么。我听着听着，头低下去了。
@fade black 1200
@set c7_gone
@set c7_lampout
@hide libai
@cam beam wide cut
@fade clear 1600
@plate c7_light
: 灯灭了。屋里却很亮。
: 床前白了一片。
@pose player idle
@face me beam
@hand me beam+0,.05,0,y stay
@cam beam near
> 我以为是雪飘进来了，伸手去摸。
@wait 400
: 不是雪。
@hand me none
@cam window mid
@know deng
@cam sill near
: 窗台上搁着那只盏子。缺了口的那一边，转在外头。
: 盏子空了。月光照在里头。
? 叫他一声。
  : 我叫了一声。屋里只有我的声音。
? （没有叫他）
  : 我把盏子往里挪了挪，怕它掉下去。
@image kongbei
@novel 我是守夜的人，我睡着了。醒来的时候灯灭了，屋里却很亮，床前白了一片，我伸手去摸，凉的，没有化。那二十个字我三岁就会背。
-> ch7_dawn

// 隐藏：上回守过夜，知道月光什么时候来。灯一灭，它才看得见
## ch7_deng
@set last_night bed
@cam libai~me near
李白|serious: 它自己来？
我: 来。得等一等。
@goto me window d=.6
@hand me window h=1.35 900
@goto me bedside
@act me bow 1.4 &
@cam me near
: 我把窗子支开一道缝，正对着榻。然后俯下身，把灯吹了。
@cam libai~me near
@set c7_lampout
李白: 哎。黑灯瞎火的，你做什么。
我: 你别说话。它好不容易来一趟。
@wait 1600
: 屋里黑着。江在远处，一下，一下。
@goto me window d=.35 &
@cam beam wide
@set c7_beam
: 窗缝亮了一条线。那条线落到地上，慢慢地，越来越宽。
: 床前白了一片。
@hand libai libai+0,-.25,.85 stay
@cam beam near
: 他伸手去摸。
李白|serious: ……霜？
? 你再看看。
? （不说话，让他看）
: 他的手停在那片白里，翻过来，又翻过去。
@cam libai near
李白|laugh: 是它！
李白|serious: 我写这句的时候三十不到，在客店里，一个人。那天也是伸手去摸。
李白: 这回有两个人。
@image dengmie
@set c7_moon
@memo libai c7_deng
: 他把手一直放在那片光里，手指动了动，像在跟谁打招呼。
@hand libai none
李白|serious: 贾兄。那句“疑是地上霜”，疑的是谁？
? 是你。
  李白: 是我。今天是咱们两个。
? 是看见它的人。
  李白|smile: 对。谁看见，就是谁。
李白: 你先睡。我替你看着它。
: 光从床前走到墙上，走得很慢。我数着，数到后来，头低下去了。
@fade black 1200
@set c7_gone
@hide libai
@cam sill near cut
@fade clear 1600
: 窗台上搁着那只盏子。缺了口的那一边，转在外头。
: 月光照在里头。
@image kongbei
@novel 这一回我知道它什么时候来。我把灯吹了，两个人在黑屋子里等。它来得很慢，先是一条线，后来床前白了一片。他伸手去摸，说，霜？然后他自己笑起来。那句诗他写了几十年，自己又上了一回当，高兴得不得了。
-> ch7_dawn

// ───────── 八、天亮 ─────────

## ch7_dawn
@set c7_dawn
@set c7_night
@time dawn
@warp player bedside
@cam window wide
@if flag.c7_lun
  : 我站在门槛上听了一会儿。
  > 他没有跺脚。
@end
: 天亮了。雪地上多了一行脚印，从屋里到江边，是小满的。她在洗砚。
@prop yw at boqin_b/R model=bowl
@hand boqin_b boqin_b/R L
@cam boqin_b mid
: 伯禽站在灶前。药煎好了，他端着，没有地方端去。
@cam liyangbing mid
: 李阳冰坐在案前写字，没有抬头。
@prop yw off
@peel on
@cam free

## ch7_preface
@if !flag.c7_preface
  @set c7_preface
  @goto me desk_me
@face me desk
  @pose player sit
  @cam liyangbing near
  @act liyangbing write 3 &
  : 他在给诗集写序。写到“公又疾亟”四个字，笔停在那里。
  @look liyangbing me
  李阳冰: 他把稿子塞给我的时候，说，叔父，你字好，你来写。
  李阳冰: 他从来没夸过我的字。
  @look liyangbing none
  @act liyangbing write 3 &
  : “当时著述，[[十丧其九|c_shisangqijiu]]，今所存者，皆得之他人焉。”
  @if flag.burned
    > 十丧其九。有一箱去了哪儿，我是知道的。
    我: ……有些，是暖了人的。
    : 他看了看我，没有问。他想了想，也没有把这句写进去。
  @else
    > 小满那几箱，往后也还是会散。不是今天。今天它们都在屋里。
  @end
  @if flag.c7_keep
    @look liyangbing me
  李阳冰: 那壶酒。他……尝出来没有？
    ? 没有。他说是好酒。
      @act liyangbing nod 1.2 &
      : 他点了点头。
      李阳冰: 那就好。
      @memo liyangbing c7_shui
    ? 他说您半夜趴在雪里，多不容易。
      @look liyangbing lampb
      : 他没有说话，把脸转到窗子那边去了。
      李阳冰: ……这个人。这个人。
  @end
  @look liyangbing me
  李阳冰: 你姓贾。诗集里要不要提令尊一笔？
  我: 不用。
  李阳冰: 也好。他自己的事，都写在诗里了。
@else
  : 他在抄清稿。每一个“太白”，都写得比别的字慢。
@end
@look liyangbing none
@pose player idle
@cam free

## ch7_cup
@if flag.last_night=='moon'
  @cam rock near
@else
  @cam window near
@end
: 盏子还在那儿。
? 放在原处。
  @set leave_cup7 stay
  @if flag.last_night=='moon'
    @act me pickup 1.6 &
    : 我拿袖子把石头上的雪抹开一圈，把它搁稳了。
  @else
    @hand me window h=1 1800 &
    : 我拿袖子把窗台上的雪抹开一圈，把它搁稳了。
  @end
? 拿去给小满。
  @set leave_cup7 xiaoman
  @fade paper 400
  @player wash_b
  @pose xiaoman idle
  @fade clear 500
  @cam xiaoman~me near
  @hand xiaoman xiaoman+0,.86,.16 LR 900
  @pass cp me xiaoman model=cup
  : 她在围裙上擦干了手才接。
  小满: 我拿它喝水，行不行？
  我: 行。缺口朝外。
? 揣进怀里带走。
  @set leave_cup7 take
  @prop cp at me/R model=cup
  @hand me me/B 1500 &
  @cam me near
  : 凉的。揣了一会儿，还是凉的。
@prop cp off
@road r7_cup
@cam free

## ch7_final
@peel off
@goto me wash_b
@image canmo
@cam xiaoman near
@hand xiaoman wash+-.1,.34,.68,y LR rub=.04 stay &
@fx ink wash+-.1,.33,.7,y .3
@pose xiaoman crouch
: 小满蹲在水边洗砚台。墨化进江里，一缕一缕，走得很慢。
@wait 700
@look xiaoman me
小满: 师父。
@cam xiaoman close
: 她没有哭。眼睛是肿的，已经洗过脸了。
@if !flag.c7_mingzhi
  小满: 师父，要是想给很远的人留句话，写在哪儿丢不了？
  我: ……写在命纸底下。等它坏了，修的人会揭开。
  小满: 嗯。
  : 像是记下了一味药。
  @memo xiaoman c7_mingzhi
  @set c7_mingzhi
@end
@cam xiaoman~me near
小满: 我问过先生，你诗里写了那么多人。写汪伦送你，写岑夫子、丹丘生。
@cam xiaoman near
小满: 怎么没有我师父？
@cam me near
我: 他怎么说？
@cam xiaoman near
小满: 他笑。他说，“别信诗里写的。”
@cam xiaoman side
@look xiaoman none
小满: 收回来的诗，拢共还不到一成。
小满: 余下的，在谁家墙上，在哪个和尚的柜子里，在谁肚子里。
@cam xiaoman near
小满: 我打算一处一处去问。
@cam me~xiaoman mid
? 要走多少年？
  小满: 走不动了，就不走了。
? 路上不太平。
  小满: 哪年太平过。
@cam xiaoman near
@look xiaoman me
小满: 师父，我算过。两个人问，能快一半。
@cam xiaoman side hold
@look xiaoman wash+-.1,.33,.7,y
小满: ……我就是说说。
@cam me near
> 我修了十年别人剩下的东西。每回都晚到一千年。
> 这一回，我来得及。哪几首会丢，天底下只有我知道。
@cam rock wide
: 纸边从江对岸涌过来了，很轻，不催人。墨团走到白色的边上，坐下来。
? 接过砚台，留下来。
  @set final stay
  @road r7_stay
  -> ch7_stay
? 跟墨团走，回去。
  @set final return
  @road r7_return
  -> ch7_return
? 再站一会儿。
  : 她没有催。江水从她脚边过去，带着一点墨色。
  @peel on
  @cam free

## ch7_stay
@cam xiaoman~me near
@pass ys xiaoman me model=inkstone
@cam me~xiaoman near
我: 砚台给我。你洗得不干净。
@look xiaoman me/R
小满: ……哪儿不干净？
@goto me wash+.95,0,.1 face=wash+.6,0,.8
@goto me wash+.95,0,.1 now face=wash+.6,0,.8
@pose me crouch
@prop ys to wash+.6,.27,.72,y 300 arc=.02
@hand me wash+.6,.33,.7,y LR rub=.05 stay &
@cam me~xiaoman mid
@wait 700
我: 池子边上。宿墨不去掉，过几天就臭。
@fx drip wash+.5,.3,.72,y .5
@cam me hands
: 水真冷。
@cam xiaoman~me near
@look xiaoman me
小满: 师父，你那边，没有人等你吗？
? 有一盏灯，忘了关。
  小满: 那怎么办？
  @hand me none
  @look me xiaoman
  我: 会有人替我关的。
? 有几个。我想想怎么跟他们说。
  小满: 那么远，怎么说？
  @hand me none
  @look me xiaoman
  我: 我刚教过你。
@hand me none
@goto cat wash+1.5,0,.7 &
@wait 900
@goto cat wash+.6,.27,.72,y now face=wash+-1,0,.8
@fx ink wash+.5,.3,.72,y .3
@cam me~xiaoman mid
: 墨团在白纸边上坐了一会儿，站起来，走回来，从砚台里踩了过去。
@act xiaoman startle 1.2 &
小满|laugh: 哎呀！刚洗的！
: 纸边停在江心，没有再往前。过了一阵，慢慢退回去了。
@prop ys off
@pose me idle
@chapter ch8

## ch7_return
@cam xiaoman~me near
我: 小满，我得回去。
@hand xiaoman none
@pose xiaoman idle
@look xiaoman me
小满: 我知道。
? 有样东西在等人修。我不揭开它，就什么都没有了。
  小满: 那你快去。纸不等人。
? 你一个人，行不行？
  小满|smile: 师父，我一个人行了二十年了。
小满: 还没写好。写好了，我想办法给你。
小满: 我不送了。送人的诗我抄得太多，没一首管用。
@look xiaoman none
@goto xiaoman wash+-.4,0,-2.6 speed=1.2
@face xiaoman me
@act xiaoman wave 1.6 &
: 她走出去几步，又回过头来，很大声地说：
小满: 师父！{word}字，我一天也没写错过！
@if flag.c7_lun
  @cam me near
  @act me startle .8
  @sfx tap
  @act me startle .8 &
  @sfx tap
  : 我在纸边上站住，跺了两脚。雪厚，没有多大声音。
  > 听见了就行。
@end
@fade paper 1600
: 白色漫过矶石，漫过雪上的脚印，漫到我脚边。
@if flag.one_more_day && flag.silence=='mediated' && !flag.burned
  -> ch7_to_banquet
@end
@chapter ch8

// ───────── 九、月下长桌（隐藏） ─────────

## ch7_to_banquet
@set banquet
@panel dream
@warp player banq_me
@time night
@fade clear 1600

## ch7_banquet
@if flag.gongyue
  : 杯子里的月亮，一个也没少。
@else
  -> ch7_table
@end

## ch7_table
@warp player banq_seat
@pose player sit
@cam table far cut
@plate c7_table
: 白纸没有把我送回去。
: 白纸中间有一张长桌，桌上全是月光。没有江，没有屋子，没有年份。
> 这一段，哪本书上都没有。
@cam table wide
: 桌边坐满了人。年纪都对不上，人一个不少。
@look hezhizhang me
贺知章: 来了来了！就等你，酒都不好意思倒！
@look hezhizhang none
@look dufu me
杜甫: 贾兄，坐这边。这张凳子不晃，我试过了。
@look dufu xiaoman
@look xiaoman me
小满: 灯钱算我的。今晚一共点了……算了，数不清，都是师父一路捡来的。
: 她十岁，脚够不着地。
@cam table duo
: 桌子那一头，两个人并排坐着，中间隔了一只杯子。谁也没有看谁。
王维: 那晚的笛子，第三段快了半拍。
李白: 听出来了。你的琴等了我。
@if flag.ww_friend=='friend'
  李白: 你托贾兄带话，说我吹得太快。
  @cam table duo
  王维: 我说的是第三段。
  @look libai me
  @look wangwei me
  @wait 500
  : 两个人一起转过头来看我。
  @look libai none
  @look wangwei none
@end
@look dufu none
@look xiaoman none
@look hezhizhang wangwei
@cam hezhizhang near
贺知章|surprise: 你们两个认得？
@cam table duo
@look libai hezhizhang
李白: 不认得。
@look wangwei hezhizhang
王维: 今日初见。
@look libai wangwei
@cam libai near
李白|laugh: 你先！
@look wangwei libai
@cam wangwei near
王维|smile: ……年长者先。
@cam table duo
李白: 我们俩同岁！
@look wangwei hezhizhang
王维: 所以我说了，等于没说。
@look wangwei none
@look hezhizhang none
@look dufu libai
@cam table two
杜甫: 太白兄。
@look libai dufu
@prop dj at dufu/R model=cup
@hand dufu dufu+.02,.66,.4 R stay 900 &
@cam dufu near
: 杜甫手里的酒太满，不敢动。
@cam libai near
李白|serious: 石门那回，我——
@cam dufu near
杜甫: 我知道。
@cam table two
李白|serious: 你知道什么？
杜甫: 背挺得那么直。
@cam libai near
李白|laugh: ……瘦了，你。
@cam dufu close
杜甫: 是。
@cam table two
李白|smile: 又是写诗写的。
杜甫|laugh: ……是。
@if flag.c7_reply
  杜甫: 信我收到了。走了三年。上头写着，不急。
@end
@cam libai near
李白: 坐过来。坐近点。说好的，一樽酒，细论文。
@look dufu hezhizhang
@look hezhizhang xiaoman
@cam table wide
贺知章: 今晚谁会账？老夫出来得急……
@look xiaoman hezhizhang
小满: 您又没带钱！
@look libai xiaoman
@look hezhizhang none
@look dufu none
@cam table wen
: 一桌人都笑了。连王维也低了一下头。
? 这是真的吗？
  李白: 贾兄，你又来了。三十七年，见面还是这一句。
  王维: 纸上没有写不是。
? （倒满自己的杯子）
  @prop wj at me/L model=wjug
  @hand me me/R L 1600
  @prop wj off
  杜甫: 慢些喝。今晚长。
? （数一数，人齐了没有）
  : 一个，两个，三个。都在。连猫也在，占了一张凳子。
: 月光铺在桌上，每只杯子里都有一个。
@prop dj off
@hand dufu none
@look libai none
@hand dufu dufu/B 700
@prop nb at dufu/L model=benzi
@hand dufu dufu/H 1100 &
@cam table du
: 杜甫摸出本子，舔了舔笔。
@cam dufu near
杜甫: ……又是白来的？
@cam table two
李白|smile: 白来的。
@hand dufu dufu+0,.1,.5 L stay 700
@prop nb to dufu+0,.02,.55 260 arc=.02
: 他把本子垫在了那条晃的桌腿底下。
@quote 王维: 那晚的笛子，第三段快了半拍。
@quote 李白: 听出来了。你的琴等了我。
@set gongyue
@road r7_banquet
@novel 白纸中间有一张长桌，坐满了人，年纪都对不上。李白和王维并排坐着，说了两句话，一共十几个字，都是关于一支笛子的。杜甫分菜，贺监没带钱，小满的脚够不着地。我想把谁坐在哪儿记下来，杜甫把本子拿去垫桌腿了。所以这一段没有凭据。
@chapter ch8

// 上手：第三章在摩诘门前溪里捡的那块石头（scenes/_caishi_touch.js 里开头）
## ch7_shi
@goto me bedside
@cam libai~me near
@prop qs at me/R model=pebble_ring
@hand me libai/L R 1600 &
@hand libai libai+.06,.62,.4 L 2600 &
@wait 700
@prop qs to libai/L 300 arc=.02
: 我从袖子里摸出一块石头，搁在他手心里。
李白: 哪儿捡的？
我: 摩诘门前的溪里。
@hand libai libai/L R 3200 &
@look libai libai/L
@cam libai near
: 他把石头翻过来，又翻过去。白的那一圈，拿拇指走了一遍。
李白: 圆的。
@wait 500
@look libai me
李白|smile: 归我了。
我: 那是我捡的。
李白: 我拿它压纸。他那个人，压得住。
@set c7_shi
@bond libai 1
@look libai none
@prop qs off
@cam desk near
: 石头搁在案上。风从门缝进来，稿子一张也没动。
@cam free
