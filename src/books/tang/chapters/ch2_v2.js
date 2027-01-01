// 第二章 长安（V2 长卷 'changan'）。剧本 ch2_v2.story。开发时地址加 ?v2=ch2。
// 743 上元夜是默认层；揭开是 757 春的废墟，只有痕迹，没有熟人（熟人留给第五章）。
// 时辰 4：贺知章在 hour>=3，杜甫 hour>=2，王维晁衡 1–3，李白 hour<=2。玩法 @mode duiying（modes/duiying_s.js）。
const D = '!flag.c2_drank', FREE = 'flag.c2_free && ' + D;
export default {
  ready: true, id: 'ch2', no: '第二章', title: '长安', sub: '天宝二年 · 上元夜 · 长安',
  scroll: 'changan', world: '3d', scene: 'changan', variant: 'sheng', spawn: 'start', time: 'dusk', weather: 'none', music: 'changan', battery: 38,
  models: ['libai_mid', 'xiaoman_child', 'huji', 'hezhizhang', 'dufu', 'villager_m', 'wangwei', 'chaoheng'],
  start: 'ch2_start', paint: 'full', hours: 4, letters: ['libai', 'xiaoman'], juan: { to: 108, pics: ['cg/c2_lamps', 'cg/c2_wall', 'cg/c2_bye'] },
  actors: [
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'gd_lb', pose: 'sleep', era: 743, if: 'flag.c2_leaving', talk: 'ch2_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'gd_lb', pose: 'sit', era: 743, if: 'flag.c2_wait && ' + D, talk: 'ch2_wait_l', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'gd_lb', pose: 'sit', era: 743, if: 'flag.c2_free && (hour<3 || flag.c2_drank)', talk: 'ch2_libai', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_child', at: 'gd_gate', pose: 'idle', era: 743, if: 'flag.c2_leaving', talk: 'ch2_xiaoman', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_child', at: 'stall', pose: 'idle', era: 743, talk: 'ch2_xiaoman', wander: 0 },
    { id: 'laoru', name: '老儒', model: 'laoru', at: 'laoru', pose: 'point', era: 743, if: '!flag.c2_lesson', talk: 'ch2_xiaoman', wander: 0 },
    { id: 'huji', name: '胡姬', model: 'huji', at: 'huji', pose: 'idle', era: 743, talk: 'ch2_huji', wander: 0 },
    { id: 'hezhizhang', name: '贺知章', model: 'hezhizhang', at: 'hz', pose: 'sit', era: 743, if: 'hour>2 && ' + FREE, talk: 'ch2_he', wander: 0 },
    { id: 'dufu', name: '看榜的人', model: 'dufu', at: 'dufu', pose: 'back', era: 743, if: 'hour>1 && !flag.dufu_early && ' + FREE, talk: 'ch2_dufu', wander: 0 },
    { id: 'shisheng', name: '石生', model: 'shisheng', at: 'shisheng', pose: 'idle', era: 743, talk: 'ch2_shi', wander: 0 },
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'ww', pose: 'sit', era: 743, if: 'hour>0 && hour<4 && ' + FREE, talk: 'ch2_ww', wander: 0 },
    { id: 'chaoheng', name: '晁衡', model: 'chaoheng', at: 'ch', pose: 'back', era: 743, if: 'hour>0 && hour<4 && ' + FREE, talk: 'ch2_ww', wander: 0 },
  ],
  hotspots: [
    { id: 'slab', at: 'slab', r: 1.6, era: 743, label: '石板', node: 'ch2_slab', if: FREE },
    { id: 'toys', at: 'toys', r: 1.6, era: 743, label: '玩意儿摊', node: 'ch2_toys', if: FREE },
    { id: 'gate', at: 'drum', r: 2.4, era: 743, label: '街鼓', node: 'ch2_gate', if: FREE },
    { id: 'wallb', at: 'wallb', r: 1.6, era: 743, label: '旧榜', node: 'ch2_wallb', if: FREE },
    { id: 'qin', at: 'ww', r: 1.8, era: 743, label: '琴案', node: 'ch2_qin', if: '(hour>3 || hour<1) && ' + FREE },
    { id: 'peony', at: 'peony', r: 1.4, era: 743, label: '牡丹', node: 'ch2_peony', if: FREE },
    { id: 'garden', at: 'garden', r: 2.2, era: 743, label: '空院子', node: 'ch2_garden', if: 'hour>2 && ' + FREE },
    { id: 'cl_up', at: 'cl_up', r: 1.4, era: 743, label: '梯子', node: 'ch2_cell_up' },
    { id: 'cl_deep', at: 'cl_d', r: 2, era: 743, label: '窖底', node: 'ch2_cell_dig' },
    // 757：只看，不遇人
    { id: 'n_pole', at: 'pole', r: 1.6, era: 757, label: '刻字的竹圈', node: 'ch2_n_pole' },
    { id: 'n_lantern', at: 'lantern', r: 2, era: 757, label: '灯楼架子', node: 'ch2_n_lantern' },
    { id: 'n_slab', at: 'slab', r: 1.4, era: 757, label: '草里的石板', node: 'ch2_n_slab' },
    { id: 'n_tavern', at: 'huji', r: 2.6, era: 757, label: '酒肆', node: 'ch2_n_tavern' },
    { id: 'n_wallb', at: 'wallb', r: 2, era: 757, label: '写满字的墙', node: 'ch2_n_wallb' },
    { id: 'n_temple', at: 'buddha', r: 2.6, era: 757, label: '菩提寺', node: 'ch2_n_temple' },
    { id: 'n_garden', at: 'garden', r: 2.4, era: 757, label: '石桌', node: 'ch2_n_garden' },
    { id: 'n_gate', at: 'gate', r: 3, era: 757, label: '金光门', node: 'ch2_n_gate' },
  ],
  gazes: [],
  onEra: [{ era: 743, if: 'flag.c2_free && !flag.c2_seen', node: 'ch2_see' }],
  goals: [
    { if: '!flag.c2_lesson', text: '去看看那个卖灯的小姑娘', at: 'stall', actor: 'xiaoman' },
    { if: 'hour>3 && !flag.c2_duel && !flag.c2_drank', text: '李白还没出宫。先逛逛，想去哪条街都行', at: 'hz', actor: 'hezhizhang', era: 743 },
    { if: 'hour>2 && !flag.dufu_early && !flag.c2_drank', text: '李白还没出宫。榜墙底下站着个人', at: 'dufu', actor: 'dufu', era: 743 },
    { if: 'hour>2 && !flag.c2_drank', text: '李白还没出宫。去他院子里等等，也行', at: 'garden', era: 743 },
    { if: 'hour>0 && !flag.c2_drank', text: '李白回来了，在东头院子。时辰还有，不急也行', at: 'gd_lb', actor: 'libai', era: 743 },
    { if: '!flag.c2_drank', text: '天快亮了。去东头，花多的那个院子', at: 'gd_lb', actor: 'libai', era: 743 },
    { if: 'flag.c2_leaving', text: '小满提着灯来了', at: 'gd_gate', actor: 'xiaoman' },
  ],
  sides: [
    { id: 's2_cell', title: '深三尺', if: 'knows.c2_home && !flag.c2_drank', done: "flag.cellar=='deep'", text: '小满住的地窖太浅，坐起来碰头。窖是七娘的，得问问她。', at: 'slab' },
    { id: 's2_half', title: '半支曲子', if: 'flag.c2_half && !flag.c2_drank', done: "flag.silence=='mediated'", text: '墙这边有半支琴曲，等墙那边的人接。', at: 'gd_lb' },
    { id: 's2_jug', title: '拿乌龟换的酒', if: 'flag.c2_jug', done: 'flag.c2_meet', text: '贺监的酒，带给李白。叫他喝慢点。', at: 'gd_lb' },
  ],
  needs: {
    points: ['huabi', 'start', 'stall', 'stall_me', 'pole', 'lantern', 'slab', 'slab_x', 'huji', 'hz', 'seat', 'stage', 'dufu', 'wallb', 'wall_me', 'shisheng', 'ww', 'ww_me', 'ch', 'peony', 'garden', 'palace', 'gd_me', 'gd_lb', 'gd_gate', 'gd_x', 'cl_in', 'cl_d', 'cl_up', 'cl_deep', 'cl_x'],
    panels: ['cellar'],
    cg: [],
    items: ['dengchuan', 'lamp_xm', 'lamp_deng', 'phone', 'lamp', 'cake', 'gourd', 'benzi', 'turtle', 'wjug', 'brush', 'jiuzhan', 'cup', 'flute', 'sheet', 'bowl', 'knife'],
  },
  // 对影：when 是第几段。1 月在东 2 月当头 3 月偏西（越跳越乱）
  lines: {
    // 末一笔（modes/stroke_3.js）：她拽着我的手一起按
    stroke: { ch2_lesson: { ch: '{word}', miss: ['小满：松早了！它跑了！', '小满：按住！数三下！'] }, deng: { ch: '灯', skin: 'wood', miss: ['小满：招牌也敢跑！'], ok: '' } },
    duiying: [
      { who: 'libai', when: 1, t: '别踩着它！跟它并排走。' },
      { who: 'libai', when: 1, t: '它往左，你也往左。这个不用学。' },
      { who: 'libai', when: 1, t: '贺监的酒，是比宫里的有劲。', if: 'flag.c2_jug' },
      { who: 'libai', when: 2, t: '月亮走得慢。你催催它。' },
      { who: 'libai', when: 2, t: '你看，三个了。……四个？' },
      { who: 'libai', when: 2, t: '墙那边那位，这会儿也没睡。', if: "flag.silence=='mediated'" },
      { who: 'libai', when: 3, t: '地怎么是斜的！' },
      { who: 'libai', when: 3, t: '还在吗？……在就好，不用说话。' },
    ],
  },
  add: {
    props: {
      // 一串没卖掉的灯：一根竹竿，挂五盏，全点着
      dengchuan: (T, N) => { const q = [N.cyl(.009, .012, 1.25, { color: '#b79a62', pos: [0, .02, .42], rot: [1.45, 0, 0] }, 6)], C = ['#ffcf8a', '#ffb48a', '#ffe0a0', '#ffc27a', '#ffd9b0'], L = []; for (let i = 0; i < 5; i++) { const z = .12 + i * .21, y = -.2 - (i % 2) * .07 + .025 * i; q.push(N.cyl(.002, .002, .16, { color: '#5b4632', pos: [0, y + .16, z] }, 4), N.cyl(.03, .04, .014, { color: '#7a4a32', pos: [0, y + .082, z] }, 8), N.cyl(.04, .03, .014, { color: '#7a4a32', pos: [0, y - .082, z] }, 8)); L.push(N.ball(.074, { color: C[i], pos: [0, y, z], scale: [1, 1.1, 1], jitter: .1 }, 2)); } const g = new T.Group(); g.add(N.mesh(q, N.sharedMat()), N.mesh(L, N.solidMat({ emissive: .9, line: .15 }))); return g; },
    },
    cards: {
      jiubang: { name: '旧榜', cat: 'ren', mood: 'qing', ch: 2, hidden: false, desc: '雨水淋糊了的名字。没中的人，一个也没糊。' },
      qiangqin: { name: '半支琴', cat: 'ren', mood: 'jing', ch: 2, hidden: false, desc: '弹到一半，停了。后头得有人接。' },
    },
    cast: {
      candyman: { name: '卖糖的', model: null, portrait: null, alive: '虚构', fict: true, codex: false, bio: '踩了我一脚，还回头骂我。' },
      palacegirl: { name: '宫墙那边', model: null, portrait: null, alive: '虚构', fict: true, codex: false, bio: '隔着一堵墙学唱新歌的女孩子。' },
    },
    codex: {
      c2_tage: { title: '踏歌', type: '史', text: '一群人手拉着手，拿脚在地上打拍子，边走边唱。张说给玄宗写过上元夜的踏歌词：“花萼楼前雨露新，长安城里太平人。”据说《朝野佥载》记过一回，长安的年轻女子上千人，在灯轮底下踏了三天三夜。这一条只见到转引，存疑。没有人写过谁踩了谁的脚。', src: '张说《十五日夜御前口号踏歌词》；张鷟《朝野佥载》' },
      c2_bang: { title: '榜墙', type: '疑', text: '唐代进士及第要张榜公布，通常贴在礼部南院的墙上，不在普通街巷。这里把一堵看榜的墙挪到了大街边上，好让人路过。杜甫开元二十三年前后应过一次进士试，没有中。', src: '《唐摭言》；杜甫《壮游》“忤下考功第”' },
      c2_luoyang: { title: '杜甫在哪儿', type: '疑', text: '天宝初年的杜甫多半在洛阳、偃师一带。没有材料说他天宝二年上元到过长安，但也没有材料记得他每一天在哪里。这一晚是本作虚构。他和李白正式见面，要到天宝三载的春夏。', src: '今人年谱通行说法' },
      c2_puti: { title: '平康坊菩提寺', type: '疑', text: '长安平康坊有一座菩提寺，和传说中李白常去的酒肆隔得不远。王维后来被囚的那座菩提寺，一般认为在洛阳，不是这一座。同名，隔着八百里。王维在此弹琴、与李白的院子一墙之隔，是本作虚构。', src: '段成式《寺塔记》；王维《菩提寺禁裴迪来相看》' },
      c2_qingping: { title: '清平调', type: '疑', text: '“云想衣裳花想容，春风拂槛露华浓。若非群玉山头见，会向瑶台月下逢。”一共三首。晚唐笔记说是牡丹花开时李白奉诏所作，李龟年唱的。具体哪一年、有没有这段故事，都有争议。放在上元夜，是本作挪的。', src: '李白《清平调词三首》；李濬《松窗杂录》' },
      c2_qiting: { title: '旗亭画壁', type: '疑', text: '王昌龄、高适、王之涣冒雪到酒楼赊酒，听歌女唱曲，约好谁的诗被唱到就在墙上划一道。故事出自唐人小说，后人指出过年月对不上的地方，多半出于虚构。王之涣卒于天宝元年二月，见他的墓志。《全唐诗》里他只剩六首。', src: '薛用弱《集异记》；靳能撰王之涣墓志（通行说法）；胡姬的话是本作虚构' },
      c2_guinian: { title: '李龟年', type: '疑', text: '开元、天宝间最有名的歌手。安史乱后流落江南，据说每逢良辰美景唱几曲，满座停杯掩泣。杜甫在潭州遇见他，写了四句，一般系在大历五年（770）春，是杜甫最后的绝句。岐王和崔九都死在开元十四年，杜甫那时十五岁，前人因此疑心过这首诗。', src: '杜甫《江南逢李龟年》；郑处诲《明皇杂录》；上元夜听见他，是本作虚构' },
    },
    poems: {
      c2_qingping: { title: '清平调词三首 · 其一', author: '李白', year: '天宝初年，长安。具体哪一年没有定论', en_title: 'Qingping Tune, I',
        lines: ['云想衣裳花想容', '春风拂槛露华浓', '若非群玉山头见', '会向瑶台月下逢'],
        en: ['The clouds recall her robes, the flowers her face;', 'spring wind strokes the railing, the dew lies rich.', 'If not upon the Mountain of Many Jades,', 'then under the moon on the Jasper Terrace we shall meet.'],
        fact: '一共三首，此为其一。奉诏咏牡丹的故事出自晚唐笔记。', lie: '头一回唱出来，有人唱跑了调。这件事只有隔墙坐着的人知道。' },
      c2_liangzhou: { title: '凉州词二首 · 其一', author: '王之涣', year: '作年不详，开元年间', en_title: 'Song of Liangzhou, I',
        lines: ['黄河远上白云间', '一片孤城万仞山', '羌笛何须怨杨柳', '春风不度玉门关'],
        en: ['The Yellow River climbs far off among white clouds;', 'one lonely wall, ten thousand feet of hills.', 'Why should the Qiang flute blame the willow trees?', 'The spring wind never crosses Jade Gate Pass.'],
        fact: '“春风”《全唐诗》作“春光”，“黄河远上”又作“黄沙直上”。“杨柳”是笛曲《折杨柳》。', lie: '“春风不度”。关外头有个人不同意。' },
      c2_guinian: { title: '江南逢李龟年', author: '杜甫', year: '大历五年（770）春，潭州，通行系年', en_title: 'Meeting Li Guinian South of the River',
        lines: ['岐王宅里寻常见', '崔九堂前几度闻', '正是江南好风景', '落花时节又逢君'],
        en: ['In the Prince of Qi’s halls I saw you often;', 'before Cui the Ninth’s house I heard you, how many times?', 'Now, when the South is at its loveliest,', 'in the season of falling flowers, I meet you again.'],
        fact: '李龟年是开元年间的名歌手，乱后流落江南。岐王李范、崔涤都死于开元十四年，有人因此怀疑过这首诗的作者。', lie: '“几度闻”。他什么都记个数，就这一样没有数过。' },
    },
  },
};
