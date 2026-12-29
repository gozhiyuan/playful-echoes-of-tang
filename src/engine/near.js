// 跟前好几样东西，提示亮哪一样。按“还差几米”比，越小越先：
//   要去的那样（goal）在手边，压过旁边的人；没有目标指着时，取最近、最正对的；碰过的让一让没碰过的。
// 人和热点同在一点又没有目标指着，算人的。走法模拟器（tools/test/routes/walker.mjs 的 shaded）照的也是这一条。
export const REACH = 1.9;   // 要去的东西，伸手差一点也算够得着（米）
/** o: {d 离几米, r 够得着几米, kind 'spot'|'man'|'hand'|'cat'|'crowd', goal, seen, pri 自己定的先后, turn 偏开正前方几弧度, now 这会儿亮着的就是它}；够不着给 Infinity */
export function score(o) {
  const r = o.goal && o.kind === 'spot' ? Math.max(o.r, REACH) : o.r; if (!(o.d < r)) return Infinity;
  const base = { spot: .15, man: 0, hand: .05, cat: 1.2, crowd: 1.4 }[o.kind] ?? .15;
  const goal = o.goal ? o.kind === 'man' ? -.3 : -.8 : 0, turn = o.d > .35 && o.turn != null ? .35 * (1 - Math.cos(o.turn)) / 2 : 0;
  return o.d + base + goal + (o.seen && !o.goal ? .25 : 0) + (o.pri || 0) * 1.5 + turn - (o.now ? .08 : 0);
}
/** 挑一样；都够不着给 null */
export function nearest(L) { let b = null, s = Infinity; for (const o of L) { const k = score(o); if (k < s) { s = k; b = o; } } return b; }
