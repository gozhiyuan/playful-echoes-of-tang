// 第七章的“他记得”，和当涂寄来的三封信（李白、小满、李阳冰）。格式见 memos.js。
const memos = {
  c7_yong: { who: 'libai', short: '永王那笔账，算清了', line: '船要翻，我知道。你也知道。', letter: '永王那笔账算清了。你说与不说，我都是要去的，你不要替我后悔。' },
  c7_water: { who: 'libai', short: '兑水的事，你没说破', line: '那壶水，咱们俩都说是好酒。', letter: '兑水的事，你替我瞒住了。一个人撒谎是骗人，三个人一起撒，就是一家人。' },
  c7_rice: { who: 'libai', short: '半碗黑米饭', line: '糊了锅底，还是香的。', letter: '那半碗黑米饭，锅底是糊的。我没说，是怕你下回不煮了。' },
  c7_reply: { who: 'libai', short: '给子美的信', line: '叫他慢慢来。', letter: '子美那封信，不知道走到哪一站了。走丢了也不要紧，他会算。' },
  c7_peanut: { who: 'libai', short: '另外半包，他自己吃了', line: '有用。皇帝都没跟我说过这两个字。', letter: '那个赶车的，下回见着，替我谢他半包花生。另外半包，他吃得对。' },
  c7_sat: { who: 'libai', short: '你坐了一下午', line: '什么也没干。这笔最大。', letter: '你什么也没干，坐了一下午。我这辈子热闹惯了，才晓得这样也算一件事。' },
  c7_moon: { who: 'libai', short: '一盏江水', line: '来过。你摸，还是凉的。', letter: '你端回来的那盏水，我没舍得泼。它来过，水记得。' },
  c7_deng: { who: 'libai', short: '你把灯吹了', line: '我自己写的，又上了一回当。', letter: '你把灯吹了，我又上了一回自己的当。这辈子上过许多当，就这一回高兴。' },
  c7_bei: { who: 'libai', short: '有雪', line: '他背上有雪。我替他拍了拍。', letter: '伯禽的背，我拍过了。诗里问了十几年的那一句，如今有人答了。' },
  c7_yao: { who: 'libai', short: '这回算我不去', line: '你念得有点快。不过念了。', letter: '又有人来请，你把那句念给我听了。你念得快，我听得慢，正好。' },
  c7_kids: { who: 'libai', short: '一屋的孩子', line: '念错的那个字，不必改了。', letter: '那一屋孩子念错的那个字，不必改了。那个慢半拍的，叫他接着慢。' },
  c7_rec: { who: 'libai', short: '那块东西在听', line: '我又没念诗，它听什么。', letter: '你那块亮着的东西，听见我说什么没有？那句不是诗，你别往外传。' },
  c7_half: { who: 'libai', short: '有一段，你没舍得听完', line: '那别听。我也有半首，留着。', letter: '你怀里那段没听完的，后来听了没有？我那半首也还没写完。看咱们俩谁先舍得。' },
  c7_mipu: { who: 'libai', short: '李白、贾淳', line: '听着像一家米铺。', letter: '李白、贾淳，我越想越像米铺。下回咱们真开一间，你管账，我管赊。' },
  c7_mingzhi: { who: 'xiaoman', short: '写在命纸底下', line: '等它坏了，修的人会揭开。', letter: '师父说的那个地方，我记着呢。画心和命纸中间，没人看得见，就没人动它。' },
  c7_bing: { who: 'liyangbing', short: '你没踩那一竖', line: '知道让字的人，不多了。', letter: '贤侄进门那日，脚悬在半空，绕过老夫一竖。老夫为官多年，见绕着人走的多，绕着字走的，只此一回。' },
  c7_shui: { who: 'liyangbing', short: '他说是好酒', line: '他说是好酒。那就好。', letter: '那壶酒的事，你说他没尝出来。老夫耳朵不好，心里还算明白。多谢。' },
  c7_lun: { who: 'libai', short: '跺两脚，我听得见', line: '那两声我听见了。响。', letter: '门槛上那两脚，我听见了。汪伦要是还在，该收你做徒弟。往后你走，也这么跺。我睡着了也听得见。' },
  c7_heng: { who: 'libai', short: '那我白哭了', line: '晁衡没有死。我白哭了。真好。', letter: '晁衡还活着，这件事我想起来就笑。我叫丫头把那首诗寄给他。他看见了，不知道是哭好，还是笑好。' },
};
export default memos;
const n = (s) => [...s.replace(/\s/g, '')].length;
/** 三封信。李白的写在走之前，小满替他收着；小满的写在后来；李阳冰的附在序后头。都没有说那件“办了的事” */
export function letter(who, state = {}, ch = 'ch7') {
  if (ch !== 'ch7') return ''; const f = state.flags || {}, has = (id) => (state.memos || []).includes(id), L = (ids, k) => ids.filter(has).slice(0, k).map((id) => memos[id].letter);
  const fit = (head, body, end, fill) => { const out = [...body]; while (n(head + out.join('') + end) > 248 && out.length) out.pop(); for (const t of fill) if (n(head + out.join('') + end) < 125) out.push(t); return [head, ...out, end].join('\n'); };
  if (who === 'libai') {
    const head = '贾兄：\n这一封是口述的，小满执笔。她说你看得懂少几笔的字。';
    const body = L(['c7_rec', 'c7_half', 'c7_heng', 'c7_lun', 'c7_deng', 'c7_bei', 'c7_mipu', 'c7_kids', 'c7_peanut', 'c7_sat', 'c7_rice', 'c7_moon', 'c7_yao', 'c7_yong', 'c7_water', 'c7_reply'], 3);
    return fit(head, body, '你送我的东西，我都还不上。欠着吧。欠着的人，才会再来。\n白', ['我这几天很好。大夫的话不要信，我叔父的酒不要喝。', '窗子朝得不对，我托人改过，没改成。你来的时候，替我多看两眼。']);
  }
  if (who === 'xiaoman') {
    const w = f.xiaoman_word, head = '师父：\n信写好了，不知道往哪儿寄，先放在箱子里。', a = [...L(['c7_mingzhi'], 1)];
    if (f.leave_cup7 === 'xiaoman') a.push('盏子我天天用，缺口朝外。有人要拿两只新的跟我换，我没理他。'); else if (f.leave_cup7 === 'stay') a.push('盏子我没有动。先生的叔父说，等他走了，交给扫地的人家收着。');
    if (f.final === 'stay') a.push('你就在隔壁屋，我本来不用写。可是有些话，当面说不出口：多谢你留下。'); else a.push('你走以后，我又收着三首。有一首是假的，假得挺好，我也抄了。');
    a.push(w ? `路上教人认字，头一个还是“${w}”。末一笔按得重，不是我改不了，是我不想改。` : '路上教人认字，末一笔我都叫他们按重些。不是改不了，是不想改。'); if (f.c7_reply) a.push('给杜先生的信，托到第四站了。');
    return fit(head, a, '你说过人要吃早饭。你也吃。\n小满', ['今年雪大，箱子我都垫高了一层，纸没有潮。']);
  }
  if (who === 'liyangbing') {
    const a = L(['c7_bing', 'c7_shui'], 2); if (f.leave_pine7) a.push('扫帚不必还了。那棵树站得比老夫直，看样子一时还用得着它。');
    return fit('贾贤侄：\n集子编成十卷，序也写完了。你叫我不提令尊，便没有提。', a, '那姑娘的字，老夫还是一个也看不惯。抄本上有几个少了笔画的，我没有改。\n阳冰', ['屋前的雪化了，那个字也没有了。明年再写。', '太白叫了我许多年叔父，叫一声，笑半天。如今没有人这么叫了，屋里安静得很。']);
  }
  return '';
}
