// 他记得：记忆id → {who, short 提示条上的几个字, line 他会怎么说, letter 写进给你的信里的一句}
// 剧情里 `@memo 人 记忆id` 记下，条件里用 `memo.记忆id`。存档：state.memos 是一个数组。
// letter(who, state) 把触发过的记忆拼成一页信（120–250 字）。信是有起伏的：称呼 → 雾里那句 → 中间两三件事 → 认没认 → 收尾。
const memos = {
  // ── 雾里那一句（必有其一）
  c6_fog_jiangling: { who: 'libai', short: '江陵。一千二百里。', line: '有个人告诉过我还有多少里。就那一回。', letter: '二十五岁那年，雾里有人告诉我：江陵，一千二百里。往后三十多年，我到哪儿都想再问他一声，还有多少里。' },
  c6_fog_huilai: { who: 'libai', short: '是你会回来的地方。', line: '他说我会回来。我气了好几年。', letter: '二十五岁那年，雾里有人说，前头是你会回来的地方。我气了好几年。后来在牢里想起这句，就不气了，天天拿出来看。' },
  c6_fog_zhongjian: { who: 'libai', short: '水急。坐中间。', line: '他叫我坐中间。我偏不。', letter: '二十五岁那年，雾里有人叫我坐中间。我不听，坐了三十四年船头，湿了三十四年。那天坐到中间，才晓得两边都有山。' },
  c6_fog_tianxia: { who: 'libai', short: '天下。', line: '他说前头是天下。我就去了。', letter: '二十五岁那年，雾里有人说，前头是天下。说得那么轻巧，我就去了。他没讲路有多远。讲了，我大概也去。' },
  c6_fog_silent: { who: 'libai', short: '你没有出声。', line: '没人应我。可我听见有人喘气。', letter: '二十五岁那年，我朝雾里问路，没人应，只听见有个人在喘气。往后遇上难处，我就想，这便是他不肯说的那一样。倒像有人陪着。' },
  c6_fog_name: { who: 'libai', short: '你喊了他的名字。', line: '那时候天底下没人认得我。他认得。', letter: '二十五岁那年，天底下没有人认得我，雾里有个人喊：李白。我后来写不下去的时候，就想想那一声，总不能叫他喊错了人。' },
  c6_fog_huangniu: { who: 'libai', short: '下回上水，别看它。', line: '他叫我别看那头黄牛。我笑了一路。', letter: '二十五岁那年，雾里有人嘱咐我，下回上水，别看那块黄牛石。我笑了一路。三十三年后我闭着眼过了它三天，心里说，听你的。' },
  // ── 白帝城的事
  c6_pardon: { who: 'libai', short: '你念得很慢', line: '赦书四十几遍，就你念的那遍不一样。', letter: '赦书是你念的，念一句，停一停。旁人念，我听见的是字；你停的那会儿，我才听见自己没事了。' },
  c6_shade: { who: 'libai', short: '树底下，他没有笑', line: '那棵春天落叶的树底下，我歇了一会儿脸。', letter: '那棵春天落叶的树，底下凉快。我在那儿有一会儿没有笑，你也没有问。好些年没这么歇过了。' },
  c6_rootwine: { who: 'libai', short: '开元十三年的酒', line: '开元的米是甜的。你不信，去问那坛酒。', letter: '半坡上那坛酒，是开元十三年的。我一口就尝出来了，没好意思说，尝出来的还有别的。' },
  c6_iou: { who: 'libai', short: '土里长酒', line: '夔门的土里长酒。我跟人说了三十多年。', letter: '我跟人讲了三十多年，说夔门的土里长酒。原来是有人种的。早知道，条子上该写你的名字。' },
  c6_jar: { who: 'libai', short: '漂了三十四年的坛子', line: '那坛子里的人，我一个也不认得，可都像熟人。', letter: '江里捞起来的那只坛子，我还常想起来。几个不认得的人，在里头说了三十四年话。这才叫喝酒。' },
  c6_word: { who: 'libai', short: '石头上的字', line: '那个字缺胳膊少腿，站得倒稳。', letter: '水边石头上那个字，少了几笔，站得倒稳。差人来喊我的那天，我的船就拴在它旁边。' },
  // ── 老艄公
  c6_oar: { who: 'boatman', short: '那根不认命的木头', line: '这根木头不认命，下水从不断。', letter: '码头边那棵黄葛，不知是哪个闲人插的。我拿它拴了三十年船，又拿它做了橹。软木头，不断。人也是，太硬的我见得多了。' },
  c6_swim: { who: 'boatman', short: '你知道他不会水', line: '小点声。四十年，就你一个知道。', letter: '我不会水这件事，四十年就两个人知道，一个是年轻时候教我打结的外乡人，一个是你。你们俩的手，一般白。' },
  c6_match: { who: 'boatman', short: '有人喊他去扶柱子', line: '年轻时候有人喊了我一嗓子，叫我去扶根柱子。', letter: '年轻时候有个人冲我喊，柱子要倒了。柱子没倒，我扶了一辈子。她今天又嫌我碎了碗，你要是撞见那个人，替我骂他一句。' },
  c6_home: { who: 'libai', short: '再往西，就是你家', line: '两头都有水。我挑了有人等的那头。', letter: '你说再往西是我小时候的家。我晓得。两头都有水，我挑了有人等的那头。鞋朝里放了。' },
  c6_blame: { who: 'libai', short: '牢里四个月，你没来', line: '我就是想有个人可以怪。', letter: '牢里那四个月，我怪过你。怪完了，气也消了。这种事，生人是帮不上忙的。' },
  c6_yizhang: { who: 'libai', short: '引了火的那一首', line: '那它走运。别的都在箱子里喂虫。', letter: '引火的那一首，我试着再写一遍，写出来不是它。算了，它比我先暖和过。' },
  c6_water: { who: 'libai', short: '一碗江水', line: '那碗水是家里的。你舀的时候知道不知道？', letter: '你端给我的那碗水，是家里来的。我喝得一滴没剩。你当时有话要说，我看见了，你没说。' },
};
export default memos;

const S = (state) => { const m = state?.memos || state?.memo || [], f = state?.flags || {}; return { has: (id) => Array.isArray(m) ? m.includes(id) : !!m[id], f }; };
const n = (s) => [...s.replace(/\s/g, '')].length;
const MID = ['c6_yizhang', 'c6_blame', 'c6_home', 'c6_water', 'c6_pardon', 'c6_iou', 'c6_rootwine', 'c6_shade', 'c6_jar', 'c6_word'];   // 事情发生的先后
/** 一页信。who: 'libai' | 'boatman'；state 是存档状态（用到 memos 和 flags）。返回纯文本，段落用 \n 分开 */
export function letter(who, state, ch = 'ch6') {
  if (ch !== 'ch6') return '';
  const { has, f } = S(state);
  if (who === 'boatman') {
    const got = ['c6_match', 'c6_oar', 'c6_swim'].filter(has);
    if (!got.length) return '修书的：\n这信是请茶棚的人代笔，她嫌我骂得太长，删了一半。\n你坐过我的船，没掉下去，这就算有交情了。那位白毛的吐了我三舱，我刷了两天。橹又断了一根，还是那句话，祖宗是柴火。\n江还是老样子，春天瘦，夏天胖。你要再来，早半个时辰到，雾里别乱走。\n船钱不要。坐中间。';
    const a = ['修书的：\n这信是请茶棚的人代笔，她嫌我骂得太长，删了一半。', got.slice(0, 2).map((id) => memos[id].letter).join('\n')];
    if (got.length < 2) a.push('那位白毛的吐了我三舱，我刷了两天，越刷越想笑。他说把我写进诗里，写了没有？');
    a.push(got.length > 2 ? '你还晓得我一件丢人的事，烂在肚里。\n船钱不要。坐中间。' : '你要再来，船钱不要。坐中间。'); return a.join('\n');
  }
  if (who !== 'libai') return '';
  const fog = Object.keys(memos).find((id) => id.startsWith('c6_fog_') && has(id)); let mid = MID.filter(has);
  if (!fog && !mid.length) return '贾兄：\n船到江陵了。老艄公算得准，是两天，不是一天。诗已经传出去，改不得了。\n你走的时候又没有叫我。我醒来，火是温的，旁边的沙子上坐出一个坑，猫也不见了。我在那个坑旁边又坐了一会儿。\n你这个人，来得没有道理，走得也没有道理。我这辈子讲道理的朋友很多，都没有你来得勤。\n往后去哪儿，还没想好。你要找我，顺着江问，哪里吵，我就在哪里。\n白';
  const open = f.c6_recite ? '贾兄：\n船到江陵了，两天。我想了一路，你闭着眼念赦书，像是背过。算了，不问。' : f.c6_rapids === 'wet' ? '贾兄：\n船到江陵了，两天。衣裳到今天还是潮的，抖一抖，掉出来一条小鱼干。' : '贾兄：\n船到江陵了。老艄公算得准，是两天，不是一天。诗已经传出去，改不得了。';
  if (mid.length > 2) mid = [mid.find((x) => x !== 'c6_pardon' && x !== 'c6_word'), mid.includes('c6_word') ? 'c6_word' : mid.filter((x) => x !== 'c6_pardon').pop()].filter((x, i, a) => x && a.indexOf(x) === i);
  const W = { 等: '你刻个“等”，我就当是等我。', 归: '你叫我归，自己倒没个归处，这买卖你亏了。', 轻: '你刻个“轻”，我看你走路，可不轻。' }[f.leave_word];
  const turn = f.c6_confess === 'yes' ? '你说“是我”。我高兴得没睡着，装睡装到天亮。' : f.c6_confess === 'no' ? '你说我认错了人，说的时候看着自己的手。好，那就算我认错了。' : f.c6_confess === 'ask' ? '你问我找那个人做什么。我想了几天，还是那句：告诉他，我过来了。' : '';
  const plain = !f.leave_tree && !f.leave_wine && !f.leave_word ? '你在白帝城转了一早上，空着手上的船。我倒觉得，你是把什么落下了，没好意思说。' : '';
  const extra = f.c6_t_dufu ? '子美那句话，我收着了。你再见他，说我回头了。' : f.c6_told_burn ? '烧掉的那箱，不必再想。暖和过人的，不算丢。' : f.c6_song ? '雾里还有个女人在唱歌，我抄下来了，忘了写是谁唱的。' : f.c6_coat ? '袍子还你一半：里子我拆了补鞋，面子还是你的。' : '';
  const end = f.c6_coat && !extra.startsWith('袍子') ? '袍子我还穿着，不还了。下回，早点来。\n白' : f.c6_slow ? '往后有好消息，还请你来念。慢些念。\n白' : f.c6_called ? '你总算叫了我一声。我没睁眼，怕你不走了。下回，早点来。\n白' : '你走，还是没有叫我。沙子上那个坑，我替你占着。\n白';
  const must = [open, fog ? memos[fog].letter : '', ...mid.map((id) => memos[id].letter)], opt = [plain, turn, W || '', extra]; let out = must.filter(Boolean), len = n(out.join('') + end);
  const keep = opt.map((t) => { if (!t || len + n(t) > 248) return ''; len += n(t); return t; });   // 装得下才写，信只有一页
  if (len < 120) keep.push('这几天我什么也没写，光看水。水比我写得好。');
  const body = [out[0], ...out.slice(1), keep[0], [keep[1], keep[2]].filter(Boolean).join(''), keep[3], keep[4]].filter(Boolean); while (n(body.join('') + end) > 250 && body.length > 3) body.splice(body.length - 2, 1); return [...body, end].join('\n');
}
