// 线上页面一次最多放 512 个文件：那种构建（--mode artifact）里，把总是一起用的小图小音效封成一包：图和模型是 JSON（路径 → base64）；声音直接首尾相接成一个 mp3，按字节位置切。
// 打包（vite.config.js）和取用（asset.js 的 grab）共用这一张规则。给 <img> 用的图一律经 asset.js 的 pic()，别直接写 A()。
// 外传里这些人还会去别的街上当路人（extras.js 的 CASTING）：各自单放，免得为一张脸下一整包
const LOOSE = /^models\/(pp_ke|pp_shan|qt_zhang|qt_gao|qt_shu|qt_bing|qt_ji[12]|qt_shuang|hh_cui|hh_jiang|bx_cook|bx_pipa|xt_niu|fq_master|ym_mu|ym_tong|w8_douzi|w8_ajiu)\.json$/;
const RULES = [
  // 总在一处出场的人：一篇外传、一段今天的街景、一家人（@lo 是给手机的轻模型，另成一包）
  [/^models\/(qt|ym|hh|bx|pp|fq|xt|w8)_\w+?(@lo)?\.json$/, 'mdl_$1$2'], [/^models\/(?:cuihu\w*|shiyi|laowei)(@lo)?\.json$/, 'mdl_zhuang$1'], [/^models\/weiba\w*?(@lo)?\.json$/, 'mdl_w8$1'],
  [/^models\/(?:zongshi|weizichun|envoy|groom|shisheng)(@lo)?\.json$/, 'mdl_c1$1'], [/^models\/(?:cornseller|kid_now|tourist_[mf])(@lo)?\.json$/, 'mdl_now4$1'], [/^models\/(?:boqin_adult|laogu|driver|pupil)(@lo)?\.json$/, 'mdl_now7$1'],
  // 主线里常一起出场的几个人
  [/^models\/(?:boatman|boatman_young|teagirl|tealady|hauler_\d\d)(@lo)?\.json$/, 'mdl_c6$1'], [/^models\/(?:player_f|player_f_tang)(@lo)?\.json$/, 'mdl_pf$1'], [/^models\/(?:player_m|player_m_tang)(@lo)?\.json$/, 'mdl_pm$1'], [/^models\/(?:cenxun|yuandanqiu|libai_coat)(@lo)?\.json$/, 'mdl_c4$1'], [/^models\/(?:granny|libai_young)(@lo)?\.json$/, 'mdl_c1b$1'], [/^models\/(?:liyangbing|liuzongyuan\w*)(@lo)?\.json$/, 'mdl_c7$1'], [/^models\/(?:villager_[mf])(@lo)?\.json$/, 'mdl_folk$1'], [/^models\/(?:libai_mid|chaoheng|huji)(@lo)?\.json$/, 'mdl_c2$1'], [/^models\/(?:hanyu|jiadao|monk)(@lo)?\.json$/, 'mdl_tq$1'], [/^models\/(?:peidi|wangwei|monk_boy|cui)(@lo)?\.json$/, 'mdl_c3$1'], [/^models\/(?:dufu|dufu_old)(@lo)?\.json$/, 'mdl_df$1'], [/^models\/(?:soldier_tang|soldier_rebel)(@lo)?\.json$/, 'mdl_bing$1'],
  [/^models\/prop_\w+\.json$/, 'mdl_prop'],
  [/^art\/char\/(\w+)\//, 'char_$1'],            // 一个人的全部姿势
  [/^art\/cg\/(x_[a-z]+)_/, 'cg_$1'],       // 一篇外传的特写
  [/^art\/cg\/([a-z]+\d*)_/, 'cg_$1'],          // 一章的特写
  [/^art\/juan\//, 'juan'],                    // 尾声长卷的画料：总是一起取
  [/^art\/face\/w8_/, 'face_w8'],           // 卫八一家：总在一间屋里
  // 一篇外传的大像并一包：都在一处出场，三五百 KB
  [/^art\/face\/qt_/, 'face_x_qiting'], [/^art\/face\/(?:bx_|cencan)/, 'face_x_baixue'], [/^art\/face\/(?:pp_|baijuyi|pipanu)/, 'face_x_pipa'], [/^art\/face\/hh_/, 'face_x_huanghe'],
  [/^art\/face\/(?:lihe|batong|limu|menfang)_/, 'face_x_yanmen'], [/^art\/face\/(?:cuihu|shiyi|laowei)_/, 'face_x_zhuang'], [/^art\/face\/(?:fq_|zhangji)/, 'face_x_fengqiao'], [/^art\/face\/(?:niuyuhou|qboy|lideyu|xuetao)_/, 'face_x_xuetao'],
  [/^art\/run\//, 'run'],                     // 过峡那一程的船、石、水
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
  [/^audio\/voice\//, 'voice0'],             // 三段童声
  [/^audio\/cine\/\w+\.json$/, 'cine'],
  [/^audio\/cine\/(\w+?)_(?:a|m|v|ve)\.mp3$/, 'stem_$1'],   // 导出影片时用的分轨，一支片子总是一起取
  [/^audio\/studio\/(c\d|x_[a-z]+)\w*_(zh|en)\.mp3$/, 'talk_$1_$2'],   // 一支片子的讲解，两种讲法一包
  [/^models\/(?:crane|crow|monkey|deer|donkey)\.json$/, 'mdl_beast'],
  [/^audio\/studio\/journey_c(\d)\w*_(zh|en)\.mp3$/, 'narr_$1_$2'], // 我的电影：一章的旁白、后来补的句子、外篇，总是一起念
];
export function packOf(p) { if (LOOSE.test(p)) return null; for (const [re, n] of RULES) { const m = re.exec(p); if (m) return 'pk/' + n.replace(/\$(\d)/g, (_, i) => (m[i] || '').replace('@', '-')) + (p.endsWith('.mp3') ? '.mp3' : '.json') /* 声音首尾相接还是一个能播的 mp3，不用 base64，省四分之一 */; } return null; }
export const TYPE = { webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json', png: 'image/png', jpg: 'image/jpeg' };
