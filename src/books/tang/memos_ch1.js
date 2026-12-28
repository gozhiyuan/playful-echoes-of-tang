// 第一章的“他记得”。格式见 memos.js。
// 李白这封信，是 756 年草堂那盏灯底下写的：没寄出去，也没说去不去。
const memos = {
  c1_snowhair: { who: 'libai', short: '头上的雪是真的', line: '才入秋，他头上有雪。我尝过，是真的。', letter: '你头上那片雪，我二十五岁那年尝过。今天我在门口接了一片，是同一个味道。' },
  c1_left_pine: { who: 'libai', short: '瀑布边那棵松', line: '他种了棵一掌高的松。我说谁给它浇水。', letter: '你种的那棵松，如今替我撑着半边屋顶。屋里的人不许我爬，说我六十岁不到，摔不起。' },
  c1_left_shoe: { who: 'libai', short: '替他占的那个座', line: '他拿我一只破鞋，替我在瀑布底下占了个座。', letter: '挂在树上那只鞋还在。底是漏的，麻雀不嫌。我说去去就回，这一去是三十一年。' },
  c1_left_cup: { who: 'libai', short: '塞在石缝里的盏', line: '一对盏，山一只，他一只。我两手空空，走得最快。', letter: '石头缝里那只盏，我摸着了。豁口朝里，你塞得真深。另一只在你那儿，别洗得太干净。' },
  c1_sit: { who: 'libai', short: '你一句话没说', line: '有一回他陪我坐了一个时辰，一句话没说。我还当他走了。', letter: '那天你陪我坐着，一声不吭，听去了我不肯念的那首。旁人都爱第二首。你要是只记得第一首，我不怪你。' },
  c1_verse: { who: 'libai', short: '山替你念过一遍', line: '他说他不会作诗。山不信，替他念了一遍。', letter: '你那四句贴在我墙上，有葱味。来的人都问是谁写的，我说一个朋友。他们说字没长全，我说你们懂什么。' },
  c1_shi: { who: 'libai', short: '涩的，要放软', line: '他给过我一个柿子。涩得我三天尝不出酒味。', letter: '檐下挂了一串柿子。你说涩的要放软，我这回记住了，放到今天，舍不得吃了。' },
  c1_owed: { who: 'libai', short: '欠诗一首', line: '他欠我一首诗。白纸黑字。', letter: '欠条我一直贴着。你别急着还，还了就两清了。' },
  c1_told: { who: 'libai', short: '那一句是谁的', line: '那句诗是我的。可我是从他嘴里头一回听见的。', letter: '“疑是银河”那一句，我想了三十一年，到底算谁的。想不清楚。落款我照旧写我的，你别见怪。' },
  c1_waited: { who: 'libai', short: '你头一个听见', line: '他早就知道，一声没吭，憋得脸都红了。我看见了。', letter: '那天晚上你脸憋得通红。我后来才想明白，你是早知道的。谢谢你没有说。那一下要是叫你说了，我就少活一回。' },
  c1_yong_yes: { who: 'libai', short: '三回', line: '他早跟我说过，会来三回。', letter: '你说过会来三回。今天来了第三回，你算得真准。你还说了别的，我也记得。灯底下想了半夜，两头一样沉。' },
  c1_yong_hint: { who: 'libai', short: '先看看鞋', line: '他叫我先看看鞋。', letter: '你叫我看鞋，我看了。一只朝里，一只朝外。你那时候怎么不告诉我，后头该看什么？' },
  c1_yong_no: { who: 'libai', short: '你看着自己的手', line: '他有句话没跟我说。他一撒谎就看手。', letter: '你有句话没告诉我。我猜了三十一年，猜的都是好事。今晚有人敲门，我忽然猜着了别的。你不说，是对的。说了，我也只会听见一半。' },
  c1_sweep: { who: 'libai', short: '雪地里的一条路', line: '有人替我扫过一回雪，倒着走的，一个脚印没留。', letter: '前几天有人替我扫了门前的雪，一个脚印也没留。酒是我放的，碗倒扣着，是你教我的规矩么？' },
  c1_jacket: { who: 'libai', short: '会咬人的袍子', line: '那件袍子轻得像没有。会咬人。', letter: '你那件会咬人的袍子，我当年一路穿到长安，下雪天都不冷。今年冬天，倒有点想它。' },
  c1_letter: { who: 'granny', short: '包茶纸上的信', line: '有个客人替我写过一封信。字缺胳膊少腿，到得可齐全。', letter: '' },
};
export default memos;

const LATE = ['c1_yong_yes', 'c1_yong_hint', 'c1_yong_no'], ORDER = ['c1_snowhair', 'c1_left_pine', 'c1_left_shoe', 'c1_left_cup', 'c1_sit', 'c1_sweep', 'c1_verse', 'c1_owed', 'c1_told', 'c1_waited', 'c1_jacket'];
// 中间挑两件：先挑玩家自己做主的，再拿大家都有的补
const RANK = ['c1_left_pine', 'c1_left_shoe', 'c1_left_cup', 'c1_sweep', 'c1_sit', 'c1_verse', 'c1_told', 'c1_waited', 'c1_owed', 'c1_jacket', 'c1_snowhair'];
const len = (s) => [...s.replace(/\s/g, '')].length;
const GRANNY = {
  said: '客人：\n这信是樵夫替我找人写的，他自己也只会写个“柴”字。\n你替我写的那封，船上人带走了。我儿子要是认不得你的字，就叫他拿去问。问的人多了，他也就到家了。\n芦花又下蛋了。被子我照旧晒着。\n你那件不怕雨的衣裳，给了那个疯子，你自己穿什么？\n路过就进来。姜我多放些。',
  added: '客人：\n这信是樵夫替我找人写的。\n我叫他把你那封念给我听听，他说念不了，信走了。我就叫他照着样子比划，末尾是不是多了三个字。他说好像是。\n我就知道。我说完了，你的手还在动。\n不怪你。那三个字，我一辈子没说出口过，你替我说了，也好。\n芦花又下蛋了。路过就进来，茶钱不要。',
  door: '客人：\n这信是樵夫替我找人写的。\n你问我夜里闩不闩门，这十年没人问过。你走了以后，我夜里起来看了一回。没闩。风吹开一条缝，芦花站在门槛上，朝外头看。\n我就说，看什么，睡觉。\n它不睡。我也没睡，陪它站了一会儿。\n茶还是那个茶。你要是路过，不用敲门。',
};
/** 一页信。who: 'libai' | 'granny' */
export function letter(who, state, ch = 'ch1') {
  if (ch !== 'ch1') return '';
  const m = state?.memos || [], f = state?.flags || {}, has = (id) => Array.isArray(m) ? m.includes(id) : !!m[id];
  if (who === 'granny') return GRANNY[f.granny_letter] || '客人：\n这信是樵夫替我找人写的。\n你走得急，茶钱压在碗底下，我看见了。压的那张花花绿绿的纸，我不认得，拿去垫了桌脚，正好。\n我本来有件事想托你，看你忙，就没说。不是什么要紧的事。\n那个疯子也走了。瀑布底下忽然静得很，芦花都不习惯。\n你下回路过，要是不忙，进来坐坐。我那个事，还没人替我办。';
  const late = LATE.find(has), out = ['贾兄：\n夜里睡不着，屋里就这一盏灯，拿来给你写信。写了也不知道往哪儿寄。'];
  let room = 238 - len(out[0]) - (late ? len(memos[late].letter) : 0) - 44; const pick = [];
  for (const id of RANK) if (has(id) && pick.length < 2 && len(memos[id].letter) <= room) { pick.push(id); room -= len(memos[id].letter); }
  pick.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)); for (const id of pick) out.push(memos[id].letter);
  if (late) out.push(memos[late].letter); else out.push('外头有人等我一句话。我还没想好。想好了，大概也不会写在这儿。');
  out.push('灯芯又爆了一下。先写到这儿。瀑布冻着，静得很，你要来，趁现在，说话不用喊。\n白'); return out.join('\n');
}
