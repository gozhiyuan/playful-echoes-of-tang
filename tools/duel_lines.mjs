// 校验诗句（字数/韵脚集合/重字/重复句），并随机拼诗供人审读：node tools/duel_lines.mjs [首数]
import {LINES,SPECIAL,SLEEP,FINALE} from '../src/duel/lines.js';
const YANG='霜光香裳凉塘苍墙黄廊长浆汤阳航皇肠觞床乡冈徉场狂忙藏浪忘量唐湘茫荒常桑央妨洋囊郎商堂粱行扬';
let bad=0; const say=(...a)=>{bad++;console.log('!',...a)};
const ends=[new Set,new Set,new Set,new Set], seen=new Map;
const chk=(id,l)=>l.forEach((t,p)=>{ if(!t)return; if([...t].length!==5)say(id,p,t,'字数'); if(p%2&&!YANG.includes(t[4]))say(id,p,t,'出韵'); ends[p].add(t[4]); if(seen.has(t))say('重复句',t,id,seen.get(t)); seen.set(t,id);});
for(const k in LINES)chk(k,LINES[k]); chk('sleep',SLEEP);
for(const w in SPECIAL){const local=new Map(seen); for(const c in SPECIAL[w])SPECIAL[w][c].forEach((t,p)=>{if(!t)return;if([...t].length!==5)say(w,c,t,'字数');if(p%2&&!YANG.includes(t[4]))say(w,c,t,'出韵');ends[p].add(t[4]);if(local.has(t))say('重复',t)})}
for(const o of ['cheng','he'])for(const m in FINALE[o])ends[o=='he'?3:1].add(FINALE[o][m][4]);
for(const [a,b] of [[1,3],[0,2]]){const x=[...ends[a]].filter(c=>ends[b].has(c)); if(x.length)say('韵脚/句脚相交',a,b,x.join(''));}
console.log('卡',Object.keys(LINES).length,'句',Object.keys(LINES).length*4,'问题',bad);
const ids=Object.keys(LINES),n=+process.argv[2]||0;
for(let i=0;i<n;i++){const h=[...ids].sort(()=>Math.random()-.5).slice(0,4);console.log(h.map((c,p)=>LINES[c][p]).join('　'))}
