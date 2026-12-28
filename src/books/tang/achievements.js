// 成就：id 发布后不可改（商店后台要对得上）。if 与剧本同一套条件写法。hidden = 达成前不显示说明。
export default [
  { id: 'saw_him', title: '他就在那儿', text: '白帝城，辞了他。', if: 'flag.c6_poem_done' },
  { id: 'let_go', title: '松手', text: '下江陵，没攥船帮。', if: 'flag.drift_light' },
  { id: 'jar', title: '三十四年陈', text: '埋下的那坛酒，喝上了。', if: 'flag.c6_drank' },
  { id: 'iou', title: '欠条', text: '有人把账还了。', if: 'flag.c6_iou', hidden: true },
  { id: 'paw', title: '先来的', text: '开元年间，已经有猫踩过。', if: 'flag.c6_paw', hidden: true },
  { id: 'old_friend', title: '故人', text: '看到一个结局。', if: 'count.endings>0' },
];
