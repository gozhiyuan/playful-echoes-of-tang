// 讲解版与预告的文案。say/fact 有音频（tools/audio/explain.py 读这里生成），改了字要重跑。
// groups: l=诗句序号；gloss=[词, 中文释义, 英文释义]；say=[中文旁白, 英文旁白]
// trailer.cuts=[[片内时刻, 秒, 朗诵句序号?], …]；hook 用一句话把人留下
export default {
  c1_lushan: {
    hook: ['一座山在冒紫烟。一条河从天上掉下来。二十五岁的李白站在山下，说：三千尺。他没有量过。', 'A mountain is smoking violet. A river is falling out of the sky. Li Bai is about twenty-five, standing at the foot of it, and he says: three thousand feet. He never measured it.'],
    groups: [
      { l: [0], gloss: [['香炉', '香炉峰。峰顶尖圆，常年有云气', 'Censer Peak, a summit wrapped in cloud'], ['生', '不是“有”烟，是烟长了出来', 'to grow, to be born'], ['紫烟', '日光穿过水汽，颜色发紫', 'violet haze: sunlight through mist']], say: ['香炉峰，因为像一只香炉。太阳一照，水汽发紫。别人写山上有雾，他写的是：香炉，点着了。', 'The peak is named after an incense burner. The sun touches the mist, and the mist turns violet. Others would say there was fog. He says someone lit the burner.'] },
      { l: [1], gloss: [['遥看', '离得很远地看', 'seen from far away'], ['挂', '竖着挂起来，像一匹布', 'hung, like a length of cloth'], ['前川', '山前的河', 'the river in front']], say: ['关键是这个“挂”字。那么大的水，那么响，远远看去，竟然是静止的。像谁把一匹白布，挂在了山上。', 'The word to notice is hung. All that water, all that noise; and from far away it does not move. It is a bolt of white silk that somebody hung on a mountain.'] },
      { l: [2], gloss: [['飞流', '水不是流，是飞', 'the current flies'], ['直下', '不转弯，一口气到底', 'straight down, no turning'], ['三千尺', '虚数，不是测量结果', 'a figure of speech, not a survey']], say: ['走近了，水忽然活过来。“飞”，“直”，“下”，一个字比一个字快。三千尺，差不多一千米。没有哪条瀑布有这么高。但你站在下面，会信的。', 'Step closer, and it comes alive. Flying. Straight. Down. Every word is faster than the last. Three thousand feet is a wild exaggeration. Stand underneath it, though, and you would believe him.'] },
      { l: [3], src: [32.5, 41], gloss: [['疑是', '怀疑是，明知不是', 'I suspect, knowing better'], ['银河', '夜里横过天空的星河', 'the River of Stars, the Milky Way'], ['九天', '传说天有九重，这是最高一重', 'the ninth and highest heaven']], say: ['最好的是“疑”字。他知道那不是银河。他只是愣了一下，然后把那一下，写了下来。', 'The best word is the first: I suspect. He knows it is not the Milky Way. For one second he was not sure, and he wrote down that second.'] }],
    fact: ['这首诗原本有两首，这是第二首。写作年份有争议，通常认为，是他二十五岁前后离开四川，第一次上庐山的时候。', 'There are two poems under this title; this is the second. Scholars argue about the date. Most place it around the year 725, when Li Bai had just left home and was seeing Mount Lu for the first time.'],
    lie: ['在我们的故事里，银河那一句，是夜里躺在石头上看见的。这是我们编的。', 'In our story he sees the River of Stars at night, lying on a rock. That part, we made up.'],
    trailer: { hook: ['一条河，从天上掉了下来', 'A river fell out of the sky'], cuts: [[9.6, 2.6], [14.6, 2.6], [18.4, 3.2, 2], [28.9, 1.8], [33.2, 3], [36.6, 4.4, 3]], bed: 26.4 },
  },
  c2_yuexia: {
    hook: ['一个人喝酒，摆了两只杯子。没有人来。于是他抬起头，请了月亮。', 'A man sits down to drink alone, and puts out two cups. Nobody comes. So he looks up, and invites the moon.'],
    groups: [
      { l: [0, 1], gloss: [['一壶', '酒是有的', 'wine: one jar'], ['独酌', '自己倒，自己喝', 'to pour for oneself'], ['相亲', '亲近的人', 'someone close']], say: ['有花，有酒。什么都齐了，就差一个人。', 'Flowers, wine. Everything is ready, except company.'] },
      { l: [2, 3], gloss: [['邀', '郑重地请', 'to invite, formally'], ['影', '自己的影子', 'one’s own shadow'], ['三人', '他，月亮，影子', 'himself, the moon, his shadow']], say: ['他数了数：我，月亮，还有我的影子。三个人，热闹了。其实还是一个。', 'He counts: me, the moon, and my shadow. Three. A party. It is still one person.'] },
      { l: [4, 5], gloss: [['既', '本来就', 'after all'], ['解', '懂得', 'to understand'], ['徒', '白白地，只会', 'merely, in vain']], say: ['可是这两位客人不太行。月亮不会喝酒，影子只会学他。', 'As guests, these two are not much use. The moon does not drink, and the shadow only copies him.'] },
      { l: [6, 7], gloss: [['暂', '暂时，先这样', 'for now'], ['将', '和，带着', 'together with'], ['及春', '趁着春天还在', 'while spring lasts']], say: ['算了，先凑合。春天不等人。', 'Never mind. They will do for now. Spring does not wait.'] },
      { l: [8, 9], gloss: [['徘徊', '来回地走，舍不得走', 'to linger, to sway'], ['零乱', '散乱，跟不上了', 'scattered, in pieces']], say: ['他唱歌，月亮跟着晃。他跳舞，影子碎了一地。你看，晃的是谁？', 'He sings, and the moon sways. He dances, and his shadow falls to pieces. Who do you think is really swaying?'] },
      { l: [10, 11], gloss: [['交欢', '一起高兴', 'to share joy'], ['分散', '各走各的', 'to part']], say: ['醒着的时候大家都在。醉了，就各自回家。他很清楚。', 'Awake, they are all friends. Drunk, everyone goes home. He knows that perfectly well.'] },
      { l: [12, 13], gloss: [['无情', '超出人情，不是冷漠', 'beyond human feeling, not cold'], ['期', '约定', 'to make an appointment'], ['云汉', '银河', 'the River of Stars']], say: ['所以他跟月亮约好了，下次，在银河边上见。这大概是唐朝最远的一次约会。', 'So he makes a date with the moon: next time, on the banks of the Milky Way. Probably the most distant appointment in the whole Tang dynasty.'] }],
    fact: ['这一组诗共四首，这是第一首。一般认为，写在他做翰林供奉、渐渐被冷落的那段日子。人在皇宫边上，身边没有一个可以说话的人。', 'This is the first of four. It is usually dated to his time at court, when the emperor’s favour was cooling. He was living beside the palace, with nobody to talk to.'],
    lie: ['他写“独酌无相亲”。在我们的故事里，那天晚上，对面坐着一个人。', 'He wrote: no friend at hand. In our story, somebody was sitting across the table that night.'],
    trailer: { hook: ['一个人喝酒，为什么摆两只杯子？', 'One man drinking. Why two cups?'], cuts: [[3, 2.6], [13.2, 3, 2], [18.4, 2.8, 3], [39.2, 3], [43.2, 3.4, 9], [58.6, 3.4]], bed: 36 },
  },
  c3_luzhai: {
    hook: ['二十个字。没有人，有声音。没有太阳，有光。', 'Twenty syllables. There is nobody, but there is a voice. There is no sun, but there is light.'],
    groups: [
      { l: [0], gloss: [['空山', '不是没有东西，是静', 'an empty, quiet hill'], ['不见', '没看见，不等于没有', 'not seen, which is not “not there”']], say: ['先说清楚：山是空的，看不见人。注意，是看不见。他没有说没有。', 'First: the hill is empty, and nobody is in sight. In sight. He does not say there is nobody.'] },
      { l: [1], gloss: [['但', '只', 'only'], ['响', '回声，余音', 'an echo']], say: ['果然，有人在说话。听不清说什么，也不知道在哪儿。有了这一点声音，山反而更静了。', 'Sure enough, someone is talking. You cannot tell what they say, or where they are. And that small sound makes the hill quieter still.'] },
      { l: [2], gloss: [['返景', '落日返照的光。景，同“影”', 'the returning light of sunset'], ['深林', '白天照不进去的地方', 'where daylight never reaches']], say: ['傍晚，太阳落得很低。一束斜光，从树缝里钻进来。大白天进不来的光，这时候进来了。', 'Evening. The sun is very low, and one slanting beam slips in between the trees. The light that could not get in at noon gets in now.'] },
      { l: [3], gloss: [['复', '又，再一次', 'again'], ['青苔', '长在没人走的地方', 'moss, which grows where nobody walks'], ['上', '落在上面', 'upon']], say: ['它没有照见什么要紧的东西。只是照在一块青苔上。照了一会儿，走了。就这样，写完了。', 'It does not light up anything important. It rests on a patch of moss, for a little while, and then it goes. That is all. That is the poem.'] }],
    fact: ['鹿柴，是王维辋川别业的一处地方，“柴”读作寨，栅栏的意思。他和好友裴迪，一人二十首，写遍了这片山谷，合成一本《辋川集》。', 'Deer Enclosure was a spot on Wang Wei’s estate at Wangchuan. He and his friend Pei Di wrote twenty poems each about that valley, and gathered them into one small book.'],
    lie: ['在我们的故事里，山里其实有好几个人，正在为一头鹿往哪边跑了吵架。', 'In our story there are several people in those hills, arguing about which way a deer went.'],
    trailer: { hook: ['没有人。你听。', 'Nobody here. Listen.'], cuts: [[6.5, 3, 0], [17, 3.2, 1], [25, 3], [28.4, 3.4, 2], [36, 3.4, 3], [42, 2.4]], bed: 23.4 },
  },
  c4_jiangjinjiu: {
    hook: ['这是中国诗里最响的一场酒局。主人说：没钱了。客人说：把你的马卖了。', 'This is the loudest drinking party in Chinese poetry. The host says: we are out of money. The guest says: sell your horse.'],
    groups: [
      { l: [0, 1], gloss: [['君不见', '“你没看见吗”，开口就喊', 'Can’t you see?! A shout'], ['天上来', '黄河从天上来', 'down from heaven'], ['不复回', '一去不回', 'never to return']], say: ['一开口，先扔出一条黄河。从天上来，到海里去，不回头。', 'He opens by throwing a whole river at you. Down from heaven, out to sea, and never back.'] },
      { l: [2, 3], gloss: [['高堂', '高大的厅堂', 'a high hall'], ['青丝', '黑头发', 'black silk: young hair'], ['暮', '傍晚', 'by nightfall']], say: ['接着是一面镜子。早上头发还是黑的，晚上白了。河是一去不回，人也是。', 'Then a mirror. Black hair in the morning, white by night. The river does not come back. Neither do we.'] },
      { l: [4, 5, 6, 7], gloss: [['得意', '高兴的时候', 'when things go well'], ['金樽', '酒杯', 'a golden cup'], ['必有用', '一定有用处。这时他正失业', 'must have a use. He was unemployed'], ['还复来', '花出去还会回来', 'will come back again']], say: ['“天生我材必有用”，说这话的时候，他刚丢了工作。“千金散尽还复来”，后来也没怎么回来。', 'Heaven made me, so I must have some use. He had just lost his job. A thousand in gold will all come back. Mostly, it did not.'] },
      { l: [8, 9, 10, 11], gloss: [['会须', '正应当', 'we really must'], ['岑夫子，丹丘生', '岑勋、元丹丘，在座的两位朋友', 'Cen Xun and Yuan Danqiu, his two friends'], ['将', '读“枪”，请', 'please, pray']], say: ['酒桌上另外两位，有名有姓：岑勋，元丹丘。杯子，不许停。', 'The other two at the table are real, and we know their names: Cen Xun and Yuan Danqiu. The cups are not allowed to stop.'] },
      { l: [12, 13, 14, 15, 16, 17], gloss: [['钟鼓馔玉', '富贵人家的音乐和饭菜', 'bells, drums, fine food: a rich life'], ['寂寞', '被冷落，被忘记', 'lonely, forgotten']], say: ['唱着唱着，说了真话。圣贤都寂寞。能留下名字的，只有喝酒的人。这话不对。但是你听听那个口气。', 'Halfway through the song the truth slips out. The wise are all lonely, and only drinkers are remembered. It is not true. But listen to how he says it.'] },
      { l: [18, 19, 20, 21], gloss: [['陈王', '曹植，写《洛神赋》的那位', 'Cao Zhi, prince and poet'], ['斗酒十千', '一斗酒值一万钱', 'ten thousand coins a cask'], ['径须', '只管', 'just go ahead']], say: ['他搬出曹植来压人：人家喝的，一斗一万。你怎么好意思说没钱？别忘了，请客的是主人，不是他。', 'He brings up a famous prince who drank wine at ten thousand coins a cask. How can you say you are short of money? Remember, he is the guest.'] },
      { l: [22, 23, 24], gloss: [['五花马', '名贵的马', 'a dappled thoroughbred'], ['将出', '拿出去', 'take it out'], ['销', '消掉', 'to melt away']], say: ['马，拿去。皮衣，拿去。都换成酒。写到最后一个字，才知道他为什么要喝：愁。万古的愁。', 'Take the horse. Take the fur coat. Trade them for wine. Only at the very last word do we learn why he is drinking. Sorrow. Ten thousand years of it.'] }],
    fact: ['这首诗的写作年份说法不一，有人说在天宝初年，有人说晚到天宝十一载。岑勋和元丹丘，史书里都确有其人。', 'The date is disputed: perhaps soon after he left the capital in 744, perhaps as late as 752. Both friends at the table were real people.'],
    lie: ['在我们的故事里，那件千金裘，是一件羽绒服。', 'In our story, the thousand-gold fur coat is a down jacket.'],
    trailer: { hook: ['没钱了。那就卖马。', 'Out of money? Sell the horse.'], cuts: [[5.4, 3.2, 0], [20, 2.4], [32.4, 3, 6], [47.6, 2.2, 10], [51, 2.2, 11], [92.6, 2.6, 22], [102.6, 4.6]], bed: 83.6 },
  },
  c5_chunwang: {
    hook: ['春天来了，长安城里草长得很好。因为没有人了。', 'Spring has come to the capital, and the grass is growing beautifully. That is because the people are gone.'],
    groups: [
      { l: [0, 1], gloss: [['国', '国都，长安', 'the capital; the state'], ['破', '被攻破', 'broken, fallen'], ['草木深', '草长得很深，说明没人', 'deep grass: no one left to walk on it']], say: ['国破了，山河没有破。春天照样来。“深”字最轻，也最狠：街上的草长深了，就是说，人没有了。', 'The state is broken; the hills are not. Spring turns up on schedule. The quietest word is the cruellest one. The grass is deep, because nobody is left to walk on it.'] },
      { l: [2, 3], gloss: [['感时', '为时局难过', 'moved by the times'], ['溅', '泪珠迸出来', 'to splash'], ['恨别', '怨恨离别', 'hating the separation']], say: ['花本来是好看的，鸟叫本来是好听的。这一年不行。看见花，会哭；听见鸟，会吓一跳。', 'Flowers are supposed to be lovely, and so is birdsong. Not this year. He sees a flower and weeps. He hears a bird and flinches.'] },
      { l: [4, 5], gloss: [['烽火', '战事', 'beacon fires: war'], ['连三月', '一连几个月', 'three months on end'], ['抵', '值得上', 'to be worth']], say: ['仗打了几个月，家里没有消息。他的妻子和孩子在几百里外，不知道是死是活。一封信值一万两金子，不是夸张，是真想拿来换。', 'The war has gone on for months, and there is no word from home. His wife and children are far away; alive or dead, he cannot tell. A letter is worth ten thousand in gold. He is not exaggerating. He would pay it.'] },
      { l: [6, 7], gloss: [['白头', '白头发', 'white hair'], ['搔', '抓。发愁时的动作', 'to scratch, worrying'], ['簪', '别头发的簪子', 'the pin that holds the hair']], say: ['前面是国家，是战争。最后，他只写了自己的头发。愁得直抓，越抓越少，簪子都要别不住了。那年他四十六岁。', 'First the state, then the war. At the end, only his own hair. He scratches his head with worry until there is hardly enough left to hold a pin. He was in his mid forties.'] }],
    fact: ['公元七五七年三月，长安被安史叛军占着，杜甫困在城里。四月，他从金光门逃了出去，去凤翔找皇帝。', 'It was the spring of 757. Rebels held the capital, and Du Fu was trapped inside it. A month or so later he slipped out through a western gate, and walked to find his emperor.'],
    lie: ['每一集的最后，我们都会承认，哪里是编的。这一首没有。他的诗，一个字都不骗人。', 'We end every one of these by admitting what we made up. Not this time. He never lied in a single word.'],
    trailer: { hook: ['长安的草，为什么长得这么深？', 'Why is the grass so deep in Chang’an?'], cuts: [[8, 3, 0], [14.6, 2.6], [20, 2.8, 2], [31.8, 2.8], [38, 3.2, 5], [50, 3.6, 7]], bed: 25 },
  },
  c6_baidi: {
    hook: ['五十九岁，流放路上，走到一半，有人追上来说：你被赦免了。你会怎么回家？', 'You are fifty-nine, and on your way into exile. Halfway there, someone catches up with you. You are pardoned. How fast do you go home?'],
    groups: [
      { l: [0], gloss: [['朝', '早晨', 'at dawn'], ['辞', '告别', 'to take leave of'], ['彩云间', '白帝城地势高，像在云里', 'among bright clouds: the town stands high']], say: ['早上出发，回头一看，白帝城在彩色的云里。昨天来的时候，大概不是这个颜色。', 'He leaves at dawn and looks back. The town is up among coloured clouds. I doubt they were that colour when he arrived.'] },
      { l: [1], gloss: [['江陵', '今湖北荆州', 'Jiangling, far downstream'], ['千里', '一千来里', 'about a thousand li'], ['还', '读“环”，回去', 'to return']], say: ['一千里，一天。古书上说，夏天水急的时候，真有这么快。但重要的不是快，是“还”。他可以回去了。', 'A thousand li in a day. Old books say that in high summer water it could be done. But speed is not the point. The point is the last word: return. He is allowed to go back.'] },
      { l: [2], gloss: [['猿声', '三峡的猿叫，向来是悲的', 'gibbons, proverbially mournful'], ['啼不住', '叫个不停', 'crying without end']], say: ['三峡的猿声，从来都是写来让人哭的。这一次，他没有哭。一声还没有落下，船已经过去了。', 'The gibbons of the gorges had always been there to make travellers weep. Not this traveller. Before one cry fades, the boat has gone by.'] },
      { l: [3], gloss: [['轻舟', '船轻，是因为人轻', 'a light boat; a light heart'], ['已', '已经，不知不觉', 'already'], ['万重山', '一层又一层的山', 'ten thousand ranges']], say: ['船还是那条船。轻的，是人。“已”字最快：你刚想说山真多啊，山，已经过完了。', 'It is the same boat. What has become lighter is the man in it. And the quickest word is already. You open your mouth to say how many mountains there are, and they are behind you.'] }],
    fact: ['公元七五九年春天，李白因为卷进永王的案子，被判流放夜郎。走到白帝城，遇到大赦，掉头东归。', 'In the spring of 759 Li Bai was being sent to Yelang, in the far southwest, for having joined the wrong prince in a civil war. At Baidi, a general amnesty reached him, and he turned round.'],
    lie: ['在我们的故事里，路上不止一天，而且他晕船。但他说，我心里，只走了一天。', 'In our story it takes longer than a day, and he is seasick. In my heart, he says, it was only one.'],
    trailer: { hook: ['流放到一半，忽然自由了', 'Halfway into exile, suddenly free'], cuts: [[5.2, 3, 0], [10, 2.8, 1], [15, 2.6], [20.8, 3.2, 3], [26.2, 3.8], [33, 2.8]], bed: 16.4 },
  },
  c7_wenyue: {
    hook: ['一千两百多年前，有人停下酒杯，问了月亮一个问题。你今天晚上，也可以问。', 'More than twelve hundred years ago, a man put down his cup, and asked the moon a question. You could ask it tonight.'],
    groups: [
      { l: [0, 1], gloss: [['几时', '什么时候', 'since when'], ['停杯', '放下酒杯', 'to set down the cup'], ['一问之', '问它一问', 'just ask it']], say: ['月亮，是从什么时候开始有的？他为了这个，停下了酒。对他来说，这很严重。', 'How long has there been a moon? To ask this, he stops drinking. For him, that is serious.'] },
      { l: [2, 3], gloss: [['攀', '够，爬上去', 'to climb, to reach'], ['却', '反而', 'and yet']], say: ['人够不着月亮。可是你走到哪儿，它跟到哪儿。每个小孩都发现过这件事。', 'You cannot reach it. Yet wherever you walk, it comes along. Every child has discovered this.'] },
      { l: [4, 5, 6, 7], gloss: [['飞镜', '飞起来的镜子', 'a flying mirror'], ['丹阙', '朱红的宫门', 'vermilion palace gates'], ['绿烟', '遮月的云雾', 'the mist that veils it'], ['没', '读“末”，消失', 'to vanish']], say: ['它像一面飞起来的镜子，照着宫门。晚上从海里来，早上到云里去。没有人看见它，是怎么走的。', 'It is a mirror that learned to fly. At night it comes out of the sea, at dawn it goes into the clouds, and nobody ever sees it leave.'] },
      { l: [8, 9], gloss: [['捣药', '传说月中白兔捣药', 'the hare on the moon, pounding herbs'], ['孤栖', '一个人住', 'to live alone']], say: ['月亮上，兔子年年加班，嫦娥没有邻居。他问的是：她跟谁做伴？', 'Up there the hare works overtime every season, and the goddess has no neighbours. He asks: who keeps her company?'] },
      { l: [10, 11], gloss: [['古时月', '从前的月亮', 'the moon of long ago'], ['曾经', '早就', 'once, already']], say: ['全诗最要紧的两句。我们看不见从前的月亮。可是今晚这一个，照过从前的人。', 'These two lines are the heart of it. We will never see the moon of long ago. But the one up there tonight has shone on them.'] },
      { l: [12, 13], gloss: [['若流水', '像流水一样，一批又一批', 'like running water'], ['皆如此', '都是这样', 'all the same']], say: ['人像水一样流过去。抬头看的那一下，是一样的。', 'People go by like water. That moment of looking up is always the same.'] },
      { l: [14, 15], gloss: [['当', '在……的时候', 'whenever'], ['长照', '一直照着', 'to shine for long'], ['金樽', '酒杯', 'the golden cup']], say: ['问了一整首，月亮没有回答。他也不要答案了。他只要一样东西：喝酒的时候，杯子里有月光。', 'A whole poem of questions, and the moon has not answered. He no longer minds. He asks for one thing only: moonlight in the cup, whenever there is wine and a song.'] }],
    fact: ['题目下面有李白自己写的一行小字：故人贾淳令予问之。意思是，老朋友贾淳让我问的。贾淳是谁，没有人知道。', 'Under the title Li Bai left a note: my old friend Jia Chun told me to ask. Who Jia Chun was, nobody knows.'],
    lie: ['所以，这个问题不是李白想出来的。是一个没有留下别的痕迹的人。', 'So the question was not Li Bai’s. It came from someone who left no other trace at all.'],
    trailer: { hook: ['今晚的月亮，照过李白', 'Tonight’s moon once shone on Li Bai'], cuts: [[14, 3, 1], [28.4, 2.6], [38.4, 2.8], [63, 3.2, 10], [68, 3.4, 11], [83.4, 4.6]], bed: 81.6 },
  },
};
