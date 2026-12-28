// 人物表：剧本里的模型名 → 用哪个文件、什么骨架、怎么上色。换素材只改这里（或直接替换同名 .glb），剧本、动作、场景都不用动。
//   file      模型文件名（models/<file>.glb；省略 = 与模型名相同）。画质档会先找 <file>@hi / <file>@lo
//   rig       不写 = 本游戏骨架（骨名 hips spine … ，A 字站姿）。外来骨架写 { height: 1.7 }，骨名自动认（Mixamo、虚幻、Rigify、Biped、VRM）；认不出再写 map: {hips:'…',…}
//             rig.clips { walk: 'Walking' }：这几个动作用它自带的，其余用我们的动作集
//   clips     { 语义动作: 动作集里的哪一段 }，如 { walk: 'walk_robe', idle: 'idle_robe' }（穿长袍的人）
//   material  { line 墨线, wash 罩染, soft 明暗柔和 }，0～1，覆盖默认的上色
//   stand     文件还没做好时先用谁顶着（文件一到自动让位）
//   src       来路与授权，发行清点用（docs/ASSET_PIPELINE.md）
export default {
  // 还没有自己模型的人：先借身形相近的
  boqin: { stand: 'child' },
  boqin_bear: { stand: 'child' },
  pingyang: { stand: 'xiaoman_child' },
  laolu: { stand: 'woodcutter' },
  mason: { stand: 'villager_m' },
};
