// 人物表。剧情里的“说话人”用 name（或 alias）匹配到条目。
// 立绘：优先取当前场景里该角色 actor 的 model（同一人不同年龄立绘不同）；不在场时取 portraits[章id] || portrait。
// models：同一人的不同年龄。codex:false 不进人物图鉴。bio2：看过尾声（meta.endings 非空）后才显示。
export default {
  player: {
    name: '我', model: 'player_m', models: { m: 'player_m', f: 'player_f' }, portrait: 'player_m', portraitsByBody: { m: 'player_m', f: 'player_f' },
    alive: '现代人', fict: true, codex: false,
    bio: '虚构。古籍修复师，西安。手稳，话少。唐朝人都管我叫贾淳。',
    bio2: '贾淳，生平不详。',
  },
  libai: {
    name: '李白', model: 'libai_mid', models: { young: 'libai_young', mid: 'libai_mid', old: 'libai_old' }, portrait: 'libai_mid',
    portraits: { ch1: 'libai_young', ch2: 'libai_mid', ch3: 'libai_mid', ch4: 'libai_mid', ch6: 'libai_old', ch7: 'libai_old' },
    bond: true, alive: '701—762',
    bio: '字太白。商人之子，不能应科举，便决定写得让人没法假装没看见。四十二岁奉诏入京，不到两年又被客气地请了出来。好酒，好剑，好山，好朋友，不好静坐。',
    bio2: '死后五十五年，两个孙女说他想葬在青山，有人替他迁了坟。诗稿十存其一，存下来的，如今六七岁的孩子都会背。偶尔念错一个字。',
  },
  dufu: {
    name: '杜甫', model: 'dufu', models: { young: 'dufu', old: 'dufu_old' }, portrait: 'dufu',
    portraits: { ch4: 'dufu', ch5: 'dufu_old' },
    bond: true, alive: '712—770',
    bio: '字子美。比李白小十一岁，三十三岁上与他同游，此后写诗想了他一辈子。做事认真，睡觉认真，连别人的鞋带都看得见。一生没做过大官，倒是记住了许多没人记住的人。',
    bio2: '晚年漂泊江湘，死在一条船上。生前选诗的人很少选他，四十多年后，元稹才为他写下墓志铭，说诗人以来未有如子美者。他自己没有听到。',
  },
  wangwei: {
    name: '王维', model: 'wangwei', portrait: 'wangwei', bond: true, alive: '701—761',
    bio: '字摩诘。与李白同年生，通音律，善画，状元出身。三十来岁丧妻，再未续娶。在辋川有一处山居，朝中有事便去当值，无事便回来听松。话总留一半。',
    bio2: '安史乱中陷贼，因一首《凝碧池》和弟弟以官职相赎，得免于罪。临终索笔，给亲友一一写信道别，搁笔而逝。辋川捐作了寺院。',
  },
  xiaoman: {
    name: '小满', alias: ['小满的声音'], model: 'xiaoman_child', models: { child: 'xiaoman_child', adult: 'xiaoman_adult' }, portrait: 'xiaoman_child',
    portraits: { ch2: 'xiaoman_child', ch5: 'xiaoman_adult', ch6: 'xiaoman_adult', ch7: 'xiaoman_adult' },
    bond: true, alive: '生卒无考', fict: true,
    bio: '虚构。长安卖灯的小姑娘，嘴比灯硬，怕黑，不承认。跟我学过几个字，每个字的末一笔都按得很重，怕它跑了。',
    bio2: '一生抄诗，走过许多州县，收了许多没人要的稿子，也教了许多孩子写头一个字。没有留下姓名。只在一卷画的命纸底下，交过一次作业。',
  },
  hezhizhang: {
    name: '贺知章', model: 'hezhizhang', portrait: 'hezhizhang', alive: '659—744',
    bio: '自号四明狂客。秘书监，八十五岁，仍然管不住自己的酒。初见李白便呼他“谪仙人”，解下腰间金龟换酒，这件事李白记了一辈子。',
    bio2: '天宝三载告老还乡，皇帝作诗送行。回到越州，孩子们笑着问他从哪里来。同年去世。李白后来重过，对着酒说：“金龟换酒处，却忆泪沾巾。”',
  },
  peidi: {
    name: '裴迪', alias: ['林子里的人'], model: 'peidi', portrait: 'peidi', alive: '生卒不详',
    bio: '关中人，王维的好友。《辋川集》二十景，王维写一首，他和一首。话多，跑得快，找鹿的本事一般。',
    bio2: '他冒险探望被囚的王维，把《凝碧池》诗带了出来，这首诗后来救了王维。至今翻开《辋川集》，他仍在每一页的另一边。',
  },
  chaoheng: {
    name: '晁衡', model: 'chaoheng', portrait: 'chaoheng', alive: '698—770',
    bio: '本名阿倍仲麻吕，十九岁随遣唐使来长安，中了进士，做了唐朝的官。温和，周到，看月亮的时候比别人久一些。',
    bio2: '天宝十二载乘船归国，遇风漂到安南。误传他已溺死，李白写诗哭他：“明月不归沉碧海。”他其实活着，辗转回到长安，再也没能回家。',
  },
  yuandanqiu: {
    name: '元丹丘', model: 'yuandanqiu', portrait: 'yuandanqiu', alive: '生卒不详',
    bio: '道士，李白最老的朋友之一，“丹丘生，杯莫停”说的就是他。在嵩山一带有山居。据本作观察，丹炉主要用来炖羊肉。',
    bio2: '李白写给他的诗有十几首，是集中得诗最多的朋友之一。他自己的事，史书几乎没有提。他大概也懒得提。',
  },
  cenxun: {
    name: '岑勋', model: 'cenxun', portrait: 'cenxun', alive: '生卒不详',
    bio: '“岑夫子”。南阳人，为寻李白走了很远的路。老实，酒量不行，劝一杯喝一杯。颜真卿那块《多宝塔碑》，碑文就是他撰的。',
    bio2: '碑还在，藏在西安碑林，离我的修复室不远。我去看过一回，在“岑勋撰”三个字前面站了一会儿，说：杯莫停。',
  },
  liyangbing: {
    name: '李阳冰', model: 'liyangbing', portrait: 'liyangbing', alive: '生卒不详',
    bio: '当涂县令，篆书自认李斯之后第一。按辈分是李白的族叔，年纪却小了一截。最恨别人少写笔画。耳朵时好时坏，看需要。',
    bio2: '他为李白编成《草堂集》十卷，集子后来散失，序留了下来。没有这篇序，我们不会知道李白最后那个冬天，也不会知道丢了九成。',
  },
  huji: {
    name: '胡姬', model: 'huji', portrait: 'huji', alive: '虚构', fict: true, clips: { play: 'pipa' }, // 她弹的是琵琶，不是琴
    bio: '虚构。长安酒肆的当垆女，祖上从很远的西边来，她自己没有回去过。算账快，记性好，诗人赊的账一笔不忘。收过一只金龟，先咬了一口。',
    bio2: '兵乱以后，酒肆空了。有人说在凉州见过她，柜台上搁着一张没结的旧账，欠账的人姓贺。',
  },
  boatman: {
    name: '老艄公', model: 'boatman', portrait: 'boatman', alive: '虚构', fict: true,
    bio: '虚构。在三峡撑了四十年船。骂水，骂石头，骂客人，没有一句重样。上水时拉过许多流放的人，下水的，李白是头一个。',
    bio2: '后来他逢人就说，那位白毛先生吐了他三舱。听的人都不信，说诗里不是这么写的。',
  },
  granny: {
    name: '阿婆', model: 'granny', portrait: 'granny', alive: '虚构', fict: true,
    bio: '虚构。庐山茶寮的主人。茶里放姜、放盐、放葱。养一只鸡，叫芦花。不识字，把李白的欠条当诗贴在墙上，正好挡住一个漏风的窟窿。',
    bio2: '茶寮早没有了。那张欠条要是留到今天，不知道值多少钱。她会说，值三壶。',
  },
  woodcutter: {
    name: '樵夫', alias: ['林子里另一个人', '辛伯'], model: 'woodcutter', portrait: 'woodcutter', alive: '虚构', fict: true,
    bio: '虚构。砍了四十年柴，话少，句句扫兴。庐山有一个，辋川也有一个，长得差不多，脾气也差不多。诗里写到“山里没有人”的时候，多半他就在旁边。',
    bio2: '《鹿柴》里的“人语响”，有两个字是他说的。那两个字是：“是羊。”',
  },
  shisheng: {
    name: '石生', model: 'villager_m', portrait: 'villager_m', alive: '虚构', fict: true,
    bio: '虚构。阿婆的儿子，断了半截左眉，在长安市集上卖胡饼。离家十年，自己不识字，也没想起来找人写封信。',
    bio2: '史书上没有他，也没有他娘，也没有那只叫芦花的鸡。',
  },
  laoru: {
    name: '老儒', model: 'villager_m', portrait: 'villager_m', alive: '虚构', fict: true, codex: false,
    bio: '虚构。长安街头的老先生，见不得人写错字。',
  },
  wineboy: {
    name: '沽酒童子', model: 'child', portrait: 'child', alive: '虚构', fict: true, codex: false,
    bio: '虚构。山下酒家的孩子。家里养鸭，因此识货。',
  },
  monk: {
    name: '僧人', model: 'monk', portrait: 'monk', alive: '虚构', fict: true, codex: false,
    bio: '虚构。扫地，挑水，见过的香客比经文多。',
  },
  soldier_tang: {
    name: '武侯', alias: ['唐兵', '巡夜的'], model: 'soldier_tang', portrait: 'soldier_tang', alive: '虚构', fict: true, codex: false,
    bio: '虚构。夜里巡街的兵。宵禁之后，满长安只有他们走大路。',
  },
  soldier_rebel: {
    name: '叛军', alias: ['叛军士兵', '巡兵', '胡兵', '军士', '守街的兵'], model: 'soldier_rebel', portrait: 'soldier_rebel', alive: '虚构', fict: true, codex: false,
    bio: '虚构。占了长安的兵。也有人夜里坐在灯楼底下，想家。',
  },
  villager_m: { name: '村人', alias: ['灯客', '路人', '客人'], model: 'villager_m', portrait: 'villager_m', alive: '虚构', fict: true, codex: false, bio: '虚构。路过的人。' },
  villager_f: { name: '妇人', alias: ['女子'], model: 'villager_f', portrait: 'villager_f', alive: '虚构', fict: true, codex: false, bio: '虚构。路过的人。' },
  child: { name: '孩子', alias: ['小孩', '男孩', '女孩', '石头', '阿九', '小豆', '双儿', '大头'], model: 'child', portrait: 'child', alive: '虚构', fict: true, codex: false, bio: '虚构。冬天里挤在一起取暖的那些。' },
  // 只闻其声，无模型无立绘
  xiaozhou: {
    name: '小周', model: null, portrait: null, alive: '现代人', fict: true, codex: false,
    bio: '虚构。隔壁科室的同事。负责催人下班，和送饺子。',
  },
  kids: { name: '孩子们', model: null, portrait: null, alive: '现代人', fict: true, codex: false, bio: '一段一分零七秒的录音。' },
  cat: {
    name: '墨团', model: 'cat', portrait: null, alive: '一滴墨',
    bio: '虚构，大概。黑猫，走路留墨印，爱踩画心。每个朝代都在，从不解释。跟着它走，一般不会错。',
    bio2: '手卷右下角的一滴墨。指甲盖大，没干透的样子。比从前胖了一点。',
  },
};
