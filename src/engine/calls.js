// 路上的话：走到哪儿听见什么。不拦人，不停脚，字浮在下半边，几秒就走。章节里写 calls：
//   { id, who:'樵夫'|人物 id|'me', say, at:点名, r:多近算听见（米）, era, if, ms }      每一条只响一回，记在 flags['_c_章_id']
export function overhear(g) {
  const L = g.chapter?.calls, w = g.world, p = g.pl?.pos; if (!L || !p || g.fast || g.ui._bq) return; // 上一句还没散，这一句先等着

  for (const c of L) { const k = `_c_${g.chapter.id}_${c.id}`, F = g.state.flags; if (F[k] || (c.era != null && c.era !== w.era) || !g.has(c.if)) continue; const q = w.points[c.at]; if (!q || Math.hypot(q.x - p.x, q.z - p.z) > c.r) continue; F[k] = true; if (c.sfx) g.audio.sfx(c.sfx, .5); g.bark(c.who, c.say, c.ms || linger(c.say)); return; }
}
/** 一句话浮多久：按每秒七个字读完，再留一会儿 */
export const linger = (t) => 1100 + t.length * 145;
