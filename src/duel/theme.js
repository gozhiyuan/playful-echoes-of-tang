// 立意：动笔前先定这首诗要说什么。意思定了，末句就往那里收；写完按四样评一遍，再给一次推敲的机会。
export const THEMES = {
  bie: { name: '惜别', ask: '舍不得一个人', moods: ['qing', 'jing'] },
  da:  { name: '放达', ask: '什么都看得开', moods: ['hao', 'qi'] },
  du:  { name: '独处', ask: '只剩自己，也好', moods: ['jing', 'qi'] },
  jiu: { name: '流年', ask: '日子过去了', moods: ['qing', 'hao'] },
  gui: { name: '思归', ask: '想回去', moods: ['qing', 'jing'] },
};
// 末句：题意 × 景（天水山木人）× 韵（阳 尤 先）。每句自己就读得通，不靠前文
const END = {
  bie: { tian: '月送远帆航,云送故人舟,月照送君船', shui: '流水断人肠,江水不能留,逝水载离船', shan: '山隔水茫茫,青山代我留,山外又经年', mu: '柳短系离肠,折柳系行舟,柳色上离船', ren: '君去莫相忘,一醉为君留,再会是何年' },
  da:  { tian: '天大任徜徉,天阔任遨游,醉卧白云眠', shui: '散发弄沧浪,散发坐渔舟,听水枕江眠', shan: '踏歌过北冈,看山又一州,看山不计年', mu: '花落也无妨,花下百忧休,花下醉陶然', ren: '一笑又何妨,大笑过沧洲,得意便欣然' },
  du:  { tian: '月到小绳床,月下自悠悠,月照一人眠', shui: '水静两相忘,照水一身幽,听水自成眠', shan: '山门草半荒,山深事事幽,空山自在眠', mu: '竹影一方床,竹里一窗幽,松下枕书眠', ren: '闭户百忧忘,无客亦无忧,闭户自怡然' },
  jiu: { tian: '今月照沧桑,月照旧扬州,明月自年年', shui: '流水自茫茫,流水几时休,水去不知年', shan: '山见几沧桑,青山看九州,青山一万年', mu: '老树半边荒,花谢忆同游,花落又三年', ren: '少年今渐忘,旧友几人留,回首是华年' },
  gui: { tian: '望月即思乡,望月上归舟,望月未成眠', shui: '归梦下潇湘,水驿待归舟,江上问归船', shan: '山后是家乡,山远路悠悠,山下旧家田', mu: '草绿又思乡,叶落旧汀洲,桑熟故园田', ren: '有梦夜还乡,客久梦并州,何日买归船' },
};
// 承句：只管接景，不抢题意；推敲时可换
const LINK = {
  tian: ['晚来天色苍,云破漏微光', '暮云天际浮,星低近小楼', '天低落照边,云开月半圆'], shui: ['水面起微凉,雨打小池塘', '水带落花流,小雨一江秋', '雨脚乱如弦,水气白如烟'],
  shan: ['山影落池塘,石径夜生凉', '山高瘦入秋,岭上白云浮', '山色淡于烟,山路入云边'], mu: ['竹影过东墙,荷叶半池香', '叶响一庭秋,柳絮扑高楼', '花影落琴弦,柳色淡如烟'], ren: ['隔院煮茶香,笑语满回廊', '何人夜倚楼,有客坐船头', '笑语落灯前,夜话小炉边'],
};
const R = { yang: 0, you: 1, xian: 2 };
export const endLine = (theme, cat, rhyme) => END[theme]?.[cat]?.split(',')[R[rhyme]];
export const linkLines = (cat, rhyme) => LINK[cat]?.[R[rhyme]].split(',') || [];
/** 全部新句，给校验和字体用：[标识, 句位, 句, 韵] */
export const allThemeLines = () => [...Object.entries(END).flatMap(([t, o]) => Object.entries(o).flatMap(([c, s]) => s.split(',').map((x, i) => [t + '.' + c, 3, x, Object.keys(R)[i]]))), ...Object.entries(LINK).flatMap(([c, a]) => a.flatMap((s, i) => s.split(',').map((x) => ['承.' + c, 1, x, Object.keys(R)[i]])))];
export const RHYME_CHARS = { yang: '霜光香裳凉塘苍墙黄廊长浆汤阳航皇肠觞床乡冈徉场狂忙藏浪忘量唐湘茫荒常桑央妨洋囊郎商堂粱行扬方旁房王伤章张忧亡', you: '秋流愁楼头收浮舟留游休州洲悠酬幽忧畴遨求羞眸钩丘牛由侯柔', xian: '天前烟边圆弦连钱年眠船仙川然田千先泉莲怜传缘全贤偏鲜颠巅' };

/** 四样评语。L=这首诗的四句（evalLine 结果），fresh=头一回写出的句数 */
export function judge(L, theme, fresh) {
  const on = theme ? L.filter((l) => THEMES[theme].moods.includes(l.mood)).length : 0, has = (id) => L.some((l) => l.tags?.some((t) => t.id === id)), ties = ['qimai', 'huixiang', 'duizhang'].filter(has).length + Math.min(2, L.flatMap((l) => l.combos).length), form = ['qimai', 'qifeng', 'huixiang'].filter(has).length;
  return [
    theme && { k: 'yi', n: '立意', v: on, t: ['写到别处去了', '只沾着一点边', '意思到了一半', '切题', '句句在题'][on] },
    { k: 'mai', n: '意脉', v: Math.min(4, ties + 1), t: ['四样东西，各说各的', '有一处接上了', '前后有照应', '一气贯通'][Math.min(3, ties)] },
    { k: 'fa', n: '章法', v: form + 1, t: ['平着走到底', '起承转合，占了一样', '起承转合，占了两样', '起承转合，俱全'][form] },
    { k: 'xin', n: '新意', v: fresh, t: ['都是写过的话', '有一句新的', '新旧各半', '多半是新句', '没有一句写过'][fresh] },
  ].filter(Boolean);
}
/** 各人看重的一样，和他夸哪句、挑哪句。{l}=句子 */
export const TASTE = {
  tutorial:   { k: 'xin', w: '敢不敢写', best: ['“{l}”，这句借我三天。', '“{l}”！瀑布都没想到。'], weak: ['“{l}”……你自己信吗？', '“{l}”软了。换一句，我等你。'] },
  hezhizhang: { k: 'xin', w: '有没有趣', best: ['“{l}”，下酒！', '“{l}”，老夫要写在扇子上！'], weak: ['“{l}”嘛，得就着两杯酒听。', '“{l}”，牙缝里还差点味道。'] },
  wangwei:    { k: 'yi',  w: '多不多余', best: ['“{l}”。……留着。', '“{l}”，听见了。'], weak: ['“{l}”，字还在响。', '“{l}”，可以再轻些。'] },
  libai:      { k: 'xin', w: '胆气',     best: ['“{l}”，有我三分狂气！', '“{l}”，这句我倒从未想过。'], weak: ['“{l}”，这句少了酒！', '“{l}”，没站上桌子写的吧？'] },
  dufu:       { k: 'fa',  w: '章法',     best: ['“{l}”，一个字也挪不动。', '“{l}”，我抄在账本背面了。'], weak: ['“{l}”，第三个字我想了很久。你也想想？', '“{l}”再改一遍，会好的。'] },
  woodcutter: { k: 'mai', w: '顺不顺嘴', best: ['“{l}”，挑着担也能唱！'], weak: ['“{l}”，拗口，喊不出去。'] },
  huji:       { k: 'mai', w: '踩不踩点', best: ['“{l}”，这句能跳！'], weak: ['“{l}”，这儿踩空了一脚。'] },
  peidi:      { k: 'yi',  w: '说没说清', best: ['“{l}”，我也想说这个，让你先说了！'], weak: ['“{l}”，然后呢？然后呢？'] },
};
/** 推敲之后，听他一句。own=玩家自己写的；ok=押上了韵 */
export function onRevise(who, text, own, ok) {
  const W = { libai: ['好！这一换，像换了一碗酒。', '你写的？……拿来，我署名。', '不押韵。不押就不押，谁管得着！'], tutorial: ['咦，活了。', '自己想的？你别骗我！', '韵跑了！追啊！……算了，它跑得好看。'], wangwei: ['嗯。安了。', '是你的话。', '韵不在这儿。意思在。'], dufu: ['对，就是这个字。', '是你自己的话，这最难得。', '韵脚松了些。……可我舍不得让你改。'], hezhizhang: ['改得好！该罚我一杯！', '自家酿的！比店里的冲！', '跑调了！跟老夫的乡音一样，改它做甚！'], peidi: ['这样顺多了！', '你自己写的？我要抄一份！', '不押韵也好听！真的！'], huji: ['这回踩上了。', '你自己的话，我反倒听得懂。', '拍子不对，味道对。'], woodcutter: ['顺了！', '自己编的？那才叫山歌！', '不押也响！'] }[who] || ['好。', '好。', '也好。'];
  const key = own && [['酒', { libai: '有个“酒”字。先记你一功。', hezhizhang: '有酒！好诗！' }], ['月', { libai: '写月亮，也不先跟我说一声。' }], ['家', { dufu: '……“家”字。这一字，我不敢改。' }], ['人', { wangwei: '有人在。也好。' }]].find(([c, m]) => text.includes(c) && m[who]);
  return key && ok ? key[1][who] : W[!own ? 0 : ok ? 1 : 2];
}
