// 舆图上的地点。ll=[经度,纬度]（或 map=[x,y] 0..1），dx/dy=错开的像素；art=小景；unlock/scenes[].unlock 对主线存档求值，另有 reach.chN（到过哪一章）
// pages=残页对应的典故 id，拾得标记 flag.x_pg_<地点>_<n>（永久）；only=只有外传用到时才画出来
// ---- 漫游章节：residents 里每个人两三句话，pages 里每页一处 ----
const N2 = ['', '一', '两', '三', '四'];
/** f(地点, 场景id, 场景字段, 居民[{id,name,model,at,pose,say,again}], 残页[[序号,落脚点,台词]], 物件[[点,标签,台词]], 开场白) */
const f = (pl, id, o, who, pages, spots = [], open = '') => {
  const S = [`## ${id}_open\n${open}`], pg = (i) => `flag.x_pg_${pl}_${i}`;
  for (const w of who) S.push(`## ${id}_${w.id}\n@if flag.f_${w.id}\n${w.again.map((l) => '  ' + l).join('\n')}\n@else\n${w.say.map((l) => '  ' + l).join('\n')}\n  @set f_${w.id}\n@end`);
  for (const [i, , l] of pages) S.push(`## ${id}_pg${i}\n${l[0]}\n@set x_pg_${pl}_${i}\n@codex ${l[1]}\n${l[2] || ''}`);
  spots.forEach(([, , l], i) => S.push(`## ${id}_s${i}\n${l.join('\n')}`));
  const left = pages.map(([i, at], k) => ({ if: '!' + pg(i), text: `有张旧纸让风吹到这边来了。还差${N2[pages.length - k]}页`, at }));
  return { id, ...o, start: id + '_open', story: S.join('\n\n') + '\n', actors: [...who.map((w) => ({ id: w.id, name: w.name, model: w.model, at: w.at, pose: w.pose || 'idle', if: '', talk: `${id}_${w.id}`, ...(w.wander ? { wander: w.wander } : {}) })), ...(o.actors || [])], hotspots: [...pages.map(([i, at]) => ({ id: 'pg' + i, at, r: 2.6, label: '残页', node: `${id}_pg${i}`, if: '!' + pg(i) })), ...spots.map(([at, label], i) => ({ id: 's' + i, at, r: 2.8, label, node: `${id}_s${i}` }))], props: pages.map(([i, at]) => ({ id: 'pg' + i, at, if: '!' + pg(i), model: 'draft', scale: 1.6, rot: i * 47 })), gazes: [], goals: [...left, { if: '', text: '没什么要紧事。随便走走，想回去了就点“归卷”' }], sides: [] };
};

export default {
  studio: { peek: false, name: '修复室', old: '', now: '西安', ll: [108.94, 34.27], dx: -205, dy: -78, r: 60, art: 'house', ch: ['ch0', 'ch8'], unlock: 'reach.ch0', card: 'gudeng', blurb: '三楼靠东那间。灯总是忘了关，暖气总是停得早。故事从这张桌子开始。', pages: ['d_sanbaishou'],
    scenes: [f('studio', 'night', { label: '深夜', when: '雪还在下', scene: 'studio', variant: null, spawn: 'start', time: 'night', weather: 'snow', music: 'studio', unlock: 'reach.ch1' }, [],
      [[1, 'shelf', [': 书架最底下压着一张旧书页，从外婆那本上掉下来的。', 'd_sanbaishou', '> 页脚有铅笔画的一只鸭子。我五岁画的，她没有擦。']]],
      [['window', '窗', [': 雪停一阵，下一阵。楼下的猫脚印让新雪盖住了，又踩出来一行。']], ['phone', '手机', ['小周: 你到底走没走？', '小周: 算了，别回我了。灯记得关。', '> 我把灯关了，又开开。太黑，找不着鞋。']], ['chair', '椅子', [': 椅子腿下垫着一折报纸。不垫的话，往左歪。', '> 垫了四年了。报上的天气预报是晴。']]], '> 桌上的纸还是老样子。急不来。\n: 屋里只有灯在响。') ] },
  changan: { name: '长安', old: '京师，西京', now: '陕西西安', ll: [108.94, 34.27], r: 100, art: 'city', ch: ['ch2', 'ch5'], unlock: 'reach.ch2', card: 'denghuo', blurb: '一百零八坊，横平竖直，天一黑就关门。一年里有三个晚上不关。', pages: ['d_quejin', 'd_xiangsi', 'd_chunwang'],
    scenes: [f('changan', 'shangyuan', { label: '上元夜', when: '天宝二年', scene: 'changan', variant: 'sheng', spawn: 'start', time: 'night', weather: 'none', music: 'changan', unlock: 'reach.ch3' }, [
      { id: 'masker', name: '卖面具的', model: 'villager_m', at: 'market', say: ['卖面具的: 狐狸五文，昆仑奴八文，自己的脸不卖。', '我: 有没有猫的？', '卖面具的: 猫的不做。戴上的人都不理我，钱也不给。'], again: ['卖面具的: 您试试这个老虎的。上一位戴走了，回家把自己媳妇吓哭了，又来退。', '卖面具的: 我没退。哭完她也买了一个。'] },
      { id: 'pei', name: '醉客', model: 'villager_m', at: 'tavern_c', pose: 'sit', say: ['醉客: 你知道贺监家的马为什么不摔他？', '我: 为什么？', '醉客: 马也喝了。', '醉客: 杜家那小子要是在，准得把这个写成[[诗|d_yinzhong]]。'], again: ['醉客: 我没醉。我数给你听，这桌上三个杯子，我只碰过四个。'] },
      { id: 'mother', name: '妇人', model: 'villager_f', at: 'canal', say: ['妇人: 看见一只绣鞋没有？左脚的。', '我: 街上有一地。', '妇人: 我知道。我捡了六只了，没有一只是我的，有两只比我那只好看。'], again: ['妇人: 七只了。我打算明年开个鞋铺。'] },
      { id: 'kid', name: '孩子', model: 'child', at: 'bridge', wander: 2, say: ['孩子: 你猜我这盏灯里头是什么？', '我: 蜡烛？', '孩子: 是一只蛾子！它自己进去的。我爹说它是来考功名的。'], again: ['孩子: 蛾子走了。大概没考上。'] }],
      [[1, 'drum', [': 鼓架底下压着半页纸，写的是全城的坊名，写到第四十个，那人不耐烦了，画了一个棋盘。', 'd_quejin', '> 画得倒是准。']], [2, 'garden_b', [': 花根边上半张笛谱。谱子断在第三段，后面用指甲掐了一道。', 'd_xiangsi', '> 这一段是该慢一点。']]],
      [['stage', '圆毯', [': 毯子中间磨得透了光。隔着鞋底，还是热的。']], ['temple', '佛寺', [': 廊下那盏灯还亮着。弹琴的人不在，琴也不在。', '> 垫子是温的。也可能是猫。']]], ': 灯还是那一街的灯，人还是挤。\n> 没有约，也没有人要背。头一回能慢慢看。'),
    f('changan', 'xianluo', { label: '沦陷之春', when: '至德二载', scene: 'changan', variant: 'po', spawn: 'start', time: 'dawn', weather: 'ash', music: 'ruin', unlock: 'reach.ch6' }, [
      { id: 'soldier', name: '老卒', model: 'villager_m', at: 'wall_e', pose: 'sit', say: ['老卒: 我年轻的时候守过关。有个县尉路过，写了首诗，头一句就把我问住了。', '老卒: [[秦时明月|d_qinshi]]汉时关。我说大人，这关是前年修的。', '老卒: 他说，月亮不是。'], again: ['老卒: 后来我每回站夜哨，都要看它两眼。', '老卒: 关丢了。它倒是还来。'] },
      { id: 'well', name: '妇人', model: 'villager_f', at: 'canal', say: ['妇人: 井在那头。水是好的，桶没有了。', '我: 那您怎么打水？', '妇人: 用灯笼。糊了三层纸，漏得慢，走快些还剩一半。'], again: ['妇人: 今天剩了一多半。我走得越来越快了。'] },
      { id: 'boy', name: '孩子', model: 'child', at: 'market', say: ['孩子: 我在看摊。', '我: 摊上什么也没有啊。', '孩子: 我爹说，摊子要有人占着。等东西回来了，就不用再抢地方。'], again: ['孩子: 今天有人来问价了。我说还没到货。'] }],
      [[3, 'alley2', [': 砖缝里塞着一张纸，雨水洇过，还认得出最后一个字：“深”。', 'd_chunwang', '> 墙头的草，确实很深了。']]],
      [['gate', '城门', [': 门开着一条缝。缝里看得见外头的麦田，绿得很用力。']], ['stage', '石墩', [': 那张圆毯早没有了，石头上还留着一圈比别处白的印子。']]], ': 天还没亮透。灰落下来，像不肯化的雪。\n> 我把脚步放轻。草比我先听见。')] },
  wangchuan: { name: '辋川', old: '蓝田辋谷', now: '陕西蓝田', ll: [109.4, 34.05], dx: 136, dy: 92, r: 64, art: 'house', ch: ['ch3'], unlock: 'reach.ch3', card: 'kongshan', blurb: '王维的山居。二十处景，他和裴迪一人写了二十首。剩下的地方，都是安静。', pages: ['d_mojie', 'd_xinyiwu', 'd_wangchuantu'],
    scenes: [f('wangchuan', 'kong', { label: '空山', when: '天宝三载 · 秋', scene: 'wangchuan', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'wangchuan', unlock: 'reach.ch4' }, [
      { id: 'xinbo', name: '樵夫', model: 'woodcutter', at: 'woodcutter', say: ['樵夫: 主人进城当值去了。小裴也去了。', '樵夫: 山里总算静下来了。', '我: 那不是挺好？', '樵夫: 好是好。静到第三天，我自己开始跟斧头说话。'], again: ['樵夫: 斧头不爱搭理我。可能是像王先生。'] },
      { id: 'monk', name: '僧人', model: 'monk', at: 'bridge', say: ['僧人: 施主从哪里来？', '我: 桥那边。', '僧人: 贫僧也是。那我们都是从桥那边来的。', '> 他从对岸来的。我们说的不是同一个那边。'], again: ['僧人: 贫僧想了一下，施主说的那边，是这边。'] },
      { id: 'fisher', name: '渔人', model: 'boatman', at: 'lake', pose: 'sit', say: ['渔人: 别出声。', ': 我站了好一会儿。', '渔人: 行了，跑了。', '我: 我没出声啊。', '渔人: 我知道。是我自己打的喷嚏。'], again: ['渔人: 今天一条也没有。鱼也进城当值去了吧。'] }],
      [[1, 'deep', [': 青苔上落了一页纸，像是临了一半的山水。溪石画了，水没有画，听得见。', 'd_mojie', '> 袖口有点潮。没有下雨。']], [2, 'pine', [': 松针底下一页诗，字写得很慢，每个字都等了等前一个。', 'd_xinyiwu', '']], [3, 'bamboo', [': 竹根上挂着一角旧绢，画的就是这片竹子。画里也有一个人站着看。', 'd_wangchuantu', '> 看久了，不知道谁在谁里头。']]],
      [['wangwei', '石座', [': 石头上两只杯子，杯口朝下，扣得很齐。', '> 一只是我的。']], ['deer', '栅栏', [': 栅栏门还是敞着。地上有新鲜的蹄印，进去一行，出来一行。', '> 回来过。这事得告诉裴迪。']]], ': 山里很静。静得能听见静。\n> 这回没有人喊。')] },
  songshan: { name: '嵩山', old: '中岳，嵩高', now: '河南登封', ll: [113.0, 34.5], r: 78, art: 'temple', ch: ['ch4'], unlock: 'reach.ch4', card: 'huanghe', blurb: '元丹丘的山居在这里，露台塌了一角。站在那一角旁边，看得见黄河。', pages: ['d_wuyue', 'd_huangheguan', 'd_xiongdi'],
    scenes: [f('songshan', 'xiaori', { label: '散席以后', when: '天宝四载 · 秋', scene: 'songshan', variant: null, spawn: 'start', time: 'dusk', weather: 'leaves', music: 'songshan', unlock: 'reach.ch5' }, [
      { id: 'dan', name: '元丹丘', model: 'yuandanqiu', at: 'furnace', say: ['元丹丘: 都走了。清静。', '元丹丘: 我把炉子点上了，这回真炼丹。', '我: 里头是什么？', '元丹丘: ……芋头。', '元丹丘: 芋头也是要火候的。'], again: ['元丹丘: 他们说明年秋天还来。我把那几床被子都晒了。', '元丹丘: 清静归清静，芋头一个人吃不完。'] },
      { id: 'boy2', name: '沽酒童子', model: 'child', at: 'gate', say: ['沽酒童子: 我是来还裘的。', '我: 还？', '沽酒童子: 我娘说，穿着做饭，总觉得有人要念诗。', '沽酒童子: 后来她又不舍得了，叫我来问一声，能不能不还。'], again: ['沽酒童子: 你就当我没来过。'] },
      { id: 'herb', name: '采药人', model: 'woodcutter', at: 'cliffpine', say: ['采药人: 这棵松树，从前是直的。', '我: 风吹弯的？', '采药人: 听他们唱歌听的。'], again: ['采药人: 这两天又直回去一点。'] }],
      [[1, 'exit', [': 路碑的拓片，拓的人手抖，“嵩”字的山头拓成了两座。', 'd_wuyue', '']], [2, 'terrace', [': 塌掉那一角的石缝里夹着一页，墨让河风吹淡了。', 'd_huangheguan', '> 我探头看了看。河是往东流的，这一点没有争议。']], [3, 'hall', [': 席子底下一张纸，抄得工工整整，左上角记着：酒，三坛。', 'd_xiongdi', '> 是杜甫的字。他连夸人都记了账。']]],
      [['table', '桌子', [': 桌上十一只杯子洗得干干净净，倒扣着。第十二只没有洗。', '> 底下压着张条：“岑勋的，还没喝完。”']], ['horse', '空马棚', [': 食槽里添了新草。', '> 马早换成酒了。不知道是谁添的。']]], ': 堂上空了，酒味还没有散。\n> 热闹走了以后，山显得特别高。')] },
  lushan: { name: '庐山', old: '匡庐，寻阳郡', now: '江西九江', ll: [115.98, 29.55], dy: 26, r: 92, art: 'temple', ch: ['ch1'], unlock: 'reach.ch1', card: 'feiliu', blurb: '一座让人写了一千多年还没写完的山。有个二十五岁的人在这儿跟瀑布吵过三天。', pages: ['d_daxiong', 'd_taohua', 'd_taoyuan'],
    scenes: [f('lushan', 'zhou', { label: '白日', when: '开元十三年 · 秋', scene: 'lushan', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'lushan', unlock: 'reach.ch2', flags: { gully: 'gusong' }, fills: { gully: 'gusong' } }, [
      { id: 'po', name: '阿婆', model: 'granny', at: 'granny', say: ['阿婆: 那个后生下山啦。走的时候，剑还在，鞋换了一只。', '我: 酒钱呢？', '阿婆: 他说记着。我说我不识字，记不了。他说那更好。'], again: ['阿婆: 坐。今天的茶忘了放盐，我觉得不好喝，你们城里人兴许爱喝。'] },
      { id: 'wood', name: '樵夫', model: 'woodcutter', at: 'woodcutter', say: ['樵夫: 他走了以后，瀑布小了。', '我: 是入秋了，水少。', '樵夫: 我说的是响声。没人跟它吵，它也懒得使劲。'], again: ['樵夫: 昨天我替他骂了两句。还行，它回嘴了。'] },
      { id: 'painter', name: '画壁的', model: 'villager_m', at: 'shrine', say: ['画壁的: 墙上那头鹿，是你放跑的？', '我: 它自己走的。', '画壁的: 走了好。我画了三年，就差它那条后腿，怎么画都像凳子。'], again: ['画壁的: 我改画石头了。石头不挑腿。'] }],
      [[1, 'cloud', [': 崖边石头上压着一页，墨色很新，像是还没有写出来的诗。', 'd_daxiong', '> 我在山里走了这么久，也没说清它长什么样。']], [2, 'stream', [': 溪水里漂下来一页，粘着几片花瓣。山下的花早谢了。', 'd_taohua', '']], [3, 'tea', [': 茶寮的篱笆底下种着几棵菊花，花底下一张纸。', 'd_taoyuan', '> 我一抬头，山就在那儿。不是我去看的。']]].map((p) => p[1] === 'stream' ? [p[0], 'pool_b', p[2]] : p),
      [['pine', '老松', [': 老松还歪着。歪得比上回更有把握了。']], ['ledge_b', '石台', [': 石台上两个人躺过的地方，苔还没有长回来。']]], ': 雾已经散了。鸡叫了一声，叫完自己也觉得早。\n> 不赶路的时候，山是会往人跟前凑的。'),
    f('lushan', 'ye', { label: '夜', when: '同一年 · 有银河', scene: 'lushan', variant: null, spawn: 'tea', time: 'night', weather: 'none', music: 'lushan', unlock: 'reach.ch2', flags: { gully: 'gusong' }, fills: { gully: 'gusong' } }, [
      { id: 'monk2', name: '僧人', model: 'monk', at: 'shrine', say: ['僧人: 施主也睡不着？', '我: 出来看看天。', '僧人: 贫僧是出来看灯油的。佛前那盏，今晚用不着点，省一钱。'], again: ['僧人: 贫僧替佛祖看过了，外头比里头亮。'] },
      { id: 'po2', name: '阿婆', model: 'granny', at: 'granny', pose: 'sit', say: ['阿婆: 老了，觉少。坐着听水。', '阿婆: 从前我儿子怕黑，我跟他说，那条亮的是天上的溪，也有人在边上卖茶。', '我: 他信吗？', '阿婆: 信。他问我，天上的茶放不放盐。'], again: ['阿婆: 你说长安看不看得见这条溪？', '我: 看得见。灯少的时候。'] }],
      [], [['ledge_b', '石台', [': 石头还是温的。银河在头顶上，一声不响地往下掉。', '> 我躺了一会儿。一个人躺，地方宽了一半。']], ['pool', '潭', [': 潭里也有一条银河，让瀑布打得碎碎的。']]], ': 夜里的山没有颜色，只有声音和星星。')] },
  gorge: { name: '白帝城', old: '夔州，三峡', now: '重庆奉节', ll: [109.56, 31.04], dy: -8, r: 80, art: 'tower', ch: ['ch6'], unlock: 'reach.ch6', card: 'caiyun', blurb: '三峡的上口。上水的船在这里发愁，下水的船在这里喝酒。', pages: ['d_yuanming', 'd_shennv', 'd_bazhen'],
    scenes: [f('gorge', 'zhao', { label: '早晨', when: '乾元二年 · 春', scene: 'gorge', variant: null, spawn: 'start', time: 'dawn', weather: 'none', music: 'gorge', unlock: 'reach.ch7' }, [
      { id: 'laoda', name: '老艄公', model: 'boatman', at: 'boatman', say: ['老艄公: 你也要坐船？先说清楚，写诗不抵船钱。', '我: 我不会写。', '老艄公: 那就好。上回那个白毛的，下船以后，一船的人都在念他那几句，桨都划不齐。'], again: ['老艄公: 我今早试了试，从这儿到江陵，两天半。', '老艄公: 他要是写两天半，就没人念了。这我懂。'] },
      { id: 'wash', name: '妇人', model: 'villager_f', at: 'pier', say: ['妇人: 猿又叫了一夜。', '我: 听着难过吗？', '妇人: 你们外来的听着难过。我们听着，是明天要下雨。'], again: ['妇人: 你看，云上来了。它们比县里的告示准。'] }],
      [[1, 'boat', [': 船板缝里塞着一页纸，堵漏用的。渔歌抄在上头，叫水泡开了。', 'd_yuanming', '> 没漏。看来好诗也能压舱。']], [2, 'view', [': 城垛上一页，压纸的石头是湿的。', 'd_shennv', '> 对面山头的云，早上来，傍晚也来。']], [3, 'start', [': 路边一块石头，底下压着半张军图似的东西。看了半天，画的是石头。', 'd_bazhen', '']]].map((p) => p[1] === 'start' ? [p[0], 'libai', p[2]] : p),
      [], ': 云还是从江面一直堆到城门口。\n> 这回没有船等我。可以慢慢看它散。')] },
  caishi: { peek: false, name: '当涂', old: '宣州当涂，采石矶', now: '安徽马鞍山', ll: [118.45, 31.62], dx: 6, dy: 34, r: 76, art: 'boat', ch: ['ch7'], unlock: 'reach.ch7', card: 'jiangyue', blurb: '李阳冰做县令的地方。江边有块石头，伸出去老远，月亮好的晚上，总有人坐在上头。', pages: ['d_xietiao', 'd_tianmen', 'd_caishimu'],
    scenes: [f('caishi', 'xue', { label: '雪后', when: '又一年 · 冬', scene: 'caishi', variant: null, spawn: 'start', time: 'dusk', weather: 'snow', music: 'caishi', unlock: 'reach.ch8' }, [
      { id: 'yang', name: '李阳冰', model: 'liyangbing', at: 'yangbing', say: ['李阳冰: 扫雪。别踩，那是个“月”字。', '我: 怎么缺了一笔？', '李阳冰: 猫踩的。老夫看了看，比老夫写的好，就留着了。'], again: ['李阳冰: 集子编完了。序写了四遍，越写越短。', '李阳冰: 写到末了，发现他自己都说过了。'] },
      { id: 'fish2', name: '渔人', model: 'boatman', at: 'river_b', pose: 'sit', say: ['渔人: 来看月亮的吧？坐那块石头，那块看得全。', '渔人: 这阵子总有人来，坐一会儿，倒一杯酒在江里，走了。', '我: 您不嫌吵？', '渔人: 不嫌。鱼都比别处的好钓，就是有点晃。'], again: ['渔人: 你问捞月那个事？我天天在这儿，没看见。', '渔人: 可人家问我，我都说看见了。'] }],
      [[1, 'snowpine', [': 树底下，雪里，露出一个纸角。不是酒。', 'd_xietiao', '> 我还是把底下的雪又扒了扒。没有酒。']], [2, 'river', [': 矶头的石缝里插着一页，朝着江，像张帆。', 'd_tianmen', '']], [3, 'desk', [': 案上许多过路人留的诗，一张压一张，谁也不肯在底下。', 'd_caishimu', '> 我数了数，二十来首。没有一首是写猫的。']]],
      [['bed', '窗下', [': 被子叠得四四方方，是读书人叠的，没有叠过几回。', '> 窗子还是朝着那个方向，看不见月亮。']]], ': 雪停了又下，江面白一阵，黑一阵。\n> 屋里有灯。')] },
  // ---- 只有外传用到时才出现 ----
  ...Object.fromEntries([
    ['luoyang', '洛阳', '东都', '河南洛阳', [112.45, 34.62], 'city1', '牡丹、龙门、说不完的旧事。去长安的人，多半先在这里等过消息。', -30, -58], ['chengdu', '成都', '益州，锦城', '四川成都', [104.06, 30.66], 'house', '锦江边上，有人盖了间草堂，屋顶让风吹走过。'], ['wuchang', '黄鹤楼', '鄂州江夏', '湖北武汉', [114.3, 30.55], 'tower', '送人的地方。帆看不见了，江还在。', 0, -20],
    ['yangzhou', '扬州', '广陵', '江苏扬州', [119.42, 32.39], 'house', '烟花三月，下的就是这里。', 0, -14], ['liangzhou', '凉州', '武威郡', '甘肃武威', [102.64, 37.93], 'wall', '葡萄酒，夜光杯，琵琶一响，有人就该上马了。'], ['yumen', '玉门关', '沙州', '甘肃敦煌', [97.6, 40.2], 'wall', '再往西，春风也要想一想。', 40], ['kuaiji', '会稽', '越州，山阴', '浙江绍兴', [120.58, 30.0], 'house', '镜湖的水，贺知章家门口的水。'],
    ['xunyang', '浔阳', '江州', '江西九江', [115.99, 29.73], 'house', '枫叶荻花，秋天夜里有船停着。', -134, -58], ['xuancheng', '宣城', '宣州', '安徽宣城', [118.75, 30.95], 'house', '敬亭山在城北，不高，经看。', -10, 20], ['languan', '蓝关', '蓝田关', '陕西蓝田', [109.75, 33.85], 'wall', '从长安往南，翻过这道关，回头就看不见城了。', 230, 10],
    ['jinling', '金陵', '江宁，石头城', '江苏南京', [118.8, 32.05], 'city1', '六朝的旧地方，燕子认得门。', -20, -30], ['suzhou', '姑苏', '苏州', '江苏苏州', [120.6, 31.3], 'temple', '城外有座寺，夜里敲钟。', 0, 6], ['hongzhou', '洪州', '豫章', '江西南昌', [115.9, 28.68], 'tower', '滕王阁在江边，等一个路过的年轻人。', -20, 30], ['youzhou', '幽州', '蓟北', '北京', [116.4, 39.9], 'wall', '有座台子，登上去的人，前也看不见，后也看不见。'],
    ['puzhou', '鹳雀楼', '蒲州', '山西永济', [110.3, 34.85], 'tower', '三层，每层看见的都不一样多。', 40, -56], ['zhongnan', '终南山', '南山', '陕西西安', [108.6, 33.95], 'temple', '长安人一抬头就看得见。想做官的人也爱往里头躲。', -120, 60], ['yongzhou', '永州', '零陵', '湖南永州', [111.6, 26.4], 'boat', '江上下雪，还有人钓鱼。', 0, -80],
    ['luntai', '轮台', '北庭庭州', '新疆乌鲁木齐一带', [87.6, 43.6], 'wall', '天山北边的军城。八月下雪，旗子冻得不会翻。', 40, 0],
  ].map(([id, name, old, now, ll, art, blurb, dx = 0, dy = 0]) => [id, { name, old, now, ll, dx, dy, art: art === 'city1' ? 'temple' : art, blurb, only: true, unlock: '', scenes: [], pages: [] }])),
};
