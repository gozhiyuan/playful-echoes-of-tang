// 无界面平衡模拟：node tools/duel_sim.mjs [每格局数=600]
import {DuelCore,fillDeck,autoDeck,plan,evalLine,contest,CARDS,COMBOS} from '../src/duel/rules.js';
import {OPPONENTS} from '../src/duel/opponents.js';
const N=+process.argv[2]||600;
const upto=(ch,frac=1)=>Object.keys(CARDS).filter(k=>CARDS[k].ch<=ch&&!CARDS[k].hidden).filter((_, i)=>frac===1||i%Math.round(1/(1-frac))!==0);
const sets={tutorial:['gudeng','hujiu','ziyan'],woodcutter:['gudeng','hujiu','ziyan'],hezhizhang:upto(1).concat('denghuo','jingui'),huji:upto(2),wangwei:upto(3),peidi:upto(2).concat('kongshan'),libai:upto(4),dufu:upto(4)};
const hearts={tutorial:1,woodcutter:1,hezhizhang:2,huji:2,wangwei:3,peidi:3,libai:4,dufu:4};
const uniq=a=>[...new Set(a)];
const greedy=(c,s)=>uniq(s.hand.map(x=>x.id)).map(id=>({id,p:c.preview(id)})).sort((a,b)=>b.p.out.delta-a.p.out.delta)[0].id;
const rand=(c,s)=>s.hand[Math.floor(Math.random()*s.hand.length)].id;
const strat={
  '随机':{drink:.05,pick:rand},
  // 普通新手：多半看着亮的牌打，三成凭喜欢出，偶尔喝酒
  '新手':{drink:.15,pick:(c,s)=>Math.random()<.45?rand(c,s):greedy(c,s),still:.3},
  '贪心':{drink:0,pick:greedy},
  '聪明':{still:.8,blank:1,drinkIf:(c,s)=>{const b=plan(s,s.hand.map(x=>x.id),c.rule,2).v;return c.risk()<.12&&(s.drunk<3||b<25)},
    pick:(c,s)=>{let b=null;for(const id of uniq(s.hand.map(x=>x.id))){const e=c.preview(id);const left=s.hand.map(x=>x.id).filter(x=>x!==id);const s2={...s,lines:[...s.lines,e],streak:e.linked?s.streak+1:0,cups:0,boost:null,still:false,echo:false,combos:new Set([...s.combos,...e.combos])};const f=s.lines.length<3&&left.length?plan(s2,left,c.rule,2).v:0;const v=e.out.delta+.75*f;if(!b||v>b.v)b={id,v}}return b.id}},
};
const cb={};
function run(opp,st){const c=new DuelCore({opp:OPPONENTS[opp],deck:fillDeck(autoDeck(sets[opp])),owned:sets[opp],heart:{hao:hearts[opp],qing:hearts[opp],jing:hearts[opp],qi:hearts[opp]}});let r;const S=strat[st];
  do{c.startPoem();for(let i=0;i<4;i++){
    if(c.opp.quirk==='joke'&&(i===2||(i===0&&c.no>1)))c.joke(Math.random()<.5);
    c.oppTurn();c.morph();c.you.still=c.opp.quirk==='silence'&&Math.random()<(S.still||0);let bust=false;
    let g=0;while(g++<3&&(S.drinkIf?S.drinkIf(c,c.you):Math.random()<S.drink)){if(c.drink().bust){bust=true;break}}
    let id=bust?'sleep':S.pick(c,c.you);
    if(!bust&&S.blank&&c.opp.quirk==='silence'&&i>1&&!c.blankUsed&&c.preview('liubai').out.delta>c.preview(id).out.delta)id='liubai';
    const e=c.play(id);e.line.combos.forEach(k=>cb[k]=(cb[k]||0)+1);
  }r=c.endPoem()}while(!r.over);return {w:r.result==='win',ko:r.ko,bar:c.bar,n:c.no,ys:c.you.total/c.no/4,hs:c.him.total/c.no/4}}
const pct=x=>(100*x).toFixed(0).padStart(4)+'%';
console.log('对手'.padEnd(10),Object.keys(strat).map(s=>s+' 胜率/提前收/我均/他均').join(' | '));
for(const o of ['tutorial','woodcutter','hezhizhang','huji','wangwei','peidi','libai','dufu']){const row=[];for(const s in strat){const R=Array.from({length:s==='聪明'?Math.ceil(N/4):N},()=>run(o,s));const m=f=>R.reduce((a,r)=>a+f(r),0)/R.length;row.push(`${pct(m(r=>+r.w))} ${pct(m(r=>+r.ko))} ${m(r=>r.ys).toFixed(0)}/${m(r=>r.hs).toFixed(0)}`)}console.log(o.padEnd(12),row.join('  |  '))}
if(process.argv[3])console.log('诗眼频次',Object.entries(cb).sort((a,b)=>b[1]-a[1]).map(([k,v])=>COMBOS[k].name+v).join(' '));
