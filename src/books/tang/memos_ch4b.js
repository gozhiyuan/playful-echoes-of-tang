// 天姥：他记得，孩子们也记得
const M = {
  tm_he_told: { who: 'libai', short: '他刚才没喝我的酒。', line: '有一回在梦里，你告诉我季真不在了。我到了越地，先看门口，没有人。', letter: '季真的事，你在梦里就跟我说了。我到越地那天，提着酒，在他门口站了很久，没有敲门。' },
  tm_he_hint: { who: 'libai', short: '你说“早点”的时候，没看我。', line: '你叫我早点去看季真。我去了，还是晚。', letter: '你叫我早点去看季真。我去得不算慢，还是晚了。后来想，你说那句话的时候，眼睛看着别处。' },
  tm_he_kept: { who: 'libai', short: '老头冲你点了点头。', line: '梦里季真朝你竖过一根手指头。我看见了，没问。', letter: '梦里季真朝你竖了一根手指头，我看见了。你替他瞒着我，瞒得很不像。' },
  tm_saw: { who: 'libai', short: '那头熊，是他啊。', line: '我在天上的时候，你掀开云叫我往下看。', letter: '我在天上站着，你把云掀起来一个角。底下是两个孩子。那以后我每回做好梦，都先往脚底下看一眼。' },
  tm_said: { who: 'libai', short: '你别说出来。', line: '你说那是梦。你说早了。也不算早。', letter: '你告诉我那是梦。我本来还想再待一会儿。' },
  tm_stay: { who: 'libai', short: '你怎么不劝我？', line: '梦里你一句也没劝。就你一个没劝。', letter: '那座山上，你站在我边上，一句没有劝。劝我的人多，不劝的就你一个。' },
  tm_bearknown: { who: 'libai', short: '还打嗝。', line: '天姥山的熊会打嗝。', letter: '有人夸我那首诗，说熊咆龙吟写得骇人。我就想起一件蓑衣，底下露着一截小腿。' },
  tm_ping_told: { who: 'libai', short: '药熏的。', line: '你说平阳哭了。我那天走得很快。', letter: '你追上来说平阳哭了。我没有回头。这件事我一直没有写进诗里，后来写了。' },
  tm_moonowe: { who: 'boqin', short: '拉过钩。', line: '你说看完了还我。' }, tm_sat: { who: 'boqin', short: '你替我坐过。', line: '要坐当中。月亮在当中。' }, tm_bear: { who: 'boqin', short: '你像牛。', line: '你那个不是熊，是牛。' },
  tm_opened: { who: 'boqin', short: '门是我开的。', line: '门是我开的，不是他们把他带走的。' }, tm_three: { who: 'boqin', short: '你说三年。', line: '你说三年，我阿爷说三个月。你说得准。' }, tm_tree: { who: 'boqin', short: '每天量一量。', line: '我每天都量。它比我长得快。' },
  tm_sqcarry: { who: 'pingyang', short: '酒没有坏', line: '那张纸你带走了。他夜里摸了个空，也没有问。' }, tm_sqkeep: { who: 'pingyang', short: '在就行', line: '那张纸还在枕头底下。又多了一道折。' },
  tm_ping_keep: { who: 'pingyang', short: '药熏的。', line: '你没有告诉他。' }, tm_peach: { who: 'pingyang', short: '都别松手。', line: '那棵树是四个人种的。' },
};
export default M;
export function letter(who, st, ch) {
  if (ch !== 'ch4b') return ''; const h = (id) => (st.memos || []).includes(id), me = st.player?.name || '你', T = (L) => L.filter(h).map((id) => M[id].letter), L = [];
  if (who === 'pingyang') { L.push(`${me}：`, '他走了以后，院子里空出一块，正好够晒被子。'); if (h('tm_sew') || st.flags.tm_sew) L.push('那三双袜子，他到底穿没穿成对，没有人告诉我。'); L.push(st.flags.leave_peach === 'all' ? '桃树活了。有一根枝是歪的，在伯禽扶的那一边。' : '桃树活了。有点歪，是他挖歪的，我没有扶正。'); L.push(h('tm_tree') ? '伯禽每天去量。他说树作弊，下过雨就长。' : h('tm_three') ? '你说三年。我没有跟伯禽说，我自己记着。' : '你那天什么也没说。我看见了，谢谢你。', '他要是到你那里，叫他把药喝了。', '平阳'); return L.join('\n'); }
  if (who === 'libai') { L.push(`${me}兄：`, '山我后来真去了。不高。云倒是有。'); L.push(...T(['tm_he_told', 'tm_he_hint', 'tm_he_kept']).slice(0, 1), ...T(['tm_saw', 'tm_said', 'tm_stay']).slice(0, 1), ...T(['tm_bearknown', 'tm_ping_told']).slice(0, 1)); L.push('腰没有弯。就是走久了，有点酸。', '白'); return L.join('\n'); }
  return '';
}
