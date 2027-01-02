// 剧情 DSL：解析与执行（见 docs/CONTRACT.md）。引擎无关具体书目。
export function parse(src, file = '') {
  const nodes = {}; let cur = null; const lines = src.split(/\r?\n/); let stack = [];
  const ind = (s) => { const m = s.match(/^[ \t]*/)[0]; return m.replace(/\t/g, '  ').length; };
  const raw = []; lines.forEach((l, i) => { const t = l.trim(); if (!t || t.startsWith('//')) return; raw.push({ n: ind(l), t, i: i + 1 }); });
  let p = 0;
  const attrs = (s) => { let iff = null, need = null, needText = '', go = null; const g = s.match(/\s*->\s*([\w.-]+)\s*$/); if (g) { go = g[1]; s = s.slice(0, g.index); } s = s.replace(/\{(if|need)\s+((?:[^{}"]|'[^']*')+?)\s*(?:"([^"]*)")?\s*\}/g, (_, k, e, q) => { if (k === 'if') iff = e.trim(); else { need = e.trim(); needText = q || ''; } return ''; }); return { text: s.trim(), iff, need, needText, go }; };
  function block(base) { const out = []; while (p < raw.length) { const L = raw[p]; if (L.t.startsWith('## ')) break; if (L.n < base) break; const st = stmt(L, base); if (st === null) break; if (st) out.push(st); } return out; }
  function stmt(L, base) {
    const t = L.t;
    if (t[0] === '?') { const ch = []; const n = L.n; while (p < raw.length && raw[p].t[0] === '?' && raw[p].n === n) { const a = attrs(raw[p].t.slice(1)); a.line = raw[p].i; p++; a.body = p < raw.length && raw[p].n > n ? block(raw[p].n) : []; ch.push(a); } return { k: 'choice', ch, i: L.i }; }
    if (t.startsWith('@if ')) { const br = [{ c: t.slice(4).trim(), body: null }]; p++; const n = L.n; for (;;) { const b = []; while (p < raw.length && !(/^@(elif|else|end)\b/.test(raw[p].t)) && !raw[p].t.startsWith('## ')) { const s = stmt(raw[p], raw[p].n); if (s) b.push(s); } br[br.length - 1].body = b; const e = raw[p]; if (!e || e.t.startsWith('## ')) { console.warn(file, 'missing @end near', L.i); break; } p++; if (e.t.startsWith('@elif')) br.push({ c: e.t.slice(5).trim() }); else if (e.t.startsWith('@else')) br.push({ c: 'true' }); else break; } return { k: 'if', br }; }
    p++; if (/^@(elif|else|end)\b/.test(t)) { console.warn(file, 'stray', t, L.i); return false; }
    if (t[0] === '@') { const [c, ...a] = t.slice(1).split(/\s+/); return { k: 'cmd', c, a, rest: t.slice(1 + c.length).trim(), i: L.i }; }
    if (t.startsWith('->')) return { k: 'go', to: t.slice(2).trim() };
    if (t[0] === ':' || t[0] === '：') return { k: 'say', kind: 'narr', text: t.slice(1).trim() };
    if (t[0] === '>') return { k: 'say', kind: 'think', text: t.slice(1).trim() };
    const m = t.match(/^([^:：|]{1,14})(?:\|(\w+))?\s*[:：]\s*(.*)$/); if (m) return { k: 'say', kind: 'say', who: m[1].trim(), expr: m[2], text: m[3] };
    return { k: 'say', kind: 'narr', text: t };
  }
  while (p < raw.length) { const L = raw[p]; if (L.t.startsWith('## ')) { cur = L.t.slice(3).trim().split(/\s/)[0]; p++; if (nodes[cur]) console.warn(file, 'dup node', cur); nodes[cur] = []; while (p < raw.length && !raw[p].t.startsWith('## ')) { const s = stmt(raw[p], raw[p].n); if (s) nodes[cur].push(s); } } else p++; }
  return nodes;
}
/** 一句台词的指纹：存档里只记这个，不记原文；剧本改了哪句，只丢哪句 */
export const lineKey = (who, s) => { s = (who || '') + '|' + s; let a = 0x9dc5811c, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); } return ((a ^ b >>> 7) >>> 0).toString(36); };
// ---- 表达式 ----
const memo = new Map();
export function expr(src, get) { if (src === undefined || src === null || src === '') return true; let f = memo.get(src); if (!f) memo.set(src, f = compile(src)); return f(get); }
function compile(s) {
  const tk = s.match(/'[^']*'|\d+(?:\.\d+)?|[A-Za-z_\u4e00-\u9fff][\w.\u4e00-\u9fff]*|&&|\|\||[=!<>]=|[!<>()+]/g) || []; let i = 0; const num = (v) => v === true ? 1 : v === false || v === undefined || v === null ? 0 : v;
  const or = () => { let a = and(); while (tk[i] === '||') { i++; const l = a, r = and(); a = (g) => l(g) || r(g); } return a; }, and = () => { let a = cmp(); while (tk[i] === '&&') { i++; const l = a, r = cmp(); a = (g) => l(g) && r(g); } return a; };
  const add = () => { let a = un(); while (tk[i] === '+') { i++; const l = a, r = un(); a = (g) => num(l(g)) + num(r(g)); } return a; }; const cmp = () => { const l = add(); const o = tk[i]; if (/^([=!<>]=|[<>])$/.test(o || '')) { i++; const r = add(); return (g) => { let a = l(g), b = r(g); if (o === '==') return a === b || String(a ?? '') === String(b) || (typeof b === 'boolean' && !!a === b); if (o === '!=') return !(a === b || String(a ?? '') === String(b) || (typeof b === 'boolean' && !!a === b)); a = num(a); b = num(b); return o === '>=' ? a >= b : o === '<=' ? a <= b : o === '>' ? a > b : a < b; }; } return l; };
  const un = () => { const t = tk[i++]; if (t === '!') { const x = un(); return (g) => !x(g); } if (t === '(') { const x = or(); i++; return x; } if (t === undefined) return () => false; if (t[0] === "'") { const v = t.slice(1, -1); return () => v; } if (/^\d/.test(t)) { const v = +t; return () => v; } if (t === 'true') return () => true; if (t === 'false') return () => false; return (g) => g(t); };
  return or();
}
// ---- 执行器 ---- host: {say,choose,cmd(name,args,rest)->Promise|'halt', get(name), interp(text), log}
export class Runner {
  constructor(host) { this.h = host; this.nodes = {}; this.busy = false; this.queue = null; }
  add(nodes) { Object.assign(this.nodes, nodes); }
  /** n 走过的步数，t 一路上的岔口（选了第几个、进了哪个分支）。两样加上开头的节点，就说得清“演到哪儿了”（engine/mid.js 拿它存、拿它接）。
   *  rp = { n, t } 时是在补演：话不说、岔口照 t 走，命令交给 h.redo；走到第 n 步叫 h.land，往下照常 */
  async run(id) { if (this.busy) { this.queue = id; return; } this.busy = true; this.halted = false; this.n = 0; this.t = []; try { let to = id; while (to) { this.h.enter?.(to); const n = this.nodes[to]; if (!n) { console.warn('missing node', to); break; } to = await this.exec(n); if (to === true || this.halted) break; } } catch (e) { if (e !== 'halt') console.error('story', id, e); } finally { this.busy = false; } const q = this.queue; this.queue = null; if (q) return this.run(q); }
  halt() { this.halted = true; }
  /** 从眼下这一步到下一次换镜头，中间接着要说的话（机位得先知道旁边摆不摆大像） */
  coming() { const L = []; if (!this.busy || !this.at) return L; const [list, i] = this.at; for (let j = i; j < list.length; j++) { const s = list[j]; if (s.k === 'say') L.push(s); else if (s.k !== 'cmd' || j > i && ['cam', 'goto', 'mode', 'era', 'cg', 'call'].includes(s.c)) break; } return L; }
  /** 岔口：f 算出走哪个；补演时照记下的来 */
  async fork(f) { const k = this.rp ? this.rp.t[this.t.length] ?? -1 : await f(); this.t.push(k); return k; }
  async exec(list) {
    for (let i = 0; i < list.length; i++) { const s = list[i]; if (this.halted) return true; this.at = [list, i]; this.n++; if (this.rp && this.n >= this.rp.n) { const m = this.rp; this.rp = null; await this.h.land?.(m); if (this.halted) return true; this.at = [list, i]; } if (!this.rp) this.h.mark?.(s);
      if (s.k === 'say') await (this.rp ? this.h.redo(s) : this.h.say(s));
      else if (s.k === 'go') return s.to;
      else if (s.k === 'if') { const b = s.br[await this.fork(() => s.br.findIndex((b) => expr(b.c, this.h.get)))]; if (b) { const r = await this.exec(b.body); if (r) return r; } }
      else if (s.k === 'choice') { const k = await this.fork(async () => { const av = s.ch.filter((c) => expr(c.iff, this.h.get)); if (!av.length) return -1; return s.ch.indexOf(av[await this.h.choose(av.map((c) => ({ text: c.text, locked: !!c.need && !expr(c.need, this.h.get), lockText: c.needText, need: c.need })))]); }); if (this.halted) return true; const c = s.ch[k]; if (!c) continue; const r = await this.exec(c.body); if (r) return r; if (c.go) return c.go; }
      else if (s.k === 'cmd') { if (s.c === 'call') { let to = s.a[0]; while (to && to !== true) { const n = this.nodes[to]; if (!n) { console.warn('missing call', to); break; } to = await this.exec(n); if (this.halted) return true; } } else if (this.rp) await this.h.redo(s); else { const r = await this.h.cmd(s.c, s.a, s.rest); if (r === 'halt') { this.halted = true; return true; } } }
    } return undefined;
  }
}
