// 第二章的“他记得”。格式见 memos.js
const memos = {
  c2_word: { who: 'xiaoman', short: '你教的那个字', line: '师父，那个字我写了一晚上。', letter: '你教的字，我天天写。灯卖不掉的时候写得多些，所以下雨天，我的字最好。' },
  c2_lamp: { who: 'xiaoman', short: '竹竿底下有一盏灯', line: '三颗石子，我天天数。', letter: '竹竿底下那三颗石子，有人踢掉了一颗，我又找了一颗差不多的。底下那盏我没动过。你说留着，我就留着。' },
  c2_dig: { who: 'xiaoman', short: '站直了，碰不着头', line: '那窖深了三尺，我长了一尺，还够。', letter: '我在里头站得直。七娘说我再长也不要紧，师父你挖得有富余。米没有生虫，我每个月看一回。' },
  c2_warn_xm: { who: 'xiaoman', short: '长大了，别住长安', line: '师父叫我长大了别住长安，没说为什么。', letter: '你叫我长大了往南边住。我问了卖橘子的，南边也有灯会，灯小一点，不要钱。' },
  c2_warn: { who: 'huji', short: '你叫她往西', line: '有个欠账的叫我冬天以前走。我听了。', letter: '往西的路，我认得。' },
  c2_liang: { who: 'huji', short: '我们那儿有春天', line: '全长安就你一个，听完没有可怜我。', letter: '我们那儿有春天。' },
  c2_gui: { who: 'dufu', short: '李龟年，上元，半句', line: '那晚过去了半句歌。我从那一回开始数的。', letter: '李龟年那半句，我记下了。前头那些回，怎么补也补不上。' },
  c2_guijiang: { who: 'dufu', short: '江南，春天', line: '你说还会见着他，在江南。我记在本子上了。', letter: '你说我还会见着李龟年，在江南，春天。我把这一条记在“还来”那一栏里了。' },
  c2_verse: { who: 'hezhizhang', short: '墙上那句“小友”', line: '那句没名字的，我抄给太白了。', letter: '墙上那句，我抄走了。没署名，正好。' },
  c2_shy: { who: 'dufu', short: '你站在灯后头看他', line: '有个人看了我半天，没说话。我当他要讨债。', letter: '那年上元，有个人隔着灯看我。我一直记得他那双鞋。' },
  c2_cake: { who: 'dufu', short: '半张胡饼', line: '那年榜墙底下，有人分我半张胡饼。', letter: '那年榜墙底下的半张胡饼，芝麻我也没有掉。' },
  c2_poem: { who: 'dufu', short: '你念了他的诗', line: '有个人念我的诗，说是听小孩背的。', letter: '那年有人当街念我的诗，说很多小孩都会背。我高兴了一年，没敢告诉人。' },
  c2_half: { who: 'wangwei', short: '墙这边有半支', line: '后一半，是有人去叫的。', letter: '那夜的后一半，多谢。' },
  c2_heard: { who: 'libai', short: '你听过第一遍', line: '墙那边头一遍唱，你在。那就不算白写。', letter: '写花那几首，如今满城都会唱了，唱得我听见就躲。只有你听的是唱跑调的那一遍。那一遍最好。' },
  c2_jug: { who: 'libai', short: '拿乌龟换的酒', line: '满长安，就他不叫我写花。', letter: '贺监那壶酒，我喝得慢，听他的。昨天他来，问乌龟换的酒好不好，我说好。他说那就行，乌龟也这么想。' },
  c2_age: { who: 'libai', short: '昨天你刚下山', line: '对你是昨天。我老想这句话。', letter: '你说对你来说，昨天我刚下山。我想了好几天。那你替我记着点，我那天嗓子还好，腿也不酸。' },
  c2_step: { who: 'libai', short: '影子跟得真紧', line: '有一会儿，我分不清哪个影子是我的。', letter: '那晚地上两个影子，我酒醒了去找，只找着一个。瘦的那个是你的。' },
  c2_shadow: { who: 'libai', short: '你是那个影子', line: '诗里那个影子，姓贾。', letter: '诗传出去了，人人都说我一个人喝酒，好可怜。我也不辩。影子是谁，你知我知。' },
};
export default memos;
const n = (s) => [...s.replace(/\s/g, '')].length;
/** 一页信。不是第二章就交白卷，让别章的作者去写 */
export function letter(who, state, ch) {
  if (ch !== 'ch2') return '';
  const m = state?.memos || [], f = state?.flags || {}, has = (x) => m.includes(x);
  const fit = (open, parts, end, fill) => { const L = [open]; for (const p of parts) if (p && n(L.join('') + p + end) <= 235) L.push(p); if (n(L.join('') + end) < 120) L.push(fill); return [...L, end].join('\n'); };
  if (who === 'libai') return fit('贾兄：\n我醒来，脸上印着半句诗，是反的，洗了三天才掉。你又没有叫我。', [memos.c2_shadow.letter, has('c2_jug') && memos.c2_jug.letter, has('c2_heard') && memos.c2_heard.letter, has('c2_step') && memos.c2_step.letter, has('c2_age') && memos.c2_age.letter, f.silence === 'mediated' && '墙那边的琴，后来没有再响过。我也没有去问。'], '说好的，下回别隔十八年。\n白', '宫里还是那样，今天写花，明天写鸟。我走路的时候低头看看影子，它倒是一天也没有落下。');
  if (who === 'xiaoman') {
    const w = { 人: '“人”字我会站稳了。先写撑着的那一笔，再写倒的那一笔。', 月: '“月”字我会了。月亮不圆的时候，我就对着它写。', 家: '“家”字我会了。底下那头猪，我每回都写得胖一点。' }[f.xiaoman_word] || '';
    return fit('师父：\n这封信是我自己写的，不会的字我画圈。', [w, has('c2_warn_xm') && memos.c2_warn_xm.letter, has('c2_lamp') && memos.c2_lamp.letter, has('c2_dig') && memos.c2_dig.letter, memos.c2_word.letter, f.c2_hung && '灯楼拆了，我那盏我要回来了。钩子他们没舍得拔。', f.c2_promise === 'write' && '你写在我手心的那个字，我没洗手，它自己没了。我记得样子，画在这儿：○。'], f.c2_promise === 'yes' ? '你说明年来。摊子在老地方。\n小满' : '摊子在老地方。你说得准了，就来。\n小满', '灯还是八文，不还价。老儒来过两回，教了我三个字，要我别说是他教的。');
  }
  return '';
}
