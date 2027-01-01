// 第四章 将进酒（V2 长卷 'songshan'）。剧本 ch4_v2.story。开发时地址加 ?v2=ch4。
// 745 秋是默认层；揭开是 2026 年秋：景区。河只在 745 有。
// 玩法 @mode beimoting（modes/beimoting_s.js）：一只杯子传着走，谁手里也不许停。result 'flow' 顺 ｜ 'spill' 洒了一地。都接得上。
const DAY2 = 'flag.one_more_day && !flag.c4_extra_done', E = 745, N = 2026, L = 'libai_mid';
export default {
  ready: true, id: 'ch4', no: '第四章', title: '将进酒', sub: '天宝四载 · 秋 · 嵩山颍阳山居',
  scroll: 'songshan', scene: 'songshan', world: '3d', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'none', battery: 15,
  start: 'ch4_start', paint: 'full', hours: 3, composePoet: 'dufu', letters: ['libai', 'dufu'], juan: { to: 54, pics: ['cg/c4_river', 'cg/c4_night', 'cg/c4_part'] }, cover: 'cg/c4_river',
  // 同一 id 从上到下取第一条满足者
  actors: [
    { id: 'libai', name: '李白', model: L, face: 'libai_mid', at: 'terrace', pose: 'sit', era: E, if: DAY2, talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: L, at: 'sm_r', pose: 'idle', era: E, if: 'flag.c4_morning && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: L, at: 'sl', pose: 'sleep', era: E, if: 'flag.c4_song && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: L, at: 'terrace', pose: 'sit', era: E, if: 'flag.c4_feast && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: L, at: 'sl', pose: 'sit', era: E, if: 'flag.c4_wine && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_coat', face: 'libai_mid', at: 'sl', pose: 'sit', era: E, if: 'flag.c4_met_libai && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_coat', face: 'libai_mid', at: 'sl', pose: 'idle', era: E, if: 'flag.c4_met_dufu && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'grass2', pose: 'sit', era: E, if: DAY2, talk: 'ch4_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'sm_l', pose: 'idle', era: E, if: 'flag.c4_morning && !flag.c4_parted', talk: 'ch4_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'sd', pose: 'write', era: E, if: 'flag.c4_met_dufu && !flag.c4_parted', talk: 'ch4_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'dufu', pose: 'write', era: E, if: '!flag.c4_met_dufu', talk: 'ch4_meet', wander: 0 },
    { id: 'cenxun', name: '岑勋', model: 'cenxun', at: 'sc', pose: 'sit', era: E, if: DAY2, talk: 'ch4_day_cen', wander: 0 },
    { id: 'cenxun', name: '岑勋', model: 'cenxun', at: 'sc', pose: 'sit', era: E, if: 'flag.c4_met_dufu && !flag.c4_morning', talk: 'ch4_cenxun', wander: 0 },
    { id: 'yuandanqiu', name: '元丹丘', model: 'yuandanqiu', at: 'sy_d', pose: 'lie', era: E, if: 'flag.c4_met_dufu && !flag.c4_feast', talk: 'ch4_danqiu', wander: 0 },
    { id: 'yuandanqiu', name: '元丹丘', model: 'yuandanqiu', at: 'sy', pose: 'lie', era: E, if: 'flag.c4_met_dufu && !flag.c4_morning', talk: 'ch4_danqiu', wander: 0 },
    { id: 'wineboy', name: '沽酒童子', model: 'wineboy', at: 'boy', pose: 'idle', era: E, if: 'flag.c4_met_dufu && !flag.c4_feast', talk: 'ch4_boy', wander: 0 },
    { id: 'horse', name: '五花马', model: 'horse_wuhua', at: 'horse_b', pose: 'idle', era: E, if: 'flag.c4_met_dufu && !flag.c4_wine', talk: 'ch4_boy', wander: 0 },
    // 2026
    { id: 'corn', name: '卖玉米的', model: 'cornseller', at: 'corn', pose: 'idle', era: N, talk: 'ch4_o_corn', wander: 0 },
    { id: 'kid', name: '小孩', model: 'kid_now', at: 'kid', pose: 'idle', era: N, talk: 'ch4_o_kid', wander: 0 },
    { id: 'tour1', name: '游客', model: 'tourist_m', at: 'tour1', pose: 'sit', era: N, talk: 'ch4_o_stele', wander: 0 }, { id: 'tour2', name: '游客', model: 'tourist_f', at: 'tour2', pose: 'idle', era: N, talk: 'ch4_o_tai', wander: 0 },
    { id: 'monk26', name: '和尚', model: 'monk', at: 'door26', pose: 'point', era: N, if: '!flag.x_tuiqiao_done', talk: 'ch4_o_monk', wander: 0 },
  ],
  // 岑勋那杯酒，从早端到晚；李白的空壶搁在桌上
  props: [{ id: 'cup_cen', at: 'cenxun/R', model: 'cup', if: 'flag.c4_met_dufu && !flag.c4_feast' }, { id: 'hu', at: 'sl+.55,.54,.95', model: 'wjug', if: 'flag.c4_met_libai && !flag.c4_wine' },
    { id: 'ben_du', at: 'dufu/L', model: 'benzi', if: 'flag.c4_met_dufu && !flag.c4_parted && (!flag.one_more_day || flag.c4_extra_done)' }],   // 杜甫的本子不离手，只有多出来的那天放下了
  hotspots: [
    { id: 'gate', at: 'shimen', r: 1.6, era: E, label: '石门', node: 'ch4_shimen_look', if: 'flag.c4_met_dufu && !flag.c4_morning' },
    { id: 'gate2', at: 'shimen', r: 2, era: E, label: '石门', node: 'ch4_shimen', if: 'flag.c4_morning' },
    { id: 'desk', at: 'desk', r: 1.8, era: E, label: '小桌', node: 'ch4_exit', if: 'flag.c4_parted' },
    { id: 'table', at: 'table', r: 1.6, era: E, label: '席', node: 'ch4_hall', if: 'flag.c4_met_libai && !flag.c4_parted && !flag.c4_morning' },
    { id: 'table2', at: 'table', r: 2.2, era: E, label: '扣着的碗', node: 'ch4_hall', if: 'flag.c4_morning && !flag.c4_parted' },
    { id: 'furnace', at: 'furnace', r: 1.8, era: E, label: '丹炉', node: 'ch4_furnace', if: 'flag.c4_met_dufu' },
    { id: 'grass1', at: 'grass1', r: 1.2, era: E, label: '草丛', node: 'ch4_grass_a', if: 'flag.c4_met_dufu && !flag.c4_feast' },
    { id: 'grass2', at: 'grass2', r: 1.1, era: E, label: '草坡', node: 'ch4_grass_b', if: 'flag.c4_met_dufu && !flag.c4_feast' },
    { id: 'grass3', at: 'grass3', r: 1.1, era: E, label: '崖边', node: 'ch4_grass_c', if: 'flag.c4_met_dufu && !flag.c4_feast' },
    { id: 'pine', at: 'pine', r: 1.3, era: E, label: '歪松', node: 'ch4_h_sword', if: 'flag.c4_met_dufu' },
    { id: 'corner', at: 'corner', r: 1.3, era: E, label: '塌角', node: 'ch4_corner', if: 'flag.c4_met_libai && !flag.c4_morning' },
    // 2026
    { id: 'o_gate', at: 'shimen', r: 1.6, era: N, label: '石门', node: 'ch4_o_shimen' },
    { id: 'o_stele', at: 'stele', r: 2.2, era: N, label: '诗碑', node: 'ch4_o_stele' },
    { id: 'o_furnace', at: 'furnace', r: 1.8, era: N, label: '玻璃罩子', node: 'ch4_o_furnace' },
    { id: 'o_pine', at: 'pine', r: 1.8, era: N, label: '老松', node: 'ch4_o_pine' },
    { id: 'o_tai', at: 'ter_me', r: 2.2, era: N, label: '观景台', node: 'ch4_o_tai' },
  ],
  gazes: [
    { image: 'huanghe', at: 'river', y: 0, r: 1, era: E, if: 'flag.c4_met_dufu && !flag.c4_feast', range: 62, node: 'ch4_got_huanghe' },
    { image: 'qiufeng', at: 'grass1', y: 1.6, r: .9, era: E, if: 'flag.c4_met_dufu && !flag.c4_feast', range: 7, node: 'ch4_got_qiufeng' },
  ],
  onEra: [{ era: N, if: "flag.c4_fresh=='corner'", node: 'ch4_see' }],
  goals: [
    { if: '!flag.c4_met_dufu', text: '石门里有个记账的人', at: 'dufu', actor: 'dufu', era: E },
    { if: '!flag.c4_met_libai', text: '进堂上去。有人在里头倒空酒壶', at: 'sl', actor: 'libai', era: E },
    { if: '!flag.c4_lamb && !flag.c4_wine', text: '没有酒，没有肉。丹炉那边看看，再找沽酒的孩子', at: 'furnace', era: E },
    { if: '!flag.c4_lamb', text: '丹丘的丹炉，闻着不像在炼丹', at: 'furnace', era: E },
    { if: '!flag.c4_wine', text: '找沽酒的孩子换酒', at: 'boy', actor: 'wineboy', era: E },
    { if: 'hour>0 && !flag.c4_feast', text: '酒肉齐了。天还没黑，想逛就逛；想开席，找李白', at: 'sl', actor: 'libai', era: E },
    { if: '!flag.c4_feast', text: '天黑了。开席', at: 'sl', actor: 'libai', era: E },
    { if: '!flag.c4_song', text: '李白一个人去了露台', at: 'terrace', actor: 'libai', era: E },
    { if: '!flag.c4_morning', text: '别人都睡了，杜甫还在抄', at: 'sd', actor: 'dufu', era: E },
    { if: DAY2, text: '今天没有什么事要做。羊腿在桌上，不急', at: 'table', era: E },
    { if: '!flag.c4_parted', text: '石门', at: 'shimen', era: E },
    { if: '!flag.c4_last_on', text: '回去看看那张小桌', at: 'desk', era: E },
  ],
  sides: [
    { id: 's4_draft', title: '长短一样的句子', if: 'flag.c4_draft_ask && !flag.c4_feast', done: 'flag.dufu_draft', text: '杜甫有三张纸被风吹到了草坡上。他说是账。', at: 'grass1' },
    { id: 's4_sword', title: '待我来取', if: 'flag.c4_h_sword && !flag.c4_feast', done: 'flag.c4_sword', text: '歪松上钉着李白的剑。跟他提一句。', at: 'pine' },
    { id: 's4_leg', title: '防猫', if: 'flag.c4_dufu_night && !flag.one_more_day && !flag.c4_parted', done: 'flag.c4_leg', text: '堂上扣着一只碗，猫守着不走。底下是什么？', at: 'table' },
  ],
  needs: {
    points: ['door26', 'horse_b', 'tour1', 'tour2', 'west', 'west_a', 'west_b', 'west_c', 'start', 'sm_l', 'shimen', 'crack', 'sm_r', 'desk_me', 'desk', 'dufu', 'corn', 'kid', 'boy', 'horse', 'seat_me', 'sl', 'table', 'stele', 'sd', 'sc', 'sy', 'sy_d', 'crack_in', 'ben26', 'kouwan', 'table_mid', 'kid_sign', 'furnace', 'grass1', 'grass2', 'grass3', 'pine', 'corner', 'ter_me', 'terrace', 'river'],
    panels: ['shimen', 'tang', 'lutai'], cg: [], items: ['receipt', 'downvest', 'wjug', 'wjug_dao', 'jiuzhan', 'feather', 'qingbei', 'qingbei_dao', 'feather_b', 'yumi', 'bundle_b', 'bundle', 'benzi', 'pao_gai', 'quilt_fold', 'pebble', 'lambleg', 'knife', 'phone_on', 'baifa_si', 'baifa_bin'],
  },
  // 传杯：when 见 modes/beimoting_s.js。pass 传得顺，spill 洒了，slow 停在你手里，out_* 有人睡着，last 只剩两个人
  lines: {
    beimoting: [
      { who: 'libai', when: 'open', t: '岑夫子起头！' },
      { who: 'cenxun', when: 'pass', t: '那我就先说两——' }, { who: 'yuandanqiu', when: 'pass', t: '我躺着接。算不算？' }, { who: 'libai', when: 'pass', t: '快些！月亮都看着呢！' },
      { who: 'dufu', when: 'pass', t: '第三十一圈。' }, { who: 'libai', when: 'pass', t: '丹丘生，坐起来！' }, { who: 'dufu', when: 'pass', t: '我一只手记，一只手接。' }, { who: 'libai', when: 'pass', t: '再快！' },
      { who: 'dufu', when: 'spill', t: '洒半杯。记上了。' }, { who: 'libai', when: 'spill', t: '洒给山喝！' }, { who: 'cenxun', when: 'spill', t: '无妨，无妨，我替贾兄舔——不是。' },
      { who: 'libai', when: 'slow', t: '贾淳！停了！' }, { who: 'yuandanqiu', when: 'slow', t: '他在给杯子把脉。' },
      { who: 'yuandanqiu', when: 'out_y', t: '我……炼一会儿。' }, { who: 'cenxun', when: 'out_c', t: '诸位，在下先……' }, { who: 'dufu', when: 'out_d', t: '第……六……' },
      { who: 'libai', when: 'last', t: '就剩咱们俩了。' },
    ],
  },
  add: {
    props: (() => {
      // 一根白头发：捏在手里的，和还长在鬓角上的
      let fm; const faMat = (T) => fm ||= new T.MeshBasicMaterial({ color: '#fbf8ee' });
      const fa = (T, N, P, r = .003) => N.mesh([N.tube(P, [r, r, r * .8, r * .4], { color: '#ffffff' }, 5)], faMat(T), { cast: false });
      return { baifa_si: (T, N) => fa(T, N, [[0, .01, .02], [.012, .06, .05], [.04, .08, .1], [.075, .05, .15], [.1, -.02, .17], [.105, -.09, .165]]), baifa_bin: (T, N) => fa(T, N, [[.076, .16, .03], [.094, .13, .045], [.1, .08, .06], [.112, .02, .075], [.135, -.03, .1]], .0034) };
    })(),
    models: { libai_coat: { stand: 'libai_mid' }, wineboy: { stand: 'child' }, cornseller: { stand: 'villager_f' }, kid_now: { stand: 'xiaoman_child' }, tourist_m: { stand: 'player_m' }, tourist_f: { stand: 'xiaoman_adult' } },   // 还没有这几位的模型，先请人顶着
    cards: {
      luoyu: { name: '落羽', cat: 'ren', mood: 'qi', ch: 4, hidden: false, desc: '他一转身就飘出两根。他说是鹤。' },
      chuanbei: { name: '传杯', cat: 'ren', mood: 'hao', ch: 4, hidden: false, desc: '一只杯子绕着桌子走，走到后来，只剩两个人。' },
      zhangben: { name: '账本', cat: 'ren', mood: 'qing', ch: 4, hidden: false, desc: '一栏是“散”，一栏是“还来”。两边都是真的。' },
      candeng: { name: '残灯', cat: 'ren', mood: 'jing', ch: 4, hidden: false, desc: '睡着三个，醒着两个。油还够说两件事。' },
    },
    cast: {
      corn: { name: '卖玉米的', model: 'cornseller', portrait: 'cornseller', alive: '现代人', fict: true, codex: false, bio: '虚构。在景区门口卖了十一年玉米，每天记账。' },
      kid: { name: '小孩', model: 'kid_now', portrait: 'kid_now', alive: '现代人', fict: true, codex: false, bio: '虚构。背出《将进酒》可以省六十块。' },
    },
    codex: {
      c4_zenglibai: { title: '赠李白', type: '史', text: '杜甫：“秋来相顾尚飘蓬，未就丹砂愧葛洪。痛饮狂歌空度日，飞扬跋扈为谁雄。”一般认为作于天宝四载秋，两人同游齐鲁时。它被风吹走、又被人捡回来，是本作演绎。', src: '杜甫《赠李白》；仇兆鳌《杜诗详注》' },
      c4_gumu: { title: '杜甫的姑母', type: '史', text: '杜甫生母崔氏早逝，他小时候寄养在洛阳的姑母家。姑母天宝元年去世，他守丧、写墓志，说自己小时候和姑母的儿子一同病倒，巫者说床放在东南角的能活，姑母就把两个孩子的床换了过来。他活了，表兄弟没有。', src: '杜甫《唐故万年县君京兆杜氏墓志》。费簪子那句是本作虚构' },
      c4_baxian: { title: '饮中八仙', type: '疑', text: '“知章骑马似乘船，眼花落井水底眠。”“李白斗酒诗百篇，长安市上酒家眠。”杜甫写了八个爱喝酒的人，成诗在天宝五载到长安以后，哪一年说法不一。说他在嵩山就记下了头几行，是本作演绎。', src: '杜甫《饮中八仙歌》；历代注家诸说' },
      c4_huanghelou: { title: '孟夫子下扬州', type: '疑', text: '孟浩然比李白大十二岁。李白在黄鹤楼送他，通行系在开元十八年前后。孟浩然卒于开元二十八年（740），《新唐书》说他背疽将愈，因为招待王昌龄吃了鲜鱼，疽发而死。石门分手以后李白又走回来，是本作虚构。', src: '李白《黄鹤楼送孟浩然之广陵》；王士源《孟浩然集序》；《新唐书·孟浩然传》' },
    },
    poems: {
      c4_huanghelou: { title: '黄鹤楼送孟浩然之广陵', author: '李白', year: '开元十八年（730）前后，通行系年', en_title: 'At Yellow Crane Tower, Seeing Meng Haoran Off to Guangling',
        lines: ['故人西辞黄鹤楼', '烟花三月下扬州', '孤帆远影碧山尽', '唯见长江天际流'],
        en: ['My old friend leaves the west at Yellow Crane Tower,', 'in the mist and blossom of March, bound for Yangzhou.', 'His lone sail’s far shape is gone behind blue hills;', 'I see only the Long River, flowing into the sky.'],
        fact: '广陵就是扬州。“碧山”一作“碧空”。', lie: '“唯见”。他不是在看江。' },
    },
  },
};
