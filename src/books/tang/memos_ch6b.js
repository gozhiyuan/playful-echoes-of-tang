// 第六章外篇《客秦州》的“他记得”，和三封信（杜甫、卫八、阿韭）。格式见 memos.js。
const M = {
  w8_dalang: { who: 'weiba', short: '他冲我儿子喊我的名字', line: '他把大郎认成我。我高兴了好几天。', letter: '子美那天冲着大郎喊“卫八”。我听见了，心里好受得很。总算有个人还记得我那个样子。' },
  w8_niang: { who: 'weiba', short: '你给她盛了一碗', line: '二十年了，客人里头，头一个想着灶上的。', letter: '你给我家里的盛过一碗饭。她嘴上没说，那只碗后来谁也不许用。' },
  w8_bet: { who: 'weiba', short: '赌一顿饭，是我输的', line: '二十年。你怎么敢说得那么准。', letter: '赌二十年那顿饭，我输得服气。下回你再打赌，往短里说。' },
  w8_mouth: { who: 'weiba', short: '你嘴张了两回', line: '那年你想说什么，我后来想明白了。', letter: '那年你嘴张了两回，没出声。我想了二十年，灯一亮，看见他的头发，就晓得你要说什么了。' },
  w8_plant: { who: 'weiba', short: '你帮我挑的', line: '那块地，还是你给拿的主意。', letter: '那块地种什么，是你拿的主意。你看，我听了，后来就成了家。' },
  w8_cut: { who: 'ajiu', short: '灯是我举的', line: '你剪一把，屋里就静一下。', letter: '那天你剪一把，屋里静一下。我数过，静了三回。' },
  w8_ash: { who: 'ajiu', short: '一把灶灰', line: '你撒灰的时候，在想别人。', letter: '你撒灰的时候在想一个人，我看得出来。写封信吧，门又不会搬家。' },
  w8_mark: { who: 'dalang', short: '我高出你一根手指头', line: '我上个月刚过你那一道。', letter: '门框上那一道我没有刨。我比你高了。' },
  w8_doze: { who: 'dufu', short: '你替我数了岁数', line: '那孩子五岁半。你记得，我也记得。', letter: '卫八家那个小的，五岁半。你说“半”的时候，声音放轻了。我听见了。' },
  w8_wrote: { who: 'dufu', short: '她没有白去', line: '石壕村那一首，我抄了五份。', letter: '石壕村那一首，我抄了五份，托给五个人。你说写下来她就没有白去，我想多几个人晓得。' },
  w8_dreamli: { who: 'dufu', short: '他不知道的，我也不知道', line: '我梦见你也在那片枫树林里。', letter: '那夜我梦见你也在枫树林里，跟太白说着什么。我问你们在说什么，你们俩一齐看我。' },
  w8_told: { who: 'dufu', short: '他一路在吐', line: '你说他在船上吐。我那晚睡得很好。', letter: '你说太白在船上吐，我那一夜睡得很好。诗里我还是写了“无消息”，你别多心，消息是你的，不是他的。' },
  w8_half: { who: 'dufu', short: '你在绕', line: '你一绕，我就放心了。', letter: '你那天跟我绕弯子，绕得很用力。我就放心了。坏消息，你是绕不圆的。' },
  w8_kept: { who: 'dufu', short: '你说你手冷', line: '秦州是冷。我没有问。', letter: '那天你说手冷，我就当是冷。你有不说的道理，我等着。等人这件事，我做惯了。' },
  w8_letter: { who: 'dufu', short: '鞋要拿火烤', line: '信你带走了。封口我抹了三遍。', letter: '信你带走了。路上折了，淋了，都不要紧，字还认得就行。鞋的事，你别忘了说。' },
  w8_keep: { who: 'dufu', short: '压在枕头底下', line: '信还在枕头底下。他没有再来。', letter: '信还压在枕头底下。他后来没有再来，我想，是走得顺，不用来了。' },
  w8_di: { who: 'dufu', short: '颖，观，丰', line: '那三封信又走了一程，还是没有地方写。', letter: '窗台上那三封信，我带着上路了。地方还空着。你要是先碰见他们哪一个，就说月亮的事，是我写假了。' },
};
export default M;
const n = (s) => [...s.replace(/\s/g, '')].length;
export function letter(who, st = {}, ch) {
  if (ch !== 'ch6b') return ''; const f = st.flags || {}, h = (id) => (st.memos || []).includes(id), L = (ids, k = 3) => ids.filter(h).slice(0, k).map((id) => M[id].letter);
  const fit = (head, body, end, fill) => { const out = [...body]; while (n(head + out.join('') + end) > 248 && out.length) out.pop(); for (const t of fill) if (n(head + out.join('') + end) < 125) out.push(t); return [head, ...out, end].join('\n'); };
  if (who === 'dufu') return fit('贾兄：\n我们又要走了，这回往南。两个孩子都会认柴胡了。', L(['w8_di', 'w8_told', 'w8_half', 'w8_kept', 'w8_letter', 'w8_keep', 'w8_wrote', 'w8_doze', 'w8_dreamli']), '你要是饿了，就去敲门。六扇里头，总有三扇是开的。\n甫', ['这儿的山太多，看久了，觉得每一座后头都有个认得的人。', '卫八给的韭菜，走到华州真的蔫了。我还是吃了。']);
  if (who === 'weiba') return fit('贾兄：\n我不大会写信，这是大郎替我写的，他写一句，嫌我一句。', L(['w8_bet', 'w8_mouth', 'w8_plant', 'w8_dalang', 'w8_niang']), (f.w8_age === '16' ? '前些天有人来点名，大郎说他十六。他说得很稳。\n' : '前些天有人来敲门，大郎往东边翻的。\n') + '韭菜又长了一茬。\n卫八', ['子美有没有信，你要是知道，捎个话。我不急，就是问问。', '家里都好。灯油贵了，我们睡得早，有人敲门还是听得见的。']);
  if (who === 'ajiu') return fit('阿叔：\n阿爷不知道我给你写信。纸是包盐的，你凑合看。', L(['w8_cut', 'w8_ash']), '豆子问你鞋破了没有。\n阿韭', ['你们走了以后，阿爷把那顿剩的半坛水当酒喝了，还说好。', f.w8_cut ? '你剪过的那几丛，先冒的尖。' : '韭菜先冒尖的，是靠灯那一边。', '阿娘说下回来，要早点说，好多买半斤米。']);
  return '';
}
