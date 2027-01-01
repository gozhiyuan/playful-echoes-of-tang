// 平台层：游戏和“它跑在哪里”之间只隔这一层。网页版用下面这套默认实现；
// 桌面外壳（Electron 等）在页面脚本之前放一个 globalThis.__EOT_HOST__，写了哪个字段就接管哪个，其余照旧。
//   store   { get(k), set(k, v), del(k), keys() }   同步；桌面版可写成用户目录里的文件、接云存档
//   saveFile(name, blob) → Promise<bool>            弹系统“另存为”；返回 undefined = 没接管
//   assets  (路径) → 网址 | null                      本地高清素材包；null = 用自带的
//   achieve (id, 定义) / presence(文字)              商店的成就、好友栏
//   tier    'mobile' | 'standard' | 'high' | 'cinema' 建议的画质档
//   quit()  存在时标题页可以有“离开”
import { handOver } from './save.js';
const H = globalThis.__EOT_HOST__ || {};
export const host = H, desktop = !!H.name;
/** 每本书各存各的。《梦回大唐》沿用老键名（旧存档要能用），别的书前面加上“书名id:” */
const PRE = typeof __BOOK__ === 'undefined' || __BOOK__ === 'tang' ? '' : __BOOK__ + ':';
const mem = new Map(), web = {
  get(k) { k = PRE + k; try { return localStorage.getItem(k); } catch { return mem.get(k) ?? null; } },
  set(k, v) { k = PRE + k; try { localStorage.setItem(k, v); return true; } catch { mem.set(k, v); return false; } },
  del(k) { k = PRE + k; try { localStorage.removeItem(k); } catch { } mem.delete(k); },
  keys() { let K; try { K = Object.keys(localStorage); } catch { K = [...mem.keys()]; } return PRE ? K.filter((k) => k.startsWith(PRE)).map((k) => k.slice(PRE.length)) : K; },
};
/** 键值存储（一律同步，值是字符串） */
export const store = H.store || web;
export const getJSON = (k, d = null) => { try { return JSON.parse(store.get(k)) ?? d; } catch { return d; } };
export const setJSON = (k, v) => store.set(k, JSON.stringify(v));

/** 把文件交到玩家手里 */
export async function saveFile(name, blob, say = () => 0) {
  const r = await H.saveFile?.(name, blob); if (r !== undefined) return r;
  return handOver(name, blob, say);
}

/** 存档包：全部键值打成一份，网页版的进度可以整个搬进桌面版 */
export const packAll = () => ({ kind: 'eot-pack', v: 1, at: Date.now(), data: Object.fromEntries(store.keys().filter((k) => k.startsWith('eot_')).map((k) => [k, store.get(k)])) });
export function unpackAll(o) { if (o?.kind !== 'eot-pack' || !o.data) return false; for (const k in o.data) if (k.startsWith('eot_') && typeof o.data[k] === 'string') store.set(k, o.data[k]); return true; }

/** 成就：条件写在 book.achievements（与画面无关）；这里只管记下，并告诉外壳 */
export const achievements = {
  get got() { return getJSON('eot_ach', {}); },
  check(list, has) { const g = this.got; let n = 0; for (const a of list || []) if (!g[a.id] && has(a.if)) { g[a.id] = Date.now(); n++; try { H.achieve?.(a.id, a); } catch { } } if (n) setJSON('eot_ach', g); return n; },
};
export { startPad } from './pad.js';
export { TIERS, tierOf } from './tiers.js';
