// 第六章 轻舟（V2 长卷 'baidi'）。剧本 ch6.story 同名自动懒加载。
//
// ═════ 给长卷作者（src/books/tang/scrolls/baidi.js）═════
// eras:[759,725]，759 是默认层，eraNames:{759:'乾元二年 · 春',725:'开元十三年 · 春'}。
// 两层同一处必须对得上：木桩、大石、石阶、茶棚柱子、城门在两层里位置和大小一样，揭开那一下才有惊喜。
//
// 【点位】x 是建议值（米，向右为正），可微调，左右次序不要变。z：- 靠里，+ 靠外（江）。
//   江滩码头一幅 0–18
//     beach 4        江滩正中。725 倒扣的新船和渔网；759 朽船肋骨、一排拴船石
//     boat_new 7.5   725 拴着的新船船头，能看见“开元十三年造”
//     boatman 9.5    老艄公 / 年轻船工站的地方（离水最近）
//     post 12        码头木桩（第一次“揭”在这儿发生），齐胸高
//     pier 14.4      木桩右边一小块没铺板的泥地（种树处 / 树桩）
//     libai 16.6     李白念赦书的地方，背后是江
//   石头石阶一幅 18–36
//     rock 21.5      水边大石，半人高，朝江一面能看见字；石腰有纤绳槽
//     steps 29       石阶中段；steps_wet 29.6（725 没干的灰浆，四步猫脚印落在这里）
//   山腰一幅 36–54（地面比码头高约 1.5–2.5）
//     tree 40.5      半山平地正中，背后要能望见整条江
//     tree_seat 41.6 坐在树根上的位置；tree_sit 39.9 李白坐的位置
//     tea 48         茶棚；tea_seat 46.8 客座；tea_jars 50.4 酒坛堆；tea_back 47.4,z-.9 棚子后头第三根柱子底下
//     tea_post 49    第三根柱子；iou 49.4,z-.8 墙上贴欠条处（离地 1.5）；child 52.2 卖苗的孩子
//   城头一幅 54–70（最高）
//     gate 61        城门口；start 64（开场站位，看云海）；guard 58.5 守城的汉子（759）；gate_sky 62（入神看彩云，y 向上约 4）
//   江上一幅 'river' 80–98（@panel river；船是固定的，两岸和水在动。c6_rapids 有值以后两岸要开阔）
//     boat 88（玩家）boat_b 89.6（李白，船中间）boat_c 86（老艄公，船尾）
//   夜泊一幅 'night' 102–120（@panel night；夜，一堆火，江月）
//     night 109.5  night_b 111（李白）  fire 112（火堆）  night_c 116.5（船尾补船的老艄公）
//
// 【随条件变的景物】if 用的都是剧情 flag；era 是出现在哪一层
//   木桩手印      759 post  if flag.c6_free    一个磨亮的手印（725 层是湿桐油手印，同一处，if flag.c6_free）
//   河神的饭      759 post  if flag.c6_god     桩脚一碗白米饭，冒一点热气
//   小树苗        725 tree  if flag.leave_tree=='tree'    两片叶子，筷子粗
//                 725 pier  if flag.leave_tree=='pier'    同上
//   大黄葛        759 tree  if flag.leave_tree=='tree'    高 7–8 米，根抱住半个坡；春天落金黄叶子（一片一片，不要多）
//   树抱酒坛      759 tree  if flag.leave_tree=='tree' && flag.leave_wine=='tree'   根缝里露一截坛子口
//   草色深一块    759 tree  if flag.leave_tree!='tree' && flag.leave_wine=='tree'   平地上一小片草更绿
//   树桩          759 pier  if flag.leave_tree=='pier'    两人合抱，桩面磨得溜光，带绳勒的疤
//   旧橹          759 boatman 脚边/船上  if flag.leave_tree=='pier'    黑亮，柄上两只手磨出的窝；没有它时是断橹+麻绳
//   新埋的土      725 beach/tea_back/tree  if flag.leave_wine=='beach'|'tea'|'tree'
//   一汪水        759 beach if flag.leave_wine=='beach'   方方的一个小水坑
//   熏黑的欠条    759 iou   if flag.leave_wine=='tea' && !flag.c6_iou；擦净后换“借酒一坛，来日十倍还。蜀人李白。” if flag.c6_iou
//   刻字          725 rock  if flag.leave_word=='等'|'归'|'轻'   新白的刻痕（“等”的竹字头像草字头；“归”“轻”是简体）
//                 759 rock  同条件，长青苔；“归”旁有三行小字；“轻”周围一圈摸亮；“等”字的“寸”齐着水面
//   猫脚印        725 steps_wet / 759 steps  if flag.c6_paw   四个梅花印；759 里汪着雨水
//   扶柱子的船工  725 tea_post  人物，见下方 actors（if flag.c6_match）
//   柱子手扶亮处  759 tea_post  if flag.c6_match
//   石阶          725 棱角锋利；759 磨圆、中间凹一条积水（常在）
//   城头          725 门开着，没人；759 多一面只剩一条边的破旗（常在）
// 剧本里临时摆的道具（items 里要有尺寸）：phone coin ginger(老姜) draft(杜甫诗稿) stick tissue(纸巾) oar_broken oar_old
//   palm_wet(湿手印) wjug(酒坛) iou_clean(擦净的欠条) boat_up(上水船：七个纤夫+舱口一个戴链子的人，约 5 米宽)
// 【天气】@weather fog：雾从江心漫上来，遮到人的膝盖；@weather none 收。没有时请至少垫一层流动的白雾。
// 【光】759 黎明赭红；725 清早偏青、颜色最足；雾是 dusk；回来后 morning；夜泊 night 只有火和月。
//
// ═════ 给玩法作者 ═════
//   @mode haul   （modes/haul_s.js）李白递过绳头，玩家替他“拉一把”：三天，黄牛石几乎不动。只有一种结局，剧本不看结果。
//   @mode rapids （modes/rapids_s.js）result：'win' 肯松手 ｜ 'wet' 攥太紧。flag.leave_tree=='pier' 时船该更稳一点（多一次容错）。
//                黄牛石要在头 15 秒内嗖地过去。擦肩的上水船放在剧本里（ch6_upstream），玩法里不必做。
//                lines 里是可以替换进去的台词（带 if 的按条件出），用不用由玩法作者定。
//   @compose c6  结果写 flag.verse_c6；可空（玩家放弃），剧本接得住。刻过的字 flag.leave_word 请放进字池。
//   意象从哪来：shezhi 念赦书｜caiyun 入神看云（或上船时抬头）｜shouyin 第一次揭｜qianhen 看大石头/拉纤｜huangniu 拉纤
//     jiulu 老艄公的橹｜dashu 树种在半山｜zitai 刻过字｜bage 安静听歌（隐）｜qiantiao 酒埋茶棚并擦净欠条
//     kongtan 酒埋半山喝掉、或埋江滩漂回来｜yuancheng 上船前回头看城｜bailang 行船 wet｜qingzhou wanshan yuansheng 行船
//     yongdeng 第三层（隐，不必进作诗）｜jiangyue 夜泊
//
// add 里是本章新增的意象卡 / 人物 / 史料，格式与 cards.js cast.js codex_*.js 一样，由汇总的人并进去
// （写在默认导出里面，不另开 export，tools/lint_story.mjs 只认一个默认导出）。
const F = '!flag.c6_boarded';
export default {
  ready: true, id: 'ch6', no: '第六章', title: '轻舟', sub: '乾元二年 · 春 · 白帝城',
  scroll: 'baidi', scene: 'gorge', world: '3d', variant: null, spawn: 'start', time: 'dawn', weather: 'none', music: 'gorge', battery: 4,
  props: [{ id: 'palm_old', at: 'post_w+.06,0,-.12,y', model: 'palm_old', rot: 154, if: 'flag.c6_free && era==759' }, { id: 'palm_wet', at: 'post_w+.06,0,-.12,y', model: 'palm_wet', rot: 154, if: 'flag.c6_free && era==725' }], // 桩上的手印：底下是湿的，上头让人摸了三十四年
  start: 'ch6_start', paint: 'full', hours: 3, cover: 'cg/f6_dawn',
  actors: [
    { id: 'libai', name: '李白', model: 'libai_old', at: 'night_b', pose: 'sit', if: 'flag.c6_night', talk: 'ch6_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'boat_b', pose: 'sit', if: 'flag.c6_boarded', talk: 'ch6_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'tree_sit', pose: 'sit', era: 759, if: "flag.leave_tree=='tree'", talk: 'ch6_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'libai', pose: 'read', era: 759, if: '!flag.c6_met', talk: 'ch6_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'libai', pose: 'idle', era: 759, talk: 'ch6_libai', wander: 0 },
    { id: 'boatman', name: '老艄公', model: 'boatman', at: 'night_c', pose: 'sit', if: 'flag.c6_night', talk: 'ch6_boatman', wander: 0 },
    { id: 'boatman', name: '老艄公', model: 'boatman', at: 'boat_c', pose: 'hold', if: 'flag.c6_boarded', talk: 'ch6_boatman', wander: 0 },
    { id: 'boatman', name: '老艄公', model: 'boatman', at: 'boatman', pose: 'idle', era: 759, talk: 'ch6_boatman', wander: 0 },
    { id: 'teagirl', name: '茶棚丫头', model: 'teagirl', at: 'tea', pose: 'idle', era: 759, if: F, talk: 'ch6_n_tea', wander: 0 },
    { id: 'guard', name: '守城的汉子', model: 'soldier_tang', at: 'guard', pose: 'idle', era: 759, if: F, talk: 'ch6_n_gate', wander: 0 },
    // 725
    { id: 'boatman_y', name: '船工', model: 'boatman_young', at: 'tea_post', pose: 'hold', era: 725, if: 'flag.c6_match', talk: 'ch6_y_boatman', wander: 0 },
    { id: 'boatman_y', name: '船工', model: 'boatman_young', at: 'boatman', pose: 'idle', era: 725, talk: 'ch6_y_boatman', wander: 0 },
    { id: 'fogman', name: '船头的人', model: 'libai_young', at: 'rock_w', pose: 'idle', era: 725, if: 'false', wander: 0 }, // 只由剧本 @show：雾里那条船的船头。名字故意跟台词里的“雾里的人”不一样，免得跳出大像
    { id: 'tealady', name: '茶棚娘子', model: 'tealady', at: 'tea', pose: 'idle', era: 725, talk: 'ch6_y_tea', wander: 0 },
    { id: 'child', name: '卖苗的孩子', model: 'child', at: 'child', pose: 'sit', era: 725, talk: 'ch6_y_child', wander: 0 },
    { id: 'mason', name: '石匠', model: 'mason', at: 'steps', pose: 'sit', era: 725, talk: 'ch6_y_mason', wander: 0 },
  ],
  hotspots: [
    // 759
    { id: 'n_gate', at: 'gate', r: 3, era: 759, label: '城墙', node: 'ch6_n_gate', if: F },
    { id: 'n_tree', at: 'tree', r: 2.6, era: 759, label: '半山平地', node: 'ch6_n_tree', if: F },
    { id: 'n_steps', at: 'steps', r: 2.6, era: 759, label: '石阶', node: 'ch6_n_steps', if: F },
    { id: 'n_rock', at: 'rock', r: 2.6, era: 759, label: '大石头', node: 'ch6_n_rock', if: F },
    { id: 'n_pier', at: 'pier', r: 1.6, era: 759, label: '码头', node: 'ch6_n_pier', if: 'flag.c6_free && ' + F },
    { id: 'n_post', at: 'post', r: 1.6, era: 759, label: '木桩上的手印', node: 'ch6_n_post', if: 'flag.c6_free && ' + F },
    { id: 'n_beach', at: 'beach', r: 3, era: 759, label: '朽船', node: 'ch6_n_beach', if: F },
    { id: 'n_water', at: 'night_w', r: 1.8, era: 759, label: '水边', node: 'ch6_shui', if: 'flag.c6_night && !flag.c6_shui && !flag.c6_log3 && !flag.c6_poem_done && !flag.c6_parting' },
    // 725
    { id: 'y_gate', at: 'gate', r: 3, era: 725, label: '空城', node: 'ch6_y_gate' },
    { id: 'y_tree', at: 'tree', r: 2.6, era: 725, label: '空地', node: 'ch6_y_tree' },
    { id: 'y_rock', at: 'rock', r: 2.6, era: 725, label: '光石头', node: 'ch6_y_rock' },
    { id: 'y_pier', at: 'pier', r: 1.6, era: 725, label: '码头边的泥地', node: 'ch6_y_pier' },
    { id: 'y_post', at: 'post', r: 1.6, era: 725, label: '湿手印', node: 'ch6_old_post' },
    { id: 'y_beach', at: 'beach', r: 3, era: 725, label: '新船', node: 'ch6_y_beach' },
  ],
  gazes: [
    { image: 'caiyun', at: 'gate_sky', y: 4, r: 1, era: 759, if: F, range: 20, node: 'ch6_got_caiyun' },
  ],
  // 每次落回 759，如果刚在旧层留了东西，先看一眼它老成了什么样
  onEra: [{ era: 759, if: 'flag.c6_fresh', node: 'ch6_see' }],
  goals: [
    { if: '!flag.c6_met', text: '下到码头，看看是谁在笑', at: 'libai', actor: 'libai' },
    { if: '!flag.c6_fare', text: '替李白跟老艄公讲讲船钱', at: 'boatman', actor: 'boatman' },
    { if: '!flag.c6_fog && hour>0 && !flag.c6_one', text: '按住“揭”，去底下那层走走。留点什么', at: 'rock', era: 725 },
    { if: '!flag.c6_fog && hour>0', text: '两层都去看看。时辰用完，雾就来了', at: 'rock', era: 725 },
    { if: '!flag.c6_fog', text: '雾起来了。去旧的那一层，水边大石头', at: 'rock', era: 725 },
    { if: '!flag.c6_boarded', text: '叫上李白，上船', at: 'libai', actor: 'libai' },
    { if: '!flag.c6_night', text: '过三峡', at: 'boat' },
    { if: '!flag.c6_poem_done', text: '到火边坐坐', at: 'night_b', actor: 'libai' },
    { if: 'flag.c6_night', text: '回火边去。他像是有话要说', at: 'night_b', actor: 'libai' },
  ],
  sides: [
    { id: 's_boatman', title: '一日还', if: 'flag.c6_poem_done', done: 'flag.c6_joke', text: '船尾还在叮叮当当。跟老艄公说说，诗里走了几天。', at: 'night_c' },
    { id: 's_layers', title: '两层绢', if: 'flag.c6_free && !flag.c6_fog', done: 'flag.c6_swim_talk', text: '旧层里听来的话，到新层再问一遍。', at: 'boatman' },
  ],
  // 机器可读的清单：长卷必须有的点、插画、临时道具（tools/v2_story_check.mjs 会核对）
  needs: {
    points: ['beach', 'boat_new', 'boatman', 'post', 'post_w', 'rock_w', 'tea_pole', 'pier', 'libai', 'rock', 'steps', 'steps_wet', 'tree', 'tree_seat', 'tree_sit', 'tea', 'tea_seat', 'tea_tab', 'tea_jars', 'tea_back', 'tea_post', 'iou', 'child', 'gate', 'gate_sky', 'guard', 'start', 'boat', 'boat_b', 'boat_c', 'night', 'night_b', 'night_c', 'fire'],
    panels: ['river', 'night'],
    cg: ['c6_layers', 'c6_pardon', 'c6_tree', 'c6_song', 'c6_third', 'c6_fog', 'c6_fogpass', 'c6_wide', 'c6_palm'],
    items: ['phone', 'coin', 'ginger', 'draft', 'stick', 'tissue', 'teapot', 'oar_broken', 'oar_mend', 'oar_old', 'palm_wet', 'wjug', 'iou_clean', 'boat_up', 'pardon', 'chisel', 'sapling', 'rope', 'bowl', 'jacket'],
  },
  // 玩法里的随口话（一句一行，按次序或随机出）。when 由玩法决定
  lines: {
    // 末一笔（modes/stroke_3.js），按节点取
    stroke: { ch6_carve: { ch: '{leave_word}', skin: 'stone', miss: ['凿子滑了。字往边上跑。', '又跑了。石头没拦它。'] } },
    haul: [
      { who: 'libai', when: 'day1', t: '早上开船，它在那儿。' },
      { who: 'libai', when: 'day1', t: '你看它。它不看你。' },
      { who: 'libai', when: 'dusk1', t: '晚上靠岸，它还在那儿。' },
      { who: 'libai', when: 'day2', t: '我跟它熟了。我给它起过名字。' },
      { who: 'libai', when: 'day2', t: '起了三个。它一个也没应。' },
      { who: 'libai', when: 'dusk2', t: '水里那个人，头发怎么了。' },
      { who: 'libai', when: 'day3', t: '拉纤的说，过了它，前头还有。' },
      { who: 'libai', when: 'dusk3', t: '……动了。它往后退了一点。' },
      { who: 'libai', when: 'dusk3', t: '也可能是我往前老了一点。' },
    ],
    // 他记的今天。{} 里的字留在纸上，连起来是二十八个；其余的扔下水。say 是扔的时候他说的
    overboard: [
      { t: '今{朝}一碗姜汤，{辞}不掉。', say: '辣的。扔！' },
      { t: '{白}胡子老丈，骂完天，骂皇{帝}。' },
      { t: '吐了三回，{彩}的。看{云}才好，仰在舱{间}。', say: '这句写得最细，可惜了。' },
      { t: '{千}恩万谢。这{里}到{江}{陵}，还得两天。' },
      { t: '那块黄牛石，看了{一}{日}又一日，它{还}在。', say: '这个最沉。……你听，咚的一声。' },
      { t: '七个拉纤的，{两}条腿在水里，背贴着{岸}。' },
      { t: '上水的人戴着链子。{猿}在叫，他没出{声}。', say: '这个……轻些放。' },
      { t: '过滩时我{啼}了一会儿。{不}响。没忍{住}。', say: '谁写的？我没写过。扔了。' },
      { t: '赦书越折越{轻}。搁在{舟}里，{已}经要断了。' },
      { t: '{过}了今天，{万}一有人追来呢。{重}得像{山}。', say: '……扔远些。' },
    ],
    rapids: [
      { who: 'libai', when: 'huangniu', t: '黄牛呢？……过了？过了！' },
      { who: 'boatman', when: 'huangniu', t: '过了八百里了！你坐下！' },
      { who: 'boatman', when: 'steady', t: '听见没有？这根橹，一声不吭！', if: "flag.leave_tree=='pier'" },
      { who: 'libai', when: 'word', t: '那块字石，冲我点头来着。', if: 'flag.leave_word' },
      { who: 'libai', when: 'sing', t: '有一年，雾里有人唱：巴船去若飞。她没骗人。', if: 'flag.c6_song' },
      { who: 'libai', when: 'fast', t: '山看不清了！别看清，看清就慢了！' },
      { who: 'player', when: 'fast', t: '我手心里那两道红，还没消。' },
    ],
  },
  add: {
    cards: {
      shezhi: { name: '赦书', cat: 'ren', mood: 'qi', ch: 6, hidden: false, desc: '折了四十几遍，对着光能透过来。末了四个字最旧。' },
      shouyin: { name: '手印', cat: 'ren', mood: 'qi', ch: 6, hidden: false, desc: '桐油没干，我扶了一把。后来的人说是河神按的。' },
      jiulu: { name: '旧橹', cat: 'ren', mood: 'hao', ch: 6, hidden: false, desc: '柄上磨出两只手的窝。骂它的话，三十四年没换过。' },
      huangniu: { name: '黄牛石', cat: 'shan', mood: 'jing', ch: 6, hidden: false, desc: '上水看了它三天，下水没看见它。' },
      qianhen: { name: '纤痕', cat: 'shan', mood: 'qing', ch: 6, hidden: false, desc: '石头上一圈一圈的槽。绳子换了几百根，肩膀也是。' },
      dashu: { name: '黄葛树', cat: 'mu', mood: 'jing', ch: 6, hidden: false, desc: '早上两片叶子，上午坐得下两个人。春天落叶，别笑它。' },
      zitai: { name: '青苔字', cat: 'shan', mood: 'jing', ch: 6, hidden: false, desc: '一个字，缺胳膊少腿，在水边站了三十四年。' },
      kongtan: { name: '空坛', cat: 'ren', mood: 'hao', ch: 6, hidden: false, desc: '酒没了，坛子还记得自己装过什么。' },
      qiantiao: { name: '欠条', cat: 'ren', mood: 'hao', ch: 6, hidden: false, desc: '灶烟熏了三十四年，字还是很得意。' },
      yuancheng: { name: '远城', cat: 'tian', mood: 'qing', ch: 6, hidden: false, desc: '回头看，城小得能拿手盖住。云还在往外走。' },
      bailang: { name: '白浪', cat: 'shui', mood: 'hao', ch: 6, hidden: false, desc: '进来的时候带着一条鱼，走的时候没带走。' },
      bage: { name: '巴歌', cat: 'ren', mood: 'qing', ch: 6, hidden: true, desc: '四句，说给一摞碗听的。她说我什么也没听见。' },
      yongdeng: { name: '永安灯', cat: 'ren', mood: 'jing', ch: 6, hidden: true, desc: '第三层只有墨线，一盏灯。我把它按了回去。' },
    },
    cast: {
      // “雾里的人”故意不登记：没有大像，玩家也只听得见声音
      boatman_y: { name: '船工', model: 'boatman_young', portrait: 'boatman_young', alive: '虚构', fict: true, codex: false, bio: '年轻时候的老艄公。二十出头，牙是齐的，骂人的话已经定稿了。他有件事不肯让人知道。' },
      tealady: { name: '茶棚娘子', model: 'tealady', portrait: 'tealady', alive: '虚构', fict: true, bio: '虚构。在白帝城下支茶棚。男人下江去了，说十月回来，没说哪一年。旁人叫她寡妇，她说没见着人，不算。' },
      teagirl: { name: '茶棚丫头', model: 'teagirl', portrait: 'teagirl', alive: '虚构', fict: true, codex: false, bio: '虚构。茶一文，钱搁碗底下。她是谁家的孩子，要看三十四年前有没有人去扶那根柱子。' },
      child_miao: { name: '卖苗的孩子', model: 'child', portrait: 'child', alive: '虚构', fict: true, codex: false },
      mason: { name: '石匠', model: 'mason', portrait: 'mason', alive: '虚构', fict: true, codex: false },
      guard: { name: '守城的汉子', model: 'soldier_tang', portrait: 'soldier_tang', alive: '虚构', fict: true, codex: false },
    },
    poems: {
      c6_banu: { title: '巴女词', author: '李白', year: '作年不详，一说早年出蜀时在江上', en_title: 'Song of a Girl of Ba',
        lines: ['巴水急如箭', '巴船去若飞', '十月三千里', '郎行几岁归'],
        en: ['The waters of Ba run fast as an arrow,', 'the boats of Ba go off as if in flight.', 'Ten months, three thousand li:', 'in what year, love, will you come home?'],
        fact: '收在李白集中，像民歌。', lie: '头一个念它的人，在白帝城底下洗碗。集子上没有写。' },
      c6_jingmen: { title: '渡荆门送别', author: '李白', year: '开元十二、十三年（724、725），出蜀时', en_title: 'Crossing Beyond Jingmen, a Farewell',
        lines: ['渡远荆门外', '来从楚国游', '山随平野尽', '江入大荒流', '月下飞天镜', '云生结海楼', '仍怜故乡水', '万里送行舟'],
        en: ['I have crossed far, out beyond Jingmen,', 'to travel in the land of Chu.', 'The mountains end where the level plain begins;', 'the river runs on into the great waste.', 'The moon comes down, a mirror flown from the sky;', 'the clouds pile up, towers over a sea.', 'Still I love these waters of my home:', 'ten thousand li they see my boat along.'],
        fact: '荆门山在今湖北宜都，出了三峡，山到这里为止。“仍怜”《全唐诗》作“仍连”。题目叫“送别”，送他的是水。', lie: '水送了他一万里。三十四年后的一个晚上，有人舀了一碗还给他。' },
    },
    codex: {
      c6_jingmen: { title: '他没有回去过', type: '疑', text: '李白在蜀中长大，二十四五岁出蜀，此后的诗文里看不出他回去过。长流夜郎的路要逆水上三峡，乾元二年春遇赦，通行的说法是在白帝城一带。从白帝到他长大的昌隆，还有上千里水路。《南流夜郎寄内》说“南来不得豫章书”，一般据此说妻子宗氏那时在豫章，今天的南昌，在东边。往东，也是回家。这一夜的话是本作虚构。', src: '李白《渡荆门送别》《早发白帝城》《南流夜郎寄内》；系年据通行说法' },
      c6_zhe: { title: '流罪以下', type: '疑', text: '乾元二年春，因旱下制，死罪减为流放，流罪以下放免。“天下见禁囚徒”几句，今人讲李白遇赦时常引，说出自《唐大诏令集》。他在哪里接到这张纸，有白帝城、巫山等说法。念赦书的情景是本作演绎。', src: '《新唐书·肃宗纪》；《唐大诏令集》（据年谱转引）' },
      c6_banu: { title: '巴女词', type: '疑', text: '“巴水急如箭，巴船去若飞。十月三千里，郎行几岁归。”收在李白集中，像民歌。有人认为是早年出蜀时在江上写的，没有定论。茶棚娘子先念，是本作演绎。', src: '李白《巴女词》' },
      c6_emei: { title: '峨眉山月歌', type: '史', text: '“峨眉山月半轮秋，影入平羌江水流。夜发清溪向三峡，思君不见下渝州。”一般认为是李白初离蜀地时所作。二十八个字里有五个地名，像一个人急着把路走完。', src: '李白《峨眉山月歌》；系年据通行说法' },
      c6_shangxia: { title: '上三峡', type: '史', text: '“巫山夹青天，巴水流若兹。巴水忽可尽，青天无到时。三朝上黄牛，三暮行太迟。三朝又三暮，不觉鬓成丝。”一般认为写于流放夜郎、逆水入峡的路上。和《早发白帝城》是同一条江。', src: '李白《上三峡》' },
      c6_jiao: { title: '掷珓', type: '史', text: '两片一对，掷在地上，看仰看扣，问神的意思。早先用蚌壳，后来削竹木，这一说只见到转引，存疑。韩愈登衡山，庙里的人就拿杯珓教他掷，还说“此最吉余难同”。一仰一扣算“圣”，见于宋人笔记；唐人怎么叫，不清楚。珓立住三十四年，是本作演绎。', src: '韩愈《谒衡岳庙遂宿岳寺题门楼》；叶梦得《石林燕语》卷一；程大昌《演繁露》' },
      c6_yongan: { title: '永安宫', type: '史', text: '蜀汉章武三年（223），刘备兵败后病死在永安，就是白帝城一带。临终把儿子托付给诸葛亮。杜甫后来住在夔州，写过“崩年亦在永安宫”。画里第三层是本作演绎。', src: '《三国志·先主传》《诸葛亮传》；杜甫《咏怀古迹》' },
      c6_huangge: { title: '黄葛树', type: '疑', text: '川东江边常见的大树，根能抱住石头，插枝就活。民间说它哪个季节种下，就在哪个季节落叶。这是口头流传的说法，不是植物学的定论。它木质偏软，一般不拿来做橹。', src: '川渝民间说法' },
    },
  },
};
