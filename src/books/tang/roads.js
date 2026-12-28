// 路：路id → {ch, text 走过时卷末写的一行, hint 没走过时留的淡墨（不剧透，只留个影子）, hidden 隐藏, again 第二遍才有}
// 剧情里 `@road 路id` 记下；条件 `road.路id`。
export default {
  c6_tree_hill: { ch: 'ch6', text: '半坡上种了一棵黄葛。他在底下歇过脸。', hint: '半坡上有块空地，风总在那儿停一停。' },
  c6_tree_pier: { ch: 'ch6', text: '码头边种了一棵黄葛。它后来做了橹，没有断过。', hint: '码头边那块没铺板的泥，一直空着。' },
  c6_wine_tea: { ch: 'ch6', text: '酒埋在茶棚后头，当天就叫人刨走了，留了张条子。', hint: '有个过路的客人，鼻子很灵。' },
  c6_wine_tree: { ch: 'ch6', text: '酒埋在半坡上，等了三十四年。', hint: '有些酒要埋得离江远，离人也远。' },
  c6_wine_beach: { ch: 'ch6', text: '酒埋在江滩上。江把它领走了，走得很慢。', hint: '沙地好挖。江也这么觉得。' },
  c6_word: { ch: 'ch6', text: '在水边的石头上刻了一个字。', hint: '水边有块光石头。石匠有把凿子。' },
  c6_match: { ch: 'ch6', text: '冲一个撑船的喊了一嗓子：柱子要倒了。', hint: '三根橹，都断在同一个码头。' },
  c6_swim: { ch: 'ch6', text: '老艄公说了为什么要坐中间。', hint: '老艄公有件事不肯说。他年轻的时候嘴没这么紧。' },
  c6_dufu: { ch: 'ch6', text: '子美的话，带到了。', hint: '袖子里有句话，走了十四年，还没到地方。' },
  c6_empty: { ch: 'ch6', text: '两只手来，两只手走，什么也没留。', hint: '也可以什么都不留。' },
  c6_song: { ch: 'ch6', hidden: true, text: '在茶棚坐了一个时辰，什么也没听见。', hint: '有的声音，你一开口就没了。' },
  c6_third: { ch: 'ch6', hidden: true, text: '城头底下还有第三层。看了一眼，盖上了。', hint: '同一个地方揭得太勤，绢会起毛。' },
  c6_early: { ch: 'ch6', hidden: true, again: true, text: '早到了几个时辰，听见他在练怎么介绍自己。', hint: '既然知道雾里要来船，何必等雾。' },
  c6_god: { ch: 'ch6', hidden: true, again: true, text: '有人把你当成了河神，供了三十四年的饭。', hint: '有些事他还没告诉你，你已经知道了。' },
  c6_leaf: { ch: 'ch6', hidden: true, text: '早上放的竹叶船，夜里在下游捡着了。它走了三十四年。', hint: '江滩上有竹子。小孩子见了，都会折点什么。' },
  c6_shui: { ch: 'ch6', hidden: true, text: '夜里舀了一碗江水给他。他尝出来是哪儿的。', hint: '火边上有人等着说话。不过，江也在等。' },
};
