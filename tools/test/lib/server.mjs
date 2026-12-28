// 浏览器测试公用：游戏地址、开发服务器、机器上的浏览器名额
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import net from 'node:net'; import os from 'node:os'; import path from 'node:path'; import { ROOT } from './load.mjs';
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => res(p)); }); });
/** 有 BASE 就用 BASE（例：BASE=http://localhost:5203），没有就自己开一个，用完自己关 */
export async function serve() {
  if (process.env.BASE) return { url: process.env.BASE.replace(/\/$/, ''), stop() { } }; const port = await free(), cache = path.join(os.tmpdir(), 'eot-play-' + process.pid); const p = spawn(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), '--port', port, '--strictPort'], { cwd: ROOT, env: { ...process.env, VITE_CACHE: cache }, stdio: 'ignore' }), url = 'http://localhost:' + port; const stop = () => { p.kill(); fs.rmSync(cache, { recursive: true, force: true }); }; process.on('exit', stop); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
  for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 500)); if (await fetch(url).then((r) => r.ok).catch(() => 0)) return { url, stop }; } stop(); throw new Error('开发服务器没起来');
}
/** 几个工作树共用一台机器时，旁边有 slot2.sh 就排队；没有就直接跑 */
export const SLOT = process.env.SLOT === 'none' ? undefined : [process.env.SLOT, path.resolve(ROOT, '../../slot2.sh'), path.resolve(ROOT, '../slot2.sh')].find((f) => f && fs.existsSync(f));
/** secs 只算真正跑起来以后的时间，不算排队 */
export const run = (args, { env = {}, secs = 300, log } = {}) => new Promise((res) => { const inner = ['timeout', '-k', '5', String(secs), process.execPath, ...args], [cmd, ...a] = SLOT ? [SLOT, ...inner] : inner; const p = spawn(cmd, a, { cwd: ROOT, env: { ...process.env, ...env } }); let s = ''; const f = (d) => { s += d; if (log) fs.writeFileSync(log, s); }; p.stdout.on('data', f); p.stderr.on('data', f); p.on('close', (code) => res({ code, s })); });
