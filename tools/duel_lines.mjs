// 校验诗句（字数/韵脚/句脚集合/重字/重复句），并随机拼诗供人审读：node tools/duel_lines.mjs [首数]
import { LINES, SPECIAL, SLEEP, FINALE, RHYMES, linesFor } from '../src/duel/lines.js';
import { MORE } from '../src/duel/lines_more.js';
import { allThemeLines } from '../src/duel/theme.js';
const FOOT = { yang: '霜光香裳凉塘苍墙黄廊长浆汤阳航皇肠觞床乡冈徉场狂忙藏浪忘量唐湘茫荒常桑央妨洋囊郎商堂粱行扬', you: '秋流愁楼头收浮舟留游休州洲悠酬幽忧畴遨', xian: '天前烟边圆弦连钱年眠船仙川然田千' };
let bad = 0, n = 0; const say = (...a) => { bad++; console.log('!', ...a); }, seen = new Map;
const ends = Object.fromEntries(Object.keys(FOOT).map((k) => [k, [new Set, new Set, new Set, new Set]]));
const one = (id, p, t, rh, own) => { if (!t) return; n++; if ([...t].length !== 5) say(id, p, t, '字数'); if (p % 2 && !FOOT[rh].includes(t[4])) say(id, p, t, '出韵', rh); for (const k of p % 2 ? [rh] : Object.keys(FOOT)) ends[k][p].add(t[4]); if (seen.has(t) && !own) say('重复句', t, id, seen.get(t)); seen.set(t, id); };
const base = { ...LINES, sleep: SLEEP };
for (const k in base) { base[k].forEach((t, p) => one(k, p, t, 'yang')); if (!MORE[k]) { say('缺第二批', k); continue; } MORE[k].forEach((a, p) => { if (a.length !== 2) say(k, p, '应有两句'); a.forEach((t, i) => one(k, p, t, i ? 'xian' : 'you')); }); }
for (const [id, p, t, r] of allThemeLines()) one(id, p, t, r);
for (const k in MORE) if (!base[k]) say('多出的牌', k);
for (const w in SPECIAL) for (const c in SPECIAL[w]) SPECIAL[w][c].forEach((t, p) => one(w + '.' + c, p, t, 'yang', 1));
for (const o of ['cheng', 'he']) for (const m in FINALE[o]) ends.yang[o === 'he' ? 3 : 1].add(FINALE[o][m][4]);
for (const k in ends) for (const [a, b] of [[1, 3], [0, 2]]) { const x = [...ends[k][a]].filter((c) => ends[k][b].has(c)); if (x.length) say('韵脚/句脚相交', RHYMES[k], a, b, x.join('')); }
console.log('卡', Object.keys(LINES).length, '句', n, '问题', bad);
const ids = Object.keys(LINES), N = +process.argv[2] || 0, R = Object.keys(RHYMES), pick = (a) => a[Math.random() * a.length | 0];
for (let i = 0; i < N; i++) { const h = [...ids].sort(() => Math.random() - .5).slice(0, 4), r = R[i % 3]; console.log(RHYMES[r], h.map((c, p) => pick(linesFor(c, p, r))).join('　')); }
