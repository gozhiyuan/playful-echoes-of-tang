// 演到一半关掉再接上，试一章或一篇外传：node tools/test/half.mjs <ch5|zhuang> [几段=3] [种子=1]　做法见 lib/half.mjs；全书一起试：npm test -- half
import { half } from './lib/half.mjs'; import { close } from './lib/load.mjs';
const [id, n = 3, seed = 1] = process.argv.slice(2); console.warn = (...a) => { const s = a.map(String).join(' '); if (/^(补演|missing)/.test(s)) console.log('！', s.slice(0, 300)); };
const r = await half(id, { scenes: +n, seed: +seed, log: (x) => console.log('  ', x) }); console.log(JSON.stringify(r)); for (const b of r.bad) console.log('✗', b); await close(); process.exit(r.bad.length ? 1 : 0);
