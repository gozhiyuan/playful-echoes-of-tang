// 线上页面一次最多放 512 个文件：那种构建（--mode artifact）里，把总是一起用的小图小音效封成一包（JSON，路径 → base64）。
// 打包（vite.config.js）和取用（asset.js 的 grab）共用这一张规则。用 <img src> 直接指的图（art/face、章节封面）不能进包。
const RULES = [
  [/^art\/char\/(\w+)\//, 'char_$1'],            // 一个人的全部姿势
  [/^art\/(\w+)\/p_\w+\.webp$/, 'props_$1'],     // 一卷的物件
  [/^art\/(\w+)\/\w+\.d\.webp$/, 'depth_$1'],    // 一卷的深度图
  [/^art\/item\//, 'item'],
  [/^audio\/v2\/sfx_([a-z])/, 'sfx_$1'],
  [/^audio\/sfx\//, 'sfx0'],
];
export function packOf(p) { for (const [re, n] of RULES) { const m = re.exec(p); if (m) return 'pk/' + n.replace('$1', m[1] || '') + '.json'; } return null; }
export const TYPE = { webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json', png: 'image/png', jpg: 'image/jpeg' };
