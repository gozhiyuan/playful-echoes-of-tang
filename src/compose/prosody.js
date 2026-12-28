// 看声律：把一首诗摊开，一个字一个字标出今音、平仄和这个位置该用什么。只列事实，不打分
import { tone, ru, pinyin, formOf, metre, rhyme } from './yun.js';
/** → 每句 { chars:[{c, py, mark:'P' 平|'Z' 仄|'D' 两读|'', ru, bad}], tail } */
export function prosody(P) {
  const K = P.kernel; return P.lines.map((L, i) => {
    const t = P.text(i), py = pinyin(t), bad = metre(t, K.qi, i, L.open).bad, open = i === 2 || L.open, r = open ? '' : rhyme([...t].at(-1), K.yun);
    return { chars: [...t].map((c, j) => ({ c, py: py[j], mark: tone(c) || '', ru: ru(c), bad: bad.includes(j) })), tail: open ? '' : r === 'in' ? '韵' : r === 'near' ? '邻韵' : '出韵', want: (formOf(K.qi, i, L.open) || '').replace(/P/g, '平').replace(/Z/g, '仄') };
  });
}
export const LEGEND = (P) => { const K = P.kernel, old = K.qi === '五古', y = [...K.yun].map((c) => `“${c}”`).join(''); return [
  `小字“入”是入声，算仄，今天的普通话里没有了。`,
  old ? `这一首押仄声韵${y}，是古体，不讲平仄，只管押韵。` : `押平水韵${y}部。每句第${K.qi[0] === '五' ? '二、四' : '二、四、六'}字和末一字管得严，别的字从宽。红的，是没合上的。`,
  '拼音是今天的念法，唐朝人不这么念。平仄照韵书推，个别字会有出入。'] };
