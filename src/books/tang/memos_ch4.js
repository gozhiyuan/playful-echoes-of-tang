// 将进酒的“他记得”。李白的信：想到哪儿写到哪儿，吹牛，末了漏一句真的。杜甫的信：一样一样数，末了问鞋带。
const memos = {
  c4_jacket: { who: 'libai', short: '那件不知什么毛的裘', line: '我有过一件千金裘。换了三坛酒，值。', letter: '那件裘我路过那家酒铺看见了，孩子穿着，袖子长一截，正赶鸭子。我没有要回来。鸭子都跟着他走。' },
  c4_hair: { who: 'libai', short: '一根白头发', line: '头一根白的，是贾淳看见的。', letter: '白头发又有了。我数了，数到你看见的那根的第九个弟弟，就不数了。' },
  c4_remember: { who: 'libai', short: '“会有人记得我吗”', line: '我问过一个人，会不会有人记得我。他没有笑。', letter: '露台上我问你的那句话，你别跟人说。我喝多了。你答的那句，我没有喝多，我记着呢。' },
  c4_sword: { who: 'libai', short: '钉在松树上的剑', line: '那把剑还在树上。它等得住，我就等得住。', letter: '剑还在树上。前天刮大风，我夜里坐起来，想它晃不晃。又想，有树呢。' },
  c4_told: { who: 'libai', short: '你说，这是最后一回', line: '有一年，有个人叫我多看一眼。我没有看。', letter: '你在石头后头说的那句，我没有告诉他。他来信还说明年。我回信，也说明年。' },
  c4_kept: { who: 'libai', short: '你眼睛里进了沙子', line: '山上没有沙子。我后来想明白了。', letter: '石门那天，你说眼睛里进了沙子。我走出三十里才想起来，山上没有沙子。' },
  c4_draft: { who: 'dufu', short: '三张纸，你替我收着', line: '有一首，写给他的，在贾兄那里。', letter: '那三张纸，劳贾兄收着。第二字我又想了四个，都不如原来的。贾兄说得是。' },
  c4_dui: { who: 'dufu', short: '半副对子', line: '账本里的半句，贾兄替我对上了。', letter: '账本里还有好些上句，空着。贾兄对过的那一副，我每回翻到，都多看一眼灯。' },
  c4_eight: { who: 'dufu', short: '本子最后一页', line: '贺监掉井里那句，是贾兄告诉我的。', letter: '本子最后一页，已经记了六个人。贺监在井里那句，我每回念到，都笑。笑完了要坐一会儿。' },
  c4_day: { who: 'dufu', short: '白来的一天', line: '有一天，没有记。我记得它没有记。', letter: '有一日我没有记账。年底合账，少一天，我查了三遍。后来想起来了，就在那里空着。' },
  c4_corn: { who: 'dufu', short: '粒如齿，排得甚齐', line: '贾兄给过我一样庄稼，我没有舍得吃。', letter: '那一根谷，我种下去了。没有发芽。想来是煮过的。我把它晒干，摆在砚台旁边。' },
  c4_known: { who: 'dufu', short: '“我知道”', line: '明年两个字，说得响的，都没有成。', letter: '贾兄在石门同我说的话，我没有记在本子上。我记着就是了。' },
  c4_cen: { who: 'cenxun', short: '听他把话说完的人', line: '我这辈子说完过一回话。是贾兄听的。' },
  c4_fix: { who: 'yuandanqiu', short: '丑，但是稳', line: '那一角是贾淳垫的。丑。我天天躺在上头。' },
  c4_look: { who: 'libai', short: '你别跟他说', line: '我回来看了一眼。这事就你知道。', letter: '石门那天我绕回去，看了一眼那条路。这件事只有你晓得。你要是已经跟他说了，也罢，省得我自己说。' },
};
export default memos;
const n = (s) => [...s.replace(/\s/g, '')].length;
/** 李白、杜甫石门分手以后的信。who: 'libai' | 'dufu' */
export function letter(who, state, ch) {
  if (ch !== 'ch4' || (who !== 'libai' && who !== 'dufu')) return '';
  const has = (id) => (state?.memos || []).includes(id), f = state?.flags || {}, li = who === 'libai';
  const got = (li ? ['c4_look', 'c4_told', 'c4_kept', 'c4_remember', 'c4_sword', 'c4_hair', 'c4_jacket'] : ['c4_known', 'c4_day', 'c4_draft', 'c4_eight', 'c4_corn']).filter(has).map((id) => memos[id].letter);
  const open = li ? '贾淳：\n我到东鲁了。这里的酒淡，要喝两倍才够。' : '贾兄：\n甫已到长安，住处在城南，屋小，朝北。';
  const end = li ? (f.leave_cup === 'keep' ? '你那只杯子带着没有？路上喝水，别老喝凉的。\n明年秋天。\n白' : '杯子还在石头缝里。明年秋天，谁先到，谁先喝。\n白') : '太白兄近来可有信？他若写信给你，不写给我，也请告诉我一声。\n天冷了，鞋带要系双结。\n甫';
  const spare = li ? ['路过的人问我是不是李白，我说不是，李白比我高。', '夜里月亮好，我替你问过了。它不理我。明天再问。'] : ['米价每斗比去年贵了三文。考试的事没有消息，我每五天去看一回墙。', '昨日替人抄书，得了一顿饭，有豆腐。我记在“还来”那一栏了。'];
  const out = [open]; for (const t of got) if (out.length < 4 && n(out.join('') + t + end) < 246) out.push(t);
  for (const t of spare) if (n(out.join('') + end) < 125) out.push(t);
  return [...out, end].join('\n');
}
