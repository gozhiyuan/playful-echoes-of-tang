// 人物表：剧本里的模型名 → 用哪个文件、什么骨架、怎么上色。换素材只改这里（或直接替换同名 .glb），剧本、动作、场景都不用动。
//   file      模型文件名（models/<file>.glb；省略 = 与模型名相同）。画质档会先找 <file>@hi / <file>@lo
//   rig       不写 = 本游戏骨架（骨名 hips spine … ，A 字站姿）。外来骨架写 { height: 1.7 }，骨名自动认（Mixamo、虚幻、Rigify、Biped、VRM）；认不出再写 map: {hips:'…',…}
//             rig.clips { walk: 'Walking' }：这几个动作用它自带的，其余用我们的动作集
//   bare      没有鞍镫的马：骑的人两腿垂着
//   kind      是哪种兽（horse donkey cat deer monkey crow crane）：几匹马共用一套脾气和动作名
//   clips     { 语义动作: 动作集里的哪一段 }，如 { walk: 'walk_robe', idle: 'idle_robe' }（穿长袍的人）
//   material  { line 墨线, wash 罩染, soft 明暗柔和 }，0～1，覆盖默认的上色
//   stand     文件还没做好时先用谁顶着（文件一到自动让位）
//   src       来路与授权，发行清点用（docs/ASSET_PIPELINE.md）
export default {
  // 还没有自己模型的人：先借身形相近的
  shitou: { stand: 'child' }, miaohai: { stand: 'child' },
  boqin: { stand: 'child' },
  boqin_bear: { stand: 'child' },
  pingyang: { stand: 'xiaoman_child' },
  laolu: { stand: 'villager_m' },
  mason: { stand: 'villager_m' },
  huji: { clips: { play: 'pipa' } },   // 她弹的是琵琶，不是琴
  // 马有四匹，脾气一样（kind），各有各的文件（tools/characters/hoofed.py）。horse 是寻常的鞍马：三花鬃、缚尾
  horse_wuhua: { kind: 'horse' },                        // 《将进酒》里那匹五花马：青白花、鬃剪五花、鞍辔讲究
  x_horse_bx: { kind: 'horse', file: 'horse_pingan' },   // 平安：北庭馆驿的枣骝，齐鬃，旧鞍
  x_horse_xt: { kind: 'horse', file: 'horse_qiang', bare: true },    // 少年那匹吃纸的马：羌地来的，没上过鞍，长鬃散尾，一根草绳笼头
};

// 借身子的人各穿各的：模型名 → [衣料色, 腰带色]。自己的模型一到，这里就不管用了（actors.js dyed）
export const dye = {
  shitou: ['#94785a', '#5b4a3a'], miaohai: ['#7f8c55', '#6a5236'],
  mason: ['#8d8f8c', '#5a4a3c'], laolu: ['#6f7a5a'], boqin: ['#c98f4a', '#7a4a36'], boqin_bear: ['#c98f4a', '#7a4a36'], pingyang: ['#c9776a', '#7f9a86'],
  weizichun: ['#4a5f86', '#2d2a30'], envoy: ['#8a3f3a', '#2d2a30'], shisheng: ['#7a7468', '#6a4636'], groom: ['#a5764a', '#54463a'], zongshi: ['#8a92a0'],
  cui: ['#b9ada0'], monk_boy: ['#b7955c', '#8a6a42'], cornseller: ['#5a86a8'], wineboy: ['#b5633f', '#4a5a6a'], kid_now: ['#d9625a', '#f0e6d0'], tourist_f: ['#d88a5a'], tourist_m: ['#6f8a5a', '#4a5568'],
  weiba: ['#6a7f86', '#4a4038'], w8_dalang: ['#7f8a5f', '#5a4a3c'], w8_ajiu: ['#5f9a6a'], w8_douzi: ['#d08a4a', '#6a5a8a'],
  boqin_adult: ['#7d7f84', '#3a3a44'], driver: ['#54604a', '#3a4a66'], pupil: ['#3f66a8', '#e8e6e0'], laogu: ['#4f6a86', '#3a3a44'],
};
