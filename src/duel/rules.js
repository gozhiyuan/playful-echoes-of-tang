// 斗诗规则核心：纯逻辑，无 DOM。界面与模拟器共用。
// 每句得分 = 墨 × 势。墨来自牌面，势来自诗的结构（起承转合）与酒。
export const MOODS = {
  hao:  { name:'豪', color:'#b23a28', deep:'#7d2418' },
  qing: { name:'情', color:'#c18a1f', deep:'#8a5e10' },
  jing: { name:'静', color:'#2f6288', deep:'#1f4461' },
  qi:   { name:'奇', color:'#35805f', deep:'#215842' },
};
export const CATS = { tian:'天', shui:'水', shan:'山', mu:'木', ren:'人' };
export const POS = ['起','承','转','合'];

const C = (name, cat, mood, ink, ch, ab, hidden) => ({ name, cat, mood, ink, ch, ab, hidden });
export const CARDS = {
  gudeng:C('孤灯','ren','jing',5,0,'shouye'),
  ziyan:C('紫烟','shan','qi',5,1), feiliu:C('飞流','shui','hao',6,1), yinhe:C('银河','tian','qi',7,1),
  gusong:C('古松','mu','jing',5,1), yunhai:C('云海','shan','jing',5,1),
  bailu:C('白鹿','mu','qi',7,1,'lingzong',1), hujiu:C('壶酒','ren','hao',5,1,'zizhen'),
  denghuo:C('灯火','ren','qing',5,2), mingyue:C('明月','tian','qing',7,2), mudan:C('牡丹','mu','qing',6,2),
  jingui:C('金龟','ren','hao',6,2), huxuan:C('胡旋','ren','qi',6,2), gusheng:C('鼓声','ren','hao',6,2),
  yingzi:C('影子','ren','jing',7,2,'suixing',1),
  kongshan:C('空山','shan','jing',6,3), fanjing:C('返景','tian','jing',6,3), qingtai:C('青苔','mu','jing',6,3),
  qingquan:C('清泉','shui','jing',6,3), qinsheng:C('琴声','ren','qing',7,3,'yuyin',1),
  huanghe:C('黄河','shui','hao',8,4), baifa:C('白发','ren','qing',7,4), luori:C('落日','tian','hao',7,4),
  qiufeng:C('秋风','tian','qing',6,4), changjian:C('长剑','ren','hao',8,4,'fengmang',1),
  chuncao:C('春草','mu','qing',6,5), fenghuo:C('烽火','tian','hao',7,5), jiashu:C('家书','ren','qing',8,5),
  hanya:C('寒鸦','mu','jing',6,5), luohua:C('落花','mu','qing',7,5,'piaoling',1),
  caiyun:C('彩云','tian','qi',7,6), qingzhou:C('轻舟','shui','hao',7,6), yuansheng:C('猿声','shan','qing',7,6),
  wanshan:C('万山','shan','hao',7,6),
  jiangyue:C('江月','shui','qi',8,7), guyan:C('孤雁','tian','qing',7,7), kongbei:C('空杯','ren','jing',6,7,'xingjiu'),
  dapeng:C('大鹏','tian','hao',9,7,'fuyao',1),
};
export const ABILITIES = {
  shouye:   ['守夜','作合句时，势 +0.5'],
  lingzong: ['灵踪','境随起句，处处可回响'],
  zizhen:   ['自斟','势 +0.5，添一分醉意'],
  suixing:  ['随形','情随前句，总能接上气脉'],
  yuyin:    ['余音','下一句势 +0.5'],
  fengmang: ['锋芒','同景相争，必胜'],
  piaoling: ['飘零','打出后多摸一张牌'],
  xingjiu:  ['空杯','酒意全消，每分化作 4 墨'],
  fuyao:    ['扶摇','作转句、合句时，墨 +8'],
};

// ---- 诗眼 ----
const has = (ids, ...opts) => opts.every(o => Array.isArray(o) ? o.some(x => ids.includes(x)) : ids.includes(o));
const all = m => c => c.lines.length === 4 && c.lines.every(l => l.mood === m);
const adj = (a, b) => c => { const n = c.lines.length, x = c.lines[n-1], y = c.lines[n-2]; return !!y && ((x.cat===a&&y.cat===b)||(x.cat===b&&y.cat===a)); };
const pair = (a, b) => c => has(c.ids, a, b) && (([].concat(a)).includes(c.last) || ([].concat(b)).includes(c.last));
export const COMBOS = {
  sanren:   { name:'对影成三', hint:'酒、月、影，同在一首', ink:14, mom:1, over:'yaoyue', t:c => has(c.ids,['hujiu','kongbei'],['mingyue','jiangyue'],'yingzi') },
  yaoyue:   { name:'举杯邀月', hint:'有酒，有月', ink:10, mom:.5, t:pair(['hujiu','kongbei'],['mingyue','jiangyue']) },
  tianhe:   { name:'天河倒泻', hint:'银河与飞流', ink:12, mom:.5, t:pair('yinhe','feiliu') },
  songquan: { name:'松泉漱玉', hint:'古松与清泉', ink:10, mom:.5, t:pair('gusong','qingquan') },
  buye:     { name:'上元不夜', hint:'灯火，配鼓声或胡旋', ink:10, mom:.5, t:pair('denghuo',['gusheng','huxuan']) },
  fanzhao:  { name:'空山返照', hint:'空山，配返景或青苔', ink:10, mom:.5, t:pair('kongshan',['fanjing','qingtai']) },
  changhe:  { name:'长河落日', hint:'黄河与落日', ink:12, mom:.5, t:pair('huanghe','luori') },
  qiushuang:{ name:'秋霜入镜', hint:'白发，配秋风或明月', ink:10, mom:.5, t:pair('baifa',['qiufeng','mingyue']) },
  tanjian:  { name:'弹剑作歌', hint:'长剑，配壶酒或鼓声', ink:12, mom:.5, t:pair('changjian',['hujiu','gusheng']) },
  fengshu:  { name:'烽火家书', hint:'烽火与家书', ink:12, mom:.5, t:pair('fenghuo','jiashu') },
  qingzhou: { name:'轻舟万里', hint:'轻舟，配万山、猿声或彩云', ink:12, mom:.5, t:pair('qingzhou',['wanshan','yuansheng','caiyun']) },
  fuyao:    { name:'扶摇直上', hint:'大鹏，配云海、秋风或万山', ink:12, mom:.5, t:pair('dapeng',['yunhai','qiufeng','wanshan']) },
  qingdeng: { name:'青灯一卷', hint:'孤灯，配家书、影子或琴声', ink:10, mom:.5, t:pair('gudeng',['jiashu','yingzi','qinsheng']) },
  haoqi:    { name:'豪气干云', hint:'四句皆豪', ink:18, mom:1.5, t:all('hao') },
  rouchang: { name:'柔肠百转', hint:'四句皆情', ink:18, mom:1.5, t:all('qing') },
  wanlai:   { name:'万籁俱寂', hint:'四句皆静', ink:18, mom:1.5, t:all('jing') },
  shenlai:  { name:'神来之笔', hint:'四句皆奇', ink:18, mom:1.5, t:all('qi') },
  baigan:   { name:'百感交集', hint:'一首诗里，豪情静奇俱全', ink:10, mom:.5, t:c => c.lines.length===4 && new Set(c.lines.map(l=>l.mood)).size===4 },
  wanxiang: { name:'气象万千', hint:'四句四景，无一相同', ink:10, mom:.5, t:c => c.lines.length===4 && new Set(c.lines.map(l=>l.cat)).size===4 && c.lines.every(l=>l.cat) },
  shuitian: { name:'水天一色', hint:'天与水，相邻两句', ink:6, mom:0, t:adj('tian','shui') },
  shanshui: { name:'高山流水', hint:'山与水，相邻两句', ink:6, mom:0, t:adj('shan','shui') },
};

export const DRUNK_INK = [0,1,2,4,6,9,12];
export const DRUNK_NAME = ['清醒','微醺','微醺','半醉','半醉','烂醉','烂醉'];
export const RISK = [0,0,0,.15,.35,.6,.85];
export const HAND = 5;
const LEND = ['gudeng','gusong','hujiu','ziyan','yunhai','feiliu','mingyue','qingquan','denghuo','qiufeng'];
const r1 = x => Math.round(x*10)/10;

export function fillDeck(images) {            // 不足 10 张时，用基础卡垫上（标为“借”）
  const own = [...new Set((images||[]).filter(id => CARDS[id]))], out = own.map(id => ({id}));
  for (const id of LEND) if (out.length < 10 && !own.includes(id)) out.push({id, lent:true});
  return out;
}
export function autoDeck(images, max = 12) {  // 推荐诗囊：墨高者先，兼顾情与境的搭配
  const own = [...new Set((images||[]).filter(id => CARDS[id]))];
  if (own.length <= max) return own;
  const pick = [];
  while (pick.length < max) {
    let best=null, bv=-1e9;
    for (const id of own) if (!pick.includes(id)) {
      const c = CARDS[id]; let v = c.ink*1.3 + (c.ab?3:0);
      for (const p of pick) { const q=CARDS[p]; if (q.mood===c.mood) v+=.7; if (q.cat===c.cat) v+=.7; }
      v -= 1.1*Math.max(0, pick.filter(p=>CARDS[p].mood===c.mood).length-3) + 1.1*Math.max(0, pick.filter(p=>CARDS[p].cat===c.cat).length-3);
      for (const k in COMBOS) if (COMBOS[k].ink>=10) { const f=x=>COMBOS[k].t({ids:x,last:id,lines:[]}); if (f([...pick,id])&&!f(pick)) v+=2.5; }
      if (v>bv) { bv=v; best=id; }
    }
    pick.push(best);
  }
  return pick;
}

// 计算某张牌落在此处的得分。side: {lines,streak,drunk,cups,echo,combos:Set(本首已触发)}
export function evalLine(side, id, rule = {}) {
  const pos = side.lines.length, L = side.lines, prev = L[pos-1], first = L[0], tags = [];
  if (id === 'sleep') return { id, pos, cat:null, mood:null, ink:0, mom:0, score:0, tags:[{id:'sleep',label:'醉倒'}], combos:[], linked:false };
  const h = side.heart || {}, hb = k => Math.min(4, Math.max(0, (h[k]||1) - 2)); // 四心：3 起生效，至多 +4 墨
  const add = (i, label, ink, mom, k) => tags.push({ id:i, label, ink:ink||0, mom:mom||0, k });
  if (id === 'liubai') {
    const q = L.filter(l => l.mood === 'jing').length;
    add('liubai','留白', 4+3*q, .5 + .5*q);
    if (side.still) add('still','入静',0,.5);
    return fin({ id, pos, cat:null, mood:'jing', tags, combos:[], linked:true });
  }
  const c = CARDS[id]; let { cat, mood } = c;
  if (c.ab==='suixing' && prev && prev.mood) mood = prev.mood;
  if (c.ab==='lingzong' && first && first.cat) cat = first.cat;
  let linked = false;
  if (pos===1 && mood===first.mood) { add('qimai','气脉', hb('qing'), 1); linked = true; }
  if (pos===2 && mood!==L[0].mood && mood!==L[1].mood) { add('qifeng','奇峰', hb('qi'), 1 + (rule.quirk==='spin'?.5:0)); linked = true; }
  if (pos===3 && cat===first.cat && cat) { add('huixiang','回响', hb('jing'), 1.5); linked = true; }
  if (prev && prev.cat && prev.cat===cat && prev.mood!==mood) { add('duizhang','对仗', rule.quirk==='craft'?10:5, rule.quirk==='craft'?.5:0); linked = true; }
  // 诗眼
  const lines = [...L, {id,cat,mood}], ids = lines.map(l=>l.id), done = side.combos || new Set, combos = [];
  for (const k in COMBOS) { const cb = COMBOS[k]; if (done.has(k) || combos.some(x=>COMBOS[x].over===k)) continue; if (cb.t({lines,ids,last:id})) combos.push(k); }
  for (const k of combos) { add('combo:'+k, COMBOS[k].name, COMBOS[k].ink, COMBOS[k].mom); linked = true; }
  // 立意：这一句的情落在题上；末句收得住，便是题眼
  if (side.theme) { const on = lines.filter(l => side.theme.moods.includes(l.mood)).length; if (side.theme.moods.includes(mood)) add('theme', pos===3&&on>=3?'题眼':'切题', pos===3&&on>=3?4:2, pos===3&&on>=3?.5:0); }
  // 牌的脾气
  if (c.ab==='shouye' && pos===3) add('ab','守夜',0,.5);
  if (c.ab==='fuyao' && pos>=2) add('ab','扶摇',8,0);
  if (c.ab==='xingjiu' && side.drunk>0) add('ab','空杯',4*side.drunk,0);
  if (c.ab==='zizhen') add('ab','自斟',0,.5);
  if (side.echo) add('echo','余音',0,.5);
  // 酒
  if (side.cups) add('wine', side.cups>1?'酒×'+side.cups:'酒', side.cups*Math.min(3,hb('hao')), .5*side.cups);
  if (side.drunk) add('drunk', DRUNK_NAME[side.drunk], DRUNK_INK[side.drunk]);
  if (side.still) add('still','入静',0,.5);
  // 场上的规矩
  if (rule.quirk==='silence' && mood==='jing') add('rule','静',4,0);
  if (rule.quirk==='song' && (cat==='shan'||cat==='mu')) add('rule','山歌',4,0);
  if (rule.quirk==='chat' && side.him && side.him.mood===mood) add('rule','接话',5,0);
  if (side.boost) add('boost', side.boost.label, side.boost.ink, side.boost.mom);
  if (side.flat) add('flat','',side.flat,0);
  if (side.surge) add('surge','一气',0,side.surge);
  if (linked && side.streak>=1) add('streak','连珠×'+(side.streak+1), Math.min(10,2*side.streak), 0);
  return fin({ id, pos, cat, mood, tags, combos, linked, base:c.ink });
  function fin(o) {
    o.base ??= 6; let ink=o.base, mom=1; for (const t of tags) { ink+=t.ink; mom+=t.mom; }
    o.ink=Math.max(1,ink); o.mom=r1(mom); o.score=Math.round(o.ink*o.mom); return o;
  }
}
// 同景相争：同写一境，高者夺景（对方这句作废），低者减半
export function contest(you, him) {
  if (!you.cat || !him.cat || you.cat!==him.cat || !him.score || !you.score) return null;
  const ya = CARDS[you.id]?.ab==='fengmang', ha = CARDS[him.id]?.ab==='fengmang';
  if (ya!==ha) return ya?'win':'lose';
  return you.score>=him.score?'win':'lose';
}
export function outcome(you, him) {
  const c = contest(you, him); let y=you.score, h=him.score;
  if (c==='win') h=0; if (c==='lose') y=Math.round(y/2);
  return { contest:c, you:y, him:h, delta:y-h };
}

// 在现有手牌里把整首诗余下的句位推演一遍，取总分最高的走法
function plan(side, ids, rule, depth) {
  let best = { v:-1, id:null };
  for (const id of ids) {
    const e = evalLine(side, id, rule); let v = e.score;
    if (depth>1 && side.lines.length<3) {
      const s2 = { ...side, lines:[...side.lines,e], streak:e.linked?side.streak+1:0, cups:0, echo:CARDS[id].ab==='yuyin', boost:null, still:false, combos:new Set([...side.combos,...e.combos]) };
      const rest = ids.filter(x=>x!==id); if (rest.length) v += .8*plan(s2, rest, rule, depth-1).v;
    }
    if (v>best.v) best={v,id};
  }
  return best;
}
export { plan };

const shuffle = (a, r) => { for (let i=a.length-1;i>0;i--) { const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function mkSide(deck, heart, r) {
  return { pile:shuffle(deck.map(c=>({...c})), r), discard:[], hand:[], lines:[], combos:new Set, streak:0, drunk:0, cups:0, echo:false, boost:null, still:false, heart, total:0 };
}

export class DuelCore {
  // opp: opponents.js 的配置；deck: [{id,lent?}]
  constructor({ opp, deck, heart, rng = Math.random, owned = [] }) {
    Object.assign(this, { opp, rng, rule:{quirk:opp.quirk}, no:0, bar:0, max:opp.bar||120, poems:opp.poems||3, log:[], blankUsed:false, owned });
    this.you = mkSide(deck, heart, rng);
    this.him = mkSide(opp.deck.map(id=>({id})), null, rng);
    this.maxCh = Math.max(1, ...deck.filter(c=>!c.lent).map(c=>CARDS[c.id].ch));
  }
  draw(s, n = 1, avoid) {
    const got=[];
    while (n-- > 0) {
      if (!s.pile.length && s.discard.length) s.pile = shuffle(s.discard.splice(0), this.rng);
      if (!s.pile.length) break;
      let i = s.pile.length-1; if (avoid) while (i>0 && s.pile[i].id===avoid) i--;
      if (avoid && s.pile[i].id===avoid) break;
      const c = s.pile.splice(i,1)[0]; s.hand.push(c); got.push(c);
    }
    return got;
  }
  startPoem() {
    this.no++; this.blankUsed=false;
    for (const s of [this.you,this.him]) {
      for (const l of s.lines) if (l.card) s.discard.push(l.card);
      s.lines=[]; s.combos=new Set; if (this.no>1) s.drunk=Math.max(0,s.drunk-1);
      this.draw(s, HAND-s.hand.length);
    }
    this.phase = this.opp.phases ? this.opp.phases[this.no-1] : null;
    if (this.phase && this.phase.drunk) this.him.drunk=Math.min(6,this.him.drunk+this.phase.drunk);
  }
  // 对手落笔
  oppTurn() {
    const s=this.him, o=this.opp, pos=s.lines.length, ph=this.phase||{};
    s.flat=(o.flat||0)+(ph.flat||0)-(o.quirk==='joke'?Math.round(Math.max(0,this.bar)/18):0); s.cups=0; s.surge=0; let drank=false;
    if (this.rng() < (ph.drink ?? o.drink ?? 0)) { drank=true; s.cups=1; if (s.drunk<6) s.drunk++; }
    if (ph.sleep && s.drunk>=6 && this.rng()<ph.sleep) { const e=evalLine(s,'sleep',this.rule); s.lines.push(e); s.drunk=2; s.streak=0; this.cur=this.you.him=e; return {line:e,drank,slept:true}; }
    if (ph.surge && pos>=2) s.surge=ph.surge;
    if (o.quirk==='silence' && pos===3 && this.rng()<.5) { const e=evalLine(s,'liubai',this.rule); s.lines.push(e); s.streak++; s.flat=0; this.cur=this.you.him=e; return {line:e,blank:true}; }
    const ban=new Set(this.you.hand.map(c=>c.id)); let ids=[...new Set(s.hand.map(c=>c.id))].filter(i=>!ban.has(i));
    if (!ids.length) { const c={id:o.deck.find(i=>!ban.has(i)&&!s.lines.some(l=>l.id===i))||'denghuo',temp:true}; s.hand.push(c); ids=[c.id]; }
    const id = this.rng() < (ph.skill ?? o.skill) ? plan(s,ids,this.rule,2).id : ids[Math.floor(this.rng()*ids.length)];
    const e=evalLine(s,id,this.rule); this.commit(s,e); this.cur=e;
    this.you.him=e;
    return {line:e,drank};
  }
  commit(s, e) {
    const i=s.hand.findIndex(c=>c.id===e.id); if (i>=0) { e.card=s.hand.splice(i,1)[0]; if (e.card.temp) e.card=null; }
    const ab=CARDS[e.id]?.ab;
    s.lines.push(e); e.combos.forEach(k=>s.combos.add(k)); s.streak=e.linked?s.streak+1:0;
    s.cups=0; s.echo=ab==='yuyin'; s.boost=null; s.still=false; s.surge=0;
    if (ab==='xingjiu') s.drunk=0; if (ab==='zizhen') s.drunk=Math.min(6,s.drunk+1);
    this.draw(s, 1+(ab==='piaoling'?1:0));
  }
  // 你这边，看牌不落笔
  preview(id) { const e=evalLine(this.you,id,this.rule); return { ...e, out:this.cur?outcome(e,this.cur):null }; }
  risk() { const t=Math.max(0,(this.you.heart?.hao||1)-3)*.03; return Math.max(0, RISK[this.you.drunk]-(this.you.drunk<6?t:0)); }
  // 饮一杯：整手换过，下一句势 +0.5；醉意 +1；可能醉倒
  drink() {
    const s=this.you, risk=this.risk();
    if (risk && this.rng()<risk) { s.drunk=1; s.cups=0; return {bust:true}; }
    s.drunk=Math.min(6,s.drunk+1); s.cups++; s.still=false;
    const old=s.hand.splice(0); if (!s.pile.length) s.pile=shuffle(s.discard.splice(0),this.rng);
    // 先从牌堆摸，再把旧牌洗回
    this.draw(s,HAND,this.cur?.id); s.pile=shuffle([...s.pile,...old],this.rng); this.draw(s,HAND-s.hand.length,this.cur?.id);
    return {bust:false,risk};
  }
  // 烂醉：一张手牌自己变了样
  morph() {
    const s=this.you; if (s.drunk<5 || !s.hand.length) return null;
    const ban=new Set([...s.hand.map(c=>c.id),...s.lines.map(l=>l.id),this.cur?.id]);
    const pool=Object.keys(CARDS).filter(k=>!ban.has(k) && (this.owned.includes(k) || (CARDS[k].ch<=this.maxCh && !CARDS[k].hidden && k!=='yinhe')));
    if (!pool.length) return null;
    const i=Math.floor(this.rng()*s.hand.length), from=s.hand[i].id, to=pool[Math.floor(this.rng()*pool.length)];
    s.hand[i]={id:to,morph:true}; return {i,from,to};
  }
  // 贺知章讲笑话：笑出声（势 +0.5，但一张牌笑飞了）或忍住（墨 +5）
  joke(laugh) {
    const s=this.you; if (!laugh) { s.boost={label:'忍笑',ink:5,mom:0}; return null; }
    s.boost={label:'笑场',ink:0,mom:.5}; const i=Math.floor(this.rng()*s.hand.length), from=s.hand.splice(i,1)[0]; if (!from) return null;
    this.draw(s,1); s.pile.unshift(from); return { from:from.id, to:s.hand[s.hand.length-1]?.id };
  }
  play(id) {
    const s=this.you, e=evalLine(s,id,this.rule);
    if (id==='sleep') { s.lines.push(e); s.streak=0; s.cups=0; s.boost=null; s.still=false; }
    else if (id==='liubai') { this.blankUsed=true; s.lines.push(e); s.streak++; s.cups=0; s.echo=false; s.boost=null; s.still=false; }
    else this.commit(s,e);
    const him=this.cur, out=outcome(e,him); e.eff=out.you; him.eff=out.him;
    s.total+=out.you; this.him.total+=out.him;
    this.bar=Math.max(-this.max,Math.min(this.max,this.bar+out.delta));
    const ev={ line:e, him, ...out, bar:this.bar };
    if (this.opp.quirk==='feast') { // 宴席规矩：差得远了，罚酒
      if (out.delta<=-22) { s.drunk=Math.min(6,s.drunk+1); s.cups++; ev.penalty='you'; }
      else if (out.delta>=22) { this.him.drunk=Math.min(6,this.him.drunk+1); ev.penalty='him'; }
    }
    return ev;
  }
  endPoem() {
    const y=this.you.lines.reduce((a,l)=>a+l.eff,0), h=this.him.lines.reduce((a,l)=>a+l.eff,0);
    const over=this.no>=this.poems || Math.abs(this.bar)>=this.max;
    return { you:y, him:h, over, ko:over&&this.no<this.poems, result:this.bar>=0?'win':'lose' };
  }
}
