// real：群众里离镜头最近的几个换成真人物（extras.js）
// 画质四档：同一套内容，换贴图、换远近、换后期。models：先找哪种后缀的模型（libai_old@hi.glb），没有就用原样。
//   mobile 手机　standard 网页　high 桌面高清　cinema 离线出片
export const TIERS = {
  mobile: { shadow: 1024, samples: 2, max: 1.5, bloom: .3, sh: 2, models: ['@lo', ''], crowd: .7, real: 2, slim: 1 },
  standard: { shadow: 2048, samples: 4, max: 2, bloom: .35, sh: 1, models: [''], crowd: 1, real: 5 },
  high: { shadow: 4096, samples: 8, max: 3, bloom: .38, sh: 1, models: ['@hi', ''], crowd: 1.25, real: 8 },
  cinema: { shadow: 4096, samples: 8, max: 4, bloom: .4, sh: 1, models: ['@hi', ''], crowd: 1.25, real: 8 },
  low: { shadow: 1024, samples: 0, max: 1, bloom: 0, sh: 2, models: ['@lo', ''], crowd: .7, real: 0, slim: 1 },
  mid: { shadow: 1024, samples: 4, max: 1.5, bloom: .3, sh: 2, models: [''], crowd: 1, real: 3 },
};
/** 设置里的“画质”（自动 / 高 / 中 / 低）落到哪一档 */
export const tierOf = (q, { mobile, host } = {}) => q === 'auto' ? host || (mobile ? 'mobile' : 'standard') : q === 'high' ? (host === 'high' || host === 'cinema' ? host : 'standard') : q;
