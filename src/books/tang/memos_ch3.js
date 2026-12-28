// 空山的“他记得”。王维的信学他写给裴迪的那封：短句，说天气，说完了就停。
const memos = {
  c3_cup: { who: 'wangwei', short: '那杯水，你没问是什么', line: '来的客人都要问一句，这是什么茶。有一位没问。', letter: '你来的那天，我倒了一杯水，你喝了，没问是什么。来过这里的客人，这是头一位。' },
  c3_still: { who: 'wangwei', short: '杯子从晃到不晃', line: '有一回，水停了，客人还在。', letter: '那天杯子里的水停了，你还坐着。我后来一个人倒水，也等它停了再喝。' },
  c3_pine: { who: 'wangwei', short: '松树底下，坐到底的人', line: '家母说，松树底下来过一个会坐的人。我问是谁，她不说。', letter: '家母说，松树底下来过一个会坐的人。她很少夸人。她没有这样说过我。' },
  c3_bamboo: { who: 'wangwei', short: '一根竹鞭', line: '有一片竹子是别人种的。它走得比我快。', letter: '你种的那根竹鞭活了。它不大听话，往哪儿走，要看它的意思。我由着它。' },
  c3_called: { who: 'wangwei', short: '你喊了一嗓子', line: '那一声喊，我笑了三天。', letter: '你喊的那一声，裴迪到今天还在问看见了什么。我说是羊。说一回，想笑一回。' },
  c3_kept: { who: 'wangwei', short: '你没有出声', line: '那头鹿从中间走过去。我们谁也没说。', letter: '那头鹿后来又来过，还是从那个地方走。它走到你坐过的那一边，会停一停。' },
  c3_night: { who: 'wangwei', short: '他没有招呼你', line: '那天晚上没有招呼他。他也没有等着我招呼。', letter: '那天晚上没有招呼你，裴迪说我失礼。我想了想，没有同他解释。' },
  c3_jiu: { who: 'wangwei', short: '一枝茱萸', line: '家母的蒲团，是贾君抖干净的。', letter: '松下的蒲团，有人替家母抖过。她说是一位过节没有人数的客人。重阳那天，桌上多摆了一枝。' },
  c3_qin_told: { who: 'wangwei', short: '“亲”字，是写她的', line: '有个字，是贾君替家母来问我的。', letter: '你说的那个字，我下山去看家母，没有提。她给我盛饭，多盛了半碗，也没有提。' },
  c3_qin_hid: { who: 'wangwei', short: '你有句话没说', line: '贾君走的时候，有句话到了嘴边。我没有问。', letter: '你走的那天，像是有句话。水喝完了，你也没有说。不急，我记着有这么一句。' },
  c3_tracks: { who: 'peidi', short: '另外半头鹿', line: '是他教我只写脚印的。这话我跟谁都说。', letter: '我那首《鹿柴》也抄进去了！只写了脚印。有人夸我含蓄，我说是啊是啊。你可千万别说出去，我是真没找着。' },
  c3_gate: { who: 'peidi', short: '栅栏的那扇门', line: '那扇门的事，我还没想明白是谁吃了亏。', letter: '栅栏那扇门，我天天去看一回。他也去看。我们俩在门口碰上，都说是路过。' },
};
export default memos;
const n = (s) => [...s.replace(/\s/g, '')].length;
/** 王维的信、裴迪的信。who: 'wangwei' | 'peidi' */
export function letter(who, state, ch) {
  if (ch !== 'ch3') return '';
  const has = (id) => (state?.memos || []).includes(id), f = state?.flags || {}, friend = f.ww_friend === 'friend';
  if (who === 'peidi') {
    const got = ['c3_tracks', 'c3_gate'].filter(has).map((id) => memos[id].letter);
    if (!got.length) got.push('鹿还是没找着。辛伯说它秋天往南坡去，我去了，南坡是羊。真是羊，他领我去看的，他高兴坏了。');
    return ['贾兄！', '你走得也太早了，我还有四十句话没说完，挑要紧的写。', ...got, friend ? '还有一件怪事。林子里那块石头，他坐左边，右边空着。我一坐下，他就看我。你说他看我做什么？' : '他今天跟我提起你，提了一句半！他说你走路快。后头半句他想了想，没说。', got.length < 2 ? '桨我捞上来了，断成两根，现在是两把。你要来划船，咱们一人一把。' : '', '下回来，带双好鞋，别找鹿了，陪我找裤子。', '裴迪'].filter(Boolean).join('\n');
  }
  if (who !== 'wangwei') return '';
  const pick = (friend ? ['c3_qin_told', 'c3_qin_hid', 'c3_still', 'c3_jiu', 'c3_pine', 'c3_kept', 'c3_night', 'c3_bamboo', 'c3_cup', 'c3_called'] : ['c3_qin_told', 'c3_qin_hid', 'c3_called', 'c3_jiu', 'c3_kept', 'c3_bamboo', 'c3_pine', 'c3_still', 'c3_cup']).filter((id) => has(id) && !(id === 'c3_jiu' && f.c3_qin)).slice(0, 2).map((id) => memos[id].letter);
  const open = '贾君：\n近来山里渐冷。夜里辋水上有月亮，水一动，它也动。远处的火，隔着林子，明一下，灭一下。';
  const end = friend ? '等春天草长起来，路上露水重，早上有野鸡叫。\n不必约。水倒好了。\n维' : '山居简慢，没有招待好。等春天草木长起来，若不嫌远，再来走走。\n我说的是走走。坐坐也好。\n维';
  const more = f.wang_confide === 'ask' && !friend ? '你问我后不后悔，我答得不老实。' : f.wang_confide === 'silent' ? '你替我添过一回水。我说了多余的话，请忘了它。' : '';
  const out = [open, ...pick]; if (more && n(out.join('') + more + end) < 246) out.push(more);
  if (n(out.join('') + end) < 120) out.push('裴迪问我，你走的时候说了什么。我说，没说什么。他说那怎么行。');
  return [...out, end].join('\n');
}
