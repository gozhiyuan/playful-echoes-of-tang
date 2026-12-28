// 第五章的“他记得”。格式见 memos.js
const memos = {
  c5_one: { who: 'xiaoman', short: '里头那间，多躺下一个', line: '里头那间，你多挖了三尺，正好一个孩子。', letter: '缺门牙那个，牙长出来了。他躺的地方，是师父你挖的。我告诉他了，他不信，说师父哪有这么老。' },
  c5_awake: { who: 'xiaoman', short: '正月十六那盏灯', line: '那天醒来，灯还亮着。我想了十四年。', letter: '正月十六那盏灯，为什么天亮了还亮着，我想通了。你不用说，我也不问。' },
  c5_hook: { who: 'xiaoman', short: '左边第三个钩子', line: '木头烧了，钩子我留着。', letter: '灯楼的木头烧完了，钩子我钉在地窖门上。如今谁最后一个进来，谁把灯挂上去。' },
  c5_stones: { who: 'xiaoman', short: '三颗石子，一直没动', line: '说好不到时候不挖。我忍了十四年。', letter: '那盏灯我好几回想挖出来卖钱，走到跟前，把石子摆正，又走了。幸好没挖。' },
  c5_lit: { who: 'xiaoman', short: '埋了十四年，点着了', line: '一盏灯，烤热了一屋子人。', letter: '你埋的那盏灯，我添了油，天天点着。孩子们管它叫老灯，说它比我大。' },
  c5_onesheet: { who: 'xiaoman', short: '你挑的那一张', line: '就少了一张。我记着是哪张。', letter: '那一箱就少了一张。我记得是哪张，签上空着一格，没有补。' },
  c5_pei: { who: 'peidi', short: '那封信是写给他娘的', line: '我当你是那边的人了。对着墙想了一个时辰。', letter: '那日我当你是那边的人了。摩诘兄知道了，准要说我急。' },
  c5_gou: { who: 'dufu', short: '你说他会回来', line: '记在后头，等着勾。', letter: '你说太白兄会回来，我记在本子后头，留了个空，等着勾。' },
  c5_lu: { who: 'dufu', short: '路上别记账，看路', line: '我记在心里了。', letter: '你叫我路上别记账。我记在心里，走到第三十里，忘了前头两户，站在路边想了半天。' },
  c5_huan: { who: 'dufu', short: '你说诗比城长久', line: '我倒愿意换。', letter: '你说我的诗会比城长久。我走了三天，想了三天，还是愿意换。' },
  c5_light: { who: 'xiaoman', short: '总得有盏灯', line: '人回来了，街上得有盏灯。', letter: '我还在老地方。夜里点一盏，搁在竹竿底下，外头看得见一点亮。' },
  c5_stash: { who: 'huji', short: '灶台后头那篓炭', line: '藏十四年的炭，头一回听说。我记账了。', letter: '炭是贺监请的，碗是你洗的。' },
  c5_ww: { who: 'wangwei', short: '他料到你在长安', line: '裴迪说，二十八个字是你记下来的。', letter: '二十八个字，承你记下。' },
  c5_yueye: { who: 'dufu', short: '她那边的月亮', line: '你问我怎么写成她看月亮。我后来又想了想。', letter: '你问我，怎么写成了她看月亮。我在路上想明白了：我这边的，都让城墙挡住了。' },
  c5_kou: { who: 'dufu', short: '杜甫，无纸笔', line: '那个本子上最后一条，是你写的字。', letter: '老卒那个本子，最后一条是我的。没有人带，我就自己走着去报。到了，头一句还是那两个字。' },
  c5_sq: { who: 'dufu', short: '到底还是有我一封', line: '太白那张纸，我贴身带着。', letter: '太白那封信，走了十一年。我贴身带着，过城门的时候，他们搜了本子，没有搜到它。' },
  c5_liu: { who: 'xiaoman', short: '剪刀不认得叶子', line: '石板缝我又塞了一层布。', letter: '那枝柳条插在水碗里，活了。石头天天去问它，是谁剪的。' },
  c5_pin: { who: 'dufu', short: '那根簪子', line: '簪子又滑了两回。我自己簪上的。', letter: '簪子路上又滑了两回，都捡着了。头发是一天比一天少，好在路也一天比一天短。' },
};
export default memos;
const n = (s) => [...s.replace(/\s/g, '')].length;
export function letter(who, state, ch) {
  if (ch !== 'ch5') return '';
  const m = state?.memos || [], f = state?.flags || {}, has = (x) => m.includes(x);
  const fit = (open, parts, end, fill) => { const L = [open]; for (const p of parts) if (p && n(L.join('') + p + end) <= 235) L.push(p); if (n(L.join('') + end) < 120) L.push(fill); return [...L, end].join('\n'); };
  if (who === 'dufu') return fit('贾兄：\n走到凤翔了。鞋散了三回，都系好了。见着天子，两个袖子露着胳膊肘，我拿手捂着，没捂住。', [f.ningbi && '摩诘的二十八个字，递上去了。念的人念到“何日再朝天”，停了一停。', has('c5_sq') && memos.c5_sq.letter, has('c5_kou') && memos.c5_kou.letter, m.includes('c5_yueye') && memos.c5_yueye.letter, has('c5_lu') && memos.c5_lu.letter, has('c5_huan') && memos.c5_huan.letter, has('c5_gou') && memos.c5_gou.letter, has('c5_pin') && !f.c5_hairpin_lost && memos.c5_pin.letter, f.c5_hairpin_lost && '簪子没有了，我拿草绾着头发。草比铜的稳，就是两天一换。', f.burned && '夜里冷的时候，我就把那三首在心里念一遍。他数错的那一坛，我还没想好要不要告诉他。', '家里还没有信。没有信，就是没有坏消息。'], '城里那几个孩子的名字，我一到就念给人听了。\n甫', '那本册子我带着。第二十四户往后，我想着再回去问。');
  if (who === 'xiaoman') return fit('师父：\n你走那天，我说不难过。我那是说给孩子们听的。', [has('c5_liu') && memos.c5_liu.letter, has('c5_lit') ? memos.c5_lit.letter : has('c5_stones') && memos.c5_stones.letter, has('c5_one') && memos.c5_one.letter, has('c5_awake') && memos.c5_awake.letter, has('c5_onesheet') && memos.c5_onesheet.letter, has('c5_hook') && memos.c5_hook.letter, f.burned && '烧掉的那箱，我开始默了。默一首，就去找人对一首。慢，可是有。', f.c5_whistle_given && '阿九话多起来了，拦都拦不住。我有点想念他不说话的时候。', memos.c5_light.letter], '下回来，先敲三下石板。\n小满', '石头会写“鞋”字了，写得满墙都是。我说省着点墨，他说这是给他爹看的。');
  return '';
}
