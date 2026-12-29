// 线上页面一次最多放 512 个文件：那种构建（--mode artifact）里，把总是一起用的小图小音效封成一包（JSON，路径 → base64）。
// 打包（vite.config.js）和取用（asset.js 的 grab）共用这一张规则。给 <img> 用的图一律经 asset.js 的 pic()，别直接写 A()。
const RULES = [
  [/^art\/char\/(\w+)\//, 'char_$1'],            // 一个人的全部姿势
  [/^art\/cg\/([a-z]+\d*)_/, 'cg_$1'],          // 一章的特写
  [/^art\/juan\//, 'juan'],                    // 尾声长卷的画料：总是一起取
  [/^art\/face\/([a-z_]+?)_?\d*(?:_[a-z]+)?\.webp$/, 'face_$1'],
  [/^portraits\/(?:monk|child|villager_[mf]|soldier_\w+?|woodcutter|granny|cat)_[a-z]+\.webp$/, 'por_small'], // 小配角的旧立绘
  [/^portraits\/([a-z_]+?)_[a-z]+\.webp$/, 'por_$1'],
  [/^art\/(\w+)\/p_\w+\.webp$/, 'props_$1'],     // 一卷的物件
  [/^art\/(\w+)\/\w+\.d\.webp$/, 'depth_$1'],    // 一卷的深度图
  [/^art\/item\//, 'item'],
  [/^audio\/v2\/sfx_([a-z])/, 'sfx_$1'],
  [/^audio\/v2\/(mus_[a-z]+)_/, '$1'],          // 一首曲子的各层总是一起响
  [/^audio\/v2\/(amb_[a-z])/, '$1'],
  [/^audio\/v2\/(ir)_/, '$1'],
  [/^audio\/sfx\//, 'sfx0'],
  [/^audio\/cine\/\w+\.json$/, 'cine'],
];
export function packOf(p) { for (const [re, n] of RULES) { const m = re.exec(p); if (m) return 'pk/' + n.replace('$1', m[1] || '') + '.json'; } return null; }
export const TYPE = { webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json', png: 'image/png', jpg: 'image/jpeg' };
